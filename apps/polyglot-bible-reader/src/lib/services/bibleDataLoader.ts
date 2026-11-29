import { formatHebrew, formatGreek, type HebrewDiacriticMode } from '$lib/utils/diacritics';
import {
	getChapterVerses,
	getBookChapters,
	type VerseResult,
	type WordRow
} from './dbClient';
import {
	myDataSets,
	availableBibles,
	getCorrectVersionName,
	getVersionBooks,
	getVersionBookChapters
} from '$lib/config/versions';
import {
	parseBibleRefs,
	resolveBookCode,
	formatBookAbbreviation,
	type ParsedRefItem,
	type RefParseIssue
} from '@polyglot/bible';
export interface ChapterDataResult {
	verses: VerseResult[];
	verseKeys: string[];
	chapterDataByVerse: Record<string, Record<string, any>>;
}

/**
 * Computes word trailers based on explicit token trailers or by matching substrings in the verse text body.
 */
export function computeWordTrailers(words: WordRow[], body?: string): string[] {
	if (!words || words.length === 0) return [];
	const cleanBody = (body || '').trim();

	const trailers: string[] = [];
	let searchPos = 0;

	for (let i = 0; i < words.length; i++) {
		if (words[i].trailer !== undefined) {
			trailers.push(words[i].trailer!);
			const matchIdx = cleanBody.indexOf(words[i].surface, searchPos);
			if (matchIdx !== -1) {
				searchPos = matchIdx + words[i].surface.length + (words[i].trailer?.length || 0);
			}
			continue;
		}

		if (!cleanBody) {
			trailers.push(' ');
			continue;
		}

		const surface = words[i].surface;
		const matchIdx = cleanBody.indexOf(surface, searchPos);
		if (matchIdx === -1) {
			trailers.push(' ');
			continue;
		}

		const wordEnd = matchIdx + surface.length;
		if (i < words.length - 1) {
			const nextSurface = words[i + 1].surface;
			const nextIdx = cleanBody.indexOf(nextSurface, wordEnd);
			if (nextIdx !== -1) {
				trailers.push(cleanBody.slice(wordEnd, nextIdx));
				searchPos = nextIdx;
			} else {
				trailers.push(' ');
				searchPos = wordEnd;
			}
		} else {
			trailers.push(' ');
		}
	}

	return trailers;
}

/**
 * Formats a raw SQLite VerseResult row into the UI VerseDataItem shape.
 */
function formatVerseDataItem(v: VerseResult, chapter: number, vKey: string, fallbackFullLabel?: string) {
	const words = v.words || [];
	const wordTrailers = computeWordTrailers(words, v.body);
	const formattedWords = words.map((w: WordRow, idx: number) => ({
		word: w.surface,
		surface: w.surface,
		trailer: w.trailer !== undefined ? w.trailer : wordTrailers[idx] ?? ' ',
		id: w.id,
		work_id: w.work_id,
		position: w.position,
		normalized: w.normalized,
		strongs: w.strongs_number,
		morph: w.morph_code,
		lemma: w.lemma,
		gloss: w.gloss
	}));

	return {
		exists: true,
		omitted: false,
		label: v.native_citation || fallbackFullLabel || (v.verse_label ? `${v.verse_label}` : v.base_label),
		isDivergent: v.verse_label ? v.verse_label !== `${chapter}:${vKey}` : false,
		verseData: {
			id: v.work_unit_id,
			text: v.body,
			words: formattedWords.length > 0 ? formattedWords : undefined
		}
	};
}

/**
 * Loads aligned parallel chapter verses across all active versions from the SQLite database.
 * Returns structured verse rows and an indexed lookup map.
 */
export async function loadChapterFromDb(
	book: string,
	chapter: number,
	activeVersions: string[],
	primaryVersion?: string
): Promise<ChapterDataResult> {
	try {
		const verses = await getChapterVerses(book, chapter, activeVersions, true, primaryVersion);

		// Extract unique verse keys in numerical order based on canonical hierarchy
		const verseKeySet = new Set<string>();
		const chapterDataByVerse: Record<string, Record<string, any>> = {};

		for (const v of verses) {
			const vKey = v.hierarchy.includes(',') ? v.hierarchy.split(',')[1] : String(v.ord);
			verseKeySet.add(vKey);

			if (!chapterDataByVerse[vKey]) {
				chapterDataByVerse[vKey] = {};
			}

			chapterDataByVerse[vKey][v.version] = formatVerseDataItem(v, chapter, vKey);
		}

		// Sort verse keys numerically
		const verseKeys = Array.from(verseKeySet).sort((a, b) => {
			const na = Number(a);
			const nb = Number(b);
			if (!isNaN(na) && !isNaN(nb)) return na - nb;
			return a.localeCompare(b);
		});

		return {
			verses,
			verseKeys,
			chapterDataByVerse
		};
	} catch (err) {
		console.error(`[DB] Error loading chapter ${book} ${chapter}:`, err);
		return {
			verses: [],
			verseKeys: [],
			chapterDataByVerse: {}
		};
	}
}

export interface RefValidationResult {
	isValid: boolean;
	issues: RefParseIssue[];
	items: ParsedRefItem[];
	validSummary: string[];
}

function getVerseKeyFromResult(v: VerseResult): string {
	return v.hierarchy.includes(',') ? v.hierarchy.split(',')[1] : String(v.ord);
}

function compareVerseKeys(a: string, b: string): number {
	const na = parseInt(a, 10);
	const nb = parseInt(b, 10);
	if (!isNaN(na) && !isNaN(nb) && na !== nb) return na - nb;
	return a.localeCompare(b);
}

/**
 * Verifies user-entered biblical references against the currently selected Bible version,
 * checking book availability, chapter range, and verse existence.
 */
export async function verifyCustomRefsForVersion(
	input: string,
	version: string
): Promise<RefValidationResult> {
	if (!input || !input.trim()) {
		return {
			isValid: false,
			issues: [{ raw: '', kind: 'syntax', message: 'Please enter at least one biblical reference.' }],
			items: [],
			validSummary: []
		};
	}

	const parsed = parseBibleRefs(input, version);
	const issues: RefParseIssue[] = [...parsed.issues];
	const validItems: ParsedRefItem[] = [];

	const versionBookCodes = new Set(
		getVersionBooks(version).map((b) => resolveBookCode(b, version) || b.toUpperCase())
	);

	// First pass: check book availability and chapter existence
	const chaptersToCheck = new Map<string, { book: string; chapter: number }>();
	const itemsPendingVerseCheck: ParsedRefItem[] = [];

	for (const item of parsed.items) {
		if (!versionBookCodes.has(item.canonicalBook)) {
			issues.push({
				raw: item.raw,
				kind: 'book',
				message: `Book "${item.displayBook}" is not available in ${version}.`
			});
			continue;
		}

		let chapters = getVersionBookChapters(version, item.canonicalBook);
		if (!chapters || chapters.length === 0) {
			chapters = await loadChaptersForBook(item.canonicalBook, version);
		}

		if (chapters.length > 0 && !chapters.includes(item.chapter)) {
			issues.push({
				raw: item.raw,
				kind: 'chapter',
				message: `Chapter ${item.chapter} is out of range for ${item.displayBook} in ${version} (valid chapters: ${chapters[0]}–${chapters[chapters.length - 1]}).`
			});
			continue;
		}

		const key = `${item.canonicalBook}:${item.chapter}`;
		if (!chaptersToCheck.has(key)) {
			chaptersToCheck.set(key, { book: item.canonicalBook, chapter: item.chapter });
		}
		itemsPendingVerseCheck.push(item);
	}

	// Second pass: fetch chapter verses (without tokens) for the selected version and verify verse numbers
	const chapterVerseMap = new Map<string, Set<number>>();
	await Promise.all(
		Array.from(chaptersToCheck.entries()).map(async ([key, { book, chapter }]) => {
			const rows = await getChapterVerses(book, chapter, [version], false, version);
			const verseNums = new Set<number>();
			for (const r of rows) {
				const vNum = parseInt(getVerseKeyFromResult(r), 10);
				if (!isNaN(vNum)) verseNums.add(vNum);
			}
			chapterVerseMap.set(key, verseNums);
		})
	);

	for (const item of itemsPendingVerseCheck) {
		const key = `${item.canonicalBook}:${item.chapter}`;
		const availableVerses = chapterVerseMap.get(key) ?? new Set<number>();

		if (availableVerses.size === 0) {
			issues.push({
				raw: item.raw,
				kind: 'chapter',
				message: `No verses found for ${item.displayBook} ${item.chapter} in ${version}.`
			});
			continue;
		}

		const maxVerse = Math.max(...availableVerses);

		if (item.verses !== null) {
			const missing = item.verses.filter((v) => !availableVerses.has(v));
			if (missing.length > 0) {
				issues.push({
					raw: item.raw,
					kind: 'verse',
					message: `Verse ${missing.join(', ')} not found in ${item.displayBook} ${item.chapter} (${version}; max verse: ${maxVerse}).`
				});
				continue;
			}
		} else if (item.verseMin != null || item.verseMax != null) {
			const minV = item.verseMin ?? 1;
			const maxV = item.verseMax ?? Infinity;
			const hasAny = Array.from(availableVerses).some((v) => v >= minV && v <= maxV);
			if (!hasAny || (item.verseMax != null && item.verseMax > maxVerse)) {
				issues.push({
					raw: item.raw,
					kind: 'verse',
					message: `Verse range ${minV}–${item.verseMax ?? 'end'} is out of bounds for ${item.displayBook} ${item.chapter} (${version}; max verse: ${maxVerse}).`
				});
				continue;
			}
		}

		validItems.push(item);
	}

	const validSummary = validItems.map((item) => {
		if (item.verses) {
			return `${item.displayBook} ${item.chapter}:${item.verses.join(',')}`;
		}
		if (item.verseMin != null || item.verseMax != null) {
			return `${item.displayBook} ${item.chapter}:${item.verseMin ?? 1}–${item.verseMax ?? 'end'}`;
		}
		return `${item.displayBook} ${item.chapter}`;
	});

	return {
		isValid: issues.length === 0 && validItems.length > 0,
		issues,
		items: validItems,
		validSummary
	};
}

/**
 * Loads aligned parallel verses for an arbitrary list of parsed references across all active versions.
 * Preserves user-entered reference order and keys each verse uniquely across books/chapters.
 */
export async function loadCustomRefsFromDb(
	items: ParsedRefItem[],
	activeVersions: string[],
	primaryVersion?: string
): Promise<ChapterDataResult> {
	if (!items || items.length === 0) {
		return { verses: [], verseKeys: [], chapterDataByVerse: {} };
	}

	// Deduplicate (book, chapter) queries
	const uniqueChapters = new Map<string, { book: string; chapter: number }>();
	for (const item of items) {
		const key = `${item.canonicalBook}:${item.chapter}`;
		if (!uniqueChapters.has(key)) {
			uniqueChapters.set(key, { book: item.canonicalBook, chapter: item.chapter });
		}
	}

	// Fetch all needed chapters in parallel
	const chapterRowsMap = new Map<string, VerseResult[]>();
	await Promise.all(
		Array.from(uniqueChapters.entries()).map(async ([key, { book, chapter }]) => {
			const rows = await getChapterVerses(book, chapter, activeVersions, true, primaryVersion);
			chapterRowsMap.set(key, rows);
		})
	);

	const verseKeys: string[] = [];
	const seenKeys = new Set<string>();
	const chapterDataByVerse: Record<string, Record<string, any>> = {};
	const allVerses: VerseResult[] = [];

	for (const item of items) {
		const key = `${item.canonicalBook}:${item.chapter}`;
		const rows = chapterRowsMap.get(key) || [];

		// Group rows by verseKey within this chapter
		const byVerseKey = new Map<string, VerseResult[]>();
		for (const r of rows) {
			const vKey = getVerseKeyFromResult(r);
			const list = byVerseKey.get(vKey);
			if (list) list.push(r);
			else byVerseKey.set(vKey, [r]);
		}

		const sortedChapterVKeys = Array.from(byVerseKey.keys()).sort(compareVerseKeys);

		let selectedVKeys: string[];
		if (item.verses !== null) {
			const wanted = new Set(item.verses);
			selectedVKeys = sortedChapterVKeys.filter((vk) => wanted.has(parseInt(vk, 10)));
		} else if (item.verseMin != null || item.verseMax != null) {
			const minV = item.verseMin ?? 1;
			const maxV = item.verseMax ?? Infinity;
			selectedVKeys = sortedChapterVKeys.filter((vk) => {
				const n = parseInt(vk, 10);
				return !isNaN(n) && n >= minV && n <= maxV;
			});
		} else {
			selectedVKeys = sortedChapterVKeys;
		}

		for (const vk of selectedVKeys) {
			const customKey = `${item.canonicalBook}-${item.chapter}-${vk}`;
			if (seenKeys.has(customKey)) continue;
			seenKeys.add(customKey);
			verseKeys.push(customKey);
			chapterDataByVerse[customKey] = {};

			const verseRows = byVerseKey.get(vk) || [];
			for (const r of verseRows) {
				allVerses.push(r);
				const fallbackLabel = `${formatBookAbbreviation(item.canonicalBook)} ${item.chapter}:${vk}`;
				chapterDataByVerse[customKey][r.version] = formatVerseDataItem(r, item.chapter, vk, fallbackLabel);
			}
		}
	}

	return {
		verses: allVerses,
		verseKeys,
		chapterDataByVerse
	};
}

/**
 * Fetch available chapters for a given book from SQLite database.
 */
export async function loadChaptersForBook(book: string, primaryVersion?: string): Promise<number[]> {
	return getBookChapters(book, primaryVersion);
}

/**
 * Format Hebrew and Greek verse text according to active diacritic settings.
 */
export function formatVerseText(
	text: any,
	version: string,
	hebrewMode: HebrewDiacriticMode,
	greekDiacritics: boolean
): string {
	if (!text) return '';
	let ret = String(text);
	const correctVersion = getCorrectVersionName(version);
	if (correctVersion){ 
		const dataset = myDataSets.lookup(correctVersion);
		if (dataset){
			if (dataset.language.toLocaleLowerCase()=="hebrew"){
				ret = formatHebrew(ret, hebrewMode);
			}
			else if (dataset.language.toLocaleLowerCase() == 'greek'){
				ret = formatGreek(ret, greekDiacritics);
			}
		} 

	}
	/*if (version === 'BHS') {
		ret = formatHebrew(ret, hebrewMode);
	} else if (version === 'LXX' || version === 'OpenGNT' || version === 'OGNT' || version === 'SBLGNT') {
		ret = formatGreek(ret, greekDiacritics);
	}*/
	return ret;
}
