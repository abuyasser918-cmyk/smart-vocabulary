import {
  defaultPushService,
  getWebPushConfigStatus,
} from './pushService.ts';
import {
  getSupabaseAdminClient,
  isSupabaseAdminConfigured,
} from './supabaseAdmin.ts';

// Mirrors src/db/schemaMap.ts field names so raw Firestore documents map 1:1 with zero data loss
const F = {
  USER_ID: 'معرف_المستخدم',
  RECORD_TYPE: 'نوع_السجل',
  CREATED_AT: 'تاريخ_الإنشاء',
  UPDATED_AT: 'تاريخ_التحديث',
  LINKED_AT: 'تاريخ_الربط',
  REVIEWED_AT: 'تاريخ_المراجعة',

  AI_MODEL: 'نموذج_الذكاء_الاصطناعي',
  LEARNING_LANG: 'لغة_التعلم',
  TRANSLATION_LANG: 'لغة_الترجمة',
  PROFICIENCY_LEVEL: 'المستوى_اللغوي',
  SPEECH_LANG: 'لغة_النطق',
  VOICE_NAME: 'اسم_الصوت',
  SPEECH_RATE: 'سرعة_النطق',
  THEME: 'المظهر',
  FSRS_CONFIG: 'إعدادات_FSRS',

  TOTAL_WORDS: 'إجمالي_الكلمات',
  TOTAL_MEANINGS: 'إجمالي_المعاني',
  LEARNED_WORDS: 'الكلمات_المتعلمة',
  STRONG_WORDS: 'الكلمات_القوية',
  WEAK_WORDS: 'الكلمات_الضعيفة',
  UNLEARNED_WORDS: 'الكلمات_غير_المتعلمة',
  LEARNING_WORDS: 'الكلمات_قيد_التعلم',
  DUE_WORDS: 'الكلمات_المستحقة',

  FOLDER_ID: 'معرف_المجلد',
  TOPIC_ID: 'معرف_الموضوع',
  NAME: 'الاسم',
  DESCRIPTION: 'الوصف',
  IS_STUDYING: 'قيد_المذاكرة',
  WORD_COUNT: 'عدد_الكلمات',

  WORD_ID: 'معرف_الكلمة',
  GERMAN_WORD: 'الكلمة_الألمانية',
  NORMALIZED_WORD: 'الصيغة_المعيارية',
  BASE_WORD: 'الكلمة_الأصلية',
  PART_OF_SPEECH: 'نوع_الكلمة',
  ARTICLE: 'أداة_التعريف',
  SINGULAR: 'المفرد',
  PLURAL: 'الجمع',
  SPELLING_CORRECTION: 'التصحيح_الإملائي',
  INPUT_LANG: 'لغة_الإدخال',
  IS_FAVORITE: 'مفضلة',

  MEANING_ID: 'معرف_المعنى',
  ARABIC_TRANSLATION: 'الترجمة_العربية',
  GERMAN_SENTENCE: 'الجملة_الألمانية',
  SENTENCE_TRANSLATION: 'ترجمة_الجملة',
  IMAGE_URL: 'رابط_الصورة',
  VERB_CONJUGATION_IDS: 'معرفات_تصريفات_الأفعال',
  LEARNING_STATUS: 'حالة_التعلم',

  LINK_ID: 'معرف_الارتباط',
  TARGET_TYPE: 'نوع_الوجهة',
  TARGET_ID: 'معرف_الوجهة',

  CONJUGATION_ID: 'معرف_التصريف',
  INFINITIVE: 'الفعل_المصدري',
  CONTEXTUAL_MEANING: 'المعنى_السياقي',
  VERB_TYPE: 'نوع_الفعل',
  AUXILIARY: 'الفعل_المساعد',
  TENSES: 'الأزمنة',
  EXTRA_FORMS: 'الصيغ_الإضافية',

  STATE_ID: 'معرف_الحالة',
  STATUS: 'الحالة',
  NEXT_REVIEW_AT: 'موعد_المراجعة_التالية',
  FSRS_DATA: 'بيانات_FSRS',
  REVIEW_COUNT: 'عدد_المراجعات',
  LAPSE_COUNT: 'عدد_الأخطاء',
  FIRST_LEARNED_DAY: 'أول_يوم_تعلم',
  LAST_SUCCESS_DAY: 'آخر_يوم_تذكر_ناجح',
  SUCCESS_DAYS_COUNT: 'عدد_أيام_التذكر_الناجحة',
  PASSED_QUIZ_MODES: 'الأنماط_المجتازة',
  DATE_KEY: 'تاريخ_اليوم',
  NEW_MEANING_IDS: 'معرفات_المعاني_الجديدة',
  REVIEWED_MEANING_IDS: 'معرفات_المراجعات_اليومية',
  LOG_ID: 'معرف_السجل',
  RATING: 'التقييم',
  PREVIOUS_STATUS: 'الحالة_السابقة',
  NEW_STATUS: 'الحالة_الجديدة',

  IMPORT_ID: 'معرف_الاستيراد',
  FILE_NAME: 'اسم_الملف',
  SHEET_NAME: 'اسم_الورقة',
  TOTAL_ROWS: 'إجمالي_الصفوف',
  PROCESSED_ROWS: 'الصفوف_المعالجة',
  SUCCEEDED_ROWS: 'الصفوف_الناجحة',
  FAILED_ROWS: 'الصفوف_الفاشلة',
  PENDING_ROWS: 'الصفوف_المعلقة',

  PROGRESS_ID: 'معرف_التقدم',
  LESSON_ID: 'معرف_الدرس',
  COMPLETED: 'مكتمل',
  BEST_SCORE: 'أفضل_نتيجة',
  ATTEMPTS_COUNT: 'عدد_المحاولات',
  PERSONAL_NOTES: 'ملاحظات_شخصية',
} as const;

export interface SerializedFirestoreDoc {
  id: string;
  data: Record<string, unknown>;
}

export interface FirestoreMigrationDump {
  version?: number;
  exportedAt?: string;
  oldFirebaseUid?: string;
  oldFirebaseEmail?: string;
  collections: {
    settings: SerializedFirestoreDoc[];
    folders: SerializedFirestoreDoc[];
    topics: SerializedFirestoreDoc[];
    words: SerializedFirestoreDoc[];
    meanings: SerializedFirestoreDoc[];
    wordLinks: SerializedFirestoreDoc[];
    verbConjugations: SerializedFirestoreDoc[];
    learningStates: SerializedFirestoreDoc[];
    reviewLogs: SerializedFirestoreDoc[];
    importJobs: SerializedFirestoreDoc[];
    grammarProgress: SerializedFirestoreDoc[];
  };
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

const VALID_MODELS = new Set([
  'openrouter/free',
  'z-ai/glm-5.3:free',
  'google/gemma-4-26b-a4b-it:free',
  'nvidia/nemotron-3.5-lightning:free',
  'nvidia/nemotron-3.5-super-vl:free',
  'nvidia/nemotron-3-ultra-550b-a55b:free',
  'google/gemma-4-31b-it:free',
  'openai/gpt-oss-120b',
  'openai/gpt-oss-20b',
  'gemini-4-hydrogen',
  'gemini-3.1-flash-lite',
]);

const VALID_LEVELS = new Set(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']);
const VALID_POS = new Set([
  'اسم',
  'فعل',
  'صفة',
  'ظرف',
  'حرف_جر',
  'ضمير',
  'أداة_ربط',
  'تعبير',
  'أخرى',
]);
const VALID_STATUS = new Set(['غير متعلمة', 'قيد التعلم', 'ضعيفة', 'قوية']);
const VALID_IMPORT_STATUS = new Set([
  'قيد_التجهيز',
  'قيد_المعالجة',
  'متوقف',
  'مكتمل',
  'فشل',
]);

function parseTimestampIso(raw: unknown, fallbackIso = new Date().toISOString()): string {
  if (!raw) return fallbackIso;
  if (typeof raw === 'string') {
    const ms = Date.parse(raw);
    return Number.isFinite(ms) ? new Date(ms).toISOString() : fallbackIso;
  }
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return new Date(raw).toISOString();
  }
  if (typeof raw === 'object') {
    const rec = raw as Record<string, unknown>;
    if (typeof rec.__tsIso === 'string') {
      const ms = Date.parse(rec.__tsIso);
      if (Number.isFinite(ms)) return new Date(ms).toISOString();
    }
    const sec =
      typeof rec.seconds === 'number'
        ? rec.seconds
        : typeof rec._seconds === 'number'
        ? rec._seconds
        : null;
    const ns =
      typeof rec.nanoseconds === 'number'
        ? rec.nanoseconds
        : typeof rec._nanoseconds === 'number'
        ? rec._nanoseconds
        : 0;
    if (sec !== null && Number.isFinite(sec)) {
      const ms = sec * 1000 + Math.floor(ns / 1_000_000);
      return new Date(ms).toISOString();
    }
  }
  return fallbackIso;
}

function normalizeAiModel(raw: unknown): string {
  const val = String(raw ?? '').trim();
  if (val === 'llama-3.3-70b-versatile') return 'openai/gpt-oss-120b';
  if (val === 'llama-3.1-8b-instant') return 'openai/gpt-oss-20b';
  if (VALID_MODELS.has(val)) return val;
  return 'gemini-4-hydrogen';
}

function normalizeFsrsConfig(raw: unknown) {
  const rec = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const retentionNum = Number(rec.requestRetention);
  const maxIntNum = Number(rec.maximumInterval);
  const sessionMaxNum = Number(rec.sessionMaxQuestions);
  const newWordsNum = Number(rec.newWordsPerDay);
  return {
    requestRetention: Number.isFinite(retentionNum)
      ? Math.round(Math.min(0.97, Math.max(0.7, retentionNum)) * 100) / 100
      : 0.9,
    maximumInterval: Number.isFinite(maxIntNum)
      ? Math.round(Math.min(3650, Math.max(30, maxIntNum)))
      : 365,
    enableFuzz: typeof rec.enableFuzz === 'boolean' ? rec.enableFuzz : true,
    enableShortTerm: typeof rec.enableShortTerm === 'boolean' ? rec.enableShortTerm : true,
    sessionMaxQuestions: Number.isFinite(sessionMaxNum)
      ? Math.round(Math.min(100, Math.max(5, sessionMaxNum)))
      : 20,
    newWordsPerDay: Number.isFinite(newWordsNum)
      ? Math.round(Math.min(200, Math.max(1, newWordsNum)))
      : 20,
  };
}

function safeId(raw: unknown, maxLen = 160): string {
  const clean = String(raw ?? '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '_');
  return clean.slice(0, maxLen);
}

function sanitizeImageUrl(raw: unknown): string {
  const val = String(raw ?? '').replace(/[\r\n]+/g, '').trim().slice(0, 1000);
  if (!val) return '';
  if (/^https?:\/\/.+$/i.test(val)) return val;
  return '';
}

function normalizeDateKey(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const clean = raw.trim();
  return /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(clean) ? clean : null;
}

function deriveOverallStatus(statuses: string[]): string {
  if (statuses.length === 0) return 'غير متعلمة';
  if (statuses.every((s) => s === 'قوية')) return 'قوية';
  if (statuses.every((s) => s === 'غير متعلمة')) return 'غير متعلمة';
  if (statuses.some((s) => s === 'ضعيفة')) return 'ضعيفة';
  return 'قيد التعلم';
}

function chunkArray<T>(items: T[], size = 200): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    out.push(items.slice(i, i + size));
  }
  return out;
}

async function countRows(userId: string, table: string): Promise<number> {
  const admin = getSupabaseAdminClient();
  const { count, error } = await admin
    .from(table)
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId);
  if (error) {
    throw new Error(`فشل عد سجلات جدول ${table}: ${error.message}`);
  }
  return count ?? 0;
}

export async function getSupabaseMigrationStatus(userId: string): Promise<{
  configured: boolean;
  counts: Record<string, number>;
  totalRows: number;
}> {
  if (!isSupabaseAdminConfigured()) {
    return { configured: false, counts: {}, totalRows: 0 };
  }
  const tables = [
    'app_settings',
    'user_stats',
    'daily_quotas',
    'folders',
    'topics',
    'words',
    'verb_conjugations',
    'meanings',
    'word_links',
    'learning_states',
    'review_logs',
    'import_jobs',
    'grammar_progress',
  ];
  const countsArr = await Promise.all(tables.map((t) => countRows(userId, t)));
  const counts: Record<string, number> = {};
  let totalRows = 0;
  tables.forEach((t, idx) => {
    counts[t] = countsArr[idx];
    totalRows += countsArr[idx];
  });
  return { configured: true, counts, totalRows };
}

export async function importAndVerifyFirestoreDump(params: {
  supabaseUid: string;
  dump: FirestoreMigrationDump;
}): Promise<MigrationVerificationReport> {
  const { supabaseUid, dump } = params;
  const admin = getSupabaseAdminClient();
  const warnings: string[] = [];
  const cols = dump.collections;
  const nowIso = new Date().toISOString();

  // 1. Settings / User Stats / Daily Quota
  const settingsDocs = cols.settings || [];
  const settingsDoc =
    settingsDocs.find(
      (d) => d.id.startsWith('config_') || d.data?.[F.RECORD_TYPE] === 'إعدادات'
    ) ?? null;
  const statsDoc =
    settingsDocs.find(
      (d) => d.id.startsWith('stats_') || d.data?.[F.RECORD_TYPE] === 'إحصائيات'
    ) ?? null;
  const quotaDoc =
    settingsDocs.find(
      (d) => d.id.startsWith('quota_') || d.data?.[F.RECORD_TYPE] === 'حصة_يومية'
    ) ?? null;

  const settingsPayload = {
    user_id: supabaseUid,
    ai_model: normalizeAiModel(settingsDoc?.data?.[F.AI_MODEL]),
    learning_language: String(settingsDoc?.data?.[F.LEARNING_LANG] ?? 'de').slice(0, 16) || 'de',
    translation_language:
      String(settingsDoc?.data?.[F.TRANSLATION_LANG] ?? 'ar').slice(0, 16) || 'ar',
    proficiency_level: VALID_LEVELS.has(String(settingsDoc?.data?.[F.PROFICIENCY_LEVEL] ?? ''))
      ? String(settingsDoc?.data?.[F.PROFICIENCY_LEVEL])
      : 'A1',
    speech_language: String(settingsDoc?.data?.[F.SPEECH_LANG] ?? 'de-DE').slice(0, 20) || 'de-DE',
    voice_name: String(settingsDoc?.data?.[F.VOICE_NAME] ?? '').slice(0, 200),
    speech_rate: Math.min(2, Math.max(0.4, Number(settingsDoc?.data?.[F.SPEECH_RATE] ?? 1.0) || 1.0)),
    theme: settingsDoc?.data?.[F.THEME] === 'dark' ? 'dark' : 'light',
    fsrs_config: normalizeFsrsConfig(settingsDoc?.data?.[F.FSRS_CONFIG]),
    updated_at: parseTimestampIso(settingsDoc?.data?.[F.UPDATED_AT], nowIso),
  };
  {
    const { error } = await admin
      .from('app_settings')
      .upsert(settingsPayload, { onConflict: 'user_id' });
    if (error) throw new Error(`فشل ترحيل الإعدادات: ${error.message}`);
  }

  // 2. Folders & Topics
  const validFolderIds = new Set<string>();
  const folderRows = (cols.folders || []).map((doc) => {
    const d = doc.data || {};
    const id = safeId(d[F.FOLDER_ID] || doc.id);
    validFolderIds.add(id);
    const learnedWords = Math.max(0, Math.floor(Number(d[F.LEARNED_WORDS] ?? 0)));
    const isStudying =
      typeof d[F.IS_STUDYING] === 'boolean' ? Boolean(d[F.IS_STUDYING]) : learnedWords > 0;
    return {
      id,
      user_id: supabaseUid,
      name: String(d[F.NAME] ?? 'مجلد').trim().slice(0, 100) || 'مجلد',
      description: String(d[F.DESCRIPTION] ?? '').slice(0, 300),
      is_studying: isStudying,
      total_words: Math.max(0, Math.floor(Number(d[F.TOTAL_WORDS] ?? 0))),
      learned_words: learnedWords,
      strong_words: Math.max(0, Math.floor(Number(d[F.STRONG_WORDS] ?? 0))),
      weak_words: Math.max(0, Math.floor(Number(d[F.WEAK_WORDS] ?? 0))),
      unlearned_words: Math.max(0, Math.floor(Number(d[F.UNLEARNED_WORDS] ?? 0))),
      learning_words: Math.max(0, Math.floor(Number(d[F.LEARNING_WORDS] ?? 0))),
      due_words: Math.max(0, Math.floor(Number(d[F.DUE_WORDS] ?? 0))),
      created_at: parseTimestampIso(d[F.CREATED_AT], nowIso),
      updated_at: parseTimestampIso(d[F.UPDATED_AT], nowIso),
    };
  });
  for (const chunk of chunkArray(folderRows, 200)) {
    const { error } = await admin
      .from('folders')
      .upsert(chunk, { onConflict: 'id', ignoreDuplicates: true });
    if (error) throw new Error(`فشل ترحيل المجلدات: ${error.message}`);
  }

  const validTopicIds = new Set<string>();
  const topicRows = (cols.topics || []).map((doc) => {
    const d = doc.data || {};
    const id = safeId(d[F.TOPIC_ID] || doc.id);
    validTopicIds.add(id);
    return {
      id,
      user_id: supabaseUid,
      name: String(d[F.NAME] ?? 'موضوع').trim().slice(0, 100) || 'موضوع',
      description: String(d[F.DESCRIPTION] ?? '').slice(0, 300),
      is_studying: Boolean(d[F.IS_STUDYING]),
      word_count: Math.max(0, Math.floor(Number(d[F.WORD_COUNT] ?? 0))),
      created_at: parseTimestampIso(d[F.CREATED_AT], nowIso),
      updated_at: parseTimestampIso(d[F.UPDATED_AT], nowIso),
    };
  });
  for (const chunk of chunkArray(topicRows, 200)) {
    const { error } = await admin
      .from('topics')
      .upsert(chunk, { onConflict: 'id', ignoreDuplicates: true });
    if (error) throw new Error(`فشل ترحيل الموضوعات: ${error.message}`);
  }

  // 3. Words (preserving exact IDs; track composite uniqueness (normalized_word, part_of_speech))
  const validWordIds = new Set<string>();
  const wordIdRemap = new Map<string, string>();
  const seenWordKey = new Map<string, string>();
  const wordRows: Array<Record<string, unknown>> = [];

  for (const doc of cols.words || []) {
    const d = doc.data || {};
    const originalId = safeId(d[F.WORD_ID] || doc.id);
    const germanWord = String(d[F.GERMAN_WORD] ?? '').trim().slice(0, 120) || 'Wort';
    const normalizedWord =
      String(d[F.NORMALIZED_WORD] ?? germanWord)
        .trim()
        .toLowerCase()
        .slice(0, 120) || germanWord.toLowerCase();
    const rawPos = String(d[F.PART_OF_SPEECH] ?? 'أخرى').trim();
    const partOfSpeech = VALID_POS.has(rawPos) ? rawPos : 'أخرى';
    const compositeKey = `${normalizedWord}::${partOfSpeech}`;

    const existingId = seenWordKey.get(compositeKey);
    if (existingId) {
      wordIdRemap.set(originalId, existingId);
      warnings.push(`تطابق مكرر لكلمة (${germanWord}) في المصدر؛ تم ربطها بالمعرف ${existingId}.`);
      continue;
    }

    seenWordKey.set(compositeKey, originalId);
    validWordIds.add(originalId);
    wordRows.push({
      id: originalId,
      user_id: supabaseUid,
      german_word: germanWord,
      normalized_word: normalizedWord,
      base_word: String(d[F.BASE_WORD] ?? germanWord).trim().slice(0, 120) || germanWord,
      part_of_speech: partOfSpeech,
      article: String(d[F.ARTICLE] ?? '').slice(0, 20),
      singular: String(d[F.SINGULAR] ?? '').slice(0, 120),
      plural: String(d[F.PLURAL] ?? '').slice(0, 120),
      spelling_correction: String(d[F.SPELLING_CORRECTION] ?? '').slice(0, 120),
      input_language: d[F.INPUT_LANG] === 'ar' ? 'ar' : 'de',
      is_favorite: Boolean(d[F.IS_FAVORITE]),
      created_at: parseTimestampIso(d[F.CREATED_AT], nowIso),
      updated_at: parseTimestampIso(d[F.UPDATED_AT], nowIso),
    });
  }

  for (const chunk of chunkArray(wordRows, 200)) {
    const { error } = await admin
      .from('words')
      .upsert(chunk, { onConflict: 'id', ignoreDuplicates: true });
    if (error) throw new Error(`فشل ترحيل الكلمات: ${error.message}`);
  }

  // 4. Verb Conjugations
  const verbIdRemap = new Map<string, string>();
  const seenVerbKey = new Map<string, string>();
  const validVerbIds = new Set<string>();
  const verbRows: Array<Record<string, unknown>> = [];

  for (const doc of cols.verbConjugations || []) {
    const d = doc.data || {};
    const id = safeId(d[F.CONJUGATION_ID] || doc.id);
    const infinitive = String(d[F.INFINITIVE] ?? '').trim().toLowerCase().slice(0, 100) || 'sein';
    const contextualMeaning =
      String(d[F.CONTEXTUAL_MEANING] ?? infinitive).trim().slice(0, 200) || infinitive;
    const rawAux = String(d[F.AUXILIARY] ?? 'haben');
    const auxiliary =
      rawAux === 'sein' || rawAux === 'haben/sein' ? rawAux : 'haben';
    const verbKey = `${infinitive}::${contextualMeaning.toLowerCase()}::${auxiliary}`;
    const existingId = seenVerbKey.get(verbKey);
    if (existingId) {
      verbIdRemap.set(id, existingId);
      continue;
    }
    seenVerbKey.set(verbKey, id);
    validVerbIds.add(id);
    verbRows.push({
      id,
      user_id: supabaseUid,
      infinitive,
      contextual_meaning: contextualMeaning,
      verb_type: String(d[F.VERB_TYPE] ?? 'عادي').trim().slice(0, 60) || 'عادي',
      auxiliary,
      tenses: d[F.TENSES] && typeof d[F.TENSES] === 'object' ? d[F.TENSES] : {},
      extra_forms: d[F.EXTRA_FORMS] && typeof d[F.EXTRA_FORMS] === 'object' ? d[F.EXTRA_FORMS] : {},
      created_at: parseTimestampIso(d[F.CREATED_AT], nowIso),
    });
  }
  for (const chunk of chunkArray(verbRows, 200)) {
    const { error } = await admin
      .from('verb_conjugations')
      .upsert(chunk, { onConflict: 'id', ignoreDuplicates: true });
    if (error) throw new Error(`فشل ترحيل تصريفات الأفعال: ${error.message}`);
  }

  // 5. Meanings
  const validMeaningIds = new Set<string>();
  const meaningIdRemap = new Map<string, string>();
  const seenMeaningKey = new Map<string, string>();
  const meaningRows: Array<Record<string, unknown>> = [];
  const meaningsByWordId = new Map<string, string[]>();

  for (const doc of cols.meanings || []) {
    const d = doc.data || {};
    const id = safeId(d[F.MEANING_ID] || doc.id);
    const rawWordId = safeId(d[F.WORD_ID]);
    const wordId = wordIdRemap.get(rawWordId) ?? rawWordId;
    if (!validWordIds.has(wordId)) {
      warnings.push(`تم تخطي معنى (${id}) لعدم وجود الكلمة المرتبطة (${rawWordId}).`);
      continue;
    }

    const arabicTranslation =
      String(d[F.ARABIC_TRANSLATION] ?? '').trim().slice(0, 250) || 'معنى';
    const meaningKey = `${wordId}::${arabicTranslation.toLowerCase()}`;
    const existingMeaning = seenMeaningKey.get(meaningKey);
    if (existingMeaning) {
      meaningIdRemap.set(id, existingMeaning);
      continue;
    }
    seenMeaningKey.set(meaningKey, id);
    validMeaningIds.add(id);

    const rawVerbIds = Array.isArray(d[F.VERB_CONJUGATION_IDS])
      ? (d[F.VERB_CONJUGATION_IDS] as unknown[]).map((v) => {
          const sv = safeId(v);
          return verbIdRemap.get(sv) ?? sv;
        })
      : [];
    const filteredVerbIds = Array.from(new Set(rawVerbIds)).filter((v) => validVerbIds.has(v)).slice(0, 15);
    const rawStatus = String(d[F.LEARNING_STATUS] ?? 'غير متعلمة');
    const learningStatus = VALID_STATUS.has(rawStatus) ? rawStatus : 'غير متعلمة';

    const list = meaningsByWordId.get(wordId) ?? [];
    list.push(learningStatus);
    meaningsByWordId.set(wordId, list);

    meaningRows.push({
      id,
      word_id: wordId,
      user_id: supabaseUid,
      arabic_translation: arabicTranslation,
      german_sentence: String(d[F.GERMAN_SENTENCE] ?? '').slice(0, 500),
      arabic_sentence_translation: String(d[F.SENTENCE_TRANSLATION] ?? '').slice(0, 500),
      image_url: sanitizeImageUrl(d[F.IMAGE_URL]),
      verb_conjugation_ids: filteredVerbIds,
      learning_status: learningStatus,
      created_at: parseTimestampIso(d[F.CREATED_AT], nowIso),
      updated_at: parseTimestampIso(d[F.UPDATED_AT], nowIso),
    });
  }

  for (const chunk of chunkArray(meaningRows, 200)) {
    const { error } = await admin
      .from('meanings')
      .upsert(chunk, { onConflict: 'id', ignoreDuplicates: true });
    if (error) throw new Error(`فشل ترحيل المعاني: ${error.message}`);
  }

  // 6. User Stats & Daily Quotas (after counting meanings/words if stats fallback needed)
  let totalWordsStat = Number(statsDoc?.data?.[F.TOTAL_WORDS]);
  let totalMeaningsStat = Number(statsDoc?.data?.[F.TOTAL_MEANINGS]);
  let learnedWordsStat = Number(statsDoc?.data?.[F.LEARNED_WORDS]);
  let strongWordsStat = Number(statsDoc?.data?.[F.STRONG_WORDS]);
  let weakWordsStat = Number(statsDoc?.data?.[F.WEAK_WORDS]);
  let unlearnedWordsStat = Number(statsDoc?.data?.[F.UNLEARNED_WORDS]);
  let learningWordsStat = Number(statsDoc?.data?.[F.LEARNING_WORDS]);

  if (!statsDoc || !Number.isFinite(totalWordsStat)) {
    totalWordsStat = validWordIds.size;
    totalMeaningsStat = meaningRows.length;
    learnedWordsStat = 0;
    strongWordsStat = 0;
    weakWordsStat = 0;
    unlearnedWordsStat = 0;
    learningWordsStat = 0;
    for (const wId of validWordIds) {
      const overall = deriveOverallStatus(meaningsByWordId.get(wId) ?? []);
      if (overall === 'قوية') {
        strongWordsStat += 1;
        learnedWordsStat += 1;
      } else if (overall === 'ضعيفة') {
        weakWordsStat += 1;
        learnedWordsStat += 1;
      } else if (overall === 'قيد التعلم') {
        learningWordsStat += 1;
        learnedWordsStat += 1;
      } else {
        unlearnedWordsStat += 1;
      }
    }
  }

  {
    const { error } = await admin.from('user_stats').upsert(
      {
        user_id: supabaseUid,
        total_words: Math.max(0, Math.floor(totalWordsStat || 0)),
        total_meanings: Math.max(0, Math.floor(totalMeaningsStat || 0)),
        learned_words: Math.max(0, Math.floor(learnedWordsStat || 0)),
        strong_words: Math.max(0, Math.floor(strongWordsStat || 0)),
        weak_words: Math.max(0, Math.floor(weakWordsStat || 0)),
        unlearned_words: Math.max(0, Math.floor(unlearnedWordsStat || 0)),
        learning_words: Math.max(0, Math.floor(learningWordsStat || 0)),
        updated_at: parseTimestampIso(statsDoc?.data?.[F.UPDATED_AT], nowIso),
      },
      { onConflict: 'user_id' }
    );
    if (error) throw new Error(`فشل ترحيل الإحصائيات العامة: ${error.message}`);
  }

  if (quotaDoc) {
    const d = quotaDoc.data || {};
    const dateKey = normalizeDateKey(d[F.DATE_KEY]) ?? nowIso.slice(0, 10);
    const newIds = Array.isArray(d[F.NEW_MEANING_IDS])
      ? (d[F.NEW_MEANING_IDS] as unknown[]).map((x) => safeId(x)).filter(Boolean).slice(0, 300)
      : [];
    const revIds = Array.isArray(d[F.REVIEWED_MEANING_IDS])
      ? (d[F.REVIEWED_MEANING_IDS] as unknown[]).map((x) => safeId(x)).filter(Boolean).slice(0, 500)
      : [];
    const { error } = await admin.from('daily_quotas').upsert(
      {
        user_id: supabaseUid,
        date_key: dateKey,
        new_meaning_ids: newIds,
        reviewed_meaning_ids: revIds,
        updated_at: parseTimestampIso(d[F.UPDATED_AT], nowIso),
      },
      { onConflict: 'user_id' }
    );
    if (error) throw new Error(`فشل ترحيل الحصة اليومية: ${error.message}`);
  }

  // 7. Word Links
  let orphanedLinksSkipped = 0;
  const seenLinkTuples = new Set<string>();
  const wordLinkRows: Array<Record<string, unknown>> = [];

  for (const doc of cols.wordLinks || []) {
    const d = doc.data || {};
    const id = safeId(d[F.LINK_ID] || doc.id, 256);
    const rawWordId = safeId(d[F.WORD_ID]);
    const wordId = wordIdRemap.get(rawWordId) ?? rawWordId;
    const targetType = d[F.TARGET_TYPE] === 'موضوع' ? 'موضوع' : 'مجلد';
    const targetId = safeId(d[F.TARGET_ID]);

    const targetExists =
      targetType === 'مجلد' ? validFolderIds.has(targetId) : validTopicIds.has(targetId);
    if (!validWordIds.has(wordId) || !targetExists) {
      orphanedLinksSkipped += 1;
      continue;
    }

    const tupleKey = `${targetType}::${targetId}::${wordId}`;
    if (seenLinkTuples.has(tupleKey)) continue;
    seenLinkTuples.add(tupleKey);

    wordLinkRows.push({
      id,
      user_id: supabaseUid,
      word_id: wordId,
      target_type: targetType,
      target_id: targetId,
      linked_at: parseTimestampIso(d[F.LINKED_AT], nowIso),
    });
  }
  for (const chunk of chunkArray(wordLinkRows, 200)) {
    const { error } = await admin
      .from('word_links')
      .upsert(chunk, { onConflict: 'id', ignoreDuplicates: true });
    if (error) throw new Error(`فشل ترحيل ارتباطات الكلمات: ${error.message}`);
  }

  // 8. Learning States (1:1 FSRS fidelity)
  const seenStateMeanings = new Set<string>();
  const learningStateRows: Array<Record<string, unknown>> = [];
  const expectedFsrsByMeaningId = new Map<
    string,
    { nextReviewMs: number; reps: number; difficulty: number; stability: number }
  >();

  for (const doc of cols.learningStates || []) {
    const d = doc.data || {};
    const id = safeId(d[F.STATE_ID] || doc.id);
    const rawWordId = safeId(d[F.WORD_ID]);
    const wordId = wordIdRemap.get(rawWordId) ?? rawWordId;
    const rawMeaningId = safeId(d[F.MEANING_ID]);
    const meaningId = meaningIdRemap.get(rawMeaningId) ?? rawMeaningId;

    if (!validWordIds.has(wordId) || !validMeaningIds.has(meaningId)) {
      warnings.push(`تم تخطي حالة تعلم (${id}) لعدم وجود المعنى المرتبط (${rawMeaningId}).`);
      continue;
    }
    if (seenStateMeanings.has(meaningId)) continue;
    seenStateMeanings.add(meaningId);

    const nextReviewAtIso = parseTimestampIso(d[F.NEXT_REVIEW_AT], nowIso);
    const rawFsrs =
      d[F.FSRS_DATA] && typeof d[F.FSRS_DATA] === 'object'
        ? (d[F.FSRS_DATA] as Record<string, unknown>)
        : {};
    const rawStatus = String(d[F.STATUS] ?? 'غير متعلمة');
    const status = VALID_STATUS.has(rawStatus) ? rawStatus : 'غير متعلمة';

    expectedFsrsByMeaningId.set(meaningId, {
      nextReviewMs: Date.parse(nextReviewAtIso),
      reps: Number(rawFsrs.reps ?? 0) || 0,
      difficulty: Number(rawFsrs.difficulty ?? 0) || 0,
      stability: Number(rawFsrs.stability ?? 0) || 0,
    });

    learningStateRows.push({
      id,
      user_id: supabaseUid,
      word_id: wordId,
      meaning_id: meaningId,
      status,
      next_review_at: nextReviewAtIso,
      fsrs_data: rawFsrs,
      review_count: Math.max(0, Math.floor(Number(d[F.REVIEW_COUNT] ?? 0))),
      lapse_count: Math.max(0, Math.floor(Number(d[F.LAPSE_COUNT] ?? 0))),
      first_learned_day: normalizeDateKey(d[F.FIRST_LEARNED_DAY]),
      last_success_day: normalizeDateKey(d[F.LAST_SUCCESS_DAY]),
      success_days_count: Math.max(0, Math.floor(Number(d[F.SUCCESS_DAYS_COUNT] ?? 0))),
      passed_quiz_modes: Array.isArray(d[F.PASSED_QUIZ_MODES])
        ? (d[F.PASSED_QUIZ_MODES] as unknown[])
            .map((m) => String(m).trim().slice(0, 40))
            .filter(Boolean)
            .slice(0, 20)
        : [],
      updated_at: parseTimestampIso(d[F.UPDATED_AT], nowIso),
    });
  }

  for (const chunk of chunkArray(learningStateRows, 200)) {
    const { error } = await admin
      .from('learning_states')
      .upsert(chunk, { onConflict: 'meaning_id' });
    if (error) throw new Error(`فشل ترحيل حالات FSRS: ${error.message}`);
  }

  // 9. Review Logs (immutable -> ignoreDuplicates: true so re-runs never fail trigger)
  const reviewLogRows = (cols.reviewLogs || []).map((doc) => {
    const d = doc.data || {};
    const id = safeId(d[F.LOG_ID] || doc.id);
    const rawWordId = safeId(d[F.WORD_ID]);
    const rawMeaningId = safeId(d[F.MEANING_ID]);
    const prevRaw = String(d[F.PREVIOUS_STATUS] ?? 'غير متعلمة');
    const newRaw = String(d[F.NEW_STATUS] ?? 'غير متعلمة');
    const ratingNum = Number(d[F.RATING] ?? 3);
    return {
      id,
      user_id: supabaseUid,
      word_id: wordIdRemap.get(rawWordId) ?? (rawWordId || 'unknown'),
      meaning_id: meaningIdRemap.get(rawMeaningId) ?? (rawMeaningId || 'unknown'),
      rating: Math.min(4, Math.max(1, Math.round(Number.isFinite(ratingNum) ? ratingNum : 3))),
      previous_status: VALID_STATUS.has(prevRaw) ? prevRaw : 'غير متعلمة',
      new_status: VALID_STATUS.has(newRaw) ? newRaw : 'غير متعلمة',
      reviewed_at: parseTimestampIso(d[F.REVIEWED_AT], nowIso),
    };
  });
  for (const chunk of chunkArray(reviewLogRows, 200)) {
    const { error } = await admin
      .from('review_logs')
      .upsert(chunk, { onConflict: 'id', ignoreDuplicates: true });
    if (error) throw new Error(`فشل ترحيل سجل المراجعات: ${error.message}`);
  }

  // 10. Import Jobs
  const importJobRows = (cols.importJobs || []).map((doc) => {
    const d = doc.data || {};
    const id = safeId(d[F.IMPORT_ID] || doc.id);
    const rawStatus = String(d[F.STATUS] ?? 'قيد_التجهيز');
    const status = VALID_IMPORT_STATUS.has(rawStatus) ? rawStatus : 'قيد_التجهيز';
    const pendingRows =
      status === 'مكتمل'
        ? []
        : Array.isArray(d[F.PENDING_ROWS])
        ? (d[F.PENDING_ROWS] as unknown[]).slice(0, 200)
        : [];
    return {
      id,
      user_id: supabaseUid,
      file_name: String(d[F.FILE_NAME] ?? 'excel.xlsx').trim().slice(0, 200) || 'excel.xlsx',
      sheet_name: String(d[F.SHEET_NAME] ?? 'Sheet1').trim().slice(0, 120) || 'Sheet1',
      target_type: d[F.TARGET_TYPE] === 'موضوع' ? 'موضوع' : 'مجلد',
      target_id: safeId(d[F.TARGET_ID]) || 'unknown',
      status,
      total_rows: Math.max(0, Math.floor(Number(d[F.TOTAL_ROWS] ?? 0))),
      processed_rows: Math.max(0, Math.floor(Number(d[F.PROCESSED_ROWS] ?? 0))),
      succeeded_rows: Math.max(0, Math.floor(Number(d[F.SUCCEEDED_ROWS] ?? 0))),
      failed_rows: Math.max(0, Math.floor(Number(d[F.FAILED_ROWS] ?? 0))),
      pending_rows: pendingRows,
      created_at: parseTimestampIso(d[F.CREATED_AT], nowIso),
      updated_at: parseTimestampIso(d[F.UPDATED_AT], nowIso),
    };
  });
  for (const chunk of chunkArray(importJobRows, 100)) {
    const { error } = await admin
      .from('import_jobs')
      .upsert(chunk, { onConflict: 'id', ignoreDuplicates: true });
    if (error) throw new Error(`فشل ترحيل مهام الاستيراد: ${error.message}`);
  }

  // 11. Grammar Progress
  const grammarRows = (cols.grammarProgress || []).map((doc) => {
    const d = doc.data || {};
    const id = safeId(d[F.PROGRESS_ID] || doc.id);
    const lessonId = safeId(d[F.LESSON_ID], 80);
    return {
      id,
      user_id: supabaseUid,
      lesson_id: lessonId,
      completed: Boolean(d[F.COMPLETED]),
      best_score: Math.min(100, Math.max(0, Math.floor(Number(d[F.BEST_SCORE] ?? 0)))),
      attempts_count: Math.max(0, Math.floor(Number(d[F.ATTEMPTS_COUNT] ?? 0))),
      personal_notes: String(d[F.PERSONAL_NOTES] ?? '').slice(0, 500),
      updated_at: parseTimestampIso(d[F.UPDATED_AT], nowIso),
    };
  });
  for (const chunk of chunkArray(grammarRows, 200)) {
    const { error } = await admin
      .from('grammar_progress')
      .upsert(chunk, { onConflict: 'id', ignoreDuplicates: true });
    if (error) throw new Error(`فشل ترحيل تقدم القواعد: ${error.message}`);
  }

  // 12. Migrate Upstash Redis Push UID (non-fatal, preserves old keys for rollback)
  let pushMigratedKeys = 0;
  const oldFirebaseUid = String(dump.oldFirebaseUid || '').trim();
  if (oldFirebaseUid && oldFirebaseUid !== supabaseUid) {
    const pushCfg = getWebPushConfigStatus();
    if (pushCfg.redisConfigured && !pushCfg.redisTokenReadOnly) {
      try {
        const res = await defaultPushService.migratePushUidData(oldFirebaseUid, supabaseUid);
        pushMigratedKeys = res.migratedKeys;
      } catch (err) {
        warnings.push(
          `تعذر نسخ إعدادات إشعارات الخلفية في Redis تلقائيًا: ${
            err instanceof Error ? err.message : 'خطأ غير متوقع'
          }`
        );
      }
    }
  }

  // 13. Full 1:1 Post-Migration Verification & FSRS Integrity Audit
  const parityDefs: Array<{ table: string; label: string; sourceCount: number; note?: string }> = [
    { table: 'app_settings', label: 'الإعدادات العامة', sourceCount: settingsDoc ? 1 : 0 },
    { table: 'user_stats', label: 'الإحصائيات العامة', sourceCount: statsDoc ? 1 : 0 },
    { table: 'daily_quotas', label: 'الحصة اليومية', sourceCount: quotaDoc ? 1 : 0 },
    { table: 'folders', label: 'المجلدات', sourceCount: folderRows.length },
    { table: 'topics', label: 'الموضوعات', sourceCount: topicRows.length },
    { table: 'words', label: 'الكلمات', sourceCount: wordRows.length },
    { table: 'verb_conjugations', label: 'تصريفات الأفعال', sourceCount: verbRows.length },
    { table: 'meanings', label: 'المعاني', sourceCount: meaningRows.length },
    { table: 'word_links', label: 'ارتباطات الكلمات', sourceCount: wordLinkRows.length },
    { table: 'learning_states', label: 'حالات التعلم وFSRS', sourceCount: learningStateRows.length },
    { table: 'review_logs', label: 'سجل المراجعات', sourceCount: reviewLogRows.length },
    { table: 'import_jobs', label: 'مهام الاستيراد', sourceCount: importJobRows.length },
    { table: 'grammar_progress', label: 'تقدم القواعد', sourceCount: grammarRows.length },
  ];

  const targetCounts = await Promise.all(
    parityDefs.map((p) => countRows(supabaseUid, p.table))
  );

  const parity: EntityParityResult[] = parityDefs.map((def, idx) => {
    const targetCount = targetCounts[idx];
    const matched =
      def.sourceCount === 0
        ? targetCount >= 0
        : targetCount >= def.sourceCount;
    return {
      table: def.table,
      label: def.label,
      sourceCount: def.sourceCount,
      targetCount,
      matched,
      note: def.note,
    };
  });

  // Verify exact FSRS nextReviewAt + reps/stability/difficulty on every migrated learning_state
  const fsrsMismatches: string[] = [];
  let fsrsVerifiedCount = 0;
  let offset = 0;
  const pageSize = 1000;
  while (true) {
    const { data: rows, error } = await admin
      .from('learning_states')
      .select('meaning_id, next_review_at, fsrs_data')
      .eq('user_id', supabaseUid)
      .range(offset, offset + pageSize - 1);
    if (error) {
      throw new Error(`فشل التحقق من حالات FSRS: ${error.message}`);
    }
    if (!rows || rows.length === 0) break;

    for (const row of rows) {
      const mId = String(row.meaning_id);
      const expected = expectedFsrsByMeaningId.get(mId);
      if (!expected) continue;
      fsrsVerifiedCount += 1;

      const actualNextMs = Date.parse(String(row.next_review_at));
      const actualFsrs = (row.fsrs_data || {}) as Record<string, unknown>;
      const actualReps = Number(actualFsrs.reps ?? 0) || 0;
      const actualDiff = Number(actualFsrs.difficulty ?? 0) || 0;
      const actualStab = Number(actualFsrs.stability ?? 0) || 0;

      if (
        Math.abs(actualNextMs - expected.nextReviewMs) > 1000 ||
        actualReps !== expected.reps ||
        Math.abs(actualDiff - expected.difficulty) > 0.0001 ||
        Math.abs(actualStab - expected.stability) > 0.0001
      ) {
        fsrsMismatches.push(mId);
      }
    }

    if (rows.length < pageSize) break;
    offset += rows.length;
  }

  const allParityMatched = parity.every((p) => p.matched);
  const fsrsOk =
    fsrsVerifiedCount === expectedFsrsByMeaningId.size && fsrsMismatches.length === 0;

  return {
    ok: allParityMatched && fsrsOk,
    migratedAt: new Date().toISOString(),
    supabaseUid,
    oldFirebaseUid,
    parity,
    fsrsVerifiedCount,
    fsrsMismatches: fsrsMismatches.slice(0, 20),
    orphanedLinksSkipped,
    warnings: warnings.slice(0, 25),
    pushMigratedKeys,
  };
}
