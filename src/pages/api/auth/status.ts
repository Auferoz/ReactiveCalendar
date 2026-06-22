import type { APIRoute } from 'astro';
import { isAuthenticated } from '../../../lib/google';

export const prerender = false;

export const GET: APIRoute = ({ cookies }) => {
  return new Response(JSON.stringify({ authenticated: isAuthenticated(cookies) }), {
    headers: { 'Content-Type': 'application/json' },
  });
};
