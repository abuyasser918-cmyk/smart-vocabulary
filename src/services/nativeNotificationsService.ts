import { Capacitor, type PluginListenerHandle } from '@capacitor/core';
import {
  LocalNotifications,
  type ActionPerformed,
  type LocalNotificationSchema,
} from '@capacitor/local-notifications';
import type { TadhakkurWordCandidate } from './vocabRepository';

import type { TadhakkurScopeMode } from './tadhakkurService';

const CHANNEL_SOUND_ID = 'tadhakkur_reminders_v1';
const CHANNEL_SILENT_ID = 'tadhakkur_reminders_silent_v1';
const REMINDER_ID_BASE = 4100;
const REMINDER_ID_RANGE = 450; // Covers 4100..4549 safely below TEST_NOTIFICATION_ID (4999)
const TEST_NOTIFICATION_ID = 4999;
const MAX_SCHEDULED_REMINDERS = 48;
const MAX_TODAY_SCHEDULED_REMINDERS = 400; // Safe under Android's 500 pending alarm limit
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
  scope?: TadhakkurScopeMode;
  totalCandidates?: number;
  effectiveIntervalMinutes?: number;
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
      name: 'تذكّر الكلمات',
      description: 'تنبيهات مجدولة محلياً لمراجعة كلماتك (ضعيفة، صعبة، جيدة، أو كلمات اليوم).',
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

function getRemainingActiveMinutesTodayDubai(nowMs: number): number {
  const { hour, minute } = getDubaiHourMinute(new Date(nowMs));
  if (hour >= ACTIVE_START_HOUR && hour < ACTIVE_END_HOUR) {
    return Math.max(0, ACTIVE_END_HOUR * 60 - (hour * 60 + minute));
  }
  // Inside quiet hours (00:00-06:59): full upcoming active window (07:00-24:00 = 1020 min)
  return (ACTIVE_END_HOUR - ACTIVE_START_HOUR) * 60;
}

/**
 * Computes how many alarms and what spacing to use so that in 'today' mode
 * ALL of today's words get notified within active hours (07:00-23:59 Asia/Dubai),
 * regardless of count (up to Android's safe alarm limit).
 */
function resolveSchedulePlan(params: {
  nowMs: number;
  requestedIntervalMinutes: number;
  candidateCount: number;
  scope?: TadhakkurScopeMode;
}): { alarmCount: number; effectiveIntervalMinutes: number; allowSub2Min: boolean } {
  const baseInterval = Math.min(180, Math.max(2, Math.round(params.requestedIntervalMinutes) || 2));
  if (params.scope !== 'today' || params.candidateCount <= 0) {
    return {
      alarmCount: baseInterval <= 2 ? Math.max(MAX_SCHEDULED_REMINDERS, 96) : MAX_SCHEDULED_REMINDERS,
      effectiveIntervalMinutes: baseInterval,
      allowSub2Min: false,
    };
  }

  const fullDayActiveMin = (ACTIVE_END_HOUR - ACTIVE_START_HOUR) * 60; // 1020 min
  const remainingTodayMin = getRemainingActiveMinutesTodayDubai(params.nowMs);
  const windowForFit = remainingTodayMin >= 60 ? remainingTodayMin : fullDayActiveMin;

  // Check if all unique today words fit inside the active window at requested interval
  const requiredMinAtBase = params.candidateCount * baseInterval;
  let effectiveIntervalMinutes = baseInterval;
  let allowSub2Min = false;

  if (requiredMinAtBase > windowForFit) {
    // Auto-tighten spacing so every single word of today's list still gets reminded today
    const fitted = Math.floor(windowForFit / params.candidateCount);
    effectiveIntervalMinutes = Math.max(1, Math.min(baseInterval, fitted));
    allowSub2Min = effectiveIntervalMinutes < 2;
  }

  // Schedule enough notifications to cover ALL unique words (and a generous active-day rotation)
  const slotsInFullDay = Math.ceil(fullDayActiveMin / effectiveIntervalMinutes);
  const desiredCount = Math.max(
    MAX_SCHEDULED_REMINDERS,
    params.candidateCount,
    Math.min(slotsInFullDay, baseInterval <= 2 ? 180 : 120)
  );
  const alarmCount = Math.min(MAX_TODAY_SCHEDULED_REMINDERS, desiredCount);

  return { alarmCount, effectiveIntervalMinutes, allowSub2Min };
}

/**
 * Generates upcoming reminder timestamps respecting the Dubai 07:00-23:59 active window.
 */
function buildUpcomingScheduleDates(
  nowMs: number,
  intervalMinutes: number,
  count: number,
  allowSub2Min = false
): Date[] {
  const minInterval = allowSub2Min ? 1 : 2;
  const safeInterval = Math.min(180, Math.max(minInterval, Math.round(intervalMinutes) || 2));
  const stepMs = safeInterval * 60_000;
  const dates: Date[] = [];

  // Start one full interval ahead (minimum 1-2 minutes from now to avoid immediate double-fire)
  const minLeadMs = allowSub2Min ? 60_000 : 2 * 60_000;
  let cursorMs = nowMs + Math.max(minLeadMs, stepMs);
  // Align cleanly to the next minute boundary
  cursorMs = Math.ceil(cursorMs / 60_000) * 60_000;

  // Hard cap iterations so we never loop endlessly
  const maxSteps = count + 600;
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

const LTR_ISOLATE_START = '\u2066';
const LTR_ISOLATE_END = '\u2069';

function isolateLtr(text: string): string {
  const clean = text.trim();
  if (!clean) return '';
  return `${LTR_ISOLATE_START}${clean}${LTR_ISOLATE_END}`;
}

function formatPartOfSpeechLabel(raw: string): string {
  return raw.replace(/_/g, ' ').trim();
}

function formatPluralWithArticle(rawPlural: string): string {
  const clean = rawPlural.trim();
  if (!clean) return '';
  return /^die\s+/i.test(clean) ? clean : `die ${clean}`;
}

function buildCompactTitle(candidate: TadhakkurWordCandidate): string {
  const { word } = candidate.item;
  const fullGerman = `${word.article ? `${word.article} ` : ''}${word.germanWord}`.trim();
  return isolateLtr(`${fullGerman} 🇩🇪`).slice(0, 120);
}

function buildCompactBody(candidate: TadhakkurWordCandidate): string {
  const { word } = candidate.item;
  const translation = candidate.meaning.arabicTranslation.trim();
  const pos = formatPartOfSpeechLabel(word.partOfSpeech);
  const parts: string[] = [];
  if (translation) parts.push(translation);
  if (pos) parts.push(pos);
  return parts.join(' • ').slice(0, 160);
}

function buildLargeBody(candidate: TadhakkurWordCandidate): string {
  const { word } = candidate.item;
  const { meaning } = candidate;
  const pos = formatPartOfSpeechLabel(word.partOfSpeech);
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
      (n) => n.id >= REMINDER_ID_BASE && n.id < REMINDER_ID_BASE + REMINDER_ID_RANGE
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
      .filter((n) => n.id >= REMINDER_ID_BASE && n.id < REMINDER_ID_BASE + REMINDER_ID_RANGE)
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
  scope?: TadhakkurScopeMode;
  force?: boolean;
}): Promise<NativeReminderMeta | null> {
  if (!isNativeAndroidApp()) return null;

  const { userId, enabled, intervalMinutes, soundEnabled, candidates, scope, force } = params;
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
      scope,
      totalCandidates: candidates.length,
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
      scope,
      totalCandidates: candidates.length,
    };
    saveMeta(userId, meta);
    return meta;
  }

  // Hash ALL candidates (no truncation) so adding/removing any word triggers reschedule
  const candidateIdsDigest = candidates
    .map((c) => `${c.meaning.id}:${c.meaning.arabicTranslation.length}`)
    .join(',');
  const digest = `fmt4|${scope ?? 'active'}|${enabled}|${intervalMinutes}|${soundEnabled}|${candidates.length}|${candidateIdsDigest}`;

  if (!force) {
    try {
      const prevDigest = window.localStorage.getItem(`${DIGEST_KEY_PREFIX}${userId}`);
      const pendingCount = await getNativePendingReminderCount();
      const minExpectedPending =
        scope === 'today' ? Math.min(MAX_TODAY_SCHEDULED_REMINDERS, Math.max(12, candidates.length)) : 12;
      if (prevDigest === digest && pendingCount >= minExpectedPending) {
        return getNativeReminderMeta(userId);
      }
    } catch {
      // Proceed to reschedule
    }
  }

  await ensureAndroidChannelsCreated();
  await cancelAllNativeTadhakkurReminders();

  const nowMs = Date.now();
  const plan = resolveSchedulePlan({
    nowMs,
    requestedIntervalMinutes: intervalMinutes,
    candidateCount: candidates.length,
    scope,
  });

  const fireDates = buildUpcomingScheduleDates(
    nowMs,
    plan.effectiveIntervalMinutes,
    plan.alarmCount,
    plan.allowSub2Min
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

  // Schedule in safe batches of 50 so Android OEMs never reject large single-call batches
  const BATCH_SIZE = 50;
  let scheduledCount = 0;
  let hasScheduleWarning = false;
  let batchError: string | null = null;

  for (let i = 0; i < notifications.length; i += BATCH_SIZE) {
    const chunk = notifications.slice(i, i + BATCH_SIZE);
    try {
      const res = await LocalNotifications.schedule({ notifications: chunk });
      scheduledCount += chunk.length;
      if (res.warning) {
        hasScheduleWarning = true;
      }
    } catch (err) {
      batchError = err instanceof Error ? err.message : 'توقف النظام عند جدولة دفعة إضافية.';
      break;
    }
  }

  const nowIso = new Date().toISOString();
  const warningMsg = batchError && scheduledCount === 0
    ? `تعذر جدولة الإشعارات المحلية: ${batchError}`
    : batchError
    ? `تمت جدولة ${scheduledCount} من أصل ${notifications.length} تنبيه (حد النظام). عند فتح التطبيق لاحقاً ستُستكمل البقية تلقائياً.`
    : hasScheduleWarning
    ? 'تمت الجدولة بنجاح، ولأعلى دقة عند قفل الشاشة يرجى تفعيل «المنبّهات والتذكيرات الدقيقة» من إعدادات الهاتف.'
    : exactAlarmState === 'denied'
    ? 'يفضّل تفعيل إذن «المنبّهات الدقيقة» في إعدادات التطبيق لضمان وصول الإشعار بالثانية.'
    : scope === 'today' && candidates.length > MAX_TODAY_SCHEDULED_REMINDERS
    ? `قائمة اليوم تحتوي على ${candidates.length} كلمة، وتمت جدولة أول ${MAX_TODAY_SCHEDULED_REMINDERS} تنبيه في دفعة واحدة بسبب حد نظام Android للمنبّهات. عند فتح التطبيق لاحقاً ستُستكمل بقية الكلمات تلقائياً.`
    : null;

  const meta: NativeReminderMeta = {
    scheduledCount,
    lastScheduledAt: nowIso,
    nextFireAt: fireDates[0] ? fireDates[0].toISOString() : null,
    exactAlarmState,
    lastWarning: warningMsg,
    scope,
    totalCandidates: candidates.length,
    effectiveIntervalMinutes: plan.effectiveIntervalMinutes,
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
          ...(candidate ? {} : { summaryText: 'تجربة' }),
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
