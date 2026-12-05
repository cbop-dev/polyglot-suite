<script lang="ts">
	import { BookmarksModal } from '@polyglot/ui';
	import { readerState } from '../stores/readerState.svelte.js';
	import { formatPageLabel } from '../config/corpora.data.js';

	let currentLocationLabel = $derived.by(() => {
		const work = readerState.currentWork;
		const pageLabel = formatPageLabel(work, readerState.currentDivision, true);
		const sectionSuffix =
			readerState.currentSection !== null ? `.${readerState.currentSection}` : '';
		return `${work.titleEnglish} ${pageLabel}${sectionSuffix}`;
	});
</script>

<BookmarksModal
	bind:open={readerState.isBookmarksModalOpen}
	bookmarks={readerState.bookmarks}
	{currentLocationLabel}
	currentLocationSublabel={readerState.currentCorpusConfig.name}
	onAdd={(note) => readerState.addBookmark(note)}
	onSelect={(id) => readerState.goToBookmark(id)}
	onRemove={(id) => readerState.removeBookmark(id)}
	onUpdateNote={(id, note) => readerState.updateBookmarkNote(id, note)}
	onClose={() => (readerState.isBookmarksModalOpen = false)}
/>
