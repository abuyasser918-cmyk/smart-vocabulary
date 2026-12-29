import { Check, Loader2, Plus, RefreshCw, Sparkles, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import {
  analyzeWordApi,
  generateMeaningContentApi,
  type AnalyzedWordApiResponse,
} from '../services/apiClient';
import { formatFirestoreErrorForUser } from '../supabase/client';
import { sanitizeImageUrl, saveWordWithMeaningsToTarget } from '../services/vocabRepository';
import { ArticleBadge } from './ArticleBadge';
import type {
  AppSettings,
  GermanArticle,
  PartOfSpeechLabel,
  TargetType,
  WordWithDetails,
} from '../types/vocab';

interface SmartWordModalProps {
  open: boolean;
  userId: string;
  targetType: TargetType;
  targetId: string;
  targetName: string;
  settings: AppSettings;
  onClose: () => void;
  onSaved: (message: string, savedItem?: WordWithDetails) => void;
}

interface CandidateMeaningRow {
  id: string;
  selected: boolean;
  arabicTranslation: string;
  contextNote: string;
}

interface EditableGeneratedMeaning {
  id: string;
  arabicTranslation: string;
  germanSentence: string;
  arabicSentenceTranslation: string;
  manualSentenceDraft: string;
  manualSentenceLang: 'de' | 'ar';
  imageUrl: string;
  extractedVerbs: Array<{
    infinitive: string;
    contextualMeaning: string;
    verbType: string;
    auxiliary: 'haben' | 'sein' | 'haben/sein';
  }>;
  regenerating: boolean;
}

const POS_OPTIONS: PartOfSpeechLabel[] = [
  'اسم', 'فعل', 'صفة', 'ظرف', 'حرف_جر', 'ضمير', 'أداة_ربط', 'تعبير', 'أخرى',
];

const ARTICLE_OPTIONS: GermanArticle[] = ['', 'der', 'die', 'das', 'die (Pl.)'];

export function SmartWordModal({
  open,
  userId,
  targetType,
  targetId,
  targetName,
  settings,
  onClose,
  onSaved,
}: SmartWordModalProps) {
  const [step, setStep] = useState<'input' | 'select_meanings' | 'review_content'>('input');
  const [rawInput, setRawInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Analyzed word fields (editable by user)
  const [analyzed, setAnalyzed] = useState<AnalyzedWordApiResponse | null>(null);
  const [germanWord, setGermanWord] = useState('');
  const [baseWord, setBaseWord] = useState('');
  const [partOfSpeech, setPartOfSpeech] = useState<PartOfSpeechLabel>('أخرى');
  const [article, setArticle] = useState<GermanArticle>('');
  const [singular, setSingular] = useState('');
  const [plural, setPlural] = useState('');

  // Meaning candidates
  const [candidates, setCandidates] = useState<CandidateMeaningRow[]>([]);
  const [customMeaningInput, setCustomMeaningInput] = useState('');

  // Approved meanings with generated content
  const [generatedMeanings, setGeneratedMeanings] = useState<EditableGeneratedMeaning[]>([]);

  if (!open) return null;

  const resetAll = () => {
    setStep('input');
    setRawInput('');
    setLoading(false);
    setSaving(false);
    setError(null);
    setAnalyzed(null);
    setGermanWord('');
    setBaseWord('');
    setPartOfSpeech('أخرى');
    setArticle('');
    setSingular('');
    setPlural('');
    setCandidates([]);
    setCustomMeaningInput('');
    setGeneratedMeanings([]);
  };

  const handleClose = () => {
    if (loading || saving) return;
    resetAll();
    onClose();
  };

  // Explicit button click only (never triggered on keystrokes!)
  const handleAnalyzeWord = async () => {
    const clean = rawInput.trim();
    if (!clean) {
      setError('يرجى كتابة الكلمة بالعربية أو الألمانية أولاً.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await analyzeWordApi({
        inputWord: clean,
        model: settings.aiModel,
        learningLanguage: settings.learningLanguage,
        translationLanguage: settings.translationLanguage,
      });
      setAnalyzed(res);
      setGermanWord(res.germanWord);
      setBaseWord(res.baseWord);
      setPartOfSpeech(res.partOfSpeech);
      setArticle(res.article);
      setSingular(res.singular);
      setPlural(res.plural);

      const rows: CandidateMeaningRow[] = res.meanings.map((m, i) => ({
        id: `cand_${i}`,
        selected: i === 0,
        arabicTranslation: m.arabicTranslation,
        contextNote: m.contextNote,
      }));
      setCandidates(rows);
      setStep('select_meanings');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر تحليل الكلمة عبر الذكاء الاصطناعي.');
    } finally {
      setLoading(false);
    }
  };

  const handleApplySpellingCorrection = () => {
    if (!analyzed?.spellingCorrection) return;
    setGermanWord(analyzed.spellingCorrection);
    setAnalyzed({ ...analyzed, spellingCorrection: '' });
  };

  const handleAddManualCandidate = () => {
    const val = customMeaningInput.trim();
    if (!val) return;
    setCandidates((prev) => [
      ...prev,
      {
        id: `cand_custom_${Date.now()}`,
        selected: true,
        arabicTranslation: val,
        contextNote: 'معنى مضاف يدويًا',
      },
    ]);
    setCustomMeaningInput('');
  };

  const handleSelectAllCandidates = (selectAll: boolean) => {
    setCandidates((prev) => prev.map((c) => ({ ...c, selected: selectAll })));
  };

  const handleGenerateContentForSelected = async () => {
    const selectedRows = candidates.filter((c) => c.selected && c.arabicTranslation.trim());
    if (selectedRows.length === 0) {
      setError('يرجى تحديد معنى واحد على الأقل قبل توليد المحتوى.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const generated: EditableGeneratedMeaning[] = [];
      for (const row of selectedRows) {
        const content = await generateMeaningContentApi({
          germanWord: germanWord.trim(),
          partOfSpeech,
          arabicTranslation: row.arabicTranslation.trim(),
          proficiencyLevel: settings.proficiencyLevel,
          model: settings.aiModel,
        });
        generated.push({
          id: row.id,
          arabicTranslation: row.arabicTranslation.trim(),
          germanSentence: content.germanSentence,
          arabicSentenceTranslation: content.arabicSentenceTranslation,
          manualSentenceDraft: '',
          manualSentenceLang: 'de',
          imageUrl: '',
          extractedVerbs: content.extractedVerbs,
          regenerating: false,
        });
      }
      setGeneratedMeanings(generated);
      setStep('review_content');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر توليد الجمل والأفعال عبر Gemini.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegenerateOrTranslateSentence = async (
    meaningId: string,
    useManualDraft: boolean
  ) => {
    const target = generatedMeanings.find((m) => m.id === meaningId);
    if (!target) return;

    setError(null);
    setGeneratedMeanings((prev) =>
      prev.map((m) => (m.id === meaningId ? { ...m, regenerating: true } : m))
    );

    try {
      const content = await generateMeaningContentApi({
        germanWord: germanWord.trim(),
        partOfSpeech,
        arabicTranslation: target.arabicTranslation.trim(),
        proficiencyLevel: settings.proficiencyLevel,
        manualSentence: useManualDraft ? target.manualSentenceDraft.trim() : undefined,
        manualSentenceLanguage: useManualDraft ? target.manualSentenceLang : undefined,
        excludeSentence: !useManualDraft ? target.germanSentence?.trim() || undefined : undefined,
        model: settings.aiModel,
      });

      setGeneratedMeanings((prev) =>
        prev.map((m) =>
          m.id === meaningId
            ? {
                ...m,
                germanSentence: content.germanSentence,
                arabicSentenceTranslation: content.arabicSentenceTranslation,
                extractedVerbs: content.extractedVerbs,
                regenerating: false,
              }
            : m
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر إعادة توليد الجملة.');
      setGeneratedMeanings((prev) =>
        prev.map((m) => (m.id === meaningId ? { ...m, regenerating: false } : m))
      );
    }
  };

  const handleSaveWord = async () => {
    if (!germanWord.trim()) {
      setError('الكلمة الألمانية مطلوبة.');
      return;
    }
    const validMeanings = generatedMeanings.filter((m) => m.arabicTranslation.trim().length > 0);
    if (validMeanings.length === 0) {
      setError('يجب وجود معنى واحد صالح على الأقل.');
      return;
    }

    for (const m of validMeanings) {
      if (m.imageUrl.trim() && !sanitizeImageUrl(m.imageUrl)) {
        setError('رابط الصورة يجب أن يكون رابط HTTPS صالحًا أو يُترك فارغًا.');
        return;
      }
    }

    setError(null);
    setSaving(true);
    try {
      const res = await saveWordWithMeaningsToTarget({
        userId,
        targetType,
        targetId,
        germanWord: germanWord.trim(),
        baseWord: baseWord.trim() || germanWord.trim(),
        partOfSpeech,
        article,
        singular: singular.trim(),
        plural: plural.trim(),
        spellingCorrection: analyzed?.spellingCorrection || '',
        inputLanguage: analyzed?.detectedLanguage || 'de',
        meanings: validMeanings.map((m) => ({
          arabicTranslation: m.arabicTranslation,
          germanSentence: m.germanSentence,
          arabicSentenceTranslation: m.arabicSentenceTranslation,
          imageUrl: m.imageUrl,
          extractedVerbs: m.extractedVerbs,
        })),
        model: settings.aiModel,
      });

      const nothingChanged = res.alreadyLinkedToTarget && res.addedMeaningsCount === 0;
      const msg = nothingChanged
        ? 'الكلمة موجودة بالفعل في هذه الوجهة.'
        : `تم حفظ الكلمة "${germanWord}" (${res.addedMeaningsCount} معنى) في ${targetName}.`;
      resetAll();
      onSaved(msg, nothingChanged ? undefined : res.savedWordDetails);
      onClose();
    } catch (err) {
      setError(formatFirestoreErrorForUser(err, 'تعذر حفظ الكلمة في قاعدة البيانات.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-3xl max-h-[90vh] flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              إضافة كلمة ذكية
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              الوجهة: {targetType === 'مجلد' ? 'مجلد' : 'موضوع'} {targetName}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={loading || saving}
            aria-label="إغلاق"
            className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {error ? (
            <div className="p-3.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-sm text-rose-800 dark:text-rose-300">
              {error}
            </div>
          ) : null}

          {/* Step 1: Word Input */}
          <div className="space-y-3">
            <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
              أدخل الكلمة بالعربية أو الألمانية
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={rawInput}
                onChange={(e) => setRawInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && step === 'input' && !loading) {
                    void handleAnalyzeWord();
                  }
                }}
                placeholder="مثال: Haus أو منزل أو aufstehen"
                disabled={loading || saving}
                className="flex-1 px-4 py-2.5 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
              <button
                type="button"
                onClick={() => void handleAnalyzeWord()}
                disabled={loading || saving}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                {loading && step === 'input' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                <span>تحليل الكلمة</span>
              </button>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              يتم استدعاء الذكاء الاصطناعي فقط عند الضغط على «تحليل الكلمة» لتقليل الاستهلاك.
            </p>
          </div>

          {/* Step 2: Analyzed Word Metadata & Meaning Selection */}
          {analyzed && (step === 'select_meanings' || step === 'review_content') ? (
            <div className="space-y-5 pt-4 border-t border-slate-200 dark:border-slate-800">
              {analyzed.spellingCorrection &&
              analyzed.spellingCorrection.toLowerCase() !== germanWord.toLowerCase() ? (
                <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-800 dark:text-amber-300">
                  <span>
                    اقتراح تصحيح إملائي: <strong dir="ltr" className="font-latin">{analyzed.spellingCorrection}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={handleApplySpellingCorrection}
                    className="px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-md font-medium whitespace-nowrap"
                  >
                    اعتماد التصحيح
                  </button>
                </div>
              ) : null}

              {/* Editable linguistic fields */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    الكلمة الألمانية
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={germanWord}
                    onChange={(e) => setGermanWord(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-latin bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    نوع الكلمة
                  </label>
                  <select
                    value={partOfSpeech}
                    onChange={(e) => setPartOfSpeech(e.target.value as PartOfSpeechLabel)}
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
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
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                      أداة التعريف
                    </label>
                    {article ? <ArticleBadge article={article} size="xs" showGenderLabel /> : null}
                  </div>
                  <select
                    dir="ltr"
                    value={article}
                    onChange={(e) => setArticle(e.target.value as GermanArticle)}
                    className="w-full px-3 py-2 text-sm font-latin bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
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
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    الكلمة الأصلية
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={baseWord}
                    onChange={(e) => setBaseWord(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-latin bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    المفرد
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={singular}
                    onChange={(e) => setSingular(e.target.value)}
                    placeholder="إن وجد"
                    className="w-full px-3 py-2 text-sm font-latin bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    الجمع
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={plural}
                    onChange={(e) => setPlural(e.target.value)}
                    placeholder="إن وجد"
                    className="w-full px-3 py-2 text-sm font-latin bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>
            </div>
          ) : null}

          {/* Meaning Selection Phase */}
          {step === 'select_meanings' ? (
            <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    اختيار المعاني المعتمدة
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    حدد معنى واحدًا أو أكثر أو عدّلها قبل توليد الجمل والتصريفات.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleSelectAllCandidates(true)}
                    className="px-2.5 py-1 text-xs font-medium text-sky-700 dark:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/40 rounded-md whitespace-nowrap"
                  >
                    تحديد الكل
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectAllCandidates(false)}
                    className="px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md whitespace-nowrap"
                  >
                    إلغاء التحديد
                  </button>
                </div>
              </div>

              <div className="space-y-2.5">
                {candidates.map((c) => (
                  <div
                    key={c.id}
                    className={`p-3 rounded-lg border transition-colors flex items-start gap-3 ${
                      c.selected
                        ? 'border-sky-500 bg-sky-50/40 dark:bg-sky-950/20'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={c.selected}
                      onChange={(e) =>
                        setCandidates((prev) =>
                          prev.map((item) =>
                            item.id === c.id ? { ...item, selected: e.target.checked } : item
                          )
                        )
                      }
                      className="mt-2 h-4 w-4 rounded border-slate-300 text-sky-700 focus:ring-sky-600"
                    />
                    <div className="flex-1 space-y-1">
                      <input
                        type="text"
                        value={c.arabicTranslation}
                        onChange={(e) =>
                          setCandidates((prev) =>
                            prev.map((item) =>
                              item.id === c.id
                                ? { ...item, arabicTranslation: e.target.value }
                                : item
                            )
                          )
                        }
                        className="w-full px-3 py-1.5 text-sm font-medium bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100"
                      />
                      {c.contextNote ? (
                        <p className="text-xs text-slate-500 dark:text-slate-400">{c.contextNote}</p>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>

              {/* Add manual meaning */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customMeaningInput}
                  onChange={(e) => setCustomMeaningInput(e.target.value)}
                  placeholder="إضافة معنى آخر يدويًا..."
                  className="flex-1 px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                />
                <button
                  type="button"
                  onClick={handleAddManualCandidate}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-lg whitespace-nowrap shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>إضافة معنى</span>
                </button>
              </div>
            </div>
          ) : null}

          {/* Step 3: Review & Edit Generated Sentences + Image URLs */}
          {step === 'review_content' ? (
            <div className="space-y-5 pt-4 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  مراجعة المحتوى المولّد ({generatedMeanings.length})
                </h4>
                <button
                  type="button"
                  onClick={() => setStep('select_meanings')}
                  className="text-xs font-medium text-sky-700 dark:text-sky-400 hover:underline whitespace-nowrap"
                >
                  العودة لاختيار المعاني
                </button>
              </div>

              <div className="space-y-4">
                {generatedMeanings.map((m, idx) => (
                  <div
                    key={m.id}
                    className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        المعنى {idx + 1}
                      </span>
                      {generatedMeanings.length > 1 ? (
                        <button
                          type="button"
                          onClick={() =>
                            setGeneratedMeanings((prev) => prev.filter((item) => item.id !== m.id))
                          }
                          className="text-xs text-rose-600 hover:text-rose-700 inline-flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>حذف المعنى</span>
                        </button>
                      ) : null}
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                        الترجمة العربية
                      </label>
                      <input
                        type="text"
                        value={m.arabicTranslation}
                        onChange={(e) =>
                          setGeneratedMeanings((prev) =>
                            prev.map((item) =>
                              item.id === m.id
                                ? { ...item, arabicTranslation: e.target.value }
                                : item
                            )
                          )
                        }
                        className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                          الجملة الألمانية (مستوى {settings.proficiencyLevel})
                        </label>
                        <textarea
                          rows={2}
                          dir="ltr"
                          value={m.germanSentence}
                          onChange={(e) =>
                            setGeneratedMeanings((prev) =>
                              prev.map((item) =>
                                item.id === m.id
                                  ? { ...item, germanSentence: e.target.value }
                                  : item
                              )
                            )
                          }
                          className="w-full px-3 py-2 text-sm font-latin bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                          ترجمة الجملة
                        </label>
                        <textarea
                          rows={2}
                          value={m.arabicSentenceTranslation}
                          onChange={(e) =>
                            setGeneratedMeanings((prev) =>
                              prev.map((item) =>
                                item.id === m.id
                                  ? { ...item, arabicSentenceTranslation: e.target.value }
                                  : item
                              )
                            )
                          }
                          className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                        />
                      </div>
                    </div>

                    {/* Manual sentence entry / regeneration */}
                    <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
                      <select
                        value={m.manualSentenceLang}
                        onChange={(e) =>
                          setGeneratedMeanings((prev) =>
                            prev.map((item) =>
                              item.id === m.id
                                ? { ...item, manualSentenceLang: e.target.value as 'de' | 'ar' }
                                : item
                            )
                          )
                        }
                        className="px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200"
                      >
                        <option value="de">جملة يدوية بالألمانية</option>
                        <option value="ar">جملة يدوية بالعربية</option>
                      </select>
                      <input
                        type="text"
                        value={m.manualSentenceDraft}
                        onChange={(e) =>
                          setGeneratedMeanings((prev) =>
                            prev.map((item) =>
                              item.id === m.id
                                ? { ...item, manualSentenceDraft: e.target.value }
                                : item
                            )
                          )
                        }
                        placeholder="اكتب جملة مخصصة ليترجمها ويستخرج أفعالها..."
                        className="flex-1 px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                      />
                      <button
                        type="button"
                        disabled={m.regenerating || !m.manualSentenceDraft.trim()}
                        onClick={() => void handleRegenerateOrTranslateSentence(m.id, true)}
                        className="px-3 py-1.5 text-xs font-medium bg-slate-800 dark:bg-slate-700 text-white rounded-lg disabled:opacity-50 whitespace-nowrap"
                      >
                        اعتماد وترجمة
                      </button>
                      <button
                        type="button"
                        disabled={m.regenerating}
                        onClick={() => void handleRegenerateOrTranslateSentence(m.id, false)}
                        className="inline-flex items-center justify-center gap-1 px-3 py-1.5 text-xs font-medium border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${m.regenerating ? 'animate-spin' : ''}`} />
                        <span>إعادة توليد</span>
                      </button>
                    </div>

                    {/* Extracted verbs summary */}
                    {m.extractedVerbs.length > 0 ? (
                      <div className="text-xs text-slate-600 dark:text-slate-400">
                        الأفعال المستخرجة (تُصرف وتُحفظ تلقائيًا):{' '}
                        <span className="font-latin font-medium text-slate-900 dark:text-slate-200" dir="ltr">
                          {m.extractedVerbs.map((v) => v.infinitive).join(' · ')}
                        </span>
                      </div>
                    ) : null}

                    {/* Optional direct HTTPS Image URL (independent of AI) */}
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                        رابط الصورة المباشر (اختياري — HTTPS فقط)
                      </label>
                      <input
                        type="url"
                        dir="ltr"
                        value={m.imageUrl}
                        onChange={(e) =>
                          setGeneratedMeanings((prev) =>
                            prev.map((item) =>
                              item.id === m.id ? { ...item, imageUrl: e.target.value } : item
                            )
                          )
                        }
                        placeholder="https://example.com/image.jpg"
                        className="w-full px-3 py-2 text-xs font-latin bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleClose}
            disabled={loading || saving}
            className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap"
          >
            إلغاء
          </button>

          <div className="flex items-center gap-3">
            {step === 'select_meanings' ? (
              <button
                type="button"
                onClick={() => void handleGenerateContentForSelected()}
                disabled={loading}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                <span>توليد المحتوى للمعاني المحددة</span>
              </button>
            ) : null}

            {step === 'review_content' ? (
              <button
                type="button"
                onClick={() => void handleSaveWord()}
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                <span>{saving ? 'جارٍ الحفظ والتصريف...' : 'حفظ الكلمة نهائيًا'}</span>
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
