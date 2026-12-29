import type express from 'express';
import dns from 'node:dns/promises';
import net from 'node:net';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_HTML_BYTES = 256 * 1024; // 256 KB
const REQUEST_TIMEOUT_MS = 10_000;
const MAX_REDIRECTS = 5;

const BROWSER_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

function isPrivateOrReservedIpv4(ip: string): boolean {
  const parts = ip.split('.').map((p) => Number(p));
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b] = parts;
  if (a === 0) return true; // 0.0.0.0/8
  if (a === 10) return true; // 10.0.0.0/8
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
  if (a === 127) return true; // 127.0.0.0/8 loopback
  if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local & cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
  if (a === 192 && b === 0 && parts[2] === 0) return true; // 192.0.0.0/24
  if (a === 192 && b === 0 && parts[2] === 2) return true; // TEST-NET-1
  if (a === 192 && b === 168) return true; // 192.168.0.0/16
  if (a === 198 && (b === 18 || b === 19)) return true; // benchmarking
  if (a >= 224) return true; // multicast / reserved
  return false;
}

function isPrivateOrReservedIp(ip: string): boolean {
  const clean = ip.toLowerCase().trim();
  if (net.isIPv4(clean)) {
    return isPrivateOrReservedIpv4(clean);
  }
  if (net.isIPv6(clean)) {
    if (clean === '::' || clean === '::1') return true;
    if (clean.startsWith('::ffff:')) {
      const mapped = clean.slice('::ffff:'.length);
      if (net.isIPv4(mapped)) {
        return isPrivateOrReservedIpv4(mapped);
      }
    }
    if (clean.startsWith('fc') || clean.startsWith('fd')) return true; // ULA fc00::/7
    if (clean.startsWith('fe8') || clean.startsWith('fe9') || clean.startsWith('fea') || clean.startsWith('feb')) {
      return true; // Link-local fe80::/10
    }
    return false;
  }
  return true;
}

async function assertSafePublicUrl(rawUrl: string): Promise<URL> {
  const parsed = new URL(rawUrl);
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error('UNSUPPORTED_PROTOCOL');
  }

  const host = parsed.hostname.toLowerCase();
  if (
    !host ||
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host === 'metadata.google.internal'
  ) {
    throw new Error('BLOCKED_HOST');
  }

  if (net.isIP(host)) {
    if (isPrivateOrReservedIp(host)) {
      throw new Error('BLOCKED_IP');
    }
    return parsed;
  }

  if (!host.includes('.')) {
    throw new Error('BLOCKED_HOST');
  }

  const records = await dns.lookup(host, { all: true, verbatim: true });
  if (!records || records.length === 0) {
    throw new Error('DNS_FAILED');
  }
  for (const rec of records) {
    if (isPrivateOrReservedIp(rec.address)) {
      throw new Error('BLOCKED_IP');
    }
  }
  return parsed;
}

function unwrapServerImageUrl(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl.trim());
    const host = parsed.hostname.toLowerCase();

    if ((host === 'www.google.com' || host === 'google.com' || host.startsWith('www.google.')) && parsed.pathname === '/imgres') {
      const inner = parsed.searchParams.get('imgurl');
      if (inner) return inner;
    }
    if ((host === 'www.bing.com' || host === 'bing.com') && parsed.pathname.startsWith('/images/')) {
      const inner = parsed.searchParams.get('mediaurl');
      if (inner) return inner;
    }
    if (host === 'drive.google.com' || host === 'drive.usercontent.google.com') {
      const fileMatch = parsed.pathname.match(/^\/file\/d\/([a-zA-Z0-9_-]+)/);
      const id = fileMatch?.[1] || parsed.searchParams.get('id');
      if (id) {
        return `https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w1000`;
      }
    }
    if (host === 'www.dropbox.com' || host === 'dropbox.com') {
      parsed.searchParams.delete('dl');
      parsed.searchParams.set('raw', '1');
      return parsed.toString();
    }
    if (host === 'github.com') {
      const ghMatch = parsed.pathname.match(/^\/([^/]+)\/([^/]+)\/blob\/(.+)$/);
      if (ghMatch) {
        return `https://raw.githubusercontent.com/${ghMatch[1]}/${ghMatch[2]}/${ghMatch[3]}`;
      }
    }
    if ((host === 'commons.wikimedia.org' || host.endsWith('.wikipedia.org')) && parsed.pathname.startsWith('/wiki/File:')) {
      const fileName = parsed.pathname.slice('/wiki/File:'.length);
      if (fileName) {
        return `https://commons.wikimedia.org/wiki/Special:FilePath/${fileName}?width=800`;
      }
    }
    return parsed.toString();
  } catch {
    return rawUrl.trim();
  }
}

function detectImageMimeFromBytes(buf: Buffer): string | null {
  if (buf.length < 4) return null;
  // PNG
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return 'image/png';
  }
  // JPEG
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'image/jpeg';
  }
  // GIF
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x38) {
    return 'image/gif';
  }
  // WEBP (RIFF....WEBP)
  if (
    buf.length >= 12 &&
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }
  // BMP
  if (buf[0] === 0x42 && buf[1] === 0x4d) {
    return 'image/bmp';
  }
  // ICO
  if (buf[0] === 0x00 && buf[1] === 0x00 && buf[2] === 0x01 && buf[3] === 0x00) {
    return 'image/x-icon';
  }
  // AVIF / HEIF (ftypavif / ftypavis)
  if (buf.length >= 12 && buf.subarray(4, 8).toString('ascii') === 'ftyp') {
    const brand = buf.subarray(8, 12).toString('ascii');
    if (brand === 'avif' || brand === 'avis') return 'image/avif';
  }
  // SVG text check
  const headText = buf.subarray(0, Math.min(buf.length, 300)).toString('utf8').trimStart().toLowerCase();
  if (headText.startsWith('<svg') || (headText.startsWith('<?xml') && headText.includes('<svg'))) {
    return 'image/svg+xml';
  }
  return null;
}

function decodeHtmlEntities(val: string): string {
  return val
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function extractMetaImageUrl(html: string, baseUrl: string): string | null {
  const patterns = [
    /<meta[^>]+(?:property|name)=["'](?:og:image:secure_url|og:image:url|og:image|twitter:image:src|twitter:image)["'][^>]+content=["']([^"']+)["']/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["'](?:og:image:secure_url|og:image:url|og:image|twitter:image:src|twitter:image)["']/i,
    /<link[^>]+rel=["']image_src["'][^>]+href=["']([^"']+)["']/i,
    /<link[^>]+href=["']([^"']+)["'][^>]+rel=["']image_src["']/i,
  ];
  for (const re of patterns) {
    const match = html.match(re);
    if (match?.[1]) {
      try {
        const resolved = new URL(decodeHtmlEntities(match[1].trim()), baseUrl);
        if (resolved.protocol === 'https:' || resolved.protocol === 'http:') {
          return resolved.toString();
        }
      } catch {
        // continue checking other patterns
      }
    }
  }
  return null;
}

async function readResponseWithLimit(res: Response, maxBytes: number): Promise<Buffer> {
  if (!res.body) {
    const arr = await res.arrayBuffer();
    if (arr.byteLength > maxBytes) {
      throw new Error('PAYLOAD_TOO_LARGE');
    }
    return Buffer.from(arr);
  }

  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel().catch(() => {});
        throw new Error('PAYLOAD_TOO_LARGE');
      }
      chunks.push(value);
    }
  }
  return Buffer.concat(chunks, total);
}

async function fetchWithSafeRedirects(
  initialUrl: string,
  withOriginReferer: boolean
): Promise<{ response: Response; finalUrl: string }> {
  let currentUrl = initialUrl;

  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    const safeUrl = await assertSafePublicUrl(currentUrl);
    const headers: Record<string, string> = {
      'User-Agent': BROWSER_UA,
      Accept: 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.9,ar;q=0.8',
    };
    if (withOriginReferer) {
      headers.Referer = `${safeUrl.origin}/`;
    }

    const res = await fetch(safeUrl.toString(), {
      method: 'GET',
      headers,
      redirect: 'manual',
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    if (res.status >= 300 && res.status < 400) {
      const location = res.headers.get('location');
      await res.body?.cancel().catch(() => {});
      if (!location) {
        throw new Error('BAD_REDIRECT');
      }
      currentUrl = new URL(location, safeUrl).toString();
      continue;
    }

    return { response: res, finalUrl: safeUrl.toString() };
  }

  throw new Error('TOO_MANY_REDIRECTS');
}

async function fetchImagePayload(
  targetUrl: string,
  allowHtmlExtract: boolean
): Promise<{ buffer: Buffer; contentType: string }> {
  let attemptResult: { response: Response; finalUrl: string };

  try {
    attemptResult = await fetchWithSafeRedirects(targetUrl, false);
    if (attemptResult.response.status === 401 || attemptResult.response.status === 403) {
      await attemptResult.response.body?.cancel().catch(() => {});
      attemptResult = await fetchWithSafeRedirects(targetUrl, true);
    }
  } catch (err) {
    const code = err instanceof Error ? err.message : '';
    const skipHttpFallback =
      code === 'BLOCKED_IP' ||
      code === 'BLOCKED_HOST' ||
      code === 'UNSUPPORTED_PROTOCOL' ||
      code === 'TOO_MANY_REDIRECTS' ||
      code === 'BAD_URL';
    // Fallback to http:// only if https:// handshake/connection failed for an older image host
    if (!skipHttpFallback && targetUrl.startsWith('https://')) {
      const httpUrl = `http://${targetUrl.slice('https://'.length)}`;
      attemptResult = await fetchWithSafeRedirects(httpUrl, false);
    } else {
      throw err;
    }
  }

  const { response, finalUrl } = attemptResult;
  if (!response.ok) {
    await response.body?.cancel().catch(() => {});
    throw new Error(`UPSTREAM_HTTP_${response.status}`);
  }

  const rawContentType = (response.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();

  // If the user pasted a webpage link (e.g. Unsplash/Pexels/Wikipedia page), extract og:image
  if (allowHtmlExtract && (rawContentType.includes('text/html') || rawContentType.includes('application/xhtml'))) {
    const htmlBuf = await readResponseWithLimit(response, MAX_HTML_BYTES);
    const metaImg = extractMetaImageUrl(htmlBuf.toString('utf8'), finalUrl);
    if (!metaImg) {
      throw new Error('HTML_NO_IMAGE');
    }
    return await fetchImagePayload(metaImg, false);
  }

  const buffer = await readResponseWithLimit(response, MAX_IMAGE_BYTES);
  const detectedMime = detectImageMimeFromBytes(buffer);
  if (!detectedMime) {
    throw new Error('NOT_AN_IMAGE');
  }

  return { buffer, contentType: detectedMime };
}

export async function handleImageProxyRequest(
  req: express.Request,
  res: express.Response
): Promise<void> {
  const rawParam = typeof req.query?.url === 'string' ? req.query.url.trim() : '';
  if (!rawParam || rawParam.length > 1500) {
    res.status(400).json({ errorCode: 'BAD_IMAGE_URL', message: 'رابط الصورة غير صالح.' });
    return;
  }

  const normalized = unwrapServerImageUrl(rawParam);
  try {
    const { buffer, contentType } = await fetchImagePayload(normalized, true);
    res.setHeader('Content-Type', contentType);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    if (contentType === 'image/svg+xml') {
      res.setHeader('Content-Security-Policy', "sandbox; default-src 'none'");
    }
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    if (contentType === 'image/svg+xml') {
      res.setHeader('Content-Security-Policy', 'sandbox');
    }
    res.status(200).send(buffer);
  } catch {
    res.status(404).json({
      errorCode: 'IMAGE_FETCH_FAILED',
      message: 'تعذر جلب الصورة من الرابط المحدد.',
    });
  }
}
