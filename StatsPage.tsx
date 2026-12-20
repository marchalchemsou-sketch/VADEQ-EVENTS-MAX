
import { useGameState } from '@/game/store';
import { useMemo } from 'react';
import { Avatar, SectionTitle, TeamBadge } from '@/components/GameUI';
import { teams } from '@/game/mockData';
import { BarChart3, Crown, Skull, Swords, TrendingDown } from 'lucide-react';

function LeaderRow({ p, metric, rank }: { p: ReturnType<typeof useGameState>['players'][number]; metric: number; rank: number }) {
  const medal = rank === 1 ? 'text-neon-gold' : rank === 2 ? 'text-slate-300' : rank === 3 ? 'text-amber-600' : 'text-slate-500';
  return (
    <div className="flex items-center gap-3 rounded-xl border border-void-edge bg-white/[0.03] px-4 py-3 hover:bg-violet-glow/5 transition-colors">
      <span className={`num-latin font-black text-xl w-8 text-center ${medal}`}>{rank}</span>
      <Avatar player={p} size={40} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-bold text-white text-sm truncate">{p.name}</span>
          <TeamBadge team={p.team} />
        </div>
        <div className="mt-1 h-1 w-full rounded bg-white/5 overflow-hidden max-w-[180px]">
          <div className={`h-full bg-gradient-to-l ${teams[p.team].bar}`} style={{ width: `${Math.min(100, metric)}%` }} />
        </div>
      </div>
      <span className={`num-latin font-black text-lg ${medal}`}>{metric}</span>
    </div>
  );
}

export default function StatsPage() {
  const gs = useGameState();

  const topKills = useMemo(() => [...gs.players].sort((a, b) => b.kills - a.kills).slice(0, 5), [gs.players]);
  const topDeaths = useMemo(() => [...gs.players].sort((a, b) => b.deaths - a.deaths).slice(0, 5), [gs.players]);
  const topWins = useMemo(() => [...gs.players].sort((a, b) => b.wins - a.wins).slice(0, 5), [gs.players]);

  const totalKills = gs.players.reduce((s, p) => s + p.kills, 0);
  const totalDeaths = gs.players.reduce((s, p) => s + p.deaths, 0);
  const girlsKills = gs.girlsPlayers.reduce((s, p) => s + p.kills, 0);
  const boysKills = gs.boysPlayers.reduce((s, p) => s + p.kills, 0);

  return (
    <div className="animate-slide-up">
      <SectionTitle icon={<BarChart3 size={20} />} title="إحصائيات الحرب" subtitle="القتلات والانتصارات والخسائر لكل فريق ولاعب" />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <div className="panel clip-notch p-4 text-center">
          <Swords size={20} className="mx-auto text-neon-heal mb-1" />
          <div className="num-latin font-black text-2xl text-white">{totalKills}</div>
          <div className="text-xs text-slate-400">إجمالي القتلات</div>
        </div>
        <div className="panel clip-notch p-4 text-center">
          <Skull size={20} className="mx-auto text-neon-danger mb-1" />
          <div className="num-latin font-black text-2xl text-white">{totalDeaths}</div>
          <div className="text-xs text-slate-400">إجمالي الموتى</div>
        </div>
        <div className="panel clip-notch p-4 text-center">
          <div className={`num-latin font-black text-2xl ${teams.girls.text}`}>{girlsKills}</div>
          <div className="text-xs text-slate-400">قتلات البنات</div>
        </div>
        <div className="panel clip-notch p-4 text-center">
          <div className={`num-latin font-black text-2xl ${teams.boys.text}`}>{boysKills}</div>
          <div className="text-xs text-slate-400">قتلات الأولاد</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div>
          <h3 className="font-display text-xl text-neon-heal flex items-center gap-2 mb-3"><Swords size={18} /> أعلى القتلات</h3>
          <div className="space-y-2">
            {topKills.map((p, i) => <LeaderRow key={p.id} p={p} metric={p.kills} rank={i + 1} />)}
          </div>
        </div>
        <div>
          <h3 className="font-display text-xl text-neon-danger flex items-center gap-2 mb-3"><TrendingDown size={18} /> أكثر الموتى</h3>
          <div className="space-y-2">
            {topDeaths.map((p, i) => <LeaderRow key={p.id} p={p} metric={p.deaths} rank={i + 1} />)}
          </div>
        </div>
        <div>
          <h3 className="font-display text-xl text-neon-gold flex items-center gap-2 mb-3"><Crown size={18} /> أكثر الانتصارات</h3>
          <div className="space-y-2">
            {topWins.map((p, i) => <LeaderRow key={p.id} p={p} metric={p.wins * 10} rank={i + 1} />)}
          </div>
        </div>
      </div>
    </div>
  );
}
