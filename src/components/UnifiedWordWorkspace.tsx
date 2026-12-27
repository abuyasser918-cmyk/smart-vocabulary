import {
  ArrowLeftRight,
  BookOpen,
  CalendarCheck,
  CheckSquare,
  Download,
  Eye,
  FileSpreadsheet,
  Filter,
  GraduationCap,
  Headphones,
  ListChecks,
  Loader2,
  PauseCircle,
  PlayCircle,
  Plus,
  Scale,
  Search,
  Square,
  Star,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getTargetFsrsLimits } from '../db/schemaMap';
import { formatFirestoreErrorForUser } from '../supabase/client';
import { exportWordsToExcelAsync } from '../services/excelService';
import {
  deriveWordOverallStatus,
  formatDueStatusArabic,
  getEndOfTodayMs,
  getLearningStateDueMs,
  getLocalDayKey,
} from '../services/fsrsService';
import { getMeaningMasteryProgress, type QuizModeId } from '../services/quizEngine';
import { TADHAKKUR_STATE_PATCHED_EVENT } from '../services/tadhakkurService';
import {
  fetchAllWordsForTarget,
  fetchTargetDailySessionPlan,
  fetchWordsPageForTarget,
  removeWordsFromTarget,
  toggleWordFavorite,
  type DailySessionPlanMeta,
} from '../services/vocabRepository';
import type {
  AppSettings,
  LearningState,
  LearningStatusLabel,
  PartOfSpeechLabel,
  TargetType,
  WordWithDetails,
} from '../types/vocab';
import { ArticleBadge, getArticleTheme, normalizeArticle } from './ArticleBadge';
import { ConfirmDialog } from './ConfirmDialog';
import { ExcelImportModal } from './ExcelImportModal';
import { PronounceButton } from './PronounceButton';
import { SmartWordModal } from './SmartWordModal';
import { StoryGeneratorModal, type StoryWordScope } from './StoryGeneratorModal';
import { StudyQuizModal, type QuizScopeOption } from './StudyQuizModal';
import { TodayReviewListModal } from './TodayReviewListModal';
import { TransferWordsModal } from './TransferWordsModal';
import { WordDetailsModal } from './WordDetailsModal';

interface UnifiedWordWorkspaceProps {
  userId: string;
  targetType: TargetType;
  targetId: string;
  targetName: string;
  settings: AppSettings;
  isStudying?: boolean;
  togglingStudying?: boolean;
  externalForceRefreshSeq?: number;
  externalReviewRefreshSeq?: number;
  onToggleStudying?: () => void;
  onDataChanged: (kind: 'words' | 'reviews') => void;
  onDailyPlanUpdated?: (meta: DailySessionPlanMeta) => void;
  onOpenGrammarLesson?: (lessonId: string) => void;
}

const POS_FILTER_OPTIONS: Array<{ value: 'all' | PartOfSpeechLabel; label: string }> = [
  { value: 'all', label: 'كل الأنواع' },
  { value: 'اسم', label: 'اسم' },
  { value: 'فعل', label: 'فعل' },
  { value: 'صفة', label: 'صفة' },
  { value: 'ظرف', label: 'ظرف' },
  { value: 'حرف_جر', label: 'حرف جر' },
  { value: 'ضمير', label: 'ضمير' },
  { value: 'أداة_ربط', label: 'أداة ربط' },
  { value: 'تعبير', label: 'تعبير' },
  { value: 'أخرى', label: 'أخرى' },
];

const STATUS_FILTER_OPTIONS: Array<{ value: 'all' | LearningStatusLabel; label: string }> = [
  { value: 'all', label: 'كل الحالات' },
  { value: 'غير متعلمة', label: 'غير متعلمة' },
  { value: 'قيد التعلم', label: 'قيد التعلم' },
  { value: 'ضعيفة', label: 'ضعيفة' },
  { value: 'قوية', label: 'قوية' },
];

export function UnifiedWordWorkspace({
  userId,
  targetType,
  targetId,
  targetName,
  settings,
  isStudying = true,
  togglingStudying = false,
  externalForceRefreshSeq = 0,
  externalReviewRefreshSeq = 0,
  onToggleStudying,
  onDataChanged,
  onDailyPlanUpdated,
  onOpenGrammarLesson,
}: UnifiedWordWorkspaceProps) {
  const [words, setWords] = useState<WordWithDetails[]>([]);
  const [nextOffset, setNextOffset] = useState<number>(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadingAllForFilter, setLoadingAllForFilter] = useState(false);
  const [dailyPlanMeta, setDailyPlanMeta] = useState<DailySessionPlanMeta | null>(null);
  const [loadingPlan, setLoadingPlan] = useState(false);
  const loadedCountRef = useRef(25);
  loadedCountRef.current = Math.max(25, words.length);

  // Search & Filters (Proposal 2 & 3)
  const [searchQuery, setSearchQuery] = useState('');
  const [posFilter, setPosFilter] = useState<'all' | PartOfSpeechLabel>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | LearningStatusLabel>('all');
  const [articleFilter, setArticleFilter] = useState<'all' | 'der' | 'die' | 'das' | 'plural'>('all');
  const [favoriteOnly, setFavoriteOnly] = useState(false);

  const [selectedWordIds, setSelectedWordIds] = useState<Set<string>>(new Set());

  const [showAddModal, setShowAddModal] = useState(false);
  const [showExcelModal, setShowExcelModal] = useState(() => {
    if (typeof window !== 'undefined') {
      try {
        return localStorage.getItem('smart_vocab_excel_modal_target') === `${targetType}:${targetId}`;
      } catch {
        return false;
      }
    }
    return false;
  });
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const [quizInitialScope, setQuizInitialScope] = useState<QuizScopeOption>('daily');
  const [quizInitialMode, setQuizInitialMode] = useState<QuizModeId | null>(null);
  const [storyOpen, setStoryOpen] = useState(false);
  const [storyInitialScope, setStoryInitialScope] = useState<StoryWordScope>('all');
  const [todayListOpen, setTodayListOpen] = useState(false);
  const [activeDetailsItem, setActiveDetailsItem] = useState<WordWithDetails | null>(null);

  const [confirmDeleteIds, setConfirmDeleteIds] = useState<string[] | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error' | 'warn'; text: string } | null>(null);

  const onDailyPlanUpdatedRef = useRef(onDailyPlanUpdated);
  onDailyPlanUpdatedRef.current = onDailyPlanUpdated;

  const targetKey = `${userId}::${targetType}::${targetId}`;
  const {
    newWordsPerDay: targetNewWordsPerDay,
    sessionMaxQuestions: targetSessionMaxQuestions,
  } = getTargetFsrsLimits(settings.fsrsConfig, targetType);
  const loadedTargetKeyRef = useRef<string>('');
  const allTargetItemsRef = useRef<WordWithDetails[] | null>(null);
  const quotaStateRef = useRef<{ newMeaningIds: Set<string>; reviewedMeaningIds: Set<string> } | null>(
    null
  );
  const workspaceReqIdRef = useRef<number>(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const modalKey = `${targetType}:${targetId}`;
      if (showExcelModal) {
        localStorage.setItem('smart_vocab_excel_modal_target', modalKey);
      } else if (localStorage.getItem('smart_vocab_excel_modal_target') === modalKey) {
        localStorage.removeItem('smart_vocab_excel_modal_target');
      }
    } catch {
      // Ignore storage errors
    }
  }, [showExcelModal, targetType, targetId]);

  const loadWorkspace = useCallback(
    async (opts?: {
      silent?: boolean;
      showAll?: boolean;
      forceRefresh?: boolean;
      reuseCachedItems?: boolean;
    }) => {
      const targetChanged = loadedTargetKeyRef.current !== targetKey;
      if (targetChanged) {
        loadedTargetKeyRef.current = targetKey;
        allTargetItemsRef.current = null;
        quotaStateRef.current = null;
        setDailyPlanMeta(null);
      }

      const reqId = ++workspaceReqIdRef.current;
      const canReuseItems = Boolean(
        !opts?.forceRefresh && !targetChanged && allTargetItemsRef.current !== null
      );

      if (!opts?.silent && !canReuseItems) {
        setLoading(true);
      }
      if (isStudying) {
        setLoadingPlan(true);
      }

      try {
        if (isStudying) {
          const preloadedItems =
            canReuseItems && allTargetItemsRef.current ? allTargetItemsRef.current : undefined;
          const preloadedQuotaState =
            canReuseItems && !opts?.reuseCachedItems && quotaStateRef.current
              ? quotaStateRef.current
              : undefined;

          const plan = await fetchTargetDailySessionPlan({
            userId,
            targetType,
            targetId,
            newWordsPerDay: targetNewWordsPerDay,
            sessionMaxQuestions: targetSessionMaxQuestions,
            withConjugations: false,
            preloadedItems,
            preloadedQuotaState,
          });
          if (reqId !== workspaceReqIdRef.current) return;

          allTargetItemsRef.current = plan.allItemsRaw;
          quotaStateRef.current = plan.quotaState;
          setDailyPlanMeta(plan.meta);
          onDailyPlanUpdatedRef.current?.(plan.meta);

          const visibleCount = opts?.showAll
            ? plan.allItemsRaw.length
            : opts?.silent || canReuseItems
            ? Math.max(25, loadedCountRef.current)
            : 25;
          const visibleItems = opts?.showAll
            ? plan.allItemsRaw
            : plan.allItemsRaw.slice(0, visibleCount);

          setWords(visibleItems);
          setNextOffset(visibleItems.length);
          setHasMore(!opts?.showAll && plan.allItemsRaw.length > visibleItems.length);
          if (targetChanged || (opts?.forceRefresh && !opts?.silent)) {
            setSelectedWordIds(new Set());
          }
          setActiveDetailsItem((prev) =>
            prev ? plan.allItemsRaw.find((i) => i.word.id === prev.word.id) ?? prev : null
          );
          return;
        }

        setDailyPlanMeta(null);

        if (canReuseItems && allTargetItemsRef.current) {
          const all = allTargetItemsRef.current;
          const visibleCount = opts?.showAll
            ? all.length
            : Math.max(25, loadedCountRef.current);
          const visibleItems = opts?.showAll ? all : all.slice(0, visibleCount);
          setWords(visibleItems);
          setNextOffset(visibleItems.length);
          setHasMore(!opts?.showAll && all.length > visibleItems.length);
          setActiveDetailsItem((prev) =>
            prev ? all.find((i) => i.word.id === prev.word.id) ?? prev : null
          );
          return;
        }

        const all = await fetchAllWordsForTarget({
          userId,
          targetType,
          targetId,
          withConjugations: false,
        });
        if (reqId !== workspaceReqIdRef.current) return;

        allTargetItemsRef.current = all;
        setWords(all);
        setNextOffset(all.length);
        setHasMore(false);
        if (targetChanged || (opts?.forceRefresh && !opts?.silent)) {
          setSelectedWordIds(new Set());
        }
        setActiveDetailsItem((prev) =>
          prev ? all.find((i) => i.word.id === prev.word.id) ?? prev : null
        );
      } catch (err) {
        if (reqId !== workspaceReqIdRef.current) return;
        setFeedback({
          type: 'error',
          text: formatFirestoreErrorForUser(err, 'تعذر تحميل قائمة الكلمات.'),
        });
      } finally {
        if (reqId === workspaceReqIdRef.current) {
          setLoading(false);
          setLoadingPlan(false);
        }
      }
    },
    [
      targetKey,
      userId,
      targetType,
      targetId,
      isStudying,
      targetNewWordsPerDay,
      targetSessionMaxQuestions,
    ]
  );

  useEffect(() => {
    void loadWorkspace();
  }, [loadWorkspace]);

  const lastExternalForceSeqRef = useRef(externalForceRefreshSeq);
  const lastExternalReviewSeqRef = useRef(externalReviewRefreshSeq);

  useEffect(() => {
    if (externalForceRefreshSeq === lastExternalForceSeqRef.current) return;
    lastExternalForceSeqRef.current = externalForceRefreshSeq;
    lastExternalReviewSeqRef.current = externalReviewRefreshSeq;
    void loadWorkspace({ silent: true, forceRefresh: true });
  }, [externalForceRefreshSeq, externalReviewRefreshSeq, loadWorkspace]);

  useEffect(() => {
    if (externalReviewRefreshSeq === lastExternalReviewSeqRef.current) return;
    lastExternalReviewSeqRef.current = externalReviewRefreshSeq;
    void loadWorkspace({ silent: true, reuseCachedItems: true });
  }, [externalReviewRefreshSeq, loadWorkspace]);

  const handleItemsSavedInTarget = useCallback(
    async (msg: string, savedItems?: WordWithDetails[]) => {
      setFeedback({ type: 'success', text: msg });

      if (savedItems === undefined) {
        void loadWorkspace({ showAll: true, forceRefresh: true });
        onDataChanged('words');
        return;
      }

      if (savedItems.length === 0) {
        return;
      }

      if (allTargetItemsRef.current === null) {
        void loadWorkspace({ showAll: true, forceRefresh: true });
        onDataChanged('words');
        return;
      }

      const nextList = [...allTargetItemsRef.current];
      const indexByWordId = new Map<string, number>();
      nextList.forEach((entry, idx) => indexByWordId.set(entry.word.id, idx));

      for (const saved of savedItems) {
        const existingIdx = indexByWordId.get(saved.word.id);
        if (existingIdx !== undefined) {
          const prevEntry = nextList[existingIdx];
          nextList[existingIdx] = {
            ...saved,
            conjugations: {
              ...prevEntry.conjugations,
              ...saved.conjugations,
            },
          };
        } else {
          indexByWordId.set(saved.word.id, nextList.length);
          nextList.push(saved);
        }
      }

      allTargetItemsRef.current = nextList;
      setWords(nextList);
      setNextOffset(nextList.length);
      setHasMore(false);
      setActiveDetailsItem((prev) =>
        prev ? nextList.find((i) => i.word.id === prev.word.id) ?? prev : null
      );
      onDataChanged('words');

      if (isStudying) {
        const reqId = ++workspaceReqIdRef.current;
        try {
          const plan = await fetchTargetDailySessionPlan({
            userId,
            targetType,
            targetId,
            newWordsPerDay: targetNewWordsPerDay,
            sessionMaxQuestions: targetSessionMaxQuestions,
            withConjugations: false,
            preloadedItems: nextList,
            preloadedQuotaState: quotaStateRef.current ?? undefined,
          });
          if (reqId !== workspaceReqIdRef.current) return;
          quotaStateRef.current = plan.quotaState;
          setDailyPlanMeta(plan.meta);
          onDailyPlanUpdatedRef.current?.(plan.meta);
        } catch {
          // Non-fatal: words are already saved and shown in memory
        }
      }
    },
    [
      loadWorkspace,
      onDataChanged,
      isStudying,
      userId,
      targetType,
      targetId,
      targetNewWordsPerDay,
      targetSessionMaxQuestions,
    ]
  );

  useEffect(() => {
    const applyPatch = (items: WordWithDetails[], meaningId: string, updatedState: LearningState) =>
      items.map((item) => {
        if (!item.meanings.some((m) => m.id === meaningId)) return item;
        const nextMeanings = item.meanings.map((m) =>
          m.id === meaningId ? { ...m, learningStatus: updatedState.status } : m
        );
        return {
          ...item,
          meanings: nextMeanings,
          learningStates: {
            ...item.learningStates,
            [meaningId]: updatedState,
          },
          overallStatus: deriveWordOverallStatus(nextMeanings.map((m) => m.learningStatus)),
        };
      });

    const onStatePatched = (event: Event) => {
      const detail = (
        event as CustomEvent<{ meaningId?: string; updatedState?: LearningState }>
      ).detail;
      if (!detail?.meaningId || !detail.updatedState) return;
      const { meaningId, updatedState } = detail;

      quotaStateRef.current = null;
      if (allTargetItemsRef.current) {
        allTargetItemsRef.current = applyPatch(allTargetItemsRef.current, meaningId, updatedState);
      }
      setWords((prev) => applyPatch(prev, meaningId, updatedState));
      setActiveDetailsItem((prev) => {
        if (!prev || !prev.meanings.some((m) => m.id === meaningId)) return prev;
        return applyPatch([prev], meaningId, updatedState)[0];
      });
    };

    window.addEventListener(TADHAKKUR_STATE_PATCHED_EVENT, onStatePatched as EventListener);
    return () => {
      window.removeEventListener(TADHAKKUR_STATE_PATCHED_EVENT, onStatePatched as EventListener);
    };
  }, []);

  const handleLoadQuizItems = useCallback(
    async (scope: QuizScopeOption): Promise<WordWithDetails[]> => {
      const plan = await fetchTargetDailySessionPlan({
        userId,
        targetType,
        targetId,
        newWordsPerDay: targetNewWordsPerDay,
        sessionMaxQuestions: targetSessionMaxQuestions,
        withConjugations: true,
        preloadedItems: allTargetItemsRef.current ?? undefined,
        preloadedQuotaState: quotaStateRef.current ?? undefined,
      });
      allTargetItemsRef.current = plan.allItemsRaw;
      quotaStateRef.current = plan.quotaState;
      setDailyPlanMeta(plan.meta);
      onDailyPlanUpdatedRef.current?.(plan.meta);

      const mergeAndOrder = (primary: WordWithDetails[], extra: WordWithDetails[]) => {
        if (extra.length === 0) return primary;
        const orderByMeaningId = new Map<string, number>();
        let idx = 0;
        for (const raw of plan.allItemsRaw) {
          for (const m of raw.meanings) {
            if (!orderByMeaningId.has(m.id)) orderByMeaningId.set(m.id, idx++);
          }
        }
        const seen = new Set<string>();
        const merged: WordWithDetails[] = [];
        for (const entry of [...primary, ...extra]) {
          const key = entry.meanings[0]?.id ?? entry.word.id;
          if (seen.has(key)) continue;
          seen.add(key);
          merged.push(entry);
        }
        merged.sort((a, b) => {
          const aIdx = orderByMeaningId.get(a.meanings[0]?.id ?? '') ?? Number.MAX_SAFE_INTEGER;
          const bIdx = orderByMeaningId.get(b.meanings[0]?.id ?? '') ?? Number.MAX_SAFE_INTEGER;
          return aIdx - bIdx;
        });
        return merged;
      };

      if (scope === 'daily') {
        return mergeAndOrder(plan.dailyItems, plan.completedTodayItems ?? []);
      }
      if (scope === 'due') {
        return mergeAndOrder(plan.scheduledOnlyItems, plan.completedReviewTodayItems ?? []);
      }
      if (scope === 'new') {
        const todayKey = getLocalDayKey();
        const pendingOrPartialNew = plan.dailyItems.filter((item) => {
          const m = item.meanings[0];
          if (!m) return false;
          const ls = item.learningStates[m.id];
          return (
            !ls ||
            ls.reviewCount <= 0 ||
            ls.firstLearnedDay === todayKey ||
            plan.quotaState.newMeaningIds.has(m.id)
          );
        });
        return mergeAndOrder(pendingOrPartialNew, plan.completedNewTodayItems ?? []);
      }
      if (scope === 'all') {
        return plan.allRespectingQuotaItems;
      }
      if (scope === 'selected' && selectedWordIds.size > 0) {
        return plan.allItemsRaw.filter((item) => selectedWordIds.has(item.word.id));
      }
      if (scope === 'weak') {
        return plan.allItemsRaw
          .map((item) => {
            const weakMeanings = item.meanings.filter((m) => m.learningStatus === 'ضعيفة');
            if (weakMeanings.length > 0) {
              return { ...item, meanings: weakMeanings };
            }
            return item.overallStatus === 'ضعيفة' ? item : null;
          })
          .filter((x): x is WordWithDetails => Boolean(x));
      }
      if (scope === 'favorite') {
        return plan.allItemsRaw.filter((item) => Boolean(item.word.isFavorite));
      }
      return plan.dailyItems;
    },
    [
      userId,
      targetType,
      targetId,
      targetNewWordsPerDay,
      targetSessionMaxQuestions,
      selectedWordIds,
    ]
  );

  const handleLoadMore = async () => {
    if (!hasMore || loadingMore) return;
    if (allTargetItemsRef.current) {
      const all = allTargetItemsRef.current;
      const endOffset = Math.min(all.length, nextOffset + 25);
      setWords(all.slice(0, endOffset));
      setNextOffset(endOffset);
      setHasMore(endOffset < all.length);
      return;
    }

    setLoadingMore(true);
    try {
      const res = await fetchWordsPageForTarget({
        userId,
        targetType,
        targetId,
        pageSize: 25,
        cursorOffset: nextOffset,
      });
      setWords((prev) => {
        const existingIds = new Set(prev.map((w) => w.word.id));
        const appended = res.items.filter((item) => !existingIds.has(item.word.id));
        const merged = [...prev, ...appended];
        if (!res.hasMore) {
          allTargetItemsRef.current = merged;
        }
        return merged;
      });
      setNextOffset(res.nextOffset);
      setHasMore(res.hasMore);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: formatFirestoreErrorForUser(err, 'تعذر تحميل المزيد من الكلمات.'),
      });
    } finally {
      setLoadingMore(false);
    }
  };

  const handleLoadAllForFiltering = async () => {
    if (allTargetItemsRef.current) {
      const all = allTargetItemsRef.current;
      setWords(all);
      setNextOffset(all.length);
      setHasMore(false);
      return;
    }

    setLoadingAllForFilter(true);
    try {
      const all = await fetchAllWordsForTarget({
        userId,
        targetType,
        targetId,
        withConjugations: false,
      });
      allTargetItemsRef.current = all;
      setWords(all);
      setNextOffset(all.length);
      setHasMore(false);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: formatFirestoreErrorForUser(err, 'تعذر تحميل جميع الكلمات للفلترة.'),
      });
    } finally {
      setLoadingAllForFilter(false);
    }
  };

  const hasActiveFilter =
    searchQuery.trim().length > 0 ||
    posFilter !== 'all' ||
    statusFilter !== 'all' ||
    articleFilter !== 'all' ||
    favoriteOnly;

  const filteredWords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return words.filter((item) => {
      if (posFilter !== 'all' && item.word.partOfSpeech !== posFilter) return false;
      if (statusFilter !== 'all' && item.overallStatus !== statusFilter) return false;
      if (articleFilter !== 'all') {
        const norm = normalizeArticle(item.word.article);
        if (norm !== articleFilter) return false;
      }
      if (favoriteOnly && !item.word.isFavorite) return false;
      if (!q) return true;
      if (item.word.germanWord.toLowerCase().includes(q)) return true;
      if (item.word.baseWord.toLowerCase().includes(q)) return true;
      return item.meanings.some((m) => m.arabicTranslation.toLowerCase().includes(q));
    });
  }, [words, searchQuery, posFilter, statusFilter, articleFilter, favoriteOnly]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setPosFilter('all');
    setStatusFilter('all');
    setArticleFilter('all');
    setFavoriteOnly(false);
  };

  const handleExportExcel = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const allWords =
        allTargetItemsRef.current ??
        (await fetchAllWordsForTarget({
          userId,
          targetType,
          targetId,
          withConjugations: false,
        }));
      if (!allTargetItemsRef.current) {
        allTargetItemsRef.current = allWords;
      }
      if (allWords.length === 0) {
        setFeedback({ type: 'warn', text: 'لا توجد كلمات لتصديرها في هذه الوجهة.' });
        return;
      }
      const { wordCount: count, mode } = await exportWordsToExcelAsync(allWords, targetName);
      setFeedback({
        type: 'success',
        text:
          mode === 'shared'
            ? `تم تصدير ${count} كلمة وفتح نافذة المشاركة/الحفظ (Documents/SmartVocabulary).`
            : `تم تصدير ${count} كلمة إلى ملف Excel بنجاح.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: formatFirestoreErrorForUser(err, 'تعذر تصدير الكلمات إلى Excel.'),
      });
    } finally {
      setExporting(false);
    }
  };

  const handleToggleFavorite = async (item: WordWithDetails) => {
    const nextFav = !item.word.isFavorite;
    if (allTargetItemsRef.current) {
      allTargetItemsRef.current = allTargetItemsRef.current.map((entry) =>
        entry.word.id === item.word.id
          ? { ...entry, word: { ...entry.word, isFavorite: nextFav } }
          : entry
      );
    }
    setWords((prev) =>
      prev.map((entry) =>
        entry.word.id === item.word.id
          ? { ...entry, word: { ...entry.word, isFavorite: nextFav } }
          : entry
      )
    );
    setActiveDetailsItem((prev) =>
      prev && prev.word.id === item.word.id
        ? { ...prev, word: { ...prev.word, isFavorite: nextFav } }
        : prev
    );

    try {
      await toggleWordFavorite(item.word.id, nextFav);
    } catch (err) {
      // Rollback on failure
      if (allTargetItemsRef.current) {
        allTargetItemsRef.current = allTargetItemsRef.current.map((entry) =>
          entry.word.id === item.word.id
            ? { ...entry, word: { ...entry.word, isFavorite: !nextFav } }
            : entry
        );
      }
      setWords((prev) =>
        prev.map((entry) =>
          entry.word.id === item.word.id
            ? { ...entry, word: { ...entry.word, isFavorite: !nextFav } }
            : entry
        )
      );
      setActiveDetailsItem((prev) =>
        prev && prev.word.id === item.word.id
          ? { ...prev, word: { ...prev.word, isFavorite: !nextFav } }
          : prev
      );
      setFeedback({
        type: 'error',
        text: formatFirestoreErrorForUser(err, 'تعذر تحديث حالة المفضلة.'),
      });
    }
  };

  const toggleSelectOne = (wordId: string) => {
    setSelectedWordIds((prev) => {
      const next = new Set(prev);
      if (next.has(wordId)) next.delete(wordId);
      else next.add(wordId);
      return next;
    });
  };

  const handleSelectAll = () => {
    setSelectedWordIds(new Set(filteredWords.map((w) => w.word.id)));
  };

  const handleClearSelection = () => {
    setSelectedWordIds(new Set());
  };

  const removeWordIdsInMemory = useCallback(
    async (wordIdsToRemove: string[]) => {
      if (wordIdsToRemove.length === 0) return;
      const removeSet = new Set(wordIdsToRemove);

      setSelectedWordIds((prev) => {
        const next = new Set(prev);
        for (const id of removeSet) next.delete(id);
        return next;
      });
      setActiveDetailsItem((prev) => (prev && removeSet.has(prev.word.id) ? null : prev));

      if (allTargetItemsRef.current === null) {
        void loadWorkspace({ forceRefresh: true });
        onDataChanged('words');
        return;
      }

      const nextAll = allTargetItemsRef.current.filter((w) => !removeSet.has(w.word.id));
      allTargetItemsRef.current = nextAll;

      const nextVisible = hasMore
        ? nextAll.slice(0, Math.max(25, loadedCountRef.current))
        : nextAll;
      setWords(nextVisible);
      setNextOffset(nextVisible.length);
      setHasMore(hasMore && nextAll.length > nextVisible.length);
      onDataChanged('words');

      if (isStudying) {
        const reqId = ++workspaceReqIdRef.current;
        try {
          const plan = await fetchTargetDailySessionPlan({
            userId,
            targetType,
            targetId,
            newWordsPerDay: targetNewWordsPerDay,
            sessionMaxQuestions: targetSessionMaxQuestions,
            withConjugations: false,
            preloadedItems: nextAll,
            preloadedQuotaState: quotaStateRef.current ?? undefined,
          });
          if (reqId !== workspaceReqIdRef.current) return;
          quotaStateRef.current = plan.quotaState;
          setDailyPlanMeta(plan.meta);
          onDailyPlanUpdatedRef.current?.(plan.meta);
        } catch {
          // Non-fatal: items are already removed from view
        }
      }
    },
    [
      hasMore,
      isStudying,
      loadWorkspace,
      onDataChanged,
      targetNewWordsPerDay,
      targetSessionMaxQuestions,
      targetId,
      targetType,
      userId,
    ]
  );

  const handleConfirmDelete = async () => {
    if (!confirmDeleteIds || confirmDeleteIds.length === 0) return;
    const idsToDelete = [...confirmDeleteIds];
    setDeleting(true);
    try {
      const res = await removeWordsFromTarget({
        userId,
        targetType,
        targetId,
        wordIds: idsToDelete,
      });
      setConfirmDeleteIds(null);
      setFeedback({
        type: 'success',
        text: `تمت إزالة ${res.unlinkedCount} كلمة من ${targetName}.`,
      });
      await removeWordIdsInMemory(idsToDelete);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: formatFirestoreErrorForUser(err, 'تعذر حذف الكلمات المحددة.'),
      });
    } finally {
      setDeleting(false);
    }
  };

  const getStatusColorClass = (status: string) => {
    if (status === 'قوية') return 'text-emerald-700 dark:text-emerald-400';
    if (status === 'ضعيفة') return 'text-rose-700 dark:text-rose-400';
    if (status === 'قيد التعلم') return 'text-amber-700 dark:text-amber-400';
    return 'text-slate-500 dark:text-slate-400';
  };

  return (
    <div className="space-y-3">
      {feedback ? (
        <div
          className={`p-3.5 rounded-lg border text-sm flex items-center justify-between gap-3 ${
            feedback.type === 'error'
              ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300'
              : feedback.type === 'warn'
              ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300'
              : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
          }`}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs underline shrink-0"
          >
            إخفاء
          </button>
        </div>
      ) : null}

      {/* Smart Daily Plan Banner (or Paused Banner when not yet active for study) */}
      {!isStudying ? (
        <div className="bg-slate-50 dark:bg-slate-900/90 border border-amber-200 dark:border-amber-900/70 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100">
              <PauseCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>
                هذا ال{targetType} مؤجل / غير مفعّل للمذاكرة حاليًا
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              كلماته محفوظة ويمكنك الإضافة أو الاستيراد بحرية، ولن تدخل في خطة اليوم أو إحصائيات ومراجعات «الرئيسية» حتى تبدأ مذاكرته.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            {words.length > 0 ? (
              <button
                type="button"
                onClick={() => setTodayListOpen(true)}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#111827] dark:text-slate-100 bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-700 hover:border-[#2563EB] hover:text-[#2563EB] dark:hover:text-blue-400 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <ListChecks className="w-3.5 h-3.5 text-[#2563EB] dark:text-blue-400" />
                <span>قائمة مراجعة اليوم</span>
              </button>
            ) : null}
            {onToggleStudying ? (
              <button
                type="button"
                disabled={togglingStudying}
                onClick={onToggleStudying}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                {togglingStudying ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <PlayCircle className="w-3.5 h-3.5" />
                )}
                <span>تفعيل وبدء المذاكرة الآن</span>
              </button>
            ) : null}
          </div>
        </div>
      ) : dailyPlanMeta && dailyPlanMeta.totalTargetMeanings > 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#111827] dark:text-slate-100">
              <CalendarCheck className="w-4 h-4 text-[#2563EB] dark:text-blue-400 shrink-0" />
              <span>خطة اليوم المستقلة — {targetName} (FSRS)</span>
              {loadingPlan ? <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-400" /> : null}
            </div>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 font-mono-num">
              <span>
                مراجعات خطة اليوم:{' '}
                <strong className="text-slate-900 dark:text-slate-100">
                  {dailyPlanMeta.scheduledInTodayPlanCount}
                </strong>
                {dailyPlanMeta.carriedOverReviewCount > 0 ? (
                  <span className="text-rose-600 dark:text-rose-400 font-semibold">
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
                <strong className="text-slate-900 dark:text-slate-100">
                  {dailyPlanMeta.availableNewTodayCount}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                الجديدة اليوم: {dailyPlanMeta.usedTodayGlobalCount} / {dailyPlanMeta.newWordsPerDay}
              </span>
            </div>
            {dailyPlanMeta.deferredBacklogReviewCount > 0 ? (
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                تتبقى {dailyPlanMeta.deferredBacklogReviewCount} مراجعة مرحّلة للأيام القادمة دون إسقاط أو تراكم للحصص (أو اختر «المراجعات المستحقة فقط» للمراجعة الإضافية).
              </p>
            ) : null}
            {dailyPlanMeta.remainingNewQuota === 0 && dailyPlanMeta.totalUnlearnedInTarget > 0 ? (
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                اكتملت الحصة الجديدة لليوم؛ تتبقى {dailyPlanMeta.totalUnlearnedInTarget} كلمة غير متعلمة تُرحَّل تلقائيًا وفق تقدمك الفعلي دون تجاوز الحد اليومي.
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setTodayListOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#111827] dark:text-slate-100 bg-slate-50 dark:bg-slate-950 border border-[#E2E8F0] dark:border-slate-700 hover:border-[#2563EB] hover:text-[#2563EB] dark:hover:text-blue-400 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <ListChecks className="w-3.5 h-3.5 text-[#2563EB] dark:text-blue-400" />
              <span>
                قائمة مراجعة اليوم ({dailyPlanMeta.totalDailyQueueCount})
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setQuizInitialScope('daily');
                setQuizInitialMode(null);
                setQuizOpen(true);
              }}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>
                {dailyPlanMeta.totalDailyQueueCount > 0
                  ? `بدء جلسة اليوم (${dailyPlanMeta.totalDailyQueueCount})`
                  : 'خطة اليوم مكتملة'}
              </span>
            </button>
          </div>
        </div>
      ) : null}

      {/* Unified Toolbar */}
      <div className="bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-xl p-3 space-y-2.5">
        <div className="flex flex-col lg:flex-row gap-2.5 items-stretch lg:items-center justify-between">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث عن كلمة بالألمانية أو العربية..."
              className="w-full pr-8 pl-3 py-1.5 text-xs sm:text-sm bg-slate-50 dark:bg-slate-950 border border-[#E2E8F0] dark:border-slate-800 rounded-lg text-[#111827] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>إضافة كلمة</span>
            </button>
            <button
              type="button"
              onClick={() => setShowExcelModal(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-[#111827] dark:text-slate-200 bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-700 hover:border-[#059669] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-[#059669] dark:text-emerald-400" />
              <span>استيراد من Excel</span>
            </button>
            <button
              type="button"
              disabled={words.length === 0 || exporting}
              onClick={() => void handleExportExcel()}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-[#111827] dark:text-slate-200 bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-700 hover:border-[#2563EB] disabled:opacity-45 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {exporting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#2563EB]" />
              ) : (
                <Download className="w-3.5 h-3.5 text-[#2563EB] dark:text-blue-400" />
              )}
              <span>تصدير Excel</span>
            </button>
            <button
              type="button"
              disabled={words.length === 0}
              onClick={() => {
                setStoryInitialScope('all');
                setStoryOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-[#059669] dark:text-emerald-200 bg-[#ECFDF5] dark:bg-emerald-950/40 border border-[#A7F3D0] dark:border-emerald-800 hover:border-[#059669] disabled:opacity-45 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>قصة من الكلمات</span>
            </button>
            <button
              type="button"
              disabled={words.length === 0}
              onClick={() => {
                setQuizInitialScope('daily');
                setQuizInitialMode(null);
                setQuizOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-white bg-[#111827] hover:bg-slate-800 dark:bg-[#2563EB] dark:hover:bg-blue-700 disabled:opacity-45 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>اختبار ومراجعة</span>
            </button>
          </div>
        </div>

        {/* Filters Row */}
        {words.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
            <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
              <Filter className="w-3.5 h-3.5" />
              <span>تصفية:</span>
            </span>

            <select
              value={posFilter}
              onChange={(e) => setPosFilter(e.target.value as 'all' | PartOfSpeechLabel)}
              aria-label="تصفية حسب نوع الكلمة"
              className="px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-800 dark:text-slate-200"
            >
              {POS_FILTER_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | LearningStatusLabel)}
              aria-label="تصفية حسب حالة التعلم"
              className="px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-800 dark:text-slate-200"
            >
              {STATUS_FILTER_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <select
              value={articleFilter}
              onChange={(e) =>
                setArticleFilter(e.target.value as 'all' | 'der' | 'die' | 'das' | 'plural')
              }
              aria-label="تصفية حسب أداة التعريف"
              className="px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-800 dark:text-slate-200"
            >
              <option value="all">كل الأدوات</option>
              <option value="der">der (مذكر · أزرق)</option>
              <option value="die">die (مؤنث · أحمر)</option>
              <option value="das">das (محايد · أخضر)</option>
              <option value="plural">die Plural (جمع · برتقالي)</option>
            </select>

            <button
              type="button"
              onClick={() => setFavoriteOnly((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                favoriteOnly
                  ? 'border-amber-400 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:border-amber-400'
              }`}
            >
              <Star className={`w-3.5 h-3.5 ${favoriteOnly ? 'fill-amber-500 text-amber-500' : ''}`} />
              <span>المفضلة فقط</span>
            </button>

            {hasActiveFilter ? (
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-2.5 py-1.5 text-xs font-medium text-sky-700 dark:text-sky-400 hover:underline whitespace-nowrap"
              >
                مسح الفلاتر
              </button>
            ) : null}

            {hasActiveFilter && hasMore ? (
              <button
                type="button"
                disabled={loadingAllForFilter}
                onClick={() => void handleLoadAllForFiltering()}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 rounded-lg whitespace-nowrap"
              >
                {loadingAllForFilter ? <Loader2 className="w-3 h-3 animate-spin" /> : null}
                <span>تطبيق على كل الكلمات</span>
              </button>
            ) : null}
          </div>
        ) : null}

        {/* Selection Bar */}
        {words.length > 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleSelectAll}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md whitespace-nowrap"
              >
                <CheckSquare className="w-3.5 h-3.5" />
                <span>تحديد الكل</span>
              </button>
              <button
                type="button"
                onClick={handleClearSelection}
                disabled={selectedWordIds.size === 0}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md disabled:opacity-40 whitespace-nowrap"
              >
                <Square className="w-3.5 h-3.5" />
                <span>إلغاء التحديد</span>
              </button>
              {selectedWordIds.size > 0 ? (
                <span className="text-slate-500 dark:text-slate-400 font-mono-num">
                  المحدد: {selectedWordIds.size}
                </span>
              ) : null}
            </div>

            {selectedWordIds.size > 0 ? (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setStoryInitialScope('selected');
                    setStoryOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-teal-800 dark:text-teal-200 bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 hover:border-teal-500 rounded-lg whitespace-nowrap"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>قصة بالمحدد ({selectedWordIds.size})</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setQuizInitialScope('selected');
                    setQuizInitialMode('listening_dictation');
                    setQuizOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-sky-800 dark:text-sky-200 bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 hover:border-sky-500 rounded-lg whitespace-nowrap"
                >
                  <Headphones className="w-3.5 h-3.5" />
                  <span>استماع وإملاء ({selectedWordIds.size})</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setQuizInitialScope('selected');
                    setQuizInitialMode('grammar_cases');
                    setQuizOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-violet-800 dark:text-violet-200 bg-violet-50 dark:bg-violet-950/40 border border-violet-200 dark:border-violet-800 hover:border-violet-500 rounded-lg whitespace-nowrap"
                >
                  <Scale className="w-3.5 h-3.5" />
                  <span>ممارسة القواعد ({selectedWordIds.size})</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setQuizInitialScope('selected');
                    setQuizInitialMode(null);
                    setQuizOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-indigo-700 hover:bg-indigo-800 rounded-lg whitespace-nowrap"
                >
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>اختبار المحدد ({selectedWordIds.size})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowTransferModal(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:border-sky-600 rounded-lg whitespace-nowrap"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5 text-sky-700 dark:text-sky-400" />
                  <span>نقل / نسخ ({selectedWordIds.size})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDeleteIds(Array.from(selectedWordIds))}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg whitespace-nowrap"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>حذف المحدد ({selectedWordIds.size})</span>
                </button>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* Word List */}
      {loading ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-14 bg-slate-100 dark:bg-slate-800 rounded-lg animate-pulse" />
          ))}
        </div>
      ) : filteredWords.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center space-y-3">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            {words.length === 0
              ? 'لا توجد كلمات مضافة هنا حتى الآن.'
              : 'لا توجد نتائج مطابقة للبحث أو الفلاتر المحددة.'}
          </p>
          {words.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              استخدم «إضافة كلمة» للإدخال اليدوي الذكي أو «استيراد من Excel» لاستيراد قائمة كلمات.
            </p>
          ) : hasMore ? (
            <button
              type="button"
              disabled={loadingAllForFilter}
              onClick={() => void handleLoadAllForFiltering()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-sky-700 dark:text-sky-400 border border-sky-200 dark:border-sky-800 rounded-lg"
            >
              {loadingAllForFilter ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
              <span>البحث في كل الكلمات المحفوظة</span>
            </button>
          ) : null}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
          {filteredWords.map((item) => {
            const isSelected = selectedWordIds.has(item.word.id);
            const firstMeaning = item.meanings[0];
            const isFav = Boolean(item.word.isFavorite);
            return (
              <div
                key={item.word.id}
                onClick={() => setActiveDetailsItem(item)}
                className={`px-3 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#EFF6FF]/70 dark:bg-blue-950/20'
                    : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/30'
                }`}
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onClick={(e) => e.stopPropagation()}
                    onChange={() => toggleSelectOne(item.word.id)}
                    aria-label={`تحديد ${item.word.germanWord}`}
                    className="mt-1 h-3.5 w-3.5 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB] shrink-0 cursor-pointer"
                  />

                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-baseline gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveDetailsItem(item);
                        }}
                        dir="ltr"
                        className="text-sm sm:text-[15px] font-bold font-latin text-[#111827] dark:text-slate-100 hover:text-[#2563EB] dark:hover:text-blue-400 text-left inline-flex items-center gap-1"
                      >
                        {item.word.article ? (
                          <ArticleBadge article={item.word.article} size="xs" />
                        ) : null}
                        <span>{item.word.germanWord}</span>
                      </button>
                      <span className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300">
                        {firstMeaning?.arabicTranslation || '—'}
                      </span>
                      {item.meanings.length > 1 ? (
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono-num">
                          (+{item.meanings.length - 1})
                        </span>
                      ) : null}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                      <span>{item.word.partOfSpeech.replace('_', ' ')}</span>
                      <span aria-hidden="true">·</span>
                      <span className={`font-medium ${getStatusColorClass(item.overallStatus)}`}>
                        {item.overallStatus}
                      </span>
                      {firstMeaning ? (() => {
                        const prog = getMeaningMasteryProgress({
                          word: item.word,
                          meaning: firstMeaning,
                          learningState: item.learningStates[firstMeaning.id],
                          hasConjugations: (firstMeaning.verbConjugationIds?.length ?? 0) > 0,
                        });
                        return (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-num">
                              الاختبارات: {prog.passedCount}/{prog.totalRequired}
                            </span>
                          </>
                        );
                      })() : null}
                      {(() => {
                        const urgentStates = item.meanings
                          .map((m) => item.learningStates[m.id])
                          .filter((s): s is NonNullable<typeof s> => Boolean(s && s.reviewCount > 0))
                          .sort((a, b) => getLearningStateDueMs(a) - getLearningStateDueMs(b));
                        if (urgentStates.length === 0) return null;
                        const dueInfo = formatDueStatusArabic(urgentStates[0]);
                        return (
                          <>
                            <span aria-hidden="true">·</span>
                            <span
                              className={
                                dueInfo.isOverdue
                                  ? 'text-rose-600 dark:text-rose-400 font-medium'
                                  : ''
                              }
                            >
                              {dueInfo.label}
                            </span>
                          </>
                        );
                      })()}
                    </div>
                  </div>
                </div>

                <div
                  onClick={(e) => e.stopPropagation()}
                  className="flex items-center gap-1 shrink-0 self-end sm:self-center"
                >
                  <button
                    type="button"
                    onClick={() => void handleToggleFavorite(item)}
                    title={isFav ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
                    aria-label={isFav ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
                    className={`p-1 rounded-md transition-colors ${
                      isFav
                        ? 'text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-950/40'
                        : 'text-slate-400 hover:text-amber-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Star className={`w-3.5 h-3.5 ${isFav ? 'fill-amber-500' : ''}`} />
                  </button>
                  <PronounceButton
                    text={`${item.word.article ? `${item.word.article} ` : ''}${item.word.germanWord}`}
                    settings={settings}
                    onWarning={(warn) => setFeedback({ type: 'warn', text: warn })}
                  />
                  <button
                    type="button"
                    onClick={() => setActiveDetailsItem(item)}
                    className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium border border-[#E2E8F0] dark:border-slate-700 rounded-md text-[#111827] dark:text-slate-200 hover:border-[#2563EB] hover:text-[#2563EB] dark:hover:text-blue-400 whitespace-nowrap"
                  >
                    <Eye className="w-3 h-3" />
                    <span>التفاصيل</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteIds([item.word.id])}
                    title="حذف الكلمة من هذه الوجهة"
                    className="p-1 text-slate-400 hover:text-[#E11D48] rounded-md transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}

          {hasMore ? (
            <div className="p-4 text-center">
              <button
                type="button"
                disabled={loadingMore}
                onClick={() => void handleLoadMore()}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:bg-[#EFF6FF] dark:hover:bg-blue-950/40 rounded-lg"
              >
                {loadingMore ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                <span>تحميل المزيد من الكلمات</span>
              </button>
            </div>
          ) : null}
        </div>
      )}

      {/* Unified Modals */}
      <SmartWordModal
        open={showAddModal}
        userId={userId}
        targetType={targetType}
        targetId={targetId}
        targetName={targetName}
        settings={settings}
        onClose={() => setShowAddModal(false)}
        onSaved={(msg, savedItem) => {
          void handleItemsSavedInTarget(msg, savedItem ? [savedItem] : []);
        }}
      />

      <ExcelImportModal
        open={showExcelModal}
        userId={userId}
        targetType={targetType}
        targetId={targetId}
        targetName={targetName}
        settings={settings}
        onClose={() => setShowExcelModal(false)}
        onImported={(msg, savedItems) => {
          void handleItemsSavedInTarget(msg, savedItems);
        }}
      />

      <TransferWordsModal
        open={showTransferModal}
        userId={userId}
        sourceType={targetType}
        sourceId={targetId}
        sourceName={targetName}
        wordIds={Array.from(selectedWordIds)}
        onClose={() => setShowTransferModal(false)}
        onCompleted={(msg, meta) => {
          setFeedback({ type: 'success', text: msg });
          if (meta?.mode === 'copy') {
            setSelectedWordIds(new Set());
            onDataChanged('words');
          } else if (meta?.mode === 'move') {
            void removeWordIdsInMemory(meta.removedWordIds);
          } else {
            void loadWorkspace({ showAll: true, forceRefresh: true });
            onDataChanged('words');
          }
        }}
      />

      <WordDetailsModal
        open={Boolean(activeDetailsItem)}
        userId={userId}
        item={activeDetailsItem}
        settings={settings}
        onClose={() => setActiveDetailsItem(null)}
        onOpenGrammarLesson={(lessonId) => {
          setActiveDetailsItem(null);
          setTodayListOpen(false);
          onOpenGrammarLesson?.(lessonId);
        }}
        onUpdated={(updatedItem) => {
          if (updatedItem) {
            setWords((prev) =>
              prev.map((w) => (w.word.id === updatedItem.word.id ? updatedItem : w))
            );
            setActiveDetailsItem((prev) =>
              prev && prev.word.id === updatedItem.word.id ? updatedItem : prev
            );
            if (allTargetItemsRef.current) {
              allTargetItemsRef.current = allTargetItemsRef.current.map((w) =>
                w.word.id === updatedItem.word.id ? updatedItem : w
              );
            }
            if (isStudying) {
              if (allTargetItemsRef.current) {
                void fetchTargetDailySessionPlan({
                  userId,
                  targetType,
                  targetId,
                  newWordsPerDay: targetNewWordsPerDay,
                  sessionMaxQuestions: targetSessionMaxQuestions,
                  withConjugations: false,
                  preloadedItems: allTargetItemsRef.current,
                  preloadedQuotaState: quotaStateRef.current ?? undefined,
                })
                  .then((plan) => {
                    quotaStateRef.current = plan.quotaState;
                    setDailyPlanMeta(plan.meta);
                    onDailyPlanUpdatedRef.current?.(plan.meta);
                  })
                  .catch(() => {
                    // Keep UI clean if plan recomputation fails transiently
                  });
              } else {
                void loadWorkspace({ silent: true, forceRefresh: true });
              }
            }
          } else {
            void loadWorkspace({ silent: true, forceRefresh: true });
          }
          onDataChanged('words');
        }}
      />

      <ConfirmDialog
        open={Boolean(confirmDeleteIds && confirmDeleteIds.length > 0)}
        title="تأكيد الحذف"
        description={
          confirmDeleteIds && confirmDeleteIds.length > 1
            ? `هل تريد إزالة ${confirmDeleteIds.length} كلمات من «${targetName}»؟ إذا كانت الكلمات مرتبطة بمجلدات أو موضوعات أخرى فستبقى محفوظة فيها دون فقدان تقدمها.`
            : `هل تريد إزالة هذه الكلمة من «${targetName}»؟ إذا كانت مرتبطة بمجلد أو موضوع آخر فستبقى محفوظة فيه دون فقدان تقدمها.`
        }
        busy={deleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setConfirmDeleteIds(null)}
      />

      <StudyQuizModal
        open={quizOpen}
        userId={userId}
        scopeTitle={targetName}
        settings={settings}
        hasSelectedWords={selectedWordIds.size > 0}
        initialScope={quizInitialScope}
        initialMode={quizInitialMode}
        enableDailyPlan
        dailyPlanMeta={dailyPlanMeta}
        preservePriorityOrder
        targetScope={{ targetType, targetId }}
        loadItems={handleLoadQuizItems}
        onClose={() => {
          setQuizOpen(false);
          setQuizInitialMode(null);
        }}
        onSessionProgressSaved={() => {
          void loadWorkspace({ silent: true, reuseCachedItems: true });
          onDataChanged('reviews');
        }}
      />

      <StoryGeneratorModal
        open={storyOpen}
        scopeTitle={targetName}
        settings={settings}
        hasSelectedWords={selectedWordIds.size > 0}
        initialScope={storyInitialScope}
        loadItems={async (scope) => {
          const all =
            allTargetItemsRef.current ??
            (await fetchAllWordsForTarget({
              userId,
              targetType,
              targetId,
              withConjugations: false,
            }));
          if (!allTargetItemsRef.current) {
            allTargetItemsRef.current = all;
          }
          if (scope === 'selected' && selectedWordIds.size > 0) {
            return all.filter((item) => selectedWordIds.has(item.word.id));
          }
          if (scope === 'weak') {
            return all
              .map((item) => {
                const weakMeanings = item.meanings.filter((m) => m.learningStatus === 'ضعيفة');
                if (weakMeanings.length > 0) {
                  return { ...item, meanings: weakMeanings };
                }
                return item.overallStatus === 'ضعيفة' ? item : null;
              })
              .filter((x): x is WordWithDetails => Boolean(x));
          }
          if (scope === 'favorite') {
            return all.filter((item) => Boolean(item.word.isFavorite));
          }
          if (scope === 'due') {
            const endOfTodayMs = getEndOfTodayMs();
            return all
              .map((item) => {
                const dueMeanings = item.meanings.filter((m) => {
                  const ls = item.learningStates[m.id];
                  if (!ls) return true;
                  return getLearningStateDueMs(ls) <= endOfTodayMs;
                });
                return dueMeanings.length > 0 ? { ...item, meanings: dueMeanings } : null;
              })
              .filter((x): x is WordWithDetails => Boolean(x));
          }
          return all;
        }}
        onClose={() => setStoryOpen(false)}
      />

      <TodayReviewListModal
        open={todayListOpen}
        userId={userId}
        targetType={targetType}
        targetId={targetId}
        targetName={targetName}
        settings={settings}
        isStudying={isStudying}
        togglingStudying={togglingStudying}
        preloadedItems={allTargetItemsRef.current}
        preloadedQuotaState={quotaStateRef.current}
        onClose={() => setTodayListOpen(false)}
        onToggleStudying={onToggleStudying}
        onStartQuiz={(scope) => {
          setQuizInitialScope(scope);
          setQuizInitialMode(null);
          setQuizOpen(true);
        }}
        onOpenStory={() => {
          setStoryInitialScope('due');
          setStoryOpen(true);
        }}
        onOpenWordDetails={(fullItem) => {
          setActiveDetailsItem(fullItem);
        }}
        onDataMutated={(kind) => {
          void loadWorkspace({ silent: true, forceRefresh: true });
          onDataChanged(kind);
        }}
      />
    </div>
  );
}
