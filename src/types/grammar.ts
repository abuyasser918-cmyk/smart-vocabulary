import type { DateValue, PartOfSpeechLabel } from './vocab';

export type GrammarLevel = 'A1' | 'A2';

export type GrammarCategory =
  | 'nomen_artikel'
  | 'pronomen'
  | 'verben'
  | 'kasus'
  | 'praepositionen'
  | 'satzbau'
  | 'negation'
  | 'adjektive'
  | 'konjunktionen'
  | 'adverbien'
  | 'zahlen_zeit'
  | 'fragewoerter'
  | 'nebensaetze'
  | 'wortbildung';

export interface GrammarTableCell {
  text: string;
  articleHint?: 'der' | 'die' | 'das' | 'plural';
  highlight?: boolean;
  subtext?: string;
}

export interface GrammarTable {
  titleArabic: string;
  captionArabic?: string;
  headers: string[];
  rows: GrammarTableCell[][];
}

export interface GrammarExample {
  german: string;
  arabic: string;
  highlightToken?: string;
  grammarNote?: string;
  articleHint?: 'der' | 'die' | 'das' | 'plural';
}

export interface GrammarMistake {
  wrong: string;
  correct: string;
  whyArabic: string;
}

export type GrammarExerciseType = 'choice' | 'reorder';

export interface GrammarChoiceExercise {
  id: string;
  type: 'choice';
  promptArabic: string;
  sentenceWithBlank: string;
  options: string[];
  correctIndex: number;
  explanationArabic: string;
}

export interface GrammarReorderExercise {
  id: string;
  type: 'reorder';
  promptArabic: string;
  arabicMeaning: string;
  tokens: string[];
  correctSentence: string;
  explanationArabic: string;
}

export type GrammarExercise = GrammarChoiceExercise | GrammarReorderExercise;

export interface GrammarVocabMatchRule {
  partsOfSpeech?: PartOfSpeechLabel[];
  articles?: Array<'der' | 'die' | 'das' | 'die (Pl.)'>;
  keywords?: string[];
  helperLabelArabic: string;
}

export interface GrammarLesson {
  id: string;
  order: number;
  level: GrammarLevel;
  category: GrammarCategory;
  titleArabic: string;
  titleGerman: string;
  summaryArabic: string;
  keyFormula: string;
  explanationPoints: Array<{
    heading: string;
    body: string;
  }>;
  tables: GrammarTable[];
  examples: GrammarExample[];
  commonMistakes: GrammarMistake[];
  vocabMatchRule: GrammarVocabMatchRule;
  exercises: GrammarExercise[];
}

export interface GrammarProgress {
  id: string;
  userId: string;
  lessonId: string;
  completed: boolean;
  bestScore: number;
  attemptsCount: number;
  personalNotes: string;
  updatedAt?: DateValue | null;
}

export type GeneratedGrammarQuestionType =
  | 'choice'
  | 'fill_blank'
  | 'reorder'
  | 'true_false';

export interface GeneratedChoiceQuestion {
  id: string;
  type: 'choice';
  promptArabic: string;
  sentenceWithBlank: string;
  options: string[];
  correctIndex: number;
  explanationArabic: string;
}

export interface GeneratedFillBlankQuestion {
  id: string;
  type: 'fill_blank';
  promptArabic: string;
  sentenceWithBlank: string;
  acceptedAnswers: string[];
  hintArabic?: string;
  explanationArabic: string;
}

export interface GeneratedReorderQuestion {
  id: string;
  type: 'reorder';
  promptArabic: string;
  arabicMeaning: string;
  tokens: string[];
  correctSentence: string;
  explanationArabic: string;
}

export interface GeneratedTrueFalseQuestion {
  id: string;
  type: 'true_false';
  promptArabic: string;
  germanSentence: string;
  isGrammaticallyCorrect: boolean;
  correctedSentence?: string;
  explanationArabic: string;
}

export type GeneratedGrammarQuizQuestion =
  | GeneratedChoiceQuestion
  | GeneratedFillBlankQuestion
  | GeneratedReorderQuestion
  | GeneratedTrueFalseQuestion;

export interface GeneratedGrammarQuizResult {
  lessonTitleArabic: string;
  lessonTitleGerman: string;
  questionCount: number;
  questions: GeneratedGrammarQuizQuestion[];
}

