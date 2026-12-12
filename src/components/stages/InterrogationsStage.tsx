import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  Home,
  LayoutGrid,
  MessageSquareQuote,
  Search,
  X,
} from 'lucide-react';
import { GAME_ASSETS } from '../../constants/assets';
import { CASE_01_ROYAL_JEWEL, CaseBlueprint } from '../../data/case01';
import { SuspectId } from '../../types/game';
import { DetectiveImage } from '../DetectiveImage';
import { sfx } from '../../utils/sfx';

interface InterrogationsStageProps {
  caseBlueprint?: CaseBlueprint;
  onContinue: () => void;
  onExitToMenu: () => void;
}

export const InterrogationsStage: React.FC<InterrogationsStageProps> = ({
  caseBlueprint = CASE_01_ROYAL_JEWEL,
  onContinue,
  onExitToMenu,
}) => {
  const [activeId, setActiveId] = useState<SuspectId>(caseBlueprint.suspects[0].id);
  const [reviewedIds, setReviewedIds] = useState<SuspectId[]>([
    caseBlueprint.suspects[0].id,
  ]);
  const [summaryOpen, setSummaryOpen] = useState(false);

  useEffect(() => {
    setActiveId(caseBlueprint.suspects[0].id);
    setReviewedIds([caseBlueprint.suspects[0].id]);
    setSummaryOpen(false);
  }, [caseBlueprint]);

  const activeSuspect =
    caseBlueprint.suspects.find((s) => s.id === activeId) ?? caseBlueprint.suspects[0];

  const backdropSrc = activeSuspect.backdropSrc ?? caseBlueprint.setting.crimeSceneSrc;
  const totalEvidenceCount = caseBlueprint.investigationEvidence.length;

  const handleSelectSuspect = (id: SuspectId) => {
    sfx.playClick();
    setActiveId(id);
    setReviewedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  return (
    <div className="relative w-full min-h-screen detective-room-bg flex flex-col justify-between overflow-hidden">
      {/* Subtle scene backdrop */}
      <div className="absolute inset-0 pointer-events-none">
        <img
          src={backdropSrc}
          alt=""
          aria-hidden="true"
          className="w-full h-full object-cover opacity-15 blur-[3px]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B1020]/90 via-[#10172A]/85 to-[#0B1020]/95" />
      </div>

      {/* Header */}
      <header className="relative z-20 flex flex-wrap items-center justify-between gap-3 px-6 md:px-10 py-3.5 border-b border-white/10 bg-[#0B1020]/85 backdrop-blur-md">
        <button
          type="button"
          onClick={() => {
            sfx.playClick();
            onExitToMenu();
          }}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-sm font-bold text-white transition-colors cursor-pointer whitespace-nowrap"
        >
          <Home className="w-4 h-4 text-[#F5C451]" />
          <span>القائمة الرئيسية</span>
        </button>

        <div className="text-center">
          <p className="text-xs font-bold text-[#F5C451]">
            غرفة الاستجواب · INTERROGATIONS
          </p>
          <h2 className="text-lg md:text-2xl font-black text-white">
            استجواب المشتبه بهم الأربعة
          </h2>
        </div>

        <button
          type="button"
          onClick={() => {
            sfx.playClick();
            setSummaryOpen(true);
          }}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#673AB7]/80 hover:bg-[#673AB7] border border-[#9575CD]/50 text-sm font-bold text-white transition-colors cursor-pointer whitespace-nowrap"
        >
          <LayoutGrid className="w-4 h-4 text-[#F5C451]" />
          <span>ملخص الاستجوابات الأربعة</span>
        </button>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 md:px-8 py-5 flex flex-col justify-center gap-5">
        {/* Suspect Selector Tabs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {caseBlueprint.suspects.map((suspect) => {
            const isActive = suspect.id === activeId;
            const isReviewed = reviewedIds.includes(suspect.id);
            return (
              <button
                key={suspect.id}
                type="button"
                onClick={() => handleSelectSuspect(suspect.id)}
                className={`rounded-2xl p-3 border-2 flex items-center gap-3 text-right transition-all cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-l from-[#24325B] to-[#131C36] border-[#F5C451] shadow-[0_0_24px_rgba(245,196,81,0.28)]'
                    : 'bg-[#19233D]/75 border-white/15 hover:border-[#F5C451]/55'
                }`}
              >
                <div className="w-14 h-14 rounded-xl bg-white p-1 flex items-center justify-center shrink-0 overflow-hidden">
                  <DetectiveImage
                    src={suspect.portraitSrc}
                    alt={suspect.name_ar}
                    className="h-full w-auto object-contain"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-black text-white text-sm md:text-base truncate">
                      {suspect.name_ar}
                    </span>
                    {isReviewed && (
                      <CheckCircle2 className="w-4 h-4 text-[#34D399] shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-[#F5C451]/85 font-semibold truncate">
                    {suspect.role_ar}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Suspect Interrogation File */}
        <motion.div
          key={activeSuspect.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="game-panel rounded-3xl p-5 md:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
        >
          {/* Unified Clean Individual Portrait */}
          <div className="lg:col-span-4 flex flex-col items-center gap-3">
            <div className="w-full max-w-[280px] h-64 sm:h-72 rounded-3xl bg-gradient-to-b from-white to-slate-100 p-3 flex items-center justify-center shadow-2xl border-2 border-[#F5C451]/50">
              <DetectiveImage
                src={activeSuspect.portraitSrc}
                alt={activeSuspect.name_ar}
                className="h-full w-auto object-contain"
              />
            </div>
            <div className="text-center">
              <h3 className="text-2xl font-black text-white">{activeSuspect.name_ar}</h3>
              <p className="text-sm font-bold text-[#F5C451]">{activeSuspect.role_ar}</p>
            </div>
          </div>

          {/* Interrogation Dialogue & Assessment */}
          <div className="lg:col-span-8 flex flex-col gap-4">
            {/* Suspect Statement */}
            <div className="rounded-2xl bg-[#0B1020]/90 border border-white/15 p-5 space-y-2">
              <div className="flex items-center gap-2 text-[#93C5FD] font-black text-sm">
                <MessageSquareQuote className="w-5 h-5" />
                <span>أقوال المشتبه به</span>
              </div>
              <p className="text-lg md:text-xl font-bold text-white leading-relaxed">
                «{activeSuspect.statement_ar}»
              </p>
            </div>

            {/* Investigator Question */}
            <div className="rounded-2xl bg-[#1E2949]/85 border border-[#F5C451]/45 p-5 space-y-2">
              <div className="flex items-center gap-2 text-[#F5C451] font-black text-sm">
                <Search className="w-5 h-5" />
                <span>سؤال المحقق الموجّه</span>
              </div>
              <p className="text-base md:text-lg font-extrabold text-white/95 leading-relaxed">
                {activeSuspect.question_ar}
              </p>
            </div>

            {/* Investigator Note */}
            <div className="rounded-2xl bg-[#673AB7]/20 border border-[#9575CD]/40 p-4 flex items-start gap-3">
              <ClipboardList className="w-5 h-5 text-[#C4B5FD] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-extrabold text-[#C4B5FD] mb-0.5">
                  ملاحظة التحقيق الأولية
                </p>
                <p className="text-sm md:text-base font-bold text-white/90">
                  {activeSuspect.assessment_ar}
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Bottom Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm font-bold text-white/75 tabular-nums">
            تم استعراض {reviewedIds.length} من {caseBlueprint.suspects.length} ملفات استجواب · انتقل لتحليل الأدلة ({totalEvidenceCount})
          </p>

          <button
            type="button"
            onClick={() => {
              sfx.playTransition();
              onContinue();
            }}
            className="game-btn-gold flex items-center gap-2.5 px-8 py-3.5 rounded-2xl text-lg font-black cursor-pointer whitespace-nowrap"
          >
            <span>غرفة تحليل الأدلة (1–{totalEvidenceCount})</span>
            <ArrowLeft className="w-5 h-5" />
          </button>
        </div>
      </main>

      {/* Summary Modal */}
      {summaryOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="game-panel rounded-3xl max-w-5xl w-full max-h-[92vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-[#0B1020]/90">
              <h3 className="text-lg md:text-xl font-black text-[#F5C451]">
                ملخص استجوابات قضية {caseBlueprint.title_ar}
              </h3>
              <button
                type="button"
                onClick={() => {
                  sfx.playClick();
                  setSummaryOpen(false);
                }}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 sm:p-6 overflow-y-auto bg-[#0B1020]">
              {caseBlueprint.case_id === 'case01' ? (
                <div className="flex items-center justify-center">
                  <img
                    src={GAME_ASSETS.interrogationSummary}
                    alt="ملخص استجوابات سرقة الجوهرة الملكية"
                    className="w-full h-auto max-h-[75vh] object-contain rounded-2xl"
                  />
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {caseBlueprint.suspects.map((s) => (
                    <div
                      key={s.id}
                      className="rounded-2xl bg-[#131C36] border border-white/15 p-4 flex items-start gap-3.5"
                    >
                      <div className="w-16 h-16 rounded-xl bg-white p-1 shrink-0 flex items-center justify-center overflow-hidden">
                        <DetectiveImage
                          src={s.portraitSrc}
                          alt={s.name_ar}
                          className="h-full w-auto object-contain"
                        />
                      </div>
                      <div className="space-y-1 min-w-0">
                        <h4 className="font-black text-white text-base">{s.name_ar}</h4>
                        <p className="text-xs font-bold text-[#F5C451]">{s.role_ar}</p>
                        <p className="text-xs text-white/85 leading-relaxed">
                          «{s.statement_ar}»
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
