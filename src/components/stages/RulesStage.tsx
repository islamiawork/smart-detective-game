import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, CheckCircle2, HelpCircle, RefreshCw, Star, Trophy, Users } from 'lucide-react';
import { sfx } from '../../utils/sfx';

interface RulesStageProps {
  questionCount: number;
  evidenceCount?: number;
  trueAnswerBonus?: number;
  mode: 'how-to-play' | 'pre-match';
  onContinue: () => void;
}

export const RulesStage: React.FC<RulesStageProps> = ({
  questionCount,
  evidenceCount = 5,
  trueAnswerBonus = 20,
  mode,
  onContinue,
}) => {
  const rules = [
    {
      icon: Users,
      number: '01',
      title: 'فريقان يتنافسان',
      desc: 'يتواجه الفريق الأحمر والفريق الأزرق في سباق ذكاء لكشف غموض القضية.',
      accent: 'text-[#F5C451]',
    },
    {
      icon: HelpCircle,
      number: '02',
      title: `${questionCount} أسئلة و${evidenceCount} أدلة`,
      desc: `كل إجابة صحيحة تمنح نقاطًا وتفتح دليلًا جديدًا من أدلة القضية حتى اكتمال الأدلة الـ ${evidenceCount}.`,
      accent: 'text-[#93C5FD]',
    },
    {
      icon: CheckCircle2,
      number: '03',
      title: '2 إلى 4 اختيارات لكل سؤال',
      desc: 'تظهر الاختيارات بوضوح أمام الفريقين (A - B - C - D) ويُعتمد الاختيار الأول فقط.',
      accent: 'text-[#34D399]',
    },
    {
      icon: RefreshCw,
      number: '04',
      title: 'التناوب في الإجابة',
      desc: 'السؤال الأول للفريق الأحمر، والثاني للأزرق، ويستمر التناوب حتى نهاية جولة الأسئلة.',
      accent: 'text-[#C4B5FD]',
    },
    {
      icon: Star,
      number: '05',
      title: `نقاط الأسئلة والاتهام (+${trueAnswerBonus})`,
      desc: `كل سؤال صحيح يمنح نقاطًا، وبعد الاستجواب وتحليل الأدلة يمنح الاتهام الصحيح +${trueAnswerBonus} نقطة إضافية!`,
      accent: 'text-[#F5C451]',
    },
    {
      icon: Trophy,
      number: '06',
      title: 'كشف الحقيقة والفوز',
      desc: 'بعد تثبيت كل فريق لاتهامه السري والدليل الرئيسي، تُكشف الحقيقة ويُعلن الفريق الفائز بالمجموع الأعلى.',
      accent: 'text-[#FDA4AF]',
    },
  ];

  return (
    <div className="relative w-full min-h-screen detective-room-bg flex flex-col justify-center items-center px-4 md:px-10 py-8 overflow-hidden">
      <div className="absolute inset-0 detective-grid-overlay pointer-events-none" />

      <div className="relative z-10 max-w-6xl w-full flex flex-col items-center gap-8">
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-2"
        >
          <p className="text-sm font-extrabold tracking-widest text-[#F5C451] uppercase">
            MISSION RULES · قواعد التحقيق
          </p>
          <h2 className="text-3xl md:text-5xl font-black text-white">كيف نلعب المحقق الذكي؟</h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 w-full">
          {rules.map((rule, idx) => {
            const Icon = rule.icon;
            return (
              <motion.div
                key={rule.number}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: idx * 0.07 }}
                className="game-panel rounded-2xl p-6 flex flex-col gap-3 hover:border-[#F5C451]/60 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
                    <Icon className={`w-6 h-6 ${rule.accent}`} />
                  </div>
                  <span className="text-2xl font-black text-white/20 tabular-nums">{rule.number}</span>
                </div>
                <h3 className="text-xl font-black text-white">{rule.title}</h3>
                <p className="text-base text-white/80 leading-relaxed">{rule.desc}</p>
              </motion.div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => {
            sfx.playTransition();
            onContinue();
          }}
          className="game-btn-gold flex items-center gap-3 px-10 py-4 rounded-2xl text-xl font-black cursor-pointer"
        >
          <span>
            {mode === 'pre-match' ? 'انطلاق المهمة · START' : 'العودة للقائمة الرئيسية'}
          </span>
          <ArrowLeft className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};
