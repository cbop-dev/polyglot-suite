<script>
	import { onMount } from 'svelte';
	import { LexQuery, LexQueryFilter } from '$lib/components/LexQuery.svelte.js';
	import LemmaInfo from '$lib/components/LemmaInfo.svelte';
	import * as StringUtils from '$lib/utils/string-utils.js';

	import { VocabDataset, TfDataset } from '$lib/data/VocabDataset.js';
	import { VocabEngine, TF } from '$lib/engine/VocabEngine.js';
	import { Lexeme } from '$lib/Lexeme.js';
	import { Button, Modal, Modal2, SearchBox } from '@polyglot/ui';
	import LexFilterInput from '$lib/components/LexFilterInput.svelte';
	import { LexRefQueries } from '$lib/LexRefQueries.svelte';
	import { getLanguageFontClass } from '@polyglot/ancient-languages';
	/**
	 * @typedef LexSearchProps
	 * @property {TfDataset} tfData
	 * @property {string} [initialLemma]
	 * @property {string|number} [initialId]
	 */
	/**
	 * @type {LexSearchProps} props
	 */
	let { tfData, initialLemma = '', initialId = '' } = $props();

	let lang = $derived(tfData?.lang || 'greek');
	let langFontClass = $derived(getLanguageFontClass(lang, tfData?.dbAbbrev));
	let hasGlosses = $derived(Array.isArray(tfData?.lexemes?.gloss) && tfData.lexemes.gloss.length > 0);
	let searchEnglishGloss = $state(false);
	let caseSensitive = $state(true);
	let lexFilterInputComp = $state();
	/**
	 * @type {number[]} matchedIndexes
	 */
	let bestMatchedIndexes = $state([]);

	/**
	 * @type {number[]} matchedIndexes
	 */
	let otherMatchedIndexes = $state([]);

	let selectedLexeme = $state();
	let showModal = $state(false);

	/**
	 *
	 * @param {string} beta
	 * @returns {Object[]}
	 */

	/**
	 *
	 * @param {number} id
	 */
	async function selectLemma(id) {
		selectedLexeme = id;
		fetchLemma();
	}
	async function fetchLemma() {
		let id = Number(selectedLexeme);
		//console.debug("fetching lemma " + id);
		showModal = true;
		let lemma = new Lexeme();

		if (id >= 0) {
			queryReady = false;
			await VocabEngine.fetchLexInfo(id, lemma, tfData);
			if (lemma.id == id) {
				foundLemma = lemma;
				lexRefsQueries.checkGetLemmaRefs(lemma);
				queryReady = true;
			} else {
				// didn't work
			}
		} else {
			null;
		}
	}
	let queryReady = $state(false);
	/**
	 * @type {Lexeme} foundLemma
	 */
	let foundLemma = $state(new Lexeme());
	let lexRefsQueries = $derived(new LexRefQueries(tfData));
	/**
	 *
	 * @param {string} input
	 * @returns {string[]}
	 */
	function betaFilter(input) {
		input = input
			.trim()
			.toLowerCase()
			.replace('w', 'o')
			.replace(/[^a-z]/g, '');
		return [input, input.replace('h', 'e')];
	}

	let filter = new LexQueryFilter();

	onMount(() => {
		if (initialId && tfData?.lexemes) {
			const idNum = Number(initialId);
			const ids = tfData.lexemes.id || [];
			if (!isNaN(idNum) && ids.includes(idNum)) {
				selectLemma(idNum);
				return;
			}
		}

		if (initialLemma && tfData?.lexemes) {
			const langKeys = tfData.lexemes[tfData.lang] || [];
			
			const plainKeys = tfData.lexemes.plain || [];
			const ids = tfData.lexemes.id || [];
			const normLemma =  initialLemma.normalize('NFC');
			let foundIdx = langKeys.findIndex((k) => k === normLemma || k === initialLemma);
			if (foundIdx === -1) {
				const plainInput = initialLemma.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    			foundIdx = plainKeys.findIndex((k) => k.toLowerCase() === plainInput);
			}
			if (foundIdx !== -1 && ids[foundIdx] !== undefined) {
				selectLemma(ids[foundIdx]);
			}
		}
	});
</script>

<hr class="thick" />
<div class="block items-center text-center">
	<h1>Lookup {tfData.name} Lexemes</h1>
	<hr class="thick" />
	<h2>Search for a Lexeme:</h2>

	{#if hasGlosses}
		<div class="mb-2">
			<label class="inline-flex items-center gap-2 cursor-pointer text-sm select-none">
				<input
					type="checkbox"
					bind:checked={searchEnglishGloss}
					onchange={() => {
						caseSensitive = !searchEnglishGloss;
						lexFilterInputComp?.clear();
						bestMatchedIndexes = [];
						otherMatchedIndexes = [];
					}}
					class="checkbox checkbox-sm"
				/>
				<span>Search English glosses</span>
			</label>
		</div>
	{/if}

	<LexFilterInput
		bind:this={lexFilterInputComp}
		lang={tfData.lang}
		englishMode={searchEnglishGloss}
		labelText={searchEnglishGloss
			? `Type an English gloss to find matching ${StringUtils.capitalize(lang)} lexemes:`
			: undefined}
		filter={(input) => {}}
		itemsList={searchEnglishGloss ? tfData.lexemes.gloss : tfData.lexemes.plain}
		bind:bestMatches={bestMatchedIndexes}
		bind:otherMatches={otherMatchedIndexes}
		tooltip={searchEnglishGloss
			? 'Enter English words to match lexeme glosses (case-insensitive).'
			: `Enter (case-sensitive) Latin characters, which will convert automatically to ${StringUtils.capitalize(lang)}!`}
		bind:casesensitive={caseSensitive}
	/>
</div>
<hr class="m-2" />

<div>
	{#if bestMatchedIndexes.length > 0 || otherMatchedIndexes.length > 0}
		<div>
			{#if bestMatchedIndexes.length > 0}
				<h2>Best Matches:</h2>
				{#each bestMatchedIndexes as key}
					<div class="lex-div" title={tfData.lexemes.gloss?.[key] || ''}>
						<Button
							buttonText={tfData.lexemes[tfData.lang][key]}
							toggled={() => {
								selectLemma(tfData.lexemes.id[key]);
							}}
							textSize="text-2xl "
							buttonColors="btn-lemma"
							style="font-bold {langFontClass} "
						/>
						{#if searchEnglishGloss && tfData.lexemes.gloss?.[key]}
							<div class="text-xs opacity-70 max-w-[160px] truncate">{tfData.lexemes.gloss[key]}</div>
						{/if}
					</div>
				{/each}
			{/if}

			{#if otherMatchedIndexes.length > 0}
				{#if bestMatchedIndexes.length > 0}<hr />{/if}
				<h2>
					{#if bestMatchedIndexes.length > 0}Other{/if} Matches:
				</h2>
				{#each otherMatchedIndexes as key}
					<div class="lex-div" title={tfData.lexemes.gloss?.[key] || ''}>
						<Button
							buttonText={tfData.lexemes[tfData.lang][key]}
							toggled={() => {
								selectLemma(tfData.lexemes.id[key]);
							}}
							textSize="text-2xl "
							buttonColors="btn-lemma"
							style="font-bold {langFontClass} "
						/>
						{#if searchEnglishGloss && tfData.lexemes.gloss?.[key]}
							<div class="text-xs opacity-70 max-w-[160px] truncate">{tfData.lexemes.gloss[key]}</div>
						{/if}
					</div>
				{/each}
			{/if}
		</div>
	{:else}
		Type some text above to search for {StringUtils.capitalize(lang)} words.
	{/if}
</div>
<Modal2 bind:showModal title="{StringUtils.capitalize(lang)} Lemma Details">
	{#if queryReady == true && foundLemma.id >= 0 && lexRefsQueries.corpusRefsQueries[foundLemma.id].ready}
		<LemmaInfo
			{tfData}
			lemma={foundLemma}
			corpusRefsQuery={lexRefsQueries.corpusRefsQueries[foundLemma.id]}
		/>
	{:else}
		<span class="inline-flex items-center gap-2">Retreiving Lemma information...<span class="inline-block animate-spin rounded-full h-4 w-4 border-2 border-rule border-t-transparent align-middle" aria-label="Loading"></span></span>
	{/if}
</Modal2>

<style>
	@reference "tailwindcss";
	h1,
	h2,
	input,
	p,
	select,
	div {
		@apply items-center self-center text-center;
	}

	h1,
	h2 {
		@apply break-after-all break-after-column;
	}
	hr.thick {
		@apply mb-2 border-b-2 border-b-black;
	}
	.lex-div {
		display: inline-block;
		margin: 0.25rem 0.2rem;
	}
</style>
