import { describe, it, expect } from 'vitest';
import {
	latinToGreek,
	transliterateLatinToGreek,
	latinToHebrew,
	toPlainGreek,
	stripGreekAccents,
	normalizeGreekSearch,
	toPlainHebrew,
	transliterate,
	findMatchInText,
	findAllMatchesInText,
	getKwicSnippet,
	getAllKwicSnippets,
	formatHebrew,
	formatGreek,
	decodeMorph,
	decodeGreekMorph,
	decodeHebrewMorph,
	formatMorphBadges,
	parseHebrewMorphSegments,
	HIGHLIGHT_PALETTE,
	getPaletteColor,
	getNextPaletteColorIndex,
	getHighlightInlineStyle,
	normalizeStrongsId,
	HebrewUtils,
	parseProielMorph,
	parsePerseusMorph,
	parseGreekMorph,
	normalizeLanguage,
	isGreekLanguage,
	isHebrewLanguage,
	isSyriacLanguage,
	isLatinLanguage,
	Languages,
	parseHebrewMorph,
	getCanonicalForm,
	getCanonicalAttestedForms,
	isFormFilterMatch,
	buildAttestedForms,
	extractAvailableInflections,
	filterAttestedForms,
	sortAttestedForms,
	isCriteriaActive,
	countActiveFilters,
	stripPunctuation,
	trimPunctuation
} from '../src/index.js';

describe('@polyglot/ancient-languages', () => {

	describe('restrict to Hebrew vowels', () => {
		it('removes all Hebrew markings', () => {
			const tests = [{input:"אֲשֵׁמִ֣ים׀",output:"אֲשֵׁמִים"}];
			tests.forEach((t)=>{
				expect(HebrewUtils.vowelsOnly(t.input)).toEqual(t.output);
			})
			//expect(latinToHebrew('b')).toBe('ב');
			
		});

		
	});
	describe('Greek transliteration & normalization', () => {
		it('transliterates basic Latin Beta Code to Greek', () => {
			expect(latinToGreek('logos')).toBe('λογος');
			expect(latinToGreek('en arxh')).toBe('εν αρξη');
			expect(latinToGreek('c')).toBe('χ');
			expect(latinToGreek('q')).toBe('θ');
			expect(latinToGreek('f')).toBe('φ');
			expect(latinToGreek('y')).toBe('ψ');
			expect(latinToGreek('w')).toBe('ω');
		});

		it('supports digraphs in transliterateLatinToGreek', () => {
			expect(transliterateLatinToGreek('theos')).toBe('θεος');
			expect(transliterateLatinToGreek('christos')).toBe('χριστος');
			expect(transliterateLatinToGreek('psalmos')).toBe('ψαλμος');
			expect(transliterateLatinToGreek('philosophia')).toBe('φιλοσοφια');
		});

		it('normalizes Greek and strips polytonic accents', () => {
			expect(toPlainGreek('λόγος')).toBe('λογοσ');
			expect(toPlainGreek('Ἐν ἀρχῇ')).toBe('εν αρχη');
			expect(stripGreekAccents('Ἰησοῦς')).toBe('ιησους');
			expect(normalizeGreekSearch('Χριστός!')).toBe('χριστοσ');
		});

		it('formats Greek diacritics toggle', () => {
			expect(formatGreek('λόγος', true)).toBe('λόγος');
			expect(formatGreek('λόγος', false)).toBe('λογος');
		});

		it('finds match in text and extracts KWIC snippet', () => {
			const text = 'Ἐν ἀρχῇ ἦν ὁ λόγος καὶ ὁ λόγος ἦν πρὸς τὸν θεόν';
			const match = findMatchInText(text, 'logos');
			expect(match).not.toBeNull();

			const snippet = getKwicSnippet(text, 'logos');
			expect(snippet.match).toBe('λόγος');
		});

		it('finds all occurrences and extracts multiple KWIC snippets', () => {
			const text = 'Ἐν ἀρχῇ ἦν ὁ λόγος καὶ ὁ λόγος ἦν πρὸς τὸν θεόν';
			const matches = findAllMatchesInText(text, 'logos');
			expect(matches.length).toBe(2);

			const snippets = getAllKwicSnippets(text, 'logos', { radius: 15 });
			expect(snippets.length).toBe(2);
			expect(snippets[0].match).toBe('λόγος');
			expect(snippets[1].match).toBe('λόγος');
			expect(snippets[0].before).toContain('Ἐν ἀρχῇ');
			expect(snippets[1].after).toContain('ἦν πρὸς τὸν');
		});

		it('finds match in text using lang="grc" with acute vs grave and sigma variants', () => {
			const text = 'καὶ ὁ θεὸς ἦν ὁ λόγος';
			const match = findMatchInText(text, 'θεός', undefined, 'grc');
			expect(match).not.toBeNull();

			const snippet = getKwicSnippet(text, 'θεός', { lang: 'grc' });
			expect(snippet.match).toBe('θεὸς');
			expect(snippet.before).toBe('καὶ ὁ ');
			expect(snippet.after).toBe(' ἦν ὁ λόγος');
		});

		it('matches Latin words in ancient corpora without Greek transliteration corruption', () => {
			const text = '… τὸ κατὰ τὸ εὐαγγέλιον μαρτύριον. EPILOGUS ALIUS E CODICE MOSQUIENSI DESCRIPTUS Ταῦτα …';
			const snippet = getKwicSnippet(text, 'CODICE', { lang: 'grc' });
			expect(snippet.match).toBe('CODICE');
			expect(snippet.before).toContain('EPILOGUS ALIUS E ');
			expect(snippet.after).toContain(' MOSQUIENSI');
		});

		it('normalizes language codes through the central language resolver', () => {
			expect(normalizeLanguage('grc')).toBe('greek');
			expect(normalizeLanguage('Greek')).toBe('greek');
			expect(normalizeLanguage('hbo')).toBe('hebrew');
			expect(normalizeLanguage('heb')).toBe('hebrew');
			expect(normalizeLanguage('lat')).toBe('latin');
			expect(normalizeLanguage('syr')).toBe('syriac');
			expect(normalizeLanguage('eng')).toBe('english');

			expect(isGreekLanguage('grc')).toBe(true);
			expect(isGreekLanguage('greek')).toBe(true);
			expect(isHebrewLanguage('hbo')).toBe(true);
			expect(isLatinLanguage('lat')).toBe(true);
			expect(isSyriacLanguage('syr')).toBe(true);

			expect(Languages.getNameFromCode('grc')).toBe('Greek');
			expect(Languages.getShortNameFromCode('grc')).toBe('Gk');
		});

		it('finds Hebrew words in pointed text ignoring vowels and accents', () => {
			const pointed = 'בְּרֵאשִׁית בָּרָא אֱלֹהִים אֵת הַשָּׁמַיִם וְאֵת הָאָרֶץ׃';
			const match = findMatchInText(pointed, 'אלהים');
			expect(match).not.toBeNull();
			const snippet = getKwicSnippet(pointed, 'אלהים', { radius: 20, lang: 'hebrew' });
			expect(snippet.match).toBe('אֱלֹהִים');

			// 'ברא' appears both as prefix of 'בְּרֵאשִׁית' and full word 'בָּרָא'
			const allMatches = getAllKwicSnippets(pointed, 'ברא', { radius: 15, lang: 'hebrew' });
			expect(allMatches.length).toBe(2);
			expect(allMatches[0].match).toBe('בְּרֵא');
			expect(allMatches[1].match).toBe('בָּרָא');
		});
	});

	describe('Hebrew transliteration & normalization', () => {
		it('transliterates Latin to Hebrew with final consonants', () => {
			expect(latinToHebrew('b')).toBe('ב');
			expect(latinToHebrew('adm')).toBe('אדם');
			expect(latinToHebrew('mlk')).toBe('מלך');
			expect(latinToHebrew('jJ')).toBe('שׁשׁ');
			expect(latinToHebrew('$#')).toBe('שש');
		});

		it('normalizes pointed Hebrew', () => {
			expect(toPlainHebrew('בְּרֵאשִׁית')).toBe('בראשית');
			expect(toPlainHebrew('אָדָם')).toBe('אדמ');
		});

		it('formats Hebrew diacritics by mode', () => {
			const pointed = 'בְּרֵאשִׁית';
			expect(formatHebrew(pointed, 'all')).toBe(pointed);
			expect(formatHebrew(pointed, 'none')).toBe('בראשׁית');
		});
	});

	describe('Morphological decoders', () => {
		it('decodes PROIEL Apostolic Fathers morphology', () => {
			const res = decodeMorph('V-', '-AMN----');
			expect(res.pos).toBe('Verb');
			expect(res.details).toEqual(['Aorist Middle Infinitive']);
			expect(res.summary).toBe('Verb • Aorist Middle Infinitive');

			const res2 = decodeMorph('V-', '3AAI-S--');
			expect(res2.pos).toBe('Verb');
			expect(res2.details).toEqual(['Aorist Active Indicative', '3rd Person Singular']);
		});

		it('decodes Swete LXX and MorphGNT Greek morphology', () => {
			expect(decodeGreekMorph('V-AAI-3S')).toEqual([
				'Verb',
				'Aorist Active Indicative',
				'3rd Person Singular'
			]);
			expect(decodeGreekMorph('V- 3AAI-S--')).toEqual([
				'Verb',
				'Aorist Active Indicative',
				'3rd Person Singular'
			]);
		});

		it('decodes Hebrew morphology & prefixes', () => {
			const parsed = parseHebrewMorphSegments('Prep-b | N-fs');
			expect(parsed.prefixes).toHaveLength(1);
			expect(parsed.prefixes[0].prefix).toBe('בְּ');
			expect(parsed.stem).toBe('N-fs');

			expect(decodeHebrewMorph('V-qp3ms')).toEqual([
				'Verb',
				'Qal Perfect',
				'3rd Person Masculine Singular'
			]);
			expect(formatMorphBadges('Prep-b | N-fs', 'hebrew')).toEqual([
				'Preposition בְּ',
				'Noun',
				'Feminine Singular'
			]);
		});

		it('parses contracted preposition + article (Prep-k, Art) and Rd/Prep/Conj fallbacks', () => {
			const expanded = parseHebrewMorphSegments('Prep-k, Art | N-mpa');
			expect(expanded.prefixes).toHaveLength(2);
			expect(expanded.prefixes[0].code).toBe('Prep-k');
			expect(expanded.prefixes[0].strongs).toBe('H9004');
			expect(expanded.prefixes[1].code).toBe('Art');
			expect(expanded.prefixes[1].strongs).toBe('H9009');
			expect(expanded.stem).toBe('N-mpa');

			expect(decodeHebrewMorph('Prep-k, Art | N-mpa')).toEqual([
				'Preposition כְּ',
				'Definite Article הַ',
				'Noun',
				'Masculine Plural Absolute'
			]);

			const rdFallback = parseHebrewMorphSegments('Rd | N-mpa');
			expect(rdFallback.prefixes).toHaveLength(1);
			expect(rdFallback.prefixes[0].name).toBe('Preposition + Definite Article');
			expect(rdFallback.prefixes[0].strongs).toBe('H9009');

			const rdWithSurface = parseHebrewMorphSegments('Rd | N-mpa', 'כַּשָּׁנִים֙');
			expect(rdWithSurface.prefixes).toHaveLength(2);
			expect(rdWithSurface.prefixes[0].code).toBe('Prep-k');
			expect(rdWithSurface.prefixes[0].strongs).toBe('H9004');
			expect(rdWithSurface.prefixes[1].code).toBe('Art');
			expect(rdWithSurface.prefixes[1].strongs).toBe('H9009');

			const conjRdWithSurface = parseHebrewMorphSegments('Conj-w, Rd | N-bsa', 'וְכַתּוֹלָע');
			expect(conjRdWithSurface.prefixes.map((p) => p.code)).toEqual(['Conj-w', 'Prep-k', 'Art']);

			expect(decodeHebrewMorph('Prep-k')).toEqual(['Preposition כְּ']);
			expect(decodeHebrewMorph('Rd')).toEqual(['Preposition + Definite Article ב/כ/ל + הַ']);

			const prepFallback = parseHebrewMorphSegments('Prep | N-msa');
			expect(prepFallback.prefixes[0].name).toBe('Preposition');

			const conjFallback = parseHebrewMorphSegments('Conj | V-qp3ms');
			expect(conjFallback.prefixes[0].name).toBe('Conjunction');
		});
	});

	describe('Highlights & Palettes', () => {
		it('provides 16 distinct palette colors with light and dark themes', () => {
			expect(HIGHLIGHT_PALETTE).toHaveLength(16);
			for (const p of HIGHLIGHT_PALETTE) {
				expect(p.hex).toMatch(/^#[0-9a-f]{6}$/i);
				expect(p.bgLight).toContain('rgba');
				expect(p.bgDark).toContain('rgba');
				expect(p.textLight).toBeDefined();
				expect(p.textDark).toBeDefined();
				expect(p.borderLight).toBeDefined();
				expect(p.borderDark).toBeDefined();
			}
		});

		it('gets palette color safely with modular arithmetic fallback', () => {
			expect(getPaletteColor(0).name).toBe('Amber');
			expect(getPaletteColor(1).name).toBe('Sky Blue');
			expect(getPaletteColor(16).name).toBe('Amber');
			expect(getPaletteColor(-1).name).toBe('Sky Blue');
			expect(getPaletteColor(NaN).name).toBe('Amber');
		});

		it('finds the next available palette color index', () => {
			expect(getNextPaletteColorIndex([])).toBe(0);
			expect(getNextPaletteColorIndex([0])).toBe(1);
			expect(getNextPaletteColorIndex([0, 1, 2])).toBe(3);
			expect(getNextPaletteColorIndex([0, 2])).toBe(1);

			// When all 16 are filled, cycles based on length
			const all = Array.from({ length: 16 }, (_, i) => i);
			expect(getNextPaletteColorIndex(all)).toBe(0);
			expect(getNextPaletteColorIndex([...all, 0])).toBe(1);
		});

		it('formats inline highlight CSS style for light and dark modes', () => {
			const lightStyle = getHighlightInlineStyle(0, false);
			expect(lightStyle).toContain(HIGHLIGHT_PALETTE[0].bgLight);
			expect(lightStyle).toContain(HIGHLIGHT_PALETTE[0].textLight);

			const darkStyle = getHighlightInlineStyle(0, true);
			expect(darkStyle).toContain(HIGHLIGHT_PALETTE[0].bgDark);
			expect(darkStyle).toContain(HIGHLIGHT_PALETTE[0].textDark);
		});

		it('normalizes Strongs identifiers', () => {
			expect(normalizeStrongsId('G03056')).toBe('G3056');
			expect(normalizeStrongsId('h00123')).toBe('H123');
			expect(normalizeStrongsId('3056')).toBe('3056');
			expect(normalizeStrongsId(undefined)).toBe('');
		});
	});

	describe('Unified Morphological Analysis & Attested Forms', () => {
		it('parses PROIEL tags into structured MorphAnalysis', () => {
			const finiteVerb = parseProielMorph('V-', '3AAI-S--');
			expect(finiteVerb.pos).toBe('Verb');
			expect(finiteVerb.tense).toBe('Aorist');
			expect(finiteVerb.voice).toBe('Active');
			expect(finiteVerb.mood).toBe('Indicative');
			expect(finiteVerb.person).toBe('3rd');
			expect(finiteVerb.number).toBe('Singular');

			const participle = parseProielMorph('V-', '-AMPNSM-');
			expect(participle.pos).toBe('Verb');
			expect(participle.tense).toBe('Aorist');
			expect(participle.voice).toBe('Middle');
			expect(participle.mood).toBe('Participle');
			expect(participle.case).toBe('Nominative');
			expect(participle.number).toBe('Singular');
			expect(participle.gender).toBe('Masculine');

			const noun = parseProielMorph('N-', '----NSF-');
			expect(noun.pos).toBe('Noun');
			expect(noun.case).toBe('Nominative');
			expect(noun.number).toBe('Singular');
			expect(noun.gender).toBe('Feminine');
		});

		it('parses Perseus / Josephus parse strings into structured MorphAnalysis', () => {
			const res1 = parsePerseusMorph('Perf Ind MidPass 3s', 'verb');
			expect(res1.pos).toBe('Verb');
			expect(res1.tense).toBe('Perfect');
			expect(res1.mood).toBe('Indicative');
			expect(res1.voice).toBe('Middle/Passive');
			expect(res1.person).toBe('3rd');
			expect(res1.number).toBe('Singular');

			const res2 = parsePerseusMorph('Pres Part Act Acc Pl M', 'verb');
			expect(res2.pos).toBe('Verb');
			expect(res2.tense).toBe('Present');
			expect(res2.mood).toBe('Participle');
			expect(res2.voice).toBe('Active');
			expect(res2.case).toBe('Accusative');
			expect(res2.number).toBe('Plural');
			expect(res2.gender).toBe('Masculine');

			const res3 = parsePerseusMorph('Nom Sg M', 'noun');
			expect(res3.pos).toBe('Noun');
			expect(res3.case).toBe('Nominative');
			expect(res3.number).toBe('Singular');
			expect(res3.gender).toBe('Masculine');
		});

		it('parses MorphGNT & Swete LXX Greek codes into structured MorphAnalysis', () => {
			const mgnt = parseGreekMorph('V- 3AAI-S--');
			expect(mgnt.pos).toBe('Verb');
			expect(mgnt.person).toBe('3rd');
			expect(mgnt.tense).toBe('Aorist');
			expect(mgnt.voice).toBe('Active');
			expect(mgnt.mood).toBe('Indicative');
			expect(mgnt.number).toBe('Singular');

			const swete = parseGreekMorph('V-AAI-3S');
			expect(swete.pos).toBe('Verb');
			expect(swete.person).toBe('3rd');
			expect(swete.tense).toBe('Aorist');
			expect(swete.voice).toBe('Active');
			expect(swete.mood).toBe('Indicative');
			expect(swete.number).toBe('Singular');
		});

		it('canonicalizes Greek movable nu correctly', () => {
			expect(getCanonicalForm('ἔμελλεν')).toBe('ἔμελλε(ν)');
			expect(getCanonicalForm('ἔμελλε')).toBe('ἔμελλε(ν)');
			expect(getCanonicalForm('Ἔμελλεν')).toBe('ἔμελλε(ν)');
			expect(getCanonicalForm('πᾶσι')).toBe('πᾶσι(ν)');
			expect(getCanonicalForm('πᾶσιν')).toBe('πᾶσι(ν)');
			expect(getCanonicalForm('οἱ')).toBe('οἱ');
			expect(getCanonicalForm('ἀρχή')).toBe('ἀρχή');
			expect(getCanonicalForm('παρὰ')).toBe('παρά');

			const list = getCanonicalAttestedForms([
				{ word: 'ἔμελλε' },
				{ word: 'Ἔμελλε' },
				{ word: 'ἔμελλεν' },
				{ word: 'Ἔμελλεν' }
			]);
			expect(list).toEqual(['ἔμελλε(ν)']);

			expect(isFormFilterMatch('ἔμελλεν', 'ἔμελλε(ν)')).toBe(true);
			expect(isFormFilterMatch('ἔμελλε', 'ἔμελλε(ν)')).toBe(true);
			expect(isFormFilterMatch('ἄλλο', 'ἔμελλε(ν)')).toBe(false);
		});

		it('builds unified AttestedForm objects with counts and analyses', () => {
			const tokens = [
				{ word: 'ἔμελλε', pos: 'V-', morph: '3IAI-S--' },
				{ word: 'ἔμελλεν', pos: 'V-', morph: '3IAI-S--' },
				{ word: 'μελλήσει', pos: 'V-', morph: '3FAI-S--' }
			];

			const forms = buildAttestedForms(tokens, { canonicalize: true });
			expect(forms).toHaveLength(2);
			expect(forms[0].form).toBe('ἔμελλε(ν)');
			expect(forms[0].count).toBe(2);
			expect(forms[0].rawForms).toContain('ἔμελλε');
			expect(forms[0].rawForms).toContain('ἔμελλεν');
			expect(forms[0].analyses).toHaveLength(1);
			expect(forms[0].analyses[0].tense).toBe('Imperfect');

			expect(forms[1].form).toBe('μελλήσει(ν)');
			expect(forms[1].count).toBe(1);
			expect(forms[1].analyses[0].tense).toBe('Future');
		});

		it('extracts available inflection options from forms', () => {
			const tokens = [
				{ word: 'ἔμελλε', pos: 'V-', morph: '3IAI-S--' }, // Impf Act Ind 3s
				{ word: 'μέλλοντος', pos: 'V-', morph: '-PAPGSM-' }, // Pres Act Part Gen Sg Masc
				{ word: 'μελλήσει', pos: 'V-', morph: '3FAI-S--' } // Fut Act Ind 3s
			];
			const forms = buildAttestedForms(tokens);
			const available = extractAvailableInflections(forms);

			expect(available.isVerb).toBe(true);
			expect(available.hasParticiple).toBe(true);
			expect(available.moods).toEqual(['Indicative', 'Participle']);
			expect(available.tenses).toEqual(['Present', 'Imperfect', 'Future']);
			expect(available.voices).toEqual(['Active']);
			expect(available.persons).toEqual(['3rd']);
			expect(available.numbers).toEqual(['Singular']);
			expect(available.cases).toEqual(['Genitive']);
			expect(available.genders).toEqual(['Masculine']);
		});

		it('identifies nouns and suppresses verbal dimensions even if stray verbal tokens exist', () => {
			const tokens = [
				// Majority noun forms (e.g. אֱלֹהִים or λόγος)
				{ word: 'אֱלֹהִים', morphAnalysis: parseHebrewMorph('4c.subs.m.pl.a') },
				{ word: 'אֱלֹהֵיכֶם', morphAnalysis: parseHebrewMorph('4c.subs.m.pl.a') },
				{ word: 'אֱלֹהֵינוּ', morphAnalysis: parseHebrewMorph('4c.subs.m.pl.a') },
				// Stray corrupted verb token (e.g. H430 attached to a verb)
				{ word: 'יָּסֶת', morphAnalysis: parseHebrewMorph('4c.verb.hif.wayq.p3.m.sg') }
			];
			const forms = buildAttestedForms(tokens);
			const available = extractAvailableInflections(forms);

			expect(available.isVerb).toBe(false);
			expect(available.hasParticiple).toBe(false);
			expect(available.moods).toEqual([]);
			expect(available.tenses).toEqual([]);
			expect(available.voices).toEqual([]);
			expect(available.genders).toEqual(['Masculine']);
			expect(available.numbers).toEqual(['Plural']);
		});

		it('identifies prepositions and suppresses verbal dimensions', () => {
			const tokens = [
				{ word: 'בֵּין', morphAnalysis: parseHebrewMorph('4c.prep') },
				{ word: 'וּבֵין', morphAnalysis: parseHebrewMorph('4c.prep') },
				// Stray homographic verb (e.g. from בִּין)
				{ word: 'הָבִין', morphAnalysis: parseHebrewMorph('4c.verb.hif.infc') }
			];
			const forms = buildAttestedForms(tokens);
			const available = extractAvailableInflections(forms);

			expect(available.isVerb).toBe(false);
			expect(available.moods).toEqual([]);
			expect(available.tenses).toEqual([]);
			expect(available.voices).toEqual([]);
		});

		it('filters forms with multi-select OR within dimension and AND across dimensions', () => {
			const tokens = [
				{ word: 'ἔμελλε', pos: 'V-', morph: '3IAI-S--' }, // Impf Ind
				{ word: 'ἔμελλον', pos: 'V-', morph: '1IAI-S--' }, // Impf Ind
				{ word: 'μελλήσει', pos: 'V-', morph: '3FAI-S--' }, // Fut Ind
				{ word: 'μέλλοντος', pos: 'V-', morph: '-PAPGSM-' }, // Pres Part
				{ word: 'μελλόντων', pos: 'V-', morph: '-PAPGPM-' } // Pres Part
			];
			const forms = buildAttestedForms(tokens);

			// Multi-select OR within tense (Imperfect OR Future)
			const resTense = filterAttestedForms(forms, { tense: ['Imperfect', 'Future'] });
			const tenseForms = resTense.map((f) => f.form);
			expect(tenseForms).toContain('ἔμελλε(ν)');
			expect(tenseForms).toContain('ἔμελλον');
			expect(tenseForms).toContain('μελλήσει(ν)');
			expect(tenseForms).not.toContain('μέλλοντος');

			// AND across dimensions: Tense = Present AND Mood = Participle
			const resPart = filterAttestedForms(forms, { tense: ['Present'], mood: ['Participle'] });
			const partForms = resPart.map((f) => f.form);
			expect(partForms).toEqual(['μέλλοντος', 'μελλόντων']);

			// Filter by Case when Participle (Genitive)
			const resGen = filterAttestedForms(forms, { case: ['Genitive'] });
			expect(resGen.map((f) => f.form)).toEqual(['μέλλοντος', 'μελλόντων']);

			// Helper checks
			expect(isCriteriaActive({ tense: ['Aorist'] })).toBe(true);
			expect(isCriteriaActive({})).toBe(false);
			expect(isCriteriaActive({ tense: [] })).toBe(false);
			expect(countActiveFilters({ tense: ['Aorist', 'Future'], mood: ['Indicative'] })).toBe(3);
		});

		it('parses Robinson-style Greek morphology (OpenGNT / Swete)', () => {
			const m = parseGreekMorph('V-PAP-DSF');
			expect(m.pos).toBe('Verb');
			expect(m.tense).toBe('Present');
			expect(m.voice).toBe('Active');
			expect(m.mood).toBe('Participle');
			expect(m.case).toBe('Dative');
			expect(m.number).toBe('Singular');
			expect(m.gender).toBe('Feminine');

			const n = parseGreekMorph('N-NSM-P');
			expect(n.pos).toBe('Noun');
			expect(n.case).toBe('Nominative');
			expect(n.number).toBe('Singular');
			expect(n.gender).toBe('Masculine');
		});

		it('parses Hebrew morphology (ETCBC / BHSA and Open Scriptures)', () => {
			const etcbc = parseHebrewMorph('4c.verb.qal.perf.p3.m.sg');
			expect(etcbc.pos).toBe('Verb');
			expect(etcbc.tense).toBe('Perfect');
			expect(etcbc.person).toBe('3rd');
			expect(etcbc.gender).toBe('Masculine');
			expect(etcbc.number).toBe('Singular');
			expect(etcbc.voice).toBe('Active');

			const noun = parseHebrewMorph('4c.nmpr.m.sg.a');
			expect(noun.pos).toBe('Noun');
			expect(noun.gender).toBe('Masculine');
			expect(noun.number).toBe('Singular');

			const part = parseHebrewMorph('4c.verb.qal.ptca.m.sg.a');
			expect(part.pos).toBe('Verb');
			expect(part.mood).toBe('Participle');
			expect(part.gender).toBe('Masculine');
			expect(part.number).toBe('Singular');

			const openScr = parseHebrewMorph('Prep-b | V-qp3ms');
			expect(openScr.pos).toBe('Verb');
			expect(openScr.tense).toBe('Perfect');
			expect(openScr.person).toBe('3rd');
			expect(openScr.gender).toBe('Masculine');
			expect(openScr.number).toBe('Singular');
		});
	});

	describe('stripPunctuation & trimPunctuation', () => {
		it('strips all standard and ancient punctuation while preserving letters and diacritics', () => {
			// Greek with Ano Teleia (U+0387) and Middle Dot (U+00B7)
			expect(stripPunctuation('λέγων·')).toBe('λέγων');
			expect(stripPunctuation('λέγων·')).toBe('λέγων');
			expect(stripPunctuation('ἔλεγον·')).toBe('ἔλεγον');
			expect(stripPunctuation('ἔλεγον·')).toBe('ἔλεγον');

			// Greek with Question Mark (U+037E) and Semicolon (U+003B)
			expect(stripPunctuation('λέγει;')).toBe('λέγει');
			expect(stripPunctuation('λέγει;')).toBe('λέγει');

			// Greek Polytonic accents, breathings, and iota subscripts fully preserved
			expect(stripPunctuation('«[ἐποίησεν]»—')).toBe('ἐποίησεν');
			expect(stripPunctuation('ᾠδῇ,')).toBe('ᾠδῇ');
			expect(stripPunctuation('πνεῦμα.')).toBe('πνεῦμα');
			expect(stripPunctuation('Ἰησοῦς!')).toBe('Ἰησοῦς');
			expect(stripPunctuation('ῥῆμα·')).toBe('ῥῆμα');

			// Apparatus symbols
			expect(stripPunctuation('⸂λόγος⸃†‡*')).toBe('λόγος');
			expect(stripPunctuation('⟦ἀρχῇ⟧')).toBe('ἀρχῇ');

			// Hebrew text with vowels, cantillation, and punctuation
			expect(stripPunctuation('בְּרֵאשִׁ֖ית׃')).toBe('בְּרֵאשִׁ֖ית');
			expect(stripPunctuation('וַיֹּ֥אמֶר־')).toBe('וַיֹּ֥אמֶר');

			// Edge cases
			expect(stripPunctuation('')).toBe('');
			expect(stripPunctuation('   ')).toBe('');
			expect(stripPunctuation('.,;·:!?')).toBe('');
		});

		it('trimPunctuation strips only leading and trailing punctuation', () => {
			expect(trimPunctuation('«λόγος»')).toBe('λόγος');
			expect(trimPunctuation('·λέγων·')).toBe('λέγων');
			expect(trimPunctuation('·λέγων·')).toBe('λέγων');
			expect(trimPunctuation('λόγος-συν')).toBe('λόγος-συν');
		});

		it('ensures getCanonicalForm and buildAttestedForms unify forms differing only by punctuation', () => {
			const canon1 = getCanonicalForm('λέγων');
			const canon2 = getCanonicalForm('λέγων·'); // with U+0387 ano teleia
			const canon3 = getCanonicalForm('λέγων·'); // with U+00B7 middle dot
			expect(canon1).toBe('λέγων');
			expect(canon2).toBe('λέγων');
			expect(canon3).toBe('λέγων');
			expect(canon2).toBe(canon1);
			expect(canon3).toBe(canon1);

			const tokens = [
				{ word: 'λέγων', pos: 'V-', morph: 'PP-NSM' },
				{ word: 'λέγων·', pos: 'V-', morph: 'PP-NSM' },
				{ word: 'λέγων·', pos: 'V-', morph: 'PP-NSM' }
			];
			const attested = buildAttestedForms(tokens, { canonicalize: true, lang: 'greek' });
			expect(attested).toHaveLength(1);
			expect(attested[0].count).toBe(3);
			expect(attested[0].form).toBe('λέγων');
			expect(attested[0].form).not.toContain('·');
			expect(attested[0].form).not.toContain('·');
		});

		describe('sortAttestedForms', () => {
			const sampleForms = [
				{ form: 'λόγου', count: 15, analyses: [] },
				{ form: 'λόγος', count: 50, analyses: [] },
				{ form: 'λόγον', count: 30, analyses: [] },
				{ form: 'λόγοις', count: 15, analyses: [] },
				{ form: 'λόγοι', count: 20, analyses: [] }
			];

			it('sorts by count descending by default, breaking ties alphabetically', () => {
				const sorted = sortAttestedForms(sampleForms, 'count', 'el');
				expect(sorted.map((f) => f.form)).toEqual([
					'λόγος',  // 50
					'λόγον',  // 30
					'λόγοι',  // 20
					'λόγοις', // 15 (alphabetically before λόγου)
					'λόγου'   // 15
				]);
				// Verify original array was not mutated
				expect(sampleForms[0].form).toBe('λόγου');
			});

			it('sorts alphabetically ascending when sortMode is alpha, breaking ties by count descending', () => {
				const sorted = sortAttestedForms(sampleForms, 'alpha', 'el');
				expect(sorted.map((f) => f.form)).toEqual([
					'λόγοι',
					'λόγοις',
					'λόγον',
					'λόγος',
					'λόγου'
				]);
			});

			it('handles Hebrew alphabetical collation properly', () => {
				const hebrewForms = [
					{ form: 'בְּרֵאשִׁית', count: 5, analyses: [] },
					{ form: 'אֱלֹהִים', count: 25, analyses: [] },
					{ form: 'בָּרָא', count: 10, analyses: [] },
					{ form: 'אֵת', count: 50, analyses: [] }
				];

				const countSorted = sortAttestedForms(hebrewForms, 'count', 'he');
				expect(countSorted.map((f) => f.form)).toEqual([
					'אֵת',        // 50
					'אֱלֹהִים',    // 25
					'בָּרָא',      // 10
					'בְּרֵאשִׁית'   // 5
				]);

				const alphaSorted = sortAttestedForms(hebrewForms, 'alpha', 'he');
				expect(alphaSorted.map((f) => f.form)).toEqual([
					'אֱלֹהִים',
					'אֵת',
					'בָּרָא',
					'בְּרֵאשִׁית'
				]);
			});

			it('safely handles empty or single-item lists', () => {
				expect(sortAttestedForms([])).toEqual([]);
				const single = [{ form: 'λόγος', count: 1, analyses: [] }];
				expect(sortAttestedForms(single, 'alpha')).toEqual(single);
			});
		});
	});
});
