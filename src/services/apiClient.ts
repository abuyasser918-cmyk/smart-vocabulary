import { Capacitor } from '@capacitor/core';
import { supabase } from '../supabase/client';
import type { GeneratedGrammarQuizResult } from '../types/grammar';
import type { GeminiModelId } from '../types/vocab';

const DEFAULT_API_BASE_URL = 'https://smart-vocabulary5.ai.studio';
const CONFIGURED_API_BASE_URL = String(
  import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL
)
  .trim()
  .replace(/\/+$/, '');

function isCapacitorLocalhostOrigin(): boolean {
  try {
    return (
      Capacitor.isNativePlatform() &&
      typeof window !== 'undefined' &&
      window.location.hostname === 'localhost'
    );
  } catch {
    return false;
  }
}

export function resolveApiUrl(endpoint: string): string {
  if (/^https?:\/\//i.test(endpoint)) return endpoint;
  const normalizedPath = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  if (isCapacitorLocalhostOrigin() && /^https?:\/\//i.test(CONFIGURED_API_BASE_URL)) {
    return `${CONFIGURED_API_BASE_URL}${normalizedPath}`;
  }
  return normalizedPath;
}

export interface AnalyzedWordApiResponse {
  detectedLanguage: 'de' | 'ar';
  germanWord: string;
  normalizedWord: string;
  baseWord: string;
  spellingCorrection: string;
  partOfSpeech: 'اسم' | 'فعل' | 'صفة' | 'ظرف' | 'حرف_جر' | 'ضمير' | 'أداة_ربط' | 'تعبير' | 'أخرى';
  article: 'der' | 'die' | 'das' | 'die (Pl.)' | '';
  singular: string;
  plural: string;
  meanings: Array<{
    arabicTranslation: string;
    contextNote: string;
  }>;
}

export interface MeaningContentApiResponse {
  germanSentence: string;
  arabicSentenceTranslation: string;
  extractedVerbs: Array<{
    infinitive: string;
    contextualMeaning: string;
    verbType: string;
    auxiliary: 'haben' | 'sein' | 'haben/sein';
  }>;
}

export interface SentenceEvaluationApiResponse {
  isCorrect: boolean;
  usedTargetWord: boolean;
  correctedSentence: string;
  arabicTranslation: string;
  explanationArabic: string;
}

export interface StoryGenerationApiResponse {
  format: 'story' | 'dialogue';
  titleGerman: string;
  titleArabic: string;
  summaryArabic?: string;
  level: string;
  sentences: Array<{
    speaker: string;
    german: string;
    arabic: string;
    matchedWords: string[];
  }>;
  usedWords: Array<{ germanWord: string; arabicTranslation: string }>;
  comprehensionQuestions: Array<{
    questionArabic: string;
    options: string[];
    correctIndex: number;
  }>;
}

export interface RoleplayTargetWordInput {
  germanWord: string;
  arabicTranslation: string;
  article?: string;
  partOfSpeech?: string;
}

export interface RoleplayHistoryMessage {
  role: 'assistant' | 'user';
  german: string;
}

export interface RoleplayUserFeedback {
  isCorrect: boolean;
  correctedSentence: string;
  explanationArabic: string;
  usedWords: string[];
}

export interface RoleplaySummary {
  feedbackArabic: string;
  keyTipArabic: string;
}

export interface RoleplayTurnApiResponse {
  action: 'start' | 'reply';
  titleGerman: string;
  titleArabic: string;
  settingArabic: string;
  partnerName: string;
  assistantMessage: {
    german: string;
    arabic: string;
    matchedWords: string[];
  };
  userFeedback?: RoleplayUserFeedback;
  hintArabic: string;
  suggestedReplyGerman: string;
  isComplete: boolean;
  summary?: RoleplaySummary;
}

export type VerbQuizTenseKey = 'Präsens' | 'Präteritum' | 'Perfekt';

export interface VerbConjugationForms {
  ich: string;
  du: string;
  er: string;
  wir: string;
  ihr: string;
  sie_pl: string;
}

export interface SentenceVerbQuizApiResponse {
  hasVerb: boolean;
  infinitive: string;
  verbMeaningArabic: string;
  sourceNoteArabic: string;
  verbType: string;
  auxiliary: 'haben' | 'sein' | 'haben/sein';
  partizipII: string;
  defaultTense: VerbQuizTenseKey;
  tenses: {
    'Präsens': VerbConjugationForms;
    'Präteritum': VerbConjugationForms;
    'Perfekt': VerbConjugationForms;
  };
  stammformen: {
    erPraesens: string;
    erPraeteritum: string;
    perfekt: string;
  };
  tipArabic: string;
}

export interface GrammarHelperApiResponse {
  answerArabic: string;
  correctedSentence?: string;
  isCorrect?: boolean;
  examples: Array<{
    german: string;
    arabic: string;
    highlight: string;
  }>;
}

export interface WordGrammarPracticeWordInput {
  wordId: string;
  meaningId: string;
  germanWord: string;
  arabicTranslation: string;
  article?: string;
  partOfSpeech?: string;
  singular?: string;
  plural?: string;
  germanSentence?: string;
}

export type GermanGrammaticalCase = 'Nominativ' | 'Akkusativ' | 'Dativ' | 'Genitiv';

export interface WordGrammarPracticeQuestionApiItem {
  id: string;
  wordId: string;
  meaningId: string;
  grammaticalCase: GermanGrammaticalCase;
  caseArabicLabel: string;
  grammarTopicArabic: string;
  promptArabic: string;
  sentenceWithBlank: string;
  options: string[];
  correctIndex: number;
  fullCorrectSentence: string;
  arabicSentenceTranslation: string;
  explanationArabic: string;
}

export interface WordGrammarPracticeApiResponse {
  level: string;
  questions: WordGrammarPracticeQuestionApiItem[];
}

export interface VerbConjugationApiItem {
  infinitive: string;
  contextualMeaning: string;
  verbType: string;
  auxiliary: 'haben' | 'sein' | 'haben/sein';
  tenses: {
    'Präsens': Record<string, string>;
    'Präteritum': Record<string, string>;
    'Perfekt': Record<string, string>;
    'Plusquamperfekt': Record<string, string>;
    'Futur I': Record<string, string>;
    'Futur II': Record<string, string>;
  };
  extraForms: {
    'Imperativ': { du: string; ihr: string; Sie: string; wir: string };
    'Konjunktiv I': { ich: string; du: string; er: string; wir: string; ihr: string; sie_pl: string };
    'Konjunktiv II': { ich: string; du: string; er: string; wir: string; ihr: string; sie_pl: string };
    'Infinitiv': string;
    'Partizip I': string;
    'Partizip II': string;
  };
}

export class ApiClientError extends Error {
  errorCode: string;
  status: number;

  constructor(status: number, errorCode: string, message: string) {
    super(message);
    this.status = status;
    this.errorCode = errorCode;
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryableError(err: ApiClientError): boolean {
  if (
    err.errorCode === 'SUPABASE_NOT_CONFIGURED' ||
    err.errorCode === 'BAD_MIGRATION_PAYLOAD' ||
    err.errorCode === 'OPENROUTER_UPSTREAM_BUSY' ||
    err.errorCode === 'OPENROUTER_MODEL_UNAVAILABLE' ||
    err.errorCode === 'OPENROUTER_PRIVACY_POLICY_BLOCKED' ||
    err.errorCode === 'ANDROID_MISSING_SERVER_URL' ||
    err.errorCode === 'INVALID_API_RESPONSE' ||
    err.errorCode === 'REQUEST_TIMEOUT'
  ) {
    return false;
  }
  return err.status === 429 || err.status === 502 || err.status === 503 || err.status === 504;
}

const DEFAULT_REQUEST_TIMEOUT_MS = 45_000;

async function authorizedPostOnce<T>(
  endpoint: string,
  bodyObj: Record<string, unknown>,
  token: string,
  timeoutMs = DEFAULT_REQUEST_TIMEOUT_MS
): Promise<T> {
  if (isCapacitorLocalhostOrigin() && !/^https?:\/\//i.test(CONFIGURED_API_BASE_URL)) {
    throw new ApiClientError(
      503,
      'ANDROID_MISSING_SERVER_URL',
      'تطبيق الأندرويد غير مربوط برابط الخادم المنشور (server_url). عند تشغيل بناء Build Android APK على GitHub Actions يجب إدخال رابط النشر العام على Cloud Run (بدون ais-pre أو ais-dev).'
    );
  }

  const targetUrl = resolveApiUrl(endpoint);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let res: Response;
  let rawText: string;
  try {
    res = await fetch(targetUrl, {
      method: 'POST',
      cache: 'no-store',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(bodyObj),
    });
    rawText = await res.text();
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiClientError(
        504,
        'REQUEST_TIMEOUT',
        'انتهت مهلة الاتصال بالخادم. يرجى التحقق من اتصال الإنترنت وإعادة المحاولة.'
      );
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }

  const contentType = (res.headers.get('content-type') || '').toLowerCase();
  const looksLikeHtml =
    contentType.includes('text/html') ||
    /^\s*(<!doctype\s+html|<html[\s>])/i.test(rawText);

  let payload: { errorCode?: string; message?: string } = {};
  let jsonValid = false;
  if (rawText && !looksLikeHtml) {
    try {
      payload = JSON.parse(rawText) as { errorCode?: string; message?: string };
      jsonValid = true;
    } catch {
      payload = {};
    }
  }

  if (!res.ok) {
    let fallbackMessage =
      res.status === 502 || res.status === 503 || res.status === 504
        ? 'انتهت مهلة الاتصال بالخادم أو الخدمة مشغولة حاليًا. يرجى إعادة المحاولة.'
        : `تعذر إتمام الطلب (رمز الحالة ${res.status}). يرجى إعادة المحاولة.`;

    if (!payload.message && looksLikeHtml) {
      fallbackMessage =
        'عاد الطلب بصفحة HTML بدلاً من استجابة الخادم. تأكد من أن رابط النشر عام على Cloud Run (وليس ais-pre أو ais-dev).';
    }

    if (!payload.message && res.status === 403) {
      const titleMatch = rawText.match(/<title>(.*?)<\/title>/i);
      const detail = titleMatch?.[1]?.trim() || rawText.replace(/<[^>]+>/g, ' ').trim().slice(0, 80);
      fallbackMessage = detail
        ? `تم حظر الطلب (403) من البوابة الوسيطة قبل وصوله للخادم (${detail}).`
        : 'تم حظر الطلب (403) من البوابة الوسيطة. يرجى تحديث الصفحة وإعادة تسجيل الدخول.';
    }

    throw new ApiClientError(
      res.status,
      payload.errorCode || 'REQUEST_FAILED',
      payload.message || fallbackMessage
    );
  }

  if (looksLikeHtml || (rawText && !jsonValid)) {
    throw new ApiClientError(
      502,
      'INVALID_API_RESPONSE',
      'وصلت استجابة HTML غير متوقعة بدلاً من خادم الذكاء الاصطناعي. تأكد من بناء تطبيق الأندرويد باستخدام رابط النشر العام على Cloud Run (وليس ais-pre أو ais-dev) وأن server_url غير فارغ.'
    );
  }

  return payload as T;
}

async function authorizedPost<T>(endpoint: string, body: unknown, maxRetries = 2): Promise<T> {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  let token = session?.access_token;
  if (!token) {
    throw new ApiClientError(401, 'UNAUTHENTICATED', 'يرجى تسجيل الدخول أولاً.');
  }

  const bodyObj =
    typeof body === 'object' && body !== null && !Array.isArray(body)
      ? (body as Record<string, unknown>)
      : {};

  let lastError: unknown;
  let refreshedOnce = false;
  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    try {
      return await authorizedPostOnce<T>(endpoint, bodyObj, token);
    } catch (err) {
      lastError = err;
      const isApiErr = err instanceof ApiClientError;

      // Refresh expired access token once automatically (common when APK resumes from background)
      if (isApiErr && err.status === 401 && !refreshedOnce) {
        refreshedOnce = true;
        try {
          const { data: refreshed } = await supabase.auth.refreshSession();
          const newToken = refreshed?.session?.access_token;
          if (newToken && newToken !== token) {
            token = newToken;
            attempt -= 1;
            continue;
          }
        } catch {
          // Fall through and throw original 401 error
        }
      }

      const retryable = isApiErr ? isRetryableError(err) : true;

      if (!retryable || attempt >= maxRetries) {
        if (isApiErr) throw err;
        throw new ApiClientError(
          502,
          'NETWORK_ERROR',
          'انقطع الاتصال بالخادم أثناء تنفيذ الطلب. يرجى التحقق من الشبكة وإعادة المحاولة.'
        );
      }

      const baseDelay = isApiErr && err.status === 429 ? 2200 : 1100;
      const jitter = Math.floor(Math.random() * 400);
      await sleep(baseDelay * (attempt + 1) + jitter);
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new ApiClientError(500, 'REQUEST_FAILED', 'تعذر إتمام الطلب. يرجى إعادة المحاولة.');
}

export function testGeminiConnectionApi(model: GeminiModelId) {
  return authorizedPost<{ ok: true; model: GeminiModelId; latencyMs: number }>(
    '/api/gemini/test',
    { model },
    0
  );
}

export function analyzeWordApi(params: {
  inputWord: string;
  model: GeminiModelId;
  learningLanguage: string;
  translationLanguage: string;
}) {
  return authorizedPost<AnalyzedWordApiResponse>('/api/gemini/analyze', params);
}

export function generateMeaningContentApi(params: {
  germanWord: string;
  partOfSpeech: string;
  arabicTranslation: string;
  proficiencyLevel: string;
  manualSentence?: string;
  manualSentenceLanguage?: 'de' | 'ar';
  excludeSentence?: string;
  model: GeminiModelId;
}) {
  return authorizedPost<MeaningContentApiResponse>('/api/gemini/generate-meaning-content', params);
}

export function conjugateVerbsApi(params: {
  verbs: Array<{ infinitive: string; contextualMeaning: string }>;
  model: GeminiModelId;
}) {
  return authorizedPost<{ conjugations: VerbConjugationApiItem[] }>('/api/gemini/conjugate-verbs', params);
}

export function batchCompleteWordsApi(params: {
  items: Array<{
    rowIndex: number;
    rawWord: string;
    providedTranslation?: string;
    providedSentence?: string;
    providedSentenceTranslation?: string;
    providedImageUrl?: string;
  }>;
  proficiencyLevel: string;
  model: GeminiModelId;
}) {
  return authorizedPost<{
    results: Array<{
      rowIndex: number;
      result?: {
        rowIndex: number;
        analyzed: AnalyzedWordApiResponse;
        chosenTranslation: string;
        meaningContent: MeaningContentApiResponse;
        providedImageUrl: string;
      };
      error?: string;
    }>;
  }>('/api/gemini/batch-complete', params);
}

export function evaluateSentenceApi(params: {
  germanWord: string;
  article?: string;
  partOfSpeech?: string;
  arabicTranslation: string;
  userSentence: string;
  proficiencyLevel?: string;
  model: GeminiModelId;
}) {
  return authorizedPost<SentenceEvaluationApiResponse>('/api/gemini/evaluate-sentence', params);
}

export function generateStoryApi(params: {
  words: Array<{
    germanWord: string;
    arabicTranslation: string;
    article?: string;
    partOfSpeech?: string;
  }>;
  format: 'story' | 'dialogue';
  length: 'short' | 'medium';
  proficiencyLevel: string;
  customTopic?: string;
  model: GeminiModelId;
}) {
  return authorizedPost<StoryGenerationApiResponse>('/api/gemini/generate-story', params);
}

export function runRoleplayTurnApi(params: {
  action: 'start' | 'reply';
  words: RoleplayTargetWordInput[];
  proficiencyLevel: string;
  scenario?: string;
  maxTurns: number;
  currentTurn: number;
  history?: RoleplayHistoryMessage[];
  userMessage?: string;
  partnerName?: string;
  model: GeminiModelId;
}) {
  return authorizedPost<RoleplayTurnApiResponse>('/api/gemini/roleplay-turn', params, 1);
}

export function generateSentenceVerbQuizApi(params: {
  germanWord: string;
  arabicTranslation?: string;
  partOfSpeech?: string;
  germanSentence?: string;
  knownVerbs?: Array<{ infinitive: string; contextualMeaning?: string }>;
  proficiencyLevel: string;
  preferredTense?: string;
  preferredPronoun?: string;
  excludePrompts?: string[];
  variationSeed?: string;
  model: GeminiModelId;
}) {
  return authorizedPost<SentenceVerbQuizApiResponse>('/api/gemini/sentence-verb-quiz', params, 0);
}

export function askGrammarHelperApi(params: {
  mode: 'ask' | 'check_sentence' | 'extra_examples';
  lessonTitleArabic: string;
  lessonTitleGerman: string;
  level: string;
  userInput?: string;
  userWords?: string[];
  model: GeminiModelId;
}) {
  return authorizedPost<GrammarHelperApiResponse>('/api/gemini/grammar-helper', params);
}

export function generateGrammarQuizApi(params: {
  lessonTitleArabic: string;
  lessonTitleGerman: string;
  level: string;
  keyFormula: string;
  summaryArabic: string;
  explanationPoints: Array<{ heading: string; body: string }>;
  examples: Array<{ german: string; arabic: string }>;
  userWords?: string[];
  questionCount: number;
  model: GeminiModelId;
}) {
  return authorizedPost<GeneratedGrammarQuizResult>('/api/gemini/grammar-quiz', params, 1);
}

export function generateWordGrammarPracticeApi(params: {
  words: WordGrammarPracticeWordInput[];
  proficiencyLevel: string;
  model: GeminiModelId;
}) {
  return authorizedPost<WordGrammarPracticeApiResponse>('/api/gemini/word-grammar-practice', params, 1);
}

export type PushDevicePlatform = 'ios' | 'android' | 'mac' | 'other';

export interface PublicPushDeviceSummary {
  deviceId: string;
  deviceName: string;
  platform: PushDevicePlatform;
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
  soundEnabled?: boolean;
  timezone: 'Asia/Dubai';
  startHour: number;
  endHour: number;
  updatedAt: string;
}

export interface ReminderPushCard {
  wordId: string;
  meaningId: string;
  title: string;
  body: string;
  imagePath: string;
}

export interface AccountPushStatusPayload {
  config: PushScheduleConfig;
  devices: PublicPushDeviceSummary[];
  maxDevices: number;
  lastDispatch: {
    slotId: string;
    slotTimeLabel: string;
    sentAt: string;
    sentCount: number;
    failedCount: number;
    removedCount: number;
  } | null;
  reminderQueueCount?: number;
  reminderQueueUpdatedAt?: string | null;
}

export interface PushStatusApiResponse {
  ready: boolean;
  vapidConfigured: boolean;
  redisConfigured: boolean;
  redisTokenReadOnly?: boolean;
  cronSecretConfigured: boolean;
  vapidPublicKey: string;
  accountStatus: AccountPushStatusPayload | null;
}

export function getPushStatusApi() {
  return authorizedPost<PushStatusApiResponse>('/api/push/status', {}, 1);
}

export function syncReminderQueueApi(params: {
  scope: 'active' | 'all' | 'today';
  cards: ReminderPushCard[];
}) {
  return authorizedPost<{
    syncedCount: number;
    scope: 'active' | 'all' | 'today';
    updatedAt: string;
  }>('/api/push/sync-reminders', params, 1);
}

export function subscribePushDeviceApi(params: {
  deviceId: string;
  deviceName: string;
  platform: PushDevicePlatform;
  browser: string;
  subscription: PushSubscriptionJSON;
}) {
  return authorizedPost<{
    config: PushScheduleConfig;
    devices: PublicPushDeviceSummary[];
    maxDevices: number;
    registeredDevice: PublicPushDeviceSummary;
  }>('/api/push/subscribe', params, 1);
}

export function togglePushDeviceApi(params: { deviceId: string; enabled: boolean }) {
  return authorizedPost<{ devices: PublicPushDeviceSummary[] }>('/api/push/device-toggle', params, 1);
}

export function deletePushDeviceApi(params: { deviceId: string }) {
  return authorizedPost<{ devices: PublicPushDeviceSummary[]; removed: boolean }>(
    '/api/push/device-delete',
    params,
    1
  );
}

export function updatePushScheduleConfigApi(params: {
  enabled?: boolean;
  intervalMinutes?: number;
  scope?: 'active' | 'all' | 'today';
  soundEnabled?: boolean;
}) {
  return authorizedPost<{ config: PushScheduleConfig }>('/api/push/config', params, 1);
}

export function sendTestPushApi(params: { deviceId?: string }) {
  return authorizedPost<{
    sentCount: number;
    failedCount: number;
    removedDeviceIds: string[];
    sentWithCard?: boolean;
    results: Array<{
      deviceId: string;
      deviceName: string;
      ok: boolean;
      removed?: boolean;
      error?: string;
    }>;
    devices: PublicPushDeviceSummary[];
  }>('/api/push/test', params, 0);
}

export function runPushCronNowApi() {
  return authorizedPost<{
    ok: boolean;
    skipped: boolean;
    reason?: string;
    dubaiTime: string;
    slotId?: string;
    sentCount?: number;
    failedCount?: number;
    removedCount?: number;
    sentWithCard?: boolean;
  }>('/api/push/run-now', {}, 0);
}

export interface MigrationStatusApiResponse {
  configured: boolean;
  counts: Record<string, number>;
  totalRows: number;
}

export interface EntityParityResult {
  table: string;
  label: string;
  sourceCount: number;
  targetCount: number;
  matched: boolean;
  note?: string;
}

export interface MigrationVerificationReport {
  ok: boolean;
  migratedAt: string;
  supabaseUid: string;
  oldFirebaseUid: string;
  parity: EntityParityResult[];
  fsrsVerifiedCount: number;
  fsrsMismatches: string[];
  orphanedLinksSkipped: number;
  warnings: string[];
  pushMigratedKeys: number;
}

export function getMigrationStatusApi() {
  return authorizedPost<MigrationStatusApiResponse>('/api/migration/status', {}, 1);
}

export function runFirestoreMigrationApi(dump: unknown) {
  return authorizedPost<MigrationVerificationReport>(
    '/api/migration/import-and-verify',
    { dump },
    0
  );
}
