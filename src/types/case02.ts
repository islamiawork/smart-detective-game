import { TeamId, TeamScoreBreakdown } from './game';

export type Case02StageId =
  | 'opening'
  | 'evidence_room'
  | 'interrogations'
  | 'evidence_board'
  | 'confrontation_reveal';

export type Case02EvidenceId =
  | 'ev01'
  | 'ev02'
  | 'ev03'
  | 'ev04'
  | 'ev05'
  | 'ev06'
  | 'ev07';

export type Case02SuspectId = 'samer' | 'yousef' | 'fouad' | 'adam';

export type Case02ScoreTaskId =
  | 'discover_evidence'
  | 'interpret_evidence'
  | 'spot_contradiction'
  | 'logical_deduction'
  | 'solve_case'
  | 'question_bank'
  | 'manual_adjust';

export interface Case02ScoreRubricItem {
  id: Case02ScoreTaskId;
  labelAr: string;
  points: number;
  descriptionAr: string;
}

export interface Case02EvidenceItem {
  id: Case02EvidenceId;
  number: number;
  titleAr: string;
  subtitleAr: string;
  imageSrc: string;
  locationFoundAr: string;
  initialDescriptionAr: string;
  guidingQuestionAr: string;
  hasAudioClip?: boolean;
  audioQuoteAr?: string;
  // Strictly hidden from players; shown only inside Game Master Secret Panel
  gmSecretInterpretationAr: string;
  gmRelatedConceptId: string;
}

export interface Case02InterrogationQuestion {
  id: string;
  questionAr: string;
  answerAr: string;
  unlockRequiresAnyEvidence?: Case02EvidenceId[];
  unlockConditionLabelAr?: string;
  gmNoteAr: string;
}

export interface Case02ConfrontationResponse {
  responseAr: string;
  moodAr: 'متماسك' | 'مرتبك' | 'دفاعي' | 'حذر';
  gmAnalysisAr: string;
}

export interface Case02SuspectProfile {
  id: Case02SuspectId;
  nameAr: string;
  roleAr: string;
  age: number;
  portraitSrc: string;
  backdropSrc: string;
  accentColor: string;
  initialStatementAr: string;
  questions: Case02InterrogationQuestion[];
  confrontations: Record<Case02EvidenceId, Case02ConfrontationResponse>;
  // Strictly hidden from players; shown only inside Game Master Secret Panel
  gmSecretRoleAr: string;
  gmReferenceAnswerAr: string;
  gmContradictionAr: string;
}

export interface Case02BoardConcept {
  id: string;
  titleAr: string;
  categoryAr: string;
  descriptionAr: string;
}

export interface Case02EvidenceNote {
  notes: string;
  deduction: string;
  savedAt?: number;
}

export interface Case02BoardLink {
  id: string;
  team: TeamId;
  evidenceId: Case02EvidenceId;
  targetType?: 'concept' | 'suspect';
  conceptId: string;
  suspectId?: Case02SuspectId;
  confidence?: 'confirmed' | 'assumption';
  reasoningAr: string;
  createdAt: number;
}

export interface Case02TeamTheory {
  whoClosedVault: string;
  howNaderDisappeared: string;
  wasItCrime: string;
  whatWasRealGoal: string;
  locked: boolean;
  submittedAt?: number;
}

export interface Case02ScoreEvent {
  id: string;
  team: TeamId;
  delta: number;
  taskId: Case02ScoreTaskId;
  reasonAr: string;
  timestamp: number;
}

export type Case02LifelineId = 'expert_lens' | 'truth_serum' | 'double_logic';

export interface Case02Hotspot {
  id: string;
  evidenceId: Case02EvidenceId;
  xPercent: number;
  yPercent: number;
  labelAr: string;
  clueHintAr: string;
}

export interface Case02TimelineItem {
  id: string;
  timeLabelAr: string;
  eventAr: string;
  correctOrder: number;
  gmInsightAr: string;
}

export interface Case02PlotTwist {
  id: string;
  titleAr: string;
  messageAr: string;
  severity: 'urgent' | 'bonus' | 'clue';
}

export interface Case02TeamRoles {
  evidenceLead: string;
  interrogator: string;
  contradictionFinder: string;
  spokesperson: string;
}

export interface Case02State {
  currentStage: Case02StageId;
  unlockedStageIndex: number; // 0..4 sequential progression gate
  activeTurn: TeamId;
  redTeamName: string;
  blueTeamName: string;
  redScore: number;
  blueScore: number;
  redBreakdown: TeamScoreBreakdown;
  blueBreakdown: TeamScoreBreakdown;
  scoreHistory: Case02ScoreEvent[];
  inspectedEvidenceIds: Case02EvidenceId[];
  curriculumLocksEnabled: boolean;
  unlockedEvidenceIds: Case02EvidenceId[]; // Unlocked via curriculum question or GM bypass
  evidenceUnlockedByTeam: Partial<Record<Case02EvidenceId, TeamId>>;
  evidenceBonusAwardedIds: Case02EvidenceId[];
  discoveredHotspotIds: string[];
  listenedAudioClip: boolean;
  evidenceNotes: Partial<Record<Case02EvidenceId, Case02EvidenceNote>>;
  askedQuestionIds: Partial<Record<Case02SuspectId, string[]>>;
  confrontedPairs: Partial<Record<Case02SuspectId, Case02EvidenceId[]>>;
  interrogationNotes: Partial<Record<Case02SuspectId, { red: string; blue: string }>>;
  interrogationChallengesCompleted: string[];
  boardLinks: Case02BoardLink[];
  timelineOrder: string[]; // Array of Case02TimelineItem ids in student order
  timelineVerified: boolean;
  stage4BonusQuestionUsed: boolean;
  redLifelinesUsed: Case02LifelineId[];
  blueLifelinesUsed: Case02LifelineId[];
  redRoles: Case02TeamRoles;
  blueRoles: Case02TeamRoles;
  activePlotTwist: Case02PlotTwist | null;
  redTheory: Case02TeamTheory;
  blueTheory: Case02TeamTheory;
  redTrueTheoryBonusAwarded: boolean;
  blueTrueTheoryBonusAwarded: boolean;
  revealTriggered: boolean;
  matchRecorded: boolean;
  gmAuthenticated: boolean;
  gmPin: string;
  updatedAt: number;
}


