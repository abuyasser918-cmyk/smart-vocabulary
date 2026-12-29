import { BellRing, BookOpen, Check, ExternalLink, RefreshCw, X, ZoomIn } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { formatFirestoreErrorForUser, isQuotaExceededError } from '../supabase/client';
import { buildImageProxyUrl } from '../services/imageUrlService';
import {
  attachNativeNotificationReceivedListener,
  attachNativeNotificationTapListener,
  getNativeNotificationPermissionState,
  isNativeAndroidApp,
  syncNativeLocalReminders,
} from '../services/nativeNotificationsService';
import {
  dispatchBrowserTadhakkurNotification,
  ensureTadhakkurTickInitialized,
  getTadhakkurPrefs,
  isWithinDubaiActiveWindow,
  pickNextTadhakkurCandidate,
  playTadhakkurChime,
  saveTadhakkurPrefs,
  scheduleNextTadhakkurTick,
  syncTadhakkurCandidatesToPushServer,
  TADHAKKUR_POOL_DIRTY_EVENT,
  TADHAKKUR_PREFS_EVENT,
  TADHAKKUR_STATE_PATCHED_EVENT,
  TADHAKKUR_TRIGGER_NOW_EVENT,
  type TadhakkurPrefs,
  type TadhakkurScopeMode,
} from '../services/tadhakkurService';
import {
  fetchTodayWordsForReminder,
  fetchWeakAndHardWordsForReminder,
  type TadhakkurReason,
  type TadhakkurWordCandidate,
} from '../services/vocabRepository';
import type { AppSettings, LearningState, WordWithDetails } from '../types/vocab';
import { ArticleBadge } from './ArticleBadge';
import { PronounceButton } from './PronounceButton';
import { WordDetailsModal } from './WordDetailsModal';

interface TadhakkurManagerProps {
  userId: string;
  settings: AppSettings;
  onWordUpdated?: () => void;
  onOpenGrammarLesson?: (lessonId: string) => void;
}

interface PoolCacheEntry {
  scope: TadhakkurScopeMode;
  loadedAtMs: number;
  candidates: TadhakkurWordCandidate[];
  activeTargetsCount: number;
  totalWeakOrHardInAllSections: number;
}

const POOL_TTL_MS = 45 * 60_000;

export function TadhakkurManager({
  userId,
  settings,
  onWordUpdated,
  onOpenGrammarLesson,
}: TadhakkurManagerProps) {
  const [prefs, setPrefs] = useState<TadhakkurPrefs>(() => getTadhakkurPrefs(userId));
  const [activeCandidate, setActiveCandidate] = useState<TadhakkurWordCandidate | null>(null);
  const [emptyNotice, setEmptyNotice] = useState<{
    message: string;
    canSwitchToAll?: boolean;
  } | null>(null);
  const [detailsItem, setDetailsItem] = useState<WordWithDetails | null>(null);
  const [brokenImg, setBrokenImg] = useState(false);
  const [previewImgOpen, setPreviewImgOpen] = useState(false);
  const [speechWarning, setSpeechWarning] = useState<string | null>(null);
  const [loadingNext, setLoadingNext] = useState(false);

  const poolRef = useRef<PoolCacheEntry | null>(null);
  const dirtyRef = useRef(false);
  const quotaBlockedRef = useRef(false);
  const inFlightRef = useRef<Promise<PoolCacheEntry> | null>(null);
  const inFlightScopeRef = useRef<TadhakkurScopeMode | null>(null);
  const queuedRefreshScopeRef = useRef<TadhakkurScopeMode | null>(null);

  useEffect(() => {
    setPrefs(getTadhakkurPrefs(userId));
    poolRef.current = null;
    dirtyRef.current = true;
    quotaBlockedRef.current = false;
    queuedRefreshScopeRef.current = null;
  }, [userId]);

  const ensurePool = useCallback(
    async (scopeMode: TadhakkurScopeMode, forceRefresh = false): Promise<PoolCacheEntry> => {
      const cached = poolRef.current;
      const isFresh =
        cached &&
        !dirtyRef.current &&
        cached.scope === scopeMode &&
        Date.now() - cached.loadedAtMs < POOL_TTL_MS;

      if (!forceRefresh && isFresh) {
        return cached;
      }

      if (quotaBlockedRef.current && !forceRefresh) {
        throw new Error('تم تجاوز الحصة المتاحة لقراءة البيانات حاليًا.');
      }

      if (inFlightRef.current) {
        if (forceRefresh || inFlightScopeRef.current !== scopeMode) {
          queuedRefreshScopeRef.current = scopeMode;
        }
        return inFlightRef.current;
      }

      inFlightScopeRef.current = scopeMode;
      const promise = (
        scopeMode === 'today'
          ? fetchTodayWordsForReminder({
              userId,
              newWordsPerDay: settings.fsrsConfig.newWordsPerDay,
              sessionMaxQuestions: settings.fsrsConfig.sessionMaxQuestions,
              maxItems: 5000,
            })
          : fetchWeakAndHardWordsForReminder({
              userId,
              scopeMode,
              maxItems: 100,
            })
      )
        .then((res) => {
          quotaBlockedRef.current = false;
          const entry: PoolCacheEntry = {
            scope: scopeMode,
            loadedAtMs: Date.now(),
            candidates: res.candidates,
            activeTargetsCount: res.activeTargetsCount,
            totalWeakOrHardInAllSections: res.totalWeakOrHardInAllSections,
          };
          poolRef.current = entry;
          dirtyRef.current = false;

          const latestScope = getTadhakkurPrefs(userId).scope;
          if (scopeMode === latestScope) {
            if (isNativeAndroidApp()) {
              const latestNativePrefs = getTadhakkurPrefs(userId);
              void syncNativeLocalReminders({
                userId,
                enabled: latestNativePrefs.enabled,
                intervalMinutes: latestNativePrefs.intervalMinutes,
                soundEnabled: latestNativePrefs.soundEnabled,
                candidates: res.candidates,
                scope: scopeMode,
                force: forceRefresh,
              }).catch(() => undefined);
            } else {
              void syncTadhakkurCandidatesToPushServer({
                userId,
                scope: scopeMode,
                candidates: res.candidates,
                force: forceRefresh,
              }).catch(() => {
                // Non-fatal background sync
              });
            }
          }

          return entry;
        })
        .catch((err) => {
          if (isQuotaExceededError(err)) {
            quotaBlockedRef.current = true;
          }
          throw err;
        });

      inFlightRef.current = promise;
      try {
        return await promise;
      } finally {
        if (inFlightRef.current === promise) {
          inFlightRef.current = null;
          inFlightScopeRef.current = null;
          const queuedScope = queuedRefreshScopeRef.current;
          if (queuedScope) {
            queuedRefreshScopeRef.current = null;
            void ensurePool(queuedScope, true).catch(() => {});
          }
        }
      }
    },
    [userId, settings.fsrsConfig.newWordsPerDay, settings.fsrsConfig.sessionMaxQuestions]
  );

  const fireReminder = useCallback(
    async (opts: {
      isManual: boolean;
      excludeMeaningId?: string;
      overrideScope?: TadhakkurScopeMode;
      suppressBrowserNotification?: boolean;
    }) => {
      if (!userId) return;
      const currentPrefs = getTadhakkurPrefs(userId);
      const effectiveScope = opts.overrideScope ?? currentPrefs.scope;

      if (opts.isManual) {
        setLoadingNext(true);
      }

      try {
        const pool = await ensurePool(effectiveScope, opts.isManual);
        if (pool.candidates.length === 0) {
          if (opts.isManual) {
            const hasInOtherSections =
              effectiveScope === 'active' && pool.totalWeakOrHardInAllSections > 0;
            setActiveCandidate(null);
            setEmptyNotice({
              message:
                effectiveScope === 'today'
                  ? 'لا توجد كلمات في قائمة اليوم حاليًا. أضف كلمات جديدة أو فعّل مجلدات/موضوعات للمذاكرة.'
                  : hasInOtherSections
                  ? `لا توجد كلمات ضعيفة أو صعبة في الأقسام قيد المذاكرة حاليًا، بينما لديك ${pool.totalWeakOrHardInAllSections} كلمة ضعيفة أو صعبة في بقية الأقسام.`
                  : 'لا توجد كلمات مصنفة «ضعيفة» أو «صعبة» حاليًا. ستظهر تلقائيًا في إشعارات «تذكّر» عند تقييم كلماتك في الاختبارات.',
              canSwitchToAll: hasInOtherSections,
            });
          }
          return;
        }

        const picked = pickNextTadhakkurCandidate(
          userId,
          pool.candidates,
          opts.excludeMeaningId,
          { scope: effectiveScope }
        );
        if (!picked) return;

        setEmptyNotice(null);
        setBrokenImg(false);
        setSpeechWarning(null);
        setActiveCandidate(picked);

        if (currentPrefs.soundEnabled) {
          playTadhakkurChime();
        }
        if (
          !isNativeAndroidApp() &&
          currentPrefs.browserNotifications &&
          !opts.suppressBrowserNotification
        ) {
          void dispatchBrowserTadhakkurNotification(
            picked,
            () => {
              setActiveCandidate(picked);
            },
            { soundEnabled: currentPrefs.soundEnabled }
          );
        }
      } catch (err) {
        // Silent in background; on manual trigger show gentle formatted message
        if (opts.isManual) {
          setEmptyNotice({
            message: formatFirestoreErrorForUser(
              err,
              'تعذر تحميل قائمة كلمات التذكير الآن. حاول مرة أخرى.'
            ),
          });
        }
      } finally {
        if (opts.isManual) {
          setLoadingNext(false);
        }
      }
    },
    [ensurePool, userId]
  );

  // Keep prefs & pool-dirty events synchronized across tabs/pages + handle SW notification clicks
  useEffect(() => {
    const onPrefsChanged = (ev: Event) => {
      const detail = (ev as CustomEvent<{ userId?: string; prefs?: TadhakkurPrefs }>).detail;
      if (detail?.userId && detail.userId !== userId) return;
      const next = detail?.prefs ?? getTadhakkurPrefs(userId);
      setPrefs(next);
      if (isNativeAndroidApp() && userId && poolRef.current && poolRef.current.scope === next.scope) {
        void syncNativeLocalReminders({
          userId,
          enabled: next.enabled,
          intervalMinutes: next.intervalMinutes,
          soundEnabled: next.soundEnabled,
          candidates: poolRef.current.candidates,
          scope: next.scope,
          force: true,
        }).catch(() => undefined);
      }
      if (!poolRef.current || poolRef.current.scope !== next.scope) {
        dirtyRef.current = true;
        if (userId) {
          void ensurePool(next.scope, true).catch(() => {});
        }
      }
    };

    let dirtyRefreshTimer: number | null = null;
    const onPoolDirty = () => {
      dirtyRef.current = true;
      if (!userId) return;
      if (dirtyRefreshTimer !== null) {
        window.clearTimeout(dirtyRefreshTimer);
      }
      // On native Android, debounce longer so rapid quiz answers don't cancel & reschedule 360 alarms repeatedly
      const debounceMs = isNativeAndroidApp() ? 4000 : 500;
      dirtyRefreshTimer = window.setTimeout(() => {
        dirtyRefreshTimer = null;
        const latestScope = getTadhakkurPrefs(userId).scope;
        void ensurePool(latestScope, true).catch(() => {});
      }, debounceMs);
    };

    const onStatePatched = (ev: Event) => {
      const detail = (ev as CustomEvent<{ meaningId?: string; updatedState?: LearningState }>).detail;
      const meaningId = detail?.meaningId;
      const updatedState = detail?.updatedState;
      if (!meaningId || !updatedState || !poolRef.current) return;

      const difficulty = Number(updatedState.fsrsData?.difficulty ?? 0);
      const isRelearning = Number(updatedState.fsrsData?.state ?? 0) === 3;
      const isWeak = updatedState.status === 'ضعيفة';
      const isHard =
        updatedState.reviewCount > 0 &&
        (difficulty >= 6.5 || updatedState.lapseCount > 0 || isRelearning);

      const nextCandidates: TadhakkurWordCandidate[] = [];
      let changed = false;

      for (const candidate of poolRef.current.candidates) {
        if (candidate.meaning.id !== meaningId) {
          nextCandidates.push(candidate);
          continue;
        }
        changed = true;
        const isTodayScope = poolRef.current.scope === 'today';
        if (!isTodayScope && !isWeak && !isHard) {
          continue;
        }
        const reason: TadhakkurReason =
          isWeak && isHard
            ? 'ضعيفة وصعبة'
            : isWeak
            ? 'ضعيفة'
            : isHard
            ? 'صعبة'
            : updatedState.reviewCount <= 0
            ? 'كلمة جديدة'
            : 'مراجعة اليوم';
        const updatedMeaning = {
          ...candidate.meaning,
          learningStatus: updatedState.status,
        };
        nextCandidates.push({
          ...candidate,
          meaning: updatedMeaning,
          learningState: updatedState,
          reason,
          difficulty,
          lapseCount: updatedState.lapseCount ?? 0,
          item: {
            ...candidate.item,
            meanings: [updatedMeaning],
            learningStates: {
              ...candidate.item.learningStates,
              [meaningId]: updatedState,
            },
          },
        });
      }

      if (changed) {
        poolRef.current = {
          ...poolRef.current,
          candidates: nextCandidates,
        };
        setActiveCandidate((prev) => {
          if (!prev || prev.meaning.id !== meaningId) return prev;
          return nextCandidates.find((c) => c.meaning.id === meaningId) ?? prev;
        });
      }
    };

    const onTriggerNow = (ev: Event) => {
      const detail = (ev as CustomEvent<{ excludeMeaningId?: string }>).detail;
      void fireReminder({
        isManual: true,
        excludeMeaningId: detail?.excludeMeaningId,
      });
    };

    const onSwMessage = (ev: MessageEvent) => {
      const data = ev.data as {
        type?: string;
        payload?: {
          meaningId?: string | null;
          triggerTadhakkur?: boolean;
          soundEnabled?: boolean;
        };
      } | null;
      if (!data || !userId) return;

      if (data.type === 'TADHAKKUR_PUSH_RECEIVED') {
        const currentPrefs = getTadhakkurPrefs(userId);
        if (currentPrefs.enabled) {
          scheduleNextTadhakkurTick(userId, currentPrefs.intervalMinutes);
        }
        if (currentPrefs.soundEnabled && data.payload?.soundEnabled !== false) {
          playTadhakkurChime();
        }
        return;
      }

      if (data.type !== 'TADHAKKUR_NOTIFICATION_CLICK') return;

      const latestOnClickPrefs = getTadhakkurPrefs(userId);
      if (latestOnClickPrefs.enabled) {
        scheduleNextTadhakkurTick(userId, latestOnClickPrefs.intervalMinutes);
      }
      const meaningId = data.payload?.meaningId;
      if (meaningId) {
        void ensurePool(getTadhakkurPrefs(userId).scope, false).then((pool) => {
          const matched = pool.candidates.find((c) => c.meaning.id === meaningId);
          if (matched) {
            setEmptyNotice(null);
            setBrokenImg(false);
            setSpeechWarning(null);
            setActiveCandidate(matched);
          } else {
            void fireReminder({
              isManual: true,
              suppressBrowserNotification: true,
            });
          }
        });
        return;
      }

      if (data.payload?.triggerTadhakkur) {
        void fireReminder({
          isManual: true,
          suppressBrowserNotification: true,
        });
      }
    };

    window.addEventListener(TADHAKKUR_PREFS_EVENT, onPrefsChanged);
    window.addEventListener(TADHAKKUR_POOL_DIRTY_EVENT, onPoolDirty);
    window.addEventListener(TADHAKKUR_STATE_PATCHED_EVENT, onStatePatched);
    window.addEventListener(TADHAKKUR_TRIGGER_NOW_EVENT, onTriggerNow);
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', onSwMessage);
    }

    const detachNativeTap = attachNativeNotificationTapListener((payload) => {
      if (!userId) return;
      const latestPrefs = getTadhakkurPrefs(userId);
      if (latestPrefs.enabled) {
        scheduleNextTadhakkurTick(userId, latestPrefs.intervalMinutes);
      }
      if (payload.meaningId) {
        void ensurePool(latestPrefs.scope, false).then((pool) => {
          const matched = pool.candidates.find((c) => c.meaning.id === payload.meaningId);
          if (matched) {
            setEmptyNotice(null);
            setBrokenImg(false);
            setSpeechWarning(null);
            setActiveCandidate(matched);
          } else {
            void fireReminder({ isManual: true, suppressBrowserNotification: true });
          }
        });
        return;
      }
      if (payload.triggerTadhakkur) {
        void fireReminder({ isManual: true, suppressBrowserNotification: true });
      }
    });

    const detachNativeReceive = attachNativeNotificationReceivedListener((payload) => {
      if (!userId || !payload.meaningId) return;
      const latestPrefs = getTadhakkurPrefs(userId);
      if (!latestPrefs.enabled) return;
      scheduleNextTadhakkurTick(userId, latestPrefs.intervalMinutes);
      void ensurePool(latestPrefs.scope, false).then((pool) => {
        const matched = pool.candidates.find((c) => c.meaning.id === payload.meaningId);
        if (matched) {
          setEmptyNotice(null);
          setBrokenImg(false);
          setSpeechWarning(null);
          setActiveCandidate(matched);
        }
      });
    });

    // Warm-sync weak/hard words to the server queue shortly after app start only when Tadhakkur is enabled
    let warmSyncTimer: number | null = null;
    if (userId) {
      const startupPrefs = getTadhakkurPrefs(userId);
      if (startupPrefs.enabled) {
        warmSyncTimer = window.setTimeout(() => {
          void ensurePool(startupPrefs.scope, false).catch(() => {});
        }, 1500);
      }
    }

    // Handle launching the closed PWA directly from a notification click (?tadhakkur=<meaningId|open>)
    if (userId) {
      try {
        const params = new URLSearchParams(window.location.search);
        const targetVal = params.get('tadhakkur');
        if (targetVal) {
          params.delete('tadhakkur');
          const cleanQuery = params.toString();
          const cleanUrl = `${window.location.pathname}${cleanQuery ? `?${cleanQuery}` : ''}${window.location.hash}`;
          window.history.replaceState({}, '', cleanUrl);

          if (targetVal === 'open') {
            void fireReminder({
              isManual: true,
              suppressBrowserNotification: true,
            });
          } else {
            void ensurePool(getTadhakkurPrefs(userId).scope, false).then((pool) => {
              const matched = pool.candidates.find((c) => c.meaning.id === targetVal);
              if (matched) {
                setEmptyNotice(null);
                setBrokenImg(false);
                setSpeechWarning(null);
                setActiveCandidate(matched);
              } else {
                void fireReminder({
                  isManual: true,
                  suppressBrowserNotification: true,
                });
              }
            });
          }
        }
      } catch {
        // Ignore URL parsing errors
      }
    }

    return () => {
      if (warmSyncTimer !== null) {
        window.clearTimeout(warmSyncTimer);
      }
      if (dirtyRefreshTimer !== null) {
        window.clearTimeout(dirtyRefreshTimer);
      }
      window.removeEventListener(TADHAKKUR_PREFS_EVENT, onPrefsChanged);
      window.removeEventListener(TADHAKKUR_POOL_DIRTY_EVENT, onPoolDirty);
      window.removeEventListener(TADHAKKUR_STATE_PATCHED_EVENT, onStatePatched);
      window.removeEventListener(TADHAKKUR_TRIGGER_NOW_EVENT, onTriggerNow);
      detachNativeTap();
      detachNativeReceive();
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.removeEventListener('message', onSwMessage);
      }
    };
  }, [userId, fireReminder, ensurePool]);

  // Background configurable scheduler (on native Android with permission granted, AlarmManager drives delivery directly)
  useEffect(() => {
    if (!userId || !prefs.enabled) return undefined;

    ensureTadhakkurTickInitialized(userId, prefs.intervalMinutes);

    const checkTick = async (fromVisibilityResume = false) => {
      const latestPrefs = getTadhakkurPrefs(userId);
      if (!latestPrefs.enabled) return;
      // Pause automatic reminders during Dubai blocked/quiet hours (00:00-06:59)
      if (!isWithinDubaiActiveWindow()) return;
      // On Android APK with native permission granted, AlarmManager + localNotificationReceived is the single source of truth
      if (isNativeAndroidApp()) {
        const perm = await getNativeNotificationPermissionState();
        if (perm === 'granted') return;
      }
      const targetMs = ensureTadhakkurTickInitialized(userId, latestPrefs.intervalMinutes);
      if (Date.now() >= targetMs) {
        scheduleNextTadhakkurTick(userId, latestPrefs.intervalMinutes);
        void fireReminder({
          isManual: false,
          suppressBrowserNotification: fromVisibilityResume,
        });
      }
    };

    const timerId = window.setInterval(() => void checkTick(false), 10_000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        void checkTick(true);
        // Always check & refill Android offline alarm buffer on resume (even if pool cache is fresh)
        if (isNativeAndroidApp()) {
          const latestPrefs = getTadhakkurPrefs(userId);
          if (latestPrefs.enabled) {
            const cachedPool = poolRef.current;
            if (cachedPool && cachedPool.scope === latestPrefs.scope && !dirtyRef.current) {
              void syncNativeLocalReminders({
                userId,
                enabled: latestPrefs.enabled,
                intervalMinutes: latestPrefs.intervalMinutes,
                soundEnabled: latestPrefs.soundEnabled,
                candidates: cachedPool.candidates,
                scope: latestPrefs.scope,
                force: false,
              }).catch(() => undefined);
            } else {
              void ensurePool(latestPrefs.scope, false).catch(() => {});
            }
          }
        }
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.clearInterval(timerId);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [userId, prefs.enabled, prefs.intervalMinutes, fireReminder, ensurePool]);

  const handleDismissCard = () => {
    setActiveCandidate(null);
    setEmptyNotice(null);
    if (prefs.enabled) {
      scheduleNextTadhakkurTick(userId, prefs.intervalMinutes);
    }
  };

  const handleSwitchScopeToAllAndRetry = () => {
    const updated = saveTadhakkurPrefs(userId, { ...prefs, scope: 'all' });
    setPrefs(updated);
    setEmptyNotice(null);
    void fireReminder({ isManual: true, overrideScope: 'all' });
  };

  return (
    <>
      {emptyNotice ? (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-5 left-4 right-4 sm:right-auto sm:w-[420px] z-50 bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-700 rounded-xl shadow-xl p-4 space-y-3"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-bold text-[#111827] dark:text-slate-100">
              <BellRing className="w-4 h-4 text-[#2563EB] dark:text-blue-400 shrink-0" />
              <span>إشعار تذكّر</span>
            </div>
            <button
              type="button"
              onClick={() => setEmptyNotice(null)}
              aria-label="إغلاق"
              className="p-1 text-[#94A3B8] hover:text-[#111827] dark:hover:text-slate-200 rounded-md"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-[#64748B] dark:text-slate-300 leading-relaxed">
            {emptyNotice.message}
          </p>
          {emptyNotice.canSwitchToAll ? (
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={handleSwitchScopeToAllAndRetry}
                className="px-3.5 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap"
              >
                عرض الكلمات الضعيفة والصعبة من كل الأقسام
              </button>
            </div>
          ) : null}
        </div>
      ) : null}

      {activeCandidate ? (
        <aside
          aria-live="polite"
          aria-label="إشعار تذكّر الكلمات"
          className="fixed bottom-16 md:bottom-5 left-2.5 right-2.5 sm:left-4 sm:right-auto sm:w-[420px] z-50 bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-700 rounded-xl shadow-xl overflow-hidden"
        >
          {/* Card Top Header */}
          <div className="px-3 py-2 border-b border-[#E2E8F0] dark:border-slate-800 bg-[#F4F6F9] dark:bg-slate-950/70 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <BellRing className="w-3.5 h-3.5 text-[#2563EB] dark:text-blue-400 shrink-0" />
              <span className="text-xs font-bold text-[#111827] dark:text-slate-100 whitespace-nowrap">
                تذكّر هذه الكلمة
              </span>
              <span aria-hidden="true" className="text-[#94A3B8]">
                ·
              </span>
              <span
                className={`text-[11px] font-bold truncate ${
                  activeCandidate.reason.includes('ضعيفة')
                    ? 'text-[#E11D48] dark:text-rose-400'
                    : activeCandidate.reason.includes('صعبة')
                    ? 'text-[#D97706] dark:text-amber-400'
                    : 'text-[#2563EB] dark:text-blue-400'
                }`}
              >
                {activeCandidate.reason}
              </span>
            </div>

            <button
              type="button"
              onClick={handleDismissCard}
              aria-label="إغلاق التذكير"
              className="p-1 text-[#94A3B8] hover:text-[#111827] dark:hover:text-slate-200 rounded-md shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Word & Details Body */}
          <div className="p-3 space-y-2.5 max-h-[68dvh] overflow-y-auto">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-1.5" dir="ltr">
                  {activeCandidate.item.word.article ? (
                    <ArticleBadge
                      article={activeCandidate.item.word.article}
                      size="xs"
                      showGenderLabel
                    />
                  ) : null}
                  <span className="text-lg font-extrabold font-latin text-[#111827] dark:text-slate-100 break-words">
                    {activeCandidate.item.word.germanWord}
                  </span>
                  <PronounceButton
                    text={`${
                      activeCandidate.item.word.article
                        ? `${activeCandidate.item.word.article} `
                        : ''
                    }${activeCandidate.item.word.germanWord}`}
                    settings={settings}
                    onWarning={setSpeechWarning}
                  />
                </div>

                <div className="text-sm sm:text-base font-bold text-[#2563EB] dark:text-blue-400">
                  {activeCandidate.meaning.arabicTranslation}
                </div>

                {/* Unboxed Word Metadata */}
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#64748B] dark:text-slate-400">
                  <span>
                    {activeCandidate.item.word.partOfSpeech.replace('_', ' ')}
                  </span>
                  {activeCandidate.item.word.singular ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>
                        المفرد:{' '}
                        <strong
                          dir="ltr"
                          className="font-latin text-[#111827] dark:text-slate-200"
                        >
                          {activeCandidate.item.word.singular}
                        </strong>
                      </span>
                    </>
                  ) : null}
                  {activeCandidate.item.word.plural ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>
                        الجمع:{' '}
                        <strong
                          dir="ltr"
                          className="font-latin text-[#111827] dark:text-slate-200"
                        >
                          {activeCandidate.item.word.plural}
                        </strong>
                      </span>
                    </>
                  ) : null}
                  {activeCandidate.lapseCount > 0 ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-num text-[#E11D48] dark:text-rose-400">
                        أخطاء: {activeCandidate.lapseCount}
                      </span>
                    </>
                  ) : null}
                </div>
              </div>

              {activeCandidate.meaning.imageUrl ? (
                <div className="w-full sm:w-40 max-h-36 rounded-lg border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-slate-950 overflow-hidden flex items-center justify-center shrink-0 p-1 relative group">
                  {brokenImg ? (
                    <BookOpen className="w-5 h-5 text-[#94A3B8]" />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPreviewImgOpen(true)}
                      title="تكبير الصورة"
                      className="w-full h-full flex items-center justify-center cursor-zoom-in focus:outline-none"
                    >
                      <img
                        src={buildImageProxyUrl(activeCandidate.meaning.imageUrl)}
                        alt={activeCandidate.meaning.arabicTranslation}
                        referrerPolicy="no-referrer"
                        onError={() => setBrokenImg(true)}
                        className="max-w-full max-h-32 w-auto h-auto object-contain rounded"
                      />
                      <span className="absolute bottom-1.5 left-1.5 p-1 rounded bg-slate-900/65 text-white sm:opacity-0 sm:group-hover:opacity-100 transition-opacity pointer-events-none">
                        <ZoomIn className="w-3 h-3" />
                      </span>
                    </button>
                  )}
                </div>
              ) : null}
            </div>

            {speechWarning ? (
              <div className="text-[11px] text-amber-700 dark:text-amber-400">
                {speechWarning}
              </div>
            ) : null}

            {/* Example Sentence */}
            {activeCandidate.meaning.germanSentence ? (
              <div className="p-2.5 rounded-lg bg-[#F4F6F9] dark:bg-slate-950 border border-[#E2E8F0] dark:border-slate-800 space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <p
                    dir="ltr"
                    className="text-xs font-latin text-[#111827] dark:text-slate-100 leading-relaxed break-words"
                  >
                    {activeCandidate.meaning.germanSentence}
                  </p>
                  <PronounceButton
                    text={activeCandidate.meaning.germanSentence}
                    settings={settings}
                    onWarning={setSpeechWarning}
                  />
                </div>
                {activeCandidate.meaning.arabicSentenceTranslation ? (
                  <p className="text-[11px] text-[#64748B] dark:text-slate-400 leading-relaxed">
                    {activeCandidate.meaning.arabicSentenceTranslation}
                  </p>
                ) : null}
              </div>
            ) : null}

            {activeCandidate.sources.length > 0 ? (
              <div className="text-[11px] text-[#94A3B8] dark:text-slate-400 truncate">
                المصدر: {activeCandidate.sources.map((s) => s.name).join(' · ')}
              </div>
            ) : null}

            {/* Action Buttons */}
            <div className="flex items-center justify-between gap-1.5 pt-0.5">
              <button
                type="button"
                onClick={handleDismissCard}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap"
              >
                <Check className="w-3.5 h-3.5" />
                <span>تم التذكّر</span>
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={loadingNext}
                  onClick={() =>
                    void fireReminder({
                      isManual: true,
                      excludeMeaningId: activeCandidate.meaning.id,
                    })
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#111827] dark:text-slate-200 bg-[#F4F6F9] dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-[#E2E8F0] dark:border-slate-700 rounded-lg transition-colors whitespace-nowrap"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingNext ? 'animate-spin' : ''}`} />
                  <span>كلمة أخرى</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDetailsItem(activeCandidate.item)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#64748B] dark:text-slate-300 hover:text-[#111827] dark:hover:text-white border border-[#E2E8F0] dark:border-slate-700 rounded-lg transition-colors whitespace-nowrap"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>التفاصيل</span>
                </button>
              </div>
            </div>
          </div>
        </aside>
      ) : null}

      <WordDetailsModal
        open={Boolean(detailsItem)}
        userId={userId}
        item={detailsItem}
        settings={settings}
        onClose={() => setDetailsItem(null)}
        onUpdated={(updatedItem) => {
          if (updatedItem) {
            setDetailsItem(updatedItem);
            setActiveCandidate((prev) =>
              prev && prev.item.word.id === updatedItem.word.id
                ? {
                    ...prev,
                    item: updatedItem,
                    meaning:
                      updatedItem.meanings.find((m) => m.id === prev.meaning.id) ??
                      updatedItem.meanings[0] ??
                      prev.meaning,
                  }
                : prev
            );
          }
          dirtyRef.current = true;
          onWordUpdated?.();
        }}
        onOpenGrammarLesson={onOpenGrammarLesson}
      />

      {previewImgOpen && activeCandidate?.meaning.imageUrl ? (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-xs"
          onClick={() => setPreviewImgOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            onClick={() => setPreviewImgOpen(false)}
            aria-label="إغلاق معاينة الصورة"
            className="absolute top-4 left-4 p-2 rounded-full bg-slate-900/80 text-white hover:bg-slate-800 border border-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={buildImageProxyUrl(activeCandidate.meaning.imageUrl)}
            alt={activeCandidate.meaning.arabicTranslation}
            referrerPolicy="no-referrer"
            onClick={(e) => e.stopPropagation()}
            className="max-w-[92vw] max-h-[88vh] w-auto h-auto object-contain rounded-xl bg-white dark:bg-slate-900 shadow-2xl border border-slate-700"
          />
        </div>
      ) : null}
    </>
  );
}
