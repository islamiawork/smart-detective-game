import { Question } from '../types/game';

export const ALL_CATEGORIES_KEY = 'ALL' as const;

export const CULTURAL_CATEGORIES = [
  'التاريخ والحضارات',
  'الجغرافيا والبلدان',
  'العلوم والفضاء',
  'الأدب واللغة العربية',
  'الدين والثقافة الإسلامية',
  'الرياضة والفنون والثقافة العامة',
] as const;

export interface CategorySummary {
  name: string;
  total: number;
  selected: number;
}

export interface ParsedQuestionBankResult {
  questions: Question[];
  categories: string[];
  title?: string;
}

function getRandomInt(maxExclusive: number): number {
  if (maxExclusive <= 1) return 0;
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const buf = new Uint32Array(1);
    const limit = Math.floor(0x100000000 / maxExclusive) * maxExclusive;
    while (true) {
      crypto.getRandomValues(buf);
      if (buf[0] < limit) {
        return buf[0] % maxExclusive;
      }
    }
  }
  return Math.floor(Math.random() * maxExclusive);
}

/**
 * Unbiased Fisher-Yates shuffle returning a new array without mutating input.
 */
export function shuffleArray<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = getRandomInt(i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

/**
 * Randomizes answer options for a question while preserving the exact correct answer mapping.
 */
export function shuffleQuestionOptions(question: Question): Question {
  const safeCorrectIndex =
    Number.isInteger(question.correctIndex) &&
    question.correctIndex >= 0 &&
    question.correctIndex < question.options.length
      ? question.correctIndex
      : 0;

  const expectedCorrectText = question.options[safeCorrectIndex];
  const indexedOptions = question.options.map((text, idx) => ({
    text,
    isCorrect: idx === safeCorrectIndex,
  }));

  const shuffled = shuffleArray(indexedOptions);
  const newOptions = shuffled.map((entry) => entry.text);
  const newCorrectIndex = shuffled.findIndex((entry) => entry.isCorrect);

  const verifiedIndex =
    newCorrectIndex >= 0 && newOptions[newCorrectIndex] === expectedCorrectText
      ? newCorrectIndex
      : Math.max(0, newOptions.indexOf(expectedCorrectText));

  return {
    ...question,
    options: newOptions,
    correctIndex: verifiedIndex,
  };
}

/**
 * Parses either the cultural_questions_600 JSON schema or SMART DETECTIVE backup JSON.
 * Preserves all question wording, categories, and answer texts verbatim.
 */
export function parseQuestionBankPayload(payload: unknown): ParsedQuestionBankResult {
  const obj =
    payload && typeof payload === 'object' && !Array.isArray(payload)
      ? (payload as Record<string, unknown>)
      : null;

  const rawList = Array.isArray(payload)
    ? payload
    : Array.isArray(obj?.questions)
      ? (obj.questions as unknown[])
      : [];

  const parsedQuestions: Question[] = [];

  rawList.forEach((rawItem, idx) => {
    if (!rawItem || typeof rawItem !== 'object') return;
    const item = rawItem as Record<string, unknown>;

    const questionText = typeof item.question === 'string' ? item.question : String(item.question ?? '');
    if (!questionText.trim() || !Array.isArray(item.options)) return;

    const options = item.options.slice(0, 4).map((opt) => String(opt ?? ''));
    if (options.length < 2 || options.some((opt) => !opt.trim())) return;

    // Resolve correctIndex strictly against correct_answer if provided, else correct_index / correctIndex
    const rawIdxValue =
      item.correctIndex !== undefined ? Number(item.correctIndex) : Number(item.correct_index);
    const hasValidRawIdx =
      Number.isInteger(rawIdxValue) && rawIdxValue >= 0 && rawIdxValue < options.length;

    let resolvedCorrectIndex = hasValidRawIdx ? rawIdxValue : 0;
    if (typeof item.correct_answer === 'string' && item.correct_answer.length > 0) {
      if (hasValidRawIdx && options[rawIdxValue] === item.correct_answer) {
        resolvedCorrectIndex = rawIdxValue;
      } else {
        const matchedIdx = options.indexOf(item.correct_answer);
        if (matchedIdx !== -1) {
          resolvedCorrectIndex = matchedIdx;
        }
      }
    }

    const rawCategory =
      typeof item.category === 'string' && item.category.trim()
        ? item.category.trim()
        : typeof item.subject === 'string' && item.subject.trim()
          ? item.subject.trim()
          : undefined;

    const numericSourceId =
      typeof item.sourceId === 'number'
        ? item.sourceId
        : typeof item.id === 'number'
          ? item.id
          : undefined;

    const resolvedId =
      typeof item.id === 'string' && item.id.trim()
        ? item.id.trim()
        : numericSourceId !== undefined
          ? `cq-${numericSourceId}`
          : `q-${Date.now()}-${idx}`;

    parsedQuestions.push({
      id: resolvedId,
      sourceId: numericSourceId,
      question: questionText,
      options,
      correctIndex: resolvedCorrectIndex,
      category: rawCategory,
      subject: rawCategory,
      selectedForRound: item.selectedForRound !== false,
    });
  });

  const declaredCategories = Array.isArray(obj?.categories)
    ? obj.categories.map((c) => String(c)).filter(Boolean)
    : [];

  const discoveredCategories = Array.from(
    new Set(parsedQuestions.map((q) => q.category || q.subject).filter((c): c is string => Boolean(c)))
  );

  const categories =
    declaredCategories.length > 0
      ? Array.from(new Set([...declaredCategories, ...discoveredCategories]))
      : discoveredCategories;

  return {
    questions: parsedQuestions,
    categories,
    title: typeof obj?.title === 'string' ? obj.title : undefined,
  };
}

export function getQuestionCategory(q: Pick<Question, 'category' | 'subject'>): string {
  return (q.category || q.subject || 'غير مصنف').trim();
}

export function filterQuestionsByCategory(questions: Question[], selectedCategory: string): Question[] {
  if (!selectedCategory || selectedCategory === ALL_CATEGORIES_KEY) {
    return questions;
  }
  return questions.filter((q) => getQuestionCategory(q) === selectedCategory);
}

/**
 * Returns the 6 canonical cultural categories in order (with dynamic counts)
 * followed by any additional teacher-created/imported categories.
 */
export function getCategorySummaries(questions: Question[]): CategorySummary[] {
  const counts = new Map<string, { total: number; selected: number }>();

  for (const cat of CULTURAL_CATEGORIES) {
    counts.set(cat, { total: 0, selected: 0 });
  }

  for (const q of questions) {
    const cat = getQuestionCategory(q);
    const current = counts.get(cat) ?? { total: 0, selected: 0 };
    current.total += 1;
    if (q.selectedForRound !== false) {
      current.selected += 1;
    }
    counts.set(cat, current);
  }

  const orderedNames = [
    ...CULTURAL_CATEGORIES,
    ...Array.from(counts.keys()).filter(
      (name) => !(CULTURAL_CATEGORIES as readonly string[]).includes(name)
    ),
  ];

  return orderedNames.map((name) => {
    const stats = counts.get(name) ?? { total: 0, selected: 0 };
    return {
      name,
      total: stats.total,
      selected: stats.selected,
    };
  });
}

/**
 * Builds a round without repeating any question in the same round,
 * preferring questions not used in the immediately preceding round,
 * while allowing full reuse across later rounds and shuffling every question's options.
 */
export function buildRoundQuestions(
  pool: Question[],
  requestedCount: number,
  recentQuestionIds: readonly string[] = []
): Question[] {
  if (pool.length === 0) return [];

  // Deduplicate by id and normalized text so a question can never repeat within a round
  const seenIds = new Set<string>();
  const seenTexts = new Set<string>();
  const uniquePool: Question[] = [];

  for (const q of pool) {
    const textKey = q.question.trim();
    if (seenIds.has(q.id) || seenTexts.has(textKey)) continue;
    seenIds.add(q.id);
    seenTexts.add(textKey);
    uniquePool.push(q);
  }

  const recentSet = new Set(recentQuestionIds);
  const freshQuestions = shuffleArray(uniquePool.filter((q) => !recentSet.has(q.id)));
  const recentQuestions = shuffleArray(uniquePool.filter((q) => recentSet.has(q.id)));
  const prioritizedPool = [...freshQuestions, ...recentQuestions];

  const count = Math.min(Math.max(1, requestedCount), prioritizedPool.length);
  return prioritizedPool.slice(0, count).map((q) => shuffleQuestionOptions(q));
}

/**
 * Exports questions bank + settings as a clean JSON structure compatible with both
 * SMART DETECTIVE backups and cultural_questions_600 JSON format.
 */
export function buildExportBankPayload(
  questions: Question[],
  settings: unknown,
  scores?: { redScore: number; blueScore: number }
) {
  const summaries = getCategorySummaries(questions).filter((c) => c.total > 0);
  return {
    backupVersion: 3,
    exportedAt: new Date().toISOString(),
    title: 'بنك أسئلة المحقق الذكي · SMART DETECTIVE',
    total_questions: questions.length,
    categories: summaries.map((c) => c.name),
    settings,
    ...(scores ? { scores } : {}),
    questions: questions.map((q, index) => {
      const cat = getQuestionCategory(q);
      const safeCorrect =
        q.correctIndex >= 0 && q.correctIndex < q.options.length ? q.correctIndex : 0;
      return {
        id: q.sourceId ?? q.id,
        category: cat,
        subject: q.subject ?? cat,
        question: q.question,
        options: q.options,
        correct_answer: q.options[safeCorrect] ?? '',
        correct_index: safeCorrect,
        correctIndex: safeCorrect,
        selectedForRound: q.selectedForRound !== false,
        order: index + 1,
      };
    }),
  };
}
