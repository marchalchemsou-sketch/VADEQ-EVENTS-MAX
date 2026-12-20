import { useGameState } from '@/game/store';
import { useState } from 'react';
import { Avatar, SectionTitle } from '@/components/GameUI';
import type { BoxRollResult, BoxType } from '@/game/types';
import { Boxes, Crown, Gift, Package, Sparkles, Target, Unlock } from 'lucide-react';

const boxMeta: Record<BoxType, { label: string; desc: string; cost: string; cls: string; icon: typeof Package }> = {
  normal: {
    label: 'الصندوق العادي',
    desc: 'غنائم أساسية: ذخيرة، أدوات طبية، معدات خفيفة.',
    cost: 'مجاني كل جولة',
    cls: 'border-slate-400/30 hover:border-slate-200/60',
    icon: Package,
  },
  missions: {
    label: 'صندوق المهام',
    desc: 'مكافآت إنجاز المهام: قدرات نادرة ومعدات متخصصة.',
    cost: 'يتطلب إكمال مهمة',
    cls: 'border-sky-400/30 hover:border-sky-300/60',
    icon: Target,
  },
  legendary: {
    label: 'الصندوق الأسطوري',
    desc: 'أندر الغنائم: عتاد أسطوري وقدرات تغير مجرى المعركة.',
    cost: 'من مكافأة المطلوب رقم 1',
    cls: 'border-neon-gold/40 hover:border-neon-gold',
    icon: Crown,
  },
};

const rarityStyle: Record<string, string> = {
  common: 'text-slate-300 border-slate-400/40 bg-slate-400/10',
  rare: 'text-sky-300 border-sky-400/40 bg-sky-400/10',
  epic: 'text-violet-glow border-violet-glow/40 bg-violet-glow/10',
  legendary: 'text-neon-gold border-neon-gold/50 bg-neon-gold/10',
};

export default function BoxesPage() {
  const gs = useGameState();
  const [opening, setOpening] = useState<BoxType | null>(null);
  const [result, setResult] = useState<BoxRollResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const open = async (t: BoxType) => {
    if (!gs.currentPlayer) return;
    setOpening(t);
    setResult(null);
    setError(null);
    try {
      const res = await gs.rollBox(gs.currentPlayer.id, t);
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر فتح الصندوق');
    } finally {
      setOpening(null);
    }
  };

  return (
    <div className="animate-slide-up">
      <SectionTitle icon={<Boxes size={20} />} title="الصناديق" subtitle="ثلاثة أنواع من الصناديق — افتح واحصل على الغنائم" />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {(Object.keys(boxMeta) as BoxType[]).map((t) => {
          const meta = boxMeta[t];
          const Icon = meta.icon;
          return (
            <div key={t} className={`panel clip-notch p-5 transition-all duration-300 hover:-translate-y-1 ${meta.cls}`}>
              <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-void-edge to-void-soft border border-white/10 flex items-center justify-center animate-float-y">
                <Icon size={30} className={t === 'legendary' ? 'text-neon-gold' : t === 'missions' ? 'text-neon-blue' : 'text-slate-300'} />
              </div>
              <h3 className="font-display text-2xl text-white text-center mt-4">{meta.label}</h3>
              <p className="text-sm text-slate-400 text-center mt-1 min-h-[40px]">{meta.desc}</p>
              <div className="text-xs text-center text-slate-500 mt-2">{meta.cost}</div>
              <button
                onClick={() => open(t)}
                disabled={opening !== null || !gs.currentPlayer}
                className={`w-full mt-4 btn-war flex items-center justify-center gap-2 ${t === 'legendary' ? 'btn-war-gold' : 'btn-war-primary'} disabled:opacity-50`}
              >
                {opening === t ? (
                  <><Unlock size={16} className="animate-pulse-glow" /> جارٍ الفتح...</>
                ) : (
                  <><Sparkles size={16} /> افتح الصندوق</>
                )}
              </button>
            </div>
          );
        })}
      </div>

      {error && <div role="alert" className="mt-4 panel border-neon-danger/40 p-4 text-sm text-neon-danger">{error}</div>}

      {opening && (
        <div className="mt-6 panel clip-notch p-8 text-center border-neon-gold/40">
          <div className="w-20 h-20 mx-auto rounded-2xl border-2 border-neon-gold flex items-center justify-center animate-pulse-glow">
            <Gift size={36} className="text-neon-gold" />
          </div>
          <p className="mt-4 text-slate-300 animate-pulse">...يفتح الصندوق الآن</p>
        </div>
      )}

      {result && gs.currentPlayer && (
        <div className="mt-6 panel clip-notch p-6 border-neon-gold/50 animate-slide-up">
          <div className="flex items-center gap-3 mb-4">
            <Avatar player={gs.currentPlayer} size={44} />
            <div>
              <div className="font-bold text-white">{gs.currentPlayer.name}</div>
              <div className="text-xs text-slate-400">حصل على:</div>
            </div>
            {result.jackpot && (
              <span className="mr-auto inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-black border bg-neon-gold/15 text-neon-gold border-neon-gold/50 animate-pulse-glow">
                <Crown size={13} /> غنيمة أسطورية!
              </span>
            )}
          </div>
          <div className="space-y-2">
            {(() => {
              const prize = result.prize;
              return (
                <div key={prize.id} className={`rounded-xl border px-4 py-3 flex items-center gap-3 ${rarityStyle[prize.rarity]}`}>
                  <Gift size={18} />
                  <div className="flex-1">
                    <div className="font-bold">{prize.name}</div>
                    <div className="text-xs opacity-80">{prize.description}</div>
                  </div>
                  <span className="text-[11px] font-black uppercase tracking-wider opacity-70">{prize.rarity}</span>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}
