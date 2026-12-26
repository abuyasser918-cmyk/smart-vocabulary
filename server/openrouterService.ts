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

export const ALLOWED_OPENROUTER_MODELS = [
  'openrouter/free',
  'z-ai/glm-5.3:free',
  'google/gemma-4-26b-a4b-it:free',
  'nvidia/nemotron-3.5-lightning:free',
  'nvidia/nemotron-3.5-super-vl:free',
  'nvidia/nemotron-3-ultra-550b-a55b:free',
  'google/gemma-4-31b-it:free',
] as const;

export type AllowedOpenRouterModel = (typeof ALLOWED_OPENROUTER_MODELS)[number];
export const DEFAULT_OPENROUTER_MODEL: AllowedOpenRouterModel = 'openrouter/free';

const OPENROUTER_CHAT_COMPLETIONS_URL = 'https://openrouter.ai/api/v1/chat/completions';

export function isOpenRouterConfigured(): boolean {
  const key = process.env.OPENROUTER_API_KEY?.trim();
  return Boolean(key && key !== 'MY_OPENROUTER_API_KEY');
}

export function isOpenRouterModel(model: unknown): model is AllowedOpenRouterModel {
  return (
    typeof model === 'string' &&
    (ALLOWED_OPENROUTER_MODELS as readonly string[]).includes(model.trim())
  );
}

export function resolveOpenRouterModel(requested?: unknown): AllowedOpenRouterModel {
  if (isOpenRouterModel(requested)) {
    return requested;
  }
  return DEFAULT_OPENROUTER_MODEL;
}

function getOpenRouterApiKey(): string {
  const key = process.env.OPENROUTER_API_KEY?.trim();
  if (!key || key === 'MY_OPENROUTER_API_KEY') {
    throw new GeminiServiceError(
      400,
      'MISSING_OPENROUTER_API_KEY',
      'مفتاح OpenRouter غير مضاف في بيئة الخادم. يرجى إضافته باسم OPENROUTER_API_KEY في Settings > Secrets ثم إعادة المحاولة.'
    );
  }
  return key;
}


async function sendOpenRouterRequest(params: {
  apiKey: string;
  model: AllowedOpenRouterModel;
  systemPrompt: string;
  userPrompt: string;
  useResponseFormat: boolean;
  timeoutMs: number;
  temperature?: number;
}): Promise<{ ok: boolean; status: number; rawBody: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), params.timeoutMs);

  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${params.apiKey}`,
      'X-Title': 'Smart Vocabulary',
    };
    const appUrl = process.env.APP_URL?.trim();
    if (appUrl && appUrl.startsWith('http')) {
      headers['HTTP-Referer'] = appUrl;
    }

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

    const res = await fetch(OPENROUTER_CHAT_COMPLETIONS_URL, {
      method: 'POST',
      signal: controller.signal,
      headers,
      body: JSON.stringify(payload),
    });

    const rawBody = await res.text();
    return { ok: res.ok, status: res.status, rawBody };
  } finally {
    clearTimeout(timer);
  }
}

async function callOpenRouterJson<T>(params: {
  model: AllowedOpenRouterModel;
  systemPrompt: string;
  userPrompt: string;
  timeoutMs?: number;
  temperature?: number;
  singleAttempt?: boolean;
}): Promise<T> {
  const apiKey = getOpenRouterApiKey();
  const timeoutMs = params.timeoutMs ?? 30_000;
  const maxRetries = params.singleAttempt ? 1 : 2;

  const candidateModels: AllowedOpenRouterModel[] = [params.model];
  if (!params.singleAttempt) {
    if (params.model === 'openrouter/free') {
      candidateModels.push('google/gemma-4-31b-it:free');
    } else if (params.model === 'google/gemma-4-31b-it:free') {
      candidateModels.push('openrouter/free');
    }
  }

  const modelsWithoutResponseFormat = new Set<AllowedOpenRouterModel>([
    'nvidia/nemotron-3-ultra-550b-a55b:free',
    'nvidia/nemotron-3.5-lightning:free',
  ]);

  let lastError: GeminiServiceError | null = null;

  for (const activeModel of candidateModels) {
    const initialUseResponseFormat = !modelsWithoutResponseFormat.has(activeModel);
    const systemPromptForRequest = initialUseResponseFormat
      ? params.systemPrompt
      : `${params.systemPrompt}\nIMPORTANT: Return ONLY raw valid JSON without markdown, <think> tags, or commentary.`;

    for (let retry = 0; retry < maxRetries; retry += 1) {
      try {
        let attempt = await sendOpenRouterRequest({
          apiKey,
          model: activeModel,
          systemPrompt: systemPromptForRequest,
          userPrompt: params.userPrompt,
          useResponseFormat: initialUseResponseFormat,
          timeoutMs,
          temperature: params.temperature,
        });

        // Some free OpenRouter upstream providers reject response_format with 400/404/422; retry without it
        if (
          initialUseResponseFormat &&
          !attempt.ok &&
          (attempt.status === 400 || attempt.status === 404 || attempt.status === 422)
        ) {
          attempt = await sendOpenRouterRequest({
            apiKey,
            model: activeModel,
            systemPrompt: `${params.systemPrompt}\nIMPORTANT: Return ONLY raw valid JSON without markdown, <think> tags, or commentary.`,
            userPrompt: params.userPrompt,
            useResponseFormat: false,
            timeoutMs,
            temperature: params.temperature,
          });
        }

        if (!attempt.ok) {
          if (attempt.status === 401 || attempt.status === 403) {
            throw new GeminiServiceError(
              400,
              'INVALID_OPENROUTER_KEY',
              'مفتاح OPENROUTER_API_KEY غير صالح أو مرفوض من OpenRouter. يرجى التحقق منه في Settings > Secrets.'
            );
          }
          if (attempt.status === 402) {
            throw new GeminiServiceError(
              400,
              'OPENROUTER_CREDITS_REQUIRED',
              'هذا النموذج يتطلب رصيدًا في حساب OpenRouter. اختر نموذجًا مجانيًا مثل openrouter/free أو اشحن الرصيد.'
            );
          }
          if (attempt.status === 429 || attempt.status === 502 || attempt.status === 503 || attempt.status === 404) {
            let upstreamMsg = '';
            let rawProviderDetail = '';
            try {
              const parsedErr = JSON.parse(attempt.rawBody) as {
                error?: {
                  message?: string;
                  metadata?: { raw?: string; provider_name?: string };
                };
              };
              upstreamMsg = String(parsedErr?.error?.message ?? '').trim().slice(0, 220);
              const metaRaw = parsedErr?.error?.metadata?.raw;
              rawProviderDetail = metaRaw ? String(metaRaw).trim().slice(0, 180) : '';
            } catch {
              upstreamMsg = '';
            }
            const combinedDetail = rawProviderDetail || upstreamMsg;
            const isPrivacyPolicy404 =
              attempt.status === 404 && /data policy|privacy|publication/i.test(`${upstreamMsg} ${rawProviderDetail}`);
            const isNemotronUltraFreeDown =
              attempt.status === 404 && activeModel === 'nvidia/nemotron-3-ultra-550b-a55b:free';
            const message =
              attempt.status === 429
                ? activeModel.endsWith(':free')
                  ? `النموذج المجاني (${activeModel}) مزدحم حاليًا من جميع مستخدمي OpenRouter (حد مشترك مؤقت وليس من استهلاكك الشخصي). جرّب نموذجًا مجانيًا آخر مثل Gemma 4 31B أو Gemma 4 26B A4B أو openrouter/free.`
                  : `تم تجاوز حد الطلبات المؤقت على OpenRouter (${activeModel}). يرجى الانتظار بضع ثوانٍ ثم إعادة المحاولة.`
                : isPrivacyPolicy404
                ? 'إعدادات الخصوصية في OpenRouter تمنع النماذج المجانية. فعّل «Enable free endpoints» من openrouter.ai/settings/privacy ثم أعد المحاولة.'
                : isNemotronUltraFreeDown
                ? 'خادم NVIDIA المجاني لنموذج Nemotron 3 Ultra متوقف حاليًا على OpenRouter (404). اختر نموذجًا يعمل الآن مثل Nemotron 3.5 Lightning (مجاني) أو Nemotron 3.5 Super VL (مجاني) أو Gemma 4 31B (مجاني).'
                : combinedDetail
                ? `تعذر إتمام الطلب عبر OpenRouter لنموذج (${activeModel}) — رمز ${attempt.status}: ${combinedDetail}`
                : `تعذر إتمام الطلب عبر OpenRouter لنموذج (${activeModel}) — رمز ${attempt.status}. يرجى إعادة المحاولة.`;

            lastError = new GeminiServiceError(
              attempt.status === 429 ? 429 : isPrivacyPolicy404 || isNemotronUltraFreeDown ? 400 : 500,
              isPrivacyPolicy404
                ? 'OPENROUTER_PRIVACY_POLICY_BLOCKED'
                : isNemotronUltraFreeDown
                ? 'OPENROUTER_MODEL_UNAVAILABLE'
                : 'OPENROUTER_UPSTREAM_BUSY',
              message
            );
            if (isPrivacyPolicy404 || isNemotronUltraFreeDown || retry >= maxRetries - 1) {
              throw lastError;
            }
            await new Promise((r) => setTimeout(r, attempt.status === 429 ? 1600 * (retry + 1) : 600));
            continue;
          }
          throw new GeminiServiceError(
            500,
            'OPENROUTER_API_ERROR',
            `تعذر إتمام الطلب عبر OpenRouter (رمز ${attempt.status}). يرجى إعادة المحاولة.`
          );
        }

        let envelope: {
          error?: { message?: string; code?: number | string };
          choices?: Array<{
            message?: {
              content?: string | Array<{ type?: string; text?: string }> | null;
              reasoning?: string | null;
              reasoning_content?: string | null;
            };
          }>;
        };
        try {
          envelope = JSON.parse(attempt.rawBody);
        } catch {
          console.warn(
            `[OpenRouter] Non-JSON envelope from ${activeModel} (status ${attempt.status}):`,
            attempt.rawBody.slice(0, 200)
          );
          lastError = new GeminiServiceError(
            500,
            'OPENROUTER_INVALID_JSON',
            'تعذر قراءة استجابة الخادم من OpenRouter (استجابة غير بصيغة JSON). يرجى إعادة المحاولة.'
          );
          await new Promise((r) => setTimeout(r, 400));
          continue;
        }

        if (envelope.error?.message) {
          const errMsg = String(envelope.error.message).trim().slice(0, 220);
          lastError = new GeminiServiceError(
            500,
            'OPENROUTER_UPSTREAM_BUSY',
            `تعذر إتمام الطلب عبر OpenRouter: ${errMsg}`
          );
          await new Promise((r) => setTimeout(r, 500));
          continue;
        }

        const msgObj = envelope.choices?.[0]?.message;
        const rawContent = msgObj?.content;
        const textContent = Array.isArray(rawContent)
          ? rawContent.map((part) => (typeof part?.text === 'string' ? part.text : '')).join('\n').trim()
          : typeof rawContent === 'string'
          ? rawContent.trim()
          : '';
        const reasoningFallback =
          typeof msgObj?.reasoning === 'string' && msgObj.reasoning.trim()
            ? msgObj.reasoning.trim()
            : typeof msgObj?.reasoning_content === 'string' && msgObj.reasoning_content.trim()
            ? msgObj.reasoning_content.trim()
            : '';

        if (!textContent && !reasoningFallback) {
          lastError = new GeminiServiceError(
            500,
            'OPENROUTER_EMPTY_RESPONSE',
            'لم تُرجع خدمة OpenRouter محتوى صالحًا. يرجى إعادة المحاولة.'
          );
          await new Promise((r) => setTimeout(r, 400));
          continue;
        }

        try {
          return stripAndExtractJson<T>(textContent || reasoningFallback);
        } catch {
          if (textContent && reasoningFallback) {
            try {
              return stripAndExtractJson<T>(reasoningFallback);
            } catch {
              // fall through to log & error
            }
          }
          const preview = (textContent || reasoningFallback).replace(/\s+/g, ' ').slice(0, 140);
          console.warn(`[OpenRouter] Invalid JSON content from ${activeModel}: ${preview}`);
          lastError = new GeminiServiceError(
            500,
            'OPENROUTER_INVALID_JSON',
            `أرجع النموذج استجابة غير قابلة للقراءة بصيغة JSON. جرّب إعادة المحاولة أو التبديل إلى نموذج آخر (مثل Gemma 4 31B أو Nemotron 3.5 Super VL).`
          );
          await new Promise((r) => setTimeout(r, 400));
          continue;
        }
      } catch (err) {
        if (err instanceof GeminiServiceError) {
          if (
            err.errorCode === 'INVALID_OPENROUTER_KEY' ||
            err.errorCode === 'OPENROUTER_CREDITS_REQUIRED' ||
            err.errorCode === 'MISSING_OPENROUTER_API_KEY' ||
            err.errorCode === 'OPENROUTER_PRIVACY_POLICY_BLOCKED' ||
            err.errorCode === 'OPENROUTER_MODEL_UNAVAILABLE'
          ) {
            throw err;
          }
          lastError = err;
          continue;
        }
        const msg = err instanceof Error ? err.message.toLowerCase() : '';
        if (msg.includes('abort') || msg.includes('timeout')) {
          lastError = new GeminiServiceError(
            500,
            'OPENROUTER_TIMEOUT',
            'انتهت مهلة الاتصال بخدمة OpenRouter. يرجى إعادة المحاولة.'
          );
          continue;
        }
        if (msg.includes('json')) {
          lastError = new GeminiServiceError(
            500,
            'OPENROUTER_INVALID_JSON',
            'تعذر قراءة استجابة JSON من OpenRouter. يرجى إعادة المحاولة.'
          );
          continue;
        }
        lastError = new GeminiServiceError(
          500,
          'OPENROUTER_NETWORK_ERROR',
          'تعذر الاتصال بخدمة OpenRouter. يرجى التحقق والمحاولة مجددًا.'
        );
      }
    }
  }

  throw (
    lastError ??
    new GeminiServiceError(
      500,
      'OPENROUTER_API_ERROR',
      'تعذر إتمام الطلب عبر OpenRouter. يرجى إعادة المحاولة.'
    )
  );
}

export async function testOpenRouterConnection(model: AllowedOpenRouterModel): Promise<{
  ok: true;
  model: AllowedOpenRouterModel;
  latencyMs: number;
}> {
  const started = Date.now();
  await callOpenRouterJson<{ ok?: boolean }>({
    model,
    systemPrompt: 'Return strictly valid JSON: {"ok": true}.',
    userPrompt: 'Ping',
    timeoutMs: 20_000,
    singleAttempt: true,
  });
  return {
    ok: true,
    model,
    latencyMs: Date.now() - started,
  };
}

export async function analyzeWordWithOpenRouter(params: {
  inputWord: string;
  model: AllowedOpenRouterModel;
}): Promise<AnalyzedWordResult> {
  const cleanWord = params.inputWord.trim().slice(0, 120);
  if (!cleanWord) {
    throw new GeminiServiceError(400, 'EMPTY_INPUT', 'يرجى إدخال كلمة صالحة للتحليل.');
  }

  const parsed = await callOpenRouterJson<
    Partial<Omit<AnalyzedWordResult, 'article'> & { article: string }>
  >({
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
    throw new GeminiServiceError(
      500,
      'OPENROUTER_INVALID_JSON',
      'استجابة OpenRouter غير مكتملة. يرجى إعادة المحاولة.'
    );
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
    throw new GeminiServiceError(
      500,
      'OPENROUTER_INVALID_JSON',
      'استجابة OpenRouter غير مكتملة. يرجى إعادة المحاولة.'
    );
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

export async function generateMeaningContentWithOpenRouter(params: {
  germanWord: string;
  partOfSpeech: string;
  arabicTranslation: string;
  proficiencyLevel: string;
  manualSentence?: string;
  manualSentenceLanguage?: 'de' | 'ar';
  excludeSentence?: string;
  model: AllowedOpenRouterModel;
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

  const parsed = await callOpenRouterJson<Partial<MeaningContentResult>>({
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
    throw new GeminiServiceError(
      500,
      'OPENROUTER_INVALID_JSON',
      'استجابة OpenRouter لا تحتوي على الجملة المطلوبة.'
    );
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

export async function conjugateVerbsWithOpenRouter(params: {
  verbs: Array<{ infinitive: string; contextualMeaning: string }>;
  model: AllowedOpenRouterModel;
}): Promise<VerbConjugationResult[]> {
  if (params.verbs.length === 0) return [];
  const targetVerbs = params.verbs.slice(0, 5);
  const allResults: VerbConjugationResult[] = [];

  for (let i = 0; i < targetVerbs.length; i += 2) {
    const chunk = targetVerbs.slice(i, i + 2);
    const parsed = await callOpenRouterJson<{ conjugations?: Array<Partial<VerbConjugationResult>> }>({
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
        'Provide complete German conjugations for these verbs in context:\n' +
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

export async function completeBatchWordsWithOpenRouter(params: {
  items: BatchImportInputItem[];
  proficiencyLevel: string;
  model: AllowedOpenRouterModel;
}): Promise<Array<{ rowIndex: number; result?: BatchCompletedItem; error?: string }>> {
  const sliced = params.items.slice(0, 10);
  const completedMap = new Map<number, BatchCompletedItem>();
  const errorMap = new Map<number, string>();
  let fatalError: GeminiServiceError | null = null;

  const isFatal = (err: unknown): err is GeminiServiceError =>
    err instanceof GeminiServiceError &&
    (err.errorCode === 'MISSING_OPENROUTER_API_KEY' ||
      err.errorCode === 'INVALID_OPENROUTER_KEY' ||
      err.errorCode === 'OPENROUTER_CREDITS_REQUIRED');

  // Pass 1: Single combined multi-word call for all items in the batch
  if (sliced.length > 0) {
    try {
      const { systemPrompt, userPrompt } = buildCombinedBatchPrompts(
        sliced,
        params.proficiencyLevel
      );
      const parsed = await callOpenRouterJson<unknown>({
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
        const message = err instanceof Error ? err.message : 'تعذر إكمال الصف عبر OpenRouter.';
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
        await new Promise((r) => setTimeout(r, 350));
        const { systemPrompt, userPrompt } = buildCombinedBatchPrompts(
          [item],
          params.proficiencyLevel
        );
        const parsed = await callOpenRouterJson<unknown>({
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
        errorMap.set(
          item.rowIndex,
          err instanceof Error ? err.message : 'تعذر إكمال الصف عبر OpenRouter.'
        );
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
        'تعذر إكمال الصف عبر OpenRouter.',
    };
  });
}

export async function evaluateSentenceWithOpenRouter(params: {
  germanWord: string;
  article?: string;
  partOfSpeech?: string;
  arabicTranslation: string;
  userSentence: string;
  proficiencyLevel?: string;
  model: AllowedOpenRouterModel;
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

  const parsed = await callOpenRouterJson<Partial<SentenceEvaluationResult>>({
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

export async function generateStoryWithOpenRouter(params: {
  words: StoryTargetWordInput[];
  format: 'story' | 'dialogue';
  length: 'short' | 'medium';
  proficiencyLevel: string;
  customTopic?: string;
  model: AllowedOpenRouterModel;
}): Promise<StoryGenerationResult> {
  if (params.words.length === 0) {
    throw new GeminiServiceError(400, 'EMPTY_INPUT', 'اختر كلمة واحدة على الأقل لتوليد القصة أو المحادثة.');
  }

  const { systemPrompt, userPrompt, normalizedLevel } = buildStoryPrompts(params);
  const parsed = await callOpenRouterJson<unknown>({
    model: params.model,
    timeoutMs: 35_000,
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
      'OPENROUTER_INVALID_JSON',
      'لم تتضمن استجابة OpenRouter جمل القصة المطلوبة. يرجى إعادة المحاولة.'
    );
  }
}

export async function runGrammarHelperWithOpenRouter(params: {
  mode: 'ask' | 'check_sentence' | 'extra_examples';
  lessonTitleArabic: string;
  lessonTitleGerman: string;
  level: string;
  userInput?: string;
  userWords?: string[];
  model: AllowedOpenRouterModel;
}): Promise<GrammarHelperResult> {
  const { systemPrompt, userPrompt } = buildGrammarHelperPrompts(params);
  const parsed = await callOpenRouterJson<unknown>({
    model: params.model,
    timeoutMs: 25_000,
    temperature: 0.35,
    systemPrompt,
    userPrompt,
  });
  return sanitizeGrammarHelperResult(parsed, params.mode);
}

export async function generateGrammarQuizWithOpenRouter(
  params: GrammarQuizRequestParams & { model: AllowedOpenRouterModel }
): Promise<GeneratedGrammarQuizResult> {
  return await assembleMinimumGrammarQuiz(params, async (neededCount, existingStems) => {
    const { systemPrompt, userPrompt } = buildGrammarQuizPrompts({
      ...params,
      neededCount,
      existingStems,
    });
    const parsed = await callOpenRouterJson<unknown>({
      model: params.model,
      timeoutMs: 45_000,
      temperature: 0.4,
      systemPrompt,
      userPrompt,
    });
    const items = sanitizeGrammarQuizQuestions(parsed);
    if (items.length === 0) {
      throw new GeminiServiceError(
        500,
        'OPENROUTER_INVALID_JSON',
        'لم تتضمن استجابة OpenRouter أسئلة الاختبار المطلوبة. يرجى إعادة المحاولة.'
      );
    }
    return items;
  });
}

export async function generateWordGrammarPracticeWithOpenRouter(params: {
  words: WordGrammarPracticeWordInput[];
  proficiencyLevel: string;
  model: AllowedOpenRouterModel;
}): Promise<WordGrammarPracticeResult> {
  if (params.words.length === 0) {
    throw new GeminiServiceError(400, 'EMPTY_INPUT', 'لا توجد كلمات كافية لتوليد اختبار القواعد.');
  }

  const { systemPrompt, userPrompt, normalizedLevel } = buildWordGrammarPracticePrompts(params);
  const parsed = await callOpenRouterJson<unknown>({
    model: params.model,
    timeoutMs: 42_000,
    temperature: 0.35,
    systemPrompt,
    userPrompt,
  });

  try {
    return sanitizeWordGrammarPracticeResult(parsed, params.words, normalizedLevel);
  } catch {
    throw new GeminiServiceError(
      500,
      'OPENROUTER_INVALID_JSON',
      'لم تتضمن استجابة OpenRouter أسئلة القواعد المطلوبة. يرجى إعادة المحاولة.'
    );
  }
}

export async function runRoleplayTurnWithOpenRouter(
  params: RoleplayTurnParams & { model: AllowedOpenRouterModel }
): Promise<RoleplayTurnResult> {
  if (params.words.length === 0) {
    throw new GeminiServiceError(400, 'EMPTY_INPUT', 'اختر كلمة واحدة على الأقل لبدء الحوار التفاعلي.');
  }
  if (params.action === 'reply' && !(params.userMessage || '').trim()) {
    throw new GeminiServiceError(400, 'EMPTY_INPUT', 'يرجى كتابة ردك بالألمانية أولاً.');
  }

  const { systemPrompt, userPrompt, isFinalTurn } = buildRoleplayTurnPrompts(params);
  const parsed = await callOpenRouterJson<unknown>({
    model: params.model,
    timeoutMs: 30_000,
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
      'OPENROUTER_INVALID_JSON',
      'لم تتضمن استجابة OpenRouter رد الحوار المطلوب. يرجى إعادة المحاولة.'
    );
  }
}

export async function generateSentenceVerbQuizWithOpenRouter(
  params: SentenceVerbQuizParams & { model: AllowedOpenRouterModel }
): Promise<SentenceVerbQuizResult> {
  if (!params.germanWord.trim()) {
    throw new GeminiServiceError(400, 'EMPTY_INPUT', 'بيانات الكلمة مطلوبة لتوليد سؤال التصريف.');
  }

  const { systemPrompt, userPrompt } = buildSentenceVerbQuizPrompts(params);
  const parsed = await callOpenRouterJson<unknown>({
    model: params.model,
    timeoutMs: 22_000,
    temperature: 0.65,
    systemPrompt,
    userPrompt,
  });

  return sanitizeSentenceVerbQuizResult(parsed);
}




