import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpenCheck,
  CheckCircle2,
  GraduationCap,
  Keyboard,
  ListChecks,
  Loader2,
  RotateCcw,
  Sparkles,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { checkVerbConjugationAnswer } from '../services/quizEngine';
import { speakText, stopSpeech } from '../services/speechService';
import {
  fetchConjugationsByIds,
  resolveAndCacheVerbConjugations,
} from '../services/vocabRepository';
import type {
  AppSettings,
  PronounForms,
  VerbConjugation,
  WordWithDetails,
} from '../types/vocab';
import { PronounceButton } from './PronounceButton';

type StudyPhase = 'loading' | 'learn' | 'quiz' | 'summary';
type TenseKey = 'Präsens' | 'Präteritum' | 'Perfekt';
type QuizDepth = 'quick' | 'full';
type AnswerStyle = 'pick' | 'type';

type VerbSourceTag = 'list' | 'extracted';

interface TodayVerbEntry {
  key: string;
  infinitive: string;
  arabicMeaning: string;
  conjugation: VerbConjugation | null;
  sources: VerbSourceTag[];
  sourceWords: Array<{
    wordLabel: string;
    sentenceDe?: string;
    sentenceAr?: string;
  }>;
}

type VerbQuizQuestionKind = 'conjugation' | 'meaning' | 'auxiliary_partizip';

interface VerbQuizQuestion {
  id: string;
  verbKey: string;
  kind: VerbQuizQuestionKind;
  verb: TodayVerbEntry;
  tense?: TenseKey;
  pronounKey?: keyof PronounForms;
  pronounLabel?: string;
  speechPrefix?: string;
  promptTitle: string;
  promptHighlight: string;
  promptSubtitle?: string;
  expectedAnswer: string;
  options: string[];
  explanationAr: string;
}

interface QuizAnswerRecord {
  question: VerbQuizQuestion;
  userAnswer: string;
  isCorrect: boolean;
}

interface TodayVerbsStudyModalProps {
  open: boolean;
  userId: string;
  scopeTitle: string;
  tabLabel: string;
  items: WordWithDetails[];
  allPoolItems?: WordWithDetails[];
  settings: AppSettings;
  onClose: () => void;
  onVerbsUpdated?: () => void;
}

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

const TENSES: TenseKey[] = ['Präsens', 'Präteritum', 'Perfekt'];
const GERMAN_QUICK_CHARS = ['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'];

function normalizeInfinitiveKey(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^sich\s+/, 'sich ')
    .replace(/\s+/g, ' ');
}

function cleanConjugationValue(raw: string | undefined | null): string {
  return String(raw ?? '').trim();
}

function shuffleArray<T>(list: T[]): T[] {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function pickDistinctDistractors(
  correct: string,
  pool: string[],
  count: number,
  fallbackList: string[]
): string[] {
  const normCorrect = correct.trim().toLowerCase();
  const seen = new Set<string>([normCorrect]);
  const out: string[] = [];

  for (const candidate of shuffleArray(pool)) {
    const clean = candidate.trim();
    const norm = clean.toLowerCase();
    if (!clean || seen.has(norm)) continue;
    seen.add(norm);
    out.push(clean);
    if (out.length >= count) break;
  }

  for (const fb of shuffleArray(fallbackList)) {
    if (out.length >= count) break;
    const clean = fb.trim();
    const norm = clean.toLowerCase();
    if (!clean || seen.has(norm)) continue;
    seen.add(norm);
    out.push(clean);
  }

  return out;
}

function buildSynthesizedConjugationDistractors(
  correct: string,
  infinitive: string,
  allFormsFromConj: string[]
): string[] {
  const base = infinitive.trim().toLowerCase();
  const stem = base.endsWith('en')
    ? base.slice(0, -2)
    : base.endsWith('n')
    ? base.slice(0, -1)
    : base;
  const fallback = [
    stem ? `${stem}e` : '',
    stem ? `${stem}st` : '',
    stem ? `${stem}t` : '',
    stem ? `${stem}en` : '',
    stem ? `${stem}te` : '',
    stem ? `ge${stem}t` : '',
    infinitive.trim(),
  ].filter(Boolean);
  return pickDistinctDistractors(correct, allFormsFromConj, 3, fallback);
}

function buildVerbQuizQuestions(
  verbs: TodayVerbEntry[],
  depth: QuizDepth,
  subsetKeys?: Set<string>
): VerbQuizQuestion[] {
  const targetVerbs = subsetKeys ? verbs.filter((v) => subsetKeys.has(v.key)) : verbs;
  const allArabicMeanings = verbs.map((v) => v.arabicMeaning).filter(Boolean);
  const allAuxPartizipPool: string[] = [];
  for (const v of verbs) {
    if (v.conjugation?.extraForms?.['Partizip II']) {
      const aux = v.conjugation.auxiliary === 'sein' ? 'ist' : 'hat';
      allAuxPartizipPool.push(`${aux} ${v.conjugation.extraForms['Partizip II'].trim()}`);
    }
  }

  const questions: VerbQuizQuestion[] = [];
  const pronounsForQuiz: Array<{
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

  const fallbackMeanings = [
    'يذهب',
    'يعمل',
    'يتحدث',
    'يأكل',
    'يقرأ',
    'يكتب',
    'يفهم',
    'يعرف',
    'يبحث',
    'يستخدم',
  ];

  targetVerbs.forEach((verb, idx) => {
    const conj = verb.conjugation;
    const allFormsInVerb: string[] = [];
    if (conj) {
      for (const tense of TENSES) {
        const tf = conj.tenses?.[tense];
        if (!tf) continue;
        for (const p of pronounsForQuiz) {
          const val = cleanConjugationValue(tf[p.key]);
          if (val) allFormsInVerb.push(val);
        }
      }
    }

    // 1. Meaning question (always included in full, alternating in quick if conjugation exists)
    const includeMeaning =
      depth === 'full' || !conj || idx % 2 === 0;
    if (includeMeaning && verb.arabicMeaning) {
      const distractors = pickDistinctDistractors(
        verb.arabicMeaning,
        allArabicMeanings,
        3,
        fallbackMeanings
      );
      questions.push({
        id: `${verb.key}_meaning_${idx}`,
        verbKey: verb.key,
        kind: 'meaning',
        verb,
        promptTitle: 'ما معنى هذا الفعل بالعربية؟',
        promptHighlight: verb.infinitive,
        promptSubtitle: verb.sources.includes('extracted') && !verb.sources.includes('list')
          ? 'مستخرج من جمل قائمة اليوم'
          : undefined,
        expectedAnswer: verb.arabicMeaning,
        options: shuffleArray([verb.arabicMeaning, ...distractors]),
        explanationAr: `${verb.infinitive} = ${verb.arabicMeaning}`,
      });
    }

    // 2. Conjugation question (whenever conjugation data is available)
    if (conj) {
      const tenseChoices: TenseKey[] =
        depth === 'full' ? ['Präsens', 'Präteritum'] : [idx % 3 === 1 ? 'Präteritum' : 'Präsens'];
      const chosenTense = tenseChoices[idx % tenseChoices.length];
      const tenseObj = conj.tenses?.[chosenTense] ?? conj.tenses?.Präsens;
      const actualTense: TenseKey = conj.tenses?.[chosenTense] ? chosenTense : 'Präsens';
      if (tenseObj) {
        const validPronouns = pronounsForQuiz.filter((p) =>
          Boolean(cleanConjugationValue(tenseObj[p.key]))
        );
        if (validPronouns.length > 0) {
          const p = validPronouns[Math.floor(Math.random() * validPronouns.length)];
          const expectedForm = cleanConjugationValue(tenseObj[p.key]);
          const distractors = buildSynthesizedConjugationDistractors(
            expectedForm,
            verb.infinitive,
            allFormsInVerb
          );
          questions.push({
            id: `${verb.key}_conj_${actualTense}_${p.key}_${idx}`,
            verbKey: verb.key,
            kind: 'conjugation',
            verb,
            tense: actualTense,
            pronounKey: p.key,
            pronounLabel: p.label,
            speechPrefix: p.speechPrefix,
            promptTitle: `صرّف الفعل (${verb.infinitive}) في زمن ${actualTense}`,
            promptHighlight: `${p.label} ___`,
            promptSubtitle: verb.arabicMeaning,
            expectedAnswer: expectedForm,
            options: shuffleArray([expectedForm, ...distractors]),
            explanationAr: `في زمن ${actualTense} مع (${p.label}): ${p.speechPrefix} ${expectedForm}`,
          });
        }
      }

      // 3. Perfekt / Auxiliary + Partizip II question (in full mode OR odd items in quick mode)
      const partizip = cleanConjugationValue(conj.extraForms?.['Partizip II']);
      const includePerfekt = depth === 'full' || idx % 2 === 1;
      if (includePerfekt && partizip) {
        const mainAux = conj.auxiliary === 'sein' ? 'ist' : 'hat';
        const oppositeAux = mainAux === 'ist' ? 'hat' : 'ist';
        const expected = `${mainAux} ${partizip}`;
        const localDistractors = [
          `${oppositeAux} ${partizip}`,
          ...pickDistinctDistractors(
            expected,
            allAuxPartizipPool,
            2,
            [`${mainAux} ge${verb.infinitive.replace(/en$/i, 't')}`]
          ),
        ];
        const uniqueDistractors = Array.from(
          new Set(
            localDistractors
              .map((d) => d.trim())
              .filter((d) => d && d.toLowerCase() !== expected.toLowerCase())
          )
        ).slice(0, 3);
        questions.push({
          id: `${verb.key}_perfekt_${idx}`,
          verbKey: verb.key,
          kind: 'auxiliary_partizip',
          verb,
          tense: 'Perfekt',
          pronounKey: 'er',
          pronounLabel: 'er / sie / es',
          speechPrefix: 'er',
          promptTitle: `اختر صيغة Perfekt الصحيحة للفعل (${verb.infinitive})`,
          promptHighlight: 'er / sie / es ___',
          promptSubtitle: `${verb.arabicMeaning} · الفعل المساعد: ${conj.auxiliary}`,
          expectedAnswer: expected,
          options: shuffleArray([expected, ...uniqueDistractors]),
          explanationAr: `الفعل المساعد الصحيح هو (${conj.auxiliary}) والصيغة مع er: er ${expected}`,
        });
      }
    }
  });

  return shuffleArray(questions);
}

export function TodayVerbsStudyModal({
  open,
  userId,
  scopeTitle,
  tabLabel,
  items,
  allPoolItems,
  settings,
  onClose,
  onVerbsUpdated,
}: TodayVerbsStudyModalProps) {
  const [phase, setPhase] = useState<StudyPhase>('loading');
  const [verbs, setVerbs] = useState<TodayVerbEntry[]>([]);
  const [loadingNote, setLoadingNote] = useState('جارٍ تجميع أفعال قائمة اليوم...');
  const [loadError, setLoadError] = useState<string | null>(null);

  // Learn phase states
  const [learnIdx, setLearnIdx] = useState(0);
  const [learnTense, setLearnTense] = useState<TenseKey>('Präsens');
  const [showVerbGrid, setShowVerbGrid] = useState(false);

  // Quiz phase states
  const [quizDepth, setQuizDepth] = useState<QuizDepth>('quick');
  const [answerStyle, setAnswerStyle] = useState<AnswerStyle>('pick');
  const [questions, setQuestions] = useState<VerbQuizQuestion[]>([]);
  const [qIdx, setQIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [typedAnswer, setTypedAnswer] = useState('');
  const [answeredFeedback, setAnsweredFeedback] = useState<{
    isCorrect: boolean;
    userAnswer: string;
  } | null>(null);
  const [records, setRecords] = useState<QuizAnswerRecord[]>([]);

  const inputRef = useRef<HTMLInputElement | null>(null);

  const loadTodayVerbs = useCallback(async () => {
    setPhase('loading');
    setLoadError(null);
    setLoadingNote('جارٍ تجميع أفعال قائمة اليوم...');

    try {
      const conjById = new Map<string, VerbConjugation>();
      const conjByInfinitive = new Map<string, VerbConjugation>();

      const registerConj = (conj: VerbConjugation | undefined | null) => {
        if (!conj || !conj.infinitive?.trim()) return;
        if (conj.id) conjById.set(conj.id, conj);
        const key = normalizeInfinitiveKey(conj.infinitive);
        if (!conjByInfinitive.has(key)) conjByInfinitive.set(key, conj);
      };

      for (const poolItem of [...(allPoolItems ?? []), ...items]) {
        for (const conj of Object.values(poolItem.conjugations ?? {})) {
          registerConj(conj);
        }
      }

      const missingIds = new Set<string>();
      for (const item of items) {
        for (const m of item.meanings) {
          for (const cId of m.verbConjugationIds || []) {
            if (cId && !conjById.has(cId)) {
              missingIds.add(cId);
            }
          }
        }
      }

      if (missingIds.size > 0) {
        setLoadingNote(`جارٍ تحميل تصريفات ${missingIds.size} فعل...`);
        const fetched = await fetchConjugationsByIds(userId, Array.from(missingIds));
        for (const conj of fetched) {
          registerConj(conj);
        }
      }

      // Build unified map of verbs from BOTH sources
      const verbMap = new Map<string, TodayVerbEntry>();

      const upsertVerb = (params: {
        infinitive: string;
        arabicMeaning: string;
        conjugation: VerbConjugation | null;
        source: VerbSourceTag;
        wordLabel: string;
        sentenceDe?: string;
        sentenceAr?: string;
      }) => {
        const cleanInf = params.infinitive.trim();
        if (!cleanInf) return;
        const key = normalizeInfinitiveKey(cleanInf);
        const existing = verbMap.get(key);
        if (existing) {
          if (!existing.sources.includes(params.source)) {
            existing.sources.push(params.source);
          }
          if (!existing.conjugation && params.conjugation) {
            existing.conjugation = params.conjugation;
          }
          if (!existing.arabicMeaning && params.arabicMeaning) {
            existing.arabicMeaning = params.arabicMeaning;
          }
          const alreadyHasWord = existing.sourceWords.some(
            (sw) => sw.wordLabel === params.wordLabel && sw.sentenceDe === params.sentenceDe
          );
          if (!alreadyHasWord && existing.sourceWords.length < 3) {
            existing.sourceWords.push({
              wordLabel: params.wordLabel,
              sentenceDe: params.sentenceDe,
              sentenceAr: params.sentenceAr,
            });
          }
          return;
        }
        verbMap.set(key, {
          key,
          infinitive: cleanInf,
          arabicMeaning: params.arabicMeaning.trim(),
          conjugation: params.conjugation,
          sources: [params.source],
          sourceWords: [
            {
              wordLabel: params.wordLabel,
              sentenceDe: params.sentenceDe,
              sentenceAr: params.sentenceAr,
            },
          ],
        });
      };

      const verbWordsMissingConj: Array<{
        infinitive: string;
        contextualMeaning: string;
        key: string;
      }> = [];

      for (const item of items) {
        const wordLabel = `${item.word.article ? `${item.word.article} ` : ''}${item.word.germanWord}`;

        // 1) Verbs extracted from example sentences / linked verbConjugationIds
        for (const m of item.meanings) {
          for (const cId of m.verbConjugationIds || []) {
            const conj = conjById.get(cId) ?? item.conjugations?.[cId];
            if (conj && conj.infinitive?.trim()) {
              upsertVerb({
                infinitive: conj.infinitive,
                arabicMeaning: conj.contextualMeaning || m.arabicTranslation || '',
                conjugation: conj,
                source: 'extracted',
                wordLabel,
                sentenceDe: m.germanSentence || undefined,
                sentenceAr: m.arabicSentenceTranslation || undefined,
              });
            }
          }
        }

        // 2) Words in today's list that are verbs themselves
        if (item.word.partOfSpeech === 'فعل') {
          const primaryInf = (item.word.baseWord || item.word.germanWord).trim();
          const primaryMeaning = item.meanings[0];
          const infKey = normalizeInfinitiveKey(primaryInf);
          let matchedConj = conjByInfinitive.get(infKey) ?? null;
          if (!matchedConj && primaryMeaning?.verbConjugationIds?.length) {
            for (const cId of primaryMeaning.verbConjugationIds) {
              const c = conjById.get(cId);
              if (c) {
                matchedConj = c;
                break;
              }
            }
          }

          upsertVerb({
            infinitive: matchedConj?.infinitive || primaryInf,
            arabicMeaning: primaryMeaning?.arabicTranslation || matchedConj?.contextualMeaning || '',
            conjugation: matchedConj,
            source: 'list',
            wordLabel,
            sentenceDe: primaryMeaning?.germanSentence || undefined,
            sentenceAr: primaryMeaning?.arabicSentenceTranslation || undefined,
          });

          if (!matchedConj) {
            verbWordsMissingConj.push({
              infinitive: primaryInf,
              contextualMeaning: primaryMeaning?.arabicTranslation || primaryInf,
              key: infKey,
            });
          }
        }
      }

      // Resolve missing conjugations for list verbs (in small batches, best-effort)
      const uniqueMissing = Array.from(
        new Map(verbWordsMissingConj.map((v) => [v.key, v])).values()
      );
      if (uniqueMissing.length > 0) {
        setLoadingNote(`جارٍ تجهيز تصريفات ${uniqueMissing.length} فعل من القائمة...`);
        let addedAny = false;
        const chunkSize = 4;
        for (let i = 0; i < uniqueMissing.length; i += chunkSize) {
          const batch = uniqueMissing.slice(i, i + chunkSize);
          try {
            const resolvedIds = await resolveAndCacheVerbConjugations({
              userId,
              verbs: batch.map((b) => ({
                infinitive: b.infinitive,
                contextualMeaning: b.contextualMeaning,
              })),
              model: settings.aiModel,
              allowApiFallback: true,
              skipRemoteApi: false,
            });
            if (resolvedIds.length > 0) {
              const newlyFetched = await fetchConjugationsByIds(userId, resolvedIds);
              for (const conj of newlyFetched) {
                registerConj(conj);
                const k = normalizeInfinitiveKey(conj.infinitive);
                const target = verbMap.get(k);
                if (target && !target.conjugation) {
                  target.conjugation = conj;
                  addedAny = true;
                } else {
                  // Fallback match by batch infinitive if AI returned slightly adjusted lemma
                  for (const b of batch) {
                    const bTarget = verbMap.get(b.key);
                    if (bTarget && !bTarget.conjugation) {
                      const conjNorm = normalizeInfinitiveKey(conj.infinitive);
                      if (
                        conjNorm === b.key ||
                        conjNorm.includes(b.key) ||
                        b.key.includes(conjNorm)
                      ) {
                        bTarget.conjugation = conj;
                        addedAny = true;
                        break;
                      }
                    }
                  }
                }
              }
            }
          } catch {
            // Keep verb card without conjugation if AI/network fails
          }
        }
        if (addedAny) {
          onVerbsUpdated?.();
        }
      }

      const list = Array.from(verbMap.values()).sort((a, b) => {
        // Put verbs with full conjugations first, then list verbs first
        const aHas = a.conjugation ? 0 : 1;
        const bHas = b.conjugation ? 0 : 1;
        if (aHas !== bHas) return aHas - bHas;
        return a.infinitive.localeCompare(b.infinitive, 'de');
      });

      setVerbs(list);
      setLearnIdx(0);
      setLearnTense('Präsens');
      setShowVerbGrid(false);
      setPhase('learn');
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'تعذر تحميل أفعال قائمة اليوم.');
      setPhase('learn');
    }
  }, [allPoolItems, items, onVerbsUpdated, settings.aiModel, userId]);

  useEffect(() => {
    if (!open) {
      stopSpeech();
      return;
    }
    void loadTodayVerbs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const activeVerb = verbs[learnIdx] ?? null;
  const currentQuestion = questions[qIdx] ?? null;

  useEffect(() => {
    if (phase === 'quiz' && answerStyle === 'type' && !answeredFeedback && inputRef.current) {
      inputRef.current.focus();
    }
  }, [phase, answerStyle, qIdx, answeredFeedback]);

  const pronounceGerman = useCallback(
    (text: string) => {
      speakText({
        text,
        lang: settings.speechLanguage || 'de-DE',
        voiceName: settings.voiceName,
        rate: settings.speechRate,
      });
    },
    [settings.speechLanguage, settings.speechRate, settings.voiceName]
  );

  const startQuiz = useCallback(
    (depthOverride?: QuizDepth, subsetKeys?: Set<string>) => {
      stopSpeech();
      const nextDepth = depthOverride ?? quizDepth;
      const built = buildVerbQuizQuestions(verbs, nextDepth, subsetKeys);
      setQuestions(built);
      setQIdx(0);
      setSelectedOption(null);
      setTypedAnswer('');
      setAnsweredFeedback(null);
      setRecords([]);
      setPhase('quiz');
    },
    [quizDepth, verbs]
  );

  const evaluateChoice = (choice: string) => {
    if (!currentQuestion || answeredFeedback) return;

    // Immediately pronounce selected German verb form!
    if (currentQuestion.kind === 'conjugation' || currentQuestion.kind === 'auxiliary_partizip') {
      const prefix = currentQuestion.speechPrefix ? `${currentQuestion.speechPrefix} ` : '';
      pronounceGerman(`${prefix}${choice}`);
    }

    const isCorrect =
      choice.trim().toLowerCase() === currentQuestion.expectedAnswer.trim().toLowerCase();
    setSelectedOption(choice);
    setAnsweredFeedback({ isCorrect, userAnswer: choice });
    setRecords((prev) => [
      ...prev,
      { question: currentQuestion, userAnswer: choice, isCorrect },
    ]);
  };

  const evaluateTyped = () => {
    if (!currentQuestion || answeredFeedback) return;
    const raw = typedAnswer.trim();
    if (!raw) return;

    const isCorrect =
      currentQuestion.kind === 'meaning'
        ? raw.toLowerCase() === currentQuestion.expectedAnswer.trim().toLowerCase()
        : checkVerbConjugationAnswer(
            raw,
            currentQuestion.expectedAnswer,
            currentQuestion.pronounKey ?? 'er'
          );

    if (currentQuestion.kind !== 'meaning') {
      const prefix = currentQuestion.speechPrefix ? `${currentQuestion.speechPrefix} ` : '';
      pronounceGerman(`${prefix}${currentQuestion.expectedAnswer}`);
    }

    setAnsweredFeedback({ isCorrect, userAnswer: raw });
    setRecords((prev) => [
      ...prev,
      { question: currentQuestion, userAnswer: raw, isCorrect },
    ]);
  };

  const handleNextQuestion = () => {
    stopSpeech();
    if (qIdx + 1 >= questions.length) {
      setPhase('summary');
      return;
    }
    setQIdx((prev) => prev + 1);
    setSelectedOption(null);
    setTypedAnswer('');
    setAnsweredFeedback(null);
  };

  const insertQuickChar = (ch: string) => {
    if (answeredFeedback) return;
    setTypedAnswer((prev) => `${prev}${ch}`);
    inputRef.current?.focus();
  };

  const summaryStats = useMemo(() => {
    const total = records.length;
    const correctCount = records.filter((r) => r.isCorrect).length;
    const pct = total > 0 ? Math.round((correctCount / total) * 100) : 0;
    const wrongVerbKeySet = new Set(records.filter((r) => !r.isCorrect).map((r) => r.question.verbKey));
    const wrongVerbs = verbs.filter((v) => wrongVerbKeySet.has(v.key));
    return { total, correctCount, pct, wrongVerbKeySet, wrongVerbs };
  }, [records, verbs]);

  const countsBySource = useMemo(() => {
    let fromList = 0;
    let extractedOnly = 0;
    for (const v of verbs) {
      if (v.sources.includes('list')) fromList += 1;
      else extractedOnly += 1;
    }
    return { fromList, extractedOnly };
  }, [verbs]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="تعلم أفعال اليوم"
    >
      <div className="w-full max-w-3xl max-h-[92vh] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60">
          <div className="min-w-0 flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <Sparkles className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 truncate">
                تعلم أفعال اليوم
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {scopeTitle} · {tabLabel}
                {phase !== 'loading' && verbs.length > 0
                  ? ` · ${verbs.length} فعل (${countsBySource.fromList} من القائمة، ${countsBySource.extractedOnly} مستخرج من الجمل)`
                  : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {phase !== 'loading' && verbs.length > 0 ? (
              <div className="hidden sm:flex items-center bg-slate-200/70 dark:bg-slate-800 rounded-lg p-0.5 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => {
                    stopSpeech();
                    setPhase('learn');
                  }}
                  className={`px-2.5 py-1 rounded-md transition-colors ${
                    phase === 'learn'
                      ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-300 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  ١. التعلم
                </button>
                <button
                  type="button"
                  onClick={() => startQuiz()}
                  className={`px-2.5 py-1 rounded-md transition-colors ${
                    phase === 'quiz' || phase === 'summary'
                      ? 'bg-white dark:bg-slate-900 text-sky-700 dark:text-sky-300 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  ٢. الاختبار
                </button>
              </div>
            ) : null}

            <button
              type="button"
              onClick={() => {
                stopSpeech();
                onClose();
              }}
              aria-label="إغلاق"
              className="p-2 rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-200/60 dark:hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {phase === 'loading' ? (
            <div className="py-16 flex flex-col items-center justify-center gap-3 text-center">
              <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                {loadingNote}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                يتم دمج الأفعال الموجودة في القائمة مع الأفعال المستخرجة من جمل الأمثلة بدون تكرار.
              </p>
            </div>
          ) : loadError ? (
            <div className="p-6 rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-center space-y-3">
              <AlertCircle className="w-7 h-7 text-rose-600 mx-auto" />
              <p className="text-sm font-semibold text-rose-800 dark:text-rose-200">{loadError}</p>
              <button
                type="button"
                onClick={() => void loadTodayVerbs()}
                className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg"
              >
                إعادة المحاولة
              </button>
            </div>
          ) : verbs.length === 0 ? (
            <div className="py-14 px-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 text-center space-y-2.5">
              <BookOpenCheck className="w-9 h-9 text-slate-400 mx-auto" />
              <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                لا توجد أفعال في هذه القائمة بعد
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
                اضغط على زر «فحص الأفعال» داخل قائمة اليوم لاستخراج الأفعال من جمل الأمثلة تلقائيًا، ثم افتح «تعلم أفعال اليوم» مرة أخرى.
              </p>
            </div>
          ) : phase === 'learn' && activeVerb ? (
            <div className="space-y-4">
              {/* Progress bar & overview toggle */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    الفعل {learnIdx + 1} من {verbs.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowVerbGrid((v) => !v)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-emerald-500 text-[11px] font-semibold"
                  >
                    <ListChecks className="w-3.5 h-3.5" />
                    <span>{showVerbGrid ? 'إخفاء القائمة' : `عرض الكل (${verbs.length})`}</span>
                  </button>
                </div>
                <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 transition-all duration-300"
                    style={{ width: `${Math.round(((learnIdx + 1) / verbs.length) * 100)}%` }}
                  />
                </div>
              </div>

              {showVerbGrid ? (
                <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 max-h-44 overflow-y-auto flex flex-wrap gap-1.5">
                  {verbs.map((v, i) => (
                    <button
                      key={v.key}
                      type="button"
                      onClick={() => {
                        setLearnIdx(i);
                        setShowVerbGrid(false);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                        i === learnIdx
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                      }`}
                    >
                      <span dir="ltr">{v.infinitive}</span>
                    </button>
                  ))}
                </div>
              ) : null}

              {/* Verb Hero Card */}
              <div className="p-5 rounded-2xl border border-emerald-200 dark:border-emerald-900/70 bg-gradient-to-br from-emerald-50/80 via-white to-sky-50/60 dark:from-emerald-950/35 dark:via-slate-900 dark:to-slate-900 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {activeVerb.sources.includes('list') ? (
                        <span className="px-2 py-0.5 text-[11px] font-semibold rounded-md bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300">
                          فعل في القائمة
                        </span>
                      ) : null}
                      {activeVerb.sources.includes('extracted') ? (
                        <span className="px-2 py-0.5 text-[11px] font-semibold rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
                          مستخرج من جملة
                        </span>
                      ) : null}
                      {activeVerb.conjugation?.verbType ? (
                        <span className="px-2 py-0.5 text-[11px] font-medium rounded-md bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          {activeVerb.conjugation.verbType}
                        </span>
                      ) : null}
                      {activeVerb.conjugation?.auxiliary ? (
                        <span
                          dir="ltr"
                          className="px-2 py-0.5 text-[11px] font-semibold rounded-md bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300"
                        >
                          {activeVerb.conjugation.auxiliary}
                        </span>
                      ) : null}
                    </div>

                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span
                        dir="ltr"
                        className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-50 tracking-tight"
                      >
                        {activeVerb.infinitive}
                      </span>
                      <PronounceButton
                        text={activeVerb.infinitive}
                        settings={settings}
                        size="md"
                        label="نطق الفعل"
                      />
                    </div>

                    {activeVerb.arabicMeaning ? (
                      <p className="text-base font-bold text-emerald-800 dark:text-emerald-300">
                        {activeVerb.arabicMeaning}
                      </p>
                    ) : null}
                  </div>
                </div>

                {/* Stammformen quick row */}
                {activeVerb.conjugation ? (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-emerald-200/70 dark:border-slate-800">
                    {(
                      [
                        {
                          label: 'Präsens (er/sie/es)',
                          value: activeVerb.conjugation.tenses?.Präsens?.er
                            ? `er ${activeVerb.conjugation.tenses.Präsens.er}`
                            : '',
                        },
                        {
                          label: 'Präteritum (er/sie/es)',
                          value: activeVerb.conjugation.tenses?.Präteritum?.er
                            ? `er ${activeVerb.conjugation.tenses.Präteritum.er}`
                            : '',
                        },
                        {
                          label: 'Perfekt (Partizip II)',
                          value: activeVerb.conjugation.extraForms?.['Partizip II']
                            ? `${activeVerb.conjugation.auxiliary === 'sein' ? 'ist' : 'hat'} ${activeVerb.conjugation.extraForms['Partizip II']}`
                            : '',
                        },
                      ] as const
                    ).map((stamm) => (
                      <button
                        key={stamm.label}
                        type="button"
                        disabled={!stamm.value}
                        onClick={() => stamm.value && pronounceGerman(stamm.value)}
                        className="p-2.5 rounded-xl bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 text-start transition-colors flex items-center justify-between gap-2 disabled:opacity-60"
                      >
                        <div className="min-w-0">
                          <div dir="ltr" className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                            {stamm.label}
                          </div>
                          <div dir="ltr" className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                            {stamm.value || '—'}
                          </div>
                        </div>
                        {stamm.value ? (
                          <Volume2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        ) : null}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300">
                    لم يتوفر جدول تصريف لهذا الفعل حاليًا؛ يمكنك حفظ معناه والمشاركة في اختبار المعاني.
                  </div>
                )}

                {/* Source sentence(s) from today's list */}
                {activeVerb.sourceWords.length > 0 ? (
                  <div className="space-y-1.5 pt-2 border-t border-emerald-200/70 dark:border-slate-800">
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      ورد في قائمة اليوم:
                    </div>
                    {activeVerb.sourceWords.slice(0, 2).map((sw, idx) => (
                      <div
                        key={`${sw.wordLabel}_${idx}`}
                        className="p-2.5 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 space-y-0.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span dir="ltr" className="text-xs font-bold text-sky-700 dark:text-sky-300">
                            {sw.wordLabel}
                          </span>
                          {sw.sentenceDe ? (
                            <PronounceButton
                              text={sw.sentenceDe}
                              settings={settings}
                              size="sm"
                              label="نطق الجملة"
                            />
                          ) : null}
                        </div>
                        {sw.sentenceDe ? (
                          <p dir="ltr" className="text-xs text-slate-800 dark:text-slate-200">
                            {sw.sentenceDe}
                          </p>
                        ) : null}
                        {sw.sentenceAr ? (
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {sw.sentenceAr}
                          </p>
                        ) : null}
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>

              {/* Interactive Conjugation Table */}
              {activeVerb.conjugation ? (
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
                  <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                      جدول التصريف (اضغط على أي صيغة لسماع نطقها)
                    </span>
                    <div className="flex items-center gap-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg p-0.5">
                      {TENSES.map((tense) => (
                        <button
                          key={tense}
                          type="button"
                          dir="ltr"
                          onClick={() => setLearnTense(tense)}
                          className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors ${
                            learnTense === tense
                              ? 'bg-emerald-600 text-white'
                              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          {tense}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:gap-px bg-slate-100 dark:bg-slate-800">
                    {PRONOUN_ROWS.map((row) => {
                      const val = cleanConjugationValue(
                        activeVerb.conjugation?.tenses?.[learnTense]?.[row.key]
                      );
                      return (
                        <button
                          key={row.key}
                          type="button"
                          disabled={!val}
                          onClick={() => val && pronounceGerman(`${row.speechPrefix} ${val}`)}
                          className="px-4 py-2.5 bg-white dark:bg-slate-900 hover:bg-emerald-50/70 dark:hover:bg-emerald-950/30 flex items-center justify-between gap-3 transition-colors disabled:opacity-50"
                        >
                          <span dir="ltr" className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                            {row.label}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span dir="ltr" className="text-sm font-bold text-slate-900 dark:text-slate-100">
                              {val || '—'}
                            </span>
                            {val ? (
                              <Volume2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                            ) : null}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </div>
          ) : phase === 'quiz' && currentQuestion ? (
            <div className="space-y-4">
              {/* Quiz top bar: depth + style + progress */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-slate-700 dark:text-slate-200">
                  سؤال {qIdx + 1} من {questions.length}
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-lg p-0.5 text-[11px] font-semibold">
                    <button
                      type="button"
                      onClick={() => {
                        setAnswerStyle('pick');
                        setAnsweredFeedback(null);
                        setSelectedOption(null);
                      }}
                      disabled={Boolean(answeredFeedback)}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-md ${
                        answerStyle === 'pick'
                          ? 'bg-white dark:bg-slate-900 text-sky-700 dark:text-sky-300 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <ListChecks className="w-3 h-3" />
                      <span>اختيار</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAnswerStyle('type');
                        setTypedAnswer('');
                      }}
                      disabled={Boolean(answeredFeedback)}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-md ${
                        answerStyle === 'type'
                          ? 'bg-white dark:bg-slate-900 text-sky-700 dark:text-sky-300 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <Keyboard className="w-3 h-3" />
                      <span>كتابة</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => startQuiz(quizDepth === 'quick' ? 'full' : 'quick')}
                    className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:border-sky-500"
                    title="تبديل عمق الاختبار"
                  >
                    {quizDepth === 'quick' ? 'التبديل إلى شامل' : 'التبديل إلى سريع'}
                  </button>
                </div>
              </div>

              <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-sky-600 transition-all duration-300"
                  style={{ width: `${Math.round(((qIdx + 1) / questions.length) * 100)}%` }}
                />
              </div>

              {/* Question Card */}
              <div className="p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 text-center space-y-3">
                <p className="text-xs font-semibold text-sky-700 dark:text-sky-300">
                  {currentQuestion.promptTitle}
                </p>
                <div className="flex items-center justify-center gap-2.5 flex-wrap">
                  <span
                    dir="ltr"
                    className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-50"
                  >
                    {currentQuestion.promptHighlight}
                  </span>
                  <PronounceButton
                    text={currentQuestion.verb.infinitive}
                    settings={settings}
                    size="sm"
                    label="نطق المصدر"
                  />
                </div>
                {currentQuestion.promptSubtitle ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {currentQuestion.promptSubtitle}
                  </p>
                ) : null}
              </div>

              {/* Answer Controls */}
              {answerStyle === 'pick' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {currentQuestion.options.map((opt) => {
                    const isPicked = selectedOption === opt;
                    const isCorrectOpt =
                      opt.trim().toLowerCase() ===
                      currentQuestion.expectedAnswer.trim().toLowerCase();

                    let btnClass =
                      'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-sky-500 hover:bg-sky-50/50 dark:hover:bg-sky-950/30';
                    if (answeredFeedback) {
                      if (isCorrectOpt) {
                        btnClass =
                          'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-900 dark:text-emerald-200';
                      } else if (isPicked) {
                        btnClass =
                          'bg-rose-50 dark:bg-rose-950/50 border-rose-500 text-rose-900 dark:text-rose-200';
                      } else {
                        btnClass =
                          'bg-white/60 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500';
                      }
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={Boolean(answeredFeedback)}
                        onClick={() => evaluateChoice(opt)}
                        className={`px-4 py-3 rounded-xl border text-sm font-bold transition-colors flex items-center justify-between gap-2 ${btnClass}`}
                      >
                        <span dir={currentQuestion.kind === 'meaning' ? 'rtl' : 'ltr'}>
                          {opt}
                        </span>
                        {answeredFeedback && isCorrectOpt ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        ) : answeredFeedback && isPicked ? (
                          <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <input
                      ref={inputRef}
                      type="text"
                      dir={currentQuestion.kind === 'meaning' ? 'rtl' : 'ltr'}
                      disabled={Boolean(answeredFeedback)}
                      value={typedAnswer}
                      onChange={(e) => setTypedAnswer(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          if (answeredFeedback) handleNextQuestion();
                          else evaluateTyped();
                        }
                      }}
                      placeholder={
                        currentQuestion.kind === 'meaning'
                          ? 'اكتب معنى الفعل بالعربية...'
                          : 'اكتب التصريف الألماني...'
                      }
                      className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                    />
                    <button
                      type="button"
                      disabled={Boolean(answeredFeedback) || !typedAnswer.trim()}
                      onClick={evaluateTyped}
                      className="px-4 py-2.5 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-xs font-bold disabled:opacity-50"
                    >
                      تحقق
                    </button>
                  </div>
                  {currentQuestion.kind !== 'meaning' ? (
                    <div className="flex flex-wrap items-center gap-1.5">
                      {GERMAN_QUICK_CHARS.map((ch) => (
                        <button
                          key={ch}
                          type="button"
                          disabled={Boolean(answeredFeedback)}
                          onClick={() => insertQuickChar(ch)}
                          className="w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-sky-500 text-xs font-bold text-slate-700 dark:text-slate-200"
                        >
                          {ch}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              )}

              {/* Feedback */}
              {answeredFeedback ? (
                <div
                  className={`p-4 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${
                    answeredFeedback.isCorrect
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                      : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200'
                  }`}
                >
                  <div className="space-y-0.5">
                    <div className="text-sm font-bold flex items-center gap-1.5">
                      {answeredFeedback.isCorrect ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>إجابة صحيحة!</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4 text-rose-600" />
                          <span>إجابة غير صحيحة</span>
                        </>
                      )}
                    </div>
                    <p className="text-xs opacity-90">{currentQuestion.explanationAr}</p>
                  </div>
                  {currentQuestion.kind !== 'meaning' ? (
                    <PronounceButton
                      text={`${currentQuestion.speechPrefix ? `${currentQuestion.speechPrefix} ` : ''}${currentQuestion.expectedAnswer}`}
                      settings={settings}
                      size="sm"
                      label="استماع"
                    />
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : phase === 'summary' ? (
            <div className="space-y-4">
              <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-emerald-50/70 via-white to-sky-50/70 dark:from-emerald-950/30 dark:via-slate-900 dark:to-sky-950/20 text-center space-y-2">
                <Award className="w-10 h-10 text-emerald-600 mx-auto" />
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-slate-100">
                  أنهيت اختبار أفعال اليوم!
                </h3>
                <p className="text-2xl font-black text-emerald-700 dark:text-emerald-300">
                  {summaryStats.correctCount} / {summaryStats.total} ({summaryStats.pct}%)
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  شملت الجلسة {verbs.length} فعلًا من القائمة والجمل المستخرجة.
                </p>
              </div>

              {summaryStats.wrongVerbs.length > 0 ? (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-rose-700 dark:text-rose-300">
                    أفعال تحتاج لمراجعة إضافية ({summaryStats.wrongVerbs.length}):
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {summaryStats.wrongVerbs.map((v) => (
                      <div
                        key={v.key}
                        className="p-3 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50/50 dark:bg-rose-950/25 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div dir="ltr" className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                            {v.infinitive}
                          </div>
                          <div className="text-xs text-slate-600 dark:text-slate-400 truncate">
                            {v.arabicMeaning || '—'}
                          </div>
                        </div>
                        <PronounceButton
                          text={v.infinitive}
                          settings={settings}
                          size="sm"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/30 text-center text-xs font-bold text-emerald-800 dark:text-emerald-300">
                  ممتاز! أجبت على جميع أفعال اليوم بشكل صحيح.
                </div>
              )}
            </div>
          ) : null}
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-5 pt-3 safe-modal-footer border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 flex flex-wrap items-center justify-between gap-2">
          {phase === 'learn' && verbs.length > 0 ? (
            <>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={learnIdx === 0}
                  onClick={() => {
                    stopSpeech();
                    setLearnIdx((i) => Math.max(0, i - 1));
                  }}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 disabled:opacity-40"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                  <span>السابق</span>
                </button>
                <button
                  type="button"
                  disabled={learnIdx + 1 >= verbs.length}
                  onClick={() => {
                    stopSpeech();
                    setLearnIdx((i) => Math.min(verbs.length - 1, i + 1));
                  }}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 disabled:opacity-40"
                >
                  <span>التالي</span>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => startQuiz('full')}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold rounded-lg border border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 hover:border-sky-500"
                >
                  <span>اختبار شامل</span>
                </button>
                <button
                  type="button"
                  onClick={() => startQuiz('quick')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg"
                >
                  <GraduationCap className="w-4 h-4" />
                  <span>ابدأ اختبار الأفعال ({verbs.length})</span>
                </button>
              </div>
            </>
          ) : phase === 'quiz' ? (
            <>
              <button
                type="button"
                onClick={() => {
                  stopSpeech();
                  setPhase('learn');
                }}
                className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200"
              >
                العودة للتعلم
              </button>
              {answeredFeedback ? (
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-bold text-white bg-sky-700 hover:bg-sky-800 rounded-lg"
                >
                  <span>{qIdx + 1 >= questions.length ? 'عرض النتيجة' : 'السؤال التالي'}</span>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
              ) : (
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  اختر أو اكتب الإجابة للمتابعة
                </span>
              )}
            </>
          ) : phase === 'summary' ? (
            <>
              <button
                type="button"
                onClick={() => {
                  stopSpeech();
                  setPhase('learn');
                }}
                className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200"
              >
                العودة للتعلم
              </button>
              <div className="flex flex-wrap items-center gap-2">
                {summaryStats.wrongVerbs.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => startQuiz('full', summaryStats.wrongVerbKeySet)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>إعادة الأخطاء ({summaryStats.wrongVerbs.length})</span>
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => startQuiz(quizDepth)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-sky-700 hover:bg-sky-800 rounded-lg"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>إعادة الاختبار</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopSpeech();
                    onClose();
                  }}
                  className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                >
                  إغلاق
                </button>
              </div>
            </>
          ) : (
            <div className="w-full flex justify-end">
              <button
                type="button"
                onClick={() => {
                  stopSpeech();
                  onClose();
                }}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200"
              >
                إغلاق
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
