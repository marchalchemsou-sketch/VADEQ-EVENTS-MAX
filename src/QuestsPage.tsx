import { useGameState } from '@/game/store';
import { SectionTitle } from '@/components/GameUI';
import { Calendar, CalendarDays, CheckCircle2, Flame, Sparkles, Swords } from 'lucide-react';
import type { Quest } from '@/game/types';

const scopeMeta: Record<Quest['scope'], { label: string; icon: typeof Swords; cls: string }> = {
  daily: { label: 'يومية', icon: Calendar, cls: 'text-sky-300 border-sky-400/40 bg-sky-400/10' },
  weekly: { label: 'أسبوعية', icon: CalendarDays, cls: 'text-violet-glow border-violet-glow/40 bg-violet-glow/10' },
  event: { label: 'خاصة بالفعالية', icon: Flame, cls: 'text-neon-gold border-neon-gold/40 bg-neon-gold/10' },
};

const metricLabel: Record<Quest['metric'], string> = {
  kills: 'قتلات',
  wins: 'انتصارات',
  participation: 'مشاركات في الأدوار',
  itemUse: 'استخدام معدات',
};

export default function QuestsPage() {
  const gs = useGameState();

  const grouped = (['daily', 'weekly', 'event'] as const).map((scope) => ({
    scope,
    quests: gs.quests.filter((q) => q.scope === scope),
  }));

  return (
    <div className="animate-slide-up">
      <SectionTitle icon={<Swords size={20} />} title="المهام" subtitle="مهام يومية وأسبوعية وخاصة بالفعالية — مكافآت XP وعملات وصناديق" />

      {grouped.map(({ scope, quests }) => (
        <div key={scope} className="mb-8">
          <h3 className="font-display text-xl text-white mb-3 flex items-center gap-2">
            {(() => { const Icon = scopeMeta[scope].icon; return <Icon size={18} className="text-neon-gold" />; })()}
            المهام {scopeMeta[scope].label}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {quests.map((q) => {
              const prog = gs.questProgress[q.id];
              const pct = prog ? Math.min(100, (prog.progress / q.target) * 100) : 0;
              const done = prog?.claimed ?? false;
              const meta = scopeMeta[q.scope];
              return (
                <div key={q.id} className={`panel clip-notch p-4 border ${done ? 'border-neon-heal/40' : 'border-void-edge'} transition-all duration-300 hover:-translate-y-0.5`}>
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`text-[11px] font-bold rounded-full px-2 py-0.5 border ${meta.cls}`}>{meta.label}</span>
                    {done && <CheckCircle2 size={15} className="text-neon-heal mr-auto" />}
                  </div>
                  <h4 className="font-bold text-white text-sm">{q.title}</h4>
                  <p className="text-xs text-slate-400 mt-1">{q.description}</p>

                  {/* شريط التقدم */}
                  <div className="mt-3">
                    <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                      <span>{metricLabel[q.metric]}</span>
                      <span className="num-latin">{prog?.progress ?? 0} / {q.target}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                      <div className="h-full rounded-full bg-gradient-to-l from-violet-deep to-violet-glow transition-all duration-500" style={{ width: `${pct}%` }} />
                    </div>
                  </div>

                  <div className="flex gap-2 mt-3 flex-wrap">
                    <span className="stat-chip text-[11px] px-2 py-1">
                      <Sparkles size={11} className="text-violet-glow" />
                      <span className="num-latin font-bold">{q.rewardXp}</span> XP
                    </span>
                    <span className="stat-chip text-[11px] px-2 py-1">
                      <span className="num-latin font-bold text-neon-gold">{q.rewardCoins}</span> عملة
                    </span>
                    {q.rewardBox && (
                      <span className="stat-chip text-[11px] px-2 py-1">
                        صندوق {q.rewardBox === 'normal' ? 'عادي' : q.rewardBox === 'missions' ? 'مهام' : 'أسطوري'}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}

      <div className="panel clip-notch p-4 border-violet-glow/30 text-sm text-slate-300 leading-relaxed">
        المهام تتتبع تقدمك تلقائيًا أثناء القتال والصناديق والاستخدام — عند اكتمالها تُحصّل المكافأة من السيرفر.
      </div>
    </div>
  );
}
