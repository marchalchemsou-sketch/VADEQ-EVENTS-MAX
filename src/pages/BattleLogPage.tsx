import { useGameState } from '@/game/store';
import { useMemo, useState } from 'react';
import { SectionTitle } from '@/components/GameUI';
import { teams } from '@/game/mockData';
import type { BattleEvent } from '@/game/types';
import { Bomb, Crown, Eye, HeartPulse, History, Package, Play, RotateCcw, Skull, Swords, Target, Zap } from 'lucide-react';

const kindMeta: Record<BattleEvent['kind'], { label: string; icon: typeof Swords; cls: string }> = {
  turnStart: { label: 'بداية دور', icon: Play, cls: 'text-sky-300 border-sky-400/40 bg-sky-400/10' },
  turnEnd: { label: 'نهاية دور', icon: RotateCcw, cls: 'text-slate-300 border-white/20 bg-white/5' },
  kill: { label: 'قتل', icon: Swords, cls: 'text-neon-heal border-neon-heal/40 bg-neon-heal/10' },
  death: { label: 'موت', icon: Skull, cls: 'text-neon-danger border-neon-danger/40 bg-neon-danger/10' },
  revive: { label: 'إنعاش', icon: HeartPulse, cls: 'text-neon-blue border-neon-blue/40 bg-neon-blue/10' },
  itemUse: { label: 'معدة', icon: Package, cls: 'text-amber-300 border-amber-400/40 bg-amber-400/10' },
  box: { label: 'صندوق', icon: Package, cls: 'text-amber-300 border-amber-400/40 bg-amber-400/10' },
  boss: { label: 'زعيم', icon: Bomb, cls: 'text-red-300 border-red-400/40 bg-red-400/10' },
  sudden: { label: 'حدث مفاجئ', icon: Zap, cls: 'text-violet-glow border-violet-glow/40 bg-violet-glow/10' },
  revenge: { label: 'انتقام', icon: Target, cls: 'text-pink-300 border-pink-400/40 bg-pink-400/10' },
  lastSurvivor: { label: 'الناجي الأخير', icon: Crown, cls: 'text-neon-gold border-neon-gold/40 bg-neon-gold/10' },
  shop: { label: 'متجر', icon: Package, cls: 'text-slate-300 border-white/20 bg-white/5' },
  mission: { label: 'مهمة', icon: Target, cls: 'text-sky-300 border-sky-400/40 bg-sky-400/10' },
  system: { label: 'السيرفر', icon: History, cls: 'text-slate-300 border-white/20 bg-white/5' },
};

const filters: Array<{ key: 'all' | BattleEvent['kind']; label: string }> = [
  { key: 'all', label: 'الكل' },
  { key: 'kill', label: 'قتل' },
  { key: 'death', label: 'موت' },
  { key: 'revive', label: 'إنعاش' },
  { key: 'revenge', label: 'انتقام' },
  { key: 'box', label: 'صناديق' },
  { key: 'boss', label: 'زعيم' },
];

const timeAgo = (at: number) => {
  const s = Math.floor((Date.now() - at) / 1000);
  if (s < 60) return `قبل ${s} ثانية`;
  const m = Math.floor(s / 60);
  if (m < 60) return `قبل ${m} دقيقة`;
  return `قبل ${Math.floor(m / 60)} ساعة`;
};

export default function BattleLogPage() {
  const gs = useGameState();
  const [filter, setFilter] = useState<'all' | BattleEvent['kind']>('all');
  const [replay, setReplay] = useState<BattleEvent | null>(null);

  const filtered = useMemo(
    () => gs.battleLog.filter((e) => (filter === 'all' ? true : e.kind === filter)),
    [gs.battleLog, filter],
  );

  return (
    <div className="animate-slide-up">
      <SectionTitle icon={<History size={20} />} title="سجل المعارك" subtitle="كل حدث على الساحة مع إمكانية إعادة العرض" />

      <div className="flex gap-2 mb-5 overflow-x-auto pb-2">
        {filters.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`btn-war whitespace-nowrap text-sm px-4 ${filter === f.key ? 'btn-war-primary' : 'btn-war-ghost'}`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="space-y-2.5">
        {filtered.map((e) => {
          const meta = kindMeta[e.kind];
          const Icon = meta.icon;
          return (
            <button
              key={e.id}
              onClick={() => setReplay(e)}
              className="w-full panel clip-notch p-4 text-right flex items-center gap-4 hover:border-violet-glow/40 hover:bg-violet-glow/5 transition-all duration-200 group"
            >
              <span className={`w-10 h-10 shrink-0 rounded-xl border flex items-center justify-center ${meta.cls}`}>
                <Icon size={18} />
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-slate-200 truncate">{e.text}</p>
                <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-2">
                  <span>جولة <span className="num-latin">{e.round}</span></span>
                  <span>·</span>
                  <span>{timeAgo(e.at)}</span>
                  <span className={`font-bold ${teams[e.team].text}`}>· {teams[e.team].label}</span>
                </div>
              </div>
              <span className="flex items-center gap-1 text-xs text-violet-glow opacity-0 group-hover:opacity-100 transition-opacity">
                <Eye size={14} /> إعادة عرض
              </span>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="panel p-10 text-center text-slate-400 text-sm">لا أحداث بهذا التصنيف بعد.</div>
      )}

      {replay && (
        <div className="fixed inset-0 z-50 bg-void/85 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setReplay(null)}>
          <div className="panel clip-notch p-6 max-w-md w-full border-violet-glow/50 animate-slide-up" onClick={(ev) => ev.stopPropagation()}>
            <div className="flex items-center gap-3 mb-4">
              <span className={`w-11 h-11 rounded-xl border flex items-center justify-center ${kindMeta[replay.kind].cls}`}>
                {(() => { const I = kindMeta[replay.kind].icon; return <I size={20} />; })()}
              </span>
              <div>
                <div className="font-display text-xl text-white">إعادة عرض الحدث</div>
                <div className="text-xs text-slate-400">
                  جولة <span className="num-latin">{replay.round}</span> · {kindMeta[replay.kind].label}
                </div>
              </div>
            </div>
            <div className="rounded-xl border border-void-edge bg-void-soft/70 p-4 text-slate-200 leading-relaxed" dir="rtl">
              {replay.text}
            </div>
            <button onClick={() => setReplay(null)} className="btn-war-ghost w-full mt-4">إغلاق</button>
          </div>
        </div>
      )}
    </div>
  );
}
