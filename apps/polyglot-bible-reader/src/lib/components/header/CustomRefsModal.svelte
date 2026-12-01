<script lang="ts">
  import { readerState } from '$lib/stores/readerState.svelte';
  import {
    verifyCustomRefsForVersion,
    type RefValidationResult
  } from '$lib/services/bibleDataLoader';
  import { formatBibRefs } from '@polyglot/bible';

  let draftInput = $state('');
  let isVerifying = $state(false);
  let validation = $state<RefValidationResult | null>(null);

  $effect(() => {
    if (readerState.customRefsModalOpen) {
      draftInput = readerState.customRefsInput || '';
      validation = null;
    }
  });

  function autofocus(node: HTMLElement) {
    node.focus();
    if (node instanceof HTMLTextAreaElement || node instanceof HTMLInputElement) {
      node.select();
    }
    requestAnimationFrame(() => {
      node.focus();
    });
  }

  function closeModal() {
    readerState.customRefsModalOpen = false;
  }

  async function handleVerify() {
    isVerifying = true;
    try {
      validation = await verifyCustomRefsForVersion(draftInput, readerState.selectedVersion);
    } finally {
      isVerifying = false;
    }
  }

  async function handleSubmit() {
    isVerifying = true;
    try {
      const res = await readerState.loadCustomRefs(draftInput, true);
      if (!res.ok && res.validation) {
        validation = res.validation;
      }
    } finally {
      isVerifying = false;
    }
  }

  function handleFormat() {
    const trimmed = draftInput.trim();
    if (!trimmed) return;
    const formatted = formatBibRefs(trimmed);
    if (formatted) {
      draftInput = formatted;
      validation = null;
    }
  }

  function handleClear() {
    draftInput = '';
    validation = null;
  }

  async function handleBackToChapter() {
    await readerState.exitCustomRefsMode();
    closeModal();
  }

  function handleKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      e.stopPropagation();
      closeModal();
    } else if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      e.stopPropagation();
      handleSubmit();
    }
  }

  function kindBadge(kind: 'syntax' | 'book' | 'chapter' | 'verse'): string {
    switch (kind) {
      case 'book':
        return 'Book';
      case 'chapter':
        return 'Chapter';
      case 'verse':
        return 'Verse';
      default:
        return 'Format';
    }
  }
</script>

{#if readerState.customRefsModalOpen}
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
  <div
    class="fixed inset-0 bg-black/20 z-50 flex items-center justify-center p-4"
    style="z-index: 1300;"
    onclick={closeModal}
  >
    <div
      class="bg-page border border-rule rounded-lg shadow-xl p-4 sm:p-5 z-10 max-h-[85vh] flex flex-col w-full max-w-2xl text-ink"
      onclick={(e) => e.stopPropagation()}
      role="dialog"
      tabindex="-1"
      aria-modal="true"
      aria-labelledby="custom-refs-modal-title"
    >
      <div class="flex items-center justify-between gap-2 mb-3 pb-2 border-b border-rule">
        <div>
          <h3 id="custom-refs-modal-title" class="font-bold text-lg">
            Custom Biblical References
          </h3>
          <p class="text-xs text-ink-soft">
            Enter one or more references separated by semicolons (verified against <strong>{readerState.selectedVersion}</strong>).
          </p>
        </div>
        <button
          type="button"
          class="text-ink-soft hover:text-ink px-2 py-1 rounded hover:bg-rule/40 cursor-pointer text-sm"
          onclick={closeModal}
          aria-label="Close custom references modal"
        >
          ✕
        </button>
      </div>

      <div class="space-y-3 overflow-y-auto pr-0.5">
        <div>
          <label for="custom-refs-input" class="block text-xs font-semibold text-ink-soft mb-1">
            References (e.g. <code>Gen 1:1-3; Ps 23:1-2</code>)
          </label>
          <textarea
            id="custom-refs-input"
            rows="3"
            bind:value={draftInput}
            use:autofocus
            oninput={() => { validation = null; }}
            onkeydown={handleKeydown}
            placeholder="Gen 1:1-3; Ps 23:1-2"
            class="w-full text-sm px-3 py-2 rounded-md bg-base-200/50 border border-rule focus:outline-none focus:ring-1 focus:ring-link text-ink resize-y"
          ></textarea>
          <p class="text-[11px] text-ink-soft mt-1">
            Press <kbd class="px-1 py-0.5 rounded bg-rule/40 text-[10px]">Enter</kbd> to verify &amp; load, or <kbd class="px-1 py-0.5 rounded bg-rule/40 text-[10px]">Shift+Enter</kbd> for a new line.
          </p>
        </div>

        {#if validation}
          {#if validation.isValid}
            <div class="rounded-md border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs">
              <div class="font-semibold text-emerald-700 dark:text-emerald-300 mb-1.5">
                ✓ Verified for {readerState.selectedVersion} ({validation.validSummary.length} {validation.validSummary.length === 1 ? 'passage' : 'passages'})
              </div>
              <div class="flex flex-wrap gap-1.5">
                {#each validation.validSummary as refLabel}
                  <span class="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-800 dark:text-emerald-200 font-medium">
                    {refLabel}
                  </span>
                {/each}
              </div>
            </div>
          {:else}
            <div class="rounded-md border border-amber-500/50 bg-amber-500/10 p-3 text-xs" role="alert">
              <div class="font-semibold text-amber-800 dark:text-amber-300 mb-1.5">
                ⚠ Reference verification failed for {readerState.selectedVersion}
              </div>
              <ul class="space-y-1.5 text-amber-900 dark:text-amber-200">
                {#each validation.issues as issue}
                  <li class="flex items-start gap-1.5">
                    <span class="shrink-0 px-1.5 py-0.2 rounded bg-amber-500/20 border border-amber-500/40 text-[10px] font-bold uppercase tracking-wide">
                      {kindBadge(issue.kind)}
                    </span>
                    <span>{issue.message}</span>
                  </li>
                {/each}
              </ul>
              {#if validation.validSummary.length > 0}
                <div class="mt-2 pt-2 border-t border-amber-500/20 text-[11px] text-ink-soft">
                  Valid parts: {validation.validSummary.join('; ')}
                </div>
              {/if}
            </div>
          {/if}
        {/if}
      </div>

      <div class="flex flex-wrap items-center justify-between gap-2 mt-4 pt-3 border-t border-rule">
        <div class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onclick={handleVerify}
            disabled={isVerifying}
            class="px-3 py-1.5 rounded border border-rule bg-page hover:bg-rule/40 text-xs sm:text-sm font-medium cursor-pointer disabled:opacity-50"
          >
            {isVerifying ? 'Verifying...' : 'Verify'}
          </button>
          <button
            type="button"
            onclick={handleFormat}
            disabled={!draftInput.trim()}
            class="px-3 py-1.5 rounded border border-rule bg-page hover:bg-rule/40 text-xs sm:text-sm font-medium cursor-pointer disabled:opacity-50"
            title="Sort and format references canonically"
          >
            Sort / Format
          </button>
          <button
            type="button"
            onclick={handleClear}
            disabled={!draftInput}
            class="px-3 py-1.5 rounded border border-rule bg-page hover:bg-rule/40 text-xs sm:text-sm font-medium cursor-pointer disabled:opacity-50"
          >
            Clear
          </button>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          {#if readerState.viewMode === 'custom'}
            <button
              type="button"
              onclick={handleBackToChapter}
              class="px-3 py-1.5 rounded border border-rule bg-page hover:bg-rule/40 text-xs sm:text-sm font-medium cursor-pointer"
            >
              Back to Chapter View
            </button>
          {/if}
          <button
            type="button"
            onclick={handleSubmit}
            disabled={isVerifying}
            class="px-4 py-1.5 rounded bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold cursor-pointer shadow-xs disabled:opacity-50"
          >
            Show Verses
          </button>
        </div>
      </div>
    </div>
  </div>
{/if}
