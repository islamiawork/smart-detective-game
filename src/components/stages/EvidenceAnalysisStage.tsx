import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  Lock,
  PlusCircle,
  Search,
  Unlock,
  Volume2,
  X,
} from 'lucide-react';
import { CASE_01_ROYAL_JEWEL, CaseBlueprint } from '../../data/case01';
import { CaseEvidence, EvidenceId, TeamId } from '../../types/game';
import { sfx } from '../../utils/sfx';

interface EvidenceAnalysisStageProps {
  caseBlueprint?: CaseBlueprint;
  redTeamName: string;
  blueTeamName: string;
  analysisPoints: number;
  unlockedEvidenceIds: EvidenceId[];
  onUnlockEvidence: (id: EvidenceId) => void;
  onUnlockAllInvestigation: () => void;
  onAwardAnalysisPoints: (team: TeamId) => void;
  onContinue: () => void;
  onBack: () => void;
}

export const EvidenceAnalysisStage: React.FC<EvidenceAnalysisStageProps> = ({
  caseBlueprint = CASE_01_ROYAL_JEWEL,
  redTeamName,
  blueTeamName,
  analysisPoints,
  unlockedEvidenceIds,
  onUnlockEvidence,
  onUnlockAllInvestigation,
  onAwardAnalysisPoints,
  onContinue,
  onBack,
}) => {
  const investigationItems = caseBlueprint.investigationEvidence;
  const [selectedId, setSelectedId] = useState<EvidenceId>(investigationItems[0].id);
  const [zoomedEvidence, setZoomedEvidence] = useState<CaseEvidence | null>(null);
  const [awardNotice, setAwardNotice] = useState<string | null>(null);

  useEffect(() => {
    setSelectedId(investigationItems[0].id);
    setZoomedEvidence(null);
  }, [caseBlueprint.case_id, investigationItems]);

  const selectedEvidence =
    investigationItems.find((e) => e.id === selectedId) ?? investigationItems[0];
  const isSelectedUnlocked = unlockedEvidenceIds.includes(selectedEvidence.id);
  const unlockedCount = investigationItems.filter((e) =>
    unlockedEvidenceIds.includes(e.id)
  ).length;
  const totalCount = investigationItems.length;

  const grantAnalysis = (team: TeamId) => {
    if (analysisPoints <= 0) return;
    sfx.playCorrect();
    onAwardAnalysisPoints(team);
    const name = team === 'red' ? redTeamName : blueTeamName;
    setAwardNotice(`+${analysisPoints} نقاط تحليل لصالح ${name}`);
    window.setTimeout(() => setAwardNotice(null), 2600);
  };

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
          <span>العودة للاستجواب</span>
        </button>

        <div className="text-center">
          <p className="text-xs font-bold text-[#F5C451]">
            غرفة تحليل الأدلة · EVIDENCE ANALYSIS
          </p>
          <h2 className="text-lg md:text-2xl font-black text-white">
            تحليل القرائن والأدلة ({totalCount} أدلة — {caseBlueprint.title_ar})
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs md:text-sm font-bold text-[#F5C451] tabular-nums">
            الأدلة المتاحة: {unlockedCount} / {totalCount}
          </span>
          {unlockedCount < totalCount && (
            <button
              type="button"
              onClick={() => {
                sfx.playEvidenceUnlock();
                onUnlockAllInvestigation();
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#673AB7]/80 hover:bg-[#673AB7] border border-[#9575CD]/50 text-xs font-bold text-white cursor-pointer whitespace-nowrap"
            >
              <Unlock className="w-3.5 h-3.5 text-[#F5C451]" />
              <span>فتح باقي الأدلة</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 md:px-8 py-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Sidebar: Evidence Cards + Secret Final Slot */}
        <section className="lg:col-span-5 flex flex-col gap-3">
          <div className="grid grid-cols-1 gap-2.5 max-h-[60vh] overflow-y-auto pl-1">
            {investigationItems.map((item) => {
              const unlocked = unlockedEvidenceIds.includes(item.id);
              const active = item.id === selectedEvidence.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    sfx.playClick();
                    setSelectedId(item.id);
                  }}
                  className={`rounded-2xl p-3.5 border-2 text-right flex items-center justify-between gap-3 transition-all cursor-pointer ${
                    active
                      ? 'bg-gradient-to-l from-[#24325B] to-[#131C36] border-[#F5C451] shadow-[0_0_24px_rgba(245,196,81,0.22)]'
                      : unlocked
                      ? 'bg-[#19233D]/80 border-white/15 hover:border-[#F5C451]/55'
                      : 'bg-[#10172A]/75 border-white/10 opacity-80 hover:border-white/30'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center font-black text-lg tabular-nums shrink-0 ${
                        unlocked
                          ? 'bg-[#F5C451] text-[#10172A]'
                          : 'bg-white/10 text-white/50'
                      }`}
                    >
                      {item.number}
                    </div>
                    <div className="min-w-0">
                      <p className="text-base font-black text-white truncate">
                        {item.title_ar}
                      </p>
                      <p className="text-xs font-bold text-[#F5C451]/85">
                        {unlocked ? item.strength : 'مغلق — لم يُفتح أثناء الأسئلة'}
                      </p>
                    </div>
                  </div>

                  {unlocked ? (
                    <CheckCircle2 className="w-5 h-5 text-[#34D399] shrink-0" />
                  ) : (
                    <Lock className="w-5 h-5 text-white/45 shrink-0" />
                  )}
                </button>
              );
            })}

            {/* Strictly Locked Final Reveal Slot */}
            <div className="rounded-2xl p-3.5 border border-dashed border-[#F5C451]/35 bg-[#0B1020]/70 flex items-center justify-between gap-3 opacity-85">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center font-black text-lg text-[#F5C451] tabular-nums shrink-0">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-black text-white/85">
                    {caseBlueprint.secretSlotTitleAr}
                  </p>
                  <p className="text-xs font-bold text-[#F5C451]/80">
                    {caseBlueprint.secretSlotSubtitleAr}
                  </p>
                </div>
              </div>
              <Lock className="w-5 h-5 text-[#F5C451]/70 shrink-0" />
            </div>
          </div>

          {/* Teacher Analysis Bonus Bar */}
          {analysisPoints > 0 && (
            <div className="rounded-2xl bg-[#0B1020]/85 border border-white/15 p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs font-black text-[#F5C451]">
                <span>تقييم المعلم لتحليل الفريقين</span>
                {awardNotice && <span className="text-emerald-300">{awardNotice}</span>}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => grantAnalysis('red')}
                  className="px-3 py-2 rounded-xl bg-[#E11D48]/25 hover:bg-[#E11D48]/40 border border-rose-400/45 text-xs font-black text-rose-100 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>+{analysisPoints} {redTeamName}</span>
                </button>
                <button
                  type="button"
                  onClick={() => grantAnalysis('blue')}
                  className="px-3 py-2 rounded-xl bg-[#2563EB]/25 hover:bg-[#2563EB]/40 border border-blue-400/45 text-xs font-black text-blue-100 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>+{analysisPoints} {blueTeamName}</span>
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Active Evidence Visual & Forensic Analysis Panel */}
        <section className="lg:col-span-7 game-panel rounded-3xl p-5 md:p-6 flex flex-col justify-between gap-5">
          {isSelectedUnlocked ? (
            <motion.div
              key={selectedEvidence.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="flex flex-col gap-4 flex-1"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                <div>
                  <span className="text-xs font-extrabold text-[#F5C451]">
                    الدليل رقم {selectedEvidence.number} · {selectedEvidence.strength}
                  </span>
                  <h3 className="text-2xl font-black text-white">
                    {selectedEvidence.title_ar}
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  {selectedEvidence.audioQuote && (
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playTapeClip();
                        sfx.speakArabicOffline(selectedEvidence.audioQuote || '');
                      }}
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/50 text-xs font-black text-cyan-200 cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" />
                      <span>سماع التسجيل</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      sfx.playClick();
                      setZoomedEvidence(selectedEvidence);
                    }}
                    className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white cursor-pointer"
                  >
                    <Eye className="w-4 h-4 text-[#F5C451]" />
                    <span>تكبير بطاقة الدليل</span>
                  </button>
                </div>
              </div>

              {/* Individual Evidence Card Image */}
              <div
                onClick={() => {
                  sfx.playClick();
                  setZoomedEvidence(selectedEvidence);
                }}
                className="relative rounded-2xl overflow-hidden border border-[#F5C451]/40 bg-[#0B1020] cursor-pointer group max-h-[290px] flex items-center justify-center"
              >
                <img
                  src={selectedEvidence.imageSrc}
                  alt={selectedEvidence.title_ar}
                  className="w-full h-full max-h-[290px] object-contain transition-transform duration-200 group-hover:scale-[1.02]"
                  draggable={false}
                />
              </div>

              {selectedEvidence.audioQuote && (
                <div className="rounded-xl bg-cyan-950/50 border border-cyan-400/35 px-4 py-2.5 text-center text-sm font-black text-cyan-200">
                  التسجيل الملتقط: «{selectedEvidence.audioQuote}»
                </div>
              )}

              {/* Authoritative Forensic Text */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="rounded-2xl bg-[#0B1020]/90 border border-white/15 p-4 space-y-1">
                  <p className="text-xs font-extrabold text-[#93C5FD]">ملخص الدليل</p>
                  <p className="text-sm md:text-base font-bold text-white leading-relaxed">
                    {selectedEvidence.player_text_ar}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#673AB7]/20 border border-[#9575CD]/40 p-4 space-y-1">
                  <p className="text-xs font-extrabold text-[#C4B5FD]">التحليل المنطقي</p>
                  <p className="text-sm md:text-base font-bold text-white/90 leading-relaxed">
                    {selectedEvidence.logic_note}
                  </p>
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center gap-4 py-10">
              <div className="w-20 h-20 rounded-3xl bg-white/5 border border-[#F5C451]/35 flex items-center justify-center">
                <Lock className="w-10 h-10 text-[#F5C451]" />
              </div>
              <div className="space-y-2 max-w-md">
                <h3 className="text-2xl font-black text-white">
                  الدليل {selectedEvidence.number}: {selectedEvidence.title_ar} مقفل
                </h3>
                <p className="text-sm md:text-base text-white/75 font-semibold">
                  لم يُفتح هذا الدليل خلال جولات الأسئلة. يمكنك فتحه الآن للمراجعة الصفية قبل الانتقال إلى مرحلة الاتهام.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  sfx.playEvidenceUnlock();
                  onUnlockEvidence(selectedEvidence.id);
                }}
                className="game-btn-violet flex items-center gap-2 px-6 py-3 rounded-2xl text-base font-black cursor-pointer"
              >
                <Search className="w-5 h-5 text-[#F5C451]" />
                <span>فتح وفحص الدليل {selectedEvidence.number}</span>
              </button>
            </div>
          )}

          {/* Continue to Accusation */}
          <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs md:text-sm font-bold text-white/70">
              ناقش الفريقين في ربط الأدلة الـ {totalCount} بالمشتبه بهم قبل إعلان الاتهام
            </p>
            <button
              type="button"
              onClick={() => {
                sfx.playTransition();
                onContinue();
              }}
              className="game-btn-gold flex items-center gap-2.5 px-7 py-3.5 rounded-2xl text-lg font-black cursor-pointer whitespace-nowrap"
            >
              <span>الانتقال إلى مرحلة الاتهام</span>
              <ArrowLeft className="w-5 h-5" />
            </button>
          </div>
        </section>
      </main>

      {/* Zoomed Evidence Modal */}
      {zoomedEvidence && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setZoomedEvidence(null)}
        >
          <div
            className="game-panel rounded-3xl max-w-4xl w-full overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-3.5 border-b border-white/10 flex items-center justify-between bg-[#0B1020]/90">
              <h4 className="text-lg font-black text-[#F5C451]">
                الدليل {zoomedEvidence.number}: {zoomedEvidence.title_ar}
              </h4>
              <button
                type="button"
                onClick={() => setZoomedEvidence(null)}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 bg-[#0B1020] flex flex-col items-center gap-3">
              <img
                src={zoomedEvidence.imageSrc}
                alt={zoomedEvidence.title_ar}
                className="w-full max-h-[72vh] object-contain rounded-2xl"
              />
              <p className="text-sm md:text-base font-bold text-white/90 text-center">
                {zoomedEvidence.description_ar}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
