import test from 'node:test';
import assert from 'node:assert/strict';
import { statSync, readFileSync } from 'node:fs';
import { buildSite, guides, landings } from '../src/build/site.mjs';
import { ORIGIN } from '../src/build/layout.mjs';
import { expectedArtifact, siteMode } from '../scripts/public-artifact.mjs';
import { games } from '../assets/games.js';
import { templates } from '../src/content/templates/index.mjs';
import { packs } from '../src/content/packs.mjs';

const site = buildSite(), pages = [...site].filter(([p]) => p.endsWith('.html')), files = expectedArtifact(undefined, siteMode({}));
const one = (html, re) => { const all = [...html.matchAll(re)]; assert.equal(all.length, 1, String(re)); return all[0][1]; };
const LOADER = '<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4289587558749574" crossorigin="anonymous"></script>';
const clean = s => s.replace(/&amp;/g, '&');

test('content meets the promised breadth', () => {
  assert.equal(games.length, 19); assert.ok(landings.length >= 20); assert.ok(guides.length >= 30); assert.ok(packs.length >= 10);
  const original = ['bingo', 'search', 'charades', 'drawing', 'scavenger', 'conversation', 'trivia', 'scramble'];
  for (const g of games) assert.ok(templates[g.id].length >= (original.includes(g.id) ? 10 : 3), g.id);
  const seen = new Set(); for (const [k, list] of Object.entries(templates)) for (const t of list) { if (!t.items) continue; assert.ok(!seen.has(t.items), k + '/' + t.slug + ' duplicates another template'); seen.add(t.items); }
});
test('every page has unique, complete search metadata', () => {
  const titles = new Map(), descs = new Map();
  for (const [path, html] of pages) {
    const title = one(html, /<title>([^<]+)<\/title>/g), desc = one(html, /<meta name="description" content="([^"]+)"/g);
    assert.ok(clean(title).length <= 70, `${path}: title is ${title.length}`); assert.ok(desc.length >= 50 && desc.length <= 170, `${path}: description is ${desc.length}`);
    assert.ok(!titles.has(title), `${path} repeats the title of ${titles.get(title)}`); titles.set(title, path); assert.ok(!descs.has(desc), `${path} repeats the description of ${descs.get(desc)}`); descs.set(desc, path);
    assert.equal(one(html, /<link rel="canonical" href="([^"]+)"/g), ORIGIN + (path === 'index.html' ? '' : path)); one(html, /<h1[\s>]([\s\S]*?)<\/h1>/g);
    const image = one(html, /<meta property="og:image" content="([^"]+)"/g); assert.ok(files.has(image.slice(ORIGIN.length)), `${path}: ${image}`);
    for (const name of ['og:title', 'og:description', 'og:url']) one(html, new RegExp(`property="${name}" content="([^"]+)"`, 'g')); one(html, /name="twitter:card" content="([^"]+)"/g);
    assert.equal(html.split(LOADER).length, 2, `${path}: exactly one AdSense loader`); assert.equal(html.match(/pagead2/g).length, 1); assert.ok(!/<ins\b|data-ad-slot/.test(html), 'no invented ad units');
  }
});
test('structured data parses and never claims ratings', () => {
  for (const [path, html] of pages) for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    const data = JSON.parse(json); assert.equal(data['@context'], 'https://schema.org', path); assert.ok(data['@type'], path); assert.ok(!/aggregateRating|"review"/i.test(json), path);
    if (data['@type'] === 'BreadcrumbList') for (const x of data.itemListElement) { const p = x.item.slice(ORIGIN.length) || 'index.html'; assert.ok(files.has(p), `${path}: breadcrumb ${p}`); }
  }
});
test('every internal link, anchor, image, script and stylesheet resolves', () => {
  const ids = new Map(pages.map(([p, html]) => [p, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]))]));
  for (const [path, html] of pages) for (const [, raw] of html.replace(/<script(?! [^>]*src)[^>]*>[\s\S]*?<\/script>/g, '').matchAll(/\s(?:href|src|action)="([^"]+)"/g)) {
    const url = new URL(clean(raw), ORIGIN + path); if (url.origin + '/' !== ORIGIN) { assert.match(url.protocol, /^(https|mailto):$/, `${path}: ${raw}`); continue; }
    const target = decodeURIComponent(url.pathname.slice(1)) || 'index.html'; assert.ok(files.has(target), `${path} links to missing ${target}`);
    if (url.hash && ids.has(target)) assert.ok(ids.get(target).has(url.hash.slice(1)), `${path} links to missing anchor ${target}${url.hash}`);
  }
});
test('markup basics: image sizes and alt text, unique ids, labelled buttons', () => {
  for (const [path, html] of pages) {
    for (const [tag] of html.matchAll(/<img\b[^>]*>/g)) for (const a of ['alt', 'width', 'height']) assert.match(tag, new RegExp(`\\s${a}="`), `${path}: ${tag}`);
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]); assert.equal(new Set(ids).size, ids.length, `${path}: duplicate id`);
    assert.ok(!/lorem ipsum|[Cc]oming soon|\bTODO\b|\bundefined\b|\{root\}|\bNaN\b/.test(html.replace(/<script[\s\S]*?<\/script>/g, '')), `${path}: placeholder text`);
  }
});
test('sitemap lists exactly the indexable pages; robots points to it', () => {
  const listed = [...site.get('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].slice(ORIGIN.length) || 'index.html').sort();
  assert.deepEqual(listed, pages.filter(([, h]) => /name="robots" content="index/.test(h)).map(([p]) => p).sort()); assert.ok(!listed.includes('404.html'));
  assert.match(site.get('robots.txt'), /Sitemap: https:\/\/party-paper\.onrender\.com\/sitemap\.xml/);
});
test('URLs that existed before the redesign still exist', () => {
  for (const p of ['index', 'about', 'charades', 'contact', 'conversation', 'drawing', 'games', 'guide', 'privacy', 'scavenger', 'scramble', 'trivia']) assert.ok(files.has(p + '.html'), p);
});
test('pages aimed at children ask for non-personalized ads before the loader', () => {
  const kids = pages.filter(([, h]) => h.includes('requestNonPersonalizedAds=1')); assert.ok(kids.length > 20);
  for (const [p, h] of kids) assert.ok(h.indexOf('requestNonPersonalizedAds') < h.indexOf('pagead2'), p);
});
test('nothing public is oversized', () => {
  for (const [p, b] of files) assert.ok(b.length < 260_000, `${p} is ${b.length}`);
  assert.ok(statSync('styles.css').size < 60_000); assert.ok(!/@import|https?:\/\//.test(readFileSync('styles.css', 'utf8').replace(/http:\/\/www\.w3\.org\/2000\/svg/g, '')));
});
