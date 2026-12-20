import { useGameState } from '@/game/store';
import { useMemo } from 'react';
import { Avatar, MostWantedBadge, SectionTitle, StatusBadge, TeamBadge } from '@/components/GameUI';
import { Crown, IdCard, Skull, Sparkles, Swords, Target, TrendingDown, TrendingUp } from 'lucide-react';

function StatRow({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: number; color: string }) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-void-edge bg-white/[0.03] px-4 py-3">
      <span className="flex items-center gap-2 text-sm text-slate-300">
        <span className={color}>{icon}</span> {label}
      </span>
      <span className={`num-latin font-black text-lg ${color}`}>{value}</span>
    </div>
  );
}

export default function PlayerCardPage() {
  const gs = useGameState();
  const selected = gs.currentPlayer;

  const rank = useMemo(() => {
    if (!selected) return null;
    const sorted = [...gs.players].sort((a, b) => b.kills - a.kills);
    return sorted.findIndex((p) => p.id === selected.id) + 1;
  }, [gs.players, selected]);

  if (!selected) return <div className="panel p-10 text-center text-slate-400">لا يوجد لاعب محدد لعرض بطاقته حاليًا.</div>;

  const kd = selected.deaths === 0 ? selected.kills : (selected.kills / selected.deaths).toFixed(2);

  return (
    <div className="animate-slide-up">
      <SectionTitle icon={<IdCard size={20} />} title="بطاقة اللاعب" subtitle="ملف اللاعب الحالي وإحصائياته القتالية" />

      <div className="panel clip-notch overflow-hidden">
        <div className={`h-2 bg-gradient-to-l ${selected.team === 'girls' ? 'from-pink-600 to-rose-400' : 'from-sky-600 to-cyan-400'}`} />
        <div className="p-6 flex flex-col md:flex-row items-center gap-6">
          <div className="relative">
            <Avatar player={selected} size={96} />
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 num-latin text-xs font-black bg-neon-gold text-void-soft rounded-full px-2.5 py-0.5 shadow-gold">
              LV {selected.level}
            </div>
          </div>
          <div className="flex-1 text-center md:text-right">
            <div className="flex items-center gap-2 flex-wrap justify-center md:justify-start">
              <h3 className="font-display text-3xl text-white">{selected.name}</h3>
              <span className="num-latin text-sm font-black text-neon-gold bg-neon-gold/10 border border-neon-gold/40 rounded-full px-2.5 py-0.5">#{selected.playerNumber}</span>
              <TeamBadge team={selected.team} />
              <StatusBadge status={selected.status} />
              {selected.isMostWanted && <MostWantedBadge />}
            </div>
            <div className="text-sm text-slate-400 mt-1 flex items-center gap-2 justify-center md:justify-start">
              <Sparkles size={14} className="text-neon-gold" />
              خبرة <span className="num-latin font-bold text-slate-200">{selected.xp}</span>
              · قوة قتالية <span className="num-latin font-bold text-neon-gold">{selected.power}</span>
            </div>
            <div className="mt-3 h-2 w-full max-w-md rounded-full bg-white/5 overflow-hidden">
              <div className="h-full rounded-full bg-gradient-to-l from-amber-500 to-neon-gold transition-all duration-700" style={{ width: `${(selected.xp / 1000) * 100}%` }} />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
        <div className="space-y-2.5">
          <StatRow icon={<Swords size={16} />} label="عدد القتلات" value={selected.kills} color="text-neon-heal" />
          <StatRow icon={<Skull size={16} />} label="مرات الموت" value={selected.deaths} color="text-neon-danger" />
          <StatRow icon={<Target size={16} />} label="نسبة القتل/الموت" value={Number(kd)} color="text-neon-blue" />
        </div>
        <div className="space-y-2.5">
          <StatRow icon={<TrendingUp size={16} />} label="الانتصارات" value={selected.wins} color="text-neon-gold" />
          <StatRow icon={<TrendingDown size={16} />} label="الخسائر" value={selected.losses} color="text-slate-300" />
          <StatRow icon={<Crown size={16} />} label="الترتيب بين اللاعبين" value={rank ?? 0} color="text-violet-glow" />
        </div>
      </div>
    </div>
  );
}
