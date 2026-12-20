

import { useMemo, useState } from 'react';
import { Avatar, MostWantedBadge, SectionTitle, StatChip, TeamBadge } from '@/components/GameUI';
import { useGameState } from '@/game/store';
import { teams } from '@/game/mockData';
import { Crosshair, Flame, HeartPulse, Hourglass, Package, Shield, Skull, Swords, Timer, Trophy, Zap } from 'lucide-react';

function TeamColumn({ title, players, accent, onTarget }: {
  title: string;
  players: ReturnType<typeof useGameState>['girlsPlayers'];
  accent: 'girls' | 'boys';
  onTarget: (id: string) => void;
}) {
  const gs = useGameState();
  const attackerTeam = gs.currentPlayer?.team;

  return (
    <div className="panel clip-notch p-4 flex-1 min-w-[280px]">
      <div className="flex items-center justify-between mb-3">
        <h3 className={`font-display text-xl ${teams[accent].text}`}>{title}</h3>
        <TeamBadge team={accent} />
      </div>
      <div className="space-y-2 max-h-[480px] overflow-y-auto pl-1">
        {players.map((p) => {
          const isDead = p.status === 'dead';
          const isCurrent = gs.currentPlayer?.id === p.id;
          // قواعد القتال: لا هجوم على نفس الفريق أو على لاعب ميت
          const attackable = Boolean(attackerTeam) && p.team !== attackerTeam && !isDead && p.status === 'alive';
          const equipped = (gs.inventories[p.id] ?? []).filter((e) => e.quantity > 0);
          return (
            <button
              key={p.id}
              onClick={() => attackable && onTarget(p.id)}
              disabled={!attackable}
              className={`w-full flex items-center gap-3 rounded-xl border p-2.5 text-right transition-all duration-200 group
                ${isDead ? 'border-neon-danger/20 bg-neon-danger/5 opacity-45 grayscale cursor-not-allowed' : attackable ? 'border-void-edge bg-white/[0.03] hover:border-neon-danger/60 hover:bg-neon-danger/5 cursor-crosshair' : 'border-void-edge bg-white/[0.02] cursor-default'}
                ${isCurrent ? 'ring-2 ring-neon-gold/60 border-neon-gold/50' : ''}`}
            >
              {/* الرقم الكبير الواضح */}
              <span className={`num-latin font-display text-3xl font-black w-12 text-center shrink-0 ${isDead ? 'text-slate-600' : 'text-neon-gold'}`}>
                {p.playerNumber}
              </span>
              <Avatar player={p} size={44} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className={`font-bold text-sm truncate ${isDead ? 'line-through decoration-neon-danger/70 text-slate-500' : 'text-white'}`}>{p.name}</span>
                  {p.isMostWanted && <MostWantedBadge />}
                  {isCurrent && <span className="text-[10px] font-black text-neon-gold bg-neon-gold/15 border border-neon-gold/40 rounded-full px-2 py-0.5">دوره الآن</span>}
                </div>
                {/* المعدات بجانب الاسم */}
                {equipped.length > 0 && (
                  <div className="flex items-center gap-1 mt-1 flex-wrap">
                    {equipped.map((e) => {
                      const item = gs.itemsById[e.itemId];
                      if (!item) return null;
                      return (
                        <span key={e.itemId} className="inline-flex items-center gap-0.5 text-[10px] text-slate-400 bg-white/5 border border-void-edge rounded px-1.5 py-0.5">
                          <Shield size={9} className="text-neon-blue" /> {item.name}
                          {e.quantity > 1 && <span className="num-latin text-slate-500">×{e.quantity}</span>}
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>
              {attackable && <Crosshair size={16} className="text-neon-danger opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function BattlefieldPage() {
  const gs = useGameState();
  const [targetId, setTargetId] = useState<string | null>(null);
  const [strikeMsg, setStrikeMsg] = useState<string | null>(null);

  const target = useMemo(() => gs.players.find((p) => p.id === targetId) ?? null, [gs.players, targetId]);

  // الهجوم يتم من شات Kick بكتابة رقم الخصم فقط؛ لا ننفذ القتل من واجهة الموقع.
  const doStrike = () => {
    if (!target) return;
    setStrikeMsg(`للهجوم على اللاعب ${target.playerNumber} اكتب رقمه فقط في شات Kick`);
    setTargetId(null);
    window.setTimeout(() => setStrikeMsg(null), 3500);
  };

  if (!gs.snapshot) {
    return <div className="p-10 text-center text-slate-400 animate-pulse">جارٍ تحميل الساحة...</div>;
  }

  const { snapshot } = gs;
  // المؤقت الحقيقي من السيرفر — لم يُنشر بعد، فالواجهة تظهر حالة انتظار بلا عدّاد محلي
  const timePct = 100;
  const lowTime = false;
  const turnSeconds: number | null = null;

  return (
    <div className="space-y-6 animate-slide-up">
      {/* شريط النتيجة */}
      <div className="panel clip-notch p-5 hex-grid-bg relative overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-violet-glow to-transparent animate-scan-line" />
        <div className="flex flex-col md:flex-row items-center gap-6">
          <div className="flex-1 text-center md:text-right">
            <div className={`font-display text-4xl ${teams.girls.text}`}>{snapshot.girlsScore}</div>
            <div className="text-pink-300 font-bold">قوات البنات</div>
          </div>
          <div className="text-center px-6">
            <div className="text-xs text-slate-400 mb-1">الجولة</div>
            <div className="font-display text-3xl text-neon-gold num-latin">{snapshot.round.current}<span className="text-slate-500 text-lg">/{snapshot.round.total}</span></div>
            <div className="mt-1 inline-flex items-center gap-1 text-xs font-bold rounded-full px-3 py-1 border border-violet-glow/40 bg-violet-glow/10 text-violet-glow">
              <Flame size={12} /> {snapshot.round.phase === 'boss' ? 'معركة الزعيم — توقف القتال بين الفريقين' : snapshot.round.phase === 'sudden' ? 'حدث مفاجئ' : 'المعركة مستعرة'}
            </div>
          </div>
          <div className="flex-1 text-center md:text-left">
            <div className={`font-display text-4xl ${teams.boys.text}`}>{snapshot.boysScore}</div>
            <div className="text-sky-300 font-bold">قوات الأولاد</div>
          </div>
        </div>
      </div>

      {/* بطاقة اللاعب صاحب الدور */}
      {gs.currentPlayer && (
        <div className={`panel clip-notch p-5 relative overflow-hidden ${lowTime ? 'border-neon-danger/50' : 'border-neon-gold/40'}`}>
          <div className="flex flex-col md:flex-row items-center gap-5">
            <Avatar player={gs.currentPlayer} size={88} />
            <div className="flex-1 text-center md:text-right">
              <div className="text-xs text-slate-400 font-bold mb-1 flex items-center gap-2 justify-center md:justify-start">
                <Timer size={13} className="text-neon-gold" /> صاحب الدور — اكتب رقم الخصم في شات Kick
              </div>
              <div className="font-display text-3xl text-white flex items-center gap-3 justify-center md:justify-start flex-wrap">
                <span className="num-latin text-neon-gold">#{gs.currentPlayer.playerNumber}</span>
                {gs.currentPlayer.name}
                <TeamBadge team={gs.currentPlayer.team} />
              </div>
              <div className="text-xs text-slate-500 mt-0.5" dir="ltr">@{gs.currentPlayer.kickUsername}</div>
              <div className="flex flex-wrap gap-2 mt-3 justify-center md:justify-start">
                <StatChip icon={<Crosshair size={14} />} label="قتل" value={gs.currentPlayer.kills} tone="kill" />
                <StatChip icon={<Skull size={14} />} label="موت" value={gs.currentPlayer.deaths} tone="death" />
                <StatChip icon={<HeartPulse size={14} />} label="إنعاش" value={gs.currentPlayer.revives} tone="heal" />
                <StatChip icon={<Zap size={14} />} label="قوة" value={gs.currentPlayer.power} tone="gold" />
              </div>
            </div>
            <div className="text-center min-w-[160px]">
              <div className="relative w-24 h-24 mx-auto rounded-full border-4 border-neon-gold flex items-center justify-center">
                <span className="num-latin font-display text-3xl text-neon-gold">
                  {turnSeconds ?? '60'}
                </span>
              </div>
              <div className="mt-2 h-1.5 w-32 mx-auto rounded-full bg-white/5 overflow-hidden">
                <div className="h-full rounded-full bg-neon-gold transition-all duration-1000 ease-linear" style={{ width: `${timePct}%` }} />
              </div>
              <div className="text-xs text-slate-400 mt-1">مؤقت الدور يعمل من السيرفر — يظهر هنا عند ربط نظام الأدوار</div>
            </div>
          </div>
        </div>
      )}

      {/* ساحة الاشتباك */}
      <div>
        <SectionTitle icon={<Swords size={20} />} title="ساحة حرب البنات ضد الأولاد" subtitle="الأرقام الكبيرة بجانب كل لاعب حي — لا يمكن ضرب زميل أو لاعب ميت" />
        <div className="flex flex-col lg:flex-row gap-4">
          <TeamColumn title="صف البنات" players={gs.girlsPlayers} accent="girls" onTarget={setTargetId} />
          <div className="hidden lg:flex flex-col items-center justify-center px-2">
            <div className="w-px flex-1 bg-gradient-to-b from-transparent via-neon-danger/60 to-transparent" />
            <div className="my-3 w-12 h-12 rounded-full border-2 border-neon-danger/60 bg-neon-danger/10 flex items-center justify-center animate-pulse-glow">
              <Swords size={22} className="text-neon-danger" />
            </div>
            <div className="w-px flex-1 bg-gradient-to-b from-transparent via-neon-danger/60 to-transparent" />
          </div>
          <TeamColumn title="صف الأولاد" players={gs.boysPlayers} accent="boys" onTarget={setTargetId} />
        </div>
      </div>

      {/* زعيم الحرب — أثناء ظهوره يتوقف قتال الفريقين */}
      {snapshot.boss && (
        <div className="panel clip-notch p-6 border-neon-danger/60 animate-boss-shake">
          <div className="text-center">
            <div className="flex items-center justify-center gap-3 mb-2">
              <Flame size={28} className="text-neon-danger" />
              <h3 className="font-display text-3xl text-neon-danger">{snapshot.boss.name} — زعيم الحرب</h3>
            </div>
            <p className="text-sm text-slate-300 mb-3">القتال بين الفريقين متوقف — تعاونوا ضد الزعيم. الفريق صاحب أعلى ضرر يفوز بالمكافأة.</p>
            <div className="max-w-xl mx-auto">
              <div className="h-4 rounded-full bg-white/5 overflow-hidden border border-neon-danger/30">
                <div className="h-full bg-gradient-to-l from-red-600 to-orange-400 transition-all duration-500" style={{ width: `${(snapshot.boss.hp / snapshot.boss.maxHp) * 100}%` }} />
              </div>
              <div className="flex justify-between num-latin text-xs text-slate-400 mt-1">
                <span>{snapshot.boss.hp} / {snapshot.boss.maxHp}</span>
                <span className="text-pink-300">ضرر البنات: {snapshot.boss.girlsDamage}</span>
                <span className="text-sky-300">ضرر الأولاد: {snapshot.boss.boysDamage}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* حدث مفاجئ نشط */}
      {snapshot.suddenEvent && (
        <div className="panel clip-notch p-5 border-neon-gold/50">
          <div className="flex items-center gap-3">
            <Hourglass size={26} className="text-neon-gold animate-pulse-glow" />
            <div className="flex-1">
              <div className="font-display text-xl text-neon-gold">{snapshot.suddenEvent.title}</div>
              <p className="text-sm text-slate-300">{snapshot.suddenEvent.description}</p>
            </div>
            <span className="num-latin text-sm text-slate-400">{snapshot.suddenEvent.durationSec}ث</span>
          </div>
        </div>
      )}

      {/* آخر ناجٍ */}
      {gs.lastSurvivor && (
        <div className="panel clip-notch p-4 border-neon-gold/50 flex items-center gap-3">
          <Trophy size={22} className="text-neon-gold" />
          <span className="text-sm text-slate-300">لقب الناجي الأخير:</span>
          <span className="font-bold text-neon-gold">{gs.lastSurvivor.name}</span>
          <span className="num-latin text-xs text-slate-500">#{gs.lastSurvivor.playerNumber}</span>
        </div>
      )}

      {/* نافذة الهجوم */}
      {target && (
        <div className="fixed inset-0 z-50 bg-void/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setTargetId(null)}>
          <div className="panel clip-notch p-6 max-w-sm w-full border-neon-danger/50 animate-slide-up" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-4 mb-4">
              <span className="num-latin font-display text-4xl text-neon-gold">#{target.playerNumber}</span>
              <Avatar player={target} size={56} />
              <div>
                <div className="font-bold text-white text-lg">{target.name}</div>
                <TeamBadge team={target.team} />
              </div>
            </div>
            <div className="flex gap-2 mb-4">
              <StatChip icon={<Shield size={14} />} label="دفاع" value={Math.round(target.power * 0.4)} />
              <StatChip icon={<Trophy size={14} />} label="انتصارات" value={target.wins} tone="gold" />
            </div>
            <button onClick={doStrike} className="btn-war-primary w-full flex items-center justify-center gap-2">
              <Swords size={18} /> عرض رقم الهجوم في شات Kick
            </button>
            <button onClick={() => setTargetId(null)} className="btn-war-ghost w-full mt-2">إلغاء</button>
          </div>
        </div>
      )}

      {strikeMsg && (
        <div className="fixed bottom-24 md:bottom-8 right-1/2 translate-x-1/2 z-50">
          <div className="btn-war-gold flex items-center gap-2 pointer-events-none shadow-gold">
            <Package size={16} /> {strikeMsg}
          </div>
        </div>
      )}
    </div>
  );
}
