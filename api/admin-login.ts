import type { IncomingMessage, ServerResponse } from 'node:http';
import { logAdminEvent, type GeoAuditData } from './_audit.js';
import { buildSessionCookie, createSessionToken, safeEqual } from './_session.js';

interface VercelRequest extends IncomingMessage {
  body?: unknown;
}

interface VercelResponse extends ServerResponse {
  status: (code: number) => VercelResponse;
  json: (data: unknown) => void;
}

interface AdminCredential {
  username: string;
  password: string;
}

function getBody(req: VercelRequest): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object') {
    return Promise.resolve(req.body as Record<string, unknown>);
  }
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += String(chunk);
    });
    req.on('end', () => {
      try {
        resolve(raw ? (JSON.parse(raw) as Record<string, unknown>) : {});
      } catch {
        resolve({});
      }
    });
    req.on('error', () => resolve({}));
  });
}

function loadConfiguredAdmins(): AdminCredential[] {
  const rawUsers = process.env.ADMIN_USERS;
  if (rawUsers) {
    try {
      const parsed = JSON.parse(rawUsers) as unknown;
      if (Array.isArray(parsed)) {
        return parsed.filter(
          (u): u is AdminCredential =>
            Boolean(u) &&
            typeof (u as AdminCredential).username === 'string' &&
            typeof (u as AdminCredential).password === 'string'
        );
      }
    } catch {
      // Fall through to single-user env vars
    }
  }

  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;
  if (username && password) {
    return [{ username, password }];
  }
  return [];
}

function parseGeo(raw: unknown): GeoAuditData | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const latitude = typeof obj.latitude === 'number' ? obj.latitude : Number.NaN;
  const longitude = typeof obj.longitude === 'number' ? obj.longitude : Number.NaN;
  const accuracy = typeof obj.accuracy === 'number' && Number.isFinite(obj.accuracy)
    ? obj.accuracy
    : undefined;

  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    return null;
  }

  return { latitude, longitude, accuracy };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  const admins = loadConfiguredAdmins();
  const secret = process.env.ADMIN_SESSION_SECRET;

  if (admins.length === 0 || !secret) {
    res.status(500).json({ error: 'Admin auth is not configured on the server.' });
    return;
  }

  const body = await getBody(req);
  const username = typeof body.username === 'string' ? body.username.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const geo = parseGeo(body.geo);

  if (!geo) {
    res.status(400).json({ error: 'Location permission is required to sign in.' });
    return;
  }

  let matchedUser: string | null = null;
  for (const admin of admins) {
    const userOk = safeEqual(username, admin.username.trim().toLowerCase());
    const passOk = safeEqual(password, admin.password);
    if (userOk && passOk) {
      matchedUser = admin.username.trim();
    }
  }

  if (!matchedUser) {
    await logAdminEvent(req, {
      event: 'admin_login_failed',
      username: username || 'empty',
      geo,
    });
    res.status(401).json({ error: 'Invalid credentials.' });
    return;
  }

  const isSecure =
    req.headers['x-forwarded-proto'] === 'https' || process.env.NODE_ENV === 'production';
  const token = createSessionToken(matchedUser, secret);

  await logAdminEvent(req, {
    event: 'admin_login_success',
    username: matchedUser,
    geo,
  });

  res.setHeader('Set-Cookie', buildSessionCookie(token, isSecure));
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({ authenticated: true, username: matchedUser });
}
