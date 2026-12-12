import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Lock,
  MessageSquareText,
  NotebookPen,
  Scale,
  ShieldAlert,
  Sparkles,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { CASE_02_EVIDENCE, CASE_02_SUSPECTS } from '../../data/case02';
import {
  Case02EvidenceId,
  Case02InterrogationQuestion,
  Case02SuspectId,
  Case02SuspectProfile,
} from '../../types/case02';
import { Question, QuestionOrderMode, TeamId } from '../../types/game';
import { drawNextSessionQuestion } from '../../utils/questionBank';
import { sfx } from '../../utils/sfx';

interface Case02InterrogationsStageProps {
  redTeamName: string;
  blueTeamName: string;
  inspectedEvidenceIds: Case02EvidenceId[];
  askedQuestionIds: Partial<Record<Case02SuspectId, string[]>>;
  confrontedPairs: Partial<Record<Case02SuspectId, Case02EvidenceId[]>>;
  interrogationNotes: Partial<Record<Case02SuspectId, { red: string; blue: string }>>;
  interrogationChallengesCompleted: string[];
  enableInterrogationQuestions: boolean;
  questionPool: Question[];
  sessionUsedIds: string[];
  questionOrderMode: QuestionOrderMode;
  activeTurn: TeamId;
  turnSwitchMode: 'auto' | 'manual';
  questionPoints: number;
  onConsumeQuestionId: (id: string) => void;
  onCompleteInterrogationChallenge: (suspectId: Case02SuspectId, team: TeamId, pts: number) => void;
  onSwitchTurn: (team?: TeamId) => void;
  onUpdateInterrogationNote: (suspectId: Case02SuspectId, team: TeamId, note: string) => void;
  onAskQuestion: (suspectId: Case02SuspectId, questionId: string) => void;
  onConfrontWithEvidence: (suspectId: Case02SuspectId, evidenceId: Case02EvidenceId) => void;
  onContinueToBoard: () => void;
}

export const Case02InterrogationsStage: React.FC<Case02InterrogationsStageProps> = ({
  redTeamName,
  blueTeamName,
  inspectedEvidenceIds,
  askedQuestionIds,
  confrontedPairs,
  interrogationNotes,
  interrogationChallengesCompleted,
  enableInterrogationQuestions,
  questionPool,
  sessionUsedIds,
  questionOrderMode,
  activeTurn,
  turnSwitchMode,
  questionPoints,
  onConsumeQuestionId,
  onCompleteInterrogationChallenge,
  onSwitchTurn,
  onUpdateInterrogationNote,
  onAskQuestion,
  onConfrontWithEvidence,
  onContinueToBoard,
}) => {
  const [activeSuspectId, setActiveSuspectId] = useState<Case02SuspectId | null>(null);
  const [selectedQuestionId, setSelectedQuestionId] = useState<string | null>(null);
  const [selectedConfrontEvidenceId, setSelectedConfrontEvidenceId] =
    useState<Case02EvidenceId | null>(null);
  const [challengeQuestion, setChallengeQuestion] = useState<Question | null>(null);
  const [challengeAnswerIdx, setChallengeAnswerIdx] = useState<number | null>(null);
  const [challengeTeam, setChallengeTeam] = useState<TeamId>(activeTurn);

  const activeSuspect: Case02SuspectProfile | null = useMemo(
    () => CASE_02_SUSPECTS.find((s) => s.id === activeSuspectId) ?? null,
    [activeSuspectId]
  );

  const startInterrogationChallenge = () => {
    const drawn = drawNextSessionQuestion(
      questionPool,
      sessionUsedIds,
      questionOrderMode,
      challengeQuestion?.id
    );
    if (!drawn) return;
    sfx.playClick();
    onConsumeQuestionId(drawn.question.id);
    setChallengeTeam(activeTurn);
    setChallengeQuestion(drawn.question);
    setChallengeAnswerIdx(null);
  };

  const isQuestionUnlocked = (q: Case02InterrogationQuestion): boolean => {
    if (!q.unlockRequiresAnyEvidence || q.unlockRequiresAnyEvidence.length === 0) return true;
    return q.unlockRequiresAnyEvidence.some((evId) => inspectedEvidenceIds.includes(evId));
  };

  if (!activeSuspect) {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="rounded-3xl bg-[#0F172A]/90 border border-white/10 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-black text-cyan-300">
              <UserCheck className="w-4 h-4" />
              <span>المرحلة الثالثة · غرفة التحقيق</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white">استجواب المشتبه بهم</h2>
            <p className="text-sm text-slate-300 max-w-2xl">
              اختر أحد المشتبه بهم الأربعة لدخول غرفة الاستجواب الخاصة به. اطرح الأسئلة الأساسية، واستخدم الأدلة التي فحصتها لفتح الأسئلة العميقة أو مواجهته مباشرة!
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              sfx.playTransition();
              onContinueToBoard();
            }}
            className="game-btn-gold px-5 py-3 rounded-2xl text-sm sm:text-base font-black flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <span>الانتقال للوحة ربط الأدلة</span>
            <ArrowLeft className="w-5 h-5" />
          </button>
        </div>

        {/* 4 Individual Suspect Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {CASE_02_SUSPECTS.map((suspect, idx) => {
            const asked = askedQuestionIds[suspect.id] ?? [];
            const confronted = confrontedPairs[suspect.id] ?? [];
            const unlockedExtraCount = suspect.questions.filter(
              (q) => q.unlockRequiresAnyEvidence && isQuestionUnlocked(q)
            ).length;

            return (
              <motion.button
                key={suspect.id}
                type="button"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.06 }}
                onClick={() => {
                  sfx.playClick();
                  setActiveSuspectId(suspect.id);
                  setSelectedQuestionId(suspect.questions[0]?.id ?? null);
                  setSelectedConfrontEvidenceId(null);
                  setChallengeQuestion(null);
                  setChallengeAnswerIdx(null);
                }}
                className="group text-right rounded-3xl overflow-hidden bg-[#0E1629] border border-white/12 hover:border-cyan-400/60 transition-all hover:-translate-y-1 flex flex-col shadow-xl cursor-pointer"
              >
                <div className="relative aspect-[3/4] w-full bg-[#070B16] overflow-hidden">
                  <img
                    src={suspect.portraitSrc}
                    alt={suspect.nameAr}
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0E1629] via-transparent to-black/20" />

                  <div className="absolute top-3 right-3 px-3 py-1 rounded-xl bg-[#080E1D]/90 border border-white/15 text-xs font-black text-slate-200 tabular-nums">
                    {suspect.age} عامًا
                  </div>

                  {unlockedExtraCount > 0 && (
                    <div className="absolute top-3 left-3 px-2.5 py-1 rounded-xl bg-cyan-950/90 border border-cyan-400/50 text-[11px] font-black text-cyan-200 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>+{unlockedExtraCount} أسئلة مفتوحة</span>
                    </div>
                  )}
                </div>

                <div className="p-4 space-y-2.5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="text-xs font-extrabold text-cyan-300">{suspect.roleAr}</div>
                    <h3 className="text-lg font-black text-white mt-0.5">{suspect.nameAr}</h3>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-white/10">
                    <span>أسئلة: {asked.length}/{suspect.questions.length}</span>
                    <span>مواجهات: {confronted.length}</span>
                  </div>

                  <div className="w-full py-2.5 rounded-xl bg-cyan-500/15 group-hover:bg-cyan-500/25 border border-cyan-400/30 text-center text-xs font-black text-cyan-200 transition-colors">
                    بدء الاستجواب
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    );
  }

  // Inside Individual Interrogation Room
  const askedList = askedQuestionIds[activeSuspect.id] ?? [];
  const confrontedList = confrontedPairs[activeSuspect.id] ?? [];
  const activeQuestion =
    activeSuspect.questions.find((q) => q.id === selectedQuestionId) ?? null;
  const activeConfrontEvidence =
    CASE_02_EVIDENCE.find((e) => e.id === selectedConfrontEvidenceId) ?? null;
  const activeConfrontResponse = activeConfrontEvidence
    ? activeSuspect.confrontations[activeConfrontEvidence.id]
    : null;

  return (
    <div className="space-y-5">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            sfx.playClick();
            setActiveSuspectId(null);
            setSelectedConfrontEvidenceId(null);
          }}
          className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm flex items-center gap-2 cursor-pointer"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة لقائمة المشتبه بهم</span>
        </button>

        <button
          type="button"
          onClick={() => {
            sfx.playTransition();
            onContinueToBoard();
          }}
          className="game-btn-gold px-5 py-2.5 rounded-xl text-sm font-black flex items-center gap-2 cursor-pointer"
        >
          <span>الانتقال للوحة ربط الأدلة</span>
          <ArrowLeft className="w-4 h-4" />
        </button>
      </div>

      {/* Cinematic Interrogation Room Banner */}
      <div className="relative rounded-3xl overflow-hidden border border-cyan-400/30 bg-[#0A1020] shadow-2xl">
        <img
          src={activeSuspect.backdropSrc}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-25 pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A1020] via-[#0A1020]/75 to-[#0A1020]/50" />

        <div className="relative z-10 p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-4 flex justify-center">
            <div className="w-56 sm:w-64 aspect-[3/4] rounded-3xl overflow-hidden border-2 border-cyan-400/40 bg-[#070B16] shadow-2xl">
              <img
                src={activeSuspect.portraitSrc}
                alt={activeSuspect.nameAr}
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>

          <div className="lg:col-span-8 space-y-4">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-cyan-500/15 border border-cyan-400/35 text-xs font-black text-cyan-200">
                {activeSuspect.roleAr} · {activeSuspect.age} عامًا
              </span>
              <h2 className="text-2xl sm:text-4xl font-black text-white">
                {activeSuspect.nameAr}
              </h2>
            </div>

            <div className="rounded-2xl bg-[#070C1A]/90 border border-white/15 p-4 sm:p-5 space-y-2">
              <div className="text-xs font-black text-[#F5C451]">الإفادة المبدئية للمشتبه به</div>
              <p className="text-sm sm:text-base text-slate-100 leading-relaxed font-medium">
                «{activeSuspect.initialStatementAr}»
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Split: Questions + Evidence Confrontation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Questions List & Answer Display */}
        <div className="lg:col-span-7 rounded-3xl bg-[#0F172A]/95 border border-white/10 p-5 space-y-4 shadow-xl">
          <div className="flex items-center gap-2 border-b border-white/10 pb-3">
            <MessageSquareText className="w-5 h-5 text-cyan-300" />
            <h3 className="text-lg font-black text-white">أسئلة التحقيق</h3>
          </div>

          <div className="space-y-2.5">
            {activeSuspect.questions.map((q) => {
              const unlocked = isQuestionUnlocked(q);
              const isAsked = askedList.includes(q.id);
              const isSelected = selectedQuestionId === q.id;
              const isEvidenceBonus = Boolean(q.unlockRequiresAnyEvidence);

              return (
                <button
                  key={q.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => {
                    if (!unlocked) return;
                    sfx.playClick();
                    onAskQuestion(activeSuspect.id, q.id);
                    setSelectedQuestionId(q.id);
                  }}
                  className={`w-full text-right rounded-2xl p-3.5 border transition-all flex items-start justify-between gap-3 ${
                    !unlocked
                      ? 'bg-[#090E1C]/60 border-white/10 opacity-65 cursor-not-allowed'
                      : isSelected
                      ? 'bg-cyan-950/55 border-cyan-400 cursor-pointer shadow-md'
                      : 'bg-[#090F1E] border-white/12 hover:border-cyan-400/50 cursor-pointer'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {!unlocked ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-black text-amber-300">
                          <Lock className="w-3.5 h-3.5" />
                          <span>مغلق — {q.unlockConditionLabelAr}</span>
                        </span>
                      ) : isEvidenceBonus ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-black text-cyan-300">
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>سؤال إضافي مفتوح بالدليل</span>
                        </span>
                      ) : null}
                    </div>
                    <p className="text-sm font-bold text-white leading-snug">{q.questionAr}</p>
                  </div>

                  {isAsked && unlocked && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Selected Question Answer Box */}
          {activeQuestion && isQuestionUnlocked(activeQuestion) && (
            <motion.div
              key={activeQuestion.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl bg-[#081021] border border-cyan-400/40 p-4 space-y-2"
            >
              <div className="text-xs font-black text-cyan-300">إجابة {activeSuspect.nameAr}:</div>
              <p className="text-sm sm:text-base text-white leading-relaxed font-semibold">
                {activeQuestion.answerAr}
              </p>
            </motion.div>
          )}
        </div>

        {/* Confront with Evidence ("مواجهة بدليل") */}
        <div className="lg:col-span-5 rounded-3xl bg-[#0F172A]/95 border border-amber-400/25 p-5 space-y-4 shadow-xl">
          <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <Scale className="w-5 h-5 text-[#F5C451]" />
              <h3 className="text-lg font-black text-white">مواجهة بدليل</h3>
            </div>
            <span className="text-xs font-bold text-slate-400">اضغط على دليل لعرضه أمامه</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2 max-h-[280px] overflow-y-auto pl-1">
            {CASE_02_EVIDENCE.map((ev) => {
              const isInspected = inspectedEvidenceIds.includes(ev.id);
              const isConfronted = confrontedList.includes(ev.id);
              const isSelected = selectedConfrontEvidenceId === ev.id;

              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => {
                    sfx.playEvidenceUnlock();
                    onConfrontWithEvidence(activeSuspect.id, ev.id);
                    setSelectedConfrontEvidenceId(ev.id);
                  }}
                  className={`flex items-center justify-between gap-3 rounded-2xl p-2.5 border text-right transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-amber-950/50 border-[#F5C451]'
                      : 'bg-[#090F1E] border-white/12 hover:border-[#F5C451]/60'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={ev.imageSrc}
                      alt={ev.titleAr}
                      className="w-11 h-11 rounded-xl object-cover shrink-0 border border-white/10"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-black text-white truncate">
                        #{ev.number} · {ev.titleAr}
                      </div>
                      <div className="text-[11px] font-bold text-slate-400">
                        {isInspected ? 'تم فحصه في غرفة الأدلة' : 'دليل مسجل بالقضية'}
                      </div>
                    </div>
                  </div>
                  {isConfronted && (
                    <span className="px-2 py-0.5 rounded-lg bg-amber-400/15 text-[#F5C451] text-[10px] font-black shrink-0">
                      تمت المواجهة
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {activeConfrontEvidence && activeConfrontResponse ? (
            <motion.div
              key={`${activeSuspect.id}_${activeConfrontEvidence.id}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl bg-[#161224] border border-amber-400/45 p-4 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black text-[#F5C451] flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4" />
                  <span>رد الفعل تجاه: {activeConfrontEvidence.titleAr}</span>
                </span>
                <span className="px-2.5 py-0.5 rounded-lg bg-white/10 text-[11px] font-black text-cyan-200">
                  الحالة: {activeConfrontResponse.moodAr}
                </span>
              </div>
              <p className="text-sm text-white leading-relaxed font-semibold">
                {activeConfrontResponse.responseAr}
              </p>
            </motion.div>
          ) : (
            <div className="rounded-2xl bg-[#090F1E]/70 border border-white/10 p-4 text-xs text-slate-400 text-center">
              اختر أي دليل أعلاه لمواجهة {activeSuspect.nameAr} به ومراقبة ردة فعله وتناقضاته.
            </div>
          )}
        </div>
      </div>

      {/* Team Interrogation Notes + Optional Question Bank Challenge */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 rounded-3xl bg-[#0F172A]/95 border border-white/10 p-5 space-y-3 shadow-xl">
          <div className="flex items-center gap-2 text-sm font-black text-cyan-300 border-b border-white/10 pb-2.5">
            <NotebookPen className="w-4 h-4" />
            <span>ملاحظات الفريقين حول إفادة {activeSuspect.nameAr}</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-black text-rose-300 mb-1">{redTeamName}</label>
              <textarea
                rows={3}
                value={interrogationNotes[activeSuspect.id]?.red ?? ''}
                onChange={(e) => onUpdateInterrogationNote(activeSuspect.id, 'red', e.target.value)}
                placeholder="دوّن التناقضات أو القرائن التي لاحظها الفريق..."
                className="w-full rounded-xl bg-[#080D1B] border border-rose-500/35 focus:border-rose-400 outline-none px-3 py-2 text-xs sm:text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-black text-blue-300 mb-1">{blueTeamName}</label>
              <textarea
                rows={3}
                value={interrogationNotes[activeSuspect.id]?.blue ?? ''}
                onChange={(e) => onUpdateInterrogationNote(activeSuspect.id, 'blue', e.target.value)}
                placeholder="دوّن التناقضات أو القرائن التي لاحظها الفريق..."
                className="w-full rounded-xl bg-[#080D1B] border border-blue-500/35 focus:border-blue-400 outline-none px-3 py-2 text-xs sm:text-sm text-white"
              />
            </div>
          </div>
        </div>

        {enableInterrogationQuestions && (
          <div className="lg:col-span-6 rounded-3xl bg-[#0F172A]/95 border border-[#F5C451]/35 p-5 space-y-3 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
              <div className="flex items-center gap-2 text-sm font-black text-[#F5C451]">
                <Sparkles className="w-4 h-4" />
                <span>سؤال تعزيز الاستجواب (من بنك الأسئلة)</span>
              </div>
              {interrogationChallengesCompleted.includes(activeSuspect.id) ? (
                <span className="text-xs font-black text-emerald-300 flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>تم اجتياز التحدي</span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={startInterrogationChallenge}
                  className="game-btn-gold px-3.5 py-1.5 rounded-xl text-xs font-black cursor-pointer"
                >
                  سحب سؤال (+{questionPoints} نقاط)
                </button>
              )}
            </div>

            {!challengeQuestion ? (
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                اسحب سؤالًا غير متكرر من بنك الأسئلة لتعزيز تحليل استجواب {activeSuspect.nameAr} وكسب نقاط إضافية للفريق المجيب.
              </p>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-slate-400 font-bold">الفريق المجيب:</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={challengeAnswerIdx !== null}
                      onClick={() => setChallengeTeam('red')}
                      className={`px-3 py-1 rounded-lg font-black cursor-pointer ${
                        challengeTeam === 'red' ? 'bg-[#E11D48] text-white' : 'bg-white/10 text-slate-300'
                      }`}
                    >
                      {redTeamName}
                    </button>
                    <button
                      type="button"
                      disabled={challengeAnswerIdx !== null}
                      onClick={() => setChallengeTeam('blue')}
                      className={`px-3 py-1 rounded-lg font-black cursor-pointer ${
                        challengeTeam === 'blue' ? 'bg-[#2563EB] text-white' : 'bg-white/10 text-slate-300'
                      }`}
                    >
                      {blueTeamName}
                    </button>
                  </div>
                </div>

                <p className="text-sm font-black text-white leading-relaxed">
                  {challengeQuestion.question}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {challengeQuestion.options.map((opt, idx) => {
                    const chosen = challengeAnswerIdx === idx;
                    const isCorrect = idx === challengeQuestion.correctIndex;
                    const showResult = challengeAnswerIdx !== null;
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={showResult}
                        onClick={() => {
                          setChallengeAnswerIdx(idx);
                          if (isCorrect) {
                            sfx.playCorrect();
                            onCompleteInterrogationChallenge(
                              activeSuspect.id,
                              challengeTeam,
                              Math.max(1, questionPoints || 1)
                            );
                          } else {
                            sfx.playWrong();
                          }
                          if (turnSwitchMode === 'auto') {
                            onSwitchTurn(challengeTeam === 'red' ? 'blue' : 'red');
                          }
                        }}
                        className={`text-right px-3 py-2.5 rounded-xl border text-xs font-bold flex items-center justify-between gap-2 transition-colors ${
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
        )}
      </div>
    </div>
  );
};
