# CDN Feasibility Report for `polyglot-suite` Database Hosting

**Date:** 2026-12-09  
**Context:** GitHub Pages 1 GB deployment limit exceeded (~1.7–1.85 GB total DB chunks across `polyglot-bible-reader` and `ancient-corpora-reader`)  
**Domains:** `texts.faith` (Porkbun registrar & DNS), `study.texts.faith` (production), `study-test.texts.faith` (staging)

---

## 1. Why the Current Setup Hits the 1 GB GitHub Pages Limit

In [`.github/workflows/deploy.yml`](../../.github/workflows/deploy.yml), the build job runs `npm run pull:db` to download all database chunks from GitHub Releases into `static/db/`:

- `apps/polyglot-bible-reader/static/db/`: ~994 MB (`polyglot.db.00`–`polyglot.db.20` + `config.json`)
- `apps/ancient-corpora-reader/static/db/`: ~857 MB across 7 corpora (`af`, `clement`, `irenaeus`, `josephus`, `justin`, `origen`, `philo`)

`npm run build:gh` then copies `static/db/**` into `dist/`, and `actions/upload-pages-artifact@v5` attempts to upload the entire bundle to GitHub Pages, which enforces a 1 GB site/artifact limit.

Because both apps query SQLite via `sql.js-httpvfs` ([`createHttpVfsWorker`](../../packages/db-vfs/src/worker.ts)), the database chunks do **not** need to be co-located with the GitHub Pages artifact. Moving the `*.db.*` chunks to an external CDN shrinks `dist/` to only the static web assets (well under 100 MB) and removes the `pull:db` step from GitHub Actions.

---

## 2. Technical Requirements for `sql.js-httpvfs` + External CDN

Any CDN hosting these chunks for `study.texts.faith` / `study-test.texts.faith` must satisfy four requirements:

1. **HTTP Range Requests (`206 Partial Content`)**: `sql.js-httpvfs` fetches 4 KB (`requestChunkSize: 4096` in [`apps/polyglot-bible-reader/static/db/config.json`](../../apps/polyglot-bible-reader/static/db/config.json)) or 16 KB (`requestChunkSize: 16384` in [`apps/ancient-corpora-reader/static/db/af/config.json`](../../apps/ancient-corpora-reader/static/db/af/config.json)) byte slices. The CDN must honor `Range: bytes=...` and return `206 Partial Content` with `Accept-Ranges: bytes` and `Content-Range`.
2. **Cross-Origin Resource Sharing (CORS)**: Because the app origin (`https://study.texts.faith` or `https://study-test.texts.faith`) differs from the CDN origin (e.g., `https://db.texts.faith`), browsers send a CORS preflight (`OPTIONS`) for requests carrying a `Range` header. The CDN must return:
   - `Access-Control-Allow-Origin: *` (or explicitly `https://study.texts.faith` and `https://study-test.texts.faith`)
   - `Access-Control-Allow-Headers: Range`
   - `Access-Control-Expose-Headers: Content-Range, Content-Length, Accept-Ranges`
   - `Access-Control-Allow-Methods: GET, HEAD, OPTIONS`
3. **No On-the-Fly Compression**: Automatic gzip/brotli compression on `.db.*` files breaks byte-offset calculations or causes the CDN to strip `Range` headers. Binary `.db.*` files must be served uncompressed (`Content-Encoding: identity`).
4. **Why Not Point `sql.js-httpvfs` Directly at GitHub Releases?**: GitHub Release asset URLs `302`-redirect to `objects.githubusercontent.com`, which does not provide permissive CORS headers for browser `Range` preflights.

---

## 3. CDN Options Comparison

| Option | Cost (for ~1.85–4 GB) | Porkbun DNS Impact | Range + CORS Support | Verdict |
| :--- | :--- | :--- | :--- | :--- |
| **1. Cloudflare R2 + Cloudflare CDN** | **$0/mo** (Free tier: 10 GB storage, 10M Class B reads/mo, **$0 egress**) | **Requires moving DNS nameservers** from Porkbun to Cloudflare (domain registration stays at Porkbun) | Native `206` Range + built-in R2 CORS policy JSON | **Best overall (free, zero egress)** |
| **2. Bunny Storage + Bunny Pull Zone** | **~$1.00/mo** ($1/mo minimum; storage $0.01/GB, egress $0.01/GB) | **None** — keep Porkbun DNS, just add a `CNAME` (`db.texts.faith -> *.b-cdn.net`) | Native `206` Range + 1-click CORS / Edge Rules | **Best if keeping Porkbun DNS** |
| **3. Bunny Pull Zone in front of GitHub Releases** | **~$1.00/mo** | **None** — `CNAME` in Porkbun | Supports `206` + CORS, but origin-pulling through GH `302` redirects is slower on cache misses and more fragile | **Viable, but Storage + CDN is cleaner** |
| **4. Backblaze B2 + Cloudflare** | ~$0/mo (10 GB free) | Requires Cloudflare DNS + Transform Rules to fix B2 headers | Requires manual header/CORS rules in Cloudflare | **Not recommended** (more complex than R2) |

### Key Tradeoff: Cloudflare R2 vs. Bunny.net

- **Cloudflare R2** is completely free for this scale (10 GB storage covers multiple versions of the ~1.85 GB dataset, and $0 egress means traffic spikes never cost money). The only catch is that attaching a custom domain like `db.texts.faith` to R2 requires delegating `texts.faith` DNS from Porkbun to Cloudflare's free DNS (domain registration stays at Porkbun; existing `study`, `study-test`, and any root/mail records are copied into Cloudflare). *(Note: R2's default `pub-*.r2.dev` URL works without changing DNS, but Cloudflare rate-limits it and discourages it for production.)*
- **Bunny.net** keeps DNS 100% on Porkbun (just one `CNAME` record for `db.texts.faith`) for a $1/month minimum, which covers ~100 GB/month of egress.

---

## 4. Assessment Against Key Factors

### 4.1 Simplicity of Initial Migration
**Very simple** — minimal code changes are needed in `polyglot-suite`:

- **Code changes**:
  - In [`apps/polyglot-bible-reader/src/lib/services/dbWorker.ts`](../../apps/polyglot-bible-reader/src/lib/services/dbWorker.ts) and [`apps/ancient-corpora-reader/src/lib/services/dbWorker.ts`](../../apps/ancient-corpora-reader/src/lib/services/dbWorker.ts) (or centrally in [`createHttpVfsWorker`](../../packages/db-vfs/src/worker.ts)), support an optional build-time env var such as `PUBLIC_DB_CDN_URL` (e.g., `https://db.texts.faith`).
  - Keep `static/db/config.json` (and `static/db/<corpus>/config.json`) in git as the version manifest. When `PUBLIC_DB_CDN_URL` is set, fetch the local `config.json`, rewrite `urlPrefix` to `${PUBLIC_DB_CDN_URL}/${app}/${config.databaseVersion}/${config.urlPrefix}`, and pass `{ from: 'inline', config }` to `createDbWorker`. When unset (local dev), it falls back to local `static/db/` unchanged.
  - Note: [`scripts/build_gh.js`](../../scripts/build_gh.js) currently strips all `PUBLIC_*` env vars before running `build:www`—allowlist `PUBLIC_DB_CDN_URL` so GitHub Actions can inject it.
- **CI changes** ([`.github/workflows/deploy.yml`](../../.github/workflows/deploy.yml)):
  - Remove the `Cache Database Chunks` and `Fetch Database Chunks` (`npm run pull:db`) steps. Because `**/static/db/*.db.*` is already in [`.gitignore`](../../.gitignore), `dist/` will automatically exclude the ~1.85 GB of chunks.

### 4.2 Smoothness of Initial Migration
**High smoothness / zero downtime** when executed in order:

1. Provision the bucket/storage zone (R2 or Bunny) and configure CORS + `Cache-Control: public, max-age=31536000, immutable`.
2. Upload the current `*.db.*` chunks into versioned paths (e.g., `/bible/bible-data-v0.3.11/polyglot.db.00`..`20` and `/corpora/af/corpora-af-db-v1.3.1/af.db.00`..).
3. Verify with `curl -I -X OPTIONS` (CORS preflight) and `curl -H "Origin: https://study-test.texts.faith" -H "Range: bytes=0-4095"` (`206 Partial Content` + `Access-Control-*` headers) before touching production.
4. Keep existing GitHub Releases intact as a cold backup.

### 4.3 Simplicity of Maintenance / DB Updates
**Simpler and faster than GitHub Releases**, or compatible with the existing workflow:

- [`scripts/sync_db.js`](../../scripts/sync_db.js) and [`scripts/release_db.js`](../../scripts/release_db.js) already manage chunks by `databaseVersion` tag.
- **Option A (Direct upload from `sync_db.js` / `release_db.js`)**: Add an upload target (e.g., `rclone copy` or S3 SDK for R2, or HTTP PUT / `rclone` for Bunny Storage) to `scripts/sync_db.js` so `npm run release:db:bible` pushes directly to `/bible/<databaseVersion>/`.
- **Option B (GitHub Action on release)**: Keep `npm run release:db:*` uploading to GitHub Releases, and trigger a small GitHub Action on `release: published` that syncs the release assets to R2/Bunny.
- **Zero cache-purge pain**: Because each DB version lives under `/<app>/<databaseVersion>/...`, old and new versions coexist side by side without cache invalidation issues. Old versions can be pruned periodically.

### 4.4 Staging Workflow (`study-test.texts.faith` before `study.texts.faith`)
Using **versioned paths on the CDN** makes staging clean and safe with a single bucket:

1. **CORS**: Allow both `https://study-test.texts.faith` and `https://study.texts.faith` in the CDN CORS policy.
2. **Upload new DB version**: Publish e.g. `bible-data-v0.3.12` to `/bible/bible-data-v0.3.12/` on the CDN. Production (`study.texts.faith`) is completely unaffected because its deployed `config.json` still points to `bible-data-v0.3.11`.
3. **Test on staging (`study-test.texts.faith`)**:
   - Update `apps/polyglot-bible-reader/static/db/config.json` on the staging branch, build with `PUBLIC_DB_CDN_URL=https://db.texts.faith`, and deploy to `study-test.texts.faith`.
   - Verify in browser DevTools Network tab: `206 Partial Content` responses, `Access-Control-Allow-Origin` present, no `Content-Encoding: gzip`, and normal query latency.
   - *(Optional isolation)*: To test CDN infrastructure/CORS changes without touching production's CDN config, create a second R2 bucket or Bunny Pull Zone mapped to `db-staging.texts.faith` and inject `PUBLIC_DB_CDN_URL=https://db-staging.texts.faith` for staging builds.
4. **Promote to production (`study.texts.faith`)**: Merge/push the updated `config.json` to `gh-publish` (which builds with `PUBLIC_DB_CDN_URL=https://db.texts.faith` and deploys to `study.texts.faith`).

---

## 5. Recommendation

- **Choose Cloudflare R2 (`db.texts.faith`)** if you are comfortable pointing `texts.faith`'s nameservers from Porkbun to Cloudflare (registration stays at Porkbun) for $0/month hosting, $0 egress, and native S3/`rclone` tooling.
- **Choose Bunny Storage + Bunny Pull Zone (`db.texts.faith`)** if you want to keep DNS 100% inside Porkbun with a single `CNAME` record and are comfortable with the ~$1/month minimum.
