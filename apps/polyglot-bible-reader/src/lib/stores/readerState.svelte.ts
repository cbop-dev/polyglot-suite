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
import { getBaseurl, findTopmostVisibleVerseKey, getStickyHeaderBottom } from '$lib/utils/ui-utils';
import { highlightStore } from '$lib/stores/highlightStore.svelte';
import { inferPresetTestament, parseGridCellToken, type GridPreset } from '$lib/config/gridPresets';

export type CellAlign = 'left' | 'center' | 'right';

export interface GridSpan {
	rowSpan: number;
	colSpan: number;
}

export interface GridCell {
	id: string;
	version: string | null;
	row: number;
	col: number;
	rowSpan: number;
	colSpan: number;
}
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
	selectedVersion?: string;
	versionGrid?: (string | null)[][];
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
	selectedVersion = $state<string>('WLC');
	selectedBook = $state<string>('Gen');
	selectedChapter = $state<string>('1');
	enableLemmaClick=$state(true);
	versionGrid = $state<(string | null)[][]>([['WLC', 'LXX']]);
	gridAlignments = $state<(CellAlign | null)[][]>([['right', 'left']]);
	gridFontScales = $state<number[][]>(this.loadGridFontScales());
	gridSpans = $state<Record<string, GridSpan>>({});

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

	addBookmark(note?: string, verseOverride?: string | null) {
		const verse =
			verseOverride !== undefined
				? verseOverride
				: (findTopmostVisibleVerseKey() ?? this.lastSelectedVerse);
		const verseSuffix = verse ? `:${verse}` : '';
		const label = `${formatBookAbbreviation(this.selectedBook)} ${this.selectedChapter}${verseSuffix}`;
		const id =
			typeof crypto !== 'undefined' && crypto.randomUUID
				? crypto.randomUUID()
				: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
		const entry: PbrBookmark = {
			id,
			book: this.selectedBook,
			chapter: this.selectedChapter,
			verse,
			selectedVersion: this.selectedVersion,
			versionGrid: this.versionGrid.map((row) => [...row]),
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

	isVerseBookmarked(verseKey: string): boolean {
		return this.bookmarks.some(
			(b) =>
				b.book === this.selectedBook &&
				b.chapter === this.selectedChapter &&
				b.verse === verseKey
		);
	}

	toggleVerseBookmark(verseKey: string) {
		const existing = this.bookmarks.find(
			(b) =>
				b.book === this.selectedBook &&
				b.chapter === this.selectedChapter &&
				b.verse === verseKey
		);
		if (existing) {
			this.removeBookmark(existing.id);
		} else {
			this.addBookmark(undefined, verseKey);
		}
	}

	updateBookmarkNote(id: string, note?: string) {
		this.bookmarks = this.bookmarks.map((b) =>
			b.id === id ? { ...b, note: note || undefined } : b
		);
		this._saveBookmarks();
	}

	private _findVersionContainingBook(book: string): string | null {
		const targetNorm = normalizeBookName(book);
		for (const ver of availableBibles) {
			const books = getVersionBooks(ver);
			if (!books || books.length === 0) continue;
			if (books.some((b) => b.toLocaleLowerCase() === book.trim().toLocaleLowerCase())) {
				return ver;
			}
			const mapped = getBookForVersion(book, ver);
			if (mapped && books.some((b) => b.toLocaleLowerCase() === mapped.toLocaleLowerCase())) {
				return ver;
			}
			if (
				targetNorm &&
				books.some((b) => {
					const bCanon = normalizeBookName(b);
					return bCanon && bCanon.code === targetNorm.code;
				})
			) {
				return ver;
			}
		}
		return null;
	}

	async goToBookmark(id: string) {
		const bm = this.bookmarks.find((b) => b.id === id);
		if (!bm) return;
		this.isBookmarksModalOpen = false;

		if (bm.versionGrid && bm.versionGrid.length > 0) {
			this.versionGrid = bm.versionGrid.map((row) =>
				row.map((cell) => (cell ? (getCorrectVersionName(cell) ?? cell) : null))
			);
			this.syncGridFontScalesShape(this.versionGrid);
			const preferred = bm.selectedVersion ? getCorrectVersionName(bm.selectedVersion) : undefined;
			this.selectedVersion = preferred || this.visibleVersions[0] || this.selectedVersion;
		} else if (bm.sublabel) {
			const parsedVersions = bm.sublabel
				.split(' / ')
				.map((s) => getCorrectVersionName(s.trim()))
				.filter((v): v is string => Boolean(v));
			if (parsedVersions.length > 0) {
				this.versionGrid = [parsedVersions];
				this.syncGridFontScalesShape(this.versionGrid);
				this.selectedVersion = parsedVersions[0];
			}
		}

		const navigated = await this.navigateToReference(bm.book, bm.chapter, bm.verse ?? undefined);
		if (!navigated) {
			const fallbackVersion = this._findVersionContainingBook(bm.book);
			if (fallbackVersion) {
				this.selectedVersion = fallbackVersion;
				this.versionGrid = [[fallbackVersion]];
				this.syncGridFontScalesShape(this.versionGrid);
				await this.navigateToReference(bm.book, bm.chapter, bm.verse ?? undefined);
			}
		}
	}
	visibleVersions = $derived<string[]>(
		Array.from(new Set(this.versionGrid.flat().filter((v): v is string => Boolean(v))))
	);
	activeVersions = $derived<string[]>(
		Array.from(new Set([...this.visibleVersions, this.selectedVersion]))
	);
	nonBlankCellCount = $derived<number>(
		this.versionGrid.flat().filter((v) => Boolean(v)).length
	);
	gridRows = $derived<number>(this.versionGrid.length);
	gridCols = $derived<number>(Math.max(1, ...this.versionGrid.map((r) => r.length)));
	gridCells = $derived.by<GridCell[]>(() => {
		const rows = this.gridRows;
		const cols = this.gridCols;
		const occupied = Array.from({ length: rows }, () => new Array<boolean>(cols).fill(false));
		const cells: GridCell[] = [];

		for (let r = 0; r < rows; r++) {
			const rowLen = this.versionGrid[r]?.length ?? 0;
			for (let c = 0; c < rowLen; c++) {
				if (occupied[r][c]) continue;
				const rawSpan = this.gridSpans[`${r}-${c}`];
				let rowSpan = Math.min(Math.max(1, rawSpan?.rowSpan ?? 1), rows - r);
				let colSpan = Math.min(Math.max(1, rawSpan?.colSpan ?? 1), rowLen - c);

				// Prevent overlaps with any previously placed spans
				let validColSpan = 1;
				for (let cc = c + 1; cc < c + colSpan; cc++) {
					if (occupied[r][cc]) break;
					validColSpan++;
				}
				colSpan = validColSpan;

				let validRowSpan = 1;
				outer: for (let rr = r + 1; rr < r + rowSpan; rr++) {
					for (let cc = c; cc < c + colSpan; cc++) {
						if (cc >= (this.versionGrid[rr]?.length ?? 0) || occupied[rr][cc]) break outer;
					}
					validRowSpan++;
				}
				rowSpan = validRowSpan;

				for (let rr = r; rr < r + rowSpan; rr++) {
					for (let cc = c; cc < c + colSpan; cc++) {
						occupied[rr][cc] = true;
					}
				}

				cells.push({
					id: `${r}-${c}`,
					version: this.versionGrid[r][c],
					row: r,
					col: c,
					rowSpan,
					colSpan
				});
			}
		}
		return cells;
	});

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
		verify = true,
		realign = true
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
				await this.loadCustomRefsItems(validation.items, realign);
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

	getDefaultAlign(rIdx: number, cIdx: number, version: string | null): CellAlign {
		return version && myDataSets.isRtl(version) ? 'right' : 'left';
	}

	getCellAlign(rIdx: number, cIdx: number): CellAlign {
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

	private syncGridFontScalesShape(grid: (string | null)[][]) {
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
		const next: CellAlign = current === 'left' ? 'center' : current === 'center' ? 'right' : 'left';
		this.gridAlignments = this.gridAlignments.map((row, r) => {
			if (r !== rIdx) return row;
			const newRow = [...row];
			newRow[cIdx] = next;
			return newRow;
		});
	}

	async setDisplayGrid(grid: (string | null)[][], reload=true, fixAlignment=true): Promise<boolean>{
		let changed = false;
		const newGrid: (string | null)[][] = [];
		const nextSpans: Record<string, GridSpan> = {};
		const parsedRows: ReturnType<typeof parseGridCellToken>[][] = [];

		grid.forEach((row) => {
			const parsedRow: ReturnType<typeof parseGridCellToken>[] = [];
			row.forEach((col) => {
				const parsed = parseGridCellToken(col);
				if (parsed.isCovered) {
					parsedRow.push(parsed);
				} else if (parsed.version === null) {
					parsedRow.push(parsed);
				} else {
					const versionToAdd = getCorrectVersionName(parsed.version);
					if (versionToAdd) {
						parsedRow.push({ ...parsed, version: versionToAdd });
					}
				}
			});
			if (parsedRow.length) {
				parsedRows.push(parsedRow);
			}
		});

		const numRows = parsedRows.length;
		const maxCols = Math.max(0, ...parsedRows.map((r) => r.length));
		if (numRows === 0 || maxCols === 0) return false;

		const occupied = Array.from({ length: numRows }, () => new Array<boolean>(maxCols).fill(false));
		const parsedAligns: (CellAlign | null)[][] = [];
		for (let r = 0; r < numRows; r++) {
			const theRow: (string | null)[] = new Array<string | null>(maxCols).fill(null);
			const alignRow: (CellAlign | null)[] = new Array<CellAlign | null>(maxCols).fill(null);
			const rowTokens = parsedRows[r];
			for (let c = 0; c < rowTokens.length; c++) {
				const tok = rowTokens[c];
				if (tok.isCovered || occupied[r][c]) {
					continue;
				}
				theRow[c] = tok.version;
				alignRow[c] = tok.align;
				const colSpan = Math.min(tok.colSpan, maxCols - c);
				const rowSpan = Math.min(tok.rowSpan, numRows - r);
				if (colSpan > 1 || rowSpan > 1) {
					nextSpans[`${r}-${c}`] = { rowSpan, colSpan };
				}
				for (let rr = r; rr < r + rowSpan; rr++) {
					for (let cc = c; cc < c + colSpan; cc++) {
						occupied[rr][cc] = true;
					}
				}
			}
			newGrid.push(theRow);
			parsedAligns.push(alignRow);
		}
		
		if (newGrid.length && newGrid.flat().some((v) => v !== null)){
			this.versionGrid=newGrid;
			this.gridSpans=nextSpans;
			this.syncGridFontScalesShape(newGrid);
			changed = true;
			if(fixAlignment) {
//				mylog(`realigning!`, true);
				this.gridAlignments = newGrid.map((row, rIdx) =>
					row.map((ver, cIdx) => parsedAligns[rIdx]?.[cIdx] ?? this.getDefaultAlign(rIdx, cIdx, ver))
				);
			} else {
				this.gridAlignments = newGrid.map((row, rIdx) =>
					row.map((_, cIdx) => parsedAligns[rIdx]?.[cIdx] ?? this.gridAlignments[rIdx]?.[cIdx] ?? null)
				);
			}
			if (reload)
				this.reloadActiveView(false);
		}
		return changed;
	}
	addColumn(newVersion='',reload=true) {
		const used = new Set(this.visibleVersions);
		const normVersion = newVersion ? (getCorrectVersionName(newVersion) || newVersion) : '';
		const nextVer = normVersion ? normVersion : (availableBibles.find((d) => !used.has(d)) || 'WEB');
		this.versionGrid = this.versionGrid.map((row) => [...row, nextVer]);
		this.gridAlignments = this.gridAlignments.map((row) => [...row, null]);
		this.syncGridFontScalesShape(this.versionGrid);
		if (reload) this.reloadActiveView();
	}

	removeColumn(colIndex: number) {
		if ((this.versionGrid[0]?.length || 0) <= 1) return;
		const hasRemainingVersion = this.versionGrid.some((row) =>
			row.some((cell, idx) => idx !== colIndex && Boolean(cell))
		);
		// Also check if a span starting at colIndex has colSpan > 1 (its version would shift into the remaining col)
		const hasShiftingSpanVersion = this.versionGrid.some((row, r) => {
			const span = this.gridSpans[`${r}-${colIndex}`];
			return Boolean(row[colIndex]) && span && span.colSpan > 1;
		});
		if (!hasRemainingVersion && !hasShiftingSpanVersion) return;

		const nextGrid = this.versionGrid.map((row) => row.filter((_, idx) => idx !== colIndex));
		const nextAlignments = this.gridAlignments.map((row) => row.filter((_, idx) => idx !== colIndex));
		const nextScales = this.gridFontScales.map((row) => row.filter((_, idx) => idx !== colIndex));
		const nextSpans: Record<string, GridSpan> = {};

		for (const [key, span] of Object.entries(this.gridSpans)) {
			const [rStr, cStr] = key.split('-');
			const r = parseInt(rStr, 10);
			const c = parseInt(cStr, 10);
			if (c === colIndex) {
				if (span.colSpan > 1 && colIndex < nextGrid[r]?.length) {
					nextGrid[r][colIndex] = this.versionGrid[r][colIndex];
					nextAlignments[r][colIndex] = this.gridAlignments[r]?.[colIndex] ?? null;
					nextScales[r][colIndex] = this.getCellFontScale(r, colIndex);
					if (span.colSpan - 1 > 1 || span.rowSpan > 1) {
						nextSpans[`${r}-${colIndex}`] = { rowSpan: span.rowSpan, colSpan: span.colSpan - 1 };
					}
				}
			} else if (c < colIndex && c + span.colSpan > colIndex) {
				if (span.colSpan - 1 > 1 || span.rowSpan > 1) {
					nextSpans[`${r}-${c}`] = { rowSpan: span.rowSpan, colSpan: span.colSpan - 1 };
				}
			} else if (c > colIndex) {
				nextSpans[`${r}-${c - 1}`] = { ...span };
			} else {
				nextSpans[key] = { ...span };
			}
		}

		this.versionGrid = nextGrid;
		this.gridAlignments = nextAlignments;
		this.gridFontScales = nextScales;
		this.gridSpans = nextSpans;
		this.saveGridFontScales();
	}

	addRow() {
		const cols = this.versionGrid[0]?.length || 2;
		//const defaults = ['KJV', 'Vulgate', 'WEB', 'Brenton', 'BHS', 'LXX', 'SBLGNT'];
		const used = new Set(this.visibleVersions);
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
		const hasRemainingVersion = this.versionGrid.some((row, idx) =>
			idx !== rowIndex && row.some((cell) => Boolean(cell))
		);
		const hasShiftingSpanVersion = this.versionGrid[rowIndex]?.some((cell, c) => {
			const span = this.gridSpans[`${rowIndex}-${c}`];
			return Boolean(cell) && span && span.rowSpan > 1;
		});
		if (!hasRemainingVersion && !hasShiftingSpanVersion) return;

		const nextGrid = this.versionGrid.filter((_, idx) => idx !== rowIndex);
		const nextAlignments = this.gridAlignments.filter((_, idx) => idx !== rowIndex);
		const nextScales = this.gridFontScales.filter((_, idx) => idx !== rowIndex);
		const nextSpans: Record<string, GridSpan> = {};

		for (const [key, span] of Object.entries(this.gridSpans)) {
			const [rStr, cStr] = key.split('-');
			const r = parseInt(rStr, 10);
			const c = parseInt(cStr, 10);
			if (r === rowIndex) {
				if (span.rowSpan > 1 && rowIndex < nextGrid.length && c < nextGrid[rowIndex].length) {
					nextGrid[rowIndex][c] = this.versionGrid[rowIndex][c];
					nextAlignments[rowIndex][c] = this.gridAlignments[rowIndex]?.[c] ?? null;
					nextScales[rowIndex][c] = this.getCellFontScale(rowIndex, c);
					if (span.rowSpan - 1 > 1 || span.colSpan > 1) {
						nextSpans[`${rowIndex}-${c}`] = { rowSpan: span.rowSpan - 1, colSpan: span.colSpan };
					}
				}
			} else if (r < rowIndex && r + span.rowSpan > rowIndex) {
				if (span.rowSpan - 1 > 1 || span.colSpan > 1) {
					nextSpans[`${r}-${c}`] = { rowSpan: span.rowSpan - 1, colSpan: span.colSpan };
				}
			} else if (r > rowIndex) {
				nextSpans[`${r - 1}-${c}`] = { ...span };
			} else {
				nextSpans[key] = { ...span };
			}
		}

		this.versionGrid = nextGrid;
		this.gridAlignments = nextAlignments;
		this.gridFontScales = nextScales;
		this.gridSpans = nextSpans;
		this.saveGridFontScales();
	}

	setCellSpan(rIdx: number, cIdx: number, targetRowSpan: number, targetColSpan: number): boolean {
		return this.setCellRect(rIdx, cIdx, rIdx, cIdx, targetRowSpan, targetColSpan);
	}

	setCellRect(
		srcR: number,
		srcC: number,
		destR: number,
		destC: number,
		targetRowSpan: number,
		targetColSpan: number
	): boolean {
		const rows = this.gridRows;
		const cols = this.gridCols;
		if (srcR < 0 || srcR >= rows || srcC < 0 || srcC >= (this.versionGrid[srcR]?.length ?? 0)) {
			return false;
		}
		const cell = this.gridCells.find((c) => c.row === srcR && c.col === srcC);
		if (!cell) return false;

		const clampedDestR = Math.min(Math.max(0, destR), rows - 1);
		const clampedDestC = Math.min(Math.max(0, destC), cols - 1);
		const nextRowSpan = Math.min(Math.max(1, targetRowSpan), rows - clampedDestR);
		const nextColSpan = Math.min(Math.max(1, targetColSpan), cols - clampedDestC);
		if (
			clampedDestR === cell.row &&
			clampedDestC === cell.col &&
			nextRowSpan === cell.rowSpan &&
			nextColSpan === cell.colSpan
		) {
			return false;
		}

		const srcVersion = this.versionGrid[srcR][srcC];
		const srcAlign = this.gridAlignments[srcR]?.[srcC] ?? null;
		const srcScale = this.getCellFontScale(srcR, srcC);

		// Ensure we don't wipe out the last remaining non-blank version in the grid
		const destEndR = clampedDestR + nextRowSpan;
		const destEndC = clampedDestC + nextColSpan;
		const hasOutsideVersion = this.versionGrid.some((row, r) =>
			row.some((v, c) => {
				if (!v) return false;
				if (r === srcR && c === srcC) return false;
				return r < clampedDestR || r >= destEndR || c < clampedDestC || c >= destEndC;
			})
		);
		if (!srcVersion && !hasOutsideVersion) return false;

		const nextSpans: Record<string, GridSpan> = { ...this.gridSpans };
		delete nextSpans[cell.id];
		// Unmerge any other spanned cells that intersect the target rectangle
		for (const other of this.gridCells) {
			if (other.row === srcR && other.col === srcC) continue;
			const overlaps =
				other.row < destEndR &&
				other.row + other.rowSpan > clampedDestR &&
				other.col < destEndC &&
				other.col + other.colSpan > clampedDestC;
			if (overlaps) {
				delete nextSpans[other.id];
			}
		}

		// Move source cell to (clampedDestR, clampedDestC) and clear covered slots + old source slot
		const nextGrid = this.versionGrid.map((row, r) =>
			row.map((val, c) => {
				if (r === clampedDestR && c === clampedDestC) return srcVersion;
				if (r >= clampedDestR && r < destEndR && c >= clampedDestC && c < destEndC) return null;
				if (r === srcR && c === srcC) return null;
				return val;
			})
		);
		const nextAlignments = this.versionGrid.map((row, r) =>
			row.map((_, c) => {
				if (r === clampedDestR && c === clampedDestC) return srcAlign;
				if (r >= clampedDestR && r < destEndR && c >= clampedDestC && c < destEndC) return null;
				if (r === srcR && c === srcC) return null;
				return this.gridAlignments[r]?.[c] ?? null;
			})
		);
		const nextScales = this.versionGrid.map((row, r) =>
			row.map((_, c) => {
				if (r === clampedDestR && c === clampedDestC) return srcScale;
				if (r >= clampedDestR && r < destEndR && c >= clampedDestC && c < destEndC) return 1;
				if (r === srcR && c === srcC) return 1;
				return this.getCellFontScale(r, c);
			})
		);

		if (nextRowSpan > 1 || nextColSpan > 1) {
			nextSpans[`${clampedDestR}-${clampedDestC}`] = { rowSpan: nextRowSpan, colSpan: nextColSpan };
		}

		this.versionGrid = nextGrid;
		this.gridAlignments = nextAlignments;
		this.gridFontScales = nextScales;
		this.gridSpans = nextSpans;
		this.saveGridFontScales();
		return true;
	}

	splitCell(rIdx: number, cIdx: number): boolean {
		return this.setCellSpan(rIdx, cIdx, 1, 1);
	}

	serializeGridTokens(): (string | null)[][] {
		const cellMap = new Map(this.gridCells.map((c) => [`${c.row}-${c.col}`, c]));
		return this.versionGrid.map((row, r) =>
			row.map((_, c) => {
				const cell = cellMap.get(`${r}-${c}`);
				if (!cell) return '*';
				if (!cell.version) {
					return cell.colSpan > 1 || cell.rowSpan > 1
						? `~${cell.colSpan}x${cell.rowSpan}`
						: null;
				}
				let token = cell.version;
				if (cell.colSpan > 1 || cell.rowSpan > 1) {
					token += `~${cell.colSpan}x${cell.rowSpan}`;
				}
				const currentAlign = this.getCellAlign(r, c);
				const defaultAlign = this.getDefaultAlign(r, c, cell.version);
				if (currentAlign !== defaultAlign) {
					token += `.${currentAlign[0]}`;
				}
				return token;
			})
		);
	}

	clearCell(rIdx: number, cIdx: number): boolean {
		if (rIdx < 0 || rIdx >= this.versionGrid.length) return false;
		if (cIdx < 0 || cIdx >= this.versionGrid[rIdx].length) return false;
		if (!this.versionGrid[rIdx][cIdx]) return false;
		if (this.nonBlankCellCount <= 1) return false;

		this.versionGrid = this.versionGrid.map((row, r) =>
			r === rIdx ? row.map((cell, c) => (c === cIdx ? null : cell)) : row
		);
		this.gridAlignments = this.gridAlignments.map((row, r) =>
			r === rIdx ? row.map((align, c) => (c === cIdx ? null : align)) : row
		);
		this.gridFontScales = this.versionGrid.map((row, r) =>
			row.map((_, c) => (r === rIdx && c === cIdx ? 1 : this.getCellFontScale(r, c)))
		);
		this.saveGridFontScales();
		return true;
	}

	swapCells(r1: number, c1: number, r2: number, c2: number): boolean {
		if (r1 === r2 && c1 === c2) return false;
		if (
			r1 < 0 || r1 >= this.versionGrid.length ||
			r2 < 0 || r2 >= this.versionGrid.length ||
			c1 < 0 || c1 >= this.versionGrid[r1].length ||
			c2 < 0 || c2 >= this.versionGrid[r2].length
		) {
			return false;
		}

		const v1 = this.versionGrid[r1][c1];
		const v2 = this.versionGrid[r2][c2];
		const a1 = this.gridAlignments[r1]?.[c1] ?? null;
		const a2 = this.gridAlignments[r2]?.[c2] ?? null;
		const s1 = this.getCellFontScale(r1, c1);
		const s2 = this.getCellFontScale(r2, c2);

		this.versionGrid = this.versionGrid.map((row, r) =>
			row.map((cell, c) => {
				if (r === r1 && c === c1) return v2;
				if (r === r2 && c === c2) return v1;
				return cell;
			})
		);
		this.gridAlignments = this.versionGrid.map((row, r) =>
			row.map((_, c) => {
				if (r === r1 && c === c1) return a2;
				if (r === r2 && c === c2) return a1;
				return this.gridAlignments[r]?.[c] ?? null;
			})
		);
		this.gridFontScales = this.versionGrid.map((row, r) =>
			row.map((_, c) => {
				if (r === r1 && c === c1) return s2;
				if (r === r2 && c === c2) return s1;
				return this.getCellFontScale(r, c);
			})
		);
		this.saveGridFontScales();
		return true;
	}

	transposeGrid() {
		if (this.versionGrid.length === 0) return;
		const maxCols = Math.max(...this.versionGrid.map((r) => r.length));
		if (this.versionGrid.length === 1 && maxCols <= 1) return;

		const nextGrid: (string | null)[][] = [];
		const nextAlignments: (CellAlign | null)[][] = [];
		const nextScales: number[][] = [];

		for (let c = 0; c < maxCols; c++) {
			const gridRow: (string | null)[] = [];
			const alignRow: (CellAlign | null)[] = [];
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

		const nextSpans: Record<string, GridSpan> = {};
		for (const [key, span] of Object.entries(this.gridSpans)) {
			const [rStr, cStr] = key.split('-');
			const r = parseInt(rStr, 10);
			const c = parseInt(cStr, 10);
			if (span.rowSpan > 1 || span.colSpan > 1) {
				nextSpans[`${c}-${r}`] = { rowSpan: span.colSpan, colSpan: span.rowSpan };
			}
		}

		this.versionGrid = nextGrid;
		this.gridAlignments = nextAlignments;
		this.gridFontScales = nextScales;
		this.gridSpans = nextSpans;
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
					item.layout.every((row: unknown) => Array.isArray(row) && row.every((c) => c === null || typeof c === 'string'))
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
		const layout = this.serializeGridTokens();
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
			const ver = this.versionGrid[rIdx][cIdx];
			this.gridAlignments[rIdx][cIdx] = 
				ver && myDataSets.isRtl(ver) ?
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

	updateCell(rIdx: number, cIdx: number, version: string | null, realign=false, reload=true) {
		const nextVer = version && version.trim() !== '' ? version : null;
		if (!nextVer && this.nonBlankCellCount <= 1 && this.versionGrid[rIdx]?.[cIdx]) {
			return;
		}
		this.versionGrid = this.versionGrid.map((row, r) => {
			if (r !== rIdx) return row;
			const newRow = [...row];
			newRow[cIdx] = nextVer;
			return newRow;
		});

		if(realign){
			this.realignCell(rIdx,cIdx);
		}

		
		if (reload && nextVer) this.reloadActiveView();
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
				if (!col || !incompatVersions.includes(col)) {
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
	async selectVersion(version: string, reload = true, realign = true, skipTranslate = false): Promise<boolean> {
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
		if (!skipTranslate) {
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
			const headerBottom = getStickyHeaderBottom();
			const headerOffset = headerBottom > 0 ? headerBottom + 8 : 150;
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
				gloss: wordObj.gloss || lexData?.gloss || '',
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
		searchParams.set('grid', this.serializeGridTokens().map((row)=>row.map((c)=>c ?? '').join(',')).join("|"));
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
