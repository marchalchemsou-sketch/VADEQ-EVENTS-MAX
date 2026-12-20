
import { useEffect, useState } from 'react';
import {
  BarChart3,
  Bomb,
  Boxes,
  Calendar,
  Crown,
  History,
  Home,
  Hospital,
  IdCard,
  Menu,
  RotateCcw,
  Settings2,
  Shield,
  ShoppingCart,
  Swords,
  Target,
  Tv,
  Users,
  X,
} from 'lucide-react';

import HomePage from '@/pages/HomePage';
import EventsPage from '@/pages/EventsPage';
import BattlefieldPage from '@/pages/BattlefieldPage';
import PlayersPage from '@/pages/PlayersPage';
import PlayerCardPage from '@/pages/PlayerCardPage';
import StatsPage from '@/pages/StatsPage';
import HospitalPage from '@/pages/HospitalPage';
import BoxesPage from '@/pages/BoxesPage';
import InventoryPage from '@/pages/InventoryPage';
import EventsBossPage from '@/pages/EventsBossPage';
import QuestsPage from '@/pages/QuestsPage';
import ShopPage from '@/pages/ShopPage';
import LeadersPage from '@/pages/LeadersPage';
import BattleLogPage from '@/pages/BattleLogPage';
import SeasonsPage from '@/pages/SeasonsPage';
import AdminPage from '@/pages/AdminPage';
import { KillFeedTicker } from '@/components/GameUI';
import { useGameState } from '@/game/store';

interface NavItem {
  key: string;
  label: string;
  icon: typeof Swords;
}

const navSections: { title: string; items: NavItem[] }[] = [
  {
    title: 'المنصة',
    items: [
      { key: 'home', label: 'الرئيسية', icon: Home },
      { key: 'events', label: 'الفعاليات', icon: Calendar },
      { key: 'battlefield', label: 'ساحة المعركة', icon: Swords },
      { key: 'players', label: 'اللاعبون', icon: Users },
      { key: 'player-card', label: 'بطاقة اللاعب', icon: IdCard },
    ],
  },
  {
    title: 'اللعب',
    items: [
      { key: 'stats', label: 'الإحصائيات', icon: BarChart3 },
      { key: 'hospital', label: 'المستشفى والانتقام', icon: Hospital },
      { key: 'boxes', label: 'الصناديق', icon: Boxes },
      { key: 'inventory', label: 'المخزون والمعدات', icon: Shield },
      { key: 'boss', label: 'الأحداث والزعيم', icon: Bomb },
      { key: 'quests', label: 'المهام', icon: Target },
      { key: 'shop', label: 'المتجر', icon: ShoppingCart },
      { key: 'leaders', label: 'المتصدرون', icon: Crown },
    ],
  },
  {
    title: 'السجلات والإدارة',
    items: [
      { key: 'log', label: 'سجل المعارك', icon: History },
      { key: 'seasons', label: 'المواسم والبطولات', icon: RotateCcw },
      { key: 'admin', label: 'لوحة الإدارة', icon: Settings2 },
    ],
  },
];

const pageFor: Record<string, () => JSX.Element> = {
  home: HomePage,
  events: EventsPage,
  battlefield: BattlefieldPage,
  players: PlayersPage,
  'player-card': PlayerCardPage,
  stats: StatsPage,
  hospital: HospitalPage,
  boxes: BoxesPage,
  inventory: InventoryPage,
  boss: EventsBossPage,
  quests: QuestsPage,
  shop: ShopPage,
  leaders: LeadersPage,
  log: BattleLogPage,
  seasons: SeasonsPage,
  admin: AdminPage,
};

const statusLabel: Record<string, { text: string; cls: string }> = {
  live: {
    text: 'متصل بالسيرفر',
    cls: 'bg-neon-heal/15 text-neon-heal border-neon-heal/40',
  },
  connecting: {
    text: 'جارٍ الاتصال بالسيرفر...',
    cls: 'bg-white/10 text-slate-300 border-white/20 animate-pulse',
  },
  error: {
    text: 'خطأ في الاتصال بالسيرفر',
    cls: 'bg-neon-danger/15 text-neon-danger border-neon-danger/40',
  },
  demo: {
    text: 'وضع تجريبي (للتطوير فقط)',
    cls: 'bg-neon-gold/15 text-neon-gold border-neon-gold/40',
  },
};

export default function App() {
  const [page, setPage] = useState('home');
  const [navOpen, setNavOpen] = useState(false);

  const gs = useGameState();
  const Page = pageFor[page] ?? HomePage;

  const navigate = (key: string) => {
    setPage(key);
    setNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail;

      if (typeof detail === 'string') {
        navigate(detail);
      }
    };

    window.addEventListener('vadeq:navigate', handler);

    return () => {
      window.removeEventListener('vadeq:navigate', handler);
    };
  }, []);

  const status = statusLabel[gs.status] ?? statusLabel.connecting;
  const allItems = navSections.flatMap((section) => section.items);

  const sidebar = (
    <nav className="flex flex-col gap-5 p-5">
      <button
        onClick={() => navigate('home')}
        className="flex items-center gap-3 text-right"
      >
        <span className="w-11 h-11 rounded-xl bg-gradient-to-br from-violet-deep to-violet-glow flex items-center justify-center shadow-neon">
          <Swords size={22} className="text-white" />
        </span>

        <span>
          <span className="block font-display text-2xl leading-none text-white tracking-wide">
            VADEQ <span className="text-neon-gold">EVENTS MAX</span>
          </span>
          <span className="block text-[11px] text-slate-400 mt-1">
            منصة فعاليات Kick التفاعلية
          </span>
        </span>
      </button>

      <div
        className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold ${status.cls}`}
      >
        <Tv size={13} className="shrink-0 text-[#53fc18]" />
        {status.text}

        {gs.status === 'live' && gs.serverEvent?.registrationOpen && (
          <span className="text-[10px] text-neon-heal mr-auto">
            التسجيل مفتوح
          </span>
        )}
      </div>

      {navSections.map((section) => (
        <div key={section.title}>
          <div className="text-[11px] font-bold text-slate-500 mb-2 px-1">
            {section.title}
          </div>

          <div className="space-y-1">
            {section.items.map((item) => {
              const Icon = item.icon;
              const active = page === item.key;

              return (
                <button
                  key={item.key}
                  onClick={() => navigate(item.key)}
                  className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-bold transition-all duration-200 ${
                    active
                      ? 'bg-gradient-to-l from-violet-deep/60 to-violet-glow/25 border border-violet-glow/40 text-white shadow-neon'
                      : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
                  }`}
                >
                  <Icon
                    size={17}
                    className={active ? 'text-neon-gold' : ''}
                  />

                  {item.label}

                  {active && (
                    <span className="mr-auto w-1.5 h-1.5 rounded-full bg-neon-gold animate-pulse-glow" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ))}

      <div className="mt-auto text-[11px] text-slate-600 leading-relaxed border-t border-void-edge pt-4">
        المنصة مرتبطة بسيرفر VADEQ EVENTS MAX — أنظمة الصناديق والمهام والمتجر والزعماء والأدوار تنتظر نشر مساراتها على السيرفر.
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen flex" dir="rtl">
      <aside className="hidden lg:flex w-72 shrink-0 flex-col border-l border-void-edge bg-void-soft/80 backdrop-blur sticky top-0 h-screen overflow-y-auto">
        {sidebar}
      </aside>

      {navOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="absolute inset-0 bg-void/80 backdrop-blur-sm"
            onClick={() => setNavOpen(false)}
          />

          <aside className="relative w-72 h-full border-l border-void-edge bg-void-soft overflow-y-auto animate-slide-up">
            <button
              onClick={() => setNavOpen(false)}
              className="absolute top-4 left-4 p-2 text-slate-400 hover:text-white"
            >
              <X size={20} />
            </button>

            {sidebar}
          </aside>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-40 border-b border-void-edge bg-void-soft/90 backdrop-blur">
          <div className="flex items-center gap-3 px-4 h-14">
            <button
              onClick={() => setNavOpen(true)}
              className="lg:hidden p-2 text-slate-300 hover:text-white"
            >
              <Menu size={22} />
            </button>

            <span className="lg:hidden font-display text-xl text-white">
              VADEQ <span className="text-neon-gold">MAX</span>
            </span>

            <div className="hidden lg:block font-bold text-white text-sm">
              {allItems.find((item) => item.key === page)?.label}
            </div>

            <div className="mr-auto flex items-center gap-2">
              {gs.snapshot && (
                <>
                  <span className="stat-chip text-xs border-pink-400/40">
                    <span className="text-pink-300">بنات</span>
                    <span className="num-latin font-black text-white">
                      {gs.snapshot.girlsScore}
                    </span>
                  </span>

                  <span className="stat-chip text-xs border-sky-400/40">
                    <span className="text-sky-300">أولاد</span>
                    <span className="num-latin font-black text-white">
                      {gs.snapshot.boysScore}
                    </span>
                  </span>

                  <span className="stat-chip text-xs border-violet-glow/40">
                    <Users size={12} className="text-violet-glow" />
                    <span className="num-latin font-black text-white">
                      {gs.players.length}
                    </span>
                  </span>
                </>
              )}
            </div>
          </div>

          <KillFeedTicker events={gs.battleLog} />
        </header>

        {gs.status === 'error' && (
          <div className="mx-4 mt-4 rounded-xl border border-neon-danger/40 bg-neon-danger/10 px-4 py-3 text-sm text-neon-danger flex items-center gap-2">
            {gs.error}

            <button
              onClick={gs.refresh}
              className="btn-war-ghost text-xs px-3 py-1 mr-auto"
            >
              إعادة المحاولة
            </button>
          </div>
        )}

        <main className="flex-1 p-4 md:p-6 max-w-6xl w-full mx-auto">
          <Page key={page} />
        </main>

        <footer className="border-t border-void-edge py-4 text-center text-xs text-slate-600">
          VADEQ EVENTS MAX — منصة فعاليات Kick التفاعلية
        </footer>
      </div>
    </div>
  );
}
