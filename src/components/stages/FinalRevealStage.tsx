import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Eye,
  Gem,
  ShieldAlert,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  CASE_01_ROYAL_JEWEL,
  CaseBlueprint,
  getCaseSuspect,
  getInvestigationEvidence,
} from '../../data/case01';
import { TeamAccusation } from '../../types/game';
import { DetectiveImage } from '../DetectiveImage';
import { sfx } from '../../utils/sfx';

interface FinalRevealStageProps {
  caseBlueprint?: CaseBlueprint;
  redTeamName: string;
  blueTeamName: string;
  trueAnswerBonus: number;
  redAccusation: TeamAccusation | null;
  blueAccusation: TeamAccusation | null;
  onContinueToResults: () => void;
}

type RevealTab = 'truth' | 'evidence6' | 'timeline';

export const FinalRevealStage: React.FC<FinalRevealStageProps> = ({
  caseBlueprint = CASE_01_ROYAL_JEWEL,
  redTeamName,
  blueTeamName,
  trueAnswerBonus,
  redAccusation,
  blueAccusation,
  onContinueToResults,
}) => {
  const [activeTab, setActiveTab] = useState<RevealTab>('truth');

  useEffect(() => {
    setActiveTab('truth');
    sfx.playDramaReveal();
  }, [caseBlueprint.case_id]);

  const culpritId = caseBlueprint.case_truth.culprit_id;
  const redCorrect = redAccusation?.suspectId === culpritId;
  const blueCorrect = blueAccusation?.suspectId === culpritId;
  const finalRevealEv = caseBlueprint.finalRevealEvidence;

  return (
    <div className="relative w-full min-h-screen detective-room-bg flex flex-col justify-between overflow-hidden">
      <div className="absolute inset-0 detective-grid-overlay pointer-events-none" />

      {/* Top Header */}
      <header className="relative z-20 flex flex-wrap items-center justify-between gap-3 px-6 md:px-10 py-3.5 border-b border-white/10 bg-[#0B1020]/90 backdrop-blur-md">
        <div className="flex items-center gap-2 text-[#F5C451] font-black text-base md:text-lg">
          <ShieldAlert className="w-5 h-5" />
          <span>FINAL REVEAL · كشف الحقيقة الكاملة</span>
        </div>

        {/* Section Tabs */}
        <div className="flex items-center gap-1.5 bg-[#10172A] p-1 rounded-xl border border-white/15">
          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              setActiveTab('truth');
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs md:text-sm font-black transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'truth'
                ? 'bg-[#F5C451] text-[#10172A]'
                : 'text-white/75 hover:text-white'
            }`}
          >
            الحقيقة والحكم النهائي
          </button>
          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              setActiveTab('evidence6');
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs md:text-sm font-black transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'evidence6'
                ? 'bg-[#F5C451] text-[#10172A]'
                : 'text-white/75 hover:text-white'
            }`}
          >
            {caseBlueprint.revealTabTitleAr}
          </button>
          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              setActiveTab('timeline');
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs md:text-sm font-black transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'timeline'
                ? 'bg-[#F5C451] text-[#10172A]'
                : 'text-white/75 hover:text-white'
            }`}
          >
            التسلسل الزمني للأحداث
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            sfx.playTransition();
            onContinueToResults();
          }}
          className="game-btn-gold flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm md:text-base font-black cursor-pointer whitespace-nowrap"
        >
          <span>النتيجة النهائية والفائز</span>
          <ArrowLeft className="w-4 h-4" />
        </button>
      </header>

      {/* Main Reveal Arena */}
      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 md:px-8 py-5 flex flex-col gap-5">
        {activeTab === 'truth' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch"
          >
            {/* Official Reveal Graphic */}
            <div className="lg:col-span-7 rounded-3xl overflow-hidden border-2 border-[#F5C451]/60 bg-[#0B1020] shadow-2xl flex flex-col items-center justify-center relative">
              <img
                src={caseBlueprint.revealBoardSrc}
                alt={caseBlueprint.revealBoardAltAr}
                className="w-full h-full max-h-[500px] object-contain"
                draggable={false}
              />

              {caseBlueprint.revealFounder && (
                <div className="w-full p-4 bg-[#0B1020]/95 border-t border-white/10 flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-cyan-400/60 shrink-0 bg-white">
                    <DetectiveImage
                      src={caseBlueprint.revealFounder.imageSrc}
                      alt={caseBlueprint.revealFounder.name_ar}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-black text-cyan-300">
                      {caseBlueprint.revealFounder.name_ar} · {caseBlueprint.revealFounder.role_ar}
                    </p>
                    <p className="text-xs sm:text-sm font-bold text-white/90 leading-relaxed line-clamp-2 mt-0.5">
                      {caseBlueprint.revealFounder.fullRecordingText}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Truth Breakdown & Team Verdicts */}
            <div className="lg:col-span-5 game-panel rounded-3xl p-5 md:p-6 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="border-b border-white/10 pb-3">
                  <p className="text-xs font-extrabold text-[#EF4444]">
                    {caseBlueprint.revealCulpritHeadingAr}
                  </p>
                  <h3 className="text-2xl md:text-3xl font-black text-white">
                    {caseBlueprint.case_truth.culprit_name_ar}
                  </h3>
                </div>

                <div className="rounded-2xl bg-[#0B1020]/90 border border-white/15 p-4 space-y-1.5">
                  <p className="text-xs font-extrabold text-[#F5C451]">
                    {caseBlueprint.revealMethodHeadingAr}
                  </p>
                  <p className="text-sm md:text-base font-bold text-white/90 leading-relaxed">
                    {caseBlueprint.case_truth.method_summary}
                  </p>
                  <p className="text-xs font-bold text-[#93C5FD] pt-1">
                    {caseBlueprint.case_truth.accomplice_status}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    sfx.playEvidenceUnlock();
                    setActiveTab('evidence6');
                  }}
                  className="w-full rounded-2xl bg-[#673AB7]/25 hover:bg-[#673AB7]/40 border border-[#F5C451]/45 p-3.5 flex items-center justify-between gap-3 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 text-right">
                    <Gem className="w-5 h-5 text-[#F5C451] shrink-0" />
                    <div>
                      <p className="text-sm font-black text-white">
                        عرض {caseBlueprint.revealTabTitleAr}
                      </p>
                      <p className="text-xs font-bold text-white/75">
                        {caseBlueprint.case_truth.final_location}
                      </p>
                    </div>
                  </div>
                  <Eye className="w-5 h-5 text-[#F5C451] shrink-0" />
                </button>
              </div>

              {/* Team Accusation Results */}
              <div className="space-y-2 pt-2 border-t border-white/10">
                <p className="text-xs font-extrabold text-white/70">نتيجة اتهام الفريقين</p>

                <div
                  className={`rounded-2xl p-3 border flex items-center justify-between gap-3 ${
                    redCorrect
                      ? 'bg-[#064E3B]/70 border-[#10B981]'
                      : 'bg-[#450A0A]/70 border-[#EF4444]/70'
                  }`}
                >
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-sm font-black text-white truncate">{redTeamName}</p>
                    <p className="text-xs font-bold text-white/85">
                      اتهم:{' '}
                      {redAccusation
                        ? getCaseSuspect(redAccusation.suspectId, caseBlueprint.case_id)?.name_ar
                        : '—'}
                    </p>
                    {redAccusation && (
                      <p className="text-[11px] font-semibold text-white/65 truncate">
                        الدليل المساند:{' '}
                        {getInvestigationEvidence(
                          redAccusation.evidenceId,
                          caseBlueprint.case_id
                        )?.title_ar ?? '—'}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 font-black text-sm shrink-0">
                    {redCorrect ? (
                      <>
                        <CheckCircle2 className="w-5 h-5 text-[#34D399]" />
                        <span className="text-[#34D399] tabular-nums">
                          +{trueAnswerBonus} نقطة
                        </span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-5 h-5 text-[#F87171]" />
                        <span className="text-[#F87171] tabular-nums">0</span>
                      </>
                    )}
                  </div>
                </div>

                <div
                  className={`rounded-2xl p-3 border flex items-center justify-between gap-3 ${
                    blueCorrect
                      ? 'bg-[#064E3B]/70 border-[#10B981]'
                      : 'bg-[#450A0A]/70 border-[#EF4444]/70'
                  }`}
                >
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-sm font-black text-white truncate">{blueTeamName}</p>
                    <p className="text-xs font-bold text-white/85">
                      اتهم:{' '}
                      {blueAccusation
                        ? getCaseSuspect(blueAccusation.suspectId, caseBlueprint.case_id)?.name_ar
                        : '—'}
                    </p>
                    {blueAccusation && (
                      <p className="text-[11px] font-semibold text-white/65 truncate">
                        الدليل المساند:{' '}
                        {getInvestigationEvidence(
                          blueAccusation.evidenceId,
                          caseBlueprint.case_id
                        )?.title_ar ?? '—'}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 font-black text-sm shrink-0">
                    {blueCorrect ? (
                      <>
                        <CheckCircle2 className="w-5 h-5 text-[#34D399]" />
                        <span className="text-[#34D399] tabular-nums">
                          +{trueAnswerBonus} نقطة
                        </span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-5 h-5 text-[#F87171]" />
                        <span className="text-[#F87171] tabular-nums">0</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'evidence6' && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="game-panel rounded-3xl p-5 md:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
          >
            <div className="lg:col-span-7 rounded-2xl overflow-hidden border-2 border-[#F5C451]/60 bg-[#0B1020]">
              <img
                src={finalRevealEv.imageSrc}
                alt={finalRevealEv.title_ar}
                className="w-full max-h-[460px] object-contain"
                draggable={false}
              />
            </div>
            <div className="lg:col-span-5 space-y-4">
              <div className="space-y-1">
                <p className="text-xs font-extrabold text-[#F5C451]">
                  {finalRevealEv.strength}
                </p>
                <h3 className="text-2xl md:text-3xl font-black text-white">
                  {finalRevealEv.title_ar}
                </h3>
              </div>
              <p className="text-base md:text-lg font-bold text-white/95 leading-relaxed">
                {finalRevealEv.description_ar}
              </p>

              {caseBlueprint.revealFounder && (
                <div className="rounded-2xl bg-cyan-950/45 border border-cyan-400/40 p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black text-cyan-300">
                      التسجيل الصوتي الكامل من داخل الخزنة
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playTapeClip();
                        sfx.speakArabicOffline(caseBlueprint.revealFounder?.fullRecordingText || '');
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/35 text-[11px] font-black text-cyan-200 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>قراءة التسجيل</span>
                    </button>
                  </div>
                  <p className="text-sm font-bold text-white leading-relaxed">
                    {caseBlueprint.revealFounder.fullRecordingText}
                  </p>
                </div>
              )}

              <div className="rounded-2xl bg-[#0B1020]/90 border border-white/15 p-4 space-y-1">
                <p className="text-xs font-extrabold text-[#93C5FD]">الدافع والهدف الحقيقي</p>
                <p className="text-sm md:text-base font-bold text-white/90">
                  {caseBlueprint.case_truth.motive}
                </p>
                {caseBlueprint.revealFounder && (
                  <p className="text-xs font-black text-[#F5C451] pt-2">
                    {caseBlueprint.revealFounder.closingQuote}
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'timeline' && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="game-panel rounded-3xl p-6 space-y-4"
          >
            <div className="flex items-center gap-2 text-[#F5C451] font-black text-lg border-b border-white/10 pb-3">
              <Clock className="w-5 h-5" />
              <span>التسلسل الزمني الكامل — {caseBlueprint.title_ar}</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {caseBlueprint.timeline.map((step, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl bg-[#0B1020]/90 border border-white/15 p-4 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-black text-[#F5C451] tabular-nums">
                      {step.time}
                    </span>
                    <span className="text-xs font-bold text-white/45 tabular-nums">
                      0{idx + 1}
                    </span>
                  </div>
                  <p className="text-sm md:text-base font-bold text-white leading-relaxed">
                    {step.event_ar}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
};
