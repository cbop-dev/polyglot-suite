import { describe, it, expect } from 'vitest';
import {
	resolveSearchCorpus,
	getCorpusLanguage,
	filterLemmas,
	type CorpusLemmaItem
} from './lemmaSearchService';

describe('lemmaSearchService', () => {
	describe('resolveSearchCorpus', () => {
		it('resolves BHS variants to wlc', () => {
			expect(resolveSearchCorpus('BHS')).toBe('wlc');
			expect(resolveSearchCorpus('bhs')).toBe('wlc');
			expect(resolveSearchCorpus('wlc')).toBe('wlc');
		});

		it('resolves Greek NT variants to ognt and sblgnt', () => {
			expect(resolveSearchCorpus('OpenGNT')).toBe('ognt');
			expect(resolveSearchCorpus('ognt')).toBe('ognt');
			expect(resolveSearchCorpus('SBLGNT')).toBe('sblgnt');
			expect(resolveSearchCorpus('sblgnt')).toBe('sblgnt');
		});

		it('resolves Septuagint variants to swete_lxx', () => {
			expect(resolveSearchCorpus('LXX')).toBe('swete_lxx');
			expect(resolveSearchCorpus('swete-lxx')).toBe('swete_lxx');
			expect(resolveSearchCorpus('swete_lxx')).toBe('swete_lxx');
		});

		it('resolves Peshitta variants to peshitta', () => {
			expect(resolveSearchCorpus('Peshitta')).toBe('peshitta');
			expect(resolveSearchCorpus('peshitta')).toBe('peshitta');
			expect(resolveSearchCorpus('syc')).toBe('peshitta');
			expect(resolveSearchCorpus('syriac')).toBe('peshitta');
		});

		it('returns null for unsupported English/Latin versions', () => {
			expect(resolveSearchCorpus('KJV')).toBeNull();
			expect(resolveSearchCorpus('Vulgate')).toBeNull();
			expect(resolveSearchCorpus('WEB')).toBeNull();
		});
	});

	describe('getCorpusLanguage', () => {
		it('returns hebrew for wlc, greek for ognt/sblgnt/swete_lxx, and syriac for peshitta', () => {
			expect(getCorpusLanguage('wlc')).toBe('hebrew');
			expect(getCorpusLanguage('ognt')).toBe('greek');
			expect(getCorpusLanguage('sblgnt')).toBe('greek');
			expect(getCorpusLanguage('swete_lxx')).toBe('greek');
			expect(getCorpusLanguage('peshitta')).toBe('syriac');
		});
	});

	describe('filterLemmas', () => {
		const mockGreekLemmas: CorpusLemmaItem[] = [
			{ strongs: 'G3056', lemma: 'λόγος', plain: 'λογοσ', total_count: 330 },
			{ strongs: 'G3049', lemma: 'λογίζομαι', plain: 'λογιζομαι', total_count: 40 },
			{ strongs: 'G125', lemma: 'Αἴγυπτος', plain: 'αιγυπτοσ', total_count: 25 },
			{ strongs: 'G3956', lemma: 'πᾶς', plain: 'πασ', total_count: 1240 },
			{ strongs: 'G9999', lemma: 'ἀπολογία', plain: 'απολογια', total_count: 8 }
		];

		it('filters Greek lemmas with prefix matching into bestMatches', () => {
			const res = filterLemmas(mockGreekLemmas, 'λογ', 'greek');
			expect(res.bestMatches.length).toBe(2);
			expect(res.bestMatches[0].lemma).toBe('λόγος');
			expect(res.bestMatches[1].lemma).toBe('λογίζομαι');
			expect(res.otherMatches.length).toBe(1); // 'ἀπολογία' contains 'λογ'
			expect(res.otherMatches[0].lemma).toBe('ἀπολογία');
		});

		it('filters case and diacritic insensitively', () => {
			const res = filterLemmas(mockGreekLemmas, 'ΛΟΓ', 'greek');
			expect(res.bestMatches.length).toBe(2);
		});

		const mockHebrewLemmas: CorpusLemmaItem[] = [
			{ strongs: 'H1254', lemma: 'בָּרָא', plain: 'ברא', total_count: 54 },
			{ strongs: 'H1288', lemma: 'בָּרַךְ', plain: 'ברכ', total_count: 330 },
			{ strongs: 'H7225', lemma: 'רֵאשִׁית', plain: 'ראשית', total_count: 51 },
			{ strongs: 'H120', lemma: 'אָדָם', plain: 'אדמ', total_count: 562 }
		];

		it('filters Hebrew lemmas with prefix matching and normalized consonants', () => {
			const res = filterLemmas(mockHebrewLemmas, 'בר', 'hebrew');
			expect(res.bestMatches.length).toBe(2);
			expect(res.bestMatches[0].lemma).toBe('בָּרָא');
			expect(res.bestMatches[1].lemma).toBe('בָּרַךְ');
		});

		it('matches final forms seamlessly with normalized consonants', () => {
			// 'אדם' with regular or final mem
			const res = filterLemmas(mockHebrewLemmas, 'אד', 'hebrew');
			expect(res.bestMatches.length).toBe(1);
			expect(res.bestMatches[0].lemma).toBe('אָדָם');
		});

		const mockSyriacLemmas: CorpusLemmaItem[] = [
			{ strongs: 'br>', lemma: 'ܒܪܐ', plain: 'ܒܪܐ', total_count: 500 },
			{ strongs: 'malk', lemma: 'ܡܠܟ', plain: 'ܡܠܟ', total_count: 350 },
			{ strongs: 'malka', lemma: 'ܡܠܟܐ', plain: 'ܡܠܟܐ', total_count: 1200 },
			{ strongs: 'byt', lemma: 'ܒܝܬ', plain: 'ܒܝܬ', total_count: 850 }
		];

		it('filters Syriac lemmas with prefix matching into bestMatches', () => {
			const res = filterLemmas(mockSyriacLemmas, 'ܡܠ', 'syriac');
			expect(res.bestMatches.length).toBe(2);
			expect(res.bestMatches[0].lemma).toBe('ܡܠܟ');
			expect(res.bestMatches[1].lemma).toBe('ܡܠܟܐ');
		});

		it('filters Syriac lemmas with diacritic stripping and normalization', () => {
			// Even if diacritics / vocalization dots are present in search query
			const res = filterLemmas(mockSyriacLemmas, 'ܒܰܪ', 'syriac');
			expect(res.bestMatches.length).toBe(1);
			expect(res.bestMatches[0].lemma).toBe('ܒܪܐ');
		});

		const mockGlossLemmas: CorpusLemmaItem[] = [
			{ strongs: 'G25', lemma: 'ἀγαπάω', plain: 'αγαπαω', total_count: 143, gloss: 'love', glossLower: 'love' },
			{ strongs: 'G26', lemma: 'ἀγάπη', plain: 'αγαπη', total_count: 116, gloss: 'affection; love', glossLower: 'affection; love' },
			{ strongs: 'G27', lemma: 'ἀγαπητός', plain: 'αγαπητοσ', total_count: 61, gloss: 'beloved', glossLower: 'beloved' },
			{ strongs: 'G3056', lemma: 'λόγος', plain: 'λογοσ', total_count: 330, gloss: 'word; log', glossLower: 'word; log' },
			{ strongs: 'G9999', lemma: 'ἄγνωστος', plain: 'αγνωστοσ', total_count: 1 }
		];

		it('filters by English gloss with word-start matches in bestMatches and substring in otherMatches', () => {
			const res = filterLemmas(mockGlossLemmas, 'love', 'greek', 60, 'gloss');
			expect(res.totalFound).toBe(3);
			expect(res.bestMatches.map((i) => i.strongs)).toEqual(['G25', 'G26']);
			expect(res.otherMatches.map((i) => i.strongs)).toEqual(['G27']);
		});

		it('is case-insensitive and handles missing glosses safely in gloss mode', () => {
			const res = filterLemmas(mockGlossLemmas, 'WORD', 'greek', 60, 'gloss');
			expect(res.totalFound).toBe(1);
			expect(res.bestMatches[0].strongs).toBe('G3056');
			expect(res.otherMatches).toEqual([]);
		});

		it('returns empty results for blank query in gloss mode', () => {
			const res = filterLemmas(mockGlossLemmas, '   ', 'greek', 60, 'gloss');
			expect(res.totalFound).toBe(0);
			expect(res.bestMatches).toEqual([]);
			expect(res.otherMatches).toEqual([]);
		});

		it('respects maxTotal in gloss mode', () => {
			const res = filterLemmas(mockGlossLemmas, 'love', 'greek', 2, 'gloss');
			expect(res.totalFound).toBe(3);
			expect(res.bestMatches.length).toBe(2);
			expect(res.otherMatches.length).toBe(0);
		});
	});
});
