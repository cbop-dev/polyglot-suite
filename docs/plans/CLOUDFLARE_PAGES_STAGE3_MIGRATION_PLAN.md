# Cloudflare Workers Static Assets Migration Plan (Stage 3)

**Date:** 2026-12-10  
**Status:** **Completed** (Production & Staging live on Cloudflare; `study-test.texts.faith` GitHub Pages staging kept intact)  
**Context:** Stage 1 (offloading `*.db.*` SQLite chunks to Cloudflare R2 at `https://polyglot-db.texts.faith`) was completed previously (see [`docs/reports/CLOUDFLARE_R2_STAGE1_MIGRATION_REPORT.md`](../reports/CLOUDFLARE_R2_STAGE1_MIGRATION_REPORT.md)). Stage 3 migrated static web app hosting for `study.texts.faith` from GitHub Pages to Cloudflare's unified **Workers Static Assets** + **Workers Builds** platform (formerly separate Cloudflare Pages) with zero downtime.

---

## 1. Final Architecture & Deployed Topology

| Environment | Source | Hosting | URL |
| :--- | :--- | :--- | :--- |
| **Production** | `origin` (`gh-publish`) | Cloudflare Workers (`polyglot-suite`) | `https://study.texts.faith` (`https://polyglot-suite.ban33man-dev.workers.dev`) |
| **Cloudflare Staging** | `origin` (`staging`) | Cloudflare Workers (`polyglot-suite` preview) | `https://staging.study.texts.faith` (`https://staging-polyglot-suite.ban33man-dev.workers.dev`) |
| **GH Pages Staging (Retained)** | `test` (`gh-publish`) | GitHub Pages (`cbop-dev/polyglot-suite-staging`) | `https://study-test.texts.faith` (`DNS only`) |
| **Synoptic Viewer (External)** | Separate repo | GitHub Pages | `https://synopsis.texts.faith` (`DNS only`, untouched) |

- **Build & Deploy Pipeline:** Cloudflare **Workers Builds** (Git integration on `cbop-dev/polyglot-suite`) runs `npm run build:gh` (via [`scripts/build_gh.js`](../../scripts/build_gh.js)) and deploys `./dist` via `npx wrangler deploy`, with `VITE_DB_CDN_URL=https://polyglot-db.texts.faith` and `NODE_VERSION=24`.
- **Auto-build scoping:** Disabled auto-builds for arbitrary branches so pushes to `main` or feature branches do not trigger unnecessary builds.
- **Database loading & asset size:** Clean Cloudflare builds contain only `config.json` manifests (no `*.db.*` chunks). The largest static asset is `dist/lexemes/data/lxx/concordance.json` (~11 MB), well under the 25 MiB limit.

---

## 2. Completed Changes

### 2.1 Repository Cleanup & Configuration
- **Removed `apps/synoptic-viewer` submodule:** `synoptic-viewer` is an external app in [`apps/portal/src/lib/portal.json`](../../apps/portal/src/lib/portal.json) (`https://synopsis.texts.faith`) and is not built by `npm run build:www`. Removed the submodule and updated [`README.md`](../../README.md) and [`docs/monorepo-architecture.md`](../monorepo-architecture.md).
- **Added [`wrangler.jsonc`](../../wrangler.jsonc):** Configured Worker name `"polyglot-suite"`, `"compatibility_date": "2026-12-10"`, `"assets": { "directory": "./dist" }`, and `"previews": {}`.
- **Added [`apps/portal/static/_headers`](../../apps/portal/static/_headers):** Copied to `dist/_headers` by [`apps/portal/scripts/copy_to_dist.js`](../../apps/portal/scripts/copy_to_dist.js) with:
  - Baseline security headers (`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: SAMEORIGIN`)
  - `X-Robots-Tag: noindex` on `https://*.workers.dev/*`
  - `Cache-Control: public, max-age=31536000, immutable` on `/_app/immutable/*`, `/bible/_app/immutable/*`, `/lexemes/_app/immutable/*`, and `/corpora/_app/immutable/*`
  - `Cache-Control: public, max-age=60, must-revalidate` on `/bible/db/config.json` and `/corpora/db/*/config.json`
- **Switched [`.github/workflows/deploy.yml`](../../.github/workflows/deploy.yml) to manual-only (`workflow_dispatch`):** Removed the `push: branches: [gh-publish]` trigger so GitHub Actions does not fail on `origin/gh-publish` pushes while GitHub Pages is disabled, while keeping the workflow available for manual fallback.
- **Created `staging` branch:** Pushed `staging` to `origin` alongside `gh-publish` and `main`.

### 2.2 Cloudflare Workers & DNS Cutover
- Connected `cbop-dev/polyglot-suite` to Cloudflare Workers Builds (`polyglot-suite`).
- Deployed production (`gh-publish`) to `https://study.texts.faith` and staging (`staging`) to `https://staging.study.texts.faith` with zero-downtime DNS cutover.
- Disabled GitHub Pages on `cbop-dev/polyglot-suite` (`study.texts.faith`), while keeping `cbop-dev/polyglot-suite-staging` (`study-test.texts.faith`) intact on GitHub Pages.

---

## 3. Remaining Follow-Ups & Operational Notes

- **R2 CORS (`polyglot-db`):** Ensure `https://staging.study.texts.faith` (and any needed `workers.dev` preview origins, without trailing slashes) is included in `AllowedOrigins` on the `polyglot-db` R2 bucket.
- **GitHub Actions workflow:** [`.github/workflows/deploy.yml`](../../.github/workflows/deploy.yml) on `origin` is now manual-only (`workflow_dispatch`). Keep `push: [gh-publish]` intact on `polyglot-suite-staging` while `study-test.texts.faith` remains on GitHub Pages.
- **Local builds vs. CLI deploy:** Locally, `static/db/*.db.*` files exist on disk (~2.1 GB total in `dist/` with ~48 MB chunks). Never run `npx wrangler deploy` from a dirty local `dist/` without stripping `*.db.*` first.
- **Rollback:** In **Cloudflare Dashboard → Workers & Pages → `polyglot-suite` → Deployments**, you can roll back to any previous deployment version in seconds.
