import { GAME_ASSETS } from '../constants/assets';
import {
  CaseEvidence,
  CaseHotspotSpec,
  CaseSuspect,
  CaseTimelineItem,
  EvidenceId,
  SelectedCaseId,
  SuspectId,
} from '../types/game';

export interface CaseBlueprint {
  case_id: SelectedCaseId;
  title_ar: string;
  title_en: string;
  story_ar: string;
  briefingBackdropSrc?: string;
  accusationQuestionAr: string;
  secretSlotTitleAr: string;
  secretSlotSubtitleAr: string;
  revealTabTitleAr: string;
  revealBoardSrc: string;
  revealBoardAltAr: string;
  revealCulpritHeadingAr: string;
  revealMethodHeadingAr: string;
  revealFounder?: {
    name_ar: string;
    role_ar: string;
    imageSrc: string;
    fullRecordingText: string;
    closingQuote: string;
  };
  setting: {
    location_ar: string;
    incident: string;
    crimeSceneSrc: string;
    hotspots: CaseHotspotSpec[];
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
  investigationEvidence: CaseEvidence[];
  finalRevealEvidence: CaseEvidence;
  timeline: CaseTimelineItem[];
}

export const CASE_01_INVESTIGATION_ORDER: EvidenceId[] = [
  'evidence_01',
  'evidence_02',
  'evidence_03',
  'evidence_04',
  'evidence_05',
];

export const CASE_02_INVESTIGATION_ORDER: EvidenceId[] = [
  'ev01',
  'ev02',
  'ev03',
  'ev04',
  'ev05',
  'ev06',
  'ev07',
];

export const CASE_01_ROYAL_JEWEL: CaseBlueprint = {
  case_id: 'case01',
  title_ar: 'سرقة الجوهرة الملكية',
  title_en: 'The Royal Jewel Heist',
  story_ar:
    'في منتصف الليل، اختفت الجوهرة الملكية من القاعة الرئيسية في المتحف، وانقطعت الكاميرات 12 دقيقة كاملة! لديكم 4 مشتبه بهم و5 أدلة مخفية. أجيبوا عن التحديات لفتح الأدلة واكتشفوا الجاني الحقيقي قبل انتهاء الوقت!',
  accusationQuestionAr: '1. من هو الجاني الحقيقي؟',
  secretSlotTitleAr: 'الدليل السادس: موقع إخفاء الجوهرة',
  secretSlotSubtitleAr: 'سري — يظهر فقط في مرحلة كشف الحقيقة النهائية',
  revealTabTitleAr: 'الدليل 6: مكان الجوهرة',
  revealBoardSrc: GAME_ASSETS.finalRevealBoard,
  revealBoardAltAr: 'كشف الحقيقة: حارس المتحف هو الجاني',
  revealCulpritHeadingAr: 'الجاني الحقيقي',
  revealMethodHeadingAr: 'كيف تمت السرقة؟',
  setting: {
    location_ar: 'متحف الجوهرة الملكية',
    incident: 'اختفاء الجوهرة الملكية من صندوق العرض الزجاجي في القاعة الرئيسية أثناء الليل.',
    crimeSceneSrc: GAME_ASSETS.crimeScene,
    hotspots: [
      {
        id: 'display_case',
        number: '1',
        title: 'صندوق العرض المكسور',
        detail:
          'تم كسر الواجهة الزجاجية لصندوق الجوهرة الملكية في منتصف القاعة، مما يثير سؤالاً: هل كان اقتحاماً خارجياً أم تمويهاً؟',
        xPercent: 50,
        yPercent: 46,
      },
      {
        id: 'floor_prints',
        number: '2',
        title: 'آثار الأقدام والقفازات',
        detail: 'رُصدت آثار أقدام وأدلة مادية على أرضية القاعة قرب واجهة العرض المكسورة.',
        xPercent: 41,
        yPercent: 74,
      },
      {
        id: 'cctv_camera',
        number: '3',
        title: 'كاميرات المراقبة في القاعة',
        detail: 'تُظهر كاميرات القاعة الرئيسية انقطاعاً غامضاً في التسجيل استمر 12 دقيقة متواصلة.',
        xPercent: 18,
        yPercent: 22,
      },
      {
        id: 'access_route',
        number: '4',
        title: 'مسار الدخول والخروج',
        detail: 'تخضع أبواب القاعة لصلاحيات دخول محددة؛ يجب فحص سجل الدخول والمفاتيح الاحتياطية.',
        xPercent: 77,
        yPercent: 58,
      },
    ],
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
      visual_identity:
        'يتولى إدارة قاعات العرض وتنسيق المعارض الرسمية داخل المتحف، ويحتفظ بصلاحيات إدارية ومفاتيح وتنظيم جداول الفعاليات.',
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
      visual_identity:
        'أحد كبار الممولين والمهتمين باقتناء التحف النادرة، يتمتع بنفوذ مالي وعلاقات وثيقة تتيح له حضور الفعاليات الخاصة بالمتحف.',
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
      visual_identity:
        'متخصص في فحص المقتنيات التاريخية وترميم القطع الدقيقة، ويمتلك خبرة ميدانية وفنية في التعامل مع خزائن العرض الحساسة.',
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
      visual_identity:
        'يتولى تأمين أروقة المتحف ومراقبة المداخل خلال المناوبات الليلية، ولديه إلمام كامل بمسارات الدوريات وإجراءات الأمن اليومية.',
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
};

export const CASE_02_LOCKED_VAULT: CaseBlueprint = {
  case_id: 'case02',
  title_ar: 'لغز الخزنة المغلقة واختفاء المؤسس',
  title_en: 'The Locked Vault Mystery',
  story_ar:
    'عند الساعة 8:30 مساءً في مركز أبحاث المستقبل، اختفى المؤسس الدكتور نادر السالمي قبيل الاجتماع الحاسم، ووُجدت الخزنة السرية مغلقة من الخارج دون كسر أو اختراق إلكتروني! لديكم 4 مشتبه بهم و7 أدلة غامضة. أجيبوا عن التحديات لفتح الأدلة واكتشفوا من أغلق الخزنة وما حقيقة الاختفاء!',
  briefingBackdropSrc: GAME_ASSETS.case02ResearchCenter,
  accusationQuestionAr: '1. من الشخص الذي أغلق الخزنة السرية؟',
  secretSlotTitleAr: 'ما داخل الخزنة السرية والتسجيل الكامل',
  secretSlotSubtitleAr: 'سري — يظهر فقط عند فتح الخزنة في مرحلة كشف الحقيقة النهائية',
  revealTabTitleAr: 'داخل الخزنة والتسجيل الكامل',
  revealBoardSrc: GAME_ASSETS.case02VaultRoom,
  revealBoardAltAr: 'غرفة الخزنة السرية وحقيقة اختبار الدكتور نادر السالمي',
  revealCulpritHeadingAr: 'من أغلق الخزنة (شريك الاختبار)',
  revealMethodHeadingAr: 'حقيقة اختفاء المؤسس وإغلاق الخزنة',
  revealFounder: {
    name_ar: 'الدكتور نادر السالمي',
    role_ar: 'مؤسس مركز أبحاث المستقبل',
    imageSrc: GAME_ASSETS.case02Nader,
    fullRecordingText:
      '«إذا كنتم تسمعون هذا التسجيل… فهذا يعني أنكم استطعتم الوصول إلى الخزنة. لم أختفِ قسرًا… ولم تكن هناك جريمة من الأساس. كل ما حدث الليلة كان اختبارًا صُمم بعناية لقياس قدرتكم على التفكير النقدي وربط الأدلة وعدم التسرع في إصدار الأحكام. الدكتور سامر لم يكن متهمًا… بل كان شريكي في تنفيذ هذا الاختبار.»',
    closingQuote: '«المحقق الحقيقي… لا يبحث فقط عن إجابة، بل يفهم كيف يربط الحقيقة.»',
  },
  setting: {
    location_ar: 'مركز أبحاث المستقبل – مكتب المؤسس والخزنة السرية',
    incident:
      'اختفاء الدكتور نادر السالمي قبل اجتماع 8:30 مساءً وإغلاق الخزنة السرية من الخارج دون أي اختراق إلكتروني.',
    crimeSceneSrc: GAME_ASSETS.case02NaderOffice,
    hotspots: [
      {
        id: 'vault_door',
        number: '1',
        title: 'آلية الإغلاق والمخطط الهندسي',
        detail:
          'خزنة فولاذية مغلقة تمامًا من الخارج دون أثر لكسر أو اختراق إلكتروني، ومخططها الهندسي يوضح وجود قفل يدوي إداري.',
        xPercent: 78,
        yPercent: 33,
      },
      {
        id: 'desk_clues',
        number: '2',
        title: 'الورقة الممزقة وقطعة الشطرنج',
        detail:
          'قصاصة بخط الدكتور نادر تحمل عبارة «...المرحلة الأخيرة...» وبجوارها قطعة الملك الأسود موضوعة بعناية تحت الضوء.',
        xPercent: 48,
        yPercent: 61,
      },
      {
        id: 'watch_and_glass',
        number: '3',
        title: 'الكأس المكسور والساعة المتوقفة',
        detail:
          'كأس مهشم دون أي آثار دماء أو عراك، وساعة جيب متوقفة عند 8:17 بسبب عطل ميكانيكي لا يُعتمد عليه مقارنة بسجل النظام الرقمي.',
        xPercent: 60,
        yPercent: 75,
      },
      {
        id: 'voice_recorder',
        number: '4',
        title: 'جهاز التسجيل الصوتي الرقمي',
        detail:
          'مؤشر أحمر خافت وعبارة مبتورة بصوت هادئ: «بدأت المرحلة الأخيرة...» دون أي نبرة استغاثة أو خوف.',
        xPercent: 20,
        yPercent: 52,
      },
    ],
  },
  case_truth: {
    culprit_id: 'samer',
    culprit_name_ar: 'الدكتور سامر الكيلاني (بالتنسيق مع المؤسس)',
    motive: 'تنفيذ اختبار تفكير نقدي صممه الدكتور نادر السالمي لقياس دقة التحليل وعدم التسرع.',
    method_summary:
      'دخل الدكتور نادر السالمي الخزنة السرية طوعًا، ونفّذ الدكتور سامر الكيلاني بروتوكول الإغلاق السري يدويًا من الخارج بصلاحيته الإدارية، مع تعديل موعد المستثمر فؤاد، بينما أثبت سجل النظام الرقمي عدم وجود اختراق إلكتروني.',
    accomplice_status:
      'لم تكن هناك جريمة: سامر شريك نادر في الاختبار، ويوسف أثبت المرجع الرقمي، وآدم علم بوجود اختبار دون تفاصيل، وفؤاد بريء.',
    final_location: 'داخل غرفة الخزنة السرية — الدكتور نادر السالمي بخير وأمان',
  },
  suspects: [
    {
      id: 'samer',
      name_ar: 'الدكتور سامر الكيلاني',
      role_ar: 'مدير المركز',
      portraitSrc: GAME_ASSETS.case02Samer,
      backdropSrc: GAME_ASSETS.case02NaderOffice,
      visual_identity:
        'يشرف على الإدارة العليا للمركز ويمتلك صلاحيات أمنية وإدارية واسعة، وكان على تواصل مباشر مع المؤسس ومُطلعًا على الإجراءات السرية الخاصة بالخزنة.',
      statement_ar:
        'كنت أراجع ملفات الاجتماع السنوي حتى الثامنة والربع، وعندما توجهت لجناح الدكتور نادر وجدت الخزنة مغلقة والمكتب خاليًا، وبادرت فورًا بطلب التحقيق.',
      question_ar:
        'الرسم الهندسي يثبت وجود إغلاق يدوي ميكانيكي من الخارج دون إنذار؛ لماذا أمرت بتأخير دعوة المستثمر وما صلتك ببروتوكول الإغلاق السري؟',
      assessment_ar:
        'يمتلك صلاحية الإغلاق الإداري اليدوي من الخارج وأمر بتأخير موعد فؤاد، ويبدو متماسكًا لأنه شريك نادر في تنفيذ الاختبار.',
      reveal_status: 'الجاني',
    },
    {
      id: 'yousef',
      name_ar: 'يوسف مراد',
      role_ar: 'مهندس الأنظمة',
      portraitSrc: GAME_ASSETS.case02Yousef,
      backdropSrc: GAME_ASSETS.case02ControlRoom,
      visual_identity:
        'المسؤول الأول عن الأنظمة التقنية والأمن السيبراني داخل المركز، يتمتع بتركيز تحليلي وقدرة مباشرة على فحص سجلات الأنظمة والوصول الرقمي.',
      statement_ar:
        'كنت في غرفة التحكم أتابع الخوادم طوال المساء. سجل النظام الرقمي لم يرصد أي اختراق إلكتروني خارجي، بل سجّل عملية إغلاق إدارية معتمدة ضمن نافذة دقيقة.',
      question_ar:
        'هل نعتمد الساعة المتوقفة عند 8:17 أم سجل النظام الرقمي لتحديد وقت إغلاق الخزنة؟',
      assessment_ar:
        'سجل النظام الرقمي هو المرجع الأدق وأثبت وجود عملية إغلاق إدارية ونفى أي اختراق إلكتروني، بينما الساعة المتوقفة مجرد عطل ميكانيكي.',
      reveal_status: 'غير متورط',
    },
    {
      id: 'fouad',
      name_ar: 'فؤاد الراشد',
      role_ar: 'المستثمر الرئيسي',
      portraitSrc: GAME_ASSETS.case02Fouad,
      backdropSrc: GAME_ASSETS.case02FouadOffice,
      visual_identity:
        'الممول الرئيسي للمركز وتربطه بالمؤسس شراكة مالية وتجارية مهمة، يتابع استثماراته بدقة وحسابات واضحة ويحرص على حسم مستقبل مشاريعه.',
      statement_ar:
        'وصلت بعد الثامنة والربع وفق إشعار تعديل الموعد لحضور الاجتماع المالي الحاسم، لكني صُدمت بغياب الدكتور نادر وإغلاق الخزنة.',
      question_ar:
        'لماذا تأخر موعد وصولك من الثامنة إلى الثامنة والنصف عبر الدعوة المعدلة؟ وهل سمعت أي صراخ عند وصولك؟',
      assessment_ar:
        'توتره المالي شبهة ظاهرية فقط؛ الدعوة المعدلة تثبت أنه أُبعد عن الجناح قبل لحظة الإغلاق ولا يملك صلاحية الخزنة.',
      reveal_status: 'غير متورط',
    },
    {
      id: 'adam',
      name_ar: 'آدم منصور',
      role_ar: 'المساعد الشخصي',
      portraitSrc: GAME_ASSETS.case02Adam,
      backdropSrc: GAME_ASSETS.case02ResearchCenter,
      visual_identity:
        'يتولى تنظيم جدول أعمال المؤسس ومراسلاته واجتماعاته اليومية، ويعرف أدق تفاصيل تحركاته والترتيبات التي تسبق لقاءاته المهمة.',
      statement_ar:
        'رتبت ملفات الاجتماع قبل الثامنة، وأخبرني الدكتور نادر أنه يُعد اختبارًا خاصًا دون أن يكشف تفاصيله، ثم أرسلني للأرشيف السفلي وعدلت الدعوة بأمر من الدكتور سامر.',
      question_ar:
        'هل كان الكأس مكسورًا أو التسجيل الصوتي موجودًا قبل مغادرتك للأرشيف؟ ومن أمرك بتعديل دعوة المستثمر؟',
      assessment_ar:
        'شاهد رئيسي بريء؛ علم بوجود اختبار خاص دون تفاصيل، وأثبت أن التسجيل وُضع بعد مغادرته وأن سامر أمر بتأخير فؤاد.',
      reveal_status: 'غير متورط',
    },
  ],
  investigationEvidence: [
    {
      id: 'ev01',
      number: 1,
      title_ar: 'الكأس الكريستالي المكسور',
      description_ar:
        'عُثر على كأس زجاجي مهشم وبقعة ماء مسكوبة بجوار الطاولة دون أي آثار دماء أو مقاومة عنيفة.',
      player_text_ar:
        'وجود كأس مكسور دون دماء أو فوضى يشير إلى تسرع أو تمويه لإيهام المحقق بوقوع عراك.',
      supports: ['samer'],
      strength: 'قرينة مادية (نفي العراك)',
      stage: 'investigation',
      logic_note: 'غياب العنف يضعف فرضية الاختطاف القسري ويدعو لعدم التسرع.',
      imageSrc: GAME_ASSETS.case02Evidence01,
    },
    {
      id: 'ev02',
      number: 2,
      title_ar: 'الورقة الممزقة',
      description_ar:
        'قصاصات رسالة بخط الدكتور نادر السالمي يظهر فيها بوضوح عبارة: «... المرحلة الأخيرة ...».',
      player_text_ar:
        'عبارة «المرحلة الأخيرة» بخط المؤسس تتطابق مع التسجيل الصوتي وتدل على خطة مسبقة.',
      supports: ['samer'],
      strength: 'قرينة نصية',
      stage: 'investigation',
      logic_note: 'تثبت أن الدكتور نادر كان يعدّ خطة منظمة قبل إغلاق الخزنة.',
      imageSrc: GAME_ASSETS.case02Evidence02,
    },
    {
      id: 'ev03',
      number: 3,
      title_ar: 'الساعة المتوقفة',
      description_ar:
        'ساعة جيب فضية متوقفة عند 8:17 نتيجة عطل ميكانيكي داخلي، بينما المرجع الزمني الأدق هو سجل النظام الرقمي.',
      player_text_ar:
        'توقف الساعة عند 8:17 عطل ميكانيكي غير موثوق مقارنة بدقة سجل النظام الرقمي لدى مهندس الأنظمة.',
      supports: ['yousef', 'samer'],
      strength: 'فخ زمني (مرجع غير موثوق)',
      stage: 'investigation',
      logic_note: 'لا تعتمد على الساعة المتوقفة؛ قارنها دائمًا بسجل النظام الرقمي.',
      imageSrc: GAME_ASSETS.case02Evidence03,
    },
    {
      id: 'ev04',
      number: 4,
      title_ar: 'التسجيل الصوتي',
      description_ar:
        'جهاز تسجيل محمول يحتوي على عبارة مبتورة بصوت هادئ واثق: «بدأت المرحلة الأخيرة...».',
      player_text_ar:
        'صوت الدكتور نادر في التسجيل هادئ تمامًا دون استغاثة، ما يشير لبدء خطوة مدروسة.',
      supports: ['samer'],
      strength: 'قرينة صوتية',
      stage: 'investigation',
      logic_note: 'نبرة الهدوء تدل على قرار طوعي وليس خطرًا أو تهديدًا.',
      imageSrc: GAME_ASSETS.case02Evidence04,
      audioQuote: 'بدأت المرحلة الأخيرة...',
    },
    {
      id: 'ev05',
      number: 5,
      title_ar: 'قطعة الشطرنج (الملك الأسود)',
      description_ar:
        'قطعة «الملك الأسود» موضوعة بعناية منفردة تحت الإضاءة كرسالة صامتة.',
      player_text_ar:
        'وضع «الملك» وحيدًا دون فوضى يرمز إلى انسحاب تكتيكي مدروس بالاتفاق مع شريك القرار.',
      supports: ['samer'],
      strength: 'قرينة رمزية',
      stage: 'investigation',
      logic_note: 'الشطرنج لغة رمزية مشتركة بين الدكتور نادر والدكتور سامر.',
      imageSrc: GAME_ASSETS.case02Evidence05,
    },
    {
      id: 'ev06',
      number: 6,
      title_ar: 'الدعوة المعدلة',
      description_ar:
        'بطاقة دعوة اجتماع المستثمر فؤاد الراشد وعليها شريط أبيض يؤجل حضوره إلى 8:30 بأمر من الإدارة.',
      player_text_ar:
        'تعديل الدعوة أخّر وصول المستثمر فؤاد عمدًا لإبعاده عن لحظة إغلاق الخزنة، ما يبرئ فؤاد.',
      supports: ['samer'],
      strength: 'قرينة تنظيمية',
      stage: 'investigation',
      logic_note: 'أُصدر التعديل من مكتب الإدارة (الدكتور سامر) ونفّذه آدم.',
      imageSrc: GAME_ASSETS.case02Evidence06,
    },
    {
      id: 'ev07',
      number: 7,
      title_ar: 'الرسم الهندسي للخزنة',
      description_ar:
        'مخطط يوضح وجود آلية «إغلاق يدوي خارجي» ميكانيكية لا تطلق الإنذار ولا يملك مفتاحها سوى سامر ونادر.',
      player_text_ar:
        'الدليل الحاسم: الخزنة تُغلق يدويًا من الخارج بصلاحية إدارية لا يملكها إلا الدكتور سامر والمؤسس.',
      supports: ['samer'],
      strength: 'الدليل الهندسي الحاسم',
      stage: 'investigation',
      logic_note: 'يفسر كيف أُغلقت الخزنة دون كسر أو اختراق إلكتروني ويثبت تنفيذ سامر للإغلاق.',
      imageSrc: GAME_ASSETS.case02Evidence07,
    },
  ],
  finalRevealEvidence: {
    id: 'ev07',
    number: 7,
    title_ar: 'غرفة الخزنة السرية والتسجيل الكامل',
    description_ar:
      'عند فتح الخزنة السرية يتبين أن الدكتور نادر السالمي بأمان تمامًا، وترك التسجيل الكامل الذي يشيد بقدرة المحققين ويكشف أن الدكتور سامر كان شريكه في تنفيذ هذا الاختبار.',
    player_text_ar:
      'داخل الخزنة السرية: لم تكن هناك جريمة، بل اختبار ذكاء وتفكير نقدي بالتنسيق بين الدكتور نادر والدكتور سامر.',
    supports: ['samer'],
    strength: 'الكشف النهائي للحقيقة',
    stage: 'final_reveal_only',
    logic_note: 'يظهر عند فتح الخزنة في مرحلة الكشف النهائي.',
    imageSrc: GAME_ASSETS.case02VaultRoom,
  },
  timeline: [
    {
      time: '8:05 م',
      event_ar:
        'صرف المساعد آدم منصور للأرشيف السفلي وإرسال تعديل موعد الدعوة لتأخير المستثمر فؤاد بأمر الدكتور سامر.',
      evidence: 'ev06',
    },
    {
      time: '8:15 م',
      event_ar:
        'رصد سجل النظام الرقمي بدء التحديث المجدول في الممر الجانبي مع استبعاد أي اختراق إلكتروني خارجي.',
      evidence: 'ev03',
    },
    {
      time: 'عملية الإغلاق',
      event_ar:
        'دخل الدكتور نادر الخزنة طوعًا، ونفّذ الدكتور سامر بروتوكول الإغلاق السري يدويًا من الخارج (بينما الساعة 8:17 معطلة ميكانيكيًا).',
      evidence: 'ev07',
    },
    {
      time: '8:22 م',
      event_ar: 'وصول المستثمر فؤاد الراشد متأخرًا بسبب الدعوة المعدلة وملاحظة هدوء الممر التام.',
      evidence: 'ev06',
    },
    {
      time: '8:30 م',
      event_ar: 'إعلان د. سامر الكيلاني اكتشاف اختفاء المؤسس وبدء تحدي التحقيق أمام الفريقين.',
      evidence: 'ev04,ev05',
    },
  ],
};

export const INVESTIGATION_EVIDENCE_ORDER = CASE_01_INVESTIGATION_ORDER;

export function getCaseBlueprint(caseId: SelectedCaseId): CaseBlueprint {
  return caseId === 'case02' ? CASE_02_LOCKED_VAULT : CASE_01_ROYAL_JEWEL;
}

export function getInvestigationOrder(caseId: SelectedCaseId): EvidenceId[] {
  return caseId === 'case02' ? CASE_02_INVESTIGATION_ORDER : CASE_01_INVESTIGATION_ORDER;
}

export function getCaseSuspect(
  id: SuspectId,
  caseId?: SelectedCaseId
): CaseSuspect | undefined {
  if (caseId) {
    return getCaseBlueprint(caseId).suspects.find((s) => s.id === id);
  }
  return (
    CASE_01_ROYAL_JEWEL.suspects.find((s) => s.id === id) ??
    CASE_02_LOCKED_VAULT.suspects.find((s) => s.id === id)
  );
}

export function getInvestigationEvidence(
  id: EvidenceId,
  caseId?: SelectedCaseId
): CaseEvidence | undefined {
  if (caseId) {
    return getCaseBlueprint(caseId).investigationEvidence.find((e) => e.id === id);
  }
  return (
    CASE_01_ROYAL_JEWEL.investigationEvidence.find((e) => e.id === id) ??
    CASE_02_LOCKED_VAULT.investigationEvidence.find((e) => e.id === id)
  );
}
