import { getSecret } from 'astro:env/server';

/**
 * Lectura centralizada de variables de entorno del servidor.
 *
 * Con el adaptador de Cloudflare, las variables NO viven en `process.env`:
 * `getSecret` las lee del runtime (bindings de Workers / `.dev.vars` en local).
 * Se usan getters para que la lectura sea perezosa (no falla en build sin secretos).
 */

function required(name: string): string {
  const value = getSecret(name);
  if (!value) {
    throw new Error(
      `Falta la variable de entorno "${name}". En local ponla en .dev.vars; ` +
        `en producción en los Secrets de Cloudflare (ver .dev.vars.example).`,
    );
  }
  return value;
}

export const env = {
  get googleClientId() {
    return required('GOOGLE_CLIENT_ID');
  },
  get googleClientSecret() {
    return required('GOOGLE_CLIENT_SECRET');
  },
  get googleRedirectUri() {
    return getSecret('GOOGLE_REDIRECT_URI') ?? 'http://localhost:4321/api/auth/callback';
  },
  get sessionSecret() {
    return required('SESSION_SECRET');
  },
};
