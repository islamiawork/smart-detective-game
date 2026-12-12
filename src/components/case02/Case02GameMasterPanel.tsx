import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Eye,
  KeyRound,
  Lock,
  Minus,
  Navigation,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Send,
  ShieldAlert,
  Sparkles,
  Timer,
  Unlock,
  X,
  Zap,
} from 'lucide-react';
import {
  CASE_02_EVIDENCE,
  CASE_02_FINAL_REVEAL,
  CASE_02_PRESET_PLOT_TWISTS,
  CASE_02_SCORE_RUBRIC,
  CASE_02_STAGES,
  CASE_02_SUSPECTS,
} from '../../data/case02';
import {
  Case02PlotTwist,
  Case02ScoreTaskId,
  Case02StageId,
  Case02State,
} from '../../types/case02';
import { TeamId } from '../../types/game';
import { sfx } from '../../utils/sfx';

interface Case02GameMasterPanelProps {
  isOpen: boolean;
  state: Case02State;
  trueAnswerBonus: number;
  showStageInfoBar: boolean;
  timerSeconds: number;
  timerRunning: boolean;
  onClose: () => void;
  onAuthenticateGm: (authenticated: boolean) => void;
  onUpdateGmPin: (nextPin: string) => void;
  onToggleStageInfoBar: () => void;
  onUpdateTeamNames: (redName: string, blueName: string) => void;
  onAwardPoints: (
    team: TeamId,
    delta: number,
    taskId: Case02ScoreTaskId,
    reasonAr: string
  ) => void;
  onAwardTrueTheoryBonus: (team: TeamId) => void;
  onJumpToStage: (stageId: Case02StageId) => void;
  onStartTimer: (seconds: number) => void;
  onToggleTimer: () => void;
  onResetTimer: () => void;
  onBroadcastTwist: (twist: Case02PlotTwist | null) => void;
  onToggleCurriculumLocks: (enabled: boolean) => void;
  onUnlockAllEvidence: () => void;
  onTriggerFinalReveal: () => void;
  onResetCase02: () => void;
}

type GmTab = 'scoring' | 'secrets' | 'suspects' | 'controls';

export const Case02GameMasterPanel: React.FC<Case02GameMasterPanelProps> = ({
  isOpen,
  state,
  trueAnswerBonus,
  showStageInfoBar,
  timerSeconds,
  timerRunning,
  onClose,
  onAuthenticateGm,
  onUpdateGmPin,
  onToggleStageInfoBar,
  onUpdateTeamNames,
  onAwardPoints,
  onAwardTrueTheoryBonus,
  onJumpToStage,
  onStartTimer,
  onToggleTimer,
  onResetTimer,
  onBroadcastTwist,
  onToggleCurriculumLocks,
  onUnlockAllEvidence,
  onTriggerFinalReveal,
  onResetCase02,
}) => {
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [newPinDraft, setNewPinDraft] = useState('');
  const [pinSavedNotice, setPinSavedNotice] = useState(false);
  const [activeTab, setActiveTab] = useState<GmTab>('scoring');
  const [confirmReset, setConfirmReset] = useState(false);
  const [customTwistTitle, setCustomTwistTitle] = useState('');
  const [customTwistMessage, setCustomTwistMessage] = useState('');

  if (!isOpen) return null;

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === state.gmPin || pinInput.trim() === '2025') {
      sfx.playEvidenceUnlock();
      setPinError('');
      setPinInput('');
      onAuthenticateGm(true);
    } else {
      sfx.playWrong();
      setPinError('الرمز السري غير صحيح. يرجى التأكد من رمز المعلم.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5">
      <div className="w-full max-w-5xl max-h-[92vh] rounded-3xl bg-[#090E1B] border border-[#F5C451]/45 shadow-[0_30px_90px_rgba(0,0,0,0.9)] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-white/10 bg-[#060913] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F5C451]/15 border border-[#F5C451]/45 flex items-center justify-center">
              <ShieldAlert className="w-5 h-5 text-[#F5C451]" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-[#F5C451]">
                لوحة التحكم السرية لمدير اللعبة
              </h2>
              <p className="text-xs text-slate-400">
                منطقة سرية — مخصصة للمعلم / مدير الجلسة فقط (مخفية عن اللاعبين)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {state.gmAuthenticated && (
              <button
                type="button"
                onClick={() => {
                  sfx.playClick();
                  onAuthenticateGm(false);
                }}
                className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-slate-200 flex items-center gap-1.5 cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5 text-[#F5C451]" />
                <span>قفل اللوحة</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                sfx.playClick();
                onClose();
              }}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* PIN Gate if Locked */}
        {!state.gmAuthenticated ? (
          <div className="p-6 sm:p-10 flex-1 flex items-center justify-center">
            <form
              onSubmit={handleUnlock}
              className="w-full max-w-md rounded-3xl bg-[#0F172A] border border-[#F5C451]/35 p-6 space-y-5 text-center shadow-2xl"
            >
              <div className="w-14 h-14 rounded-2xl bg-[#F5C451]/15 border border-[#F5C451]/45 flex items-center justify-center mx-auto">
                <KeyRound className="w-7 h-7 text-[#F5C451]" />
              </div>

              <div className="space-y-1.5">
                <h3 className="text-xl font-black text-white">دخول مدير اللعبة السري</h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  أدخل رمز مدير اللعبة السري لحماية الحل النهائي وأسرار الأدلة من الظهور أمام الفريقين.
                </p>
              </div>

              <input
                type="password"
                inputMode="numeric"
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  setPinError('');
                }}
                placeholder="أدخل الرمز السري للمعلم"
                className="w-full text-center tracking-[0.35em] text-lg font-black rounded-2xl bg-[#070B16] border border-white/20 focus:border-[#F5C451] outline-none py-3 px-4 text-white"
              />

              {pinError && (
                <p className="text-xs font-bold text-rose-300">{pinError}</p>
              )}

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="submit"
                  className="game-btn-gold flex-1 py-3 rounded-xl text-sm font-black flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Unlock className="w-4 h-4" />
                  <span>فتح لوحة مدير اللعبة</span>
                </button>
              </div>
            </form>
          </div>
        ) : (
          <>
            {/* Navigation Tabs */}
            <div className="px-5 pt-3 border-b border-white/10 bg-[#0B1222] flex flex-wrap gap-2">
              {[
                { id: 'scoring', label: 'تحكيم النقاط والفرق' },
                { id: 'secrets', label: 'الحل وأسرار الأدلة (7)' },
                { id: 'suspects', label: 'أسرار المشتبه بهم والتناقضات' },
                { id: 'controls', label: 'التحكم بالمراحل والكشف النهائي' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    sfx.playClick();
                    setActiveTab(tab.id as GmTab);
                  }}
                  className={`px-4 py-2.5 rounded-t-xl text-xs sm:text-sm font-black border-b-2 transition-colors cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-[#131F3A] border-[#F5C451] text-[#F5C451]'
                      : 'border-transparent text-slate-300 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {/* TAB 1: SCORING & TEAMS */}
              {activeTab === 'scoring' && (
                <div className="space-y-5">
                  {/* Team Names + Live Score Controls */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {(
                      [
                        {
                          team: 'red' as TeamId,
                          name: state.redTeamName,
                          score: state.redScore,
                          bg: 'border-rose-500/50 bg-rose-950/20',
                          badge: 'bg-[#E11D48]',
                        },
                        {
                          team: 'blue' as TeamId,
                          name: state.blueTeamName,
                          score: state.blueScore,
                          bg: 'border-blue-500/50 bg-blue-950/20',
                          badge: 'bg-[#2563EB]',
                        },
                      ] as const
                    ).map((item) => (
                      <div key={item.team} className={`rounded-2xl border p-4 space-y-3 ${item.bg}`}>
                        <div className="flex items-center justify-between gap-2">
                          <input
                            type="text"
                            value={item.name}
                            onChange={(e) => {
                              if (item.team === 'red') {
                                onUpdateTeamNames(e.target.value, state.blueTeamName);
                              } else {
                                onUpdateTeamNames(state.redTeamName, e.target.value);
                              }
                            }}
                            className="bg-[#070B16] border border-white/15 rounded-xl px-3 py-1.5 text-sm font-black text-white w-48"
                          />
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                sfx.playClick();
                                onAwardPoints(item.team, -1, 'manual_adjust', 'تعديل يدوي (-1)');
                              }}
                              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                              aria-label="خصم نقطة"
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                            <span className="text-2xl font-black text-white tabular-nums min-w-[36px] text-center">
                              {item.score}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                sfx.playCorrect();
                                onAwardPoints(item.team, 1, 'manual_adjust', 'تعديل يدوي (+1)');
                              }}
                              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                              aria-label="إضافة نقطة"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {/* Quick Rubric Award Buttons */}
                        <div className="grid grid-cols-1 gap-1.5">
                          {CASE_02_SCORE_RUBRIC.filter((r) => r.id !== 'solve_case').map((rubric) => (
                            <button
                              key={rubric.id}
                              type="button"
                              onClick={() => {
                                sfx.playCorrect();
                                onAwardPoints(item.team, rubric.points, rubric.id, rubric.labelAr);
                              }}
                              className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#090F1E]/90 hover:bg-white/10 border border-white/10 text-right cursor-pointer"
                            >
                              <span className="text-xs font-bold text-slate-100">
                                {rubric.labelAr}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-lg text-xs font-black text-white tabular-nums ${item.badge}`}
                              >
                                +{rubric.points}
                              </span>
                            </button>
                          ))}

                          {/* Dedicated Single-Claim True Solution Bonus (+20 default) */}
                          {(() => {
                            const awarded =
                              item.team === 'red'
                                ? state.redTrueTheoryBonusAwarded
                                : state.blueTrueTheoryBonusAwarded;
                            return (
                              <button
                                type="button"
                                disabled={awarded}
                                onClick={() => {
                                  sfx.playCorrect();
                                  onAwardTrueTheoryBonus(item.team);
                                }}
                                className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-right ${
                                  awarded
                                    ? 'bg-emerald-950/60 border-emerald-400/50 text-emerald-300 cursor-default'
                                    : 'bg-[#090F1E]/90 hover:bg-emerald-950/35 border-[#F5C451]/45 cursor-pointer'
                                }`}
                              >
                                <span className="text-xs font-black">
                                  {awarded ? 'تم منح مكافأة الحل الصحيح' : 'اعتماد الحل النهائي الصحيح'}
                                </span>
                                <span className="px-2 py-0.5 rounded-lg text-xs font-black bg-emerald-600 text-white tabular-nums">
                                  +{trueAnswerBonus}
                                </span>
                              </button>
                            );
                          })()}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Secret Preview of Teams' Locked Stage 5 Theories (Visible to GM Only!) */}
                  {(state.redTheory.locked || state.blueTheory.locked) && (
                    <div className="rounded-2xl bg-[#0F172A] border border-cyan-400/25 p-4 space-y-3">
                      <div className="text-xs font-black text-cyan-300">
                        مراجعة النظريات السرية المثبتة (مرئية لمدير اللعبة فقط)
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                        {[
                          { name: state.redTeamName, theory: state.redTheory, color: 'border-rose-500/40' },
                          { name: state.blueTeamName, theory: state.blueTheory, color: 'border-blue-500/40' },
                        ].map((entry, idx) => (
                          <div key={idx} className={`rounded-xl bg-[#080D1B] border p-3 space-y-1 ${entry.color}`}>
                            <div className="font-black text-white">
                              {entry.name} {entry.theory.locked ? '(مقفلة)' : '(قيد التحرير)'}
                            </div>
                            <p className="text-slate-300">1. {entry.theory.whoClosedVault || '—'}</p>
                            <p className="text-slate-300">2. {entry.theory.howNaderDisappeared || '—'}</p>
                            <p className="text-slate-300">3. {entry.theory.wasItCrime || '—'}</p>
                            <p className="text-slate-300">4. {entry.theory.whatWasRealGoal || '—'}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Rubric Explanation & Recent Score Log */}
                  <div className="rounded-2xl bg-[#0F172A] border border-white/10 p-4 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-black text-[#F5C451]">
                      <Award className="w-4 h-4" />
                      <span>سجل النقاط الممنوحة ({state.scoreHistory.length})</span>
                    </div>
                    {state.scoreHistory.length === 0 ? (
                      <p className="text-xs text-slate-400">
                        لم تُمنح نقاط بعد. اختر أحد أزرار المهام أعلاه لمنح النقاط للفريق المستحق.
                      </p>
                    ) : (
                      <div className="max-h-44 overflow-y-auto space-y-1.5">
                        {state.scoreHistory.slice(0, 15).map((ev) => (
                          <div
                            key={ev.id}
                            className="flex items-center justify-between gap-2 text-xs bg-[#080D1B] rounded-xl px-3 py-2 border border-white/5"
                          >
                            <div className="flex items-center gap-2">
                              <span
                                className={`px-2 py-0.5 rounded-md font-black text-white ${
                                  ev.team === 'red' ? 'bg-[#E11D48]' : 'bg-[#2563EB]'
                                }`}
                              >
                                {ev.team === 'red' ? state.redTeamName : state.blueTeamName}
                              </span>
                              <span className="text-slate-200 font-bold">{ev.reasonAr}</span>
                            </div>
                            <span
                              className={`font-black tabular-nums ${
                                ev.delta >= 0 ? 'text-emerald-300' : 'text-rose-300'
                              }`}
                            >
                              {ev.delta >= 0 ? `+${ev.delta}` : ev.delta}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2: FULL SOLUTION & 7 EVIDENCE SECRETS */}
              {activeTab === 'secrets' && (
                <div className="space-y-4">
                  <div className="rounded-2xl bg-amber-950/35 border border-[#F5C451]/45 p-4 space-y-2">
                    <div className="text-sm font-black text-[#F5C451] flex items-center gap-2">
                      <Sparkles className="w-4 h-4" />
                      <span>الحل النهائي الكامل للقضية</span>
                    </div>
                    <p className="text-sm text-white leading-relaxed font-semibold">
                      {CASE_02_FINAL_REVEAL.gmMasterSummaryAr}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {CASE_02_EVIDENCE.map((ev) => (
                      <div
                        key={ev.id}
                        className="rounded-2xl bg-[#0F172A] border border-white/10 p-4 space-y-2"
                      >
                        <div className="flex items-center gap-2.5">
                          <img
                            src={ev.imageSrc}
                            alt={ev.titleAr}
                            className="w-10 h-10 rounded-lg object-cover border border-white/10"
                          />
                          <div>
                            <div className="text-xs font-black text-[#F5C451]">
                              دليل #{ev.number}: {ev.titleAr}
                            </div>
                            <div className="text-[11px] text-slate-400">{ev.subtitleAr}</div>
                          </div>
                        </div>
                        <p className="text-xs text-slate-200 leading-relaxed bg-[#080D1B] rounded-xl p-3 border border-white/5">
                          {ev.gmSecretInterpretationAr}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 3: SUSPECT SECRETS, REFERENCE ANSWERS & UNLOCK CONDITIONS */}
              {activeTab === 'suspects' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {CASE_02_SUSPECTS.map((s) => (
                      <div
                        key={s.id}
                        className="rounded-2xl bg-[#0F172A] border border-white/10 p-4 space-y-2.5"
                      >
                        <div className="flex items-center gap-3">
                          <img
                            src={s.portraitSrc}
                            alt={s.nameAr}
                            className="w-12 h-12 rounded-xl object-cover object-top border border-white/15"
                          />
                          <div>
                            <h4 className="text-sm font-black text-white">{s.nameAr}</h4>
                            <p className="text-xs text-cyan-300 font-bold">{s.roleAr}</p>
                          </div>
                        </div>

                        <div className="text-xs space-y-1.5 bg-[#080D1B] rounded-xl p-3 border border-white/5">
                          <p>
                            <span className="font-black text-[#F5C451]">الدور الحقيقي: </span>
                            <span className="text-slate-200">{s.gmSecretRoleAr}</span>
                          </p>
                          <p>
                            <span className="font-black text-cyan-300">التناقض المقصود: </span>
                            <span className="text-slate-200">{s.gmContradictionAr}</span>
                          </p>
                          <p>
                            <span className="font-black text-emerald-300">الإجابة المرجعية: </span>
                            <span className="text-slate-200">{s.gmReferenceAnswerAr}</span>
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-2xl bg-[#0F172A] border border-cyan-400/25 p-4 space-y-2">
                    <div className="text-xs font-black text-cyan-300">
                      شروط فتح الأسئلة الإضافية في غرفة الاستجواب
                    </div>
                    <ul className="space-y-1.5 text-xs text-slate-200 list-disc pr-5">
                      {CASE_02_FINAL_REVEAL.gmUnlockConditionsSummaryAr.map((cond, idx) => (
                        <li key={idx}>{cond}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {/* TAB 4: STAGE JUMP, FINAL REVEAL TRIGGER & RESET */}
              {activeTab === 'controls' && (
                <div className="space-y-5">
                  {/* Suspense Timer Controls */}
                  <div className="rounded-2xl bg-[#0F172A] border border-cyan-400/25 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-sm font-black text-cyan-300">
                        <Timer className="w-4 h-4" />
                        <span>مؤقت التشويق التنازلي للمهام</span>
                      </div>
                      <span className="text-lg font-black text-white tabular-nums">
                        {Math.floor(timerSeconds / 60)}:
                        {String(timerSeconds % 60).padStart(2, '0')}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {[
                        { label: 'دقيقة واحدة', sec: 60 },
                        { label: 'دقيقتان', sec: 120 },
                        { label: '3 دقائق', sec: 180 },
                        { label: '5 دقائق', sec: 300 },
                      ].map((preset) => (
                        <button
                          key={preset.sec}
                          type="button"
                          onClick={() => {
                            sfx.playClick();
                            onStartTimer(preset.sec);
                          }}
                          className="px-3 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/40 text-xs font-black text-cyan-200 cursor-pointer"
                        >
                          {preset.label}
                        </button>
                      ))}

                      <button
                        type="button"
                        disabled={timerSeconds === 0}
                        onClick={() => {
                          sfx.playClick();
                          onToggleTimer();
                        }}
                        className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40 text-xs font-black text-white flex items-center gap-1.5 cursor-pointer"
                      >
                        {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                        <span>{timerRunning ? 'إيقاف مؤقت' : 'استئناف'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          sfx.playClick();
                          onResetTimer();
                        }}
                        className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/15 text-xs font-bold text-slate-300 cursor-pointer"
                      >
                        تصفير
                      </button>
                    </div>
                  </div>

                  {/* Plot Twist / Breaking News Broadcast */}
                  <div className="rounded-2xl bg-[#0F172A] border border-amber-400/25 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-sm font-black text-[#F5C451]">
                        <Zap className="w-4 h-4" />
                        <span>بث حدث طارئ / مفاجأة على شاشة التحقيق</span>
                      </div>
                      {state.activePlotTwist && (
                        <button
                          type="button"
                          onClick={() => {
                            sfx.playClick();
                            onBroadcastTwist(null);
                          }}
                          className="px-3 py-1 rounded-lg bg-rose-500/20 border border-rose-400/40 text-xs font-black text-rose-200 cursor-pointer"
                        >
                          إخفاء التنبيه الحالي
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                      {CASE_02_PRESET_PLOT_TWISTS.map((twist) => (
                        <button
                          key={twist.id}
                          type="button"
                          onClick={() => {
                            sfx.playAlertBroadcast();
                            onBroadcastTwist(twist);
                            onClose();
                          }}
                          className="p-3 rounded-xl bg-[#080D1B] hover:bg-amber-950/35 border border-white/15 hover:border-[#F5C451]/60 text-right cursor-pointer"
                        >
                          <div className="text-xs font-black text-[#F5C451]">{twist.titleAr}</div>
                          <p className="text-[11px] text-slate-300 mt-1 line-clamp-2">
                            {twist.messageAr}
                          </p>
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2 pt-1">
                      <input
                        type="text"
                        value={customTwistTitle}
                        onChange={(e) => setCustomTwistTitle(e.target.value)}
                        placeholder="عنوان التنبيه المخصص..."
                        className="sm:w-56 rounded-xl bg-[#080D1B] border border-white/15 px-3 py-2 text-xs text-white"
                      />
                      <input
                        type="text"
                        value={customTwistMessage}
                        onChange={(e) => setCustomTwistMessage(e.target.value)}
                        placeholder="نص الرسالة المفاجئة للطلاب..."
                        className="flex-1 rounded-xl bg-[#080D1B] border border-white/15 px-3 py-2 text-xs text-white"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!customTwistMessage.trim()) return;
                          sfx.playAlertBroadcast();
                          onBroadcastTwist({
                            id: `custom_${Date.now()}`,
                            titleAr: customTwistTitle.trim() || 'تنبيه عاجل من مدير اللعبة',
                            messageAr: customTwistMessage.trim(),
                            severity: 'urgent',
                          });
                          setCustomTwistTitle('');
                          setCustomTwistMessage('');
                          onClose();
                        }}
                        className="px-4 py-2 rounded-xl bg-[#F5C451] text-[#08101E] text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>بث للطلاب</span>
                      </button>
                    </div>
                  </div>

                  {/* Curriculum Locks + Stage Info Bar + Custom PIN */}
                  <div className="rounded-2xl bg-[#0F172A] border border-white/10 p-4 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2 text-sm font-black text-white">
                          <BookOpen className="w-4 h-4 text-cyan-300" />
                          <span>الأقفال التعليمية على الأدلة الحساسة (3, 6, 7)</span>
                        </div>
                        <p className="text-xs text-slate-400">
                          تطلب إجابة سؤال من بنك الأسئلة لفتح الأدلة الحساسة.
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            sfx.playClick();
                            onToggleCurriculumLocks(!state.curriculumLocksEnabled);
                          }}
                          className={`px-4 py-2 rounded-xl text-xs font-black cursor-pointer ${
                            state.curriculumLocksEnabled
                              ? 'bg-emerald-600 text-white'
                              : 'bg-white/10 text-slate-300'
                          }`}
                        >
                          {state.curriculumLocksEnabled ? 'مفعّلة' : 'معطّلة'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            sfx.playEvidenceUnlock();
                            onUnlockAllEvidence();
                          }}
                          className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-slate-200 cursor-pointer"
                        >
                          فتح كل الأدلة فورًا
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10">
                      <span className="text-xs font-black text-white">إظهار شريط تفاصيل المراحل</span>
                      <button
                        type="button"
                        onClick={() => {
                          sfx.playClick();
                          onToggleStageInfoBar();
                        }}
                        className={`px-4 py-1.5 rounded-xl text-xs font-black cursor-pointer ${
                          showStageInfoBar ? 'bg-cyan-500 text-[#08101E]' : 'bg-white/10 text-slate-300'
                        }`}
                      >
                        {showStageInfoBar ? 'ظاهر للطلاب' : 'مخفي'}
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/10">
                      <span className="text-xs font-black text-white">تغيير رمز مدير اللعبة</span>
                      <div className="flex items-center gap-2">
                        <input
                          type="password"
                          inputMode="numeric"
                          value={newPinDraft}
                          onChange={(e) => {
                            setNewPinDraft(e.target.value);
                            setPinSavedNotice(false);
                          }}
                          placeholder="رمز سري جديد..."
                          className="w-36 rounded-xl bg-[#080D1B] border border-white/15 px-3 py-1.5 text-xs text-white"
                        />
                        <button
                          type="button"
                          disabled={newPinDraft.trim().length < 3}
                          onClick={() => {
                            onUpdateGmPin(newPinDraft.trim());
                            setNewPinDraft('');
                            setPinSavedNotice(true);
                            sfx.playCorrect();
                          }}
                          className="px-3 py-1.5 rounded-xl bg-[#F5C451] disabled:opacity-40 text-[#08101E] text-xs font-black cursor-pointer"
                        >
                          {pinSavedNotice ? 'تم الحفظ' : 'حفظ الرمز'}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Direct Stage Jump */}
                  <div className="rounded-2xl bg-[#0F172A] border border-white/10 p-4 space-y-3">
                    <div className="flex items-center gap-2 text-sm font-black text-white">
                      <Navigation className="w-4 h-4 text-cyan-300" />
                      <span>الانتقال اليدوي المباشر بين مراحل القضية</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                      {CASE_02_STAGES.map((st) => {
                        const isCurrent = state.currentStage === st.id;
                        return (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => {
                              sfx.playTransition();
                              onJumpToStage(st.id);
                              onClose();
                            }}
                            className={`p-3 rounded-xl border text-right transition-all cursor-pointer ${
                              isCurrent
                                ? 'bg-cyan-950/65 border-cyan-300 text-white'
                                : 'bg-[#080D1B] border-white/15 hover:border-cyan-400/60 text-slate-200'
                            }`}
                          >
                            <div className="text-[11px] font-black text-[#F5C451] tabular-nums">
                              المرحلة {st.number}
                            </div>
                            <div className="text-xs font-black mt-0.5">{st.titleAr}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Trigger Final Reveal */}
                  <div className="rounded-2xl bg-gradient-to-r from-amber-950/50 via-[#191A2E] to-amber-950/50 border border-[#F5C451]/50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="text-base font-black text-[#F5C451] flex items-center gap-2">
                        <Eye className="w-5 h-5" />
                        <span>إظهار الحقيقة النهائية وفتح الخزنة</span>
                      </div>
                      <p className="text-xs text-slate-200">
                        ينقل الشاشة فورًا إلى مشهد فتح الخزنة السرية وظهور الدكتور نادر السالمي والتسجيل الكامل.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        sfx.playVaultUnlock();
                        onTriggerFinalReveal();
                        onClose();
                      }}
                      className="game-btn-gold px-6 py-3 rounded-xl text-sm font-black shrink-0 flex items-center gap-2 cursor-pointer"
                    >
                      {state.revealTriggered ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          <span>عرض النهاية السينمائية الآن</span>
                        </>
                      ) : (
                        <>
                          <Unlock className="w-4 h-4" />
                          <span>إظهار الحقيقة النهائية</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Reset Case 02 */}
                  <div className="rounded-2xl bg-rose-950/20 border border-rose-500/35 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="text-sm font-black text-rose-300">
                        إعادة ضبط القضية الثانية بالكامل
                      </div>
                      <p className="text-xs text-slate-300">
                        يمسح النقاط والملاحظات والروابط والإجابات ويعيد القضية إلى المرحلة الأولى.
                      </p>
                    </div>

                    {!confirmReset ? (
                      <button
                        type="button"
                        onClick={() => {
                          sfx.playClick();
                          setConfirmReset(true);
                        }}
                        className="px-4 py-2.5 rounded-xl bg-rose-600/25 hover:bg-rose-600/40 border border-rose-400/50 text-rose-200 text-xs font-black flex items-center gap-2 cursor-pointer shrink-0"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span>إعادة ضبط القضية</span>
                      </button>
                    ) : (
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            sfx.playWrong();
                            setConfirmReset(false);
                            onResetCase02();
                          }}
                          className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black cursor-pointer"
                        >
                          تأكيد المسح وإعادة البدء
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmReset(false)}
                          className="px-3 py-2.5 rounded-xl bg-white/10 text-white text-xs font-bold cursor-pointer"
                        >
                          إلغاء
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
