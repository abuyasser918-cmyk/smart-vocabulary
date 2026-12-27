import crypto from 'node:crypto';
import * as webpush from 'web-push';

export const MAX_DEVICES_PER_ACCOUNT = 4;
export const MAX_REMINDER_CARDS = 500;
export const PUSH_TIMEZONE = 'Asia/Dubai';
export const PUSH_ACTIVE_START_HOUR = 7; // 07:00 inclusive
export const PUSH_ACTIVE_END_HOUR = 24; // 24:00 exclusive (last 10-min slot at 23:50)
export const VALID_INTERVAL_MINUTES = [5, 10, 15, 30, 60] as const;

export type DevicePlatform = 'ios' | 'android' | 'mac' | 'other';

export interface PushSubscriptionKeys {
  p256dh: string;
  auth: string;
}

export interface RawWebPushSubscription {
  endpoint: string;
  expirationTime?: number | null;
  keys: PushSubscriptionKeys;
}

export interface StoredPushDevice {
  deviceId: string;
  deviceName: string;
  platform: DevicePlatform;
  browser: string;
  enabled: boolean;
  subscription: RawWebPushSubscription;
  createdAt: string;
  updatedAt: string;
  lastSuccessAt: string | null;
  lastError: string | null;
}

export interface PublicPushDeviceSummary {
  deviceId: string;
  deviceName: string;
  platform: DevicePlatform;
  browser: string;
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
  lastSuccessAt: string | null;
  lastError: string | null;
}

export interface PushScheduleConfig {
  enabled: boolean;
  intervalMinutes: number;
  scope: 'active' | 'all' | 'today';
  soundEnabled: boolean;
  timezone: 'Asia/Dubai';
  startHour: number;
  endHour: number;
  updatedAt: string;
}

export interface LastDispatchSummary {
  slotId: string;
  slotTimeLabel: string;
  sentAt: string;
  sentCount: number;
  failedCount: number;
  removedCount: number;
  nextCursor?: number;
}

export interface ReminderPushCard {
  wordId: string;
  meaningId: string;
  title: string;
  body: string;
  imagePath: string;
}

export interface StoredReminderQueue {
  scope: 'active' | 'all' | 'today';
  updatedAt: string;
  cards: ReminderPushCard[];
}

function normalizeScope(raw: unknown): 'active' | 'all' | 'today' {
  if (raw === 'all') return 'all';
  if (raw === 'today') return 'today';
  return 'active';
}

export interface RedisStoreAdapter {
  get(key: string): Promise<string | null>;
  set(key: string, value: string, opts?: { ex?: number; nx?: boolean }): Promise<'OK' | null>;
  del(key: string): Promise<number>;
}

export interface PushTransportResult {
  statusCode?: number;
}

export interface PushTransportAdapter {
  sendNotification(
    sub: RawWebPushSubscription,
    payload: string,
    opts?: { TTL?: number; urgency?: 'very-low' | 'low' | 'normal' | 'high' }
  ): Promise<PushTransportResult>;
}

export class PushServiceError extends Error {
  status: number;
  errorCode: string;

  constructor(status: number, errorCode: string, message: string) {
    super(message);
    this.status = status;
    this.errorCode = errorCode;
  }
}

export interface DubaiScheduleInfo {
  dateKey: string;
  hour: number;
  minute: number;
  timeLabel: string;
  isWithinActiveWindow: boolean;
  slotIndex: number;
  slotId: string;
  slotTimeLabel: string;
}

export function normalizeIntervalMinutes(raw: unknown): number {
  const num = Number(raw);
  if (
    Number.isFinite(num) &&
    (VALID_INTERVAL_MINUTES as readonly number[]).includes(Math.round(num))
  ) {
    return Math.round(num);
  }
  return 10;
}

export function getDubaiScheduleInfo(
  now: Date = new Date(),
  intervalMinutesRaw: number = 10
): DubaiScheduleInfo {
  const intervalMinutes = normalizeIntervalMinutes(intervalMinutesRaw);

  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: PUSH_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });

  const parts = formatter.formatToParts(now);
  const byType = new Map<string, string>();
  for (const part of parts) {
    if (part.type !== 'literal') {
      byType.set(part.type, part.value);
    }
  }

  const year = byType.get('year') ?? '1970';
  const month = byType.get('month') ?? '01';
  const day = byType.get('day') ?? '01';
  const rawHour = Number(byType.get('hour') ?? '0');
  const hour = rawHour === 24 ? 0 : rawHour;
  const minute = Number(byType.get('minute') ?? '0');

  const dateKey = `${year}-${month}-${day}`;
  const timeLabel = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  const isWithinActiveWindow =
    hour >= PUSH_ACTIVE_START_HOUR && hour < PUSH_ACTIVE_END_HOUR;

  if (!isWithinActiveWindow) {
    return {
      dateKey,
      hour,
      minute,
      timeLabel,
      isWithinActiveWindow: false,
      slotIndex: -1,
      slotId: `${dateKey}_quiet`,
      slotTimeLabel: '07:00',
    };
  }

  const minutesSinceStart = (hour - PUSH_ACTIVE_START_HOUR) * 60 + minute;
  const slotIndex = Math.floor(minutesSinceStart / intervalMinutes);
  const slotTotalMinutes = PUSH_ACTIVE_START_HOUR * 60 + slotIndex * intervalMinutes;
  const slotHour = Math.floor(slotTotalMinutes / 60);
  const slotMinute = slotTotalMinutes % 60;
  const slotTimeLabel = `${String(slotHour).padStart(2, '0')}:${String(slotMinute).padStart(2, '0')}`;
  const slotId = `${dateKey}_${intervalMinutes}_${slotIndex}`;

  return {
    dateKey,
    hour,
    minute,
    timeLabel,
    isWithinActiveWindow: true,
    slotIndex,
    slotId,
    slotTimeLabel,
  };
}

export function isValidCronSecret(provided: string, expected: string): boolean {
  const cleanProvided = provided.trim();
  const cleanExpected = expected.trim();
  if (!cleanProvided || !cleanExpected) return false;
  const a = Buffer.from(cleanProvided, 'utf8');
  const b = Buffer.from(cleanExpected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function getWebPushConfigStatus(): {
  vapidConfigured: boolean;
  redisConfigured: boolean;
  redisTokenReadOnly: boolean;
  cronSecretConfigured: boolean;
  vapidPublicKey: string;
} {
  const vapidPublicKey = (process.env.VAPID_PUBLIC_KEY || '').trim();
  const vapidPrivateKey = (process.env.VAPID_PRIVATE_KEY || '').trim();
  const redisUrl = (process.env.UPSTASH_REDIS_REST_URL || '').trim();
  const redisToken = (process.env.UPSTASH_REDIS_REST_TOKEN || '').trim();
  const cronSecret = (process.env.PUSH_CRON_SECRET || '').trim();

  return {
    vapidConfigured: Boolean(vapidPublicKey && vapidPrivateKey),
    redisConfigured: Boolean(redisUrl && redisToken),
    redisTokenReadOnly: Boolean(redisToken && redisToken.startsWith('gg')),
    cronSecretConfigured: Boolean(cronSecret),
    vapidPublicKey,
  };
}

export function createUpstashRedisAdapter(): RedisStoreAdapter {
  const rawUrl = (process.env.UPSTASH_REDIS_REST_URL || '').trim().replace(/\/+$/, '');
  const token = (process.env.UPSTASH_REDIS_REST_TOKEN || '').trim();

  if (!rawUrl || !token) {
    throw new PushServiceError(
      503,
      'UPSTASH_NOT_CONFIGURED',
      'لم يتم ضبط إعدادات Upstash Redis (UPSTASH_REDIS_REST_URL و UPSTASH_REDIS_REST_TOKEN) على الخادم بعد.'
    );
  }

  async function execCommand<T>(command: Array<string | number>): Promise<T> {
    let response: Response;
    try {
      response = await fetch(rawUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(command),
        signal: AbortSignal.timeout(6000),
      });
    } catch {
      throw new PushServiceError(
        503,
        'REDIS_UNREACHABLE',
        'تعذر الاتصال بخدمة Upstash Redis حاليًا. لن تتأثر بياناتك في قاعدة البيانات.'
      );
    }

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      if (response.status === 403 && errorText.includes('NOPERM')) {
        throw new PushServiceError(
          503,
          'UPSTASH_READONLY_TOKEN',
          'الرمز المضبوط حاليًا في UPSTASH_REDIS_REST_TOKEN هو رمز للقراءة فقط (يبدأ بـ gg) ولا يسمح بحفظ الأجهزة أو الإشعارات. يرجى استبداله بالرمز الرئيسي للقراءة والكتابة (يبدأ بـ gQ) في إعدادات الأسرار (Settings > Secrets) ثم إعادة النشر.'
        );
      }
      throw new PushServiceError(
        503,
        'REDIS_HTTP_ERROR',
        `أعادت خدمة Upstash Redis استجابة غير متوقعة (${response.status}): ${errorText.slice(0, 200)}`
      );
    }

    const body = (await response.json()) as { result?: T; error?: string };
    if (body.error) {
      if (body.error.includes('NOPERM')) {
        throw new PushServiceError(
          503,
          'UPSTASH_READONLY_TOKEN',
          'الرمز المضبوط حاليًا في UPSTASH_REDIS_REST_TOKEN هو رمز للقراءة فقط (يبدأ بـ gg). يرجى استبداله بالرمز الرئيسي للقراءة والكتابة (يبدأ بـ gQ).'
        );
      }
      throw new PushServiceError(503, 'REDIS_COMMAND_ERROR', body.error);
    }
    return body.result as T;
  }

  return {
    async get(key: string) {
      const res = await execCommand<string | null>(['GET', key]);
      return typeof res === 'string' ? res : null;
    },
    async set(key: string, value: string, opts?: { ex?: number; nx?: boolean }) {
      const cmd: Array<string | number> = ['SET', key, value];
      if (opts?.ex && opts.ex > 0) {
        cmd.push('EX', Math.floor(opts.ex));
      }
      if (opts?.nx) {
        cmd.push('NX');
      }
      const res = await execCommand<string | null>(cmd);
      return res === 'OK' ? 'OK' : null;
    },
    async del(key: string) {
      const res = await execCommand<number>(['DEL', key]);
      return Number(res) || 0;
    },
  };
}

export function normalizeVapidSubject(rawSubject?: string): string {
  const sub = (rawSubject || '').trim();
  if (!sub) return 'mailto:abuyasser918@gmail.com';
  if (sub.startsWith('mailto:') || sub.startsWith('https://')) {
    return sub;
  }
  if (sub.includes('@')) {
    return `mailto:${sub}`;
  }
  return `mailto:${sub}`;
}

let vapidConfiguredForKeys = '';

export function createDefaultWebPushTransport(): PushTransportAdapter {
  const publicKey = (process.env.VAPID_PUBLIC_KEY || '').trim();
  const privateKey = (process.env.VAPID_PRIVATE_KEY || '').trim();
  const subject = normalizeVapidSubject(process.env.VAPID_SUBJECT);

  if (!publicKey || !privateKey) {
    throw new PushServiceError(
      503,
      'VAPID_NOT_CONFIGURED',
      'لم يتم ضبط مفاتيح VAPID_PUBLIC_KEY و VAPID_PRIVATE_KEY على الخادم بعد.'
    );
  }

  const fingerprint = `${subject}|${publicKey}|${privateKey}`;
  if (vapidConfiguredForKeys !== fingerprint) {
    webpush.setVapidDetails(subject, publicKey, privateKey);
    vapidConfiguredForKeys = fingerprint;
  }

  return {
    async sendNotification(sub, payload, opts) {
      const result = await webpush.sendNotification(
        {
          endpoint: sub.endpoint,
          expirationTime: sub.expirationTime ?? null,
          keys: {
            p256dh: sub.keys.p256dh,
            auth: sub.keys.auth,
          },
        },
        payload,
        {
          TTL: opts?.TTL ?? 3600,
          urgency: opts?.urgency ?? 'high',
        }
      );
      return { statusCode: result.statusCode };
    },
  };
}

function keyActiveUid(): string {
  return 'sv:push:v1:active_uid';
}

function keyDevices(uid: string): string {
  return `sv:push:v1:${uid}:devices`;
}

function keySettings(uid: string): string {
  return `sv:push:v1:${uid}:settings`;
}

function keySlotLock(uid: string, slotId: string): string {
  return `sv:push:v1:${uid}:slot_lock:${slotId}`;
}

function keyLastDispatch(uid: string): string {
  return `sv:push:v1:${uid}:last_dispatch`;
}

function keyReminderQueue(uid: string): string {
  return `sv:push:v1:${uid}:reminder_queue`;
}

function defaultSettings(nowIso = new Date().toISOString()): PushScheduleConfig {
  return {
    enabled: true,
    intervalMinutes: 10,
    scope: 'active',
    soundEnabled: true,
    timezone: PUSH_TIMEZONE,
    startHour: PUSH_ACTIVE_START_HOUR,
    endHour: PUSH_ACTIVE_END_HOUR,
    updatedAt: nowIso,
  };
}

function sanitizeDeviceId(raw: unknown): string {
  const clean = typeof raw === 'string' ? raw.trim() : '';
  if (!/^[a-zA-Z0-9_-]{8,80}$/.test(clean)) {
    throw new PushServiceError(400, 'INVALID_DEVICE_ID', 'معرّف الجهاز غير صالح.');
  }
  return clean;
}

function sanitizePlatform(raw: unknown): DevicePlatform {
  if (raw === 'ios' || raw === 'android' || raw === 'mac') return raw;
  return 'other';
}

function sanitizeSubscription(raw: unknown): RawWebPushSubscription {
  if (!raw || typeof raw !== 'object') {
    throw new PushServiceError(400, 'INVALID_SUBSCRIPTION', 'بيانات اشتراك الإشعارات غير صالحة.');
  }
  const obj = raw as Record<string, unknown>;
  const endpoint = typeof obj.endpoint === 'string' ? obj.endpoint.trim() : '';
  if (!endpoint.startsWith('https://') || endpoint.length > 2048) {
    throw new PushServiceError(400, 'INVALID_ENDPOINT', 'رابط Push endpoint غير صالح.');
  }
  const keys = obj.keys as Record<string, unknown> | undefined;
  const p256dh = typeof keys?.p256dh === 'string' ? keys.p256dh.trim() : '';
  const auth = typeof keys?.auth === 'string' ? keys.auth.trim() : '';
  if (!p256dh || p256dh.length > 512 || !auth || auth.length > 256) {
    throw new PushServiceError(400, 'INVALID_SUBSCRIPTION_KEYS', 'مفاتيح تشفير الاشتراك مفقودة.');
  }
  const expirationTime =
    typeof obj.expirationTime === 'number' && Number.isFinite(obj.expirationTime)
      ? obj.expirationTime
      : null;

  return {
    endpoint,
    expirationTime,
    keys: { p256dh, auth },
  };
}

function toPublicSummary(device: StoredPushDevice): PublicPushDeviceSummary {
  return {
    deviceId: device.deviceId,
    deviceName: device.deviceName,
    platform: device.platform,
    browser: device.browser,
    enabled: device.enabled,
    createdAt: device.createdAt,
    updatedAt: device.updatedAt,
    lastSuccessAt: device.lastSuccessAt,
    lastError: device.lastError,
  };
}

function sortPublicDevices(devices: Record<string, StoredPushDevice>): PublicPushDeviceSummary[] {
  return Object.values(devices)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .map(toPublicSummary);
}

function parseJsonObject<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw) as T;
    return parsed && typeof parsed === 'object' ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function extractHttpStatusCode(err: unknown): number | null {
  if (err && typeof err === 'object' && 'statusCode' in err) {
    const code = Number((err as { statusCode?: unknown }).statusCode);
    if (Number.isInteger(code) && code > 0) return code;
  }
  return null;
}

function sanitizeImagePath(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const clean = raw.trim();
  if (!clean || clean.length > 1300) return '';
  if (clean.startsWith('/api/image-proxy?url=')) {
    return clean;
  }
  if (clean.startsWith('https://')) {
    return clean;
  }
  return '';
}

function sanitizeReminderCards(raw: unknown): ReminderPushCard[] {
  if (!Array.isArray(raw)) return [];
  const cards: ReminderPushCard[] = [];
  const seenMeaningIds = new Set<string>();

  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const wordId = typeof obj.wordId === 'string' ? obj.wordId.trim().slice(0, 120) : '';
    const meaningId = typeof obj.meaningId === 'string' ? obj.meaningId.trim().slice(0, 120) : '';
    const title = typeof obj.title === 'string' ? obj.title.trim().slice(0, 140) : '';
    const body = typeof obj.body === 'string' ? obj.body.trim().slice(0, 650) : '';
    const imagePath = sanitizeImagePath(obj.imagePath);

    if (!wordId || !meaningId || !title || !body) continue;
    if (seenMeaningIds.has(meaningId)) continue;
    seenMeaningIds.add(meaningId);

    cards.push({ wordId, meaningId, title, body, imagePath });
    if (cards.length >= MAX_REMINDER_CARDS) break;
  }

  return cards;
}

export interface DispatchOutcome {
  sentCount: number;
  failedCount: number;
  removedDeviceIds: string[];
  results: Array<{
    deviceId: string;
    deviceName: string;
    ok: boolean;
    removed?: boolean;
    error?: string;
  }>;
}

export function createPushService(deps: {
  getRedis: () => RedisStoreAdapter;
  getTransport: () => PushTransportAdapter;
}) {
  async function loadDevicesMap(
    redis: RedisStoreAdapter,
    uid: string
  ): Promise<Record<string, StoredPushDevice>> {
    const raw = await redis.get(keyDevices(uid));
    return parseJsonObject<Record<string, StoredPushDevice>>(raw, {});
  }

  async function saveDevicesMap(
    redis: RedisStoreAdapter,
    uid: string,
    devices: Record<string, StoredPushDevice>
  ): Promise<void> {
    await redis.set(keyDevices(uid), JSON.stringify(devices));
  }

  async function loadSettings(redis: RedisStoreAdapter, uid: string): Promise<PushScheduleConfig> {
    const raw = await redis.get(keySettings(uid));
    const parsed = parseJsonObject<Partial<PushScheduleConfig>>(raw, {});
    const base = defaultSettings();
    return {
      enabled: typeof parsed.enabled === 'boolean' ? parsed.enabled : base.enabled,
      intervalMinutes: normalizeIntervalMinutes(parsed.intervalMinutes),
      scope: normalizeScope(parsed.scope),
      soundEnabled:
        typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : base.soundEnabled,
      timezone: PUSH_TIMEZONE,
      startHour: PUSH_ACTIVE_START_HOUR,
      endHour: PUSH_ACTIVE_END_HOUR,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : base.updatedAt,
    };
  }

  async function loadReminderQueue(
    redis: RedisStoreAdapter,
    uid: string
  ): Promise<StoredReminderQueue> {
    const raw = await redis.get(keyReminderQueue(uid));
    const parsed = parseJsonObject<Partial<StoredReminderQueue>>(raw, {});
    return {
      scope: normalizeScope(parsed.scope),
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
      cards: sanitizeReminderCards(parsed.cards),
    };
  }

  function buildRichPushPayloadJson(params: {
    card: ReminderPushCard | null;
    fallbackTitle: string;
    fallbackBody: string;
    tag: string;
    soundEnabled?: boolean;
    slotId?: string;
    slotTimeLabel?: string;
    isTest?: boolean;
  }): string {
    const { card, fallbackTitle, fallbackBody, tag, slotId, slotTimeLabel, isTest } = params;
    const soundEnabled = params.soundEnabled !== false;
    const vibrate = soundEnabled ? [200, 100, 200] : [];
    const payload: Record<string, unknown> = card
      ? {
          title: card.title,
          body: card.body,
          icon: '/pwa-192x192.png',
          badge: '/pwa-192x192.png',
          ...(card.imagePath ? { image: card.imagePath } : {}),
          tag,
          silent: !soundEnabled,
          vibrate,
          data: {
            url: '/',
            wordId: card.wordId,
            meaningId: card.meaningId,
            triggerTadhakkur: true,
            soundEnabled,
            ...(slotId ? { slotId } : {}),
            ...(slotTimeLabel ? { slotTimeLabel } : {}),
            ...(isTest ? { isTest: true } : {}),
          },
        }
      : {
          title: fallbackTitle,
          body: fallbackBody,
          icon: '/pwa-192x192.png',
          badge: '/pwa-192x192.png',
          tag,
          silent: !soundEnabled,
          vibrate,
          data: {
            url: '/',
            triggerTadhakkur: true,
            soundEnabled,
            ...(slotId ? { slotId } : {}),
            ...(slotTimeLabel ? { slotTimeLabel } : {}),
            ...(isTest ? { isTest: true } : {}),
          },
        };

    // Keep encrypted Web Push payload comfortably within the ~4KB browser push limit
    let json = JSON.stringify(payload);
    if (Buffer.byteLength(json, 'utf8') > 3500 && card) {
      const trimmedBody = `${card.body.slice(0, 260)}…`;
      json = JSON.stringify({
        ...payload,
        body: trimmedBody,
      });
    }
    if (Buffer.byteLength(json, 'utf8') > 3500 && card) {
      const shorterPayload: Record<string, unknown> = {
        ...payload,
        body: card.body.slice(0, 140),
      };
      json = JSON.stringify(shorterPayload);
    }
    return json;
  }

  async function dispatchPayloadToDevices(params: {
    redis: RedisStoreAdapter;
    transport: PushTransportAdapter;
    uid: string;
    devicesMap: Record<string, StoredPushDevice>;
    targetDevices: StoredPushDevice[];
    payloadJson: string;
    nowIso: string;
    urgency?: 'very-low' | 'low' | 'normal' | 'high';
    ttlSeconds?: number;
  }): Promise<DispatchOutcome> {
    const { redis, transport, uid, devicesMap, targetDevices, payloadJson, nowIso } = params;
    const urgency = params.urgency ?? 'high';
    const ttlSeconds = params.ttlSeconds ?? 3600;
    let mapChanged = false;
    const removedDeviceIds: string[] = [];

    const settled = await Promise.allSettled(
      targetDevices.map(async (device) => {
        try {
          await transport.sendNotification(device.subscription, payloadJson, {
            TTL: ttlSeconds,
            urgency,
          });
          if (devicesMap[device.deviceId]) {
            devicesMap[device.deviceId] = {
              ...devicesMap[device.deviceId],
              lastSuccessAt: nowIso,
              lastError: null,
              updatedAt: nowIso,
            };
            mapChanged = true;
          }
          return {
            deviceId: device.deviceId,
            deviceName: device.deviceName,
            ok: true as const,
          };
        } catch (err) {
          const status = extractHttpStatusCode(err);
          const isGone = status === 404 || status === 410;
          if (isGone) {
            // Remove ONLY this invalid/expired subscription without touching other devices
            if (devicesMap[device.deviceId]) {
              delete devicesMap[device.deviceId];
              mapChanged = true;
            }
            removedDeviceIds.push(device.deviceId);
            return {
              deviceId: device.deviceId,
              deviceName: device.deviceName,
              ok: false as const,
              removed: true,
              error: `HTTP_${status}`,
            };
          }

          const errLabel = status
            ? `HTTP_${status}`
            : err instanceof Error
            ? err.message.slice(0, 120)
            : 'PUSH_SEND_FAILED';
          if (devicesMap[device.deviceId]) {
            devicesMap[device.deviceId] = {
              ...devicesMap[device.deviceId],
              lastError: errLabel,
              updatedAt: nowIso,
            };
            mapChanged = true;
          }
          return {
            deviceId: device.deviceId,
            deviceName: device.deviceName,
            ok: false as const,
            error: errLabel,
          };
        }
      })
    );

    if (mapChanged) {
      try {
        await saveDevicesMap(redis, uid, devicesMap);
      } catch {
        // Ignore non-fatal metadata write error after push dispatch
      }
    }

    const results = settled.map((item, idx) => {
      if (item.status === 'fulfilled') return item.value;
      return {
        deviceId: targetDevices[idx].deviceId,
        deviceName: targetDevices[idx].deviceName,
        ok: false,
        error: 'UNEXPECTED_ERROR',
      };
    });

    const sentCount = results.filter((r) => r.ok).length;
    const failedCount = results.length - sentCount;

    return {
      sentCount,
      failedCount,
      removedDeviceIds,
      results,
    };
  }

  return {
    async registerDevice(input: {
      uid: string;
      deviceId: unknown;
      deviceName?: unknown;
      platform?: unknown;
      browser?: unknown;
      subscription: unknown;
    }): Promise<{
      config: PushScheduleConfig;
      devices: PublicPushDeviceSummary[];
      maxDevices: number;
      registeredDevice: PublicPushDeviceSummary;
    }> {
      const redis = deps.getRedis();
      const deviceId = sanitizeDeviceId(input.deviceId);
      const platform = sanitizePlatform(input.platform);
      const deviceName =
        typeof input.deviceName === 'string' && input.deviceName.trim()
          ? input.deviceName.trim().slice(0, 80)
          : platform === 'ios'
          ? 'iPhone / iPad'
          : platform === 'android'
          ? 'جهاز Android'
          : platform === 'mac'
          ? 'جهاز Mac'
          : 'جهاز متصفح';
      const browser =
        typeof input.browser === 'string' && input.browser.trim()
          ? input.browser.trim().slice(0, 50)
          : 'Browser';
      const subscription = sanitizeSubscription(input.subscription);
      const nowIso = new Date().toISOString();

      const devicesMap = await loadDevicesMap(redis, input.uid);

      // Deduplicate by matching endpoint so re-subscribing never wastes a device slot
      let existingRecord = devicesMap[deviceId] ?? null;
      for (const [id, entry] of Object.entries(devicesMap)) {
        if (entry.subscription.endpoint === subscription.endpoint && id !== deviceId) {
          existingRecord = existingRecord ?? entry;
          delete devicesMap[id];
        }
      }

      if (!devicesMap[deviceId] && Object.keys(devicesMap).length >= MAX_DEVICES_PER_ACCOUNT) {
        throw new PushServiceError(
          409,
          'MAX_DEVICES_REACHED',
          `تم الوصول للحد الأقصى (${MAX_DEVICES_PER_ACCOUNT} أجهزة مسجلة على هذا الحساب). قم بإلغاء أحد الأجهزة القديمة أولًا لإضافة جهاز جديد.`
        );
      }

      const saved: StoredPushDevice = {
        deviceId,
        deviceName,
        platform,
        browser,
        enabled: true,
        subscription,
        createdAt: existingRecord?.createdAt ?? nowIso,
        updatedAt: nowIso,
        lastSuccessAt: existingRecord?.lastSuccessAt ?? null,
        lastError: null,
      };
      devicesMap[deviceId] = saved;

      await saveDevicesMap(redis, input.uid, devicesMap);
      await redis.set(keyActiveUid(), input.uid);

      const settings = await loadSettings(redis, input.uid);
      const existingRawSettings = await redis.get(keySettings(input.uid));
      if (!existingRawSettings) {
        await redis.set(keySettings(input.uid), JSON.stringify(settings));
      }

      return {
        config: settings,
        devices: sortPublicDevices(devicesMap),
        maxDevices: MAX_DEVICES_PER_ACCOUNT,
        registeredDevice: toPublicSummary(saved),
      };
    },

    async getAccountPushStatus(uid: string): Promise<{
      config: PushScheduleConfig;
      devices: PublicPushDeviceSummary[];
      maxDevices: number;
      lastDispatch: LastDispatchSummary | null;
      reminderQueueCount: number;
      reminderQueueUpdatedAt: string | null;
    }> {
      const redis = deps.getRedis();
      const [devicesMap, config, rawLastDispatch, reminderQueue] = await Promise.all([
        loadDevicesMap(redis, uid),
        loadSettings(redis, uid),
        redis.get(keyLastDispatch(uid)),
        loadReminderQueue(redis, uid),
      ]);
      const lastDispatch = rawLastDispatch
        ? parseJsonObject<LastDispatchSummary | null>(rawLastDispatch, null)
        : null;

      return {
        config,
        devices: sortPublicDevices(devicesMap),
        maxDevices: MAX_DEVICES_PER_ACCOUNT,
        lastDispatch,
        reminderQueueCount: reminderQueue.cards.length,
        reminderQueueUpdatedAt: reminderQueue.updatedAt || null,
      };
    },

    async syncReminderQueue(
      uid: string,
      input: { scope?: unknown; cards?: unknown }
    ): Promise<{ syncedCount: number; scope: 'active' | 'all' | 'today'; updatedAt: string }> {
      const redis = deps.getRedis();
      const scope = normalizeScope(input.scope);
      const cards = sanitizeReminderCards(input.cards);
      const updatedAt = new Date().toISOString();

      const payload: StoredReminderQueue = {
        scope,
        updatedAt,
        cards,
      };

      await redis.set(keyReminderQueue(uid), JSON.stringify(payload), {
        ex: 30 * 24 * 3600,
      });
      await redis.set(keyActiveUid(), uid);

      return {
        syncedCount: cards.length,
        scope,
        updatedAt,
      };
    },

    async setDeviceEnabled(
      uid: string,
      rawDeviceId: unknown,
      enabled: boolean
    ): Promise<{ devices: PublicPushDeviceSummary[] }> {
      const redis = deps.getRedis();
      const deviceId = sanitizeDeviceId(rawDeviceId);
      const devicesMap = await loadDevicesMap(redis, uid);
      if (!devicesMap[deviceId]) {
        throw new PushServiceError(404, 'DEVICE_NOT_FOUND', 'الجهاز المطلوب غير مسجل.');
      }
      devicesMap[deviceId] = {
        ...devicesMap[deviceId],
        enabled: Boolean(enabled),
        updatedAt: new Date().toISOString(),
      };
      await saveDevicesMap(redis, uid, devicesMap);
      return { devices: sortPublicDevices(devicesMap) };
    },

    async removeDevice(
      uid: string,
      rawDeviceId: unknown
    ): Promise<{ devices: PublicPushDeviceSummary[]; removed: boolean }> {
      const redis = deps.getRedis();
      const deviceId = sanitizeDeviceId(rawDeviceId);
      const devicesMap = await loadDevicesMap(redis, uid);
      const existed = Boolean(devicesMap[deviceId]);
      if (existed) {
        delete devicesMap[deviceId];
        await saveDevicesMap(redis, uid, devicesMap);
      }
      return { devices: sortPublicDevices(devicesMap), removed: existed };
    },

    async updateScheduleConfig(
      uid: string,
      patch: { enabled?: unknown; intervalMinutes?: unknown; scope?: unknown; soundEnabled?: unknown }
    ): Promise<{ config: PushScheduleConfig }> {
      const redis = deps.getRedis();
      const current = await loadSettings(redis, uid);
      const next: PushScheduleConfig = {
        enabled: typeof patch.enabled === 'boolean' ? patch.enabled : current.enabled,
        intervalMinutes:
          patch.intervalMinutes !== undefined
            ? normalizeIntervalMinutes(patch.intervalMinutes)
            : current.intervalMinutes,
        scope:
          patch.scope === 'all' || patch.scope === 'active' || patch.scope === 'today'
            ? patch.scope
            : current.scope,
        soundEnabled:
          typeof patch.soundEnabled === 'boolean' ? patch.soundEnabled : current.soundEnabled,
        timezone: PUSH_TIMEZONE,
        startHour: PUSH_ACTIVE_START_HOUR,
        endHour: PUSH_ACTIVE_END_HOUR,
        updatedAt: new Date().toISOString(),
      };
      await redis.set(keySettings(uid), JSON.stringify(next));
      await redis.set(keyActiveUid(), uid);
      return { config: next };
    },

    async sendTestPush(
      uid: string,
      targetDeviceId?: string
    ): Promise<DispatchOutcome & { devices: PublicPushDeviceSummary[]; sentWithCard: boolean }> {
      const redis = deps.getRedis();
      const transport = deps.getTransport();
      const [devicesMap, reminderQueue, settings] = await Promise.all([
        loadDevicesMap(redis, uid),
        loadReminderQueue(redis, uid),
        loadSettings(redis, uid),
      ]);
      const all = Object.values(devicesMap);

      const targetDevices = targetDeviceId
        ? all.filter((d) => d.deviceId === targetDeviceId)
        : all.filter((d) => d.enabled);

      if (targetDevices.length === 0) {
        throw new PushServiceError(
          400,
          'NO_TARGET_DEVICES',
          targetDeviceId
            ? 'هذا الجهاز غير مسجل حاليًا في إشعارات الخلفية.'
            : 'لا توجد أجهزة مفعّلة حاليًا لاستلام إشعار التجربة.'
        );
      }

      const now = new Date();
      const dubaiInfo = getDubaiScheduleInfo(now, 10);

      // Prefer a weak/hard card that includes an image so test notifications verify both rich text & image
      const cardsWithImage = reminderQueue.cards.filter((c) => Boolean(c.imagePath));
      const pool = cardsWithImage.length > 0 ? cardsWithImage : reminderQueue.cards;
      const chosenCard =
        pool.length > 0 ? pool[Math.floor(Math.random() * pool.length)] : null;

      const payloadJson = buildRichPushPayloadJson({
        card: chosenCard,
        fallbackTitle: 'تجربة «تذكّر»: إشعارات الخلفية تعمل بنجاح',
        fallbackBody: `تم إرسال هذا الإشعار التجريبي بتوقيت الإمارات (${dubaiInfo.timeLabel}). افتح التطبيق لمزامنة كلماتك الضعيفة والصعبة فتصلك بتفاصيلها وصورها.`,
        tag: `tadhakkur_test_${Date.now()}`,
        soundEnabled: settings.soundEnabled,
        isTest: true,
      });

      const outcome = await dispatchPayloadToDevices({
        redis,
        transport,
        uid,
        devicesMap,
        targetDevices,
        payloadJson,
        nowIso: now.toISOString(),
        urgency: 'high',
        ttlSeconds: 3600,
      });

      return {
        ...outcome,
        devices: sortPublicDevices(devicesMap),
        sentWithCard: Boolean(chosenCard),
      };
    },

    async runScheduledCronTick(
      now: Date = new Date(),
      opts?: { bypassSlotLock?: boolean; ignoreQuietHours?: boolean }
    ): Promise<{
      ok: boolean;
      skipped: boolean;
      reason?: string;
      dubaiTime: string;
      slotId?: string;
      sentCount?: number;
      failedCount?: number;
      removedCount?: number;
      sentWithCard?: boolean;
    }> {
      // Quiet window check BEFORE touching Redis so 00:00–06:59 uses 0 Redis commands
      const quickDubai = getDubaiScheduleInfo(now, 10);
      if (!opts?.ignoreQuietHours && !quickDubai.isWithinActiveWindow) {
        return {
          ok: true,
          skipped: true,
          reason: 'quiet_hours',
          dubaiTime: quickDubai.timeLabel,
        };
      }

      const redis = deps.getRedis();
      const activeUid = await redis.get(keyActiveUid());
      if (!activeUid) {
        return {
          ok: true,
          skipped: true,
          reason: 'no_registered_account',
          dubaiTime: quickDubai.timeLabel,
        };
      }

      const settings = await loadSettings(redis, activeUid);
      if (!opts?.bypassSlotLock && !settings.enabled) {
        return {
          ok: true,
          skipped: true,
          reason: 'notifications_disabled',
          dubaiTime: quickDubai.timeLabel,
        };
      }

      const slot = getDubaiScheduleInfo(now, settings.intervalMinutes);
      if (!opts?.ignoreQuietHours && !slot.isWithinActiveWindow) {
        return {
          ok: true,
          skipped: true,
          reason: 'quiet_hours',
          dubaiTime: slot.timeLabel,
        };
      }

      if (!opts?.bypassSlotLock) {
        const existingLock = await redis.get(keySlotLock(activeUid, slot.slotId));
        if (existingLock) {
          return {
            ok: true,
            skipped: true,
            reason: 'duplicate_slot_prevented',
            dubaiTime: slot.timeLabel,
            slotId: slot.slotId,
          };
        }
      }

      const [devicesMap, reminderQueue, rawLastDispatch] = await Promise.all([
        loadDevicesMap(redis, activeUid),
        loadReminderQueue(redis, activeUid),
        redis.get(keyLastDispatch(activeUid)),
      ]);
      const enabledDevices = Object.values(devicesMap).filter((d) => d.enabled);
      if (enabledDevices.length === 0) {
        return {
          ok: true,
          skipped: true,
          reason: 'no_enabled_devices',
          dubaiTime: slot.timeLabel,
          slotId: slot.slotId,
        };
      }

      const transport = deps.getTransport();

      if (!opts?.bypassSlotLock) {
        // Atomic idempotency lock prevents duplicate sends when cron retries the same slot
        const lockAcquired = await redis.set(keySlotLock(activeUid, slot.slotId), '1', {
          ex: 3600,
          nx: true,
        });
        if (lockAcquired !== 'OK') {
          return {
            ok: true,
            skipped: true,
            reason: 'duplicate_slot_prevented',
            dubaiTime: slot.timeLabel,
            slotId: slot.slotId,
          };
        }
      }

      const prevDispatch = rawLastDispatch
        ? parseJsonObject<LastDispatchSummary | null>(rawLastDispatch, null)
        : null;
      const cards = reminderQueue.cards;
      const cursor =
        typeof prevDispatch?.nextCursor === 'number' && Number.isFinite(prevDispatch.nextCursor)
          ? Math.max(0, Math.floor(prevDispatch.nextCursor))
          : Math.max(0, slot.slotIndex);
      const chosenCard = cards.length > 0 ? cards[cursor % cards.length] : null;
      const nextCursor = cards.length > 0 ? (cursor + 1) % cards.length : 0;

      const isTodayScope = settings.scope === 'today';
      const payloadJson = buildRichPushPayloadJson({
        card: chosenCard,
        fallbackTitle: isTodayScope
          ? 'تذكّر: حان وقت مراجعة كلمات اليوم'
          : 'تذكّر: حان وقت مراجعة كلماتك الضعيفة والصعبة',
        fallbackBody: isTodayScope
          ? `تذكير ${slot.slotTimeLabel} بتوقيت الإمارات — افتح التطبيق لمزامنة جميع كلمات اليوم فتصل تفاصيلها وصورها هنا تلقائيًا.`
          : `تذكير ${slot.slotTimeLabel} بتوقيت الإمارات — افتح التطبيق لمزامنة قائمة كلماتك الضعيفة والصعبة فتصل تفاصيلها وصورها هنا تلقائيًا.`,
        tag: opts?.bypassSlotLock ? `tadhakkur_push_manual_${Date.now()}` : `tadhakkur_push_${slot.slotId}`,
        soundEnabled: settings.soundEnabled,
        slotId: slot.slotId,
        slotTimeLabel: slot.slotTimeLabel,
      });

      const nowIso = now.toISOString();
      const ttlSeconds = Math.max(1800, Math.min(7200, settings.intervalMinutes * 60));
      const outcome = await dispatchPayloadToDevices({
        redis,
        transport,
        uid: activeUid,
        devicesMap,
        targetDevices: enabledDevices,
        payloadJson,
        nowIso,
        urgency: 'high',
        ttlSeconds,
      });

      const summary: LastDispatchSummary = {
        slotId: slot.slotId,
        slotTimeLabel: slot.slotTimeLabel,
        sentAt: nowIso,
        sentCount: outcome.sentCount,
        failedCount: outcome.failedCount,
        removedCount: outcome.removedDeviceIds.length,
        nextCursor,
      };
      try {
        await redis.set(keyLastDispatch(activeUid), JSON.stringify(summary));
      } catch {
        // Non-fatal
      }

      return {
        ok: true,
        skipped: false,
        dubaiTime: slot.timeLabel,
        slotId: slot.slotId,
        sentCount: outcome.sentCount,
        failedCount: outcome.failedCount,
        removedCount: outcome.removedDeviceIds.length,
        sentWithCard: Boolean(chosenCard),
      };
    },

    async migratePushUidData(
      oldUid: string,
      newUid: string
    ): Promise<{ migratedKeys: number }> {
      const cleanOld = oldUid.trim();
      const cleanNew = newUid.trim();
      if (!cleanOld || !cleanNew || cleanOld === cleanNew) {
        return { migratedKeys: 0 };
      }

      const redis = deps.getRedis();
      let migratedKeys = 0;

      const copyIfMissing = async (oldKey: string, newKey: string, ttlSec?: number) => {
        const [oldVal, newVal] = await Promise.all([redis.get(oldKey), redis.get(newKey)]);
        if (oldVal && !newVal) {
          await redis.set(newKey, oldVal, ttlSec ? { ex: ttlSec } : undefined);
          migratedKeys += 1;
        }
      };

      await Promise.all([
        copyIfMissing(keyDevices(cleanOld), keyDevices(cleanNew)),
        copyIfMissing(keySettings(cleanOld), keySettings(cleanNew)),
        copyIfMissing(keyLastDispatch(cleanOld), keyLastDispatch(cleanNew)),
        copyIfMissing(keyReminderQueue(cleanOld), keyReminderQueue(cleanNew), 30 * 24 * 3600),
      ]);

      const currentActiveUid = await redis.get(keyActiveUid());
      if (!currentActiveUid || currentActiveUid === cleanOld) {
        await redis.set(keyActiveUid(), cleanNew);
      }

      return { migratedKeys };
    },
  };
}

export const defaultPushService = createPushService({
  getRedis: createUpstashRedisAdapter,
  getTransport: createDefaultWebPushTransport,
});
