export interface AdminGeoPayload {
  latitude: number;
  longitude: number;
  accuracy?: number;
}

export interface AdminLoginResult {
  ok: boolean;
  error?: string;
}

export function requestBrowserLocation(): Promise<
  { ok: true; geo: AdminGeoPayload } | { ok: false; error: string }
> {
  return new Promise((resolve) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      resolve({ ok: false, error: 'Location is not supported by this browser.' });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          ok: true,
          geo: {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            accuracy: pos.coords.accuracy,
          },
        });
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          resolve({ ok: false, error: 'Location permission is required to sign in.' });
          return;
        }
        if (err.code === err.TIMEOUT) {
          resolve({ ok: false, error: 'Location request timed out. Please try again.' });
          return;
        }
        resolve({ ok: false, error: 'Unable to determine your location.' });
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  });
}

export async function loginAdmin(
  username: string,
  password: string,
  geo: AdminGeoPayload
): Promise<AdminLoginResult> {
  try {
    const res = await fetch('/api/admin-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({ username, password, geo }),
    });

    const data = (await res.json().catch(() => ({}))) as { error?: string };

    if (!res.ok) {
      return { ok: false, error: data.error || 'Invalid credentials.' };
    }

    return { ok: true };
  } catch {
    return { ok: false, error: 'Unable to reach auth server.' };
  }
}

export async function checkAdminSession(): Promise<boolean> {
  try {
    const res = await fetch('/api/admin-session', {
      method: 'GET',
      credentials: 'same-origin',
    });
    if (!res.ok) return false;
    const data = (await res.json().catch(() => ({}))) as { authenticated?: boolean };
    return Boolean(data.authenticated);
  } catch {
    return false;
  }
}

export async function logoutAdmin(): Promise<void> {
  try {
    await fetch('/api/admin-session', {
      method: 'DELETE',
      credentials: 'same-origin',
    });
  } catch {
    // Ignore network errors on sign out
  }
}
