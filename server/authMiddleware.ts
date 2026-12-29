import type { NextFunction, Request, Response } from 'express';
import {
  AUTHORIZED_EMAIL,
  getSupabaseAdminClient,
  SupabaseAdminConfigError,
} from './supabaseAdmin.ts';

export interface AuthenticatedRequest extends Request {
  user?: {
    uid: string;
    email: string;
  };
}

export async function verifySupabaseAccessToken(
  token: string
): Promise<{ uid: string; email: string }> {
  const supabaseAdmin = getSupabaseAdminClient();
  const { data, error } = await supabaseAdmin.auth.getUser(token);

  if (error || !data?.user) {
    throw new Error('INVALID_TOKEN');
  }

  const user = data.user;
  const normalizedEmail = (user.email || '').trim().toLowerCase();

  if (!user.id || !normalizedEmail) {
    throw new Error('INVALID_SUBJECT');
  }
  if (!user.email_confirmed_at) {
    throw new Error('EMAIL_NOT_VERIFIED');
  }
  if (normalizedEmail !== AUTHORIZED_EMAIL) {
    throw new Error('UNAUTHORIZED_ACCOUNT');
  }

  const bannedUntilRaw = (user as { banned_until?: string | null }).banned_until;
  if (bannedUntilRaw && Date.parse(bannedUntilRaw) > Date.now()) {
    throw new Error('UNAUTHORIZED_ACCOUNT');
  }

  return {
    uid: user.id,
    email: normalizedEmail,
  };
}

// Per-user sliding window rate limiter to prevent accidental quota exhaustion
const rateBucket = new Map<string, number[]>();
const RATE_WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 35;

export async function requireAuthorizedUser(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;
  const supabaseHeaderRaw = req.headers['x-supabase-auth'];
  const supabaseHeader = Array.isArray(supabaseHeaderRaw)
    ? supabaseHeaderRaw[0]
    : supabaseHeaderRaw;
  const bodyToken =
    req.body && typeof (req.body as { idToken?: unknown }).idToken === 'string'
      ? (req.body as { idToken: string }).idToken.trim()
      : '';

  let token = '';
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    token = authHeader.slice('Bearer '.length).trim();
  } else if (typeof supabaseHeader === 'string' && supabaseHeader.trim()) {
    token = supabaseHeader.trim();
  } else if (bodyToken) {
    token = bodyToken;
  } else {
    res.status(401).json({
      errorCode: 'UNAUTHENTICATED',
      message: 'يجب تسجيل الدخول بالحساب المصرح له قبل تنفيذ هذا الطلب.',
    });
    return;
  }

  if (!token || token.length > 8192) {
    res.status(401).json({
      errorCode: 'INVALID_TOKEN',
      message: 'رمز التحقق غير صالح.',
    });
    return;
  }

  try {
    const user = await verifySupabaseAccessToken(token);
    const now = Date.now();
    if (rateBucket.size > 100) {
      for (const [key, timestamps] of rateBucket.entries()) {
        const fresh = timestamps.filter((t) => now - t < RATE_WINDOW_MS);
        if (fresh.length === 0) {
          rateBucket.delete(key);
        } else {
          rateBucket.set(key, fresh);
        }
      }
    }
    const history = (rateBucket.get(user.uid) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
    if (history.length >= MAX_REQUESTS_PER_WINDOW) {
      res.status(429).json({
        errorCode: 'RATE_LIMITED',
        message:
          'تم تجاوز الحد المؤقت للطلبات في الدقيقة لتفادي استهلاك الحصة المجانية. يرجى الانتظار قليلاً.',
      });
      return;
    }
    history.push(now);
    rateBucket.set(user.uid, history);
    req.user = user;
    next();
  } catch (err) {
    if (err instanceof SupabaseAdminConfigError) {
      res.status(err.status).json({
        errorCode: err.errorCode,
        message: err.message,
      });
      return;
    }
    const rawCode = err instanceof Error ? err.message : 'AUTH_FAILED';
    const code = /^[A-Z0-9_]+$/.test(rawCode) ? rawCode : 'INVALID_TOKEN';
    const isForbidden = code === 'UNAUTHORIZED_ACCOUNT' || code === 'EMAIL_NOT_VERIFIED';
    res.status(401).json({
      errorCode: code,
      message: isForbidden
        ? 'هذا الحساب غير مصرح له بالوصول إلى البرنامج الشخصي.'
        : 'انتهت صلاحية الجلسة أو تعذر التحقق من الهوية. يرجى إعادة تسجيل الدخول.',
    });
  }
}
