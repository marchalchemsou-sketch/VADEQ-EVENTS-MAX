
import { useState, type FormEvent } from 'react';
import { useGameState } from '@/game/store';
import { SectionTitle, StatChip } from '@/components/GameUI';
import { teams } from '@/game/mockData';
import type { BoxType } from '@/game/types';
import {
  AlertTriangle,
  Bomb,
  Crown,
  Flame,
  HeartPulse,
  Hourglass,
  LockKeyhole,
  Package,
  RotateCcw,
  Scale,
  Settings2,
  Skull,
  Users,
  Zap,
} from 'lucide-react';

export default function AdminPage() {
  const gs = useGameState();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const login = async (e: FormEvent) => {
    e.preventDefault();

    if (busy || !username.trim() || !password) return;

    setBusy(true);
    setMessage(null);

    try {
      await gs.adminLogin({
        username: username.trim(),
        password,
      });
      setPassword('');
    } catch (err) {
      setMessage(
        err instanceof Error ? err.message : 'تعذر تسجيل الدخول'
      );
    } finally {
      setBusy(false);
    }
  };

  const run = (fn: () => Promise<unknown>) => async () => {
    if (busy) return;

    setBusy(true);
    setMessage(null);

    try {
      await fn();
      await gs.refresh();
    } catch (err) {
      setMessage(
        err instanceof Error ? err.message : 'فشلت العملية'
      );
    } finally {
      setBusy(false);
    }
  };

  if (!gs.isAdmin) {
    return (
      <div className="max-w-md mx-auto panel clip-notch p-6 animate-slide-up">
        <SectionTitle
          icon={<LockKeyhole size={20} />}
          title="دخول الإدارة"
          subtitle="لوحة التحكم مخصصة لصاحب القناة فقط"
        />

        <form onSubmit={login} className="space-y-3">
          <label className="block text-sm text-slate-300">
            اسم المستخدم
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              className="mt-1 w-full rounded-xl bg-void-soft border border-void-edge p-3 text-white outline-none focus:border-violet-glow/60"
              required
            />
          </label>

          <label className="block text-sm text-slate-300">
            كلمة المرور
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              className="mt-1 w-full rounded-xl bg-void-soft border border-void-edge p-3 text-white outline-none focus:border-violet-glow/60"
              required
            />
          </label>

          <button
            type="submit"
            disabled={busy}
            className="btn-war-primary w-full disabled:opacity-50"
          >
            {busy ? 'جارٍ التحقق...' : 'تسجيل الدخول'}
          </button>
        </form>

        {message && (
          <p role="alert" className="mt-3 text-sm text-neon-danger break-words">
            {message}
          </p>
        )}
      </div>
    );
  }

  if (!gs.snapshot) {
    return (
      <div className="p-10 text-center text-slate-400 animate-pulse">
        جارٍ التحميل...
      </div>
    );
  }

  return (
    <div className="animate-slide-up">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <SectionTitle
          icon={<Settings2 size={20} />}
          title="لوحة الإدارة"
          subtitle="التحكم بالفرق واللاعبين والجولات والأحداث"
        />

        <button
          disabled={busy}
          onClick={run(() => gs.adminLogout())}
          className="btn-war-ghost text-sm disabled:opacity-50"
        >
          تسجيل الخروج
        </button>
      </div>

      {message && (
        <div
          role="alert"
          className="panel border-neon-danger/40 p-3 mb-4 text-sm text-neon-danger flex items-center gap-2"
        >
          <AlertTriangle size={16} />
          {message}
        </div>
      )}

      {/* الجولات */}
      <div className="panel clip-notch p-5 mb-5">
        <h3 className="font-display text-xl text-white mb-4 flex items-center gap-2">
          <Scale size={18} className="text-violet-glow" />
          الجولات والنتيجة
        </h3>

        <div className="flex flex-wrap items-center gap-3 mb-4">
          <div className="stat-chip">
            الجولة{' '}
            <span className="num-latin font-black text-neon-gold">
              {gs.snapshot.round.current}
            </span>
            {' / '}
            <span className="num-latin">
              {gs.snapshot.round.total}
            </span>
          </div>

          <div className={`stat-chip ${teams.girls.text}`}>
            البنات:{' '}
            <span className="num-latin font-black">
              {gs.snapshot.girlsScore}
            </span>
          </div>

          <div className={`stat-chip ${teams.boys.text}`}>
            الأولاد:{' '}
            <span className="num-latin font-black">
              {gs.snapshot.boysScore}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            disabled={busy}
            onClick={run(() =>
              gs.sendAction({ type: 'nextTurn' })
            )}
            className="btn-war-primary flex items-center gap-2 text-sm"
          >
            <Zap size={15} />
            تمرير الدور
          </button>

          <button
            disabled={busy}
            onClick={run(() =>
              gs.sendAction({
                type: 'setRound',
                value: Math.min(
                  gs.snapshot!.round.total,
                  gs.snapshot!.round.current + 1
                ),
              })
            )}
            className="btn-war-ghost flex items-center gap-2 text-sm"
          >
            الجولة التالية
          </button>

          <button
            disabled={busy}
            onClick={run(() =>
              gs.sendAction({ type: 'resetScores' })
            )}
            className="btn-war-ghost flex items-center gap-2 text-sm"
          >
            <RotateCcw size={15} />
            تصفير النتيجة
          </button>
        </div>
      </div>

      {/* اللاعبون */}
      <div className="panel clip-notch p-5 mb-5">
        <h3 className="font-display text-xl text-white mb-4 flex items-center gap-2">
          <Users size={18} className="text-violet-glow" />
          التحكم باللاعبين
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {gs.players.map((p) => (
            <div
              key={p.id}
              className="rounded-xl border border-void-edge bg-white/[0.03] p-3"
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="font-bold text-white text-sm flex-1 truncate">
                  {p.name}
                </span>

                <span className={`text-[11px] font-bold ${teams[p.team].text}`}>
                  {teams[p.team].label}
                </span>

                <span className="text-[11px] text-slate-500">
                  {p.status === 'alive'
                    ? 'حي'
                    : p.status === 'dead'
                      ? 'ساقط'
                      : 'مستشفى'}
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                <button
                  disabled={busy}
                  onClick={run(() =>
                    gs.sendAction({
                      type: 'killPlayer',
                      playerId: p.id,
                    })
                  )}
                  className="btn-war text-[11px] px-2.5 py-1 bg-neon-danger/10 border-neon-danger/40 text-neon-danger hover:bg-neon-danger/20"
                >
                  <Skull size={12} />
                  إسقاط
                </button>

                <button
                  disabled={busy}
                  onClick={run(() =>
                    gs.sendAction({
                      type: 'revivePlayer',
                      playerId: p.id,
                    })
                  )}
                  className="btn-war text-[11px] px-2.5 py-1 bg-neon-heal/10 border-neon-heal/40 text-neon-heal hover:bg-neon-heal/20"
                >
                  <HeartPulse size={12} />
                  إنعاش
                </button>

                <button
                  disabled={busy}
                  onClick={run(() =>
                    gs.sendAction({
                      type: 'sendToHospital',
                      playerId: p.id,
                    })
                  )}
                  className="btn-war text-[11px] px-2.5 py-1 bg-amber-400/10 border-amber-400/40 text-amber-300 hover:bg-amber-400/20"
                >
                  مستشفى
                </button>

                <button
                  disabled={busy}
                  onClick={run(() =>
                    gs.sendAction({
                      type: 'toggleMostWanted',
                      playerId: p.id,
                    })
                  )}
                  className={`btn-war text-[11px] px-2.5 py-1 ${
                    p.isMostWanted
                      ? 'bg-red-500/25 border-red-400/60 text-red-200'
                      : 'bg-white/5 border-void-edge text-slate-300'
                  }`}
                >
                  مطلوب #1
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* الأحداث والصناديق */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="panel clip-notch p-5">
          <h3 className="font-display text-xl text-white mb-4 flex items-center gap-2">
            <Bomb size={18} className="text-neon-danger" />
            الأحداث الكبرى
          </h3>

          <div className="flex flex-wrap gap-2">
            <button
              disabled={busy || !!gs.snapshot?.boss}
              onClick={run(() =>
                gs.sendAction({ type: 'spawnBoss' })
              )}
              className="btn-war-primary flex items-center gap-2 text-sm disabled:opacity-40"
            >
              <Crown size={16} />
              استدعاء زعيم الحرب
            </button>

            <button
              disabled={busy || !!gs.snapshot?.suddenEvent}
              onClick={run(() =>
                gs.sendAction({ type: 'triggerSuddenEvent' })
              )}
              className="btn-war-gold flex items-center gap-2 text-sm disabled:opacity-40"
            >
              <Hourglass size={16} />
              إطلاق حدث مفاجئ
            </button>
          </div>

          {gs.snapshot.boss && (
            <div className="mt-3 text-xs text-neon-danger flex items-center gap-1.5">
              <Flame size={13} />
              زعيم الحرب "{gs.snapshot.boss.name}" نشط الآن —
              <span className="num-latin">{gs.snapshot.boss.hp}</span>
              HP
            </div>
          )}

          {gs.snapshot.suddenEvent && (
            <div className="mt-2 text-xs text-neon-gold flex items-center gap-1.5">
              <Hourglass size={13} />
              حدث نشط: {gs.snapshot.suddenEvent.title}
            </div>
          )}
        </div>

        <div className="panel clip-notch p-5">
          <h3 className="font-display text-xl text-white mb-4 flex items-center gap-2">
            <Package size={18} className="text-neon-gold" />
            فتح صندوق للاعب حالي
          </h3>

          <div className="flex flex-wrap gap-2">
            {(['normal', 'missions', 'legendary'] as BoxType[]).map((t) => (
              <button
                key={t}
                disabled={busy || !gs.currentPlayer}
                onClick={run(() =>
                  gs.currentPlayer
                    ? gs.rollBox(gs.currentPlayer.id, t)
                    : Promise.resolve()
                )}
                className="btn-war-ghost text-sm disabled:opacity-40"
              >
                {t === 'normal'
                  ? 'عادي'
                  : t === 'missions'
                    ? 'مهام'
                    : 'أسطوري'}
              </button>
            ))}
          </div>

          {gs.currentPlayer && (
            <div className="mt-3 flex flex-wrap gap-2">
              <StatChip
                icon={<Zap size={13} />}
                label="اللاعب الحالي"
                value={gs.currentPlayer.name}
                tone="gold"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
