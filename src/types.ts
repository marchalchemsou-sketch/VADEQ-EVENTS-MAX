export type Team = 'girls' | 'boys';

export type PlayerStatus = 'alive' | 'dead' | 'hospital';

export type Rarity = 'common' | 'rare' | 'epic' | 'legendary';

export interface Player {
  id: string;
  /** رقم اللاعب التسلسلي المعروض (01، 02، ...) — مستقل عن معرف حساب Kick */
  playerNumber: string;
  name: string;
  team: Team;
  kickUsername: string;
  avatarUrl: string;
  level: number;
  xp: number;
  coins: number;
  kills: number;
  deaths: number;
  revives: number;
  wins: number;
  losses: number;
  killStreak: number;
  bossDamage: number;
  status: PlayerStatus;
  isMostWanted: boolean;
  /** من قتل هذا اللاعب — للانتقام بعد الإنعاش */
  killedById: string | null;
  revengeTargetId: string | null;
  power: number;
}

export type ItemKind = 'weapon' | 'armor' | 'ability' | 'consumable';

export interface Item {
  id: string;
  name: string;
  kind: ItemKind;
  rarity: Rarity;
  icon: string;
  description: string;
  price: number;
}

export interface InventoryEntry {
  itemId: string;
  quantity: number;
}

export type BoxType = 'normal' | 'missions' | 'legendary';

/** جائزة الصندوق — يحددها السيرفر باحتمالات حقيقية */
export interface Prize {
  id: string;
  name: string;
  rarity: Rarity;
  icon: string;
  description: string;
  /** يُستخدم لعرض الجائزة في المتجر والصناديق */
  itemId?: string;
}

export interface BoxConfig {
  type: BoxType;
  label: string;
  description: string;
  /** جدول احتمالات مستقل — المجموع 100 */
  weights: Record<string, number>;
}

export interface BoxRollResult {
  boxType: BoxType;
  /** الجائزة المرسومة عشوائيًا — تتغير كل فتح */
  prize: Prize;
  jackpot: boolean;
}

export type BattleEventKind =
  | 'turnStart'
  | 'turnEnd'
  | 'kill'
  | 'death'
  | 'revive'
  | 'itemUse'
  | 'box'
  | 'boss'
  | 'sudden'
  | 'revenge'
  | 'lastSurvivor'
  | 'shop'
  | 'mission'
  | 'system';

export interface BattleEvent {
  id: string;
  eventId: string;
  round: number;
  playerId: string;
  playerName: string;
  team: Team;
  kind: BattleEventKind;
  text: string;
  at: number;
  /** إعادة العرض: بيانات الحركة */
  replay?: {
    attackerId?: string;
    targetId?: string;
    kind: 'attack' | 'revive' | 'boss' | 'info';
  };
}

export type EventKind =
  | 'dragonAttack'
  | 'groupGift'
  | 'teamProtection'
  | 'groupBox'
  | 'doubleRewards'
  | 'prizeStorm'
  | 'revengeEvent'
  | 'doubleKills';

export interface SuddenEventTemplate {
  id: string;
  kind: EventKind;
  title: string;
  description: string;
  icon: string;
  durationSec: number;
}

export interface SuddenEvent {
  id: string;
  kind: EventKind;
  title: string;
  description: string;
  icon: string;
  durationSec: number;
}

export interface BossTemplate {
  id: string;
  name: string;
  imageUrl: string;
  hp: number;
  abilities: string[];
  prizes: string[];
  accent: string;
}

export interface BossState {
  id: string;
  name: string;
  imageUrl: string;
  hp: number;
  maxHp: number;
  enrageInSec: number;
  girlsDamage: number;
  boysDamage: number;
  /** سجل ضرر اللاعبين */
  playerDamage: Record<string, number>;
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  scope: 'daily' | 'weekly' | 'event';
  metric: 'kills' | 'wins' | 'participation' | 'itemUse';
  target: number;
  rewardXp: number;
  rewardCoins: number;
  rewardBox: BoxType | null;
}

export interface QuestProgress {
  questId: string;
  progress: number;
  claimed: boolean;
}

export interface ShopEntry {
  itemId: string;
  price: number;
}

export interface Season {
  id: string;
  name: string;
  startsAt: number;
  endsAt: number;
  active: boolean;
  champion: string | null;
}

export type GameEventStatus = 'upcoming' | 'registration' | 'live' | 'ended';

export interface GameEvent {
  id: string;
  name: string;
  tagline: string;
  status: GameEventStatus;
  /** الفعالية الحالية: حرب البنات ضد الأولاد */
  isCurrent: boolean;
  playerCount: number;
  prizePool: number;
  accent: string;
}

export interface GameStateSnapshot {
  eventId: string;
  round: RoundState;
  currentPlayerId: string | null;
  turnEndsAt: number | null;
  girlsScore: number;
  boysScore: number;
  boss: BossState | null;
  suddenEvent: SuddenEvent | null;
  lastSurvivorId: string | null;
  registrationOpen: boolean;
}

export interface RoundState {
  current: number;
  total: number;
  phase: 'waiting' | 'active' | 'intermission' | 'boss' | 'sudden';
}

export interface AdminAction {
  type:
    | 'nextTurn'
    | 'setRound'
    | 'killPlayer'
    | 'revivePlayer'
    | 'sendToHospital'
    | 'toggleMostWanted'
    | 'spawnBoss'
    | 'triggerSuddenEvent'
    | 'resetScores'
    | 'openBox'
    | 'setTeam'
    | 'toggleRegistration'
    | 'startWar'
    | 'stopWar'
    | 'grantCoins'
    | 'addSuddenEvent'
    | 'addBoss'
    | 'addQuest'
    | 'setShopPrice';
  playerId?: string;
  boxType?: BoxType;
  team?: Team;
  value?: number;
  payload?: Record<string, string | number>;
}
