import dotenv from 'dotenv';
dotenv.config({ override: true });
import express from 'express';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { requireAuthorizedUser, type AuthenticatedRequest } from './server/authMiddleware.ts';
import { handleImageProxyRequest } from './server/imageProxy.ts';
import {
  analyzeWordWithGemini,
  buildLocalBatchFallbackItem,
  clampQuizQuestionCount,
  completeBatchWordsWithGemini,
  conjugateVerbsWithGemini,
  DEFAULT_GEMINI_MODEL,
  evaluateSentenceWithGemini,
  GeminiServiceError,
  generateGrammarQuizWithGemini,
  generateMeaningContentWithGemini,
  generateSentenceVerbQuizWithGemini,
  generateStoryWithGemini,
  generateWordGrammarPracticeWithGemini,
  isGeminiConfigured,
  isGeminiModel,
  resolveModel,
  runGrammarHelperWithGemini,
  runRoleplayTurnWithGemini,
  testGeminiConnection,
  type BatchCompletedItem,
  type BatchImportInputItem,
  type RoleplayHistoryMessage,
  type RoleplayTargetWordInput,
  type SentenceVerbQuizKnownVerb,
  type StoryTargetWordInput,
  type WordGrammarPracticeWordInput,
} from './server/geminiService.ts';
import {
  analyzeWordWithGroq,
  completeBatchWordsWithGroq,
  conjugateVerbsWithGroq,
  DEFAULT_GROQ_MODEL,
  evaluateSentenceWithGroq,
  generateGrammarQuizWithGroq,
  generateMeaningContentWithGroq,
  generateSentenceVerbQuizWithGroq,
  generateStoryWithGroq,
  generateWordGrammarPracticeWithGroq,
  isGroqConfigured,
  isGroqModel,
  resolveGroqModel,
  runGrammarHelperWithGroq,
  runRoleplayTurnWithGroq,
  testGroqConnection,
} from './server/groqService.ts';
import {
  analyzeWordWithOpenRouter,
  completeBatchWordsWithOpenRouter,
  conjugateVerbsWithOpenRouter,
  DEFAULT_OPENROUTER_MODEL,
  evaluateSentenceWithOpenRouter,
  generateGrammarQuizWithOpenRouter,
  generateMeaningContentWithOpenRouter,
  generateSentenceVerbQuizWithOpenRouter,
  generateStoryWithOpenRouter,
  generateWordGrammarPracticeWithOpenRouter,
  isOpenRouterConfigured,
  isOpenRouterModel,
  resolveOpenRouterModel,
  runGrammarHelperWithOpenRouter,
  runRoleplayTurnWithOpenRouter,
  testOpenRouterConnection,
} from './server/openrouterService.ts';
import {
  defaultPushService,
  getWebPushConfigStatus,
  isValidCronSecret,
  PushServiceError,
} from './server/pushService.ts';
import {
  getSupabaseMigrationStatus,
  importAndVerifyFirestoreDump,
  type FirestoreMigrationDump,
} from './server/migrationService.ts';
import { SupabaseAdminConfigError } from './server/supabaseAdmin.ts';

const SERVER_BUILD_REV = '2026-12-15-supabase-r1';

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  const defaultJsonParser = express.json({ limit: '1mb' });
  const pushQueueJsonParser = express.json({ limit: '4mb' });
  const migrationJsonParser = express.json({ limit: '25mb' });
  app.use((req, res, next) => {
    if (req.path === '/api/migration/import-and-verify') {
      migrationJsonParser(req, res, next);
      return;
    }
    if (req.path === '/api/push/sync-reminders') {
      pushQueueJsonParser(req, res, next);
      return;
    }
    defaultJsonParser(req, res, next);
  });

  const CAPACITOR_ALLOWED_ORIGINS = new Set([
    'https://localhost',
    'http://localhost',
    'capacitor://localhost',
  ]);

  app.use('/api', (req, res, next) => {
    const reqOrigin = typeof req.headers.origin === 'string' ? req.headers.origin : '';
    if (CAPACITOR_ALLOWED_ORIGINS.has(reqOrigin)) {
      res.setHeader('Access-Control-Allow-Origin', reqOrigin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      res.setHeader(
        'Access-Control-Allow-Headers',
        'Content-Type, Authorization, X-Supabase-Auth, X-Cron-Secret'
      );
      if (req.method === 'OPTIONS') {
        res.status(204).end();
        return;
      }
    }
    if (req.path !== '/image-proxy') {
      res.setHeader('Cache-Control', 'no-store');
    }
    res.on('finish', () => {
      console.log(`[API] ${req.method} ${req.originalUrl} -> ${res.statusCode}`);
    });
    next();
  });

  app.get('/api/image-proxy', (req, res) => {
    void handleImageProxyRequest(req, res);
  });

  app.get('/api/health', (_req, res) => {
    const provider = isOpenRouterConfigured()
      ? 'openrouter'
      : isGroqConfigured()
      ? 'groq'
      : 'gemini';
    res.json({ status: 'ok', buildRev: SERVER_BUILD_REV, provider });
  });

  function sendGeminiError(res: express.Response, err: unknown, fallbackMessage: string) {
    if (err instanceof GeminiServiceError) {
      // Avoid 403/502/503/504 which the preview nginx proxy intercepts and replaces with HTML pages
      const safeStatus =
        err.status === 400 || err.status === 429 ? err.status : 500;
      res.status(safeStatus).json({ errorCode: err.errorCode, message: err.message });
      return;
    }
    res.status(500).json({ errorCode: 'UNKNOWN', message: fallbackMessage });
  }

  function resolveProvider(requestedModel: unknown): 'openrouter' | 'groq' | 'gemini' {
    if (isOpenRouterModel(requestedModel)) return 'openrouter';
    if (isGroqModel(requestedModel)) return 'groq';
    if (isGeminiModel(requestedModel)) return 'gemini';
    if (isOpenRouterConfigured()) return 'openrouter';
    if (isGroqConfigured()) return 'groq';
    return 'gemini';
  }

  async function runWithProviderFailover<T>(
    requestedModel: unknown,
    runner: (provider: 'openrouter' | 'groq' | 'gemini', useRequestedModel: boolean) => Promise<T>
  ): Promise<T> {
    const primaryProvider = resolveProvider(requestedModel);
    const providersToTry: Array<'openrouter' | 'groq' | 'gemini'> = [primaryProvider];
    for (const candidate of [
      isGeminiConfigured() ? ('gemini' as const) : null,
      isOpenRouterConfigured() ? ('openrouter' as const) : null,
      isGroqConfigured() ? ('groq' as const) : null,
    ]) {
      if (candidate && !providersToTry.includes(candidate)) {
        providersToTry.push(candidate);
      }
    }

    let lastErr: unknown;
    for (let i = 0; i < providersToTry.length; i += 1) {
      const provider = providersToTry[i];
      try {
        return await runner(provider, i === 0);
      } catch (err) {
        lastErr = err;
        if (
          err instanceof GeminiServiceError &&
          (err.errorCode === 'EMPTY_INPUT' || err.errorCode === 'INVALID_REQUEST')
        ) {
          throw err;
        }
        console.warn(
          `[AI Failover] ${provider} failed, trying next provider if available:`,
          err instanceof Error ? err.message : String(err)
        );
      }
    }
    throw lastErr;
  }

  // Protected AI proxy routes (OpenRouter / Groq / Gemini)
  app.post('/api/gemini/test', requireAuthorizedUser, async (req: AuthenticatedRequest, res) => {
    try {
      const provider = resolveProvider(req.body?.model);
      if (provider === 'openrouter') {
        const result = await testOpenRouterConnection(resolveOpenRouterModel(req.body?.model));
        res.json(result);
        return;
      }
      if (provider === 'groq') {
        const result = await testGroqConnection(resolveGroqModel(req.body?.model));
        res.json(result);
        return;
      }
      const model = resolveModel(req.body?.model);
      const result = await testGeminiConnection(model);
      res.json(result);
    } catch (err) {
      sendGeminiError(res, err, 'تعذر اختبار الاتصال بخدمة الذكاء الاصطناعي.');
    }
  });

  app.post('/api/gemini/analyze', requireAuthorizedUser, async (req: AuthenticatedRequest, res) => {
    try {
      const inputWord = typeof req.body?.inputWord === 'string' ? req.body.inputWord : '';
      const result = await runWithProviderFailover(req.body?.model, async (provider, useRequestedModel) => {
        if (provider === 'openrouter') {
          return analyzeWordWithOpenRouter({
            inputWord,
            model: useRequestedModel ? resolveOpenRouterModel(req.body?.model) : DEFAULT_OPENROUTER_MODEL,
          });
        }
        if (provider === 'groq') {
          return analyzeWordWithGroq({
            inputWord,
            model: useRequestedModel ? resolveGroqModel(req.body?.model) : DEFAULT_GROQ_MODEL,
          });
        }
        return analyzeWordWithGemini({
          inputWord,
          model: useRequestedModel ? resolveModel(req.body?.model) : DEFAULT_GEMINI_MODEL,
          learningLanguage: typeof req.body?.learningLanguage === 'string' ? req.body.learningLanguage : 'de',
          translationLanguage: typeof req.body?.translationLanguage === 'string' ? req.body.translationLanguage : 'ar',
        });
      });
      res.json(result);
    } catch (err) {
      sendGeminiError(res, err, 'تعذر تحليل الكلمة عبر الذكاء الاصطناعي.');
    }
  });

  app.post('/api/gemini/generate-meaning-content', requireAuthorizedUser, async (req: AuthenticatedRequest, res) => {
    try {
      const germanWord = typeof req.body?.germanWord === 'string' ? req.body.germanWord : '';
      const partOfSpeech = typeof req.body?.partOfSpeech === 'string' ? req.body.partOfSpeech : 'أخرى';
      const arabicTranslation = typeof req.body?.arabicTranslation === 'string' ? req.body.arabicTranslation : '';
      const proficiencyLevel = typeof req.body?.proficiencyLevel === 'string' ? req.body.proficiencyLevel : 'A1';
      const manualSentence = typeof req.body?.manualSentence === 'string' ? req.body.manualSentence : undefined;
      const manualSentenceLanguage = req.body?.manualSentenceLanguage === 'ar' ? 'ar' : 'de';
      const excludeSentence =
        typeof req.body?.excludeSentence === 'string'
          ? req.body.excludeSentence.trim().slice(0, 500)
          : undefined;

      if (!germanWord.trim() || !arabicTranslation.trim()) {
        res.status(400).json({ errorCode: 'BAD_REQUEST', message: 'الكلمة والمعنى مطلوبان لتوليد المحتوى.' });
        return;
      }

      const result = await runWithProviderFailover(req.body?.model, async (provider, useRequestedModel) => {
        if (provider === 'openrouter') {
          return generateMeaningContentWithOpenRouter({
            germanWord,
            partOfSpeech,
            arabicTranslation,
            proficiencyLevel,
            manualSentence,
            manualSentenceLanguage,
            excludeSentence,
            model: useRequestedModel ? resolveOpenRouterModel(req.body?.model) : DEFAULT_OPENROUTER_MODEL,
          });
        }
        if (provider === 'groq') {
          return generateMeaningContentWithGroq({
            germanWord,
            partOfSpeech,
            arabicTranslation,
            proficiencyLevel,
            manualSentence,
            manualSentenceLanguage,
            excludeSentence,
            model: useRequestedModel ? resolveGroqModel(req.body?.model) : DEFAULT_GROQ_MODEL,
          });
        }
        return generateMeaningContentWithGemini({
          germanWord,
          partOfSpeech,
          arabicTranslation,
          proficiencyLevel,
          manualSentence,
          manualSentenceLanguage,
          excludeSentence,
          model: useRequestedModel ? resolveModel(req.body?.model) : DEFAULT_GEMINI_MODEL,
        });
      });
      res.json(result);
    } catch (err) {
      sendGeminiError(res, err, 'تعذر توليد الجملة واستخراج الأفعال.');
    }
  });

  app.post('/api/gemini/conjugate-verbs', requireAuthorizedUser, async (req: AuthenticatedRequest, res) => {
    try {
      const rawVerbs = Array.isArray(req.body?.verbs) ? req.body.verbs : [];
      const verbs = rawVerbs
        .filter((v: unknown) => v && typeof (v as { infinitive?: unknown }).infinitive === 'string')
        .map((v: { infinitive: string; contextualMeaning?: string }) => ({
          infinitive: v.infinitive.trim(),
          contextualMeaning: (v.contextualMeaning || '').trim() || v.infinitive.trim(),
        }))
        .slice(0, 5);

      const conjugations = await runWithProviderFailover(req.body?.model, async (provider, useRequestedModel) => {
        if (provider === 'openrouter') {
          return conjugateVerbsWithOpenRouter({
            verbs,
            model: useRequestedModel ? resolveOpenRouterModel(req.body?.model) : DEFAULT_OPENROUTER_MODEL,
          });
        }
        if (provider === 'groq') {
          return conjugateVerbsWithGroq({
            verbs,
            model: useRequestedModel ? resolveGroqModel(req.body?.model) : DEFAULT_GROQ_MODEL,
          });
        }
        return conjugateVerbsWithGemini({
          verbs,
          model: useRequestedModel ? resolveModel(req.body?.model) : DEFAULT_GEMINI_MODEL,
        });
      });
      res.json({ conjugations });
    } catch (err) {
      sendGeminiError(res, err, 'تعذر توليد تصريفات الأفعال.');
    }
  });

  app.post('/api/gemini/batch-complete', requireAuthorizedUser, async (req: AuthenticatedRequest, res) => {
    try {
      const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];
      const items: BatchImportInputItem[] = rawItems
        .filter((item: unknown) => item && typeof (item as { rawWord?: unknown }).rawWord === 'string')
        .slice(0, 10)
        .map((item: BatchImportInputItem) => ({
          rowIndex: Number(item.rowIndex) || 0,
          rawWord: String(item.rawWord).trim().slice(0, 120),
          providedTranslation: item.providedTranslation ? String(item.providedTranslation).trim().slice(0, 250) : undefined,
          providedSentence: item.providedSentence ? String(item.providedSentence).trim().slice(0, 500) : undefined,
          providedSentenceTranslation: item.providedSentenceTranslation
            ? String(item.providedSentenceTranslation).trim().slice(0, 500)
            : undefined,
          providedImageUrl: item.providedImageUrl ? String(item.providedImageUrl).trim().slice(0, 1000) : undefined,
        }));

      if (items.length === 0) {
        res.status(400).json({ errorCode: 'BAD_REQUEST', message: 'لا توجد صفوف صالحة للمعالجة.' });
        return;
      }

      const proficiencyLevel = typeof req.body?.proficiencyLevel === 'string' ? req.body.proficiencyLevel : 'A1';
      const primaryProvider = resolveProvider(req.body?.model);

      const runForProvider = async (
        providerName: 'openrouter' | 'groq' | 'gemini',
        subset: BatchImportInputItem[],
        useRequestedModel: boolean
      ) => {
        if (providerName === 'openrouter') {
          return await completeBatchWordsWithOpenRouter({
            items: subset,
            proficiencyLevel,
            model: useRequestedModel ? resolveOpenRouterModel(req.body?.model) : DEFAULT_OPENROUTER_MODEL,
          });
        }
        if (providerName === 'groq') {
          return await completeBatchWordsWithGroq({
            items: subset,
            proficiencyLevel,
            model: useRequestedModel ? resolveGroqModel(req.body?.model) : DEFAULT_GROQ_MODEL,
          });
        }
        return await completeBatchWordsWithGemini({
          items: subset,
          proficiencyLevel,
          model: useRequestedModel ? resolveModel(req.body?.model) : DEFAULT_GEMINI_MODEL,
        });
      };

      const resultByRow = new Map<number, { rowIndex: number; result?: BatchCompletedItem; error?: string }>();
      const primaryResults = await runForProvider(primaryProvider, items, true);
      for (const entry of primaryResults) {
        resultByRow.set(entry.rowIndex, entry);
      }

      // Cross-provider automatic failover for any remaining failed rows if another provider is configured
      const backupProviders = (
        [
          isOpenRouterConfigured() ? ('openrouter' as const) : null,
          isGroqConfigured() ? ('groq' as const) : null,
          isGeminiConfigured() ? ('gemini' as const) : null,
        ].filter((p): p is 'openrouter' | 'groq' | 'gemini' => Boolean(p) && p !== primaryProvider)
      );

      for (const backup of backupProviders) {
        const stillFailed = items.filter((item) => !resultByRow.get(item.rowIndex)?.result);
        if (stillFailed.length === 0) break;
        try {
          const backupResults = await runForProvider(backup, stillFailed, false);
          for (const entry of backupResults) {
            if (entry.result) {
              resultByRow.set(entry.rowIndex, entry);
            }
          }
        } catch {
          // Keep primary errors if backup provider also fails
        }
      }

      // Final ordering & guaranteed local fallback if user supplied translation
      const finalResults = items.map((item) => {
        const entry = resultByRow.get(item.rowIndex);
        if (entry?.result) return entry;
        const localFallback = buildLocalBatchFallbackItem(item);
        if (localFallback) {
          return { rowIndex: item.rowIndex, result: localFallback };
        }
        return entry ?? { rowIndex: item.rowIndex, error: 'تعذر إكمال الصف عبر الذكاء الاصطناعي.' };
      });

      res.json({ results: finalResults });
    } catch (err) {
      sendGeminiError(res, err, 'تعذر إكمال دفعة الاستيراد عبر الذكاء الاصطناعي.');
    }
  });

  app.post('/api/gemini/evaluate-sentence', requireAuthorizedUser, async (req: AuthenticatedRequest, res) => {
    try {
      const germanWord = typeof req.body?.germanWord === 'string' ? req.body.germanWord.trim().slice(0, 120) : '';
      const article = typeof req.body?.article === 'string' ? req.body.article.trim().slice(0, 20) : '';
      const partOfSpeech = typeof req.body?.partOfSpeech === 'string' ? req.body.partOfSpeech.trim().slice(0, 40) : '';
      const arabicTranslation =
        typeof req.body?.arabicTranslation === 'string' ? req.body.arabicTranslation.trim().slice(0, 250) : '';
      const userSentence =
        typeof req.body?.userSentence === 'string' ? req.body.userSentence.trim().slice(0, 500) : '';
      const proficiencyLevel =
        typeof req.body?.proficiencyLevel === 'string' ? req.body.proficiencyLevel.trim().slice(0, 10) : 'A1';

      if (!germanWord || !userSentence) {
        res.status(400).json({ errorCode: 'BAD_REQUEST', message: 'يرجى كتابة جملة ألمانية لتقييمها.' });
        return;
      }

      const result = await runWithProviderFailover(req.body?.model, async (provider, useRequestedModel) => {
        if (provider === 'openrouter') {
          return evaluateSentenceWithOpenRouter({
            germanWord,
            article,
            partOfSpeech,
            arabicTranslation,
            userSentence,
            proficiencyLevel,
            model: useRequestedModel ? resolveOpenRouterModel(req.body?.model) : DEFAULT_OPENROUTER_MODEL,
          });
        }
        if (provider === 'groq') {
          return evaluateSentenceWithGroq({
            germanWord,
            article,
            partOfSpeech,
            arabicTranslation,
            userSentence,
            proficiencyLevel,
            model: useRequestedModel ? resolveGroqModel(req.body?.model) : DEFAULT_GROQ_MODEL,
          });
        }
        return evaluateSentenceWithGemini({
          germanWord,
          article,
          partOfSpeech,
          arabicTranslation,
          userSentence,
          proficiencyLevel,
          model: useRequestedModel ? resolveModel(req.body?.model) : DEFAULT_GEMINI_MODEL,
        });
      });
      res.json(result);
    } catch (err) {
      sendGeminiError(res, err, 'تعذر تقييم الجملة عبر الذكاء الاصطناعي.');
    }
  });

  app.post('/api/gemini/generate-story', requireAuthorizedUser, async (req: AuthenticatedRequest, res) => {
    try {
      const rawWords = Array.isArray(req.body?.words) ? req.body.words : [];
      const words: StoryTargetWordInput[] = rawWords
        .filter(
          (w: unknown) =>
            w &&
            typeof (w as { germanWord?: unknown }).germanWord === 'string' &&
            (w as { germanWord: string }).germanWord.trim().length > 0
        )
        .slice(0, 15)
        .map((w: StoryTargetWordInput) => ({
          germanWord: String(w.germanWord).trim().slice(0, 120),
          arabicTranslation: String(w.arabicTranslation || w.germanWord).trim().slice(0, 250),
          article: typeof w.article === 'string' ? w.article.trim().slice(0, 20) : '',
          partOfSpeech: typeof w.partOfSpeech === 'string' ? w.partOfSpeech.trim().slice(0, 40) : '',
        }));

      if (words.length === 0) {
        res.status(400).json({ errorCode: 'BAD_REQUEST', message: 'يرجى اختيار كلمة واحدة على الأقل.' });
        return;
      }

      const format = req.body?.format === 'dialogue' ? 'dialogue' : 'story';
      const length = req.body?.length === 'medium' ? 'medium' : 'short';
      const proficiencyLevel =
        typeof req.body?.proficiencyLevel === 'string' ? req.body.proficiencyLevel.trim().slice(0, 10) : 'A1';
      const customTopic =
        typeof req.body?.customTopic === 'string' ? req.body.customTopic.trim().slice(0, 120) : undefined;

      const primaryProvider = resolveProvider(req.body?.model);
      const providersToTry: Array<'openrouter' | 'groq' | 'gemini'> = [primaryProvider];
      for (const candidate of [
        isOpenRouterConfigured() ? ('openrouter' as const) : null,
        isGroqConfigured() ? ('groq' as const) : null,
        isGeminiConfigured() ? ('gemini' as const) : null,
      ]) {
        if (candidate && !providersToTry.includes(candidate)) {
          providersToTry.push(candidate);
        }
      }

      let lastErr: unknown;
      for (let i = 0; i < providersToTry.length; i += 1) {
        const provider = providersToTry[i];
        const useRequestedModel = i === 0;
        try {
          if (provider === 'openrouter') {
            const result = await generateStoryWithOpenRouter({
              words,
              format,
              length,
              proficiencyLevel,
              customTopic,
              model: useRequestedModel ? resolveOpenRouterModel(req.body?.model) : DEFAULT_OPENROUTER_MODEL,
            });
            res.json(result);
            return;
          }
          if (provider === 'groq') {
            const result = await generateStoryWithGroq({
              words,
              format,
              length,
              proficiencyLevel,
              customTopic,
              model: useRequestedModel ? resolveGroqModel(req.body?.model) : DEFAULT_GROQ_MODEL,
            });
            res.json(result);
            return;
          }
          const result = await generateStoryWithGemini({
            words,
            format,
            length,
            proficiencyLevel,
            customTopic,
            model: useRequestedModel ? resolveModel(req.body?.model) : DEFAULT_GEMINI_MODEL,
          });
          res.json(result);
          return;
        } catch (err) {
          lastErr = err;
        }
      }

      throw lastErr;
    } catch (err) {
      sendGeminiError(res, err, 'تعذر توليد القصة أو المحادثة عبر الذكاء الاصطناعي.');
    }
  });

  app.post('/api/gemini/roleplay-turn', requireAuthorizedUser, async (req: AuthenticatedRequest, res) => {
    try {
      const action: 'start' | 'reply' = req.body?.action === 'reply' ? 'reply' : 'start';
      const rawWords = Array.isArray(req.body?.words) ? req.body.words : [];
      const words: RoleplayTargetWordInput[] = rawWords
        .filter(
          (w: unknown) =>
            w &&
            typeof (w as { germanWord?: unknown }).germanWord === 'string' &&
            (w as { germanWord: string }).germanWord.trim().length > 0
        )
        .slice(0, 12)
        .map((w: RoleplayTargetWordInput) => ({
          germanWord: String(w.germanWord).trim().slice(0, 120),
          arabicTranslation: String(w.arabicTranslation || w.germanWord).trim().slice(0, 250),
          article: typeof w.article === 'string' ? w.article.trim().slice(0, 20) : '',
          partOfSpeech: typeof w.partOfSpeech === 'string' ? w.partOfSpeech.trim().slice(0, 40) : '',
        }));

      if (words.length === 0) {
        res.status(400).json({ errorCode: 'BAD_REQUEST', message: 'يرجى اختيار كلمة واحدة على الأقل.' });
        return;
      }

      const proficiencyLevel =
        typeof req.body?.proficiencyLevel === 'string' ? req.body.proficiencyLevel.trim().slice(0, 10) : 'A1';
      const scenario =
        typeof req.body?.scenario === 'string' ? req.body.scenario.trim().slice(0, 120) : undefined;
      const partnerName =
        typeof req.body?.partnerName === 'string' ? req.body.partnerName.trim().slice(0, 40) : undefined;
      const rawMaxTurns = Number(req.body?.maxTurns);
      const maxTurns = Number.isFinite(rawMaxTurns) ? Math.min(8, Math.max(3, Math.floor(rawMaxTurns))) : 4;
      const rawCurrentTurn = Number(req.body?.currentTurn);
      const currentTurn = Number.isFinite(rawCurrentTurn)
        ? Math.min(maxTurns, Math.max(0, Math.floor(rawCurrentTurn)))
        : 0;
      const userMessage =
        typeof req.body?.userMessage === 'string' ? req.body.userMessage.trim().slice(0, 500) : '';

      if (action === 'reply' && !userMessage) {
        res.status(400).json({ errorCode: 'BAD_REQUEST', message: 'يرجى كتابة ردك بالألمانية أولاً.' });
        return;
      }

      const rawHistory = Array.isArray(req.body?.history) ? req.body.history : [];
      const history: RoleplayHistoryMessage[] = rawHistory
        .filter(
          (m: unknown) =>
            m &&
            ((m as { role?: unknown }).role === 'assistant' || (m as { role?: unknown }).role === 'user') &&
            typeof (m as { german?: unknown }).german === 'string' &&
            (m as { german: string }).german.trim().length > 0
        )
        .slice(-14)
        .map((m: RoleplayHistoryMessage) => ({
          role: m.role,
          german: String(m.german).trim().slice(0, 400),
        }));

      const turnParams = {
        action,
        words,
        proficiencyLevel,
        scenario,
        partnerName,
        maxTurns,
        currentTurn,
        history,
        userMessage,
      };

      const primaryProvider = resolveProvider(req.body?.model);
      const providersToTry: Array<'openrouter' | 'groq' | 'gemini'> = [primaryProvider];
      for (const candidate of [
        isOpenRouterConfigured() ? ('openrouter' as const) : null,
        isGroqConfigured() ? ('groq' as const) : null,
        isGeminiConfigured() ? ('gemini' as const) : null,
      ]) {
        if (candidate && !providersToTry.includes(candidate)) {
          providersToTry.push(candidate);
        }
      }

      let lastErr: unknown;
      for (let i = 0; i < providersToTry.length; i += 1) {
        const provider = providersToTry[i];
        const useRequestedModel = i === 0;
        try {
          if (provider === 'openrouter') {
            const result = await runRoleplayTurnWithOpenRouter({
              ...turnParams,
              model: useRequestedModel ? resolveOpenRouterModel(req.body?.model) : DEFAULT_OPENROUTER_MODEL,
            });
            res.json(result);
            return;
          }
          if (provider === 'groq') {
            const result = await runRoleplayTurnWithGroq({
              ...turnParams,
              model: useRequestedModel ? resolveGroqModel(req.body?.model) : DEFAULT_GROQ_MODEL,
            });
            res.json(result);
            return;
          }
          const result = await runRoleplayTurnWithGemini({
            ...turnParams,
            model: useRequestedModel ? resolveModel(req.body?.model) : DEFAULT_GEMINI_MODEL,
          });
          res.json(result);
          return;
        } catch (err) {
          lastErr = err;
        }
      }

      throw lastErr;
    } catch (err) {
      sendGeminiError(res, err, 'تعذر تشغيل الحوار التفاعلي عبر الذكاء الاصطناعي.');
    }
  });

  app.post('/api/gemini/sentence-verb-quiz', requireAuthorizedUser, async (req: AuthenticatedRequest, res) => {
    try {
      const germanWord =
        typeof req.body?.germanWord === 'string' ? req.body.germanWord.trim().slice(0, 120) : '';
      if (!germanWord) {
        res.status(400).json({ errorCode: 'BAD_REQUEST', message: 'الكلمة مطلوبة لتوليد سؤال التصريف.' });
        return;
      }

      const arabicTranslation =
        typeof req.body?.arabicTranslation === 'string'
          ? req.body.arabicTranslation.trim().slice(0, 200)
          : '';
      const partOfSpeech =
        typeof req.body?.partOfSpeech === 'string' ? req.body.partOfSpeech.trim().slice(0, 40) : '';
      const germanSentence =
        typeof req.body?.germanSentence === 'string'
          ? req.body.germanSentence.trim().slice(0, 450)
          : '';
      const proficiencyLevel =
        typeof req.body?.proficiencyLevel === 'string'
          ? req.body.proficiencyLevel.trim().slice(0, 10)
          : 'A1';
      const preferredTense =
        typeof req.body?.preferredTense === 'string'
          ? req.body.preferredTense.trim().slice(0, 40)
          : undefined;
      const preferredPronoun =
        typeof req.body?.preferredPronoun === 'string'
          ? req.body.preferredPronoun.trim().slice(0, 40)
          : undefined;
      const variationSeed =
        typeof req.body?.variationSeed === 'string'
          ? req.body.variationSeed.trim().slice(0, 40)
          : undefined;
      const knownVerbs: SentenceVerbQuizKnownVerb[] = Array.isArray(req.body?.knownVerbs)
        ? req.body.knownVerbs
            .filter(
              (v: unknown) =>
                v && typeof (v as { infinitive?: unknown }).infinitive === 'string' &&
                (v as { infinitive: string }).infinitive.trim().length > 0
            )
            .slice(0, 6)
            .map((v: SentenceVerbQuizKnownVerb) => ({
              infinitive: String(v.infinitive).trim().slice(0, 80),
              contextualMeaning: String(v.contextualMeaning || '').trim().slice(0, 120),
            }))
        : [];
      const excludePrompts = Array.isArray(req.body?.excludePrompts)
        ? req.body.excludePrompts
            .filter((s: unknown) => typeof s === 'string' && s.trim().length > 0)
            .map((s: string) => s.trim().slice(0, 160))
            .slice(0, 6)
        : [];

      const quizParams = {
        germanWord,
        arabicTranslation,
        partOfSpeech,
        germanSentence,
        knownVerbs,
        proficiencyLevel,
        preferredTense,
        preferredPronoun,
        excludePrompts,
        variationSeed,
      };

      const primaryProvider = resolveProvider(req.body?.model);
      const providersToTry: Array<'openrouter' | 'groq' | 'gemini'> = [primaryProvider];
      for (const candidate of [
        isOpenRouterConfigured() ? ('openrouter' as const) : null,
        isGroqConfigured() ? ('groq' as const) : null,
        isGeminiConfigured() ? ('gemini' as const) : null,
      ]) {
        if (candidate && !providersToTry.includes(candidate)) {
          providersToTry.push(candidate);
        }
      }

      let lastErr: unknown;
      for (let i = 0; i < providersToTry.length; i += 1) {
        const provider = providersToTry[i];
        const useRequestedModel = i === 0;
        try {
          if (provider === 'openrouter') {
            const result = await generateSentenceVerbQuizWithOpenRouter({
              ...quizParams,
              model: useRequestedModel ? resolveOpenRouterModel(req.body?.model) : DEFAULT_OPENROUTER_MODEL,
            });
            res.json(result);
            return;
          }
          if (provider === 'groq') {
            const result = await generateSentenceVerbQuizWithGroq({
              ...quizParams,
              model: useRequestedModel ? resolveGroqModel(req.body?.model) : DEFAULT_GROQ_MODEL,
            });
            res.json(result);
            return;
          }
          const result = await generateSentenceVerbQuizWithGemini({
            ...quizParams,
            model: useRequestedModel ? resolveModel(req.body?.model) : DEFAULT_GEMINI_MODEL,
          });
          res.json(result);
          return;
        } catch (err) {
          lastErr = err;
        }
      }

      throw lastErr;
    } catch (err) {
      sendGeminiError(res, err, 'تعذر توليد اختبار تصريف الفعل حاليًا.');
    }
  });

  app.post('/api/gemini/grammar-helper', requireAuthorizedUser, async (req: AuthenticatedRequest, res) => {
    try {
      const modeRaw = req.body?.mode;
      const mode: 'ask' | 'check_sentence' | 'extra_examples' =
        modeRaw === 'check_sentence' || modeRaw === 'extra_examples' ? modeRaw : 'ask';
      const lessonTitleArabic =
        typeof req.body?.lessonTitleArabic === 'string' ? req.body.lessonTitleArabic.trim().slice(0, 140) : '';
      const lessonTitleGerman =
        typeof req.body?.lessonTitleGerman === 'string' ? req.body.lessonTitleGerman.trim().slice(0, 140) : '';
      const level =
        typeof req.body?.level === 'string' ? req.body.level.trim().slice(0, 10) : 'A1';
      const userInput =
        typeof req.body?.userInput === 'string' ? req.body.userInput.trim().slice(0, 500) : '';
      const userWords = Array.isArray(req.body?.userWords)
        ? req.body.userWords
            .filter((w: unknown) => typeof w === 'string' && w.trim().length > 0)
            .map((w: string) => w.trim().slice(0, 80))
            .slice(0, 12)
        : [];

      if (!lessonTitleArabic) {
        res.status(400).json({ errorCode: 'BAD_REQUEST', message: 'عنوان الدرس مطلوب.' });
        return;
      }
      if ((mode === 'ask' || mode === 'check_sentence') && !userInput) {
        res.status(400).json({ errorCode: 'BAD_REQUEST', message: 'يرجى كتابة سؤالك أو جملتك أولاً.' });
        return;
      }

      const primaryProvider = resolveProvider(req.body?.model);
      const providersToTry: Array<'openrouter' | 'groq' | 'gemini'> = [primaryProvider];
      for (const candidate of [
        isOpenRouterConfigured() ? ('openrouter' as const) : null,
        isGroqConfigured() ? ('groq' as const) : null,
        isGeminiConfigured() ? ('gemini' as const) : null,
      ]) {
        if (candidate && !providersToTry.includes(candidate)) {
          providersToTry.push(candidate);
        }
      }

      let lastErr: unknown;
      for (let i = 0; i < providersToTry.length; i += 1) {
        const provider = providersToTry[i];
        const useRequestedModel = i === 0;
        try {
          if (provider === 'openrouter') {
            const result = await runGrammarHelperWithOpenRouter({
              mode,
              lessonTitleArabic,
              lessonTitleGerman,
              level,
              userInput,
              userWords,
              model: useRequestedModel ? resolveOpenRouterModel(req.body?.model) : DEFAULT_OPENROUTER_MODEL,
            });
            res.json(result);
            return;
          }
          if (provider === 'groq') {
            const result = await runGrammarHelperWithGroq({
              mode,
              lessonTitleArabic,
              lessonTitleGerman,
              level,
              userInput,
              userWords,
              model: useRequestedModel ? resolveGroqModel(req.body?.model) : DEFAULT_GROQ_MODEL,
            });
            res.json(result);
            return;
          }
          const result = await runGrammarHelperWithGemini({
            mode,
            lessonTitleArabic,
            lessonTitleGerman,
            level,
            userInput,
            userWords,
            model: useRequestedModel ? resolveModel(req.body?.model) : DEFAULT_GEMINI_MODEL,
          });
          res.json(result);
          return;
        } catch (err) {
          lastErr = err;
        }
      }

      throw lastErr;
    } catch (err) {
      sendGeminiError(res, err, 'تعذر تشغيل المساعد النحوي الذكي حاليًا.');
    }
  });

  app.post('/api/gemini/grammar-quiz', requireAuthorizedUser, async (req: AuthenticatedRequest, res) => {
    try {
      const lessonTitleArabic =
        typeof req.body?.lessonTitleArabic === 'string' ? req.body.lessonTitleArabic.trim().slice(0, 140) : '';
      const lessonTitleGerman =
        typeof req.body?.lessonTitleGerman === 'string' ? req.body.lessonTitleGerman.trim().slice(0, 140) : '';
      const level =
        typeof req.body?.level === 'string' ? req.body.level.trim().slice(0, 10) : 'A1';
      const keyFormula =
        typeof req.body?.keyFormula === 'string' ? req.body.keyFormula.trim().slice(0, 300) : '';
      const summaryArabic =
        typeof req.body?.summaryArabic === 'string' ? req.body.summaryArabic.trim().slice(0, 400) : '';
      const explanationPoints = Array.isArray(req.body?.explanationPoints)
        ? req.body.explanationPoints
            .filter(
              (p: unknown) =>
                p &&
                typeof (p as { heading?: unknown }).heading === 'string' &&
                typeof (p as { body?: unknown }).body === 'string'
            )
            .slice(0, 4)
            .map((p: { heading: string; body: string }) => ({
              heading: p.heading.trim().slice(0, 120),
              body: p.body.trim().slice(0, 300),
            }))
        : [];
      const examples = Array.isArray(req.body?.examples)
        ? req.body.examples
            .filter(
              (e: unknown) =>
                e &&
                typeof (e as { german?: unknown }).german === 'string' &&
                typeof (e as { arabic?: unknown }).arabic === 'string'
            )
            .slice(0, 4)
            .map((e: { german: string; arabic: string }) => ({
              german: e.german.trim().slice(0, 180),
              arabic: e.arabic.trim().slice(0, 180),
            }))
        : [];
      const userWords = Array.isArray(req.body?.userWords)
        ? req.body.userWords
            .filter((w: unknown) => typeof w === 'string' && w.trim().length > 0)
            .map((w: string) => w.trim().slice(0, 80))
            .slice(0, 12)
        : [];
      const questionCount = clampQuizQuestionCount(req.body?.questionCount);

      if (!lessonTitleArabic) {
        res.status(400).json({ errorCode: 'BAD_REQUEST', message: 'بيانات الدرس مطلوبة لتوليد الاختبار.' });
        return;
      }

      const primaryProvider = resolveProvider(req.body?.model);
      const providersToTry: Array<'openrouter' | 'groq' | 'gemini'> = [primaryProvider];
      for (const candidate of [
        isOpenRouterConfigured() ? ('openrouter' as const) : null,
        isGroqConfigured() ? ('groq' as const) : null,
        isGeminiConfigured() ? ('gemini' as const) : null,
      ]) {
        if (candidate && !providersToTry.includes(candidate)) {
          providersToTry.push(candidate);
        }
      }

      const quizInput = {
        lessonTitleArabic,
        lessonTitleGerman,
        level,
        keyFormula,
        summaryArabic,
        explanationPoints,
        examples,
        userWords,
        questionCount,
      };

      let lastErr: unknown;
      for (let i = 0; i < providersToTry.length; i += 1) {
        const provider = providersToTry[i];
        const useRequestedModel = i === 0;
        try {
          if (provider === 'openrouter') {
            const result = await generateGrammarQuizWithOpenRouter({
              ...quizInput,
              model: useRequestedModel ? resolveOpenRouterModel(req.body?.model) : DEFAULT_OPENROUTER_MODEL,
            });
            res.json(result);
            return;
          }
          if (provider === 'groq') {
            const result = await generateGrammarQuizWithGroq({
              ...quizInput,
              model: useRequestedModel ? resolveGroqModel(req.body?.model) : DEFAULT_GROQ_MODEL,
            });
            res.json(result);
            return;
          }
          const result = await generateGrammarQuizWithGemini({
            ...quizInput,
            model: useRequestedModel ? resolveModel(req.body?.model) : DEFAULT_GEMINI_MODEL,
          });
          res.json(result);
          return;
        } catch (err) {
          lastErr = err;
        }
      }

      throw lastErr;
    } catch (err) {
      sendGeminiError(res, err, 'تعذر توليد اختبار القواعد حاليًا. يرجى إعادة المحاولة.');
    }
  });

  app.post('/api/gemini/word-grammar-practice', requireAuthorizedUser, async (req: AuthenticatedRequest, res) => {
    try {
      const rawWords = Array.isArray(req.body?.words) ? req.body.words : [];
      const words: WordGrammarPracticeWordInput[] = rawWords
        .filter(
          (w: unknown) =>
            w &&
            typeof (w as { wordId?: unknown }).wordId === 'string' &&
            typeof (w as { meaningId?: unknown }).meaningId === 'string' &&
            typeof (w as { germanWord?: unknown }).germanWord === 'string' &&
            (w as { germanWord: string }).germanWord.trim().length > 0
        )
        .slice(0, 15)
        .map((w: WordGrammarPracticeWordInput) => ({
          wordId: String(w.wordId).trim().slice(0, 120),
          meaningId: String(w.meaningId).trim().slice(0, 120),
          germanWord: String(w.germanWord).trim().slice(0, 120),
          arabicTranslation: String(w.arabicTranslation || w.germanWord).trim().slice(0, 250),
          article: typeof w.article === 'string' ? w.article.trim().slice(0, 20) : '',
          partOfSpeech: typeof w.partOfSpeech === 'string' ? w.partOfSpeech.trim().slice(0, 40) : '',
          singular: typeof w.singular === 'string' ? w.singular.trim().slice(0, 120) : '',
          plural: typeof w.plural === 'string' ? w.plural.trim().slice(0, 120) : '',
          germanSentence: typeof w.germanSentence === 'string' ? w.germanSentence.trim().slice(0, 300) : '',
        }));

      if (words.length === 0) {
        res.status(400).json({ errorCode: 'BAD_REQUEST', message: 'لا توجد كلمات صالحة لتوليد اختبار القواعد.' });
        return;
      }

      const proficiencyLevel =
        typeof req.body?.proficiencyLevel === 'string' ? req.body.proficiencyLevel.trim().slice(0, 10) : 'A1';

      const primaryProvider = resolveProvider(req.body?.model);
      const providersToTry: Array<'openrouter' | 'groq' | 'gemini'> = [primaryProvider];
      for (const candidate of [
        isOpenRouterConfigured() ? ('openrouter' as const) : null,
        isGroqConfigured() ? ('groq' as const) : null,
        isGeminiConfigured() ? ('gemini' as const) : null,
      ]) {
        if (candidate && !providersToTry.includes(candidate)) {
          providersToTry.push(candidate);
        }
      }

      let lastErr: unknown;
      for (let i = 0; i < providersToTry.length; i += 1) {
        const provider = providersToTry[i];
        const useRequestedModel = i === 0;
        try {
          if (provider === 'openrouter') {
            const result = await generateWordGrammarPracticeWithOpenRouter({
              words,
              proficiencyLevel,
              model: useRequestedModel ? resolveOpenRouterModel(req.body?.model) : DEFAULT_OPENROUTER_MODEL,
            });
            res.json(result);
            return;
          }
          if (provider === 'groq') {
            const result = await generateWordGrammarPracticeWithGroq({
              words,
              proficiencyLevel,
              model: useRequestedModel ? resolveGroqModel(req.body?.model) : DEFAULT_GROQ_MODEL,
            });
            res.json(result);
            return;
          }
          const result = await generateWordGrammarPracticeWithGemini({
            words,
            proficiencyLevel,
            model: useRequestedModel ? resolveModel(req.body?.model) : DEFAULT_GEMINI_MODEL,
          });
          res.json(result);
          return;
        } catch (err) {
          lastErr = err;
        }
      }

      throw lastErr;
    } catch (err) {
      sendGeminiError(res, err, 'تعذر توليد تمرين القواعد على الكلمات حاليًا. يرجى إعادة المحاولة.');
    }
  });

  function sendPushError(res: express.Response, err: unknown, fallbackMessage: string) {
    if (err instanceof PushServiceError) {
      res.status(err.status).json({ errorCode: err.errorCode, message: err.message });
      return;
    }
    const errDetail = err instanceof Error ? err.message : fallbackMessage;
    res.status(500).json({ errorCode: 'PUSH_SERVER_ERROR', message: errDetail || fallbackMessage });
  }

  // Protected Web Push & 4-device management routes (single authorized account)
  app.post('/api/push/status', requireAuthorizedUser, async (req: AuthenticatedRequest, res) => {
    try {
      const uid = req.user?.uid;
      if (!uid) {
        res.status(401).json({ errorCode: 'UNAUTHENTICATED', message: 'غير مصرح.' });
        return;
      }
      const configStatus = getWebPushConfigStatus();
      if (!configStatus.redisConfigured || !configStatus.vapidConfigured || configStatus.redisTokenReadOnly) {
        res.json({
          ready: false,
          vapidConfigured: configStatus.vapidConfigured,
          redisConfigured: configStatus.redisConfigured,
          redisTokenReadOnly: configStatus.redisTokenReadOnly,
          cronSecretConfigured: configStatus.cronSecretConfigured,
          vapidPublicKey: configStatus.vapidConfigured ? configStatus.vapidPublicKey : '',
          accountStatus: null,
        });
        return;
      }
      const accountStatus = await defaultPushService.getAccountPushStatus(uid);
      res.json({
        ready: true,
        vapidConfigured: configStatus.vapidConfigured,
        redisConfigured: configStatus.redisConfigured,
        redisTokenReadOnly: configStatus.redisTokenReadOnly,
        cronSecretConfigured: configStatus.cronSecretConfigured,
        vapidPublicKey: configStatus.vapidPublicKey,
        accountStatus,
      });
    } catch (err) {
      sendPushError(res, err, 'تعذر جلب حالة أجهزة إشعارات الخلفية.');
    }
  });

  app.post('/api/push/sync-reminders', requireAuthorizedUser, async (req: AuthenticatedRequest, res) => {
    try {
      const uid = req.user?.uid;
      if (!uid) {
        res.status(401).json({ errorCode: 'UNAUTHENTICATED', message: 'غير مصرح.' });
        return;
      }
      const result = await defaultPushService.syncReminderQueue(uid, {
        scope: req.body?.scope,
        cards: req.body?.cards,
      });
      res.json(result);
    } catch (err) {
      sendPushError(res, err, 'تعذر مزامنة قائمة الكلمات لإشعارات الخلفية.');
    }
  });

  app.post('/api/push/subscribe', requireAuthorizedUser, async (req: AuthenticatedRequest, res) => {
    try {
      const uid = req.user?.uid;
      if (!uid) {
        res.status(401).json({ errorCode: 'UNAUTHENTICATED', message: 'غير مصرح.' });
        return;
      }
      const result = await defaultPushService.registerDevice({
        uid,
        deviceId: req.body?.deviceId,
        deviceName: req.body?.deviceName,
        platform: req.body?.platform,
        browser: req.body?.browser,
        subscription: req.body?.subscription,
      });
      res.json(result);
    } catch (err) {
      sendPushError(res, err, 'تعذر تسجيل اشتراك هذا الجهاز.');
    }
  });

  app.post('/api/push/device-toggle', requireAuthorizedUser, async (req: AuthenticatedRequest, res) => {
    try {
      const uid = req.user?.uid;
      if (!uid) {
        res.status(401).json({ errorCode: 'UNAUTHENTICATED', message: 'غير مصرح.' });
        return;
      }
      const result = await defaultPushService.setDeviceEnabled(
        uid,
        req.body?.deviceId,
        Boolean(req.body?.enabled)
      );
      res.json(result);
    } catch (err) {
      sendPushError(res, err, 'تعذر تحديث حالة إشعارات الجهاز.');
    }
  });

  app.post('/api/push/device-delete', requireAuthorizedUser, async (req: AuthenticatedRequest, res) => {
    try {
      const uid = req.user?.uid;
      if (!uid) {
        res.status(401).json({ errorCode: 'UNAUTHENTICATED', message: 'غير مصرح.' });
        return;
      }
      const result = await defaultPushService.removeDevice(uid, req.body?.deviceId);
      res.json(result);
    } catch (err) {
      sendPushError(res, err, 'تعذر إلغاء تسجيل الجهاز.');
    }
  });

  app.post('/api/push/config', requireAuthorizedUser, async (req: AuthenticatedRequest, res) => {
    try {
      const uid = req.user?.uid;
      if (!uid) {
        res.status(401).json({ errorCode: 'UNAUTHENTICATED', message: 'غير مصرح.' });
        return;
      }
      const result = await defaultPushService.updateScheduleConfig(uid, {
        enabled: req.body?.enabled,
        intervalMinutes: req.body?.intervalMinutes,
        scope: req.body?.scope,
        soundEnabled: req.body?.soundEnabled,
      });
      res.json(result);
    } catch (err) {
      sendPushError(res, err, 'تعذر حفظ إعدادات جدولة إشعارات الخلفية.');
    }
  });

  app.post('/api/push/test', requireAuthorizedUser, async (req: AuthenticatedRequest, res) => {
    try {
      const uid = req.user?.uid;
      if (!uid) {
        res.status(401).json({ errorCode: 'UNAUTHENTICATED', message: 'غير مصرح.' });
        return;
      }
      const targetDeviceId =
        typeof req.body?.deviceId === 'string' && req.body.deviceId.trim()
          ? req.body.deviceId.trim()
          : undefined;
      const result = await defaultPushService.sendTestPush(uid, targetDeviceId);
      res.json(result);
    } catch (err) {
      sendPushError(res, err, 'تعذر إرسال إشعار التجربة عبر Web Push.');
    }
  });

  app.post('/api/push/run-now', requireAuthorizedUser, async (req: AuthenticatedRequest, res) => {
    try {
      const uid = req.user?.uid;
      if (!uid) {
        res.status(401).json({ errorCode: 'UNAUTHENTICATED', message: 'غير مصرح.' });
        return;
      }
      const result = await defaultPushService.runScheduledCronTick(new Date(), {
        bypassSlotLock: true,
        ignoreQuietHours: true,
      });
      res.json(result);
    } catch (err) {
      sendPushError(res, err, 'تعذر تشغيل دورة إشعارات الخلفية الآن.');
    }
  });

  async function handlePushCron(req: express.Request, res: express.Response) {
    const expectedSecret = (process.env.PUSH_CRON_SECRET || '').trim();
    if (!expectedSecret) {
      res.status(503).json({
        ok: false,
        errorCode: 'CRON_SECRET_NOT_CONFIGURED',
        message: 'PUSH_CRON_SECRET is not configured on the server.',
      });
      return;
    }

    const headerSecretRaw = req.headers['x-cron-secret'];
    const headerSecret = Array.isArray(headerSecretRaw) ? headerSecretRaw[0] : headerSecretRaw;
    const authHeader = req.headers.authorization;
    const bearerSecret =
      typeof authHeader === 'string' && authHeader.startsWith('Bearer ')
        ? authHeader.slice('Bearer '.length).trim()
        : '';
    const provided = (typeof headerSecret === 'string' && headerSecret.trim()) || bearerSecret || '';

    if (!isValidCronSecret(provided, expectedSecret)) {
      res.status(401).json({ ok: false, errorCode: 'UNAUTHORIZED_CRON', message: 'Unauthorized.' });
      return;
    }

    try {
      const result = await defaultPushService.runScheduledCronTick(new Date());
      res.json(result);
    } catch (err) {
      sendPushError(res, err, 'Failed to run scheduled push tick.');
    }
  }

  app.get('/api/push/cron', (req, res) => {
    void handlePushCron(req, res);
  });
  app.post('/api/push/cron', (req, res) => {
    void handlePushCron(req, res);
  });

  // Protected 1:1 Firestore -> Supabase migration status & import endpoints
  app.post('/api/migration/status', requireAuthorizedUser, async (req: AuthenticatedRequest, res) => {
    try {
      const uid = req.user?.uid;
      if (!uid) {
        res.status(401).json({ errorCode: 'UNAUTHENTICATED', message: 'غير مصرح.' });
        return;
      }
      const status = await getSupabaseMigrationStatus(uid);
      res.json(status);
    } catch (err) {
      if (err instanceof SupabaseAdminConfigError) {
        res.status(err.status).json({ errorCode: err.errorCode, message: err.message });
        return;
      }
      res.status(500).json({
        errorCode: 'MIGRATION_STATUS_ERROR',
        message: err instanceof Error ? err.message : 'تعذر فحص حالة الترحيل في Supabase.',
      });
    }
  });

  app.post('/api/migration/import-and-verify', requireAuthorizedUser, async (req: AuthenticatedRequest, res) => {
    try {
      const uid = req.user?.uid;
      if (!uid) {
        res.status(401).json({ errorCode: 'UNAUTHENTICATED', message: 'غير مصرح.' });
        return;
      }
      const rawDump = req.body?.dump as FirestoreMigrationDump | undefined;
      if (!rawDump || !rawDump.collections || typeof rawDump.collections !== 'object') {
        res.status(400).json({
          errorCode: 'BAD_MIGRATION_PAYLOAD',
          message: 'ملف أو بيانات التصدير من Firebase غير مكتملة.',
        });
        return;
      }
      const report = await importAndVerifyFirestoreDump({
        supabaseUid: uid,
        dump: rawDump,
      });
      res.json(report);
    } catch (err) {
      if (err instanceof SupabaseAdminConfigError) {
        res.status(err.status).json({ errorCode: err.errorCode, message: err.message });
        return;
      }
      res.status(500).json({
        errorCode: 'MIGRATION_IMPORT_ERROR',
        message: err instanceof Error ? err.message : 'تعذر إتمام ترحيل البيانات إلى Supabase.',
      });
    }
  });

  app.use('/api', (err: unknown, _req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (!err) {
      next();
      return;
    }
    const errObj = err as { type?: string; status?: number };
    if (errObj?.type === 'entity.too.large' || errObj?.status === 413) {
      res.status(413).json({
        errorCode: 'PAYLOAD_TOO_LARGE',
        message: 'حجم البيانات المرسلة أكبر من الحد المسموح به على الخادم.',
      });
      return;
    }
    res.status(400).json({
      errorCode: 'BAD_API_REQUEST',
      message: 'تعذر قراءة بيانات الطلب على الخادم.',
    });
  });

  const httpServer = http.createServer(app);

  // Serve Vite middleware in development or static dist in production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(
      express.static(distDir, {
        setHeaders(res, filePath) {
          const base = path.basename(filePath);
          if (
            base === 'index.html' ||
            base === 'sw.js' ||
            base === 'registerSW.js' ||
            base === 'sw-notifications.js' ||
            base === 'manifest.webmanifest'
          ) {
            res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
          }
        },
      })
    );
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Smart Vocabulary server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
