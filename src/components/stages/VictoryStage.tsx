import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { Award, Home, RotateCcw, Scale, Star, Trophy } from 'lucide-react';
import { GAME_ASSETS } from '../../constants/assets';
import { CASE_01_ROYAL_JEWEL } from '../../data/case01';
import { TeamAccusation } from '../../types/game';
import { DetectiveImage } from '../DetectiveImage';
import { sfx } from '../../utils/sfx';

interface VictoryStageProps {
  missionTitle: string;
  redTeamName: string;
  blueTeamName: string;
  redScore: number;
  blueScore: number;
  redStars: number;
  blueStars: number;
  redAccusation: TeamAccusation | null;
  blueAccusation: TeamAccusation | null;
  onPlayAgain: () => void;
  onBackToMenu: () => void;
}

const CONFETTI_COLORS = ['#F5C451', '#10B981', '#E11D48', '#2563EB', '#A855F7', '#FFFFFF'];

export const VictoryStage: React.FC<VictoryStageProps> = ({
  missionTitle,
  redTeamName,
  blueTeamName,
  redScore,
  blueScore,
  redStars,
  blueStars,
  redAccusation,
  blueAccusation,
  onPlayAgain,
  onBackToMenu,
}) => {
  const culpritId = CASE_01_ROYAL_JEWEL.case_truth.culprit_id;
  const accusationBonus = CASE_01_ROYAL_JEWEL.scoring.correct_accusation_points;
  const redBonus = redAccusation?.suspectId === culpritId ? accusationBonus : 0;
  const blueBonus = blueAccusation?.suspectId === culpritId ? accusationBonus : 0;

  const redTotal = redScore + redBonus;
  const blueTotal = blueScore + blueBonus;

  // Tie-breaker: highest_question_score_then_correct_accusation
  let isDraw = false;
  let winner: 'red' | 'blue' = 'red';
  if (redTotal !== blueTotal) {
    winner = redTotal > blueTotal ? 'red' : 'blue';
  } else if (redScore !== blueScore) {
    winner = redScore > blueScore ? 'red' : 'blue';
  } else if (redBonus !== blueBonus) {
    winner = redBonus > blueBonus ? 'red' : 'blue';
  } else {
    isDraw = true;
  }

  const winnerName = winner === 'red' ? redTeamName : blueTeamName;

  useEffect(() => {
    if (isDraw) {
      sfx.playDraw();
    } else {
      sfx.playVictory();
    }
  }, [isDraw]);

  return (
    <div className="relative w-full min-h-screen detective-room-bg flex flex-col justify-center items-center px-4 md:px-10 py-8 overflow-hidden">
      <div className="absolute inset-0 detective-grid-overlay pointer-events-none" />

      {/* Celebratory Confetti Particles (CSS/Motion only, zero external libs) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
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
        </motion.div>

        {/* Lead Detective & Team Final Scoreboard */}
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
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
            <DetectiveImage src={GAME_ASSETS.redTeam} alt={redTeamName} className="h-36 md:h-44 w-auto" />
            <h3 className="text-2xl font-black text-white">{redTeamName}</h3>
            <div className="text-5xl font-black text-[#F5C451] tabular-nums">{redTotal}</div>
            <p className="text-sm font-bold text-white/80 tabular-nums">
              نقاط الأسئلة: {redScore} · اتهام صحيح: +{redBonus}
            </p>
            <div className="flex flex-wrap justify-center gap-1">
              {Array.from({ length: Math.min(redStars, 10) }).map((_, idx) => (
                <Star key={idx} className="w-5 h-5 text-[#F5C451] fill-[#F5C451]" />
              ))}
            </div>
          </motion.div>

          {/* Center Lead Detective Revealing Truth */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="lg:col-span-4 flex flex-col items-center text-center gap-3"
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
            <DetectiveImage src={GAME_ASSETS.blueTeam} alt={blueTeamName} className="h-36 md:h-44 w-auto" />
            <h3 className="text-2xl font-black text-white">{blueTeamName}</h3>
            <div className="text-5xl font-black text-[#F5C451] tabular-nums">{blueTotal}</div>
            <p className="text-sm font-bold text-white/80 tabular-nums">
              نقاط الأسئلة: {blueScore} · اتهام صحيح: +{blueBonus}
            </p>
            <div className="flex flex-wrap justify-center gap-1">
              {Array.from({ length: Math.min(blueStars, 10) }).map((_, idx) => (
                <Star key={idx} className="w-5 h-5 text-[#F5C451] fill-[#F5C451]" />
              ))}
            </div>
          </motion.div>
        </div>

        {/* Final Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
          <button
            type="button"
            onClick={() => {
              sfx.playTransition();
              onPlayAgain();
            }}
            className="game-btn-gold flex items-center gap-3 px-8 py-4 rounded-2xl text-xl font-black cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-6 h-6" />
            <span>PLAY AGAIN · العب مجدداً</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              onBackToMenu();
            }}
            className="game-btn-violet flex items-center gap-3 px-8 py-4 rounded-2xl text-xl font-black cursor-pointer whitespace-nowrap"
          >
            <Home className="w-6 h-6 text-[#F5C451]" />
            <span>BACK TO MAIN MENU · القائمة الرئيسية</span>
          </button>
        </div>
      </div>
    </div>
  );
};
