
import { useGameState } from '@/game/store';
import { SectionTitle } from '@/components/GameUI';
import { useState } from 'react';
import type { Rarity } from '@/game/types';
import { Coins, ShoppingBag, Store, AlertTriangle } from 'lucide-react';

const rarityStyle: Record<Rarity, { cls: string; label: string }> = {
  common: { cls: 'text-slate-300 border-slate-400/40 bg-slate-400/10', label: 'عادي' },
  rare: { cls: 'text-sky-300 border-sky-400/40 bg-sky-400/10', label: 'نادر' },
  epic: { cls: 'text-violet-glow border-violet-glow/40 bg-violet-glow/10', label: 'ملحمي' },
  legendary: { cls: 'text-neon-gold border-neon-gold/50 bg-neon-gold/10', label: 'أسطوري' },
};

export default function ShopPage() {
  const gs = useGameState();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  // لا نختار أول لاعب تلقائيًا حتى لا تُنفذ عملية شراء لحساب شخص آخر.
  const buyer = gs.currentPlayer;
  const inventory = buyer ? gs.inventories[buyer.id] ?? [] : [];

  const buy = async (itemId: string) => {
    if (!buyer) return;
    setBusyId(itemId);
    try {
      const res = await gs.buyItem(buyer.id, itemId);
      setMsg(res.ok ? { ok: true, text: `تم شراء ${gs.itemsById[itemId]?.name ?? 'الصنف'} بنجاح` } : { ok: false, text: res.error ?? 'فشل الشراء' });
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : 'فشل الشراء' });
    } finally {
      setBusyId(null);
      window.setTimeout(() => setMsg(null), 2600);
    }
  };

  return (
    <div className="animate-slide-up">
      <SectionTitle icon={<Store size={20} />} title="المتجر" subtitle="اشترِ المعدات والصناديق بالعملات — الأسعار تُدار من لوحة الإدارة" />

      {/* رصيد اللاعب */}
      {buyer && (
        <div className="panel clip-notch p-4 mb-5 flex items-center gap-4 flex-wrap">
          <span className="font-bold text-white">{buyer.name}</span>
          <span className="num-latin text-xs text-slate-500">#{buyer.playerNumber}</span>
          <div className="stat-chip mr-auto">
            <Coins size={15} className="text-neon-gold" />
            <span className="num-latin font-black text-neon-gold">{buyer.coins}</span>
            <span className="text-xs text-slate-400">عملة</span>
          </div>
          <div className="stat-chip">
            <ShoppingBag size={14} className="text-violet-glow" />
            <span className="num-latin font-bold text-white">{inventory.reduce((s, e) => s + e.quantity, 0)}</span>
            <span className="text-xs text-slate-400">في المخزون</span>
          </div>
        </div>
      )}

      {!buyer && <div className="panel border-amber-400/30 p-4 mb-5 text-sm text-amber-200">لا يوجد لاعب محدد حاليًا. لن يتم تنفيذ شراء على حساب لاعب آخر تلقائيًا.</div>}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {gs.shopEntries.map((entry) => {
          const item = gs.itemsById[entry.itemId];
          if (!item) return null;
          const rarity = rarityStyle[item.rarity];
          const canAfford = buyer ? buyer.coins >= entry.price : false;
          return (
            <div key={entry.itemId} className={`panel clip-notch p-4 border ${rarity.cls} transition-all duration-300 hover:-translate-y-1`}>
              <div className="flex items-center gap-2 mb-2">
                <Coins size={15} className="text-neon-gold" />
                <span className="num-latin font-black text-neon-gold text-lg">{entry.price}</span>
                <span className="text-[11px] font-bold mr-auto rounded-full px-2 py-0.5 border bg-white/5 border-white/15 text-slate-300">{rarity.label}</span>
              </div>
              <h3 className="font-bold text-white text-sm">{item.name}</h3>
              <p className="text-xs text-slate-400 mt-1 min-h-[36px] leading-relaxed">{item.description}</p>
              <button
                onClick={() => buy(entry.itemId)}
                disabled={!canAfford || busyId === entry.itemId}
                className="btn-war-primary w-full mt-3 text-sm disabled:opacity-40"
              >
                {busyId === entry.itemId ? '...جارٍ الشراء' : canAfford ? 'شراء الآن' : 'رصيد غير كافٍ'}
              </button>
            </div>
          );
        })}
      </div>

      {msg && (
        <div className={`fixed bottom-24 md:bottom-8 right-1/2 translate-x-1/2 z-50 btn-war flex items-center gap-2 pointer-events-none ${msg.ok ? 'btn-war-gold shadow-gold' : 'bg-neon-danger/20 border-neon-danger/50 text-neon-danger'}`}>
          {msg.ok ? <ShoppingBag size={15} /> : <AlertTriangle size={15} />}
          {msg.text}
        </div>
      )}
    </div>
  );
}
