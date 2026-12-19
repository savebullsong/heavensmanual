/**
 * 88차 'Heaven’s Manual 소개' 페이지 (/about).
 * 어둠 속에서 고리가 그어지고 'Heaven’s Manual' 글자가 안개에서 떠오른다 → 가운데서부터 빛의 금이 퍼지고
 * 어둠이 조각조각 떨어져 나가며 천국의 하늘과 구름이 드러난다 → 제목이 위로 올라가 '소개'가 붙고
 * → 글이 한 줄씩, 글자마다 빛에서 먹빛으로 천천히 적힌다. 건너뛰기를 누르면 바로 다 보인다.
 */
import './about.css';
import { ABOUT, pageLang, LANG_NAMES, wireGameLink, type PageLang } from './abouttext.ts';
import { startSky } from './heavensky.ts';
import { featherSvg } from './feather.ts';
import { HELP } from './helptext.ts';

const $ = <T extends HTMLElement>(s: string) => document.querySelector(s) as T;
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const params = new URLSearchParams(location.search);
const fromGame = params.get('from') === 'game';
let lang: PageLang = pageLang();
let skipped = false;
let skipWake: (() => void) | null = null;
/** 건너뛰기를 누르면 바로 끝나는 기다림 */
const pause = (ms: number) => (skipped ? Promise.resolve() : new Promise<void>((r) => { const id = setTimeout(r, ms); const prev = skipWake; skipWake = () => { clearTimeout(id); r(); prev?.(); }; }));

const TITLE = 'Heaven’s Manual';
const HALO = '<svg class="ab-halo" viewBox="0 0 220 44" aria-hidden="true"><defs><linearGradient id="abHaloG" x1="0" x2="1"><stop offset="0" stop-color="#b8862e" stop-opacity="0"/><stop offset=".2" stop-color="#f6dc96"/><stop offset=".5" stop-color="#fff6d8"/><stop offset=".8" stop-color="#f6dc96"/><stop offset="1" stop-color="#b8862e" stop-opacity="0"/></linearGradient></defs><ellipse cx="110" cy="22" rx="96" ry="13" fill="none" stroke="url(#abHaloG)" stroke-width="2.2" pathLength="100"/></svg>';

document.body.innerHTML = `
  <canvas class="ab-sky" aria-hidden="true"></canvas>
  <div class="ab-feathers ab-back" aria-hidden="true"></div>
  <canvas class="ab-veil" aria-hidden="true"></canvas>
  <nav class="ab-langs" aria-label="Language"></nav>
  <main class="ab-page">
    <header class="ab-hero">
      <div class="ab-mark">
        ${HALO}
        <h1 class="ab-title" aria-label="${TITLE}"></h1>
        <p class="ab-sub"><span class="ab-rule"></span><span class="ab-sub-t"></span><span class="ab-rule"></span></p>
      </div>
    </header>
    <article class="ab-panel">
      <div class="ab-text"></div>
      <div class="ab-sign"><svg viewBox="0 0 120 24" aria-hidden="true"><ellipse cx="60" cy="12" rx="50" ry="7" fill="none" stroke="#c9a04a" stroke-width="1.4"/></svg><p></p></div>
      <footer class="ab-foot">
        <a class="ab-btn ab-back-game" href="./"></a>
        <p class="ab-close-note" hidden></p>
        <div class="ab-links">
          <a class="ab-mail" href="mailto:abyss@heavensmanual.com"><span class="k"></span> abyss@heavensmanual.com</a>
          <a class="ab-help" href="./help"></a>
          <a class="ab-terms" href="./terms"></a>
          <a class="ab-privacy" href="./privacy"></a>
          <a class="ab-leave" href="./leave"></a>
        </div>
        <p class="ab-copy">© ${new Date().getFullYear()} Heaven’s Manual</p>
        <p class="ab-copy ab-osm">Map data <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a> (ODbL)</p>
      </footer>
    </article>
  </main>
  <div class="ab-feathers ab-front" aria-hidden="true"></div>
  <button class="ab-skip" type="button" hidden></button>`;

const titleEl = $('.ab-title');
{
  let k = 0;
  for (const word of TITLE.split(' ')) {
    const w = document.createElement('span'); w.className = 'ab-word'; w.setAttribute('aria-hidden', 'true');
    for (const ch of word) { const c = document.createElement('span'); c.className = 'ab-ch'; c.textContent = ch; c.style.setProperty('--k', String(k++)); w.appendChild(c); }
    titleEl.appendChild(w);
  }
}

// ── 글자 나누기: 태국어의 모음 · 성조 부호가 떨어지지 않게 '보이는 글자' 단위로 ──
type Seg = { segment(s: string): Iterable<{ segment: string }> };
const segmenter: Seg | null = (() => { try { const S = (Intl as unknown as { Segmenter?: new (l: string, o: { granularity: string }) => Seg }).Segmenter; return S ? new S(lang, { granularity: 'grapheme' }) : null; } catch { return null; } })();
const graphemes = (s: string) => (segmenter ? Array.from(segmenter.segment(s), (x) => x.segment) : null);

/** 글 다시 그리기. reveal=true면 모두 보이게 (언어를 바꾸거나 건너뛴 뒤) */
function render(reveal: boolean) {
  const A = ABOUT[lang];
  document.documentElement.lang = lang;
  document.title = `${TITLE} · ${A.sub}`;
  $('.ab-sub-t').textContent = A.sub;
  const box = $('.ab-text');
  box.innerHTML = '';
  for (const line of A.lines) {
    if (!line) { const g = document.createElement('div'); g.className = 'ab-gap'; box.appendChild(g); continue; }
    const p = document.createElement('p'); p.className = 'ab-l';
    const parts = reveal ? null : graphemes(line);
    if (parts) {
      p.setAttribute('aria-label', line);
      parts.forEach((ch, i) => { const s = document.createElement('span'); s.className = 'c'; s.textContent = ch; s.style.setProperty('--i', String(i)); s.setAttribute('aria-hidden', 'true'); p.appendChild(s); });
      p.dataset.n = String(parts.length);
    } else {
      p.textContent = line;
      if (!reveal) p.classList.add('whole'); // 글자 나누기를 못 하는 브라우저: 줄째로 번진다
    }
    if (reveal) p.classList.add('on', 'done');
    box.appendChild(p);
  }
  $('.ab-sign p').textContent = A.sign;
  wireGameLink($<HTMLAnchorElement>('.ab-back-game'), A, fromGame, $('.ab-close-note'));
  $('.ab-mail .k').textContent = A.mail;
  const q = `?lang=${lang}${fromGame ? '&from=game' : ''}`;
  const hp = $<HTMLAnchorElement>('.ab-help'); hp.textContent = HELP[lang].title; hp.href = `./help${q}`; // 241차
  const terms = $<HTMLAnchorElement>('.ab-terms'); terms.textContent = A.terms; terms.href = `./terms${q}`;
  const priv = $<HTMLAnchorElement>('.ab-privacy'); priv.textContent = A.privacy; priv.href = `./privacy${q}`;
  const lv = $<HTMLAnchorElement>('.ab-leave'); lv.textContent = A.leave; lv.href = `./leave${q}`;
  $('.ab-skip').textContent = A.skip;
  // 언어 고르기
  const nav = $('.ab-langs'); nav.innerHTML = '';
  for (const [id, name] of LANG_NAMES) {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = name; b.lang = id;
    b.className = id === lang ? 'on' : '';
    b.setAttribute('aria-pressed', String(id === lang));
    b.onclick = () => {
      if (id === lang) return;
      lang = id;
      const u = new URL(location.href); u.searchParams.set('lang', id); history.replaceState(null, '', u);
      finishAll(); render(true);
    };
    nav.appendChild(b);
  }
}


// ── 어둠 조각 ──
interface Shard { pts: [number, number][]; cx: number; cy: number; d: number; delay: number; dx: number; dy: number; rot: number }
function veil() {
  const cv = $<HTMLCanvasElement>('.ab-veil');
  const ctx = cv.getContext('2d')!;
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const W = Math.round(innerWidth * dpr), H = Math.round(innerHeight * dpr);
  cv.width = W; cv.height = H;
  const cell = Math.max(W, H) / (innerWidth < 700 ? 7 : 10);
  const cols = Math.ceil(W / cell) + 1, rows = Math.ceil(H / cell) + 1;
  const ox = (W - (cols - 1) * cell) / 2, oy = (H - (rows - 1) * cell) / 2;
  const P: [number, number][][] = [];
  for (let j = 0; j < rows; j++) {
    P.push([]);
    for (let i = 0; i < cols; i++) {
      const edge = i === 0 || j === 0 || i === cols - 1 || j === rows - 1;
      const jx = edge ? 0 : (Math.random() - 0.5) * cell * 0.7, jy = edge ? 0 : (Math.random() - 0.5) * cell * 0.7;
      P[j].push([ox + i * cell + jx - (i === 0 ? cell : 0) + (i === cols - 1 ? cell : 0), oy + j * cell + jy - (j === 0 ? cell : 0) + (j === rows - 1 ? cell : 0)]);
    }
  }
  const mx = W / 2, my = H * 0.47, far = Math.hypot(W, H) / 2;
  const shards: Shard[] = [];
  const push = (pts: [number, number][]) => {
    const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    const d = Math.min(1, Math.hypot(cx - mx, cy - my) / far);
    const ang = Math.atan2(cy - my, cx - mx);
    shards.push({ pts, cx, cy, d, delay: d * 1.05 + Math.random() * 0.35, dx: Math.cos(ang) * (60 + Math.random() * 90) * dpr, dy: Math.sin(ang) * (60 + Math.random() * 90) * dpr + 40 * dpr, rot: (Math.random() - 0.5) * 1.2 });
  };
  for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) {
    const a = P[j][i], b = P[j][i + 1], c = P[j + 1][i + 1], d = P[j + 1][i];
    if (Math.random() < 0.5) { push([a, b, c]); push([a, c, d]); } else { push([a, b, d]); push([b, c, d]); }
  }
  const dark = (g: CanvasRenderingContext2D) => { const gr = g.createRadialGradient(mx, my, 0, mx, my, far * 1.2); gr.addColorStop(0, '#0b0910'); gr.addColorStop(1, '#030205'); return gr; };
  const fill = dark(ctx);
  const path = (s: Shard) => { ctx.beginPath(); ctx.moveTo(s.pts[0][0], s.pts[0][1]); for (let k = 1; k < s.pts.length; k++) ctx.lineTo(s.pts[k][0], s.pts[k][1]); ctx.closePath(); };
  const whole = () => { ctx.clearRect(0, 0, W, H); ctx.fillStyle = fill; ctx.fillRect(0, 0, W, H); };
  whole();
  let raf = 0;
  /** ① 금이 간다: 가운데서부터 빛의 선이 퍼진다 */
  const crack = (ms: number) => new Promise<void>((res) => {
    const t0 = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / ms);
      whole();
      ctx.lineJoin = 'round';
      for (const s of shards) {
        const a = Math.max(0, Math.min(1, (k * 1.25 - s.d) * 3));
        if (a <= 0) continue;
        path(s);
        ctx.strokeStyle = `rgba(255,214,140,${0.22 * a})`; ctx.lineWidth = 5 * dpr; ctx.stroke();
        ctx.strokeStyle = `rgba(255,246,220,${0.75 * a})`; ctx.lineWidth = 1.1 * dpr; ctx.stroke();
      }
      if (k < 1 && !skipped) raf = requestAnimationFrame(step); else res();
    };
    raf = requestAnimationFrame(step);
  });
  /** ② 조각들이 밖으로 떨어져 나가며 사라진다 */
  const shatter = () => new Promise<void>((res) => {
    const t0 = performance.now();
    const DUR = 1.35;
    const step = (now: number) => {
      const t = (now - t0) / 1000;
      ctx.clearRect(0, 0, W, H);
      let alive = 0;
      for (const s of shards) {
        const k = Math.max(0, (t - s.delay) / DUR);
        if (k >= 1) continue;
        alive++;
        const e = k * k; // 천천히 떨어지다 빨라진다
        ctx.save();
        ctx.globalAlpha = 1 - Math.pow(k, 1.6);
        ctx.translate(s.cx + s.dx * e, s.cy + s.dy * e);
        ctx.rotate(s.rot * e);
        const sc = 1 - 0.18 * e;
        ctx.scale(sc, sc);
        ctx.translate(-s.cx, -s.cy);
        path(s);
        ctx.fillStyle = fill; ctx.fill();
        ctx.strokeStyle = `rgba(255,236,196,${0.55 * (1 - k)})`; ctx.lineWidth = 1.2 * dpr; ctx.stroke();
        ctx.restore();
      }
      if (alive && !skipped) raf = requestAnimationFrame(step); else { ctx.clearRect(0, 0, W, H); res(); }
    };
    raf = requestAnimationFrame(step);
  });
  return { crack, shatter, gone() { cancelAnimationFrame(raf); cv.remove(); } };
}

// ── 깃털 (오프닝과 같은 흰 깃털 · 금빛 깃털) ──
function feathers() {
  const back = $('.ab-back'), front = $('.ab-front');
  const portrait = innerHeight > innerWidth;
  const add = (box: HTMLElement, near: boolean, q: number) => {
    const f = document.createElement('i');
    const s = near ? 1.2 + Math.random() * 0.45 : 0.45 + Math.random() * 0.7;
    const d = near ? 9 + Math.random() * 4 : 14 + Math.random() * 6;
    f.className = (near ? 'near' : '') + (Math.random() < 0.16 ? ' spin' : '');
    f.innerHTML = `<span>${featherSvg(q % 9 < 5 ? 'white' : 'gold', Math.random() < 0.35)}</span>`;
    f.style.left = `${(3 + Math.random() * 92).toFixed(1)}%`;
    f.style.setProperty('--s', s.toFixed(2));
    f.style.setProperty('--d', `${d.toFixed(1)}s`);
    f.style.setProperty('--dl', `${(-Math.random() * d).toFixed(2)}s`);
    f.style.setProperty('--sd', `${(1.8 + Math.random() * 1.6).toFixed(2)}s`);
    f.style.setProperty('--td', `${(2.8 + Math.random() * 2.6).toFixed(2)}s`);
    f.style.setProperty('--sw', `${(portrait ? 14 : 22) + Math.random() * (portrait ? 24 : 40)}px`);
    f.style.setProperty('--r0', `${(-40 + Math.random() * 80).toFixed(0)}deg`);
    box.appendChild(f);
  };
  for (let q = 0; q < (portrait ? 9 : 12); q++) add(back, false, q);
  for (let q = 0; q < 2; q++) add(front, true, q * 2 + 1);
  for (let q = 0; q < 16; q++) { const m = document.createElement('b'); m.style.left = `${(Math.random() * 100).toFixed(1)}%`; m.style.setProperty('--d', `${(7 + Math.random() * 6).toFixed(1)}s`); m.style.setProperty('--dl', `${(-Math.random() * 8).toFixed(2)}s`); back.appendChild(m); }
}

// ── 글 적기 ──
let userScrolledAt = 0;
for (const ev of ['wheel', 'touchmove', 'keydown']) addEventListener(ev, () => { userScrolledAt = performance.now(); }, { passive: true });
function follow(el: HTMLElement) {
  if (performance.now() - userScrolledAt < 4000) return; // 사람이 직접 읽고 있으면 따라가지 않는다
  const r = el.getBoundingClientRect();
  const room = innerHeight - Math.min(140, innerHeight * 0.2);
  if (r.bottom > room) scrollBy({ top: r.bottom - room, behavior: 'smooth' });
}
async function write() {
  const per = lang === 'th' ? 30 : lang === 'en' ? 22 : 46; // 글자 하나에 걸리는 시간 (ms)
  for (const el of Array.from(document.querySelectorAll<HTMLElement>('.ab-text > *'))) {
    if (skipped) return;
    if (el.classList.contains('ab-gap')) { await pause(700); continue; }
    el.style.setProperty('--per', `${per}ms`);
    el.classList.add('on');
    follow(el);
    const n = Number(el.dataset.n ?? 30);
    await pause(n * per + 650);
    el.classList.add('done');
  }
}
function finishAll() {
  skipped = true;
  skipWake?.(); skipWake = null;
  document.body.classList.remove('ab-lock');
  document.body.classList.add('ab-up', 'ab-sky-on', 'ab-ready', 'ab-signed');
  document.querySelectorAll('.ab-text > p').forEach((p) => p.classList.add('on', 'done'));
  $('.ab-skip').hidden = true;
  vv?.gone();
}

let vv: ReturnType<typeof veil> | null = null;
async function play() {
  render(false);
  const sky = startSky($<HTMLCanvasElement>('.ab-sky'));
  void sky;
  feathers();
  if (reduced) { finishAll(); render(true); return; }
  document.body.classList.add('ab-lock');
  vv = veil();
  const skip = $('.ab-skip');
  skip.onclick = () => finishAll();
  await wait(60);
  document.body.classList.add('ab-intro'); // 고리 · 글자가 떠오른다
  setTimeout(() => { if (!skipped) skip.hidden = false; }, 1200);
  await pause(3900);
  if (skipped) return;
  await vv.crack(950);
  if (skipped) return;
  document.body.classList.add('ab-sky-on'); // 깃털이 보이기 시작
  await vv.shatter();
  vv.gone();
  if (skipped) return;
  await pause(250);
  document.body.classList.add('ab-up'); // 제목이 위로 올라가고 '소개'가 붙는다
  await pause(1700);
  document.body.classList.remove('ab-lock');
  document.body.classList.add('ab-ready'); // 글 상자가 떠오른다
  await pause(1000);
  await write();
  if (skipped) return;
  await pause(500);
  document.body.classList.add('ab-signed');
  follow($('.ab-foot'));
  skip.hidden = true;
}
void play();

// 내려 읽는 동안 언어 고르기를 숨긴다 (위로 올라오면 다시)
addEventListener('scroll', () => { document.body.classList.toggle('ab-scrolled', scrollY > 90); }, { passive: true });
