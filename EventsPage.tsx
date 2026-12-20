
import { useGameState } from '@/game/store';
import { SectionTitle } from '@/components/GameUI';
import type { GameEvent } from '@/game/types';
import { Calendar, Clock, Users, Gift, ArrowLeft } from 'lucide-react';

const statusLabel: Record<GameEvent['status'], { text: string; cls: string }> = {
  upcoming: { text: 'قريبًا', cls: 'bg-white/10 text-slate-300 border-white/20' },
  registration: { text: 'تسجيل مفتوح', cls: 'bg-neon-heal/15 text-neon-heal border-neon-heal/40' },
  live: { text: 'جارية الآن', cls: 'bg-neon-gold/15 text-neon-gold border-neon-gold/50 animate-pulse-glow' },
  ended: { text: 'منتهية', cls: 'bg-neon-danger/10 text-neon-danger border-neon-danger/30' },
};

export default function EventsPage() {
  const gs = useGameState();

  return (
    <div className="animate-slide-up">
      <SectionTitle icon={<Calendar size={20} />} title="الفعاليات" subtitle="فعاليات المنصة — الحالية والقادمة، وقابلة للإضافة مستقبلًا" />

      <div className="space-y-4">
        {gs.events.map((ev) => (
          <div key={ev.id} className={`panel clip-notch p-5 border-2 transition-all duration-300 hover:-translate-y-0.5 ${ev.isCurrent ? 'border-neon-gold/40' : 'border-void-edge'}`}>
            <div className="flex flex-col md:flex-row md:items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br shrink-0 flex items-center justify-center" style={{ background: `linear-gradient(135deg, var(--tw-gradient-stops))` }}>
                <div className={`w-full h-full rounded-xl bg-gradient-to-br ${ev.accent} flex items-center justify-center`}>
                  <Calendar size={24} className="text-white" />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-display text-xl text-white">{ev.name}</h3>
                  <span className={`text-[11px] font-bold rounded-full px-2.5 py-0.5 border ${statusLabel[ev.status].cls}`}>
                    {statusLabel[ev.status].text}
                  </span>
                  {ev.isCurrent && <span className="text-[11px] font-bold text-neon-gold">الفعالية الحالية</span>}
                </div>
                <p className="text-sm text-slate-400 mt-1">{ev.tagline}</p>
                <div className="flex gap-2 mt-2 flex-wrap">
                  <span className="stat-chip text-xs">
                    <Users size={12} className="text-violet-glow" />
                    <span className="num-latin font-bold text-white">{ev.playerCount}</span> لاعب
                  </span>
                  <span className="stat-chip text-xs">
                    <Gift size={12} className="text-neon-gold" />
                    <span className="num-latin font-bold text-white">{ev.prizePool}</span> جائزات
                  </span>
                  {ev.status === 'live' && (
                    <span className="stat-chip text-xs">
                      <Clock size={12} className="text-neon-heal" /> مباشر الآن
                    </span>
                  )}
                </div>
              </div>
              <button
                onClick={() => window.dispatchEvent(new CustomEvent('vadeq:navigate', { detail: ev.isCurrent ? 'battlefield' : 'events' }))}
                className="btn-war-primary text-sm flex items-center gap-2 shrink-0"
              >
                {ev.isCurrent ? 'شاهد المعركة' : 'التفاصيل قريبًا'}
                <ArrowLeft size={15} />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="panel clip-notch p-5 mt-6 border-violet-glow/30">
        <p className="text-sm text-slate-300 leading-relaxed">
          المنصة مصممة لاستقبال فعاليات جديدة دون إعادة بناء — كل فعالية لها سجلها الخاص باللاعبين والجوائز والسجل والمواسم.
        </p>
      </div>
    </div>
  );
}
