// Builds dist/: generated pages plus an exact allowlist of public source files.
import { lstatSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { languages } from '../assets/languages.js';
import { games } from '../assets/games.js';
import { friends } from '../art/friends.mjs';
import { sceneList } from '../art/scene-list.mjs';
import { allTemplates } from '../src/content/templates/index.mjs';
import { buildSite } from '../src/build/site.mjs';

export const repositoryRoot = fileURLToPath(new URL('../', import.meta.url));
/** Copied by the existing Render command after `npm test`, so they must exist at the repository root. */
export const printFiles = Object.freeze(['index.html', 'styles.css', 'app.js', 'core.js']);
const names = ['FONT-LICENSE.txt', 'OFL.txt', 'ads-config.json', 'ads.js', 'favicon.svg', 'game-engine.js', 'games.js', 'i18n.js', 'languages.js', 'party.woff', 'sheet.css', 'theme.js',
  ...['daily', 'engines', 'library', 'pack', 'plan', 'planner', 'play', 'play-page', 'qr', 'random', 'share', 'sheets', 'shelf', 'site', 'store'].map(n => `js/${n}.js`),
  ...['bunting', 'star', 'confetti'].map(n => `decorations/${n}.svg`), 'print/corner-stars.svg', 'print/corner-stars-outline.svg',
  ...friends.flatMap(f => ['primary', 'welcome', 'celebrate', 'think', 'avatar', 'outline'].map(v => `characters/${f.id}/${f.id}-${v}.svg`)),
  ...[...Object.keys(sceneList), 'hero', 'empty-favorites', 'empty-search', 'not-found', 'all-done'].map(n => `illustrations/${n}.svg`),
  ...[...Object.keys(sceneList), ...games.map(g => 'game-' + g.page.replace('.html', ''))].map(n => `social/${n}.jpg`),
  ...allTemplates.map(t => `previews/${t.game}-${t.slug}.jpg`)];
export const assetFiles = Object.freeze([...names.map(n => 'assets/' + n), ...languages.map(({ code }) => {
  if (!/^[a-z]{2,3}$/.test(code)) throw new Error('Unsafe locale code: ' + code);
  return 'assets/i18n/' + code + '.json';
})].sort());
/** Every file that must exist in the repository for a build. */
export const sourceFiles = Object.freeze([...printFiles, ...assetFiles].sort());

/** SITE_ENV=preview adds noindex and drops the sitemap. Anything else is production. */
export function siteMode(env = process.env) {
  const preview = env.SITE_ENV === 'preview', basePath = env.SITE_BASE ?? (preview ? '/party-paper/' : '/');
  if (!/^\/(?:[a-z0-9-]+\/)*$/.test(basePath)) throw new Error('Unsafe SITE_BASE');
  return { mode: preview ? 'preview' : 'production', basePath };
}
function requireRegularFile(root, relative) {
  let current = root;
  for (const [i, segment] of relative.split('/').entries()) {
    current = join(current, segment);
    const stat = lstatSync(current);
    if (stat.isSymbolicLink() || (i === relative.split('/').length - 1 ? !stat.isFile() : !stat.isDirectory())) throw new Error('Unexpected file type: ' + relative);
  }
  return current;
}
// Never follow symlinks, including directory symlinks.
export function listFiles(root) {
  if (!lstatSync(root).isDirectory() || lstatSync(root).isSymbolicLink()) throw new Error('Not a regular directory: ' + root);
  const result = [];
  (function walk(dir, prefix = '') {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const relative = prefix + entry.name;
      if (entry.isDirectory()) walk(join(dir, entry.name), relative + '/');
      else if (entry.isFile()) result.push(relative);
      else throw new Error('Unexpected artifact entry: ' + relative);
    }
  })(root);
  return result.sort();
}
function assertExact(actual, expected, label) {
  const allow = new Set(expected), found = new Set(actual), extra = actual.filter(f => !allow.has(f)), missing = expected.filter(f => !found.has(f));
  if (extra.length || missing.length) throw new Error(`${label} mismatch: extra=[${extra.join(', ')}], missing=[${missing.join(', ')}]`);
}
export function readAdConfig(root = repositoryRoot) {
  const config = JSON.parse(readFileSync(requireRegularFile(root, 'assets/ads-config.json'), 'utf8'));
  if (config.publisherId && !/^ca-pub-[0-9]{16}$/.test(config.publisherId)) throw new Error('Invalid publisher ID');
  if (config.enabled !== false) throw new Error('Ads activation requires a reviewed CMP integration; keep enabled=false until implemented.');
  return config;
}
export const assertLegacyAssetBoundary = (root = repositoryRoot) => assertExact(listFiles(join(root, 'assets')).map(f => 'assets/' + f), assetFiles, 'Legacy assets allowlist');
const adsTxt = config => `google.com, ${config.publisherId.slice(3)}, DIRECT, f08c47fec0942fa0\n`;
/** Expected dist contents: path → Buffer. index.html comes from the generator, never from a stale copy. */
export function expectedArtifact(root = repositoryRoot, site = siteMode()) {
  const files = new Map([...buildSite(site)].map(([p, text]) => [p, Buffer.from(text)]));
  for (const relative of sourceFiles) if (relative !== 'index.html') files.set(relative, readFileSync(requireRegularFile(root, relative)));
  const config = readAdConfig(root); if (config.publisherId) files.set('ads.txt', Buffer.from(adsTxt(config)));
  return files;
}
/** The committed homepage must equal the production build, because Render serves that copy. */
export function assertCommittedHome(root = repositoryRoot) {
  if (readFileSync(requireRegularFile(root, 'index.html'), 'utf8').replaceAll('\r\n', '\n') !== buildSite().get('index.html')) throw new Error('index.html is stale. Run npm run build:home and commit the result.');
}
export function verifyPublicArtifact(root = repositoryRoot, out = join(root, 'dist'), site = siteMode()) {
  const expected = expectedArtifact(root, site); assertExact(listFiles(out), [...expected.keys()].sort(), 'Public artifact');
  for (const [relative, body] of expected) if (!readFileSync(requireRegularFile(out, relative)).equals(body)) throw new Error('Public artifact differs from source: ' + relative);
  return expected;
}
// Render runs `npm test` (whose posttest calls this with seoOnly), then copies printFiles and assets/ itself.
// Copying assets here as well would make its `cp -R` nest assets/assets.
export function buildPublicArtifact({ root = repositoryRoot, seoOnly = false, site = siteMode() } = {}) {
  const sourceRoot = resolve(root), out = join(sourceRoot, 'dist');
  assertLegacyAssetBoundary(sourceRoot);
  const files = expectedArtifact(sourceRoot, site); // Validates every input before the old output is removed.
  rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
  for (const [relative, body] of files) {
    if (seoOnly && (relative.startsWith('assets/') || printFiles.includes(relative))) continue;
    const target = join(out, relative); mkdirSync(dirname(target), { recursive: true }); writeFileSync(target, body);
  }
  if (!seoOnly) verifyPublicArtifact(sourceRoot, out, site);
  return out;
}
export const refreshHome = (root = repositoryRoot) => writeFileSync(join(root, 'index.html'), buildSite().get('index.html'));
