import { CASE_02_DEFAULT_TIMELINE_ORDER } from '../data/case02';
import { Case02State } from '../types/case02';
import { createEmptyBreakdown } from './storage';

const CASE02_STORAGE_KEY = 'smart_detective_case02_v1';
const IDB_NAME = 'smart_detective_db';
const IDB_KV_STORE = 'kv_store';

export function createInitialCase02State(
  redTeamName = 'الفريق الأحمر',
  blueTeamName = 'الفريق الأزرق'
): Case02State {
  return {
    currentStage: 'opening',
    unlockedStageIndex: 0,
    activeTurn: 'red',
    redTeamName: redTeamName.trim() || 'الفريق الأحمر',
    blueTeamName: blueTeamName.trim() || 'الفريق الأزرق',
    redScore: 0,
    blueScore: 0,
    redBreakdown: createEmptyBreakdown(),
    blueBreakdown: createEmptyBreakdown(),
    scoreHistory: [],
    inspectedEvidenceIds: [],
    curriculumLocksEnabled: true,
    unlockedEvidenceIds: ['ev01', 'ev02', 'ev04', 'ev05'],
    evidenceUnlockedByTeam: {},
    evidenceBonusAwardedIds: [],
    discoveredHotspotIds: [],
    listenedAudioClip: false,
    evidenceNotes: {},
    askedQuestionIds: {},
    confrontedPairs: {},
    interrogationNotes: {},
    interrogationChallengesCompleted: [],
    boardLinks: [],
    timelineOrder: [...CASE_02_DEFAULT_TIMELINE_ORDER],
    timelineVerified: false,
    stage4BonusQuestionUsed: false,
    redLifelinesUsed: [],
    blueLifelinesUsed: [],
    redRoles: {
      evidenceLead: '',
      interrogator: '',
      contradictionFinder: '',
      spokesperson: '',
    },
    blueRoles: {
      evidenceLead: '',
      interrogator: '',
      contradictionFinder: '',
      spokesperson: '',
    },
    activePlotTwist: null,
    redTheory: {
      whoClosedVault: '',
      howNaderDisappeared: '',
      wasItCrime: '',
      whatWasRealGoal: '',
      locked: false,
    },
    blueTheory: {
      whoClosedVault: '',
      howNaderDisappeared: '',
      wasItCrime: '',
      whatWasRealGoal: '',
      locked: false,
    },
    redTrueTheoryBonusAwarded: false,
    blueTrueTheoryBonusAwarded: false,
    revealTriggered: false,
    matchRecorded: false,
    gmAuthenticated: false,
    gmPin: '2025',
    updatedAt: Date.now(),
  };
}

function openCase02DB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(IDB_NAME, 2);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(IDB_KV_STORE)) {
        db.createObjectStore(IDB_KV_STORE);
      }
      if (!db.objectStoreNames.contains('questions_bank')) {
        const qStore = db.createObjectStore('questions_bank', { keyPath: 'id' });
        qStore.createIndex('category', 'category', { unique: false });
        qStore.createIndex('order', 'order', { unique: false });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('IndexedDB open error'));
  });
}

function sanitizeCase02State(
  raw: Partial<Case02State> | null | undefined,
  redTeamName: string,
  blueTeamName: string
): Case02State {
  const base = createInitialCase02State(redTeamName, blueTeamName);
  if (!raw || typeof raw !== 'object') return base;
  const fallbackRedBd = raw.redBreakdown
    ? { ...base.redBreakdown, ...raw.redBreakdown }
    : { ...base.redBreakdown, manualPoints: typeof raw.redScore === 'number' ? raw.redScore : 0 };
  const fallbackBlueBd = raw.blueBreakdown
    ? { ...base.blueBreakdown, ...raw.blueBreakdown }
    : { ...base.blueBreakdown, manualPoints: typeof raw.blueScore === 'number' ? raw.blueScore : 0 };

  return {
    ...base,
    ...raw,
    activeTurn: raw.activeTurn === 'blue' ? 'blue' : 'red',
    redTeamName: raw.redTeamName || base.redTeamName,
    blueTeamName: raw.blueTeamName || base.blueTeamName,
    redBreakdown: fallbackRedBd,
    blueBreakdown: fallbackBlueBd,
    scoreHistory: Array.isArray(raw.scoreHistory) ? raw.scoreHistory : [],
    inspectedEvidenceIds: Array.isArray(raw.inspectedEvidenceIds)
      ? raw.inspectedEvidenceIds
      : [],
    curriculumLocksEnabled:
      typeof raw.curriculumLocksEnabled === 'boolean'
        ? raw.curriculumLocksEnabled
        : base.curriculumLocksEnabled,
    unlockedEvidenceIds: Array.isArray(raw.unlockedEvidenceIds)
      ? raw.unlockedEvidenceIds
      : base.unlockedEvidenceIds,
    evidenceUnlockedByTeam: raw.evidenceUnlockedByTeam ?? {},
    evidenceBonusAwardedIds: Array.isArray(raw.evidenceBonusAwardedIds)
      ? raw.evidenceBonusAwardedIds
      : [],
    discoveredHotspotIds: Array.isArray(raw.discoveredHotspotIds)
      ? raw.discoveredHotspotIds
      : [],
    evidenceNotes: raw.evidenceNotes ?? {},
    askedQuestionIds: raw.askedQuestionIds ?? {},
    confrontedPairs: raw.confrontedPairs ?? {},
    interrogationNotes: raw.interrogationNotes ?? {},
    interrogationChallengesCompleted: Array.isArray(raw.interrogationChallengesCompleted)
      ? raw.interrogationChallengesCompleted
      : [],
    boardLinks: Array.isArray(raw.boardLinks) ? raw.boardLinks : [],
    timelineOrder:
      Array.isArray(raw.timelineOrder) && raw.timelineOrder.length === CASE_02_DEFAULT_TIMELINE_ORDER.length
        ? raw.timelineOrder
        : [...CASE_02_DEFAULT_TIMELINE_ORDER],
    stage4BonusQuestionUsed: Boolean(raw.stage4BonusQuestionUsed),
    redLifelinesUsed: Array.isArray(raw.redLifelinesUsed) ? raw.redLifelinesUsed : [],
    blueLifelinesUsed: Array.isArray(raw.blueLifelinesUsed) ? raw.blueLifelinesUsed : [],
    redRoles: { ...base.redRoles, ...(raw.redRoles ?? {}) },
    blueRoles: { ...base.blueRoles, ...(raw.blueRoles ?? {}) },
    redTheory: { ...base.redTheory, ...(raw.redTheory ?? {}) },
    blueTheory: { ...base.blueTheory, ...(raw.blueTheory ?? {}) },
    redTrueTheoryBonusAwarded: Boolean(raw.redTrueTheoryBonusAwarded),
    blueTrueTheoryBonusAwarded: Boolean(raw.blueTrueTheoryBonusAwarded),
    matchRecorded: Boolean(raw.matchRecorded),
    gmPin: typeof raw.gmPin === 'string' && raw.gmPin.trim() ? raw.gmPin : base.gmPin,
  };
}

export function loadCase02StateSync(
  redTeamName = 'الفريق الأحمر',
  blueTeamName = 'الفريق الأزرق'
): Case02State {
  try {
    const raw = localStorage.getItem(CASE02_STORAGE_KEY);
    if (!raw) return createInitialCase02State(redTeamName, blueTeamName);
    const parsed = JSON.parse(raw) as Partial<Case02State>;
    return sanitizeCase02State(parsed, redTeamName, blueTeamName);
  } catch {
    return createInitialCase02State(redTeamName, blueTeamName);
  }
}

export async function hydrateCase02StateFromIDB(
  redTeamName = 'الفريق الأحمر',
  blueTeamName = 'الفريق الأزرق'
): Promise<Case02State> {
  try {
    const db = await openCase02DB();
    const record = await new Promise<Partial<Case02State> | null>((resolve, reject) => {
      const tx = db.transaction(IDB_KV_STORE, 'readonly');
      const store = tx.objectStore(IDB_KV_STORE);
      const req = store.get(CASE02_STORAGE_KEY);
      req.onsuccess = () => resolve((req.result as Partial<Case02State>) ?? null);
      req.onerror = () => reject(req.error);
    });
    if (record) {
      const sanitized = sanitizeCase02State(record, redTeamName, blueTeamName);
      try {
        localStorage.setItem(CASE02_STORAGE_KEY, JSON.stringify(sanitized));
      } catch {
        // Ignore quota limits
      }
      return sanitized;
    }
  } catch {
    // Fallback to localStorage
  }
  return loadCase02StateSync(redTeamName, blueTeamName);
}

export function saveCase02State(state: Case02State): void {
  const toSave: Case02State = { ...state, updatedAt: Date.now() };
  try {
    localStorage.setItem(CASE02_STORAGE_KEY, JSON.stringify(toSave));
  } catch {
    // Ignore quota limits
  }
  void openCase02DB()
    .then(
      (db) =>
        new Promise<void>((resolve, reject) => {
          const tx = db.transaction(IDB_KV_STORE, 'readwrite');
          const store = tx.objectStore(IDB_KV_STORE);
          const req = store.put(toSave, CASE02_STORAGE_KEY);
          req.onsuccess = () => resolve();
          req.onerror = () => reject(req.error);
        })
    )
    .catch(() => {});
}

export async function resetCase02Storage(
  redTeamName = 'الفريق الأحمر',
  blueTeamName = 'الفريق الأزرق'
): Promise<Case02State> {
  const fresh = createInitialCase02State(redTeamName, blueTeamName);
  saveCase02State(fresh);
  return fresh;
}
