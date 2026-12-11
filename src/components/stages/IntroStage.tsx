import React, { useEffect, useRef, useState } from 'react';
import { Play, SkipForward, Volume2, VolumeX } from 'lucide-react';

interface IntroStageProps {
  videoSrc: string;
  onFinish: () => void;
}

export const IntroStage: React.FC<IntroStageProps> = ({ videoSrc, onFinish }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [needsInteraction, setNeedsInteraction] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [videoError, setVideoError] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let cancelled = false;
    const attemptPlay = async () => {
      try {
        video.muted = false;
        await video.play();
        if (!cancelled) {
          setNeedsInteraction(false);
          setIsMuted(false);
        }
      } catch {
        // Browser blocked unmuted autoplay; try muted or show play prompt
        try {
          video.muted = true;
          await video.play();
          if (!cancelled) {
            setIsMuted(true);
            setNeedsInteraction(false);
          }
        } catch {
          if (!cancelled) {
            setNeedsInteraction(true);
          }
        }
      }
    };

    void attemptPlay();

    return () => {
      cancelled = true;
    };
  }, [videoSrc]);

  const handleManualStart = async () => {
    const video = videoRef.current;
    if (!video) return;
    try {
      video.muted = false;
      setIsMuted(false);
      await video.play();
      setNeedsInteraction(false);
    } catch {
      video.muted = true;
      setIsMuted(true);
      await video.play().catch(() => {});
      setNeedsInteraction(false);
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !video.muted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  return (
    <div className="relative w-full h-[100dvh] bg-black flex items-center justify-center overflow-hidden">
      {!videoError ? (
        <video
          ref={videoRef}
          src={videoSrc}
          preload="auto"
          className="w-full h-full object-contain bg-black"
          playsInline
          onEnded={onFinish}
          onError={() => setVideoError(true)}
        />
      ) : (
        <div className="flex flex-col items-center justify-center gap-6 p-8 text-center">
          <h2 className="text-3xl font-extrabold text-[#F5C451]">SMART DETECTIVE – المحقق الذكي</h2>
          <p className="text-white/75 text-lg max-w-md">
            تعذر تشغيل ملف الفيديو المحلي. يمكنك إعادة المحاولة أو الدخول إلى اللعبة مباشرة.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setVideoError(false);
              }}
              className="game-btn-violet px-6 py-4 rounded-xl text-lg font-extrabold cursor-pointer"
            >
              إعادة المحاولة
            </button>
            <button
              type="button"
              onClick={onFinish}
              className="game-btn-gold px-8 py-4 rounded-xl text-xl font-extrabold cursor-pointer"
            >
              الدخول إلى القائمة الرئيسية
            </button>
          </div>
        </div>
      )}

      {/* Play overlay if browser blocks autoplay completely */}
      {needsInteraction && !videoError && (
        <div className="absolute inset-0 bg-[#10172A]/85 flex flex-col items-center justify-center gap-6 z-20 p-6">
          <div className="text-center space-y-2">
            <h1 className="text-4xl md:text-5xl font-black text-[#F5C451] tracking-tight">
              المحقق الذكي
            </h1>
            <p className="text-white/80 text-lg">SMART DETECTIVE</p>
          </div>
          <button
            type="button"
            onClick={handleManualStart}
            className="game-btn-gold flex items-center gap-3 px-8 py-4 rounded-2xl text-xl font-extrabold cursor-pointer"
          >
            <Play className="w-6 h-6 fill-current" />
            <span>تشغيل المقدمة السينمائية</span>
          </button>
        </div>
      )}

      {/* Top Controls: Mute toggle & SKIP INTRO */}
      <div className="absolute top-6 left-6 right-6 flex items-center justify-between z-30 pointer-events-none">
        <button
          type="button"
          onClick={onFinish}
          className="pointer-events-auto flex items-center gap-2.5 px-5 py-3 rounded-xl bg-[#10172A]/85 hover:bg-[#19233D] border border-[#F5C451]/45 text-white font-bold text-base shadow-lg transition-all hover:scale-105 active:scale-95 cursor-pointer"
        >
          <span>SKIP INTRO · تخطي المقدمة</span>
          <SkipForward className="w-5 h-5 text-[#F5C451]" />
        </button>

        {!videoError && (
          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted ? 'تشغيل الصوت' : 'كتم الصوت'}
            className="pointer-events-auto flex items-center gap-2 px-4 py-3 rounded-xl bg-[#10172A]/85 hover:bg-[#19233D] border border-white/20 text-white font-semibold text-sm shadow-lg transition-all cursor-pointer"
          >
            {isMuted ? (
              <>
                <VolumeX className="w-5 h-5 text-[#F5C451]" />
                <span>تشغيل الصوت</span>
              </>
            ) : (
              <>
                <Volume2 className="w-5 h-5 text-[#F5C451]" />
                <span>الصوت مفعل</span>
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
};
