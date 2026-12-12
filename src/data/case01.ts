import { GAME_ASSETS } from '../constants/assets';
import { CaseEvidence, CaseSuspect, CaseTimelineItem, EvidenceId, SuspectId } from '../types/game';

export interface CaseBlueprint {
  case_id: string;
  title_ar: string;
  title_en: string;
  setting: {
    location_ar: string;
    incident: string;
    crimeSceneSrc: string;
  };
  case_truth: {
    culprit_id: SuspectId;
    culprit_name_ar: string;
    motive: string;
    method_summary: string;
    accomplice_status: string;
    final_location: string;
  };
  suspects: CaseSuspect[];
  investigationEvidence: CaseEvidence[]; // Evidence 1-5 only
  finalRevealEvidence: CaseEvidence; // Evidence 6 (strictly final_reveal_only)
  timeline: CaseTimelineItem[];
  scoring: {
    correct_answer_points: number;
    wrong_answer_points: number;
    correct_accusation_points: number;
    wrong_accusation_points: number;
  };
}

export const INVESTIGATION_EVIDENCE_ORDER: EvidenceId[] = [
  'evidence_01',
  'evidence_02',
  'evidence_03',
  'evidence_04',
  'evidence_05',
];

export const CASE_01_ROYAL_JEWEL: CaseBlueprint = {
  case_id: 'case-01',
  title_ar: 'سرقة الجوهرة الملكية',
  title_en: 'The Royal Jewel Heist',
  setting: {
    location_ar: 'متحف الجوهرة الملكية',
    incident: 'اختفاء الجوهرة الملكية من صندوق العرض الزجاجي في القاعة الرئيسية أثناء الليل.',
    crimeSceneSrc: GAME_ASSETS.crimeScene,
  },
  case_truth: {
    culprit_id: 'suspect_guard',
    culprit_name_ar: 'حارس المتحف',
    motive: 'الطمع في قيمة الجوهرة واستغلال معرفته بإجراءات الأمن.',
    method_summary:
      'استغل الحارس صلاحياته، وتلقى رسالة قبل توقف الكاميرات، ثم أخذ الجوهرة وأخفاها مؤقتًا في خزانة الصيانة التي يشرف عليها.',
    accomplice_status: 'مرسل الرسالة مجهول؛ لا يُتهم أي مشتبه آخر بالتواطؤ.',
    final_location: 'خزانة الصيانة بقسم الخدمات داخل المتحف',
  },
  suspects: [
    {
      id: 'suspect_curator',
      name_ar: 'أمين المتحف',
      role_ar: 'المشرف الإداري على المعارض',
      portraitSrc: GAME_ASSETS.suspectCurator,
      visual_identity: 'شعر داكن ممزوج بالشيب، شارب، نظارة سوداء، بدلة خضراء وصديري بني.',
      statement_ar:
        'كنت في مكتبي أراجع بعض التقارير استعدادًا لافتتاح المعرض القادم. لم أخرج من المكتب إلا بعد سماع الإنذار بوقوع السرقة.',
      question_ar: 'هل لديك ما يثبت أنك كنت في مكتبك طوال فترة وقوع السرقة؟',
      assessment_ar: 'تحتاج روايته إلى تحقق من سجل المكتب أو شهادة من كان معه.',
      reveal_status: 'غير متورط',
    },
    {
      id: 'suspect_businessman',
      name_ar: 'رجل الأعمال',
      role_ar: 'مستثمر وزائر لكبار الشخصيات',
      portraitSrc: GAME_ASSETS.suspectBusinessman,
      visual_identity: 'شعر ولحية فضية، بدلة كحلية مخططة وربطة عنق حمراء.',
      statement_ar:
        'كنت خارج المتحف في اجتماع عمل مع أحد المستثمرين، ولم أدخل المتحف في ذلك اليوم إطلاقًا.',
      question_ar: 'هل يمكنك تقديم ما يثبت مكان وجودك وقت وقوع السرقة؟',
      assessment_ar: 'يمكن التحقق من موعد الاجتماع وشهادة المستثمر.',
      reveal_status: 'غير متورط',
    },
    {
      id: 'suspect_archaeologist',
      name_ar: 'عالم الآثار',
      role_ar: 'خبير ترميم وفحص القطع الأثرية',
      portraitSrc: GAME_ASSETS.suspectArchaeologist,
      visual_identity: 'لحية داكنة، قبعة استكشاف بنية، قميص بيج وسترة ميدانية وحقيبة ظهر.',
      statement_ar:
        'كنت في معمل الترميم داخل المتحف أفحص بعض القطع الأثرية، وخرجت منه قبل إطلاق الإنذار بدقائق.',
      question_ar: 'من يمكنه تأكيد وجودك في معمل الترميم في ذلك الوقت؟',
      assessment_ar: 'يجب مراجعة سجل معمل الترميم وكاميراته.',
      reveal_status: 'غير متورط',
    },
    {
      id: 'suspect_guard',
      name_ar: 'حارس المتحف',
      role_ar: 'المسؤول عن الحراسة الليلية',
      portraitSrc: GAME_ASSETS.suspectGuard,
      visual_identity: 'رجل قوي البنية بشارب، زي أمني كحلي وقبعة رسمية وشارات ذهبية وجهاز اتصال.',
      statement_ar:
        'كنت أقوم بجولتي المعتادة في أرجاء المتحف، ولا أعلم كيف توقفت الكاميرات. وعندما اكتشفت السرقة أبلغت الإدارة فورًا.',
      question_ar:
        'كيف تفسر وجود المفتاح الاحتياطي بحوزتك؟ ولماذا وصلتك رسالة قبل توقف الكاميرات بدقيقتين؟',
      assessment_ar: 'إجابته لا تفسر حيازته المفتاح الاحتياطي ولا الرسالة.',
      reveal_status: 'الجاني',
    },
  ],
  investigationEvidence: [
    {
      id: 'evidence_01',
      number: 1,
      title_ar: 'سجل الدخول والخروج',
      description_ar: 'يسجل دخول الحارس إلى قاعة الجوهرة الساعة 22:30 وخروجه الساعة 23:10.',
      player_text_ar: 'يثبت السجل وجود الحارس في القاعة خلال الفترة التي اختفت فيها الجوهرة.',
      supports: ['suspect_guard'],
      strength: 'قرينة زمنية',
      stage: 'investigation',
      logic_note: 'وجوده في القاعة جزء من عمله ولا يثبت وحده السرقة.',
      imageSrc: GAME_ASSETS.evidence01,
    },
    {
      id: 'evidence_02',
      number: 2,
      title_ar: 'تسجيل كاميرات المراقبة',
      description_ar: 'توقف تسجيل كاميرات قاعة الجوهرة من 22:30 إلى 22:42.',
      player_text_ar: 'حدث انقطاع غير معتاد في التسجيل لمدة 12 دقيقة خلال الفترة الحرجة.',
      supports: ['suspect_guard'],
      strength: 'قرينة فنية',
      stage: 'investigation',
      logic_note: 'الانقطاع يحتاج إلى تفسير ولا يحدد الفاعل وحده.',
      imageSrc: GAME_ASSETS.evidence02,
    },
    {
      id: 'evidence_03',
      number: 3,
      title_ar: 'آثار البصمة على واجهة العرض',
      description_ar:
        'عُثر على بصمة مطابقة لبصمة الحارس على الحافة الداخلية للجزء المكسور من الواجهة.',
      player_text_ar:
        'تطابقت البصمة الموجودة على الحافة الداخلية للزجاج المكسور مع بصمة الحارس.',
      supports: ['suspect_guard'],
      strength: 'قرينة مادية',
      stage: 'investigation',
      logic_note:
        'موضع البصمة على الحافة الداخلية المكسورة يجعلها أكثر دلالة من لمس الواجهة أثناء العمل.',
      imageSrc: GAME_ASSETS.evidence03,
    },
    {
      id: 'evidence_04',
      number: 4,
      title_ar: 'رسالة جهاز الاتصال',
      description_ar:
        'وصلت إلى جهاز الحارس الساعة 22:28 رسالة: «ابدأ الآن... ستتوقف الكاميرات لمدة 12 دقيقة».',
      player_text_ar:
        'تلقى الحارس رسالة قبل توقف الكاميرات بدقيقتين تتضمن معرفة مسبقة بمدة الانقطاع.',
      supports: ['suspect_guard'],
      strength: 'قرينة اتصال',
      stage: 'investigation',
      logic_note: 'هوية المرسل غير محسومة؛ لا تنسب الرسالة إلى أي مشتبه آخر.',
      imageSrc: GAME_ASSETS.evidence04,
    },
    {
      id: 'evidence_05',
      number: 5,
      title_ar: 'المفتاح الاحتياطي',
      description_ar:
        'عُثر على المفتاح الاحتياطي لقاعة الجوهرة بحوزة الحارس رغم أن التعليمات تنص على بقائه في مكتب الإدارة.',
      player_text_ar:
        'كان المفتاح الاحتياطي الذي يفترض أن يبقى في مكتب الإدارة بحوزة الحارس.',
      supports: ['suspect_guard'],
      strength: 'قرينة وصول',
      stage: 'investigation',
      logic_note: 'يدعم قدرته على الوصول إلى القاعة ويحتاج إلى الربط ببقية الأدلة.',
      imageSrc: GAME_ASSETS.evidence05,
    },
  ],
  finalRevealEvidence: {
    id: 'evidence_06',
    number: 6,
    title_ar: 'مكان إخفاء الجوهرة',
    description_ar:
      'عُثر على الجوهرة داخل صندوق مخملي في خزانة الصيانة بقسم الخدمات، وهي منطقة تقع ضمن نطاق إشراف الحارس.',
    player_text_ar:
      'في الكشف النهائي: عُثر على الجوهرة في خزانة الصيانة التي يشرف عليها الحارس.',
    supports: ['suspect_guard'],
    strength: 'دليل حاسم في الكشف النهائي',
    stage: 'final_reveal_only',
    logic_note: 'يُحظر عرض موقع الجوهرة قبل مرحلة الكشف النهائي.',
    imageSrc: GAME_ASSETS.evidence06,
  },
  timeline: [
    {
      time: '22:28',
      event_ar: 'وصلت إلى جهاز اتصال الحارس رسالة: «ابدأ الآن... ستتوقف الكاميرات لمدة 12 دقيقة».',
      evidence: 'evidence_04',
    },
    {
      time: '22:30',
      event_ar: 'دخل الحارس قاعة الجوهرة وفق سجل الدخول وبدأ انقطاع الكاميرات.',
      evidence: 'evidence_01,evidence_02',
    },
    {
      time: '22:30–22:42',
      event_ar: 'توقفت كاميرات القاعة لمدة 12 دقيقة.',
      evidence: 'evidence_02',
    },
    {
      time: 'أثناء الانقطاع',
      event_ar:
        'استخدم الحارس المفتاح الاحتياطي، وأخذ الجوهرة، وكسر واجهة العرض لإيهام المحققين بوجود اقتحام.',
      evidence: 'evidence_03,evidence_05',
    },
    {
      time: 'بعد السرقة',
      event_ar: 'أخفى الجوهرة مؤقتًا في خزانة الصيانة التي تقع ضمن نطاق إشرافه.',
      evidence: 'evidence_06',
    },
    {
      time: '23:10',
      event_ar: 'سجل الحارس خروجه من جولته الأمنية.',
      evidence: 'evidence_01',
    },
  ],
  scoring: {
    correct_answer_points: 1,
    wrong_answer_points: 0,
    correct_accusation_points: 20,
    wrong_accusation_points: 0,
  },
};

export function getCaseSuspect(id: SuspectId): CaseSuspect | undefined {
  return CASE_01_ROYAL_JEWEL.suspects.find((s) => s.id === id);
}

export function getInvestigationEvidence(id: EvidenceId): CaseEvidence | undefined {
  return CASE_01_ROYAL_JEWEL.investigationEvidence.find((e) => e.id === id);
}
