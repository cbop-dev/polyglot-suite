<script lang="ts">
  import { versionGroups, formatVersionLabel } from '$lib/config/versions';
  import { readerState, type GridCell } from '$lib/stores/readerState.svelte';
  import { size } from '@polyglot/theme';
  import GridPresetsModal from './GridPresetsModal.svelte';

  let openFontPopoverKey = $state<string | null>(null);
  let headerGridEl = $state<HTMLDivElement | null>(null);

  type SpanDragAxis = 'left' | 'right' | 'top' | 'bottom' | 'both';

  interface SpanDragState {
    cell: GridCell;
    axis: SpanDragAxis;
    previewRow: number;
    previewCol: number;
    previewRowSpan: number;
    previewColSpan: number;
    willOverwriteVersion: boolean;
  }
  let spanDrag = $state<SpanDragState | null>(null);

  const isSingleCell = $derived(
    readerState.gridRows <= 1 && readerState.gridCols <= 1
  );

  function computeSpanPreview(clientX: number, clientY: number, cell: GridCell, axis: SpanDragAxis) {
    if (!headerGridEl) {
      return {
        row: cell.row,
        col: cell.col,
        rowSpan: cell.rowSpan,
        colSpan: cell.colSpan,
        willOverwriteVersion: false
      };
    }
    const rect = headerGridEl.getBoundingClientRect();
    const cols = Math.max(1, readerState.gridCols);
    const rows = Math.max(1, readerState.gridRows);

    const relX = Math.max(0, Math.min(rect.width - 1, clientX - rect.left));
    const relY = Math.max(0, Math.min(rect.height - 1, clientY - rect.top));

    const targetCol = Math.min(cols - 1, Math.floor((relX / rect.width) * cols));
    const targetRow = Math.min(rows - 1, Math.floor((relY / rect.height) * rows));

    let previewCol = cell.col;
    let previewColSpan = cell.colSpan;
    if (axis === 'right' || axis === 'both') {
      previewColSpan = Math.max(1, Math.min(cols - cell.col, targetCol - cell.col + 1));
    } else if (axis === 'left') {
      const rightEdge = cell.col + cell.colSpan;
      previewCol = Math.max(0, Math.min(rightEdge - 1, targetCol));
      previewColSpan = rightEdge - previewCol;
    }

    let previewRow = cell.row;
    let previewRowSpan = cell.rowSpan;
    if (axis === 'bottom' || axis === 'both') {
      previewRowSpan = Math.max(1, Math.min(rows - cell.row, targetRow - cell.row + 1));
    } else if (axis === 'top') {
      const bottomEdge = cell.row + cell.rowSpan;
      previewRow = Math.max(0, Math.min(bottomEdge - 1, targetRow));
      previewRowSpan = bottomEdge - previewRow;
    }

    let willOverwriteVersion = false;
    for (let r = previewRow; r < previewRow + previewRowSpan; r++) {
      for (let c = previewCol; c < previewCol + previewColSpan; c++) {
        if (r === cell.row && c === cell.col) continue;
        if (readerState.versionGrid[r]?.[c]) {
          willOverwriteVersion = true;
          break;
        }
      }
      if (willOverwriteVersion) break;
    }

    return {
      row: previewRow,
      col: previewCol,
      rowSpan: previewRowSpan,
      colSpan: previewColSpan,
      willOverwriteVersion
    };
  }

  function startSpanDrag(e: PointerEvent, cell: GridCell, axis: SpanDragAxis) {
    e.preventDefault();
    e.stopPropagation();

    const initial = computeSpanPreview(e.clientX, e.clientY, cell, axis);
    spanDrag = {
      cell,
      axis,
      previewRow: initial.row,
      previewCol: initial.col,
      previewRowSpan: initial.rowSpan,
      previewColSpan: initial.colSpan,
      willOverwriteVersion: initial.willOverwriteVersion
    };

    const onMove = (moveEvent: PointerEvent) => {
      if (!spanDrag) return;
      const next = computeSpanPreview(moveEvent.clientX, moveEvent.clientY, cell, axis);
      spanDrag = {
        ...spanDrag,
        previewRow: next.row,
        previewCol: next.col,
        previewRowSpan: next.rowSpan,
        previewColSpan: next.colSpan,
        willOverwriteVersion: next.willOverwriteVersion
      };
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      if (spanDrag) {
        readerState.setCellRect(
          spanDrag.cell.row,
          spanDrag.cell.col,
          spanDrag.previewRow,
          spanDrag.previewCol,
          spanDrag.previewRowSpan,
          spanDrag.previewColSpan
        );
        spanDrag = null;
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  }

  function findAdjacentCell(row: number, col: number): GridCell | undefined {
    return readerState.gridCells.find((c) => c.row === row && c.col === col);
  }

  function toggleFontPopover(key: string, e: MouseEvent) {
    e.stopPropagation();
    openFontPopoverKey = openFontPopoverKey === key ? null : key;
  }

  function handleWindowPointerDown(e: PointerEvent) {
    if (!openFontPopoverKey) return;
    const target = e.target as HTMLElement | null;
    if (!target?.closest('[data-cell-font-popover]')) {
      openFontPopoverKey = null;
    }
  }

  function handleWindowKeyDown(e: KeyboardEvent) {
    if (e.key === 'Escape' && openFontPopoverKey) {
      openFontPopoverKey = null;
    }
  }
</script>

<svelte:window onpointerdown={handleWindowPointerDown} onkeydown={handleWindowKeyDown} />
{#snippet notBase(text:string)}
{#if size.current!='base'}
{text}
{/if}
{/snippet}

<div id="grid-header"
class="{readerState.gridHeaderExpanded ? 'flex pt-5' : 'hidden pt-2'} flex-col gap-2 mb-4 sticky top-10 sm:top-20 md:top-25 lg:top-27
pb-2.5 border-b border-rule z-20 shadow-xs">
  <div class="flex items-center justify-between px-4 sm:px-5 text-xs font-semibold text-ink-soft">
    <span class="flex items-center gap-1.5">
      <span class="w-2 h-2 rounded-full bg-link inline-block"></span>
      {@render notBase('Verse Grid ')}Layout: <strong class="text-ink">{readerState.versionGrid.length} 
        {size.current != 'base' ? (readerState.versionGrid.length === 1 ? ('Row') : ('Rows')): ''} × 
        {readerState.versionGrid[0]?.length || 0} {size.current!='base' ? (readerState.versionGrid[0]?.length === 1 ? 'Col' : 'Cols') : '' }</strong>
    </span>
    <div class="flex items-center gap-2">
      <button
        type="button"
        class="px-2.5 py-1 rounded border border-rule hover:bg-rule active:scale-95 cursor-pointer flex items-center gap-1 text-xs font-medium text-ink transition-transform"
        onclick={() => (readerState.showGridPresets = !readerState.showGridPresets)}
        title="Choose or save a grid layout preset (p)"
        aria-expanded={readerState.showGridPresets}
      >
        Presets
      </button>
      <button
        type="button"
        disabled={isSingleCell}
        class="px-2.5 py-1 rounded border border-rule hover:bg-rule active:scale-95 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 text-xs font-medium text-ink transition-transform"
        onclick={() => readerState.transposeGrid()}
        title="Swap grid rows and columns"
        aria-label="Transpose grid rows and columns"
      >
        <span>⇄</span>{@render notBase(' Transpose')}
      </button>
      <button 
        type="button"
        class="px-2.5 py-1 rounded border border-rule hover:bg-rule active:scale-95 cursor-pointer flex items-center gap-1 text-xs font-medium text-ink transition-transform"
        onclick={() => readerState.addColumn()}
        title="Add a parallel column"
      >
        <span class="font-bold">+</span>{@render notBase('Add')} Col{@render notBase('umn')}
      </button>
      <button 
        type="button"
        class="px-2.5 py-1 rounded border border-rule hover:bg-rule active:scale-95 cursor-pointer flex items-center gap-1 text-xs font-medium text-ink transition-transform"
        onclick={() => readerState.addRow()}
        title="Add a parallel row"
      >
        <span class="font-bold">+</span>{@render notBase('Add')} Row
      </button>
    </div>
  </div>

  {#if readerState.versionGrid[0].length > 1}
    {@const row1 = readerState.versionGrid[0]}
     <div class="grid gap-6" style="grid-template-columns: repeat({row1.length > 0 ? (size.current == 'base' ? 3 : row1.length) : 1}, minmax(0, 1fr))">
        {#each row1 as colVersion, cIdx}
        <div class="relative flex gap-0">
              <button 
                type="button"
                class="text-ink-soft self-center center text-center
                 hover:text-red-500 text-xs group-hover:opacity-100 
                 transition-opacity m-auto p-0.5 rounded hover:bg-red-50 my-0 dark:hover:bg-red-950/30"
                onclick={() => readerState.removeColumn(cIdx)}
                title="Remove column {cIdx + 1}"
                aria-label="Remove column {cIdx + 1}"
              >✕<span class="hidden sm:inline">&nbsp; Remove </span>  Col<span class="hidden sm:inline">umn</span> {cIdx+1}</button>
            </div>
        {/each}
     </div>     
        {/if}
  {#if readerState.gridRows > 1}
    <div class="flex flex-wrap items-center gap-2 px-4 sm:px-5 text-[11px] font-semibold text-ink-soft">
      <span>Rows:</span>
      {#each readerState.versionGrid as _, rIdx}
        <button
          type="button"
          class="px-2 py-0.5 rounded border border-rule/70 hover:border-red-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer flex items-center gap-1 font-normal transition-colors"
          onclick={() => readerState.removeRow(rIdx)}
          title="Remove row {rIdx + 1}"
          aria-label="Remove row {rIdx + 1}"
        >
          <span>Row {rIdx + 1}</span>
          <span aria-hidden="true">✕</span>
        </button>
      {/each}
    </div>
  {/if}

  <div class="px-4 sm:px-5">
    <div
      bind:this={headerGridEl}
      class="grid gap-6 verse-grid relative"
      style="grid-template-columns: repeat({readerState.gridCols > 0 ? readerState.gridCols : 1}, minmax(0, 1fr)); grid-template-rows: repeat({readerState.gridRows > 0 ? readerState.gridRows : 1}, auto);"
    >
      {#each readerState.gridCells as cell (cell.id)}
        {@const rIdx = cell.row}
        {@const cIdx = cell.col}
        {@const cellVersion = cell.version}
        {@const align = readerState.getCellAlign(rIdx, cIdx)}
        {@const cellScale = readerState.getCellFontScale(rIdx, cIdx)}
        {@const cellScalePct = Math.round(cellScale * 100)}
        {@const popoverKey = `${rIdx}-${cIdx}`}
        {@const isPopoverOpen = openFontPopoverKey === popoverKey}
        {@const rightNeighbor = cIdx + cell.colSpan < readerState.gridCols ? findAdjacentCell(rIdx, cIdx + cell.colSpan) : undefined}
        {@const bottomNeighbor = rIdx + cell.rowSpan < readerState.gridRows ? findAdjacentCell(rIdx + cell.rowSpan, cIdx) : undefined}
        {@const isSpanned = cell.rowSpan > 1 || cell.colSpan > 1}

        <div
          style="grid-column: {cIdx + 1} / span {cell.colSpan}; grid-row: {rIdx + 1} / span {cell.rowSpan};"
          class="relative flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 transition-colors shadow-xs {cellVersion ? 'bg-page border border-rule/60 group hover:border-link' : 'bg-page/50 border border-dashed border-rule/80 opacity-85 hover:opacity-100 hover:border-link'}"
        >
          <select 
            class="font-bold text-sm bg-transparent cursor-pointer appearance-none text-center focus:outline-none truncate w-full min-w-0 {cellVersion ? 'text-ink' : 'text-ink-soft italic font-medium'}"
            value={cellVersion ?? ''}
            onchange={(e) => {
              if (e.currentTarget.value) {
                readerState.updateCell(rIdx, cIdx, e.currentTarget.value);
              }
            }}
            aria-label="Select translation for Row {rIdx + 1}, Column {cIdx + 1}"
          >
            {#if !cellVersion}
              <option value="" disabled>— Empty —</option>
            {/if}
            {#each versionGroups as group}
              <optgroup label={group.language} class="underline text-left">
                {#each group.versions as opt}
                  <option class="text-left " value={opt}>{formatVersionLabel(opt, size.current=='base')}</option>
                {/each}
              </optgroup>
            {/each}
          </select>
          {#if isSpanned}
            <button
              type="button"
              class="h-5 px-1 rounded flex items-center justify-center text-[10px] font-mono border border-rule bg-page text-ink-soft hover:text-ink hover:border-link cursor-pointer shrink-0"
              onclick={() => readerState.splitCell(rIdx, cIdx)}
              title="Unmerge {cell.colSpan}×{cell.rowSpan} cell back to 1×1"
              aria-label="Split spanned cell at Row {rIdx + 1}, Column {cIdx + 1}"
            >
              {cell.colSpan}×{cell.rowSpan} ⤢
            </button>
          {/if}
          {#if cellVersion}
            <div class="relative shrink-0" data-cell-font-popover>
              <button
                type="button"
                class="h-5 px-1.5 rounded-full flex items-center justify-center text-[10px] font-bold border transition-all cursor-pointer shrink-0 shadow-2xs {cellScalePct !== 100 ? 'bg-blue-600 text-white border-blue-600 hover:bg-blue-700' : 'bg-page text-ink-soft border-rule hover:bg-rule hover:text-ink'}"
                onclick={(e) => toggleFontPopover(popoverKey, e)}
                title="Cell text size: {cellScalePct}% (click to adjust)"
                aria-label="Adjust text size for Row {rIdx + 1}, Column {cIdx + 1}"
                aria-expanded={isPopoverOpen}
              >
                {cellScalePct === 100 ? 'Aa' : `${cellScalePct}%`}
              </button>

              {#if isPopoverOpen}
                <div
                  class="absolute right-0 top-7 z-40 w-48 rounded-lg border border-rule bg-page p-2.5 shadow-lg text-ink flex flex-col gap-2"
                >
                  <div class="flex items-center justify-between text-[11px] font-semibold">
                    <span>Column Size</span>
                    <button
                      type="button"
                      class="font-mono text-link hover:underline cursor-pointer"
                      onclick={() => readerState.resetCellFontScale(rIdx, cIdx)}
                      title="Reset to 100%"
                    >
                      {cellScalePct}% (Reset)
                    </button>
                  </div>
                  <div class="flex items-center gap-1.5">
                    <button
                      type="button"
                      class="px-1.5 py-0.5 rounded border border-rule text-xs font-serif font-bold hover:bg-rule cursor-pointer"
                      onclick={() => readerState.stepCellFontScale(rIdx, cIdx, -0.1)}
                      title="Decrease text size"
                      aria-label="Decrease text size"
                    >
                      A-
                    </button>
                    <input
                      type="range"
                      min="50"
                      max="200"
                      step="5"
                      value={cellScalePct}
                      oninput={(e) => readerState.setCellFontScale(rIdx, cIdx, parseInt(e.currentTarget.value, 10) / 100)}
                      class="w-full cursor-pointer accent-blue-600"
                      aria-label="Text size percentage for Row {rIdx + 1}, Column {cIdx + 1}"
                    />
                    <button
                      type="button"
                      class="px-1.5 py-0.5 rounded border border-rule text-sm font-serif font-bold hover:bg-rule cursor-pointer"
                      onclick={() => readerState.stepCellFontScale(rIdx, cIdx, 0.1)}
                      title="Increase text size"
                      aria-label="Increase text size"
                    >
                      A+
                    </button>
                  </div>
                </div>
              {/if}
            </div>
            <button
              type="button"
              class="grid-cell-text-direction-button w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold border transition-all cursor-pointer shrink-0 shadow-2xs {align !== 'left' ? 'bg-blue-600 text-white border-blue-600 hover:bg-blue-700' : 'bg-page text-ink-soft border-rule hover:bg-rule hover:text-ink'}"
              onclick={() => readerState.toggleCellAlign(rIdx, cIdx)}
              title="Text alignment: {align === 'right' ? 'Right-aligned' : align === 'center' ? 'Center-aligned' : 'Left-aligned'} (click to cycle)"
              aria-label="Cycle text alignment for Row {rIdx + 1}, Column {cIdx + 1}"
            >
              {align === 'right' ? 'R' : align === 'center' ? 'C' : 'L'}
            </button>
            <button
              type="button"
              disabled={readerState.nonBlankCellCount <= 1}
              class="w-4 h-4 rounded flex items-center justify-center text-xs text-ink-soft hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer shrink-0 transition-colors"
              onclick={() => readerState.clearCell(rIdx, cIdx)}
              title={readerState.nonBlankCellCount <= 1 ? 'Cannot remove the last remaining version' : 'Remove version from this cell (leave blank)'}
              aria-label="Clear cell Row {rIdx + 1}, Column {cIdx + 1}"
            >
              ×
            </button>
          {/if}

          <!-- Drag-border span handles (left, right, top, bottom, corner) -->
          {#if readerState.gridCols > 1}
            <!-- svelte-ignore a11y_no_static_element_interactions -->
            <div
              class="hidden sm:block absolute top-1 bottom-1 -left-1 w-2 cursor-ew-resize touch-none hover:bg-link/40 rounded-l transition-colors z-10"
              onpointerdown={(e) => startSpanDrag(e, cell, 'left')}
              title="Drag left border horizontally to span or shrink columns"
            ></div>
            <!-- svelte-ignore a11y_no_static_element_interactions -->
            <div
              class="hidden sm:block absolute top-1 bottom-1 -right-1 w-2 cursor-ew-resize touch-none hover:bg-link/40 rounded-r transition-colors z-10"
              onpointerdown={(e) => startSpanDrag(e, cell, 'right')}
              title="Drag right border horizontally to span or shrink columns"
            ></div>
          {/if}
          {#if readerState.gridRows > 1}
            <!-- svelte-ignore a11y_no_static_element_interactions -->
            <div
              class="hidden sm:block absolute left-1 right-1 -top-1 h-2 cursor-ns-resize touch-none hover:bg-link/40 rounded-t transition-colors z-10"
              onpointerdown={(e) => startSpanDrag(e, cell, 'top')}
              title="Drag top border vertically to span or shrink rows"
            ></div>
            <!-- svelte-ignore a11y_no_static_element_interactions -->
            <div
              class="hidden sm:block absolute left-1 right-1 -bottom-1 h-2 cursor-ns-resize touch-none hover:bg-link/40 rounded-b transition-colors z-10"
              onpointerdown={(e) => startSpanDrag(e, cell, 'bottom')}
              title="Drag bottom border vertically to span or shrink rows"
            ></div>
          {/if}
          {#if readerState.gridCols > 1 && readerState.gridRows > 1}
            <!-- svelte-ignore a11y_no_static_element_interactions -->
            <div
              class="hidden sm:block absolute -right-1 -bottom-1 w-3 h-3 cursor-nwse-resize touch-none hover:bg-link/50 rounded-br z-20"
              onpointerdown={(e) => startSpanDrag(e, cell, 'both')}
              title="Drag corner to span columns and rows"
            ></div>
          {/if}

          {#if rightNeighbor}
            <button
              type="button"
              class="absolute -right-[22px] top-1/2 -translate-y-1/2 z-20 w-5 h-5 rounded-full flex items-center justify-center text-[10px] border border-rule/70 bg-page text-ink-soft hover:text-ink hover:border-link hover:bg-rule/40 cursor-pointer transition-colors shadow-2xs"
              onclick={() => readerState.swapCells(rIdx, cIdx, rightNeighbor.row, rightNeighbor.col)}
              title="Swap with adjacent cell"
              aria-label="Swap Row {rIdx + 1} Column {cIdx + 1} with Row {rightNeighbor.row + 1} Column {rightNeighbor.col + 1}"
            >
              ⇄
            </button>
          {/if}
          {#if bottomNeighbor}
            <button
              type="button"
              class="absolute -bottom-[22px] left-1/2 -translate-x-1/2 z-20 w-5 h-5 rounded-full flex items-center justify-center text-[10px] border border-rule/70 bg-page text-ink-soft hover:text-ink hover:border-link hover:bg-rule/40 cursor-pointer transition-colors shadow-2xs"
              onclick={() => readerState.swapCells(rIdx, cIdx, bottomNeighbor.row, bottomNeighbor.col)}
              title="Swap with cell below"
              aria-label="Swap Row {rIdx + 1} Column {cIdx + 1} with Row {bottomNeighbor.row + 1} Column {bottomNeighbor.col + 1}"
            >
              ⇅
            </button>
          {/if}
        </div>
      {/each}

      {#if spanDrag}
        <div
          style="grid-column: {spanDrag.previewCol + 1} / span {spanDrag.previewColSpan}; grid-row: {spanDrag.previewRow + 1} / span {spanDrag.previewRowSpan};"
          class="pointer-events-none z-30 rounded-md border-2 {spanDrag.willOverwriteVersion ? 'border-amber-500 bg-amber-500/15' : 'border-link bg-link/15'}"
          aria-hidden="true"
        ></div>
      {/if}
    </div>
  </div>
</div>

<GridPresetsModal />

<style>


  :root[data-theme='light'] {
      --bgblend: black;
  }

  :root[data-theme='dark'] {
      --bgblend: white;
  }
   #grid-header{ 
    background-color: color-mix(in srgb, var(--bg-content, white) 90%, 
          color-mix(in srgb, var(--bgblend) 75%, transparent 20%) 10%); 
    box-shadow: 2px 2px 10px color-mix(in srgb, var(--bgblend) 30%, transparent 80%);
    
  }
  
  
</style>