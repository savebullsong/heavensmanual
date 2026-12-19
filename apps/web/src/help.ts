/**
 * 241차 /help — 도움말. 약관 페이지와 같은 하늘 · 같은 판 위에, 차례(칩) → 번호 붙은 장 → 아래 링크.
 * 글은 helptext.ts — textContent로만 넣는다. 주소 끝 #quit 처럼 장 이름을 붙이면 그 장으로 바로 내려간다.
 */
import './about.css';
import { pageLang, LANG_NAMES, ABOUT, wireGameLink, fromGameParam, type PageLang } from './abouttext.ts';
import { DOC_TITLE } from './legaltext.ts';
import { HELP } from './helptext.ts';
import { startSky } from './heavensky.ts';

let lang: PageLang = pageLang();
const HALO = '<svg class="ab-halo" viewBox="0 0 220 44" aria-hidden="true"><defs><linearGradient id="hpHaloG" x1="0" x2="1"><stop offset="0" stop-color="#b8862e" stop-opacity="0"/><stop offset=".2" stop-color="#f6dc96"/><stop offset=".5" stop-color="#fff6d8"/><stop offset=".8" stop-color="#f6dc96"/><stop offset="1" stop-color="#b8862e" stop-opacity="0"/></linearGradient></defs><ellipse cx="110" cy="22" rx="96" ry="13" fill="none" stroke="url(#hpHaloG)" stroke-width="2.2" pathLength="100"/></svg>';

document.body.classList.add('lg', 'hp');
document.body.innerHTML = `
  <canvas class="ab-sky" aria-hidden="true"></canvas>
  <nav class="ab-langs" aria-label="Language"></nav>
  <main class="lg-page">
    <header class="lg-head">${HALO}<a class="lg-logo" href="./about">Heaven’s Manual</a><h1></h1><p class="hp-lead"></p></header>
    <nav class="hp-toc" aria-labelledby="hpTocT"><b id="hpTocT"></b><ol></ol></nav>
    <article class="lg-panel hp-panel"></article>
    <footer class="lg-foot"></footer>
  </main>`;
startSky(document.querySelector('.ab-sky') as HTMLCanvasElement, { animate: false });

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const num = (i: number) => String(i + 1).padStart(2, '0');

function render() {
  const H = HELP[lang], A = ABOUT[lang];
  document.documentElement.lang = lang;
  document.title = `${H.title} · Heaven’s Manual`;
  const fromGame = fromGameParam();
  const q = `?lang=${lang}${fromGame ? '&from=game' : ''}`;
  (document.querySelector('.lg-logo') as HTMLAnchorElement).href = `./about${q}`;
  document.querySelector('.lg-head h1')!.textContent = H.title;
  document.querySelector('.hp-lead')!.textContent = H.lead;
  // 차례
  document.getElementById('hpTocT')!.textContent = H.toc;
  const ol = document.querySelector('.hp-toc ol') as HTMLElement; ol.innerHTML = '';
  H.secs.forEach((s, i) => {
    const li = el('li'), a = el('a'); a.href = `#${s.id}`;
    a.append(el('span', 'n', num(i)), el('span', 't', s.t));
    li.appendChild(a); ol.appendChild(li);
  });
  // 장
  const panel = document.querySelector('.hp-panel') as HTMLElement; panel.innerHTML = '';
  H.secs.forEach((s, i) => {
    const sec = el('section', 'hp-sec'); sec.id = s.id;
    const h = el('h2'); h.append(el('span', 'n', num(i)), el('span', 't', s.t)); sec.appendChild(h);
    let ul: HTMLUListElement | null = null;
    for (const line of s.b) {
      if (line.startsWith('- ')) {
        if (!ul) { ul = el('ul'); sec.appendChild(ul); }
        const li = el('li'), k = line.slice(2), c = k.indexOf(':');
        if (c > 0 && c < 16) { li.append(el('b', '', k.slice(0, c)), document.createTextNode(k.slice(c))); } else li.textContent = k;
        ul.appendChild(li); continue;
      }
      ul = null;
      if (line.startsWith('> ')) { const bq = el('blockquote', 'hp-note'); bq.appendChild(el('p', '', line.slice(2))); sec.appendChild(bq); continue; }
      sec.appendChild(el('p', '', line));
    }
    const up = el('a', 'hp-up', `↑ ${H.top}`); up.href = '#'; up.onclick = (e) => { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }); history.replaceState(null, '', location.pathname + location.search); };
    if (i === H.secs.length - 1) sec.appendChild(up);
    panel.appendChild(sec);
  });
  // 아래 링크 (이 페이지 자신은 빼고)
  const foot = document.querySelector('.lg-foot') as HTMLElement; foot.innerHTML = '';
  const back = el('a', 'ab-btn'); foot.appendChild(back);
  const note = el('p', 'ab-close-note'); note.hidden = true; foot.appendChild(note);
  wireGameLink(back, A, fromGame, note);
  const ab = el('a', '', `Heaven’s Manual ${A.sub}`); ab.href = `./about${q}`; foot.appendChild(ab);
  for (const d of ['terms', 'privacy'] as const) { const a = el('a', '', DOC_TITLE[d][lang]); a.href = `./${d}${q}`; foot.appendChild(a); }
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
// 주소에 장 이름이 붙어 왔으면 그 장으로 (그림이 자리를 잡은 뒤)
if (location.hash) requestAnimationFrame(() => document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView());

// 내려 읽는 동안 언어 고르기를 숨긴다 (위로 올라오면 다시)
addEventListener('scroll', () => { document.body.classList.toggle('ab-scrolled', scrollY > 90); }, { passive: true });
