import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpenCheck,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Eye,
  Headphones,
  HelpCircle,
  Image as ImageIcon,
  Keyboard,
  Layers,
  Link2,
  ListChecks,
  Loader2,
  PenLine,
  RotateCcw,
  Scale,
  Shuffle,
  SkipForward,
  Sparkles,
  Type,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getTargetFsrsLimits } from '../db/schemaMap';
import { formatFirestoreErrorForUser } from '../supabase/client';
import {
  evaluateSentenceApi,
  generateSentenceVerbQuizApi,
  generateWordGrammarPracticeApi,
  type SentenceEvaluationApiResponse,
  type SentenceVerbQuizApiResponse,
} from '../services/apiClient';
import {
  AGAIN_RETRY_MINUTES,
  createInitialLearningState,
  formatDueStatusArabic,
  getActiveDailyCycle,
  getDailyCycleProgress,
  getLocalDayKey,
  getModeDailyStatus,
  getModeDailyStatusLabel,
  getRatingLabelArabic,
  isDailyCycleCompletedToday,
  isModeCompletedToday,
  isModeSkippedToday,
  previewReviewIntervals,
  STRONG_MIN_DISTINCT_DAYS,
  STRONG_MIN_INTERVAL_DAYS,
  type IntegratedModeStatus,
} from '../services/fsrsService';
import {
  buildMatchingQuestionForUnit,
  buildQuestionForSingleMode,
  buildQuizSession,
  buildRetryQuestion,
  checkVerbConjugationAnswer,
  flattenWordUnits,
  getMeaningMasteryProgress,
  getModeEligibility,
  getRequiredMasteryModesForMeaning,
  isArabicAnswerCorrect,
  isGermanAnswerCorrect,
  isUnitEligibleForMode,
  mapGeneratedGrammarPracticeToQuestions,
  QUIZ_MODES_META,
  selectUnitsForWordGrammarPractice,
  type AnswerStylePreference,
  type LetterTile,
  type MasterableQuizModeId,
  type MatchingPair,
  type MeaningUnit,
  type QuizModeId,
  type QuizQuestion,
} from '../services/quizEngine';
import { speakText, stopSpeech } from '../services/speechService';
import {
  notifyTadhakkurPoolChanged,
  notifyTadhakkurStatePatched,
} from '../services/tadhakkurService';
import {
  markMeaningAsWeak,
  recordMeaningReviewOutcome,
  type DailySessionPlanMeta,
} from '../services/vocabRepository';
import { buildImageProxyUrl } from '../services/imageUrlService';
import type {
  AppSettings,
  DailyModeResult,
  LearningState,
  LearningStatusLabel,
  Meaning,
  TargetType,
  Word,
  WordWithDetails,
} from '../types/vocab';
import { ArticleBadge, getArticleTheme } from './ArticleBadge';
import { InlineVerbConjugationChallenge } from './InlineVerbConjugationChallenge';
import { PronounceButton } from './PronounceButton';

export type QuizScopeOption = 'daily' | 'all' | 'due' | 'new' | 'weak' | 'favorite' | 'selected';

interface StudyQuizModalProps {
  open: boolean;
  userId: string;
  scopeTitle: string;
  settings: AppSettings;
  loadItems: (scope: QuizScopeOption) => Promise<WordWithDetails[]>;
  hasSelectedWords?: boolean;
  initialScope?: QuizScopeOption;
  initialMode?: QuizModeId | null;
  enableDailyPlan?: boolean;
  dailyPlanMeta?: DailySessionPlanMeta | null;
  preservePriorityOrder?: boolean;
  targetScope?: { targetType: TargetType; targetId: string };
  onClose: () => void;
  onSessionProgressSaved: () => void;
}

interface GradedFeedback {
  isCorrect: boolean;
  headline: string;
  expectedAnswer: string;
  extraNote?: string;
  awaitingRating: boolean;
  savedRating: (1 | 2 | 3 | 4) | null;
  nextIntervalLabel?: string;
  newStatusLabel?: LearningStatusLabel;
}

interface PendingRetryItem {
  id: string;
  question: QuizQuestion;
  wordLabel: string;
  arabicLabel: string;
  dueAtMs: number;
  attemptNumber: number;
}

interface SessionResultEntry {
  wordLabel: string;
  arabicLabel: string;
  correct: boolean;
  rating?: 1 | 2 | 3 | 4;
  modeTitle?: string;
}

interface IntegratedWordEvalSummary {
  unit: MeaningUnit;
  requiredModes: MasterableQuizModeId[];
  modeResults: Record<string, DailyModeResult>;
  aggregateRating: 1 | 2 | 3 | 4;
  nextIntervalLabel: string;
  newStatus: LearningStatusLabel;
}

const GERMAN_QUICK_CHARS = ['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'];
const AI_VERB_QUIZ_PREF_KEY = 'vocab_ai_verb_quiz_enabled';

function unitHasPotentialVerb(unit: MeaningUnit): boolean {
  if (unit.conjugations.length > 0) return true;
  if (unit.word.partOfSpeech === 'فعل') return true;
  return Boolean(unit.meaning.germanSentence?.trim());
}

function pickRandomVerbQuizTarget(level: string): {
  preferredTense: string;
  preferredPronoun: string;
  variationSeed: string;
} {
  const tenses = level === 'A1' ? ['Präsens', 'Perfekt'] : ['Präsens', 'Präteritum', 'Perfekt'];
  const pronouns = ['ich', 'du', 'er/sie/es', 'wir', 'ihr', 'sie/Sie'];
  return {
    preferredTense: tenses[Math.floor(Math.random() * tenses.length)],
    preferredPronoun: pronouns[Math.floor(Math.random() * pronouns.length)],
    variationSeed: `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
  };
}

const RATING_CHOICES = [
  {
    rating: 1 as const,
    dot: '🔴',
    label: 'إعادة',
    hint: `تُعاد بعد ${AGAIN_RETRY_MINUTES} دقائق`,
    tone: 'border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/50',
    activeTone: 'bg-rose-50 dark:bg-rose-950/60 border-rose-500 text-rose-800 dark:text-rose-200 ring-1 ring-rose-500',
  },
  {
    rating: 2 as const,
    dot: '🟠',
    label: 'صعبة',
    hint: 'تذكر بصعوبة',
    tone: 'border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/50',
    activeTone: 'bg-amber-50 dark:bg-amber-950/60 border-amber-500 text-amber-800 dark:text-amber-200 ring-1 ring-amber-500',
  },
  {
    rating: 3 as const,
    dot: '🟢',
    label: 'جيدة',
    hint: 'تذكر طبيعي',
    tone: 'border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/50',
    activeTone: 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-800 dark:text-emerald-200 ring-1 ring-emerald-500',
  },
  {
    rating: 4 as const,
    dot: '🔵',
    label: 'سهلة',
    hint: 'تذكر فوري',
    tone: 'border-sky-300 dark:border-sky-800 text-sky-700 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-950/50',
    activeTone: 'bg-sky-50 dark:bg-sky-950/60 border-sky-500 text-sky-800 dark:text-sky-200 ring-1 ring-sky-500',
  },
] as const;

function formatCountdownMmSs(msRemaining: number): string {
  const totalSec = Math.max(0, Math.ceil(msRemaining / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function shuffleArray<T>(list: readonly T[]): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const MODE_ICONS: Record<QuizModeId, typeof Sparkles> = {
  integrated: ClipboardCheck,
  flashcards: Layers,
  true_false: CheckCircle2,
  write_de: Keyboard,
  write_ar: Type,
  matching: Link2,
  listening: Volume2,
  listening_dictation: Headphones,
  articles: BookOpenCheck,
  singular_plural: ListChecks,
  fill_blank: HelpCircle,
  verb_conjugation: Sparkles,
  picture: ImageIcon,
  letter_scramble: Shuffle,
  sentence_writing: PenLine,
  grammar_cases: Scale,
  mixed: Award,
};

export function StudyQuizModal({
  open,
  userId,
  scopeTitle,
  settings,
  loadItems,
  hasSelectedWords = false,
  initialScope = 'all',
  initialMode = null,
  enableDailyPlan = false,
  dailyPlanMeta = null,
  preservePriorityOrder = true,
  targetScope,
  onClose,
  onSessionProgressSaved,
}: StudyQuizModalProps) {
  const [phase, setPhase] = useState<'setup' | 'active' | 'summary'>('setup');
  const [scope, setScope] = useState<QuizScopeOption>(initialScope);
  const [stylePref, setStylePref] = useState<AnswerStylePreference>('both');
  const [items, setItems] = useState<WordWithDetails[]>([]);
  const [loadingItems, setLoadingItems] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [selectedMode, setSelectedMode] = useState<QuizModeId>('flashcards');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);

  // Active question interaction states
  const [textInput, setTextInput] = useState('');
  const [arabicInput, setArabicInput] = useState('');
  const [feedback, setFeedback] = useState<GradedFeedback | null>(null);
  const [flashcardRevealed, setFlashcardRevealed] = useState(false);
  const [savingReview, setSavingReview] = useState(false);
  const [skippingModeId, setSkippingModeId] = useState<QuizModeId | null>(null);
  const [skippingCurrentQuestion, setSkippingCurrentQuestion] = useState(false);
  const [skippingAllForWord, setSkippingAllForWord] = useState(false);
  const [markingWeak, setMarkingWeak] = useState(false);
  const [skipBanner, setSkipBanner] = useState<string | null>(null);
  const [weakNotice, setWeakNotice] = useState<string | null>(null);
  const [speechWarn, setSpeechWarn] = useState<string | null>(null);

  // Matching states
  const [selectedGermanPairId, setSelectedGermanPairId] = useState<string | null>(null);
  const [matchedPairIds, setMatchedPairIds] = useState<Set<string>>(new Set());
  const [wrongMatchCountByPair, setWrongMatchCountByPair] = useState<Record<string, number>>({});
  const [matchErrorFlash, setMatchErrorFlash] = useState<string | null>(null);
  const [matchingPairRatings, setMatchingPairRatings] = useState<Record<string, 1 | 2 | 3 | 4>>({});

  // Scramble states
  const [placedTileIds, setPlacedTileIds] = useState<string[]>([]);

  // Sentence writing AI evaluation states
  const [evaluatingSentence, setEvaluatingSentence] = useState(false);
  const [sentenceEvalError, setSentenceEvalError] = useState<string | null>(null);
  const [sentenceEvalResult, setSentenceEvalResult] = useState<SentenceEvaluationApiResponse | null>(null);

  // AI Grammar Cases practice states
  const [generatingGrammarPractice, setGeneratingGrammarPractice] = useState(false);
  const [selectedGrammarOptionIdx, setSelectedGrammarOptionIdx] = useState<number | null>(null);

  // Integrated full-cycle runner states (all applicable modes per word in one session)
  const [integratedUnits, setIntegratedUnits] = useState<MeaningUnit[]>([]);
  const [integratedPoolUnits, setIntegratedPoolUnits] = useState<MeaningUnit[]>([]);
  const [integratedWordIdx, setIntegratedWordIdx] = useState(0);
  const [integratedActiveSubMode, setIntegratedActiveSubMode] =
    useState<MasterableQuizModeId | null>(null);
  const [integratedWordEvalSummary, setIntegratedWordEvalSummary] =
    useState<IntegratedWordEvalSummary | null>(null);
  const [integratedGrammarLoading, setIntegratedGrammarLoading] = useState(false);
  const [integratedGrammarError, setIntegratedGrammarError] = useState<string | null>(null);
  const [integratedCompletedWordsCount, setIntegratedCompletedWordsCount] = useState(0);
  const latestStateByMeaningRef = useRef<Map<string, LearningState>>(new Map());

  // In-session AI verb conjugation challenge states (works across all quiz modes)
  const [includeAiVerbQuiz, setIncludeAiVerbQuiz] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(AI_VERB_QUIZ_PREF_KEY) !== 'false';
    } catch {
      return true;
    }
  });
  const [activeVerbChallenge, setActiveVerbChallenge] = useState<{
    questionId: string;
    unit: MeaningUnit;
    quiz: SentenceVerbQuizApiResponse;
    pendingRetries: PendingRetryItem[];
    advanceOnContinue: boolean;
    loadingNext: boolean;
    error: string | null;
  } | null>(null);
  const [checkingVerbChallenge, setCheckingVerbChallenge] = useState(false);
  const [verbChallengeStats, setVerbChallengeStats] = useState<{ total: number; correct: number }>({
    total: 0,
    correct: 0,
  });
  const prefetchedVerbQuizRef = useRef<
    Map<
      string,
      {
        status: 'loading' | 'ready' | 'none' | 'error';
        data?: SentenceVerbQuizApiResponse;
        promise?: Promise<SentenceVerbQuizApiResponse | null>;
      }
    >
  >(new Map());
  const verbExcludePromptsRef = useRef<string[]>([]);

  // In-session delayed retry queue (e.g. 5 minutes on "إعادة")
  const [pendingRetries, setPendingRetries] = useState<PendingRetryItem[]>([]);
  const [waitingRetry, setWaitingRetry] = useState(false);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  // Summary tracking
  const [resultsLog, setResultsLog] = useState<SessionResultEntry[]>([]);
  const [hasSavedAnyOutcome, setHasSavedAnyOutcome] = useState(false);
  const unsyncedTadhakkurRef = useRef(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const arabicInputRef = useRef<HTMLInputElement | null>(null);
  const sentenceTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const loadItemsRef = useRef(loadItems);
  loadItemsRef.current = loadItems;
  const loadRequestIdRef = useRef(0);
  const sessionGenRef = useRef(0);
  const questionsRef = useRef<QuizQuestion[]>([]);
  questionsRef.current = questions;
  const sessionWordByIdRef = useRef<Map<string, Word>>(new Map());
  const sessionFolderIdsByWordRef = useRef<Map<string, string[]>>(new Map());
  const sessionMeaningsByWordRef = useRef<Map<string, Meaning[]>>(new Map());

  useEffect(() => {
    const nextMap = new Map<string, Word>();
    for (const item of items) {
      nextMap.set(item.word.id, item.word);
    }
    sessionWordByIdRef.current = nextMap;
  }, [items]);

  const flushTadhakkurPoolSync = useCallback(() => {
    if (unsyncedTadhakkurRef.current) {
      unsyncedTadhakkurRef.current = false;
      notifyTadhakkurPoolChanged();
    }
  }, []);

  const refreshScopeItems = useCallback(
    async (targetScope: QuizScopeOption): Promise<WordWithDetails[]> => {
      const reqId = ++loadRequestIdRef.current;
      sessionFolderIdsByWordRef.current.clear();
      sessionMeaningsByWordRef.current.clear();
      setLoadingItems(true);
      setLoadError(null);
      try {
        const loaded = await loadItemsRef.current(targetScope);
        if (reqId !== loadRequestIdRef.current) return loaded;
        const nextLsMap = new Map<string, LearningState>();
        for (const item of loaded) {
          for (const [mId, st] of Object.entries(item.learningStates ?? {})) {
            if (st) nextLsMap.set(mId, st);
          }
        }
        latestStateByMeaningRef.current = nextLsMap;
        setItems(loaded);
        return loaded;
      } catch (err) {
        if (reqId !== loadRequestIdRef.current) return [];
        setLoadError(formatFirestoreErrorForUser(err, 'تعذر تحميل الكلمات للاختبار.'));
        setItems([]);
        return [];
      } finally {
        if (reqId === loadRequestIdRef.current) {
          setLoadingItems(false);
        }
      }
    },
    []
  );

  const resetQuestionUiState = useCallback(() => {
    setTextInput('');
    setArabicInput('');
    setFeedback(null);
    setFlashcardRevealed(false);
    setSelectedGermanPairId(null);
    setMatchedPairIds(new Set());
    setWrongMatchCountByPair({});
    setMatchErrorFlash(null);
    setMatchingPairRatings({});
    setPlacedTileIds([]);
    setSpeechWarn(null);
    setEvaluatingSentence(false);
    setSentenceEvalError(null);
    setSentenceEvalResult(null);
    setSelectedGrammarOptionIdx(null);
    setActiveVerbChallenge(null);
    setCheckingVerbChallenge(false);
  }, []);

  const toggleIncludeAiVerbQuiz = useCallback(() => {
    setIncludeAiVerbQuiz((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(AI_VERB_QUIZ_PREF_KEY, String(next));
      } catch {
        // Ignore storage quota/privacy errors
      }
      return next;
    });
  }, []);

  const clearVerbQuizCache = useCallback(() => {
    prefetchedVerbQuizRef.current.clear();
    verbExcludePromptsRef.current = [];
    setActiveVerbChallenge(null);
    setCheckingVerbChallenge(false);
    setVerbChallengeStats({ total: 0, correct: 0 });
  }, []);

  const prefetchVerbQuizForUnit = useCallback(
    (cacheKey: string, unit: MeaningUnit) => {
      if (!unitHasPotentialVerb(unit)) return;
      if (prefetchedVerbQuizRef.current.has(cacheKey)) return;

      const level = settings.proficiencyLevel || 'A1';
      const target = pickRandomVerbQuizTarget(level);
      const promise = generateSentenceVerbQuizApi({
        germanWord: unit.word.germanWord,
        arabicTranslation: unit.meaning.arabicTranslation,
        partOfSpeech: unit.word.partOfSpeech,
        germanSentence: unit.meaning.germanSentence,
        knownVerbs: unit.conjugations.map((c) => ({
          infinitive: c.infinitive,
          contextualMeaning: c.contextualMeaning,
        })),
        proficiencyLevel: level,
        preferredTense: target.preferredTense,
        preferredPronoun: target.preferredPronoun,
        excludePrompts: verbExcludePromptsRef.current.slice(-6),
        variationSeed: target.variationSeed,
        model: settings.aiModel,
      })
        .then((res) => {
          if (res?.hasVerb) {
            prefetchedVerbQuizRef.current.set(cacheKey, { status: 'ready', data: res });
            return res;
          }
          prefetchedVerbQuizRef.current.set(cacheKey, { status: 'none' });
          return null;
        })
        .catch(() => {
          prefetchedVerbQuizRef.current.set(cacheKey, { status: 'error' });
          return null;
        });

      prefetchedVerbQuizRef.current.set(cacheKey, { status: 'loading', promise });
    },
    [settings.aiModel, settings.proficiencyLevel]
  );

  const launchIntegratedWordStep = useCallback(
    async (params: {
      unit: MeaningUnit;
      poolUnits: MeaningUnit[];
      stateOverride?: LearningState | null;
      preferAfterMode?: MasterableQuizModeId | null;
      forceMode?: MasterableQuizModeId | null;
      lastOutcomeMeta?: {
        nextIntervalLabel: string;
        newWordStatus: LearningStatusLabel;
      } | null;
      unbuildableModes?: Set<MasterableQuizModeId>;
    }) => {
      const { unit, poolUnits, stateOverride, preferAfterMode, forceMode, lastOutcomeMeta } = params;
      const unbuildable = params.unbuildableModes ?? new Set<MasterableQuizModeId>();
      const todayKey = getLocalDayKey();
      const poolWordCount = new Set(poolUnits.map((u) => u.word.id)).size;
      const requiredModes = getRequiredMasteryModesForMeaning({
        word: unit.word,
        meaning: unit.meaning,
        hasConjugations: unit.conjugations.length > 0,
        poolWordCount,
      });

      const ls =
        stateOverride ??
        latestStateByMeaningRef.current.get(unit.meaning.id) ??
        unit.learningState ??
        null;

      const freshUnit: MeaningUnit = ls
        ? {
            ...unit,
            meaning: { ...unit.meaning, learningStatus: ls.status },
            learningState: ls,
          }
        : unit;

      let nextMode: MasterableQuizModeId | null = forceMode ?? null;

      if (!nextMode) {
        const usableModes = requiredModes.filter((m) => !unbuildable.has(m));
        const notStartedModes = usableModes.filter(
          (m) => getModeDailyStatus(ls, m, null, todayKey) === 'not_started'
        );
        const retryModes = usableModes.filter(
          (m) => getModeDailyStatus(ls, m, null, todayKey) === 'needs_retry'
        );

        if (notStartedModes.length > 0) {
          if (preferAfterMode) {
            const afterIdx = requiredModes.indexOf(preferAfterMode);
            const afterMatch = notStartedModes.find(
              (m) => requiredModes.indexOf(m) > afterIdx
            );
            nextMode = afterMatch ?? notStartedModes[0];
          } else {
            nextMode = notStartedModes[0];
          }
        } else if (retryModes.length > 0) {
          if (preferAfterMode) {
            const afterIdx = requiredModes.indexOf(preferAfterMode);
            const afterRetry = retryModes.find(
              (m) => requiredModes.indexOf(m) > afterIdx
            );
            nextMode = afterRetry ?? retryModes[0];
          } else {
            nextMode = retryModes[0];
          }
        }
      }

      if (!nextMode) {
        const activeCycle = getActiveDailyCycle(ls, todayKey);
        const cycleProgress = getDailyCycleProgress(ls, requiredModes, todayKey);
        const aggRating: 1 | 2 | 3 | 4 = cycleProgress.aggregateRating ?? 3;
        const intervalText =
          lastOutcomeMeta?.nextIntervalLabel ??
          (ls ? formatDueStatusArabic(ls).label : 'غدًا');
        const finalStatus: LearningStatusLabel =
          lastOutcomeMeta?.newWordStatus ?? ls?.status ?? 'قيد التعلم';

        setIntegratedActiveSubMode(null);
        setIntegratedGrammarLoading(false);
        setIntegratedGrammarError(null);
        setQuestions([]);
        resetQuestionUiState();
        setIntegratedCompletedWordsCount((c) => c + 1);
        setIntegratedWordEvalSummary({
          unit: freshUnit,
          requiredModes,
          modeResults: activeCycle?.modeResults ?? {},
          aggregateRating: aggRating,
          nextIntervalLabel: intervalText,
          newStatus: finalStatus,
        });
        return;
      }

      setIntegratedWordEvalSummary(null);
      setIntegratedActiveSubMode(nextMode);
      setIntegratedGrammarError(null);
      resetQuestionUiState();

      if (nextMode === 'grammar_cases') {
        setIntegratedGrammarLoading(true);
        setQuestions([]);
        setCurrentIdx(0);
        try {
          const response = await generateWordGrammarPracticeApi({
            words: [
              {
                wordId: freshUnit.word.id,
                meaningId: freshUnit.meaning.id,
                germanWord: freshUnit.word.germanWord,
                arabicTranslation: freshUnit.meaning.arabicTranslation,
                article: freshUnit.word.article,
                partOfSpeech: freshUnit.word.partOfSpeech,
                singular: freshUnit.word.singular,
                plural: freshUnit.word.plural,
                germanSentence: freshUnit.meaning.germanSentence,
              },
            ],
            proficiencyLevel: settings.proficiencyLevel || 'A1',
            model: settings.aiModel,
          });
          const built = mapGeneratedGrammarPracticeToQuestions({
            level: response.level,
            generated: response.questions,
            units: [freshUnit],
          });
          if (built.length === 0) {
            setIntegratedGrammarError(
              'تعذر توليد سؤال قواعد مطابق لهذه الكلمة حاليًا. يمكنك إعادة المحاولة أو تخطي هذا الاختبار.'
            );
            return;
          }
          setQuestions([built[0]]);
          setCurrentIdx(0);
        } catch (err) {
          setIntegratedGrammarError(
            err instanceof Error
              ? err.message
              : 'تعذر توليد سؤال القواعد بالذكاء الاصطناعي. يمكنك إعادة المحاولة أو التخطي.'
          );
        } finally {
          setIntegratedGrammarLoading(false);
        }
        return;
      }

      let builtQuestion: QuizQuestion | null = null;
      if (nextMode === 'matching') {
        builtQuestion = buildMatchingQuestionForUnit(freshUnit, poolUnits, 4);
      } else {
        builtQuestion = buildQuestionForSingleMode(nextMode, freshUnit, poolUnits, stylePref, 0);
      }

      if (!builtQuestion) {
        const nextUnbuildable = new Set(unbuildable);
        nextUnbuildable.add(nextMode);
        await launchIntegratedWordStep({
          unit: freshUnit,
          poolUnits,
          stateOverride: ls,
          preferAfterMode: nextMode,
          lastOutcomeMeta,
          unbuildableModes: nextUnbuildable,
        });
        return;
      }

      setIntegratedGrammarLoading(false);
      setQuestions([builtQuestion]);
      setCurrentIdx(0);
    },
    [resetQuestionUiState, settings.aiModel, settings.proficiencyLevel, stylePref]
  );

  const startSessionWithMode = useCallback(
    async (mode: QuizModeId, overrideItems?: WordWithDetails[], overrideScope?: QuizScopeOption) => {
      sessionGenRef.current += 1;
      const sourceItems = overrideItems ?? items;
      const activeScope = overrideScope ?? scope;
      const maxQuestions = getTargetFsrsLimits(
        settings.fsrsConfig,
        targetScope?.targetType
      ).sessionMaxQuestions;
      const preserveOrder =
        preservePriorityOrder ||
        activeScope === 'daily' ||
        activeScope === 'due' ||
        activeScope === 'new';

      const todayKey = getLocalDayKey();
      const filterItemsForPendingModeToday = (
        inputItems: WordWithDetails[],
        targetMode: MasterableQuizModeId
      ): WordWithDetails[] => {
        const pendingItems: WordWithDetails[] = [];
        for (const item of inputItems) {
          const pendingMeanings = item.meanings.filter((m) => {
            const unit: MeaningUnit = {
              word: item.word,
              meaning: m,
              learningState: item.learningStates[m.id],
              conjugations: (m.verbConjugationIds || [])
                .map((id) => item.conjugations[id])
                .filter((c): c is NonNullable<typeof c> => Boolean(c)),
            };
            if (!isUnitEligibleForMode(unit, targetMode)) return false;
            return !isModeCompletedToday(item.learningStates[m.id], targetMode, todayKey);
          });
          if (pendingMeanings.length > 0) {
            pendingItems.push({ ...item, meanings: pendingMeanings });
          }
        }
        return pendingItems;
      };

      if (mode === 'integrated') {
        const allUnitsList = flattenWordUnits(sourceItems);
        if (allUnitsList.length === 0) {
          setPhase('setup');
          return;
        }
        const poolWordCount = new Set(allUnitsList.map((u) => u.word.id)).size;
        for (const u of allUnitsList) {
          if (u.learningState) {
            latestStateByMeaningRef.current.set(u.meaning.id, u.learningState);
          }
        }
        const pendingUnits = allUnitsList.filter((u) => {
          const reqModes = getRequiredMasteryModesForMeaning({
            word: u.word,
            meaning: u.meaning,
            hasConjugations: u.conjugations.length > 0,
            poolWordCount,
          });
          return !getDailyCycleProgress(u.learningState, reqModes, todayKey).allCompletedToday;
        });
        const targetUnits = pendingUnits.length > 0 ? pendingUnits : allUnitsList;
        const orderedTargets = preserveOrder ? targetUnits : shuffleArray(targetUnits);

        setSkipBanner(null);
        setWeakNotice(null);
        setLoadError(null);
        setSelectedMode('integrated');
        setIntegratedPoolUnits(allUnitsList);
        setIntegratedUnits(orderedTargets);
        setIntegratedWordIdx(0);
        setIntegratedCompletedWordsCount(0);
        setIntegratedWordEvalSummary(null);
        setIntegratedGrammarLoading(false);
        setIntegratedGrammarError(null);
        setPendingRetries([]);
        setWaitingRetry(false);
        setResultsLog([]);
        clearVerbQuizCache();
        resetQuestionUiState();
        setPhase('active');
        await launchIntegratedWordStep({
          unit: orderedTargets[0],
          poolUnits: allUnitsList,
          stateOverride:
            latestStateByMeaningRef.current.get(orderedTargets[0].meaning.id) ??
            orderedTargets[0].learningState,
        });
        return;
      }

      if (mode === 'grammar_cases') {
        const pendingGrammarItems = filterItemsForPendingModeToday(sourceItems, 'grammar_cases');
        const grammarSource = pendingGrammarItems.length > 0 ? pendingGrammarItems : sourceItems;
        const pickedUnits = selectUnitsForWordGrammarPractice({
          items: grammarSource,
          maxQuestions: Math.min(maxQuestions, 12),
          preserveOrder,
        });
        if (pickedUnits.length === 0) {
          setPhase('setup');
          return;
        }
        setGeneratingGrammarPractice(true);
        setLoadError(null);
        setSkipBanner(null);
        try {
          const response = await generateWordGrammarPracticeApi({
            words: pickedUnits.map((u) => ({
              wordId: u.word.id,
              meaningId: u.meaning.id,
              germanWord: u.word.germanWord,
              arabicTranslation: u.meaning.arabicTranslation,
              article: u.word.article,
              partOfSpeech: u.word.partOfSpeech,
              singular: u.word.singular,
              plural: u.word.plural,
              germanSentence: u.meaning.germanSentence,
            })),
            proficiencyLevel: settings.proficiencyLevel || 'A1',
            model: settings.aiModel,
          });
          const built = mapGeneratedGrammarPracticeToQuestions({
            level: response.level,
            generated: response.questions,
            units: pickedUnits,
          });
          if (built.length === 0) {
            setLoadError('تعذر مطابقة أسئلة القواعد المولدة مع الكلمات الحالية. يرجى إعادة المحاولة.');
            setPhase('setup');
            return;
          }
          setSelectedMode(mode);
          setQuestions(built);
          setCurrentIdx(0);
          setPendingRetries([]);
          setWaitingRetry(false);
          setResultsLog([]);
          clearVerbQuizCache();
          resetQuestionUiState();
          setPhase('active');
        } catch (err) {
          setLoadError(
            err instanceof Error
              ? err.message
              : 'تعذر توليد اختبار القواعد وحالات الإعراب بالذكاء الاصطناعي. يرجى إعادة المحاولة.'
          );
          setPhase('setup');
        } finally {
          setGeneratingGrammarPractice(false);
        }
        return;
      }

      let sessionItems = sourceItems;
      if (mode !== 'mixed') {
        const pendingForMode = filterItemsForPendingModeToday(sourceItems, mode);
        if (pendingForMode.length > 0) {
          if (mode === 'matching' && flattenWordUnits(pendingForMode).length < 2) {
            const existingWordIds = new Set(pendingForMode.map((i) => i.word.id));
            const filler = sourceItems.find((i) => !existingWordIds.has(i.word.id));
            sessionItems = filler ? [...pendingForMode, filler] : sourceItems;
          } else {
            sessionItems = pendingForMode;
          }
        }
      }

      setSkipBanner(null);
      const built = buildQuizSession({
        mode,
        items: sessionItems,
        allItemsForDistractors: sourceItems,
        stylePreference: stylePref,
        maxQuestions,
        preserveOrder,
      });
      if (built.length === 0) {
        setPhase('setup');
        return;
      }
      setSelectedMode(mode);
      setQuestions(built);
      setCurrentIdx(0);
      setPendingRetries([]);
      setWaitingRetry(false);
      setResultsLog([]);
      clearVerbQuizCache();
      resetQuestionUiState();
      setPhase('active');
    },
    [
      items,
      scope,
      stylePref,
      settings.fsrsConfig,
      targetScope?.targetType,
      settings.proficiencyLevel,
      settings.aiModel,
      preservePriorityOrder,
      resetQuestionUiState,
      launchIntegratedWordStep,
    ]
  );

  useEffect(() => {
    if (!open) {
      flushTadhakkurPoolSync();
      loadRequestIdRef.current += 1;
      sessionGenRef.current += 1;
      sessionFolderIdsByWordRef.current.clear();
      sessionMeaningsByWordRef.current.clear();
      latestStateByMeaningRef.current.clear();
      setLoadingItems(false);
      setGeneratingGrammarPractice(false);
      setIntegratedUnits([]);
      setIntegratedPoolUnits([]);
      setIntegratedWordIdx(0);
      setIntegratedActiveSubMode(null);
      setIntegratedWordEvalSummary(null);
      setIntegratedGrammarLoading(false);
      setIntegratedGrammarError(null);
      setIntegratedCompletedWordsCount(0);
      setPendingRetries([]);
      setWaitingRetry(false);
      setWeakNotice(null);
      setMarkingWeak(false);
      clearVerbQuizCache();
      stopSpeech();
      return;
    }
    const nextScope = hasSelectedWords && initialScope === 'selected' ? 'selected' : initialScope;
    setPhase('setup');
    setScope(nextScope);
    setHasSavedAnyOutcome(false);
    unsyncedTadhakkurRef.current = false;
    setPendingRetries([]);
    setWaitingRetry(false);
    let cancelled = false;
    void refreshScopeItems(nextScope).then((loaded) => {
      if (cancelled) return;
      if (initialMode && loaded.length > 0) {
        void startSessionWithMode(initialMode, loaded, nextScope);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [open, hasSelectedWords, initialScope, initialMode, refreshScopeItems]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (phase === 'summary') {
      flushTadhakkurPoolSync();
    }
  }, [phase, flushTadhakkurPoolSync]);

  useEffect(() => {
    if (!open) return undefined;
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushTadhakkurPoolSync();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, [open, flushTadhakkurPoolSync]);

  const units = useMemo(() => flattenWordUnits(items), [items]);

  const currentQuestion = questions[currentIdx] ?? null;

  // Auto-play audio on listening questions
  useEffect(() => {
    if (!open || phase !== 'active' || !currentQuestion) return;
    if (currentQuestion.kind === 'listening' || currentQuestion.kind === 'listening_dictation') {
      const res = speakText({
        text: `${currentQuestion.unit.word.article ? `${currentQuestion.unit.word.article} ` : ''}${currentQuestion.unit.word.germanWord}`,
        lang: settings.speechLanguage || 'de-DE',
        voiceName: settings.voiceName,
        rate: settings.speechRate || 1.0,
      });
      if (res.warning) setSpeechWarn(res.warning);
    }
    const focusTimer = window.setTimeout(() => {
      if (currentQuestion.kind === 'sentence_writing') {
        sentenceTextareaRef.current?.focus();
      } else {
        inputRef.current?.focus();
      }
    }, 60);
    return () => window.clearTimeout(focusTimer);
  }, [open, phase, currentQuestion, settings.speechLanguage, settings.voiceName, settings.speechRate]);

  // Silently prefetch an AI verb conjugation quiz for the active word's sentence in the background
  useEffect(() => {
    if (!open || phase !== 'active' || !includeAiVerbQuiz || !currentQuestion) return;
    if (selectedMode === 'integrated') return;
    if (activeVerbChallenge || currentQuestion.kind === 'matching') return;
    if (!unitHasPotentialVerb(currentQuestion.unit)) return;
    prefetchVerbQuizForUnit(currentQuestion.id, currentQuestion.unit);
  }, [open, phase, selectedMode, includeAiVerbQuiz, currentQuestion, activeVerbChallenge, prefetchVerbQuizForUnit]);

  const launchRetryItemNow = useCallback(
    (retryItem: PendingRetryItem) => {
      stopSpeech();
      setPendingRetries((prev) => prev.filter((r) => r.id !== retryItem.id));
      const prevQuestions = questionsRef.current;
      const nextIndex = prevQuestions.length;
      const nextQuestions = [...prevQuestions, retryItem.question];
      questionsRef.current = nextQuestions;
      setQuestions(nextQuestions);
      setCurrentIdx(nextIndex);
      setWaitingRetry(false);
      resetQuestionUiState();
    },
    [resetQuestionUiState]
  );

  useEffect(() => {
    if (!open || phase !== 'active' || pendingRetries.length === 0) return;
    setNowMs(Date.now());
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, [open, phase, pendingRetries.length]);

  useEffect(() => {
    if (!open || phase !== 'active' || !waitingRetry || pendingRetries.length === 0) return;
    const sortedDue = [...pendingRetries]
      .filter((r) => r.dueAtMs <= nowMs)
      .sort((a, b) => a.dueAtMs - b.dueAtMs);
    if (sortedDue.length > 0) {
      launchRetryItemNow(sortedDue[0]);
    }
  }, [open, phase, waitingRetry, pendingRetries, nowMs, launchRetryItemNow]);

  const handleBackToSetupRefreshed = async () => {
    sessionGenRef.current += 1;
    stopSpeech();
    flushTadhakkurPoolSync();
    setPendingRetries([]);
    setWaitingRetry(false);
    setWeakNotice(null);
    clearVerbQuizCache();
    setPhase('setup');
    await refreshScopeItems(scope);
  };

  const handleContinueOrRestartSession = async () => {
    stopSpeech();
    setPendingRetries([]);
    setWaitingRetry(false);
    const freshItems = await refreshScopeItems(scope);
    if (freshItems.length === 0) {
      setPhase('setup');
      return;
    }
    await startSessionWithMode(selectedMode, freshItems);
  };

  const syncUpdatedLearningState = useCallback((meaningId: string, updatedState: LearningState) => {
    latestStateByMeaningRef.current.set(meaningId, updatedState);
    setItems((prev) =>
      prev.map((item) =>
        item.meanings.some((m) => m.id === meaningId)
          ? {
              ...item,
              meanings: item.meanings.map((m) =>
                m.id === meaningId ? { ...m, learningStatus: updatedState.status } : m
              ),
              learningStates: {
                ...item.learningStates,
                [meaningId]: updatedState,
              },
            }
          : item
      )
    );
    setIntegratedUnits((prev) =>
      prev.map((u) =>
        u.meaning.id === meaningId
          ? {
              ...u,
              meaning: { ...u.meaning, learningStatus: updatedState.status },
              learningState: updatedState,
            }
          : u
      )
    );
    setIntegratedPoolUnits((prev) =>
      prev.map((u) =>
        u.meaning.id === meaningId
          ? {
              ...u,
              meaning: { ...u.meaning, learningStatus: updatedState.status },
              learningState: updatedState,
            }
          : u
      )
    );
    setQuestions((prev) =>
      prev.map((q) =>
        q.unit.meaning.id === meaningId
          ? {
              ...q,
              unit: {
                ...q.unit,
                meaning: { ...q.unit.meaning, learningStatus: updatedState.status },
                learningState: updatedState,
              },
            }
          : q
      )
    );
    setPendingRetries((prev) =>
      prev.map((r) =>
        r.question.unit.meaning.id === meaningId
          ? {
              ...r,
              question: {
                ...r.question,
                unit: {
                  ...r.question.unit,
                  meaning: { ...r.question.unit.meaning, learningStatus: updatedState.status },
                  learningState: updatedState,
                },
              },
            }
          : r
      )
    );
    unsyncedTadhakkurRef.current = true;
    notifyTadhakkurStatePatched(meaningId, updatedState);
  }, []);

  const recordCachedOutcome = async (
    wordId: string,
    meaningId: string,
    rating: 1 | 2 | 3 | 4,
    quizMode: QuizModeId,
    passedMode: boolean,
    skippedMode = false,
    requiredModesOverride?: string[],
    skipAllRemainingModes = false
  ) => {
    const activePoolUnits =
      selectedMode === 'integrated' && integratedPoolUnits.length > 0
        ? integratedPoolUnits
        : units;
    const poolCount = new Set(activePoolUnits.map((u) => u.word.id)).size;
    let resolvedRequiredModes = requiredModesOverride;
    if (!resolvedRequiredModes && (poolCount < 2 || skipAllRemainingModes)) {
      const targetUnit = activePoolUnits.find((u) => u.meaning.id === meaningId);
      if (targetUnit) {
        resolvedRequiredModes = getRequiredMasteryModesForMeaning({
          word: targetUnit.word,
          meaning: targetUnit.meaning,
          hasConjugations: targetUnit.conjugations.length > 0,
          poolWordCount: poolCount,
        });
      }
    }
    const outcome = await recordMeaningReviewOutcome({
      userId,
      wordId,
      meaningId,
      rating,
      fsrsConfig: settings.fsrsConfig,
      quizMode,
      passedMode,
      skippedMode,
      skipAllRemainingModes,
      requiredModesOverride: resolvedRequiredModes,
      deferTadhakkurRefresh: true,
      targetScope,
      preloadedWord: sessionWordByIdRef.current.get(wordId),
      preloadedFolderIds: sessionFolderIdsByWordRef.current.get(wordId),
      preloadedWordMeanings: sessionMeaningsByWordRef.current.get(wordId),
    });
    sessionFolderIdsByWordRef.current.set(wordId, outcome.folderIds);
    sessionMeaningsByWordRef.current.set(wordId, outcome.updatedWordMeanings);
    return outcome;
  };

  const persistMeaningRating = async (
    wordId: string,
    meaningId: string,
    rating: 1 | 2 | 3 | 4,
    quizMode: QuizModeId,
    passedMode: boolean,
    skippedMode = false,
    requiredModesOverride?: string[],
    skipAllRemainingModes = false
  ) => {
    setSavingReview(true);
    try {
      const outcome = await recordCachedOutcome(
        wordId,
        meaningId,
        rating,
        quizMode,
        passedMode,
        skippedMode,
        requiredModesOverride,
        skipAllRemainingModes
      );
      setHasSavedAnyOutcome(true);
      syncUpdatedLearningState(meaningId, outcome.updatedState);
      return outcome;
    } catch (err) {
      setLoadError(formatFirestoreErrorForUser(err, 'تعذر حفظ نتيجة المراجعة في قاعدة البيانات.'));
      return null;
    } finally {
      setSavingReview(false);
    }
  };

  const handleSkipModeAsSaved = async (modeId: MasterableQuizModeId) => {
    if (skippingModeId || generatingGrammarPractice || savingReview) return;
    const todayKey = getLocalDayKey();
    const pendingUnits = units.filter(
      (u) =>
        isUnitEligibleForMode(u, modeId) &&
        !isModeCompletedToday(u.learningState, modeId, todayKey)
    );
    if (pendingUnits.length === 0) return;

    setSkippingModeId(modeId);
    setLoadError(null);
    setSkipBanner(null);
    let skippedCount = 0;
    let graduatedCount = 0;

    try {
      const chunkSize = 4;
      for (let i = 0; i < pendingUnits.length; i += chunkSize) {
        const batch = pendingUnits.slice(i, i + chunkSize);
        const results = await Promise.all(
          batch.map(async (u) => {
            const outcome = await recordCachedOutcome(
              u.word.id,
              u.meaning.id,
              3,
              modeId,
              true,
              true
            );
            return { meaningId: u.meaning.id, outcome };
          })
        );
        for (const r of results) {
          skippedCount += 1;
          syncUpdatedLearningState(r.meaningId, r.outcome.updatedState);
          if (isDailyCycleCompletedToday(r.outcome.updatedState, todayKey)) {
            graduatedCount += 1;
          }
        }
      }

      setHasSavedAnyOutcome(true);
      flushTadhakkurPoolSync();
      const modeTitle = QUIZ_MODES_META.find((m) => m.id === modeId)?.title ?? modeId;
      const gradNote =
        graduatedCount > 0
          ? ` وأكملت ${graduatedCount} ${graduatedCount === 1 ? 'كلمة' : 'كلمات'} جميع اختبارات اليوم!`
          : '';
      setSkipBanner(`تم تخطي «${modeTitle}» وحساب ${skippedCount} عنصر محفوظًا فيه ✓${gradNote}`);
    } catch (err) {
      setLoadError(formatFirestoreErrorForUser(err, 'تعذر تخطي هذا الاختبار حاليًا.'));
    } finally {
      setSkippingModeId(null);
    }
  };

  const handleSkipIntegratedSubMode = async (modeId: MasterableQuizModeId) => {
    const activeUnit = integratedUnits[integratedWordIdx];
    if (!activeUnit || savingReview || skippingCurrentQuestion || skippingAllForWord) return;
    setSkippingCurrentQuestion(true);
    setLoadError(null);
    try {
      const poolCount = new Set(integratedPoolUnits.map((u) => u.word.id)).size;
      const reqModes = getRequiredMasteryModesForMeaning({
        word: activeUnit.word,
        meaning: activeUnit.meaning,
        hasConjugations: activeUnit.conjugations.length > 0,
        poolWordCount: poolCount,
      });
      const saved = await persistMeaningRating(
        activeUnit.word.id,
        activeUnit.meaning.id,
        3,
        modeId,
        true,
        true,
        reqModes
      );
      if (!saved) return;
      const modeTitle = QUIZ_MODES_META.find((m) => m.id === modeId)?.title;
      setResultsLog((prev) => [
        ...prev,
        {
          wordLabel: `${activeUnit.word.article ? `${activeUnit.word.article} ` : ''}${activeUnit.word.germanWord}`,
          arabicLabel: activeUnit.meaning.arabicTranslation,
          correct: true,
          rating: 3,
          modeTitle: modeTitle ? `${modeTitle} (تخطي)` : 'تخطي',
        },
      ]);
      await launchIntegratedWordStep({
        unit: activeUnit,
        poolUnits: integratedPoolUnits,
        stateOverride: saved.updatedState,
        preferAfterMode: modeId,
        lastOutcomeMeta: {
          nextIntervalLabel: saved.nextIntervalLabel,
          newWordStatus: saved.newWordStatus,
        },
      });
    } catch (err) {
      setLoadError(formatFirestoreErrorForUser(err, 'تعذر تخطي هذا الاختبار وحفظه.'));
    } finally {
      setSkippingCurrentQuestion(false);
    }
  };

  const handleSkipAllForCurrentWord = async (overrideMode?: MasterableQuizModeId) => {
    if (savingReview || skippingCurrentQuestion || skippingAllForWord) return;
    const isIntegrated = selectedMode === 'integrated';
    const targetUnit = isIntegrated
      ? integratedUnits[integratedWordIdx]
      : currentQuestion && currentQuestion.kind !== 'matching'
      ? currentQuestion.unit
      : null;
    if (!targetUnit) return;

    const activeMode: MasterableQuizModeId =
      overrideMode ??
      (isIntegrated ? integratedActiveSubMode : null) ??
      (currentQuestion && currentQuestion.kind !== 'matching'
        ? (currentQuestion.kind as MasterableQuizModeId)
        : 'flashcards');

    setSkippingAllForWord(true);
    setLoadError(null);
    try {
      const activePoolUnits =
        isIntegrated && integratedPoolUnits.length > 0 ? integratedPoolUnits : units;
      const poolCount = new Set(activePoolUnits.map((u) => u.word.id)).size;
      const reqModes = getRequiredMasteryModesForMeaning({
        word: targetUnit.word,
        meaning: targetUnit.meaning,
        hasConjugations: targetUnit.conjugations.length > 0,
        poolWordCount: poolCount,
      });

      const saved = await persistMeaningRating(
        targetUnit.word.id,
        targetUnit.meaning.id,
        3,
        activeMode,
        true,
        true,
        reqModes,
        true
      );
      if (!saved) return;

      flushTadhakkurPoolSync();
      setResultsLog((prev) => [
        ...prev,
        {
          wordLabel: `${targetUnit.word.article ? `${targetUnit.word.article} ` : ''}${targetUnit.word.germanWord}`,
          arabicLabel: targetUnit.meaning.arabicTranslation,
          correct: true,
          rating: 3,
          modeTitle: 'تخطي الكل (محفوظة)',
        },
      ]);

      if (isIntegrated && integratedUnits[integratedWordIdx]) {
        await launchIntegratedWordStep({
          unit: integratedUnits[integratedWordIdx],
          poolUnits: integratedPoolUnits,
          stateOverride: saved.updatedState,
          lastOutcomeMeta: {
            nextIntervalLabel: saved.nextIntervalLabel,
            newWordStatus: saved.newWordStatus,
          },
        });
      } else {
        const nextRetries = pendingRetries.filter(
          (r) => r.question.unit.meaning.id !== targetUnit.meaning.id
        );
        setPendingRetries(nextRetries);
        advanceOrFinish(nextRetries);
      }
    } catch (err) {
      setLoadError(formatFirestoreErrorForUser(err, 'تعذر تخطي جميع اختبارات هذه الكلمة.'));
    } finally {
      setSkippingAllForWord(false);
    }
  };

  const handleMarkCurrentWordAsWeak = async (overrideUnit?: MeaningUnit) => {
    if (savingReview || skippingCurrentQuestion || skippingAllForWord || markingWeak) return;
    if (selectedMode !== 'integrated') return;
    const targetUnit = overrideUnit ?? integratedUnits[integratedWordIdx];
    if (!targetUnit) return;

    const currentLs =
      latestStateByMeaningRef.current.get(targetUnit.meaning.id) ?? targetUnit.learningState;
    if (getActiveDailyCycle(currentLs, getLocalDayKey())?.markedWeakByUser) {
      return;
    }

    setMarkingWeak(true);
    setLoadError(null);
    setWeakNotice(null);
    try {
      const activePoolUnits = integratedPoolUnits.length > 0 ? integratedPoolUnits : units;
      const poolCount = new Set(activePoolUnits.map((u) => u.word.id)).size;
      const reqModes = getRequiredMasteryModesForMeaning({
        word: targetUnit.word,
        meaning: targetUnit.meaning,
        hasConjugations: targetUnit.conjugations.length > 0,
        poolWordCount: poolCount,
      });

      const outcome = await markMeaningAsWeak({
        userId,
        wordId: targetUnit.word.id,
        meaningId: targetUnit.meaning.id,
        requiredModesOverride: reqModes,
        deferTadhakkurRefresh: true,
        targetScope,
        preloadedWord: sessionWordByIdRef.current.get(targetUnit.word.id),
        preloadedWordMeanings: sessionMeaningsByWordRef.current.get(targetUnit.word.id),
      });
      sessionFolderIdsByWordRef.current.set(targetUnit.word.id, outcome.folderIds);
      sessionMeaningsByWordRef.current.set(targetUnit.word.id, outcome.updatedWordMeanings);
      syncUpdatedLearningState(targetUnit.meaning.id, outcome.updatedState);
      setHasSavedAnyOutcome(true);
      flushTadhakkurPoolSync();

      setIntegratedWordEvalSummary((prev) =>
        prev && prev.unit.meaning.id === targetUnit.meaning.id
          ? {
              ...prev,
              newStatus: 'ضعيفة',
              nextIntervalLabel: outcome.nextIntervalLabel,
            }
          : prev
      );

      const wordLabel = `${targetUnit.word.article ? `${targetUnit.word.article} ` : ''}${targetUnit.word.germanWord}`;
      const isOnSummary = Boolean(overrideUnit);
      setWeakNotice(
        isOnSummary
          ? `تم وسم «${wordLabel}» كضعيفة — ستبقى ضعيفة ويذكّرك بها التطبيق لإعادة اختبارها غدًا حتى تثبت وتتحول حالتها.`
          : `تم وسم «${wordLabel}» كضعيفة — أكمل اختباراتها الآن؛ ستبقى ضعيفة حتى لو أجبتها جيدًا اليوم، وسيذكّرك بها التطبيق غدًا لإعادة اختبارها.`
      );
    } catch (err) {
      setLoadError(formatFirestoreErrorForUser(err, 'تعذر وسم الكلمة كضعيفة حاليًا.'));
    } finally {
      setMarkingWeak(false);
    }
  };

  const handleAdvanceToNextIntegratedWord = async () => {
    stopSpeech();
    setIntegratedWordEvalSummary(null);
    setWeakNotice(null);
    const nextIdx = integratedWordIdx + 1;
    if (nextIdx < integratedUnits.length) {
      const nextUnit = integratedUnits[nextIdx];
      setIntegratedWordIdx(nextIdx);
      await launchIntegratedWordStep({
        unit: nextUnit,
        poolUnits: integratedPoolUnits,
        stateOverride:
          latestStateByMeaningRef.current.get(nextUnit.meaning.id) ?? nextUnit.learningState,
      });
      return;
    }
    flushTadhakkurPoolSync();
    setPhase('summary');
  };

  const handleSkipCurrentQuestionAsSaved = async () => {
    if (!currentQuestion || savingReview || skippingCurrentQuestion || skippingAllForWord || feedback) return;
    setSkippingCurrentQuestion(true);
    setLoadError(null);
    try {
      const activePoolUnits =
        selectedMode === 'integrated' && integratedPoolUnits.length > 0
          ? integratedPoolUnits
          : units;
      const poolCount = new Set(activePoolUnits.map((u) => u.word.id)).size;

      if (currentQuestion.kind === 'matching') {
        const roundEntries: SessionResultEntry[] = [];
        let targetOutcome: {
          updatedState: LearningState;
          nextIntervalLabel: string;
          newWordStatus: LearningStatusLabel;
        } | null = null;
        const targetMeaningId =
          selectedMode === 'integrated' ? integratedUnits[integratedWordIdx]?.meaning.id : null;

        for (const pair of currentQuestion.pairs) {
          const pairUnit = activePoolUnits.find((u) => u.meaning.id === pair.meaningId);
          const pairReqModes = pairUnit
            ? getRequiredMasteryModesForMeaning({
                word: pairUnit.word,
                meaning: pairUnit.meaning,
                hasConjugations: pairUnit.conjugations.length > 0,
                poolWordCount: poolCount,
              })
            : undefined;
          const outcome = await recordCachedOutcome(
            pair.wordId,
            pair.meaningId,
            3,
            'matching',
            true,
            true,
            pairReqModes
          );
          syncUpdatedLearningState(pair.meaningId, outcome.updatedState);
          if (targetMeaningId && pair.meaningId === targetMeaningId) {
            targetOutcome = outcome;
          } else if (!targetOutcome) {
            targetOutcome = outcome;
          }
          roundEntries.push({
            wordLabel: pair.germanText,
            arabicLabel: pair.arabicText,
            correct: true,
            rating: 3,
            modeTitle: 'المطابقة (تخطي)',
          });
        }
        setHasSavedAnyOutcome(true);
        setResultsLog((prev) => [...prev, ...roundEntries]);
        if (selectedMode === 'integrated' && integratedUnits[integratedWordIdx]) {
          await launchIntegratedWordStep({
            unit: integratedUnits[integratedWordIdx],
            poolUnits: integratedPoolUnits,
            stateOverride: targetOutcome?.updatedState ?? null,
            preferAfterMode: 'matching',
            lastOutcomeMeta: targetOutcome
              ? {
                  nextIntervalLabel: targetOutcome.nextIntervalLabel,
                  newWordStatus: targetOutcome.newWordStatus,
                }
              : null,
          });
        } else {
          advanceOrFinish();
        }
      } else {
        const reqModes = getRequiredMasteryModesForMeaning({
          word: currentQuestion.unit.word,
          meaning: currentQuestion.unit.meaning,
          hasConjugations: currentQuestion.unit.conjugations.length > 0,
          poolWordCount: poolCount,
        });
        const saved = await persistMeaningRating(
          currentQuestion.unit.word.id,
          currentQuestion.unit.meaning.id,
          3,
          currentQuestion.kind,
          true,
          true,
          reqModes
        );
        if (!saved) return;
        const modeTitle = QUIZ_MODES_META.find((m) => m.id === currentQuestion.kind)?.title;
        setResultsLog((prev) => [
          ...prev,
          {
            wordLabel: `${currentQuestion.unit.word.article ? `${currentQuestion.unit.word.article} ` : ''}${currentQuestion.unit.word.germanWord}`,
            arabicLabel: currentQuestion.unit.meaning.arabicTranslation,
            correct: true,
            rating: 3,
            modeTitle: modeTitle ? `${modeTitle} (تخطي)` : 'تخطي',
          },
        ]);
        if (selectedMode === 'integrated' && integratedUnits[integratedWordIdx]) {
          await launchIntegratedWordStep({
            unit: integratedUnits[integratedWordIdx],
            poolUnits: integratedPoolUnits,
            stateOverride: saved.updatedState,
            preferAfterMode: currentQuestion.kind,
            lastOutcomeMeta: {
              nextIntervalLabel: saved.nextIntervalLabel,
              newWordStatus: saved.newWordStatus,
            },
          });
        } else {
          advanceOrFinish();
        }
      }
    } catch (err) {
      setLoadError(formatFirestoreErrorForUser(err, 'تعذر تخطي هذا السؤال وحفظه.'));
    } finally {
      setSkippingCurrentQuestion(false);
    }
  };

  const advanceOrFinish = (nextRetriesOverride?: PendingRetryItem[]) => {
    stopSpeech();
    const activeRetries = nextRetriesOverride ?? pendingRetries;
    const now = Date.now();
    const sortedDue = [...activeRetries]
      .filter((r) => r.dueAtMs <= now)
      .sort((a, b) => a.dueAtMs - b.dueAtMs);

    if (sortedDue.length > 0) {
      const nextRetry = sortedDue[0];
      setPendingRetries(activeRetries.filter((r) => r.id !== nextRetry.id));
      setQuestions((prev) => {
        const copy = [...prev];
        copy.splice(currentIdx + 1, 0, nextRetry.question);
        return copy;
      });
      setCurrentIdx((prev) => prev + 1);
      setWaitingRetry(false);
      resetQuestionUiState();
      return;
    }

    if (currentIdx + 1 < questions.length) {
      setWaitingRetry(false);
      setCurrentIdx((prev) => prev + 1);
      resetQuestionUiState();
      return;
    }

    if (activeRetries.length > 0) {
      setWaitingRetry(true);
      resetQuestionUiState();
      return;
    }

    setWaitingRetry(false);
    setPhase('summary');
  };

  const rememberVerbPrompt = useCallback((quiz: SentenceVerbQuizApiResponse) => {
    const sig = quiz.infinitive.trim().toLowerCase();
    const next = [...verbExcludePromptsRef.current.filter((x) => x !== sig), sig].slice(-8);
    verbExcludePromptsRef.current = next;
  }, []);

  const proceedAfterWordRated = async (
    question: QuizQuestion,
    nextRetries: PendingRetryItem[],
    integratedOutcome?: {
      updatedState: LearningState;
      nextIntervalLabel: string;
      newWordStatus: LearningStatusLabel;
    }
  ) => {
    if (selectedMode === 'integrated' && question.kind !== 'matching') {
      const targetUnit = integratedUnits[integratedWordIdx] ?? question.unit;
      await launchIntegratedWordStep({
        unit: targetUnit,
        poolUnits: integratedPoolUnits,
        stateOverride: integratedOutcome?.updatedState ?? null,
        preferAfterMode: question.kind,
        lastOutcomeMeta: integratedOutcome
          ? {
              nextIntervalLabel: integratedOutcome.nextIntervalLabel,
              newWordStatus: integratedOutcome.newWordStatus,
            }
          : null,
      });
      return;
    }

    if (
      !includeAiVerbQuiz ||
      question.kind === 'matching' ||
      !unitHasPotentialVerb(question.unit)
    ) {
      advanceOrFinish(nextRetries);
      return;
    }

    const cached = prefetchedVerbQuizRef.current.get(question.id);
    if (cached?.status === 'ready' && cached.data?.hasVerb) {
      rememberVerbPrompt(cached.data);
      setActiveVerbChallenge({
        questionId: question.id,
        unit: question.unit,
        quiz: cached.data,
        pendingRetries: nextRetries,
        advanceOnContinue: true,
        loadingNext: false,
        error: null,
      });
      return;
    }

    if (cached?.status === 'loading' && cached.promise) {
      const genAtStart = sessionGenRef.current;
      setCheckingVerbChallenge(true);
      const resolved = await cached.promise;
      if (sessionGenRef.current !== genAtStart) return;
      setCheckingVerbChallenge(false);
      if (resolved?.hasVerb) {
        rememberVerbPrompt(resolved);
        setActiveVerbChallenge({
          questionId: question.id,
          unit: question.unit,
          quiz: resolved,
          pendingRetries: nextRetries,
          advanceOnContinue: true,
          loadingNext: false,
          error: null,
        });
        return;
      }
    }

    advanceOrFinish(nextRetries);
  };

  const handleOpenAiVerbQuizNow = async (question: QuizQuestion) => {
    if (checkingVerbChallenge) return;
    const genAtStart = sessionGenRef.current;
    setCheckingVerbChallenge(true);
    setLoadError(null);
    try {
      const level = settings.proficiencyLevel || 'A1';
      const target = pickRandomVerbQuizTarget(level);
      const res = await generateSentenceVerbQuizApi({
        germanWord: question.unit.word.germanWord,
        arabicTranslation: question.unit.meaning.arabicTranslation,
        partOfSpeech: question.unit.word.partOfSpeech,
        germanSentence: question.unit.meaning.germanSentence,
        knownVerbs: question.unit.conjugations.map((c) => ({
          infinitive: c.infinitive,
          contextualMeaning: c.contextualMeaning,
        })),
        proficiencyLevel: level,
        preferredTense: target.preferredTense,
        preferredPronoun: target.preferredPronoun,
        excludePrompts: verbExcludePromptsRef.current.slice(-6),
        variationSeed: target.variationSeed,
        model: settings.aiModel,
      });
      if (sessionGenRef.current !== genAtStart) return;
      if (!res?.hasVerb) {
        setLoadError('لم يتم العثور على فعل مناسب في جملة هذه الكلمة لتوليد سؤال تصريف.');
        return;
      }
      rememberVerbPrompt(res);
      setActiveVerbChallenge({
        questionId: question.id,
        unit: question.unit,
        quiz: res,
        pendingRetries,
        advanceOnContinue: false,
        loadingNext: false,
        error: null,
      });
    } catch (err) {
      if (sessionGenRef.current !== genAtStart) return;
      setLoadError(
        err instanceof Error
          ? err.message
          : 'تعذر توليد سؤال تصريف الفعل حاليًا. يرجى إعادة المحاولة.'
      );
    } finally {
      if (sessionGenRef.current === genAtStart) {
        setCheckingVerbChallenge(false);
      }
    }
  };

  const handleRequestAnotherVerbQuiz = async () => {
    if (!activeVerbChallenge || activeVerbChallenge.loadingNext) return;
    const genAtStart = sessionGenRef.current;
    const current = activeVerbChallenge;
    setActiveVerbChallenge((prev) =>
      prev ? { ...prev, loadingNext: true, error: null } : prev
    );
    try {
      const level = settings.proficiencyLevel || 'A1';
      const target = pickRandomVerbQuizTarget(level);
      const res = await generateSentenceVerbQuizApi({
        germanWord: current.unit.word.germanWord,
        arabicTranslation: current.unit.meaning.arabicTranslation,
        partOfSpeech: current.unit.word.partOfSpeech,
        germanSentence: current.unit.meaning.germanSentence,
        knownVerbs: current.unit.conjugations.map((c) => ({
          infinitive: c.infinitive,
          contextualMeaning: c.contextualMeaning,
        })),
        proficiencyLevel: level,
        preferredTense: target.preferredTense,
        preferredPronoun: target.preferredPronoun,
        excludePrompts: verbExcludePromptsRef.current.slice(-6),
        variationSeed: target.variationSeed,
        model: settings.aiModel,
      });
      if (sessionGenRef.current !== genAtStart) return;
      if (!res?.hasVerb) {
        setActiveVerbChallenge((prev) =>
          prev
            ? {
                ...prev,
                loadingNext: false,
                error: 'تعذر توليد تصريف آخر حاليًا. حاول مرة أخرى.',
              }
            : prev
        );
        return;
      }
      rememberVerbPrompt(res);
      setActiveVerbChallenge((prev) =>
        prev ? { ...prev, quiz: res, loadingNext: false, error: null } : prev
      );
    } catch (err) {
      if (sessionGenRef.current !== genAtStart) return;
      setActiveVerbChallenge((prev) =>
        prev
          ? {
              ...prev,
              loadingNext: false,
              error:
                err instanceof Error
                  ? err.message
                  : 'تعذر توليد سؤال تصريف آخر. يرجى إعادة المحاولة.',
            }
          : prev
      );
    }
  };

  const handleVerbChallengeEvaluated = (
    unit: MeaningUnit,
    isCorrect: boolean,
    quiz: SentenceVerbQuizApiResponse,
    summaryLabel: string
  ) => {
    setVerbChallengeStats((prev) => ({
      total: prev.total + 1,
      correct: prev.correct + (isCorrect ? 1 : 0),
    }));
    setResultsLog((prev) => [
      ...prev,
      {
        wordLabel: `${quiz.infinitive} — ${summaryLabel}`,
        arabicLabel: `تصريف فعل من: ${unit.word.germanWord}`,
        correct: isCorrect,
        modeTitle: 'جدول تصريف سريع (AI)',
      },
    ]);
  };

  const handleContinueFromVerbChallenge = () => {
    if (!activeVerbChallenge) return;
    const { pendingRetries: savedRetries, advanceOnContinue } = activeVerbChallenge;
    setActiveVerbChallenge(null);
    if (advanceOnContinue) {
      advanceOrFinish(savedRetries);
    }
  };

  const queueQuestionForRetry = useCallback(
    (questionToRetry: QuizQuestion): PendingRetryItem[] => {
      const rebuilt = buildRetryQuestion(questionToRetry, units, stylePref);
      const dueAtMs = Date.now() + AGAIN_RETRY_MINUTES * 60_000;
      const wordLabel = `${questionToRetry.unit.word.article ? `${questionToRetry.unit.word.article} ` : ''}${questionToRetry.unit.word.germanWord}`;
      const arabicLabel = questionToRetry.unit.meaning.arabicTranslation;
      const existingCount = pendingRetries.filter(
        (r) => r.question.unit.meaning.id === questionToRetry.unit.meaning.id
      ).length;
      const item: PendingRetryItem = {
        id: `retry_${questionToRetry.unit.meaning.id}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
        question: rebuilt,
        wordLabel,
        arabicLabel,
        dueAtMs,
        attemptNumber: existingCount + 2,
      };
      const next = [...pendingRetries, item];
      setPendingRetries(next);
      return next;
    },
    [pendingRetries, stylePref, units]
  );

  const handleCloseModal = () => {
    stopSpeech();
    flushTadhakkurPoolSync();
    if (hasSavedAnyOutcome) {
      onSessionProgressSaved();
    }
    onClose();
  };

  const appendQuickChar = (ch: string) => {
    setTextInput((prev) => `${prev}${ch}`);
    if (currentQuestion?.kind === 'sentence_writing') {
      sentenceTextareaRef.current?.focus();
    } else {
      inputRef.current?.focus();
    }
  };

  const submitGradedOutcome = async (params: {
    question: QuizQuestion;
    isCorrect: boolean;
    headline: string;
    expectedAnswer: string;
    extraNote?: string;
  }) => {
    if (feedback || savingReview) return;
    setFeedback({
      isCorrect: params.isCorrect,
      headline: params.headline,
      expectedAnswer: params.expectedAnswer,
      extraNote: params.extraNote,
      awaitingRating: true,
      savedRating: null,
    });
  };

  const handleCommitGradedRating = async (rating: 1 | 2 | 3 | 4) => {
    if (!currentQuestion || !feedback || !feedback.awaitingRating || savingReview) return;
    const modeTitle = QUIZ_MODES_META.find((m) => m.id === currentQuestion.kind)?.title;
    const passedMode = feedback.isCorrect && rating >= 2;
    const activePoolUnits =
      selectedMode === 'integrated' && integratedPoolUnits.length > 0
        ? integratedPoolUnits
        : units;
    const poolCount = new Set(activePoolUnits.map((u) => u.word.id)).size;
    const reqModes = getRequiredMasteryModesForMeaning({
      word: currentQuestion.unit.word,
      meaning: currentQuestion.unit.meaning,
      hasConjugations: currentQuestion.unit.conjugations.length > 0,
      poolWordCount: poolCount,
    });
    const saved = await persistMeaningRating(
      currentQuestion.unit.word.id,
      currentQuestion.unit.meaning.id,
      rating,
      currentQuestion.kind,
      passedMode,
      false,
      reqModes
    );
    if (!saved) return;

    setResultsLog((prev) => [
      ...prev,
      {
        wordLabel: `${currentQuestion.unit.word.article ? `${currentQuestion.unit.word.article} ` : ''}${currentQuestion.unit.word.germanWord}`,
        arabicLabel: currentQuestion.unit.meaning.arabicTranslation,
        correct: feedback.isCorrect,
        rating,
        modeTitle,
      },
    ]);

    const nextRetries =
      selectedMode !== 'integrated' && rating === 1
        ? queueQuestionForRetry(currentQuestion)
        : pendingRetries;
    await proceedAfterWordRated(currentQuestion, nextRetries, saved);
  };

  const handleEvaluateSentence = async () => {
    if (
      !currentQuestion ||
      currentQuestion.kind !== 'sentence_writing' ||
      evaluatingSentence ||
      feedback ||
      savingReview
    ) {
      return;
    }
    const trimmed = textInput.trim();
    if (!trimmed) return;

    setEvaluatingSentence(true);
    setSentenceEvalError(null);
    try {
      const result = await evaluateSentenceApi({
        germanWord: currentQuestion.unit.word.germanWord,
        article: currentQuestion.unit.word.article,
        partOfSpeech: currentQuestion.unit.word.partOfSpeech,
        arabicTranslation: currentQuestion.unit.meaning.arabicTranslation,
        userSentence: trimmed,
        proficiencyLevel: settings.proficiencyLevel || 'A1',
        model: settings.aiModel,
      });
      setSentenceEvalResult(result);
      await submitGradedOutcome({
        question: currentQuestion,
        isCorrect: result.isCorrect,
        headline: result.isCorrect
          ? 'جملة صحيحة وممتازة!'
          : !result.usedTargetWord
          ? 'لم تُستخدم الكلمة المطلوبة في الجملة'
          : 'تحتاج الجملة إلى تصحيح',
        expectedAnswer: result.correctedSentence,
        extraNote: result.explanationArabic,
      });
    } catch (err) {
      setSentenceEvalError(
        err instanceof Error
          ? err.message
          : 'تعذر تقييم الجملة عبر الذكاء الاصطناعي. يرجى المحاولة مرة أخرى.'
      );
    } finally {
      setEvaluatingSentence(false);
    }
  };

  const handleFlashcardRate = async (rating: 1 | 2 | 3 | 4) => {
    if (!currentQuestion || currentQuestion.kind !== 'flashcards' || savingReview) return;
    const isCorrect = rating >= 2;
    const activePoolUnits =
      selectedMode === 'integrated' && integratedPoolUnits.length > 0
        ? integratedPoolUnits
        : units;
    const poolCount = new Set(activePoolUnits.map((u) => u.word.id)).size;
    const reqModes = getRequiredMasteryModesForMeaning({
      word: currentQuestion.unit.word,
      meaning: currentQuestion.unit.meaning,
      hasConjugations: currentQuestion.unit.conjugations.length > 0,
      poolWordCount: poolCount,
    });
    const saved = await persistMeaningRating(
      currentQuestion.unit.word.id,
      currentQuestion.unit.meaning.id,
      rating,
      'flashcards',
      isCorrect,
      false,
      reqModes
    );
    if (!saved) return;

    setResultsLog((prev) => [
      ...prev,
      {
        wordLabel: `${currentQuestion.unit.word.article ? `${currentQuestion.unit.word.article} ` : ''}${currentQuestion.unit.word.germanWord}`,
        arabicLabel: currentQuestion.unit.meaning.arabicTranslation,
        correct: rating >= 3,
        rating,
        modeTitle: 'البطاقات التعليمية',
      },
    ]);

    const nextRetries =
      selectedMode !== 'integrated' && rating === 1
        ? queueQuestionForRetry(currentQuestion)
        : pendingRetries;
    await proceedAfterWordRated(currentQuestion, nextRetries, saved);
  };

  const handleMatchAttempt = async (arabicPairId: string) => {
    if (!currentQuestion || currentQuestion.kind !== 'matching' || !selectedGermanPairId || feedback) return;
    if (matchedPairIds.has(arabicPairId)) return;

    if (selectedGermanPairId === arabicPairId) {
      const nextMatched = new Set(matchedPairIds);
      nextMatched.add(arabicPairId);
      setMatchedPairIds(nextMatched);
      setSelectedGermanPairId(null);
      setMatchErrorFlash(null);

      if (nextMatched.size === currentQuestion.pairs.length) {
        const defaultRatings: Record<string, 1 | 2 | 3 | 4> = {};
        let zeroMistakeCount = 0;
        for (const pair of currentQuestion.pairs) {
          const mistakes = wrongMatchCountByPair[pair.id] ?? 0;
          if (mistakes === 0) zeroMistakeCount += 1;
          defaultRatings[pair.id] = mistakes === 0 ? 3 : 1;
        }
        setMatchingPairRatings(defaultRatings);
        setFeedback({
          isCorrect: zeroMistakeCount === currentQuestion.pairs.length,
          headline: 'اكتملت جولة المطابقة!',
          expectedAnswer: `${zeroMistakeCount} / ${currentQuestion.pairs.length} دون أخطاء`,
          awaitingRating: true,
          savedRating: null,
        });
      }
    } else {
      setWrongMatchCountByPair((prev) => ({
        ...prev,
        [selectedGermanPairId]: (prev[selectedGermanPairId] ?? 0) + 1,
      }));
      setMatchErrorFlash('تطابق غير صحيح، حاول مرة أخرى.');
      setSelectedGermanPairId(null);
    }
  };

  const handleCommitMatchingRatings = async () => {
    if (!currentQuestion || currentQuestion.kind !== 'matching' || savingReview) return;
    setSavingReview(true);
    try {
      const roundEntries: SessionResultEntry[] = [];
      const retryPairs: MatchingPair[] = [];
      const activePoolUnits =
        selectedMode === 'integrated' && integratedPoolUnits.length > 0
          ? integratedPoolUnits
          : units;
      const poolCount = new Set(activePoolUnits.map((u) => u.word.id)).size;
      const targetMeaningId =
        selectedMode === 'integrated' ? integratedUnits[integratedWordIdx]?.meaning.id : null;
      let targetOutcome: {
        updatedState: LearningState;
        nextIntervalLabel: string;
        newWordStatus: LearningStatusLabel;
      } | null = null;

      for (const pair of currentQuestion.pairs) {
        const mistakes = wrongMatchCountByPair[pair.id] ?? 0;
        const ok = mistakes === 0;
        const chosenRating = matchingPairRatings[pair.id] ?? (ok ? 3 : 1);
        const passedMode = ok && chosenRating >= 2;
        const pairUnit = activePoolUnits.find((u) => u.meaning.id === pair.meaningId);
        const pairReqModes = pairUnit
          ? getRequiredMasteryModesForMeaning({
              word: pairUnit.word,
              meaning: pairUnit.meaning,
              hasConjugations: pairUnit.conjugations.length > 0,
              poolWordCount: poolCount,
            })
          : undefined;
        const outcome = await recordCachedOutcome(
          pair.wordId,
          pair.meaningId,
          chosenRating,
          'matching',
          passedMode,
          false,
          pairReqModes
        );
        setHasSavedAnyOutcome(true);
        syncUpdatedLearningState(pair.meaningId, outcome.updatedState);
        if (targetMeaningId && pair.meaningId === targetMeaningId) {
          targetOutcome = outcome;
        } else if (!targetOutcome) {
          targetOutcome = outcome;
        }
        roundEntries.push({
          wordLabel: pair.germanText,
          arabicLabel: pair.arabicText,
          correct: ok,
          rating: chosenRating,
          modeTitle: 'المطابقة',
        });
        if (selectedMode !== 'integrated' && chosenRating === 1) {
          retryPairs.push(pair);
        }
      }

      setHasSavedAnyOutcome(true);
      setResultsLog((prev) => [...prev, ...roundEntries]);

      if (selectedMode === 'integrated' && integratedUnits[integratedWordIdx]) {
        await launchIntegratedWordStep({
          unit: integratedUnits[integratedWordIdx],
          poolUnits: integratedPoolUnits,
          stateOverride: targetOutcome?.updatedState ?? null,
          preferAfterMode: 'matching',
          lastOutcomeMeta: targetOutcome
            ? {
                nextIntervalLabel: targetOutcome.nextIntervalLabel,
                newWordStatus: targetOutcome.newWordStatus,
              }
            : null,
        });
        return;
      }

      let nextRetries = pendingRetries;
      if (retryPairs.length > 0) {
        const pairsForRetry =
          retryPairs.length >= 2
            ? retryPairs
            : currentQuestion.pairs.length >= 2
            ? [
                retryPairs[0],
                currentQuestion.pairs.find((p) => p.id !== retryPairs[0].id) ?? currentQuestion.pairs[0],
              ]
            : retryPairs;
        const shuffledArabic = shuffleArray(
          pairsForRetry.map((p) => ({ pairId: p.id, text: p.arabicText }))
        );
        const retryQuestion: QuizQuestion = {
          ...currentQuestion,
          id: `${currentQuestion.id}_retry_${Date.now().toString(36)}`,
          pairs: pairsForRetry,
          shuffledArabic,
        };
        const dueAtMs = Date.now() + AGAIN_RETRY_MINUTES * 60_000;
        nextRetries = [
          ...pendingRetries,
          {
            id: `retry_match_${Date.now().toString(36)}`,
            question: retryQuestion,
            wordLabel: retryPairs.map((p) => p.germanText).join(' · '),
            arabicLabel: 'إعادة جولة المطابقة',
            dueAtMs,
            attemptNumber: 2,
          },
        ];
        setPendingRetries(nextRetries);
      }

      advanceOrFinish(nextRetries);
    } catch (err) {
      setLoadError(formatFirestoreErrorForUser(err, 'تعذر حفظ نتائج المطابقة.'));
    } finally {
      setSavingReview(false);
    }
  };

  if (!open) return null;

  const renderGermanKeyboardBar = () => (
    <div dir="ltr" className="flex flex-wrap items-center gap-1.5 pt-1">
      <span className="text-[11px] text-slate-400 mr-1" dir="rtl">
        أحرف ألمانية:
      </span>
      {GERMAN_QUICK_CHARS.map((ch) => (
        <button
          key={ch}
          type="button"
          onClick={() => appendQuickChar(ch)}
          disabled={Boolean(feedback) || evaluatingSentence}
          className="px-2.5 py-1 text-xs font-latin font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-sky-100 dark:hover:bg-sky-900/50 border border-slate-200 dark:border-slate-700 rounded text-slate-800 dark:text-slate-100 disabled:opacity-40"
        >
          {ch}
        </button>
      ))}
    </div>
  );

  const renderQuestionBody = () => {
    if (!currentQuestion) return null;
    const { word, meaning } = currentQuestion.unit;
    const fullGerman = `${word.article ? `${word.article} ` : ''}${word.germanWord}`;

    switch (currentQuestion.kind) {
      case 'flashcards': {
        const ls =
          currentQuestion.unit.learningState ??
          createInitialLearningState({
            userId,
            wordId: word.id,
            meaningId: meaning.id,
          });
        const intervals = previewReviewIntervals(ls, new Date(), settings.fsrsConfig);
        const dueMeta = formatDueStatusArabic(ls);
        const successDays = ls.successDaysCount ?? 0;

        return (
          <div className="space-y-5">
            <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 text-center space-y-4">
              <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>{word.partOfSpeech.replace('_', ' ')}</span>
                <span aria-hidden="true">·</span>
                <span
                  className={
                    ls.status === 'قوية'
                      ? 'font-semibold text-emerald-700 dark:text-emerald-400'
                      : ls.status === 'ضعيفة'
                      ? 'font-semibold text-rose-700 dark:text-rose-400'
                      : ls.status === 'قيد التعلم'
                      ? 'font-semibold text-amber-700 dark:text-amber-400'
                      : 'text-slate-500 dark:text-slate-400'
                  }
                >
                  {ls.status}
                </span>
                <span aria-hidden="true">·</span>
                <span className={dueMeta.isOverdue ? 'font-semibold text-rose-600 dark:text-rose-400' : ''}>
                  {dueMeta.label}
                </span>
                {ls.reviewCount > 0 ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-num">
                      أيام التذكر: {successDays}/{STRONG_MIN_DISTINCT_DAYS}
                    </span>
                  </>
                ) : null}
              </div>

              <div className="text-2xl sm:text-3xl font-extrabold text-[#111827] dark:text-slate-100 leading-snug">
                {meaning.arabicTranslation}
              </div>

              {meaning.imageUrl ? (
                <div className="flex justify-center pt-1">
                  <img
                    src={buildImageProxyUrl(meaning.imageUrl)}
                    alt={meaning.arabicTranslation}
                    className="max-h-44 rounded-lg border border-[#E2E8F0] dark:border-slate-700 object-contain bg-white dark:bg-slate-900"
                  />
                </div>
              ) : null}

              {meaning.arabicSentenceTranslation?.trim() ? (
                <p
                  dir="rtl"
                  className="max-w-xl mx-auto px-4 py-2.5 rounded-lg bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed"
                >
                  {meaning.arabicSentenceTranslation}
                </p>
              ) : null}

              {flashcardRevealed ? (
                <div className="pt-5 border-t border-[#E2E8F0] dark:border-slate-800 space-y-3 text-right">
                  <div
                    dir="ltr"
                    className="text-3xl sm:text-4xl font-bold font-latin text-[#2563EB] dark:text-blue-300 flex flex-wrap items-center justify-center gap-2.5"
                  >
                    {word.article ? <ArticleBadge article={word.article} size="md" showGenderLabel /> : null}
                    <span>{word.germanWord}</span>
                  </div>
                  <div className="flex justify-center">
                    <PronounceButton
                      text={fullGerman}
                      settings={settings}
                      label="استماع"
                      showExtendedControls
                      onWarning={setSpeechWarn}
                    />
                  </div>
                  {(word.singular || word.plural) ? (
                    <div dir="ltr" className="text-xs font-latin text-slate-600 dark:text-slate-400 text-center">
                      {word.singular ? `Sg: ${word.singular}` : ''}
                      {word.singular && word.plural ? ' · ' : ''}
                      {word.plural ? `Pl: ${word.plural}` : ''}
                    </div>
                  ) : null}
                  {meaning.germanSentence ? (
                    <div className="p-3.5 rounded-lg bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <p dir="ltr" className="text-sm font-latin text-slate-800 dark:text-slate-200">
                          {meaning.germanSentence}
                        </p>
                        <PronounceButton text={meaning.germanSentence} settings={settings} />
                      </div>
                      {meaning.arabicSentenceTranslation ? (
                        <p className="text-xs text-slate-600 dark:text-slate-400">
                          {meaning.arabicSentenceTranslation}
                        </p>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>

            {!flashcardRevealed ? (
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => setFlashcardRevealed(true)}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded-lg transition-colors"
                >
                  <Eye className="w-4 h-4" />
                  <span>كشف الإجابة</span>
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                <p className="text-xs text-center text-slate-500 dark:text-slate-400">
                  اختر التقييم المناسب — تظهر المدة المتوقعة للمراجعة التالية لهذا المعنى قبل الاختيار (بحد أقصى 15 يومًا):
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(
                    [
                      {
                        rating: 1 as const,
                        dot: '🔴',
                        label: 'إعادة',
                        hint: 'نسيان / خطأ',
                        tone: 'border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/50',
                      },
                      {
                        rating: 2 as const,
                        dot: '🟠',
                        label: 'صعب',
                        hint: 'تذكر بصعوبة',
                        tone: 'border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/50',
                      },
                      {
                        rating: 3 as const,
                        dot: '🟢',
                        label: 'جيد',
                        hint: 'تذكر طبيعي',
                        tone: 'border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/50',
                      },
                      {
                        rating: 4 as const,
                        dot: '🔵',
                        label: 'سهل',
                        hint: 'تذكر فوري',
                        tone: 'border-sky-300 dark:border-sky-800 text-sky-700 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-950/50',
                      },
                    ]
                  ).map((btn) => (
                    <button
                      key={btn.rating}
                      type="button"
                      disabled={savingReview}
                      onClick={() => void handleFlashcardRate(btn.rating)}
                      className={`p-3 rounded-lg border text-center transition-colors disabled:opacity-50 ${btn.tone}`}
                    >
                      <div className="text-sm font-bold flex items-center justify-center gap-1.5">
                        <span aria-hidden="true">{btn.dot}</span>
                        <span>{btn.label}</span>
                      </div>
                      <div className="text-[11px] opacity-75 mt-0.5">{btn.hint}</div>
                      <div className="text-xs font-semibold mt-1 font-mono-num">{intervals[btn.rating]}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      }

      case 'true_false': {
        return (
          <div className="space-y-5">
            <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-6 text-center space-y-3">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                هل هذه الترجمة صحيحة لهذه الكلمة؟
              </div>
              <div
                dir="ltr"
                className="text-2xl sm:text-3xl font-bold font-latin text-slate-900 dark:text-slate-100 flex flex-wrap items-center justify-center gap-2"
              >
                {word.article ? <ArticleBadge article={word.article} size="sm" /> : null}
                <span>{word.germanWord}</span>
              </div>
              <div className="flex justify-center">
                <PronounceButton text={fullGerman} settings={settings} />
              </div>
              <div className="text-xl font-bold text-sky-800 dark:text-sky-300 pt-2">
                {currentQuestion.shownArabic}
              </div>
            </div>

            {!feedback ? (
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() =>
                    void submitGradedOutcome({
                      question: currentQuestion,
                      isCorrect: currentQuestion.isTruePair === true,
                      headline:
                        currentQuestion.isTruePair === true ? 'إجابة صحيحة!' : 'إجابة غير صحيحة',
                      expectedAnswer: `${fullGerman} = ${meaning.arabicTranslation}`,
                    })
                  }
                  className="inline-flex items-center justify-center gap-2 py-3.5 px-4 text-sm font-bold border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 bg-emerald-50/50 dark:bg-emerald-950/30 hover:bg-emerald-100 dark:hover:bg-emerald-950/60 rounded-xl transition-colors"
                >
                  <CheckCircle2 className="w-5 h-5" />
                  <span>صحيح</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void submitGradedOutcome({
                      question: currentQuestion,
                      isCorrect: currentQuestion.isTruePair === false,
                      headline:
                        currentQuestion.isTruePair === false ? 'إجابة صحيحة!' : 'إجابة غير صحيحة',
                      expectedAnswer: `${fullGerman} = ${meaning.arabicTranslation}`,
                    })
                  }
                  className="inline-flex items-center justify-center gap-2 py-3.5 px-4 text-sm font-bold border border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-300 bg-rose-50/50 dark:bg-rose-950/30 hover:bg-rose-100 dark:hover:bg-rose-950/60 rounded-xl transition-colors"
                >
                  <XCircle className="w-5 h-5" />
                  <span>خطأ</span>
                </button>
              </div>
            ) : null}
          </div>
        );
      }

      case 'write_de': {
        const handleSubmit = () => {
          const check = isGermanAnswerCorrect(textInput, currentQuestion.expectedGerman);
          void submitGradedOutcome({
            question: currentQuestion,
            isCorrect: check.correct,
            headline: check.correct ? 'إجابة صحيحة!' : 'تحتاج لمراجعة',
            expectedAnswer: fullGerman,
            extraNote:
              check.correct && !check.exactCase
                ? 'تذكير: تكتب الأسماء الألمانية بحرف كبير في بدايتها.'
                : undefined,
          });
        };
        return (
          <div className="space-y-4">
            <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-6 text-center space-y-2">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                اكتب الكلمة الألمانية المقابلة ({word.partOfSpeech.replace('_', ' ')}
                {word.article ? ` · ${word.article}` : ''})
              </div>
              <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                {meaning.arabicTranslation}
              </div>
            </div>

            <div className="space-y-2">
              <input
                ref={inputRef}
                type="text"
                dir="ltr"
                value={textInput}
                disabled={Boolean(feedback)}
                onChange={(e) => setTextInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && textInput.trim() && !feedback) handleSubmit();
                }}
                placeholder="اكتب الكلمة بالألمانية..."
                className="w-full px-4 py-3 text-base font-latin bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
              {renderGermanKeyboardBar()}
            </div>

            {!feedback ? (
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={!textInput.trim()}
                  onClick={handleSubmit}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 disabled:opacity-50 rounded-lg"
                >
                  <Check className="w-4 h-4" />
                  <span>تحقق</span>
                </button>
              </div>
            ) : null}
          </div>
        );
      }

      case 'write_ar': {
        const handleSubmit = () => {
          const ok = isArabicAnswerCorrect(textInput, currentQuestion.acceptedArabic);
          void submitGradedOutcome({
            question: currentQuestion,
            isCorrect: ok,
            headline: ok ? 'إجابة صحيحة!' : 'إجابة غير مطابقة',
            expectedAnswer: meaning.arabicTranslation,
          });
        };
        return (
          <div className="space-y-4">
            <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-6 text-center space-y-3">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                اكتب المعنى العربي للكلمة التالية ({word.partOfSpeech.replace('_', ' ')})
              </div>
              <div
                dir="ltr"
                className="text-2xl sm:text-3xl font-bold font-latin text-slate-900 dark:text-slate-100 flex flex-wrap items-center justify-center gap-2"
              >
                {word.article ? <ArticleBadge article={word.article} size="sm" /> : null}
                <span>{word.germanWord}</span>
              </div>
              <div className="flex justify-center">
                <PronounceButton text={fullGerman} settings={settings} />
              </div>
            </div>

            <input
              ref={inputRef}
              type="text"
              dir="rtl"
              value={textInput}
              disabled={Boolean(feedback)}
              onChange={(e) => setTextInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && textInput.trim() && !feedback) handleSubmit();
              }}
              placeholder="اكتب المعنى بالعربية..."
              className="w-full px-4 py-3 text-base bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600"
            />

            {!feedback ? (
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={!textInput.trim()}
                  onClick={handleSubmit}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 disabled:opacity-50 rounded-lg"
                >
                  <Check className="w-4 h-4" />
                  <span>تحقق</span>
                </button>
              </div>
            ) : null}
          </div>
        );
      }

      case 'matching': {
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
              <span>اختر الكلمة الألمانية ثم اضغط على معناها العربي المطابق</span>
              <span className="font-mono-num">
                {matchedPairIds.size} / {currentQuestion.pairs.length}
              </span>
            </div>

            {matchErrorFlash ? (
              <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
                {matchErrorFlash}
              </div>
            ) : null}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* German column */}
              <div className="space-y-2">
                {currentQuestion.pairs.map((pair: MatchingPair) => {
                  const isMatched = matchedPairIds.has(pair.id);
                  const isSelected = selectedGermanPairId === pair.id;
                  return (
                    <div key={pair.id} className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={isMatched || Boolean(feedback)}
                        onClick={() => {
                          setSelectedGermanPairId(isSelected ? null : pair.id);
                          setMatchErrorFlash(null);
                        }}
                        dir="ltr"
                        className={`flex-1 px-3.5 py-2.5 text-sm font-latin font-semibold rounded-lg border text-left transition-colors ${
                          isMatched
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 opacity-75'
                            : isSelected
                            ? 'bg-sky-50 dark:bg-sky-950/50 border-sky-600 text-sky-900 dark:text-sky-200 ring-2 ring-sky-500/30'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-sky-400 text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {pair.germanText}
                      </button>
                      <PronounceButton text={pair.speechText} settings={settings} />
                    </div>
                  );
                })}
              </div>

              {/* Arabic column */}
              <div className="space-y-2">
                {currentQuestion.shuffledArabic.map((item) => {
                  const isMatched = matchedPairIds.has(item.pairId);
                  return (
                    <button
                      key={item.pairId}
                      type="button"
                      disabled={isMatched || !selectedGermanPairId || Boolean(feedback)}
                      onClick={() => void handleMatchAttempt(item.pairId)}
                      className={`w-full px-3.5 py-2.5 text-sm font-medium rounded-lg border text-right transition-colors ${
                        isMatched
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 opacity-75'
                          : selectedGermanPairId
                          ? 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 hover:border-sky-500 text-slate-900 dark:text-slate-100'
                          : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {item.text}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        );
      }

      case 'listening': {
        return (
          <div className="space-y-5">
            <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-6 text-center space-y-3">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {currentQuestion.subType === 'type_de'
                  ? 'استمع إلى الكلمة ثم اكتبها بالألمانية'
                  : 'استمع إلى الكلمة ثم اختر معناها الصحيح بالعربية'}
              </div>
              <div className="flex justify-center">
                <PronounceButton
                  text={fullGerman}
                  settings={settings}
                  label="تشغيل النطق"
                  showExtendedControls
                  size="md"
                  onWarning={setSpeechWarn}
                />
              </div>
            </div>

            {currentQuestion.subType === 'choose_ar' && currentQuestion.options ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {currentQuestion.options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    disabled={Boolean(feedback)}
                    onClick={() =>
                      void submitGradedOutcome({
                        question: currentQuestion,
                        isCorrect: opt === currentQuestion.correctArabic,
                        headline:
                          opt === currentQuestion.correctArabic
                            ? 'إجابة صحيحة!'
                            : 'إجابة غير صحيحة',
                        expectedAnswer: `${fullGerman} — ${currentQuestion.correctArabic}`,
                      })
                    }
                    className="p-3.5 text-sm font-medium text-right bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-sky-500 rounded-xl transition-colors disabled:opacity-60"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                <input
                  ref={inputRef}
                  type="text"
                  dir="ltr"
                  value={textInput}
                  disabled={Boolean(feedback)}
                  onChange={(e) => setTextInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && textInput.trim() && !feedback) {
                      const check = isGermanAnswerCorrect(textInput, currentQuestion.expectedGerman);
                      void submitGradedOutcome({
                        question: currentQuestion,
                        isCorrect: check.correct,
                        headline: check.correct ? 'إجابة صحيحة!' : 'حاول مرة أخرى لاحقًا',
                        expectedAnswer: `${fullGerman} (${currentQuestion.correctArabic})`,
                      });
                    }
                  }}
                  placeholder="اكتب ما سمعته بالألمانية..."
                  className="w-full px-4 py-3 text-base font-latin bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600"
                />
                {renderGermanKeyboardBar()}
                {!feedback ? (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={!textInput.trim()}
                      onClick={() => {
                        const check = isGermanAnswerCorrect(textInput, currentQuestion.expectedGerman);
                        void submitGradedOutcome({
                          question: currentQuestion,
                          isCorrect: check.correct,
                          headline: check.correct ? 'إجابة صحيحة!' : 'حاول مرة أخرى لاحقًا',
                          expectedAnswer: `${fullGerman} (${currentQuestion.correctArabic})`,
                        });
                      }}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 disabled:opacity-50 rounded-lg"
                    >
                      <Check className="w-4 h-4" />
                      <span>تحقق</span>
                    </button>
                  </div>
                ) : null}
              </div>
            )}
          </div>
        );
      }

      case 'listening_dictation': {
        const handleSubmitDictation = () => {
          if (feedback || !textInput.trim() || !arabicInput.trim()) return;
          const deCheck = isGermanAnswerCorrect(textInput, currentQuestion.expectedGerman);
          const arOk = isArabicAnswerCorrect(arabicInput, currentQuestion.acceptedArabic);
          const bothCorrect = deCheck.correct && arOk;

          const headline = bothCorrect
            ? 'ممتاز! إجابة صحيحة في الألمانية والعربية!'
            : deCheck.correct && !arOk
            ? 'الكتابة بالألمانية صحيحة، لكن الترجمة العربية غير مطابقة'
            : !deCheck.correct && arOk
            ? 'الترجمة العربية صحيحة، لكن الكتابة بالألمانية تحتاج مراجعة'
            : 'تحتاج لمراجعة كتابة الكلمة ومعناها';

          const notes: string[] = [];
          notes.push(`الألمانية: ${deCheck.correct ? 'صحيحة' : 'غير مطابقة'}`);
          notes.push(`العربية: ${arOk ? 'صحيحة' : 'غير مطابقة'}`);
          if (deCheck.correct && !deCheck.exactCase) {
            notes.push('تذكير: الأسماء الألمانية تبدأ بحرف كبير.');
          }

          void submitGradedOutcome({
            question: currentQuestion,
            isCorrect: bothCorrect,
            headline,
            expectedAnswer: `${fullGerman} = ${meaning.arabicTranslation}`,
            extraNote: notes.join(' · '),
          });
        };

        return (
          <div className="space-y-4">
            <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 text-center space-y-3">
              <div className="text-xs text-slate-600 dark:text-slate-400">
                استمع إلى الكلمة الألمانية ({word.partOfSpeech.replace('_', ' ')}) ثم اكتبها بالألمانية وترجمتها بالعربية
              </div>
              <div className="flex justify-center">
                <PronounceButton
                  text={fullGerman}
                  settings={settings}
                  label="تشغيل النطق"
                  showExtendedControls
                  size="md"
                  onWarning={setSpeechWarn}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="dictation-german-input"
                    className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    1. اكتب الكلمة بالألمانية
                  </label>
                  {word.article ? (
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      مع أداة التعريف أو بدونها
                    </span>
                  ) : null}
                </div>
                <input
                  id="dictation-german-input"
                  ref={inputRef}
                  type="text"
                  dir="ltr"
                  value={textInput}
                  disabled={Boolean(feedback)}
                  onChange={(e) => setTextInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !feedback) {
                      if (!arabicInput.trim()) {
                        arabicInputRef.current?.focus();
                      } else if (textInput.trim()) {
                        handleSubmitDictation();
                      }
                    }
                  }}
                  placeholder="اكتب الكلمة التي سمعتها بالألمانية..."
                  className="w-full px-4 py-3 text-base font-latin bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600"
                />
                {renderGermanKeyboardBar()}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="dictation-arabic-input"
                  className="text-xs font-semibold text-slate-700 dark:text-slate-300 block"
                >
                  2. اكتب ترجمتها بالعربية
                </label>
                <input
                  id="dictation-arabic-input"
                  ref={arabicInputRef}
                  type="text"
                  dir="rtl"
                  value={arabicInput}
                  disabled={Boolean(feedback)}
                  onChange={(e) => setArabicInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && textInput.trim() && arabicInput.trim() && !feedback) {
                      handleSubmitDictation();
                    }
                  }}
                  placeholder="اكتب المعنى بالعربية..."
                  className="w-full px-4 py-3 text-base bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600"
                />
              </div>
            </div>

            {!feedback ? (
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={!textInput.trim() || !arabicInput.trim()}
                  onClick={handleSubmitDictation}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 disabled:opacity-50 rounded-lg transition-colors"
                >
                  <Check className="w-4 h-4" />
                  <span>تحقق من الإجابتين</span>
                </button>
              </div>
            ) : null}
          </div>
        );
      }

      case 'articles': {
        return (
          <div className="space-y-5">
            <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-6 text-center space-y-2">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                اختر أداة التعريف الصحيحة للاسم التالي
              </div>
              <div dir="ltr" className="text-2xl sm:text-3xl font-bold font-latin text-slate-900 dark:text-slate-100">
                ____ {word.germanWord}
              </div>
              <div className="text-sm text-slate-600 dark:text-slate-400">
                {meaning.arabicTranslation}
              </div>
            </div>

            {!feedback ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5" dir="ltr">
                {currentQuestion.options.map((art) => {
                  const artTheme = getArticleTheme(art);
                  return (
                    <button
                      key={art}
                      type="button"
                      onClick={() =>
                        void submitGradedOutcome({
                          question: currentQuestion,
                          isCorrect: art === currentQuestion.expectedArticle,
                          headline:
                            art === currentQuestion.expectedArticle
                              ? 'أداة تعريف صحيحة!'
                              : 'أداة تعريف غير صحيحة',
                          expectedAnswer: `${currentQuestion.expectedArticle} ${word.germanWord}`,
                        })
                      }
                      className={`py-3.5 px-4 text-base font-bold font-latin rounded-xl transition-all border shadow-2xs flex flex-col items-center justify-center gap-1 ${artTheme.badgeBg} ${artTheme.badgeText} ${artTheme.badgeBorder} hover:scale-[1.02] active:scale-[0.98]`}
                    >
                      <span className="flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${artTheme.dotColorClass}`} aria-hidden="true" />
                        <span>{art}</span>
                      </span>
                      {artTheme.genderLabel ? (
                        <span dir="rtl" className="text-[11px] font-sans font-normal opacity-80">
                          {artTheme.genderLabel}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>
        );
      }

      case 'singular_plural': {
        const label =
          currentQuestion.askTarget === 'plural'
            ? 'ما هي صيغة الجمع (Plural)؟'
            : 'ما هي صيغة المفرد (Singular)؟';
        return (
          <div className="space-y-4">
            <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-6 text-center space-y-2">
              <div className="text-xs text-slate-500 dark:text-slate-400">{label}</div>
              <div dir="ltr" className="text-2xl font-bold font-latin text-slate-900 dark:text-slate-100">
                {currentQuestion.promptText}
              </div>
              <div className="text-sm text-slate-600 dark:text-slate-400">
                {meaning.arabicTranslation}
              </div>
            </div>

            {currentQuestion.subType === 'choice' && currentQuestion.options ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" dir="ltr">
                {currentQuestion.options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    disabled={Boolean(feedback)}
                    onClick={() =>
                      void submitGradedOutcome({
                        question: currentQuestion,
                        isCorrect: opt.toLowerCase() === currentQuestion.expectedAnswer.toLowerCase(),
                        headline:
                          opt.toLowerCase() === currentQuestion.expectedAnswer.toLowerCase()
                            ? 'إجابة صحيحة!'
                            : 'إجابة غير صحيحة',
                        expectedAnswer: currentQuestion.expectedAnswer,
                      })
                    }
                    className="p-3.5 text-base font-latin font-semibold text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-sky-500 rounded-xl transition-colors disabled:opacity-60"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                <input
                  ref={inputRef}
                  type="text"
                  dir="ltr"
                  value={textInput}
                  disabled={Boolean(feedback)}
                  onChange={(e) => setTextInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && textInput.trim() && !feedback) {
                      const check = isGermanAnswerCorrect(textInput, currentQuestion.expectedAnswer);
                      void submitGradedOutcome({
                        question: currentQuestion,
                        isCorrect: check.correct,
                        headline: check.correct ? 'إجابة صحيحة!' : 'تحتاج لمراجعة',
                        expectedAnswer: currentQuestion.expectedAnswer,
                      });
                    }
                  }}
                  placeholder={
                    currentQuestion.askTarget === 'plural'
                      ? 'اكتب صيغة الجمع...'
                      : 'اكتب صيغة المفرد...'
                  }
                  className="w-full px-4 py-3 text-base font-latin bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600"
                />
                {renderGermanKeyboardBar()}
                {!feedback ? (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={!textInput.trim()}
                      onClick={() => {
                        const check = isGermanAnswerCorrect(textInput, currentQuestion.expectedAnswer);
                        void submitGradedOutcome({
                          question: currentQuestion,
                          isCorrect: check.correct,
                          headline: check.correct ? 'إجابة صحيحة!' : 'تحتاج لمراجعة',
                          expectedAnswer: currentQuestion.expectedAnswer,
                        });
                      }}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 disabled:opacity-50 rounded-lg"
                    >
                      <Check className="w-4 h-4" />
                      <span>تحقق</span>
                    </button>
                  </div>
                ) : null}
              </div>
            )}
          </div>
        );
      }

      case 'fill_blank': {
        return (
          <div className="space-y-4">
            <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3">
              <div className="text-xs text-slate-500 dark:text-slate-400 text-center">
                أكمل الفراغ بالكلمة المناسبة داخل الجملة
              </div>
              <p dir="ltr" className="text-lg sm:text-xl font-latin font-medium text-slate-900 dark:text-slate-100 text-center leading-relaxed">
                {currentQuestion.maskedSentence}
              </p>
              {meaning.arabicSentenceTranslation ? (
                <p className="text-xs text-slate-600 dark:text-slate-400 text-center">
                  المعنى: {meaning.arabicSentenceTranslation}
                </p>
              ) : null}
            </div>

            {currentQuestion.subType === 'choice' && currentQuestion.options ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" dir="ltr">
                {currentQuestion.options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    disabled={Boolean(feedback)}
                    onClick={() => {
                      const ok =
                        isGermanAnswerCorrect(opt, currentQuestion.expectedToken).correct ||
                        isGermanAnswerCorrect(opt, word.germanWord).correct;
                      void submitGradedOutcome({
                        question: currentQuestion,
                        isCorrect: ok,
                        headline: ok ? 'أحسنت!' : 'اختيار غير صحيح',
                        expectedAnswer: currentQuestion.expectedToken,
                      });
                    }}
                    className="p-3.5 text-base font-latin font-semibold text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-sky-500 rounded-xl transition-colors disabled:opacity-60"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                <input
                  ref={inputRef}
                  type="text"
                  dir="ltr"
                  value={textInput}
                  disabled={Boolean(feedback)}
                  onChange={(e) => setTextInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && textInput.trim() && !feedback) {
                      const ok = isGermanAnswerCorrect(textInput, currentQuestion.expectedToken).correct;
                      void submitGradedOutcome({
                        question: currentQuestion,
                        isCorrect: ok,
                        headline: ok ? 'أحسنت!' : 'إجابة غير مطابقة',
                        expectedAnswer: currentQuestion.expectedToken,
                      });
                    }
                  }}
                  placeholder="اكتب الكلمة المفقودة..."
                  className="w-full px-4 py-3 text-base font-latin bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600"
                />
                {renderGermanKeyboardBar()}
                {!feedback ? (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={!textInput.trim()}
                      onClick={() => {
                        const ok = isGermanAnswerCorrect(textInput, currentQuestion.expectedToken).correct;
                        void submitGradedOutcome({
                          question: currentQuestion,
                          isCorrect: ok,
                          headline: ok ? 'أحسنت!' : 'إجابة غير مطابقة',
                          expectedAnswer: currentQuestion.expectedToken,
                        });
                      }}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 disabled:opacity-50 rounded-lg"
                    >
                      <Check className="w-4 h-4" />
                      <span>تحقق</span>
                    </button>
                  </div>
                ) : null}
              </div>
            )}
          </div>
        );
      }

      case 'verb_conjugation': {
        const handleSubmit = () => {
          const ok = checkVerbConjugationAnswer(
            textInput,
            currentQuestion.expectedForm,
            currentQuestion.pronounKey
          );
          void submitGradedOutcome({
            question: currentQuestion,
            isCorrect: ok,
            headline: ok ? 'تصريف صحيح!' : 'تصريف غير صحيح',
            expectedAnswer: `${currentQuestion.pronounDisplay.split(' ')[0]} ${currentQuestion.expectedForm}`,
          });
        };
        return (
          <div className="space-y-4">
            <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-6 text-center space-y-2.5">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                صرّف الفعل التالي حسب الزمن والضمير المطلوبين
              </div>
              <div dir="ltr" className="text-2xl font-bold font-latin text-slate-900 dark:text-slate-100">
                {currentQuestion.infinitive}
              </div>
              <div className="text-sm text-slate-600 dark:text-slate-400">
                {currentQuestion.contextualMeaning}
              </div>
              <div className="flex items-center justify-center gap-3 pt-2 text-sm">
                <span className="font-semibold text-sky-800 dark:text-sky-300 font-latin" dir="ltr">
                  {currentQuestion.tense}
                </span>
                <span aria-hidden="true" className="text-slate-400">·</span>
                <span className="font-bold text-slate-900 dark:text-slate-100 font-latin" dir="ltr">
                  {currentQuestion.pronounDisplay}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <input
                ref={inputRef}
                type="text"
                dir="ltr"
                value={textInput}
                disabled={Boolean(feedback)}
                onChange={(e) => setTextInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && textInput.trim() && !feedback) handleSubmit();
                }}
                placeholder={`اكتب تصريف الفعل مع ${currentQuestion.pronounDisplay.split(' ')[0]}...`}
                className="w-full px-4 py-3 text-base font-latin bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
              {renderGermanKeyboardBar()}
            </div>

            {!feedback ? (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={checkingVerbChallenge}
                  onClick={() => void handleOpenAiVerbQuizNow(currentQuestion)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-violet-700 dark:text-violet-300 bg-violet-50 dark:bg-violet-950/40 border border-violet-200 dark:border-violet-800 hover:border-violet-500 rounded-lg disabled:opacity-50"
                >
                  {checkingVerbChallenge ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  <span>توليد تصريف مختلف (AI)</span>
                </button>
                <button
                  type="button"
                  disabled={!textInput.trim()}
                  onClick={handleSubmit}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 disabled:opacity-50 rounded-lg"
                >
                  <Check className="w-4 h-4" />
                  <span>تحقق</span>
                </button>
              </div>
            ) : null}
          </div>
        );
      }

      case 'picture': {
        return (
          <div className="space-y-4">
            <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-4 text-center space-y-3">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                اختر الكلمة الألمانية المناسبة لهذه الصورة
              </div>
              <div className="flex justify-center">
                <img
                  src={currentQuestion.imageUrl}
                  alt="صورة الاختبار"
                  className="max-h-56 w-auto rounded-lg border border-slate-200 dark:border-slate-700 object-contain bg-white dark:bg-slate-900"
                />
              </div>
            </div>

            {!feedback ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" dir="ltr">
                {currentQuestion.options.map((opt) => (
                  <button
                    key={opt.wordId}
                    type="button"
                    onClick={() =>
                      void submitGradedOutcome({
                        question: currentQuestion,
                        isCorrect: opt.wordId === currentQuestion.expectedWordId,
                        headline:
                          opt.wordId === currentQuestion.expectedWordId
                            ? 'إجابة صحيحة!'
                            : 'إجابة غير صحيحة',
                        expectedAnswer: `${fullGerman} (${meaning.arabicTranslation})`,
                      })
                    }
                    className="p-3.5 text-base font-latin font-bold text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-sky-500 rounded-xl transition-colors"
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        );
      }

      case 'letter_scramble': {
        const targetChars = Array.from(currentQuestion.targetWord);
        const nonSpaceCount = targetChars.filter((c) => c !== ' ').length;
        const tileById = new Map<string, LetterTile>(currentQuestion.tiles.map((t) => [t.id, t]));
        const placedSet = new Set(placedTileIds);

        let cursor = 0;
        const assembledString = targetChars
          .map((ch) => {
            if (ch === ' ') return ' ';
            const tId = placedTileIds[cursor];
            cursor += 1;
            return tId ? tileById.get(tId)?.char ?? '' : '';
          })
          .join('');

        const handleCheckScramble = () => {
          const check = isGermanAnswerCorrect(assembledString, currentQuestion.targetWord);
          void submitGradedOutcome({
            question: currentQuestion,
            isCorrect: check.correct,
            headline: check.correct ? 'ترتيب صحيح!' : 'ترتيب غير صحيح',
            expectedAnswer: fullGerman,
          });
        };

        return (
          <div className="space-y-5">
            <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-5 text-center space-y-2">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                رتّب الحروف لتكوين الكلمة الألمانية المقابلة
                {word.article ? ` (${word.article})` : ''}
              </div>
              <div className="text-xl font-bold text-slate-900 dark:text-slate-100">
                {meaning.arabicTranslation}
              </div>
            </div>

            {/* Assembled slots */}
            <div
              dir="ltr"
              className="min-h-14 p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 flex flex-wrap items-center justify-center gap-1.5"
            >
              {(() => {
                let slotIdx = 0;
                return targetChars.map((ch, rawIdx) => {
                  if (ch === ' ') {
                    return <span key={`sp_${rawIdx}`} className="w-3" aria-hidden="true" />;
                  }
                  const myPos = slotIdx;
                  slotIdx += 1;
                  const tileId = placedTileIds[myPos];
                  const tile = tileId ? tileById.get(tileId) : undefined;
                  return tile ? (
                    <button
                      key={`slot_${rawIdx}`}
                      type="button"
                      disabled={Boolean(feedback)}
                      onClick={() =>
                        setPlacedTileIds((prev) => prev.filter((_, idx) => idx !== myPos))
                      }
                      className="w-9 h-10 rounded-lg bg-sky-700 text-white font-latin font-bold text-base flex items-center justify-center hover:bg-sky-800 disabled:opacity-75"
                    >
                      {tile.char}
                    </button>
                  ) : (
                    <span
                      key={`slot_${rawIdx}`}
                      className="w-9 h-10 rounded-lg border-2 border-dashed border-slate-300 dark:border-slate-700"
                    />
                  );
                });
              })()}
            </div>

            {/* Available scrambled letter tiles */}
            <div dir="ltr" className="flex flex-wrap items-center justify-center gap-2">
              {currentQuestion.tiles.map((tile) => {
                const used = placedSet.has(tile.id);
                return (
                  <button
                    key={tile.id}
                    type="button"
                    disabled={used || Boolean(feedback)}
                    onClick={() => setPlacedTileIds((prev) => [...prev, tile.id])}
                    className={`w-10 h-11 rounded-lg border font-latin font-bold text-base transition-all ${
                      used
                        ? 'opacity-20 border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900'
                        : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 hover:border-sky-500 text-slate-900 dark:text-slate-100 shadow-xs'
                    }`}
                  >
                    {tile.char}
                  </button>
                );
              })}
            </div>

            {!feedback ? (
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={placedTileIds.length === 0}
                  onClick={() => setPlacedTileIds([])}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg disabled:opacity-40"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>إعادة الترتيب</span>
                </button>
                <button
                  type="button"
                  disabled={placedTileIds.length < nonSpaceCount}
                  onClick={handleCheckScramble}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 disabled:opacity-50 rounded-lg"
                >
                  <Check className="w-4 h-4" />
                  <span>تحقق</span>
                </button>
              </div>
            ) : null}
          </div>
        );
      }

      case 'sentence_writing': {
        return (
          <div className="space-y-4">
            <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-6 text-center space-y-3">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                كوّن جملة ألمانية صحيحة باستخدام الكلمة التالية ({word.partOfSpeech.replace('_', ' ')})
              </div>
              <div
                dir="ltr"
                className="text-2xl sm:text-3xl font-bold font-latin text-slate-900 dark:text-slate-100 flex flex-wrap items-center justify-center gap-2"
              >
                {word.article ? <ArticleBadge article={word.article} size="sm" /> : null}
                <span>{word.germanWord}</span>
              </div>
              <div className="flex items-center justify-center gap-3">
                <PronounceButton text={fullGerman} settings={settings} />
              </div>
              <div className="text-base font-bold text-sky-800 dark:text-sky-300">
                {meaning.arabicTranslation}
              </div>
            </div>

            <div className="space-y-2">
              <textarea
                ref={sentenceTextareaRef}
                rows={3}
                dir="ltr"
                value={textInput}
                disabled={Boolean(feedback) || evaluatingSentence}
                onChange={(e) => {
                  setTextInput(e.target.value);
                  if (sentenceEvalError) setSentenceEvalError(null);
                }}
                onKeyDown={(e) => {
                  if (
                    e.key === 'Enter' &&
                    !e.shiftKey &&
                    textInput.trim() &&
                    !feedback &&
                    !evaluatingSentence
                  ) {
                    e.preventDefault();
                    void handleEvaluateSentence();
                  }
                }}
                placeholder="اكتب جملة ألمانية تحتوي على الكلمة..."
                className="w-full px-4 py-3 text-base font-latin bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600 resize-none disabled:opacity-75"
              />
              {renderGermanKeyboardBar()}
            </div>

            {sentenceEvalError ? (
              <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-800 dark:text-rose-300">
                {sentenceEvalError}
              </div>
            ) : null}

            {!feedback ? (
              <div className="flex items-center justify-between gap-3">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  اضغط Enter للإرسال والتصحيح الفوري بالذكاء الاصطناعي
                </span>
                <button
                  type="button"
                  disabled={!textInput.trim() || evaluatingSentence}
                  onClick={() => void handleEvaluateSentence()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 disabled:opacity-50 rounded-lg shrink-0"
                >
                  {evaluatingSentence ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>جارٍ التصحيح...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>تصحيح وتقييم</span>
                    </>
                  )}
                </button>
              </div>
            ) : null}
          </div>
        );
      }

      case 'grammar_cases': {
        const blankParts = currentQuestion.sentenceWithBlank.split(/___+/);
        const chosenText =
          selectedGrammarOptionIdx !== null
            ? currentQuestion.options[selectedGrammarOptionIdx]
            : null;
        return (
          <div className="space-y-4">
            <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-3.5 text-center">
              <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                <span className="px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 text-indigo-800 dark:text-indigo-300 font-semibold">
                  مستوى {currentQuestion.level}
                </span>
                <span aria-hidden="true">·</span>
                <span>الكلمة المستهدفة:</span>
                <span dir="ltr" className="font-latin font-bold text-slate-900 dark:text-slate-100">
                  {fullGerman}
                </span>
                <span className="text-sky-800 dark:text-sky-300 font-medium">
                  ({meaning.arabicTranslation})
                </span>
              </div>

              <div className="text-xs font-medium text-slate-700 dark:text-slate-300">
                {currentQuestion.promptArabic}
              </div>

              <div
                dir="ltr"
                className="text-lg sm:text-xl font-latin font-semibold text-slate-900 dark:text-slate-100 leading-relaxed pt-1"
              >
                {blankParts.length > 1 ? (
                  <>
                    {blankParts.map((part, pIdx) => (
                      <span key={pIdx}>
                        {part}
                        {pIdx < blankParts.length - 1 ? (
                          <span
                            className={`inline-block min-w-16 px-2.5 py-0.5 mx-1 rounded border-b-2 font-bold ${
                              feedback
                                ? feedback.isCorrect
                                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-600 text-emerald-800 dark:text-emerald-300'
                                  : 'bg-rose-50 dark:bg-rose-950/40 border-rose-600 text-rose-800 dark:text-rose-300'
                                : 'bg-white dark:bg-slate-900 border-sky-600 text-sky-700 dark:text-sky-300'
                            }`}
                          >
                            {chosenText ?? '___'}
                          </span>
                        ) : null}
                      </span>
                    ))}
                  </>
                ) : (
                  currentQuestion.sentenceWithBlank
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" dir="ltr">
              {currentQuestion.options.map((opt, idx) => {
                const isSelected = selectedGrammarOptionIdx === idx;
                const isCorrectOpt = idx === currentQuestion.correctIndex;
                let btnTone =
                  'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-sky-500 text-slate-900 dark:text-slate-100';
                if (feedback) {
                  if (isCorrectOpt) {
                    btnTone =
                      'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-900 dark:text-emerald-200 ring-1 ring-emerald-500';
                  } else if (isSelected && !isCorrectOpt) {
                    btnTone =
                      'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-900 dark:text-rose-200';
                  } else {
                    btnTone =
                      'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 opacity-65';
                  }
                }
                return (
                  <button
                    key={`${opt}_${idx}`}
                    type="button"
                    disabled={Boolean(feedback)}
                    onClick={() => {
                      setSelectedGrammarOptionIdx(idx);
                      const isCorrect = idx === currentQuestion.correctIndex;
                      void submitGradedOutcome({
                        question: currentQuestion,
                        isCorrect,
                        headline: isCorrect
                          ? `إجابة صحيحة! — ${currentQuestion.caseArabicLabel}`
                          : `اختيار غير صحيح — ${currentQuestion.caseArabicLabel}`,
                        expectedAnswer: currentQuestion.options[currentQuestion.correctIndex] ?? opt,
                        extraNote: currentQuestion.explanationArabic,
                      });
                    }}
                    className={`p-3.5 text-base font-latin font-semibold text-center rounded-xl border transition-colors ${btnTone}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        );
      }
    }
  };

  const correctCount = resultsLog.filter((r) => r.correct).length;
  const accuracyPct =
    resultsLog.length > 0 ? Math.round((correctCount / resultsLog.length) * 100) : 0;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      dir="rtl"
    >
      <div className="w-full max-w-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 truncate">
              {phase === 'setup'
                ? `الاختبار والمراجعة — ${scopeTitle}`
                : phase === 'active'
                ? QUIZ_MODES_META.find((m) => m.id === selectedMode)?.title ?? 'جلسة المراجعة'
                : 'ملخص نتيجة الاختبار'}
            </h2>
            {phase === 'active' && selectedMode === 'integrated' && integratedUnits.length > 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                الكلمة {Math.min(integratedWordIdx + 1, integratedUnits.length)} من {integratedUnits.length}
                {integratedActiveSubMode
                  ? ` · ${QUIZ_MODES_META.find((m) => m.id === integratedActiveSubMode)?.title ?? ''}`
                  : integratedWordEvalSummary
                  ? ' · التقييم النهائي للكلمة'
                  : ''}
              </p>
            ) : phase === 'active' && questions.length > 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                السؤال {currentIdx + 1} من {questions.length}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={handleCloseModal}
            className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg"
            title="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-5 flex-1">
          {loadError ? (
            <div className="p-3.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-800 dark:text-rose-300">
              {loadError}
            </div>
          ) : null}

          {speechWarn ? (
            <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300">
              {speechWarn}
            </div>
          ) : null}

          {weakNotice ? (
            <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-800 dark:text-rose-200 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                <span className="font-medium leading-relaxed">{weakNotice}</span>
              </div>
              <button
                type="button"
                onClick={() => setWeakNotice(null)}
                aria-label="إخفاء التنبيه"
                className="p-1 text-rose-500 hover:text-rose-800 dark:hover:text-rose-200 rounded shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : null}

          {/* SETUP PHASE */}
          {phase === 'setup' ? (
            <div className="space-y-5">
              {enableDailyPlan && dailyPlanMeta ? (
                <div className="bg-sky-50/70 dark:bg-sky-950/25 border border-sky-200 dark:border-sky-800/70 rounded-xl p-3.5 text-xs space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-slate-900 dark:text-slate-100">
                      خطة التعلّم والمراجعة اليومية (وفق التقدم الفعلي)
                    </span>
                    <span className="font-mono-num text-slate-700 dark:text-slate-300">
                      الجديدة: {dailyPlanMeta.usedTodayGlobalCount} / {dailyPlanMeta.newWordsPerDay}
                      {dailyPlanMeta.remainingNewQuota > 0
                        ? ` (متبقٍ ${dailyPlanMeta.remainingNewQuota})`
                        : ' (مكتملة)'}
                      {' · '}
                      المراجعة: {dailyPlanMeta.usedReviewTodayCount} / {dailyPlanMeta.dailyReviewLimit}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-600 dark:text-slate-400 font-mono-num">
                    <span>
                      مراجعات في خطة اليوم:{' '}
                      <strong className="text-slate-900 dark:text-slate-100">
                        {dailyPlanMeta.scheduledInTodayPlanCount}
                      </strong>
                      {dailyPlanMeta.carriedOverReviewCount > 0 ? (
                        <span className="text-rose-600 dark:text-rose-400">
                          {' '}
                          (منها {dailyPlanMeta.carriedOverReviewCount} مرحّلة بأولوية)
                        </span>
                      ) : null}
                    </span>
                    <span>
                      جديدة متاحة هنا:{' '}
                      <strong className="text-slate-900 dark:text-slate-100">
                        {dailyPlanMeta.availableNewTodayCount}
                      </strong>
                    </span>
                  </div>
                  {dailyPlanMeta.deferredBacklogReviewCount > 0 ? (
                    <p className="text-[11px] text-slate-600 dark:text-slate-400">
                      تُرحَّل {dailyPlanMeta.deferredBacklogReviewCount} مراجعة إضافية للأيام القادمة دون تراكم الحصص أو تغيير مستوى الإتقان (وللمراجعة الإضافية فورًا اختر «المراجعات المستحقة فقط»).
                    </p>
                  ) : null}
                </div>
              ) : null}

              {/* Scope & Style Controls */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-slate-50 dark:bg-slate-950 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    نطاق الكلمات
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: 'daily' as const, label: 'خطة اليوم الذكية', show: enableDailyPlan },
                        {
                          id: 'due' as const,
                          label: enableDailyPlan ? 'المراجعات المستحقة فقط' : 'المستحقة للمراجعة',
                          show: true,
                        },
                        {
                          id: 'new' as const,
                          label: 'الكلمات الجديدة فقط',
                          show: enableDailyPlan,
                        },
                        {
                          id: 'all' as const,
                          label: enableDailyPlan ? 'كل المتاح (ضمن الحد اليومي)' : 'كل الكلمات',
                          show: true,
                        },
                        { id: 'weak' as const, label: 'الكلمات الضعيفة فقط', show: true },
                        { id: 'favorite' as const, label: 'المفضلة فقط', show: true },
                        { id: 'selected' as const, label: 'الكلمات المحددة', show: hasSelectedWords },
                      ]
                    )
                      .filter((s) => s.show)
                      .map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setScope(opt.id);
                            void refreshScopeItems(opt.id);
                          }}
                          className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                            scope === opt.id
                              ? 'bg-sky-700 text-white border-sky-700'
                              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-sky-400'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    أسلوب الإجابة (للأنماط المرنة)
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: 'both' as const, label: 'متنوع (كتابة واختيار)' },
                        { id: 'choice' as const, label: 'اختيار من متعدد' },
                        { id: 'type' as const, label: 'كتابة مباشرة' },
                      ]
                    ).map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setStylePref(st.id)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                          stylePref === st.id
                            ? 'bg-slate-800 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-800 dark:border-slate-100'
                            : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* In-session AI Verb Conjugation Toggle */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 bg-violet-50/70 dark:bg-violet-950/25 border border-violet-200/80 dark:border-violet-800/60 px-3.5 py-2.5 rounded-xl">
                <div className="flex items-start gap-2 min-w-0 flex-1">
                  <Sparkles className="w-4 h-4 text-violet-600 dark:text-violet-400 shrink-0 mt-0.5" />
                  <div className="space-y-0.5 min-w-0">
                    <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      جدول تصريف أفعال الجمل السريع (AI)
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                      إذا احتوت جملة الكلمة على فعل، يظهر لك جدول تصريف سريع للضمائر الستة أو الصيغ الثلاث الأساسية (بزمن متغير كل مرة) داخل نفس الجلسة.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={toggleIncludeAiVerbQuiz}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors shrink-0 whitespace-nowrap ${
                    includeAiVerbQuiz
                      ? 'bg-violet-600 text-white border-violet-600'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  {includeAiVerbQuiz ? 'مفعّل ✓' : 'متوقف'}
                </button>
              </div>

              {loadingItems || generatingGrammarPractice ? (
                <div className="py-12 flex flex-col items-center gap-3 text-slate-500 dark:text-slate-400 text-center">
                  <Loader2 className="w-6 h-6 animate-spin text-sky-700" />
                  <span className="text-sm font-medium">
                    {generatingGrammarPractice
                      ? `جارٍ توليد جمل وتمارين حالات الإعراب بالذكاء الاصطناعي لمستوى ${settings.proficiencyLevel || 'A1'}...`
                      : 'جارٍ تجهيز الكلمات المتاحة للاختبار...'}
                  </span>
                </div>
              ) : units.length === 0 ? (
                <div className="p-8 text-center rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                    {scope === 'daily' && enableDailyPlan && dailyPlanMeta && dailyPlanMeta.totalTargetMeanings > 0
                      ? 'أنجزت خطة اليوم لهذا القسم!'
                      : 'لا توجد كلمات في هذا النطاق حاليًا.'}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {scope === 'daily' && enableDailyPlan && dailyPlanMeta && dailyPlanMeta.totalTargetMeanings > 0
                      ? dailyPlanMeta.deferredBacklogReviewCount > 0 && dailyPlanMeta.remainingReviewQuota === 0
                        ? `أتممت حصة المراجعة اليومية${targetScope ? ` في هذا ال${targetScope.targetType}` : ''} (${dailyPlanMeta.usedReviewTodayCount} / ${dailyPlanMeta.dailyReviewLimit})، وتتبقى ${dailyPlanMeta.deferredBacklogReviewCount} مراجعة مرحّلة للأيام القادمة دون تراكم، أو يمكنك اختيار «المراجعات المستحقة فقط» للمتابعة.`
                        : dailyPlanMeta.remainingNewQuota === 0
                        ? `تم استيفاء الحد اليومي للكلمات الجديدة${targetScope ? ` في هذا ال${targetScope.targetType}` : ''} (${dailyPlanMeta.usedTodayGlobalCount} / ${dailyPlanMeta.newWordsPerDay}) ولا توجد مراجعات مجدولة متبقية في حصة اليوم. تتواصل البقية غدًا وفق تقدمك الفعلي.`
                        : 'لا توجد مراجعات مجدولة أو كلمات جديدة متبقية في هذا القسم حاليًا.'
                      : scope === 'due'
                      ? 'لا توجد كلمات مستحقة للمراجعة الآن.'
                      : scope === 'new'
                      ? 'لا توجد كلمات جديدة متاحة للاختبار اليوم.'
                      : scope === 'weak'
                      ? 'لا توجد كلمات ضعيفة في هذا النطاق حاليًا.'
                      : scope === 'favorite'
                      ? 'لا توجد كلمات في المفضلة بعد. اضغط على علامة النجمة بجانب أي كلمة لإضافتها.'
                      : 'أضف بعض الكلمات أولًا ثم ابدأ الاختبار.'}
                  </p>
                </div>
              ) : (
                <>
                {(() => {
                  const todayKey = getLocalDayKey();
                  const poolWordCount = new Set(units.map((u) => u.word.id)).size;
                  let fullyCompletedTodayCount = 0;
                  let inProgressTodayCount = 0;
                  let needsRetryWordsCount = 0;
                  for (const u of units) {
                    const reqModes = getRequiredMasteryModesForMeaning({
                      word: u.word,
                      meaning: u.meaning,
                      hasConjugations: u.conjugations.length > 0,
                      poolWordCount,
                    });
                    const dailyProg = getDailyCycleProgress(u.learningState, reqModes, todayKey);
                    const cycle = getActiveDailyCycle(u.learningState, todayKey);
                    const hasFailure = cycle
                      ? Object.values(cycle.modeResults).some((r) => r && !r.passed)
                      : false;
                    if (hasFailure) needsRetryWordsCount += 1;
                    if (dailyProg.allCompletedToday) {
                      fullyCompletedTodayCount += 1;
                    } else if (dailyProg.completedCount > 0 || hasFailure) {
                      inProgressTodayCount += 1;
                    }
                  }
                  const dailyPct =
                    units.length > 0
                      ? Math.round((fullyCompletedTodayCount / units.length) * 100)
                      : 0;
                  const allDoneToday = units.length > 0 && fullyCompletedTodayCount === units.length;
                  const remainingWordsCount = Math.max(0, units.length - fullyCompletedTodayCount);
                  const integratedMeta = QUIZ_MODES_META.find((m) => m.id === 'integrated');
                  const integratedDisabled =
                    units.length === 0 || generatingGrammarPractice || Boolean(skippingModeId);

                  return (
                    <div className="space-y-3">
                      <div
                        className={`rounded-xl border px-3.5 py-3 space-y-2 ${
                          allDoneToday
                            ? 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-200 dark:border-emerald-800'
                            : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span
                            className={`font-bold ${
                              allDoneToday
                                ? 'text-emerald-800 dark:text-emerald-300'
                                : 'text-slate-900 dark:text-slate-100'
                            }`}
                          >
                            {allDoneToday
                              ? 'أحسنت! اكتملت مراجعة اليوم في جميع الاختبارات المطلوبة ✓'
                              : `إنجاز الاختبارات اليومية: ${fullyCompletedTodayCount} / ${units.length} كلمة مكتملة بالكامل`}
                          </span>
                          <span className="font-mono-num text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                            {dailyPct}%
                            {inProgressTodayCount > 0 ? ` · (${inProgressTodayCount} قيد الإكمال)` : ''}
                            {needsRetryWordsCount > 0 ? (
                              <span className="text-rose-600 dark:text-rose-400">
                                {' '}
                                · {needsRetryWordsCount} تحتاج إعادة
                              </span>
                            ) : null}
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-200/80 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all duration-300 ${
                              allDoneToday
                                ? 'bg-emerald-600 dark:bg-emerald-500'
                                : 'bg-sky-700 dark:bg-sky-500'
                            }`}
                            style={{ width: `${dailyPct}%` }}
                          />
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                          لا تُحدَّث جدولة FSRS أو مدة ثبات الكلمة إلا بعد اجتياز أو تخطي جميع الاختبارات المناسبة لها اليوم، وتُحسب النتيجة النهائية مرة واحدة بأداء الكلمة الكلي.
                        </p>
                        {scope === 'selected' && items.length < 2 ? (
                          <p className="text-[11px] text-amber-700 dark:text-amber-400">
                            ملاحظة: بعض الأنماط كالمطابقة وصح/خطأ والصور تتطلب كلمتين على الأقل.
                          </p>
                        ) : null}
                      </div>

                      {integratedMeta ? (
                        <div
                          className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                            allDoneToday
                              ? 'bg-emerald-50/60 dark:bg-emerald-950/25 border-emerald-300 dark:border-emerald-800'
                              : 'bg-sky-50/75 dark:bg-sky-950/30 border-sky-300 dark:border-sky-800'
                          }`}
                        >
                          <div className="space-y-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <ClipboardCheck
                                className={`w-5 h-5 shrink-0 ${
                                  allDoneToday
                                    ? 'text-emerald-700 dark:text-emerald-400'
                                    : 'text-sky-700 dark:text-sky-400'
                                }`}
                              />
                              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                                {integratedMeta.title}
                              </h3>
                              <span
                                className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                                  allDoneToday
                                    ? 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-300'
                                    : 'bg-sky-100 dark:bg-sky-900/50 text-sky-800 dark:text-sky-300'
                                }`}
                              >
                                {allDoneToday ? 'مكتملة اليوم بالكامل ✓' : 'موصى به'}
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                              تمر كل كلمة تلقائيًا بجميع الاختبارات المناسبة لها ضمن جلسة واحدة، مع إعادة أي اختبار تفشل فيه قبل اعتماد التقييم النهائي (FSRS).
                            </p>
                            <div className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                              {allDoneToday
                                ? `جميع الكلمات (${units.length}) أنهت دورتها اليوم`
                                : `متبقٍ ${remainingWordsCount} ${remainingWordsCount === 1 ? 'كلمة' : 'كلمات'} لإكمال دورتها اليوم`}
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={integratedDisabled}
                            onClick={() => void startSessionWithMode('integrated')}
                            className={`px-4 py-2.5 text-xs font-bold rounded-lg transition-colors shrink-0 whitespace-nowrap disabled:opacity-50 ${
                              allDoneToday
                                ? 'bg-white dark:bg-slate-900 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 hover:border-emerald-500'
                                : 'bg-sky-700 hover:bg-sky-800 text-white'
                            }`}
                          >
                            {allDoneToday
                              ? `إعادة الدورة (${units.length})`
                              : inProgressTodayCount > 0
                              ? `إكمال الدورة المتبقية (${remainingWordsCount})`
                              : `بدء الاختبار المتكامل (${remainingWordsCount})`}
                          </button>
                        </div>
                      ) : null}
                    </div>
                  );
                })()}

                {skipBanner ? (
                  <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-300 flex items-center justify-between gap-2">
                    <span className="font-medium">{skipBanner}</span>
                    <button
                      type="button"
                      onClick={() => setSkipBanner(null)}
                      className="underline shrink-0"
                    >
                      إخفاء
                    </button>
                  </div>
                ) : null}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {QUIZ_MODES_META.filter((m) => m.id !== 'integrated').map((modeMeta) => {
                    const Icon = MODE_ICONS[modeMeta.id];
                    const eligibility = getModeEligibility(modeMeta.id, units);
                    const disabled =
                      eligibility.eligibleCount === 0 ||
                      generatingGrammarPractice ||
                      Boolean(skippingModeId);
                    const todayKey = getLocalDayKey();
                    let completedTodayCount = 0;
                    let skippedTodayCount = 0;
                    let remainingTodayCount = 0;
                    let retryTodayCount = 0;
                    const isConcreteMode =
                      modeMeta.id !== 'mixed' && modeMeta.id !== 'integrated';

                    if (isConcreteMode && eligibility.eligibleCount > 0) {
                      const concreteMode = modeMeta.id as MasterableQuizModeId;
                      const eligibleUnits = units.filter((u) =>
                        isUnitEligibleForMode(u, concreteMode)
                      );
                      for (const u of eligibleUnits) {
                        const status = getModeDailyStatus(u.learningState, concreteMode, null, todayKey);
                        if (status === 'passed' || status === 'skipped') {
                          completedTodayCount += 1;
                          if (status === 'skipped') skippedTodayCount += 1;
                        } else {
                          remainingTodayCount += 1;
                          if (status === 'needs_retry') retryTodayCount += 1;
                        }
                      }
                    }

                    const isModeDoneToday =
                      isConcreteMode &&
                      eligibility.eligibleCount > 0 &&
                      remainingTodayCount === 0;
                    const isSkippingThis = skippingModeId === modeMeta.id;

                    return (
                      <div
                        key={modeMeta.id}
                        className={`p-4 rounded-xl border text-right flex flex-col justify-between gap-2.5 transition-all ${
                          eligibility.eligibleCount === 0
                            ? 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 opacity-55'
                            : isModeDoneToday
                            ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/80 hover:border-emerald-500'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-sky-600 hover:shadow-xs'
                        }`}
                      >
                        <button
                          type="button"
                          disabled={disabled}
                          onClick={() => void startSessionWithMode(modeMeta.id)}
                          className="text-right space-y-1.5 flex-1 disabled:cursor-not-allowed"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="inline-flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
                              <Icon className="w-4 h-4 text-sky-700 dark:text-sky-400 shrink-0" />
                              <span>{modeMeta.title}</span>
                            </div>
                            {isModeDoneToday ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                            ) : retryTodayCount > 0 ? (
                              <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                            ) : null}
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                            {modeMeta.description}
                          </p>
                        </button>

                        <div className="text-[11px] font-medium pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-slate-500 dark:text-slate-400">
                              {eligibility.eligibleCount === 0
                                ? eligibility.reasonIfEmpty
                                : `${eligibility.eligibleCount} عنصر متاح`}
                            </span>
                            {eligibility.eligibleCount > 0 && isConcreteMode ? (
                              <span
                                className={
                                  isModeDoneToday
                                    ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                                    : retryTodayCount > 0
                                    ? 'text-rose-700 dark:text-rose-400 font-semibold'
                                    : 'text-amber-700 dark:text-amber-400'
                                }
                              >
                                {isModeDoneToday
                                  ? skippedTodayCount > 0
                                    ? `مكتمل ✓ (تخطي ${skippedTodayCount})`
                                    : 'مكتمل اليوم ✓'
                                  : retryTodayCount > 0
                                  ? `متبقٍ ${remainingTodayCount} (إعادة ${retryTodayCount})`
                                  : `متبقٍ اليوم ${remainingTodayCount}`}
                              </span>
                            ) : null}
                          </div>

                          {isConcreteMode &&
                          eligibility.eligibleCount > 0 &&
                          remainingTodayCount > 0 ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={disabled}
                                onClick={() => void startSessionWithMode(modeMeta.id)}
                                className="flex-1 px-2 py-1 text-[11px] font-semibold text-white bg-sky-700 hover:bg-sky-800 disabled:opacity-50 rounded-md transition-colors"
                              >
                                {completedTodayCount > 0
                                  ? `إكمال المتبقي (${remainingTodayCount})`
                                  : `بدء الاختبار`}
                              </button>
                              <button
                                type="button"
                                disabled={disabled}
                                onClick={() =>
                                  void handleSkipModeAsSaved(modeMeta.id as MasterableQuizModeId)
                                }
                                title="تخطي هذا الاختبار وحساب كلماته محفوظة لليوم"
                                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 hover:border-emerald-500 disabled:opacity-50 rounded-md whitespace-nowrap transition-colors"
                              >
                                {isSkippingThis ? (
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                ) : (
                                  <SkipForward className="w-3 h-3" />
                                )}
                                <span>تخطي (محفوظة)</span>
                              </button>
                            </div>
                          ) : isModeDoneToday ? (
                            <button
                              type="button"
                              disabled={disabled}
                              onClick={() => void startSessionWithMode(modeMeta.id)}
                              className="w-full px-2 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 hover:border-emerald-500 rounded-md transition-colors"
                            >
                              إعادة التدريب ({eligibility.eligibleCount})
                            </button>
                          ) : null}
                        </div>
                      </div>
                    );
                  })}
                </div>
                </>
              )}
            </div>
          ) : null}

          {/* ACTIVE PHASE */}
          {phase === 'active' && waitingRetry && pendingRetries.length > 0 ? (
            <div className="space-y-4">
              <div className="bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-800 rounded-xl p-5 text-center space-y-2">
                <Clock className="w-8 h-8 mx-auto text-amber-700 dark:text-amber-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  كلمات مجدولة للإعادة في نفس الجلسة
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 max-w-lg mx-auto leading-relaxed">
                  اخترت «إعادة» لهذه الكلمات، وستظهر تلقائيًا فور انتهاء مهلة الـ {AGAIN_RETRY_MINUTES} دقائق، أو يمكنك اختبارها فورًا الآن دون انتظار.
                </p>
              </div>

              <div className="border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800">
                {[...pendingRetries]
                  .sort((a, b) => a.dueAtMs - b.dueAtMs)
                  .map((retry) => {
                    const remainingMs = Math.max(0, retry.dueAtMs - nowMs);
                    return (
                      <div
                        key={retry.id}
                        className="p-3.5 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div dir="ltr" className="text-sm font-bold font-latin text-slate-900 dark:text-slate-100">
                            {retry.wordLabel}
                          </div>
                          <div className="text-xs text-slate-600 dark:text-slate-400">
                            {retry.arabicLabel}
                          </div>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="text-xs font-mono-num font-semibold text-amber-700 dark:text-amber-400">
                            {remainingMs <= 0 ? 'جاهزة الآن' : `تُعاد بعد ${formatCountdownMmSs(remainingMs)}`}
                          </span>
                          <button
                            type="button"
                            onClick={() => launchRetryItemNow(retry)}
                            className="px-3.5 py-1.5 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg transition-colors whitespace-nowrap"
                          >
                            اختبر الآن
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          ) : phase === 'active' && selectedMode === 'integrated' && integratedUnits[integratedWordIdx] ? (
            (() => {
              const activeUnit = integratedUnits[integratedWordIdx];
              const todayKey = getLocalDayKey();
              const poolCount = new Set(integratedPoolUnits.map((u) => u.word.id)).size;
              const reqModes = getRequiredMasteryModesForMeaning({
                word: activeUnit.word,
                meaning: activeUnit.meaning,
                hasConjugations: activeUnit.conjugations.length > 0,
                poolWordCount: poolCount,
              });
              const activeLs =
                latestStateByMeaningRef.current.get(activeUnit.meaning.id) ??
                activeUnit.learningState ??
                null;
              const wordDailyProg = getDailyCycleProgress(activeLs, reqModes, todayKey);
              const activeSubStatus: IntegratedModeStatus | null = integratedActiveSubMode
                ? getModeDailyStatus(activeLs, integratedActiveSubMode, integratedActiveSubMode, todayKey)
                : null;
              const isRetryingActiveSub = activeSubStatus === 'needs_retry';

              const chipToneForStatus = (st: IntegratedModeStatus) => {
                switch (st) {
                  case 'passed':
                    return 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300';
                  case 'skipped':
                    return 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-300';
                  case 'needs_retry':
                    return 'bg-rose-50 dark:bg-rose-950/45 border-rose-300 dark:border-rose-700 text-rose-800 dark:text-rose-300';
                  case 'in_progress':
                    return 'bg-sky-50 dark:bg-sky-950/50 border-sky-500 text-sky-900 dark:text-sky-200 ring-1 ring-sky-500';
                  default:
                    return 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400';
                }
              };

              const iconForStatus = (st: IntegratedModeStatus) => {
                switch (st) {
                  case 'passed':
                    return <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />;
                  case 'skipped':
                    return <SkipForward className="w-3.5 h-3.5 shrink-0" />;
                  case 'needs_retry':
                    return <AlertCircle className="w-3.5 h-3.5 shrink-0" />;
                  case 'in_progress':
                    return <Clock className="w-3.5 h-3.5 shrink-0" />;
                  default:
                    return <span className="w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-600 shrink-0" />;
                }
              };

              const wordFullGerman = `${activeUnit.word.article ? `${activeUnit.word.article} ` : ''}${activeUnit.word.germanWord}`;

              return (
                <div className="space-y-4">
                  {/* Integrated Word Cycle Tracker Strip */}
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex flex-wrap items-center gap-2 min-w-0">
                        <span className="font-bold text-slate-900 dark:text-slate-100 font-mono-num">
                          الكلمة {integratedWordIdx + 1} من {integratedUnits.length}
                        </span>
                        <span aria-hidden="true" className="text-slate-400">·</span>
                        <span className="text-slate-600 dark:text-slate-400 font-mono-num">
                          مكتمل للكلمة: {wordDailyProg.completedCount} / {wordDailyProg.totalRequired}
                        </span>
                      </div>
                      <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                        الحالة الحالية: {activeLs?.status ?? 'غير متعلمة'}
                      </span>
                    </div>

                    <div className="w-full h-1.5 bg-slate-200/80 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-sky-700 dark:bg-sky-500 transition-all duration-300"
                        style={{ width: `${wordDailyProg.progressPct}%` }}
                      />
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {reqModes.map((mId) => {
                        const st = getModeDailyStatus(
                          activeLs,
                          mId,
                          integratedActiveSubMode,
                          todayKey
                        );
                        const meta = QUIZ_MODES_META.find((m) => m.id === mId);
                        return (
                          <div
                            key={mId}
                            title={`${meta?.title ?? mId} — ${getModeDailyStatusLabel(st)}`}
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded-md border text-[11px] font-medium ${chipToneForStatus(st)}`}
                          >
                            {iconForStatus(st)}
                            <span>{meta?.title ?? mId}</span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-500 dark:text-slate-400 pt-0.5">
                      <span className="inline-flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-600" />
                        لم يبدأ
                      </span>
                      <span className="inline-flex items-center gap-1 text-sky-700 dark:text-sky-400">
                        <Clock className="w-3 h-3" />
                        قيد التنفيذ
                      </span>
                      <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="w-3 h-3" />
                        مكتمل بنجاح
                      </span>
                      <span className="inline-flex items-center gap-1 text-rose-700 dark:text-rose-400">
                        <AlertCircle className="w-3 h-3" />
                        يحتاج إلى إعادة
                      </span>
                      <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400">
                        <SkipForward className="w-3 h-3" />
                        تم تخطيه بموافقة المستخدم
                      </span>
                    </div>
                  </div>

                  {/* Word Final Evaluation Summary Table */}
                  {integratedWordEvalSummary ? (
                    <div className="rounded-xl border border-emerald-300 dark:border-emerald-800 bg-white dark:bg-slate-900 overflow-hidden">
                      <div className="p-4 bg-emerald-50/70 dark:bg-emerald-950/35 border-b border-emerald-200 dark:border-emerald-800 flex flex-wrap items-center justify-between gap-3">
                        <div className="space-y-0.5">
                          <div className="inline-flex items-center gap-2 text-emerald-800 dark:text-emerald-300 text-xs font-bold">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>اكتملت دورة الكلمة وتم اعتماد تقييم FSRS النهائي</span>
                          </div>
                          <div className="flex flex-wrap items-baseline gap-2">
                            <span dir="ltr" className="text-lg font-bold font-latin text-slate-900 dark:text-slate-100">
                              {wordFullGerman}
                            </span>
                            <span className="text-sm text-sky-800 dark:text-sky-300 font-medium">
                              {integratedWordEvalSummary.unit.meaning.arabicTranslation}
                            </span>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-slate-800 dark:text-slate-100">
                            التقييم المجمّع: {getRatingLabelArabic(integratedWordEvalSummary.aggregateRating)}
                          </span>
                          <span className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-semibold text-sky-800 dark:text-sky-300">
                            المراجعة القادمة: {integratedWordEvalSummary.nextIntervalLabel}
                          </span>
                          <span className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-semibold text-slate-700 dark:text-slate-200">
                            قوة الكلمة: {integratedWordEvalSummary.newStatus}
                          </span>
                        </div>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-xs text-right">
                          <thead className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                            <tr>
                              <th className="py-2 px-3 font-semibold">الاختبار</th>
                              <th className="py-2 px-3 font-semibold">الحالة</th>
                              <th className="py-2 px-3 font-semibold">النتيجة</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {integratedWordEvalSummary.requiredModes.map((mId) => {
                              const entry = integratedWordEvalSummary.modeResults[mId];
                              const meta = QUIZ_MODES_META.find((m) => m.id === mId);
                              const st: IntegratedModeStatus = entry
                                ? entry.skipped
                                  ? 'skipped'
                                  : entry.passed && entry.rating >= 2
                                  ? 'passed'
                                  : 'needs_retry'
                                : 'not_started';
                              return (
                                <tr key={mId}>
                                  <td className="py-2 px-3 font-medium text-slate-900 dark:text-slate-100">
                                    {meta?.title ?? mId}
                                  </td>
                                  <td className="py-2 px-3">
                                    <span
                                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[11px] font-medium ${chipToneForStatus(st)}`}
                                    >
                                      {iconForStatus(st)}
                                      <span>{getModeDailyStatusLabel(st)}</span>
                                    </span>
                                  </td>
                                  <td className="py-2 px-3 text-slate-700 dark:text-slate-300 font-medium">
                                    {entry ? (
                                      <span>
                                        {entry.skipped
                                          ? 'جيد (3) — وزن 0.75'
                                          : getRatingLabelArabic(entry.rating)}
                                        {entry.hadFailure ? (
                                          <span className="text-rose-600 dark:text-rose-400 mr-1.5">
                                            (سبقتها إعادة)
                                          </span>
                                        ) : null}
                                      </span>
                                    ) : (
                                      '—'
                                    )}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>

                      <div className="p-3.5 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          الاختبارات المتخطاة تُحتسب بوزن 0.75، وتُقيَّد النتيجة النهائية إذا تضمنت الدورة إعادة سابقة.
                        </span>
                        <div className="flex flex-wrap items-center gap-2">
                          {integratedWordEvalSummary.newStatus !== 'ضعيفة' ? (
                            <button
                              type="button"
                              disabled={savingReview || skippingCurrentQuestion || skippingAllForWord || markingWeak}
                              onClick={() => void handleMarkCurrentWordAsWeak(integratedWordEvalSummary.unit)}
                              title="وسم الكلمة كضعيفة وتذكيرك بها لإعادة اختبارها حتى تتغير حالتها"
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 hover:border-rose-500 disabled:opacity-50 rounded-lg transition-colors"
                            >
                              {markingWeak ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <AlertCircle className="w-3.5 h-3.5" />
                              )}
                              <span>كلمة ضعيفة</span>
                            </button>
                          ) : null}
                          <button
                            type="button"
                            disabled={markingWeak}
                            onClick={() => void handleAdvanceToNextIntegratedWord()}
                            className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-bold text-white bg-sky-700 hover:bg-sky-800 disabled:opacity-50 rounded-lg transition-colors"
                          >
                            <span>
                              {integratedWordIdx + 1 < integratedUnits.length
                                ? `الكلمة التالية (${integratedWordIdx + 2} من ${integratedUnits.length})`
                                : 'عرض ملخص الجلسة'}
                            </span>
                            <ArrowLeft className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : integratedGrammarLoading ? (
                    <div className="py-12 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col items-center gap-3 text-slate-500 dark:text-slate-400 text-center">
                      <Loader2 className="w-6 h-6 animate-spin text-sky-700" />
                      <span className="text-sm font-medium">
                        جارٍ تجهيز سؤال القواعد وحالات الإعراب لهذه الكلمة بالذكاء الاصطناعي...
                      </span>
                    </div>
                  ) : integratedGrammarError ? (
                    <div className="p-5 rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/35 space-y-3 text-center">
                      <AlertCircle className="w-7 h-7 mx-auto text-rose-600 dark:text-rose-400" />
                      <p className="text-xs font-medium text-rose-800 dark:text-rose-300">
                        {integratedGrammarError}
                      </p>
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            void launchIntegratedWordStep({
                              unit: activeUnit,
                              poolUnits: integratedPoolUnits,
                              forceMode: 'grammar_cases',
                            })
                          }
                          className="px-4 py-2 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg"
                        >
                          إعادة المحاولة
                        </button>
                        <button
                          type="button"
                          disabled={skippingCurrentQuestion || skippingAllForWord || savingReview || markingWeak}
                          onClick={() => void handleSkipIntegratedSubMode('grammar_cases')}
                          className="inline-flex items-center gap-1 px-4 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-lg disabled:opacity-50"
                        >
                          <SkipForward className="w-3.5 h-3.5" />
                          <span>تخطي وحسابها محفوظة</span>
                        </button>
                        <button
                          type="button"
                          disabled={skippingCurrentQuestion || skippingAllForWord || savingReview || markingWeak}
                          onClick={() => void handleSkipAllForCurrentWord('grammar_cases')}
                          title="تخطي جميع اختبارات هذه الكلمة لليوم واعتبارها محفوظة"
                          className="inline-flex items-center gap-1 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg disabled:opacity-50"
                        >
                          {skippingAllForWord ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          )}
                          <span>تخطي الكل</span>
                        </button>
                        <button
                          type="button"
                          disabled={
                            skippingCurrentQuestion ||
                            skippingAllForWord ||
                            savingReview ||
                            markingWeak ||
                            Boolean(getActiveDailyCycle(activeLs, todayKey)?.markedWeakByUser)
                          }
                          onClick={() => void handleMarkCurrentWordAsWeak()}
                          title="وسم الكلمة كضعيفة مع البقاء عليها لإكمال اختباراتها؛ ستبقى ضعيفة ويذكّرك بها التطبيق غدًا"
                          className={`inline-flex items-center gap-1 px-4 py-2 text-xs font-semibold rounded-lg disabled:opacity-75 ${
                            getActiveDailyCycle(activeLs, todayKey)?.markedWeakByUser
                              ? 'text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-700'
                              : 'text-white bg-rose-600 hover:bg-rose-700'
                          }`}
                        >
                          {markingWeak ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <AlertCircle className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {getActiveDailyCycle(activeLs, todayKey)?.markedWeakByUser
                              ? 'موسومة كضعيفة ✓'
                              : 'كلمة ضعيفة'}
                          </span>
                        </button>
                      </div>
                    </div>
                  ) : currentQuestion ? (
                    <>
                      {isRetryingActiveSub ? (
                        <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-800 dark:text-rose-300 flex items-start gap-2">
                          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                          <span>
                            هذا الاختبار يحتاج إلى إعادة؛ لن تكتمل مراجعة الكلمة ولن تتقدم جدولة FSRS حتى تجتازه بنجاح.
                          </span>
                        </div>
                      ) : null}
                      {renderQuestionBody()}
                      {feedback ? (
                        <div
                          className={`p-4 rounded-xl border space-y-3.5 ${
                            feedback.isCorrect
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                              : 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="font-bold text-sm">{feedback.headline}</div>
                            {savingReview ? <Loader2 className="w-4 h-4 animate-spin shrink-0" /> : null}
                          </div>

                          {currentQuestion.kind === 'sentence_writing' && sentenceEvalResult ? (
                            <div className="space-y-2">
                              <div className="p-3 rounded-lg bg-white/75 dark:bg-slate-900/70 border border-black/10 dark:border-white/10 space-y-1.5">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-semibold opacity-80">
                                    {feedback.isCorrect ? 'الجملة الصحيحة:' : 'التصحيح المقترح:'}
                                  </span>
                                  <PronounceButton
                                    text={sentenceEvalResult.correctedSentence}
                                    settings={settings}
                                    label="نطق الجملة"
                                  />
                                </div>
                                <p dir="ltr" className="text-sm sm:text-base font-latin font-bold">
                                  {sentenceEvalResult.correctedSentence}
                                </p>
                                {sentenceEvalResult.arabicTranslation ? (
                                  <p className="text-xs opacity-90">{sentenceEvalResult.arabicTranslation}</p>
                                ) : null}
                              </div>
                              {feedback.extraNote ? (
                                <div className="text-xs leading-relaxed font-medium">
                                  {feedback.extraNote}
                                </div>
                              ) : null}
                            </div>
                          ) : currentQuestion.kind === 'grammar_cases' ? (
                            <div className="space-y-2.5">
                              <div className="flex flex-wrap items-center gap-2 text-xs">
                                <span className="px-2 py-0.5 rounded bg-white/80 dark:bg-slate-900/80 border border-black/10 dark:border-white/10 font-bold">
                                  {currentQuestion.caseArabicLabel}
                                </span>
                                <span className="opacity-85 font-medium">
                                  {currentQuestion.grammarTopicArabic}
                                </span>
                              </div>
                              <div className="p-3 rounded-lg bg-white/75 dark:bg-slate-900/70 border border-black/10 dark:border-white/10 space-y-1.5">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-semibold opacity-80">الجملة الصحيحة:</span>
                                  <PronounceButton
                                    text={currentQuestion.fullCorrectSentence}
                                    settings={settings}
                                    label="نطق الجملة"
                                  />
                                </div>
                                <p dir="ltr" className="text-sm sm:text-base font-latin font-bold">
                                  {currentQuestion.fullCorrectSentence}
                                </p>
                                {currentQuestion.arabicSentenceTranslation ? (
                                  <p className="text-xs opacity-90">
                                    {currentQuestion.arabicSentenceTranslation}
                                  </p>
                                ) : null}
                              </div>
                              <div className="text-xs leading-relaxed font-medium">
                                {currentQuestion.explanationArabic}
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-1.5">
                              <div className="text-xs opacity-80">الإجابة الصحيحة:</div>
                              <div className="text-sm sm:text-base font-bold font-latin">
                                {feedback.expectedAnswer}
                              </div>
                              {feedback.extraNote ? (
                                <div className="text-xs leading-relaxed opacity-90">{feedback.extraNote}</div>
                              ) : null}
                            </div>
                          )}

                          {feedback.awaitingRating && currentQuestion.kind === 'matching' ? (
                            <div className="pt-2 border-t border-black/10 dark:border-white/10 space-y-2.5">
                              <div className="text-xs font-semibold">
                                قيّم تذكرك لكل كلمة في جولة المطابقة (لا تُحدَّث FSRS حتى تكتمل كل اختبارات الكلمة):
                              </div>
                              <div className="space-y-2">
                                {currentQuestion.pairs.map((pair) => {
                                  const chosen = matchingPairRatings[pair.id] ?? 3;
                                  const mistakes = wrongMatchCountByPair[pair.id] ?? 0;
                                  return (
                                    <div
                                      key={pair.id}
                                      className="p-2.5 rounded-lg bg-white/80 dark:bg-slate-900/70 border border-black/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-2"
                                    >
                                      <div className="min-w-0">
                                        <span dir="ltr" className="text-xs font-bold font-latin">
                                          {pair.germanText}
                                        </span>
                                        <span className="text-xs opacity-75 mx-1.5">—</span>
                                        <span className="text-xs">{pair.arabicText}</span>
                                        {mistakes > 0 ? (
                                          <span className="text-[11px] text-rose-600 dark:text-rose-400 mr-1.5">
                                            (أخطاء: {mistakes})
                                          </span>
                                        ) : null}
                                      </div>
                                      <div className="flex items-center gap-1">
                                        {RATING_CHOICES.map((choice) => (
                                          <button
                                            key={choice.rating}
                                            type="button"
                                            disabled={savingReview}
                                            onClick={() =>
                                              setMatchingPairRatings((prev) => ({
                                                ...prev,
                                                [pair.id]: choice.rating,
                                              }))
                                            }
                                            className={`px-2 py-1 text-[11px] font-semibold rounded border transition-colors ${
                                              chosen === choice.rating
                                                ? choice.activeTone
                                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                                            }`}
                                          >
                                            {choice.label}
                                          </button>
                                        ))}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                              <button
                                type="button"
                                disabled={savingReview}
                                onClick={() => void handleCommitMatchingRatings()}
                                className="w-full py-2.5 text-xs font-bold text-white bg-sky-700 hover:bg-sky-800 disabled:opacity-60 rounded-lg"
                              >
                                {savingReview ? 'جارٍ الحفظ...' : 'اعتماد نتائج المطابقة والمتابعة'}
                              </button>
                            </div>
                          ) : feedback.awaitingRating ? (
                            <div className="pt-2 border-t border-black/10 dark:border-white/10 space-y-2">
                              <div className="text-xs font-semibold">
                                سجّل تقييمك لهذا الاختبار (يُحفظ بشكل مستقل ضمن دورة الكلمة):
                              </div>
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                {RATING_CHOICES.map((choice) => (
                                  <button
                                    key={choice.rating}
                                    type="button"
                                    disabled={savingReview}
                                    onClick={() => void handleCommitGradedRating(choice.rating)}
                                    className={`px-3 py-2 text-xs font-bold rounded-lg border bg-white dark:bg-slate-900 transition-colors disabled:opacity-50 ${choice.tone}`}
                                  >
                                    <div>
                                      {choice.dot} {choice.label}
                                    </div>
                                    <div className="text-[10px] font-normal opacity-75 mt-0.5">
                                      {choice.rating === 1 ? 'تُعاد ضمن الدورة' : choice.hint}
                                    </div>
                                  </button>
                                ))}
                              </div>
                            </div>
                          ) : null}
                        </div>
                      ) : null}
                    </>
                  ) : null}
                </div>
              );
            })()
          ) : phase === 'active' && currentQuestion ? (
            <div className="space-y-5">
              {/* Progress Bar */}
              <div className="space-y-2">
                <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-sky-700 dark:bg-sky-500 transition-all duration-300"
                    style={{
                      width: `${Math.round(((currentIdx + (feedback ? 1 : 0)) / questions.length) * 100)}%`,
                    }}
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                  {currentQuestion.kind !== 'matching' ? (
                    (() => {
                      const ls = currentQuestion.unit.learningState;
                      const reqModes = getRequiredMasteryModesForMeaning({
                        word: currentQuestion.unit.word,
                        meaning: currentQuestion.unit.meaning,
                        hasConjugations: currentQuestion.unit.conjugations.length > 0,
                      });
                      const dailyProg = getDailyCycleProgress(ls, reqModes);
                      const currentDoneToday = isModeCompletedToday(ls, currentQuestion.kind);
                      const currentSkippedToday = isModeSkippedToday(ls, currentQuestion.kind);
                      return (
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                          <span>
                            الحالة:{' '}
                            <strong className="text-slate-800 dark:text-slate-200">
                              {ls?.status ?? 'غير متعلمة'}
                            </strong>
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-num">
                            اختبارات اليوم: {dailyProg.completedCount}/{dailyProg.totalRequired}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-num">
                            أيام التذكر: {ls?.successDaysCount ?? 0}/{STRONG_MIN_DISTINCT_DAYS}
                          </span>
                          {currentDoneToday ? (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                                {currentSkippedToday
                                  ? 'مكتمل بالتخطي اليوم ✓'
                                  : 'اجتزت هذا النمط اليوم ✓'}
                              </span>
                            </>
                          ) : null}
                        </div>
                      );
                    })()
                  ) : (
                    <span>تقييم كل كلمة بعد إكمال المطابقة</span>
                  )}

                  <button
                    type="button"
                    onClick={toggleIncludeAiVerbQuiz}
                    title="تفعيل أو إيقاف سؤال تصريف أفعال الجمل داخل الجلسة"
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-semibold transition-colors whitespace-nowrap ${
                      includeAiVerbQuiz
                        ? 'bg-violet-50 dark:bg-violet-950/50 border-violet-300 dark:border-violet-700 text-violet-800 dark:text-violet-300'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>{includeAiVerbQuiz ? 'تصريف أفعال الجمل: مفعّل' : 'تصريف أفعال الجمل: متوقف'}</span>
                  </button>

                  {pendingRetries.length > 0 ? (
                    <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400 font-mono-num font-medium">
                      <Clock className="w-3.5 h-3.5" />
                      <span>
                        قيد الإعادة: {pendingRetries.length} (أقربها بعد{' '}
                        {formatCountdownMmSs(
                          Math.min(...pendingRetries.map((r) => r.dueAtMs)) - nowMs
                        )}
                        )
                      </span>
                    </span>
                  ) : null}
                </div>
              </div>

              {activeVerbChallenge ? (
                <InlineVerbConjugationChallenge
                  wordLabel={`${activeVerbChallenge.unit.word.article ? `${activeVerbChallenge.unit.word.article} ` : ''}${activeVerbChallenge.unit.word.germanWord}`}
                  sourceSentence={activeVerbChallenge.unit.meaning.germanSentence}
                  quiz={activeVerbChallenge.quiz}
                  settings={settings}
                  stylePref={stylePref}
                  loadingNext={activeVerbChallenge.loadingNext}
                  error={activeVerbChallenge.error}
                  isLastQuestion={
                    currentIdx + 1 >= questions.length &&
                    activeVerbChallenge.pendingRetries.length === 0
                  }
                  onAnswerEvaluated={(isCorrect, quiz, summaryLabel) =>
                    handleVerbChallengeEvaluated(activeVerbChallenge.unit, isCorrect, quiz, summaryLabel)
                  }
                  onRequestAnother={() => void handleRequestAnotherVerbQuiz()}
                  onContinue={handleContinueFromVerbChallenge}
                />
              ) : checkingVerbChallenge ? (
                <div className="py-10 flex flex-col items-center justify-center gap-2.5 text-slate-600 dark:text-slate-300 text-center">
                  <Loader2 className="w-5 h-5 animate-spin text-violet-600" />
                  <span className="text-xs font-medium">
                    جارٍ تجهيز سؤال تصريف الفعل من جملة الكلمة...
                  </span>
                </div>
              ) : (
                renderQuestionBody()
              )}

              {/* Feedback & 4-Option Self-Rating Panel */}
              {!activeVerbChallenge && !checkingVerbChallenge && feedback ? (
                <div
                  className={`p-4 rounded-xl border space-y-3.5 ${
                    feedback.isCorrect
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                      : 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="font-bold text-sm">{feedback.headline}</div>
                    {savingReview ? <Loader2 className="w-4 h-4 animate-spin shrink-0" /> : null}
                  </div>

                  {currentQuestion.kind === 'sentence_writing' && sentenceEvalResult ? (
                    <div className="space-y-2">
                      <div className="p-3 rounded-lg bg-white/75 dark:bg-slate-900/70 border border-black/10 dark:border-white/10 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold opacity-80">
                            {feedback.isCorrect ? 'الجملة الصحيحة:' : 'التصحيح المقترح:'}
                          </span>
                          <PronounceButton
                            text={sentenceEvalResult.correctedSentence}
                            settings={settings}
                            label="نطق الجملة"
                          />
                        </div>
                        <p dir="ltr" className="text-sm sm:text-base font-latin font-bold">
                          {sentenceEvalResult.correctedSentence}
                        </p>
                        {sentenceEvalResult.arabicTranslation ? (
                          <p className="text-xs opacity-90">{sentenceEvalResult.arabicTranslation}</p>
                        ) : null}
                      </div>
                      {feedback.extraNote ? (
                        <div className="text-xs leading-relaxed font-medium">
                          {feedback.extraNote}
                        </div>
                      ) : null}
                    </div>
                  ) : currentQuestion.kind === 'grammar_cases' ? (
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="px-2 py-0.5 rounded bg-white/80 dark:bg-slate-900/80 border border-black/10 dark:border-white/10 font-bold">
                          {currentQuestion.caseArabicLabel}
                        </span>
                        <span className="opacity-85 font-medium">
                          {currentQuestion.grammarTopicArabic}
                        </span>
                      </div>
                      <div className="p-3 rounded-lg bg-white/75 dark:bg-slate-900/70 border border-black/10 dark:border-white/10 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold opacity-80">
                            الجملة الكاملة الصحيحة:
                          </span>
                          <PronounceButton
                            text={currentQuestion.fullCorrectSentence}
                            settings={settings}
                            label="نطق الجملة"
                          />
                        </div>
                        <p dir="ltr" className="text-sm sm:text-base font-latin font-bold">
                          {currentQuestion.fullCorrectSentence}
                        </p>
                        {currentQuestion.arabicSentenceTranslation ? (
                          <p className="text-xs opacity-90">
                            {currentQuestion.arabicSentenceTranslation}
                          </p>
                        ) : null}
                      </div>
                      <div className="text-xs leading-relaxed font-medium">
                        {currentQuestion.explanationArabic}
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="text-sm font-medium" dir="auto">
                        الإجابة الصحيحة: <span className="font-bold">{feedback.expectedAnswer}</span>
                      </div>
                      {feedback.extraNote ? (
                        <div className="text-xs opacity-90">{feedback.extraNote}</div>
                      ) : null}
                    </>
                  )}

                  {currentQuestion.kind !== 'matching' && currentQuestion.unit.meaning.germanSentence ? (
                    <div className="pt-2 border-t border-black/10 dark:border-white/10 text-xs space-y-0.5">
                      {currentQuestion.kind === 'sentence_writing' ? (
                        <div className="text-[11px] opacity-75">مثال مرجعي من البطاقة:</div>
                      ) : null}
                      <div dir="ltr" className="font-latin">
                        {currentQuestion.unit.meaning.germanSentence}
                      </div>
                      {currentQuestion.unit.meaning.arabicSentenceTranslation ? (
                        <div className="opacity-85">
                          {currentQuestion.unit.meaning.arabicSentenceTranslation}
                        </div>
                      ) : null}
                    </div>
                  ) : null}

                  {/* 4-Choice FSRS Rating Controls */}
                  {feedback.awaitingRating && currentQuestion.kind !== 'matching' ? (
                    (() => {
                      const ls =
                        currentQuestion.unit.learningState ??
                        createInitialLearningState({
                          userId,
                          wordId: currentQuestion.unit.word.id,
                          meaningId: currentQuestion.unit.meaning.id,
                        });
                      const intervals = previewReviewIntervals(ls, new Date(), settings.fsrsConfig);
                      const recommendedRating: 1 | 2 | 3 | 4 = feedback.isCorrect ? 3 : 1;
                      return (
                        <div className="pt-3 border-t border-black/10 dark:border-white/10 space-y-2.5">
                          <div className="text-xs font-semibold">
                            اختر تقييمك لتحديد موعد المراجعة (أو أعد الاختبار بعد {AGAIN_RETRY_MINUTES} دقائق):
                          </div>
                          {!feedback.isCorrect ? (
                            <p className="text-[11px] opacity-90">
                              لأن الإجابة غير مطابقة، لن يُحتسب هذا الاختبار ضمن أنماط الإتقان حتى تجتازه لاحقًا — يُنصح باختيار «إعادة» لتكراره في نفس الجلسة.
                            </p>
                          ) : null}
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-white/80 dark:bg-slate-900/80 p-2 rounded-xl border border-black/10 dark:border-white/10">
                            {RATING_CHOICES.map((btn) => {
                              const isRecommended = btn.rating === recommendedRating;
                              return (
                                <button
                                  key={btn.rating}
                                  type="button"
                                  disabled={savingReview}
                                  onClick={() => void handleCommitGradedRating(btn.rating)}
                                  className={`p-2.5 rounded-lg border text-center transition-colors disabled:opacity-50 ${
                                    isRecommended ? `${btn.tone} ring-1 ring-current` : btn.tone
                                  }`}
                                >
                                  <div className="text-sm font-bold flex items-center justify-center gap-1">
                                    <span aria-hidden="true">{btn.dot}</span>
                                    <span>{btn.label}</span>
                                  </div>
                                  <div className="text-[11px] opacity-75 mt-0.5">{btn.hint}</div>
                                  <div className="text-xs font-semibold mt-1 font-mono-num">
                                    {btn.rating === 1 ? `بعد ${AGAIN_RETRY_MINUTES} دقائق` : intervals[btn.rating]}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })()
                  ) : null}

                  {/* Per-Pair Rating Controls for Matching Rounds */}
                  {feedback.awaitingRating && currentQuestion.kind === 'matching' ? (
                    <div className="pt-3 border-t border-black/10 dark:border-white/10 space-y-3">
                      <div className="text-xs font-semibold">
                        قيّم كل كلمة في الجولة (أي كلمة على «إعادة» ستُختبر مجددًا بعد {AGAIN_RETRY_MINUTES} دقائق):
                      </div>
                      <div className="space-y-2">
                        {currentQuestion.pairs.map((pair) => {
                          const mistakes = wrongMatchCountByPair[pair.id] ?? 0;
                          const selected = matchingPairRatings[pair.id] ?? (mistakes === 0 ? 3 : 1);
                          return (
                            <div
                              key={pair.id}
                              className="p-2.5 rounded-lg bg-white/85 dark:bg-slate-900/85 border border-black/10 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-slate-900 dark:text-slate-100"
                            >
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span dir="ltr" className="text-xs font-bold font-latin">
                                    {pair.germanText}
                                  </span>
                                  <span className="text-xs text-slate-600 dark:text-slate-400">
                                    {pair.arabicText}
                                  </span>
                                </div>
                                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                  {mistakes === 0 ? 'مطابقة صحيحة من أول مرة' : `أخطاء: ${mistakes}`}
                                </div>
                              </div>
                              <div className="grid grid-cols-4 gap-1 shrink-0">
                                {RATING_CHOICES.map((btn) => (
                                  <button
                                    key={btn.rating}
                                    type="button"
                                    disabled={savingReview}
                                    onClick={() =>
                                      setMatchingPairRatings((prev) => ({
                                        ...prev,
                                        [pair.id]: btn.rating,
                                      }))
                                    }
                                    className={`px-2 py-1 text-[11px] font-semibold rounded-md border transition-colors whitespace-nowrap ${
                                      selected === btn.rating ? btn.activeTone : btn.tone
                                    }`}
                                  >
                                    {btn.label}
                                  </button>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      <div className="flex justify-end">
                        <button
                          type="button"
                          disabled={savingReview}
                          onClick={() => void handleCommitMatchingRatings()}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 disabled:opacity-50 rounded-lg"
                        >
                          {savingReview ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                          <span>حفظ التقييمات والمتابعة</span>
                        </button>
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : null}

          {/* SUMMARY PHASE */}
          {phase === 'summary' ? (
            <div className="space-y-5">
              <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-6 text-center space-y-2.5">
                <Award className="w-10 h-10 mx-auto text-sky-700 dark:text-sky-400" />
                <div className="text-3xl font-bold font-mono-num text-slate-900 dark:text-slate-100">
                  {accuracyPct}%
                </div>
                <div className="text-sm text-slate-600 dark:text-slate-400">
                  أجبت بشكل صحيح على{' '}
                  <span className="font-bold font-mono-num text-emerald-700 dark:text-emerald-400">
                    {correctCount}
                  </span>{' '}
                  من أصل{' '}
                  <span className="font-bold font-mono-num">{resultsLog.length}</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 pt-1">
                  {selectedMode === 'integrated'
                    ? `تم إكمال ${integratedCompletedWordsCount} كلمة ضمن الاختبار المتكامل، وتُحدَّث قوة الكلمة ومدة ثباتها (FSRS بحد أقصى 15 يومًا) مرة واحدة لكل كلمة بعد استكمال جميع اختباراتها.`
                    : 'تم حفظ نتائج هذا الاختبار بشكل مستقل؛ وتُحتسب قوة الكلمة ومدة ثباتها (FSRS بحد أقصى 15 يومًا) بناءً على أدائك الإجمالي في جميع الاختبارات المطلوبة.'}
                </p>
                {(() => {
                  const todayKey = getLocalDayKey();
                  const poolWordCount = new Set(units.map((u) => u.word.id)).size;
                  const fullDone = units.filter((u) => {
                    const reqModes = getRequiredMasteryModesForMeaning({
                      word: u.word,
                      meaning: u.meaning,
                      hasConjugations: u.conjugations.length > 0,
                      poolWordCount,
                    });
                    return getDailyCycleProgress(u.learningState, reqModes, todayKey).allCompletedToday;
                  }).length;
                  const allDone = units.length > 0 && fullDone === units.length;
                  return (
                    <p
                      className={`text-xs font-semibold rounded-lg px-3 py-1.5 inline-flex items-center gap-1.5 border ${
                        allDone
                          ? 'text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/35 border-emerald-200 dark:border-emerald-800/70'
                          : 'text-sky-800 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/35 border-sky-200 dark:border-sky-800/70'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span className="font-mono-num">
                        {allDone
                          ? `اكتملت مراجعة اليوم لجميع الكلمات (${fullDone}/${units.length}) ✓`
                          : `كلمات مكتملة في جميع الاختبارات اليوم: ${fullDone} / ${units.length}`}
                      </span>
                    </p>
                  );
                })()}
                {verbChallengeStats.total > 0 ? (
                  <p className="text-xs font-semibold text-violet-800 dark:text-violet-300 bg-violet-50 dark:bg-violet-950/35 border border-violet-200 dark:border-violet-800/70 rounded-lg px-3 py-1.5 inline-flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span className="font-mono-num">
                      تصريفات أفعال الجمل (AI): {verbChallengeStats.correct} / {verbChallengeStats.total} صحيحة
                    </span>
                  </p>
                ) : null}
                <p className="text-xs text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 rounded-lg px-3 py-2 max-w-xl mx-auto">
                  تصل الكلمة إلى حالة «قوية» فقط بعد اجتياز جميع الاختبارات المتاحة لها بنجاح + تذكرها في {STRONG_MIN_DISTINCT_DAYS} أيام مختلفة على الأقل بفترة مراجعة {STRONG_MIN_INTERVAL_DAYS} أيام فأكثر.
                </p>
              </div>

              {resultsLog.length > 0 ? (
                <div className="border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800 max-h-60 overflow-y-auto">
                  {resultsLog.map((entry, idx) => (
                    <div key={idx} className="px-4 py-2.5 flex items-center justify-between gap-3 text-sm">
                      <div className="flex items-center gap-2 min-w-0">
                        {entry.correct ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                        )}
                        <span dir="ltr" className="font-latin font-semibold truncate">
                          {entry.wordLabel}
                        </span>
                        {entry.rating ? (
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                            ({RATING_CHOICES.find((r) => r.rating === entry.rating)?.label})
                          </span>
                        ) : null}
                      </div>
                      <span className="text-xs text-slate-600 dark:text-slate-400 truncate">
                        {entry.arabicLabel}
                      </span>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>

        {/* Footer */}
        <div className="px-5 pt-3.5 safe-modal-footer border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 flex flex-wrap items-center justify-between gap-3 shrink-0">
          {phase === 'setup' ? (
            <>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                اختر أي نمط اختبار لبدء الجلسة فورًا
              </span>
              <button
                type="button"
                onClick={handleCloseModal}
                className="px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg"
              >
                إغلاق
              </button>
            </>
          ) : phase === 'active' ? (
            <>
              <button
                type="button"
                onClick={() => void handleBackToSetupRefreshed()}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 rounded-lg"
              >
                <ArrowRight className="w-3.5 h-3.5" />
                <span>تغيير النمط</span>
              </button>

              {waitingRetry ? (
                <button
                  type="button"
                  onClick={() => {
                    setWaitingRetry(false);
                    setPhase('summary');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg"
                >
                  <span>إنهاء الجلسة وعرض الملخص</span>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
              ) : selectedMode === 'integrated' &&
                (integratedWordEvalSummary || integratedGrammarLoading || integratedGrammarError) ? null : !activeVerbChallenge &&
                !checkingVerbChallenge &&
                feedback &&
                !feedback.awaitingRating ? (
                <button
                  type="button"
                  onClick={() => advanceOrFinish()}
                  className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg"
                >
                  <span>
                    {currentIdx + 1 >= questions.length && pendingRetries.length === 0
                      ? 'عرض النتيجة النهائية'
                      : 'السؤال التالي'}
                  </span>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
              ) : !activeVerbChallenge && !checkingVerbChallenge && !feedback && currentQuestion ? (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={savingReview || skippingCurrentQuestion || skippingAllForWord || markingWeak}
                    onClick={() => void handleSkipCurrentQuestionAsSaved()}
                    title="تخطي هذا السؤال وحساب الكلمة محفوظة في هذا النمط اليوم"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 hover:border-emerald-500 disabled:opacity-50 rounded-lg"
                  >
                    {skippingCurrentQuestion ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <SkipForward className="w-3.5 h-3.5" />
                    )}
                    <span>تخطي وحسابها محفوظة</span>
                  </button>
                  {selectedMode === 'integrated' || currentQuestion.kind !== 'matching' ? (
                    <button
                      type="button"
                      disabled={savingReview || skippingCurrentQuestion || skippingAllForWord || markingWeak}
                      onClick={() => void handleSkipAllForCurrentWord()}
                      title="تخطي جميع اختبارات هذه الكلمة لليوم واعتبارها محفوظة"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 rounded-lg"
                    >
                      {skippingAllForWord ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      )}
                      <span>تخطي الكل</span>
                    </button>
                  ) : null}
                  {selectedMode === 'integrated' ? (() => {
                    const activeUnitForBtn = integratedUnits[integratedWordIdx];
                    const activeLsForBtn = activeUnitForBtn
                      ? latestStateByMeaningRef.current.get(activeUnitForBtn.meaning.id) ??
                        activeUnitForBtn.learningState
                      : null;
                    const alreadyMarkedWeak = Boolean(
                      getActiveDailyCycle(activeLsForBtn, getLocalDayKey())?.markedWeakByUser
                    );
                    return (
                      <button
                        type="button"
                        disabled={
                          savingReview ||
                          skippingCurrentQuestion ||
                          skippingAllForWord ||
                          markingWeak ||
                          alreadyMarkedWeak
                        }
                        onClick={() => void handleMarkCurrentWordAsWeak()}
                        title="وسم الكلمة كضعيفة مع البقاء عليها لإكمال اختباراتها؛ ستبقى ضعيفة ويذكّرك بها التطبيق غدًا"
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg disabled:opacity-75 ${
                          alreadyMarkedWeak
                            ? 'text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-700'
                            : 'text-white bg-rose-600 hover:bg-rose-700'
                        }`}
                      >
                        {markingWeak ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <AlertCircle className="w-3.5 h-3.5" />
                        )}
                        <span>{alreadyMarkedWeak ? 'موسومة كضعيفة ✓' : 'كلمة ضعيفة'}</span>
                      </button>
                    );
                  })() : null}
                </div>
              ) : null}
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => void handleBackToSetupRefreshed()}
                className="px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg"
              >
                اختيار نمط آخر
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={loadingItems}
                  onClick={() => void handleContinueOrRestartSession()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 disabled:opacity-60 rounded-lg"
                >
                  {loadingItems ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <RotateCcw className="w-3.5 h-3.5" />
                  )}
                  <span>{enableDailyPlan ? 'متابعة المراجعة' : 'إعادة الاختبار'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-200 dark:bg-slate-800 rounded-lg"
                >
                  إنهاء
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
