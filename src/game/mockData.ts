import type {
  BattleEvent,
  BossTemplate,
  BoxConfig,
  GameEvent,
  GameStateSnapshot,
  Item,
  Player,
  Prize,
  Quest,
  RoundState,
  Season,
  ShopEntry,
  SuddenEventTemplate,
  Team,
} from './types';

export const GAME_NAME = 'VADEQ EVENTS MAX';

export const teams: Record<Team, { label: string; accent: string; bar: string; text: string }> = {
  girls: { label: 'البنات', accent: 'pink', bar: 'from-pink-500 to-rose-400', text: 'text-pink-300' },
  boys: { label: 'الأولاد', accent: 'sky', bar: 'from-sky-500 to-cyan-400', text: 'text-sky-300' },
};

const P = (
  p: Partial<Player> & { id: string; playerNumber: string; name: string; team: Team; kickUsername: string },
): Player => ({
  avatarUrl: '',
  level: 1,
  xp: 0,
  coins: 100,
  kills: 0,
  deaths: 0,
  revives: 0,
  wins: 0,
  losses: 0,
  killStreak: 0,
  bossDamage: 0,
  status: 'alive',
  isMostWanted: false,
  killedById: null,
  revengeTargetId: null,
  power: 500,
  ...p,
});

export const mockPlayers: Player[] = [
  P({ id: 'g1', playerNumber: '01', name: 'نورة القاتلة', team: 'girls', kickUsername: 'noura_x', kills: 14, deaths: 3, revives: 2, wins: 5, losses: 1, level: 9, xp: 720, coins: 340, killStreak: 3, bossDamage: 620, power: 1450 }),
  P({ id: 'g2', playerNumber: '02', name: 'سارة الظل', team: 'girls', kickUsername: 'sara_shadow', kills: 11, deaths: 5, revives: 1, wins: 4, losses: 2, level: 7, xp: 540, coins: 210, killStreak: 2, bossDamage: 410, power: 1180 }),
  P({ id: 'g3', playerNumber: '03', name: 'رهف السام', team: 'girls', kickUsername: 'rahhf_sniper', kills: 8, deaths: 6, revives: 3, wins: 3, losses: 3, level: 6, xp: 410, coins: 180, status: 'hospital', killStreak: 1, bossDamage: 300, power: 990 }),
  P({ id: 'g4', playerNumber: '04', name: 'دانة النار', team: 'girls', kickUsername: 'dana_fire', kills: 9, deaths: 4, revives: 0, wins: 4, losses: 2, level: 7, xp: 500, coins: 260, isMostWanted: true, killStreak: 4, bossDamage: 540, power: 1105 }),
  P({ id: 'g5', playerNumber: '05', name: 'لمى الصاعقة', team: 'girls', kickUsername: 'lama_bolt', kills: 5, deaths: 7, revives: 1, wins: 2, losses: 4, level: 4, xp: 260, coins: 90, status: 'dead', killedById: 'b5', killStreak: 0, bossDamage: 150, power: 760 }),
  P({ id: 'b1', playerNumber: '06', name: 'خالد الجبار', team: 'boys', kickUsername: 'khaled_gx', kills: 13, deaths: 4, revives: 2, wins: 4, losses: 2, level: 8, xp: 640, coins: 300, killStreak: 2, bossDamage: 580, power: 1380 }),
  P({ id: 'b2', playerNumber: '07', name: 'عبدالله الذئب', team: 'boys', kickUsername: 'abdullah_wolf', kills: 10, deaths: 6, revives: 1, wins: 3, losses: 3, level: 6, xp: 430, coins: 190, killStreak: 1, bossDamage: 390, power: 1050 }),
  P({ id: 'b3', playerNumber: '08', name: 'فيصل الرصاصة', team: 'boys', kickUsername: 'faisal_bullet', kills: 7, deaths: 5, revives: 0, wins: 3, losses: 3, level: 5, xp: 350, coins: 150, status: 'hospital', isMostWanted: true, killStreak: 0, bossDamage: 280, power: 920 }),
  P({ id: 'b4', playerNumber: '09', name: 'محمود العاصفة', team: 'boys', kickUsername: 'mahmoud_storm', kills: 12, deaths: 3, revives: 4, wins: 5, losses: 1, level: 8, xp: 610, coins: 320, killStreak: 3, bossDamage: 660, power: 1320 }),
  P({ id: 'b5', playerNumber: '10', name: 'زياد الوحش', team: 'boys', kickUsername: 'ziad_beast', kills: 4, deaths: 8, revives: 0, wins: 1, losses: 5, level: 3, xp: 180, coins: 70, status: 'dead', killedById: 'g4', killStreak: 0, bossDamage: 120, power: 640 }),
];

// المعدات والقدرات — الأسعار تُدار من لوحة الإدارة عبر ShopEntry
const I = (item: Item): Item => item;

export const mockItems: Item[] = [
  I({ id: 'revive', name: 'إنعاش', kind: 'ability', rarity: 'rare', icon: 'HeartPulse', description: 'أعد صديقًا ساقطًا إلى المعركة فورًا.', price: 120 }),
  I({ id: 'doubleKill', name: 'دبل قتل', kind: 'ability', rarity: 'epic', icon: 'Zap', description: 'هجومك القادم يحسب قتلتين.', price: 200 }),
  I({ id: 'dragon', name: 'تنين مجنح', kind: 'ability', rarity: 'legendary', icon: 'Bird', description: 'يستهدف ثلاثة خصوم بضغنة جماعية.', price: 450 }),
  I({ id: 'goldShield', name: 'درع ذهبي', kind: 'armor', rarity: 'epic', icon: 'Shield', description: 'يمنع ضربة قاتلة واحدة ثم ينكسر.', price: 250 }),
  I({ id: 'goldHeart', name: 'قلب ذهبي', kind: 'consumable', rarity: 'epic', icon: 'Heart', description: 'يعيدك من المستشفى بقوة كاملة.', price: 220 }),
  I({ id: 'luckShield', name: 'درع حظ', kind: 'armor', rarity: 'rare', icon: 'Clover', description: 'يرفع فرصة النجاة من الضربات بنسبة 20%.', price: 160 }),
  I({ id: 'smokeBomb', name: 'قنبلة دخان', kind: 'consumable', rarity: 'common', icon: 'Bomb', description: 'تشوّش رؤية الخصم لجولة واحدة.', price: 60 }),
  I({ id: 'medkit', name: 'طاقم طبي', kind: 'consumable', rarity: 'common', icon: 'BriefcaseMedical', description: 'يعيدك من المستشفى بنصف قوتك.', price: 80 }),
];

/**
 * جوائز الصناديق — الرسم يتم بالاحتمالات، لا جائزة ثابتة.
 * كل جائزة تسحب عنصرًا حقيقيًا من المعدات أو مكافأة مباشرة (عملات/XP).
 */
export const prizePool: Prize[] = [
  { id: 'p-revive', name: 'إنعاش', rarity: 'rare', icon: 'HeartPulse', description: 'أعد صديقًا ساقطًا إلى المعركة.', itemId: 'revive' },
  { id: 'p-doubleKill', name: 'دبل قتل', rarity: 'epic', icon: 'Zap', description: 'هجومك القادم يحسب قتلتين.', itemId: 'doubleKill' },
  { id: 'p-dragon', name: 'تنين مجنح', rarity: 'legendary', icon: 'Bird', description: 'يستهدف ثلاثة خصوم بضغنة جماعية.', itemId: 'dragon' },
  { id: 'p-goldShield', name: 'درع ذهبي', rarity: 'epic', icon: 'Shield', description: 'يمنع ضربة قاتلة واحدة ثم ينكسر.', itemId: 'goldShield' },
  { id: 'p-goldHeart', name: 'قلب ذهبي', rarity: 'epic', icon: 'Heart', description: 'يعيدك من المستشفى بقوة كاملة.', itemId: 'goldHeart' },
  { id: 'p-luckShield', name: 'درع حظ', rarity: 'rare', icon: 'Clover', description: 'يرفع فرصة النجاة 20%.', itemId: 'luckShield' },
  { id: 'p-smokeBomb', name: 'قنبلة دخان', rarity: 'common', icon: 'Bomb', description: 'تشوّش رؤية الخصم لجولة.', itemId: 'smokeBomb' },
  { id: 'p-medkit', name: 'طاقم طبي', rarity: 'common', icon: 'BriefcaseMedical', description: 'يعيدك من المستشفى بنصف قوتك.', itemId: 'medkit' },
  { id: 'p-coins-s', name: '50 عملة', rarity: 'common', icon: 'Coins', description: 'رصيد عملات مباشر.' },
  { id: 'p-coins-l', name: '150 عملة', rarity: 'rare', icon: 'Coins', description: 'رصيد عملات كبير.' },
  { id: 'p-xp-s', name: '80 XP', rarity: 'common', icon: 'Sparkles', description: 'نقاط خبرة مباشرة.' },
  { id: 'p-xp-l', name: '250 XP', rarity: 'rare', icon: 'Sparkles', description: 'دفعة خبرة كبيرة.' },
  { id: 'p-bonus-points', name: 'نقاط فريق +5', rarity: 'epic', icon: 'TrendingUp', description: 'نقاط إضافية لفريقك.' },
  { id: 'p-jackpot', name: 'الجائزة الكبرى', rarity: 'legendary', icon: 'Crown', description: 'عملات وخبرة وصندوق أسطوري.', itemId: 'dragon' },
];

/**
 * جداول الاحتمالات المستقلة لكل صندوق — المجموع 100% لكل جدول.
 * الصندوق العادي: العادية أعلى. المهام: النادر والملحمي أعلى. الأسطوري: القوي أعلى.
 */
export const boxConfigs: BoxConfig[] = [
  {
    type: 'normal',
    label: 'الصندوق العادي',
    description: 'جميع الفئات — احتمالات القوية منخفضة والعادية أعلى.',
    weights: {
      'p-smokeBomb': 18, 'p-medkit': 16, 'p-coins-s': 16, 'p-xp-s': 14,
      'p-revive': 9, 'p-luckShield': 8, 'p-coins-l': 7, 'p-xp-l': 5,
      'p-doubleKill': 3, 'p-goldShield': 2, 'p-goldHeart': 1, 'p-bonus-points': 0.7,
      'p-dragon': 0.2, 'p-jackpot': 0.1,
    },
  },
  {
    type: 'missions',
    label: 'صندوق المهام',
    description: 'جميع الفئات — نسب النادر والملحمي أعلى من العادي.',
    weights: {
      'p-medkit': 11, 'p-coins-s': 11, 'p-xp-s': 10,
      'p-revive': 12, 'p-luckShield': 11, 'p-coins-l': 10, 'p-xp-l': 9,
      'p-doubleKill': 8, 'p-goldShield': 7, 'p-goldHeart': 6, 'p-bonus-points': 2.5,
      'p-dragon': 1.8, 'p-jackpot': 0.7, 'p-smokeBomb': 0,
    },
  },
  {
    type: 'legendary',
    label: 'الصندوق الأسطوري',
    description: 'جميع الجوائز — نسب القوية والأفخم أعلى بكثير.',
    weights: {
      'p-coins-l': 12, 'p-xp-l': 11,
      'p-doubleKill': 14, 'p-goldShield': 13, 'p-goldHeart': 12, 'p-bonus-points': 8,
      'p-dragon': 9, 'p-jackpot': 5,
      'p-revive': 8, 'p-luckShield': 6, 'p-medkit': 1.5, 'p-coins-s': 0.5,
      'p-xp-s': 0, 'p-smokeBomb': 0,
    },
  },
];

export const mockInventory: Record<string, { itemId: string; quantity: number }[]> = {
  g1: [{ itemId: 'doubleKill', quantity: 1 }, { itemId: 'revive', quantity: 2 }, { itemId: 'goldShield', quantity: 1 }],
  b1: [{ itemId: 'luckShield', quantity: 1 }, { itemId: 'smokeBomb', quantity: 2 }],
  b4: [{ itemId: 'dragon', quantity: 1 }, { itemId: 'medkit', quantity: 1 }],
};

export const mockBattleEvents: BattleEvent[] = [
  { id: 'e1', eventId: 'ev1', round: 12, playerId: 'g4', playerName: 'دانة النار', team: 'girls', kind: 'kill', text: 'دانة النار قضت على زياد الوحش بضغنة ساحقة!', at: Date.now() - 1000 * 60 * 4, replay: { attackerId: 'g4', targetId: 'b5', kind: 'attack' } },
  { id: 'e2', eventId: 'ev1', round: 12, playerId: 'b4', playerName: 'محمود العاصفة', team: 'boys', kind: 'revenge', text: 'محمود العاصفة انتقم من سارة الظل!', at: Date.now() - 1000 * 60 * 9, replay: { attackerId: 'b4', targetId: 'g2', kind: 'attack' } },
  { id: 'e3', eventId: 'ev1', round: 11, playerId: 'g3', playerName: 'رهف السام', team: 'girls', kind: 'death', text: 'رهف السام سقطت في المعركة ونُقلت للمستشفى.', at: Date.now() - 1000 * 60 * 15, replay: { targetId: 'g3', kind: 'info' } },
  { id: 'e4', eventId: 'ev1', round: 11, playerId: 'b3', playerName: 'فيصل الرصاصة', team: 'boys', kind: 'boss', text: 'التنين الناري نزل الساحة — تعاون الفريقان ضده!', at: Date.now() - 1000 * 60 * 22, replay: { kind: 'boss' } },
  { id: 'e5', eventId: 'ev1', round: 10, playerId: 'g1', playerName: 'نورة القاتلة', team: 'girls', kind: 'box', text: 'نورة القاتلة فتحت صندوقًا أسطوريًا وحصلت على تنين مجنح!', at: Date.now() - 1000 * 60 * 31, replay: { attackerId: 'g1', kind: 'info' } },
  { id: 'e6', eventId: 'ev1', round: 10, playerId: 'g2', playerName: 'سارة الظل', team: 'girls', kind: 'revive', text: 'سارة الظل أعدت لمى الصاعقة إلى المعركة.', at: Date.now() - 1000 * 60 * 38, replay: { attackerId: 'g2', targetId: 'g5', kind: 'revive' } },
];

export const mockSnapshot: GameStateSnapshot = {
  eventId: 'ev1',
  round: { current: 12, total: 24, phase: 'active' } as RoundState,
  currentPlayerId: 'g1',
  turnEndsAt: Date.now() + 60_000,
  girlsScore: 34,
  boysScore: 31,
  boss: null,
  suddenEvent: null,
  lastSurvivorId: null,
  registrationOpen: true,
};

/** زعماء متعددون — الإدارة تضيف المزيد من اللوحة */
export const bossCatalog: BossTemplate[] = [
  { id: 'boss-fire', name: 'التنين الناري', imageUrl: '', hp: 5000, abilities: ['نفس ناري', 'اجتياح'], prizes: ['تنين مجنح', '150 عملة'], accent: 'from-red-600 to-orange-500' },
  { id: 'boss-dark', name: 'ملك الظلام', imageUrl: '', hp: 6500, abilities: ['سحر الظل', 'استدعاء الأشباح'], prizes: ['قلب ذهبي', '250 XP'], accent: 'from-violet-900 to-violet-500' },
  { id: 'boss-stone', name: 'العملاق الحجري', imageUrl: '', hp: 8000, abilities: ['ضربة زلزال', 'جلد حجري'], prizes: ['درع ذهبي', '200 عملة'], accent: 'from-stone-600 to-stone-400' },
  { id: 'boss-ice', name: 'التنين الجليدي', imageUrl: '', hp: 7200, abilities: ['عاصفة ثلجية', 'تجميد'], prizes: ['دبل قتل', 'درع حظ'], accent: 'from-cyan-600 to-sky-400' },
  { id: 'boss-mythic', name: 'الزعيم الأسطوري النادر', imageUrl: '', hp: 12000, abilities: ['كل القدرات'], prizes: ['الجائزة الكبرى'], accent: 'from-amber-500 to-yellow-300' },
];

/** أحداث مفاجئة متعددة — الإدارة تضيف وتعدل من اللوحة */
export const suddenEventCatalog: SuddenEventTemplate[] = [
  { id: 'se-dragon', kind: 'dragonAttack', title: 'هجوم التنين', description: 'تنين يعبر الساحة ويلحق ضررًا بجميع اللاعبين المرضى.', icon: 'Bird', durationSec: 90 },
  { id: 'se-gift', kind: 'groupGift', title: 'هدية جماعية', description: 'كل لاعب حي يحصل على 50 عملة مجانًا.', icon: 'Gift', durationSec: 60 },
  { id: 'se-protection', kind: 'teamProtection', title: 'حماية فريق', description: 'درع حظ مجاني لجميع أعضاء الفريق الأضعف.', icon: 'Shield', durationSec: 75 },
  { id: 'se-box', kind: 'groupBox', title: 'صندوق جماعي', description: 'صندوق عادي مجاني لكل لاعب حي.', icon: 'Package', durationSec: 60 },
  { id: 'se-double', kind: 'doubleRewards', title: 'مضاعفة المكافآت', description: 'كل مكافآت الصناديق تتضاعف هذه الفترة.', icon: 'Gift', durationSec: 120 },
  { id: 'se-storm', kind: 'prizeStorm', title: 'عاصفة جوائز', description: 'جوائز عشوائية تُسقط على اللاعبين كل 15 ثانية.', icon: 'CloudLightning', durationSec: 90 },
  { id: 'se-revenge', kind: 'revengeEvent', title: 'حدث انتقام', description: 'مكافأة الانتقام تتضاعف خلال هذه الفترة.', icon: 'Target', durationSec: 100 },
  { id: 'se-doublekills', kind: 'doubleKills', title: 'مضاعفة القتلات', description: 'كل ضغنة تحسب قتلتين.', icon: 'Zap', durationSec: 90 },
];

export const questCatalog: Quest[] = [
  { id: 'q-d1', title: 'صياد اليوم', description: 'حقق 3 قتلات قبل منتصف الليل.', scope: 'daily', metric: 'kills', target: 3, rewardXp: 120, rewardCoins: 60, rewardBox: 'normal' },
  { id: 'q-d2', title: 'المشارك الفعّال', description: 'شارك في 3 أدوار اليوم.', scope: 'daily', metric: 'participation', target: 3, rewardXp: 60, rewardCoins: 30, rewardBox: null },
  { id: 'q-w1', title: 'منتقم الأسبوع', description: 'نفّذ 5 انتقامات هذا الأسبوع.', scope: 'weekly', metric: 'kills', target: 5, rewardXp: 300, rewardCoins: 150, rewardBox: 'missions' },
  { id: 'q-w2', title: 'بطل الأسابيع', description: 'حقق انتصارين هذا الأسبوع.', scope: 'weekly', metric: 'wins', target: 2, rewardXp: 250, rewardCoins: 120, rewardBox: 'missions' },
  { id: 'q-e1', title: 'عبقري المعدات', description: 'استخدم 3 قطع معدات في الفعالية.', scope: 'event', metric: 'itemUse', target: 3, rewardXp: 200, rewardCoins: 100, rewardBox: 'legendary' },
  { id: 'q-e2', title: 'أسطورة الفعالية', description: 'حقق 10 قتلات خلال الفعالية.', scope: 'event', metric: 'kills', target: 10, rewardXp: 500, rewardCoins: 250, rewardBox: 'legendary' },
];

export const shopCatalog: ShopEntry[] = [
  { itemId: 'smokeBomb', price: 60 },
  { itemId: 'medkit', price: 80 },
  { itemId: 'luckShield', price: 160 },
  { itemId: 'revive', price: 120 },
  { itemId: 'goldHeart', price: 220 },
  { itemId: 'doubleKill', price: 200 },
  { itemId: 'goldShield', price: 250 },
  { itemId: 'dragon', price: 450 },
];

export const seasonList: Season[] = [
  { id: 's1', name: 'الموسم الأول — شرارة الحرب', startsAt: Date.now() - 1000 * 60 * 60 * 24 * 30, endsAt: Date.now() - 1000 * 60 * 60 * 24 * 2, active: false, champion: 'نورة القاتلة' },
  { id: 's2', name: 'الموسم الثاني — صعود الزعماء', startsAt: Date.now() - 1000 * 60 * 60 * 24 * 2, endsAt: Date.now() + 1000 * 60 * 60 * 24 * 28, active: true, champion: null },
];

/** الفعاليات — حرب البنات ضد الأولاد هي الأولى، والمنصة تستقبل فعاليات جديدة */
export const gameEvents: GameEvent[] = [
  { id: 'ev1', name: 'حرب البنات ضد الأولاد', tagline: 'الفعالية الأسطورية الأولى — فريقان، ساحة واحدة، أسمى غنائم.', status: 'live', isCurrent: true, playerCount: 10, prizePool: 5000, accent: 'from-violet-deep to-violet-glow' },
  { id: 'ev2', name: 'ليلة العمالقة (قريبًا)', tagline: 'فعالية أقسام فردية — كل لاعب لنفسه.', status: 'upcoming', isCurrent: false, playerCount: 0, prizePool: 3000, accent: 'from-sky-600 to-cyan-400' },
  { id: 'ev3', name: 'موسم الصيادين (قريبًا)', tagline: 'فعالية صيد الزعماء التعاونية.', status: 'upcoming', isCurrent: false, playerCount: 0, prizePool: 4000, accent: 'from-amber-600 to-neon-gold' },
];

export const actionFeedVerb: Record<BattleEvent['kind'], string> = {
  turnStart: 'بداية دور',
  turnEnd: 'نهاية دور',
  kill: 'قتل',
  death: 'موت',
  revive: 'إنعاش',
  itemUse: 'معدة',
  box: 'صندوق',
  boss: 'زعيم',
  sudden: 'حدث مفاجئ',
  revenge: 'انتقام',
  lastSurvivor: 'الناجي الأخير',
  shop: 'متجر',
  mission: 'مهمة',
  system: 'السيرفر',
};
