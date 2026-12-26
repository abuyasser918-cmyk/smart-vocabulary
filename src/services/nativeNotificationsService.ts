import { Capacitor, type PluginListenerHandle } from '@capacitor/core';
import {
  LocalNotifications,
  type ActionPerformed,
  type LocalNotificationSchema,
} from '@capacitor/local-notifications';
import type { TadhakkurWordCandidate } from './vocabRepository';

const CHANNEL_SOUND_ID = 'tadhakkur_reminders_v1';
const CHANNEL_SILENT_ID = 'tadhakkur_reminders_silent_v1';
const REMINDER_ID_BASE = 4100;
const TEST_NOTIFICATION_ID = 4999;
const MAX_SCHEDULED_REMINDERS = 48;
const DUBAI_TIMEZONE = 'Asia/Dubai';
const ACTIVE_START_HOUR = 7; // 07:00 inclusive
const ACTIVE_END_HOUR = 24; // 24:00 exclusive (00:00-06:59 quiet window)

const DIGEST_KEY_PREFIX = 'sv_native_notif_digest_';
const META_KEY_PREFIX = 'sv_native_notif_meta_';

export type NativePermissionState = 'granted' | 'denied' | 'prompt' | 'unsupported';

export interface NativeReminderMeta {
  scheduledCount: number;
  lastScheduledAt: string | null;
  nextFireAt: string | null;
  exactAlarmState: NativePermissionState;
  lastWarning: string | null;
}

/**
 * Returns true ONLY when running inside the compiled native Android APK (Capacitor).
 * Always returns false in desktop/mobile browsers and installed PWAs.
 */
export function isNativeAndroidApp(): boolean {
  try {
    return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
  } catch {
    return false;
  }
}

export async function getNativeNotificationPermissionState(): Promise<NativePermissionState> {
  if (!isNativeAndroidApp()) return 'unsupported';
  try {
    const res = await LocalNotifications.checkPermissions();
    if (res.display === 'granted') return 'granted';
    if (res.display === 'denied') return 'denied';
    return 'prompt';
  } catch {
    return 'unsupported';
  }
}

export async function getNativeExactAlarmState(): Promise<NativePermissionState> {
  if (!isNativeAndroidApp()) return 'unsupported';
  try {
    const res = await LocalNotifications.checkExactNotificationSetting();
    if (res.exact_alarm === 'granted') return 'granted';
    if (res.exact_alarm === 'denied') return 'denied';
    return 'prompt';
  } catch {
    return 'unsupported';
  }
}

export async function requestNativeNotificationPermission(): Promise<NativePermissionState> {
  if (!isNativeAndroidApp()) return 'unsupported';
  try {
    const res = await LocalNotifications.requestPermissions();
    if (res.display === 'granted') {
      await ensureAndroidChannelsCreated();
      return 'granted';
    }
    if (res.display === 'denied') return 'denied';
    return 'prompt';
  } catch {
    return 'unsupported';
  }
}

export async function openNativeExactAlarmSettings(): Promise<NativePermissionState> {
  if (!isNativeAndroidApp()) return 'unsupported';
  try {
    const res = await LocalNotifications.changeExactNotificationSetting();
    if (res.exact_alarm === 'granted') return 'granted';
    if (res.exact_alarm === 'denied') return 'denied';
    return 'prompt';
  } catch {
    return 'unsupported';
  }
}

let channelsReady = false;

export async function ensureAndroidChannelsCreated(): Promise<void> {
  if (!isNativeAndroidApp() || channelsReady) return;
  try {
    await LocalNotifications.createChannel({
      id: CHANNEL_SOUND_ID,
      name: 'تذكّر الكلمات الضعيفة',
      description: 'تنبيهات مجدولة محلياً لمراجعة كلماتك الضعيفة والصعبة.',
      importance: 4, // HIGH - shows heads-up & wakes shade on locked screen
      visibility: 1, // PUBLIC - visible on lock screen
      vibration: true,
      lights: true,
      lightColor: '#2563EB',
    });
    await LocalNotifications.createChannel({
      id: CHANNEL_SILENT_ID,
      name: 'تذكّر الكلمات (صامت)',
      description: 'تنبيهات مجدولة محلياً بدون صوت أو اهتزاز.',
      importance: 2, // LOW - silent, no sound/vibration
      visibility: 1, // PUBLIC
      vibration: false,
      lights: false,
    });
    channelsReady = true;
  } catch {
    // Will retry on next call
  }
}

function getDubaiHourMinute(date: Date): { hour: number; minute: number } {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: DUBAI_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  const parts = formatter.formatToParts(date);
  let rawHour = 0;
  let minute = 0;
  for (const part of parts) {
    if (part.type === 'hour') rawHour = Number(part.value);
    if (part.type === 'minute') minute = Number(part.value);
  }
  return {
    hour: rawHour === 24 ? 0 : rawHour,
    minute,
  };
}

/**
 * Generates upcoming reminder timestamps respecting the Dubai 07:00-23:59 active window.
 */
function buildUpcomingScheduleDates(
  nowMs: number,
  intervalMinutes: number,
  count: number
): Date[] {
  const safeInterval = Math.min(180, Math.max(5, Math.round(intervalMinutes) || 10));
  const stepMs = safeInterval * 60_000;
  const dates: Date[] = [];

  // Start one full interval ahead (minimum 2 minutes from now to avoid immediate double-fire)
  let cursorMs = nowMs + Math.max(2 * 60_000, stepMs);
  // Align cleanly to the next minute boundary
  cursorMs = Math.ceil(cursorMs / 60_000) * 60_000;

  // Hard cap iterations so we never loop endlessly
  const maxSteps = count + 400;
  for (let i = 0; i < maxSteps && dates.length < count; i += 1) {
    const candidateDate = new Date(cursorMs);
    const { hour } = getDubaiHourMinute(candidateDate);
    if (hour >= ACTIVE_START_HOUR && hour < ACTIVE_END_HOUR) {
      dates.push(candidateDate);
      cursorMs += stepMs;
    } else {
      // Quiet hours (00:00-06:59 Asia/Dubai): advance in 15-min steps until 07:00
      cursorMs += 15 * 60_000;
    }
  }
  return dates;
}

function buildCompactTitle(candidate: TadhakkurWordCandidate): string {
  const { word } = candidate.item;
  const fullGerman = `${word.article ? `${word.article} ` : ''}${word.germanWord}`.trim();
  const translation = candidate.meaning.arabicTranslation.trim();
  const raw = translation
    ? `تذكّر: ${fullGerman} — ${translation}`
    : `تذكّر هذه الكلمة: ${fullGerman}`;
  return raw.slice(0, 120);
}

function buildCompactBody(candidate: TadhakkurWordCandidate): string {
  const { word } = candidate.item;
  const { meaning } = candidate;
  const parts: string[] = [];
  parts.push(`${candidate.reason} · ${word.partOfSpeech.replace('_', ' ')}`);
  if (meaning.germanSentence) {
    parts.push(meaning.germanSentence);
  }
  return parts.join(' — ').slice(0, 220);
}

function buildLargeBody(candidate: TadhakkurWordCandidate): string {
  const { word } = candidate.item;
  const { meaning } = candidate;
  const lines: string[] = [];
  lines.push(`المعنى: ${meaning.arabicTranslation}`);
  lines.push(`التصنيف: ${candidate.reason} · ${word.partOfSpeech.replace('_', ' ')}`);
  if (word.singular || word.plural) {
    const nounParts: string[] = [];
    if (word.singular) nounParts.push(`المفرد: ${word.singular}`);
    if (word.plural) nounParts.push(`الجمع: ${word.plural}`);
    lines.push(nounParts.join(' | '));
  }
  if (meaning.germanSentence) {
    lines.push(`مثال: ${meaning.germanSentence}`);
  }
  if (meaning.arabicSentenceTranslation) {
    lines.push(`الترجمة: ${meaning.arabicSentenceTranslation}`);
  }
  return lines.join('\n').slice(0, 600);
}

function saveMeta(userId: string, meta: NativeReminderMeta): void {
  if (typeof window === 'undefined' || !userId) return;
  try {
    window.localStorage.setItem(`${META_KEY_PREFIX}${userId}`, JSON.stringify(meta));
  } catch {
    // Ignore storage quota errors
  }
}

export function getNativeReminderMeta(userId: string): NativeReminderMeta | null {
  if (typeof window === 'undefined' || !userId) return null;
  try {
    const raw = window.localStorage.getItem(`${META_KEY_PREFIX}${userId}`);
    if (!raw) return null;
    return JSON.parse(raw) as NativeReminderMeta;
  } catch {
    return null;
  }
}

export async function getNativePendingReminderCount(): Promise<number> {
  if (!isNativeAndroidApp()) return 0;
  try {
    const pending = await LocalNotifications.getPending();
    return pending.notifications.filter(
      (n) => n.id >= REMINDER_ID_BASE && n.id < REMINDER_ID_BASE + MAX_SCHEDULED_REMINDERS
    ).length;
  } catch {
    return 0;
  }
}

export async function cancelAllNativeTadhakkurReminders(): Promise<void> {
  if (!isNativeAndroidApp()) return;
  try {
    const pending = await LocalNotifications.getPending();
    const toCancel = pending.notifications
      .filter((n) => n.id >= REMINDER_ID_BASE && n.id < REMINDER_ID_BASE + MAX_SCHEDULED_REMINDERS)
      .map((n) => ({ id: n.id }));
    if (toCancel.length > 0) {
      await LocalNotifications.cancel({ notifications: toCancel });
    }
  } catch {
    // Ignore cancel error
  }
}

/**
 * Schedules weak/hard word reminders directly inside Android's alarm manager.
 * Works completely offline and while the phone is locked or the app is closed.
 * No-ops safely on web browsers and PWAs.
 */
export async function syncNativeLocalReminders(params: {
  userId: string;
  enabled: boolean;
  intervalMinutes: number;
  soundEnabled: boolean;
  candidates: TadhakkurWordCandidate[];
  force?: boolean;
}): Promise<NativeReminderMeta | null> {
  if (!isNativeAndroidApp()) return null;

  const { userId, enabled, intervalMinutes, soundEnabled, candidates, force } = params;
  if (!userId) return null;

  const perm = await getNativeNotificationPermissionState();
  const exactAlarmState = await getNativeExactAlarmState();

  if (!enabled || candidates.length === 0) {
    await cancelAllNativeTadhakkurReminders();
    const cleared: NativeReminderMeta = {
      scheduledCount: 0,
      lastScheduledAt: new Date().toISOString(),
      nextFireAt: null,
      exactAlarmState,
      lastWarning: null,
    };
    saveMeta(userId, cleared);
    try {
      window.localStorage.removeItem(`${DIGEST_KEY_PREFIX}${userId}`);
    } catch {
      // Ignore
    }
    return cleared;
  }

  if (perm !== 'granted') {
    const meta: NativeReminderMeta = {
      scheduledCount: 0,
      lastScheduledAt: null,
      nextFireAt: null,
      exactAlarmState,
      lastWarning: 'يجب السماح بإذن الإشعارات داخل التطبيق أولاً.',
    };
    saveMeta(userId, meta);
    return meta;
  }

  const candidateIdsDigest = candidates
    .slice(0, 60)
    .map((c) => `${c.meaning.id}:${c.meaning.arabicTranslation.length}`)
    .join(',');
  const digest = `${enabled}|${intervalMinutes}|${soundEnabled}|${candidateIdsDigest}`;

  if (!force) {
    try {
      const prevDigest = window.localStorage.getItem(`${DIGEST_KEY_PREFIX}${userId}`);
      const pendingCount = await getNativePendingReminderCount();
      if (prevDigest === digest && pendingCount >= 12) {
        return getNativeReminderMeta(userId);
      }
    } catch {
      // Proceed to reschedule
    }
  }

  await ensureAndroidChannelsCreated();
  await cancelAllNativeTadhakkurReminders();

  const fireDates = buildUpcomingScheduleDates(
    Date.now(),
    intervalMinutes,
    MAX_SCHEDULED_REMINDERS
  );

  // Shuffle lightly so repeated app opens don't always show the exact same first word
  const pool = [...candidates];
  if (pool.length > 2) {
    const offset = Math.floor(Math.random() * pool.length);
    const rotated = pool.splice(offset);
    pool.unshift(...rotated);
  }

  const channelId = soundEnabled ? CHANNEL_SOUND_ID : CHANNEL_SILENT_ID;

  const notifications: LocalNotificationSchema[] = fireDates.map((fireDate, index) => {
    const candidate = pool[index % pool.length];
    return {
      id: REMINDER_ID_BASE + index,
      title: buildCompactTitle(candidate),
      body: buildCompactBody(candidate),
      largeBody: buildLargeBody(candidate),
      summaryText: 'تذكّر هذه الكلمة',
      channelId,
      autoCancel: true,
      iconColor: '#2563EB',
      schedule: {
        at: fireDate,
        allowWhileIdle: true,
      },
      extra: {
        wordId: candidate.item.word.id,
        meaningId: candidate.meaning.id,
        triggerTadhakkur: true,
      },
    };
  });

  const result = await LocalNotifications.schedule({ notifications });
  const nowIso = new Date().toISOString();
  const warningMsg = result.warning
    ? 'تمت الجدولة بنجاح، ولأعلى دقة عند قفل الشاشة يرجى تفعيل «المنبّهات والتذكيرات الدقيقة» من إعدادات الهاتف.'
    : exactAlarmState === 'denied'
    ? 'يفضّل تفعيل إذن «المنبّهات الدقيقة» في إعدادات التطبيق لضمان وصول الإشعار بالثانية.'
    : null;

  const meta: NativeReminderMeta = {
    scheduledCount: notifications.length,
    lastScheduledAt: nowIso,
    nextFireAt: fireDates[0] ? fireDates[0].toISOString() : null,
    exactAlarmState,
    lastWarning: warningMsg,
  };

  saveMeta(userId, meta);
  try {
    window.localStorage.setItem(`${DIGEST_KEY_PREFIX}${userId}`, digest);
  } catch {
    // Ignore
  }

  return meta;
}

/**
 * Schedules a single local notification ~3 seconds from now so the user
 * can lock the screen and verify offline native delivery immediately.
 */
export async function sendNativeTestNotification(
  candidate: TadhakkurWordCandidate | null,
  soundEnabled: boolean
): Promise<{ ok: boolean; error?: string }> {
  if (!isNativeAndroidApp()) {
    return { ok: false, error: 'هذه الميزة متاحة داخل تطبيق Android المثبّت فقط.' };
  }

  let perm = await getNativeNotificationPermissionState();
  if (perm !== 'granted') {
    perm = await requestNativeNotificationPermission();
  }
  if (perm !== 'granted') {
    return {
      ok: false,
      error: 'تم رفض إذن الإشعارات. اسمح بالإشعارات من إعدادات الهاتف ثم أعد المحاولة.',
    };
  }

  await ensureAndroidChannelsCreated();
  const fireAt = new Date(Date.now() + 3000);
  const channelId = soundEnabled ? CHANNEL_SOUND_ID : CHANNEL_SILENT_ID;

  try {
    await LocalNotifications.schedule({
      notifications: [
        {
          id: TEST_NOTIFICATION_ID,
          title: candidate
            ? buildCompactTitle(candidate)
            : 'تجربة «تذكّر»: الإشعارات المحلية تعمل!',
          body: candidate
            ? buildCompactBody(candidate)
            : 'وصل هذا الإشعار من ذاكرة هاتفك مباشرة بدون الحاجة لخادم أو إنترنت.',
          largeBody: candidate
            ? buildLargeBody(candidate)
            : 'مبروك! إشعارات Android المحلية مضبوطة وتعمل حتى عند قفل الشاشة وإغلاق التطبيق.',
          summaryText: 'اختبار محلي',
          channelId,
          autoCancel: true,
          iconColor: '#2563EB',
          schedule: {
            at: fireAt,
            allowWhileIdle: true,
          },
          extra: candidate
            ? {
                wordId: candidate.item.word.id,
                meaningId: candidate.meaning.id,
                triggerTadhakkur: true,
              }
            : { triggerTadhakkur: true },
        },
      ],
    });
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'تعذر جدولة الإشعار التجريبي.',
    };
  }
}

export function attachNativeNotificationTapListener(
  onTap: (payload: { meaningId?: string | null; triggerTadhakkur?: boolean }) => void
): () => void {
  if (!isNativeAndroidApp()) return () => undefined;

  let handle: PluginListenerHandle | null = null;
  let disposed = false;

  void LocalNotifications.addListener(
    'localNotificationActionPerformed',
    (action: ActionPerformed) => {
      const extra = (action.notification?.extra ?? {}) as {
        meaningId?: unknown;
        triggerTadhakkur?: unknown;
      };
      onTap({
        meaningId: typeof extra.meaningId === 'string' ? extra.meaningId : null,
        triggerTadhakkur: Boolean(extra.triggerTadhakkur),
      });
    }
  )
    .then((h) => {
      if (disposed) {
        void h.remove();
      } else {
        handle = h;
      }
    })
    .catch(() => undefined);

  return () => {
    disposed = true;
    if (handle) {
      void handle.remove();
      handle = null;
    }
  };
}
