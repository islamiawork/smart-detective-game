import React from 'react';
import { motion } from 'motion/react';
import {
  BookOpen,
  Film,
  Lock,
  Play,
  Settings,
  SlidersHorizontal,
  Trophy,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { GAME_ASSETS } from '../../constants/assets';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { DetectiveImage } from '../DetectiveImage';
import { PWAInstallButton } from '../PWAInstallButton';
import { sfx } from '../../utils/sfx';

interface MainMenuStageProps {
  redTeamName: string;
  blueTeamName: string;
  matchHistoryCount: number;
  onPlayGame: () => void;
  onPlayCase02: () => void;
  onOpenTeamsAndResults: () => void;
  onHowToPlay: () => void;
  onOpenSettings: () => void;
  onOpenTeacherPanel: () => void;
  onOpenOfflineStatus: () => void;
  onReplayIntro: () => void;
}

export const MainMenuStage: React.FC<MainMenuStageProps> = ({
  redTeamName,
  blueTeamName,
  matchHistoryCount,
  onPlayGame,
  onPlayCase02,
  onOpenTeamsAndResults,
  onHowToPlay,
  onOpenSettings,
  onOpenTeacherPanel,
  onOpenOfflineStatus,
  onReplayIntro,
}) => {
  const isOnline = useOnlineStatus();
  return (
    <div className="relative w-full min-h-screen detective-room-bg flex flex-col justify-between overflow-hidden">
      {/* Atmospheric subtle hero artwork backdrop */}
      <div className="absolute inset-0 pointer-events-none">
        <img
          src={GAME_ASSETS.heroCover}
          alt=""
          aria-hidden="true"
          className="w-full h-full object-cover opacity-20 blur-[2px] scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#10172A]/90 via-[#10172A]/65 to-[#0B1020]/95" />
        <div className="absolute inset-0 detective-grid-overlay" />
      </div>

      {/* Top Navigation Utility Bar */}
      <header className="relative z-20 flex items-center justify-between px-6 md:px-10 py-4 border-b border-white/10 bg-[#10172A]/60 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <span className="text-xl md:text-2xl font-black tracking-tight text-[#F5C451] whitespace-nowrap">
            SMART DETECTIVE
          </span>
          <span className="text-white/40 hidden sm:inline">/</span>
          <span className="text-lg font-bold text-white hidden sm:inline whitespace-nowrap">
            المحقق الذكي
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              onOpenOfflineStatus();
            }}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs md:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
              isOnline
                ? 'bg-[#064E3B]/60 hover:bg-[#064E3B]/85 border-[#10B981]/50 text-[#6EE7B7]'
                : 'bg-[#78350F]/70 hover:bg-[#78350F]/90 border-[#F5C451]/60 text-[#F5C451]'
            }`}
          >
            {isOnline ? <Wifi className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
            <span>{isOnline ? 'Online · متصل' : 'Offline · دون إنترنت'}</span>
          </button>

          <PWAInstallButton compact />

          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              onReplayIntro();
            }}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/12 border border-white/15 text-sm font-bold text-white/90 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Film className="w-4 h-4 text-[#F5C451]" />
            <span className="hidden md:inline">إعادة المقدمة</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              onOpenTeacherPanel();
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#673AB7]/80 hover:bg-[#673AB7] border border-[#9575CD]/50 text-sm font-bold text-white shadow-md transition-all cursor-pointer whitespace-nowrap"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#F5C451]" />
            <span>لوحة المعلم</span>
          </button>
        </div>
      </header>

      {/* Main Hero Stage */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 md:px-8 py-4 max-w-7xl w-full mx-auto">
        {/* Title Emblem */}
        <motion.div
          initial={{ opacity: 0, y: -24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="text-center mb-4 md:mb-6"
        >
          <div className="inline-block px-8 py-3 rounded-2xl bg-gradient-to-b from-[#1E2949]/95 to-[#10172A]/95 border-2 border-[#F5C451]/60 shadow-[0_12px_40px_rgba(245,196,81,0.18)]">
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-tight">
              لعبة <span className="text-[#F5C451]">المحقق الذكي</span>
            </h1>
            <p className="text-xs sm:text-sm md:text-base font-extrabold tracking-[0.22em] text-[#F5C451]/90 mt-1 uppercase">
              SMART DETECTIVE · INTERACTIVE MYSTERY ADVENTURE
            </p>
          </div>
        </motion.div>

        {/* Character Showcase Arena */}
        <div className="relative w-full grid grid-cols-1 lg:grid-cols-12 items-end gap-4 lg:gap-2 my-2">
          {/* Red Team */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="hidden lg:flex lg:col-span-4 flex-col items-center justify-end"
          >
            <div className="relative w-full max-w-[340px] flex flex-col items-center">
              <div className="absolute -inset-4 bg-[#E11D48]/18 blur-2xl rounded-full pointer-events-none" />
              <DetectiveImage
                src={GAME_ASSETS.redTeam}
                alt={redTeamName}
                className="relative z-10 w-full max-h-[290px] drop-shadow-[0_14px_24px_rgba(225,29,72,0.35)]"
              />
            </div>
          </motion.div>

          {/* Center Lead Detective & Mysterious Suspect */}
          <div className="lg:col-span-4 flex items-end justify-center relative min-h-[240px] sm:min-h-[300px]">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, delay: 0.15 }}
              className="relative flex items-end justify-center w-full"
            >
              {/* Suspect looming slightly behind */}
              <div className="w-[46%] max-w-[210px] -ml-6 z-10 opacity-95">
                <DetectiveImage
                  src={GAME_ASSETS.suspect}
                  alt="المتهم الغامض"
                  className="w-full max-h-[260px] drop-shadow-[0_12px_25px_rgba(103,58,183,0.45)]"
                />
              </div>
              {/* Lead Detective prominent in foreground */}
              <div className="w-[56%] max-w-[250px] -mr-4 z-20 animate-float-slow">
                <DetectiveImage
                  src={GAME_ASSETS.leadDetective}
                  alt="المحقق الرئيسي"
                  className="w-full max-h-[320px] drop-shadow-[0_18px_32px_rgba(245,196,81,0.32)]"
                />
              </div>
            </motion.div>
          </div>

          {/* Blue Team */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="hidden lg:flex lg:col-span-4 flex-col items-center justify-end"
          >
            <div className="relative w-full max-w-[340px] flex flex-col items-center">
              <div className="absolute -inset-4 bg-[#2563EB]/18 blur-2xl rounded-full pointer-events-none" />
              <DetectiveImage
                src={GAME_ASSETS.blueTeam}
                alt={blueTeamName}
                className="relative z-10 w-full max-h-[290px] drop-shadow-[0_14px_24px_rgba(37,99,235,0.35)]"
              />
            </div>
          </motion.div>
        </div>

        {/* Mobile/Tablet compact teams strip */}
        <div className="grid grid-cols-2 gap-3 w-full max-w-md lg:hidden mb-4">
          <div className="flex flex-col items-center bg-[#E11D48]/15 border border-[#E11D48]/40 rounded-xl p-2">
            <DetectiveImage src={GAME_ASSETS.redTeam} alt={redTeamName} className="h-24 w-auto" />
          </div>
          <div className="flex flex-col items-center bg-[#2563EB]/15 border border-[#2563EB]/40 rounded-xl p-2">
            <DetectiveImage src={GAME_ASSETS.blueTeam} alt={blueTeamName} className="h-24 w-auto" />
          </div>
        </div>

        {/* Action Buttons Dock: Case 01 + Case 02 + Teams & Results */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.25 }}
          className="flex flex-col items-center justify-center gap-3.5 w-full max-w-4xl mt-2"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 w-full">
            <button
              type="button"
              onClick={() => {
                sfx.playTransition();
                onPlayGame();
              }}
              className="game-btn-gold w-full flex items-center justify-center gap-3 px-6 py-4 rounded-2xl text-lg md:text-xl font-black cursor-pointer"
            >
              <Play className="w-6 h-6 fill-current shrink-0" />
              <div className="text-right">
                <div className="leading-tight">القضية 1 · سرقة الجوهرة الملكية</div>
                <div className="text-[11px] font-extrabold opacity-80">
                  التحقيق + بنك الـ 600 سؤال الثقافي
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                sfx.playTransition();
                onPlayCase02();
              }}
              className="w-full flex items-center justify-center gap-3 px-6 py-4 rounded-2xl bg-gradient-to-b from-[#0E2A47] to-[#09182D] hover:from-[#12375C] hover:to-[#0C213D] border-2 border-cyan-400/70 text-white shadow-[0_12px_30px_rgba(34,211,238,0.22)] transition-all hover:-translate-y-0.5 text-lg md:text-xl font-black cursor-pointer"
            >
              <Lock className="w-6 h-6 text-cyan-300 shrink-0" />
              <div className="text-right">
                <div className="leading-tight">القضية 2 · لغز الخزنة المغلقة</div>
                <div className="text-[11px] font-bold text-cyan-200/90">
                  التحقيق + بنك الـ 600 سؤال · 7 أدلة و4 مشتبه بهم
                </div>
              </div>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 w-full">
            <button
              type="button"
              onClick={() => {
                sfx.playClick();
                onOpenTeamsAndResults();
              }}
              className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-6 py-3 rounded-2xl bg-[#162447] hover:bg-[#1E3161] border border-[#F5C451]/45 text-white text-base font-extrabold shadow-lg transition-all hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
            >
              <Trophy className="w-5 h-5 text-[#F5C451]" />
              <span>
                إدارة الفرق والنتائج{matchHistoryCount > 0 ? ` (${matchHistoryCount})` : ''}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                sfx.playClick();
                onHowToPlay();
              }}
              className="game-btn-violet w-full sm:w-auto flex items-center justify-center gap-2.5 px-6 py-3 rounded-2xl text-base font-extrabold cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="w-5 h-5 text-[#F5C451]" />
              <span>HOW TO PLAY · طريقة اللعب</span>
            </button>

            <button
              type="button"
              onClick={() => {
                sfx.playClick();
                onOpenSettings();
              }}
              className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-6 py-3 rounded-2xl bg-[#19233D] hover:bg-[#223054] border border-white/20 text-white text-base font-bold shadow-lg transition-all hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
            >
              <Settings className="w-5 h-5 text-[#F5C451]" />
              <span>SETTINGS · الإعدادات</span>
            </button>
          </div>
        </motion.div>
      </main>
    </div>
  );
};
