import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, FileSearch } from 'lucide-react';
import { GAME_ASSETS } from '../../constants/assets';
import { DetectiveImage } from '../DetectiveImage';
import { sfx } from '../../utils/sfx';

interface CaseBriefingStageProps {
  missionTitle: string;
  caseStory: string;
  questionCount: number;
  backdropSrc?: string;
  onContinue: () => void;
}

export const CaseBriefingStage: React.FC<CaseBriefingStageProps> = ({
  missionTitle,
  caseStory,
  questionCount,
  backdropSrc,
  onContinue,
}) => {
  const [visibleChars, setVisibleChars] = useState(0);
  const isComplete = visibleChars >= caseStory.length;

  useEffect(() => {
    setVisibleChars(0);
    const interval = window.setInterval(() => {
      setVisibleChars((prev) => {
        if (prev >= caseStory.length) {
          window.clearInterval(interval);
          return prev;
        }
        return prev + 2;
      });
    }, 24);

    return () => window.clearInterval(interval);
  }, [caseStory]);

  return (
    <div className="relative w-full min-h-screen detective-room-bg flex flex-col justify-center items-center px-4 md:px-10 py-8 overflow-hidden">
      {backdropSrc && (
        <div className="absolute inset-0 pointer-events-none">
          <img
            src={backdropSrc}
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover opacity-20 blur-[2px]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0B1020]/90 via-[#10172A]/80 to-[#0B1020]/95" />
        </div>
      )}
      <div className="absolute inset-0 detective-grid-overlay pointer-events-none" />

      <div className="relative z-10 max-w-6xl w-full flex flex-col gap-6">
        {/* Top Briefing Title */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-1"
        >
          <div className="inline-flex items-center gap-2 text-[#F5C451] font-extrabold text-sm tracking-widest uppercase">
            <FileSearch className="w-5 h-5" />
            <span>CASE BRIEFING · تقديم القضية</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-black text-white">{missionTitle}</h2>
        </motion.div>

        {/* Characters Scene */}
        <div className="grid grid-cols-3 items-end gap-2 md:gap-6 max-w-5xl w-full mx-auto pt-2">
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55 }}
            className="flex flex-col items-center"
          >
            <DetectiveImage
              src={GAME_ASSETS.assistant}
              alt="مساعد المحقق"
              className="h-44 sm:h-60 md:h-72 w-auto drop-shadow-[0_14px_26px_rgba(245,196,81,0.22)]"
            />
            <span className="mt-2 text-xs sm:text-sm font-extrabold text-[#F5C451]">
              المستشار والخبير
            </span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.88 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="flex flex-col items-center"
          >
            <DetectiveImage
              src={GAME_ASSETS.leadDetective}
              alt="المحقق الرئيسي"
              className="h-52 sm:h-72 md:h-80 w-auto drop-shadow-[0_16px_30px_rgba(37,99,235,0.35)]"
            />
            <span className="mt-2 text-xs sm:text-sm font-extrabold text-white">
              المحقق الرئيسي
            </span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55, delay: 0.2 }}
            className="flex flex-col items-center"
          >
            <DetectiveImage
              src={GAME_ASSETS.suspect}
              alt="المتهم الغامض"
              className="h-44 sm:h-60 md:h-72 w-auto drop-shadow-[0_14px_26px_rgba(103,58,183,0.45)]"
            />
            <span className="mt-2 text-xs sm:text-sm font-extrabold text-[#C4B5FD]">
              المتهم الغامض
            </span>
          </motion.div>
        </div>

        {/* Suspense Story Dossier Box */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.15 }}
          onClick={() => setVisibleChars(caseStory.length)}
          className="game-panel rounded-3xl p-6 md:p-8 max-w-4xl w-full mx-auto cursor-pointer"
        >
          <p className="text-lg sm:text-xl md:text-2xl leading-relaxed font-bold text-white/95 min-h-[5.5rem]">
            {caseStory.slice(0, visibleChars)}
            {!isComplete && <span className="inline-block w-2 h-6 bg-[#F5C451] mr-1 animate-pulse align-middle" />}
          </p>

          <div className="mt-6 pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-white/70 font-semibold tabular-nums">
              المهمة تتكون من {questionCount} تحديات تعليمية لكشف الحقيقة
            </p>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                sfx.playTransition();
                onContinue();
              }}
              className="game-btn-gold flex items-center gap-3 px-8 py-3.5 rounded-2xl text-lg md:text-xl font-black cursor-pointer whitespace-nowrap"
            >
              <span>CONTINUE · متابعة</span>
              <ArrowLeft className="w-5 h-5" />
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
