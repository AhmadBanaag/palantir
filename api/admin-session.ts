import type { IncomingMessage, ServerResponse } from 'node:http';
import { logAdminEvent } from './_audit.js';
import {
  buildClearCookie,
  COOKIE_NAME,
  parseCookie,
  verifySessionToken,
} from './_session.js';

interface VercelResponse extends ServerResponse {
  status: (code: number) => VercelResponse;
  json: (data: unknown) => void;
}

export default async function handler(req: IncomingMessage, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store');

  const isSecure =
    req.headers['x-forwarded-proto'] === 'https' || process.env.NODE_ENV === 'production';
  const secret = process.env.ADMIN_SESSION_SECRET;
  const token = parseCookie(req.headers.cookie, COOKIE_NAME);
  const session = secret ? verifySessionToken(token, secret) : { authenticated: false };

  if (req.method === 'DELETE') {
    if (session.authenticated) {
      await logAdminEvent(req, {
        event: 'admin_logout',
        username: session.username ?? 'admin',
      });
    }
    res.setHeader('Set-Cookie', buildClearCookie(isSecure));
    res.status(200).json({ authenticated: false });
    return;
  }

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET, DELETE');
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  res.status(200).json(session);
}
