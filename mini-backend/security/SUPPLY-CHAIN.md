# Dependencies and the supply chain

## Policy

1. **Minimal.** The mini backend's runtime code imports `node:*` and `zod`, nothing else (enforced by `npm run mb:security`).
   All cryptography is node:crypto: no JWT, bcrypt, argon2 or rate-limit package. Tests use vitest; the report script uses
   playwright and marked, which never ship.
2. **Lockfile.** `package-lock.json` is committed and is the source of truth. Deploys install with `npm ci` (it refuses to
   run when the lockfile and `package.json` disagree and never rewrites either). A lockfile change is reviewed like code:
   look at what was added, from where, and why. `mb:security` checks that every package resolves from
   `https://registry.npmjs.org/` with an integrity hash (no git, tarball or http sources).
3. **New dependency?** Only when node:crypto or a few lines cannot do it. Prefer packages with many maintainers, provenance
   attestations and no install scripts; pin the exact version; add it to the allowlist in `scripts/security-scan.ts` with a
   one-line reason.
4. **Install scripts.** Run `npm ci --ignore-scripts` in CI where the build allows it; the app currently needs none for the
   mini backend's tests.

## Audit

- `npm run mb:security` runs `npm audit --omit=dev` when the registry is reachable and fails on a high or critical finding
  in the mini backend's own runtime dependencies; findings in the app's dependencies are printed, not failed, because they
  belong to the app's upgrade work. Offline, it reports "skipped" and still checks the lockfile policy.
- `npm audit signatures` verifies registry signatures and provenance; run it before each release.
- At the time of writing (2026-12-23) the app's production dependencies carry 3 high findings (dompurify via mermaid,
  react-router, react-router-dom); none is in the mini backend's dependency tree. Tracked as a separate task for the app.

## SBOM

Generate one per release and keep it next to the release notes:

```bash
npm sbom --sbom-format cyclonedx --omit dev > sbom-$(node -p "require('./package.json').version").cdx.json
```

(`npm sbom` exists from npm 9.5; check `npm sbom --help` on the CI image.) The SBOM is not committed; it is an artefact of a
release.

## When a dependency is compromised

Follow the breach runbook (`SAFETY-PRIVACY.md` §6): pin the last good version, rebuild with `npm ci`, rotate every secret
the build or runtime could read (`DATABASE.md` §4), review the deploy logs for the window, and record it in the work journal.
