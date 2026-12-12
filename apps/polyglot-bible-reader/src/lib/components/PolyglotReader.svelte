<script lang="ts">


import { resolve } from '$app/paths';
import VerseNavPill from '$lib/components/ui/VerseNavPill.svelte';
import ReaderHeader from '$lib/components/header/ReaderHeader.svelte';
import GridHeader from '$lib/components/grid/GridHeader.svelte';
import VerseCard from '$lib/components/grid/VerseCard.svelte';
import LemmaModal from '$lib/components/lexicon/LemmaModal.svelte';
import HotkeyHelpModal from '$lib/components/ui/HotkeyHelpModal.svelte';
import BookmarksModalWrapper from '$lib/components/BookmarksModalWrapper.svelte';
import CustomRefsModal from '$lib/components/header/CustomRefsModal.svelte';
import FloatingSidePanel from '$lib/components/ui/FloatingSidePanel.svelte';
import LemmaSearchPanel from '$lib/components/search/LemmaSearchPanel.svelte';
import { hotkeyManager } from '$lib/services/hotkeyManager';
import { readerState } from '$lib/stores/readerState.svelte';
import { highlightStore } from '$lib/stores/highlightStore.svelte';
import { page } from '$app/state';
import { onMount } from 'svelte';
import { mylog } from '$lib/utils/logger';
import { formatCustomBookSection } from '@polyglot/bible';

    
let {
    version='',
    book='',
    chapter='',
    verse='',
    refs='',
    grid=[],
    meditate=false,
    highlights=''

} : {
    version: string,
    book: string,
    chapter: string,
    verse: string,
    refs?: string,
    grid: string[][],
    meditate: boolean,
    highlights?: string
} = $props();

readerState.isLoading=true;


onMount(async ()=>{
    readerState.isLoading=true;    
    readerState.closeAllPopups();
    try {
        if (highlights) {
            await highlightStore.fromUrlParam(highlights);
        }

        if(version){
            
            await readerState.selectVersion(version, false, true, Boolean(refs));
            
        }
        if(grid.length){
            await readerState.setDisplayGrid(grid, false);
//        mylog(`PolyglotReader, got/set grid array! [${grid.flat().join(',')}]`, true);
            if(!readerState.visibleVersions.includes(readerState.selectedVersion)){
                await readerState.ensureVisibleCompatibleWithSelectedVersion(false);
            }
        }
            
                

        if (book) await readerState.selectBook(book, false);
        if (chapter) await readerState.selectChapter(chapter, false);
        if(meditate){
            readerState.meditationMode=true;
        }

        if (refs) {
            const res = await readerState.loadCustomRefs(refs, true, !grid.length);
            if (!res.ok) {
                await readerState.loadCurrentChapter(!grid.length);
            }
        } else {
            await readerState.loadCurrentChapter(!grid.length);
            if (verse) {
                readerState.scrollToVerse(verse);   
            }
        }
    } finally {
        readerState.isLoading = false;
    }
});

function reloadChapter(){



};

	function onkeydown(event: KeyboardEvent) {
		hotkeyManager.handleKeyDown(event, readerState);
	}

	let customBookSections = $derived.by(() => {
		if (readerState.viewMode !== 'custom') return [];
		const sections: { bookCode: string; label: string; keys: string[] }[] = [];
		let currentGroup: { bookCode: string; keys: string[] } | null = null;

		for (const vk of readerState.verseKeys) {
			const bookCode = vk.split('-')[0];
			if (!currentGroup || currentGroup.bookCode !== bookCode) {
				currentGroup = { bookCode, keys: [vk] };
				sections.push({ bookCode, label: '', keys: currentGroup.keys });
			} else {
				currentGroup.keys.push(vk);
			}
		}

		for (const sec of sections) {
			const nativeKeys = sec.keys.map((vk) => {
				const primaryLabel = readerState.chapterDataByVerse[vk]?.[readerState.selectedVersion]?.label;
				const m = primaryLabel?.match(/(\d+):(\d+[a-z]?)$/);
				if (m) {
					return `${sec.bookCode}-${m[1]}-${m[2]}`;
				}
				return vk;
			});
			sec.label = formatCustomBookSection(nativeKeys);
		}
		return sections;
	});
$inspect('versions grid:', readerState.versionGrid);
//$inspect('params: ', page.params);
</script>

	
	
	<svelte:window {onkeydown} />
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions (because of reasons) -->
<div id="polyglot-reader-container"
class="min-h-screen bg-page text-ink font-sans p-3 sm:p-4 md:p-8 pt-0 sm:pt-0 md:pt-0 {readerState.meditationMode ? 'meditate':''}
{readerState.versionGrid[0].length>2 ? ' cols3plus ' : ''} 
"
onclick={() => {/*if (false) readerState.closeAllPopups();*/}}

>
<ReaderHeader />

<main>

<GridHeader/>

{#key `${readerState.viewMode}-${readerState.viewMode === 'custom' ? readerState.customRefsInput : `${readerState.selectedBook}-${readerState.selectedChapter}`}-${readerState.versionGrid.flat().join(',')}`}
<!-- Dynamic Grid Verse Cards -->
<div class="relative flex flex-col gap-1 max-w-full mx-auto {readerState.versionGrid[0].length==1 ?'lg:max-w-1/2':''}">
    {#if readerState.isLoading }
    <span class="inline self-center w-8 h-8 border-4 border-link border-t-transparent rounded-full animate-spin m-3"></span>
    <p class="text-center text-ink-soft py-10">{readerState.loadingMessage}</p>
    {:else}
    
    {#if readerState.viewMode === 'custom'}
        {#each customBookSections as section, sIdx (`${sIdx}-${section.bookCode}`)}
            {#if sIdx > 0}
                <hr class="my-4 border-t-2 border-rule/80 w-full" aria-hidden="true" />
            {/if}
            <h3 class="text-xs sm:text-sm font-bold uppercase tracking-wider text-ink-soft px-1 pt-1 pb-0.5 text-center">
                {section.label}
            </h3>
            {#each section.keys as v (v)}
                <VerseCard verseKey={v} />
            {/each}
        {/each}
    {:else}
        {#each readerState.verseKeys as v (v)}
            <VerseCard verseKey={v} />
        {/each}
    {/if}
    {/if}
</div>
{/key}
<!-- Open Source & Licensing Banner -->
 {#if !readerState.meditationMode}
<div class="mt-12 mb-8 mx-auto max-w-3xl border border-rule bg-page p-6 text-center rounded-lg shadow-sm sm:p-8">
    <h3 class="mb-2 text-lg font-bold">Open Source &amp; Open Data</h3>
    <p class="mx-auto mb-4 max-w-2xl text-sm text-ink-soft">
    Polyglot Bible Reader is built on open-source code (<a
        href="https://www.gnu.org/licenses/agpl-3.0.html"
        target="_blank"
        rel="noopener noreferrer"
        class="text-link underline font-semibold hover:opacity-80">AGPL-3.0</a
    >) and variously open-licensed Biblical datasets (<a
        href="https://creativecommons.org/licenses/by-sa/4.0/"
        target="_blank"
        rel="noopener noreferrer"
        class="text-link underline font-semibold hover:opacity-80">CC BY-SA 4.0</a
    > and <a href="https://creativecommons.org/licenses/by-nc/4.0/" target="_blank" rel="noopener noreferrer" class="text-link underline font-semibold hover:opacity-80">CC BY-NC 4.0 (Peshitta OT)</a>).
    </p>
    <div>
    <a href="{resolve("/")}sources-and-licenses" class="inline-flex items-center gap-2 border border-rule px-4 py-2 rounded text-sm font-medium hover:bg-rule transition-colors">
        <span>View Full Sources &amp; Licensing Framework</span>
        <span aria-hidden="true">&rarr;</span>
    </a>
    </div>
</div>

<VerseNavPill
    verses={readerState.verseKeys}
    verseLabels={readerState.viewMode === 'custom'
        ? Object.fromEntries(readerState.verseKeys.map((vk) => [vk, readerState.getCustomVerseDisplayLabel(vk)]))
        : {}}
/>
{/if}
</main>
</div>
{#if readerState.activeWord}
{#key  readerState }
<LemmaModal />
{/key}
{/if}
<HotkeyHelpModal />
<BookmarksModalWrapper />
<CustomRefsModal />
<FloatingSidePanel
	isOpen={readerState.showSearchPanel}
	onClose={() => readerState.closeSearchPanel()}
>
	{#if readerState.showSearchPanel}
		<LemmaSearchPanel />
	{/if}
</FloatingSidePanel>

<style>
@reference 'tailwindcss';
@media (max-width: 639px) {
:global(div.verse-card:not(.meditate) .verse-grid),
:global(#polyglot-reader-container.meditate.cols3plus div.verse-card .verse-grid),
:global(#grid-header .verse-grid) {
    grid-template-columns: 1fr !important;
}
:global(div.verse-card:not(.meditate) .verse-grid > *),
:global(#polyglot-reader-container.meditate.cols3plus div.verse-card .verse-grid > *),
:global(#grid-header .verse-grid > *) {
    grid-column: auto !important;
    grid-row: auto !important;
}
}

#polyglot-reader-container.meditate:not(.cols3plus){
    @apply sm:max-w-3/4 md:max-w-2/3 lg:max-w-1/2 text-center m-auto;
}

#polyglot-reader-container.meditate.cols3plus{
    @apply max-w-full lg:max-w-5/6  text-center m-auto;
}

</style>
