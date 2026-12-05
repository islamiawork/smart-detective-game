import { DEFAULT_QUESTIONS, DEFAULT_SETTINGS } from '../data/defaultQuestions';
import { GameSettings, Question } from '../types/game';

const QUESTIONS_STORAGE_KEY = 'smart_detective_questions_v1';
const SETTINGS_STORAGE_KEY = 'smart_detective_settings_v1';
const MATCH_STORAGE_KEY = 'smart_detective_match_v1';

const IDB_NAME = 'smart_detective_db';
const IDB_VERSION = 1;
const IDB_STORE = 'kv_store';

export interface SavedMatchState {
  roundQuestions: Question[];
  currentIndex: number;
  redScore: number;
  blueScore: number;
  redStars: number;
  blueStars: number;
  inProgress: boolean;
}

export interface FullBackupPayload {
  backupVersion: number;
  exportedAt: string;
  missionTitle: string;
  settings: GameSettings;
  questions: Question[];
  matchState?: SavedMatchState;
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
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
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
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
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
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      const req = store.put(value, key);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    // Fallback remains in localStorage
  }
}

async function idbDelete(key: string): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      const req = store.delete(key);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    // Ignore
  }
}

export function normalizeQuestions(rawList: unknown): Question[] {
  if (!Array.isArray(rawList) || rawList.length === 0) return DEFAULT_QUESTIONS;
  return rawList.map((raw, idx) => {
    const q = (raw || {}) as Partial<Question>;
    const rawOptions = Array.isArray(q.options) ? q.options.slice(0, 4).map((o) => String(o ?? '')) : [];
    const normalizedOptions = rawOptions.length >= 2 ? rawOptions : ['', ''];
    const rawCorrect = Number(q.correctIndex);
    const validCorrect =
      Number.isInteger(rawCorrect) && rawCorrect >= 0 && rawCorrect < normalizedOptions.length
        ? rawCorrect
        : 0;
    return {
      id: q.id || `q-${Date.now()}-${idx}`,
      question: String(q.question || ''),
      options: normalizedOptions,
      correctIndex: validCorrect,
      subject: q.subject ? String(q.subject) : undefined,
      selectedForRound: q.selectedForRound !== false,
    };
  });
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
    // Ignore
  }
  void idbSet(QUESTIONS_STORAGE_KEY, questions);
}

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
    };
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

export async function hydrateFromIndexedDB(): Promise<{
  questions: Question[] | null;
  settings: GameSettings | null;
  matchState: SavedMatchState | null;
  idbHealthy: boolean;
}> {
  try {
    // Verify IndexedDB read/write works
    await idbSet('__health_check__', Date.now());
    const [q, s, m] = await Promise.all([
      idbGet<Question[]>(QUESTIONS_STORAGE_KEY),
      idbGet<GameSettings>(SETTINGS_STORAGE_KEY),
      idbGet<SavedMatchState>(MATCH_STORAGE_KEY),
    ]);

    // Seed IndexedDB from localStorage if IDB is empty on first upgrade
    if (!q) {
      const localQ = loadQuestions();
      await idbSet(QUESTIONS_STORAGE_KEY, localQ);
    } else {
      try {
        localStorage.setItem(QUESTIONS_STORAGE_KEY, JSON.stringify(q));
      } catch {
        // Ignore
      }
    }

    if (!s) {
      const localS = loadSettings();
      await idbSet(SETTINGS_STORAGE_KEY, localS);
    } else {
      try {
        localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(s));
      } catch {
        // Ignore
      }
    }

    return {
      questions: q ? normalizeQuestions(q) : null,
      settings: s ? { ...DEFAULT_SETTINGS, ...s } : null,
      matchState: m ?? null,
      idbHealthy: true,
    };
  } catch {
    return {
      questions: null,
      settings: null,
      matchState: null,
      idbHealthy: false,
    };
  }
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
  } catch {
    // Ignore
  }
  void idbDelete(QUESTIONS_STORAGE_KEY);
  void idbDelete(SETTINGS_STORAGE_KEY);
  void idbDelete(MATCH_STORAGE_KEY);
  return {
    questions: DEFAULT_QUESTIONS,
    settings: DEFAULT_SETTINGS,
  };
}
