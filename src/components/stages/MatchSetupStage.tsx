import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Layers, Loader2, Play, Shield, SlidersHorizontal, Swords } from 'lucide-react';
import { GAME_ASSETS } from '../../constants/assets';
import { ALL_CATEGORIES_KEY, CategorySummary } from '../../utils/questionBank';
import { DetectiveImage } from '../DetectiveImage';
import { sfx } from '../../utils/sfx';

interface MatchSetupStageProps {
  redTeamName: string;
  blueTeamName: string;
  questionCount: number;
  availableQuestionCount: number;
  totalBankCount: number;
  selectedCategory: string;
  categorySummaries: CategorySummary[];
  isBankLoading: boolean;
  missionTitle: string;
  onUpdateRedName: (name: string) => void;
  onUpdateBlueName: (name: string) => void;
  onUpdateQuestionCount: (count: number) => void;
  onUpdateSelectedCategory: (category: string) => void;
  onStartMission: () => void;
  onBackToMenu: () => void;
  onOpenTeacherPanel: () => void;
}

export const MatchSetupStage: React.FC<MatchSetupStageProps> = ({
  redTeamName,
  blueTeamName,
  questionCount,
  availableQuestionCount,
  totalBankCount,
  selectedCategory,
  categorySummaries,
  isBankLoading,
  missionTitle,
  onUpdateRedName,
  onUpdateBlueName,
  onUpdateQuestionCount,
  onUpdateSelectedCategory,
  onStartMission,
  onBackToMenu,
  onOpenTeacherPanel,
}) => {
  const countOptions = [6, 8, 10, 12, 16, 20].filter(
    (c) => c <= Math.max(availableQuestionCount, 6)
  );
  if (
    availableQuestionCount > 0 &&
    availableQuestionCount < 6 &&
    !countOptions.includes(availableQuestionCount)
  ) {
    countOptions.push(availableQuestionCount);
    countOptions.sort((a, b) => a - b);
  }

  return (
    <div className="relative w-full min-h-screen detective-room-bg flex flex-col justify-between overflow-hidden">
      <div className="absolute inset-0 detective-grid-overlay pointer-events-none" />

      {/* Header */}
      <header className="relative z-20 flex items-center justify-between px-6 md:px-10 py-4 border-b border-white/10 bg-[#10172A]/70 backdrop-blur-md">
        <button
          type="button"
          onClick={() => {
            sfx.playClick();
            onBackToMenu();
          }}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-sm font-bold text-white transition-colors cursor-pointer"
        >
          <ArrowRight className="w-4 h-4 text-[#F5C451]" />
          <span>العودة للقائمة</span>
        </button>

        <h2 className="text-xl md:text-2xl font-black text-[#F5C451]">
          تجهيز المباراة · MATCH SETUP
        </h2>

        <button
          type="button"
          onClick={() => {
            sfx.playClick();
            onOpenTeacherPanel();
          }}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#673AB7]/80 hover:bg-[#673AB7] border border-[#9575CD]/50 text-sm font-bold text-white transition-colors cursor-pointer"
        >
          <SlidersHorizontal className="w-4 h-4 text-[#F5C451]" />
          <span>تخصيص الأسئلة</span>
        </button>
      </header>

      {/* Main VS Arena */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 md:px-8 py-5 max-w-7xl w-full mx-auto">
        <div className="w-full grid grid-cols-1 lg:grid-cols-11 gap-5 items-stretch">
          {/* Red Detectives Card */}
          <motion.section
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-4 rounded-3xl bg-gradient-to-b from-[#4C0D1E]/90 to-[#1A0D18]/95 border-2 border-[#E11D48]/70 p-6 flex flex-col items-center justify-between shadow-[0_20px_50px_rgba(225,29,72,0.25)]"
          >
            <div className="flex items-center gap-2 text-[#FDA4AF] font-extrabold text-sm tracking-wide">
              <Shield className="w-4 h-4 text-[#E11D48]" />
              <span>RED DETECTIVES · الفريق الأول</span>
            </div>

            <div className="my-4 w-full flex justify-center">
              <DetectiveImage
                src={GAME_ASSETS.redTeam}
                alt={redTeamName}
                className="h-44 md:h-52 w-auto drop-shadow-[0_12px_24px_rgba(225,29,72,0.4)]"
              />
            </div>

            <div className="w-full space-y-2">
              <label htmlFor="red-team-name" className="block text-sm font-bold text-white/85">
                اسم الفريق الأحمر
              </label>
              <input
                id="red-team-name"
                type="text"
                value={redTeamName}
                onChange={(e) => onUpdateRedName(e.target.value)}
                maxLength={32}
                placeholder="فريق المحققين الأحمر"
                className="w-full px-4 py-3 rounded-xl bg-[#10172A]/85 border border-[#E11D48]/60 focus:border-[#F5C451] focus:outline-none text-white font-bold text-center text-lg"
              />
            </div>
          </motion.section>

          {/* Center VS & Match Config */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="lg:col-span-3 game-panel rounded-3xl p-5 flex flex-col items-center justify-between text-center gap-4"
          >
            <div className="space-y-1">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-[#673AB7]/40 border border-[#F5C451]/50 flex items-center justify-center">
                <Swords className="w-7 h-7 text-[#F5C451]" />
              </div>
              <p className="text-xs font-bold text-[#F5C451] pt-1">اسم المهمة الحالية</p>
              <h3 className="text-lg font-black text-white">{missionTitle}</h3>
            </div>

            {/* Category Selector */}
            <div className="w-full space-y-1.5 border-t border-white/10 pt-3 text-right">
              <label
                htmlFor="match-category-select"
                className="flex items-center justify-center gap-1.5 text-xs font-bold text-white/85"
              >
                <Layers className="w-3.5 h-3.5 text-[#F5C451]" />
                <span>تصنيف أسئلة الجولة</span>
              </label>
              <select
                id="match-category-select"
                value={selectedCategory}
                onChange={(e) => {
                  sfx.playClick();
                  onUpdateSelectedCategory(e.target.value);
                }}
                className="w-full px-3 py-2.5 rounded-xl bg-[#10172A] border border-[#F5C451]/45 focus:border-[#F5C451] focus:outline-none text-white text-sm font-bold cursor-pointer"
              >
                <option value={ALL_CATEGORIES_KEY}>
                  جميع التصنيفات ({totalBankCount} سؤال)
                </option>
                {categorySummaries
                  .filter((cat) => cat.total > 0)
                  .map((cat) => (
                    <option key={cat.name} value={cat.name}>
                      {cat.name} ({cat.total} سؤال)
                    </option>
                  ))}
              </select>
            </div>

            {/* Question Count Controls */}
            <div className="w-full space-y-2.5 border-y border-white/10 py-3.5">
              <p className="text-sm font-bold text-white/90">
                عدد أسئلة الجولة
                <span className="text-[#F5C451] mr-2 tabular-nums">({questionCount} سؤال)</span>
              </p>

              <div className="flex flex-wrap items-center justify-center gap-1.5">
                {countOptions.map((count) => {
                  const active = questionCount === count;
                  return (
                    <button
                      key={count}
                      type="button"
                      onClick={() => {
                        sfx.playClick();
                        onUpdateQuestionCount(count);
                      }}
                      className={`min-w-[42px] px-3 py-1.5 rounded-xl font-black text-sm tabular-nums transition-all cursor-pointer ${
                        active
                          ? 'bg-[#F5C451] text-[#10172A] shadow-lg scale-105'
                          : 'bg-[#10172A] text-white/80 border border-white/15 hover:border-[#F5C451]/60'
                      }`}
                    >
                      {count}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-center gap-2 pt-1">
                <span className="text-xs font-bold text-white/65">أو خصص العدد:</span>
                <input
                  type="number"
                  min={1}
                  max={Math.max(1, availableQuestionCount)}
                  value={questionCount || 1}
                  onChange={(e) => {
                    const parsed = Math.max(
                      1,
                      Math.min(Math.max(1, availableQuestionCount), Number(e.target.value) || 1)
                    );
                    onUpdateQuestionCount(parsed);
                  }}
                  className="w-20 px-2.5 py-1 rounded-lg bg-[#10172A] border border-white/20 focus:border-[#F5C451] focus:outline-none text-white text-center font-black text-sm tabular-nums"
                />
              </div>

              <p className="text-xs text-white/65 tabular-nums flex items-center justify-center gap-1.5">
                {isBankLoading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#F5C451]" />
                    <span>جارٍ تجهيز بنك الأسئلة المحلي...</span>
                  </>
                ) : (
                  <span>الأسئلة المتاحة لهذا الاختيار: {availableQuestionCount} سؤال</span>
                )}
              </p>
            </div>

            <button
              type="button"
              disabled={availableQuestionCount === 0}
              onClick={() => {
                sfx.playTransition();
                onStartMission();
              }}
              className="game-btn-gold w-full flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-2xl text-lg font-black cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>START MISSION · بدء المهمة</span>
            </button>
          </motion.section>

          {/* Blue Detectives Card */}
          <motion.section
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-4 rounded-3xl bg-gradient-to-b from-[#0E2B5C]/90 to-[#0C162C]/95 border-2 border-[#2563EB]/70 p-6 flex flex-col items-center justify-between shadow-[0_20px_50px_rgba(37,99,235,0.25)]"
          >
            <div className="flex items-center gap-2 text-[#93C5FD] font-extrabold text-sm tracking-wide">
              <Shield className="w-4 h-4 text-[#2563EB]" />
              <span>BLUE DETECTIVES · الفريق الثاني</span>
            </div>

            <div className="my-4 w-full flex justify-center">
              <DetectiveImage
                src={GAME_ASSETS.blueTeam}
                alt={blueTeamName}
                className="h-44 md:h-52 w-auto drop-shadow-[0_12px_24px_rgba(37,99,235,0.4)]"
              />
            </div>

            <div className="w-full space-y-2">
              <label htmlFor="blue-team-name" className="block text-sm font-bold text-white/85">
                اسم الفريق الأزرق
              </label>
              <input
                id="blue-team-name"
                type="text"
                value={blueTeamName}
                onChange={(e) => onUpdateBlueName(e.target.value)}
                maxLength={32}
                placeholder="فريق المحققين الأزرق"
                className="w-full px-4 py-3 rounded-xl bg-[#10172A]/85 border border-[#2563EB]/60 focus:border-[#F5C451] focus:outline-none text-white font-bold text-center text-lg"
              />
            </div>
          </motion.section>
        </div>
      </main>
    </div>
  );
};
