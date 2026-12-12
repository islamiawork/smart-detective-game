import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  EyeOff,
  Gavel,
  Lock,
  Shield,
  Swords,
} from 'lucide-react';
import { GAME_ASSETS } from '../../constants/assets';
import { CASE_01_ROYAL_JEWEL, CaseBlueprint } from '../../data/case01';
import { EvidenceId, SuspectId, TeamAccusation, TeamId } from '../../types/game';
import { DetectiveImage } from '../DetectiveImage';
import { sfx } from '../../utils/sfx';

interface AccusationStageProps {
  caseBlueprint?: CaseBlueprint;
  redTeamName: string;
  blueTeamName: string;
  trueAnswerBonus: number;
  redAccusation: TeamAccusation | null;
  blueAccusation: TeamAccusation | null;
  onSetAccusation: (team: TeamId, accusation: TeamAccusation) => void;
  onRevealTruth: () => void;
  onBack: () => void;
}

export const AccusationStage: React.FC<AccusationStageProps> = ({
  caseBlueprint = CASE_01_ROYAL_JEWEL,
  redTeamName,
  blueTeamName,
  trueAnswerBonus,
  redAccusation,
  blueAccusation,
  onSetAccusation,
  onRevealTruth,
  onBack,
}) => {
  const [activeTeam, setActiveTeam] = useState<TeamId>(redAccusation ? 'blue' : 'red');
  const [draftSuspect, setDraftSuspect] = useState<SuspectId | null>(null);
  const [draftEvidence, setDraftEvidence] = useState<EvidenceId | null>(null);

  const isRedLocked = Boolean(redAccusation);
  const isBlueLocked = Boolean(blueAccusation);
  const isCurrentTeamLocked = activeTeam === 'red' ? isRedLocked : isBlueLocked;

  const switchTeamTab = (team: TeamId) => {
    sfx.playClick();
    setActiveTeam(team);
    setDraftSuspect(null);
    setDraftEvidence(null);
  };

  const handleLockTeamAccusation = () => {
    if (isCurrentTeamLocked || !draftSuspect || !draftEvidence) return;
    sfx.playEvidenceUnlock();
    const choice: TeamAccusation = {
      suspectId: draftSuspect,
      evidenceId: draftEvidence,
      locked: true,
      submittedAt: Date.now(),
    };
    onSetAccusation(activeTeam, choice);
    setDraftSuspect(null);
    setDraftEvidence(null);

    if (activeTeam === 'red' && !blueAccusation) {
      setActiveTeam('blue');
    } else if (activeTeam === 'blue' && !redAccusation) {
      setActiveTeam('red');
    }
  };

  const bothReady = isRedLocked && isBlueLocked;
  const currentTeamName = activeTeam === 'red' ? redTeamName : blueTeamName;

  return (
    <div className="relative w-full min-h-screen detective-room-bg flex flex-col justify-between overflow-hidden">
      <div className="absolute inset-0 detective-grid-overlay pointer-events-none" />

      {/* Header */}
      <header className="relative z-20 flex flex-wrap items-center justify-between gap-3 px-6 md:px-10 py-3.5 border-b border-white/10 bg-[#0B1020]/85 backdrop-blur-md">
        <button
          type="button"
          onClick={() => {
            sfx.playClick();
            onBack();
          }}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-sm font-bold text-white transition-colors cursor-pointer whitespace-nowrap"
        >
          <ArrowRight className="w-4 h-4 text-[#F5C451]" />
          <span>العودة لتحليل الأدلة</span>
        </button>

        <div className="text-center">
          <p className="text-xs font-bold text-[#F5C451]">
            مرحلة الاتهام النهائي · ACCUSATION (+{trueAnswerBonus} نقطة للاتهام الصحيح)
          </p>
          <h2 className="text-lg md:text-2xl font-black text-white">
            كل فريق يثبّت اتهامه بسرية تامة قبل كشف الحقيقة
          </h2>
        </div>

        <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#0F172A] border border-emerald-400/35 text-xs font-black text-emerald-300">
          <EyeOff className="w-4 h-4" />
          <span>الاختيارات مخفية وسرية حتى الكشف</span>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 md:px-8 py-5 flex flex-col gap-5">
        {/* Two Team Accusation Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Red Team Card */}
          <button
            type="button"
            onClick={() => switchTeamTab('red')}
            className={`rounded-3xl p-4 border-2 flex items-center justify-between gap-4 text-right transition-all cursor-pointer ${
              activeTeam === 'red'
                ? 'bg-gradient-to-l from-[#5C0E22]/95 to-[#240914]/95 border-[#F5C451] shadow-[0_0_28px_rgba(225,29,72,0.35)]'
                : 'bg-[#19233D]/75 border-[#E11D48]/50 hover:border-[#F5C451]/60'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <DetectiveImage
                src={GAME_ASSETS.redTeam}
                alt={redTeamName}
                className="h-16 w-auto shrink-0"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#FDA4AF]">
                  <Shield className="w-3.5 h-3.5" />
                  <span>RED DETECTIVES</span>
                </div>
                <h3 className="text-lg font-black text-white truncate">{redTeamName}</h3>
                <p className="text-xs font-bold text-white/80 truncate">
                  {isRedLocked
                    ? 'تم قفل الاتهام نهائيًا وبسرية ✓ (مخفي عن المنافس)'
                    : 'بانتظار تحديد وتثبيت الاتهام...'}
                </p>
              </div>
            </div>

            {isRedLocked ? (
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-950/80 border border-emerald-400/50 text-emerald-300 text-xs font-black shrink-0">
                <Lock className="w-4 h-4" />
                <span>مقفول</span>
              </div>
            ) : (
              <span className="text-xs font-black text-[#F5C451] shrink-0">اختر الآن</span>
            )}
          </button>

          {/* Blue Team Card */}
          <button
            type="button"
            onClick={() => switchTeamTab('blue')}
            className={`rounded-3xl p-4 border-2 flex items-center justify-between gap-4 text-right transition-all cursor-pointer ${
              activeTeam === 'blue'
                ? 'bg-gradient-to-l from-[#0E316D]/95 to-[#0A1836]/95 border-[#F5C451] shadow-[0_0_28px_rgba(37,99,235,0.35)]'
                : 'bg-[#19233D]/75 border-[#2563EB]/50 hover:border-[#F5C451]/60'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <DetectiveImage
                src={GAME_ASSETS.blueTeam}
                alt={blueTeamName}
                className="h-16 w-auto shrink-0"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#93C5FD]">
                  <Shield className="w-3.5 h-3.5" />
                  <span>BLUE DETECTIVES</span>
                </div>
                <h3 className="text-lg font-black text-white truncate">{blueTeamName}</h3>
                <p className="text-xs font-bold text-white/80 truncate">
                  {isBlueLocked
                    ? 'تم قفل الاتهام نهائيًا وبسرية ✓ (مخفي عن المنافس)'
                    : 'بانتظار تحديد وتثبيت الاتهام...'}
                </p>
              </div>
            </div>

            {isBlueLocked ? (
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-950/80 border border-emerald-400/50 text-emerald-300 text-xs font-black shrink-0">
                <Lock className="w-4 h-4" />
                <span>مقفول</span>
              </div>
            ) : (
              <span className="text-xs font-black text-[#F5C451] shrink-0">اختر الآن</span>
            )}
          </button>
        </div>

        {/* Active Team Selection Panel */}
        <motion.section
          key={activeTeam}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="game-panel rounded-3xl p-5 md:p-6 space-y-5"
        >
          {isCurrentTeamLocked ? (
            <div className="py-10 text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/15 border border-emerald-400/50 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-9 h-9 text-emerald-300" />
              </div>
              <div className="space-y-1.5 max-w-lg mx-auto">
                <h3 className="text-2xl font-black text-white">
                  تم اعتماد وقفل اتهام {currentTeamName} نهائيًا!
                </h3>
                <p className="text-sm text-white/75 font-bold">
                  الاتهام محفوظ بسرية تامة ولا يمكن تعديله أو استعراضه قبل بدء مرحلة الكشف النهائي حفاظًا على نزاهة المنافسة.
                </p>
              </div>
              {bothReady ? (
                <button
                  type="button"
                  onClick={() => {
                    sfx.playDramaReveal();
                    onRevealTruth();
                  }}
                  className="game-btn-gold inline-flex items-center gap-2.5 px-8 py-4 rounded-2xl text-lg font-black cursor-pointer"
                >
                  <span>كشف الحقيقة النهائية الآن!</span>
                  <ArrowLeft className="w-5 h-5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => switchTeamTab(activeTeam === 'red' ? 'blue' : 'red')}
                  className="game-btn-violet inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-base font-black cursor-pointer"
                >
                  <span>
                    الانتقال لتثبيت اتهام {activeTeam === 'red' ? blueTeamName : redTeamName}
                  </span>
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                <div className="flex items-center gap-2.5">
                  <Swords className="w-5 h-5 text-[#F5C451]" />
                  <h3 className="text-xl font-black text-white">
                    تقديم اتهام: <span className="text-[#F5C451]">{currentTeamName}</span>
                  </h3>
                </div>
                <span className="text-xs font-bold text-white/70">
                  تنبيه: بعد الضغط على «تثبيت الاتهام» يُقفل الاختيار نهائيًا ويُخفى
                </span>
              </div>

              {/* Step 1: Select Suspect */}
              <div className="space-y-2.5">
                <p className="text-sm font-black text-[#F5C451]">
                  {caseBlueprint.accusationQuestionAr}
                </p>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  {caseBlueprint.suspects.map((suspect) => {
                    const selected = draftSuspect === suspect.id;
                    return (
                      <button
                        key={suspect.id}
                        type="button"
                        onClick={() => {
                          sfx.playClick();
                          setDraftSuspect(suspect.id);
                        }}
                        className={`rounded-2xl p-3 border-2 flex flex-col items-center gap-2 transition-all cursor-pointer ${
                          selected
                            ? 'bg-[#F5C451]/15 border-[#F5C451] shadow-lg scale-[1.02]'
                            : 'bg-[#0B1020]/75 border-white/15 hover:border-white/40'
                        }`}
                      >
                        <div className="w-full h-32 rounded-xl bg-white p-1.5 flex items-center justify-center overflow-hidden">
                          <DetectiveImage
                            src={suspect.portraitSrc}
                            alt={suspect.name_ar}
                            className="h-full w-auto object-contain"
                          />
                        </div>
                        <span className="font-black text-white text-sm md:text-base">
                          {suspect.name_ar}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Select Primary Supporting Evidence */}
              <div className="space-y-2.5">
                <p className="text-sm font-black text-[#F5C451]">
                  2. ما الدليل الرئيسي الذي يستند إليه الاتهام؟
                </p>
                <div
                  className={`grid grid-cols-1 sm:grid-cols-2 gap-2.5 ${
                    caseBlueprint.investigationEvidence.length > 5
                      ? 'lg:grid-cols-4'
                      : 'lg:grid-cols-5'
                  }`}
                >
                  {caseBlueprint.investigationEvidence.map((ev) => {
                    const selected = draftEvidence === ev.id;
                    return (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={() => {
                          sfx.playClick();
                          setDraftEvidence(ev.id);
                        }}
                        className={`rounded-xl p-3 border-2 text-right flex items-center gap-2.5 transition-all cursor-pointer ${
                          selected
                            ? 'bg-[#F5C451]/15 border-[#F5C451] text-white'
                            : 'bg-[#0B1020]/75 border-white/15 text-white/80 hover:border-white/40'
                        }`}
                      >
                        <span
                          className={`w-8 h-8 rounded-lg flex items-center justify-center font-black text-sm shrink-0 tabular-nums ${
                            selected
                              ? 'bg-[#F5C451] text-[#10172A]'
                              : 'bg-white/10 text-[#F5C451]'
                          }`}
                        >
                          {ev.number}
                        </span>
                        <span className="text-xs md:text-sm font-extrabold leading-snug">
                          {ev.title_ar}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Lock Team Accusation + Proceed */}
              <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
                <button
                  type="button"
                  disabled={!draftSuspect || !draftEvidence}
                  onClick={handleLockTeamAccusation}
                  className="game-btn-violet flex items-center gap-2.5 px-6 py-3 rounded-2xl text-base font-black cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Gavel className="w-5 h-5 text-[#F5C451]" />
                  <span>قفل وتثبيت اتهام {currentTeamName} نهائيًا</span>
                </button>

                <button
                  type="button"
                  disabled={!bothReady}
                  onClick={() => {
                    sfx.playDramaReveal();
                    onRevealTruth();
                  }}
                  className="game-btn-gold flex items-center gap-2.5 px-8 py-3.5 rounded-2xl text-lg font-black cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
                >
                  <span>كشف الحقيقة النهائية!</span>
                  <ArrowLeft className="w-5 h-5" />
                </button>
              </div>
            </>
          )}
        </motion.section>
      </main>
    </div>
  );
};
