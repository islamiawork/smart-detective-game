import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { Question } from '../types/game';

// Configure local worker URL (bundled by Vite for 100% offline execution)
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface PdfTextChunk {
  str: string;
  x: number;
  y: number;
  width: number;
}

const ARABIC_CHAR_REGEX = /[\u0600-\u06FF]/;

function normalizeText(input: string): string {
  return input
    .normalize('NFKC')
    .replace(/\u200f|\u200e|\u202a|\u202b|\u202c/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function extractTextFromPdfFile(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({
    data: arrayBuffer,
    useSystemFonts: true,
  });
  const pdf = await loadingTask.promise;

  const pageTexts: string[] = [];

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();

    const chunks: PdfTextChunk[] = [];
    for (const item of content.items) {
      if ('str' in item && item.str.trim().length > 0) {
        const transform = item.transform as number[];
        chunks.push({
          str: item.str,
          x: transform[4] ?? 0,
          y: transform[5] ?? 0,
          width: item.width ?? 0,
        });
      }
    }

    // Group chunks into visual lines by Y coordinate (tolerance 4.5pt)
    chunks.sort((a, b) => b.y - a.y);
    const lines: PdfTextChunk[][] = [];
    for (const chunk of chunks) {
      const existingLine = lines.find((line) => Math.abs(line[0].y - chunk.y) <= 4.5);
      if (existingLine) {
        existingLine.push(chunk);
      } else {
        lines.push([chunk]);
      }
    }

    const reconstructedLines = lines.map((lineChunks) => {
      const combinedSample = lineChunks.map((c) => c.str).join(' ');
      const isArabicLine = ARABIC_CHAR_REGEX.test(combinedSample);

      // Sort RTL lines right-to-left (x descending), LTR lines left-to-right (x ascending)
      lineChunks.sort((a, b) => (isArabicLine ? b.x - a.x : a.x - b.x));

      return normalizeText(lineChunks.map((c) => c.str).join(' '));
    });

    pageTexts.push(reconstructedLines.filter(Boolean).join('\n'));
  }

  return pageTexts.filter(Boolean).join('\n\n');
}

const OPTION_PREFIX_REGEX =
  /^(?:([أابجدهـ]|[a-dA-D]|[1-4]))\s*[-).:\]]\s+(.+)$/;

const INLINE_OPTION_SPLIT_REGEX =
  /(?=(?:^|\s)(?:[أابجد]|[a-dA-D])\s*[-).:\]]\s+)/g;

const ANSWER_LINE_REGEX =
  /^(?:الإجابة\s*(?:الصحيحة)?|الجواب\s*(?:الصحيح)?|answer|correct(?:\s+answer)?)\s*[:\-–]?\s*(.+)$/i;

const QUESTION_PREFIX_REGEX =
  /^(?:(?:س|سؤال|q|question)\s*\d*\s*[:\-.)]|(?:\d{1,3})\s*[-.)])\s*(.+)$/i;

function mapLetterToIndex(token: string): number | null {
  const clean = token.trim().toLowerCase();
  if (clean === 'أ' || clean === 'ا' || clean === 'a' || clean === '1') return 0;
  if (clean === 'ب' || clean === 'b' || clean === '2') return 1;
  if (clean === 'ج' || clean === 'c' || clean === '3') return 2;
  if (clean === 'د' || clean === 'd' || clean === '4') return 3;
  return null;
}

function cleanCorrectMarkers(text: string): { cleaned: string; isMarkedCorrect: boolean } {
  let cleaned = text.trim();
  let isMarkedCorrect = false;

  const markerPatterns = [
    /^\*\s*/,
    /\s*\*$/,
    /[✓✔✅]/g,
    /\((?:صح|صحيح|الإجابة الصحيحة|correct)\)/gi,
    /\[(?:صح|صحيح|correct)\]/gi,
  ];

  for (const pattern of markerPatterns) {
    if (pattern.test(cleaned)) {
      isMarkedCorrect = true;
      cleaned = cleaned.replace(pattern, '').trim();
    }
  }

  return { cleaned: normalizeText(cleaned), isMarkedCorrect };
}

export function parseQuestionsFromText(rawText: string): Question[] {
  const rawLines = rawText
    .split(/\r?\n/)
    .map((line) => normalizeText(line))
    .filter(Boolean);

  // Expand lines that contain multiple inline options (e.g., "أ) خيار 1   ب) خيار 2")
  const lines: string[] = [];
  for (const line of rawLines) {
    const parts = line
      .split(INLINE_OPTION_SPLIT_REGEX)
      .map((p) => p.trim())
      .filter(Boolean);
    if (parts.length > 1 && parts.every((p) => OPTION_PREFIX_REGEX.test(p))) {
      lines.push(...parts);
    } else if (parts.length > 1 && OPTION_PREFIX_REGEX.test(parts[1])) {
      // Case where question + inline options are on the same line
      lines.push(parts[0], ...parts.slice(1));
    } else {
      lines.push(line);
    }
  }

  const parsedQuestions: Question[] = [];

  let currentQuestionText = '';
  let currentOptions: string[] = [];
  let currentCorrectIndex: number | null = null;

  const flushCurrent = () => {
    if (currentQuestionText.trim() && currentOptions.length >= 2) {
      const clampedOptions = currentOptions.slice(0, 4);
      const validCorrect =
        currentCorrectIndex !== null &&
        currentCorrectIndex >= 0 &&
        currentCorrectIndex < clampedOptions.length
          ? currentCorrectIndex
          : 0;

      parsedQuestions.push({
        id: `pdf-${Date.now()}-${parsedQuestions.length + 1}`,
        subject: 'مستورد من PDF',
        question: currentQuestionText.trim(),
        options: clampedOptions,
        correctIndex: validCorrect,
        selectedForRound: true,
      });
    }
    currentQuestionText = '';
    currentOptions = [];
    currentCorrectIndex = null;
  };

  for (const line of lines) {
    // 1. Check if line specifies the correct answer ("الإجابة الصحيحة: ب")
    const ansMatch = line.match(ANSWER_LINE_REGEX);
    if (ansMatch && currentQuestionText) {
      const answerToken = ansMatch[1].trim();
      const firstTokenMatch = answerToken.match(/^([أابجدa-dA-D1-4])/);
      if (firstTokenMatch) {
        const mapped = mapLetterToIndex(firstTokenMatch[1]);
        if (mapped !== null) {
          currentCorrectIndex = mapped;
        }
      } else {
        // Match by option text
        const textIdx = currentOptions.findIndex(
          (opt) => opt.toLowerCase() === answerToken.toLowerCase()
        );
        if (textIdx >= 0) currentCorrectIndex = textIdx;
      }
      continue;
    }

    // 2. Check if line is an option (أ- / A) / 1) when already inside a question)
    const optMatch = line.match(OPTION_PREFIX_REGEX);
    const isNumericOptionToken = optMatch && /^[1-4]$/.test(optMatch[1]);
    const treatAsOption =
      optMatch &&
      currentQuestionText.length > 0 &&
      (!isNumericOptionToken ||
        currentQuestionText.includes('؟') ||
        currentQuestionText.includes('?') ||
        currentOptions.length > 0);

    if (treatAsOption && optMatch) {
      const { cleaned, isMarkedCorrect } = cleanCorrectMarkers(optMatch[2]);
      if (cleaned && currentOptions.length < 4) {
        if (isMarkedCorrect && currentCorrectIndex === null) {
          currentCorrectIndex = currentOptions.length;
        }
        currentOptions.push(cleaned);
      }
      continue;
    }

    // 3. Check for plain True/False lines after a question
    if (
      currentQuestionText &&
      currentOptions.length < 2 &&
      /^(?:\*?\s*(?:صح|صواب|خطأ|true|false)\s*\*?)$/i.test(line)
    ) {
      const { cleaned, isMarkedCorrect } = cleanCorrectMarkers(line);
      if (isMarkedCorrect && currentCorrectIndex === null) {
        currentCorrectIndex = currentOptions.length;
      }
      currentOptions.push(cleaned);
      continue;
    }

    // 4. Otherwise, check if this starts a new question
    const qPrefixMatch = line.match(QUESTION_PREFIX_REGEX);
    const looksLikeNewQuestion =
      Boolean(qPrefixMatch) ||
      line.endsWith('؟') ||
      line.endsWith('?') ||
      currentOptions.length >= 2;

    if (looksLikeNewQuestion) {
      if (currentOptions.length >= 2) {
        flushCurrent();
      } else if (currentQuestionText && qPrefixMatch) {
        // Previous text had no options yet; replace with new question
        currentQuestionText = '';
        currentOptions = [];
        currentCorrectIndex = null;
      }

      const qText = qPrefixMatch ? qPrefixMatch[1].trim() : line;
      currentQuestionText = currentQuestionText && currentOptions.length === 0 && !qPrefixMatch
        ? `${currentQuestionText} ${qText}`
        : qText;
    } else if (currentQuestionText && currentOptions.length === 0) {
      // Multi-line question continuation
      currentQuestionText = `${currentQuestionText} ${line}`;
    } else {
      flushCurrent();
      currentQuestionText = line;
    }
  }

  flushCurrent();
  return parsedQuestions;
}
