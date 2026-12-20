import { useGameState } from '@/game/store';
import { SectionTitle } from '@/components/GameUI';
import { Crown, CalendarDays, Archive, Trophy, Users } from 'lucide-react';

const fmt = (ts: number) => new Date(ts).toLocaleDateString('ar', { day: 'numeric', month: 'long', year: 'numeric' });

export default function SeasonsPage() {
  const gs = useGameState();
  const active = gs.seasons.find((s) => s.active);
  const archive = gs.seasons.filter((s) => !s.active);

  const topPlayers = [...gs.players].sort((a, b) => b.kills * 10 + b.wins * 20 + b.xp - (a.kills * 10 + a.wins * 20 + a.xp)).slice(0, 5);

  return (
    <div className="animate-slide-up">
      <SectionTitle icon={<Crown size={20} />} title="المواسم" subtitle="المواسم التنافسية — الترتيب والأرشيف ومكافآت النهاية" />

      {/* الموسم الحالي */}
      {active && (
        <div className="panel clip-notch p-6 border-neon-gold/40 mb-8">
          <div className="flex items-center gap-3 mb-4 flex-wrap">
            <span className="w-11 h-11 rounded-xl bg-neon-gold/15 border border-neon-gold/40 flex items-center justify-center">
              <Trophy size={22} className="text-neon-gold" />
            </span>
            <div>
              <div className="text-xs text-slate-400">الموسم النشط</div>
              <h3 className="font-display text-2xl text-white">{active.name}</h3>
            </div>
            <span className="stat-chip mr-auto">
              <CalendarDays size={13} className="text-slate-400" />
              <span className="text-xs text-slate-300">{fmt(active.startsAt)} — {fmt(active.endsAt)}</span>
            </span>
          </div>

          <h4 className="font-bold text-white text-sm mb-3">ترتيب اللاعبين</h4>
          <div className="space-y-2">
            {topPlayers.map((p, i) => (
              <div key={p.id} className="flex items-center gap-3 rounded-lg border border-void-edge bg-white/[0.03] px-3 py-2">
                <span className={`num-latin font-black w-6 text-center ${i === 0 ? 'text-neon-gold' : i === 1 ? 'text-slate-300' : i === 2 ? 'text-amber-600' : 'text-slate-500'}`}>{i + 1}</span>
                <span className="num-latin text-[11px] font-bold text-slate-400">#{p.playerNumber}</span>
                <span className="font-bold text-white text-sm flex-1">{p.name}</span>
                <span className="num-latin text-sm text-slate-300">{p.kills * 10 + p.wins * 20 + p.xp}</span>
                <span className="text-[11px] text-slate-500">نقطة</span>
              </div>
            ))}
          </div>

          <div className="mt-4 rounded-xl border border-amber-400/30 bg-amber-400/5 p-3">
            <div className="text-xs font-bold text-amber-300 mb-1">مكافآت نهاية الموسم</div>
            <p className="text-xs text-slate-400">الأول: صندوقان أسطوريان + 500 عملة · الثاني: صندوق مهام + 250 عملة · الثالث: صندوق عادي + 100 عملة</p>
          </div>
        </div>
      )}

      {/* الأرشيف */}
      <h3 className="font-display text-xl text-white flex items-center gap-2 mb-3">
        <Archive size={18} className="text-violet-glow" /> أرشيف المواسم السابقة
      </h3>
      {archive.length === 0 ? (
        <div className="panel p-8 text-center text-slate-400 text-sm">لا مواسم سابقة بعد.</div>
      ) : (
        <div className="space-y-3">
          {archive.map((s) => (
            <div key={s.id} className="panel clip-notch p-4 flex flex-col md:flex-row md:items-center gap-3">
              <div className="flex-1">
                <div className="font-bold text-white text-sm">{s.name}</div>
                <div className="text-xs text-slate-500 mt-0.5">{fmt(s.startsAt)} — {fmt(s.endsAt)}</div>
              </div>
              {s.champion && (
                <span className="stat-chip text-sm mr-auto">
                  <Users size={13} className="text-neon-gold" />
                  البطل: <span className="font-bold text-neon-gold">{s.champion}</span>
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
