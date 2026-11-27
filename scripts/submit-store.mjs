import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const target = process.argv[2];
if (target !== 'chrome' && target !== 'firefox') {
  throw new Error(`Unsupported store target: ${target || '(missing)'}. Expected "chrome" or "firefox".`);
}

const pkg = JSON.parse(fs.readFileSync(path.resolve('package.json'), 'utf8'));
const version = pkg.version;
if (!version) throw new Error('Missing version in package.json.');

if (process.env.GITHUB_REF_TYPE === 'tag') {
  const expectedTag = `v${version}`;
  if (process.env.GITHUB_REF_NAME !== expectedTag) {
    throw new Error(`Tag ${process.env.GITHUB_REF_NAME} does not match package.json version ${expectedTag}.`);
  }
}

function requireEnv(name) {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

function ensureFile(filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing required file: ${filePath}`);
  }
  return filePath;
}

function normalizePrivateKey(value) {
  let key = value.trim();
  if ((key.startsWith('"') && key.endsWith('"')) || (key.startsWith("'") && key.endsWith("'"))) {
    key = key.slice(1, -1);
  }
  return key.replaceAll('\\n', '\n').trim();
}

const env = {
  ...process.env,
  DRY_RUN: process.env.DRY_RUN === 'true' ? 'true' : 'false',
};
delete env.CHROME_ZIP;
delete env.FIREFOX_ZIP;
delete env.EDGE_ZIP;
delete env.OPERA_ZIP;

if (target === 'chrome') {
  const zip = ensureFile(path.resolve('.output', `chatpick-${version}-chrome.zip`));
  requireEnv('CHROME_EXTENSION_ID');
  requireEnv('CHROME_PUBLISHER_ID');
  requireEnv('CHROME_SERVICE_ACCOUNT_CLIENT_EMAIL');
  const privateKey = normalizePrivateKey(requireEnv('CHROME_SERVICE_ACCOUNT_PRIVATE_KEY'));
  Object.assign(env, {
    CHROME_API_VERSION: 'v2',
    CHROME_ZIP: zip,
    CHROME_SERVICE_ACCOUNT_PRIVATE_KEY: privateKey,
  });
} else {
  const zip = ensureFile(path.resolve('.output', `chatpick-${version}-firefox.zip`));
  const sourcesZip = ensureFile(path.resolve('.output', `chatpick-${version}-firefox-sources.zip`));
  const metadataFile = ensureFile(path.resolve('docs/firefox-amo-metadata.json'));
  requireEnv('FIREFOX_EXTENSION_ID');
  requireEnv('FIREFOX_JWT_ISSUER');
  requireEnv('FIREFOX_JWT_SECRET');
  Object.assign(env, {
    FIREFOX_ZIP: zip,
    FIREFOX_SOURCES_ZIP: sourcesZip,
    FIREFOX_CHANNEL: 'listed',
    FIREFOX_COMPATIBILITY: 'firefox',
    FIREFOX_AMO_METADATA_FILE: metadataFile,
  });
}

const result = spawnSync('pnpm', ['exec', 'wxt', 'submit'], {
  stdio: 'inherit',
  env,
});
if (result.error) throw result.error;
process.exit(result.status ?? 1);
