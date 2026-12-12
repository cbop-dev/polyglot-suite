# Implementation Plan: Standardize Hebrew Bible on Open Scriptures (`morphhb`) & Remove `ETCBC/bhsa`

> [!NOTE]
> **Status:** Complete (Stages 1–5 Passed; Ready for User Publish) — Branch: `refactor/remove-bhs`  
> **Scope:** Monorepo-wide (`packages/data-pipeline`, `scripts/`, `apps/polyglot-bible-reader`, `apps/biblical-lexeme-explorer`, `packages/lemma-ui`, `packages/biblical-data`, docs & licenses)  
> **Supersedes / Extends:** [wlc_openscriptures_replacement_plan.md](file:///home/cbrannan/dev/2-tmp/polyglot-suite/docs/plans/wlc_openscriptures_replacement_plan.md) *(which deferred BLE)* and complements [wlc-strongs-problems-solution.md](file:///home/cbrannan/dev/2-tmp/polyglot-suite/docs/plans/wlc-strongs-problems-solution.md).  
> **Goal:** Make Open Scriptures `morphhb` + `HebrewLexicon` the single authoritative Hebrew Bible source across the entire monorepo, eliminate `bhs/lexemes.json` Strong's-collision corruption and `lemma_stats.lexeme_id` mismatches, remove `ETCBC/bhsa` (`CC BY-NC 4.0`) artifacts cleanly, and prepare clean gloss-backed data for reverse English gloss search.

---

## 0. Preliminary Decisions (Confirmed)

All 5 preliminary decisions were approved as recommended on 2026-12-12:

1. **Inseparable prefix tokens:** **Option A confirmed** — keep `morphhb` word-level compound morphology (`Prep-b | N-fsa`, `Art | N-mpa`).
2. **`LexicalIndex.xml` gloss sanitization:** **Yes confirmed** — strip editorial suffixes (e.g., `. Compare`, `. See also`, `. Cf.`) and add short glosses for the 5 bare prefixes (`ל`, `ב`, `מ`, `כ`, `ה`).
3. **Alias & route compatibility for `'bhs'` / `'BHS'`:** **Option A confirmed** — display `"WLC"` / `"WLC (Open Scriptures)"`, keep `'bhs'` / `'BHS'` as aliases and preserve BLE's `/bhs` route.
4. **Greek `lexeme_id` first-row-wins fix:** **Yes confirmed** — fix Greek linking in Stage 2 alongside Hebrew.
5. **BLE Hebrew ID space:** **Yes confirmed** — re-key BLE's numeric Hebrew manifest IDs to the new Open Scriptures master `lexemes.id` space.

---

## Stage 1: Complete `morphhb` Gloss Enrichment & Promote `WLCAdapter` (`corpus_id = "wlc"`)

**Objective:** Close the 576 missing `bdb` gloss gaps using `LexicalIndex.xml`, promote `WLCMorphHBAdapter` into `WLCAdapter`, and ensure `packages/data-pipeline` builds `wlc` exclusively from Open Scriptures `morphhb` + `HebrewLexicon`.

### Tasks
1. **Update [`oshb_lexicon.py`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/data-pipeline/adapters/oshb_lexicon.py):**
   - Add optional gloss sanitization (if Decision 2 = Yes) for editorial suffixes (e.g., `. Compare`) and fallback glosses for standalone prefixes (`ל`, `ב`, `מ`, `כ`, `ה`).
   - Expose a clean lookup method used by both `wlc.py` and Stage 2's `migrate_phase4_2_lexemes.py` so every `H`-prefixed key resolves consistently (preferring `aug == ""` or `aug == "a"`).
2. **Promote [`wlc_morphhb.py`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/data-pipeline/adapters/wlc_morphhb.py) → [`wlc.py`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/data-pipeline/adapters/wlc.py):**
   - Replace the ETCBC/BHSA implementation in `WLCAdapter` with `WLCMorphHBAdapter` (`corpus_id = "wlc"`).
   - Remove the temporary `wlc_morphhb.py` adapter (or keep a thin deprecation shim only until Stage 4 if needed).
3. **Update pipeline metadata & rebuild scripts:**
   - [`db_builder.py`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/data-pipeline/db_builder.py#L317-L349): Update the `wlc` corpus row (`short_title`: `"WLC (Open Scriptures)"`, `title`: `"Westminster Leningrad Codex (Open Scriptures morphhb)"`, `license`: `"Public Domain (Text) / CC BY 4.0 (Morphology & Lexicon)"`, `attribution`: `"OpenScriptures morphhb & HebrewLexicon"`, `aliases`: `"wlc,bhs,oshb,wlc-morphhb"` per Decision 3) and remove the separate `wlc-morphhb` corpus row / rebuild branch.
   - [`rebuild_hebrew.py`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/data-pipeline/rebuild_hebrew.py): Remove references to `hebrew_errata.json` and rebuild `wlc` directly from the new `WLCAdapter`.
   - [`lemma_indexer.py`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/data-pipeline/lemma_indexer.py#L27-L43): Remove redundant `wlc-morphhb` staging branch once `wlc` uses `morphhb`.
4. **Update [`validate.py`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/data-pipeline/validate.py#L184-L491):**
   - Update Gen 1:1 token-count / `H9003` assertions for word-level compound morphology (`Prep-b | N-fsa`).
   - Add assertions verifying:
     - `wlc` has 23,213 verses, ~8,636 distinct lemmas, and **no** `H9000`–`H9009` collisions.
     - `H3068` = `יהוה`, `H1121` = `בֵּן`, `H3808` = `לֹא`, `H4428` = `מֶ֫לֶךְ`, `H6213` = `עָשָׂה`, `H5921` = `עַל`.
     - TVTMS alignment at `PSA 51:1` (native MT `51:3`) still passes.

### Stage 1 Validation (Unit + Pipeline)
- **Unit tests (new/updated in `packages/data-pipeline/tests/` or pytest suite):**
  - `test_oshb_lexicon`: verify `H1254` → `"shape"`, `H5921` → `"above"`, `H2088` → `"this"`, `H3212` → `"go"`, editorial cleanup if enabled, and bare prefix fallbacks.
  - `test_wlc_adapter`: verify Gen 1:1 word-level tokens, compound morphology strings, TVTMS offset on Psalm 51:1, and Aramaic verses in Daniel 2:4.
- **Commands:**
  ```bash
  python3 packages/data-pipeline/build.py --build --validate
  pytest
  ```
- **Exit Criteria:** `validate.py` passes 100%, `pytest` green, and `text_units` / `lemma_stats` for `wlc` contain clean Open Scriptures data with 99.9%+ gloss coverage via `OSHBLexicon`.

---

## Stage 2: Re-seed Master `lexemes` Table & Fix `lexeme_id` Linking

**Objective:** Stop seeding master Hebrew `lexemes` from the corrupted `bhs/lexemes.json`, populate `wlc` in `lexemes` and `corpus_lemma_stats` cleanly from Open Scriptures, and eliminate the first-row-wins Strong's mismatch bug.

### Tasks
1. **Update [`migrate_phase4_2_lexemes.py`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/scripts/migrate_phase4_2_lexemes.py):**
   - **Hebrew catalog:** Seed `lexemes WHERE language = 'hebrew'` from `wlc` `lemma_stats` + [`OSHBLexicon`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/data-pipeline/adapters/oshb_lexicon.py) (`LexicalIndex.xml`) instead of `apps/biblical-lexeme-explorer/static/data/bhs/lexemes.json`.
   - **Deterministic `lexeme_id` linking:** Replace first-row-wins `strongs_id` lookups with ranked matching:
     1. Exact `(strongs_id, lemma)`
     2. Normalized `(strongs_id, lemma_clean)` (stripping niqqud/cantillation for Hebrew; accents/final-sigma for Greek)
     3. Highest-frequency row in `lexemes` for that `strongs_id`
   - **Hebrew `wlc` linking:** Ensure **100%** of `wlc` `lemma_stats` rows link to a valid `lexemes.id` and register in `corpus_lemma_stats` (`corpus_id = 'wlc'`).
   - **Greek fix (if Decision 4 = Yes):** Apply the same ranked `(strongs_id, normalized_lemma)` linking for `ognt`, `sblgnt`, and `swete_lxx`, eliminating inflected-form mismatches (`G3588` → `τού`, `G846` → `αὐτής`, etc.).
   - **Strict post-migration invariant check:** Assert that no Hebrew `strongs_id` maps to >1 unrelated lemma, and log any residual normalized `display_lemma != lexemes.lemma` mismatches across all corpora.
2. **Update [`audit_lemma_inventory.py`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/scripts/audit_lemma_inventory.py):**
   - Ensure audit scripts reflect `wlc` as Open Scriptures and drop stale `wlc-morphhb` expectations.

### Stage 2 Validation (Unit + DB Integrity)
- **Automated DB integrity script / pytest check:**
  - Verify `wlc` has `0` NULL `lexeme_id`s in `lemma_stats`, `0` dangling FKs, and `0` duplicate Hebrew `strongs_id` collisions.
  - Spot-check top 20 `wlc` lemmas joined to `lexemes` (`H853`, `H3068`, `H5921`, `H413`, `H834`, `H3605`, `H559`, `H3808`, `H1121`, `H3588`, `H1961`, `H6213`, `H430`, `H4428`): 100% matching lemma & English gloss.
  - *(If Decision 4 = Yes)* Verify `ognt`, `sblgnt`, and `swete_lxx` link `G3588` → `ὁ`, `G846` → `αὐτός`, `G3956` → `πᾶς`.
- **Commands:**
  ```bash
  python3 scripts/migrate_phase4_2_lexemes.py
  python3 scripts/audit_lemma_inventory.py
  pytest
  ```
- **Exit Criteria:** Zero corrupted Hebrew `lexeme_id` / gloss joins, zero NULL `lexeme_id` on `wlc`, and `corpus_lemma_stats` populated for `wlc`.

---

## Stage 3: Build Open Scriptures Exporter & Migrate `biblical-lexeme-explorer` (BLE)

**Objective:** Regenerate all 5 static JSON manifests under `apps/biblical-lexeme-explorer/static/data/bhs/` (~18 MB) from the clean Open Scriptures `wlc` data in `polyglot-working.sqlite3`, and remove BLE's dependency on `apply-hebrew-errata.js` and hardcoded ETCBC node IDs.

### Tasks
1. **Create BLE Hebrew Open Scriptures exporter** (or extend [`export_ble_manifests.py`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/scripts/export_ble_manifests.py) with a clean `export_wlc_ble_manifests()` path):
   Generate all 5 files under `apps/biblical-lexeme-explorer/static/data/bhs/` matching existing BLE schemas:
   - `lexemes.json`: `{ id, lemma, gloss, pos, total, beta, plain, strongs }` using master `lexemes.id`, sanitized `OSHBLexicon` glosses, OSHB → BLE 14-value `posDict` integer enum, generated `beta` (betacode) and `plain` (consonantal form).
   - `books.json`: 39 canonical OT books, deterministic book/chapter node IDs (or standard hub IDs), and word counts recounted from Open Scriptures tokens.
   - `sections.json`: per-chapter `{ words, lex: { lexeme_id: count } }`.
   - `concordance.json`: per-lexeme `{ total, bookcounts: { book_id: count } }`.
   - `verses.json` (+ `books/` per-book shards if consumed by BLE text views).
   - **Important:** Fix the fallback bug in [`export_ble_manifests.py`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/scripts/export_ble_manifests.py#L159) (`strongs_val = m.get("strongs") or old_v.get("strongs") or ""`) so stale `bhs/lexemes.json` values can never leak back in.
2. **Update [`bhsDataset.js`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/apps/biblical-lexeme-explorer/src/lib/bhs/bhsDataset.js):**
   - Replace hardcoded ETCBC `books` / `chapters` node ID maps (or load dynamically from `books.json`) so they match the generated manifests.
   - Update `BhsLexes` (`bhsLexes3.1.json`) or replace its import with the generated `lexemes.json`.
3. **Remove `prebuild*` errata hooks in [`apps/biblical-lexeme-explorer/package.json`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/apps/biblical-lexeme-explorer/package.json#L8-L10):**
   - Remove `node scripts/apply-hebrew-errata.js` from `prebuild`, `prebuild:www`, and `prebuild:node` so builds never re-patch ETCBC errata onto Open Scriptures data.
4. **Update BLE UI labels & docs:**
   - Update Hebrew dataset display titles from `"BHS (ETCBC)"` / `"ETCBC"` → `"WLC (Open Scriptures)"` across BLE routes, `TopNavBar.svelte`, `Footer.svelte`, `src/routes/sources-and-licenses/+page.svelte`, `LICENSES.md`, and `README.md`.
   - Keep `/bhs` route working as an alias (if Decision 3 = Option A).
5. **Update BLE unit & E2E tests:**
   - Update fixtures/assertions for Open Scriptures IDs and word-level counts in:
     - `apps/biblical-lexeme-explorer/tests/bhs.test.js`
     - `apps/biblical-lexeme-explorer/tests/vocabEngine.test.js`
     - `apps/biblical-lexeme-explorer/tests/lemmaModal.test.js`
     - `apps/biblical-lexeme-explorer/tests/selectBooksChaps.test.js`
     - `apps/biblical-lexeme-explorer/e2e/wordCloud.test.js`
   - Add assertions verifying `H3068` (`יהוה`), `H1121` (`בֵּן`), `H5921` (`עַל`), and `H1254` (`בָּרָא`) resolve to accurate lemmas, Strong's IDs, and BDB entries.

### Stage 3 Validation (Unit + E2E + Build)
- **Commands:**
  ```bash
  python3 scripts/export_ble_manifests.py
  npm run check:lexeme
  npm run test:lexeme
  npm run build:lexeme
  ```
- **Manual/E2E spot-checks:**
  - Open `/bhs` and `/bhs/search`: verify search by Hebrew, plain consonants, and betacode works.
  - Open lemma modals for `יהוה` (`H3068`), `בֵּן` (`H1121`), `עַל` (`H5921`), `בָּרָא` (`H1254`): verify gloss, count, concordance book distribution, and BDB popup all match.

---

## Stage 4: Cut Over `polyglot-bible-reader` (PBR), Shared Packages, & Re-Chunk DB

**Objective:** Make Open Scriptures `WLC` the default Hebrew version in PBR, collapse the temporary dual-Hebrew staging UI back to a single clean Hebrew corpus (`wlc`), update shared packages, regenerate all derived static assets, and re-chunk the SQLite DB.

### Tasks
1. **Update PBR defaults & presets (preserving `'bhs'` alias per Decision 3):**
   - [`readerState.svelte.ts`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/apps/polyglot-bible-reader/src/lib/stores/readerState.svelte.ts#L92-L96): change default `selectedVersion` and `versionGrid` from `'BHS'` → `'WLC'`, and remove `'wlc-morphhb'` special cases (line `1595`).
   - [`gridPresetsData.ts`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/apps/polyglot-bible-reader/src/lib/config/gridPresetsData.ts#L8-L34): update `'BHS'` → `'WLC'`.
   - [`LemmaSearchPanel.svelte`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/apps/polyglot-bible-reader/src/lib/components/search/LemmaSearchPanel.svelte#L23-L24): collapse the two Hebrew entries into one `{ id: 'wlc', label: 'WLC (Open Scriptures)', lang: 'hebrew', defaultVersion: 'WLC' }` (and update line `104` default column version `'BHS'` → `'WLC'`).
   - [`dbClient.ts`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/apps/polyglot-bible-reader/src/lib/services/dbClient.ts#L844-L1431), [`lemmaSearchService.ts`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/apps/polyglot-bible-reader/src/lib/services/lemmaSearchService.ts#L20-L75), and [`highlightStore.svelte.ts`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/apps/polyglot-bible-reader/src/lib/stores/highlightStore.svelte.ts#L103): remove redundant `'wlc-morphhb'` union/branch checks while ensuring `resolveCorpusId` / `resolveSearchCorpus` still alias `'bhs'`, `'wlc-morphhb'`, `'oshb'` → `'wlc'`.
   - [`navigation.ts`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/apps/polyglot-bible-reader/src/lib/utils/navigation.ts#L24-L63): map `'wlc'` cleanly to BLE's `/bhs` route (or renamed route).
2. **Update shared packages:**
   - [`packages/lemma-ui/src/components/LemmaInfo.svelte`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/lemma-ui/src/components/LemmaInfo.svelte#L91-L926) & [`BDBEntry.svelte`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/lemma-ui/src/components/BDBEntry.svelte#L33-L161): update default display labels/hints where `'BHS'` is hardcoded (while keeping `'bhs'` accepted).
   - [`packages/bible/src/corpora.generated.ts`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/bible/src/corpora.generated.ts) & [`canonicalBooks.generated.ts`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/bible/src/canonicalBooks.generated.ts): regenerate via `generate_canonical_books.py`.
3. **Update [`export_lemma_search_json.py`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/data-pipeline/export_lemma_search_json.py#L26):**
   - Remove `"wlc-morphhb"` from `CORPORA` and delete `apps/polyglot-bible-reader/static/data/lemmas/wlc-morphhb.json`.
   - Regenerate `apps/polyglot-bible-reader/static/data/lemmas/wlc.json` (ready for the subsequent reverse English gloss lookup feature).
4. **Update PBR unit & E2E tests:**
   - Unit tests: `dbClient.test.ts`, `lemmaSearchService.test.ts`, `readerState.svelte.test.ts`, `lex-stats.test.ts`, `canonicalBooks.test.ts`, `navigation.test.ts`.
   - E2E tests: `tests/wlc-oshb.e2e.ts` (update to test default `WLC` and verify `'bhs'` URL alias redirects/resolves cleanly), `tests/url-params.e2e.ts`.
   - Verify clicking `בְּרֵאשִׁית`, `בָּרָא`, `אֱלֹהִים`, `יְהוָה`, `עַל` in Gen 1:1 / Gen 2:4 opens the Lemma Modal with accurate **BDB** Hebrew gloss/definition (never LSJ Greek).
5. **Re-chunk SQLite DB:**
   - Run `npm run chunk:db` and verify `npm run status:db` (do **not** publish until Stage 5 sign-off).

### Stage 4 Validation (Unit + E2E + Build)
- **Commands:**
  ```bash
  python3 packages/data-pipeline/generate_canonical_books.py
  python3 packages/data-pipeline/export_lemma_search_json.py
  npm run chunk:db
  npm run test:packages
  npm run check:bible
  npm run test:bible
  npm run build:bible
  ```
- **Exit Criteria:** All package tests, PBR unit tests, PBR Playwright E2E tests, and static/node builds pass; `'BHS'` URL alias loads Open Scriptures `WLC` without errors; Lemma Modal displays clean Hebrew glosses & BDB definitions.

---

## Stage 5: Remove `ETCBC/bhsa` Artifacts, Update Licenses, & Final Release Gate

**Objective:** Permanently delete all `ETCBC/bhsa` (`CC BY-NC 4.0`) data, errata, and staging files, verify zero lingering runtime references, update license/attribution docs, and prepare for DB publish/deploy.

### Tasks
1. **Delete `ETCBC/bhsa` data & errata artifacts:**
   - `packages/data-pipeline/data/bhs.tar.gz`
   - `packages/data-pipeline/data/bhs/`
   - `packages/data-pipeline/data/wlc-etcbc_errata.json`
   - `packages/data-pipeline/cache/BHS_morphology_with_prs.csv`
   - `apps/biblical-lexeme-explorer/scripts/apply-hebrew-errata.js`
   - `apps/biblical-lexeme-explorer/scripts/hebrew_errata.json`
   - `apps/polyglot-bible-reader/static/data/lemmas/wlc-morphhb.json` (if not already removed in Stage 4)
   - Remove `"bhs_morph"` (`eliranwong/BHS-morphology`) from [`packages/data-pipeline/config.py`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/data-pipeline/config.py).
2. **Audit remaining references across the monorepo:**
   - Search for `etcbc`, `ETCBC`, `bhsa`, `BHSA`, `bhs.tar.gz`, `wlc-etcbc_errata`, `apply-hebrew-errata`, and `wlc-morphhb` in code/configs/scripts (allowing only historical docs/plans and intentional `'bhs'` backwards-compat aliases).
3. **Update license & attribution documentation:**
   - Remove `BHS (ETCBC)` (`CC BY-NC 4.0`) entries and confirm **Open Scriptures `morphhb` & `HebrewLexicon`** (`Public Domain` text / `CC BY 4.0` annotations) attribution in:
     - [apps/polyglot-bible-reader/LICENSES.md](file:///home/cbrannan/dev/2-tmp/polyglot-suite/apps/polyglot-bible-reader/LICENSES.md)
     - [apps/polyglot-bible-reader/README.md](file:///home/cbrannan/dev/2-tmp/polyglot-suite/apps/polyglot-bible-reader/README.md)
     - [apps/polyglot-bible-reader/src/routes/sources-and-licenses/+page.svelte](file:///home/cbrannan/dev/2-tmp/polyglot-suite/apps/polyglot-bible-reader/src/routes/sources-and-licenses/+page.svelte)
     - [apps/biblical-lexeme-explorer/LICENSES.md](file:///home/cbrannan/dev/2-tmp/polyglot-suite/apps/biblical-lexeme-explorer/LICENSES.md)
     - [apps/biblical-lexeme-explorer/README.md](file:///home/cbrannan/dev/2-tmp/polyglot-suite/apps/biblical-lexeme-explorer/README.md)
     - [apps/biblical-lexeme-explorer/src/routes/sources-and-licenses/+page.svelte](file:///home/cbrannan/dev/2-tmp/polyglot-suite/apps/biblical-lexeme-explorer/src/routes/sources-and-licenses/+page.svelte)
4. **Full clean-room rebuild & verification:**
   - Rebuild the DB from scratch without `bhs.tar.gz` present to guarantee zero hidden runtime dependency on ETCBC files.

### Stage 5 Validation (Full Monorepo Gate)
- **Commands:**
  ```bash
  npm run data:all
  pytest
  npm run test:packages
  npm run test
  npm run build:www
  npm run status:db
  ```
- **Publish (only after all checks above are green & explicitly approved):**
  ```bash
  npm run publish:db:bible
  ```
- **Exit Criteria:** Full clean build succeeds with all ETCBC artifacts deleted, zero `CC BY-NC 4.0` Hebrew entries remain in active license docs, and all Python, Vitest, and Playwright suites pass.

---

## Follow-Up (Out of Scope for This Plan)
Once Stage 5 is complete, return to the **Reverse Lemma Search** thread to add English glosses to `static/data/lemmas/*.json` and implement the checkbox-driven reverse gloss lookup in `LemmaSearchPanel.svelte` on top of the clean Open Scriptures Hebrew catalog.
