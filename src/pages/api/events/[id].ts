import type { APIRoute } from 'astro';
import { patchEvent, deleteEvent, NotAuthenticatedError } from '../../../lib/google';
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

/** PATCH /api/events/:id → actualiza un evento. */
export const PATCH: APIRoute = async ({ params, request, cookies }) => {
  try {
    const id = params.id;
    if (!id) return json({ error: 'missing_id' }, 400);

    const input = (await request.json()) as EventInput;
    const updated = await patchEvent(cookies, id, toGoogleEvent(input));
    return json({ event: normalizeEvent(updated) });
  } catch (e) {
    return handleError(e);
  }
};

/** DELETE /api/events/:id → elimina un evento. */
export const DELETE: APIRoute = async ({ params, cookies }) => {
  try {
    const id = params.id;
    if (!id) return json({ error: 'missing_id' }, 400);

    await deleteEvent(cookies, id);
    return json({ ok: true });
  } catch (e) {
    return handleError(e);
  }
};
