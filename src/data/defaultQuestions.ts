import { GameSettings, Question } from '../types/game';
import { ALL_CATEGORIES_KEY } from '../utils/questionBank';

export const DEFAULT_SETTINGS: GameSettings = {
  soundEnabled: true,
  soundVolume: 0.7,
  autoAdvanceSeconds: 4,
  missionTitle: 'سرقة الجوهرة الملكية',
  caseStory:
    'في منتصف الليل، اختفت الجوهرة الملكية من صندوق العرض الزجاجي في القاعة الرئيسية بمتحف الجوهرة الملكية! على الفريق الأحمر والفريق الأزرق التنافس لحل التحديات الثقافية، جمع الأدلة، استجواب المشتبه بهم الأربعة، وكشف الجاني الحقيقي!',
  redTeamName: 'فريق المحققين الأحمر',
  blueTeamName: 'فريق المحققين الأزرق',
  questionCount: 10,
  selectedCategory: ALL_CATEGORIES_KEY,
};

// Lightweight fallback only; the authoritative 600-question bank is loaded from
// /public/assets/aistudio/cultural_questions_600_eb07ec2e.json and persisted in IndexedDB.
export const DEFAULT_QUESTIONS: Question[] = [];
