import { GAME_ASSETS } from '../constants/assets';
import {
  DEFAULT_LIFELINES,
  DEFAULT_QUESTIONS,
  DEFAULT_ROLE_TITLES,
  DEFAULT_SETTINGS,
} from '../data/defaultQuestions';
import {
  EvidenceId,
  GameSettings,
  MatchHistoryRecord,
  Question,
  SelectedCaseId,
  TeamAccusation,
  TeamId,
  TeamScoreBreakdown,
} from '../types/game';
import { getQuestionCategory, parseQuestionBankPayload } from './questionBank';

const QUESTIONS_STORAGE_KEY = 'smart_detective_questions_v1';
const SETTINGS_STORAGE_KEY = 'smart_detective_settings_v1';
const MATCH_STORAGE_KEY = 'smart_detective_match_v1';
const CULTURAL_SEEDED_KEY = 'cultural_600_seeded_v1';
const LAST_ROUND_IDS_KEY = 'last_round_question_ids_v1';
const SESSION_USED_IDS_KEY = 'session_used_question_ids_v1';
const MATCH_HISTORY_KEY = 'smart_detective_match_history_v1';

const IDB_NAME = 'smart_detective_db';
const IDB_VERSION = 2;
const IDB_KV_STORE = 'kv_store';
const IDB_QUESTIONS_STORE = 'questions_bank';

interface StoredQuestionRecord extends Question {
  order: number;
}

export function createEmptyBreakdown(): TeamScoreBreakdown {
  return {
    questionPoints: 0,
    evidenceBonus: 0,
    analysisPoints: 0,
    trueAnswerBonus: 0,
    manualPoints: 0,
  };
}

export interface SavedMatchState {
  selectedCase?: SelectedCaseId;
  roundQuestions: Question[];
  currentIndex: number;
  currentTurn?: TeamId;
  redScore: number;
  blueScore: number;
  redStars: number;
  blueStars: number;
  redBreakdown?: TeamScoreBreakdown;
  blueBreakdown?: TeamScoreBreakdown;
  inProgress: boolean;
  unlockedEvidenceIds?: EvidenceId[];
  redAccusation?: TeamAccusation | null;
  blueAccusation?: TeamAccusation | null;
  culpritBonusAwarded?: boolean;
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(IDB_NAME, IDB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(IDB_KV_STORE)) {
        db.createObjectStore(IDB_KV_STORE);
      }
      if (!db.objectStoreNames.contains(IDB_QUESTIONS_STORE)) {
        const qStore = db.createObjectStore(IDB_QUESTIONS_STORE, { keyPath: 'id' });
        qStore.createIndex('category', 'category', { unique: false });
        qStore.createIndex('order', 'order', { unique: false });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB'));
  });
}

async function idbGet<T>(key: string): Promise<T | null> {
  try {
    const db = await openDatabase();
    return await new Promise<T | null>((resolve, reject) => {
      const tx = db.transaction(IDB_KV_STORE, 'readonly');
      const store = tx.objectStore(IDB_KV_STORE);
      const req = store.get(key);
      req.onsuccess = () => resolve((req.result as T) ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

async function idbSet<T>(key: string, value: T): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(IDB_KV_STORE, 'readwrite');
      const store = tx.objectStore(IDB_KV_STORE);
      const req = store.put(value, key);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    // Ignore storage failure
  }
}

async function idbDelete(key: string): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(IDB_KV_STORE, 'readwrite');
      const store = tx.objectStore(IDB_KV_STORE);
      const req = store.delete(key);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    // Ignore
  }
}

async function idbGetAllQuestions(): Promise<Question[] | null> {
  try {
    const db = await openDatabase();
    const records = await new Promise<StoredQuestionRecord[]>((resolve, reject) => {
      const tx = db.transaction(IDB_QUESTIONS_STORE, 'readonly');
      const store = tx.objectStore(IDB_QUESTIONS_STORE);
      const req = store.getAll();
      req.onsuccess = () => resolve((req.result as StoredQuestionRecord[]) ?? []);
      req.onerror = () => reject(req.error);
    });

    if (records.length > 0) {
      records.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      return records.map(({ order: _order, ...question }) => question);
    }

    const legacy = await idbGet<Question[]>(QUESTIONS_STORAGE_KEY);
    if (Array.isArray(legacy) && legacy.length > 0) {
      return normalizeQuestions(legacy);
    }
    return null;
  } catch {
    return null;
  }
}

async function idbSaveAllQuestions(questions: Question[]): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(IDB_QUESTIONS_STORE, 'readwrite');
      const store = tx.objectStore(IDB_QUESTIONS_STORE);
      store.clear();
      questions.forEach((q, idx) => {
        const category = getQuestionCategory(q);
        const record: StoredQuestionRecord = {
          ...q,
          category,
          subject: q.subject ?? category,
          order: idx,
        };
        store.put(record);
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Failed to write questions_bank'));
    });
  } catch {
    // Fallback remains in localStorage if available
  }
}

async function idbClearAllQuestions(): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(IDB_QUESTIONS_STORE, 'readwrite');
      const store = tx.objectStore(IDB_QUESTIONS_STORE);
      store.clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore
  }
}

export function normalizeQuestions(rawList: unknown): Question[] {
  if (!Array.isArray(rawList) || rawList.length === 0) return DEFAULT_QUESTIONS;
  const parsed = parseQuestionBankPayload(rawList);
  return parsed.questions.length > 0 ? parsed.questions : DEFAULT_QUESTIONS;
}

function isLegacySampleBank(questions: Question[]): boolean {
  if (questions.length === 0 || questions.length > 15) return false;
  return questions.every((q) => /^q-(1[0-2]|[1-9])$/.test(q.id));
}

export function mergeSettingsWithDefaults(raw?: Partial<GameSettings> | null): GameSettings {
  const safe = raw && typeof raw === 'object' ? raw : {};
  const merged: GameSettings = {
    ...DEFAULT_SETTINGS,
    ...safe,
    roleTitles: {
      ...DEFAULT_ROLE_TITLES,
      ...(safe.roleTitles ?? {}),
    },
    redMembers: {
      ...DEFAULT_SETTINGS.redMembers,
      ...(safe.redMembers ?? {}),
    },
    blueMembers: {
      ...DEFAULT_SETTINGS.blueMembers,
      ...(safe.blueMembers ?? {}),
    },
    lifelines:
      Array.isArray(safe.lifelines) && safe.lifelines.length > 0
        ? safe.lifelines.map((item, idx) => ({
            ...(DEFAULT_LIFELINES[idx] ?? DEFAULT_LIFELINES[0]),
            ...item,
          }))
        : DEFAULT_LIFELINES.map((item) => ({ ...item })),
    trueAnswerBonus:
      typeof safe.trueAnswerBonus === 'number' && safe.trueAnswerBonus >= 0
        ? safe.trueAnswerBonus
        : 20,
    questionPoints:
      typeof safe.questionPoints === 'number' && safe.questionPoints >= 1
        ? safe.questionPoints
        : DEFAULT_SETTINGS.questionPoints,
    evidenceUnlockBonus:
      typeof safe.evidenceUnlockBonus === 'number' && safe.evidenceUnlockBonus >= 0
        ? safe.evidenceUnlockBonus
        : DEFAULT_SETTINGS.evidenceUnlockBonus,
    analysisPoints:
      typeof safe.analysisPoints === 'number' && safe.analysisPoints >= 0
        ? safe.analysisPoints
        : DEFAULT_SETTINGS.analysisPoints,
  };
  if (merged.missionTitle === 'ملف الخزينة المفقودة') {
    merged.missionTitle = DEFAULT_SETTINGS.missionTitle;
    merged.caseStory = DEFAULT_SETTINGS.caseStory;
  }
  return merged;
}

export async function fetchOfficialCulturalQuestions(): Promise<Question[]> {
  const response = await fetch(GAME_ASSETS.culturalQuestionsBank, {
    cache: 'force-cache',
  });
  if (!response.ok) {
    throw new Error(`Failed to load cultural questions JSON (${response.status})`);
  }
  const payload = await response.json();
  const parsed = parseQuestionBankPayload(payload);
  if (parsed.questions.length === 0) {
    throw new Error('Cultural questions JSON contained 0 valid questions');
  }
  return parsed.questions;
}

export function loadQuestions(): Question[] {
  try {
    const raw = localStorage.getItem(QUESTIONS_STORAGE_KEY);
    if (!raw) return DEFAULT_QUESTIONS;
    return normalizeQuestions(JSON.parse(raw));
  } catch {
    return DEFAULT_QUESTIONS;
  }
}

export function saveQuestions(questions: Question[]): void {
  try {
    localStorage.setItem(QUESTIONS_STORAGE_KEY, JSON.stringify(questions));
  } catch {
    // Ignore localStorage quota limits; IndexedDB holds full bank
  }
  void idbSaveAllQuestions(questions);
}

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return mergeSettingsWithDefaults(JSON.parse(raw) as Partial<GameSettings>);
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: GameSettings): void {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore
  }
  void idbSet(SETTINGS_STORAGE_KEY, settings);
}

export function loadMatchState(): SavedMatchState | null {
  try {
    const raw = localStorage.getItem(MATCH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedMatchState;
    if (!parsed || !Array.isArray(parsed.roundQuestions)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveMatchState(state: SavedMatchState): void {
  try {
    localStorage.setItem(MATCH_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore
  }
  void idbSet(MATCH_STORAGE_KEY, state);
}

export function saveLastRoundIds(ids: string[]): void {
  try {
    localStorage.setItem(LAST_ROUND_IDS_KEY, JSON.stringify(ids));
  } catch {
    // Ignore
  }
  void idbSet(LAST_ROUND_IDS_KEY, ids);
}

export function loadLastRoundIds(): string[] {
  try {
    const raw = localStorage.getItem(LAST_ROUND_IDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export function loadSessionUsedIds(): string[] {
  try {
    const raw = localStorage.getItem(SESSION_USED_IDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export function saveSessionUsedIds(ids: string[]): void {
  try {
    localStorage.setItem(SESSION_USED_IDS_KEY, JSON.stringify(ids));
  } catch {
    // Ignore
  }
  void idbSet(SESSION_USED_IDS_KEY, ids);
}

export function loadMatchHistory(): MatchHistoryRecord[] {
  try {
    const raw = localStorage.getItem(MATCH_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as MatchHistoryRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveMatchHistory(records: MatchHistoryRecord[]): void {
  try {
    localStorage.setItem(MATCH_HISTORY_KEY, JSON.stringify(records));
  } catch {
    // Ignore
  }
  void idbSet(MATCH_HISTORY_KEY, records);
}

export async function hydrateFromIndexedDB(): Promise<{
  questions: Question[] | null;
  settings: GameSettings | null;
  matchState: SavedMatchState | null;
  lastRoundIds: string[];
  sessionUsedIds: string[];
  matchHistory: MatchHistoryRecord[];
  idbHealthy: boolean;
}> {
  try {
    await idbSet('__health_check__', Date.now());
    const [
      idbQuestions,
      idbSettings,
      idbMatch,
      seededFlag,
      idbLastRoundIds,
      idbSessionUsedIds,
      idbMatchHistory,
    ] = await Promise.all([
      idbGetAllQuestions(),
      idbGet<GameSettings>(SETTINGS_STORAGE_KEY),
      idbGet<SavedMatchState>(MATCH_STORAGE_KEY),
      idbGet<boolean>(CULTURAL_SEEDED_KEY),
      idbGet<string[]>(LAST_ROUND_IDS_KEY),
      idbGet<string[]>(SESSION_USED_IDS_KEY),
      idbGet<MatchHistoryRecord[]>(MATCH_HISTORY_KEY),
    ]);

    let finalQuestions = idbQuestions;
    const localQuestions = loadQuestions();

    const existingQuestions =
      finalQuestions && finalQuestions.length > 0 ? finalQuestions : localQuestions;

    const needsCulturalSeed =
      !seededFlag &&
      (existingQuestions.length === 0 || isLegacySampleBank(existingQuestions));

    if (needsCulturalSeed || existingQuestions.length === 0) {
      try {
        const official600 = await fetchOfficialCulturalQuestions();
        finalQuestions = official600;
        await idbSaveAllQuestions(official600);
        await idbSet(CULTURAL_SEEDED_KEY, true);
        try {
          localStorage.setItem(QUESTIONS_STORAGE_KEY, JSON.stringify(official600));
        } catch {
          // Ignore quota limits
        }
      } catch {
        if (!finalQuestions && localQuestions.length > 0) {
          finalQuestions = localQuestions;
          await idbSaveAllQuestions(localQuestions);
        }
      }
    } else if (!finalQuestions && localQuestions.length > 0) {
      finalQuestions = localQuestions;
      await idbSaveAllQuestions(localQuestions);
    } else if (finalQuestions && finalQuestions.length > 0) {
      if (!seededFlag) {
        const customOnly = finalQuestions.filter((q) => !/^q-(1[0-2]|[1-9])$/.test(q.id));
        if (customOnly.length > 0 && customOnly.length < 50 && !finalQuestions.some((q) => q.id.startsWith('cq-'))) {
          try {
            const official600 = await fetchOfficialCulturalQuestions();
            finalQuestions = [...customOnly, ...official600];
            await idbSaveAllQuestions(finalQuestions);
          } catch {
            // Keep existing
          }
        }
        await idbSet(CULTURAL_SEEDED_KEY, true);
      }
      try {
        localStorage.setItem(QUESTIONS_STORAGE_KEY, JSON.stringify(finalQuestions));
      } catch {
        // Ignore
      }
    }

    let finalSettings = idbSettings ? mergeSettingsWithDefaults(idbSettings) : null;
    if (!finalSettings) {
      finalSettings = loadSettings();
      await idbSet(SETTINGS_STORAGE_KEY, finalSettings);
    } else {
      await idbSet(SETTINGS_STORAGE_KEY, finalSettings);
      try {
        localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(finalSettings));
      } catch {
        // Ignore
      }
    }

    const resolvedSessionIds = Array.isArray(idbSessionUsedIds)
      ? idbSessionUsedIds
      : loadSessionUsedIds();
    const resolvedHistory = Array.isArray(idbMatchHistory)
      ? idbMatchHistory
      : loadMatchHistory();

    return {
      questions: finalQuestions ? normalizeQuestions(finalQuestions) : null,
      settings: finalSettings,
      matchState: idbMatch ?? null,
      lastRoundIds: Array.isArray(idbLastRoundIds) ? idbLastRoundIds : loadLastRoundIds(),
      sessionUsedIds: resolvedSessionIds,
      matchHistory: resolvedHistory,
      idbHealthy: true,
    };
  } catch {
    try {
      const localQuestions = loadQuestions();
      if (localQuestions.length === 0 || isLegacySampleBank(localQuestions)) {
        const official600 = await fetchOfficialCulturalQuestions();
        try {
          localStorage.setItem(QUESTIONS_STORAGE_KEY, JSON.stringify(official600));
        } catch {
          // Ignore
        }
        return {
          questions: official600,
          settings: loadSettings(),
          matchState: loadMatchState(),
          lastRoundIds: loadLastRoundIds(),
          sessionUsedIds: loadSessionUsedIds(),
          matchHistory: loadMatchHistory(),
          idbHealthy: false,
        };
      }
    } catch {
      // Ignore
    }
    return {
      questions: null,
      settings: null,
      matchState: null,
      lastRoundIds: loadLastRoundIds(),
      sessionUsedIds: loadSessionUsedIds(),
      matchHistory: loadMatchHistory(),
      idbHealthy: false,
    };
  }
}

export async function restoreOfficialCulturalBank(): Promise<{
  questions: Question[];
  settings: GameSettings;
}> {
  const official600 = await fetchOfficialCulturalQuestions();
  await idbClearAllQuestions();
  await idbSaveAllQuestions(official600);
  await idbSet(CULTURAL_SEEDED_KEY, true);
  await idbSet(SETTINGS_STORAGE_KEY, DEFAULT_SETTINGS);
  await idbDelete(MATCH_STORAGE_KEY);
  await idbDelete(LAST_ROUND_IDS_KEY);
  await idbDelete(SESSION_USED_IDS_KEY);

  try {
    localStorage.setItem(QUESTIONS_STORAGE_KEY, JSON.stringify(official600));
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(DEFAULT_SETTINGS));
    localStorage.removeItem(MATCH_STORAGE_KEY);
    localStorage.removeItem(LAST_ROUND_IDS_KEY);
    localStorage.removeItem(SESSION_USED_IDS_KEY);
  } catch {
    // Ignore
  }

  return {
    questions: official600,
    settings: DEFAULT_SETTINGS,
  };
}

export async function checkIndexedDBHealth(): Promise<boolean> {
  try {
    const testKey = '__idb_probe__';
    const marker = String(Date.now());
    await idbSet(testKey, marker);
    const val = await idbGet<string>(testKey);
    await idbDelete(testKey);
    return val === marker;
  } catch {
    return false;
  }
}

export function resetAllStorage(): { questions: Question[]; settings: GameSettings } {
  try {
    localStorage.removeItem(QUESTIONS_STORAGE_KEY);
    localStorage.removeItem(SETTINGS_STORAGE_KEY);
    localStorage.removeItem(MATCH_STORAGE_KEY);
    localStorage.removeItem(LAST_ROUND_IDS_KEY);
    localStorage.removeItem(SESSION_USED_IDS_KEY);
    localStorage.removeItem(MATCH_HISTORY_KEY);
  } catch {
    // Ignore
  }
  void idbClearAllQuestions();
  void idbDelete(QUESTIONS_STORAGE_KEY);
  void idbDelete(SETTINGS_STORAGE_KEY);
  void idbDelete(MATCH_STORAGE_KEY);
  void idbDelete(CULTURAL_SEEDED_KEY);
  void idbDelete(LAST_ROUND_IDS_KEY);
  void idbDelete(SESSION_USED_IDS_KEY);
  void idbDelete(MATCH_HISTORY_KEY);
  return {
    questions: DEFAULT_QUESTIONS,
    settings: DEFAULT_SETTINGS,
  };
}
