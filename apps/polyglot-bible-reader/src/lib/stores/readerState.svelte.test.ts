import { describe, it, expect, vi } from 'vitest';
import { ReaderState, readerState } from './readerState.svelte';
import { highlightStore } from './highlightStore.svelte';
import * as dbClient from '$lib/services/dbClient';
import * as bibleDataLoader from '$lib/services/bibleDataLoader';

describe('findIncompatibleVersions', ()=>{
    it('check if finds ot versions (BHS, Brenton, LXX) when given nt (SBLGNT) version', ()=>{
        const rs = new ReaderState();
        const incomp = rs.findIncompatibleVersions('SBLGNT');
        expect(incomp.length).toEqual(2);
        expect(incomp.includes('BHS')).toBe(true);
        expect(incomp.includes('LXX')).toBe(true);

        rs.addColumn('Brenton', false);
        rs.addColumn('Vulgate', false);
        rs.addColumn('WEB', false);
        const incomp2 =  rs.findIncompatibleVersions('SBLGNT');
        expect(incomp2.length).toEqual(3);
        const toFind = ['BHS', 'Brenton', 'LXX'];
        const notToFind=['Vulgate', 'WEB'];
        toFind.forEach((v)=>{
            expect(incomp2.includes(v)).toBe(true);
        });

        notToFind.forEach((v)=>{
            expect(incomp2.includes(v)).toBe(false);
        })
    });


    it('check if finds only nt versions (SBLGNT) when given ot (LXX) version', ()=>{
        const rs = new ReaderState();
        ['SBLGNT', 'KJV'].forEach((v)=>rs.addColumn(v,false));
        
        const incomp = rs.findIncompatibleVersions('LXX');
        expect(incomp.length).toEqual(1);

        const notToFind = ['BHS', 'LXX', 'KJV'];
        const toFind=['SBLGNT'];
        toFind.forEach((v)=>{
            expect(incomp.includes(v)).toBe(true);
        });

        notToFind.forEach((v)=>{
            expect(incomp.includes(v)).toBe(false);
        });
    });

    it('check if finds nothing when checked against bogus or complete bible versions', ()=>{
        const rs = new ReaderState();
        ['SBLGNT', 'KJV'].forEach((v)=>rs.addColumn(v,false));
        
        const incomp1 = rs.findIncompatibleVersions('nothing');
        expect(incomp1.length).toEqual(0);
        
        const incomp = rs.findIncompatibleVersions('Vulgate');
        expect(incomp.length).toEqual(0);

    });
      


});



describe('ensureVisibleCompatibleWithSelectedVersion', ()=>{
    it('adjust versions (BHS, Brenton, LXX) when selecting nt (SBLGNT) version', async ()=>{
        const rs = new ReaderState();
        expect(rs.selectedBook).toBe('Gen');
        await rs.selectVersion('SBLGNT', false);
        rs.ensureVisibleCompatibleWithSelectedVersion(false);
    
        const toFind = ['SBLGNT'];
        const notToFind=['BHS', 'Brenton', 'LXX'];
        toFind.forEach((v)=>{
            expect(rs.visibleVersions.includes(v)).toBe(true);
        });

        notToFind.forEach((v)=>{
            expect(rs.visibleVersions.includes(v)).toBe(false);
        });

        // Automatically changes to an available NT book
        console.log('DEBUG: rs.versionGrid:', JSON.stringify(rs.versionGrid));
        console.log('DEBUG: rs.activeVersions:', JSON.stringify(rs.activeVersions));
        expect(rs.selectedBook).toBe('Matt');
        expect(rs.selectedChapter).toBe('1');
    });

});

				
//
describe('getGridRowColIdxOfVersion', ()=>{
    it('check getGridRowColIdxOfVersion', ()=>{
        const rs = new ReaderState();
        
        const rowCol = rs.getGridRowColIdxOfVersion('LXX');
        expect(rowCol[0]).toEqual(0);
        expect(rowCol[1]).toEqual(1);
    });

});

describe('realign cell', ()=>{
    it('try realigning cell automatically: rtl Vulate->ltr', async ()=>{
        const rs = new ReaderState();
        
        rs.updateCell(0,0,"Vulgate", false,false);
        expect(rs.getCellAlign(0,0)).toEqual("right");
        rs.realignCell(0,0);
        expect(rs.getCellAlign(0,0)).toEqual("left");
        rs.updateCell(0,0,"BHS", false,false);
        expect(rs.getCellAlign(0,0)).toEqual("left");
        rs.realignAll();
        expect(rs.getCellAlign(0,0)).toEqual("right");
        await rs.selectVersion('SBLGNT', false);
        expect(rs.versionGrid[0][0]).toEqual("KJV");
        
        expect(rs.gridAlignments[0][0]).toEqual("left");
    });

    it('aligns Peshitta right-to-left by default', async () => {
        const rs = new ReaderState();
        expect(rs.getDefaultAlign(0, 0, 'Peshitta')).toEqual('right');
        expect(rs.getDefaultAlign(0, 0, 'BHS')).toEqual('right');
        expect(rs.getDefaultAlign(0, 0, 'OpenGNT')).toEqual('left');
        expect(rs.getDefaultAlign(0, 0, 'Vulgate')).toEqual('left');

        rs.updateCell(0, 0, 'Peshitta', false, false);
        rs.realignCell(0, 0);
        expect(rs.getCellAlign(0, 0)).toEqual('right');
    });

    it('immediately loads Matt 1 verses without omitted state when switching to OpenGNT from landing state', async () => {
        vi.spyOn(dbClient, 'getBookChapters').mockResolvedValue([1, 2, 3]);
        vi.spyOn(dbClient, 'getChapterVerses').mockImplementation(async (book, chapter, versions) => {
            if (book === 'Matt' || book === 'MAT') {
                return [
                    {
                        base_cref_id: 1,
                        ord: 1001,
                        hierarchy: '1,1',
                        base_label: 'Matt 1:1',
                        version: 'KJV',
                        work_unit_id: 101,
                        verse_label: '1:1',
                        body: 'The book of the generation of Jesus Christ...',
                        words: []
                    },
                    {
                        base_cref_id: 1,
                        ord: 1001,
                        hierarchy: '1,1',
                        base_label: 'Matt 1:1',
                        version: 'OpenGNT',
                        work_unit_id: 201,
                        verse_label: '1:1',
                        body: 'Βίβλος γενέσεως Ἰησοῦ Χριστοῦ...',
                        words: []
                    }
                ];
            }
            return [];
        });

        const rs = new ReaderState();
        expect(rs.selectedVersion).toBe('BHS');
        expect(rs.selectedBook).toBe('Gen');
        expect(rs.selectedChapter).toBe('1');
        expect(rs.versionGrid).toEqual([['BHS', 'LXX']]);

        // Select OpenGNT with reload=true (default)
        await rs.selectVersion('OpenGNT');

        expect(rs.selectedVersion).toBe('OpenGNT');
        expect(rs.selectedBook).toBe('Matt');
        expect(rs.selectedChapter).toBe('1');
        expect(rs.versionGrid).toEqual([['KJV', 'OpenGNT']]);

        const opengntVerse = rs.getVerseData('1', 'OpenGNT');
        expect(opengntVerse.exists).toBe(true);
        expect(opengntVerse.omitted).toBe(false);
        expect((opengntVerse.verseData as any)?.body || opengntVerse.verseData?.text).toBe('Βίβλος γενέσεως Ἰησοῦ Χριστοῦ...');

        const kjvVerse = rs.getVerseData('1', 'KJV');
        expect(kjvVerse.exists).toBe(true);
        expect(kjvVerse.omitted).toBe(false);
    });

    it('inspectWord resolves Hebrew lemma gloss from database or token fallback', async () => {
        const rs = new ReaderState();
        vi.spyOn(dbClient, 'getLemma').mockResolvedValue({
            id: 1,
            corpus: 'bdb',
            lex_id: 1,
            lemma: 'רֵאשִׁית',
            gloss: 'beginning',
            pos: null,
            strongs: 'H7225',
            beta: '',
            plain: 'ראשית',
            total: 51
        });
        vi.spyOn(dbClient, 'getLexiconEntry').mockResolvedValue({
            id: 1,
            dictionary: 'bdb',
            strongs: 'H7225',
            headword: 'רֵאשִׁית',
            consonant_key: 'ראשית',
            transliteration: '',
            gloss: 'beginning',
            definition: 'beginning'
        } as any);

        await rs.inspectWord(
            {
                word: 'בְּרֵאשִׁית',
                normalized: 'בראשית',
                lemma: 'רֵאשִׁית',
                strongs: 'H7225',
                morph: 'Prep-b',
                gloss: 'beginning'
            },
            'BHS'
        );

        expect(rs.showLemmaModal).toBe(true);
        expect(rs.activeWord).toBeDefined();
        expect(rs.activeWord?.lemma).toBe('רֵאשִׁית');
        expect(rs.activeWord?.gloss).toBe('beginning');
        expect(rs.activeWord?.strongs).toBe('H7225');
    });

    it('inspectWord falls back to token gloss when lexData gloss is empty', async () => {
        const rs = new ReaderState();
        vi.spyOn(dbClient, 'getLemma').mockResolvedValue({
            id: 2,
            corpus: 'bdb',
            lex_id: 2,
            lemma: 'אָדָם',
            gloss: '',
            pos: null,
            strongs: 'H120',
            beta: '',
            plain: 'אדם',
            total: 562
        });
        vi.spyOn(dbClient, 'getLexiconEntry').mockResolvedValue(null);

        await rs.inspectWord(
            {
                word: 'אָדָם',
                normalized: 'אדם',
                lemma: 'אָדָם',
                strongs: 'H120',
                morph: 'N-ms',
                gloss: 'human, mankind'
            },
            'BHS'
        );

        expect(rs.showLemmaModal).toBe(true);
        expect(rs.activeWord).toBeDefined();
        expect(rs.activeWord?.gloss).toBe('human, mankind');
    });

    it('inspectWord resolves Syriac word with workId 8, cleaned lemma, and sedra dictionary', async () => {
        const rs = new ReaderState();
        const countSpy = vi.spyOn(dbClient, 'getLemmaTotalCount').mockResolvedValue(45);

        await rs.inspectWord(
            {
                word: 'ܒܪܳܐ.',
                normalized: 'ܒܪܳܐ',
                lemma: 'ܒܪܳܐ',
                morph: ''
            },
            'Peshitta'
        );

        expect(rs.showLemmaModal).toBe(true);
        expect(rs.activeWord).toBeDefined();
        expect(rs.activeWord?.work_id).toBe(8);
        expect(rs.activeWord?.corpus_id).toBe('peshitta');
        expect(rs.activeWord?.corpus).toBe('peshitta');
        expect(rs.activeWord?.dictionary).toBe('sedra');
        expect(rs.activeWord?.lemma).toBe('ܒܪܐ');
        expect(countSpy).toHaveBeenCalledWith('peshitta', 'ܒܪܐ', undefined);
        expect(rs.activeWord?.total_count).toBe(45);
    });

    it('inspectWord uses lemma for lexicon lookup and falls back to normalized surface form for total count', async () => {
        const rs = new ReaderState();
        const getLemmaSpy = vi.spyOn(dbClient, 'getLemma').mockResolvedValue(null);
        const getLexSpy = vi.spyOn(dbClient, 'getLexiconEntry').mockResolvedValue(null);
        const countSpy = vi.spyOn(dbClient, 'getLemmaTotalCount')
            .mockResolvedValueOnce(0)
            .mockResolvedValueOnce(1);

        await rs.inspectWord(
            {
                word: 'ἐξεκρέματο',
                normalized: 'ἐξεκρέματο',
                lemma: 'ἐκκρέμαμαι',
                strongs: '',
                morph: 'V- 3AMI-S--'
            },
            'SBLGNT'
        );

        expect(getLemmaSpy).toHaveBeenCalledWith('sblgnt', 'ἐκκρέμαμαι', '');
        expect(getLexSpy).toHaveBeenCalledWith('lsj', 'ἐκκρέμαμαι', '');
        expect(countSpy).toHaveBeenNthCalledWith(1, 'sblgnt', 'ἐκκρέμαμαι', '');
        expect(countSpy).toHaveBeenNthCalledWith(2, 'sblgnt', 'ἐξεκρέματο', '');
        expect(rs.activeWord?.lemma).toBe('ἐκκρέμαμαι');
        expect(rs.activeWord?.total_count).toBe(1);
    });

    it('inspectWord preserves wordObj.gloss over stale lexicon_entries gloss', async () => {
        const rs = new ReaderState();
        vi.spyOn(dbClient, 'getLemma').mockResolvedValue({
            id: 8,
            lexeme_id: 8,
            corpus: 'bdb',
            lex_id: 8,
            lemma: 'אֶ֫רֶץ',
            gloss: 'destruction',
            pos: null,
            strongs: 'H776',
            beta: '',
            plain: 'ארץ',
            total: 0
        });
        vi.spyOn(dbClient, 'getLexiconEntry').mockResolvedValue(null);
        vi.spyOn(dbClient, 'getLemmaTotalCount').mockResolvedValue(2504);

        await rs.inspectWord(
            {
                word: 'הָאָֽרֶץ',
                normalized: 'ארץ',
                lemma: 'אֶרֶץ',
                gloss: 'earth',
                strongs: 'H776',
                morph: '4c.subs.u.sg.a'
            },
            'BHS'
        );

        expect(rs.activeWord?.gloss).toBe('earth');
    });

    it('immediately activates selected version, closes dropdown, and sets loading state before async lookup resolves', async () => {
        let resolveChapters: (val: any) => void;
        let resolveVerses: (val: any) => void;
        const pendingChapters = new Promise((resolve) => {
            resolveChapters = resolve;
        });
        const pendingVerses = new Promise((resolve) => {
            resolveVerses = resolve;
        });

        vi.spyOn(dbClient, 'getBookChapters').mockImplementation(() => pendingChapters as any);
        vi.spyOn(dbClient, 'getChapterVerses').mockImplementation(() => pendingVerses as any);

        const rs = new ReaderState();
        rs.versionDropdownOpen = true;

        // Kick off selectVersion without awaiting immediately
        const selectPromise = rs.selectVersion('Vulgate');

        // Immediately after invocation:
        expect(rs.selectedVersion).toBe('Vulgate');
        expect(rs.versionDropdownOpen).toBe(false);
        expect(rs.isLoading).toBe(true);
        expect(rs.loadingMessage).toBe('Loading Vulgate...');

        // Now resolve the async calls
        resolveChapters!([1, 2]);
        resolveVerses!([]);
        await selectPromise;

        expect(rs.isLoading).toBe(false);
        expect(rs.loadingMessage).toBe('Loading Book and Chapter...');
    });

    it('normalizes book identifiers in selectBook (e.g. 2PE -> 2_Pet in OpenGNT)', async () => {
        const rs = new ReaderState();
        await rs.selectVersion('OpenGNT', false);

        // USFM code '2PE'
        const ok1 = await rs.selectBook('2PE', false);
        expect(ok1).toBe(true);
        expect(rs.selectedBook).toBe('2_Pet');

        // Full title '2 Peter'
        const ok2 = await rs.selectBook('2 Peter', false);
        expect(ok2).toBe(true);
        expect(rs.selectedBook).toBe('2_Pet');

        // Version-specific book naming: ECC -> Qoh in BHS vs Eccl in KJV
        await rs.selectVersion('BHS', false);
        const okBhs = await rs.selectBook('ECC', false);
        expect(okBhs).toBe(true);
        expect(rs.selectedBook).toBe('Qoh');

        await rs.selectVersion('KJV', false);
        const okKjv = await rs.selectBook('ECC', false);
        expect(okKjv).toBe(true);
        expect(rs.selectedBook).toBe('Eccl');
    });

    it('smoothly navigates to reference using navigateToReference without double-loading', async () => {
        const rs = new ReaderState();
        await rs.selectVersion('OpenGNT', false);

        const ok = await rs.navigateToReference('2PE', '2', '15');
        expect(ok).toBe(true);
        expect(rs.selectedBook).toBe('2_Pet');
        expect(rs.selectedChapter).toBe('2');
    });

    it('defaults Sirach to Chapter 0 in LXX and Chapter 1 in Vulgate/KJV without falsy coercion', async () => {
        const rs = new ReaderState();

        // In LXX, Sirach begins at Chapter 0 (Prologue)
        await rs.selectVersion('LXX', false);
        const okLxx = await rs.selectBook('Sir', false);
        expect(okLxx).toBe(true);
        expect(rs.selectedChapter).toBe('0');
        expect(rs.availableChapters[0]).toBe(0);

        // Switching primary version to Vulgate (which lacks Chapter 0) safely resets to Chapter 1
        await rs.selectVersion('Vulgate', false);
        expect(rs.selectedBook).toBe('Sir');
        expect(rs.selectedChapter).toBe('1');
        expect(rs.availableChapters[0]).toBe(1);

        // In KJV, Sirach begins at Chapter 1
        await rs.selectVersion('KJV', false);
        await rs.selectBook('Sir', false);
        expect(rs.selectedChapter).toBe('1');
        expect(rs.availableChapters[0]).toBe(1);
    });

    it('preserves Chapter 0 when loading chapter data and utilizes LRU cache on repeat loads', async () => {
        const mockVerses = Array.from({ length: 36 }, (_, i) => ({
            id: i + 1,
            work_unit_id: `sir_0_${i + 1}`,
            ord: i + 1,
            hierarchy: `0,${i + 1}`,
            body: `Verse ${i + 1} text`,
            version: 'LXX',
            native_citation: `0:${i + 1}`
        }));

        const mockLoadResult: bibleDataLoader.ChapterDataResult = {
            verses: mockVerses as any,
            verseKeys: mockVerses.map((_, i) => String(i + 1)),
            chapterDataByVerse: Object.fromEntries(
                mockVerses.map((_, i) => [
                    String(i + 1),
                    {
                        LXX: {
                            exists: true,
                            omitted: false,
                            label: `0:${i + 1}`,
                            verseData: { text: `Verse ${i + 1} text` }
                        }
                    }
                ])
            )
        };

        const loadDbSpy = vi.spyOn(bibleDataLoader, 'loadChapterFromDb').mockResolvedValue(mockLoadResult);

        const rs = new ReaderState();
        await rs.selectVersion('LXX', false);
        await rs.selectBook('Sir', false);

        expect(rs.selectedChapter).toBe('0');

        // First load from DB
        await rs.loadCurrentChapter(false);

        expect(rs.selectedChapter).toBe('0');
        expect(loadDbSpy).toHaveBeenCalledTimes(1);
        // Verify chapNum passed to loadChapterFromDb was 0, not coerced to 1
        expect(loadDbSpy).toHaveBeenCalledWith('Sir', 0, rs.activeVersions, 'LXX');
        expect(rs.chapterVerseKeys).toHaveLength(36);

        // Repeat load should be served directly from LRU cache without hitting loadChapterFromDb
        await rs.loadCurrentChapter(false);
        expect(loadDbSpy).toHaveBeenCalledTimes(1);
        expect(rs.chapterVerseKeys).toHaveLength(36);
        expect(rs.selectedChapter).toBe('0');
    });

    it('nextChapter and prevChapter navigate chapters and respect book boundaries', async () => {
        const rs = new ReaderState();
        await rs.selectVersion('BHS', false);
        await rs.selectBook('Gen', false);

        const firstCh = String(rs.availableChapters[0]);
        const lastCh = String(rs.availableChapters[rs.availableChapters.length - 1]);

        rs.selectedChapter = firstCh;
        // At first chapter, prevChapter does nothing
        const prevAtFirst = await rs.prevChapter();
        expect(prevAtFirst).toBe(false);
        expect(rs.selectedChapter).toBe(firstCh);

        // From first, nextChapter moves to next chapter
        const selectChapterSpy = vi.spyOn(rs, 'selectChapter');
        await rs.nextChapter();
        expect(selectChapterSpy).toHaveBeenCalledWith('2');

        // At last chapter, nextChapter does nothing
        rs.selectedChapter = lastCh;
        selectChapterSpy.mockClear();
        const nextAtLast = await rs.nextChapter();
        expect(nextAtLast).toBe(false);
        expect(rs.selectedChapter).toBe(lastCh);

        // From last chapter, prevChapter moves to previous chapter
        const prevChExpected = String(rs.availableChapters[rs.availableChapters.length - 2]);
        await rs.prevChapter();
        expect(selectChapterSpy).toHaveBeenCalledWith(prevChExpected);
    });

    describe('generatePageStateURL', () => {
        it('generates URL without highlights parameter when no highlights are active', () => {
            highlightStore.clearAll();
            const rs = new ReaderState();
            rs.selectedVersion = 'BHS';
            rs.selectedBook = 'Gen';
            rs.selectedChapter = '1';

            const url = rs.generatePageStateURL('3');
            expect(url).toContain('version=BHS');
            expect(url).toContain('book=Gen');
            expect(url).toContain('chapter=1');
            expect(url).toContain('verse=3');
            expect(url).not.toContain('highlights=');
        });

        it('generates URL with highlights parameter when highlights exist', () => {
            highlightStore.clearAll();
            highlightStore.addLemma('λόγος', 'G3056', 'greek', 0);
            const rs = new ReaderState();
            rs.selectedVersion = 'OpenGNT';
            rs.selectedBook = 'JHN';
            rs.selectedChapter = '1';

            const url = rs.generatePageStateURL('1');
            expect(url).toContain('highlights=');
            const parsed = new URL(url, 'http://localhost');
            expect(parsed.searchParams.get('highlights')).toBe('λόγος:0:G3056');
            highlightStore.clearAll();
        });
    });

    describe('custom biblical reference mode', () => {
        it('stops and returns verification issues without changing viewMode when verification fails', async () => {
            vi.spyOn(dbClient, 'getChapterVerses').mockResolvedValue([]);
            const rs = new ReaderState();
            rs.selectedVersion = 'BHS';
            rs.viewMode = 'chapter';
            rs.customRefsModalOpen = true;

            const res = await rs.loadCustomRefs('John 1:1', true);
            expect(res.ok).toBe(false);
            expect(res.validation?.isValid).toBe(false);
            expect(res.validation?.issues[0].kind).toBe('book');
            expect(rs.viewMode).toBe('chapter');
            expect(rs.customRefsModalOpen).toBe(true);
            expect(rs.isLoading).toBe(false);
        });

        it('keeps isLoading active during selectVersion(..., false) and sets isLoading before custom ref verification', async () => {
            const rs = new ReaderState();
            rs.isLoading = true;
            await rs.selectVersion('OpenGNT', false);
            expect(rs.isLoading).toBe(true);

            vi.spyOn(dbClient, 'getChapterVerses').mockResolvedValue([
                {
                    base_cref_id: 1,
                    ord: 1,
                    hierarchy: '19,47',
                    base_label: 'Luke 19:47',
                    version: 'OpenGNT',
                    work_unit_id: 1,
                    verse_label: '19:47',
                    native_citation: 'Luke 19:47',
                    body: 'καὶ ἦν διδάσκων'
                }
            ]);

            const promise = rs.loadCustomRefs('Luke 19:47', true);
            expect(rs.isLoading).toBe(true);
            expect(rs.loadingMessage).toBe('Loading custom references...');

            const res = await promise;
            expect(res.ok).toBe(true);
            expect(rs.isLoading).toBe(false);
        });

        it('loads custom references, sets viewMode to custom, and emits refs URL parameter', async () => {
            vi.spyOn(dbClient, 'getChapterVerses').mockResolvedValue([
                {
                    base_cref_id: 1,
                    ord: 1,
                    hierarchy: '1,1',
                    base_label: 'Gen 1:1',
                    version: 'BHS',
                    work_unit_id: 1,
                    verse_label: '1:1',
                    native_citation: 'Gen 1:1',
                    body: 'בְּרֵאשִׁית'
                }
            ]);

            const rs = new ReaderState();
            rs.selectedVersion = 'BHS';
            rs.versionGrid = [['BHS', 'LXX']];
            rs.customRefsModalOpen = true;

            const res = await rs.loadCustomRefs('Gen 1:1', true);
            expect(res.ok).toBe(true);
            expect(rs.viewMode).toBe('custom');
            expect(rs.customRefsModalOpen).toBe(false);
            expect(rs.verseKeys).toEqual(['GEN-1-1']);

            const url = rs.generatePageStateURL();
            const parsed = new URL(url, 'http://localhost');
            expect(parsed.searchParams.get('refs')).toBe('Gen 1:1');
            expect(parsed.searchParams.has('book')).toBe(false);

            await rs.exitCustomRefsMode();
            expect(rs.viewMode).toBe('chapter');
        });
    });

    describe('transposeGrid and customGridPresets', () => {
        it('transposes versionGrid, gridAlignments, and gridFontScales', () => {
            const rs = new ReaderState();
            rs.versionGrid = [
                ['BHS', 'LXX', 'Vulgate'],
                ['WEB', 'Brenton', 'Douay']
            ];
            rs.gridAlignments = [
                ['right', 'left', 'left'],
                ['left', 'left', 'left']
            ];
            rs.gridFontScales = [
                [1.1, 1.0, 0.9],
                [1.0, 0.95, 0.85]
            ];

            rs.transposeGrid();

            expect(rs.versionGrid).toEqual([
                ['BHS', 'WEB'],
                ['LXX', 'Brenton'],
                ['Vulgate', 'Douay']
            ]);
            expect(rs.gridAlignments).toEqual([
                ['right', 'left'],
                ['left', 'left'],
                ['left', 'left']
            ]);
            expect(rs.gridFontScales).toEqual([
                [1.1, 1.0],
                [1.0, 0.95],
                [0.9, 0.85]
            ]);
        });

        it('saves and deletes custom grid presets with inferred testament', () => {
            const rs = new ReaderState();
            rs.versionGrid = [
                ['BHS', 'LXX'],
                ['WEB', 'Brenton']
            ];

            expect(rs.saveCustomGridPreset('   ')).toBe(false);
            expect(rs.saveCustomGridPreset('My OT Grid')).toBe(true);
            expect(rs.customGridPresets.some((p) => p.name === 'My OT Grid' && p.testament === 'ot')).toBe(true);

            rs.deleteCustomGridPreset('My OT Grid');
            expect(rs.customGridPresets.some((p) => p.name === 'My OT Grid')).toBe(false);
        });
    });

    describe('Stage 1: clearCell, swapCells, and blank-cell URL compatibility', () => {
        it('clearCell sets a cell to null, resets its scale/align, and prevents clearing the last cell', () => {
            const rs = new ReaderState();
            rs.versionGrid = [['BHS', 'LXX']];
            rs.gridAlignments = [['right', 'left']];
            rs.gridFontScales = [[1.2, 0.9]];

            expect(rs.clearCell(0, 1)).toBe(true);
            expect(rs.versionGrid).toEqual([['BHS', null]]);
            expect(rs.visibleVersions).toEqual(['BHS']);
            expect(rs.nonBlankCellCount).toBe(1);
            expect(rs.getCellFontScale(0, 1)).toBe(1);

            // Cannot clear the last remaining non-blank cell
            expect(rs.clearCell(0, 0)).toBe(false);
            expect(rs.versionGrid).toEqual([['BHS', null]]);

            // Can re-populate a blank cell
            rs.updateCell(0, 1, 'WEB', true, false);
            expect(rs.versionGrid).toEqual([['BHS', 'WEB']]);
            expect(rs.visibleVersions).toEqual(['BHS', 'WEB']);
        });

        it('swapCells swaps horizontally, vertically, and with blank cells while preserving alignment and scale', () => {
            const rs = new ReaderState();
            rs.versionGrid = [
                ['BHS', 'LXX'],
                ['WEB', null]
            ];
            rs.gridAlignments = [
                ['right', 'left'],
                ['left', null]
            ];
            rs.gridFontScales = [
                [1.25, 0.9],
                [1.0, 1.0]
            ];

            // Horizontal swap
            expect(rs.swapCells(0, 0, 0, 1)).toBe(true);
            expect(rs.versionGrid[0]).toEqual(['LXX', 'BHS']);
            expect(rs.gridAlignments[0]).toEqual(['left', 'right']);
            expect(rs.gridFontScales[0]).toEqual([0.9, 1.25]);

            // Vertical swap with a blank cell
            expect(rs.swapCells(0, 1, 1, 1)).toBe(true);
            expect(rs.versionGrid).toEqual([
                ['LXX', null],
                ['WEB', 'BHS']
            ]);
            expect(rs.gridAlignments).toEqual([
                ['left', null],
                ['left', 'right']
            ]);
            expect(rs.gridFontScales).toEqual([
                [0.9, 1.0],
                [1.0, 1.25]
            ]);

            // Out-of-bounds swap returns false
            expect(rs.swapCells(0, 0, 5, 5)).toBe(false);
        });

        it('preserves blank cells in setDisplayGrid and round-trips via generatePageStateURL', async () => {
            const rs = new ReaderState();
            const changed = await rs.setDisplayGrid([['BHS', ''], ['WEB', 'KJV']], false, true);
            expect(changed).toBe(true);
            expect(rs.versionGrid).toEqual([
                ['BHS', null],
                ['WEB', 'KJV']
            ]);

            const url = rs.generatePageStateURL('1', false);
            const parsed = new URL(url, 'https://example.com');
            expect(parsed.searchParams.get('grid')).toBe('BHS,|WEB,KJV');

            // Legacy non-blank URL still works identically
            const changedLegacy = await rs.setDisplayGrid([['BHS', 'LXX'], ['WEB', 'Brenton']], false, true);
            expect(changedLegacy).toBe(true);
            const legacyParsed = new URL(rs.generatePageStateURL('1', false), 'https://example.com');
            expect(legacyParsed.searchParams.get('grid')).toBe('BHS,LXX|WEB,Brenton');
        });
    });

    describe('Stage 2: cell spanning (setCellSpan, splitCell, transpose, remove, and ~CxR URLs)', () => {
        it('setCellSpan expands across columns/rows and splitCell restores 1x1 blank slots', () => {
            const rs = new ReaderState();
            rs.versionGrid = [
                ['BHS', 'LXX'],
                ['WEB', 'Brenton']
            ];
            rs.gridAlignments = [
                ['right', 'left'],
                ['left', 'left']
            ];
            rs.gridFontScales = [
                [1.0, 1.0],
                [1.0, 1.0]
            ];

            expect(rs.setCellSpan(0, 0, 1, 2)).toBe(true);
            expect(rs.gridCells).toEqual([
                { id: '0-0', version: 'BHS', row: 0, col: 0, rowSpan: 1, colSpan: 2 },
                { id: '1-0', version: 'WEB', row: 1, col: 0, rowSpan: 1, colSpan: 1 },
                { id: '1-1', version: 'Brenton', row: 1, col: 1, rowSpan: 1, colSpan: 1 }
            ]);
            expect(rs.visibleVersions).toEqual(['BHS', 'WEB', 'Brenton']);

            expect(rs.splitCell(0, 0)).toBe(true);
            expect(rs.gridCells).toEqual([
                { id: '0-0', version: 'BHS', row: 0, col: 0, rowSpan: 1, colSpan: 1 },
                { id: '0-1', version: null, row: 0, col: 1, rowSpan: 1, colSpan: 1 },
                { id: '1-0', version: 'WEB', row: 1, col: 0, rowSpan: 1, colSpan: 1 },
                { id: '1-1', version: 'Brenton', row: 1, col: 1, rowSpan: 1, colSpan: 1 }
            ]);
        });

        it('prevents a blank cell from spanning over the last remaining version', () => {
            const rs = new ReaderState();
            rs.versionGrid = [[null, 'LXX']];
            expect(rs.setCellSpan(0, 0, 1, 2)).toBe(false);
            expect(rs.versionGrid).toEqual([[null, 'LXX']]);
        });

        it('transposes spans and updates spans on removeColumn / removeRow', () => {
            const rs = new ReaderState();
            rs.versionGrid = [
                ['BHS', 'LXX', 'Vulgate'],
                ['WEB', 'Brenton', 'Douay']
            ];
            rs.gridAlignments = [
                ['right', 'left', 'left'],
                ['left', 'left', 'left']
            ];
            rs.gridFontScales = [
                [1.0, 1.0, 1.0],
                [1.0, 1.0, 1.0]
            ];

            expect(rs.setCellSpan(0, 0, 1, 2)).toBe(true);
            rs.transposeGrid();
            expect(rs.gridRows).toBe(3);
            expect(rs.gridCols).toBe(2);
            expect(rs.gridCells.find((c) => c.id === '0-0')).toEqual({
                id: '0-0',
                version: 'BHS',
                row: 0,
                col: 0,
                rowSpan: 2,
                colSpan: 1
            });

            // Removing row 1 shrinks the 2x1 span back to 1x1
            rs.removeRow(1);
            expect(rs.gridRows).toBe(2);
            expect(rs.gridCells.find((c) => c.id === '0-0')).toEqual({
                id: '0-0',
                version: 'BHS',
                row: 0,
                col: 0,
                rowSpan: 1,
                colSpan: 1
            });
        });

        it('parses and serializes spanned ~CxR and * URLs and clamps out-of-bounds spans', async () => {
            const rs = new ReaderState();
            const ok = await rs.setDisplayGrid([['BHS~2x1', '*'], ['WEB', 'KJV']], false, true);
            expect(ok).toBe(true);
            expect(rs.gridCells).toEqual([
                { id: '0-0', version: 'BHS', row: 0, col: 0, rowSpan: 1, colSpan: 2 },
                { id: '1-0', version: 'WEB', row: 1, col: 0, rowSpan: 1, colSpan: 1 },
                { id: '1-1', version: 'KJV', row: 1, col: 1, rowSpan: 1, colSpan: 1 }
            ]);

            const parsed = new URL(rs.generatePageStateURL('1', false), 'https://example.com');
            expect(parsed.searchParams.get('grid')).toBe('BHS~2x1,*|WEB,KJV');

            // Out-of-bounds span clamps to grid dimensions
            await rs.setDisplayGrid([['BHS~99x99', 'LXX'], ['WEB', 'KJV']], false, true);
            expect(rs.gridCells).toEqual([
                { id: '0-0', version: 'BHS', row: 0, col: 0, rowSpan: 2, colSpan: 2 }
            ]);
        });

        it('toggleCellAlign cycles through left -> center -> right -> left', () => {
            const rs = new ReaderState();
            rs.versionGrid = [['BHS', 'LXX']];
            rs.gridAlignments = [['right', 'left']];

            expect(rs.getCellAlign(0, 1)).toBe('left');
            rs.toggleCellAlign(0, 1);
            expect(rs.getCellAlign(0, 1)).toBe('center');
            rs.toggleCellAlign(0, 1);
            expect(rs.getCellAlign(0, 1)).toBe('right');
            rs.toggleCellAlign(0, 1);
            expect(rs.getCellAlign(0, 1)).toBe('left');
        });

        it('parses and serializes per-cell alignment suffixes (.l, .c, .r) in URLs and presets', async () => {
            const rs = new ReaderState();
            const ok = await rs.setDisplayGrid([['BHS~2x1.c', '*'], ['WEB.r', 'KJV']], false, true);
            expect(ok).toBe(true);
            expect(rs.getCellAlign(0, 0)).toBe('center');
            expect(rs.getCellAlign(1, 0)).toBe('right');
            expect(rs.getCellAlign(1, 1)).toBe('left'); // default for KJV

            const parsed = new URL(rs.generatePageStateURL('1', false), 'https://example.com');
            expect(parsed.searchParams.get('grid')).toBe('BHS~2x1.c,*|WEB.r,KJV');

            // Verify reload=true does not overwrite parsed alignments via reloadActiveView -> realignAll
            const okReload = await rs.setDisplayGrid([['BHS', 'LXX'], ['Vulgate~2x1.c', '*']], true, true);
            expect(okReload).toBe(true);
            expect(rs.getCellAlign(1, 0)).toBe('center');
        });

        it('setCellRect supports expanding left/up and shrinking from the left/top edge', () => {
            const rs = new ReaderState();
            rs.versionGrid = [
                ['BHS', 'LXX'],
                ['WEB', 'KJV']
            ];
            rs.gridAlignments = [
                ['right', 'left'],
                ['left', 'left']
            ];
            rs.gridFontScales = [
                [1.0, 1.2],
                [1.0, 1.0]
            ];

            // Expand LXX (0, 1) leftward onto (0, 0)
            expect(rs.setCellRect(0, 1, 0, 0, 1, 2)).toBe(true);
            expect(rs.gridCells).toEqual([
                { id: '0-0', version: 'LXX', row: 0, col: 0, rowSpan: 1, colSpan: 2 },
                { id: '1-0', version: 'WEB', row: 1, col: 0, rowSpan: 1, colSpan: 1 },
                { id: '1-1', version: 'KJV', row: 1, col: 1, rowSpan: 1, colSpan: 1 }
            ]);
            expect(rs.getCellFontScale(0, 0)).toBe(1.2);

            // Shrink from the left edge back to col 1
            expect(rs.setCellRect(0, 0, 0, 1, 1, 1)).toBe(true);
            expect(rs.gridCells).toEqual([
                { id: '0-0', version: null, row: 0, col: 0, rowSpan: 1, colSpan: 1 },
                { id: '0-1', version: 'LXX', row: 0, col: 1, rowSpan: 1, colSpan: 1 },
                { id: '1-0', version: 'WEB', row: 1, col: 0, rowSpan: 1, colSpan: 1 },
                { id: '1-1', version: 'KJV', row: 1, col: 1, rowSpan: 1, colSpan: 1 }
            ]);
            expect(rs.getCellFontScale(0, 1)).toBe(1.2);
        });
    });
});