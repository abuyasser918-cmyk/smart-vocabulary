export type DateValue = Date | string | { toMillis?: () => number; toDate?: () => Date };

export type GeminiModelId =
  | 'openrouter/free'
  | 'z-ai/glm-5.3:free'
  | 'google/gemma-4-26b-a4b-it:free'
  | 'nvidia/nemotron-3.5-lightning:free'
  | 'nvidia/nemotron-3.5-super-vl:free'
  | 'nvidia/nemotron-3-ultra-550b-a55b:free'
  | 'google/gemma-4-31b-it:free'
  | 'openai/gpt-oss-120b'
  | 'openai/gpt-oss-20b'
  | 'gemini-4-hydrogen'
  | 'gemini-3.1-flash-lite';

export type ProficiencyLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
export type ThemeMode = 'light' | 'dark';
export type LearningStatusLabel = 'غير متعلمة' | 'قيد التعلم' | 'ضعيفة' | 'قوية';
export type PartOfSpeechLabel =
  | 'اسم'
  | 'فعل'
  | 'صفة'
  | 'ظرف'
  | 'حرف_جر'
  | 'ضمير'
  | 'أداة_ربط'
  | 'تعبير'
  | 'أخرى';

export type GermanArticle = 'der' | 'die' | 'das' | 'die (Pl.)' | '';
export type TargetType = 'مجلد' | 'موضوع';

export interface FsrsUserConfig {
  requestRetention: number;
  maximumInterval: number;
  enableFuzz: boolean;
  enableShortTerm: boolean;
  sessionMaxQuestions: number;
  newWordsPerDay: number;
  topicsSessionMaxQuestions: number;
  topicsNewWordsPerDay: number;
}

export interface AppSettings {
  recordType: 'إعدادات';
  userId: string;
  aiModel: GeminiModelId;
  learningLanguage: string;
  translationLanguage: string;
  proficiencyLevel: ProficiencyLevel;
  speechLanguage: string;
  voiceName: string;
  speechRate: number;
  theme: ThemeMode;
  fsrsConfig: FsrsUserConfig;
  updatedAt?: DateValue | Date | null;
}

export interface GlobalStats {
  recordType: 'إحصائيات';
  userId: string;
  totalWords: number;
  totalMeanings: number;
  learnedWords: number;
  strongWords: number;
  weakWords: number;
  unlearnedWords: number;
  learningWords: number;
  updatedAt?: DateValue | Date | null;
}

export interface Folder {
  id: string;
  userId: string;
  name: string;
  description: string;
  isStudying: boolean;
  isStudyingExplicit?: boolean;
  totalWords: number;
  learnedWords: number;
  strongWords: number;
  weakWords: number;
  unlearnedWords: number;
  learningWords: number;
  dueWords: number;
  createdAt?: DateValue | Date | null;
  updatedAt?: DateValue | Date | null;
}

export interface Topic {
  id: string;
  userId: string;
  name: string;
  description: string;
  isStudying: boolean;
  isStudyingExplicit?: boolean;
  wordCount: number;
  createdAt?: DateValue | Date | null;
  updatedAt?: DateValue | Date | null;
}

export interface Word {
  id: string;
  userId: string;
  germanWord: string;
  normalizedWord: string;
  baseWord: string;
  partOfSpeech: PartOfSpeechLabel;
  article: GermanArticle;
  singular: string;
  plural: string;
  spellingCorrection: string;
  inputLanguage: 'de' | 'ar';
  isFavorite?: boolean;
  createdAt?: DateValue | Date | null;
  updatedAt?: DateValue | Date | null;
}

export interface Meaning {
  id: string;
  wordId: string;
  userId: string;
  arabicTranslation: string;
  germanSentence: string;
  arabicSentenceTranslation: string;
  imageUrl: string;
  verbConjugationIds: string[];
  learningStatus: LearningStatusLabel;
  createdAt?: DateValue | Date | null;
  updatedAt?: DateValue | Date | null;
}

export interface WordLink {
  id: string;
  userId: string;
  wordId: string;
  targetType: TargetType;
  targetId: string;
  linkedAt?: DateValue | Date | null;
}

export interface PronounForms {
  ich: string;
  du: string;
  er: string;
  sie: string;
  es: string;
  wir: string;
  ihr: string;
  sie_pl: string;
  Sie: string;
}

export interface VerbConjugation {
  id: string;
  userId: string;
  infinitive: string;
  contextualMeaning: string;
  verbType: string;
  auxiliary: 'haben' | 'sein' | 'haben/sein';
  tenses: {
    'Präsens': PronounForms;
    'Präteritum': PronounForms;
    'Perfekt': PronounForms;
    'Plusquamperfekt': PronounForms;
    'Futur I': PronounForms;
    'Futur II': PronounForms;
  };
  extraForms: {
    'Imperativ': {
      du: string;
      ihr: string;
      Sie: string;
      wir: string;
    };
    'Konjunktiv I': {
      ich: string;
      du: string;
      er: string;
      wir: string;
      ihr: string;
      sie_pl: string;
    };
    'Konjunktiv II': {
      ich: string;
      du: string;
      er: string;
      wir: string;
      ihr: string;
      sie_pl: string;
    };
    'Infinitiv': string;
    'Partizip I': string;
    'Partizip II': string;
  };
  createdAt?: DateValue | Date | null;
}

export interface DailyModeResult {
  rating: 1 | 2 | 3 | 4;
  passed: boolean;
  skipped?: boolean;
  hadFailure?: boolean;
  failCount?: number;
  at: string;
}

export interface DailyCycleBaseCard {
  due: string;
  stability: number;
  difficulty: number;
  scheduled_days: number;
  learning_steps: number;
  reps: number;
  lapses: number;
  state: number;
  last_review?: string | null;
}

export interface DailyCycleState {
  dayKey: string;
  modeResults: Record<string, DailyModeResult>;
  requiredModes?: string[];
  completedAt?: string | null;
  baseCard?: DailyCycleBaseCard;
  markedWeakByUser?: boolean;
}

export interface FsrsCardData {
  due: string;
  stability: number;
  difficulty: number;
  elapsed_days: number;
  scheduled_days: number;
  learning_steps: number;
  reps: number;
  lapses: number;
  state: number;
  last_review?: string | null;
  dailyCycle?: DailyCycleState | null;
}

export interface LearningState {
  id: string;
  userId: string;
  wordId: string;
  meaningId: string;
  status: LearningStatusLabel;
  nextReviewAt: DateValue | Date;
  fsrsData: FsrsCardData;
  reviewCount: number;
  lapseCount: number;
  firstLearnedDay?: string | null;
  lastSuccessDay?: string | null;
  successDaysCount?: number;
  passedQuizModes?: string[];
  updatedAt?: DateValue | Date | null;
}

export interface DailyNewQuotaRecord {
  recordType: 'حصة_يومية';
  userId: string;
  dateKey: string;
  newMeaningIds: string[];
  reviewedMeaningIds?: string[];
  updatedAt?: DateValue | Date | null;
}

export interface ReviewLog {
  id: string;
  userId: string;
  wordId: string;
  meaningId: string;
  rating: 1 | 2 | 3 | 4;
  previousStatus: LearningStatusLabel;
  newStatus: LearningStatusLabel;
  reviewedAt?: DateValue | Date | null;
}

export interface ImportPendingRow {
  rowIndex: number;
  rawWord: string;
  providedTranslation: string;
  providedSentence: string;
  providedSentenceTranslation: string;
  providedImageUrl: string;
  status: 'pending' | 'done' | 'failed';
  errorMessage?: string;
}

export interface ImportJob {
  id: string;
  userId: string;
  fileName: string;
  sheetName: string;
  targetType: TargetType;
  targetId: string;
  status: 'قيد_التجهيز' | 'قيد_المعالجة' | 'متوقف' | 'مكتمل' | 'فشل';
  totalRows: number;
  processedRows: number;
  succeededRows: number;
  failedRows: number;
  pendingRows: ImportPendingRow[];
  createdAt?: DateValue | Date | null;
  updatedAt?: DateValue | Date | null;
}

export interface WordWithDetails {
  word: Word;
  meanings: Meaning[];
  learningStates: Record<string, LearningState>;
  conjugations: Record<string, VerbConjugation>;
  overallStatus: LearningStatusLabel;
  linkId?: string;
}
