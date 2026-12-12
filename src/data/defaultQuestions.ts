import { CustomLifelineConfig, GameSettings, Question, TeamMemberRoles } from '../types/game';
import { ALL_CATEGORIES_KEY } from '../utils/questionBank';

export const DEFAULT_ROLE_TITLES: TeamMemberRoles = {
  leader: 'قائد الفريق',
  detective: 'المحقق',
  analyst: 'محلل الأدلة',
  spokesperson: 'المتحدث الرسمي',
};

export const DEFAULT_EMPTY_MEMBERS: TeamMemberRoles = {
  leader: '',
  detective: '',
  analyst: '',
  spokesperson: '',
};

export const DEFAULT_LIFELINES: CustomLifelineConfig[] = [
  {
    id: 'expert_lens',
    titleAr: 'عدسة الخبير',
    effectAr: 'طلب تلميح موجه من مدير اللعبة لتفسير أحد الأدلة الغامضة دون كشف الحل.',
    enabled: true,
  },
  {
    id: 'truth_serum',
    titleAr: 'مواجهة صريحة',
    effectAr: 'إلزام المشتبه به بالرد المباشر أمام الفصل دون مراوغة بتزكية المعلم.',
    enabled: true,
  },
  {
    id: 'double_logic',
    titleAr: 'حُجة مضاعفة ×2',
    effectAr: 'تفعيل مضاعفة النقاط على الاستنتاج المنطقي القادم إذا أقنع المعلم.',
    enabled: true,
  },
];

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
  questionOrderMode: 'random',
  turnSwitchMode: 'auto',
  questionPoints: 1,
  evidenceUnlockBonus: 2,
  analysisPoints: 3,
  trueAnswerBonus: 20,
  tieBreakerRule: 'highest_question_score',
  enableLifelines: true,
  enableInterrogationQuestions: true,
  enableCase02CurriculumLocks: true,
  showStageInfoBar: true,
  roleTitles: { ...DEFAULT_ROLE_TITLES },
  redMembers: { ...DEFAULT_EMPTY_MEMBERS },
  blueMembers: { ...DEFAULT_EMPTY_MEMBERS },
  lifelines: DEFAULT_LIFELINES.map((item) => ({ ...item })),
};

// Lightweight fallback only; the authoritative 600-question bank is loaded from
// /public/assets/aistudio/cultural_questions_600_eb07ec2e.json and persisted in IndexedDB.
export const DEFAULT_QUESTIONS: Question[] = [];
