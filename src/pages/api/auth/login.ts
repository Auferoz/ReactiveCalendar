import type { APIRoute } from 'astro';
import { getAuthUrl } from '../../../lib/google';

export const prerender = false;

export const GET: APIRoute = () => {
  return new Response(null, {
    status: 302,
    headers: { Location: getAuthUrl() },
  });
};
