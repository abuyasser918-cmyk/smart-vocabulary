import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const rawAuthorizedEnv = (process.env.AUTHORIZED_USER_EMAIL || '').trim().toLowerCase();
export const AUTHORIZED_EMAIL = rawAuthorizedEnv.includes('@')
  ? rawAuthorizedEnv
  : 'abuyasser918@gmail.com';

const FALLBACK_PUBLIC_SUPABASE_URL = 'https://pugmhakmwjszpglfscxj.supabase.co';

export class SupabaseAdminConfigError extends Error {
  status: number;
  errorCode: string;

  constructor(status: number, errorCode: string, message: string) {
    super(message);
    this.status = status;
    this.errorCode = errorCode;
  }
}

export function getSupabaseUrl(): string {
  const raw = (
    process.env.SUPABASE_URL ||
    process.env.VITE_SUPABASE_URL ||
    FALLBACK_PUBLIC_SUPABASE_URL
  )
    .trim()
    .replace(/\/+$/, '');
  return raw;
}

export function getSupabaseSecretKey(): string {
  const raw = (
    process.env.SUPABASE_SECRET_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    ''
  ).trim();
  if (!raw || raw === 'MY_SUPABASE_SECRET_KEY') {
    return '';
  }
  return raw;
}

export function isSupabaseAdminConfigured(): boolean {
  return Boolean(getSupabaseUrl() && getSupabaseSecretKey());
}

let cachedClient: SupabaseClient | null = null;
let cachedFingerprint = '';

export function getSupabaseAdminClient(): SupabaseClient {
  const url = getSupabaseUrl();
  const secretKey = getSupabaseSecretKey();

  if (!url || !secretKey) {
    throw new SupabaseAdminConfigError(
      500,
      'SUPABASE_NOT_CONFIGURED',
      'لم يتم ضبط المتغير السري SUPABASE_SECRET_KEY في إعدادات الخادم (Settings > Secrets) بعد.'
    );
  }

  const fingerprint = `${url}|${secretKey}`;
  if (!cachedClient || cachedFingerprint !== fingerprint) {
    cachedClient = createClient(url, secretKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
    cachedFingerprint = fingerprint;
  }

  return cachedClient;
}
