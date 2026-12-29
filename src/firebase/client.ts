import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);

// CRITICAL: Pass firestoreDatabaseId explicitly for named Enterprise Firestore database
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

function isWrappedFirestoreError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const trimmed = error.message.trim();
  if (!trimmed.startsWith('{')) return false;
  try {
    const parsed = JSON.parse(trimmed) as Record<string, unknown>;
    return (
      typeof parsed === 'object' &&
      parsed !== null &&
      'operationType' in parsed &&
      'authInfo' in parsed &&
      'path' in parsed
    );
  } catch {
    return false;
  }
}

export function isQuotaExceededError(error: unknown): boolean {
  const msg = error instanceof Error ? error.message : String(error ?? '');
  return (
    msg.includes('Quota exceeded') ||
    msg.includes('Quota limit exceeded') ||
    msg.includes('resource-exhausted')
  );
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  if (isWrappedFirestoreError(error)) {
    throw error;
  }
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function formatFirestoreErrorForUser(
  error: unknown,
  fallback = 'حدث خطأ أثناء التعامل مع قاعدة البيانات. يرجى المحاولة مرة أخرى.'
): string {
  const msg = error instanceof Error ? error.message : String(error ?? '');
  if (isQuotaExceededError(error)) {
    return 'تم تجاوز الحصة المجانية اليومية لقراءة بيانات Firestore (50,000 عملية يوميًا). ستتجدد الحصة تلقائيًا غدًا عند منتصف الليل بتوقيت المحيط الهادئ (Pacific Time).';
  }
  if (msg.includes('permission-denied') || msg.includes('Missing or insufficient permissions')) {
    return 'تم رفض الوصول لقاعدة البيانات. تأكد من تسجيل الدخول بالحساب الشخصي المصرح له.';
  }
  if (msg.includes('offline')) {
    return 'تعذر الاتصال بقاعدة البيانات. يرجى التحقق من اتصال الإنترنت.';
  }
  if (isWrappedFirestoreError(error)) {
    return fallback;
  }
  if (error instanceof Error && msg.trim()) {
    return msg;
  }
  return fallback;
}

export async function checkLegacyFirestoreConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
