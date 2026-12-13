import { query } from './dbClient';
import { toPlainGreek, toPlainHebrew, toPlainSyriac } from '$lib/utils/transliteration';
import { getBaseurl } from '$lib/utils/ui-utils';

export interface CorpusLemmaItem {
	strongs: string;
	lemma: string;
	plain: string;
	total_count: number;
	gloss?: string;
	glossLower?: string;
}

export type LemmaSearchMode = 'lemma' | 'gloss';

export interface LemmaFilterResult {
	bestMatches: CorpusLemmaItem[];
	otherMatches: CorpusLemmaItem[];
	totalFound: number;
}

import { resolveCorpus, CORPORA_METADATA } from '@polyglot/bible';

export type SupportedSearchCorpus = 'wlc' | 'ognt' | 'sblgnt' | 'swete_lxx' | 'peshitta';

const SUPPORTED_CORPUS_LANG: Record<SupportedSearchCorpus, 'hebrew' | 'greek' | 'syriac'> = {
	wlc: 'hebrew',
	ognt: 'greek',
	sblgnt: 'greek',
	swete_lxx: 'greek',
	peshitta: 'syriac'
};

/**
 * Normalizes any version string/slug to one of the supported search corpora.
 */
export function resolveSearchCorpus(versionOrCorpus: string): SupportedSearchCorpus | null {
	if (!versionOrCorpus) return null;
	const meta = resolveCorpus(versionOrCorpus);
	if (meta && meta.hasTokens && meta.id in SUPPORTED_CORPUS_LANG) {
		return meta.id as SupportedSearchCorpus;
	}
	const v = versionOrCorpus.toLowerCase().replace(/[-_]/g, '');
	if (v === 'bhs' || v === 'wlc' || v === 'hebrew' || v === 'wlcmorphhb' || v === 'wlcoshb' || v === 'oshb') return 'wlc';
	if (v === 'sblgnt') return 'sblgnt';
	if (v === 'opengnt' || v === 'ognt') return 'ognt';
	if (v === 'lxx' || v === 'swetelxx' || v === 'septuagint') return 'swete_lxx';
	if (v === 'peshitta' || v === 'syc' || v === 'syriac') return 'peshitta';
	return null;
}

export function getCorpusLanguage(corpusId: SupportedSearchCorpus): 'hebrew' | 'greek' | 'syriac' {
	const meta = CORPORA_METADATA[corpusId];
	if (meta) {
		const l = meta.languageName.toLowerCase();
		if (l === 'hebrew' || l === 'greek' || l === 'syriac') return l;
	}
	return SUPPORTED_CORPUS_LANG[corpusId] || 'greek';
}

// In-memory cache per corpus
const lemmaCache = new Map<SupportedSearchCorpus, CorpusLemmaItem[]>();
const loadingPromises = new Map<SupportedSearchCorpus, Promise<CorpusLemmaItem[]>>();

/**
 * Loads and memoizes all unique lemmas for a target original-language corpus.
 * Attempts a single fast static JSON fetch first (1 request), falling back to SQLite if needed.
 */
export async function getCorpusLemmas(corpusId: SupportedSearchCorpus): Promise<CorpusLemmaItem[]> {
	const cached = lemmaCache.get(corpusId);
	if (cached) return cached;

	const pending = loadingPromises.get(corpusId);
	if (pending) return pending;

	const promise = (async () => {
		const isHebrew = corpusId === 'wlc';
		const isSyriac = corpusId === 'peshitta';
		const toPlain = isSyriac ? toPlainSyriac : (isHebrew ? toPlainHebrew : toPlainGreek);

		// 1. Attempt a single static fetch of pre-exported compact JSON
		if (typeof window !== 'undefined' || typeof fetch !== 'undefined') {
			try {
				const baseUrl = getBaseurl();
				const jsonUrl = new URL(`data/lemmas/${corpusId}.json`, baseUrl).toString();
				const resp = await fetch(jsonUrl);
				if (resp.ok) {
					const data: ([string, string, number] | [string, string, number, string])[] = await resp.json();
					const items: CorpusLemmaItem[] = data.map((row) => {
						const [strongs, lemma, total_count, rawGloss] = row;
						const gloss = rawGloss ? rawGloss.trim() : undefined;
						return {
							strongs,
							lemma,
							plain: toPlain(lemma),
							total_count,
							gloss,
							glossLower: gloss ? gloss.toLowerCase() : undefined
						};
					});
					lemmaCache.set(corpusId, items);
					return items;
				}
			} catch (err) {
				// Fall through to SQLite query fallback
			}
		}

		// 2. Fallback: Query SQLite database table
		try {
			const rows = await query<{ lemma_key: string; display_lemma: string; total_count: number; gloss: string | null }>(
				`SELECT ls.lemma_key, ls.display_lemma, ls.total_count, l.gloss
				 FROM lemma_stats ls
				 LEFT JOIN lexemes l ON l.id = ls.lexeme_id
				 WHERE ls.corpus_id = ?
				 ORDER BY ls.total_count DESC`,
				[corpusId]
			);

			const items: CorpusLemmaItem[] = rows.map((r) => {
				const lemma = r.display_lemma || r.lemma_key;
				const gloss = r.gloss ? r.gloss.trim() : undefined;
				return {
					strongs: r.lemma_key,
					lemma,
					plain: toPlain(lemma),
					total_count: r.total_count,
					gloss,
					glossLower: gloss ? gloss.toLowerCase() : undefined
				};
			});

			lemmaCache.set(corpusId, items);
			return items;
		} finally {
			loadingPromises.delete(corpusId);
		}
	})();

	loadingPromises.set(corpusId, promise);
	return promise;
}

function escapeRegExp(str: string): string {
	return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Synchronously filters an array of CorpusLemmaItems against a search query.
 * Splits results into:
 * - bestMatches:
 *   - lemma mode: lemmas starting with the normalized query
 *   - gloss mode: glosses where the query matches at the start of the gloss or a word
 * - otherMatches: remaining substring matches
 */
export function filterLemmas(
	lemmas: CorpusLemmaItem[],
	query: string,
	lang: 'hebrew' | 'greek' | 'syriac',
	maxTotal: number = 60,
	mode: LemmaSearchMode = 'lemma'
): LemmaFilterResult {
	if (!lemmas || lemmas.length === 0) {
		return { bestMatches: [], otherMatches: [], totalFound: 0 };
	}

	if (mode === 'gloss') {
		const normQuery = query.trim().toLowerCase();
		if (!normQuery) {
			return { bestMatches: [], otherMatches: [], totalFound: 0 };
		}

		const wordStartRe = new RegExp(`(?:^|[^a-z0-9])${escapeRegExp(normQuery)}`);
		const bestMatches: CorpusLemmaItem[] = [];
		const otherMatches: CorpusLemmaItem[] = [];
		let totalFound = 0;

		for (let i = 0; i < lemmas.length; i++) {
			const item = lemmas[i];
			const g = item.glossLower ?? (item.gloss ? item.gloss.toLowerCase() : '');
			if (!g) continue;

			if (g.includes(normQuery)) {
				totalFound++;
				if (wordStartRe.test(g)) {
					if (bestMatches.length < maxTotal) {
						bestMatches.push(item);
					}
				} else if (bestMatches.length + otherMatches.length < maxTotal) {
					otherMatches.push(item);
				}
			}
		}

		return {
			bestMatches,
			otherMatches,
			totalFound
		};
	}

	const normQuery = lang === 'syriac' ? toPlainSyriac(query) : (lang === 'hebrew' ? toPlainHebrew(query) : toPlainGreek(query));
	if (!normQuery) {
		return { bestMatches: [], otherMatches: [], totalFound: 0 };
	}

	const bestMatches: CorpusLemmaItem[] = [];
	const otherMatches: CorpusLemmaItem[] = [];
	let totalFound = 0;

	for (let i = 0; i < lemmas.length; i++) {
		const item = lemmas[i];
		if (!item.plain) continue;

		if (item.plain.startsWith(normQuery)) {
			totalFound++;
			if (bestMatches.length < maxTotal) {
				bestMatches.push(item);
			}
		} else if (item.plain.includes(normQuery)) {
			totalFound++;
			if (bestMatches.length + otherMatches.length < maxTotal) {
				otherMatches.push(item);
			}
		}
	}

	return {
		bestMatches,
		otherMatches,
		totalFound
	};
}

/**
 * Pre-warms cache for a corpus in the background without blocking.
 */
export function preloadCorpusLemmas(corpusId: SupportedSearchCorpus): void {
	getCorpusLemmas(corpusId).catch((err) => {
		console.warn(`[lemmaSearchService] Failed to preload lemmas for ${corpusId}:`, err);
	});
}
