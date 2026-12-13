import { describe, it, expect } from 'vitest';
import bhsLexes from '../src/lib/bhs/bhsLexes3.1.json';
import lxxLexes from '../src/lib/lxx/lxxLexes6.json';
import sblGntLexes from '../src/lib/sblgnt/sblGntLexes.json';

function searchGlossIndexes(dataset, query) {
	const q = query.trim().toLowerCase();
	const best = [];
	const other = [];
	for (let i = 0; i < dataset.gloss.length; i++) {
		const g = (dataset.gloss[i] || '').toLowerCase();
		if (!g) continue;
		if (g.startsWith(q)) best.push(i);
		else if (g.includes(q)) other.push(i);
	}
	return { best, other };
}

describe('BLE columnar gloss reverse lookup', () => {
	it('has parallel gloss arrays for BHS, LXX, and SBLGNT', () => {
		expect(bhsLexes.gloss.length).toBe(bhsLexes.id.length);
		expect(lxxLexes.gloss.length).toBe(lxxLexes.id.length);
		expect(sblGntLexes.gloss.length).toBe(sblGntLexes.id.length);
	});

	it('maps English gloss matches back to BHS Hebrew lemmas', () => {
		const { best } = searchGlossIndexes(bhsLexes, 'jehovah');
		const matchedLemmas = best.map((i) => bhsLexes.hebrew[i]);
		expect(matchedLemmas).toContain('יהוה');

		const sonMatches = searchGlossIndexes(bhsLexes, 'son');
		expect(sonMatches.best.map((i) => bhsLexes.hebrew[i])).toContain('בֵּן');
	});

	it('maps English gloss matches back to SBLGNT and LXX Greek lemmas', () => {
		const sblLove = searchGlossIndexes(sblGntLexes, 'love');
		expect(sblLove.best.length).toBeGreaterThan(0);
		expect(sblLove.best.map((i) => sblGntLexes.greek[i])).toContain('ἀγαπάω');

		const lxxPeace = searchGlossIndexes(lxxLexes, 'peace');
		expect(lxxPeace.best.length + lxxPeace.other.length).toBeGreaterThan(0);
	});
});
