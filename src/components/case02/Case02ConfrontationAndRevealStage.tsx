import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  Award,
  CheckCircle2,
  Crown,
  EyeOff,
  HelpCircle,
  Lock,
  Printer,
  ShieldCheck,
  Sparkles,
  Unlock,
  Volume2,
} from 'lucide-react';
import {
  CASE_02_FINAL_REVEAL,
  CASE_02_OPENING,
  getCase02DetectiveRank,
} from '../../data/case02';
import { Case02TeamTheory } from '../../types/case02';
import { TeamId, TeamScoreBreakdown, TieBreakerRule } from '../../types/game';
import { computeEarnedBadges, resolveCompetitiveWinner } from '../../utils/questionBank';
import { sfx } from '../../utils/sfx';

interface Case02ConfrontationAndRevealStageProps {
  redTeamName: string;
  blueTeamName: string;
  redBreakdown: TeamScoreBreakdown;
  blueBreakdown: TeamScoreBreakdown;
  tieBreakerRule: TieBreakerRule;
  timelineVerified: boolean;
  confrontedSuspects: boolean;
  redTheory: Case02TeamTheory;
  blueTheory: Case02TeamTheory;
  revealTriggered: boolean;
  onUpdateTheory: (team: TeamId, theory: Case02TeamTheory) => void;
  onOpenGmPanel: () => void;
  onPlayAgain: () => void;
  onBackToMenu: () => void;
}

export const Case02ConfrontationAndRevealStage: React.FC<
  Case02ConfrontationAndRevealStageProps
> = ({
  redTeamName,
  blueTeamName,
  redBreakdown,
  blueBreakdown,
  tieBreakerRule,
  timelineVerified,
  confrontedSuspects,
  redTheory,
  blueTheory,
  revealTriggered,
  onUpdateTheory,
  onOpenGmPanel,
  onPlayAgain,
  onBackToMenu,
}) => {
  const [vaultDoorOpened, setVaultDoorOpened] = useState(false);

  useEffect(() => {
    if (!revealTriggered) {
      setVaultDoorOpened(false);
      return;
    }
    sfx.playVaultUnlock();
    const timer = window.setTimeout(() => {
      setVaultDoorOpened(true);
    }, 950);
    return () => window.clearTimeout(timer);
  }, [revealTriggered]);

  const handleLockTeam = (team: TeamId) => {
    const target = team === 'red' ? redTheory : blueTheory;
    if (target.locked) return;
    const hasContent =
      target.whoClosedVault.trim() ||
      target.howNaderDisappeared.trim() ||
      target.wasItCrime.trim() ||
      target.whatWasRealGoal.trim();
    if (!hasContent) return;
    sfx.playEvidenceUnlock();
    onUpdateTheory(team, {
      ...target,
      locked: true,
      submittedAt: Date.now(),
    });
  };

  // CINEMATIC VAULT OPENING REVEAL (Only shown after GM triggers revealTriggered!)
  if (revealTriggered) {
    const result = resolveCompetitiveWinner(redBreakdown, blueBreakdown, tieBreakerRule);
    const winnerLabel =
      result.winner === 'red'
        ? `الفائز بالقضية: ${redTeamName}`
        : result.winner === 'blue'
          ? `الفائز بالقضية: ${blueTeamName}`
          : 'تعادل بطولي بين الفريقين!';

    const redBadges = computeEarnedBadges(redBreakdown, blueBreakdown, {
      solvedTimeline: timelineVerified,
      confrontedSuspects,
    });
    const blueBadges = computeEarnedBadges(blueBreakdown, redBreakdown, {
      solvedTimeline: timelineVerified,
      confrontedSuspects,
    });

    const renderTeamResultCard = (
      teamName: string,
      total: number,
      bd: TeamScoreBreakdown,
      badges: string[],
      theory: Case02TeamTheory,
      isRed: boolean
    ) => (
      <div
        className={`rounded-2xl border p-5 space-y-3 ${
          isRed ? 'bg-[#E11D48]/15 border-rose-500/45' : 'bg-[#2563EB]/15 border-blue-500/45'
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="text-xl font-black text-white">{teamName}</div>
            <div className={`inline-flex items-center gap-1 text-xs font-black ${getCase02DetectiveRank(total).badgeColor}`}>
              <Award className="w-3.5 h-3.5" />
              <span>{getCase02DetectiveRank(total).titleAr}</span>
            </div>
          </div>
          <div className="text-4xl font-black text-[#F5C451] tabular-nums">{total}</div>
        </div>

        <div className="border-t border-white/10 pt-2 space-y-1 text-xs font-bold text-white/85 tabular-nums">
          <div className="flex justify-between">
            <span className="text-white/65">نقاط الأسئلة</span>
            <span>+{bd.questionPoints}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-white/65">مكافأة الأدلة</span>
            <span>+{bd.evidenceBonus}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-white/65">نقاط التحليل</span>
            <span>+{bd.analysisPoints}</span>
          </div>
          {bd.manualPoints !== 0 && (
            <div className="flex justify-between">
              <span className="text-white/65">تقييم المعلم</span>
              <span>{bd.manualPoints > 0 ? `+${bd.manualPoints}` : bd.manualPoints}</span>
            </div>
          )}
          <div className="flex justify-between text-emerald-300 font-black">
            <span>مكافأة الحل الصحيح</span>
            <span>+{bd.trueAnswerBonus}</span>
          </div>
        </div>

        {badges.length > 0 && (
          <p className="text-xs font-black text-[#FDE68A] pt-1">
            الأوسمة: {badges.join(' · ')}
          </p>
        )}

        {theory.locked && (
          <div className="rounded-xl bg-[#070B16]/80 border border-white/10 p-3 space-y-1 text-xs">
            <div className="font-black text-cyan-300">النظرية السرية المعتمدة للفريق:</div>
            <p className="text-slate-200">1. {theory.whoClosedVault || '—'}</p>
            <p className="text-slate-200">2. {theory.howNaderDisappeared || '—'}</p>
            <p className="text-slate-200">3. {theory.wasItCrime || '—'}</p>
            <p className="text-slate-200">4. {theory.whatWasRealGoal || '—'}</p>
          </div>
        )}
      </div>
    );

    return (
      <div className="space-y-6">
        {/* Animated Vault Door Opening Sequence */}
        <div className="relative rounded-3xl overflow-hidden border-2 border-[#F5C451]/60 bg-[#070B16] shadow-[0_30px_80px_rgba(245,196,81,0.18)]">
          <div className="relative min-h-[340px] sm:min-h-[420px] flex items-center justify-center overflow-hidden">
            {/* Background Vault Scene */}
            <img
              src={CASE_02_FINAL_REVEAL.vaultImageSrc}
              alt="غرفة الخزنة السرية"
              className="absolute inset-0 w-full h-full object-cover opacity-45"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#070B16] via-[#070B16]/60 to-[#070B16]/75" />

            {/* Sliding Steel Doors Overlay */}
            <motion.div
              initial={{ x: '0%' }}
              animate={{ x: vaultDoorOpened ? '100%' : '0%' }}
              transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l from-[#1E293B] to-[#0F172A] border-l-4 border-[#F5C451]/50 z-20 pointer-events-none flex items-center justify-start pl-4 print:hidden"
            >
              <div className="w-10 h-28 rounded-l-xl bg-[#334155] border border-white/20" />
            </motion.div>
            <motion.div
              initial={{ x: '0%' }}
              animate={{ x: vaultDoorOpened ? '-100%' : '0%' }}
              transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-[#1E293B] to-[#0F172A] border-r-4 border-[#F5C451]/50 z-20 pointer-events-none flex items-center justify-end pr-4 print:hidden"
            >
              <div className="w-10 h-28 rounded-r-xl bg-[#334155] border border-white/20" />
            </motion.div>

            {/* Revealed Content Behind the Vault Door: Dr. Nader + Recorder */}
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.45, duration: 0.7 }}
              className="relative z-10 w-full max-w-5xl p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center"
            >
              <div className="md:col-span-5 flex flex-col items-center gap-3">
                <div className="relative w-52 sm:w-60 aspect-[3/4] rounded-3xl overflow-hidden border-2 border-[#F5C451] shadow-[0_20px_50px_rgba(245,196,81,0.3)] bg-[#080D1B]">
                  <img
                    src={CASE_02_FINAL_REVEAL.founder.imageSrc}
                    alt={CASE_02_FINAL_REVEAL.founder.nameAr}
                    className="w-full h-full object-cover object-top"
                  />
                  <div className="absolute bottom-2 right-2 w-16 h-16 rounded-2xl overflow-hidden border-2 border-cyan-300 shadow-lg bg-black">
                    <img
                      src={CASE_02_FINAL_REVEAL.recorderImageSrc}
                      alt="جهاز التسجيل الصوتي"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <div className="text-center">
                  <h3 className="text-xl font-black text-[#F5C451]">
                    {CASE_02_FINAL_REVEAL.founder.nameAr}
                  </h3>
                  <p className="text-xs font-bold text-slate-300">
                    {CASE_02_FINAL_REVEAL.founder.roleAr}
                  </p>
                </div>
              </div>

              <div className="md:col-span-7 space-y-4">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-emerald-950/80 border border-emerald-400/50 text-xs font-black text-emerald-300">
                  <Unlock className="w-4 h-4" />
                  <span>تم فتح الخزنة السرية · كشف الحقيقة الكاملة</span>
                </div>

                <div className="rounded-2xl bg-[#0B1222]/90 border border-[#F5C451]/45 p-5 space-y-3 shadow-xl">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-cyan-300 font-black text-xs sm:text-sm">
                      <Volume2 className="w-4 h-4" />
                      <span>{CASE_02_FINAL_REVEAL.fullRecordingTitleAr}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playTapeClip();
                        sfx.speakArabicOffline(CASE_02_FINAL_REVEAL.fullRecordingTextAr);
                      }}
                      className="px-3.5 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/40 text-cyan-200 text-xs font-black cursor-pointer print:hidden"
                    >
                      تشغيل التسجيل الصوتي
                    </button>
                  </div>

                  <p className="text-base sm:text-lg font-bold text-white leading-relaxed">
                    {CASE_02_FINAL_REVEAL.fullRecordingTextAr}
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* 6 Truth Bullets */}
        <div className="rounded-3xl bg-[#0F172A]/95 border border-white/10 p-6 space-y-4 shadow-xl">
          <div className="flex items-center gap-2 text-[#F5C451]">
            <Sparkles className="w-5 h-5" />
            <h3 className="text-xl font-black text-white">تفاصيل الحقيقة الكاملة للقضية الثانية</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {CASE_02_FINAL_REVEAL.truthSummaryPointsAr.map((point, idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-[#090F1E] border border-white/10 p-4 flex items-start gap-3"
              >
                <span className="w-7 h-7 rounded-lg bg-[#F5C451]/15 border border-[#F5C451]/45 text-[#F5C451] font-black text-xs flex items-center justify-center shrink-0 tabular-nums">
                  {idx + 1}
                </span>
                <p className="text-sm text-slate-100 leading-relaxed font-semibold">{point}</p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-gradient-to-r from-[#1E293B] via-[#131F3A] to-[#1E293B] border border-[#F5C451]/50 p-5 text-center">
            <p className="text-lg sm:text-2xl font-black text-[#F5C451]">
              {CASE_02_FINAL_REVEAL.closingQuoteAr}
            </p>
          </div>
        </div>

        {/* Final Scoreboard Comparison */}
        <div className="rounded-3xl bg-[#0B1222] border border-cyan-400/30 p-6 space-y-5 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Crown className="w-6 h-6 text-[#F5C451]" />
              <h3 className="text-xl font-black text-white">النتيجة النهائية للتحقيق</h3>
            </div>
            <span className="px-4 py-1.5 rounded-xl bg-[#F5C451]/15 border border-[#F5C451]/45 text-sm font-black text-[#F5C451]">
              {winnerLabel}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {renderTeamResultCard(
              redTeamName,
              result.redTotal,
              redBreakdown,
              redBadges,
              redTheory,
              true
            )}
            {renderTeamResultCard(
              blueTeamName,
              result.blueTotal,
              blueBreakdown,
              blueBadges,
              blueTheory,
              false
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2 print:hidden">
            <button
              type="button"
              onClick={() => {
                sfx.playTransition();
                onPlayAgain();
              }}
              className="game-btn-gold px-7 py-3 rounded-2xl text-base font-black cursor-pointer"
            >
              إعادة التحقيق من جديد
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.playClick();
                window.print();
              }}
              className="px-5 py-3 rounded-2xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-200 font-bold text-base flex items-center gap-2 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>طباعة التقرير النهائي</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.playClick();
                onBackToMenu();
              }}
              className="px-6 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-base cursor-pointer"
            >
              العودة للقائمة الرئيسية
            </button>
          </div>
        </div>
      </div>
    );
  }

  // FINAL CONFRONTATION FORM (Strictly Secret & Immutable once locked!)
  const renderTeamForm = (team: TeamId, teamName: string, theory: Case02TeamTheory) => {
    const isRed = team === 'red';
    return (
      <div
        className={`rounded-3xl p-5 border bg-[#0F172A]/95 space-y-4 shadow-xl ${
          isRed ? 'border-rose-500/45' : 'border-blue-500/45'
        }`}
      >
        <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div className="flex items-center gap-2.5">
            <span
              className={`w-3.5 h-3.5 rounded-full ${isRed ? 'bg-[#E11D48]' : 'bg-[#2563EB]'}`}
            />
            <h3 className="text-lg font-black text-white">{teamName}</h3>
          </div>
          {theory.locked && (
            <span className="px-3 py-1 rounded-xl bg-emerald-950/80 border border-emerald-400/50 text-xs font-black text-emerald-300 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5" />
              <span>مقفلة وسرية</span>
            </span>
          )}
        </div>

        {theory.locked ? (
          <div className="rounded-2xl bg-[#070B16] border border-emerald-400/35 p-6 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-400/45 flex items-center justify-center mx-auto">
              <EyeOff className="w-6 h-6 text-emerald-300" />
            </div>
            <div className="space-y-1">
              <div className="text-base font-black text-emerald-300">
                تم تثبيت وقفل نظرية {teamName} بنجاح
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                أصبحت الإجابة سرية ونهائية ولا يمكن تعديلها أو كشفها للفريق المنافس حتى يفتح مدير اللعبة الخزنة.
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-black text-cyan-200 mb-1">
                  1. {CASE_02_OPENING.mysteryQuestionsAr[0]}
                </label>
                <input
                  type="text"
                  value={theory.whoClosedVault}
                  onChange={(e) =>
                    onUpdateTheory(team, { ...theory, whoClosedVault: e.target.value })
                  }
                  placeholder="اكتب إجابتكم مدعومة بالدليل..."
                  className="w-full rounded-xl bg-[#080D1B] border border-white/15 focus:border-cyan-400 outline-none px-3.5 py-2.5 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-cyan-200 mb-1">
                  2. {CASE_02_OPENING.mysteryQuestionsAr[1]}
                </label>
                <input
                  type="text"
                  value={theory.howNaderDisappeared}
                  onChange={(e) =>
                    onUpdateTheory(team, { ...theory, howNaderDisappeared: e.target.value })
                  }
                  placeholder="فسّروا آلية الإغلاق..."
                  className="w-full rounded-xl bg-[#080D1B] border border-white/15 focus:border-cyan-400 outline-none px-3.5 py-2.5 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-cyan-200 mb-1">
                  3. {CASE_02_OPENING.mysteryQuestionsAr[2]}
                </label>
                <input
                  type="text"
                  value={theory.wasItCrime}
                  onChange={(e) =>
                    onUpdateTheory(team, { ...theory, wasItCrime: e.target.value })
                  }
                  placeholder="وضّحوا دور يوسف وآدم وفؤاد..."
                  className="w-full rounded-xl bg-[#080D1B] border border-white/15 focus:border-cyan-400 outline-none px-3.5 py-2.5 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-cyan-200 mb-1">
                  4. {CASE_02_OPENING.mysteryQuestionsAr[3]}
                </label>
                <textarea
                  rows={2}
                  value={theory.whatWasRealGoal}
                  onChange={(e) =>
                    onUpdateTheory(team, { ...theory, whatWasRealGoal: e.target.value })
                  }
                  placeholder="استنتجوا حقيقة اختفاء الدكتور نادر السالمي..."
                  className="w-full rounded-xl bg-[#080D1B] border border-white/15 focus:border-cyan-400 outline-none px-3.5 py-2.5 text-sm text-white"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleLockTeam(team)}
              className="game-btn-gold w-full py-3 rounded-xl text-sm font-black flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>تثبيت الإجابة السرية نهائيًا (لا يمكن التعديل بعد القفل)</span>
            </button>
          </>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header & Mystery Questions Recap */}
      <div className="rounded-3xl bg-[#0F172A]/95 border border-cyan-400/25 p-6 space-y-4 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-black text-[#F5C451]">
              <HelpCircle className="w-4 h-4" />
              <span>المرحلة الخامسة · المواجهة النهائية أمام باب الخزنة</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              تقديم النظرية النهائية السرية للفريقين
            </h2>
            <p className="text-sm text-slate-300">
              على كل فريق الإجابة عن الأسئلة الأربعة وتثبيت إجابته بسرية. بعد التثبيت تُخفى الإجابة وتُغلق تمامًا حتى يفتح مدير اللعبة الخزنة.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              sfx.playClick();
              onOpenGmPanel();
            }}
            className="px-4 py-3 rounded-2xl bg-[#1A2542] hover:bg-[#233259] border border-[#F5C451]/45 text-[#F5C451] font-black text-xs sm:text-sm flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>لوحة مدير اللعبة لكشف الحقيقة</span>
          </button>
        </div>
      </div>

      {/* Red Team & Blue Team Final Confrontation Forms */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {renderTeamForm('red', redTeamName, redTheory)}
        {renderTeamForm('blue', blueTeamName, blueTheory)}
      </div>

      {/* Waiting for Game Master Banner */}
      <div className="rounded-3xl bg-[#0B1222] border border-amber-400/35 p-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-right">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-amber-400/15 border border-amber-400/45 flex items-center justify-center shrink-0">
            <Lock className="w-5 h-5 text-[#F5C451]" />
          </div>
          <div>
            <div className="text-sm sm:text-base font-black text-white">
              الخزنة ما زالت مغلقة بانتظار إشارة مدير اللعبة
            </div>
            <p className="text-xs text-slate-400">
              يمكن لمدير اللعبة مراجعة النظريات السرية ومنح +{20} نقطة للحل الصحيح ثم الضغط على «إظهار الحقيقة النهائية».
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

