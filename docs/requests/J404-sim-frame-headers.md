# J404 · Sim phone refused to connect (frame headers)

| | |
| --- | --- |
| **Date** | 2026-12-17 |
| **Requested by** | The business owner |
| **Kind** | Code (production headers) |
| **Journal** | J404 in `docs/WORK-JOURNAL.md` |
| **Update** | U298 in `docs/UPDATE-LOG.md` |

## Original request

On the deployed site the Simulation Board phone shows "refused to connect".

## Interpretation and assumptions

`vercel.json` sent `X-Frame-Options: DENY` and CSP `frame-ancestors 'none'` on every path, which also blocks same-origin framing. Local dev sends neither. Smallest safe change: the global values become `SAMEORIGIN` and `'self'`; a path-specific rule was not used because Vercel merges header rules per key and the override order is not guaranteed.

## What was built

Two values changed in `vercel.json`. No `<meta http-equiv>` CSP exists in `index.html` or the sim page; no test asserted these headers. A trap note was added to `CLAUDE.md`.

## Result

`vercel.json` is valid JSON with the same keys. Other origins are still refused.
