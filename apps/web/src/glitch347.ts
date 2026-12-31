/**
 * 347차 환생 로비의 고장 난 장부 — 영혼 창의 '누적 카르마'가 자릿수를 잃고 창 밖으로 쏟아진다.
 * 진짜 값은 건드리지 않는다: 창 위에 한 겹을 얹어 숫자를 불리고, 끝나면 걷는다 (창이 다시 그려져도 그 줄을 따라간다).
 */
export interface GlitchOpt { /** 지금 창의 누적 카르마 줄 (창이 닫혔으면 null) */ row: () => HTMLElement | null; good: string; evil: string; g: number; e: number; err: string[]; done: (full: boolean) => void }
const GROW = 1900, HOLD = 2600, FALL = 650;
const D = () => Math.floor(Math.random() * 10);
/** 세 자리마다 쉼표가 찍힌 n자리 수 — 앞은 진짜 숫자에서 시작한다 */
function digits(n: number, seed: string): string { let s = seed.replace(/\D/g, '').slice(0, n); while (s.length < n) s += D(); const h = n % 3 || 3; let out = s.slice(0, h); for (let i = h; i < n; i += 3) out += `,${s.slice(i, i + 3)}`; return out; }
export function karmaGlitch(o: GlitchOpt): { stop(): void } {
  const el = document.createElement('div'); el.className = 'kg-fx'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<div class="kg-n kg-g"></div><div class="kg-n kg-e"></div><b class="kg-err"></b><b class="kg-err two"></b>';
  document.body.appendChild(el);
  const [G, E] = [...el.querySelectorAll('.kg-n')] as HTMLElement[], [e1, e2] = [...el.querySelectorAll('.kg-err')] as HTMLElement[];
  const t0 = performance.now(), calm = matchMedia?.('(prefers-reduced-motion: reduce)').matches; let over = false, last = 0, shook: Element | null = null, max = 0, seedG = String(Math.floor(o.g)), seedE = String(Math.floor(o.e));
  const stop = (full = false) => { if (over) return; over = true; clearInterval(iv); el.remove(); shook?.classList.remove('kg-shake'); o.row()?.classList.remove('kg-hide'); o.done(full); };
  const step = () => {
    const row = o.row(); if (!row) { stop(); return; }
    const t = performance.now() - t0; if (t > GROW + HOLD + FALL) { stop(true); return; }
    const panel = row.closest('.soul-panel') as HTMLElement, pr = panel.getBoundingClientRect(), r = row.getBoundingClientRect();
    if (shook !== panel) { shook?.classList.remove('kg-shake'); shook = panel; if (!calm) panel.classList.add('kg-shake'); }
    row.classList.add('kg-hide'); // 창이 다시 그려지면 새 줄도 가린다
    const small = innerWidth < 700, wide = Math.max(220, pr.right - 18), fs = small ? 15 : 17, lh = Math.ceil(fs * 1.24), cpl = Math.floor(wide / (fs * 0.6)), lines = Math.max(4, Math.min(small ? 14 : 10, Math.floor((innerHeight * 0.37) / lh)));
    max = Math.floor((cpl * lines * 3) / 4);
    const k = t < GROW ? Math.pow(t / GROW, 2.6) : t < GROW + HOLD ? 1 : Math.max(0, 1 - (t - GROW - HOLD) / FALL), n = Math.max(seedG.length, Math.round(max * k)), m = Math.max(seedE.length, Math.round(max * Math.max(0, k * 1.06 - 0.06)));
    el.style.setProperty('--fs', `${fs}px`);
    for (const [b, s, c, lab] of [[G, seedG, n, o.good], [E, seedE, m, o.evil]] as const) { b.textContent = lab.replace('{n}', digits(c, s)); b.style.width = `${wide}px`; b.style.left = `${Math.max(4, pr.right - 14 - wide)}px`; }
    // 선업은 그 줄에서 위로, 악업은 아래로 불어난다 — 아래가 모자라면 통째로 밀려 올라간다
    const gh = G.offsetHeight, eh = E.offsetHeight, top = Math.max(6, Math.min(r.top - 2 + lh - gh, innerHeight - gh - eh - 6));
    G.style.top = `${top}px`; E.style.top = `${top + gh}px`;
    if (!calm) for (const b of [G, E]) { const jump = Math.random() < 0.22 && t > 500; b.style.transform = jump ? `translate(${(Math.random() * 26 - 13).toFixed(0)}px, ${(Math.random() * 6 - 3).toFixed(0)}px) skewX(${(Math.random() * 14 - 7).toFixed(1)}deg)` : ''; b.style.clipPath = jump && Math.random() < 0.5 ? `inset(${(Math.random() * 40).toFixed(0)}% 0 ${(Math.random() * 40).toFixed(0)}% 0)` : ''; }
    const on = t > GROW * 0.6 && t < GROW + HOLD;
    if (on && performance.now() - last > 420) { last = performance.now(); for (const [b, y] of [[e1, pr.top + 8], [e2, top - 26]] as const) { b.textContent = o.err[Math.floor(Math.random() * o.err.length)]; b.style.left = `${Math.max(6, pr.left - 30 - Math.random() * 60)}px`; b.style.top = `${Math.max(6, y + Math.random() * 14)}px`; } }
    e1.style.opacity = on && Math.random() > 0.18 ? '1' : '0'; e2.style.opacity = on && Math.random() > 0.3 ? '1' : '0';
  };
  const iv = window.setInterval(step, 62); step();
  return { stop: () => stop() };
}
