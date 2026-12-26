import { Capacitor } from '@capacitor/core';

const INVISIBLE_UNICODE_RE = /[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g;

const TRACKING_QUERY_PARAMS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'fbclid',
  'gclid',
  'igsh',
  'igshid',
  'ved',
  'usg',
  'opi',
  'sa',
  'ei',
  'sca_esv',
];

function stripOuterWrapper(raw: string): string {
  let val = raw.replace(INVISIBLE_UNICODE_RE, '').trim();
  while (
    (val.startsWith('"') && val.endsWith('"') && val.length >= 2) ||
    (val.startsWith("'") && val.endsWith("'") && val.length >= 2) ||
    (val.startsWith('<') && val.endsWith('>') && val.length >= 2)
  ) {
    val = val.slice(1, -1).trim();
  }
  return val;
}

function unwrapKnownImageHost(parsed: URL, depth: number): URL {
  if (depth > 2) return parsed;
  const host = parsed.hostname.toLowerCase();

  // Google Images / Google Redirect links
  if (host === 'www.google.com' || host === 'google.com' || host.startsWith('www.google.')) {
    if (parsed.pathname === '/imgres') {
      const imgUrl = parsed.searchParams.get('imgurl');
      if (imgUrl) {
        const inner = parseCandidateUrl(imgUrl, depth + 1);
        if (inner) return inner;
      }
    }
    if (parsed.pathname === '/url') {
      const target = parsed.searchParams.get('q') || parsed.searchParams.get('url');
      if (target) {
        const inner = parseCandidateUrl(target, depth + 1);
        if (inner) return inner;
      }
    }
  }

  // Bing Images search redirect
  if ((host === 'www.bing.com' || host === 'bing.com') && parsed.pathname.startsWith('/images/')) {
    const mediaUrl = parsed.searchParams.get('mediaurl');
    if (mediaUrl) {
      const inner = parseCandidateUrl(mediaUrl, depth + 1);
      if (inner) return inner;
    }
  }

  // Google Drive share links -> thumbnail endpoint (supports direct embedding without Drive auth cookies)
  if (host === 'drive.google.com' || host === 'drive.usercontent.google.com') {
    const fileMatch = parsed.pathname.match(/^\/file\/d\/([a-zA-Z0-9_-]+)/);
    const idParam = parsed.searchParams.get('id');
    const driveId = fileMatch?.[1] || idParam;
    if (driveId) {
      return new URL(`https://drive.google.com/thumbnail?id=${encodeURIComponent(driveId)}&sz=w1000`);
    }
  }

  // Dropbox share links -> raw image bytes
  if (host === 'www.dropbox.com' || host === 'dropbox.com') {
    const next = new URL(parsed.toString());
    next.searchParams.delete('dl');
    next.searchParams.set('raw', '1');
    return next;
  }

  // GitHub blob page -> raw.githubusercontent.com
  if (host === 'github.com') {
    const ghMatch = parsed.pathname.match(/^\/([^/]+)\/([^/]+)\/blob\/(.+)$/);
    if (ghMatch) {
      return new URL(`https://raw.githubusercontent.com/${ghMatch[1]}/${ghMatch[2]}/${ghMatch[3]}`);
    }
  }

  // Wikimedia / Wikipedia File: pages -> Special:FilePath direct image redirect
  if (
    (host === 'commons.wikimedia.org' || host.endsWith('.wikipedia.org')) &&
    parsed.pathname.startsWith('/wiki/File:')
  ) {
    const fileName = parsed.pathname.slice('/wiki/File:'.length);
    if (fileName) {
      return new URL(`https://commons.wikimedia.org/wiki/Special:FilePath/${fileName}?width=800`);
    }
  }

  return parsed;
}

function parseCandidateUrl(raw: string, depth: number): URL | null {
  let candidate = stripOuterWrapper(raw);
  if (!candidate) return null;

  // Reject explicit unsafe / non-web schemes early
  if (/^(javascript|data|vbscript|file|ftp|blob):/i.test(candidate)) {
    return null;
  }

  if (candidate.startsWith('//')) {
    candidate = `https:${candidate}`;
  } else if (!/^https?:\/\//i.test(candidate)) {
    // Allow bare domains such as www.example.com/pic.jpg or cdn.site.com/a.png
    if (/^[a-z0-9-]+(?:\.[a-z0-9-]+)+(?:[/:?#].*)?$/i.test(candidate)) {
      candidate = `https://${candidate}`;
    } else {
      return null;
    }
  }

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    parsed.protocol = 'https:';
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      return null;
    }
    return unwrapKnownImageHost(parsed, depth);
  } catch {
    return null;
  }
}

export interface ImageUrlInspection {
  valid: boolean;
  normalized: string;
  errorReason?: 'invalid_format' | 'too_long';
}

export function inspectImageUrl(rawUrl: string): ImageUrlInspection {
  const cleaned = stripOuterWrapper(String(rawUrl ?? ''));
  if (!cleaned) {
    return { valid: true, normalized: '' };
  }

  const parsed = parseCandidateUrl(cleaned, 0);
  if (!parsed) {
    return { valid: false, normalized: '', errorReason: 'invalid_format' };
  }

  let result = parsed.toString();
  if (result.length > 1000) {
    const trimmedUrl = new URL(result);
    for (const key of TRACKING_QUERY_PARAMS) {
      trimmedUrl.searchParams.delete(key);
    }
    result = trimmedUrl.toString();
  }

  if (result.length > 1000) {
    return { valid: false, normalized: '', errorReason: 'too_long' };
  }

  return { valid: true, normalized: result };
}

export function normalizeImageUrl(rawUrl: string): string {
  return inspectImageUrl(rawUrl).normalized;
}

export function isValidImageUrlInput(rawUrl: string): boolean {
  return inspectImageUrl(rawUrl).valid;
}

export function buildImageProxyUrl(normalizedUrl: string): string {
  const path = `/api/image-proxy?url=${encodeURIComponent(normalizedUrl)}`;
  try {
    const apiBase = String(import.meta.env.VITE_API_BASE_URL || 'https://smart-vocabulary5.ai.studio')
      .trim()
      .replace(/\/+$/, '');
    if (
      apiBase &&
      /^https?:\/\//i.test(apiBase) &&
      Capacitor.isNativePlatform() &&
      typeof window !== 'undefined' &&
      window.location.hostname === 'localhost'
    ) {
      return `${apiBase}${path}`;
    }
  } catch {
    // Fall back to relative URL on web
  }
  return path;
}
