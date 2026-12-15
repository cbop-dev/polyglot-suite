#!/usr/bin/env node
import { execSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { APPS, CORPORA_KEYS, ghEnv, loadEnvDeploy } from './sync_db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const REPO = 'cbop-dev/polyglot-suite';

function parseTag(tag) {
  if (!tag) return null;
  const match = tag.match(/^(.*-v)(\d+)\.(\d+)\.(\d+)$/);
  if (match) {
    return {
      prefix: match[1],
      major: parseInt(match[2], 10),
      minor: parseInt(match[3], 10),
      patch: parseInt(match[4], 10),
    };
  }
  const matchNoV = tag.match(/^(.*?)(\d+)\.(\d+)\.(\d+)$/);
  if (matchNoV) {
    return {
      prefix: matchNoV[1],
      major: parseInt(matchNoV[2], 10),
      minor: parseInt(matchNoV[3], 10),
      patch: parseInt(matchNoV[4], 10),
    };
  }
  return null;
}

function compareSemverTags(tagA, tagB) {
  const a = parseTag(tagA);
  const b = parseTag(tagB);
  if (!a || !b) return (tagA || '').localeCompare(tagB || '');
  if (a.major !== b.major) return a.major - b.major;
  if (a.minor !== b.minor) return a.minor - b.minor;
  return a.patch - b.patch;
}

export function fetchGitHubReleases() {
  try {
    const raw = execSync(
      `gh release list --repo ${REPO} --limit 100 --json tagName,isLatest,publishedAt`,
      {
        cwd: REPO_ROOT,
        env: ghEnv,
        encoding: 'utf-8',
        stdio: ['ignore', 'pipe', 'ignore'],
      }
    );
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function getAppPrefixes(app) {
  const prefixes = [app.defaultPrefix];
  if (app.defaultPrefix === 'bible-data-v') {
    prefixes.push('database-v');
  }
  return prefixes;
}

function getMatchingChunks(app) {
  if (!fs.existsSync(app.dir)) return [];
  const regex = new RegExp('^' + app.pattern.replace(/\./g, '\\.').replace(/\*/g, '.*') + '$');
  return fs.readdirSync(app.dir).filter((file) => regex.test(file));
}

function getLocalDatabaseInfo(app) {
  const configPath = path.join(app.dir, 'config.json');
  if (!fs.existsSync(configPath)) {
    return { error: `Missing config.json at ${configPath}` };
  }
  try {
    const config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
    const chunks = getMatchingChunks(app);
    let totalBytes = 0;
    const chunkDigests = {};
    for (const chunk of chunks) {
      try {
        const buf = fs.readFileSync(path.join(app.dir, chunk));
        totalBytes += buf.length;
        chunkDigests[chunk] = `sha256:${crypto.createHash('sha256').update(buf).digest('hex')}`;
      } catch {}
    }
    const sizeMb = (totalBytes / (1024 * 1024)).toFixed(1);
    return {
      version: config.databaseVersion || 'unknown',
      expectedBytes: typeof config.databaseLengthBytes === 'number' ? config.databaseLengthBytes : null,
      totalBytes,
      chunkDigests,
      configPath,
      chunkCount: chunks.length,
      sizeMb,
    };
  } catch (err) {
    return { error: `Failed to read config.json: ${err.message}` };
  }
}

function fetchReleaseByTag(tag) {
  try {
    const raw = execSync(
      `gh api "repos/${REPO}/releases/tags/${tag}"`,
      {
        cwd: REPO_ROOT,
        env: ghEnv,
        encoding: 'utf-8',
        stdio: ['ignore', 'pipe', 'pipe'],
      }
    );
    return { status: 'ok', release: JSON.parse(raw) };
  } catch (err) {
    const stderr = (err.stderr || err.message || '').toString();
    if (/404|Not Found/i.test(stderr)) {
      return { status: 'not_found', release: null };
    }
    return { status: 'unreachable', release: null };
  }
}

function formatAssetMismatchResult(app, local, assets, latestRemoteTag) {
  const chunkRegex = new RegExp('^' + app.pattern.replace(/\./g, '\\.').replace(/\*/g, '.*') + '$');
  const remoteChunks = assets ? assets.filter((a) => chunkRegex.test(a.name)) : null;
  const remoteBytes = remoteChunks ? remoteChunks.reduce((sum, a) => sum + (a.size || 0), 0) : null;
  const hasDigestMismatch = remoteChunks
    ? remoteChunks.some((a) => a.digest && local.chunkDigests[a.name] !== a.digest)
    : false;

  if (remoteChunks && (remoteChunks.length !== local.chunkCount || remoteBytes !== local.totalBytes || hasDigestMismatch)) {
    return {
      status: 'LOCAL_MODIFIED_UNRELEASED',
      statusEmoji: '🔄',
      message: hasDigestMismatch
        ? `Local chunk SHA-256 digests differ from GitHub release "${local.version}".`
        : `Local chunks (${local.chunkCount} files, ${local.totalBytes} B) differ from GitHub release "${local.version}" (${remoteChunks.length} files, ${remoteBytes} B).`,
      action: `npm run release:db ${app.key || ''} patch`.replace(/\s+/, ' '),
    };
  }
  return {
    status: 'UP_TO_DATE',
    statusEmoji: '✅',
    message: `Local config matches the GitHub release (${latestRemoteTag}) and has ${local.chunkCount} local chunk files (${local.sizeMb} MB).`,
    action: 'No action needed. Up to date.',
  };
}

export function checkAppStatus(appKey, releases) {
  const app = APPS[appKey];
  if (!app) {
    throw new Error(`Unknown app "${appKey}". Available: ${Object.keys(APPS).join(', ')}`);
  }

  const local = getLocalDatabaseInfo(app);
  if (local.error) {
    return { appKey, name: app.name, error: local.error };
  }

  // Fast path: direct single-tag lookup when --check-latest wasn't requested
  if (releases === undefined) {
    const lookup = fetchReleaseByTag(local.version);
    let status = 'UNKNOWN';
    let statusEmoji = '❓';
    let message = '';
    let action = null;
    let isLocalPublished = false;
    let latestRemoteTag = 'unknown (pass --check-latest)';

    if (lookup.status === 'unreachable') {
      status = 'CANNOT_REACH_GH';
      statusEmoji = '⚠️';
      message = 'Could not connect to GitHub CLI/API to query release tag.';
      action = 'Check internet connection or run: gh auth status';
    } else if (lookup.status === 'not_found') {
      status = 'LOCAL_AHEAD_UNRELEASED';
      statusEmoji = '⚠️';
      message = `Local version "${local.version}" is NOT published to GitHub Releases.`;
      action = `npm run release:db ${appKey}`;
      latestRemoteTag = 'not published';
    } else if (local.expectedBytes !== null && local.chunkCount > 0 && local.totalBytes !== local.expectedBytes) {
      isLocalPublished = true;
      latestRemoteTag = local.version;
      status = 'LOCAL_CHUNKS_CORRUPT';
      statusEmoji = '❌';
      message = `Local chunk byte sum (${local.totalBytes} B) does not match config.json databaseLengthBytes (${local.expectedBytes} B).`;
      action = `Re-chunk database or run: npm run pull:db ${appKey}`;
    } else if (local.chunkCount === 0) {
      isLocalPublished = true;
      latestRemoteTag = local.version;
      status = 'RELEASED_CHUNKS_MISSING';
      statusEmoji = '📥';
      message = `Release "${local.version}" is live on GitHub, but local chunk files are missing from ${path.relative(REPO_ROOT, app.dir)}.`;
      action = `npm run pull:db ${appKey}`;
    } else {
      isLocalPublished = true;
      latestRemoteTag = local.version;
      const cmp = formatAssetMismatchResult({ ...app, key: appKey }, local, lookup.release.assets || [], local.version);
      status = cmp.status;
      statusEmoji = cmp.statusEmoji;
      message = cmp.message;
      action = cmp.action;
      if (status === 'LOCAL_MODIFIED_UNRELEASED') {
        action = `npm run release:db ${appKey} patch`;
      }
    }

    return {
      appKey,
      name: app.name,
      localVersion: local.version,
      chunkCount: local.chunkCount,
      sizeMb: local.sizeMb,
      latestRemoteTag,
      isLocalPublished,
      status,
      statusEmoji,
      message,
      action,
    };
  }

  const prefixes = getAppPrefixes(app);
  let matchingReleases = [];
  let isLocalPublished = false;
  let latestRemoteTag = null;

  if (releases) {
    matchingReleases = releases.filter((r) => prefixes.some((p) => r.tagName.startsWith(p)));
    isLocalPublished = releases.some((r) => r.tagName === local.version);

    if (matchingReleases.length > 0) {
      matchingReleases.sort((a, b) => compareSemverTags(b.tagName, a.tagName));
      latestRemoteTag = matchingReleases[0].tagName;
    }
  }

  let status = 'UNKNOWN';
  let statusEmoji = '❓';
  let message = '';
  let action = null;

  if (!releases) {
    status = 'CANNOT_REACH_GH';
    statusEmoji = '⚠️';
    message = 'Could not connect to GitHub CLI/API to query remote releases.';
    action = 'Check internet connection or run: gh auth status';
  } else if (!latestRemoteTag && !isLocalPublished) {
    status = 'UNRELEASED';
    statusEmoji = '🆕';
    message = `Local version "${local.version}" is not published to GitHub Releases (no releases found with prefix ${app.defaultPrefix}).`;
    action = `npm run release:db ${appKey}`;
  } else if (!isLocalPublished) {
    status = 'LOCAL_AHEAD_UNRELEASED';
    statusEmoji = '⚠️';
    message = `Local version "${local.version}" is NOT published to GitHub Releases (Latest on GitHub: ${latestRemoteTag}).`;
    action = `npm run release:db ${appKey}`;
  } else if (local.expectedBytes !== null && local.chunkCount > 0 && local.totalBytes !== local.expectedBytes) {
    status = 'LOCAL_CHUNKS_CORRUPT';
    statusEmoji = '❌';
    message = `Local chunk byte sum (${local.totalBytes} B) does not match config.json databaseLengthBytes (${local.expectedBytes} B).`;
    action = `Re-chunk database or run: npm run pull:db ${appKey}`;
  } else if (local.version === latestRemoteTag) {
    if (local.chunkCount === 0) {
      status = 'RELEASED_CHUNKS_MISSING';
      statusEmoji = '📥';
      message = `Release "${local.version}" is live on GitHub, but local chunk files are missing from ${path.relative(REPO_ROOT, app.dir)}.`;
      action = `npm run pull:db ${appKey}`;
    } else {
      const lookup = fetchReleaseByTag(local.version);
      const assets = lookup.status === 'ok' ? (lookup.release.assets || []) : null;
      const cmp = formatAssetMismatchResult({ ...app, key: appKey }, local, assets, latestRemoteTag);
      status = cmp.status;
      statusEmoji = cmp.statusEmoji;
      message = cmp.message;
      action = status === 'LOCAL_MODIFIED_UNRELEASED' ? `npm run release:db ${appKey} patch` : cmp.action;
    }
  } else {
    // Local version is published, but a newer version exists on GitHub
    status = 'LOCAL_BEHIND';
    statusEmoji = '⬇️';
    message = `Local version is "${local.version}", but GitHub has a newer release "${latestRemoteTag}".`;
    action = `Update config.json and run: npm run pull:db ${appKey}`;
  }

  return {
    appKey,
    name: app.name,
    localVersion: local.version,
    chunkCount: local.chunkCount,
    sizeMb: local.sizeMb,
    latestRemoteTag: latestRemoteTag || 'none found',
    isLocalPublished,
    status,
    statusEmoji,
    message,
    action,
  };
}

export function printUsage() {
  console.log(`
Database Status Utility (scripts/status_db.js)
==============================================
Compares local database versions (from static/db/config.json) against GitHub Releases.

Usage:
  node scripts/status_db.js [app]
  npm run status:db:gh [app]
  npm run status:db [app]

Apps:
  all                  Check all reader databases (bible, corpora-af, corpora-philo, corpora-josephus, corpora-justin) [default]
  bible (or lex, data) Polyglot Bible Reader & BLE database (tag: bible-data-vX.Y.Z)
  corpora (or acr)     All Ancient Corpora Reader databases (AF, Philo, Josephus, Justin)
  corpora-af           Ancient Corpora - Apostolic Fathers database (tag: corpora-af-db-vX.Y.Z) [aliases: af, fathers]
  corpora-philo        Ancient Corpora - Philo database (tag: corpora-philo-db-vX.Y.Z) [alias: philo]
  corpora-josephus     Ancient Corpora - Josephus database (tag: corpora-josephus-db-vX.Y.Z) [aliases: josephus, jr]
  corpora-justin       Ancient Corpora - Justin Martyr database (tag: corpora-justin-db-vX.Y.Z) [alias: justin]

Options:
  --check-latest       Also list repository releases to detect newer remote tags (LOCAL_BEHIND)
  --help, -h           Show this help message

Examples:
  npm run status:db:gh          # Check all databases
  npm run status:db:gh bible    # Check only Polyglot Bible & BLE database
  npm run status:db:gh corpora  # Check Ancient Corpora databases
  npm run status:db:gh fathers  # Check only Apostolic Fathers database
`);
}

function main() {
  const args = process.argv.slice(2);
  const positional = args.filter((a) => !a.startsWith('-'));

  if (args.includes('--help') || args.includes('-h') || positional.includes('help')) {
    printUsage();
    process.exit(0);
  }

  const targetArg = positional[0] || 'all';
  let targetKeys;
  if (targetArg === 'all') {
    targetKeys = ['bible', ...CORPORA_KEYS];
  } else if (targetArg === 'legacy') {
    targetKeys = ['philo', 'fathers', 'josephus'];
  } else if (targetArg === 'corpora' || targetArg === 'acr') {
    targetKeys = [...CORPORA_KEYS];
  } else {
    targetKeys = [targetArg];
  }

  for (const key of targetKeys) {
    if (!APPS[key]) {
      console.error(`❌ Unknown app: "${key}". Available: ${Object.keys(APPS).join(', ')}`);
      printUsage();
      process.exit(1);
    }
  }

  const checkLatest = args.includes('--check-latest');
  let releases;
  if (checkLatest) {
    console.log('\n🔍 Querying all GitHub Releases for cbop-dev/polyglot-suite...');
    releases = fetchGitHubReleases();
    if (releases) {
      console.log(`   Connected to GitHub CLI: found ${releases.length} total repository releases.\n`);
    } else {
      console.warn(`   ⚠️ Could not query GitHub Releases via "gh release list". Proceeding with local inspection.\n`);
    }
  } else {
    console.log('\n🔍 Checking local DB tags directly against GitHub Releases for cbop-dev/polyglot-suite...');
  }

  const results = [];
  // Use unique app dirs to avoid duplicate checks when aliases are given
  const seenDirs = new Set();
  for (const key of targetKeys) {
    const app = APPS[key];
    if (seenDirs.has(app.dir)) continue;
    seenDirs.add(app.dir);
    results.push(checkAppStatus(key, releases));
  }

  console.log('='.repeat(78));
  console.log('DATABASE RELEASE STATUS REPORT');
  console.log('='.repeat(78));

  for (const res of results) {
    console.log(`\n📦 ${res.name} [key: ${res.appKey}]`);
    if (res.error) {
      console.log(`   ❌ Error: ${res.error}`);
      continue;
    }
    console.log(`   Local Version  : ${res.localVersion}`);
    console.log(`   Local Chunks   : ${res.chunkCount} files (${res.sizeMb} MB on disk)`);
    console.log(`   GitHub Latest  : ${res.latestRemoteTag}`);
    console.log(`   Published on GH: ${res.isLocalPublished ? 'Yes' : 'No'}`);
    console.log(`   Status         : ${res.statusEmoji} ${res.status}`);
    console.log(`   Details        : ${res.message}`);
    if (res.action) {
      console.log(`   👉 Action      : ${res.action}`);
    }
  }

  console.log('\n' + '='.repeat(78) + '\n');
  printSummary(results);
}

function formatList(items) {
  if (items.length === 0) return '';
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(', ')}, and ${items[items.length - 1]}`;
}

export function printSummary(results) {
  const total = results.length;
  const outOfSync = results
    .filter((r) => r.error || r.status !== 'UP_TO_DATE')
    .map((r) => r.appKey);
  const upToDateCount = total - outOfSync.length;

  console.log(`${upToDateCount}/${total} databases are up to date.`);
  if (outOfSync.length === 0) {
    console.log(`0/${total} are out of sync.`);
  } else {
    console.log(`${outOfSync.length}/${total} are out of sync: ${formatList(outOfSync)}`);
  }
}

function getCdnPathPrefix(appKey, app, config) {
  const version = config.databaseVersion;
  const prefix = config.urlPrefix;
  if (app.dir === APPS.bible.dir || appKey === 'bible') {
    return `bible/${version}/${prefix}`;
  }
  const corpusId = path.basename(app.dir);
  return `corpora/${corpusId}/${version}/${prefix}`;
}

async function runWithConcurrency(items, limit, fn) {
  const results = new Array(items.length);
  let nextIdx = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (nextIdx < items.length) {
      const idx = nextIdx++;
      results[idx] = await fn(items[idx], idx);
    }
  });
  await Promise.all(workers);
  return results;
}

async function checkAppR2Status(appKey, cdnBaseUrl) {
  const app = APPS[appKey];
  if (!app) {
    throw new Error(`Unknown app "${appKey}". Available: ${Object.keys(APPS).join(', ')}`);
  }

  const configPath = path.join(app.dir, 'config.json');
  if (!fs.existsSync(configPath)) {
    return { appKey, name: app.name, error: `Missing config.json at ${configPath}` };
  }

  const config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
  const { databaseVersion, urlPrefix, serverChunkSize, databaseLengthBytes, suffixLength = 2 } = config;
  if (!databaseVersion || !urlPrefix || !serverChunkSize || typeof databaseLengthBytes !== 'number') {
    return { appKey, name: app.name, error: `Incomplete config.json fields at ${configPath}` };
  }

  const normalizedCdn = cdnBaseUrl.replace(/\/+$/, '');
  const pathPrefix = getCdnPathPrefix(appKey, app, config);
  const expectedCount = Math.ceil(databaseLengthBytes / serverChunkSize);

  const chunks = Array.from({ length: expectedCount }, (_, i) => {
    const suffix = String(i).padStart(suffixLength, '0');
    const name = `${urlPrefix}${suffix}`;
    const expectedBytes = i < expectedCount - 1
      ? serverChunkSize
      : databaseLengthBytes - i * serverChunkSize;
    return {
      name,
      url: `${normalizedCdn}/${pathPrefix}${suffix}`,
      expectedBytes,
    };
  });

  const localChunks = getMatchingChunks(app);
  let localBytes = 0;
  for (const file of localChunks) {
    try {
      localBytes += fs.statSync(path.join(app.dir, file)).size;
    } catch {}
  }

  const headResults = await runWithConcurrency(chunks, 8, async (chunk) => {
    try {
      const res = await fetch(chunk.url, { method: 'HEAD' });
      const len = Number(res.headers.get('content-length') || 0);
      return {
        name: chunk.name,
        url: chunk.url,
        ok: res.ok,
        status: res.status,
        bytes: len,
        expectedBytes: chunk.expectedBytes,
        sizeMatch: res.ok && len === chunk.expectedBytes,
      };
    } catch (err) {
      return {
        name: chunk.name,
        url: chunk.url,
        ok: false,
        status: 0,
        bytes: 0,
        expectedBytes: chunk.expectedBytes,
        sizeMatch: false,
        error: err.message,
      };
    }
  });

  let rangeSupported = false;
  if (chunks.length > 0) {
    try {
      const rangeRes = await fetch(chunks[0].url, { headers: { Range: 'bytes=0-0' } });
      rangeSupported = rangeRes.status === 206;
    } catch {}
  }

  const missing = headResults.filter((r) => !r.ok);
  const mismatched = headResults.filter((r) => r.ok && !r.sizeMatch);
  const remoteBytes = headResults.reduce((sum, r) => sum + (r.ok ? r.bytes : 0), 0);
  const remoteMb = (remoteBytes / (1024 * 1024)).toFixed(1);
  const expectedMb = (databaseLengthBytes / (1024 * 1024)).toFixed(1);

  let status = 'UP_TO_DATE';
  let statusEmoji = '✅';
  let message = `All ${expectedCount} chunks (${remoteMb} MB) verified on R2 and Range requests (206) work.`;
  let action = 'No action needed.';

  if (missing.length > 0) {
    status = 'R2_CHUNKS_MISSING';
    statusEmoji = '❌';
    message = `${missing.length}/${expectedCount} chunks missing or unreachable on R2 (first: ${missing[0].name} HTTP ${missing[0].status}).`;
    action = `Upload ${databaseVersion} chunks to ${normalizedCdn}/${path.posix.dirname(pathPrefix)}`;
  } else if (mismatched.length > 0 || remoteBytes !== databaseLengthBytes) {
    status = 'R2_SIZE_MISMATCH';
    statusEmoji = '❌';
    message = `R2 byte sum (${remoteBytes} B) differs from config.json (${databaseLengthBytes} B).`;
    action = `Re-upload ${databaseVersion} chunks to R2.`;
  } else if (!rangeSupported) {
    status = 'R2_RANGE_FAILED';
    statusEmoji = '⚠️';
    message = `Chunks exist (${remoteMb} MB), but Range: bytes=0-0 did not return HTTP 206.`;
    action = 'Check Cloudflare R2 / CDN compression and Range header settings.';
  } else if (localChunks.length > 0 && localBytes !== remoteBytes) {
    status = 'LOCAL_R2_MISMATCH';
    statusEmoji = '🔄';
    message = `R2 matches config.json (${expectedMb} MB), but local disk chunks (${(localBytes / (1024 * 1024)).toFixed(1)} MB) differ.`;
    action = 'Re-run rclone copy if local DB was rebuilt without bumping databaseVersion.';
  }

  return {
    appKey,
    name: app.name,
    version: databaseVersion,
    cdnFolder: `${normalizedCdn}/${path.posix.dirname(pathPrefix)}`,
    expectedCount,
    remoteCount: headResults.filter((r) => r.ok).length,
    remoteMb,
    localCount: localChunks.length,
    localMb: (localBytes / (1024 * 1024)).toFixed(1),
    rangeSupported,
    status,
    statusEmoji,
    message,
    action,
  };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isMain) {
  const args = process.argv.slice(2);
  if (args.includes('--r2')) {
    loadEnvDeploy();
    const cdnIdx = args.indexOf('--cdn');
    const cdnUrl = cdnIdx !== -1 && args[cdnIdx + 1] ? args[cdnIdx + 1] : process.env.VITE_DB_CDN_URL;
    if (!cdnUrl) {
      console.error('❌ Missing VITE_DB_CDN_URL. Set it in .env.deploy (see .env.deploy.example) or pass --cdn <url>.');
      process.exit(1);
    }
    const positional = args.filter((a, idx) => !a.startsWith('-') && idx !== cdnIdx + 1);
    const targetArg = positional[0] || 'all';
    const targetKeys = targetArg === 'all'
      ? ['bible', ...CORPORA_KEYS]
      : (targetArg === 'corpora' || targetArg === 'acr')
        ? [...CORPORA_KEYS]
        : [targetArg];

    for (const key of targetKeys) {
      if (!APPS[key]) {
        console.error(`❌ Unknown app: "${key}". Available: ${Object.keys(APPS).join(', ')}`);
        process.exit(1);
      }
    }

    console.log(`\n🔍 Checking local config.json manifests against R2 CDN (${cdnUrl})...`);
    const seenDirs = new Set();
    const keysToCheck = [];
    for (const key of targetKeys) {
      const app = APPS[key];
      if (seenDirs.has(app.dir)) continue;
      seenDirs.add(app.dir);
      keysToCheck.push(key);
    }

    Promise.all(keysToCheck.map((key) => checkAppR2Status(key, cdnUrl))).then((results) => {
      console.log('='.repeat(78));
      console.log('CLOUDFLARE R2 DATABASE STATUS REPORT');
      console.log('='.repeat(78));
      let hasError = false;
      for (const res of results) {
        console.log(`\n📦 ${res.name} [key: ${res.appKey}]`);
        if (res.error) {
          hasError = true;
          console.log(`   ❌ Error: ${res.error}`);
          continue;
        }
        if (res.status !== 'UP_TO_DATE') hasError = true;
        console.log(`   Version       : ${res.version}`);
        console.log(`   R2 Location   : ${res.cdnFolder}`);
        console.log(`   R2 Chunks     : ${res.remoteCount}/${res.expectedCount} files (${res.remoteMb} MB)`);
        console.log(`   Local Chunks  : ${res.localCount} files (${res.localMb} MB on disk)`);
        console.log(`   HTTP 206 Range: ${res.rangeSupported ? 'Yes' : 'No'}`);
        console.log(`   Status        : ${res.statusEmoji} ${res.status}`);
        console.log(`   Details       : ${res.message}`);
        if (res.status !== 'UP_TO_DATE') {
          console.log(`   👉 Action     : ${res.action}`);
        }
      }
      console.log('\n' + '='.repeat(78) + '\n');
      printSummary(results);
      if (hasError) process.exitCode = 1;
    });
  } else {
    main();
  }
}
