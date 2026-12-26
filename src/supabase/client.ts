import { createClient } from '@supabase/supabase-js';

export const AUTHORIZED_EMAIL = 'abuyasser918@gmail.com';

const FALLBACK_PUBLIC_SUPABASE_URL = 'https://pugmhakmwjszpglfscxj.supabase.co';
const FALLBACK_PUBLIC_SUPABASE_KEY = 'sb_publishable_KPqXa-zVyOqqf9ZjAPM-NQ_MwdJvRMr';

export const supabaseUrl = (
  import.meta.env.VITE_SUPABASE_URL || FALLBACK_PUBLIC_SUPABASE_URL
)
  .trim()
  .replace(/\/+$/, '');

export const supabasePublishableKey = (
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || FALLBACK_PUBLIC_SUPABASE_KEY
).trim();

export const supabase = createClient(supabaseUrl, supabasePublishableKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
});

export function isQuotaExceededError(error: unknown): boolean {
  const msg = error instanceof Error ? error.message : String(error ?? '');
  const lower = msg.toLowerCase();
  return (
    lower.includes('quota exceeded') ||
    lower.includes('quota limit exceeded') ||
    lower.includes('resource-exhausted')
  );
}

export function throwIfDbError(
  error: { message: string; code?: string; details?: string } | null | undefined,
  context?: string
): asserts error is null | undefined {
  if (!error) return;
  const code = String(error.code || '').trim();
  const msg = String(error.message || '').trim();
  const lower = msg.toLowerCase();

  if (code === '42501' || lower.includes('unauthorized_account') || lower.includes('row-level security')) {
    throw new Error('تم رفض الوصول لقاعدة البيانات. تأكد من تسجيل الدخول بالحساب الشخصي المصرح له.');
  }
  if (code === '23505' || lower.includes('duplicate key')) {
    throw new Error('هذا العنصر مسجل بالفعل في قاعدة البيانات.');
  }
  if (code === 'P0002' || lower.includes('not_found')) {
    throw new Error('السجل المطلوب غير موجود أو تم حذفه.');
  }
  if (lower.includes('failed to fetch') || lower.includes('networkerror')) {
    throw new Error('تعذر الاتصال بقاعدة البيانات. يرجى التحقق من اتصال الإنترنت.');
  }

  throw new Error(context ? `${context}: ${msg}` : msg || 'تعذر تنفيذ العملية في قاعدة البيانات.');
}

export function formatDbErrorForUser(
  error: unknown,
  fallback = 'حدث خطأ أثناء التعامل مع قاعدة البيانات. يرجى المحاولة مرة أخرى.'
): string {
  const msg = error instanceof Error ? error.message : String(error ?? '');
  const lower = msg.toLowerCase();

  if (
    lower.includes('unauthorized_account') ||
    lower.includes('row-level security') ||
    lower.includes('permission denied') ||
    lower.includes('jwt expired') ||
    lower.includes('invalid jwt')
  ) {
    return 'تم رفض الوصول لقاعدة البيانات أو انتهت الجلسة. يرجى تسجيل الدخول بالحساب الشخصي المصرح له.';
  }
  if (
    lower.includes('failed to fetch') ||
    lower.includes('network') ||
    lower.includes('offline')
  ) {
    return 'تعذر الاتصال بقاعدة البيانات. يرجى التحقق من اتصال الإنترنت.';
  }
  if (error instanceof Error && msg.trim()) {
    return msg;
  }
  return fallback;
}

// Compatibility alias for callers not yet renamed
export const formatFirestoreErrorForUser = formatDbErrorForUser;
