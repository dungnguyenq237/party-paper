import { languages } from '../../assets/languages.js';
import { esc } from './html.mjs';
export const ORIGIN = 'https://party-paper.onrender.com/';
export const UPDATED = '2026-12-22';
const ADS = '<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4289587558749574" crossorigin="anonymous"></script>';
export const icon = {
  heart: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 20.3S3.5 15.4 3.5 9.2A4.7 4.7 0 0 1 12 6.5a4.7 4.7 0 0 1 8.5 2.7c0 6.2-8.5 11.1-8.5 11.1Z" fill="var(--heart,none)" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/></svg>',
  search: '<svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true"><path d="m20 20-4.6-4.6M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  menu: '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path class="menu-lines" d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
};
const themes = [['system', '<path d="M4 5h16v11H4zM9 20h6M12 16v4"/>'], ['light', '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>'], ['dark', '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z"/>']];
const mark = root => `<img src="${root}assets/favicon.svg" alt="" width="38" height="38">`;
const NAV = [['games.html', 'Games'], ['occasions.html', 'Occasions'], ['packs.html', 'Party packs'], ['guides.html', 'Guides'], ['favorites.html', 'Favorites']];

export function header(root, path) {
  const current = href => path === href || (href === 'guides.html' && path.startsWith('guides/')) || (href === 'packs.html' && path.startsWith('packs/')) || (href === 'occasions.html' && /^(occasions|for)\//.test(path)) || (href === 'games.html' && path.startsWith('templates/')) ? ` aria-current="${path === href ? 'page' : 'true'}"` : '';
  return `<header class="site-header"><div class="bar"><a class="brand" href="${root}">${mark(root)}<span data-user-content>Party Paper</span></a>
<button class="menu-button" type="button" aria-expanded="false" aria-controls="site-menu" aria-label="Menu">${icon.menu}</button>
<div id="site-menu" class="site-menu"><nav aria-label="Main">${NAV.map(([h, t]) => `<a href="${root}${h}"${current(h)}>${t}</a>`).join('')}</nav>
<div class="site-tools"><div class="language-control"><select id="site-language" aria-label="Choose language">${languages.map(l => `<option value="${l.code}" lang="${l.code}">${esc(l.name)}</option>`).join('')}</select><span class="language-status" role="status"></span></div>
<div class="theme-control" role="group" aria-label="Theme">${themes.map(([id, p]) => `<button type="button" data-theme-choice="${id}" aria-pressed="false" aria-label="${id[0].toUpperCase() + id.slice(1)} theme"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg></button>`).join('')}</div>
<a class="button small-button header-cta" href="${root}create.html">Create a game</a></div></div></div></header>`;
}
export function footer(root) {
  const col = (title, links) => `<div><h2>${title}</h2><ul>${links.map(([h, t]) => `<li><a href="${root}${h}">${t}</a></li>`).join('')}</ul></div>`;
  return `<footer class="site-footer"><img class="footer-bunting" src="${root}assets/decorations/bunting.svg" alt="" width="1200" height="90" loading="lazy"><div class="footer-inner"><div class="footer-brand"><a class="brand" href="${root}">${mark(root)}<span data-user-content>Party Paper</span></a><p>Printable party games, made on your device.</p></div>
${col('Play', [['games.html', 'Games'], ['templates.html', 'Templates'], ['play.html', 'Play online'], ['daily.html', 'Daily game']])}
${col('Plan', [['planner.html', 'Party planner'], ['packs.html', 'Party packs'], ['occasions.html', 'Occasions'], ['favorites.html', 'Favorites']])}
${col('Help', [['guides.html', 'Guides'], ['guide.html', 'How to use'], ['about.html', 'About'], ['privacy.html', 'Privacy'], ['contact.html', 'Contact']])}
</div></footer>`;
}
/** Wraps a page. `kids` asks AdSense for non-personalized ads before its loader runs. */
export function page({ path, title, desc, body, image = 'home', type = 'website', schema = [], css = [], scripts = [], sheets = false, kids = false, noindex = false, preload = '', mode, base }) {
  const depth = path.split('/').length - 1, root = depth ? '../'.repeat(depth) : './', url = ORIGIN + (path === 'index.html' ? '' : path), full = title.length > 50 || title.includes('Party Paper') ? title : `${title} | Party Paper`;
  const social = `${ORIGIN}assets/social/${image}.jpg`, robots = mode === 'preview' ? 'noindex, nofollow' : noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large';
  return `<!doctype html>
<html lang="en" dir="ltr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${base ? `<base href="${base}">` : ''}
<title>${esc(full)}</title><meta name="description" content="${esc(desc)}"><meta name="robots" content="${robots}"><link rel="canonical" href="${url}">
<meta name="theme-color" content="#fcf6e9"><meta name="google-adsense-account" content="ca-pub-4289587558749574">
<meta property="og:type" content="${type}"><meta property="og:site_name" content="Party Paper"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${social}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${social}">
<link rel="icon" href="${root}assets/favicon.svg" type="image/svg+xml"><script src="${root}assets/theme.js"></script><link rel="preload" href="${root}assets/party.woff" as="font" type="font/woff" crossorigin>${preload.replaceAll('{root}', root)}
<link rel="stylesheet" href="${root}styles.css">${css.map(c => `<link rel="stylesheet" href="${root}${c}">`).join('')}
<script type="module" src="${root}assets/js/site.js"></script>${scripts.map(s => `<script type="module" src="${root}${s}"></script>`).join('')}
${schema.map(s => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...s }).replaceAll('<', '\\u003c')}</script>`).join('\n')}
${kids ? '<script>(window.adsbygoogle=window.adsbygoogle||[]).requestNonPersonalizedAds=1</script>' : ''}${ADS}</head>
<body${sheets ? ' class="has-sheets"' : ''}><a class="skip-link" href="#content">Skip to content</a>
${header(root, path)}
<main id="content">${body.replaceAll('{root}', root)}</main>
${footer(root)}
${sheets ? '<div id="sheets" class="print-only" aria-hidden="true"></div>' : ''}<div id="toast" class="toast" role="status"></div></body></html>
`;
}
/** Breadcrumb trail as both visible links and structured data. trail: [[path, label, isEnglishContent]] */
export function crumbs(trail, path) {
  const html = `<nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="{root}">Home</a></li>${trail.map(([h, t, en]) => h === path ? `<li aria-current="page"${en ? ' lang="en" data-user-content' : ''}>${esc(t)}</li>` : `<li><a href="{root}${h}"${en ? ' lang="en" data-user-content' : ''}>${esc(t)}</a></li>`).join('')}</ol></nav>`;
  return { html, schema: { '@type': 'BreadcrumbList', itemListElement: [['', 'Party Paper'], ...trail].map(([h, name], i) => ({ '@type': 'ListItem', position: i + 1, name, item: ORIGIN + h })) } };
}
