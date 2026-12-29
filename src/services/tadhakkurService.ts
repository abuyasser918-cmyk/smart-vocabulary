import { isIOSDeviceCheck, isRunningStandalonePWA } from '../hooks/usePWAInstall';
import {
  subscribePushDeviceApi,
  syncReminderQueueApi,
  type PublicPushDeviceSummary,
  type PushDevicePlatform,
  type PushScheduleConfig,
  type ReminderPushCard,
} from './apiClient';
import { buildImageProxyUrl } from './imageUrlService';
import type { TadhakkurWordCandidate } from './vocabRepository';
import type { LearningState } from '../types/vocab';

export type TadhakkurScopeMode = 'active' | 'all' | 'today';

export function normalizeTadhakkurScope(raw: unknown): TadhakkurScopeMode {
  if (raw === 'active') return 'active';
  if (raw === 'all') return 'all';
  return 'today';
}

export const TADHAKKUR_ACTIVE_START_HOUR = 7;
export const TADHAKKUR_ACTIVE_END_HOUR = 24;
export const TADHAKKUR_TIMEZONE = 'Asia/Dubai';

export function isWithinDubaiActiveWindow(date: Date = new Date()): boolean {
  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: TADHAKKUR_TIMEZONE,
      hour: '2-digit',
      hourCycle: 'h23',
    });
    const parts = formatter.formatToParts(date);
    const rawHour = Number(parts.find((p) => p.type === 'hour')?.value ?? '12');
    const hour = rawHour === 24 ? 0 : rawHour;
    return hour >= TADHAKKUR_ACTIVE_START_HOUR && hour < TADHAKKUR_ACTIVE_END_HOUR;
  } catch {
    return true;
  }
}

export interface TadhakkurPrefs {
  enabled: boolean;
  intervalMinutes: number;
  scope: TadhakkurScopeMode;
  browserNotifications: boolean;
  soundEnabled: boolean;
  updatedAtMs?: number;
}

export const TADHAKKUR_INTERVAL_OPTIONS = [2, 5, 10] as const;

export const DEFAULT_TADHAKKUR_PREFS: TadhakkurPrefs = {
  enabled: true,
  intervalMinutes: 2,
  scope: 'today',
  browserNotifications: true,
  soundEnabled: true,
};

function normalizeTadhakkurInterval(raw: unknown): number {
  const num = Math.round(Number(raw));
  if ((TADHAKKUR_INTERVAL_OPTIONS as readonly number[]).includes(num)) {
    return num;
  }
  return DEFAULT_TADHAKKUR_PREFS.intervalMinutes;
}

export const TADHAKKUR_PREFS_EVENT = 'tadhakkur:prefs-changed';
export const TADHAKKUR_TRIGGER_NOW_EVENT = 'tadhakkur:trigger-now';
export const TADHAKKUR_POOL_DIRTY_EVENT = 'tadhakkur:pool-dirty';
export const TADHAKKUR_STATE_PATCHED_EVENT = 'tadhakkur:state-patched';
export const TADHAKKUR_QUEUE_SYNCED_EVENT = 'tadhakkur:queue-synced';

const PUSH_DEVICE_ID_STORAGE_KEY = 'sv_push_device_id';
const PUSH_QUEUE_DIGEST_KEY_PREFIX = 'sv_push_queue_digest_';

function prefsKey(userId: string): string {
  return `tadhakkur_prefs_${userId || 'anon'}`;
}

function nextTickKey(userId: string): string {
  return `tadhakkur_next_tick_${userId || 'anon'}`;
}

function historyKey(userId: string): string {
  return `tadhakkur_recent_ids_${userId || 'anon'}`;
}

export function hasSavedTadhakkurPrefs(userId: string): boolean {
  if (typeof window === 'undefined' || !userId) return false;
  try {
    return window.localStorage.getItem(prefsKey(userId)) !== null;
  } catch {
    return false;
  }
}

export function getTadhakkurPrefs(userId: string): TadhakkurPrefs {
  if (typeof window === 'undefined' || !userId) {
    return { ...DEFAULT_TADHAKKUR_PREFS };
  }
  try {
    const raw = window.localStorage.getItem(prefsKey(userId));
    if (!raw) return { ...DEFAULT_TADHAKKUR_PREFS };
    const parsed = JSON.parse(raw) as Partial<TadhakkurPrefs>;
    const intervalMinutes = normalizeTadhakkurInterval(parsed.intervalMinutes);
    const rawUpdated = Number(parsed.updatedAtMs);
    return {
      enabled: typeof parsed.enabled === 'boolean' ? parsed.enabled : DEFAULT_TADHAKKUR_PREFS.enabled,
      intervalMinutes,
      scope: normalizeTadhakkurScope(parsed.scope),
      browserNotifications:
        typeof parsed.browserNotifications === 'boolean'
          ? parsed.browserNotifications
          : DEFAULT_TADHAKKUR_PREFS.browserNotifications,
      soundEnabled:
        typeof parsed.soundEnabled === 'boolean'
          ? parsed.soundEnabled
          : DEFAULT_TADHAKKUR_PREFS.soundEnabled,
      ...(Number.isFinite(rawUpdated) && rawUpdated > 0 ? { updatedAtMs: rawUpdated } : {}),
    };
  } catch {
    return { ...DEFAULT_TADHAKKUR_PREFS };
  }
}

export function saveTadhakkurPrefs(userId: string, next: TadhakkurPrefs): TadhakkurPrefs {
  const normalized: TadhakkurPrefs = {
    enabled: Boolean(next.enabled),
    intervalMinutes: normalizeTadhakkurInterval(next.intervalMinutes),
    scope: normalizeTadhakkurScope(next.scope),
    browserNotifications: Boolean(next.browserNotifications),
    soundEnabled: Boolean(next.soundEnabled),
    updatedAtMs:
      typeof next.updatedAtMs === 'number' && Number.isFinite(next.updatedAtMs) && next.updatedAtMs > 0
        ? next.updatedAtMs
        : Date.now(),
  };

  if (typeof window !== 'undefined' && userId) {
    try {
      window.localStorage.setItem(prefsKey(userId), JSON.stringify(normalized));
      if (normalized.enabled) {
        scheduleNextTadhakkurTick(userId, normalized.intervalMinutes);
      }
      window.dispatchEvent(
        new CustomEvent(TADHAKKUR_PREFS_EVENT, {
          detail: { userId, prefs: normalized },
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }
  return normalized;
}

export function getNextTadhakkurTickMs(userId: string): number {
  if (typeof window === 'undefined' || !userId) return 0;
  try {
    const raw = window.localStorage.getItem(nextTickKey(userId));
    const num = Number(raw);
    return Number.isFinite(num) && num > 0 ? num : 0;
  } catch {
    return 0;
  }
}

export function scheduleNextTadhakkurTick(userId: string, intervalMinutes: number): number {
  const targetMs = Date.now() + Math.max(1, intervalMinutes) * 60_000;
  if (typeof window !== 'undefined' && userId) {
    try {
      window.localStorage.setItem(nextTickKey(userId), String(targetMs));
    } catch {
      // Ignore
    }
  }
  return targetMs;
}

export function ensureTadhakkurTickInitialized(userId: string, intervalMinutes: number): number {
  const existing = getNextTadhakkurTickMs(userId);
  const maxAllowedFutureMs = Date.now() + Math.max(1, intervalMinutes) * 60_000 + 30_000;
  if (existing > 0 && existing <= maxAllowedFutureMs) return existing;
  return scheduleNextTadhakkurTick(userId, intervalMinutes);
}

export interface TadhakkurBreakdown {
  total: number;
  weakOrHard: number;
  reviewed: number;
  newWords: number;
}

export function classifyTadhakkurReason(
  reason: TadhakkurWordCandidate['reason']
): 'weakOrHard' | 'reviewed' | 'newWords' {
  if (reason === 'كلمة جديدة') return 'newWords';
  if (reason === 'مراجعة اليوم') return 'reviewed';
  return 'weakOrHard';
}

export function summarizeTadhakkurBreakdown(
  candidates: TadhakkurWordCandidate[]
): TadhakkurBreakdown {
  let weakOrHard = 0;
  let reviewed = 0;
  let newWords = 0;
  for (const c of candidates) {
    const bucket = classifyTadhakkurReason(c.reason);
    if (bucket === 'newWords') newWords += 1;
    else if (bucket === 'reviewed') reviewed += 1;
    else weakOrHard += 1;
  }
  return { total: candidates.length, weakOrHard, reviewed, newWords };
}

function shuffleInPlace<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Shuffles candidates within each category (weak/hard, reviewed/good, new)
 * and interleaves them round-robin so every streak of reminders shows real variety.
 */
export function buildBalancedTadhakkurOrder(
  candidates: TadhakkurWordCandidate[]
): TadhakkurWordCandidate[] {
  if (candidates.length <= 2) return shuffleInPlace([...candidates]);

  const weakOrHard: TadhakkurWordCandidate[] = [];
  const reviewed: TadhakkurWordCandidate[] = [];
  const newWords: TadhakkurWordCandidate[] = [];

  for (const c of candidates) {
    const bucket = classifyTadhakkurReason(c.reason);
    if (bucket === 'newWords') newWords.push(c);
    else if (bucket === 'reviewed') reviewed.push(c);
    else weakOrHard.push(c);
  }

  shuffleInPlace(weakOrHard);
  shuffleInPlace(reviewed);
  shuffleInPlace(newWords);

  const buckets = [weakOrHard, reviewed, newWords].filter((b) => b.length > 0);
  const result: TadhakkurWordCandidate[] = [];
  const maxLen = Math.max(...buckets.map((b) => b.length));

  for (let i = 0; i < maxLen; i += 1) {
    for (const bucket of buckets) {
      if (i < bucket.length) {
        result.push(bucket[i]);
      }
    }
  }
  return result;
}

export function pickNextTadhakkurCandidate(
  userId: string,
  candidates: TadhakkurWordCandidate[],
  excludeMeaningId?: string,
  options?: { scope?: TadhakkurScopeMode }
): TadhakkurWordCandidate | null {
  if (candidates.length === 0) return null;
  if (candidates.length === 1) return candidates[0];

  let recentIds: string[] = [];
  if (typeof window !== 'undefined' && userId) {
    try {
      const raw = window.localStorage.getItem(historyKey(userId));
      const parsed = raw ? (JSON.parse(raw) as unknown) : [];
      if (Array.isArray(parsed)) {
        recentIds = parsed.map((x) => String(x));
      }
    } catch {
      recentIds = [];
    }
  }

  const recentSet = new Set(recentIds);
  let pool = candidates.filter(
    (c) => !recentSet.has(c.meaning.id) && c.meaning.id !== excludeMeaningId
  );

  if (pool.length === 0) {
    recentIds = excludeMeaningId ? [excludeMeaningId] : [];
    pool = candidates.filter((c) => c.meaning.id !== excludeMeaningId);
    if (pool.length === 0) pool = candidates;
  }

  // In 'today' mode pick uniformly across ALL unvisited words (never bias toward weak-only top 5)
  const chosen =
    options?.scope === 'today'
      ? pool[Math.floor(Math.random() * pool.length)] ?? pool[0]
      : pool[Math.floor(Math.random() * Math.min(pool.length, 5))] ?? pool[0];

  if (typeof window !== 'undefined' && userId && chosen) {
    try {
      const nextRecent = [...recentIds.filter((id) => id !== chosen.meaning.id), chosen.meaning.id].slice(
        -Math.max(1, candidates.length - 1)
      );
      window.localStorage.setItem(historyKey(userId), JSON.stringify(nextRecent));
    } catch {
      // Ignore
    }
  }

  return chosen;
}

export function triggerTadhakkurNow(excludeMeaningId?: string): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent(TADHAKKUR_TRIGGER_NOW_EVENT, {
      detail: { excludeMeaningId },
    })
  );
}

export function notifyTadhakkurPoolChanged(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(TADHAKKUR_POOL_DIRTY_EVENT));
}

export function notifyTadhakkurStatePatched(meaningId: string, updatedState: LearningState): void {
  if (typeof window === 'undefined' || !meaningId) return;
  window.dispatchEvent(
    new CustomEvent(TADHAKKUR_STATE_PATCHED_EVENT, {
      detail: { meaningId, updatedState },
    })
  );
}

export function isBrowserNotificationSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function getBrowserNotificationPermission(): NotificationPermission | 'unsupported' {
  if (!isBrowserNotificationSupported()) return 'unsupported';
  try {
    return window.Notification.permission;
  } catch {
    return 'unsupported';
  }
}

export interface PWANotificationDiagnostics {
  notificationSupported: boolean;
  serviceWorkerSupported: boolean;
  pushManagerSupported: boolean;
  hasServiceWorkerController: boolean;
  isStandalone: boolean;
  isIOS: boolean;
  permission: NotificationPermission | 'unsupported';
}

export function getPWANotificationDiagnostics(): PWANotificationDiagnostics {
  const serviceWorkerSupported =
    typeof navigator !== 'undefined' && 'serviceWorker' in navigator;
  return {
    notificationSupported: isBrowserNotificationSupported(),
    serviceWorkerSupported,
    pushManagerSupported: typeof window !== 'undefined' && 'PushManager' in window,
    hasServiceWorkerController: Boolean(
      serviceWorkerSupported && navigator.serviceWorker?.controller
    ),
    isStandalone: isRunningStandalonePWA(),
    isIOS: isIOSDeviceCheck(),
    permission: getBrowserNotificationPermission(),
  };
}

export async function requestBrowserNotificationPermission(): Promise<
  NotificationPermission | 'unsupported'
> {
  if (!isBrowserNotificationSupported()) return 'unsupported';
  try {
    const res = await window.Notification.requestPermission();
    return res;
  } catch {
    return getBrowserNotificationPermission();
  }
}

const LTR_ISOLATE_START = '\u2066';
const LTR_ISOLATE_END = '\u2069';

function isolateLtr(text: string): string {
  const clean = text.trim();
  if (!clean) return '';
  return `${LTR_ISOLATE_START}${clean}${LTR_ISOLATE_END}`;
}

function formatPluralWithArticle(rawPlural: string): string {
  const clean = rawPlural.trim();
  if (!clean) return '';
  return /^die\s+/i.test(clean) ? clean : `die ${clean}`;
}

export function formatTadhakkurPushTitle(candidate: TadhakkurWordCandidate): string {
  const { word } = candidate.item;
  const fullGerman = `${word.article ? `${word.article} ` : ''}${word.germanWord}`.trim();
  return isolateLtr(`${fullGerman} 🇩🇪`).slice(0, 120);
}

export function formatTadhakkurWordBody(candidate: TadhakkurWordCandidate): string {
  const { word } = candidate.item;
  const { meaning } = candidate;
  const pos = word.partOfSpeech.replace(/_/g, ' ').trim();
  const lines: string[] = [];

  if (meaning.arabicTranslation?.trim()) {
    lines.push(`المعنى: ${meaning.arabicTranslation.trim()}`);
  }

  const classificationParts = [pos, candidate.reason].filter(Boolean);
  if (classificationParts.length > 0) {
    lines.push(`التصنيف: ${classificationParts.join(' • ')}`);
  }

  if (word.plural?.trim()) {
    lines.push(`الجمع: ${isolateLtr(formatPluralWithArticle(word.plural))}`);
  }

  if (meaning.germanSentence?.trim()) {
    lines.push('مثال:');
    lines.push(isolateLtr(meaning.germanSentence));
  }

  if (meaning.arabicSentenceTranslation?.trim()) {
    lines.push(`الترجمة: ${meaning.arabicSentenceTranslation.trim()}`);
  }

  return lines.join('\n');
}

export function buildReminderPushCards(
  candidates: TadhakkurWordCandidate[],
  maxCards = 40
): ReminderPushCard[] {
  const cards: ReminderPushCard[] = [];
  for (const candidate of candidates) {
    const imagePath = candidate.meaning.imageUrl
      ? buildImageProxyUrl(candidate.meaning.imageUrl)
      : '';
    cards.push({
      wordId: candidate.item.word.id,
      meaningId: candidate.meaning.id,
      title: formatTadhakkurPushTitle(candidate),
      body: formatTadhakkurWordBody(candidate).slice(0, 620),
      imagePath,
    });
    if (cards.length >= maxCards) break;
  }
  return cards;
}

export async function syncTadhakkurCandidatesToPushServer(params: {
  userId: string;
  scope: TadhakkurScopeMode;
  candidates: TadhakkurWordCandidate[];
  force?: boolean;
}): Promise<{ syncedCount: number; skipped?: boolean }> {
  const { userId, scope, candidates, force } = params;
  if (!userId) return { syncedCount: 0, skipped: true };

  const maxCards = scope === 'today' ? 500 : 40;
  const orderedCandidates =
    scope === 'today' ? buildBalancedTadhakkurOrder(candidates) : candidates;
  const cards = buildReminderPushCards(orderedCandidates, maxCards);
  const digest = `${scope}|${candidates
    .map((c) => `${c.meaning.id}:${c.reason}:${c.meaning.arabicTranslation.length}`)
    .join(',')}`;

  if (!force && typeof window !== 'undefined') {
    try {
      const prev = window.sessionStorage.getItem(`${PUSH_QUEUE_DIGEST_KEY_PREFIX}${userId}`);
      if (prev === digest) {
        return { syncedCount: cards.length, skipped: true };
      }
    } catch {
      // Ignore storage error
    }
  }

  const res = await syncReminderQueueApi({ scope, cards });
  if (typeof window !== 'undefined') {
    try {
      window.sessionStorage.setItem(`${PUSH_QUEUE_DIGEST_KEY_PREFIX}${userId}`, digest);
      window.dispatchEvent(
        new CustomEvent(TADHAKKUR_QUEUE_SYNCED_EVENT, {
          detail: {
            userId,
            syncedCount: res.syncedCount,
            scope: res.scope,
            updatedAt: res.updatedAt,
          },
        })
      );
    } catch {
      // Ignore storage error
    }
  }
  return { syncedCount: res.syncedCount };
}

async function getReadyServiceWorkerRegistration(waitMs = 3500): Promise<ServiceWorkerRegistration | null> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    return null;
  }
  try {
    const existing = await navigator.serviceWorker.getRegistration();
    if (existing?.active) {
      return existing;
    }
    const ready = await Promise.race([
      navigator.serviceWorker.ready,
      new Promise<ServiceWorkerRegistration | null>((resolve) =>
        window.setTimeout(() => resolve(existing?.active ? existing : null), waitMs)
      ),
    ]);
    return ready?.active ? ready : null;
  } catch {
    return null;
  }
}

export async function dispatchBrowserTadhakkurNotification(
  candidate: TadhakkurWordCandidate,
  onClick?: () => void,
  opts?: { soundEnabled?: boolean }
): Promise<boolean> {
  if (!isBrowserNotificationSupported()) return false;
  if (getBrowserNotificationPermission() !== 'granted') return false;

  const soundEnabled = opts?.soundEnabled !== false;
  const { word } = candidate.item;
  const title = formatTadhakkurPushTitle(candidate);
  const body = formatTadhakkurWordBody(candidate);
  const tag = `tadhakkur_${candidate.meaning.id}`;
  const resolvedImageUrl =
    candidate.meaning.imageUrl && typeof window !== 'undefined'
      ? new URL(buildImageProxyUrl(candidate.meaning.imageUrl), window.location.origin).toString()
      : '';

  // Mobile Android/iOS PWAs require ServiceWorkerRegistration.showNotification
  try {
    const swRegistration = await getReadyServiceWorkerRegistration(3500);
    if (swRegistration && typeof swRegistration.showNotification === 'function') {
      const swOptions: NotificationOptions & {
        image?: string;
        vibrate?: number[];
        renotify?: boolean;
        silent?: boolean;
      } = {
        body,
        icon: '/pwa-192x192.png',
        badge: '/pwa-192x192.png',
        ...(resolvedImageUrl ? { image: resolvedImageUrl } : {}),
        tag,
        dir: 'rtl',
        lang: 'ar',
        silent: !soundEnabled,
        renotify: soundEnabled,
        ...(soundEnabled ? { vibrate: [200, 100, 200] } : {}),
        data: {
          url: '/',
          wordId: word.id,
          meaningId: candidate.meaning.id,
        },
      };
      await swRegistration.showNotification(title, swOptions);
      return true;
    }
  } catch {
    // Fall through to window.Notification fallback
  }

  try {
    const notifOptions: NotificationOptions & { image?: string; silent?: boolean } = {
      body,
      icon: '/pwa-192x192.png',
      badge: '/pwa-192x192.png',
      ...(resolvedImageUrl ? { image: resolvedImageUrl } : {}),
      tag,
      dir: 'rtl',
      lang: 'ar',
      silent: !soundEnabled,
      requireInteraction: false,
    };
    const notif = new window.Notification(title, notifOptions);
    notif.onclick = () => {
      try {
        window.focus();
      } catch {
        // Ignore
      }
      notif.close();
      onClick?.();
    };
    return true;
  } catch {
    return false;
  }
}

export function playTadhakkurChime(): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => undefined);
    }
    const now = ctx.currentTime;

    const playTone = (freq: number, startOffset: number, duration: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(0.15, now + startOffset + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.02);
    };

    playTone(587.33, 0, 0.22); // D5
    playTone(880.0, 0.14, 0.28); // A5
    window.setTimeout(() => {
      void ctx.close().catch(() => undefined);
    }, 650);
  } catch {
    // Ignore autoplay / audio context restrictions
  }
}

export interface DetectedPushDeviceInfo {
  deviceId: string;
  platform: PushDevicePlatform;
  browser: string;
  defaultName: string;
  isStandalone: boolean;
  isIOS: boolean;
  pushSupported: boolean;
  warningArabic: string | null;
}

export function getOrCreatePushDeviceId(): string {
  if (typeof window === 'undefined') return 'sv_server_device';
  try {
    const existing = window.localStorage.getItem(PUSH_DEVICE_ID_STORAGE_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,80}$/.test(existing)) {
      return existing;
    }
  } catch {
    // Ignore storage read failure
  }

  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '')
      : `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
  const generated = `dev_${randomPart}`.slice(0, 64);

  try {
    window.localStorage.setItem(PUSH_DEVICE_ID_STORAGE_KEY, generated);
  } catch {
    // Ignore storage write failure
  }
  return generated;
}

export function detectCurrentDeviceInfo(): DetectedPushDeviceInfo {
  const deviceId = getOrCreatePushDeviceId();
  const isIOS = isIOSDeviceCheck();
  const isStandalone = isRunningStandalonePWA();
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const uaLower = ua.toLowerCase();

  let platform: PushDevicePlatform = 'other';
  if (isIOS) {
    platform = 'ios';
  } else if (/android/i.test(ua)) {
    platform = 'android';
  } else if (/macintosh|mac os x/i.test(ua)) {
    platform = 'mac';
  }

  let browser = 'Browser';
  if (/samsungbrowser/i.test(ua)) {
    browser = 'Samsung Internet';
  } else if (/edg\//i.test(ua)) {
    browser = 'Edge';
  } else if (/firefox|fxios/i.test(ua)) {
    browser = 'Firefox';
  } else if (/chrome|crios/i.test(ua)) {
    browser = 'Chrome';
  } else if (/safari/i.test(ua)) {
    browser = 'Safari';
  }

  let defaultName = 'جهاز متصفح';
  if (platform === 'ios') {
    defaultName = /ipad/i.test(ua) ? 'iPad' : 'iPhone';
  } else if (platform === 'android') {
    const isTablet = !/mobile/i.test(uaLower) || /tablet|sm-t|sm-x|tab/i.test(uaLower);
    const isSamsung = /samsung|sm-/i.test(uaLower);
    if (isTablet) {
      defaultName = 'Android Tablet';
    } else if (isSamsung) {
      defaultName = 'Samsung Android';
    } else {
      defaultName = 'Android Phone';
    }
  } else if (platform === 'mac') {
    defaultName = `Mac (${browser})`;
  }

  const hasSW = typeof navigator !== 'undefined' && 'serviceWorker' in navigator;
  const hasPush = typeof window !== 'undefined' && 'PushManager' in window;
  const hasNotif = isBrowserNotificationSupported();

  let warningArabic: string | null = null;
  if (isIOS && !isStandalone) {
    warningArabic =
      'على iPhone/iPad: يجب أولًا تثبيت التطبيق عبر Safari ← مشاركة ← «إضافة إلى الشاشة الرئيسية»، ثم فتحه من الأيقونة لتفعيل Web Push (iOS 16.4+).';
  } else if (!hasSW || !hasPush || !hasNotif) {
    warningArabic =
      'هذا المتصفح لا يدعم Web Push حاليًا. استخدم Chrome أو Samsung Internet على Android، أو Safari بعد التثبيت على iPhone وMac.';
  }

  return {
    deviceId,
    platform,
    browser,
    defaultName,
    isStandalone,
    isIOS,
    pushSupported: Boolean(hasSW && hasPush && hasNotif && (!isIOS || isStandalone)),
    warningArabic,
  };
}

export function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; i += 1) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

function uint8ArrayEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

export async function subscribeCurrentDeviceToWebPush(params: {
  vapidPublicKey: string;
  customDeviceName?: string;
}): Promise<{
  config: PushScheduleConfig;
  devices: PublicPushDeviceSummary[];
  maxDevices: number;
  registeredDevice: PublicPushDeviceSummary;
}> {
  const cleanKey = params.vapidPublicKey.trim();
  if (!cleanKey) {
    throw new Error('مفتاح VAPID_PUBLIC_KEY غير مضبوط على الخادم بعد.');
  }

  const deviceInfo = detectCurrentDeviceInfo();
  if (deviceInfo.isIOS && !deviceInfo.isStandalone) {
    throw new Error(
      deviceInfo.warningArabic ||
        'على iPhone يجب تثبيت التطبيق على الشاشة الرئيسية أولاً ثم فتحه لتسجيل الإشعارات.'
    );
  }

  if (!isBrowserNotificationSupported() || !('serviceWorker' in navigator) || !('PushManager' in window)) {
    throw new Error('هذا المتصفح لا يدعم إشعارات الخلفية Web Push.');
  }

  let permission = getBrowserNotificationPermission();
  if (permission === 'default') {
    permission = await requestBrowserNotificationPermission();
  }
  if (permission !== 'granted') {
    throw new Error('تم رفض إذن الإشعارات من المتصفح. يرجى السماح بالإشعارات في إعدادات المتصفح أو الجهاز ثم إعادة المحاولة.');
  }

  const registration = await getReadyServiceWorkerRegistration(4500);
  if (!registration || !registration.pushManager) {
    throw new Error('لم يكتمل تشغيل Service Worker بعد. أعد تحميل الصفحة وحاول مرة أخرى.');
  }

  const desiredServerKey = urlBase64ToUint8Array(cleanKey);
  let subscription = await registration.pushManager.getSubscription();

  // If browser has an old subscription with a different VAPID public key, replace it cleanly
  if (subscription && subscription.options?.applicationServerKey) {
    const currentKeyBytes = new Uint8Array(subscription.options.applicationServerKey);
    if (!uint8ArrayEqual(currentKeyBytes, desiredServerKey)) {
      try {
        await subscription.unsubscribe();
      } catch {
        // Ignore stale unsubscribe error
      }
      subscription = null;
    }
  }

  if (!subscription) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: desiredServerKey,
    });
  }

  const subJson = subscription.toJSON();
  const deviceName = params.customDeviceName?.trim() || deviceInfo.defaultName;

  return subscribePushDeviceApi({
    deviceId: deviceInfo.deviceId,
    deviceName,
    platform: deviceInfo.platform,
    browser: deviceInfo.browser,
    subscription: subJson,
  });
}
