import {
  CheckCircle2,
  Loader2,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { generateGrammarQuizApi } from '../services/apiClient';
import { saveGrammarProgress, type UserVocabSnippet } from '../services/grammarRepository';
import type {
  GeneratedGrammarQuizQuestion,
  GeneratedGrammarQuizResult,
  GrammarLesson,
  GrammarProgress,
} from '../types/grammar';
import type { AppSettings } from '../types/vocab';
import { PronounceButton } from './PronounceButton';

interface GeneratedGrammarQuizPanelProps {
  lesson: GrammarLesson;
  matchedUserWords: UserVocabSnippet[];
  settings: AppSettings;
  userId: string;
  existingProgress: GrammarProgress | null;
  onProgressSaved: (saved: GrammarProgress) => void;
  onSpeechWarning?: (msg: string) => void;
}

const QUESTION_COUNTS = [15, 18, 20] as const;

const TYPE_LABEL_AR: Record<GeneratedGrammarQuizQuestion['type'], string> = {
  choice: 'اختيار من متعدد',
  fill_blank: 'إكمال الفراغ كتابةً',
  reorder: 'ترتيب الجملة',
  true_false: 'صواب أم خطأ نحوي',
};

function shuffleTokens(tokens: string[]): Array<{ id: number; text: string }> {
  const arr = tokens.map((text, idx) => ({ id: idx, text }));
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function normalizeAnswerText(raw: string): string {
  return raw
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/[.!?؟]+$/g, '')
    .toLowerCase();
}

export function GeneratedGrammarQuizPanel({
  lesson,
  matchedUserWords,
  settings,
  userId,
  existingProgress,
  onProgressSaved,
  onSpeechWarning,
}: GeneratedGrammarQuizPanelProps) {
  const [questionCount, setQuestionCount] = useState<number>(15);
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);
  const [quiz, setQuiz] = useState<GeneratedGrammarQuizResult | null>(null);

  // Per-type interactive state
  const [choiceAnswers, setChoiceAnswers] = useState<Record<string, number>>({});
  const [fillInputs, setFillInputs] = useState<Record<string, string>>({});
  const [fillChecked, setFillChecked] = useState<Record<string, boolean>>({});
  const [tfAnswers, setTfAnswers] = useState<Record<string, boolean>>({});
  const [reorderBank, setReorderBank] = useState<Record<string, Array<{ id: number; text: string }>>>({});
  const [reorderSelected, setReorderSelected] = useState<Record<string, Array<{ id: number; text: string }>>>({});
  const [reorderChecked, setReorderChecked] = useState<Record<string, boolean>>({});

  const [savingScore, setSavingScore] = useState(false);
  const [saveBanner, setSaveBanner] = useState<string | null>(null);

  const initQuestionStates = (questions: GeneratedGrammarQuizQuestion[]) => {
    setChoiceAnswers({});
    setFillInputs({});
    setFillChecked({});
    setTfAnswers({});
    const bank: Record<string, Array<{ id: number; text: string }>> = {};
    const selected: Record<string, Array<{ id: number; text: string }>> = {};
    for (const q of questions) {
      if (q.type === 'reorder') {
        bank[q.id] = shuffleTokens(q.tokens);
        selected[q.id] = [];
      }
    }
    setReorderBank(bank);
    setReorderSelected(selected);
    setReorderChecked({});
    setSaveBanner(null);
  };

  // Reset quiz whenever the user navigates to a different grammar lesson
  useEffect(() => {
    setQuiz(null);
    setGenError(null);
    setSaveBanner(null);
    initQuestionStates([]);
  }, [lesson.id]);

  const handleGenerateQuiz = async () => {
    setGenerating(true);
    setGenError(null);
    setSaveBanner(null);
    try {
      const userWordTokens = matchedUserWords
        .slice(0, 12)
        .map((s) => (s.word.article ? `${s.word.article} ${s.word.germanWord}` : s.word.germanWord));

      const res = await generateGrammarQuizApi({
        lessonTitleArabic: lesson.titleArabic,
        lessonTitleGerman: lesson.titleGerman,
        level: lesson.level,
        keyFormula: lesson.keyFormula,
        summaryArabic: lesson.summaryArabic,
        explanationPoints: lesson.explanationPoints.slice(0, 4),
        examples: lesson.examples.slice(0, 4).map((e) => ({ german: e.german, arabic: e.arabic })),
        userWords: userWordTokens,
        questionCount,
        model: settings.aiModel,
      });

      setQuiz(res);
      initQuestionStates(res.questions);
    } catch (err) {
      setGenError(err instanceof Error ? err.message : 'تعذر توليد الاختبار. يرجى المحاولة مجدداً.');
    } finally {
      setGenerating(false);
    }
  };

  const evaluateQuestion = (q: GeneratedGrammarQuizQuestion): boolean | null => {
    if (q.type === 'choice') {
      const chosen = choiceAnswers[q.id];
      if (typeof chosen !== 'number') return null;
      return chosen === q.correctIndex;
    }
    if (q.type === 'fill_blank') {
      if (!fillChecked[q.id]) return null;
      const val = normalizeAnswerText(fillInputs[q.id] || '');
      return q.acceptedAnswers.some((ans) => normalizeAnswerText(ans) === val);
    }
    if (q.type === 'true_false') {
      const chosen = tfAnswers[q.id];
      if (typeof chosen !== 'boolean') return null;
      return chosen === q.isGrammaticallyCorrect;
    }
    if (!reorderChecked[q.id]) return null;
    const built = (reorderSelected[q.id] || []).map((t) => t.text.trim()).join(' ');
    return normalizeAnswerText(built) === normalizeAnswerText(q.correctSentence);
  };

  const stats = useMemo(() => {
    if (!quiz) return { total: 0, answered: 0, correct: 0, byType: { choice: 0, fill_blank: 0, reorder: 0, true_false: 0 } };
    let answered = 0;
    let correct = 0;
    const byType = { choice: 0, fill_blank: 0, reorder: 0, true_false: 0 };
    for (const q of quiz.questions) {
      byType[q.type] += 1;
      const res = evaluateQuestion(q);
      if (res !== null) {
        answered += 1;
        if (res) correct += 1;
      }
    }
    return { total: quiz.questions.length, answered, correct, byType };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quiz, choiceAnswers, fillChecked, fillInputs, tfAnswers, reorderChecked, reorderSelected]);

  const handleSaveQuizResult = async () => {
    if (!quiz || quiz.questions.length === 0) return;

    // Auto-check any typed fill_blank inputs before grading
    const nextFillChecked = { ...fillChecked };
    let updatedFill = false;
    for (const q of quiz.questions) {
      if (q.type === 'fill_blank' && !nextFillChecked[q.id] && (fillInputs[q.id] || '').trim().length > 0) {
        nextFillChecked[q.id] = true;
        updatedFill = true;
      }
    }
    if (updatedFill) {
      setFillChecked(nextFillChecked);
    }

    let answered = 0;
    let correct = 0;
    for (const q of quiz.questions) {
      let res: boolean | null = null;
      if (q.type === 'fill_blank') {
        if (nextFillChecked[q.id]) {
          const val = normalizeAnswerText(fillInputs[q.id] || '');
          res = q.acceptedAnswers.some((ans) => normalizeAnswerText(ans) === val);
        }
      } else {
        res = evaluateQuestion(q);
      }
      if (res !== null) {
        answered += 1;
        if (res) correct += 1;
      }
    }

    if (answered < quiz.questions.length) {
      setSaveBanner(
        `أجبت على ${answered} من أصل ${quiz.questions.length} سؤالاً. أكمل بقية الأسئلة أولاً لاعتماد النتيجة النهائية.`
      );
      return;
    }

    const scorePercent = Math.round((correct / quiz.questions.length) * 100);
    setSavingScore(true);
    setSaveBanner(null);
    try {
      const saved = await saveGrammarProgress({
        userId,
        lessonId: lesson.id,
        quizScore: scorePercent,
        existing: existingProgress,
      });
      onProgressSaved(saved);
      setSaveBanner(
        scorePercent >= 60
          ? `رائع! أنهيت الاختبار الشامل بنتيجة ${scorePercent}% (${correct}/${quiz.questions.length}) وتم توثيق إتمام الدرس.`
          : `نتيجتك في الاختبار ${scorePercent}% (${correct}/${quiz.questions.length}). راجع الأخطاء وجرّب اختباراً جديداً للوصول إلى 60%+.`
      );
    } catch (err) {
      setSaveBanner(err instanceof Error ? err.message : 'تعذر حفظ نتيجة الاختبار.');
    } finally {
      setSavingScore(false);
    }
  };

  return (
    <section className="bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-xl p-4 sm:p-6 space-y-5">
      {/* Generator Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <div className="inline-flex items-center gap-2 text-base font-bold text-[#111827] dark:text-slate-100">
            <Sparkles className="w-4 h-4 text-[#2563EB] dark:text-blue-400 shrink-0" />
            <h2>توليد اختبار شامل ومتنوع على الدرس (15+ سؤال)</h2>
          </div>
          <p className="text-xs text-[#64748B] dark:text-slate-400 leading-relaxed max-w-2xl">
            يُنشئ اختباراً متجدداً من 15 سؤالاً على الأقل يمزج بين الاختيار من متعدد، وإكمال الفراغ كتابةً، وترتيب الكلمات، واكتشاف الصواب والخطأ النحوي مع نطق صوتي.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 shrink-0">
          <div className="inline-flex items-center justify-between sm:justify-start p-1 bg-[#F4F6F9] dark:bg-slate-950 rounded-lg border border-[#E2E8F0] dark:border-slate-800">
            {QUESTION_COUNTS.map((cnt) => (
              <button
                key={cnt}
                type="button"
                disabled={generating}
                onClick={() => setQuestionCount(cnt)}
                className={`flex-1 sm:flex-initial px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap font-mono-num ${
                  questionCount === cnt
                    ? 'bg-[#111827] dark:bg-[#2563EB] text-white'
                    : 'text-[#64748B] dark:text-slate-400 hover:text-[#111827] dark:hover:text-slate-100'
                }`}
              >
                {cnt} سؤالاً
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={generating}
            onClick={() => void handleGenerateQuiz()}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 sm:py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
          >
            {generating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>
              {generating
                ? `جارٍ إعداد ${questionCount} سؤالاً متنوعاً...`
                : quiz
                ? `توليد اختبار جديد (${questionCount})`
                : `توليد اختبار (${questionCount} سؤالاً)`}
            </span>
          </button>
        </div>
      </div>

      {genError ? (
        <div className="p-3.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
          {genError}
        </div>
      ) : null}

      {quiz ? (
        <div className="space-y-5 pt-2 border-t border-[#F1F5F9] dark:border-slate-800">
          {/* Live Progress & Breakdown Bar */}
          <div className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-slate-950/70 border border-[#E2E8F0] dark:border-slate-800 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="font-semibold text-[#111827] dark:text-slate-200 font-mono-num">
                  التقدم: {stats.answered} / {stats.total} · الصحيح: {stats.correct}
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-[#64748B] dark:text-slate-400">
                    اختيار ({stats.byType.choice}) · كتابة ({stats.byType.fill_blank}) · ترتيب ({stats.byType.reorder}) · صواب/خطأ ({stats.byType.true_false})
                  </span>
                  <button
                    type="button"
                    onClick={() => initQuestionStates(quiz.questions)}
                    className="inline-flex items-center gap-1 text-[#2563EB] dark:text-blue-400 font-semibold hover:underline whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>إعادة الحل</span>
                  </button>
                </div>
              </div>
              <div className="w-full h-2 rounded-full bg-[#E2E8F0] dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-[#2563EB] transition-all duration-300"
                  style={{
                    width: `${stats.total > 0 ? Math.round((stats.answered / stats.total) * 100) : 0}%`,
                  }}
                />
              </div>
            </div>

          {/* Diverse Question Cards */}
          <div className="space-y-4">
            {quiz.questions.map((q, idx) => {
              const result = evaluateQuestion(q);

              return (
                <article
                  key={q.id}
                  className="p-4 sm:p-5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold tabular-nums">
                      السؤال {idx + 1} من {quiz.questions.length} · {TYPE_LABEL_AR[q.type]}
                    </span>
                    {result === true ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>صحيح</span>
                      </span>
                    ) : result === false ? (
                      <span className="inline-flex items-center gap-1 text-rose-700 dark:text-rose-400 font-semibold shrink-0">
                        <XCircle className="w-3.5 h-3.5" />
                        <span>غير دقيق</span>
                      </span>
                    ) : null}
                  </div>

                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {q.promptArabic}
                  </p>

                  {/* TYPE 1: CHOICE */}
                  {q.type === 'choice' ? (
                    <>
                      <div
                        className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 text-sm font-latin font-semibold text-slate-900 dark:text-slate-100 flex items-center justify-between gap-2"
                        dir="ltr"
                      >
                        <span className="min-w-0 break-words">{q.sentenceWithBlank}</span>
                        {result !== null ? (
                          <PronounceButton
                            text={q.sentenceWithBlank.replace('___', q.options[q.correctIndex] || '')}
                            settings={settings}
                            size="sm"
                            onWarning={onSpeechWarning}
                          />
                        ) : null}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {q.options.map((opt, oIdx) => {
                          const chosen = choiceAnswers[q.id];
                          const answered = typeof chosen === 'number';
                          let btnClass =
                            'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-sky-500';
                          if (answered) {
                            if (oIdx === q.correctIndex) {
                              btnClass =
                                'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 font-semibold';
                            } else if (oIdx === chosen) {
                              btnClass =
                                'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-300';
                            } else {
                              btnClass =
                                'border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 opacity-70';
                            }
                          }
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              disabled={answered}
                              onClick={() =>
                                setChoiceAnswers((prev) => ({ ...prev, [q.id]: oIdx }))
                              }
                              className={`px-4 py-2.5 text-sm font-latin rounded-lg border text-left transition-colors ${btnClass}`}
                              dir="ltr"
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </>
                  ) : null}

                  {/* TYPE 2: FILL IN THE BLANK (TYPING) */}
                  {q.type === 'fill_blank' ? (
                    <>
                      <div
                        className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 text-sm font-latin font-semibold text-slate-900 dark:text-slate-100 flex items-center justify-between gap-2"
                        dir="ltr"
                      >
                        <span>{q.sentenceWithBlank}</span>
                        {fillChecked[q.id] ? (
                          <PronounceButton
                            text={q.sentenceWithBlank.replace('___', q.acceptedAnswers[0] || '')}
                            settings={settings}
                            size="sm"
                            onWarning={onSpeechWarning}
                          />
                        ) : null}
                      </div>

                      {q.hintArabic ? (
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          تلميح: {q.hintArabic}
                        </div>
                      ) : null}

                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="text"
                          dir="ltr"
                          disabled={Boolean(fillChecked[q.id])}
                          value={fillInputs[q.id] ?? ''}
                          onChange={(e) =>
                            setFillInputs((prev) => ({ ...prev, [q.id]: e.target.value }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && (fillInputs[q.id] || '').trim()) {
                              setFillChecked((prev) => ({ ...prev, [q.id]: true }));
                            }
                          }}
                          placeholder="اكتب الكلمة الناقصة هنا..."
                          className="flex-1 min-w-[180px] px-3.5 py-2 text-sm font-latin rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 disabled:opacity-75"
                        />
                        <button
                          type="button"
                          disabled={Boolean(fillChecked[q.id]) || !(fillInputs[q.id] || '').trim()}
                          onClick={() =>
                            setFillChecked((prev) => ({ ...prev, [q.id]: true }))
                          }
                          className="px-4 py-2 text-xs font-semibold bg-sky-700 hover:bg-sky-800 disabled:opacity-50 text-white rounded-lg transition-colors"
                        >
                          فحص الإجابة
                        </button>
                      </div>

                      {fillChecked[q.id] && result === false ? (
                        <div className="text-xs text-slate-700 dark:text-slate-300">
                          الإجابة المقبولة:{' '}
                          <span className="font-latin font-bold text-emerald-700 dark:text-emerald-400" dir="ltr">
                            {q.acceptedAnswers.join(' / ')}
                          </span>
                        </div>
                      ) : null}
                    </>
                  ) : null}

                  {/* TYPE 3: TRUE / FALSE GRAMMAR JUDGMENT */}
                  {q.type === 'true_false' ? (
                    <>
                      <div
                        className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 text-sm font-latin font-semibold text-slate-900 dark:text-slate-100 flex items-center justify-between gap-2"
                        dir="ltr"
                      >
                        <span>{q.germanSentence}</span>
                        <PronounceButton
                          text={
                            typeof tfAnswers[q.id] === 'boolean' && !q.isGrammaticallyCorrect && q.correctedSentence
                              ? q.correctedSentence
                              : q.germanSentence
                          }
                          settings={settings}
                          size="sm"
                          onWarning={onSpeechWarning}
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {[
                          { val: true, label: 'الجملة صحيحة نحوياً' },
                          { val: false, label: 'تحتوي على خطأ نحوي' },
                        ].map((opt) => {
                          const chosen = tfAnswers[q.id];
                          const answered = typeof chosen === 'boolean';
                          let cls =
                            'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-sky-500';
                          if (answered) {
                            if (opt.val === q.isGrammaticallyCorrect) {
                              cls =
                                'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 font-semibold';
                            } else if (opt.val === chosen) {
                              cls =
                                'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-300';
                            } else {
                              cls =
                                'border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 opacity-70';
                            }
                          }
                          return (
                            <button
                              key={String(opt.val)}
                              type="button"
                              disabled={answered}
                              onClick={() =>
                                setTfAnswers((prev) => ({ ...prev, [q.id]: opt.val }))
                              }
                              className={`px-4 py-2.5 text-xs font-semibold rounded-lg border transition-colors ${cls}`}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>

                      {typeof tfAnswers[q.id] === 'boolean' &&
                      !q.isGrammaticallyCorrect &&
                      q.correctedSentence ? (
                        <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs flex flex-wrap items-center justify-between gap-2">
                          <span>
                            الصياغة الصحيحة:{' '}
                            <span className="font-latin font-bold text-emerald-700 dark:text-emerald-400" dir="ltr">
                              {q.correctedSentence}
                            </span>
                          </span>
                          <PronounceButton
                            text={q.correctedSentence}
                            settings={settings}
                            size="sm"
                            onWarning={onSpeechWarning}
                          />
                        </div>
                      ) : null}
                    </>
                  ) : null}

                  {/* TYPE 4: REORDER */}
                  {q.type === 'reorder' ? (
                    <>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        المعنى المطلوب: {q.arabicMeaning}
                      </p>

                      <div
                        dir="ltr"
                        className="min-h-[50px] p-3 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 flex flex-wrap items-center gap-2"
                      >
                        {(reorderSelected[q.id] || []).length === 0 ? (
                          <span className="text-xs text-slate-400">
                            اضغط على الكلمات بالأسفل بالترتيب الصحيح...
                          </span>
                        ) : (
                          (reorderSelected[q.id] || []).map((tok) => (
                            <button
                              key={tok.id}
                              type="button"
                              disabled={Boolean(reorderChecked[q.id])}
                              onClick={() => {
                                setReorderSelected((prev) => ({
                                  ...prev,
                                  [q.id]: (prev[q.id] || []).filter((t) => t.id !== tok.id),
                                }));
                                setReorderBank((prev) => ({
                                  ...prev,
                                  [q.id]: [...(prev[q.id] || []), tok],
                                }));
                              }}
                              className="px-3 py-1.5 text-sm font-latin font-semibold rounded-md bg-sky-700 text-white hover:bg-sky-800 transition-colors"
                            >
                              {tok.text}
                            </button>
                          ))
                        )}
                      </div>

                      <div dir="ltr" className="flex flex-wrap items-center gap-2">
                        {(reorderBank[q.id] || []).map((tok) => (
                          <button
                            key={tok.id}
                            type="button"
                            disabled={Boolean(reorderChecked[q.id])}
                            onClick={() => {
                              setReorderBank((prev) => ({
                                ...prev,
                                [q.id]: (prev[q.id] || []).filter((t) => t.id !== tok.id),
                              }));
                              setReorderSelected((prev) => ({
                                ...prev,
                                [q.id]: [...(prev[q.id] || []), tok],
                              }));
                            }}
                            className="px-3 py-1.5 text-sm font-latin rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-sky-500 transition-colors"
                          >
                            {tok.text}
                          </button>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={Boolean(reorderChecked[q.id]) || (reorderBank[q.id] || []).length > 0}
                          onClick={() =>
                            setReorderChecked((prev) => ({ ...prev, [q.id]: true }))
                          }
                          className="px-4 py-2 text-xs font-semibold bg-sky-700 hover:bg-sky-800 disabled:opacity-50 text-white rounded-lg transition-colors"
                        >
                          فحص الترتيب
                        </button>
                        {reorderChecked[q.id] ? (
                          <PronounceButton
                            text={q.correctSentence}
                            settings={settings}
                            size="sm"
                            onWarning={onSpeechWarning}
                          />
                        ) : null}
                      </div>

                      {reorderChecked[q.id] && result === false ? (
                        <div className="text-xs text-slate-700 dark:text-slate-300">
                          الترتيب الصحيح:{' '}
                          <span className="font-latin font-bold text-emerald-700 dark:text-emerald-400" dir="ltr">
                            {q.correctSentence}
                          </span>
                        </div>
                      ) : null}
                    </>
                  ) : null}

                  {/* Explanation once checked/answered */}
                  {result !== null ? (
                    <div
                      className={`p-3 rounded-lg text-xs leading-relaxed ${
                        result
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                          : 'bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300'
                      }`}
                    >
                      <span className="font-bold">
                        {result ? 'أحسنت! ' : 'توضيح القاعدة: '}
                      </span>
                      {q.explanationArabic}
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>

          {/* Final Grade & Save */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={savingScore}
              onClick={() => void handleSaveQuizResult()}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 rounded-lg transition-colors"
            >
              {savingScore ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <CheckCircle2 className="w-4 h-4" />
              )}
              <span>اعتماد نتيجة الاختبار وحفظ التقدم</span>
            </button>

            {saveBanner ? (
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {saveBanner}
              </span>
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  );
}
