import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

export const COOKIE_NAME = 'rivendell_admin';
export const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours

export function safeEqual(a: string, b: string): boolean {
  const hashA = createHash('sha256').update(a).digest();
  const hashB = createHash('sha256').update(b).digest();
  return timingSafeEqual(hashA, hashB);
}

export function createSessionToken(username: string, secret: string): string {
  const expiresAt = Date.now() + SESSION_TTL_SECONDS * 1000;
  const encodedUser = Buffer.from(username, 'utf8').toString('base64url');
  const payload = `${encodedUser}.${expiresAt}`;
  const sig = createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifySessionToken(
  token: string | undefined,
  secret: string
): { authenticated: boolean; username?: string } {
  if (!token) return { authenticated: false };
  const parts = token.split('.');
  if (parts.length !== 3) return { authenticated: false };

  const [encodedUser, expStr, providedSig] = parts;
  if (!encodedUser) return { authenticated: false };

  const expiresAt = Number(expStr);
  if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) {
    return { authenticated: false };
  }

  const payload = `${encodedUser}.${expStr}`;
  const expectedSig = createHmac('sha256', secret).update(payload).digest('base64url');
  if (!safeEqual(providedSig, expectedSig)) {
    return { authenticated: false };
  }

  try {
    const username = Buffer.from(encodedUser, 'base64url').toString('utf8');
    return { authenticated: true, username };
  } catch {
    return { authenticated: true };
  }
}

export function parseCookie(cookieHeader: string | undefined, name: string): string | undefined {
  if (!cookieHeader) return undefined;
  const entries = cookieHeader.split(';');
  for (const entry of entries) {
    const idx = entry.indexOf('=');
    if (idx === -1) continue;
    const key = entry.slice(0, idx).trim();
    if (key === name) {
      return decodeURIComponent(entry.slice(idx + 1).trim());
    }
  }
  return undefined;
}

export function buildSessionCookie(token: string, isSecure: boolean): string {
  const attrs = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    'HttpOnly',
    'Path=/',
    'SameSite=Strict',
    `Max-Age=${SESSION_TTL_SECONDS}`,
  ];
  if (isSecure) attrs.push('Secure');
  return attrs.join('; ');
}

export function buildClearCookie(isSecure: boolean): string {
  const attrs = [
    `${COOKIE_NAME}=`,
    'HttpOnly',
    'Path=/',
    'SameSite=Strict',
    'Max-Age=0',
  ];
  if (isSecure) attrs.push('Secure');
  return attrs.join('; ');
}
