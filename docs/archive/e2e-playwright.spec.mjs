import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {languages} from '../assets/languages.js';
import {localeMatrix,contentMatrix,subtitleFlow,partyFlow,regressionFlow,persistenceFlow} from './runner.mjs';
const app=JSON.parse(readFileSync(new URL('../package.json',import.meta.url))).name;
const catalogs=Object.fromEntries(languages.map(l=>[l.code,JSON.parse(readFileSync(new URL(`../assets/i18n/${l.code}.json`,import.meta.url)))]));
const base=process.env.E2E_BASE_URL||'http://127.0.0.1:8765/';
const adapter=page=>({playwright:page,goto:url=>page.goto(url),title:()=>page.title(),url:()=>page.url()});
// Verify the loader markup without contacting Google or serving live ads in CI.
test.beforeEach(async ({page}) => {
 await page.route('https://pagead2.googlesyndication.com/**', route => route.fulfill({contentType:'application/javascript',body:''}));
});
test('all 38 workspace languages preserve user content',async({page})=>{await localeMatrix(adapter(page),base,catalogs,languages,app);});
test('all localized information pages keep metadata and links',async({page})=>{const pages=['about.html','privacy.html','contact.html','guide.html'];if(app==='subtitle-studio')pages.push('subtitle-delay.html','srt-vtt-conversion.html','subtitle-errors.html');await contentMatrix(adapter(page),base,pages,catalogs,languages,app);});
for(const width of [320,390])test(`all 38 locales fit ${width}px`,async({page})=>{await page.setViewportSize({width,height:900});await page.goto(base+'?lang=en');await expect(page.locator('html')).toHaveAttribute('data-i18n-ready','true');for(const locale of languages){await page.locator('#site-language').selectOption(locale.code);await expect(page.locator('html')).toHaveAttribute('lang',locale.code);await page.evaluate(async()=>{await document.fonts.ready; await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));});const metrics=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,width:innerWidth,overflow:[...document.querySelectorAll('.workspace,.settings,.settings input,.settings select,.create-actions>*')].map(el=>({tag:el.tagName,id:el.id,left:el.getBoundingClientRect().left,right:el.getBoundingClientRect().right})).filter(el=>el.left< -1||el.right>innerWidth+1)}));if(metrics.scroll>metrics.width+1)console.error('[e2e:mobile]',locale.code,metrics);expect(metrics.scroll,locale.code).toBeLessThanOrEqual(metrics.width+1);}});
test('localized main workflow',async({page})=>{await(app==='subtitle-studio'?subtitleFlow:partyFlow)(adapter(page),base);});
test('exact translated errors and generated-content regressions',async({page})=>{await regressionFlow(adapter(page),base,catalogs,app);});
test('navigation, stored preference and keyboard',async({page})=>{await persistenceFlow(adapter(page),base);});
test('failed catalog falls back without losing draft',async({page})=>{await page.route('**/i18n/ar.json',route=>route.abort());await page.goto(base+'?lang=en');await expect(page.locator('html')).toHaveAttribute('data-i18n-ready','true');const field=page.locator(app==='subtitle-studio'?'#source':'#title');await field.fill('FREE draft');await page.locator('#site-language').selectOption('ar');await expect(page.locator('.language-status')).toHaveText('Translation unavailable. Showing English.');await expect(field).toHaveValue('FREE draft');await expect(page.locator('html')).toHaveAttribute('lang','en');});
test('disabled storage and invalid URL locale remain usable',async({page})=>{await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Storage disabled','SecurityError');}}));await page.goto(base+'?lang=invalid');await expect(page.locator('html')).toHaveAttribute('data-i18n-ready','true');await page.locator('#site-language').selectOption('vi');await expect(page.locator('html')).toHaveAttribute('lang','vi');});
if(app==='subtitle-studio')test('real VTT download preserves text',async({page})=>{await page.goto(base+'?lang=vi');await expect(page.locator('html')).toHaveAttribute('lang','vi');await page.locator('#sample').click();await page.locator('#format').selectOption('vtt');await page.locator('#process').click();const pending=page.waitForEvent('download');await page.locator('#download').click();const download=await pending;const text=readFileSync(await download.path(),'utf8');expect(text).toMatch(/^WEBVTT\n\n/);expect(text).toContain('A small idea.');});
else test('RTL print layout excludes controls and produces a PDF',async({page},info)=>{await page.goto(base+'?lang=ar');await expect(page.locator('html')).toHaveAttribute('data-i18n-ready','true');await page.emulateMedia({media:'print'});await expect(page.locator('#sheets')).toBeVisible();await expect(page.locator('#sheets .print-sheet')).toHaveCount(4);await expect(page.locator('.language-control')).toBeHidden();await expect(page.locator('.settings')).toBeHidden();await expect(page.locator('[data-ad-slot]')).toBeHidden();const pdf=await page.pdf({format:'A4',printBackground:true});expect(pdf.length).toBeGreaterThan(1000);await info.attach('rtl-print.pdf',{body:pdf,contentType:'application/pdf'});});
test('theme follows system, responds to changes, and persists an explicit choice',async({page})=>{
 await page.emulateMedia({colorScheme:'dark'}); await page.goto(base+'?lang=en');
 await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 await expect(page.locator('[data-theme-choice="system"]')).toHaveAttribute('aria-pressed','true');
 await page.emulateMedia({colorScheme:'light'}); await expect(page.locator('html')).toHaveAttribute('data-theme','light');
 const field=page.locator(app==='subtitle-studio'?'#source':'#title');await field.fill('My untouched draft');
 await page.locator('[data-theme-choice="dark"]').click();
 await expect(field).toHaveValue('My untouched draft');
 await page.emulateMedia({colorScheme:'light'});await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 await page.reload();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 await page.goto(base+'guide.html?lang=en'); await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 await page.locator('[data-theme-choice="system"]').click(); await expect(page.locator('html')).toHaveAttribute('data-theme','light');
});
test('theme keyboard controls remain usable when storage is denied',async({page})=>{
 await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Denied','SecurityError');}}));
 await page.goto(base+'?lang=en'); const dark=page.locator('[data-theme-choice="dark"]');
 await dark.focus();await dark.press('Enter');await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 await page.locator('[data-theme-choice="light"]').click();await expect(page.locator('html')).toHaveAttribute('data-theme','light');
});
test('both themes have readable tokens, mobile RTL layout, and reduced motion',async({page},info)=>{
 function contrast(a,b){const lum=c=>{const v=c.match(/[\d.]+/g).slice(0,3).map(Number).map(n=>{n/=255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4;});return .2126*v[0]+.7152*v[1]+.0722*v[2];};const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto(base+'?lang=en');
 for(const mode of ['light','dark']){
  await page.locator('[data-theme-choice="'+mode+'"]').click();
  const pairs=await page.evaluate(()=>{
   const body=getComputedStyle(document.body),token=n=>body.getPropertyValue(n).trim();
   const names=['--ground','--surface','--surface-raised','--ink','--muted'];
   const values={};const probe=document.createElement('span');document.body.append(probe);
   for(const name of names){probe.style.color=token(name);values[name]=getComputedStyle(probe).color;}probe.remove();
   return values;
  });
  for(const fg of ['--ink','--muted'])for(const bg of ['--ground','--surface','--surface-raised'])expect(contrast(pairs[fg],pairs[bg]),mode+fg+bg).toBeGreaterThanOrEqual(4.5);
  await page.setViewportSize({width:1440,height:1000});await page.screenshot({path:'test-results/'+app+'-'+mode+'.png',fullPage:true,animations:'disabled'});
  await info.attach(mode,{body:await page.screenshot({animations:'disabled'}),contentType:'image/png'});
  await page.setViewportSize({width:320,height:900});await page.locator('#site-language').selectOption('ar');
  await expect(page.locator('html')).toHaveAttribute('dir','rtl');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
  for(const button of await page.locator('[data-theme-choice]').all()){const box=await button.boundingBox();expect(box.width).toBeGreaterThanOrEqual(44);expect(box.height).toBeGreaterThanOrEqual(44);}
  if(app==='party-paper'){
   await page.emulateMedia({media:'print'});await expect(page.locator('.theme-switch')).toBeHidden();
   await expect(page.locator('body')).toHaveCSS('background-color','rgb(255, 255, 255)');await page.emulateMedia({media:'screen'});
  }
  await page.locator('#site-language').selectOption('en');
 }
});
for(const game of ['charades','drawing','scavenger','conversation','trivia','scramble'])test(`new game ${game}: deep link, output, invalidation and print`,async({page},info)=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto(base+`?game=${game}&lang=en`);
 await expect(page.locator('#mode')).toHaveValue(game);
 await expect(page.locator('#print')).toBeEnabled();
 expect(await page.locator('#sheets .print-sheet').count()).toBeGreaterThan(0);
 if(['trivia','scramble'].includes(game)){
  await expect(page.locator('#sheets .print-sheet').last()).toContainText('Answer key');
  if(game==='trivia'){await expect(page.locator('#sheets .print-sheet').first()).not.toContainText('Carbon dioxide');await expect(page.locator('#sheets .print-sheet').last()).toContainText('Carbon dioxide');}
 }
 await page.locator('#title').fill('Guest <script> & friends');await expect(page.locator('#print')).toBeDisabled();
 await page.locator('#generate').click();await expect(page.locator('#preview')).toContainText('Guest <script> & friends');
 await page.emulateMedia({media:'print'});await expect(page.locator('.game-discovery')).toBeHidden();await expect(page.locator('[data-ad-slot]')).toBeHidden();
 const pdf=await page.pdf({format:'A4'});expect(pdf.length).toBeGreaterThan(1000);await info.attach(`${game}.pdf`,{body:pdf,contentType:'application/pdf'});
 expect(errors).toEqual([]);
});
test('new guides, game library and mobile layouts remain accessible',async({page})=>{
 for(const path of ['games','charades','drawing','scavenger','conversation','trivia','scramble']){
  await page.setViewportSize({width:320,height:900});await page.goto(base+path+'.html?lang=ar');
  await expect(page.locator('article')).toHaveAttribute('lang','en');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href',`https://party-paper.onrender.com/${path}.html`);
 }
});
test('new mode drafts survive switching and malformed trivia prevents printing',async({page})=>{
 await page.goto(base+'?game=trivia&lang=en');await page.locator('#items').fill('Missing answer');await page.locator('#generate').click();await expect(page.locator('#status')).toContainText('question | answer');await expect(page.locator('#print')).toBeDisabled();
 await page.locator('#mode').selectOption('conversation');await page.locator('#items').fill('My private prompt');await page.locator('#mode').selectOption('bingo');await page.locator('#mode').selectOption('conversation');await expect(page.locator('#items')).toHaveValue('My private prompt');
});

test('Tamil layout remains contained after generation and theme change',async({page})=>{
 await page.setViewportSize({width:320,height:900});
 await page.goto(base+'?lang=ta');
 await expect(page.locator('html')).toHaveAttribute('data-i18n-ready','true');
 await expect(page.locator('html')).toHaveAttribute('lang','ta');
 await page.locator('#generate').click();
 await page.locator('[data-theme-choice="dark"]').click();
 await page.evaluate(async()=>{await document.fonts.ready;await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));});
 const metrics=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,width:innerWidth,settings:document.querySelector('.settings').getBoundingClientRect().width,workspace:document.querySelector('.workspace').getBoundingClientRect().width}));
 expect(metrics.scroll,JSON.stringify(metrics)).toBeLessThanOrEqual(metrics.width+1);
 expect(metrics.settings).toBeLessThanOrEqual(metrics.workspace+1);
 await expect(page.locator('#print')).toBeEnabled();
});

test('isolated artifact serves legacy routes under the Pages prefix',async({page,request})=>{
 test.skip(!!process.env.E2E_BASE_URL,'Local prefix fixture only');
 const prefix=new URL('/party-paper/',base).href;
 await page.goto(prefix+'?game=trivia&lang=vi');
 await expect(page.locator('html')).toHaveAttribute('data-i18n-ready','true');
 await expect(page.locator('#mode')).toHaveValue('trivia');
 await expect(page.locator('#print')).toBeEnabled();
 for(const path of ['games.html','guide.html','privacy.html','robots.txt','sitemap.xml','ads.txt','assets/i18n/ta.json']){
  expect((await request.get(prefix+path)).status(),path).toBe(200);
 }
});

test('preview denies private source, planning files and traversal',async({request})=>{
 test.skip(!!process.env.E2E_BASE_URL,'Local artifact boundary only');
 for(const path of ['package.json','docs/planning/MASTER_PLAN.md','src/platform/server/index.ts','.build/server/platform/server/index.js','assets/%2e%2e/package.json','%2e%2e/package.json','assets/unknown.js','data/room.sqlite']){
  expect((await request.get(base+path)).status(),path).toBe(404);
 }
 expect((await request.post(base)).status()).toBe(405);
});

test('header controls stay visible and separate across languages and widths', async ({page}) => {
 for (const [width,lang] of [[320,'vi'],[360,'vi'],[390,'vi'],[375,'ar'],[600,'ta'],[601,'de'],[768,'vi'],[1051,'fr'],[1280,'en']]) {
  await page.setViewportSize({width,height:850});
  await page.goto(base+'?lang='+lang);
  await expect(page.locator('html')).toHaveAttribute('data-i18n-ready','true');
  await expect(page.locator('#site-language')).toHaveValue(lang);
  const issues=await page.locator('header').evaluate(async header=>{
   await document.fonts.ready;
   const boxes=[...header.querySelectorAll('a,select,button')].map(el=>el.getBoundingClientRect());
   return boxes.flatMap((a,i)=>a.width<1||a.left<0||a.right>innerWidth||
    boxes.slice(i+1).some(b=>a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom)?[i]:[]);
  });
  expect(issues,lang+' '+width).toEqual([]);
 }
});
