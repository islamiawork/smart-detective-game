import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CheckCircle2,
  Clock,
  GitMerge,
  Link2,
  PlusCircle,
  ShieldQuestion,
  Trash2,
  XCircle,
} from 'lucide-react';
import { GAME_ASSETS } from '../../constants/assets';
import {
  CASE_02_BOARD_CONCEPTS,
  CASE_02_EVIDENCE,
  CASE_02_TIMELINE_EVENTS,
} from '../../data/case02';
import { Case02BoardLink, Case02EvidenceId } from '../../types/case02';
import { TeamId } from '../../types/game';
import { sfx } from '../../utils/sfx';

interface Case02EvidenceBoardStageProps {
  redTeamName: string;
  blueTeamName: string;
  boardLinks: Case02BoardLink[];
  timelineOrder: string[];
  timelineVerified: boolean;
  onAddBoardLink: (link: Omit<Case02BoardLink, 'id' | 'createdAt'>) => void;
  onRemoveBoardLink: (id: string) => void;
  onUpdateTimelineOrder: (nextOrder: string[], verified: boolean) => void;
  onContinueToFinal: () => void;
}

export const Case02EvidenceBoardStage: React.FC<Case02EvidenceBoardStageProps> = ({
  redTeamName,
  blueTeamName,
  boardLinks,
  timelineOrder,
  timelineVerified,
  onAddBoardLink,
  onRemoveBoardLink,
  onUpdateTimelineOrder,
  onContinueToFinal,
}) => {
  const [activeToolTab, setActiveToolTab] = useState<'board' | 'timeline'>('board');
  const [selectedTeam, setSelectedTeam] = useState<TeamId>('red');
  const [selectedEvidenceId, setSelectedEvidenceId] = useState<Case02EvidenceId | null>(null);
  const [selectedConceptId, setSelectedConceptId] = useState<string | null>(null);
  const [draggedEvidenceId, setDraggedEvidenceId] = useState<Case02EvidenceId | null>(null);
  const [reasoning, setReasoning] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [timelineFeedback, setTimelineFeedback] = useState<'none' | 'correct' | 'wrong'>(
    timelineVerified ? 'correct' : 'none'
  );

  const selectedEvidence = CASE_02_EVIDENCE.find((e) => e.id === selectedEvidenceId) ?? null;
  const selectedConcept =
    CASE_02_BOARD_CONCEPTS.find((c) => c.id === selectedConceptId) ?? null;

  const handleCreateLink = () => {
    if (!selectedEvidenceId || !selectedConceptId) {
      setErrorMsg('اختر دليلًا من اليمين ومفهومًا تحليليًا من اليسار أولًا.');
      return;
    }
    if (reasoning.trim().length < 6) {
      setErrorMsg('يجب كتابة التفسير المنطقي للربط (لا يكفي مجرد الاختيار دون تعليل).');
      return;
    }

    sfx.playEvidenceUnlock();
    onAddBoardLink({
      team: selectedTeam,
      evidenceId: selectedEvidenceId,
      conceptId: selectedConceptId,
      reasoningAr: reasoning.trim(),
    });
    setSelectedEvidenceId(null);
    setSelectedConceptId(null);
    setReasoning('');
    setErrorMsg('');
  };

  const handleMoveTimelineItem = (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= timelineOrder.length) return;
    sfx.playClick();
    const copy = [...timelineOrder];
    const temp = copy[index];
    copy[index] = copy[targetIdx];
    copy[targetIdx] = temp;
    setTimelineFeedback('none');
    onUpdateTimelineOrder(copy, false);
  };

  const handleVerifyTimeline = () => {
    const isExactOrder = timelineOrder.every((id, idx) => {
      const item = CASE_02_TIMELINE_EVENTS.find((t) => t.id === id);
      return item?.correctOrder === idx + 1;
    });

    if (isExactOrder) {
      sfx.playCorrect();
      setTimelineFeedback('correct');
      onUpdateTimelineOrder(timelineOrder, true);
    } else {
      sfx.playWrong();
      setTimelineFeedback('wrong');
      onUpdateTimelineOrder(timelineOrder, false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="relative rounded-3xl overflow-hidden border border-white/10 bg-[#0B1222] p-6 shadow-xl">
        <img
          src={GAME_ASSETS.case02ControlRoom}
          alt="غرفة التحليل والمراقبة"
          className="absolute inset-0 w-full h-full object-cover opacity-15 pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-l from-[#0B1222]/95 via-[#0B1222]/90 to-[#0B1222]/75" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-black text-cyan-300">
              <GitMerge className="w-4 h-4" />
              <span>المرحلة الرابعة · لوحة التحقيق والخط الزمني</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              تحليل وربط الأدلة والخط الزمني
            </h2>
            <p className="text-sm text-slate-300 max-w-2xl">
              اربط الأدلة بالمفاهيم مع كتابة التفسير المنطقي، وأعد ترتيب أحداث الساعة الحرجة (8:05 – 8:30 م) لكشف الفجوة الزمنية!
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="flex items-center rounded-2xl bg-[#070B16] border border-white/15 p-1">
              <button
                type="button"
                onClick={() => {
                  sfx.playClick();
                  setActiveToolTab('board');
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer transition-colors ${
                  activeToolTab === 'board'
                    ? 'bg-cyan-500 text-[#06101F]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Link2 className="w-3.5 h-3.5" />
                <span>لوحة ربط الأدلة</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  sfx.playClick();
                  setActiveToolTab('timeline');
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer transition-colors ${
                  activeToolTab === 'timeline'
                    ? 'bg-[#F5C451] text-[#08101E]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>الخط الزمني التفاعلي</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                sfx.playTransition();
                onContinueToFinal();
              }}
              className="game-btn-gold px-5 py-3 rounded-2xl text-sm sm:text-base font-black flex items-center gap-2 cursor-pointer"
            >
              <span>الانتقال للمواجهة النهائية</span>
              <ArrowLeft className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* TAB 1: INTERACTIVE TIMELINE RECONSTRUCTION */}
      {activeToolTab === 'timeline' && (
        <div className="rounded-3xl bg-[#0F172A]/95 border border-[#F5C451]/35 p-5 sm:p-6 space-y-5 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <h3 className="text-lg sm:text-xl font-black text-[#F5C451] flex items-center gap-2">
                <Clock className="w-5 h-5" />
                <span>إعادة بناء التسلسل الزمني للحادثة (من الأقدم للأحدث)</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                استخدم أزرار التقديم والتأخير لترتيب البطاقات الخمس حسب تسلسلها المنطقي الدقيق، ثم تحقق من دقة التسلسل.
              </p>
            </div>

            <button
              type="button"
              onClick={handleVerifyTimeline}
              className="game-btn-gold px-5 py-2.5 rounded-xl text-sm font-black cursor-pointer shrink-0"
            >
              فحص التسلسل الزمني
            </button>
          </div>

          <div className="space-y-3">
            {timelineOrder.map((id, idx) => {
              const item = CASE_02_TIMELINE_EVENTS.find((t) => t.id === id);
              if (!item) return null;
              const isSlotCorrect =
                timelineFeedback !== 'none' && item.correctOrder === idx + 1;

              return (
                <div
                  key={item.id}
                  className={`rounded-2xl p-4 border bg-[#090F1E] flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                    timelineFeedback === 'correct'
                      ? 'border-emerald-400/60 bg-emerald-950/20'
                      : timelineFeedback === 'wrong' && isSlotCorrect
                      ? 'border-emerald-400/45'
                      : timelineFeedback === 'wrong'
                      ? 'border-rose-400/45'
                      : 'border-white/12'
                  }`}
                >
                  <div className="flex items-start sm:items-center gap-3">
                    <span className="w-8 h-8 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 font-black text-sm flex items-center justify-center shrink-0 tabular-nums">
                      {idx + 1}
                    </span>
                    <div className="space-y-1">
                      {timelineFeedback === 'correct' && (
                        <span className="inline-block px-2.5 py-0.5 rounded-lg bg-[#F5C451]/15 border border-[#F5C451]/45 text-[11px] font-black text-[#F5C451] tabular-nums">
                          {item.timeLabelAr}
                        </span>
                      )}
                      <p className="text-sm sm:text-base font-bold text-white leading-snug">
                        {item.eventAr}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMoveTimelineItem(idx, -1)}
                      className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-30 text-white cursor-pointer"
                      aria-label="تقديم للأعلى"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === timelineOrder.length - 1}
                      onClick={() => handleMoveTimelineItem(idx, 1)}
                      className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-30 text-white cursor-pointer"
                      aria-label="تأخير للأسفل"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {timelineFeedback === 'correct' && (
            <div className="rounded-2xl bg-emerald-950/60 border border-emerald-400/55 p-4 flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-300 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="text-sm font-black text-emerald-200">
                  تسلسل زمني مطابق 100%! انكشفت الفجوة الزمنية بين 8:15 و8:20!
                </div>
                <p className="text-xs text-emerald-100/90">
                  لاحظوا كيف أُخرج المساعد آدم ثم فُصل تسجيل الممر عند 8:15 لتقع لحظة الساعة المتوقفة وإغلاق الخزنة عند 8:17 قبل وصول فؤاد المتأخر!
                </p>
              </div>
            </div>
          )}

          {timelineFeedback === 'wrong' && (
            <div className="rounded-2xl bg-rose-950/55 border border-rose-400/50 p-4 flex items-center gap-3">
              <XCircle className="w-5 h-5 text-rose-300 shrink-0" />
              <span className="text-xs sm:text-sm font-bold text-rose-200">
                الترتيب غير مكتمل الدقة بعد؛ البطاقات ذات الإطار الأخضر في موضعها الصحيح. راجعوا توقيتات الأدلة والشهود!
              </span>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: EVIDENCE LINKING BOARD */}
      {activeToolTab === 'board' && (
        <>
          {/* Team & Linking Composer */}
          <div className="rounded-3xl bg-[#0F172A]/95 border border-cyan-400/25 p-5 space-y-5 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div className="flex items-center gap-2">
                <Link2 className="w-5 h-5 text-cyan-300" />
                <h3 className="text-base sm:text-lg font-black text-white">إنشاء رابط تحليلي جديد</h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    sfx.playClick();
                    setSelectedTeam('red');
                  }}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-black border transition-all cursor-pointer ${
                    selectedTeam === 'red'
                      ? 'bg-[#E11D48] border-rose-300 text-white shadow-[0_0_18px_rgba(225,29,72,0.4)]'
                      : 'bg-[#090F1E] border-white/15 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {redTeamName}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sfx.playClick();
                    setSelectedTeam('blue');
                  }}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-black border transition-all cursor-pointer ${
                    selectedTeam === 'blue'
                      ? 'bg-[#2563EB] border-blue-300 text-white shadow-[0_0_18px_rgba(37,99,235,0.4)]'
                      : 'bg-[#090F1E] border-white/15 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {blueTeamName}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Column 1: 7 Evidences */}
              <div className="lg:col-span-6 space-y-2.5">
                <div className="text-xs font-black text-[#F5C451] mb-1">
                  1. اختر الدليل الجنائي (اضغط أو اسحب)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {CASE_02_EVIDENCE.map((ev) => {
                    const isSelected = selectedEvidenceId === ev.id;
                    return (
                      <button
                        key={ev.id}
                        type="button"
                        draggable
                        onDragStart={() => setDraggedEvidenceId(ev.id)}
                        onDragEnd={() => setDraggedEvidenceId(null)}
                        onClick={() => {
                          sfx.playClick();
                          setSelectedEvidenceId(ev.id);
                          setErrorMsg('');
                        }}
                        className={`flex items-center gap-3 p-2.5 rounded-2xl border text-right transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-amber-950/55 border-[#F5C451] shadow-[0_0_15px_rgba(245,196,81,0.25)]'
                            : 'bg-[#090F1E] border-white/12 hover:border-[#F5C451]/60'
                        }`}
                      >
                        <img
                          src={ev.imageSrc}
                          alt={ev.titleAr}
                          className="w-12 h-12 rounded-xl object-cover shrink-0 border border-white/10"
                        />
                        <div className="min-w-0">
                          <div className="text-[11px] font-black text-[#F5C451] tabular-nums">
                            دليل #{ev.number}
                          </div>
                          <div className="text-xs font-black text-white truncate">{ev.titleAr}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Column 2: 7 Analytical Concepts */}
              <div className="lg:col-span-6 space-y-2.5">
                <div className="text-xs font-black text-cyan-300 mb-1">
                  2. اختر المفهوم أو الإفادة المرتبطة (أو أفلت الدليل هنا)
                </div>
                <div className="space-y-2">
                  {CASE_02_BOARD_CONCEPTS.map((concept) => {
                    const isSelected = selectedConceptId === concept.id;
                    return (
                      <button
                        key={concept.id}
                        type="button"
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                          e.preventDefault();
                          if (draggedEvidenceId) {
                            sfx.playClick();
                            setSelectedEvidenceId(draggedEvidenceId);
                            setSelectedConceptId(concept.id);
                            setDraggedEvidenceId(null);
                            setErrorMsg('');
                          }
                        }}
                        onClick={() => {
                          sfx.playClick();
                          setSelectedConceptId(concept.id);
                          setErrorMsg('');
                        }}
                        className={`w-full text-right p-3 rounded-2xl border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-cyan-950/60 border-cyan-300 shadow-[0_0_15px_rgba(34,211,238,0.22)]'
                            : draggedEvidenceId
                            ? 'bg-[#091529] border-dashed border-cyan-400/60'
                            : 'bg-[#090F1E] border-white/12 hover:border-cyan-400/50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs sm:text-sm font-black text-white">
                            {concept.titleAr}
                          </span>
                          <span className="text-[10px] font-black px-2 py-0.5 rounded-lg bg-white/10 text-cyan-200 shrink-0">
                            {concept.categoryAr}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-1">{concept.descriptionAr}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Selected Pair + Logical Explanation */}
            <div className="rounded-2xl bg-[#080D1B] border border-white/12 p-4 space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs font-black">
                <span className="text-slate-400">الربط المختار:</span>
                <span className="px-3 py-1 rounded-xl bg-amber-400/15 border border-amber-400/35 text-[#F5C451]">
                  {selectedEvidence ? `دليل #${selectedEvidence.number}: ${selectedEvidence.titleAr}` : 'لم يُختر دليل'}
                </span>
                <span className="text-cyan-300">↔</span>
                <span className="px-3 py-1 rounded-xl bg-cyan-400/15 border border-cyan-400/35 text-cyan-200">
                  {selectedConcept ? selectedConcept.titleAr : 'لم يُختر مفهوم'}
                </span>
              </div>

              <div>
                <label className="block text-xs font-black text-slate-200 mb-1.5">
                  التفسير المنطقي للربط (مطلوب قبل تثبيت الرابط على اللوحة):
                </label>
                <textarea
                  rows={2}
                  value={reasoning}
                  onChange={(e) => {
                    setReasoning(e.target.value);
                    setErrorMsg('');
                  }}
                  placeholder="اشرح كيف يفسر هذا الدليل النقطة التحليلية المختارة وما التناقض الذي يكشفه..."
                  className="w-full rounded-xl bg-[#0F172A] border border-white/15 focus:border-cyan-400 outline-none px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500"
                />
              </div>

              {errorMsg && (
                <div className="rounded-xl bg-rose-950/70 border border-rose-400/50 px-3.5 py-2 text-xs font-bold text-rose-200 flex items-center gap-2">
                  <ShieldQuestion className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleCreateLink}
                  className="game-btn-gold px-6 py-3 rounded-xl text-sm font-black flex items-center gap-2 cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>تثبيت الرابط على لوحة التحقيق</span>
                </button>
              </div>
            </div>
          </div>

          {/* Saved Board Threads */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-white">
                الخيوط المثبتة على اللوحة ({boardLinks.length})
              </h3>
              <span className="text-xs font-bold text-slate-400">
                يعتمد تقييم هذه الروابط على منطقيتها أمام مدير اللعبة
              </span>
            </div>

            {boardLinks.length === 0 ? (
              <div className="rounded-3xl bg-[#0F172A]/70 border border-dashed border-white/15 p-8 text-center text-sm text-slate-400">
                لم يقم أي فريق بتثبيت روابط على اللوحة بعد. ابدؤوا بربط الأدلة بالمفاهيم وكتابة التفسير المنطقي!
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {boardLinks.map((link) => {
                  const ev = CASE_02_EVIDENCE.find((e) => e.id === link.evidenceId);
                  const concept = CASE_02_BOARD_CONCEPTS.find((c) => c.id === link.conceptId);
                  const isRed = link.team === 'red';

                  return (
                    <motion.div
                      key={link.id}
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className={`rounded-2xl p-4 border bg-[#0E1629] space-y-3 shadow-lg ${
                        isRed ? 'border-rose-500/45' : 'border-blue-500/45'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`px-3 py-1 rounded-xl text-xs font-black text-white ${
                            isRed ? 'bg-[#E11D48]' : 'bg-[#2563EB]'
                          }`}
                        >
                          {isRed ? redTeamName : blueTeamName}
                        </span>

                        <button
                          type="button"
                          onClick={() => {
                            sfx.playClick();
                            onRemoveBoardLink(link.id);
                          }}
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 cursor-pointer"
                          aria-label="حذف الرابط"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center gap-3 rounded-xl bg-[#080D1B] p-2.5 border border-white/10">
                        {ev && (
                          <img
                            src={ev.imageSrc}
                            alt={ev.titleAr}
                            className="w-11 h-11 rounded-lg object-cover shrink-0"
                          />
                        )}
                        <div className="min-w-0 flex-1 text-xs">
                          <div className="font-black text-[#F5C451] truncate">
                            {ev ? `دليل #${ev.number}: ${ev.titleAr}` : link.evidenceId}
                          </div>
                          <div className="text-cyan-300 font-bold truncate mt-0.5">
                            ↔ {concept ? concept.titleAr : link.conceptId}
                          </div>
                        </div>
                      </div>

                      <p className="text-sm text-slate-200 leading-relaxed bg-[#090F1E] rounded-xl p-3 border border-white/5">
                        «{link.reasoningAr}»
                      </p>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
