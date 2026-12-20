import { useGameState } from '@/game/store';
import { SectionTitle, TeamBadge } from '@/components/GameUI';
import { Backpack, FlaskConical, HeartPulse, Shield, Swords, Zap } from 'lucide-react';
import { useState } from 'react';

const kindIcon: Record<string, typeof Swords> = {
  weapon: Swords,
  armor: Shield,
  ability: Zap,
  consumable: FlaskConical,
};

const kindLabel: Record<string, string> = {
  weapon: 'سلاح',
  armor: 'درع',
  ability: 'قدرة',
  consumable: 'استهلاكي',
};

export default function InventoryPage() {
  const gs = useGameState();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectable = gs.players.filter((p) => (gs.inventories[p.id]?.length ?? 0) > 0);
  const selected = selectable.find((p) => p.id === selectedId) ?? selectable[0] ?? null;
  const inventory = selected ? gs.inventories[selected.id] ?? [] : [];

  return (
    <div className="animate-slide-up">
      <SectionTitle icon={<Backpack size={20} />} title="المخزون والمعدات والقدرات" subtitle="عتاد كل لاعب من أسلحة ودروع وقدرات" />

      <div className="flex gap-2 mb-5 overflow-x-auto pb-2">
        {selectable.map((p) => (
          <button
            key={p.id}
            onClick={() => setSelectedId(p.id)}
            className={`btn-war whitespace-nowrap text-sm px-4 ${selected?.id === p.id ? 'btn-war-primary' : 'btn-war-ghost'}`}
          >
            {p.name}
          </button>
        ))}
      </div>

      {selected ? (
        <div className="panel clip-notch p-5">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-11 h-11 rounded-xl bg-violet-deep/30 border border-violet-glow/40 flex items-center justify-center">
              <Backpack size={20} className="text-violet-glow" />
            </div>
            <div>
              <div className="font-bold text-white">{selected.name}</div>
              <TeamBadge team={selected.team} />
            </div>
            <span className="mr-auto num-latin text-sm text-slate-400">{inventory.length} أنواع عتاد</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {inventory.map((entry) => {
              const item = gs.itemsById[entry.itemId];
              if (!item) return null;
              const Icon = kindIcon[item.kind] ?? Backpack;
              return (
                <div key={entry.itemId} className="rounded-xl border border-void-edge bg-white/[0.03] p-4 hover:border-violet-glow/40 transition-all duration-200 hover:-translate-y-0.5">
                  <div className="flex items-start gap-3">
                    <div className="w-11 h-11 shrink-0 rounded-lg bg-void-soft border border-void-edge flex items-center justify-center">
                      <Icon size={20} className="text-neon-blue" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-white text-sm flex items-center gap-2">
                        {item.name}
                        <span className="num-latin text-[11px] bg-violet-glow/15 text-violet-glow border border-violet-glow/30 rounded-full px-2 py-0.5">
                          ×{entry.quantity}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{kindLabel[item.kind]}</div>
                      <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{item.description}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {inventory.length === 0 && (
            <div className="text-center text-slate-400 py-8 text-sm">لا عتاد في المخزون بعد — افتح صناديق لتجمع الغنائم.</div>
          )}
        </div>
      ) : (
        <div className="panel p-10 text-center text-slate-400 text-sm">لا يوجد مخزون بعد — افتح الصناديق لتجمع العتاد.</div>
      )}

      <div className="mt-5 flex items-center gap-2 text-xs text-slate-500 justify-center">
        <HeartPulse size={14} className="text-neon-heal" />
        العتاد الاستهلاكي يُستخدم مرة واحدة، والقدرات تُفعّل في دور صاحبها فقط.
      </div>
    </div>
  );
}
