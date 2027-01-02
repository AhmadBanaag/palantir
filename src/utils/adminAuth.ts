export interface AdminLoginResult {
  ok: boolean;
  error?: string;
}

export async function loginAdmin(
  username: string,
  password: string
): Promise<AdminLoginResult> {
  try {
    const res = await fetch('/api/admin-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({ username, password }),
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
