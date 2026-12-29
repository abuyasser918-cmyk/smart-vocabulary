import {
  BellRing,
  BookOpen,
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  Database,
  FolderOpen,
  GraduationCap,
  Layers,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ensureTadhakkurTickInitialized,
  getBrowserNotificationPermission,
  getNextTadhakkurTickMs,
  getTadhakkurPrefs,
  requestBrowserNotificationPermission,
  saveTadhakkurPrefs,
  TADHAKKUR_POOL_DIRTY_EVENT,
  TADHAKKUR_PREFS_EVENT,
  triggerTadhakkurNow,
  type TadhakkurPrefs,
} from '../services/tadhakkurService';
import { updatePushScheduleConfigApi } from '../services/apiClient';
import {
  getNativeReminderMeta,
  isNativeAndroidApp,
  NATIVE_NOTIF_META_EVENT,
} from '../services/nativeNotificationsService';
import { getLocalDayKey } from '../services/fsrsService';
import { formatDbErrorForUser } from '../supabase/client';
import { DashboardMetricsGrid } from '../components/DashboardMetricsGrid';
import { ArticleBadge } from '../components/ArticleBadge';
import { PronounceButton } from '../components/PronounceButton';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { StoryGeneratorModal, type StoryWordScope } from '../components/StoryGeneratorModal';
import { StudyQuizModal, type QuizScopeOption } from '../components/StudyQuizModal';
import {
  fetchGlobalDailySessionPlan,
  fetchHomeDashboardBundle,
  fetchWordsForGlobalReview,
  getEmptyGlobalStats,
  type ActiveStudySummary,
  type DailySessionPlanMeta,
  type TodayDueOverview,
} from '../services/vocabRepository';
import type { AppSettings, GlobalStats, WordWithDetails } from '../types/vocab';

interface HomeDashboardPageProps {
  userId: string;
  settings: AppSettings;
  isActive?: boolean;
  refreshVersion?: number;
  onDataMutated?: (kind: 'reviews') => void;
  onNavigate: (tab: 'topics' | 'my_words' | 'grammar' | 'settings') => void;
  onOpenMigration?: () => void;
}

const EMPTY_DUE_OVERVIEW: TodayDueOverview = {
  totalDueMeanings: 0,
  scheduledDueMeanings: 0,
  newDueMeanings: 0,
  totalDueWords: 0,
  scheduledDueWords: 0,
  sourceSummary: [],
  items: [],
};

export function HomeDashboardPage({
  userId,
  settings,
  isActive = true,
  refreshVersion = 0,
  onDataMutated,
  onNavigate,
  onOpenMigration,
}: HomeDashboardPageProps) {
  const [stats, setStats] = useState<GlobalStats>(() => getEmptyGlobalStats(userId));
  const [dailyPlanMeta, setDailyPlanMeta] = useState<DailySessionPlanMeta | null>(null);
  const [overviews, setOverviews] = useState<{
    daily: TodayDueOverview;
    scheduled_only: TodayDueOverview;
  }>({
    daily: EMPTY_DUE_OVERVIEW,
    scheduled_only: EMPTY_DUE_OVERVIEW,
  });
  const [activeStudySummary, setActiveStudySummary] = useState<ActiveStudySummary | null>(null);
  const [previewMode, setPreviewMode] = useState<'daily' | 'scheduled_only'>('daily');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quizOpen, setQuizOpen] = useState(false);
  const [quizScope, setQuizScope] = useState<QuizScopeOption>('daily');
  const [storyOpen, setStoryOpen] = useState(false);
  const [storyInitialScope, setStoryInitialScope] = useState<StoryWordScope>('due');
  const [tadhakkurPrefs, setTadhakkurPrefs] = useState<TadhakkurPrefs>(() =>
    getTadhakkurPrefs(userId)
  );
  const [minutesUntilNextTadhakkur, setMinutesUntilNextTadhakkur] = useState<number>(() => {
    const p = getTadhakkurPrefs(userId);
    if (isNativeAndroidApp()) {
      const meta = getNativeReminderMeta(userId);
      const nextFireMs = meta?.nextFireAt ? Date.parse(meta.nextFireAt) : 0;
      if (Number.isFinite(nextFireMs) && nextFireMs > Date.now()) {
        return Math.max(1, Math.ceil((nextFireMs - Date.now()) / 60_000));
      }
    }
    const nextMs = getNextTadhakkurTickMs(userId);
    if (nextMs > 0) {
      return Math.min(p.intervalMinutes, Math.max(1, Math.ceil((nextMs - Date.now()) / 60_000)));
    }
    return p.intervalMinutes;
  });

  const dashboardCacheRef = useRef<{
    quotaState: { newMeaningIds: Set<string>; reviewedMeaningIds: Set<string> };
    meta: DailySessionPlanMeta;
  } | null>(null);

  const newWordsPerDay = settings.fsrsConfig?.newWordsPerDay ?? 20;
  const sessionMaxQuestions = settings.fsrsConfig?.sessionMaxQuestions ?? 20;
  const settingsKey = `${userId}:${newWordsPerDay}:${sessionMaxQuestions}`;

  const hasMountedLoadRef = useRef(false);
  const lastLoadedRefreshVersionRef = useRef(refreshVersion);
  const lastLoadedSettingsKeyRef = useRef(settingsKey);
  const dirtyRef = useRef(false);

  useEffect(() => {
    const refreshTadhakkurInfo = () => {
      const nextPrefs = getTadhakkurPrefs(userId);
      setTadhakkurPrefs(nextPrefs);
      if (nextPrefs.enabled) {
        if (isNativeAndroidApp()) {
          const meta = getNativeReminderMeta(userId);
          const nextFireMs = meta?.nextFireAt ? Date.parse(meta.nextFireAt) : 0;
          if (Number.isFinite(nextFireMs) && nextFireMs > Date.now()) {
            setMinutesUntilNextTadhakkur(Math.max(1, Math.ceil((nextFireMs - Date.now()) / 60_000)));
            return;
          }
        }
        const nextMs = ensureTadhakkurTickInitialized(userId, nextPrefs.intervalMinutes);
        setMinutesUntilNextTadhakkur(
          Math.min(nextPrefs.intervalMinutes, Math.max(1, Math.ceil((nextMs - Date.now()) / 60_000)))
        );
      }
    };
    const onPoolDirty = () => {
      dashboardCacheRef.current = null;
    };
    window.addEventListener(TADHAKKUR_PREFS_EVENT, refreshTadhakkurInfo);
    window.addEventListener(TADHAKKUR_POOL_DIRTY_EVENT, onPoolDirty);
    window.addEventListener(NATIVE_NOTIF_META_EVENT, refreshTadhakkurInfo);
    if (isActive) {
      refreshTadhakkurInfo();
    }
    const timer = isActive ? window.setInterval(refreshTadhakkurInfo, 15_000) : null;
    return () => {
      if (timer !== null) window.clearInterval(timer);
      window.removeEventListener(TADHAKKUR_PREFS_EVENT, refreshTadhakkurInfo);
      window.removeEventListener(TADHAKKUR_POOL_DIRTY_EVENT, onPoolDirty);
      window.removeEventListener(NATIVE_NOTIF_META_EVENT, refreshTadhakkurInfo);
    };
  }, [userId, isActive]);

  const loadDashboard = useCallback(async (opts?: { forceRefresh?: boolean }) => {
    dirtyRef.current = false;
    lastLoadedRefreshVersionRef.current = refreshVersion;
    lastLoadedSettingsKeyRef.current = settingsKey;
    setLoading(true);
    setError(null);
    try {
      const bundle = await fetchHomeDashboardBundle({
        userId,
        newWordsPerDay,
        sessionMaxQuestions,
        previewLimit: 15,
        forceRefresh: opts?.forceRefresh,
      });
      dashboardCacheRef.current = {
        quotaState: bundle.quotaState,
        meta: bundle.meta,
      };
      setStats(bundle.stats);
      setActiveStudySummary(bundle.activeStudySummary);
      setDailyPlanMeta(bundle.meta);
      setOverviews({
        daily: bundle.dailyOverview,
        scheduled_only: bundle.scheduledOverview,
      });
    } catch (err) {
      dirtyRef.current = true;
      setError(formatDbErrorForUser(err, 'تعذر تحميل الإحصائيات العامة.'));
    } finally {
      setLoading(false);
    }
  }, [userId, newWordsPerDay, sessionMaxQuestions, refreshVersion, settingsKey]);

  useEffect(() => {
    const settingsChanged = settingsKey !== lastLoadedSettingsKeyRef.current;
    const versionChanged = refreshVersion !== lastLoadedRefreshVersionRef.current;
    if (settingsChanged || versionChanged) {
      dirtyRef.current = true;
    }
    if (!isActive) return;

    if (!hasMountedLoadRef.current || dirtyRef.current) {
      hasMountedLoadRef.current = true;
      void loadDashboard();
    }
  }, [isActive, refreshVersion, settingsKey, loadDashboard]);

  const handleTogglePreviewMode = (nextMode: 'daily' | 'scheduled_only') => {
    if (nextMode === previewMode) return;
    setPreviewMode(nextMode);
  };

  const handleLoadQuizItems = useCallback(
    async (scope: QuizScopeOption): Promise<WordWithDetails[]> => {
      const cached = dashboardCacheRef.current;
      if (scope === 'daily' || scope === 'due' || scope === 'new' || scope === 'all') {
        const plan = await fetchGlobalDailySessionPlan({
          userId,
          newWordsPerDay,
          sessionMaxQuestions,
          previewLimit: 0,
          hydrateScope: scope === 'new' ? 'daily' : scope,
          withConjugations: true,
          preloadedQuotaState: cached?.quotaState,
        });
        setDailyPlanMeta(plan.meta);
        if (scope === 'daily') return plan.dailyItems;
        if (scope === 'due') return plan.scheduledOnlyItems;
        if (scope === 'new') {
          const todayKey = getLocalDayKey();
          return plan.dailyItems.filter((item) => {
            const m = item.meanings[0];
            if (!m) return false;
            const ls = item.learningStates[m.id];
            return (
              !ls ||
              ls.reviewCount <= 0 ||
              ls.firstLearnedDay === todayKey ||
              Boolean(cached?.quotaState?.newMeaningIds.has(m.id))
            );
          });
        }
        return plan.allRespectingQuotaItems;
      }

      if (cached) {
        const items = await fetchWordsForGlobalReview({
          userId,
          filter: scope === 'weak' ? 'weak' : 'favorite',
          maxItems: 80,
        });
        setDailyPlanMeta(cached.meta);
        return items;
      }

      const [planMetaRes, items] = await Promise.all([
        fetchGlobalDailySessionPlan({
          userId,
          newWordsPerDay,
          sessionMaxQuestions,
          previewLimit: 0,
          hydrateScope: 'none',
        }),
        fetchWordsForGlobalReview({
          userId,
          filter: scope === 'weak' ? 'weak' : 'favorite',
          maxItems: 80,
        }),
      ]);
      setDailyPlanMeta(planMetaRes.meta);
      return items;
    },
    [userId, newWordsPerDay, sessionMaxQuestions]
  );

  const dueOverview = overviews[previewMode];

  const scheduledDueCount = dailyPlanMeta?.scheduledDueTotal ?? dueOverview.scheduledDueMeanings;
  const totalDailyCount = dailyPlanMeta?.totalDailyQueueCount ?? dueOverview.totalDueMeanings;
  const activePreviewCount = previewMode === 'scheduled_only' ? scheduledDueCount : totalDailyCount;

  const startQuiz = (scope: QuizScopeOption) => {
    setQuizScope(scope);
    setQuizOpen(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <h1 className="text-xl font-extrabold text-[#111827] dark:text-slate-100">
            الرئيسية
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400">
            إحصائيات وخطة مراجعة مخصصة للمجلدات والموضوعات المفعّلة بعلامة «قيد المذاكرة» فقط دون تكرار الكلمات المشتركة.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {stats.weakWords > 0 ? (
            <button
              type="button"
              onClick={() => startQuiz('weak')}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#E11D48] dark:text-rose-200 bg-[#FFE4E6]/60 dark:bg-rose-950/40 border border-[#FECDD3] dark:border-rose-800 hover:border-[#E11D48] rounded-lg transition-colors whitespace-nowrap"
            >
              <span>تدريب الضعيفة ({stats.weakWords})</span>
            </button>
          ) : null}
          <button
            type="button"
            disabled={stats.totalWords === 0}
            onClick={() => {
              setStoryInitialScope(totalDailyCount > 0 ? 'due' : 'all');
              setStoryOpen(true);
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#059669] dark:text-emerald-200 bg-[#ECFDF5] dark:bg-emerald-950/40 border border-[#A7F3D0] dark:border-emerald-800 hover:border-[#059669] disabled:opacity-45 rounded-lg transition-colors whitespace-nowrap"
          >
            <BookOpen className="w-4 h-4" />
            <span>قصة من كلماتك</span>
          </button>
          <button
            type="button"
            disabled={stats.totalWords === 0}
            onClick={() => startQuiz('daily')}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 disabled:opacity-45 rounded-lg transition-colors whitespace-nowrap"
          >
            <GraduationCap className="w-4 h-4" />
            <span>
              {totalDailyCount > 0 ? `بدء جلسة اليوم (${totalDailyCount})` : 'اختبار ومراجعة'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => void loadDashboard({ forceRefresh: true })}
            disabled={loading}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 hover:border-[#2563EB] rounded-lg text-[#64748B] dark:text-slate-200 hover:text-[#111827] transition-colors whitespace-nowrap"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>تحديث</span>
          </button>
          <PWAInstallButton />
        </div>
      </div>

      {error ? (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-sm text-rose-800 dark:text-rose-300">
          {error}
        </div>
      ) : null}

      {!loading &&
      !error &&
      onOpenMigration &&
      stats.totalWords === 0 &&
      activeStudySummary &&
      activeStudySummary.totalFoldersCount + activeStudySummary.totalTopicsCount === 0 ? (
        <div className="p-5 rounded-xl bg-blue-50/80 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Database className="w-5 h-5 text-[#2563EB] dark:text-blue-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                قاعدة بيانات Supabase جاهزة لنقل بياناتك من Firebase
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                انقل جميع المجلدات والموضوعات والكلمات وحالات FSRS وسجلات المراجعة والإعدادات من قاعدة Firebase القديمة بضغطة واحدة دون تعديل قاعدة Firebase الأصلية.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenMigration}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-[#2563EB] hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap"
          >
            <Database className="w-4 h-4" />
            <span>نقل البيانات من Firebase</span>
          </button>
        </div>
      ) : null}

      <DashboardMetricsGrid
        loading={loading}
        subtitle="تشمل الأقسام قيد المذاكرة فقط"
        metrics={{
          totalWords: stats.totalWords,
          learnedWords: stats.learnedWords,
          strongWords: stats.strongWords,
          weakWords: stats.weakWords,
          unlearnedWords: stats.unlearnedWords,
          learningWords: stats.learningWords,
          dueWords: scheduledDueCount,
        }}
      />

      {/* Active Study Scope Indicator */}
      {activeStudySummary && (activeStudySummary.totalFoldersCount > 0 || activeStudySummary.totalTopicsCount > 0) ? (
        <div className="bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-2 text-[#64748B] dark:text-slate-300">
            <span className="font-bold text-[#111827] dark:text-slate-100">
              الأقسام قيد المذاكرة حاليًا:
            </span>
            <span className="font-mono-num text-[#64748B] dark:text-slate-400">
              المجلدات ({activeStudySummary.activeFoldersCount}/{activeStudySummary.totalFoldersCount})
              {' · '}
              الموضوعات ({activeStudySummary.activeTopicsCount}/{activeStudySummary.totalTopicsCount})
            </span>
            {activeStudySummary.activeTargets.map((t) => (
              <button
                key={`${t.type}_${t.id}`}
                type="button"
                onClick={() => onNavigate(t.type === 'مجلد' ? 'my_words' : 'topics')}
                className="px-2 py-0.5 rounded-md bg-[#ECFDF5] dark:bg-emerald-950/40 border border-[#A7F3D0] dark:border-emerald-800 text-[#059669] dark:text-emerald-300 font-semibold hover:border-[#059669] transition-colors"
              >
                {t.type}: {t.name}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('my_words')}
              className="text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:underline"
            >
              تعديل المجلدات
            </button>
            <span className="text-slate-300 dark:text-slate-700">|</span>
            <button
              type="button"
              onClick={() => onNavigate('topics')}
              className="text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:underline"
            >
              تعديل الموضوعات
            </button>
          </div>
        </div>
      ) : null}

      {/* Tadhakkur Quick Strip */}
      <div className="bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <BellRing
            className={`w-4 h-4 shrink-0 ${
              tadhakkurPrefs.enabled
                ? 'text-[#2563EB] dark:text-blue-400'
                : 'text-[#94A3B8]'
            }`}
          />
          <span className="font-bold text-[#111827] dark:text-slate-100">
            {tadhakkurPrefs.scope === 'today'
              ? 'تذكّر (كلمات اليوم — الكل)'
              : 'تذكّر (الكلمات الضعيفة والصعبة)'}
          </span>
          <span aria-hidden="true" className="text-[#94A3B8]">
            ·
          </span>
          <span className="text-[#64748B] dark:text-slate-400 font-mono-num">
            {tadhakkurPrefs.enabled
              ? `مفعّل كل ${tadhakkurPrefs.intervalMinutes} د (القادم خلال ${minutesUntilNextTadhakkur} د)`
              : 'متوقف مؤقتًا'}
          </span>
          <span aria-hidden="true" className="text-[#94A3B8]">
            ·
          </span>
          <span className="text-[#64748B] dark:text-slate-400">
            {tadhakkurPrefs.scope === 'today'
              ? 'جميع كلمات اليوم عدا وقت الحظر'
              : tadhakkurPrefs.scope === 'active'
              ? 'الأقسام قيد المذاكرة'
              : 'جميع الأقسام'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={async () => {
              if (
                tadhakkurPrefs.browserNotifications &&
                getBrowserNotificationPermission() === 'default'
              ) {
                await requestBrowserNotificationPermission();
              }
              triggerTadhakkurNow();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#111827] dark:text-slate-200 bg-[#F4F6F9] dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-[#E2E8F0] dark:border-slate-700 rounded-lg transition-colors whitespace-nowrap"
          >
            <BellRing className="w-3.5 h-3.5 text-[#2563EB] dark:text-blue-400" />
            <span>تذكير الآن</span>
          </button>

          <button
            type="button"
            onClick={async () => {
              const nextEnabled = !tadhakkurPrefs.enabled;
              const saved = saveTadhakkurPrefs(userId, {
                ...tadhakkurPrefs,
                enabled: nextEnabled,
                updatedAtMs: Date.now(),
              });
              setTadhakkurPrefs(saved);
              void updatePushScheduleConfigApi({
                enabled: saved.enabled,
                intervalMinutes: saved.intervalMinutes,
                scope: saved.scope,
                soundEnabled: saved.soundEnabled,
              }).catch(() => undefined);
              if (
                nextEnabled &&
                saved.browserNotifications &&
                getBrowserNotificationPermission() === 'default'
              ) {
                await requestBrowserNotificationPermission();
              }
            }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
              tadhakkurPrefs.enabled
                ? 'border-[#E2E8F0] dark:border-slate-700 text-[#64748B] dark:text-slate-300 hover:border-rose-400 hover:text-rose-600'
                : 'border-[#2563EB] bg-[#2563EB] text-white hover:bg-blue-700'
            }`}
          >
            {tadhakkurPrefs.enabled ? 'إيقاف مؤقت' : 'تفعيل تذكّر'}
          </button>

          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:underline px-1 whitespace-nowrap"
          >
            الإعدادات
          </button>
        </div>
      </div>

      {/* Unified Smart Daily Plan Banner (identical rules to My Words & Topics) */}
      {dailyPlanMeta && stats.totalWords > 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#111827] dark:text-slate-100">
              <CalendarCheck className="w-4 h-4 text-[#2563EB] dark:text-blue-400 shrink-0" />
              <span>خطة التعلّم والمراجعة اليومية (FSRS)</span>
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin text-[#94A3B8]" /> : null}
            </div>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] sm:text-xs text-[#64748B] dark:text-slate-400 font-mono-num">
              <span>
                مراجعات خطة اليوم:{' '}
                <strong className="text-[#111827] dark:text-slate-100">
                  {dailyPlanMeta.scheduledInTodayPlanCount}
                </strong>
                {dailyPlanMeta.carriedOverReviewCount > 0 ? (
                  <span className="text-[#E11D48] dark:text-rose-400 font-semibold">
                    {' '}
                    ({dailyPlanMeta.carriedOverReviewCount} مرحّلة بأولوية)
                  </span>
                ) : null}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                حصة المراجعة: {dailyPlanMeta.usedReviewTodayCount} / {dailyPlanMeta.dailyReviewLimit}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                كلمات جديدة متاحة اليوم:{' '}
                <strong className="text-[#111827] dark:text-slate-100">
                  {dailyPlanMeta.availableNewTodayCount}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                الجديدة اليوم: {dailyPlanMeta.usedTodayGlobalCount} / {dailyPlanMeta.newWordsPerDay}
              </span>
            </div>
            {dailyPlanMeta.deferredBacklogReviewCount > 0 ? (
              <p className="text-[11px] text-[#94A3B8] dark:text-slate-400">
                تتبقى {dailyPlanMeta.deferredBacklogReviewCount} مراجعة مرحّلة للأيام القادمة دون إسقاط أو تراكم للحصص (أو اختر «المراجعات المستحقة فقط» للمراجعة الإضافية).
              </p>
            ) : null}
            {dailyPlanMeta.remainingNewQuota === 0 && dailyPlanMeta.totalUnlearnedInTarget > 0 ? (
              <p className="text-[11px] text-[#94A3B8] dark:text-slate-400">
                اكتملت الحصة الجديدة لليوم؛ تتبقى {dailyPlanMeta.totalUnlearnedInTarget} كلمة غير متعلمة تُرحَّل تلقائيًا وفق تقدمك الفعلي دون تجاوز الحد اليومي.
              </p>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => startQuiz('daily')}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>
              {dailyPlanMeta.totalDailyQueueCount > 0
                ? `بدء جلسة اليوم (${dailyPlanMeta.totalDailyQueueCount})`
                : 'خطة اليوم مكتملة'}
            </span>
          </button>
        </div>
      ) : null}

      {/* Today's Smart Plan & Due Overview Section across all folders & topics */}
      <section className="bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-xl p-3.5 sm:p-4 space-y-3.5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <div className="p-2 rounded-lg bg-[#EFF6FF] dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-300 shrink-0">
              <CalendarClock className="w-4 h-4" />
            </div>
            <div className="space-y-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-bold text-[#111827] dark:text-slate-100">
                  تفاصيل خطة اليوم والمراجعات المستحقة
                </h2>
                {!loading ? (
                  <span className="text-xs font-bold font-mono-num text-[#2563EB] dark:text-blue-300">
                    ({activePreviewCount} عنصر)
                  </span>
                ) : null}
              </div>
              <p className="text-xs text-[#64748B] dark:text-slate-400 leading-relaxed">
                تعرض قائمة خطة اليوم الذكية وفق تقدمك الفعلي وحدك اليومي عبر جميع المجلدات والموضوعات مع إعطاء الأولوية للمراجعات المرحّلة.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <div className="inline-flex rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-[#F4F6F9] dark:bg-slate-950 p-0.5">
              <button
                type="button"
                onClick={() => handleTogglePreviewMode('daily')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  previewMode === 'daily'
                    ? 'bg-[#111827] dark:bg-[#2563EB] text-white'
                    : 'text-[#64748B] dark:text-slate-400 hover:text-[#111827] dark:hover:text-slate-200'
                }`}
              >
                خطة اليوم الذكية ({totalDailyCount})
              </button>
              <button
                type="button"
                onClick={() => handleTogglePreviewMode('scheduled_only')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  previewMode === 'scheduled_only'
                    ? 'bg-[#111827] dark:bg-[#2563EB] text-white'
                    : 'text-[#64748B] dark:text-slate-400 hover:text-[#111827] dark:hover:text-slate-200'
                }`}
              >
                المراجعات المستحقة فقط ({scheduledDueCount})
              </button>
            </div>

            <button
              type="button"
              disabled={loading || activePreviewCount === 0}
              onClick={() => {
                setStoryInitialScope('due');
                setStoryOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#059669] dark:text-emerald-200 bg-[#ECFDF5] dark:bg-emerald-950/40 border border-[#A7F3D0] dark:border-emerald-800 hover:border-[#059669] disabled:opacity-45 rounded-lg transition-colors whitespace-nowrap"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{previewMode === 'daily' ? 'قصة من خطة اليوم' : 'قصة من المستحقة'}</span>
            </button>

            <button
              type="button"
              disabled={loading || activePreviewCount === 0}
              onClick={() => startQuiz(previewMode === 'scheduled_only' ? 'due' : 'daily')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 disabled:opacity-45 rounded-lg transition-colors whitespace-nowrap"
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>
                {previewMode === 'daily'
                  ? `ابدأ جلسة اليوم (${activePreviewCount})`
                  : `ابدأ المراجعات المستحقة (${activePreviewCount})`}
              </span>
            </button>
          </div>
        </div>

        {/* Breakdown stats + cross-folder/topic sources */}
        {!loading && dailyPlanMeta && activePreviewCount > 0 ? (
          <div className="space-y-2.5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {previewMode === 'daily' ? (
                <>
                  <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      مراجعات في خطة اليوم
                    </div>
                    <div className="text-base font-bold font-mono-num text-indigo-700 dark:text-indigo-400 mt-0.5">
                      {dailyPlanMeta.scheduledInTodayPlanCount}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      جديدة متاحة اليوم
                    </div>
                    <div className="text-base font-bold font-mono-num text-slate-800 dark:text-slate-200 mt-0.5">
                      {dailyPlanMeta.availableNewTodayCount}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      كلمات فريدة في الخطة
                    </div>
                    <div className="text-base font-bold font-mono-num text-sky-700 dark:text-sky-400 mt-0.5">
                      {dueOverview.totalDueWords}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      القوائم المشاركة
                    </div>
                    <div className="text-base font-bold font-mono-num text-emerald-700 dark:text-emerald-400 mt-0.5">
                      {dueOverview.sourceSummary.length}
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      إجمالي المراجعات المستحقة
                    </div>
                    <div className="text-base font-bold font-mono-num text-indigo-700 dark:text-indigo-400 mt-0.5">
                      {dailyPlanMeta.scheduledDueTotal}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      مرحّلة من أيام فائتة
                    </div>
                    <div className="text-base font-bold font-mono-num text-rose-700 dark:text-rose-400 mt-0.5">
                      {dailyPlanMeta.carriedOverReviewCount}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      كلمات فريدة مستحقة
                    </div>
                    <div className="text-base font-bold font-mono-num text-sky-700 dark:text-sky-400 mt-0.5">
                      {dueOverview.scheduledDueWords}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      القوائم المشاركة
                    </div>
                    <div className="text-base font-bold font-mono-num text-emerald-700 dark:text-emerald-400 mt-0.5">
                      {dueOverview.sourceSummary.length}
                    </div>
                  </div>
                </>
              )}
            </div>

            {dueOverview.sourceSummary.length > 0 ? (
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  مصادر الكلمات:
                </span>
                {dueOverview.sourceSummary.map((src) => (
                  <button
                    key={`${src.type}_${src.id}`}
                    type="button"
                    onClick={() => onNavigate(src.type === 'مجلد' ? 'my_words' : 'topics')}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 hover:border-indigo-400 text-slate-700 dark:text-slate-200 transition-colors"
                  >
                    <span>
                      {src.type === 'مجلد' ? 'مجلد' : 'موضوع'}: {src.name}
                    </span>
                    <span className="font-mono-num font-bold text-indigo-700 dark:text-indigo-300">
                      ({src.count})
                    </span>
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}

        {/* Due / planned words preview list */}
        {loading ? (
          <div className="space-y-2.5">
            {[1, 2, 3].map((row) => (
              <div
                key={row}
                className="h-14 rounded-xl bg-slate-100 dark:bg-slate-800 animate-pulse"
              />
            ))}
          </div>
        ) : activePreviewCount === 0 ? (
          activeStudySummary &&
          activeStudySummary.activeFoldersCount + activeStudySummary.activeTopicsCount === 0 ? (
            <div className="p-6 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-center space-y-3">
              <FolderOpen className="w-8 h-8 mx-auto text-sky-700 dark:text-sky-400" />
              <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                لا توجد مجلدات أو موضوعات مفعّلة للمذاكرة حاليًا
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 max-w-xl mx-auto leading-relaxed">
                لإبقاء تركيزك على ما تدرسه فقط، اضغط على زر «ابدأ المذاكرة» في المجلدات أو الموضوعات التي تريد إدراجها في خطة اليوم والإحصائيات.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('my_words')}
                  className="px-4 py-2 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg transition-colors"
                >
                  اختيار مجلد من «كلماتي»
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('topics')}
                  className="px-4 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-sky-500 rounded-lg transition-colors"
                >
                  اختيار موضوع من «الموضوعات»
                </button>
              </div>
            </div>
          ) : (
            <div className="p-6 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 mx-auto text-emerald-600 dark:text-emerald-400" />
              <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {previewMode === 'scheduled_only'
                  ? 'لا توجد مراجعات مجدولة مستحقة اليوم'
                  : 'أحسنت! اكتملت خطة اليوم الذكية'}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 max-w-xl mx-auto leading-relaxed">
                {previewMode === 'scheduled_only'
                  ? dailyPlanMeta && dailyPlanMeta.availableNewTodayCount > 0
                    ? `كل كلماتك المراجعة لا تزال في فترة التذكر الآمنة، ولديك ${dailyPlanMeta.availableNewTodayCount} كلمة جديدة متاحة في «خطة اليوم الذكية».`
                    : 'كل كلماتك المقيّمة عبر FSRS لا تزال في فترة التذكر الآمنة، وستظهر هنا تلقائيًا من الأقسام المفعّلة يوم استحقاقها.'
                  : dailyPlanMeta &&
                    (dailyPlanMeta.deferredBacklogReviewCount > 0 ||
                      dailyPlanMeta.totalUnlearnedInTarget > 0)
                  ? 'أتممت حصتك اليومية المحددة في الإعدادات بنجاح؛ تُرحَّل بقية الكلمات تلقائيًا للأيام القادمة دون تراكم أو تغيير في مستوى الإتقان.'
                  : 'لا توجد كلمات متبقية في خطة اليوم للأقسام المفعّلة؛ يمكنك إضافة كلمات جديدة أو تفعيل مجلد/موضوع جديد.'}
              </p>
            </div>
          )
        ) : (
          <div className="border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
            {dueOverview.items.map((item) => {
              const fullGerman = `${item.article ? `${item.article} ` : ''}${item.germanWord}`;
              const sourceText =
                item.sources.length > 0
                  ? item.sources.map((s) => `${s.type}: ${s.name}`).join(' · ')
                  : 'غير مرتبطة بقائمة';
              return (
                <div
                  key={item.meaningId}
                  className="px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-slate-900 hover:bg-slate-50/70 dark:hover:bg-slate-950/60 transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <PronounceButton text={fullGerman} settings={settings} />
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-baseline gap-1.5">
                        <div
                          dir="ltr"
                          className="text-sm font-bold font-latin text-slate-900 dark:text-slate-100 flex items-center gap-1"
                        >
                          {item.article ? <ArticleBadge article={item.article} size="xs" /> : null}
                          <span>{item.germanWord}</span>
                        </div>
                        <span className="text-xs sm:text-sm text-sky-800 dark:text-sky-300 font-medium">
                          {item.arabicTranslation}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {sourceText}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 text-[11px] sm:text-xs shrink-0">
                    {item.reviewCount > 0 ? (
                      <span className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400">
                        مراجعات: {item.reviewCount}
                      </span>
                    ) : null}
                    <span
                      className={`font-semibold ${
                        item.isOverdue
                          ? 'text-amber-700 dark:text-amber-400'
                          : item.isScheduledReview
                          ? 'text-indigo-700 dark:text-indigo-300'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {item.dueStatusLabel}
                    </span>
                  </div>
                </div>
              );
            })}
            {activePreviewCount > dueOverview.items.length ? (
              <div className="px-3.5 py-2 bg-slate-50 dark:bg-slate-950 text-xs text-slate-600 dark:text-slate-400 flex items-center justify-between gap-2">
                <span>
                  وعدد{' '}
                  <span className="font-bold font-mono-num">
                    {activePreviewCount - dueOverview.items.length}
                  </span>{' '}
                  عنصرًا إضافيًا جاهزًا ضمن هذه الجلسة.
                </span>
                <button
                  type="button"
                  onClick={() => startQuiz(previewMode === 'scheduled_only' ? 'due' : 'daily')}
                  className="font-semibold text-indigo-700 dark:text-indigo-300 hover:underline whitespace-nowrap"
                >
                  بدء المراجعة الآن
                </button>
              </div>
            ) : null}
          </div>
        )}
      </section>

      {/* Quick Entry Guidance (clean 3-column split, zero fluff) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-3">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-sm font-bold text-[#111827] dark:text-slate-100">
              <Layers className="w-4 h-4 text-[#2563EB] dark:text-blue-400" />
              <span>الكلمات حسب الموضوع</span>
            </div>
            <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400 leading-relaxed">
              أنشئ موضوعاتك التعليمية ونظّم المفردات حسب المجالات والمواقف اليومية مع الإدخال الذكي واستيراد Excel.
            </p>
          </div>
          <div>
            <button
              type="button"
              onClick={() => onNavigate('topics')}
              className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap"
            >
              فتح الموضوعات
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-3">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-sm font-bold text-[#111827] dark:text-slate-100">
              <FolderOpen className="w-4 h-4 text-[#2563EB] dark:text-blue-400" />
              <span>كلماتي</span>
            </div>
            <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400 leading-relaxed">
              أنشئ مجلداتك الخاصة وتابع لوحة الإحصائيات المستقلة لكل مجلد على حدة مع احتساب دقيق للمفردات.
            </p>
          </div>
          <div>
            <button
              type="button"
              onClick={() => onNavigate('my_words')}
              className="px-3.5 py-1.5 text-xs font-semibold text-[#111827] dark:text-slate-200 bg-[#F4F6F9] dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-[#E2E8F0] dark:border-slate-700 rounded-lg transition-colors whitespace-nowrap"
            >
              فتح مجلداتي
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-3">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-sm font-bold text-[#111827] dark:text-slate-100">
              <BookOpen className="w-4 h-4 text-[#2563EB] dark:text-blue-400" />
              <span>دليل القواعد التفاعلي</span>
            </div>
            <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400 leading-relaxed">
              شروحات مبسطة وجداول ملونة من A1 إلى B2 مع تمارين تفاعلية وربط مباشر بكلماتك المحفوظة.
            </p>
          </div>
          <div>
            <button
              type="button"
              onClick={() => onNavigate('grammar')}
              className="px-3.5 py-1.5 text-xs font-semibold text-[#111827] dark:text-slate-200 bg-[#F4F6F9] dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-[#E2E8F0] dark:border-slate-700 rounded-lg transition-colors whitespace-nowrap"
            >
              فتح دليل القواعد
            </button>
          </div>
        </div>
      </div>

      <StudyQuizModal
        open={quizOpen}
        userId={userId}
        scopeTitle="جميع مفرداتك"
        settings={settings}
        initialScope={quizScope}
        enableDailyPlan
        dailyPlanMeta={dailyPlanMeta}
        preservePriorityOrder
        loadItems={handleLoadQuizItems}
        onClose={() => setQuizOpen(false)}
        onSessionProgressSaved={() => {
          void loadDashboard();
          onDataMutated?.('reviews');
        }}
      />

      <StoryGeneratorModal
        open={storyOpen}
        scopeTitle="جميع مفرداتك"
        settings={settings}
        initialScope={storyInitialScope}
        loadItems={async (scope) => {
          const cached = dashboardCacheRef.current;
          if (scope === 'due') {
            const plan = await fetchGlobalDailySessionPlan({
              userId,
              newWordsPerDay,
              sessionMaxQuestions,
              previewLimit: 0,
              hydrateScope: previewMode === 'scheduled_only' ? 'due' : 'daily',
              withConjugations: false,
              preloadedQuotaState: cached?.quotaState,
            });
            const planned =
              previewMode === 'scheduled_only' ? plan.scheduledOnlyItems : plan.dailyItems;
            if (planned.length > 0) {
              return planned.slice(0, 50);
            }
          }
          return fetchWordsForGlobalReview({
            userId,
            filter:
              scope === 'due'
                ? 'due'
                : scope === 'weak' || scope === 'favorite'
                ? scope
                : 'all',
            maxItems: 50,
          });
        }}
        onClose={() => setStoryOpen(false)}
      />
    </div>
  );
}
