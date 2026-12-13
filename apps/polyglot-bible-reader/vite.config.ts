import tailwindcss from '@tailwindcss/vite';
import { sveltekit } from '@sveltejs/kit/vite';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import { sqliteVfsPlugin } from '@polyglot/db-vfs/vite';

const isGithubTarget = process.env.TARGET === 'github' || process.env.BUILD_TARGET === 'github' || process.env.ADAPTER === 'github';

if (isGithubTarget) {
	// Strip any inherited VPS URLs so clean relative /polyglot-suite/ links are generated
	for (const k of Object.keys(process.env)) {
		if (k.startsWith('PUBLIC_')) delete process.env[k];
	}
} else {
	// Load .env.deploy (root suite first, then app-local) so PUBLIC_* vars are always available for VPS
	for (const envPath of [resolve(import.meta.dirname, '../../.env.deploy'), resolve(import.meta.dirname, '.env.deploy')]) {
		if (existsSync(envPath)) {
			const content = readFileSync(envPath, 'utf-8');
			for (const line of content.split('\n')) {
				const trimmed = line.trim();
				if (!trimmed || trimmed.startsWith('#')) continue;
				const eq = trimmed.indexOf('=');
				if (eq !== -1) {
					const k = trimmed.slice(0, eq).trim();
					let v = trimmed.slice(eq + 1).trim();
					if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
						v = v.slice(1, -1);
					}
					if (process.env[k] === undefined) {
						process.env[k] = v;
					}
				}
			}
		}
	}
}

const useLocalDb = process.env.LOCAL_DB === '1' || process.env.LOCAL_DB === 'true';

if (useLocalDb) {
	// Force local /db chunks even if VITE_DB_CDN_URL is set in environment or .env.deploy
	process.env.VITE_DB_CDN_URL = '';
}

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf-8'));

export default defineConfig({
	plugins: [
		tailwindcss(),
		sveltekit(),
		sqliteVfsPlugin()
	],
	define: {
		__APP_VERSION__: JSON.stringify(pkg.version),
		__APP_REPO__: JSON.stringify(pkg.repository?.url || pkg.repository || 'https://github.com/cbop-dev/polyglot-bible-reader')
	},
	envDir: '../../',
	envPrefix: ['VITE_', 'PUBLIC_'],
	server: {
		port: 5173
	}
});
