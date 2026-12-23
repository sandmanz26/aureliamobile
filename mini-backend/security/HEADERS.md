# Headers, CORS, CSRF and cookies for the future routes

Code: `src/security/http.ts` (headers, CORS, CSRF, body reading), `src/auth/tokens.ts` (cookies), used by
`src/security/pipeline.ts`. Nothing here is deployed; `vercel.json` is **not** changed by this work.

## 1 · Response headers on every `/v1` response

| Header | Value | Why |
| --- | --- | --- |
| `Content-Security-Policy` | `default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'` | A JSON response never needs to load or run anything |
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains; preload` | Same as vercel.json (test-enforced) |
| `X-Content-Type-Options` | `nosniff` | Same as vercel.json |
| `X-Frame-Options` | `DENY` | No API response is ever framed (the app's SAMEORIGIN stays for the Simulation Board iframe, which is a page, not the API) |
| `Referrer-Policy` | `no-referrer` | Stricter than the app's `strict-origin-when-cross-origin` |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=(), interest-cohort=()` | Same as vercel.json (test-enforced) |
| `Cross-Origin-Resource-Policy`, `Cross-Origin-Opener-Policy` | `same-origin` | No cross-origin reads of responses |
| `Cache-Control` | `no-store, max-age=0` | Personal data is never cached by a CDN or browser |
| `X-Request-Id` | `req_…` | The correlation id, also in every problem document and log line |

vercel.json's catch-all header block also applies to `/v1/*` responses. Where both set a CSP, the browser enforces both,
so the stricter one wins; `frame-ancestors 'self'` (vercel.json) plus `frame-ancestors 'none'` (API) means the API can
never be framed, which is what we want, and the app's own pages keep `'self'` for the Simulation Board.

## 2 · Changes vercel.json would need at phase 1 (do not make them now)

1. **Route `/v1` to the functions before the SPA rewrite.** Today `"rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]`
   sends every unknown path to the app. Vercel serves files in `api/` before rewrites, but `/v1/...` is not `/api/...`, so add
   `{ "source": "/v1/(.*)", "destination": "/api/v1/$1" }` **first** in `rewrites` (or name the handlers `api/v1/...` and call
   `/api/v1/...` from the client).
2. **No caching for the API:** a header block `{ "source": "/v1/(.*)", "headers": [{ "key": "Cache-Control", "value": "no-store, max-age=0" }] }`
   placed after the catch-all (the handler sets it too; this protects a handler that forgets).
3. **CSP for the client:** nothing changes while the API is same-origin (`connect-src 'self'` already covers it). If the API
   ever moves to its own host, add exactly that origin to `connect-src`, in the same commit as the client change.
4. **Service worker:** `/v1` must join `/api` and `/__*` in the never-cache rule in `vite.config.ts` before any client calls it.
5. **Cron:** a `crons` entry per job (`/api/v1/internal/jobs/retention`, nightly) once the handlers exist.

Remember: vercel.json takes no comments (`CLAUDE.md`); explain changes in this file instead.

## 3 · CORS

Off by default (`CORS_ORIGINS` empty): the API is same-origin, so no `Access-Control-Allow-Origin` is sent and browsers
refuse cross-origin reads. If it is ever needed, only exact origins from `CORS_ORIGINS` are echoed (never `*`, never a
pattern, never `null`); `config.ts` refuses wildcards and, on staging and production, non-https origins.

## 4 · CSRF

| Request | Protection |
| --- | --- |
| API calls with `Authorization: Bearer` | A cross-site page cannot attach the header (custom header → preflight → refused without CORS); plus `checkCsrf` |
| Any browser request with an unsafe method | `checkCsrf`: `Sec-Fetch-Site` must be `same-origin` or `none` when sent; otherwise `Origin` must be in `ALLOWED_ORIGINS`; a cookie without either header is refused |
| `POST /v1/auth/refresh` (the one cookie-authenticated route) | All of the above, SameSite=Strict on the cookie, and the session-bound signed double-submit token in `X-CSRF-Token` (`csrfToken` / `verifyCsrfToken`) |
| Native clients (the Flutter app) | Send no Origin, Sec-Fetch-Site or Cookie: no ambient credential to forge, so they pass `checkCsrf` and authenticate by bearer token |

This follows the OWASP CSRF cheat sheet (`RESEARCH.md` §6): SameSite alone is defence in depth, not the defence;
Fetch Metadata first with a mandatory Origin fallback; a double-submit token bound to the session.

## 5 · Cookies

One cookie: `__Host-aurelia_rt=<refresh token>; Path=/; Max-Age=…; Secure; HttpOnly; SameSite=Strict`. The `__Host-`
prefix makes the browser refuse it without Secure, with a Domain or with another Path. The access token is never in a
cookie or in localStorage: the client keeps it in memory and refreshes it when it expires (15 minutes).
