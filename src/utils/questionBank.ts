import {
  MatchHistoryRecord,
  Question,
  QuestionOrderMode,
  TeamId,
  TeamScoreBreakdown,
  TieBreakerRule,
} from '../types/game';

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

function deduplicatePool(pool: Question[]): Question[] {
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

  return uniquePool;
}

/**
 * Builds a round without repeating any question in the same round,
 * respecting session-wide used IDs (until exhausted) and orderMode ('random' | 'sequential'),
 * while always randomizing the 4 answer options with verified correctIndex mapping.
 */
export function buildRoundQuestions(
  pool: Question[],
  requestedCount: number,
  usedSessionIds: readonly string[] = [],
  orderMode: QuestionOrderMode = 'random'
): Question[] {
  if (pool.length === 0) return [];

  const uniquePool = deduplicatePool(pool);
  const usedSet = new Set(usedSessionIds);
  const unused = uniquePool.filter((q) => !usedSet.has(q.id));
  const used = uniquePool.filter((q) => usedSet.has(q.id));

  const orderedUnused = orderMode === 'sequential' ? unused : shuffleArray(unused);
  const orderedUsed = orderMode === 'sequential' ? used : shuffleArray(used);
  const prioritizedPool = [...orderedUnused, ...orderedUsed];

  const count = Math.min(Math.max(1, requestedCount), prioritizedPool.length);
  return prioritizedPool.slice(0, count).map((q) => shuffleQuestionOptions(q));
}

/**
 * Draws a single question from the pool without repeating any question in the session
 * until all available questions in the filtered pool have been exhausted.
 */
export function drawNextSessionQuestion(
  pool: Question[],
  usedSessionIds: readonly string[],
  orderMode: QuestionOrderMode = 'random',
  excludeId?: string
): {
  question: Question;
  nextUsedIds: string[];
  wrappedAround: boolean;
} | null {
  const uniquePool = deduplicatePool(pool);
  if (uniquePool.length === 0) return null;

  const usedSet = new Set(usedSessionIds);
  let candidates = uniquePool.filter((q) => !usedSet.has(q.id) && q.id !== excludeId);
  let wrappedAround = false;

  if (candidates.length === 0) {
    // Exhausted all unused questions in pool; start a fresh cycle cleanly
    wrappedAround = true;
    candidates = uniquePool.filter((q) => q.id !== excludeId);
    if (candidates.length === 0) {
      candidates = uniquePool;
    }
  }

  const chosen =
    orderMode === 'sequential'
      ? candidates[0]
      : candidates[getRandomInt(candidates.length)];

  const baseUsed = wrappedAround
    ? usedSessionIds.filter((id) => !uniquePool.some((u) => u.id === id))
    : [...usedSessionIds];

  return {
    question: shuffleQuestionOptions(chosen),
    nextUsedIds: baseUsed.includes(chosen.id) ? baseUsed : [...baseUsed, chosen.id],
    wrappedAround,
  };
}

export function sumTeamBreakdown(b: TeamScoreBreakdown): number {
  return (
    b.questionPoints +
    b.evidenceBonus +
    b.analysisPoints +
    b.trueAnswerBonus +
    b.manualPoints
  );
}

export function resolveCompetitiveWinner(
  redBreakdown: TeamScoreBreakdown,
  blueBreakdown: TeamScoreBreakdown,
  tieBreakerRule: TieBreakerRule
): {
  redTotal: number;
  blueTotal: number;
  winner: TeamId | 'draw';
  tieBreakApplied: boolean;
} {
  const redTotal = sumTeamBreakdown(redBreakdown);
  const blueTotal = sumTeamBreakdown(blueBreakdown);

  if (redTotal !== blueTotal) {
    return {
      redTotal,
      blueTotal,
      winner: redTotal > blueTotal ? 'red' : 'blue',
      tieBreakApplied: false,
    };
  }

  if (tieBreakerRule === 'shared_victory') {
    return { redTotal, blueTotal, winner: 'draw', tieBreakApplied: false };
  }

  if (tieBreakerRule === 'correct_culprit_first') {
    if (redBreakdown.trueAnswerBonus !== blueBreakdown.trueAnswerBonus) {
      return {
        redTotal,
        blueTotal,
        winner: redBreakdown.trueAnswerBonus > blueBreakdown.trueAnswerBonus ? 'red' : 'blue',
        tieBreakApplied: true,
      };
    }
    if (redBreakdown.questionPoints !== blueBreakdown.questionPoints) {
      return {
        redTotal,
        blueTotal,
        winner: redBreakdown.questionPoints > blueBreakdown.questionPoints ? 'red' : 'blue',
        tieBreakApplied: true,
      };
    }
  } else {
    // highest_question_score
    if (redBreakdown.questionPoints !== blueBreakdown.questionPoints) {
      return {
        redTotal,
        blueTotal,
        winner: redBreakdown.questionPoints > blueBreakdown.questionPoints ? 'red' : 'blue',
        tieBreakApplied: true,
      };
    }
    if (redBreakdown.trueAnswerBonus !== blueBreakdown.trueAnswerBonus) {
      return {
        redTotal,
        blueTotal,
        winner: redBreakdown.trueAnswerBonus > blueBreakdown.trueAnswerBonus ? 'red' : 'blue',
        tieBreakApplied: true,
      };
    }
  }

  return { redTotal, blueTotal, winner: 'draw', tieBreakApplied: false };
}

export function computeEarnedBadges(
  breakdown: TeamScoreBreakdown,
  rivalBreakdown: TeamScoreBreakdown,
  extra?: { solvedTimeline?: boolean; confrontedSuspects?: boolean }
): string[] {
  const badges: string[] = [];
  if (breakdown.trueAnswerBonus > 0) {
    badges.push('المحقق العبقري');
  }
  if (breakdown.evidenceBonus > 0) {
    badges.push('محلّل الأدلة');
  }
  if (breakdown.analysisPoints >= 5 || extra?.solvedTimeline) {
    badges.push('أفضل استنتاج');
  }
  if (
    breakdown.questionPoints > 0 &&
    breakdown.questionPoints >= rivalBreakdown.questionPoints
  ) {
    badges.push('خبير الأسئلة');
  }
  if (sumTeamBreakdown(breakdown) >= sumTeamBreakdown(rivalBreakdown) && sumTeamBreakdown(breakdown) > 0) {
    badges.push('قائد التحقيق');
  }
  if (badges.length === 0 && extra?.confrontedSuspects) {
    badges.push('محقق مثابر');
  }
  return badges;
}

/**
 * Exports questions bank + settings as a clean JSON structure compatible with both
 * SMART DETECTIVE backups and cultural_questions_600 JSON format.
 */
export function buildExportBankPayload(
  questions: Question[],
  settings: unknown,
  scores?: { redScore: number; blueScore: number; matchHistory?: MatchHistoryRecord[] }
) {
  const summaries = getCategorySummaries(questions).filter((c) => c.total > 0);
  return {
    backupVersion: 4,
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
