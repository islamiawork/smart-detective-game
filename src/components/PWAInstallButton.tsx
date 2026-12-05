import React, { useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { sfx } from '../utils/sfx';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  // Hide install button if already running inside installed standalone app
  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => {
          sfx.playClick();
          void install();
        }}
        className="game-btn-gold flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-black cursor-pointer whitespace-nowrap"
      >
        <Download className="w-4 h-4" />
        <span>{compact ? 'تثبيت' : 'تثبيت اللعبة على الجهاز'}</span>
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          sfx.playClick();
          setShowGuideModal(true);
        }}
        className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/15 border border-[#F5C451]/40 text-sm font-bold text-[#F5C451] transition-colors cursor-pointer whitespace-nowrap"
      >
        {isIOS ? <Smartphone className="w-4 h-4" /> : <Download className="w-4 h-4" />}
        <span>{isIOS ? 'تثبيت على iPad' : 'تثبيت كتطبيق'}</span>
      </button>

      {showGuideModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="game-panel rounded-3xl max-w-md w-full p-6 space-y-5 text-right">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-xl font-black text-[#F5C451]">
                {isIOS ? 'تثبيت اللعبة على iPad' : 'تثبيت اللعبة على Windows'}
              </h3>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isIOS ? (
              <div className="space-y-3 text-sm md:text-base text-white/90 leading-relaxed">
                <p className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-lg bg-[#F5C451] text-[#10172A] font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <span>
                    افتح اللعبة في متصفح <strong>Safari</strong> واضغط على أيقونة المشاركة{' '}
                    <Share className="w-4 h-4 inline text-[#F5C451]" /> في الشريط العلوي.
                  </span>
                </p>
                <p className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-lg bg-[#F5C451] text-[#10172A] font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <span>
                    اختر <strong>«إضافة إلى الشاشة الرئيسية» (Add to Home Screen)</strong>.
                  </span>
                </p>
                <p className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-lg bg-[#F5C451] text-[#10172A] font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                    3
                  </span>
                  <span>
                    اضغط <strong>«إضافة» (Add)</strong> لتعمل اللعبة بملء الشاشة ودون إنترنت.
                  </span>
                </p>
              </div>
            ) : (
              <div className="space-y-3 text-sm md:text-base text-white/90 leading-relaxed">
                <p>
                  لتثبيت اللعبة كتطبيق مستقل على Windows عبر متصفح <strong>Edge</strong> أو{' '}
                  <strong>Chrome</strong>:
                </p>
                <p className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-lg bg-[#F5C451] text-[#10172A] font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <span>
                    اضغط على أيقونة التثبيت الموجودة في يمين شريط العنوان أو افتح قائمة المتصفح.
                  </span>
                </p>
                <p className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-lg bg-[#F5C451] text-[#10172A] font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <span>
                    اختر <strong>«تثبيت المحقق الذكي» (Install App)</strong> وسيتم إنشاء اختصار على سطح المكتب.
                  </span>
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
              className="game-btn-gold w-full py-3 rounded-xl font-black text-sm cursor-pointer"
            >
              فهمت
            </button>
          </div>
        </div>
      )}
    </>
  );
};
