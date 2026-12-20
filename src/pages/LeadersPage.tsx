import { useGameState } from '@/game/store';
import { Avatar, SectionTitle, TeamBadge } from '@/components/GameUI';
import { teams } from '@/game/mockData';
import { useMemo } from 'react';
import { BarChart3, Crosshair, Crown, Medal, Shield, Sparkles, Target, TrendingUp, Zap } from 'lucide-react';
import type { Player } from '@/game/types';

function LeaderRow({ p, metric, rank, suffix }: { p: Player; metric: string | number; rank: number; suffix?: string }) {
  const medal = rank === 1 ? 'text-neon-gold' : rank === 2 ? 'text-slate-300' : rank === 3 ? 'text-amber-600' : 'text-slate-500';
  return (
    <div className="flex items-center gap-3 rounded-xl border border-void-edge bg-white/[0.03] px-4 py-3 hover:bg-violet-glow/5 transition-colors">
      <span className={`num-latin font-black text-xl w-8 text-center ${medal}`}>{rank}</span>
      <Avatar player={p} size={40} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="num-latin text-[11px] font-black text-neon-gold">#{p.playerNumber}</span>
          <span className="font-bold text-white text-sm truncate">{p.name}</span>
          <TeamBadge team={p.team} />
        </div>
      </div>
      <span className={`num-latin font-black text-lg ${medal}`}>{metric}{suffix}</span>
    </div>
  );
}

export default function LeadersPage() {
  const gs = useGameState();

  const boards = useMemo(() => {
    const sorted = (fn: (p: Player) => number) => [...gs.players].sort((a, b) => fn(b) - fn(a)).slice(0, 5);
    return [
      { title: 'أعلى القتلات', icon: <Crosshair size={18} className="text-neon-heal" />, players: sorted((p) => p.kills), metric: (p: Player) => p.kills },
      { title: 'أعلى الانتصارات', icon: <TrendingUp size={18} className="text-neon-gold" />, players: sorted((p) => p.wins), metric: (p: Player) => p.wins },
      { title: 'أعلى XP', icon: <Sparkles size={18} className="text-violet-glow" />, players: sorted((p) => p.xp), metric: (p: Player) => p.xp },
      { title: 'أعلى سلسلة قتل', icon: <Zap size={18} className="text-neon-blue" />, players: sorted((p) => p.killStreak), metric: (p: Player) => p.killStreak },
      { title: 'أفضل ضد الزعماء', icon: <Shield size={18} className="text-neon-danger" />, players: sorted((p) => p.bossDamage), metric: (p: Player) => p.bossDamage },
    ];
  }, [gs.players]);

  const bestPlayer = useMemo(() => [...gs.players].sort((a, b) => b.kills * 10 + b.wins * 20 + b.xp - (a.kills * 10 + a.wins * 20 + a.xp))[0] ?? null, [gs.players]);

  const bestTeam = useMemo(() => {
    if (!gs.snapshot) return null;
    return gs.snapshot.girlsScore >= gs.snapshot.boysScore ? 'girls' : 'boys';
  }, [gs.snapshot]);

  const topRevenger = useMemo(() => {
    const revengers = gs.battleLog.filter((e) => e.kind === 'revenge');
    const count: Record<string, number> = {};
    revengers.forEach((e) => { count[e.playerId] = (count[e.playerId] ?? 0) + 1; });
    const topId = Object.entries(count).sort((a, b) => b[1] - a[1])[0]?.[0];
    return gs.players.find((p) => p.id === topId) ?? null;
  }, [gs.battleLog, gs.players]);

  return (
    <div className="animate-slide-up">
      <SectionTitle icon={<BarChart3 size={20} />} title="المتصدرون" subtitle="أفضل اللاعبين والفرق في كل التصنيفات" />

      {/* أفضل لاعب وفريق */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {bestPlayer && (
          <div className="panel clip-notch p-5 border-neon-gold/40 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-neon-gold/15 border border-neon-gold/40 flex items-center justify-center shrink-0">
              <Crown size={24} className="text-neon-gold" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs text-slate-400">أفضل لاعب</div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-display text-xl text-white">{bestPlayer.name}</span>
                <TeamBadge team={bestPlayer.team} />
              </div>
            </div>
            <Avatar player={bestPlayer} size={52} />
          </div>
        )}
        {bestTeam && (
          <div className={`panel clip-notch p-5 flex items-center gap-4 ${bestTeam === 'girls' ? 'border-pink-400/40' : 'border-sky-400/40'}`}>
            <div className={`w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 ${bestTeam === 'girls' ? 'bg-pink-500/15 border-pink-400/40' : 'bg-sky-500/15 border-sky-400/40'}`}>
              <Medal size={24} className={bestTeam === 'girls' ? 'text-pink-300' : 'text-sky-300'} />
            </div>
            <div className="flex-1">
              <div className="text-xs text-slate-400">أفضل فريق</div>
              <div className={`font-display text-xl ${teams[bestTeam].text}`}>{teams[bestTeam].label}</div>
            </div>
            <span className="num-latin font-black text-3xl text-white">
              {bestTeam === 'girls' ? gs.snapshot?.girlsScore : gs.snapshot?.boysScore}
            </span>
          </div>
        )}
      </div>

      {/* أعلى انتقام */}
      {topRevenger && (
        <div className="panel clip-notch p-4 border-pink-400/40 mb-6 flex items-center gap-3">
          <Target size={20} className="text-pink-300" />
          <span className="text-sm text-slate-300">أكثر لاعب حقق انتقامًا:</span>
          <span className="font-bold text-white">{topRevenger.name}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {boards.map((board) => (
          <div key={board.title}>
            <h3 className="font-display text-lg text-white flex items-center gap-2 mb-3">{board.icon} {board.title}</h3>
            <div className="space-y-2">
              {board.players.map((p, i) => (
                <LeaderRow key={p.id} p={p} metric={board.metric(p)} rank={i + 1} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
