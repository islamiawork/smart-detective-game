import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckSquare,
  Download,
  Edit3,
  FileText,
  Loader2,
  Plus,
  RotateCcw,
  Save,
  Square,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { GameSettings, Question } from '../../types/game';
import { extractTextFromPdfFile, parseQuestionsFromText } from '../../utils/pdfQuestionParser';
import { sfx } from '../../utils/sfx';
import { PdfImportModal } from '../PdfImportModal';

interface TeacherPanelStageProps {
  questions: Question[];
  settings: GameSettings;
  currentRedScore: number;
  currentBlueScore: number;
  onUpdateQuestions: (next: Question[]) => void;
  onUpdateSettings: (next: GameSettings) => void;
  onResetScores: () => void;
  onResetDefaults: () => void;
  onBack: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

interface QuestionFormState {
  id?: string;
  subject: string;
  question: string;
  options: string[];
  correctIndex: number;
  selectedForRound: boolean;
}

export const TeacherPanelStage: React.FC<TeacherPanelStageProps> = ({
  questions,
  settings,
  currentRedScore,
  currentBlueScore,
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
  const [isParsingPdf, setIsParsingPdf] = useState(false);
  const [pdfReviewData, setPdfReviewData] = useState<{
    fileName: string;
    rawText: string;
    parsedQuestions: Question[];
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const pdfInputRef = useRef<HTMLInputElement | null>(null);

  const selectedCount = questions.filter((q) => q.selectedForRound !== false).length;

  const notify = (type: 'success' | 'error', text: string) => {
    setStatusMessage({ type, text });
    window.setTimeout(() => {
      setStatusMessage((prev) => (prev?.text === text ? null : prev));
    }, 4000);
  };

  const handleOpenNew = () => {
    sfx.playClick();
    setEditingForm({
      subject: 'معرفة عامة',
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
      subject: q.subject || '',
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

    sfx.playCorrect();
    if (editingForm.id) {
      const updated = questions.map((q) =>
        q.id === editingForm.id
          ? {
              ...q,
              subject: editingForm.subject.trim() || undefined,
              question: editingForm.question.trim(),
              options: editingForm.options.map((o) => o.trim()),
              correctIndex: editingForm.correctIndex,
              selectedForRound: editingForm.selectedForRound,
            }
          : q
      );
      onUpdateQuestions(updated);
      notify('success', 'تم تحديث السؤال بنجاح.');
    } else {
      const created: Question = {
        id: `q-${Date.now()}`,
        subject: editingForm.subject.trim() || undefined,
        question: editingForm.question.trim(),
        options: editingForm.options.map((o) => o.trim()),
        correctIndex: editingForm.correctIndex,
        selectedForRound: editingForm.selectedForRound,
      };
      onUpdateQuestions([created, ...questions]);
      notify('success', 'تمت إضافة السؤال الجديد بنجاح.');
    }
    setEditingForm(null);
  };

  const handleDeleteQuestion = (id: string) => {
    sfx.playClick();
    onUpdateQuestions(questions.filter((q) => q.id !== id));
    notify('success', 'تم حذف السؤال.');
  };

  const handleToggleRoundSelection = (id: string) => {
    sfx.playClick();
    onUpdateQuestions(
      questions.map((q) =>
        q.id === id ? { ...q, selectedForRound: q.selectedForRound === false } : q
      )
    );
  };

  const handleSelectAll = (selectAll: boolean) => {
    sfx.playClick();
    onUpdateQuestions(questions.map((q) => ({ ...q, selectedForRound: selectAll })));
  };

  const handleExportJson = () => {
    sfx.playClick();
    const payload = {
      backupVersion: 2,
      exportedAt: new Date().toISOString(),
      missionTitle: settings.missionTitle,
      settings,
      scores: {
        redScore: currentRedScore,
        blueScore: currentBlueScore,
      },
      questions,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'smart-detective-backup.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    notify('success', 'تم تصدير النسخة الاحتياطية الكاملة (الأسئلة والإعدادات) بصيغة JSON.');
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const rawList = Array.isArray(parsed) ? parsed : parsed?.questions;
        if (!Array.isArray(rawList) || rawList.length === 0) {
          notify('error', 'ملف JSON لا يحتوي على مصفوفة أسئلة صالحة.');
          return;
        }
        const imported: Question[] = rawList
          .filter(
            (item) =>
              item &&
              item.question &&
              Array.isArray(item.options) &&
              item.options.length >= 2 &&
              item.options.length <= 4
          )
          .map((item, idx) => {
            const opts = item.options.slice(0, 4).map((o: unknown) => String(o));
            const rawCorrect = Number(item.correctIndex);
            const validCorrect =
              Number.isInteger(rawCorrect) && rawCorrect >= 0 && rawCorrect < opts.length
                ? rawCorrect
                : 0;
            return {
              id: String(item.id || `imp-${Date.now()}-${idx}`),
              subject: item.subject ? String(item.subject) : undefined,
              question: String(item.question),
              options: opts,
              correctIndex: validCorrect,
              selectedForRound: item.selectedForRound !== false,
            };
          });

        if (imported.length === 0) {
          notify('error', 'لم يتم العثور على أسئلة مطابقة للصيغة المطلوبة (سؤال + 2 إلى 4 اختيارات).');
          return;
        }

        onUpdateQuestions(imported);
        if (parsed?.settings && typeof parsed.settings === 'object') {
          onUpdateSettings({
            ...settings,
            ...parsed.settings,
          });
        } else if (parsed?.missionTitle && typeof parsed.missionTitle === 'string') {
          onUpdateSettings({ ...settings, missionTitle: parsed.missionTitle });
        }
        sfx.playCorrect();
        notify('success', `تم استيراد ${imported.length} سؤالاً والنسخة الاحتياطية بنجاح.`);
      } catch {
        notify('error', 'تعذر قراءة الملف. تأكد من صحة تنسيق JSON.');
      } finally {
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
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
              إدارة الأسئلة والفرق وإعدادات الجولة (تحفظ تلقائياً دون إنترنت)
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

            <div className="space-y-2">
              <label className="block text-sm font-bold text-white/85">
                عدد الأسئلة في الجولة
                <span className="text-[#F5C451] mr-2 tabular-nums">({settings.questionCount})</span>
              </label>
              <input
                type="number"
                min={1}
                max={Math.max(1, selectedCount || questions.length)}
                value={settings.questionCount}
                onChange={(e) => {
                  const val = Math.max(1, Number(e.target.value) || 1);
                  onUpdateSettings({ ...settings, questionCount: val });
                }}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#10172A] border border-white/20 focus:border-[#F5C451] focus:outline-none text-white font-bold tabular-nums"
              />
              <p className="text-xs text-white/60 tabular-nums">
                الأسئلة المحددة للجولة حالياً: {selectedCount} من أصل {questions.length}
              </p>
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
                <span>استعادة الأسئلة والإعدادات الافتراضية</span>
              </button>
            ) : (
              <div className="p-3 rounded-xl bg-[#7F1D1D]/60 border border-[#EF4444] space-y-2 text-center">
                <p className="text-xs font-bold text-white">هل تريد استعادة الأسئلة التجريبية الافتراضية؟</p>
                <div className="flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      sfx.playClick();
                      onResetDefaults();
                      setConfirmResetDefaults(false);
                      notify('success', 'تمت استعادة الأسئلة الافتراضية.');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#EF4444] text-white text-xs font-bold cursor-pointer"
                  >
                    نعم، استعادة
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

        {/* Right Column: Questions Bank CRUD */}
        <section className="lg:col-span-8 space-y-4">
          <div className="game-panel rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-black text-white">
                بنك الأسئلة ({questions.length})
              </h2>
              <p className="text-xs text-white/65">
                حدد الأسئلة التي ستظهر في الجولة باستخدام مربع الاختيار بجانب كل سؤال
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleSelectAll(true)}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold text-white cursor-pointer"
              >
                تحديد الكل
              </button>
              <button
                type="button"
                onClick={() => handleSelectAll(false)}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold text-white/80 cursor-pointer"
              >
                إلغاء تحديد الكل
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {questions.length === 0 ? (
              <div className="game-panel rounded-2xl p-10 text-center space-y-3">
                <p className="text-lg font-bold text-white/80">لا توجد أسئلة حالياً في البنك.</p>
                <button
                  type="button"
                  onClick={handleOpenNew}
                  className="game-btn-gold px-6 py-3 rounded-xl font-black text-sm cursor-pointer"
                >
                  إضافة أول سؤال
                </button>
              </div>
            ) : (
              questions.map((q, idx) => {
                const isSelected = q.selectedForRound !== false;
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
                            <span className="text-[#F5C451]">سؤال #{idx + 1}</span>
                            {q.subject && (
                              <>
                                <span>·</span>
                                <span>{q.subject}</span>
                              </>
                            )}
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
              <label className="block text-sm font-bold text-white/85">المجال / المادة (اختياري)</label>
              <input
                type="text"
                value={editingForm.subject}
                onChange={(e) => setEditingForm({ ...editingForm, subject: e.target.value })}
                placeholder="مثال: العلوم، الرياضيات، التاريخ..."
                className="w-full px-4 py-2.5 rounded-xl bg-[#10172A] border border-white/20 focus:border-[#F5C451] focus:outline-none text-white font-bold"
              />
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
