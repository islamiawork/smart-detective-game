export type GameStage =
  | 'INTRO'
  | 'MAIN_MENU'
  | 'MATCH_SETUP'
  | 'CASE_BRIEFING'
  | 'RULES'
  | 'GAMEPLAY'
  | 'VICTORY'
  | 'TEACHER_PANEL';

export type TeamId = 'red' | 'blue';

export interface Question {
  id: string;
  question: string;
  options: string[]; // 2, 3, or 4 choices
  correctIndex: number; // 0 to options.length - 1
  subject?: string;
  selectedForRound?: boolean;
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
}
