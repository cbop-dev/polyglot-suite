<script lang="ts">
  import { Modal2 } from '@polyglot/lemma-ui';
  import {
    GRID_PRESETS,
    inferPresetTestament,
    parseGridCellToken,
    type GridPreset,
    type PresetTestament
  } from '$lib/config/gridPresets';
  import { normalizeBookName } from '$lib/config/canonicalBooks.generated';
  import { readerState } from '$lib/stores/readerState.svelte';

  let newPresetName = $state('');

  const currentTestament = $derived.by<PresetTestament>(() => {
    if (readerState.viewMode === 'custom') return 'both';
    const def = normalizeBookName(readerState.selectedBook);
    if (!def) return 'both';
    if (def.testament === 'nt') return 'nt';
    // Treat OT and Apocrypha/Deuterocanonical as OT-compatible
    return 'ot';
  });

  function getPresetTestament(preset: GridPreset): PresetTestament {
    return preset.testament ?? inferPresetTestament(preset.layout);
  }

  function isPresetCompatible(preset: GridPreset): boolean {
    const pt = getPresetTestament(preset);
    if (pt === 'both' || currentTestament === 'both') return true;
    return pt === currentTestament;
  }

  function sortByCompatibility(presets: GridPreset[]): GridPreset[] {
    return [...presets].sort((a, b) => {
      const aCompat = isPresetCompatible(a) ? 0 : 1;
      const bCompat = isPresetCompatible(b) ? 0 : 1;
      return aCompat - bCompat;
    });
  }

  const sortedCustomPresets = $derived(sortByCompatibility(readerState.customGridPresets));
  const sortedBuiltInPresets = $derived(sortByCompatibility(GRID_PRESETS));

  function isPresetActive(layout: (string | null)[][]): boolean {
    const current = readerState.serializeGridTokens();
    if (current.length !== layout.length) return false;
    return layout.every(
      (row, rIdx) =>
        current[rIdx]?.length === row.length &&
        row.every((ver, cIdx) => current[rIdx]?.[cIdx] === ver)
    );
  }

  async function applyPreset(preset: GridPreset) {
    await readerState.setDisplayGrid(preset.layout);
    readerState.showGridPresets = false;
  }

  function handleSavePreset(e: SubmitEvent) {
    e.preventDefault();
    if (readerState.saveCustomGridPreset(newPresetName)) {
      newPresetName = '';
    }
  }
</script>

{#snippet presetCard(preset: GridPreset, isCustom: boolean)}
  {@const active = isPresetActive(preset.layout)}
  {@const compatible = isPresetCompatible(preset)}
  {@const pt = getPresetTestament(preset)}
  <div
    class="relative rounded-lg border transition-colors {active
      ? 'border-link bg-link/5'
      : 'border-rule bg-page hover:border-link hover:bg-rule/30'} {compatible ? '' : 'opacity-60'}"
  >
    <button
      type="button"
      class="w-full text-left p-3 cursor-pointer"
      onclick={() => applyPreset(preset)}
    >
      <div class="flex items-center justify-between gap-2 mb-1 {isCustom ? 'pr-6' : ''}">
        <span class="font-semibold text-sm text-ink">{preset.name}</span>
        <div class="flex items-center gap-1.5 shrink-0">
          {#if !compatible}
            <span
              class="px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider rounded border border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300"
              title="This preset uses {pt.toUpperCase()}-only versions while viewing an {currentTestament.toUpperCase()} book"
            >
              {pt.toUpperCase()} only
            </span>
          {/if}
          {#if active}
            <span
              class="px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded bg-link text-white"
            >
              Active
            </span>
          {/if}
          <span class="text-[11px] font-mono text-ink-soft">
            {preset.layout.length}×{preset.layout[0]?.length ?? 0}
          </span>
        </div>
      </div>

      {#if preset.description}
        <p class="text-xs text-ink-soft mb-2.5">{preset.description}</p>
      {/if}

      <div
        class="grid gap-1.5 mt-1.5"
        style="grid-template-columns: repeat({Math.max(1, ...preset.layout.map((r) => r.length))}, minmax(0, 1fr))"
      >
        {#each preset.layout as row, rIdx}
          {#each row as rawToken, cIdx}
            {@const tok = parseGridCellToken(rawToken)}
            {#if !tok.isCovered}
              <div
                style="grid-column: {cIdx + 1} / span {tok.colSpan}; grid-row: {rIdx + 1} / span {tok.rowSpan};"
                class="px-2 py-1 rounded border text-center text-xs font-semibold truncate flex items-center justify-center {tok.version ? 'border-rule/70 bg-base-200/40 text-ink' : 'border-dashed border-rule/50 text-ink-soft/60'}"
              >
                {tok.version ?? '—'}
              </div>
            {/if}
          {/each}
        {/each}
      </div>
    </button>

    {#if isCustom}
      <button
        type="button"
        class="absolute top-2.5 right-2.5 w-5 h-5 rounded flex items-center justify-center text-xs text-ink-soft hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
        onclick={(e) => {
          e.stopPropagation();
          readerState.deleteCustomGridPreset(preset.name);
        }}
        title="Delete saved preset"
        aria-label="Delete preset {preset.name}"
      >
        ✕
      </button>
    {/if}
  </div>
{/snippet}

<Modal2
  bind:showModal={readerState.showGridPresets}
  title="Grid Layout Presets"
  onclose={() => {
    readerState.showGridPresets = false;
  }}
>
  <div class="p-4 sm:p-6 text-ink">
    <div class="flex items-center justify-between gap-2 mb-4 pb-2 border-b border-rule">
      <span class="text-xl font-bold">Grid Layout Presets</span>
      <span class="text-xs text-ink-soft">Click a preset to apply</span>
    </div>

    <form class="flex items-center gap-2 mb-5" onsubmit={handleSavePreset}>
      <input
        type="text"
        bind:value={newPresetName}
        placeholder="Save current grid as preset..."
        class="flex-1 min-w-0 px-2.5 py-1.5 text-sm rounded border border-rule bg-page text-ink placeholder:text-ink-soft focus:outline-none focus:border-link"
        aria-label="New preset name"
      />
      <button
        type="submit"
        disabled={!newPresetName.trim()}
        class="px-3 py-1.5 rounded text-xs font-semibold bg-link text-white hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shrink-0 transition-opacity"
      >
        Save Current
      </button>
    </form>

    <div class="space-y-5">
      {#if sortedCustomPresets.length > 0}
        <div>
          <h3 class="text-xs font-semibold uppercase tracking-wider text-ink-soft mb-2">
            My Presets
          </h3>
          <div class="space-y-2.5">
            {#each sortedCustomPresets as preset (preset.name)}
              {@render presetCard(preset, true)}
            {/each}
          </div>
        </div>
      {/if}

      <div>
        {#if sortedCustomPresets.length > 0}
          <h3 class="text-xs font-semibold uppercase tracking-wider text-ink-soft mb-2">
            Built-in Presets
          </h3>
        {/if}
        <div class="space-y-2.5">
          {#each sortedBuiltInPresets as preset (preset.name)}
            {@render presetCard(preset, false)}
          {/each}
        </div>
      </div>
    </div>
  </div>
</Modal2>
