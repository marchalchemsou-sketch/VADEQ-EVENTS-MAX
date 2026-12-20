import { useGameState } from '@/game/store';
import { Avatar, MostWantedBadge, SectionTitle, TeamBadge } from '@/components/GameUI';
import { Crosshair, HeartPulse, Hospital, Skull, Stethoscope, Swords, Target } from 'lucide-react';

export default function HospitalPage() {
  const gs = useGameState();

  const revivesUsed = gs.players.reduce((s, p) => s + p.revives, 0);

  return (
    <div className="animate-slide-up">
      <SectionTitle icon={<Hospital size={20} />} title="المستشفى وقائمة الموتى" subtitle="من سقط في المعركة ومن يُعالج الآن" />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* المستشفى */}
        <div className="panel clip-notch p-5 border-amber-400/30">
          <h3 className="font-display text-xl text-amber-300 flex items-center gap-2 mb-4">
            <Stethoscope size={20} /> المرضى في المستشفى
            <span className="num-latin text-sm bg-amber-400/15 border border-amber-400/40 rounded-full px-2.5 py-0.5 text-amber-300">
              {gs.hospitalPlayers.length}
            </span>
          </h3>
          {gs.hospitalPlayers.length === 0 ? (
            <div className="text-center text-slate-400 py-8 text-sm">لا أحد في المستشفى — المعركة بأفضل حال لها.</div>
          ) : (
            <div className="space-y-3">
              {gs.hospitalPlayers.map((p) => (
                <div key={p.id} className="flex items-center gap-3 rounded-xl border border-void-edge bg-white/[0.03] p-3">
                  <Avatar player={p} size={44} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-white text-sm">{p.name}</span>
                      <TeamBadge team={p.team} />
                    </div>
                    <div className="text-xs text-slate-400 mt-1">قيد العلاج — يُنعش عند جولة الفريق</div>
                  </div>
                  <button
                    onClick={() => gs.sendAction({ type: 'revivePlayer', playerId: p.id })}
                    className="btn-war text-sm px-3 py-1.5 bg-neon-heal/15 border-neon-heal/40 text-neon-heal hover:bg-neon-heal/25"
                  >
                    <HeartPulse size={14} /> إنعاش
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* الموتى */}
        <div className="panel clip-notch p-5 border-neon-danger/30">
          <h3 className="font-display text-xl text-neon-danger flex items-center gap-2 mb-4">
            <Skull size={20} /> قائمة الموتى
            <span className="num-latin text-sm bg-neon-danger/15 border border-neon-danger/40 rounded-full px-2.5 py-0.5 text-neon-danger">
              {gs.deadPlayers.length}
            </span>
          </h3>
          {gs.deadPlayers.length === 0 ? (
            <div className="text-center text-slate-400 py-8 text-sm">لا سقطى بعد — الساحة ما تزال ممتلئة.</div>
          ) : (
            <div className="space-y-3">
              {gs.deadPlayers.map((p) => (
                <div key={p.id} className="flex items-center gap-3 rounded-xl border border-void-edge bg-white/[0.03] p-3 opacity-80">
                  <Avatar player={p} size={44} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-white text-sm line-through decoration-neon-danger/60">{p.name}</span>
                      <TeamBadge team={p.team} />
                    </div>
                    <div className="text-xs text-slate-400 mt-1">خرج من الساحة — بانتظار جولة الإحياء الكبرى</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* الانتقام والمطلوب رقم 1 */}
      <div className="panel clip-notch p-5 mt-5 border-red-400/40 hex-grid-bg">
        <h3 className="font-display text-xl text-red-300 flex items-center gap-2 mb-4">
          <Target size={20} /> نظام الانتقام والمطلوب رقم 1
        </h3>
        {gs.mostWanted ? (
          <div className="flex flex-col sm:flex-row items-center gap-4 rounded-xl border border-red-400/40 bg-red-500/5 p-4">
            <Avatar player={gs.mostWanted} size={64} />
            <div className="flex-1 text-center sm:text-right">
              <div className="flex items-center gap-2 flex-wrap justify-center sm:justify-start">
                <span className="font-display text-2xl text-white">{gs.mostWanted.name}</span>
                <MostWantedBadge />
                <TeamBadge team={gs.mostWanted.team} />
              </div>
              <p className="text-sm text-slate-300 mt-1">
                المطلوب الأول في الساحة — من يسقطه يحصل على مكافأة الانتقام الكبرى وصندوق أسطوري.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="num-latin font-black text-3xl text-neon-gold">{gs.mostWanted.kills}</span>
              <Crosshair size={18} className="text-neon-gold" />
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-400">لا يوجد مطلوب حاليًا — اسقط أي لاعب ليتقلد اللقب.</p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
          <div className="stat-chip justify-between w-full">
            <span className="text-slate-300 text-xs flex items-center gap-1.5"><Swords size={13} /> عمليات انتقام منفذة</span>
            <span className="num-latin font-black text-red-300">
              {gs.battleLog.filter((e) => e.kind === 'revenge').length}
            </span>
          </div>
          <div className="stat-chip justify-between w-full">
            <span className="text-slate-300 text-xs flex items-center gap-1.5"><HeartPulse size={13} /> إنعاشات ناجحة</span>
            <span className="num-latin font-black text-neon-heal">{revivesUsed}</span>
          </div>
          <div className="stat-chip justify-between w-full">
            <span className="text-slate-300 text-xs flex items-center gap-1.5"><Skull size={13} /> ضحايا المستشفى إجمالًا</span>
            <span className="num-latin font-black text-amber-300">{gs.hospitalPlayers.length}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
