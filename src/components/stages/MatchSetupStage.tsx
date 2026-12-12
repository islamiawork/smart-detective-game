import React from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Layers,
  Loader2,
  Play,
  RotateCcw,
  Shield,
  SlidersHorizontal,
  Swords,
  Users,
} from 'lucide-react';
import { GAME_ASSETS } from '../../constants/assets';
import {
  GameSettings,
  SelectedCaseId,
  TeamMemberRoles,
  TeamRoleKey,
  TieBreakerRule,
} from '../../types/game';
import { ALL_CATEGORIES_KEY, CategorySummary } from '../../utils/questionBank';
import { DetectiveImage } from '../DetectiveImage';
import { sfx } from '../../utils/sfx';

interface MatchSetupStageProps {
  selectedCase: SelectedCaseId;
  settings: GameSettings;
  availableQuestionCount: number;
  totalBankCount: number;
  sessionUsedCount: number;
  categorySummaries: CategorySummary[];
  isBankLoading: boolean;
  onChangeSelectedCase: (caseId: SelectedCaseId) => void;
  onUpdateSettings: (next: GameSettings) => void;
  onResetSessionUsed: () => void;
  onStartMission: () => void;
  onBackToMenu: () => void;
  onOpenTeacherPanel: () => void;
}

const ROLE_KEYS: TeamRoleKey[] = ['leader', 'detective', 'analyst', 'spokesperson'];

export const MatchSetupStage: React.FC<MatchSetupStageProps> = ({
  selectedCase,
  settings,
  availableQuestionCount,
  totalBankCount,
  sessionUsedCount,
  categorySummaries,
  isBankLoading,
  onChangeSelectedCase,
  onUpdateSettings,
  onResetSessionUsed,
  onStartMission,
  onBackToMenu,
  onOpenTeacherPanel,
}) => {
  const effectiveQuestionCount =
    availableQuestionCount === 0
      ? 0
      : Math.min(Math.max(1, settings.questionCount), availableQuestionCount);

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

  const updateMember = (team: 'red' | 'blue', key: TeamRoleKey, value: string) => {
    const field = team === 'red' ? 'redMembers' : 'blueMembers';
    const current: TeamMemberRoles = settings[field];
    onUpdateSettings({
      ...settings,
      [field]: {
        ...current,
        [key]: value,
      },
    });
  };

  return (
    <div className="relative w-full min-h-screen detective-room-bg flex flex-col justify-between overflow-hidden">
      <div className="absolute inset-0 detective-grid-overlay pointer-events-none" />

      {/* Header */}
      <header className="relative z-20 flex flex-wrap items-center justify-between gap-3 px-6 md:px-10 py-4 border-b border-white/10 bg-[#10172A]/70 backdrop-blur-md">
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
          تجهيز المباراة الموحد · MATCH SETUP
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
          <span>بنك الأسئلة والإعدادات</span>
        </button>
      </header>

      {/* Main VS Arena */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 md:px-8 py-5 max-w-7xl w-full mx-auto gap-5">
        {/* Case Switcher Banner */}
        <div className="w-full max-w-3xl grid grid-cols-2 gap-3 p-1.5 rounded-2xl bg-[#0B1020]/90 border border-white/15">
          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              onChangeSelectedCase('case01');
            }}
            className={`py-2.5 px-4 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer ${
              selectedCase === 'case01'
                ? 'bg-[#F5C451] text-[#10172A] shadow-md'
                : 'text-white/75 hover:text-white'
            }`}
          >
            القضية 1 · سرقة الجوهرة الملكية
          </button>
          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              onChangeSelectedCase('case02');
            }}
            className={`py-2.5 px-4 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer ${
              selectedCase === 'case02'
                ? 'bg-cyan-400 text-[#071121] shadow-md'
                : 'text-white/75 hover:text-white'
            }`}
          >
            القضية 2 · لغز الخزنة المغلقة
          </button>
        </div>

        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Red Detectives Card */}
          <motion.section
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-4 rounded-3xl bg-gradient-to-b from-[#4C0D1E]/90 to-[#1A0D18]/95 border-2 border-[#E11D48]/70 p-5 flex flex-col justify-between gap-4 shadow-[0_20px_50px_rgba(225,29,72,0.25)]"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[#FDA4AF] font-extrabold text-xs tracking-wide">
                <Shield className="w-4 h-4 text-[#E11D48]" />
                <span>RED DETECTIVES · الفريق الأحمر</span>
              </div>
            </div>

            <div className="w-full flex justify-center">
              <DetectiveImage
                src={GAME_ASSETS.redTeam}
                alt={settings.redTeamName}
                className="h-36 md:h-40 w-auto drop-shadow-[0_12px_24px_rgba(225,29,72,0.4)]"
              />
            </div>

            <div className="w-full space-y-2">
              <label htmlFor="red-team-name" className="block text-xs font-bold text-white/85">
                اسم الفريق الأحمر
              </label>
              <input
                id="red-team-name"
                type="text"
                value={settings.redTeamName}
                onChange={(e) => onUpdateSettings({ ...settings, redTeamName: e.target.value })}
                maxLength={32}
                placeholder="فريق المحققين الأحمر"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#10172A]/85 border border-[#E11D48]/60 focus:border-[#F5C451] focus:outline-none text-white font-bold text-center text-base"
              />
            </div>

            {/* Optional 4 Team Member Roles */}
            <div className="space-y-2 border-t border-white/10 pt-3">
              <div className="flex items-center gap-1.5 text-xs font-black text-[#FDA4AF]">
                <Users className="w-3.5 h-3.5" />
                <span>أعضاء الفريق والأدوار (اختياري)</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {ROLE_KEYS.map((key) => (
                  <input
                    key={key}
                    type="text"
                    value={settings.redMembers[key]}
                    onChange={(e) => updateMember('red', key, e.target.value)}
                    placeholder={settings.roleTitles[key]}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#0B1020]/85 border border-white/15 focus:border-[#F5C451] focus:outline-none text-xs text-white placeholder:text-white/45"
                  />
                ))}
              </div>
            </div>
          </motion.section>

          {/* Center VS & Unified Rules Config */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.08 }}
            className="lg:col-span-4 game-panel rounded-3xl p-5 flex flex-col justify-between text-center gap-3.5"
          >
            <div className="space-y-1">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-[#673AB7]/40 border border-[#F5C451]/50 flex items-center justify-center">
                <Swords className="w-6 h-6 text-[#F5C451]" />
              </div>
              <h3 className="text-base font-black text-white">
                {selectedCase === 'case01'
                  ? settings.missionTitle
                  : 'القضية 2: لغز الخزنة المغلقة واختفاء المؤسس'}
              </h3>
            </div>

            {/* Category Selector */}
            <div className="w-full space-y-1.5 border-t border-white/10 pt-2.5 text-right">
              <label
                htmlFor="match-category-select"
                className="flex items-center justify-between text-xs font-bold text-white/85"
              >
                <span className="flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-[#F5C451]" />
                  <span>تصنيف الأسئلة</span>
                </span>
                {isBankLoading && <Loader2 className="w-3.5 h-3.5 animate-spin text-[#F5C451]" />}
              </label>
              <select
                id="match-category-select"
                value={settings.selectedCategory || ALL_CATEGORIES_KEY}
                onChange={(e) => {
                  sfx.playClick();
                  onUpdateSettings({ ...settings, selectedCategory: e.target.value });
                }}
                className="w-full px-3 py-2 rounded-xl bg-[#10172A] border border-[#F5C451]/45 focus:border-[#F5C451] focus:outline-none text-white text-xs sm:text-sm font-bold cursor-pointer"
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

            {/* Question Count (Case 01 round or base challenge pool) */}
            <div className="w-full space-y-2 border-t border-white/10 pt-2.5">
              <div className="flex items-center justify-between text-xs font-bold text-white/90">
                <span>
                  {selectedCase === 'case01' ? 'عدد أسئلة الجولة:' : 'الحد الأقصى للأسئلة:'}
                </span>
                <span className="text-[#F5C451] tabular-nums">{effectiveQuestionCount} سؤال</span>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-1.5">
                {countOptions.map((count) => {
                  const active = effectiveQuestionCount === count;
                  return (
                    <button
                      key={count}
                      type="button"
                      onClick={() => {
                        sfx.playClick();
                        onUpdateSettings({ ...settings, questionCount: count });
                      }}
                      className={`min-w-[38px] px-2.5 py-1 rounded-xl font-black text-xs tabular-nums transition-all cursor-pointer ${
                        active
                          ? 'bg-[#F5C451] text-[#10172A] shadow'
                          : 'bg-[#10172A] text-white/80 border border-white/15 hover:border-[#F5C451]/60'
                      }`}
                    >
                      {count}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Question Order + Turn Mode */}
            <div className="grid grid-cols-2 gap-2 border-t border-white/10 pt-2.5 text-right">
              <div className="space-y-1">
                <span className="block text-[11px] font-bold text-white/75">ترتيب الأسئلة</span>
                <div className="grid grid-cols-2 gap-1 bg-[#10172A] p-1 rounded-xl border border-white/10">
                  <button
                    type="button"
                    onClick={() => {
                      sfx.playClick();
                      onUpdateSettings({ ...settings, questionOrderMode: 'random' });
                    }}
                    className={`py-1.5 rounded-lg text-[11px] font-black cursor-pointer ${
                      settings.questionOrderMode === 'random'
                        ? 'bg-[#F5C451] text-[#10172A]'
                        : 'text-white/75'
                    }`}
                  >
                    عشوائي
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sfx.playClick();
                      onUpdateSettings({ ...settings, questionOrderMode: 'sequential' });
                    }}
                    className={`py-1.5 rounded-lg text-[11px] font-black cursor-pointer ${
                      settings.questionOrderMode === 'sequential'
                        ? 'bg-[#F5C451] text-[#10172A]'
                        : 'text-white/75'
                    }`}
                  >
                    بالترتيب
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <span className="block text-[11px] font-bold text-white/75">تبديل الدور</span>
                <div className="grid grid-cols-2 gap-1 bg-[#10172A] p-1 rounded-xl border border-white/10">
                  <button
                    type="button"
                    onClick={() => {
                      sfx.playClick();
                      onUpdateSettings({ ...settings, turnSwitchMode: 'auto' });
                    }}
                    className={`py-1.5 rounded-lg text-[11px] font-black cursor-pointer ${
                      settings.turnSwitchMode === 'auto'
                        ? 'bg-cyan-400 text-[#071121]'
                        : 'text-white/75'
                    }`}
                  >
                    تلقائي
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sfx.playClick();
                      onUpdateSettings({ ...settings, turnSwitchMode: 'manual' });
                    }}
                    className={`py-1.5 rounded-lg text-[11px] font-black cursor-pointer ${
                      settings.turnSwitchMode === 'manual'
                        ? 'bg-cyan-400 text-[#071121]'
                        : 'text-white/75'
                    }`}
                  >
                    يدوي
                  </button>
                </div>
              </div>
            </div>

            {/* Unified Scoring Config */}
            <div className="grid grid-cols-3 gap-2 border-t border-white/10 pt-2.5 text-center">
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-white/75">نقاط السؤال</label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={settings.questionPoints}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      questionPoints: Math.max(1, Number(e.target.value) || 1),
                    })
                  }
                  className="w-full px-2 py-1.5 rounded-lg bg-[#10172A] border border-white/15 text-center text-xs font-black text-[#F5C451] tabular-nums"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-white/75">مكافأة الدليل</label>
                <input
                  type="number"
                  min={0}
                  max={20}
                  value={settings.evidenceUnlockBonus}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      evidenceUnlockBonus: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="w-full px-2 py-1.5 rounded-lg bg-[#10172A] border border-white/15 text-center text-xs font-black text-cyan-300 tabular-nums"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-white/75">مكافأة الحل</label>
                <input
                  type="number"
                  min={5}
                  max={50}
                  value={settings.trueAnswerBonus}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      trueAnswerBonus: Math.max(0, Number(e.target.value) || 20),
                    })
                  }
                  className="w-full px-2 py-1.5 rounded-lg bg-[#10172A] border border-white/15 text-center text-xs font-black text-emerald-300 tabular-nums"
                />
              </div>
            </div>

            {/* Tie-Breaker + Session Tracking */}
            <div className="space-y-2 border-t border-white/10 pt-2.5 text-right">
              <div className="flex items-center justify-between gap-2">
                <label className="text-[11px] font-bold text-white/75 shrink-0">كسر التعادل:</label>
                <select
                  value={settings.tieBreakerRule}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      tieBreakerRule: e.target.value as TieBreakerRule,
                    })
                  }
                  className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#10172A] border border-white/15 text-[11px] font-bold text-white cursor-pointer"
                >
                  <option value="highest_question_score">الأعلى في نقاط الأسئلة</option>
                  <option value="correct_culprit_first">صاحب الاتهام/الحل الصحيح</option>
                  <option value="shared_victory">إعلان تعادل وفوز مشترك</option>
                </select>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-white/65 tabular-nums">
                <span>المستخدم في الجلسة: {sessionUsedCount} / {totalBankCount}</span>
                {sessionUsedCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      sfx.playClick();
                      onResetSessionUsed();
                    }}
                    className="inline-flex items-center gap-1 text-[#F5C451] hover:underline cursor-pointer font-bold"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>تصفير سجل الجلسة</span>
                  </button>
                )}
              </div>
            </div>

            <button
              type="button"
              disabled={availableQuestionCount === 0 && selectedCase === 'case01'}
              onClick={() => {
                sfx.playTransition();
                onStartMission();
              }}
              className="game-btn-gold w-full flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-2xl text-base sm:text-lg font-black cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>
                {selectedCase === 'case01'
                  ? 'START CASE 01 · بدء القضية الأولى'
                  : 'START CASE 02 · بدء القضية الثانية'}
              </span>
            </button>
          </motion.section>

          {/* Blue Detectives Card */}
          <motion.section
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-4 rounded-3xl bg-gradient-to-b from-[#0E2B5C]/90 to-[#0C162C]/95 border-2 border-[#2563EB]/70 p-5 flex flex-col justify-between gap-4 shadow-[0_20px_50px_rgba(37,99,235,0.25)]"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[#93C5FD] font-extrabold text-xs tracking-wide">
                <Shield className="w-4 h-4 text-[#2563EB]" />
                <span>BLUE DETECTIVES · الفريق الأزرق</span>
              </div>
            </div>

            <div className="w-full flex justify-center">
              <DetectiveImage
                src={GAME_ASSETS.blueTeam}
                alt={settings.blueTeamName}
                className="h-36 md:h-40 w-auto drop-shadow-[0_12px_24px_rgba(37,99,235,0.4)]"
              />
            </div>

            <div className="w-full space-y-2">
              <label htmlFor="blue-team-name" className="block text-xs font-bold text-white/85">
                اسم الفريق الأزرق
              </label>
              <input
                id="blue-team-name"
                type="text"
                value={settings.blueTeamName}
                onChange={(e) => onUpdateSettings({ ...settings, blueTeamName: e.target.value })}
                maxLength={32}
                placeholder="فريق المحققين الأزرق"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#10172A]/85 border border-[#2563EB]/60 focus:border-[#F5C451] focus:outline-none text-white font-bold text-center text-base"
              />
            </div>

            {/* Optional 4 Team Member Roles */}
            <div className="space-y-2 border-t border-white/10 pt-3">
              <div className="flex items-center gap-1.5 text-xs font-black text-[#93C5FD]">
                <Users className="w-3.5 h-3.5" />
                <span>أعضاء الفريق والأدوار (اختياري)</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {ROLE_KEYS.map((key) => (
                  <input
                    key={key}
                    type="text"
                    value={settings.blueMembers[key]}
                    onChange={(e) => updateMember('blue', key, e.target.value)}
                    placeholder={settings.roleTitles[key]}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#0B1020]/85 border border-white/15 focus:border-[#F5C451] focus:outline-none text-xs text-white placeholder:text-white/45"
                  />
                ))}
              </div>
            </div>
          </motion.section>
        </div>
      </main>
    </div>
  );
};
