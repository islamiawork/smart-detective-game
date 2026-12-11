import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Camera, Eye, Footprints, Gem, ShieldAlert } from 'lucide-react';
import { CASE_01_ROYAL_JEWEL } from '../../data/case01';
import { sfx } from '../../utils/sfx';

interface CrimeSceneStageProps {
  onContinue: () => void;
  onBack: () => void;
}

interface SceneHotspot {
  id: string;
  number: string;
  title: string;
  detail: string;
  xPercent: number;
  yPercent: number;
  icon: React.ComponentType<{ className?: string }>;
}

const SCENE_HOTSPOTS: SceneHotspot[] = [
  {
    id: 'display_case',
    number: '1',
    title: 'صندوق العرض المكسور',
    detail:
      'تم كسر الواجهة الزجاجية لصندوق الجوهرة الملكية في منتصف القاعة، مما يثير سؤالاً: هل كان اقتحاماً خارجياً أم تمويهاً؟',
    xPercent: 50,
    yPercent: 46,
    icon: Gem,
  },
  {
    id: 'floor_prints',
    number: '2',
    title: 'آثار الأقدام والقفازات',
    detail:
      'رُصدت آثار أقدام وأدلة مادية على أرضية القاعة قرب واجهة العرض المكسورة.',
    xPercent: 41,
    yPercent: 74,
    icon: Footprints,
  },
  {
    id: 'cctv_camera',
    number: '3',
    title: 'كاميرات المراقبة في القاعة',
    detail:
      'تُظهر كاميرات القاعة الرئيسية انقطاعاً غامضاً في التسجيل استمر 12 دقيقة متواصلة.',
    xPercent: 18,
    yPercent: 22,
    icon: Camera,
  },
  {
    id: 'access_route',
    number: '4',
    title: 'مسار الدخول والخروج',
    detail:
      'تخضع أبواب القاعة لصلاحيات دخول محددة؛ يجب فحص سجل الدخول والمفاتيح الاحتياطية.',
    xPercent: 77,
    yPercent: 58,
    icon: ShieldAlert,
  },
];

export const CrimeSceneStage: React.FC<CrimeSceneStageProps> = ({ onContinue, onBack }) => {
  const [selectedId, setSelectedId] = useState<string>(SCENE_HOTSPOTS[0].id);
  const [inspectedIds, setInspectedIds] = useState<string[]>([SCENE_HOTSPOTS[0].id]);

  const activeSpot =
    SCENE_HOTSPOTS.find((spot) => spot.id === selectedId) ?? SCENE_HOTSPOTS[0];
  const ActiveIcon = activeSpot.icon;

  const handleSelectSpot = (id: string) => {
    sfx.playClick();
    setSelectedId(id);
    setInspectedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  return (
    <div className="relative w-full min-h-screen detective-room-bg flex flex-col justify-between overflow-hidden">
      <div className="absolute inset-0 detective-grid-overlay pointer-events-none" />

      {/* Top Bar */}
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
          <span>العودة</span>
        </button>

        <div className="text-center">
          <p className="text-xs font-bold text-[#F5C451]">
            {CASE_01_ROYAL_JEWEL.setting.location_ar} · مسرح الجريمة
          </p>
          <h2 className="text-lg md:text-2xl font-black text-white">
            معاينة مسرح سرقة الجوهرة الملكية
          </h2>
        </div>

        <div className="text-xs md:text-sm font-bold text-white/80 tabular-nums whitespace-nowrap">
          تم فحص {inspectedIds.length} / {SCENE_HOTSPOTS.length}
        </div>
      </header>

      {/* Main Crime Scene Viewport */}
      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 md:px-8 py-4 md:py-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Interactive Crime Scene Image */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45 }}
          className="lg:col-span-8 relative rounded-3xl overflow-hidden border-2 border-[#F5C451]/45 bg-[#0B1020] shadow-2xl min-h-[300px] sm:min-h-[420px]"
        >
          <img
            src={CASE_01_ROYAL_JEWEL.setting.crimeSceneSrc}
            alt="مسرح سرقة الجوهرة الملكية"
            className="w-full h-full object-cover select-none"
            draggable={false}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1020]/85 via-transparent to-[#0B1020]/30 pointer-events-none" />

          {/* Interactive Hotspots */}
          {SCENE_HOTSPOTS.map((spot) => {
            const isSelected = spot.id === activeSpot.id;
            const isChecked = inspectedIds.includes(spot.id);
            return (
              <button
                key={spot.id}
                type="button"
                onClick={() => handleSelectSpot(spot.id)}
                style={{ left: `${spot.xPercent}%`, top: `${spot.yPercent}%` }}
                aria-label={spot.title}
                className={`absolute -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full font-black text-base tabular-nums flex items-center justify-center transition-transform cursor-pointer border-2 shadow-xl ${
                  isSelected
                    ? 'bg-[#F5C451] text-[#10172A] border-white scale-115 ring-4 ring-[#F5C451]/40'
                    : isChecked
                    ? 'bg-[#10B981] text-[#052E16] border-white hover:scale-110'
                    : 'bg-[#10172A]/90 text-[#F5C451] border-[#F5C451] hover:scale-110'
                }`}
              >
                {spot.number}
              </button>
            );
          })}

          {/* Bottom Scene Caption */}
          <div className="absolute inset-x-0 bottom-0 p-4 md:p-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-white">
              <Eye className="w-5 h-5 text-[#F5C451] shrink-0" />
              <p className="text-sm md:text-base font-bold">
                {CASE_01_ROYAL_JEWEL.setting.incident}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Field Inspection Notes Panel */}
        <aside className="lg:col-span-4 game-panel rounded-3xl p-5 md:p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-lg font-black text-[#F5C451]">نقاط المعاينة الميدانية</h3>
              <span className="text-xs font-bold text-white/65">اضغط على الأرقام للمعاينة</span>
            </div>

            {/* Hotspot Selector List */}
            <div className="grid grid-cols-2 lg:grid-cols-1 gap-2">
              {SCENE_HOTSPOTS.map((spot) => {
                const SpotIcon = spot.icon;
                const active = spot.id === activeSpot.id;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => handleSelectSpot(spot.id)}
                    className={`w-full rounded-2xl px-3.5 py-3 border text-right flex items-center gap-3 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#F5C451]/15 border-[#F5C451] text-white'
                        : 'bg-[#10172A]/65 border-white/10 text-white/80 hover:border-white/30'
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-lg flex items-center justify-center font-black text-sm shrink-0 tabular-nums ${
                        active
                          ? 'bg-[#F5C451] text-[#10172A]'
                          : 'bg-white/10 text-[#F5C451]'
                      }`}
                    >
                      {spot.number}
                    </span>
                    <SpotIcon className="w-4 h-4 text-[#F5C451] shrink-0 hidden sm:block" />
                    <span className="text-sm font-extrabold truncate">{spot.title}</span>
                  </button>
                );
              })}
            </div>

            {/* Active Observation Card */}
            <div className="rounded-2xl bg-[#0B1020]/90 border border-[#F5C451]/35 p-4 space-y-2">
              <div className="flex items-center gap-2 text-[#F5C451] font-black text-base">
                <ActiveIcon className="w-5 h-5 shrink-0" />
                <span>
                  نقطة {activeSpot.number}: {activeSpot.title}
                </span>
              </div>
              <p className="text-sm md:text-base text-white/90 leading-relaxed font-semibold">
                {activeSpot.detail}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              sfx.playTransition();
              onContinue();
            }}
            className="game-btn-gold w-full flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl text-lg font-black cursor-pointer whitespace-nowrap"
          >
            <span>التعرف على المشتبه بهم</span>
            <ArrowLeft className="w-5 h-5" />
          </button>
        </aside>
      </main>
    </div>
  );
};
