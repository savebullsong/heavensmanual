/**
 * 88차 /terms · /privacy — 이용약관 · 개인정보처리방침.
 * 먼저 코드에 든 기본 글을 바로 보여 주고, 관리자가 저장한 회사 정보 · 글(game_config 'legal')을 받으면 다시 그린다.
 * 글은 textContent로만 넣는다 (관리자 글이라도 HTML로 해석하지 않는다).
 */
import './about.css';
import { pageLang, LANG_NAMES, type PageLang } from './abouttext.ts';
import { ABOUT, wireGameLink, fromGameParam } from './abouttext.ts';
import { startSky } from './heavensky.ts';
import { legalText, DOC_TITLE, COMPANY_LABELS, fmtDate, CONTACT_DEFAULT, EFFECTIVE_DEFAULT, type LegalCfg, type LegalDoc } from './legaltext.ts';
import { SB_URL, SB_ANON } from './sbpublic.ts';
import { HELP } from './helptext.ts';

const doc: LegalDoc = document.body.dataset.doc === 'privacy' ? 'privacy' : 'terms';
let lang: PageLang = pageLang();
let cfg: LegalCfg = {};
const HALO = '<svg class="ab-halo" viewBox="0 0 220 44" aria-hidden="true"><defs><linearGradient id="lgHaloG" x1="0" x2="1"><stop offset="0" stop-color="#b8862e" stop-opacity="0"/><stop offset=".2" stop-color="#f6dc96"/><stop offset=".5" stop-color="#fff6d8"/><stop offset=".8" stop-color="#f6dc96"/><stop offset="1" stop-color="#b8862e" stop-opacity="0"/></linearGradient></defs><ellipse cx="110" cy="22" rx="96" ry="13" fill="none" stroke="url(#lgHaloG)" stroke-width="2.2" pathLength="100"/></svg>';

document.body.classList.add('lg');
document.body.innerHTML = `
  <canvas class="ab-sky" aria-hidden="true"></canvas>
  <nav class="ab-langs" aria-label="Language"></nav>
  <main class="lg-page">
    <header class="lg-head">${HALO}<a class="lg-logo" href="./about">Heaven’s Manual</a><h1></h1><p class="lg-eff"></p></header>
    <article class="lg-panel"></article>
    <footer class="lg-foot"></footer>
  </main>`;
startSky(document.querySelector('.ab-sky') as HTMLCanvasElement, { animate: false });

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

/** '## 제목' · '- 항목' · 빈 줄 문단을 DOM으로 (HTML 해석 없이) */
function body(text: string, box: HTMLElement) {
  let ul: HTMLUListElement | null = null;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trimEnd();
    if (!line.trim()) { ul = null; continue; }
    if (line.startsWith('## ')) { ul = null; box.appendChild(el('h2', '', line.slice(3).trim())); continue; }
    if (/^\s*[-•]\s+/.test(line)) { if (!ul) { ul = el('ul'); box.appendChild(ul); } ul.appendChild(el('li', '', line.replace(/^\s*[-•]\s+/, ''))); continue; }
    ul = null;
    box.appendChild(el('p', '', line.trim()));
  }
}

function render() {
  const T = DOC_TITLE[doc][lang];
  const A = ABOUT[lang];
  const C = COMPANY_LABELS[lang];
  document.documentElement.lang = lang;
  document.title = `${T} · Heaven’s Manual`;
  const q = `?lang=${lang}${new URLSearchParams(location.search).get('from') === 'game' ? '&from=game' : ''}`;
  (document.querySelector('.lg-logo') as HTMLAnchorElement).href = `./about${q}`;
  document.querySelector('.lg-head h1')!.textContent = T;
  document.querySelector('.lg-eff')!.textContent = `${C.effective} ${fmtDate(cfg.effective?.trim() || EFFECTIVE_DEFAULT, lang)}`;
  const panel = document.querySelector('.lg-panel') as HTMLElement;
  panel.innerHTML = '';
  body(legalText(doc, cfg, lang), panel);
  // 사업자 정보 — 채운 칸만
  const c = cfg.company ?? {};
  const rows: [string, string][] = [];
  if (c.name?.trim()) rows.push([C.name, c.name.trim()]);
  if (c.ceo?.trim()) rows.push([C.ceo, c.ceo.trim()]);
  if (c.regNo?.trim()) rows.push([C.regNo, c.regNo.trim()]);
  if (c.address?.trim()) rows.push([C.address, c.address.trim()]);
  if (c.phone?.trim()) rows.push([C.phone, c.phone.trim()]);
  rows.push([C.email, c.email?.trim() || CONTACT_DEFAULT]);
  const off = c.officer?.trim() || c.ceo?.trim();
  if (doc === 'privacy' && off) rows.push([C.officer, off]);
  const co = el('section', 'lg-co'); co.appendChild(el('h3', '', C.title));
  const dl = el('dl');
  for (const [k, v] of rows) { dl.appendChild(el('dt', '', k)); dl.appendChild(el('dd', '', v)); }
  co.appendChild(dl); panel.appendChild(co);
  // 아래 링크
  const foot = document.querySelector('.lg-foot') as HTMLElement;
  foot.innerHTML = '';
  const back = el('a', 'ab-btn'); foot.appendChild(back);
  const note = el('p', 'ab-close-note'); note.hidden = true; foot.appendChild(note);
  wireGameLink(back, A, fromGameParam(), note);
  const other: LegalDoc = doc === 'terms' ? 'privacy' : 'terms';
  const o = el('a', '', DOC_TITLE[other][lang]); o.href = `./${other}${q}`; foot.appendChild(o);
  const ab = el('a', '', `Heaven’s Manual ${A.sub}`); ab.href = `./about${q}`; foot.appendChild(ab);
  const hp = el('a', '', HELP[lang].title); hp.href = `./help${q}`; foot.appendChild(hp); // 241차
  const lv = el('a', '', A.leave); lv.href = `./leave${q}`; foot.appendChild(lv);
  foot.appendChild(el('p', 'ab-copy', `© ${new Date().getFullYear()} Heaven’s Manual`));
  // 언어
  const nav = document.querySelector('.ab-langs') as HTMLElement; nav.innerHTML = '';
  for (const [id, name] of LANG_NAMES) {
    const b = el('button', id === lang ? 'on' : '', name); b.type = 'button'; b.lang = id; b.setAttribute('aria-pressed', String(id === lang));
    b.onclick = () => { if (id === lang) return; lang = id; const u = new URL(location.href); u.searchParams.set('lang', id); history.replaceState(null, '', u); render(); };
    nav.appendChild(b);
  }
}
render();

// 관리자가 저장한 글 · 회사 정보 (못 받으면 기본 글 그대로)
void (async () => {
  try {
    const ctl = new AbortController();
    const to = setTimeout(() => ctl.abort(), 6000);
    const r = await fetch(`${SB_URL}/rest/v1/rpc/hm_config_get`, { method: 'POST', headers: { apikey: SB_ANON, authorization: `Bearer ${SB_ANON}`, 'content-type': 'application/json' }, body: JSON.stringify({ p_key: 'legal' }), signal: ctl.signal });
    clearTimeout(to);
    if (!r.ok) return;
    const d = (await r.json()) as unknown;
    if (d && typeof d === 'object' && Object.keys(d).length) { cfg = d as LegalCfg; render(); }
  } catch { /* 기본 글 */ }
})();

// 내려 읽는 동안 언어 고르기를 숨긴다 (위로 올라오면 다시)
addEventListener('scroll', () => { document.body.classList.toggle('ab-scrolled', scrollY > 90); }, { passive: true });
