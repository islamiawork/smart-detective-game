export type GameStage =
  | 'INTRO'
  | 'MAIN_MENU'
  | 'MATCH_SETUP'
  | 'CASE_BRIEFING'
  | 'CRIME_SCENE'
  | 'SUSPECTS'
  | 'RULES'
  | 'GAMEPLAY'
  | 'INTERROGATIONS'
  | 'EVIDENCE_ANALYSIS'
  | 'ACCUSATION'
  | 'FINAL_REVEAL'
  | 'VICTORY'
  | 'TEACHER_PANEL'
  | 'TEAMS_RESULTS';

export type TeamId = 'red' | 'blue';

export type SelectedCaseId = 'case01' | 'case02';

export type QuestionOrderMode = 'random' | 'sequential';

export type TurnSwitchMode = 'auto' | 'manual';

export type TieBreakerRule =
  | 'highest_question_score'
  | 'correct_culprit_first'
  | 'shared_victory';

export type TeamRoleKey = 'leader' | 'detective' | 'analyst' | 'spokesperson';

export type TeamMemberRoles = Record<TeamRoleKey, string>;

export type LifelineKey = 'expert_lens' | 'truth_serum' | 'double_logic';

export interface CustomLifelineConfig {
  id: LifelineKey;
  titleAr: string;
  effectAr: string;
  enabled: boolean;
}

export interface TeamScoreBreakdown {
  questionPoints: number;
  evidenceBonus: number;
  analysisPoints: number;
  trueAnswerBonus: number;
  manualPoints: number;
}

export interface MatchHistoryRecord {
  id: string;
  caseId: SelectedCaseId;
  caseTitle: string;
  playedAt: number;
  redTeamName: string;
  blueTeamName: string;
  redTotal: number;
  blueTotal: number;
  winner: TeamId | 'draw';
  redBreakdown: TeamScoreBreakdown;
  blueBreakdown: TeamScoreBreakdown;
  badges: {
    red: string[];
    blue: string[];
  };
}

export type SuspectId =
  | 'suspect_curator'
  | 'suspect_businessman'
  | 'suspect_archaeologist'
  | 'suspect_guard'
  | 'samer'
  | 'yousef'
  | 'fouad'
  | 'adam';

export type EvidenceId =
  | 'evidence_01'
  | 'evidence_02'
  | 'evidence_03'
  | 'evidence_04'
  | 'evidence_05'
  | 'evidence_06'
  | 'ev01'
  | 'ev02'
  | 'ev03'
  | 'ev04'
  | 'ev05'
  | 'ev06'
  | 'ev07';

export interface CaseSuspect {
  id: SuspectId;
  name_ar: string;
  role_ar: string;
  portraitSrc: string;
  backdropSrc?: string;
  visual_identity: string;
  statement_ar: string;
  question_ar: string;
  assessment_ar: string;
  reveal_status: 'غير متورط' | 'الجاني';
}

export interface CaseEvidence {
  id: EvidenceId;
  number: number;
  title_ar: string;
  description_ar: string;
  player_text_ar: string;
  supports: SuspectId[];
  strength: string;
  stage: 'investigation' | 'final_reveal_only';
  logic_note: string;
  imageSrc: string;
  audioQuote?: string;
}

export interface CaseHotspotSpec {
  id: string;
  number: string;
  title: string;
  detail: string;
  xPercent: number;
  yPercent: number;
}

export interface CaseTimelineItem {
  time: string;
  event_ar: string;
  evidence: string;
}

export interface TeamAccusation {
  suspectId: SuspectId;
  evidenceId: EvidenceId;
  locked?: boolean;
  submittedAt?: number;
}

export interface Question {
  id: string;
  question: string;
  options: string[]; // 2, 3, or 4 choices
  correctIndex: number; // 0 to options.length - 1
  category?: string;
  subject?: string;
  selectedForRound?: boolean;
  sourceId?: number;
}

export interface GameSettings {
  soundEnabled: boolean;
  soundVolume: number; // 0 to 1
  autoAdvanceSeconds: number; // 0 means manual continue only
  missionTitle: string;
  caseStory: string;
  redTeamName: string;
  blueTeamName: string;
  questionCount: number;
  selectedCategory: string; // 'ALL' or specific category name
  questionOrderMode: QuestionOrderMode;
  turnSwitchMode: TurnSwitchMode;
  questionPoints: number;
  evidenceUnlockBonus: number;
  analysisPoints: number;
  trueAnswerBonus: number; // Fixed/default +20 for true final culprit/solution
  tieBreakerRule: TieBreakerRule;
  enableLifelines: boolean;
  enableInterrogationQuestions: boolean;
  enableCase02CurriculumLocks: boolean;
  showStageInfoBar: boolean;
  roleTitles: TeamMemberRoles;
  redMembers: TeamMemberRoles;
  blueMembers: TeamMemberRoles;
  lifelines: CustomLifelineConfig[];
}

export interface TeamState {
  id: TeamId;
  name: string;
  score: number;
  stars: number;
}

export interface AnswerFeedback {
  selectedIndex: number;
  isCorrect: boolean;
  team: TeamId;
  correctIndex: number;
  unlockedEvidenceId?: EvidenceId | null;
  pointsAwarded?: number;
}
