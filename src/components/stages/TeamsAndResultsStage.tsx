import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Crown,
  Printer,
  RotateCcw,
  Shield,
  Sparkles,
  Trash2,
  Trophy,
  Users,
} from 'lucide-react';
import { GAME_ASSETS } from '../../constants/assets';
import { DEFAULT_LIFELINES, DEFAULT_ROLE_TITLES } from '../../data/defaultQuestions';
import {
  GameSettings,
  MatchHistoryRecord,
  TeamMemberRoles,
  TeamRoleKey,
  TeamScoreBreakdown,
} from '../../types/game';
import { sumTeamBreakdown } from '../../utils/questionBank';
import { sfx } from '../../utils/sfx';
import { DetectiveImage } from '../DetectiveImage';

interface TeamsAndResultsStageProps {
  settings: GameSettings;
  currentCase01RedScore: number;
  currentCase01BlueScore: number;
  currentCase01RedBreakdown: TeamScoreBreakdown;
  currentCase01BlueBreakdown: TeamScoreBreakdown;
  matchHistory: MatchHistoryRecord[];
  onUpdateSettings: (next: GameSettings) => void;
  onDeleteHistoryItem: (id: string) => void;
  onClearHistory: () => void;
  onBack: () => void;
}

const ROLE_KEYS: TeamRoleKey[] = ['leader', 'detective', 'analyst', 'spokesperson'];

export const TeamsAndResultsStage: React.FC<TeamsAndResultsStageProps> = ({
  settings,
  currentCase01RedScore,
  currentCase01BlueScore,
  currentCase01RedBreakdown,
  currentCase01BlueBreakdown,
  matchHistory,
  onUpdateSettings,
  onDeleteHistoryItem,
  onClearHistory,
  onBack,
}) => {
  const [activeTab, setActiveTab] = useState<'teams' | 'lifelines' | 'results'>('teams');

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

  const updateRoleTitle = (key: TeamRoleKey, value: string) => {
    onUpdateSettings({
      ...settings,
      roleTitles: {
        ...settings.roleTitles,
        [key]: value,
      },
    });
  };

  const case01RedLiveTotal = Math.max(
    currentCase01RedScore,
    sumTeamBreakdown(currentCase01RedBreakdown)
  );
  const case01BlueLiveTotal = Math.max(
    currentCase01BlueScore,
    sumTeamBreakdown(currentCase01BlueBreakdown)
  );

  return (
    <div className="relative w-full min-h-screen detective-room-bg flex flex-col overflow-x-hidden">
      <div className="absolute inset-0 detective-grid-overlay pointer-events-none" />

      {/* Header */}
      <header className="relative z-20 px-6 md:px-10 py-4 border-b border-white/10 bg-[#0B1020]/90 backdrop-blur-md flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              onBack();
            }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-sm font-bold text-white cursor-pointer"
          >
            <ArrowRight className="w-4 h-4 text-[#F5C451]" />
            <span>العودة للقائمة</span>
          </button>
          <div>
            <h1 className="text-xl md:text-2xl font-black text-[#F5C451]">
              إدارة الفرق والأدوار والنتائج
            </h1>
            <p className="text-xs md:text-sm text-white/70">
              أسماء الفرق، أدوار الطلاب، وسائل المساعدة التكتيكية، وسجل نتائج المسابقات
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 bg-[#10172A] p-1 rounded-2xl border border-white/15">
          {[
            { id: 'teams', label: 'الفرق والأدوار الأربعة', icon: Users },
            { id: 'lifelines', label: 'وسائل المساعدة التكتيكية', icon: Sparkles },
            { id: 'results', label: `سجل النتائج (${matchHistory.length})`, icon: Trophy },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  sfx.playClick();
                  setActiveTab(tab.id as 'teams' | 'lifelines' | 'results');
                }}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-black flex items-center gap-1.5 cursor-pointer transition-colors ${
                  active ? 'bg-[#F5C451] text-[#10172A]' : 'text-white/80 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 md:px-8 py-6 space-y-6">
        {/* TAB 1: TEAMS & CUSTOM ROLE TITLES */}
        {activeTab === 'teams' && (
          <div className="space-y-6">
            {/* Customizable 4 Role Titles */}
            <section className="game-panel rounded-3xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                <div>
                  <h2 className="text-lg font-black text-[#F5C451]">
                    تخصيص مسميات الأدوار الأربعة داخل كل فريق
                  </h2>
                  <p className="text-xs text-white/70">
                    تُطبق هذه المسميات تلقائيًا على القضية الأولى والقضية الثانية وشاشة تجهيز المباراة
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    sfx.playClick();
                    onUpdateSettings({
                      ...settings,
                      roleTitles: { ...DEFAULT_ROLE_TITLES },
                    });
                  }}
                  className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#F5C451]" />
                  <span>استعادة المسميات الافتراضية</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {ROLE_KEYS.map((key, idx) => (
                  <div key={key} className="space-y-1">
                    <label className="block text-xs font-bold text-white/75">
                      مسمى الدور #{idx + 1}
                    </label>
                    <input
                      type="text"
                      value={settings.roleTitles[key]}
                      onChange={(e) => updateRoleTitle(key, e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1020] border border-white/15 focus:border-[#F5C451] focus:outline-none text-sm font-black text-white"
                    />
                  </div>
                ))}
              </div>
            </section>

            {/* Red & Blue Team Member Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Red Team */}
              <section className="rounded-3xl bg-gradient-to-b from-[#4C0D1E]/85 to-[#1A0D18]/95 border-2 border-[#E11D48]/65 p-5 md:p-6 space-y-4">
                <div className="flex items-center gap-4 border-b border-white/10 pb-4">
                  <DetectiveImage
                    src={GAME_ASSETS.redTeam}
                    alt={settings.redTeamName}
                    className="h-20 w-auto shrink-0"
                  />
                  <div className="flex-1 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#FDA4AF]">
                      <Shield className="w-3.5 h-3.5" />
                      <span>RED DETECTIVES</span>
                    </div>
                    <input
                      type="text"
                      value={settings.redTeamName}
                      onChange={(e) =>
                        onUpdateSettings({ ...settings, redTeamName: e.target.value })
                      }
                      className="w-full px-3.5 py-2 rounded-xl bg-[#0B1020]/85 border border-[#E11D48]/60 focus:border-[#F5C451] focus:outline-none text-white font-black text-base"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {ROLE_KEYS.map((key) => (
                    <div key={key} className="space-y-1">
                      <label className="block text-xs font-black text-[#FDA4AF]">
                        {settings.roleTitles[key] || DEFAULT_ROLE_TITLES[key]}
                      </label>
                      <input
                        type="text"
                        value={settings.redMembers[key]}
                        onChange={(e) => updateMember('red', key, e.target.value)}
                        placeholder="اسم الطالب (اختياري)..."
                        className="w-full px-3 py-2 rounded-xl bg-[#0B1020]/85 border border-white/15 focus:border-[#F5C451] focus:outline-none text-sm text-white"
                      />
                    </div>
                  ))}
                </div>
              </section>

              {/* Blue Team */}
              <section className="rounded-3xl bg-gradient-to-b from-[#0E2B5C]/85 to-[#0C162C]/95 border-2 border-[#2563EB]/65 p-5 md:p-6 space-y-4">
                <div className="flex items-center gap-4 border-b border-white/10 pb-4">
                  <DetectiveImage
                    src={GAME_ASSETS.blueTeam}
                    alt={settings.blueTeamName}
                    className="h-20 w-auto shrink-0"
                  />
                  <div className="flex-1 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#93C5FD]">
                      <Shield className="w-3.5 h-3.5" />
                      <span>BLUE DETECTIVES</span>
                    </div>
                    <input
                      type="text"
                      value={settings.blueTeamName}
                      onChange={(e) =>
                        onUpdateSettings({ ...settings, blueTeamName: e.target.value })
                      }
                      className="w-full px-3.5 py-2 rounded-xl bg-[#0B1020]/85 border border-[#2563EB]/60 focus:border-[#F5C451] focus:outline-none text-white font-black text-base"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {ROLE_KEYS.map((key) => (
                    <div key={key} className="space-y-1">
                      <label className="block text-xs font-black text-[#93C5FD]">
                        {settings.roleTitles[key] || DEFAULT_ROLE_TITLES[key]}
                      </label>
                      <input
                        type="text"
                        value={settings.blueMembers[key]}
                        onChange={(e) => updateMember('blue', key, e.target.value)}
                        placeholder="اسم الطالب (اختياري)..."
                        className="w-full px-3 py-2 rounded-xl bg-[#0B1020]/85 border border-white/15 focus:border-[#F5C451] focus:outline-none text-sm text-white"
                      />
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        )}

        {/* TAB 2: CUSTOMIZABLE LIFELINES */}
        {activeTab === 'lifelines' && (
          <section className="game-panel rounded-3xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <h2 className="text-xl font-black text-[#F5C451]">
                  إدارة وتخصيص وسائل المساعدة التكتيكية
                </h2>
                <p className="text-xs sm:text-sm text-white/75 mt-1">
                  يمكن للمعلم تفعيل أو تعطيل بطاقات المساعدة أو إعادة تسميتها بما يناسب طلابه
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    sfx.playClick();
                    onUpdateSettings({
                      ...settings,
                      enableLifelines: !settings.enableLifelines,
                    });
                  }}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-black cursor-pointer ${
                    settings.enableLifelines
                      ? 'bg-emerald-600 text-white'
                      : 'bg-white/10 text-white/75'
                  }`}
                >
                  {settings.enableLifelines ? 'وسائل المساعدة: مفعّلة' : 'وسائل المساعدة: معطّلة'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sfx.playClick();
                    onUpdateSettings({
                      ...settings,
                      lifelines: DEFAULT_LIFELINES.map((item) => ({ ...item })),
                    });
                  }}
                  className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#F5C451]" />
                  <span>الافتراضي</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {settings.lifelines.map((ll, idx) => (
                <div
                  key={ll.id}
                  className={`rounded-2xl p-4 border space-y-3 ${
                    ll.enabled
                      ? 'bg-[#0B1020]/90 border-[#F5C451]/45'
                      : 'bg-[#0B1020]/45 border-white/10 opacity-65'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-[#F5C451]">بطاقة #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playClick();
                        const next = settings.lifelines.map((item) =>
                          item.id === ll.id ? { ...item, enabled: !item.enabled } : item
                        );
                        onUpdateSettings({ ...settings, lifelines: next });
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-black cursor-pointer flex items-center gap-1 ${
                        ll.enabled
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                          : 'bg-white/10 text-slate-300'
                      }`}
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      <span>{ll.enabled ? 'مفعّلة' : 'معطّلة'}</span>
                    </button>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-white/70">اسم البطاقة</label>
                    <input
                      type="text"
                      value={ll.titleAr}
                      onChange={(e) => {
                        const next = settings.lifelines.map((item) =>
                          item.id === ll.id ? { ...item, titleAr: e.target.value } : item
                        );
                        onUpdateSettings({ ...settings, lifelines: next });
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-[#10172A] border border-white/15 text-sm font-black text-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-white/70">وصف التأثير</label>
                    <textarea
                      rows={3}
                      value={ll.effectAr}
                      onChange={(e) => {
                        const next = settings.lifelines.map((item) =>
                          item.id === ll.id ? { ...item, effectAr: e.target.value } : item
                        );
                        onUpdateSettings({ ...settings, lifelines: next });
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-[#10172A] border border-white/15 text-xs text-white/90 leading-relaxed"
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAB 3: LIVE SCORE SNAPSHOT & SAVED MATCH HISTORY */}
        {activeTab === 'results' && (
          <div className="space-y-6">
            {/* Live Match Snapshot */}
            <section className="game-panel rounded-3xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-[#F5C451] font-black text-lg">
                  <Crown className="w-5 h-5" />
                  <span>نتيجة الجلسة النشطة حاليًا ({settings.missionTitle})</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    sfx.playClick();
                    window.print();
                  }}
                  className="px-4 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-200 text-xs font-black flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>طباعة ملخص النتائج</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  {
                    team: settings.redTeamName,
                    total: case01RedLiveTotal,
                    breakdown: currentCase01RedBreakdown,
                    border: 'border-rose-500/45 bg-rose-950/20',
                    accent: 'text-[#FDA4AF]',
                  },
                  {
                    team: settings.blueTeamName,
                    total: case01BlueLiveTotal,
                    breakdown: currentCase01BlueBreakdown,
                    border: 'border-blue-500/45 bg-blue-950/20',
                    accent: 'text-[#93C5FD]',
                  },
                ].map((entry, idx) => (
                  <div key={idx} className={`rounded-2xl border p-4 space-y-2 ${entry.border}`}>
                    <div className="flex items-center justify-between">
                      <span className={`text-base font-black ${entry.accent}`}>{entry.team}</span>
                      <span className="text-3xl font-black text-[#F5C451] tabular-nums">
                        {entry.total}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] text-white/80 tabular-nums pt-1">
                      <span>الأسئلة: {entry.breakdown.questionPoints}</span>
                      <span>الأدلة: {entry.breakdown.evidenceBonus}</span>
                      <span>التحليل: {entry.breakdown.analysisPoints}</span>
                      <span>الاتهام/الحل: {entry.breakdown.trueAnswerBonus}</span>
                      <span>تعديل المعلم: {entry.breakdown.manualPoints}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Saved Match History */}
            <section className="game-panel rounded-3xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                <div className="flex items-center gap-2 text-white font-black text-lg">
                  <Award className="w-5 h-5 text-[#F5C451]" />
                  <span>سجل المسابقات المكتملة ({matchHistory.length})</span>
                </div>
                {matchHistory.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      sfx.playClick();
                      onClearHistory();
                    }}
                    className="px-3.5 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/30 border border-rose-400/40 text-rose-200 text-xs font-black flex items-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>مسح السجل</span>
                  </button>
                )}
              </div>

              {matchHistory.length === 0 ? (
                <div className="rounded-2xl bg-[#0B1020]/70 border border-dashed border-white/15 p-8 text-center text-sm text-white/60">
                  لا توجد مسابقات مكتملة مسجلة بعد. عند انتهاء أي قضية سيتم حفظ النتيجة المفصلة وتقييم الشارات هنا تلقائيًا في IndexedDB.
                </div>
              ) : (
                <div className="space-y-3">
                  {matchHistory.map((item) => {
                    const winnerLabel =
                      item.winner === 'draw'
                        ? 'تعادل بطولي'
                        : item.winner === 'red'
                          ? `الفائز: ${item.redTeamName}`
                          : `الفائز: ${item.blueTeamName}`;
                    return (
                      <div
                        key={item.id}
                        className="rounded-2xl bg-[#0B1020]/85 border border-white/12 p-4 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <div className="text-xs font-black text-cyan-300">
                              {item.caseId === 'case01' ? 'القضية الأولى' : 'القضية الثانية'} ·{' '}
                              {new Date(item.playedAt).toLocaleString('ar-EG')}
                            </div>
                            <h3 className="text-base font-black text-white">{item.caseTitle}</h3>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="px-3 py-1 rounded-xl bg-[#F5C451]/15 border border-[#F5C451]/45 text-xs font-black text-[#F5C451]">
                              {winnerLabel}
                            </span>
                            <button
                              type="button"
                              onClick={() => onDeleteHistoryItem(item.id)}
                              className="p-2 rounded-lg bg-white/5 hover:bg-rose-500/25 text-white/60 hover:text-rose-200 cursor-pointer"
                              aria-label="حذف النتيجة"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                          <div className="rounded-xl bg-rose-950/25 border border-rose-500/30 p-3 space-y-1.5">
                            <div className="flex items-center justify-between font-black">
                              <span className="text-rose-200">{item.redTeamName}</span>
                              <span className="text-lg text-white tabular-nums">{item.redTotal}</span>
                            </div>
                            {item.badges.red.length > 0 && (
                              <div className="flex flex-wrap gap-1">
                                {item.badges.red.map((b, i) => (
                                  <span
                                    key={i}
                                    className="px-2 py-0.5 rounded-md bg-[#F5C451]/15 text-[#F5C451] font-bold text-[10px]"
                                  >
                                    {b}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>

                          <div className="rounded-xl bg-blue-950/25 border border-blue-500/30 p-3 space-y-1.5">
                            <div className="flex items-center justify-between font-black">
                              <span className="text-blue-200">{item.blueTeamName}</span>
                              <span className="text-lg text-white tabular-nums">{item.blueTotal}</span>
                            </div>
                            {item.badges.blue.length > 0 && (
                              <div className="flex flex-wrap gap-1">
                                {item.badges.blue.map((b, i) => (
                                  <span
                                    key={i}
                                    className="px-2 py-0.5 rounded-md bg-[#F5C451]/15 text-[#F5C451] font-bold text-[10px]"
                                  >
                                    {b}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
};
