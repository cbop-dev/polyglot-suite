# Cloudflare R2 Database Migration Report (Stage 1)

**Date:** 2026-12-09  
**Scope:** Stage 1 of the Cloudflare migration — offloading `sql.js-httpvfs` SQLite chunks (`*.db.*`) from GitHub Pages to Cloudflare R2 (`https://polyglot-db.texts.faith`).  
**Status:** **Completed & Verified** (Stage 2 — migrating the web app from GitHub Pages to Cloudflare Pages — deferred for later).

---

## 1. Summary

Previously, [`.github/workflows/deploy.yml`](../../.github/workflows/deploy.yml) downloaded ~1.85 GB of SQLite database chunks via `npm run pull:db` and bundled them into `dist/`, exceeding GitHub Pages' 1 GB deployment limit (~1.7 GB).

Stage 1 moves all database chunks (`polyglot.db.*` and `corpora/*/*.db.*`) to a Cloudflare R2 bucket served via Cloudflare's CDN at `https://polyglot-db.texts.faith`, while keeping `config.json` manifests in git and keeping the web app on GitHub Pages for now.

---

## 2. Infrastructure & DNS Changes

- **DNS (Porkbun → Cloudflare Free DNS):**
  - Migrated `texts.faith` nameservers from Porkbun to Cloudflare (domain registration remains at Porkbun).
  - Kept existing GitHub Pages CNAMEs (`study.texts.faith`, `study-test.texts.faith`) as **`DNS only` (grey cloud)** while hosted on GitHub Pages.
- **Cloudflare R2 Bucket (`polyglot-db`):**
  - Attached custom domain `polyglot-db.texts.faith` (**Proxied / orange cloud**).
  - Configured CORS policy allowing `GET` and `HEAD` from `https://study.texts.faith`, `https://study-test.texts.faith`, and `http://localhost:5000`, with `AllowedHeaders: ["Range"]` and `ExposeHeaders: ["Content-Range", "Content-Length", "Accept-Ranges"]`.
  - Created a scoped R2 API token (Object Read & Write for `polyglot-db` only) and configured `rclone` remote `r2-polyglot-db` (upgraded `rclone` from `v1.60.1-DEV` to resolve HTTP `501 NotImplemented` post-upload `HEAD` errors).
- **Uploaded Data (~1.8 GB total in R2, well under the 10 GB free tier):**
  - `bible/bible-data-v0.3.11/polyglot.db.00` … `polyglot.db.20`
  - `corpora/<corpusId>/<databaseVersion>/<corpusId>.db.*` for all 7 corpora (`af`, `clement`, `irenaeus`, `josephus`, `justin`, `origen`, `philo`)
  - Uploaded with `Cache-Control: public, max-age=31536000, immutable`.

---

## 3. Code & Workflow Changes

| File | Change |
| :--- | :--- |
| [`packages/db-vfs/src/types.ts`](../../packages/db-vfs/src/types.ts) | Added optional `cdnBasePath?: string` to `HttpVfsWorkerConfig`. |
| [`packages/db-vfs/src/worker.ts`](../../packages/db-vfs/src/worker.ts) | When `cdnBasePath` is provided to `createHttpVfsWorker`, fetches `configUrl`, rewrites `urlPrefix` to `${cdnBasePath}/${databaseVersion}/${urlPrefix}`, and initializes `createDbWorker` with `{ from: 'inline', config }`. Falls back to local `{ from: 'jsonconfig', configUrl }` when unset (`npm run dev`). |
| [`apps/polyglot-bible-reader/src/lib/services/dbWorker.ts`](../../apps/polyglot-bible-reader/src/lib/services/dbWorker.ts) | Reads `import.meta.env.VITE_DB_CDN_URL` and passes `cdnBasePath: "${cdnUrl}/bible"`. |
| [`apps/ancient-corpora-reader/src/lib/services/dbWorker.ts`](../../apps/ancient-corpora-reader/src/lib/services/dbWorker.ts) | Reads `import.meta.env.VITE_DB_CDN_URL` and passes `cdnBasePath: "${cdnUrl}/corpora/${corpusId}"`. |
| [`.github/workflows/deploy.yml`](../../.github/workflows/deploy.yml) | Removed `Cache Database Chunks` and `Fetch Database Chunks` (`npm run pull:db`); added `VITE_DB_CDN_URL: https://polyglot-db.texts.faith` to `npm run build:gh`. |
| [`scripts/status_db.js`](../../scripts/status_db.js) & [`package.json`](../../package.json) | Added `--r2` mode (`npm run status:db:r2`) to verify chunk presence, byte sizes, and HTTP `206` Range support on `polyglot-db.texts.faith` against local `config.json` manifests. |
| [`scripts/sync_db.js`](../../scripts/sync_db.js) & [`scripts/release_db.js`](../../scripts/release_db.js) | Added `publishAppToR2()` so `publish:db:*`, `push:db:*`, and `release:db:*` dual-publish to both Cloudflare R2 and GitHub Releases by default (with `--r2-only` and `--gh-only` flags), and warn when >2 versions exist in R2 for a DB. |

---

## 4. Verification Results

- **`npx vitest packages/db-vfs --run`**: 10/10 tests passed.
- **Script checks**: `node --check` passed on `scripts/status_db.js`, `scripts/sync_db.js`, and `scripts/release_db.js`; `node scripts/release_db.js bible patch --dry-run` succeeded.
- **Local preview (`VITE_DB_CDN_URL=https://polyglot-db.texts.faith npm run build:gh && npm run preview:gh`)**: Both Polyglot Bible Reader and Ancient Corpora Reader successfully fetched chunks from `https://polyglot-db.texts.faith/...`.
- **GitHub Pages test deployment**: Completed without `pull:db` and stayed under the 1 GB Pages limit.

---

## 5. Operations Quick Reference

- **Check R2 chunk health against `config.json`:**
  ```bash
  npm run status:db:r2
  ```
- **Check total R2 bucket usage (stay under 10 GB free tier):**
  ```bash
  rclone size r2-polyglot-db:polyglot-db
  ```
- **Release a new DB version (dual-publishes to R2 + GitHub Releases, bumps `config.json`, commits):**
  ```bash
  npm run release:db:bible patch
  ```
- **Prune old DB versions from R2** (recommended policy: keep latest 2 versions per DB—current production + previous/staging):
  ```bash
  rclone lsd r2-polyglot-db:polyglot-db/bible
  rclone purge r2-polyglot-db:polyglot-db/bible/<old-version>
  ```

---

## 6. Pending (Stage 2 — Deferred)

- Migrate web app hosting (`study-test.texts.faith` and `study.texts.faith`) from GitHub Pages to **Cloudflare Pages** (switch `study` and `study-test` DNS records to Cloudflare Pages Proxied CNAMEs and deploy `dist/` via `cloudflare/wrangler-action` or native Git integration).
