import type { IncomingMessage, ServerResponse } from 'node:http';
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

export default function handler(req: IncomingMessage, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store');

  const isSecure =
    req.headers['x-forwarded-proto'] === 'https' || process.env.NODE_ENV === 'production';

  if (req.method === 'DELETE') {
    res.setHeader('Set-Cookie', buildClearCookie(isSecure));
    res.status(200).json({ authenticated: false });
    return;
  }

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET, DELETE');
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret) {
    res.status(200).json({ authenticated: false });
    return;
  }

  const token = parseCookie(req.headers.cookie, COOKIE_NAME);
  const authenticated = verifySessionToken(token, secret);
  res.status(200).json({ authenticated });
}
