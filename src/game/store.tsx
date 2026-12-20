
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import {
  worker,
  mapParticipantsToPlayers,
  mapLogsToEvents,
  mapEventToGameEvent,
  WorkerError,
} from './workerAdapter';

import {
  mockItems,
  boxConfigs,
  prizePool,
  questCatalog,
  seasonList,
  suddenEventCatalog,
  bossCatalog,
  shopCatalog,
  gameEvents as mockGameEvents,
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

export type ConnectionStatus = 'connecting' | 'live' | 'error' | 'demo';

export interface UseGameState {
  status: ConnectionStatus;
  error: string | null;
  snapshot: GameStateSnapshot | null;
  players: Player[];
  battleLog: BattleEvent[];
  inventories: Record<string, InventoryEntry[]>;
  currentPlayer: Player | null;
  girlsPlayers: Player[];
  boysPlayers: Player[];
  hospitalPlayers: Player[];
  deadPlayers: Player[];
  mostWanted: Player | null;
  lastSurvivor: Player | null;
  itemsById: Record<string, Item>;
  items: Item[];
  boxConfigs: typeof boxConfigs;
  prizePool: Prize[];
  quests: Quest[];
  questProgress: Record<string, QuestProgress>;
  shopEntries: ShopEntry[];
  seasons: Season[];
  events: GameEvent[];
  suddenEventCatalog: SuddenEventTemplate[];
  bossCatalogData: BossTemplate[];
  serverEvent: {
    id: string;
    title: string;
    description: string;
    registrationOpen: boolean;
    createdAt?: string;
    scores: { girls: number; boys: number };
  } | null;
  rollBox: (
    playerId: string,
    boxType: 'normal' | 'missions' | 'legendary',
  ) => Promise<BoxRollResult>;
  useItem: (playerId: string, itemId: string, targetId?: string) => Promise<void>;
  buyItem: (
    playerId: string,
    itemId: string,
  ) => Promise<{ ok: boolean; error?: string }>;
  adminLogin: (credentials: Record<string, string>) => Promise<void>;
  adminLogout: () => Promise<void>;
  isAdmin: boolean;
  sendAction: (action: AdminAction) => Promise<void>;
  pushBattleEvent: (e: Omit<BattleEvent, 'id' | 'at'>) => void;
  refresh: () => void;
}

const GameStateContext = createContext<UseGameState | null>(null);

const DEMO = import.meta.env.VITE_DEMO_MODE === 'true';

export function GameStateProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<ConnectionStatus>(
    DEMO ? 'demo' : 'connecting',
  );
  const [error, setError] = useState<string | null>(null);
  const [serverEvent, setServerEvent] =
    useState<UseGameState['serverEvent']>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [battleLog, setBattleLog] = useState<BattleEvent[]>([]);
  const [inventories] = useState<Record<string, InventoryEntry[]>>({});
  const [isAdmin, setIsAdmin] = useState(false);
  const [currentPlayerId] = useState<string | null>(null);

  const numberMapRef = useRef<Record<string, string>>({});
  const refreshSequenceRef = useRef(0);
  const mountedRef = useRef(true);

  const refresh = useCallback(() => {
    if (DEMO) {
      setStatus('demo');
      return;
    }

    const sequence = ++refreshSequenceRef.current;

    (async () => {
      try {
        setStatus((previous) =>
          previous === 'live' ? previous : 'connecting',
        );

        const data = await worker.getPublic();

        if (
          !mountedRef.current ||
          sequence !== refreshSequenceRef.current
        ) {
          return;
        }

        const mapped = mapParticipantsToPlayers(
          data.participants,
          numberMapRef.current,
        );

        mapped.forEach((player) => {
          if (!numberMapRef.current[player.id]) {
            numberMapRef.current[player.id] = player.playerNumber;
          }
        });

        setPlayers(
          mapped.map((player) => ({
            ...player,
            playerNumber:
              numberMapRef.current[player.id] ?? player.playerNumber,
          })),
        );

        setBattleLog(mapLogsToEvents(data.logs));

        setServerEvent({
          id: data.event.id,
          title: data.event.title,
          description: data.event.description,
          registrationOpen: data.event.registrationOpen,
          createdAt: data.event.createdAt,
          scores: data.event.scores,
        });

        setStatus('live');
        setError(null);
      } catch (e) {
        if (
          !mountedRef.current ||
          sequence !== refreshSequenceRef.current
        ) {
          return;
        }

        setStatus('error');

        setError(
          e instanceof WorkerError
            ? `السيرفر رد بكود ${e.status}`
            : e instanceof Error
              ? e.message
              : 'تعذر الوصول للسيرفر',
        );
      }
    })();
  }, []);

  useEffect(() => {
    mountedRef.current = true;

    refresh();

    const id = window.setInterval(refresh, 15_000);

    return () => {
      mountedRef.current = false;
      refreshSequenceRef.current += 1;
      window.clearInterval(id);
    };
  }, [refresh]);

  // التحقق من جلسة الإدارة عند فتح الموقع
  useEffect(() => {
    let active = true;

    if (DEMO) {
      setIsAdmin(false);

      return () => {
        active = false;
      };
    }

    worker.adminCheckSession()
      .then((valid) => {
        if (active) {
          setIsAdmin(valid);
        }
      })
      .catch(() => {
        if (active) {
          setIsAdmin(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const girlsPlayers = useMemo(
    () => players.filter((player) => player.team === 'girls'),
    [players],
  );

  const boysPlayers = useMemo(
    () => players.filter((player) => player.team === 'boys'),
    [players],
  );

  const hospitalPlayers = useMemo(
    () => players.filter((player) => player.status === 'hospital'),
    [players],
  );

  const deadPlayers = useMemo(
    () => players.filter((player) => player.status === 'dead'),
    [players],
  );

  const mostWanted = useMemo(() => {
    const withKills = players.filter((player) => player.kills > 0);

    return withKills.length
      ? [...withKills].sort((a, b) => b.kills - a.kills)[0]
      : null;
  }, [players]);

  const currentPlayer = useMemo(
    () => players.find((player) => player.id === currentPlayerId) ?? null,
    [players, currentPlayerId],
  );

  const itemsById = useMemo(
    () => Object.fromEntries(mockItems.map((item) => [item.id, item])),
    [],
  );

  const snapshot = useMemo<GameStateSnapshot | null>(() => {
    if (!serverEvent) return null;

    return {
      eventId: serverEvent.id,
      round: {
        current: 1,
        total: 24,
        phase: serverEvent.registrationOpen ? 'waiting' : 'active',
      },
      currentPlayerId,
      turnEndsAt: null,
      girlsScore: serverEvent.scores.girls,
      boysScore: serverEvent.scores.boys,
      boss: null,
      suddenEvent: null,
      lastSurvivorId: null,
      registrationOpen: serverEvent.registrationOpen,
    };
  }, [serverEvent, currentPlayerId]);

  const rollBox = useCallback(
    async (
      _playerId: string,
      boxType: 'normal' | 'missions' | 'legendary',
    ) => {
      if (DEMO) {
        const config =
          boxConfigs.find((item) => item.type === boxType) ?? boxConfigs[0];

        const pool = Object.entries(config.weights).filter(
          ([, weight]) => weight > 0,
        );

        const total = pool.reduce(
          (sum, [, weight]) => sum + weight,
          0,
        );

        let random = Math.random() * total;
        let drawn = prizePool[0];

        for (const [prizeId, weight] of pool) {
          random -= weight;

          if (random <= 0) {
            drawn =
              prizePool.find((prize) => prize.id === prizeId) ??
              prizePool[0];
            break;
          }
        }

        return {
          boxType,
          prize: drawn,
          jackpot: drawn.rarity === 'legendary',
        } satisfies BoxRollResult;
      }

      throw new Error(
        'فتح الصناديق يتطلب مسار سيرفر — لم يُنشر بعد على Worker',
      );
    },
    [],
  );

  const useItem = useCallback(
    async () => {
      if (DEMO) return;

      throw new Error(
        'استخدام المعدات يتطلب مسار سيرفر — لم يُنشر بعد',
      );
    },
    [],
  );

  const buyItem = useCallback(
    async () => {
      if (DEMO) return { ok: true };

      return {
        ok: false,
        error: 'المتجر يتطلب مسار سيرفر — لم يُنشر بعد',
      };
    },
    [],
  );

  // تسجيل الدخول والتحقق من صلاحية الجلسة
  const adminLogin = useCallback(
    async (credentials: Record<string, string>) => {
      await worker.adminLogin(credentials);

      const valid = await worker.adminCheckSession();

      if (!valid) {
        setIsAdmin(false);
        throw new Error('تعذر التحقق من جلسة الإدارة');
      }

      setIsAdmin(true);
    },
    [],
  );

  // تسجيل الخروج وحذف جلسة الإدارة المحلية
  const adminLogout = useCallback(async () => {
    await worker.adminLogout();
    setIsAdmin(false);
  }, []);

  const sendAction = useCallback(
    async (action: AdminAction) => {
      if (DEMO) return;

      if (!isAdmin) {
        throw new Error('جلسة الإدارة غير صالحة، سجّل الدخول مجدداً');
      }

      await worker.adminData({ ...action });
      refresh();
    },
    [refresh, isAdmin],
  );

  const pushBattleEvent = useCallback(
    (event: Omit<BattleEvent, 'id' | 'at'>) => {
      if (!DEMO) return;

      setBattleLog((previous) => [
        {
          ...event,
          id: `local-${Date.now()}`,
          at: Date.now(),
        },
        ...previous,
      ]);
    },
    [],
  );

  const value: UseGameState = {
    status,
    error,
    snapshot,
    players,
    battleLog,
    inventories,
    currentPlayer,
    girlsPlayers,
    boysPlayers,
    hospitalPlayers,
    deadPlayers,
    mostWanted,
    lastSurvivor: null,
    itemsById,
    items: mockItems,
    boxConfigs,
    prizePool,
    quests: questCatalog,
    questProgress: Object.fromEntries(
      questCatalog.map((quest) => [
        quest.id,
        {
          questId: quest.id,
          progress: 0,
          claimed: false,
        },
      ]),
    ),
    shopEntries: shopCatalog,
    seasons: seasonList,
    events: DEMO
      ? mockGameEvents
      : serverEvent
        ? [
            mapEventToGameEvent(
              {
                ...serverEvent,
                createdAt:
                  serverEvent.createdAt ?? new Date(0).toISOString(),
              },
              players.length,
            ),
          ]
        : [],
    suddenEventCatalog,
    bossCatalogData: bossCatalog,
    serverEvent,
    rollBox,
    useItem,
    buyItem,
    adminLogin,
    adminLogout,
    isAdmin,
    sendAction,
    pushBattleEvent,
    refresh,
  };

  return (
    <GameStateContext.Provider value={value}>
      {children}
    </GameStateContext.Provider>
  );
}

export function useGameState(): UseGameState {
  const context = useContext(GameStateContext);

  if (!context) {
    throw new Error(
      'useGameState must be used inside GameStateProvider',
    );
  }

  return context;
}
