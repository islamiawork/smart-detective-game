import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  FileText,
  HelpCircle,
  KeyRound,
  LayoutGrid,
  Lock,
  MapPin,
  Microscope,
  Play,
  Save,
  Search,
  Sparkles,
  Unlock,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import { GAME_ASSETS } from '../../constants/assets';
import {
  CASE_02_CURRICULUM_LOCKED_IDS,
  CASE_02_EVIDENCE,
  CASE_02_SCENE_HOTSPOTS,
} from '../../data/case02';
import {
  Case02EvidenceId,
  Case02EvidenceItem,
  Case02EvidenceNote,
} from '../../types/case02';
import { Question, QuestionOrderMode, TeamId } from '../../types/game';
import { drawNextSessionQuestion } from '../../utils/questionBank';
import { sfx } from '../../utils/sfx';

interface Case02EvidenceRoomStageProps {
  redTeamName: string;
  blueTeamName: string;
  questionPool: Question[];
  sessionUsedIds: string[];
  questionOrderMode: QuestionOrderMode;
  activeTurn: TeamId;
  turnSwitchMode: 'auto' | 'manual';
  questionPoints: number;
  evidenceUnlockBonus: number;
  curriculumLocksEnabled: boolean;
  unlockedEvidenceIds: Case02EvidenceId[];
  evidenceUnlockedByTeam: Partial<Record<Case02EvidenceId, TeamId>>;
  evidenceBonusAwardedIds: Case02EvidenceId[];
  discoveredHotspotIds: string[];
  inspectedEvidenceIds: Case02EvidenceId[];
  listenedAudioClip: boolean;
  evidenceNotes: Partial<Record<Case02EvidenceId, Case02EvidenceNote>>;
  onConsumeQuestionId: (id: string) => void;
  onAwardCurriculumQuestionScore: (
    team: TeamId,
    questionPts: number,
    evidenceId: Case02EvidenceId,
    grantEvidenceBonus: boolean
  ) => void;
  onSwitchTurn: (team?: TeamId) => void;
  onInspectEvidence: (id: Case02EvidenceId) => void;
  onUnlockEvidence: (id: Case02EvidenceId, team: TeamId) => void;
  onDiscoverHotspot: (hotspotId: string) => void;
  onListenAudioClip: () => void;
  onSaveEvidenceNote: (id: Case02EvidenceId, note: Case02EvidenceNote) => void;
  onContinueToInterrogations: () => void;
}

export const Case02EvidenceRoomStage: React.FC<Case02EvidenceRoomStageProps> = ({
  redTeamName,
  blueTeamName,
  questionPool,
  sessionUsedIds,
  questionOrderMode,
  activeTurn,
  turnSwitchMode,
  questionPoints,
  evidenceUnlockBonus,
  curriculumLocksEnabled,
  unlockedEvidenceIds,
  evidenceUnlockedByTeam,
  evidenceBonusAwardedIds,
  discoveredHotspotIds,
  inspectedEvidenceIds,
  listenedAudioClip,
  evidenceNotes,
  onConsumeQuestionId,
  onAwardCurriculumQuestionScore,
  onSwitchTurn,
  onInspectEvidence,
  onUnlockEvidence,
  onDiscoverHotspot,
  onListenAudioClip,
  onSaveEvidenceNote,
  onContinueToInterrogations,
}) => {
  const [viewMode, setViewMode] = useState<'cards' | 'scene'>('cards');
  const [selectedEvidence, setSelectedEvidence] = useState<Case02EvidenceItem | null>(null);
  const [draftNotes, setDraftNotes] = useState('');
  const [draftDeduction, setDraftDeduction] = useState('');
  const [savedBanner, setSavedBanner] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  // Magnifying Lens pointer coordinates (0-100%)
  const sceneRef = useRef<HTMLDivElement | null>(null);
  const [lensActive, setLensActive] = useState(false);
  const [lensPos, setLensPos] = useState<{ x: number; y: number }>({ x: 50, y: 50 });

  // Curriculum Lock Challenge Modal state
  const [lockTargetEvidence, setLockTargetEvidence] = useState<Case02EvidenceItem | null>(null);
  const [attemptingTeam, setAttemptingTeam] = useState<TeamId>(activeTurn);
  const [lockQuestion, setLockQuestion] = useState<Question | null>(null);
  const [lockAnswerIdx, setLockAnswerIdx] = useState<number | null>(null);
  const [lockWrongAttempt, setLockWrongAttempt] = useState(false);

  useEffect(() => {
    setAttemptingTeam(activeTurn);
  }, [activeTurn]);

  useEffect(() => {
    if (!selectedEvidence) return;
    const existing = evidenceNotes[selectedEvidence.id];
    setDraftNotes(existing?.notes ?? '');
    setDraftDeduction(existing?.deduction ?? '');
    setSavedBanner(false);
    setIsPlayingAudio(false);
  }, [selectedEvidence, evidenceNotes]);

  const pickFreshQuestion = (excludeId?: string): Question | null => {
    const drawn = drawNextSessionQuestion(
      questionPool,
      sessionUsedIds,
      questionOrderMode,
      excludeId
    );
    if (!drawn) return null;
    onConsumeQuestionId(drawn.question.id);
    return drawn.question;
  };

  const isEvidenceLocked = (evId: Case02EvidenceId): boolean => {
    if (!curriculumLocksEnabled) return false;
    if (!CASE_02_CURRICULUM_LOCKED_IDS.includes(evId)) return false;
    return !unlockedEvidenceIds.includes(evId);
  };

  const handleOpenCard = (ev: Case02EvidenceItem) => {
    sfx.playClick();
    if (isEvidenceLocked(ev.id)) {
      const q = pickFreshQuestion();
      if (!q) {
        onUnlockEvidence(ev.id, attemptingTeam);
        onInspectEvidence(ev.id);
        setSelectedEvidence(ev);
        return;
      }
      setAttemptingTeam(activeTurn);
      setLockTargetEvidence(ev);
      setLockQuestion(q);
      setLockAnswerIdx(null);
      setLockWrongAttempt(false);
      return;
    }
    onInspectEvidence(ev.id);
    setSelectedEvidence(ev);
  };

  const handleAnswerLockQuestion = (idx: number) => {
    if (!lockQuestion || !lockTargetEvidence || lockAnswerIdx !== null) return;
    setLockAnswerIdx(idx);
    const isCorrect = idx === lockQuestion.correctIndex;

    if (isCorrect) {
      sfx.playCorrect();
      window.setTimeout(() => {
        const unlocked = lockTargetEvidence;
        const canClaimBonus = !evidenceBonusAwardedIds.includes(unlocked.id);
        onAwardCurriculumQuestionScore(
          attemptingTeam,
          Math.max(1, questionPoints || 1),
          unlocked.id,
          canClaimBonus
        );
        onUnlockEvidence(unlocked.id, attemptingTeam);
        onInspectEvidence(unlocked.id);
        if (turnSwitchMode === 'auto') {
          onSwitchTurn(attemptingTeam === 'red' ? 'blue' : 'red');
        }
        setLockTargetEvidence(null);
        setLockQuestion(null);
        setLockAnswerIdx(null);
        setLockWrongAttempt(false);
        setSelectedEvidence(unlocked);
      }, 650);
    } else {
      sfx.playWrong();
      setLockWrongAttempt(true);
    }
  };

  const handleStealAttempt = () => {
    sfx.playTransition();
    const otherTeam: TeamId = attemptingTeam === 'red' ? 'blue' : 'red';
    setAttemptingTeam(otherTeam);
    onSwitchTurn(otherTeam);
    setLockQuestion(pickFreshQuestion(lockQuestion?.id));
    setLockAnswerIdx(null);
    setLockWrongAttempt(false);
  };

  const handleScenePointer = (clientX: number, clientY: number) => {
    const el = sceneRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
    setLensPos({ x, y });
    setLensActive(true);
  };

  const handleSave = () => {
    if (!selectedEvidence) return;
    sfx.playEvidenceUnlock();
    onSaveEvidenceNote(selectedEvidence.id, {
      notes: draftNotes.trim(),
      deduction: draftDeduction.trim(),
      savedAt: Date.now(),
    });
    setSavedBanner(true);
  };

  const handlePlayRecorder = () => {
    sfx.playTapeClip();
    sfx.speakArabicOffline('بدأت المرحلة الأخيرة');
    setIsPlayingAudio(true);
    onListenAudioClip();
    window.setTimeout(() => {
      setIsPlayingAudio(false);
    }, 2200);
  };

  const inspectedCount = inspectedEvidenceIds.length;

  return (
    <div className="space-y-6">
      {/* Stage Header Banner */}
      <div className="relative rounded-3xl overflow-hidden border border-white/10 bg-[#0C1324] p-6 shadow-xl">
        <img
          src={GAME_ASSETS.case02NaderOffice}
          alt="مكتب الدكتور نادر السالمي"
          className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-l from-[#0C1324]/95 via-[#0C1324]/85 to-[#0C1324]/70" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-black text-cyan-300">
              <Microscope className="w-4 h-4" />
              <span>المرحلة الثانية · مسرح الأحداث ومكتب المؤسس</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white">غرفة الأدلة الجنائية</h2>
            <p className="text-sm text-slate-300 max-w-2xl">
              ابحث في مكتب الدكتور نادر بالعدسة المكبرة أو افحص البطاقات السبع مباشرة. الأدلة الحساسة محمية بأقفال معرفية من بنك الأسئلة لرفع التحدي التعليمي!
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {/* View Mode Switcher */}
            <div className="flex items-center rounded-2xl bg-[#070B16] border border-white/15 p-1">
              <button
                type="button"
                onClick={() => {
                  sfx.playClick();
                  setViewMode('cards');
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer transition-colors ${
                  viewMode === 'cards'
                    ? 'bg-cyan-500 text-[#06101F]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>الأدلة (7)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  sfx.playClick();
                  setViewMode('scene');
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer transition-colors ${
                  viewMode === 'scene'
                    ? 'bg-[#F5C451] text-[#08101E]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Search className="w-3.5 h-3.5" />
                <span>عدسة تفتيش المكتب</span>
              </button>
            </div>

            <div className="px-3.5 py-2 rounded-2xl bg-[#090F1E]/90 border border-cyan-400/35 text-center">
              <div className="text-[10px] font-bold text-slate-400">المفحوصة</div>
              <div className="text-base font-black text-cyan-300 tabular-nums">
                {inspectedCount} / {CASE_02_EVIDENCE.length}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                sfx.playTransition();
                onContinueToInterrogations();
              }}
              className="game-btn-gold px-5 py-3 rounded-2xl text-sm sm:text-base font-black flex items-center gap-2 cursor-pointer"
            >
              <span>الانتقال للاستجوابات</span>
              <ArrowLeft className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* MODE A: INTERACTIVE MAGNIFYING LENS OFFICE SEARCH */}
      {viewMode === 'scene' && (
        <div className="rounded-3xl bg-[#0B1222] border border-[#F5C451]/35 p-4 sm:p-5 space-y-4 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-black text-[#F5C451]">
              <Eye className="w-5 h-5" />
              <span>مرّر العدسة المكبرة فوق مكتب الدكتور نادر واضغط على النقاط المضيئة لاكتشاف الأدلة</span>
            </div>
            <span className="text-xs font-bold text-cyan-300 tabular-nums">
              نقاط مكتشفة: {discoveredHotspotIds.length} / {CASE_02_SCENE_HOTSPOTS.length}
            </span>
          </div>

          <div
            ref={sceneRef}
            onMouseMove={(e) => handleScenePointer(e.clientX, e.clientY)}
            onMouseLeave={() => setLensActive(false)}
            onTouchMove={(e) => {
              if (e.touches[0]) {
                handleScenePointer(e.touches[0].clientX, e.touches[0].clientY);
              }
            }}
            className="relative aspect-[16/10] sm:aspect-[16/9] w-full rounded-2xl overflow-hidden border border-white/15 bg-[#050811] select-none cursor-crosshair"
          >
            <img
              src={GAME_ASSETS.case02NaderOffice}
              alt="مسح مكتب الدكتور نادر السالمي"
              className="w-full h-full object-cover"
              draggable={false}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#050811]/70 via-transparent to-black/25 pointer-events-none" />

            {/* Live Circular Magnifying Loupe (2x Zoom Window) */}
            {lensActive && (
              <div
                style={{
                  left: `${lensPos.x}%`,
                  top: `${lensPos.y}%`,
                  backgroundImage: `url(${GAME_ASSETS.case02NaderOffice})`,
                  backgroundSize: '215% 215%',
                  backgroundPosition: `${lensPos.x}% ${lensPos.y}%`,
                }}
                className="hidden md:block absolute -translate-x-1/2 -translate-y-1/2 w-40 h-40 rounded-full border-4 border-[#F5C451] shadow-[0_0_35px_rgba(245,196,81,0.55),inset_0_0_24px_rgba(0,0,0,0.45)] pointer-events-none z-10"
              />
            )}

            {/* 7 Interactive Hotspots */}
            {CASE_02_SCENE_HOTSPOTS.map((hs) => {
              const ev = CASE_02_EVIDENCE.find((item) => item.id === hs.evidenceId);
              if (!ev) return null;
              const locked = isEvidenceLocked(ev.id);
              const discovered =
                discoveredHotspotIds.includes(hs.id) || inspectedEvidenceIds.includes(ev.id);

              return (
                <button
                  key={hs.id}
                  type="button"
                  style={{ left: `${hs.xPercent}%`, top: `${hs.yPercent}%` }}
                  onClick={() => {
                    onDiscoverHotspot(hs.id);
                    handleOpenCard(ev);
                  }}
                  title={hs.labelAr}
                  className={`group absolute -translate-x-1/2 -translate-y-1/2 z-20 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border transition-all cursor-pointer shadow-lg ${
                    locked
                      ? 'bg-amber-950/90 border-[#F5C451] text-[#F5C451] hover:scale-110'
                      : discovered
                      ? 'bg-emerald-950/90 border-emerald-400 text-emerald-200 hover:scale-110'
                      : 'bg-cyan-950/90 border-cyan-300 text-cyan-200 hover:scale-110'
                  }`}
                >
                  {locked ? (
                    <Lock className="w-3.5 h-3.5 shrink-0" />
                  ) : discovered ? (
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <Search className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span className="text-[10px] sm:text-xs font-black whitespace-nowrap">
                    #{ev.number} {ev.titleAr}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* MODE B: 7 INTERACTIVE EVIDENCE CARDS */}
      {viewMode === 'cards' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {CASE_02_EVIDENCE.map((ev, index) => {
            const locked = isEvidenceLocked(ev.id);
            const isInspected = inspectedEvidenceIds.includes(ev.id);
            const noteEntry = evidenceNotes[ev.id];
            const hasNote = Boolean(noteEntry?.notes || noteEntry?.deduction);
            const unlockedTeam = evidenceUnlockedByTeam[ev.id];

            return (
              <motion.button
                key={ev.id}
                type="button"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04 }}
                onClick={() => handleOpenCard(ev)}
                className={`group text-right rounded-3xl overflow-hidden border transition-all flex flex-col bg-[#0F172A]/95 hover:-translate-y-1 cursor-pointer shadow-lg ${
                  locked
                    ? 'border-amber-400/55 shadow-[0_12px_30px_rgba(245,196,81,0.1)]'
                    : isInspected
                    ? 'border-cyan-400/50 shadow-[0_12px_30px_rgba(34,211,238,0.12)]'
                    : 'border-white/12 hover:border-amber-400/50'
                }`}
              >
                <div className="relative aspect-[4/3] w-full bg-[#070B16] overflow-hidden">
                  <img
                    src={ev.imageSrc}
                    alt={ev.titleAr}
                    className={`w-full h-full object-cover transition-transform duration-500 ${
                      locked
                        ? 'blur-[4px] brightness-50 scale-105'
                        : 'group-hover:scale-105'
                    }`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A] via-transparent to-black/30" />

                  <div className="absolute top-3 right-3 px-3 py-1 rounded-xl bg-[#090F1E]/90 border border-amber-400/40 text-xs font-black text-[#F5C451] tabular-nums">
                    دليل #{ev.number}
                  </div>

                  {locked ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center p-3 text-center">
                      <div className="w-12 h-12 rounded-2xl bg-[#090F1E]/90 border-2 border-[#F5C451] flex items-center justify-center mb-2 shadow-xl">
                        <Lock className="w-6 h-6 text-[#F5C451]" />
                      </div>
                      <span className="px-3 py-1 rounded-xl bg-[#090F1E]/90 border border-amber-400/45 text-[11px] font-black text-[#F5C451]">
                        قفل تعليمي — أجب عن سؤال لفتحه
                      </span>
                    </div>
                  ) : isInspected ? (
                    <div className="absolute top-3 left-3 px-2.5 py-1 rounded-xl bg-emerald-950/90 border border-emerald-400/50 text-[11px] font-black text-emerald-300 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>تم الفحص</span>
                    </div>
                  ) : null}
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1">
                    <h3 className="text-base sm:text-lg font-black text-white group-hover:text-cyan-200 transition-colors">
                      {ev.titleAr}
                    </h3>
                    <p className="text-xs font-bold text-slate-400">
                      {locked ? 'دليل مشفر — يتطلب فك القفل بسؤال تعليمي' : ev.subtitleAr}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10 text-xs">
                    <span className={locked ? 'text-[#F5C451] font-black' : 'text-cyan-300 font-bold'}>
                      {locked
                        ? 'اضغط لحل السؤال'
                        : unlockedTeam
                        ? `فُتح بواسطة ${unlockedTeam === 'red' ? redTeamName : blueTeamName}`
                        : hasNote
                        ? 'توجد ملاحظات محفوظة'
                        : 'اضغط للفحص والتدوين'}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-white/5 text-white/85 font-bold">
                      {locked ? 'فك القفل' : 'فتح الدليل'}
                    </span>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      )}

      {/* CURRICULUM LOCK CHALLENGE MODAL */}
      {lockTargetEvidence && lockQuestion && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-2xl rounded-3xl bg-[#0B1222] border-2 border-[#F5C451]/60 shadow-[0_30px_90px_rgba(245,196,81,0.2)] overflow-hidden">
            {/* Header */}
            <div className="px-5 py-4 bg-[#070B16] border-b border-white/10 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#F5C451]/15 border border-[#F5C451]/45 flex items-center justify-center">
                  <KeyRound className="w-5 h-5 text-[#F5C451]" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-[#F5C451]">
                    قفل تعليمي · فك تشفير الدليل #{lockTargetEvidence.number}
                  </h3>
                  <p className="text-xs text-slate-400">{lockTargetEvidence.titleAr}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  sfx.playClick();
                  setLockTargetEvidence(null);
                  setLockQuestion(null);
                }}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              {/* Team Selector */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-[#080D1B] rounded-2xl p-3 border border-white/10">
                <div className="space-y-0.5">
                  <span className="text-xs font-black text-slate-300 block">الفريق المتحدّي الآن:</span>
                  <span className="text-[11px] font-bold text-[#F5C451] tabular-nums">
                    المكافأة: +{questionPoints} للسؤال
                    {!evidenceBonusAwardedIds.includes(lockTargetEvidence.id) &&
                      evidenceUnlockBonus > 0 &&
                      ` · +${evidenceUnlockBonus} لفتح الدليل`}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={lockAnswerIdx !== null}
                    onClick={() => {
                      setAttemptingTeam('red');
                      onSwitchTurn('red');
                    }}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-black cursor-pointer transition-colors ${
                      attemptingTeam === 'red'
                        ? 'bg-[#E11D48] text-white'
                        : 'bg-white/5 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {redTeamName}
                  </button>
                  <button
                    type="button"
                    disabled={lockAnswerIdx !== null}
                    onClick={() => {
                      setAttemptingTeam('blue');
                      onSwitchTurn('blue');
                    }}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-black cursor-pointer transition-colors ${
                      attemptingTeam === 'blue'
                        ? 'bg-[#2563EB] text-white'
                        : 'bg-white/5 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {blueTeamName}
                  </button>
                </div>
              </div>

              {/* Question Category Badge + Question */}
              <div className="space-y-2">
                {lockQuestion.category && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-cyan-500/15 border border-cyan-400/35 text-xs font-black text-cyan-200">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{lockQuestion.category}</span>
                  </span>
                )}
                <h4 className="text-lg sm:text-xl font-black text-white leading-relaxed">
                  {lockQuestion.question}
                </h4>
              </div>

              {/* Options */}
              <div className="grid grid-cols-1 gap-2.5">
                {lockQuestion.options.map((opt, idx) => {
                  const chosen = lockAnswerIdx === idx;
                  const isCorrect = idx === lockQuestion.correctIndex;
                  const showResult = lockAnswerIdx !== null;

                  let style =
                    'bg-[#0F172A] border-white/15 hover:border-cyan-400/70 text-white cursor-pointer';
                  if (showResult) {
                    if (isCorrect) {
                      style = 'bg-emerald-950/75 border-emerald-400 text-emerald-200';
                    } else if (chosen) {
                      style = 'bg-rose-950/75 border-rose-400 text-rose-200';
                    } else {
                      style = 'bg-[#090F1E] border-white/5 text-slate-400 opacity-60';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={showResult}
                      onClick={() => handleAnswerLockQuestion(idx)}
                      className={`w-full text-right px-4 py-3.5 rounded-2xl border font-bold text-sm sm:text-base transition-all flex items-center justify-between gap-3 ${style}`}
                    >
                      <span>{opt}</span>
                      {showResult && isCorrect && <Unlock className="w-5 h-5 text-emerald-300 shrink-0" />}
                      {showResult && chosen && !isCorrect && (
                        <XCircle className="w-5 h-5 text-rose-300 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Steal Prompt on Wrong Answer */}
              {lockWrongAttempt && (
                <div className="rounded-2xl bg-rose-950/45 border border-rose-400/45 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="text-xs sm:text-sm font-bold text-rose-200">
                    إجابة غير صحيحة! يمكن للفريق المنافس محاولة «سرقة الدليل» بسؤال جديد.
                  </div>
                  <button
                    type="button"
                    onClick={handleStealAttempt}
                    className="game-btn-gold px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black shrink-0 cursor-pointer"
                  >
                    فرصة سرقة لـ {attemptingTeam === 'red' ? blueTeamName : redTeamName}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Inspection Modal (Player-safe fields ONLY — zero secret spoilers!) */}
      {selectedEvidence && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6">
          <div className="w-full max-w-4xl max-h-[92vh] rounded-3xl bg-[#0B1222] border border-cyan-400/35 shadow-[0_30px_80px_rgba(0,0,0,0.85)] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-white/10 bg-[#080D1B] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-xl bg-amber-400/15 border border-amber-400/45 text-[#F5C451] font-black text-sm tabular-nums">
                  الدليل #{selectedEvidence.number}
                </span>
                <div>
                  <h3 className="text-lg sm:text-xl font-black text-white">
                    {selectedEvidence.titleAr}
                  </h3>
                  <p className="text-xs text-slate-400 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-cyan-300" />
                    <span>{selectedEvidence.locationFoundAr}</span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  sfx.playClick();
                  sfx.stopSpeech();
                  setSelectedEvidence(null);
                }}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                aria-label="إغلاق الدليل"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="flex-1 overflow-y-auto p-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Left/Top Large Image & Audio Recorder for Ev 04 */}
              <div className="lg:col-span-6 space-y-4">
                <div className="rounded-2xl overflow-hidden border border-white/15 bg-[#060913]">
                  <img
                    src={selectedEvidence.imageSrc}
                    alt={selectedEvidence.titleAr}
                    className="w-full max-h-[340px] object-contain mx-auto"
                  />
                </div>

                {selectedEvidence.hasAudioClip && (
                  <div className="rounded-2xl bg-[#111A30] border border-cyan-400/35 p-4 space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-cyan-300 font-black text-sm">
                        <Volume2 className="w-5 h-5" />
                        <span>مشغّل التسجيل الرقمي</span>
                      </div>
                      <button
                        type="button"
                        onClick={handlePlayRecorder}
                        className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-[#08101E] font-black text-xs sm:text-sm flex items-center gap-2 cursor-pointer shadow-md"
                      >
                        <Play className="w-4 h-4 fill-current" />
                        <span>استماع للتسجيل</span>
                      </button>
                    </div>

                    {/* Visual Audio Bars */}
                    <div className="h-10 rounded-xl bg-[#070B16] border border-white/10 px-3 flex items-center justify-center gap-1.5">
                      {[14, 24, 18, 30, 22, 28, 16, 26, 20, 14, 22, 16].map((h, i) => (
                        <span
                          key={i}
                          style={{ height: isPlayingAudio ? `${h}px` : '6px' }}
                          className={`w-1.5 rounded-full transition-all duration-300 ${
                            isPlayingAudio ? 'bg-cyan-400' : 'bg-slate-600'
                          }`}
                        />
                      ))}
                    </div>

                    {(listenedAudioClip || isPlayingAudio) && (
                      <div className="rounded-xl bg-[#091224] border border-amber-400/35 px-4 py-3 text-center">
                        <p className="text-[11px] font-bold text-slate-400 mb-1">
                          المحتوى الصوتي الملتقط (مقطع مبتور):
                        </p>
                        <p className="text-base sm:text-lg font-black text-[#F5C451]">
                          {selectedEvidence.audioQuoteAr}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Right/Bottom Description + Guiding Question + Team Notes Form */}
              <div className="lg:col-span-6 space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="rounded-2xl bg-[#10192E] border border-white/10 p-4 space-y-1.5">
                    <div className="text-xs font-black text-cyan-300">الوصف الجنائي المبدئي</div>
                    <p className="text-sm text-slate-100 leading-relaxed font-medium">
                      {selectedEvidence.initialDescriptionAr}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-amber-950/30 border border-amber-400/35 p-4 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-black text-[#F5C451]">
                      <HelpCircle className="w-4 h-4" />
                      <span>سؤال توجيهي للمحققين</span>
                    </div>
                    <p className="text-sm text-amber-100/95 leading-relaxed font-bold">
                      {selectedEvidence.guidingQuestionAr}
                    </p>
                  </div>

                  {/* Player Notes & Deduction */}
                  <div className="space-y-3 pt-1">
                    <div>
                      <label className="block text-xs font-black text-slate-200 mb-1.5 flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-cyan-300" />
                        <span>ملاحظات الفريق حول هذا الدليل</span>
                      </label>
                      <textarea
                        rows={2}
                        value={draftNotes}
                        onChange={(e) => {
                          setDraftNotes(e.target.value);
                          setSavedBanner(false);
                        }}
                        placeholder="دوّن التفاصيل الدقيقة التي لاحظتها في الصورة أو الوصف..."
                        className="w-full rounded-xl bg-[#070C18] border border-white/15 focus:border-cyan-400 outline-none px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-black text-slate-200 mb-1.5">
                        الاستنتاج المبدئي (ما تفسيرك لوظيفة هذا الدليل؟)
                      </label>
                      <textarea
                        rows={2}
                        value={draftDeduction}
                        onChange={(e) => {
                          setDraftDeduction(e.target.value);
                          setSavedBanner(false);
                        }}
                        placeholder="اكتب فرضية فريقك حول دلالة هذا الدليل..."
                        className="w-full rounded-xl bg-[#070C18] border border-white/15 focus:border-cyan-400 outline-none px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5 pt-2">
                  {savedBanner && (
                    <div className="rounded-xl bg-emerald-950/60 border border-emerald-400/50 px-3.5 py-2 text-xs font-black text-emerald-300 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>تم حفظ الملاحظات والاستنتاج محليًا!</span>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <button
                      type="button"
                      onClick={handleSave}
                      className="game-btn-gold flex-1 min-w-[160px] py-3 px-4 rounded-xl text-sm font-black flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Save className="w-4 h-4" />
                      <span>حفظ الاستنتاج</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        sfx.playClick();
                        sfx.stopSpeech();
                        setSelectedEvidence(null);
                      }}
                      className="px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm flex items-center gap-1.5 cursor-pointer"
                    >
                      <ArrowRight className="w-4 h-4" />
                      <span>العودة لقائمة الأدلة</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
