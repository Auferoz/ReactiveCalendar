import type { APIRoute } from 'astro';
import { exchangeCode } from '../../../lib/google';
import { writeSession } from '../../../lib/session';

export const prerender = false;

export const GET: APIRoute = async ({ url, cookies, redirect }) => {
  const code = url.searchParams.get('code');
  const error = url.searchParams.get('error');

  if (error || !code) {
    return redirect(`/?auth_error=${encodeURIComponent(error ?? 'missing_code')}`);
  }

  try {
    const tokens = await exchangeCode(code);
    writeSession(cookies, tokens);
    return redirect('/');
  } catch (e) {
    console.error('OAuth callback error:', e);
    return redirect('/?auth_error=token_exchange');
  }
};
