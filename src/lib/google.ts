import { google } from 'googleapis';
import type { calendar_v3 } from 'googleapis';
import type { AstroCookies } from 'astro';
import { env } from './env';
import { readSession, writeSession, type SessionTokens } from './session';

/** Permiso de lectura/escritura sobre el calendario del usuario. */
export const CALENDAR_SCOPE = 'https://www.googleapis.com/auth/calendar';

/** Error lanzado cuando no hay una sesión válida con Google. */
export class NotAuthenticatedError extends Error {
  constructor() {
    super('No autenticado con Google.');
    this.name = 'NotAuthenticatedError';
  }
}

export function getOAuthClient() {
  return new google.auth.OAuth2(
    env.googleClientId,
    env.googleClientSecret,
    env.googleRedirectUri,
  );
}

export function getAuthUrl(): string {
  return getOAuthClient().generateAuthUrl({
    access_type: 'offline',
    prompt: 'consent',
    scope: [CALENDAR_SCOPE],
  });
}

/**
 * Construye un cliente de Calendar autenticado a partir de la cookie de sesión.
 * Refresca el access token automáticamente y persiste los tokens nuevos.
 * Lanza NotAuthenticatedError si no hay sesión.
 */
export async function getCalendarClient(
  cookies: AstroCookies,
): Promise<calendar_v3.Calendar> {
  const tokens = readSession(cookies);
  if (!tokens?.refresh_token && !tokens?.access_token) {
    throw new NotAuthenticatedError();
  }

  const auth = getOAuthClient();
  auth.setCredentials(tokens);

  // Persistir tokens refrescados cuando googleapis los renueve.
  auth.on('tokens', (newTokens) => {
    const merged: SessionTokens = { ...tokens, ...newTokens };
    // googleapis no reenvía el refresh_token salvo en el primer consent.
    if (!newTokens.refresh_token && tokens.refresh_token) {
      merged.refresh_token = tokens.refresh_token;
    }
    writeSession(cookies, merged);
  });

  // Fuerza un refresh proactivo si el access token está vencido o por vencer.
  const expiry = tokens.expiry_date ?? 0;
  if (tokens.refresh_token && expiry < Date.now() + 60_000) {
    const { credentials } = await auth.refreshAccessToken();
    auth.setCredentials(credentials);
    writeSession(cookies, {
      ...tokens,
      ...credentials,
      refresh_token: credentials.refresh_token ?? tokens.refresh_token,
    });
  }

  return google.calendar({ version: 'v3', auth });
}

export function isAuthenticated(cookies: AstroCookies): boolean {
  const tokens = readSession(cookies);
  return Boolean(tokens?.refresh_token || tokens?.access_token);
}
