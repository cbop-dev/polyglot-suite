# Cloudflare Pages Migration Plan (Stage 3)

**Date:** 2026-12-10  
**Context:** Stage 1 (offloading `*.db.*` SQLite chunks to Cloudflare R2 at `https://polyglot-db.texts.faith`) is complete and verified (see [`docs/reports/CLOUDFLARE_R2_STAGE1_MIGRATION_REPORT.md`](../reports/CLOUDFLARE_R2_STAGE1_MIGRATION_REPORT.md)). This plan covers migrating the static web application hosting (`study-test.texts.faith` and `study.texts.faith`) from GitHub Pages to **Cloudflare Pages** using **Cloudflare Git Integration** with a zero-downtime cutover.

---

## 1. Architecture & Finalized Decisions

- **Deployment Model:** **Cloudflare Git Integration** connected to `cbop-dev/polyglot-suite` (`origin`):
  - **Production branch:** `gh-publish` → `https://study.texts.faith`
  - **Staging/Preview branch:** `staging` → `https://study-test.texts.faith` (retiring the separate `polyglot-suite-staging` / `test` repo after cutover)
  - **Trigger:** Cloudflare automatically builds and deploys whenever you push to `gh-publish`, `staging`, or open a PR. Running `npm run build:gh` locally only builds `dist/` for local testing (`npm run preview:gh`) and does not deploy.
- **Build output (`dist/`):** `npm run build:gh` (via [`scripts/build_gh.js`](../../scripts/build_gh.js)) runs `npm run build:www`, building all 4 SvelteKit apps with `@sveltejs/adapter-static` into `dist/`:
  - `/` — Portal (`apps/portal`, merged via [`apps/portal/scripts/copy_to_dist.js`](../../apps/portal/scripts/copy_to_dist.js))
  - `/bible` — Polyglot Bible Reader (`apps/polyglot-bible-reader`)
  - `/lexemes` — Biblical Lexeme Explorer (`apps/biblical-lexeme-explorer`)
  - `/corpora` — Ancient Corpora Reader (`apps/ancient-corpora-reader`)
- **External `synoptic-viewer` (`synopsis.texts.faith`):** In [`apps/portal/src/lib/portal.json`](../../apps/portal/src/lib/portal.json), `synoptic-viewer` is an external link to `https://synopsis.texts.faith` (hosted separately on GitHub Pages) and is not built by `npm run build:www`. Submodule checkout is therefore not required for Cloudflare builds, and the `synopsis` DNS record (`DNS only`) must remain **untouched**.
- **Database loading & asset size:** With `VITE_DB_CDN_URL=https://polyglot-db.texts.faith`, clean CI/Cloudflare builds contain only `config.json` manifests (no `*.db.*` chunks). The largest static asset is `dist/lexemes/data/lxx/concordance.json` (~11 MB), well under Cloudflare Pages' **25 MiB per-file limit**.

---

## 2. Migration Steps (Zero-Downtime Sequence)

### Step 2.1: Add Cloudflare Pages `_headers` (Optional but Recommended)
Create [`apps/portal/static/_headers`](../../apps/portal/static/_headers) so [`apps/portal/scripts/copy_to_dist.js`](../../apps/portal/scripts/copy_to_dist.js) copies it into `dist/_headers`:
- Set `Cache-Control: public, max-age=31536000, immutable` on `/_app/immutable/*`, `/bible/_app/immutable/*`, `/lexemes/_app/immutable/*`, and `/corpora/_app/immutable/*`.
- Set `Cache-Control: public, max-age=60, must-revalidate` on `/bible/db/config.json` and `/corpora/db/*/config.json` so DB version bumps on `polyglot-db.texts.faith` propagate immediately.
- Add baseline security headers (`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`).
- **Note on COOP/COEP:** Do **not** enable `Cross-Origin-Embedder-Policy: require-corp` unless `Cross-Origin-Resource-Policy: cross-origin` is also added on `polyglot-db.texts.faith`; `sql.js-httpvfs` does not currently require `SharedArrayBuffer`.

### Step 2.2: Create `staging` Branch & Connect Cloudflare Git Integration
1. Create and push the `staging` branch on `origin`:
   ```bash
   git checkout -b staging gh-publish
   git push -u origin staging
   ```
2. In **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**, authorize the Cloudflare Pages GitHub App on `cbop-dev/polyglot-suite`:
   - **Project name:** `polyglot-suite`
   - **Production branch:** `gh-publish`
   - **Build command:** `npm run build:gh`
   - **Build output directory:** `dist`
   - **Environment variables** (configure for both **Production** and **Preview**):
     - `VITE_DB_CDN_URL` = `https://polyglot-db.texts.faith`
     - `NODE_VERSION` = `24`
3. Under **Settings → Builds & deployments → Configure Preview deployments**, ensure `staging` (and PRs) are enabled.
4. Wait for both `gh-publish` (`https://<project>.pages.dev`) and `staging` (`https://staging.<project>.pages.dev`) builds to succeed.
   - *At this point, `study.texts.faith` and `study-test.texts.faith` are still live on GitHub Pages with zero changes.*

### Step 2.3: Cut Over Staging (`study-test.texts.faith`) First
1. In the Cloudflare Pages project → **Custom domains → Set up a custom domain**, add `study-test.texts.faith` (mapped to the `staging` branch).
2. In Cloudflare **DNS → Records**, **edit** the existing `study-test` CNAME record **in-place** (do not delete first):
   - Target: `<project>.pages.dev` (or `staging.<project>.pages.dev` as instructed by Pages)
   - Proxy status: **Proxied (orange cloud)**
3. Wait ~30–60 seconds for the Custom Domain status to become **Active** (SSL certificate issued).
4. Verify `https://study-test.texts.faith` end-to-end:
   - [ ] Portal (`/`), Bible (`/bible/`), Lexemes (`/lexemes/`), and Corpora (`/corpora/`) load over Cloudflare HTTPS (`cf-ray` header present).
   - [ ] DevTools → Network shows `https://polyglot-db.texts.faith/...` returning `206 Partial Content` with zero CORS errors.
   - [ ] [`apps/portal/static/404.html`](../../apps/portal/static/404.html) redirect fallback and legacy paths (`/fathers/`, `/josephus/`, `/philo/`) work.
   - [ ] `config.json` manifests return the expected `Cache-Control` headers.

### Step 2.4: Zero-Gap Cutover of Production (`study.texts.faith`)
1. **Keep GitHub Pages enabled** during cutover so visitors with cached DNS records continue hitting GitHub Pages seamlessly until their DNS TTL expires.
2. In Cloudflare Pages → **Custom domains → Set up a custom domain**, add `study.texts.faith` (Production).
3. In Cloudflare **DNS → Records**, **edit** the existing `study` CNAME record **in-place**:
   - Target: `<project>.pages.dev`
   - Proxy status: **Proxied (orange cloud)**
   - Verify **SSL/TLS → Overview** is **Full (strict)**.
4. Wait ~30–60 seconds for Custom Domain status **Active**, then repeat the verification checklist from Step 2.3 on `https://study.texts.faith`.

### Step 2.5: Post-Migration Cleanup (After DNS TTL Settles)
1. Wait ~15–30 minutes after Step 2.4 and confirm `curl -I https://study.texts.faith` returns `server: cloudflare` and `cf-ray`.
2. Disable GitHub Pages in `cbop-dev/polyglot-suite` **Settings → Pages** (Source: None) and in `polyglot-suite-staging` (optional: archive `polyglot-suite-staging` and remove the `test` git remote locally).
3. Remove [`.github/workflows/deploy.yml`](../../.github/workflows/deploy.yml) (or repurpose it into a CI check-only workflow running `npm test` / `check:*` on PRs).
4. *(Optional)* Alias `npm run build:gh` / [`scripts/build_gh.js`](../../scripts/build_gh.js) to `build:cf` / `build:static` in a follow-up cleanup.

---

## 3. Operational Notes & Rollback

- **Local builds vs. Direct Upload:** Locally, `static/db/*.db.*` files exist on disk, making `dist/` ~2.1 GB (with ~48 MB chunks that exceed Cloudflare Pages' 25 MiB limit). With Cloudflare Git Integration this is never an issue because `*.db.*` are gitignored, but avoid running manual `wrangler pages deploy dist` from a local `dist/` without stripping `*.db.*` first.
- **Instant DNS Rollback (~1–5 min):** While GitHub Pages is still enabled, editing the `study` CNAME in Cloudflare DNS back to `cbop-dev.github.io` (`DNS only` / grey cloud) immediately restores GitHub Pages.
- **Cloudflare Pages Deployment Rollback (~30 sec):** In **Cloudflare Dashboard → Pages → Deployments**, click **Rollback to this deployment** on any previous working build.
