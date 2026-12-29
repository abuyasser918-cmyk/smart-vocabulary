import type { LearningState, Meaning, VerbConjugation, Word, WordWithDetails } from '../types/vocab';

export type QuizModeId =
  | 'true_false'
  | 'write_de'
  | 'write_ar'
  | 'matching'
  | 'listening'
  | 'listening_dictation'
  | 'articles'
  | 'singular_plural'
  | 'fill_blank'
  | 'verb_conjugation'
  | 'picture'
  | 'letter_scramble'
  | 'sentence_writing'
  | 'grammar_cases'
  | 'flashcards'
  | 'integrated'
  | 'mixed';

export type MasterableQuizModeId = Exclude<QuizModeId, 'mixed' | 'integrated'>;

export type AnswerStylePreference = 'choice' | 'type' | 'both';

export interface QuizModeMeta {
  id: QuizModeId;
  title: string;
  description: string;
  supportsStyleToggle?: boolean;
}

export const QUIZ_MODES_META: QuizModeMeta[] = [
  {
    id: 'integrated',
    title: 'الاختبار المتكامل (دورة كاملة)',
    description: 'تختبر كل كلمة في جميع الاختبارات المناسبة لها ضمن جلسة واحدة متسلسلة مع تقييم موحّد نهائي (FSRS)',
  },
  {
    id: 'flashcards',
    title: 'البطاقات التعليمية',
    description: 'عرض المعنى العربي والصورة ثم استرجاع الكلمة الألمانية وكشف الإجابة وتقييم التذكر',
  },
  {
    id: 'true_false',
    title: 'صح أو خطأ',
    description: 'تحديد صحة الكلمة الألمانية وترجمتها العربية',
  },
  {
    id: 'write_de',
    title: 'الكتابة بالألمانية',
    description: 'عرض المعنى العربي وكتابة الكلمة الألمانية',
  },
  {
    id: 'write_ar',
    title: 'الكتابة بالعربية',
    description: 'عرض الكلمة الألمانية وكتابة معناها بالعربية',
  },
  {
    id: 'matching',
    title: 'المطابقة',
    description: 'ربط الكلمات الألمانية بمعانيها العربية',
  },
  {
    id: 'listening',
    title: 'الاستماع',
    description: 'سماع الكلمة وكتابتها أو اختيار معناها',
    supportsStyleToggle: true,
  },
  {
    id: 'listening_dictation',
    title: 'استماع الكلمة (ألماني + عربي)',
    description: 'سماع الكلمة وكتابتها بالألمانية مع ترجمتها بالعربية',
  },
  {
    id: 'articles',
    title: 'أدوات التعريف',
    description: 'اختيار أداة التعريف المناسبة der أو die أو das',
  },
  {
    id: 'singular_plural',
    title: 'المفرد والجمع',
    description: 'كتابة أو اختيار صيغة الجمع أو المفرد للأسماء',
    supportsStyleToggle: true,
  },
  {
    id: 'fill_blank',
    title: 'إكمال الفراغ',
    description: 'وضع الكلمة المناسبة داخل الجملة الألمانية',
    supportsStyleToggle: true,
  },
  {
    id: 'sentence_writing',
    title: 'تكوين جملة (تصحيح ذكي)',
    description: 'اكتب جملة ألمانية باستخدام الكلمة ويصححها الذكاء الاصطناعي ويشرح الأخطاء',
  },
  {
    id: 'grammar_cases',
    title: 'ممارسة القواعد على الكلمات',
    description: 'اختبار ذكي يوظف كلماتك في جمل ألمانية لممارسة حالات الإعراب (Nominativ / Akkusativ / Dativ / Genitiv) وفق مستواك',
  },
  {
    id: 'verb_conjugation',
    title: 'تصريف الأفعال',
    description: 'كتابة التصريف المناسب للضمير والزمن المطلوب',
  },
  {
    id: 'picture',
    title: 'الاختبار بالصور',
    description: 'تحديد الكلمة المناسبة للصورة المعروضة',
  },
  {
    id: 'letter_scramble',
    title: 'ترتيب الحروف',
    description: 'ترتيب الحروف المبعثرة لتكوين الكلمة الصحيحة',
  },
  {
    id: 'mixed',
    title: 'الاختبار المختلط',
    description: 'الجمع بين جميع الأنماط المتاحة في جلسة واحدة',
  },
];

export interface MeaningUnit {
  word: Word;
  meaning: Meaning;
  learningState?: LearningState;
  conjugations: VerbConjugation[];
}

export interface MatchingPair {
  id: string;
  wordId: string;
  meaningId: string;
  germanText: string;
  arabicText: string;
  speechText: string;
}

export interface LetterTile {
  id: string;
  char: string;
}

export type QuizQuestion =
  | {
      id: string;
      kind: 'true_false';
      unit: MeaningUnit;
      shownArabic: string;
      isTruePair: boolean;
    }
  | {
      id: string;
      kind: 'write_de';
      unit: MeaningUnit;
      expectedGerman: string;
    }
  | {
      id: string;
      kind: 'write_ar';
      unit: MeaningUnit;
      acceptedArabic: string[];
    }
  | {
      id: string;
      kind: 'matching';
      unit: MeaningUnit;
      pairs: MatchingPair[];
      shuffledArabic: Array<{ pairId: string; text: string }>;
    }
  | {
      id: string;
      kind: 'listening';
      unit: MeaningUnit;
      subType: 'type_de' | 'choose_ar';
      options?: string[];
      expectedGerman: string;
      correctArabic: string;
    }
  | {
      id: string;
      kind: 'listening_dictation';
      unit: MeaningUnit;
      expectedGerman: string;
      acceptedArabic: string[];
    }
  | {
      id: string;
      kind: 'articles';
      unit: MeaningUnit;
      expectedArticle: 'der' | 'die' | 'das' | 'die (Pl.)';
      options: Array<'der' | 'die' | 'das' | 'die (Pl.)'>;
    }
  | {
      id: string;
      kind: 'singular_plural';
      unit: MeaningUnit;
      askTarget: 'plural' | 'singular';
      promptText: string;
      expectedAnswer: string;
      subType: 'type' | 'choice';
      options?: string[];
    }
  | {
      id: string;
      kind: 'fill_blank';
      unit: MeaningUnit;
      maskedSentence: string;
      expectedToken: string;
      subType: 'type' | 'choice';
      options?: string[];
    }
  | {
      id: string;
      kind: 'verb_conjugation';
      unit: MeaningUnit;
      infinitive: string;
      contextualMeaning: string;
      tense: string;
      pronounKey: string;
      pronounDisplay: string;
      expectedForm: string;
    }
  | {
      id: string;
      kind: 'picture';
      unit: MeaningUnit;
      imageUrl: string;
      expectedWordId: string;
      options: Array<{ wordId: string; label: string; arabicHint: string }>;
    }
  | {
      id: string;
      kind: 'letter_scramble';
      unit: MeaningUnit;
      targetWord: string;
      tiles: LetterTile[];
    }
  | {
      id: string;
      kind: 'sentence_writing';
      unit: MeaningUnit;
    }
  | {
      id: string;
      kind: 'grammar_cases';
      unit: MeaningUnit;
      level: string;
      grammaticalCase: 'Nominativ' | 'Akkusativ' | 'Dativ' | 'Genitiv';
      caseArabicLabel: string;
      grammarTopicArabic: string;
      promptArabic: string;
      sentenceWithBlank: string;
      options: string[];
      correctIndex: number;
      fullCorrectSentence: string;
      arabicSentenceTranslation: string;
      explanationArabic: string;
    }
  | {
      id: string;
      kind: 'flashcards';
      unit: MeaningUnit;
    };

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function normalizeGermanAnswer(raw: string): string {
  return raw
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/^(der|die|das)\s+/i, '')
    .toLowerCase();
}

export function isGermanAnswerCorrect(userInput: string, expected: string): {
  correct: boolean;
  exactCase: boolean;
} {
  const cleanUser = userInput.trim().replace(/\s+/g, ' ');
  const cleanExpected = expected.trim().replace(/\s+/g, ' ');
  if (!cleanUser) return { correct: false, exactCase: false };

  if (cleanUser === cleanExpected) {
    return { correct: true, exactCase: true };
  }

  const normUser = normalizeGermanAnswer(cleanUser);
  const normExpected = normalizeGermanAnswer(cleanExpected);
  if (normUser === normExpected) {
    return { correct: true, exactCase: cleanUser.toLowerCase() === cleanExpected.toLowerCase() };
  }
  return { correct: false, exactCase: false };
}

export function normalizeArabicText(raw: string): string {
  return raw
    .trim()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/[.,،؛:?؟!"'()[\]{}\-_/\\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export function isArabicAnswerCorrect(userInput: string, acceptedVariants: string[]): boolean {
  const normUser = normalizeArabicText(userInput);
  if (!normUser) return false;
  const userWithoutAl = normUser.replace(/^ال/, '');

  for (const variant of acceptedVariants) {
    const parts = variant
      .split(/[،,/؛;\n]+/)
      .map((p) => normalizeArabicText(p))
      .filter(Boolean);
    const full = normalizeArabicText(variant);
    if (full && !parts.includes(full)) parts.push(full);

    for (const candidate of parts) {
      if (normUser === candidate) return true;
      const candWithoutAl = candidate.replace(/^ال/, '');
      if (userWithoutAl.length >= 2 && userWithoutAl === candWithoutAl) return true;
    }
  }
  return false;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const SEPARABLE_PREFIXES = [
  'zurück', 'zusammen', 'vorbei', 'weiter', 'heraus', 'herein', 'hinaus',
  'hinein', 'entlang', 'entgegen', 'gegenüber', 'auf', 'aus', 'ein', 'ab',
  'an', 'bei', 'durch', 'fern', 'fest', 'fort', 'heim', 'her', 'hin',
  'los', 'mit', 'nach', 'nieder', 'um', 'unter', 'vor', 'weg', 'weiter',
  'wieder', 'zu',
];

export function extractBlankInSentence(
  sentence: string,
  word: Word
): { maskedSentence: string; expectedToken: string } | null {
  const cleanSentence = sentence.trim();
  if (!cleanSentence) return null;

  const candidates = Array.from(
    new Set(
      [word.germanWord, word.singular, word.plural, word.baseWord]
        .map((s) => s.trim())
        .filter((s) => s.length >= 2)
    )
  ).sort((a, b) => b.length - a.length);

  for (const cand of candidates) {
    const regex = new RegExp(`(?<![\\p{L}\\p{N}])(${escapeRegExp(cand)})(?![\\p{L}\\p{N}])`, 'iu');
    const match = regex.exec(cleanSentence);
    if (match && match[1]) {
      const masked = cleanSentence.replace(regex, '________');
      if (masked !== cleanSentence) {
        return { maskedSentence: masked, expectedToken: match[1] };
      }
    }
  }

  // Fallback for inflected verbs/adjectives: try matching a 4+ char root token in sentence
  const baseLower = (word.baseWord || word.germanWord).trim().toLowerCase();
  let stem = baseLower.replace(/(en|n)$/i, '');
  if (word.partOfSpeech === 'فعل') {
    for (const pref of SEPARABLE_PREFIXES) {
      if (baseLower.startsWith(pref) && baseLower.length > pref.length + 3) {
        const innerStem = baseLower.slice(pref.length).replace(/(en|n)$/i, '');
        if (innerStem.length >= 3) {
          const sepRegex = new RegExp(
            `(?<![\\p{L}\\p{N}])(${escapeRegExp(innerStem)}[\\p{L}]{0,5})(?![\\p{L}\\p{N}])`,
            'iu'
          );
          const sepMatch = sepRegex.exec(cleanSentence);
          if (sepMatch && sepMatch[1]) {
            return {
              maskedSentence: cleanSentence.replace(sepRegex, '________'),
              expectedToken: sepMatch[1],
            };
          }
        }
      }
    }
  }

  if (stem.length >= 4) {
    const stemRegex = new RegExp(
      `(?<![\\p{L}\\p{N}])(${escapeRegExp(stem)}[\\p{L}]{0,5})(?![\\p{L}\\p{N}])`,
      'iu'
    );
    const stemMatch = stemRegex.exec(cleanSentence);
    if (stemMatch && stemMatch[1]) {
      return {
        maskedSentence: cleanSentence.replace(stemRegex, '________'),
        expectedToken: stemMatch[1],
      };
    }
  }

  return null;
}

export function flattenWordUnits(items: WordWithDetails[]): MeaningUnit[] {
  const units: MeaningUnit[] = [];
  for (const item of items) {
    for (const m of item.meanings) {
      const conjs = (m.verbConjugationIds || [])
        .map((id) => item.conjugations[id])
        .filter((c): c is VerbConjugation => Boolean(c));
      units.push({
        word: item.word,
        meaning: m,
        learningState: item.learningStates[m.id],
        conjugations: conjs,
      });
    }
  }
  return units;
}

const PRONOUN_LABELS: Array<{ key: keyof VerbConjugation['tenses']['Präsens']; label: string }> = [
  { key: 'ich', label: 'ich' },
  { key: 'du', label: 'du' },
  { key: 'er', label: 'er' },
  { key: 'sie', label: 'sie (هي)' },
  { key: 'es', label: 'es' },
  { key: 'wir', label: 'wir' },
  { key: 'ihr', label: 'ihr' },
  { key: 'sie_pl', label: 'sie (هم)' },
  { key: 'Sie', label: 'Sie (حضرتك)' },
];

const TENSE_KEYS: Array<keyof VerbConjugation['tenses']> = [
  'Präsens',
  'Präteritum',
  'Perfekt',
  'Plusquamperfekt',
  'Futur I',
  'Futur II',
];

function extractConjugationSlots(unit: MeaningUnit) {
  const slots: Array<{
    conj: VerbConjugation;
    tense: keyof VerbConjugation['tenses'];
    pronounKey: string;
    pronounDisplay: string;
    expectedForm: string;
  }> = [];

  for (const conj of unit.conjugations) {
    for (const tense of TENSE_KEYS) {
      const forms = conj.tenses?.[tense];
      if (!forms) continue;
      for (const p of PRONOUN_LABELS) {
        const val = (forms[p.key] || '').trim();
        if (val) {
          slots.push({
            conj,
            tense,
            pronounKey: p.key,
            pronounDisplay: p.label,
            expectedForm: val,
          });
        }
      }
    }
  }
  return slots;
}

function hasValidSingularPlural(word: Word): { singular: string; plural: string } | null {
  if (word.partOfSpeech !== 'اسم') return null;
  const singular = (word.singular || word.germanWord).trim();
  const plural = (word.plural || '').trim();
  if (!singular || !plural || plural === '-' || plural === '—') return null;
  if (singular.toLowerCase() === plural.toLowerCase()) return null;
  return { singular, plural };
}

function hasScrambleLetters(word: Word): boolean {
  const lettersOnly = word.germanWord.replace(/\s+/g, '');
  return lettersOnly.length >= 2 && lettersOnly.length <= 28;
}

export function getModeEligibility(
  mode: QuizModeId,
  units: MeaningUnit[]
): { eligibleCount: number; reasonIfEmpty?: string } {
  if (units.length === 0) {
    return { eligibleCount: 0, reasonIfEmpty: 'لا توجد كلمات في النطاق المحدد.' };
  }

  switch (mode) {
    case 'flashcards':
    case 'write_de':
    case 'write_ar':
    case 'listening':
    case 'listening_dictation':
    case 'sentence_writing':
    case 'grammar_cases':
      return { eligibleCount: units.length };

    case 'true_false':
    case 'matching': {
      const uniqueWords = new Set(units.map((u) => u.word.id));
      if (uniqueWords.size < 2) {
        return { eligibleCount: 0, reasonIfEmpty: 'يتطلب كلمتين مختلفتين على الأقل.' };
      }
      return { eligibleCount: units.length };
    }

    case 'articles': {
      const count = units.filter((u) =>
        ['der', 'die', 'das', 'die (Pl.)'].includes(u.word.article)
      ).length;
      return count > 0
        ? { eligibleCount: count }
        : { eligibleCount: 0, reasonIfEmpty: 'لا توجد أسماء بأدوات تعريف (der/die/das).' };
    }

    case 'singular_plural': {
      const count = units.filter((u) => hasValidSingularPlural(u.word) !== null).length;
      return count > 0
        ? { eligibleCount: count }
        : { eligibleCount: 0, reasonIfEmpty: 'لا توجد أسماء بصيغتي المفرد والجمع.' };
    }

    case 'fill_blank': {
      const count = units.filter(
        (u) => extractBlankInSentence(u.meaning.germanSentence, u.word) !== null
      ).length;
      return count > 0
        ? { eligibleCount: count }
        : { eligibleCount: 0, reasonIfEmpty: 'لا توجد جمل مناسبة لإكمال الفراغ.' };
    }

    case 'verb_conjugation': {
      const count = units.filter((u) => extractConjugationSlots(u).length > 0).length;
      return count > 0
        ? { eligibleCount: count }
        : { eligibleCount: 0, reasonIfEmpty: 'لا توجد أفعال بتصريفات محفوظة.' };
    }

    case 'picture': {
      const withImg = units.filter((u) => Boolean(u.meaning.imageUrl?.trim()));
      if (withImg.length === 0) {
        return { eligibleCount: 0, reasonIfEmpty: 'لا توجد كلمات تحتوي على صور.' };
      }
      if (new Set(units.map((u) => u.word.id)).size < 2) {
        return { eligibleCount: 0, reasonIfEmpty: 'يتطلب كلمتين على الأقل للاختيار.' };
      }
      return { eligibleCount: withImg.length };
    }

    case 'letter_scramble': {
      const count = units.filter((u) => hasScrambleLetters(u.word)).length;
      return count > 0
        ? { eligibleCount: count }
        : { eligibleCount: 0, reasonIfEmpty: 'لا توجد كلمات مناسبة لترتيب الحروف.' };
    }

    case 'integrated':
    case 'mixed':
      return { eligibleCount: units.length };
  }
}

export const MASTERABLE_QUIZ_MODES: MasterableQuizModeId[] = [
  'flashcards',
  'true_false',
  'write_de',
  'write_ar',
  'matching',
  'listening',
  'listening_dictation',
  'articles',
  'singular_plural',
  'fill_blank',
  'sentence_writing',
  'grammar_cases',
  'verb_conjugation',
  'picture',
  'letter_scramble',
];

export function isUnitEligibleForMode(unit: MeaningUnit, mode: MasterableQuizModeId): boolean {
  switch (mode) {
    case 'flashcards':
    case 'true_false':
    case 'write_de':
    case 'write_ar':
    case 'matching':
    case 'listening':
    case 'listening_dictation':
    case 'sentence_writing':
    case 'grammar_cases':
      return true;
    case 'articles':
      return ['der', 'die', 'das', 'die (Pl.)'].includes(unit.word.article);
    case 'singular_plural':
      return hasValidSingularPlural(unit.word) !== null;
    case 'fill_blank':
      return extractBlankInSentence(unit.meaning.germanSentence, unit.word) !== null;
    case 'verb_conjugation':
      return extractConjugationSlots(unit).length > 0;
    case 'picture':
      return Boolean(unit.meaning.imageUrl?.trim());
    case 'letter_scramble':
      return hasScrambleLetters(unit.word);
  }
}

export function getRequiredMasteryModesForMeaning(params: {
  word: Word;
  meaning: Meaning;
  hasConjugations?: boolean;
  poolWordCount?: number;
}): MasterableQuizModeId[] {
  const canPickDistractors =
    params.poolWordCount === undefined || params.poolWordCount >= 2;
  const required: MasterableQuizModeId[] = [
    'flashcards',
    ...(canPickDistractors ? (['true_false'] as MasterableQuizModeId[]) : []),
    'write_de',
    'write_ar',
    ...(canPickDistractors ? (['matching'] as MasterableQuizModeId[]) : []),
    'listening',
    'listening_dictation',
    'sentence_writing',
    'grammar_cases',
  ];

  if (['der', 'die', 'das', 'die (Pl.)'].includes(params.word.article)) {
    required.push('articles');
  }
  if (hasValidSingularPlural(params.word) !== null) {
    required.push('singular_plural');
  }
  if (extractBlankInSentence(params.meaning.germanSentence, params.word) !== null) {
    required.push('fill_blank');
  }
  if (params.hasConjugations ?? (params.meaning.verbConjugationIds?.length ?? 0) > 0) {
    required.push('verb_conjugation');
  }
  if (canPickDistractors && Boolean(params.meaning.imageUrl?.trim())) {
    required.push('picture');
  }
  if (hasScrambleLetters(params.word)) {
    required.push('letter_scramble');
  }

  return required;
}

export function getMeaningMasteryProgress(params: {
  word: Word;
  meaning: Meaning;
  learningState?: LearningState;
  hasConjugations?: boolean;
}): {
  requiredModes: MasterableQuizModeId[];
  passedModes: MasterableQuizModeId[];
  remainingModes: MasterableQuizModeId[];
  passedCount: number;
  totalRequired: number;
  allModesPassed: boolean;
  progressPct: number;
} {
  const requiredModes = getRequiredMasteryModesForMeaning({
    word: params.word,
    meaning: params.meaning,
    hasConjugations: params.hasConjugations,
  });
  const passedSet = new Set(params.learningState?.passedQuizModes ?? []);
  const passedModes = requiredModes.filter((m) => passedSet.has(m));
  const remainingModes = requiredModes.filter((m) => !passedSet.has(m));
  const totalRequired = requiredModes.length;
  const passedCount = passedModes.length;
  return {
    requiredModes,
    passedModes,
    remainingModes,
    passedCount,
    totalRequired,
    allModesPassed: totalRequired > 0 && remainingModes.length === 0,
    progressPct: totalRequired > 0 ? Math.round((passedCount / totalRequired) * 100) : 0,
  };
}

export function buildRetryQuestion(
  question: QuizQuestion,
  allUnits: MeaningUnit[],
  style: AnswerStylePreference
): QuizQuestion {
  const retrySuffix = `_retry_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
  if (question.kind === 'matching') {
    return {
      ...question,
      id: `${question.id}${retrySuffix}`,
      shuffledArabic: shuffleArray(question.pairs.map((p) => ({ pairId: p.id, text: p.arabicText }))),
    };
  }
  if (question.kind === 'grammar_cases') {
    const correctText = question.options[question.correctIndex] ?? '';
    const reshuffled = shuffleArray(question.options);
    const nextCorrectIndex = Math.max(0, reshuffled.indexOf(correctText));
    return {
      ...question,
      id: `${question.id}${retrySuffix}`,
      options: reshuffled,
      correctIndex: nextCorrectIndex,
    };
  }
  const rebuilt = buildQuestionForSingleMode(
    question.kind,
    question.unit,
    allUnits,
    style,
    Math.floor(Math.random() * 100)
  );
  if (rebuilt) return rebuilt;
  return {
    ...question,
    id: `${question.id}${retrySuffix}`,
  };
}

function makeScrambleTiles(wordText: string): LetterTile[] {
  const chars = Array.from(wordText.trim());
  const nonSpaceChars = chars.filter((c) => c !== ' ');
  let shuffled = shuffleArray(nonSpaceChars);
  if (nonSpaceChars.length > 1 && shuffled.join('') === nonSpaceChars.join('')) {
    shuffled = [...nonSpaceChars.slice(1), nonSpaceChars[0]];
  }
  return shuffled.map((char, idx) => ({ id: `tile_${idx}_${char}`, char }));
}

export function buildQuestionForSingleMode(
  mode: Exclude<QuizModeId, 'mixed' | 'integrated' | 'matching' | 'grammar_cases'>,
  unit: MeaningUnit,
  allUnits: MeaningUnit[],
  style: AnswerStylePreference,
  index: number
): QuizQuestion | null {
  const qId = `q_${mode}_${unit.meaning.id}_${index}_${Math.random().toString(36).slice(2, 6)}`;

  switch (mode) {
    case 'flashcards':
      return { id: qId, kind: 'flashcards', unit };

    case 'true_false': {
      const others = allUnits.filter(
        (u) => u.word.id !== unit.word.id && u.meaning.arabicTranslation !== unit.meaning.arabicTranslation
      );
      if (others.length === 0) return null;
      const shouldBeTrue = Math.random() >= 0.5;
      const shownArabic = shouldBeTrue
        ? unit.meaning.arabicTranslation
        : others[Math.floor(Math.random() * others.length)].meaning.arabicTranslation;
      return {
        id: qId,
        kind: 'true_false',
        unit,
        shownArabic,
        isTruePair: shouldBeTrue,
      };
    }

    case 'write_de':
      return {
        id: qId,
        kind: 'write_de',
        unit,
        expectedGerman: unit.word.germanWord,
      };

    case 'write_ar': {
      const allSameWordMeanings = allUnits
        .filter((u) => u.word.id === unit.word.id)
        .map((u) => u.meaning.arabicTranslation);
      return {
        id: qId,
        kind: 'write_ar',
        unit,
        acceptedArabic: Array.from(new Set([unit.meaning.arabicTranslation, ...allSameWordMeanings])),
      };
    }

    case 'listening': {
      const distractorArabic = Array.from(
        new Set(
          allUnits
            .filter((u) => u.word.id !== unit.word.id)
            .map((u) => u.meaning.arabicTranslation)
        )
      ).filter((t) => t !== unit.meaning.arabicTranslation);

      const canChoose = distractorArabic.length >= 1;
      const resolvedSubType: 'type_de' | 'choose_ar' =
        style === 'type'
          ? 'type_de'
          : style === 'choice' && canChoose
          ? 'choose_ar'
          : canChoose && index % 2 === 0
          ? 'choose_ar'
          : 'type_de';

      const options =
        resolvedSubType === 'choose_ar'
          ? shuffleArray([
              unit.meaning.arabicTranslation,
              ...shuffleArray(distractorArabic).slice(0, 3),
            ])
          : undefined;

      return {
        id: qId,
        kind: 'listening',
        unit,
        subType: resolvedSubType,
        options,
        expectedGerman: unit.word.germanWord,
        correctArabic: unit.meaning.arabicTranslation,
      };
    }

    case 'listening_dictation': {
      const allSameWordMeanings = allUnits
        .filter((u) => u.word.id === unit.word.id)
        .map((u) => u.meaning.arabicTranslation);
      return {
        id: qId,
        kind: 'listening_dictation',
        unit,
        expectedGerman: unit.word.germanWord,
        acceptedArabic: Array.from(
          new Set([unit.meaning.arabicTranslation, ...allSameWordMeanings])
        ),
      };
    }

    case 'articles': {
      if (!['der', 'die', 'das', 'die (Pl.)'].includes(unit.word.article)) return null;
      return {
        id: qId,
        kind: 'articles',
        unit,
        expectedArticle: unit.word.article as 'der' | 'die' | 'das' | 'die (Pl.)',
        options: ['der', 'die', 'das', 'die (Pl.)'],
      };
    }

    case 'singular_plural': {
      const sp = hasValidSingularPlural(unit.word);
      if (!sp) return null;
      const askTarget: 'plural' | 'singular' = index % 2 === 0 ? 'plural' : 'singular';
      const expectedAnswer = askTarget === 'plural' ? sp.plural : sp.singular;
      const promptText =
        askTarget === 'plural'
          ? `${unit.word.article && unit.word.article !== 'die (Pl.)' ? `${unit.word.article} ` : ''}${sp.singular}`
          : `die ${sp.plural}`;

      const otherFormPool = Array.from(
        new Set(
          allUnits
            .filter((u) => u.word.id !== unit.word.id)
            .map((u) => {
              const otherSp = hasValidSingularPlural(u.word);
              return otherSp ? (askTarget === 'plural' ? otherSp.plural : otherSp.singular) : '';
            })
            .filter((x) => x && x.toLowerCase() !== expectedAnswer.toLowerCase())
        )
      );

      const canChoice = otherFormPool.length >= 1;
      const resolvedSubType: 'type' | 'choice' =
        style === 'type'
          ? 'type'
          : style === 'choice' && canChoice
          ? 'choice'
          : canChoice && index % 2 === 1
          ? 'choice'
          : 'type';

      return {
        id: qId,
        kind: 'singular_plural',
        unit,
        askTarget,
        promptText,
        expectedAnswer,
        subType: resolvedSubType,
        options:
          resolvedSubType === 'choice'
            ? shuffleArray([expectedAnswer, ...shuffleArray(otherFormPool).slice(0, 3)])
            : undefined,
      };
    }

    case 'fill_blank': {
      const blanked = extractBlankInSentence(unit.meaning.germanSentence, unit.word);
      if (!blanked) return null;
      const distractorTokens = Array.from(
        new Set(
          allUnits
            .filter((u) => u.word.id !== unit.word.id)
            .map((u) => u.word.germanWord)
            .filter((w) => w.toLowerCase() !== blanked.expectedToken.toLowerCase())
        )
      );
      const canChoice = distractorTokens.length >= 1;
      const resolvedSubType: 'type' | 'choice' =
        style === 'type'
          ? 'type'
          : style === 'choice' && canChoice
          ? 'choice'
          : canChoice
          ? 'choice'
          : 'type';

      return {
        id: qId,
        kind: 'fill_blank',
        unit,
        maskedSentence: blanked.maskedSentence,
        expectedToken: blanked.expectedToken,
        subType: resolvedSubType,
        options:
          resolvedSubType === 'choice'
            ? shuffleArray([blanked.expectedToken, ...shuffleArray(distractorTokens).slice(0, 3)])
            : undefined,
      };
    }

    case 'verb_conjugation': {
      const slots = extractConjugationSlots(unit);
      if (slots.length === 0) return null;
      // Prefer Präsens / Präteritum / Perfekt frequently while mixing others
      const preferred = slots.filter((s) => ['Präsens', 'Präteritum', 'Perfekt'].includes(s.tense));
      const pool = preferred.length > 0 && Math.random() < 0.75 ? preferred : slots;
      const picked = pool[Math.floor(Math.random() * pool.length)];
      return {
        id: qId,
        kind: 'verb_conjugation',
        unit,
        infinitive: picked.conj.infinitive,
        contextualMeaning: picked.conj.contextualMeaning,
        tense: picked.tense,
        pronounKey: picked.pronounKey,
        pronounDisplay: picked.pronounDisplay,
        expectedForm: picked.expectedForm,
      };
    }

    case 'picture': {
      const imgUrl = unit.meaning.imageUrl?.trim();
      if (!imgUrl) return null;
      const otherWords = shuffleArray(
        Array.from(
          new Map(
            allUnits
              .filter((u) => u.word.id !== unit.word.id)
              .map((u) => [
                u.word.id,
                {
                  wordId: u.word.id,
                  label: `${u.word.article ? `${u.word.article} ` : ''}${u.word.germanWord}`,
                  arabicHint: u.meaning.arabicTranslation,
                },
              ])
          ).values()
        )
      ).slice(0, 3);

      if (otherWords.length === 0) return null;

      return {
        id: qId,
        kind: 'picture',
        unit,
        imageUrl: imgUrl,
        expectedWordId: unit.word.id,
        options: shuffleArray([
          {
            wordId: unit.word.id,
            label: `${unit.word.article ? `${unit.word.article} ` : ''}${unit.word.germanWord}`,
            arabicHint: unit.meaning.arabicTranslation,
          },
          ...otherWords,
        ]),
      };
    }

    case 'letter_scramble': {
      if (!hasScrambleLetters(unit.word)) return null;
      return {
        id: qId,
        kind: 'letter_scramble',
        unit,
        targetWord: unit.word.germanWord.trim(),
        tiles: makeScrambleTiles(unit.word.germanWord),
      };
    }

    case 'sentence_writing':
      return {
        id: qId,
        kind: 'sentence_writing',
        unit,
      };
  }
}

function buildMatchingQuestions(units: MeaningUnit[], preserveOrder = true): QuizQuestion[] {
  // Deduplicate by word.id AND arabicTranslation so pairs are unambiguous
  const uniqueUnits: MeaningUnit[] = [];
  const seenWords = new Set<string>();
  const seenArabic = new Set<string>();

  const orderedSource = preserveOrder ? units : shuffleArray(units);
  for (const u of orderedSource) {
    const arKey = normalizeArabicText(u.meaning.arabicTranslation);
    if (seenWords.has(u.word.id) || seenArabic.has(arKey)) continue;
    seenWords.add(u.word.id);
    seenArabic.add(arKey);
    uniqueUnits.push(u);
  }

  if (uniqueUnits.length < 2) return [];

  const questions: QuizQuestion[] = [];
  for (let i = 0; i < uniqueUnits.length; i += 5) {
    let chunk = uniqueUnits.slice(i, i + 5);
    if (chunk.length === 1 && uniqueUnits.length >= 3) {
      // Avoid 1-item final chunk by pulling one previous item
      chunk = uniqueUnits.slice(Math.max(0, uniqueUnits.length - 2));
    }
    if (chunk.length < 2) continue;

    const pairs: MatchingPair[] = chunk.map((u) => ({
      id: `pair_${u.meaning.id}`,
      wordId: u.word.id,
      meaningId: u.meaning.id,
      germanText: `${u.word.article ? `${u.word.article} ` : ''}${u.word.germanWord}`,
      arabicText: u.meaning.arabicTranslation,
      speechText: `${u.word.article ? `${u.word.article} ` : ''}${u.word.germanWord}`,
    }));

    questions.push({
      id: `q_matching_${i}`,
      kind: 'matching',
      unit: chunk[0],
      pairs,
      shuffledArabic: shuffleArray(pairs.map((p) => ({ pairId: p.id, text: p.arabicText }))),
    });
  }
  return questions;
}

export function buildMatchingQuestionForUnit(
  targetUnit: MeaningUnit,
  allUnits: MeaningUnit[],
  maxPairs = 4
): QuizQuestion | null {
  const seenWordIds = new Set<string>([targetUnit.word.id]);
  const chosen: MeaningUnit[] = [targetUnit];

  const candidates = shuffleArray(
    allUnits.filter(
      (u) =>
        u.word.id !== targetUnit.word.id &&
        u.meaning.arabicTranslation.trim() !== targetUnit.meaning.arabicTranslation.trim()
    )
  );

  for (const cand of candidates) {
    if (chosen.length >= maxPairs) break;
    if (seenWordIds.has(cand.word.id)) continue;
    seenWordIds.add(cand.word.id);
    chosen.push(cand);
  }

  if (chosen.length < 2) return null;

  const shuffledChunk = shuffleArray(chosen);
  const pairs: MatchingPair[] = shuffledChunk.map((u) => ({
    id: `pair_${u.meaning.id}`,
    wordId: u.word.id,
    meaningId: u.meaning.id,
    germanText: `${u.word.article ? `${u.word.article} ` : ''}${u.word.germanWord}`,
    arabicText: u.meaning.arabicTranslation,
    speechText: `${u.word.article ? `${u.word.article} ` : ''}${u.word.germanWord}`,
  }));

  return {
    id: `q_matching_int_${targetUnit.meaning.id}_${Date.now().toString(36)}`,
    kind: 'matching',
    unit: targetUnit,
    pairs,
    shuffledArabic: shuffleArray(pairs.map((p) => ({ pairId: p.id, text: p.arabicText }))),
  };
}

export function buildQuizSession(params: {
  mode: QuizModeId;
  items: WordWithDetails[];
  allItemsForDistractors?: WordWithDetails[];
  stylePreference?: AnswerStylePreference;
  maxQuestions?: number;
  preserveOrder?: boolean;
}): QuizQuestion[] {
  const units = flattenWordUnits(params.items);
  if (units.length === 0) return [];
  const distractorUnits =
    params.allItemsForDistractors && params.allItemsForDistractors.length > 0
      ? flattenWordUnits(params.allItemsForDistractors)
      : units;

  const style = params.stylePreference ?? 'both';
  const cap = params.maxQuestions ?? 20;
  const preserveOrder = params.preserveOrder ?? true;
  const orderedUnits = preserveOrder ? units : shuffleArray(units);

  if (params.mode === 'matching') {
    return buildMatchingQuestions(
      orderedUnits.slice(0, Math.max(cap * 5, 10)),
      preserveOrder
    ).slice(0, cap);
  }

  if (params.mode === 'grammar_cases' || params.mode === 'integrated') {
    // Generated dynamically inside StudyQuizModal
    return [];
  }

  if (params.mode !== 'mixed') {
    const list: QuizQuestion[] = [];
    for (let i = 0; i < orderedUnits.length && list.length < cap; i += 1) {
      const q = buildQuestionForSingleMode(
        params.mode,
        orderedUnits[i],
        distractorUnits,
        style,
        i
      );
      if (q) list.push(q);
    }
    return list;
  }

  // Mixed mode: rotate across all eligible sub-modes so every session showcases variety
  const singleModes: Array<Exclude<QuizModeId, 'mixed' | 'integrated' | 'matching' | 'grammar_cases'>> = [
    'true_false',
    'write_de',
    'write_ar',
    'listening',
    'listening_dictation',
    'articles',
    'singular_plural',
    'fill_blank',
    'verb_conjugation',
    'picture',
    'letter_scramble',
    'flashcards',
  ];

  const questions: QuizQuestion[] = [];
  let modeCursor = 0;

  for (let i = 0; i < orderedUnits.length && questions.length < cap; i += 1) {
    const unit = orderedUnits[i];
    const eligibleForUnit = singleModes.filter((m) => isUnitEligibleForMode(unit, m));
    if (eligibleForUnit.length === 0) continue;

    // Try eligible modes starting at cursor using full distractor pool
    let built: QuizQuestion | null = null;
    for (let offset = 0; offset < eligibleForUnit.length; offset += 1) {
      const candidateMode = eligibleForUnit[(modeCursor + offset) % eligibleForUnit.length];
      built = buildQuestionForSingleMode(candidateMode, unit, distractorUnits, style, i);
      if (built) {
        modeCursor += offset + 1;
        break;
      }
    }
    if (built) questions.push(built);
  }

  // Insert one matching round in the middle if at least 3 distinct words exist
  const matchingRounds = buildMatchingQuestions(orderedUnits.slice(0, 5), preserveOrder);
  if (matchingRounds.length > 0 && questions.length >= 2) {
    const insertAt = Math.min(2, questions.length);
    questions.splice(insertAt, 0, matchingRounds[0]);
  }

  return questions.slice(0, cap);
}

export function checkVerbConjugationAnswer(
  userInput: string,
  expectedForm: string,
  pronounKey: string
): boolean {
  const cleanUser = userInput.trim().replace(/\s+/g, ' ').toLowerCase();
  const cleanExpected = expectedForm.trim().replace(/\s+/g, ' ').toLowerCase();
  if (!cleanUser) return false;
  if (cleanUser === cleanExpected) return true;

  const pronounBase = pronounKey === 'sie_pl' ? 'sie' : pronounKey.toLowerCase();
  const strippedUser = cleanUser.replace(new RegExp(`^${pronounBase}\\s+`, 'i'), '').trim();
  const strippedExpected = cleanExpected.replace(new RegExp(`^${pronounBase}\\s+`, 'i'), '').trim();
  return strippedUser === strippedExpected;
}

export function selectUnitsForWordGrammarPractice(params: {
  items: WordWithDetails[];
  maxQuestions?: number;
  preserveOrder?: boolean;
}): MeaningUnit[] {
  const units = flattenWordUnits(params.items);
  if (units.length === 0) return [];
  const cap = Math.max(1, Math.min(15, params.maxQuestions ?? 12));
  const ordered = (params.preserveOrder ?? true) ? units : shuffleArray(units);

  const selected: MeaningUnit[] = [];
  const seenWords = new Set<string>();
  for (const u of ordered) {
    if (selected.length >= cap) break;
    if (seenWords.has(u.word.id)) continue;
    seenWords.add(u.word.id);
    selected.push(u);
  }
  if (selected.length < cap) {
    const selectedMeanings = new Set(selected.map((s) => s.meaning.id));
    for (const u of ordered) {
      if (selected.length >= cap) break;
      if (selectedMeanings.has(u.meaning.id)) continue;
      selectedMeanings.add(u.meaning.id);
      selected.push(u);
    }
  }
  return selected;
}

export function mapGeneratedGrammarPracticeToQuestions(params: {
  level: string;
  generated: Array<{
    id: string;
    wordId: string;
    meaningId: string;
    grammaticalCase: 'Nominativ' | 'Akkusativ' | 'Dativ' | 'Genitiv';
    caseArabicLabel: string;
    grammarTopicArabic: string;
    promptArabic: string;
    sentenceWithBlank: string;
    options: string[];
    correctIndex: number;
    fullCorrectSentence: string;
    arabicSentenceTranslation: string;
    explanationArabic: string;
  }>;
  units: MeaningUnit[];
}): QuizQuestion[] {
  const unitByMeaningId = new Map(params.units.map((u) => [u.meaning.id, u]));
  const unitByWordId = new Map(params.units.map((u) => [u.word.id, u]));
  const unitOrderByMeaningId = new Map(params.units.map((u, idx) => [u.meaning.id, idx]));

  const out: QuizQuestion[] = [];
  for (let i = 0; i < params.generated.length; i += 1) {
    const g = params.generated[i];
    const unit = unitByMeaningId.get(g.meaningId) ?? unitByWordId.get(g.wordId);
    if (!unit) continue;

    // Shuffle options cleanly on the client so correctIndex is varied
    const correctOption = g.options[g.correctIndex] ?? g.options[0];
    const shuffledOptions = shuffleArray(g.options);
    const shuffledCorrectIdx = Math.max(0, shuffledOptions.indexOf(correctOption));

    out.push({
      id: `q_grammar_cases_${unit.meaning.id}_${i}_${Math.random().toString(36).slice(2, 6)}`,
      kind: 'grammar_cases',
      unit,
      level: params.level,
      grammaticalCase: g.grammaticalCase,
      caseArabicLabel: g.caseArabicLabel,
      grammarTopicArabic: g.grammarTopicArabic,
      promptArabic: g.promptArabic,
      sentenceWithBlank: g.sentenceWithBlank,
      options: shuffledOptions,
      correctIndex: shuffledCorrectIdx,
      fullCorrectSentence: g.fullCorrectSentence,
      arabicSentenceTranslation: g.arabicSentenceTranslation,
      explanationArabic: g.explanationArabic,
    });
  }
  out.sort(
    (a, b) =>
      (unitOrderByMeaningId.get(a.unit.meaning.id) ?? Number.MAX_SAFE_INTEGER) -
      (unitOrderByMeaningId.get(b.unit.meaning.id) ?? Number.MAX_SAFE_INTEGER)
  );
  return out;
}

