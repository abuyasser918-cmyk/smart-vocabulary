import type { GrammarProgress } from '../types/grammar';
import type {
  AppSettings,
  DailyNewQuotaRecord,
  DateValue,
  Folder,
  FsrsUserConfig,
  GlobalStats,
  ImportJob,
  LearningState,
  Meaning,
  TargetType,
  Topic,
  VerbConjugation,
  Word,
  WordLink,
  WordWithDetails,
} from '../types/vocab';

// Legacy Firestore collection/field maps kept strictly for the one-time 1:1 export tool
export const COLLECTIONS = {
  SETTINGS: 'الإعدادات',
  FOLDERS: 'المجلدات',
  TOPICS: 'الموضوعات',
  WORDS: 'الكلمات',
  MEANINGS: 'المعاني',
  WORD_LINKS: 'ارتباطات الكلمات',
  VERB_CONJUGATIONS: 'تصريفات الأفعال',
  LEARNING_STATES: 'حالة التعلم',
  REVIEW_LOGS: 'سجل المراجعات',
  IMPORT_JOBS: 'استيراد الكلمات',
  GRAMMAR_PROGRESS: 'تقدم القواعد',
} as const;

export const FIELDS = {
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

type DbRow = Record<string, unknown>;

export const DEFAULT_FSRS_CONFIG: FsrsUserConfig = {
  requestRetention: 0.9,
  maximumInterval: 365,
  enableFuzz: true,
  enableShortTerm: true,
  sessionMaxQuestions: 20,
  newWordsPerDay: 20,
  topicsSessionMaxQuestions: 20,
  topicsNewWordsPerDay: 20,
};

export function normalizeFsrsConfig(raw: unknown): FsrsUserConfig {
  const rec = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const retentionNum = Number(rec.requestRetention);
  const maxIntNum = Number(rec.maximumInterval);
  const sessionMaxNum = Number(rec.sessionMaxQuestions);
  const newWordsNum = Number(rec.newWordsPerDay);
  const topicsSessionMaxNum = Number(rec.topicsSessionMaxQuestions);
  const topicsNewWordsNum = Number(rec.topicsNewWordsPerDay);

  const requestRetention = Number.isFinite(retentionNum)
    ? Math.round(Math.min(0.97, Math.max(0.7, retentionNum)) * 100) / 100
    : DEFAULT_FSRS_CONFIG.requestRetention;

  const maximumInterval = Number.isFinite(maxIntNum)
    ? Math.round(Math.min(3650, Math.max(30, maxIntNum)))
    : DEFAULT_FSRS_CONFIG.maximumInterval;

  const sessionMaxQuestions = Number.isFinite(sessionMaxNum)
    ? Math.round(Math.min(100, Math.max(5, sessionMaxNum)))
    : DEFAULT_FSRS_CONFIG.sessionMaxQuestions;

  const newWordsPerDay = Number.isFinite(newWordsNum)
    ? Math.round(Math.min(200, Math.max(1, newWordsNum)))
    : DEFAULT_FSRS_CONFIG.newWordsPerDay;

  const topicsSessionMaxQuestions = Number.isFinite(topicsSessionMaxNum)
    ? Math.round(Math.min(100, Math.max(5, topicsSessionMaxNum)))
    : sessionMaxQuestions;

  const topicsNewWordsPerDay = Number.isFinite(topicsNewWordsNum)
    ? Math.round(Math.min(200, Math.max(1, topicsNewWordsNum)))
    : newWordsPerDay;

  return {
    requestRetention,
    maximumInterval,
    enableFuzz:
      typeof rec.enableFuzz === 'boolean' ? rec.enableFuzz : DEFAULT_FSRS_CONFIG.enableFuzz,
    enableShortTerm:
      typeof rec.enableShortTerm === 'boolean'
        ? rec.enableShortTerm
        : DEFAULT_FSRS_CONFIG.enableShortTerm,
    sessionMaxQuestions,
    newWordsPerDay,
    topicsSessionMaxQuestions,
    topicsNewWordsPerDay,
  };
}

export function getTargetFsrsLimits(
  fsrsConfig: FsrsUserConfig | undefined | null,
  targetType?: TargetType | null
): { newWordsPerDay: number; sessionMaxQuestions: number } {
  const cfg = normalizeFsrsConfig(fsrsConfig);
  if (targetType === 'موضوع') {
    return {
      newWordsPerDay: cfg.topicsNewWordsPerDay,
      sessionMaxQuestions: cfg.topicsSessionMaxQuestions,
    };
  }
  return {
    newWordsPerDay: cfg.newWordsPerDay,
    sessionMaxQuestions: cfg.sessionMaxQuestions,
  };
}

export function toDateSafe(value: unknown): Date | null {
  if (!value) return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  if (typeof value === 'string') {
    const ms = Date.parse(value);
    return Number.isFinite(ms) ? new Date(ms) : null;
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return new Date(value);
  }
  if (typeof value === 'object') {
    const obj = value as { toDate?: () => Date; toMillis?: () => number; seconds?: number; nanoseconds?: number };
    if (typeof obj.toDate === 'function') {
      const d = obj.toDate();
      return d instanceof Date && !Number.isNaN(d.getTime()) ? d : null;
    }
    if (typeof obj.toMillis === 'function') {
      return new Date(obj.toMillis());
    }
    if (typeof obj.seconds === 'number') {
      return new Date(obj.seconds * 1000 + Math.floor((obj.nanoseconds ?? 0) / 1_000_000));
    }
  }
  return null;
}

function normalizeAiModel(raw: unknown): AppSettings['aiModel'] {
  const val = String(raw ?? '').trim();
  if (val === 'llama-3.3-70b-versatile') return 'openai/gpt-oss-120b';
  if (val === 'llama-3.1-8b-instant') return 'openai/gpt-oss-20b';
  if (
    val === 'openrouter/free' ||
    val === 'z-ai/glm-5.3:free' ||
    val === 'google/gemma-4-26b-a4b-it:free' ||
    val === 'nvidia/nemotron-3.5-lightning:free' ||
    val === 'nvidia/nemotron-3.5-super-vl:free' ||
    val === 'nvidia/nemotron-3-ultra-550b-a55b:free' ||
    val === 'google/gemma-4-31b-it:free' ||
    val === 'openai/gpt-oss-120b' ||
    val === 'openai/gpt-oss-20b' ||
    val === 'gemini-4-hydrogen' ||
    val === 'gemini-3.1-flash-lite'
  ) {
    return val;
  }
  return 'gemini-4-hydrogen';
}

export function toDbSettings(s: Omit<AppSettings, 'updatedAt'>): Record<string, unknown> {
  return {
    user_id: s.userId,
    ai_model: s.aiModel,
    learning_language: s.learningLanguage,
    translation_language: s.translationLanguage,
    proficiency_level: s.proficiencyLevel,
    speech_language: s.speechLanguage,
    voice_name: s.voiceName,
    speech_rate: s.speechRate,
    theme: s.theme,
    fsrs_config: normalizeFsrsConfig(s.fsrsConfig),
    updated_at: new Date().toISOString(),
  };
}

export function fromDbSettings(row: DbRow): AppSettings {
  return {
    recordType: 'إعدادات',
    userId: String(row.user_id ?? ''),
    aiModel: normalizeAiModel(row.ai_model),
    learningLanguage: String(row.learning_language ?? 'de'),
    translationLanguage: String(row.translation_language ?? 'ar'),
    proficiencyLevel: (row.proficiency_level as AppSettings['proficiencyLevel']) ?? 'A1',
    speechLanguage: String(row.speech_language ?? 'de-DE'),
    voiceName: String(row.voice_name ?? ''),
    speechRate: Number(row.speech_rate ?? 1.0),
    theme: (row.theme as AppSettings['theme']) ?? 'light',
    fsrsConfig: normalizeFsrsConfig(row.fsrs_config),
    updatedAt: toDateSafe(row.updated_at),
  };
}

export function fromDbGlobalStats(row: DbRow): GlobalStats {
  return {
    recordType: 'إحصائيات',
    userId: String(row.user_id ?? ''),
    totalWords: Number(row.total_words ?? 0),
    totalMeanings: Number(row.total_meanings ?? 0),
    learnedWords: Number(row.learned_words ?? 0),
    strongWords: Number(row.strong_words ?? 0),
    weakWords: Number(row.weak_words ?? 0),
    unlearnedWords: Number(row.unlearned_words ?? 0),
    learningWords: Number(row.learning_words ?? 0),
    updatedAt: toDateSafe(row.updated_at),
  };
}

export function fromDbFolder(row: DbRow): Folder {
  const learnedWords = Number(row.learned_words ?? 0);
  const hasExplicitFlag = typeof row.is_studying === 'boolean';
  return {
    id: String(row.id ?? ''),
    userId: String(row.user_id ?? ''),
    name: String(row.name ?? ''),
    description: String(row.description ?? ''),
    isStudying: hasExplicitFlag ? Boolean(row.is_studying) : learnedWords > 0,
    isStudyingExplicit: hasExplicitFlag,
    totalWords: Number(row.total_words ?? 0),
    learnedWords,
    strongWords: Number(row.strong_words ?? 0),
    weakWords: Number(row.weak_words ?? 0),
    unlearnedWords: Number(row.unlearned_words ?? 0),
    learningWords: Number(row.learning_words ?? 0),
    dueWords: Number(row.due_words ?? 0),
    createdAt: toDateSafe(row.created_at),
    updatedAt: toDateSafe(row.updated_at),
  };
}

export function fromDbTopic(row: DbRow): Topic {
  const hasExplicitFlag = typeof row.is_studying === 'boolean';
  return {
    id: String(row.id ?? ''),
    userId: String(row.user_id ?? ''),
    name: String(row.name ?? ''),
    description: String(row.description ?? ''),
    isStudying: hasExplicitFlag ? Boolean(row.is_studying) : false,
    isStudyingExplicit: hasExplicitFlag,
    wordCount: Number(row.word_count ?? 0),
    createdAt: toDateSafe(row.created_at),
    updatedAt: toDateSafe(row.updated_at),
  };
}

export function fromDbWord(row: DbRow): Word {
  return {
    id: String(row.id ?? ''),
    userId: String(row.user_id ?? ''),
    germanWord: String(row.german_word ?? ''),
    normalizedWord: String(row.normalized_word ?? ''),
    baseWord: String(row.base_word ?? ''),
    partOfSpeech: (row.part_of_speech as Word['partOfSpeech']) ?? 'أخرى',
    article: (row.article as Word['article']) ?? '',
    singular: String(row.singular ?? ''),
    plural: String(row.plural ?? ''),
    spellingCorrection: String(row.spelling_correction ?? ''),
    inputLanguage: row.input_language === 'ar' ? 'ar' : 'de',
    isFavorite: Boolean(row.is_favorite),
    createdAt: toDateSafe(row.created_at),
    updatedAt: toDateSafe(row.updated_at),
  };
}

export function fromDbMeaning(row: DbRow): Meaning {
  return {
    id: String(row.id ?? ''),
    wordId: String(row.word_id ?? ''),
    userId: String(row.user_id ?? ''),
    arabicTranslation: String(row.arabic_translation ?? ''),
    germanSentence: String(row.german_sentence ?? ''),
    arabicSentenceTranslation: String(row.arabic_sentence_translation ?? ''),
    imageUrl: String(row.image_url ?? ''),
    verbConjugationIds: Array.isArray(row.verb_conjugation_ids)
      ? (row.verb_conjugation_ids as string[])
      : [],
    learningStatus: (row.learning_status as Meaning['learningStatus']) ?? 'غير متعلمة',
    createdAt: toDateSafe(row.created_at),
    updatedAt: toDateSafe(row.updated_at),
  };
}

export function fromDbWordLink(row: DbRow): WordLink {
  return {
    id: String(row.id ?? ''),
    userId: String(row.user_id ?? ''),
    wordId: String(row.word_id ?? ''),
    targetType: row.target_type === 'موضوع' ? 'موضوع' : 'مجلد',
    targetId: String(row.target_id ?? ''),
    linkedAt: toDateSafe(row.linked_at),
  };
}

export function fromDbVerbConjugation(row: DbRow): VerbConjugation {
  return {
    id: String(row.id ?? ''),
    userId: String(row.user_id ?? ''),
    infinitive: String(row.infinitive ?? ''),
    contextualMeaning: String(row.contextual_meaning ?? ''),
    verbType: String(row.verb_type ?? ''),
    auxiliary: (row.auxiliary as VerbConjugation['auxiliary']) ?? 'haben',
    tenses: (row.tenses as VerbConjugation['tenses']) ?? ({} as VerbConjugation['tenses']),
    extraForms:
      (row.extra_forms as VerbConjugation['extraForms']) ?? ({} as VerbConjugation['extraForms']),
    createdAt: toDateSafe(row.created_at),
  };
}

export function fromDbLearningState(row: DbRow): LearningState {
  const rawPassed = row.passed_quiz_modes;
  return {
    id: String(row.id ?? ''),
    userId: String(row.user_id ?? ''),
    wordId: String(row.word_id ?? ''),
    meaningId: String(row.meaning_id ?? ''),
    status: (row.status as LearningState['status']) ?? 'غير متعلمة',
    nextReviewAt: toDateSafe(row.next_review_at) ?? new Date(),
    fsrsData: row.fsrs_data as LearningState['fsrsData'],
    reviewCount: Number(row.review_count ?? 0),
    lapseCount: Number(row.lapse_count ?? 0),
    firstLearnedDay: typeof row.first_learned_day === 'string' ? row.first_learned_day : null,
    lastSuccessDay: typeof row.last_success_day === 'string' ? row.last_success_day : null,
    successDaysCount: Number(row.success_days_count ?? 0),
    passedQuizModes: Array.isArray(rawPassed)
      ? (rawPassed as unknown[])
          .filter((m): m is string => typeof m === 'string' && m.trim().length > 0)
          .slice(0, 20)
      : [],
    updatedAt: toDateSafe(row.updated_at),
  };
}

export function fromDbDailyQuota(row: DbRow): DailyNewQuotaRecord {
  return {
    recordType: 'حصة_يومية',
    userId: String(row.user_id ?? ''),
    dateKey: String(row.date_key ?? ''),
    newMeaningIds: Array.isArray(row.new_meaning_ids)
      ? (row.new_meaning_ids as string[]).filter((x) => typeof x === 'string')
      : [],
    reviewedMeaningIds: Array.isArray(row.reviewed_meaning_ids)
      ? (row.reviewed_meaning_ids as string[]).filter((x) => typeof x === 'string')
      : [],
    updatedAt: toDateSafe(row.updated_at),
  };
}

export function sanitizeImportPendingRows(rows: ImportJob['pendingRows']): ImportJob['pendingRows'] {
  return rows.slice(0, 200).map((r) => {
    const clean: ImportJob['pendingRows'][number] = {
      rowIndex: Math.max(0, Math.floor(Number(r.rowIndex) || 0)),
      rawWord: String(r.rawWord ?? '').trim().slice(0, 120),
      providedTranslation: String(r.providedTranslation ?? '').trim().slice(0, 250),
      providedSentence: String(r.providedSentence ?? '').trim().slice(0, 500),
      providedSentenceTranslation: String(r.providedSentenceTranslation ?? '').trim().slice(0, 500),
      providedImageUrl: String(r.providedImageUrl ?? '').trim().slice(0, 1000),
      status: r.status === 'done' || r.status === 'failed' ? r.status : 'pending',
    };
    if (typeof r.errorMessage === 'string' && r.errorMessage.trim().length > 0) {
      clean.errorMessage = r.errorMessage.trim().slice(0, 300);
    }
    return clean;
  });
}

export function fromDbImportJob(row: DbRow): ImportJob {
  return {
    id: String(row.id ?? ''),
    userId: String(row.user_id ?? ''),
    fileName: String(row.file_name ?? ''),
    sheetName: String(row.sheet_name ?? ''),
    targetType: row.target_type === 'موضوع' ? 'موضوع' : 'مجلد',
    targetId: String(row.target_id ?? ''),
    status: (row.status as ImportJob['status']) ?? 'قيد_التجهيز',
    totalRows: Number(row.total_rows ?? 0),
    processedRows: Number(row.processed_rows ?? 0),
    succeededRows: Number(row.succeeded_rows ?? 0),
    failedRows: Number(row.failed_rows ?? 0),
    pendingRows: Array.isArray(row.pending_rows)
      ? (row.pending_rows as ImportJob['pendingRows'])
      : [],
    createdAt: toDateSafe(row.created_at),
    updatedAt: toDateSafe(row.updated_at),
  };
}

export function fromDbGrammarProgress(row: DbRow): GrammarProgress {
  return {
    id: String(row.id ?? ''),
    userId: String(row.user_id ?? ''),
    lessonId: String(row.lesson_id ?? ''),
    completed: Boolean(row.completed),
    bestScore: Math.max(0, Math.min(100, Number(row.best_score ?? 0))),
    attemptsCount: Math.max(0, Number(row.attempts_count ?? 0)),
    personalNotes: String(row.personal_notes ?? ''),
    updatedAt: toDateSafe(row.updated_at),
  };
}

function hydrateDateValue(raw: unknown): DateValue | null {
  return toDateSafe(raw);
}

export function hydrateWordWithDetailsFromRpc(raw: unknown): WordWithDetails {
  const item = (raw ?? {}) as Record<string, unknown>;
  const rawWord = (item.word ?? {}) as Record<string, unknown>;
  const rawMeanings = Array.isArray(item.meanings)
    ? (item.meanings as Array<Record<string, unknown>>)
    : [];
  const rawStates =
    item.learningStates && typeof item.learningStates === 'object'
      ? (item.learningStates as Record<string, Record<string, unknown>>)
      : {};
  const rawConjs =
    item.conjugations && typeof item.conjugations === 'object'
      ? (item.conjugations as Record<string, Record<string, unknown>>)
      : {};

  const word: Word = {
    id: String(rawWord.id ?? ''),
    userId: String(rawWord.userId ?? ''),
    germanWord: String(rawWord.germanWord ?? ''),
    normalizedWord: String(rawWord.normalizedWord ?? ''),
    baseWord: String(rawWord.baseWord ?? ''),
    partOfSpeech: (rawWord.partOfSpeech as Word['partOfSpeech']) ?? 'أخرى',
    article: (rawWord.article as Word['article']) ?? '',
    singular: String(rawWord.singular ?? ''),
    plural: String(rawWord.plural ?? ''),
    spellingCorrection: String(rawWord.spellingCorrection ?? ''),
    inputLanguage: rawWord.inputLanguage === 'ar' ? 'ar' : 'de',
    isFavorite: Boolean(rawWord.isFavorite),
    createdAt: hydrateDateValue(rawWord.createdAt),
    updatedAt: hydrateDateValue(rawWord.updatedAt),
  };

  const meanings: Meaning[] = rawMeanings.map((m) => ({
    id: String(m.id ?? ''),
    wordId: String(m.wordId ?? word.id),
    userId: String(m.userId ?? word.userId),
    arabicTranslation: String(m.arabicTranslation ?? ''),
    germanSentence: String(m.germanSentence ?? ''),
    arabicSentenceTranslation: String(m.arabicSentenceTranslation ?? ''),
    imageUrl: String(m.imageUrl ?? ''),
    verbConjugationIds: Array.isArray(m.verbConjugationIds)
      ? (m.verbConjugationIds as string[])
      : [],
    learningStatus: (m.learningStatus as Meaning['learningStatus']) ?? 'غير متعلمة',
    createdAt: hydrateDateValue(m.createdAt),
    updatedAt: hydrateDateValue(m.updatedAt),
  }));

  const learningStates: Record<string, LearningState> = {};
  for (const [mId, ls] of Object.entries(rawStates)) {
    if (!ls) continue;
    learningStates[mId] = {
      id: String(ls.id ?? ''),
      userId: String(ls.userId ?? word.userId),
      wordId: String(ls.wordId ?? word.id),
      meaningId: String(ls.meaningId ?? mId),
      status: (ls.status as LearningState['status']) ?? 'غير متعلمة',
      nextReviewAt: toDateSafe(ls.nextReviewAt) ?? new Date(),
      fsrsData: ls.fsrsData as LearningState['fsrsData'],
      reviewCount: Number(ls.reviewCount ?? 0),
      lapseCount: Number(ls.lapseCount ?? 0),
      firstLearnedDay: typeof ls.firstLearnedDay === 'string' ? ls.firstLearnedDay : null,
      lastSuccessDay: typeof ls.lastSuccessDay === 'string' ? ls.lastSuccessDay : null,
      successDaysCount: Number(ls.successDaysCount ?? 0),
      passedQuizModes: Array.isArray(ls.passedQuizModes)
        ? (ls.passedQuizModes as string[])
        : [],
      updatedAt: hydrateDateValue(ls.updatedAt),
    };
  }

  const conjugations: Record<string, VerbConjugation> = {};
  for (const [cId, vc] of Object.entries(rawConjs)) {
    if (!vc) continue;
    conjugations[cId] = {
      id: String(vc.id ?? cId),
      userId: String(vc.userId ?? word.userId),
      infinitive: String(vc.infinitive ?? ''),
      contextualMeaning: String(vc.contextualMeaning ?? ''),
      verbType: String(vc.verbType ?? ''),
      auxiliary: (vc.auxiliary as VerbConjugation['auxiliary']) ?? 'haben',
      tenses: vc.tenses as VerbConjugation['tenses'],
      extraForms: vc.extraForms as VerbConjugation['extraForms'],
      createdAt: hydrateDateValue(vc.createdAt),
    };
  }

  return {
    word,
    meanings,
    learningStates,
    conjugations,
    overallStatus: (item.overallStatus as WordWithDetails['overallStatus']) ?? 'غير متعلمة',
    linkId: typeof item.linkId === 'string' ? item.linkId : undefined,
  };
}
