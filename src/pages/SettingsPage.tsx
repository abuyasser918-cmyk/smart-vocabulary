import {
  AlertTriangle,
  BellRing,
  Brain,
  Check,
  Database,
  Laptop,
  Loader2,
  Moon,
  Power,
  RefreshCw,
  RotateCcw,
  Send,
  Smartphone,
  Sun,
  Tablet,
  Trash2,
  Volume2,
  Wifi,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { DEFAULT_FSRS_CONFIG } from '../db/schemaMap';
import {
  deletePushDeviceApi,
  getPushStatusApi,
  runPushCronNowApi,
  sendTestPushApi,
  testGeminiConnectionApi,
  togglePushDeviceApi,
  updatePushScheduleConfigApi,
  type PushDevicePlatform,
  type PushStatusApiResponse,
} from '../services/apiClient';
import { createInitialLearningState, previewReviewIntervals } from '../services/fsrsService';
import {
  getAllAvailableVoices,
  getVoicesForLanguage,
  speakText,
  type AvailableVoice,
} from '../services/speechService';
import { AndroidLocalNotificationsCard } from '../components/AndroidLocalNotificationsCard';
import { isNativeAndroidApp } from '../services/nativeNotificationsService';
import { PWAInstallButton } from '../components/PWAInstallButton';
import {
  detectCurrentDeviceInfo,
  getBrowserNotificationPermission,
  getPWANotificationDiagnostics,
  getTadhakkurPrefs,
  hasSavedTadhakkurPrefs,
  requestBrowserNotificationPermission,
  saveTadhakkurPrefs,
  subscribeCurrentDeviceToWebPush,
  syncTadhakkurCandidatesToPushServer,
  TADHAKKUR_INTERVAL_OPTIONS,
  TADHAKKUR_PREFS_EVENT,
  TADHAKKUR_QUEUE_SYNCED_EVENT,
  triggerTadhakkurNow,
  type TadhakkurPrefs,
  type TadhakkurScopeMode,
} from '../services/tadhakkurService';
import {
  fetchTodayWordsForReminder,
  fetchWeakAndHardWordsForReminder,
  resetAllStudyProgress,
  saveAppSettings,
} from '../services/vocabRepository';
import type {
  AppSettings,
  FsrsUserConfig,
  GeminiModelId,
  ProficiencyLevel,
  ThemeMode,
} from '../types/vocab';

interface SettingsPageProps {
  settings: AppSettings;
  onSettingsUpdated: (next: AppSettings) => void;
  onOpenMigration?: () => void;
  onStudyProgressReset?: () => void;
}

const GEMINI_MODEL_OPTIONS: Array<{ id: GeminiModelId; label: string; note: string }> = [
  {
    id: 'openrouter/free',
    label: 'OpenRouter · التوجيه المجاني التلقائي (openrouter/free)',
    note: 'مجاني عبر OpenRouter (يتطلب OPENROUTER_API_KEY)',
  },
  {
    id: 'google/gemma-4-31b-it:free',
    label: 'OpenRouter · Gemma 4 31B (مجاني)',
    note: 'الأدق للألمانية والعربية وJSON مجانًا (يتطلب OPENROUTER_API_KEY)',
  },
  {
    id: 'google/gemma-4-26b-a4b-it:free',
    label: 'OpenRouter · Gemma 4 26B A4B (مجاني)',
    note: 'أسرع وأخف من Gemma 4 31B مع دقة عالية وJSON صارم (يتطلب OPENROUTER_API_KEY)',
  },
  {
    id: 'z-ai/glm-5.3:free',
    label: 'OpenRouter · Z.ai GLM 5.3 (مجاني)',
    note: 'نموذج رائد للاستدلال اللغوي والقواعد والقصص مجانًا (يتطلب OPENROUTER_API_KEY)',
  },
  {
    id: 'nvidia/nemotron-3.5-lightning:free',
    label: 'OpenRouter · NVIDIA Nemotron 3.5 Lightning (مجاني)',
    note: 'مجاني وسريع من NVIDIA عبر OpenRouter (يتطلب OPENROUTER_API_KEY)',
  },
  {
    id: 'nvidia/nemotron-3.5-super-vl:free',
    label: 'OpenRouter · NVIDIA Nemotron 3.5 Super VL (مجاني)',
    note: 'مجاني عالي الدقة من NVIDIA عبر OpenRouter (يتطلب OPENROUTER_API_KEY)',
  },
  {
    id: 'nvidia/nemotron-3-ultra-550b-a55b:free',
    label: 'OpenRouter · NVIDIA Nemotron 3 Ultra (مجاني — غير متاح مؤقتًا)',
    note: 'خادم NVIDIA المجاني لهذا النموذج متوقف حاليًا (404) — استخدم Nemotron 3.5 Lightning أو Super VL أو Gemma 4 31B',
  },
  {
    id: 'openai/gpt-oss-120b',
    label: 'Groq · GPT-OSS 120B (الافتراضي مع Groq)',
    note: 'دقة لغوية عالية وسرعة فائقة (يتطلب GROQ_API_KEY)',
  },
  {
    id: 'openai/gpt-oss-20b',
    label: 'Groq · GPT-OSS 20B',
    note: 'استجابة فورية وخفيفة (يتطلب GROQ_API_KEY)',
  },
  {
    id: 'gemini-4-hydrogen',
    label: 'Gemini 4 Hydrogen (الافتراضي)',
    note: 'متوازن ومناسب للحصة المجانية',
  },
  {
    id: 'gemini-3.1-flash-lite',
    label: 'Gemini 3.1 Flash Lite',
    note: 'خفيف وسريع جدًا للمعالجة اليومية',
  },
];

const LEVELS: ProficiencyLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export function SettingsPage({
  settings,
  onSettingsUpdated,
  onOpenMigration,
  onStudyProgressReset,
}: SettingsPageProps) {
  const [draft, setDraft] = useState<AppSettings>(settings);
  const [voices, setVoices] = useState<AvailableVoice[]>([]);
  const [saving, setSaving] = useState(false);
  const [testingConn, setTestingConn] = useState(false);
  const [connStatus, setConnStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [speechNote, setSpeechNote] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [resetIncludeGrammar, setResetIncludeGrammar] = useState(false);
  const [resettingProgress, setResettingProgress] = useState(false);
  const [resetFeedback, setResetFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [tadhakkurPrefs, setTadhakkurPrefs] = useState<TadhakkurPrefs>(() =>
    getTadhakkurPrefs(settings.userId)
  );
  const [notifPermission, setNotifPermission] = useState(() =>
    getBrowserNotificationPermission()
  );
  const pwaDiagnostics = useMemo(() => getPWANotificationDiagnostics(), []);
  const currentDeviceInfo = useMemo(() => detectCurrentDeviceInfo(), []);
  const [customDeviceName, setCustomDeviceName] = useState(() => currentDeviceInfo.defaultName);
  const [pushStatus, setPushStatus] = useState<PushStatusApiResponse | null>(null);
  const [pushLoading, setPushLoading] = useState(false);
  const [pushActionLoading, setPushActionLoading] = useState(false);
  const [pushFeedback, setPushFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const loadPushStatus = useCallback(async () => {
    if (!settings.userId) return;
    setPushLoading(true);
    try {
      const status = await getPushStatusApi();
      setPushStatus(status);
      if (status.ready && status.accountStatus?.config) {
        const remoteCfg = status.accountStatus.config;
        const hasLocal = hasSavedTadhakkurPrefs(settings.userId);
        const local = getTadhakkurPrefs(settings.userId);
        const remoteUpdatedMs = Date.parse(remoteCfg.updatedAt || '');
        const localUpdatedMs = Number(local.updatedAtMs ?? 0);
        const remoteSound =
          typeof remoteCfg.soundEnabled === 'boolean' ? remoteCfg.soundEnabled : local.soundEnabled;
        const differs =
          local.enabled !== remoteCfg.enabled ||
          local.intervalMinutes !== remoteCfg.intervalMinutes ||
          local.scope !== remoteCfg.scope ||
          local.soundEnabled !== remoteSound;

        if (differs) {
          const remoteIsStrictlyNewer =
            Number.isFinite(remoteUpdatedMs) &&
            localUpdatedMs > 0 &&
            remoteUpdatedMs > localUpdatedMs;
          if (!hasLocal || remoteIsStrictlyNewer) {
            const synced = saveTadhakkurPrefs(settings.userId, {
              ...local,
              enabled: remoteCfg.enabled,
              intervalMinutes: remoteCfg.intervalMinutes,
              scope: remoteCfg.scope,
              soundEnabled: remoteSound,
              updatedAtMs: Number.isFinite(remoteUpdatedMs) ? remoteUpdatedMs : Date.now(),
            });
            setTadhakkurPrefs(synced);
          } else {
            // Preserve the user's local choice (e.g. 'today') and push it up to the server
            void updatePushScheduleConfigApi({
              enabled: local.enabled,
              intervalMinutes: local.intervalMinutes,
              scope: local.scope,
              soundEnabled: local.soundEnabled,
            })
              .then((res) => {
                setPushStatus((prev) =>
                  prev && prev.accountStatus
                    ? { ...prev, accountStatus: { ...prev.accountStatus, config: res.config } }
                    : prev
                );
              })
              .catch(() => {
                // Non-fatal background sync
              });
          }
        }
      }
    } catch {
      // Keep local Tadhakkur functional if status endpoint is unreachable
    } finally {
      setPushLoading(false);
    }
  }, [settings.userId]);

  useEffect(() => {
    setDraft(settings);
    setTadhakkurPrefs(getTadhakkurPrefs(settings.userId));
    setNotifPermission(getBrowserNotificationPermission());
    void loadPushStatus();
  }, [settings, loadPushStatus]);

  useEffect(() => {
    const syncPrefs = () => {
      setTadhakkurPrefs(getTadhakkurPrefs(settings.userId));
    };
    const onQueueSynced = (ev: Event) => {
      const detail = (ev as CustomEvent<{
        userId?: string;
        syncedCount?: number;
        updatedAt?: string;
      }>).detail;
      if (detail?.userId && detail.userId !== settings.userId) return;
      setPushStatus((prev) =>
        prev && prev.accountStatus
          ? {
              ...prev,
              accountStatus: {
                ...prev.accountStatus,
                reminderQueueCount: detail?.syncedCount ?? prev.accountStatus.reminderQueueCount,
                reminderQueueUpdatedAt:
                  detail?.updatedAt ?? prev.accountStatus.reminderQueueUpdatedAt,
              },
            }
          : prev
      );
    };
    window.addEventListener(TADHAKKUR_PREFS_EVENT, syncPrefs);
    window.addEventListener(TADHAKKUR_QUEUE_SYNCED_EVENT, onQueueSynced);
    return () => {
      window.removeEventListener(TADHAKKUR_PREFS_EVENT, syncPrefs);
      window.removeEventListener(TADHAKKUR_QUEUE_SYNCED_EVENT, onQueueSynced);
    };
  }, [settings.userId]);

  useEffect(() => {
    const loadVoices = () => {
      const langVoices = getVoicesForLanguage(draft.speechLanguage);
      setVoices(langVoices.length > 0 ? langVoices : getAllAvailableVoices());
    };
    loadVoices();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window && typeof window.speechSynthesis.addEventListener === 'function') {
      window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
      return () => window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
    }
    return undefined;
  }, [draft.speechLanguage]);

  const handleSave = async (nextSettings = draft) => {
    setSaving(true);
    setSaveMessage(null);
    const normalizedSessionMax = Math.round(
      Math.min(50, Math.max(5, Number(nextSettings.fsrsConfig?.sessionMaxQuestions ?? 20)))
    );
    const normalizedNewWords = Math.round(
      Math.min(200, Math.max(1, Number(nextSettings.fsrsConfig?.newWordsPerDay ?? 20)))
    );
    const normalized: AppSettings = {
      ...nextSettings,
      fsrsConfig: {
        requestRetention: Math.round(
          Math.min(0.97, Math.max(0.7, Number(nextSettings.fsrsConfig?.requestRetention ?? 0.9))) * 100
        ) / 100,
        maximumInterval: Math.round(
          Math.min(3650, Math.max(30, Number(nextSettings.fsrsConfig?.maximumInterval ?? 365)))
        ),
        enableFuzz: Boolean(nextSettings.fsrsConfig?.enableFuzz ?? true),
        enableShortTerm: Boolean(nextSettings.fsrsConfig?.enableShortTerm ?? true),
        sessionMaxQuestions: normalizedSessionMax,
        newWordsPerDay: normalizedNewWords,
        topicsSessionMaxQuestions: Math.round(
          Math.min(
            50,
            Math.max(
              5,
              Number(nextSettings.fsrsConfig?.topicsSessionMaxQuestions ?? normalizedSessionMax)
            )
          )
        ),
        topicsNewWordsPerDay: Math.round(
          Math.min(
            200,
            Math.max(
              1,
              Number(nextSettings.fsrsConfig?.topicsNewWordsPerDay ?? normalizedNewWords)
            )
          )
        ),
      },
    };
    setDraft(normalized);
    try {
      await saveAppSettings(normalized);
      onSettingsUpdated(normalized);
      setSaveMessage('تم حفظ الإعدادات بنجاح.');
    } catch (err) {
      setConnStatus({
        type: 'error',
        message: err instanceof Error ? err.message : 'تعذر حفظ الإعدادات.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleTestConnection = async () => {
    setTestingConn(true);
    setConnStatus(null);
    try {
      const res = await testGeminiConnectionApi(draft.aiModel);
      setConnStatus({
        type: 'success',
        message: `الاتصال يعمل بنجاح مع ${res.model} (زمن الاستجابة: ${res.latencyMs} مللي ثانية).`,
      });
    } catch (err) {
      setConnStatus({
        type: 'error',
        message: err instanceof Error ? err.message : 'تعذر الاتصال بخدمة Gemini.',
      });
    } finally {
      setTestingConn(false);
    }
  };

  const handleTestVoice = () => {
    const sample = draft.speechLanguage.startsWith('de')
      ? 'Guten Tag! Ich lerne heute neue deutsche Wörter.'
      : 'Hallo! Willkommen.';
    const res = speakText({
      text: sample,
      lang: draft.speechLanguage,
      voiceName: draft.voiceName,
      rate: draft.speechRate,
    });
    setSpeechNote(res.warning ?? null);
  };

  const handleThemeSwitch = (theme: ThemeMode) => {
    const updated = { ...draft, theme };
    setDraft(updated);
    void handleSave(updated);
  };

  const updateTadhakkur = (patch: Partial<TadhakkurPrefs>) => {
    const saved = saveTadhakkurPrefs(draft.userId, {
      ...tadhakkurPrefs,
      ...patch,
      updatedAtMs: Date.now(),
    });
    setTadhakkurPrefs(saved);

    const scheduleChanged =
      patch.enabled !== undefined ||
      patch.intervalMinutes !== undefined ||
      patch.scope !== undefined ||
      patch.soundEnabled !== undefined;
    if (scheduleChanged) {
      void updatePushScheduleConfigApi({
        enabled: saved.enabled,
        intervalMinutes: saved.intervalMinutes,
        scope: saved.scope,
        soundEnabled: saved.soundEnabled,
      })
        .then((res) => {
          setPushStatus((prev) =>
            prev && prev.accountStatus
              ? { ...prev, accountStatus: { ...prev.accountStatus, config: res.config } }
              : prev
          );
        })
        .catch(() => {
          // Non-fatal background sync (local prefs remain authoritative)
        });
    }
  };

  const handleToggleTadhakkurEnabled = async (nextEnabled: boolean) => {
    updateTadhakkur({ enabled: nextEnabled });
    if (
      nextEnabled &&
      tadhakkurPrefs.browserNotifications &&
      getBrowserNotificationPermission() === 'default'
    ) {
      const perm = await requestBrowserNotificationPermission();
      setNotifPermission(perm);
    }
  };

  const handleEnableBrowserPermission = async () => {
    const perm = await requestBrowserNotificationPermission();
    setNotifPermission(perm);
    if (perm === 'granted') {
      updateTadhakkur({ browserNotifications: true });
    }
  };

  const handleTestTadhakkurNow = async () => {
    if (
      tadhakkurPrefs.browserNotifications &&
      getBrowserNotificationPermission() === 'default'
    ) {
      const perm = await requestBrowserNotificationPermission();
      setNotifPermission(perm);
    }
    triggerTadhakkurNow();
  };

  const handleRegisterCurrentDevice = async () => {
    if (!pushStatus?.vapidPublicKey) {
      setPushFeedback({
        type: 'error',
        message: 'مفتاح VAPID_PUBLIC_KEY غير مضبوط على الخادم بعد.',
      });
      return;
    }
    setPushActionLoading(true);
    setPushFeedback(null);
    try {
      const result = await subscribeCurrentDeviceToWebPush({
        vapidPublicKey: pushStatus.vapidPublicKey,
        customDeviceName,
      });
      setNotifPermission(getBrowserNotificationPermission());
      setPushStatus((prev) =>
        prev
          ? {
              ...prev,
              accountStatus: {
                config: result.config,
                devices: result.devices,
                maxDevices: result.maxDevices,
                lastDispatch: prev.accountStatus?.lastDispatch ?? null,
                reminderQueueCount: prev.accountStatus?.reminderQueueCount ?? 0,
                reminderQueueUpdatedAt: prev.accountStatus?.reminderQueueUpdatedAt ?? null,
              },
            }
          : prev
      );
      setPushFeedback({
        type: 'success',
        message: `تم تسجيل «${result.registeredDevice.deviceName}» في إشعارات الخلفية بنجاح (${result.devices.length}/${result.maxDevices} أجهزة).`,
      });
    } catch (err) {
      setPushFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'تعذر تسجيل هذا الجهاز في Web Push.',
      });
    } finally {
      setPushActionLoading(false);
    }
  };

  const handleToggleRegisteredDevice = async (deviceId: string, nextEnabled: boolean) => {
    setPushActionLoading(true);
    setPushFeedback(null);
    try {
      const res = await togglePushDeviceApi({ deviceId, enabled: nextEnabled });
      setPushStatus((prev) =>
        prev && prev.accountStatus
          ? { ...prev, accountStatus: { ...prev.accountStatus, devices: res.devices } }
          : prev
      );
    } catch (err) {
      setPushFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'تعذر تحديث حالة الجهاز.',
      });
    } finally {
      setPushActionLoading(false);
    }
  };

  const handleDeleteRegisteredDevice = async (deviceId: string, deviceName: string) => {
    setPushActionLoading(true);
    setPushFeedback(null);
    try {
      const res = await deletePushDeviceApi({ deviceId });
      setPushStatus((prev) =>
        prev && prev.accountStatus
          ? { ...prev, accountStatus: { ...prev.accountStatus, devices: res.devices } }
          : prev
      );
      setPushFeedback({
        type: 'success',
        message: `تم حذف الجهاز «${deviceName}» من قائمة الإشعارات.`,
      });
    } catch (err) {
      setPushFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'تعذر حذف الجهاز.',
      });
    } finally {
      setPushActionLoading(false);
    }
  };

  const handleSyncWordsForBackgroundPush = async () => {
    if (!settings.userId) return;
    setPushActionLoading(true);
    setPushFeedback(null);
    try {
      const res =
        tadhakkurPrefs.scope === 'today'
          ? await fetchTodayWordsForReminder({
              userId: settings.userId,
              newWordsPerDay: draft.fsrsConfig.newWordsPerDay,
              sessionMaxQuestions: draft.fsrsConfig.sessionMaxQuestions,
              maxItems: 5000,
            })
          : await fetchWeakAndHardWordsForReminder({
              userId: settings.userId,
              scopeMode: tadhakkurPrefs.scope,
              maxItems: 100,
              forceRefresh: true,
            });
      const synced = await syncTadhakkurCandidatesToPushServer({
        userId: settings.userId,
        scope: tadhakkurPrefs.scope,
        candidates: res.candidates,
        force: true,
      });
      setPushFeedback({
        type: 'success',
        message:
          synced.syncedCount > 0
            ? tadhakkurPrefs.scope === 'today'
              ? `تمت مزامنة ${synced.syncedCount} كلمة من قائمة اليوم مع صورها وتفاصيلها لإشعارات الخلفية.`
              : `تمت مزامنة ${synced.syncedCount} كلمة ضعيفة وصعبة مع صورها وتفاصيلها لإشعارات الخلفية.`
            : tadhakkurPrefs.scope === 'today'
            ? 'لا توجد كلمات في قائمة اليوم حاليًا لمزامنتها.'
            : 'لا توجد كلمات ضعيفة أو صعبة حاليًا في النطاق المحدد لمزامنتها.',
      });
    } catch (err) {
      setPushFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'تعذر مزامنة كلمات الخلفية الآن.',
      });
    } finally {
      setPushActionLoading(false);
    }
  };

  const handleSendWebPushTest = async (targetDeviceId?: string) => {
    setPushActionLoading(true);
    setPushFeedback(null);
    try {
      const res = await sendTestPushApi({ deviceId: targetDeviceId });
      setPushStatus((prev) =>
        prev && prev.accountStatus
          ? { ...prev, accountStatus: { ...prev.accountStatus, devices: res.devices } }
          : prev
      );
      setPushFeedback({
        type: res.sentCount > 0 ? 'success' : 'error',
        message:
          res.sentCount > 0
            ? res.sentWithCard
              ? `تم إرسال إشعار كلمة (مع التفاصيل والصورة) إلى ${res.sentCount} جهاز${res.failedCount > 0 ? ` (تعذر إرسال ${res.failedCount})` : ''}.`
              : `تم إرسال إشعار تجربة Web Push إلى ${res.sentCount} جهاز. اضغط «مزامنة الكلمات الآن» لإرسال الكلمات بصورها.`
            : 'تعذر وصول إشعار التجربة إلى الأجهزة المستهدفة. تحقق من تفاصيل الجهاز في القائمة.',
      });
    } catch (err) {
      setPushFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'تعذر إرسال إشعار التجربة عبر Web Push.',
      });
    } finally {
      setPushActionLoading(false);
    }
  };

  const handleRunCronNow = async () => {
    setPushActionLoading(true);
    setPushFeedback(null);
    try {
      const res = await runPushCronNowApi();
      await loadPushStatus();
      setPushFeedback({
        type: !res.skipped && (res.sentCount ?? 0) > 0 ? 'success' : 'error',
        message: !res.skipped
          ? `تم تشغيل دورة الخلفية الآن (${res.dubaiTime} بتوقيت الإمارات) وأُرسل الإشعار إلى ${res.sentCount ?? 0} جهاز.`
          : `تم تخطي الدورة (${res.reason || 'غير متاح'}).`,
      });
    } catch (err) {
      setPushFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'تعذر تشغيل دورة الخلفية الآن.',
      });
    } finally {
      setPushActionLoading(false);
    }
  };

  const fsrs = draft.fsrsConfig ?? DEFAULT_FSRS_CONFIG;

  const updateFsrs = (patch: Partial<FsrsUserConfig>) => {
    setDraft((prev) => ({
      ...prev,
      fsrsConfig: {
        ...(prev.fsrsConfig ?? DEFAULT_FSRS_CONFIG),
        ...patch,
      },
    }));
  };

  const applyFsrsPreset = (preset: 'balanced' | 'intensive' | 'relaxed') => {
    if (preset === 'intensive') {
      updateFsrs({
        requestRetention: 0.94,
        maximumInterval: 180,
        enableFuzz: true,
        enableShortTerm: true,
        sessionMaxQuestions: 30,
        newWordsPerDay: 25,
        topicsSessionMaxQuestions: 30,
        topicsNewWordsPerDay: 25,
      });
    } else if (preset === 'relaxed') {
      updateFsrs({
        requestRetention: 0.85,
        maximumInterval: 730,
        enableFuzz: true,
        enableShortTerm: true,
        sessionMaxQuestions: 15,
        newWordsPerDay: 10,
        topicsSessionMaxQuestions: 15,
        topicsNewWordsPerDay: 10,
      });
    } else {
      updateFsrs({ ...DEFAULT_FSRS_CONFIG });
    }
  };

  const liveIntervalPreview = useMemo(() => {
    const sampleState = createInitialLearningState({
      userId: draft.userId || 'preview',
      wordId: 'w_preview',
      meaningId: 'm_preview',
    });
    return previewReviewIntervals(sampleState, new Date(), fsrs);
  }, [draft.userId, fsrs]);

  const handleConfirmResetProgress = async () => {
    if (!settings.userId) return;
    setResettingProgress(true);
    setResetFeedback(null);
    setSaveMessage(null);
    try {
      const result = await resetAllStudyProgress({
        userId: settings.userId,
        includeGrammarProgress: resetIncludeGrammar,
      });
      setResetModalOpen(false);
      setResetIncludeGrammar(false);
      setResetFeedback({
        type: 'success',
        message: result.grammarReset
          ? `تمت إعادة ضبط تقدم المذاكرة والقواعد بنجاح (${result.resetMeanings} معنى). جميع الكلمات والمجلدات والموضوعات محفوظة كما هي.`
          : `تمت إعادة ضبط تقدم المذاكرة بنجاح (${result.resetMeanings} معنى). يمكنك الآن البدء من جديد مع بقاء جميع الكلمات والمجلدات والموضوعات محفوظة.`,
      });
      onStudyProgressReset?.();
    } catch (err) {
      setResetFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'تعذر إعادة ضبط تقدم المذاكرة.',
      });
    } finally {
      setResettingProgress(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold text-[#111827] dark:text-slate-100">
            الإعدادات
          </h1>
          <p className="text-sm text-[#64748B] dark:text-slate-400">
            إعدادات الذكاء الاصطناعي واللغة والنطق والمظهر. يتم حفظ الإعدادات غير السرية في قاعدة البيانات تلقائيًا.
          </p>
        </div>
        <PWAInstallButton />
      </div>

      {saveMessage ? (
        <div className="p-3.5 rounded-lg bg-[#ECFDF5] dark:bg-emerald-950/40 border border-[#A7F3D0] dark:border-emerald-800 text-sm text-[#059669] dark:text-emerald-300">
          {saveMessage}
        </div>
      ) : null}

      {/* 1. AI Settings */}
      <section className="bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-xl p-6 space-y-4">
        <div className="space-y-1">
          <h2 className="text-base font-bold text-[#111827] dark:text-slate-100">
            إعدادات الذكاء الاصطناعي
          </h2>
          <p className="text-xs text-[#64748B] dark:text-slate-400">
            تُدار بيانات الاعتماد ومفتاح API بأمان على الخادم دون إدخالها في المتصفح.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              النموذج المستخدم
            </label>
            <select
              value={draft.aiModel}
              onChange={(e) =>
                setDraft({ ...draft, aiModel: e.target.value as GeminiModelId })
              }
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            >
              {GEMINI_MODEL_OPTIONS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label} — {m.note}
                </option>
              ))}
            </select>
          </div>

          <div>
            <button
              type="button"
              onClick={() => void handleTestConnection()}
              disabled={testingConn}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold bg-slate-800 dark:bg-slate-700 hover:bg-slate-900 text-white rounded-lg disabled:opacity-60 whitespace-nowrap"
            >
              {testingConn ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wifi className="w-4 h-4" />}
              <span>اختبار الاتصال بالذكاء الاصطناعي</span>
            </button>
          </div>
        </div>

        {connStatus ? (
          <div
            className={`p-3.5 rounded-lg border text-xs ${
              connStatus.type === 'success'
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                : 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300'
            }`}
          >
            {connStatus.message}
          </div>
        ) : null}
      </section>

      {/* 2. Language & Proficiency Level */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
          إعدادات اللغة والمستوى اللغوي
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              لغة التعلم
            </label>
            <select
              value={draft.learningLanguage}
              onChange={(e) => setDraft({ ...draft, learningLanguage: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
            >
              <option value="de">الألمانية (Deutsch)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              لغة الترجمة
            </label>
            <select
              value={draft.translationLanguage}
              onChange={(e) => setDraft({ ...draft, translationLanguage: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
            >
              <option value="ar">العربية</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              المستوى اللغوي لتوليد الجمل
            </label>
            <select
              value={draft.proficiencyLevel}
              onChange={(e) =>
                setDraft({ ...draft, proficiencyLevel: e.target.value as ProficiencyLevel })
              }
              className="w-full px-3 py-2 text-sm font-latin bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
            >
              {LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* 3. Speech Settings */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <div className="space-y-1">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            إعدادات النطق الصوتي (Web Speech API)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            يعمل مباشرة عبر المتصفح دون ملفات صوتية أو مفاتيح إضافية.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              لغة النطق
            </label>
            <select
              dir="ltr"
              value={draft.speechLanguage}
              onChange={(e) => setDraft({ ...draft, speechLanguage: e.target.value })}
              className="w-full px-3 py-2 text-sm font-latin bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
            >
              <option value="de-DE">de-DE (الألمانية - ألمانيا)</option>
              <option value="de-AT">de-AT (الألمانية - النمسا)</option>
              <option value="de-CH">de-CH (الألمانية - سويسرا)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              الصوت المتاح على الجهاز
            </label>
            <select
              dir="ltr"
              value={draft.voiceName}
              onChange={(e) => setDraft({ ...draft, voiceName: e.target.value })}
              className="w-full px-3 py-2 text-sm font-latin bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
            >
              <option value="">الصوت الافتراضي للنظام</option>
              {voices.map((v) => (
                <option key={v.voiceURI} value={v.name}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              سرعة النطق (<span className="font-mono-num">{draft.speechRate.toFixed(2)}x</span>)
            </label>
            <input
              type="range"
              min="0.5"
              max="1.5"
              step="0.05"
              value={draft.speechRate}
              onChange={(e) => setDraft({ ...draft, speechRate: Number(e.target.value) })}
              className="w-full accent-[#2563EB] mt-2"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleTestVoice}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-lg whitespace-nowrap"
          >
            <Volume2 className="w-4 h-4" />
            <span>تجربة الصوت</span>
          </button>
          {speechNote ? (
            <span className="text-xs text-amber-700 dark:text-amber-400">{speechNote}</span>
          ) : null}
        </div>
      </section>

      {/* 4. Theme Settings */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
          المظهر
        </h2>
        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
          <button
            type="button"
            onClick={() => handleThemeSwitch('light')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              draft.theme === 'light'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <Sun className="w-4 h-4" />
            <span>الوضع النهاري</span>
          </button>
          <button
            type="button"
            onClick={() => handleThemeSwitch('dark')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              draft.theme === 'dark'
                ? 'bg-slate-900 text-slate-100 shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <Moon className="w-4 h-4" />
            <span>الوضع الليلي</span>
          </button>
        </div>
      </section>

      {/* 4.5. Tadhakkur Notifications Settings */}
      <section className="bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2">
              <BellRing className="w-5 h-5 text-[#2563EB] dark:text-blue-400" />
              <h2 className="text-base font-bold text-[#111827] dark:text-slate-100">
                نظام إشعارات «تذكّر»
              </h2>
            </div>
            <p className="text-xs text-[#64748B] dark:text-slate-400 leading-relaxed">
              يرسل لك إشعارًا دوريًا بعنوان «تذكّر هذه الكلمة» مع كافة التفاصيل (الأداة، الترجمة، الجمع والمفرد، وجملة المثال) للكلمات الضعيفة والصعبة أو لجميع كلمات اليوم مهما كان عددها طوال اليوم ما عدا وقت الحظر (12:00 منتصف الليل – 07:00 صباحًا بتوقيت الإمارات).
            </p>
          </div>

          <button
            type="button"
            onClick={() => void handleToggleTadhakkurEnabled(!tadhakkurPrefs.enabled)}
            className={`px-4 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
              tadhakkurPrefs.enabled
                ? 'bg-[#2563EB] border-[#2563EB] text-white hover:bg-blue-700'
                : 'bg-white dark:bg-slate-900 border-[#E2E8F0] dark:border-slate-700 text-[#64748B] dark:text-slate-300 hover:border-[#2563EB]'
            }`}
          >
            {tadhakkurPrefs.enabled ? 'الإشعارات مفعّلة' : 'الإشعارات متوقفة'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="text-xs font-semibold text-[#111827] dark:text-slate-200">
              تكرار الإشعار
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {TADHAKKUR_INTERVAL_OPTIONS.map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => updateTadhakkur({ intervalMinutes: mins })}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                    tadhakkurPrefs.intervalMinutes === mins
                      ? 'border-[#2563EB] bg-[#EFF6FF] dark:bg-blue-950/40 text-[#2563EB] dark:text-blue-300'
                      : 'border-[#E2E8F0] dark:border-slate-700 text-[#64748B] dark:text-slate-300 hover:border-[#2563EB]'
                  }`}
                >
                  {mins === 2 ? 'كل دقيقتين (الافتراضي)' : `كل ${mins} د`}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-[#111827] dark:text-slate-200">
              نطاق كلمات التذكير
            </div>
            <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F4F6F9] dark:bg-slate-950 border border-[#E2E8F0] dark:border-slate-800 rounded-lg">
              {(
                [
                  { id: 'active', label: 'الأقسام قيد المذاكرة' },
                  { id: 'all', label: 'جميع الأقسام' },
                  { id: 'today', label: 'كلمات اليوم (الكل)' },
                ] as Array<{ id: TadhakkurScopeMode; label: string }>
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => updateTadhakkur({ scope: opt.id })}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                    tadhakkurPrefs.scope === opt.id
                      ? 'bg-[#111827] dark:bg-[#2563EB] text-white'
                      : 'text-[#64748B] dark:text-slate-400 hover:text-[#111827] dark:hover:text-slate-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-[#64748B] dark:text-slate-400 leading-relaxed">
              {tadhakkurPrefs.scope === 'today'
                ? 'يشمل جميع كلمات اليوم مهما كان عددها وحالتها (ضعيفة، صعبة، جيدة، أو جديدة) طوال اليوم عدا 12:00 منتصف الليل – 07:00 صباحًا.'
                : tadhakkurPrefs.scope === 'active'
                ? 'يشمل الكلمات الضعيفة والصعبة فقط من الأقسام قيد المذاكرة.'
                : 'يشمل الكلمات الضعيفة والصعبة فقط من جميع الأقسام.'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="flex items-start gap-3 p-3.5 rounded-lg border border-[#E2E8F0] dark:border-slate-800 bg-[#F4F6F9]/70 dark:bg-slate-950/50 cursor-pointer">
            <input
              type="checkbox"
              checked={tadhakkurPrefs.browserNotifications}
              onChange={(e) => {
                const checked = e.target.checked;
                updateTadhakkur({ browserNotifications: checked });
                if (checked && getBrowserNotificationPermission() === 'default') {
                  void handleEnableBrowserPermission();
                }
              }}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB] shrink-0"
            />
            <div className="space-y-0.5">
              <div className="text-xs font-semibold text-[#111827] dark:text-slate-100">
                إشعارات المتصفح والنظام
              </div>
              <div className="text-[11px] text-[#64748B] dark:text-slate-400">
                {notifPermission === 'granted'
                  ? 'مسموح بها — ستصلك إشعارات المتصفح بجانب بطاقة تذكّر داخل البرنامج.'
                  : notifPermission === 'denied'
                  ? 'محظورة من المتصفح حاليًا — ستظهر بطاقة «تذكّر» مباشرة داخل البرنامج.'
                  : notifPermission === 'unsupported'
                  ? 'غير مدعومة في هذا المتصفح — ستظهر بطاقة «تذكّر» داخل البرنامج.'
                  : 'سيطلب المتصفح الإذن لعرض إشعارات النظام بجانب بطاقة البرنامج.'}
              </div>
            </div>
          </label>

          <label className="flex items-start gap-3 p-3.5 rounded-lg border border-[#E2E8F0] dark:border-slate-800 bg-[#F4F6F9]/70 dark:bg-slate-950/50 cursor-pointer">
            <input
              type="checkbox"
              checked={tadhakkurPrefs.soundEnabled}
              onChange={(e) => updateTadhakkur({ soundEnabled: e.target.checked })}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB] shrink-0"
            />
            <div className="space-y-0.5">
              <div className="text-xs font-semibold text-[#111827] dark:text-slate-100">
                صوت التنبيه وإشعارات الهاتف
              </div>
              <div className="text-[11px] text-[#64748B] dark:text-slate-400 leading-relaxed">
                يشغّل صوت التنبيه والاهتزاز الافتراضي للهاتف عند وصول إشعارات الخلفية، بالإضافة إلى نغمة تنبيه عند ظهور البطاقة داخل التطبيق (تأكد من عدم كتم صوت إشعارات التطبيق/المتصفح في إعدادات الهاتف).
              </div>
            </div>
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void handleTestTadhakkurNow()}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#111827] dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap"
            >
              <BellRing className="w-3.5 h-3.5" />
              <span>معاينة إشعار تذكّر الآن</span>
            </button>

            {notifPermission === 'default' ? (
              <button
                type="button"
                onClick={() => void handleEnableBrowserPermission()}
                className="px-3.5 py-2 text-xs font-semibold text-[#2563EB] dark:text-blue-400 border border-[#E2E8F0] dark:border-slate-700 hover:border-[#2563EB] rounded-lg transition-colors whitespace-nowrap"
              >
                السماح بإشعارات المتصفح
              </button>
            ) : null}
          </div>

          <span className="text-[11px] text-[#64748B] dark:text-slate-400">
            يُحفظ ضبط «تذكّر» تلقائيًا على هذا الجهاز.
          </span>
        </div>

        <div className="pt-2 border-t border-[#E2E8F0] dark:border-slate-800 text-[11px] text-[#64748B] dark:text-slate-400 leading-relaxed">
          توافق PWA و Web Push:{' '}
          {pwaDiagnostics.serviceWorkerSupported && pwaDiagnostics.pushManagerSupported
            ? 'Service Worker وواجهة Push API مهيّآن لاستقبال الإشعارات داخل التطبيق المثبّت، بينما يعمل التنبيه الدوري كل ' +
              tadhakkurPrefs.intervalMinutes +
              ' دقيقة أثناء تشغيل التطبيق.'
            : 'تعمل إشعارات «تذكّر» داخل التطبيق تلقائيًا، ويتطلب نظام iOS تثبيت التطبيق أولًا على الشاشة الرئيسية لتفعيل إشعارات النظام (iOS 16.4+).'}
          {pwaDiagnostics.isIOS && !pwaDiagnostics.isStandalone
            ? ' (على iPhone: ثبّت التطبيق عبر Safari ← إضافة إلى الشاشة الرئيسية لتفعيل إشعارات النظام).'
            : ''}
        </div>

        {/* 4.5.a Native Android Local Notifications (renders ONLY inside Capacitor Android APK) */}
        <AndroidLocalNotificationsCard
          userId={settings.userId}
          prefs={tadhakkurPrefs}
          dailySettings={{
            newWordsPerDay: draft.fsrsConfig.newWordsPerDay,
            sessionMaxQuestions: draft.fsrsConfig.sessionMaxQuestions,
          }}
          onSwitchScopeToToday={() => updateTadhakkur({ scope: 'today' })}
        />

        {/* 4.5.b Background Web Push & Multi-Device Management (up to 4 devices) */}
        {(() => {
          const webPushSection = (
        <div className={isNativeAndroidApp() ? 'pt-3 space-y-4' : 'pt-4 border-t border-[#E2E8F0] dark:border-slate-800 space-y-4'}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-[#111827] dark:text-slate-100">
                إشعارات الخلفية والأجهزة (Web Push – حتى 4 أجهزة)
              </h3>
              <p className="text-xs text-[#64748B] dark:text-slate-400 leading-relaxed">
                الجدول التلقائي بتوقيت الإمارات (Asia/Dubai): من{' '}
                <strong className="text-[#111827] dark:text-slate-200">07:00 صباحًا</strong> إلى{' '}
                <strong className="text-[#111827] dark:text-slate-200">12:00 منتصف الليل</strong> (كل{' '}
                <strong className="text-[#111827] dark:text-slate-200">{tadhakkurPrefs.intervalMinutes} د</strong>)، وتصل حتى عند إغلاق التطبيق تمامًا.
              </p>
            </div>

            <button
              type="button"
              disabled={pushLoading}
              onClick={() => void loadPushStatus()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#64748B] dark:text-slate-300 border border-[#E2E8F0] dark:border-slate-700 hover:border-[#2563EB] rounded-lg transition-colors whitespace-nowrap"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${pushLoading ? 'animate-spin' : ''}`} />
              <span>تحديث قائمة الأجهزة</span>
            </button>
          </div>

          {currentDeviceInfo.warningArabic ? (
            <div className="p-3 rounded-lg border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/40 text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
              {currentDeviceInfo.warningArabic}
            </div>
          ) : null}

          {pushStatus && !pushStatus.ready ? (
            <div className="p-3.5 rounded-lg border border-[#E2E8F0] dark:border-slate-800 bg-[#F4F6F9] dark:bg-slate-950 text-xs text-[#64748B] dark:text-slate-300 space-y-1.5 leading-relaxed">
              <div className="font-bold text-[#111827] dark:text-slate-100">
                إعدادات الخادم المطلوبة لتشغيل Web Push في الخلفية:
              </div>
              <div>
                • مفاتيح VAPID:{' '}
                <span className={pushStatus.vapidConfigured ? 'text-[#059669] font-semibold' : 'text-amber-700 dark:text-amber-400 font-semibold'}>
                  {pushStatus.vapidConfigured ? 'جاهز' : 'غير مضبوط (VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY)'}
                </span>
              </div>
              <div>
                • مخزن اشتراكات الأجهزة (Upstash Redis Free):{' '}
                <span
                  className={
                    pushStatus.redisConfigured && !pushStatus.redisTokenReadOnly
                      ? 'text-[#059669] font-semibold'
                      : 'text-amber-700 dark:text-amber-400 font-semibold'
                  }
                >
                  {pushStatus.redisTokenReadOnly
                    ? 'الرمز المضبوط للقراءة فقط (يبدأ بـ gg) — استبدله بالرمز الرئيسي (يبدأ بـ gQ) في إعدادات الأسرار ثم أعد النشر'
                    : pushStatus.redisConfigured
                    ? 'جاهز'
                    : 'غير مضبوط (UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN)'}
                </span>
              </div>
              <div>
                • مفتاح الجدولة (cron-job.org):{' '}
                <span className={pushStatus.cronSecretConfigured ? 'text-[#059669] font-semibold' : 'text-amber-700 dark:text-amber-400 font-semibold'}>
                  {pushStatus.cronSecretConfigured ? 'جاهز' : 'غير مضبوط (PUSH_CRON_SECRET)'}
                </span>
              </div>
            </div>
          ) : null}

          {pushFeedback ? (
            <div
              className={`p-3 rounded-lg border text-xs leading-relaxed ${
                pushFeedback.type === 'success'
                  ? 'bg-[#ECFDF5] dark:bg-emerald-950/40 border-[#A7F3D0] dark:border-emerald-800 text-[#059669] dark:text-emerald-300'
                  : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300'
              }`}
            >
              {pushFeedback.message}
            </div>
          ) : null}

          {/* Register Current Device */}
          <div className="p-3.5 rounded-lg border border-[#E2E8F0] dark:border-slate-800 bg-[#F4F6F9]/70 dark:bg-slate-950/50 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#111827] dark:text-slate-100">
                الجهاز الحالي: {currentDeviceInfo.defaultName} ({currentDeviceInfo.browser})
              </span>
              {pushStatus?.accountStatus ? (
                <span className="font-mono-num text-[11px] font-bold text-[#2563EB] dark:text-blue-400">
                  {pushStatus.accountStatus.devices.length} / {pushStatus.accountStatus.maxDevices} أجهزة مسجلة
                </span>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={customDeviceName}
                onChange={(e) => setCustomDeviceName(e.target.value)}
                maxLength={60}
                placeholder="اسم مميز للجهاز (مثل: iPhone أو Samsung أو Mac)"
                className="flex-1 min-w-[200px] px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-700 rounded-lg text-[#111827] dark:text-slate-100"
              />

              <button
                type="button"
                disabled={pushActionLoading || !pushStatus?.ready || !currentDeviceInfo.pushSupported}
                onClick={() => void handleRegisterCurrentDevice()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap"
              >
                {pushActionLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <BellRing className="w-3.5 h-3.5" />}
                <span>تسجيل / إعادة تسجيل هذا الجهاز</span>
              </button>

              {pushStatus?.ready &&
              pushStatus.accountStatus &&
              pushStatus.accountStatus.devices.length > 0 ? (
                <>
                  <button
                    type="button"
                    disabled={pushActionLoading}
                    onClick={() => void handleSendWebPushTest()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#111827] dark:text-slate-100 bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-700 hover:border-[#2563EB] disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>إرسال تجربة Web Push (كلمة + صورة)</span>
                  </button>

                  <button
                    type="button"
                    disabled={pushActionLoading}
                    onClick={() => void handleSyncWordsForBackgroundPush()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#2563EB] dark:text-blue-400 bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-700 hover:border-[#2563EB] disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>
                      مزامنة الكلمات الآن ({pushStatus.accountStatus.reminderQueueCount ?? 0})
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={pushActionLoading}
                    onClick={() => void handleRunCronNow()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#059669] dark:text-emerald-400 bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-700 hover:border-[#059669] disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap"
                  >
                    <BellRing className="w-3.5 h-3.5" />
                    <span>تشغيل دورة الخلفية الآن</span>
                  </button>
                </>
              ) : null}
            </div>
          </div>

          {/* Registered Devices List */}
          {pushStatus?.accountStatus ? (
            <div className="space-y-2">
              {pushStatus.accountStatus.devices.length === 0 ? (
                <div className="text-xs text-[#64748B] dark:text-slate-400 py-2">
                  لا توجد أجهزة مسجلة لإشعارات الخلفية على هذا الحساب بعد. افتح التطبيق من كل جهاز (iPhone وAndroid Tablet وSamsung وMac) وسجّله بالزر أعلاه.
                </div>
              ) : (
                <div className="divide-y divide-[#E2E8F0] dark:divide-slate-800 border border-[#E2E8F0] dark:border-slate-800 rounded-lg overflow-hidden bg-white dark:bg-slate-900">
                  {pushStatus.accountStatus.devices.map((dev) => {
                    const isThisDevice = dev.deviceId === currentDeviceInfo.deviceId;
                    const PlatformIcon =
                      dev.platform === 'mac'
                        ? Laptop
                        : dev.deviceName.toLowerCase().includes('tablet') ||
                          dev.deviceName.toLowerCase().includes('ipad')
                        ? Tablet
                        : Smartphone;

                    const platformLabel: Record<PushDevicePlatform, string> = {
                      ios: 'iOS',
                      android: 'Android',
                      mac: 'Mac',
                      other: 'متصفح',
                    };

                    return (
                      <div
                        key={dev.deviceId}
                        className="p-3 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <PlatformIcon className="w-4 h-4 text-[#2563EB] dark:text-blue-400 mt-0.5 shrink-0" />
                          <div className="min-w-0 space-y-0.5">
                            <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-[#111827] dark:text-slate-100">
                              <span>{dev.deviceName}</span>
                              <span className="text-[11px] font-medium text-[#64748B] dark:text-slate-400">
                                ({platformLabel[dev.platform]} · {dev.browser})
                              </span>
                              {isThisDevice ? (
                                <span className="text-[11px] font-semibold text-[#059669] dark:text-emerald-400">
                                  · هذا الجهاز
                                </span>
                              ) : null}
                            </div>
                            <div className="text-[11px] text-[#64748B] dark:text-slate-400 flex flex-wrap items-center gap-x-2">
                              <span className={dev.enabled ? 'text-[#059669] dark:text-emerald-400' : 'text-[#94A3B8]'}>
                                {dev.enabled ? 'مفعّل' : 'متوقف مؤقتًا'}
                              </span>
                              {dev.lastSuccessAt ? (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span>
                                    آخر إرسال:{' '}
                                    {new Date(dev.lastSuccessAt).toLocaleString('ar-AE', {
                                      timeZone: 'Asia/Dubai',
                                      hour: '2-digit',
                                      minute: '2-digit',
                                      day: '2-digit',
                                      month: '2-digit',
                                    })}
                                  </span>
                                </>
                              ) : null}
                              {dev.lastError ? (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="text-rose-600 dark:text-rose-400">
                                    آخر ملاحظة: {dev.lastError}
                                  </span>
                                </>
                              ) : null}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={pushActionLoading}
                            onClick={() => void handleToggleRegisteredDevice(dev.deviceId, !dev.enabled)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold rounded-md border transition-colors whitespace-nowrap ${
                              dev.enabled
                                ? 'border-[#E2E8F0] dark:border-slate-700 text-[#64748B] dark:text-slate-300 hover:border-[#2563EB]'
                                : 'border-[#2563EB] bg-[#EFF6FF] dark:bg-blue-950/40 text-[#2563EB] dark:text-blue-300'
                            }`}
                          >
                            <Power className="w-3 h-3" />
                            <span>{dev.enabled ? 'إيقاف' : 'تفعيل'}</span>
                          </button>

                          <button
                            type="button"
                            disabled={pushActionLoading}
                            onClick={() => void handleSendWebPushTest(dev.deviceId)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold rounded-md border border-[#E2E8F0] dark:border-slate-700 text-[#111827] dark:text-slate-200 hover:border-[#2563EB] transition-colors whitespace-nowrap"
                          >
                            <Send className="w-3 h-3" />
                            <span>اختبار</span>
                          </button>

                          <button
                            type="button"
                            disabled={pushActionLoading}
                            onClick={() => void handleDeleteRegisteredDevice(dev.deviceId, dev.deviceName)}
                            aria-label={`حذف ${dev.deviceName}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold rounded-md border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors whitespace-nowrap"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>حذف</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {(() => {
                const isAiStudioProxyHost =
                  typeof window !== 'undefined' && /^ais-(dev|pre)-/i.test(window.location.hostname);
                const cronUrl =
                  typeof window !== 'undefined'
                    ? `${window.location.origin}/api/push/cron`
                    : '/api/push/cron';

                return (
                  <div className="space-y-2">
                    {pushStatus.accountStatus.lastDispatch ? (
                      <div className="text-[11px] text-[#64748B] dark:text-slate-400">
                        آخر دفعة مجدولة من الخادم: الساعة{' '}
                        {pushStatus.accountStatus.lastDispatch.slotTimeLabel} بتوقيت الإمارات — أُرسلت إلى{' '}
                        {pushStatus.accountStatus.lastDispatch.sentCount} جهاز
                        {pushStatus.accountStatus.lastDispatch.removedCount > 0
                          ? ` (تم تنظيف ${pushStatus.accountStatus.lastDispatch.removedCount} اشتراك منتهٍ تلقائيًا)`
                          : ''}
                        .
                      </div>
                    ) : (
                      <div className="p-3 rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/80 dark:bg-amber-950/30 text-[11px] text-amber-900 dark:text-amber-200 leading-relaxed space-y-1.5">
                        <div className="font-bold">
                          تنبيه مهم: لم تصل أي دفعة مجدولة من الخادم في الخلفية حتى الآن
                        </div>
                        <div>
                          نظام التشغيل في الهاتف يُجمّد مؤقت المتصفح تلقائيًا عند ترك التطبيق في الخلفية أو قفل الشاشة، ثم يُظهر التنبيه المتأخر فور فتح التطبيق فقط. لوصول الإشعارات في موعدها أثناء الخلفية يلزم استدعاء مسار الجدولة من <strong dir="ltr">cron-job.org</strong> كل <strong>{tadhakkurPrefs.intervalMinutes} دقائق</strong> (أو كل دقيقة واحدة) بتوقيت <strong dir="ltr">Asia/Dubai</strong> مع الترويسة <strong dir="ltr">x-cron-secret</strong>:
                        </div>
                        {isAiStudioProxyHost ? (
                          <div className="font-semibold text-rose-800 dark:text-rose-300">
                            ملاحظة مهمة حول هذا الرابط (<span dir="ltr">{window.location.hostname}</span>): روابط المعاينة والمشاركة الخاصة بـ AI Studio (<span dir="ltr">ais-dev / ais-pre</span>) تحوّل الطلبات الخارجية إلى صفحة تسجيل دخول تلقائيًا (<span dir="ltr">302 /__cookie_check.html</span>)، لذلك لن يستطيع <span dir="ltr">cron-job.org</span> الوصول إليها إلا عبر رابط النشر العام على Cloud Run (بدون <span dir="ltr">ais-pre</span> أو <span dir="ltr">ais-dev</span>).
                          </div>
                        ) : null}
                        <div dir="ltr" className="font-mono-num text-[11px] break-all bg-white/80 dark:bg-slate-900/80 px-2.5 py-1.5 rounded border border-amber-200/80 dark:border-amber-800/60">
                          {cronUrl}
                        </div>
                      </div>
                    )}

                    <div className="text-[11px] text-[#64748B] dark:text-slate-400 leading-relaxed">
                      نصيحة لهواتف Android: في إعدادات الهاتف ← التطبيقات ← Chrome (أو التطبيق المثبّت) ← البطارية، اختر <strong>«غير مقيد / Unrestricted»</strong> حتى لا يؤخّر توفير الطاقة وصول إشعارات Web Push أثناء قفل الشاشة.
                    </div>
                  </div>
                );
              })()}
            </div>
          ) : null}
        </div>
          );
          if (isNativeAndroidApp()) {
            return (
              <details className="pt-3 border-t border-[#E2E8F0] dark:border-slate-800">
                <summary className="cursor-pointer text-xs font-semibold text-[#64748B] dark:text-slate-400 hover:text-[#111827] dark:hover:text-slate-200">
                  إعدادات إشعارات المتصفح / الويب (Web Push لأجهزة أخرى مثل iPhone أو Mac)
                </summary>
                {webPushSection}
              </details>
            );
          }
          return webPushSection;
        })()}
      </section>

      {/* 5. Interactive FSRS Settings */}
      <section className="bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2">
              <Brain className="w-5 h-5 text-[#2563EB] dark:text-blue-400" />
              <h2 className="text-base font-bold text-[#111827] dark:text-slate-100">
                إعدادات المراجعة الذكية (FSRS)
              </h2>
            </div>
            <p className="text-xs text-[#64748B] dark:text-slate-400 leading-relaxed">
              تحكم في خوارزمية التكرار المتباعد التي تحدد مواعيد المراجعة وحجم جلسات الاختبار.
            </p>
          </div>

          <button
            type="button"
            onClick={() => applyFsrsPreset('balanced')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 border border-[#E2E8F0] dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>استعادة الافتراضي</span>
          </button>
        </div>

        {/* Presets */}
        <div className="space-y-1.5">
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            أنماط جاهزة سريعة
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => applyFsrsPreset('balanced')}
              className={`p-3 rounded-lg border text-right transition-colors ${
                fsrs.requestRetention === 0.9 && fsrs.maximumInterval === 365
                  ? 'border-[#2563EB] bg-[#EFF6FF] dark:bg-blue-950/30 text-[#2563EB] dark:text-blue-200'
                  : 'border-[#E2E8F0] dark:border-slate-800 hover:border-[#2563EB] text-slate-700 dark:text-slate-300'
              }`}
            >
              <div className="text-xs font-bold">متوازن (الافتراضي)</div>
              <div className="text-[11px] opacity-80 mt-0.5">احتفاظ 90% · جلسة 20 سؤالًا</div>
            </button>

            <button
              type="button"
              onClick={() => applyFsrsPreset('intensive')}
              className={`p-3 rounded-lg border text-right transition-colors ${
                fsrs.requestRetention === 0.94 && fsrs.maximumInterval === 180
                  ? 'border-[#2563EB] bg-[#EFF6FF] dark:bg-blue-950/30 text-[#2563EB] dark:text-blue-200'
                  : 'border-[#E2E8F0] dark:border-slate-800 hover:border-[#2563EB] text-slate-700 dark:text-slate-300'
              }`}
            >
              <div className="text-xs font-bold">مكثف (للامتحانات)</div>
              <div className="text-[11px] opacity-80 mt-0.5">احتفاظ 94% · مراجعات أقرب</div>
            </button>

            <button
              type="button"
              onClick={() => applyFsrsPreset('relaxed')}
              className={`p-3 rounded-lg border text-right transition-colors ${
                fsrs.requestRetention === 0.85 && fsrs.maximumInterval === 730
                  ? 'border-[#2563EB] bg-[#EFF6FF] dark:bg-blue-950/30 text-[#2563EB] dark:text-blue-200'
                  : 'border-[#E2E8F0] dark:border-slate-800 hover:border-[#2563EB] text-slate-700 dark:text-slate-300'
              }`}
            >
              <div className="text-xs font-bold">مريح (عبء أقل)</div>
              <div className="text-[11px] opacity-80 mt-0.5">احتفاظ 85% · فترات أطول</div>
            </button>
          </div>
        </div>

        {/* Separate Daily New Words & Review Limits: My Words vs Topics */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          {/* My Words (Folders) Limits */}
          <div className="rounded-xl border border-[#E2E8F0] dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 space-y-4">
            <div className="space-y-0.5">
              <div className="text-xs font-bold text-[#111827] dark:text-slate-100">
                قسم كلماتي (المجلدات)
              </div>
              <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                حدود الكلمات الجديدة والمراجعة اليومية الخاصة بكل مجلد في قسم كلماتي.
              </p>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                عدد الكلمات الجديدة يوميًا (
                <span className="font-mono-num font-bold text-[#2563EB] dark:text-blue-400">
                  {fsrs.newWordsPerDay ?? 20}
                </span>{' '}
                كلمة لكل مجلد)
              </label>
              <input
                type="number"
                min={1}
                max={200}
                value={fsrs.newWordsPerDay ?? 20}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (!Number.isNaN(val)) {
                    updateFsrs({ newWordsPerDay: Math.max(1, Math.round(val)) });
                  }
                }}
                className="w-full px-3.5 py-2 text-sm font-mono-num bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-700 rounded-lg text-[#111827] dark:text-slate-100"
              />
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                الحد الأقصى للكلمات الجديدة يوميًا في كل مجلد (1 – 200).
              </p>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                حد المراجعة وأسئلة الجلسة للمجلدات (
                <span className="font-mono-num font-bold text-[#2563EB] dark:text-blue-400">
                  {fsrs.sessionMaxQuestions}
                </span>
                )
              </label>
              <input
                type="range"
                min={5}
                max={50}
                step={5}
                value={fsrs.sessionMaxQuestions}
                onChange={(e) => updateFsrs({ sessionMaxQuestions: Number(e.target.value) })}
                className="w-full accent-[#2563EB] mt-2"
              />
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                الحد الأقصى لأسئلة المراجعة والجلسة في قسم كلماتي (5 – 50).
              </p>
            </div>
          </div>

          {/* Topics Limits */}
          <div className="rounded-xl border border-sky-200 dark:border-sky-900/60 bg-sky-50/40 dark:bg-sky-950/20 p-4 space-y-4">
            <div className="space-y-0.5">
              <div className="text-xs font-bold text-[#111827] dark:text-slate-100">
                قسم الموضوعات
              </div>
              <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                حدود مستقلة للكلمات الجديدة والمراجعة اليومية الخاصة بكل موضوع.
              </p>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                عدد الكلمات الجديدة يوميًا للموضوعات (
                <span className="font-mono-num font-bold text-sky-700 dark:text-sky-400">
                  {fsrs.topicsNewWordsPerDay ?? fsrs.newWordsPerDay ?? 20}
                </span>{' '}
                كلمة لكل موضوع)
              </label>
              <input
                type="number"
                min={1}
                max={200}
                value={fsrs.topicsNewWordsPerDay ?? fsrs.newWordsPerDay ?? 20}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (!Number.isNaN(val)) {
                    updateFsrs({ topicsNewWordsPerDay: Math.max(1, Math.round(val)) });
                  }
                }}
                className="w-full px-3.5 py-2 text-sm font-mono-num bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-800/70 rounded-lg text-[#111827] dark:text-slate-100"
              />
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                الحد الأقصى للكلمات الجديدة يوميًا في كل موضوع (1 – 200).
              </p>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                حد المراجعة وأسئلة الجلسة للموضوعات (
                <span className="font-mono-num font-bold text-sky-700 dark:text-sky-400">
                  {fsrs.topicsSessionMaxQuestions ?? fsrs.sessionMaxQuestions}
                </span>
                )
              </label>
              <input
                type="range"
                min={5}
                max={50}
                step={5}
                value={fsrs.topicsSessionMaxQuestions ?? fsrs.sessionMaxQuestions}
                onChange={(e) => updateFsrs({ topicsSessionMaxQuestions: Number(e.target.value) })}
                className="w-full accent-sky-600 mt-2"
              />
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                الحد الأقصى لأسئلة المراجعة والجلسة في قسم الموضوعات (5 – 50).
              </p>
            </div>
          </div>
        </div>

        {/* Shared Algorithm Parameters */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-1">
          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              نسبة الاحتفاظ المستهدفة (
              <span className="font-mono-num font-bold text-[#2563EB] dark:text-blue-400">
                {Math.round(fsrs.requestRetention * 100)}%
              </span>
              )
            </label>
            <input
              type="range"
              min="0.70"
              max="0.97"
              step="0.01"
              value={fsrs.requestRetention}
              onChange={(e) => updateFsrs({ requestRetention: Number(e.target.value) })}
              className="w-full accent-[#2563EB]"
            />
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              رفع النسبة يكرر الكلمات بشكل أسرع لزيادة الحفظ؛ خفضها يباعد بين المراجعات.
            </p>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              الحد الأقصى للفاصل الزمني (بالأيام)
            </label>
            <input
              type="number"
              min={30}
              max={3650}
              step={15}
              value={fsrs.maximumInterval}
              onChange={(e) => {
                const val = Number(e.target.value);
                if (!Number.isNaN(val)) {
                  updateFsrs({ maximumInterval: Math.max(0, Math.round(val)) });
                }
              }}
              onBlur={() => {
                updateFsrs({
                  maximumInterval: Math.min(3650, Math.max(30, Math.round(fsrs.maximumInterval || 365))),
                });
              }}
              className="w-full px-3.5 py-2 text-sm font-mono-num bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            />
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              أقصى مدة انتظار قبل إعادة ظهور الكلمة المتقنة (من 30 إلى 3650 يومًا).
            </p>
          </div>
        </div>

        {/* Toggles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <label className="flex items-start gap-3 p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 cursor-pointer">
            <input
              type="checkbox"
              checked={fsrs.enableFuzz}
              onChange={(e) => updateFsrs({ enableFuzz: e.target.checked })}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB] shrink-0"
            />
            <div className="space-y-0.5">
              <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                توزيع ذكي للمواعيد (Fuzz)
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                يُحدث تفاوتًا طفيفًا في المواعيد حتى لا تتراكم عشرات الكلمات في يوم واحد.
              </div>
            </div>
          </label>

          <label className="flex items-start gap-3 p-3.5 rounded-lg border border-[#E2E8F0] dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 cursor-pointer">
            <input
              type="checkbox"
              checked={fsrs.enableShortTerm}
              onChange={(e) => updateFsrs({ enableShortTerm: e.target.checked })}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB] shrink-0"
            />
            <div className="space-y-0.5">
              <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                خطوات التعلم قصيرة المدى
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                جدولة مراجعات سريعة خلال دقائق للكلمات الجديدة أو التي تخطئ فيها في نفس اليوم.
              </div>
            </div>
          </label>
        </div>

        {/* Live Interval Preview */}
        <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            معاينة فورية للمراجعة الأولى لكلمة جديدة وفق إعداداتك الحالية:
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
            <div className="p-2 rounded border border-rose-200 dark:border-rose-900 bg-white dark:bg-slate-900">
              <div className="font-bold text-rose-700 dark:text-rose-400">أعد</div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">{liveIntervalPreview[1]}</div>
            </div>
            <div className="p-2 rounded border border-amber-200 dark:border-amber-900 bg-white dark:bg-slate-900">
              <div className="font-bold text-amber-700 dark:text-amber-400">صعب</div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">{liveIntervalPreview[2]}</div>
            </div>
            <div className="p-2 rounded border border-sky-200 dark:border-sky-900 bg-white dark:bg-slate-900">
              <div className="font-bold text-sky-700 dark:text-sky-400">جيد</div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">{liveIntervalPreview[3]}</div>
            </div>
            <div className="p-2 rounded border border-emerald-200 dark:border-emerald-900 bg-white dark:bg-slate-900">
              <div className="font-bold text-emerald-700 dark:text-emerald-400">سهل</div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">{liveIntervalPreview[4]}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Firebase Migration & Parity Verification Card */}
      {onOpenMigration ? (
        <section className="bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Database className="w-5 h-5 text-[#2563EB] dark:text-blue-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h2 className="text-sm font-bold text-[#111827] dark:text-slate-100">
                الانتقال والنسخ الاحتياطي من Firebase
              </h2>
              <p className="text-xs text-[#64748B] dark:text-slate-400 leading-relaxed">
                استيراد البيانات من قاعدة Firebase القديمة أو تنزيل نسخة احتياطية JSON والتحقق من تطابق جميع الجداول وحالات FSRS 1:1.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenMigration}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#2563EB] dark:text-blue-300 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 hover:border-[#2563EB] rounded-lg transition-colors whitespace-nowrap"
          >
            <Database className="w-4 h-4" />
            <span>فتح أداة النقل والتحقق</span>
          </button>
        </section>
      ) : null}

      {/* Reset Study Progress Card */}
      <section className="bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/60 rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3 max-w-2xl">
            <RotateCcw className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h2 className="text-sm font-bold text-[#111827] dark:text-slate-100">
                إعادة ضبط تقدم المذاكرة
              </h2>
              <p className="text-xs text-[#64748B] dark:text-slate-400 leading-relaxed">
                يحذف جميع حالات التعلم ومواعيد المراجعة الذكية (FSRS) والاختبارات المجتازة والحصص اليومية للبدء من الصفر.
                تبقى جميع كلماتك ومعانيك وصورك وجملك ومجلداتك وموضوعاتك محفوظة دون أي حذف.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={resettingProgress || !settings.userId}
            onClick={() => {
              setResetFeedback(null);
              setResetIncludeGrammar(false);
              setResetModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 dark:hover:bg-rose-950/70 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>إعادة ضبط تقدم المذاكرة</span>
          </button>
        </div>

        {resetFeedback ? (
          <div
            className={`p-3 rounded-lg border text-xs ${
              resetFeedback.type === 'success'
                ? 'bg-[#ECFDF5] dark:bg-emerald-950/40 border-[#A7F3D0] dark:border-emerald-800 text-[#059669] dark:text-emerald-300'
                : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
            }`}
          >
            {resetFeedback.message}
          </div>
        ) : null}
      </section>

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => void handleSave()}
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-blue-700 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
          <span>حفظ الإعدادات</span>
        </button>
      </div>

      {/* Confirm Reset Study Progress Modal */}
      {resetModalOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-progress-title"
          onClick={() => {
            if (!resettingProgress) setResetModalOpen(false);
          }}
        >
          <div
            className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg shrink-0 bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <h3
                  id="reset-progress-title"
                  className="text-base font-bold text-slate-900 dark:text-slate-100"
                >
                  تأكيد إعادة ضبط تقدم المذاكرة
                </h3>
              </div>
              <button
                type="button"
                disabled={resettingProgress}
                onClick={() => setResetModalOpen(false)}
                aria-label="إغلاق"
                className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              <p>
                هل أنت متأكد من رغبتك في حذف جميع بيانات التقدم والبدء من جديد؟ <strong>لا يمكن التراجع عن هذه الخطوة.</strong>
              </p>
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
                <div className="font-semibold text-rose-700 dark:text-rose-400">سيتم إعادة ضبط:</div>
                <div>• حالة جميع الكلمات والمعاني إلى «غير متعلمة».</div>
                <div>• جداول ومواعيد المراجعة الذكية (FSRS) وسجل الإتقان.</div>
                <div>• الحصة اليومية وعدادات التقدم في الرئيسية والمجلدات.</div>
                <div className="font-semibold text-emerald-700 dark:text-emerald-400 pt-1.5">سيبقى محفوظًا:</div>
                <div>• جميع الكلمات والمعاني والأمثلة والصور والمجلدات والموضوعات.</div>
              </div>
            </div>

            <label className="flex items-start gap-2.5 p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 cursor-pointer">
              <input
                type="checkbox"
                checked={resetIncludeGrammar}
                disabled={resettingProgress}
                onChange={(e) => setResetIncludeGrammar(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-rose-600 focus:ring-rose-500 shrink-0"
              />
              <div className="space-y-0.5 text-xs">
                <div className="font-semibold text-slate-800 dark:text-slate-200">
                  إعادة ضبط تقدم القواعد أيضًا (اختياري)
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  يمسح حالة إتمام دروس القواعد وأفضل الدرجات والملاحظات الشخصية.
                </div>
              </div>
            </label>

            {resetFeedback?.type === 'error' ? (
              <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
                {resetFeedback.message}
              </div>
            ) : null}

            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                type="button"
                disabled={resettingProgress}
                onClick={() => setResetModalOpen(false)}
                className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap"
              >
                إلغاء
              </button>
              <button
                type="button"
                disabled={resettingProgress}
                onClick={() => void handleConfirmResetProgress()}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
              >
                {resettingProgress ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RotateCcw className="w-3.5 h-3.5" />}
                <span>{resettingProgress ? 'جارٍ إعادة الضبط...' : 'تأكيد إعادة الضبط'}</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
