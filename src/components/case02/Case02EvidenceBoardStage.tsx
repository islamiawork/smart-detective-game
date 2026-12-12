import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CheckCircle2,
  Clock,
  GitMerge,
  GripVertical,
  Link2,
  PlusCircle,
  ShieldQuestion,
  Sparkles,
  Trash2,
  XCircle,
} from 'lucide-react';
import { GAME_ASSETS } from '../../constants/assets';
import {
  CASE_02_BOARD_CONCEPTS,
  CASE_02_EVIDENCE,
  CASE_02_SUSPECTS,
  CASE_02_TIMELINE_EVENTS,
} from '../../data/case02';
import { Case02BoardLink, Case02EvidenceId, Case02SuspectId } from '../../types/case02';
import { Question, QuestionOrderMode, TeamId } from '../../types/game';
import { drawNextSessionQuestion } from '../../utils/questionBank';
import { sfx } from '../../utils/sfx';

interface Case02EvidenceBoardStageProps {
  redTeamName: string;
  blueTeamName: string;
  boardLinks: Case02BoardLink[];
  timelineOrder: string[];
  timelineVerified: boolean;
  questionPool: Question[];
  sessionUsedIds: string[];
  questionOrderMode: QuestionOrderMode;
  activeTurn: TeamId;
  analysisPoints: number;
  stage4BonusQuestionUsed: boolean;
  onConsumeQuestionId: (id: string) => void;
  onCompleteStage4Challenge: (team: TeamId, pts: number) => void;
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
  questionPool,
  sessionUsedIds,
  questionOrderMode,
  activeTurn,
  analysisPoints,
  stage4BonusQuestionUsed,
  onConsumeQuestionId,
  onCompleteStage4Challenge,
  onAddBoardLink,
  onRemoveBoardLink,
  onUpdateTimelineOrder,
  onContinueToFinal,
}) => {
  const [activeToolTab, setActiveToolTab] = useState<'board' | 'timeline'>('board');
  const [selectedTeam, setSelectedTeam] = useState<TeamId>(activeTurn);
  const [selectedEvidenceId, setSelectedEvidenceId] = useState<Case02EvidenceId | null>(null);
  const [targetType, setTargetType] = useState<'concept' | 'suspect'>('concept');
  const [selectedConceptId, setSelectedConceptId] = useState<string | null>(null);
  const [selectedSuspectId, setSelectedSuspectId] = useState<Case02SuspectId | null>(null);
  const [confidence, setConfidence] = useState<'confirmed' | 'assumption'>('confirmed');
  const [draggedEvidenceId, setDraggedEvidenceId] = useState<Case02EvidenceId | null>(null);
  const [draggedTimelineIndex, setDraggedTimelineIndex] = useState<number | null>(null);
  const [reasoning, setReasoning] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [timelineFeedback, setTimelineFeedback] = useState<'none' | 'correct' | 'wrong'>(
    timelineVerified ? 'correct' : 'none'
  );
  const [bonusQuestion, setBonusQuestion] = useState<Question | null>(null);
  const [bonusAnswerIdx, setBonusAnswerIdx] = useState<number | null>(null);
  const [bonusTeam, setBonusTeam] = useState<TeamId>(activeTurn);

  const selectedEvidence = CASE_02_EVIDENCE.find((e) => e.id === selectedEvidenceId) ?? null;
  const selectedConcept =
    CASE_02_BOARD_CONCEPTS.find((c) => c.id === selectedConceptId) ?? null;
  const selectedSuspect =
    CASE_02_SUSPECTS.find((s) => s.id === selectedSuspectId) ?? null;

  const handleCreateLink = () => {
    if (!selectedEvidenceId) {
      setErrorMsg('اختر دليلًا من القائمة أولًا.');
      return;
    }
    if (targetType === 'concept' && !selectedConceptId) {
      setErrorMsg('اختر مفهومًا تحليليًا لربط الدليل به.');
      return;
    }
    if (targetType === 'suspect' && !selectedSuspectId) {
      setErrorMsg('اختر المشتبه به المراد ربط الدليل به.');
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
      targetType,
      conceptId: targetType === 'concept' ? selectedConceptId! : 'suspect_link',
      suspectId: targetType === 'suspect' ? selectedSuspectId! : undefined,
      confidence,
      reasoningAr: reasoning.trim(),
    });
    setSelectedEvidenceId(null);
    setSelectedConceptId(null);
    setSelectedSuspectId(null);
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

  const handleDropTimelineItem = (targetIdx: number) => {
    if (draggedTimelineIndex === null || draggedTimelineIndex === targetIdx) {
      setDraggedTimelineIndex(null);
      return;
    }
    sfx.playClick();
    const copy = [...timelineOrder];
    const [moved] = copy.splice(draggedTimelineIndex, 1);
    copy.splice(targetIdx, 0, moved);
    setDraggedTimelineIndex(null);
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

  const handleDrawStage4Challenge = () => {
    const drawn = drawNextSessionQuestion(
      questionPool,
      sessionUsedIds,
      questionOrderMode,
      bonusQuestion?.id
    );
    if (!drawn) return;
    sfx.playClick();
    onConsumeQuestionId(drawn.question.id);
    setBonusTeam(activeTurn);
    setBonusQuestion(drawn.question);
    setBonusAnswerIdx(null);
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
              اربط الأدلة بالمشتبه بهم أو المفاهيم، وميّز بين الدليل المؤكد والافتراض، ثم أعد ترتيب الخط الزمني بالسحب والإفلات أو الأزرار!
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

      {/* TAB 1: INTERACTIVE TIMELINE RECONSTRUCTION (Drag & Drop + Buttons) */}
      {activeToolTab === 'timeline' && (
        <div className="rounded-3xl bg-[#0F172A]/95 border border-[#F5C451]/35 p-5 sm:p-6 space-y-5 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <h3 className="text-lg sm:text-xl font-black text-[#F5C451] flex items-center gap-2">
                <Clock className="w-5 h-5" />
                <span>إعادة بناء التسلسل الزمني للحادثة (من الأقدم للأحدث)</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                اسحب البطاقات وأفلتها بالترتيب الصحيح أو استخدم أسهم التحريك، ثم اضغط فحص التسلسل الزمني.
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
              const isDragged = draggedTimelineIndex === idx;

              return (
                <div
                  key={item.id}
                  draggable
                  onDragStart={() => setDraggedTimelineIndex(idx)}
                  onDragEnd={() => setDraggedTimelineIndex(null)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleDropTimelineItem(idx);
                  }}
                  className={`rounded-2xl p-4 border bg-[#090F1E] flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors cursor-grab active:cursor-grabbing ${
                    isDragged
                      ? 'opacity-50 border-cyan-400'
                      : timelineFeedback === 'correct'
                        ? 'border-emerald-400/60 bg-emerald-950/20'
                        : timelineFeedback === 'wrong' && isSlotCorrect
                          ? 'border-emerald-400/45'
                          : timelineFeedback === 'wrong'
                            ? 'border-rose-400/45'
                            : 'border-white/12 hover:border-cyan-400/40'
                  }`}
                >
                  <div className="flex items-start sm:items-center gap-3">
                    <GripVertical className="w-5 h-5 text-slate-500 shrink-0 mt-1 sm:mt-0" />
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
                  تسلسل زمني مطابق 100%! انكشف الفرق بين سجل النظام الرقمي والساعة المتعطلة!
                </div>
                <p className="text-xs text-emerald-100/90">
                  سجل النظام الرقمي أثبت العملية الإدارية للخزنة بين 8:15 و8:20، بينما توقف ساعة الجيب عند 8:17 كان عطلًا ميكانيكيًا غير موثوق.
                </p>
              </div>
            </div>
          )}

          {timelineFeedback === 'wrong' && (
            <div className="rounded-2xl bg-rose-950/55 border border-rose-400/50 p-4 flex items-center gap-3">
              <XCircle className="w-5 h-5 text-rose-300 shrink-0" />
              <span className="text-xs sm:text-sm font-bold text-rose-200">
                الترتيب غير مكتمل الدقة بعد؛ البطاقات ذات الإطار الأخضر في موضعها الصحيح. راجعوا سجل النظام الرقمي وإفادات الشهود!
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

              {/* Column 2: Link to Concept OR Suspect */}
              <div className="lg:col-span-6 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-black text-cyan-300">
                    2. اربط الدليل مع:
                  </div>
                  <div className="flex items-center gap-1 p-1 rounded-xl bg-[#080D1B] border border-white/10">
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playClick();
                        setTargetType('concept');
                      }}
                      className={`px-3 py-1 rounded-lg text-xs font-black cursor-pointer ${
                        targetType === 'concept' ? 'bg-cyan-500 text-[#08101E]' : 'text-slate-300'
                      }`}
                    >
                      مفهوم تحليلي
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playClick();
                        setTargetType('suspect');
                      }}
                      className={`px-3 py-1 rounded-lg text-xs font-black cursor-pointer ${
                        targetType === 'suspect' ? 'bg-[#F5C451] text-[#08101E]' : 'text-slate-300'
                      }`}
                    >
                      مشتبه به
                    </button>
                  </div>
                </div>

                {targetType === 'concept' ? (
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
                            <span className="text-[10px] font-black text-cyan-200 shrink-0">
                              {concept.categoryAr}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 mt-1">{concept.descriptionAr}</p>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {CASE_02_SUSPECTS.map((suspect) => {
                      const isSelected = selectedSuspectId === suspect.id;
                      return (
                        <button
                          key={suspect.id}
                          type="button"
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={(e) => {
                            e.preventDefault();
                            if (draggedEvidenceId) {
                              sfx.playClick();
                              setSelectedEvidenceId(draggedEvidenceId);
                              setSelectedSuspectId(suspect.id);
                              setDraggedEvidenceId(null);
                              setErrorMsg('');
                            }
                          }}
                          onClick={() => {
                            sfx.playClick();
                            setSelectedSuspectId(suspect.id);
                            setErrorMsg('');
                          }}
                          className={`flex items-center gap-3 p-3 rounded-2xl border text-right transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-amber-950/55 border-[#F5C451]'
                              : draggedEvidenceId
                                ? 'bg-[#091529] border-dashed border-[#F5C451]/60'
                                : 'bg-[#090F1E] border-white/12 hover:border-[#F5C451]/50'
                          }`}
                        >
                          <img
                            src={suspect.portraitSrc}
                            alt={suspect.nameAr}
                            className="w-12 h-12 rounded-xl object-cover object-top shrink-0 border border-white/15"
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-black text-white truncate">{suspect.nameAr}</div>
                            <div className="text-[11px] font-bold text-cyan-300 truncate">{suspect.roleAr}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Selected Pair + Confirmed vs Assumption + Logical Explanation */}
            <div className="rounded-2xl bg-[#080D1B] border border-white/12 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs font-black">
                  <span className="text-slate-400">الربط المختار:</span>
                  <span className="px-3 py-1 rounded-xl bg-amber-400/15 border border-amber-400/35 text-[#F5C451]">
                    {selectedEvidence ? `دليل #${selectedEvidence.number}: ${selectedEvidence.titleAr}` : 'لم يُختر دليل'}
                  </span>
                  <span className="text-cyan-300">↔</span>
                  <span className="px-3 py-1 rounded-xl bg-cyan-400/15 border border-cyan-400/35 text-cyan-200">
                    {targetType === 'concept'
                      ? (selectedConcept ? selectedConcept.titleAr : 'لم يُختر مفهوم')
                      : (selectedSuspect ? selectedSuspect.nameAr : 'لم يُختر مشتبه به')}
                  </span>
                </div>

                {/* Confirmed Evidence vs Assumption Toggle */}
                <div className="flex items-center gap-1.5 bg-[#0F172A] p-1 rounded-xl border border-white/10">
                  <button
                    type="button"
                    onClick={() => {
                      sfx.playClick();
                      setConfidence('confirmed');
                    }}
                    className={`px-3 py-1 rounded-lg text-xs font-black cursor-pointer ${
                      confidence === 'confirmed'
                        ? 'bg-emerald-600 text-white'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    دليل مؤكد
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sfx.playClick();
                      setConfidence('assumption');
                    }}
                    className={`px-3 py-1 rounded-lg text-xs font-black cursor-pointer ${
                      confidence === 'assumption'
                        ? 'bg-amber-600 text-white'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    مجرد افتراض
                  </button>
                </div>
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
                  placeholder="اشرح كيف يفسر هذا الدليل النقطة التحليلية أو علاقته بالمشتبه به، وهل هو مؤكد أم افتراض..."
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

          {/* Stage 4 Question Bank Analysis Challenge */}
          <div className="rounded-3xl bg-[#0F172A]/95 border border-[#F5C451]/35 p-5 space-y-3 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
              <div className="flex items-center gap-2 text-sm font-black text-[#F5C451]">
                <Sparkles className="w-4 h-4" />
                <span>تحدي تعزيز التحليل (بنك الأسئلة)</span>
              </div>
              {stage4BonusQuestionUsed ? (
                <span className="text-xs font-black text-emerald-300 flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>تم استكمال تحدي التحليل</span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleDrawStage4Challenge}
                  className="game-btn-gold px-4 py-1.5 rounded-xl text-xs font-black cursor-pointer"
                >
                  سحب سؤال تحليل (+{analysisPoints} نقاط)
                </button>
              )}
            </div>

            {!bonusQuestion ? (
              <p className="text-xs sm:text-sm text-slate-300">
                يمكن لأحد الفريقين سحب سؤال من بنك الأسئلة لتأكيد كفاءة التحليل والحصول على +{analysisPoints} نقاط تحليل إضافية.
              </p>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-slate-400 font-bold">الفريق المتحدّي:</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={bonusAnswerIdx !== null}
                      onClick={() => setBonusTeam('red')}
                      className={`px-3 py-1 rounded-lg font-black cursor-pointer ${
                        bonusTeam === 'red' ? 'bg-[#E11D48] text-white' : 'bg-white/10 text-slate-300'
                      }`}
                    >
                      {redTeamName}
                    </button>
                    <button
                      type="button"
                      disabled={bonusAnswerIdx !== null}
                      onClick={() => setBonusTeam('blue')}
                      className={`px-3 py-1 rounded-lg font-black cursor-pointer ${
                        bonusTeam === 'blue' ? 'bg-[#2563EB] text-white' : 'bg-white/10 text-slate-300'
                      }`}
                    >
                      {blueTeamName}
                    </button>
                  </div>
                </div>

                <p className="text-sm sm:text-base font-black text-white">{bonusQuestion.question}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {bonusQuestion.options.map((opt, idx) => {
                    const chosen = bonusAnswerIdx === idx;
                    const isCorrect = idx === bonusQuestion.correctIndex;
                    const showResult = bonusAnswerIdx !== null;
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={showResult}
                        onClick={() => {
                          setBonusAnswerIdx(idx);
                          if (isCorrect) {
                            sfx.playCorrect();
                            onCompleteStage4Challenge(bonusTeam, Math.max(1, analysisPoints || 3));
                          } else {
                            sfx.playWrong();
                          }
                        }}
                        className={`text-right px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-bold flex items-center justify-between gap-2 transition-colors ${
                          showResult
                            ? isCorrect
                              ? 'bg-emerald-950/75 border-emerald-400 text-emerald-200'
                              : chosen
                                ? 'bg-rose-950/75 border-rose-400 text-rose-200'
                                : 'bg-[#080D1B] border-white/10 text-slate-400 opacity-60'
                            : 'bg-[#080D1B] border-white/15 hover:border-cyan-400 text-white cursor-pointer'
                        }`}
                      >
                        <span>{opt}</span>
                        {showResult && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />}
                        {showResult && chosen && !isCorrect && <XCircle className="w-4 h-4 text-rose-300 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Saved Board Threads */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-white">
                الخيوط المثبتة على اللوحة ({boardLinks.length})
              </h3>
              <span className="text-xs font-bold text-slate-400">
                تظهر الروابط مصنّفة بين دليل مؤكد وافتراض للتقييم أمام المعلم
              </span>
            </div>

            {boardLinks.length === 0 ? (
              <div className="rounded-3xl bg-[#0F172A]/70 border border-dashed border-white/15 p-8 text-center text-sm text-slate-400">
                لم يقم أي فريق بتثبيت روابط على اللوحة بعد. ابدؤوا بربط الأدلة وكتابة التفسير المنطقي!
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {boardLinks.map((link) => {
                  const ev = CASE_02_EVIDENCE.find((e) => e.id === link.evidenceId);
                  const concept = CASE_02_BOARD_CONCEPTS.find((c) => c.id === link.conceptId);
                  const suspect = link.suspectId
                    ? CASE_02_SUSPECTS.find((s) => s.id === link.suspectId)
                    : undefined;
                  const isRed = link.team === 'red';
                  const isConfirmed = (link.confidence ?? 'confirmed') === 'confirmed';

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
                        <div className="flex items-center gap-2 text-xs font-black">
                          <span className={isRed ? 'text-rose-300' : 'text-blue-300'}>
                            {isRed ? redTeamName : blueTeamName}
                          </span>
                          <span className="text-white/30">·</span>
                          <span className={isConfirmed ? 'text-emerald-300' : 'text-amber-300'}>
                            {isConfirmed ? 'دليل مؤكد' : 'مجرد افتراض'}
                          </span>
                        </div>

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
                            ↔ {suspect ? `المشتبه به: ${suspect.nameAr}` : concept ? concept.titleAr : link.conceptId}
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

