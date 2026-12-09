# Implementation Plan: WLC Strong's Normalization & Gloss Resolution Fixes

## Problem Summary

Two distinct issues cause incorrect glosses in the Lemma Modal for Hebrew texts (`wlc` / BHS and `wlc-morphhb` / WLC OpenScriptures):

1. **`wlc-morphhb` misidentified as Greek (`lsj`) in [`getLemma`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/apps/polyglot-bible-reader/src/lib/services/dbClient.ts#L830-L878):**
   - `dbClient.ts` hardcodes `const isHebrew = (corpus === 'bhs' || corpus === 'wlc' || corpus === 'hebrew')`, omitting `'wlc-morphhb'` and its aliases.
   - Consequently, `dict` resolves to `'lsj'` (Greek). Strong's normalization in `getLemma` does not inspect or respect the `H`/`G` prefix—if `strongs` lacks `'H'`, it prepends `'G'` and matches Greek LSJ entries (e.g., `G1254` *διακωλύω* "to hinder / thoroughly prevent" instead of `H1254` *בָּרָא* "create"; `G776` *ἀσιτία* "fasting / abstinence, fast" instead of `H776` *אֶ֫רֶץ* "earth").

2. **BHS (`wlc`) token glosses overwritten by corrupted/stale `lexicon_entries` glosses:**
   - In `polyglot-working.sqlite3`, `text_units` tokens for `wlc` have accurate glosses (e.g., `אֵת` → `<object marker>`, `אֶרֶץ` → `earth`, `שָׁמַיִם` → `heavens`), but `lexicon_entries` (`dictionary = 'bdb'`) contains stale/mis-mapped glosses (`H853` → `"Ebiasaph"`, `H776` → `"destruction"`, `H8064` → `"lion"`).
   - [`readerState.svelte.ts`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/apps/polyglot-bible-reader/src/lib/stores/readerState.svelte.ts#L1651) sets `gloss: lexData?.gloss || wordObj.gloss || ''`, unconditionally overwriting the accurate token gloss with `lexicon_entries.gloss`.
   - Additionally, in [`OSHBLexicon.load`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/data-pipeline/adapters/oshb_lexicon.py#L75-L84), `by_strongs` takes the first `LexicalIndex.xml` entry per un-augmented Strong's number, mapping `H1254` to `1254 b` (`"be fat"`) instead of `1254 a` (`"shape"`).

---

## Proposed Solutions & Required Steps

### Step 1: Normalize Strong's IDs & use `resolveCorpus` in `dbClient.ts`
- **File:** [dbClient.ts](file:///home/cbrannan/dev/2-tmp/polyglot-suite/apps/polyglot-bible-reader/src/lib/services/dbClient.ts)
- **Changes:**
  1. Add a shared `normalizeStrongsWithDict(strongs, isHebrew)` helper (or normalize inside `getLemma`) that:
     - Uses an explicit `H` prefix on `strongs` to select `bdb` (`H<num>`), and an explicit `G` prefix to select `lsj` (`G<num>`), preventing cross-language lookups regardless of corpus string.
     - Falls back to `isHebrew ? 'H' : 'G'` only when `strongs` is purely numeric (e.g. `'1254'`).
  2. Replace the hardcoded `corpus === 'bhs' || corpus === 'wlc' || corpus === 'hebrew'` check in [`getLemma`](file:///home/cbrannan/dev/2-tmp/polyglot-suite/apps/polyglot-bible-reader/src/lib/services/dbClient.ts#L836) with `resolveCorpus(corpus)` (checking `language === 'hbo'` or `primaryDictionary === 'bdb'`), covering `'wlc'`, `'wlc-morphhb'`, `'WLC-OSHB'`, `'bhs'`, etc.
  3. Audit other `corpus === 'wlc'` checks in `dbClient.ts` so all lexicon/stats queries treat `wlc-morphhb` identically to `wlc`.

### Step 2: Prefer corpus token gloss over `lexicon_entries.gloss` in `readerState.svelte.ts`
- **File:** [readerState.svelte.ts](file:///home/cbrannan/dev/2-tmp/polyglot-suite/apps/polyglot-bible-reader/src/lib/stores/readerState.svelte.ts#L1651)
- **Changes:**
  - Change `gloss: lexData?.gloss || wordObj.gloss || ''` to `gloss: wordObj.gloss || lexData?.gloss || ''` so contextually accurate token glosses from `text_units` are preserved instead of being overwritten by generic or stale `lexicon_entries` glosses.

### Step 3: Prefer primary/augmented-`a` entries in `OSHBLexicon`
- **File:** [oshb_lexicon.py](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/data-pipeline/adapters/oshb_lexicon.py#L75-L84)
- **Changes:**
  - When populating `self.by_strongs[strongs]` from `LexicalIndex.xml`, prefer entries without an `aug` attribute or with `aug == "a"` over `aug == "b"` / `"c"` (so `H1254` resolves to `1254 a` `"shape"` rather than `1254 b` `"be fat"`).

### Step 4: Tests & Verification
- **Frontend unit tests** ([dbClient.test.ts](file:///home/cbrannan/dev/2-tmp/polyglot-suite/apps/polyglot-bible-reader/src/lib/services/dbClient.test.ts), [readerState.svelte.test.ts](file:///home/cbrannan/dev/2-tmp/polyglot-suite/apps/polyglot-bible-reader/src/lib/stores/readerState.svelte.test.ts)):
  - Verify `getLemma('wlc-morphhb', 'בָּרָא', 'H1254')` and `getLemma('wlc-morphhb', 'בָּרָא', '1254')` query `bdb` with `H1254` (never `lsj` / `G1254`).
  - Verify `inspectWord` preserves `wordObj.gloss` when present.
- **Python check:** Verify `OSHBLexicon().by_strongs['H1254']['gloss'] == 'shape'`.

### Step 5: Full Clean Database Rebuild & Re-chunk (Option A)
Run a full clean build from the local pipeline cache (`packages/data-pipeline/cache` and `packages/data-pipeline/data`) via [build.py](file:///home/cbrannan/dev/2-tmp/polyglot-suite/packages/data-pipeline/build.py) so `BDBAdapter`, `WLCMorphHBAdapter`, `WLCAdapter`, `index_lemmas_and_concordance`, `migrate_connection`, `export_lemma_indexes`, validation, and VFS chunking all execute cleanly in one pass:
```bash
python3 packages/data-pipeline/build.py --build --validate --chunk
```
Then verify the local chunked DB status and publish when ready:
```bash
npm run status:db
# When ready to publish:
npm run publish:db:bible
```
