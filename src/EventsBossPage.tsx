import { useGameState } from '@/game/store';
import { SectionTitle } from '@/components/GameUI';
import { Bomb, Crown, Flame, Hourglass, Shield, Skull, Swords, Users, Zap } from 'lucide-react';
import type { BossTemplate } from '@/game/types';

const eventIcon: Record<string, typeof Zap> = {
  Bird: Flame,
  Gift: Crown,
  Shield: Shield,
  Package: Crown,
  CloudLightning: Zap,
  Target: Shield,
};

function BossCard({ boss, active }: { boss: BossTemplate; active: boolean }) {
  return (
    <div className={`panel clip-notch p-4 border transition-all duration-300 hover:-translate-y-0.5 ${active ? 'border-neon-danger/60' : 'border-void-edge'}`}>
      <div className="flex items-center gap-3">
        <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${boss.accent} flex items-center justify-center shrink-0 ${active ? 'animate-pulse-glow' : ''}`}>
          <Flame size={26} className="text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-bold text-white text-sm">{boss.name}</h3>
            {active && <span className="text-[10px] font-black text-neon-danger bg-neon-danger/15 border border-neon-danger/40 rounded-full px-2 py-0.5">نشط الآن</span>}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            <span className="num-latin">{boss.hp}</span> HP · قدرات: {boss.abilities.join('، ')}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">جوائز: {boss.prizes.join('، ')}</div>
        </div>
      </div>
      {active && (
        <div className="mt-3">
          <div className="h-2 rounded-full bg-white/5 overflow-hidden border border-neon-danger/30">
            <div className={`h-full bg-gradient-to-l ${boss.accent} transition-all duration-500`} style={{ width: '100%' }} />
          </div>
        </div>
      )}
    </div>
  );
}

export default function EventsBossPage() {
  const gs = useGameState();
  const boss = gs.snapshot?.boss ?? null;
  const sudden = gs.snapshot?.suddenEvent ?? null;

  return (
    <div className="animate-slide-up">
      <SectionTitle icon={<Bomb size={20} />} title="الأحداث المفاجئة وزعيم الحرب" subtitle="زعماء متعددون وأحداث متنوعة — الإدارة تستدعيهم من لوحة التحكم" />

      {/* الزعيم النشط */}
      {boss ? (
        <div className="panel clip-notch p-6 border-neon-danger/60 animate-boss-shake mb-6">
          <div className="text-center">
            <div className="flex items-center justify-center gap-3 mb-2">
              <Skull size={26} className="text-neon-danger" />
              <h3 className="font-display text-3xl text-neon-danger">{boss.name} — زعيم الحرب</h3>
            </div>
            <p className="text-sm text-slate-300 mb-3">القتال بين الفريقين متوقف — تعاونوا ضد الزعيم. الفريق صاحب أعلى ضرر يفوز بالمكافأة.</p>
            <div className="max-w-xl mx-auto">
              <div className="h-4 rounded-full bg-white/5 overflow-hidden border border-neon-danger/30">
                <div className="h-full bg-gradient-to-l from-red-600 to-orange-400 transition-all duration-500" style={{ width: `${(boss.hp / boss.maxHp) * 100}%` }} />
              </div>
              <div className="flex justify-between num-latin text-xs text-slate-400 mt-1">
                <span>{boss.hp} / {boss.maxHp}</span>
                <span className="text-pink-300">بنات: {boss.girlsDamage}</span>
                <span className="text-sky-300">أولاد: {boss.boysDamage}</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="panel clip-notch p-5 border-void-edge mb-6 text-center">
          <p className="text-sm text-slate-400 flex items-center justify-center gap-2">
            <Crown size={16} className="text-slate-500" /> لا زعيم نشط — استدعاء الزعماء من لوحة الإدارة (يتطلب مسار سيرفر للتنفيذ الفعلي).
          </p>
        </div>
      )}

      {/* الحدث المفاجئ النشط */}
      {sudden && (
        <div className="panel clip-notch p-5 border-neon-gold/50 mb-6 animate-slide-up">
          <div className="flex items-center gap-3">
            <Hourglass size={26} className="text-neon-gold animate-pulse-glow" />
            <div className="flex-1">
              <div className="font-display text-xl text-neon-gold">{sudden.title}</div>
              <p className="text-sm text-slate-300">{sudden.description}</p>
            </div>
            <span className="num-latin text-sm text-slate-400">{sudden.durationSec}ث</span>
          </div>
        </div>
      )}

      {/* كتالوج الزعماء */}
      <h3 className="font-display text-xl text-white mb-3 flex items-center gap-2">
        <Swords size={18} className="text-neon-danger" /> الزعماء المتاحون
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        {gs.bossCatalogData.map((b) => (
          <BossCard key={b.id} boss={b} active={boss?.id === b.id} />
        ))}
      </div>

      {/* كتالوج الأحداث */}
      <h3 className="font-display text-xl text-white mb-3 flex items-center gap-2">
        <Users size={18} className="text-neon-gold" /> دليل الأحداث المفاجئة
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {gs.suddenEventCatalog.map((ev) => {
          const Icon = eventIcon[ev.icon] ?? Zap;
          const active = sudden?.id === ev.id;
          return (
            <div key={ev.id} className={`panel clip-notch p-4 transition-all duration-300 hover:-translate-y-1 ${active ? 'border-neon-gold/60 shadow-gold' : 'border-void-edge'}`}>
              <div className="w-11 h-11 rounded-xl bg-void-soft border border-void-edge flex items-center justify-center mb-3">
                <Icon size={20} className="text-neon-gold" />
              </div>
              <div className="font-bold text-white text-sm">{ev.title}</div>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">{ev.description}</p>
              <div className="num-latin text-[11px] text-slate-500 mt-2">{ev.durationSec} ثانية</div>
              {active && <div className="mt-2 text-[11px] font-black text-neon-gold animate-pulse-glow">نشط الآن</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
