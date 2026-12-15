<script lang="ts">
  import { getLanguageFontClass } from '@polyglot/ancient-languages';
  import { resolveCorpus } from '@polyglot/bible';
  import { CopyText, LinkIcon } from '@polyglot/lemma-ui';
  import { readerState } from '$lib/stores/readerState.svelte';
  import { formatVerseText } from '$lib/services/bibleDataLoader';
  import { dataSets, getCorrectVersionName, myDataSets } from '$lib/config/versions';
  import { size,theme } from '@polyglot/theme';
  import { findTopmostDiv } from '$lib/utils/ui-utils';
  import Icon from '../ui/Icon.svelte';
  import shareSvg from '$lib/assets/share-this.svg';
  import linkSvg from '$lib/assets/link-336.svg';
  import { highlightStore } from '$lib/stores/highlightStore.svelte';
  let { verseKey }: { verseKey: string } = $props();
  function getTopMostVerse():string{
    const topDiv = findTopmostDiv(".verse-card");
    let verse = "1";
    if (topDiv && topDiv.id){
        const idNum = topDiv.id.replace("verse-","");
        if (typeof Number(idNum)==='number')
          verse = String(idNum);
    }
    return verse;
  }

  function getURL(verse="1"){
    return readerState.generatePageStateURL(verse);
  }
  function getLangFontClass(lang = '') {
    return getLanguageFontClass(lang);
  }
</script>

<div id="verse-{verseKey}" class="relative verse-card bg-page text-xs 
{readerState.meditationMode ? 'meditate':'border-rule border-t-rule border-t-2 border-b-rule border-b-2'}">
  {#snippet verseActionButtons()}
    {@const isBookmarked = readerState.isVerseBookmarked(verseKey)}
    <CopyText
      height={10}
      tooltip="Copy URL sharing/bookmarking this verse and view"
      btnCssClass={(theme.value == 'dark' ? 'bg-white/10 hover:bg-white/60' : 'bg-gray-500/10 hover:bg-blue-500/30') + ' '}
      getTextFunc={() => getURL(verseKey)}
    >
      <LinkIcon --strokecolor={theme.value == 'dark' ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.4)'} height={8} width={10} />
    </CopyText>
    <button
      type="button"
      onclick={(e) => {
        e.stopPropagation();
        readerState.toggleVerseBookmark(verseKey);
      }}
      class="verse-bookmark-btn inline-flex items-center justify-center rounded px-1 py-0.5 transition-colors cursor-pointer {isBookmarked
        ? 'text-blue-600 dark:text-blue-400 bg-blue-500/15 hover:bg-blue-500/25'
        : (theme.value == 'dark' ? 'bg-white/10 hover:bg-white/30 text-white/50 hover:text-white/90' : 'bg-gray-500/10 hover:bg-blue-500/30 text-black/45 hover:text-black/80')}"
      title={isBookmarked ? 'Remove bookmark for this verse' : 'Bookmark this verse'}
      aria-label={isBookmarked ? `Remove bookmark for verse ${verseKey}` : `Bookmark verse ${verseKey}`}
      aria-pressed={isBookmarked}
    >
      <svg width="10" height="10" viewBox="0 0 24 24" fill={isBookmarked ? 'currentColor' : 'none'} stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
      </svg>
    </button>
  {/snippet}

  {#if !readerState.meditationMode}
    <div class="verse-row-actions hidden sm:flex absolute top-1.5 right-1.5 z-10 items-center gap-1">
      {@render verseActionButtons()}
    </div>
  {/if}
  
  <div class="grid sm:gap-6 verse-grid"
  style="grid-template-columns: repeat({readerState.gridCols > 0 ? (size.current != 'base' ? readerState.gridCols : Math.min(readerState.gridCols, 2)) : 1}, minmax(0, 1fr))"
  >
    {#each readerState.gridCells as cell (cell.id)}
      {@const rIdx = cell.row}
      {@const cIdx = cell.col}
      {@const colVersion = cell.version}
      {#if !colVersion}
        <div
          style="grid-column: {cIdx + 1} / span {cell.colSpan}; grid-row: {rIdx + 1} / span {cell.rowSpan};"
          aria-hidden="true"
        ></div>
      {:else}
        {@const corpusMeta = resolveCorpus(colVersion)}
        {@const lang = corpusMeta?.languageName ?? myDataSets.lookup(getCorrectVersionName(colVersion) ?? '')?.language}
        {@const targetLang = corpusMeta ? (corpusMeta.languageName.toLowerCase() === 'syriac' ? 'syriac' : corpusMeta.languageName.toLowerCase() === 'hebrew' ? 'hebrew' : corpusMeta.languageName.toLowerCase() === 'greek' ? 'greek' : null) : null}
        {@const langClass = getLangFontClass(lang)}
        {@const align = readerState.getCellAlign(rIdx, cIdx)}
        {@const vData = readerState.getVerseData(verseKey, colVersion)}
        {@const unformattedVerseText = vData?.omitted
          ? ''
          : (vData?.verseData?.words?.length
              ? vData.verseData.words.reduce((acc: string, w: any) => acc + w.word + (w.trailer ?? ' '), '')
              : (vData?.verseData?.text || ''))}
        {@const formattedVerseText = formatVerseText(
          unformattedVerseText,
          colVersion,
          readerState.hebrewMode,
          readerState.greekDiacritics
        )}
        {@const isRtl = (corpusMeta?.direction ?? myDataSets.lookup(colVersion)?.direction) === 'rtl'}
        <div
          style="grid-column: {cIdx + 1} / span {cell.colSpan}; grid-row: {rIdx + 1} / span {cell.rowSpan};"
          class="flex flex-col px-1.5 pt-1 {rIdx > 0 && !readerState.meditationMode ? 'border-t border-rule/30 pt-2' : ''} {align === 'right' ? 'items-end text-right' : align === 'center' ? 'items-center text-center' : 'items-start text-left'} 
          {readerState.gridCols > 1 && size.current !='base' ? (align=='right' && cIdx==0) ?'pr-0': (cIdx + cell.colSpan === readerState.gridCols) ? 'pl-0': '': ''}"
        >
          
          {#if !readerState.meditationMode}
          <div class="text-xs font-bold mb-1.5 flex items-center gap-1.5 {align === 'right' ? 'self-end text-right' : align === 'center' ? 'self-center text-center' : 'self-start text-left'} 
          {rIdx === 0 && cIdx + cell.colSpan === readerState.gridCols ? 'sm:pr-12' : ''}
          {vData?.isDivergent ? 'text-amber-600 dark:text-amber-400' : 'text-ink-soft'}">
            <span>{vData?.label}</span>
            <span class="px-1.5 py-0.2 rounded text-[10px] bg-rule/50 font-medium">({colVersion})</span>
            <span class="verse-cell-actions inline-flex sm:hidden items-center gap-1">
              {@render verseActionButtons()}
            </span>
          </div>
          {/if}
          <div
            class="verse-text {isRtl ? 'verse-text-rtl' : 'verse-text-ltr'} {align === 'right' ? 'text-right' : align === 'center' ? 'text-center' : 'text-left'} leading-snug w-full"
            style="--cell-font-scale: {readerState.getCellFontScale(rIdx, cIdx)};"
            dir={isRtl ? 'rtl' : 'ltr'}
          >
            {#if vData?.omitted}
              <span class="text-sm italic text-ink-soft font-sans" dir="ltr">[Not found in this version.]</span>
            {:else if vData?.verseData?.words || vData?.verseData?.text}
              {#if readerState.meditationMode}<CopyText tooltip={"Copy URL sharing/bookmarking this verse and view"} btnCssClass={'align-super'} btnSizeCssClass='' showButton={false} supressCopiedMsg={true} copyText={readerState.generatePageStateURL(verseKey)}><span class="text-xs font-greek">{readerState.viewMode === 'custom' ? (vData?.label || verseKey) : verseKey} </span></CopyText>{/if}
              {#if vData?.verseData?.words}
                {#each vData.verseData.words as w,wIdx}
                  {@const hl = targetLang ? highlightStore.getHighlightForToken(w, targetLang) : null}
                  {@const hlStyle = hl ? highlightStore.getInlineStyle(hl, theme.value) : ''}
                  {#if w.indent}<br />
                    <span class="inline-block pl-5" aria-hidden="true"></span>{/if}{#if !myDataSets.lookup(colVersion)?.lemmaInfoEnabled}{@const text = w.word}<span class="bible-font inline" style={hlStyle}>{text}{w.trailer ?? ''}</span>{:else}{@const text = formatVerseText(w.word, colVersion, readerState.hebrewMode, readerState.greekDiacritics)}<span aria-label="Lexeme info" 
                      class="{langClass} 
                      {readerState.enableLemmaClick? 'cursor-pointer hover:bg-rule':''} rounded focus:outline-none inline"
                      style={hlStyle}
                      onclick={(e) => { if (readerState.enableLemmaClick) {e.stopPropagation(); readerState.inspectWord(w, colVersion);} }}
                    >{text}</span>{#if (w.trailer ?? ' ')}{w.trailer ?? ' '}{/if}{/if}{#if w.para_break}<span class="block mt-2"></span>{/if}{/each}{:else if vData?.verseData?.text}
                {@const text = formatVerseText(vData.verseData.text, colVersion, readerState.hebrewMode, readerState.greekDiacritics)}
                <span class="{langClass} whitespace-pre-line">
                  {text}
                </span>
            {/if}
            {:else}
              <span class="text-sm italic text-ink-soft font-sans">[Verse text not available]</span>
            {/if}
            {#if !readerState.meditationMode}
            {#if vData?.verseData?.text}
              <span dir="ltr"><CopyText linkText="" --strokecolor={theme.value=='dark'?'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.4)'} 
              copyText={formattedVerseText} /> </span>
            {/if}
            {/if}
          </div>
        </div>
        {/if}
    {/each}
  </div>
</div>
<style>
  @reference 'tailwindcss';
  
  :root[data-theme='dark'] .verse-card {
       --tw-shadow-color: rgba(255,255,255, 30%);
  }

    :root[data-theme='light'] .verse-card {
       --tw-shadow-color: rgba(0,0,0, 30%);
  }
  .verse-card:not(.meditate){
    /*--tw-shadow-color: blue; /*rgba(blue, 100%);*/
    @apply flex flex-col gap-4  pb-1 pt-2  sm:pt-3 rounded-lg shadow-[2px_2px_3px]  transition-colors hover:drop-shadow-xl ;
  }

   .verse-card.meditate{
    
    
  }

  .verse-card.meditate .verse-separator-hr {
    display:none;
  }

   .verse-separator-hr {
    
    
    border-color: color-mix(in srgb, var(--color-ink-soft) 20%, transparent 50%);
    
    @apply w-2/3  m-auto;
  }

  .verse-grid:not(.meditate){

  }
 .verse-card.meditate{
      @apply pb-1;
      border-bottom: 1px solid color-mix(in srgb, var(--color-ink-soft, 'black') 30%, transparent 50%);

    }
  .verse-grid span{
    /*font-family: 'Ezra SIL', 'Charis SIL', "Gentium Plus", serif;*/
  }
 
  .verse-grid{
    @apply text-xl;
  }

  .verse-text-ltr {
    font-size: calc(1.25rem * var(--reading-font-scale, 1) * var(--cell-font-scale, 1));
  }

  .verse-text-rtl {
    font-size: calc(1.5rem * var(--reading-font-scale, 1) * var(--cell-font-scale, 1));
  }
</style>