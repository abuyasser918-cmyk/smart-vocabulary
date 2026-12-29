import { COLLECTIONS, FIELDS } from '../db/schemaMap';
import { AUTHORIZED_EMAIL } from '../supabase/client';
import {
  getMigrationStatusApi,
  runFirestoreMigrationApi,
  type MigrationStatusApiResponse,
  type MigrationVerificationReport,
} from './apiClient';

export interface SerializedFirestoreDoc {
  id: string;
  data: Record<string, unknown>;
}

export interface FirestoreMigrationDump {
  version: number;
  exportedAt: string;
  oldFirebaseUid: string;
  oldFirebaseEmail: string;
  collections: {
    settings: SerializedFirestoreDoc[];
    folders: SerializedFirestoreDoc[];
    topics: SerializedFirestoreDoc[];
    words: SerializedFirestoreDoc[];
    meanings: SerializedFirestoreDoc[];
    wordLinks: SerializedFirestoreDoc[];
    verbConjugations: SerializedFirestoreDoc[];
    learningStates: SerializedFirestoreDoc[];
    reviewLogs: SerializedFirestoreDoc[];
    importJobs: SerializedFirestoreDoc[];
    grammarProgress: SerializedFirestoreDoc[];
  };
}

function serializeFirestoreValue(val: unknown): unknown {
  if (val === null || val === undefined) return val;
  if (val instanceof Date) {
    return {
      __tsIso: Number.isNaN(val.getTime()) ? new Date().toISOString() : val.toISOString(),
    };
  }
  if (typeof val === 'object') {
    const obj = val as Record<string, unknown> & {
      toDate?: () => Date;
      toMillis?: () => number;
      seconds?: number;
      nanoseconds?: number;
    };
    if (typeof obj.toDate === 'function') {
      const d = obj.toDate();
      return {
        __tsIso: d.toISOString(),
        seconds: typeof obj.seconds === 'number' ? obj.seconds : Math.floor(d.getTime() / 1000),
        nanoseconds: typeof obj.nanoseconds === 'number' ? obj.nanoseconds : (d.getTime() % 1000) * 1_000_000,
      };
    }
    if (typeof obj.seconds === 'number' && typeof obj.nanoseconds === 'number') {
      const ms = obj.seconds * 1000 + Math.floor(obj.nanoseconds / 1_000_000);
      return {
        __tsIso: new Date(ms).toISOString(),
        seconds: obj.seconds,
        nanoseconds: obj.nanoseconds,
      };
    }
    if (Array.isArray(val)) {
      return val.map((item) => serializeFirestoreValue(item));
    }
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      out[k] = serializeFirestoreValue(v);
    }
    return out;
  }
  return val;
}

export async function exportFirestoreDataReadOnly(
  onProgress?: (label: string) => void
): Promise<FirestoreMigrationDump> {
  onProgress?.('جارٍ فتح تسجيل الدخول بحساب Google لقراءة بيانات Firebase الأصلية...');
  const [{ auth, db, googleProvider }, { signInWithPopup }, { collection, getDocs, query, where }] =
    await Promise.all([
      import('../firebase/client'),
      import('firebase/auth'),
      import('firebase/firestore'),
    ]);

  const cred = await signInWithPopup(auth, googleProvider);
  const fbUser = cred.user;
  const email = String(fbUser.email ?? '').trim().toLowerCase();
  if (!fbUser || !fbUser.emailVerified || email !== AUTHORIZED_EMAIL) {
    throw new Error(
      `الحساب المحدد (${fbUser?.email || 'غير معروف'}) غير مطابق للحساب الشخصي المصرح له (${AUTHORIZED_EMAIL}).`
    );
  }

  const oldUid = fbUser.uid;
  const readCollection = async (colName: string, label: string): Promise<SerializedFirestoreDoc[]> => {
    onProgress?.(`جارٍ قراءة ${label} من Firestore...`);
    const snap = await getDocs(
      query(collection(db, colName), where(FIELDS.USER_ID, '==', oldUid))
    );
    return snap.docs.map((d) => ({
      id: d.id,
      data: serializeFirestoreValue(d.data()) as Record<string, unknown>,
    }));
  };

  const [
    settings,
    folders,
    topics,
    words,
    meanings,
    wordLinks,
    verbConjugations,
    learningStates,
    reviewLogs,
    importJobs,
    grammarProgress,
  ] = await Promise.all([
    readCollection(COLLECTIONS.SETTINGS, 'الإعدادات والحصة اليومية'),
    readCollection(COLLECTIONS.FOLDERS, 'المجلدات'),
    readCollection(COLLECTIONS.TOPICS, 'الموضوعات'),
    readCollection(COLLECTIONS.WORDS, 'الكلمات'),
    readCollection(COLLECTIONS.MEANINGS, 'المعاني'),
    readCollection(COLLECTIONS.WORD_LINKS, 'ارتباطات الكلمات'),
    readCollection(COLLECTIONS.VERB_CONJUGATIONS, 'تصريفات الأفعال'),
    readCollection(COLLECTIONS.LEARNING_STATES, 'حالات التعلم وبيانات FSRS'),
    readCollection(COLLECTIONS.REVIEW_LOGS, 'سجل المراجعات'),
    readCollection(COLLECTIONS.IMPORT_JOBS, 'مهام الاستيراد'),
    readCollection(COLLECTIONS.GRAMMAR_PROGRESS, 'تقدم القواعد'),
  ]);

  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    oldFirebaseUid: oldUid,
    oldFirebaseEmail: email,
    collections: {
      settings,
      folders,
      topics,
      words,
      meanings,
      wordLinks,
      verbConjugations,
      learningStates,
      reviewLogs,
      importJobs,
      grammarProgress,
    },
  };
}

export function copyLocalTadhakkurPrefsIfPresent(oldUid: string, newUid: string): void {
  if (!oldUid || !newUid || oldUid === newUid || typeof window === 'undefined') return;
  try {
    const oldPrefs = window.localStorage.getItem(`tadhakkur_prefs_${oldUid}`);
    const newPrefsKey = `tadhakkur_prefs_${newUid}`;
    if (oldPrefs && !window.localStorage.getItem(newPrefsKey)) {
      window.localStorage.setItem(newPrefsKey, oldPrefs);
    }
    const oldTick = window.localStorage.getItem(`tadhakkur_next_tick_${oldUid}`);
    const newTickKey = `tadhakkur_next_tick_${newUid}`;
    if (oldTick && !window.localStorage.getItem(newTickKey)) {
      window.localStorage.setItem(newTickKey, oldTick);
    }
  } catch {
    // Ignore localStorage quota/private mode errors
  }
}

export function downloadMigrationDumpJson(dump: FirestoreMigrationDump): void {
  const blob = new Blob([JSON.stringify(dump, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const datePart = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `smart-vocab-firebase-backup-${datePart}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export async function parseMigrationDumpFile(file: File): Promise<FirestoreMigrationDump> {
  const text = await file.text();
  const parsed = JSON.parse(text) as Partial<FirestoreMigrationDump>;
  if (!parsed || typeof parsed !== 'object' || !parsed.collections) {
    throw new Error('ملف النسخة الاحتياطية غير صالح أو لا يحتوي على حقول Firebase المطلوبة.');
  }
  return {
    version: Number(parsed.version ?? 1),
    exportedAt: String(parsed.exportedAt ?? new Date().toISOString()),
    oldFirebaseUid: String(parsed.oldFirebaseUid ?? ''),
    oldFirebaseEmail: String(parsed.oldFirebaseEmail ?? AUTHORIZED_EMAIL),
    collections: {
      settings: Array.isArray(parsed.collections.settings) ? parsed.collections.settings : [],
      folders: Array.isArray(parsed.collections.folders) ? parsed.collections.folders : [],
      topics: Array.isArray(parsed.collections.topics) ? parsed.collections.topics : [],
      words: Array.isArray(parsed.collections.words) ? parsed.collections.words : [],
      meanings: Array.isArray(parsed.collections.meanings) ? parsed.collections.meanings : [],
      wordLinks: Array.isArray(parsed.collections.wordLinks) ? parsed.collections.wordLinks : [],
      verbConjugations: Array.isArray(parsed.collections.verbConjugations)
        ? parsed.collections.verbConjugations
        : [],
      learningStates: Array.isArray(parsed.collections.learningStates)
        ? parsed.collections.learningStates
        : [],
      reviewLogs: Array.isArray(parsed.collections.reviewLogs) ? parsed.collections.reviewLogs : [],
      importJobs: Array.isArray(parsed.collections.importJobs) ? parsed.collections.importJobs : [],
      grammarProgress: Array.isArray(parsed.collections.grammarProgress)
        ? parsed.collections.grammarProgress
        : [],
    },
  };
}

export async function fetchSupabaseMigrationStatus(): Promise<MigrationStatusApiResponse> {
  return getMigrationStatusApi();
}

export async function executeMigrationToSupabase(
  dump: FirestoreMigrationDump,
  supabaseUid: string
): Promise<MigrationVerificationReport> {
  const report = await runFirestoreMigrationApi(dump);
  copyLocalTadhakkurPrefsIfPresent(dump.oldFirebaseUid, supabaseUid);
  return report;
}
