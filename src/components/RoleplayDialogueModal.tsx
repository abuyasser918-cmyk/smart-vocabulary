import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Lightbulb,
  Loader2,
  MessagesSquare,
  RefreshCw,
  Send,
  Settings2,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  runRoleplayTurnApi,
  type RoleplayHistoryMessage,
  type RoleplaySummary,
  type RoleplayUserFeedback,
} from '../services/apiClient';
import type { AppSettings, ProficiencyLevel, WordWithDetails } from '../types/vocab';
import { ArticleBadge } from './ArticleBadge';
import { PronounceButton } from './PronounceButton';

interface RoleplayDialogueModalProps {
  open: boolean;
  scopeTitle: string;
  items: WordWithDetails[];
  settings: AppSettings;
  onClose: () => void;
}

interface CandidateWord {
  wordId: string;
  germanWord: string;
  arabicTranslation: string;
  article: string;
  partOfSpeech: string;
}

interface ChatEntry {
  id: string;
  role: 'assistant' | 'user';
  german: string;
  arabic?: string;
  matchedWords?: string[];
  feedback?: RoleplayUserFeedback;
}

const LEVELS: ProficiencyLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

const SCENARIO_PRESETS: Array<{ id: string; label: string; value: string }> = [
  { id: 'auto', label: 'تلقائي (مناسب للكلمات)', value: '' },
  { id: 'cafe', label: 'في المقهى', value: 'في المقهى (Im Café)' },
  { id: 'shopping', label: 'التسوق', value: 'التسوق في المتجر (Beim Einkaufen)' },
  { id: 'friend', label: 'مع صديق', value: 'دردشة مع صديق (Mit einem Freund)' },
  { id: 'work', label: 'في العمل', value: 'في العمل (Bei der Arbeit)' },
  { id: 'travel', label: 'في السفر', value: 'في السفر والقطار (Auf Reisen)' },
];

function buildCandidates(items: WordWithDetails[]): CandidateWord[] {
  const seen = new Set<string>();
  const out: CandidateWord[] = [];
  for (const item of items) {
    const gw = item.word.germanWord.trim();
    const key = gw.toLowerCase();
    if (!gw || seen.has(key)) continue;
    const translation =
      item.meanings.find((m) => m.arabicTranslation.trim().length > 0)?.arabicTranslation.trim() ||
      '';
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

function renderHighlightedGerman(
  text: string,
  matchedWords: string[],
  meaningLookup: Map<string, CandidateWord>,
  onWordClick: (info: CandidateWord) => void
) {
  if (!matchedWords.length) {
    return <span>{text}</span>;
  }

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
    patterns.push({
      regex: new RegExp(`(?<![A-Za-zÄÖÜäöüß])(${patternStr})(?![A-Za-zÄÖÜäöüß])`, 'gi'),
      key: lower,
    });
  }

  if (patterns.length === 0) return <span>{text}</span>;

  const combinedRegex = new RegExp(patterns.map((p) => p.regex.source).join('|'), 'gi');
  const parts: Array<{ value: string; matchKey?: string }> = [];
  let lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = combinedRegex.exec(text)) !== null) {
    if (m.index > lastIndex) {
      parts.push({ value: text.slice(lastIndex, m.index) });
    }
    const matchedText = m[0];
    let foundKey: string | undefined;
    for (const p of patterns) {
      p.regex.lastIndex = 0;
      if (p.regex.test(matchedText)) {
        foundKey = p.key;
        break;
      }
    }
    if (!foundKey) {
      const lowerText = matchedText.toLowerCase();
      foundKey = matchedWords.find((w) => lowerText.includes(w.toLowerCase()))?.toLowerCase();
    }
    parts.push({ value: matchedText, matchKey: foundKey });
    lastIndex = combinedRegex.lastIndex;
  }
  if (lastIndex < text.length) {
    parts.push({ value: text.slice(lastIndex) });
  }

  return (
    <>
      {parts.map((part, idx) => {
        if (!part.matchKey) return <span key={idx}>{part.value}</span>;
        const info = meaningLookup.get(part.matchKey);
        if (!info) {
          return (
            <mark
              key={idx}
              className="bg-indigo-100 dark:bg-indigo-900/60 text-indigo-900 dark:text-indigo-100 px-1 rounded font-semibold"
            >
              {part.value}
            </mark>
          );
        }
        return (
          <button
            key={idx}
            type="button"
            onClick={() => onWordClick(info)}
            title={`${info.article ? `${info.article} ` : ''}${info.germanWord}: ${info.arabicTranslation}`}
            className="bg-indigo-100/90 dark:bg-indigo-900/60 hover:bg-indigo-200 dark:hover:bg-indigo-800/70 text-indigo-900 dark:text-indigo-100 px-1 rounded font-semibold underline decoration-indigo-500/60 underline-offset-4 transition-colors cursor-pointer"
          >
            {part.value}
          </button>
        );
      })}
    </>
  );
}

export function RoleplayDialogueModal({
  open,
  scopeTitle,
  items,
  settings,
  onClose,
}: RoleplayDialogueModalProps) {
  const candidates = useMemo(() => buildCandidates(items), [items]);

  // Setup state
  const [stage, setStage] = useState<'setup' | 'chat'>('setup');
  const [level, setLevel] = useState<ProficiencyLevel>(settings.proficiencyLevel);
  const [presetId, setPresetId] = useState<string>('auto');
  const [customScenario, setCustomScenario] = useState('');
  const [maxTurns, setMaxTurns] = useState<number>(4);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Active conversation state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [titleGerman, setTitleGerman] = useState('');
  const [titleArabic, setTitleArabic] = useState('');
  const [settingArabic, setSettingArabic] = useState('');
  const [partnerName, setPartnerName] = useState('Lukas');
  const [messages, setMessages] = useState<ChatEntry[]>([]);
  const [currentTurn, setCurrentTurn] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [summary, setSummary] = useState<RoleplaySummary | null>(null);

  // Interactive helper state
  const [hintArabic, setHintArabic] = useState('');
  const [suggestedReplyGerman, setSuggestedReplyGerman] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [showTranslations, setShowTranslations] = useState(true);
  const [revealedIds, setRevealedIds] = useState<Set<string>>(new Set());
  const [slowSpeech, setSlowSpeech] = useState(false);
  const [activeTip, setActiveTip] = useState<CandidateWord | null>(null);
  const [userInput, setUserInput] = useState('');
  const [usedWordKeys, setUsedWordKeys] = useState<Set<string>>(new Set());
  const [userUsedWordKeys, setUserUsedWordKeys] = useState<Set<string>>(new Set());

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (!open) {
      wasOpenRef.current = false;
      return;
    }
    if (wasOpenRef.current) return;
    wasOpenRef.current = true;
    setStage('setup');
    setLevel(settings.proficiencyLevel);
    setPresetId('auto');
    setCustomScenario('');
    setMaxTurns(4);
    setError(null);
    setMessages([]);
    setCurrentTurn(0);
    setIsComplete(false);
    setSummary(null);
    setHintArabic('');
    setSuggestedReplyGerman('');
    setShowHint(false);
    setActiveTip(null);
    setUserInput('');
    setRevealedIds(new Set());
    setUsedWordKeys(new Set());
    setUserUsedWordKeys(new Set());
    setSelectedIds(new Set(candidates.slice(0, 6).map((c) => c.wordId)));
  }, [open, candidates, settings.proficiencyLevel]);

  useEffect(() => {
    if (stage === 'chat') {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages, loading, isComplete, stage]);

  const meaningLookup = useMemo(() => {
    const map = new Map<string, CandidateWord>();
    for (const c of candidates) {
      map.set(c.germanWord.toLowerCase(), c);
    }
    return map;
  }, [candidates]);

  const selectedWords = useMemo(
    () => candidates.filter((c) => selectedIds.has(c.wordId)).slice(0, 12),
    [candidates, selectedIds]
  );

  const accuracyStats = useMemo(() => {
    const evaluated = messages.filter((m) => m.role === 'user' && m.feedback);
    const correctCount = evaluated.filter((m) => m.feedback?.isCorrect).length;
    return { total: evaluated.length, correct: correctCount };
  }, [messages]);

  if (!open) return null;

  const speechSettings: AppSettings = slowSpeech
    ? {
        ...settings,
        speechRate: Math.max(0.45, Number(((settings.speechRate || 1.0) * 0.65).toFixed(2))),
      }
    : settings;

  const resolveScenarioText = () => {
    const custom = customScenario.trim();
    if (custom) return custom;
    const preset = SCENARIO_PRESETS.find((p) => p.id === presetId);
    return preset?.value || '';
  };

  const toggleWord = (wordId: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(wordId)) {
        next.delete(wordId);
      } else {
        if (next.size >= 12) return prev;
        next.add(wordId);
      }
      return next;
    });
  };

  const startDialogue = async () => {
    if (selectedWords.length === 0) {
      setError('اختر كلمة واحدة على الأقل من كلمات اليوم لبدء الحوار.');
      return;
    }

    setLoading(true);
    setError(null);
    setActiveTip(null);
    setShowHint(false);
    setRevealedIds(new Set());
    setUsedWordKeys(new Set());
    setUserUsedWordKeys(new Set());
    setSummary(null);
    setIsComplete(false);
    setCurrentTurn(0);
    setMessages([]);
    setUserInput('');

    try {
      const scenarioText = resolveScenarioText();
      const res = await runRoleplayTurnApi({
        action: 'start',
        words: selectedWords.map((w) => ({
          germanWord: w.germanWord,
          arabicTranslation: w.arabicTranslation,
          article: w.article,
          partOfSpeech: w.partOfSpeech,
        })),
        proficiencyLevel: level,
        scenario: scenarioText || undefined,
        maxTurns,
        currentTurn: 0,
        model: settings.aiModel,
      });

      setTitleGerman(res.titleGerman);
      setTitleArabic(res.titleArabic);
      setSettingArabic(res.settingArabic);
      setPartnerName(res.partnerName);
      setHintArabic(res.hintArabic);
      setSuggestedReplyGerman(res.suggestedReplyGerman);
      setMessages([
        {
          id: `a_${Date.now()}`,
          role: 'assistant',
          german: res.assistantMessage.german,
          arabic: res.assistantMessage.arabic,
          matchedWords: res.assistantMessage.matchedWords,
        },
      ]);
      const nextUsed = new Set<string>();
      for (const mw of res.assistantMessage.matchedWords) {
        nextUsed.add(mw.toLowerCase());
      }
      setUsedWordKeys(nextUsed);
      setStage('chat');
      setTimeout(() => inputRef.current?.focus(), 80);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'تعذر بدء الحوار التفاعلي. يرجى إعادة المحاولة.'
      );
    } finally {
      setLoading(false);
    }
  };

  const sendReply = async () => {
    const text = userInput.trim();
    if (!text || loading || isComplete) return;

    const nextTurn = currentTurn + 1;
    const tempUserMsgId = `u_${Date.now()}`;
    const historyForApi: RoleplayHistoryMessage[] = messages.map((m) => ({
      role: m.role,
      german: m.german,
    }));

    setUserInput('');
    setError(null);
    setShowHint(false);
    setActiveTip(null);
    setMessages((prev) => [
      ...prev,
      {
        id: tempUserMsgId,
        role: 'user',
        german: text,
      },
    ]);
    setLoading(true);

    try {
      const scenarioText = resolveScenarioText() || titleArabic;
      const res = await runRoleplayTurnApi({
        action: 'reply',
        words: selectedWords.map((w) => ({
          germanWord: w.germanWord,
          arabicTranslation: w.arabicTranslation,
          article: w.article,
          partOfSpeech: w.partOfSpeech,
        })),
        proficiencyLevel: level,
        scenario: scenarioText || undefined,
        partnerName,
        maxTurns,
        currentTurn: nextTurn,
        history: historyForApi,
        userMessage: text,
        model: settings.aiModel,
      });

      setMessages((prev) => {
        const updated = prev.map((m) =>
          m.id === tempUserMsgId
            ? {
                ...m,
                matchedWords: res.userFeedback?.usedWords || [],
                feedback: res.userFeedback,
              }
            : m
        );
        return [
          ...updated,
          {
            id: `a_${Date.now()}`,
            role: 'assistant',
            german: res.assistantMessage.german,
            arabic: res.assistantMessage.arabic,
            matchedWords: res.assistantMessage.matchedWords,
          },
        ];
      });

      setUsedWordKeys((prev) => {
        const next = new Set(prev);
        for (const mw of res.assistantMessage.matchedWords) next.add(mw.toLowerCase());
        for (const uw of res.userFeedback?.usedWords || []) next.add(uw.toLowerCase());
        return next;
      });
      if (res.userFeedback?.usedWords?.length) {
        setUserUsedWordKeys((prev) => {
          const next = new Set(prev);
          for (const uw of res.userFeedback!.usedWords) next.add(uw.toLowerCase());
          return next;
        });
      }

      setCurrentTurn(nextTurn);
      setHintArabic(res.hintArabic);
      setSuggestedReplyGerman(res.suggestedReplyGerman);
      if (res.isComplete) {
        setIsComplete(true);
        setSummary(res.summary ?? null);
      } else {
        setTimeout(() => inputRef.current?.focus(), 80);
      }
    } catch (err) {
      // Restore message to input so the learner never loses what they wrote
      setMessages((prev) => prev.filter((m) => m.id !== tempUserMsgId));
      setUserInput(text);
      setError(err instanceof Error ? err.message : 'تعذر إرسال ردك. يرجى إعادة المحاولة.');
    } finally {
      setLoading(false);
    }
  };

  const handleChipClick = (word: CandidateWord) => {
    if (isComplete || loading) return;
    setUserInput((prev) => {
      const trimmed = prev.trim();
      if (!trimmed) return word.germanWord;
      return `${trimmed} ${word.germanWord}`;
    });
    inputRef.current?.focus();
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/65 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="roleplay-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-3xl max-h-[94dvh] sm:max-h-[90vh] flex flex-col bg-white dark:bg-slate-900 border-t sm:border border-[#E2E8F0] dark:border-slate-800 rounded-t-2xl sm:rounded-2xl shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 py-3 border-b border-[#E2E8F0] dark:border-slate-800 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 shrink-0">
              <MessagesSquare className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3
                id="roleplay-modal-title"
                className="text-sm sm:text-base font-bold text-[#111827] dark:text-slate-100 truncate"
              >
                {stage === 'chat' && titleArabic ? titleArabic : `حوار تفاعلي — ${scopeTitle}`}
              </h3>
              <p className="text-[11px] text-[#64748B] dark:text-slate-400 truncate">
                {stage === 'chat'
                  ? `${titleGerman} · المستوى ${level} · الدور ${Math.min(currentTurn, maxTurns)} / ${maxTurns}`
                  : 'تدرّب على استخدام كلمات اليوم في محادثة ألمانية قصيرة مع تصحيح فوري'}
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
        {stage === 'setup' ? (
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
            {error ? (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-800 dark:text-rose-300 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            ) : null}

            {/* Level & Turn count */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  المستوى اللغوي (CEFR)
                </label>
                <div className="grid grid-cols-6 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  {LEVELS.map((lv) => (
                    <button
                      key={lv}
                      type="button"
                      onClick={() => setLevel(lv)}
                      className={`py-1.5 text-xs font-bold rounded-lg transition-colors ${
                        level === lv
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                      }`}
                    >
                      {lv}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  طول المحادثة
                </label>
                <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setMaxTurns(4)}
                    className={`py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                      maxTurns === 4
                        ? 'bg-white dark:bg-slate-800 text-indigo-700 dark:text-indigo-300 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    قصير (4 ردود)
                  </button>
                  <button
                    type="button"
                    onClick={() => setMaxTurns(6)}
                    className={`py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                      maxTurns === 6
                        ? 'bg-white dark:bg-slate-800 text-indigo-700 dark:text-indigo-300 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    متوسط (6 ردود)
                  </button>
                </div>
              </div>
            </div>

            {/* Scenario selection */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                موقف المحادثة
              </label>
              <div className="flex flex-wrap gap-1.5">
                {SCENARIO_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setPresetId(preset.id);
                      if (preset.id !== 'auto') setCustomScenario('');
                    }}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                      presetId === preset.id && !customScenario.trim()
                        ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:border-indigo-400'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={customScenario}
                onChange={(e) => setCustomScenario(e.target.value)}
                maxLength={120}
                placeholder="أو اكتب سيناريو خاصاً بك... (مثال: حجز غرفة في فندق)"
                className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Target Words from Today */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  كلمات اليوم المستهدفة ({selectedIds.size} محددة · الحد الأقصى 12)
                </span>
                {candidates.length > 0 ? (
                  <div className="flex items-center gap-3 text-xs">
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedIds(new Set(candidates.slice(0, 6).map((c) => c.wordId)))
                      }
                      className="text-indigo-700 dark:text-indigo-400 hover:underline font-medium"
                    >
                      أول 6 كلمات
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedIds(new Set())}
                      className="text-slate-500 dark:text-slate-400 hover:underline"
                    >
                      إلغاء الكل
                    </button>
                  </div>
                ) : null}
              </div>

              {candidates.length === 0 ? (
                <div className="p-5 text-center text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl">
                  لا توجد كلمات متاحة في قائمة اليوم حالياً.
                </div>
              ) : (
                <div className="max-h-48 overflow-y-auto border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800">
                  {candidates.map((c) => {
                    const checked = selectedIds.has(c.wordId);
                    return (
                      <label
                        key={c.wordId}
                        className={`px-3 py-2 flex items-center justify-between gap-3 cursor-pointer text-xs transition-colors ${
                          checked
                            ? 'bg-indigo-50/60 dark:bg-indigo-950/25'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-950/60'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleWord(c.wordId)}
                            className="h-4 w-4 rounded border-slate-300 text-indigo-600 shrink-0"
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
          /* Stage 2: Interactive Dialogue */
          <div className="flex-1 min-h-0 flex flex-col">
            {/* Compact controls bar + target words strip */}
            <div className="px-3.5 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/70 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                {settingArabic ? (
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed flex-1 min-w-[180px]">
                    {settingArabic}
                  </p>
                ) : (
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    الشريك: <strong className="font-latin">{partnerName}</strong>
                  </span>
                )}

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setSlowSpeech((v) => !v)}
                    className={`px-2 py-1 text-[11px] font-semibold rounded-md border transition-colors whitespace-nowrap ${
                      slowSpeech
                        ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    بطيء
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowTranslations((v) => !v)}
                    className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-indigo-400 whitespace-nowrap"
                  >
                    {showTranslations ? (
                      <EyeOff className="w-3 h-3" />
                    ) : (
                      <Eye className="w-3 h-3" />
                    )}
                    <span>{showTranslations ? 'إخفاء الترجمة' : 'الترجمة'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStage('setup')}
                    disabled={loading}
                    title="تغيير الإعدادات"
                    className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-indigo-400 disabled:opacity-50 whitespace-nowrap"
                  >
                    <Settings2 className="w-3 h-3" />
                    <span className="hidden sm:inline">إعدادات</span>
                  </button>
                </div>
              </div>

              {/* Target words progress chips */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 ml-0.5">
                  اضغط لإدراج كلمة:
                </span>
                {selectedWords.map((w) => {
                  const key = w.germanWord.toLowerCase();
                  const usedByUser = userUsedWordKeys.has(key);
                  const usedAny = usedWordKeys.has(key);
                  return (
                    <button
                      key={w.wordId}
                      type="button"
                      onClick={() => handleChipClick(w)}
                      title={`${w.arabicTranslation} — اضغط لإدراجها في ردك`}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-latin font-semibold rounded-md border transition-colors ${
                        usedByUser
                          ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-400 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200'
                          : usedAny
                          ? 'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-300 dark:border-indigo-700 text-indigo-800 dark:text-indigo-200'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-indigo-400'
                      }`}
                    >
                      {usedAny ? (
                        <CheckCircle2
                          className={`w-3 h-3 shrink-0 ${
                            usedByUser
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-indigo-600 dark:text-indigo-400'
                          }`}
                        />
                      ) : null}
                      <span dir="ltr">{w.germanWord}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Word quick tooltip banner */}
            {activeTip ? (
              <div className="px-3.5 py-1.5 bg-indigo-50 dark:bg-indigo-950/50 border-b border-indigo-200 dark:border-indigo-800 text-xs flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0" dir="ltr">
                  {activeTip.article ? (
                    <ArticleBadge article={activeTip.article} size="xs" showGenderLabel />
                  ) : null}
                  <strong className="font-latin text-slate-900 dark:text-slate-100">
                    {activeTip.germanWord}
                  </strong>
                  <span dir="rtl" className="text-slate-700 dark:text-slate-300 truncate">
                    — {activeTip.arabicTranslation}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTip(null)}
                  className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 text-[11px] shrink-0"
                >
                  إغلاق
                </button>
              </div>
            ) : null}

            {/* Messages Thread */}
            <div className="flex-1 overflow-y-auto p-3.5 sm:p-4 space-y-3 bg-white dark:bg-slate-900">
              {messages.map((msg) => {
                if (msg.role === 'assistant') {
                  const isTransVisible = showTranslations || revealedIds.has(msg.id);
                  return (
                    <div key={msg.id} className="flex flex-col items-start gap-1 max-w-[92%] sm:max-w-[82%]">
                      <span className="text-[11px] font-bold font-latin text-indigo-700 dark:text-indigo-300 px-1" dir="ltr">
                        {partnerName}
                      </span>
                      <div className="rounded-2xl rounded-tr-sm bg-slate-100 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 space-y-1.5">
                        <div className="flex items-start gap-2">
                          <div
                            dir="ltr"
                            className="text-sm sm:text-[15px] font-latin text-slate-900 dark:text-slate-100 leading-relaxed flex-1"
                          >
                            {renderHighlightedGerman(
                              msg.german,
                              msg.matchedWords || [],
                              meaningLookup,
                              (info) => setActiveTip(info)
                            )}
                          </div>
                          <div className="shrink-0 mt-0.5">
                            <PronounceButton text={msg.german} settings={speechSettings} />
                          </div>
                        </div>
                        {msg.arabic && isTransVisible ? (
                          <div className="text-xs text-slate-600 dark:text-slate-300 pt-1 border-t border-slate-200/80 dark:border-slate-700/80 leading-relaxed">
                            {msg.arabic}
                          </div>
                        ) : msg.arabic ? (
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedIds((prev) => {
                                const next = new Set(prev);
                                next.add(msg.id);
                                return next;
                              })
                            }
                            className="text-[11px] text-indigo-700 dark:text-indigo-400 hover:underline"
                          >
                            إظهار الترجمة
                          </button>
                        ) : null}
                      </div>
                    </div>
                  );
                }

                const fb = msg.feedback;
                return (
                  <div key={msg.id} className="flex flex-col items-end gap-1.5 mr-auto max-w-[92%] sm:max-w-[82%]">
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 px-1">
                      أنت
                    </span>
                    <div className="rounded-2xl rounded-tl-sm bg-indigo-600 text-white px-3.5 py-2.5 text-sm sm:text-[15px] font-latin leading-relaxed" dir="ltr">
                      {msg.german}
                    </div>

                    {fb ? (
                      <div
                        className={`w-full rounded-xl border px-3 py-2 text-xs space-y-1 ${
                          fb.isCorrect
                            ? 'bg-emerald-50/80 dark:bg-emerald-950/35 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                            : 'bg-amber-50/80 dark:bg-amber-950/35 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 font-semibold">
                          {fb.isCorrect ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                              <span>رد صحيح ومناسب!</span>
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                              <span>اقتراح تصحيح:</span>
                            </>
                          )}
                        </div>
                        {fb.correctedSentence && (!fb.isCorrect || fb.correctedSentence !== msg.german) ? (
                          <div className="flex items-center justify-between gap-2 bg-white/70 dark:bg-slate-900/50 rounded-lg px-2.5 py-1.5">
                            <span dir="ltr" className="font-latin font-semibold text-slate-900 dark:text-slate-100">
                              {fb.correctedSentence}
                            </span>
                            <PronounceButton text={fb.correctedSentence} settings={speechSettings} />
                          </div>
                        ) : null}
                        <p className="leading-relaxed opacity-95">{fb.explanationArabic}</p>
                        {fb.usedWords.length > 0 ? (
                          <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                            استخدمت من كلمات اليوم: {fb.usedWords.join(' · ')}
                          </div>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                );
              })}

              {loading ? (
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 py-1 px-1">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-600" />
                  <span>{partnerName} يكتب رده ويراجع جملتك...</span>
                </div>
              ) : null}

              {error ? (
                <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-800 dark:text-rose-300 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              ) : null}

              {/* Completion Summary Card */}
              {isComplete ? (
                <div className="mt-2 p-4 rounded-2xl bg-gradient-to-br from-emerald-50 to-indigo-50/60 dark:from-emerald-950/40 dark:to-indigo-950/40 border border-emerald-200 dark:border-emerald-800 space-y-3">
                  <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-200">
                    <Trophy className="w-5 h-5 shrink-0" />
                    <h4 className="text-sm font-bold">اكتمل الحوار التفاعلي بنجاح!</h4>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="p-2 rounded-xl bg-white/80 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-700/70">
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">ردودك</div>
                      <div className="text-sm font-bold font-mono-num text-slate-900 dark:text-slate-100">
                        {currentTurn}
                      </div>
                    </div>
                    <div className="p-2 rounded-xl bg-white/80 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-700/70">
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">جمل صحيحة</div>
                      <div className="text-sm font-bold font-mono-num text-emerald-700 dark:text-emerald-400">
                        {accuracyStats.correct} / {accuracyStats.total}
                      </div>
                    </div>
                    <div className="p-2 rounded-xl bg-white/80 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-700/70">
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">كلمات مستخدمة</div>
                      <div className="text-sm font-bold font-mono-num text-indigo-700 dark:text-indigo-400">
                        {usedWordKeys.size} / {selectedWords.length}
                      </div>
                    </div>
                  </div>

                  {summary?.feedbackArabic ? (
                    <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                      {summary.feedbackArabic}
                    </p>
                  ) : null}
                  {summary?.keyTipArabic ? (
                    <p className="text-xs text-indigo-800 dark:text-indigo-200 bg-white/70 dark:bg-slate-900/50 rounded-lg px-3 py-2 border border-indigo-200/70 dark:border-indigo-800/70">
                      <strong>نصيحة الحوار:</strong> {summary.keyTipArabic}
                    </p>
                  ) : null}

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => void startDialogue()}
                      disabled={loading}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>حوار جديد بنفس الكلمات</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setStage('setup')}
                      className="px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg"
                    >
                      تغيير الكلمات أو الموقف
                    </button>
                  </div>
                </div>
              ) : null}

              <div ref={chatEndRef} />
            </div>

            {/* Hint + Composer */}
            {!isComplete ? (
              <div className="px-3.5 py-2.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 space-y-2">
                {showHint && (hintArabic || suggestedReplyGerman) ? (
                  <div className="p-2.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs space-y-1.5">
                    {hintArabic ? (
                      <div className="text-amber-900 dark:text-amber-200 leading-relaxed">
                        <strong>تلميح:</strong> {hintArabic}
                      </div>
                    ) : null}
                    {suggestedReplyGerman ? (
                      <div className="flex flex-wrap items-center justify-between gap-2 bg-white/80 dark:bg-slate-900/60 rounded-lg px-2.5 py-1.5">
                        <span dir="ltr" className="font-latin text-slate-900 dark:text-slate-100">
                          {suggestedReplyGerman}
                        </span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <PronounceButton text={suggestedReplyGerman} settings={speechSettings} />
                          <button
                            type="button"
                            onClick={() => {
                              setUserInput(suggestedReplyGerman);
                              inputRef.current?.focus();
                            }}
                            className="px-2 py-1 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 rounded-md hover:bg-indigo-100"
                          >
                            استخدام
                          </button>
                        </div>
                      </div>
                    ) : null}
                  </div>
                ) : null}

                <div className="flex items-center gap-2">
                  {(hintArabic || suggestedReplyGerman) ? (
                    <button
                      type="button"
                      onClick={() => setShowHint((v) => !v)}
                      title="اقتراح رد أو تلميح"
                      className={`p-2 rounded-xl border transition-colors shrink-0 ${
                        showHint
                          ? 'bg-amber-100 dark:bg-amber-950/60 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-300'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-amber-400'
                      }`}
                    >
                      <Lightbulb className="w-4 h-4" />
                    </button>
                  ) : null}

                  <input
                    ref={inputRef}
                    type="text"
                    dir="ltr"
                    value={userInput}
                    disabled={loading}
                    onChange={(e) => setUserInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        void sendReply();
                      }
                    }}
                    maxLength={400}
                    placeholder="اكتب ردك بالألمانية هنا..."
                    className="flex-1 min-w-0 px-3 py-2 text-sm font-latin bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-right placeholder:font-sans focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-60"
                  />

                  <button
                    type="button"
                    disabled={loading || !userInput.trim()}
                    onClick={() => void sendReply()}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 rounded-xl transition-colors shrink-0"
                  >
                    {loading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                    <span className="hidden sm:inline">إرسال</span>
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        )}

        {/* Footer (Setup & Complete actions) */}
        {stage === 'setup' ? (
          <div className="px-4 pt-3 safe-modal-footer border-t border-[#E2E8F0] dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 rounded-lg"
            >
              إلغاء
            </button>
            <button
              type="button"
              disabled={loading || selectedWords.length === 0}
              onClick={() => void startDialogue()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 rounded-lg transition-colors"
            >
              {loading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <MessagesSquare className="w-3.5 h-3.5" />
              )}
              <span>
                {loading
                  ? 'جارٍ بدء المحادثة...'
                  : `ابدأ الحوار (${selectedWords.length} كلمات)`}
              </span>
            </button>
          </div>
        ) : isComplete ? (
          <div className="px-4 pt-2.5 safe-modal-footer border-t border-[#E2E8F0] dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 flex items-center justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 rounded-lg"
            >
              العودة لقائمة اليوم
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
