# ReactiveCalendar

Calendario anual dinámico que se conecta con **Google Calendar** para listar, crear, editar y
eliminar eventos. Vista de **año** con zoom a **mes** y **día**.

Stack: Astro 7 (SSR, `@astrojs/cloudflare`) · React (islas) · Tailwind v4 · API de Google
por `fetch` (sin SDK de Node, para compatibilidad con Workers).
Despliegue: **Cloudflare Workers**.

## 1. Configurar Google Cloud

1. Entra en [Google Cloud Console](https://console.cloud.google.com/) y crea (o elige) un proyecto.
2. **APIs y servicios → Biblioteca →** habilita **Google Calendar API**.
3. **APIs y servicios → Pantalla de consentimiento OAuth**: tipo "External", modo **Testing**.
   Añade tu propio correo en **Test users**.
4. **APIs y servicios → Credenciales → Crear credenciales → ID de cliente OAuth**:
   - Tipo: **Aplicación web**.
   - **Authorized redirect URIs** (añade ambos):
     - `http://localhost:4321/api/auth/callback` (local)
     - `https://TU-PROYECTO.workers.dev/api/auth/callback` (producción, o tu dominio propio)
5. Copia el **Client ID** y el **Client secret**.

## 2. Variables de entorno

Las variables NO se guardan en el repo. En **local** van en `.dev.vars`; en **producción**
en los Secrets de Cloudflare.

```sh
cp .dev.vars.example .dev.vars
# genera un SESSION_SECRET:
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

| Variable               | Descripción                                         | Local        | Producción         |
| :--------------------- | :-------------------------------------------------- | :----------- | :----------------- |
| `GOOGLE_CLIENT_ID`     | Client ID del OAuth client.                         | `.dev.vars`  | Cloudflare Secret  |
| `GOOGLE_CLIENT_SECRET` | Client secret del OAuth client.                     | `.dev.vars`  | Cloudflare Secret  |
| `GOOGLE_REDIRECT_URI`  | Debe coincidir con el redirect URI configurado.     | `.dev.vars`  | Cloudflare Secret  |
| `SESSION_SECRET`       | Secreto para cifrar la cookie de sesión (AES-GCM).  | `.dev.vars`  | Cloudflare Secret  |

## 3. Ejecutar en local

```sh
bun install
bun run dev     # arranca el servidor en http://localhost:4321
```

Abre `http://localhost:4321`, pulsa **Conectar con Google** y autoriza el acceso.

> Nota: el script `dev` fija `ASTRO_DEV_BACKGROUND=1` a propósito. Astro 7 detecta si corre
> dentro de un agente de IA y, en ese caso, intenta lanzarse en segundo plano; ese modo tiene
> un bug de PID en Windows que provoca `"Dev server failed to start within 30s"` (el servidor
> en realidad sí arranca). Forzar esa variable hace que corra siempre en primer plano.

## 4. Desplegar en Cloudflare Workers

El adaptador es `@astrojs/cloudflare` y `wrangler.jsonc` activa `nodejs_compat`
(necesario para el cifrado de la sesión con `node:crypto`).

1. Configura los secretos de producción (una vez):
   ```sh
   bunx wrangler secret put GOOGLE_CLIENT_ID
   bunx wrangler secret put GOOGLE_CLIENT_SECRET
   bunx wrangler secret put GOOGLE_REDIRECT_URI   # la URL de producción /api/auth/callback
   bunx wrangler secret put SESSION_SECRET
   ```
   (También puedes hacerlo desde el dashboard: Workers & Pages → tu proyecto → Settings →
   Variables and Secrets.)
2. Despliega:
   ```sh
   bun run build
   bunx wrangler deploy
   ```
   O conecta el repo de GitHub en el dashboard de Cloudflare para despliegue automático.
3. Asegúrate de que la URL de producción `/api/auth/callback` esté en los redirect URIs del
   cliente OAuth (paso 1.4).

## Arquitectura

```
Navegador (React islands)
   │  fetch  /api/events (GET/POST/PATCH/DELETE)
   ▼
Astro SSR (@astrojs/node) ── cookie httpOnly cifrada con tokens OAuth
   │  fetch → API REST de Google (OAuth2 + auto-refresh)
   ▼
Google Calendar API
```

- `src/lib/` — `session.ts` (cookie cifrada), `google.ts` (cliente OAuth/Calendar),
  `events.ts` (normalización), `dates.ts` (utilidades de fechas), `env.ts`.
- `src/pages/api/auth/` — flujo OAuth (`login`, `callback`, `logout`, `status`).
- `src/pages/api/events/` — CRUD de eventos (`index.ts`, `[id].ts`).
- `src/components/calendar/` — UI React (`CalendarApp`, `YearGrid`, `MonthView`, `DayView`,
  `EventModal`, `useEvents`).

## 🧞 Comandos

| Comando             | Acción                                    |
| :------------------ | :---------------------------------------- |
| `bun install`       | Instala dependencias                      |
| `astro dev --background` | Servidor de desarrollo en background |
| `bun build`         | Build de producción a `./dist/`           |
| `bun preview`       | Previsualiza el build                     |
