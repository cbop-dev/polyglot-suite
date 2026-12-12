import { describe, it, expect } from 'vitest';
import {
	calcTotalFrequency,
	calcFreqRatio,
	floatRound,
	LemmaSectionStats,
	sortBookFrequencies
} from './lex-stats';
import { getStaticCorpusTotalWords, getStaticBookWordStats } from '$lib/config/corpusBookStats';

describe('LexStats utilities', () => {
	it('calculates frequency per 1,000 words correctly', () => {
		// 5 occurrences in 2,500 words = (5 / 2500) * 1000 = 2.0
		expect(calcTotalFrequency(5, 2500)).toBeCloseTo(2.0);
		// 0 occurrences should be 0
		expect(calcTotalFrequency(0, 1000)).toBe(0);
		// 0 total words should be 0 (prevent div by zero)
		expect(calcTotalFrequency(10, 0)).toBe(0);
	});

	it('calculates frequency ratio correctly', () => {
		// Section freq = 4.0, Base freq = 2.0 => Ratio = 2.0 (twice as frequent)
		expect(calcFreqRatio(4.0, 2.0)).toBeCloseTo(2.0);
		// Section freq = 1.0, Base freq = 2.0 => Ratio = 0.5 (half as frequent)
		expect(calcFreqRatio(1.0, 2.0)).toBeCloseTo(0.5);
		// Zero occurrences in section
		expect(calcFreqRatio(0, 2.0)).toBe(0);
		// Base freq is zero
		expect(calcFreqRatio(2.0, 0)).toBe(0);
	});

	it('calculates LemmaSectionStats accurately', () => {
		// Example: Word occurs 50 times in Genesis (30,000 words),
		// and 200 times total in WLC (400,000 words).
		const stats = new LemmaSectionStats(50, 200, 30000, 400000);

		// Section counts: 50 in Genesis, 200 in corpus, 150 in rest of OT
		expect(stats.lexCounts.section).toBe(50);
		expect(stats.lexCounts.corpus).toBe(200);
		expect(stats.lexCounts.rest).toBe(150);

		// Words: 30,000 in Genesis, 400,000 in corpus, 370,000 in rest
		expect(stats.words.section).toBe(30000);
		expect(stats.words.corpus).toBe(400000);
		expect(stats.words.rest).toBe(370000);

		// Section freq: (50 / 30000) * 1000 = 1.6667 per 1,000 words
		expect(stats.freq.section).toBeCloseTo(1.6667, 3);

		// Rest freq: (150 / 370000) * 1000 = 0.4054 per 1,000 words
		expect(stats.freq.rest).toBeCloseTo(0.4054, 3);

		// Ratio: 1.6667 / 0.4054 = ~4.11x
		expect(stats.freqRatio).toBeCloseTo(1.6667 / 0.4054, 1);

		// % of corpus use: (50 / 200) * 100 = 25%
		expect(stats.percentageUse).toBeCloseTo(25.0);
	});

	it('calculates lemma stats for היה (Strong\'s H1961) in BHS/WLC Genesis vs corpus correctly', () => {
		// WLC (Open Scriptures) total words in corpus (305,507) and Genesis (20,612)
		const corpusTotalWords = getStaticCorpusTotalWords('WLC');
		const genBookStats = getStaticBookWordStats('WLC', 'GEN');
		const genTotalWords = genBookStats?.words || 0;

		expect(corpusTotalWords).toBe(305507);
		expect(genTotalWords).toBe(20612);

		const totalCorpusOccurrences = 3569;
		const genesisOccurrences = 316;

		const stats = new LemmaSectionStats(
			genesisOccurrences,
			totalCorpusOccurrences,
			genTotalWords,
			corpusTotalWords
		);

		// 1. Total word count in corpus: 3569
		expect(stats.lexCounts.corpus).toBe(3569);

		// 2. Total word count in Genesis: 316
		expect(stats.lexCounts.section).toBe(316);

		// 3. Rest of BHS word count: 3253
		expect(stats.lexCounts.rest).toBe(3253);

		// 4. Total frequency: 11.682 per 1,000 words
		expect(stats.freq.corpus).toBeCloseTo(11.682, 3);
		expect(floatRound(stats.freq.corpus, 3)).toBe(11.682);

		// 5. Gen freq.: 15.331 per 1,000 words
		expect(stats.freq.section).toBeCloseTo(15.331, 3);
		expect(floatRound(stats.freq.section, 3)).toBe(15.331);

		// 6. Rest of WLC frequency: 11.418 per 1,000 words
		expect(stats.freq.rest).toBeCloseTo(11.418, 3);
		expect(floatRound(stats.freq.rest, 3)).toBe(11.418);
	});

	it('handles zero section occurrences gracefully', () => {
		const stats = new LemmaSectionStats(0, 100, 15000, 400000);
		expect(stats.lexCounts.section).toBe(0);
		expect(stats.lexCounts.rest).toBe(100);
		expect(stats.freq.section).toBe(0);
		expect(stats.freqRatio).toBe(0);
		expect(stats.percentageUse).toBe(0);
	});

	describe('sortBookFrequencies', () => {
		const sampleData = [
			{ title: 'Exodus', sbl_abbreviation: 'Exod', count: 50, book_words: 25000 }, // order 2, freq = 2.0
			{ title: 'Matthew', sbl_abbreviation: 'Matt', count: 10, book_words: 20000 }, // NT (order 40), freq = 0.5
			{ title: 'Genesis', sbl_abbreviation: 'Gen', count: 30, book_words: 30000 }  // order 1, freq = 1.0
		];

		it('sorts by canonical book order by default', () => {
			const sorted = sortBookFrequencies(sampleData, 'canonical');
			expect(sorted.map((b) => b.sbl_abbreviation)).toEqual(['Gen', 'Exod', 'Matt']);
		});

		it('sorts by data value (count) descending', () => {
			const sorted = sortBookFrequencies(sampleData, 'value-desc', 'count');
			expect(sorted.map((b) => b.sbl_abbreviation)).toEqual(['Exod', 'Gen', 'Matt']);
			expect(sorted.map((b) => b.count)).toEqual([50, 30, 10]);
		});

		it('sorts by data value (count) ascending', () => {
			const sorted = sortBookFrequencies(sampleData, 'value-asc', 'count');
			expect(sorted.map((b) => b.sbl_abbreviation)).toEqual(['Matt', 'Gen', 'Exod']);
			expect(sorted.map((b) => b.count)).toEqual([10, 30, 50]);
		});

		it('sorts by data value (frequency) descending', () => {
			// Exod: 2.0, Gen: 1.0, Matt: 0.5
			const sorted = sortBookFrequencies(sampleData, 'value-desc', 'freq');
			expect(sorted.map((b) => b.sbl_abbreviation)).toEqual(['Exod', 'Gen', 'Matt']);
		});

		it('sorts by version-specific canonical order when version is supplied', () => {
			// In standard master order: 1Chr is 13, Job is 18.
			// In BHS (Tanakh): Job is in Sifrei Emet (before Chronicles), 1Chr is near the very end (after Job).
			const hebrewBooks = [
				{ title: '1 Chronicles', sbl_abbreviation: '1Chr', count: 10, book_words: 10000 },
				{ title: 'Job', sbl_abbreviation: 'Job', count: 10, book_words: 10000 },
				{ title: 'Genesis', sbl_abbreviation: 'Gen', count: 10, book_words: 10000 }
			];
			const sortedWLC = sortBookFrequencies(hebrewBooks, 'canonical', 'count', 'WLC');
			expect(sortedWLC.map((b) => b.sbl_abbreviation)).toEqual(['Gen', 'Job', '1Chr']);
		});
	});
});
