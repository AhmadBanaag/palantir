const ADMIN_SESSION_KEY = 'rivendell_admin_auth_v1';

const ADMIN_USERNAME = 'sauron';
const ADMIN_PASSWORD = 'b@denP0w3llS0ciety';

export function verifyAdminCredentials(username: string, password: string): boolean {
  return username.trim().toLowerCase() === ADMIN_USERNAME && password === ADMIN_PASSWORD;
}

export function isAdminAuthenticated(): boolean {
  try {
    return window.sessionStorage.getItem(ADMIN_SESSION_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setAdminAuthenticated(authenticated: boolean): void {
  try {
    if (authenticated) {
      window.sessionStorage.setItem(ADMIN_SESSION_KEY, 'true');
    } else {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}
