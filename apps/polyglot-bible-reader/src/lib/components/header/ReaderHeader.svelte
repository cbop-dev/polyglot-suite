<script lang="ts">


  import { resolve } from '$app/paths';
  import siteLogo from '$lib/assets/logo.png';
  import prayerWhiteSvg from '$lib/assets/prayer-white.svg';
  //import prayerBlackSvg from '$lib/assets/prayer-black.svg';
  import prayerOutlineSvg from '$lib/assets/prayer-outline.svg';
  import VersionButton from '$lib/components/ui/VersionButton.svelte';
  import { versionGroups, formatVersionLabel, getVersionLanguage, dataSets } from '$lib/config/versions';
  import { formatBookAbbreviation, normalizeBookName } from '$lib/config/bookMapping.js';
  import { resolveCorpus, formatCompactRefsLabel, formatCustomVerseKey, getCanonicalBook } from '@polyglot/bible';
  import { readerState } from '$lib/stores/readerState.svelte';
  import { getLexemeExplorerUrl } from '$lib/utils/navigation';
  import { findTopmostDiv } from '$lib/utils/ui-utils';
  //import gridIcon from '$env/static/public'
  //import { expandRefs } from '$lib/utils/bible-utils';
  import GridButtonReactive from '../ui/grid-button-reactive.svelte';
  import Icon from '../ui/Icon.svelte';
  import { theme,size } from '@polyglot/theme';
  
  let displayedLanguages: string[]=$derived(Array.from(new Set(readerState.visibleVersions.map((v)=>getVersionLanguage(v)))));
  let linkCopied = $state(false);
  let copyTimeout: ReturnType<typeof setTimeout> | null = null;

  async function copyShareLink() {
    const topDiv = findTopmostDiv('.verse-card');
    const verse = topDiv?.id ? topDiv.id.replace('verse-', '') || '1' : '1';
    const url = readerState.generatePageStateURL(verse);
    try {
      await navigator.clipboard.writeText(url);
      linkCopied = true;
      if (copyTimeout) clearTimeout(copyTimeout);
      copyTimeout = setTimeout(() => {
        linkCopied = false;
      }, 2000);
    } catch {
      // Clipboard unavailable
    }
  }
  //$inspect('readerState.visibleVersions',readerState.visibleVersions);

  //$inspect('reader.showGridHeader', readerState.showGridHeader);
  $effect(()=>{
    if (readerState.meditationMode){
      readerState.gridHeaderExpanded=false;
    }
  })
  $inspect('selectedBook:', readerState.selectedBook);

  function autofocus(node: HTMLElement) {
    node.focus();
    if (node instanceof HTMLInputElement) {
      node.select();
    }
    requestAnimationFrame(() => {
      node.focus();
    });
  }

  function matchesBook(book: string, query: string): boolean {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    const formatted = formatBookAbbreviation(book).toLowerCase();
    const raw = book.toLowerCase();
    if (formatted.includes(q) || raw.includes(q)) return true;

    const canonical = normalizeBookName(book);
    if (canonical) {
      if (canonical.title.toLowerCase().includes(q)) return true;
      if (canonical.slug.toLowerCase().includes(q)) return true;
      if (canonical.code.toLowerCase().includes(q)) return true;
      if (canonical.standardAbbrev.toLowerCase().includes(q)) return true;
      if (canonical.extraAliases?.some((a) => a.toLowerCase().includes(q))) return true;
      if (canonical.nameHebrew && canonical.nameHebrew.includes(q)) return true;
      if (canonical.nameGreek && canonical.nameGreek.toLowerCase().includes(q)) return true;
      if (canonical.nameLatin && canonical.nameLatin.toLowerCase().includes(q)) return true;
    }
    return false;
  }

  function matchesVersion(ver: string, lang: string, query: string): boolean {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    if (ver.toLowerCase().includes(q)) return true;
    if (lang.toLowerCase().includes(q)) return true;
    const label = formatVersionLabel(ver).toLowerCase();
    if (label.includes(q)) return true;

    const meta = resolveCorpus(ver);
    if (meta) {
      if (meta.title.toLowerCase().includes(q)) return true;
      if (meta.searchNames && meta.searchNames.some((a) => a.toLowerCase().includes(q))) return true;
      if (meta.aliases && meta.aliases.some((a) => a.toLowerCase().includes(q))) return true;
    }

    const ds = dataSets.find((d) => d.abbrev.toLowerCase() === ver.toLowerCase());
    if (ds && ds.description) {
      if (ds.description.toLowerCase().includes(q)) return true;
    }
    return false;
  }

  let versionSearch = $state('');
  let bookSearch = $state('');
  let chapterSearch = $state('');
  let verseSearch = $state('');

  $effect(() => {
    if (!readerState.versionDropdownOpen) versionSearch = '';
  });
  $effect(() => {
    if (!readerState.bookDropdownOpen) bookSearch = '';
  });
  $effect(() => {
    if (!readerState.chapterDropdownOpen) chapterSearch = '';
  });
  $effect(() => {
    if (!readerState.verseDropdownOpen) verseSearch = '';
  });

  let filteredVersionGroups = $derived(
    versionGroups
      .map((group) => ({
        ...group,
        versions: group.versions.filter((v) => matchesVersion(v, group.language, versionSearch))
      }))
      .filter((group) => group.versions.length > 0)
  );

  let allFilteredVersions = $derived(
    filteredVersionGroups.flatMap((g) => g.versions)
  );

  let filteredBooks = $derived(
    readerState.availableBooks.filter((b) => matchesBook(b, bookSearch))
  );

  let filteredChapters = $derived.by(() => {
    const q = chapterSearch.trim();
    if (!q) return readerState.availableChapters;
    const starts = readerState.availableChapters.filter((ch) => String(ch).startsWith(q));
    const rest = readerState.availableChapters.filter((ch) => !String(ch).startsWith(q) && String(ch).includes(q));
    return [...starts, ...rest];
  });

  let compactRefs = $derived(
    formatCompactRefsLabel(readerState.customRefsItems, size.current === 'base' ? 16 : 28)
  );

  let filteredVerses = $derived.by(() => {
    const q = verseSearch.trim().toLowerCase();
    if (!q) return readerState.verseKeys;
    if (readerState.viewMode === 'custom') {
      return readerState.verseKeys.filter((v) => {
        const label = readerState.getCustomVerseDisplayLabel(v).toLowerCase();
        const stdLabel = formatCustomVerseKey(v).toLowerCase();
        return label.includes(q) || stdLabel.includes(q) || v.toLowerCase().includes(q);
      });
    }
    const starts = readerState.verseKeys.filter((v) => v.startsWith(q));
    const rest = readerState.verseKeys.filter((v) => !v.startsWith(q) && v.includes(q));
    return [...starts, ...rest];
  });

  let groupedCustomVerses = $derived.by(() => {
    if (readerState.viewMode !== 'custom') return [];
    const groups: { heading: string; items: { key: string; verseLabel: string }[] }[] = [];
    const byHeading = new Map<string, { key: string; verseLabel: string }[]>();

    for (const vKey of filteredVerses) {
      const displayLabel = readerState.getCustomVerseDisplayLabel(vKey);
      const colonMatch = displayLabel.match(/^(.+?)\s+(\d+):(\d+[a-z]?)$/);
      if (colonMatch) {
        const heading = `${colonMatch[1]} ${colonMatch[2]}`;
        const verseLabel = colonMatch[3];
        let list = byHeading.get(heading);
        if (!list) {
          list = [];
          byHeading.set(heading, list);
          groups.push({ heading, items: list });
        }
        list.push({ key: vKey, verseLabel });
      } else {
        const parts = vKey.split('-');
        if (parts.length >= 3) {
          const bookCode = parts[0];
          const chap = parts[1];
          const verseLabel = parts.slice(2).join('-');
          const displayBook = formatBookAbbreviation(getCanonicalBook(bookCode)?.standardAbbrev || bookCode);
          const heading = `${displayBook} ${chap}`;
          let list = byHeading.get(heading);
          if (!list) {
            list = [];
            byHeading.set(heading, list);
            groups.push({ heading, items: list });
          }
          list.push({ key: vKey, verseLabel });
        } else {
          const heading = 'Verses';
          let list = byHeading.get(heading);
          if (!list) {
            list = [];
            byHeading.set(heading, list);
            groups.push({ heading, items: list });
          }
          list.push({ key: vKey, verseLabel: displayLabel });
        }
      }
    }
    return groups;
  });

  function handleVersionKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      e.stopPropagation();
      readerState.closeAllPopups();
    } else if (e.key === 'Enter') {
      e.stopPropagation();
      if (allFilteredVersions.length > 0) {
        readerState.selectVersion(allFilteredVersions[0]);
        readerState.versionDropdownOpen = false;
      }
    }
  }

  function handleBookKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      e.stopPropagation();
      readerState.closeAllPopups();
    } else if (e.key === 'Enter') {
      e.stopPropagation();
      if (filteredBooks.length > 0) {
        readerState.selectBook(filteredBooks[0]);
        readerState.bookDropdownOpen = false;
      }
    }
  }

  function handleChapterKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      e.stopPropagation();
      readerState.closeAllPopups();
    } else if (e.key === 'Enter') {
      e.stopPropagation();
      if (filteredChapters.length > 0) {
        readerState.selectChapter(String(filteredChapters[0]));
        readerState.chapterDropdownOpen = false;
      }
    }
  }

  function handleVerseKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      e.stopPropagation();
      readerState.closeAllPopups();
    } else if (e.key === 'Enter') {
      e.stopPropagation();
      if (filteredVerses.length > 0) {
        readerState.scrollToVerse(filteredVerses[0]);
        readerState.verseDropdownOpen = false;
      }
    }
  }
  $inspect('showHotkeyHelp', readerState.showHotkeyHelp);
</script>

<header id="site-header" 
class="sticky top-0 z-30 bg-page pt-1 pt-0 sm:pt-1 md:pt-4 mb-3 sm:mb-5 border-b border-rule pb-1 sm:pb-2 flex 
flex-wrap sm:flex-nowrap sm:flex-row justify-between items-center 
gap-2 sm:gap-4 -mx-3 px-1 sm:-mx-4 sm:px-4 md:-mx-8 md:px-3">


  
  <!-- top left of header: Logo/title, version, info-->
  <div class="flex items-center gap-2 sm:gap-3 md:gap-4 min-w-0 mr-2 xl:mr-10 xl:max-w-5/12">
    <a href={resolve('/')} class="" target="_blank"  >
    <img
      src={siteLogo}
      alt="Polyglot Bible Reader logo"
      class="w-8 h-8 sm:w-11 sm:h-11 {readerState.meditationMode ? '' :' md:w-14 md:h-14 lg:w-16 lg:h-16'} flex-shrink-0 object-contain rounded-full shadow-xs"
    /></a>
    {#if !readerState.meditationMode}
    <div class="min-w-0">
      <h1 class="text-sm min-[360px]:text-base min-[410px]:text-md sm:text-lg lg:text-4xl font-bold tracking-tight sm:inline-flex items-center flex-wrap gap-x-1 sm:gap-x-1.5">
        <span class="truncate sm:whitespace-normal hidden sm:inline">
          Polyglot Bible <span class="hidden lg:inline"> Reader</span> 
        </span>
        
        <span class="{readerState.gridHeaderExpanded? '' : 'hidden'} sm:inline-flex items-center flex-shrink-0">
          <VersionButton />
        </span>
        <span class=" sm:inline-flex items-center flex-shrink-0">
          <a
            href="{resolve('/')}sources-and-licenses"
            class="btn btn-circle btn-ghost btn-xs text-base-content/80 
            sm:btn-sm hover:bg-base-200 hover:text-base-content inline-flex items-center justify-center rounded-full p-0.5 sm:p-1 text-ink-soft hover:text-ink hover:bg-rule/50 transition-colors align-super relative -top-0.5 sm:-top-1 ml-0.5 sm:ml-1"
            title="Sources &amp; Licenses"
            aria-label="Sources &amp; Licenses"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke-width="1.8"
              stroke="currentColor"
              class="w-3.5 h-3.5 sm:w-4.5 sm:h-4.5"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z"
              />
            </svg>
          </a>
        </span>
       <span class=" sm:inline-flex items-center flex-shrink-0">
          <button
            onclick={()=>{readerState.showHotkeyHelp=true;}}
            class="btn btn-circle btn-ghost btn-xs text-base-content/80 
            sm:btn-sm hover:bg-base-200 hover:text-base-content inline-flex items-center justify-center rounded-full p-0.5 sm:p-1 
            text-ink-soft hover:text-ink hover:bg-rule/50 transition-colors align-super relative -top-0.5 sm:-top-1 ml-0.5 sm:ml-1"
            title="Keyboard Shortcuts"
            aria-label="Show Keyboard Shorcuts Menu"
          >
           <svg  viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" fill='currentColor' class="w-3.5 h-3.5 sm:w-4.5 sm:h-4.5">
            <path fill-rule="evenodd" clip-rule="evenodd" 
            d="M7.5 1a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zm0 12a5.5 5.5 0 1 1 0-11 
            5.5 5.5 0 0 1 0 11zm1.55-8.42a1.84 1.84 0 0 0-.61-.42A2.25 2.25 0 0 0 7.53 4a2.16 2.16 0 0 0-.88.17c-.239.1-.45.254-.62.45a1.89 1.89 0 0 0-.38.62 3 3 0 0 0-.15.72h1.23a.84.84 0 0 1 .506-.741.72.72 0 0 1 .304-.049.86.86 0 0 1 .27 0 .64.64 0 0 1 .22.14.6.6 0 0 1 .16.22.73.73 0 0 1 .06.3c0 .173-.037.343-.11.5a2.4 2.4 0 0 1-.27.46l-.35.42c-.12.13-.24.27-.35.41a2.33 2.33 0 0 0-.27.45 1.18 1.18 0 0 0-.1.5v.66H8v-.49a.94.94 0 0 1 .11-.42 3.09 3.09 0 0 1 .28-.41l.36-.44a4.29 4.29 0 0 0 .36-.48 2.59 2.59 0 0 0 .28-.55 1.91 1.91 0 0 0 .11-.64 2.18 2.18 0 0 0-.1-.67 1.52 1.52 0 0 0-.35-.55zM6.8 9.83h1.17V11H6.8V9.83z"/></svg>
          </button>
        </span>
        <span class="sm:inline-flex items-center flex-shrink-0">
          <button
            onclick={() => readerState.toggleSearchPanel()}
            class="btn btn-circle btn-ghost btn-xs text-base-content/80 
            sm:btn-sm hover:bg-base-200 hover:text-base-content inline-flex items-center justify-center rounded-full p-0.5 sm:p-1 
            text-ink-soft hover:text-ink hover:bg-rule/50 transition-colors align-super relative -top-0.5 sm:-top-1 ml-0.5 sm:ml-1
            {readerState.showSearchPanel ? 'text-link bg-rule/70 font-bold' : ''}"
            title="Lexeme Search (Hotkey: /)"
            aria-label="Open Lexeme Search Panel"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="w-3.5 h-3.5 sm:w-4.5 sm:h-4.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
            </svg>
          </button>
        </span>
        <span class="sm:inline-flex items-center flex-shrink-0">
          <button
            type="button"
            onclick={() => { readerState.isBookmarksModalOpen = true; }}
            class="bookmarks-trigger-btn btn btn-circle btn-ghost btn-xs text-base-content/80 
            sm:btn-sm hover:bg-base-200 hover:text-base-content inline-flex items-center justify-center rounded-full p-0.5 sm:p-1 
            text-ink-soft hover:text-ink hover:bg-rule/50 transition-colors align-super relative -top-0.5 sm:-top-1 ml-0.5 sm:ml-1
            {readerState.isBookmarksModalOpen ? 'text-link bg-rule/70 font-bold' : ''}"
            title="Bookmarks (Hot key: 'o')"
            aria-label="Open Bookmarks"
          >
            <span class="text-xs sm:text-sm leading-none">🔖</span>
          </button>
        </span>
      </h1>
    </div>
     {/if}
  </div>
 

      
    <!--Meditation Mode button!-->
  <div class="xl:absolute xl:left-1/2 xl:-translate-x-1/2 xl:justify-center
  {readerState.meditationMode ? 'absolute left-1/2 -translate-x-1/2 justify-center -translate-y-1 sm:-translate-y-1':''}">
      <div class="relative ml-1">
      <label class="hidden {readerState.meditationMode? '': 'lg:block'} text-xs font-bold mb-1 text-center text-ink-soft" for="meditation-mode-button">Med.</label>
      <button
        id="meditation-mode-button"
        type="button"
        class=" h-[26px] min-w-[24px] sm:h-[32px] sm:min-w-[32px] px-1 sm:px-2 rounded border text-sm sm:text-md flex items-center justify-center cursor-pointer transition-colors duration-150 focus:outline-none focus:ring-1 focus:ring-blue-500 
        {readerState.meditationMode
          ? 'bg-blue-600 text-white border-blue-600 hover:bg-blue-700 shadow-xs font-bold'
          : 'bg-page text-ink-soft border-rule hover:bg-rule hover:text-ink font-normal'}"
        onclick={() => readerState.meditationMode =  !readerState.meditationMode}
        title={readerState.meditationMode
          ? 'Meditation Mode: On (click to disable)'
          : 'Meditation Mode: Off (click to enable)'}
        aria-label="Toggle Meditation Mode"
      >
        <Icon svg={readerState.meditationMode || theme.value == 'dark' ? prayerWhiteSvg :  prayerOutlineSvg } width={20} classes={[]}/>
      </button>
    </div>
  </div>
  <!-- spacer:-->
<div class="hidden xl:block xl:min-w-1/12 xl:max-w-1/12"></div>
<!-- show book / chapter in meditation mode-->
{#if readerState.meditationMode}
<div class="absolute right-1 max-w-52 sm:max-w-sm flex items-center gap-1.5">
  <div class="truncate">
    <h2 class="inline block text-md/1 sm:text-lg/1 leading-0 font-bold ">{readerState.viewMode === 'custom' ? (compactRefs.label || readerState.customRefsInput || 'Custom Refs') : `${formatBookAbbreviation(readerState.selectedBook)} ${readerState.selectedChapter}`}</h2>
    {#if size.current!='base'} <br class="leading-0"/><span class="text-xs leading-0">({readerState.visibleVersions.join('/') })</span>{/if}
  </div>
  <button
    type="button"
    class="h-[26px] min-w-[26px] px-1.5 rounded border border-rule bg-page text-ink-soft hover:text-ink hover:bg-rule flex items-center justify-center cursor-pointer transition-colors shrink-0 shadow-2xs"
    onclick={copyShareLink}
    title={linkCopied ? 'Link copied!' : 'Copy shareable link to current view'}
    aria-label="Copy shareable link to current view"
  >
    {#if linkCopied}
      <span class="text-xs font-bold text-green-600 dark:text-green-400">✓</span>
    {:else}
      <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
      </svg>
    {/if}
  </button>
</div>
{/if}
  <!-- Right side: diacritics, version, book, chapter, and verse buttson-->
  <div id="header-book-chapter-verse-selector" 
  class="lg:ml-4 {readerState.meditationMode ? '':'flex gap-1'} flex-wrap sm:gap-2.5 bg-page p-1 sm:p-2.5  
  rounded shadow-xs sm:shadow items-center flex-shrink-0 break-all xl:max-w-5/12" onclick={(e) => e.stopPropagation()}>
    

    {#if !readerState.meditationMode}
    <!-- Share / Copy Link -->
    <div class="relative">
      <label class="hidden lg:block text-xs font-bold mb-1 text-center text-ink-soft" for="header-copy-link-button">Link</label>
      <button
        id="header-copy-link-button"
        type="button"
        class="h-[26px] min-w-[28px] sm:h-[38px] sm:min-w-[38px] px-1 sm:px-2 rounded border border-rule bg-page text-ink-soft hover:bg-rule hover:text-ink flex items-center justify-center cursor-pointer transition-colors duration-150 focus:outline-none focus:ring-1 focus:ring-blue-500 shadow-xs sm:shadow-sm"
        onclick={copyShareLink}
        title={linkCopied ? 'Link copied!' : 'Copy shareable link to current view (including grid & highlights)'}
        aria-label="Copy shareable link to current view"
      >
        {#if linkCopied}
          <span class="text-xs sm:text-sm font-bold text-green-600 dark:text-green-400">✓</span>
        {:else}
          <svg class="w-3.5 h-3.5 sm:w-4 sm:h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
          </svg>
        {/if}
      </button>
    </div>

    <!-- Diacritic Controls -->
     <div id="header-diacritic-controls" class="lg:flex flex-row flex-nowrap lg:relative {readerState.showGridHeader ? 'flex' : 'hidden'} ">
     
      
      <div class="relative mr-1">
        <label class="hidden lg:block text-xs font-bold mb-1 text-center text-ink-soft" for="greek-diacritics">Lem</label>
        <button
          id="lemma-click-enable-button"
          type="button"
          class=" font-greek h-[26px] min-w-[28px] sm:h-[38px] sm:min-w-[38px] px-1 sm:px-2 rounded border text-sm sm:text-lg flex items-center justify-center cursor-pointer transition-colors duration-150 focus:outline-none focus:ring-1 focus:ring-blue-500 {readerState.enableLemmaClick
            ? 'bg-blue-600 text-white border-blue-600 hover:bg-blue-700 shadow-xs font-bold'
            : 'bg-page text-ink-soft border-rule hover:bg-rule hover:text-ink font-normal'}"
          onclick={() => {readerState.enableLemmaClick =!readerState.enableLemmaClick}}
          title={readerState.enableLemmaClick
            ? 'Click to Show Lemma Info: On (click to disable)'
            : 'Click to Show Lemma Info: Off (click to enable)'}
          aria-label="Toggle Click-to-Show Lemma Info"
        >
          <span>L</span>
        </button>
      </div>
     
      
      {#if displayedLanguages.includes("Hebrew")}
      <div class="{readerState.visibleVersions.includes("BHS") ? 'relative' : 'hidden'}">
        <label class="hidden lg:block text-xs font-bold mb-1 text-center text-ink-soft" for="hebrew-diacritics">Heb</label>
        <button
          id="hebrew-diacritics"
          type="button"
          class="font-hebrew h-[26px] min-w-[28px] sm:h-[38px] sm:min-w-[38px] px-1 sm:px-2 rounded border text-sm sm:text-lg flex items-center justify-center cursor-pointer transition-colors duration-150 focus:outline-none focus:ring-1 focus:ring-blue-500 {readerState.hebrewMode === 'all'
            ? 'bg-blue-600 text-white border-blue-600 hover:bg-blue-700 shadow-xs font-bold'
            : readerState.hebrewMode === 'vowels'
              ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/60 dark:text-blue-200 border-blue-400 dark:border-blue-600 hover:bg-blue-200 dark:hover:bg-blue-900 shadow-xs font-semibold'
              : 'bg-page text-ink-soft border-rule hover:bg-rule hover:text-ink font-normal'}"
          onclick={() => readerState.cycleHebrewMode()}
          title={readerState.hebrewMode === 'all'
            ? 'Hebrew: Vowels + Cantillation (click for vowels only)'
            : readerState.hebrewMode === 'vowels'
              ? 'Hebrew: Vowels only (click for consonants only)'
              : 'Hebrew: Consonants only (click for all markings)'}
          aria-label="Toggle Hebrew diacritics"
        >
          <span>{readerState.hebrewMode === 'all' ? 'אֶ֔' : readerState.hebrewMode === 'vowels' ? 'אָ' : 'א'}</span>
        </button>
      </div>
      {/if}
    

      {#if displayedLanguages.includes("Greek")}
      <div class="relative ml-1">
        <label class="hidden lg:block text-xs font-bold mb-1 text-center text-ink-soft" for="greek-diacritics">Grk</label>
        <button
          id="greek-diacritics"
          type="button"
          class="font-greek h-[26px] min-w-[28px] sm:h-[38px] sm:min-w-[38px] px-1 sm:px-2 rounded border text-sm sm:text-lg flex items-center justify-center cursor-pointer transition-colors duration-150 focus:outline-none focus:ring-1 focus:ring-blue-500 {readerState.greekDiacritics
            ? 'bg-blue-600 text-white border-blue-600 hover:bg-blue-700 shadow-xs font-bold'
            : 'bg-page text-ink-soft border-rule hover:bg-rule hover:text-ink font-normal'}"
          onclick={() => readerState.toggleGreekDiacritics()}
          title={readerState.greekDiacritics
            ? 'Greek diacritics: On (click to disable)'
            : 'Greek diacritics: Off (click to enable)'}
          aria-label="Toggle Greek diacritics"
        >
          <span>{readerState.greekDiacritics ? 'ἀ' : 'α'}</span>
        </button>
      </div>
      {/if}

      {#if displayedLanguages.includes("Syriac")}
      <div class="relative ml-1">
        <label class="hidden lg:block text-xs font-bold mb-1 text-center text-ink-soft" for="syriac-font-cycle">Syr</label>
        <button
          id="syriac-font-cycle"
          type="button"
          class="font-syriac h-[26px] min-w-[28px] sm:h-[38px] sm:min-w-[38px] px-1 sm:px-2 rounded border text-sm sm:text-xl flex items-center justify-center cursor-pointer transition-colors duration-150 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-page text-ink-soft border-rule hover:bg-rule hover:text-ink font-normal shadow-xs"
          style="font-family: '{readerState.selectedSyriacFont}', serif;"
          onclick={() => readerState.cycleSyriacFont()}
          title="Cycle through Syriac fonts (Current: {readerState.selectedSyriacFont})"
          aria-label="Cycle through Syriac fonts"
        >
          <span style="font-family: '{readerState.selectedSyriacFont}', serif;">ܐ</span>
        </button>
      </div>
      {/if}

      {#if displayedLanguages.includes("Hebrew") || displayedLanguages.includes("Greek") || displayedLanguages.includes("Syriac")}
        <div class="relativeh-6 sm:h-8 w-px bg-rule mx-0.5 sm:mx-1 self-end mb-1 hidden sm:inline"></div>
      {/if}
      </div>
       <!-- Version Dropdown -->
      <div class="relative">
        <label class="hidden  text-sm font-bold mb-1 lg:block">Version</label>
        <button 
          aria-label="Select version"
          class="border border-rule rounded p-1 sm:p-2 w-16 sm:w-20 md:w-20 text-xs sm:text-sm text-left bg-page flex justify-between items-center shadow-xs sm:shadow-sm cursor-pointer"
          onclick={(e) => {  e.stopPropagation(); const prev = readerState.versionDropdownOpen; readerState.closeAllPopups(); readerState.versionDropdownOpen = !prev; }}
        >
          <span class="truncate">{readerState.selectedVersion}</span>
          {#if readerState.isLoading}
            <span class="w-3 h-3 border-2 border-link border-t-transparent rounded-full animate-spin ml-0.5 shrink-0" aria-label="Loading"></span>
          {:else}
            <span class="text-[10px] sm:text-xs text-ink-soft ml-0.5">▼</span>
          {/if}
        </button>
        
        {#if readerState.versionDropdownOpen}
          <div 
            class="fixed inset-0 bg-black/20 z-50 flex items-center justify-center p-4" 
            onclick={() => readerState.versionDropdownOpen = false}
          >
            <div 
              class="bg-page border border-rule rounded-lg shadow-xl p-4 z-50 max-h-[80vh] flex flex-col w-full max-w-3xl" 
              onclick={(e) => e.stopPropagation()}
            >
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3 pb-2 border-b border-rule">
                <h3 class="font-bold text-lg">Select Bible Version</h3>
                <input
                  type="text"
                  bind:value={versionSearch}
                  use:autofocus
                  placeholder="Filter versions (e.g. Douay, Greek, King James)..."
                  class="text-sm px-3 py-1.5 rounded-md bg-base-200/50 border border-rule focus:outline-none focus:ring-1 focus:ring-link w-full sm:w-64 text-ink"
                  onkeydown={handleVersionKeydown}
                />
              </div>

              <div class="overflow-y-auto space-y-4 pr-1">
                {#if filteredVersionGroups.length > 0}
                  {#each filteredVersionGroups as group}
                    <div>
                      <div class="text-xs font-bold uppercase tracking-wider text-ink-soft mb-2 select-none border-b-1 border-rule py-1 border-(--color-rule)">
                        {group.language}
                      </div>
                      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                        {#each group.versions as v}
                          {@const meta = resolveCorpus(v)}
                          <button 
                            type="button"
                            class="p-2.5 text-left rounded-lg border transition-all cursor-pointer flex flex-col justify-between {v === readerState.selectedVersion ? 'bg-blue-500 text-white border-blue-600 font-semibold shadow-sm' : 'bg-page border-rule hover:border-link hover:bg-rule/40 text-ink'}"
                            onclick={() => { readerState.selectVersion(v); readerState.versionDropdownOpen = false; }}
                            title={meta?.title || v}
                          >
                            <div class="flex items-center justify-between">
                              <span class="font-semibold text-sm">{meta?.shortTitle || v}</span>
                              {#if v === readerState.selectedVersion}
                                <span class="text-xs ml-1 shrink-0">✓</span>
                              {/if}
                            </div>
                            {#if meta?.title && meta.title !== meta.shortTitle}
                              <span class="text-[11px] {v === readerState.selectedVersion ? 'text-white/80' : 'text-ink-soft'} line-clamp-1 mt-0.5">
                                {meta.title}
                              </span>
                            {/if}
                          </button>
                        {/each}
                      </div>
                      
                    </div>
                  {/each}
                {:else}
                  <p class="text-center text-sm text-ink-soft py-8">No versions matching "{versionSearch}"</p>
                {/if}
              </div>
            </div>
          </div>
        {/if}
      </div>
    <div class="flex flex-nowrap items-end gap-1">
      <!-- Custom References Button (expands with compact reference summary in custom mode) -->
      <div class="relative">
        <label class="hidden lg:block text-sm font-bold mb-1 opacity-0 pointer-events-none" for="custom-refs-btn">Refs</label>
        <button
          id="custom-refs-btn"
          type="button"
          aria-label="Open Custom References Modal (Hotkey: r)"
          title={readerState.viewMode === 'custom'
            ? `Custom References: ${compactRefs.full || readerState.customRefsInput} (click to edit)`
            : 'Enter Custom Biblical References (Hotkey: r)'}
          class="border rounded p-1 sm:p-2 h-[26px] sm:h-[38px] flex items-center justify-center gap-1.5 cursor-pointer transition-colors shadow-xs sm:shadow-sm {readerState.viewMode === 'custom'
            ? 'bg-blue-600 text-white border-blue-600 hover:bg-blue-700 font-semibold max-w-36 sm:max-w-56 text-xs sm:text-sm'
            : 'border-rule bg-page text-ink-soft hover:text-ink hover:bg-rule/40'}"
          onclick={(e) => {
            e.stopPropagation();
            const prev = readerState.customRefsModalOpen;
            readerState.closeAllPopups();
            readerState.customRefsModalOpen = !prev;
          }}
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0">
            <path stroke-linecap="round" stroke-linejoin="round" d="M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0ZM3.75 12h.007v.008H3.75V12Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm-.375 5.25h.007v.008H3.75v-.008Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
          </svg>
          {#if readerState.viewMode === 'custom'}
            <span class="truncate">{compactRefs.label || 'Refs'}</span>
          {/if}
        </button>
      </div>

      {#if readerState.viewMode === 'custom'}
        <!-- Mode Pill Toggle: Custom | Chapter -->
        <div class="relative">
          <label class="hidden lg:block text-sm font-bold mb-1 opacity-0 pointer-events-none">Mode</label>
          <div
            class="inline-flex items-center rounded border border-rule bg-page p-0.5 h-[26px] sm:h-[38px] shadow-xs sm:shadow-sm text-[11px] sm:text-xs"
            role="group"
            aria-label="Reader View Mode"
          >
            <button
              type="button"
              class="px-1.5 sm:px-2.5 h-full rounded-xs bg-blue-600 text-white font-semibold cursor-pointer"
              onclick={(e) => {
                e.stopPropagation();
                readerState.closeAllPopups();
                readerState.customRefsModalOpen = true;
              }}
              title="Edit custom references"
            >
              Cust<span class="hidden sm:inline">om</span>
            </button>
            <button
              type="button"
              class="px-1.5 sm:px-2.5 h-full rounded-xs text-ink-soft hover:text-ink hover:bg-rule/40 cursor-pointer transition-colors"
              onclick={(e) => {
                e.stopPropagation();
                readerState.exitCustomRefsMode();
              }}
              title="Switch back to Chapter view ({formatBookAbbreviation(readerState.selectedBook)} {readerState.selectedChapter})"
            >
              Chap<span class="hidden sm:inline">ter</span>
            </button>
          </div>
        </div>
      {:else}
      <!-- Book Selector Button -->
      <div class="relative">
        <label class="hidden lg:block text-sm font-bold mb-1">Book</label>
        <button 
          aria-label="Select book"
          class="border border-rule rounded p-1 sm:p-2 w-[4.5rem] sm:w-22 lg:w-24 text-xs sm:text-sm text-left bg-page flex justify-between items-center shadow-xs sm:shadow-sm cursor-pointer"
          onclick={(e) => { e.stopPropagation(); const prev = readerState.bookDropdownOpen; readerState.closeAllPopups(); readerState.bookDropdownOpen = !prev; }}
        >
          <span class="truncate">{formatBookAbbreviation(readerState.selectedBook)}</span>
          <span class="text-[10px] sm:text-xs text-ink-soft ml-0.5">▼</span>
        </button>
      </div>

      <!-- Chapter Selector Button -->
      <div class="relative">
        <label class="hidden lg:block text-sm font-bold mb-1" for="chapter">Chapter</label>
        <button 
          id="chapter"
          aria-label="Select chapter"
          class="border border-rule rounded p-1 sm:p-2 w-12 sm:w-14 lg:w-14 text-xs sm:text-sm text-left bg-page flex justify-between items-center shadow-xs sm:shadow-sm cursor-pointer"
          onclick={(e) => { e.stopPropagation(); const prev = readerState.chapterDropdownOpen; readerState.closeAllPopups(); readerState.chapterDropdownOpen = !prev; }}
        >
          <span class="truncate">{readerState.selectedChapter}</span>
          <span class="text-[10px] sm:text-xs text-ink-soft ml-0.5">▼</span>
        </button>
      </div>

      <!-- Verse Selector Button (Desktop) -->
      <div class="relative hidden sm:block">
        <label class="hidden lg:block text-sm font-bold mb-1" for="verse">Verse</label>
        <button 
          id="verse"
          aria-label="Select verse"
          class="border border-rule rounded p-1 sm:p-2 w-6 sm:w-12 text-xs sm:text-sm text-left bg-page flex justify-between items-center shadow-xs sm:shadow-sm cursor-pointer"
          onclick={(e) => { e.stopPropagation(); const prev = readerState.verseDropdownOpen; readerState.closeAllPopups(); readerState.verseDropdownOpen = !prev; }}
        >
          <span class="truncate">v.</span>
          <span class="text-[10px] sm:text-xs text-ink-soft ml-0.5">▼</span>
        </button>
      </div>

      <!-- Analyze Chapter in Biblical Lexeme Explorer -->
      <div class="relative hidden sm:block ml-1">
        <label class="hidden lg:block text-sm font-bold mb-1 opacity-0 pointer-events-none">Lex</label>
        <a
          href={getLexemeExplorerUrl({
            version: readerState.selectedVersion,
            book: readerState.selectedBook,
            chapter: readerState.selectedChapter,
            panel: 'book'
          })}
          target="_blank"
          rel="noopener noreferrer"
          class="border border-rule rounded p-1 sm:p-2 h-[26px] sm:h-[38px] flex items-center justify-center bg-page text-ink-soft hover:text-ink hover:bg-rule/40 transition-colors shadow-xs sm:shadow-sm"
          title="Analyze {formatBookAbbreviation(readerState.selectedBook)} {readerState.selectedChapter} in Biblical Lexeme Explorer"
          aria-label="Analyze chapter in Biblical Lexeme Explorer"
        >
          <svg class="w-4 h-4 text-link" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path>
            <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
          </svg>
        </a>
      </div>
      {/if}

      <!-- Book Selector Modal (accessible in any mode via hotkey 'b') -->
      {#if readerState.bookDropdownOpen}
        <div class="fixed inset-0 bg-black/20 z-50 flex items-center justify-center p-4" onclick={() => readerState.bookDropdownOpen = false}>
          <div class="bg-page border border-rule rounded-lg shadow-xl p-4 z-50 max-h-[80vh] flex flex-col w-full max-w-3xl" onclick={(e) => e.stopPropagation()}>
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3 pb-2 border-b border-rule">
              <h3 class="font-bold text-lg">Available Books ({readerState.selectedVersion})</h3>
              <input
                type="text"
                bind:value={bookSearch}
                use:autofocus
                placeholder="Filter books (e.g. Ex, Exodus)..."
                class="text-sm px-3 py-1.5 rounded-md bg-base-200/50 border border-rule focus:outline-none focus:ring-1 focus:ring-link w-full sm:w-64 text-ink"
                onkeydown={handleBookKeydown}
              />
            </div>
            <div class="overflow-y-auto">
              {#if filteredBooks.length > 0}
                <div class="grid grid-cols-3 md:grid-cols-6 gap-2">
                  {#each filteredBooks as book}
                    <button 
                      class="p-2 text-center text-sm rounded hover:bg-rule cursor-pointer {book === readerState.selectedBook ? 'bg-blue-500 text-white hover:bg-blue-600 font-semibold' : 'bg-page border'}"
                      onclick={() => { readerState.selectBook(book); readerState.bookDropdownOpen = false; }}
                    >
                      {formatBookAbbreviation(book)}
                    </button>
                  {/each}
                </div>
              {:else}
                <p class="text-center text-sm text-ink-soft py-8">No books matching "{bookSearch}"</p>
              {/if}
            </div>
          </div>
        </div>
      {/if}

      <!-- Chapter Selector Modal (accessible in any mode via hotkey 'c') -->
      {#if readerState.chapterDropdownOpen}
        <div class="fixed inset-0 bg-black/20 z-50 flex items-center justify-center p-4" onclick={() => readerState.chapterDropdownOpen = false}>
          <div class="bg-page border border-rule rounded-lg shadow-xl p-4 z-50 max-h-[80vh] flex flex-col w-full max-w-lg" onclick={(e) => e.stopPropagation()}>
            <div class="flex items-center justify-between gap-2 mb-3 pb-2 border-b border-rule">
              <h3 class="font-bold text-lg truncate">{formatBookAbbreviation(readerState.selectedBook)} - Chapter</h3>
              <input
                type="text"
                bind:value={chapterSearch}
                use:autofocus
                placeholder="Chapter #..."
                class="text-sm px-3 py-1 rounded-md bg-base-200/50 border border-rule focus:outline-none focus:ring-1 focus:ring-link w-28 sm:w-36 text-center text-ink"
                onkeydown={handleChapterKeydown}
              />
            </div>
            <div class="overflow-y-auto">
              {#if filteredChapters.length > 0}
                <div class="grid grid-cols-5 md:grid-cols-8 gap-2">
                  {#each filteredChapters as ch}
                    <button 
                      class="p-2 text-center rounded hover:bg-rule cursor-pointer {String(ch) === String(readerState.selectedChapter) ? 'bg-blue-500 text-white hover:bg-blue-600 font-semibold' : 'bg-page border'}"
                      onclick={() => { readerState.selectChapter(String(ch)); readerState.chapterDropdownOpen = false; }}
                    >
                      {ch}
                    </button>
                  {/each}
                </div>
              {:else}
                <p class="text-center text-sm text-ink-soft py-8">No chapters matching "{chapterSearch}"</p>
              {/if}
            </div>
          </div>
        </div>
      {/if}

      <!-- Verse Selector Modal (grouped by Book Chapter in custom mode) -->
      {#if readerState.verseDropdownOpen}
        <div class="fixed inset-0 bg-black/20 z-50 flex items-center justify-center p-4" onclick={() => readerState.verseDropdownOpen = false}>
          <div class="bg-page border border-rule rounded-lg shadow-xl p-4 z-50 max-h-[80vh] flex flex-col w-full max-w-lg" onclick={(e) => e.stopPropagation()}>
            <div class="flex items-center justify-between gap-2 mb-3 pb-2 border-b border-rule">
              <h3 class="font-bold text-lg truncate">
                {readerState.viewMode === 'custom'
                  ? 'Custom References - Jump to Verse'
                  : `${formatBookAbbreviation(readerState.selectedBook)} ${readerState.selectedChapter} - Verse`}
              </h3>
              <input
                type="text"
                bind:value={verseSearch}
                use:autofocus
                placeholder={readerState.viewMode === 'custom' ? 'Filter (e.g. Isa, 23:4)...' : 'Verse #...'}
                class="text-sm px-3 py-1 rounded-md bg-base-200/50 border border-rule focus:outline-none focus:ring-1 focus:ring-link w-32 sm:w-40 text-center text-ink"
                onkeydown={handleVerseKeydown}
              />
            </div>
            <div class="overflow-y-auto">
              {#if readerState.viewMode === 'custom'}
                {#if groupedCustomVerses.length > 0}
                  <div class="space-y-4">
                    {#each groupedCustomVerses as group}
                      <div>
                        <div class="text-xs font-bold uppercase tracking-wider text-ink-soft mb-1.5 border-b border-rule pb-1">
                          {group.heading}
                        </div>
                        <div class="grid grid-cols-5 md:grid-cols-8 gap-2">
                          {#each group.items as item}
                            <button
                              class="p-2 text-center rounded hover:bg-rule bg-page border cursor-pointer"
                              onclick={() => { readerState.scrollToVerse(item.key); readerState.verseDropdownOpen = false; }}
                              title="{group.heading}:{item.verseLabel}"
                            >
                              {item.verseLabel}
                            </button>
                          {/each}
                        </div>
                      </div>
                    {/each}
                  </div>
                {:else}
                  <p class="text-center text-sm text-ink-soft py-8">No verses matching "{verseSearch}"</p>
                {/if}
              {:else if filteredVerses.length > 0}
                <div class="grid grid-cols-5 md:grid-cols-8 gap-2">
                  {#each filteredVerses as v}
                    <button 
                      class="p-2 text-center rounded hover:bg-rule bg-page border cursor-pointer"
                      onclick={() => { readerState.scrollToVerse(v); readerState.verseDropdownOpen = false; }}
                    >
                      {v}
                    </button>
                  {/each}
                </div>
              {:else}
                <p class="text-center text-sm text-ink-soft py-8">No verses matching "{verseSearch}"</p>
              {/if}
            </div>
          </div>
        </div>
      {/if}
    </div>

    {/if}
  </div>
  
  <!-- Expand header button-->
   
  <button
    type="button"
    class="absolute left-1/2 -translate-x-1/2 {readerState.showGridHeader ? '-bottom-6' :'-bottom-3'} z-10 
    flex items-center justify-center w-6 h-6 bg-page border border-rule rounded-full 
     font-bold hover:text-ink text-gray-500  transition-colors hover:cursor-pointer "
    onclick={(e) => { /*e.stopPropagation();*/ readerState.gridHeaderExpanded = !readerState.gridHeaderExpanded; }}
    title={readerState.showGridHeader ? "Collapse Layout Options" : "Expand Layout Options"}
    aria-label={readerState.showGridHeader ? "Collapse Layout Options" : "Expand Layout Options"}
  >
  
    {#if readerState.gridHeaderExpanded}<span class="text-xl">▲</span>{:else }<GridButtonReactive />{/if}
  </button>
  
</header>
