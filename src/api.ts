import {
  boxConfigs,
  mockBattleEvents,
  mockInventory,
  mockItems,
  mockPlayers,
  mockSnapshot,
  prizePool,
  questCatalog,
  seasonList,
  shopCatalog,
  suddenEventCatalog,
  bossCatalog,
  gameEvents,
} from './mockData';
import type {
  AdminAction,
  BattleEvent,
  BossTemplate,
  BoxRollResult,
  GameEvent,
  GameStateSnapshot,
  InventoryEntry,
  Item,
  Player,
  Prize,
  Quest,
  QuestProgress,
  Season,
  ShopEntry,
  SuddenEventTemplate,
} from './types';

/**
 * طبقة الربط مع Cloudflare Worker الحالي.
 * طالما USE_MOCK = true نعرض بيانات تجريبية محلية.
 * عند الربط: عيّن VITE_API_BASE_URL في بيئة البناء و USE_MOCK=false.
 * لا أسرار داخل ملفات الواجهة — مصادقة الإدارة عبر جلسة السيرفر.
 */
const USE_MOCK = true;

const API_BASE: string = import.meta.env.VITE_API_BASE_URL ?? '/api';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    ...init,
  });
  if (!res.ok) throw new Error(`API ${path}: ${res.status}`);
  return res.json() as Promise<T>;
}

const delay = <T>(value: T, ms = 250): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(value), ms));

export interface GameApi {
  getSnapshot(): Promise<GameStateSnapshot>;
  getPlayers(): Promise<Player[]>;
  getBattleLog(eventId?: string): Promise<BattleEvent[]>;
  getInventory(playerId: string): Promise<InventoryEntry[]>;
  /** سحب جائزة عشوائية بالاحتمالات — يُنفذ على السيرفر، لا في الواجهة */
  rollBox(playerId: string, boxType: 'normal' | 'missions' | 'legendary'): Promise<BoxRollResult>;
  getBoxConfigs(): Promise<{ configs: typeof boxConfigs; prizes: Prize[] }>;
  getQuests(): Promise<{ quests: Quest[]; progress: Record<string, QuestProgress> }>;
  getShop(): Promise<{ entries: ShopEntry[]; items: Item[] }>;
  getSeasons(): Promise<Season[]>;
  getEvents(): Promise<GameEvent[]>;
  getSuddenEventCatalog(): Promise<SuddenEventTemplate[]>;
  getBossCatalog(): Promise<BossTemplate[]>;
  useItem(playerId: string, itemId: string, targetId?: string): Promise<{ ok: true }>;
  buyItem(playerId: string, itemId: string): Promise<{ ok: true }>;
  sendAction(action: AdminAction): Promise<{ ok: true }>;
}

/**
 * وضع العرض التجريبي: نفس سلوك السيرفر المحتمل محليًا.
 * رسم الجوائز هنا باحتمالات حقيقية متغيرة كل فتح — عند الربط ينتقل نفس المنطق للسيرفر.
 */
function weightedDraw(weights: Record<string, number>): Prize {
  const entries = Object.entries(weights).filter(([, w]) => w > 0);
  const total = entries.reduce((s, [, w]) => s + w, 0);
  let roll = Math.random() * total;
  for (const [prizeId, w] of entries) {
    roll -= w;
    if (roll <= 0) {
      const prize = prizePool.find((p) => p.id === prizeId);
      if (prize) return prize;
    }
  }
  const fallback = prizePool.find((p) => p.id === entries[0][0]) ?? prizePool[0];
  return fallback;
}

const mockApi: GameApi = {
  getSnapshot: () => delay(mockSnapshot),
  getPlayers: () => delay(mockPlayers),
  getBattleLog: () => delay(mockBattleEvents),
  getInventory: (playerId) => delay(mockInventory[playerId] ?? []),
  rollBox: (_playerId, boxType) => {
    const config = boxConfigs.find((c) => c.type === boxType) ?? boxConfigs[0];
    // سحب عشوائي جديد في كل استدعاء — لا نتيجة محفوظة أو ثابتة
    const prize = weightedDraw(config.weights);
    return delay({ boxType, prize, jackpot: prize.rarity === 'legendary' }, 600);
  },
  getBoxConfigs: () => delay({ configs: boxConfigs, prizes: prizePool }),
  getQuests: () =>
    delay({
      quests: questCatalog,
      progress: Object.fromEntries(
        questCatalog.map((q, i) => [q.id, { questId: q.id, progress: Math.floor(q.target * (0.2 + (i % 4) * 0.25)), claimed: false }]),
      ),
    }),
  getShop: () => delay({ entries: shopCatalog, items: mockItems }),
  getSeasons: () => delay(seasonList),
  getEvents: () => delay(gameEvents),
  getSuddenEventCatalog: () => delay(suddenEventCatalog),
  getBossCatalog: () => delay(bossCatalog),
  useItem: () => delay({ ok: true } as const),
  buyItem: () => delay({ ok: true } as const),
  sendAction: () => delay({ ok: true } as const),
};

const liveApi: GameApi = {
  getSnapshot: () => request('/state'),
  getPlayers: () => request('/players'),
  getBattleLog: () => request('/battle-log'),
  getInventory: (playerId) => request(`/inventory/${encodeURIComponent(playerId)}`),
  rollBox: (playerId, boxType) =>
    request('/box', { method: 'POST', body: JSON.stringify({ playerId, boxType }) }),
  getBoxConfigs: () => request('/boxes'),
  getQuests: () => request('/quests'),
  getShop: () => request('/shop'),
  getSeasons: () => request('/seasons'),
  getEvents: () => request('/events'),
  getSuddenEventCatalog: () => request('/sudden-events'),
  getBossCatalog: () => request('/bosses'),
  useItem: (playerId, itemId, targetId) =>
    request('/items/use', { method: 'POST', body: JSON.stringify({ playerId, itemId, targetId }) }),
  buyItem: (playerId, itemId) =>
    request('/shop/buy', { method: 'POST', body: JSON.stringify({ playerId, itemId }) }),
  sendAction: (action) =>
    request('/admin/action', { method: 'POST', body: JSON.stringify(action) }),
};

export const gameApi: GameApi = USE_MOCK ? mockApi : liveApi;
