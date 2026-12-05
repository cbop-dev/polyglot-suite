import { getVersionBooks, myDataSets, getVersionBookChapters } from '$lib/config/versions';
import { mylog } from '$lib/utils/logger';
import { getBookForVersion, normalizeBookName, formatBookAbbreviation } from '$lib/config/bookMapping.js';
import type { HebrewDiacriticMode } from '$lib/utils/diacritics';
import {
	loadChapterFromDb,
	loadChaptersForBook,
	loadCustomRefsFromDb,
	verifyCustomRefsForVersion,
	type RefValidationResult,
	type ResolvedRefItem
} from '$lib/services/bibleDataLoader';
import { parseBibleRefs, formatCustomVerseKey } from '@polyglot/bible';
import type { BookmarkItem } from '@polyglot/ui';
//import { availableBibles } from '$lib/services/bible-datasets';
import { isValidVersion, availableBibles,dataSets,getCorrectVersionName } from '$lib/config/versions'
import {page} from "$app/state";
import { getBaseurl } from '$lib/utils/ui-utils';
import { highlightStore } from '$lib/stores/highlightStore.svelte';
import { inferPresetTestament, type GridPreset } from '$lib/config/gridPresets';
import {
	getLemma,
	getLemmaTotalCount,
	getWorks,
	translateReference,
	getLexiconEntry,
	cleanSyriac,
	resolveCorpusId,
	getCorpusWorkId,
	type WorkRow,
	type LexiconEntryRow
} from '$lib/services/dbClient';
import {
	detectAvailableSyriacFonts,
	getSavedSyriacFont,
	saveSyriacFont,
	applySyriacFontCss,
	type SyriacFontOption
} from '$lib/services/syriacFontService';




export interface PbrBookmark extends BookmarkItem {
	book: string;
	chapter: string;
	verse?: string | null;
}

const PBR_BOOKMARKS_STORAGE_KEY = 'pbr-bookmarks';

export interface VerseDataItem {
	exists: boolean;
	omitted: boolean;
	label: string;
	isDivergent: boolean;
	verseData?: {
		id: number;
		text: string;
		words?: any[];
	};
}

interface CachedChapter {
    verseKeys: string[];
    chapterDataByVerse: Record<string, Record<string, VerseDataItem>>;
    bookChapters: number[];
}



export class ReaderState {
	// Maintain an LRU Map capped at e.g. 15-20 chapters (~1-2 MB of memory)
	private _chapterCache = new Map<string, CachedChapter>();
	private _maxCacheSize = 20;
	selectedVersion = $state<string>('BHS');
	selectedBook = $state<string>('Gen');
	selectedChapter = $state<string>('1');
	enableLemmaClick=$state(true);
	versionGrid = $state<string[][]>([['BHS', 'LXX']]);
	gridAlignments = $state<(( 'left' | 'right' ) | null)[][]>([['right', 'left']]);
	gridFontScales = $state<number[][]>(this.loadGridFontScales());

	hebrewMode = $state<HebrewDiacriticMode>('all');
	greekDiacritics = $state<boolean>(true);
	selectedSyriacFont = $state<string>('Estrangelo Marcus');
	availableSyriacFonts = $state<SyriacFontOption[]>([]);
	gridHeaderExpanded = $state<boolean>(false);
	showGridPresets = $state<boolean>(false);
	customGridPresets = $state<GridPreset[]>(this.loadCustomGridPresets());
	
	loadedBooks = $state<Record<string, any>>({});
	chapterDataByVerse = $state<Record<string, Record<string, VerseDataItem>>>({});
	chapterVerseKeys = $state<string[]>([]);
	bookChapters = $state<number[]>([]);
	isLoading = $state<boolean>(false);
	loadingMessage = $state<string>('Loading Book and Chapter...');
	private _loadSeq = 0;
	meditationMode=$state<boolean>(false); //like "Zen" mode, but better
	showGridHeader=$derived(this.gridHeaderExpanded && !this.meditationMode);
	viewMode = $state<'chapter' | 'custom'>('chapter');
	customRefsInput = $state<string>('');
	customRefsItems = $state<ResolvedRefItem[]>([]);
	// Modal / popup toggles
	versionDropdownOpen = $state<boolean>(false);
	bookDropdownOpen = $state<boolean>(false);
	chapterDropdownOpen = $state<boolean>(false);
	verseDropdownOpen = $state<boolean>(false);
	customRefsModalOpen = $state<boolean>(false);
	isBookmarksModalOpen = $state<boolean>(false);
	lastSelectedVerse = $state<string | null>(null);
	showLemmaModal = $state<boolean>(false);
	showHotkeyHelp = $state<boolean>(false);
	showSearchPanel = $state<boolean>(false);
	searchPanelTab = $state<'lemma' | 'phrase' | 'corpus'>('lemma');
	activeWord = $state<any>(null);
	hotkeysEnabled=$state(true);

	// Bookmarks (persisted in localStorage)
	bookmarks = $state<PbrBookmark[]>(ReaderState._loadBookmarks());

	private static _loadBookmarks(): PbrBookmark[] {
		if (typeof window === 'undefined' || !window.localStorage) return [];
		try {
			const raw = window.localStorage.getItem(PBR_BOOKMARKS_STORAGE_KEY);
			return raw ? JSON.parse(raw) : [];
		} catch {
			return [];
		}
	}

	private _saveBookmarks() {
		if (typeof window === 'undefined' || !window.localStorage) return;
		try {
			window.localStorage.setItem(PBR_BOOKMARKS_STORAGE_KEY, JSON.stringify(this.bookmarks));
		} catch {
			// Ignore storage quota / private mode errors
		}
	}

	addBookmark(note?: string) {
		const verseSuffix = this.lastSelectedVerse ? `:${this.lastSelectedVerse}` : '';
		const label = `${formatBookAbbreviation(this.selectedBook)} ${this.selectedChapter}${verseSuffix}`;
		const id =
			typeof crypto !== 'undefined' && crypto.randomUUID
				? crypto.randomUUID()
				: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
		const entry: PbrBookmark = {
			id,
			book: this.selectedBook,
			chapter: this.selectedChapter,
			verse: this.lastSelectedVerse,
			label,
			sublabel: this.visibleVersions.join(' / '),
			note: note || undefined,
			createdAt: Date.now()
		};
		this.bookmarks = [entry, ...this.bookmarks];
		this._saveBookmarks();
	}

	removeBookmark(id: string) {
		this.bookmarks = this.bookmarks.filter((b) => b.id !== id);
		this._saveBookmarks();
	}

	updateBookmarkNote(id: string, note?: string) {
		this.bookmarks = this.bookmarks.map((b) =>
			b.id === id ? { ...b, note: note || undefined } : b
		);
		this._saveBookmarks();
	}

	async goToBookmark(id: string) {
		const bm = this.bookmarks.find((b) => b.id === id);
		if (!bm) return;
		this.isBookmarksModalOpen = false;
		await this.navigateToReference(bm.book, bm.chapter, bm.verse ?? undefined);
	}
	visibleVersions = $derived<string[]>(
		Array.from(new Set(this.versionGrid.flat()))
	);
	activeVersions = $derived<string[]>(
		Array.from(new Set([...this.versionGrid.flat(), this.selectedVersion]))
	);

	private getCacheKey(book: string, chapter: number, versions: string[]): string {
		const sortedVersions = [...versions].sort().join(',');
		return `${book}:${chapter}:${sortedVersions}`;
	}

	availableBooks = $derived<string[]>(getVersionBooks(this.selectedVersion));

	availableChapters = $derived<number[]>(
		this.bookChapters.length > 0
			? this.bookChapters
			: getVersionBookChapters(this.selectedVersion, this.selectedBook)
	);

	verseKeys = $derived<string[]>(this.chapterVerseKeys);

	async initStaticData() {
		try {
			const { getDbWorker } = await import('$lib/services/dbWorker');
			await getDbWorker();
		} catch (e) {
			console.warn('[ReaderState] DB worker initialization:', e);
		}
	}

	/**
	 * @description sets meditation mode, and also sets the enableLemmaClick to the opposite value!
	 * @param value Value to assign to Mediation mode
	 */
	setMeditationMode(value=true){
		this.enableLemmaClick = !(this.meditationMode = value);
	}

	disableMeditationMode(){
		this.setMeditationMode(false);
	}
	enableMeditationMode(){
		this.setMeditationMode(true);
	}
	toggleMeditationMode(){
		this.setMeditationMode(!this.meditationMode);
	}
	//what does this do?
	/**
	 * @description ensures that at least one grid version is the selectedVersion!
	 * @param replaceOne 
	 */
	ensureVisibleContainsSelectedVersion(replaceOne = true) {
		const targetVersion = getCorrectVersionName(this.selectedVersion) || this.selectedVersion;
		if (this.visibleVersions.includes(targetVersion)) return;

		if (!replaceOne) {
			this.addColumn(targetVersion);
			return;
		}

		const targetData = myDataSets.lookup(targetVersion);
		const targetLang = targetData?.language?.toLowerCase() ?? '';

		// 1. Try to find a visible version with the same language
		const sameLangVersion = this.visibleVersions.find((ver) => {
			const lang = myDataSets.lookup(ver)?.language?.toLowerCase();
			return lang && lang === targetLang;
		});

		// 2. Otherwise, check for any testament-incompatible version currently in the grid
		const incompats = this.findIncompatibleVersions(targetVersion);
		const versionToReplace = sameLangVersion || incompats[0];

		if (versionToReplace) {
			let replaced = false;
			this.versionGrid = this.versionGrid.map((row) =>
				row.map((col) => {
					if (!replaced && col === versionToReplace) {
						replaced = true;
						return targetVersion;
					}
					return col;
				})
			);
		} else if (this.versionGrid.length > 0 && this.versionGrid[0].length > 0) {
			// 3. Fallback: replace within valid bounds (e.g. first cell)
			this.versionGrid = this.versionGrid.map((row, rIdx) =>
				row.map((col, cIdx) => (rIdx === 0 && cIdx === 0 ? targetVersion : col))
			);
		} else {
			// 4. Fallback: empty grid
			this.versionGrid = [[targetVersion]];
		}
	}
	/**
	 * Retrieve pre-aligned verse data for a specific verse and version.
	 */
	getVerseData(verseKey: string, colVersion: string): VerseDataItem {
		const rowData = this.chapterDataByVerse[verseKey]?.[colVersion];
		if (rowData) return rowData;

		let fallbackLabel = `${formatBookAbbreviation(getBookForVersion(this.selectedBook, this.selectedVersion))} ${this.selectedChapter}:${verseKey}`;
		if (this.viewMode === 'custom') {
			const parts = verseKey.split('-');
			if (parts.length >= 3) {
				fallbackLabel = `${formatBookAbbreviation(parts[0])} ${parts[1]}:${parts.slice(2).join('-')}`;
			}
		}

		return {
			exists: false,
			omitted: true,
			label: fallbackLabel,
			isDivergent: false,
			verseData: undefined
		};
	}

	/**
	 * Returns the human-readable citation for a custom verse key in the currently selected version
	 * (e.g. "Ps 39:7" when BHS is selected for std key "PSA-39-6").
	 */
	getCustomVerseDisplayLabel(verseKey: string): string {
		const primaryLabel = this.chapterDataByVerse[verseKey]?.[this.selectedVersion]?.label;
		if (primaryLabel) return primaryLabel;
		return formatCustomVerseKey(verseKey);
	}

	/**
	 * Loads the active chapter for all active grid versions from the SQLite database.
	 */
	async loadCurrentChapter(realign=true) {
		this.viewMode = 'chapter';
		//mylog(`loadCurrentChapter(${this.selectedBook} ${this.selectedChapter})`, true);
		const seq = ++this._loadSeq;
		this.isLoading = true;
		const book = this.selectedBook;
		const parsedCh = parseInt(this.selectedChapter, 10);
		const chapNum = isNaN(parsedCh) ? 1 : parsedCh;
		const versions = this.activeVersions;
		const primaryVersion = this.selectedVersion;

		const cacheKey = this.getCacheKey(book, chapNum, versions);
		const cached = this._chapterCache.get(cacheKey);

		if (cached) {
			// Refresh LRU order: delete and re-insert to mark as most recently used
			this._chapterCache.delete(cacheKey);
			this._chapterCache.set(cacheKey, cached);

			if (cached.bookChapters.length > 0) {
				this.bookChapters = cached.bookChapters;
				if (!cached.bookChapters.includes(chapNum)) {
					this.selectedChapter = String(cached.bookChapters[0] ?? 1);
				}
			}

			this.chapterVerseKeys = cached.verseKeys;
			this.chapterDataByVerse = cached.chapterDataByVerse;

			// Populate loadedBooks map for backward compatibility
			const booksMap: Record<string, any> = {};
			for (const ver of versions) {
				const chapObj: Record<string, any> = {};
				for (const vKey of cached.verseKeys) {
					const vItem = cached.chapterDataByVerse[vKey]?.[ver];
					if (vItem?.exists && vItem.verseData) {
						chapObj[vKey] = vItem.verseData;
					}
				}
				booksMap[ver] = {
					book,
					chapters: {
						[String(chapNum)]: chapObj
					}
				};
			}
			this.loadedBooks = booksMap;

			if (realign) {
				this.realignAll();
			}
			this.isLoading = false;
			this.loadingMessage = 'Loading Book and Chapter...';
			return;
		}

		try {
			// Resolve book chapters synchronously from static metadata, with async DB fallback only if missing
			let chapters = getVersionBookChapters(primaryVersion, book);
			if (!chapters || chapters.length === 0) {
				chapters = await loadChaptersForBook(book, primaryVersion);
			}

			const res = await loadChapterFromDb(book, chapNum, versions, primaryVersion);

			if (seq !== this._loadSeq) {
				return;
			}

			if (chapters.length > 0) {
				this.bookChapters = chapters;
				if (!chapters.includes(chapNum)) {
					this.selectedChapter = String(chapters[0] ?? 1);
				}
			}

			this.chapterVerseKeys = res.verseKeys;
			this.chapterDataByVerse = res.chapterDataByVerse as Record<string, Record<string, VerseDataItem>>;

			// Save to LRU cache
			this._chapterCache.set(cacheKey, {
				verseKeys: res.verseKeys,
				chapterDataByVerse: res.chapterDataByVerse as Record<string, Record<string, VerseDataItem>>,
				bookChapters: chapters
			});

			// Evict oldest if exceeding max cache size
			if (this._chapterCache.size > this._maxCacheSize) {
				const oldestKey = this._chapterCache.keys().next().value;
				if (oldestKey) {
					this._chapterCache.delete(oldestKey);
				}
			}

			// Populate loadedBooks map for backward compatibility with existing components
			const booksMap: Record<string, any> = {};
			for (const ver of versions) {
				const chapObj: Record<string, any> = {};
				for (const vKey of res.verseKeys) {
					const vItem = res.chapterDataByVerse[vKey]?.[ver];
					if (vItem?.exists && vItem.verseData) {
						chapObj[vKey] = vItem.verseData;
					}
				}
				booksMap[ver] = {
					book,
					chapters: {
						[String(chapNum)]: chapObj
					}
				};
			}
			this.loadedBooks = booksMap;
		} finally {
			if (seq === this._loadSeq) {
				if(realign){
//					mylog("loadCurrentChapter: realigning!", true);
					this.realignAll();
				}
				this.isLoading = false;
				this.loadingMessage = 'Loading Book and Chapter...';
			}
		}
	}

	async loadCurrentBooks() {
		return this.loadCurrentChapter();
	}

	async reloadActiveView(realign = true) {
		if (this.viewMode === 'custom' && this.customRefsItems.length > 0) {
			return this.loadCustomRefsItems(this.customRefsItems, realign);
		}
		return this.loadCurrentChapter(realign);
	}

	async loadCustomRefsItems(items: ResolvedRefItem[], realign = true) {
		const seq = ++this._loadSeq;
		this.isLoading = true;
		this.loadingMessage = 'Loading custom references...';
		try {
			const res = await loadCustomRefsFromDb(items, this.activeVersions, this.selectedVersion);
			if (seq !== this._loadSeq) return;
			this.chapterVerseKeys = res.verseKeys;
			this.chapterDataByVerse = res.chapterDataByVerse as Record<string, Record<string, VerseDataItem>>;
		} finally {
			if (seq === this._loadSeq) {
				if (realign) {
					this.realignAll();
				}
				this.isLoading = false;
				this.loadingMessage = 'Loading Book and Chapter...';
			}
		}
	}

	async loadCustomRefs(
		refString: string,
		verify = true
	): Promise<{ ok: boolean; validation?: RefValidationResult }> {
		const trimmed = refString.trim();
		this.isLoading = true;
		this.loadingMessage = 'Loading custom references...';
		let delegated = false;
		try {
			if (verify) {
				const validation = await verifyCustomRefsForVersion(trimmed, this.selectedVersion);
				if (!validation.isValid) {
					return { ok: false, validation };
				}
				this.customRefsInput = trimmed;
				this.customRefsItems = validation.items;
				this.viewMode = 'custom';
				this.customRefsModalOpen = false;
				delegated = true;
				await this.loadCustomRefsItems(validation.items, true);
				return { ok: true, validation };
			}

			const parsed = parseBibleRefs(trimmed, this.selectedVersion);
			if (parsed.items.length === 0) {
				return { ok: false };
			}
			this.customRefsInput = trimmed;
			this.customRefsItems = parsed.items;
			this.viewMode = 'custom';
			this.customRefsModalOpen = false;
			delegated = true;
			await this.loadCustomRefsItems(parsed.items, true);
			return { ok: true };
		} finally {
			if (!delegated) {
				this.isLoading = false;
				this.loadingMessage = 'Loading Book and Chapter...';
			}
		}
	}

	async exitCustomRefsMode() {
		if (this.viewMode === 'chapter') return;
		this.viewMode = 'chapter';
		await this.loadCurrentChapter();
	}

	closeAllPopups() {
//		mylog("closeAllPopups", true);
		this.showLemmaModal = false;
		this.showHotkeyHelp = false;
		this.activeWord = null;
		this.versionDropdownOpen = false;
		this.bookDropdownOpen = false;
		this.chapterDropdownOpen = false;
		this.verseDropdownOpen = false;
		this.customRefsModalOpen = false;
		this.isBookmarksModalOpen = false;
		this.showGridPresets = false;
	}

	openSearchPanel(tab?: 'lemma' | 'phrase' | 'corpus') {
		if (tab) this.searchPanelTab = tab;
		this.showSearchPanel = true;
	}

	closeSearchPanel() {
		this.showSearchPanel = false;
	}

	toggleSearchPanel() {
		this.showSearchPanel = !this.showSearchPanel;
	}

	getDefaultAlign(rIdx: number, cIdx: number, version: string): 'left' | 'right' {
		return myDataSets.isRtl(version) ? 'right' : 'left';
	}

	getCellAlign(rIdx: number, cIdx: number): 'left' | 'right' {
		const override = this.gridAlignments[rIdx]?.[cIdx];
		if (override) return override;
		const ver = this.versionGrid[rIdx]?.[cIdx] || 'WEB';
		return this.getDefaultAlign(rIdx, cIdx, ver);
	}

	private static readonly GRID_FONT_SCALES_KEY = 'biblical_grid_font_scales';
	private static readonly MIN_CELL_FONT_SCALE = 0.5;
	private static readonly MAX_CELL_FONT_SCALE = 2.0;

	private loadGridFontScales(): number[][] {
		if (typeof window === 'undefined') return [[1, 1]];
		try {
			const raw = localStorage.getItem(ReaderState.GRID_FONT_SCALES_KEY);
			if (raw) {
				const parsed = JSON.parse(raw);
				if (Array.isArray(parsed) && parsed.every((r) => Array.isArray(r))) {
					return parsed.map((row) =>
						row.map((v: unknown) =>
							typeof v === 'number' && !isNaN(v)
								? Math.min(ReaderState.MAX_CELL_FONT_SCALE, Math.max(ReaderState.MIN_CELL_FONT_SCALE, v))
								: 1
						)
					);
				}
			}
		} catch {}
		return [[1, 1]];
	}

	private saveGridFontScales() {
		if (typeof window === 'undefined') return;
		try {
			localStorage.setItem(ReaderState.GRID_FONT_SCALES_KEY, JSON.stringify(this.gridFontScales));
		} catch {}
	}

	private syncGridFontScalesShape(grid: string[][]) {
		this.gridFontScales = grid.map((row, rIdx) =>
			row.map((_, cIdx) => this.gridFontScales[rIdx]?.[cIdx] ?? 1)
		);
		this.saveGridFontScales();
	}

	getCellFontScale(rIdx: number, cIdx: number): number {
		return this.gridFontScales[rIdx]?.[cIdx] ?? 1;
	}

	setCellFontScale(rIdx: number, cIdx: number, scale: number) {
		const clamped = Math.min(
			ReaderState.MAX_CELL_FONT_SCALE,
			Math.max(ReaderState.MIN_CELL_FONT_SCALE, scale)
		);
		const rounded = Math.round(clamped * 100) / 100;
		const next = this.versionGrid.map((row, r) =>
			row.map((_, c) => (r === rIdx && c === cIdx ? rounded : this.getCellFontScale(r, c)))
		);
		this.gridFontScales = next;
		this.saveGridFontScales();
	}

	stepCellFontScale(rIdx: number, cIdx: number, delta: number) {
		this.setCellFontScale(rIdx, cIdx, this.getCellFontScale(rIdx, cIdx) + delta);
	}

	resetCellFontScale(rIdx: number, cIdx: number) {
		this.setCellFontScale(rIdx, cIdx, 1);
	}

	toggleCellAlign(rIdx: number, cIdx: number) {
		const current = this.getCellAlign(rIdx, cIdx);
		const next = current === 'right' ? 'left' : 'right';
		this.gridAlignments = this.gridAlignments.map((row, r) => {
			if (r !== rIdx) return row;
			const newRow = [...row];
			newRow[cIdx] = next;
			return newRow;
		});
	}

	async setDisplayGrid(grid: string[][], reload=true, fixAlignment=true): Promise<boolean>{
		let changed = false;
		const newGrid :string[][]= [];
		grid.forEach((row)=>{
			const theRow: string[]=[];
			row.forEach((col)=>{
				const versionToAdd=getCorrectVersionName(col.trim());
				if (versionToAdd){
					theRow.push(versionToAdd);
				}
			});
			if (theRow.length)
				newGrid.push(theRow);
		});
		
		if (newGrid.length){
			this.versionGrid=newGrid;
			this.syncGridFontScalesShape(newGrid);
			changed = true;
			if(fixAlignment) {
//				mylog(`realigning!`, true);
				this.realignAll();
			}
			if (reload)
				this.reloadActiveView();
		}
		return changed;
	}
	addColumn(newVersion='',reload=true) {
		const used = new Set(this.versionGrid.flat());
		const normVersion = newVersion ? (getCorrectVersionName(newVersion) || newVersion) : '';
		const nextVer = normVersion ? normVersion : (availableBibles.find((d) => !used.has(d)) || 'WEB');
		this.versionGrid = this.versionGrid.map((row) => [...row, nextVer]);
		this.gridAlignments = this.gridAlignments.map((row) => [...row, null]);
		this.syncGridFontScalesShape(this.versionGrid);
		if (reload) this.reloadActiveView();
	}

	removeColumn(colIndex: number) {
		if ((this.versionGrid[0]?.length || 0) <= 1) return;
		this.versionGrid = this.versionGrid.map((row) => row.filter((_, idx) => idx !== colIndex));
		this.gridAlignments = this.gridAlignments.map((row) => row.filter((_, idx) => idx !== colIndex));
		this.gridFontScales = this.gridFontScales.map((row) => row.filter((_, idx) => idx !== colIndex));
		this.saveGridFontScales();
	}

	addRow() {
		const cols = this.versionGrid[0]?.length || 2;
		//const defaults = ['KJV', 'Vulgate', 'WEB', 'Brenton', 'BHS', 'LXX', 'SBLGNT'];
		const used = new Set(this.versionGrid.flat());
		const unused = availableBibles.filter((d) => !used.has(d));
		const newRow: string[] = [];
		for (let c = 0; c < cols; c++) {
			newRow.push(unused[c] || availableBibles[c % availableBibles.length] || 'WEB');
		}
		this.versionGrid = [...this.versionGrid, newRow];
		this.gridAlignments = [...this.gridAlignments, new Array(cols).fill(null)];
		this.syncGridFontScalesShape(this.versionGrid);
		this.reloadActiveView();
	}

	removeRow(rowIndex: number) {
		if (this.versionGrid.length <= 1) return;
		this.versionGrid = this.versionGrid.filter((_, idx) => idx !== rowIndex);
		this.gridAlignments = this.gridAlignments.filter((_, idx) => idx !== rowIndex);
		this.gridFontScales = this.gridFontScales.filter((_, idx) => idx !== rowIndex);
		this.saveGridFontScales();
	}

	transposeGrid() {
		if (this.versionGrid.length === 0) return;
		const maxCols = Math.max(...this.versionGrid.map((r) => r.length));
		if (this.versionGrid.length === 1 && maxCols <= 1) return;

		const nextGrid: string[][] = [];
		const nextAlignments: (('left' | 'right') | null)[][] = [];
		const nextScales: number[][] = [];

		for (let c = 0; c < maxCols; c++) {
			const gridRow: string[] = [];
			const alignRow: (('left' | 'right') | null)[] = [];
			const scaleRow: number[] = [];

			for (let r = 0; r < this.versionGrid.length; r++) {
				if (c < this.versionGrid[r].length) {
					gridRow.push(this.versionGrid[r][c]);
					alignRow.push(this.gridAlignments[r]?.[c] ?? null);
					scaleRow.push(this.gridFontScales[r]?.[c] ?? 1);
				}
			}

			if (gridRow.length > 0) {
				nextGrid.push(gridRow);
				nextAlignments.push(alignRow);
				nextScales.push(scaleRow);
			}
		}

		this.versionGrid = nextGrid;
		this.gridAlignments = nextAlignments;
		this.gridFontScales = nextScales;
		this.saveGridFontScales();
	}

	private static readonly CUSTOM_GRID_PRESETS_KEY = 'biblical_custom_grid_presets';

	private loadCustomGridPresets(): GridPreset[] {
		if (typeof localStorage === 'undefined') return [];
		try {
			const raw = localStorage.getItem(ReaderState.CUSTOM_GRID_PRESETS_KEY);
			if (!raw) return [];
			const parsed = JSON.parse(raw);
			if (!Array.isArray(parsed)) return [];
			return parsed.filter(
				(item): item is GridPreset =>
					item &&
					typeof item.name === 'string' &&
					Array.isArray(item.layout) &&
					item.layout.every((row: unknown) => Array.isArray(row) && row.every((c) => typeof c === 'string'))
			);
		} catch {
			return [];
		}
	}

	private persistCustomGridPresets() {
		if (typeof localStorage === 'undefined') return;
		try {
			localStorage.setItem(ReaderState.CUSTOM_GRID_PRESETS_KEY, JSON.stringify(this.customGridPresets));
		} catch {
			// Ignore storage quota / privacy errors
		}
	}

	saveCustomGridPreset(name: string): boolean {
		const trimmed = name.trim();
		if (!trimmed) return false;
		const layout = this.versionGrid.map((row) => [...row]);
		const preset: GridPreset = {
			name: trimmed,
			testament: inferPresetTestament(layout),
			layout
		};
		const existingIdx = this.customGridPresets.findIndex(
			(p) => p.name.toLowerCase() === trimmed.toLowerCase()
		);
		if (existingIdx >= 0) {
			this.customGridPresets = this.customGridPresets.map((p, idx) => (idx === existingIdx ? preset : p));
		} else {
			this.customGridPresets = [preset, ...this.customGridPresets];
		}
		this.persistCustomGridPresets();
		return true;
	}

	deleteCustomGridPreset(name: string) {
		this.customGridPresets = this.customGridPresets.filter((p) => p.name !== name);
		this.persistCustomGridPresets();
	}

	realignAll(){
		this.gridAlignments = this.versionGrid.map(
			(row, rIdx)=>
				row.map((col,cIdx)=>
					this.getDefaultAlign(rIdx,cIdx,col))
		);

		
	}

	realignCell(rIdx: number, cIdx: number){
		if (this.gridAlignments[rIdx] && this.gridAlignments[rIdx].length){
			if (this.versionGrid[rIdx].length > cIdx ){
			this.gridAlignments[rIdx][cIdx] = 
				myDataSets.isRtl(this.versionGrid[rIdx][cIdx]) ?
				"right" : "left";
			this.gridAlignments=this.gridAlignments;//for reactivity!)
				
			} 
			else{
//				mylog(`found alignment for ${rIdx}, ${cIdx}, but not version!`, true);
			}
		
		}
		else{
			mylog(`could not find valid grid entry for row ${rIdx} and col ${cIdx}: grid rows=${this.gridAlignments.length}; 
				row1: ${this.gridAlignments[0].join(",")}`, true);
		}
	}

	updateCell(rIdx: number, cIdx: number, version: string, realign=false, reload=true) {
		this.versionGrid = this.versionGrid.map((row, r) => {
			if (r !== rIdx) return row;
			const newRow = [...row];
			newRow[cIdx] = version;
			return newRow;
		});

		if(realign){
			this.realignCell(rIdx,cIdx);
		}

		
		if (reload) this.reloadActiveView();
	}

	cycleHebrewMode() {
		if (this.hebrewMode === 'all') {
			this.hebrewMode = 'vowels';
		} else if (this.hebrewMode === 'vowels') {
			this.hebrewMode = 'none';
		} else {
			this.hebrewMode = 'all';
		}
	}

	toggleGreekDiacritics() {
		this.greekDiacritics = !this.greekDiacritics;
	}

	initSyriacFonts() {
		this.availableSyriacFonts = detectAvailableSyriacFonts();
		const saved = getSavedSyriacFont();
		if (saved && this.availableSyriacFonts.some((f) => f.family === saved)) {
			this.selectedSyriacFont = saved;
		} else if (this.availableSyriacFonts.length > 0) {
			this.selectedSyriacFont = this.availableSyriacFonts[0].family;
		}
		applySyriacFontCss(this.selectedSyriacFont);
	}

	cycleSyriacFont() {
		if (this.availableSyriacFonts.length === 0) {
			this.initSyriacFonts();
		}
		if (this.availableSyriacFonts.length <= 1) return;

		const currIdx = this.availableSyriacFonts.findIndex((f) => f.family === this.selectedSyriacFont);
		const nextIdx = (currIdx + 1) % this.availableSyriacFonts.length;
		this.selectedSyriacFont = this.availableSyriacFonts[nextIdx].family;
		saveSyriacFont(this.selectedSyriacFont);
		applySyriacFontCss(this.selectedSyriacFont);
	}

	

	async selectVersionBookChapter(version: string, book:string, chapter: string): Promise<boolean> {
		let changed = false;
		if (await this.selectVersion(version, false))
		 	if (await this.selectBook(book, false))
		 		changed = await this.selectChapter(chapter);
		
		return changed;
	}

	getGridRowColIdxOfVersion(version:string){
		const rowColObj = this.versionGrid
					.map((row,rIdx)=>({index:rIdx,row: row.map((col,cIdx)=>({index:cIdx, col: col})).filter((col)=>col.col==version)}))
						.find((row)=>row.row.length);

		return rowColObj? [rowColObj.index, rowColObj?.row[0].index] : [];
	}

	/**
	 * @description removes/replaces all those restrictive (OT vs. NT) visible versions if the selected version is exclusively OT/NT.
	 * @param [reloadChapter=false] if true, will reload the chapter data/display
	 */
	async ensureVisibleCompatibleWithSelectedVersion(reloadChapter = false) {
		const incompatVersions = this.findIncompatibleVersions(this.selectedVersion);
		if (!incompatVersions.length) return;

		let madeChanges = false;
		const compatibleVersions = this.findCompatibleVersions(this.selectedVersion);
		let currentVisible = new Set(this.visibleVersions);

		const newGrid = this.versionGrid.map((row) =>
			row.map((col) => {
				if (!incompatVersions.includes(col)) {
					return col;
				}

				const theVersionData = myDataSets.lookup(col);
				const unusedCompatible = compatibleVersions.filter((v) => !currentVisible.has(v));
				const sameLang = unusedCompatible.find(
					(v) => myDataSets.lookup(v)?.language === theVersionData?.language
				);
				const replacement = sameLang || unusedCompatible.find((v) => v === 'KJV') || unusedCompatible[0] || compatibleVersions[0] || 'KJV';

				currentVisible.delete(col);
				currentVisible.add(replacement);
				madeChanges = true;
				return replacement;
			})
		);

		if (madeChanges) {
			this.versionGrid = newGrid;
		}

		if (reloadChapter && madeChanges) {
			await this.loadCurrentChapter();
		}
	}

	/**
	 * 
	 * @param version version to check against
	 * @returns an array of strings, each of which is a version in this.versionGrid/visibleVersions which is either exlusively OT or NT,
	 * but the 'version' given is the opposite. NB: passing an invalid version, or a version of both NT/OT returns empty array. 
	 * NB: this does not check for book compatibility, only testament (OT/NT) compatibitility.
	 */
	findIncompatibleVersions(version: string): string[]{
		let ret: string[] = [];
		const theChosenDataset = myDataSets.lookup(version);
		if (theChosenDataset){
			if (theChosenDataset.testament=='nt'){
				ret.push(...this.visibleVersions.filter((ver)=>myDataSets.lookup(ver)?.testament=='ot'));
			}
			else if(theChosenDataset.testament=='ot'){
				ret.push(...this.visibleVersions.filter((ver)=>myDataSets.lookup(ver)?.testament=='nt'));
			}
		} 
		
		return ret;
	}

	findCompatibleVersions(version: string): string[] {
		const theChosenDataset = myDataSets.lookup(version);
		if (!theChosenDataset) return availableBibles;
		return availableBibles.filter((ver) => {
			const ds = myDataSets.lookup(ver);
			if (!ds) return false;
			if (theChosenDataset.testament === 'nt' && ds.testament === 'ot') return false;
			if (theChosenDataset.testament === 'ot' && ds.testament === 'nt') return false;
			return true;
		});
	}
	/**
	 * @description changes the version used. If the new version was not among the displayed ones, it replaces one of them.
	 * @param version 
	 * @param reload 
	 * @returns {Promise<boolean>} true if a valid version was given and selectedVersion was changed.
	 */
	async selectVersion(version: string, reload = true, realign = true): Promise<boolean> {
//		mylog(`selectVersion(${version})`, true);
		let changedVersion = false;
		const matchingVersion = getCorrectVersionName(version);
		if (!matchingVersion ||matchingVersion==this.selectedVersion) {
//			mylog(`selectVersion(${version}): No matching version found`, true);
			return false;
		}
		

//		mylog(`selectVersion(${version}): matchingVersion found: ${matchingVersion}`, true);
		const oldVersion = this.selectedVersion;
		const prevBook = this.selectedBook;
		const prevChapter = this.selectedChapter;

		// Immediately update the Version button and close the dropdown
		this.selectedVersion = matchingVersion;
		changedVersion=true;

		this.versionDropdownOpen = false;
		if (reload) {
			this.isLoading = true;
			this.loadingMessage = `Loading ${matchingVersion}...`;
		}

		// Yield to event loop to allow immediate UI paint before background DB queries
		await new Promise((resolve) => setTimeout(resolve, 0));

		const books = getVersionBooks(matchingVersion);
		const currentCh = parseInt(prevChapter, 10) || 1;

		let resolvedBook = '';
		let resolvedChapter = prevChapter;

		// 1. Attempt reference translation directly via SQLite text_units
		try {
			const translated = await translateReference(prevBook, currentCh, 1, oldVersion, matchingVersion);
			if (translated?.book) {
				const match = books.find((b) => b.toLowerCase() === translated.book.toLowerCase());
				if (match) {
					resolvedBook = match;
					resolvedChapter = String(translated.chapter);
				}
			}
		} catch (e) {
			console.warn('[ReaderState] Reference translation error:', e);
		}

		// 2. Fallback: check naming map for current book in target version (e.g. Qoh -> Eccl)
		if (!resolvedBook) {
			const mapped = getBookForVersion(prevBook, matchingVersion);
			if (mapped) {
				const match = books.find((b) => b.toLowerCase() === mapped.toLowerCase());
				if (match) {
					resolvedBook = match;
				}
			}
		}

		// 3. Fallback: check if the current book name itself exists in target version
		if (!resolvedBook) {
			const match = books.find((b) => b.toLowerCase() === prevBook.toLowerCase());
			if (match) {
				resolvedBook = match;
			}
		}

		// 4. Final fallback: book does not exist in target version (e.g. OT book -> OpenGNT),
		// so switch to the first available book in target version
		if (!resolvedBook) {
			resolvedBook = books[0] || 'Gen';
			const availCh = getVersionBookChapters(matchingVersion, resolvedBook);
			resolvedChapter = String(availCh[0] ?? 1);
		}

		this.ensureVisibleContainsSelectedVersion();
		this.ensureVisibleCompatibleWithSelectedVersion(false);
		this.selectedBook = resolvedBook;
		const availForTarget = getVersionBookChapters(matchingVersion, resolvedBook);
		const parsedTargetCh = parseInt(resolvedChapter, 10);
		if (!availForTarget.includes(isNaN(parsedTargetCh) ? 1 : parsedTargetCh)) {
			resolvedChapter = String(availForTarget[0] ?? 1);
		}
		this.selectedChapter = resolvedChapter;

		if (realign) this.realignAll();
		if (reload) await this.reloadActiveView();

		return true;
	}

	async selectBook(book: string, reload=true): Promise<boolean> {
//		mylog(`Trying to select book ${book} in version ${this.selectedVersion}...`, true);
		let ret = false;
		const books = getVersionBooks(this.selectedVersion);
		if (!books || books.length === 0) return false;

		// 1. Direct match in version books (case-insensitive)
		let matchedBook = books.find((b) => b.toLocaleLowerCase() === book.trim().toLocaleLowerCase());

		// 2. Resolve version-specific book abbreviation (e.g. '2PE' -> '2_Pet', 'ECC' -> 'Qoh')
		if (!matchedBook) {
			const versionMapped = getBookForVersion(book, this.selectedVersion);
			if (versionMapped) {
				matchedBook = books.find((b) => b.toLocaleLowerCase() === versionMapped.toLocaleLowerCase());
			}
		}

		// 3. Fallback: match by canonical code
		if (!matchedBook) {
			const canon = normalizeBookName(book);
			if (canon) {
				matchedBook = books.find((b) => {
					const bCanon = normalizeBookName(b);
					return bCanon && bCanon.code === canon.code;
				});
			}
		}

		if (matchedBook) {
			this.viewMode = 'chapter';
			this.selectedBook = matchedBook;
			const availChapters = getVersionBookChapters(this.selectedVersion, matchedBook);
			const firstChapter = String(availChapters[0] ?? 1);
			this.selectedChapter = firstChapter;
			this.bookDropdownOpen = false;
			if (reload) {
				this.isLoading = true;
				this.loadingMessage = `Loading ${matchedBook} ${firstChapter}...`;
			}
			ret = true;
			if (reload) await this.loadCurrentChapter();
		} else {
//			mylog(`Did NOT find book '${book}' in version '${this.selectedVersion}! Version books=[${books.join(',')}]`, true);
		}
		if (!ret) mylog(`Did not successfully select the book ${book}!`, true);
		return ret;
	}

	async navigateToReference(book: string, chapter: string, verse?: string): Promise<boolean> {
		this.closeAllPopups();
		const bookSelected = await this.selectBook(book, false);
		if (!bookSelected) return false;

		const chSelected = await this.selectChapter(chapter, true);
		if (verse) {
			
				this.scrollToVerse(verse);
			
		}
		return chSelected;
	}


	
	async selectChapter(chapter: string, reload=true): Promise<boolean> {
		let ret = false;
		this.viewMode = 'chapter';
		this.selectedChapter = chapter;
		this.lastSelectedVerse = null;
		this.chapterDropdownOpen = false;
		if (reload) {
			this.isLoading = true;
			this.loadingMessage = `Loading ${formatBookAbbreviation(this.selectedBook)} ${chapter}...`;
		}
		ret = true;
		if (reload) await this.loadCurrentChapter();
		return ret;
	}

	async nextChapter(): Promise<boolean> {
		const currentCh = Number(this.selectedChapter);
		const chapters = this.availableChapters;
		const currentIndex = chapters.indexOf(currentCh);
		if (currentIndex !== -1 && currentIndex < chapters.length - 1) {
			const nextCh = chapters[currentIndex + 1];
			return await this.selectChapter(String(nextCh));
		}
		return false;
	}

	async prevChapter(): Promise<boolean> {
		const currentCh = Number(this.selectedChapter);
		const chapters = this.availableChapters;
		const currentIndex = chapters.indexOf(currentCh);
		if (currentIndex > 0) {
			const prevCh = chapters[currentIndex - 1];
			return await this.selectChapter(String(prevCh));
		}
		return false;
	}

	async scrollToVerse(verseKey: string) {
		this.lastSelectedVerse = verseKey;
		if (typeof document === 'undefined') return;
		const el = document.getElementById(`verse-${verseKey}`);
		if (el) {
			const headerOffset = 150;
			const elementPosition = el.getBoundingClientRect().top;
			const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
			window.scrollTo({
				top: offsetPosition,
				behavior: 'smooth'
			});
		}
	}

	async inspectWord(wordObj: any, colVersion: string) {
		if (!wordObj) return;
		const corpusId = resolveCorpusId(wordObj.corpus_id || colVersion);
		const isSyriac = corpusId === 'peshitta';
		const workId = wordObj.work_id || getCorpusWorkId(corpusId);
		const dictionary = isSyriac ? 'sedra' : (corpusId === 'wlc' ? 'bdb' : 'lsj');

		this.activeWord = {
			...wordObj,
			isLoading: true,
			corpus_id: corpusId,
			corpus: corpusId,
			colVersion,
			work_id: workId,
			dictionary
		};
		this.showLemmaModal = true;

		try {
			// Query lexicon/lexemes prioritizing lemma over inflected surface form
			const rawKey = wordObj.lemma || wordObj.normalized || wordObj.word || wordObj.surface || wordObj.id;
			const lookupKey = isSyriac ? cleanSyriac(rawKey) : rawKey;
			const surfaceKey = isSyriac ? cleanSyriac(wordObj.normalized || wordObj.word || rawKey) : (wordObj.normalized || wordObj.word || wordObj.id);
			const lexData = isSyriac ? null : await getLemma(corpusId, lookupKey, wordObj.strongs);

			// Query lexicon entry (BDB or LSJ) to get the true dictionary headword
			let lexiconRow: LexiconEntryRow | null = null;
			if (!isSyriac) {
				try {
					lexiconRow = await getLexiconEntry(dictionary as 'bdb' | 'lsj', lookupKey, lexData?.strongs || wordObj.strongs);
				} catch (e) {
					console.warn('[ReaderState] Error fetching lexicon entry in inspectWord:', e);
				}
			}

			const primaryHeadword = isSyriac
				? (wordObj.lemma ? cleanSyriac(wordObj.lemma) : cleanSyriac(rawKey))
				: (wordObj.lemma || lexiconRow?.headword || lexData?.lemma || wordObj.normalized || wordObj.word);
			const primaryStrongs = lexiconRow?.strongs || lexData?.strongs || wordObj.strongs;

			let totalCount = 0;
			try {
				totalCount = await getLemmaTotalCount(corpusId, lookupKey, primaryStrongs);
				if (totalCount === 0 && surfaceKey && surfaceKey !== lookupKey) {
					totalCount = await getLemmaTotalCount(corpusId, surfaceKey, primaryStrongs);
				}
			} catch (e) {
				console.warn('[ReaderState] Error fetching lemma total_count:', e);
			}

			this.activeWord = {
				...wordObj,
				...(lexData || {}),
				lexeme_id: lexData?.lexeme_id || lexData?.id || wordObj?.lexeme_id || wordObj?.id,
				corpus_id: corpusId,
				corpus: corpusId,
				colVersion,
				work_id: workId,
				dictionary,
				lemma: primaryHeadword,
				headword: primaryHeadword,
				gloss: lexData?.gloss || wordObj.gloss || '',
				strongs: primaryStrongs,
				morph: wordObj.morph,
				word: wordObj.word || wordObj.surface,
				total_count: totalCount,
				total: totalCount,
				isLoading: false
			};
		} catch (err) {
			console.warn('[ReaderState] Error inspecting word:', err);
			this.activeWord = {
				...wordObj,
				corpus_id: corpusId,
				corpus: corpusId,
				colVersion,
				work_id: workId,
				dictionary,
				lemma: wordObj.lemma || wordObj.normalized || wordObj.word || wordObj.surface,
				headword: wordObj.lemma || wordObj.normalized || wordObj.word || wordObj.surface,
				gloss: wordObj.gloss || '',
				isLoading: false
			};
		}
	}
  
	

	
	generatePageStateURL(verse="1", meditate=this.meditationMode){
		const base = getBaseurl();
		const searchParams = new URLSearchParams();
		searchParams.set('version', this.selectedVersion);
		if (this.viewMode === 'custom' && this.customRefsInput.trim()) {
			searchParams.set('refs', this.customRefsInput.trim());
		} else {
			searchParams.set('book', this.selectedBook);
			searchParams.set('chapter', this.selectedChapter);
			searchParams.set('verse', verse);
		}
		searchParams.set('grid', this.versionGrid.map((row)=>row.join(',')).join("|"));
		searchParams.set('meditate', meditate ? '1' : '0');

		const hlParam = highlightStore.toUrlParam();
		if (hlParam) {
			searchParams.set('highlights', hlParam);
		}

		const queryString = searchParams.toString();
		return queryString ? `${base}?${queryString}` : base;
	}
}

export const readerState = new ReaderState();
