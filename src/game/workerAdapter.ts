
import type { BattleEvent, GameEvent, Player, Team } from './types';

/**
 * Adapter للربط مع Cloudflare Worker الحقيقي.
 * لا توجد أسرار أو مفاتيح خاصة داخل الواجهة.
 */

export const WORKER_BASE = 'https://vadeq-events-max-server.onrender.com';
const ADMIN_TOKEN_KEY = 'vadeq_admin_token';

export interface WorkerPublicPayload {
  event: {
    id: string;
    title: string;
    description: string;
    registrationOpen: boolean;
    createdAt: string;
    scores: {
      girls: number;
      boys: number;
    };
  };
  participants: {
    id: string;
    username: string;
    team: Team;
    assignedAt: string;
    avatarUrl?: string | null;
  }[];
  logs: {
    message: string;
    createdAt: string;
  }[];
}

export function mapParticipantsToPlayers(
  participants: WorkerPublicPayload['participants'],
  previousNumbers?: Record<string, string>,
): Player[] {
  const sorted = [...participants].sort((a, b) => {
    const aTime = Date.parse(a.assignedAt);
    const bTime = Date.parse(b.assignedAt);

    const aValid = Number.isFinite(aTime);
    const bValid = Number.isFinite(bTime);

    if (aValid && bValid && aTime !== bTime) {
      return aTime - bTime;
    }

    if (aValid !== bValid) {
      return aValid ? -1 : 1;
    }

    return a.id.localeCompare(b.id);
  });

  const used = new Set(
    Object.values(previousNumbers ?? {})
      .map(Number)
      .filter(Number.isFinite),
  );

  let nextNumber = Math.max(0, ...used) + 1;
  const assigned: Record<string, string> = {};

  for (const participant of sorted) {
    const existing = previousNumbers?.[participant.id];

    if (existing && /^\d+$/.test(existing)) {
      assigned[participant.id] = existing.padStart(2, '0');
      continue;
    }

    while (used.has(nextNumber)) {
      nextNumber += 1;
    }

    assigned[participant.id] = String(nextNumber).padStart(2, '0');
    used.add(nextNumber);
    nextNumber += 1;
  }

  return sorted.map((p) => ({
    id: p.id,
    playerNumber: assigned[p.id],
    name: p.username,
    team: p.team,
    kickUsername: p.username,

    // استخدام رابط الصورة الحقيقي القادم من السيرفر
    avatarUrl: p.avatarUrl || undefined,

    level: 1,
    xp: 0,
    coins: 0,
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
  } satisfies Player));
}

function isPublicPayload(value: unknown): value is WorkerPublicPayload {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const data = value as Partial<WorkerPublicPayload>;

  if (!data.event || typeof data.event !== 'object') {
    return false;
  }

  if (!data.event.scores || typeof data.event.scores !== 'object') {
    return false;
  }

  if (!Array.isArray(data.participants) || !Array.isArray(data.logs)) {
    return false;
  }

  const validEvent =
    typeof data.event.id === 'string' &&
    data.event.id.length > 0 &&
    typeof data.event.title === 'string' &&
    typeof data.event.description === 'string' &&
    typeof data.event.registrationOpen === 'boolean' &&
    Number.isFinite(data.event.scores.girls) &&
    Number.isFinite(data.event.scores.boys);

  const validParticipants = data.participants.every(
    (p) =>
      p &&
      typeof p.id === 'string' &&
      p.id.length > 0 &&
      typeof p.username === 'string' &&
      p.username.length > 0 &&
      (p.team === 'girls' || p.team === 'boys') &&
      typeof p.assignedAt === 'string' &&
      (p.avatarUrl === undefined ||
        p.avatarUrl === null ||
        typeof p.avatarUrl === 'string'),
  ) &&
    new Set(data.participants.map((p) => p.id)).size ===
      data.participants.length;

  const validLogs = data.logs.every(
    (log) =>
      log &&
      typeof log.message === 'string' &&
      typeof log.createdAt === 'string',
  );

  return validEvent && validParticipants && validLogs;
}

export function mapLogsToEvents(
  logs: WorkerPublicPayload['logs'],
): BattleEvent[] {
  return logs
    .map((l, i) => ({
      id: `srv-${l.createdAt}-${i}`,
      eventId: 'war-girls-boys',
      round: 0,
      playerId: 'server',
      playerName: 'السيرفر',
      team: 'girls' as Team,
      kind: 'system' as const,
      text: l.message,
      at: new Date(l.createdAt).getTime(),
    }))
    .filter((e) => Number.isFinite(e.at));
}

export function mapEventToGameEvent(
  ev: WorkerPublicPayload['event'],
  participantCount = 0,
): GameEvent {
  return {
    id: ev.id,
    name: ev.title,
    tagline: ev.description,
    status: ev.registrationOpen ? 'registration' : 'live',
    isCurrent: true,
    playerCount: participantCount,
    prizePool: 0,
    accent: 'from-violet-deep to-violet-glow',
  };
}

export class WorkerError extends Error {
  status: number;

  constructor(status: number, body: string) {
    super(`Worker ${status}: ${body}`);
    this.name = 'WorkerError';
    this.status = status;
  }
}

export class WorkerClient {
  private base: string;

  constructor(base: string = WORKER_BASE) {
    this.base = base;
  }

  private async req<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await fetch(`${this.base}${path}`, {
      ...init,
      credentials: 'include',
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
        ...init?.headers,
      },
    });

    const body = await res.text().catch(() => '');

    if (!res.ok) {
      let detail = body || res.statusText;

      if (body) {
        try {
          const parsed = JSON.parse(body) as {
            error?: unknown;
            message?: unknown;
          };

          if (typeof parsed.error === 'string') {
            detail = parsed.error;
          } else if (typeof parsed.message === 'string') {
            detail = parsed.message;
          }
        } catch {
          // الاحتفاظ بنص الاستجابة الأصلي
        }
      }

      throw new WorkerError(res.status, detail);
    }

    if (!body.trim()) {
      return undefined as T;
    }

    try {
      return JSON.parse(body) as T;
    } catch {
      throw new Error(`استجابة غير صالحة من السيرفر (${path})`);
    }
  }

  async health(): Promise<{ ok: boolean }> {
    return this.req('/api/health');
  }

  async getPublic(): Promise<WorkerPublicPayload> {
    const raw = await this.req<any>('/api/public');

    if (!raw?.event) {
      throw new Error('بيانات الفعالية غير موجودة في السيرفر');
    }

    const ev = raw.event;

    const payload: WorkerPublicPayload = {
      event: {
        id: String(ev.id),
        title: String(ev.name ?? ''),
        description: String(ev.data?.tagline ?? ''),
        registrationOpen: Boolean(ev.registration_open),
        createdAt: String(ev.created_at ?? ''),
        scores: {
          girls: Number(ev.girls_score ?? 0),
          boys: Number(ev.boys_score ?? 0),
        },
      },
      participants: Array.isArray(raw.participants)
        ? raw.participants
        : [],
      logs: Array.isArray(raw.logs) ? raw.logs : [],
    };

    if (!isPublicPayload(payload)) {
      throw new Error('بيانات الفعالية غير مكتملة');
    }

    return payload;
  }

  async adminLogin(credentials: Record<string, string>): Promise<void> {
    const result = await this.req<{
      success?: boolean;
      token?: string;
    }>('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });

    if (
      !result?.success ||
      typeof result.token !== 'string' ||
      !result.token
    ) {
      throw new Error('استجابة تسجيل الدخول غير صالحة');
    }

    sessionStorage.setItem(ADMIN_TOKEN_KEY, result.token);
  }

  async adminCheckSession(): Promise<boolean> {
    const token = sessionStorage.getItem(ADMIN_TOKEN_KEY);

    if (!token) {
      return false;
    }

    try {
      await this.req('/api/admin/me', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      return true;
    } catch {
      sessionStorage.removeItem(ADMIN_TOKEN_KEY);
      return false;
    }
  }

  async adminLogout(): Promise<void> {
    sessionStorage.removeItem(ADMIN_TOKEN_KEY);
  }

  async adminData(action: Record<string, unknown>): Promise<unknown> {
    const token = sessionStorage.getItem(ADMIN_TOKEN_KEY);

    if (!token) {
      throw new Error('سجّل الدخول إلى الإدارة أولاً');
    }

    return this.req('/api/admin/data', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(action),
    });
  }

  async score(
    eventId: string,
    team: Team,
    delta: number,
  ): Promise<unknown> {
    return this.req('/api/score', {
      method: 'POST',
      body: JSON.stringify({ eventId, team, delta }),
    });
  }

  async assign(
    eventId: string,
    kickId: string,
    team: Team,
  ): Promise<unknown> {
    return this.req('/api/assign', {
      method: 'POST',
      body: JSON.stringify({ eventId, kickId, team }),
    });
  }

  async remove(eventId: string, kickId: string): Promise<unknown> {
    return this.req('/api/remove', {
      method: 'POST',
      body: JSON.stringify({ eventId, kickId }),
    });
  }

  async eventControl(
    eventId: string,
    control: Record<string, unknown>,
  ): Promise<unknown> {
    return this.req('/api/event/control', {
      method: 'POST',
      body: JSON.stringify({ eventId, ...control }),
    });
  }
}

export const worker = new WorkerClient();
