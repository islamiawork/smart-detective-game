import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Database,
  HardDrive,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Wifi,
  WifiOff,
  X,
  XCircle,
} from 'lucide-react';
import { GAME_ASSETS } from '../constants/assets';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { checkIndexedDBHealth } from '../utils/storage';
import { sfx } from '../utils/sfx';
import { PWAInstallButton } from './PWAInstallButton';

interface OfflineReadinessModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface AssetCheckResult {
  label: string;
  url: string;
  cached: boolean;
  sizeLabel: string;
}

const REQUIRED_ASSETS: Array<{ label: string; url: string }> = [
  { label: 'الصفحة الرئيسية للتطبيق (HTML App Shell)', url: '/' },
  { label: 'ملف تعريف التطبيق (manifest.json)', url: '/manifest.json' },
  { label: 'فيديو المقدمة السينمائية (MP4)', url: GAME_ASSETS.introVideo },
  { label: 'صورة غلاف غرفة التحقيق', url: GAME_ASSETS.heroCover },
  { label: 'مسرح سرقة الجوهرة الملكية', url: GAME_ASSETS.crimeScene },
  { label: 'شخصية المحقق الرئيسي', url: GAME_ASSETS.leadDetective },
  { label: 'شخصية المستشار والخبير', url: GAME_ASSETS.assistant },
  { label: 'شخصية المتهم الغامض', url: GAME_ASSETS.suspect },
  { label: 'صورة الفريق الأحمر', url: GAME_ASSETS.redTeam },
  { label: 'صورة الفريق الأزرق', url: GAME_ASSETS.blueTeam },
  { label: 'المشتبه به 1: حارس المتحف', url: GAME_ASSETS.suspectGuard },
  { label: 'المشتبه به 2: رجل الأعمال', url: GAME_ASSETS.suspectBusinessman },
  { label: 'المشتبه به 3: أمين المتحف', url: GAME_ASSETS.suspectCurator },
  { label: 'المشتبه به 4: عالم الآثار', url: GAME_ASSETS.suspectArchaeologist },
  { label: 'أدلة القضية الفردية (الدليل 1)', url: GAME_ASSETS.evidence01 },
  { label: 'أدلة القضية الفردية (الدليل 2)', url: GAME_ASSETS.evidence02 },
  { label: 'أدلة القضية الفردية (الدليل 3)', url: GAME_ASSETS.evidence03 },
  { label: 'أدلة القضية الفردية (الدليل 4)', url: GAME_ASSETS.evidence04 },
  { label: 'أدلة القضية الفردية (الدليل 5)', url: GAME_ASSETS.evidence05 },
  { label: 'دليل الكشف النهائي (الدليل 6)', url: GAME_ASSETS.evidence06 },
  { label: 'لوحة ملخص الاستجوابات', url: GAME_ASSETS.interrogationSummary },
  { label: 'شاشة كشف الحقيقة النهائية', url: GAME_ASSETS.finalRevealBoard },
  { label: 'ملف مواصفات القضية (case-01 JSON)', url: GAME_ASSETS.case01Spec },
  { label: 'بنك الأسئلة الثقافي (600 سؤال JSON)', url: GAME_ASSETS.culturalQuestionsBank },
  { label: 'أيقونات التطبيق (192px & 512px)', url: '/pwa-512x512.png' },
  { label: 'أيقونة التثبيت المصغرة (192px)', url: '/pwa-192x192.png' },
  { label: 'أيقونة الآيباد (Apple Touch Icon)', url: '/apple-touch-icon.png' },
  { label: 'القضية 2: مبنى مركز الأبحاث', url: GAME_ASSETS.case02ResearchCenter },
  { label: 'القضية 2: غرفة الخزنة السرية', url: GAME_ASSETS.case02VaultRoom },
  { label: 'القضية 2: غرفة التحكم والأنظمة', url: GAME_ASSETS.case02ControlRoom },
  { label: 'القضية 2: مكتب المستثمر', url: GAME_ASSETS.case02FouadOffice },
  { label: 'القضية 2: مكتب المؤسس د. نادر', url: GAME_ASSETS.case02NaderOffice },
  { label: 'القضية 2: د. سامر الكيلاني', url: GAME_ASSETS.case02Samer },
  { label: 'القضية 2: يوسف مراد', url: GAME_ASSETS.case02Yousef },
  { label: 'القضية 2: فؤاد الراشد', url: GAME_ASSETS.case02Fouad },
  { label: 'القضية 2: آدم منصور', url: GAME_ASSETS.case02Adam },
  { label: 'القضية 2: د. نادر السالمي', url: GAME_ASSETS.case02Nader },
  { label: 'القضية 2: الدليل 1 (الكأس المكسور)', url: GAME_ASSETS.case02Evidence01 },
  { label: 'القضية 2: الدليل 2 (الورقة الممزقة)', url: GAME_ASSETS.case02Evidence02 },
  { label: 'القضية 2: الدليل 3 (الساعة المتوقفة)', url: GAME_ASSETS.case02Evidence03 },
  { label: 'القضية 2: الدليل 4 (التسجيل الصوتي)', url: GAME_ASSETS.case02Evidence04 },
  { label: 'القضية 2: الدليل 5 (قطعة الشطرنج)', url: GAME_ASSETS.case02Evidence05 },
  { label: 'القضية 2: الدليل 6 (الدعوة المعدلة)', url: GAME_ASSETS.case02Evidence06 },
  { label: 'القضية 2: الدليل 7 (الرسم الهندسي)', url: GAME_ASSETS.case02Evidence07 },
];

const MEDIA_CACHE_NAME = 'smart-detective-media-v1';

async function measureResponseBytes(response: Response): Promise<number> {
  const headerLen = Number(response.headers.get('content-length') || 0);
  if (headerLen > 0) return headerLen;

  const reader = response.clone().body?.getReader();
  if (!reader) return 0;
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value?.byteLength ?? 0;
    }
  } catch {
    return 0;
  }
  return total;
}

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return 'محفوظ';
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${Math.round(bytes / 1024)} KB`;
}

export const OfflineReadinessModal: React.FC<OfflineReadinessModalProps> = ({
  isOpen,
  onClose,
}) => {
  const isOnline = useOnlineStatus();
  const { isInstalled } = usePWAInstall();

  const [isTesting, setIsTesting] = useState(false);
  const [swActive, setSwActive] = useState<boolean>(false);
  const [idbHealthy, setIdbHealthy] = useState<boolean>(false);
  const [videoRangeReady, setVideoRangeReady] = useState<boolean>(false);
  const [assetResults, setAssetResults] = useState<AssetCheckResult[]>([]);
  const [hasRunTest, setHasRunTest] = useState(false);

  const runReadinessTest = useCallback(async (warmMissingIfOnline: boolean) => {
    setIsTesting(true);
    try {
      // 1. Check Service Worker registration
      let swOk = false;
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        swOk = Boolean(reg?.active || navigator.serviceWorker.controller);
      }
      setSwActive(swOk);

      // 2. Check IndexedDB health
      const dbOk = await checkIndexedDBHealth();
      setIdbHealthy(dbOk);

      // 3. Verify Cache Storage across all caches (workbox precache + media cache)
      const hasCachesApi = typeof caches !== 'undefined';
      const mediaCache = hasCachesApi ? await caches.open(MEDIA_CACHE_NAME) : null;

      const results: AssetCheckResult[] = [];
      for (const item of REQUIRED_ASSETS) {
        let matchedResponse: Response | undefined;
        if (hasCachesApi) {
          matchedResponse = (await caches.match(item.url, { ignoreSearch: true })) ?? undefined;
          if (!matchedResponse && item.url === '/') {
            matchedResponse = (await caches.match('/index.html', { ignoreSearch: true })) ?? undefined;
          }
        }

        // If missing and user is online + requested warm-up, fetch full 200 OK file into unified Cache Storage
        if (!matchedResponse && warmMissingIfOnline && navigator.onLine && mediaCache) {
          try {
            const fetched = await fetch(new Request(item.url, { cache: 'reload' }));
            if (fetched.ok && fetched.status === 200) {
              await mediaCache.put(item.url, fetched.clone());
              matchedResponse = fetched;
            }
          } catch {
            // Ignore fetch failure
          }
        }

        let sizeLabel = 'غير مخزن';
        let cached = false;
        if (matchedResponse && matchedResponse.status === 200) {
          cached = true;
          const bytes = await measureResponseBytes(matchedResponse);
          sizeLabel = formatBytes(bytes);
        }

        results.push({
          label: item.label,
          url: item.url,
          cached,
          sizeLabel,
        });
      }

      // 4. Verify Safari/iPadOS Range (206 Partial Content) video playback readiness
      let rangeOk = false;
      try {
        const rangeRes = await fetch(GAME_ASSETS.introVideo, {
          headers: { Range: 'bytes=0-1' },
        });
        rangeOk = rangeRes.status === 206 || (rangeRes.status === 200 && swOk);
      } catch {
        rangeOk = false;
      }
      setVideoRangeReady(rangeOk);

      setAssetResults(results);
      setHasRunTest(true);
    } finally {
      setIsTesting(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      void runReadinessTest(false);
    }
  }, [isOpen, runReadinessTest]);

  if (!isOpen) return null;

  const allAssetsCached =
    assetResults.length > 0 && assetResults.every((r) => r.cached);
  const fullyReadyOffline = allAssetsCached && idbHealthy && swActive;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="game-panel rounded-3xl max-w-3xl w-full max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-[#0B1020]/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F5C451]/15 border border-[#F5C451]/45 flex items-center justify-center">
              <HardDrive className="w-5 h-5 text-[#F5C451]" />
            </div>
            <div>
              <h2 className="text-xl font-black text-[#F5C451]">
                حالة الاتصال والجاهزية دون إنترنت
              </h2>
              <p className="text-xs text-white/70">
                Offline-First PWA Diagnostics & Cache Verification
              </p>
            </div>
          </div>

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

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Live Status Summary Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Network Status */}
            <div
              className={`rounded-2xl p-4 border flex items-center gap-3 ${
                isOnline
                  ? 'bg-[#064E3B]/50 border-[#10B981]/60'
                  : 'bg-[#78350F]/55 border-[#F5C451]/70'
              }`}
            >
              {isOnline ? (
                <Wifi className="w-7 h-7 text-[#34D399] shrink-0" />
              ) : (
                <WifiOff className="w-7 h-7 text-[#F5C451] shrink-0" />
              )}
              <div>
                <p className="text-xs text-white/70 font-bold">حالة الاتصال الحالية</p>
                <p className="text-base font-black text-white">
                  {isOnline ? 'Online · متصل بالإنترنت' : 'Offline · دون إنترنت'}
                </p>
              </div>
            </div>

            {/* Service Worker Status */}
            <div
              className={`rounded-2xl p-4 border flex items-center gap-3 ${
                swActive
                  ? 'bg-[#064E3B]/45 border-[#10B981]/50'
                  : 'bg-[#19233D] border-white/15'
              }`}
            >
              <ShieldCheck
                className={`w-7 h-7 shrink-0 ${swActive ? 'text-[#34D399]' : 'text-white/50'}`}
              />
              <div>
                <p className="text-xs text-white/70 font-bold">Service Worker</p>
                <p className="text-base font-black text-white">
                  {swActive ? 'نشط ومفعّل' : 'قيد التهيئة'}
                </p>
              </div>
            </div>

            {/* IndexedDB Status */}
            <div
              className={`rounded-2xl p-4 border flex items-center gap-3 ${
                idbHealthy
                  ? 'bg-[#064E3B]/45 border-[#10B981]/50'
                  : 'bg-[#7F1D1D]/45 border-[#EF4444]/50'
              }`}
            >
              <Database
                className={`w-7 h-7 shrink-0 ${idbHealthy ? 'text-[#34D399]' : 'text-[#F87171]'}`}
              />
              <div>
                <p className="text-xs text-white/70 font-bold">تخزين IndexedDB</p>
                <p className="text-base font-black text-white">
                  {idbHealthy ? 'متصل وسليم' : 'غير متاح'}
                </p>
              </div>
            </div>
          </div>

          {/* Overall Readiness Banner */}
          {hasRunTest && (
            <div
              className={`rounded-2xl p-4 border-2 flex flex-wrap items-center justify-between gap-3 ${
                fullyReadyOffline
                  ? 'bg-[#064E3B]/65 border-[#10B981]'
                  : 'bg-[#19233D] border-[#F5C451]/60'
              }`}
            >
              <div className="flex items-center gap-3">
                {fullyReadyOffline ? (
                  <CheckCircle2 className="w-7 h-7 text-[#34D399] shrink-0" />
                ) : (
                  <RefreshCw className="w-6 h-6 text-[#F5C451] shrink-0" />
                )}
                <div>
                  <p className="font-black text-base text-white">
                    {fullyReadyOffline
                      ? 'اللعبة جاهزة 100% للعمل دون اتصال بالإنترنت!'
                      : 'بعض الموارد تحتاج إلى تخزين مؤقت كامل (Cache)'}
                  </p>
                  <p className="text-xs text-white/80">
                    {isInstalled
                      ? 'التطبيق مثبت ويعمل كبرنامج مستقل (Standalone).'
                      : 'اضغط زر الاختبار والتحميل لضمان حفظ الفيديو والصور بالكامل في ذاكرة الجهاز.'}
                    {hasRunTest && (
                      <span className="mr-2 text-[#F5C451] font-bold">
                        · بث الفيديو لـ Safari/iPad (Range 206): {videoRangeReady ? 'مفعّل' : 'قيد التهيئة'}
                      </span>
                    )}
                  </p>
                </div>
              </div>

              <PWAInstallButton compact />
            </div>
          )}

          {/* Assets Checklist */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-white/90">
                فحص موارد اللعبة في Cache Storage
              </h3>
              <span className="text-xs font-bold text-[#F5C451] tabular-nums">
                {assetResults.filter((r) => r.cached).length} / {assetResults.length} جاهز
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {assetResults.map((item) => (
                <div
                  key={item.url}
                  className={`rounded-xl px-3.5 py-2.5 border flex items-center justify-between gap-2 ${
                    item.cached
                      ? 'bg-[#10172A]/85 border-[#10B981]/40'
                      : 'bg-[#10172A]/60 border-[#EF4444]/40'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {item.cached ? (
                      <CheckCircle2 className="w-4 h-4 text-[#34D399] shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-[#F87171] shrink-0" />
                    )}
                    <span className="text-xs font-bold text-white truncate">{item.label}</span>
                  </div>
                  <span className="text-xs font-bold text-white/65 tabular-nums shrink-0">
                    {item.sizeLabel}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Test Button */}
        <div className="px-6 py-4 border-t border-white/10 bg-[#0B1020]/85 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={isTesting}
            onClick={() => {
              sfx.playClick();
              void runReadinessTest(true);
            }}
            className="game-btn-gold flex items-center gap-2.5 px-6 py-3 rounded-xl font-black text-sm md:text-base cursor-pointer disabled:opacity-60"
          >
            {isTesting ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <RefreshCw className="w-5 h-5" />
            )}
            <span>
              {isTesting
                ? 'جارٍ فحص وتخزين الموارد...'
                : 'اختبار جاهزية جميع الموارد دون إنترنت'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              onClose();
            }}
            className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm cursor-pointer"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};
