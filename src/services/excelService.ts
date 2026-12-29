import { Capacitor } from '@capacitor/core';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import * as XLSX from 'xlsx';
import type { PronounForms, VerbConjugation, WordWithDetails } from '../types/vocab';
import { isValidImageUrlInput, normalizeImageUrl } from './imageUrlService';

async function saveWorkbookForPlatform(
  workbook: XLSX.WorkBook,
  fileName: string,
  shareTitle: string
): Promise<'shared' | 'downloaded'> {
  let isNative = false;
  try {
    isNative = Capacitor.isNativePlatform();
  } catch {
    isNative = false;
  }

  if (!isNative) {
    XLSX.writeFile(workbook, fileName);
    return 'downloaded';
  }

  const base64Data = XLSX.write(workbook, { bookType: 'xlsx', type: 'base64' }) as string;

  // Save a copy to public app Documents folder (best-effort, no extra permissions needed on Android 11+)
  try {
    await Filesystem.writeFile({
      path: `SmartVocabulary/${fileName}`,
      data: base64Data,
      directory: Directory.Documents,
      recursive: true,
    });
  } catch {
    // Non-fatal: continue with Cache + Share sheet
  }

  // Write to Cache and open Android Share/Save sheet so user can save anywhere or share directly
  const cacheFile = await Filesystem.writeFile({
    path: fileName,
    data: base64Data,
    directory: Directory.Cache,
    recursive: true,
  });

  try {
    await Share.share({
      title: shareTitle,
      dialogTitle: shareTitle,
      files: [cacheFile.uri],
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message.toLowerCase() : '';
    if (!msg.includes('cancel') && !msg.includes('dismiss')) {
      throw err;
    }
  }

  return 'shared';
}

export interface ParsedWorkbookInfo {
  fileName: string;
  sheetNames: string[];
  workbook: XLSX.WorkBook;
}

export interface SheetDataPreview {
  headers: string[];
  rows: Record<string, string>[];
}

export interface ColumnMapping {
  wordCol: string;
  articleCol: string;
  translationCol: string;
  sentenceCol: string;
  sentenceTranslationCol: string;
  imageUrlCol: string;
}

export async function readExcelFileInBrowser(file: File): Promise<ParsedWorkbookInfo> {
  const lowerName = file.name.toLowerCase();
  const workbook = lowerName.endsWith('.csv')
    ? XLSX.read(await file.text(), { type: 'string' })
    : XLSX.read(await file.arrayBuffer(), { type: 'array' });
  return {
    fileName: file.name,
    sheetNames: workbook.SheetNames,
    workbook,
  };
}

function normalizeCellText(value: unknown): string {
  return String(value ?? '')
    .replace(/\r?\n+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isLikelyWebUrl(text: string): boolean {
  const clean = text.trim();
  if (!clean) return false;
  return /^(https?:\/\/|\/\/|www\.)/i.test(clean);
}

function extractHyperlinkFromFormula(formula: unknown): string {
  if (typeof formula !== 'string' || !formula.trim()) return '';
  const match = formula.match(/HYPERLINK\s*\(\s*["']([^"']+)["']/i);
  return match?.[1]?.trim() || '';
}

function extractCellValueWithHyperlinks(cell: XLSX.CellObject | undefined): string {
  if (!cell) return '';

  const hyperlinkTarget = typeof cell.l?.Target === 'string' ? cell.l.Target.trim() : '';
  const formulaTarget = extractHyperlinkFromFormula(cell.f);
  const rawStringVal = typeof cell.v === 'string' ? cell.v.replace(/\r?\n+/g, '').trim() : '';
  const displayText = normalizeCellText(cell.w ?? cell.v ?? '');

  if (hyperlinkTarget && isLikelyWebUrl(hyperlinkTarget)) {
    return hyperlinkTarget;
  }
  if (formulaTarget && isLikelyWebUrl(formulaTarget)) {
    return formulaTarget;
  }
  if (rawStringVal && isLikelyWebUrl(rawStringVal)) {
    return rawStringVal;
  }
  return displayText;
}

export function extractSheetRows(workbook: XLSX.WorkBook, sheetName: string): SheetDataPreview {
  const sheet = workbook.Sheets[sheetName];
  if (!sheet || !sheet['!ref']) {
    return { headers: [], rows: [] };
  }

  const range = XLSX.utils.decode_range(sheet['!ref']);

  // Locate the first non-empty row to treat as column headers
  let headerRowIdx = -1;
  for (let r = range.s.r; r <= range.e.r; r += 1) {
    let rowHasValue = false;
    for (let c = range.s.c; c <= range.e.c; c += 1) {
      const addr = XLSX.utils.encode_cell({ r, c });
      const val = extractCellValueWithHyperlinks(sheet[addr]);
      if (val) {
        rowHasValue = true;
        break;
      }
    }
    if (rowHasValue) {
      headerRowIdx = r;
      break;
    }
  }

  if (headerRowIdx === -1) {
    return { headers: [], rows: [] };
  }

  // Determine which columns have a header OR non-empty data below
  const activeCols: Array<{ colIdx: number; header: string }> = [];
  const usedHeaderNames = new Set<string>();

  for (let c = range.s.c; c <= range.e.c; c += 1) {
    const headerCell = sheet[XLSX.utils.encode_cell({ r: headerRowIdx, c })];
    let headerName = normalizeCellText(headerCell?.w ?? headerCell?.v ?? '');

    let hasDataBelow = false;
    if (!headerName) {
      for (let r = headerRowIdx + 1; r <= range.e.r; r += 1) {
        const val = extractCellValueWithHyperlinks(sheet[XLSX.utils.encode_cell({ r, c })]);
        if (val) {
          hasDataBelow = true;
          break;
        }
      }
      if (!hasDataBelow) continue;
      headerName = `عمود ${c + 1}`;
    }

    let uniqueHeader = headerName;
    let suffix = 2;
    while (usedHeaderNames.has(uniqueHeader)) {
      uniqueHeader = `${headerName} (${suffix})`;
      suffix += 1;
    }
    usedHeaderNames.add(uniqueHeader);
    activeCols.push({ colIdx: c, header: uniqueHeader });
  }

  const headers = activeCols.map((item) => item.header);
  const rows: Record<string, string>[] = [];

  for (let r = headerRowIdx + 1; r <= range.e.r; r += 1) {
    const cleanRow: Record<string, string> = {};
    let rowHasAnyContent = false;
    for (const col of activeCols) {
      const cell = sheet[XLSX.utils.encode_cell({ r, c: col.colIdx })];
      const val = extractCellValueWithHyperlinks(cell);
      cleanRow[col.header] = val;
      if (val.length > 0) {
        rowHasAnyContent = true;
      }
    }
    if (rowHasAnyContent) {
      rows.push(cleanRow);
    }
  }

  return { headers, rows };
}

export function autoDetectColumnMapping(
  headers: string[],
  sampleRows: Record<string, string>[] = []
): ColumnMapping {
  const findCol = (patterns: RegExp[]): string => {
    for (const p of patterns) {
      const match = headers.find((h) => p.test(h.trim().toLowerCase()));
      if (match) return match;
    }
    return '';
  };

  const wordCol =
    findCol([
      /^الكلمة$/,
      /^الكلمه$/,
      /كلمة/,
      /ألماني/,
      /^word$/,
      /^german$/,
      /^term$/,
      /^vocabulary$/,
      /^wort$/,
    ]) ||
    headers[0] ||
    '';

  const articleCol = findCol([
    /^أداة[\s_-]*التعريف$/,
    /^اداة[\s_-]*التعريف$/,
    /^الأداة$/,
    /^الاداة$/,
    /^أداة$/,
    /^article$/,
    /^artikel$/,
  ]);

  const translationCol = findCol([
    /^الترجمة$/,
    /^المعنى$/,
    /ترجمة\s*الكلمة/,
    /^translation$/,
    /^meaning$/,
    /^arabic$/,
    /^bedeutung$/,
  ]);

  const sentenceCol = findCol([
    /^الجملة$/,
    /^مثال$/,
    /جملة/,
    /^sentence$/,
    /^example$/,
    /^beispiel$/,
    /^satz$/,
  ]);

  const sentenceTranslationCol = findCol([
    /ترجمة\s*الجملة/,
    /معنى\s*الجملة/,
    /sentence.*translation/,
    /example.*translation/,
  ]);

  let imageUrlCol = findCol([
    /رابط[\s_-]*الصور[ةه]?/,
    /روابط[\s_-]*الصور/,
    /الصور[ةه]?/,
    /صور[ةه]?/,
    /image[\s_-]*url/,
    /image/,
    /img/,
    /photo/,
    /picture/,
    /pic/,
    /bild/,
    /foto/,
    /thumb/,
    /url/,
    /link/,
    /رابط/,
  ]);

  // Fallback: detect any unmapped column whose sample values contain web URLs
  if (!imageUrlCol && sampleRows.length > 0) {
    const usedCols = new Set([wordCol, articleCol, translationCol, sentenceCol, sentenceTranslationCol]);
    const previewSlice = sampleRows.slice(0, 20);
    for (const h of headers) {
      if (usedCols.has(h)) continue;
      const urlCount = previewSlice.filter((row) => normalizeImageUrl(row[h] || '') !== '').length;
      if (urlCount > 0) {
        imageUrlCol = h;
        break;
      }
    }
  }

  return {
    wordCol,
    articleCol,
    translationCol,
    sentenceCol,
    sentenceTranslationCol,
    imageUrlCol,
  };
}

export function isValidHttpsUrl(url: string): boolean {
  return isValidImageUrlInput(url);
}

export async function downloadArabicExcelTemplateAsync(): Promise<'shared' | 'downloaded'> {
  const headers = [['الكلمة', 'الترجمة', 'الجملة', 'ترجمة الجملة', 'رابط الصورة']];
  const worksheet = XLSX.utils.aoa_to_sheet(headers);
  worksheet['!cols'] = [
    { wch: 24 },
    { wch: 26 },
    { wch: 40 },
    { wch: 40 },
    { wch: 36 },
  ];
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'الكلمات');
  return saveWorkbookForPlatform(
    workbook,
    'قالب_استيراد_المفردات.xlsx',
    'قالب استيراد المفردات'
  );
}

export function downloadArabicExcelTemplate(): void {
  void downloadArabicExcelTemplateAsync().catch(() => {
    // Caller should prefer downloadArabicExcelTemplateAsync to surface errors
  });
}

export interface ExportedWordRow {
  الكلمة: string;
  'أداة التعريف': string;
  النوع: string;
  المفرد: string;
  الجمع: string;
  الترجمة: string;
  الجملة: string;
  'ترجمة الجملة': string;
  'الأفعال المرتبطة': string;
  'حالة التعلم': string;
  المفضلة: string;
  'رابط الصورة': string;
}

export interface ExportedVerbRow {
  'الفعل (Infinitiv)': string;
  المعنى: string;
  النوع: string;
  'الفعل المساعد': string;
  'Partizip II': string;
  'Partizip I': string;
  'الكلمات المرتبطة': string;
  'الجمل المرتبطة': string;
  'Präsens (ich)': string;
  'Präsens (du)': string;
  'Präsens (er/sie/es)': string;
  'Präsens (wir)': string;
  'Präsens (ihr)': string;
  'Präsens (sie/Sie)': string;
  'Präteritum (ich)': string;
  'Präteritum (du)': string;
  'Präteritum (er/sie/es)': string;
  'Präteritum (wir)': string;
  'Präteritum (ihr)': string;
  'Präteritum (sie/Sie)': string;
  'Perfekt (ich)': string;
  'Perfekt (du)': string;
  'Perfekt (er/sie/es)': string;
  'Perfekt (wir)': string;
  'Perfekt (ihr)': string;
  'Perfekt (sie/Sie)': string;
  'Imperativ (du / ihr / Sie)': string;
}

function formatErSieEs(forms?: PronounForms): string {
  if (!forms) return '';
  const er = (forms.er || '').trim();
  const sie = (forms.sie || '').trim();
  const es = (forms.es || '').trim();
  if (er && (!sie || sie === er) && (!es || es === er)) return er;
  return Array.from(new Set([er, sie, es].filter(Boolean))).join(' / ');
}

function formatSiePl(forms?: PronounForms): string {
  if (!forms) return '';
  const siePl = (forms.sie_pl || '').trim();
  const formal = (forms.Sie || '').trim();
  if (siePl && (!formal || formal === siePl)) return siePl;
  return Array.from(new Set([siePl, formal].filter(Boolean))).join(' / ');
}

function formatVerbSummary(conj: VerbConjugation): string {
  const inf = (conj.infinitive || '').trim();
  const meaning = (conj.contextualMeaning || '').trim();
  if (!inf) return '';
  return meaning ? `${inf} (${meaning})` : inf;
}

function resolveMeaningConjugations(
  item: WordWithDetails,
  verbIds: string[]
): VerbConjugation[] {
  const result: VerbConjugation[] = [];
  const seen = new Set<string>();
  for (const cId of verbIds) {
    const conj = item.conjugations?.[cId];
    if (conj && !seen.has(conj.id)) {
      seen.add(conj.id);
      result.push(conj);
    }
  }
  return result;
}

export function buildWordExportRows(items: WordWithDetails[]): ExportedWordRow[] {
  const rows: ExportedWordRow[] = [];
  for (const item of items) {
    const w = item.word;
    const baseFields = {
      الكلمة: w.germanWord,
      'أداة التعريف': w.article || '',
      النوع: w.partOfSpeech.replace('_', ' '),
      المفرد: w.singular || '',
      الجمع: w.plural || '',
    };

    if (item.meanings.length === 0) {
      const allConjs = Object.values(item.conjugations ?? {});
      rows.push({
        ...baseFields,
        الترجمة: '',
        الجملة: '',
        'ترجمة الجملة': '',
        'الأفعال المرتبطة': allConjs.map(formatVerbSummary).filter(Boolean).join(' | '),
        'حالة التعلم': item.overallStatus,
        المفضلة: w.isFavorite ? 'نعم' : 'لا',
        'رابط الصورة': '',
      });
      continue;
    }

    for (const m of item.meanings) {
      const meaningConjs = resolveMeaningConjugations(item, m.verbConjugationIds || []);
      rows.push({
        ...baseFields,
        الترجمة: m.arabicTranslation,
        الجملة: m.germanSentence || '',
        'ترجمة الجملة': m.arabicSentenceTranslation || '',
        'الأفعال المرتبطة': meaningConjs.map(formatVerbSummary).filter(Boolean).join(' | '),
        'حالة التعلم': m.learningStatus,
        المفضلة: w.isFavorite ? 'نعم' : 'لا',
        'رابط الصورة': m.imageUrl || '',
      });
    }
  }
  return rows;
}

export function buildRelatedVerbExportRows(items: WordWithDetails[]): ExportedVerbRow[] {
  const grouped = new Map<
    string,
    {
      verb: VerbConjugation;
      words: Set<string>;
      sentences: Set<string>;
    }
  >();

  const registerVerb = (verb: VerbConjugation, wordLabel: string, sentence: string) => {
    const key = verb.id || verb.infinitive.trim().toLowerCase();
    if (!key) return;
    let entry = grouped.get(key);
    if (!entry) {
      entry = {
        verb,
        words: new Set<string>(),
        sentences: new Set<string>(),
      };
      grouped.set(key, entry);
    }
    if (wordLabel) entry.words.add(wordLabel);
    if (sentence) entry.sentences.add(sentence);
  };

  for (const item of items) {
    const fullWord = `${item.word.article ? `${item.word.article} ` : ''}${item.word.germanWord}`.trim();
    const matchedVerbIds = new Set<string>();

    for (const m of item.meanings) {
      const wordLabel = m.arabicTranslation
        ? `${fullWord} (${m.arabicTranslation})`
        : fullWord;
      const sentence = (m.germanSentence || '').trim();
      for (const cId of m.verbConjugationIds || []) {
        const conj = item.conjugations?.[cId];
        if (!conj) continue;
        matchedVerbIds.add(conj.id);
        registerVerb(conj, wordLabel, sentence);
      }
    }

    for (const conj of Object.values(item.conjugations ?? {})) {
      if (!matchedVerbIds.has(conj.id)) {
        registerVerb(conj, fullWord, '');
      }
    }
  }

  return Array.from(grouped.values()).map(({ verb, words, sentences }) => {
    const praesens = verb.tenses?.['Präsens'];
    const praeteritum = verb.tenses?.['Präteritum'];
    const perfekt = verb.tenses?.['Perfekt'];
    const imperativ = verb.extraForms?.['Imperativ'];
    const impParts = imperativ
      ? [
          imperativ.du ? `du: ${imperativ.du}` : '',
          imperativ.ihr ? `ihr: ${imperativ.ihr}` : '',
          imperativ.Sie ? `Sie: ${imperativ.Sie}` : '',
        ].filter(Boolean)
      : [];

    return {
      'الفعل (Infinitiv)': verb.infinitive || '',
      المعنى: verb.contextualMeaning || '',
      النوع: verb.verbType || '',
      'الفعل المساعد': verb.auxiliary || '',
      'Partizip II': verb.extraForms?.['Partizip II'] || '',
      'Partizip I': verb.extraForms?.['Partizip I'] || '',
      'الكلمات المرتبطة': Array.from(words).join(' | '),
      'الجمل المرتبطة': Array.from(sentences).join(' | '),
      'Präsens (ich)': praesens?.ich || '',
      'Präsens (du)': praesens?.du || '',
      'Präsens (er/sie/es)': formatErSieEs(praesens),
      'Präsens (wir)': praesens?.wir || '',
      'Präsens (ihr)': praesens?.ihr || '',
      'Präsens (sie/Sie)': formatSiePl(praesens),
      'Präteritum (ich)': praeteritum?.ich || '',
      'Präteritum (du)': praeteritum?.du || '',
      'Präteritum (er/sie/es)': formatErSieEs(praeteritum),
      'Präteritum (wir)': praeteritum?.wir || '',
      'Präteritum (ihr)': praeteritum?.ihr || '',
      'Präteritum (sie/Sie)': formatSiePl(praeteritum),
      'Perfekt (ich)': perfekt?.ich || '',
      'Perfekt (du)': perfekt?.du || '',
      'Perfekt (er/sie/es)': formatErSieEs(perfekt),
      'Perfekt (wir)': perfekt?.wir || '',
      'Perfekt (ihr)': perfekt?.ihr || '',
      'Perfekt (sie/Sie)': formatSiePl(perfekt),
      'Imperativ (du / ihr / Sie)': impParts.join(' | '),
    };
  });
}

function buildWordsWithVerbsWorkbook(items: WordWithDetails[]): {
  workbook: XLSX.WorkBook;
  verbCount: number;
} {
  const rows = buildWordExportRows(items);
  const verbRows = buildRelatedVerbExportRows(items);
  const workbook = XLSX.utils.book_new();

  const worksheet = XLSX.utils.json_to_sheet(rows);
  worksheet['!cols'] = [
    { wch: 22 },
    { wch: 14 },
    { wch: 12 },
    { wch: 20 },
    { wch: 20 },
    { wch: 26 },
    { wch: 42 },
    { wch: 42 },
    { wch: 30 },
    { wch: 15 },
    { wch: 10 },
    { wch: 34 },
  ];
  XLSX.utils.book_append_sheet(workbook, worksheet, 'المفردات');

  if (verbRows.length > 0) {
    const verbsSheet = XLSX.utils.json_to_sheet(verbRows);
    verbsSheet['!cols'] = [
      { wch: 18 },
      { wch: 24 },
      { wch: 18 },
      { wch: 14 },
      { wch: 18 },
      { wch: 18 },
      { wch: 34 },
      { wch: 44 },
      { wch: 16 },
      { wch: 16 },
      { wch: 18 },
      { wch: 16 },
      { wch: 16 },
      { wch: 18 },
      { wch: 16 },
      { wch: 16 },
      { wch: 18 },
      { wch: 16 },
      { wch: 16 },
      { wch: 18 },
      { wch: 22 },
      { wch: 22 },
      { wch: 24 },
      { wch: 22 },
      { wch: 22 },
      { wch: 24 },
      { wch: 30 },
    ];
    XLSX.utils.book_append_sheet(workbook, verbsSheet, 'الأفعال المرتبطة');
  }

  return { workbook, verbCount: verbRows.length };
}

export function exportWordsWithVerbsToExcel(
  items: WordWithDetails[],
  targetName: string
): { wordCount: number; verbCount: number } {
  const { workbook, verbCount } = buildWordsWithVerbsWorkbook(items);
  const safeName =
    targetName
      .trim()
      .replace(/[\\/:*?"<>|]+/g, '_')
      .replace(/\s+/g, '_')
      .slice(0, 60) || 'الكلمات';
  const fileName = `${safeName}_مفردات.xlsx`;
  let isNative = false;
  try {
    isNative = Capacitor.isNativePlatform();
  } catch {
    isNative = false;
  }

  if (isNative) {
    void saveWorkbookForPlatform(workbook, fileName, `تصدير ${targetName}`);
  } else {
    XLSX.writeFile(workbook, fileName);
  }
  return { wordCount: items.length, verbCount };
}

export async function exportWordsWithVerbsToExcelAsync(
  items: WordWithDetails[],
  targetName: string
): Promise<{ wordCount: number; verbCount: number; mode: 'shared' | 'downloaded' }> {
  const { workbook, verbCount } = buildWordsWithVerbsWorkbook(items);
  const safeName =
    targetName
      .trim()
      .replace(/[\\/:*?"<>|]+/g, '_')
      .replace(/\s+/g, '_')
      .slice(0, 60) || 'الكلمات';
  const mode = await saveWorkbookForPlatform(
    workbook,
    `${safeName}_مفردات.xlsx`,
    `تصدير ${targetName}`
  );
  return { wordCount: items.length, verbCount, mode };
}

export function exportWordsToExcel(items: WordWithDetails[], targetName: string): number {
  return exportWordsWithVerbsToExcel(items, targetName).wordCount;
}

export async function exportWordsToExcelAsync(
  items: WordWithDetails[],
  targetName: string
): Promise<{ wordCount: number; mode: 'shared' | 'downloaded' }> {
  const res = await exportWordsWithVerbsToExcelAsync(items, targetName);
  return { wordCount: res.wordCount, mode: res.mode };
}
