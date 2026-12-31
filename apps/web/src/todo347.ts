/**
 * 347차 할 일이 끝났다 — 깃털이 화면 둘레로 떨어지고, 아래쪽에 작은 로고가 빛나며 '할 일이 끝났다.' · 할 일의 이름 · 받은 것이 또렷하게 떴다가 걷힌다.
 * 누르는 것을 막지 않는다 (pointer-events 없음). 떠 있는 동안 다치지 않게 하는 것은 main.ts(todoShield)가 한다.
 */
import { featherSvg } from './feather.ts';
export interface Rew { k: 'exp' | 'cash' | 'notes' | 'item' | 'good' | 'text'; t: string; icon?: HTMLCanvasElement }
/** 떠 있는 시간 · 그 가운데 걷히는 데 드는 시간 */
export const TODO_FX_MS = 6800, TODO_OUT_MS = 1300;
const HALO = '<svg class="tf-halo" viewBox="0 0 220 44" aria-hidden="true"><defs><linearGradient id="tfHaloG" x1="0" x2="1"><stop offset="0" stop-color="#b8862e" stop-opacity="0"/><stop offset=".2" stop-color="#f6dc96"/><stop offset=".5" stop-color="#fff6d8"/><stop offset=".8" stop-color="#f6dc96"/><stop offset="1" stop-color="#b8862e" stop-opacity="0"/></linearGradient></defs><ellipse cx="110" cy="22" rx="98" ry="14" fill="none" stroke="url(#tfHaloG)" stroke-width="2.4"/></svg>';
/** 둘레의 자리: 왼쪽 띠 · 오른쪽 띠 · 위쪽 (위쪽 것은 조금 내려오다 스러진다) */
function feathers(box: HTMLElement) {
  const wide = innerWidth > innerHeight, band = wide ? 13 : 17, n = wide ? 13 : 9, top = wide ? 9 : 5;
  const add = (left: number, short: boolean, q: number) => {
    const f = document.createElement('i'), near = !short && q % 5 === 0, s = near ? 0.95 + Math.random() * 0.3 : 0.42 + Math.random() * 0.34, d = (short ? 3.4 : 4.6) + Math.random() * 1.9;
    f.className = `tf-f${short ? ' short' : ''}`;
    f.innerHTML = `<span>${featherSvg(q % 3 === 1 ? 'gold' : 'white', Math.random() < 0.35)}</span>`;
    const st = f.style; st.left = `${left.toFixed(1)}%`;
    st.setProperty('--s', (wide ? s : s * 0.8).toFixed(2)); st.setProperty('--d', `${d.toFixed(2)}s`); st.setProperty('--dl', `${(Math.random() * 1.7).toFixed(2)}s`);
    st.setProperty('--sw', `${(12 + Math.random() * 22) * (Math.random() < 0.5 ? -1 : 1)}px`); st.setProperty('--r0', `${(-50 + Math.random() * 100).toFixed(0)}deg`); st.setProperty('--r1', `${(-70 + Math.random() * 140).toFixed(0)}deg`); st.setProperty('--sd', `${(1.5 + Math.random() * 1.1).toFixed(2)}s`);
    box.appendChild(f);
  };
  for (let q = 0; q < n; q++) { add(Math.random() * band - 1, false, q); add(100 - Math.random() * band - 2, false, q + 1); }
  for (let q = 0; q < top; q++) add(band + ((q + Math.random()) / top) * (100 - band * 2), true, q);
}
let cur: { el: HTMLElement; off: () => void } | null = null;
export const todoFxOn = () => !!cur;
export function todoFx(o: { done: string; title: string; rew: Rew[] }): void {
  cur?.off();
  const el = document.createElement('div'); el.className = 'todo-fx'; el.setAttribute('role', 'status');
  el.innerHTML = `<div class="tf-veil"></div><div class="tf-fall"></div><div class="tf-box">${HALO}<div class="tf-logo">Heaven’s Manual</div><div class="tf-done"></div><div class="tf-title"></div><div class="tf-rew"></div></div>`;
  const q = (s: string) => el.querySelector(s) as HTMLElement;
  q('.tf-done').textContent = o.done; q('.tf-title').textContent = o.title;
  const R = q('.tf-rew'); R.hidden = !o.rew.length;
  o.rew.forEach((r, k) => { const c = document.createElement('span'); c.className = `tf-r k-${r.k}`; c.style.setProperty('--k', String(k)); if (r.icon) { r.icon.classList.add('tf-ic'); c.appendChild(r.icon); } c.appendChild(document.createTextNode(r.t)); R.appendChild(c); });
  feathers(q('.tf-fall'));
  document.body.appendChild(el); document.body.classList.add('todo-on');
  document.body.style.setProperty('--tf-h', `${Math.ceil(q('.tf-box').getBoundingClientRect().height)}px`); // 알림은 그 위로 비켜선다
  const t1 = setTimeout(() => el.classList.add('out'), TODO_FX_MS - TODO_OUT_MS);
  const off = () => { clearTimeout(t1); clearTimeout(t2); el.remove(); if (cur?.el === el) { cur = null; document.body.classList.remove('todo-on'); } };
  const t2 = setTimeout(off, TODO_FX_MS);
  cur = { el, off };
}
