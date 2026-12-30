import {
  createEmptyCard,
  fsrs,
  generatorParameters,
  Rating,
  State,
  type Card,
  type Grade,
} from 'ts-fsrs';
import { DEFAULT_FSRS_CONFIG, normalizeFsrsConfig } from '../db/schemaMap';
import type {
  DailyCycleBaseCard,
  DailyCycleState,
  DailyModeResult,
  FsrsCardData,
  FsrsUserConfig,
  LearningState,
  LearningStatusLabel,
} from '../types/vocab';

export const MAX_REVIEW_INTERVAL_DAYS = 15;
export const STRONG_MIN_DISTINCT_DAYS = 3;
export const STRONG_MIN_INTERVAL_DAYS = 7;
export const AGAIN_RETRY_MINUTES = 5;

const MINUTE_MS = 60_000;
const DAY_MS = 86_400_000;

export function getLocalDayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function buildFsrsScheduler(config?: Partial<FsrsUserConfig>, forceDeterministic = true) {
  const normalized = normalizeFsrsConfig({ ...DEFAULT_FSRS_CONFIG, ...config });
  return fsrs(
    generatorParameters({
      request_retention: normalized.requestRetention,
      maximum_interval: MAX_REVIEW_INTERVAL_DAYS,
      enable_fuzz: forceDeterministic ? false : normalized.enableFuzz,
      enable_short_term: true,
      learning_steps: ['5m', '10m'],
      relearning_steps: ['5m'],
    })
  );
}

function toBaseCardSnapshot(card: Card): DailyCycleBaseCard {
  return {
    due: card.due.toISOString(),
    stability: Number((card.stability ?? 0).toFixed(6)),
    difficulty: Number((card.difficulty ?? 0).toFixed(6)),
    scheduled_days: card.scheduled_days,
    learning_steps: card.learning_steps,
    reps: card.reps,
    lapses: card.lapses,
    state: card.state,
    last_review: card.last_review ? card.last_review.toISOString() : null,
  };
}

export function serializeCard(card: Card, dailyCycle?: DailyCycleState | null): FsrsCardData {
  const base: FsrsCardData = {
    due: card.due.toISOString(),
    stability: Number((card.stability ?? 0).toFixed(6)),
    difficulty: Number((card.difficulty ?? 0).toFixed(6)),
    elapsed_days: 0,
    scheduled_days: card.scheduled_days,
    learning_steps: card.learning_steps,
    reps: card.reps,
    lapses: card.lapses,
    state: card.state,
    last_review: card.last_review ? card.last_review.toISOString() : null,
  };
  if (dailyCycle) {
    base.dailyCycle = dailyCycle;
  }
  return base;
}

export function deserializeCard(data?: Partial<FsrsCardData> | null): Card {
  if (!data) {
    return createEmptyCard(new Date());
  }
  const parsedDue = data.due ? new Date(data.due) : new Date();
  const parsedLastReview = data.last_review ? new Date(data.last_review) : undefined;
  const rawStability = Number(data.stability ?? 0);
  const rawDifficulty = Number(data.difficulty ?? 0);
  const rawState = (data.state ?? State.New) as State;
  const safeStabilityRaw = Number.isFinite(rawStability) && rawStability > 0 ? rawStability : 0;
  const safeDifficultyRaw = Number.isFinite(rawDifficulty) && rawDifficulty > 0 ? rawDifficulty : 0;

  let state = rawState;
  let stability = safeStabilityRaw;
  let difficulty = safeDifficultyRaw;

  if (state === State.New && stability === 0 && difficulty === 0) {
    // Untouched new card — valid as-is for ts-fsrs
  } else if (stability < 0.01 || difficulty < 1) {
    // Auto-heal corrupted memory state (e.g. { difficulty: 6.5, stability: 0 } saved before fix)
    if (state === State.New) {
      state = State.Learning;
    }
    stability = Math.max(stability, 0.212);
    difficulty = Math.min(10, Math.max(difficulty > 0 ? difficulty : 6.5, 1));
  } else {
    difficulty = Math.min(10, Math.max(difficulty, 1));
  }

  return {
    due: Number.isNaN(parsedDue.getTime()) ? new Date() : parsedDue,
    stability,
    difficulty,
    scheduled_days: Number.isFinite(Number(data.scheduled_days ?? 0))
      ? Number(data.scheduled_days ?? 0)
      : 0,
    learning_steps: Number.isFinite(Number(data.learning_steps ?? 0))
      ? Number(data.learning_steps ?? 0)
      : 0,
    reps: Number.isFinite(Number(data.reps ?? 0)) ? Number(data.reps ?? 0) : 0,
    lapses: Number.isFinite(Number(data.lapses ?? 0)) ? Number(data.lapses ?? 0) : 0,
    state,
    last_review:
      parsedLastReview && !Number.isNaN(parsedLastReview.getTime())
        ? parsedLastReview
        : undefined,
  };
}

export function getActiveDailyCycle(
  state?: LearningState | null,
  todayKey = getLocalDayKey()
): DailyCycleState | null {
  const cycle = state?.fsrsData?.dailyCycle;
  if (!cycle || cycle.dayKey !== todayKey || typeof cycle.modeResults !== 'object') {
    return null;
  }
  return cycle;
}

export type IntegratedModeStatus =
  | 'not_started'
  | 'in_progress'
  | 'passed'
  | 'needs_retry'
  | 'skipped';

export function getModeDailyStatusLabel(status: IntegratedModeStatus): string {
  switch (status) {
    case 'not_started':
      return 'لم يبدأ';
    case 'in_progress':
      return 'قيد التنفيذ';
    case 'passed':
      return 'مكتمل بنجاح';
    case 'needs_retry':
      return 'يحتاج إلى إعادة';
    case 'skipped':
      return 'تم تخطيه بموافقة المستخدم';
  }
}

export function getRatingLabelArabic(rating: 1 | 2 | 3 | 4): string {
  switch (rating) {
    case 1:
      return 'إعادة (1)';
    case 2:
      return 'صعب (2)';
    case 3:
      return 'جيد (3)';
    case 4:
      return 'سهل (4)';
  }
}

export function getModeDailyStatus(
  state: LearningState | undefined | null,
  modeId: string,
  activeModeId?: string | null,
  todayKey = getLocalDayKey()
): IntegratedModeStatus {
  const cycle = getActiveDailyCycle(state, todayKey);
  const entry = cycle?.modeResults[modeId];
  if (entry) {
    if (entry.skipped) return 'skipped';
    if (entry.passed && entry.rating >= 2) return 'passed';
    return 'needs_retry';
  }
  if (activeModeId && activeModeId === modeId) {
    return 'in_progress';
  }
  return 'not_started';
}

export function isModeCompletedToday(
  state: LearningState | undefined | null,
  modeId: string,
  todayKey = getLocalDayKey()
): boolean {
  const cycle = getActiveDailyCycle(state, todayKey);
  if (!cycle) return false;
  return Boolean(cycle.modeResults[modeId]?.passed);
}

export function isModeSkippedToday(
  state: LearningState | undefined | null,
  modeId: string,
  todayKey = getLocalDayKey()
): boolean {
  const cycle = getActiveDailyCycle(state, todayKey);
  if (!cycle) return false;
  const entry = cycle.modeResults[modeId];
  return Boolean(entry?.passed && entry?.skipped);
}

export function isDailyCycleCompletedToday(
  state: LearningState | undefined | null,
  todayKey = getLocalDayKey()
): boolean {
  const cycle = getActiveDailyCycle(state, todayKey);
  return Boolean(cycle?.completedAt);
}

export function computeDailyAggregateRating(
  modeResults: Record<string, DailyModeResult>,
  requiredModes?: string[]
): 1 | 2 | 3 | 4 {
  const keys =
    requiredModes && requiredModes.length > 0
      ? Array.from(new Set(requiredModes))
      : Object.keys(modeResults);

  let activeFailed = 0;
  let hadFailureModes = 0;
  let weightedSum = 0;
  let totalWeight = 0;
  let minNonSkippedRating = 4;
  let sawNonSkipped = false;

  for (const modeId of keys) {
    const entry = modeResults[modeId];
    if (!entry) continue;
    if (!entry.passed || entry.rating === 1) {
      activeFailed += 1;
    }
    if (entry.hadFailure || (entry.failCount ?? 0) > 0) {
      hadFailureModes += 1;
    }
    if (entry.skipped) {
      weightedSum += 3 * 0.75;
      totalWeight += 0.75;
    } else {
      const r = Math.min(4, Math.max(1, Number(entry.rating) || 3));
      weightedSum += r;
      totalWeight += 1;
      sawNonSkipped = true;
      if (r < minNonSkippedRating) minNonSkippedRating = r;
    }
  }

  if (activeFailed > 0) return 1;
  if (totalWeight <= 0) return 3;

  const avg = weightedSum / totalWeight;
  let result: 1 | 2 | 3 | 4;
  if (avg >= 3.65 && (!sawNonSkipped || minNonSkippedRating >= 3)) {
    result = 4;
  } else if (avg >= 2.75) {
    result = 3;
  } else if (avg >= 1.5) {
    result = 2;
  } else {
    result = 1;
  }

  if (hadFailureModes >= 2 && result > 2) {
    result = 2;
  } else if (hadFailureModes === 1 && result > 3) {
    result = 3;
  }
  return result;
}

export function getDailyCycleProgress(
  state: LearningState | undefined | null,
  requiredModes: string[],
  todayKey = getLocalDayKey()
): {
  completedModes: string[];
  skippedModes: string[];
  remainingModes: string[];
  completedCount: number;
  skippedCount: number;
  totalRequired: number;
  allCompletedToday: boolean;
  progressPct: number;
  aggregateRating: 1 | 2 | 3 | 4 | null;
} {
  const cycle = getActiveDailyCycle(state, todayKey);
  const completedModes: string[] = [];
  const skippedModes: string[] = [];
  const remainingModes: string[] = [];

  for (const modeId of requiredModes) {
    const entry = cycle?.modeResults[modeId];
    if (entry?.passed) {
      completedModes.push(modeId);
      if (entry.skipped) skippedModes.push(modeId);
    } else {
      remainingModes.push(modeId);
    }
  }

  const totalRequired = requiredModes.length;
  const completedCount = completedModes.length;
  const allCompletedToday =
    totalRequired > 0 && remainingModes.length === 0;

  return {
    completedModes,
    skippedModes,
    remainingModes,
    completedCount,
    skippedCount: skippedModes.length,
    totalRequired,
    allCompletedToday,
    progressPct: totalRequired > 0 ? Math.round((completedCount / totalRequired) * 100) : 0,
    aggregateRating:
      cycle && completedCount > 0
        ? computeDailyAggregateRating(cycle.modeResults, requiredModes)
        : null,
  };
}

export function createInitialLearningState(params: {
  userId: string;
  wordId: string;
  meaningId: string;
}): LearningState {
  const now = new Date();
  const emptyCard = createEmptyCard(now);
  return {
    id: `lrn_${params.meaningId}`,
    userId: params.userId,
    wordId: params.wordId,
    meaningId: params.meaningId,
    status: 'غير متعلمة',
    nextReviewAt: emptyCard.due,
    fsrsData: serializeCard(emptyCard),
    reviewCount: 0,
    lapseCount: 0,
    firstLearnedDay: null,
    lastSuccessDay: null,
    successDaysCount: 0,
    passedQuizModes: [],
  };
}

function computeCalibratedReviewIntervals(
  cardBefore: Card,
  scheduler: ReturnType<typeof buildFsrsScheduler>,
  now: Date,
  requestRetention: number
): { hardDays: number; goodDays: number; easyDays: number; retrievability: number } {
  const resH = scheduler.next(cardBefore, now, Rating.Hard).card;
  const resG = scheduler.next(cardBefore, now, Rating.Good).card;
  const resE = scheduler.next(cardBefore, now, Rating.Easy).card;

  const prevDays = Math.max(1, cardBefore.scheduled_days || 1);
  const elapsedDays = cardBefore.last_review
    ? Math.max(0, (now.getTime() - cardBefore.last_review.getTime()) / DAY_MS)
    : prevDays;
  const retrievability =
    cardBefore.stability > 0
      ? Math.max(0.05, Math.min(1, Math.pow(1 + elapsedDays / (9 * cardBefore.stability), -1)))
      : 0.9;

  // Higher target retention -> shorter intervals; lower retention -> slightly wider
  const retFactor = Math.min(1.28, Math.max(0.72, (1 - requestRetention) / 0.1));
  const lapsePenalty = Math.max(0.55, 1 - (cardBefore.lapses || 0) * 0.1);

  const calcBoundDays = (c: Card, baseMult: number, minBound: number, maxBound: number): number => {
    const D = Math.min(10, Math.max(1, c.difficulty || 5));
    const diffFactor = Math.max(0.65, 1.12 - (D - 3) * 0.055);
    const sVal = Math.max(0.8, c.stability || 1);
    const fsrsCurve =
      (1.2 + Math.pow(sVal, 0.52) * 1.05) * baseMult * retFactor * diffFactor * lapsePenalty;
    const stepCap = prevDays * (baseMult + 0.85) + 1.5;
    const raw = Math.round(Math.min(fsrsCurve, stepCap));
    return Math.min(maxBound, Math.max(minBound, raw));
  };

  let hardDays = calcBoundDays(resH, 0.65, 1, 4);
  if (prevDays <= 1) {
    hardDays = resH.stability >= 5 && cardBefore.reps >= 3 ? Math.min(2, hardDays) : 1;
  } else {
    hardDays = Math.min(4, Math.max(1, Math.min(hardDays, Math.max(1, Math.round(prevDays * 0.85)))));
  }

  let goodDays = calcBoundDays(resG, 1.0, 1, 10);
  goodDays = Math.min(10, Math.max(hardDays < 10 ? hardDays + 1 : 10, goodDays, Math.min(10, prevDays + 1)));

  let easyDays = calcBoundDays(resE, 1.4, 2, MAX_REVIEW_INTERVAL_DAYS);
  easyDays = Math.min(
    MAX_REVIEW_INTERVAL_DAYS,
    Math.max(goodDays < MAX_REVIEW_INTERVAL_DAYS ? goodDays + 1 : MAX_REVIEW_INTERVAL_DAYS, easyDays, 2)
  );

  return { hardDays, goodDays, easyDays, retrievability };
}

export interface MasteryTransitionContext {
  quizMode?: string;
  passedMode?: boolean;
  skippedMode?: boolean;
  skipAllRemainingModes?: boolean;
  requiredModes?: string[];
}

function computeCardTransitionFromBase(
  cardBefore: Card,
  rating: 1 | 2 | 3 | 4,
  now: Date,
  normalized: ReturnType<typeof normalizeFsrsConfig>,
  scheduler: ReturnType<typeof buildFsrsScheduler>
): Card {
  const fsrsGrade = rating as Grade;

  // Prevent missed calendar days from counting as extra memory proof or inflating stability:
  // cap elapsed time seen by ts-fsrs while anchoring last_review & due strictly to real `now`.
  const maxCappedElapsedMs = Math.max(1, cardBefore.scheduled_days || 1) * 1.5 * DAY_MS;
  const actualElapsedMs = cardBefore.last_review
    ? Math.max(0, now.getTime() - cardBefore.last_review.getTime())
    : 0;
  const effectiveNow =
    cardBefore.state !== State.New && cardBefore.last_review && actualElapsedMs > maxCappedElapsedMs
      ? new Date(cardBefore.last_review.getTime() + maxCappedElapsedMs)
      : now;

  const rawNext = scheduler.next(cardBefore, effectiveNow, fsrsGrade).card;
  const nextCard: Card = {
    ...rawNext,
    last_review: now,
  };

  if (cardBefore.state === State.New || cardBefore.state === State.Learning) {
    if (rating === Rating.Again) {
      nextCard.due = new Date(now.getTime() + AGAIN_RETRY_MINUTES * MINUTE_MS);
      nextCard.scheduled_days = 0;
      nextCard.state = State.Learning;
      nextCard.learning_steps = 0;
    } else if (rating === Rating.Hard) {
      nextCard.due = new Date(now.getTime() + 6 * MINUTE_MS);
      nextCard.scheduled_days = 0;
      nextCard.state = State.Learning;
      nextCard.learning_steps = 0;
    } else if (rating === Rating.Good) {
      if (cardBefore.state === State.New || cardBefore.learning_steps === 0) {
        nextCard.due = new Date(now.getTime() + 10 * MINUTE_MS);
        nextCard.scheduled_days = 0;
        nextCard.state = State.Learning;
        nextCard.learning_steps = 1;
      } else {
        nextCard.due = new Date(now.getTime() + 1 * DAY_MS);
        nextCard.scheduled_days = 1;
        nextCard.state = State.Review;
        nextCard.learning_steps = 0;
      }
    } else {
      const days = cardBefore.state === State.Learning && cardBefore.learning_steps >= 1 ? 2 : 1;
      nextCard.due = new Date(now.getTime() + days * DAY_MS);
      nextCard.scheduled_days = days;
      nextCard.state = State.Review;
      nextCard.learning_steps = 0;
      nextCard.stability = Math.min(nextCard.stability, 2.5);
    }
  } else if (cardBefore.state === State.Relearning) {
    if (rating === Rating.Again) {
      nextCard.due = new Date(now.getTime() + AGAIN_RETRY_MINUTES * MINUTE_MS);
      nextCard.scheduled_days = 0;
      nextCard.state = State.Relearning;
      nextCard.learning_steps = 0;
    } else if (rating === Rating.Hard) {
      nextCard.due = new Date(now.getTime() + 6 * MINUTE_MS);
      nextCard.scheduled_days = 0;
      nextCard.state = State.Relearning;
      nextCard.learning_steps = 0;
    } else if (rating === Rating.Good) {
      nextCard.due = new Date(now.getTime() + 1 * DAY_MS);
      nextCard.scheduled_days = 1;
      nextCard.state = State.Review;
      nextCard.learning_steps = 0;
    } else {
      nextCard.due = new Date(now.getTime() + 2 * DAY_MS);
      nextCard.scheduled_days = 2;
      nextCard.state = State.Review;
      nextCard.learning_steps = 0;
    }
  } else {
    if (rating === Rating.Again) {
      nextCard.due = new Date(now.getTime() + AGAIN_RETRY_MINUTES * MINUTE_MS);
      nextCard.scheduled_days = 0;
      nextCard.state = State.Relearning;
      nextCard.learning_steps = 0;
    } else {
      const ivs = computeCalibratedReviewIntervals(
        cardBefore,
        scheduler,
        effectiveNow,
        normalized.requestRetention
      );
      const chosenDays =
        rating === Rating.Hard ? ivs.hardDays : rating === Rating.Good ? ivs.goodDays : ivs.easyDays;
      nextCard.due = new Date(now.getTime() + chosenDays * DAY_MS);
      nextCard.scheduled_days = chosenDays;
      nextCard.state = State.Review;
      nextCard.learning_steps = 0;
    }
  }

  return nextCard;
}

function evaluateCardTransition(
  current: LearningState,
  rating: 1 | 2 | 3 | 4,
  now: Date,
  fsrsConfig?: Partial<FsrsUserConfig>,
  masteryContext?: MasteryTransitionContext
): {
  cardBefore: Card;
  nextCard: Card;
  nextDailyCycle: DailyCycleState | null;
  newStatus: LearningStatusLabel;
  firstLearnedDay: string | null;
  lastSuccessDay: string | null;
  successDaysCount: number;
  passedQuizModes: string[];
  newReviewCount: number;
  newLapseCount: number;
} {
  const normalized = normalizeFsrsConfig({ ...DEFAULT_FSRS_CONFIG, ...fsrsConfig });
  const scheduler = buildFsrsScheduler(normalized, true);
  const cardBefore = deserializeCard(current.fsrsData);
  const todayKey = getLocalDayKey(now);
  const endOfTodayMs = getEndOfTodayMs(now);

  const newReviewCount = current.reviewCount + 1;
  const isSkipped = Boolean(masteryContext?.skippedMode);
  const effectiveRating: 1 | 2 | 3 | 4 = isSkipped ? 3 : rating;
  const newLapseCount = effectiveRating === 1 ? current.lapseCount + 1 : current.lapseCount;
  const firstLearnedDay =
    current.firstLearnedDay || (current.reviewCount === 0 ? todayKey : null);

  const existingPassed = Array.from(
    new Set((current.passedQuizModes ?? []).map((m) => String(m).trim()).filter(Boolean))
  );

  // Without concrete quizMode (e.g., previewReviewIntervals), run standalone projection
  if (!masteryContext?.quizMode) {
    const nextCard = computeCardTransitionFromBase(cardBefore, effectiveRating, now, normalized, scheduler);
    let nextLastSuccessDay: string | null = current.lastSuccessDay ?? null;
    let nextSuccessDaysCount = Math.max(0, Number(current.successDaysCount ?? 0));
    if (effectiveRating >= 2) {
      if (current.lastSuccessDay !== todayKey) {
        nextLastSuccessDay = todayKey;
        nextSuccessDaysCount += 1;
      } else {
        nextLastSuccessDay = todayKey;
        nextSuccessDaysCount = Math.max(1, nextSuccessDaysCount);
      }
    } else {
      nextLastSuccessDay = null;
      nextSuccessDaysCount = 0;
    }

    const requiredModes = masteryContext?.requiredModes;
    const allRequiredModesPassed =
      requiredModes && requiredModes.length > 0
        ? requiredModes.every((m) => existingPassed.includes(m))
        : existingPassed.length > 0;

    let newStatus: LearningStatusLabel;
    if (effectiveRating === 1) {
      newStatus =
        current.status === 'قوية' ||
        current.status === 'ضعيفة' ||
        cardBefore.state === State.Review ||
        nextCard.state === State.Relearning ||
        newLapseCount >= 2
          ? 'ضعيفة'
          : 'قيد التعلم';
    } else if (
      nextCard.state === State.Review &&
      nextSuccessDaysCount >= STRONG_MIN_DISTINCT_DAYS &&
      nextCard.scheduled_days >= STRONG_MIN_INTERVAL_DAYS &&
      allRequiredModesPassed
    ) {
      newStatus = 'قوية';
    } else if (
      nextCard.state === State.Relearning ||
      (current.status === 'ضعيفة' && effectiveRating === 2) ||
      (effectiveRating === 2 && cardBefore.state === State.Review && nextCard.difficulty >= 6.5)
    ) {
      newStatus = 'ضعيفة';
    } else {
      newStatus = 'قيد التعلم';
    }

    return {
      cardBefore,
      nextCard,
      nextDailyCycle: current.fsrsData?.dailyCycle ?? null,
      newStatus,
      firstLearnedDay,
      lastSuccessDay: nextLastSuccessDay,
      successDaysCount: nextSuccessDaysCount,
      passedQuizModes: existingPassed,
      newReviewCount,
      newLapseCount,
    };
  }

  // Multi-mode daily review cycle: each quiz mode tracks completion independently
  // and final stability/interval is computed ONCE from baseCard using the aggregate score across all modes.
  const modeId = masteryContext.quizMode.trim();
  const existingCycle = getActiveDailyCycle(current, todayKey);
  const baseCardSnapshot: DailyCycleBaseCard = existingCycle?.baseCard
    ? existingCycle.baseCard
    : toBaseCardSnapshot(cardBefore);
  const baseCard = deserializeCard(baseCardSnapshot);

  const nextModeResults: Record<string, DailyModeResult> = existingCycle
    ? { ...existingCycle.modeResults }
    : {};
  const prevModeResult = nextModeResults[modeId];
  const passedThisMode = isSkipped ? true : (masteryContext.passedMode ?? effectiveRating >= 2);
  const failedThisAttempt = !isSkipped && (effectiveRating === 1 || !passedThisMode);

  nextModeResults[modeId] = {
    rating: effectiveRating,
    passed: passedThisMode,
    skipped: isSkipped,
    hadFailure: Boolean(prevModeResult?.hadFailure || failedThisAttempt),
    failCount: (prevModeResult?.failCount ?? 0) + (failedThisAttempt ? 1 : 0),
    at: now.toISOString(),
  };

  let nextPassedQuizModes = existingPassed;
  if (failedThisAttempt) {
    nextPassedQuizModes = existingPassed.filter((m) => m !== modeId);
  } else if (passedThisMode && !existingPassed.includes(modeId)) {
    nextPassedQuizModes = [...existingPassed, modeId].slice(0, 20);
  }

  const cycleRequiredModes =
    masteryContext.requiredModes && masteryContext.requiredModes.length > 0
      ? Array.from(new Set(masteryContext.requiredModes))
      : existingCycle?.requiredModes && existingCycle.requiredModes.length > 0
      ? existingCycle.requiredModes
      : [modeId];

  if (masteryContext.skipAllRemainingModes) {
    for (const reqMode of cycleRequiredModes) {
      const existingEntry = nextModeResults[reqMode];
      if (!existingEntry?.passed) {
        nextModeResults[reqMode] = {
          rating: 3,
          passed: true,
          skipped: true,
          hadFailure: Boolean(existingEntry?.hadFailure),
          failCount: existingEntry?.failCount ?? 0,
          at: now.toISOString(),
        };
      }
      if (!nextPassedQuizModes.includes(reqMode)) {
        nextPassedQuizModes = [...nextPassedQuizModes, reqMode].slice(0, 20);
      }
    }
  }

  const allModesCompletedToday = cycleRequiredModes.every(
    (m) => nextModeResults[m]?.passed === true
  );
  const allRequiredModesPassedHistory = cycleRequiredModes.every((m) =>
    nextPassedQuizModes.includes(m)
  );

  const aggregateRating = computeDailyAggregateRating(nextModeResults, cycleRequiredModes);
  const markedWeakByUser = Boolean(existingCycle?.markedWeakByUser);

  let nextCard: Card;
  let nextLastSuccessDay: string | null = current.lastSuccessDay ?? null;
  let nextSuccessDaysCount = Math.max(0, Number(current.successDaysCount ?? 0));
  let completedAt: string | null = null;
  let newStatus: LearningStatusLabel;

  if (allModesCompletedToday && aggregateRating >= 2) {
    // Commit ONE final FSRS transition from baseCard using the weighted aggregate across ALL tests.
    nextCard = computeCardTransitionFromBase(
      baseCard,
      aggregateRating,
      now,
      normalized,
      scheduler
    );
    completedAt = now.toISOString();

    if (markedWeakByUser) {
      // User explicitly flagged this word as weak today: answering well right now only proves
      // short-term recall, so keep it weak, do not count today as a mastery day, and re-test tomorrow.
      nextCard.due = new Date(now.getTime() + DAY_MS);
      nextCard.scheduled_days = 1;
      nextCard.state = State.Review;
      nextCard.learning_steps = 0;
      nextCard.difficulty = Math.min(10, Math.max(Number(nextCard.difficulty || 0), 6.5));
      nextLastSuccessDay = null;
      nextSuccessDaysCount = 0;
      newStatus = 'ضعيفة';
    } else {
      // Ensure graduated card moves to at least tomorrow so it clears today's queue across all modes.
      if (nextCard.due.getTime() <= endOfTodayMs) {
        const tomorrowDue = new Date(now.getTime() + DAY_MS);
        nextCard.due = tomorrowDue;
        nextCard.scheduled_days = Math.max(1, nextCard.scheduled_days || 1);
        nextCard.state = State.Review;
        nextCard.learning_steps = 0;
      }

      if (current.lastSuccessDay !== todayKey) {
        nextLastSuccessDay = todayKey;
        nextSuccessDaysCount += 1;
      } else {
        nextLastSuccessDay = todayKey;
        nextSuccessDaysCount = Math.max(1, nextSuccessDaysCount);
      }

      if (
        nextCard.state === State.Review &&
        nextSuccessDaysCount >= STRONG_MIN_DISTINCT_DAYS &&
        nextCard.scheduled_days >= STRONG_MIN_INTERVAL_DAYS &&
        allRequiredModesPassedHistory &&
        aggregateRating >= 3
      ) {
        newStatus = 'قوية';
      } else if (
        nextCard.state === State.Relearning ||
        (current.status === 'ضعيفة' && aggregateRating === 2) ||
        (aggregateRating === 2 && baseCard.state === State.Review && nextCard.difficulty >= 6.5)
      ) {
        newStatus = 'ضعيفة';
      } else {
        newStatus = 'قيد التعلم';
      }
    }
  } else {
    // Cycle is NOT complete yet (either modes remain or a mode failed and awaits retry).
    // Strictly preserve baseCard stability, difficulty, scheduled_days, reps, lapses, and state —
    // NO FSRS advancement and NO new success day until ALL required tests complete or are skipped.
    const keepTodayDueMs = Math.max(now.getTime() + 1000, endOfTodayMs - 5 * MINUTE_MS);
    nextCard = {
      ...baseCard,
      due: new Date(Math.min(endOfTodayMs, keepTodayDueMs)),
    };

    if (markedWeakByUser) {
      newStatus = 'ضعيفة';
    } else if (failedThisAttempt || aggregateRating === 1) {
      newStatus =
        current.status === 'قوية' ||
        current.status === 'ضعيفة' ||
        baseCard.state === State.Review ||
        newLapseCount >= 2
          ? 'ضعيفة'
          : 'قيد التعلم';
    } else if (current.status === 'ضعيفة') {
      newStatus = 'ضعيفة';
    } else {
      newStatus = 'قيد التعلم';
    }
  }

  const nextDailyCycle: DailyCycleState = {
    dayKey: todayKey,
    modeResults: nextModeResults,
    requiredModes: cycleRequiredModes,
    completedAt,
    baseCard: baseCardSnapshot,
    ...(markedWeakByUser ? { markedWeakByUser: true } : {}),
  };

  return {
    cardBefore,
    nextCard,
    nextDailyCycle,
    newStatus,
    firstLearnedDay,
    lastSuccessDay: nextLastSuccessDay,
    successDaysCount: nextSuccessDaysCount,
    passedQuizModes: nextPassedQuizModes,
    newReviewCount,
    newLapseCount,
  };
}

export function mapFsrsCardToStatus(card: Card, lastRating?: Rating): LearningStatusLabel {
  if (card.reps === 0 && card.state === State.New) {
    return 'غير متعلمة';
  }
  if (lastRating === Rating.Again || card.state === State.Relearning || card.lapses > card.reps / 2) {
    return 'ضعيفة';
  }
  if (card.state === State.Review && card.scheduled_days >= STRONG_MIN_INTERVAL_DAYS && card.reps >= 3) {
    return 'قوية';
  }
  return 'قيد التعلم';
}

export function scheduleNextReview(
  current: LearningState,
  rating: 1 | 2 | 3 | 4,
  now = new Date(),
  fsrsConfig?: Partial<FsrsUserConfig>,
  masteryContext?: MasteryTransitionContext
): {
  updatedState: LearningState;
  previousStatus: LearningStatusLabel;
  newStatus: LearningStatusLabel;
  nextIntervalLabel: string;
} {
  const evaluated = evaluateCardTransition(current, rating, now, fsrsConfig, masteryContext);

  return {
    previousStatus: current.status,
    newStatus: evaluated.newStatus,
    nextIntervalLabel:
      evaluated.nextDailyCycle && !evaluated.nextDailyCycle.completedAt
        ? 'قيد إكمال الاختبارات اليومية'
        : formatArabicInterval(evaluated.nextCard.due, now),
    updatedState: {
      ...current,
      status: evaluated.newStatus,
      nextReviewAt: evaluated.nextCard.due,
      fsrsData: serializeCard(evaluated.nextCard, evaluated.nextDailyCycle),
      reviewCount: evaluated.newReviewCount,
      lapseCount: evaluated.newLapseCount,
      firstLearnedDay: evaluated.firstLearnedDay,
      lastSuccessDay: evaluated.lastSuccessDay,
      successDaysCount: evaluated.successDaysCount,
      passedQuizModes: evaluated.passedQuizModes,
    },
  };
}

export function buildWeakMarkedLearningState(
  current: LearningState,
  now = new Date(),
  requiredModes?: string[]
): {
  updatedState: LearningState;
  previousStatus: LearningStatusLabel;
  newStatus: LearningStatusLabel;
  nextIntervalLabel: string;
} {
  const cardBefore = deserializeCard(current.fsrsData);
  const todayKey = getLocalDayKey(now);
  const endOfTodayMs = getEndOfTodayMs(now);
  const existingCycle = getActiveDailyCycle(current, todayKey);
  const alreadyCompletedToday = Boolean(existingCycle?.completedAt);
  const dueDate = alreadyCompletedToday
    ? new Date(now.getTime() + DAY_MS)
    : new Date(Math.min(endOfTodayMs, now.getTime()));

  const scheduler = buildFsrsScheduler(undefined, true);
  const againCard = scheduler.next(cardBefore, now, Rating.Again).card;
  const nextState = alreadyCompletedToday
    ? State.Review
    : cardBefore.state === State.New
    ? State.Learning
    : State.Relearning;
  const nextDifficulty = Math.min(10, Math.max(Number(againCard.difficulty || 0), 6.5));
  const nextStability =
    Number.isFinite(againCard.stability) && againCard.stability >= 0.01
      ? againCard.stability
      : 0.212;

  const nextCard: Card = {
    ...againCard,
    due: dueDate,
    scheduled_days: alreadyCompletedToday ? 1 : 0,
    learning_steps: 0,
    state: nextState,
    stability: nextStability,
    difficulty: nextDifficulty,
    last_review: now,
  };

  const cycleRequiredModes =
    requiredModes && requiredModes.length > 0
      ? Array.from(new Set(requiredModes))
      : existingCycle?.requiredModes && existingCycle.requiredModes.length > 0
      ? existingCycle.requiredModes
      : [];

  const nextDailyCycle: DailyCycleState = {
    dayKey: todayKey,
    modeResults: existingCycle?.modeResults ? { ...existingCycle.modeResults } : {},
    requiredModes: cycleRequiredModes,
    completedAt: existingCycle?.completedAt ?? null,
    baseCard: toBaseCardSnapshot(nextCard),
    markedWeakByUser: true,
  };

  const firstLearnedDay = current.firstLearnedDay || todayKey;
  const alreadyMarkedWeakToday = Boolean(existingCycle?.markedWeakByUser);

  return {
    previousStatus: current.status,
    newStatus: 'ضعيفة',
    nextIntervalLabel: alreadyCompletedToday
      ? 'غدًا (يوم) — تبقى ضعيفة للتذكير'
      : 'قيد إكمال الاختبارات (موسومة كضعيفة)',
    updatedState: {
      ...current,
      status: 'ضعيفة',
      nextReviewAt: dueDate,
      fsrsData: serializeCard(nextCard, nextDailyCycle),
      reviewCount: alreadyMarkedWeakToday ? current.reviewCount : current.reviewCount + 1,
      lapseCount: alreadyMarkedWeakToday ? current.lapseCount : current.lapseCount + 1,
      firstLearnedDay,
      lastSuccessDay: null,
      successDaysCount: 0,
      passedQuizModes: [],
    },
  };
}

export function deriveWordOverallStatus(statuses: LearningStatusLabel[]): LearningStatusLabel {
  if (statuses.length === 0) return 'غير متعلمة';
  if (statuses.every((s) => s === 'قوية')) return 'قوية';
  if (statuses.every((s) => s === 'غير متعلمة')) return 'غير متعلمة';
  if (statuses.some((s) => s === 'ضعيفة')) return 'ضعيفة';
  return 'قيد التعلم';
}

export function formatArabicInterval(due: Date, now: Date): string {
  const diffMs = Math.max(0, due.getTime() - now.getTime());
  const minutes = Math.round(diffMs / MINUTE_MS);
  if (minutes <= 1) return 'بعد دقيقة';
  if (minutes === 2) return 'بعد دقيقتين';
  if (minutes <= 10) return `بعد ${minutes} دقائق`;
  if (minutes < 60) return `بعد ${minutes} دقيقة`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) {
    if (hours === 1) return 'بعد ساعة';
    if (hours === 2) return 'بعد ساعتين';
    return hours <= 10 ? `بعد ${hours} ساعات` : `بعد ${hours} ساعة`;
  }
  const days = Math.min(MAX_REVIEW_INTERVAL_DAYS, Math.max(1, Math.round(diffMs / DAY_MS)));
  if (days === 1) return 'غدًا (يوم)';
  if (days === 2) return 'بعد يومين';
  if (days <= 10) return `بعد ${days} أيام`;
  return `بعد ${days} يومًا`;
}

export function previewReviewIntervals(
  current: LearningState,
  now = new Date(),
  fsrsConfig?: Partial<FsrsUserConfig>
): Record<1 | 2 | 3 | 4, string> {
  return {
    1: formatArabicInterval(evaluateCardTransition(current, 1, now, fsrsConfig).nextCard.due, now),
    2: formatArabicInterval(evaluateCardTransition(current, 2, now, fsrsConfig).nextCard.due, now),
    3: formatArabicInterval(evaluateCardTransition(current, 3, now, fsrsConfig).nextCard.due, now),
    4: formatArabicInterval(evaluateCardTransition(current, 4, now, fsrsConfig).nextCard.due, now),
  };
}

export function getStartOfTodayDate(now = new Date()): Date {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  return start;
}

export function getStartOfTodayMs(now = new Date()): number {
  return getStartOfTodayDate(now).getTime();
}

export function getEndOfTodayDate(now = new Date()): Date {
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);
  return end;
}

export function getEndOfTodayMs(now = new Date()): number {
  return getEndOfTodayDate(now).getTime();
}

export function getLearningStateDueMs(state?: LearningState): number {
  if (!state?.nextReviewAt) return 0;
  if (state.nextReviewAt instanceof Date) {
    return state.nextReviewAt.getTime();
  }
  if (typeof state.nextReviewAt === 'string') {
    const parsed = Date.parse(state.nextReviewAt);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  if (typeof (state.nextReviewAt as { toMillis?: () => number }).toMillis === 'function') {
    return (state.nextReviewAt as { toMillis: () => number }).toMillis();
  }
  return 0;
}

export function isLearningStateDueToday(state?: LearningState, now = new Date()): boolean {
  if (!state) return true;
  return getLearningStateDueMs(state) <= getEndOfTodayMs(now);
}

export function formatDueStatusArabic(
  state?: LearningState,
  now = new Date()
): {
  label: string;
  isScheduledReview: boolean;
  isOverdue: boolean;
  daysOverdue: number;
} {
  if (!state || state.reviewCount <= 0) {
    return {
      label: 'جديدة للتعلّم',
      isScheduledReview: false,
      isOverdue: false,
      daysOverdue: 0,
    };
  }

  const dueMs = getLearningStateDueMs(state);
  const dueDate = new Date(dueMs);
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);

  const startOfDueDay = new Date(dueDate);
  startOfDueDay.setHours(0, 0, 0, 0);

  const diffDays = Math.round((startOfToday.getTime() - startOfDueDay.getTime()) / DAY_MS);
  if (diffDays > 0) {
    return {
      label:
        diffDays === 1
          ? 'متأخرة يومًا واحدًا'
          : diffDays === 2
          ? 'متأخرة يومين'
          : diffDays <= 10
          ? `متأخرة ${diffDays} أيام`
          : `متأخرة ${diffDays} يومًا`,
      isScheduledReview: true,
      isOverdue: true,
      daysOverdue: diffDays,
    };
  }

  if (dueMs > getEndOfTodayMs(now)) {
    return {
      label: formatArabicInterval(dueDate, now),
      isScheduledReview: true,
      isOverdue: false,
      daysOverdue: 0,
    };
  }

  const activeCycle = getActiveDailyCycle(state, getLocalDayKey(now));
  if (activeCycle && !activeCycle.completedAt) {
    const doneCount = Object.values(activeCycle.modeResults).filter((r) => r.passed).length;
    const totalReq = activeCycle.requiredModes?.length ?? 0;
    return {
      label:
        totalReq > 0
          ? `قيد إكمال الاختبارات (${doneCount}/${totalReq})`
          : 'قيد إكمال الاختبارات اليومية',
      isScheduledReview: true,
      isOverdue: false,
      daysOverdue: 0,
    };
  }

  return {
    label: 'موعدها اليوم (FSRS)',
    isScheduledReview: true,
    isOverdue: false,
    daysOverdue: 0,
  };
}
