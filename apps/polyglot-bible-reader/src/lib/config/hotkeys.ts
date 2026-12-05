import type { ReaderState } from '$lib/stores/readerState.svelte';
import { goto } from '$app/navigation';
import { resolve } from '$app/paths';
import type { HotkeyCategory, HotkeyAction as GenericHotkeyAction } from '@polyglot/ui/hotkeys';

export type { HotkeyCategory };
export type HotkeyAction = GenericHotkeyAction<ReaderState>;

export const READER_HOTKEYS: HotkeyAction[] = [
	{
		id: 'toggle-meditation',
		name: 'Toggle Meditation Mode',
		description: 'Toggle distraction-free reading mode',
		category: 'View',
		keys: ['m'],
		preventDefault: true,
		action: (state) => {
			state.toggleMeditationMode();
		}
	},
	{
		id: 'toggle-customref-modal',
		name: 'Toggle Custom Bible References Modal',
		description: 'Show or hide the custom bible references modal',
		category: 'View',
		keys: ['u'],
		preventDefault: true,
		action: (state) => {
			state.customRefsModalOpen = true;
		}
	},
	{
		id: 'toggle-grid-header',
		name: 'Toggle Grid Headers',
		description: 'Show or hide the grid column header controls',
		category: 'View',
		keys: ['g'],
		preventDefault: true,
		action: (state) => {
			state.gridHeaderExpanded = !state.gridHeaderExpanded;
		}
	},
	{
		id: 'toggle-grid-presets',
		name: 'Toggle Grid Layout Presets',
		description: 'Show or hide the grid layout presets modal',
		category: 'View',
		keys: ['p'],
		preventDefault: true,
		action: (state) => {
			state.showGridPresets = !state.showGridPresets;
		}
	},
	{
		id: 'toggle-bookmarks',
		name: 'Bookmarks',
		description: 'Open reading bookmarks modal',
		category: 'Navigation',
		keys: ['o'],
		preventDefault: true,
		action: (state) => {
			state.isBookmarksModalOpen = !state.isBookmarksModalOpen;
		}
	},
	{
		id: 'next-chapter',
		name: 'Next Chapter',
		description: 'Advance to the next chapter in the current book',
		category: 'Navigation',
		keys: [']', 'ArrowRight'],
		preventDefault: true,
		action: async (state) => {
			await state.nextChapter();
		}
	},
	{
		id: 'prev-chapter',
		name: 'Previous Chapter',
		description: 'Go to the previous chapter in the current book',
		category: 'Navigation',
		keys: ['[', 'ArrowLeft'],
		preventDefault: true,
		action: async (state) => {
			await state.prevChapter();
		}
	},
	{
		id: 'close-popups',
		name: 'Close Popups & Modals',
		description: 'Close open dialogs, modals, dropdown menus and search panel',
		category: 'General',
		keys: ['Escape'],
		preventDefault: true,
		action: (state) => {
			state.closeAllPopups();
			state.closeSearchPanel();
		}
	},
	{
		id: 'toggle-hotkey-help',
		name: 'Keyboard Shortcuts Help',
		description: 'Show the list of keyboard shortcuts',
		category: 'General',
		keys: ['?'],
		preventDefault: true,
		action: (state) => {
			state.showHotkeyHelp = !state.showHotkeyHelp;
		}
	},
	{
		id: 'open-version-dropdown',
		name: 'Select a Bible Version',
		description: 'Show the list of available Bible versions to chose from',
		category: 'Navigation',
		keys: ['v'],
		preventDefault: true,
		action: (state) => {
			state.versionDropdownOpen = true;
		}
	},
	{
		id: 'open-book-dropdown',
		name: 'Select a book',
		description: 'Show the list of available books for the current Bible version',
		category: 'Navigation',
		keys: ['b'],
		preventDefault: true,
		action: (state) => {
			state.bookDropdownOpen = true;
		}
	},
	{
		id: 'open-chapter-dropdown',
		name: 'Select a chapter',
		description: 'Show the list of verses for the current book.',
		category: 'Navigation',
		keys: ['c'],
		preventDefault: true,
		action: (state) => {
			state.chapterDropdownOpen = true;
		}
	},
	{
		id: 'open-verse-dropdown',
		name: 'Select/jump to a verse',
		description: 'Show the list of available verses for the current chapter.',
		category: 'Navigation',
		keys: ['e','j'],
		preventDefault: true,
		action: (state) => {
			state.verseDropdownOpen = true;
		}
	},
	{
		id: 'open-custom-refs-modal',
		name: 'Custom Biblical References',
		description: 'Open modal to type custom biblical references to view in parallel.',
		category: 'Navigation',
		keys: ['r'],
		preventDefault: true,
		action: (state) => {
			const prev = state.customRefsModalOpen;
			state.closeAllPopups();
			state.customRefsModalOpen = !prev;
		}
	},
	{
		id: 'cycle-hebrew-mode',
		name: 'Cycle through Hebrew display modes',
		description: 'Cycle through the Hebrew cantillation and vowels markings display options: Both -> vowels only -> consonants only.',
		category: 'View',
		keys: ['h'],
		preventDefault: true,
		action: (state) => {
			state.cycleHebrewMode();
		}
	},
	{
		id: 'toggle-greek-diacritics',
		name: 'Toggle Greek Diacritics',
		description: 'Turn Greek diacritic marks on/off.',
		category: 'View',
		keys: ['k'],
		preventDefault: true,
		action: (state) => {
			state.toggleGreekDiacritics();
		}
	},
	{
		id: 'info-page',
		name: 'View License/Info Page',
		description: 'Open the Sources and License Page',
		category: 'Navigation',
		keys: ['i'],
		preventDefault: true,
		action: (state) => {
			goto(resolve('/')+'sources-and-licenses');
		}
	},
	{
		id: 'toggle-search-panel',
		name: 'Toggle Lexeme Search',
		description: 'Open or close the Lexeme Search Panel',
		category: 'General',
		keys: ['/'],
		preventDefault: true,
		action: (state) => {
			state.toggleSearchPanel();
		}
	},	
	{
		id: 'cycle-syriac-fonts',
		name: 'Change Syriac Font',
		description: 'Cycle through Syriac Fonts',
		category: 'View',
		keys: ['s'],
		preventDefault: true,
		action: (state) => {
			state.cycleSyriacFont();
		}
	},
	{
		id: 'toggle-lemma-click-enable',
		name: 'Toggle Lemma Click-for-Info',
		description: 'Enable/Disable click-to-view Lemma Info',
		category: 'General',
		keys: ['l'],
		preventDefault: true,
		action: (state) => {
			state.enableLemmaClick =!state.enableLemmaClick;
		}
	},
	/*,
	{
		id: 'close-search-panel',
		name: 'Close Lexeme Search Panel',
		description: 'Close the open side search panel',
		category: 'General',
		keys: ['Escape'],
		enabled: (state) => state.showSearchPanel,
		preventDefault: true,
		action: (state) => {
			state.closeSearchPanel();
		}
	}*/

];

/**
 * cycleHebrewMode
 * 
 */
