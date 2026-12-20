
import { useEffect, useMemo, useState } from 'react';
import {
  Crosshair,
  Crown,
  HeartPulse,
  Package,
  Play,
  RotateCcw,
  Skull,
  Swords,
  Target,
  Zap,
} from 'lucide-react';

import { useGameState } from '@/game/store';
import { SectionTitle } from '@/components/GameUI';
import { teams } from '@/game/mockData';
import type { BattleEvent } from '@/game/types';

const kindMeta: Record<
  BattleEvent['kind'],
  { label: string; icon: typeof Swords; cls: string }
> = {
  turnStart: {
    label: 'بداية دور',
    icon: Play,
    cls: 'text-sky-300 border-sky-400/40 bg-sky-400/10',
  },
  turnEnd: {
    label: 'نهاية دور',
    icon: RotateCcw,
    cls: 'text-slate-300 border-white/20 bg-white/5',
  },
  kill: {
    label: 'قتل',
    icon: Swords,
    cls: 'text-neon-heal border-neon-heal/40 bg-neon-heal/10',
  },
  death: {
    label: 'موت',
    icon: Skull,
    cls: 'text-neon-danger border-neon-danger/40 bg-neon-danger/10',
  },
  revive: {
    label: 'إنعاش',
    icon: HeartPulse,
    cls: 'text-neon-blue border-neon-blue/40 bg-neon-blue/10',
  },
  itemUse: {
    label: 'معدة',
    icon: Package,
    cls: 'text-amber-300 border-amber-400/40 bg-amber-400/10',
  },
  box: {
    label: 'صندوق',
    icon: Package,
    cls: 'text-amber-300 border-amber-400/40 bg-amber-400/10',
  },
  boss: {
    label: 'زعيم',
    icon: Crosshair,
    cls: 'text-red-300 border-red-400/40 bg-red-400/10',
  },
  sudden: {
    label: 'حدث مفاجئ',
    icon: Zap,
    cls: 'text-violet-glow border-violet-glow/40 bg-violet-glow/10',
  },
  revenge: {
    label: 'انتقام',
    icon: Target,
    cls: 'text-pink-300 border-pink-400/40 bg-pink-400/10',
  },
  lastSurvivor: {
    label: 'الناجي الأخير',
    icon: Crown,
    cls: 'text-neon-gold border-neon-gold/40 bg-neon-gold/10',
  },
  shop: {
    label: 'متجر',
    icon: Package,
    cls: 'text-slate-300 border-white/20 bg-white/5',
  },
  mission: {
    label: 'مهمة',
    icon: Target,
    cls: 'text-sky-300 border-sky-400/40 bg-sky-400/10',
  },
  system: {
    label: 'النظام',
    icon: Zap,
    cls: 'text-slate-300 border-white/20 bg-white/5',
  },
};

const timeAgo = (at: number) => {
  const seconds = Math.floor((Date.now() - at) / 1000);

  if (seconds < 60) return `قبل ${Math.max(0, seconds)} ثانية`;

  const minutes = Math.floor(seconds / 60);

  if (minutes < 60) return `قبل ${minutes} دقيقة`;

  return `قبل ${Math.floor(minutes / 60)} ساعة`;
};

export default function ReplayPage() {
  const gs = useGameState();

  const [playing, setPlaying] = useState(false);
  const [cursor, setCursor] = useState(0);

  const chronological = useMemo(
    () => [...gs.battleLog].sort((a, b) => a.at - b.at),
    [gs.battleLog],
  );

  const current = chronological[cursor] ?? null;

  const play = () => {
    if (chronological.length === 0) return;

    setCursor(0);
    setPlaying(true);
  };

  useEffect(() => {
    if (!playing || !current) return;

    const timer = window.setTimeout(() => {
      if (cursor + 1 < chronological.length) {
        setCursor((previous) => previous + 1);
      } else {
        setPlaying(false);
      }
    }, 1200);

    return () => window.clearTimeout(timer);
  }, [playing, cursor, chronological.length, current]);

  return (
    <div className="animate-slide-up">
      <SectionTitle
        icon={<RotateCcw size={20} />}
        title="إعادة عرض المعارك"
        subtitle="شاهد تسلسل الأحداث من البداية للنهاية بالأنيميشن"
      />

      <div className="panel clip-notch p-4 mb-5 flex items-center gap-3 flex-wrap">
        <button
          onClick={play}
          disabled={chronological.length === 0}
          className="btn-war-primary flex items-center gap-2 text-sm disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Play size={15} />
          تشغيل الإعادة
        </button>

        <button
          onClick={() => {
            setPlaying(false);
            setCursor(0);
          }}
          className="btn-war-ghost flex items-center gap-2 text-sm"
        >
          <RotateCcw size={15} />
          من البداية
        </button>

        <button
          onClick={() => setPlaying(false)}
          className="btn-war-ghost text-sm"
        >
          إيقاف
        </button>

        <div className="flex-1 min-w-[140px]">
          <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-l from-violet-deep to-violet-gold transition-all duration-300"
              style={{
                width: `${
                  chronological.length
                    ? ((cursor + 1) / chronological.length) * 100
                    : 0
                }%`,
              }}
            />
          </div>

          <div className="num-latin text-[11px] text-slate-500 mt-1">
            {chronological.length ? cursor + 1 : 0} / {chronological.length}
          </div>
        </div>
      </div>

      {current && (
        <div
          className="panel clip-notch p-8 mb-6 text-center border-2 border-violet-glow/40 animate-slide-up"
          key={current.id}
        >
          {(() => {
            const meta = kindMeta[current.kind];
            const Icon = meta.icon;

            return (
              <div
                className={`w-16 h-16 mx-auto rounded-2xl border flex items-center justify-center ${meta.cls} animate-pulse-glow`}
              >
                <Icon size={30} />
              </div>
            );
          })()}

          <div
            className={`mt-3 text-xs font-bold ${
              teams[current.team]?.text ?? 'text-slate-300'
            }`}
          >
            {teams[current.team]?.label ?? 'النظام'} · جولة {current.round}
          </div>

          <p className="font-display text-2xl text-white mt-2 leading-relaxed">
            {current.text}
          </p>

          <div className="text-xs text-slate-500 mt-2">
            {timeAgo(current.at)}
          </div>
        </div>
      )}

      <h3 className="font-display text-lg text-white mb-3">
        تسلسل الأحداث الكامل
      </h3>

      <div className="space-y-2">
        {chronological.map((event, index) => {
          const meta = kindMeta[event.kind];
          const Icon = meta.icon;
          const isCurrent = index === cursor;

          return (
            <button
              key={event.id}
              onClick={() => {
                setPlaying(false);
                setCursor(index);
              }}
              className={`w-full panel clip-notch p-3 text-right flex items-center gap-3 transition-all duration-200 ${
                isCurrent
                  ? 'border-violet-glow/60 bg-violet-glow/10'
                  : 'hover:border-violet-glow/40'
              }`}
            >
              <span
                className={`w-8 h-8 shrink-0 rounded-lg border flex items-center justify-center ${meta.cls}`}
              >
                <Icon size={14} />
              </span>

              <span className="flex-1 text-sm text-slate-200 truncate">
                {event.text}
              </span>

              <span className="num-latin text-[11px] text-slate-500">
                R{event.round}
              </span>
            </button>
          );
        })}

        {chronological.length === 0 && (
          <div className="panel clip-notch p-8 text-center text-slate-500">
            لا توجد أحداث مسجلة لإعادة عرضها حتى الآن
          </div>
        )}
      </div>
    </div>
  );
}
