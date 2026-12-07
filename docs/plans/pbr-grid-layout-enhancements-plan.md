# Polyglot Bible Reader (PBR) — Grid Layout Enhancements Implementation Plan

## Overview

This plan covers three grid layout enhancements for `apps/polyglot-bible-reader`:

1. **Swap adjacent cells** vertically or horizontally via small two-way arrow buttons (`⇄` / `⇅`) between cells.
2. **Clear/remove a single cell** to leave it blank via an `×` button inside the cell (to the right of the version selector).
3. **Cell spanning** across multiple columns and/or rows (e.g., dragging a cell border onto an adjacent cell).

**Key Constraints:**
- **Backward-compatible `?grid=` URL parameters:** Existing `?grid=BHS,LXX|WEB,Brenton` URLs and `GridPreset.layout` definitions must continue to work identically.
- **Two-stage delivery:**
  - **Stage 1** implements Features 1 & 2 on top of the existing 2D-array grid model for fast, low-risk delivery.
  - **Stage 2** refactors the grid into a unified 2D cell model + single CSS Grid container to support Feature 3 (multi-row / multi-column spans).

---

## Stage 1: Adjacent Cell Swapping (Feature 1) & Blank Cells (Feature 2)

### 1.1 State & Data Model (`src/lib/stores/readerState.svelte.ts`)

1. **Allow blank cells in `versionGrid`:**
   - Update `versionGrid` type from `string[][]` to `(string | null)[][]` (or `string[][]` using `''` as the blank sentinel; `null` is more explicit in TypeScript, while `''` is serialized in URLs).
   - Update `visibleVersions` and `activeVersions` derived runes to filter out `null`/`''` so blank cells are never queried against the SQLite DB worker.
   - Add helper `get nonBlankCellCount(): number` (or `hasAtLeastOneVersion()`) to prevent clearing or removing the last remaining populated cell in the grid.

2. **Guard existing helpers against blank cells:**
   - `getCellAlign(rIdx, cIdx)` / `realignCell(rIdx, cIdx)` / `realignAll()`: if cell is `null`/`''`, default alignment to `'left'` without error.
   - `ensureVisibleContainsSelectedVersion(replaceOne)` & `ensureVisibleCompatibleWithSelectedVersion()`: skip `null`/`''` cells when searching for versions to replace or checking `findIncompatibleVersions()`.
   - `getGridRowColIdxOfVersion(version)`: ignore `null`/`''` cells.
   - `inferPresetTestament(layout)` in `src/lib/config/gridPresets.ts`: skip `null`/`''` entries.

3. **Add `clearCell(rIdx: number, cIdx: number)`:**
   - Guard: if there is only 1 non-blank cell left in `versionGrid`, do nothing (or return `false`).
   - Set `versionGrid[rIdx][cIdx] = null` (or `''`), reset `gridAlignments[rIdx][cIdx] = null` and `gridFontScales[rIdx][cIdx] = 1`, and persist font scales.
   - No chapter reload is required unless `selectedVersion` logic is affected (if the cleared cell was the only instance of `selectedVersion`, either allow `selectedVersion` to remain active or ensure `activeVersions` still includes it — `activeVersions` already includes `this.selectedVersion`).

4. **Add `swapCells(r1: number, c1: number, r2: number, c2: number)`:**
   - Validate bounds for both `(r1, c1)` and `(r2, c2)`.
   - Swap entries in `versionGrid`, `gridAlignments`, and `gridFontScales` (preserving each cell's alignment and font scale with its version), then call `saveGridFontScales()`.
   - No DB reload is needed since `visibleVersions` is unchanged.
   - Swapping a populated cell with a blank cell naturally moves the version into the blank slot and leaves the original slot blank.

### 1.2 Backward-Compatible URL & Preset Handling

1. **URL format for Stage 1:**
   - Populated cells serialize as their version name (`BHS,LXX|WEB,Brenton`).
   - Blank cells serialize as an empty token `""` between commas (e.g. `?grid=BHS,|WEB,KJV` or `?grid=,LXX|WEB,KJV`).
   - `generatePageStateURL()` maps `null` to `''`:
     ```ts
     searchParams.set(
       'grid',
       this.versionGrid.map((row) => row.map((c) => c ?? '').join(',')).join('|')
     );
     ```
2. **Preserve blank cells in `setDisplayGrid(grid, reload, fixAlignment)`:**
   - Currently `setDisplayGrid` drops any cell where `getCorrectVersionName(col.trim())` is falsy.
   - Update it so an empty string `col.trim() === ''` pushes `null` (blank cell) instead of being skipped.
   - Still ignore/drop genuinely invalid non-empty version strings, and ensure at least one non-blank cell exists before applying `newGrid`.
3. **Custom presets (`loadCustomGridPresets` / `GridPreset`):**
   - Update `GridPreset.layout` to `(string | null)[][]` and allow `null` (or `''`) in `loadCustomGridPresets()` validation.

### 1.3 UI Updates

1. **`src/lib/components/grid/GridHeader.svelte`:**
   - **Remove-cell (`×`) button:**
     - Inside each non-blank cell, add a compact `×` button immediately to the right of the version `<select>` (disabled/hidden if it is the last non-blank cell in the grid).
     - Clicking calls `readerState.clearCell(rIdx, cIdx)`.
   - **Blank cell state:**
     - Render a muted/dashed cell container with the `<select>` showing a `"— Empty —"` placeholder option (`value=""`), allowing the user to pick a version to re-populate the cell at any time.
     - Keep `Aa` and `L`/`R` controls hidden or disabled while the cell is blank.
   - **Swap buttons (`⇄` and `⇅`):**
     - **Horizontal (`⇄`):** For `cIdx < row.length - 1`, render a small `⇄` button centered in the `gap-6` gutter between cell `(rIdx, cIdx)` and `(rIdx, cIdx + 1)` (e.g., `absolute -right-4.5 top-1/2 -translate-y-1/2 z-10`). Clicking calls `readerState.swapCells(rIdx, cIdx, rIdx, cIdx + 1)`.
     - **Vertical (`⇅`):** For `rIdx < versionGrid.length - 1` when `cIdx < versionGrid[rIdx + 1].length`, render a small `⇅` button in the vertical gap between rows aligned under column `cIdx`. Clicking calls `readerState.swapCells(rIdx, cIdx, rIdx + 1, cIdx)`.
     - Style swap buttons subtly (muted border/icon, highlighted on hover/focus) so they don't clutter the header.

2. **`src/lib/components/grid/VerseCard.svelte`:**
   - When `colVersion` is `null` / `''`, skip `getVerseData`, `formatVerseText`, and `CopyText`, and render an empty `<div aria-hidden="true"></div>` in that grid track so subsequent cells in the row remain aligned in their columns.

3. **`src/lib/components/grid/GridPresetsModal.svelte`:**
   - Update the mini-grid preview in `presetCard` to render blank cells as subtle dashed empty boxes.

### 1.4 Stage 1 Verification
- **Unit tests (`src/lib/stores/readerState.svelte.test.ts`):**
  - `swapCells` swaps versions, alignments, and font scales horizontally, vertically, and with blank cells.
  - `clearCell` sets a cell to `null`, prevents clearing the last remaining non-blank cell, and `visibleVersions` excludes `null`.
  - `setDisplayGrid` + `generatePageStateURL` round-trip both legacy `?grid=BHS,LXX|WEB,Brenton` and blank-cell `?grid=BHS,|WEB,KJV`.
- **Manual UI checks:**
  - Verify `×`, `⇄`, `⇅`, and re-populating a blank cell in both light/dark themes and across `base` / `sm` / `lg` breakpoints.

---

## Stage 2: Multi-Row & Multi-Column Cell Spanning (Feature 3)

### 2.1 Unified `GridCell` Data Model (`src/lib/stores/readerState.svelte.ts`)

CSS Grid `grid-row: span N` cannot cross separate `<div class="grid">` row wrappers. Stage 2 replaces the row-by-row wrapper structure with a single unified 2D grid model:

1. **Define `GridCell` & `GridLayout`:**
   ```ts
   export interface GridCell {
     id: string;
     version: string | null; // null = blank cell
     row: number;            // 0-indexed
     col: number;            // 0-indexed
     rowSpan: number;        // >= 1
     colSpan: number;        // >= 1
     align?: 'left' | 'right' | null;
     fontScale?: number;
   }
   ```
   - Store `gridRows: number`, `gridCols: number`, and `gridCells: GridCell[]` (or a `GridLayout` state object) in `ReaderState`.
   - Maintain a strict invariant: every coordinate `(r, c)` in `0..gridRows-1 × 0..gridCols-1` is covered by **exactly one** `GridCell`, with no overlaps.
   - Provide a derived `versionGrid` getter (or compatibility view) if needed by existing helpers/tests, and migrate `gridAlignments` / `gridFontScales` onto `GridCell` (with `localStorage` persistence).

2. **Update structural grid operations for spans:**
   - `addColumn()` / `addRow()`: append `1×1` cells along the new edge.
   - `removeColumn(colIdx)` / `removeRow(rowIdx)`:
     - If a spanned cell crosses the removed column/row, shrink its `colSpan` / `rowSpan` by 1; if it only lived in that column/row, remove it. Shift subsequent cells' `col` / `row` indices accordingly.
   - `transposeGrid()`: swap `gridRows ↔ gridCols`, `row ↔ col`, and `rowSpan ↔ colSpan` on every cell.
   - `swapCells(idA, idB)`:
     - If both cells have identical `(rowSpan, colSpan)` (including `1×1`), swap their positions `(row, col)` (and/or contents).
     - If their spans differ, either swap only their `version` / `align` / `fontScale` (preserving the grid geometry) or hide/disable the swap button between mismatched-span cells.

3. **Span manipulation methods:**
   - `setCellSpan(cellId: string, targetRowSpan: number, targetColSpan: number)`:
     - **Expanding:** Compute the target rectangle `[row, row + targetRowSpan) × [col, col + targetColSpan)`. Clamp to `[0..gridRows, 0..gridCols]`. Remove any cells completely or partially covered by the expanded rectangle (if a partially covered cell was itself a span, split its remaining uncovered slots into `1×1` blank cells).
     - **Shrinking / Splitting:** Reduce `rowSpan` / `colSpan` and insert `1×1` blank `GridCell`s (`version: null`) into the newly uncovered `(r, c)` coordinates.
   - `splitCell(cellId: string)`: convenience method calling `setCellSpan(cellId, 1, 1)` to unmerge a spanned cell into `1×1` cells.

### 2.2 Single-Grid CSS Rendering

1. **`src/lib/components/grid/GridHeader.svelte`:**
   - Replace the `{#each readerState.versionGrid as row}` row-wrapper loop with a single CSS Grid:
     ```svelte
     <div
       class="grid gap-4 sm:gap-6"
       style="grid-template-columns: repeat({readerState.gridCols}, minmax(0, 1fr));"
     >
       {#each readerState.gridCells as cell (cell.id)}
         <div
           style="grid-column: {cell.col + 1} / span {cell.colSpan}; grid-row: {cell.row + 1} / span {cell.rowSpan};"
           class="relative ..."
         >
           ...
         </div>
       {/each}
     </div>
     ```
   - Update row/column delete controls to sit cleanly along the top/left headers or a compact toolbar since rows are no longer separate `<div>`s.

2. **`src/lib/components/grid/VerseCard.svelte`:**
   - Replace `{#each readerState.versionGrid as row}` with a single CSS Grid using the same `grid-column` / `grid-row` placement per `GridCell`.
   - **Row separators:** Because `<hr class="verse-separator-hr"/>` cannot sit between `<div>` row wrappers when a cell spans multiple rows, replace row-level `<hr>`s with subtle cell borders (e.g. `border-t border-rule/30` on cells with `cell.row > 0` when not in meditation mode).

3. **Mobile responsiveness (`src/lib/components/PolyglotReader.svelte`):**
   - In `@media (max-width: 639px)`, `PolyglotReader.svelte` currently forces `grid-template-columns: 1fr !important;`.
   - Also reset `grid-column: auto !important; grid-row: auto !important;` inside that media query so spanned cells stack cleanly in 1 column on mobile without overflowing.

### 2.3 Drag-Border Span UX (`GridHeader.svelte`)

1. **Drag handles:**
   - Add thin interactive resize/span handles along the **right** border (horizontal span) and **bottom** border (vertical span) of each cell in `GridHeader.svelte` (with `cursor-ew-resize` / `cursor-ns-resize` and `touch-none`).
2. **Pointer event flow (`onpointerdown` / `onpointermove` / `onpointerup`):**
   - On `pointerdown`, capture the pointer (`setPointerCapture`) and measure the grid container's bounding box + track dimensions (`gridCols`, `gridRows`).
   - On `pointermove`, map pointer `(clientX, clientY)` to the hovered `(targetRow, targetCol)` track and compute the preview `(previewRowSpan, previewColSpan)` (clamped to `>= 1` and grid bounds).
   - Render a translucent preview overlay over the target rectangle; if expanding over non-blank cells, tint the preview (e.g., amber) to indicate those cells will be absorbed/replaced.
   - On `pointerup`, commit via `readerState.setCellSpan(cell.id, previewRowSpan, previewColSpan)`.
3. **Accessibility / Touch fallback:**
   - For spanned cells (`rowSpan > 1 || colSpan > 1`), show a small `Split` (`⤢`) button in the cell header to reset to `1×1` without needing to drag.

### 2.4 Backward-Compatible URL & Preset Serialization (Stage 2)

1. **URL syntax (`?grid=`):**
   - **No spans:** Emit `BHS,LXX|WEB,Brenton` (and `""` for blank cells), 100% identical to Stage 1 and legacy URLs.
   - **With spans:** Append `~{colSpan}x{rowSpan}` to the anchor cell token when `colSpan > 1 || rowSpan > 1`, and use `*` for slots covered by an earlier span (e.g. `?grid=BHS~2x1,*|WEB,KJV` or `?grid=BHS~1x2,LXX|*,WEB`).
     - Using `~` and `*` avoids percent-encoding in `URLSearchParams` and keeps URLs readable.
     - Using `*` for covered slots keeps every row's comma-separated column count uniform and unambiguously distinguishes **covered slots** (`*`) from **blank cells** (`""`).
2. **Parser in `setDisplayGrid` / `parseGridParam`:**
   - Continue accepting `string[][]` from `+page.svelte` and `GridPresetsModal.svelte`.
   - Parse each token:
     - `*` → skip if already covered by a span (or treat as blank if orphaned).
     - `""` → `1×1` blank cell (`version: null`).
     - `VER` or `VER~CxR` → validate `VER` via `getCorrectVersionName()`, parse `colSpan` and `rowSpan` (defaulting to `1`), and clamp to grid bounds so malformed/hand-edited URLs never overlap or crash.
3. **Presets (`src/lib/config/gridPresets.ts` & `GridPresetsModal.svelte`):**
   - Keep `layout: (string | null)[][]` working for all built-in and existing custom presets.
   - Optionally add `cells?: GridCell[]` (or allow `~CxR` / `*` tokens in `layout`) on `GridPreset` so users can save and preview spanned layouts in `GridPresetsModal.svelte`.

### 2.5 Stage 2 Verification
- **Unit tests (`src/lib/stores/readerState.svelte.test.ts`):**
  - `setCellSpan` expand (over blank and populated cells), shrink (auto-populating blank cells), `splitCell`, `transposeGrid` with spans, `removeRow` / `removeColumn` intersecting a span.
  - URL round-trip tests for:
    - Legacy URLs (`?grid=BHS,LXX|WEB,Brenton`)
    - Blank-cell URLs (`?grid=BHS,|WEB,KJV`)
    - Spanned URLs (`?grid=BHS~2x1,*|WEB,KJV`, `?grid=BHS~1x2,LXX|*,WEB`)
    - Malformed/out-of-bounds span clamping (`?grid=BHS~99x99`).
- **Manual UI checks:**
  - Drag right/bottom borders to merge and shrink cells in `GridHeader.svelte`.
  - Verify `VerseCard.svelte` aligns verse text across spanned cells, handles RTL/LTR + per-cell font scale, and stacks cleanly on `< 640px` mobile viewports.
