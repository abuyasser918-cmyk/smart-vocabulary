import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  MessageSquare,
  RefreshCw,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { generateStoryApi, type StoryGenerationApiResponse } from '../services/apiClient';
import {
  isNativeSpeechPlatform,
  isSpeechSupported,
  speakNativeTextAsync,
  stopSpeech,
} from '../services/speechService';
import type { AppSettings, ProficiencyLevel, WordWithDetails } from '../types/vocab';
import { ArticleBadge } from './ArticleBadge';
import { PronounceButton } from './PronounceButton';

export type StoryWordScope = 'all' | 'due' | 'weak' | 'favorite' | 'selected';

interface StoryGeneratorModalProps {
  open: boolean;
  scopeTitle: string;
  settings: AppSettings;
  hasSelectedWords?: boolean;
  initialScope?: StoryWordScope;
  loadItems: (scope: StoryWordScope) => Promise<WordWithDetails[]>;
  onClose: () => void;
}

const SCOPE_LABELS: Record<StoryWordScope, string> = {
  selected: 'المحددة',
  due: 'المستحقة اليوم',
  weak: 'الضعيفة',
  favorite: 'المفضلة',
  all: 'الكل',
};

const LEVELS: ProficiencyLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

interface TargetWordCandidate {
  wordId: string;
  germanWord: string;
  arabicTranslation: string;
  article: string;
  partOfSpeech: string;
}

function buildStoryWordCandidates(items: WordWithDetails[]): TargetWordCandidate[] {
  const seen = new Set<string>();
  const out: TargetWordCandidate[] = [];
  for (const item of items) {
    const gw = item.word.germanWord.trim();
    const key = gw.toLowerCase();
    if (!gw || seen.has(key)) continue;
    const translation =
      item.meanings.find((m) => m.arabicTranslation.trim().length > 0)?.arabicTranslation.trim() || '';
    if (!translation) continue;
    seen.add(key);
    out.push({
      wordId: item.word.id,
      germanWord: gw,
      arabicTranslation: translation,
      article: item.word.article || '',
      partOfSpeech: item.word.partOfSpeech || '',
    });
  }
  return out;
}

function renderHighlightedGermanSentence(
  sentenceGerman: string,
  matchedWords: string[],
  meaningLookup: Map<string, { germanWord: string; arabicTranslation: string; article: string }>,
  onWordClick: (wordInfo: { germanWord: string; arabicTranslation: string; article: string }) => void
) {
  if (matchedWords.length === 0) {
    return <span>{sentenceGerman}</span>;
  }

  // Build stem/exact patterns for highlighting target words inside German sentences
  const patterns: Array<{ regex: RegExp; key: string }> = [];
  for (const gw of matchedWords) {
    const clean = gw.trim();
    if (!clean) continue;
    const lower = clean.toLowerCase();
    let stem = lower;
    if (lower.length >= 5 && lower.endsWith('en')) {
      stem = lower.slice(0, -2);
    } else if (lower.length >= 4 && lower.endsWith('n')) {
      stem = lower.slice(0, -1);
    }
    const escapedFull = clean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const escapedStem = stem.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const patternStr =
      stem !== lower && stem.length >= 3
        ? `(?:${escapedFull}|${escapedStem}[a-zäöüß]{0,5})`
        : `${escapedFull}[a-zäöüß]{0,3}`;
    patterns.push({ regex: new RegExp(`(?<![A-Za-zÄÖÜäöüß])(${patternStr})(?![A-Za-zÄÖÜäöüß])`, 'gi'), key: lower });
  }

  if (patterns.length === 0) {
    return <span>{sentenceGerman}</span>;
  }

  const combinedSource = patterns.map((p) => p.regex.source).join('|');
  const combinedRegex = new RegExp(combinedSource, 'gi');
  const parts: Array<{ text: string; matchKey?: string }> = [];
  let lastIndex = 0;

  let m: RegExpExecArray | null;
  while ((m = combinedRegex.exec(sentenceGerman)) !== null) {
    if (m.index > lastIndex) {
      parts.push({ text: sentenceGerman.slice(lastIndex, m.index) });
    }
    const matchedText = m[0];
    const matchedLower = matchedText.toLowerCase();
    let foundKey: string | undefined;
    for (const p of patterns) {
      p.regex.lastIndex = 0;
      if (p.regex.test(matchedText)) {
        foundKey = p.key;
        break;
      }
    }
    if (!foundKey) {
      foundKey = matchedWords.find((w) => matchedLower.includes(w.toLowerCase()))?.toLowerCase();
    }
    parts.push({ text: matchedText, matchKey: foundKey });
    lastIndex = combinedRegex.lastIndex;
  }
  if (lastIndex < sentenceGerman.length) {
    parts.push({ text: sentenceGerman.slice(lastIndex) });
  }

  return (
    <>
      {parts.map((part, idx) => {
        if (!part.matchKey) {
          return <span key={idx}>{part.text}</span>;
        }
        const info = meaningLookup.get(part.matchKey);
        if (!info) {
          return (
            <mark
              key={idx}
              className="bg-sky-100 dark:bg-sky-900/50 text-sky-900 dark:text-sky-200 px-1 rounded font-semibold"
            >
              {part.text}
            </mark>
          );
        }
        return (
          <button
            key={idx}
            type="button"
            onClick={() => onWordClick(info)}
            title={`${info.article ? `${info.article} ` : ''}${info.germanWord}: ${info.arabicTranslation}`}
            className="bg-sky-100/90 dark:bg-sky-900/50 hover:bg-sky-200 dark:hover:bg-sky-800/70 text-sky-900 dark:text-sky-100 px-1 rounded font-semibold underline decoration-sky-500/60 underline-offset-4 transition-colors cursor-pointer"
          >
            {part.text}
          </button>
        );
      })}
    </>
  );
}

export function StoryGeneratorModal({
  open,
  scopeTitle,
  settings,
  hasSelectedWords = false,
  initialScope = 'all',
  loadItems,
  onClose,
}: StoryGeneratorModalProps) {
  const [scope, setScope] = useState<StoryWordScope>(initialScope);
  const [candidates, setCandidates] = useState<TargetWordCandidate[]>([]);
  const [selectedWordKeys, setSelectedWordKeys] = useState<Set<string>>(new Set());
  const [loadingCandidates, setLoadingCandidates] = useState(false);

  const [format, setFormat] = useState<'story' | 'dialogue'>('story');
  const [length, setLength] = useState<'short' | 'medium'>('short');
  const [level, setLevel] = useState<ProficiencyLevel>(settings.proficiencyLevel);
  const [customTopic, setCustomTopic] = useState('');

  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [story, setStory] = useState<StoryGenerationApiResponse | null>(null);

  const [showTranslations, setShowTranslations] = useState(true);
  const [revealedSentenceIdx, setRevealedSentenceIdx] = useState<Set<number>>(new Set());
  const [activeTip, setActiveTip] = useState<{
    sentenceIndex: number;
    germanWord: string;
    arabicTranslation: string;
    article: string;
  } | null>(null);

  const [isPlayingAll, setIsPlayingAll] = useState(false);
  const [activeReadingIdx, setActiveReadingIdx] = useState<number | null>(null);
  const [slowSpeech, setSlowSpeech] = useState(false);
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);

  const [questionAnswers, setQuestionAnswers] = useState<Record<number, number>>({});
  const playbackTokenRef = useRef(0);

  const stopSequentialReading = useCallback(() => {
    playbackTokenRef.current += 1;
    stopSpeech();
    setIsPlayingAll(false);
    setActiveReadingIdx(null);
  }, []);

  const loadItemsRef = useRef(loadItems);
  loadItemsRef.current = loadItems;
  const wasOpenRef = useRef(false);

  const loadScopeWords = useCallback(async (nextScope: StoryWordScope) => {
    setLoadingCandidates(true);
    setError(null);
    try {
      const loaded = await loadItemsRef.current(nextScope);
      const list = buildStoryWordCandidates(loaded);
      setCandidates(list);
      // Pre-select up to 7 words so the narrative remains cohesive and logical
      setSelectedWordKeys(new Set(list.slice(0, 7).map((c) => c.wordId)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر تحميل الكلمات لهذا النطاق.');
      setCandidates([]);
      setSelectedWordKeys(new Set());
    } finally {
      setLoadingCandidates(false);
    }
  }, []);

  useEffect(() => {
    if (!open) {
      wasOpenRef.current = false;
      stopSequentialReading();
      return;
    }
    if (wasOpenRef.current) return;
    wasOpenRef.current = true;
    setScope(initialScope);
    setLevel(settings.proficiencyLevel);
    setStory(null);
    setError(null);
    setActiveTip(null);
    setQuestionAnswers({});
    setRevealedSentenceIdx(new Set());
    void loadScopeWords(initialScope);
  }, [open, initialScope, settings.proficiencyLevel, loadScopeWords, stopSequentialReading]);

  useEffect(() => {
    return () => {
      playbackTokenRef.current += 1;
      stopSpeech();
    };
  }, []);

  const meaningLookup = useMemo(() => {
    const map = new Map<string, { germanWord: string; arabicTranslation: string; article: string }>();
    for (const c of candidates) {
      map.set(c.germanWord.toLowerCase(), {
        germanWord: c.germanWord,
        arabicTranslation: c.arabicTranslation,
        article: c.article,
      });
    }
    if (story) {
      for (const uw of story.usedWords) {
        const key = uw.germanWord.toLowerCase();
        if (!map.has(key)) {
          map.set(key, {
            germanWord: uw.germanWord,
            arabicTranslation: uw.arabicTranslation,
            article: '',
          });
        }
      }
    }
    return map;
  }, [candidates, story]);

  if (!open) return null;

  const selectedList = candidates.filter((c) => selectedWordKeys.has(c.wordId)).slice(0, 15);

  const toggleWordSelection = (wordId: string) => {
    setSelectedWordKeys((prev) => {
      const next = new Set(prev);
      if (next.has(wordId)) {
        next.delete(wordId);
      } else {
        if (next.size >= 15) return prev;
        next.add(wordId);
      }
      return next;
    });
  };

  const handleGenerateStory = async () => {
    if (selectedList.length === 0) {
      setError('اختر كلمة واحدة على الأقل لتوليد القصة أو المحادثة.');
      return;
    }
    stopSequentialReading();
    setGenerating(true);
    setError(null);
    setActiveTip(null);
    setQuestionAnswers({});
    setRevealedSentenceIdx(new Set());

    try {
      const result = await generateStoryApi({
        words: selectedList.map((w) => ({
          germanWord: w.germanWord,
          arabicTranslation: w.arabicTranslation,
          article: w.article,
          partOfSpeech: w.partOfSpeech,
        })),
        format,
        length,
        proficiencyLevel: level,
        customTopic: customTopic.trim() || undefined,
        model: settings.aiModel,
      });
      setStory(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر توليد القصة أو المحادثة. يرجى إعادة المحاولة.');
    } finally {
      setGenerating(false);
    }
  };

  const handlePlayAllSentences = () => {
    if (!story || story.sentences.length === 0) return;
    if (!isSpeechSupported()) {
      setSpeechNotice('متصفحك الحالي لا يدعم خدمة النطق الصوتي المباشر (Web Speech API).');
      return;
    }
    setSpeechNotice(null);

    const targetLang = settings.speechLanguage || 'de-DE';
    const baseRate = Math.min(2.0, Math.max(0.4, settings.speechRate || 1.0));
    const rate = slowSpeech ? Math.max(0.45, Number((baseRate * 0.65).toFixed(2))) : baseRate;

    if (isNativeSpeechPlatform()) {
      stopSpeech();
      const myToken = playbackTokenRef.current + 1;
      playbackTokenRef.current = myToken;
      setIsPlayingAll(true);

      void (async () => {
        for (let idx = 0; idx < story.sentences.length; idx += 1) {
          if (playbackTokenRef.current !== myToken) return;
          setActiveReadingIdx(idx);
          const ok = await speakNativeTextAsync({
            text: story.sentences[idx].german,
            lang: targetLang,
            rate,
            pitch: 1.0,
          });
          if (!ok && playbackTokenRef.current === myToken) {
            playbackTokenRef.current += 1;
            setIsPlayingAll(false);
            setActiveReadingIdx(null);
            setSpeechNotice('تعذر تشغيل محرك النطق الصوتي على هذا الجهاز. تأكد من تثبيت حزمة الصوت الألمانية في إعدادات Android.');
            return;
          }
        }
        if (playbackTokenRef.current === myToken) {
          setIsPlayingAll(false);
          setActiveReadingIdx(null);
        }
      })();
      return;
    }

    window.speechSynthesis.cancel();

    const langPrefix = targetLang.toLowerCase().split('-')[0];
    const voices = window.speechSynthesis.getVoices();
    const matchingVoices = voices.filter((v) => v.lang.toLowerCase().startsWith(langPrefix));
    let selectedVoice = settings.voiceName
      ? voices.find((v) => v.name === settings.voiceName || v.voiceURI === settings.voiceName)
      : undefined;
    if (!selectedVoice && matchingVoices.length > 0) {
      selectedVoice =
        matchingVoices.find((v) => v.lang.toLowerCase() === targetLang.toLowerCase()) ||
        matchingVoices[0];
    }

    const myToken = playbackTokenRef.current + 1;
    playbackTokenRef.current = myToken;
    setIsPlayingAll(true);

    const speakSentenceAt = (idx: number) => {
      if (playbackTokenRef.current !== myToken || idx >= story.sentences.length) {
        if (playbackTokenRef.current === myToken) {
          setIsPlayingAll(false);
          setActiveReadingIdx(null);
        }
        return;
      }
      setActiveReadingIdx(idx);
      const utterance = new SpeechSynthesisUtterance(story.sentences[idx].german);
      utterance.lang = selectedVoice?.lang || targetLang;
      if (selectedVoice) utterance.voice = selectedVoice;
      utterance.rate = rate;
      utterance.onend = () => {
        if (playbackTokenRef.current === myToken) {
          speakSentenceAt(idx + 1);
        }
      };
      utterance.onerror = () => {
        if (playbackTokenRef.current === myToken) {
          playbackTokenRef.current += 1;
          setIsPlayingAll(false);
          setActiveReadingIdx(null);
        }
      };
      window.speechSynthesis.speak(utterance);
    };

    speakSentenceAt(0);
  };

  const availableScopes: StoryWordScope[] = hasSelectedWords
    ? ['selected', 'weak', 'due', 'favorite', 'all']
    : ['weak', 'due', 'favorite', 'all'];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-4xl max-h-[92vh] flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <BookOpen className="w-5 h-5 text-sky-700 dark:text-sky-400 shrink-0" />
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 truncate">
                مولّد القصص والمحادثات من مفرداتك
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                النطاق: {scopeTitle} · دمج كلماتك في سياق ألماني واقعي مع النطق والترجمة
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              stopSequentialReading();
              onClose();
            }}
            aria-label="إغلاق"
            className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {error ? (
            <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-sm text-rose-800 dark:text-rose-300 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          ) : null}

          {!story ? (
            /* Stage 1: Configure Words, Format & Level */
            <div className="space-y-6">
              {/* Word Scope */}
              <div className="space-y-2.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  مصدر المفردات
                </label>
                <div className="inline-flex flex-wrap gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  {availableScopes.map((sc) => (
                    <button
                      key={sc}
                      type="button"
                      disabled={loadingCandidates || generating}
                      onClick={() => {
                        setScope(sc);
                        void loadScopeWords(sc);
                      }}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                        scope === sc
                          ? 'bg-white dark:bg-slate-800 text-sky-700 dark:text-sky-300 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                      }`}
                    >
                      {SCOPE_LABELS[sc]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Format + Length + Level */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    نمط النص
                  </label>
                  <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => setFormat('story')}
                      className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                        format === 'story'
                          ? 'bg-white dark:bg-slate-800 text-sky-700 dark:text-sky-300 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>قصة قصيرة</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormat('dialogue')}
                      className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                        format === 'dialogue'
                          ? 'bg-white dark:bg-slate-800 text-sky-700 dark:text-sky-300 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>حوار يومي</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    الطول المطلوب
                  </label>
                  <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => setLength('short')}
                      className={`px-3 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                        length === 'short'
                          ? 'bg-white dark:bg-slate-800 text-sky-700 dark:text-sky-300 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      قصيرة (5–7 جمل)
                    </button>
                    <button
                      type="button"
                      onClick={() => setLength('medium')}
                      className={`px-3 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                        length === 'medium'
                          ? 'bg-white dark:bg-slate-800 text-sky-700 dark:text-sky-300 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      متوسطة (8–11 جملة)
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    المستوى اللغوي (CEFR)
                  </label>
                  <select
                    value={level}
                    onChange={(e) => setLevel(e.target.value as ProficiencyLevel)}
                    className="w-full px-3 py-2 text-xs font-semibold bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100"
                  >
                    {LEVELS.map((lv) => (
                      <option key={lv} value={lv}>
                        المستوى {lv}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Optional Topic / Setting */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  موضوع أو سياق القصة (اختياري)
                </label>
                <input
                  type="text"
                  value={customTopic}
                  onChange={(e) => setCustomTopic(e.target.value)}
                  maxLength={120}
                  placeholder="مثال: رحلة بالقطار إلى برلين، في المقهى، مقابلة عمل..."
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-600"
                />
              </div>

              {/* Candidate Words Preview & Selection */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    الكلمات المستهدفة ({selectedWordKeys.size} محددة · يفضّل 5–8 كلمات لترابط أفضل، والحد الأقصى 15)
                  </span>
                  {candidates.length > 0 ? (
                    <div className="flex items-center gap-3 text-xs">
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedWordKeys(new Set(candidates.slice(0, 8).map((c) => c.wordId)))
                        }
                        className="text-sky-700 dark:text-sky-400 hover:underline font-medium"
                      >
                        تحديد أول 8
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedWordKeys(new Set())}
                        className="text-slate-500 dark:text-slate-400 hover:underline"
                      >
                        إلغاء الكل
                      </button>
                    </div>
                  ) : null}
                </div>

                {loadingCandidates ? (
                  <div className="py-8 flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-800 rounded-xl">
                    <Loader2 className="w-4 h-4 animate-spin text-sky-700" />
                    <span>جارٍ جلب الكلمات...</span>
                  </div>
                ) : candidates.length === 0 ? (
                  <div className="p-5 text-center text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl">
                    لا توجد كلمات متاحة في نطاق «{SCOPE_LABELS[scope]}». جرّب اختيار نطاق آخر أو أضف كلمات جديدة أولًا.
                  </div>
                ) : (
                  <div className="max-h-52 overflow-y-auto border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800">
                    {candidates.slice(0, 60).map((c) => {
                      const checked = selectedWordKeys.has(c.wordId);
                      return (
                        <label
                          key={c.wordId}
                          className={`px-3.5 py-2 flex items-center justify-between gap-3 cursor-pointer text-xs transition-colors ${
                            checked
                              ? 'bg-sky-50/60 dark:bg-sky-950/20'
                              : 'hover:bg-slate-50 dark:hover:bg-slate-950/60'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleWordSelection(c.wordId)}
                              className="h-4 w-4 rounded border-slate-300 text-sky-700 shrink-0"
                            />
                            <span
                              dir="ltr"
                              className="font-latin font-semibold text-slate-900 dark:text-slate-100 truncate inline-flex items-center gap-1.5"
                            >
                              {c.article ? <ArticleBadge article={c.article} size="xs" /> : null}
                              <span>{c.germanWord}</span>
                            </span>
                          </div>
                          <span className="text-slate-600 dark:text-slate-300 truncate">
                            {c.arabicTranslation}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Stage 2: Interactive Reading & Listening Experience */
            <div className="space-y-6">
              {/* Title + Metadata + Controls */}
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1 min-w-0">
                    <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2">
                      <span>{story.format === 'dialogue' ? 'حوار تفاعلي' : 'قصة قصيرة'}</span>
                      <span aria-hidden="true">·</span>
                      <span>المستوى {story.level}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-num">{story.sentences.length} جمل</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-num">
                        استُخدمت {story.usedWords.length} من {selectedList.length} كلمات
                      </span>
                    </div>
                    <h4
                      dir="ltr"
                      className="text-xl font-bold font-latin text-slate-900 dark:text-slate-100"
                    >
                      {story.titleGerman}
                    </h4>
                    <p className="text-sm font-medium text-sky-800 dark:text-sky-300">
                      {story.titleArabic}
                    </p>
                    {story.summaryArabic ? (
                      <p className="text-xs text-slate-600 dark:text-slate-400 pt-0.5 leading-relaxed">
                        {story.summaryArabic}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        stopSequentialReading();
                        setStory(null);
                      }}
                      className="px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-sky-600 rounded-lg transition-colors whitespace-nowrap"
                    >
                      تغيير الخيارات
                    </button>
                    <button
                      type="button"
                      disabled={generating}
                      onClick={() => void handleGenerateStory()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${generating ? 'animate-spin' : ''}`} />
                      <span>إعادة توليد</span>
                    </button>
                  </div>
                </div>

                {/* Audio + Translation Controls */}
                <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-slate-200 dark:border-slate-800">
                  {isPlayingAll ? (
                    <button
                      type="button"
                      onClick={stopSequentialReading}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <Square className="w-3.5 h-3.5" />
                      <span>إيقاف القراءة</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handlePlayAllSentences}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-indigo-700 hover:bg-indigo-800 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>استماع للنص كاملًا</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setSlowSpeech((prev) => !prev)}
                    className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                      slowSpeech
                        ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-300'
                        : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    نطق بطيء (0.65×)
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowTranslations((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-sky-600 rounded-lg transition-colors whitespace-nowrap"
                  >
                    {showTranslations ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{showTranslations ? 'إخفاء الترجمة لاختبار الفهم' : 'إظهار الترجمة العربية'}</span>
                  </button>
                </div>

                {speechNotice ? (
                  <p className="text-xs text-amber-700 dark:text-amber-300">{speechNotice}</p>
                ) : null}
              </div>

              {/* Sentences Stage */}
              <div className="space-y-3">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  اضغط على أي كلمة ملوّنة بالأزرق لعرض معناها السريع، أو استمع لكل جملة على حدة.
                </p>

                <div className="border border-slate-200 dark:border-slate-800 rounded-2xl divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
                  {story.sentences.map((sent, idx) => {
                    const isReading = activeReadingIdx === idx;
                    const isRowTranslationVisible =
                      showTranslations || revealedSentenceIdx.has(idx);
                    const tipForRow = activeTip && activeTip.sentenceIndex === idx ? activeTip : null;

                    return (
                      <div
                        key={idx}
                        className={`p-4 space-y-2 transition-colors ${
                          isReading
                            ? 'bg-indigo-50/70 dark:bg-indigo-950/35'
                            : 'bg-white dark:bg-slate-900'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0 space-y-1.5">
                            {sent.speaker ? (
                              <div className="text-xs font-bold font-latin text-indigo-700 dark:text-indigo-300" dir="ltr">
                                {sent.speaker}:
                              </div>
                            ) : null}

                            <div
                              dir="ltr"
                              className="text-base sm:text-lg font-latin text-slate-900 dark:text-slate-100 leading-relaxed"
                            >
                              {renderHighlightedGermanSentence(
                                sent.german,
                                sent.matchedWords,
                                meaningLookup,
                                (info) =>
                                  setActiveTip({
                                    sentenceIndex: idx,
                                    ...info,
                                  })
                              )}
                            </div>

                            {isRowTranslationVisible && sent.arabic ? (
                              <div className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                                {sent.arabic}
                              </div>
                            ) : !showTranslations && sent.arabic ? (
                              <button
                                type="button"
                                onClick={() =>
                                  setRevealedSentenceIdx((prev) => {
                                    const next = new Set(prev);
                                    next.add(idx);
                                    return next;
                                  })
                                }
                                className="text-xs text-sky-700 dark:text-sky-400 hover:underline"
                              >
                                كشف ترجمة هذه الجملة
                              </button>
                            ) : null}

                            {tipForRow ? (
                              <div className="mt-1.5 px-3 py-1.5 rounded-lg bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 text-xs flex items-center justify-between gap-2">
                                <span className="flex items-center gap-1.5" dir="ltr">
                                  {tipForRow.article ? (
                                    <ArticleBadge article={tipForRow.article} size="xs" showGenderLabel />
                                  ) : null}
                                  <strong className="font-latin text-slate-900 dark:text-slate-100">
                                    {tipForRow.germanWord}
                                  </strong>
                                  <span dir="rtl" className="font-sans font-normal text-slate-700 dark:text-slate-300 pr-1">
                                    — {tipForRow.arabicTranslation}
                                  </span>
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setActiveTip(null)}
                                  className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                                >
                                  إغلاق
                                </button>
                              </div>
                            ) : null}
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
                            <span className="text-[11px] font-mono-num text-slate-400">
                              #{idx + 1}
                            </span>
                            <PronounceButton
                              text={sent.german}
                              settings={
                                slowSpeech
                                  ? {
                                      ...settings,
                                      speechRate: Math.max(
                                        0.45,
                                        Number(((settings.speechRate || 1.0) * 0.65).toFixed(2))
                                      ),
                                    }
                                  : settings
                              }
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Target Words Used in This Story */}
              {story.usedWords.length > 0 ? (
                <div className="space-y-2.5">
                  <h5 className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    المفردات المستخدمة في النص ({story.usedWords.length})
                  </h5>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {story.usedWords.map((uw) => (
                      <div
                        key={uw.germanWord}
                        className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0">
                          <div
                            dir="ltr"
                            className="font-latin font-bold text-slate-900 dark:text-slate-100 truncate"
                          >
                            {uw.germanWord}
                          </div>
                          <div className="text-slate-600 dark:text-slate-400 truncate">
                            {uw.arabicTranslation}
                          </div>
                        </div>
                        <PronounceButton text={uw.germanWord} settings={settings} />
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* Comprehension Questions */}
              {story.comprehensionQuestions.length > 0 ? (
                <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    اختبر فهمك للنص
                  </h5>
                  <div className="space-y-3">
                    {story.comprehensionQuestions.map((q, qIdx) => {
                      const chosen = questionAnswers[qIdx];
                      const answered = typeof chosen === 'number';
                      return (
                        <div
                          key={qIdx}
                          className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2.5"
                        >
                          <div className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {qIdx + 1}. {q.questionArabic}
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            {q.options.map((opt, oIdx) => {
                              const isChosen = chosen === oIdx;
                              const isRight = q.correctIndex === oIdx;
                              let btnClass =
                                'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-sky-500';
                              if (answered) {
                                if (isRight) {
                                  btnClass =
                                    'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200';
                                } else if (isChosen) {
                                  btnClass =
                                    'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-200';
                                }
                              }
                              return (
                                <button
                                  key={oIdx}
                                  type="button"
                                  onClick={() =>
                                    setQuestionAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))
                                  }
                                  className={`px-3 py-2 text-xs font-medium text-right rounded-lg border transition-colors ${btnClass}`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                          {answered ? (
                            <div
                              className={`text-xs font-semibold flex items-center gap-1.5 ${
                                chosen === q.correctIndex
                                  ? 'text-emerald-700 dark:text-emerald-400'
                                  : 'text-rose-700 dark:text-rose-400'
                              }`}
                            >
                              {chosen === q.correctIndex ? (
                                <>
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>إجابة صحيحة!</span>
                                </>
                              ) : (
                                <>
                                  <AlertCircle className="w-3.5 h-3.5" />
                                  <span>الإجابة الصحيحة: {q.options[q.correctIndex]}</span>
                                </>
                              )}
                            </div>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 pt-4 safe-modal-footer border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              stopSequentialReading();
              onClose();
            }}
            className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 rounded-lg whitespace-nowrap"
          >
            إغلاق
          </button>

          {!story ? (
            <button
              type="button"
              disabled={generating || loadingCandidates || selectedList.length === 0}
              onClick={() => void handleGenerateStory()}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap"
            >
              {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <BookOpen className="w-4 h-4" />}
              <span>
                {generating
                  ? 'جارٍ التأليف عبر الذكاء الاصطناعي...'
                  : format === 'dialogue'
                  ? `توليد محادثة (${selectedList.length} كلمات)`
                  : `توليد قصة (${selectedList.length} كلمات)`}
              </span>
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
