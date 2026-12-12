import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Building2, Clock, Film, HelpCircle, Lock, MapPin, ShieldAlert, X } from 'lucide-react';
import { GAME_ASSETS } from '../../constants/assets';
import { CASE_02_OPENING } from '../../data/case02';
import { sfx } from '../../utils/sfx';

interface Case02OpeningStageProps {
  showStageInfoBar?: boolean;
  onStartInvestigation: () => void;
}

export const Case02OpeningStage: React.FC<Case02OpeningStageProps> = ({
  showStageInfoBar = true,
  onStartInvestigation,
}) => {
  const [sceneIndex, setSceneIndex] = useState<0 | 1>(0);
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const currentScene = CASE_02_OPENING.scenes[sceneIndex];

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSceneIndex(1);
    }, 4500);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="space-y-6">
      {/* Cinematic Wide Scene Showcase */}
      <div className="relative rounded-3xl overflow-hidden border border-cyan-400/30 bg-[#080D1B] shadow-[0_24px_60px_rgba(0,0,0,0.7)]">
        <div className="relative aspect-[16/9] max-h-[460px] w-full overflow-hidden">
          <motion.img
            key={currentScene.id}
            src={currentScene.imageSrc}
            alt={currentScene.labelAr}
            initial={{ opacity: 0.2, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080D1B] via-[#080D1B]/35 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#080D1B]/75 via-transparent to-[#080D1B]/55" />

          {/* Top Left/Right Scene Metadata */}
          {showStageInfoBar && (
            <div className="absolute top-4 right-4 left-4 flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#0B1120]/85 border border-cyan-400/40 backdrop-blur-md">
                <Building2 className="w-4 h-4 text-cyan-300" />
                <span className="text-xs sm:text-sm font-black text-cyan-200">
                  {CASE_02_OPENING.badgeAr}
                </span>
              </div>

              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#0B1120]/85 border border-amber-400/40 backdrop-blur-md">
                <Clock className="w-4 h-4 text-amber-300" />
                <span className="text-xs sm:text-sm font-black text-amber-200">
                  {CASE_02_OPENING.timeAr}
                </span>
              </div>
            </div>
          )}

          {/* Scene Switcher & Caption Overlay */}
          <div className="absolute bottom-0 inset-x-0 p-5 sm:p-7 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-extrabold text-cyan-300">
                <Lock className="w-3.5 h-3.5" />
                <span>{currentScene.labelAr}</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-black text-white leading-tight">
                {CASE_02_OPENING.titleAr}
              </h2>
              <p className="text-sm sm:text-base text-slate-200/90 leading-relaxed font-semibold">
                {currentScene.captionAr}
              </p>
            </div>

            {/* Scene Selector + Optional Intro Video Replay */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  sfx.playClick();
                  setVideoModalOpen(true);
                }}
                className="px-3 py-2 rounded-xl text-xs font-black border bg-[#0F172A]/90 border-[#F5C451]/45 text-[#F5C451] hover:bg-[#192440] flex items-center gap-1.5 cursor-pointer"
              >
                <Film className="w-3.5 h-3.5" />
                <span>مشاهدة فيديو المقدمة</span>
              </button>
              {CASE_02_OPENING.scenes.map((scene, idx) => (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => {
                    sfx.playClick();
                    setSceneIndex(idx as 0 | 1);
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-black border transition-all cursor-pointer ${
                    sceneIndex === idx
                      ? 'bg-cyan-500/25 border-cyan-300 text-white shadow-[0_0_18px_rgba(34,211,238,0.28)]'
                      : 'bg-[#0F172A]/85 border-white/15 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {idx === 0 ? '1. مركز الأبحاث' : '2. الخزنة المغلقة'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Briefing Narrative & Core Mystery Questions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Story Card */}
        <div className="lg:col-span-7 rounded-3xl bg-[#0F172A]/90 border border-white/10 p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3">
            <div className="flex items-center gap-2.5">
              <ShieldAlert className="w-5 h-5 text-[#F5C451]" />
              <h3 className="text-lg sm:text-xl font-black text-white">موجز الملف الجنائي</h3>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-300">
              <MapPin className="w-3.5 h-3.5" />
              {CASE_02_OPENING.locationAr}
            </span>
          </div>

          <div className="space-y-3 text-slate-200 text-sm sm:text-base leading-relaxed font-medium">
            {CASE_02_OPENING.briefingParagraphsAr.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
        </div>

        {/* 4 Core Questions + Start CTA */}
        <div className="lg:col-span-5 rounded-3xl bg-gradient-to-b from-[#131F3A] to-[#0B1224] border border-cyan-400/25 p-6 flex flex-col justify-between gap-5 shadow-xl">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <HelpCircle className="w-5 h-5 text-cyan-300" />
              <h3 className="text-lg font-black text-cyan-200">الأسئلة الأربعة المطلوب كشفها</h3>
            </div>
            <div className="space-y-2.5">
              {CASE_02_OPENING.mysteryQuestionsAr.map((q, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-3 rounded-2xl bg-[#090F1E]/90 border border-white/10 px-4 py-3"
                >
                  <span className="w-7 h-7 rounded-lg bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 font-black text-xs flex items-center justify-center shrink-0 tabular-nums">
                    {idx + 1}
                  </span>
                  <span className="text-sm font-bold text-white">{q}</span>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              sfx.playTransition();
              onStartInvestigation();
            }}
            className="game-btn-gold w-full py-4 px-6 rounded-2xl text-lg sm:text-xl font-black flex items-center justify-center gap-3 cursor-pointer"
          >
            <span>ابدأ التحقيق</span>
            <ArrowLeft className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Inline Intro Video Modal */}
      {videoModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-4xl rounded-3xl bg-[#0B1222] border border-[#F5C451]/45 overflow-hidden shadow-2xl">
            <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between">
              <span className="text-sm font-black text-[#F5C451]">فيديو المقدمة السينمائية</span>
              <button
                type="button"
                onClick={() => setVideoModalOpen(false)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-black aspect-video w-full">
              <video
                src={GAME_ASSETS.introVideo}
                controls
                autoPlay
                playsInline
                className="w-full h-full object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

