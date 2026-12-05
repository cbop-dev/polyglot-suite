<script lang="ts">
	import { BookmarksModal } from '@polyglot/ui';
	import { readerState } from '$lib/stores/readerState.svelte';
	import { formatBookAbbreviation } from '$lib/config/bookMapping.js';

	let currentLocationLabel = $derived.by(() => {
		const verseSuffix = readerState.lastSelectedVerse
			? `:${readerState.lastSelectedVerse}`
			: '';
		return `${formatBookAbbreviation(readerState.selectedBook)} ${readerState.selectedChapter}${verseSuffix}`;
	});
</script>

<BookmarksModal
	bind:open={readerState.isBookmarksModalOpen}
	bookmarks={readerState.bookmarks}
	{currentLocationLabel}
	currentLocationSublabel={readerState.visibleVersions.join(' / ')}
	onAdd={(note) => readerState.addBookmark(note)}
	onSelect={(id) => readerState.goToBookmark(id)}
	onRemove={(id) => readerState.removeBookmark(id)}
	onUpdateNote={(id, note) => readerState.updateBookmarkNote(id, note)}
	onClose={() => (readerState.isBookmarksModalOpen = false)}
/>
