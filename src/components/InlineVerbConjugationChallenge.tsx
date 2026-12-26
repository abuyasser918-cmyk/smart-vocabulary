import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Loader2,
  RefreshCw,
  RotateCcw,
  SkipForward,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type {
  SentenceVerbQuizApiResponse,
  VerbQuizTenseKey,
} from '../services/apiClient';
import { checkVerbConjugationAnswer, type AnswerStylePreference } from '../services/quizEngine';
import { speakText } from '../services/speechService';
import type { AppSettings } from '../types/vocab';
import { PronounceButton } from './PronounceButton';

const GERMAN_QUICK_CHARS = ['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'];

const PRONOUN_ROWS: Array<{
  key: 'ich' | 'du' | 'er' | 'wir' | 'ihr' | 'sie_pl';
  label: string;
  speechPrefix: string;
}> = [
  { key: 'ich', label: 'ich', speechPrefix: 'ich' },
  { key: 'du', label: 'du', speechPrefix: 'du' },
  { key: 'er', label: 'er / sie / es', speechPrefix: 'er' },
  { key: 'wir', label: 'wir', speechPrefix: 'wir' },
  { key: 'ihr', label: 'ihr', speechPrefix: 'ihr' },
  { key: 'sie_pl', label: 'sie / Sie', speechPrefix: 'sie' },
];

const STAMM_ROWS: Array<{
  key: 'erPraesens' | 'erPraeteritum' | 'perfekt';
  label: string;
  sublabel: string;
  speechPrefix: string;
}> = [
  { key: 'erPraesens', label: 'Präsens', sublabel: 'er / sie / es', speechPrefix: 'er' },
  { key: 'erPraeteritum', label: 'Präteritum', sublabel: 'er / sie / es', speechPrefix: 'er' },
  { key: 'perfekt', label: 'Perfekt', sublabel: 'hat / ist + Partizip II', speechPrefix: 'er' },
];

const TENSES: VerbQuizTenseKey[] = ['Präsens', 'Präteritum', 'Perfekt'];

type DrillLayout = 'table6' | 'stamm3';

interface BankChip {
  chipId: string;
  value: string;
}

interface InlineVerbConjugationChallengeProps {
  wordLabel: string;
  sourceSentence?: string;
  quiz: SentenceVerbQuizApiResponse;
  settings: AppSettings;
  stylePref: AnswerStylePreference;
  loadingNext: boolean;
  error?: string | null;
  isLastQuestion: boolean;
  onAnswerEvaluated: (
    isCorrect: boolean,
    quiz: SentenceVerbQuizApiResponse,
    summaryLabel: string
  ) => void;
  onRequestAnother: () => void;
  onContinue: () => void;
}

function stableShuffle<T>(items: T[], seedStr: string): T[] {
  const arr = [...items];
  let seed = 0;
  for (let i = 0; i < seedStr.length; i += 1) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  for (let i = arr.length - 1; i > 0; i -= 1) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

export function InlineVerbConjugationChallenge({
  wordLabel,
  sourceSentence,
  quiz,
  settings,
  stylePref,
  loadingNext,
  error,
  isLastQuestion,
  onAnswerEvaluated,
  onRequestAnother,
  onContinue,
}: InlineVerbConjugationChallengeProps) {
  const [drillLayout, setDrillLayout] = useState<DrillLayout>('table6');
  const [activeTense, setActiveTense] = useState<VerbQuizTenseKey>(quiz.defaultTense || 'Präsens');
  const [answerMode, setAnswerMode] = useState<'pick' | 'type'>(
    stylePref === 'type' ? 'type' : 'pick'
  );

  // Answers state per active layout
  const [typedValues, setTypedValues] = useState<Record<string, string>>({});
  const [pickedChipByRow, setPickedChipByRow] = useState<Record<string, BankChip>>({});
  const [activeRowKey, setActiveRowKey] = useState<string>('ich');
  const [gradedResults, setGradedResults] = useState<Record<string, boolean> | null>(null);
  const [hasReportedThisDrill, setHasReportedThisDrill] = useState(false);

  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const drillRows = useMemo(() => {
    if (drillLayout === 'stamm3') {
      return STAMM_ROWS.map((r) => ({
        key: r.key,
        label: r.label,
        sublabel: r.sublabel,
        speechPrefix: r.speechPrefix,
        expected: quiz.stammformen[r.key],
      }));
    }
    const tenseForms = quiz.tenses[activeTense];
    return PRONOUN_ROWS.map((r) => ({
      key: r.key,
      label: r.label,
      sublabel: '',
      speechPrefix: r.speechPrefix,
      expected: tenseForms[r.key],
    }));
  }, [drillLayout, activeTense, quiz]);

  const drillKey = `${quiz.infinitive}|${drillLayout}|${activeTense}`;

  // Reset active tense when a brand-new verb arrives
  useEffect(() => {
    setActiveTense(quiz.defaultTense || 'Präsens');
    setDrillLayout('table6');
    setHasReportedThisDrill(false);
  }, [quiz.infinitive, quiz.defaultTense]);

  // Reset filled cells whenever verb, layout, or tense changes
  useEffect(() => {
    setTypedValues({});
    setPickedChipByRow({});
    setGradedResults(null);
    setActiveRowKey(drillLayout === 'stamm3' ? 'erPraesens' : 'ich');
    if (answerMode === 'type') {
      const firstKey = drillLayout === 'stamm3' ? 'erPraesens' : 'ich';
      setTimeout(() => inputRefs.current[firstKey]?.focus(), 50);
    }
  }, [drillKey, answerMode, drillLayout]);

  const bankChips = useMemo<BankChip[]>(() => {
    const base: BankChip[] = drillRows.map((row, idx) => ({
      chipId: `${row.key}_${idx}_${row.expected}`,
      value: row.expected,
    }));

    // Add 2 plausible distractor forms from the same verb when in Stammformen (3-row) mode
    if (drillLayout === 'stamm3') {
      const usedLower = new Set(base.map((b) => b.value.trim().toLowerCase()));
      const candidates = [
        quiz.tenses['Präsens'].ich,
        quiz.tenses['Präsens'].du,
        quiz.tenses['Präteritum'].wir,
        quiz.tenses['Perfekt'].ich,
        quiz.tenses['Präsens'].ihr,
      ];
      let added = 0;
      for (const c of candidates) {
        const clean = (c || '').trim();
        if (!clean || usedLower.has(clean.toLowerCase())) continue;
        usedLower.add(clean.toLowerCase());
        base.push({ chipId: `dist_${added}_${clean}`, value: clean });
        added += 1;
        if (added >= 2) break;
      }
    }

    return stableShuffle(base, drillKey);
  }, [drillRows, drillLayout, drillKey, quiz.tenses]);

  const usedChipIds = useMemo(
    () => new Set(Object.values(pickedChipByRow).map((c) => c.chipId)),
    [pickedChipByRow]
  );

  const filledCount = drillRows.reduce((acc, row) => {
    const val = answerMode === 'pick' ? pickedChipByRow[row.key]?.value : typedValues[row.key];
    return acc + (val && val.trim().length > 0 ? 1 : 0);
  }, 0);

  const correctCount = gradedResults
    ? drillRows.filter((row) => gradedResults[row.key]).length
    : 0;

  const handleAssignChip = (chip: BankChip) => {
    if (gradedResults || usedChipIds.has(chip.chipId)) return;

    // Pick currently selected empty row, or first empty row
    let targetKey = activeRowKey;
    if (!drillRows.some((r) => r.key === targetKey) || pickedChipByRow[targetKey]) {
      const firstEmpty = drillRows.find((r) => !pickedChipByRow[r.key]);
      if (!firstEmpty) return;
      targetKey = firstEmpty.key;
    }

    const nextMap = { ...pickedChipByRow, [targetKey]: chip };
    setPickedChipByRow(nextMap);

    // Immediately pronounce the selected verb form (verb only to avoid reading wrong pronoun pairs aloud)
    speakText({
      text: chip.value,
      lang: settings.speechLanguage || 'de-DE',
      voiceName: settings.voiceName,
      rate: settings.speechRate || 1.0,
    });

    // Auto-advance focus to next empty slot for super fast clicking
    const nextEmpty = drillRows.find((r) => !nextMap[r.key]);
    if (nextEmpty) {
      setActiveRowKey(nextEmpty.key);
    }
  };

  const handleClearRowChip = (rowKey: string) => {
    if (gradedResults) return;
    setPickedChipByRow((prev) => {
      const next = { ...prev };
      delete next[rowKey];
      return next;
    });
    setActiveRowKey(rowKey);
  };

  const handleResetCurrentGrid = () => {
    setTypedValues({});
    setPickedChipByRow({});
    setGradedResults(null);
    setActiveRowKey(drillRows[0]?.key || 'ich');
    if (answerMode === 'type' && drillRows[0]) {
      setTimeout(() => inputRefs.current[drillRows[0].key]?.focus(), 40);
    }
  };

  const handleGradeAll = () => {
    if (gradedResults) return;
    const outcomes: Record<string, boolean> = {};
    let right = 0;

    for (const row of drillRows) {
      const userVal =
        answerMode === 'pick'
          ? (pickedChipByRow[row.key]?.value || '').trim()
          : (typedValues[row.key] || '').trim();
      const ok =
        answerMode === 'pick'
          ? userVal.toLowerCase() === row.expected.trim().toLowerCase()
          : checkVerbConjugationAnswer(userVal, row.expected, row.speechPrefix);
      outcomes[row.key] = ok;
      if (ok) right += 1;
    }

    setGradedResults(outcomes);
    const allRight = right === drillRows.length;
    if (!hasReportedThisDrill) {
      setHasReportedThisDrill(true);
      const modeDesc =
        drillLayout === 'stamm3'
          ? `الصيغ الـ3 الأساسية (${right}/${drillRows.length})`
          : `${activeTense} (${right}/${drillRows.length})`;
      onAnswerEvaluated(allRight || right >= Math.ceil(drillRows.length * 0.75), quiz, modeDesc);
    }
  };

  const appendQuickChar = (ch: string) => {
    if (gradedResults || answerMode !== 'type') return;
    const key = drillRows.some((r) => r.key === activeRowKey) ? activeRowKey : drillRows[0].key;
    setTypedValues((prev) => ({
      ...prev,
      [key]: `${prev[key] || ''}${ch}`,
    }));
    inputRefs.current[key]?.focus();
  };

  return (
    <div className="space-y-3.5">
      {/* Compact Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-violet-50/85 dark:bg-violet-950/35 border border-violet-200 dark:border-violet-800/80">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <Sparkles className="w-4 h-4 text-violet-600 dark:text-violet-400 shrink-0" />
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 min-w-0">
            <span
              dir="ltr"
              className="text-base sm:text-lg font-bold font-latin text-slate-900 dark:text-slate-100"
            >
              {quiz.infinitive}
            </span>
            <PronounceButton text={quiz.infinitive} settings={settings} />
            {quiz.verbMeaningArabic ? (
              <span className="text-xs font-semibold text-sky-800 dark:text-sky-300">
                {quiz.verbMeaningArabic}
              </span>
            ) : null}
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              · {quiz.sourceNoteArabic}
              {quiz.verbType ? ` · ${quiz.verbType}` : ''}
            </span>
          </div>
        </div>

        <div className="inline-flex rounded-lg border border-violet-200 dark:border-violet-700 bg-white/85 dark:bg-slate-900/70 p-0.5 shrink-0">
          <button
            type="button"
            onClick={() => setDrillLayout('table6')}
            className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap ${
              drillLayout === 'table6'
                ? 'bg-violet-600 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
            }`}
          >
            الضمائر الـ6
          </button>
          <button
            type="button"
            onClick={() => setDrillLayout('stamm3')}
            className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap ${
              drillLayout === 'stamm3'
                ? 'bg-violet-600 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
            }`}
          >
            الصيغ الـ3 الأساسية
          </button>
        </div>
      </div>

      {/* Controls Bar: Tense tabs (instant!) + Input mode */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        {drillLayout === 'table6' ? (
          <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-950 p-0.5">
            {TENSES.map((tense) => (
              <button
                key={tense}
                type="button"
                onClick={() => setActiveTense(tense)}
                dir="ltr"
                className={`px-2.5 py-1 text-[11px] sm:text-xs font-latin font-semibold rounded-md transition-colors ${
                  activeTense === tense
                    ? 'bg-white dark:bg-slate-800 text-violet-700 dark:text-violet-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {tense}
              </button>
            ))}
          </div>
        ) : (
          <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
            اختبر الصيغ الثلاث المفتاحية للفعل (مضارع · ماضٍ بسيط · ماضٍ مركب)
          </span>
        )}

        <div className="flex items-center gap-1.5">
          <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-950 p-0.5">
            <button
              type="button"
              onClick={() => setAnswerMode('pick')}
              className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap ${
                answerMode === 'pick'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              اختيار سريع
            </button>
            <button
              type="button"
              onClick={() => setAnswerMode('type')}
              className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap ${
                answerMode === 'type'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              كتابة سريعة
            </button>
          </div>
        </div>
      </div>

      {/* Main Conjugation Grid (all 6 pronouns OR 3 Stammformen) */}
      <div
        className={`grid gap-2 ${
          drillLayout === 'stamm3' ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
        }`}
      >
        {drillRows.map((row, idx) => {
          const isActive = !gradedResults && activeRowKey === row.key;
          const isGraded = gradedResults !== null;
          const isOk = isGraded ? gradedResults[row.key] : false;
          const picked = pickedChipByRow[row.key];
          const typedVal = typedValues[row.key] || '';

          let rowBorder =
            'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950';
          if (isGraded) {
            rowBorder = isOk
              ? 'border-emerald-400 dark:border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/35'
              : 'border-rose-400 dark:border-rose-700 bg-rose-50/70 dark:bg-rose-950/35';
          } else if (isActive) {
            rowBorder =
              'border-violet-500 ring-1 ring-violet-500 bg-violet-50/40 dark:bg-violet-950/25';
          }

          return (
            <div
              key={row.key}
              onClick={() => {
                if (!isGraded) {
                  setActiveRowKey(row.key);
                  if (answerMode === 'type') inputRefs.current[row.key]?.focus();
                }
              }}
              className={`px-3 py-2 rounded-xl border transition-all flex items-center justify-between gap-2.5 ${rowBorder}`}
            >
              <div className="min-w-[88px] shrink-0" dir="ltr">
                <div className="text-xs sm:text-sm font-latin font-bold text-slate-800 dark:text-slate-200">
                  {row.label}
                </div>
                {row.sublabel ? (
                  <div className="text-[10px] font-latin text-slate-500 dark:text-slate-400">
                    {row.sublabel}
                  </div>
                ) : null}
              </div>

              <div className="flex-1 min-w-0 flex items-center justify-end gap-1.5" dir="ltr">
                {answerMode === 'pick' ? (
                  <button
                    type="button"
                    disabled={isGraded}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (picked) {
                        handleClearRowChip(row.key);
                      } else {
                        setActiveRowKey(row.key);
                      }
                    }}
                    className={`w-full min-h-[34px] px-2.5 py-1 text-sm font-latin font-semibold rounded-lg border text-center transition-colors ${
                      picked
                        ? isGraded
                          ? isOk
                            ? 'border-emerald-400 bg-white/80 dark:bg-slate-900/70 text-emerald-800 dark:text-emerald-200'
                            : 'border-rose-400 bg-white/80 dark:bg-slate-900/70 text-rose-800 dark:text-rose-200 line-through'
                          : 'border-violet-300 dark:border-violet-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 hover:border-rose-400'
                        : 'border-dashed border-slate-300 dark:border-slate-700 text-slate-400 text-xs font-sans font-normal'
                    }`}
                  >
                    {picked ? picked.value : isActive ? 'اختر من الأسفل' : '—'}
                  </button>
                ) : (
                  <input
                    ref={(el) => {
                      inputRefs.current[row.key] = el;
                    }}
                    type="text"
                    dir="ltr"
                    value={typedVal}
                    disabled={isGraded}
                    onFocus={() => setActiveRowKey(row.key)}
                    onChange={(e) =>
                      setTypedValues((prev) => ({ ...prev, [row.key]: e.target.value }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        const nextRow = drillRows[idx + 1];
                        if (nextRow) {
                          setActiveRowKey(nextRow.key);
                          inputRefs.current[nextRow.key]?.focus();
                        } else if (filledCount >= drillRows.length) {
                          handleGradeAll();
                        }
                      }
                    }}
                    placeholder="..."
                    className="w-full px-2.5 py-1.5 text-sm font-latin font-semibold bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500 disabled:opacity-80"
                  />
                )}

                {isGraded ? (
                  <PronounceButton
                    text={`${row.speechPrefix} ${row.expected}`}
                    settings={settings}
                  />
                ) : null}
              </div>

              {isGraded ? (
                isOk ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                ) : (
                  <div className="flex items-center gap-1 shrink-0" dir="ltr">
                    <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                    <span className="text-xs font-latin font-bold text-emerald-700 dark:text-emerald-300 bg-white/80 dark:bg-slate-900/70 px-1.5 py-0.5 rounded border border-emerald-300 dark:border-emerald-700">
                      {row.expected}
                    </span>
                  </div>
                )
              ) : null}
            </div>
          );
        })}
      </div>

      {/* Quick Pick Word Bank OR German Char Bar */}
      {!gradedResults && answerMode === 'pick' ? (
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
          <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between gap-2">
            <span>اضغط على التصريف المناسب لملء الخانة المحددة (انقر على خانة مملوءة لإرجاعها)</span>
            <span className="font-mono-num font-semibold text-slate-700 dark:text-slate-300 shrink-0">
              {filledCount} / {drillRows.length}
            </span>
          </div>
          <div className="flex flex-wrap gap-2 justify-center" dir="ltr">
            {bankChips.map((chip) => {
              const used = usedChipIds.has(chip.chipId);
              return (
                <button
                  key={chip.chipId}
                  type="button"
                  disabled={used}
                  onClick={() => handleAssignChip(chip)}
                  className={`px-3.5 py-1.5 text-sm font-latin font-semibold rounded-lg border transition-all ${
                    used
                      ? 'bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-300 dark:text-slate-600 cursor-default scale-95'
                      : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 hover:border-violet-500 hover:bg-violet-50 dark:hover:bg-violet-950/40 shadow-xs'
                  }`}
                >
                  {chip.value}
                </button>
              );
            })}
          </div>
        </div>
      ) : !gradedResults && answerMode === 'type' ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1" dir="ltr">
            {GERMAN_QUICK_CHARS.map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => appendQuickChar(ch)}
                className="px-2.5 py-1 text-xs font-latin font-semibold rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200"
              >
                {ch}
              </button>
            ))}
          </div>
          <span className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400">
            {filledCount} / {drillRows.length} · Enter للخانة التالية
          </span>
        </div>
      ) : null}

      {/* Result Banner + Tip */}
      {gradedResults ? (
        <div
          className={`p-3.5 rounded-xl border space-y-1.5 text-xs ${
            correctCount === drillRows.length
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
              : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold text-sm font-mono-num">
              النتيجة: {correctCount} / {drillRows.length}
              {correctCount === drillRows.length ? ' — إتقان ممتاز!' : ''}
            </span>
            <span className="font-latin text-[11px] opacity-85" dir="ltr">
              {quiz.auxiliary} · Partizip II: {quiz.partizipII || quiz.stammformen.perfekt}
            </span>
          </div>
          {quiz.tipArabic ? <p className="leading-relaxed">{quiz.tipArabic}</p> : null}
          {sourceSentence ? (
            <p className="text-[11px] opacity-80 pt-1 border-t border-black/10 dark:border-white/10">
              <span>كلمة الجلسة ({wordLabel}): </span>
              <span dir="ltr" className="font-latin">
                {sourceSentence}
              </span>
            </p>
          ) : null}
        </div>
      ) : null}

      {error ? (
        <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-800 dark:text-rose-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      ) : null}

      {/* Actions Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div className="flex flex-wrap items-center gap-1.5">
          {!gradedResults ? (
            <button
              type="button"
              disabled={filledCount === 0}
              onClick={handleGradeAll}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-violet-600 hover:bg-violet-700 disabled:opacity-50 rounded-lg"
            >
              <Check className="w-3.5 h-3.5" />
              <span>تحقق من الكل ({filledCount}/{drillRows.length})</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleResetCurrentGrid}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-violet-500 rounded-lg"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>إعادة الجدول</span>
            </button>
          )}

          <button
            type="button"
            disabled={loadingNext}
            onClick={onRequestAnother}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-violet-700 dark:text-violet-300 bg-violet-50 dark:bg-violet-950/40 border border-violet-200 dark:border-violet-800 hover:border-violet-500 rounded-lg disabled:opacity-50"
          >
            {loadingNext ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5" />
            )}
            <span>فعل آخر</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onContinue}
          className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-colors ${
            gradedResults
              ? 'text-white bg-sky-700 hover:bg-sky-800'
              : 'text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-sky-500'
          }`}
        >
          {gradedResults ? (
            <>
              <span>{isLastQuestion ? 'عرض النتيجة النهائية' : 'السؤال التالي'}</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </>
          ) : (
            <>
              <SkipForward className="w-3.5 h-3.5" />
              <span>تخطي للكلمة التالية</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
