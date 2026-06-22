import crypto from 'node:crypto';
import type { AstroCookies } from 'astro';
import { env } from './env';

/**
 * Sesión almacenada en una cookie httpOnly cifrada con AES-256-GCM.
 * Guarda los tokens de OAuth de Google para uso personal de una sola cuenta,
 * sin necesidad de base de datos.
 */

export const SESSION_COOKIE = 'rc_session';

/** Tokens de OAuth de Google que persistimos en la cookie. */
export interface SessionTokens {
  access_token?: string;
  refresh_token?: string;
  /** epoch ms en el que caduca el access_token */
  expiry_date?: number;
  scope?: string;
  token_type?: string;
}

/** Deriva una clave de 32 bytes a partir del SESSION_SECRET. */
function getKey(): Buffer {
  return crypto.createHash('sha256').update(env.sessionSecret).digest();
}

export function encryptSession(tokens: SessionTokens): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', getKey(), iv);
  const plaintext = Buffer.from(JSON.stringify(tokens), 'utf8');
  const encrypted = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const tag = cipher.getAuthTag();
  // formato: iv.tag.ciphertext (todo en base64url)
  return [iv, tag, encrypted].map((b) => b.toString('base64url')).join('.');
}

export function decryptSession(value: string): SessionTokens | null {
  try {
    const [ivB64, tagB64, dataB64] = value.split('.');
    if (!ivB64 || !tagB64 || !dataB64) return null;
    const iv = Buffer.from(ivB64, 'base64url');
    const tag = Buffer.from(tagB64, 'base64url');
    const data = Buffer.from(dataB64, 'base64url');
    const decipher = crypto.createDecipheriv('aes-256-gcm', getKey(), iv);
    decipher.setAuthTag(tag);
    const decrypted = Buffer.concat([decipher.update(data), decipher.final()]);
    return JSON.parse(decrypted.toString('utf8')) as SessionTokens;
  } catch {
    return null;
  }
}

export function readSession(cookies: AstroCookies): SessionTokens | null {
  const cookie = cookies.get(SESSION_COOKIE);
  if (!cookie?.value) return null;
  return decryptSession(cookie.value);
}

export function writeSession(cookies: AstroCookies, tokens: SessionTokens): void {
  cookies.set(SESSION_COOKIE, encryptSession(tokens), {
    httpOnly: true,
    secure: import.meta.env.PROD,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 30, // 30 días
  });
}

export function clearSession(cookies: AstroCookies): void {
  cookies.delete(SESSION_COOKIE, { path: '/' });
}
