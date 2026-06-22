import type { APIRoute } from 'astro';
import { getCalendarClient, NotAuthenticatedError } from '../../../lib/google';
import { normalizeEvent, toGoogleEvent, type EventInput } from '../../../lib/events';

export const prerender = false;

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function handleError(e: unknown): Response {
  if (e instanceof NotAuthenticatedError) {
    return json({ error: 'not_authenticated' }, 401);
  }
  console.error('Events API error:', e);
  return json({ error: 'internal_error' }, 500);
}

/** GET /api/events?timeMin=ISO&timeMax=ISO → eventos del rango. */
export const GET: APIRoute = async ({ url, cookies }) => {
  try {
    const calendar = await getCalendarClient(cookies);
    const timeMin = url.searchParams.get('timeMin') ?? undefined;
    const timeMax = url.searchParams.get('timeMax') ?? undefined;

    const res = await calendar.events.list({
      calendarId: 'primary',
      timeMin,
      timeMax,
      singleEvents: true,
      orderBy: 'startTime',
      maxResults: 2500,
    });

    const events = (res.data.items ?? []).map(normalizeEvent);
    return json({ events });
  } catch (e) {
    return handleError(e);
  }
};

/** POST /api/events → crea un evento. */
export const POST: APIRoute = async ({ request, cookies }) => {
  try {
    const calendar = await getCalendarClient(cookies);
    const input = (await request.json()) as EventInput;
    if (!input?.title || !input?.start || !input?.end) {
      return json({ error: 'invalid_input' }, 400);
    }

    const res = await calendar.events.insert({
      calendarId: 'primary',
      requestBody: toGoogleEvent(input),
    });

    return json({ event: normalizeEvent(res.data) }, 201);
  } catch (e) {
    return handleError(e);
  }
};
