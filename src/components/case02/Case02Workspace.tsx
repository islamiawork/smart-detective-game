import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  Crown,
  HardDrive,
  Lock,
  ShieldAlert,
  Sparkles,
  Timer,
  Users,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import {
  CASE_02_LIFELINES,
  CASE_02_STAGES,
  CASE_02_TEAM_ROLES_META,
} from '../../data/case02';
import {
  Case02BoardLink,
  Case02EvidenceId,
  Case02EvidenceNote,
  Case02LifelineId,
  Case02PlotTwist,
  Case02ScoreTaskId,
  Case02StageId,
  Case02State,
  Case02SuspectId,
  Case02TeamRoles,
  Case02TeamTheory,
} from '../../types/case02';
import { Question, TeamId } from '../../types/game';
import {
  hydrateCase02StateFromIDB,
  loadCase02StateSync,
  resetCase02Storage,
  saveCase02State,
} from '../../utils/case02Storage';
import { sfx } from '../../utils/sfx';
import { Case02ConfrontationAndRevealStage } from './Case02ConfrontationAndRevealStage';
import { Case02EvidenceBoardStage } from './Case02EvidenceBoardStage';
import { Case02EvidenceRoomStage } from './Case02EvidenceRoomStage';
import { Case02GameMasterPanel } from './Case02GameMasterPanel';
import { Case02InterrogationsStage } from './Case02InterrogationsStage';
import { Case02OpeningStage } from './Case02OpeningStage';

interface Case02WorkspaceProps {
  defaultRedTeamName: string;
  defaultBlueTeamName: string;
  questionPool: Question[];
  soundEnabled: boolean;
  soundVolume: number;
  onToggleSound: () => void;
  onExitToMenu: () => void;
}

export const Case02Workspace: React.FC<Case02WorkspaceProps> = ({
  defaultRedTeamName,
  defaultBlueTeamName,
  questionPool,
  soundEnabled,
  soundVolume,
  onToggleSound,
  onExitToMenu,
}) => {
  const [state, setState] = useState<Case02State>(() =>
    loadCase02StateSync(defaultRedTeamName, defaultBlueTeamName)
  );
  const [gmOpen, setGmOpen] = useState(false);
  const [rolesDrawerOpen, setRolesDrawerOpen] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    let active = true;
    void hydrateCase02StateFromIDB(defaultRedTeamName, defaultBlueTeamName).then((loaded) => {
      if (active) setState(loaded);
    });
    return () => {
      active = false;
    };
  }, [defaultRedTeamName, defaultBlueTeamName]);

  useEffect(() => {
    sfx.configure(soundEnabled, soundVolume);
  }, [soundEnabled, soundVolume]);

  // Live Suspense Countdown Effect
  useEffect(() => {
    if (!timerRunning || timerSeconds <= 0) {
      if (timerSeconds <= 0 && timerRunning) {
        setTimerRunning(false);
        sfx.playAlertBroadcast();
      }
      return;
    }

    const interval = window.setInterval(() => {
      setTimerSeconds((prev) => {
        const next = Math.max(0, prev - 1);
        if (next > 0 && next <= 10) {
          sfx.playTimerTick(true);
        } else if (next === 30) {
          sfx.playTimerTick(false);
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [timerRunning, timerSeconds]);

  const commitState = (updater: (prev: Case02State) => Case02State) => {
    setState((prev) => {
      const next = updater(prev);
      saveCase02State(next);
      return next;
    });
  };

  const advanceToStage = (stageId: Case02StageId, bypassSequentialGate = false) => {
    const targetIdx = CASE_02_STAGES.findIndex((s) => s.id === stageId);
    if (targetIdx < 0) return;

    commitState((prev) => {
      const nextUnlocked = Math.max(prev.unlockedStageIndex, targetIdx);
      if (!bypassSequentialGate && targetIdx > nextUnlocked) {
        return prev;
      }
      return {
        ...prev,
        currentStage: stageId,
        unlockedStageIndex: nextUnlocked,
      };
    });
  };

  const handleInspectEvidence = (id: Case02EvidenceId) => {
    commitState((prev) => ({
      ...prev,
      inspectedEvidenceIds: prev.inspectedEvidenceIds.includes(id)
        ? prev.inspectedEvidenceIds
        : [...prev.inspectedEvidenceIds, id],
    }));
  };

  const handleUnlockEvidence = (id: Case02EvidenceId, team: TeamId) => {
    commitState((prev) => ({
      ...prev,
      unlockedEvidenceIds: prev.unlockedEvidenceIds.includes(id)
        ? prev.unlockedEvidenceIds
        : [...prev.unlockedEvidenceIds, id],
      evidenceUnlockedByTeam: {
        ...prev.evidenceUnlockedByTeam,
        [id]: prev.evidenceUnlockedByTeam[id] ?? team,
      },
    }));
  };

  const handleDiscoverHotspot = (hotspotId: string) => {
    commitState((prev) => ({
      ...prev,
      discoveredHotspotIds: prev.discoveredHotspotIds.includes(hotspotId)
        ? prev.discoveredHotspotIds
        : [...prev.discoveredHotspotIds, hotspotId],
    }));
  };

  const handleSaveEvidenceNote = (id: Case02EvidenceId, note: Case02EvidenceNote) => {
    commitState((prev) => ({
      ...prev,
      evidenceNotes: {
        ...prev.evidenceNotes,
        [id]: note,
      },
    }));
  };

  const handleAskQuestion = (suspectId: Case02SuspectId, questionId: string) => {
    commitState((prev) => {
      const existing = prev.askedQuestionIds[suspectId] ?? [];
      if (existing.includes(questionId)) return prev;
      return {
        ...prev,
        askedQuestionIds: {
          ...prev.askedQuestionIds,
          [suspectId]: [...existing, questionId],
        },
      };
    });
  };

  const handleConfrontWithEvidence = (
    suspectId: Case02SuspectId,
    evidenceId: Case02EvidenceId
  ) => {
    commitState((prev) => {
      const existing = prev.confrontedPairs[suspectId] ?? [];
      if (existing.includes(evidenceId)) return prev;
      return {
        ...prev,
        confrontedPairs: {
          ...prev.confrontedPairs,
          [suspectId]: [...existing, evidenceId],
        },
      };
    });
  };

  const handleAddBoardLink = (link: Omit<Case02BoardLink, 'id' | 'createdAt'>) => {
    const entry: Case02BoardLink = {
      ...link,
      id: `link_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      createdAt: Date.now(),
    };
    commitState((prev) => ({
      ...prev,
      boardLinks: [entry, ...prev.boardLinks],
    }));
  };

  const handleRemoveBoardLink = (id: string) => {
    commitState((prev) => ({
      ...prev,
      boardLinks: prev.boardLinks.filter((l) => l.id !== id),
    }));
  };

  const handleUpdateTimelineOrder = (nextOrder: string[], verified: boolean) => {
    commitState((prev) => ({
      ...prev,
      timelineOrder: nextOrder,
      timelineVerified: verified,
    }));
  };

  const handleUseLifeline = (team: TeamId, lifelineId: Case02LifelineId) => {
    sfx.playAlertBroadcast();
    commitState((prev) => {
      if (team === 'red') {
        if (prev.redLifelinesUsed.includes(lifelineId)) return prev;
        return { ...prev, redLifelinesUsed: [...prev.redLifelinesUsed, lifelineId] };
      }
      if (prev.blueLifelinesUsed.includes(lifelineId)) return prev;
      return { ...prev, blueLifelinesUsed: [...prev.blueLifelinesUsed, lifelineId] };
    });
  };

  const handleUpdateRole = (
    team: TeamId,
    roleKey: keyof Case02TeamRoles,
    value: string
  ) => {
    commitState((prev) =>
      team === 'red'
        ? { ...prev, redRoles: { ...prev.redRoles, [roleKey]: value } }
        : { ...prev, blueRoles: { ...prev.blueRoles, [roleKey]: value } }
    );
  };

  const handleUpdateTheory = (team: TeamId, theory: Case02TeamTheory) => {
    commitState((prev) =>
      team === 'red' ? { ...prev, redTheory: theory } : { ...prev, blueTheory: theory }
    );
  };

  const handleAwardPoints = (
    team: TeamId,
    delta: number,
    taskId: Case02ScoreTaskId,
    reasonAr: string
  ) => {
    commitState((prev) => {
      const nextRed = team === 'red' ? Math.max(0, prev.redScore + delta) : prev.redScore;
      const nextBlue = team === 'blue' ? Math.max(0, prev.blueScore + delta) : prev.blueScore;
      return {
        ...prev,
        redScore: nextRed,
        blueScore: nextBlue,
        scoreHistory: [
          {
            id: `sc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            team,
            delta,
            taskId,
            reasonAr,
            timestamp: Date.now(),
          },
          ...prev.scoreHistory,
        ],
      };
    });
  };

  const handleResetCase02 = () => {
    setTimerRunning(false);
    setTimerSeconds(0);
    void resetCase02Storage(state.redTeamName, state.blueTeamName).then((fresh) => {
      setState(fresh);
      setGmOpen(false);
    });
  };

  const leaderLabel =
    state.redScore > state.blueScore
      ? `المتقدم: ${state.redTeamName}`
      : state.blueScore > state.redScore
      ? `المتقدم: ${state.blueTeamName}`
      : state.redScore > 0
      ? 'تعادل مثير'
      : 'بانتظار النقاط';

  const timerDisplay = `${Math.floor(timerSeconds / 60)}:${String(timerSeconds % 60).padStart(
    2,
    '0'
  )}`;
  const isUrgentTimer = timerRunning && timerSeconds > 0 && timerSeconds <= 15;

  return (
    <div
      className="min-h-screen w-full bg-[#060913] text-white flex flex-col detective-grid-overlay"
      dir="rtl"
    >
      {/* Top Cinematic Header + Live Two-Team Scoreboard */}
      <header className="sticky top-0 z-30 border-b border-cyan-400/20 bg-[#080D1B]/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 space-y-3">
          {/* Row 1: Navigation, Scoreboard, Timer, Roles & GM Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  sfx.playClick();
                  sfx.stopSpeech();
                  onExitToMenu();
                }}
                className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs sm:text-sm font-bold text-white flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
                <span className="hidden sm:inline">القائمة الرئيسية</span>
              </button>

              <div>
                <div className="text-[10px] sm:text-[11px] font-black text-cyan-300 tracking-wider">
                  CASE 02 · القضية الثانية
                </div>
                <h1 className="text-xs sm:text-base font-black text-white leading-tight">
                  لغز الخزنة المغلقة واختفاء المؤسس
                </h1>
              </div>
            </div>

            {/* Live Two-Team Scoreboard Pill */}
            <div className="flex items-center gap-2 sm:gap-3 bg-[#0E162B] border border-white/12 rounded-2xl px-2.5 sm:px-3 py-1.5 shadow-inner">
              <div className="flex items-center gap-2 px-2.5 py-1 rounded-xl bg-[#E11D48]/20 border border-rose-500/45">
                <span className="text-xs font-black text-rose-200 hidden sm:inline">
                  {state.redTeamName}
                </span>
                <span className="text-xs font-black text-rose-200 sm:hidden">الأحمر</span>
                <span className="text-base sm:text-lg font-black text-white tabular-nums">
                  {state.redScore}
                </span>
              </div>

              <div className="hidden lg:flex items-center gap-1 text-[11px] font-black text-[#F5C451] px-1">
                <Crown className="w-3.5 h-3.5" />
                <span>{leaderLabel}</span>
              </div>

              <div className="flex items-center gap-2 px-2.5 py-1 rounded-xl bg-[#2563EB]/20 border border-blue-500/45">
                <span className="text-xs font-black text-blue-200 hidden sm:inline">
                  {state.blueTeamName}
                </span>
                <span className="text-xs font-black text-blue-200 sm:hidden">الأزرق</span>
                <span className="text-base sm:text-lg font-black text-white tabular-nums">
                  {state.blueScore}
                </span>
              </div>
            </div>

            {/* Live Timer + Roles/Lifelines + Audio + GM */}
            <div className="flex items-center gap-2">
              {timerSeconds > 0 && (
                <div
                  className={`px-3 py-2 rounded-xl border font-black text-xs sm:text-sm tabular-nums flex items-center gap-1.5 ${
                    isUrgentTimer
                      ? 'bg-rose-950/90 border-rose-400 text-rose-200'
                      : 'bg-cyan-950/75 border-cyan-400/50 text-cyan-200'
                  }`}
                >
                  <Timer className="w-4 h-4" />
                  <span>{timerDisplay}</span>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  sfx.playClick();
                  setRolesDrawerOpen(true);
                }}
                className="px-3 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/35 text-xs font-black text-cyan-200 flex items-center gap-1.5 cursor-pointer"
              >
                <Users className="w-4 h-4" />
                <span className="hidden md:inline">الأدوار والمساعدات</span>
              </button>

              <button
                type="button"
                onClick={onToggleSound}
                className="p-2 rounded-xl bg-white/8 hover:bg-white/15 border border-white/12 text-white cursor-pointer"
                aria-label={soundEnabled ? 'كتم الصوت' : 'تفعيل الصوت'}
              >
                {soundEnabled ? (
                  <Volume2 className="w-4 h-4 text-cyan-300" />
                ) : (
                  <VolumeX className="w-4 h-4 text-slate-400" />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  sfx.playClick();
                  setGmOpen(true);
                }}
                className="px-3 py-2 rounded-xl bg-[#1A2542] hover:bg-[#233259] border border-[#F5C451]/45 text-xs sm:text-sm font-black text-[#F5C451] flex items-center gap-1.5 cursor-pointer"
              >
                <ShieldAlert className="w-4 h-4" />
                <span>مدير اللعبة</span>
              </button>
            </div>
          </div>

          {/* Row 2: 5-Stage Sequential Investigation Stepper */}
          <nav
            aria-label="مراحل القضية الثانية"
            className="grid grid-cols-5 gap-1.5 sm:gap-2"
          >
            {CASE_02_STAGES.map((st, idx) => {
              const isActive = state.currentStage === st.id;
              const isUnlocked = idx <= state.unlockedStageIndex;

              return (
                <button
                  key={st.id}
                  type="button"
                  disabled={!isUnlocked}
                  onClick={() => {
                    if (!isUnlocked) return;
                    sfx.playClick();
                    advanceToStage(st.id);
                  }}
                  className={`rounded-xl px-2 py-2 border text-center transition-all flex flex-col items-center justify-center ${
                    isActive
                      ? 'bg-cyan-500/20 border-cyan-300 text-white shadow-[0_0_16px_rgba(34,211,238,0.2)] cursor-pointer'
                      : isUnlocked
                      ? 'bg-[#0E162B] border-white/15 text-slate-300 hover:bg-white/10 cursor-pointer'
                      : 'bg-[#090D18]/70 border-white/5 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-center gap-1 text-[10px] sm:text-xs font-black">
                    {!isUnlocked && <Lock className="w-3 h-3 text-slate-500" />}
                    <span className={isActive ? 'text-cyan-300' : 'text-[#F5C451]'}>
                      {st.number}.
                    </span>
                    <span className="truncate">{st.titleAr}</span>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Emergency Plot Twist Broadcast Banner (when GM launches one) */}
      {state.activePlotTwist && (
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-7xl w-full mx-auto px-4 sm:px-6 pt-4"
        >
          <div className="rounded-2xl bg-gradient-to-l from-amber-950/90 via-[#1E1B3A] to-rose-950/90 border-2 border-[#F5C451]/70 p-4 flex items-center justify-between gap-4 shadow-[0_12px_35px_rgba(245,196,81,0.22)]">
            <div className="flex items-start sm:items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#F5C451]/20 border border-[#F5C451] flex items-center justify-center shrink-0">
                <Zap className="w-5 h-5 text-[#F5C451]" />
              </div>
              <div>
                <div className="text-xs sm:text-sm font-black text-[#F5C451]">
                  {state.activePlotTwist.titleAr}
                </div>
                <p className="text-xs sm:text-sm font-bold text-white mt-0.5">
                  {state.activePlotTwist.messageAr}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                sfx.playClick();
                commitState((prev) => ({ ...prev, activePlotTwist: null }));
              }}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white shrink-0 cursor-pointer"
              aria-label="إغلاق التنبيه"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      )}

      {/* Main Active Investigation Stage */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {state.currentStage === 'opening' && (
          <Case02OpeningStage
            onStartInvestigation={() => advanceToStage('evidence_room')}
          />
        )}

        {state.currentStage === 'evidence_room' && (
          <Case02EvidenceRoomStage
            redTeamName={state.redTeamName}
            blueTeamName={state.blueTeamName}
            questionPool={questionPool}
            curriculumLocksEnabled={state.curriculumLocksEnabled}
            unlockedEvidenceIds={state.unlockedEvidenceIds}
            evidenceUnlockedByTeam={state.evidenceUnlockedByTeam}
            discoveredHotspotIds={state.discoveredHotspotIds}
            inspectedEvidenceIds={state.inspectedEvidenceIds}
            listenedAudioClip={state.listenedAudioClip}
            evidenceNotes={state.evidenceNotes}
            onInspectEvidence={handleInspectEvidence}
            onUnlockEvidence={handleUnlockEvidence}
            onDiscoverHotspot={handleDiscoverHotspot}
            onListenAudioClip={() =>
              commitState((prev) => ({ ...prev, listenedAudioClip: true }))
            }
            onSaveEvidenceNote={handleSaveEvidenceNote}
            onContinueToInterrogations={() => advanceToStage('interrogations')}
          />
        )}

        {state.currentStage === 'interrogations' && (
          <Case02InterrogationsStage
            inspectedEvidenceIds={state.inspectedEvidenceIds}
            askedQuestionIds={state.askedQuestionIds}
            confrontedPairs={state.confrontedPairs}
            onAskQuestion={handleAskQuestion}
            onConfrontWithEvidence={handleConfrontWithEvidence}
            onContinueToBoard={() => advanceToStage('evidence_board')}
          />
        )}

        {state.currentStage === 'evidence_board' && (
          <Case02EvidenceBoardStage
            redTeamName={state.redTeamName}
            blueTeamName={state.blueTeamName}
            boardLinks={state.boardLinks}
            timelineOrder={state.timelineOrder}
            timelineVerified={state.timelineVerified}
            onAddBoardLink={handleAddBoardLink}
            onRemoveBoardLink={handleRemoveBoardLink}
            onUpdateTimelineOrder={handleUpdateTimelineOrder}
            onContinueToFinal={() => advanceToStage('confrontation_reveal')}
          />
        )}

        {state.currentStage === 'confrontation_reveal' && (
          <Case02ConfrontationAndRevealStage
            redTeamName={state.redTeamName}
            blueTeamName={state.blueTeamName}
            redScore={state.redScore}
            blueScore={state.blueScore}
            redTheory={state.redTheory}
            blueTheory={state.blueTheory}
            revealTriggered={state.revealTriggered}
            onUpdateTheory={handleUpdateTheory}
            onOpenGmPanel={() => setGmOpen(true)}
            onPlayAgain={handleResetCase02}
            onBackToMenu={onExitToMenu}
          />
        )}
      </main>

      {/* Subtle Offline Local Persistence Footer */}
      <footer className="border-t border-white/10 bg-[#060913]/90 py-3 px-4 text-center">
        <p className="text-[11px] sm:text-xs font-semibold text-slate-400 inline-flex items-center gap-2">
          <HardDrive className="w-3.5 h-3.5 text-cyan-400" />
          <span>
            حفظ محلي دون اتصال (IndexedDB + LocalStorage): تبقى النقاط والملاحظات محفوظة على هذا الجهاز حتى بعد إعادة التحميل.
          </span>
        </p>
      </footer>

      {/* Team Roles & 3 Tactical Lifelines Modal */}
      {rolesDrawerOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5">
          <div className="w-full max-w-4xl max-h-[90vh] rounded-3xl bg-[#0B1222] border border-cyan-400/35 shadow-2xl flex flex-col overflow-hidden">
            <div className="px-5 py-4 border-b border-white/10 bg-[#070B16] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Users className="w-5 h-5 text-cyan-300" />
                <div>
                  <h3 className="text-lg font-black text-white">توزيع أدوار الفريقين وبطاقات المساعدة</h3>
                  <p className="text-xs text-slate-400">
                    نظم مشاركة جميع الطلاب داخل الفريق واستخدم 3 بطاقات تكتيكية لكل فريق
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  sfx.playClick();
                  setRolesDrawerOpen(false);
                }}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 grid grid-cols-1 md:grid-cols-2 gap-5">
              {(
                [
                  {
                    team: 'red' as TeamId,
                    name: state.redTeamName,
                    roles: state.redRoles,
                    used: state.redLifelinesUsed,
                    border: 'border-rose-500/45',
                    badge: 'bg-[#E11D48]',
                  },
                  {
                    team: 'blue' as TeamId,
                    name: state.blueTeamName,
                    roles: state.blueRoles,
                    used: state.blueLifelinesUsed,
                    border: 'border-blue-500/45',
                    badge: 'bg-[#2563EB]',
                  },
                ] as const
              ).map((t) => (
                <div
                  key={t.team}
                  className={`rounded-2xl bg-[#0F172A] border p-4 space-y-4 ${t.border}`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`px-3 py-1 rounded-xl text-xs font-black text-white ${t.badge}`}>
                      {t.name}
                    </span>
                    <span className="text-xs font-bold text-slate-400">
                      المتبقي: {3 - t.used.length} / 3 بطاقات
                    </span>
                  </div>

                  {/* 4 Student Roles */}
                  <div className="space-y-2">
                    <div className="text-xs font-black text-cyan-300">أدوار الطلاب داخل الفريق</div>
                    {CASE_02_TEAM_ROLES_META.map((role) => (
                      <div key={role.key} className="space-y-1">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-black text-white">{role.titleAr}</span>
                          <span className="text-slate-400">{role.hintAr}</span>
                        </div>
                        <input
                          type="text"
                          value={t.roles[role.key]}
                          onChange={(e) => handleUpdateRole(t.team, role.key, e.target.value)}
                          placeholder={`اسم الطالب (${role.titleAr})...`}
                          className="w-full rounded-xl bg-[#080D1B] border border-white/15 px-3 py-1.5 text-xs text-white"
                        />
                      </div>
                    ))}
                  </div>

                  {/* 3 Tactical Lifelines */}
                  <div className="space-y-2 pt-2 border-t border-white/10">
                    <div className="text-xs font-black text-[#F5C451] flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>بطاقات المساعدة التكتيكية</span>
                    </div>
                    {CASE_02_LIFELINES.map((ll) => {
                      const isUsed = t.used.includes(ll.id);
                      return (
                        <button
                          key={ll.id}
                          type="button"
                          disabled={isUsed}
                          onClick={() => handleUseLifeline(t.team, ll.id)}
                          className={`w-full text-right p-3 rounded-xl border transition-all flex items-start justify-between gap-2 ${
                            isUsed
                              ? 'bg-[#080D1B]/60 border-white/5 opacity-55 cursor-not-allowed'
                              : 'bg-[#080D1B] hover:bg-amber-950/35 border-white/15 hover:border-[#F5C451]/60 cursor-pointer'
                          }`}
                        >
                          <div>
                            <div className="text-xs font-black text-white">{ll.titleAr}</div>
                            <div className="text-[11px] text-slate-400 mt-0.5">{ll.effectAr}</div>
                          </div>
                          {isUsed ? (
                            <span className="px-2 py-0.5 rounded-lg bg-white/10 text-[10px] font-black text-slate-300 shrink-0 flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>مستخدمة</span>
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-lg bg-[#F5C451]/20 text-[10px] font-black text-[#F5C451] shrink-0">
                              تفعيل
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Secret Game Master Panel */}
      <Case02GameMasterPanel
        isOpen={gmOpen}
        state={state}
        timerSeconds={timerSeconds}
        timerRunning={timerRunning}
        onClose={() => setGmOpen(false)}
        onAuthenticateGm={(authenticated) =>
          commitState((prev) => ({ ...prev, gmAuthenticated: authenticated }))
        }
        onUpdateTeamNames={(redName, blueName) =>
          commitState((prev) => ({
            ...prev,
            redTeamName: redName,
            blueTeamName: blueName,
          }))
        }
        onAwardPoints={handleAwardPoints}
        onJumpToStage={(stageId) => advanceToStage(stageId, true)}
        onStartTimer={(seconds) => {
          setTimerSeconds(seconds);
          setTimerRunning(true);
        }}
        onToggleTimer={() => setTimerRunning((r) => !r)}
        onResetTimer={() => {
          setTimerRunning(false);
          setTimerSeconds(0);
        }}
        onBroadcastTwist={(twist: Case02PlotTwist | null) =>
          commitState((prev) => ({ ...prev, activePlotTwist: twist }))
        }
        onToggleCurriculumLocks={(enabled) =>
          commitState((prev) => ({ ...prev, curriculumLocksEnabled: enabled }))
        }
        onUnlockAllEvidence={() =>
          commitState((prev) => ({
            ...prev,
            unlockedEvidenceIds: ['ev01', 'ev02', 'ev03', 'ev04', 'ev05', 'ev06', 'ev07'],
          }))
        }
        onTriggerFinalReveal={() =>
          commitState((prev) => ({
            ...prev,
            currentStage: 'confrontation_reveal',
            unlockedStageIndex: 4,
            revealTriggered: true,
          }))
        }
        onResetCase02={handleResetCase02}
      />
    </div>
  );
};
