# PBR Lookup Efficiency Refactoring Plan

**Date:** 2026-12-07  
**Scope:** `apps/polyglot-bible-reader`, `packages/data-pipeline`, `packages/bible`  
**Status:** Draft for review

---

## 1. Problem Summary & Baseline Measurements

Opening a custom-refs URL with two passages across three versions:
`?version=OpenGNT&refs=Ephesians+1%3A3-6%2C+11-12%0ALuke+1%3A26-38&grid=OpenGNT%2CVulgate%7CWEB%7E2x1%2C*&meditate=1&highlights=...`
triggers **135 synchronous HTTP Range requests (2,732.0 KiB)** to `polyglot.db.*` via `sql.js-httpvfs`, before counting app assets (`sql-wasm.wasm`, `sqlite.worker.js`, `config.json`, HTML/JS/CSS, or unbundled Vite dev modules).

Because [`worker.ts`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/db-vfs/src/worker.ts#L37-L46) serializes all queries and `sql.js-httpvfs` (`LazyUint8Array.doXHR`) issues **synchronous `XMLHttpRequest` (`async = false`)** calls inside the Web Worker, all 135 Range requests execute strictly sequentially with zero parallelism. On a ~75–100 ms RTT connection, this adds **~10–13.5 seconds** of pure round-trip latency on production.

### Measured `sql.js-httpvfs` Breakdown (Baseline)

| Step | Query / Action | XHRs | Bytes | Notes |
|---|---|---:|---:|---|
| 1 | Worker init (`HEAD` + schema) | 5 | 20.0 KiB | Expected startup |
| 2a | `getNativeChapterCoords('Eph', 1, 'OpenGNT')` | 3 | 12.0 KiB | **Misses (0 rows)** — DB stores `'EPH'` |
| 2b | `getNativeChapterCoords` fallback (`std_book='EPH'`) | **20** | **312.0 KiB** | Scans all 6 ch × 9 corpora via `idx_text_units_hub` |
| 3a | `getNativeChapterCoords('Luke', 1, 'OpenGNT')` | 1 | 4.0 KiB | **Misses (0 rows)** — DB stores `'LUK'` |
| 3b | `getNativeChapterCoords` fallback (`std_book='LUK'`) | **94** | **2,320.0 KiB** | Scans all 24 ch × 9 corpora via `idx_text_units_hub` |
| 4 | `getChapterVerses('EPH', 1, ['ognt','vulgate','webbe'])` | 6 | 32.0 KiB | `ognt` pages already cached from 2b |
| 5 | `getChapterVerses('LUK', 1, ['ognt','vulgate','webbe'])` | 6 | 32.0 KiB | `ognt` pages already cached from 3b |
| **Total** | | **135** | **2,732.0 KiB** | |

*(Note: `highlights` in this URL makes 0 DB queries because neither entry is a numeric lexeme ID.)*

---

## 2. Root Causes

1. **`native_book` naming mismatch in [`getNativeChapterCoords`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/apps/polyglot-bible-reader/src/lib/services/dbClient.ts#L713-L750):**  
   [`generate_canonical_books.py`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/data-pipeline/generate_canonical_books.py#L61-L85) generates [`canonicalBooks.generated.ts`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/bible/src/canonicalBooks.generated.ts#L2484-L2755) from SQLite, **except `versionBooks` is a hardcoded Python dict** of UI/legacy abbreviations (falling back to `STANDARD_ABBREVS` like `'Eph'`, `'Luke'`), rather than being queried from `text_units.native_book`. Meanwhile, the DB importers store source-specific `native_book` values (`'EPH'`/`'LUK'` for `ognt` and `webbe`, `'Ephesians'`/`'Luke'` for `vulgate`). Because `getNativeChapterCoords` passes [`getBookForVersion`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/bible/src/bookMapping.ts#L157-L167) (a UI abbreviation) into `WHERE corpus_id = ? AND native_book = ?`, the primary `idx_text_units_native` query returns 0 rows and forces an unindexed fallback on `(corpus_id, std_book, native_chapter)`.
2. **Missing index on `(corpus_id, std_book, native_chapter)` and non-covering coordinate indexes:**  
   In [`db_builder.py`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/data-pipeline/db_builder.py#L175-L181), `idx_text_units_native(corpus_id, native_book, native_chapter, native_verse)` does not cover `std_book, std_chapter, std_verse, std_subverse, native_subverse`, so SQLite seeks into `text_units` table pages (293.4 MB total because `tokens_json` is stored inline), triggering `sql.js-httpvfs` read-ahead on `tokens_json` data that coordinate resolution doesn't use.
3. **Suboptimal column order on `idx_text_units_hub`:**  
   Defined as `(std_book, std_chapter, std_verse, corpus_id)`. Because `std_verse` precedes `corpus_id`, [`getChapterVerses`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/apps/polyglot-bible-reader/src/lib/services/dbClient.ts#L629-L648) (`WHERE std_book = ? AND std_chapter = ? AND corpus_id IN (...)`) only narrows the B-tree to `(std_book, std_chapter)` and scans all 9+ corpora, while interleaving distant rowid ranges across `vulgate` (~29k), `ognt` (~91k), and `webbe` (~174k).
4. **Duplicate chapter reads & over-fetching in custom refs:**  
   [`verifyCustomRefsForVersion`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/apps/polyglot-bible-reader/src/lib/services/bibleDataLoader.ts#L239-L374) and [`loadCustomRefsFromDb`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/apps/polyglot-bible-reader/src/lib/services/bibleDataLoader.ts#L381-L513) query the same chapters twice, and `getChapterVerses` pulls full chapters (309 rows) instead of only the 19 requested verses.
5. **Unnecessary `translateReference` on initial URL load:**  
   In [`PolyglotReader.svelte`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/apps/polyglot-bible-reader/src/lib/components/PolyglotReader.svelte#L56-L60), `selectVersion(version, false)` runs `translateReference` on the default `Gen 1` even when `refs` is present in the URL.

---

## 3. Proposed Refactoring Plan

### Phase 1: Client-Side Fixes (No DB Rebuild Required)

Shippable immediately in `apps/polyglot-bible-reader`:

- [x] **1.1 Fix `native_book` miss in `getNativeChapterCoords`** ([`dbClient.ts`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/apps/polyglot-bible-reader/src/lib/services/dbClient.ts#L713-L750))  
  Query `WHERE corpus_id = ? AND native_book IN (?, ?) AND native_chapter = ?` passing `[nativeBook, stdBook]` (deduplicated when equal). This hits `idx_text_units_native` directly and immediately eliminates the 114-XHR / 2.6 MB fallback scan.
- [x] **1.2 Single-pass custom-refs resolution & loading** ([`bibleDataLoader.ts`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/apps/polyglot-bible-reader/src/lib/services/bibleDataLoader.ts#L239-L513))  
  Reuse coordinate/chapter results between `verifyCustomRefsForVersion` and `loadCustomRefsFromDb` (or resolve and load in one pass) so the primary version's chapters are not queried twice.
- [x] **1.3 Verse-range filtering for custom refs** ([`dbClient.ts`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/apps/polyglot-bible-reader/src/lib/services/dbClient.ts#L584-L697), [`bibleDataLoader.ts`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/apps/polyglot-bible-reader/src/lib/services/bibleDataLoader.ts#L434-L440))  
  Add optional verse/range filtering to `getChapterVerses` (or a dedicated `getVersesByCoords` helper) so custom-ref loads only fetch requested verses (especially impactful for long chapters like Ps 119 or Luke 1).
- [x] **1.4 Skip `translateReference` when `refs` URL param is active** ([`PolyglotReader.svelte`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/apps/polyglot-bible-reader/src/lib/components/PolyglotReader.svelte#L56-L60), [`readerState.svelte.ts`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/apps/polyglot-bible-reader/src/lib/stores/readerState.svelte.ts#L1381-L1470))  
  Pass an option (or check before calling) so initial URL hydration with `refs` does not waste DB queries translating the unused default `Gen 1`.

---

### Phase 2: Database Schema & Index Fixes (`packages/data-pipeline`)

Requires rebuilding and re-chunking `polyglot-working.sqlite3` via [`db_builder.py`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/data-pipeline/db_builder.py#L175-L181):

- [x] **2.1 Covering coordinate indexes on `text_units`**
  ```sql
  CREATE INDEX IF NOT EXISTS idx_text_units_native
  ON text_units(
      corpus_id, native_book, native_chapter, native_verse, native_subverse,
      std_book, std_chapter, std_verse, std_subverse
  );

  CREATE INDEX IF NOT EXISTS idx_text_units_std_coords
  ON text_units(
      corpus_id, std_book, native_chapter, native_verse, native_subverse,
      std_chapter, std_verse, std_subverse
  );
  ```
  - Makes `getNativeChapterCoords` and `translateReference` **`COVERING INDEX` (index-only)** scans: **0 table page seeks** and **0 `tokens_json` bytes read**.
- [x] **2.2 Reorder `idx_text_units_hub` for corpus-selective chapter reads**
  ```sql
  CREATE INDEX IF NOT EXISTS idx_text_units_hub
  ON text_units(std_book, std_chapter, corpus_id, std_verse, std_subverse);
  ```
  - Allows `getChapterVerses` (`WHERE std_book = ? AND std_chapter = ? AND corpus_id IN (...)`) to seek directly to only the active corpora instead of scanning all 9+ corpora in the chapter.
  - Reads each corpus's chapter contiguously rather than interleaving 3 distant file offsets verse-by-verse, preventing `sql.js-httpvfs` `readHeads` thrashing.
- [x] **2.3 Single-source-of-truth `native_book` & `std_book` coordinate resolution**
  - **Query by `std_book` in `getNativeChapterCoords`:** Once `idx_text_units_std_coords` is in place, `getNativeChapterCoords` queries by `(corpus_id, std_book, native_chapter)` directly—`std_book` is already the canonical single source of truth across all corpora in `text_units`, so no UI-to-DB book-name guessing is needed.
  - **Derive DB `native_book` mappings from `text_units` in [`generate_canonical_books.py`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/data-pipeline/generate_canonical_books.py):** Query `SELECT DISTINCT corpus_id, std_book, native_book FROM text_units` to generate the actual DB `native_book` mapping (kept cleanly separate from UI display abbreviations in `VERSION_BOOKS`/`STANDARD_ABBREVS`), ensuring any code that still references `native_book` uses DB-derived values.

---

### Phase 3: Optional Structural Optimization (Evaluate After Phase 2)

- [ ] **3.1 Split `tokens_json` out of `text_units`**  
  `text_units` is currently **293.4 MB** primarily due to inline `tokens_json`. Moving tokens to a separate `text_unit_tokens(work_unit_id INTEGER PRIMARY KEY, tokens_json TEXT)` table keeps `text_units` compact for plain-text versions (`Vulgate`, `WEB`, `KJV`, etc.) and reduces B-tree/page overhead for all text queries.

---

## 4. Verification Plan

1. **`EXPLAIN QUERY PLAN` audit:** Verify `getNativeChapterCoords` and `translateReference` report `USING COVERING INDEX`, and `getChapterVerses` reports `SEARCH text_units USING INDEX idx_text_units_hub (std_book=? AND std_chapter=? AND corpus_id=?)`.
2. **`sql.js-httpvfs` XHR benchmark:** Re-run the Node `MockXHR` simulation against chunked `polyglot.db.*` for the Eph 1 + Luke 1 URL and confirm DB XHRs drop from **135 XHRs / 2,732 KiB** to **~15–25 XHRs / <150 KiB**.
3. **Existing test suites:** Run `npm run test:bible` and `npm run check:bible` to ensure no regressions in versification alignment, custom refs, or chapter loading.
