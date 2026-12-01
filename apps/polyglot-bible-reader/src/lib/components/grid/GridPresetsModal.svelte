<script lang="ts">
  import { Modal2 } from '@polyglot/lemma-ui';
  import { GRID_PRESETS, type GridPreset } from '$lib/config/gridPresets';
  import { readerState } from '$lib/stores/readerState.svelte';

  let { showModal = $bindable(false) }: { showModal?: boolean } = $props();

  function isPresetActive(layout: string[][]): boolean {
    const current = readerState.versionGrid;
    if (current.length !== layout.length) return false;
    return layout.every(
      (row, rIdx) =>
        current[rIdx]?.length === row.length &&
        row.every((ver, cIdx) => current[rIdx]?.[cIdx] === ver)
    );
  }

  async function applyPreset(preset: GridPreset) {
    await readerState.setDisplayGrid(preset.layout);
    showModal = false;
  }
</script>

<Modal2
  bind:showModal
  title="Grid Layout Presets"
  onclose={() => {
    showModal = false;
  }}
>
  <div class="p-4 sm:p-6 text-ink">
    <div class="flex items-center justify-between gap-2 mb-4 pb-2 border-b border-rule">
      <span class="text-xl font-bold">Grid Layout Presets</span>
      <span class="text-xs text-ink-soft">Click a preset to apply</span>
    </div>

    <div class="space-y-3">
      {#each GRID_PRESETS as preset}
        {@const active = isPresetActive(preset.layout)}
        <button
          type="button"
          class="w-full text-left p-3 rounded-lg border transition-colors cursor-pointer {active
            ? 'border-link bg-link/5'
            : 'border-rule bg-page hover:border-link hover:bg-rule/30'}"
          onclick={() => applyPreset(preset)}
        >
          <div class="flex items-center justify-between gap-2 mb-1">
            <span class="font-semibold text-sm text-ink">{preset.name}</span>
            <div class="flex items-center gap-2 shrink-0">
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

          <div class="space-y-1.5">
            {#each preset.layout as row}
              <div
                class="grid gap-1.5"
                style="grid-template-columns: repeat({row.length > 0 ? row.length : 1}, minmax(0, 1fr))"
              >
                {#each row as version}
                  <div
                    class="px-2 py-1 rounded border border-rule/70 bg-base-200/40 text-center text-xs font-semibold text-ink truncate"
                  >
                    {version}
                  </div>
                {/each}
              </div>
            {/each}
          </div>
        </button>
      {/each}
    </div>
  </div>
</Modal2>
