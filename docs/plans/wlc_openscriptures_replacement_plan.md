# Implementation Plan: Replacing ETCBC/BHSA (`wlc`) with OpenScriptures `morphhb` + `HebrewLexicon`

> [!NOTE]
> **Status**: Stage A Complete — Ready for Stage B (`polyglot-print` Cutover)  
> **Target Scope**: `packages/data-pipeline`, `packages/ancient-languages`, `apps/polyglot-bible-reader`, `packages/polyglot-print` (Scope A — `apps/biblical-lexeme-explorer` deferred)  
> **Rollout Strategy**: Three-stage migration — **Stage A** (add `wlc-morphhb` side-by-side — *Done*), **Stage B** (switch `polyglot-print`, `BDBAdapter`, and docs to OpenScriptures while keeping `ETCBC/bhsa` alongside), **Stage C** (remove `ETCBC/bhsa` and consolidate `wlc`)  
> **Objective**: Remove the `CC BY-NC 4.0` non-commercial restriction on `polyglot-print` (and eventually the full DB) by replacing `ETCBC/bhsa` (`data/bhs.tar.gz`) with **OpenScriptures `morphhb`** and **`HebrewLexicon`** (`Public Domain` text + `CC BY 4.0` annotations).

---

## 1. Background & Problem Statement

As documented in [POLYGLOT_PRINT_LICENSING_REPORT.md](file:///home/cbrannan/dev/2-tmp/polyglot-suite/docs/reports/POLYGLOT_PRINT_LICENSING_REPORT.md), the `wlc` corpus in `polyglot-working.sqlite3` currently has a provenance and licensing mismatch:

- [db_builder.py](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/data-pipeline/db_builder.py#L307-L324) already labels `wlc` as `Public Domain / CC BY 4.0` and attributes `"OpenScriptures MorphHB / J. Alan Groves Center"`.
- [config.py](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/data-pipeline/config.py#L64-L68) already defines `"wlc_morph"` pointing to `openscriptures/morphhb` (`MAPM.xml`).
- **However**, [`WLCAdapter`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/data-pipeline/adapters/wlc.py#L74-L83) and [`BDBAdapter`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/data-pipeline/adapters/bdb.py#L113-L125) actually ingest `packages/data-pipeline/data/bhs.tar.gz` (`packages/data-pipeline/data/bhs/`), which is derived from **ETCBC/bhsa** (`CC BY-NC 4.0`).

Because of `ETCBC/bhsa`, any database, web app, or PDF (`polyglot-print`) built from `wlc` is legally restricted to **non-commercial use**.

### Why OpenScriptures (`morphhb` + `HebrewLexicon`) Solves This
- **[openscriptures/morphhb](https://github.com/openscriptures/morphhb)**: Provides the Westminster Leningrad Codex (WLC) in OSIS XML (`wlc/*.xml`) with **Public Domain** base text and **CC BY 4.0** augmented Strong's numbers and morphological parsing codes.
- **[openscriptures/HebrewLexicon](https://github.com/openscriptures/HebrewLexicon)**: Companion repository (**CC BY 4.0** over Public Domain BDB/Strong's) that maps `morphhb` augmented Strong's IDs to Hebrew Unicode lemmas, consonantal/plain forms, and short English glosses.

---

## 2. Confirmed Decisions

1. **XML Source (`openscriptures/morphhb/wlc/*.xml`) — Option A**: Use `wlc/*.xml` (**Public Domain** text + **CC BY 4.0** annotations), avoiding `MAPM.xml` (**CC BY-SA 3.0**).
2. **Token Segmentation — Option A (Word-Level with Compound Morphology)**: Emit one `WordToken` per `<w>` element using compound morphology (`Prep-b | N-fs`), which `parseHebrewMorphSegments` and `decodeHebrewMorph` already support. At Stage B cutover, update `validate.py` (`Gen 1:1` token count and `H9003` checks), `corpusBookStats.ts`, and `lex-stats.test.ts`.
3. **Morphology Tag Format — Option A (Normalize to Existing Syntax)**: Map OSHB compact codes (`HVqp3ms`, `HR/Ncfsa`) to the existing `V-qp3ms` / `Prep-b | N-fs` format inside `WLCMorphHBAdapter`.
4. **Augmented Strong's & Errata**:
   - **Strong's Normalization**: Plain numbers like `7225` map directly (`H7225`) to `DictBDB.json` / `lexicon_entries`, while augmented IDs with sub-letters (`1254 a`) do **not** exist in `DictBDB.json` (which only keys `H1254`). Use the full augmented key (`1254 a`) to look up the exact gloss/lemma in `HebrewLexicon`, then normalize `WordToken.strongs` to `H1254` for BDB and `lemma_stats` compatibility.
   - **Errata File**: Do **not** apply `hebrew_errata.json` to `wlc-morphhb` / OpenScriptures WLC. Rename `hebrew_errata.json` → `wlc-etcbc_errata.json` so it stays clearly scoped to the original `ETCBC/bhsa` source during Stage A (and retire/archive it in Stage B).
5. **`BDBAdapter` Gloss Enrichment**: Switch `BDBAdapter` to read glosses/headwords from `openscriptures/HebrewLexicon` and sever it from `bhs.tar.gz`.
6. **User-Facing Naming**: Display **`"BHS (ETCBC)"`** for the original `wlc` corpus during Stage A and **`"WLC (Open Scriptures)"`** for `wlc-morphhb` (and for `wlc` after Stage B cutover), while keeping `"bhs"` as a backwards-compatible alias in `resolveCorpusId` / `VERSION_MAP`.
7. **BLE Scope — Scope A**: Scope this migration to `packages/data-pipeline` → `polyglot-working.sqlite3` → `polyglot-bible-reader` & `polyglot-print`. Leave `apps/biblical-lexeme-explorer` (`static/data/bhs/`) untouched for now.

---

## 3. Step-by-Step Implementation Plan (Three-Stage Rollout)

> [!IMPORTANT]
> During **Stage A** and **Stage B**, `ETCBC/bhsa` (`wlc`) remains in `polyglot-working.sqlite3` alongside `wlc-morphhb` for comparison, while **`polyglot-print`** switches to `wlc-morphhb` in Stage B so generated PDFs are free of `ETCBC/bhsa`. **Stage C** removes `ETCBC/bhsa` completely.

### Stage A: Side-by-Side Staging (`wlc-morphhb`)

#### Phase 1: Upstream Source Registration & Fetching
1. **Update [packages/data-pipeline/config.py](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/data-pipeline/config.py)**:
   - Update/replace `"wlc_morph"` in `UPSTREAM_SOURCES` to fetch the `openscriptures/morphhb` repository archive (e.g., `https://github.com/openscriptures/morphhb/archive/refs/heads/master.zip`, containing `wlc/*.xml`) — or `MAPM.xml` if Decision 1 chooses Option B.
   - Add `"hebrew_lexicon"` to `UPSTREAM_SOURCES` pointing to `https://github.com/openscriptures/HebrewLexicon/archive/refs/heads/master.zip` (containing `HebrewStrong.xml`, `BrownDriverBriggs.xml`, and `LexicalIndex.xml`).
2. **Update [packages/data-pipeline/fetcher.py](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/data-pipeline/fetcher.py)**:
   - Ensure `fetch_all` / `fetch_source` downloads and extracts/caches `morphhb.zip` and `HebrewLexicon.zip` into `packages/data-pipeline/cache/`.

#### Phase 2: Parallel `WLCMorphHBAdapter` Implementation
3. **Create a `HebrewLexicon` loader helper** (e.g., `packages/data-pipeline/adapters/oshb_lexicon.py`):
   - Parse `HebrewStrong.xml` / `LexicalIndex.xml` from `openscriptures/HebrewLexicon` to build a lookup table mapping augmented Strong's IDs (e.g., `7225`, `1254 a`) → `{ lemma, plain, strongs: "H...", gloss }`.
4. **Create `WLCMorphHBAdapter`** (e.g., `packages/data-pipeline/adapters/wlc_morphhb.py` with `corpus_id = "wlc-morphhb"`), leaving [`WLCAdapter`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/data-pipeline/adapters/wlc.py) intact for comparison:
   - Parse `openscriptures/morphhb/wlc/*.xml` (OSIS XML) via `xml.etree.ElementTree` or `lxml`.
   - Map OSIS book codes (`Gen`, `Exod`, ..., `Mal`) to standard USFM 3-letter codes and resolve native MT coordinates to Standard Hub coordinates via `self.tvtms.resolve_to_standard("HEBREW", std_book, native_ch, native_v)`.
   - Reconstruct verse `text` cleanly (handling `<w>`, `<seg type="x-maqqef">`, `<seg type="x-paseq">`, `<seg type="x-sof-pasuq">`, and ketiv/qere `<rdg>`/`<note>` elements).
   - Emit `WordToken`s according to **Decision 2** (word-level vs. morpheme-split) and **Decision 3** (OSHB → `V-qp3ms` / `Prep-b | N-fs` mapping), enriching `lemma`, `normalized`, `strongs`, and `gloss` from `HebrewLexicon`.

#### Phase 3: Pipeline, Indexer, & Reader Staging Support
5. **Register `wlc-morphhb` in Pipeline & Indexer**:
   - Add `"wlc-morphhb"` to [`db_builder.py`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/data-pipeline/db_builder.py#L307-L324) (`populate_corpora()` and `rebuild_corpus()`).
   - Add `"wlc-morphhb"` to [`CORPUS_WORK_IDS`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/data-pipeline/lemma_indexer.py#L27-L42) and the Hebrew check in [`lemma_indexer.py`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/data-pipeline/lemma_indexer.py#L424) (`corpus_id in ("wlc", "bhs", "wlc-morphhb")`).
   - Confirm all OSHB morphology combinations (including Aramaic in Daniel/Ezra and pronominal suffixes) decode cleanly in [`parse_hebrew_morph`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/data-pipeline/lemma_indexer.py#L175) and [`decodeHebrewMorph`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/ancient-languages/src/morphology.ts#L610).
6. **Enable `wlc-morphhb` in `polyglot-bible-reader` for Side-by-Side Testing**:
   - Update hardcoded `corpusId === 'wlc'` checks to also recognize `'wlc-morphhb'` in:
     - [`readerState.svelte.ts`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/apps/polyglot-bible-reader/src/lib/stores/readerState.svelte.ts#L1183) (`bdb` dictionary selection)
     - [`dbClient.ts`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/apps/polyglot-bible-reader/src/lib/services/dbClient.ts#L1019) (also lines `1062`, `1136`, `1184`, `1287`, `1359`, `1371` for `H`-prefix Strong's lookup)
     - [`lemmaSearchService.ts`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/apps/polyglot-bible-reader/src/lib/services/lemmaSearchService.ts#L20) (and line `73` for `SupportedSearchCorpus` / `isHebrew`)
7. **Build & Verify Side-by-Side**:
   - Run `db_builder.py --corpus wlc-morphhb`, regenerate `corpora.generated.ts` and `corpusBookStats.ts` via `generate_canonical_books.py`, and re-chunk (`npm run chunk:db`).
   - Compare `wlc` vs. `wlc-morphhb` in `polyglot-bible-reader` (verse text, cantillation/niqqud, TVTMS alignment e.g. Psalm 51:1 / MT 51:3, morphology badges, BDB popups, and lemma frequency/concordance results).
   - Test `polyglot-print` PDF rendering via a temporary layout JSON pointing to `wlc-morphhb` (without modifying `config.py` or `layouts/*.json`) and verify **both** WeasyPrint (`renderer.py`) and Typst (`typst_renderer.py`) typography/RTL output.

---

### Stage B: `polyglot-print` Cutover & `BDBAdapter` Decoupling (Retaining `ETCBC/bhsa`)

8. **Point `polyglot-print` to `wlc-morphhb`**:
   - Update `corpus_id` from `"wlc"` to `"wlc-morphhb"` (and label to `"WLC (Open Scriptures)"` / `"Hebrew (WLC)"`) across:
     - [`packages/polyglot-print/src/polyglot_print/config.py`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/polyglot-print/src/polyglot_print/config.py) (`PSALTER_8_LAYOUT`)
     - [`packages/polyglot-print/layouts/*.json`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/polyglot-print/layouts) (`OT-3x3.json`, `OT-MT-LXX-Vulg.json`, `3-lang-Psalter.json`, `3-6-lang-Psalter.json`)
     - [`packages/polyglot-print/projects/psalter-5vol.json`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/polyglot-print/projects/psalter-5vol.json) (`slot_overrides`)
     - [`packages/polyglot-print/README.md`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/polyglot-print/README.md) & [`packages/polyglot-print/tests/test_polyglot_print.py`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/polyglot-print/tests/test_polyglot_print.py) (if any fixtures reference `wlc`)
   - Verify `polyglot-print` PDF and Typst outputs render cleanly and pass `pytest`.
9. **Sever [`BDBAdapter`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/data-pipeline/adapters/bdb.py#L111-L147) from `bhs.tar.gz`**:
   - Update `_load_bhs_glosses()` to read glosses/headwords from [`OSHBLexicon`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/data-pipeline/adapters/oshb_lexicon.py) instead of `data/bhs/lexemes.json` / `bhs.tar.gz` per **Decision 5**.
   - Rebuild `bdb` in `polyglot-working.sqlite3` and re-run `validate.py` + `build.py --chunk`.
10. **Update License & Attribution Documentation for Dual-Corpus State**:
    - Update [docs/reports/POLYGLOT_PRINT_LICENSING_REPORT.md](file:///home/cbrannan/dev/2-tmp/polyglot-suite/docs/reports/POLYGLOT_PRINT_LICENSING_REPORT.md) to mark `polyglot-print`'s Hebrew source (`wlc-morphhb`) as commercially cleared (`Public Domain` text / `CC BY 4.0` OpenScriptures attribution).
    - Update [apps/polyglot-bible-reader/LICENSES.md](file:///home/cbrannan/dev/2-tmp/polyglot-suite/apps/polyglot-bible-reader/LICENSES.md), [apps/polyglot-bible-reader/README.md](file:///home/cbrannan/dev/2-tmp/polyglot-suite/apps/polyglot-bible-reader/README.md), and [apps/polyglot-bible-reader/src/routes/sources-and-licenses/+page.svelte](file:///home/cbrannan/dev/2-tmp/polyglot-suite/apps/polyglot-bible-reader/src/routes/sources-and-licenses/+page.svelte) to list both **BHS (ETCBC)** (`CC BY-NC 4.0`) and **WLC (Open Scriptures)** (`Public Domain / CC BY 4.0`).

---

### Stage C: `ETCBC/bhsa` Removal & `wlc` Consolidation

11. **Promote `WLCMorphHBAdapter` to `WLCAdapter` (`corpus_id = "wlc"`)**:
    - Replace the `ETCBC/bhsa` implementation in [`WLCAdapter`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/data-pipeline/adapters/wlc.py) with [`WLCMorphHBAdapter`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/data-pipeline/adapters/wlc_morphhb.py) (preserving `corpus_id = "wlc"`), and point `polyglot-print` (`config.py`, `layouts/*.json`, `psalter-5vol.json`) back to `wlc`.
    - Remove the temporary `wlc-morphhb` adapter, `db_builder.py` / `lemma_indexer.py` / `polyglot-bible-reader` staging branches, and delete `wlc-morphhb` rows from `polyglot-working.sqlite3`.
12. **Remove `ETCBC/bhsa` Data Artifacts**:
    - Delete `packages/data-pipeline/data/bhs.tar.gz`, unpacked `packages/data-pipeline/data/bhs/`, and `packages/data-pipeline/data/wlc-etcbc_errata.json`.
    - Remove `"bhs_morph"` (`eliranwong/BHS-morphology`) from [packages/data-pipeline/config.py](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/data-pipeline/config.py).
13. **Final Database Rebuild, Manifests, & Validation**:
    - Update the `wlc` row in [`db_builder.py`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/data-pipeline/db_builder.py#L307-L324) (`license`: `"Public Domain (Text) / CC BY 4.0 (Morphology & Lexicon)"`, `attribution`: `"OpenScriptures Hebrew Bible (morphhb) & HebrewLexicon (CC BY 4.0)"`, `shortTitle`: `"WLC (Open Scriptures)"`).
    - Optionally update preset titles/tokens in [gridPresetsData.ts](file:///home/cbrannan/dev/2-tmp/polyglot-suite/apps/polyglot-bible-reader/src/lib/config/gridPresetsData.ts) from `'BHS'` to `'WLC'` (`'BHS'` will continue resolving via `VERSION_MAP['BHS'] = 'wlc'`).
    - Run `rebuild_hebrew.py` (or `build.py --build`), regenerate `corpora.generated.ts` and `corpusBookStats.ts`, and re-slice HTTP-VFS chunks (`npm run chunk:db`).
    - Update [validate.py](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/data-pipeline/validate.py#L395-L440) and [lex-stats.test.ts](file:///home/cbrannan/dev/2-tmp/polyglot-suite/apps/polyglot-bible-reader/src/lib/utils/lex-stats.test.ts) for word-level token counts, and run all Python and JS/TS test suites.
14. **Remove `BHS (ETCBC)` Entries from License Docs**:
    - Remove the `BHS (ETCBC)` (`CC BY-NC 4.0`) sections from [apps/polyglot-bible-reader/LICENSES.md](file:///home/cbrannan/dev/2-tmp/polyglot-suite/apps/polyglot-bible-reader/LICENSES.md), [apps/polyglot-bible-reader/README.md](file:///home/cbrannan/dev/2-tmp/polyglot-suite/apps/polyglot-bible-reader/README.md), and [apps/polyglot-bible-reader/src/routes/sources-and-licenses/+page.svelte](file:///home/cbrannan/dev/2-tmp/polyglot-suite/apps/polyglot-bible-reader/src/routes/sources-and-licenses/+page.svelte).
