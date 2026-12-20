import type { ReactNode } from 'react';
import type { Player, PlayerStatus } from '@/game/types';
import { teams } from '@/game/mockData';
import {
  Crosshair,
  Flame,
  Skull,
  Stethoscope,
  Swords,
} from 'lucide-react';

export function TeamBadge({ team }: { team: Player['team'] }) {
  const t = teams[team];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold border ${
        team === 'girls'
          ? 'bg-pink-500/15 text-pink-300 border-pink-400/40'
          : 'bg-sky-500/15 text-sky-300 border-sky-400/40'
      }`}
    >
      {t.label}
    </span>
  );
}

export function StatusBadge({ status }: { status: PlayerStatus }) {
  if (status === 'alive') return null;
  const map =
    status === 'dead'
      ? { icon: Skull, label: 'سقط في المعركة', cls: 'bg-neon-danger/15 text-neon-danger border-neon-danger/40' }
      : { icon: Stethoscope, label: 'في المستشفى', cls: 'bg-amber-500/15 text-amber-300 border-amber-400/40' };
  const Icon = map.icon;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold border ${map.cls}`}>
      <Icon size={12} /> {map.label}
    </span>
  );
}

export function MostWantedBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-extrabold border bg-red-500/20 text-red-300 border-red-400/50 animate-pulse-glow">
      <Crosshair size={12} /> المطلوب رقم 1
    </span>
  );
}

export function StatChip({ icon, label, value, tone = 'default' }: {
  icon: ReactNode;
  label: string;
  value: string | number;
  tone?: 'default' | 'kill' | 'death' | 'heal' | 'gold';
}) {
  const tones = {
    default: 'text-slate-200',
    kill: 'text-neon-heal',
    death: 'text-neon-danger',
    heal: 'text-neon-blue',
    gold: 'text-neon-gold',
  };
  return (
    <div className="stat-chip">
      <span className={tones[tone]}>{icon}</span>
      <span className="text-slate-400 text-xs">{label}</span>
      <span className={`num-latin font-extrabold ${tones[tone]}`}>{value}</span>
    </div>
  );
}

export function PowerBar({ power, team }: { power: number; team: Player['team'] }) {
  const pct = Math.min(100, (power / 1600) * 100);
  return (
    <div className="h-1.5 w-full rounded-full bg-white/5 overflow-hidden">
      <div
        className={`h-full rounded-full bg-gradient-to-l ${teams[team].bar} transition-all duration-700`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export function Avatar({ player, size = 48 }: { player: Player; size?: number }) {
  const initials = player.name.slice(0, 2);
  const ring =
    player.team === 'girls'
      ? 'ring-pink-400/60 shadow-[0_0_16px_rgba(236,72,153,0.35)]'
      : 'ring-sky-400/60 shadow-[0_0_16px_rgba(56,189,248,0.35)]';
  return (
    <div
      className={`relative shrink-0 rounded-xl ring-2 ${ring} bg-gradient-to-br from-void-edge to-void-soft flex items-center justify-center font-black text-lg`}
      style={{ width: size, height: size }}
    >
      {player.avatarUrl ? (
        <img src={player.avatarUrl} alt={player.name} className="w-full h-full rounded-xl object-cover" />
      ) : (
        <span className={teams[player.team].text}>{initials}</span>
      )}
      {player.status === 'dead' && (
        <div className="absolute inset-0 rounded-xl bg-void/80 flex items-center justify-center">
          <Skull size={size / 3} className="text-neon-danger" />
        </div>
      )}
      {player.status === 'hospital' && (
        <div className="absolute inset-0 rounded-xl bg-void/60 flex items-center justify-center">
          <Stethoscope size={size / 3} className="text-amber-300" />
        </div>
      )}
    </div>
  );
}

export function SectionTitle({ icon, title, subtitle }: { icon: ReactNode; title: string; subtitle?: string }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <span className="w-10 h-10 rounded-xl bg-violet-deep/30 border border-violet-glow/40 flex items-center justify-center text-violet-glow">
        {icon}
      </span>
      <div>
        <h2 className="font-display text-2xl leading-tight text-white">{title}</h2>
        {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
      </div>
    </div>
  );
}

export function KillFeedTicker({ events }: { events: { id: string; text: string; kind: string }[] }) {
  const icons: Record<string, typeof Swords> = {
    kill: Swords,
    death: Skull,
    revive: Stethoscope,
    revenge: Flame,
    box: Flame,
    boss: Flame,
    sudden: Flame,
  };
  return (
    <div className="h-9 overflow-hidden border-y border-void-edge bg-void-soft/70">
      {events.slice(0, 1).map((e) => {
        const Icon = icons[e.kind] ?? Swords;
        return (
          <div key={e.id} className="h-9 flex items-center gap-2 px-4 text-sm animate-slide-up" dir="rtl">
            <Icon size={15} className="text-neon-gold shrink-0" />
            <span className="truncate text-slate-200">{e.text}</span>
          </div>
        );
      })}
    </div>
  );
}
