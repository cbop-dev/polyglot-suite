import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
	loadChapterFromDb,
	loadChaptersForBook,
	formatVerseText,
	computeWordTrailers,
	verifyCustomRefsForVersion,
	loadCustomRefsFromDb
} from './bibleDataLoader';
import { parseBibleRefs } from '@polyglot/bible';
import * as dbClient from './dbClient';

describe('bibleDataLoader', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('loads and formats parallel chapter verses', async () => {
		vi.spyOn(dbClient, 'getChapterVerses').mockResolvedValue([
			{
				base_cref_id: 1,
				ord: 1,
				hierarchy: '1,1',
				base_label: 'Genesis 1:1',
				version: 'BHS',
				work_unit_id: 101,
				verse_label: '1:1',
				body: 'בְּרֵאשִׁ֖ית בָּרָ֣א אֱלֹהִ֑ים אֵ֥ת הַשָּׁמַ֖יִם וְאֵ֥ת הָאָֽרֶץ׃',
				words: [
					{
						id: 1,
						work_id: 2,
						work_unit_id: 101,
						position: 1,
						surface: 'בְּרֵאשִׁ֖ית',
						normalized: 'בראשית',
						strongs_number: '7225',
						morph_code: 'Prep-b',
						lemma: 'רֵאשִׁית',
						gloss: 'beginning'
					}
				]
			},
			{
				base_cref_id: 1,
				ord: 1,
				hierarchy: '1,1',
				base_label: 'Genesis 1:1',
				version: 'LXX',
				work_unit_id: 201,
				verse_label: '1:1',
				body: 'ἐν ἀρχῇ ἐποίησεν ὁ θεὸς τὸν οὐρανὸν καὶ τὴν γῆν',
				words: [
					{
						id: 2,
						work_id: 24,
						work_unit_id: 201,
						position: 1,
						surface: 'ἐν',
						normalized: 'ἐν',
						strongs_number: 'G1722',
						morph_code: 'PREP',
						lemma: 'ἐν',
						gloss: 'in, on, among'
					}
				]
			},
			{
				base_cref_id: 2,
				ord: 2,
				hierarchy: '1,2',
				base_label: 'Genesis 1:2',
				version: 'BHS',
				work_unit_id: 102,
				verse_label: '1:2',
				body: 'וְהָאָ֗רֶץ הָיְתָ֥ה תֹ֙הוּ֙ וָבֹ֔הוּ...',
				words: []
			}
		]);

		const res = await loadChapterFromDb('Gen', 1, ['BHS', 'LXX']);
		expect(res.verseKeys).toEqual(['1', '2']);
		expect(res.chapterDataByVerse['1']['BHS'].exists).toBe(true);
		expect(res.chapterDataByVerse['1']['LXX'].exists).toBe(true);
		expect(res.chapterDataByVerse['1']['BHS'].verseData.words).toHaveLength(1);
		expect(res.chapterDataByVerse['1']['BHS'].verseData.words[0].lemma).toBe('רֵאשִׁית');
		expect(res.chapterDataByVerse['1']['BHS'].verseData.words[0].gloss).toBe('beginning');
		expect(res.chapterDataByVerse['1']['LXX'].verseData.words).toHaveLength(1);
		expect(res.chapterDataByVerse['1']['LXX'].verseData.words[0].gloss).toBe('in, on, among');
		expect(res.chapterDataByVerse['2']['BHS'].exists).toBe(true);
	});

	it('loads chapters for a book', async () => {
		vi.spyOn(dbClient, 'getBookChapters').mockResolvedValue([1, 2, 3, 4, 5]);

		const chaps = await loadChaptersForBook('Gen');
		expect(chaps).toEqual([1, 2, 3, 4, 5]);
	});

	it('formats verse text with diacritics', () => {
		const hebrew = 'בְּרֵאשִׁ֖ית';
		expect(formatVerseText(hebrew, 'BHS', 'all', true)).toBe('בְּרֵאשִׁ֖ית');
		expect(formatVerseText(hebrew, 'BHS', 'none', true)).toBe('בראשׁית');

		const greek = 'ἐν ἀρχῇ';
		expect(formatVerseText(greek, 'LXX', 'all', true)).toBe('ἐν ἀρχῇ');
		expect(formatVerseText(greek, 'LXX', 'all', false)).toBe('εν αρχη');
	});

	it('computes word trailers correctly attaching Hebrew prepositions to following word', () => {
		const body = 'בְּרֵאשִׁ֖ית בָּרָ֣א אֱלֹהִ֑ים';
		const words: any[] = [
			{ surface: 'בְּ', position: 0 },
			{ surface: 'רֵאשִׁ֖ית', position: 1 },
			{ surface: 'בָּרָ֣א', position: 2 },
			{ surface: 'אֱלֹהִ֑ים', position: 3 }
		];

		const trailers = computeWordTrailers(words, body);
		expect(trailers).toEqual(['', ' ', ' ', ' ']);
	});

	it('respects explicit trailer when present on token', () => {
		const words: any[] = [
			{ surface: 'בְּ', trailer: '', position: 0 },
			{ surface: 'רֵאשִׁ֖ית', trailer: ' ', position: 1 }
		];

		const trailers = computeWordTrailers(words);
		expect(trailers).toEqual(['', ' ']);
	});

	it('verifies valid custom references against the selected Bible version', async () => {
		vi.spyOn(dbClient, 'getChapterVerses').mockResolvedValue([
			{
				base_cref_id: 1,
				ord: 1,
				hierarchy: '1,1',
				base_label: 'Gen 1:1',
				version: 'WEB',
				work_unit_id: 1,
				verse_label: '1:1',
				body: 'In the beginning...'
			},
			{
				base_cref_id: 2,
				ord: 2,
				hierarchy: '1,2',
				base_label: 'Gen 1:2',
				version: 'WEB',
				work_unit_id: 2,
				verse_label: '1:2',
				body: 'The earth was formless...'
			}
		]);

		const res = await verifyCustomRefsForVersion('Gen 1:1-2', 'WEB');
		expect(res.isValid).toBe(true);
		expect(res.issues).toEqual([]);
		expect(res.validSummary).toEqual(['Gen 1:1,2']);
	});

	it('reports specific book, chapter, and verse failures for the selected version', async () => {
		vi.spyOn(dbClient, 'getChapterVerses').mockResolvedValue([
			{
				base_cref_id: 1,
				ord: 1,
				hierarchy: '1,1',
				base_label: 'Gen 1:1',
				version: 'BHS',
				work_unit_id: 1,
				verse_label: '1:1',
				body: 'בְּרֵאשִׁית'
			}
		]);

		const res = await verifyCustomRefsForVersion('Foo 1:1; John 1:1; Gen 99:1; Gen 1:99', 'BHS');
		expect(res.isValid).toBe(false);
		expect(res.issues.map((i) => i.kind)).toEqual(['book', 'book', 'chapter', 'verse']);
		expect(res.issues[1].message).toContain('not available in BHS');
		expect(res.issues[2].message).toContain('Chapter 99');
		expect(res.issues[3].message).toContain('Verse 99');
	});

	it('loads custom references in user-entered order and deduplicates overlaps', async () => {
		vi.spyOn(dbClient, 'getChapterVerses').mockImplementation(async (book, chapter) => {
			if (book === 'JHN' && chapter === 1) {
				return [
					{
						base_cref_id: 10,
						ord: 1,
						hierarchy: '1,1',
						base_label: 'John 1:1',
						version: 'WEB',
						work_unit_id: 10,
						verse_label: '1:1',
						native_citation: 'John 1:1',
						body: 'In the beginning was the Word...'
					}
				];
			}
			if (book === 'GEN' && chapter === 1) {
				return [
					{
						base_cref_id: 1,
						ord: 1,
						hierarchy: '1,1',
						base_label: 'Gen 1:1',
						version: 'WEB',
						work_unit_id: 1,
						verse_label: '1:1',
						native_citation: 'Gen 1:1',
						body: 'In the beginning God created...'
					},
					{
						base_cref_id: 2,
						ord: 2,
						hierarchy: '1,2',
						base_label: 'Gen 1:2',
						version: 'WEB',
						work_unit_id: 2,
						verse_label: '1:2',
						native_citation: 'Gen 1:2',
						body: 'And the earth was...'
					}
				];
			}
			return [];
		});

		const parsed = parseBibleRefs('John 1:1; Gen 1:1-2; Gen 1:1', 'WEB');
		const loaded = await loadCustomRefsFromDb(parsed.items, ['WEB'], 'WEB');
		expect(loaded.verseKeys).toEqual(['JHN-1-1', 'GEN-1-1', 'GEN-1-2']);
		expect(loaded.chapterDataByVerse['JHN-1-1']['WEB'].label).toBe('John 1:1');
		expect(loaded.chapterDataByVerse['GEN-1-1']['WEB'].label).toBe('Gen 1:1');
	});

	it('resolves native versification (e.g. BHS Ps 39:7 -> std Ps 39:6 -> LXX Ps 38:7)', async () => {
		vi.spyOn(dbClient, 'getNativeChapterCoords').mockResolvedValue([
			{
				std_book: 'PSA',
				std_chapter: 39,
				std_verse: 6,
				std_subverse: null,
				native_chapter: 39,
				native_verse: 7,
				native_subverse: null
			},
			{
				std_book: 'PSA',
				std_chapter: 39,
				std_verse: 7,
				std_subverse: null,
				native_chapter: 39,
				native_verse: 8,
				native_subverse: null
			}
		]);

		vi.spyOn(dbClient, 'getChapterVerses').mockResolvedValue([
			{
				base_cref_id: 1,
				ord: 39006,
				hierarchy: '39,6',
				base_label: 'PSA 39:6',
				version: 'BHS',
				work_unit_id: 10,
				verse_label: '39:7',
				native_citation: 'Ps 39:7',
				body: 'וְעַתָּה מַה־קִּוִּיתִי אֲדֹנָי'
			},
			{
				base_cref_id: 2,
				ord: 39006,
				hierarchy: '39,6',
				base_label: 'PSA 39:6',
				version: 'LXX',
				work_unit_id: 11,
				verse_label: '38:7',
				native_citation: 'Ps 38:7',
				body: 'καὶ νῦν τίς ἡ ὑπομονή μου'
			}
		]);

		const verified = await verifyCustomRefsForVersion('Psa 39:7', 'BHS');
		expect(verified.isValid).toBe(true);
		expect(verified.items[0].resolvedCoords?.[0]).toMatchObject({
			stdBook: 'PSA',
			stdChapter: 39,
			stdVerse: 6,
			nativeChapter: 39,
			nativeVerse: 7
		});

		const loaded = await loadCustomRefsFromDb(verified.items, ['BHS', 'LXX'], 'BHS');
		expect(loaded.verseKeys).toEqual(['PSA-39-6']);
		expect(loaded.chapterDataByVerse['PSA-39-6']['BHS'].label).toBe('Ps 39:7');
		expect(loaded.chapterDataByVerse['PSA-39-6']['LXX'].label).toBe('Ps 38:7');
	});
});
