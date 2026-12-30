import {
  DEFAULT_FSRS_CONFIG,
  fromDbDailyQuota,
  fromDbFolder,
  fromDbGlobalStats,
  fromDbImportJob,
  fromDbLearningState,
  fromDbMeaning,
  fromDbSettings,
  fromDbTopic,
  fromDbVerbConjugation,
  fromDbWord,
  fromDbWordLink,
  hydrateWordWithDetailsFromRpc,
  sanitizeImportPendingRows,
  toDateSafe,
  toDbSettings,
} from '../db/schemaMap';
import { supabase, throwIfDbError } from '../supabase/client';
import type {
  AppSettings,
  Folder,
  FsrsUserConfig,
  GeminiModelId,
  GlobalStats,
  ImportJob,
  LearningState,
  LearningStatusLabel,
  Meaning,
  PartOfSpeechLabel,
  TargetType,
  Topic,
  VerbConjugation,
  Word,
  WordLink,
  WordWithDetails,
} from '../types/vocab';
import { conjugateVerbsApi, type VerbConjugationApiItem } from './apiClient';
import {
  buildWeakMarkedLearningState,
  createInitialLearningState,
  deriveWordOverallStatus,
  formatDueStatusArabic,
  getEndOfTodayDate,
  getEndOfTodayMs,
  getLearningStateDueMs,
  getLocalDayKey,
  getStartOfTodayDate,
  getStartOfTodayMs,
  isDailyCycleCompletedToday,
  scheduleNextReview,
} from './fsrsService';
import { normalizeImageUrl } from './imageUrlService';
import { getRequiredMasteryModesForMeaning, type QuizModeId } from './quizEngine';

function generateId(prefix: string): string {
  const randomPart =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 14)
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  return `${prefix}_${randomPart}`;
}

export function sanitizeImageUrl(url: string): string {
  return normalizeImageUrl(url);
}

// --- In-Session Deduplicated & Invalidation-Aware Read Caches ---

const FOLDER_TOPIC_CACHE_TTL_MS = 120_000;
const SCOPE_CACHE_TTL_MS = 120_000;

interface TimedCacheEntry<T> {
  value: T;
  expiresAt: number;
}

const foldersCache = new Map<string, TimedCacheEntry<Folder[]>>();
const foldersInFlight = new Map<string, Promise<Folder[]>>();
const foldersVersionMap = new Map<string, number>();

const topicsCache = new Map<string, TimedCacheEntry<Topic[]>>();
const topicsInFlight = new Map<string, Promise<Topic[]>>();
const topicsVersionMap = new Map<string, number>();

const activeScopeCache = new Map<string, TimedCacheEntry<ActiveStudyScope>>();
const activeScopeInFlight = new Map<string, Promise<ActiveStudyScope>>();
const activeScopeVersionMap = new Map<string, number>();

function bumpCacheVersion(
  versionMap: Map<string, number>,
  cacheMap: Map<string, unknown>,
  inFlightMap: Map<string, unknown>,
  userId?: string
): void {
  if (userId) {
    versionMap.set(userId, (versionMap.get(userId) ?? 0) + 1);
    cacheMap.delete(userId);
    inFlightMap.delete(userId);
    return;
  }
  const keys = new Set<string>([
    ...versionMap.keys(),
    ...cacheMap.keys(),
    ...inFlightMap.keys(),
  ]);
  for (const k of keys) {
    versionMap.set(k, (versionMap.get(k) ?? 0) + 1);
  }
  cacheMap.clear();
  inFlightMap.clear();
}

export function invalidateActiveScopeCache(userId?: string): void {
  bumpCacheVersion(activeScopeVersionMap, activeScopeCache, activeScopeInFlight, userId);
}

export function invalidateFolderCache(userId?: string): void {
  bumpCacheVersion(foldersVersionMap, foldersCache, foldersInFlight, userId);
  invalidateActiveScopeCache(userId);
}

export function invalidateTopicCache(userId?: string): void {
  bumpCacheVersion(topicsVersionMap, topicsCache, topicsInFlight, userId);
  invalidateActiveScopeCache(userId);
}

export function invalidateLearningStatesCache(_userId?: string): void {
  invalidateActiveScopeCache(_userId);
}

export function clearVocabRepositoryCaches(userId?: string): void {
  invalidateFolderCache(userId);
  invalidateTopicCache(userId);
  invalidateLearningStatesCache(userId);
}

function cloneFolders(list: Folder[]): Folder[] {
  return list.map((f) => ({ ...f }));
}

function cloneTopics(list: Topic[]): Topic[] {
  return list.map((t) => ({ ...t }));
}

function cloneActiveStudyScope(scope: ActiveStudyScope): ActiveStudyScope {
  const clonedSources = new Map<string, Array<{ type: TargetType; id: string; name: string }>>();
  for (const [wordId, sources] of scope.activeSourcesByWordId.entries()) {
    clonedSources.set(
      wordId,
      sources.map((s) => ({ ...s }))
    );
  }
  return {
    folders: cloneFolders(scope.folders),
    topics: cloneTopics(scope.topics),
    activeWordIds: new Set(scope.activeWordIds),
    activeSourcesByWordId: clonedSources,
    summary: {
      ...scope.summary,
      activeTargets: scope.summary.activeTargets.map((t) => ({ ...t })),
    },
  };
}

export function getDefaultSettings(userId: string): AppSettings {
  return {
    recordType: 'إعدادات',
    userId,
    aiModel: 'openai/gpt-oss-120b',
    learningLanguage: 'de',
    translationLanguage: 'ar',
    proficiencyLevel: 'A1',
    speechLanguage: 'de-DE',
    voiceName: '',
    speechRate: 1.0,
    theme: 'light',
    fsrsConfig: { ...DEFAULT_FSRS_CONFIG },
  };
}

export function getEmptyGlobalStats(userId: string): GlobalStats {
  return {
    recordType: 'إحصائيات',
    userId,
    totalWords: 0,
    totalMeanings: 0,
    learnedWords: 0,
    strongWords: 0,
    weakWords: 0,
    unlearnedWords: 0,
    learningWords: 0,
  };
}

export async function ensureUserBootstrap(userId: string): Promise<{
  settings: AppSettings;
  stats: GlobalStats;
}> {
  const [settingsRes, statsRes] = await Promise.all([
    supabase.from('app_settings').select('*').eq('user_id', userId).maybeSingle(),
    supabase.from('user_stats').select('*').eq('user_id', userId).maybeSingle(),
  ]);
  throwIfDbError(settingsRes.error, 'تعذر تحميل الإعدادات');
  throwIfDbError(statsRes.error, 'تعذر تحميل الإحصائيات');

  let settings: AppSettings;
  if (settingsRes.data) {
    settings = fromDbSettings(settingsRes.data as Record<string, unknown>);
  } else {
    const def = getDefaultSettings(userId);
    const { data, error } = await supabase
      .from('app_settings')
      .upsert(toDbSettings(def), { onConflict: 'user_id' })
      .select()
      .single();
    throwIfDbError(error, 'تعذر إنشاء الإعدادات الافتراضية');
    settings = fromDbSettings(data as Record<string, unknown>);
  }
  try {
    const localOverride = localStorage.getItem(`ai_model_override_${userId}`);
    if (
      localOverride === 'z-ai/glm-5.3:free' ||
      localOverride === 'google/gemma-4-26b-a4b-it:free' ||
      localOverride === 'nvidia/nemotron-3.5-lightning:free' ||
      localOverride === 'nvidia/nemotron-3.5-super-vl:free' ||
      localOverride === 'nvidia/nemotron-3-ultra-550b-a55b:free'
    ) {
      settings = { ...settings, aiModel: localOverride };
    }
  } catch {
    // Ignore storage access errors
  }

  let stats: GlobalStats;
  if (statsRes.data) {
    stats = fromDbGlobalStats(statsRes.data as Record<string, unknown>);
  } else {
    const { data, error } = await supabase
      .from('user_stats')
      .upsert({ user_id: userId }, { onConflict: 'user_id' })
      .select()
      .single();
    throwIfDbError(error, 'تعذر إنشاء سجل الإحصائيات');
    stats = fromDbGlobalStats(data as Record<string, unknown>);
  }

  return { settings, stats };
}

export async function saveAppSettings(settings: AppSettings): Promise<void> {
  const payload = toDbSettings(settings);
  delete payload.user_id;
  const overrideKey = `ai_model_override_${settings.userId}`;
  const isNewNemotronModel =
    settings.aiModel === 'z-ai/glm-5.3:free' ||
    settings.aiModel === 'google/gemma-4-26b-a4b-it:free' ||
    settings.aiModel === 'nvidia/nemotron-3.5-lightning:free' ||
    settings.aiModel === 'nvidia/nemotron-3.5-super-vl:free' ||
    settings.aiModel === 'nvidia/nemotron-3-ultra-550b-a55b:free';

  const { error } = await supabase
    .from('app_settings')
    .update(payload)
    .eq('user_id', settings.userId);

  if (!error) {
    try {
      localStorage.removeItem(overrideKey);
    } catch {
      // Ignore storage access errors
    }
    return;
  }

  const errCode = (error as { code?: string }).code;
  const errMsg = `${error.message ?? ''} ${(error as { details?: string }).details ?? ''}`;
  if (isNewNemotronModel && errCode === '23514' && errMsg.includes('ai_model')) {
    const fallbackPayload = { ...payload, ai_model: 'openrouter/free' };
    const { error: fallbackError } = await supabase
      .from('app_settings')
      .update(fallbackPayload)
      .eq('user_id', settings.userId);
    throwIfDbError(fallbackError, 'تعذر حفظ الإعدادات');
    try {
      localStorage.setItem(overrideKey, settings.aiModel);
    } catch {
      // Ignore storage access errors
    }
    return;
  }

  throwIfDbError(error, 'تعذر حفظ الإعدادات');
}

export async function fetchEconomicalDashboard(
  userId: string,
  _preloadedScope?: ActiveStudyScope
): Promise<{
  stats: GlobalStats;
  dueCount: number;
  activeStudySummary: ActiveStudySummary;
}> {
  const bundle = await fetchHomeDashboardBundle({
    userId,
    newWordsPerDay: DEFAULT_FSRS_CONFIG.newWordsPerDay,
    sessionMaxQuestions: DEFAULT_FSRS_CONFIG.sessionMaxQuestions,
    previewLimit: 0,
  });
  return {
    stats: bundle.stats,
    dueCount: bundle.meta.scheduledDueTotal,
    activeStudySummary: bundle.activeStudySummary,
  };
}

// --- Helpers ---

const DB_IN_BATCH_SIZE = 400;

function chunkArray<T>(arr: T[], size = DB_IN_BATCH_SIZE): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
}

function toMillisSafe(ts: unknown): number {
  const d = toDateSafe(ts);
  return d ? d.getTime() : 0;
}

function compareDatesAsc(a: unknown, b: unknown): number {
  return toMillisSafe(a) - toMillisSafe(b);
}

// --- Folders CRUD ---

export async function fetchFolders(
  userId: string,
  opts?: { forceRefresh?: boolean }
): Promise<Folder[]> {
  if (!opts?.forceRefresh) {
    const cached = foldersCache.get(userId);
    if (cached && Date.now() < cached.expiresAt) {
      return cloneFolders(cached.value);
    }
    const inflight = foldersInFlight.get(userId);
    if (inflight) {
      return inflight.then(cloneFolders);
    }
  } else {
    foldersCache.delete(userId);
  }

  const startVersion = foldersVersionMap.get(userId) ?? 0;
  const promise = (async (): Promise<Folder[]> => {
    const { data, error } = await supabase.rpc('rpc_get_folders_with_due', {
      p_end_of_today: getEndOfTodayDate().toISOString(),
    });
    throwIfDbError(error, 'تعذر تحميل المجلدات');

    const rows = Array.isArray(data) ? (data as Array<Record<string, unknown>>) : [];
    const folders = rows
      .map((row) => fromDbFolder(row))
      .sort((a, b) => toMillisSafe(b.createdAt) - toMillisSafe(a.createdAt));

    if ((foldersVersionMap.get(userId) ?? 0) === startVersion) {
      foldersCache.set(userId, {
        value: folders,
        expiresAt: Date.now() + FOLDER_TOPIC_CACHE_TTL_MS,
      });
    }
    return folders;
  })();

  foldersInFlight.set(userId, promise);
  try {
    const result = await promise;
    return cloneFolders(result);
  } finally {
    if (foldersInFlight.get(userId) === promise) {
      foldersInFlight.delete(userId);
    }
  }
}

export async function createFolder(
  userId: string,
  name: string,
  description = '',
  isStudying = false
): Promise<Folder> {
  const id = generateId('fld');
  const nowIso = new Date().toISOString();
  const { data, error } = await supabase
    .from('folders')
    .insert({
      id,
      user_id: userId,
      name: name.trim().slice(0, 100),
      description: description.trim().slice(0, 300),
      is_studying: Boolean(isStudying),
      total_words: 0,
      learned_words: 0,
      strong_words: 0,
      weak_words: 0,
      unlearned_words: 0,
      learning_words: 0,
      due_words: 0,
      created_at: nowIso,
      updated_at: nowIso,
    })
    .select()
    .single();
  throwIfDbError(error, 'تعذر إنشاء المجلد');
  invalidateFolderCache(userId);
  return fromDbFolder(data as Record<string, unknown>);
}

export async function updateFolderMeta(folder: Folder, name: string, description: string): Promise<void> {
  const { error } = await supabase
    .from('folders')
    .update({
      name: name.trim().slice(0, 100),
      description: description.trim().slice(0, 300),
      updated_at: new Date().toISOString(),
    })
    .eq('id', folder.id)
    .eq('user_id', folder.userId);
  throwIfDbError(error, 'تعذر تعديل المجلد');
  invalidateFolderCache(folder.userId);
}

export async function setFolderStudying(folderId: string, isStudying: boolean): Promise<void> {
  const { error } = await supabase
    .from('folders')
    .update({
      is_studying: Boolean(isStudying),
      updated_at: new Date().toISOString(),
    })
    .eq('id', folderId);
  throwIfDbError(error, 'تعذر تحديث حالة المذاكرة للمجلد');
  invalidateFolderCache();
}

export async function deleteFolderWithLinks(userId: string, folderId: string): Promise<void> {
  const { error } = await supabase.rpc('rpc_remove_words_from_target', {
    p_target_type: 'مجلد',
    p_target_id: folderId,
    p_word_ids: [],
    p_delete_target: true,
  });
  throwIfDbError(error, 'تعذر حذف المجلد');
  invalidateFolderCache(userId);
  invalidateLearningStatesCache(userId);
}

// --- Topics CRUD ---

export async function fetchTopics(
  userId: string,
  opts?: { forceRefresh?: boolean }
): Promise<Topic[]> {
  if (!opts?.forceRefresh) {
    const cached = topicsCache.get(userId);
    if (cached && Date.now() < cached.expiresAt) {
      return cloneTopics(cached.value);
    }
    const inflight = topicsInFlight.get(userId);
    if (inflight) {
      return inflight.then(cloneTopics);
    }
  } else {
    topicsCache.delete(userId);
  }

  const startVersion = topicsVersionMap.get(userId) ?? 0;
  const promise = (async (): Promise<Topic[]> => {
    const { data, error } = await supabase
      .from('topics')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    throwIfDbError(error, 'تعذر تحميل الموضوعات');

    const topics = ((data ?? []) as Array<Record<string, unknown>>).map((row) =>
      fromDbTopic(row)
    );

    if ((topicsVersionMap.get(userId) ?? 0) === startVersion) {
      topicsCache.set(userId, {
        value: topics,
        expiresAt: Date.now() + FOLDER_TOPIC_CACHE_TTL_MS,
      });
    }
    return topics;
  })();

  topicsInFlight.set(userId, promise);
  try {
    const result = await promise;
    return cloneTopics(result);
  } finally {
    if (topicsInFlight.get(userId) === promise) {
      topicsInFlight.delete(userId);
    }
  }
}

export async function createTopic(
  userId: string,
  name: string,
  description = '',
  isStudying = false
): Promise<Topic> {
  const id = generateId('top');
  const nowIso = new Date().toISOString();
  const { data, error } = await supabase
    .from('topics')
    .insert({
      id,
      user_id: userId,
      name: name.trim().slice(0, 100),
      description: description.trim().slice(0, 300),
      is_studying: Boolean(isStudying),
      word_count: 0,
      created_at: nowIso,
      updated_at: nowIso,
    })
    .select()
    .single();
  throwIfDbError(error, 'تعذر إنشاء الموضوع');
  invalidateTopicCache(userId);
  return fromDbTopic(data as Record<string, unknown>);
}

export async function updateTopicMeta(topic: Topic, name: string, description: string): Promise<void> {
  const { error } = await supabase
    .from('topics')
    .update({
      name: name.trim().slice(0, 100),
      description: description.trim().slice(0, 300),
      updated_at: new Date().toISOString(),
    })
    .eq('id', topic.id)
    .eq('user_id', topic.userId);
  throwIfDbError(error, 'تعذر تعديل الموضوع');
  invalidateTopicCache(topic.userId);
}

export async function setTopicStudying(topicId: string, isStudying: boolean): Promise<void> {
  const { error } = await supabase
    .from('topics')
    .update({
      is_studying: Boolean(isStudying),
      updated_at: new Date().toISOString(),
    })
    .eq('id', topicId);
  throwIfDbError(error, 'تعذر تحديث حالة المذاكرة للموضوع');
  invalidateTopicCache();
}

export async function deleteTopicWithLinks(userId: string, topicId: string): Promise<void> {
  const { error } = await supabase.rpc('rpc_remove_words_from_target', {
    p_target_type: 'موضوع',
    p_target_id: topicId,
    p_word_ids: [],
    p_delete_target: true,
  });
  throwIfDbError(error, 'تعذر حذف الموضوع');
  invalidateTopicCache(userId);
  invalidateLearningStatesCache(userId);
}

// --- Paginated & Full Target Words Fetching ---

export async function fetchWordsPageForTarget(params: {
  userId: string;
  targetType: TargetType;
  targetId: string;
  pageSize?: number;
  cursorOffset?: number;
}): Promise<{
  items: WordWithDetails[];
  nextOffset: number;
  hasMore: boolean;
  totalCount: number;
}> {
  const pageSize = Math.max(1, params.pageSize ?? 25);
  const offset = Math.max(0, params.cursorOffset ?? 0);

  const { data, error } = await supabase.rpc('rpc_get_words_page_for_target', {
    p_target_type: params.targetType,
    p_target_id: params.targetId,
    p_page_size: pageSize,
    p_offset: offset,
  });
  throwIfDbError(error, 'تعذر تحميل صفحة الكلمات');

  const rec = (data ?? {}) as {
    items?: unknown[];
    nextOffset?: number;
    hasMore?: boolean;
    totalCount?: number;
  };
  const items = Array.isArray(rec.items)
    ? rec.items.map((raw) => hydrateWordWithDetailsFromRpc(raw))
    : [];

  return {
    items,
    nextOffset: Number(rec.nextOffset ?? offset + items.length),
    hasMore: Boolean(rec.hasMore),
    totalCount: Number(rec.totalCount ?? items.length),
  };
}

export async function fetchConjugationsByIds(
  userId: string,
  conjugationIds: string[]
): Promise<VerbConjugation[]> {
  const unique = Array.from(new Set(conjugationIds.filter(Boolean)));
  if (unique.length === 0) return [];

  const chunks = chunkArray(unique, DB_IN_BATCH_SIZE);
  const responses = await Promise.all(
    chunks.map((idChunk) =>
      supabase
        .from('verb_conjugations')
        .select('*')
        .eq('user_id', userId)
        .in('id', idChunk)
    )
  );

  const results: VerbConjugation[] = [];
  for (const res of responses) {
    throwIfDbError(res.error, 'تعذر تحميل تصريفات الأفعال');
    for (const row of (res.data ?? []) as Array<Record<string, unknown>>) {
      results.push(fromDbVerbConjugation(row));
    }
  }
  return results;
}

async function hydrateWordsFromIds(params: {
  userId: string;
  wordIds: string[];
  linkIdByWordId?: Map<string, string>;
  withConjugations?: boolean;
}): Promise<WordWithDetails[]> {
  const uniqueIds = Array.from(new Set(params.wordIds.filter(Boolean)));
  if (uniqueIds.length === 0) return [];

  const wordsMap = new Map<string, Word>();
  const meaningsByWord = new Map<string, Meaning[]>();
  const statesByMeaning: Record<string, LearningState> = {};

  const idChunks = chunkArray(uniqueIds, DB_IN_BATCH_SIZE);
  const chunkResults = await Promise.all(
    idChunks.map((idChunk) =>
      Promise.all([
        supabase.from('words').select('*').eq('user_id', params.userId).in('id', idChunk),
        supabase.from('meanings').select('*').eq('user_id', params.userId).in('word_id', idChunk),
        supabase
          .from('learning_states')
          .select('*')
          .eq('user_id', params.userId)
          .in('word_id', idChunk),
      ])
    )
  );

  for (const [wRes, mRes, lsRes] of chunkResults) {
    throwIfDbError(wRes.error, 'تعذر تحميل الكلمات');
    throwIfDbError(mRes.error, 'تعذر تحميل المعاني');
    throwIfDbError(lsRes.error, 'تعذر تحميل حالات التعلم');

    for (const row of (wRes.data ?? []) as Array<Record<string, unknown>>) {
      const w = fromDbWord(row);
      wordsMap.set(w.id, w);
    }
    for (const row of (mRes.data ?? []) as Array<Record<string, unknown>>) {
      const m = fromDbMeaning(row);
      const list = meaningsByWord.get(m.wordId) ?? [];
      list.push(m);
      meaningsByWord.set(m.wordId, list);
    }
    for (const row of (lsRes.data ?? []) as Array<Record<string, unknown>>) {
      const ls = fromDbLearningState(row);
      statesByMeaning[ls.meaningId] = ls;
    }
  }

  let conjMap: Record<string, VerbConjugation> = {};
  if (params.withConjugations) {
    const conjIds = Array.from(meaningsByWord.values())
      .flat()
      .flatMap((m) => m.verbConjugationIds || []);
    if (conjIds.length > 0) {
      const conjs = await fetchConjugationsByIds(params.userId, conjIds);
      conjMap = Object.fromEntries(conjs.map((c) => [c.id, c]));
    }
  }

  const items: WordWithDetails[] = [];
  for (const wordId of uniqueIds) {
    const word = wordsMap.get(wordId);
    if (!word) continue;
    const meanings = (meaningsByWord.get(word.id) ?? []).sort((a, b) => {
      const diff = compareDatesAsc(a.createdAt, b.createdAt);
      return diff !== 0 ? diff : a.id.localeCompare(b.id);
    });
    if (meanings.length === 0) continue;
    const overallStatus = deriveWordOverallStatus(meanings.map((m) => m.learningStatus));
    const wordLearningStates: Record<string, LearningState> = {};
    const wordConjugations: Record<string, VerbConjugation> = {};
    for (const m of meanings) {
      if (statesByMeaning[m.id]) {
        wordLearningStates[m.id] = statesByMeaning[m.id];
      }
      for (const cId of m.verbConjugationIds || []) {
        if (conjMap[cId]) {
          wordConjugations[cId] = conjMap[cId];
        }
      }
    }
    items.push({
      word,
      meanings,
      learningStates: wordLearningStates,
      conjugations: wordConjugations,
      overallStatus,
      linkId: params.linkIdByWordId?.get(wordId),
    });
  }

  return items;
}

async function fetchAllWordLinksPaginated(params: {
  userId: string;
  targetType: TargetType;
  targetId: string;
}): Promise<WordLink[]> {
  const PAGE = 1000;
  const allLinks: WordLink[] = [];
  let from = 0;

  while (true) {
    const { data, error } = await supabase
      .from('word_links')
      .select('*')
      .eq('user_id', params.userId)
      .eq('target_type', params.targetType)
      .eq('target_id', params.targetId)
      .order('linked_at', { ascending: true })
      .order('id', { ascending: true })
      .range(from, from + PAGE - 1);
    throwIfDbError(error, 'تعذر تحميل روابط الكلمات');

    const rows = (data ?? []) as Array<Record<string, unknown>>;
    for (const row of rows) {
      allLinks.push(fromDbWordLink(row));
    }
    if (rows.length < PAGE) break;
    from += PAGE;
  }

  return allLinks;
}

export async function fetchAllWordsForTarget(params: {
  userId: string;
  targetType: TargetType;
  targetId: string;
  withConjugations?: boolean;
}): Promise<WordWithDetails[]> {
  const links = await fetchAllWordLinksPaginated(params);
  const linkIdByWordId = new Map(links.map((l) => [l.wordId, l.id]));
  const wordIds = links.map((l) => l.wordId);
  return hydrateWordsFromIds({
    userId: params.userId,
    wordIds,
    linkIdByWordId,
    withConjugations: params.withConjugations ?? true,
  });
}

// --- Active Study Scope & Global Stats ---

export interface ActiveStudySummary {
  activeFoldersCount: number;
  totalFoldersCount: number;
  activeTopicsCount: number;
  totalTopicsCount: number;
  activeTargets: Array<{ type: TargetType; id: string; name: string }>;
}

export interface ActiveStudyScope {
  folders: Folder[];
  topics: Topic[];
  activeWordIds: Set<string>;
  activeSourcesByWordId: Map<string, Array<{ type: TargetType; id: string; name: string }>>;
  summary: ActiveStudySummary;
}

export async function fetchActiveStudyScope(
  userId: string,
  opts?: { forceRefresh?: boolean }
): Promise<ActiveStudyScope> {
  if (!opts?.forceRefresh) {
    const cached = activeScopeCache.get(userId);
    if (cached && Date.now() < cached.expiresAt) {
      return cloneActiveStudyScope(cached.value);
    }
    const inflight = activeScopeInFlight.get(userId);
    if (inflight) {
      return inflight.then(cloneActiveStudyScope);
    }
  } else {
    activeScopeCache.delete(userId);
  }

  const startVersion = activeScopeVersionMap.get(userId) ?? 0;
  const promise = (async (): Promise<ActiveStudyScope> => {
    const [folders, topics] = await Promise.all([
      fetchFolders(userId, opts),
      fetchTopics(userId, opts),
    ]);
    const activeFolders = folders.filter((f) => f.isStudying);
    const activeTopics = topics.filter((t) => t.isStudying);

    const folderNameMap = new Map(activeFolders.map((f) => [f.id, f.name]));
    const topicNameMap = new Map(activeTopics.map((t) => [t.id, t.name]));

    const activeWordIds = new Set<string>();
    const activeSourcesByWordId = new Map<
      string,
      Array<{ type: TargetType; id: string; name: string }>
    >();

    const fetchLinksForTargets = async (targetType: TargetType, targetIds: string[]) => {
      if (targetIds.length === 0) return [] as WordLink[];
      const all: WordLink[] = [];
      for (const chunk of chunkArray(targetIds, 200)) {
        const PAGE = 1000;
        let from = 0;
        while (true) {
          const { data, error } = await supabase
            .from('word_links')
            .select('*')
            .eq('user_id', userId)
            .eq('target_type', targetType)
            .in('target_id', chunk)
            .range(from, from + PAGE - 1);
          throwIfDbError(error, 'تعذر تحميل نطاق المذاكرة');
          const rows = (data ?? []) as Array<Record<string, unknown>>;
          for (const row of rows) all.push(fromDbWordLink(row));
          if (rows.length < PAGE) break;
          from += PAGE;
        }
      }
      return all;
    };

    const [folderLinks, topicLinks] = await Promise.all([
      fetchLinksForTargets(
        'مجلد',
        activeFolders.map((f) => f.id)
      ),
      fetchLinksForTargets(
        'موضوع',
        activeTopics.map((t) => t.id)
      ),
    ]);

    for (const link of [...folderLinks, ...topicLinks]) {
      if (!link.wordId) continue;
      const targetName =
        link.targetType === 'مجلد'
          ? folderNameMap.get(link.targetId)
          : topicNameMap.get(link.targetId);
      if (!targetName) continue;

      activeWordIds.add(link.wordId);
      const list = activeSourcesByWordId.get(link.wordId) ?? [];
      if (!list.some((s) => s.type === link.targetType && s.id === link.targetId)) {
        list.push({ type: link.targetType, id: link.targetId, name: targetName });
        activeSourcesByWordId.set(link.wordId, list);
      }
    }

    const activeTargets: Array<{ type: TargetType; id: string; name: string }> = [
      ...activeFolders.map((f) => ({ type: 'مجلد' as TargetType, id: f.id, name: f.name })),
      ...activeTopics.map((t) => ({ type: 'موضوع' as TargetType, id: t.id, name: t.name })),
    ];

    const scope: ActiveStudyScope = {
      folders,
      topics,
      activeWordIds,
      activeSourcesByWordId,
      summary: {
        activeFoldersCount: activeFolders.length,
        totalFoldersCount: folders.length,
        activeTopicsCount: activeTopics.length,
        totalTopicsCount: topics.length,
        activeTargets,
      },
    };

    if ((activeScopeVersionMap.get(userId) ?? 0) === startVersion) {
      activeScopeCache.set(userId, {
        value: scope,
        expiresAt: Date.now() + SCOPE_CACHE_TTL_MS,
      });
    }
    return scope;
  })();

  activeScopeInFlight.set(userId, promise);
  try {
    const result = await promise;
    return cloneActiveStudyScope(result);
  } finally {
    if (activeScopeInFlight.get(userId) === promise) {
      activeScopeInFlight.delete(userId);
    }
  }
}

export async function computeActiveGlobalStats(
  userId: string,
  activeWordIds: Set<string>
): Promise<GlobalStats> {
  const stats = getEmptyGlobalStats(userId);
  const uniqueIds = Array.from(activeWordIds).filter(Boolean);
  if (uniqueIds.length === 0) return stats;

  const existingWordIds = new Set<string>();
  const meaningsByWord = new Map<string, Meaning[]>();

  const chunks = chunkArray(uniqueIds, DB_IN_BATCH_SIZE);
  const results = await Promise.all(
    chunks.map((idChunk) =>
      Promise.all([
        supabase.from('words').select('id').eq('user_id', userId).in('id', idChunk),
        supabase.from('meanings').select('*').eq('user_id', userId).in('word_id', idChunk),
      ])
    )
  );

  for (const [wRes, mRes] of results) {
    throwIfDbError(wRes.error, 'تعذر حساب إحصائيات الكلمات');
    throwIfDbError(mRes.error, 'تعذر حساب إحصائيات المعاني');
    for (const row of (wRes.data ?? []) as Array<{ id?: string }>) {
      if (row.id) existingWordIds.add(String(row.id));
    }
    for (const row of (mRes.data ?? []) as Array<Record<string, unknown>>) {
      const m = fromDbMeaning(row);
      const list = meaningsByWord.get(m.wordId) ?? [];
      list.push(m);
      meaningsByWord.set(m.wordId, list);
    }
  }

  for (const wordId of existingWordIds) {
    const wordMeanings = meaningsByWord.get(wordId) ?? [];
    stats.totalWords += 1;
    stats.totalMeanings += wordMeanings.length;
    const status = deriveWordOverallStatus(wordMeanings.map((m) => m.learningStatus));
    adjustStatusCounter(stats, status, 1);
  }

  return stats;
}

export async function fetchWordsForGlobalReview(params: {
  userId: string;
  dueOnly?: boolean;
  filter?: 'all' | 'due' | 'due_scheduled' | 'weak' | 'favorite';
  maxItems?: number;
  activeScope?: ActiveStudyScope;
}): Promise<WordWithDetails[]> {
  const cap = params.maxItems ?? 60;
  const effectiveFilter = params.filter ?? (params.dueOnly ? 'due' : 'all');
  const queueMode =
    effectiveFilter === 'due'
      ? 'daily'
      : effectiveFilter === 'due_scheduled'
      ? 'scheduled_only'
      : effectiveFilter;

  const now = new Date();
  const { data, error } = await supabase.rpc('rpc_get_daily_session_queue', {
    p_scope_mode: 'global',
    p_target_type: null,
    p_target_id: null,
    p_queue_mode: queueMode,
    p_new_words_per_day: DEFAULT_FSRS_CONFIG.newWordsPerDay,
    p_session_max_questions: cap,
    p_max_items: cap,
    p_with_conjugations: true,
    p_now: now.toISOString(),
    p_start_of_today: getStartOfTodayDate(now).toISOString(),
    p_end_of_today: getEndOfTodayDate(now).toISOString(),
    p_today_key: getLocalDayKey(now),
  });
  throwIfDbError(error, 'تعذر تحميل كلمات المراجعة');

  const rec = (data ?? {}) as { items?: unknown[] };
  return Array.isArray(rec.items)
    ? rec.items.map((raw) => hydrateWordWithDetailsFromRpc(raw))
    : [];
}

// --- Tadhakkur (Smart Notifications) ---

export type TadhakkurReason =
  | 'ضعيفة'
  | 'صعبة'
  | 'ضعيفة وصعبة'
  | 'كلمة اليوم'
  | 'مراجعة اليوم'
  | 'كلمة جديدة';

export interface TadhakkurWordCandidate {
  item: WordWithDetails;
  meaning: Meaning;
  learningState: LearningState;
  reason: TadhakkurReason;
  difficulty: number;
  lapseCount: number;
  sources: Array<{ type: TargetType; id: string; name: string }>;
}

export async function fetchWeakAndHardWordsForReminder(params: {
  userId: string;
  scopeMode?: 'active' | 'all';
  maxItems?: number;
  forceRefresh?: boolean;
}): Promise<{
  candidates: TadhakkurWordCandidate[];
  activeTargetsCount: number;
  totalWeakOrHardInAllSections: number;
}> {
  const cap = params.maxItems ?? 100;
  const scopeMode = params.scopeMode ?? 'active';

  const { data, error } = await supabase.rpc('rpc_get_tadhakkur_candidates', {
    p_scope_mode: scopeMode,
    p_max_items: cap,
  });
  throwIfDbError(error, 'تعذر تحميل كلمات تذكّر');

  const rec = (data ?? {}) as {
    candidates?: Array<Record<string, unknown>>;
    activeTargetsCount?: number;
    totalWeakOrHardInAllSections?: number;
  };

  const candidates: TadhakkurWordCandidate[] = [];
  for (const raw of Array.isArray(rec.candidates) ? rec.candidates : []) {
    const hydratedItem = hydrateWordWithDetailsFromRpc(raw.item);
    const meaning = hydratedItem.meanings[0];
    if (!meaning) continue;
    const learningState = hydratedItem.learningStates[meaning.id];
    if (!learningState) continue;
    const sources = Array.isArray(raw.sources)
      ? (raw.sources as Array<{ type: TargetType; id: string; name: string }>)
      : [];

    candidates.push({
      item: hydratedItem,
      meaning,
      learningState,
      reason: (raw.reason as TadhakkurReason) ?? 'ضعيفة',
      difficulty: Number(raw.difficulty ?? 0),
      lapseCount: Number(raw.lapseCount ?? 0),
      sources,
    });
  }

  return {
    candidates,
    activeTargetsCount: Number(rec.activeTargetsCount ?? 0),
    totalWeakOrHardInAllSections: Number(rec.totalWeakOrHardInAllSections ?? 0),
  };
}

export async function fetchTodayWordsForReminder(params: {
  userId: string;
  newWordsPerDay: number;
  sessionMaxQuestions?: number;
  maxItems?: number;
}): Promise<{
  candidates: TadhakkurWordCandidate[];
  activeTargetsCount: number;
  totalWeakOrHardInAllSections: number;
}> {
  const maxItems = params.maxItems ?? 5000;

  // Fetch all three sources in parallel so NO word from today's list is missed:
  // 1) 'daily' queue (remaining new words + overdue + due_now + same_day)
  // 2) 'due' queue ('scheduled_only' — ALL due/overdue/same_day with NO sessionMaxQuestions cap)
  // 3) Today's daily_quotas (words ALREADY learned or reviewed today — e.g. rated Good/Strong!)
  const [dailyRes, dueRes, quotaRes] = await Promise.allSettled([
    fetchGlobalDailySessionPlan({
      userId: params.userId,
      newWordsPerDay: params.newWordsPerDay,
      sessionMaxQuestions: params.sessionMaxQuestions,
      hydrateScope: 'daily',
      withConjugations: false,
      maxItems,
    }),
    fetchGlobalDailySessionPlan({
      userId: params.userId,
      newWordsPerDay: params.newWordsPerDay,
      sessionMaxQuestions: params.sessionMaxQuestions,
      hydrateScope: 'due',
      withConjugations: false,
      maxItems,
    }),
    fetchDailyQuotaState(params.userId),
  ]);

  const dailyPlan = dailyRes.status === 'fulfilled' ? dailyRes.value : null;
  const duePlan = dueRes.status === 'fulfilled' ? dueRes.value : null;
  if (!dailyPlan && !duePlan && quotaRes.status === 'rejected') {
    throw dailyRes.status === 'rejected'
      ? dailyRes.reason
      : new Error('تعذر تحميل قائمة كلمات اليوم.');
  }

  const combinedItems: WordWithDetails[] = [
    ...(dailyPlan?.dailyItems ?? []),
    ...(duePlan?.scheduledOnlyItems ?? []),
  ];

  const seenMeaningIds = new Set<string>();
  const candidates: TadhakkurWordCandidate[] = [];

  const pushEntry = (item: WordWithDetails, meaning: Meaning, learningState?: LearningState) => {
    if (!meaning || seenMeaningIds.has(meaning.id)) return;
    seenMeaningIds.add(meaning.id);

    const difficulty = Number(learningState?.fsrsData?.difficulty ?? 0);
    const lapseCount = Number(learningState?.lapseCount ?? 0);
    const isRelearning = Number(learningState?.fsrsData?.state ?? 0) === 3;
    const isWeak = (learningState?.status ?? meaning.learningStatus) === 'ضعيفة';
    const isHard =
      Boolean(learningState && learningState.reviewCount > 0) &&
      (difficulty >= 6.5 || lapseCount > 0 || isRelearning);

    const reason: TadhakkurReason =
      isWeak && isHard
        ? 'ضعيفة وصعبة'
        : isWeak
        ? 'ضعيفة'
        : isHard
        ? 'صعبة'
        : !learningState || learningState.reviewCount <= 0
        ? 'كلمة جديدة'
        : 'مراجعة اليوم';

    const singleMeaningItem: WordWithDetails = {
      ...item,
      meanings: [meaning],
    };

    const safeState: LearningState = learningState ?? {
      id: meaning.id,
      userId: params.userId,
      wordId: item.word.id,
      meaningId: meaning.id,
      status: meaning.learningStatus,
      nextReviewAt: new Date().toISOString(),
      fsrsData: {
        due: new Date().toISOString(),
        stability: 0,
        difficulty: 0,
        elapsed_days: 0,
        scheduled_days: 0,
        learning_steps: 0,
        reps: 0,
        lapses: 0,
        state: 0,
      },
      reviewCount: 0,
      lapseCount: 0,
    };

    candidates.push({
      item: singleMeaningItem,
      meaning,
      learningState: safeState,
      reason,
      difficulty,
      lapseCount,
      sources: [],
    });
  };

  for (const item of combinedItems) {
    for (const meaning of item.meanings) {
      pushEntry(item, meaning, item.learningStates[meaning.id]);
    }
  }

  // Hydrate any words already studied/reviewed today (pushed to 'future' by FSRS after rating Good/Easy)
  const extraTodayIds = new Set<string>();
  if (quotaRes.status === 'fulfilled') {
    for (const id of quotaRes.value.newMeaningIds) {
      if (id && !seenMeaningIds.has(id)) extraTodayIds.add(id);
    }
    for (const id of quotaRes.value.reviewedMeaningIds) {
      if (id && !seenMeaningIds.has(id)) extraTodayIds.add(id);
    }
  }

  // Extra safety net: include any meaning whose first_learned_day or last_success_day matches today
  try {
    const todayKey = getLocalDayKey(new Date());
    const { data: todayLsRows, error: todayLsErr } = await supabase
      .from('learning_states')
      .select('meaning_id')
      .eq('user_id', params.userId)
      .or(`first_learned_day.eq.${todayKey},last_success_day.eq.${todayKey}`);
    if (!todayLsErr && Array.isArray(todayLsRows)) {
      for (const row of todayLsRows as Array<{ meaning_id?: unknown }>) {
        const mid = typeof row.meaning_id === 'string' ? row.meaning_id : '';
        if (mid && !seenMeaningIds.has(mid)) {
          extraTodayIds.add(mid);
        }
      }
    }
  } catch {
    // Non-fatal safety net
  }

  const quotaIds = Array.from(extraTodayIds);
  if (quotaIds.length > 0) {
    const CHUNK = 100;
    const fetchedMeanings: Meaning[] = [];
    for (let i = 0; i < quotaIds.length; i += CHUNK) {
      const chunk = quotaIds.slice(i, i + CHUNK);
      const { data: mRows } = await supabase
        .from('meanings')
        .select('*')
        .eq('user_id', params.userId)
        .in('id', chunk);
      for (const row of (mRows ?? []) as Array<Record<string, unknown>>) {
        fetchedMeanings.push(fromDbMeaning(row));
      }
    }

    if (fetchedMeanings.length > 0) {
      const wordIds = Array.from(new Set(fetchedMeanings.map((m) => m.wordId)));
      const meaningIds = fetchedMeanings.map((m) => m.id);
      const wordsById = new Map<string, Word>();
      const statesByMeaningId = new Map<string, LearningState>();

      for (let i = 0; i < wordIds.length; i += CHUNK) {
        const chunk = wordIds.slice(i, i + CHUNK);
        const { data: wRows } = await supabase
          .from('words')
          .select('*')
          .eq('user_id', params.userId)
          .in('id', chunk);
        for (const row of (wRows ?? []) as Array<Record<string, unknown>>) {
          const parsed = fromDbWord(row);
          wordsById.set(parsed.id, parsed);
        }
      }

      for (let i = 0; i < meaningIds.length; i += CHUNK) {
        const chunk = meaningIds.slice(i, i + CHUNK);
        const { data: lsRows } = await supabase
          .from('learning_states')
          .select('*')
          .eq('user_id', params.userId)
          .in('meaning_id', chunk);
        for (const row of (lsRows ?? []) as Array<Record<string, unknown>>) {
          const parsed = fromDbLearningState(row);
          statesByMeaningId.set(parsed.meaningId, parsed);
        }
      }

      for (const meaning of fetchedMeanings) {
        const word = wordsById.get(meaning.wordId);
        if (!word) continue;
        const ls = statesByMeaningId.get(meaning.id);
        const item: WordWithDetails = {
          word,
          meanings: [meaning],
          learningStates: ls ? { [meaning.id]: ls } : {},
          conjugations: {},
          overallStatus: ls?.status ?? meaning.learningStatus,
        };
        pushEntry(item, meaning, ls);
      }
    }
  }

  return {
    candidates,
    activeTargetsCount:
      dailyPlan?.activeStudySummary.activeTargets.length ??
      duePlan?.activeStudySummary.activeTargets.length ??
      0,
    totalWeakOrHardInAllSections: candidates.length,
  };
}

// --- Dashboard Overview & Daily Session Plans ---

export interface DueWordOverviewItem {
  wordId: string;
  meaningId: string;
  germanWord: string;
  article: Word['article'];
  arabicTranslation: string;
  partOfSpeech: Word['partOfSpeech'];
  learningStatus: LearningStatusLabel;
  reviewCount: number;
  nextReviewAtMs: number;
  dueStatusLabel: string;
  isScheduledReview: boolean;
  isOverdue: boolean;
  sources: Array<{ type: TargetType; id: string; name: string }>;
}

export interface TodayDueOverview {
  totalDueMeanings: number;
  scheduledDueMeanings: number;
  newDueMeanings: number;
  totalDueWords: number;
  scheduledDueWords: number;
  sourceSummary: Array<{ type: TargetType; id: string; name: string; count: number }>;
  items: DueWordOverviewItem[];
}

export async function fetchTodayDueOverview(params: {
  userId: string;
  scheduledOnly?: boolean;
  previewLimit?: number;
}): Promise<TodayDueOverview> {
  const bundle = await fetchHomeDashboardBundle({
    userId: params.userId,
    newWordsPerDay: DEFAULT_FSRS_CONFIG.newWordsPerDay,
    sessionMaxQuestions: DEFAULT_FSRS_CONFIG.sessionMaxQuestions,
    previewLimit: params.previewLimit ?? 15,
  });
  return params.scheduledOnly ? bundle.scheduledOverview : bundle.dailyOverview;
}

export interface DailySessionPlanMeta {
  totalTargetMeanings: number;
  overdueCount: number;
  dueNowCount: number;
  sameDayPendingCount: number;
  scheduledDueTotal: number;
  carriedOverReviewCount: number;
  dueTodayScheduledCount: number;
  dailyReviewLimit: number;
  usedReviewTodayCount: number;
  remainingReviewQuota: number;
  scheduledInTodayPlanCount: number;
  deferredBacklogReviewCount: number;
  totalUnlearnedInTarget: number;
  newWordsPerDay: number;
  usedTodayGlobalCount: number;
  remainingNewQuota: number;
  availableNewTodayCount: number;
  totalDailyQueueCount: number;
  completedTodayCount?: number;
}

export interface TargetDailySessionPlan {
  meta: DailySessionPlanMeta;
  dailyItems: WordWithDetails[];
  scheduledOnlyItems: WordWithDetails[];
  allRespectingQuotaItems: WordWithDetails[];
  completedTodayItems?: WordWithDetails[];
  completedNewTodayItems?: WordWithDetails[];
  completedReviewTodayItems?: WordWithDetails[];
  allItemsRaw: WordWithDetails[];
  quotaState: { newMeaningIds: Set<string>; reviewedMeaningIds: Set<string> };
}

const TARGET_DAILY_QUOTA_PREFIX = 'smart_vocab_target_daily_quota_v1:';

interface StoredTargetDailyQuotaMap {
  [targetKey: string]: {
    newMeaningIds: string[];
    reviewedMeaningIds: string[];
  };
}

function getTargetScopeKey(targetType: TargetType, targetId: string): string {
  return `${targetType}::${targetId}`;
}

function getTargetDailyQuotaStorageKey(userId: string, todayKey: string): string {
  return `${TARGET_DAILY_QUOTA_PREFIX}${userId}:${todayKey}`;
}

function readTargetDailyQuotaMap(userId: string, todayKey: string): StoredTargetDailyQuotaMap {
  if (typeof window === 'undefined') return {};
  const storageKey = getTargetDailyQuotaStorageKey(userId, todayKey);
  try {
    const userPrefix = `${TARGET_DAILY_QUOTA_PREFIX}${userId}:`;
    for (let i = localStorage.length - 1; i >= 0; i -= 1) {
      const k = localStorage.key(i);
      if (k && k.startsWith(userPrefix) && k !== storageKey) {
        localStorage.removeItem(k);
      }
    }
    const raw = localStorage.getItem(storageKey);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return {};
    const result: StoredTargetDailyQuotaMap = {};
    for (const [k, val] of Object.entries(parsed as Record<string, unknown>)) {
      if (!val || typeof val !== 'object') continue;
      const rec = val as { newMeaningIds?: unknown[]; reviewedMeaningIds?: unknown[] };
      result[k] = {
        newMeaningIds: Array.isArray(rec.newMeaningIds)
          ? rec.newMeaningIds.filter((x): x is string => typeof x === 'string' && x.length > 0)
          : [],
        reviewedMeaningIds: Array.isArray(rec.reviewedMeaningIds)
          ? rec.reviewedMeaningIds.filter((x): x is string => typeof x === 'string' && x.length > 0)
          : [],
      };
    }
    return result;
  } catch {
    return {};
  }
}

function recordTargetDailyQuotaUsage(params: {
  userId: string;
  todayKey: string;
  targetType: TargetType;
  targetId: string;
  meaningId: string;
  addNew: boolean;
  addReviewed: boolean;
}): void {
  if (typeof window === 'undefined') return;
  if (!params.addNew && !params.addReviewed) return;
  try {
    const map = readTargetDailyQuotaMap(params.userId, params.todayKey);
    const scopeKey = getTargetScopeKey(params.targetType, params.targetId);
    const entry = map[scopeKey] ?? { newMeaningIds: [], reviewedMeaningIds: [] };
    const newSet = new Set(entry.newMeaningIds);
    const revSet = new Set(entry.reviewedMeaningIds);
    if (params.addNew) {
      newSet.add(params.meaningId);
      revSet.delete(params.meaningId);
    } else if (params.addReviewed && !newSet.has(params.meaningId)) {
      revSet.add(params.meaningId);
    }
    map[scopeKey] = {
      newMeaningIds: Array.from(newSet).slice(0, 300),
      reviewedMeaningIds: Array.from(revSet).slice(0, 500),
    };
    localStorage.setItem(
      getTargetDailyQuotaStorageKey(params.userId, params.todayKey),
      JSON.stringify(map)
    );
  } catch {
    // Ignore storage quota or privacy mode errors
  }
}

export function clearTargetDailyQuotaCache(userId?: string): void {
  if (typeof window === 'undefined') return;
  try {
    const prefix = userId
      ? `${TARGET_DAILY_QUOTA_PREFIX}${userId}:`
      : TARGET_DAILY_QUOTA_PREFIX;
    for (let i = localStorage.length - 1; i >= 0; i -= 1) {
      const k = localStorage.key(i);
      if (k && k.startsWith(prefix)) {
        localStorage.removeItem(k);
      }
    }
  } catch {
    // Ignore storage errors
  }
}

export async function fetchDailyQuotaState(
  userId: string,
  now = new Date()
): Promise<{ newMeaningIds: Set<string>; reviewedMeaningIds: Set<string> }> {
  const todayKey = getLocalDayKey(now);
  const { data, error } = await supabase
    .from('daily_quotas')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();
  throwIfDbError(error, 'تعذر تحميل الحصة اليومية');

  if (!data) {
    return { newMeaningIds: new Set(), reviewedMeaningIds: new Set() };
  }
  const parsed = fromDbDailyQuota(data as Record<string, unknown>);
  if (parsed.dateKey !== todayKey) {
    return { newMeaningIds: new Set(), reviewedMeaningIds: new Set() };
  }
  return {
    newMeaningIds: new Set(parsed.newMeaningIds.filter(Boolean)),
    reviewedMeaningIds: new Set((parsed.reviewedMeaningIds ?? []).filter(Boolean)),
  };
}

export async function fetchDailyNewQuotaUsedIds(
  userId: string,
  now = new Date()
): Promise<Set<string>> {
  const state = await fetchDailyQuotaState(userId, now);
  return state.newMeaningIds;
}

export async function fetchTargetDailySessionPlan(params: {
  userId: string;
  targetType: TargetType;
  targetId: string;
  newWordsPerDay: number;
  sessionMaxQuestions?: number;
  withConjugations?: boolean;
  preloadedItems?: WordWithDetails[];
  preloadedQuotaState?: { newMeaningIds: Set<string>; reviewedMeaningIds: Set<string> };
}): Promise<TargetDailySessionPlan> {
  const now = new Date();
  const todayKey = getLocalDayKey(now);
  const nowMs = now.getTime();
  const startOfTodayMs = getStartOfTodayMs(now);
  const endOfTodayMs = getEndOfTodayMs(now);
  const dailyLimit = Math.max(1, Math.floor(params.newWordsPerDay || 20));
  const dailyReviewLimit = Math.max(
    dailyLimit,
    Math.max(1, Math.floor(params.sessionMaxQuestions || dailyLimit))
  );
  const withConjugations = params.withConjugations ?? true;

  const hydratePreloadedItemsConjugations = async (
    items: WordWithDetails[]
  ): Promise<WordWithDetails[]> => {
    if (!withConjugations || items.length === 0) return items;
    const missingConjIds = new Set<string>();
    for (const item of items) {
      for (const m of item.meanings) {
        for (const cId of m.verbConjugationIds || []) {
          if (cId && !item.conjugations[cId]) {
            missingConjIds.add(cId);
          }
        }
      }
    }
    if (missingConjIds.size === 0) return items;
    const fetched = await fetchConjugationsByIds(params.userId, Array.from(missingConjIds));
    if (fetched.length === 0) return items;
    const fetchedMap = new Map(fetched.map((c) => [c.id, c]));
    return items.map((item) => {
      let hasNewConj = false;
      const mergedConj: Record<string, VerbConjugation> = { ...item.conjugations };
      for (const m of item.meanings) {
        for (const cId of m.verbConjugationIds || []) {
          const c = fetchedMap.get(cId);
          if (c && !mergedConj[cId]) {
            mergedConj[cId] = c;
            hasNewConj = true;
          }
        }
      }
      return hasNewConj ? { ...item, conjugations: mergedConj } : item;
    });
  };

  const [allItemsRaw, quotaState] = await Promise.all([
    params.preloadedItems
      ? hydratePreloadedItemsConjugations(params.preloadedItems)
      : fetchAllWordsForTarget({
          userId: params.userId,
          targetType: params.targetType,
          targetId: params.targetId,
          withConjugations,
        }),
    params.preloadedQuotaState
      ? Promise.resolve(params.preloadedQuotaState)
      : fetchDailyQuotaState(params.userId, now),
  ]);

  const targetMeaningIds = new Set<string>();
  for (const item of allItemsRaw) {
    for (const m of item.meanings) {
      targetMeaningIds.add(m.id);
    }
  }

  const targetQuotaMap = readTargetDailyQuotaMap(params.userId, todayKey);
  const currentScopeKey = getTargetScopeKey(params.targetType, params.targetId);
  const currentTargetStored = targetQuotaMap[currentScopeKey];
  const otherTargetsNewIds = new Set<string>();
  const otherTargetsReviewedIds = new Set<string>();
  for (const [k, rec] of Object.entries(targetQuotaMap)) {
    if (k === currentScopeKey) continue;
    for (const id of rec.newMeaningIds) otherTargetsNewIds.add(id);
    for (const id of rec.reviewedMeaningIds) otherTargetsReviewedIds.add(id);
  }

  const quotaUsedIds = new Set<string>();
  if (currentTargetStored) {
    for (const mId of currentTargetStored.newMeaningIds) {
      if (targetMeaningIds.has(mId)) {
        quotaUsedIds.add(mId);
      }
    }
  }
  for (const mId of quotaState.newMeaningIds) {
    if (targetMeaningIds.has(mId) && !otherTargetsNewIds.has(mId)) {
      quotaUsedIds.add(mId);
    }
  }
  for (const item of allItemsRaw) {
    for (const m of item.meanings) {
      const ls = item.learningStates[m.id];
      if (ls?.firstLearnedDay === todayKey && !otherTargetsNewIds.has(m.id)) {
        quotaUsedIds.add(m.id);
      }
    }
  }

  const reviewedTodayIds = new Set<string>();
  if (currentTargetStored) {
    for (const mId of currentTargetStored.reviewedMeaningIds) {
      if (targetMeaningIds.has(mId) && !quotaUsedIds.has(mId)) {
        reviewedTodayIds.add(mId);
      }
    }
  }
  for (const mId of quotaState.reviewedMeaningIds) {
    if (
      targetMeaningIds.has(mId) &&
      !quotaUsedIds.has(mId) &&
      !otherTargetsReviewedIds.has(mId)
    ) {
      reviewedTodayIds.add(mId);
    }
  }

  const targetScopedQuotaState = {
    newMeaningIds: quotaUsedIds,
    reviewedMeaningIds: reviewedTodayIds,
  };

  const usedTodayGlobalCount = quotaUsedIds.size;
  const remainingNewQuota = Math.max(0, dailyLimit - usedTodayGlobalCount);
  const usedReviewTodayCount = reviewedTodayIds.size;
  const remainingReviewQuota = Math.max(0, dailyReviewLimit - usedReviewTodayCount);

  interface PrioritizedEntry {
    item: WordWithDetails;
    listOrder: number;
    dueMs: number;
    createdMs: number;
    meaningId: string;
  }

  const overdueEntries: PrioritizedEntry[] = [];
  const dueNowEntries: PrioritizedEntry[] = [];
  const sameDayPendingEntries: PrioritizedEntry[] = [];
  const unlearnedEntries: PrioritizedEntry[] = [];
  const futureReviewedEntries: PrioritizedEntry[] = [];
  const seenMeaningIds = new Set<string>();
  let nextListOrder = 0;

  for (const item of allItemsRaw) {
    const wordCreatedMs = toMillisSafe(item.word.createdAt);
    for (const m of item.meanings) {
      if (seenMeaningIds.has(m.id)) continue;
      seenMeaningIds.add(m.id);

      const listOrder = nextListOrder++;
      const singleMeaningItem: WordWithDetails = {
        ...item,
        meanings: [m],
      };
      const ls = item.learningStates[m.id];
      const meaningCreatedMs = toMillisSafe(m.createdAt) || wordCreatedMs;

      if (!ls || ls.reviewCount <= 0) {
        unlearnedEntries.push({
          item: singleMeaningItem,
          listOrder,
          dueMs: 0,
          createdMs: meaningCreatedMs,
          meaningId: m.id,
        });
      } else {
        const dueMs = getLearningStateDueMs(ls);
        const entry: PrioritizedEntry = {
          item: singleMeaningItem,
          listOrder,
          dueMs,
          createdMs: meaningCreatedMs,
          meaningId: m.id,
        };
        if (dueMs < startOfTodayMs) {
          overdueEntries.push(entry);
        } else if (dueMs <= nowMs) {
          dueNowEntries.push(entry);
        } else if (dueMs <= endOfTodayMs) {
          sameDayPendingEntries.push(entry);
        } else {
          futureReviewedEntries.push(entry);
        }
      }
    }
  }

  const sortByListOrderAsc = (a: PrioritizedEntry, b: PrioritizedEntry) =>
    a.listOrder - b.listOrder;

  overdueEntries.sort(sortByListOrderAsc);
  dueNowEntries.sort(sortByListOrderAsc);
  sameDayPendingEntries.sort(sortByListOrderAsc);
  unlearnedEntries.sort(sortByListOrderAsc);
  futureReviewedEntries.sort(sortByListOrderAsc);

  const allScheduledCandidates = [...overdueEntries, ...dueNowEntries];
  const allowedScheduledReviews = allScheduledCandidates
    .slice(0, remainingReviewQuota)
    .sort(sortByListOrderAsc);
  const deferredBacklogReviewCount = Math.max(
    0,
    allScheduledCandidates.length - allowedScheduledReviews.length
  );
  const allowedNewEntries = unlearnedEntries.slice(0, remainingNewQuota);

  const dailyItems = [
    ...allowedScheduledReviews,
    ...sameDayPendingEntries,
    ...allowedNewEntries,
  ]
    .sort(sortByListOrderAsc)
    .map((e) => e.item);

  const scheduledOnlyItems = [
    ...overdueEntries,
    ...dueNowEntries,
    ...sameDayPendingEntries,
  ]
    .sort(sortByListOrderAsc)
    .map((e) => e.item);

  const allRespectingQuotaItems = [
    ...allowedScheduledReviews,
    ...sameDayPendingEntries,
    ...allowedNewEntries,
    ...futureReviewedEntries,
  ]
    .sort(sortByListOrderAsc)
    .map((e) => e.item);

  const completedNewTodayEntries: PrioritizedEntry[] = [];
  const completedReviewTodayEntries: PrioritizedEntry[] = [];
  for (const entry of futureReviewedEntries) {
    const ls = entry.item.learningStates[entry.meaningId];
    if (!ls) continue;
    const isNewToday = quotaUsedIds.has(entry.meaningId) || ls.firstLearnedDay === todayKey;
    if (isNewToday) {
      completedNewTodayEntries.push(entry);
      continue;
    }
    let reviewedTodayViaFsrs = false;
    if (ls.fsrsData?.last_review) {
      const parsedLast = new Date(ls.fsrsData.last_review);
      if (!Number.isNaN(parsedLast.getTime())) {
        reviewedTodayViaFsrs = getLocalDayKey(parsedLast) === todayKey;
      }
    }
    const isReviewedToday =
      reviewedTodayIds.has(entry.meaningId) ||
      isDailyCycleCompletedToday(ls, todayKey) ||
      ls.fsrsData?.dailyCycle?.dayKey === todayKey ||
      ls.lastSuccessDay === todayKey ||
      reviewedTodayViaFsrs;
    if (isReviewedToday) {
      completedReviewTodayEntries.push(entry);
    }
  }

  const completedNewTodayItems = completedNewTodayEntries
    .sort(sortByListOrderAsc)
    .map((e) => e.item);
  const completedReviewTodayItems = completedReviewTodayEntries
    .sort(sortByListOrderAsc)
    .map((e) => e.item);
  const completedTodayItems = [...completedNewTodayEntries, ...completedReviewTodayEntries]
    .sort(sortByListOrderAsc)
    .map((e) => e.item);

  const scheduledDueTotal =
    overdueEntries.length + dueNowEntries.length + sameDayPendingEntries.length;
  const scheduledInTodayPlanCount =
    allowedScheduledReviews.length + sameDayPendingEntries.length;

  return {
    meta: {
      totalTargetMeanings: seenMeaningIds.size,
      overdueCount: overdueEntries.length,
      dueNowCount: dueNowEntries.length,
      sameDayPendingCount: sameDayPendingEntries.length,
      scheduledDueTotal,
      carriedOverReviewCount: overdueEntries.length,
      dueTodayScheduledCount: dueNowEntries.length,
      dailyReviewLimit,
      usedReviewTodayCount,
      remainingReviewQuota,
      scheduledInTodayPlanCount,
      deferredBacklogReviewCount,
      totalUnlearnedInTarget: unlearnedEntries.length,
      newWordsPerDay: dailyLimit,
      usedTodayGlobalCount,
      remainingNewQuota,
      availableNewTodayCount: allowedNewEntries.length,
      totalDailyQueueCount: dailyItems.length,
      completedTodayCount: completedTodayItems.length,
    },
    dailyItems,
    scheduledOnlyItems,
    allRespectingQuotaItems,
    completedTodayItems,
    completedNewTodayItems,
    completedReviewTodayItems,
    allItemsRaw,
    quotaState: targetScopedQuotaState,
  };
}

export interface GlobalDailySessionPlan {
  meta: DailySessionPlanMeta;
  dailyItems: WordWithDetails[];
  scheduledOnlyItems: WordWithDetails[];
  allRespectingQuotaItems: WordWithDetails[];
  dueOverview: TodayDueOverview;
  activeStudySummary: ActiveStudySummary;
}

export interface HomeDashboardBundle {
  scope?: ActiveStudyScope;
  allStates?: LearningState[];
  quotaState: { newMeaningIds: Set<string>; reviewedMeaningIds: Set<string> };
  stats: GlobalStats;
  meta: DailySessionPlanMeta;
  activeStudySummary: ActiveStudySummary;
  dailyOverview: TodayDueOverview;
  scheduledOverview: TodayDueOverview;
}

function hydrateRpcOverview(raw: unknown, now: Date): TodayDueOverview {
  const rec = (raw ?? {}) as {
    totalDueMeanings?: number;
    scheduledDueMeanings?: number;
    newDueMeanings?: number;
    totalDueWords?: number;
    scheduledDueWords?: number;
    sourceSummary?: Array<{ type: TargetType; id: string; name: string; count: number }>;
    items?: Array<Record<string, unknown>>;
  };

  const items: DueWordOverviewItem[] = (Array.isArray(rec.items) ? rec.items : []).map((it) => {
    const reviewCount = Number(it.reviewCount ?? 0);
    const nextReviewAtMs = Number(it.nextReviewAtMs ?? now.getTime());
    const statusInfo = formatDueStatusArabic(
      {
        reviewCount,
        nextReviewAt: new Date(nextReviewAtMs),
      } as LearningState,
      now
    );

    return {
      wordId: String(it.wordId ?? ''),
      meaningId: String(it.meaningId ?? ''),
      germanWord: String(it.germanWord ?? ''),
      article: (it.article as Word['article']) ?? '',
      arabicTranslation: String(it.arabicTranslation ?? ''),
      partOfSpeech: (it.partOfSpeech as Word['partOfSpeech']) ?? 'أخرى',
      learningStatus: (it.learningStatus as LearningStatusLabel) ?? 'غير متعلمة',
      reviewCount,
      nextReviewAtMs,
      dueStatusLabel:
        typeof it.dueStatusLabel === 'string' && it.dueStatusLabel
          ? it.dueStatusLabel
          : statusInfo.label,
      isScheduledReview:
        typeof it.isScheduledReview === 'boolean'
          ? it.isScheduledReview
          : statusInfo.isScheduledReview,
      isOverdue: typeof it.isOverdue === 'boolean' ? it.isOverdue : statusInfo.isOverdue,
      sources: Array.isArray(it.sources)
        ? (it.sources as Array<{ type: TargetType; id: string; name: string }>)
        : [],
    };
  });

  return {
    totalDueMeanings: Number(rec.totalDueMeanings ?? 0),
    scheduledDueMeanings: Number(rec.scheduledDueMeanings ?? 0),
    newDueMeanings: Number(rec.newDueMeanings ?? 0),
    totalDueWords: Number(rec.totalDueWords ?? 0),
    scheduledDueWords: Number(rec.scheduledDueWords ?? 0),
    sourceSummary: Array.isArray(rec.sourceSummary) ? rec.sourceSummary : [],
    items,
  };
}

function hydrateQuotaState(raw: unknown): {
  newMeaningIds: Set<string>;
  reviewedMeaningIds: Set<string>;
} {
  const rec = (raw ?? {}) as { newMeaningIds?: unknown[]; reviewedMeaningIds?: unknown[] };
  return {
    newMeaningIds: new Set(
      Array.isArray(rec.newMeaningIds)
        ? rec.newMeaningIds.filter((x): x is string => typeof x === 'string' && x.length > 0)
        : []
    ),
    reviewedMeaningIds: new Set(
      Array.isArray(rec.reviewedMeaningIds)
        ? rec.reviewedMeaningIds.filter((x): x is string => typeof x === 'string' && x.length > 0)
        : []
    ),
  };
}

export async function fetchHomeDashboardBundle(params: {
  userId: string;
  newWordsPerDay: number;
  sessionMaxQuestions?: number;
  previewLimit?: number;
  forceRefresh?: boolean;
}): Promise<HomeDashboardBundle> {
  const now = new Date();
  const previewLimit = params.previewLimit ?? 15;
  const dailyLimit = Math.max(1, Math.floor(params.newWordsPerDay || 20));
  const reviewLimit = Math.max(
    dailyLimit,
    Math.max(1, Math.floor(params.sessionMaxQuestions || dailyLimit))
  );

  const { data, error } = await supabase.rpc('rpc_get_home_dashboard_bundle', {
    p_new_words_per_day: dailyLimit,
    p_session_max_questions: reviewLimit,
    p_preview_limit: previewLimit,
    p_now: now.toISOString(),
    p_start_of_today: getStartOfTodayDate(now).toISOString(),
    p_end_of_today: getEndOfTodayDate(now).toISOString(),
    p_today_key: getLocalDayKey(now),
  });
  throwIfDbError(error, 'تعذر تحميل ملخص الرئيسية');

  const rec = (data ?? {}) as Record<string, unknown>;
  const rawStats = (rec.stats ?? {}) as Record<string, unknown>;
  const stats: GlobalStats = {
    recordType: 'إحصائيات',
    userId: String(rawStats.userId ?? params.userId),
    totalWords: Number(rawStats.totalWords ?? 0),
    totalMeanings: Number(rawStats.totalMeanings ?? 0),
    learnedWords: Number(rawStats.learnedWords ?? 0),
    strongWords: Number(rawStats.strongWords ?? 0),
    weakWords: Number(rawStats.weakWords ?? 0),
    unlearnedWords: Number(rawStats.unlearnedWords ?? 0),
    learningWords: Number(rawStats.learningWords ?? 0),
  };

  const rawSummary = (rec.activeStudySummary ?? {}) as Record<string, unknown>;
  const activeStudySummary: ActiveStudySummary = {
    activeFoldersCount: Number(rawSummary.activeFoldersCount ?? 0),
    totalFoldersCount: Number(rawSummary.totalFoldersCount ?? 0),
    activeTopicsCount: Number(rawSummary.activeTopicsCount ?? 0),
    totalTopicsCount: Number(rawSummary.totalTopicsCount ?? 0),
    activeTargets: Array.isArray(rawSummary.activeTargets)
      ? (rawSummary.activeTargets as ActiveStudySummary['activeTargets'])
      : [],
  };

  const meta = rec.meta as DailySessionPlanMeta;
  const quotaState = hydrateQuotaState(rec.quotaState);
  const dailyOverview = hydrateRpcOverview(rec.dailyOverview, now);
  const scheduledOverview = hydrateRpcOverview(rec.scheduledOverview, now);

  return {
    quotaState,
    stats,
    meta,
    activeStudySummary,
    dailyOverview,
    scheduledOverview,
  };
}

export async function fetchGlobalDailySessionPlan(params: {
  userId: string;
  newWordsPerDay: number;
  sessionMaxQuestions?: number;
  previewMode?: 'daily' | 'scheduled_only';
  previewLimit?: number;
  hydrateScope?: 'none' | 'daily' | 'due' | 'all';
  withConjugations?: boolean;
  activeScope?: ActiveStudyScope;
  preloadedStates?: LearningState[];
  preloadedQuotaState?: { newMeaningIds: Set<string>; reviewedMeaningIds: Set<string> };
  maxItems?: number;
}): Promise<GlobalDailySessionPlan> {
  const now = new Date();
  const hydrateScope = params.hydrateScope ?? 'none';
  const dailyLimit = Math.max(1, Math.floor(params.newWordsPerDay || 20));
  const reviewLimit = Math.max(
    dailyLimit,
    Math.max(1, Math.floor(params.sessionMaxQuestions || dailyLimit))
  );

  if (hydrateScope === 'none') {
    const bundle = await fetchHomeDashboardBundle({
      userId: params.userId,
      newWordsPerDay: dailyLimit,
      sessionMaxQuestions: reviewLimit,
      previewLimit: params.previewLimit ?? 15,
    });
    return {
      meta: bundle.meta,
      dailyItems: [],
      scheduledOnlyItems: [],
      allRespectingQuotaItems: [],
      dueOverview:
        params.previewMode === 'scheduled_only' ? bundle.scheduledOverview : bundle.dailyOverview,
      activeStudySummary: bundle.activeStudySummary,
    };
  }

  const queueMode =
    hydrateScope === 'daily'
      ? 'daily'
      : hydrateScope === 'due'
      ? 'scheduled_only'
      : 'all_respecting_quota';
  const maxItems =
    typeof params.maxItems === 'number' && Number.isFinite(params.maxItems) && params.maxItems >= 1
      ? Math.floor(params.maxItems)
      : hydrateScope === 'daily'
      ? 250
      : hydrateScope === 'due'
      ? 150
      : 120;

  const { data, error } = await supabase.rpc('rpc_get_daily_session_queue', {
    p_scope_mode: 'global',
    p_target_type: null,
    p_target_id: null,
    p_queue_mode: queueMode,
    p_new_words_per_day: dailyLimit,
    p_session_max_questions: reviewLimit,
    p_max_items: maxItems,
    p_with_conjugations: params.withConjugations ?? true,
    p_now: now.toISOString(),
    p_start_of_today: getStartOfTodayDate(now).toISOString(),
    p_end_of_today: getEndOfTodayDate(now).toISOString(),
    p_today_key: getLocalDayKey(now),
  });
  throwIfDbError(error, 'تعذر تحميل خطة الجلسة اليومية');

  const rec = (data ?? {}) as { meta: DailySessionPlanMeta; items?: unknown[] };
  const hydratedItems = Array.isArray(rec.items)
    ? rec.items.map((raw) => hydrateWordWithDetailsFromRpc(raw))
    : [];

  return {
    meta: rec.meta,
    dailyItems: hydrateScope === 'daily' ? hydratedItems : [],
    scheduledOnlyItems: hydrateScope === 'due' ? hydratedItems : [],
    allRespectingQuotaItems: hydrateScope === 'all' ? hydratedItems : [],
    dueOverview: {
      totalDueMeanings: rec.meta?.totalDailyQueueCount ?? 0,
      scheduledDueMeanings: rec.meta?.scheduledDueTotal ?? 0,
      newDueMeanings: rec.meta?.availableNewTodayCount ?? 0,
      totalDueWords: hydratedItems.length,
      scheduledDueWords: hydratedItems.length,
      sourceSummary: [],
      items: [],
    },
    activeStudySummary: params.activeScope?.summary ?? {
      activeFoldersCount: 0,
      totalFoldersCount: 0,
      activeTopicsCount: 0,
      totalTopicsCount: 0,
      activeTargets: [],
    },
  };
}

// --- Atomic FSRS Review Recording ---

export async function recordMeaningReviewOutcome(params: {
  userId: string;
  wordId: string;
  meaningId: string;
  rating: 1 | 2 | 3 | 4;
  fsrsConfig?: FsrsUserConfig;
  quizMode?: QuizModeId;
  passedMode?: boolean;
  skippedMode?: boolean;
  skipAllRemainingModes?: boolean;
  requiredModesOverride?: string[];
  deferTadhakkurRefresh?: boolean;
  targetScope?: { targetType: TargetType; targetId: string };
  preloadedWord?: Word;
  preloadedFolderIds?: string[];
  preloadedWordMeanings?: Meaning[];
}): Promise<{
  updatedState: LearningState;
  previousWordStatus: LearningStatusLabel;
  newWordStatus: LearningStatusLabel;
  nextIntervalLabel: string;
  folderIds: string[];
  updatedWordMeanings: Meaning[];
}> {
  const [wordRes, meaningsRes, lsRes] = await Promise.all([
    params.preloadedWord
      ? Promise.resolve({ data: null, error: null })
      : supabase
          .from('words')
          .select('*')
          .eq('id', params.wordId)
          .eq('user_id', params.userId)
          .maybeSingle(),
    params.preloadedWordMeanings
      ? Promise.resolve({ data: null, error: null })
      : supabase
          .from('meanings')
          .select('*')
          .eq('word_id', params.wordId)
          .eq('user_id', params.userId),
    supabase
      .from('learning_states')
      .select('*')
      .eq('meaning_id', params.meaningId)
      .eq('user_id', params.userId)
      .maybeSingle(),
  ]);

  throwIfDbError(wordRes.error, 'تعذر قراءة بيانات الكلمة');
  throwIfDbError(meaningsRes.error, 'تعذر قراءة معاني الكلمة');
  throwIfDbError(lsRes.error, 'تعذر قراءة حالة التعلم');

  const wordObj: Word | null =
    params.preloadedWord ??
    (wordRes.data ? fromDbWord(wordRes.data as Record<string, unknown>) : null);
  const wordMeanings: Meaning[] =
    params.preloadedWordMeanings ??
    ((meaningsRes.data ?? []) as Array<Record<string, unknown>>).map((row) => fromDbMeaning(row));
  const meaningObj = wordMeanings.find((m) => m.id === params.meaningId) ?? null;

  const currentState: LearningState = lsRes.data
    ? fromDbLearningState(lsRes.data as Record<string, unknown>)
    : createInitialLearningState({
        userId: params.userId,
        wordId: params.wordId,
        meaningId: params.meaningId,
      });

  const requiredModes =
    params.requiredModesOverride && params.requiredModesOverride.length > 0
      ? params.requiredModesOverride
      : wordObj && meaningObj
      ? getRequiredMasteryModesForMeaning({
          word: wordObj,
          meaning: meaningObj,
          hasConjugations: (meaningObj.verbConjugationIds?.length ?? 0) > 0,
        })
      : undefined;

  const concreteMode =
    params.quizMode && params.quizMode !== 'mixed' && params.quizMode !== 'integrated'
      ? params.quizMode
      : undefined;

  const now = new Date();
  const todayKey = getLocalDayKey(now);
  const wasUnlearned = currentState.reviewCount === 0;
  const scheduled = scheduleNextReview(currentState, params.rating, now, params.fsrsConfig, {
    quizMode: concreteMode,
    passedMode: params.skippedMode || params.skipAllRemainingModes
      ? true
      : (params.passedMode ?? params.rating >= 2),
    skippedMode: params.skippedMode || params.skipAllRemainingModes,
    skipAllRemainingModes: params.skipAllRemainingModes,
    requiredModes,
  });
  const updatedState = scheduled.updatedState;
  const nextReviewDate =
    updatedState.nextReviewAt instanceof Date
      ? updatedState.nextReviewAt
      : toDateSafe(updatedState.nextReviewAt) ?? now;
  const cleanPassedModes = Array.from(
    new Set(
      (updatedState.passedQuizModes || []).map((m) => m.trim().slice(0, 40)).filter(Boolean)
    )
  ).slice(0, 20);
  const logId = generateId('rev');

  const { data: rpcRes, error: rpcErr } = await supabase.rpc('rpc_record_meaning_review', {
    p_word_id: params.wordId,
    p_meaning_id: params.meaningId,
    p_rating: params.rating,
    p_previous_status: scheduled.previousStatus,
    p_new_status: scheduled.newStatus,
    p_next_review_at: nextReviewDate.toISOString(),
    p_fsrs_data: updatedState.fsrsData,
    p_review_count: Math.max(0, Math.floor(updatedState.reviewCount)),
    p_lapse_count: Math.max(0, Math.floor(updatedState.lapseCount)),
    p_first_learned_day: updatedState.firstLearnedDay ?? null,
    p_last_success_day: updatedState.lastSuccessDay ?? null,
    p_success_days_count: Math.max(0, Math.floor(updatedState.successDaysCount ?? 0)),
    p_passed_quiz_modes: cleanPassedModes,
    p_was_unlearned: wasUnlearned,
    p_today_key: todayKey,
    p_end_of_today: getEndOfTodayDate(now).toISOString(),
    p_log_id: logId,
  });
  throwIfDbError(rpcErr, 'تعذر حفظ نتيجة المراجعة');

  const out = (rpcRes ?? {}) as {
    previousWordStatus?: LearningStatusLabel;
    newWordStatus?: LearningStatusLabel;
    folderIds?: string[];
  };

  const previousWordStatus = out.previousWordStatus ?? scheduled.previousStatus;
  const newWordStatus = out.newWordStatus ?? scheduled.newStatus;
  const folderIds = Array.isArray(out.folderIds) ? out.folderIds : [];
  const updatedWordMeanings = wordMeanings.map((m) =>
    m.id === params.meaningId ? { ...m, learningStatus: scheduled.newStatus } : m
  );

  if (params.targetScope) {
    const startedEarlier =
      !wasUnlearned && currentState.firstLearnedDay !== todayKey;
    const graduated = nextReviewDate.getTime() > getEndOfTodayMs(now);
    recordTargetDailyQuotaUsage({
      userId: params.userId,
      todayKey,
      targetType: params.targetScope.targetType,
      targetId: params.targetScope.targetId,
      meaningId: params.meaningId,
      addNew: wasUnlearned,
      addReviewed: startedEarlier && graduated,
    });
  }

  invalidateLearningStatesCache(params.userId);
  if (previousWordStatus !== newWordStatus && folderIds.length > 0) {
    invalidateFolderCache(params.userId);
  }

  if (!params.deferTadhakkurRefresh && typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('tadhakkur:pool-dirty'));
  }

  return {
    updatedState,
    previousWordStatus,
    newWordStatus,
    nextIntervalLabel: scheduled.nextIntervalLabel,
    folderIds,
    updatedWordMeanings,
  };
}

export async function markMeaningAsWeak(params: {
  userId: string;
  wordId: string;
  meaningId: string;
  requiredModesOverride?: string[];
  deferTadhakkurRefresh?: boolean;
  targetScope?: { targetType: TargetType; targetId: string };
  preloadedWord?: Word;
  preloadedWordMeanings?: Meaning[];
}): Promise<{
  updatedState: LearningState;
  previousWordStatus: LearningStatusLabel;
  newWordStatus: LearningStatusLabel;
  nextIntervalLabel: string;
  folderIds: string[];
  updatedWordMeanings: Meaning[];
}> {
  const [wordRes, meaningsRes, lsRes] = await Promise.all([
    params.preloadedWord
      ? Promise.resolve({ data: null, error: null })
      : supabase
          .from('words')
          .select('*')
          .eq('id', params.wordId)
          .eq('user_id', params.userId)
          .maybeSingle(),
    params.preloadedWordMeanings
      ? Promise.resolve({ data: null, error: null })
      : supabase
          .from('meanings')
          .select('*')
          .eq('word_id', params.wordId)
          .eq('user_id', params.userId),
    supabase
      .from('learning_states')
      .select('*')
      .eq('meaning_id', params.meaningId)
      .eq('user_id', params.userId)
      .maybeSingle(),
  ]);

  throwIfDbError(wordRes.error, 'تعذر قراءة بيانات الكلمة');
  throwIfDbError(meaningsRes.error, 'تعذر قراءة معاني الكلمة');
  throwIfDbError(lsRes.error, 'تعذر قراءة حالة التعلم');

  const wordObj: Word | null =
    params.preloadedWord ??
    (wordRes.data ? fromDbWord(wordRes.data as Record<string, unknown>) : null);
  const wordMeanings: Meaning[] =
    params.preloadedWordMeanings ??
    ((meaningsRes.data ?? []) as Array<Record<string, unknown>>).map((row) => fromDbMeaning(row));
  const meaningObj = wordMeanings.find((m) => m.id === params.meaningId) ?? null;

  const currentState: LearningState = lsRes.data
    ? fromDbLearningState(lsRes.data as Record<string, unknown>)
    : createInitialLearningState({
        userId: params.userId,
        wordId: params.wordId,
        meaningId: params.meaningId,
      });

  const requiredModes =
    params.requiredModesOverride && params.requiredModesOverride.length > 0
      ? params.requiredModesOverride
      : wordObj && meaningObj
      ? getRequiredMasteryModesForMeaning({
          word: wordObj,
          meaning: meaningObj,
          hasConjugations: (meaningObj.verbConjugationIds?.length ?? 0) > 0,
        })
      : undefined;

  const now = new Date();
  const todayKey = getLocalDayKey(now);
  const wasUnlearned = currentState.reviewCount === 0;
  const marked = buildWeakMarkedLearningState(currentState, now, requiredModes);
  const updatedState = marked.updatedState;
  const nextReviewDate =
    updatedState.nextReviewAt instanceof Date
      ? updatedState.nextReviewAt
      : toDateSafe(updatedState.nextReviewAt) ?? now;
  const logId = generateId('rev');

  const { data: rpcRes, error: rpcErr } = await supabase.rpc('rpc_record_meaning_review', {
    p_word_id: params.wordId,
    p_meaning_id: params.meaningId,
    p_rating: 1,
    p_previous_status: marked.previousStatus,
    p_new_status: marked.newStatus,
    p_next_review_at: nextReviewDate.toISOString(),
    p_fsrs_data: updatedState.fsrsData,
    p_review_count: Math.max(0, Math.floor(updatedState.reviewCount)),
    p_lapse_count: Math.max(0, Math.floor(updatedState.lapseCount)),
    p_first_learned_day: updatedState.firstLearnedDay ?? null,
    p_last_success_day: null,
    p_success_days_count: 0,
    p_passed_quiz_modes: [],
    p_was_unlearned: wasUnlearned,
    p_today_key: todayKey,
    p_end_of_today: getEndOfTodayDate(now).toISOString(),
    p_log_id: logId,
  });
  throwIfDbError(rpcErr, 'تعذر وسم الكلمة كضعيفة');

  const out = (rpcRes ?? {}) as {
    previousWordStatus?: LearningStatusLabel;
    newWordStatus?: LearningStatusLabel;
    folderIds?: string[];
  };

  const previousWordStatus = out.previousWordStatus ?? marked.previousStatus;
  const newWordStatus = out.newWordStatus ?? marked.newStatus;
  const folderIds = Array.isArray(out.folderIds) ? out.folderIds : [];
  const updatedWordMeanings = wordMeanings.map((m) =>
    m.id === params.meaningId ? { ...m, learningStatus: marked.newStatus } : m
  );

  if (params.targetScope && wasUnlearned) {
    recordTargetDailyQuotaUsage({
      userId: params.userId,
      todayKey,
      targetType: params.targetScope.targetType,
      targetId: params.targetScope.targetId,
      meaningId: params.meaningId,
      addNew: true,
      addReviewed: false,
    });
  }

  invalidateLearningStatesCache(params.userId);
  if (previousWordStatus !== newWordStatus && folderIds.length > 0) {
    invalidateFolderCache(params.userId);
  }

  if (!params.deferTadhakkurRefresh && typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('tadhakkur:pool-dirty'));
  }

  return {
    updatedState,
    previousWordStatus,
    newWordStatus,
    nextIntervalLabel: marked.nextIntervalLabel,
    folderIds,
    updatedWordMeanings,
  };
}

// --- Verb Conjugation Caching & Reuse ---

function normalizePronounsMap(
  raw: Record<string, string> | undefined
): VerbConjugation['tenses']['Präsens'] {
  const rec = raw ?? {};
  return {
    ich: String(rec.ich ?? '').trim().slice(0, 120),
    du: String(rec.du ?? '').trim().slice(0, 120),
    er: String(rec.er ?? '').trim().slice(0, 120),
    sie: String(rec.sie ?? '').trim().slice(0, 120),
    es: String(rec.es ?? '').trim().slice(0, 120),
    wir: String(rec.wir ?? '').trim().slice(0, 120),
    ihr: String(rec.ihr ?? '').trim().slice(0, 120),
    sie_pl: String(rec.sie_pl ?? '').trim().slice(0, 120),
    Sie: String(rec.Sie ?? '').trim().slice(0, 120),
  };
}

function normalizeConjugationPayload(
  userId: string,
  id: string,
  item: VerbConjugationApiItem
): VerbConjugation {
  const infinitive = String(item.infinitive ?? '').trim().toLowerCase().slice(0, 100) || 'verb';
  const contextualMeaning = (String(item.contextualMeaning ?? '').trim() || infinitive).slice(0, 200);
  const verbType = (String(item.verbType ?? '').trim() || 'فعل').slice(0, 60);
  const auxiliary =
    item.auxiliary === 'sein' || item.auxiliary === 'haben/sein' ? item.auxiliary : 'haben';
  const imp = item.extraForms?.['Imperativ'];
  const k1 = item.extraForms?.['Konjunktiv I'];
  const k2 = item.extraForms?.['Konjunktiv II'];

  return {
    id,
    userId,
    infinitive,
    contextualMeaning,
    verbType,
    auxiliary,
    tenses: {
      'Präsens': normalizePronounsMap(item.tenses?.['Präsens']),
      'Präteritum': normalizePronounsMap(item.tenses?.['Präteritum']),
      'Perfekt': normalizePronounsMap(item.tenses?.['Perfekt']),
      'Plusquamperfekt': normalizePronounsMap(item.tenses?.['Plusquamperfekt']),
      'Futur I': normalizePronounsMap(item.tenses?.['Futur I']),
      'Futur II': normalizePronounsMap(item.tenses?.['Futur II']),
    },
    extraForms: {
      'Imperativ': {
        du: String(imp?.du ?? '').trim().slice(0, 120),
        ihr: String(imp?.ihr ?? '').trim().slice(0, 120),
        Sie: String(imp?.Sie ?? '').trim().slice(0, 120),
        wir: String(imp?.wir ?? '').trim().slice(0, 120),
      },
      'Konjunktiv I': {
        ich: String(k1?.ich ?? '').trim().slice(0, 120),
        du: String(k1?.du ?? '').trim().slice(0, 120),
        er: String(k1?.er ?? '').trim().slice(0, 120),
        wir: String(k1?.wir ?? '').trim().slice(0, 120),
        ihr: String(k1?.ihr ?? '').trim().slice(0, 120),
        sie_pl: String(k1?.sie_pl ?? '').trim().slice(0, 120),
      },
      'Konjunktiv II': {
        ich: String(k2?.ich ?? '').trim().slice(0, 120),
        du: String(k2?.du ?? '').trim().slice(0, 120),
        er: String(k2?.er ?? '').trim().slice(0, 120),
        wir: String(k2?.wir ?? '').trim().slice(0, 120),
        ihr: String(k2?.ihr ?? '').trim().slice(0, 120),
        sie_pl: String(k2?.sie_pl ?? '').trim().slice(0, 120),
      },
      'Infinitiv': (String(item.extraForms?.['Infinitiv'] ?? '').trim() || infinitive).slice(0, 120),
      'Partizip I': String(item.extraForms?.['Partizip I'] ?? '').trim().slice(0, 120),
      'Partizip II': String(item.extraForms?.['Partizip II'] ?? '').trim().slice(0, 120),
    },
  };
}

export async function fetchConjugationsByInfinitivesBatch(
  userId: string,
  infinitives: string[]
): Promise<Map<string, VerbConjugation[]>> {
  const uniqueInfinitives = Array.from(
    new Set(infinitives.map((inf) => inf.trim().toLowerCase()).filter(Boolean))
  );
  const result = new Map<string, VerbConjugation[]>();
  for (const inf of uniqueInfinitives) {
    result.set(inf, []);
  }
  if (uniqueInfinitives.length === 0) return result;

  const chunks = chunkArray(uniqueInfinitives, DB_IN_BATCH_SIZE);
  const responses = await Promise.all(
    chunks.map((infChunk) =>
      supabase
        .from('verb_conjugations')
        .select('*')
        .eq('user_id', userId)
        .in('infinitive', infChunk)
    )
  );
  for (const res of responses) {
    throwIfDbError(res.error, 'تعذر البحث عن تصريفات الأفعال');
    for (const row of (res.data ?? []) as Array<Record<string, unknown>>) {
      const conj = fromDbVerbConjugation(row);
      const key = conj.infinitive.trim().toLowerCase();
      const list = result.get(key) ?? [];
      list.push(conj);
      result.set(key, list);
    }
  }
  return result;
}

export async function resolveAndCacheVerbConjugations(params: {
  userId: string;
  verbs: Array<{
    infinitive: string;
    contextualMeaning: string;
    auxiliary?: 'haben' | 'sein' | 'haben/sein';
  }>;
  model: GeminiModelId;
  allowApiFallback?: boolean;
  skipRemoteApi?: boolean;
  preloadedByInfinitive?: Map<string, VerbConjugation[]>;
}): Promise<string[]> {
  const uniqueVerbs = new Map<
    string,
    { infinitive: string; contextualMeaning: string; auxiliary?: string }
  >();
  for (const v of params.verbs) {
    const inf = v.infinitive.trim().toLowerCase();
    if (inf) {
      uniqueVerbs.set(`${inf}::${v.auxiliary || ''}`, {
        infinitive: inf,
        contextualMeaning: v.contextualMeaning.trim() || inf,
        auxiliary: v.auxiliary,
      });
    }
  }
  if (uniqueVerbs.size === 0) return [];

  const resolvedIds: string[] = [];
  const toGenerate: Array<{ infinitive: string; contextualMeaning: string }> = [];

  for (const entry of uniqueVerbs.values()) {
    try {
      let existingConjs: VerbConjugation[];
      if (params.preloadedByInfinitive?.has(entry.infinitive)) {
        existingConjs = params.preloadedByInfinitive.get(entry.infinitive) ?? [];
      } else {
        const { data, error } = await supabase
          .from('verb_conjugations')
          .select('*')
          .eq('user_id', params.userId)
          .eq('infinitive', entry.infinitive);
        throwIfDbError(error, 'تعذر فحص تصريف الفعل');
        existingConjs = ((data ?? []) as Array<Record<string, unknown>>).map((row) =>
          fromDbVerbConjugation(row)
        );
        if (params.preloadedByInfinitive) {
          params.preloadedByInfinitive.set(entry.infinitive, existingConjs);
        }
      }
      const cached = existingConjs.find(
        (c) =>
          (!entry.auxiliary || c.auxiliary === entry.auxiliary) &&
          (c.contextualMeaning === entry.contextualMeaning || existingConjs.length === 1)
      );

      if (cached) {
        resolvedIds.push(cached.id);
      } else {
        toGenerate.push({
          infinitive: entry.infinitive,
          contextualMeaning: entry.contextualMeaning,
        });
      }
    } catch (err) {
      if (params.allowApiFallback) {
        toGenerate.push({
          infinitive: entry.infinitive,
          contextualMeaning: entry.contextualMeaning,
        });
      } else {
        throw err;
      }
    }
  }

  if (toGenerate.length > 0 && !params.skipRemoteApi) {
    try {
      const apiResult = await conjugateVerbsApi({
        verbs: toGenerate,
        model: params.model,
      });
      const validItems = Array.isArray(apiResult.conjugations)
        ? apiResult.conjugations.filter((c) => c && String(c.infinitive ?? '').trim().length > 0)
        : [];
      if (validItems.length > 0) {
        const nowIso = new Date().toISOString();
        const createdConjs: VerbConjugation[] = [];
        for (const conj of validItems) {
          const id = generateId('vrb');
          const normalized = normalizeConjugationPayload(params.userId, id, conj);
          const { error: insErr } = await supabase.from('verb_conjugations').insert({
            id: normalized.id,
            user_id: params.userId,
            infinitive: normalized.infinitive,
            contextual_meaning: normalized.contextualMeaning,
            verb_type: normalized.verbType,
            auxiliary: normalized.auxiliary,
            tenses: normalized.tenses,
            extra_forms: normalized.extraForms,
            created_at: nowIso,
          });
          if (insErr) {
            // If unique constraint already hit by concurrent request, fetch existing
            if (insErr.code === '23505') {
              const { data: existingRow } = await supabase
                .from('verb_conjugations')
                .select('*')
                .eq('user_id', params.userId)
                .eq('infinitive', normalized.infinitive)
                .eq('auxiliary', normalized.auxiliary)
                .limit(1)
                .maybeSingle();
              if (existingRow) {
                const parsed = fromDbVerbConjugation(existingRow as Record<string, unknown>);
                resolvedIds.push(parsed.id);
                continue;
              }
            }
            if (!params.allowApiFallback) {
              throwIfDbError(insErr, 'تعذر حفظ تصريف الفعل');
            }
            continue;
          }
          resolvedIds.push(id);
          createdConjs.push(normalized);
        }

        if (params.preloadedByInfinitive && createdConjs.length > 0) {
          for (const c of createdConjs) {
            const key = c.infinitive.trim().toLowerCase();
            const existing = params.preloadedByInfinitive.get(key) ?? [];
            params.preloadedByInfinitive.set(key, [...existing, c]);
          }
        }
      }
    } catch (err) {
      if (!params.allowApiFallback) {
        throw err;
      }
    }
  }

  return Array.from(new Set(resolvedIds)).slice(0, 15);
}

// --- Unified Word Save (Manual Smart Entry & Excel Bulk Import) ---

export interface DraftMeaningInput {
  arabicTranslation: string;
  germanSentence: string;
  arabicSentenceTranslation: string;
  imageUrl: string;
  extractedVerbs: Array<{
    infinitive: string;
    contextualMeaning: string;
    auxiliary?: 'haben' | 'sein' | 'haben/sein';
  }>;
}

export interface SaveWordInput {
  userId: string;
  targetType: TargetType;
  targetId: string;
  germanWord: string;
  baseWord: string;
  partOfSpeech: PartOfSpeechLabel;
  article: Word['article'];
  singular: string;
  plural: string;
  spellingCorrection: string;
  inputLanguage: 'de' | 'ar';
  meanings: DraftMeaningInput[];
  model: GeminiModelId;
  allowConjugationFallback?: boolean;
  skipRemoteVerbConjugation?: boolean;
  preloadedWordsByNormalized?: Map<string, Word[]>;
  preloadedConjugationsByInfinitive?: Map<string, VerbConjugation[]>;
}

function adjustStatusCounter(
  counts: {
    strongWords: number;
    weakWords: number;
    unlearnedWords: number;
    learningWords: number;
    learnedWords: number;
  },
  status: LearningStatusLabel,
  delta: 1 | -1
) {
  if (status === 'قوية') {
    counts.strongWords = Math.max(0, counts.strongWords + delta);
    counts.learnedWords = Math.max(0, counts.learnedWords + delta);
  } else if (status === 'ضعيفة') {
    counts.weakWords = Math.max(0, counts.weakWords + delta);
    counts.learnedWords = Math.max(0, counts.learnedWords + delta);
  } else if (status === 'قيد التعلم') {
    counts.learningWords = Math.max(0, counts.learningWords + delta);
    counts.learnedWords = Math.max(0, counts.learnedWords + delta);
  } else {
    counts.unlearnedWords = Math.max(0, counts.unlearnedWords + delta);
  }
}

export async function findDuplicateWordsByNormalized(
  userId: string,
  germanWord: string
): Promise<Word[]> {
  const normalized = germanWord.trim().toLowerCase();
  if (!normalized) return [];
  const { data, error } = await supabase
    .from('words')
    .select('*')
    .eq('user_id', userId)
    .eq('normalized_word', normalized);
  throwIfDbError(error, 'تعذر التحقق من تكرار الكلمة');
  return ((data ?? []) as Array<Record<string, unknown>>).map((row) => fromDbWord(row));
}

export async function findDuplicateWordDocsBatch(
  userId: string,
  words: string[]
): Promise<Map<string, Word[]>> {
  const uniqueNormalized = Array.from(
    new Set(words.map((w) => w.trim().toLowerCase().slice(0, 120)).filter(Boolean))
  );
  const found = new Map<string, Word[]>();
  for (const norm of uniqueNormalized) {
    found.set(norm, []);
  }
  if (uniqueNormalized.length === 0) return found;

  const chunks = chunkArray(uniqueNormalized, DB_IN_BATCH_SIZE);
  const responses = await Promise.all(
    chunks.map((c) =>
      supabase
        .from('words')
        .select('*')
        .eq('user_id', userId)
        .in('normalized_word', c)
    )
  );

  for (const res of responses) {
    throwIfDbError(res.error, 'تعذر فحص تكرار الكلمات');
    for (const row of (res.data ?? []) as Array<Record<string, unknown>>) {
      const w = fromDbWord(row);
      const key = (w.normalizedWord || w.germanWord).trim().toLowerCase();
      if (key) {
        const list = found.get(key) ?? [];
        list.push(w);
        found.set(key, list);
      }
    }
  }
  return found;
}

export type DuplicateArticleKey = 'der' | 'die' | 'das' | 'die (pl.)' | '';

export interface GermanDuplicateSignature {
  rawLower: string;
  article: DuplicateArticleKey;
  bare: string;
  full: string;
}

function normalizeDuplicateArticleKey(raw?: string): DuplicateArticleKey {
  const clean = (raw || '').replace(/\s+/g, ' ').trim().toLowerCase();
  if (clean === 'der') return 'der';
  if (clean === 'die') return 'die';
  if (clean === 'das') return 'das';
  if (clean === 'die (pl.)' || clean === 'die(pl.)' || clean === 'die pl' || clean === 'die pl.') {
    return 'die (pl.)';
  }
  return '';
}

export function normalizeDuplicateInputKey(text: string): string {
  return text.replace(/\s+/g, ' ').trim().toLowerCase().slice(0, 120);
}

export function parseGermanDuplicateSignature(
  rawText: string,
  explicitArticle?: string
): GermanDuplicateSignature {
  const clean = normalizeDuplicateInputKey(rawText);
  const normExplicit = normalizeDuplicateArticleKey(explicitArticle);

  const match = clean.match(/^(der|die\s*\(\s*pl\.?\s*\)|die|das)\s+(.+)$/i);
  if (match) {
    const parsedArt = normalizeDuplicateArticleKey(match[1]);
    const bare = match[2].replace(/\s+/g, ' ').trim();
    const article = parsedArt || normExplicit;
    return {
      rawLower: clean,
      article,
      bare,
      full: article && bare ? `${article} ${bare}` : clean,
    };
  }

  return {
    rawLower: clean,
    article: normExplicit,
    bare: clean,
    full: normExplicit && clean ? `${normExplicit} ${clean}` : clean,
  };
}

export function articlesMatchForDuplicate(
  a: DuplicateArticleKey,
  b: DuplicateArticleKey
): boolean {
  if (!a || !b) return false;
  if (a === b) return true;
  // "die" in user sheets commonly refers to plural "die (Pl.)" as well
  return (a === 'die' && b === 'die (pl.)') || (a === 'die (pl.)' && b === 'die');
}

function doesStoredWordMatchCandidate(
  w: Word,
  cand: GermanDuplicateSignature
): boolean {
  const wSig = parseGermanDuplicateSignature(w.germanWord || w.normalizedWord, w.article);
  if (!cand.bare || !wSig.bare) return false;

  // Bare word must match verbatim (no fuzzy baseWord matching that conflates Haus/Häuser or gehen/gegangen)
  if (cand.bare !== wSig.bare) {
    return false;
  }

  // If both have an article, require matching article (distinguishes "der Band" vs "das Band")
  if (cand.article && wSig.article) {
    return articlesMatchForDuplicate(cand.article, wSig.article);
  }

  // If candidate includes an article (e.g. "das Essen") and stored has none,
  // avoid false match against verbs/adjectives like "essen"
  if (cand.article && !wSig.article) {
    return w.partOfSpeech === 'اسم' || w.partOfSpeech === 'أخرى';
  }

  // Candidate has no article (e.g. "Buch") -> matches stored word "{ article: 'das', germanWord: 'Buch' }"
  return true;
}

export async function findDuplicateWordDocsForTargetBatch(
  userId: string,
  targetType: TargetType,
  targetId: string,
  words: string[]
): Promise<Map<string, Word[]>> {
  const uniqueNormalized = Array.from(
    new Set(words.map((w) => normalizeDuplicateInputKey(w)).filter(Boolean))
  );
  const found = new Map<string, Word[]>();
  for (const norm of uniqueNormalized) {
    found.set(norm, []);
  }
  if (uniqueNormalized.length === 0) return found;

  const allLinks = await fetchAllWordLinksPaginated({ userId, targetType, targetId });
  const linkedWordIds = Array.from(new Set(allLinks.map((l) => l.wordId).filter(Boolean)));
  if (linkedWordIds.length === 0) {
    return found;
  }

  // Fetch all words belonging to this folder/topic by primary key ID so article-prefixed and bare words are always inspected
  const chunks = chunkArray(linkedWordIds, DB_IN_BATCH_SIZE);
  const responses = await Promise.all(
    chunks.map((idChunk) =>
      supabase
        .from('words')
        .select('*')
        .eq('user_id', userId)
        .in('id', idChunk)
    )
  );

  const targetWords: Word[] = [];
  for (const res of responses) {
    throwIfDbError(res.error, 'تعذر فحص تكرار الكلمات في هذا القسم');
    for (const row of (res.data ?? []) as Array<Record<string, unknown>>) {
      targetWords.push(fromDbWord(row));
    }
  }

  for (const norm of uniqueNormalized) {
    const candSig = parseGermanDuplicateSignature(norm);
    const matches = targetWords.filter((w) => doesStoredWordMatchCandidate(w, candSig));
    found.set(norm, matches);
  }

  return found;
}

export async function findDuplicateWordsBatch(
  userId: string,
  words: string[]
): Promise<Set<string>> {
  const docsMap = await findDuplicateWordDocsBatch(userId, words);
  const found = new Set<string>();
  for (const [key, list] of docsMap.entries()) {
    if (list.length > 0) {
      found.add(key);
    }
  }
  return found;
}

export interface SaveBatchWordItem {
  germanWord: string;
  baseWord: string;
  partOfSpeech: PartOfSpeechLabel;
  article: Word['article'];
  singular: string;
  plural: string;
  spellingCorrection: string;
  inputLanguage: 'de' | 'ar';
  meanings: DraftMeaningInput[];
}

export interface SaveWordResult {
  wordId: string;
  isNewWord: boolean;
  alreadyLinkedToTarget: boolean;
  addedMeaningsCount: number;
  savedWordDetails: WordWithDetails;
}

function generateOrderedId(prefix: string, batchStamp: string, index: number): string {
  const idxPad = String(index).padStart(3, '0');
  const randomPart =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}_${batchStamp}_${idxPad}_${randomPart}`;
}

export async function saveWordsBatchToTarget(params: {
  userId: string;
  targetType: TargetType;
  targetId: string;
  items: SaveBatchWordItem[];
  model: GeminiModelId;
  allowConjugationFallback?: boolean;
  skipRemoteVerbConjugation?: boolean;
  preloadedWordsByNormalized?: Map<string, Word[]>;
  preloadedConjugationsByInfinitive?: Map<string, VerbConjugation[]>;
  batchSize?: number;
}): Promise<SaveWordResult[]> {
  if (params.items.length === 0) return [];

  const chunkSize = Math.min(25, Math.max(1, params.batchSize ?? 20));
  const conjugationsByInfinitive =
    params.preloadedConjugationsByInfinitive ?? new Map<string, VerbConjugation[]>();

  // Preload missing verb infinitives once upfront
  const missingInfinitives: string[] = [];
  for (const item of params.items) {
    const norm = item.germanWord.trim().toLowerCase().slice(0, 120);
    if (!norm) {
      throw new Error('الكلمة الألمانية فارغة ولا يمكن حفظها.');
    }
    for (const m of item.meanings) {
      for (const v of m.extractedVerbs) {
        const inf = v.infinitive.trim().toLowerCase();
        if (inf && !conjugationsByInfinitive.has(inf)) {
          missingInfinitives.push(v.infinitive);
        }
      }
    }
  }

  if (missingInfinitives.length > 0) {
    const fetchedConjsMap = await fetchConjugationsByInfinitivesBatch(
      params.userId,
      missingInfinitives
    );
    for (const [k, v] of fetchedConjsMap.entries()) {
      conjugationsByInfinitive.set(k, v);
    }
  }

  const allResults: SaveWordResult[] = [];

  for (let start = 0; start < params.items.length; start += chunkSize) {
    const chunk = params.items.slice(start, start + chunkSize);
    const batchStamp = Date.now().toString(36);
    const rpcItems: Array<Record<string, unknown>> = [];
    let meaningSeq = 0;

    for (let idx = 0; idx < chunk.length; idx += 1) {
      const item = chunk[idx];
      const safeGerman = item.germanWord.trim().slice(0, 120);
      const norm = safeGerman.toLowerCase();
      const wordId = generateOrderedId('wrd', batchStamp, idx);

      const meaningsPayload: Array<Record<string, unknown>> = [];
      for (const m of item.meanings) {
        const cleanTrans = m.arabicTranslation.trim().slice(0, 250);
        if (!cleanTrans) continue;
        const verbIds = await resolveAndCacheVerbConjugations({
          userId: params.userId,
          verbs: m.extractedVerbs,
          model: params.model,
          allowApiFallback: params.allowConjugationFallback,
          skipRemoteApi: params.skipRemoteVerbConjugation,
          preloadedByInfinitive: conjugationsByInfinitive,
        });
        const mId = generateOrderedId('mng', batchStamp, meaningSeq);
        meaningSeq += 1;
        meaningsPayload.push({
          id: mId,
          arabicTranslation: cleanTrans,
          germanSentence: m.germanSentence.trim().slice(0, 500),
          arabicSentenceTranslation: m.arabicSentenceTranslation.trim().slice(0, 500),
          imageUrl: sanitizeImageUrl(m.imageUrl),
          verbConjugationIds: verbIds.slice(0, 15),
        });
      }

      rpcItems.push({
        wordId,
        germanWord: safeGerman,
        normalizedWord: norm,
        baseWord: (item.baseWord || safeGerman).trim().slice(0, 120) || safeGerman,
        partOfSpeech: item.partOfSpeech,
        article: item.article,
        singular: item.singular.trim().slice(0, 120),
        plural: item.plural.trim().slice(0, 120),
        spellingCorrection: item.spellingCorrection.trim().slice(0, 120),
        inputLanguage: item.inputLanguage,
        meanings: meaningsPayload,
      });
    }

    const { data, error } = await supabase.rpc('rpc_save_words_batch_to_target', {
      p_target_type: params.targetType,
      p_target_id: params.targetId,
      p_items: rpcItems,
    });
    throwIfDbError(error, 'تعذر حفظ الكلمات');

    const rpcRows = Array.isArray(data)
      ? (data as Array<{
          wordId: string;
          isNewWord: boolean;
          alreadyLinkedToTarget: boolean;
          addedMeaningsCount: number;
          linkId: string;
        }>)
      : [];

    const linkIdByWordId = new Map(rpcRows.map((r) => [r.wordId, r.linkId]));
    const hydratedList = await hydrateWordsFromIds({
      userId: params.userId,
      wordIds: rpcRows.map((r) => r.wordId),
      linkIdByWordId,
      withConjugations: false,
    });
    const hydratedByWordId = new Map(hydratedList.map((h) => [h.word.id, h]));

    if (params.preloadedWordsByNormalized) {
      for (const h of hydratedList) {
        const key = h.word.normalizedWord.trim().toLowerCase();
        const prev = params.preloadedWordsByNormalized.get(key) ?? [];
        if (!prev.some((w) => w.id === h.word.id)) {
          params.preloadedWordsByNormalized.set(key, [...prev, h.word]);
        }
      }
    }

    for (const row of rpcRows) {
      const savedWordDetails = hydratedByWordId.get(row.wordId);
      if (!savedWordDetails) continue;
      allResults.push({
        wordId: row.wordId,
        isNewWord: Boolean(row.isNewWord),
        alreadyLinkedToTarget: Boolean(row.alreadyLinkedToTarget),
        addedMeaningsCount: Number(row.addedMeaningsCount ?? 0),
        savedWordDetails,
      });
    }
  }

  if (allResults.some((r) => r.isNewWord || r.addedMeaningsCount > 0)) {
    invalidateLearningStatesCache(params.userId);
  }
  if (allResults.some((r) => !r.alreadyLinkedToTarget)) {
    if (params.targetType === 'مجلد') {
      invalidateFolderCache(params.userId);
    } else {
      invalidateTopicCache(params.userId);
    }
  }

  return allResults;
}

export async function saveWordWithMeaningsToTarget(input: SaveWordInput): Promise<SaveWordResult> {
  const results = await saveWordsBatchToTarget({
    userId: input.userId,
    targetType: input.targetType,
    targetId: input.targetId,
    items: [
      {
        germanWord: input.germanWord,
        baseWord: input.baseWord,
        partOfSpeech: input.partOfSpeech,
        article: input.article,
        singular: input.singular,
        plural: input.plural,
        spellingCorrection: input.spellingCorrection,
        inputLanguage: input.inputLanguage,
        meanings: input.meanings,
      },
    ],
    model: input.model,
    allowConjugationFallback: input.allowConjugationFallback,
    skipRemoteVerbConjugation: input.skipRemoteVerbConjugation,
    preloadedWordsByNormalized: input.preloadedWordsByNormalized,
    preloadedConjugationsByInfinitive: input.preloadedConjugationsByInfinitive,
    batchSize: 1,
  });

  if (results.length === 0) {
    throw new Error('تعذر حفظ الكلمة في قاعدة البيانات.');
  }
  return results[0];
}

// --- Edit Word & Meanings ---

export async function updateWordCore(word: Word): Promise<void> {
  const { error } = await supabase
    .from('words')
    .update({
      german_word: word.germanWord.trim().slice(0, 120),
      normalized_word: word.germanWord.trim().toLowerCase().slice(0, 120),
      base_word: word.baseWord.trim().slice(0, 120),
      part_of_speech: word.partOfSpeech,
      article: word.article,
      singular: word.singular.trim().slice(0, 120),
      plural: word.plural.trim().slice(0, 120),
      spelling_correction: word.spellingCorrection.trim().slice(0, 120),
      updated_at: new Date().toISOString(),
    })
    .eq('id', word.id)
    .eq('user_id', word.userId);
  throwIfDbError(error, 'تعذر تعديل الكلمة');
}

export async function toggleWordFavorite(wordId: string, isFavorite: boolean): Promise<void> {
  const { error } = await supabase
    .from('words')
    .update({
      is_favorite: Boolean(isFavorite),
      updated_at: new Date().toISOString(),
    })
    .eq('id', wordId);
  throwIfDbError(error, 'تعذر تحديث المفضلة');
}

export async function addMeaningToExistingWord(params: {
  userId: string;
  wordId: string;
  meaning: DraftMeaningInput;
  model: GeminiModelId;
}): Promise<Meaning> {
  const verbIds = await resolveAndCacheVerbConjugations({
    userId: params.userId,
    verbs: params.meaning.extractedVerbs,
    model: params.model,
  });

  const mId = generateId('mng');
  const cleanImage = sanitizeImageUrl(params.meaning.imageUrl);

  const { error } = await supabase.rpc('rpc_add_meaning_to_word', {
    p_word_id: params.wordId,
    p_meaning_id: mId,
    p_arabic_translation: params.meaning.arabicTranslation.trim().slice(0, 250),
    p_german_sentence: params.meaning.germanSentence.trim().slice(0, 500),
    p_arabic_sentence_translation: params.meaning.arabicSentenceTranslation.trim().slice(0, 500),
    p_image_url: cleanImage,
    p_verb_conjugation_ids: verbIds.slice(0, 15),
    p_initial_fsrs_data: null,
  });
  throwIfDbError(error, 'تعذر إضافة المعنى الجديد');

  invalidateLearningStatesCache(params.userId);
  invalidateFolderCache(params.userId);

  return {
    id: mId,
    wordId: params.wordId,
    userId: params.userId,
    arabicTranslation: params.meaning.arabicTranslation.trim().slice(0, 250),
    germanSentence: params.meaning.germanSentence.trim().slice(0, 500),
    arabicSentenceTranslation: params.meaning.arabicSentenceTranslation.trim().slice(0, 500),
    imageUrl: cleanImage,
    verbConjugationIds: verbIds.slice(0, 15),
    learningStatus: 'غير متعلمة',
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

export async function updateExistingMeaning(params: {
  userId: string;
  meaning: Meaning;
  extractedVerbs?: Array<{
    infinitive: string;
    contextualMeaning: string;
    auxiliary?: 'haben' | 'sein' | 'haben/sein';
  }>;
  model: GeminiModelId;
}): Promise<Meaning> {
  let verbIds = params.meaning.verbConjugationIds;
  if (params.extractedVerbs) {
    verbIds = await resolveAndCacheVerbConjugations({
      userId: params.userId,
      verbs: params.extractedVerbs,
      model: params.model,
    });
  }
  const cleanUrl = sanitizeImageUrl(params.meaning.imageUrl);
  const { error } = await supabase
    .from('meanings')
    .update({
      arabic_translation: params.meaning.arabicTranslation.trim().slice(0, 250),
      german_sentence: params.meaning.germanSentence.trim().slice(0, 500),
      arabic_sentence_translation: params.meaning.arabicSentenceTranslation.trim().slice(0, 500),
      image_url: cleanUrl,
      verb_conjugation_ids: verbIds.slice(0, 15),
      learning_status: params.meaning.learningStatus,
      updated_at: new Date().toISOString(),
    })
    .eq('id', params.meaning.id)
    .eq('user_id', params.userId);
  throwIfDbError(error, 'تعذر تعديل المعنى');
  return { ...params.meaning, imageUrl: cleanUrl, verbConjugationIds: verbIds };
}

export async function deleteSingleMeaning(userId: string, meaning: Meaning): Promise<void> {
  const { error } = await supabase.rpc('rpc_delete_single_meaning', {
    p_meaning_id: meaning.id,
  });
  throwIfDbError(error, 'تعذر حذف المعنى');
  invalidateLearningStatesCache(userId);
  invalidateFolderCache(userId);
}

// --- Safe Removal from Folder / Topic ---

export async function removeWordsFromTarget(params: {
  userId: string;
  targetType: TargetType;
  targetId: string;
  wordIds: string[];
}): Promise<{ unlinkedCount: number; permanentlyDeletedCount: number }> {
  const uniqueWordIds = Array.from(new Set(params.wordIds.filter(Boolean)));
  if (uniqueWordIds.length === 0) {
    return { unlinkedCount: 0, permanentlyDeletedCount: 0 };
  }

  const { data, error } = await supabase.rpc('rpc_remove_words_from_target', {
    p_target_type: params.targetType,
    p_target_id: params.targetId,
    p_word_ids: uniqueWordIds,
    p_delete_target: false,
  });
  throwIfDbError(error, 'تعذر إزالة الكلمات');

  const res = (data ?? {}) as { unlinkedCount?: number; permanentlyDeletedCount?: number };
  const unlinkedCount = Number(res.unlinkedCount ?? 0);
  const permanentlyDeletedCount = Number(res.permanentlyDeletedCount ?? 0);

  if (unlinkedCount > 0) {
    if (params.targetType === 'مجلد') {
      invalidateFolderCache(params.userId);
    } else {
      invalidateTopicCache(params.userId);
    }
  }
  if (permanentlyDeletedCount > 0) {
    invalidateLearningStatesCache(params.userId);
  }

  return { unlinkedCount, permanentlyDeletedCount };
}

// --- Copy / Move Words Between Folders & Topics ---

export async function transferWordsBetweenTargets(params: {
  userId: string;
  sourceType: TargetType;
  sourceId: string;
  destinationType: TargetType;
  destinationId: string;
  wordIds: string[];
  mode: 'copy' | 'move';
}): Promise<{
  transferredCount: number;
  alreadyInDestinationCount: number;
  removedFromSourceCount: number;
  removedWordIds: string[];
}> {
  if (params.sourceType === params.destinationType && params.sourceId === params.destinationId) {
    throw new Error('لا يمكن النقل أو النسخ إلى نفس الوجهة الحالية.');
  }

  const uniqueWordIds = Array.from(new Set(params.wordIds.filter(Boolean)));
  if (uniqueWordIds.length === 0) {
    return {
      transferredCount: 0,
      alreadyInDestinationCount: 0,
      removedFromSourceCount: 0,
      removedWordIds: [],
    };
  }

  const { data, error } = await supabase.rpc('rpc_transfer_words_between_targets', {
    p_source_type: params.sourceType,
    p_source_id: params.sourceId,
    p_destination_type: params.destinationType,
    p_destination_id: params.destinationId,
    p_word_ids: uniqueWordIds,
    p_mode: params.mode,
  });
  throwIfDbError(error, 'تعذر نقل أو نسخ الكلمات');

  const res = (data ?? {}) as {
    transferredCount?: number;
    alreadyInDestinationCount?: number;
    removedFromSourceCount?: number;
    removedWordIds?: string[];
  };

  const transferredCount = Number(res.transferredCount ?? 0);
  const alreadyInDestinationCount = Number(res.alreadyInDestinationCount ?? 0);
  const removedFromSourceCount = Number(res.removedFromSourceCount ?? 0);
  const removedWordIds = Array.isArray(res.removedWordIds) ? res.removedWordIds : [];

  if (transferredCount > 0 || removedFromSourceCount > 0) {
    if (params.sourceType === 'مجلد' || params.destinationType === 'مجلد') {
      invalidateFolderCache(params.userId);
    }
    if (params.sourceType === 'موضوع' || params.destinationType === 'موضوع') {
      invalidateTopicCache(params.userId);
    }
  }

  return {
    transferredCount,
    alreadyInDestinationCount,
    removedFromSourceCount,
    removedWordIds,
  };
}

// --- Resumable Staged Import Jobs ---

export async function createImportJobRecord(
  job: Omit<ImportJob, 'id' | 'createdAt' | 'updatedAt'>
): Promise<ImportJob> {
  const id = generateId('imp');
  const nowIso = new Date().toISOString();
  const { data, error } = await supabase
    .from('import_jobs')
    .insert({
      id,
      user_id: job.userId,
      file_name: job.fileName.trim().slice(0, 200),
      sheet_name: job.sheetName.trim().slice(0, 120),
      target_type: job.targetType,
      target_id: job.targetId,
      status: job.status,
      total_rows: Math.max(0, Math.floor(job.totalRows)),
      processed_rows: Math.max(0, Math.floor(job.processedRows)),
      succeeded_rows: Math.max(0, Math.floor(job.succeededRows)),
      failed_rows: Math.max(0, Math.floor(job.failedRows)),
      pending_rows: sanitizeImportPendingRows(job.pendingRows),
      created_at: nowIso,
      updated_at: nowIso,
    })
    .select()
    .single();
  throwIfDbError(error, 'تعذر إنشاء سجل الاستيراد');
  return fromDbImportJob(data as Record<string, unknown>);
}

export async function updateImportJobProgress(job: ImportJob): Promise<void> {
  const { error } = await supabase
    .from('import_jobs')
    .update({
      status: job.status,
      processed_rows: Math.max(0, Math.floor(job.processedRows)),
      succeeded_rows: Math.max(0, Math.floor(job.succeededRows)),
      failed_rows: Math.max(0, Math.floor(job.failedRows)),
      pending_rows: sanitizeImportPendingRows(job.pendingRows),
      updated_at: new Date().toISOString(),
    })
    .eq('id', job.id)
    .eq('user_id', job.userId);
  throwIfDbError(error, 'تعذر تحديث تقدم الاستيراد');
}

export async function fetchResumableImportJobs(
  userId: string,
  targetType: TargetType,
  targetId: string
): Promise<ImportJob[]> {
  const { data, error } = await supabase
    .from('import_jobs')
    .select('*')
    .eq('user_id', userId)
    .eq('target_type', targetType)
    .eq('target_id', targetId)
    .neq('status', 'مكتمل')
    .order('created_at', { ascending: false })
    .limit(25);
  throwIfDbError(error, 'تعذر تحميل مهام الاستيراد المعلقة');

  return ((data ?? []) as Array<Record<string, unknown>>)
    .map((row) => fromDbImportJob(row))
    .filter((j) => j.pendingRows.some((r) => r.status === 'pending' || r.status === 'failed'));
}

export async function deleteImportJobRecord(jobId: string): Promise<void> {
  const { error } = await supabase.from('import_jobs').delete().eq('id', jobId);
  throwIfDbError(error, 'تعذر حذف مهمة الاستيراد');
}

export async function resetAllStudyProgress(params: {
  userId: string;
  includeGrammarProgress?: boolean;
}): Promise<{ resetMeanings: number; resetFolders: number; grammarReset: boolean }> {
  const { userId, includeGrammarProgress = false } = params;
  const now = new Date();
  const nowIso = now.toISOString();
  const todayKey = getLocalDayKey(now);

  // 1. Delete all FSRS learning states (resets review counts, intervals, passed modes, lapses)
  const { error: lsError } = await supabase
    .from('learning_states')
    .delete()
    .eq('user_id', userId);
  throwIfDbError(lsError, 'تعذر حذف حالات التعلم والمراجعة');

  // 2. Reset every meaning back to 'غير متعلمة'
  const { error: meaningsError, count: resetMeaningsCount } = await supabase
    .from('meanings')
    .update({ learning_status: 'غير متعلمة', updated_at: nowIso }, { count: 'exact' })
    .eq('user_id', userId);
  throwIfDbError(meaningsError, 'تعذر إعادة تعيين حالات المعاني');

  // 3. Reset folder progress counters while preserving total_words, names, and studying flags
  const { data: folderRows, error: foldersReadError } = await supabase
    .from('folders')
    .select('id, total_words')
    .eq('user_id', userId);
  throwIfDbError(foldersReadError, 'تعذر قراءة قائمة المجلدات');

  const foldersList = (folderRows ?? []) as Array<{ id: string; total_words: number }>;
  await Promise.all(
    foldersList.map(async (f) => {
      const total = Math.max(0, Number(f.total_words ?? 0));
      const { error: fUpdateError } = await supabase
        .from('folders')
        .update({
          learned_words: 0,
          strong_words: 0,
          weak_words: 0,
          learning_words: 0,
          unlearned_words: total,
          due_words: 0,
          updated_at: nowIso,
        })
        .eq('id', f.id)
        .eq('user_id', userId);
      throwIfDbError(fUpdateError, 'تعذر إعادة تعيين عدادات المجلدات');
    })
  );

  // 4. Reset global user_stats counters
  const { data: statsRow, error: statsReadError } = await supabase
    .from('user_stats')
    .select('total_words, total_meanings')
    .eq('user_id', userId)
    .maybeSingle();
  throwIfDbError(statsReadError, 'تعذر قراءة الإحصائيات العامة');

  if (statsRow) {
    const totalWords = Math.max(0, Number((statsRow as { total_words?: number }).total_words ?? 0));
    const { error: statsUpdateError } = await supabase
      .from('user_stats')
      .update({
        learned_words: 0,
        strong_words: 0,
        weak_words: 0,
        learning_words: 0,
        unlearned_words: totalWords,
        updated_at: nowIso,
      })
      .eq('user_id', userId);
    throwIfDbError(statsUpdateError, 'تعذر إعادة تعيين الإحصائيات العامة');
  }

  // 5. Reset daily quota record
  const { error: quotaError } = await supabase.from('daily_quotas').upsert(
    {
      user_id: userId,
      date_key: todayKey,
      new_meaning_ids: [],
      reviewed_meaning_ids: [],
      updated_at: nowIso,
    },
    { onConflict: 'user_id' }
  );
  throwIfDbError(quotaError, 'تعذر إعادة تعيين الحصة اليومية');

  // 6. Optionally reset grammar progress
  if (includeGrammarProgress) {
    const { error: grammarError } = await supabase
      .from('grammar_progress')
      .delete()
      .eq('user_id', userId);
    throwIfDbError(grammarError, 'تعذر إعادة ضبط تقدم القواعد');
  }

  // 7. Clear client caches & local daily quota cache
  clearTargetDailyQuotaCache(userId);
  clearVocabRepositoryCaches(userId);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('tadhakkur:pool-dirty'));
  }

  return {
    resetMeanings: resetMeaningsCount ?? 0,
    resetFolders: foldersList.length,
    grammarReset: includeGrammarProgress,
  };
}
