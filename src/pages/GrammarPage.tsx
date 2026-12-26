import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleDot,
  HelpCircle,
  Layers,
  Loader2,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  StickyNote,
  Table2,
  X,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { formatFirestoreErrorForUser } from '../supabase/client';
import { ArticleBadge, getArticleTheme } from '../components/ArticleBadge';
import { GeneratedGrammarQuizPanel } from '../components/GeneratedGrammarQuizPanel';
import { PronounceButton } from '../components/PronounceButton';
import {
  A1_VS_A2_COMPARISON,
  GRAMMAR_LESSONS,
  GRAMMAR_LEVEL_LABELS,
  GRAMMAR_SECTIONS_BY_LEVEL,
  getGrammarLessonsByLevel,
  getGrammarSectionMeta,
} from '../data/grammarCurriculum';
import { askGrammarHelperApi, type GrammarHelperApiResponse } from '../services/apiClient';
import {
  fetchAllGrammarProgress,
  fetchUserWordsSampleForGrammar,
  saveGrammarProgress,
  type UserVocabSnippet,
} from '../services/grammarRepository';
import type {
  GrammarCategory,
  GrammarExercise,
  GrammarLesson,
  GrammarLevel,
  GrammarProgress,
} from '../types/grammar';
import type { AppSettings } from '../types/vocab';

interface GrammarPageProps {
  userId: string;
  settings: AppSettings;
  isActive?: boolean;
  vocabRefreshVersion?: number;
  initialLessonId?: string | null;
  onClearInitialLesson?: () => void;
}

type LessonTab = 'explanation' | 'vocab' | 'exercises' | 'ai_notes';

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function GrammarPage({
  userId,
  settings,
  isActive = true,
  vocabRefreshVersion = 0,
  initialLessonId,
  onClearInitialLesson,
}: GrammarPageProps) {
  const [progressMap, setProgressMap] = useState<Record<string, GrammarProgress>>({});
  const [vocabSnippets, setVocabSnippets] = useState<UserVocabSnippet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Level & Filters
  const [selectedLevel, setSelectedLevel] = useState<GrammarLevel>(
    settings.proficiencyLevel === 'A2' ? 'A2' : 'A1'
  );
  const [showComparison, setShowComparison] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<'all' | GrammarCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    nomen_artikel: true,
  });

  // Active lesson state
  const [activeLessonId, setActiveLessonId] = useState<string | null>(initialLessonId || null);
  const [lessonTab, setLessonTab] = useState<LessonTab>('explanation');
  const [speechWarning, setSpeechWarning] = useState<string | null>(null);

  // Exercises state
  const [choiceAnswers, setChoiceAnswers] = useState<Record<string, number>>({});
  const [reorderBank, setReorderBank] = useState<Record<string, Array<{ id: number; text: string }>>>({});
  const [reorderSelected, setReorderSelected] = useState<Record<string, Array<{ id: number; text: string }>>>({});
  const [reorderChecked, setReorderChecked] = useState<Record<string, boolean>>({});
  const [savingProgress, setSavingProgress] = useState(false);
  const [quizSavedBanner, setQuizSavedBanner] = useState<string | null>(null);

  // AI Helper & Personal notes state
  const [aiMode, setAiMode] = useState<'ask' | 'check_sentence' | 'extra_examples'>('extra_examples');
  const [aiInput, setAiInput] = useState('');
  const [aiBusy, setAiBusy] = useState(false);
  const [aiResult, setAiResult] = useState<GrammarHelperApiResponse | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);
  const [notesSavedMsg, setNotesSavedMsg] = useState<string | null>(null);

  const hasLoadedRef = useRef(false);
  const lastVocabVersionRef = useRef(vocabRefreshVersion);

  const loadGrammarData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [prog, words] = await Promise.all([
        fetchAllGrammarProgress(userId),
        fetchUserWordsSampleForGrammar(userId, 90),
      ]);
      setProgressMap(prog);
      setVocabSnippets(words);
    } catch (err) {
      setError(formatFirestoreErrorForUser(err, 'تعذر تحميل بيانات القواعد.'));
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (!isActive) return;

    if (!hasLoadedRef.current) {
      hasLoadedRef.current = true;
      lastVocabVersionRef.current = vocabRefreshVersion;
      void loadGrammarData();
      return;
    }

    if (vocabRefreshVersion !== lastVocabVersionRef.current) {
      lastVocabVersionRef.current = vocabRefreshVersion;
      void fetchUserWordsSampleForGrammar(userId, 90)
        .then((words) => {
          setVocabSnippets(words);
        })
        .catch(() => {
          // Keep existing vocab snippets if silent refresh fails transiently
        });
    }
  }, [isActive, vocabRefreshVersion, userId, loadGrammarData]);

  useEffect(() => {
    if (initialLessonId) {
      const target = GRAMMAR_LESSONS.find((l) => l.id === initialLessonId);
      if (target) {
        setSelectedLevel(target.level);
      }
      setActiveLessonId(initialLessonId);
      setLessonTab('explanation');
      onClearInitialLesson?.();
    }
  }, [initialLessonId, onClearInitialLesson]);

  const activeLesson: GrammarLesson | null = useMemo(() => {
    if (!activeLessonId) return null;
    return GRAMMAR_LESSONS.find((l) => l.id === activeLessonId) ?? null;
  }, [activeLessonId]);

  const initExercisesForLesson = useCallback((lesson: GrammarLesson) => {
    setChoiceAnswers({});
    const bank: Record<string, Array<{ id: number; text: string }>> = {};
    const selected: Record<string, Array<{ id: number; text: string }>> = {};
    for (const ex of lesson.exercises) {
      if (ex.type === 'reorder') {
        const items = ex.tokens.map((text, idx) => ({ id: idx, text }));
        bank[ex.id] = shuffleArray(items);
        selected[ex.id] = [];
      }
    }
    setReorderBank(bank);
    setReorderSelected(selected);
    setReorderChecked({});
    setQuizSavedBanner(null);
  }, []);

  useEffect(() => {
    if (!activeLesson) return;
    initExercisesForLesson(activeLesson);
    setAiResult(null);
    setAiError(null);
    setAiInput('');
    setNotesDraft(progressMap[activeLesson.id]?.personalNotes ?? '');
    setNotesSavedMsg(null);
  }, [activeLesson?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const a1TotalCount = useMemo(() => getGrammarLessonsByLevel('A1').length, []);
  const a2TotalCount = useMemo(() => getGrammarLessonsByLevel('A2').length, []);

  const sectionOrderForLevel = useMemo(
    () => GRAMMAR_SECTIONS_BY_LEVEL[selectedLevel],
    [selectedLevel]
  );

  const categoriesForLevel: Array<'all' | GrammarCategory> = useMemo(
    () => ['all', ...sectionOrderForLevel],
    [sectionOrderForLevel]
  );

  const levelLessons = useMemo(
    () => getGrammarLessonsByLevel(selectedLevel),
    [selectedLevel]
  );

  const filteredLessons = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return levelLessons.filter((lesson) => {
      if (categoryFilter !== 'all' && lesson.category !== categoryFilter) return false;
      if (q) {
        const catMeta = getGrammarSectionMeta(selectedLevel, lesson.category);
        const haystack =
          `${lesson.order} ${lesson.titleArabic} ${lesson.titleGerman} ${lesson.summaryArabic} ${catMeta.labelArabic} ${catMeta.labelGerman}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [levelLessons, selectedLevel, categoryFilter, searchQuery]);

  const groupedSections = useMemo(() => {
    return sectionOrderForLevel
      .map((cat) => ({
        category: cat,
        meta: getGrammarSectionMeta(selectedLevel, cat),
        lessons: filteredLessons.filter((l) => l.category === cat),
      }))
      .filter((g) => g.lessons.length > 0);
  }, [sectionOrderForLevel, selectedLevel, filteredLessons]);

  const completedCount = useMemo(() => {
    return levelLessons.filter((l) => progressMap[l.id]?.completed).length;
  }, [levelLessons, progressMap]);

  const progressPercent = useMemo(() => {
    if (levelLessons.length === 0) return 0;
    return Math.round((completedCount / levelLessons.length) * 100);
  }, [completedCount, levelLessons.length]);

  const handleSelectLevel = (lvl: GrammarLevel) => {
    setSelectedLevel(lvl);
    setCategoryFilter('all');
    setExpandedSections({ nomen_artikel: true });
  };

  const toggleSectionExpanded = (cat: GrammarCategory) => {
    setExpandedSections((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  const handleExpandCollapseAll = (expand: boolean) => {
    const next: Record<string, boolean> = {};
    for (const cat of sectionOrderForLevel) {
      next[cat] = expand;
    }
    setExpandedSections(next);
  };

  const matchedUserWords = useMemo(() => {
    if (!activeLesson) return [];
    const rule = activeLesson.vocabMatchRule;
    const matches = vocabSnippets.filter((item) => {
      if (rule.partsOfSpeech && rule.partsOfSpeech.length > 0) {
        if (!rule.partsOfSpeech.includes(item.word.partOfSpeech)) return false;
      }
      if (rule.articles && rule.articles.length > 0) {
        if (!rule.articles.includes(item.word.article as 'der' | 'die' | 'das' | 'die (Pl.)')) {
          return false;
        }
      }
      if (rule.keywords && rule.keywords.length > 0) {
        const gw = item.word.germanWord.toLowerCase();
        const hasKeyword = rule.keywords.some((kw) => gw.startsWith(kw));
        if (!hasKeyword) return true; // Keep general verbs if none match prefix, prioritize prefix matches below
      }
      return true;
    });

    if (rule.keywords && rule.keywords.length > 0) {
      const kwList = rule.keywords;
      return [...matches]
        .sort((a, b) => {
          const aMatch = kwList.some((kw) => a.word.germanWord.toLowerCase().startsWith(kw)) ? 1 : 0;
          const bMatch = kwList.some((kw) => b.word.germanWord.toLowerCase().startsWith(kw)) ? 1 : 0;
          return bMatch - aMatch;
        })
        .slice(0, 12);
    }

    return matches.slice(0, 12);
  }, [activeLesson, vocabSnippets]);

  const handleToggleComplete = async (lesson: GrammarLesson) => {
    const existing = progressMap[lesson.id] ?? null;
    const nextCompleted = !(existing?.completed ?? false);
    setSavingProgress(true);
    try {
      const saved = await saveGrammarProgress({
        userId,
        lessonId: lesson.id,
        completed: nextCompleted,
        existing,
      });
      setProgressMap((prev) => ({ ...prev, [lesson.id]: saved }));
    } catch (err) {
      setError(formatFirestoreErrorForUser(err, 'تعذر حفظ حالة الدرس.'));
    } finally {
      setSavingProgress(false);
    }
  };

  const evaluateExerciseCorrect = (ex: GrammarExercise): boolean | null => {
    if (ex.type === 'choice') {
      const chosen = choiceAnswers[ex.id];
      if (typeof chosen !== 'number') return null;
      return chosen === ex.correctIndex;
    }
    if (!reorderChecked[ex.id]) return null;
    const built = (reorderSelected[ex.id] || [])
      .map((t) => t.text.trim())
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
    return built.toLowerCase() === ex.correctSentence.trim().toLowerCase();
  };

  const handleSaveExerciseScore = async () => {
    if (!activeLesson) return;
    const total = activeLesson.exercises.length;
    if (total === 0) return;

    let answered = 0;
    let correct = 0;
    for (const ex of activeLesson.exercises) {
      const res = evaluateExerciseCorrect(ex);
      if (res !== null) {
        answered += 1;
        if (res) correct += 1;
      }
    }

    if (answered < total) {
      setQuizSavedBanner('يرجى الإجابة على جميع التمارين وفحصها أولاً لحفظ نتيجتك.');
      return;
    }

    const scorePercent = Math.round((correct / total) * 100);
    setSavingProgress(true);
    setQuizSavedBanner(null);
    try {
      const saved = await saveGrammarProgress({
        userId,
        lessonId: activeLesson.id,
        quizScore: scorePercent,
        existing: progressMap[activeLesson.id] ?? null,
      });
      setProgressMap((prev) => ({ ...prev, [activeLesson.id]: saved }));
      setQuizSavedBanner(
        scorePercent >= 60
          ? `أحسنت! نتيجتك ${scorePercent}% (${correct}/${total}) وتم توثيق إتمام الدرس.`
          : `نتيجتك ${scorePercent}% (${correct}/${total}). يمكنك مراجعة الشرح وإعادة المحاولة للوصول إلى 60%+.`
      );
    } catch (err) {
      setQuizSavedBanner(formatFirestoreErrorForUser(err, 'تعذر حفظ النتيجة.'));
    } finally {
      setSavingProgress(false);
    }
  };

  const handleAskAi = async () => {
    if (!activeLesson) return;
    if ((aiMode === 'ask' || aiMode === 'check_sentence') && !aiInput.trim()) {
      setAiError('يرجى كتابة سؤالك أو جملتك الألمانية أولاً.');
      return;
    }
    setAiBusy(true);
    setAiError(null);
    try {
      const userWordTokens = matchedUserWords
        .slice(0, 10)
        .map((s) => (s.word.article ? `${s.word.article} ${s.word.germanWord}` : s.word.germanWord));

      const res = await askGrammarHelperApi({
        mode: aiMode,
        lessonTitleArabic: activeLesson.titleArabic,
        lessonTitleGerman: activeLesson.titleGerman,
        level: activeLesson.level,
        userInput: aiMode === 'extra_examples' ? undefined : aiInput.trim(),
        userWords: userWordTokens,
        model: settings.aiModel,
      });
      setAiResult(res);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'تعذر الاتصال بالمساعد النحوي الذكي.');
    } finally {
      setAiBusy(false);
    }
  };

  const handleSaveNotes = async () => {
    if (!activeLesson) return;
    setSavingNotes(true);
    setNotesSavedMsg(null);
    try {
      const saved = await saveGrammarProgress({
        userId,
        lessonId: activeLesson.id,
        personalNotes: notesDraft,
        existing: progressMap[activeLesson.id] ?? null,
      });
      setProgressMap((prev) => ({ ...prev, [activeLesson.id]: saved }));
      setNotesSavedMsg('تم حفظ ملاحظاتك الشخصية بنجاح.');
    } catch (err) {
      setNotesSavedMsg(formatFirestoreErrorForUser(err, 'تعذر حفظ الملاحظات.'));
    } finally {
      setSavingNotes(false);
    }
  };

  const handleOpenPrevNext = (direction: -1 | 1) => {
    if (!activeLesson) return;
    const sameLevelLessons = getGrammarLessonsByLevel(activeLesson.level);
    const idx = sameLevelLessons.findIndex((l) => l.id === activeLesson.id);
    const next = sameLevelLessons[idx + direction];
    if (next) {
      setActiveLessonId(next.id);
      setLessonTab('explanation');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // ==================== LESSON DETAIL VIEW ====================
  if (activeLesson) {
    const lessonProgress = progressMap[activeLesson.id];
    const isCompleted = Boolean(lessonProgress?.completed);
    const sameLevelLessons = getGrammarLessonsByLevel(activeLesson.level);
    const currentIdx = sameLevelLessons.findIndex((l) => l.id === activeLesson.id);
    const hasPrev = currentIdx > 0;
    const hasNext = currentIdx < sameLevelLessons.length - 1;
    const activeSectionMeta = getGrammarSectionMeta(activeLesson.level, activeLesson.category);
    const siblingLessons = sameLevelLessons.filter((l) => l.category === activeLesson.category);

    return (
      <div className="space-y-5">
        {/* Sub-Navigation Controls Bar */}
        <div className="bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => setActiveLessonId(null)}
            className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-[#64748B] dark:text-slate-200 bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-700 hover:border-[#2563EB] hover:text-[#111827] dark:hover:border-blue-500 dark:hover:text-white rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowRight className="w-3.5 h-3.5" />
            <span>العودة إلى دليل القواعد</span>
          </button>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                disabled={!hasPrev}
                onClick={() => handleOpenPrevNext(-1)}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#64748B] dark:text-slate-200 bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-700 disabled:opacity-40 rounded-md hover:border-[#2563EB] hover:text-[#111827] dark:hover:text-white transition-colors whitespace-nowrap"
              >
                <ChevronRight className="w-3.5 h-3.5" />
                <span>السابق</span>
              </button>
              <button
                type="button"
                disabled={!hasNext}
                onClick={() => handleOpenPrevNext(1)}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#64748B] dark:text-slate-200 bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-700 disabled:opacity-40 rounded-md hover:border-[#2563EB] hover:text-[#111827] dark:hover:text-white transition-colors whitespace-nowrap"
              >
                <span>التالي</span>
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              disabled={savingProgress}
              onClick={() => void handleToggleComplete(activeLesson)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                isCompleted
                  ? 'bg-[#059669] text-white border-[#059669] hover:bg-emerald-700'
                  : 'bg-[#ECFDF5] dark:bg-emerald-950/40 text-[#059669] dark:text-emerald-300 border-[#A7F3D0] dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-950/70'
              }`}
            >
              {savingProgress ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5" />
              )}
              <span>{isCompleted ? 'مكتمل' : 'تحديد كمكتمل'}</span>
            </button>
          </div>
        </div>

        {/* Two-Zone Lesson Workspace on Desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)] gap-6 items-start">
          {/* Desktop Section Navigator Sidebar */}
          <aside className="hidden lg:block sticky top-20 bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="p-4 border-b border-[#E2E8F0] dark:border-slate-800 bg-[#FAFAFC] dark:bg-slate-950/60 space-y-0.5">
              <div className="text-[11px] font-mono-num font-bold tracking-wider text-[#2563EB] dark:text-blue-400">
                {activeLesson.level} · القسم {String(activeSectionMeta.order).padStart(2, '0')}
              </div>
              <div className="text-sm font-bold text-[#111827] dark:text-slate-100">
                {activeSectionMeta.labelArabic}
              </div>
              <div className="text-xs font-latin text-[#94A3B8] dark:text-slate-400 truncate" dir="ltr">
                {activeSectionMeta.labelGerman}
              </div>
            </div>

            <div className="max-h-[calc(100vh-14rem)] overflow-y-auto p-2 space-y-1">
              {siblingLessons.map((sib) => {
                const isCurrent = sib.id === activeLesson.id;
                const sibDone = Boolean(progressMap[sib.id]?.completed);
                return (
                  <button
                    key={sib.id}
                    type="button"
                    onClick={() => {
                      setActiveLessonId(sib.id);
                      setLessonTab('explanation');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`w-full text-right px-3 py-2.5 rounded-md text-xs transition-colors flex items-center justify-between gap-2 border ${
                      isCurrent
                        ? 'bg-[#EFF6FF] dark:bg-blue-950/50 text-[#2563EB] dark:text-blue-300 font-bold border-blue-600/15 dark:border-blue-700/40'
                        : 'text-[#64748B] dark:text-slate-300 border-transparent hover:bg-[#F8FAFC] dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <span className="min-w-0 leading-snug flex items-start gap-1.5">
                      <span className="font-mono-num opacity-65 shrink-0">
                        {sib.order}.
                      </span>
                      <span className="truncate">{sib.titleArabic}</span>
                    </span>
                    {sibDone ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#059669] dark:text-emerald-400 shrink-0" />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Main Reading & Exercises Pane */}
          <div className="min-w-0 space-y-5">
            {/* Lesson Hero Card */}
            <section className="bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#94A3B8] dark:text-slate-400">
                <span className="text-[#2563EB] dark:text-blue-400">{activeLesson.level}</span>
                <span aria-hidden="true">/</span>
                <span>{activeSectionMeta.labelArabic}</span>
                <span aria-hidden="true">/</span>
                <span className="font-mono-num">الدرس {activeLesson.order}</span>
                {lessonProgress?.bestScore ? (
                  <>
                    <span aria-hidden="true">/</span>
                    <span className="font-mono-num text-[#059669] dark:text-emerald-400 font-bold">
                      أفضل نتيجة: {lessonProgress.bestScore}%
                    </span>
                  </>
                ) : null}
              </div>

              <div className="space-y-1">
                <h1 className="text-xl sm:text-[1.6rem] font-extrabold text-[#111827] dark:text-slate-100 leading-snug">
                  {activeLesson.order}. {activeLesson.titleArabic}
                </h1>
                <p className="text-sm font-latin font-semibold text-[#64748B] dark:text-slate-400" dir="ltr">
                  {activeLesson.titleGerman}
                </p>
              </div>

              <p className="text-sm text-[#64748B] dark:text-slate-300 leading-relaxed max-w-3xl">
                {activeLesson.summaryArabic}
              </p>

              <div className="mt-2 bg-[#F0FDF4] dark:bg-emerald-950/30 border border-[#BBF7D0] dark:border-emerald-800/60 rounded-lg px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-5">
                <span className="text-xs font-bold text-[#166534] dark:text-emerald-300 shrink-0">
                  القاعدة الذهبية
                </span>
                <span className="text-sm font-semibold text-[#111827] dark:text-slate-100 leading-relaxed">
                  {activeLesson.keyFormula}
                </span>
              </div>
            </section>

            {/* Independent Single-Row Lesson Sub-Navigation Tabs (Variation 1 Dark-Ink Active Fill) */}
            <div className="bg-white dark:bg-slate-900 p-1.5 rounded-lg border border-[#E2E8F0] dark:border-slate-800 flex items-center gap-1.5 overflow-x-auto no-scrollbar w-full sm:w-fit">
              {(
                [
                  { id: 'explanation', label: 'الشرح والجداول', icon: Table2 },
                  {
                    id: 'vocab',
                    label: `كلماتك (${matchedUserWords.length})`,
                    icon: Layers,
                  },
                  {
                    id: 'exercises',
                    label: 'تمارين واختبار (15+)',
                    icon: HelpCircle,
                  },
                  { id: 'ai_notes', label: 'المساعد وملاحظاتي', icon: Sparkles },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = lessonTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setLessonTab(tab.id)}
                    className={`shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#111827] text-white dark:bg-[#2563EB] dark:text-white'
                        : 'text-[#64748B] dark:text-slate-400 hover:text-[#111827] dark:hover:text-slate-100 hover:bg-[#F8FAFC] dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {speechWarning ? (
              <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300">
                {speechWarning}
              </div>
            ) : null}

            {/* TAB 1: EXPLANATION, COLOR-CODED TABLES, EXAMPLES & MISTAKES */}
            {lessonTab === 'explanation' ? (
              <div className="space-y-5">
                {/* Explanation Points (Two-Column Numbered Editorial Grid) */}
                <section className="bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-xl p-5 sm:p-6">
                  <h2 className="text-base font-bold text-[#111827] dark:text-slate-100 mb-4">
                    الشرح التطبيقي المبسط
                  </h2>
                  <div className="divide-y divide-[#F1F5F9] dark:divide-slate-800">
                    {activeLesson.explanationPoints.map((pt, i) => (
                      <div
                        key={pt.heading}
                        className="py-4 first:pt-0 last:pb-0 grid grid-cols-1 sm:grid-cols-[36px_minmax(0,1fr)] gap-1.5 sm:gap-4"
                      >
                        <div className="font-mono-num text-xs font-bold text-[#2563EB] dark:text-blue-400 pt-0.5">
                          {String(i + 1).padStart(2, '0')}.
                        </div>
                        <div className="space-y-1 min-w-0">
                          <h3 className="text-sm font-bold text-[#111827] dark:text-slate-100">
                            {pt.heading}
                          </h3>
                          <p className="text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">
                            {pt.body}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Color-coded Tables */}
                {activeLesson.tables.map((tbl) => {
                  const hasArticleHints = tbl.rows.some((row) =>
                    row.some((cell) => Boolean(cell.articleHint))
                  );
                  return (
                    <section
                      key={tbl.titleArabic}
                      className="bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="text-base font-bold text-[#111827] dark:text-slate-100">
                          {tbl.titleArabic}
                        </h2>
                        {hasArticleHints ? (
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                            <ArticleBadge article="der" size="xs" showGenderLabel />
                            <ArticleBadge article="die" size="xs" showGenderLabel />
                            <ArticleBadge article="das" size="xs" showGenderLabel />
                            <ArticleBadge article="die (Pl.)" size="xs" showGenderLabel />
                          </div>
                        ) : null}
                      </div>

                      <div className="overflow-x-auto rounded-lg border border-[#E2E8F0] dark:border-slate-800">
                        <table className="w-full text-right border-collapse">
                          <thead>
                            <tr className="border-b border-[#E2E8F0] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950/60">
                              {tbl.headers.map((h) => (
                                <th
                                  key={h}
                                  className="px-3 sm:px-4 py-2.5 text-xs font-bold text-[#64748B] dark:text-slate-300 whitespace-nowrap"
                                >
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#F1F5F9] dark:divide-slate-800">
                            {tbl.rows.map((row, rIdx) => (
                              <tr
                                key={rIdx}
                                className="hover:bg-[#F8FAFC]/80 dark:hover:bg-slate-800/30 transition-colors"
                              >
                                {row.map((cell, cIdx) => {
                                  const theme = cell.articleHint
                                    ? getArticleTheme(
                                        cell.articleHint === 'plural' ? 'die (Pl.)' : cell.articleHint
                                      )
                                    : null;
                                  return (
                                    <td
                                      key={cIdx}
                                      className={`px-3 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm align-middle ${
                                        cell.highlight
                                          ? 'font-bold text-[#111827] dark:text-slate-100'
                                          : 'text-[#475569] dark:text-slate-300'
                                      } ${theme ? theme.softBgClass : ''}`}
                                    >
                                      <span
                                        className={`${
                                          /[A-Za-zÄÖÜäöüß]/.test(cell.text) ? 'font-latin' : ''
                                        } ${theme ? theme.badgeText : ''}`}
                                      >
                                        {cell.text}
                                      </span>
                                    </td>
                                  );
                                })}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </section>
                  );
                })}

                {/* Realistic Examples with TTS (Variation 1 Bordered Example Rows) */}
                <section className="bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
                  <h2 className="text-base font-bold text-[#111827] dark:text-slate-100">
                    أمثلة واقعية ناطقة
                  </h2>
                  <div className="space-y-3">
                    {activeLesson.examples.map((ex, idx) => {
                      const theme = ex.articleHint
                        ? getArticleTheme(ex.articleHint === 'plural' ? 'die (Pl.)' : ex.articleHint)
                        : null;
                      return (
                        <div
                          key={idx}
                          className="p-3.5 sm:p-4 rounded-lg bg-[#F8FAFC] dark:bg-slate-950/60 border border-[#E2E8F0] dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="min-w-0 space-y-1">
                            <p
                              className="text-sm sm:text-[0.95rem] font-latin font-bold text-[#111827] dark:text-slate-100 min-w-0 break-words"
                              dir="ltr"
                            >
                              {ex.german}
                            </p>
                            <p className="text-sm text-[#64748B] dark:text-slate-300">{ex.arabic}</p>
                            {(ex.highlightToken || ex.grammarNote) ? (
                              <div className="flex flex-wrap items-center gap-2 text-xs text-[#94A3B8] dark:text-slate-400">
                                {ex.highlightToken ? (
                                  <span
                                    className={`font-latin font-semibold ${
                                      theme ? theme.badgeText : 'text-[#2563EB] dark:text-blue-400'
                                    }`}
                                    dir="ltr"
                                  >
                                    {ex.highlightToken}
                                  </span>
                                ) : null}
                                {ex.highlightToken && ex.grammarNote ? <span aria-hidden="true">·</span> : null}
                                {ex.grammarNote ? <span>{ex.grammarNote}</span> : null}
                              </div>
                            ) : null}
                          </div>

                          <PronounceButton
                            text={ex.german}
                            settings={settings}
                            showExtendedControls
                            onWarning={setSpeechWarning}
                          />
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* Common Mistakes (Variation 1 Dashed-Separator Correction Cards) */}
                {activeLesson.commonMistakes.length > 0 ? (
                  <section className="bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
                    <h2 className="text-base font-bold text-[#111827] dark:text-slate-100">
                      أخطاء شائعة وتصحيحها
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {activeLesson.commonMistakes.map((m, idx) => (
                        <div
                          key={idx}
                          className="p-4 rounded-lg bg-[#F8FAFC] dark:bg-slate-950/60 border border-[#E2E8F0] dark:border-slate-800 space-y-2.5 min-w-0"
                        >
                          <div className="flex items-start gap-2 text-sm text-[#E11D48] dark:text-rose-400 min-w-0" dir="ltr">
                            <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                            <span className="font-latin line-through min-w-0 break-words">{m.wrong}</span>
                          </div>
                          <div className="flex items-start justify-between gap-2 min-w-0">
                            <div
                              className="flex items-start gap-2 text-sm text-[#059669] dark:text-emerald-400 font-bold min-w-0"
                              dir="ltr"
                            >
                              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                              <span className="font-latin min-w-0 break-words">{m.correct}</span>
                            </div>
                            <PronounceButton text={m.correct} settings={settings} size="sm" />
                          </div>
                          <p className="text-xs text-[#64748B] dark:text-slate-300 leading-relaxed pt-2 border-t border-dashed border-[#E2E8F0] dark:border-slate-800">
                            {m.whyArabic}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>
                ) : null}
              </div>
            ) : null}

        {/* TAB 2: VOCABULARY BANK CONNECTION */}
        {lessonTab === 'vocab' ? (
          <section className="bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-xl p-6 space-y-4">
            <div className="space-y-1">
              <h2 className="text-base font-bold text-[#111827] dark:text-slate-100">
                تطبيق القاعدة على كلماتك المحفوظة
              </h2>
              <p className="text-xs text-[#64748B] dark:text-slate-400">
                {activeLesson.vocabMatchRule.helperLabelArabic}
              </p>
            </div>

            {matchedUserWords.length === 0 ? (
              <div className="py-10 text-center text-sm text-[#64748B] dark:text-slate-400 space-y-2">
                <p>لا توجد كلمات مطابقة في قاموسك الشخصي لهذه الفئة بعد.</p>
                <p className="text-xs">
                  أضف كلمات جديدة في قسم «الموضوعات» أو «كلماتي» وستظهر هنا تلقائياً لربط القواعد بمفرداتك!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {matchedUserWords.map((item) => (
                  <div
                    key={item.word.id}
                    className="p-4 rounded-lg border border-[#E2E8F0] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950/50 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        {item.word.article ? <ArticleBadge article={item.word.article} size="sm" /> : null}
                        <span className="font-latin font-bold text-[#111827] dark:text-slate-100 truncate" dir="ltr">
                          {item.word.germanWord}
                        </span>
                      </div>
                      <PronounceButton
                        text={
                          item.word.article
                            ? `${item.word.article.replace(' (Pl.)', '')} ${item.word.germanWord}`
                            : item.word.germanWord
                        }
                        settings={settings}
                      />
                    </div>
                    {item.primaryTranslation ? (
                      <div className="text-sm text-[#475569] dark:text-slate-300">
                        {item.primaryTranslation}
                      </div>
                    ) : null}
                    {item.primarySentence ? (
                      <div className="text-xs font-latin text-[#64748B] dark:text-slate-400 pt-1.5 border-t border-dashed border-[#E2E8F0] dark:border-slate-800" dir="ltr">
                        {item.primarySentence}
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </section>
        ) : null}

        {/* TAB 3: INTERACTIVE EXERCISES & GENERATED 15+ QUESTION TEST */}
        {lessonTab === 'exercises' ? (
          <div className="space-y-6">
            <GeneratedGrammarQuizPanel
              lesson={activeLesson}
              matchedUserWords={matchedUserWords}
              settings={settings}
              userId={userId}
              existingProgress={progressMap[activeLesson.id] ?? null}
              onProgressSaved={(saved) =>
                setProgressMap((prev) => ({ ...prev, [activeLesson.id]: saved }))
              }
              onSpeechWarning={setSpeechWarning}
            />

            <section className="bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-xl p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-[#111827] dark:text-slate-100">
                    تمارين سريعة على الدرس ({activeLesson.exercises.length})
                  </h2>
                  <p className="text-xs text-[#64748B] dark:text-slate-400">
                    أجب عن جميع التمارين ثم اضغط «حفظ النتيجة وتوثيق التقدم» لتسجيل درجتك.
                  </p>
                </div>
              <button
                type="button"
                onClick={() => initExercisesForLesson(activeLesson)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#64748B] dark:text-slate-300 bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-700 hover:border-[#2563EB] hover:text-[#111827] dark:hover:text-white rounded-md transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>إعادة التمارين</span>
              </button>
            </div>

            <div className="space-y-5">
              {activeLesson.exercises.map((ex, idx) => {
                if (ex.type === 'choice') {
                  const chosen = choiceAnswers[ex.id];
                  const answered = typeof chosen === 'number';
                  const isCorrect = answered && chosen === ex.correctIndex;
                  return (
                    <div
                      key={ex.id}
                      className="p-5 rounded-xl border border-[#E2E8F0] dark:border-slate-800 bg-[#F8FAFC]/50 dark:bg-slate-950/30 space-y-3"
                    >
                      <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                        تمرين {idx + 1} · اختيار من متعدد
                      </div>
                      <p className="text-sm font-bold text-[#111827] dark:text-slate-100">
                        {ex.promptArabic}
                      </p>
                      {ex.sentenceWithBlank !== '___' ? (
                        <div className="p-3 rounded-lg bg-white dark:bg-slate-950 border border-[#E2E8F0] dark:border-slate-800 text-sm font-latin font-semibold text-[#111827] dark:text-slate-100" dir="ltr">
                          {ex.sentenceWithBlank}
                        </div>
                      ) : null}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {ex.options.map((opt, oIdx) => {
                          let btnClass =
                            'border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#111827] dark:text-slate-200 hover:border-[#2563EB]';
                          if (answered) {
                            if (oIdx === ex.correctIndex) {
                              btnClass =
                                'border-[#059669] bg-[#ECFDF5] dark:bg-emerald-950/50 text-[#059669] dark:text-emerald-300 font-semibold';
                            } else if (oIdx === chosen) {
                              btnClass =
                                'border-[#E11D48] bg-[#FFE4E6]/60 dark:bg-rose-950/50 text-[#E11D48] dark:text-rose-300';
                            } else {
                              btnClass =
                                'border-[#E2E8F0] dark:border-slate-800 text-[#94A3B8] dark:text-slate-500 opacity-70';
                            }
                          }
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              disabled={answered}
                              onClick={() =>
                                setChoiceAnswers((prev) => ({ ...prev, [ex.id]: oIdx }))
                              }
                              className={`px-4 py-2.5 text-sm font-latin rounded-lg border text-left transition-colors ${btnClass}`}
                              dir="ltr"
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>

                      {answered ? (
                        <div
                          className={`p-3 rounded-lg text-xs leading-relaxed ${
                            isCorrect
                              ? 'bg-[#ECFDF5] dark:bg-emerald-950/40 text-[#059669] dark:text-emerald-300'
                              : 'bg-[#FFE4E6]/60 dark:bg-rose-950/40 text-[#E11D48] dark:text-rose-300'
                          }`}
                        >
                          <span className="font-bold">
                            {isCorrect ? 'إجابة صحيحة! ' : 'إجابة غير دقيقة. '}
                          </span>
                          {ex.explanationArabic}
                        </div>
                      ) : null}
                    </div>
                  );
                }

                // Reorder exercise
                const bankTokens = reorderBank[ex.id] || [];
                const selectedTokens = reorderSelected[ex.id] || [];
                const checked = Boolean(reorderChecked[ex.id]);
                const builtSentence = selectedTokens
                  .map((t) => t.text.trim())
                  .join(' ')
                  .replace(/\s+/g, ' ')
                  .trim();
                const isReorderCorrect =
                  checked && builtSentence.toLowerCase() === ex.correctSentence.trim().toLowerCase();

                return (
                  <div
                    key={ex.id}
                    className="p-5 rounded-xl border border-[#E2E8F0] dark:border-slate-800 bg-[#F8FAFC]/50 dark:bg-slate-950/30 space-y-3"
                  >
                    <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                      تمرين {idx + 1} · ترتيب الجملة الألمانية
                    </div>
                    <p className="text-sm font-bold text-[#111827] dark:text-slate-100">
                      {ex.promptArabic}
                    </p>
                    <p className="text-xs text-[#64748B] dark:text-slate-400">
                      المعنى المطلوب: {ex.arabicMeaning}
                    </p>

                    {/* Target assembly tray */}
                    <div
                      dir="ltr"
                      className="min-h-[54px] p-3 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 flex flex-wrap items-center gap-2"
                    >
                      {selectedTokens.length === 0 ? (
                        <span className="text-xs text-[#94A3B8]">
                          اضغط على الكلمات بالأسفل بالترتيب الصحيح...
                        </span>
                      ) : (
                        selectedTokens.map((tok) => (
                          <button
                            key={tok.id}
                            type="button"
                            disabled={checked}
                            onClick={() => {
                              setReorderSelected((prev) => ({
                                ...prev,
                                [ex.id]: (prev[ex.id] || []).filter((t) => t.id !== tok.id),
                              }));
                              setReorderBank((prev) => ({
                                ...prev,
                                [ex.id]: [...(prev[ex.id] || []), tok],
                              }));
                            }}
                            className="px-3 py-1.5 text-sm font-latin font-semibold rounded-md bg-[#2563EB] text-white hover:bg-blue-700 transition-colors"
                          >
                            {tok.text}
                          </button>
                        ))
                      )}
                    </div>

                    {/* Available word bank */}
                    <div dir="ltr" className="flex flex-wrap items-center gap-2">
                      {bankTokens.map((tok) => (
                        <button
                          key={tok.id}
                          type="button"
                          disabled={checked}
                          onClick={() => {
                            setReorderBank((prev) => ({
                              ...prev,
                              [ex.id]: (prev[ex.id] || []).filter((t) => t.id !== tok.id),
                            }));
                            setReorderSelected((prev) => ({
                              ...prev,
                              [ex.id]: [...(prev[ex.id] || []), tok],
                            }));
                          }}
                          className="px-3 py-1.5 text-sm font-latin rounded-md border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#111827] dark:text-slate-200 hover:border-[#2563EB] transition-colors"
                        >
                          {tok.text}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={checked || bankTokens.length > 0}
                        onClick={() => setReorderChecked((prev) => ({ ...prev, [ex.id]: true }))}
                        className="px-4 py-2 text-xs font-semibold bg-[#2563EB] hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg transition-colors"
                      >
                        فحص الترتيب
                      </button>
                      {checked ? (
                        <PronounceButton text={ex.correctSentence} settings={settings} />
                      ) : null}
                    </div>

                    {checked ? (
                      <div
                        className={`p-3 rounded-lg text-xs space-y-1 leading-relaxed ${
                          isReorderCorrect
                            ? 'bg-[#ECFDF5] dark:bg-emerald-950/40 text-[#059669] dark:text-emerald-300'
                            : 'bg-[#FFE4E6]/60 dark:bg-rose-950/40 text-[#E11D48] dark:text-rose-300'
                        }`}
                      >
                        <div>
                          <span className="font-bold">
                            {isReorderCorrect ? 'ترتيب ممتاز! ' : 'الترتيب الصحيح هو: '}
                          </span>
                          {!isReorderCorrect ? (
                            <span className="font-latin font-bold" dir="ltr">
                              {ex.correctSentence}
                            </span>
                          ) : null}
                        </div>
                        <div>{ex.explanationArabic}</div>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>

            <div className="pt-3 border-t border-[#E2E8F0] dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={savingProgress}
                onClick={() => void handleSaveExerciseScore()}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#059669] hover:bg-emerald-700 disabled:opacity-60 rounded-lg transition-colors"
              >
                {savingProgress ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" />
                )}
                <span>حفظ النتيجة وتوثيق التقدم</span>
              </button>

              {quizSavedBanner ? (
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {quizSavedBanner}
                </span>
              ) : null}
            </div>
          </section>
          </div>
        ) : null}

        {/* TAB 4: AI GRAMMAR HELPER + PERSONAL NOTES */}
        {lessonTab === 'ai_notes' ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            {/* AI Helper */}
            <section className="bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-xl p-6 space-y-4">
              <div className="space-y-1">
                <h2 className="text-base font-bold text-[#111827] dark:text-slate-100">
                  اسأل المساعد النحوي عن هذه القاعدة
                </h2>
                <p className="text-xs text-[#64748B] dark:text-slate-400">
                  اطلب أمثلة إضافية مدمجة بكلماتك، أو اختبر جملة كتبتها لتصحيحها نحوياً.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F4F6F9] dark:bg-slate-950 rounded-lg border border-[#E2E8F0] dark:border-slate-800">
                {(
                  [
                    { id: 'extra_examples', label: 'أمثلة من كلماتي' },
                    { id: 'check_sentence', label: 'صحّح جملتي' },
                    { id: 'ask', label: 'سؤال عن القاعدة' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setAiMode(m.id);
                      setAiError(null);
                    }}
                    className={`flex-1 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                      aiMode === m.id
                        ? 'bg-[#111827] dark:bg-[#2563EB] text-white'
                        : 'text-[#64748B] dark:text-slate-400 hover:text-[#111827] dark:hover:text-slate-200'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {aiMode !== 'extra_examples' ? (
                <textarea
                  rows={3}
                  dir={aiMode === 'check_sentence' ? 'ltr' : 'rtl'}
                  value={aiInput}
                  onChange={(e) => setAiInput(e.target.value)}
                  placeholder={
                    aiMode === 'check_sentence'
                      ? 'اكتب جملة ألمانية لتقييمها وفق القاعدة...'
                      : 'اكتب سؤالك حول هذه القاعدة بالعربية...'
                  }
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-950 text-[#111827] dark:text-slate-100"
                />
              ) : null}

              {aiError ? (
                <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
                  {aiError}
                </div>
              ) : null}

              <button
                type="button"
                disabled={aiBusy}
                onClick={() => void handleAskAi()}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 disabled:opacity-60 rounded-lg transition-colors"
              >
                {aiBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                <span>
                  {aiMode === 'extra_examples'
                    ? 'توليد 3 أمثلة إضافية ناطقة'
                    : aiMode === 'check_sentence'
                    ? 'فحص وتصحيح الجملة'
                    : 'إرسال السؤال'}
                </span>
              </button>

              {aiResult ? (
                <div className="pt-4 border-t border-[#E2E8F0] dark:border-slate-800 space-y-3">
                  {typeof aiResult.isCorrect === 'boolean' && aiResult.correctedSentence ? (
                    <div
                      className={`p-3 rounded-lg border text-xs space-y-1 ${
                        aiResult.isCorrect
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                          : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300'
                      }`}
                    >
                      <div className="font-bold">
                        {aiResult.isCorrect ? 'جملة سليمة!' : 'الصياغة المصححة:'}
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-latin font-semibold text-sm" dir="ltr">
                          {aiResult.correctedSentence}
                        </span>
                        <PronounceButton text={aiResult.correctedSentence} settings={settings} />
                      </div>
                    </div>
                  ) : null}

                  <p className="text-sm text-[#475569] dark:text-slate-200 leading-relaxed">
                    {aiResult.answerArabic}
                  </p>

                  {aiResult.examples.length > 0 ? (
                    <div className="space-y-2 pt-2">
                      <div className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                        أمثلة تطبيقية
                      </div>
                      {aiResult.examples.map((ex, i) => (
                        <div
                          key={i}
                          className="p-3 rounded-lg bg-[#F8FAFC] dark:bg-slate-950 border border-[#E2E8F0] dark:border-slate-800 space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-latin font-semibold text-[#111827] dark:text-slate-100" dir="ltr">
                              {ex.german}
                            </span>
                            <PronounceButton text={ex.german} settings={settings} />
                          </div>
                          <div className="text-xs text-[#64748B] dark:text-slate-400">{ex.arabic}</div>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
              ) : null}
            </section>

            {/* Personal Notes */}
            <section className="bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-xl p-6 space-y-4">
              <div className="flex items-center gap-2">
                <StickyNote className="w-4 h-4 text-[#2563EB] dark:text-blue-400" />
                <h2 className="text-base font-bold text-[#111827] dark:text-slate-100">
                  ملاحظاتي الخاصة على هذا الدرس
                </h2>
              </div>
              <p className="text-xs text-[#64748B] dark:text-slate-400">
                دوّن اختصاراتك أو تذكيراتك الخاصة لحفظها في حسابك والرجوع إليها في أي وقت.
              </p>

              <textarea
                rows={6}
                maxLength={500}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                placeholder="اكتب ملاحظاتك هنا (بحد أقصى 500 حرف)..."
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-950 text-[#111827] dark:text-slate-100"
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={savingNotes}
                  onClick={() => void handleSaveNotes()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#111827] dark:bg-[#2563EB] hover:bg-slate-800 dark:hover:bg-blue-700 disabled:opacity-60 rounded-lg transition-colors"
                >
                  {savingNotes ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                  <span>حفظ الملاحظات</span>
                </button>
                <span className="text-[11px] font-mono-num text-[#94A3B8]">
                  {notesDraft.length}/500
                </span>
              </div>

              {notesSavedMsg ? (
                <div className="text-xs font-medium text-[#059669] dark:text-emerald-400">
                  {notesSavedMsg}
                </div>
              ) : null}
            </section>
          </div>
        ) : null}
          </div>
        </div>
      </div>
    );
  }

  // ==================== CURRICULUM OVERVIEW HUB ====================
  const isAllAccordionMode = categoryFilter === 'all' && !searchQuery.trim();

  return (
    <div className="space-y-5">
      {/* Unified Header & Level/Search Controls */}
      <section className="bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#111827] dark:text-slate-100">
              قواعد اللغة الألمانية · Grammatik {selectedLevel}
            </h1>
            <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400">
              {GRAMMAR_LEVEL_LABELS[selectedLevel]} — {sectionOrderForLevel.length} قسماً و{levelLessons.length} درساً تفاعلياً.
            </p>
          </div>

          {/* Level Switcher + Comparison Toggle */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div
              role="tablist"
              aria-label="اختر مستوى القواعد"
              className="inline-flex items-center p-1 rounded-lg bg-[#F4F6F9] dark:bg-slate-950 border border-[#E2E8F0] dark:border-slate-800 gap-1 w-full sm:w-auto"
            >
              <button
                type="button"
                role="tab"
                aria-selected={selectedLevel === 'A1'}
                onClick={() => handleSelectLevel('A1')}
                className={`flex-1 sm:flex-initial px-3.5 py-2 sm:py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  selectedLevel === 'A1'
                    ? 'bg-[#111827] dark:bg-[#2563EB] text-white'
                    : 'text-[#64748B] dark:text-slate-400 hover:text-[#111827] dark:hover:text-slate-200'
                }`}
              >
                المستوى A1 ({a1TotalCount})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={selectedLevel === 'A2'}
                onClick={() => handleSelectLevel('A2')}
                className={`flex-1 sm:flex-initial px-3.5 py-2 sm:py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  selectedLevel === 'A2'
                    ? 'bg-[#111827] dark:bg-[#2563EB] text-white'
                    : 'text-[#64748B] dark:text-slate-400 hover:text-[#111827] dark:hover:text-slate-200'
                }`}
              >
                المستوى A2 ({a2TotalCount})
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowComparison((prev) => !prev)}
              className={`w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                showComparison
                  ? 'border-[#2563EB] bg-[#EFF6FF] dark:bg-blue-950/50 text-[#2563EB] dark:text-blue-300'
                  : 'border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 text-[#64748B] dark:text-slate-200 hover:border-[#2563EB] hover:text-[#111827]'
              }`}
            >
              <Table2 className="w-4 h-4 shrink-0" />
              <span>{showComparison ? 'إخفاء مقارنة A1 و A2' : 'مقارنة A1 و A2'}</span>
            </button>
          </div>
        </div>

        {/* Slim Progress Meter + Search Input Row */}
        <div className="pt-3 border-t border-[#F1F5F9] dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0 flex-1 max-w-md">
            <div className="text-xs font-semibold text-[#111827] dark:text-slate-300 font-mono-num whitespace-nowrap">
              {completedCount} / {levelLessons.length} مكتمل ({progressPercent}%)
            </div>
            <div className="flex-1 h-2 rounded-full bg-[#F1F5F9] dark:bg-slate-800 overflow-hidden min-w-[80px]">
              <div
                className="h-full bg-[#059669] dark:bg-emerald-500 transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          <div className="relative w-full md:w-80 lg:w-96 shrink-0">
            <Search className="w-4 h-4 text-[#94A3B8] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                selectedLevel === 'A1'
                  ? 'ابحث عن قاعدة في A1 (مثل Perfekt أو Akkusativ)...'
                  : 'ابحث عن قاعدة في A2 (مثل Konjunktiv أو Nebensatz)...'
              }
              className="w-full pr-9 pl-8 py-2 text-xs rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-950 text-[#111827] dark:text-slate-100"
            />
            {searchQuery ? (
              <button
                type="button"
                aria-label="مسح البحث"
                onClick={() => setSearchQuery('')}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#111827] dark:hover:text-slate-200 p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : null}
          </div>
        </div>
      </section>

      {/* Collapsible A1 vs A2 Comparison Table */}
      {showComparison ? (
        <section className="bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-xl p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#111827] dark:text-slate-100">
                مقارنة سريعة بين منهجي القواعد A1 و A2
              </h2>
              <p className="text-xs text-[#64748B] dark:text-slate-400">
                تعرف على الفروق الجوهرية وما يضيفه مستوى A2 فوق الأساسيات التي درستها في A1.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto border border-[#E2E8F0] dark:border-slate-800 rounded-lg">
            <table className="w-full text-right text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] dark:bg-slate-950 border-b border-[#E2E8F0] dark:border-slate-800">
                  <th className="py-2.5 px-3.5 font-bold text-[#111827] dark:text-slate-200 whitespace-nowrap">
                    القسم النحوي
                  </th>
                  <th className="py-2.5 px-3.5 font-bold text-[#2563EB] dark:text-blue-400 whitespace-nowrap">
                    المستوى A1
                  </th>
                  <th className="py-2.5 px-3.5 font-bold text-[#059669] dark:text-emerald-400 whitespace-nowrap">
                    المستوى A2
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9] dark:divide-slate-800">
                {A1_VS_A2_COMPARISON.map((row) => (
                  <tr key={row.topicArabic} className="hover:bg-[#F8FAFC]/80 dark:hover:bg-slate-800/40">
                    <td className="py-2.5 px-3.5 font-semibold text-[#111827] dark:text-slate-100 whitespace-nowrap">
                      {row.topicArabic}
                    </td>
                    <td className="py-2.5 px-3.5 text-[#64748B] dark:text-slate-300 leading-relaxed">
                      {row.a1Summary}
                    </td>
                    <td className="py-2.5 px-3.5 text-[#111827] dark:text-slate-100 font-medium leading-relaxed">
                      {row.a2Summary}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {error ? (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
          {error}
        </div>
      ) : null}

      {/* Mobile & Tablet Single-Row Scrollable Section Filter */}
      <div className="lg:hidden flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {categoriesForLevel.map((cat) => {
          const count =
            cat === 'all'
              ? levelLessons.length
              : levelLessons.filter((l) => l.category === cat).length;
          const meta = cat === 'all' ? null : getGrammarSectionMeta(selectedLevel, cat);
          const isSelected = categoryFilter === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                isSelected
                  ? 'border-[#2563EB] bg-[#EFF6FF] dark:bg-blue-950/50 text-[#2563EB] dark:text-blue-300 font-bold'
                  : 'border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 text-[#64748B] dark:text-slate-400 hover:border-slate-300'
              }`}
            >
              {meta
                ? `${String(meta.order).padStart(2, '0')}. ${meta.labelArabic} (${count})`
                : `جميع الأقسام (${count})`}
            </button>
          );
        })}
      </div>

      {/* Desktop Two-Zone Curriculum Workspace (Sticky Section Rail + Accordion/Focused Cards) */}
      <div className="grid grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)] gap-6 items-start">
        {/* Desktop Sticky Section Index Sidebar */}
        <aside className="hidden lg:block sticky top-20 bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="p-4 border-b border-[#E2E8F0] dark:border-slate-800 bg-[#FAFAFC] dark:bg-slate-950/60 flex items-center justify-between">
            <span className="text-xs font-bold text-[#111827] dark:text-slate-100">
              أقسام المستوى {selectedLevel}
            </span>
            <span className="text-[11px] font-mono-num font-bold text-[#2563EB] dark:text-blue-400">
              {sectionOrderForLevel.length} قسماً
            </span>
          </div>

          <div className="max-h-[calc(100vh-12rem)] overflow-y-auto p-2 space-y-1">
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className={`w-full text-right px-3 py-2.5 rounded-md text-xs transition-colors flex items-center justify-between gap-2 border ${
                categoryFilter === 'all'
                  ? 'bg-[#EFF6FF] dark:bg-blue-950/50 text-[#2563EB] dark:text-blue-300 font-bold border-blue-600/15 dark:border-blue-700/40'
                  : 'text-[#64748B] dark:text-slate-300 border-transparent hover:bg-[#F8FAFC] dark:hover:bg-slate-800/60'
              }`}
            >
              <span>جميع الأقسام</span>
              <span className="font-mono-num text-[11px] opacity-75">
                {completedCount}/{levelLessons.length}
              </span>
            </button>

            {sectionOrderForLevel.map((cat) => {
              const meta = getGrammarSectionMeta(selectedLevel, cat);
              const sectionLessons = levelLessons.filter((l) => l.category === cat);
              const done = sectionLessons.filter((l) => progressMap[l.id]?.completed).length;
              const isSelected = categoryFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`w-full text-right px-3 py-2 rounded-md text-xs transition-colors flex items-center justify-between gap-2 border ${
                    isSelected
                      ? 'bg-[#EFF6FF] dark:bg-blue-950/50 text-[#2563EB] dark:text-blue-300 font-bold border-blue-600/15 dark:border-blue-700/40'
                      : 'text-[#64748B] dark:text-slate-300 border-transparent hover:bg-[#F8FAFC] dark:hover:bg-slate-800/60'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="truncate">
                      <span className="font-mono-num text-[11px] opacity-65 ml-1">
                        {String(meta.order).padStart(2, '0')}.
                      </span>
                      {meta.labelArabic}
                    </div>
                    <div className="text-[11px] font-latin text-[#94A3B8] truncate" dir="ltr">
                      {meta.labelGerman}
                    </div>
                  </div>
                  <span
                    className={`font-mono-num text-[11px] shrink-0 ${
                      done === sectionLessons.length && sectionLessons.length > 0
                        ? 'text-[#059669] dark:text-emerald-400 font-semibold'
                        : 'opacity-70'
                    }`}
                  >
                    {done}/{sectionLessons.length}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Main Sections & Lessons Area */}
        <div className="min-w-0 space-y-4">
          {isAllAccordionMode && !loading && groupedSections.length > 0 ? (
            <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[#64748B] dark:text-slate-400">
              <span>اضغط على أي قسم لفتحه أو إغلاقه</span>
              <div className="inline-flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleExpandCollapseAll(true)}
                  className="font-semibold text-[#2563EB] dark:text-blue-400 hover:underline"
                >
                  توسيع الكل
                </button>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => handleExpandCollapseAll(false)}
                  className="font-semibold text-[#64748B] dark:text-slate-300 hover:underline"
                >
                  طي الكل
                </button>
              </div>
            </div>
          ) : null}

          {loading ? (
            <div className="py-16 flex items-center justify-center gap-2 text-sm text-[#64748B]">
              <Loader2 className="w-5 h-5 animate-spin text-[#2563EB]" />
              <span>جارٍ تحميل دروس القواعد...</span>
            </div>
          ) : groupedSections.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-xl p-10 text-center space-y-2">
              <p className="text-sm text-[#64748B] dark:text-slate-300">
                لا توجد دروس تطابق معايير البحث الحالية.
              </p>
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:underline"
                >
                  مسح نص البحث
                </button>
              ) : null}
            </div>
          ) : (
            <div className="space-y-4">
              {groupedSections.map((group) => {
                const sectionDoneCount = group.lessons.filter(
                  (l) => progressMap[l.id]?.completed
                ).length;
                const isExpanded = !isAllAccordionMode || Boolean(expandedSections[group.category]);

                return (
                  <section
                    key={group.category}
                    className="bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-xl overflow-hidden"
                  >
                    {/* Section Header (Collapsible in 'all' view) */}
                    {isAllAccordionMode ? (
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        onClick={() => toggleSectionExpanded(group.category)}
                        className="w-full text-right px-4 sm:px-5 py-4 flex items-center justify-between gap-3 hover:bg-[#F8FAFC] dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="text-base sm:text-lg font-bold text-[#111827] dark:text-slate-100">
                              {String(group.meta.order).padStart(2, '0')}. {group.meta.labelArabic}
                            </h2>
                            <span
                              className="text-xs font-latin font-semibold text-[#2563EB] dark:text-blue-400"
                              dir="ltr"
                            >
                              {group.meta.labelGerman}
                            </span>
                          </div>
                          <p className="text-xs text-[#64748B] dark:text-slate-400 line-clamp-1">
                            {group.meta.shortDesc}
                          </p>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <span className="text-xs font-mono-num text-[#64748B] dark:text-slate-400">
                            {sectionDoneCount}/{group.lessons.length}
                          </span>
                          <ChevronDown
                            className={`w-4 h-4 text-[#94A3B8] transition-transform duration-200 ${
                              isExpanded ? 'rotate-180 text-[#2563EB]' : ''
                            }`}
                          />
                        </div>
                      </button>
                    ) : (
                      <div className="px-4 sm:px-5 py-4 border-b border-[#F1F5F9] dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="space-y-0.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="text-base sm:text-lg font-bold text-[#111827] dark:text-slate-100">
                              {String(group.meta.order).padStart(2, '0')}. {group.meta.labelArabic}
                            </h2>
                            <span
                              className="text-xs font-latin font-semibold text-[#2563EB] dark:text-blue-400"
                              dir="ltr"
                            >
                              {group.meta.labelGerman}
                            </span>
                          </div>
                          <p className="text-xs text-[#64748B] dark:text-slate-400">
                            {group.meta.shortDesc}
                          </p>
                        </div>
                        <div className="text-xs font-mono-num text-[#64748B] dark:text-slate-400 shrink-0">
                          مكتمل {sectionDoneCount} / {group.lessons.length}
                        </div>
                      </div>
                    )}

                    {/* Lessons Grid inside Section */}
                    {isExpanded ? (
                      <div
                        className={`p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5 ${
                          isAllAccordionMode
                            ? 'border-t border-[#F1F5F9] dark:border-slate-800 bg-[#F8FAFC]/60 dark:bg-slate-950/30'
                            : ''
                        }`}
                      >
                        {group.lessons.map((lesson) => {
                          const prog = progressMap[lesson.id];
                          const isDone = Boolean(prog?.completed);
                          return (
                            <article
                              key={lesson.id}
                              onClick={() => {
                                setActiveLessonId(lesson.id);
                                setLessonTab('explanation');
                              }}
                              className="group cursor-pointer bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 hover:border-[#2563EB] dark:hover:border-blue-500 rounded-xl p-4 flex flex-col justify-between gap-3 transition-colors"
                            >
                              <div className="space-y-2 min-w-0">
                                <div className="flex items-center justify-between gap-2 text-xs text-[#64748B] dark:text-slate-400">
                                  <span className="font-mono-num font-bold text-[#2563EB] dark:text-blue-400">
                                    {lesson.level} · الدرس {lesson.order}
                                  </span>
                                  {isDone ? (
                                    <span className="inline-flex items-center gap-1 text-[#059669] dark:text-emerald-400 font-semibold shrink-0">
                                      <CheckCircle2 className="w-3.5 h-3.5" />
                                      <span>مكتمل</span>
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 text-[#94A3B8] shrink-0">
                                      <CircleDot className="w-3.5 h-3.5" />
                                      <span>متاح</span>
                                    </span>
                                  )}
                                </div>

                                <div className="space-y-0.5 min-w-0">
                                  <h3 className="text-sm sm:text-base font-bold text-[#111827] dark:text-slate-100 group-hover:text-[#2563EB] dark:group-hover:text-blue-400 transition-colors">
                                    {lesson.titleArabic}
                                  </h3>
                                  <p className="text-xs font-latin text-[#64748B] dark:text-slate-400 truncate" dir="ltr">
                                    {lesson.titleGerman}
                                  </p>
                                </div>

                                <p className="text-xs text-[#64748B] dark:text-slate-300 leading-relaxed line-clamp-2">
                                  {lesson.summaryArabic}
                                </p>
                              </div>

                              <div className="pt-2.5 border-t border-[#F1F5F9] dark:border-slate-800 flex items-center justify-between text-xs">
                                <span className="inline-flex items-center gap-1.5 font-semibold text-[#2563EB] dark:text-blue-400">
                                  <BookOpen className="w-3.5 h-3.5" />
                                  <span>فتح الدرس</span>
                                  <ArrowLeft className="w-3.5 h-3.5" />
                                </span>
                                <span className="text-[#94A3B8] dark:text-slate-400 font-mono-num">
                                  {prog?.bestScore
                                    ? `الأفضل: ${prog.bestScore}%`
                                    : `${lesson.exercises.length} تمارين`}
                                </span>
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    ) : null}
                  </section>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
