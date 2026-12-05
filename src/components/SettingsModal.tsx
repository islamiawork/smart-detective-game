import React from 'react';
import { Film, HardDrive, SlidersHorizontal, Volume2, VolumeX, X } from 'lucide-react';
import { GameSettings } from '../types/game';
import { sfx } from '../utils/sfx';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsModalProps {
  isOpen: boolean;
  settings: GameSettings;
  onUpdateSettings: (next: GameSettings) => void;
  onReplayIntro: () => void;
  onOpenTeacherPanel: () => void;
  onOpenOfflineStatus: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  settings,
  onUpdateSettings,
  onReplayIntro,
  onOpenTeacherPanel,
  onOpenOfflineStatus,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="game-panel rounded-3xl max-w-lg w-full p-6 md:p-7 space-y-6">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <h2 className="text-2xl font-black text-[#F5C451]">الإعدادات · SETTINGS</h2>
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

        {/* Sound Effects Toggle */}
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-[#10172A]/85 rounded-2xl p-4 border border-white/10">
            <div className="flex items-center gap-3">
              {settings.soundEnabled ? (
                <Volume2 className="w-6 h-6 text-[#F5C451]" />
              ) : (
                <VolumeX className="w-6 h-6 text-white/40" />
              )}
              <div>
                <p className="font-bold text-white">المؤثرات الصوتية</p>
                <p className="text-xs text-white/60">أصوات تفاعلية عند الإجابة والفوز (دون موسيقى خلفية)</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                const nextEnabled = !settings.soundEnabled;
                onUpdateSettings({ ...settings, soundEnabled: nextEnabled });
                sfx.configure(nextEnabled, settings.soundVolume);
                if (nextEnabled) sfx.playCorrect();
              }}
              className={`px-4 py-2 rounded-xl font-black text-sm cursor-pointer transition-colors ${
                settings.soundEnabled
                  ? 'bg-[#10B981] text-[#052E16]'
                  : 'bg-white/10 text-white/75'
              }`}
            >
              {settings.soundEnabled ? 'مفعّل' : 'مكتوم'}
            </button>
          </div>

          {/* Volume Slider */}
          <div className="bg-[#10172A]/85 rounded-2xl p-4 border border-white/10 space-y-2">
            <div className="flex items-center justify-between text-sm font-bold">
              <span className="text-white">مستوى الصوت</span>
              <span className="text-[#F5C451] tabular-nums">
                {Math.round(settings.soundVolume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(settings.soundVolume * 100)}
              onChange={(e) => {
                const vol = Number(e.target.value) / 100;
                onUpdateSettings({ ...settings, soundVolume: vol });
                sfx.configure(settings.soundEnabled, vol);
              }}
              onMouseUp={() => sfx.playClick()}
              className="w-full accent-[#F5C451] cursor-pointer"
            />
          </div>

          {/* Auto Advance Delay */}
          <div className="bg-[#10172A]/85 rounded-2xl p-4 border border-white/10 space-y-2.5">
            <p className="text-sm font-bold text-white">الانتقال التلقائي بعد الإجابة</p>
            <div className="grid grid-cols-4 gap-2">
              {[
                { label: 'يدوي', value: 0 },
                { label: '3 ثوانٍ', value: 3 },
                { label: '4 ثوانٍ', value: 4 },
                { label: '6 ثوانٍ', value: 6 },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    sfx.playClick();
                    onUpdateSettings({ ...settings, autoAdvanceSeconds: opt.value });
                  }}
                  className={`py-2 rounded-xl text-xs font-black cursor-pointer transition-colors ${
                    settings.autoAdvanceSeconds === opt.value
                      ? 'bg-[#F5C451] text-[#10172A]'
                      : 'bg-white/10 text-white/80 hover:bg-white/20'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Shortcuts & Offline PWA Diagnostics */}
        <div className="space-y-3 pt-2 border-t border-white/10">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                sfx.playClick();
                onClose();
                onReplayIntro();
              }}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm cursor-pointer"
            >
              <Film className="w-4 h-4 text-[#F5C451]" />
              <span>مشاهدة المقدمة</span>
            </button>

            <button
              type="button"
              onClick={() => {
                sfx.playClick();
                onClose();
                onOpenTeacherPanel();
              }}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#673AB7] hover:bg-[#7E57C2] text-white font-bold text-sm cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4 text-[#F5C451]" />
              <span>لوحة تحكم المعلم</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                sfx.playClick();
                onClose();
                onOpenOfflineStatus();
              }}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#10172A] hover:bg-[#19233D] border border-[#F5C451]/40 text-[#F5C451] font-bold text-sm cursor-pointer"
            >
              <HardDrive className="w-4 h-4" />
              <span>حالة التشغيل والجاهزية دون إنترنت</span>
            </button>

            <PWAInstallButton />
          </div>
        </div>
      </div>
    </div>
  );
};
