#!/usr/bin/env node
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

export const APPS = {
  bible: {
    name: 'Polyglot Bible & BLE Engine',
    dir: path.join(REPO_ROOT, 'apps/polyglot-bible-reader/static/db'),
    pattern: 'polyglot.db.*',
    defaultPrefix: 'bible-data-v',
    title: 'Polyglot Bible & Lexeme Explorer SQLite Database',
    notes: 'Consolidated master SQLite database (48MB chunks) and unified lexemes for Polyglot Bible Reader and Biblical Lexeme Explorer.',
  },
};
APPS.data = APPS.bible;
APPS['bible-data'] = APPS.bible;
APPS.lex = APPS.bible;

export const CORPORA_KEYS = [];

function registerCorporaFromManifest() {
  const manifestPath = path.join(REPO_ROOT, 'apps/ancient-corpora-reader/corpora.manifest.json');
  if (!fs.existsSync(manifestPath)) return;
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
  for (const entry of manifest.corpora || []) {
    const id = entry.id;
    const key = `corpora-${id}`;
    const pipe = entry.pipeline || {};
    const chunkPrefix = pipe.chunkPrefix || `${id}.db`;
    APPS[key] = {
      name: `Ancient Corpora: ${entry.name}`,
      dir: path.join(REPO_ROOT, `apps/ancient-corpora-reader/static/db/${id}`),
      pattern: `${chunkPrefix}.*`,
      defaultPrefix: pipe.dbTagPrefix || `corpora-${id}-db-v`,
      title: `Ancient Corpora - ${entry.name} SQLite Database`,
      notes: `Pre-computed normalized SQLite chunks with snippet indexes for Ancient Corpora Reader (${entry.name}).`,
    };
    CORPORA_KEYS.push(key);
    for (const alias of pipe.aliases || [id]) {
      APPS[alias] = APPS[key];
    }
  }
}

registerCorporaFromManifest();

export function getGhEnv() {
  const env = { ...process.env };
  // In GitHub Actions CI, preserve the runner token
  if (process.env.GITHUB_ACTIONS) {
    return env;
  }
  try {
    execSync('gh repo view cbop-dev/polyglot-suite --json name', { stdio: 'ignore', env });
    return env;
  } catch {
    delete env.GH_TOKEN;
    delete env.GITHUB_TOKEN;
    return env;
  }
}

export const ghEnv = getGhEnv();

export function getAppConfig(appKey) {
  const app = APPS[appKey];
  if (!app) {
    throw new Error(`Unknown app: "${appKey}". Available: ${Object.keys(APPS).join(', ')}`);
  }
  const configPath = path.join(app.dir, 'config.json');
  if (!fs.existsSync(configPath)) {
    throw new Error(`Config file not found at ${configPath}`);
  }
  const config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
  const tag = config.databaseVersion;
  if (!tag) {
    throw new Error(`"databaseVersion" is not defined in ${configPath}`);
  }
  return { ...app, configPath, tag };
}

export function pullApp(appKey) {
  const app = getAppConfig(appKey);
  console.log(`📥 Downloading database chunks for ${app.name} [release: ${app.tag}]...`);
  fs.mkdirSync(app.dir, { recursive: true });
  execSync(
    `gh release download "${app.tag}" --repo cbop-dev/polyglot-suite --pattern "${app.pattern}" --dir "${app.dir}" --clobber`,
    {
      stdio: 'inherit',
      cwd: REPO_ROOT,
      env: ghEnv,
    }
  );
  console.log(`✅ Successfully downloaded ${app.name} chunks to ${app.dir}\n`);
}

function sleepSync(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

function getLocalChunkFiles(app) {
  const regex = new RegExp('^' + app.pattern.replace(/\./g, '\\.').replace(/\*/g, '.*') + '$');
  return fs
    .readdirSync(app.dir)
    .filter((file) => regex.test(file))
    .sort()
    .map((file) => path.join(app.dir, file));
}

function uploadAssetWithRetry(tag, filePath, maxRetries = 4) {
  const fileName = path.basename(filePath);
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      execSync(
        `gh release upload "${tag}" "${filePath}" --repo cbop-dev/polyglot-suite --clobber`,
        {
          stdio: ['ignore', 'pipe', 'pipe'],
          cwd: REPO_ROOT,
          env: ghEnv,
          encoding: 'utf-8',
        }
      );
      return;
    } catch (err) {
      const stderr = (err.stderr || err.message || '').toString();
      const isRateLimit = /403|429|rate limit/i.test(stderr);
      if (isRateLimit && attempt < maxRetries) {
        const waitSec = 30 * Math.pow(2, attempt - 1);
        console.warn(`   ⚠️ Rate limited uploading ${fileName} (attempt ${attempt}/${maxRetries}). Waiting ${waitSec}s before retry...`);
        sleepSync(waitSec * 1000);
        continue;
      }
      if (stderr) {
        console.error(stderr.trim());
      }
      throw err;
    }
  }
}

export function publishApp(appKey) {
  const app = getAppConfig(appKey);
  console.log(`📤 Publishing database chunks for ${app.name} [release: ${app.tag}]...`);
  const chunkFiles = getLocalChunkFiles(app);
  if (chunkFiles.length === 0) {
    throw new Error(`No chunk files matching "${app.pattern}" found in ${app.dir}`);
  }

  let isDraft = false;
  let existingAssetNames = new Set();

  try {
    const raw = execSync(
      `gh release view "${app.tag}" --repo cbop-dev/polyglot-suite --json isDraft,assets`,
      { stdio: ['ignore', 'pipe', 'ignore'], cwd: REPO_ROOT, env: ghEnv, encoding: 'utf-8' }
    );
    const info = JSON.parse(raw);
    isDraft = Boolean(info.isDraft);
    existingAssetNames = new Set((info.assets || []).map((a) => a.name));
    console.log(`Release ${app.tag} exists (${isDraft ? 'draft' : 'published'}, ${existingAssetNames.size} existing assets). Resuming/updating assets...`);
  } catch {
    console.log(`Creating draft release ${app.tag}...`);
    execSync(
      `gh release create "${app.tag}" --draft --repo cbop-dev/polyglot-suite --title "${app.title} ${app.tag}" --notes "${app.notes}"`,
      {
        stdio: 'inherit',
        cwd: REPO_ROOT,
        env: ghEnv,
      }
    );
    isDraft = true;
  }

  const allFiles = [...chunkFiles, app.configPath];
  let uploadedCount = 0;
  let skippedCount = 0;

  for (let i = 0; i < allFiles.length; i++) {
    const filePath = allFiles[i];
    const fileName = path.basename(filePath);
    const isConfig = filePath === app.configPath;

    if (!isConfig && existingAssetNames.has(fileName)) {
      skippedCount++;
      console.log(`   [${i + 1}/${allFiles.length}] Skipping ${fileName} (already on release)`);
      continue;
    }

    console.log(`   [${i + 1}/${allFiles.length}] Uploading ${fileName}...`);
    uploadAssetWithRetry(app.tag, filePath);
    uploadedCount++;

    if (i < allFiles.length - 1) {
      sleepSync(1500);
    }
  }

  if (isDraft) {
    console.log(`Publishing draft release ${app.tag}...`);
    execSync(
      `gh release edit "${app.tag}" --draft=false --repo cbop-dev/polyglot-suite`,
      {
        stdio: 'inherit',
        cwd: REPO_ROOT,
        env: ghEnv,
      }
    );
  }

  console.log(`✅ Successfully published release ${app.tag} for ${app.name} (${uploadedCount} uploaded, ${skippedCount} skipped)!\n`);
}

export function printUsage() {
  console.log(`
Database Sync Script (scripts/sync_db.js)
========================================
Synchronizes pre-computed SQLite database chunks between GitHub Releases and local static/db/ directories.

Usage:
  node scripts/sync_db.js <--pull | --publish> [app]
  npm run pull:db [app]
  npm run push:db [app]

Actions:
  --pull, pull         Download database chunks from GitHub Releases to local static/db/
  --publish, publish   Upload local database chunks to GitHub Releases

Apps:
  all                  Sync all reader databases (bible, corpora-af, corpora-philo, corpora-josephus, corpora-justin) [default for pull]
  bible (or data, lex) Polyglot Bible Reader & BLE database (tag: bible-data-vX.Y.Z)
  corpora (or acr)     All Ancient Corpora Reader databases (AF, Philo, Josephus, Justin)
  corpora-af           Ancient Corpora - Apostolic Fathers database (tag: corpora-af-db-vX.Y.Z) [aliases: af, fathers]
  corpora-philo        Ancient Corpora - Philo database (tag: corpora-philo-db-vX.Y.Z) [alias: philo]
  corpora-josephus     Ancient Corpora - Josephus database (tag: corpora-josephus-db-vX.Y.Z) [aliases: josephus, jr]
  corpora-justin       Ancient Corpora - Justin Martyr database (tag: corpora-justin-db-vX.Y.Z) [alias: justin]

Options:
  --help, -h, help     Show this help message

Workflow Note:
  Before running 'npm run build:gh', ensure database chunks exist locally by running 'npm run pull:db'.
  In GitHub Actions CI, 'npm run pull:db' is executed automatically during deployment.

Examples:
  npm run pull:db                       # Pull all reader databases from GitHub Releases
  npm run pull:db:corpora               # Pull all Ancient Corpora databases
  node scripts/sync_db.js pull bible    # Pull only the biblical database
  node scripts/sync_db.js publish bible # Upload local bible chunks to GitHub Releases
`);
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === __filename;

if (isMain) {
  const action = process.argv[2];
  const targetApp = process.argv[3] || 'all';

  if (!action || action === '--help' || action === '-h' || action === 'help') {
    printUsage();
    process.exit(0);
  }

  let targets;
  if (targetApp === 'all') {
    targets = ['bible', ...CORPORA_KEYS];
  } else if (targetApp === 'legacy') {
    targets = ['philo', 'fathers', 'josephus'];
  } else if (targetApp === 'corpora' || targetApp === 'acr') {
    targets = [...CORPORA_KEYS];
  } else {
    targets = [targetApp];
  }

  if (!['--pull', 'pull', '--publish', 'publish'].includes(action)) {
    printUsage();
    process.exit(1);
  }

  for (const key of targets) {
    if (!APPS[key]) {
      console.error(`❌ Unknown app: "${key}". Available apps: ${Object.keys(APPS).join(', ')}`);
      process.exit(1);
    }
    try {
      if (action === '--pull' || action === 'pull') {
        pullApp(key);
      } else {
        publishApp(key);
      }
    } catch (err) {
      console.error(`❌ Error syncing ${key}:`, err.message);
      process.exit(1);
    }
  }
}
