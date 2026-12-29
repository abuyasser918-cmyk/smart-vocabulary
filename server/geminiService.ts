import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

export const ALLOWED_GEMINI_MODELS = [
  'gemini-4-hydrogen',
  'gemini-3.1-flash-lite',
] as const;

export type AllowedGeminiModel = (typeof ALLOWED_GEMINI_MODELS)[number];

export const DEFAULT_GEMINI_MODEL: AllowedGeminiModel = 'gemini-4-hydrogen';

export interface AnalyzedWordResult {
  detectedLanguage: 'de' | 'ar';
  germanWord: string;
  normalizedWord: string;
  baseWord: string;
  spellingCorrection: string;
  partOfSpeech: 'اسم' | 'فعل' | 'صفة' | 'ظرف' | 'حرف_جر' | 'ضمير' | 'أداة_ربط' | 'تعبير' | 'أخرى';
  article: 'der' | 'die' | 'das' | 'die (Pl.)' | '';
  singular: string;
  plural: string;
  meanings: Array<{
    arabicTranslation: string;
    contextNote: string;
  }>;
}

export interface MeaningContentResult {
  germanSentence: string;
  arabicSentenceTranslation: string;
  extractedVerbs: Array<{
    infinitive: string;
    contextualMeaning: string;
    verbType: string;
    auxiliary: 'haben' | 'sein' | 'haben/sein';
  }>;
}

export interface PronounForms {
  ich: string;
  du: string;
  er: string;
  sie: string;
  es: string;
  wir: string;
  ihr: string;
  sie_pl: string;
  Sie: string;
}

export interface VerbConjugationResult {
  infinitive: string;
  contextualMeaning: string;
  verbType: string;
  auxiliary: 'haben' | 'sein' | 'haben/sein';
  tenses: {
    'Präsens': PronounForms;
    'Präteritum': PronounForms;
    'Perfekt': PronounForms;
    'Plusquamperfekt': PronounForms;
    'Futur I': PronounForms;
    'Futur II': PronounForms;
  };
  extraForms: {
    'Imperativ': {
      du: string;
      ihr: string;
      Sie: string;
      wir: string;
    };
    'Konjunktiv I': {
      ich: string;
      du: string;
      er: string;
      wir: string;
      ihr: string;
      sie_pl: string;
    };
    'Konjunktiv II': {
      ich: string;
      du: string;
      er: string;
      wir: string;
      ihr: string;
      sie_pl: string;
    };
    'Infinitiv': string;
    'Partizip I': string;
    'Partizip II': string;
  };
}

export class GeminiServiceError extends Error {
  status: number;
  errorCode: string;

  constructor(status: number, errorCode: string, message: string) {
    super(message);
    this.status = status;
    this.errorCode = errorCode;
  }
}

export function isGeminiModel(model: unknown): model is AllowedGeminiModel {
  return (
    typeof model === 'string' &&
    (ALLOWED_GEMINI_MODELS as readonly string[]).includes(model.trim())
  );
}

export function resolveModel(requested?: unknown): AllowedGeminiModel {
  if (isGeminiModel(requested)) {
    return requested.trim() as AllowedGeminiModel;
  }
  return DEFAULT_GEMINI_MODEL;
}

export function isGeminiConfigured(): boolean {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  return Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY');
}

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new GeminiServiceError(
      503,
      'MISSING_API_KEY',
      'مفتاح Gemini غير متوفر في بيئة الخادم. يرجى التأكد من إعداده في Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function buildThinkingConfig(model: AllowedGeminiModel, depth: 'fast' | 'medium') {
  if (model === 'gemini-3.1-flash-lite') {
    return { thinkingLevel: ThinkingLevel.MINIMAL };
  }
  return {
    thinkingLevel: depth === 'medium' ? ThinkingLevel.MEDIUM : ThinkingLevel.LOW,
  };
}

function mapGeminiError(err: unknown): GeminiServiceError {
  if (err instanceof GeminiServiceError) return err;

  const rawMsg = err instanceof Error ? err.message : String(err);
  const lower = rawMsg.toLowerCase();
  const status = typeof (err as { status?: unknown })?.status === 'number'
    ? (err as { status: number }).status
    : 0;

  if (lower.includes('timeout') || lower.includes('aborted') || status === 504) {
    return new GeminiServiceError(
      504,
      'TIMEOUT',
      'انتهت مهلة الاتصال بخدمة Gemini. يرجى إعادة المحاولة.'
    );
  }
  if (status === 503 || lower.includes('unavailable') || lower.includes('high demand')) {
    return new GeminiServiceError(
      503,
      'SERVICE_UNAVAILABLE',
      'نموذج الذكاء الاصطناعي يواجه ضغطًا مؤقتًا حاليًا. يرجى إعادة المحاولة أو اختيار gemini-3.1-flash-lite من الإعدادات.'
    );
  }
  if (lower.includes('resource_exhausted') || status === 429 || lower.includes('429') || lower.includes('quota')) {
    return new GeminiServiceError(
      429,
      'QUOTA_EXCEEDED',
      'تم تجاوز حد الاستخدام أو الحصة المجانية لنموذج Gemini. يرجى الانتظار قليلاً أو اختيار نموذج متاح ضمن الحصة المجانية من الإعدادات.'
    );
  }
  if (
    lower.includes('permission_denied') ||
    lower.includes('api_key_invalid') ||
    status === 403 ||
    status === 401
  ) {
    return new GeminiServiceError(
      403,
      'INVALID_KEY_OR_PERMISSION',
      'تعذر التحقق من صلاحية مفتاح Gemini في Settings > Secrets أو أن النموذج المختار يتطلب خطة مدفوعة.'
    );
  }
  if (status === 400 || lower.includes('invalid_argument')) {
    return new GeminiServiceError(
      400,
      'INVALID_REQUEST',
      'تعذر قبول معطيات الطلب من خدمة Gemini. يرجى مراجعة المدخلات والمحاولة مجددًا.'
    );
  }
  if (lower.includes('not_found') || status === 404) {
    return new GeminiServiceError(
      404,
      'MODEL_UNAVAILABLE',
      'النموذج المختار غير متاح حاليًا. يرجى اختيار نموذج آخر مثل gemini-3.1-flash-lite من الإعدادات.'
    );
  }
  if (lower.includes('fetch') || lower.includes('network') || lower.includes('econn')) {
    return new GeminiServiceError(
      502,
      'NETWORK_ERROR',
      'انقطع الاتصال بخدمة Gemini. يرجى التحقق من الاتصال وإعادة المحاولة.'
    );
  }
  if (lower.includes('json')) {
    return new GeminiServiceError(
      502,
      'INVALID_JSON',
      'تعذر تحليل استجابة الذكاء الاصطناعي بشكل سليم. يرجى إعادة المحاولة.'
    );
  }
  return new GeminiServiceError(
    500,
    'GEMINI_ERROR',
    'حدث خطأ غير متوقع أثناء معالجة الطلب عبر Gemini. يرجى إعادة المحاولة.'
  );
}

async function runWithRetryAndTimeout<T>(
  task: () => Promise<T>,
  timeoutMs = 20_000,
  maxRetries = 1
): Promise<T> {
  let attempt = 0;
  let lastError: unknown;

  while (attempt <= maxRetries) {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const result = await Promise.race<T>([
        task(),
        new Promise<never>((_, reject) => {
          timer = setTimeout(() => reject(new Error('Request timeout')), timeoutMs);
        }),
      ]);
      return result;
    } catch (err) {
      lastError = err;
      const mapped = mapGeminiError(err);
      const retryable =
        mapped.errorCode === 'NETWORK_ERROR' ||
        mapped.errorCode === 'INVALID_JSON' ||
        mapped.errorCode === 'SERVICE_UNAVAILABLE' ||
        mapped.errorCode === 'QUOTA_EXCEEDED';
      if (!retryable || attempt >= maxRetries) {
        throw mapped;
      }
      const delayMs = mapped.errorCode === 'QUOTA_EXCEEDED' ? 1800 * (attempt + 1) : 700 * (attempt + 1);
      await new Promise((r) => setTimeout(r, delayMs));
      attempt += 1;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }
  throw mapGeminiError(lastError);
}

async function runWithFreeModelFallback<T>(
  model: AllowedGeminiModel,
  runForModel: (activeModel: AllowedGeminiModel) => Promise<T>,
  timeoutMs = 18_000
): Promise<{ data: T; usedModel: AllowedGeminiModel }> {
  try {
    const data = await runWithRetryAndTimeout(() => runForModel(model), timeoutMs, 1);
    return { data, usedModel: model };
  } catch (err) {
    const mapped = mapGeminiError(err);
    const shouldFallbackToLite =
      model === 'gemini-4-hydrogen' &&
      (mapped.errorCode === 'SERVICE_UNAVAILABLE' ||
        mapped.errorCode === 'TIMEOUT' ||
        mapped.errorCode === 'MODEL_UNAVAILABLE');

    if (shouldFallbackToLite) {
      const fallbackModel: AllowedGeminiModel = 'gemini-3.1-flash-lite';
      const data = await runWithRetryAndTimeout(() => runForModel(fallbackModel), timeoutMs, 1);
      return { data, usedModel: fallbackModel };
    }
    throw mapped;
  }
}

const VALID_POS = new Set([
  'اسم', 'فعل', 'صفة', 'ظرف', 'حرف_جر', 'ضمير', 'أداة_ربط', 'تعبير', 'أخرى',
]);
const VALID_ARTICLES = new Set(['der', 'die', 'das', 'die (Pl.)', '']);

export function normalizePartOfSpeech(raw: unknown): AnalyzedWordResult['partOfSpeech'] {
  if (typeof raw !== 'string') return 'أخرى';
  const cleaned = raw.trim();
  if (VALID_POS.has(cleaned)) {
    return cleaned as AnalyzedWordResult['partOfSpeech'];
  }
  const lower = cleaned.toLowerCase().replace(/[\s-]+/g, '_');
  if (cleaned === 'حرف جر' || lower === 'preposition' || lower === 'prep' || lower === 'präposition') {
    return 'حرف_جر';
  }
  if (cleaned === 'أداة ربط' || lower === 'conjunction' || lower === 'conj' || lower === 'konjunktion') {
    return 'أداة_ربط';
  }
  if (lower === 'noun' || lower === 'substantiv' || lower === 'nomen' || lower === 'n') {
    return 'اسم';
  }
  if (lower === 'verb' || lower === 'v') {
    return 'فعل';
  }
  if (lower === 'adjective' || lower === 'adj' || lower === 'adjektiv') {
    return 'صفة';
  }
  if (lower === 'adverb' || lower === 'adv') {
    return 'ظرف';
  }
  if (lower === 'pronoun' || lower === 'pron' || lower === 'pronomen') {
    return 'ضمير';
  }
  if (lower === 'expression' || lower === 'phrase' || lower === 'idiom' || lower === 'redensart') {
    return 'تعبير';
  }
  return 'أخرى';
}

export function normalizeGermanArticle(raw: unknown): AnalyzedWordResult['article'] {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const lower = trimmed.toLowerCase();
  if (lower === 'none' || lower === 'null' || lower === 'undefined' || lower === 'n/a' || lower === '-') {
    return '';
  }
  if (lower === 'der') return 'der';
  if (lower === 'die') return 'die';
  if (lower === 'das') return 'das';
  if (lower === 'die (pl.)' || lower === 'die(pl.)' || lower === 'die pl' || lower === 'die pl.' || lower === 'plural' || lower === 'pl') {
    return 'die (Pl.)';
  }
  return VALID_ARTICLES.has(trimmed) ? (trimmed as AnalyzedWordResult['article']) : '';
}

export function stripAndExtractJson<T>(rawText: string): T {
  const withoutThink = rawText
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/<reasoning>[\s\S]*?<\/reasoning>/gi, '')
    .trim();

  // If a reasoning model left an unclosed <think> tag, try after the last closing tag or full text
  const cleaned = withoutThink.includes('<think>')
    ? withoutThink.slice(withoutThink.indexOf('<think>') + 7).trim()
    : withoutThink;

  const tryParse = (candidate: string): T => {
    const noTrailingCommas = candidate.replace(/,\s*([}\]])/g, '$1');
    return JSON.parse(noTrailingCommas) as T;
  };

  // 1. Direct parse
  try {
    return tryParse(cleaned);
  } catch {
    // continue
  }

  // 2. Strip outer markdown code fence
  const unfenced = cleaned
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    return tryParse(unfenced);
  } catch {
    // continue
  }

  // 3. Try any ```json ... ``` or ``` ... ``` block embedded inside prose (prefer the last one)
  const fencedMatches = Array.from(cleaned.matchAll(/```(?:json)?\s*([\s\S]*?)\s*```/gi));
  for (let i = fencedMatches.length - 1; i >= 0; i -= 1) {
    const block = fencedMatches[i]?.[1]?.trim();
    if (!block) continue;
    try {
      return tryParse(block);
    } catch {
      // continue
    }
  }

  // 4. Balanced brace/bracket extraction (prefer the last valid JSON object/array)
  const candidates: string[] = [];
  let depth = 0;
  let start = -1;
  let opener = '';
  let inString = false;
  let escaped = false;
  for (let i = 0; i < unfenced.length; i += 1) {
    const ch = unfenced[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }
    if (ch === '"') {
      inString = true;
      continue;
    }
    if (depth === 0 && (ch === '{' || ch === '[')) {
      start = i;
      opener = ch;
      depth = 1;
    } else if (depth > 0) {
      if (ch === opener) {
        depth += 1;
      } else if ((opener === '{' && ch === '}') || (opener === '[' && ch === ']')) {
        depth -= 1;
        if (depth === 0 && start >= 0) {
          candidates.push(unfenced.slice(start, i + 1));
          start = -1;
        }
      }
    }
  }
  for (let i = candidates.length - 1; i >= 0; i -= 1) {
    try {
      return tryParse(candidates[i]);
    } catch {
      // continue
    }
  }

  // 5. Final fallback: widest slice
  const firstObj = unfenced.indexOf('{');
  const lastObj = unfenced.lastIndexOf('}');
  const firstArr = unfenced.indexOf('[');
  const lastArr = unfenced.lastIndexOf(']');
  const objValid = firstObj >= 0 && lastObj > firstObj;
  const arrValid = firstArr >= 0 && lastArr > firstArr;

  if (objValid && (!arrValid || firstObj <= firstArr)) {
    try {
      return tryParse(unfenced.slice(firstObj, lastObj + 1));
    } catch {
      // try array slice below if available
    }
  }
  if (arrValid) {
    return tryParse(unfenced.slice(firstArr, lastArr + 1));
  }
  if (objValid) {
    return tryParse(unfenced.slice(firstObj, lastObj + 1));
  }
  throw new Error('JSON parse error');
}

export async function testGeminiConnection(model: AllowedGeminiModel): Promise<{
  ok: true;
  model: AllowedGeminiModel;
  latencyMs: number;
}> {
  const ai = getAiClient();
  const started = Date.now();
  const { usedModel } = await runWithFreeModelFallback(
    model,
    async (activeModel) => {
      const response = await ai.models.generateContent({
        model: activeModel,
        contents: 'Reply with OK',
        config: {
          thinkingConfig: buildThinkingConfig(activeModel, 'fast'),
        },
      });
      if (!response.text) {
        throw new Error('Empty response');
      }
      return true;
    },
    12_000
  );

  return {
    ok: true,
    model: usedModel,
    latencyMs: Date.now() - started,
  };
}

export async function analyzeWordWithGemini(params: {
  inputWord: string;
  model: AllowedGeminiModel;
  learningLanguage?: string;
  translationLanguage?: string;
}): Promise<AnalyzedWordResult> {
  const ai = getAiClient();
  const cleanWord = params.inputWord.trim().slice(0, 120);
  if (!cleanWord) {
    throw new GeminiServiceError(400, 'EMPTY_INPUT', 'يرجى إدخال كلمة صالحة للتحليل.');
  }

  const { data } = await runWithFreeModelFallback(params.model, async (activeModel) => {
    const response = await ai.models.generateContent({
      model: activeModel,
      contents: `Analyze this vocabulary input: "${cleanWord}"`,
      config: {
        systemInstruction:
          'You are an expert German-Arabic lexicographer for a personal vocabulary app. ' +
          'Detect whether the input is German (de) or Arabic (ar). ' +
          'CRITICAL RULE: If the input is German (de), return the exact user-provided German word in germanWord WITHOUT altering its spelling, capitalization, tense, conjugation, or singular/plural form (you may only separate a leading article der/die/das into "article" while keeping the rest unchanged). If the input is Arabic, translate it to the primary German vocabulary word. ' +
          'Suggest spelling correction in spellingCorrection ONLY if the user made an actual typo in the input (otherwise return empty string ""). ' +
          'Identify baseWord (lemma/root in German), partOfSpeech strictly from ["اسم","فعل","صفة","ظرف","حرف_جر","ضمير","أداة_ربط","تعبير","أخرى"], ' +
          'article strictly from ["der","die","das","die (Pl.)","none"] (use "none" when the word is not a German noun), singular and plural forms (for nouns, otherwise ""). ' +
          'List 1 to 6 distinct, common Arabic meanings/translations for the word with short Arabic contextNote distinguishing each meaning.',
        thinkingConfig: buildThinkingConfig(activeModel, 'fast'),
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            detectedLanguage: { type: Type.STRING, enum: ['de', 'ar'] },
            germanWord: { type: Type.STRING },
            baseWord: { type: Type.STRING },
            spellingCorrection: { type: Type.STRING },
            partOfSpeech: {
              type: Type.STRING,
              enum: ['اسم', 'فعل', 'صفة', 'ظرف', 'حرف_جر', 'ضمير', 'أداة_ربط', 'تعبير', 'أخرى'],
            },
            article: {
              type: Type.STRING,
              enum: ['der', 'die', 'das', 'die (Pl.)', 'none'],
            },
            singular: { type: Type.STRING },
            plural: { type: Type.STRING },
            meanings: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  arabicTranslation: { type: Type.STRING },
                  contextNote: { type: Type.STRING },
                },
                required: ['arabicTranslation', 'contextNote'],
              },
            },
          },
          required: [
            'detectedLanguage',
            'germanWord',
            'baseWord',
            'spellingCorrection',
            'partOfSpeech',
            'article',
            'singular',
            'plural',
            'meanings',
          ],
        },
      },
    });

    const rawText = response.text?.trim();
    if (!rawText) {
      throw new Error('JSON empty response');
    }
    const parsed = stripAndExtractJson<Partial<Omit<AnalyzedWordResult, 'article'> & { article: string }>>(rawText);
    const validMeanings = Array.isArray(parsed.meanings)
      ? parsed.meanings
          .filter((m) => m && typeof m.arabicTranslation === 'string' && m.arabicTranslation.trim().length > 0)
          .slice(0, 8)
          .map((m) => ({
            arabicTranslation: m.arabicTranslation.trim().slice(0, 250),
            contextNote: (typeof m.contextNote === 'string' ? m.contextNote : '').trim().slice(0, 120),
          }))
      : [];

    if (validMeanings.length === 0) {
      throw new Error('JSON missing required fields');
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
      throw new Error('JSON missing germanWord');
    }

    const rawCorrection = (typeof parsed.spellingCorrection === 'string' ? parsed.spellingCorrection : '').trim().slice(0, 120);
    const spellingCorrection =
      rawCorrection.toLowerCase() === cleanWord.toLowerCase() ||
      rawCorrection.toLowerCase() === normalizedGerman.toLowerCase()
        ? ''
        : rawCorrection;

    return {
      detectedLanguage: resolved.detectedLanguage,
      germanWord: normalizedGerman,
      normalizedWord: normalizedGerman.toLowerCase(),
      baseWord: (typeof parsed.baseWord === 'string' ? parsed.baseWord : normalizedGerman).trim().slice(0, 120) || normalizedGerman,
      spellingCorrection,
      partOfSpeech: pos,
      article: resolved.article,
      singular: (typeof parsed.singular === 'string' ? parsed.singular : '').trim().slice(0, 120),
      plural: (typeof parsed.plural === 'string' ? parsed.plural : '').trim().slice(0, 120),
      meanings: validMeanings,
    } satisfies AnalyzedWordResult;
  });

  return data;
}

export async function generateMeaningContentWithGemini(params: {
  germanWord: string;
  partOfSpeech: string;
  arabicTranslation: string;
  proficiencyLevel: string;
  manualSentence?: string;
  manualSentenceLanguage?: 'de' | 'ar';
  excludeSentence?: string;
  model: AllowedGeminiModel;
}): Promise<MeaningContentResult> {
  const ai = getAiClient();
  const level = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].includes(params.proficiencyLevel)
    ? params.proficiencyLevel
    : 'A1';

  const hasManualSentence = Boolean(params.manualSentence && params.manualSentence.trim().length > 0);
  const excludeNote =
    !hasManualSentence && params.excludeSentence && params.excludeSentence.trim().length > 0
      ? ` IMPORTANT: Do NOT reuse or slightly rephrase this existing sentence: "${params.excludeSentence.trim()}". Create a completely different sentence in a fresh, distinct context.`
      : '';

  const prompt = hasManualSentence
    ? `Word: "${params.germanWord}" (${params.partOfSpeech}), Arabic meaning: "${params.arabicTranslation}". ` +
      `The user provided this sentence (${params.manualSentenceLanguage === 'ar' ? 'Arabic' : 'German'}): "${params.manualSentence!.trim()}". ` +
      `If it is in Arabic, translate it into natural German at CEFR ${level} using the word "${params.germanWord}". ` +
      `If it is in German, keep it accurate and provide its natural Arabic translation. ` +
      `Also extract every verb appearing in the German sentence (and the word itself if it is a verb) with infinitive, brief Arabic contextualMeaning, Arabic verbType, and auxiliary ("haben", "sein", or "haben/sein").`
    : `Word: "${params.germanWord}" (${params.partOfSpeech}), Arabic meaning: "${params.arabicTranslation}". ` +
      `Generate one natural, practical German example sentence at CEFR level ${level} clearly demonstrating this specific meaning, plus its accurate Arabic translation.` +
      excludeNote +
      ` Also extract every verb appearing in the German sentence (and the word itself if it is a verb) with infinitive, brief Arabic contextualMeaning, Arabic verbType, and auxiliary ("haben", "sein", or "haben/sein").`;

  const { data } = await runWithFreeModelFallback(params.model, async (activeModel) => {
    const response = await ai.models.generateContent({
      model: activeModel,
      contents: prompt,
      config: {
        systemInstruction:
          'You are an expert German-Arabic vocabulary educator. Return strictly valid JSON matching the schema. ' +
          'Keep sentences natural, clear, and appropriate for the requested CEFR level. ' +
          'Extract all verbs used in the sentence (plus the target word if it is a verb), returning unique infinitives with their contextual meaning and exact Perfekt auxiliary (haben or sein).',
        thinkingConfig: buildThinkingConfig(activeModel, 'fast'),
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            germanSentence: { type: Type.STRING },
            arabicSentenceTranslation: { type: Type.STRING },
            extractedVerbs: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  infinitive: { type: Type.STRING },
                  contextualMeaning: { type: Type.STRING },
                  verbType: { type: Type.STRING },
                  auxiliary: { type: Type.STRING, enum: ['haben', 'sein', 'haben/sein'] },
                },
                required: ['infinitive', 'contextualMeaning', 'verbType', 'auxiliary'],
              },
            },
          },
          required: ['germanSentence', 'arabicSentenceTranslation', 'extractedVerbs'],
        },
      },
    });

    const rawText = response.text?.trim();
    if (!rawText) throw new Error('JSON empty response');
    const parsed = JSON.parse(rawText) as Partial<MeaningContentResult>;
    if (!parsed.germanSentence || !parsed.arabicSentenceTranslation) {
      throw new Error('JSON missing sentence fields');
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
    } satisfies MeaningContentResult;
  });

  return data;
}

const pronounFormsSchema = {
  type: Type.OBJECT,
  properties: {
    ich: { type: Type.STRING },
    du: { type: Type.STRING },
    er: { type: Type.STRING },
    sie: { type: Type.STRING },
    es: { type: Type.STRING },
    wir: { type: Type.STRING },
    ihr: { type: Type.STRING },
    sie_pl: { type: Type.STRING },
    Sie: { type: Type.STRING },
  },
  required: ['ich', 'du', 'er', 'sie', 'es', 'wir', 'ihr', 'sie_pl', 'Sie'],
};

export async function conjugateVerbsWithGemini(params: {
  verbs: Array<{ infinitive: string; contextualMeaning: string }>;
  model: AllowedGeminiModel;
}): Promise<VerbConjugationResult[]> {
  if (params.verbs.length === 0) return [];
  const ai = getAiClient();
  const targetVerbs = params.verbs.slice(0, 5);

  const { data } = await runWithFreeModelFallback(
    params.model,
    async (activeModel) => {
      const response = await ai.models.generateContent({
        model: activeModel,
        contents:
          `Provide complete German conjugations for these verbs in context:\n` +
          targetVerbs.map((v, i) => `${i + 1}. "${v.infinitive}" (meaning: "${v.contextualMeaning}")`).join('\n'),
        config: {
          systemInstruction:
            'You are an authoritative German verb morphology reference. ' +
            'Conjugate each verb accurately accounting for regular/irregular stem changes, separable prefixes (e.g. stehe ... auf), inseparable prefixes, reflexive pronouns if applicable, and modal/auxiliary verbs, plus correct haben/sein auxiliary for the specified meaning. ' +
            'In "verbType", describe the classification in concise Arabic (e.g., "فعل غير منتظم", "فعل منفصل منتظم", "فعل انعكاسي", "فعل مساعد"). ' +
            'Include all 6 tenses (Präsens, Präteritum, Perfekt, Plusquamperfekt, Futur I, Futur II) for all 9 pronouns (ich, du, er, sie, es, wir, ihr, sie_pl, Sie), plus Imperativ (du, ihr, Sie, wir), Konjunktiv I, Konjunktiv II, Infinitiv, Partizip I, Partizip II.',
          thinkingConfig: buildThinkingConfig(activeModel, 'medium'),
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                infinitive: { type: Type.STRING },
                contextualMeaning: { type: Type.STRING },
                verbType: { type: Type.STRING },
                auxiliary: { type: Type.STRING, enum: ['haben', 'sein', 'haben/sein'] },
                tenses: {
                  type: Type.OBJECT,
                  properties: {
                    'Präsens': pronounFormsSchema,
                    'Präteritum': pronounFormsSchema,
                    'Perfekt': pronounFormsSchema,
                    'Plusquamperfekt': pronounFormsSchema,
                    'Futur I': pronounFormsSchema,
                    'Futur II': pronounFormsSchema,
                  },
                  required: ['Präsens', 'Präteritum', 'Perfekt', 'Plusquamperfekt', 'Futur I', 'Futur II'],
                },
                extraForms: {
                  type: Type.OBJECT,
                  properties: {
                    'Imperativ': {
                      type: Type.OBJECT,
                      properties: {
                        du: { type: Type.STRING },
                        ihr: { type: Type.STRING },
                        Sie: { type: Type.STRING },
                        wir: { type: Type.STRING },
                      },
                      required: ['du', 'ihr', 'Sie', 'wir'],
                    },
                    'Konjunktiv I': {
                      type: Type.OBJECT,
                      properties: {
                        ich: { type: Type.STRING },
                        du: { type: Type.STRING },
                        er: { type: Type.STRING },
                        wir: { type: Type.STRING },
                        ihr: { type: Type.STRING },
                        sie_pl: { type: Type.STRING },
                      },
                      required: ['ich', 'du', 'er', 'wir', 'ihr', 'sie_pl'],
                    },
                    'Konjunktiv II': {
                      type: Type.OBJECT,
                      properties: {
                        ich: { type: Type.STRING },
                        du: { type: Type.STRING },
                        er: { type: Type.STRING },
                        wir: { type: Type.STRING },
                        ihr: { type: Type.STRING },
                        sie_pl: { type: Type.STRING },
                      },
                      required: ['ich', 'du', 'er', 'wir', 'ihr', 'sie_pl'],
                    },
                    'Infinitiv': { type: Type.STRING },
                    'Partizip I': { type: Type.STRING },
                    'Partizip II': { type: Type.STRING },
                  },
                  required: ['Imperativ', 'Konjunktiv I', 'Konjunktiv II', 'Infinitiv', 'Partizip I', 'Partizip II'],
                },
              },
              required: ['infinitive', 'contextualMeaning', 'verbType', 'auxiliary', 'tenses', 'extraForms'],
            },
          },
        },
      });

      const rawText = response.text?.trim();
      if (!rawText) throw new Error('JSON empty response');
      const parsed = JSON.parse(rawText) as Array<Partial<VerbConjugationResult>>;
      if (!Array.isArray(parsed)) throw new Error('JSON not array');
      return parsed
        .map((v) => sanitizeVerbConjugationItem(v))
        .filter((v): v is VerbConjugationResult => v !== null);
    },
    24_000
  );

  return data;
}

function normalizePronounForms(raw: unknown): PronounForms {
  const rec = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  return {
    ich: String(rec.ich ?? '').trim().slice(0, 120),
    du: String(rec.du ?? '').trim().slice(0, 120),
    er: String(rec.er ?? '').trim().slice(0, 120),
    sie: String(rec.sie ?? '').trim().slice(0, 120),
    es: String(rec.es ?? '').trim().slice(0, 120),
    wir: String(rec.wir ?? '').trim().slice(0, 120),
    ihr: String(rec.ihr ?? '').trim().slice(0, 120),
    sie_pl: String(rec.sie_pl ?? '').trim().slice(0, 120),
    Sie: String(rec.Sie ?? '').trim().slice(0, 120),
  };
}

export function sanitizeVerbConjugationItem(raw: Partial<VerbConjugationResult>): VerbConjugationResult | null {
  const infinitive = String(raw?.infinitive ?? '').trim().toLowerCase().slice(0, 100);
  if (!infinitive) return null;

  const contextualMeaning = (String(raw?.contextualMeaning ?? '').trim() || infinitive).slice(0, 200);
  const verbType = (String(raw?.verbType ?? '').trim() || 'فعل').slice(0, 60);
  const auxiliary =
    raw?.auxiliary === 'sein' || raw?.auxiliary === 'haben/sein' ? raw.auxiliary : 'haben';

  const tensesRaw = (raw?.tenses && typeof raw.tenses === 'object' ? raw.tenses : {}) as Record<string, unknown>;
  const extraRaw = (raw?.extraForms && typeof raw.extraForms === 'object' ? raw.extraForms : {}) as Record<string, unknown>;
  const impRaw = (extraRaw['Imperativ'] && typeof extraRaw['Imperativ'] === 'object' ? extraRaw['Imperativ'] : {}) as Record<string, unknown>;
  const k1Raw = (extraRaw['Konjunktiv I'] && typeof extraRaw['Konjunktiv I'] === 'object' ? extraRaw['Konjunktiv I'] : {}) as Record<string, unknown>;
  const k2Raw = (extraRaw['Konjunktiv II'] && typeof extraRaw['Konjunktiv II'] === 'object' ? extraRaw['Konjunktiv II'] : {}) as Record<string, unknown>;

  return {
    infinitive,
    contextualMeaning,
    verbType,
    auxiliary,
    tenses: {
      'Präsens': normalizePronounForms(tensesRaw['Präsens']),
      'Präteritum': normalizePronounForms(tensesRaw['Präteritum']),
      'Perfekt': normalizePronounForms(tensesRaw['Perfekt']),
      'Plusquamperfekt': normalizePronounForms(tensesRaw['Plusquamperfekt']),
      'Futur I': normalizePronounForms(tensesRaw['Futur I']),
      'Futur II': normalizePronounForms(tensesRaw['Futur II']),
    },
    extraForms: {
      'Imperativ': {
        du: String(impRaw.du ?? '').trim().slice(0, 120),
        ihr: String(impRaw.ihr ?? '').trim().slice(0, 120),
        Sie: String(impRaw.Sie ?? '').trim().slice(0, 120),
        wir: String(impRaw.wir ?? '').trim().slice(0, 120),
      },
      'Konjunktiv I': {
        ich: String(k1Raw.ich ?? '').trim().slice(0, 120),
        du: String(k1Raw.du ?? '').trim().slice(0, 120),
        er: String(k1Raw.er ?? '').trim().slice(0, 120),
        wir: String(k1Raw.wir ?? '').trim().slice(0, 120),
        ihr: String(k1Raw.ihr ?? '').trim().slice(0, 120),
        sie_pl: String(k1Raw.sie_pl ?? '').trim().slice(0, 120),
      },
      'Konjunktiv II': {
        ich: String(k2Raw.ich ?? '').trim().slice(0, 120),
        du: String(k2Raw.du ?? '').trim().slice(0, 120),
        er: String(k2Raw.er ?? '').trim().slice(0, 120),
        wir: String(k2Raw.wir ?? '').trim().slice(0, 120),
        ihr: String(k2Raw.ihr ?? '').trim().slice(0, 120),
        sie_pl: String(k2Raw.sie_pl ?? '').trim().slice(0, 120),
      },
      'Infinitiv': (String(extraRaw['Infinitiv'] ?? '').trim() || infinitive).slice(0, 120),
      'Partizip I': String(extraRaw['Partizip I'] ?? '').trim().slice(0, 120),
      'Partizip II': String(extraRaw['Partizip II'] ?? '').trim().slice(0, 120),
    },
  };
}

export interface BatchImportInputItem {
  rowIndex: number;
  rawWord: string;
  providedTranslation?: string;
  providedSentence?: string;
  providedSentenceTranslation?: string;
  providedImageUrl?: string;
}

export interface BatchCompletedItem {
  rowIndex: number;
  analyzed: AnalyzedWordResult;
  chosenTranslation: string;
  meaningContent: MeaningContentResult;
  providedImageUrl: string;
}

export interface RawBatchAiEntry {
  rowIndex?: unknown;
  rawWord?: unknown;
  detectedLanguage?: unknown;
  germanWord?: unknown;
  baseWord?: unknown;
  spellingCorrection?: unknown;
  partOfSpeech?: unknown;
  article?: unknown;
  singular?: unknown;
  plural?: unknown;
  chosenTranslation?: unknown;
  meanings?: Array<{ arabicTranslation?: unknown; contextNote?: unknown }>;
  germanSentence?: unknown;
  arabicSentenceTranslation?: unknown;
  extractedVerbs?: Array<{
    infinitive?: unknown;
    contextualMeaning?: unknown;
    verbType?: unknown;
    auxiliary?: unknown;
  }>;
}

export function hasArabicChars(text: string): boolean {
  return /[\u0600-\u06FF]/.test(text);
}

const LEADING_GERMAN_ARTICLE_RE = /^(der|die\s*\(\s*pl\.?\s*\)|die|das)\s+(.+)$/i;

export function resolvePreservedGermanWord(params: {
  rawInput: string;
  aiGermanWord?: unknown;
  aiArticle?: unknown;
  aiDetectedLanguage?: unknown;
}): {
  detectedLanguage: 'de' | 'ar';
  germanWord: string;
  article: AnalyzedWordResult['article'];
} {
  const cleanInput = params.rawInput.replace(/\s+/g, ' ').trim().slice(0, 120);
  const inputHasArabic = hasArabicChars(cleanInput);
  const normalizedAiArticle = normalizeGermanArticle(params.aiArticle);

  // If user entered non-Arabic text (German word/phrase), preserve exact spelling, casing, tense, and number verbatim.
  if (cleanInput && !inputHasArabic) {
    const match = cleanInput.match(LEADING_GERMAN_ARTICLE_RE);
    if (match) {
      const explicitArt = normalizeGermanArticle(match[1]);
      const bareWord = match[2].trim().slice(0, 120);
      if (bareWord && explicitArt) {
        return {
          detectedLanguage: 'de',
          germanWord: bareWord,
          article: explicitArt,
        };
      }
    }

    return {
      detectedLanguage: 'de',
      germanWord: cleanInput,
      article: normalizedAiArticle,
    };
  }

  // Input is Arabic -> use AI's German word, stripping any accidental leading article
  let aiGerman =
    typeof params.aiGermanWord === 'string'
      ? params.aiGermanWord.replace(/\s+/g, ' ').trim().slice(0, 120)
      : '';
  let article = normalizedAiArticle;
  const aiMatch = aiGerman.match(LEADING_GERMAN_ARTICLE_RE);
  if (aiMatch) {
    const aiLeadArt = normalizeGermanArticle(aiMatch[1]);
    const rest = aiMatch[2].trim().slice(0, 120);
    if (rest) {
      if (!article && aiLeadArt) {
        article = aiLeadArt;
      }
      aiGerman = rest;
    }
  }

  return {
    detectedLanguage: inputHasArabic || params.aiDetectedLanguage === 'ar' ? 'ar' : 'de',
    germanWord: aiGerman,
    article,
  };
}

export function buildLocalBatchFallbackItem(item: BatchImportInputItem): BatchCompletedItem | null {
  const raw = item.rawWord.replace(/\s+/g, ' ').trim().slice(0, 120);
  const providedTrans = item.providedTranslation?.trim().slice(0, 250) ?? '';
  if (!raw || !providedTrans) {
    return null;
  }

  let germanWord = raw;
  let chosenTranslation = providedTrans;
  let detectedLanguage: 'de' | 'ar' = 'de';
  let article: AnalyzedWordResult['article'] = '';
  let partOfSpeech: AnalyzedWordResult['partOfSpeech'] = 'أخرى';
  let singular = '';

  if (hasArabicChars(raw) && !hasArabicChars(providedTrans)) {
    // User placed Arabic in word column and German in translation column
    detectedLanguage = 'ar';
    germanWord = providedTrans.replace(/\s+/g, ' ').trim().slice(0, 120);
    chosenTranslation = raw.slice(0, 250);
  } else if (hasArabicChars(raw)) {
    return null;
  }

  const articleMatch = germanWord.match(LEADING_GERMAN_ARTICLE_RE);
  if (articleMatch) {
    const matchedArticle = normalizeGermanArticle(articleMatch[1]);
    const rest = articleMatch[2].trim();
    if (rest && matchedArticle) {
      article = matchedArticle;
      germanWord = rest.slice(0, 120);
      partOfSpeech = 'اسم';
      singular = matchedArticle === 'die (Pl.)' ? '' : germanWord;
    }
  }

  const normalized = germanWord.toLowerCase();
  const sentence = (item.providedSentence?.trim() || '').slice(0, 500);
  const sentenceTrans = (item.providedSentenceTranslation?.trim() || '').slice(0, 500);

  return {
    rowIndex: item.rowIndex,
    analyzed: {
      detectedLanguage,
      germanWord,
      normalizedWord: normalized,
      baseWord: germanWord,
      spellingCorrection: '',
      partOfSpeech,
      article,
      singular,
      plural: '',
      meanings: [{ arabicTranslation: chosenTranslation, contextNote: '' }],
    },
    chosenTranslation,
    meaningContent: {
      germanSentence: sentence,
      arabicSentenceTranslation: sentenceTrans,
      extractedVerbs: [],
    },
    providedImageUrl: item.providedImageUrl?.trim() || '',
  };
}

export function buildCombinedBatchPrompts(
  items: BatchImportInputItem[],
  proficiencyLevel: string
): { systemPrompt: string; userPrompt: string } {
  const level = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].includes(proficiencyLevel)
    ? proficiencyLevel
    : 'A1';

  const systemPrompt =
    'You are an expert German-Arabic lexicographer and language educator. ' +
    'Process EVERY vocabulary entry provided by the user in a single JSON response.\n' +
    'Return strictly valid JSON with exact structure:\n' +
    '{\n' +
    '  "items": [\n' +
    '    {\n' +
    '      "rowIndex": number (MUST match input rowIndex),\n' +
    '      "detectedLanguage": "de" | "ar",\n' +
    '      "germanWord": string (CRITICAL: if rawWord is German, copy rawWord EXACTLY without modifying spelling, capitalization, verb conjugation, or plural/singular — only move leading der/die/das into "article"; if rawWord is Arabic, provide the primary German word),\n' +
    '      "baseWord": string (German lemma/root),\n' +
    '      "spellingCorrection": string (ONLY if input has an actual typo, else ""),\n' +
    '      "partOfSpeech": "اسم" | "فعل" | "صفة" | "ظرف" | "حرف_جر" | "ضمير" | "أداة_ربط" | "تعبير" | "أخرى",\n' +
    '      "article": "der" | "die" | "das" | "die (Pl.)" | "none",\n' +
    '      "singular": string (singular German noun if noun, else ""),\n' +
    '      "plural": string (plural German noun if noun, else ""),\n' +
    '      "meanings": [{"arabicTranslation": string, "contextNote": string}] (1 to 4 concise Arabic meanings),\n' +
    '      "chosenTranslation": string (primary Arabic meaning; if providedTranslation was given, preserve or refine it cleanly),\n' +
    '      "germanSentence": string (one natural German example sentence at CEFR ' +
    level +
    ' using the exact German word, or keep providedSentence if given),\n' +
    '      "arabicSentenceTranslation": string (accurate Arabic translation of germanSentence, or preserve providedSentenceTranslation if given),\n' +
    '      "extractedVerbs": [{"infinitive": string, "contextualMeaning": string, "verbType": string, "auxiliary": "haben" | "sein" | "haben/sein"}]\n' +
    '    }\n' +
    '  ]\n' +
    '}\n' +
    'Important rules:\n' +
    '- Return one object inside "items" for EVERY input rowIndex.\n' +
    '- NEVER rewrite, lemmatize, re-capitalize, or change the user\'s German rawWord.\n' +
    '- Keep contextNote, verbType, and contextualMeaning strictly in concise Arabic.\n' +
    '- Do NOT omit any row.';

  const serializedRows = items.map((item) => ({
    rowIndex: item.rowIndex,
    rawWord: item.rawWord,
    ...(item.providedTranslation?.trim() ? { providedTranslation: item.providedTranslation.trim() } : {}),
    ...(item.providedSentence?.trim() ? { providedSentence: item.providedSentence.trim() } : {}),
    ...(item.providedSentenceTranslation?.trim()
      ? { providedSentenceTranslation: item.providedSentenceTranslation.trim() }
      : {}),
  }));

  const userPrompt =
    `Process these ${items.length} vocabulary rows at CEFR level ${level} and return {"items": [...]}:\n` +
    JSON.stringify(serializedRows);

  return { systemPrompt, userPrompt };
}

export function sanitizeBatchCombinedEntry(
  rawEntry: RawBatchAiEntry | null | undefined,
  item: BatchImportInputItem
): BatchCompletedItem | null {
  if (!rawEntry || typeof rawEntry !== 'object') return null;

  const resolved = resolvePreservedGermanWord({
    rawInput: item.rawWord,
    aiGermanWord: rawEntry.germanWord,
    aiArticle: rawEntry.article,
    aiDetectedLanguage: rawEntry.detectedLanguage,
  });

  const germanWord = resolved.germanWord;
  if (!germanWord) return null;
  const article = resolved.article;

  const validMeanings = Array.isArray(rawEntry.meanings)
    ? rawEntry.meanings
        .filter((m) => m && typeof m.arabicTranslation === 'string' && m.arabicTranslation.trim().length > 0)
        .slice(0, 6)
        .map((m) => ({
          arabicTranslation: String(m.arabicTranslation).trim().slice(0, 250),
          contextNote: (typeof m.contextNote === 'string' ? m.contextNote : '').trim().slice(0, 120),
        }))
    : [];

  const rawChosen =
    typeof rawEntry.chosenTranslation === 'string' ? rawEntry.chosenTranslation.trim() : '';
  const chosenTranslation = (
    item.providedTranslation?.trim() ||
    rawChosen ||
    validMeanings[0]?.arabicTranslation ||
    ''
  ).slice(0, 250);

  if (!chosenTranslation) {
    return null;
  }

  if (validMeanings.length === 0) {
    validMeanings.push({ arabicTranslation: chosenTranslation, contextNote: '' });
  }

  const cleanWord = item.rawWord.trim();
  const rawCorrection =
    typeof rawEntry.spellingCorrection === 'string' ? rawEntry.spellingCorrection.trim().slice(0, 120) : '';
  const spellingCorrection =
    rawCorrection.toLowerCase() === cleanWord.toLowerCase() ||
    rawCorrection.toLowerCase() === germanWord.toLowerCase()
      ? ''
      : rawCorrection;

  const baseWord =
    (typeof rawEntry.baseWord === 'string' && rawEntry.baseWord.trim()
      ? rawEntry.baseWord.trim()
      : germanWord
    ).slice(0, 120) || germanWord;

  const partOfSpeech = normalizePartOfSpeech(rawEntry.partOfSpeech);

  const germanSentence = (
    item.providedSentence?.trim() ||
    (typeof rawEntry.germanSentence === 'string' ? rawEntry.germanSentence.trim() : '')
  ).slice(0, 500);

  const arabicSentenceTranslation = (
    item.providedSentenceTranslation?.trim() ||
    (typeof rawEntry.arabicSentenceTranslation === 'string'
      ? rawEntry.arabicSentenceTranslation.trim()
      : '')
  ).slice(0, 500);

  const extractedVerbs = Array.isArray(rawEntry.extractedVerbs)
    ? rawEntry.extractedVerbs
        .filter((v) => v && typeof v.infinitive === 'string' && v.infinitive.trim().length > 0)
        .slice(0, 10)
        .map((v) => ({
          infinitive: String(v.infinitive).trim().toLowerCase().slice(0, 100),
          contextualMeaning: (
            typeof v.contextualMeaning === 'string' && v.contextualMeaning.trim()
              ? v.contextualMeaning.trim()
              : chosenTranslation
          ).slice(0, 200),
          verbType: (
            typeof v.verbType === 'string' && v.verbType.trim() ? v.verbType.trim() : 'فعل'
          ).slice(0, 60),
          auxiliary: (v.auxiliary === 'sein' || v.auxiliary === 'haben/sein'
            ? v.auxiliary
            : 'haben') as 'haben' | 'sein' | 'haben/sein',
        }))
    : [];

  return {
    rowIndex: item.rowIndex,
    analyzed: {
      detectedLanguage: resolved.detectedLanguage,
      germanWord,
      normalizedWord: germanWord.toLowerCase(),
      baseWord,
      spellingCorrection,
      partOfSpeech,
      article,
      singular: (typeof rawEntry.singular === 'string' ? rawEntry.singular : '').trim().slice(0, 120),
      plural: (typeof rawEntry.plural === 'string' ? rawEntry.plural : '').trim().slice(0, 120),
      meanings: validMeanings,
    },
    chosenTranslation,
    meaningContent: {
      germanSentence,
      arabicSentenceTranslation,
      extractedVerbs,
    },
    providedImageUrl: item.providedImageUrl?.trim() || '',
  };
}

export function matchBatchEntriesToItems(
  parsed: unknown,
  items: BatchImportInputItem[]
): Map<number, BatchCompletedItem> {
  const rawList: RawBatchAiEntry[] = Array.isArray(parsed)
    ? (parsed as RawBatchAiEntry[])
    : parsed && typeof parsed === 'object' && Array.isArray((parsed as { items?: unknown }).items)
    ? ((parsed as { items: RawBatchAiEntry[] }).items)
    : parsed && typeof parsed === 'object'
    ? [parsed as RawBatchAiEntry]
    : [];

  const matched = new Map<number, BatchCompletedItem>();

  for (const entry of rawList) {
    if (!entry || typeof entry !== 'object') continue;
    const rowIdxNum = Number(entry.rowIndex);
    let targetItem = items.find((i) => i.rowIndex === rowIdxNum && !matched.has(i.rowIndex));

    if (!targetItem && typeof entry.rawWord === 'string' && entry.rawWord.trim()) {
      const lowerRaw = entry.rawWord.trim().toLowerCase();
      targetItem = items.find(
        (i) => i.rawWord.trim().toLowerCase() === lowerRaw && !matched.has(i.rowIndex)
      );
    }

    if (!targetItem && items.length === 1 && rawList.length === 1) {
      targetItem = items[0];
    }

    if (targetItem) {
      const sanitized = sanitizeBatchCombinedEntry(entry, targetItem);
      if (sanitized) {
        matched.set(targetItem.rowIndex, sanitized);
      }
    }
  }

  return matched;
}

async function completeSingleBatchChunkWithGemini(params: {
  items: BatchImportInputItem[];
  proficiencyLevel: string;
  model: AllowedGeminiModel;
}): Promise<Map<number, BatchCompletedItem>> {
  const ai = getAiClient();
  const { systemPrompt, userPrompt } = buildCombinedBatchPrompts(
    params.items,
    params.proficiencyLevel
  );

  const { data } = await runWithFreeModelFallback(
    params.model,
    async (activeModel) => {
      const response = await ai.models.generateContent({
        model: activeModel,
        contents: userPrompt,
        config: {
          systemInstruction: systemPrompt,
          thinkingConfig: buildThinkingConfig(activeModel, 'fast'),
          responseMimeType: 'application/json',
        },
      });
      const rawText = response.text?.trim();
      if (!rawText) throw new Error('JSON empty response');
      const parsed = stripAndExtractJson<unknown>(rawText);
      const map = matchBatchEntriesToItems(parsed, params.items);
      if (map.size === 0) {
        throw new Error('JSON missing required batch items');
      }
      return map;
    },
    params.items.length > 1 ? 30_000 : 20_000
  );

  return data;
}

export async function completeBatchWordsWithGemini(params: {
  items: BatchImportInputItem[];
  proficiencyLevel: string;
  model: AllowedGeminiModel;
}): Promise<Array<{ rowIndex: number; result?: BatchCompletedItem; error?: string }>> {
  const sliced = params.items.slice(0, 10);
  const completedMap = new Map<number, BatchCompletedItem>();
  const errorMap = new Map<number, string>();
  let fatalError: GeminiServiceError | null = null;

  // Step 1: Single combined multi-word call for all items in the batch
  if (sliced.length > 0) {
    try {
      const batchMap = await completeSingleBatchChunkWithGemini({
        items: sliced,
        proficiencyLevel: params.proficiencyLevel,
        model: params.model,
      });
      for (const [idx, val] of batchMap.entries()) {
        completedMap.set(idx, val);
      }
    } catch (err) {
      const mapped = mapGeminiError(err);
      if (mapped.errorCode === 'MISSING_API_KEY' || mapped.errorCode === 'INVALID_KEY_OR_PERMISSION') {
        fatalError = mapped;
      } else {
        for (const item of sliced) {
          errorMap.set(item.rowIndex, mapped.message);
        }
      }
    }
  }

  // Step 2: Single-item combined fallback for any rows missed by the multi-word call
  if (!fatalError && sliced.length > 1) {
    const missingItems = sliced.filter((item) => !completedMap.has(item.rowIndex));
    for (const item of missingItems) {
      try {
        const singleMap = await completeSingleBatchChunkWithGemini({
          items: [item],
          proficiencyLevel: params.proficiencyLevel,
          model: params.model,
        });
        const found = singleMap.get(item.rowIndex);
        if (found) {
          completedMap.set(item.rowIndex, found);
          errorMap.delete(item.rowIndex);
        }
      } catch (err) {
        const mapped = mapGeminiError(err);
        errorMap.set(item.rowIndex, mapped.message);
        if (mapped.errorCode === 'MISSING_API_KEY' || mapped.errorCode === 'INVALID_KEY_OR_PERMISSION') {
          fatalError = mapped;
          break;
        }
      }
    }
  }

  // Step 3: Local fallback when user provided translation in Excel (zero-fail guarantee)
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
        'تعذر إكمال الصف عبر الذكاء الاصطناعي.',
    };
  });
}

export interface SentenceEvaluationResult {
  isCorrect: boolean;
  usedTargetWord: boolean;
  correctedSentence: string;
  arabicTranslation: string;
  explanationArabic: string;
}

export function sanitizeSentenceEvaluation(
  raw: Partial<SentenceEvaluationResult> | null | undefined,
  fallbackSentence: string
): SentenceEvaluationResult {
  const usedTargetWord = Boolean(raw?.usedTargetWord);
  const isCorrect = Boolean(raw?.isCorrect) && usedTargetWord;
  const rawCorrected = typeof raw?.correctedSentence === 'string' ? raw.correctedSentence.trim() : '';
  const correctedSentence = (rawCorrected || fallbackSentence.trim()).slice(0, 500);
  const arabicTranslation = (
    typeof raw?.arabicTranslation === 'string' ? raw.arabicTranslation.trim() : ''
  ).slice(0, 500);
  const rawExplanation =
    typeof raw?.explanationArabic === 'string' ? raw.explanationArabic.trim() : '';
  const explanationArabic = (
    rawExplanation ||
    (isCorrect
      ? 'جملة صحيحة ومناسبة لاستخدام الكلمة.'
      : !usedTargetWord
      ? 'لم يتم استخدام الكلمة المطلوبة أو تصريفها داخل الجملة بشكل واضح.'
      : 'يوجد خطأ لغوي أو نحوي في الجملة. راجع الجملة المصححة أعلاه.')
  ).slice(0, 800);

  return {
    isCorrect,
    usedTargetWord,
    correctedSentence,
    arabicTranslation,
    explanationArabic,
  };
}

export async function evaluateSentenceWithGemini(params: {
  germanWord: string;
  article?: string;
  partOfSpeech?: string;
  arabicTranslation: string;
  userSentence: string;
  proficiencyLevel?: string;
  model: AllowedGeminiModel;
}): Promise<SentenceEvaluationResult> {
  const ai = getAiClient();
  const cleanWord = params.germanWord.trim().slice(0, 120);
  const cleanUserSentence = params.userSentence.trim().slice(0, 500);
  if (!cleanWord || !cleanUserSentence) {
    throw new GeminiServiceError(400, 'EMPTY_INPUT', 'الكلمة والجملة الألمانية مطلوبتان للتقييم.');
  }

  const targetDisplay = `${params.article ? `${params.article.trim()} ` : ''}${cleanWord}`.slice(0, 140);
  const posText = (params.partOfSpeech || 'كلمة').trim().slice(0, 40);
  const meaningText = params.arabicTranslation.trim().slice(0, 250);
  const levelText = (params.proficiencyLevel || 'A1').trim().slice(0, 10);

  const { data } = await runWithFreeModelFallback(
    params.model,
    async (activeModel) => {
      const response = await ai.models.generateContent({
        model: activeModel,
        contents:
          `Target German word: "${targetDisplay}" (part of speech: ${posText}, Arabic meaning: "${meaningText}", learner CEFR level: ${levelText}).\n` +
          `Learner sentence: "${cleanUserSentence}"\n` +
          'Evaluate the sentence.',
        config: {
          systemInstruction:
            'You are a patient, accurate German language teacher helping an Arabic-speaking learner practice writing German sentences.\n' +
            'Evaluate whether the learner wrote a grammatically correct, natural German sentence that actually uses the target word (including valid inflected, plural, conjugated, or separable-prefix forms).\n' +
            'Rules:\n' +
            '1. usedTargetWord: true if the sentence uses the target word (or a valid grammatical inflection/conjugation/case form of it) matching its meaning; false if missing or misused.\n' +
            '2. isCorrect: true ONLY if usedTargetWord is true AND the sentence has no grammar, conjugation, article/case, word-order, or spelling mistakes (do NOT fail solely for a missing trailing period).\n' +
            '3. correctedSentence: If there are any mistakes or missing target word, provide the natural corrected German sentence preserving the learner’s intended meaning as closely as possible (using the target word). If isCorrect is true, return the cleanly punctuated/capitalized version of the learner sentence.\n' +
            '4. arabicTranslation: Accurate natural Arabic translation of correctedSentence.\n' +
            '5. explanationArabic: Clear, concise feedback strictly in Arabic (1 to 3 sentences). If incorrect, explain the exact error (e.g., أداة التعريف، حالة الإعراب، تصريف الفعل، ترتيب الجملة) and why the correction fixes it. If correct, praise briefly and mention any helpful grammar highlight.',
          thinkingConfig: buildThinkingConfig(activeModel, 'fast'),
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              isCorrect: { type: Type.BOOLEAN },
              usedTargetWord: { type: Type.BOOLEAN },
              correctedSentence: { type: Type.STRING },
              arabicTranslation: { type: Type.STRING },
              explanationArabic: { type: Type.STRING },
            },
            required: [
              'isCorrect',
              'usedTargetWord',
              'correctedSentence',
              'arabicTranslation',
              'explanationArabic',
            ],
          },
        },
      });

      const rawText = response.text?.trim();
      if (!rawText) {
        throw new Error('JSON empty response');
      }
      const parsed = JSON.parse(rawText) as Partial<SentenceEvaluationResult>;
      return sanitizeSentenceEvaluation(parsed, cleanUserSentence);
    },
    22_000
  );

  return data;
}

export interface StoryTargetWordInput {
  germanWord: string;
  arabicTranslation: string;
  article?: string;
  partOfSpeech?: string;
}

export interface StorySentence {
  speaker: string;
  german: string;
  arabic: string;
  matchedWords: string[];
}

export interface StoryComprehensionQuestion {
  questionArabic: string;
  options: string[];
  correctIndex: number;
}

export interface StoryGenerationResult {
  format: 'story' | 'dialogue';
  titleGerman: string;
  titleArabic: string;
  summaryArabic?: string;
  level: string;
  sentences: StorySentence[];
  usedWords: Array<{ germanWord: string; arabicTranslation: string }>;
  comprehensionQuestions: StoryComprehensionQuestion[];
}

export function buildStoryPrompts(params: {
  words: StoryTargetWordInput[];
  format: 'story' | 'dialogue';
  length: 'short' | 'medium';
  proficiencyLevel: string;
  customTopic?: string;
}): { systemPrompt: string; userPrompt: string; normalizedLevel: string } {
  const normalizedLevel = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].includes(params.proficiencyLevel)
    ? params.proficiencyLevel
    : 'A1';
  const sentenceRange = params.length === 'medium' ? '9 to 12' : '6 to 8';
  const cleanTopic = (params.customTopic || '').trim().slice(0, 120);

  const formatSpecificGuidance =
    params.format === 'dialogue'
      ? '- Write ONE continuous, realistic two-person conversation in a single clear setting.\n' +
        '- Every turn MUST directly answer, react to, or build on what the other speaker just said (natural turn-taking, follow-up questions, pronouns referring back to prior turns).\n' +
        '- NEVER have two speakers state disconnected random facts.'
      : '- Write ONE unified, logical mini-story with clear cause-and-effect progression:\n' +
        '  1) Setup (who, where, and what situation/goal they have),\n' +
        '  2) Connected middle steps / small twist or action where each sentence follows naturally from the previous one,\n' +
        '  3) Satisfying natural ending/resolution.\n' +
        '- Maintain consistent characters, time, and place throughout. Connect sentences using natural German connectors and back-references (e.g. deshalb, dann, danach, aber, weil, dort, er/sie, dieses...).';

  const systemPrompt =
    'You are an award-winning German language author and curriculum designer for Arabic speakers.\n' +
    `Your task is to write ONE genuinely coherent, logical, realistic German ${
      params.format === 'dialogue' ? 'dialogue between 2 speakers' : 'short story'
    } at CEFR level ${normalizedLevel} (${sentenceRange} sentences/turns).\n\n` +
    'CRITICAL COHERENCE RULES (HIGHEST PRIORITY):\n' +
    '1. STORY LOGIC ALWAYS WINS OVER WORD COUNT. Never write disconnected, random, or absurd sentences just to squeeze in more vocabulary words.\n' +
    '2. If the provided word list contains unrelated words, pick ONE realistic everyday scenario (or topic) where 4 to 8 of those words fit naturally together, and SKIP any word that does not logically belong in the scene.\n' +
    '3. Plan the full plot FIRST inside "narrativePlan" before writing any sentence, ensuring every sentence flows seamlessly from the previous one.\n' +
    formatSpecificGuidance +
    '\n4. Keep German grammar, phrasing, and vocabulary strictly appropriate for CEFR ' +
    normalizedLevel +
    ', using accurate inflections/articles/verb conjugations.\n' +
    '5. Include 2 comprehensionQuestions in Arabic that test actual understanding of the plot/meaning.\n\n' +
    'Return strictly valid JSON matching this exact structure:\n' +
    '{\n' +
    '  "narrativePlan": {\n' +
    '    "setting": string (where/when the scene happens),\n' +
    '    "characters": string (who is involved),\n' +
    '    "plotSummaryArabic": string (1 clear Arabic sentence summarizing the connected storyline or conversation goal)\n' +
    '  },\n' +
    '  "titleGerman": string,\n' +
    '  "titleArabic": string,\n' +
    '  "sentences": [\n' +
    '    {\n' +
    `      "speaker": string (${
      params.format === 'dialogue' ? 'speaker name like "Lukas" or "Sara"' : '""'
    }),\n` +
    '      "german": string (one natural German sentence continuing the exact same story/dialogue),\n' +
    '      "arabic": string (fluent, natural Arabic translation matching the story context),\n' +
    '      "matchedWords": string[] (exact germanWord values from the target list used in this sentence, including conjugated/inflected forms)\n' +
    '    }\n' +
    '  ],\n' +
    '  "comprehensionQuestions": [\n' +
    '    {\n' +
    '      "questionArabic": string (concise reading comprehension question in Arabic about the plot),\n' +
    '      "options": [string, string, string] (3 short Arabic choices),\n' +
    '      "correctIndex": number (0, 1, or 2)\n' +
    '    }\n' +
    '  ]\n' +
    '}';

  const wordListText = params.words
    .slice(0, 15)
    .map((w, idx) => {
      const display = `${w.article ? `${w.article.trim()} ` : ''}${w.germanWord.trim()}`;
      return `${idx + 1}. "${display}" (germanWord: "${w.germanWord.trim()}", Arabic: "${w.arabicTranslation.trim()}")`;
    })
    .join('\n');

  const userPrompt =
    `Format: ${params.format}\n` +
    `CEFR Level: ${normalizedLevel}\n` +
    `Target length: ${sentenceRange} connected sentences\n` +
    (cleanTopic ? `Required Theme / Setting: "${cleanTopic}"\n` : '') +
    `Candidate vocabulary words (use ONLY the ones that fit naturally into one cohesive plot; skip words that would break logic):\n${wordListText}`;

  return { systemPrompt, userPrompt, normalizedLevel };
}

function doesSentenceContainWord(sentenceGerman: string, germanWord: string): boolean {
  const textLower = sentenceGerman.toLowerCase();
  const wordLower = germanWord.trim().toLowerCase();
  if (!wordLower) return false;
  if (textLower.includes(wordLower)) return true;

  // Match separable verb or German verb infinitive stem (e.g. "kaufen" -> "kauf", "einkaufen" -> "kauf")
  if (wordLower.length >= 5 && wordLower.endsWith('en')) {
    const stem = wordLower.slice(0, -2);
    if (stem.length >= 3 && textLower.includes(stem)) return true;
  } else if (wordLower.length >= 4 && wordLower.endsWith('n')) {
    const stem = wordLower.slice(0, -1);
    if (stem.length >= 3 && textLower.includes(stem)) return true;
  }
  return false;
}

export function sanitizeStoryGenerationResult(
  raw: unknown,
  params: {
    words: StoryTargetWordInput[];
    format: 'story' | 'dialogue';
    normalizedLevel: string;
  }
): StoryGenerationResult {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const rawSentences = Array.isArray(obj.sentences) ? obj.sentences : [];

  const targetByLower = new Map<string, StoryTargetWordInput>();
  for (const w of params.words) {
    const gw = w.germanWord.trim();
    if (gw) targetByLower.set(gw.toLowerCase(), w);
  }

  const usedSet = new Map<string, { germanWord: string; arabicTranslation: string }>();

  const sentences: StorySentence[] = rawSentences
    .filter((s) => s && typeof s === 'object' && typeof (s as { german?: unknown }).german === 'string')
    .map((s) => {
      const rec = s as Record<string, unknown>;
      const german = String(rec.german ?? '').trim().slice(0, 600);
      const arabic = String(rec.arabic ?? '').trim().slice(0, 600);
      const speaker = params.format === 'dialogue' ? String(rec.speaker ?? '').trim().slice(0, 50) : '';

      const matched = new Set<string>();
      const rawMatched = Array.isArray(rec.matchedWords) ? rec.matchedWords : [];
      for (const m of rawMatched) {
        if (typeof m !== 'string') continue;
        const found = targetByLower.get(m.trim().toLowerCase());
        if (found) {
          matched.add(found.germanWord.trim());
        }
      }
      for (const w of params.words) {
        if (doesSentenceContainWord(german, w.germanWord)) {
          matched.add(w.germanWord.trim());
        }
      }

      for (const gw of matched) {
        const meta = targetByLower.get(gw.toLowerCase());
        if (meta && !usedSet.has(gw.toLowerCase())) {
          usedSet.set(gw.toLowerCase(), {
            germanWord: meta.germanWord.trim(),
            arabicTranslation: meta.arabicTranslation.trim(),
          });
        }
      }

      return {
        speaker,
        german,
        arabic,
        matchedWords: Array.from(matched),
      };
    })
    .filter((s) => s.german.length > 0)
    .slice(0, 15);

  if (sentences.length === 0) {
    throw new Error('JSON missing story sentences');
  }

  const rawQuestions = Array.isArray(obj.comprehensionQuestions) ? obj.comprehensionQuestions : [];
  const comprehensionQuestions: StoryComprehensionQuestion[] = rawQuestions
    .filter((q) => q && typeof q === 'object')
    .map((q) => {
      const rec = q as Record<string, unknown>;
      const questionArabic = String(rec.questionArabic ?? '').trim().slice(0, 250);
      const options = Array.isArray(rec.options)
        ? rec.options.map((o) => String(o ?? '').trim().slice(0, 150)).filter(Boolean).slice(0, 4)
        : [];
      const rawIdx = Number(rec.correctIndex);
      const correctIndex =
        Number.isFinite(rawIdx) && rawIdx >= 0 && rawIdx < options.length ? Math.floor(rawIdx) : 0;
      return { questionArabic, options, correctIndex };
    })
    .filter((q) => q.questionArabic.length > 0 && q.options.length >= 2)
    .slice(0, 3);

  const defaultGermanTitle = params.format === 'dialogue' ? 'Alltagsgespräch' : 'Kurze Geschichte';
  const defaultArabicTitle = params.format === 'dialogue' ? 'محادثة يومية من كلماتك' : 'قصة قصيرة من كلماتك';
  const narrativePlan =
    obj.narrativePlan && typeof obj.narrativePlan === 'object'
      ? (obj.narrativePlan as Record<string, unknown>)
      : null;
  const summaryArabic =
    narrativePlan && typeof narrativePlan.plotSummaryArabic === 'string'
      ? narrativePlan.plotSummaryArabic.trim().slice(0, 260)
      : typeof obj.summaryArabic === 'string'
      ? obj.summaryArabic.trim().slice(0, 260)
      : undefined;

  return {
    format: params.format,
    titleGerman: (typeof obj.titleGerman === 'string' && obj.titleGerman.trim()
      ? obj.titleGerman.trim()
      : defaultGermanTitle
    ).slice(0, 160),
    titleArabic: (typeof obj.titleArabic === 'string' && obj.titleArabic.trim()
      ? obj.titleArabic.trim()
      : defaultArabicTitle
    ).slice(0, 200),
    summaryArabic: summaryArabic || undefined,
    level: params.normalizedLevel,
    sentences,
    usedWords: Array.from(usedSet.values()),
    comprehensionQuestions,
  };
}

export async function generateStoryWithGemini(params: {
  words: StoryTargetWordInput[];
  format: 'story' | 'dialogue';
  length: 'short' | 'medium';
  proficiencyLevel: string;
  customTopic?: string;
  model: AllowedGeminiModel;
}): Promise<StoryGenerationResult> {
  if (params.words.length === 0) {
    throw new GeminiServiceError(400, 'EMPTY_INPUT', 'اختر كلمة واحدة على الأقل لتوليد القصة أو المحادثة.');
  }

  const ai = getAiClient();
  const { systemPrompt, userPrompt, normalizedLevel } = buildStoryPrompts(params);

  const { data } = await runWithFreeModelFallback(
    params.model,
    async (activeModel) => {
      const response = await ai.models.generateContent({
        model: activeModel,
        contents: userPrompt,
        config: {
          systemInstruction: systemPrompt,
          thinkingConfig: buildThinkingConfig(activeModel, 'medium'),
          responseMimeType: 'application/json',
        },
      });
      const rawText = response.text?.trim();
      if (!rawText) throw new Error('JSON empty response');
      const parsed = stripAndExtractJson<unknown>(rawText);
      return sanitizeStoryGenerationResult(parsed, {
        words: params.words,
        format: params.format,
        normalizedLevel,
      });
    },
    35_000
  );

  return data;
}

export interface GrammarHelperResult {
  answerArabic: string;
  correctedSentence?: string;
  isCorrect?: boolean;
  examples: Array<{
    german: string;
    arabic: string;
    highlight: string;
  }>;
}

export function buildGrammarHelperPrompts(params: {
  mode: 'ask' | 'check_sentence' | 'extra_examples';
  lessonTitleArabic: string;
  lessonTitleGerman: string;
  level: string;
  userInput?: string;
  userWords?: string[];
}): { systemPrompt: string; userPrompt: string } {
  const cleanTitleAr = params.lessonTitleArabic.trim().slice(0, 140);
  const cleanTitleDe = params.lessonTitleGerman.trim().slice(0, 140);
  const cleanLevel = (params.level || 'A1').trim().slice(0, 10);
  const cleanInput = (params.userInput || '').trim().slice(0, 500);
  const wordsSample = (params.userWords || [])
    .map((w) => w.trim())
    .filter(Boolean)
    .slice(0, 12);

  const systemPrompt =
    'You are an expert German grammar tutor teaching an Arabic-speaking learner.\n' +
    'Return strictly valid JSON with this exact schema:\n' +
    '{\n' +
    '  "answerArabic": string,\n' +
    '  "correctedSentence": string,\n' +
    '  "isCorrect": boolean,\n' +
    '  "examples": [\n' +
    '    { "german": string, "arabic": string, "highlight": string }\n' +
    '  ]\n' +
    '}\n' +
    'Rules:\n' +
    '- answerArabic: concise, crystal-clear Arabic explanation (2-5 sentences) directly addressing the grammar rule or learner input.\n' +
    '- When mode is "check_sentence": evaluate the learner sentence strictly according to German grammar, set isCorrect (boolean) and correctedSentence (clean corrected German sentence), and explain errors in Arabic.\n' +
    '- When mode is "ask": answer the question clearly in Arabic and set correctedSentence to "" and isCorrect to true.\n' +
    '- When mode is "extra_examples": summarize a helpful memory tip in answerArabic and provide 3 fresh, realistic CEFR-appropriate German examples illustrating the rule (incorporating some of the learner vocabulary words if provided and natural).\n' +
    '- examples: always provide 2-3 high-quality German examples with Arabic translations and the exact German word/phrase highlighting the rule in "highlight".';

  const userPrompt =
    `Grammar Lesson: "${cleanTitleAr}" (${cleanTitleDe}) — Level ${cleanLevel}.\n` +
    `Mode: ${params.mode}\n` +
    (cleanInput ? `Learner Input: "${cleanInput}"\n` : '') +
    (wordsSample.length > 0
      ? `Learner Vocabulary Bank (use naturally if helpful): ${wordsSample.join(', ')}\n`
      : '');

  return { systemPrompt, userPrompt };
}

export function sanitizeGrammarHelperResult(
  raw: unknown,
  mode: 'ask' | 'check_sentence' | 'extra_examples'
): GrammarHelperResult {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const answerArabic =
    typeof obj.answerArabic === 'string' && obj.answerArabic.trim()
      ? obj.answerArabic.trim().slice(0, 1400)
      : 'إليك توضيح القاعدة والأمثلة التطبيقية:';

  const correctedSentence =
    typeof obj.correctedSentence === 'string' ? obj.correctedSentence.trim().slice(0, 400) : '';

  const isCorrect =
    mode === 'check_sentence' && typeof obj.isCorrect === 'boolean' ? obj.isCorrect : undefined;

  const rawExamples = Array.isArray(obj.examples) ? obj.examples : [];
  const examples = rawExamples
    .filter((ex) => ex && typeof ex === 'object' && typeof (ex as { german?: unknown }).german === 'string')
    .map((ex) => {
      const rec = ex as Record<string, unknown>;
      return {
        german: String(rec.german ?? '').trim().slice(0, 300),
        arabic: String(rec.arabic ?? '').trim().slice(0, 300),
        highlight: String(rec.highlight ?? '').trim().slice(0, 80),
      };
    })
    .filter((ex) => ex.german.length > 0)
    .slice(0, 4);

  return {
    answerArabic,
    correctedSentence: correctedSentence || undefined,
    isCorrect,
    examples,
  };
}

export interface GrammarQuizRequestParams {
  lessonTitleArabic: string;
  lessonTitleGerman: string;
  level: string;
  keyFormula?: string;
  summaryArabic?: string;
  explanationPoints?: Array<{ heading: string; body: string }>;
  examples?: Array<{ german: string; arabic: string }>;
  userWords?: string[];
  questionCount?: number;
}

export type GeneratedGrammarQuizQuestion =
  | {
      id: string;
      type: 'choice';
      promptArabic: string;
      sentenceWithBlank: string;
      options: string[];
      correctIndex: number;
      explanationArabic: string;
    }
  | {
      id: string;
      type: 'fill_blank';
      promptArabic: string;
      sentenceWithBlank: string;
      acceptedAnswers: string[];
      hintArabic?: string;
      explanationArabic: string;
    }
  | {
      id: string;
      type: 'reorder';
      promptArabic: string;
      arabicMeaning: string;
      tokens: string[];
      correctSentence: string;
      explanationArabic: string;
    }
  | {
      id: string;
      type: 'true_false';
      promptArabic: string;
      germanSentence: string;
      isGrammaticallyCorrect: boolean;
      correctedSentence?: string;
      explanationArabic: string;
    };

export interface GeneratedGrammarQuizResult {
  lessonTitleArabic: string;
  lessonTitleGerman: string;
  questionCount: number;
  questions: GeneratedGrammarQuizQuestion[];
}

export function clampQuizQuestionCount(raw: unknown): number {
  const n = Number(raw);
  if (!Number.isFinite(n)) return 15;
  return Math.max(15, Math.min(20, Math.round(n)));
}

export function buildGrammarQuizPrompts(
  params: GrammarQuizRequestParams & {
    neededCount: number;
    existingStems?: string[];
  }
): { systemPrompt: string; userPrompt: string } {
  const cleanTitleAr = params.lessonTitleArabic.trim().slice(0, 140);
  const cleanTitleDe = params.lessonTitleGerman.trim().slice(0, 140);
  const cleanLevel = (params.level || 'A1').trim().slice(0, 10);
  const cleanFormula = (params.keyFormula || '').trim().slice(0, 300);
  const cleanSummary = (params.summaryArabic || '').trim().slice(0, 400);
  const needed = Math.max(1, Math.min(20, params.neededCount));

  const choiceTarget = Math.max(1, Math.round(needed * 0.4));
  const fillTarget = Math.max(1, Math.round(needed * 0.2));
  const reorderTarget = Math.max(1, Math.round(needed * 0.2));
  const tfTarget = Math.max(1, needed - choiceTarget - fillTarget - reorderTarget);

  const pointsText = (params.explanationPoints || [])
    .slice(0, 4)
    .map((p) => `- ${p.heading}: ${p.body}`)
    .join('\n')
    .slice(0, 900);

  const examplesText = (params.examples || [])
    .slice(0, 4)
    .map((e) => `- ${e.german} (${e.arabic})`)
    .join('\n')
    .slice(0, 600);

  const wordsSample = (params.userWords || [])
    .map((w) => w.trim())
    .filter(Boolean)
    .slice(0, 12);

  const existingAvoid = (params.existingStems || []).slice(0, 18);

  const systemPrompt =
    'You are an expert German CEFR ' +
    cleanLevel +
    ' examiner creating a diverse, engaging grammar test for an Arabic-speaking learner.\n' +
    'Return STRICTLY valid JSON matching this schema:\n' +
    '{\n' +
    '  "questions": [\n' +
    '    {\n' +
    '      "type": "choice" | "fill_blank" | "reorder" | "true_false",\n' +
    '      "promptArabic": string (clear Arabic instruction for this question),\n' +
    '      "sentenceWithBlank": string (for choice & fill_blank: German sentence containing "___"),\n' +
    '      "options": string[] (for choice ONLY: exactly 4 distinct options),\n' +
    '      "correctIndex": number (for choice ONLY: 0..3),\n' +
    '      "acceptedAnswers": string[] (for fill_blank ONLY: 1-3 valid short German words/forms filling "___"),\n' +
    '      "hintArabic": string (for fill_blank ONLY: short Arabic hint, e.g. base word or noun gender),\n' +
    '      "arabicMeaning": string (for reorder ONLY: Arabic translation of the target sentence),\n' +
    '      "tokens": string[] (for reorder ONLY: 4-8 exact words of correctSentence),\n' +
    '      "correctSentence": string (for reorder ONLY: complete grammatical German sentence matching tokens; ALSO for true_false when isGrammaticallyCorrect is false),\n' +
    '      "germanSentence": string (for true_false ONLY: complete German sentence to judge),\n' +
    '      "isGrammaticallyCorrect": boolean (for true_false ONLY),\n' +
    '      "correctedSentence": string (for true_false ONLY: corrected German sentence if false, or same sentence if true),\n' +
    '      "explanationArabic": string (1-2 concise Arabic sentences explaining the exact grammar reason)\n' +
    '    }\n' +
    '  ]\n' +
    '}\n' +
    'CRITICAL QUALITY RULES:\n' +
    `1. You MUST generate EXACTLY ${needed} distinct questions in "questions". Do NOT return fewer than ${needed}.\n` +
    `2. Mix all 4 question types across the ${needed} items (approx: ${choiceTarget} "choice", ${fillTarget} "fill_blank", ${reorderTarget} "reorder", ${tfTarget} "true_false").\n` +
    `3. Every question MUST directly test ONLY the grammar rule "${cleanTitleAr}" (${cleanTitleDe}) at CEFR ${cleanLevel} level.\n` +
    '4. Never repeat the same sentence stem or test exact duplicates.\n' +
    '5. For "fill_blank", the blank "___" must expect ONE concise word (e.g., an article, conjugated verb, preposition, pronoun, ending, or question word) so typing is unambiguous. Include capitalization variants if it starts a sentence.\n' +
    '6. For "true_false", include both grammatically right sentences (isGrammaticallyCorrect: true) AND sentences with classic learner errors on this exact rule (isGrammaticallyCorrect: false + clean correctedSentence).\n' +
    '7. For "reorder", every word in correctSentence must appear in tokens with matching punctuation.\n' +
    '8. Keep explanationArabic brief (under 180 chars) so all questions fit cleanly in JSON.';

  const userPrompt =
    `Create a ${needed}-question diverse grammar test for:\n` +
    `Lesson: "${cleanTitleAr}" (${cleanTitleDe}) — Level ${cleanLevel}\n` +
    (cleanFormula ? `Key Formula: ${cleanFormula}\n` : '') +
    (cleanSummary ? `Summary: ${cleanSummary}\n` : '') +
    (pointsText ? `Key Points:\n${pointsText}\n` : '') +
    (examplesText ? `Reference Examples (do not copy verbatim, create fresh scenarios):\n${examplesText}\n` : '') +
    (wordsSample.length > 0
      ? `Learner Vocabulary Words (weave some naturally when fitting): ${wordsSample.join(', ')}\n`
      : '') +
    (existingAvoid.length > 0
      ? `IMPORTANT: Generate ${needed} COMPLETELY NEW questions and do NOT repeat any of these existing prompts/sentences:\n- ${existingAvoid.join('\n- ')}\n`
      : '');

  return { systemPrompt, userPrompt };
}

function getQuizQuestionStemKey(q: GeneratedGrammarQuizQuestion): string {
  if (q.type === 'choice' || q.type === 'fill_blank') {
    return `${q.type}:${q.sentenceWithBlank.toLowerCase().replace(/\s+/g, ' ').trim()}`;
  }
  if (q.type === 'reorder') {
    return `${q.type}:${q.correctSentence.toLowerCase().replace(/\s+/g, ' ').trim()}`;
  }
  return `${q.type}:${q.germanSentence.toLowerCase().replace(/\s+/g, ' ').trim()}`;
}

export function sanitizeGrammarQuizQuestions(raw: unknown): GeneratedGrammarQuizQuestion[] {
  const root = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const list = Array.isArray(raw)
    ? raw
    : Array.isArray(root.questions)
    ? root.questions
    : Array.isArray(root.items)
    ? root.items
    : [];

  const sanitized: GeneratedGrammarQuizQuestion[] = [];
  const seenKeys = new Set<string>();

  for (const item of list) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const rawType = typeof rec.type === 'string' ? rec.type.trim().toLowerCase() : '';
    const promptArabic = String(rec.promptArabic ?? '').trim().slice(0, 260);
    const explanationArabic = String(rec.explanationArabic ?? '').trim().slice(0, 320);

    let parsedQ: GeneratedGrammarQuizQuestion | null = null;

    if (rawType === 'choice') {
      const sentenceWithBlank = String(rec.sentenceWithBlank ?? '').trim().slice(0, 260);
      const options = Array.isArray(rec.options)
        ? rec.options.map((o) => String(o ?? '').trim().slice(0, 120)).filter(Boolean).slice(0, 4)
        : [];
      const uniqueOptions = Array.from(new Set(options));
      const idx = Number(rec.correctIndex);
      if (
        promptArabic &&
        sentenceWithBlank &&
        uniqueOptions.length >= 2 &&
        Number.isFinite(idx) &&
        idx >= 0 &&
        idx < options.length
      ) {
        const correctOpt = options[Math.floor(idx)];
        const finalIdx = uniqueOptions.indexOf(correctOpt);
        parsedQ = {
          id: `gq_${sanitized.length + 1}`,
          type: 'choice',
          promptArabic,
          sentenceWithBlank,
          options: uniqueOptions,
          correctIndex: finalIdx >= 0 ? finalIdx : 0,
          explanationArabic: explanationArabic || 'راجع القاعدة الأساسية للدرس.',
        };
      }
    } else if (rawType === 'fill_blank' || rawType === 'fill-in-the-blank') {
      const sentenceWithBlank = String(rec.sentenceWithBlank ?? '').trim().slice(0, 260);
      const rawAnswers = Array.isArray(rec.acceptedAnswers)
        ? rec.acceptedAnswers.map((a) => String(a ?? '').trim().slice(0, 80)).filter(Boolean)
        : typeof rec.correctAnswer === 'string' && rec.correctAnswer.trim()
        ? [rec.correctAnswer.trim().slice(0, 80)]
        : [];
      const acceptedAnswers = Array.from(new Set(rawAnswers)).slice(0, 5);
      const hintArabic = typeof rec.hintArabic === 'string' ? rec.hintArabic.trim().slice(0, 120) : '';
      if (promptArabic && sentenceWithBlank.includes('___') && acceptedAnswers.length > 0) {
        parsedQ = {
          id: `gq_${sanitized.length + 1}`,
          type: 'fill_blank',
          promptArabic,
          sentenceWithBlank,
          acceptedAnswers,
          hintArabic: hintArabic || undefined,
          explanationArabic: explanationArabic || `الإجابة الصحيحة: ${acceptedAnswers[0]}`,
        };
      }
    } else if (rawType === 'reorder') {
      const correctSentence = String(rec.correctSentence ?? '').trim().replace(/\s+/g, ' ').slice(0, 260);
      const arabicMeaning = String(rec.arabicMeaning ?? '').trim().slice(0, 240);
      const rawTokens = Array.isArray(rec.tokens)
        ? rec.tokens.map((t) => String(t ?? '').trim()).filter(Boolean)
        : [];
      const derivedTokens = correctSentence.split(/\s+/).filter(Boolean);
      const joinedRawNorm = [...rawTokens].sort().join(' ').toLowerCase();
      const joinedDerivedNorm = [...derivedTokens].sort().join(' ').toLowerCase();
      const tokens =
        rawTokens.length >= 3 && joinedRawNorm === joinedDerivedNorm ? rawTokens : derivedTokens;

      if (promptArabic && correctSentence && tokens.length >= 3) {
        parsedQ = {
          id: `gq_${sanitized.length + 1}`,
          type: 'reorder',
          promptArabic,
          arabicMeaning: arabicMeaning || 'رتب الكلمات لتكوين جملة ألمانية صحيحة.',
          tokens,
          correctSentence,
          explanationArabic: explanationArabic || `الترتيب الصحيح: ${correctSentence}`,
        };
      }
    } else if (rawType === 'true_false' || rawType === 'error_correction') {
      const germanSentence = String(rec.germanSentence ?? '').trim().slice(0, 260);
      const isGrammaticallyCorrect = Boolean(rec.isGrammaticallyCorrect);
      const correctedSentence = String(rec.correctedSentence ?? rec.correctSentence ?? '')
        .trim()
        .slice(0, 260);

      if (promptArabic && germanSentence && (isGrammaticallyCorrect || correctedSentence)) {
        parsedQ = {
          id: `gq_${sanitized.length + 1}`,
          type: 'true_false',
          promptArabic,
          germanSentence,
          isGrammaticallyCorrect,
          correctedSentence: isGrammaticallyCorrect
            ? germanSentence
            : correctedSentence || undefined,
          explanationArabic: explanationArabic || 'تحقق من تطبيق القاعدة النحوية في الجملة.',
        };
      }
    }

    if (parsedQ) {
      const key = getQuizQuestionStemKey(parsedQ);
      if (!seenKeys.has(key)) {
        seenKeys.add(key);
        sanitized.push(parsedQ);
      }
    }
  }

  return sanitized.map((q, idx) => ({ ...q, id: `gq_${idx + 1}` }));
}

export async function assembleMinimumGrammarQuiz(
  params: GrammarQuizRequestParams,
  fetchBatch: (neededCount: number, existingStems: string[]) => Promise<GeneratedGrammarQuizQuestion[]>
): Promise<GeneratedGrammarQuizResult> {
  const targetCount = clampQuizQuestionCount(params.questionCount);
  const collected: GeneratedGrammarQuizQuestion[] = [];
  const seenKeys = new Set<string>();

  const pushUnique = (batch: GeneratedGrammarQuizQuestion[]) => {
    for (const q of batch) {
      const key = getQuizQuestionStemKey(q);
      if (!seenKeys.has(key)) {
        seenKeys.add(key);
        collected.push(q);
      }
    }
  };

  const firstBatch = await fetchBatch(targetCount, []);
  pushUnique(firstBatch);

  // Top-up pass if model returned fewer than targetCount (minimum 15)
  if (collected.length < targetCount) {
    const remaining = targetCount - collected.length;
    const existingStems = collected.map((q) =>
      q.type === 'choice' || q.type === 'fill_blank'
        ? q.sentenceWithBlank
        : q.type === 'reorder'
        ? q.correctSentence
        : q.germanSentence
    );
    const secondBatch = await fetchBatch(Math.max(remaining + 2, 4), existingStems);
    pushUnique(secondBatch);
  }

  if (collected.length < 15) {
    throw new GeminiServiceError(
      502,
      'QUIZ_INCOMPLETE',
      `تم توليد ${collected.length} أسئلة فقط وهو أقل من الحد الأدنى المطلوب (15 سؤالاً). يرجى إعادة المحاولة.`
    );
  }

  const finalQuestions = collected
    .slice(0, Math.max(15, targetCount))
    .map((q, idx) => ({ ...q, id: `gq_${idx + 1}` }));

  return {
    lessonTitleArabic: params.lessonTitleArabic.trim(),
    lessonTitleGerman: params.lessonTitleGerman.trim(),
    questionCount: finalQuestions.length,
    questions: finalQuestions,
  };
}

export async function generateGrammarQuizWithGemini(
  params: GrammarQuizRequestParams & { model: AllowedGeminiModel }
): Promise<GeneratedGrammarQuizResult> {
  const ai = getAiClient();
  return await assembleMinimumGrammarQuiz(params, async (neededCount, existingStems) => {
    const { systemPrompt, userPrompt } = buildGrammarQuizPrompts({
      ...params,
      neededCount,
      existingStems,
    });
    const { data } = await runWithFreeModelFallback(
      params.model,
      async (activeModel) => {
        const response = await ai.models.generateContent({
          model: activeModel,
          contents: userPrompt,
          config: {
            systemInstruction: systemPrompt,
            thinkingConfig: buildThinkingConfig(activeModel, 'fast'),
            responseMimeType: 'application/json',
          },
        });
        const rawText = response.text?.trim();
        if (!rawText) throw new Error('JSON empty response');
        const parsed = stripAndExtractJson<unknown>(rawText);
        const items = sanitizeGrammarQuizQuestions(parsed);
        if (items.length === 0) throw new Error('JSON missing grammar quiz questions');
        return items;
      },
      45_000
    );
    return data;
  });
}

export async function runGrammarHelperWithGemini(params: {
  mode: 'ask' | 'check_sentence' | 'extra_examples';
  lessonTitleArabic: string;
  lessonTitleGerman: string;
  level: string;
  userInput?: string;
  userWords?: string[];
  model: AllowedGeminiModel;
}): Promise<GrammarHelperResult> {
  const ai = getAiClient();
  const { systemPrompt, userPrompt } = buildGrammarHelperPrompts(params);

  const { data } = await runWithFreeModelFallback(
    params.model,
    async (activeModel) => {
      const response = await ai.models.generateContent({
        model: activeModel,
        contents: userPrompt,
        config: {
          systemInstruction: systemPrompt,
          thinkingConfig: buildThinkingConfig(activeModel, 'fast'),
          responseMimeType: 'application/json',
        },
      });
      const rawText = response.text?.trim();
      if (!rawText) throw new Error('JSON empty response');
      const parsed = stripAndExtractJson<unknown>(rawText);
      return sanitizeGrammarHelperResult(parsed, params.mode);
    },
    25_000
  );

  return data;
}

export interface WordGrammarPracticeWordInput {
  wordId: string;
  meaningId: string;
  germanWord: string;
  arabicTranslation: string;
  article?: string;
  partOfSpeech?: string;
  singular?: string;
  plural?: string;
  germanSentence?: string;
}

export type GermanGrammaticalCase = 'Nominativ' | 'Akkusativ' | 'Dativ' | 'Genitiv';

export interface WordGrammarPracticeQuestionItem {
  id: string;
  wordId: string;
  meaningId: string;
  grammaticalCase: GermanGrammaticalCase;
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

export interface WordGrammarPracticeResult {
  level: string;
  questions: WordGrammarPracticeQuestionItem[];
}

function normalizeWordGrammarLevel(rawLevel: string): 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2' {
  const upper = (rawLevel || 'A1').trim().toUpperCase();
  if (upper === 'A2' || upper === 'B1' || upper === 'B2' || upper === 'C1' || upper === 'C2') {
    return upper;
  }
  return 'A1';
}

function getLevelCaseGuidance(level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2'): string {
  switch (level) {
    case 'A1':
      return (
        'CEFR A1 Focus: Focus primarily on Nominativ (subject, sein/werden) vs. basic Akkusativ (direct objects with haben, brauchen, sehen, kaufen, essen, trinken, suchen, mögen; der->den, ein->einen, kein->keinen) plus introductory Dativ only with very simple phrases like "mit" + definite article. Keep vocabulary and sentence structure short and beginner-friendly.'
      );
    case 'A2':
      return (
        'CEFR A2 Focus: Mix Nominativ, Akkusativ, and Dativ clearly. Include Dativ verbs (helfen, danken, gehören, gefallen, schmecken), fixed Dativ prepositions (mit, bei, nach, seit, von, zu, aus), Akkusativ prepositions (für, ohne, durch, gegen), Wechselpräpositionen (in, auf, an, unter, vor, neben: Wo=Dativ vs. Wohin=Akkusativ), personal pronouns (mich/mir, dich/dir, ihn/ihm), and basic possessive/adjective endings.'
      );
    case 'B1':
      return (
        'CEFR B1 Focus: Test all 4 cases including Genitiv (des/der/eines/einer + -(e)s, Genitiv prepositions wegen, während, trotz, statt), Dativ + Akkusativ object combinations, Wechselpräpositionen, verbs with fixed prepositions + case (warten auf + Akk, träumen von + Dat), relative pronouns across cases (der/den/dem/dessen), and adjective declension (definite & indefinite articles).'
      );
    case 'B2':
      return (
        'CEFR B2 Focus: Test nuanced case mastery across all 4 cases: full adjective declension (with der/ein/zero article), N-Deklination (der/den/dem/des Studenten, Kollegen, Nachbarn, etc.), complex verb/noun/adjective prepositional government, advanced Genitiv prepositions (aufgrund, innerhalb, außerhalb, angesichts), and multi-clause relative/passive constructions.'
      );
    case 'C1':
    case 'C2':
      return (
        `CEFR ${level} Focus: Test sophisticated C1/C2 case structures: verbs and adjectives governing Genitiv (bedürfen, gedenken, sich entsinnen, bewusst, fähig + Gen), formal Genitiv/Dativ prepositions (anlässlich, mittels, ungeachtet, zufolge, gemäß), complex participial/attributive adjective endings across all 4 cases, subtle Wechselpräpositionen distinctions, and N-Deklination.`
      );
  }
}

export function buildWordGrammarPracticePrompts(params: {
  words: WordGrammarPracticeWordInput[];
  proficiencyLevel: string;
}): { systemPrompt: string; userPrompt: string; normalizedLevel: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2' } {
  const normalizedLevel = normalizeWordGrammarLevel(params.proficiencyLevel);
  const targetWords = params.words.slice(0, 15);
  const guidance = getLevelCaseGuidance(normalizedLevel);

  const systemPrompt =
    `You are an expert German grammar teacher for Arabic-speaking learners (CEFR ${normalizedLevel}).\n` +
    'Your task is to create a focused "German Grammatical Cases Practice" (حالات الإعراب في الألمانية: Nominativ, Akkusativ, Dativ, Genitiv) that actively uses EVERY target vocabulary word provided by the learner.\n' +
    `${guidance}\n\n` +
    'Return STRICTLY valid JSON matching this exact structure:\n' +
    '{\n' +
    '  "questions": [\n' +
    '    {\n' +
    '      "wordId": string (MUST copy the exact wordId from the input word),\n' +
    '      "meaningId": string (MUST copy the exact meaningId from the input word),\n' +
    '      "grammaticalCase": "Nominativ" | "Akkusativ" | "Dativ" | "Genitiv",\n' +
    '      "caseArabicLabel": string (e.g. "حالة الرفع (Nominativ)", "حالة النصب (Akkusativ)", "حالة الجر (Dativ)", "حالة المضاف إليه (Genitiv)"),\n' +
    '      "grammarTopicArabic": string (concise Arabic rule name e.g. "المفعول به مع الفعل helfen" or "حرف جر مكان + حركة"),\n' +
    '      "promptArabic": string (clear Arabic prompt telling the learner what to choose WITHOUT spoiling which case is the answer),\n' +
    '      "sentenceWithBlank": string (natural CEFR ' + normalizedLevel + ' German sentence using the target word and containing exactly one "___" testing case inflection),\n' +
    '      "options": string[] (exactly 4 distinct plausible German choices: e.g. inflected articles, possessive determiners, pronouns, article+noun phrases, or adjective+noun endings),\n' +
    '      "correctIndex": number (0..3 matching the exact grammatical option),\n' +
    '      "fullCorrectSentence": string (the complete correct German sentence with "___" filled cleanly),\n' +
    '      "arabicSentenceTranslation": string (accurate natural Arabic translation of fullCorrectSentence),\n' +
    '      "explanationArabic": string (1-2 clear Arabic sentences explaining WHY this grammatical case and ending apply)\n' +
    '    }\n' +
    '  ]\n' +
    '}\n\n' +
    'STRICT PEDAGOGICAL & TECHNICAL RULES:\n' +
    `1. Generate EXACTLY ONE question for EACH of the ${targetWords.length} input words (preserve exact wordId and meaningId).\n` +
    '2. How to adapt to each word type:\n' +
    '   - If the word is a NOUN (اسم): use that noun in a natural sentence and put "___" before it (testing its case article/determiner/possessive/adjective ending, e.g. "Ich kaufe ___ (neu) Mantel." or "Sie spricht mit ___ .") OR blank the inflected article+noun phrase if testing N-Deklination/Genitiv -(e)s.\n' +
    '   - If the word is a VERB (فعل): conjugate/use that verb naturally in the sentence and blank the case-governed article, pronoun, or phrase of its object/preposition!\n' +
    '   - If the word is an ADJECTIVE (صفة), PREPOSITION (حرف_جر), PRONOUN (ضمير), or ADVERB/EXPRESSION: integrate that word naturally in the sentence and test case endings (Adjektivdeklination), prepositional case government, or pronoun case!\n' +
    '3. Distribute grammatical cases naturally across the questions according to level ' + normalizedLevel + ' (do NOT make every question Nominativ; challenge the user appropriately!).\n' +
    '4. NEVER spoil the grammatical case name inside promptArabic or sentenceWithBlank! (Only reveal caseArabicLabel and explanationArabic in their dedicated fields for post-answer feedback).\n' +
    '5. Every option in "options" must be concise (1-4 words), distinct, and grammatically plausible distractors of the same grammatical category (e.g. der/den/dem/des, einem/einen/einer/eines, mir/mich/mein/meinen).\n' +
    '6. Keep fullCorrectSentence 100% grammatically accurate, and keep explanationArabic clear, concise, and strictly in Arabic.';

  const serializedWords = targetWords.map((w, idx) => ({
    index: idx + 1,
    wordId: w.wordId,
    meaningId: w.meaningId,
    germanWord: w.article ? `${w.article} ${w.germanWord}` : w.germanWord,
    arabicTranslation: w.arabicTranslation,
    partOfSpeech: w.partOfSpeech || '',
    singular: w.singular || '',
    plural: w.plural || '',
  }));

  const userPrompt =
    `Create ${targetWords.length} CEFR ${normalizedLevel} German grammatical-case practice questions for these exact vocabulary items:\n` +
    JSON.stringify(serializedWords);

  return { systemPrompt, userPrompt, normalizedLevel };
}

function normalizeCaseName(raw: unknown): GermanGrammaticalCase {
  const s = typeof raw === 'string' ? raw.trim().toLowerCase() : '';
  if (s.includes('akk')) return 'Akkusativ';
  if (s.includes('dat')) return 'Dativ';
  if (s.includes('gen')) return 'Genitiv';
  return 'Nominativ';
}

function defaultCaseArabicLabel(c: GermanGrammaticalCase): string {
  switch (c) {
    case 'Nominativ':
      return 'حالة الرفع (Nominativ)';
    case 'Akkusativ':
      return 'حالة النصب (Akkusativ)';
    case 'Dativ':
      return 'حالة الجر (Dativ)';
    case 'Genitiv':
      return 'حالة المضاف إليه (Genitiv)';
  }
}

export function sanitizeWordGrammarPracticeResult(
  raw: unknown,
  inputWords: WordGrammarPracticeWordInput[],
  normalizedLevel: string
): WordGrammarPracticeResult {
  const root = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const list = Array.isArray(raw)
    ? raw
    : Array.isArray(root.questions)
    ? root.questions
    : Array.isArray(root.items)
    ? root.items
    : [];

  const sanitized: WordGrammarPracticeQuestionItem[] = [];
  const usedMeaningIds = new Set<string>();

  for (let idx = 0; idx < list.length; idx += 1) {
    const entry = list[idx];
    if (!entry || typeof entry !== 'object') continue;
    const rec = entry as Record<string, unknown>;

    const rawWordId = typeof rec.wordId === 'string' ? rec.wordId.trim() : '';
    const rawMeaningId = typeof rec.meaningId === 'string' ? rec.meaningId.trim() : '';

    let matchedInput =
      inputWords.find((w) => w.meaningId === rawMeaningId && !usedMeaningIds.has(w.meaningId)) ??
      inputWords.find((w) => w.wordId === rawWordId && !usedMeaningIds.has(w.meaningId));

    if (!matchedInput && idx < inputWords.length && !usedMeaningIds.has(inputWords[idx].meaningId)) {
      // Positional fallback if model omitted or mangled IDs when returning ordered list
      const fallbackCandidate = inputWords[idx];
      const combinedText = `${String(rec.sentenceWithBlank ?? '')} ${String(rec.fullCorrectSentence ?? '')}`.toLowerCase();
      const baseLower = fallbackCandidate.germanWord.trim().toLowerCase();
      if (!baseLower || combinedText.includes(baseLower.slice(0, Math.min(4, baseLower.length))) || list.length === inputWords.length) {
        matchedInput = fallbackCandidate;
      }
    }

    if (!matchedInput) continue;

    const sentenceWithBlank = String(rec.sentenceWithBlank ?? '').trim().slice(0, 320);
    if (!sentenceWithBlank || !sentenceWithBlank.includes('___')) continue;

    const rawOptions = Array.isArray(rec.options)
      ? rec.options.map((o) => String(o ?? '').trim().slice(0, 90)).filter(Boolean)
      : [];

    const rawIdx = Number(rec.correctIndex);
    const hasValidIdx = Number.isFinite(rawIdx) && rawIdx >= 0 && rawIdx < rawOptions.length;
    const intendedCorrect = hasValidIdx ? rawOptions[Math.floor(rawIdx)] : rawOptions[0] ?? '';

    const uniqueOptions = Array.from(new Set(rawOptions)).slice(0, 4);
    if (uniqueOptions.length < 2 || !intendedCorrect) continue;

    const finalCorrectIdx = uniqueOptions.indexOf(intendedCorrect);
    if (finalCorrectIdx < 0) continue;

    const grammaticalCase = normalizeCaseName(rec.grammaticalCase);
    const caseArabicLabel =
      (typeof rec.caseArabicLabel === 'string' && rec.caseArabicLabel.trim()
        ? rec.caseArabicLabel.trim()
        : defaultCaseArabicLabel(grammaticalCase)
      ).slice(0, 80);

    const grammarTopicArabic =
      (typeof rec.grammarTopicArabic === 'string' && rec.grammarTopicArabic.trim()
        ? rec.grammarTopicArabic.trim()
        : `تطبيق ${grammaticalCase}`
      ).slice(0, 120);

    const promptArabic =
      (typeof rec.promptArabic === 'string' && rec.promptArabic.trim()
        ? rec.promptArabic.trim()
        : 'اختر الصيغة النحوية الصحيحة لإكمال الجملة:'
      ).slice(0, 220);

    const rawFullSentence =
      typeof rec.fullCorrectSentence === 'string' ? rec.fullCorrectSentence.trim() : '';
    const fullCorrectSentence = (
      rawFullSentence || sentenceWithBlank.replace(/___+/g, uniqueOptions[finalCorrectIdx])
    ).slice(0, 360);

    const arabicSentenceTranslation =
      (typeof rec.arabicSentenceTranslation === 'string' ? rec.arabicSentenceTranslation.trim() : '').slice(0, 360);

    const explanationArabic =
      (typeof rec.explanationArabic === 'string' && rec.explanationArabic.trim()
        ? rec.explanationArabic.trim()
        : `الصيغة الصحيحة هي «${uniqueOptions[finalCorrectIdx]}» لأنها تقع في ${caseArabicLabel}.`
      ).slice(0, 420);

    usedMeaningIds.add(matchedInput.meaningId);
    sanitized.push({
      id: `wgp_${sanitized.length + 1}`,
      wordId: matchedInput.wordId,
      meaningId: matchedInput.meaningId,
      grammaticalCase,
      caseArabicLabel,
      grammarTopicArabic,
      promptArabic,
      sentenceWithBlank,
      options: uniqueOptions,
      correctIndex: finalCorrectIdx,
      fullCorrectSentence,
      arabicSentenceTranslation,
      explanationArabic,
    });
  }

  if (sanitized.length === 0) {
    throw new Error('JSON missing valid word grammar practice questions');
  }

  return {
    level: normalizedLevel,
    questions: sanitized,
  };
}

export async function generateWordGrammarPracticeWithGemini(params: {
  words: WordGrammarPracticeWordInput[];
  proficiencyLevel: string;
  model: AllowedGeminiModel;
}): Promise<WordGrammarPracticeResult> {
  if (params.words.length === 0) {
    throw new GeminiServiceError(400, 'EMPTY_INPUT', 'لا توجد كلمات كافية لتوليد اختبار القواعد.');
  }

  const ai = getAiClient();
  const { systemPrompt, userPrompt, normalizedLevel } = buildWordGrammarPracticePrompts(params);

  const { data } = await runWithFreeModelFallback(
    params.model,
    async (activeModel) => {
      const response = await ai.models.generateContent({
        model: activeModel,
        contents: userPrompt,
        config: {
          systemInstruction: systemPrompt,
          thinkingConfig: buildThinkingConfig(activeModel, 'fast'),
          responseMimeType: 'application/json',
        },
      });
      const rawText = response.text?.trim();
      if (!rawText) throw new Error('JSON empty response');
      const parsed = stripAndExtractJson<unknown>(rawText);
      return sanitizeWordGrammarPracticeResult(parsed, params.words, normalizedLevel);
    },
    42_000
  );

  return data;
}

export interface RoleplayTargetWordInput {
  germanWord: string;
  arabicTranslation: string;
  article?: string;
  partOfSpeech?: string;
}

export interface RoleplayHistoryMessage {
  role: 'assistant' | 'user';
  german: string;
}

export interface RoleplayTurnParams {
  action: 'start' | 'reply';
  words: RoleplayTargetWordInput[];
  proficiencyLevel: string;
  scenario?: string;
  maxTurns: number;
  currentTurn: number;
  history?: RoleplayHistoryMessage[];
  userMessage?: string;
  partnerName?: string;
}

export interface RoleplayUserFeedback {
  isCorrect: boolean;
  correctedSentence: string;
  explanationArabic: string;
  usedWords: string[];
}

export interface RoleplaySummary {
  feedbackArabic: string;
  keyTipArabic: string;
}

export interface RoleplayTurnResult {
  action: 'start' | 'reply';
  titleGerman: string;
  titleArabic: string;
  settingArabic: string;
  partnerName: string;
  assistantMessage: {
    german: string;
    arabic: string;
    matchedWords: string[];
  };
  userFeedback?: RoleplayUserFeedback;
  hintArabic: string;
  suggestedReplyGerman: string;
  isComplete: boolean;
  summary?: RoleplaySummary;
}

export function buildRoleplayTurnPrompts(params: RoleplayTurnParams): {
  systemPrompt: string;
  userPrompt: string;
  normalizedLevel: string;
  isFinalTurn: boolean;
} {
  const normalizedLevel = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].includes(params.proficiencyLevel)
    ? params.proficiencyLevel
    : 'A1';
  const clampedMaxTurns = Math.min(8, Math.max(3, Math.floor(params.maxTurns || 4)));
  const cleanScenario = (params.scenario || '').trim().slice(0, 120);
  const cleanPartnerName = (params.partnerName || '').trim().slice(0, 40) || 'Lukas';
  const cleanUserMessage = (params.userMessage || '').trim().slice(0, 500);
  const isFinalTurn = params.action === 'reply' && params.currentTurn >= clampedMaxTurns;

  const wordListText = params.words
    .slice(0, 12)
    .map((w, idx) => {
      const display = `${w.article ? `${w.article.trim()} ` : ''}${w.germanWord.trim()}`;
      return `${idx + 1}. "${display}" (germanWord: "${w.germanWord.trim()}", Arabic: "${w.arabicTranslation.trim()}")`;
    })
    .join('\n');

  if (params.action === 'start') {
    const systemPrompt =
      'You are a friendly, patient German conversation partner and language coach for Arabic speakers.\n' +
      `Start a short, realistic everyday German roleplay dialogue strictly at CEFR level ${normalizedLevel}.\n\n` +
      'RULES:\n' +
      '1. Pick a realistic, coherent everyday setting (using the requested scenario if provided, or the most natural scene matching the target vocabulary).\n' +
      '2. Keep your opening turn SHORT (1–2 natural German sentences), warm, and easy to reply to — end with a natural question or prompt inviting the learner to respond.\n' +
      '3. Naturally weave 1 or 2 target words into your opening if they fit smoothly; never force unrelated words.\n' +
      '4. Provide a helpful Arabic hint ("hintArabic") and ONE simple suggested German reply ("suggestedReplyGerman") that preferably uses 1 target word.\n' +
      '5. Return strictly valid JSON matching this exact schema:\n' +
      '{\n' +
      '  "titleGerman": string (short German scenario title),\n' +
      '  "titleArabic": string (short Arabic scenario title),\n' +
      '  "settingArabic": string (1 brief Arabic sentence describing the scene and the learner\'s role),\n' +
      '  "partnerName": string (one realistic German first name like "Lukas", "Anna", "Mia", "Jonas"),\n' +
      '  "assistantGerman": string (1–2 natural German sentences opening the conversation),\n' +
      '  "assistantArabic": string (fluent Arabic translation of assistantGerman),\n' +
      '  "matchedWords": string[] (exact germanWord values used in assistantGerman),\n' +
      '  "hintArabic": string (brief Arabic tip on how the learner can reply and which target word to try),\n' +
      '  "suggestedReplyGerman": string (1 natural example reply at CEFR ' +
      normalizedLevel +
      ')\n' +
      '}';

    const userPrompt =
      `CEFR Level: ${normalizedLevel}\n` +
      `Planned learner turns: ${clampedMaxTurns}\n` +
      (cleanScenario ? `Requested scenario: "${cleanScenario}"\n` : 'Requested scenario: Auto (choose the best natural scenario for the words)\n') +
      `Today's target vocabulary words:\n${wordListText}`;

    return { systemPrompt, userPrompt, normalizedLevel, isFinalTurn: false };
  }

  const historyLines = (params.history || [])
    .slice(-14)
    .map((m) => `${m.role === 'assistant' ? cleanPartnerName : 'Learner'}: ${m.german.trim().slice(0, 400)}`)
    .join('\n');

  const systemPrompt =
    'You are a friendly, patient German conversation partner and language coach for Arabic speakers.\n' +
    `You are in the middle of a realistic roleplay conversation at CEFR level ${normalizedLevel}.\n\n` +
    'TASKS FOR THIS TURN:\n' +
    '1. Evaluate the learner\'s latest German message generously yet accurately (grammar, articles, word order, spelling, naturalness):\n' +
    '   - Set "isCorrect": true if the message is understandable and grammatically fine/natural for ' +
    normalizedLevel +
    '.\n' +
    '   - If there is an error or noticeably unnatural phrasing, set "isCorrect": false, provide the corrected/more natural version in "correctedSentence", and briefly explain why in Arabic inside "explanationArabic" (1–2 concise sentences).\n' +
    '   - If correct, set "correctedSentence" to "" (or a slightly nicer optional phrasing) and give a short encouraging note in Arabic.\n' +
    '   - List any target vocabulary words used by the learner in "userUsedWords" (exact germanWord values).\n' +
    '2. Reply naturally as your character ("' +
    cleanPartnerName +
    '") in 1–2 short German sentences matching CEFR ' +
    normalizedLevel +
    ', reacting directly to what the learner just said.\n' +
    (isFinalTurn
      ? '3. This is the FINAL turn! Close the conversation warmly and naturally (e.g. goodbye / thank you) without asking a new question.\n' +
        '4. Set "hintArabic" and "suggestedReplyGerman" to "".\n' +
        '5. Include "summary": { "feedbackArabic": string (encouraging 1–2 sentence recap of how they did), "keyTipArabic": string (1 practical German tip from this dialogue) }.\n'
      : '3. Gently keep the conversation going with a natural follow-up question or prompt, naturally using 1 unused target word if it fits.\n' +
        '4. Provide "hintArabic" and ONE natural "suggestedReplyGerman" for the learner\'s next turn (try to suggest a target word that fits naturally).\n') +
    '\nReturn strictly valid JSON matching this exact schema:\n' +
    '{\n' +
    '  "userFeedback": {\n' +
    '    "isCorrect": boolean,\n' +
    '    "correctedSentence": string,\n' +
    '    "explanationArabic": string,\n' +
    '    "userUsedWords": string[]\n' +
    '  },\n' +
    '  "assistantGerman": string,\n' +
    '  "assistantArabic": string,\n' +
    '  "matchedWords": string[] (exact germanWord values used in assistantGerman),\n' +
    '  "hintArabic": string,\n' +
    '  "suggestedReplyGerman": string' +
    (isFinalTurn ? ',\n  "summary": { "feedbackArabic": string, "keyTipArabic": string }\n' : '\n') +
    '}';

  const userPrompt =
    `CEFR Level: ${normalizedLevel}\n` +
    `Scenario: ${cleanScenario || 'Everyday German conversation'}\n` +
    `Partner character name: ${cleanPartnerName}\n` +
    `Turn progress: Learner just completed turn ${params.currentTurn} of ${clampedMaxTurns}${isFinalTurn ? ' (FINAL TURN — wrap up politely)' : ''}.\n` +
    `Target vocabulary words:\n${wordListText}\n\n` +
    `Recent dialogue:\n${historyLines || '(none)'}\n\n` +
    `Learner's latest reply to evaluate and respond to:\n"${cleanUserMessage}"`;

  return { systemPrompt, userPrompt, normalizedLevel, isFinalTurn };
}

export function sanitizeRoleplayTurnResult(
  raw: unknown,
  params: {
    action: 'start' | 'reply';
    words: RoleplayTargetWordInput[];
    partnerName?: string;
    userMessage?: string;
    isFinalTurn: boolean;
  }
): RoleplayTurnResult {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const targetByLower = new Map<string, RoleplayTargetWordInput>();
  for (const w of params.words) {
    const gw = w.germanWord.trim();
    if (gw) targetByLower.set(gw.toLowerCase(), w);
  }

  const assistantGerman = String(obj.assistantGerman ?? '').trim().slice(0, 600);
  if (!assistantGerman) {
    throw new Error('JSON missing roleplay assistantGerman');
  }
  const assistantArabic = String(obj.assistantArabic ?? '').trim().slice(0, 600);

  const assistantMatched = new Set<string>();
  const rawMatched = Array.isArray(obj.matchedWords) ? obj.matchedWords : [];
  for (const m of rawMatched) {
    if (typeof m !== 'string') continue;
    const found = targetByLower.get(m.trim().toLowerCase());
    if (found) assistantMatched.add(found.germanWord.trim());
  }
  for (const w of params.words) {
    if (doesSentenceContainWord(assistantGerman, w.germanWord)) {
      assistantMatched.add(w.germanWord.trim());
    }
  }

  let userFeedback: RoleplayUserFeedback | undefined;
  if (params.action === 'reply') {
    const fb =
      obj.userFeedback && typeof obj.userFeedback === 'object'
        ? (obj.userFeedback as Record<string, unknown>)
        : {};
    const userUsed = new Set<string>();
    const rawUserUsed = Array.isArray(fb.userUsedWords) ? fb.userUsedWords : [];
    for (const m of rawUserUsed) {
      if (typeof m !== 'string') continue;
      const found = targetByLower.get(m.trim().toLowerCase());
      if (found) userUsed.add(found.germanWord.trim());
    }
    const cleanUserMsg = (params.userMessage || '').trim();
    if (cleanUserMsg) {
      for (const w of params.words) {
        if (doesSentenceContainWord(cleanUserMsg, w.germanWord)) {
          userUsed.add(w.germanWord.trim());
        }
      }
    }
    const isCorrect = Boolean(fb.isCorrect);
    const correctedSentence = String(fb.correctedSentence ?? '').trim().slice(0, 500);
    const explanationArabic = String(fb.explanationArabic ?? '').trim().slice(0, 400);
    userFeedback = {
      isCorrect,
      correctedSentence: !isCorrect && !correctedSentence ? cleanUserMsg : correctedSentence,
      explanationArabic:
        explanationArabic || (isCorrect ? 'جملة مفهومة ومناسبة للسياق، أحسنت!' : 'يمكن صياغة الجملة بشكل أدق.'),
      usedWords: Array.from(userUsed),
    };
  }

  let summary: RoleplaySummary | undefined;
  if (params.isFinalTurn) {
    const rawSummary =
      obj.summary && typeof obj.summary === 'object'
        ? (obj.summary as Record<string, unknown>)
        : {};
    const feedbackArabic =
      String(rawSummary.feedbackArabic ?? '').trim().slice(0, 400) ||
      'أحسنت! أنهيت الحوار التفاعلي واستخدمت كلمات اليوم في سياق واقعي.';
    const keyTipArabic = String(rawSummary.keyTipArabic ?? '').trim().slice(0, 300);
    summary = { feedbackArabic, keyTipArabic };
  }

  const partnerName =
    String(obj.partnerName ?? params.partnerName ?? 'Lukas').trim().slice(0, 40) || 'Lukas';

  return {
    action: params.action,
    titleGerman: String(obj.titleGerman ?? 'Alltagsdialog').trim().slice(0, 140) || 'Alltagsdialog',
    titleArabic: String(obj.titleArabic ?? 'حوار تفاعلي بكلمات اليوم').trim().slice(0, 160) || 'حوار تفاعلي بكلمات اليوم',
    settingArabic: String(obj.settingArabic ?? '').trim().slice(0, 260),
    partnerName,
    assistantMessage: {
      german: assistantGerman,
      arabic: assistantArabic,
      matchedWords: Array.from(assistantMatched),
    },
    userFeedback,
    hintArabic: params.isFinalTurn ? '' : String(obj.hintArabic ?? '').trim().slice(0, 260),
    suggestedReplyGerman: params.isFinalTurn
      ? ''
      : String(obj.suggestedReplyGerman ?? '').trim().slice(0, 260),
    isComplete: params.isFinalTurn,
    summary,
  };
}

export async function runRoleplayTurnWithGemini(
  params: RoleplayTurnParams & { model: AllowedGeminiModel }
): Promise<RoleplayTurnResult> {
  if (params.words.length === 0) {
    throw new GeminiServiceError(400, 'EMPTY_INPUT', 'اختر كلمة واحدة على الأقل لبدء الحوار التفاعلي.');
  }
  if (params.action === 'reply' && !(params.userMessage || '').trim()) {
    throw new GeminiServiceError(400, 'EMPTY_INPUT', 'يرجى كتابة ردك بالألمانية أولاً.');
  }

  const ai = getAiClient();
  const { systemPrompt, userPrompt, isFinalTurn } = buildRoleplayTurnPrompts(params);

  const { data } = await runWithFreeModelFallback(
    params.model,
    async (activeModel) => {
      const response = await ai.models.generateContent({
        model: activeModel,
        contents: userPrompt,
        config: {
          systemInstruction: systemPrompt,
          thinkingConfig: buildThinkingConfig(activeModel, 'fast'),
          responseMimeType: 'application/json',
        },
      });
      const rawText = response.text?.trim();
      if (!rawText) throw new Error('JSON empty response');
      const parsed = stripAndExtractJson<unknown>(rawText);
      return sanitizeRoleplayTurnResult(parsed, {
        action: params.action,
        words: params.words,
        partnerName: params.partnerName,
        userMessage: params.userMessage,
        isFinalTurn,
      });
    },
    30_000
  );

  return data;
}

export interface SentenceVerbQuizKnownVerb {
  infinitive: string;
  contextualMeaning?: string;
}

export interface SentenceVerbQuizParams {
  germanWord: string;
  arabicTranslation?: string;
  partOfSpeech?: string;
  germanSentence?: string;
  knownVerbs?: SentenceVerbQuizKnownVerb[];
  proficiencyLevel: string;
  preferredTense?: string;
  preferredPronoun?: string;
  excludePrompts?: string[];
  variationSeed?: string;
}

export type VerbQuizTenseKey = 'Präsens' | 'Präteritum' | 'Perfekt';

export interface VerbConjugationForms {
  ich: string;
  du: string;
  er: string;
  wir: string;
  ihr: string;
  sie_pl: string;
}

export interface SentenceVerbQuizResult {
  hasVerb: boolean;
  infinitive: string;
  verbMeaningArabic: string;
  sourceNoteArabic: string;
  verbType: string;
  auxiliary: 'haben' | 'sein' | 'haben/sein';
  partizipII: string;
  defaultTense: VerbQuizTenseKey;
  tenses: {
    'Präsens': VerbConjugationForms;
    'Präteritum': VerbConjugationForms;
    'Perfekt': VerbConjugationForms;
  };
  stammformen: {
    erPraesens: string;
    erPraeteritum: string;
    perfekt: string;
  };
  tipArabic: string;
}

export function buildSentenceVerbQuizPrompts(params: SentenceVerbQuizParams): {
  systemPrompt: string;
  userPrompt: string;
  normalizedLevel: string;
} {
  const normalizedLevel = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].includes(params.proficiencyLevel)
    ? params.proficiencyLevel
    : 'A1';
  const cleanWord = params.germanWord.trim().slice(0, 120);
  const cleanArabic = (params.arabicTranslation || '').trim().slice(0, 200);
  const cleanPos = (params.partOfSpeech || '').trim().slice(0, 40);
  const cleanSentence = (params.germanSentence || '').trim().slice(0, 450);
  const knownVerbs = (params.knownVerbs || [])
    .filter((v) => v && typeof v.infinitive === 'string' && v.infinitive.trim().length > 0)
    .slice(0, 6)
    .map((v) => ({
      infinitive: v.infinitive.trim().slice(0, 80),
      contextualMeaning: (v.contextualMeaning || '').trim().slice(0, 120),
    }));

  const allowedTenses: VerbQuizTenseKey[] =
    normalizedLevel === 'A1'
      ? ['Präsens', 'Perfekt']
      : ['Präsens', 'Präteritum', 'Perfekt'];
  const defaultTenseHint: VerbQuizTenseKey =
    params.preferredTense && (allowedTenses as string[]).includes(params.preferredTense)
      ? (params.preferredTense as VerbQuizTenseKey)
      : allowedTenses[Math.floor(Math.random() * allowedTenses.length)];
  const variationSeed = (params.variationSeed || Date.now().toString(36)).slice(0, 40);
  const excludeList = (params.excludePrompts || [])
    .filter((s) => typeof s === 'string' && s.trim().length > 0)
    .map((s) => s.trim().slice(0, 100))
    .slice(0, 8);

  const systemPrompt =
    'You are an expert German verb conjugation teacher for Arabic speakers.\n' +
    'Given a German vocabulary word and its example sentence (plus optional known verbs), detect ONE real German verb from the sentence (or pick from knownVerbs, or use the vocabulary word itself if it is a verb) and return its exact conjugation tables.\n\n' +
    'RULES:\n' +
    '1. If there are multiple verbs in the sentence, prefer one NOT in the avoid list so each drill feels fresh.\n' +
    '2. If there is NO verb at all in the sentence, knownVerbs is empty, AND the word itself is NOT a verb, return { "hasVerb": false }.\n' +
    '3. Provide ONLY the conjugated verb form for each pronoun — DO NOT include the pronoun itself (e.g. write "fahre", "fährst", "bin gefahren", NOT "ich fahre").\n' +
    '4. For separable verbs in Präsens/Präteritum, write the split form cleanly with a space or prefix at the end (e.g. "mache ... auf" -> "mache auf" or standard table form "stehe auf", "stehst auf"). Keep forms short and accurate!\n' +
    '5. For Perfekt, write auxiliary + Partizip II (e.g. "habe gemacht", "bin gefahren", "ist gegangen").\n' +
    '6. Keep "tipArabic" very short (1 concise Arabic sentence highlighting stem vowel change, irregular form, separable prefix, or haben/sein auxiliary).\n' +
    '7. Return strictly valid JSON matching this exact schema:\n' +
    '{\n' +
    '  "hasVerb": true,\n' +
    '  "infinitive": string (lowercase infinitive, e.g. "fahren"),\n' +
    '  "verbMeaningArabic": string (short Arabic meaning),\n' +
    '  "sourceNoteArabic": string ("فعل من جملة الكلمة" or "فعل الكلمة نفسها"),\n' +
    '  "verbType": string (short Arabic label like "منتظم" or "شاذ (قوي)" or "منفصل" or "ناقص (Modalverb)"),\n' +
    '  "auxiliary": "haben" | "sein" | "haben/sein",\n' +
    '  "partizipII": string (e.g. "gefahren"),\n' +
    '  "defaultTense": "Präsens" | "Präteritum" | "Perfekt",\n' +
    '  "tenses": {\n' +
    '    "Präsens": { "ich": string, "du": string, "er": string, "wir": string, "ihr": string, "sie_pl": string },\n' +
    '    "Präteritum": { "ich": string, "du": string, "er": string, "wir": string, "ihr": string, "sie_pl": string },\n' +
    '    "Perfekt": { "ich": string, "du": string, "er": string, "wir": string, "ihr": string, "sie_pl": string }\n' +
    '  },\n' +
    '  "stammformen": {\n' +
    '    "erPraesens": string (exact 3rd person singular Präsens, e.g. "fährt"),\n' +
    '    "erPraeteritum": string (exact 3rd person singular Präteritum, e.g. "fuhr"),\n' +
    '    "perfekt": string (exact 3rd person singular Perfekt, e.g. "ist gefahren")\n' +
    '  },\n' +
    '  "tipArabic": string\n' +
    '}';

  const knownVerbsText =
    knownVerbs.length > 0
      ? knownVerbs
          .map((v) => `${v.infinitive}${v.contextualMeaning ? ` (${v.contextualMeaning})` : ''}`)
          .join(', ')
      : '(none)';

  const userPrompt =
    `Variation Seed: ${variationSeed}\n` +
    `CEFR Level: ${normalizedLevel}\n` +
    `Suggested defaultTense: ${defaultTenseHint}\n` +
    `Vocabulary Word: "${cleanWord}" (Part of speech: ${cleanPos || 'unknown'}, Arabic: "${cleanArabic}")\n` +
    `Word's Example Sentence: "${cleanSentence || '(none)'}"\n` +
    `Previously Extracted Verbs: ${knownVerbsText}\n` +
    (excludeList.length > 0
      ? `If another verb exists, avoid repeating these recently quizzed verbs: ${excludeList.join(', ')}\n`
      : '');

  return { systemPrompt, userPrompt, normalizedLevel };
}

function sanitizePronounForms(raw: unknown): VerbConjugationForms | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const stripLeadingPronoun = (val: unknown, pronoun: string): string => {
    const clean = String(val ?? '').trim().replace(/\s+/g, ' ').slice(0, 80);
    if (!clean) return '';
    return clean.replace(new RegExp(`^${pronoun}\\s+`, 'i'), '').trim();
  };
  const ich = stripLeadingPronoun(obj.ich, 'ich');
  const du = stripLeadingPronoun(obj.du, 'du');
  const er = stripLeadingPronoun(obj.er ?? obj['er/sie/es'], '(?:er/sie/es|er|sie|es)');
  const wir = stripLeadingPronoun(obj.wir, 'wir');
  const ihr = stripLeadingPronoun(obj.ihr, 'ihr');
  const sie_pl = stripLeadingPronoun(obj.sie_pl ?? obj['sie/Sie'] ?? obj.sie, '(?:sie/Sie|sie|Sie)');
  if (!ich || !du || !er || !wir || !ihr || !sie_pl) return null;
  return { ich, du, er, wir, ihr, sie_pl };
}

export function sanitizeSentenceVerbQuizResult(raw: unknown): SentenceVerbQuizResult {
  const emptyForms: VerbConjugationForms = { ich: '', du: '', er: '', wir: '', ihr: '', sie_pl: '' };
  const empty: SentenceVerbQuizResult = {
    hasVerb: false,
    infinitive: '',
    verbMeaningArabic: '',
    sourceNoteArabic: '',
    verbType: '',
    auxiliary: 'haben',
    partizipII: '',
    defaultTense: 'Präsens',
    tenses: {
      'Präsens': emptyForms,
      'Präteritum': emptyForms,
      'Perfekt': emptyForms,
    },
    stammformen: { erPraesens: '', erPraeteritum: '', perfekt: '' },
    tipArabic: '',
  };

  if (!raw || typeof raw !== 'object') return empty;
  const obj = raw as Record<string, unknown>;
  if (obj.hasVerb === false) return empty;

  const infinitive = String(obj.infinitive ?? '').trim().slice(0, 80);
  const rawTenses =
    obj.tenses && typeof obj.tenses === 'object' ? (obj.tenses as Record<string, unknown>) : {};
  const praesens = sanitizePronounForms(rawTenses['Präsens'] ?? rawTenses['Praesens']);
  const praeteritum = sanitizePronounForms(rawTenses['Präteritum'] ?? rawTenses['Praeteritum']);
  const perfekt = sanitizePronounForms(rawTenses['Perfekt']);

  if (!infinitive || !praesens || !praeteritum || !perfekt) {
    return empty;
  }

  const rawAux = String(obj.auxiliary ?? 'haben').trim();
  const auxiliary: 'haben' | 'sein' | 'haben/sein' =
    rawAux === 'sein' ? 'sein' : rawAux === 'haben/sein' ? 'haben/sein' : 'haben';

  const rawDefault = String(obj.defaultTense ?? 'Präsens').trim();
  const defaultTense: VerbQuizTenseKey =
    rawDefault === 'Präteritum' || rawDefault === 'Perfekt' ? rawDefault : 'Präsens';

  const rawStamm =
    obj.stammformen && typeof obj.stammformen === 'object'
      ? (obj.stammformen as Record<string, unknown>)
      : {};
  const erPraesens = String(rawStamm.erPraesens ?? praesens.er).trim().slice(0, 80) || praesens.er;
  const erPraeteritum =
    String(rawStamm.erPraeteritum ?? praeteritum.er).trim().slice(0, 80) || praeteritum.er;
  const stammPerfekt = String(rawStamm.perfekt ?? perfekt.er).trim().slice(0, 80) || perfekt.er;

  return {
    hasVerb: true,
    infinitive,
    verbMeaningArabic: String(obj.verbMeaningArabic ?? '').trim().slice(0, 120),
    sourceNoteArabic:
      String(obj.sourceNoteArabic ?? '').trim().slice(0, 120) || 'فعل من جملة الكلمة',
    verbType: String(obj.verbType ?? '').trim().slice(0, 60),
    auxiliary,
    partizipII: String(obj.partizipII ?? '').trim().slice(0, 80),
    defaultTense,
    tenses: {
      'Präsens': praesens,
      'Präteritum': praeteritum,
      'Perfekt': perfekt,
    },
    stammformen: {
      erPraesens,
      erPraeteritum,
      perfekt: stammPerfekt,
    },
    tipArabic: String(obj.tipArabic ?? '').trim().slice(0, 260),
  };
}

export async function generateSentenceVerbQuizWithGemini(
  params: SentenceVerbQuizParams & { model: AllowedGeminiModel }
): Promise<SentenceVerbQuizResult> {
  if (!params.germanWord.trim()) {
    throw new GeminiServiceError(400, 'EMPTY_INPUT', 'بيانات الكلمة مطلوبة لتوليد سؤال التصريف.');
  }

  const ai = getAiClient();
  const { systemPrompt, userPrompt } = buildSentenceVerbQuizPrompts(params);

  const { data } = await runWithFreeModelFallback(
    params.model,
    async (activeModel) => {
      const response = await ai.models.generateContent({
        model: activeModel,
        contents: userPrompt,
        config: {
          systemInstruction: systemPrompt,
          thinkingConfig: buildThinkingConfig(activeModel, 'fast'),
          responseMimeType: 'application/json',
        },
      });
      const rawText = response.text?.trim();
      if (!rawText) throw new Error('JSON empty response');
      const parsed = stripAndExtractJson<unknown>(rawText);
      return sanitizeSentenceVerbQuizResult(parsed);
    },
    22_000
  );

  return data;
}





