import {
  assembleMinimumGrammarQuiz,
  buildCombinedBatchPrompts,
  buildGrammarHelperPrompts,
  buildGrammarQuizPrompts,
  buildLocalBatchFallbackItem,
  buildRoleplayTurnPrompts,
  buildSentenceVerbQuizPrompts,
  buildStoryPrompts,
  buildWordGrammarPracticePrompts,
  GeminiServiceError,
  matchBatchEntriesToItems,
  normalizeGermanArticle,
  normalizePartOfSpeech,
  resolvePreservedGermanWord,
  sanitizeGrammarHelperResult,
  sanitizeGrammarQuizQuestions,
  sanitizeRoleplayTurnResult,
  sanitizeSentenceEvaluation,
  sanitizeSentenceVerbQuizResult,
  sanitizeStoryGenerationResult,
  sanitizeVerbConjugationItem,
  sanitizeWordGrammarPracticeResult,
  stripAndExtractJson,
  type AnalyzedWordResult,
  type BatchCompletedItem,
  type BatchImportInputItem,
  type GeneratedGrammarQuizResult,
  type GrammarHelperResult,
  type GrammarQuizRequestParams,
  type MeaningContentResult,
  type RoleplayTurnParams,
  type RoleplayTurnResult,
  type SentenceEvaluationResult,
  type SentenceVerbQuizParams,
  type SentenceVerbQuizResult,
  type StoryGenerationResult,
  type StoryTargetWordInput,
  type VerbConjugationResult,
  type WordGrammarPracticeResult,
  type WordGrammarPracticeWordInput,
} from './geminiService.ts';

export const ALLOWED_GROQ_MODELS = [
  'openai/gpt-oss-120b',
  'openai/gpt-oss-20b',
] as const;

export type AllowedGroqModel = (typeof ALLOWED_GROQ_MODELS)[number];
export const DEFAULT_GROQ_MODEL: AllowedGroqModel = 'openai/gpt-oss-120b';

const GROQ_CHAT_COMPLETIONS_URL = 'https://api.groq.com/openai/v1/chat/completions';

export function isGroqConfigured(): boolean {
  const key = process.env.GROQ_API_KEY?.trim();
  return Boolean(key && key !== 'MY_GROQ_API_KEY');
}

export function isGroqModel(model: unknown): model is AllowedGroqModel {
  return typeof model === 'string' && (ALLOWED_GROQ_MODELS as readonly string[]).includes(model.trim());
}

export function resolveGroqModel(requested?: unknown): AllowedGroqModel {
  if (isGroqModel(requested)) {
    return requested;
  }
  return DEFAULT_GROQ_MODEL;
}

function getGroqApiKey(): string {
  const key = process.env.GROQ_API_KEY?.trim();
  if (!key || key === 'MY_GROQ_API_KEY') {
    throw new GeminiServiceError(
      400,
      'MISSING_GROQ_API_KEY',
      'مفتاح Groq غير مضاف في بيئة الخادم. يرجى إضافته باسم GROQ_API_KEY في Settings > Secrets ثم إعادة المحاولة.'
    );
  }
  return key;
}

async function callGroqJsonOnce<T>(params: {
  apiKey: string;
  model: AllowedGroqModel;
  systemPrompt: string;
  userPrompt: string;
  useResponseFormat: boolean;
  timeoutMs: number;
  temperature?: number;
}): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), params.timeoutMs);

  try {
    const payload: Record<string, unknown> = {
      model: params.model,
      temperature: typeof params.temperature === 'number' ? params.temperature : 0.2,
      messages: [
        { role: 'system', content: params.systemPrompt },
        { role: 'user', content: params.userPrompt },
      ],
    };
    if (params.useResponseFormat) {
      payload.response_format = { type: 'json_object' };
    }

    const res = await fetch(GROQ_CHAT_COMPLETIONS_URL, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${params.apiKey}`,
      },
      body: JSON.stringify(payload),
    });

    const rawBody = await res.text();
    if (!res.ok) {
      if (res.status === 401 || res.status === 403) {
        throw new GeminiServiceError(
          400,
          'INVALID_GROQ_KEY',
          'مفتاح GROQ_API_KEY غير صالح أو مرفوض من Groq. يرجى التحقق منه في Settings > Secrets.'
        );
      }
      if (res.status === 400 && params.useResponseFormat) {
        return await callGroqJsonOnce<T>({
          ...params,
          systemPrompt: `${params.systemPrompt}\nIMPORTANT: Return ONLY raw valid JSON.`,
          useResponseFormat: false,
        });
      }
      if (res.status === 429) {
        throw new GeminiServiceError(
          429,
          'GROQ_RATE_LIMIT',
          'تم تجاوز حد الطلبات المؤقت على Groq. يرجى الانتظار بضع ثوانٍ ثم إعادة المحاولة.'
        );
      }
      throw new GeminiServiceError(
        res.status >= 500 ? res.status : 500,
        'GROQ_API_ERROR',
        `تعذر إتمام الطلب عبر Groq (رمز ${res.status}). يرجى إعادة المحاولة.`
      );
    }

    const parsedEnvelope = JSON.parse(rawBody) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = parsedEnvelope.choices?.[0]?.message?.content?.trim();
    if (!content) {
      throw new GeminiServiceError(
        500,
        'GROQ_EMPTY_RESPONSE',
        'لم تُرجع خدمة Groq محتوى صالحًا. يرجى إعادة المحاولة.'
      );
    }

    return stripAndExtractJson<T>(content);
  } catch (err) {
    if (err instanceof GeminiServiceError) {
      throw err;
    }
    const msg = err instanceof Error ? err.message.toLowerCase() : '';
    if (msg.includes('abort') || msg.includes('timeout')) {
      throw new GeminiServiceError(
        504,
        'GROQ_TIMEOUT',
        'انتهت مهلة الاتصال بخدمة Groq. يرجى إعادة المحاولة.'
      );
    }
    if (msg.includes('json')) {
      throw new GeminiServiceError(
        502,
        'GROQ_INVALID_JSON',
        'تعذر قراءة استجابة JSON من Groq. يرجى إعادة المحاولة.'
      );
    }
    throw new GeminiServiceError(
      502,
      'GROQ_NETWORK_ERROR',
      'تعذر الاتصال بخدمة Groq. يرجى التحقق والمحاولة مجددًا.'
    );
  } finally {
    clearTimeout(timer);
  }
}

async function callGroqJson<T>(params: {
  model: AllowedGroqModel;
  systemPrompt: string;
  userPrompt: string;
  timeoutMs?: number;
  temperature?: number;
}): Promise<T> {
  const apiKey = getGroqApiKey();
  const timeoutMs = params.timeoutMs ?? 25_000;
  let lastError: unknown;

  for (let attempt = 0; attempt <= 2; attempt += 1) {
    try {
      return await callGroqJsonOnce<T>({
        apiKey,
        model: params.model,
        systemPrompt: params.systemPrompt,
        userPrompt: params.userPrompt,
        useResponseFormat: true,
        timeoutMs,
        temperature: params.temperature,
      });
    } catch (err) {
      lastError = err;
      const isRetryable =
        err instanceof GeminiServiceError &&
        (err.errorCode === 'GROQ_RATE_LIMIT' ||
          err.errorCode === 'GROQ_TIMEOUT' ||
          err.errorCode === 'GROQ_INVALID_JSON' ||
          err.errorCode === 'GROQ_EMPTY_RESPONSE' ||
          err.errorCode === 'GROQ_NETWORK_ERROR' ||
          err.status >= 500);
      if (!isRetryable || attempt >= 2) {
        throw err;
      }
      const delayMs =
        err instanceof GeminiServiceError && err.errorCode === 'GROQ_RATE_LIMIT'
          ? 1600 * (attempt + 1)
          : 700 * (attempt + 1);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new GeminiServiceError(500, 'GROQ_API_ERROR', 'تعذر إتمام الطلب عبر Groq.');
}

export async function testGroqConnection(model: AllowedGroqModel): Promise<{
  ok: true;
  model: AllowedGroqModel;
  latencyMs: number;
}> {
  const started = Date.now();
  await callGroqJson<{ ok?: boolean }>({
    model,
    systemPrompt: 'Return strictly valid JSON: {"ok": true}.',
    userPrompt: 'Ping',
    timeoutMs: 12_000,
  });
  return {
    ok: true,
    model,
    latencyMs: Date.now() - started,
  };
}

export async function analyzeWordWithGroq(params: {
  inputWord: string;
  model: AllowedGroqModel;
}): Promise<AnalyzedWordResult> {
  const cleanWord = params.inputWord.trim().slice(0, 120);
  if (!cleanWord) {
    throw new GeminiServiceError(400, 'EMPTY_INPUT', 'يرجى إدخال كلمة صالحة للتحليل.');
  }

  const parsed = await callGroqJson<Partial<Omit<AnalyzedWordResult, 'article'> & { article: string }>>({
    model: params.model,
    systemPrompt:
      'You are an expert German-Arabic lexicographer for a personal vocabulary app. Return strictly valid JSON with exact keys:\n' +
      '{\n' +
      '  "detectedLanguage": "de" | "ar",\n' +
      '  "germanWord": string (CRITICAL: if input is German, copy it EXACTLY without altering spelling, capitalization, tense, or singular/plural — only move leading der/die/das into "article"; if input is Arabic, provide the primary German vocabulary word),\n' +
      '  "baseWord": string (German lemma/root),\n' +
      '  "spellingCorrection": string (ONLY if user made an actual typo, otherwise ""),\n' +
      '  "partOfSpeech": "اسم" | "فعل" | "صفة" | "ظرف" | "حرف_جر" | "ضمير" | "أداة_ربط" | "تعبير" | "أخرى",\n' +
      '  "article": "der" | "die" | "das" | "die (Pl.)" | "none" ("none" when not a German noun),\n' +
      '  "singular": string (singular German noun if noun, else ""),\n' +
      '  "plural": string (plural German noun if noun, else ""),\n' +
      '  "meanings": [{"arabicTranslation": string, "contextNote": string}] (1 to 6 distinct Arabic meanings; contextNote MUST be written strictly in concise Arabic, NEVER English, or "" if unneeded)\n' +
      '}',
    userPrompt: `Analyze this vocabulary input: "${cleanWord}"`,
  });

  const validMeanings = Array.isArray(parsed.meanings)
    ? parsed.meanings
        .filter((m) => m && typeof m.arabicTranslation === 'string' && m.arabicTranslation.trim().length > 0)
        .slice(0, 8)
        .map((m) => ({
          arabicTranslation: m.arabicTranslation.trim().slice(0, 250),
          contextNote: (m.contextNote || '').trim().slice(0, 120),
        }))
    : [];

  if (validMeanings.length === 0) {
    throw new GeminiServiceError(500, 'GROQ_INVALID_JSON', 'استجابة Groq غير مكتملة. يرجى إعادة المحاولة.');
  }

  const pos = normalizePartOfSpeech(parsed.partOfSpeech);
  const resolved = resolvePreservedGermanWord({
    rawInput: cleanWord,
    aiGermanWord: parsed.germanWord,
    aiArticle: parsed.article,
    aiDetectedLanguage: parsed.detectedLanguage,
  });
  const normalizedGerman = resolved.germanWord;
  if (!normalizedGerman) {
    throw new GeminiServiceError(500, 'GROQ_INVALID_JSON', 'استجابة Groq غير مكتملة. يرجى إعادة المحاولة.');
  }
  const rawCorrection = (parsed.spellingCorrection || '').trim().slice(0, 120);
  const spellingCorrection =
    rawCorrection.toLowerCase() === cleanWord.toLowerCase() ||
    rawCorrection.toLowerCase() === normalizedGerman.toLowerCase()
      ? ''
      : rawCorrection;

  return {
    detectedLanguage: resolved.detectedLanguage,
    germanWord: normalizedGerman,
    normalizedWord: normalizedGerman.toLowerCase(),
    baseWord: (parsed.baseWord || normalizedGerman).trim().slice(0, 120) || normalizedGerman,
    spellingCorrection,
    partOfSpeech: pos,
    article: resolved.article,
    singular: (parsed.singular || '').trim().slice(0, 120),
    plural: (parsed.plural || '').trim().slice(0, 120),
    meanings: validMeanings,
  };
}

export async function generateMeaningContentWithGroq(params: {
  germanWord: string;
  partOfSpeech: string;
  arabicTranslation: string;
  proficiencyLevel: string;
  manualSentence?: string;
  manualSentenceLanguage?: 'de' | 'ar';
  excludeSentence?: string;
  model: AllowedGroqModel;
}): Promise<MeaningContentResult> {
  const level = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].includes(params.proficiencyLevel)
    ? params.proficiencyLevel
    : 'A1';

  const hasManualSentence = Boolean(params.manualSentence && params.manualSentence.trim().length > 0);
  const excludeNote =
    !hasManualSentence && params.excludeSentence && params.excludeSentence.trim().length > 0
      ? ` IMPORTANT: Do NOT reuse or slightly rephrase this existing sentence: "${params.excludeSentence.trim()}". Generate a completely different sentence in a fresh, distinct context.`
      : '';

  const prompt = hasManualSentence
    ? `Word: "${params.germanWord}" (${params.partOfSpeech}), Arabic meaning: "${params.arabicTranslation}". ` +
      `The user provided this sentence (${params.manualSentenceLanguage === 'ar' ? 'Arabic' : 'German'}): "${params.manualSentence!.trim()}". ` +
      `If Arabic, translate to natural German at CEFR ${level} using "${params.germanWord}". If German, keep accurate and translate to Arabic. ` +
      `Extract all verbs in the German sentence (and the word itself if it is a verb).`
    : `Word: "${params.germanWord}" (${params.partOfSpeech}), Arabic meaning: "${params.arabicTranslation}". ` +
      `Generate one natural German example sentence at CEFR ${level} showing this exact meaning, plus its Arabic translation, and extract every verb used (plus the target word if it is a verb).` +
      excludeNote;

  const parsed = await callGroqJson<Partial<MeaningContentResult>>({
    model: params.model,
    systemPrompt:
      'You are an expert German-Arabic vocabulary educator. Return strictly valid JSON with exact keys:\n' +
      '{\n' +
      '  "germanSentence": string,\n' +
      '  "arabicSentenceTranslation": string,\n' +
      '  "extractedVerbs": [{"infinitive": string, "contextualMeaning": string (concise Arabic), "verbType": string (concise Arabic), "auxiliary": "haben" | "sein" | "haben/sein"}]\n' +
      '}',
    userPrompt: prompt,
  });

  if (!parsed.germanSentence || !parsed.arabicSentenceTranslation) {
    throw new GeminiServiceError(500, 'GROQ_INVALID_JSON', 'استجابة Groq لا تحتوي على الجملة المطلوبة.');
  }

  return {
    germanSentence: parsed.germanSentence.trim().slice(0, 500),
    arabicSentenceTranslation: parsed.arabicSentenceTranslation.trim().slice(0, 500),
    extractedVerbs: Array.isArray(parsed.extractedVerbs)
      ? parsed.extractedVerbs
          .filter((v) => v && typeof v.infinitive === 'string' && v.infinitive.trim().length > 0)
          .slice(0, 10)
          .map((v) => ({
            infinitive: v.infinitive.trim().toLowerCase().slice(0, 100),
            contextualMeaning: (v.contextualMeaning || params.arabicTranslation).trim().slice(0, 200),
            verbType: (v.verbType || 'فعل').trim().slice(0, 60),
            auxiliary:
              v.auxiliary === 'sein' || v.auxiliary === 'haben/sein' ? v.auxiliary : 'haben',
          }))
      : [],
  };
}

export async function conjugateVerbsWithGroq(params: {
  verbs: Array<{ infinitive: string; contextualMeaning: string }>;
  model: AllowedGroqModel;
}): Promise<VerbConjugationResult[]> {
  if (params.verbs.length === 0) return [];
  const targetVerbs = params.verbs.slice(0, 5);
  const allResults: VerbConjugationResult[] = [];

  for (let i = 0; i < targetVerbs.length; i += 2) {
    const chunk = targetVerbs.slice(i, i + 2);
    const parsed = await callGroqJson<{ conjugations?: Array<Partial<VerbConjugationResult>> }>({
      model: params.model,
      timeoutMs: 35_000,
      systemPrompt:
        'You are an authoritative German verb morphology reference. Return strictly valid JSON with key "conjugations" (an array):\n' +
        '{\n' +
        '  "conjugations": [{\n' +
        '    "infinitive": string,\n' +
        '    "contextualMeaning": string,\n' +
        '    "verbType": string (concise Arabic description e.g. "فعل غير منتظم" or "فعل منفصل منتظم"),\n' +
        '    "auxiliary": "haben" | "sein" | "haben/sein",\n' +
        '    "tenses": {\n' +
        '      "Präsens": {"ich":string,"du":string,"er":string,"sie":string,"es":string,"wir":string,"ihr":string,"sie_pl":string,"Sie":string},\n' +
        '      "Präteritum": {same 9 pronouns},\n' +
        '      "Perfekt": {same 9 pronouns},\n' +
        '      "Plusquamperfekt": {same 9 pronouns},\n' +
        '      "Futur I": {same 9 pronouns},\n' +
        '      "Futur II": {same 9 pronouns}\n' +
        '    },\n' +
        '    "extraForms": {\n' +
        '      "Imperativ": {"du":string,"ihr":string,"Sie":string,"wir":string},\n' +
        '      "Konjunktiv I": {"ich":string,"du":string,"er":string,"wir":string,"ihr":string,"sie_pl":string},\n' +
        '      "Konjunktiv II": {"ich":string,"du":string,"er":string,"wir":string,"ihr":string,"sie_pl":string},\n' +
        '      "Infinitiv": string,\n' +
        '      "Partizip I": string,\n' +
        '      "Partizip II": string\n' +
        '    }\n' +
        '  }]\n' +
        '}',
      userPrompt:
        `Provide complete German conjugations for these verbs in context:\n` +
        chunk.map((v, idx) => `${idx + 1}. "${v.infinitive}" (meaning: "${v.contextualMeaning}")`).join('\n'),
    });

    const list = Array.isArray(parsed.conjugations) ? parsed.conjugations : [];
    for (const v of list) {
      const sanitized = sanitizeVerbConjugationItem(v);
      if (sanitized) {
        allResults.push(sanitized);
      }
    }
  }

  return allResults;
}

export async function completeBatchWordsWithGroq(params: {
  items: BatchImportInputItem[];
  proficiencyLevel: string;
  model: AllowedGroqModel;
}): Promise<Array<{ rowIndex: number; result?: BatchCompletedItem; error?: string }>> {
  const sliced = params.items.slice(0, 10);
  const completedMap = new Map<number, BatchCompletedItem>();
  const errorMap = new Map<number, string>();
  let fatalError: GeminiServiceError | null = null;

  const isFatal = (err: unknown): err is GeminiServiceError =>
    err instanceof GeminiServiceError &&
    (err.errorCode === 'MISSING_GROQ_API_KEY' || err.errorCode === 'INVALID_GROQ_KEY');

  // Pass 1: Single combined multi-word call for all items in the batch
  if (sliced.length > 0) {
    try {
      const { systemPrompt, userPrompt } = buildCombinedBatchPrompts(
        sliced,
        params.proficiencyLevel
      );
      const parsed = await callGroqJson<unknown>({
        model: params.model,
        systemPrompt,
        userPrompt,
        timeoutMs: sliced.length > 1 ? 35_000 : 25_000,
      });
      const batchMap = matchBatchEntriesToItems(parsed, sliced);
      for (const [idx, val] of batchMap.entries()) {
        completedMap.set(idx, val);
      }
    } catch (err) {
      if (isFatal(err)) {
        fatalError = err;
      } else {
        const message = err instanceof Error ? err.message : 'تعذر إكمال الصف عبر Groq.';
        for (const item of sliced) {
          errorMap.set(item.rowIndex, message);
        }
      }
    }
  }

  // Pass 2: Single-item combined fallback for any rows missed in Pass 1
  if (!fatalError && sliced.length > 1) {
    const missingItems = sliced.filter((item) => !completedMap.has(item.rowIndex));
    for (const item of missingItems) {
      try {
        await new Promise((r) => setTimeout(r, 300));
        const { systemPrompt, userPrompt } = buildCombinedBatchPrompts(
          [item],
          params.proficiencyLevel
        );
        const parsed = await callGroqJson<unknown>({
          model: params.model,
          systemPrompt,
          userPrompt,
          timeoutMs: 25_000,
        });
        const singleMap = matchBatchEntriesToItems(parsed, [item]);
        const found = singleMap.get(item.rowIndex);
        if (found) {
          completedMap.set(item.rowIndex, found);
          errorMap.delete(item.rowIndex);
        }
      } catch (err) {
        if (isFatal(err)) {
          fatalError = err;
          break;
        }
        errorMap.set(item.rowIndex, err instanceof Error ? err.message : 'تعذر إكمال الصف عبر Groq.');
      }
    }
  }

  // Pass 3: Local fallback for any item that already includes a translation
  return sliced.map((item) => {
    const existing = completedMap.get(item.rowIndex);
    if (existing) {
      return { rowIndex: item.rowIndex, result: existing };
    }
    const localFallback = buildLocalBatchFallbackItem(item);
    if (localFallback) {
      return { rowIndex: item.rowIndex, result: localFallback };
    }
    return {
      rowIndex: item.rowIndex,
      error:
        fatalError?.message ||
        errorMap.get(item.rowIndex) ||
        'تعذر إكمال الصف عبر Groq.',
    };
  });
}

export async function evaluateSentenceWithGroq(params: {
  germanWord: string;
  article?: string;
  partOfSpeech?: string;
  arabicTranslation: string;
  userSentence: string;
  proficiencyLevel?: string;
  model: AllowedGroqModel;
}): Promise<SentenceEvaluationResult> {
  const cleanWord = params.germanWord.trim().slice(0, 120);
  const cleanUserSentence = params.userSentence.trim().slice(0, 500);
  if (!cleanWord || !cleanUserSentence) {
    throw new GeminiServiceError(400, 'EMPTY_INPUT', 'الكلمة والجملة الألمانية مطلوبتان للتقييم.');
  }

  const targetDisplay = `${params.article ? `${params.article.trim()} ` : ''}${cleanWord}`.slice(0, 140);
  const posText = (params.partOfSpeech || 'كلمة').trim().slice(0, 40);
  const meaningText = params.arabicTranslation.trim().slice(0, 250);
  const levelText = (params.proficiencyLevel || 'A1').trim().slice(0, 10);

  const parsed = await callGroqJson<Partial<SentenceEvaluationResult>>({
    model: params.model,
    timeoutMs: 25_000,
    systemPrompt:
      'You are an expert German teacher helping an Arabic-speaking learner practice German sentence writing.\n' +
      'Return strictly valid JSON with exactly these fields:\n' +
      '{\n' +
      '  "isCorrect": boolean,\n' +
      '  "usedTargetWord": boolean,\n' +
      '  "correctedSentence": string,\n' +
      '  "arabicTranslation": string,\n' +
      '  "explanationArabic": string\n' +
      '}\n' +
      'Rules:\n' +
      '- usedTargetWord: true if the sentence uses the target German word (including valid inflected/conjugated/plural/separable forms) matching its meaning.\n' +
      '- isCorrect: true ONLY if usedTargetWord is true and there are no grammar, spelling, article/case, verb conjugation, or word-order errors (ignore missing trailing period).\n' +
      '- correctedSentence: natural corrected German sentence preserving the learner intent (with the target word), or cleanly capitalized/punctuated sentence if correct.\n' +
      '- arabicTranslation: accurate Arabic translation of correctedSentence.\n' +
      '- explanationArabic: concise, helpful explanation strictly in Arabic (1-3 sentences) detailing mistakes and fixes, or confirming correctness.',
    userPrompt:
      `Target word: "${targetDisplay}" (${posText}, Arabic meaning: "${meaningText}", CEFR level: ${levelText}).\n` +
      `Learner sentence: "${cleanUserSentence}"`,
  });

  return sanitizeSentenceEvaluation(parsed, cleanUserSentence);
}

export async function generateStoryWithGroq(params: {
  words: StoryTargetWordInput[];
  format: 'story' | 'dialogue';
  length: 'short' | 'medium';
  proficiencyLevel: string;
  customTopic?: string;
  model: AllowedGroqModel;
}): Promise<StoryGenerationResult> {
  if (params.words.length === 0) {
    throw new GeminiServiceError(400, 'EMPTY_INPUT', 'اختر كلمة واحدة على الأقل لتوليد القصة أو المحادثة.');
  }

  const { systemPrompt, userPrompt, normalizedLevel } = buildStoryPrompts(params);
  const parsed = await callGroqJson<unknown>({
    model: params.model,
    timeoutMs: 32_000,
    temperature: 0.55,
    systemPrompt,
    userPrompt,
  });

  try {
    return sanitizeStoryGenerationResult(parsed, {
      words: params.words,
      format: params.format,
      normalizedLevel,
    });
  } catch {
    throw new GeminiServiceError(
      500,
      'GROQ_INVALID_JSON',
      'لم تتضمن استجابة Groq جمل القصة المطلوبة. يرجى إعادة المحاولة.'
    );
  }
}

export async function runGrammarHelperWithGroq(params: {
  mode: 'ask' | 'check_sentence' | 'extra_examples';
  lessonTitleArabic: string;
  lessonTitleGerman: string;
  level: string;
  userInput?: string;
  userWords?: string[];
  model: AllowedGroqModel;
}): Promise<GrammarHelperResult> {
  const { systemPrompt, userPrompt } = buildGrammarHelperPrompts(params);
  const parsed = await callGroqJson<unknown>({
    model: params.model,
    timeoutMs: 25_000,
    temperature: 0.35,
    systemPrompt,
    userPrompt,
  });
  return sanitizeGrammarHelperResult(parsed, params.mode);
}

export async function generateGrammarQuizWithGroq(
  params: GrammarQuizRequestParams & { model: AllowedGroqModel }
): Promise<GeneratedGrammarQuizResult> {
  return await assembleMinimumGrammarQuiz(params, async (neededCount, existingStems) => {
    const { systemPrompt, userPrompt } = buildGrammarQuizPrompts({
      ...params,
      neededCount,
      existingStems,
    });
    const parsed = await callGroqJson<unknown>({
      model: params.model,
      timeoutMs: 42_000,
      temperature: 0.4,
      systemPrompt,
      userPrompt,
    });
    const items = sanitizeGrammarQuizQuestions(parsed);
    if (items.length === 0) {
      throw new GeminiServiceError(
        500,
        'GROQ_INVALID_JSON',
        'لم تتضمن استجابة Groq أسئلة الاختبار المطلوبة. يرجى إعادة المحاولة.'
      );
    }
    return items;
  });
}

export async function generateWordGrammarPracticeWithGroq(params: {
  words: WordGrammarPracticeWordInput[];
  proficiencyLevel: string;
  model: AllowedGroqModel;
}): Promise<WordGrammarPracticeResult> {
  if (params.words.length === 0) {
    throw new GeminiServiceError(400, 'EMPTY_INPUT', 'لا توجد كلمات كافية لتوليد اختبار القواعد.');
  }

  const { systemPrompt, userPrompt, normalizedLevel } = buildWordGrammarPracticePrompts(params);
  const parsed = await callGroqJson<unknown>({
    model: params.model,
    timeoutMs: 38_000,
    temperature: 0.35,
    systemPrompt,
    userPrompt,
  });

  try {
    return sanitizeWordGrammarPracticeResult(parsed, params.words, normalizedLevel);
  } catch {
    throw new GeminiServiceError(
      500,
      'GROQ_INVALID_JSON',
      'لم تتضمن استجابة Groq أسئلة القواعد المطلوبة. يرجى إعادة المحاولة.'
    );
  }
}

export async function runRoleplayTurnWithGroq(
  params: RoleplayTurnParams & { model: AllowedGroqModel }
): Promise<RoleplayTurnResult> {
  if (params.words.length === 0) {
    throw new GeminiServiceError(400, 'EMPTY_INPUT', 'اختر كلمة واحدة على الأقل لبدء الحوار التفاعلي.');
  }
  if (params.action === 'reply' && !(params.userMessage || '').trim()) {
    throw new GeminiServiceError(400, 'EMPTY_INPUT', 'يرجى كتابة ردك بالألمانية أولاً.');
  }

  const { systemPrompt, userPrompt, isFinalTurn } = buildRoleplayTurnPrompts(params);
  const parsed = await callGroqJson<unknown>({
    model: params.model,
    timeoutMs: 28_000,
    temperature: 0.55,
    systemPrompt,
    userPrompt,
  });

  try {
    return sanitizeRoleplayTurnResult(parsed, {
      action: params.action,
      words: params.words,
      partnerName: params.partnerName,
      userMessage: params.userMessage,
      isFinalTurn,
    });
  } catch {
    throw new GeminiServiceError(
      500,
      'GROQ_INVALID_JSON',
      'لم تتضمن استجابة Groq رد الحوار المطلوب. يرجى إعادة المحاولة.'
    );
  }
}

export async function generateSentenceVerbQuizWithGroq(
  params: SentenceVerbQuizParams & { model: AllowedGroqModel }
): Promise<SentenceVerbQuizResult> {
  if (!params.germanWord.trim()) {
    throw new GeminiServiceError(400, 'EMPTY_INPUT', 'بيانات الكلمة مطلوبة لتوليد سؤال التصريف.');
  }

  const { systemPrompt, userPrompt } = buildSentenceVerbQuizPrompts(params);
  const parsed = await callGroqJson<unknown>({
    model: params.model,
    timeoutMs: 20_000,
    temperature: 0.65,
    systemPrompt,
    userPrompt,
  });

  return sanitizeSentenceVerbQuizResult(parsed);
}




