import {
  BookOpen,
  Check,
  ImageOff,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Sparkles,
  Star,
  Trash2,
  X,
  ZoomIn,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { generateMeaningContentApi } from '../services/apiClient';
import {
  deriveWordOverallStatus,
  formatDueStatusArabic,
  STRONG_MIN_DISTINCT_DAYS,
} from '../services/fsrsService';
import { getMeaningMasteryProgress, QUIZ_MODES_META } from '../services/quizEngine';
import {
  addMeaningToExistingWord,
  deleteSingleMeaning,
  fetchConjugationsByIds,
  sanitizeImageUrl,
  toggleWordFavorite,
  updateExistingMeaning,
  updateWordCore,
} from '../services/vocabRepository';
import { buildImageProxyUrl } from '../services/imageUrlService';
import type {
  AppSettings,
  GermanArticle,
  LearningState,
  Meaning,
  PartOfSpeechLabel,
  VerbConjugation,
  Word,
  WordWithDetails,
} from '../types/vocab';
import { ArticleBadge } from './ArticleBadge';
import { PronounceButton } from './PronounceButton';
import { VerbConjugationSection } from './VerbConjugationSection';

interface WordDetailsModalProps {
  open: boolean;
  userId: string;
  item: WordWithDetails | null;
  settings: AppSettings;
  onClose: () => void;
  onUpdated: (updatedItem?: WordWithDetails) => void;
  onOpenGrammarLesson?: (lessonId: string) => void;
}

const POS_OPTIONS: PartOfSpeechLabel[] = [
  'اسم', 'فعل', 'صفة', 'ظرف', 'حرف_جر', 'ضمير', 'أداة_ربط', 'تعبير', 'أخرى',
];

const ARTICLE_OPTIONS: GermanArticle[] = ['', 'der', 'die', 'das', 'die (Pl.)'];

export function WordDetailsModal({
  open,
  userId,
  item,
  settings,
  onClose,
  onUpdated,
  onOpenGrammarLesson,
}: WordDetailsModalProps) {
  const [conjugations, setConjugations] = useState<VerbConjugation[]>([]);
  const [loadingConj, setLoadingConj] = useState(false);
  const [speechWarning, setSpeechWarning] = useState<string | null>(null);
  const [auditingVerbs, setAuditingVerbs] = useState(false);
  const [regeneratingSentence, setRegeneratingSentence] = useState(false);
  const [localWord, setLocalWord] = useState<Word | null>(null);
  const [localMeanings, setLocalMeanings] = useState<Meaning[]>([]);
  const [localLearningStates, setLocalLearningStates] = useState<Record<string, LearningState>>({});
  const [error, setError] = useState<string | null>(null);
  const activeWordKeyRef = useRef<string | null>(null);

  // Word core editing
  const [editingWord, setEditingWord] = useState(false);
  const [wordDraft, setWordDraft] = useState<Word | null>(null);
  const [savingWord, setSavingWord] = useState(false);

  // Meaning editing state
  const [editingMeaningId, setEditingMeaningId] = useState<string | null>(null);
  const [meaningDraft, setMeaningDraft] = useState<Meaning | null>(null);
  const [manualSentenceLang, setManualSentenceLang] = useState<'de' | 'ar'>('de');
  const [manualSentenceInput, setManualSentenceInput] = useState('');
  const [meaningBusy, setMeaningBusy] = useState(false);
  const [deletingMeaningId, setDeletingMeaningId] = useState<string | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [previewImage, setPreviewImage] = useState<{ url: string; alt: string } | null>(null);
  const [isFavoriteLocal, setIsFavoriteLocal] = useState(false);
  const [togglingFav, setTogglingFav] = useState(false);

  // Add new meaning state
  const [addingMeaning, setAddingMeaning] = useState(false);
  const [newTranslation, setNewTranslation] = useState('');
  const [newManualSentence, setNewManualSentence] = useState('');
  const [newManualSentenceLang, setNewManualSentenceLang] = useState<'de' | 'ar'>('de');
  const [newImageUrl, setNewImageUrl] = useState('');

  useEffect(() => {
    if (!open || !item) {
      activeWordKeyRef.current = null;
      return;
    }
    const nextKey = `${userId}:${item.word.id}`;
    if (activeWordKeyRef.current === nextKey) {
      return;
    }
    activeWordKeyRef.current = nextKey;

    setLocalWord(item.word);
    setWordDraft(item.word);
    setLocalMeanings(item.meanings);
    setLocalLearningStates(item.learningStates);
    setIsFavoriteLocal(Boolean(item.word.isFavorite));
    setEditingWord(false);
    setEditingMeaningId(null);
    setMeaningDraft(null);
    setDeletingMeaningId(null);
    setAddingMeaning(false);
    setError(null);
    setSpeechWarning(null);
    setBrokenImages({});

    const allVerbIds = Array.from(
      new Set(item.meanings.flatMap((m) => m.verbConjugationIds || []))
    );
    if (allVerbIds.length === 0) {
      setConjugations([]);
      return;
    }

    setLoadingConj(true);
    void fetchConjugationsByIds(userId, allVerbIds)
      .then((res) => setConjugations(res))
      .catch(() => setConjugations([]))
      .finally(() => setLoadingConj(false));
  }, [open, item, userId]);

  if (!open || !item) return null;

  const displayWord = localWord ?? item.word;
  const displayOverallStatus = deriveWordOverallStatus(
    localMeanings.map((m) => m.learningStatus)
  );

  const buildUpdatedItem = (
    nextWord: Word,
    nextMeanings: Meaning[],
    nextLearningStates: Record<string, LearningState>
  ): WordWithDetails => ({
    ...item,
    word: nextWord,
    meanings: nextMeanings,
    learningStates: nextLearningStates,
    overallStatus: deriveWordOverallStatus(nextMeanings.map((m) => m.learningStatus)),
  });

  const handleSaveWordCore = async () => {
    if (!wordDraft || !wordDraft.germanWord.trim()) return;
    setSavingWord(true);
    setError(null);
    const savedWord: Word = {
      ...wordDraft,
      germanWord: wordDraft.germanWord.trim().slice(0, 120),
      normalizedWord: wordDraft.germanWord.trim().toLowerCase().slice(0, 120),
      baseWord: wordDraft.baseWord.trim().slice(0, 120),
      singular: wordDraft.singular.trim().slice(0, 120),
      plural: wordDraft.plural.trim().slice(0, 120),
      spellingCorrection: wordDraft.spellingCorrection.trim().slice(0, 120),
    };
    try {
      await updateWordCore(savedWord);
      setLocalWord(savedWord);
      setWordDraft(savedWord);
      setEditingWord(false);
      onUpdated(buildUpdatedItem(savedWord, localMeanings, localLearningStates));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر تعديل بيانات الكلمة.');
    } finally {
      setSavingWord(false);
    }
  };

  const handleRegenerateMeaningSentence = async (useManual: boolean) => {
    if (!meaningDraft) return;
    setMeaningBusy(true);
    setError(null);
    try {
      const generated = await generateMeaningContentApi({
        germanWord: displayWord.germanWord,
        partOfSpeech: displayWord.partOfSpeech,
        arabicTranslation: meaningDraft.arabicTranslation,
        proficiencyLevel: settings.proficiencyLevel,
        manualSentence: useManual ? manualSentenceInput.trim() : undefined,
        manualSentenceLanguage: useManual ? manualSentenceLang : undefined,
        excludeSentence: !useManual ? meaningDraft.germanSentence?.trim() || undefined : undefined,
        model: settings.aiModel,
      });

      const updated = await updateExistingMeaning({
        userId,
        meaning: {
          ...meaningDraft,
          germanSentence: generated.germanSentence,
          arabicSentenceTranslation: generated.arabicSentenceTranslation,
        },
        extractedVerbs: generated.extractedVerbs,
        model: settings.aiModel,
      });
      const nextMeanings = localMeanings.map((m) => (m.id === updated.id ? updated : m));
      setMeaningDraft(updated);
      setLocalMeanings(nextMeanings);
      const allVerbIds = Array.from(
        new Set(nextMeanings.flatMap((m) => m.verbConjugationIds || []))
      );
      if (allVerbIds.length > 0) {
        const newConjs = await fetchConjugationsByIds(userId, allVerbIds).catch(() => conjugations);
        setConjugations(newConjs);
      } else {
        setConjugations([]);
      }
      onUpdated(buildUpdatedItem(displayWord, nextMeanings, localLearningStates));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر تحديث الجملة واستخراج الأفعال.');
    } finally {
      setMeaningBusy(false);
    }
  };

  const handleSaveEditedMeaning = async () => {
    if (!meaningDraft || !meaningDraft.arabicTranslation.trim()) {
      setError('الترجمة العربية مطلوبة.');
      return;
    }
    if (meaningDraft.imageUrl.trim() && !sanitizeImageUrl(meaningDraft.imageUrl)) {
      setError('رابط الصورة يجب أن يبدأ بـ https:// أو يُترك فارغًا.');
      return;
    }

    setMeaningBusy(true);
    setError(null);
    try {
      const updated = await updateExistingMeaning({
        userId,
        meaning: meaningDraft,
        model: settings.aiModel,
      });
      const nextMeanings = localMeanings.map((m) => (m.id === updated.id ? updated : m));
      setLocalMeanings(nextMeanings);
      setEditingMeaningId(null);
      setMeaningDraft(null);
      onUpdated(buildUpdatedItem(displayWord, nextMeanings, localLearningStates));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر حفظ تعديلات المعنى.');
    } finally {
      setMeaningBusy(false);
    }
  };

  const handleDeleteMeaning = async (meaningToDelete: Meaning) => {
    if (localMeanings.length <= 1 || deletingMeaningId || meaningBusy) return;
    setDeletingMeaningId(meaningToDelete.id);
    setError(null);
    try {
      await deleteSingleMeaning(userId, meaningToDelete);
      const nextMeanings = localMeanings.filter((x) => x.id !== meaningToDelete.id);
      const nextStates = { ...localLearningStates };
      delete nextStates[meaningToDelete.id];
      setLocalMeanings(nextMeanings);
      setLocalLearningStates(nextStates);
      if (editingMeaningId === meaningToDelete.id) {
        setEditingMeaningId(null);
        setMeaningDraft(null);
      }
      const remainingVerbIds = new Set(
        nextMeanings.flatMap((m) => m.verbConjugationIds || [])
      );
      setConjugations((prev) => prev.filter((c) => remainingVerbIds.has(c.id)));
      onUpdated(buildUpdatedItem(displayWord, nextMeanings, nextStates));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر حذف المعنى. يرجى المحاولة مرة أخرى.');
    } finally {
      setDeletingMeaningId(null);
    }
  };

  const handleAddNewMeaning = async () => {
    if (!newTranslation.trim()) {
      setError('يرجى إدخال الترجمة العربية للمعنى الجديد.');
      return;
    }
    if (newImageUrl.trim() && !sanitizeImageUrl(newImageUrl)) {
      setError('رابط الصورة يجب أن يبدأ بـ https:// أو يُترك فارغًا.');
      return;
    }

    setMeaningBusy(true);
    setError(null);
    try {
      const content = await generateMeaningContentApi({
        germanWord: displayWord.germanWord,
        partOfSpeech: displayWord.partOfSpeech,
        arabicTranslation: newTranslation.trim(),
        proficiencyLevel: settings.proficiencyLevel,
        manualSentence: newManualSentence.trim() || undefined,
        manualSentenceLanguage: newManualSentence.trim() ? newManualSentenceLang : undefined,
        model: settings.aiModel,
      });

      const created = await addMeaningToExistingWord({
        userId,
        wordId: displayWord.id,
        meaning: {
          arabicTranslation: newTranslation.trim(),
          germanSentence: content.germanSentence,
          arabicSentenceTranslation: content.arabicSentenceTranslation,
          imageUrl: newImageUrl.trim(),
          extractedVerbs: content.extractedVerbs,
        },
        model: settings.aiModel,
      });

      const nextMeanings = [...localMeanings, created];
      setLocalMeanings(nextMeanings);
      setAddingMeaning(false);
      setNewTranslation('');
      setNewManualSentence('');
      setNewImageUrl('');
      if ((created.verbConjugationIds?.length ?? 0) > 0) {
        const allVerbIds = Array.from(
          new Set(nextMeanings.flatMap((m) => m.verbConjugationIds || []))
        );
        const newConjs = await fetchConjugationsByIds(userId, allVerbIds).catch(() => conjugations);
        setConjugations(newConjs);
      }
      onUpdated(buildUpdatedItem(displayWord, nextMeanings, localLearningStates));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر إضافة المعنى الجديد.');
    } finally {
      setMeaningBusy(false);
    }
  };

  const formatNextReview = (meaningId: string) => {
    const ls = localLearningStates[meaningId];
    if (!ls || ls.reviewCount <= 0) return 'لم تبدأ بعد';
    const dueInfo = formatDueStatusArabic(ls);
    if (dueInfo.isOverdue || dueInfo.label === 'موعدها اليوم (FSRS)') {
      return dueInfo.label;
    }
    const d =
      ls.nextReviewAt instanceof Date
        ? ls.nextReviewAt
        : typeof ls.nextReviewAt === 'string'
        ? new Date(ls.nextReviewAt)
        : ls.nextReviewAt && typeof ls.nextReviewAt.toDate === 'function'
        ? ls.nextReviewAt.toDate()
        : new Date();
    return `${dueInfo.label} (${d.toLocaleDateString('ar-EG', { month: 'short', day: 'numeric' })})`;
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/60 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-3xl max-h-[94dvh] sm:max-h-[90vh] flex flex-col bg-white dark:bg-slate-900 border-t sm:border border-slate-200 dark:border-slate-800 rounded-t-2xl sm:rounded-xl shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header: Top Actions + Word Hero */}
        <div className="px-3.5 py-2.5 sm:px-4 sm:py-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2">
          {/* Top Utility Row: Favorite & Edit on right, Close on left */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={togglingFav}
                onClick={async () => {
                  const nextFav = !isFavoriteLocal;
                  setIsFavoriteLocal(nextFav);
                  setTogglingFav(true);
                  try {
                    await toggleWordFavorite(displayWord.id, nextFav);
                    const nextWord = { ...displayWord, isFavorite: nextFav };
                    setLocalWord(nextWord);
                    onUpdated(buildUpdatedItem(nextWord, localMeanings, localLearningStates));
                  } catch (err) {
                    setIsFavoriteLocal(!nextFav);
                    setError(err instanceof Error ? err.message : 'تعذر تحديث حالة المفضلة.');
                  } finally {
                    setTogglingFav(false);
                  }
                }}
                title={isFavoriteLocal ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
                aria-label={isFavoriteLocal ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
                className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors ${
                  isFavoriteLocal
                    ? 'border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-amber-300'
                }`}
              >
                <Star className={`w-3 h-3 ${isFavoriteLocal ? 'fill-amber-500 text-amber-500' : ''}`} />
                <span>{isFavoriteLocal ? 'مفضلة' : 'تفضيل'}</span>
              </button>

              <button
                type="button"
                onClick={() => setEditingWord((prev) => !prev)}
                title="تعديل بيانات الكلمة"
                aria-label="تعديل بيانات الكلمة"
                className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors ${
                  editingWord
                    ? 'border-sky-300 dark:border-sky-700 bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <Pencil className="w-3 h-3" />
                <span>تعديل الكلمة</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق"
              className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-md transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Hero German Word + Article + Audio Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 min-w-0" dir="ltr">
              {displayWord.article ? (
                <ArticleBadge article={displayWord.article} size="sm" showGenderLabel />
              ) : null}
              <h3 className="text-xl sm:text-2xl font-extrabold font-latin text-slate-900 dark:text-slate-100 break-words leading-tight">
                {displayWord.germanWord}
              </h3>
            </div>

            <div className="shrink-0">
              <PronounceButton
                text={`${displayWord.article ? `${displayWord.article} ` : ''}${displayWord.germanWord}`}
                settings={settings}
                showExtendedControls
                size="sm"
                onWarning={setSpeechWarning}
              />
            </div>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3">
          {error ? (
            <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
              {error}
            </div>
          ) : null}

          {speechWarning ? (
            <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300">
              {speechWarning}
            </div>
          ) : null}

          {/* Word Core Metadata or Edit Form */}
          {editingWord && wordDraft ? (
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-slate-500 mb-1">الكلمة الألمانية</label>
                  <input
                    type="text"
                    dir="ltr"
                    value={wordDraft.germanWord}
                    onChange={(e) => setWordDraft({ ...wordDraft, germanWord: e.target.value })}
                    className="w-full px-3 py-1.5 text-sm font-latin bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">نوع الكلمة</label>
                  <select
                    value={wordDraft.partOfSpeech}
                    onChange={(e) =>
                      setWordDraft({
                        ...wordDraft,
                        partOfSpeech: e.target.value as PartOfSpeechLabel,
                      })
                    }
                    className="w-full px-3 py-1.5 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg"
                  >
                    {POS_OPTIONS.map((p) => (
                      <option key={p} value={p}>
                        {p.replace('_', ' ')}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <label className="block text-xs text-slate-500">أداة التعريف</label>
                    {wordDraft.article ? (
                      <ArticleBadge article={wordDraft.article} size="xs" showGenderLabel />
                    ) : null}
                  </div>
                  <select
                    dir="ltr"
                    value={wordDraft.article}
                    onChange={(e) =>
                      setWordDraft({ ...wordDraft, article: e.target.value as GermanArticle })
                    }
                    className="w-full px-3 py-1.5 text-sm font-latin bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg"
                  >
                    {ARTICLE_OPTIONS.map((a) => {
                      const desc =
                        a === 'der'
                          ? 'der (مذكر · أزرق)'
                          : a === 'die'
                          ? 'die (مؤنث · أحمر)'
                          : a === 'das'
                          ? 'das (محايد · أخضر)'
                          : a === 'die (Pl.)'
                          ? 'die Plural (جمع · برتقالي)'
                          : '— لا يوجد —';
                      return (
                        <option key={a || 'none'} value={a}>
                          {desc}
                        </option>
                      );
                    })}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-slate-500 mb-1">الأصل</label>
                  <input
                    type="text"
                    dir="ltr"
                    value={wordDraft.baseWord}
                    onChange={(e) => setWordDraft({ ...wordDraft, baseWord: e.target.value })}
                    className="w-full px-3 py-1.5 text-sm font-latin bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">المفرد</label>
                  <input
                    type="text"
                    dir="ltr"
                    value={wordDraft.singular}
                    onChange={(e) => setWordDraft({ ...wordDraft, singular: e.target.value })}
                    className="w-full px-3 py-1.5 text-sm font-latin bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">الجمع</label>
                  <input
                    type="text"
                    dir="ltr"
                    value={wordDraft.plural}
                    onChange={(e) => setWordDraft({ ...wordDraft, plural: e.target.value })}
                    className="w-full px-3 py-1.5 text-sm font-latin bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingWord(false)}
                  className="px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 rounded-lg"
                >
                  إلغاء
                </button>
                <button
                  type="button"
                  disabled={savingWord}
                  onClick={() => void handleSaveWordCore()}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold bg-sky-700 text-white rounded-lg disabled:opacity-60"
                >
                  {savingWord ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                  <span>حفظ التعديل</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1.5 text-[11px]">
              <div className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400">النوع:</span>
                <strong className="text-slate-900 dark:text-slate-100">
                  {displayWord.partOfSpeech.replace('_', ' ')}
                </strong>
              </div>

              <div className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400">حالة الكلمة:</span>
                <strong
                  className={
                    displayOverallStatus === 'قوية'
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : displayOverallStatus === 'ضعيفة'
                      ? 'text-rose-700 dark:text-rose-400'
                      : displayOverallStatus === 'قيد التعلم'
                      ? 'text-amber-700 dark:text-amber-400'
                      : 'text-slate-900 dark:text-slate-100'
                  }
                >
                  {displayOverallStatus}
                </strong>
              </div>

              {displayWord.baseWord ? (
                <div className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 min-w-0">
                  <span className="text-slate-500 dark:text-slate-400 shrink-0">الأصل:</span>
                  <strong className="font-latin text-slate-900 dark:text-slate-100 truncate" dir="ltr">
                    {displayWord.baseWord}
                  </strong>
                </div>
              ) : null}

              {displayWord.singular ? (
                <div className="inline-flex items-center justify-between gap-1 px-2 py-0.5 rounded-md bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 min-w-0">
                  <span className="inline-flex items-center gap-1 min-w-0">
                    <span className="text-slate-500 dark:text-slate-400 shrink-0">المفرد:</span>
                    <strong className="font-latin text-slate-900 dark:text-slate-100 truncate" dir="ltr">
                      {displayWord.singular}
                    </strong>
                  </span>
                  <PronounceButton text={displayWord.singular} settings={settings} size="sm" onWarning={setSpeechWarning} />
                </div>
              ) : null}

              {displayWord.plural ? (
                <div className="inline-flex items-center justify-between gap-1 px-2 py-0.5 rounded-md bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 min-w-0">
                  <span className="inline-flex items-center gap-1 min-w-0">
                    <span className="text-slate-500 dark:text-slate-400 shrink-0">الجمع:</span>
                    <strong className="font-latin text-slate-900 dark:text-slate-100 truncate" dir="ltr">
                      {displayWord.plural}
                    </strong>
                  </span>
                  <PronounceButton text={displayWord.plural} settings={settings} size="sm" onWarning={setSpeechWarning} />
                </div>
              ) : null}

              {displayWord.spellingCorrection ? (
                <div className="col-span-2 inline-flex items-center gap-1 px-2 py-1 rounded-md bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300">
                  <Sparkles className="w-3 h-3 shrink-0" />
                  <span>تصحيح إملائي:</span>
                  <strong className="font-latin" dir="ltr">
                    {displayWord.spellingCorrection}
                  </strong>
                </div>
              ) : null}
            </div>
          )}

          {/* Meanings List */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100">
                المعاني ({localMeanings.length})
              </h4>
              <button
                type="button"
                onClick={() => setAddingMeaning((prev) => !prev)}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-sky-700 dark:text-sky-300 bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-800 hover:bg-sky-50 dark:hover:bg-sky-950/40 rounded-md whitespace-nowrap transition-colors"
              >
                <Plus className="w-3 h-3" />
                <span>إضافة معنى جديد</span>
              </button>
            </div>

            {addingMeaning ? (
              <div className="p-4 rounded-xl border border-sky-200 dark:border-sky-800 bg-sky-50/40 dark:bg-sky-950/20 space-y-3">
                <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  معنى جديد للكلمة
                </div>
                <input
                  type="text"
                  value={newTranslation}
                  onChange={(e) => setNewTranslation(e.target.value)}
                  placeholder="الترجمة العربية للمعنى الجديد..."
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg"
                />
                <div className="flex flex-col sm:flex-row gap-2">
                  <select
                    value={newManualSentenceLang}
                    onChange={(e) => setNewManualSentenceLang(e.target.value as 'de' | 'ar')}
                    className="px-2.5 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg"
                  >
                    <option value="de">جملة ألمانية اختيارية</option>
                    <option value="ar">جملة عربية اختيارية</option>
                  </select>
                  <input
                    type="text"
                    value={newManualSentence}
                    onChange={(e) => setNewManualSentence(e.target.value)}
                    placeholder="اتركه فارغًا ليولد الذكاء الاصطناعي جملة تلقائيًا..."
                    className="flex-1 px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg"
                  />
                </div>
                <input
                  type="url"
                  dir="ltr"
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  placeholder="رابط صورة HTTPS اختياري"
                  className="w-full px-3 py-2 text-xs font-latin bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setAddingMeaning(false)}
                    className="px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300"
                  >
                    إلغاء
                  </button>
                  <button
                    type="button"
                    disabled={meaningBusy}
                    onClick={() => void handleAddNewMeaning()}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold bg-sky-700 text-white rounded-lg disabled:opacity-60"
                  >
                    {meaningBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                    <span>توليد وحفظ المعنى</span>
                  </button>
                </div>
              </div>
            ) : null}

            <div className="space-y-2.5">
              {localMeanings.map((m, idx) => {
                const isEditingThis = editingMeaningId === m.id && meaningDraft;
                const ls = localLearningStates[m.id];
                const prog = getMeaningMasteryProgress({
                  word: displayWord,
                  meaning: m,
                  learningState: ls,
                  hasConjugations: (m.verbConjugationIds?.length ?? 0) > 0,
                });
                const pct =
                  prog.totalRequired > 0
                    ? Math.round((prog.passedCount / prog.totalRequired) * 100)
                    : 0;
                return (
                  <div
                    key={m.id}
                    className="p-3 sm:p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 shadow-2xs space-y-2.5"
                  >
                    {isEditingThis ? (
                      <div className="space-y-3">
                        <input
                          type="text"
                          value={meaningDraft.arabicTranslation}
                          onChange={(e) =>
                            setMeaningDraft({ ...meaningDraft, arabicTranslation: e.target.value })
                          }
                          className="w-full px-3 py-2 text-sm font-semibold bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                        />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                          <textarea
                            rows={2}
                            dir="ltr"
                            value={meaningDraft.germanSentence}
                            onChange={(e) =>
                              setMeaningDraft({ ...meaningDraft, germanSentence: e.target.value })
                            }
                            className="w-full px-3 py-2 text-sm font-latin bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                          />
                          <textarea
                            rows={2}
                            value={meaningDraft.arabicSentenceTranslation}
                            onChange={(e) =>
                              setMeaningDraft({
                                ...meaningDraft,
                                arabicSentenceTranslation: e.target.value,
                              })
                            }
                            className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                          />
                        </div>

                        <div className="flex flex-col sm:flex-row gap-2">
                          <select
                            value={manualSentenceLang}
                            onChange={(e) => setManualSentenceLang(e.target.value as 'de' | 'ar')}
                            className="px-2.5 py-1.5 text-xs bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                          >
                            <option value="de">ألمانية</option>
                            <option value="ar">عربية</option>
                          </select>
                          <input
                            type="text"
                            value={manualSentenceInput}
                            onChange={(e) => setManualSentenceInput(e.target.value)}
                            placeholder="اكتب جملة يدوية ليترجمها ويستخرج أفعالها..."
                            className="flex-1 px-3 py-1.5 text-xs bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                          />
                          <div className="grid grid-cols-2 sm:flex gap-1.5">
                            <button
                              type="button"
                              disabled={meaningBusy || !manualSentenceInput.trim()}
                              onClick={() => void handleRegenerateMeaningSentence(true)}
                              className="px-3 py-1.5 text-xs font-medium bg-slate-800 text-white rounded-lg disabled:opacity-50 whitespace-nowrap"
                            >
                              ترجمة واستخراج
                            </button>
                            <button
                              type="button"
                              disabled={meaningBusy}
                              onClick={() => void handleRegenerateMeaningSentence(false)}
                              className="inline-flex items-center justify-center gap-1 px-3 py-1.5 text-xs font-medium border border-slate-300 dark:border-slate-700 rounded-lg whitespace-nowrap"
                            >
                              <RefreshCw className={`w-3.5 h-3.5 ${meaningBusy ? 'animate-spin' : ''}`} />
                              <span>إعادة التوليد</span>
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <input
                            type="url"
                            dir="ltr"
                            value={meaningDraft.imageUrl}
                            onChange={(e) =>
                              setMeaningDraft({ ...meaningDraft, imageUrl: e.target.value })
                            }
                            placeholder="رابط صورة HTTPS اختياري..."
                            className="flex-1 px-3 py-1.5 text-xs font-latin bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                          />
                          {meaningDraft.imageUrl ? (
                            <button
                              type="button"
                              onClick={() => setMeaningDraft({ ...meaningDraft, imageUrl: '' })}
                              className="px-2.5 py-1.5 text-xs text-rose-600 hover:bg-rose-50 rounded-lg whitespace-nowrap"
                            >
                              حذف الصورة
                            </button>
                          ) : null}
                        </div>

                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingMeaningId(null)}
                            className="px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300"
                          >
                            إلغاء
                          </button>
                          <button
                            type="button"
                            disabled={meaningBusy}
                            onClick={() => void handleSaveEditedMeaning()}
                            className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold bg-emerald-700 text-white rounded-lg disabled:opacity-60"
                          >
                            {meaningBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                            <span>حفظ التعديلات</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        {/* Meaning Header + Edit/Delete */}
                        <div className="space-y-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <div className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 leading-snug">
                              {idx + 1}. {m.arabicTranslation}
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingMeaningId(m.id);
                                  setMeaningDraft(m);
                                  setManualSentenceInput('');
                                }}
                                title="تعديل المعنى"
                                className="p-1 text-slate-500 hover:text-sky-700 dark:text-slate-400 dark:hover:text-sky-400 rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
                              >
                                <Pencil className="w-3 h-3" />
                              </button>
                              {localMeanings.length > 1 ? (
                                <button
                                  type="button"
                                  disabled={deletingMeaningId === m.id || meaningBusy}
                                  onClick={() => void handleDeleteMeaning(m)}
                                  title="حذف المعنى"
                                  className="p-1 text-slate-500 hover:text-rose-600 disabled:opacity-50 rounded-md border border-slate-200 dark:border-slate-700 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                                >
                                  {deletingMeaningId === m.id ? (
                                    <Loader2 className="w-3 h-3 animate-spin text-rose-600" />
                                  ) : (
                                    <Trash2 className="w-3 h-3" />
                                  )}
                                </button>
                              ) : null}
                            </div>
                          </div>

                          {/* Learning Status & FSRS Review Info Badges */}
                          <div className="flex flex-wrap items-center gap-1 text-[10px] sm:text-[11px]">
                            <span
                              className={`px-1.5 py-0.5 font-semibold rounded border ${
                                m.learningStatus === 'قوية'
                                  ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                                  : m.learningStatus === 'ضعيفة'
                                  ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
                                  : m.learningStatus === 'قيد التعلم'
                                  ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300'
                                  : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                              }`}
                            >
                              {m.learningStatus}
                            </span>

                            <span className="px-1.5 py-0.5 rounded bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 font-mono-num">
                              المراجعة: {formatNextReview(m.id)}
                            </span>

                            <span className="px-1.5 py-0.5 rounded bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 font-mono-num">
                              أيام التذكر: {ls?.successDaysCount ?? 0}/{STRONG_MIN_DISTINCT_DAYS}
                            </span>

                            {ls && ls.reviewCount > 0 ? (
                              <span className="px-1.5 py-0.5 rounded bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 font-mono-num">
                                المراجعات: {ls.reviewCount}
                                {ls.lapseCount > 0 ? ` · النسيان: ${ls.lapseCount}` : ''}
                              </span>
                            ) : null}
                          </div>
                        </div>

                        {/* Image + Sentence arranged cleanly: full-width stack on mobile, side-by-side on desktop */}
                        {(m.germanSentence || m.imageUrl) ? (
                          <div className="flex flex-col md:flex-row gap-2.5 items-stretch">
                            {m.imageUrl ? (
                              <div className="w-full md:w-48 shrink-0 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 overflow-hidden flex items-center justify-center p-1.5 relative group md:order-2">
                                {brokenImages[m.id] ? (
                                  <div className="flex flex-col items-center gap-1 text-slate-400 py-5 text-center">
                                    <ImageOff className="w-4 h-4" />
                                    <span className="text-[11px]">تعذر تحميل الصورة</span>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setPreviewImage({
                                        url: buildImageProxyUrl(m.imageUrl),
                                        alt: m.arabicTranslation,
                                      })
                                    }
                                    title="تكبير الصورة"
                                    className="w-full flex items-center justify-center cursor-zoom-in focus:outline-none"
                                  >
                                    <img
                                      src={buildImageProxyUrl(m.imageUrl)}
                                      alt={m.arabicTranslation}
                                      loading="lazy"
                                      referrerPolicy="no-referrer"
                                      onError={() =>
                                        setBrokenImages((prev) => ({ ...prev, [m.id]: true }))
                                      }
                                      className="max-w-full max-h-48 w-auto h-auto object-contain rounded-md"
                                    />
                                    <span className="absolute bottom-1.5 left-1.5 p-1 rounded bg-slate-900/70 text-white md:opacity-0 md:group-hover:opacity-100 transition-opacity pointer-events-none">
                                      <ZoomIn className="w-3 h-3" />
                                    </span>
                                  </button>
                                )}
                              </div>
                            ) : null}

                            {m.germanSentence ? (
                              <div className="flex-1 min-w-0 p-2.5 rounded-lg bg-slate-50/70 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-2 md:order-1">
                                <div className="space-y-1">
                                  <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                                    جملة المثال
                                  </div>
                                  <p
                                    className="text-xs sm:text-sm font-medium font-latin text-slate-900 dark:text-slate-100 leading-relaxed break-words"
                                    dir="ltr"
                                  >
                                    {m.germanSentence}
                                  </p>
                                  {m.arabicSentenceTranslation ? (
                                    <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                                      {m.arabicSentenceTranslation}
                                    </p>
                                  ) : null}
                                </div>
                                <div>
                                  <PronounceButton
                                    text={m.germanSentence}
                                    settings={settings}
                                    showExtendedControls
                                    size="sm"
                                    onWarning={setSpeechWarning}
                                  />
                                </div>
                              </div>
                            ) : null}
                          </div>
                        ) : null}

                        {/* Quiz Mastery Progress & All Required Modes Tags (Compact, Full Untruncated Titles) */}
                        <div className="p-2.5 rounded-lg bg-slate-50/60 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px]">
                            <span className="font-bold text-slate-900 dark:text-slate-100 font-mono-num">
                              إتقان الاختبارات: {prog.passedCount} / {prog.totalRequired}
                            </span>
                            <span className="text-[10px] sm:text-[11px] text-slate-600 dark:text-slate-300">
                              {!prog.allModesPassed
                                ? `متبقٍ ${prog.remainingModes.length} اختبار للوصول إلى «قوية»`
                                : (ls?.successDaysCount ?? 0) < STRONG_MIN_DISTINCT_DAYS
                                ? `اجتزت الاختبارات! متبقٍ ${STRONG_MIN_DISTINCT_DAYS - (ls?.successDaysCount ?? 0)} أيام تذكر للوصول إلى «قوية»`
                                : 'تم استيفاء جميع شروط «قوية»'}
                            </span>
                          </div>

                          <div className="w-full h-1 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${
                                prog.allModesPassed ? 'bg-emerald-500' : 'bg-[#2563EB]'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>

                          <div className="flex flex-wrap gap-1 text-[10px] sm:text-[11px]">
                            {prog.requiredModes.map((modeId) => {
                              const passed = prog.passedModes.includes(modeId);
                              const title =
                                QUIZ_MODES_META.find((meta) => meta.id === modeId)?.title ?? modeId;
                              return (
                                <span
                                  key={modeId}
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border ${
                                    passed
                                      ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 font-semibold'
                                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                                  }`}
                                >
                                  {passed ? <span>✓</span> : null}
                                  <span>{title}</span>
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Verb Conjugations Section (auto-hidden if no verbs exist) */}
          {loadingConj ? (
            <div className="py-4 text-xs text-slate-500 flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>جارٍ تحميل تصريفات الأفعال...</span>
            </div>
          ) : (
            <VerbConjugationSection
              conjugations={conjugations}
              settings={settings}
              onSpeechWarning={setSpeechWarning}
              auditingVerbs={auditingVerbs}
              regeneratingSentence={regeneratingSentence}
              onAuditVerbs={async () => {
                const sentences = localMeanings.map((m) => m.germanSentence).filter(Boolean);
                if (sentences.length === 0) {
                  setError('لا توجد جمل ألمانية مسجلة لهذه الكلمة لتدقيقها.');
                  return;
                }
                setAuditingVerbs(true);
                setError(null);
                try {
                  const sentenceToAudit = sentences.join('. ');
                  const primaryMeaning = localMeanings[0];
                  if (!primaryMeaning) return;

                  const evaluated = await generateMeaningContentApi({
                    germanWord: displayWord.germanWord,
                    partOfSpeech: displayWord.partOfSpeech,
                    arabicTranslation: primaryMeaning.arabicTranslation.trim() || displayWord.germanWord,
                    proficiencyLevel: settings.proficiencyLevel,
                    manualSentence: sentenceToAudit,
                    manualSentenceLanguage: 'de',
                    model: settings.aiModel,
                  });

                  if (evaluated.extractedVerbs.length > 0) {
                    const savedMeaning = await updateExistingMeaning({
                      userId,
                      meaning: primaryMeaning,
                      extractedVerbs: evaluated.extractedVerbs,
                      model: settings.aiModel,
                    });
                    const nextMeanings = localMeanings.map((m) =>
                      m.id === savedMeaning.id ? savedMeaning : m
                    );
                    setLocalMeanings(nextMeanings);
                    const allVerbIds = Array.from(
                      new Set(nextMeanings.flatMap((m) => m.verbConjugationIds || []))
                    );
                    const newConjs = await fetchConjugationsByIds(userId, allVerbIds);
                    setConjugations(newConjs);
                    onUpdated(buildUpdatedItem(displayWord, nextMeanings, localLearningStates));
                  } else {
                    setError('لم يتم العثور على أفعال جديدة في الجملة.');
                  }
                } catch (err) {
                  setError(err instanceof Error ? err.message : 'تعذر تدقيق واستخراج الأفعال.');
                } finally {
                  setAuditingVerbs(false);
                }
              }}
              onRegenerateSentence={async () => {
                const targetMeaning =
                  localMeanings.find((m) => m.id === editingMeaningId) ??
                  localMeanings.find((m) => Boolean(m.germanSentence)) ??
                  localMeanings[0];
                if (!targetMeaning) {
                  setError('لا يوجد معنى مسجل لهذه الكلمة لتوليد جملة له.');
                  return;
                }

                setRegeneratingSentence(true);
                setError(null);
                try {
                  const generated = await generateMeaningContentApi({
                    germanWord: displayWord.germanWord,
                    partOfSpeech: displayWord.partOfSpeech,
                    arabicTranslation: targetMeaning.arabicTranslation.trim() || displayWord.germanWord,
                    proficiencyLevel: settings.proficiencyLevel,
                    excludeSentence: targetMeaning.germanSentence?.trim() || undefined,
                    model: settings.aiModel,
                  });

                  const savedMeaning = await updateExistingMeaning({
                    userId,
                    meaning: {
                      ...targetMeaning,
                      germanSentence: generated.germanSentence,
                      arabicSentenceTranslation: generated.arabicSentenceTranslation,
                    },
                    extractedVerbs: generated.extractedVerbs,
                    model: settings.aiModel,
                  });

                  const nextMeanings = localMeanings.map((m) =>
                    m.id === savedMeaning.id ? savedMeaning : m
                  );
                  setLocalMeanings(nextMeanings);
                  if (editingMeaningId === savedMeaning.id) {
                    setMeaningDraft(savedMeaning);
                  }

                  const allVerbIds = Array.from(
                    new Set(nextMeanings.flatMap((m) => m.verbConjugationIds || []))
                  );
                  if (allVerbIds.length > 0) {
                    const newConjs = await fetchConjugationsByIds(userId, allVerbIds);
                    setConjugations(newConjs);
                  } else {
                    setConjugations([]);
                  }
                  onUpdated(buildUpdatedItem(displayWord, nextMeanings, localLearningStates));
                } catch (err) {
                  setError(err instanceof Error ? err.message : 'تعذر توليد جملة جديدة.');
                } finally {
                  setRegeneratingSentence(false);
                }
              }}
            />
          )}

          {/* Smart Grammar Quick Reference */}
          <section className="p-3 sm:p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200">
                <BookOpen className="w-3.5 h-3.5 text-sky-700 dark:text-sky-400" />
                <span>المرجع النحوي السريع</span>
              </div>
              {onOpenGrammarLesson ? (
                <div className="flex flex-wrap items-center gap-1">
                  {displayWord.partOfSpeech === 'اسم' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => onOpenGrammarLesson('a1_02_bestimmte_artikel')}
                        className="px-2 py-0.5 text-[10px] sm:text-[11px] font-semibold text-sky-700 dark:text-sky-300 bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-800 hover:bg-sky-50 dark:hover:bg-sky-900/40 rounded-md transition-colors"
                      >
                        درس الأدوات
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenGrammarLesson('a1_38_akkusativ')}
                        className="px-2 py-0.5 text-[10px] sm:text-[11px] font-semibold text-sky-700 dark:text-sky-300 bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-800 hover:bg-sky-50 dark:hover:bg-sky-900/40 rounded-md transition-colors"
                      >
                        Akkusativ
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenGrammarLesson('a1_39_dativ')}
                        className="px-2 py-0.5 text-[10px] sm:text-[11px] font-semibold text-sky-700 dark:text-sky-300 bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-800 hover:bg-sky-50 dark:hover:bg-sky-900/40 rounded-md transition-colors"
                      >
                        Dativ
                      </button>
                    </>
                  ) : displayWord.partOfSpeech === 'فعل' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => onOpenGrammarLesson('a1_17_praesens')}
                        className="px-2 py-0.5 text-[10px] sm:text-[11px] font-semibold text-sky-700 dark:text-sky-300 bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-800 hover:bg-sky-50 dark:hover:bg-sky-900/40 rounded-md transition-colors"
                      >
                        درس المضارع
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenGrammarLesson('a1_31_perfekt')}
                        className="px-2 py-0.5 text-[10px] sm:text-[11px] font-semibold text-sky-700 dark:text-sky-300 bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-800 hover:bg-sky-50 dark:hover:bg-sky-900/40 rounded-md transition-colors"
                      >
                        درس Perfekt
                      </button>
                    </>
                  ) : displayWord.partOfSpeech === 'حرف_جر' ? (
                    <button
                      type="button"
                      onClick={() => onOpenGrammarLesson('a1_42_praep_akkusativ')}
                      className="px-2 py-0.5 text-[10px] sm:text-[11px] font-semibold text-sky-700 dark:text-sky-300 bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-800 hover:bg-sky-50 dark:hover:bg-sky-900/40 rounded-md transition-colors"
                    >
                      درس حروف الجر
                    </button>
                  ) : displayWord.partOfSpeech === 'أداة_ربط' ? (
                    <button
                      type="button"
                      onClick={() => onOpenGrammarLesson('a1_68_und')}
                      className="px-2 py-0.5 text-[10px] sm:text-[11px] font-semibold text-sky-700 dark:text-sky-300 bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-800 hover:bg-sky-50 dark:hover:bg-sky-900/40 rounded-md transition-colors"
                    >
                      درس أدوات الربط
                    </button>
                  ) : displayWord.partOfSpeech === 'صفة' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => onOpenGrammarLesson('a1_65_komparativ')}
                        className="px-2 py-0.5 text-[10px] sm:text-[11px] font-semibold text-sky-700 dark:text-sky-300 bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-800 hover:bg-sky-50 dark:hover:bg-sky-900/40 rounded-md transition-colors"
                      >
                        المقارنة والتفضيل
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenGrammarLesson('a1_63_adjektivdeklination')}
                        className="px-2 py-0.5 text-[10px] sm:text-[11px] font-semibold text-sky-700 dark:text-sky-300 bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-800 hover:bg-sky-50 dark:hover:bg-sky-900/40 rounded-md transition-colors"
                      >
                        تصريف الصفات
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onOpenGrammarLesson('a1_50_verbzweitstellung')}
                      className="px-2 py-0.5 text-[10px] sm:text-[11px] font-semibold text-sky-700 dark:text-sky-300 bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-800 hover:bg-sky-50 dark:hover:bg-sky-900/40 rounded-md transition-colors"
                    >
                      بناء الجملة
                    </button>
                  )}
                </div>
              ) : null}
            </div>

            {displayWord.partOfSpeech === 'اسم' && displayWord.article ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-[11px]">
                {[
                  {
                    caseName: 'Nominativ (رفع)',
                    art:
                      displayWord.article === 'der'
                        ? 'der / ein'
                        : displayWord.article === 'das'
                        ? 'das / ein'
                        : displayWord.article === 'die (Pl.)'
                        ? 'die / —'
                        : 'die / eine',
                  },
                  {
                    caseName: 'Akkusativ (نصب)',
                    art:
                      displayWord.article === 'der'
                        ? 'den / einen'
                        : displayWord.article === 'das'
                        ? 'das / ein'
                        : displayWord.article === 'die (Pl.)'
                        ? 'die / —'
                        : 'die / eine',
                  },
                  {
                    caseName: 'Dativ (جر)',
                    art:
                      displayWord.article === 'der' || displayWord.article === 'das'
                        ? 'dem / einem'
                        : displayWord.article === 'die (Pl.)'
                        ? 'den (+n)'
                        : 'der / einer',
                  },
                  {
                    caseName: 'Genitiv (إضافة)',
                    art:
                      displayWord.article === 'der' || displayWord.article === 'das'
                        ? 'des (+s/es)'
                        : displayWord.article === 'die (Pl.)'
                        ? 'der'
                        : 'der / einer',
                  },
                ].map((c) => (
                  <div
                    key={c.caseName}
                    className="p-2 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-0.5 min-w-0"
                  >
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{c.caseName}</div>
                    <div className="font-latin font-bold text-slate-900 dark:text-slate-100 break-words" dir="ltr">
                      {c.art} {displayWord.germanWord}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[11px] text-slate-600 dark:text-slate-400">
                اضغط على أحد الدروس النحوية أعلاه لمراجعة القاعدة المرتبطة بهذه الكلمة والتدرب عليها بتمارين تفاعلية.
              </p>
            )}
          </section>
        </div>
      </div>

      {previewImage ? (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-xs"
          onClick={() => setPreviewImage(null)}
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            onClick={() => setPreviewImage(null)}
            aria-label="إغلاق معاينة الصورة"
            className="absolute top-4 left-4 p-2 rounded-full bg-slate-900/80 text-white hover:bg-slate-800 border border-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={previewImage.url}
            alt={previewImage.alt}
            referrerPolicy="no-referrer"
            onClick={(e) => e.stopPropagation()}
            className="max-w-[92vw] max-h-[88vh] w-auto h-auto object-contain rounded-xl bg-white dark:bg-slate-900 shadow-2xl border border-slate-700"
          />
        </div>
      ) : null}
    </div>
  );
}
