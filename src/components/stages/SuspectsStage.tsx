import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, UserCheck, Users } from 'lucide-react';
import { CASE_01_ROYAL_JEWEL, CaseBlueprint } from '../../data/case01';
import { SuspectId } from '../../types/game';
import { DetectiveImage } from '../DetectiveImage';
import { sfx } from '../../utils/sfx';

interface SuspectsStageProps {
  caseBlueprint?: CaseBlueprint;
  onContinue: () => void;
  onBack: () => void;
}

export const SuspectsStage: React.FC<SuspectsStageProps> = ({
  caseBlueprint = CASE_01_ROYAL_JEWEL,
  onContinue,
  onBack,
}) => {
  const [selectedSuspectId, setSelectedSuspectId] = useState<SuspectId>(
    caseBlueprint.suspects[0].id
  );

  useEffect(() => {
    setSelectedSuspectId(caseBlueprint.suspects[0].id);
  }, [caseBlueprint]);

  const selectedSuspect =
    caseBlueprint.suspects.find((s) => s.id === selectedSuspectId) ??
    caseBlueprint.suspects[0];

  const backdropSrc = selectedSuspect.backdropSrc ?? caseBlueprint.setting.crimeSceneSrc;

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

      {/* Top Header */}
      <header className="relative z-20 flex items-center justify-between px-6 md:px-10 py-3.5 border-b border-white/10 bg-[#0B1020]/85 backdrop-blur-md">
        <button
          type="button"
          onClick={() => {
            sfx.playClick();
            onBack();
          }}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-sm font-bold text-white transition-colors cursor-pointer whitespace-nowrap"
        >
          <ArrowRight className="w-4 h-4 text-[#F5C451]" />
          <span>العودة لمسرح القضية</span>
        </button>

        <div className="text-center">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F5C451]">
            <Users className="w-4 h-4" />
            <span>قائمة المشتبه بهم الأربعة · SUSPECTS</span>
          </div>
          <h2 className="text-lg md:text-2xl font-black text-white">
            تعرّف على الشخصيات المشتبه بها في القضية
          </h2>
        </div>

        <div className="text-xs md:text-sm font-bold text-white/75 whitespace-nowrap">
          {caseBlueprint.suspects.length} مشتبه بهم
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 md:px-8 py-5 flex flex-col justify-center gap-5">
        {/* 4 Individual Suspect Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {caseBlueprint.suspects.map((suspect, idx) => {
            const isSelected = suspect.id === selectedSuspectId;
            return (
              <motion.button
                key={suspect.id}
                type="button"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
                onClick={() => {
                  sfx.playClick();
                  setSelectedSuspectId(suspect.id);
                }}
                className={`rounded-3xl p-4 flex flex-col items-center text-center gap-3 transition-all cursor-pointer border-2 ${
                  isSelected
                    ? 'bg-gradient-to-b from-[#233159] to-[#121B33] border-[#F5C451] shadow-[0_0_32px_rgba(245,196,81,0.28)] -translate-y-1'
                    : 'bg-[#19233D]/80 border-white/15 hover:border-[#F5C451]/60'
                }`}
              >
                <div className="w-full h-48 sm:h-56 md:h-64 rounded-2xl bg-gradient-to-b from-white to-slate-100 p-2 flex items-center justify-center overflow-hidden shadow-inner">
                  <DetectiveImage
                    src={suspect.portraitSrc}
                    alt={suspect.name_ar}
                    className="h-full w-auto object-contain"
                  />
                </div>

                <div className="space-y-1">
                  <h3 className="text-lg md:text-xl font-black text-white">{suspect.name_ar}</h3>
                  <p className="text-xs md:text-sm font-bold text-[#F5C451]/90">
                    {suspect.role_ar}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Selected Suspect Dossier Strip */}
        <div className="game-panel rounded-3xl p-5 md:p-6 flex flex-col md:flex-row items-center justify-between gap-5">
          <div className="flex items-start gap-4 text-right">
            <div className="w-12 h-12 rounded-2xl bg-[#F5C451]/15 border border-[#F5C451]/40 flex items-center justify-center shrink-0">
              <UserCheck className="w-6 h-6 text-[#F5C451]" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="text-xl font-black text-white">{selectedSuspect.name_ar}</h4>
                <span className="text-sm font-bold text-[#F5C451]">
                  · {selectedSuspect.role_ar}
                </span>
              </div>
              <p className="text-sm md:text-base text-white/85 font-semibold leading-relaxed">
                {selectedSuspect.visual_identity}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              sfx.playTransition();
              onContinue();
            }}
            className="game-btn-gold flex items-center gap-2.5 px-8 py-3.5 rounded-2xl text-lg font-black cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>بدء التحدي وجمع الأدلة</span>
            <ArrowLeft className="w-5 h-5" />
          </button>
        </div>
      </main>
    </div>
  );
};
