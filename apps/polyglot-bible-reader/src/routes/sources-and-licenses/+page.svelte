<script>
	import { base } from '$app/paths';
	import { page } from '$app/state';
	import { APP_REPO } from '$lib/config/version';
	let { data } = $props();
	

</script>

<svelte:head>
	<title>Sources & Licenses | Polyglot Bible Reader</title>
</svelte:head>

<div class="licenses-navigation max-w-4xl mx-auto px-4 py-12 md:py-16 space-y-12" >
	<!-- Navigation -->
	<div>
		<a href="{base}/" class="inline-flex items-center gap-2 border border-rule px-3 py-1.5 rounded text-sm hover:bg-rule transition-colors">
			<span aria-hidden="true">&larr;</span> Back to Polyglot Reader
		</a>
	</div>

	<!-- Title Section -->
	<header class="space-y-4 border-b border-rule pb-6">
		<h1 class="text-3xl md:text-4xl font-bold">Sources &amp; Licenses</h1>
		<p class="text-lg text-ink-soft">
			Licensing framework, upstream source attributions, and copyright notices for the <strong>Polyglot Bible Reader</strong>.
		</p>
	</header>

	<!-- Licensing Framework Overview Cards -->
	<div class="grid gap-6 md:grid-cols-2">
		<!-- AGPL Code Card -->
		<div class="flex flex-col justify-between border border-rule bg-page p-6 rounded-lg shadow-sm">
			<div>
				<div class="mb-4 flex items-center justify-between gap-3">
					<h2 class="text-xl font-bold">Application Code &amp; Markup</h2>
					<span class="border border-rule px-2.5 py-1 rounded font-mono text-xs font-semibold bg-rule/50">GNU AGPL v3.0</span>
				</div>
				<p class="mb-3 text-sm opacity-90">
					The application source code, UI components, reading layouts, scripts, and stylesheets are licensed under the
					<a href="https://www.gnu.org/licenses/agpl-3.0.html" target="_blank" rel="noopener noreferrer" class="text-link underline hover:opacity-80">GNU Affero General Public License v3.0 (AGPL-3.0)</a>.
				</p>
				<ul class="mb-4 list-inside list-disc space-y-1 text-xs text-ink-soft">
					<li>Free to run, study, modify, and redistribute.</li>
					<li>Network copyleft: modified versions hosted over a network must provide complete corresponding source code.</li>
					<li>Provided without warranty of any kind.</li>
				</ul>
			</div>
			<div class="flex flex-wrap gap-2 border-t border-rule pt-4 text-xs">
				<a href={APP_REPO} target="_blank" rel="noopener noreferrer" class="border border-rule px-2.5 py-1 rounded hover:bg-rule transition-colors">
					View GitHub Repository
				</a>
				<a href="https://www.gnu.org/licenses/agpl-3.0.html" target="_blank" rel="noopener noreferrer" class="border border-rule px-2.5 py-1 rounded hover:bg-rule transition-colors">
					View AGPL-3.0 License
				</a>
			</div>
		</div>

		<!-- CC BY-SA & CC BY-NC Data Card -->
		<div class="flex flex-col justify-between border border-rule bg-page p-6 rounded-lg shadow-sm">
			<div>
				<div class="mb-4 flex flex-wrap items-center justify-between gap-3">
					<h2 class="text-xl font-bold">Curated Datasets &amp; Static Indexes</h2>
					<div class="flex flex-wrap gap-1.5 font-mono text-xs font-semibold">
						<span class="border border-rule px-2.5 py-1 rounded bg-rule/50"><a href="#lsj-note">Public Domain<sup>*</sup></a></span>
						<span class="border border-rule px-2.5 py-1 rounded bg-rule/50">CC BY-SA 4.0</span>
						<span class="border border-rule px-2.5 py-1 rounded bg-rule/50">CC BY-NC 4.0</span>
					</div>
				</div>
				<p class="mb-3 text-sm opacity-90">
					The Latin Vulgate, King James Version (KJV), World English Bible (WEB), Brenton LXX, Douay-Rheims, Lutherbibel 1912, Vamvas Modern Greek, Swete Septuagint base text, and classical lexica are in the <strong>Public Domain</strong> worldwide.
					Scholarly datasets and alignments are licensed under CC BY 4.0 (SBLGNT, TVTMS), CC BY-SA 4.0 (OpenGNT), or CC BY-NC 4.0 (<strong>Commercial use prohibited for BHS and Syriac Peshitta OT</strong>).
				</p>
				<ul class="mb-4 list-inside list-disc space-y-1 text-xs text-ink-soft">
					<li><strong>Public Domain Translations:</strong> Latin Vulgate, KJV, WEB, Brenton LXX, Douay-Rheims, Lutherbibel 1912, and Vamvas Modern Greek.</li>
					<li><strong>Non-Commercial Restriction:</strong> BHS (<code>ETCBC/bhsa</code>) and Syriac Peshitta OT (<code>ETCBC/peshitta</code>) are strictly restricted to non-commercial usage (<code>CC BY-NC 4.0</code>); Swete LXX morphology uses <code>UD_Ancient_Greek-PROIEL</code> (<code>CC BY-NC-SA 3.0</code>).</li>
				</ul>
			</div>
			<div class="flex flex-wrap gap-2 border-t border-rule pt-4 text-xs">
				<a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer" class="border border-rule px-2.5 py-1 rounded hover:bg-rule transition-colors">
					View CC BY-SA 4.0 Deed
				</a>
				<a href="https://creativecommons.org/licenses/by-nc/4.0/" target="_blank" rel="noopener noreferrer" class="border border-rule px-2.5 py-1 rounded hover:bg-rule transition-colors">
					View CC BY-NC 4.0 Deed
				</a>
			</div>
		</div>
	</div>

	<!-- Upstream Sources and Attributions Section -->
	<section class="space-y-6">
		<h2 class="text-2xl font-semibold border-b border-rule pb-2">Underlying Datasets &amp; Attributions</h2>
		<p class="text-sm text-ink-soft">
			The developer(s) is(are) grateful to the digital humanities projects whose open-licensed datasets make this work possible:
		</p>
		
		<div class="space-y-6">
			<!-- Latin Vulgate (Vulgate) -->
			<div class="border border-rule bg-page p-5 rounded-lg shadow-sm space-y-2">
				<div class="flex flex-wrap items-baseline justify-between gap-2">
					<h3 class="text-lg font-bold">Latin Vulgate (Biblia Sacra Vulgata)</h3>
					<span class="font-mono text-xs border border-rule px-2 py-0.5 rounded">Public Domain</span>
				</div>
				<p class="text-sm opacity-90">
					Saint Jerome's ancient Latin translation (completed c. 405 A.D.) and the Sixto-Clementine Vulgate (1592). The text is in the <strong>Public Domain worldwide</strong>.
					Dataset sourced from the <a href="https://github.com/scrollmapper/bible_databases" target="_blank" rel="noopener noreferrer" class="text-link underline">scrollmapper/bible_databases</a> digital edition (Public Domain).
				</p>
			</div>

			<!-- King James Version (KJV) -->
			<div class="border border-rule bg-page p-5 rounded-lg shadow-sm space-y-2">
				<div class="flex flex-wrap items-baseline justify-between gap-2">
					<h3 class="text-lg font-bold">King James Version (KJV)</h3>
					<span class="font-mono text-xs border border-rule px-2 py-0.5 rounded">Public Domain</span>
				</div>
				<p class="text-sm opacity-90">
					The King James Version (Authorized Version) of 1611. The biblical text is unencumbered and in the <strong>Public Domain worldwide</strong>.
					Dataset sourced from the <a href="https://github.com/scrollmapper/bible_databases" target="_blank" rel="noopener noreferrer" class="text-link underline">scrollmapper/bible_databases</a> digital edition (Public Domain).
				</p>
			</div>

			<!-- World English Bible (WEB) -->
			<div class="border border-rule bg-page p-5 rounded-lg shadow-sm space-y-2">
				<div class="flex flex-wrap items-baseline justify-between gap-2">
					<h3 class="text-lg font-bold">World English Bible (WEB)</h3>
					<span class="font-mono text-xs border border-rule px-2 py-0.5 rounded">Public Domain</span>
				</div>
				<p class="text-sm opacity-90">
					A modern English translation produced by Rainbow Missions, Inc. and Michael Paul Johnson, translated directly from the original biblical languages. The editors have explicitly and irrevocably dedicated the entire work to the <strong>Public Domain worldwide</strong>.
					Dataset sourced from Rainbow Missions, Inc. / <a href="https://ebible.org" target="_blank" rel="noopener noreferrer" class="text-link underline">eBible.org</a> digital edition (Public Domain).
				</p>
				<p>
					<a href="https://worldenglish.bible" target="_blank" rel="noopener noreferrer" class="text-link text-xs underline hover:opacity-80">View World English Bible Website</a>
				</p>
			</div>

			<!-- Brenton's English Septuagint (Brenton LXX) -->
			<div class="border border-rule bg-page p-5 rounded-lg shadow-sm space-y-2">
				<div class="flex flex-wrap items-baseline justify-between gap-2">
					<h3 class="text-lg font-bold">The Septuagint with an English Translation (Brenton, 1851)</h3>
					<span class="font-mono text-xs border border-rule px-2 py-0.5 rounded">Public Domain</span>
				</div>
				<p class="text-sm opacity-90">
					Sir Lancelot Charles Lee Brenton's classic English translation of the Greek Septuagint (Samuel Bagster &amp; Sons, 1851). The text is in the <strong>Public Domain worldwide</strong>.
					Dataset sourced from <a href="https://ebible.org/eng-Brenton" target="_blank" rel="noopener noreferrer" class="text-link underline">eBible.org (eng-Brenton)</a>.
				</p>
			</div>

			<!-- Douay-Rheims Bible (Challoner Revision) -->
			<div class="border border-rule bg-page p-5 rounded-lg shadow-sm space-y-2">
				<div class="flex flex-wrap items-baseline justify-between gap-2">
					<h3 class="text-lg font-bold">Douay-Rheims Bible (Challoner Revision)</h3>
					<span class="font-mono text-xs border border-rule px-2 py-0.5 rounded">Public Domain</span>
				</div>
				<p class="text-sm opacity-90">
					Bishop Richard Challoner's revision (1749–1752; 1899 American Edition, 73-book Catholic canon with Vulgate versification). The text is in the <strong>Public Domain worldwide</strong>.
					Dataset sourced from <a href="https://ebible.org/engDRA" target="_blank" rel="noopener noreferrer" class="text-link underline">eBible.org (engDRA)</a>.
				</p>
			</div>

			<!-- Lutherbibel 1912 -->
			<div class="border border-rule bg-page p-5 rounded-lg shadow-sm space-y-2">
				<div class="flex flex-wrap items-baseline justify-between gap-2">
					<h3 class="text-lg font-bold">Lutherbibel 1912 (mit den Apokryphen)</h3>
					<span class="font-mono text-xs border border-rule px-2 py-0.5 rounded">Public Domain</span>
				</div>
				<p class="text-sm opacity-90">
					The 1912 revision of Martin Luther's German translation with Apocrypha. Both the 66 canonical books and the 10 Deuterocanonical/Apocryphal books are in the <strong>Public Domain worldwide</strong>.
					Canonical books sourced from <a href="https://ebible.org/Scriptures/deu1912_usfm.zip" target="_blank" rel="noopener noreferrer" class="text-link underline">eBible.org (deu1912)</a>; Apocrypha sourced from <a href="https://github.com/gratis-bible/bible/blob/master/de/luth1912ap.xml" target="_blank" rel="noopener noreferrer" class="text-link underline">gratis-bible/bible (luth1912ap.xml)</a>.
				</p>
			</div>

			<!-- Vamvas Modern Greek Bible (1850) -->
			<div class="border border-rule bg-page p-5 rounded-lg shadow-sm space-y-2">
				<div class="flex flex-wrap items-baseline justify-between gap-2">
					<h3 class="text-lg font-bold">Vamvas Modern Greek Bible (1850)</h3>
					<span class="font-mono text-xs border border-rule px-2 py-0.5 rounded">Public Domain</span>
				</div>
				<p class="text-sm opacity-90">
					Neophytos Vamvas's 1850 Modern Greek translation (66 books). The text is in the <strong>Public Domain worldwide</strong>.
					Dataset sourced from <a href="https://github.com/scrollmapper/bible_databases" target="_blank" rel="noopener noreferrer" class="text-link underline">scrollmapper/bible_databases (GreVamvas.json)</a> (MIT repository packaging).
				</p>
			</div>

			<!-- Syriac Peshitta -->
			<div class="border border-rule bg-page p-5 rounded-lg shadow-sm space-y-2">
				<div class="flex flex-wrap items-baseline justify-between gap-2">
					<h3 class="text-lg font-bold">Syriac Peshitta (Leiden OT / SEDRA III NT)</h3>
					<span class="font-mono text-xs border border-rule px-2 py-0.5 rounded">
						<a href="https://creativecommons.org/licenses/by-nc/4.0/" target="_blank" rel="noopener noreferrer" class="text-link underline">CC BY-NC 4.0</a> (OT) / MIT
					</span>
				</div>
				<p class="text-sm opacity-90">
					<strong>Old Testament:</strong> Leiden Peshitta Institute critical edition via <a href="https://github.com/ETCBC/peshitta" target="_blank" rel="noopener noreferrer" class="text-link underline">ETCBC/peshitta</a>.
					<strong>New Testament:</strong> SEDRA III / BFBS Syriac New Testament via <a href="https://github.com/ETCBC/syrnt" target="_blank" rel="noopener noreferrer" class="text-link underline">ETCBC/syrnt</a>, curated by George A. Kiraz (Beth Mardutho).
				</p>
				<p class="text-xs text-ink-soft">
					While the Text-Fabric conversion scripts are MIT-licensed, the Leiden Peshitta Institute textual data in <code>ETCBC/peshitta</code> is explicitly licensed under <a href="https://creativecommons.org/licenses/by-nc/4.0/" target="_blank" rel="noopener noreferrer" class="text-link underline">CC BY-NC 4.0</a>. <strong>Commercial use is strictly prohibited</strong> without separate permission from ETCBC or Brill.
				</p>
			</div>

			<!-- WLC (Open Scriptures) -->
			<div class="border border-rule bg-page p-5 rounded-lg shadow-sm space-y-2">
				<div class="flex flex-wrap items-baseline justify-between gap-2">
					<h3 class="text-lg font-bold">Westminster Leningrad Codex — WLC (Open Scriptures)</h3>
					<span class="font-mono text-xs border border-rule px-2 py-0.5 rounded">
						Public Domain / <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer" class="text-link underline">CC BY 4.0</a>
					</span>
				</div>
				<p class="text-sm opacity-90">
					Base text: Westminster Leningrad Codex (WLC, <strong>Public Domain</strong>). Morphological parsing, augmented Strong's numbers, and lexical glosses provided by the Open Scriptures Hebrew Bible project (<a href="https://github.com/openscriptures/morphhb" target="_blank" rel="noopener noreferrer" class="text-link underline">openscriptures/morphhb</a> &amp; <a href="https://github.com/openscriptures/HebrewLexicon" target="_blank" rel="noopener noreferrer" class="text-link underline">openscriptures/HebrewLexicon</a>), licensed under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer" class="text-link underline">CC BY 4.0</a>.
				</p>
			</div>

			<!-- BHS Hebrew Bible / ETCBC -->
			<div class="border border-rule bg-page p-5 rounded-lg shadow-sm space-y-2">
				<div class="flex flex-wrap items-baseline justify-between gap-2">
					<h3 class="text-lg font-bold">Biblia Hebraica Stuttgartensia Amstelodamensis (BHS / ETCBC)</h3>
					<span class="font-mono text-xs border border-rule px-2 py-0.5 rounded">
						<a href="https://creativecommons.org/licenses/by-nc/4.0/" target="_blank" rel="noopener noreferrer" class="text-link underline">CC BY-NC 4.0</a>
					</span>
				</div>
				<p class="text-sm opacity-90">
					Hebrew Bible text, morphology, and syntactic data developed by the
					<a href="https://etcbc.nl" target="_blank" rel="noopener noreferrer" class="text-link underline hover:opacity-80">Eep Talstra Centre for Bible and Computer</a>
					(Vrije Universiteit Amsterdam).
				</p>
				<p class="text-xs text-ink-soft">
					Source repository: <a href="https://github.com/ETCBC/bhsa" target="_blank" rel="noopener noreferrer" class="text-link underline">ETCBC/bhsa on GitHub</a>.
					Licensed under Creative Commons Attribution-NonCommercial 4.0 International (<a href="https://creativecommons.org/licenses/by-nc/4.0/" target="_blank" rel="noopener noreferrer" class="text-link underline">CC BY-NC 4.0</a>). <strong>Commercial use is strictly prohibited.</strong>
				</p>
			</div>

			<!-- Eliran Wong's BHS-morphology -->
			<div class="border border-rule bg-page p-5 rounded-lg shadow-sm space-y-2">
				<div class="flex flex-wrap items-baseline justify-between gap-2">
					<h3 class="text-lg font-bold">Eliran Wong's BHS-morphology</h3>
					<span class="font-mono text-xs border border-rule px-2 py-0.5 rounded">
						<a href="https://creativecommons.org/licenses/by-nc/4.0/" target="_blank" rel="noopener noreferrer" class="text-link underline">CC BY-NC 4.0</a>
					</span>
				</div>
				<p class="text-sm opacity-90">
					Hebrew Bible morphology data package and format alignments curated by Eliran Wong.
				</p>
				<p class="text-xs text-ink-soft">
					Source repository: <a href="https://github.com/eliranwong/BHS-morphology" target="_blank" rel="noopener noreferrer" class="text-link underline">eliranwong/BHS-morphology on GitHub</a>.
					Licensed under Creative Commons Attribution-NonCommercial 4.0 International (<a href="https://creativecommons.org/licenses/by-nc/4.0/" target="_blank" rel="noopener noreferrer" class="text-link underline">CC BY-NC 4.0</a>). <strong>Commercial use is strictly prohibited.</strong>
				</p>
			</div>

			<!-- Septuagint (LXX) - Swete -->
			<div class="border border-rule bg-page p-5 rounded-lg shadow-sm space-y-2">
				<div class="flex flex-wrap items-baseline justify-between gap-2">
					<h3 class="text-lg font-bold">Henry Barclay Swete Septuagint Edition (1887–1912, reprint 1930)</h3>
					<span class="font-mono text-xs border border-rule px-2 py-0.5 rounded">Public Domain / GPL-3.0 / CC BY-NC-SA 3.0</span>
				</div>
				<p class="text-sm opacity-90">
					Base text: Henry Barclay Swete, <em>The Old Testament in Greek according to the Septuagint</em> (Cambridge University Press, 3 vols., 1887–1912, reprint 1930; author died 1917). Public domain worldwide. Digital transcription curated by Eliran Wong and collaborators (<a href="https://github.com/eliranwong/LXX-Swete-1930" target="_blank" rel="noopener noreferrer" class="text-link underline">eliranwong/LXX-Swete-1930</a>, GPL-3.0). Morphology &amp; glosses via <code>swete_morphology</code> (Stanza <code>grc_proiel</code> / CC BY-NC-SA 3.0, <code>greek-inflexion</code> / MIT, SBLGNT / CC BY 4.0, CenterBLC/BibleOL, and LSJ).
				</p>
			</div>

			<!-- Open Greek New Testament (OpenGNT) -->
			<div class="border border-rule bg-page p-5 rounded-lg shadow-sm space-y-2">
				<div class="flex flex-wrap items-baseline justify-between gap-2">
					<h3 class="text-lg font-bold">The Open Greek New Testament (OpenGNT)</h3>
					<span class="font-mono text-xs border border-rule px-2 py-0.5 rounded">CC BY-SA 4.0</span>
				</div>
				<p class="text-sm opacity-90">
					Curated by Eliran Wong and contributors (<a href="https://github.com/eliranwong/OpenGNT" target="_blank" rel="noopener noreferrer" class="text-link underline">eliranwong/OpenGNT</a>), licensed under CC BY-SA 4.0. NA28-aligned Greek New Testament text with comprehensive word-level lemmatization, Strong's concordance numbers, and Robinson's Morphological Analysis Codes (RMAC).
				</p>
				<p>
					<a href="https://github.com/eliranwong/OpenGNT/blob/master/LICENSE" target="_blank" rel="noopener noreferrer" class="text-link text-xs underline hover:opacity-80">View OpenGNT License Agreement</a>
				</p>
			</div>

			<!-- Society of Biblical Literature Greek New Testament (SBLGNT) -->
			<div class="border border-rule bg-page p-5 rounded-lg shadow-sm space-y-2">
				<div class="flex flex-wrap items-baseline justify-between gap-2">
					<h3 class="text-lg font-bold">The Greek New Testament: SBL Edition (SBLGNT)</h3>
					<span class="font-mono text-xs border border-rule px-2 py-0.5 rounded">CC BY 4.0</span>
				</div>
				<p class="text-sm opacity-90">
					Edited by Michael W. Holmes, in collaboration with the Society of Biblical Literature and Logos Bible Software (<a href="https://sblgnt.com" target="_blank" rel="noopener noreferrer" class="text-link underline">sblgnt.com</a>). Morphological parsing and lemmatization provided by MorphGNT (<a href="https://github.com/morphgnt/sblgnt" target="_blank" rel="noopener noreferrer" class="text-link underline">morphgnt/sblgnt</a>, James Tauber), enriched with Strong's Concordance numbers and LSJ English glosses.
				</p>
				<p>
					<a href="https://github.com/morphgnt/sblgnt/blob/master/LICENSE" target="_blank" rel="noopener noreferrer" class="text-link text-xs underline hover:opacity-80">View SBLGNT License Agreement</a>
				</p>
			</div>

			<!-- STEPBible TVTMS -->
			<div class="border border-rule bg-page p-5 rounded-lg shadow-sm space-y-2">
				<div class="flex flex-wrap items-baseline justify-between gap-2">
					<h3 class="text-lg font-bold">STEPBible Tyndale Versification Mapping System (TVTMS)</h3>
					<span class="font-mono text-xs border border-rule px-2 py-0.5 rounded">
						<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer" class="text-link underline">CC BY 4.0</a>
					</span>
				</div>
				<p class="text-sm opacity-90">
					Used for aligning differing chapter and verse numberings across the Hebrew, Greek, Latin, Syriac, and modern traditions (with corpus-specific overrides applied in the data pipeline). Attributed to <strong>Tyndale House</strong> and <strong>STEPBible.org</strong> (<a href="https://STEPBible.github.io/STEPBible-Data" target="_blank" rel="noopener noreferrer" class="text-link underline">STEPBible.github.io/STEPBible-Data</a>). Licensed under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer" class="text-link underline">CC BY 4.0</a>.
				</p>
			</div>

			<!-- Lexica & Dictionaries -->
			<div class="border border-rule bg-page p-5 rounded-lg shadow-sm space-y-2">
				<div class="flex flex-wrap items-baseline justify-between gap-2">
					<h3 class="text-lg font-bold">Lexica &amp; Dictionaries (LSJ &amp; BDB)</h3>
					<span class="font-mono text-xs border border-rule px-2 py-0.5 rounded">Public Domain<sup>*</sup></span>
				</div>
				<p class="text-sm opacity-90">
					Liddell-Scott-Jones (LSJ) &amp; Middle Liddell Greek-English Lexicon (Oxford: Clarendon Press, 1940; Perseus Digital Library &amp; Logeion) and 
					Brown-Driver-Briggs (BDB) Hebrew and English Lexicon (1906). 
					Both works are (at least treated as) in the public domain. </p>
					
				<p id="lsj-note" class="text-sm opacity-90"><sup>*</sup>Though the LSJ was published 1940, <a href="https://logeion.uchicago.edu/about" target="_blank" rel="noopener noreferrer" class="text-link underline" >
						University of Chicago's <i>Logeion</i> project treats it as public domain (emphasis added)</a>:
				</p>
					<blockquote class="text-sm opacity-90 border-l-4 border-gray-500 italic my-8 pl-4 md:pl-8 py-4 mx-4">
						For <u>full-text searches</u> of the dictionaries (where <u>in LSJ</u> do we find reference to Xenophon's Anabasis, where is λόγος used in any entry, 
						not just in the entry for λόγος), use the links in the list of sources below. 
						<u>Full-text search is only possible for the reference works that are fully in the public domain.</u></blockquote>
				
			</div>
		</div>
	</section>

	<section class="space-y-6">
		<h2 class="text-2xl font-semibold border-b border-rule pb-2">Code &amp; Open Source Tools</h2>
		
		<div class="space-y-4">
			<div class="border border-rule bg-page p-5 rounded-lg shadow-sm space-y-2">
				<h3 class="text-lg font-bold">OpenScriptorium Reading Theme Architecture</h3>
				<p class="text-sm opacity-90">
					The reading theme interpolation logic and slider UI components were adapted from the <a href="https://github.com/OpenScriptorium/OpenScriptorium" target="_blank" rel="noopener noreferrer" class="text-link underline hover:opacity-80">OpenScriptorium</a> project.
				</p>
				<p class="text-xs text-ink-soft">Licensed under the <a href="https://opensource.org/licenses/ISC" target="_blank" rel="noopener noreferrer" class="text-link underline">ISC License</a>.</p>
			</div>

			<div class="border border-rule bg-page p-5 rounded-lg shadow-sm space-y-2">
				<h3 class="text-lg font-bold">Svelte &amp; SvelteKit</h3>
				<p class="text-xs text-ink-soft">Licensed under the MIT License.</p>
			</div>

			<div class="border border-rule bg-page p-5 rounded-lg shadow-sm space-y-2">
				<h3 class="text-lg font-bold">Tailwind CSS</h3>
				<p class="text-xs text-ink-soft">Licensed under the MIT License.</p>
			</div>
		</div>
	</section>

	<section id="ai-attribution" class="space-y-6 scroll-mt-20">
		<h2 class="text-2xl font-semibold border-b border-rule pb-2">AI Attribution</h2>
		<div class="border border-rule bg-page p-5 rounded-lg shadow-sm space-y-3 opacity-90 text-sm">
			<p>
				This project was built with the assistance of artificial intelligence. Specifically, AI tools were utilized for architectural planning, code generation (including porting UI components), and dataset pipeline processing.
			</p>
			<ul class="list-disc list-inside space-y-1 ml-2 text-ink-soft">
				<li><strong><a href="https://antigravity.google/product/antigravity-2" class="link" rel="noopener noreferrer">Google Antigravity 2.0</a></strong></li>
				<li><strong>Google Gemini Models</strong></li>
				<li><strong>Anthropic's Sonnet Models</strong></li>
			</ul>
		</div>
	</section>

	<!-- Copyright Notice -->
	<footer class="border-t border-rule pt-6 text-center text-xs text-ink-soft">
		Web application &copy; Fr. Christopher Brannan, O.P., 2026. All rights reserved for original creative works where not otherwise licensed above.
	</footer>
</div>
<style>
	:root[data-theme="dark"] div.border{
		background-color: rgba(255,255,255,0.05);
	}
	:root[data-theme="light"] div.border{
		background-color: rgba(0,0,0,0.1);
	}
</style>