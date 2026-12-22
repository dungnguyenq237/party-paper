import { languages } from './languages.js';
export { languages };
let source = {}, dictionary = {}, current = 'en', sequence = 0, englishTitle;
const originals = new WeakMap();
const attributes = new WeakMap();
const excluded = 'title,script,style,svg,pre,code,textarea,[data-user-content],#site-language,#output,.cell:not(.free)';
export function resolveLanguage(value) { return languages.some(l => l.code === value) ? value : 'en'; }
// Every other placeholder is numeric, so "{count} games" never captures ordinary prose.
const open = new Set(['word','words','value','game','date']);
export function compilePattern(text) {
 const names=[];
 const escaped=text.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/\\\{(\w+)\\\}/g,(_,name)=>{names.push(name);return open.has(name)?'(.+?)':'([\\d.,:+–-]+)';});
 return {names,literal:text.replace(/\{\w+\}/g,'').length,regex:new RegExp('^'+escaped+'$')};
}
export function buildTranslator(source, dictionary) {
 const reverse = new Map(Object.entries(source).map(([id,text])=>[text,id]));
 const patterns = Object.entries(source).filter(([,text])=>text.includes('{')).map(([id,text])=>({id,...compilePattern(text)}))
  .sort((a,b)=>b.literal-a.literal); // "Score: 3 of 5" must not match "Score: {score}".
 const render = text => {
  const id = reverse.get(text);
  if (id) return dictionary[id] ?? text;
  for (const {regex,id:key,names} of patterns) {
   const match=regex.exec(text);
   if (match) return (dictionary[key]??source[key]).replace(/\{(\w+)\}/g,(_,name)=>{ const value=match[names.indexOf(name)+1]; return name==='game' ? render(value) : value; });
  }
  return text;
 };
 return render;
}
let render = text => text;
export function translate(text) { return render(text); }
function excludedNode(node) {
 if (node.parentElement?.closest('[data-translate]')) return false;
 return !node.parentElement || node.parentElement.closest(excluded);
}
function localizeText(node) {
 if (excludedNode(node)) return;
 const text = node.nodeValue;
 const record = originals.get(node);
 const original = record && record.rendered === text ? record.original : text;
 const trimmed = original.trim();
 if (!trimmed) return;
 const rendered = original.replace(trimmed, () => translate(trimmed));
 originals.set(node,{original,rendered});
 if (rendered !== text) node.nodeValue = rendered;
}
// English-only headings carry a short translatable equivalent in data-as. Other languages show that instead.
const englishNodes = new WeakMap();
function localizeEditorial() {
 for (const el of document.querySelectorAll('[data-as]')) {
  if (!englishNodes.has(el)) englishNodes.set(el,[...el.childNodes]);
  if (current === 'en') { if (!el.hasAttribute('lang')) { el.replaceChildren(...englishNodes.get(el)); el.lang='en'; el.dir='ltr'; } continue; }
  const text = translate(el.dataset.as);
  if (el.hasAttribute('lang') || el.textContent !== text) { el.replaceChildren(text); el.removeAttribute('lang'); el.removeAttribute('dir'); }
 }
}
function refresh(root = document.documentElement) {
 const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
 while (walker.nextNode()) localizeText(walker.currentNode);
 for (const el of root.querySelectorAll('[aria-label],[placeholder]')) {
  if (el.closest('script,style,svg,pre,code,[data-user-content],#site-language')) continue;
  const record = attributes.get(el) ?? {};
  for (const name of ['aria-label','placeholder']) {
   if (!el.hasAttribute(name)) continue;
   const now = el.getAttribute(name);
   const original = record[name]?.rendered === now ? record[name].original : now;
   const rendered = translate(original);
   record[name] = {original,rendered};
   if (now !== rendered) el.setAttribute(name,rendered);
  }
  attributes.set(el,record);
 }
 if (root === document.documentElement) {
  localizeEditorial();
  const heading = document.querySelector('h1[data-as]') ?? document.querySelector('h1:not([data-user-content])');
  englishTitle ??= document.title;
  // The tab title follows the translated page heading. Search metadata stays English, like the canonical URL.
  const wanted = current === 'en' || !heading ? englishTitle : `${heading.textContent.trim()} | Party Paper`;
  if ((heading?.dataset.as || !heading?.closest('[data-user-content]')) && document.title !== wanted) document.title = wanted;
 }
 for (const a of document.querySelectorAll('a[href]')) {
  const url = new URL(a.href,location.href);
  if (url.origin !== location.origin || a.hasAttribute('download') || !(/\.html$/.test(url.pathname) || url.pathname.endsWith('/'))) continue;
  current === 'en' ? url.searchParams.delete('lang') : url.searchParams.set('lang',current);
  a.href = url.pathname + url.search + url.hash;
 }
}
// cloneNode does not copy WeakMap source text. Preserve it before localizing previews.
export function cloneLocalized(node) {
 const clone=node.cloneNode(true);
 const originalWalker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);
 const cloneWalker=document.createTreeWalker(clone,NodeFilter.SHOW_TEXT);
 while(originalWalker.nextNode() && cloneWalker.nextNode()) {
  const record=originals.get(originalWalker.currentNode);
  if(record) originals.set(cloneWalker.currentNode,{...record});
 }
 const oldElements=[node,...node.querySelectorAll('*')];
 const newElements=[clone,...clone.querySelectorAll('*')];
 oldElements.forEach((el,index)=>{
  const record=attributes.get(el);
  if(record) attributes.set(newElements[index],Object.fromEntries(Object.entries(record).map(([name,value])=>[name,{...value}])));
 });
 refresh(clone);
 return clone;
}
async function fetchCatalog(code) {
 const response = await fetch(new URL(`./i18n/${code}.json`,import.meta.url),{signal:AbortSignal.timeout(10000)});
 if (!response.ok) throw new Error('Translation unavailable');
 return response.json();
}
async function readCatalog(code) {
 const data = await fetchCatalog(code);
 if (!data || Object.keys(source).some(key => typeof data[key] !== 'string')) throw new Error('Incomplete translation');
 return data;
}
export async function changeLanguage(code, {persist = true} = {}) {
 const requested = resolveLanguage(code), request = ++sequence;
 let next;
 try { if (requested !== 'en' && !Object.keys(source).length) source = await fetchCatalog('en'); next = requested === 'en' ? source : await readCatalog(requested); }
 catch { if (request === sequence) { await changeLanguage('en',{persist}); document.querySelector('.language-status').textContent = 'Translation unavailable. Showing English.'; } return false; }
 if (request !== sequence) return false;
 dictionary = next; render = buildTranslator(source,dictionary); current = requested;
 const locale = languages.find(l => l.code === current);
 document.documentElement.lang = current;
 document.documentElement.dir = locale.dir;
 document.querySelector('#site-language').value = current;
 document.querySelector('#site-language').setAttribute('aria-label',translate('Choose language'));
 document.querySelector('.language-status').textContent = '';
 const url = new URL(location.href);
 current === 'en' ? url.searchParams.delete('lang') : url.searchParams.set('lang',current);
 history.replaceState(null,'',url);
 if (persist) try { localStorage.setItem('site-language',current); } catch { /* Storage may be disabled. */ }
 refresh();
 document.dispatchEvent(new CustomEvent('site-language-change',{detail:{language:current}}));
 return true;
}
async function start() {
 const select = document.querySelector('#site-language'); if (!select) return;
 select.addEventListener('change',()=>{void changeLanguage(select.value);});
 let saved;try{saved=localStorage.getItem('site-language');}catch{}
 const requested = new URL(location.href).searchParams.get('lang') ?? saved ?? 'en';
 await changeLanguage(requested,{persist:false});
 let queued=false;
 new MutationObserver(records=>{
  if (queued || records.every(r=>{ const el=r.target.nodeType===1?r.target:r.target.parentElement; return el?.closest('.language-control,[data-user-content]'); })) return;
  queued=true;queueMicrotask(()=>{queued=false;refresh();});
 }).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-label','placeholder']});
 refresh(); // Pages that react to the language event above may already have written English text.
 document.documentElement.dataset.i18nReady='true';
}
if (typeof document !== 'undefined') void start();
