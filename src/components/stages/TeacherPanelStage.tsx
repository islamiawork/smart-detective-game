import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Download,
  Edit3,
  FileText,
  Layers,
  Loader2,
  Plus,
  RotateCcw,
  Save,
  Search,
  Square,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { GameSettings, Question } from '../../types/game';
import { extractTextFromPdfFile, parseQuestionsFromText } from '../../utils/pdfQuestionParser';
import {
  ALL_CATEGORIES_KEY,
  buildExportBankPayload,
  CategorySummary,
  CULTURAL_CATEGORIES,
  getQuestionCategory,
  parseQuestionBankPayload,
} from '../../utils/questionBank';
import { sfx } from '../../utils/sfx';
import { PdfImportModal } from '../PdfImportModal';

interface TeacherPanelStageProps {
  questions: Question[];
  settings: GameSettings;
  categorySummaries: CategorySummary[];
  currentRedScore: number;
  currentBlueScore: number;
  isBankLoading: boolean;
  onUpdateQuestions: (next: Question[]) => void;
  onUpdateSettings: (next: GameSettings) => void;
  onResetScores: () => void;
  onResetDefaults: () => Promise<void> | void;
  onBack: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;
const PAGE_SIZE = 25;

interface QuestionFormState {
  id?: string;
  category: string;
  question: string;
  options: string[];
  correctIndex: number;
  selectedForRound: boolean;
}

export const TeacherPanelStage: React.FC<TeacherPanelStageProps> = ({
  questions,
  settings,
  categorySummaries,
  currentRedScore,
  currentBlueScore,
  isBankLoading,
  onUpdateQuestions,
  onUpdateSettings,
  onResetScores,
  onResetDefaults,
  onBack,
}) => {
  const [defaultOptionCount, setDefaultOptionCount] = useState<2 | 3 | 4>(4);
  const [editingForm, setEditingForm] = useState<QuestionFormState | null>(null);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [confirmResetDefaults, setConfirmResetDefaults] = useState(false);
  const [isRestoringDefaults, setIsRestoringDefaults] = useState(false);
  const [isParsingPdf, setIsParsingPdf] = useState(false);
  const [pdfReviewData, setPdfReviewData] = useState<{
    fileName: string;
    rawText: string;
    parsedQuestions: Question[];
  } | null>(null);
  const [pendingJsonImport, setPendingJsonImport] = useState<{
    fileName: string;
    questions: Question[];
    settings?: Partial<GameSettings>;
    missionTitle?: string;
  } | null>(null);

  // Category & Search Filtering + Pagination for smooth 600+ question browsing
  const [browseCategory, setBrowseCategory] = useState<string>(
    settings.selectedCategory || ALL_CATEGORIES_KEY
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const pdfInputRef = useRef<HTMLInputElement | null>(null);

  const activeCategoryPoolCount = useMemo(() => {
    const activeCat = settings.selectedCategory || ALL_CATEGORIES_KEY;
    if (activeCat === ALL_CATEGORIES_KEY) {
      return questions.filter((q) => q.selectedForRound !== false).length;
    }
    return questions.filter(
      (q) => getQuestionCategory(q) === activeCat && q.selectedForRound !== false
    ).length;
  }, [questions, settings.selectedCategory]);

  const filteredQuestions = useMemo(() => {
    const qLower = searchQuery.trim().toLowerCase();
    return questions.filter((q) => {
      const cat = getQuestionCategory(q);
      if (browseCategory !== ALL_CATEGORIES_KEY && cat !== browseCategory) {
        return false;
      }
      if (!qLower) return true;
      if (q.question.toLowerCase().includes(qLower)) return true;
      if (cat.toLowerCase().includes(qLower)) return true;
      if (q.sourceId !== undefined && String(q.sourceId) === qLower) return true;
      return q.options.some((opt) => opt.toLowerCase().includes(qLower));
    });
  }, [questions, browseCategory, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredQuestions.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  useEffect(() => {
    setCurrentPage(1);
  }, [browseCategory, searchQuery]);

  const pagedQuestions = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredQuestions.slice(start, start + PAGE_SIZE);
  }, [filteredQuestions, safePage]);

  const selectedTotalCount = useMemo(
    () => questions.filter((q) => q.selectedForRound !== false).length,
    [questions]
  );

  const notify = (type: 'success' | 'error', text: string) => {
    setStatusMessage({ type, text });
    window.setTimeout(() => {
      setStatusMessage((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  };

  const handleOpenNew = () => {
    sfx.playClick();
    const initialCat =
      browseCategory !== ALL_CATEGORIES_KEY
        ? browseCategory
        : settings.selectedCategory && settings.selectedCategory !== ALL_CATEGORIES_KEY
          ? settings.selectedCategory
          : CULTURAL_CATEGORIES[0];

    setEditingForm({
      category: initialCat,
      question: '',
      options: Array.from({ length: defaultOptionCount }, () => ''),
      correctIndex: 0,
      selectedForRound: true,
    });
  };

  const handleOpenEdit = (q: Question) => {
    sfx.playClick();
    const clampedOptions = q.options.slice(0, 4);
    const validOptions = clampedOptions.length >= 2 ? clampedOptions : ['', ''];
    setEditingForm({
      id: q.id,
      category: q.category || q.subject || CULTURAL_CATEGORIES[0],
      question: q.question,
      options: [...validOptions],
      correctIndex: q.correctIndex < validOptions.length ? q.correctIndex : 0,
      selectedForRound: q.selectedForRound !== false,
    });
  };

  const handleFormOptionCountChange = (nextCount: 2 | 3 | 4) => {
    if (!editingForm) return;
    sfx.playClick();
    const nextOptions = [...editingForm.options];
    while (nextOptions.length < nextCount) {
      nextOptions.push('');
    }
    const trimmed = nextOptions.slice(0, nextCount);
    const nextCorrect = editingForm.correctIndex >= nextCount ? 0 : editingForm.correctIndex;
    setEditingForm({
      ...editingForm,
      options: trimmed,
      correctIndex: nextCorrect,
    });
  };

  const handleSaveQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingForm) return;
    if (!editingForm.question.trim() || editingForm.options.some((opt) => !opt.trim())) {
      notify('error', `يرجى كتابة نص السؤال وجميع الاختيارات (${editingForm.options.length}) قبل الحفظ.`);
      return;
    }

    const cleanCategory = editingForm.category.trim() || CULTURAL_CATEGORIES[5];
    sfx.playCorrect();
    if (editingForm.id) {
      const updated = questions.map((q) =>
        q.id === editingForm.id
          ? {
              ...q,
              category: cleanCategory,
              subject: cleanCategory,
              question: editingForm.question.trim(),
              options: editingForm.options.map((o) => o.trim()),
              correctIndex: editingForm.correctIndex,
              selectedForRound: editingForm.selectedForRound,
            }
          : q
      );
      onUpdateQuestions(updated);
      notify('success', 'تم تحديث السؤال وحفظه في IndexedDB بنجاح.');
    } else {
      const created: Question = {
        id: `q-${Date.now()}`,
        category: cleanCategory,
        subject: cleanCategory,
        question: editingForm.question.trim(),
        options: editingForm.options.map((o) => o.trim()),
        correctIndex: editingForm.correctIndex,
        selectedForRound: editingForm.selectedForRound,
      };
      onUpdateQuestions([created, ...questions]);
      notify('success', 'تمت إضافة السؤال الجديد إلى بنك الأسئلة المحلي بنجاح.');
    }
    setEditingForm(null);
  };

  const handleDeleteQuestion = (id: string) => {
    sfx.playClick();
    onUpdateQuestions(questions.filter((q) => q.id !== id));
    notify('success', 'تم حذف السؤال من البنك.');
  };

  const handleToggleRoundSelection = (id: string) => {
    sfx.playClick();
    onUpdateQuestions(
      questions.map((q) =>
        q.id === id ? { ...q, selectedForRound: q.selectedForRound === false } : q
      )
    );
  };

  const handleSelectVisible = (selectAll: boolean) => {
    sfx.playClick();
    const visibleIds = new Set(filteredQuestions.map((q) => q.id));
    onUpdateQuestions(
      questions.map((q) => (visibleIds.has(q.id) ? { ...q, selectedForRound: selectAll } : q))
    );
    notify(
      'success',
      selectAll
        ? `تم تفعيل ${visibleIds.size} سؤالاً ضمن الأسئلة الظاهرة.`
        : `تم إلغاء تحديد ${visibleIds.size} سؤالاً ضمن الأسئلة الظاهرة.`
    );
  };

  const handleExportJson = () => {
    sfx.playClick();
    const payload = buildExportBankPayload(questions, settings, {
      redScore: currentRedScore,
      blueScore: currentBlueScore,
    });
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `smart-detective-bank-${questions.length}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    notify('success', `تم تصدير بنك الأسئلة (${questions.length} سؤالاً) والإعدادات بصيغة JSON.`);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const { questions: imported } = parseQuestionBankPayload(parsed);

        if (imported.length === 0) {
          notify('error', 'لم يتم العثور على أسئلة صالحة في ملف JSON (تأكد من وجود السؤال و2 إلى 4 اختيارات).');
          return;
        }

        const obj =
          parsed && typeof parsed === 'object' && !Array.isArray(parsed)
            ? (parsed as Record<string, unknown>)
            : null;

        setPendingJsonImport({
          fileName: file.name,
          questions: imported,
          settings:
            obj?.settings && typeof obj.settings === 'object'
              ? (obj.settings as Partial<GameSettings>)
              : undefined,
          missionTitle: typeof obj?.missionTitle === 'string' ? obj.missionTitle : undefined,
        });
      } catch {
        notify('error', 'تعذر قراءة الملف. تأكد من صحة تنسيق JSON.');
      } finally {
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
  };

  const applyPendingJsonImport = (mode: 'merge' | 'replace') => {
    if (!pendingJsonImport) return;
    sfx.playCorrect();
    if (mode === 'replace') {
      onUpdateQuestions(pendingJsonImport.questions);
      if (pendingJsonImport.settings) {
        onUpdateSettings({ ...settings, ...pendingJsonImport.settings });
      } else if (pendingJsonImport.missionTitle) {
        onUpdateSettings({ ...settings, missionTitle: pendingJsonImport.missionTitle });
      }
      notify('success', `تم استبدال بنك الأسئلة بـ ${pendingJsonImport.questions.length} سؤالاً من ملف JSON.`);
    } else {
      const existingTexts = new Set(questions.map((q) => q.question.trim()));
      const existingIds = new Set(questions.map((q) => q.id));
      const newOnes = pendingJsonImport.questions
        .filter((q) => !existingTexts.has(q.question.trim()))
        .map((q, idx) => ({
          ...q,
          id: existingIds.has(q.id) ? `${q.id}-imp-${Date.now()}-${idx}` : q.id,
        }));
      onUpdateQuestions([...newOnes, ...questions]);
      notify(
        'success',
        `تمت إضافة ${newOnes.length} سؤالاً جديداً (وتجاهل ${pendingJsonImport.questions.length - newOnes.length} مكرراً).`
      );
    }
    setPendingJsonImport(null);
  };

  const handleImportPdf = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsParsingPdf(true);
    try {
      const extractedText = await extractTextFromPdfFile(file);
      const parsed = parseQuestionsFromText(extractedText);
      sfx.playClick();
      setPdfReviewData({
        fileName: file.name,
        rawText: extractedText,
        parsedQuestions: parsed,
      });
    } catch {
      notify('error', 'تعذر قراءة ملف PDF. تأكد من أنه ملف PDF صالح غير محمي بكلمة مرور.');
    } finally {
      setIsParsingPdf(false);
      if (pdfInputRef.current) pdfInputRef.current.value = '';
    }
  };

  const knownCategories = useMemo(() => {
    const set = new Set<string>([...CULTURAL_CATEGORIES]);
    categorySummaries.forEach((c) => {
      if (c.total > 0) set.add(c.name);
    });
    return Array.from(set);
  }, [categorySummaries]);

  const isCustomEditingCategory =
    editingForm !== null &&
    editingForm.category.trim() !== '' &&
    !knownCategories.includes(editingForm.category.trim());

  return (
    <div className="relative w-full min-h-screen detective-room-bg flex flex-col overflow-x-hidden">
      <div className="absolute inset-0 detective-grid-overlay pointer-events-none" />

      {/* Top Bar */}
      <header className="relative z-20 px-6 md:px-10 py-4 border-b border-white/10 bg-[#0B1020]/90 backdrop-blur-md flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              onBack();
            }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-sm font-bold text-white transition-colors cursor-pointer"
          >
            <ArrowRight className="w-4 h-4 text-[#F5C451]" />
            <span>عودة للعبة</span>
          </button>
          <div>
            <h1 className="text-xl md:text-2xl font-black text-[#F5C451]">
              لوحة تحكم المعلم · Teacher Control Panel
            </h1>
            <p className="text-xs md:text-sm text-white/70">
              بنك الأسئلة المحلي (IndexedDB) — يعمل بالكامل دون إنترنت
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            ref={pdfInputRef}
            type="file"
            accept=".pdf,application/pdf"
            onChange={handleImportPdf}
            className="hidden"
          />
          <button
            type="button"
            disabled={isParsingPdf}
            onClick={() => pdfInputRef.current?.click()}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#673AB7]/85 hover:bg-[#673AB7] border border-[#9575CD]/50 text-sm font-bold text-white cursor-pointer disabled:opacity-60"
          >
            {isParsingPdf ? (
              <Loader2 className="w-4 h-4 text-[#F5C451] animate-spin" />
            ) : (
              <FileText className="w-4 h-4 text-[#F5C451]" />
            )}
            <span>{isParsingPdf ? 'جارٍ قراءة PDF...' : 'استيراد من PDF'}</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportJson}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#19233D] hover:bg-[#243359] border border-white/20 text-sm font-bold text-white cursor-pointer"
          >
            <Upload className="w-4 h-4 text-[#F5C451]" />
            <span>استيراد JSON</span>
          </button>

          <button
            type="button"
            onClick={handleExportJson}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#19233D] hover:bg-[#243359] border border-white/20 text-sm font-bold text-white cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#34D399]" />
            <span>تصدير JSON</span>
          </button>

          <button
            type="button"
            onClick={handleOpenNew}
            className="game-btn-gold flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-black cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة سؤال جديد</span>
          </button>
        </div>
      </header>

      {/* Status Toast */}
      {statusMessage && (
        <div className="relative z-30 max-w-7xl w-full mx-auto px-6 pt-4">
          <div
            className={`px-5 py-3 rounded-xl border font-bold text-sm flex items-center justify-between ${
              statusMessage.type === 'success'
                ? 'bg-[#064E3B]/90 border-[#10B981] text-white'
                : 'bg-[#7F1D1D]/90 border-[#EF4444] text-white'
            }`}
          >
            <span>{statusMessage.text}</span>
            <button type="button" onClick={() => setStatusMessage(null)} className="cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <main className="relative z-10 max-w-7xl w-full mx-auto px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Match & Teams Settings */}
        <aside className="lg:col-span-4 space-y-5">
          <section className="game-panel rounded-2xl p-5 space-y-4">
            <h2 className="text-lg font-black text-[#F5C451] border-b border-white/10 pb-2.5">
              إعدادات الفرق والجولة
            </h2>

            <div className="space-y-2">
              <label className="block text-sm font-bold text-white/85">اسم الفريق الأحمر</label>
              <input
                type="text"
                value={settings.redTeamName}
                onChange={(e) => onUpdateSettings({ ...settings, redTeamName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#10172A] border border-[#E11D48]/60 focus:border-[#F5C451] focus:outline-none text-white font-bold"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-bold text-white/85">اسم الفريق الأزرق</label>
              <input
                type="text"
                value={settings.blueTeamName}
                onChange={(e) => onUpdateSettings({ ...settings, blueTeamName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#10172A] border border-[#2563EB]/60 focus:border-[#F5C451] focus:outline-none text-white font-bold"
              />
            </div>

            {/* Active Round Category Selector */}
            <div className="space-y-2">
              <label className="flex items-center gap-1.5 text-sm font-bold text-white/85">
                <Layers className="w-4 h-4 text-[#F5C451]" />
                <span>التصنيف المعتمد للجولة</span>
              </label>
              <select
                value={settings.selectedCategory || ALL_CATEGORIES_KEY}
                onChange={(e) => {
                  sfx.playClick();
                  const nextCat = e.target.value;
                  onUpdateSettings({ ...settings, selectedCategory: nextCat });
                  setBrowseCategory(nextCat);
                }}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#10172A] border border-[#F5C451]/50 focus:border-[#F5C451] focus:outline-none text-white font-bold text-sm cursor-pointer"
              >
                <option value={ALL_CATEGORIES_KEY}>
                  جميع التصنيفات ({questions.length} سؤال)
                </option>
                {categorySummaries
                  .filter((c) => c.total > 0)
                  .map((cat) => (
                    <option key={cat.name} value={cat.name}>
                      {cat.name} ({cat.total} سؤال)
                    </option>
                  ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-bold text-white/85">
                عدد الأسئلة في الجولة
                <span className="text-[#F5C451] mr-2 tabular-nums">({settings.questionCount})</span>
              </label>
              <input
                type="number"
                min={1}
                max={Math.max(1, activeCategoryPoolCount || questions.length)}
                value={settings.questionCount}
                onChange={(e) => {
                  const val = Math.max(1, Number(e.target.value) || 1);
                  onUpdateSettings({ ...settings, questionCount: val });
                }}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#10172A] border border-white/20 focus:border-[#F5C451] focus:outline-none text-white font-bold tabular-nums"
              />
              <p className="text-xs text-white/60 tabular-nums">
                الأسئلة المتاحة في التصنيف المختار: {activeCategoryPoolCount} · إجمالي البنك المحدد: {selectedTotalCount} من {questions.length}
              </p>
            </div>

            {/* Question Order & Turn Switching */}
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-white/80">ترتيب الأسئلة</label>
                <select
                  value={settings.questionOrderMode}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      questionOrderMode: e.target.value as 'random' | 'sequential',
                    })
                  }
                  className="w-full px-2.5 py-2 rounded-xl bg-[#10172A] border border-white/20 text-xs font-bold text-white cursor-pointer"
                >
                  <option value="random">عشوائي (دون تكرار)</option>
                  <option value="sequential">وفق ترتيب البنك</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-bold text-white/80">نظام تبديل الدور</label>
                <select
                  value={settings.turnSwitchMode}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      turnSwitchMode: e.target.value as 'auto' | 'manual',
                    })
                  }
                  className="w-full px-2.5 py-2 rounded-xl bg-[#10172A] border border-white/20 text-xs font-bold text-white cursor-pointer"
                >
                  <option value="auto">تبادل تلقائي</option>
                  <option value="manual">يدوي من المعلم</option>
                </select>
              </div>
            </div>

            {/* Unified Scoring Configuration */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-white/80">نقاط السؤال الصحيح</label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={settings.questionPoints}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      questionPoints: Math.max(1, Number(e.target.value) || 1),
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#10172A] border border-white/20 text-white font-bold text-sm tabular-nums"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-bold text-white/80">مكافأة فتح الدليل</label>
                <input
                  type="number"
                  min={0}
                  max={20}
                  value={settings.evidenceUnlockBonus}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      evidenceUnlockBonus: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#10172A] border border-white/20 text-white font-bold text-sm tabular-nums"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-bold text-white/80">نقاط التحليل والربط</label>
                <input
                  type="number"
                  min={0}
                  max={20}
                  value={settings.analysisPoints}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      analysisPoints: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#10172A] border border-white/20 text-white font-bold text-sm tabular-nums"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-bold text-white/80">مكافأة الجاني/الحل</label>
                <input
                  type="number"
                  min={5}
                  max={50}
                  value={settings.trueAnswerBonus}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      trueAnswerBonus: Math.max(0, Number(e.target.value) || 20),
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#10172A] border border-white/20 text-[#F5C451] font-black text-sm tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 pt-1 text-xs">
              <label className="flex items-center justify-between gap-2 bg-[#10172A] px-3 py-2 rounded-xl border border-white/10 cursor-pointer">
                <span className="font-bold text-white/85">تفعيل وسائل المساعدة التكتيكية</span>
                <input
                  type="checkbox"
                  checked={settings.enableLifelines}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, enableLifelines: e.target.checked })
                  }
                  className="accent-[#F5C451] w-4 h-4"
                />
              </label>
              <label className="flex items-center justify-between gap-2 bg-[#10172A] px-3 py-2 rounded-xl border border-white/10 cursor-pointer">
                <span className="font-bold text-white/85">أسئلة تحدي الاستجواب (بنك الأسئلة)</span>
                <input
                  type="checkbox"
                  checked={settings.enableInterrogationQuestions}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      enableInterrogationQuestions: e.target.checked,
                    })
                  }
                  className="accent-[#F5C451] w-4 h-4"
                />
              </label>
              <label className="flex items-center justify-between gap-2 bg-[#10172A] px-3 py-2 rounded-xl border border-white/10 cursor-pointer">
                <span className="font-bold text-white/85">أقفال الأدلة المعرفية (القضية 2)</span>
                <input
                  type="checkbox"
                  checked={settings.enableCase02CurriculumLocks}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      enableCase02CurriculumLocks: e.target.checked,
                    })
                  }
                  className="accent-[#F5C451] w-4 h-4"
                />
              </label>
              <label className="flex items-center justify-between gap-2 bg-[#10172A] px-3 py-2 rounded-xl border border-white/10 cursor-pointer">
                <span className="font-bold text-white/85">إظهار معلومات المرحلة للطلاب</span>
                <input
                  type="checkbox"
                  checked={settings.showStageInfoBar}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      showStageInfoBar: e.target.checked,
                    })
                  }
                  className="accent-[#F5C451] w-4 h-4"
                />
              </label>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-bold text-white/85">
                العدد الافتراضي للإجابات عند إضافة سؤال
              </label>
              <div className="grid grid-cols-3 gap-2">
                {([2, 3, 4] as const).map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => {
                      sfx.playClick();
                      setDefaultOptionCount(cnt);
                    }}
                    className={`py-2 rounded-xl text-xs font-black cursor-pointer transition-colors ${
                      defaultOptionCount === cnt
                        ? 'bg-[#F5C451] text-[#10172A]'
                        : 'bg-[#10172A] text-white/80 border border-white/15 hover:border-[#F5C451]/60'
                    }`}
                  >
                    {cnt === 2 ? 'خياران (2)' : cnt === 3 ? '3 خيارات' : '4 خيارات'}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-bold text-white/85">عنوان المهمة / القضية</label>
              <input
                type="text"
                value={settings.missionTitle}
                onChange={(e) => onUpdateSettings({ ...settings, missionTitle: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#10172A] border border-white/20 focus:border-[#F5C451] focus:outline-none text-white font-bold"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-bold text-white/85">نص تقديم القضية</label>
              <textarea
                rows={3}
                value={settings.caseStory}
                onChange={(e) => onUpdateSettings({ ...settings, caseStory: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#10172A] border border-white/20 focus:border-[#F5C451] focus:outline-none text-white text-sm leading-relaxed"
              />
            </div>
          </section>

          <section className="game-panel rounded-2xl p-5 space-y-3">
            <h2 className="text-lg font-black text-white">إدارة النقاط والبيانات</h2>
            <div className="flex items-center justify-between text-sm text-white/80 bg-[#10172A] rounded-xl px-4 py-2.5 tabular-nums">
              <span>{settings.redTeamName}: {currentRedScore}</span>
              <span>|</span>
              <span>{settings.blueTeamName}: {currentBlueScore}</span>
            </div>

            <button
              type="button"
              onClick={() => {
                sfx.playClick();
                onResetScores();
                notify('success', 'تمت إعادة ضبط نقاط الفريقين إلى الصفر.');
              }}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#673AB7]/75 hover:bg-[#673AB7] text-white font-bold text-sm cursor-pointer transition-colors"
            >
              <RotateCcw className="w-4 h-4 text-[#F5C451]" />
              <span>إعادة ضبط النقاط والجولة الحالية</span>
            </button>

            {!confirmResetDefaults ? (
              <button
                type="button"
                onClick={() => setConfirmResetDefaults(true)}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-[#EF4444]/20 border border-white/15 hover:border-[#EF4444]/50 text-white/80 text-xs font-bold cursor-pointer transition-colors"
              >
                <span>استعادة بنك الـ600 سؤال الأصلي والإعدادات</span>
              </button>
            ) : (
              <div className="p-3 rounded-xl bg-[#7F1D1D]/60 border border-[#EF4444] space-y-2 text-center">
                <p className="text-xs font-bold text-white">
                  هل تريد استعادة جميع الأسئلة الثقافية الـ600 الأصلية؟
                </p>
                <div className="flex items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={isRestoringDefaults}
                    onClick={async () => {
                      sfx.playClick();
                      setIsRestoringDefaults(true);
                      try {
                        await onResetDefaults();
                        setBrowseCategory(ALL_CATEGORIES_KEY);
                        setSearchQuery('');
                        notify('success', 'تمت استعادة بنك الـ600 سؤال الأصلي بنجاح.');
                      } catch {
                        notify('error', 'تعذرت استعادة البنك من الملف المحلي.');
                      } finally {
                        setIsRestoringDefaults(false);
                        setConfirmResetDefaults(false);
                      }
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#EF4444] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                  >
                    {isRestoringDefaults ? 'جارٍ الاستعادة...' : 'نعم، استعادة'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmResetDefaults(false)}
                    className="px-3 py-1.5 rounded-lg bg-white/15 text-white text-xs font-bold cursor-pointer"
                  >
                    إلغاء
                  </button>
                </div>
              </div>
            )}
          </section>
        </aside>

        {/* Right Column: Categories + Search + Paginated Questions Bank */}
        <section className="lg:col-span-8 space-y-4">
          {/* Categories Summary & Filter Grid */}
          <div className="game-panel rounded-2xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-[#F5C451]" />
                <h2 className="text-lg font-black text-white">
                  تصنيفات بنك الأسئلة ({questions.length} سؤال)
                </h2>
              </div>

              {browseCategory !== (settings.selectedCategory || ALL_CATEGORIES_KEY) && (
                <button
                  type="button"
                  onClick={() => {
                    sfx.playClick();
                    onUpdateSettings({ ...settings, selectedCategory: browseCategory });
                    notify(
                      'success',
                      browseCategory === ALL_CATEGORIES_KEY
                        ? 'تم اعتماد جميع التصنيفات للجولة القادمة.'
                        : `تم اعتماد تصنيف «${browseCategory}» للجولة القادمة.`
                    );
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-[#F5C451] text-[#10172A] text-xs font-black cursor-pointer hover:brightness-105"
                >
                  تعيين المعروض كتخصيص للجولة
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => {
                  sfx.playClick();
                  setBrowseCategory(ALL_CATEGORIES_KEY);
                }}
                className={`px-3 py-2.5 rounded-xl border text-right transition-all cursor-pointer flex items-center justify-between gap-2 ${
                  browseCategory === ALL_CATEGORIES_KEY
                    ? 'bg-[#F5C451]/15 border-[#F5C451] text-white shadow'
                    : 'bg-[#10172A]/80 border-white/10 text-white/75 hover:border-white/30'
                }`}
              >
                <span className="text-xs font-black truncate">جميع التصنيفات</span>
                <span className="text-xs font-black px-2 py-0.5 rounded-lg bg-[#F5C451] text-[#10172A] tabular-nums shrink-0">
                  {questions.length}
                </span>
              </button>

              {categorySummaries.map((cat) => {
                const isActive = browseCategory === cat.name;
                return (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => {
                      sfx.playClick();
                      setBrowseCategory(cat.name);
                    }}
                    className={`px-3 py-2.5 rounded-xl border text-right transition-all cursor-pointer flex items-center justify-between gap-2 ${
                      isActive
                        ? 'bg-[#673AB7]/45 border-[#F5C451] text-white shadow'
                        : 'bg-[#10172A]/80 border-white/10 text-white/75 hover:border-white/30'
                    }`}
                  >
                    <span className="text-xs font-bold truncate">{cat.name}</span>
                    <span
                      className={`text-xs font-black px-2 py-0.5 rounded-lg tabular-nums shrink-0 ${
                        isActive ? 'bg-[#F5C451] text-[#10172A]' : 'bg-white/10 text-[#F5C451]'
                      }`}
                    >
                      {cat.total}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Search & Bulk Selection Bar */}
          <div className="game-panel rounded-2xl p-4 space-y-3">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#F5C451] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث عن سؤال، إجابة، تصنيف، أو رقم السؤال..."
                  className="w-full pr-10 pl-9 py-2.5 rounded-xl bg-[#10172A] border border-white/20 focus:border-[#F5C451] focus:outline-none text-white text-sm font-bold"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleSelectVisible(true)}
                  className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white cursor-pointer"
                >
                  تحديد الظاهر ({filteredQuestions.length})
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectVisible(false)}
                  className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white/80 cursor-pointer"
                >
                  إلغاء الظاهر
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-white/65 tabular-nums">
              <span>
                النتائج المطابقة: <strong className="text-[#F5C451]">{filteredQuestions.length}</strong> سؤال
                {browseCategory !== ALL_CATEGORIES_KEY ? ` في «${browseCategory}»` : ''}
              </span>
              {totalPages > 1 && (
                <span>
                  عرض {(safePage - 1) * PAGE_SIZE + 1} –{' '}
                  {Math.min(safePage * PAGE_SIZE, filteredQuestions.length)} من {filteredQuestions.length}
                </span>
              )}
            </div>
          </div>

          {/* Questions List */}
          <div className="space-y-3">
            {isBankLoading && questions.length === 0 ? (
              <div className="game-panel rounded-2xl p-10 text-center flex flex-col items-center gap-3">
                <Loader2 className="w-8 h-8 animate-spin text-[#F5C451]" />
                <p className="text-base font-bold text-white/85">جارٍ تحميل الـ600 سؤال من الذاكرة المحلية...</p>
              </div>
            ) : filteredQuestions.length === 0 ? (
              <div className="game-panel rounded-2xl p-10 text-center space-y-3">
                <p className="text-lg font-bold text-white/80">
                  {questions.length === 0
                    ? 'لا توجد أسئلة حالياً في البنك.'
                    : 'لا توجد أسئلة مطابقة لخيارات البحث أو التصنيف المحدد.'}
                </p>
                {questions.length === 0 ? (
                  <button
                    type="button"
                    onClick={handleOpenNew}
                    className="game-btn-gold px-6 py-3 rounded-xl font-black text-sm cursor-pointer"
                  >
                    إضافة أول سؤال
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setBrowseCategory(ALL_CATEGORIES_KEY);
                      setSearchQuery('');
                    }}
                    className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm cursor-pointer"
                  >
                    عرض جميع الأسئلة
                  </button>
                )}
              </div>
            ) : (
              pagedQuestions.map((q, pageIdx) => {
                const isSelected = q.selectedForRound !== false;
                const displayNumber = q.sourceId ?? (safePage - 1) * PAGE_SIZE + pageIdx + 1;
                const catName = getQuestionCategory(q);
                return (
                  <div
                    key={q.id}
                    className={`rounded-2xl p-4 md:p-5 border transition-colors ${
                      isSelected
                        ? 'bg-[#19233D]/90 border-[#F5C451]/45'
                        : 'bg-[#10172A]/75 border-white/10 opacity-65'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3 flex-1">
                        <button
                          type="button"
                          onClick={() => handleToggleRoundSelection(q.id)}
                          title={isSelected ? 'مضمن في الجولة' : 'مستبعد من الجولة'}
                          className="mt-1 text-[#F5C451] hover:scale-110 transition-transform cursor-pointer shrink-0"
                        >
                          {isSelected ? (
                            <CheckSquare className="w-6 h-6" />
                          ) : (
                            <Square className="w-6 h-6 text-white/40" />
                          )}
                        </button>

                        <div className="space-y-2 flex-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-white/60 tabular-nums">
                            <span className="text-[#F5C451]">سؤال #{displayNumber}</span>
                            <span>·</span>
                            <span className="px-2 py-0.5 rounded-md bg-[#673AB7]/45 text-white/90">
                              {catName}
                            </span>
                            <span>·</span>
                            <span>{isSelected ? 'مفعّل في الجولة' : 'غير محدد للجولة'}</span>
                          </div>

                          <h3 className="text-base md:text-lg font-black text-white leading-snug">
                            {q.question}
                          </h3>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                            {q.options.map((opt, optIdx) => {
                              const isCorrect = q.correctIndex === optIdx;
                              return (
                                <div
                                  key={optIdx}
                                  className={`px-3 py-2 rounded-xl text-sm font-bold flex items-center gap-2 border ${
                                    isCorrect
                                      ? 'bg-[#064E3B]/70 border-[#10B981] text-[#6EE7B7]'
                                      : 'bg-[#10172A]/80 border-white/10 text-white/80'
                                  }`}
                                >
                                  <span className="font-black text-xs px-1.5 py-0.5 rounded bg-white/10">
                                    {OPTION_LETTERS[optIdx]}
                                  </span>
                                  <span className="flex-1 truncate">{opt}</span>
                                  {isCorrect && <Check className="w-4 h-4 shrink-0" />}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(q)}
                          title="تعديل السؤال"
                          className="p-2 rounded-xl bg-white/10 hover:bg-[#F5C451] hover:text-[#10172A] text-white transition-colors cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteQuestion(q.id)}
                          title="حذف السؤال"
                          className="p-2 rounded-xl bg-white/10 hover:bg-[#EF4444] text-white transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="game-panel rounded-2xl px-4 py-3 flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => {
                  sfx.playClick();
                  setCurrentPage((p) => Math.max(1, p - 1));
                }}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40 text-sm font-bold text-white cursor-pointer disabled:cursor-default"
              >
                <ChevronRight className="w-4 h-4 text-[#F5C451]" />
                <span>الصفحة السابقة</span>
              </button>

              <span className="text-sm font-black text-white tabular-nums">
                صفحة <span className="text-[#F5C451]">{safePage}</span> من {totalPages}
              </span>

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => {
                  sfx.playClick();
                  setCurrentPage((p) => Math.min(totalPages, p + 1));
                }}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40 text-sm font-bold text-white cursor-pointer disabled:cursor-default"
              >
                <span>الصفحة التالية</span>
                <ChevronLeft className="w-4 h-4 text-[#F5C451]" />
              </button>
            </div>
          )}
        </section>
      </main>

      {/* Add / Edit Question Modal */}
      {editingForm && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveQuestion}
            className="game-panel rounded-3xl max-w-2xl w-full p-6 md:p-7 space-y-5 max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-xl font-black text-[#F5C451]">
                {editingForm.id ? 'تعديل السؤال' : 'إضافة سؤال جديد'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingForm(null)}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-bold text-white/85">التصنيف / المجال</label>
              <select
                value={isCustomEditingCategory ? '__CUSTOM__' : editingForm.category}
                onChange={(e) => {
                  const val = e.target.value;
                  setEditingForm({
                    ...editingForm,
                    category: val === '__CUSTOM__' ? '' : val,
                  });
                }}
                className="w-full px-4 py-2.5 rounded-xl bg-[#10172A] border border-white/20 focus:border-[#F5C451] focus:outline-none text-white font-bold cursor-pointer"
              >
                {knownCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
                <option value="__CUSTOM__">+ تصنيف مخصص جديد</option>
              </select>

              {(isCustomEditingCategory || editingForm.category === '') && (
                <input
                  type="text"
                  value={editingForm.category}
                  onChange={(e) => setEditingForm({ ...editingForm, category: e.target.value })}
                  placeholder="اكتب اسم التصنيف المخصص..."
                  className="w-full px-4 py-2.5 rounded-xl bg-[#10172A] border border-[#F5C451]/60 focus:border-[#F5C451] focus:outline-none text-white font-bold"
                />
              )}
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-bold text-white/85">نص السؤال</label>
              <textarea
                rows={3}
                required
                value={editingForm.question}
                onChange={(e) => setEditingForm({ ...editingForm, question: e.target.value })}
                placeholder="اكتب السؤال هنا بوضوح..."
                className="w-full px-4 py-3 rounded-xl bg-[#10172A] border border-white/20 focus:border-[#F5C451] focus:outline-none text-white font-bold text-base"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-bold text-white/85">
                عدد خيارات الإجابة لهذا السؤال
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {([2, 3, 4] as const).map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => handleFormOptionCountChange(cnt)}
                    className={`py-2.5 rounded-xl text-sm font-black cursor-pointer transition-colors ${
                      editingForm.options.length === cnt
                        ? 'bg-[#F5C451] text-[#10172A] shadow-md'
                        : 'bg-[#10172A] text-white/80 border border-white/20 hover:border-[#F5C451]/60'
                    }`}
                  >
                    {cnt === 2 ? 'خياران (2)' : cnt === 3 ? '3 خيارات' : '4 خيارات'}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <label className="block text-sm font-bold text-white/85">
                الاختيارات ({editingForm.options.length}) — حدد الإجابة الصحيحة بالنقر على الحرف
              </label>

              {editingForm.options.map((opt, idx) => {
                const isCorrect = editingForm.correctIndex === idx;
                return (
                  <div key={idx} className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        setEditingForm({
                          ...editingForm,
                          correctIndex: idx,
                        })
                      }
                      className={`w-11 h-11 rounded-xl font-black text-base flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                        isCorrect
                          ? 'bg-[#10B981] text-[#052E16] shadow-md'
                          : 'bg-[#10172A] border border-white/25 text-white/75 hover:border-[#F5C451]'
                      }`}
                    >
                      {OPTION_LETTERS[idx]}
                    </button>
                    <input
                      type="text"
                      required
                      value={opt}
                      onChange={(e) => {
                        const nextOptions = [...editingForm.options];
                        nextOptions[idx] = e.target.value;
                        setEditingForm({ ...editingForm, options: nextOptions });
                      }}
                      placeholder={`الاختيار ${OPTION_LETTERS[idx]}`}
                      className={`flex-1 px-4 py-2.5 rounded-xl bg-[#10172A] border focus:outline-none text-white font-bold ${
                        isCorrect ? 'border-[#10B981]' : 'border-white/20 focus:border-[#F5C451]'
                      }`}
                    />
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={() => setEditingForm(null)}
                className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="game-btn-gold flex items-center gap-2 px-6 py-2.5 rounded-xl font-black text-sm cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>حفظ السؤال</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* JSON Import Mode Confirmation Modal */}
      {pendingJsonImport && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="game-panel rounded-3xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-lg font-black text-[#F5C451]">استيراد ملف JSON</h3>
              <button
                type="button"
                onClick={() => setPendingJsonImport(null)}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-white/90 font-bold leading-relaxed">
              تمت قراءة <span className="text-[#F5C451]">{pendingJsonImport.questions.length}</span> سؤالاً صالحاً من الملف{' '}
              <span className="text-[#34D399]">{pendingJsonImport.fileName}</span>. كيف تريد إضافتها؟
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => applyPendingJsonImport('merge')}
                className="game-btn-gold px-4 py-3 rounded-xl font-black text-sm cursor-pointer"
              >
                دمج مع البنك الحالي (دون تكرار)
              </button>
              <button
                type="button"
                onClick={() => applyPendingJsonImport('replace')}
                className="px-4 py-3 rounded-xl bg-[#673AB7] hover:bg-[#7E57C2] text-white font-black text-sm cursor-pointer"
              >
                استبدال البنك الحالي بالكامل
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PDF Import Review Modal */}
      {pdfReviewData && (
        <PdfImportModal
          fileName={pdfReviewData.fileName}
          initialRawText={pdfReviewData.rawText}
          initialQuestions={pdfReviewData.parsedQuestions}
          onConfirmImport={(imported, mode) => {
            sfx.playCorrect();
            if (mode === 'replace') {
              onUpdateQuestions(imported);
              notify('success', `تم استبدال البنك بـ ${imported.length} سؤالاً مستورداً من PDF.`);
            } else {
              onUpdateQuestions([...imported, ...questions]);
              notify('success', `تمت إضافة ${imported.length} سؤالاً من ملف PDF بنجاح.`);
            }
            setPdfReviewData(null);
          }}
          onClose={() => setPdfReviewData(null)}
        />
      )}
    </div>
  );
};
