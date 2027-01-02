import type { IncomingMessage, ServerResponse } from 'node:http';
import { buildSessionCookie, createSessionToken, safeEqual } from './_session.js';

interface VercelRequest extends IncomingMessage {
  body?: unknown;
}

interface VercelResponse extends ServerResponse {
  status: (code: number) => VercelResponse;
  json: (data: unknown) => void;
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

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  const expectedUser = process.env.ADMIN_USERNAME;
  const expectedPass = process.env.ADMIN_PASSWORD;
  const secret = process.env.ADMIN_SESSION_SECRET;

  if (!expectedUser || !expectedPass || !secret) {
    res.status(500).json({ error: 'Admin auth is not configured on the server.' });
    return;
  }

  const body = await getBody(req);
  const username = typeof body.username === 'string' ? body.username.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  const userOk = safeEqual(username, expectedUser.trim().toLowerCase());
  const passOk = safeEqual(password, expectedPass);

  if (!userOk || !passOk) {
    res.status(401).json({ error: 'Invalid credentials.' });
    return;
  }

  const isSecure =
    req.headers['x-forwarded-proto'] === 'https' || process.env.NODE_ENV === 'production';
  const token = createSessionToken(secret);

  res.setHeader('Set-Cookie', buildSessionCookie(token, isSecure));
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({ authenticated: true });
}
