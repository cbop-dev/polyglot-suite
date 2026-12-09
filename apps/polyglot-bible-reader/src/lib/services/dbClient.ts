import { getDbWorker } from './dbWorker';
import { mylog } from '$lib/utils/logger';
import { normalizeBookName, getBookForVersion, formatDisplayReference, formatBookAbbreviation } from '$lib/config/bookMapping.js';
import { RECENSION_PAIRS, DB_NATIVE_BOOKS } from '$lib/config/canonicalBooks.generated.js';
import { getStaticCorpusTotalWords, getStaticBookWordStats } from '$lib/config/corpusBookStats';
import {
	type CorpusId,
	resolveCorpusId,
	resolveCorpus,
	CORPORA_METADATA,
	CORPUS_ID_TO_VERSION,
	VERSION_TO_CORPUS_ID,
	CORPUS_ID_TO_WORK_ID
} from '@polyglot/bible';
export { type CorpusId, resolveCorpusId, resolveCorpus, CORPUS_ID_TO_WORK_ID };
import { myDataSets } from '$lib/config/versions';
import {
	stripGreekAccents,
	stripPunctuation,
	toPlainHebrew,
	normalizeStrongsId,
	buildAttestedForms,
	parseGreekMorph,
	parseHebrewMorph,
	type AttestedForm
} from '@polyglot/ancient-languages';
export type { AttestedForm };
export interface WorkRow {
	id: number;
	slug: string;
	title: string;
	native_title: string | null;
	language: string;
	work_type: string;
	publication_year: number | null;
}

export interface CanonicalWorkRow {
	id: number;
	slug: string;
	title: string;
	book_key: string;
	testament: string;
	sbl_abbreviation: string;
}

export interface VerseResult {
	base_cref_id: number;
	ord: number;
	hierarchy: string;
	base_label: string;
	version: string;
	work_unit_id: number;
	verse_label: string;
	native_citation?: string;
	body: string;
	words?: WordRow[];
}

export interface WordRow {
	id: number;
	work_id: number;
	corpus_id?: CorpusId;
	work_unit_id: number;
	position: number;
	surface: string;
	word?: string;
	normalized: string;
	strongs_number: string;
	morph_code: string;
	lemma?: string;
	gloss?: string;
	trailer?: string;
	indent?: boolean;
	para_break?: boolean;
}

function unpackToken(t: any, rowId: number, corpusId: string, idx: number): WordRow {
	const cid = resolveCorpusId(corpusId);
	if (Array.isArray(t)) {
		// Tuple format: [word, norm, strongs, morph, lemma, gloss, trailer, flags]
		const word = t[0] || '';
		const norm = t[1] || word;
		const strongs = t[2] || '';
		const morph = t[3] || '';
		const lemma = t[4] || '';
		const gloss = t[5] || '';
		const trailer = t[6] !== undefined ? t[6] : undefined;
		const flags = typeof t[7] === 'number' ? t[7] : 0;
		return {
			id: (rowId * 1000) + idx,
			work_id: getCorpusWorkId(cid),
			corpus_id: cid,
			work_unit_id: rowId,
			position: idx,
			surface: word,
			word: word,
			normalized: norm,
			strongs_number: strongs,
			morph_code: morph,
			lemma,
			gloss,
			trailer,
			indent: (flags & 1) !== 0 ? true : undefined,
			para_break: (flags & 2) !== 0 ? true : undefined
		};
	}
	return {
		id: (rowId * 1000) + idx,
		work_id: getCorpusWorkId(cid),
		corpus_id: cid,
		work_unit_id: rowId,
		position: idx,
		surface: t.word || '',
		word: t.word || '',
		normalized: t.normalized || t.word || '',
		strongs_number: t.strongs || '',
		morph_code: t.morph || '',
		lemma: t.lemma || '',
		gloss: t.gloss || '',
		trailer: t.trailer !== undefined ? t.trailer : undefined,
		indent: t.indent,
		para_break: t.para_break
	};
}

export interface LexemeRow {
	id: number;
	corpus: string;
	lex_id: number;
	lexeme_id?: number;
	lemma: string;
	gloss: string;
	pos: number | null | string;
	strongs: string;
	beta: string;
	plain: string;
	total: number;
}

export interface BookFrequency {
	title: string;
	sbl_abbreviation: string;
	count: number;
	book_words?: number;
}

export interface CorpusBookStat {
	corpus_id: string;
	book_code: string;
	total_words: number;
	total_verses: number;
}

export interface ConcordanceOccurrence {
	work_unit_id: number;
	display_label: string;
	ref_label?: string;
	verse_label?: string;
	body?: string;
	surface?: string;
	position?: number;
}

export interface LexiconEntryRow {
	id: number;
	dictionary: string;
	key: string;
	headword: string;
	strongs?: string;
	lsj_index?: string;
	match_type?: string;
	definition: string;
}

// Mapping from UI version acronyms to database corpus IDs (Proxying to resolveCorpus)
export const VERSION_MAP: Record<string, string> = new Proxy(VERSION_TO_CORPUS_ID as Record<string, string>, {
	get(target, prop: string) {
		if (typeof prop !== 'string') return undefined;
		return resolveCorpus(prop)?.id || target[prop] || target[prop.toLowerCase()];
	}
});

// Reverse mapping from corpus IDs to UI version acronyms (Proxying to resolveCorpus)
export const SLUG_TO_VERSION: Record<string, string> = new Proxy(CORPUS_ID_TO_VERSION as Record<string, string>, {
	get(target, prop: string) {
		if (typeof prop !== 'string') return undefined;
		return resolveCorpus(prop)?.version || target[prop as CorpusId];
	}
});

// Versions that have word-level tokens in tokens_json (Derived from CORPORA_METADATA)
export const VERSIONS_WITH_WORDS = new Set<string>(
	Object.values(CORPORA_METADATA)
		.filter((m) => m.hasTokens)
		.flatMap((m) => [m.id, m.id.toLowerCase(), m.version, m.version.toLowerCase(), ...m.aliases])
);

// USFM 3-letter codes by alias
export const USFM_ALIASES: Record<string, string> = {
	// OT
	genesis: 'GEN', gen: 'GEN', ge: 'GEN',
	exodus: 'EXO', exod: 'EXO', exo: 'EXO',
	leviticus: 'LEV', lev: 'LEV',
	numbers: 'NUM', num: 'NUM',
	deuteronomy: 'DEU', deut: 'DEU', deu: 'DEU', dt: 'DEU',
	joshua: 'JOS', josh: 'JOS', jos: 'JOS',
	judges: 'JDG', judg: 'JDG', jdg: 'JDG', jdgs: 'JDG', judgs: 'JDG',
	ruth: 'RUT', rut: 'RUT',
	'1samuel': '1SA', '1sam': '1SA', '1sa': '1SA', '1kingdoms': '1SA', '1kgdms': '1SA', isamuel: '1SA', isam: '1SA',
	'2samuel': '2SA', '2sam': '2SA', '2sa': '2SA', '2kingdoms': '2SA', '2kgdms': '2SA', iisamuel: '2SA', iisam: '2SA',
	'1kings': '1KI', '1kgs': '1KI', '1ki': '1KI', '3kingdoms': '1KI', '3kgdms': '1KI', ikings: '1KI', ikgs: '1KI',
	'2kings': '2KI', '2kgs': '2KI', '2ki': '2KI', '4kingdoms': '2KI', '4kgdms': '2KI', iikings: '2KI', iikgs: '2KI',
	'1chronicles': '1CH', '1chr': '1CH', '1ch': '1CH', '1chron': '1CH', ichronicles: '1CH', ichr: '1CH',
	'2chronicles': '2CH', '2chr': '2CH', '2ch': '2CH', '2chron': '2CH', iichronicles: '2CH', iichr: '2CH',
	ezra: 'EZR', ezr: 'EZR',
	nehemiah: 'NEH', neh: 'NEH',
	esther: 'EST', esth: 'EST', est: 'EST',
	job: 'JOB',
	psalms: 'PSA', psalm: 'PSA', ps: 'PSA', psa: 'PSA', psalmi: 'PSA', 'psalms-lxx': 'PSA', 'psalmslxx': 'PSA',
	proverbs: 'PRO', prov: 'PRO', pro: 'PRO',
	ecclesiastes: 'ECC', eccl: 'ECC', ecc: 'ECC', qoh: 'ECC', qoheleth: 'ECC',
	'songofsolomon': 'SNG', song: 'SNG', cant: 'SNG', canticles: 'SNG', sng: 'SNG', 'songofsongs': 'SNG',
	isaiah: 'ISA', isa: 'ISA', is: 'ISA',
	jeremiah: 'JER', jer: 'JER', 'jeremiah-lxx': 'JER', 'jeremiahlxx': 'JER',
	lamentations: 'LAM', lam: 'LAM',
	ezekiel: 'EZK', ezek: 'EZK', ezk: 'EZK',
	daniel: 'DAN', dan: 'DAN', danth: 'DAN', danog: 'DAG', dag: 'DAG',
	hosea: 'HOS', hos: 'HOS',
	joel: 'JOL', joe: 'JOL', jol: 'JOL',
	amos: 'AMO', amo: 'AMO',
	obadiah: 'OBA', obad: 'OBA', oba: 'OBA',
	jonah: 'JON', jon: 'JON',
	micah: 'MIC', mic: 'MIC',
	nahum: 'NAM', nah: 'NAM', nam: 'NAM',
	habakkuk: 'HAB', hab: 'HAB',
	zephaniah: 'ZEP', zeph: 'ZEP', zep: 'ZEP',
	haggai: 'HAG', hag: 'HAG',
	zechariah: 'ZEC', zech: 'ZEC', zec: 'ZEC',
	malachi: 'MAL', mal: 'MAL',

	// Deuterocanon / Apocrypha
	tobit: 'TOB', tob: 'TOB', tobba: 'TOB', tobs: 'TOB',
	judith: 'JDT', jdt: 'JDT',
	'esther(greek)': 'ESG', 'esthergreek': 'ESG', esg: 'ESG', addesth: 'ESG',
	wisdomofsolomon: 'WIS', wisdom: 'WIS', wis: 'WIS', wisd: 'WIS',
	sirach: 'SIR', sir: 'SIR', ecclesiasticus: 'SIR',
	baruch: 'BAR', bar: 'BAR',
	letterofjeremiah: 'LJE', lje: 'LJE', epjer: 'LJE',
	prayerofazariah: 'S3Y', s3y: 'S3Y', prazar: 'S3Y',
	susanna: 'SUS', sus: 'SUS', susth: 'SUS', susog: 'SUG', sug: 'SUG',
	belandthedragon: 'BEL', bel: 'BEL', belth: 'BEL', belog: 'BLG', blg: 'BLG',
	'1maccabees': '1MA', '1mac': '1MA', '1ma': '1MA', '1macc': '1MA', imaccabees: '1MA', imac: '1MA',
	'2maccabees': '2MA', '2mac': '2MA', '2ma': '2MA', '2macc': '2MA', iimaccabees: '2MA', iimac: '2MA',
	'3maccabees': '3MA', '3mac': '3MA', '3ma': '3MA', '3macc': '3MA', iiimaccabees: '3MA',
	'4maccabees': '4MA', '4mac': '4MA', '4ma': '4MA', '4macc': '4MA', ivmaccabees: '4MA',
	'1esdras': '1ES', '1esdr': '1ES', '1es': '1ES', iesdras: '1ES',
	'2esdras': '2ES', '2esdr': '2ES', '2es': '2ES', iiesdras: '2ES',
	prayerofmanasseh: 'MAN', prman: 'MAN', man: 'MAN', prayerofmanasses: 'MAN',
	psalm151: 'PS2', addps: 'PS2', ps151: 'PS2', ps2: 'PS2', additionalpsalm: 'PS2',
	odes: 'ODA', oda: 'ODA', od: 'ODA',
	psalmsofsolomon: 'PSS', pss: 'PSS', pssol: 'PSS', psssol: 'PSS',
	laodiceans: 'LAO', lao: 'LAO',

	// NT
	matthew: 'MAT', matt: 'MAT', mat: 'MAT', mt: 'MAT',
	mark: 'MRK', mrk: 'MRK', mk: 'MRK',
	luke: 'LUK', luk: 'LUK', lk: 'LUK',
	john: 'JHN', jhn: 'JHN', jn: 'JHN',
	acts: 'ACT', act: 'ACT', ac: 'ACT',
	romans: 'ROM', rom: 'ROM', ro: 'ROM',
	'1corinthians': '1CO', '1cor': '1CO', '1co': '1CO', icorinthians: '1CO', icor: '1CO',
	'2corinthians': '2CO', '2cor': '2CO', '2co': '2CO', iicorinthians: '2CO', iicor: '2CO',
	galatians: 'GAL', gal: 'GAL', ga: 'GAL',
	ephesians: 'EPH', eph: 'EPH', ep: 'EPH',
	philippians: 'PHP', php: 'PHP', phil: 'PHP',
	colossians: 'COL', col: 'COL',
	'1thessalonians': '1TH', '1thess': '1TH', '1th': '1TH', ithessalonians: '1TH',
	'2thessalonians': '2TH', '2thess': '2TH', '2th': '2TH', iithessalonians: '2TH',
	'1timothy': '1TI', '1tim': '1TI', '1ti': '1TI', itimothy: '1TI',
	'2timothy': '2TI', '2tim': '2TI', '2ti': '2TI', iitimothy: '2TI',
	titus: 'TIT', tit: 'TIT',
	philemon: 'PHM', phm: 'PHM', phlm: 'PHM',
	hebrews: 'HEB', heb: 'HEB',
	james: 'JAS', jas: 'JAS', jm: 'JAS',
	'1peter': '1PE', '1pet': '1PE', '1pe': '1PE', ipeter: '1PE',
	'2peter': '2PE', '2pet': '2PE', '2pe': '2PE', iipeter: '2PE',
	'1john': '1JN', '1jn': '1JN', ijohn: '1JN',
	'2john': '2JN', '2jn': '2JN', iijohn: '2JN',
	'3john': '3JN', '3jn': '3JN', iiijohn: '3JN',
	jude: 'JUD', jud: 'JUD', jd: 'JUD',
	revelation: 'REV', rev: 'REV', re: 'REV', revelationofjohn: 'REV'
};

export const BOOK_ALIASES = USFM_ALIASES;

export function resolveBookCode(input?: string | null, version?: string): string {
	if (!input) return '';
	const clean = input.trim().toLowerCase().replace(/[\s\-_]+/g, '');

	// Version-aware resolution for LXX dual recensions
	if (version === 'LXX') {
		if (clean === 'sus') return 'SUG';
		if (clean === 'susth') return 'SUS';
		if (clean === 'dan') return 'DAG';
		if (clean === 'danth') return 'DAN';
		if (clean === 'bel') return 'BLG';
		if (clean === 'belth') return 'BEL';
	}

	if (USFM_ALIASES[clean]) return USFM_ALIASES[clean];
	const upper = input.trim().toUpperCase();
	if (upper.length === 3) return upper;
	return '';
}

export const CORPUS_WORK_IDS: Record<string, number> = new Proxy(
	{},
	{
		get: (_target, prop: string) => {
			const cid = resolveCorpusId(prop);
			return CORPUS_ID_TO_WORK_ID[cid] ?? 1;
		}
	}
);

export function getCorpusWorkId(corpusId: string): number {
	const cid = resolveCorpusId(corpusId);
	return CORPUS_ID_TO_WORK_ID[cid] ?? 1;
}


/**
 * Resolves a legacy workId (number) or version/corpus string into a canonical CorpusId.
 * Maintained for backward compatibility.
 */
export function workIdToCorpusId(workId: number | string): CorpusId {
	return resolveCorpusId(workId);
}

// Cached canonical works
let canonicalWorksCache: CanonicalWorkRow[] | null = null;

export function _clearDbClientCache() {
	canonicalWorksCache = null;
}

/**
 * Execute an arbitrary parameterized SQL query against the chunked database.
 */
export async function query<T = any>(sql: string, params: any[] = []): Promise<T[]> {
	const worker = await getDbWorker();
	return (worker.db as any).query(sql, params);
}

export async function queryOne<T = any>(sql: string, params: any[] = []): Promise<T | null> {
	const rows = await query<T>(sql, params);
	return rows.length > 0 ? rows[0] : null;
}

/**
 * Fetch all available works in the database from corpora table.
 */
export async function getWorks(): Promise<WorkRow[]> {
	try {
		const rows = await query<{
			id: string;
			title: string;
			language: string;
			category: string;
		}>('SELECT id, title, language, category FROM corpora ORDER BY id');

		if (rows && rows.length > 0) {
			return rows.map((r, idx) => ({
				id: idx + 1,
				slug: r.id,
				title: r.title,
				native_title: null,
				language: r.language,
				work_type: r.category,
				publication_year: null
			}));
		}
	} catch (e) {
		console.warn('[dbClient] Failed to query corpora, falling back to works table:', e);
	}

	return query<WorkRow>(
		'SELECT id, slug, title, native_title, language, work_type, publication_year FROM works ORDER BY id'
	);
}

/**
 * Fetch all canonical works (books of the Bible and deuterocanon).
 */
export async function getCanonicalWorks(): Promise<CanonicalWorkRow[]> {
	if (canonicalWorksCache) return canonicalWorksCache;

	try {
		const rows = await query<{
			code: string;
			order_index: number;
			testament: string;
			name_english: string;
			total_chapters: number;
		}>('SELECT code, order_index, testament, name_english, total_chapters FROM canonical_books ORDER BY order_index');

		if (rows && rows.length > 0) {
			canonicalWorksCache = rows.map((r) => ({
				id: r.order_index,
				slug: r.name_english.toLowerCase().replace(/\s+/g, '-'),
				title: r.name_english,
				book_key: r.code,
				testament: r.testament.toLowerCase(),
				sbl_abbreviation: r.code
			}));
			return canonicalWorksCache;
		}
	} catch (e) {
		console.warn('[dbClient] Failed to query canonical_books, falling back to canonical_works:', e);
	}

	const fallback = await query<CanonicalWorkRow>(
		'SELECT id, slug, title, book_key, testament, sbl_abbreviation FROM canonical_works ORDER BY id'
	);
	canonicalWorksCache = fallback;
	return fallback;
}

/**
 * Resolve any book identifier (abbreviation, slug, or title) to its canonical_work_id.
 */
export async function resolveCanonicalWorkId(
	bookIdentifier: string,
	version?: string
): Promise<number | null> {
	if (!bookIdentifier) return null;
	const code = resolveBookCode(bookIdentifier);
	if (!code) return null;

	const books = await getCanonicalWorks();
	const match = books.find((b) => b.book_key === code || b.sbl_abbreviation === code);
	if (match) return match.id;
	return null;
}

/**
 * Fetch all available chapter numbers for a canonical book and version.
 */
export async function getBookChapters(bookIdentifier: string, version?: string): Promise<number[]> {
	const clean = (bookIdentifier || '').trim().toLowerCase().replace(/[\s\-_]+/g, '');
	if (clean === '2esdr' || clean === '2esdras') {
		return Array.from({ length: 23 }, (_, i) => i + 1);
	}

	const code = resolveBookCode(bookIdentifier, version);
	if (!code) return [];

	if (version) {
		const corpusId = VERSION_MAP[version] || version.toLowerCase();
		try {
			const rows = await query<{ std_chapter: number }>(
				'SELECT DISTINCT std_chapter FROM text_units WHERE std_book = ? AND corpus_id = ? ORDER BY std_chapter',
				[code, corpusId]
			);
			if (rows.length > 0) return rows.map((r) => r.std_chapter);
		} catch (e) {}
	}

	try {
		const row = await queryOne<{ total_chapters: number }>(
			'SELECT total_chapters FROM canonical_books WHERE code = ?',
			[code]
		);
		if (row && row.total_chapters > 0) {
			return Array.from({ length: row.total_chapters }, (_, i) => i + 1);
		}
	} catch (e) {}

	// Fallback to legacy canonical_refs if canonical_books is not available
	const cwId = await resolveCanonicalWorkId(bookIdentifier, version);
	if (!cwId) return [];
	const rows = await query<{ chapter: number }>(`
		SELECT DISTINCT CAST(substr(hierarchy, 1, instr(hierarchy, ',') - 1) AS INTEGER) AS chapter
		FROM canonical_refs
		WHERE canonical_work_id = ?
		ORDER BY chapter
	`, [cwId]);
	return rows.map((r) => r.chapter);
}

export interface TranslatedReference {
	book: string;
	chapter: number;
	verse: number;
}

/**
 * Translates a reference from one version's versification to another using authentic text_units alignment.
 * Cross-tradition mappings (e.g. 2 Esdras <-> Ezra/Nehemiah, Psalm offsets, Jeremiah chapter shifts)
 * are handled entirely by standard coordinates in SQLite text_units without hardcoded client routing.
 * Returns null if the reference cannot be translated to the target version.
 */
export async function translateReference(
	book: string,
	chapter: number,
	verse: number = 1,
	fromVersion: string,
	toVersion: string
): Promise<TranslatedReference | null> {
//	mylog(`Translate reference([${fromVersion} ${book} ${chapter}:${verse}]->${toVersion})`, true)
	if (!book) return null;
	const fromVerObj = myDataSets.lookup(fromVersion);
	const toVerObj = myDataSets.lookup(toVersion);
	if ((fromVerObj?.testament == 'ot' || fromVerObj?.testament=='nt') 
		&& (toVerObj?.testament == 'ot' || toVerObj?.testament=='nt')
		&& fromVerObj.testament!=toVerObj.testament
	){
//		mylog(`no translation possible bx. ${fromVersion} and ${toVersion}`, true);
		return null;
	}

	

	const fromCorpus = VERSION_MAP[fromVersion] || fromVersion.toLowerCase();
	const toCorpus = VERSION_MAP[toVersion] || toVersion.toLowerCase();
	if (fromCorpus === toCorpus) return { book, chapter, verse };

	const code = resolveBookCode(book, fromVersion);
	const resolvedBook = normalizeBookName(book)?.standardAbbrev || book;
	if (!code && !resolvedBook) return null;

	try {
		// Attempt bidirectional alignment join from source tradition coordinates to target tradition coordinates
		const joinRows = await query<{ native_book: string; native_chapter: number; native_verse: number }>(
			`SELECT t2.native_book, t2.native_chapter, t2.native_verse
			FROM text_units t1
			JOIN text_units t2
			  ON t1.std_book = t2.std_book
			 AND t1.std_chapter = t2.std_chapter
			 AND t1.std_verse = t2.std_verse
			WHERE t1.corpus_id = ?
			  AND t1.std_book = ?
			  AND t1.native_chapter = ?
			  AND t1.native_verse = ?
			  AND t2.corpus_id = ?
			LIMIT 1;
		`, [fromCorpus, code, chapter, verse, toCorpus]);

		if (joinRows.length > 0) {
			return {
				book: joinRows[0].native_book || book,
				chapter: joinRows[0].native_chapter,
				verse: joinRows[0].native_verse
			};
		}

		// Fallback: direct standard coordinate lookup
		const rows = await query<{ native_book: string; native_chapter: number; native_verse: number }>(
			`SELECT native_book, native_chapter, native_verse
			FROM text_units
			WHERE std_book = ? AND std_chapter = ? AND std_verse = ? AND corpus_id = ?
			LIMIT 1;
		`, [code, chapter, verse, toCorpus]);

		if (rows.length > 0) {
			return {
				book: rows[0].native_book || book,
				chapter: rows[0].native_chapter,
				verse: rows[0].native_verse
			};
		}
	} catch (err) {
		console.warn('[translateReference] DB query error:', (err as any)?.message || err);
	}

	return null;
}

/**
 * Load aligned parallel chapter verses for specified versions directly from text_units.
 * Coordinates are pre-aligned across traditions using universal standard hub coordinates.
 */
export async function getChapterVerses(
	bookIdentifier: string,
	chapter: number,
	versions: string[],
	includeWords: boolean = true,
	primaryVersion?: string,
	verseFilter?: number[]
): Promise<VerseResult[]> {
	const clean = (bookIdentifier || '').trim().toLowerCase().replace(/[\s\-_]+/g, '');
	let targetBook = resolveBookCode(bookIdentifier, primaryVersion);
	let targetChapter = chapter;

	// Cross-tradition 2 Esdras routing:
	// Chapters 1-10 -> EZR (Ezra 1-10)
	// Chapters 11-23 -> NEH (Nehemiah 1-13)
	if (clean === '2esdr' || clean === '2esdras') {
		if (chapter <= 10) {
			targetBook = 'EZR';
			targetChapter = chapter;
		} else {
			targetBook = 'NEH';
			targetChapter = chapter - 10;
		}
	}

	if (!targetBook) {
		console.warn(`[DB] Book not found for identifier: ${bookIdentifier} (version: ${primaryVersion})`);
		return [];
	}

	// Map UI versions to database corpus IDs
	const corpusIds = versions.map((v) => VERSION_MAP[v] || v.toLowerCase());
	const placeholders = corpusIds.map(() => '?').join(',');

	try {
		let bookWhereClause = 'std_book = ?';
		const queryParams: any[] = [targetBook, targetChapter, ...corpusIds];

		// For dual-recension books (e.g. Old Greek SUG/DAG/BLG vs. standard/Theodotion SUS/DAN/BEL),
		// align single-recension corpora alongside Swete LXX Old Greek.
		const fallbackBook = RECENSION_PAIRS[targetBook];
		if (fallbackBook) {
			bookWhereClause = `(std_book = ? OR (std_book = ? AND corpus_id != 'swete_lxx'))`;
			queryParams.splice(1, 0, fallbackBook);
		}

		const uniqueVerses = verseFilter && verseFilter.length > 0
			? Array.from(new Set(verseFilter.filter((v) => Number.isInteger(v) && v > 0)))
			: [];
		const verseClause = uniqueVerses.length > 0
			? ` AND std_verse IN (${uniqueVerses.map(() => '?').join(',')})`
			: '';
		if (uniqueVerses.length > 0) {
			queryParams.push(...uniqueVerses);
		}

		const sql = `
			SELECT 
				id AS work_unit_id,
				corpus_id,
				std_book,
				std_chapter,
				std_verse,
				std_subverse,
				native_book,
				native_chapter,
				native_verse,
				native_citation AS verse_label,
				text_content AS body,
				tokens_json
			FROM text_units
			WHERE ${bookWhereClause} AND std_chapter = ? AND corpus_id IN (${placeholders})${verseClause}
			ORDER BY std_verse, std_subverse, id
		`;

		const rows = await query<any>(sql, queryParams);

		if (rows && rows.length > 0) {
			const results: VerseResult[] = [];

			for (const row of rows) {
				const versionAcronym = SLUG_TO_VERSION[row.corpus_id] || row.corpus_id;
				const subv = row.std_subverse ? String(row.std_subverse) : '';
				const hierarchy = `${row.std_chapter},${row.std_verse}${subv}`;
				const baseLabel = `${row.std_book} ${row.std_chapter}:${row.std_verse}${subv}`;

				let words: WordRow[] | undefined = undefined;
				if (includeWords && row.tokens_json) {
					try {
						const tokens = typeof row.tokens_json === 'string' ? JSON.parse(row.tokens_json) : row.tokens_json;
						if (Array.isArray(tokens)) {
							words = tokens.map((t: any, idx: number) => unpackToken(t, row.work_unit_id, row.corpus_id, idx));
						}
					} catch (err) {
						console.warn('[dbClient] Failed to parse tokens_json for unit', row.work_unit_id, err);
					}
				}

				const nativeLabel = `${row.native_chapter}:${row.native_verse}${row.native_subverse ? String(row.native_subverse) : ''}`;
				const rawRef = row.verse_label && !/^\d+:/.test(row.verse_label.trim())
					? row.verse_label
					: (row.native_book ? `${row.native_book} ${row.verse_label || nativeLabel}` : (row.verse_label || nativeLabel));

				results.push({
					base_cref_id: row.work_unit_id,
					ord: (row.std_chapter * 1000) + row.std_verse,
					hierarchy,
					base_label: baseLabel,
					version: versionAcronym,
					work_unit_id: row.work_unit_id,
					verse_label: nativeLabel,
					native_citation: formatDisplayReference(rawRef, versionAcronym),
					body: row.body,
					words
				});
			}

			return results;
		}
	} catch (e) {
		console.warn('[dbClient] Failed to query text_units:', e);
	}

	return [];
}

export interface NativeCoordRow {
	std_book: string;
	std_chapter: number;
	std_verse: number;
	std_subverse: string | null;
	native_chapter: number;
	native_verse: number;
	native_subverse: string | null;
}

const nativeCoordsCache = new Map<string, NativeCoordRow[]>();

/**
 * Resolves a version's native (book, chapter) to its aligned standard hub coordinates (std_book, std_chapter, std_verse).
 * Queries by canonical std_book first (covering idx_text_units_std_coords), with a DB-derived native_book fallback.
 */
export async function getNativeChapterCoords(
	bookIdentifier: string,
	nativeChapter: number,
	version: string
): Promise<NativeCoordRow[]> {
	const corpusId = VERSION_MAP[version] || version.toLowerCase();
	const stdBook = resolveBookCode(bookIdentifier, version);
	const nativeBook = getBookForVersion(bookIdentifier, version) || stdBook;
	const canonicalTitle = normalizeBookName(bookIdentifier)?.title;
	if (!corpusId || (!nativeBook && !stdBook)) return [];

	const cacheKey = `${corpusId}:${stdBook || nativeBook}:${nativeChapter}`;
	const cached = nativeCoordsCache.get(cacheKey);
	if (cached) return cached;

	try {
		if (stdBook) {
			const rows = await query<NativeCoordRow>(
				`SELECT std_book, std_chapter, std_verse, std_subverse, native_chapter, native_verse, native_subverse
				FROM text_units
				WHERE corpus_id = ? AND std_book = ? AND native_chapter = ?
				ORDER BY native_verse, native_subverse, id`,
				[corpusId, stdBook, nativeChapter]
			);
			if (rows && rows.length > 0) {
				nativeCoordsCache.set(cacheKey, rows);
				return rows;
			}
		}

		const dbNativeList = (stdBook && DB_NATIVE_BOOKS[corpusId]?.[stdBook]) || [];
		const nativeBookCandidates = Array.from(
			new Set([...dbNativeList, nativeBook, stdBook, canonicalTitle].filter((b): b is string => Boolean(b)))
		);
		if (nativeBookCandidates.length > 0) {
			const bookPlaceholders = nativeBookCandidates.map(() => '?').join(',');
			const rows = await query<NativeCoordRow>(
				`SELECT std_book, std_chapter, std_verse, std_subverse, native_chapter, native_verse, native_subverse
				FROM text_units
				WHERE corpus_id = ? AND native_book IN (${bookPlaceholders}) AND native_chapter = ?
				ORDER BY native_verse, native_subverse, id`,
				[corpusId, ...nativeBookCandidates, nativeChapter]
			);
			if (rows && rows.length > 0) {
				nativeCoordsCache.set(cacheKey, rows);
				return rows;
			}
		}
	} catch (e) {
		console.warn(`[dbClient] Failed to resolve native coords for ${version} ${bookIdentifier} ${nativeChapter}:`, e);
	}

	return [];
}

/**
 * Fetch word tokens for given work unit IDs.
 * Queries tokens_json from text_units directly.
 */
export async function getWordsForWorkUnits(workUnitIds: number[]): Promise<WordRow[]> {
	if (!workUnitIds || workUnitIds.length === 0) return [];

	const uniqueIds = Array.from(new Set(workUnitIds)).sort((a, b) => a - b);
	if (uniqueIds.length === 0) return [];
	const placeholders = uniqueIds.map(() => '?').join(',');

	try {
		const rows = await query<{ id: number; corpus_id: string; tokens_json: string }>(`
			SELECT id, corpus_id, tokens_json
			FROM text_units
			WHERE id IN (${placeholders})
			ORDER BY id
		`, uniqueIds);

		const allWords: WordRow[] = [];
		for (const row of rows) {
			if (!row.tokens_json) continue;
			try {
				const tokens = typeof row.tokens_json === 'string' ? JSON.parse(row.tokens_json) : row.tokens_json;
				if (Array.isArray(tokens)) {
					tokens.forEach((t: any, idx: number) => {
						allWords.push(unpackToken(t, row.id, row.corpus_id, idx));
					});
				}
			} catch (e) {}
		}
		if (allWords.length > 0) return allWords;
	} catch (e) {
		// Fallback to legacy words table
	}

	const fallbackSql = `
		SELECT id, work_id, work_unit_id, position, surface, normalized, strongs_number, morph_code
		FROM words
		WHERE work_unit_id IN (${placeholders})
		ORDER BY work_unit_id, position
	`;
	return query<WordRow>(fallbackSql, uniqueIds);
}

/**
 * Lookup lexeme entry by lemma, plain form, or strongs.
 * Queries unabridged lexicon_entries table directly.
 */
/**
 * Resolve dictionary ('bdb' | 'lsj'), language, and normalized Strong's code
 * from a corpus identifier and optional Strong's number.
 * Explicit 'H'/'G' prefixes on Strong's numbers take precedence to prevent cross-language lookups.
 */
function resolveStrongsContext(
	corpus: string,
	strongs?: string | number
): { isHebrew: boolean; dict: 'bdb' | 'lsj'; lang: 'hebrew' | 'greek'; sCode: string } {
	const corpusMeta = corpus ? resolveCorpus(corpus) : null;
	const cLower = (corpus || '').trim().toLowerCase();
	const corpusIsHebrew =
		corpusMeta?.language === 'hbo' ||
		corpusMeta?.primaryDictionary === 'bdb' ||
		cLower === 'bhs' ||
		cLower === 'wlc' ||
		cLower === 'wlc-morphhb' ||
		cLower === 'wlc_morphhb' ||
		cLower === 'wlc-oshb' ||
		cLower === 'oshb' ||
		cLower === 'hebrew';

	const sClean = strongs !== undefined && strongs !== null ? String(strongs).trim().toUpperCase() : '';
	let isHebrew = corpusIsHebrew;
	if (sClean.startsWith('H')) isHebrew = true;
	else if (sClean.startsWith('G')) isHebrew = false;

	const dict: 'bdb' | 'lsj' = isHebrew ? 'bdb' : 'lsj';
	const lang: 'hebrew' | 'greek' = isHebrew ? 'hebrew' : 'greek';
	let sCode = '';
	if (sClean) {
		const numPart = sClean.replace(/^[HG]+/, '');
		sCode = numPart ? `${isHebrew ? 'H' : 'G'}${numPart}` : sClean;
	}
	return { isHebrew, dict, lang, sCode };
}

export async function getLemma(
	corpus: string,
	identifier: string | number,
	strongs?: string
): Promise<LexemeRow | null> {
	if (!identifier && !strongs) return null;
	const { isHebrew, dict, lang, sCode } = resolveStrongsContext(corpus, strongs);

	try {
		if (sCode) {

			const row = await queryOne<{
				id: number;
				lexeme_id?: number | null;
				dictionary: string;
				strongs_id: string;
				lemma: string;
				gloss: string;
				consonant_key: string;
			}>(`
				SELECT id, lexeme_id, dictionary, strongs_id, lemma, gloss, consonant_key
				FROM lexicon_entries
				WHERE dictionary = ? AND strongs_id = ?
				LIMIT 1
			`, [dict, sCode]);

			if (row) {
				const masterId = row.lexeme_id || row.id;
				return {
					id: masterId,
					lexeme_id: masterId,
					corpus: dict,
					lex_id: masterId,
					lemma: row.lemma,
					gloss: row.gloss,
					pos: null,
					strongs: row.strongs_id,
					beta: '',
					plain: row.consonant_key || '',
					total: 0
				};
			}
		}

		const str = String(identifier).trim();
		if (str) {
			const cleanKey = isHebrew ? removeHebrewDiacritics(str) : normalizeGreek(str).replace(/σ$/, 'ς');
			if (cleanKey) {
				const row = await queryOne<{
					id: number;
					lexeme_id?: number | null;
					dictionary: string;
					strongs_id: string;
					lemma: string;
					gloss: string;
					consonant_key: string;
				}>(`
					SELECT id, lexeme_id, dictionary, strongs_id, lemma, gloss, consonant_key
					FROM lexicon_entries
					WHERE dictionary = ? AND consonant_key = ?
					LIMIT 1
				`, [dict, cleanKey]);

				if (row) {
					const masterId = row.lexeme_id || row.id;
					return {
						id: masterId,
						lexeme_id: masterId,
						corpus: dict,
						lex_id: masterId,
						lemma: row.lemma,
						gloss: row.gloss,
						pos: null,
						strongs: row.strongs_id,
						beta: '',
						plain: row.consonant_key || '',
						total: 0
					};
				}
			}
		}
	} catch (e) {
		// Fallback to master lexemes table
	}

	// Master lexemes query fallback
	try {
		if (strongs) {
			const sCode = String(strongs).trim();
			const sWithPrefix = isHebrew
				? (sCode.toUpperCase().startsWith('H') ? sCode.toUpperCase() : `H${sCode}`)
				: (sCode.toUpperCase().startsWith('G') ? sCode.toUpperCase() : `G${sCode}`);
			const sNumOnly = sCode.replace(/^[HG]/i, '');
			const sStandard = `${sWithPrefix[0]}${parseInt(sNumOnly, 10)}`;

			const rows = await query<any>(`
				SELECT id, language, lemma, lemma_clean, strongs_id, pos, gloss
				FROM lexemes
				WHERE language = ? AND (strongs_id = ? OR strongs_id = ? OR strongs_id = ?)
				LIMIT 1
			`, [lang, sWithPrefix, sNumOnly, sStandard]);
			if (rows.length > 0) {
				const r = rows[0];
				return {
					id: r.id,
					lexeme_id: r.id,
					corpus: dict,
					lex_id: r.id,
					lemma: r.lemma,
					gloss: r.gloss,
					pos: r.pos,
					strongs: r.strongs_id || sWithPrefix,
					beta: '',
					plain: r.lemma_clean || '',
					total: 0
				};
			}
		}

		const rows = await query<any>(`
			SELECT id, language, lemma, lemma_clean, strongs_id, pos, gloss
			FROM lexemes
			WHERE language = ? AND (lemma = ? OR lemma_clean = ?)
			LIMIT 1
		`, [lang, String(identifier), String(identifier)]);
		if (rows.length > 0) {
			const r = rows[0];
			return {
				id: r.id,
				lexeme_id: r.id,
				corpus: dict,
				lex_id: r.id,
				lemma: r.lemma,
				gloss: r.gloss,
				pos: r.pos,
				strongs: r.strongs_id || '',
				beta: '',
				plain: r.lemma_clean || '',
				total: 0
			};
		}
	} catch (e) {
		// Ignore
	}

	return null;
}

/**
 * Lookup master lexeme entry by integer id.
 */
export async function getLexemeById(id: number): Promise<LexemeRow | null> {
	try {
		const row = await queryOne<{
			id: number;
			language: string;
			lemma: string;
			lemma_clean: string;
			strongs_id: string;
			pos: string;
			gloss: string;
		}>(`
			SELECT id, language, lemma, lemma_clean, strongs_id, pos, gloss
			FROM lexemes
			WHERE id = ?
			LIMIT 1
		`, [id]);
		if (row) {
			return {
				id: row.id,
				lexeme_id: row.id,
				corpus: row.language,
				lex_id: row.id,
				lemma: row.lemma,
				gloss: row.gloss || '',
				pos: row.pos || null,
				strongs: row.strongs_id || '',
				beta: '',
				plain: row.lemma_clean || '',
				total: 0
			};
		}
	} catch (e) {
		// Ignore
	}
	return null;
}

const SYRIAC_PUNCT_DIACRITICS = /[\u0730-\u074F\u0300-\u036F\.\,\;\:\?\!\(\)\[\]]/g;

export function cleanSyriac(s: string): string {
	if (!s) return '';
	return s.replace(SYRIAC_PUNCT_DIACRITICS, '').trim();
}

/**
 * Retrieve total occurrence count of a lemma directly from lemma_stats.total_count.
 */
export async function getLemmaTotalCount(
	corpusOrWork: string | number,
	lemma: string,
	strongs?: string
): Promise<number> {
	if (!corpusOrWork) return 0;
	const corpusId = resolveCorpusId(corpusOrWork);

	try {
		// 1. Check pre-computed lemma_stats by strongs first
		if (strongs && strongs.trim()) {
			const sNorm = strongs.trim().toUpperCase();
			const sCode = sNorm.startsWith('H') || sNorm.startsWith('G')
				? sNorm
				: ((corpusId === 'wlc' || corpusId === 'wlc-morphhb') ? `H${sNorm}` : `G${sNorm}`);
			const distinctKeys = sCode === sNorm ? [sCode] : [sCode, sNorm];
			const keyClause = distinctKeys.length === 1 ? 'lemma_key = ?' : '(lemma_key = ? OR lemma_key = ?)';

			const statRow = await queryOne<{ total_count: number }>(`
				SELECT total_count
				FROM lemma_stats
				WHERE corpus_id = ? AND ${keyClause}
				LIMIT 1
			`, [corpusId, ...distinctKeys]);

			if (statRow && typeof statRow.total_count === 'number') {
				return statRow.total_count;
			}
		}

		// 2. Check pre-computed lemma_stats by indexed lemma_key
		if (lemma && lemma.trim()) {
			const lTrim = lemma.trim();
			const targetKey = corpusId === 'peshitta' ? cleanSyriac(lTrim) : lTrim;
			const lNFC = targetKey.normalize('NFC');
			const distinctKeys = targetKey === lNFC ? [targetKey] : [targetKey, lNFC];
			const keyClause = distinctKeys.length === 1 ? 'lemma_key = ?' : '(lemma_key = ? OR lemma_key = ?)';

			const statRow = await queryOne<{ total_count: number }>(`
				SELECT total_count
				FROM lemma_stats
				WHERE corpus_id = ? AND ${keyClause}
				LIMIT 1
			`, [corpusId, ...distinctKeys]);

			if (statRow && typeof statRow.total_count === 'number') {
				return statRow.total_count;
			}
		}

		// 3. Fallback: count from indexed concordance_refs using fast SQL count
		if (lemma || strongs) {
			const keys: string[] = [];
			if (strongs && strongs.trim()) {
				const sNorm = strongs.trim().toUpperCase();
				const sCode = sNorm.startsWith('H') || sNorm.startsWith('G')
					? sNorm
					: ((corpusId === 'wlc' || corpusId === 'wlc-morphhb') ? `H${sNorm}` : `G${sNorm}`);
				keys.push(sCode);
				if (sNorm !== sCode) keys.push(sNorm);
			}
			if (lemma && lemma.trim()) {
				const lTrim = lemma.trim();
				const targetKey = corpusId === 'peshitta' ? cleanSyriac(lTrim) : lTrim;
				const lNFC = targetKey.normalize('NFC');
				keys.push(targetKey);
				if (lNFC !== targetKey) keys.push(lNFC);
			}
			const uniqueKeys = Array.from(new Set(keys));
			if (uniqueKeys.length > 0) {
				const placeholders = uniqueKeys.map(() => '?').join(',');
				const countRow = await queryOne<{ cnt: number }>(`
					SELECT count(*) as cnt
					FROM concordance_refs
					WHERE corpus_id = ? AND lemma_key IN (${placeholders})
				`, [corpusId, ...uniqueKeys]);
				if (countRow && typeof countRow.cnt === 'number') {
					return countRow.cnt;
				}
			}
		}
	} catch (e) {
		// In non-browser / mock environment, gracefully return 0
	}

	return 0;
}

/**
 * Retrieve frequency distribution of a lemma grouped by canonical biblical book.
 */
export async function getWordFrequencyByBook(
	corpusOrWork: string | number,
	lemma: string,
	strongs?: string
): Promise<BookFrequency[]> {
	if (!corpusOrWork) return [];
	const corpusId = resolveCorpusId(corpusOrWork);

	const formatItems = (raw: any): BookFrequency[] => {
		if (!Array.isArray(raw)) return [];
		const ver = SLUG_TO_VERSION[corpusId] || corpusId;
		return raw.map((item: any) => {
			let bCode = '';
			let count = 0;
			let bookWords = 0;
			if (Array.isArray(item)) {
				bCode = item[0] || '';
				count = item[1] || 0;
			} else {
				bCode = item.sbl_abbreviation || item.title || '';
				count = item.count || 0;
				bookWords = item.book_words || 0;
			}
			const canon = normalizeBookName(bCode);
			const abbrev = formatBookAbbreviation(getBookForVersion(bCode, ver));
			const words = bookWords || getStaticBookWordStats(corpusId, canon?.code || bCode)?.words || 0;
			return {
				title: canon?.title || bCode,
				sbl_abbreviation: abbrev || formatBookAbbreviation(bCode),
				count,
				book_words: words
			};
		});
	};

	// 1. Check pre-computed lemma_stats by strongs first
	if (strongs && strongs.trim()) {
		const sNorm = strongs.trim().toUpperCase();
		const sCode = sNorm.startsWith('H') || sNorm.startsWith('G')
			? sNorm
			: ((corpusId === 'wlc' || corpusId === 'wlc-morphhb') ? `H${sNorm}` : `G${sNorm}`);
		const distinctKeys = sCode === sNorm ? [sCode] : [sCode, sNorm];
		const keyClause = distinctKeys.length === 1 ? 'lemma_key = ?' : '(lemma_key = ? OR lemma_key = ?)';

		const statRow = await queryOne<{ book_counts_json: string; total_count: number }>(`
			SELECT book_counts_json, total_count
			FROM lemma_stats
			WHERE corpus_id = ? AND ${keyClause}
			LIMIT 1
		`, [corpusId, ...distinctKeys]);

		if (statRow?.book_counts_json) {
			try {
				return formatItems(JSON.parse(statRow.book_counts_json));
			} catch {}
		}
	}

	// 2. Check pre-computed lemma_stats by indexed lemma_key
	if (lemma && lemma.trim()) {
		const lTrim = lemma.trim();
		const targetKey = corpusId === 'peshitta' ? cleanSyriac(lTrim) : lTrim;
		const lNFC = targetKey.normalize('NFC');
		const distinctKeys = targetKey === lNFC ? [targetKey] : [targetKey, lNFC];
		const keyClause = distinctKeys.length === 1 ? 'lemma_key = ?' : '(lemma_key = ? OR lemma_key = ?)';

		const statRow = await queryOne<{ book_counts_json: string; total_count: number }>(`
			SELECT book_counts_json, total_count
			FROM lemma_stats
			WHERE corpus_id = ? AND ${keyClause}
			LIMIT 1
		`, [corpusId, ...distinctKeys]);

		if (statRow?.book_counts_json) {
			try {
				return formatItems(JSON.parse(statRow.book_counts_json));
			} catch {}
		}
	}

	// 3. Fallback: aggregate from indexed concordance_refs using fast SQL GROUP BY
	if (lemma || strongs) {
		try {
			const keys: string[] = [];
			if (strongs && strongs.trim()) {
				const sNorm = strongs.trim().toUpperCase();
				const sCode = sNorm.startsWith('H') || sNorm.startsWith('G')
					? sNorm
					: ((corpusId === 'wlc' || corpusId === 'wlc-morphhb') ? `H${sNorm}` : `G${sNorm}`);
				keys.push(sCode);
				if (sNorm !== sCode) keys.push(sNorm);
			}
			if (lemma && lemma.trim()) {
				const lTrim = lemma.trim();
				const targetKey = corpusId === 'peshitta' ? cleanSyriac(lTrim) : lTrim;
				const lNFC = targetKey.normalize('NFC');
				keys.push(targetKey);
				if (lNFC !== targetKey) keys.push(lNFC);
			}
			const uniqueKeys = Array.from(new Set(keys));
			if (uniqueKeys.length > 0) {
				const placeholders = uniqueKeys.map(() => '?').join(',');
				const rows = await query<{ book: string; cnt: number }>(`
					SELECT substr(ref_label, 1, instr(ref_label, ' ') - 1) as book, count(*) as cnt
					FROM concordance_refs
					WHERE corpus_id = ? AND lemma_key IN (${placeholders})
					GROUP BY book
					ORDER BY cnt DESC
				`, [corpusId, ...uniqueKeys]);
				if (rows && rows.length > 0) {
					const items = rows
						.filter((r) => r.book)
						.map((r) => ({
							title: r.book,
							sbl_abbreviation: r.book,
							count: r.cnt
						}));
					return formatItems(items);
				}
			}
		} catch (e) {
			console.warn('[dbClient] Fallback concordance aggregation error:', e);
		}
	}

	return [];
}

/**
 * Retrieve total words in a corpus.
 */
export async function getCorpusTotalWords(corpusId: string | number): Promise<number> {
	if (!corpusId) return 0;
	const cid = resolveCorpusId(corpusId);
	try {
		const row = await queryOne<{ total: number }>(`
			SELECT SUM(total_words) as total
			FROM corpus_book_stats
			WHERE corpus_id = ?
		`, [cid]);
		if (row && row.total > 0) return row.total;
	} catch (e) {}

	return getStaticCorpusTotalWords(cid);
}

/**
 * Retrieve total words for a specific book in a corpus.
 */
export async function getCorpusBookWords(corpusId: string | number, bookIdentifier: string): Promise<number> {
	if (!corpusId || !bookIdentifier) return 0;
	const cid = resolveCorpusId(corpusId);
	const code = resolveBookCode(bookIdentifier);
	if (!code) return 0;

	try {
		const row = await queryOne<{ total_words: number }>(`
			SELECT total_words
			FROM corpus_book_stats
			WHERE corpus_id = ? AND book_code = ?
			LIMIT 1
		`, [cid, code.toUpperCase()]);
		if (row && row.total_words > 0) return row.total_words;
	} catch (e) {}

	const stat = getStaticBookWordStats(cid, code);
	return stat ? stat.words : 0;
}

/**
 * Retrieve sample concordance occurrences containing a specific lemma or Strong's ID.
 */
export async function getConcordance(
	corpusOrWork: string | number,
	lemma: string,
	limit: number = 0,
	strongs?: string
): Promise<ConcordanceOccurrence[]> {
	if (!corpusOrWork) return [];
	const corpusId = resolveCorpusId(corpusOrWork);
	const ver = SLUG_TO_VERSION[corpusId] || corpusId;

	const hasLimit = typeof limit === 'number' && limit > 0;
	const limitSql = hasLimit ? `LIMIT ?` : '';
	const limitParams = hasLimit ? [limit] : [];

	// 1. Try pre-indexed concordance_refs by strongs
	if (strongs && strongs.trim()) {
		const sNorm = strongs.trim().toUpperCase();
		const sCode = sNorm.startsWith('H') || sNorm.startsWith('G')
			? sNorm
			: ((corpusId === 'wlc' || corpusId === 'wlc-morphhb') ? `H${sNorm}` : `G${sNorm}`);
		const distinctKeys = sCode === sNorm ? [sCode] : [sCode, sNorm];
		const keyClause = distinctKeys.length === 1 ? 'lemma_key = ?' : '(lemma_key = ? OR lemma_key = ?)';

		const rows = await query<ConcordanceOccurrence>(`
			SELECT ref_label, ref_label AS display_label, work_unit_id
			FROM concordance_refs
			WHERE corpus_id = ? AND ${keyClause}
			ORDER BY work_unit_id
			${limitSql}
		`, [corpusId, ...distinctKeys, ...limitParams]);

		if (rows.length > 0) {
			return rows.map((r) => ({
				...r,
				display_label: formatDisplayReference(r.ref_label, ver)
			}));
		}
	}

	// 2. Try pre-indexed concordance_refs by indexed lemma_key
	if (lemma && lemma.trim()) {
		const lTrim = lemma.trim();
		const targetKey = corpusId === 'peshitta' ? cleanSyriac(lTrim) : lTrim;
		const lNFC = targetKey.normalize('NFC');
		const distinctKeys = targetKey === lNFC ? [targetKey] : [targetKey, lNFC];
		const keyClause = distinctKeys.length === 1 ? 'lemma_key = ?' : '(lemma_key = ? OR lemma_key = ?)';

		const rows = await query<ConcordanceOccurrence>(`
			SELECT ref_label, ref_label AS display_label, work_unit_id
			FROM concordance_refs
			WHERE corpus_id = ? AND ${keyClause}
			ORDER BY work_unit_id
			${limitSql}
		`, [corpusId, ...distinctKeys, ...limitParams]);

		if (rows.length > 0) {
			return rows.map((r) => ({
				...r,
				display_label: formatDisplayReference(r.ref_label, ver)
			}));
		}
	}

	return [];
}

export interface AttestedFormsResult {
	forms: AttestedForm[];
	workUnitForms: Map<number, string[]>;
}

/**
 * Asynchronously fetch all attested surface forms and grammatical analyses for a lemma or Strong's ID.
 */
export async function fetchAttestedForms(
	corpusOrWork: string | number,
	lemma: string,
	strongs?: string,
	lang: string = 'greek'
): Promise<AttestedFormsResult> {
	const emptyResult: AttestedFormsResult = { forms: [], workUnitForms: new Map() };
	if (!corpusOrWork && !lemma && !strongs) return emptyResult;
	const corpusId = corpusOrWork ? resolveCorpusId(corpusOrWork, lang === 'hebrew' ? 'wlc' : 'ognt') : (lang === 'hebrew' ? 'wlc' : 'ognt');

	const distinctKeys: string[] = [];
	let sCode = '';
	let sNorm = '';
	if (strongs && strongs.trim()) {
		sNorm = strongs.trim().toUpperCase();
		sCode = sNorm.startsWith('H') || sNorm.startsWith('G')
			? sNorm
			: ((corpusId === 'wlc' || corpusId === 'wlc-morphhb') ? `H${sNorm}` : `G${sNorm}`);
		distinctKeys.push(sCode);
		if (sNorm !== sCode) distinctKeys.push(sNorm);
	}

	let lTrim = '';
	if (lemma && lemma.trim()) {
		lTrim = lemma.trim();
		const targetKey = corpusId === 'peshitta' ? cleanSyriac(lTrim) : lTrim;
		distinctKeys.push(targetKey);
		const lNFC = targetKey.normalize('NFC');
		if (lNFC !== targetKey) distinctKeys.push(lNFC);
		if (lang === 'hebrew' || corpusId === 'wlc' || corpusId === 'wlc-morphhb') {
			const unpointed = targetKey.replace(/[\u0591-\u05C7]/g, '');
			if (unpointed && unpointed !== targetKey) distinctKeys.push(unpointed);
		}
	}

	const uniqueKeys = Array.from(new Set(distinctKeys));
	if (uniqueKeys.length === 0) return emptyResult;

	const placeholders = uniqueKeys.map(() => '?').join(',');
	const orderClause = sCode ? 'CASE WHEN lemma_key = ? THEN 0 ELSE 1 END, ' : '';
	const orderParams = sCode ? [sCode] : [];

	try {
		const row = await queryOne<{ forms_json: string }>(`
			SELECT forms_json
			FROM lemma_forms
			WHERE corpus_id = ? AND lemma_key IN (${placeholders})
			ORDER BY ${orderClause}total_occurrences DESC
			LIMIT 1
		`, [corpusId, ...uniqueKeys, ...orderParams]);

		if (!row || !row.forms_json) {
			return emptyResult;
		}

		const parsed = typeof row.forms_json === 'string' ? JSON.parse(row.forms_json) : row.forms_json;
		const rawForms: AttestedForm[] = parsed.forms || [];
		const formsMap = new Map<string, AttestedForm>();

		for (const rf of rawForms) {
			const cleanForm = stripPunctuation(rf.form);
			if (!cleanForm) continue;
			const existing = formsMap.get(cleanForm);
			if (!existing) {
				formsMap.set(cleanForm, {
					...rf,
					form: cleanForm,
					canonicalForm: cleanForm,
					rawForms: rf.rawForms ? Array.from(new Set(rf.rawForms.map(stripPunctuation).filter(Boolean))) : [cleanForm]
				});
			} else {
				existing.count += rf.count;
				if (rf.rawForms && existing.rawForms) {
					for (const raw of rf.rawForms) {
						const cRaw = stripPunctuation(raw);
						if (cRaw && !existing.rawForms.includes(cRaw)) existing.rawForms.push(cRaw);
					}
				}
				if (rf.analyses && existing.analyses) {
					const seen = new Set(existing.analyses.map((a: any) => a.rawCode || a.summary || JSON.stringify(a)));
					for (const an of rf.analyses) {
						const k = (an as any).rawCode || (an as any).summary || JSON.stringify(an);
						if (!seen.has(k)) {
							seen.add(k);
							existing.analyses.push(an);
						}
					}
				}
				const existingWids = (existing as any).work_unit_ids;
				const rfWids = (rf as any).work_unit_ids;
				if (Array.isArray(existingWids) && Array.isArray(rfWids)) {
					for (const id of rfWids) {
						if (!existingWids.includes(id)) existingWids.push(id);
					}
				}
			}
		}

		const forms: AttestedForm[] = Array.from(formsMap.values()).sort(
			(a, b) => b.count - a.count || a.form.localeCompare(b.form, 'el')
		);
		const workUnitForms = new Map<number, string[]>();

		// 1. If legacy workUnitForms is present, load it
		if (parsed.workUnitForms) {
			for (const [k, v] of Object.entries(parsed.workUnitForms)) {
				workUnitForms.set(Number(k), v as string[]);
			}
		}

		// 2. Reconstruct workUnitForms dynamically from form.work_unit_ids
		for (const f of forms) {
			const formName = f.form.toLowerCase();
			const wids = (f as any).work_unit_ids;
			if (Array.isArray(wids)) {
				for (const id of wids) {
					let list = workUnitForms.get(id);
					if (!list) {
						list = [];
						workUnitForms.set(id, list);
					}
					if (!list.includes(formName)) {
						list.push(formName);
					}
				}
			}
		}

		return { forms, workUnitForms };
	} catch (err) {
		console.warn('[fetchAttestedForms] DB query error:', (err as any)?.message || err);
		return emptyResult;
	}
}

/**
 * Fetch the verse body text for a single work unit ID on demand.
 */
export async function getVerseText(workUnitId: number): Promise<string | null> {
	if (!workUnitId) return null;
	try {
		const row = await queryOne<{ text_content: string }>(
			'SELECT text_content FROM text_units WHERE id = ? LIMIT 1',
			[workUnitId]
		);
		if (row) return row.text_content;
	} catch (e) {}

	const row = await queryOne<{ body: string }>(
		'SELECT body FROM work_units WHERE id = ? LIMIT 1',
		[workUnitId]
	);
	return row ? row.body : null;
}

export interface BatchVerseItem {
	text: string;
	matchedWords: string[];
}

export interface VerseSearchTarget {
	lemma?: string;
	strongs?: string;
	lookupKey?: string;
	lang?: string;
	clickedWord?: string;
}

/**
 * Extracts exact surface words from tokens_json matching a given lexeme/Strongs search target.
 */
export function extractMatchedWordsFromTokens(
	tokensJson: string | null | undefined,
	target?: VerseSearchTarget
): string[] {
	if (!tokensJson || !target) return [];
	let tokens: any[];
	try {
		tokens = JSON.parse(tokensJson);
	} catch {
		return [];
	}
	if (!Array.isArray(tokens)) return [];

	const rawLemma = (target.lemma || '').trim();
	const rawLookup = (target.lookupKey || '').trim();
	const rawClicked = (target.clickedWord || '').trim();

	// Clean candidate search strings: remove lexicographical annotations like ", ὁ", "[H...]", numbers, etc.
	const cleanSearchLemma = rawLemma.replace(/[,;·].*$/g, '').replace(/\[.*\]/g, '').replace(/\s+\d+$/g, '').trim();
	const cleanSearchLookup = rawLookup.replace(/[,;·].*$/g, '').replace(/\[.*\]/g, '').replace(/\s+\d+$/g, '').trim();
	const cleanClicked = rawClicked.replace(/[.,;:·’—\s׃־׀]/g, '').trim();

	const targetStrongs = target.strongs ? normalizeStrongsId(target.strongs) : '';
	const normStrongsNum = targetStrongs ? targetStrongs.replace(/^[HG]/i, '') : '';
	const greekNormLemma = stripGreekAccents(cleanSearchLemma);
	const greekNormLookup = stripGreekAccents(cleanSearchLookup);
	const hebrewPlainLemma = toPlainHebrew(cleanSearchLemma);
	const hebrewPlainLookup = toPlainHebrew(cleanSearchLookup);
	const syriacCleanLemma = cleanSyriac(cleanSearchLemma);
	const syriacCleanLookup = cleanSyriac(cleanSearchLookup);

	const matched: string[] = [];

	for (const t of tokens) {
		let tokWord = '';
		let tokNorm = '';
		let tokStrongs = '';
		let tokLemma = '';

		if (Array.isArray(t)) {
			// Array format: [word, norm, strongs, morph, lemma, gloss, trailer, flags]
			tokWord = t[0] || '';
			tokNorm = t[1] || '';
			tokStrongs = t[2] || '';
			tokLemma = t[4] || '';
		} else if (t) {
			tokWord = t.word || t.surface || '';
			tokNorm = t.normalized || '';
			tokStrongs = t.strongs || '';
			tokLemma = t.lemma || '';
		}

		if (!tokWord) continue;

		let isMatch = false;

		// 1. Match by Strong's number
		if (targetStrongs && tokStrongs) {
			const tokStrongsNorm = normalizeStrongsId(String(tokStrongs));
			const tokStrongsNum = tokStrongsNorm.replace(/^[HG]/i, '');
			if (tokStrongsNorm === targetStrongs || tokStrongsNum === normStrongsNum) {
				isMatch = true;
			}
		}

		// 2. Match by Lemma / LookupKey
		if (!isMatch) {
			if (target.lang === 'greek' || (!target.lang && /[\u0370-\u03ff\u1f00-\u1fff]/.test(tokWord))) {
				const tokNormLemma = stripGreekAccents(tokLemma);
				const tokNormWord = stripGreekAccents(tokWord);
				const tokNormField = stripGreekAccents(tokNorm);
				if (
					(greekNormLemma && (tokNormLemma === greekNormLemma || tokNormWord === greekNormLemma || tokNormField === greekNormLemma)) ||
					(greekNormLookup && (tokNormLemma === greekNormLookup || tokNormWord === greekNormLookup || tokNormField === greekNormLookup))
				) {
					isMatch = true;
				}
			} else if (target.lang === 'hebrew' || (!target.lang && /[\u0590-\u05ff]/.test(tokWord))) {
				const tokPlainLemma = toPlainHebrew(tokLemma);
				const tokPlainWord = toPlainHebrew(tokWord);
				const tokPlainNorm = toPlainHebrew(tokNorm);
				if (
					(hebrewPlainLemma && (tokPlainLemma === hebrewPlainLemma || tokPlainWord === hebrewPlainLemma || tokPlainNorm === hebrewPlainLemma)) ||
					(hebrewPlainLookup && (tokPlainLemma === hebrewPlainLookup || tokPlainWord === hebrewPlainLookup || tokPlainNorm === hebrewPlainLookup))
				) {
					isMatch = true;
				}
			} else if (target.lang === 'syriac' || (!target.lang && /[\u0700-\u074f]/.test(tokWord))) {
				const tokCleanLemma = cleanSyriac(tokLemma);
				const tokCleanWord = cleanSyriac(tokWord);
				if (
					(syriacCleanLemma && (tokCleanLemma === syriacCleanLemma || tokCleanWord === syriacCleanLemma)) ||
					(syriacCleanLookup && (tokCleanLemma === syriacCleanLookup || tokCleanWord === syriacCleanLookup))
				) {
					isMatch = true;
				}
			} else {
				const cleanW = tokWord.toLowerCase();
				const cleanL = tokLemma.toLowerCase();
				if (
					cleanW === cleanSearchLemma.toLowerCase() ||
					cleanL === cleanSearchLemma.toLowerCase() ||
					cleanW === cleanSearchLookup.toLowerCase()
				) {
					isMatch = true;
				}
			}
		}

		if (isMatch) {
			const surface = tokWord.replace(/[.,;:·’—\s׃־׀]/g, '').trim();
			if (surface && !matched.includes(surface)) {
				matched.push(surface);
			}
		}
	}

	if (matched.length === 0 && cleanClicked) {
		matched.push(cleanClicked);
	}

	return matched;
}

/**
 * Fetch the verse body texts for an array of work unit IDs in a single batch query,
 * extracting matched inflected surface words for accurate KWIC and verse highlighting.
 */
export async function getBatchVerseTexts(
	workUnitIds: number[],
	target?: VerseSearchTarget
): Promise<Record<number, BatchVerseItem>> {
	if (!workUnitIds || workUnitIds.length === 0) return {};
	const uniqueIds = Array.from(new Set(workUnitIds.filter(Boolean)));
	if (uniqueIds.length === 0) return {};

	const placeholders = uniqueIds.map(() => '?').join(',');
	const result: Record<number, BatchVerseItem> = {};

	const fallbackWord = (target?.lemma || target?.lookupKey || target?.clickedWord || '').replace(/[,;·].*$/g, '').trim();

	try {
		const rows = await query<{ id: number; text_content: string; tokens_json?: string }>(
			`SELECT id, text_content, tokens_json FROM text_units WHERE id IN (${placeholders})`,
			uniqueIds
		);
		for (const r of rows) {
			if (r.id != null && r.text_content != null) {
				const matchedWords = extractMatchedWordsFromTokens(r.tokens_json, target);
				result[r.id] = {
					text: r.text_content,
					matchedWords: matchedWords.length > 0 ? matchedWords : (fallbackWord ? [fallbackWord] : [])
				};
			}
		}
	} catch (e) {
		console.error('[dbClient] Error batch fetching verse texts:', e);
	}

	const missingIds = uniqueIds.filter((id) => result[id] == null);
	if (missingIds.length > 0) {
		const missingPlaceholders = missingIds.map(() => '?').join(',');
		try {
			const rows = await query<{ id: number; body: string }>(
				`SELECT id, body FROM work_units WHERE id IN (${missingPlaceholders})`,
				missingIds
			);
			for (const r of rows) {
				if (r.id != null && r.body != null) {
					result[r.id] = {
						text: r.body,
						matchedWords: fallbackWord ? [fallbackWord] : []
					};
				}
			}
		} catch (e) {}
	}

	return result;
}

/**
 * Fetch a single verse's body text and matched words for on-demand inspection modals.
 */
export async function getVerseDetail(
	workUnitId: number,
	target?: VerseSearchTarget
): Promise<BatchVerseItem | null> {
	if (!workUnitId) return null;
	const batch = await getBatchVerseTexts([workUnitId], target);
	return batch[workUnitId] || null;
}

/**
 * Strips Hebrew niqqud and cantillation marks
 */
export function removeHebrewDiacritics(str: string): string {
	if (!str) return '';
	return str.replace(/[\u0591-\u05C7]/g, '').trim();
}

/**
 * Normalizes polytonic Greek text to plain unaccented lowercase Greek
 */
export function normalizeGreek(str: string): string {
	if (!str) return '';
	return str
		.normalize('NFD')
		.replace(/[\u0300-\u036f\u0313\u0314\u0342\u0345\u0308\u0304\u0305\u0306'⸂⸃⸆⸇⸀⸁⸄⸅⸈⸉⸊⸋\[\]⟦⟧⟨⟩\(\)†‡*0-9\s.,;·:!?\-—]+/gu, '')
		.toLowerCase()
		.replace(/ς/g, 'σ')
		.trim();
}

/**
 * Retrieve unabridged lexicon entry (BDB or LSJ).
 */
export async function getLexiconEntry(
	dictionary: 'bdb' | 'lsj',
	key: string,
	strongs?: string
): Promise<LexiconEntryRow | null> {
	if (!key && !strongs) return null;
	const dict = dictionary.toLowerCase() as 'bdb' | 'lsj';

	if (dict === 'bdb') {
		let sId = strongs?.trim() || '';
		if (!sId && key && /^H?\d+[a-z]?$/i.test(key.trim())) {
			sId = key.trim();
		}
		const trimmedKey = key?.trim() || '';
		const cleanKey = trimmedKey ? removeHebrewDiacritics(trimmedKey) : '';

		// 1. Prioritize matching BOTH strongs AND key/headword
		if (sId && (trimmedKey || cleanKey)) {
			const sCode = sId.toUpperCase().startsWith('H') ? sId.toUpperCase() : `H${sId}`;
			const exactBoth = await query<LexiconEntryRow>(
				`SELECT id, dictionary, consonant_key AS key, lemma AS headword, strongs_id AS strongs, definition
				 FROM lexicon_entries
				 WHERE dictionary = 'bdb' AND strongs_id = ? AND (lemma = ? OR consonant_key = ? OR lemma = ? OR consonant_key = ?)
				 LIMIT 1`,
				[sCode, trimmedKey, trimmedKey, cleanKey, cleanKey]
			);
			if (exactBoth.length > 0) return exactBoth[0];
		}

		// 2. Indexed consonant_key lookup (avoids unindexed lemma scan on lexicon_entries)
		if (cleanKey) {
			const keyRows = await query<LexiconEntryRow>(
				`SELECT id, dictionary, consonant_key AS key, lemma AS headword, strongs_id AS strongs, definition
				 FROM lexicon_entries
				 WHERE dictionary = 'bdb' AND consonant_key = ?
				 LIMIT 1`,
				[cleanKey]
			);
			if (keyRows.length > 0) return keyRows[0];
		}

		// 3. Fallback: Query by strongs alone (e.g. Strong's search or when no consonant match exists)
		if (sId) {
			const sCode = sId.toUpperCase().startsWith('H') ? sId.toUpperCase() : `H${sId}`;
			const rows = await query<LexiconEntryRow>(
				`SELECT id, dictionary, consonant_key AS key, lemma AS headword, strongs_id AS strongs, definition
				 FROM lexicon_entries
				 WHERE dictionary = 'bdb' AND strongs_id = ?
				 LIMIT 1`,
				[sCode]
			);
			if (rows.length > 0) return rows[0];
		}

		return null;
	}

	if (dict === 'lsj') {
		let sId = strongs?.trim() || '';
		if (!sId && key && /^G?\d+[a-z]?$/i.test(key.trim())) {
			sId = key.trim();
		}
		if (sId) {
			const sCode = sId.toUpperCase().startsWith('G') ? sId.toUpperCase() : `G${sId}`;
			const rows = await query<LexiconEntryRow>(
				`SELECT id, dictionary, consonant_key AS key, lemma AS headword, strongs_id AS strongs, definition
				 FROM lexicon_entries
				 WHERE dictionary = 'lsj' AND strongs_id = ?
				 LIMIT 1`,
				[sCode]
			);
			if (rows.length > 0) return rows[0];
		}

		if (key && key.trim()) {
			const cleanKey = normalizeGreek(key).replace(/σ$/, 'ς');
			if (cleanKey) {
				const rows = await query<LexiconEntryRow>(
					`SELECT id, dictionary, consonant_key AS key, lemma AS headword, strongs_id AS strongs, definition
					 FROM lexicon_entries
					 WHERE dictionary = 'lsj' AND consonant_key = ?
					 LIMIT 1`,
					[cleanKey]
				);
				if (rows.length > 0) return rows[0];
			}
		}
		return null;
	}

	return null;
}
