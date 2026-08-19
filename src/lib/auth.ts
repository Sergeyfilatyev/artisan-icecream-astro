// Modern edge-compatible authentication utility using Web Crypto API

const SECRET_KEY = 'artisan-gelato-astro-cloudflare-secret-key-salt';

export async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function createSessionToken(username: string): Promise<string> {
  const expiresAt = Date.now() + 7 * 24 * 60 * 60 * 1000; // 7 days
  const payload = `${username}:${expiresAt}`;
  const signature = await hashPassword(`${payload}:${SECRET_KEY}`);
  return btoa(`${payload}:${signature}`);
}

export async function verifySessionToken(token?: string | null): Promise<string | null> {
  if (!token) return null;
  try {
    const decoded = atob(token);
    const parts = decoded.split(':');
    if (parts.length !== 3) return null;
    const [username, expiresAtStr, signature] = parts;
    const expiresAt = parseInt(expiresAtStr, 10);
    if (isNaN(expiresAt) || Date.now() > expiresAt) {
      return null;
    }
    const expectedSig = await hashPassword(`${username}:${expiresAtStr}:${SECRET_KEY}`);
    if (signature === expectedSig) {
      return username;
    }
    return null;
  } catch {
    return null;
  }
}

export async function isAuthenticated(cookies: { get: (name: string) => { value?: string } | undefined }): Promise<boolean> {
  const sessionCookie = cookies.get('admin_session')?.value;
  const user = await verifySessionToken(sessionCookie);
  return user !== null;
}
