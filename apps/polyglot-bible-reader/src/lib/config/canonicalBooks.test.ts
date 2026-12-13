import { describe, it, expect } from 'vitest';
import { execSync } from 'node:child_process';
import { resolve } from 'node:path';
import { existsSync, realpathSync } from 'node:fs';
import { CANONICAL_BOOK_DEFINITIONS, normalizeBookName, resolveBookCode, getCanonicalSlug } from './canonicalBooks.generated.js';

describe('canonicalBooks Parity with SQLite Database', () => {
	const monorepoDbPath = resolve(process.cwd(), '../../packages/data-pipeline/build/polyglot-working.sqlite3');
	const rootDbPath = resolve(process.cwd(), 'packages/data-pipeline/build/polyglot-working.sqlite3');
	const dbPath = existsSync(monorepoDbPath) ? monorepoDbPath : rootDbPath;

	it('should match the exact count of canonical_books in the database (95 books)', () => {
		const raw = execSync(`sqlite3 "${dbPath}" "SELECT COUNT(*) FROM canonical_books;"`, { encoding: 'utf-8' }).trim();
		const count = parseInt(raw, 10);
		expect(CANONICAL_BOOK_DEFINITIONS.length).toBe(count);
		expect(CANONICAL_BOOK_DEFINITIONS.length).toBe(95);
	});

	it('should have 1:1 code, order, and testament parity with canonical_books', () => {
		const raw = execSync(
			`sqlite3 "${dbPath}" "SELECT code, order_index, testament, name_english, total_chapters FROM canonical_books ORDER BY order_index, code;"`,
			{ encoding: 'utf-8' }
		).trim();

		const lines = raw.split('\n').filter(Boolean);
		expect(lines).toHaveLength(95);

		for (const line of lines) {
			const [code, orderStr, testament, nameEnglish, totalChStr] = line.split('|');
			const orderIndex = parseInt(orderStr, 10);
			const totalChapters = parseInt(totalChStr, 10);

			const matched = CANONICAL_BOOK_DEFINITIONS.find((b) => b.code === code);
			expect(matched, `Missing book in generated definitions: ${code}`).toBeDefined();
			expect(matched?.order).toBe(orderIndex);
			expect(matched?.totalChapters).toBe(totalChapters);

			const expectedTestament = testament.toLowerCase() === 'ap' ? 'apocrypha' : testament.toLowerCase();
			expect(matched?.testament).toBe(expectedTestament);
		}
	});

	it('should normalize book aliases correctly', () => {
		expect(resolveBookCode('Genesis')).toBe('GEN');
		expect(resolveBookCode('1 Kingdoms')).toBe('1SA');
		expect(resolveBookCode('1Kgdms')).toBe('1SA');
		expect(resolveBookCode('I Samuel')).toBe('1SA');
		expect(resolveBookCode('Qoheleth')).toBe('ECC');
		expect(resolveBookCode('Qoh')).toBe('ECC');
		expect(resolveBookCode('Song of Songs')).toBe('SNG');
		expect(resolveBookCode('Canticles')).toBe('SNG');
		expect(resolveBookCode('Ecclesiasticus')).toBe('SIR');
		expect(resolveBookCode('2 Esdras')).toBe('2ES');
		expect(resolveBookCode('Laodiceans')).toBe('LAO');
	});

	it('should resolve dual Greek recensions in LXX mode', () => {
		expect(resolveBookCode('Sus', 'LXX')).toBe('SUG');
		expect(resolveBookCode('SusTh', 'LXX')).toBe('SUS');
		expect(resolveBookCode('Dan', 'LXX')).toBe('DAG');
		expect(resolveBookCode('DanTh', 'LXX')).toBe('DAN');
		expect(resolveBookCode('Bel', 'LXX')).toBe('BLG');
		expect(resolveBookCode('BelTh', 'LXX')).toBe('BEL');
	});

	it('should have exact version available books generated from SQLite text_units', async () => {
		const { VERSION_AVAILABLE_BOOKS } = await import('./canonicalBooks.generated.js');
		const { getVersionBooks, isBookInVersion } = await import('./versions.js');

		expect(VERSION_AVAILABLE_BOOKS['WLC']).toHaveLength(39);
		expect(VERSION_AVAILABLE_BOOKS['WLC']).toContain('Gen');
		expect(VERSION_AVAILABLE_BOOKS['WLC']).toContain('Isa');
		expect(VERSION_AVAILABLE_BOOKS['WLC']).toContain('Mal');
		expect(getVersionBooks('WLC')).toHaveLength(39);
		expect(isBookInVersion('Isa', 'WLC')).toBe(true);
		expect(isBookInVersion('Matt', 'WLC')).toBe(false);

		const wlcBookCount = parseInt(
			execSync(`sqlite3 "${dbPath}" "SELECT COUNT(DISTINCT std_book) FROM text_units WHERE corpus_id = 'wlc';"`, { encoding: 'utf-8' }).trim(),
			10
		);
		expect(wlcBookCount).toBe(39);
		expect(VERSION_AVAILABLE_BOOKS['LXX']).toHaveLength(58);
		expect(VERSION_AVAILABLE_BOOKS['OpenGNT']).toHaveLength(27);
		expect(VERSION_AVAILABLE_BOOKS['SBLGNT']).toHaveLength(27);
		expect(VERSION_AVAILABLE_BOOKS['KJV']).toHaveLength(80);
		expect(VERSION_AVAILABLE_BOOKS['Vulgate']).toHaveLength(75);
		expect(VERSION_AVAILABLE_BOOKS['WEB']).toHaveLength(81);
		expect(VERSION_AVAILABLE_BOOKS['Brenton']).toHaveLength(52);

		// Vulgate contains Revelation (empty upstream appendix books are excluded)
		expect(VERSION_AVAILABLE_BOOKS['Vulgate']).toContain('Rev');
		expect(VERSION_AVAILABLE_BOOKS['Vulgate']).not.toContain('1Esdr');
		expect(VERSION_AVAILABLE_BOOKS['Vulgate']).not.toContain('2Esdr');
		expect(VERSION_AVAILABLE_BOOKS['Vulgate']).not.toContain('Lao');

		// OpenGNT uses standard abbreviations
		expect(VERSION_AVAILABLE_BOOKS['OpenGNT']).toContain('2_Pet');
		expect(VERSION_AVAILABLE_BOOKS['OpenGNT']).toContain('Matt');

		// SBLGNT uses standard abbreviations
		expect(VERSION_AVAILABLE_BOOKS['SBLGNT']).toContain('2_Pet');
		expect(VERSION_AVAILABLE_BOOKS['SBLGNT']).toContain('Matt');

		// getVersionBooks and isBookInVersion helpers
		expect(getVersionBooks('OpenGNT')).toEqual(VERSION_AVAILABLE_BOOKS['OpenGNT']);
		expect(isBookInVersion('2_Pet', 'OpenGNT')).toBe(true);
		expect(isBookInVersion('Gen', 'OpenGNT')).toBe(false);
		expect(getVersionBooks('SBLGNT')).toEqual(VERSION_AVAILABLE_BOOKS['SBLGNT']);
		expect(isBookInVersion('2_Pet', 'SBLGNT')).toBe(true);
		expect(isBookInVersion('Gen', 'SBLGNT')).toBe(false);
	});

	it('should format book abbreviations with spaces after numbers and underscores replaced', async () => {
		const { formatBookAbbreviation } = await import('./bookMapping.js');

		expect(formatBookAbbreviation('2Mac')).toBe('2 Mac');
		expect(formatBookAbbreviation('1Sam')).toBe('1 Sam');
		expect(formatBookAbbreviation('1_Cor')).toBe('1 Cor');
		expect(formatBookAbbreviation('2_Pet')).toBe('2 Pet');
		expect(formatBookAbbreviation('3Macc')).toBe('3 Macc');
		expect(formatBookAbbreviation('1Kgs')).toBe('1 Kgs');
		expect(formatBookAbbreviation('Matt')).toBe('Matt');
		expect(formatBookAbbreviation('Qoh')).toBe('Qoh');
		expect(formatBookAbbreviation(null)).toBe('');
		expect(formatBookAbbreviation(undefined)).toBe('');
	});

	it('should format references with version-specific and standard human-readable abbreviations', async () => {
		const { formatDisplayReference } = await import('./bookMapping.js');

		// OpenGNT converts USFM code to formatted standardAbbrev
		expect(formatDisplayReference('2PE 1:1', 'OpenGNT')).toBe('2 Pet 1:1');
		expect(formatDisplayReference('2PE 1:1')).toBe('2 Pet 1:1');
		expect(formatDisplayReference('MAT 5:3')).toBe('Matt 5:3');
		expect(formatDisplayReference('1CO 13:4')).toBe('1 Cor 13:4');
		expect(formatDisplayReference('2PE')).toBe('2 Pet');

		// Version-specific naming priority
		expect(formatDisplayReference('ECC 1:1', 'BHS')).toBe('Qoh 1:1');
		expect(formatDisplayReference('ECC 1:1', 'LXX')).toBe('Qoh 1:1');
		expect(formatDisplayReference('ECC 1:1', 'KJV')).toBe('Eccl 1:1');
		expect(formatDisplayReference('TOB 1:1', 'LXX')).toBe('Tob (BA) 1:1');
		expect(formatDisplayReference('TOB 1:1', 'Brenton')).toBe('Tob (BA) 1:1');
		expect(formatDisplayReference('TOB 1:1', 'KJV')).toBe('Tob 1:1');
		expect(formatDisplayReference('DAN 1:1', 'Brenton')).toBe('Dan (Th) 1:1');
		expect(formatDisplayReference('DanTh 1:1', 'LXX')).toBe('Dan (Th) 1:1');
		expect(formatDisplayReference('DAG 1:1', 'LXX')).toBe('Dan (OG) 1:1');
		expect(formatDisplayReference('Dan 1:1', 'LXX')).toBe('Dan (OG) 1:1');
		expect(formatDisplayReference('DAN 1:1', 'KJV')).toBe('Dan 1:1');
	});

	it('should accurately resolve version-specific chapter ranges including Sirach chapter 0', async () => {
		const { getCanonicalBookChapters } = await import('./canonicalBooks.generated.js');
		const { getVersionBookChapters } = await import('./versions.js');

		// LXX Sirach includes Chapter 0 (prologue) through 51
		const lxxSirChapters = getVersionBookChapters('LXX', 'Sir');
		expect(lxxSirChapters[0]).toBe(0);
		expect(lxxSirChapters).toHaveLength(52);
		expect(lxxSirChapters[51]).toBe(51);

		// Vulgate and KJV Sirach default to standard canonical 1..51
		const vulgateSirChapters = getVersionBookChapters('Vulgate', 'Sir');
		expect(vulgateSirChapters[0]).toBe(1);
		expect(vulgateSirChapters).toHaveLength(51);

		const kjvSirChapters = getVersionBookChapters('KJV', 'Sir');
		expect(kjvSirChapters[0]).toBe(1);
		expect(kjvSirChapters).toHaveLength(51);

		// Canonical default fallback for standard books
		const genChapters = getCanonicalBookChapters(undefined, 'GEN');
		expect(genChapters[0]).toBe(1);
		expect(genChapters).toHaveLength(50);
	});

	it('should follow authentic version canonical sequence in VERSION_AVAILABLE_BOOKS and getBookCanonicalIndex', async () => {
		const { VERSION_AVAILABLE_BOOKS, getBookCanonicalIndex } = await import('./canonicalBooks.generated.js');

		// 1. WLC follows Hebrew Tanakh order: ends with Daniel, Ezra, Neh, 1Chr, 2Chr
		const wlc = VERSION_AVAILABLE_BOOKS['WLC'];
		expect(wlc[0]).toBe('Gen');
		expect(wlc[wlc.length - 1]).toBe('2Chr');
		expect(wlc[wlc.length - 2]).toBe('1Chr');
		expect(wlc[wlc.length - 3]).toBe('Neh');
		expect(wlc[wlc.length - 4]).toBe('Ezra');
		expect(wlc[wlc.length - 5]).toBe('Dan');

		expect(getBookCanonicalIndex('Gen', 'WLC')).toBeLessThan(getBookCanonicalIndex('Isa', 'WLC'));
		expect(getBookCanonicalIndex('Isa', 'WLC')).toBeLessThan(getBookCanonicalIndex('Ps', 'WLC'));
		expect(getBookCanonicalIndex('Ps', 'WLC')).toBeLessThan(getBookCanonicalIndex('2Chr', 'WLC'));

		// 2. Peshitta follows Leiden Peshitta order: Job placed right after Deuteronomy!
		const peshitta = VERSION_AVAILABLE_BOOKS['Peshitta'];
		expect(peshitta[0]).toBe('Gen');
		expect(peshitta[4]).toBe('Deut');
		expect(peshitta[5]).toBe('Job');
		expect(peshitta[6]).toBe('Josh');

		expect(getBookCanonicalIndex('Job', 'Peshitta')).toBe(6);
		expect(getBookCanonicalIndex('Josh', 'Peshitta')).toBe(7);

		// 3. LXX follows Swete 1930 order
		const lxx = VERSION_AVAILABLE_BOOKS['LXX'];
		expect(lxx[0]).toBe('Gen');
		expect(lxx).toContain('TobBA');
		expect(lxx).toContain('TobS');
		expect(lxx).toContain('2Esdr');
		expect(lxx).toContain('1En');
		expect(lxx[lxx.length - 1]).toBe('1En');

		// 4. Vulgate follows Clementine Vulgate order (ending with Rev after excluding empty appendix books)
		const vulgate = VERSION_AVAILABLE_BOOKS['Vulgate'];
		expect(vulgate[0]).toBe('Gen');
		expect(vulgate).toContain('Rev');
		expect(vulgate[vulgate.length - 1]).toBe('Rev');
	});
});

