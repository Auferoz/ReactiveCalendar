import type { AstroCookies } from 'astro';
import { env } from './env';
import { readSession, writeSession, type SessionTokens } from './session';
import type { GoogleEvent } from './events';

/**
 * Cliente de Google (OAuth + Calendar) basado en `fetch` puro.
 *
 * No usa el SDK de Node de Google (`googleapis`/`gaxios`) porque no es compatible
 * con el runtime de Cloudflare Workers. La API de Google es REST simple, así que
 * la llamamos directamente — funciona igual en local (workerd) y en producción.
 */

/** Permiso de lectura/escritura sobre el calendario del usuario. */
export const CALENDAR_SCOPE = 'https://www.googleapis.com/auth/calendar';

const AUTH_ENDPOINT = 'https://accounts.google.com/o/oauth2/v2/auth';
const TOKEN_ENDPOINT = 'https://oauth2.googleapis.com/token';
const EVENTS_ENDPOINT = 'https://www.googleapis.com/calendar/v3/calendars/primary/events';

/** Error lanzado cuando no hay una sesión válida con Google. */
export class NotAuthenticatedError extends Error {
  constructor() {
    super('No autenticado con Google.');
    this.name = 'NotAuthenticatedError';
  }
}

interface TokenResponse {
  access_token?: string;
  refresh_token?: string;
  scope?: string;
  token_type?: string;
  expires_in?: number;
}

function tokensFromResponse(data: TokenResponse, prev?: SessionTokens): SessionTokens {
  return {
    access_token: data.access_token ?? prev?.access_token,
    refresh_token: data.refresh_token ?? prev?.refresh_token,
    scope: data.scope ?? prev?.scope,
    token_type: data.token_type ?? prev?.token_type,
    expiry_date: data.expires_in
      ? Date.now() + data.expires_in * 1000
      : prev?.expiry_date,
  };
}

/** URL de consentimiento de Google a la que se redirige al usuario. */
export function getAuthUrl(): string {
  const params = new URLSearchParams({
    client_id: env.googleClientId,
    redirect_uri: env.googleRedirectUri,
    response_type: 'code',
    scope: CALENDAR_SCOPE,
    access_type: 'offline',
    prompt: 'consent',
  });
  return `${AUTH_ENDPOINT}?${params.toString()}`;
}

/** Intercambia el `code` del callback por tokens. */
export async function exchangeCode(code: string): Promise<SessionTokens> {
  const res = await fetch(TOKEN_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: env.googleClientId,
      client_secret: env.googleClientSecret,
      redirect_uri: env.googleRedirectUri,
      grant_type: 'authorization_code',
    }),
  });
  if (!res.ok) {
    throw new Error(`Token exchange failed: ${res.status} ${await res.text()}`);
  }
  return tokensFromResponse((await res.json()) as TokenResponse);
}

async function refreshTokens(tokens: SessionTokens): Promise<SessionTokens> {
  const res = await fetch(TOKEN_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: env.googleClientId,
      client_secret: env.googleClientSecret,
      refresh_token: tokens.refresh_token ?? '',
      grant_type: 'refresh_token',
    }),
  });
  if (!res.ok) {
    throw new Error(`Token refresh failed: ${res.status} ${await res.text()}`);
  }
  return tokensFromResponse((await res.json()) as TokenResponse, tokens);
}

/**
 * Devuelve un access token válido, refrescándolo y persistiéndolo si caducó.
 * Lanza NotAuthenticatedError si no hay sesión.
 */
async function getAccessToken(cookies: AstroCookies): Promise<string> {
  const tokens = readSession(cookies);
  if (!tokens?.access_token && !tokens?.refresh_token) {
    throw new NotAuthenticatedError();
  }

  const expiry = tokens.expiry_date ?? 0;
  if (tokens.refresh_token && expiry < Date.now() + 60_000) {
    const refreshed = await refreshTokens(tokens);
    writeSession(cookies, refreshed);
    if (!refreshed.access_token) throw new NotAuthenticatedError();
    return refreshed.access_token;
  }

  if (!tokens.access_token) throw new NotAuthenticatedError();
  return tokens.access_token;
}

async function calendarFetch(
  cookies: AstroCookies,
  path: string,
  init: RequestInit,
): Promise<Response> {
  const token = await getAccessToken(cookies);
  return fetch(`${EVENTS_ENDPOINT}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...(init.headers ?? {}),
    },
  });
}

/** Lista eventos del calendario primario en el rango dado. */
export async function listEvents(
  cookies: AstroCookies,
  timeMin?: string,
  timeMax?: string,
): Promise<GoogleEvent[]> {
  const params = new URLSearchParams({
    singleEvents: 'true',
    orderBy: 'startTime',
    maxResults: '2500',
  });
  if (timeMin) params.set('timeMin', timeMin);
  if (timeMax) params.set('timeMax', timeMax);

  const res = await calendarFetch(cookies, `?${params.toString()}`, { method: 'GET' });
  if (!res.ok) throw new Error(`List events failed: ${res.status} ${await res.text()}`);
  const data = (await res.json()) as { items?: GoogleEvent[] };
  return data.items ?? [];
}

export async function insertEvent(
  cookies: AstroCookies,
  body: GoogleEvent,
): Promise<GoogleEvent> {
  const res = await calendarFetch(cookies, '', { method: 'POST', body: JSON.stringify(body) });
  if (!res.ok) throw new Error(`Insert event failed: ${res.status} ${await res.text()}`);
  return (await res.json()) as GoogleEvent;
}

export async function patchEvent(
  cookies: AstroCookies,
  id: string,
  body: GoogleEvent,
): Promise<GoogleEvent> {
  const res = await calendarFetch(cookies, `/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Patch event failed: ${res.status} ${await res.text()}`);
  return (await res.json()) as GoogleEvent;
}

export async function deleteEvent(cookies: AstroCookies, id: string): Promise<void> {
  const res = await calendarFetch(cookies, `/${encodeURIComponent(id)}`, { method: 'DELETE' });
  // 204 = borrado; 410 = ya estaba borrado (lo tratamos como éxito).
  if (!res.ok && res.status !== 410) {
    throw new Error(`Delete event failed: ${res.status} ${await res.text()}`);
  }
}

export function isAuthenticated(cookies: AstroCookies): boolean {
  const tokens = readSession(cookies);
  return Boolean(tokens?.refresh_token || tokens?.access_token);
}
