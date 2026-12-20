import { Avatar, PowerBar, SectionTitle, StatusBadge, TeamBadge } from '@/components/GameUI';
import { useGameState } from '@/game/store';
import { Gamepad2, Search, Tv } from 'lucide-react';
import { useMemo, useState } from 'react';

export default function PlayersPage() {
  const gs = useGameState();
  const [query, setQuery] = useState('');
  const [teamFilter, setTeamFilter] = useState<'all' | 'girls' | 'boys'>('all');

  const filtered = useMemo(() => {
    const q = query.trim();
    return gs.players
      .filter((p) => (teamFilter === 'all' ? true : p.team === teamFilter))
      .filter((p) => (q ? p.name.includes(q) || p.kickUsername.includes(q.toLowerCase()) || p.playerNumber.includes(q) : true));
  }, [gs.players, query, teamFilter]);

  return (
    <div className="animate-slide-up">
      <SectionTitle icon={<Gamepad2 size={20} />} title="قائمة اللاعبين" subtitle="أرقام اللاعبين وحسابات Kick على الساحة" />

      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث بالاسم أو رقم اللاعب أو معرّف Kick..."
            className="w-full rounded-xl bg-void-soft border border-void-edge py-2.5 pr-10 pl-4 text-sm outline-none focus:border-violet-glow/60 transition-colors"
          />
        </div>
        <div className="flex gap-2">
          {([['all', 'الكل'], ['girls', 'البنات'], ['boys', 'الأولاد']] as const).map(([v, label]) => (
            <button
              key={v}
              onClick={() => setTeamFilter(v)}
              className={`btn-war text-sm px-4 ${teamFilter === v ? 'btn-war-primary' : 'btn-war-ghost'}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((p) => (
          <div key={p.id} className="panel clip-notch p-4 hover:border-violet-glow/40 transition-all duration-300 hover:-translate-y-0.5">
            <div className="flex items-center gap-3">
              <Avatar player={p} size={52} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="num-latin text-xs font-black text-neon-gold">#{p.playerNumber}</span>
                  <span className="font-bold text-white truncate">{p.name}</span>
                </div>
                <div className="text-xs text-slate-400 mt-0.5">مستوى <span className="num-latin font-bold text-neon-gold">{p.level}</span></div>
              </div>
              <TeamBadge team={p.team} />
            </div>
            <div className="mt-3 space-y-1.5">
              <div className="flex items-center justify-between text-xs rounded-lg bg-white/[0.04] border border-void-edge px-3 py-2">
                <span className="text-slate-300">رقم اللاعب</span>
                <span dir="ltr" className="num-latin font-bold text-neon-gold">{p.playerNumber}</span>
              </div>
              <div className="flex items-center justify-between text-xs rounded-lg bg-white/[0.04] border border-void-edge px-3 py-2">
                <span className="flex items-center gap-1.5 text-slate-300">
                  <Tv size={13} className="text-[#53fc18]" /> Kick
                </span>
                <span dir="ltr" className="num-latin font-bold text-slate-100">{p.kickUsername}</span>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2 flex-wrap">
              <StatusBadge status={p.status} />
              <div className="flex-1 min-w-[80px]"><PowerBar power={p.power} team={p.team} /></div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="panel p-10 text-center text-slate-400">لا يوجد لاعبون مطابقون للبحث.</div>
      )}
    </div>
  );
}
