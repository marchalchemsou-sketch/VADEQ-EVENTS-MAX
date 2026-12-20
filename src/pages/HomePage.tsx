
import { useGameState } from '@/game/store';
import { SectionTitle } from '@/components/GameUI';
import { teams } from '@/game/mockData';
import type { GameEvent } from '@/game/types';
import { Bomb, Calendar, Crown, Gamepad2, Gift, Home, Swords, Trophy, Users } from 'lucide-react';
import type { ReactNode } from 'react';

const statusLabel: Record<GameEvent['status'], { text: string; cls: string }> = {
  upcoming: { text: 'قريبًا', cls: 'bg-white/10 text-slate-300 border-white/20' },
  registration: { text: 'تسجيل مفتوح', cls: 'bg-neon-heal/15 text-neon-heal border-neon-heal/40' },
  live: { text: 'جارية الآن', cls: 'bg-neon-gold/15 text-neon-gold border-neon-gold/50 animate-pulse-glow' },
  ended: { text: 'منتهية', cls: 'bg-neon-danger/10 text-neon-danger border-neon-danger/30' },
};

export default function HomePage() {
  const gs = useGameState();
  const currentEvent = gs.events.find((e) => e.isCurrent) ?? gs.events[0];

  return (
    <div className="space-y-6 animate-slide-up">
      {/* البطل */}
      <div className="panel clip-notch relative overflow-hidden hex-grid-bg">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-neon-gold to-transparent animate-scan-line" />
        <div className="p-8 md:p-12 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-neon-gold/40 bg-neon-gold/10 px-4 py-1 text-xs font-bold text-neon-gold mb-5">
            <Crown size={13} /> منصة فعاليات Kick التفاعلية
          </div>
          <h1 className="font-display text-4xl md:text-6xl text-white leading-tight">
            VADEQ <span className="text-neon-gold">EVENTS MAX</span>
          </h1>
          <p className="text-slate-300 mt-4 max-w-xl mx-auto leading-relaxed">
            منصة إدارة وتشغيل الفعاليات التفاعلية المرتبطة بمنصة Kick — حرب البنات ضد الأولاد هي أول فعالية، والمزيد قادم.
          </p>
          <div className="flex flex-wrap gap-3 justify-center mt-6">
            <a href="#" onClick={(e) => { e.preventDefault(); window.dispatchEvent(new CustomEvent('vadeq:navigate', { detail: 'battlefield' })); }} className="btn-war-primary flex items-center gap-2">
              <Swords size={17} /> ادخل ساحة المعركة
            </a>
            <a href="#" onClick={(e) => { e.preventDefault(); window.dispatchEvent(new CustomEvent('vadeq:navigate', { detail: 'events' })); }} className="btn-war-gold flex items-center gap-2">
              <Calendar size={17} /> استعرض الفعاليات
            </a>
          </div>
        </div>
      </div>

      {/* الفعالية الحالية */}
      {currentEvent && (
        <div>
          <SectionTitle icon={<Bomb size={20} />} title="الفعالية الحالية" subtitle="أبرز فعالية على المنصة الآن" />
          <div className={`panel clip-notch p-6 border-2 ${currentEvent.isCurrent ? 'border-neon-gold/40' : 'border-void-edge'}`}>
            <div className="flex flex-col md:flex-row md:items-center gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 flex-wrap">
                  <h3 className="font-display text-2xl text-white">{currentEvent.name}</h3>
                  <span className={`text-xs font-bold rounded-full px-3 py-1 border ${statusLabel[currentEvent.status].cls}`}>
                    {statusLabel[currentEvent.status].text}
                  </span>
                </div>
                <p className="text-sm text-slate-400 mt-1">{currentEvent.tagline}</p>
              </div>
              <div className="flex gap-3">
                <div className="stat-chip">
                  <Users size={14} className="text-violet-glow" />
                  <span className="num-latin font-black text-white">{currentEvent.playerCount}</span>
                  <span className="text-xs text-slate-400">لاعب</span>
                </div>
                <div className="stat-chip">
                  <Gift size={14} className="text-neon-gold" />
                  <span className="num-latin font-black text-white">{currentEvent.prizePool}</span>
                  <span className="text-xs text-slate-400">جائزات</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* النتيجة الحية */}
      <div>
        <SectionTitle icon={<Trophy size={20} />} title="النتيجة الحية" subtitle="من ساحة حرب البنات ضد الأولاد" />
        {gs.snapshot ? (
          <div className="grid grid-cols-2 gap-4">
            <div className="panel clip-notch p-6 text-center">
              <div className={`font-display text-5xl ${teams.girls.text}`}>{gs.snapshot.girlsScore}</div>
              <div className="text-pink-300 font-bold mt-1">قوات البنات</div>
              <div className="text-xs text-slate-500 mt-1 num-latin">{gs.girlsPlayers.length} لاعبات</div>
            </div>
            <div className="panel clip-notch p-6 text-center">
              <div className={`font-display text-5xl ${teams.boys.text}`}>{gs.snapshot.boysScore}</div>
              <div className="text-sky-300 font-bold mt-1">قوات الأولاد</div>
              <div className="text-xs text-slate-500 mt-1 num-latin">{gs.boysPlayers.length} لاعبين</div>
            </div>
          </div>
        ) : (
          <div className="panel p-10 text-center text-slate-400 animate-pulse">جارٍ التحميل...</div>
        )}
      </div>

      {/* وصول سريع */}
      <div>
        <SectionTitle icon={<Home size={20} />} title="وصول سريع" subtitle="كل قسم في صفحة مستقلة" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {([
            ['battlefield', 'ساحة المعركة', <Swords size={18} key="a" />],
            ['players', 'اللاعبون', <Users size={18} key="b" />],
            ['boxes', 'الصناديق', <Gift size={18} key="c" />],
            ['shop', 'المتجر', <Gamepad2 size={18} key="d" />],
            ['quests', 'المهام', <Bomb size={18} key="e" />],
            ['leaders', 'المتصدرون', <Trophy size={18} key="f" />],
            ['log', 'سجل المعارك', <Calendar size={18} key="g" />],
            ['seasons', 'المواسم', <Crown size={18} key="h" />],
          ] as [string, string, ReactNode][]).map(([key, label, icon]) => (
            <button
              key={key}
              onClick={() => window.dispatchEvent(new CustomEvent('vadeq:navigate', { detail: key }))}
              className="panel clip-notch p-4 flex items-center gap-3 text-right hover:border-violet-glow/40 hover:-translate-y-0.5 transition-all duration-200"
            >
              <span className="w-9 h-9 rounded-lg bg-violet-deep/30 border border-violet-glow/40 flex items-center justify-center text-violet-glow shrink-0">{icon}</span>
              <span className="font-bold text-sm text-white">{label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
