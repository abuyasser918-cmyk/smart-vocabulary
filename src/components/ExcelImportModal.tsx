import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Loader2,
  Play,
  RotateCcw,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { batchCompleteWordsApi } from '../services/apiClient';
import {
  autoDetectColumnMapping,
  downloadArabicExcelTemplateAsync,
  extractSheetRows,
  isValidHttpsUrl,
  readExcelFileInBrowser,
  type ColumnMapping,
  type ParsedWorkbookInfo,
} from '../services/excelService';
import { formatFirestoreErrorForUser, isQuotaExceededError } from '../supabase/client';
import {
  articlesMatchForDuplicate,
  createImportJobRecord,
  deleteImportJobRecord,
  fetchConjugationsByInfinitivesBatch,
  fetchResumableImportJobs,
  findDuplicateWordDocsBatch,
  findDuplicateWordDocsForTargetBatch,
  normalizeDuplicateInputKey,
  parseGermanDuplicateSignature,
  sanitizeImageUrl,
  saveWordsBatchToTarget,
  saveWordWithMeaningsToTarget,
  updateImportJobProgress,
  type DuplicateArticleKey,
} from '../services/vocabRepository';
import { normalizeImageUrl } from '../services/imageUrlService';
import type {
  AppSettings,
  ImportJob,
  ImportPendingRow,
  TargetType,
  VerbConjugation,
  Word,
  WordWithDetails,
} from '../types/vocab';

interface ExcelImportModalProps {
  open: boolean;
  userId: string;
  targetType: TargetType;
  targetId: string;
  targetName: string;
  settings: AppSettings;
  onClose: () => void;
  onImported: (message: string, savedItems?: WordWithDetails[]) => void;
}

interface PreparedPreviewRow {
  rowIndex: number;
  rawWord: string;
  providedTranslation: string;
  providedSentence: string;
  providedSentenceTranslation: string;
  providedImageUrl: string;
  isDuplicate: boolean;
  duplicateReason?: string;
  hasInvalidImage: boolean;
  include: boolean;
}

interface CompletedReviewItem {
  rowIndex: number;
  rawWord: string;
  germanWord: string;
  baseWord: string;
  partOfSpeech: 'اسم' | 'فعل' | 'صفة' | 'ظرف' | 'حرف_جر' | 'ضمير' | 'أداة_ربط' | 'تعبير' | 'أخرى';
  article: 'der' | 'die' | 'das' | 'die (Pl.)' | '';
  singular: string;
  plural: string;
  spellingCorrection: string;
  detectedLanguage: 'de' | 'ar';
  chosenTranslation: string;
  candidateMeanings: string[];
  germanSentence: string;
  arabicSentenceTranslation: string;
  imageUrl: string;
  extractedVerbs: Array<{
    infinitive: string;
    contextualMeaning: string;
    auxiliary: 'haben' | 'sein' | 'haben/sein';
  }>;
  approved: boolean;
  saved?: boolean;
}

export function ExcelImportModal({
  open,
  userId,
  targetType,
  targetId,
  targetName,
  settings,
  onClose,
  onImported,
}: ExcelImportModalProps) {
  const [phase, setPhase] = useState<'upload' | 'map_preview' | 'processing' | 'review_save'>('upload');
  const [workbookInfo, setWorkbookInfo] = useState<ParsedWorkbookInfo | null>(null);
  const [selectedSheet, setSelectedSheet] = useState('');
  const [headers, setHeaders] = useState<string[]>([]);
  const [rawRows, setRawRows] = useState<Record<string, string>[]>([]);
  const [mapping, setMapping] = useState<ColumnMapping>({
    wordCol: '',
    articleCol: '',
    translationCol: '',
    sentenceCol: '',
    sentenceTranslationCol: '',
    imageUrlCol: '',
  });
  const [preparedRows, setPreparedRows] = useState<PreparedPreviewRow[]>([]);
  const [truncatedRowsNotice, setTruncatedRowsNotice] = useState<string | null>(null);
  const [checkingDupes, setCheckingDupes] = useState(false);
  const [parsingFile, setParsingFile] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [resumableJobs, setResumableJobs] = useState<ImportJob[]>([]);
  const [activeJob, setActiveJob] = useState<ImportJob | null>(null);
  const [completedItems, setCompletedItems] = useState<CompletedReviewItem[]>([]);
  const [autoSaveDuringBatch, setAutoSaveDuringBatch] = useState(false);
  const [lastPipelineWasAutoSave, setLastPipelineWasAutoSave] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const inspectedWordsByNormalizedRef = useRef<Map<string, Word[]>>(new Map());

  useEffect(() => {
    if (!open) {
      inspectedWordsByNormalizedRef.current = new Map();
      return;
    }
    void fetchResumableImportJobs(userId, targetType, targetId)
      .then((jobs) => setResumableJobs(jobs))
      .catch(() => setResumableJobs([]));
  }, [open, userId, targetType, targetId]);

  if (!open) return null;

  const resetModal = () => {
    setPhase('upload');
    setWorkbookInfo(null);
    setSelectedSheet('');
    setHeaders([]);
    setRawRows([]);
    setPreparedRows([]);
    setTruncatedRowsNotice(null);
    setActiveJob(null);
    setCompletedItems([]);
    setLastPipelineWasAutoSave(false);
    setBusy(false);
    setError(null);
    setStatusNote(null);
    setIsDragging(false);
    inspectedWordsByNormalizedRef.current = new Map();
  };

  const handleClose = () => {
    if (busy) return;
    resetModal();
    onClose();
  };

  const combineWordWithOptionalArticle = (wordCell: string, articleCell: string): string => {
    const cleanWord = wordCell.replace(/\s+/g, ' ').trim();
    if (!cleanWord) return '';
    const cleanArt = articleCell.replace(/\s+/g, ' ').trim();
    if (!cleanArt || /^(der|die\s*\(\s*pl\.?\s*\)|die|das)\s+/i.test(cleanWord)) {
      return cleanWord;
    }
    const artLower = cleanArt.toLowerCase();
    const normalizedArt =
      artLower === 'der'
        ? 'der'
        : artLower === 'das'
        ? 'das'
        : artLower === 'die'
        ? 'die'
        : artLower === 'die (pl.)' ||
          artLower === 'die(pl.)' ||
          artLower === 'die pl' ||
          artLower === 'die pl.'
        ? 'die (Pl.)'
        : '';
    return normalizedArt ? `${normalizedArt} ${cleanWord}` : cleanWord;
  };

  const handleInspectRowsAndDuplicates = async (
    rowsOverride?: Record<string, string>[],
    mappingOverride?: ColumnMapping
  ) => {
    const currentRows = rowsOverride ?? rawRows;
    const currentMapping = mappingOverride ?? mapping;

    if (!currentMapping.wordCol) {
      setError('يجب تحديد عمود الكلمة على الأقل.');
      return;
    }
    setError(null);
    setTruncatedRowsNotice(null);
    setCheckingDupes(true);
    try {
      const seenArticlesByBare = new Map<string, Set<DuplicateArticleKey>>();
      const prepared: PreparedPreviewRow[] = [];

      const allValidCandidates = currentRows
        .map((r, idx) => {
          const wordCell = r[currentMapping.wordCol] || '';
          const articleCell = currentMapping.articleCol ? r[currentMapping.articleCol] || '' : '';
          const combinedWord = combineWordWithOptionalArticle(wordCell, articleCell).slice(0, 120);
          return {
            rowIndex: idx + 1,
            rawWord: combinedWord,
            providedTranslation: currentMapping.translationCol
              ? (r[currentMapping.translationCol] || '').trim().slice(0, 250)
              : '',
            providedSentence: currentMapping.sentenceCol
              ? (r[currentMapping.sentenceCol] || '').trim().slice(0, 500)
              : '',
            providedSentenceTranslation: currentMapping.sentenceTranslationCol
              ? (r[currentMapping.sentenceTranslationCol] || '').trim().slice(0, 500)
              : '',
            providedImageUrl: currentMapping.imageUrlCol
              ? normalizeImageUrl(r[currentMapping.imageUrlCol] || '').slice(0, 1000)
              : '',
          };
        })
        .filter((r) => r.rawWord.length > 0);

      if (allValidCandidates.length > 150) {
        setTruncatedRowsNotice(
          `يحتوي الملف على ${allValidCandidates.length} كلمة صالحة؛ تم تحميل أول 150 كلمة في هذه الدفعة لضمان استقرار المعالجة.`
        );
      }

      const candidates = allValidCandidates.slice(0, 150);
      // Scoped duplicate check: strictly within this target (folder/topic)
      const duplicateDocsMap = await findDuplicateWordDocsForTargetBatch(
        userId,
        targetType,
        targetId,
        candidates.map((c) => c.rawWord)
      );
      inspectedWordsByNormalizedRef.current = duplicateDocsMap;

      for (const row of candidates) {
        const normKey = normalizeDuplicateInputKey(row.rawWord);
        const candSig = parseGermanDuplicateSignature(row.rawWord);
        const prevArts = seenArticlesByBare.get(candSig.bare);
        const isFileDup = Boolean(
          prevArts &&
            (candSig.article
              ? prevArts.has('') ||
                Array.from(prevArts).some((a) => articlesMatchForDuplicate(a, candSig.article))
              : prevArts.size > 0)
        );
        if (!prevArts) {
          seenArticlesByBare.set(candSig.bare, new Set([candSig.article]));
        } else {
          prevArts.add(candSig.article);
        }

        const targetMatches = duplicateDocsMap.get(normKey) ?? [];
        const isTargetDup = targetMatches.length > 0;
        const isDup = isTargetDup || isFileDup;
        const matchedLabel = isTargetDup
          ? [targetMatches[0].article, targetMatches[0].germanWord].filter(Boolean).join(' ')
          : '';
        const duplicateReason = isTargetDup
          ? `مكررة في القسم (${matchedLabel})`
          : isFileDup
          ? 'مكررة داخل الملف'
          : undefined;

        const invalidImg = Boolean(row.providedImageUrl && !isValidHttpsUrl(row.providedImageUrl));
        prepared.push({
          ...row,
          isDuplicate: isDup,
          duplicateReason,
          hasInvalidImage: invalidImg,
          include: !isDup,
        });
      }

      setPreparedRows(prepared);
      if (prepared.length === 0) {
        setError('لم يتم العثور على كلمات صالحة في العمود المحدد.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر فحص التكرارات.');
    } finally {
      setCheckingDupes(false);
    }
  };

  const loadSheetIntoPreview = (info: ParsedWorkbookInfo, sheetName: string) => {
    const { headers: hdrs, rows } = extractSheetRows(info.workbook, sheetName);
    const autoMap = autoDetectColumnMapping(hdrs, rows);
    setSelectedSheet(sheetName);
    setHeaders(hdrs);
    setRawRows(rows);
    setMapping(autoMap);
    setPreparedRows([]);
    setPhase('map_preview');
    if (autoMap.wordCol) {
      void handleInspectRowsAndDuplicates(rows, autoMap);
    }
  };

  const handleFileChange = async (file: File | null) => {
    if (!file) return;
    setError(null);
    setParsingFile(true);
    try {
      const info = await readExcelFileInBrowser(file);
      if (info.sheetNames.length === 0) {
        setError('الملف لا يحتوي على أوراق عمل.');
        return;
      }
      setWorkbookInfo(info);
      loadSheetIntoPreview(info, info.sheetNames[0]);
    } catch (err) {
      const detail = err instanceof Error && err.message ? ` (${err.message})` : '';
      setError(`تعذر قراءة الملف. تأكد أن الملف بصيغة XLSX أو XLS أو CSV صالحة.${detail}`);
    } finally {
      setParsingFile(false);
    }
  };

  const syncJobCounters = (job: ImportJob): ImportJob => {
    const succeededRows = job.pendingRows.filter((r) => r.status === 'done').length;
    const failedRows = job.pendingRows.filter((r) => r.status === 'failed').length;
    const processedRows = succeededRows + failedRows;
    return {
      ...job,
      succeededRows,
      failedRows,
      processedRows,
    };
  };

  const isFatalBatchError = (err: unknown): boolean => {
    const status =
      err && typeof err === 'object' && 'status' in err
        ? Number((err as { status: unknown }).status)
        : 0;
    const errorCode =
      err && typeof err === 'object' && 'errorCode' in err
        ? String((err as { errorCode: unknown }).errorCode)
        : '';
    if (status === 401 || status === 403) return true;
    return [
      'UNAUTHENTICATED',
      'MISSING_API_KEY',
      'INVALID_KEY_OR_PERMISSION',
      'MISSING_OPENROUTER_API_KEY',
      'INVALID_OPENROUTER_KEY',
      'OPENROUTER_CREDITS_REQUIRED',
      'MISSING_GROQ_API_KEY',
      'INVALID_GROQ_KEY',
    ].includes(errorCode);
  };

  const fetchBatchWithBackoffAndSplit = async (
    chunk: ImportPendingRow[]
  ): Promise<Awaited<ReturnType<typeof batchCompleteWordsApi>>['results']> => {
    const toPayload = (rows: ImportPendingRow[]) => ({
      items: rows.map((c) => ({
        rowIndex: c.rowIndex,
        rawWord: c.rawWord,
        providedTranslation: c.providedTranslation || undefined,
        providedSentence: c.providedSentence || undefined,
        providedSentenceTranslation: c.providedSentenceTranslation || undefined,
        providedImageUrl: c.providedImageUrl || undefined,
      })),
      proficiencyLevel: settings.proficiencyLevel,
      model: settings.aiModel,
    });

    try {
      const response = await batchCompleteWordsApi(toPayload(chunk));
      return Array.isArray(response.results) ? response.results : [];
    } catch (chunkErr) {
      if (isFatalBatchError(chunkErr)) {
        throw chunkErr;
      }

      const status =
        chunkErr && typeof chunkErr === 'object' && 'status' in chunkErr
          ? Number((chunkErr as { status: unknown }).status)
          : 500;
      const errMsg =
        chunkErr instanceof Error ? chunkErr.message : 'تعذر الاتصال بخدمة الذكاء الاصطناعي.';

      // Cool down after rate limit / gateway timeout, then retry individually so a single chunk hiccup never fails a whole batch
      await new Promise((r) => setTimeout(r, status === 429 ? 4500 : 2000));

      if (chunk.length === 1) {
        try {
          const retryResponse = await batchCompleteWordsApi(toPayload(chunk));
          return Array.isArray(retryResponse.results) ? retryResponse.results : [];
        } catch (retryErr) {
          if (isFatalBatchError(retryErr)) throw retryErr;
          return [
            {
              rowIndex: chunk[0].rowIndex,
              error: retryErr instanceof Error ? retryErr.message : errMsg,
            },
          ];
        }
      }

      const splitResults: Awaited<ReturnType<typeof batchCompleteWordsApi>>['results'] = [];
      for (let idx = 0; idx < chunk.length; idx += 1) {
        const singleRow = chunk[idx];
        try {
          const singleResp = await batchCompleteWordsApi(toPayload([singleRow]));
          if (Array.isArray(singleResp.results) && singleResp.results.length > 0) {
            splitResults.push(...singleResp.results);
          } else {
            splitResults.push({ rowIndex: singleRow.rowIndex, error: errMsg });
          }
        } catch (singleErr) {
          if (isFatalBatchError(singleErr)) throw singleErr;
          splitResults.push({
            rowIndex: singleRow.rowIndex,
            error: singleErr instanceof Error ? singleErr.message : errMsg,
          });
        }
        if (idx + 1 < chunk.length) {
          await new Promise((r) => setTimeout(r, 650));
        }
      }
      return splitResults;
    }
  };

  const runBatchPipeline = async (job: ImportJob, autoSave: boolean) => {
    setBusy(true);
    setError(null);
    setLastPipelineWasAutoSave(autoSave);
    setPhase('processing');

    let workingJob: ImportJob = syncJobCounters({
      ...job,
      status: 'قيد_المعالجة',
      pendingRows: job.pendingRows.map((r) => ({ ...r })),
    });
    setActiveJob(workingJob);

    const savedItemsSinceEmit: WordWithDetails[] = [];
    try {
      const reviewMap = new Map<number, CompletedReviewItem>();
      for (const existingItem of completedItems) {
        reviewMap.set(existingItem.rowIndex, existingItem);
      }

      let newlySavedInRun = 0;
      const sharedWordsByNormalized = new Map<string, Word[]>();
      const sharedConjsByInfinitive = new Map<string, VerbConjugation[]>();

      const processRowsInChunks = async (
        rowsToProcess: ImportPendingRow[],
        chunkSize: number,
        interChunkDelayMs: number,
        isRecoveryPass: boolean
      ) => {
        const checkpointEvery = chunkSize > 1 ? 4 : 5;

        for (let i = 0; i < rowsToProcess.length; i += chunkSize) {
          const chunk = rowsToProcess.slice(i, i + chunkSize);
          const chunkNumber = Math.floor(i / chunkSize) + 1;
          const isLastChunkInPass = i + chunkSize >= rowsToProcess.length;
          const processedSoFar = Math.min(i + chunk.length, rowsToProcess.length);
          setStatusNote(
            isRecoveryPass
              ? `إعادة محاولة تلقائية للصفوف المتبقية (${processedSoFar} من ${rowsToProcess.length})...`
              : `جارٍ معالجة الكلمات (${processedSoFar} من ${rowsToProcess.length}) عبر الذكاء الاصطناعي...`
          );

          const responseResults = await fetchBatchWithBackoffAndSplit(chunk);
          const resultByRow = new Map(responseResults.map((r) => [r.rowIndex, r]));

          const preparedByRow = new Map<number, CompletedReviewItem>();
          for (const chunkRow of chunk) {
            const rowTarget = workingJob.pendingRows.find((r) => r.rowIndex === chunkRow.rowIndex);
            if (!rowTarget) continue;

            const resItem = resultByRow.get(chunkRow.rowIndex);
            if (resItem?.result) {
              const { analyzed, chosenTranslation, meaningContent, providedImageUrl } = resItem.result;
              preparedByRow.set(chunkRow.rowIndex, {
                rowIndex: chunkRow.rowIndex,
                rawWord: rowTarget.rawWord,
                germanWord: analyzed.germanWord,
                baseWord: analyzed.baseWord,
                partOfSpeech: analyzed.partOfSpeech,
                article: analyzed.article,
                singular: analyzed.singular,
                plural: analyzed.plural,
                spellingCorrection: analyzed.spellingCorrection,
                detectedLanguage: analyzed.detectedLanguage,
                chosenTranslation: chosenTranslation.trim() || analyzed.germanWord,
                candidateMeanings: analyzed.meanings.map((m) => m.arabicTranslation),
                germanSentence: meaningContent.germanSentence,
                arabicSentenceTranslation: meaningContent.arabicSentenceTranslation,
                imageUrl: sanitizeImageUrl(providedImageUrl),
                extractedVerbs: meaningContent.extractedVerbs,
                approved: true,
                saved: false,
              });
            }
          }

          if (autoSave && preparedByRow.size > 0) {
            const missingNormWords: string[] = [];
            const missingInfinitives: string[] = [];

            for (const prepared of preparedByRow.values()) {
              const normWord = prepared.germanWord.trim().toLowerCase().slice(0, 120);
              if (normWord && !sharedWordsByNormalized.has(normWord)) {
                missingNormWords.push(prepared.germanWord);
              }
              for (const verb of prepared.extractedVerbs) {
                const inf = verb.infinitive.trim().toLowerCase();
                if (inf && !sharedConjsByInfinitive.has(inf)) {
                  missingInfinitives.push(verb.infinitive);
                }
              }
            }

            if (missingNormWords.length > 0 || missingInfinitives.length > 0) {
              try {
                const [batchWordsMap, batchConjsMap] = await Promise.all([
                  missingNormWords.length > 0
                    ? findDuplicateWordDocsBatch(userId, missingNormWords)
                    : Promise.resolve(new Map<string, Word[]>()),
                  missingInfinitives.length > 0
                    ? fetchConjugationsByInfinitivesBatch(userId, missingInfinitives)
                    : Promise.resolve(new Map<string, VerbConjugation[]>()),
                ]);
                for (const [k, v] of batchWordsMap.entries()) {
                  sharedWordsByNormalized.set(k, v);
                }
                for (const [k, v] of batchConjsMap.entries()) {
                  sharedConjsByInfinitive.set(k, v);
                }
              } catch {
                // Fallback safely to per-row lookups inside saveWordWithMeaningsToTarget
              }
            }
          }

          const rowsToBatchSave: Array<{
            rowTarget: ImportPendingRow;
            preparedReview: CompletedReviewItem;
          }> = [];

          for (const chunkRow of chunk) {
            const rowTarget = workingJob.pendingRows.find((r) => r.rowIndex === chunkRow.rowIndex);
            if (!rowTarget) continue;

            const preparedReview = preparedByRow.get(chunkRow.rowIndex);
            if (preparedReview) {
              if (autoSave) {
                rowsToBatchSave.push({ rowTarget, preparedReview });
              } else {
                reviewMap.set(chunkRow.rowIndex, preparedReview);
                setCompletedItems(
                  Array.from(reviewMap.values()).sort((a, b) => a.rowIndex - b.rowIndex)
                );
                rowTarget.status = 'done';
                delete rowTarget.errorMessage;
              }
            } else {
              const resItem = resultByRow.get(chunkRow.rowIndex);
              rowTarget.status = 'failed';
              rowTarget.errorMessage = resItem?.error || 'تعذرت المعالجة من الذكاء الاصطناعي.';
            }
          }

          if (autoSave && rowsToBatchSave.length > 0) {
            const toBatchItem = (p: CompletedReviewItem) => ({
              germanWord: p.germanWord,
              baseWord: p.baseWord,
              partOfSpeech: p.partOfSpeech,
              article: p.article,
              singular: p.singular,
              plural: p.plural,
              spellingCorrection: p.spellingCorrection,
              inputLanguage: p.detectedLanguage,
              meanings: [
                {
                  arabicTranslation: p.chosenTranslation,
                  germanSentence: p.germanSentence,
                  arabicSentenceTranslation: p.arabicSentenceTranslation,
                  imageUrl: p.imageUrl,
                  extractedVerbs: p.extractedVerbs,
                },
              ],
            });

            try {
              const batchResults = await saveWordsBatchToTarget({
                userId,
                targetType,
                targetId,
                items: rowsToBatchSave.map((entry) => toBatchItem(entry.preparedReview)),
                model: settings.aiModel,
                allowConjugationFallback: true,
                skipRemoteVerbConjugation: true,
                preloadedWordsByNormalized: sharedWordsByNormalized,
                preloadedConjugationsByInfinitive: sharedConjsByInfinitive,
              });
              rowsToBatchSave.forEach(({ rowTarget }, idx) => {
                const saveRes = batchResults[idx];
                if (!saveRes) {
                  rowTarget.status = 'failed';
                  rowTarget.errorMessage = 'لم يرجع الخادم نتيجة حفظ لهذا الصف.';
                  return;
                }
                if (!saveRes.alreadyLinkedToTarget || saveRes.addedMeaningsCount > 0) {
                  savedItemsSinceEmit.push(saveRes.savedWordDetails);
                }
                rowTarget.status = 'done';
                delete rowTarget.errorMessage;
                newlySavedInRun += 1;
              });
            } catch (batchErr) {
              if (isQuotaExceededError(batchErr)) {
                const quotaMsg = formatFirestoreErrorForUser(
                  batchErr,
                  'تم تجاوز الحصة المجانية اليومية لقاعدة البيانات.'
                );
                for (const { rowTarget } of rowsToBatchSave) {
                  rowTarget.status = 'failed';
                  rowTarget.errorMessage = quotaMsg;
                }
              } else {
                // Fallback per-row so a single problematic row never blocks valid sibling rows
                for (const { rowTarget, preparedReview } of rowsToBatchSave) {
                  try {
                    const saveRes = await saveWordWithMeaningsToTarget({
                      userId,
                      targetType,
                      targetId,
                      ...toBatchItem(preparedReview),
                      model: settings.aiModel,
                      allowConjugationFallback: true,
                      skipRemoteVerbConjugation: true,
                      preloadedWordsByNormalized: sharedWordsByNormalized,
                      preloadedConjugationsByInfinitive: sharedConjsByInfinitive,
                    });
                    if (!saveRes.alreadyLinkedToTarget || saveRes.addedMeaningsCount > 0) {
                      savedItemsSinceEmit.push(saveRes.savedWordDetails);
                    }
                    rowTarget.status = 'done';
                    delete rowTarget.errorMessage;
                    newlySavedInRun += 1;
                  } catch (saveErr) {
                    rowTarget.status = 'failed';
                    rowTarget.errorMessage = formatFirestoreErrorForUser(
                      saveErr,
                      'تعذر حفظ الكلمة في قاعدة البيانات.'
                    );
                  }
                }
              }
            }
          }

          workingJob = syncJobCounters(workingJob);
          const remainingCount = workingJob.pendingRows.filter((r) => r.status === 'pending').length;
          workingJob.status =
            remainingCount === 0
              ? autoSave
                ? workingJob.failedRows > 0
                  ? 'فشل'
                  : 'مكتمل'
                : 'متوقف'
              : 'قيد_المعالجة';

          const willDeleteImmediately =
            autoSave && remainingCount === 0 && workingJob.failedRows === 0;
          if (!willDeleteImmediately && (chunkNumber % checkpointEvery === 0 || isLastChunkInPass)) {
            await updateImportJobProgress(workingJob);
          }
          setActiveJob({ ...workingJob });

          if (i + chunkSize < rowsToProcess.length) {
            await new Promise((r) => setTimeout(r, interChunkDelayMs));
          }
        }
      };

      const pending = workingJob.pendingRows.filter((r) => r.status === 'pending');
      await processRowsInChunks(pending, 5, 450, false);

      // Automatic single-row recovery pass after brief cooldown if any rows failed transiently
      const transientFailed = workingJob.pendingRows.filter((r) => r.status === 'failed');
      if (transientFailed.length > 0) {
        setStatusNote(
          `تهدئة قصيرة قبل إعادة محاولة ${transientFailed.length} صفوف متبقية تلقائيًا...`
        );
        await new Promise((r) => setTimeout(r, 2500));
        await processRowsInChunks(transientFailed, 1, 850, true);
      }

      if (autoSave) {
        if (workingJob.failedRows === 0) {
          await deleteImportJobRecord(workingJob.id);
          const summary = `اكتمل الاستيراد: تم حفظ ${workingJob.succeededRows} كلمة بنجاح.`;
          const emitted = savedItemsSinceEmit.splice(0);
          resetModal();
          onImported(summary, emitted);
          onClose();
          return;
        }

        if (newlySavedInRun > 0) {
          onImported(
            `تم حفظ ${newlySavedInRun} كلمة، وتعذر حفظ ${workingJob.failedRows} صفوف.`,
            savedItemsSinceEmit.splice(0)
          );
        }
        setStatusNote(null);
        setPhase('review_save');
        setError(
          `تم حفظ ${workingJob.succeededRows} كلمة، وفشلت معالجة ${workingJob.failedRows} صفوف. يمكنك إعادة محاولة الصفوف الفاشلة أدناه.`
        );
      } else {
        setStatusNote(null);
        setPhase('review_save');
        if (workingJob.failedRows > 0) {
          setError(
            `اكتملت معالجة ${reviewMap.size} كلمة، وفشلت معالجة ${workingJob.failedRows} صفوف. يمكنك إعادة محاولة الصفوف الفاشلة قبل الحفظ.`
          );
        }
      }
    } catch (err) {
      if (autoSave && savedItemsSinceEmit.length > 0) {
        onImported(
          `تم حفظ ${savedItemsSinceEmit.length} كلمة قبل انقطاع المعالجة.`,
          savedItemsSinceEmit.splice(0)
        );
      }
      workingJob = syncJobCounters({ ...workingJob, status: 'متوقف' });
      await updateImportJobProgress(workingJob).catch(() => {});
      setActiveJob(workingJob);
      setStatusNote(null);
      setPhase('review_save');
      setError(
        `${err instanceof Error ? err.message : 'انقطعت عملية الاستيراد.'} تم حفظ التقدم المرحلي ويمكنك استكمال المعالجة أو إعادة المحاولة.`
      );
    } finally {
      setBusy(false);
    }
  };

  const handleRetryFailedOrPendingRows = async () => {
    if (!activeJob) return;
    const resetRows: ImportPendingRow[] = activeJob.pendingRows.map((r) => {
      if (r.status !== 'failed') return r;
      const { errorMessage: _ignored, ...rest } = r;
      return { ...rest, status: 'pending' };
    });
    const updatedJob = syncJobCounters({
      ...activeJob,
      status: 'قيد_المعالجة',
      pendingRows: resetRows,
    });
    setActiveJob(updatedJob);
    await updateImportJobProgress(updatedJob).catch(() => {});
    await runBatchPipeline(updatedJob, lastPipelineWasAutoSave);
  };

  const handleStartImportJob = async () => {
    const selected = preparedRows.filter((r) => r.include);
    if (selected.length === 0) {
      setError('حدد صفًا واحدًا على الأقل للاستيراد.');
      return;
    }

    setBusy(true);
    setError(null);
    try {
      const pendingRows: ImportPendingRow[] = selected.map((r) => ({
        rowIndex: r.rowIndex,
        rawWord: r.rawWord.trim().slice(0, 120),
        providedTranslation: r.providedTranslation.trim().slice(0, 250),
        providedSentence: r.providedSentence.trim().slice(0, 500),
        providedSentenceTranslation: r.providedSentenceTranslation.trim().slice(0, 500),
        providedImageUrl: r.hasInvalidImage ? '' : r.providedImageUrl.trim().slice(0, 1000),
        status: 'pending',
      }));

      const job = await createImportJobRecord({
        userId,
        fileName: (workbookInfo?.fileName || 'excel.xlsx').trim().slice(0, 200),
        sheetName: (selectedSheet || 'Sheet1').trim().slice(0, 120),
        targetType,
        targetId,
        status: 'قيد_التجهيز',
        totalRows: pendingRows.length,
        processedRows: 0,
        succeededRows: 0,
        failedRows: 0,
        pendingRows,
      });

      await runBatchPipeline(job, autoSaveDuringBatch);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر بدء عملية الاستيراد.');
      setBusy(false);
    }
  };

  const handleSaveReviewedItems = async () => {
    const pendingToSave = completedItems.filter(
      (i) => i.approved && !i.saved && i.chosenTranslation.trim()
    );
    if (pendingToSave.length === 0) {
      setError('حدد كلمة واحدة غير محفوظة على الأقل لاعتمادها وحفظها.');
      return;
    }

    setBusy(true);
    setError(null);
    let savedNow = 0;
    let failedSaveCount = 0;
    let lastSaveError = '';

    setStatusNote('جارٍ تجهيز بيانات الكلمات والأفعال قبل الحفظ...');
    const preloadedWordsByNormalized = new Map<string, Word[]>();
    let preloadedConjugationsByInfinitive = new Map<string, VerbConjugation[]>();

    try {
      const germanWordsToPreload = pendingToSave
        .map((item) => item.germanWord)
        .filter((gw) => {
          const norm = gw.trim().toLowerCase().slice(0, 120);
          return Boolean(norm) && !preloadedWordsByNormalized.has(norm);
        });
      const infinitivesToPreload = pendingToSave.flatMap((item) =>
        item.extractedVerbs.map((v) => v.infinitive).filter(Boolean)
      );
      const [wordsMap, conjsMap] = await Promise.all([
        germanWordsToPreload.length > 0
          ? findDuplicateWordDocsBatch(userId, germanWordsToPreload)
          : Promise.resolve(new Map<string, Word[]>()),
        infinitivesToPreload.length > 0
          ? fetchConjugationsByInfinitivesBatch(userId, infinitivesToPreload)
          : Promise.resolve(new Map<string, VerbConjugation[]>()),
      ]);
      for (const [k, v] of wordsMap.entries()) {
        preloadedWordsByNormalized.set(k, v);
      }
      preloadedConjugationsByInfinitive = conjsMap;
    } catch {
      // Fallback safely to per-row lookups inside saveWordWithMeaningsToTarget
    }

    const savedItemsInBatch: WordWithDetails[] = [];
    const saveBatchSize = 20;
    const toBatchItem = (item: CompletedReviewItem) => ({
      germanWord: item.germanWord,
      baseWord: item.baseWord,
      partOfSpeech: item.partOfSpeech,
      article: item.article,
      singular: item.singular,
      plural: item.plural,
      spellingCorrection: item.spellingCorrection,
      inputLanguage: item.detectedLanguage,
      meanings: [
        {
          arabicTranslation: item.chosenTranslation,
          germanSentence: item.germanSentence,
          arabicSentenceTranslation: item.arabicSentenceTranslation,
          imageUrl: sanitizeImageUrl(item.imageUrl),
          extractedVerbs: item.extractedVerbs,
        },
      ],
    });

    for (let start = 0; start < pendingToSave.length; start += saveBatchSize) {
      const batchSlice = pendingToSave.slice(start, start + saveBatchSize);
      const endIdx = Math.min(start + batchSlice.length, pendingToSave.length);
      setStatusNote(`جارٍ حفظ الكلمات (${start + 1}–${endIdx} من ${pendingToSave.length})...`);

      try {
        const batchResults = await saveWordsBatchToTarget({
          userId,
          targetType,
          targetId,
          items: batchSlice.map(toBatchItem),
          model: settings.aiModel,
          allowConjugationFallback: true,
          skipRemoteVerbConjugation: true,
          preloadedWordsByNormalized,
          preloadedConjugationsByInfinitive,
          batchSize: saveBatchSize,
        });
        const savedRowIndices = new Set<number>();
        batchSlice.forEach((item, idx) => {
          const saveRes = batchResults[idx];
          if (!saveRes) {
            failedSaveCount += 1;
            lastSaveError = lastSaveError || 'لم يكتمل حفظ أحد الصفوف داخل الدفعة.';
            return;
          }
          if (!saveRes.alreadyLinkedToTarget || saveRes.addedMeaningsCount > 0) {
            savedItemsInBatch.push(saveRes.savedWordDetails);
          }
          savedRowIndices.add(item.rowIndex);
          savedNow += 1;
        });
        setCompletedItems((prev) =>
          prev.map((x) => (savedRowIndices.has(x.rowIndex) ? { ...x, saved: true } : x))
        );
      } catch (batchErr) {
        if (isQuotaExceededError(batchErr)) {
          failedSaveCount += pendingToSave.length - start;
          lastSaveError = formatFirestoreErrorForUser(
            batchErr,
            'تم تجاوز الحصة المجانية اليومية لقاعدة البيانات.'
          );
          break;
        }
        // Fallback per-row so valid rows still commit cleanly
        for (const item of batchSlice) {
          try {
            const saveRes = await saveWordWithMeaningsToTarget({
              userId,
              targetType,
              targetId,
              ...toBatchItem(item),
              model: settings.aiModel,
              allowConjugationFallback: true,
              skipRemoteVerbConjugation: true,
              preloadedWordsByNormalized,
              preloadedConjugationsByInfinitive,
            });
            if (!saveRes.alreadyLinkedToTarget || saveRes.addedMeaningsCount > 0) {
              savedItemsInBatch.push(saveRes.savedWordDetails);
            }
            savedNow += 1;
            setCompletedItems((prev) =>
              prev.map((x) => (x.rowIndex === item.rowIndex ? { ...x, saved: true } : x))
            );
          } catch (err) {
            failedSaveCount += 1;
            lastSaveError = formatFirestoreErrorForUser(err, 'تعذر حفظ بعض الكلمات المستوردة.');
          }
        }
      }
    }

    try {
      const hasUnresolvedInJob = Boolean(
        activeJob && activeJob.pendingRows.some((r) => r.status === 'pending' || r.status === 'failed')
      );

      if (activeJob && !hasUnresolvedInJob && failedSaveCount === 0) {
        await deleteImportJobRecord(activeJob.id);
        resetModal();
        onImported(`تم حفظ ${savedNow} كلمة مستوردة في ${targetName}.`, savedItemsInBatch);
        onClose();
        return;
      }

      setStatusNote(null);
      if (savedNow > 0) {
        onImported(`تم حفظ ${savedNow} كلمة مستوردة في ${targetName}.`, savedItemsInBatch);
      }
      if (failedSaveCount > 0) {
        setError(`تم حفظ ${savedNow} كلمة، وتعذر حفظ ${failedSaveCount} كلمة (${lastSaveError}).`);
      }
    } finally {
      setStatusNote(null);
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      onDragOver={(e) => {
        e.preventDefault();
      }}
      onDrop={(e) => {
        e.preventDefault();
      }}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <FileSpreadsheet className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                استيراد جماعي من Excel
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                الوجهة: {targetType === 'مجلد' ? 'مجلد' : 'موضوع'} {targetName} · قراءة مباشرة في المتصفح وفحص تكرار محلي داخل القسم
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={busy}
            aria-label="إغلاق"
            className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {error ? (
            <div className="p-3.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-sm text-rose-800 dark:text-rose-300 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          ) : null}

          {phase === 'upload' ? (
            <div className="space-y-6">
              {/* Template Download */}
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    قالب Excel عربي جاهز
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    يحتوي على العناوين: الكلمة، الترجمة، الجملة، ترجمة الجملة، رابط الصورة (يكفي عمود الكلمة فقط).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    void downloadArabicExcelTemplateAsync().catch((err) => {
                      setError(
                        err instanceof Error
                          ? err.message
                          : 'تعذر تنزيل قالب Excel على هذا الجهاز.'
                      );
                    });
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-sky-600 text-slate-800 dark:text-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="w-4 h-4" />
                  <span>تنزيل قالب Excel فارغ</span>
                </button>
              </div>

              {/* File Dropzone */}
              <div
                role="button"
                tabIndex={0}
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsDragging(true);
                }}
                onDragEnter={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsDragging(true);
                }}
                onDragLeave={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsDragging(false);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsDragging(false);
                  const droppedFile = e.dataTransfer.files?.[0] ?? null;
                  if (droppedFile) {
                    void handleFileChange(droppedFile);
                  }
                }}
                className={`block border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
                  isDragging
                    ? 'border-sky-500 bg-sky-50/60 dark:bg-sky-950/40 ring-2 ring-sky-400'
                    : 'border-slate-300 dark:border-slate-700 hover:border-sky-600 bg-slate-50/50 dark:bg-slate-950/30'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx,.xls,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv"
                  className="hidden"
                  onClick={(e) => e.stopPropagation()}
                  onChange={(e) => {
                    const picked = e.target.files?.[0] ?? null;
                    e.target.value = '';
                    void handleFileChange(picked);
                  }}
                />
                {parsingFile ? (
                  <Loader2 className="w-8 h-8 mx-auto mb-3 text-sky-600 animate-spin" />
                ) : (
                  <Upload className={`w-8 h-8 mx-auto mb-3 transition-colors ${isDragging ? 'text-sky-600' : 'text-slate-400'}`} />
                )}
                <div className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {parsingFile
                    ? 'جارٍ قراءة ملف الشيت وتجهيز الأعمدة...'
                    : isDragging
                    ? 'أفلت ملف Excel هنا الآن'
                    : 'اختر ملف Excel (XLSX / XLS) أو CSV أو اسحبه وأفلته هنا'}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  تتم قراءة الملف محليًا داخل المتصفح وفحص التكرار في هذا القسم فورًا دون الخروج من المجلد
                </p>
              </div>

              {/* Resumable Jobs if interrupted previously */}
              {resumableJobs.length > 0 ? (
                <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    عمليات استيراد غير مكتملة محفوظة
                  </h4>
                  <div className="space-y-2">
                    {resumableJobs.map((job) => {
                      const remaining = job.pendingRows.filter((r) => r.status === 'pending').length;
                      const failedCount = job.pendingRows.filter((r) => r.status === 'failed').length;
                      return (
                        <div
                          key={job.id}
                          className="p-3.5 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/30 flex flex-wrap items-center justify-between gap-3"
                        >
                          <div className="text-xs space-y-1">
                            <div className="font-semibold text-slate-900 dark:text-slate-100">
                              {job.fileName} — {job.sheetName}
                            </div>
                            <div className="text-slate-600 dark:text-slate-400 font-mono-num">
                              الناجح: {job.succeededRows}/{job.totalRows} · المتبقي: {remaining}
                              {failedCount > 0 ? ` · الفاشل: ${failedCount}` : ''}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                const preparedJob: ImportJob = {
                                  ...job,
                                  pendingRows: job.pendingRows.map((r) => {
                                    if (r.status !== 'failed') return r;
                                    const { errorMessage: _ignored, ...rest } = r;
                                    return { ...rest, status: 'pending' };
                                  }),
                                };
                                void runBatchPipeline(preparedJob, true);
                              }}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-sky-700 hover:bg-sky-800 text-white rounded-lg whitespace-nowrap"
                            >
                              <Play className="w-3.5 h-3.5" />
                              <span>{remaining === 0 && failedCount > 0 ? 'إعادة محاولة الفاشل وحفظ' : 'استكمال وحفظ'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void deleteImportJobRecord(job.id).then(() =>
                                  setResumableJobs((prev) => prev.filter((j) => j.id !== job.id))
                                )
                              }
                              className="px-2.5 py-1.5 text-xs text-rose-700 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-950 rounded-lg"
                            >
                              تجاهل
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}

          {phase === 'map_preview' && workbookInfo ? (
            <div className="space-y-5">
              {/* Sheet selector + Column Mapping */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {workbookInfo.sheetNames.length > 1 ? (
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                      ورقة العمل
                    </label>
                    <select
                      value={selectedSheet}
                      onChange={(e) => loadSheetIntoPreview(workbookInfo, e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                    >
                      {workbookInfo.sheetNames.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : null}

                {(
                  [
                    { key: 'wordCol', label: 'عمود الكلمة (مطلوب)' },
                    { key: 'articleCol', label: 'عمود أداة التعريف (اختياري)' },
                    { key: 'translationCol', label: 'عمود الترجمة (اختياري)' },
                    { key: 'sentenceCol', label: 'عمود الجملة (اختياري)' },
                    { key: 'sentenceTranslationCol', label: 'عمود ترجمة الجملة (اختياري)' },
                    { key: 'imageUrlCol', label: 'عمود رابط الصورة (اختياري)' },
                  ] as const
                ).map((field) => (
                  <div key={field.key}>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                      {field.label}
                    </label>
                    <select
                      value={mapping[field.key]}
                      onChange={(e) => {
                        const nextMapping = { ...mapping, [field.key]: e.target.value };
                        setMapping(nextMapping);
                        if (nextMapping.wordCol) {
                          void handleInspectRowsAndDuplicates(rawRows, nextMapping);
                        } else {
                          setPreparedRows([]);
                        }
                      }}
                      className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                    >
                      <option value="">— غير محدد —</option>
                      {headers.map((h) => (
                        <option key={h} value={h}>
                          {h}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <input
                    id="autoSaveToggle"
                    type="checkbox"
                    checked={autoSaveDuringBatch}
                    onChange={(e) => setAutoSaveDuringBatch(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-sky-700"
                  />
                  <label htmlFor="autoSaveToggle" className="text-xs text-slate-700 dark:text-slate-300">
                    اعتماد المعاني المقترحة وحفظها تلقائيًا لكل دفعة (أو إلغاء التحديد للمراجعة اليدوية قبل الحفظ)
                  </label>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPhase('upload');
                      setError(null);
                    }}
                    disabled={busy || checkingDupes}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-lg disabled:opacity-60 whitespace-nowrap"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>ملف آخر</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleInspectRowsAndDuplicates()}
                    disabled={checkingDupes || !mapping.wordCol}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-slate-800 dark:bg-slate-700 hover:bg-slate-900 text-white rounded-lg disabled:opacity-60 whitespace-nowrap"
                  >
                    {checkingDupes ? <Loader2 className="w-4 h-4 animate-spin" /> : <RotateCcw className="w-4 h-4" />}
                    <span>فحص البيانات والتكرارات ({rawRows.length} صف)</span>
                  </button>
                </div>
              </div>

              {truncatedRowsNotice ? (
                <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300">
                  {truncatedRowsNotice}
                </div>
              ) : null}

              {/* Preview Table */}
              {preparedRows.length > 0 ? (
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="text-slate-600 dark:text-slate-300 font-mono-num">
                      جديدة: <strong className="text-emerald-700 dark:text-emerald-400">{preparedRows.filter((r) => !r.isDuplicate).length}</strong>
                      {' · '}
                      مكررة: <strong className="text-amber-700 dark:text-amber-400">{preparedRows.filter((r) => r.isDuplicate).length}</strong>
                      {' · '}
                      محددة للاستيراد: <strong className="text-sky-700 dark:text-sky-400">{preparedRows.filter((r) => r.include).length}</strong>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setPreparedRows((prev) => prev.map((r) => ({ ...r, include: !r.isDuplicate })))
                        }
                        className="px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
                      >
                        تحديد الجديد فقط
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setPreparedRows((prev) => prev.map((r) => ({ ...r, include: true })))
                        }
                        className="px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
                      >
                        تحديد الكل
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setPreparedRows((prev) => prev.map((r) => ({ ...r, include: false })))
                        }
                        className="px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
                      >
                        إلغاء الكل
                      </button>
                    </div>
                  </div>
                  <div className="border border-slate-200 dark:border-slate-800 rounded-lg overflow-x-auto max-h-64">
                    <table className="w-full text-xs border-collapse">
                      <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 sticky top-0">
                        <tr>
                          <th className="py-2 px-3 text-right">استيراد</th>
                          <th className="py-2 px-3 text-right">الكلمة</th>
                          <th className="py-2 px-3 text-right">الترجمة المدخلة</th>
                          <th className="py-2 px-3 text-right">الحالة</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {preparedRows.map((row) => (
                          <tr key={row.rowIndex} className={row.isDuplicate ? 'bg-amber-50/30 dark:bg-amber-950/10' : ''}>
                            <td className="py-2 px-3">
                              <input
                                type="checkbox"
                                checked={row.include}
                                onChange={(e) =>
                                  setPreparedRows((prev) =>
                                    prev.map((r) =>
                                      r.rowIndex === row.rowIndex
                                        ? { ...r, include: e.target.checked }
                                        : r
                                    )
                                  )
                                }
                              />
                            </td>
                            <td className="py-2 px-3 font-latin font-medium text-slate-900 dark:text-slate-100" dir="ltr">
                              {row.rawWord}
                            </td>
                            <td className="py-2 px-3 text-slate-600 dark:text-slate-300">
                              {row.providedTranslation || '— يستكمل بالذكاء الاصطناعي —'}
                            </td>
                            <td className="py-2 px-3">
                              {row.isDuplicate ? (
                                <span className="text-amber-700 dark:text-amber-400 font-medium" dir="auto">
                                  {row.duplicateReason || 'مكررة'}
                                </span>
                              ) : row.hasInvalidImage ? (
                                <span className="text-rose-600 dark:text-rose-400">رابط صورة غير HTTPS</span>
                              ) : (
                                <span className="text-emerald-700 dark:text-emerald-400">جاهزة</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}

          {phase === 'processing' && activeJob ? (
            <div className="py-8 space-y-6 text-center">
              <Loader2 className="w-10 h-10 mx-auto text-sky-700 dark:text-sky-400 animate-spin" />
              <div className="space-y-1">
                <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {statusNote || 'جارٍ معالجة الكلمات...'}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                  الإجمالي: {activeJob.totalRows} · الناجحة: {activeJob.succeededRows} · المتبقية:{' '}
                  {Math.max(0, activeJob.totalRows - activeJob.processedRows)} · الفاشلة:{' '}
                  {activeJob.failedRows}
                </p>
              </div>
              <div className="max-w-md mx-auto h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-sky-700 transition-all duration-200"
                  style={{
                    width: `${
                      activeJob.totalRows > 0
                        ? Math.round((activeJob.processedRows / activeJob.totalRows) * 100)
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
          ) : null}

          {phase === 'review_save' ? (
            <div className="space-y-4">
              {activeJob && activeJob.pendingRows.some((r) => r.status === 'failed' || r.status === 'pending') ? (
                <div className="p-4 rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-bold text-amber-900 dark:text-amber-200">
                      صفوف تحتاج إلى إعادة محاولة (
                      {activeJob.pendingRows.filter((r) => r.status === 'failed' || r.status === 'pending').length})
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleRetryFailedOrPendingRows()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-amber-700 hover:bg-amber-800 text-white rounded-lg disabled:opacity-60"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>إعادة محاولة الصفوف المتبقية</span>
                    </button>
                  </div>
                  <div className="max-h-36 overflow-y-auto space-y-1.5 text-xs">
                    {activeJob.pendingRows
                      .filter((r) => r.status === 'failed' || r.status === 'pending')
                      .map((r) => (
                        <div
                          key={r.rowIndex}
                          className="flex flex-wrap items-center justify-between gap-2 px-2.5 py-1.5 rounded bg-white/80 dark:bg-slate-900/70 border border-amber-200/70 dark:border-amber-900"
                        >
                          <span className="font-latin font-semibold text-slate-900 dark:text-slate-100" dir="ltr">
                            #{r.rowIndex} · {r.rawWord}
                          </span>
                          <span className="text-rose-700 dark:text-rose-400">
                            {r.errorMessage || (r.status === 'pending' ? 'بانتظار الاستكمال' : 'تعذرت المعالجة')}
                          </span>
                        </div>
                      ))}
                  </div>
                </div>
              ) : null}

              {completedItems.length > 0 ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      مراجعة واعتماد الكلمات المستوردة ({completedItems.filter((i) => !i.saved).length} جاهزة للحفظ)
                    </h4>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      يمكنك تعديل المعنى أو الجملة أو اختيار معنى مقترح قبل الحفظ النهائي
                    </span>
                  </div>

                  <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-1">
                    {completedItems.map((item) => (
                      <div
                        key={item.rowIndex}
                        className={`p-4 rounded-xl border space-y-3 ${
                          item.saved
                            ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/20 opacity-75'
                            : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <label className="inline-flex items-center gap-2 text-sm font-bold font-latin text-slate-900 dark:text-slate-100" dir="ltr">
                            <input
                              type="checkbox"
                              checked={item.approved}
                              disabled={Boolean(item.saved)}
                              onChange={(e) =>
                                setCompletedItems((prev) =>
                                  prev.map((x) =>
                                    x.rowIndex === item.rowIndex ? { ...x, approved: e.target.checked } : x
                                  )
                                )
                              }
                            />
                            <span>
                              {item.article ? `${item.article} ` : ''}
                              {item.germanWord}
                            </span>
                          </label>
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            {item.saved ? 'تم الحفظ' : item.partOfSpeech.replace('_', ' ')}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs text-slate-500 mb-1">المعنى العربي</label>
                            <input
                              type="text"
                              value={item.chosenTranslation}
                              disabled={Boolean(item.saved)}
                              onChange={(e) =>
                                setCompletedItems((prev) =>
                                  prev.map((x) =>
                                    x.rowIndex === item.rowIndex
                                      ? { ...x, chosenTranslation: e.target.value }
                                      : x
                                  )
                                )
                              }
                              className="w-full px-3 py-1.5 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg"
                            />
                            {!item.saved && item.candidateMeanings.length > 1 ? (
                              <div className="flex flex-wrap gap-1.5 mt-1.5">
                                {item.candidateMeanings.map((cand) => (
                                  <button
                                    key={cand}
                                    type="button"
                                    onClick={() =>
                                      setCompletedItems((prev) =>
                                        prev.map((x) =>
                                          x.rowIndex === item.rowIndex
                                            ? { ...x, chosenTranslation: cand }
                                            : x
                                        )
                                      )
                                    }
                                    className="text-[11px] px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 hover:border-sky-600 text-slate-600 dark:text-slate-300"
                                  >
                                    {cand}
                                  </button>
                                ))}
                              </div>
                            ) : null}
                          </div>
                          <div className="space-y-2">
                            <label className="block text-xs text-slate-500">الجملة الألمانية وترجمتها</label>
                            <input
                              type="text"
                              dir="ltr"
                              value={item.germanSentence}
                              disabled={Boolean(item.saved)}
                              onChange={(e) =>
                                setCompletedItems((prev) =>
                                  prev.map((x) =>
                                    x.rowIndex === item.rowIndex
                                      ? { ...x, germanSentence: e.target.value }
                                      : x
                                  )
                                )
                              }
                              className="w-full px-3 py-1.5 text-xs font-latin bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg"
                            />
                            <input
                              type="text"
                              value={item.arabicSentenceTranslation}
                              disabled={Boolean(item.saved)}
                              onChange={(e) =>
                                setCompletedItems((prev) =>
                                  prev.map((x) =>
                                    x.rowIndex === item.rowIndex
                                      ? { ...x, arabicSentenceTranslation: e.target.value }
                                      : x
                                  )
                                )
                              }
                              className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : null}
            </div>
          ) : null}
        </div>

        {/* Footer */}
        <div className="px-6 pt-4 safe-modal-footer border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleClose}
            disabled={busy}
            className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 rounded-lg whitespace-nowrap"
          >
            إغلاق
          </button>

          <div className="flex items-center gap-3">
            {phase === 'map_preview' && preparedRows.length > 0 ? (
              <button
                type="button"
                onClick={() => void handleStartImportJob()}
                disabled={busy || checkingDupes || preparedRows.filter((r) => r.include).length === 0}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-sky-700 hover:bg-sky-800 text-white rounded-lg disabled:opacity-60 whitespace-nowrap"
              >
                <Sparkles className="w-4 h-4" />
                <span>بدء الاستيراد والمعالجة ({preparedRows.filter((r) => r.include).length})</span>
              </button>
            ) : null}

            {phase === 'review_save' && completedItems.some((i) => !i.saved && i.approved) ? (
              <button
                type="button"
                onClick={() => void handleSaveReviewedItems()}
                disabled={busy}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg disabled:opacity-60 whitespace-nowrap"
              >
                {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                <span>{statusNote || 'حفظ الكلمات المعتمدة'}</span>
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
