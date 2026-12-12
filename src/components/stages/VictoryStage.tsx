import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { Award, Home, Printer, RotateCcw, Scale, Star, Trophy } from 'lucide-react';
import { GAME_ASSETS } from '../../constants/assets';
import { getCaseSuspect, getInvestigationEvidence } from '../../data/case01';
import {
  SelectedCaseId,
  TeamAccusation,
  TeamScoreBreakdown,
  TieBreakerRule,
} from '../../types/game';
import { computeEarnedBadges, resolveCompetitiveWinner } from '../../utils/questionBank';
import { DetectiveImage } from '../DetectiveImage';
import { sfx } from '../../utils/sfx';

interface VictoryStageProps {
  caseId?: SelectedCaseId;
  missionTitle: string;
  redTeamName: string;
  blueTeamName: string;
  redBreakdown: TeamScoreBreakdown;
  blueBreakdown: TeamScoreBreakdown;
  tieBreakerRule: TieBreakerRule;
  redStars: number;
  blueStars: number;
  redAccusation: TeamAccusation | null;
  blueAccusation: TeamAccusation | null;
  onPlayAgain: () => void;
  onBackToMenu: () => void;
}

const CONFETTI_COLORS = ['#F5C451', '#10B981', '#E11D48', '#2563EB', '#A855F7', '#FFFFFF'];

function BreakdownRows({ breakdown }: { breakdown: TeamScoreBreakdown }) {
  return (
    <div className="w-full pt-2 border-t border-white/10 space-y-1.5 text-xs font-bold text-white/85 tabular-nums">
      <div className="flex items-center justify-between">
        <span className="text-white/65">نقاط الأسئلة</span>
        <span>+{breakdown.questionPoints}</span>
      </div>
      <div className="flex items-center justify-between">
        <span className="text-white/65">مكافأة الأدلة</span>
        <span>+{breakdown.evidenceBonus}</span>
      </div>
      <div className="flex items-center justify-between">
        <span className="text-white/65">نقاط التحليل</span>
        <span>+{breakdown.analysisPoints}</span>
      </div>
      {breakdown.manualPoints !== 0 && (
        <div className="flex items-center justify-between">
          <span className="text-white/65">تعديل المعلم</span>
          <span>{breakdown.manualPoints > 0 ? `+${breakdown.manualPoints}` : breakdown.manualPoints}</span>
        </div>
      )}
      <div className="flex items-center justify-between text-[#34D399] font-black">
        <span>مكافأة الجاني الحقيقي</span>
        <span>+{breakdown.trueAnswerBonus}</span>
      </div>
    </div>
  );
}

export const VictoryStage: React.FC<VictoryStageProps> = ({
  caseId = 'case01',
  missionTitle,
  redTeamName,
  blueTeamName,
  redBreakdown,
  blueBreakdown,
  tieBreakerRule,
  redStars,
  blueStars,
  redAccusation,
  blueAccusation,
  onPlayAgain,
  onBackToMenu,
}) => {
  const result = resolveCompetitiveWinner(redBreakdown, blueBreakdown, tieBreakerRule);
  const isDraw = result.winner === 'draw';
  const winner: 'red' | 'blue' = result.winner === 'blue' ? 'blue' : 'red';
  const winnerName = winner === 'red' ? redTeamName : blueTeamName;

  const redBadges = computeEarnedBadges(redBreakdown, blueBreakdown);
  const blueBadges = computeEarnedBadges(blueBreakdown, redBreakdown);

  useEffect(() => {
    if (isDraw) {
      sfx.playDraw();
    } else {
      sfx.playVictory();
    }
  }, [isDraw]);

  const tieBreakerLabel =
    tieBreakerRule === 'correct_culprit_first'
      ? 'تم الحسم وفق قاعدة: الإجابة الصحيحة أولاً'
      : tieBreakerRule === 'highest_question_score'
        ? 'تم الحسم وفق قاعدة: أعلى نقاط في الأسئلة'
        : 'تعادل تام — تقاسم البطولة';

  return (
    <div className="relative w-full min-h-screen detective-room-bg flex flex-col justify-center items-center px-4 md:px-10 py-8 overflow-hidden">
      <div className="absolute inset-0 detective-grid-overlay pointer-events-none" />

      {/* Celebratory Confetti Particles (CSS/Motion only, zero external libs) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden print:hidden">
        {Array.from({ length: 28 }).map((_, i) => {
          const left = `${(i * 37) % 100}%`;
          const delay = (i % 7) * 0.25;
          const duration = 3.2 + (i % 4) * 0.6;
          const color = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
          return (
            <motion.span
              key={i}
              initial={{ y: -30, opacity: 0, rotate: 0 }}
              animate={{
                y: ['0vh', '105vh'],
                opacity: [0, 1, 1, 0],
                rotate: [0, 180, 360],
              }}
              transition={{
                duration,
                delay,
                repeat: Infinity,
                ease: 'linear',
              }}
              style={{ left, backgroundColor: color }}
              className="absolute top-0 w-3 h-3 rounded-sm"
            />
          );
        })}
      </div>

      <div className="relative z-10 max-w-6xl w-full flex flex-col items-center gap-6">
        {/* CASE CLOSED Stamp & Announcement */}
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="text-center space-y-2"
        >
          <div className="inline-flex items-center gap-2.5 px-6 py-2 rounded-xl bg-[#10B981]/20 border-2 border-[#10B981] text-[#34D399] font-black text-base md:text-lg tracking-wider shadow-lg">
            <Award className="w-6 h-6" />
            <span>CASE CLOSED · تم إغلاق القضية</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-white pt-2">
            {isDraw ? (
              <span className="text-[#F5C451]">تعادل بطولي بين الفريقين!</span>
            ) : (
              <>
                الفائز بالقضية:{' '}
                <span className={winner === 'red' ? 'text-[#FDA4AF]' : 'text-[#93C5FD]'}>
                  {winnerName}
                </span>
              </>
            )}
          </h1>
          <p className="text-white/75 text-base md:text-lg font-bold">
            مهمة «{missionTitle}» — نجح المحققون في كشف الحقيقة الكاملة!
          </p>
          {result.tieBreakApplied && (
            <p className="text-xs sm:text-sm font-black text-[#F5C451]">{tieBreakerLabel}</p>
          )}
        </motion.div>

        {/* Lead Detective & Team Final Scoreboard */}
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Red Team Score */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 }}
            className={`lg:col-span-4 rounded-3xl p-6 flex flex-col items-center text-center gap-3 border-2 ${
              !isDraw && winner === 'red'
                ? 'bg-gradient-to-b from-[#661127]/95 to-[#2A0A14]/95 border-[#F5C451] shadow-[0_0_45px_rgba(245,196,81,0.35)]'
                : 'bg-[#19233D]/85 border-[#E11D48]/50'
            }`}
          >
            {!isDraw && winner === 'red' && (
              <div className="flex items-center gap-1.5 text-[#F5C451] font-black text-sm">
                <Trophy className="w-5 h-5" />
                <span>المركز الأول · بطل القضية</span>
              </div>
            )}
            <DetectiveImage src={GAME_ASSETS.redTeam} alt={redTeamName} className="h-32 md:h-40 w-auto" />
            <h3 className="text-2xl font-black text-white">{redTeamName}</h3>
            <div className="text-5xl font-black text-[#F5C451] tabular-nums">{result.redTotal}</div>
            {redAccusation && (
              <p className="text-xs font-bold text-white/75">
                الاتهام: {getCaseSuspect(redAccusation.suspectId, caseId)?.name_ar ?? '—'} ·{' '}
                {getInvestigationEvidence(redAccusation.evidenceId, caseId)?.title_ar ?? '—'}
              </p>
            )}
            <BreakdownRows breakdown={redBreakdown} />
            {redBadges.length > 0 && (
              <p className="text-xs font-black text-[#FDE68A] pt-1">
                الأوسمة: {redBadges.join(' · ')}
              </p>
            )}
            <div className="flex flex-wrap justify-center gap-1 pt-1">
              {Array.from({ length: Math.min(redStars, 10) }).map((_, idx) => (
                <Star key={idx} className="w-4 h-4 text-[#F5C451] fill-[#F5C451]" />
              ))}
            </div>
          </motion.div>

          {/* Center Lead Detective Revealing Truth */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="lg:col-span-4 flex flex-col items-center justify-center text-center gap-3"
          >
            <div className="relative">
              <div className="absolute -inset-6 bg-[#F5C451]/15 blur-2xl rounded-full pointer-events-none" />
              <DetectiveImage
                src={GAME_ASSETS.leadDetective}
                alt="المحقق الرئيسي يكشف الحقيقة"
                className="relative z-10 h-56 md:h-72 w-auto animate-float-slow drop-shadow-[0_18px_32px_rgba(245,196,81,0.3)]"
              />
            </div>

            {isDraw && (
              <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#673AB7]/40 border border-[#F5C451]/50 text-[#F5C451] font-bold">
                <Scale className="w-5 h-5" />
                <span>أداء متكافئ ومميز من كلا الفريقين</span>
              </div>
            )}
          </motion.div>

          {/* Blue Team Score */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 }}
            className={`lg:col-span-4 rounded-3xl p-6 flex flex-col items-center text-center gap-3 border-2 ${
              !isDraw && winner === 'blue'
                ? 'bg-gradient-to-b from-[#0E316D]/95 to-[#0A1836]/95 border-[#F5C451] shadow-[0_0_45px_rgba(245,196,81,0.35)]'
                : 'bg-[#19233D]/85 border-[#2563EB]/50'
            }`}
          >
            {!isDraw && winner === 'blue' && (
              <div className="flex items-center gap-1.5 text-[#F5C451] font-black text-sm">
                <Trophy className="w-5 h-5" />
                <span>المركز الأول · بطل القضية</span>
              </div>
            )}
            <DetectiveImage src={GAME_ASSETS.blueTeam} alt={blueTeamName} className="h-32 md:h-40 w-auto" />
            <h3 className="text-2xl font-black text-white">{blueTeamName}</h3>
            <div className="text-5xl font-black text-[#F5C451] tabular-nums">{result.blueTotal}</div>
            {blueAccusation && (
              <p className="text-xs font-bold text-white/75">
                الاتهام: {getCaseSuspect(blueAccusation.suspectId, caseId)?.name_ar ?? '—'} ·{' '}
                {getInvestigationEvidence(blueAccusation.evidenceId, caseId)?.title_ar ?? '—'}
              </p>
            )}
            <BreakdownRows breakdown={blueBreakdown} />
            {blueBadges.length > 0 && (
              <p className="text-xs font-black text-[#93C5FD] pt-1">
                الأوسمة: {blueBadges.join(' · ')}
              </p>
            )}
            <div className="flex flex-wrap justify-center gap-1 pt-1">
              {Array.from({ length: Math.min(blueStars, 10) }).map((_, idx) => (
                <Star key={idx} className="w-4 h-4 text-[#F5C451] fill-[#F5C451]" />
              ))}
            </div>
          </motion.div>
        </div>

        {/* Final Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 pt-2 print:hidden">
          <button
            type="button"
            onClick={() => {
              sfx.playTransition();
              onPlayAgain();
            }}
            className="game-btn-gold flex items-center gap-2.5 px-7 py-3.5 rounded-2xl text-lg font-black cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-5 h-5" />
            <span>العب مجدداً</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              window.print();
            }}
            className="flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-[#19233D] hover:bg-[#233256] border border-white/20 text-base font-black text-white cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-5 h-5 text-[#F5C451]" />
            <span>طباعة التقرير النهائي</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              onBackToMenu();
            }}
            className="game-btn-violet flex items-center gap-2.5 px-7 py-3.5 rounded-2xl text-lg font-black cursor-pointer whitespace-nowrap"
          >
            <Home className="w-5 h-5 text-[#F5C451]" />
            <span>القائمة الرئيسية</span>
          </button>
        </div>
      </div>
    </div>
  );
};

