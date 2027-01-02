import type { IncomingMessage } from 'node:http';

export interface GeoAuditData {
  latitude: number;
  longitude: number;
  accuracy?: number;
}

export interface AdminAuditPayload {
  event: 'admin_login_success' | 'admin_login_failed' | 'admin_logout';
  username: string;
  geo?: GeoAuditData;
}

function getHeader(req: IncomingMessage, name: string): string | undefined {
  const value = req.headers[name.toLowerCase()];
  if (Array.isArray(value)) return value[0];
  return value;
}

function getClientIp(req: IncomingMessage): string {
  const forwarded = getHeader(req, 'x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return getHeader(req, 'x-real-ip') || req.socket?.remoteAddress || 'unknown';
}

function getVercelGeo(req: IncomingMessage): string {
  const city = getHeader(req, 'x-vercel-ip-city');
  const country = getHeader(req, 'x-vercel-ip-country');
  const decodedCity = city ? decodeURIComponent(city) : '';
  if (decodedCity && country) return `${decodedCity}, ${country}`;
  return country || decodedCity || 'unknown';
}

export async function logAdminEvent(
  req: IncomingMessage,
  payload: AdminAuditPayload
): Promise<void> {
  const timestamp = new Date().toISOString();
  const ip = getClientIp(req);
  const ipLocation = getVercelGeo(req);
  const userAgent = getHeader(req, 'user-agent') || 'unknown';

  const mapsUrl = payload.geo
    ? `https://maps.google.com/?q=${payload.geo.latitude.toFixed(6)},${payload.geo.longitude.toFixed(6)}`
    : undefined;

  const entry = {
    event: payload.event,
    username: payload.username || 'unknown',
    timestamp,
    ip,
    ipLocation,
    geo: payload.geo ?? null,
    mapsUrl: mapsUrl ?? null,
    userAgent,
  };

  // Always emit structured JSON to Vercel Runtime Logs
  console.log(JSON.stringify(entry));

  // Optional Discord / Slack webhook alert
  const webhookUrl = process.env.ADMIN_AUDIT_WEBHOOK_URL;
  if (!webhookUrl) return;

  const titleMap: Record<AdminAuditPayload['event'], string> = {
    admin_login_success: 'Admin Login Success',
    admin_login_failed: 'Admin Login Failed',
    admin_logout: 'Admin Signed Out',
  };

  const colorMap: Record<AdminAuditPayload['event'], number> = {
    admin_login_success: 0xd4af37, // Gold
    admin_login_failed: 0xc44536,  // Ember
    admin_logout: 0x85837b,        // Muted
  };

  const gpsText = payload.geo
    ? `${payload.geo.latitude.toFixed(6)}, ${payload.geo.longitude.toFixed(6)}${
        typeof payload.geo.accuracy === 'number'
          ? ` (±${Math.round(payload.geo.accuracy)}m)`
          : ''
      }`
    : 'N/A';

  const summaryLines = [
    `**${titleMap[payload.event]}**`,
    `User: \`${entry.username}\``,
    payload.geo ? `GPS: \`${gpsText}\` · ${mapsUrl}` : null,
    `IP / Geo: \`${ip}\` · ${ipLocation}`,
    `Device: ${userAgent.slice(0, 120)}`,
    `Time: ${timestamp}`,
  ].filter(Boolean);

  const isDiscord = webhookUrl.includes('discord.com/api/webhooks');
  const body = isDiscord
    ? {
        embeds: [
          {
            title: titleMap[payload.event],
            color: colorMap[payload.event],
            timestamp,
            fields: [
              { name: 'User', value: entry.username, inline: true },
              { name: 'IP / Geo', value: `${ip} · ${ipLocation}`, inline: true },
              ...(payload.geo
                ? [
                    {
                      name: 'Exact GPS',
                      value: `${gpsText}\n[Open in Google Maps](${mapsUrl})`,
                      inline: false,
                    },
                  ]
                : []),
              { name: 'Device', value: userAgent.slice(0, 180), inline: false },
            ],
          },
        ],
      }
    : {
        text: summaryLines.join('\n'),
      };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3000);
  try {
    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } catch {
    // Never block auth flow if webhook is unreachable
  } finally {
    clearTimeout(timeout);
  }
}
