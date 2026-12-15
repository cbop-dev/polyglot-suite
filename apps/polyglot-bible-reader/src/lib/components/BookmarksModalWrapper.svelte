<script lang="ts">
	import { BookmarksModal } from '@polyglot/ui';
	import { readerState } from '$lib/stores/readerState.svelte';
	import { formatBookAbbreviation } from '$lib/config/bookMapping.js';
	import { findTopmostVisibleVerseKey } from '$lib/utils/ui-utils';

	let viewportVerse = $state<string | null>(null);

	$effect(() => {
		if (readerState.isBookmarksModalOpen) {
			viewportVerse = findTopmostVisibleVerseKey() ?? readerState.lastSelectedVerse;
		}
	});

	let activeVerse = $derived(viewportVerse ?? readerState.lastSelectedVerse);

	let currentLocationLabel = $derived.by(() => {
		const verseSuffix = activeVerse ? `:${activeVerse}` : '';
		return `${formatBookAbbreviation(readerState.selectedBook)} ${readerState.selectedChapter}${verseSuffix}`;
	});
</script>

<BookmarksModal
	bind:open={readerState.isBookmarksModalOpen}
	bookmarks={readerState.bookmarks}
	{currentLocationLabel}
	currentLocationSublabel={readerState.visibleVersions.join(' / ')}
	onAdd={(note) => readerState.addBookmark(note, activeVerse)}
	onSelect={(id) => readerState.goToBookmark(id)}
	onRemove={(id) => readerState.removeBookmark(id)}
	onUpdateNote={(id, note) => readerState.updateBookmarkNote(id, note)}
	onClose={() => (readerState.isBookmarksModalOpen = false)}
/>
