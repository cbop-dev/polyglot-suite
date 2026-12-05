<script lang="ts">
	import { base } from '$app/paths';
	import { ReaderHeader, type ViewMode } from '@polyglot/ui';
	import { readerState } from '../stores/readerState.svelte.js';
	import { formatPageLabel } from '../config/corpora.data.js';
	import {Languages} from '@polyglot/ancient-languages';
/*	const version = __APP_VERSION__ ? __APP_VERSION__ : null;
	const repoHref= __APP_REPO__ ? __APP_REPO__: null;
	*/
	/**
 * Application version and repository metadata.
 * Injected at build/dev time via Vite's `define` config, with fallback defaults.
 */
	import {APP_VERSION, APP_REPO} from "../version.js";
	

	let {
		test = '',
		suiteHref = '/'
	} = $props();

	let textVersionsVisible=readerState.visibleLanguages;
	//$inspect("version: ");
</script>

<ReaderHeader
	title="Ancient Corpora"
	titleShort="Corpora"
	homeHref="{base}/"
	suiteHref={suiteHref}
	workTitle={readerState.currentWork.titleEnglish}
	workAbbrev={readerState.currentWork.abbrev}
	onOpenWorkPicker={() => (readerState.isWorkModalOpen = true)}
	locationLabel={formatPageLabel(readerState.currentWork, readerState.currentDivision, true)}
	locationShort={readerState.currentDivision}
	isMultiBook={(readerState.currentWork.pages?.length ?? readerState.currentWork.totalDivisions) > 1}
	canPrevBook={readerState.canPrevDivision}
	canNextBook={readerState.canNextDivision}
	onPrevBook={() => readerState.prevDivision()}
	onNextBook={() => readerState.nextDivision()}
	onOpenSectionPicker={() => (readerState.isDivisionModalOpen = true)}
	viewMode={readerState.viewMode as ViewMode}
	onViewModeChange={(m) => (readerState.viewMode = m as any)}
	showLayoutOptions={true}
	showBookmarks={true}
	onOpenBookmarks={() => (readerState.isBookmarksModalOpen = true)}
	showSearch={true}
	onOpenSearch={() => readerState.toggleSidePanel('search')}
	showCitation={true}
	onOpenCitation={() => (readerState.showCitationModal = true)}
	showHelp={true}
	bind:showThemeSlider={readerState.showThemeSlider}
	themeStorageKey="ne-reading-theme"
	themeWarmthStorageKey="ne-reading-warmth"
	onOpenTheme={() => readerState.toggleThemeSlider()}
	onOpenHelp={() => (readerState.showHotkeyHelp = true)}
	textVersions={readerState.currentApplicableVersions}
	bind:textVersionsVisible
	bind:layoutIsOpen={readerState.layoutIsOpen}
	version={__APP_VERSION__}
	repoHref={__APP_REPO__}
>
	{#snippet afterTitle()}
		<!-- Corpus Selector Trigger -->
		<button
			type="button"
			onclick={() => (readerState.isCorpusModalOpen = true)}
			class="corpus-picker-trigger"
			title="Choose corpus (Hot key: 'b')"
		>
			<span class="font-bold truncate">
				<span class="hidden lg:inline">{readerState.currentCorpusConfig.name}</span>
				<span class="lg:hidden">{readerState.currentCorpusConfig.badge}</span>
			</span>
			<span class="text-[10px] text-[var(--color-ink-soft)] shrink-0">▾</span>
		</button>
	{/snippet}
	<!--
	{#snippet columnToggleButtons()}
		<!-- Dynamic Version Visibility Chips 
		<div class="hidden xl:flex items-center gap-1 border-r border-[var(--color-rule)] pr-3 mr-1">
			{#each readerState.currentCorpusConfig.textVersions as ver (ver.id)}
				{@const isVisible = readerState.isLanguageVisible(ver.language || ver.id)}
				<button
					type="button"
					onclick={() => readerState.toggleLanguage(ver.language || ver.id)}
					class="px-2 py-0.5 rounded text-xs font-semibold transition-colors cursor-pointer border {isVisible ? 'bg-blue-600 text-white border-blue-600' : 'bg-transparent text-[var(--color-ink-soft)] border-[var(--color-rule)] hover:bg-[var(--color-rule)]'}"
					title="Toggle {ver.title}"
				>
					<!--<span class="hidden md:inline">{Languages.getNameFromCode(ver.language) || ver.shortTitle}</span>
					<span  class="">{Languages.getShortNameFromCode(ver.language) || ver.shortTitle}</span>
				</button>
			{/each}
		</div>
	{/snippet}-->
</ReaderHeader>
<style>
	@reference "tailwindcss";
	.corpus-picker-trigger {
		 @apply max-w-[120px] sm:max-w-[180px] md:max-w-[220px] 
		 truncate rounded-lg border border-[var(--color-rule)] bg-[var(--color-card-bg)] px-2 py-1 text-xs sm:text-sm font-semibold 
		  shadow-2xs hover:bg-[var(--color-rule)] cursor-pointer flex items-center gap-1 shrink-0;
	}
</style>