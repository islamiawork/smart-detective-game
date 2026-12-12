import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowLeftRight,
  CheckCircle2,
  Eye,
  Home,
  Minus,
  Plus,
  RefreshCw,
  SlidersHorizontal,
  Star,
  Volume2,
  VolumeX,
  X,
  XCircle,
} from 'lucide-react';
import { GAME_ASSETS } from '../../constants/assets';
import { CASE_01_ROYAL_JEWEL, CaseBlueprint, getInvestigationEvidence } from '../../data/case01';
import { AnswerFeedback, EvidenceId, Question, TeamId, TeamScoreBreakdown } from '../../types/game';
import { DetectiveImage } from '../DetectiveImage';
import { sfx } from '../../utils/sfx';

interface GameplayStageProps {
  caseBlueprint?: CaseBlueprint;
  missionTitle: string;
  questions: Question[];
  currentIndex: number;
  currentTurn: TeamId;
  turnSwitchMode: 'auto' | 'manual';
  redTeamName: string;
  blueTeamName: string;
  redScore: number;
  blueScore: number;
  redStars: number;
  blueStars: number;
  redBreakdown: TeamScoreBreakdown;
  blueBreakdown: TeamScoreBreakdown;
  unlockedEvidenceIds: EvidenceId[];
  feedback: AnswerFeedback | null;
  autoAdvanceSeconds: number;
  soundEnabled: boolean;
  showStageInfoBar: boolean;
  onSelectAnswer: (optionIndex: number) => void;
  onNextQuestion: () => void;
  onSwitchTurnManual: () => void;
  onReplaceQuestion: () => void;
  onAdjustManualScore: (team: TeamId, delta: number) => void;
  onToggleSound: () => void;
  onOpenTeacherPanel: () => void;
  onExitToMenu: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const GameplayStage: React.FC<GameplayStageProps> = ({
  caseBlueprint = CASE_01_ROYAL_JEWEL,
  missionTitle,
  questions,
  currentIndex,
  currentTurn,
  turnSwitchMode,
  redTeamName,
  blueTeamName,
  redScore,
  blueScore,
  redStars,
  blueStars,
  redBreakdown,
  blueBreakdown,
  unlockedEvidenceIds,
  feedback,
  autoAdvanceSeconds,
  soundEnabled,
  showStageInfoBar,
  onSelectAnswer,
  onNextQuestion,
  onSwitchTurnManual,
  onReplaceQuestion,
  onAdjustManualScore,
  onToggleSound,
  onOpenTeacherPanel,
  onExitToMenu,
}) => {
  const [evidencePreviewOpen, setEvidencePreviewOpen] = useState(false);

  const currentQuestion = questions[currentIndex];
  const totalQuestions = questions.length;
  const totalEvidenceCount = caseBlueprint.investigationEvidence.length;
  const progressPercent =
    totalQuestions > 0 ? ((currentIndex + (feedback ? 1 : 0)) / totalQuestions) * 100 : 0;
  const isLastQuestion = currentIndex >= totalQuestions - 1;
  const unlockedEvidence = feedback?.unlockedEvidenceId
    ? getInvestigationEvidence(feedback.unlockedEvidenceId, caseBlueprint.case_id)
    : undefined;

  useEffect(() => {
    if (!feedback) {
      setEvidencePreviewOpen(false);
    }
  }, [feedback]);

  // Auto-advance timer after answering (paused if inspecting evidence modal)
  useEffect(() => {
    if (!feedback || autoAdvanceSeconds <= 0 || evidencePreviewOpen) return;
    const timer = window.setTimeout(() => {
      onNextQuestion();
    }, autoAdvanceSeconds * 1000);
    return () => window.clearTimeout(timer);
  }, [feedback, autoAdvanceSeconds, evidencePreviewOpen, onNextQuestion]);

  // Keyboard shortcuts (1-4 or A-D for options, Enter/Space for Continue)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (!feedback) {
        const keyMap: Record<string, number> = {
          '1': 0,
          a: 0,
          A: 0,
          '2': 1,
          b: 1,
          B: 1,
          '3': 2,
          c: 2,
          C: 2,
          '4': 3,
          d: 3,
          D: 3,
        };
        if (e.key in keyMap && keyMap[e.key] < (currentQuestion?.options.length ?? 0)) {
          e.preventDefault();
          onSelectAnswer(keyMap[e.key]);
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onNextQuestion();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [feedback, onSelectAnswer, onNextQuestion, currentQuestion]);

  if (!currentQuestion) {
    return null;
  }

  const activeTeamName = currentTurn === 'red' ? redTeamName : blueTeamName;

  return (
    <div className="relative w-full min-h-screen detective-room-bg flex flex-col justify-between overflow-hidden">
      <div className="absolute inset-0 detective-grid-overlay pointer-events-none" />

      {/* Top Game HUD */}
      <header className="relative z-20 px-4 md:px-8 py-3 bg-[#0B1020]/90 border-b border-[#F5C451]/25 backdrop-blur-md">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* Mission & Question Counter */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                sfx.playClick();
                onExitToMenu();
              }}
              title="العودة للقائمة الرئيسية"
              className="p-2.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-white transition-colors cursor-pointer"
            >
              <Home className="w-5 h-5 text-[#F5C451]" />
            </button>
            <div>
              {showStageInfoBar && (
                <p className="text-xs font-bold text-[#F5C451]/90">{missionTitle}</p>
              )}
              <p className="text-lg md:text-xl font-black text-white tabular-nums">
                السؤال {currentIndex + 1} من {totalQuestions}
              </p>
            </div>
          </div>

          {/* Center Progress Track */}
          {showStageInfoBar && (
            <div className="flex-1 min-w-[200px] max-w-lg mx-auto">
              <div className="flex items-center justify-between text-xs font-bold text-white/75 mb-1.5 tabular-nums">
                <span>
                  تقدم القضية · الأدلة المفتوحة {unlockedEvidenceIds.length}/{totalEvidenceCount}
                </span>
                <span>{Math.round(progressPercent)}%</span>
              </div>
              <div className="h-3.5 w-full rounded-full bg-[#19233D] border border-white/15 overflow-hidden p-0.5">
                <div
                  className="h-full rounded-full bg-gradient-to-l from-[#F5C451] via-[#FFD86B] to-[#673AB7] transition-all duration-500"
                  style={{ width: `${Math.max(4, progressPercent)}%` }}
                />
              </div>
            </div>
          )}

          {/* Teacher In-Round Quick Controls + Audio + Teacher Panel */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                sfx.playClick();
                onSwitchTurnManual();
              }}
              title="تبديل الدور يدويًا بين الفريقين"
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-black text-cyan-200 cursor-pointer"
            >
              <ArrowLeftRight className="w-4 h-4" />
              <span className="hidden xl:inline">
                {turnSwitchMode === 'manual' ? 'نقل الدور يدويًا' : 'تبديل الدور'}
              </span>
            </button>

            <button
              type="button"
              disabled={Boolean(feedback)}
              onClick={() => {
                sfx.playClick();
                onReplaceQuestion();
              }}
              title="استبدال أو إعادة سحب سؤال غير مكرر"
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40 border border-white/15 text-xs font-black text-[#F5C451] cursor-pointer disabled:cursor-not-allowed"
            >
              <RefreshCw className="w-4 h-4" />
              <span className="hidden xl:inline">استبدال السؤال</span>
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              title={soundEnabled ? 'كتم المؤثرات الصوتية' : 'تفعيل المؤثرات الصوتية'}
              className="p-2.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-white transition-colors cursor-pointer"
            >
              {soundEnabled ? (
                <Volume2 className="w-5 h-5 text-[#F5C451]" />
              ) : (
                <VolumeX className="w-5 h-5 text-white/50" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                sfx.playClick();
                onOpenTeacherPanel();
              }}
              className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#673AB7]/80 hover:bg-[#673AB7] border border-[#9575CD]/50 text-sm font-bold text-white transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4 text-[#F5C451]" />
              <span className="hidden sm:inline">لوحة المعلم</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main 3-Column 16:9 Arena */}
      <main className="relative z-10 flex-1 max-w-[1440px] w-full mx-auto px-4 md:px-8 py-4 md:py-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        {/* RED TEAM PANEL (Right in RTL) */}
        <aside
          className={`lg:col-span-3 rounded-3xl p-4 md:p-5 transition-all duration-300 flex flex-row lg:flex-col items-center justify-between gap-4 ${
            currentTurn === 'red'
              ? 'bg-gradient-to-b from-[#5C0E22]/95 to-[#240914]/95 border-2 border-[#F5C451] shadow-[0_0_40px_rgba(225,29,72,0.45)] scale-[1.02]'
              : 'bg-[#19233D]/70 border border-[#E11D48]/35 opacity-85'
          }`}
        >
          <div className="flex flex-col items-center text-center gap-1 w-full">
            <span className="text-xs font-extrabold tracking-wider text-[#FDA4AF]">
              RED DETECTIVES
            </span>
            <h3 className="text-lg md:text-xl font-black text-white truncate max-w-full">
              {redTeamName}
            </h3>
            {currentTurn === 'red' && (
              <span className="mt-1 text-xs font-black text-[#F5C451]">★ الدور الحالي ★</span>
            )}
          </div>

          <div className="w-24 sm:w-28 lg:w-44 flex justify-center shrink-0">
            <DetectiveImage
              src={GAME_ASSETS.redTeam}
              alt={redTeamName}
              className="max-h-36 lg:max-h-44 w-auto drop-shadow-[0_10px_18px_rgba(225,29,72,0.4)]"
            />
          </div>

          <div className="w-full flex flex-col items-center gap-2 bg-[#10172A]/80 rounded-2xl p-3 border border-white/10">
            <div className="text-xs font-bold text-white/70">النقاط</div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  sfx.playClick();
                  onAdjustManualScore('red', -1);
                }}
                title="خصم نقطة (تحكم المعلم)"
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-white/75 cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="text-3xl md:text-4xl font-black text-white tabular-nums min-w-[40px] text-center">
                {redScore}
              </span>
              <button
                type="button"
                onClick={() => {
                  sfx.playCorrect();
                  onAdjustManualScore('red', 1);
                }}
                title="إضافة نقطة (تحكم المعلم)"
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-white/75 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="text-[10px] font-bold text-white/60 tabular-nums">
              أسئلة: {redBreakdown.questionPoints} · أدلة: +{redBreakdown.evidenceBonus}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-1 min-h-[24px]">
              {Array.from({ length: Math.min(redStars, 10) }).map((_, i) => (
                <Star
                  key={i}
                  className="w-5 h-5 text-[#F5C451] fill-[#F5C451] animate-star-pop"
                />
              ))}
              {redStars === 0 && <span className="text-xs text-white/40">لا توجد نجوم بعد</span>}
            </div>
          </div>
        </aside>

        {/* CENTER QUESTION & ANSWERS ARENA */}
        <section className="lg:col-span-6 flex flex-col gap-4 md:gap-5">
          {/* Active Turn Indicator */}
          <div
            className={`rounded-2xl px-5 py-3 border flex items-center justify-between gap-3 shadow-lg transition-colors ${
              currentTurn === 'red'
                ? 'bg-[#E11D48]/20 border-[#E11D48]/70 text-white'
                : 'bg-[#2563EB]/20 border-[#2563EB]/70 text-white'
            }`}
          >
            <div className="flex items-center gap-3">
              <span
                className={`w-3.5 h-3.5 rounded-sm rotate-45 ${
                  currentTurn === 'red' ? 'bg-[#E11D48]' : 'bg-[#2563EB]'
                }`}
              />
              <span className="text-base md:text-lg font-black">
                الدور الحالي: <span className="text-[#F5C451]">{activeTeamName}</span>
              </span>
            </div>
            {(currentQuestion.category || currentQuestion.subject) && (
              <span className="text-sm font-bold text-white/80 whitespace-nowrap">
                التصنيف · {currentQuestion.category || currentQuestion.subject}
              </span>
            )}
          </div>

          {/* Question Card */}
          <motion.div
            key={currentQuestion.id + '-' + currentIndex}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="game-panel rounded-3xl p-6 md:p-8 min-h-[160px] md:min-h-[190px] flex items-center justify-center text-center relative overflow-hidden"
          >
            <h2 className="text-2xl sm:text-3xl md:text-[2rem] font-black text-white leading-snug text-balance">
              {currentQuestion.question}
            </h2>
          </motion.div>

          {/* 2, 3, or 4 Answer Buttons (A, B, C, D) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 md:gap-4">
            {currentQuestion.options.map((optionText, idx) => {
              const letter = OPTION_LETTERS[idx];
              const isSelected = feedback?.selectedIndex === idx;
              const isCorrectOption = currentQuestion.correctIndex === idx;
              const spanFullRow = currentQuestion.options.length === 3 && idx === 2;

              let cardClasses =
                'bg-gradient-to-b from-[#1E2A4A] to-[#141D36] border-2 border-[#673AB7]/60 hover:border-[#F5C451] hover:-translate-y-0.5 text-white';
              let badgeClasses = 'bg-[#673AB7] text-white border border-white/20';

              if (feedback) {
                if (isCorrectOption) {
                  cardClasses =
                    'bg-gradient-to-b from-[#065F46] to-[#064E3B] border-2 border-[#10B981] text-white shadow-[0_0_28px_rgba(16,185,129,0.45)]';
                  badgeClasses = 'bg-[#10B981] text-[#052E16]';
                } else if (isSelected && !feedback.isCorrect) {
                  cardClasses =
                    'bg-gradient-to-b from-[#7F1D1D] to-[#450A0A] border-2 border-[#EF4444] text-white shadow-[0_0_28px_rgba(239,68,68,0.45)]';
                  badgeClasses = 'bg-[#EF4444] text-white';
                } else {
                  cardClasses = 'bg-[#141D36]/55 border-2 border-white/10 text-white/50';
                  badgeClasses = 'bg-white/10 text-white/50';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={Boolean(feedback)}
                  onClick={() => onSelectAnswer(idx)}
                  className={`group rounded-2xl p-4 md:p-5 flex items-center gap-4 text-right transition-all duration-150 shadow-lg active:translate-y-0.5 disabled:cursor-default cursor-pointer min-h-[76px] ${
                    spanFullRow ? 'sm:col-span-2' : ''
                  } ${cardClasses}`}
                >
                  <span
                    className={`w-11 h-11 rounded-xl flex items-center justify-center font-black text-xl shrink-0 transition-colors ${badgeClasses}`}
                  >
                    {letter}
                  </span>
                  <span className="text-lg md:text-xl font-extrabold leading-snug flex-1">
                    {optionText}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Feedback Result Banner */}
          <AnimatePresence>
            {feedback && (
              <motion.div
                initial={{ opacity: 0, y: 14, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
                className={`rounded-2xl p-4 md:p-5 border-2 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-2xl ${
                  feedback.isCorrect
                    ? 'bg-[#064E3B]/95 border-[#10B981]'
                    : 'bg-[#450A0A]/95 border-[#EF4444]'
                }`}
              >
                <div className="flex items-center gap-3.5 text-center sm:text-right">
                  {feedback.isCorrect ? (
                    <div className="w-12 h-12 rounded-2xl bg-[#10B981]/20 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-8 h-8 text-[#34D399]" />
                    </div>
                  ) : (
                    <div className="w-12 h-12 rounded-2xl bg-[#EF4444]/20 flex items-center justify-center shrink-0">
                      <XCircle className="w-8 h-8 text-[#F87171]" />
                    </div>
                  )}

                  <div>
                    <div className="flex items-center gap-2 justify-center sm:justify-start">
                      <h4 className="text-xl font-black text-white">
                        {feedback.isCorrect
                          ? 'CORRECT ANSWER · إجابة صحيحة!'
                          : 'WRONG ANSWER · إجابة خاطئة'}
                      </h4>
                      {feedback.isCorrect && (
                        <Star className="w-6 h-6 text-[#F5C451] fill-[#F5C451] animate-star-pop" />
                      )}
                    </div>
                    <p className="text-sm md:text-base font-bold text-white/90 mt-0.5">
                      {feedback.isCorrect
                        ? unlockedEvidence
                          ? `+${feedback.pointsAwarded ?? 1} نقاط لصالح ${activeTeamName} · تم فتح الدليل ${unlockedEvidence.number}: ${unlockedEvidence.title_ar}`
                          : `+${feedback.pointsAwarded ?? 1} نقاط ونجمة ذهبية لصالح ${activeTeamName}`
                        : `الإجابة الصحيحة هي: (${OPTION_LETTERS[feedback.correctIndex]}) ${
                            currentQuestion.options[feedback.correctIndex]
                          }`}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  {unlockedEvidence && (
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playClick();
                        setEvidencePreviewOpen(true);
                      }}
                      className="flex items-center gap-2 px-4 py-3 rounded-xl bg-[#10172A]/85 hover:bg-[#10172A] border border-[#F5C451]/60 text-sm font-black text-[#F5C451] cursor-pointer whitespace-nowrap"
                    >
                      <Eye className="w-4 h-4" />
                      <span>معاينة الدليل {unlockedEvidence.number}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      sfx.playTransition();
                      onNextQuestion();
                    }}
                    className="game-btn-gold flex items-center gap-2 px-6 py-3 rounded-xl font-black text-base md:text-lg shrink-0 cursor-pointer whitespace-nowrap"
                  >
                    <span>
                      {isLastQuestion ? 'الانتقال لغرفة الاستجواب' : 'CONTINUE · التالي'}
                    </span>
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* BLUE TEAM PANEL (Left in RTL) */}
        <aside
          className={`lg:col-span-3 rounded-3xl p-4 md:p-5 transition-all duration-300 flex flex-row lg:flex-col items-center justify-between gap-4 ${
            currentTurn === 'blue'
              ? 'bg-gradient-to-b from-[#0E316D]/95 to-[#0A1836]/95 border-2 border-[#F5C451] shadow-[0_0_40px_rgba(37,99,235,0.45)] scale-[1.02]'
              : 'bg-[#19233D]/70 border border-[#2563EB]/35 opacity-85'
          }`}
        >
          <div className="flex flex-col items-center text-center gap-1 w-full">
            <span className="text-xs font-extrabold tracking-wider text-[#93C5FD]">
              BLUE DETECTIVES
            </span>
            <h3 className="text-lg md:text-xl font-black text-white truncate max-w-full">
              {blueTeamName}
            </h3>
            {currentTurn === 'blue' && (
              <span className="mt-1 text-xs font-black text-[#F5C451]">★ الدور الحالي ★</span>
            )}
          </div>

          <div className="w-24 sm:w-28 lg:w-44 flex justify-center shrink-0">
            <DetectiveImage
              src={GAME_ASSETS.blueTeam}
              alt={blueTeamName}
              className="max-h-36 lg:max-h-44 w-auto drop-shadow-[0_10px_18px_rgba(37,99,235,0.4)]"
            />
          </div>

          <div className="w-full flex flex-col items-center gap-2 bg-[#10172A]/80 rounded-2xl p-3 border border-white/10">
            <div className="text-xs font-bold text-white/70">النقاط</div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  sfx.playClick();
                  onAdjustManualScore('blue', -1);
                }}
                title="خصم نقطة (تحكم المعلم)"
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-white/75 cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="text-3xl md:text-4xl font-black text-white tabular-nums min-w-[40px] text-center">
                {blueScore}
              </span>
              <button
                type="button"
                onClick={() => {
                  sfx.playCorrect();
                  onAdjustManualScore('blue', 1);
                }}
                title="إضافة نقطة (تحكم المعلم)"
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-white/75 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="text-[10px] font-bold text-white/60 tabular-nums">
              أسئلة: {blueBreakdown.questionPoints} · أدلة: +{blueBreakdown.evidenceBonus}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-1 min-h-[24px]">
              {Array.from({ length: Math.min(blueStars, 10) }).map((_, i) => (
                <Star
                  key={i}
                  className="w-5 h-5 text-[#F5C451] fill-[#F5C451] animate-star-pop"
                />
              ))}
              {blueStars === 0 && <span className="text-xs text-white/40">لا توجد نجوم بعد</span>}
            </div>
          </div>
        </aside>
      </main>

      {/* Unlocked Evidence Quick Inspection Modal */}
      {evidencePreviewOpen && unlockedEvidence && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setEvidencePreviewOpen(false)}
        >
          <div
            className="game-panel rounded-3xl max-w-3xl w-full overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-3.5 border-b border-white/10 flex items-center justify-between bg-[#0B1020]/90">
              <h4 className="text-lg font-black text-[#F5C451]">
                تم فتح الدليل {unlockedEvidence.number}: {unlockedEvidence.title_ar}
              </h4>
              <button
                type="button"
                onClick={() => setEvidencePreviewOpen(false)}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 bg-[#0B1020] flex flex-col items-center gap-3">
              <img
                src={unlockedEvidence.imageSrc}
                alt={unlockedEvidence.title_ar}
                className="w-full max-h-[65vh] object-contain rounded-2xl"
              />
              <p className="text-sm md:text-base font-bold text-white/90 text-center">
                {unlockedEvidence.player_text_ar}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
