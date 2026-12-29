import { BellRing, CheckCircle2, Loader2, RefreshCw, Send, ShieldAlert } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import {
  getNativeExactAlarmState,
  getNativeNotificationPermissionState,
  getNativePendingReminderCount,
  getNativeReminderMeta,
  isNativeAndroidApp,
  NATIVE_NOTIF_META_EVENT,
  openNativeExactAlarmSettings,
  requestNativeNotificationPermission,
  sendNativeTestNotification,
  syncNativeLocalReminders,
  type NativePermissionState,
  type NativeReminderMeta,
} from '../services/nativeNotificationsService';
import type { TadhakkurPrefs } from '../services/tadhakkurService';
import {
  fetchTodayWordsForReminder,
  fetchWeakAndHardWordsForReminder,
} from '../services/vocabRepository';

interface AndroidLocalNotificationsCardProps {
  userId: string;
  prefs: TadhakkurPrefs;
  dailySettings?: {
    newWordsPerDay: number;
    sessionMaxQuestions?: number;
  };
  onSwitchScopeToToday?: () => void;
}

/**
 * Renders strictly inside the compiled native Android APK (Capacitor).
 * Always returns null in web browsers and installed PWAs.
 */
export function AndroidLocalNotificationsCard({
  userId,
  prefs,
  dailySettings,
  onSwitchScopeToToday,
}: AndroidLocalNotificationsCardProps) {
  const isNative = isNativeAndroidApp();
  const [permission, setPermission] = useState<NativePermissionState>('prompt');
  const [exactAlarm, setExactAlarm] = useState<NativePermissionState>('prompt');
  const [pendingCount, setPendingCount] = useState<number>(0);
  const [meta, setMeta] = useState<NativeReminderMeta | null>(null);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  const refreshStatus = useCallback(async () => {
    if (!isNative || !userId) return;
    const [permState, exactState, pending] = await Promise.all([
      getNativeNotificationPermissionState(),
      getNativeExactAlarmState(),
      getNativePendingReminderCount(),
    ]);
    setPermission(permState);
    setExactAlarm(exactState);
    setPendingCount(pending);
    setMeta(getNativeReminderMeta(userId));
  }, [isNative, userId]);

  useEffect(() => {
    if (!isNative) return;
    void refreshStatus();
  }, [isNative, refreshStatus, prefs.enabled, prefs.intervalMinutes, prefs.soundEnabled, prefs.scope]);

  useEffect(() => {
    if (!isNative) return undefined;
    const onMetaUpdated = (ev: Event) => {
      const detail = (ev as CustomEvent<{ userId?: string }>).detail;
      if (detail?.userId && detail.userId !== userId) return;
      void refreshStatus();
    };
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        void refreshStatus();
      }
    };
    window.addEventListener(NATIVE_NOTIF_META_EVENT, onMetaUpdated);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener(NATIVE_NOTIF_META_EVENT, onMetaUpdated);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [isNative, refreshStatus, userId]);

  if (!isNative) return null;

  const handleRequestPermission = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      const next = await requestNativeNotificationPermission();
      setPermission(next);
      if (next === 'granted') {
        setFeedback({ type: 'success', message: 'تم تفعيل إذن الإشعارات المحلية على Android.' });
      } else {
        setFeedback({
          type: 'error',
          message: 'تم رفض الإذن. يمكنك تفعيله يدوياً من إعدادات الهاتف ← التطبيقات ← المفردات الذكية ← الإشعارات.',
        });
      }
      await refreshStatus();
    } finally {
      setBusy(false);
    }
  };

  const handleExactAlarm = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      const next = await openNativeExactAlarmSettings();
      setExactAlarm(next);
      await refreshStatus();
    } finally {
      setBusy(false);
    }
  };

  const handleRescheduleNow = async () => {
    if (!userId) return;
    setBusy(true);
    setFeedback(null);
    try {
      if (permission !== 'granted') {
        const perm = await requestNativeNotificationPermission();
        setPermission(perm);
        if (perm !== 'granted') {
          setFeedback({
            type: 'error',
            message: 'يرجى السماح بإذن الإشعارات أولاً قبل الجدولة.',
          });
          return;
        }
      }
      const pool =
        prefs.scope === 'today'
          ? await fetchTodayWordsForReminder({
              userId,
              newWordsPerDay: dailySettings?.newWordsPerDay ?? 20,
              sessionMaxQuestions: dailySettings?.sessionMaxQuestions,
              maxItems: 5000,
            })
          : await fetchWeakAndHardWordsForReminder({
              userId,
              scopeMode: prefs.scope,
              maxItems: 100,
              forceRefresh: true,
            });
      const updated = await syncNativeLocalReminders({
        userId,
        enabled: prefs.enabled,
        intervalMinutes: prefs.intervalMinutes,
        soundEnabled: prefs.soundEnabled,
        candidates: pool.candidates,
        scope: prefs.scope,
        force: true,
      });
      await refreshStatus();
      if (!prefs.enabled) {
        setFeedback({ type: 'success', message: 'تم إلغاء المنبّهات المحلية لأن «تذكّر» متوقف مؤقتاً.' });
      } else if (pool.candidates.length === 0) {
        setFeedback({
          type: 'error',
          message:
            prefs.scope === 'today'
              ? 'لا توجد كلمات في قائمة اليوم حالياً لجدولتها.'
              : 'لا توجد كلمات ضعيفة أو صعبة حالياً لجدولتها.',
        });
      } else {
        const spacingNote =
          prefs.scope === 'today' && updated?.effectiveIntervalMinutes
            ? ` (كل ${updated.effectiveIntervalMinutes} د لإشعار جميع كلمات اليوم البالغ عددها ${pool.candidates.length} كلمة)`
            : '';
        setFeedback({
          type: 'success',
          message: `تمت جدولة ${updated?.scheduledCount ?? 0} تذكير محلي داخل هاتفك بنجاح${spacingNote}.`,
        });
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'تعذر جدولة الإشعارات المحلية.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleTestLocal = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      let sample = null;
      if (userId) {
        const pool =
          prefs.scope === 'today'
            ? await fetchTodayWordsForReminder({
                userId,
                newWordsPerDay: dailySettings?.newWordsPerDay ?? 20,
                sessionMaxQuestions: dailySettings?.sessionMaxQuestions,
                maxItems: 100,
              }).catch(() => null)
            : await fetchWeakAndHardWordsForReminder({
                userId,
                scopeMode: prefs.scope,
                maxItems: 10,
              }).catch(() => null);
        if (pool && pool.candidates.length > 0) {
          sample = pool.candidates[Math.floor(Math.random() * pool.candidates.length)];
        }
      }
      const res = await sendNativeTestNotification(sample, prefs.soundEnabled);
      if (res.ok) {
        setFeedback({
          type: 'success',
          message: 'تمت جدولة الإشعار التجريبي الآن — اقفل شاشة هاتفك وسيصلك خلال 3 ثوانٍ!',
        });
      } else {
        setFeedback({ type: 'error', message: res.error || 'تعذر إرسال الإشعار التجريبي.' });
      }
      await refreshStatus();
    } finally {
      setBusy(false);
    }
  };

  const nextFireLabel = meta?.nextFireAt
    ? new Date(meta.nextFireAt).toLocaleString('ar-AE', {
        timeZone: 'Asia/Dubai',
        hour: '2-digit',
        minute: '2-digit',
        day: '2-digit',
        month: '2-digit',
      })
    : null;

  return (
    <div className="p-4 rounded-xl border border-[#2563EB]/30 bg-[#EFF6FF]/60 dark:bg-blue-950/25 dark:border-blue-900 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-0.5">
          <div className="inline-flex items-center gap-1.5 text-sm font-bold text-[#111827] dark:text-slate-100">
            <BellRing className="w-4 h-4 text-[#2563EB] dark:text-blue-400 shrink-0" />
            <span>إشعارات Android المحلية (تعمل بدون إنترنت وخادم)</span>
          </div>
          <p className="text-[11px] text-[#64748B] dark:text-slate-300 leading-relaxed">
            {prefs.scope === 'today'
              ? 'تُجدول جميع كلمات اليوم مهما كان عددها أو مستواها (ضعيفة، صعبة، جيدة، أو جديدة) كمنبّهات مباشرة داخل هاتفك لتصلك طوال اليوم حتى مع قفل الشاشة، باستثناء وقت الحظر (12:00 منتصف الليل – 07:00 صباحاً بتوقيت الإمارات).'
              : 'تُحفظ كلماتك الضعيفة والصعبة كمنبّهات مباشرة داخل هاتفك لتصل في وقتها حتى مع قفل الشاشة وإغلاق التطبيق (07:00 صباحاً – 12:00 منتصف الليل بتوقيت الإمارات).'}
          </p>
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={() => void refreshStatus()}
          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#64748B] dark:text-slate-300 bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-700 rounded-lg"
        >
          <RefreshCw className={`w-3 h-3 ${busy ? 'animate-spin' : ''}`} />
          <span>تحديث</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
        <span className="inline-flex items-center gap-1">
          {permission === 'granted' ? (
            <CheckCircle2 className="w-3.5 h-3.5 text-[#059669]" />
          ) : (
            <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
          )}
          <span className="text-[#111827] dark:text-slate-200 font-semibold">
            إذن الإشعارات: {permission === 'granted' ? 'مفعّل' : permission === 'denied' ? 'مرفوض' : 'بحاجة لتفعيل'}
          </span>
        </span>

        <span className="text-[#64748B] dark:text-slate-300">
          المنبّهات القادمة: <strong className="font-mono-num text-[#111827] dark:text-slate-100">{pendingCount}</strong>
        </span>

        <span className="text-[#64748B] dark:text-slate-300">
          التكرار الفعلي:{' '}
          <strong className="font-mono-num text-[#111827] dark:text-slate-100">
            كل {meta?.effectiveIntervalMinutes ?? prefs.intervalMinutes} د
          </strong>
        </span>

        {meta?.scope ? (
          <span className="text-[#64748B] dark:text-slate-300">
            النطاق المجدول:{' '}
            <strong className="text-[#111827] dark:text-slate-100">
              {meta.scope === 'today'
                ? 'كلمات اليوم (الكل)'
                : meta.scope === 'all'
                ? 'جميع الأقسام'
                : 'الأقسام قيد المذاكرة'}
            </strong>
            {typeof meta.totalCandidates === 'number' ? (
              <>
                {' '}
                (<span className="font-mono-num">{meta.totalCandidates}</span> كلمة)
              </>
            ) : null}
          </span>
        ) : null}

        {nextFireLabel ? (
          <span className="text-[#64748B] dark:text-slate-300">
            الإشعار القادم: <strong className="font-mono-num text-[#2563EB] dark:text-blue-400">{nextFireLabel}</strong>
          </span>
        ) : null}
      </div>

      {meta?.breakdown && meta.breakdown.total > 0 ? (
        <div className="text-[11px] text-[#475569] dark:text-slate-300 bg-white/70 dark:bg-slate-900/60 border border-[#E2E8F0] dark:border-slate-800 rounded-lg px-2.5 py-1.5 flex flex-wrap items-center gap-x-3 gap-y-0.5">
          <span>
            توزيع الكلمات المجدولة (مخلوطة بالتناوب):
          </span>
          <span className="font-semibold text-[#E11D48] dark:text-rose-400">
            ضعيفة/صعبة: <span className="font-mono-num">{meta.breakdown.weakOrHard}</span>
          </span>
          <span className="font-semibold text-[#059669] dark:text-emerald-400">
            مراجعة/جيدة: <span className="font-mono-num">{meta.breakdown.reviewed}</span>
          </span>
          <span className="font-semibold text-[#2563EB] dark:text-blue-400">
            جديدة: <span className="font-mono-num">{meta.breakdown.newWords}</span>
          </span>
        </div>
      ) : null}

      {prefs.scope !== 'today' && onSwitchScopeToToday ? (
        <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 flex flex-wrap items-center justify-between gap-2 text-[11px] text-amber-900 dark:text-amber-200">
          <span>النطاق الحالي يرسل الكلمات الضعيفة والصعبة فقط وليس جميع كلمات اليوم.</span>
          <button
            type="button"
            disabled={busy}
            onClick={() => onSwitchScopeToToday()}
            className="px-2.5 py-1 font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded-md whitespace-nowrap"
          >
            التبديل إلى كلمات اليوم (الكل)
          </button>
        </div>
      ) : null}

      {meta?.lastWarning ? (
        <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-[11px] text-amber-800 dark:text-amber-300 leading-relaxed">
          {meta.lastWarning}
        </div>
      ) : null}

      {feedback ? (
        <div
          className={`p-2.5 rounded-lg border text-xs leading-relaxed ${
            feedback.type === 'success'
              ? 'bg-[#ECFDF5] dark:bg-emerald-950/40 border-[#A7F3D0] dark:border-emerald-800 text-[#059669] dark:text-emerald-300'
              : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300'
          }`}
        >
          {feedback.message}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        {permission !== 'granted' ? (
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleRequestPermission()}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 disabled:opacity-50 rounded-lg"
          >
            {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <BellRing className="w-3.5 h-3.5" />}
            <span>السماح بالإشعارات</span>
          </button>
        ) : null}

        {exactAlarm !== 'granted' && exactAlarm !== 'unsupported' ? (
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleExactAlarm()}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-amber-900 dark:text-amber-200 bg-amber-100 dark:bg-amber-900/50 border border-amber-300 dark:border-amber-800 disabled:opacity-50 rounded-lg"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>تفعيل المنبّهات الدقيقة</span>
          </button>
        ) : null}

        <button
          type="button"
          disabled={busy}
          onClick={() => void handleRescheduleNow()}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#059669] hover:bg-emerald-700 disabled:opacity-50 rounded-lg"
        >
          {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
          <span>تحديث وجدولة الآن</span>
        </button>

        <button
          type="button"
          disabled={busy}
          onClick={() => void handleTestLocal()}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#111827] dark:text-slate-100 bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-700 hover:border-[#2563EB] disabled:opacity-50 rounded-lg"
        >
          <Send className="w-3.5 h-3.5" />
          <span>اختبار إشعار محلي الآن</span>
        </button>
      </div>

      <p className="text-[11px] text-[#64748B] dark:text-slate-400 leading-relaxed">
        مهم لهواتف Samsung / Xiaomi: من إعدادات الهاتف ← التطبيقات ← المفردات الذكية ← البطارية ← اختر <strong>«غير مقيد / Unrestricted»</strong> حتى لا يؤخّر النظام المنبّهات أثناء قفل الشاشة.
      </p>
    </div>
  );
}
