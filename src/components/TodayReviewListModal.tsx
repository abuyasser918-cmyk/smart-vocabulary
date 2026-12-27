import {
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  Download,
  Eye,
  GraduationCap,
  ListChecks,
  Loader2,
  MessagesSquare,
  PauseCircle,
  PlayCircle,
  ScanSearch,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getTargetFsrsLimits } from '../db/schemaMap';
import { generateMeaningContentApi } from '../services/apiClient';
import { exportWordsWithVerbsToExcelAsync } from '../services/excelService';
import {
  formatDueStatusArabic,
  getActiveDailyCycle,
  getDailyCycleProgress,
  getEndOfTodayMs,
  getLearningStateDueMs,
  getLocalDayKey,
} from '../services/fsrsService';
import { getRequiredMasteryModesForMeaning } from '../services/quizEngine';
import {
  fetchConjugationsByIds,
  fetchTargetDailySessionPlan,
  resolveAndCacheVerbConjugations,
  updateExistingMeaning,
  type DailySessionPlanMeta,
  type TargetDailySessionPlan,
} from '../services/vocabRepository';
import { formatFirestoreErrorForUser } from '../supabase/client';
import type { AppSettings, TargetType, VerbConjugation, WordWithDetails } from '../types/vocab';
import { ArticleBadge } from './ArticleBadge';
import { PronounceButton } from './PronounceButton';
import { RoleplayDialogueModal } from './RoleplayDialogueModal';
import { StudyQuizModal } from './StudyQuizModal';
import { TodayVerbsStudyModal } from './TodayVerbsStudyModal';
import { WordDetailsModal } from './WordDetailsModal';

type ReviewListTab = 'daily' | 'due' | 'new';
type VerbScanScope = 'missing_only' | 'all';

interface VerbScanEntryResult {
  wordId: string;
  wordLabel: string;
  arabicLabel: string;
  status: 'added' | 'none_new' | 'skipped_no_sentence' | 'error';
  addedVerbs: string[];
  totalVerbsAfter: number;
  errorMsg?: string;
}

interface TodayReviewListModalProps {
  open: boolean;
  userId: string;
  targetType: TargetType;
  targetId: string;
  targetName: string;
  settings: AppSettings;
  isStudying?: boolean;
  togglingStudying?: boolean;
  preloadedItems?: WordWithDetails[] | null;
  preloadedQuotaState?: { newMeaningIds: Set<string>; reviewedMeaningIds: Set<string> } | null;
  onClose: () => void;
  onToggleStudying?: () => void;
  onStartQuiz?: (scope: 'daily' | 'due' | 'new') => void;
  onOpenStory?: () => void;
  onOpenWordDetails?: (item: WordWithDetails) => void;
  onDataMutated?: (kind: 'words' | 'reviews') => void;
  onOpenGrammarLesson?: (lessonId: string) => void;
}

export function TodayReviewListModal({
  open,
  userId,
  targetType,
  targetId,
  targetName,
  settings,
  isStudying = true,
  togglingStudying = false,
  preloadedItems,
  preloadedQuotaState,
  onClose,
  onToggleStudying,
  onStartQuiz,
  onOpenStory,
  onOpenWordDetails,
  onDataMutated,
  onOpenGrammarLesson,
}: TodayReviewListModalProps) {
  const [plan, setPlan] = useState<TargetDailySessionPlan | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ReviewListTab>('daily');
  const [searchQuery, setSearchQuery] = useState('');
  const [showExamples, setShowExamples] = useState(false);
  const [warnText, setWarnText] = useState<string | null>(null);
  const [exportSuccessText, setExportSuccessText] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  // Bulk verb audit & extraction states
  const [verbScanPanelOpen, setVerbScanPanelOpen] = useState(false);
  const [verbScanScope, setVerbScanScope] = useState<VerbScanScope>('missing_only');
  const [verbScanning, setVerbScanning] = useState(false);
  const [verbScanProgress, setVerbScanProgress] = useState<{
    done: number;
    total: number;
    currentLabel: string;
  } | null>(null);
  const [verbScanResults, setVerbScanResults] = useState<VerbScanEntryResult[]>([]);
  const [verbScanCancelled, setVerbScanCancelled] = useState(false);
  const cancelVerbScanRef = useRef(false);

  // Standalone fallbacks when opened directly from a folder card
  const [standaloneDetailsItem, setStandaloneDetailsItem] = useState<WordWithDetails | null>(null);
  const [standaloneQuizScope, setStandaloneQuizScope] = useState<'daily' | 'due' | 'new' | null>(null);
  const [roleplayOpen, setRoleplayOpen] = useState(false);
  const [todayVerbsOpen, setTodayVerbsOpen] = useState(false);

  const {
    newWordsPerDay: targetNewWordsPerDay,
    sessionMaxQuestions: targetSessionMaxQuestions,
  } = getTargetFsrsLimits(settings.fsrsConfig, targetType);

  const wasOpenRef = useRef(false);

  const loadPlan = useCallback(
    async (forceFresh = false, silent = false) => {
      if (!silent) {
        setLoading(true);
        setError(null);
      }
      try {
        const result = await fetchTargetDailySessionPlan({
          userId,
          targetType,
          targetId,
          newWordsPerDay: targetNewWordsPerDay,
          sessionMaxQuestions: targetSessionMaxQuestions,
          withConjugations: false,
          preloadedItems: !forceFresh && preloadedItems ? preloadedItems : undefined,
          preloadedQuotaState:
            !forceFresh && preloadedQuotaState ? preloadedQuotaState : undefined,
        });
        setPlan(result);
      } catch (err) {
        if (!silent) {
          setError(formatFirestoreErrorForUser(err, 'تعذر تحميل قائمة مراجعة اليوم.'));
        }
      } finally {
        if (!silent) {
          setLoading(false);
        }
      }
    },
    [
      userId,
      targetType,
      targetId,
      targetNewWordsPerDay,
      targetSessionMaxQuestions,
      preloadedItems,
      preloadedQuotaState,
    ]
  );

  useEffect(() => {
    if (!open) {
      cancelVerbScanRef.current = true;
      wasOpenRef.current = false;
      setPlan(null);
      setSearchQuery('');
      setWarnText(null);
      setExportSuccessText(null);
      setVerbScanPanelOpen(false);
      setVerbScanning(false);
      setVerbScanProgress(null);
      setVerbScanResults([]);
      setVerbScanCancelled(false);
      setStandaloneDetailsItem(null);
      setStandaloneQuizScope(null);
      setRoleplayOpen(false);
      return;
    }
    if (!wasOpenRef.current) {
      wasOpenRef.current = true;
      setPlan(null);
      setActiveTab('daily');
      void loadPlan(false, false);
    } else {
      void loadPlan(false, true);
    }
  }, [open, loadPlan]);

  const mergeAndOrderEntries = useCallback(
    (primary: WordWithDetails[], extra: WordWithDetails[]): WordWithDetails[] => {
      if (extra.length === 0) return primary;
      const orderByMeaningId = new Map<string, number>();
      if (plan?.allItemsRaw) {
        let idx = 0;
        for (const raw of plan.allItemsRaw) {
          for (const m of raw.meanings) {
            if (!orderByMeaningId.has(m.id)) {
              orderByMeaningId.set(m.id, idx++);
            }
          }
        }
      }
      const seen = new Set<string>();
      const merged: WordWithDetails[] = [];
      for (const entry of [...primary, ...extra]) {
        const mId = entry.meanings[0]?.id ?? entry.word.id;
        if (seen.has(mId)) continue;
        seen.add(mId);
        merged.push(entry);
      }
      if (orderByMeaningId.size > 0) {
        merged.sort((a, b) => {
          const aIdx = orderByMeaningId.get(a.meanings[0]?.id ?? '') ?? Number.MAX_SAFE_INTEGER;
          const bIdx = orderByMeaningId.get(b.meanings[0]?.id ?? '') ?? Number.MAX_SAFE_INTEGER;
          return aIdx - bIdx;
        });
      }
      return merged;
    },
    [plan?.allItemsRaw]
  );

  const dailyAllTodayItems = useMemo(() => {
    if (!plan) return [];
    return mergeAndOrderEntries(plan.dailyItems, plan.completedTodayItems ?? []);
  }, [plan, mergeAndOrderEntries]);

  const dueAllTodayItems = useMemo(() => {
    if (!plan) return [];
    return mergeAndOrderEntries(plan.scheduledOnlyItems, plan.completedReviewTodayItems ?? []);
  }, [plan, mergeAndOrderEntries]);

  const newTodayItems = useMemo(() => {
    if (!plan) return [];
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
    return mergeAndOrderEntries(pendingOrPartialNew, plan.completedNewTodayItems ?? []);
  }, [plan, mergeAndOrderEntries]);

  const tabItems = useMemo(() => {
    if (!plan) return [];
    if (activeTab === 'due') return dueAllTodayItems;
    if (activeTab === 'new') return newTodayItems;
    return dailyAllTodayItems;
  }, [plan, activeTab, dailyAllTodayItems, dueAllTodayItems, newTodayItems]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return tabItems;
    return tabItems.filter((item) => {
      const full = `${item.word.article ? `${item.word.article} ` : ''}${item.word.germanWord}`.toLowerCase();
      if (full.includes(q)) return true;
      if (item.word.baseWord.toLowerCase().includes(q)) return true;
      return item.meanings.some(
        (m) =>
          m.arabicTranslation.toLowerCase().includes(q) ||
          (m.germanSentence || '').toLowerCase().includes(q)
      );
    });
  }, [tabItems, searchQuery]);

  const verbScanStats = useMemo(() => {
    let withSentenceCount = 0;
    let missingVerbsCount = 0;
    let noSentenceCount = 0;
    for (const item of filteredItems) {
      const sentenceMeanings = item.meanings.filter((m) => Boolean(m.germanSentence?.trim()));
      if (sentenceMeanings.length === 0) {
        noSentenceCount += 1;
        continue;
      }
      withSentenceCount += 1;
      const missingAny = sentenceMeanings.some((m) => (m.verbConjugationIds?.length ?? 0) === 0);
      if (missingAny) {
        missingVerbsCount += 1;
      }
    }
    return { withSentenceCount, missingVerbsCount, noSentenceCount };
  }, [filteredItems]);

  if (!open) return null;

  const meta: DailySessionPlanMeta | null = plan?.meta ?? null;
  const scheduledInDailyCount = meta?.scheduledInTodayPlanCount ?? 0;
  const completedReviewCount = plan?.completedReviewTodayItems?.length ?? 0;
  const completedNewCount = plan?.completedNewTodayItems?.length ?? 0;
  const pendingNewCount = plan
    ? (() => {
        const todayKey = getLocalDayKey();
        return plan.dailyItems.filter((item) => {
          const m = item.meanings[0];
          if (!m) return false;
          const ls = item.learningStates[m.id];
          return (
            !ls ||
            ls.reviewCount <= 0 ||
            ls.firstLearnedDay === todayKey ||
            plan.quotaState.newMeaningIds.has(m.id)
          );
        }).length;
      })()
    : 0;
  const pendingDailyCount = plan?.dailyItems.length ?? 0;
  const pendingDueCount = plan?.scheduledOnlyItems.length ?? 0;
  const hasVisibleDailyItems = dailyAllTodayItems.length > 0;
  const hasVisibleDueItems = dueAllTodayItems.length > 0;

  const hasVisibleNewItems = newTodayItems.length > 0;

  const resolveFullWordItem = (entry: WordWithDetails): WordWithDetails => {
    return plan?.allItemsRaw.find((w) => w.word.id === entry.word.id) ?? entry;
  };

  const handleOpenDetails = (entry: WordWithDetails) => {
    const fullItem = resolveFullWordItem(entry);
    if (onOpenWordDetails) {
      onOpenWordDetails(fullItem);
      return;
    }
    setStandaloneDetailsItem(fullItem);
  };

  const handleStartStudySession = () => {
    const scope: 'daily' | 'due' | 'new' =
      activeTab === 'due' ? 'due' : activeTab === 'new' ? 'new' : 'daily';
    if (onStartQuiz) {
      onClose();
      onStartQuiz(scope);
      return;
    }
    setStandaloneQuizScope(scope);
  };

  const handleExportList = async () => {
    if (exporting) return;
    if (filteredItems.length === 0) {
      setWarnText('لا توجد كلمات لتصديرها في القائمة الحالية.');
      return;
    }

    setExporting(true);
    setWarnText(null);
    setExportSuccessText(null);

    try {
      const conjById = new Map<string, VerbConjugation>();
      for (const item of filteredItems) {
        for (const [cId, conj] of Object.entries(item.conjugations ?? {})) {
          if (cId && conj) conjById.set(cId, conj);
        }
      }
      if (plan?.allItemsRaw) {
        for (const raw of plan.allItemsRaw) {
          for (const [cId, conj] of Object.entries(raw.conjugations ?? {})) {
            if (cId && conj && !conjById.has(cId)) conjById.set(cId, conj);
          }
        }
      }

      const missingIds = new Set<string>();
      for (const item of filteredItems) {
        for (const m of item.meanings) {
          for (const cId of m.verbConjugationIds || []) {
            if (cId && !conjById.has(cId)) {
              missingIds.add(cId);
            }
          }
        }
      }

      let verbsFetchFailed = false;
      if (missingIds.size > 0) {
        try {
          const fetched = await fetchConjugationsByIds(userId, Array.from(missingIds));
          for (const conj of fetched) {
            if (conj.id) conjById.set(conj.id, conj);
          }
        } catch {
          verbsFetchFailed = true;
        }
      }

      const hydratedItems: WordWithDetails[] = filteredItems.map((item) => {
        const mergedConj: Record<string, VerbConjugation> = { ...(item.conjugations ?? {}) };
        for (const m of item.meanings) {
          for (const cId of m.verbConjugationIds || []) {
            const conj = conjById.get(cId);
            if (conj) mergedConj[cId] = conj;
          }
        }
        return {
          ...item,
          conjugations: mergedConj,
        };
      });

      const tabSuffix =
        activeTab === 'due'
          ? 'مراجعات_مستحقة'
          : activeTab === 'new'
          ? 'كلمات_جديدة'
          : 'قائمة_اليوم';
      const { wordCount, verbCount, mode } = await exportWordsWithVerbsToExcelAsync(
        hydratedItems,
        `${targetName}_${tabSuffix}`
      );
      const destNote =
        mode === 'shared'
          ? ' وتم فتح نافذة المشاركة/الحفظ (وحُفظت نسخة داخل مجلد Documents/SmartVocabulary).'
          : ' بنجاح.';

      if (verbsFetchFailed) {
        setWarnText(
          `تم تصدير ${wordCount} كلمة، لكن تعذر تحميل بعض تصريفات الأفعال المرتبطة.`
        );
      } else if (verbCount > 0) {
        const verbLabel =
          verbCount === 1
            ? 'فعل مرتبط'
            : verbCount === 2
            ? 'فعلين مرتبطين'
            : verbCount <= 10
            ? `${verbCount} أفعال مرتبطة`
            : `${verbCount} فعلًا مرتبطًا`;
        setExportSuccessText(
          `تم تصدير ${wordCount} كلمة و${verbLabel} مع تصريفاتها إلى ملف Excel${destNote}`
        );
      } else {
        setExportSuccessText(`تم تصدير ${wordCount} كلمة إلى ملف Excel${destNote}`);
      }
    } catch {
      setWarnText('تعذر تصدير القائمة إلى Excel. حاول مرة أخرى.');
    } finally {
      setExporting(false);
    }
  };

  const handleOpenVerbScanPanel = () => {
    if (!verbScanPanelOpen) {
      setVerbScanScope(verbScanStats.missingVerbsCount > 0 ? 'missing_only' : 'all');
    }
    setVerbScanPanelOpen((v) => !v);
  };

  const runVerbScan = async (overrideTargets?: WordWithDetails[]) => {
    if (verbScanning) return;

    const baseList = overrideTargets ?? filteredItems;
    const targets = overrideTargets
      ? overrideTargets
      : verbScanScope === 'missing_only'
      ? baseList.filter((item) =>
          item.meanings.some(
            (m) => Boolean(m.germanSentence?.trim()) && (m.verbConjugationIds?.length ?? 0) === 0
          )
        )
      : baseList.filter((item) => item.meanings.some((m) => Boolean(m.germanSentence?.trim())));

    const skippedNoSentence: VerbScanEntryResult[] = overrideTargets
      ? []
      : baseList
          .filter((item) => !item.meanings.some((m) => Boolean(m.germanSentence?.trim())))
          .map((item) => ({
            wordId: item.word.id,
            wordLabel: `${item.word.article ? `${item.word.article} ` : ''}${item.word.germanWord}`,
            arabicLabel: item.meanings[0]?.arabicTranslation ?? '',
            status: 'skipped_no_sentence',
            addedVerbs: [],
            totalVerbsAfter: 0,
          }));

    if (targets.length === 0) {
      setWarnText('لا توجد كلمات تحتوي على جمل ألمانية للفحص في النطاق المحدد.');
      return;
    }

    cancelVerbScanRef.current = false;
    setVerbScanning(true);
    setVerbScanCancelled(false);
    setWarnText(null);
    setExportSuccessText(null);
    setVerbScanResults(skippedNoSentence);
    setVerbScanProgress({ done: 0, total: targets.length, currentLabel: '' });

    const preloadedByInfinitive = new Map<string, VerbConjugation[]>();
    const conjById = new Map<string, VerbConjugation>();
    if (plan?.allItemsRaw) {
      for (const raw of plan.allItemsRaw) {
        for (const [cId, conj] of Object.entries(raw.conjugations ?? {})) {
          if (cId && conj) {
            conjById.set(cId, conj);
            const key = conj.infinitive.trim().toLowerCase();
            if (key) {
              const list = preloadedByInfinitive.get(key) ?? [];
              if (!list.some((c) => c.id === conj.id)) list.push(conj);
              preloadedByInfinitive.set(key, list);
            }
          }
        }
      }
    }

    let anyUpdated = false;
    let updatedWordsCount = 0;
    let totalNewVerbsLinked = 0;

    const patchItemInPlan = (
      wordId: string,
      updatedMeaningId: string,
      newVerbIds: string[],
      newConjs: Record<string, VerbConjugation>
    ) => {
      const applyPatch = (list: WordWithDetails[]) =>
        list.map((entry) => {
          if (entry.word.id !== wordId) return entry;
          return {
            ...entry,
            meanings: entry.meanings.map((m) =>
              m.id === updatedMeaningId ? { ...m, verbConjugationIds: newVerbIds } : m
            ),
            conjugations: { ...(entry.conjugations ?? {}), ...newConjs },
          };
        });
      setPlan((prev) =>
        prev
          ? {
              ...prev,
              dailyItems: applyPatch(prev.dailyItems),
              scheduledOnlyItems: applyPatch(prev.scheduledOnlyItems),
              allRespectingQuotaItems: applyPatch(prev.allRespectingQuotaItems),
              completedTodayItems: prev.completedTodayItems
                ? applyPatch(prev.completedTodayItems)
                : prev.completedTodayItems,
              completedNewTodayItems: prev.completedNewTodayItems
                ? applyPatch(prev.completedNewTodayItems)
                : prev.completedNewTodayItems,
              completedReviewTodayItems: prev.completedReviewTodayItems
                ? applyPatch(prev.completedReviewTodayItems)
                : prev.completedReviewTodayItems,
              allItemsRaw: applyPatch(prev.allItemsRaw),
            }
          : prev
      );
    };

    try {
      for (let i = 0; i < targets.length; i += 1) {
        if (cancelVerbScanRef.current) {
          setVerbScanCancelled(true);
          break;
        }

        const item = targets[i];
        const wordLabel = `${item.word.article ? `${item.word.article} ` : ''}${item.word.germanWord}`;
        const arabicLabel = item.meanings[0]?.arabicTranslation ?? '';
        setVerbScanProgress({ done: i, total: targets.length, currentLabel: wordLabel });

        const sentenceMeanings = item.meanings.filter((m) => Boolean(m.germanSentence?.trim()));
        const addedVerbNames: string[] = [];
        let maxTotalAfter = item.meanings.reduce(
          (sum, m) => sum + (m.verbConjugationIds?.length ?? 0),
          0
        );
        let wordFailedMsg: string | null = null;

        for (const m of sentenceMeanings) {
          if (cancelVerbScanRef.current) break;
          if (!overrideTargets && verbScanScope === 'missing_only' && (m.verbConjugationIds?.length ?? 0) > 0) {
            continue;
          }

          try {
            const evaluated = await generateMeaningContentApi({
              germanWord: item.word.germanWord,
              partOfSpeech: item.word.partOfSpeech,
              arabicTranslation: m.arabicTranslation.trim() || item.word.germanWord,
              proficiencyLevel: settings.proficiencyLevel,
              manualSentence: m.germanSentence.trim(),
              manualSentenceLanguage: 'de',
              model: settings.aiModel,
            });

            if (evaluated.extractedVerbs.length === 0) continue;

            const existingIds = Array.from(new Set(m.verbConjugationIds || []));
            const resolvedIds = await resolveAndCacheVerbConjugations({
              userId,
              verbs: evaluated.extractedVerbs,
              model: settings.aiModel,
              allowApiFallback: true,
              preloadedByInfinitive,
            });
            const mergedIds = Array.from(new Set([...existingIds, ...resolvedIds])).slice(0, 15);
            const newlyAddedIds = mergedIds.filter((id) => !existingIds.includes(id));

            if (newlyAddedIds.length > 0) {
              await updateExistingMeaning({
                userId,
                meaning: {
                  ...m,
                  verbConjugationIds: mergedIds,
                },
                model: settings.aiModel,
              });

              const missingForMap = newlyAddedIds.filter((id) => !conjById.has(id));
              if (missingForMap.length > 0) {
                try {
                  const fetched = await fetchConjugationsByIds(userId, missingForMap);
                  for (const c of fetched) {
                    if (c.id) {
                      conjById.set(c.id, c);
                      const key = c.infinitive.trim().toLowerCase();
                      if (key) {
                        const list = preloadedByInfinitive.get(key) ?? [];
                        if (!list.some((x) => x.id === c.id)) list.push(c);
                        preloadedByInfinitive.set(key, list);
                      }
                    }
                  }
                } catch {
                  // Names fallback to extractedVerbs below if fetch fails
                }
              }

              const newConjMap: Record<string, VerbConjugation> = {};
              for (const id of newlyAddedIds) {
                const conj = conjById.get(id);
                if (conj) {
                  newConjMap[id] = conj;
                  if (!addedVerbNames.includes(conj.infinitive)) {
                    addedVerbNames.push(conj.infinitive);
                  }
                }
              }
              if (addedVerbNames.length === 0) {
                for (const ev of evaluated.extractedVerbs) {
                  if (ev.infinitive && !addedVerbNames.includes(ev.infinitive)) {
                    addedVerbNames.push(ev.infinitive);
                  }
                }
              }

              patchItemInPlan(item.word.id, m.id, mergedIds, newConjMap);
              maxTotalAfter += newlyAddedIds.length;
              totalNewVerbsLinked += newlyAddedIds.length;
              anyUpdated = true;
            }
          } catch (err) {
            wordFailedMsg =
              err instanceof Error ? err.message : 'تعذر فحص جملة هذه الكلمة.';
          }
        }

        if (addedVerbNames.length > 0) {
          updatedWordsCount += 1;
        }

        const entryResult: VerbScanEntryResult =
          wordFailedMsg && addedVerbNames.length === 0
            ? {
                wordId: item.word.id,
                wordLabel,
                arabicLabel,
                status: 'error',
                addedVerbs: [],
                totalVerbsAfter: maxTotalAfter,
                errorMsg: wordFailedMsg,
              }
            : addedVerbNames.length > 0
            ? {
                wordId: item.word.id,
                wordLabel,
                arabicLabel,
                status: 'added',
                addedVerbs: addedVerbNames,
                totalVerbsAfter: maxTotalAfter,
              }
            : {
                wordId: item.word.id,
                wordLabel,
                arabicLabel,
                status: 'none_new',
                addedVerbs: [],
                totalVerbsAfter: maxTotalAfter,
              };

        setVerbScanResults((prev) => [entryResult, ...prev.filter((r) => r.wordId !== item.word.id)]);
        setVerbScanProgress({ done: i + 1, total: targets.length, currentLabel: wordLabel });
      }

      if (anyUpdated) {
        onDataMutated?.('words');
        setExportSuccessText(
          `تم فحص الأفعال: أُضيف ${totalNewVerbsLinked} فعل جديد في ${updatedWordsCount} كلمة.`
        );
      }
    } finally {
      setVerbScanning(false);
    }
  };

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 safe-top bg-slate-950/60 backdrop-blur-[1px]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="today-review-list-title"
        onClick={onClose}
      >
        <div
          className="w-full sm:max-w-3xl max-h-[92dvh] sm:max-h-[88vh] flex flex-col bg-white dark:bg-slate-900 border-t sm:border border-[#E2E8F0] dark:border-slate-800 rounded-t-2xl sm:rounded-xl shadow-xl overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="px-3.5 py-2.5 sm:px-4 sm:py-3 border-b border-[#E2E8F0] dark:border-slate-800 flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="p-1.5 rounded-lg bg-[#EFF6FF] dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-300 shrink-0">
                <ListChecks className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h3
                  id="today-review-list-title"
                  className="text-sm sm:text-base font-bold text-[#111827] dark:text-slate-100 truncate"
                >
                  قائمة اليوم — {targetName}
                </h3>
                <p className="text-[11px] text-[#64748B] dark:text-slate-400 truncate">
                  قائمة مستقلة لهذا ال{targetType} · المستحقة والجديدة اليوم (FSRS)
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق"
              className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2.5">
            {!isStudying ? (
              <div className="p-2.5 rounded-lg bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs">
                <div className="flex items-center gap-1.5 text-amber-900 dark:text-amber-200">
                  <PauseCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    هذا ال{targetType} مؤجل عن خطة «الرئيسية»، ويمكنك مذاكرته من هنا.
                  </span>
                </div>
                {onToggleStudying ? (
                  <button
                    type="button"
                    disabled={togglingStudying}
                    onClick={onToggleStudying}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded-md disabled:opacity-60 whitespace-nowrap"
                  >
                    {togglingStudying ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <PlayCircle className="w-3 h-3" />
                    )}
                    <span>تفعيل في الخطة</span>
                  </button>
                ) : null}
              </div>
            ) : null}

            {error ? (
              <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-800 dark:text-rose-300">
                {error}
              </div>
            ) : null}

            {warnText ? (
              <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300 flex items-center justify-between gap-2">
                <span>{warnText}</span>
                <button type="button" onClick={() => setWarnText(null)} className="underline">
                  إخفاء
                </button>
              </div>
            ) : null}

            {exportSuccessText ? (
              <div className="p-2.5 rounded-lg bg-[#ECFDF5] dark:bg-emerald-950/40 border border-[#A7F3D0] dark:border-emerald-800 text-xs text-[#059669] dark:text-emerald-300 flex items-center justify-between gap-2">
                <span>{exportSuccessText}</span>
                <button
                  type="button"
                  onClick={() => setExportSuccessText(null)}
                  className="underline"
                >
                  إخفاء
                </button>
              </div>
            ) : null}

            {/* Summary KPIs + Tabs */}
            {!loading && meta ? (
              <div className="space-y-2">
                <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                  <div className="px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <div className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      مراجعات اليوم
                    </div>
                    <div className="text-sm sm:text-base font-bold font-mono-num text-indigo-700 dark:text-indigo-400 leading-tight mt-0.5">
                      {scheduledInDailyCount}
                      {completedReviewCount > 0 ? (
                        <span className="text-[10px] font-normal text-emerald-700 dark:text-emerald-400 mr-1">
                          (مكتمل {completedReviewCount})
                        </span>
                      ) : meta.deferredBacklogReviewCount > 0 ? (
                        <span className="text-[10px] font-normal text-slate-500 dark:text-slate-400 mr-1">
                          (+{meta.deferredBacklogReviewCount})
                        </span>
                      ) : null}
                    </div>
                  </div>
                  <div className="px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <div className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      جديدة اليوم
                    </div>
                    <div className="text-sm sm:text-base font-bold font-mono-num text-emerald-700 dark:text-emerald-400 leading-tight mt-0.5">
                      {pendingNewCount}
                      <span className="text-[10px] font-normal text-slate-500 dark:text-slate-400 mr-0.5">
                        /{meta.newWordsPerDay}
                      </span>
                      {completedNewCount > 0 ? (
                        <span className="text-[10px] font-normal text-emerald-700 dark:text-emerald-400 mr-1">
                          (مكتمل {completedNewCount})
                        </span>
                      ) : null}
                    </div>
                  </div>
                  <div className="px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <div className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      كل المستحقة
                    </div>
                    <div className="text-sm sm:text-base font-bold font-mono-num text-sky-700 dark:text-sky-400 leading-tight mt-0.5">
                      {pendingDueCount}
                    </div>
                  </div>
                </div>

                {tabItems.length > 0
                  ? (() => {
                      const todayKey = getLocalDayKey();
                      const endOfTodayMs = getEndOfTodayMs();
                      let doneAllCount = 0;
                      let startedCount = 0;
                      for (const item of tabItems) {
                        const m = item.meanings[0];
                        if (!m) continue;
                        const ls = item.learningStates[m.id];
                        const isFutureScheduled =
                          Boolean(ls && ls.reviewCount > 0) &&
                          getLearningStateDueMs(ls) > endOfTodayMs;
                        const reqModes = getRequiredMasteryModesForMeaning({
                          word: item.word,
                          meaning: m,
                          hasConjugations: (m.verbConjugationIds?.length ?? 0) > 0,
                        });
                        const dp = getDailyCycleProgress(ls, reqModes, todayKey);
                        if (dp.allCompletedToday || isFutureScheduled) doneAllCount += 1;
                        else if (dp.completedCount > 0) startedCount += 1;
                      }
                      if (doneAllCount === 0 && startedCount === 0) return null;
                      const pct = Math.round((doneAllCount / tabItems.length) * 100);
                      return (
                        <div className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
                          <div className="flex items-center justify-between gap-2 text-[11px]">
                            <span className="font-semibold text-slate-700 dark:text-slate-300">
                              مكتملة في جميع الاختبارات اليوم: {doneAllCount} / {tabItems.length}
                            </span>
                            <span className="font-mono-num text-slate-500 dark:text-slate-400">
                              {pct}%{startedCount > 0 ? ` · (${startedCount} قيد الإكمال)` : ''}
                            </span>
                          </div>
                          <div className="w-full h-1.5 bg-slate-200/80 dark:bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-sky-700 dark:bg-sky-500 transition-all duration-300"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })()
                  : null}

                {/* Filter Tabs + Search + Examples toggle */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="grid grid-cols-3 sm:inline-flex rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-[#F4F6F9] dark:bg-slate-950 p-0.5">
                    <button
                      type="button"
                      onClick={() => setActiveTab('daily')}
                      className={`px-2 sm:px-2.5 py-1 text-[11px] sm:text-xs font-semibold rounded-md transition-colors whitespace-nowrap text-center ${
                        activeTab === 'daily'
                          ? 'bg-[#111827] dark:bg-[#2563EB] text-white'
                          : 'text-[#64748B] dark:text-slate-400 hover:text-[#111827] dark:hover:text-slate-200'
                      }`}
                    >
                      الكل ({pendingDailyCount})
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('due')}
                      className={`px-2 sm:px-2.5 py-1 text-[11px] sm:text-xs font-semibold rounded-md transition-colors whitespace-nowrap text-center ${
                        activeTab === 'due'
                          ? 'bg-[#111827] dark:bg-[#2563EB] text-white'
                          : 'text-[#64748B] dark:text-slate-400 hover:text-[#111827] dark:hover:text-slate-200'
                      }`}
                    >
                      مراجعات ({pendingDueCount})
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('new')}
                      className={`px-2 sm:px-2.5 py-1 text-[11px] sm:text-xs font-semibold rounded-md transition-colors whitespace-nowrap text-center ${
                        activeTab === 'new'
                          ? 'bg-[#111827] dark:bg-[#2563EB] text-white'
                          : 'text-[#64748B] dark:text-slate-400 hover:text-[#111827] dark:hover:text-slate-200'
                      }`}
                    >
                      جديدة ({pendingNewCount})
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <div className="relative flex-1 sm:w-48">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="بحث في القائمة..."
                        className="w-full pr-8 pl-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowExamples((v) => !v)}
                      className={`px-2.5 py-1.5 text-[11px] sm:text-xs font-medium rounded-lg border whitespace-nowrap transition-colors ${
                        showExamples
                          ? 'bg-sky-50 dark:bg-sky-950/40 border-sky-200 dark:border-sky-800 text-sky-700 dark:text-sky-300'
                          : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {showExamples ? 'إخفاء الجمل' : 'عرض الجمل'}
                    </button>
                  </div>
                </div>

                {/* Bulk Verb Audit & Extraction Panel */}
                {verbScanPanelOpen ? (
                  <div className="p-3 rounded-xl bg-violet-50/60 dark:bg-violet-950/25 border border-violet-200 dark:border-violet-800/70 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <ScanSearch className="w-4 h-4 text-violet-700 dark:text-violet-400 shrink-0" />
                        <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                          فحص جمل الكلمات لاستخراج الأفعال
                        </span>
                      </div>
                      {!verbScanning ? (
                        <button
                          type="button"
                          onClick={() => setVerbScanPanelOpen(false)}
                          className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded"
                          aria-label="إغلاق لوحة فحص الأفعال"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      ) : null}
                    </div>

                    <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                      يفحص جمل الكلمات في التبويب الحالي ({activeTab === 'due' ? 'المراجعات' : activeTab === 'new' ? 'الكلمات الجديدة' : 'قائمة اليوم'}) ويضيف أي أفعال ناقصة وتصريفاتها دون حذف الأفعال الموجودة مسبقًا.
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          disabled={verbScanning}
                          onClick={() => setVerbScanScope('missing_only')}
                          className={`px-2.5 py-1 text-[11px] font-semibold rounded-md border transition-colors disabled:opacity-50 ${
                            verbScanScope === 'missing_only'
                              ? 'bg-violet-700 text-white border-violet-700'
                              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          بدون أفعال فقط ({verbScanStats.missingVerbsCount})
                        </button>
                        <button
                          type="button"
                          disabled={verbScanning}
                          onClick={() => setVerbScanScope('all')}
                          className={`px-2.5 py-1 text-[11px] font-semibold rounded-md border transition-colors disabled:opacity-50 ${
                            verbScanScope === 'all'
                              ? 'bg-violet-700 text-white border-violet-700'
                              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          فحص الكل للتأكد ({verbScanStats.withSentenceCount})
                        </button>
                        {verbScanStats.noSentenceCount > 0 ? (
                          <span className="text-[10px] text-slate-500 dark:text-slate-400">
                            · بلا جملة: {verbScanStats.noSentenceCount}
                          </span>
                        ) : null}
                      </div>

                      {verbScanning ? (
                        <button
                          type="button"
                          onClick={() => {
                            cancelVerbScanRef.current = true;
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 rounded-lg hover:bg-rose-100 dark:hover:bg-rose-900/40 whitespace-nowrap"
                        >
                          <span>إيقاف الفحص</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={
                            (verbScanScope === 'missing_only'
                              ? verbScanStats.missingVerbsCount
                              : verbScanStats.withSentenceCount) === 0
                          }
                          onClick={() => void runVerbScan()}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-violet-700 hover:bg-violet-800 disabled:opacity-50 rounded-lg whitespace-nowrap"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>
                            بدء الفحص (
                            {verbScanScope === 'missing_only'
                              ? verbScanStats.missingVerbsCount
                              : verbScanStats.withSentenceCount}
                            )
                          </span>
                        </button>
                      )}
                    </div>

                    {verbScanProgress ? (
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-700 dark:text-slate-300">
                          <span className="inline-flex items-center gap-1.5 truncate">
                            {verbScanning ? (
                              <Loader2 className="w-3 h-3 animate-spin text-violet-700 shrink-0" />
                            ) : (
                              <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                            )}
                            <span className="truncate">
                              {verbScanning
                                ? `جارٍ فحص: ${verbScanProgress.currentLabel}`
                                : verbScanCancelled
                                ? 'تم إيقاف الفحص'
                                : 'اكتمل فحص الأفعال'}
                            </span>
                          </span>
                          <span className="font-mono-num shrink-0">
                            {verbScanProgress.done} / {verbScanProgress.total}
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-violet-200/70 dark:bg-violet-950 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-violet-700 dark:bg-violet-500 transition-all duration-300"
                            style={{
                              width: `${
                                verbScanProgress.total > 0
                                  ? Math.round((verbScanProgress.done / verbScanProgress.total) * 100)
                                  : 0
                              }%`,
                            }}
                          />
                        </div>
                      </div>
                    ) : null}

                    {verbScanResults.length > 0 ? (() => {
                      const addedEntries = verbScanResults.filter((r) => r.status === 'added');
                      const noneEntries = verbScanResults.filter((r) => r.status === 'none_new');
                      const errorEntries = verbScanResults.filter((r) => r.status === 'error');
                      const totalVerbsAdded = addedEntries.reduce(
                        (s, r) => s + r.addedVerbs.length,
                        0
                      );
                      const sortedDisplay = [
                        ...addedEntries,
                        ...errorEntries,
                        ...noneEntries,
                      ].filter((r) => r.status !== 'skipped_no_sentence');

                      return (
                        <div className="space-y-2 pt-1 border-t border-violet-200/70 dark:border-violet-800/60">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-medium">
                              <span className="text-emerald-700 dark:text-emerald-400">
                                أُضيفت أفعال: {addedEntries.length} كلمة ({totalVerbsAdded} فعل)
                              </span>
                              <span className="text-slate-600 dark:text-slate-400">
                                مؤكدة بلا جديد: {noneEntries.length}
                              </span>
                              {errorEntries.length > 0 ? (
                                <span className="text-rose-700 dark:text-rose-400">
                                  تعذر فحصها: {errorEntries.length}
                                </span>
                              ) : null}
                            </div>

                            {!verbScanning && errorEntries.length > 0 ? (
                              <button
                                type="button"
                                onClick={() => {
                                  const errorIds = new Set(errorEntries.map((e) => e.wordId));
                                  const retryItems = filteredItems.filter((it) =>
                                    errorIds.has(it.word.id)
                                  );
                                  if (retryItems.length > 0) void runVerbScan(retryItems);
                                }}
                                className="px-2 py-0.5 text-[11px] font-semibold text-rose-700 dark:text-rose-300 bg-white dark:bg-slate-900 border border-rose-300 dark:border-rose-700 rounded hover:bg-rose-50"
                              >
                                إعادة الفاشلة ({errorEntries.length})
                              </button>
                            ) : null}
                          </div>

                          {sortedDisplay.length > 0 ? (
                            <div className="max-h-40 overflow-y-auto divide-y divide-violet-100 dark:divide-violet-900/50 rounded-lg border border-violet-200/60 dark:border-violet-800/60 bg-white dark:bg-slate-900">
                              {sortedDisplay.map((res) => (
                                <button
                                  key={res.wordId}
                                  type="button"
                                  onClick={() => {
                                    const found = filteredItems.find((it) => it.word.id === res.wordId);
                                    if (found) handleOpenDetails(found);
                                  }}
                                  className="w-full px-2.5 py-1.5 flex items-center justify-between gap-2 text-right hover:bg-slate-50 dark:hover:bg-slate-800/50 text-[11px]"
                                >
                                  <div className="min-w-0 flex items-center gap-1.5">
                                    <span
                                      dir="ltr"
                                      className="font-latin font-bold text-slate-900 dark:text-slate-100 truncate"
                                    >
                                      {res.wordLabel}
                                    </span>
                                    <span className="text-slate-500 dark:text-slate-400 truncate">
                                      {res.arabicLabel}
                                    </span>
                                  </div>
                                  <span
                                    className={`shrink-0 font-semibold ${
                                      res.status === 'added'
                                        ? 'text-emerald-700 dark:text-emerald-400'
                                        : res.status === 'error'
                                        ? 'text-rose-700 dark:text-rose-400'
                                        : 'text-slate-500 dark:text-slate-400'
                                    }`}
                                  >
                                    {res.status === 'added' ? (
                                      <span dir="ltr" className="font-latin">
                                        +{res.addedVerbs.join(', ')}
                                      </span>
                                    ) : res.status === 'error' ? (
                                      'تعذر الفحص'
                                    ) : (
                                      'مؤكدة ✓'
                                    )}
                                  </span>
                                </button>
                              ))}
                            </div>
                          ) : null}
                        </div>
                      );
                    })() : null}
                  </div>
                ) : null}
              </div>
            ) : null}

            {/* List Content */}
            {loading ? (
              <div className="space-y-2.5 py-4">
                {[1, 2, 3, 4].map((row) => (
                  <div
                    key={row}
                    className="h-16 rounded-xl bg-slate-100 dark:bg-slate-800 animate-pulse"
                  />
                ))}
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="p-8 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-center space-y-2.5">
                <CheckCircle2 className="w-9 h-9 mx-auto text-emerald-600 dark:text-emerald-400" />
                <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {searchQuery.trim()
                    ? 'لا توجد كلمات مطابقة لبحثك في هذه القائمة'
                    : activeTab === 'due'
                    ? 'لا توجد مراجعات مجدولة مستحقة الآن في هذا القسم'
                    : activeTab === 'new'
                    ? 'لا توجد كلمات جديدة متبقية في حصة اليوم'
                    : 'أحسنت! اكتملت قائمة اليوم لهذا القسم'}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 max-w-lg mx-auto leading-relaxed">
                  {searchQuery.trim()
                    ? 'جرّب كلمة بحث أخرى أو امسح البحث.'
                    : activeTab === 'daily' && pendingDueCount > 0
                    ? `استكملت حصة المراجعة اليومية، ويمكنك استعراض ${pendingDueCount} مراجعة مستحقة إضافية من تبويب «المراجعات فقط».`
                    : meta && meta.totalUnlearnedInTarget > 0 && meta.remainingNewQuota === 0
                    ? `تم استيفاء الحد اليومي للكلمات الجديدة في هذا ال${targetType} (${meta.usedTodayGlobalCount} / ${meta.newWordsPerDay})، وتتبقى ${meta.totalUnlearnedInTarget} كلمة تُرحَّل للغد تلقائيًا.`
                    : 'جميع الكلمات المراجعة لا تزال في فترة التذكر الآمنة.'}
                </p>
                {activeTab === 'daily' && pendingDueCount > 0 && !searchQuery.trim() ? (
                  <button
                    type="button"
                    onClick={() => setActiveTab('due')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded-lg"
                  >
                    <CalendarCheck className="w-3.5 h-3.5" />
                    <span>عرض المراجعات المستحقة ({pendingDueCount})</span>
                  </button>
                ) : null}
              </div>
            ) : (
              <div className="border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
                {filteredItems.map((item, idx) => {
                  const m = item.meanings[0];
                  if (!m) return null;
                  const ls = item.learningStates[m.id];
                  const isReviewed = Boolean(ls && ls.reviewCount > 0);
                  const dueInfo = isReviewed ? formatDueStatusArabic(ls) : null;
                  const dueMs = isReviewed ? getLearningStateDueMs(ls) : 0;
                  const isScheduledOverdue = Boolean(dueInfo?.isOverdue || (isReviewed && dueMs <= Date.now()));
                  const fullGerman = `${item.word.article ? `${item.word.article} ` : ''}${item.word.germanWord}`;

                  return (
                    <div
                      key={`${item.word.id}_${m.id}`}
                      onClick={() => handleOpenDetails(item)}
                      className="px-2.5 py-2 sm:px-3.5 sm:py-2 flex items-center justify-between gap-2 bg-white dark:bg-slate-900 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
                    >
                      <div className="flex items-start gap-2 min-w-0 flex-1">
                        <span className="mt-1 w-4 text-center text-[10px] font-mono-num text-slate-400 shrink-0">
                          {idx + 1}
                        </span>
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="shrink-0 mt-0.5"
                        >
                          <PronounceButton
                            text={fullGerman}
                            settings={settings}
                            onWarning={(warn) => setWarnText(warn)}
                          />
                        </div>
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                            <div
                              dir="ltr"
                              className="text-sm font-bold font-latin text-slate-900 dark:text-slate-100 inline-flex items-center gap-1"
                            >
                              {item.word.article ? (
                                <ArticleBadge article={item.word.article} size="xs" />
                              ) : null}
                              <span>{item.word.germanWord}</span>
                            </div>
                            <span className="text-xs sm:text-sm text-sky-800 dark:text-sky-300 font-medium">
                              {m.arabicTranslation}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                            <span>{item.word.partOfSpeech.replace('_', ' ')}</span>
                            <span aria-hidden="true">·</span>
                            {isReviewed && dueInfo ? (
                              <>
                                <span
                                  className={`font-semibold ${
                                    isScheduledOverdue
                                      ? 'text-amber-700 dark:text-amber-400'
                                      : 'text-indigo-700 dark:text-indigo-300'
                                  }`}
                                >
                                  {dueInfo.label}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono-num">مراجعات: {ls.reviewCount}</span>
                              </>
                            ) : (
                              <span className="inline-flex items-center gap-0.5 font-semibold text-emerald-700 dark:text-emerald-400">
                                <Sparkles className="w-2.5 h-2.5" />
                                <span>جديدة</span>
                              </span>
                            )}
                            {(() => {
                              const todayKey = getLocalDayKey();
                              const reqModes = getRequiredMasteryModesForMeaning({
                                word: item.word,
                                meaning: m,
                                hasConjugations: (m.verbConjugationIds?.length ?? 0) > 0,
                              });
                              const dailyProg = getDailyCycleProgress(
                                ls,
                                reqModes,
                                todayKey
                              );
                              const activeCycle = getActiveDailyCycle(ls, todayKey);
                              const needsRetryCount = activeCycle
                                ? Object.values(activeCycle.modeResults).filter(
                                    (r) => r && !r.passed
                                  ).length
                                : 0;
                              const endOfTodayMs = getEndOfTodayMs();
                              const isFutureScheduled = isReviewed && dueMs > endOfTodayMs;
                              const isCompletedAllToday =
                                dailyProg.allCompletedToday || isFutureScheduled;
                              if (
                                dailyProg.completedCount === 0 &&
                                !isCompletedAllToday &&
                                needsRetryCount === 0
                              ) {
                                return null;
                              }
                              return (
                                <>
                                  {dailyProg.completedCount > 0 || isCompletedAllToday ? (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span
                                        className={`font-mono-num font-semibold ${
                                          isCompletedAllToday
                                            ? 'text-emerald-700 dark:text-emerald-400'
                                            : 'text-sky-700 dark:text-sky-400'
                                        }`}
                                      >
                                        {isCompletedAllToday
                                          ? 'مكتملة اليوم ✓'
                                          : `اليوم: ${dailyProg.completedCount}/${dailyProg.totalRequired}`}
                                      </span>
                                    </>
                                  ) : null}
                                  {needsRetryCount > 0 ? (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="font-mono-num font-semibold text-rose-700 dark:text-rose-400">
                                        يحتاج إعادة: {needsRetryCount}
                                      </span>
                                    </>
                                  ) : null}
                                </>
                              );
                            })()}
                            {m.germanSentence?.trim() ? (
                              <>
                                <span aria-hidden="true">·</span>
                                {(m.verbConjugationIds?.length ?? 0) > 0 ? (
                                  <span className="font-mono-num font-medium text-violet-700 dark:text-violet-400">
                                    أفعال: {m.verbConjugationIds.length}
                                  </span>
                                ) : (
                                  <span className="font-medium text-amber-700 dark:text-amber-400">
                                    بلا أفعال
                                  </span>
                                )}
                              </>
                            ) : null}
                          </div>

                          {showExamples && m.germanSentence ? (
                            <div className="text-[11px] text-slate-600 dark:text-slate-400 space-y-0.5 pt-0.5">
                              <div dir="ltr" className="font-latin text-slate-700 dark:text-slate-300 text-left">
                                {m.germanSentence}
                              </div>
                              {m.arabicSentenceTranslation ? (
                                <div className="text-slate-500 dark:text-slate-400">
                                  {m.arabicSentenceTranslation}
                                </div>
                              ) : null}
                            </div>
                          ) : null}
                        </div>
                      </div>

                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="shrink-0"
                      >
                        <button
                          type="button"
                          onClick={() => handleOpenDetails(item)}
                          aria-label={`تفاصيل ${item.word.germanWord}`}
                          className="inline-flex items-center gap-1 p-1.5 sm:px-2 sm:py-1 text-[11px] font-medium border border-[#E2E8F0] dark:border-slate-700 rounded-md text-[#111827] dark:text-slate-200 hover:border-[#2563EB] hover:text-[#2563EB] dark:hover:text-blue-400 whitespace-nowrap"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">التفاصيل</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="shrink-0 px-3 pt-2 sm:px-4 sm:pt-2.5 safe-modal-footer border-t border-[#E2E8F0] dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-2 py-1 sm:px-2.5 sm:py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 rounded-lg whitespace-nowrap"
            >
              إغلاق
            </button>

            <div className="flex flex-wrap items-center justify-end gap-1 sm:gap-1.5">
              {!loading && filteredItems.length > 0 ? (
                <button
                  type="button"
                  disabled={verbScanning}
                  onClick={handleOpenVerbScanPanel}
                  title="فحص جمل كلمات القائمة الحالية لاستخراج الأفعال الناقصة"
                  className={`inline-flex items-center gap-1 px-2 py-1 sm:px-2.5 sm:py-1.5 text-xs font-semibold rounded-lg border whitespace-nowrap transition-colors disabled:opacity-60 ${
                    verbScanPanelOpen
                      ? 'text-white bg-violet-700 border-violet-700'
                      : 'text-violet-700 dark:text-violet-200 bg-violet-50 dark:bg-violet-950/40 border-violet-200 dark:border-violet-800 hover:border-violet-500'
                  }`}
                >
                  {verbScanning ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <ScanSearch className="w-3.5 h-3.5" />
                  )}
                  <span>{verbScanning ? 'جارٍ الفحص...' : 'فحص الأفعال'}</span>
                </button>
              ) : null}

              {!loading && tabItems.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setTodayVerbsOpen(true)}
                  title="تعلم واختبار جميع أفعال قائمة اليوم (الموجودة في القائمة والمستخرجة من الجمل)"
                  className="inline-flex items-center gap-1 px-2 py-1 sm:px-2.5 sm:py-1.5 text-xs font-semibold text-teal-700 dark:text-teal-200 bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 hover:border-teal-500 rounded-lg whitespace-nowrap transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>تعلم أفعال اليوم</span>
                </button>
              ) : null}

              {!loading && filteredItems.length > 0 ? (
                <button
                  type="button"
                  disabled={exporting}
                  onClick={() => void handleExportList()}
                  title="تصدير القائمة الحالية مع الأفعال المرتبطة وتصريفاتها إلى Excel"
                  className="inline-flex items-center gap-1 px-2 py-1 sm:px-2.5 sm:py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-700 hover:border-[#2563EB] hover:text-[#2563EB] dark:hover:text-blue-400 rounded-lg whitespace-nowrap transition-colors disabled:opacity-60 disabled:cursor-wait"
                >
                  {exporting ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Download className="w-3.5 h-3.5" />
                  )}
                  <span>{exporting ? 'جاري التصدير...' : 'تصدير'}</span>
                </button>
              ) : null}

              {!loading && tabItems.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setRoleplayOpen(true)}
                  title="بدء حوار ألماني تفاعلي باستخدام كلمات اليوم"
                  className="inline-flex items-center gap-1 px-2 py-1 sm:px-2.5 sm:py-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-200 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 hover:border-indigo-500 rounded-lg whitespace-nowrap transition-colors"
                >
                  <MessagesSquare className="w-3.5 h-3.5" />
                  <span>حوار</span>
                </button>
              ) : null}

              {onOpenStory && tabItems.length > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenStory();
                  }}
                  className="inline-flex items-center gap-1 px-2 py-1 sm:px-2.5 sm:py-1.5 text-xs font-semibold text-[#059669] dark:text-emerald-200 bg-[#ECFDF5] dark:bg-emerald-950/40 border border-[#A7F3D0] dark:border-emerald-800 hover:border-[#059669] rounded-lg whitespace-nowrap"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>قصة</span>
                </button>
              ) : null}

              {(activeTab === 'due'
                ? hasVisibleDueItems
                : activeTab === 'new'
                ? hasVisibleNewItems
                : hasVisibleDailyItems) ? (
                <button
                  type="button"
                  onClick={handleStartStudySession}
                  className="inline-flex items-center gap-1 px-2.5 py-1 sm:px-3 sm:py-1.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded-lg whitespace-nowrap"
                >
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>
                    {activeTab === 'due'
                      ? pendingDueCount > 0
                        ? `ابدأ المراجعات (${pendingDueCount})`
                        : 'إعادة مراجعة المكتملة'
                      : activeTab === 'new'
                      ? pendingNewCount > 0
                        ? `ابدأ الجديدة (${pendingNewCount})`
                        : 'إعادة الجديدة المكتملة'
                      : pendingDailyCount > 0
                      ? `ابدأ اليوم (${pendingDailyCount})`
                      : 'إعادة مراجعة اليوم'}
                  </span>
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      {/* Standalone modals when opened from a folder card */}
      {!onOpenWordDetails ? (
        <WordDetailsModal
          open={Boolean(standaloneDetailsItem)}
          userId={userId}
          item={standaloneDetailsItem}
          settings={settings}
          onClose={() => setStandaloneDetailsItem(null)}
          onOpenGrammarLesson={(lessonId) => {
            setStandaloneDetailsItem(null);
            onClose();
            onOpenGrammarLesson?.(lessonId);
          }}
          onUpdated={() => {
            void loadPlan(true, true);
            onDataMutated?.('words');
          }}
        />
      ) : null}

      {!onStartQuiz && standaloneQuizScope ? (
        <StudyQuizModal
          open={Boolean(standaloneQuizScope)}
          userId={userId}
          scopeTitle={targetName}
          settings={settings}
          hasSelectedWords={false}
          initialScope={standaloneQuizScope}
          enableDailyPlan
          dailyPlanMeta={meta}
          preservePriorityOrder
          targetScope={{ targetType, targetId }}
          loadItems={async (scope) => {
            const freshPlan = await fetchTargetDailySessionPlan({
              userId,
              targetType,
              targetId,
              newWordsPerDay: targetNewWordsPerDay,
              sessionMaxQuestions: targetSessionMaxQuestions,
              withConjugations: true,
            });
            setPlan(freshPlan);
            const mergeLists = (primary: WordWithDetails[], extra: WordWithDetails[]) => {
              if (extra.length === 0) return primary;
              const seen = new Set<string>();
              const out: WordWithDetails[] = [];
              for (const entry of [...primary, ...extra]) {
                const key = entry.meanings[0]?.id ?? entry.word.id;
                if (seen.has(key)) continue;
                seen.add(key);
                out.push(entry);
              }
              return out;
            };
            if (scope === 'due') {
              return mergeLists(
                freshPlan.scheduledOnlyItems,
                freshPlan.completedReviewTodayItems ?? []
              );
            }
            if (scope === 'new') {
              const todayKey = getLocalDayKey();
              const pendingOrPartialNew = freshPlan.dailyItems.filter((item) => {
                const m = item.meanings[0];
                if (!m) return false;
                const ls = item.learningStates[m.id];
                return (
                  !ls ||
                  ls.reviewCount <= 0 ||
                  ls.firstLearnedDay === todayKey ||
                  freshPlan.quotaState.newMeaningIds.has(m.id)
                );
              });
              return mergeLists(pendingOrPartialNew, freshPlan.completedNewTodayItems ?? []);
            }
            if (scope === 'all') return freshPlan.allRespectingQuotaItems;
            return mergeLists(freshPlan.dailyItems, freshPlan.completedTodayItems ?? []);
          }}
          onClose={() => setStandaloneQuizScope(null)}
          onSessionProgressSaved={() => {
            void loadPlan(true);
            onDataMutated?.('reviews');
          }}
        />
      ) : null}

      <RoleplayDialogueModal
        open={roleplayOpen}
        scopeTitle={targetName}
        items={tabItems}
        settings={settings}
        onClose={() => setRoleplayOpen(false)}
      />

      <TodayVerbsStudyModal
        open={todayVerbsOpen}
        userId={userId}
        scopeTitle={targetName}
        tabLabel={
          activeTab === 'due'
            ? 'المراجعات المستحقة'
            : activeTab === 'new'
            ? 'الكلمات الجديدة'
            : 'قائمة اليوم'
        }
        items={tabItems}
        allPoolItems={plan?.allItemsRaw}
        settings={settings}
        onClose={() => setTodayVerbsOpen(false)}
        onVerbsUpdated={() => {
          void loadPlan(true, true);
          onDataMutated?.('words');
        }}
      />
    </>
  );
}
