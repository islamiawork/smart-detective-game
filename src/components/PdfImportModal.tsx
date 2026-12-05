import React, { useState } from 'react';
import { Check, CheckSquare, FileText, RefreshCw, Square, Trash2, X } from 'lucide-react';
import { Question } from '../types/game';
import { parseQuestionsFromText } from '../utils/pdfQuestionParser';
import { sfx } from '../utils/sfx';

interface PdfImportModalProps {
  fileName: string;
  initialRawText: string;
  initialQuestions: Question[];
  onConfirmImport: (imported: Question[], mode: 'append' | 'replace') => void;
  onClose: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const PdfImportModal: React.FC<PdfImportModalProps> = ({
  fileName,
  initialRawText,
  initialQuestions,
  onConfirmImport,
  onClose,
}) => {
  const [rawText, setRawText] = useState(initialRawText);
  const [showRawEditor, setShowRawEditor] = useState(initialQuestions.length === 0);
  const [parsedList, setParsedList] = useState<Array<Question & { include: boolean }>>(() =>
    initialQuestions.map((q) => ({ ...q, include: true }))
  );

  const selectedToImport = parsedList.filter((q) => q.include && q.question.trim() && q.options.every((o) => o.trim()));

  const handleReparse = () => {
    sfx.playClick();
    const reparsed = parseQuestionsFromText(rawText);
    setParsedList(reparsed.map((q) => ({ ...q, include: true })));
    if (reparsed.length > 0) {
      setShowRawEditor(false);
    }
  };

  const updateItem = (idx: number, updater: (prev: Question & { include: boolean }) => Question & { include: boolean }) => {
    setParsedList((prev) => prev.map((item, i) => (i === idx ? updater(item) : item)));
  };

  const handleSetOptionCount = (idx: number, count: 2 | 3 | 4) => {
    sfx.playClick();
    updateItem(idx, (item) => {
      const nextOptions = [...item.options];
      while (nextOptions.length < count) {
        nextOptions.push('');
      }
      const trimmed = nextOptions.slice(0, count);
      const nextCorrect = item.correctIndex >= count ? 0 : item.correctIndex;
      return {
        ...item,
        options: trimmed,
        correctIndex: nextCorrect,
      };
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="game-panel rounded-3xl max-w-5xl w-full max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 bg-[#0B1020]/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F5C451]/15 border border-[#F5C451]/40 flex items-center justify-center">
              <FileText className="w-5 h-5 text-[#F5C451]" />
            </div>
            <div>
              <h3 className="text-xl font-black text-[#F5C451]">
                مراجعة الأسئلة المستخرجة من PDF
              </h3>
              <p className="text-xs text-white/70 truncate max-w-md">{fileName}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                sfx.playClick();
                setShowRawEditor((v) => !v);
              }}
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white cursor-pointer"
            >
              {showRawEditor ? 'إخفاء النص الخام' : 'عرض / تعديل النص المستخرج'}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Raw Text Editor & Formatting Guide */}
          {showRawEditor && (
            <div className="rounded-2xl bg-[#0B1020]/90 border border-[#673AB7]/50 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-bold text-[#F5C451]">
                  النص المستخرج من ملف PDF (يمكنك تعديله ثم الضغط على إعادة التحليل):
                </p>
                <button
                  type="button"
                  onClick={handleReparse}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#673AB7] hover:bg-[#7E57C2] text-white text-xs font-black cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>إعادة تحليل النص</span>
                </button>
              </div>
              <textarea
                rows={7}
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                dir="auto"
                className="w-full p-3.5 rounded-xl bg-[#10172A] border border-white/15 focus:border-[#F5C451] focus:outline-none text-white text-sm leading-relaxed font-medium"
                placeholder="1. ما عاصمة المملكة العربية السعودية؟&#10;أ) جدة&#10;ب) الرياض *&#10;ج) الدمام"
              />
              <p className="text-xs text-white/65 leading-relaxed">
                التنسيق المدعوم تلقائياً: ترقيم الأسئلة (1. أو س1:)، ثم الخيارات (أ- ب- ج- د- أو A) B) C) D) أو 2-4 سطور)، مع وضع علامة (*) بجانب الإجابة الصحيحة أو سطر «الإجابة: ب».
              </p>
            </div>
          )}

          {/* Parsed Questions Preview */}
          {parsedList.length === 0 ? (
            <div className="rounded-2xl bg-[#10172A]/80 border border-white/15 p-8 text-center space-y-2">
              <p className="text-lg font-black text-white">
                لم يتم التعرف على أسئلة مكتملة تلقائياً من هذا الملف.
              </p>
              <p className="text-sm text-white/70">
                تأكد من أن ملف الـ PDF يحتوي على نص قابل للقراءة (وليس صوراً ممسوحة ضوئياً)، أو قم بتنسيق النص أعلاه واضغط «إعادة تحليل النص».
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-sm font-bold text-white/80">
                <span className="tabular-nums">
                  تم استخراج {parsedList.length} سؤالاً (المحدد للاستيراد: {selectedToImport.length})
                </span>
              </div>

              {parsedList.map((item, idx) => (
                <div
                  key={item.id}
                  className={`rounded-2xl p-4 border transition-colors space-y-3 ${
                    item.include
                      ? 'bg-[#19233D]/90 border-[#F5C451]/45'
                      : 'bg-[#10172A]/60 border-white/10 opacity-60'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          updateItem(idx, (prev) => ({ ...prev, include: !prev.include }))
                        }
                        className="text-[#F5C451] cursor-pointer"
                      >
                        {item.include ? (
                          <CheckSquare className="w-5 h-5" />
                        ) : (
                          <Square className="w-5 h-5 text-white/40" />
                        )}
                      </button>
                      <span className="text-sm font-black text-[#F5C451] tabular-nums">
                        سؤال #{idx + 1}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white/70">عدد الإجابات:</span>
                      {([2, 3, 4] as const).map((cnt) => (
                        <button
                          key={cnt}
                          type="button"
                          onClick={() => handleSetOptionCount(idx, cnt)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-black cursor-pointer ${
                            item.options.length === cnt
                              ? 'bg-[#F5C451] text-[#10172A]'
                              : 'bg-[#10172A] text-white/75 border border-white/15'
                          }`}
                        >
                          {cnt}
                        </button>
                      ))}

                      <button
                        type="button"
                        onClick={() =>
                          setParsedList((prev) => prev.filter((_, i) => i !== idx))
                        }
                        title="حذف من القائمة"
                        className="p-1.5 rounded-lg bg-white/10 hover:bg-[#EF4444] text-white cursor-pointer mr-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <input
                    type="text"
                    value={item.question}
                    onChange={(e) =>
                      updateItem(idx, (prev) => ({ ...prev, question: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#10172A] border border-white/15 focus:border-[#F5C451] focus:outline-none text-white font-bold text-base"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {item.options.map((opt, optIdx) => {
                      const isCorrect = item.correctIndex === optIdx;
                      return (
                        <div key={optIdx} className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              updateItem(idx, (prev) => ({ ...prev, correctIndex: optIdx }))
                            }
                            title="تعيين كإجابة صحيحة"
                            className={`w-9 h-9 rounded-lg font-black text-xs flex items-center justify-center shrink-0 cursor-pointer ${
                              isCorrect
                                ? 'bg-[#10B981] text-[#052E16]'
                                : 'bg-[#10172A] border border-white/20 text-white/75'
                            }`}
                          >
                            {isCorrect ? <Check className="w-4 h-4" /> : OPTION_LETTERS[optIdx]}
                          </button>
                          <input
                            type="text"
                            value={opt}
                            onChange={(e) =>
                              updateItem(idx, (prev) => {
                                const nextOpts = [...prev.options];
                                nextOpts[optIdx] = e.target.value;
                                return { ...prev, options: nextOpts };
                              })
                            }
                            className={`flex-1 px-3 py-2 rounded-xl bg-[#10172A] border text-sm font-bold text-white focus:outline-none ${
                              isCorrect ? 'border-[#10B981]' : 'border-white/15 focus:border-[#F5C451]'
                            }`}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-white/10 bg-[#0B1020]/80 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm cursor-pointer"
          >
            إلغاء
          </button>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={selectedToImport.length === 0}
              onClick={() => {
                const cleaned = selectedToImport.map(({ include: _inc, ...q }) => q);
                onConfirmImport(cleaned, 'replace');
              }}
              className="px-5 py-2.5 rounded-xl bg-[#673AB7] hover:bg-[#7E57C2] disabled:opacity-40 text-white font-bold text-sm cursor-pointer disabled:cursor-not-allowed"
            >
              استبدال البنك الحالي ({selectedToImport.length})
            </button>

            <button
              type="button"
              disabled={selectedToImport.length === 0}
              onClick={() => {
                const cleaned = selectedToImport.map(({ include: _inc, ...q }) => q);
                onConfirmImport(cleaned, 'append');
              }}
              className="game-btn-gold px-6 py-2.5 rounded-xl font-black text-sm cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              إضافة للأسئلة الحالية ({selectedToImport.length})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
