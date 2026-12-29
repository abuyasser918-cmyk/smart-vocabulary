import {
  fromDbGrammarProgress,
  fromDbMeaning,
  fromDbWord,
} from '../db/schemaMap';
import { supabase, throwIfDbError } from '../supabase/client';
import type { GrammarProgress } from '../types/grammar';
import type { Meaning, Word } from '../types/vocab';

export function buildGrammarProgressDocId(userId: string, lessonId: string): string {
  const safeUser = userId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 60);
  const safeLesson = lessonId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80);
  return `grm_${safeUser}_${safeLesson}`;
}

export async function fetchAllGrammarProgress(
  userId: string
): Promise<Record<string, GrammarProgress>> {
  const { data, error } = await supabase
    .from('grammar_progress')
    .select('*')
    .eq('user_id', userId)
    .limit(200);

  throwIfDbError(error, 'تعذر تحميل تقدم دروس القواعد');

  const map: Record<string, GrammarProgress> = {};
  for (const row of data ?? []) {
    const item = fromDbGrammarProgress(row);
    if (item.lessonId) {
      map[item.lessonId] = item;
    }
  }
  return map;
}

export async function saveGrammarProgress(params: {
  userId: string;
  lessonId: string;
  completed?: boolean;
  quizScore?: number;
  personalNotes?: string;
  existing?: GrammarProgress | null;
}): Promise<GrammarProgress> {
  const prev = params.existing;
  let resolvedId = prev?.id || buildGrammarProgressDocId(params.userId, params.lessonId);

  const nextCompleted =
    typeof params.completed === 'boolean'
      ? params.completed
      : Boolean(prev?.completed) || (typeof params.quizScore === 'number' && params.quizScore >= 60);

  const nextBestScore =
    typeof params.quizScore === 'number'
      ? Math.max(prev?.bestScore ?? 0, Math.min(100, Math.max(0, Math.round(params.quizScore))))
      : prev?.bestScore ?? 0;

  const nextAttempts =
    typeof params.quizScore === 'number'
      ? (prev?.attemptsCount ?? 0) + 1
      : prev?.attemptsCount ?? 0;

  const nextNotes =
    typeof params.personalNotes === 'string'
      ? params.personalNotes.trim().slice(0, 500)
      : prev?.personalNotes ?? '';

  const nowIso = new Date().toISOString();

  if (prev?.id) {
    const { error } = await supabase
      .from('grammar_progress')
      .update({
        completed: nextCompleted,
        best_score: nextBestScore,
        attempts_count: nextAttempts,
        personal_notes: nextNotes,
        updated_at: nowIso,
      })
      .eq('id', prev.id)
      .eq('user_id', params.userId);
    throwIfDbError(error, 'تعذر تحديث تقدم الدرس');
  } else {
    const { data: existingRow, error: lookupErr } = await supabase
      .from('grammar_progress')
      .select('id')
      .eq('user_id', params.userId)
      .eq('lesson_id', params.lessonId)
      .maybeSingle();
    throwIfDbError(lookupErr, 'تعذر التحقق من سجل الدرس');

    if (existingRow?.id) {
      resolvedId = String(existingRow.id);
      const { error: updErr } = await supabase
        .from('grammar_progress')
        .update({
          completed: nextCompleted,
          best_score: nextBestScore,
          attempts_count: nextAttempts,
          personal_notes: nextNotes,
          updated_at: nowIso,
        })
        .eq('id', resolvedId)
        .eq('user_id', params.userId);
      throwIfDbError(updErr, 'تعذر تحديث تقدم الدرس');
    } else {
      const { error: insErr } = await supabase.from('grammar_progress').insert({
        id: resolvedId,
        user_id: params.userId,
        lesson_id: params.lessonId,
        completed: nextCompleted,
        best_score: nextBestScore,
        attempts_count: nextAttempts,
        personal_notes: nextNotes,
        updated_at: nowIso,
      });
      throwIfDbError(insErr, 'تعذر حفظ تقدم الدرس');
    }
  }

  return {
    id: resolvedId,
    userId: params.userId,
    lessonId: params.lessonId,
    completed: nextCompleted,
    bestScore: nextBestScore,
    attemptsCount: nextAttempts,
    personalNotes: nextNotes,
    updatedAt: new Date(nowIso),
  };
}

export interface UserVocabSnippet {
  word: Word;
  primaryTranslation: string;
  primarySentence: string;
}

export async function fetchUserWordsSampleForGrammar(
  userId: string,
  maxWords = 80
): Promise<UserVocabSnippet[]> {
  const { data: wordRows, error: wordsErr } = await supabase
    .from('words')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(maxWords);

  throwIfDbError(wordsErr, 'تعذر تحميل عينة كلمات المستخدم للقواعد');

  const words = (wordRows ?? []).map(fromDbWord);
  if (words.length === 0) return [];

  const wordIds = words.map((w) => w.id);
  const { data: meaningRows, error: meaningsErr } = await supabase
    .from('meanings')
    .select('*')
    .eq('user_id', userId)
    .in('word_id', wordIds);

  throwIfDbError(meaningsErr, 'تعذر تحميل معاني الكلمات للقواعد');

  const meaningByWordId = new Map<string, Meaning>();
  for (const row of meaningRows ?? []) {
    const m = fromDbMeaning(row);
    if (!meaningByWordId.has(m.wordId)) {
      meaningByWordId.set(m.wordId, m);
    }
  }

  return words.map((word) => {
    const m = meaningByWordId.get(word.id);
    return {
      word,
      primaryTranslation: m?.arabicTranslation ?? '',
      primarySentence: m?.germanSentence ?? '',
    };
  });
}
