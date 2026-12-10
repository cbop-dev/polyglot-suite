<script lang="ts">
	import PortalCard from '$lib/PortalCard.svelte';
	import type { PageData } from '../routes/$types';
	import ThemeSlider from '@polyglot/theme/ThemeSlider.svelte';
    import VersionPill from "@polyglot/theme/VersionPill.svelte";
    import {SUITE_VERSION, SUITE_REPO} from "./version.js";
	let { data }: { data: PageData } = $props();
</script>

<div class="page-wrapper pt-1!">
	<div class="container">
		
		<header class="pt-3!">
            
            
            <div class="inline-block mb-0 m-auto break-keep"><h1 class="inline-block mb-0!">Polyglot Suite</h1></div>
            <div class="inline-block float-left"><VersionPill version={SUITE_VERSION} href={SUITE_REPO}/></div>
            <div class="float-right"><ThemeSlider enableFontSizeSlider={false} align="right" /><br/></div>
            
            
            
            
			<blockquote>"...keep the clean sea breeze of the centuries blowing through our minds."<a href="#cslewis-note" title="C.S. Lewis quote">
			 <sup>1</sup></a></blockquote>
			
			<hr/>
			<p class="subtitle">
				Comparative readers and lexical tools for Biblical and related literature.
			</p>
			
		</header>

		<div class="grid">
			{#each data.apps as app (app.id)}
				<PortalCard {app} />
			{/each}
		</div>

		<footer>

			<p>Polyglot Suite &bull; Maintained by <a href="https://github.com/cbop-dev/polyglot-suite">cbop-dev</a></p>
			<hr>
			<p id="cslewis-note"><sup>1</sup> C.S. Lewis, <a  
			href="https://tollelege.net/2022/04/04/keep-the-clean-sea-breeze-of-the-centuries-blowing-through-our-minds-by-c-s-lewis/" target="_blank" rel="noopener noreferrer">"On the Reading of Old Books,"</a>
			 in <cite>God in the Dock: Essays on God and Ethics,</cite> ed. Walter Hooper (New York: Harper, 1970), 201-202</p>
		</footer>
	</div>
</div>

<style>
	:root{
		--bg: var(--color-page);
		--text: var(--color-page);
		--text-muted: var(--color-ink-soft);
		--card-bg: var(--color-card-bg);
		--border: var(--color-rule);
		--accent: var(--color-link);
		--tag-bg: var(--color-page-soft);
	}
	/*:root {
		--bg: #f8fafc;
		--card-bg: #ffffff;
		--border: #e2e8f0;
		--text: #0f172a;
		--text-muted: #475569;
		--accent: #2563eb;
		--accent-hover: #1d4ed8;
		--tag-bg: #f1f5f9;
		--tag-text: #334155;
	}
	@media (prefers-color-scheme: dark) {
		:root {
			--bg: #0f172a;
			--card-bg: #1e293b;
			--border: #334155;
			--text: #f8fafc;
			--text-muted: #94a3b8;
			--accent: #3b82f6;
			--accent-hover: #60a5fa;
			--tag-bg: #334155;
			--tag-text: #cbd5e1;
		}
	}*/
	:global(*) {
		box-sizing: border-box;
		margin: 0;
		padding: 0;
	}
	:global(body) {
		font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
		background: var(--bg);
		color: var(--text);
		line-height: 1.6;
		min-height: 100vh;
	}
	.page-wrapper {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 2rem 1.25rem 4rem;
		min-height: 100vh;
	}
	.container {
		max-width: 1080px;
		width: 100%;
	}
	header {
		text-align: center;
		margin-bottom: 3rem;
		padding-top: 2rem;
	}
	h1 {
		font-size: 2.75rem;
		font-weight: 800;
		letter-spacing: -0.03em;
		margin-bottom: 0.75rem;
	}
	.subtitle {
		font-size: 1.15rem;
		color: var(--text-muted);
		max-width: 650px;
		margin: 0 auto;
	}
	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
		gap: 1.75rem;
		margin-bottom: 3.5rem;
	}
	footer {
		text-align: center;
		color: var(--text-muted);
		font-size: 0.85rem;
		border-top: 1px solid var(--border);
		padding-top: 2rem;
		width: 100%;
	}
	footer a {
		color: var(--accent);
		text-decoration: none;
	}
	footer a:hover {
		text-decoration: underline;
	}
</style>
