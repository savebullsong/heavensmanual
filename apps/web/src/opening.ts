// 62차 오프닝: 처음 온 사람에게 — 비 오는 밤, 불빛이 새는 우주새의 문.
// 누르면(문을 열면) 종이 울리고 음악이 시작되고, 빛이 문틈에서 번져 가게 안이 드러난다.
// 주인공이 문에서 미스 황에게 걸어가 두 마디를 듣고 나면, 깃털이 내리는 가운데 Heaven's Manual이 떠올랐다가 흩어진다.
// 그 뒤에야 조작이 된다. 화면 방향(세로 · 가로)에 따라 로고 줄바꿈과 크기가 달라진다.
// 그림은 모두 HTML · CSS · SVG (Pixi 장면 위에 얹는 막) — 게임 쪽은 걸음과 대사만 맡는다.
// 66차: 문만 보인다 — 화면 한가운데 여닫이 문(세로 놋쇠 손잡이 · 젖빛 유리로 불빛이 샌다), 문 오른쪽 위 모서리에 작은 새 장식과 그 아래 종.
// 67차: 도어벨은 문짝에 붙어 있다 — 문이 안으로 열리면 같이 돌아가며(원근으로 작아지고 옮겨 가며) 그 안에서 흔들린다.
// 문이 안으로 밀리며 종이 딸랑인다. '문을 연다'는 문 바로 아래, 언어는 화면 맨 아래 가운데.
// 도어벨은 주인공이 기억하는 조각 — 로고가 떠오를 때 멀리서 한 번 더 울린다.
// 68차: 로고는 대소문자 그대로 'Heaven’s Manual' (Cormorant Garamond 600, 글자 몇 개만 담은 작은 글꼴).
// 흰 깃털 · 노란 깃털이 섞여 내린다 (앞쪽 큰 깃털은 흐릿하게 — 깊이감). 로고는 화면을 한 번 더 눌러야 사라지고, 그때 게임이 시작된다.

import { featherSvg } from './feather.ts';

export interface OpeningScript {
  /** 문 앞 안내 한 줄 (기기 말) */
  gate: string;
  /** 건너뛰기 단추 글 */
  skip: string;
  /** 63차: 문 아래 언어 고르기 — 지금 말 · 고를 수 있는 말(이름은 그 나라 말로) · 고르면 글을 다시 받는다 */
  lang: string;
  langs: { id: string; label: string }[];
  setLang(id: string): { gate: string; skip: string; tap: string; login?: string };
  /** 89차: 문 아래 '이미 살고 있어요' — 다른 기기에서 살던 영혼은 오프닝 없이 바로 들어가기 창으로 */
  login?: string;
  onLogin?(): void;
  /** 68차: 로고 아래 '눌러서 시작' 한 줄 */
  tap: string;
  /** 누르는 순간: 소리 열기 · 음악 · 문 종 */
  onOpen(): void;
  /** 64차: 로고가 떠오를 때 — 멀리서 다시 들리는 그 종소리 (기억의 조각) */
  onEcho?(): void;
  /** 문에서 미스 황 앞까지 걷는다 (도착하면 끝) */
  walk(): Promise<void>;
  /** 미스 황의 두 마디 (대화창) */
  talk(): Promise<void>;
  /** 건너뛰기를 눌렀을 때 게임 쪽 정리 (대화창 닫기 · 걷던 자리 맞추기) */
  skipNow(): void;
}

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const TITLE = "Heaven's Manual";
/** 화면에 보이는 글자 (곧은 따옴표 대신 활자 아포스트로피) */
const TITLE_SHOW = 'Heaven’s Manual';

/**
 * 65차 도어벨: 문 위 벽에 붙은 새(비둘기) 모양 장식 — 흙빛 나무 결, 흰 배 — 아래로 늘어진 금빛 사슬 끝에 놋쇠 종 하나.
 * 문이 안으로 밀리면 문짝 위끝이 종을 건드려 사슬째 흔들린다
 */
const BELL = `<svg class="op-bellset" viewBox="0 0 100 186" aria-hidden="true"><defs>
  <pattern id="opGrain" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#4a2c22"/><circle cx="1.5" cy="2" r=".6" fill="#6a4434"/><circle cx="4.5" cy="4.6" r=".5" fill="#3a2018"/><circle cx="4" cy="1" r=".35" fill="#7a5040"/></pattern>
  <linearGradient id="opBrass" x1="0" x2="1"><stop offset="0" stop-color="#6a4a12"/><stop offset=".3" stop-color="#e8c66a"/><stop offset=".45" stop-color="#fff2c0"/><stop offset=".65" stop-color="#c99a34"/><stop offset="1" stop-color="#5a3c0e"/></linearGradient>
  <radialGradient id="opBellIn" cx=".5" cy=".3" r=".8"><stop offset="0" stop-color="#f6d27a"/><stop offset="1" stop-color="#8a6418"/></radialGradient></defs>
  <g class="op-bird">
    <path d="M40 58C34 44 30 32 26 20c5 2 9 6 12 10 1-6 3-11 6-16 3 6 5 12 6 18 2-4 4-7 7-10 1 12-3 26-9 38z" fill="url(#opGrain)" stroke="#2a160e" stroke-width=".6"/>
    <path d="M48 60c4-16 10-34 20-52 3 4 4 8 4 13 3-3 6-4 10-4-1 5-3 9-6 13 4-1 8-1 11 0-3 6-8 10-13 13 4 0 7 1 10 3-8 8-20 14-32 18z" fill="url(#opGrain)" stroke="#2a160e" stroke-width=".6"/>
    <path d="M4 63c3-4 8-6 14-6 12-6 30-5 44 2 10 2 20 2 32-2-2 7-6 13-13 17-8-1-14-2-20-1-12 6-30 6-42-2-5-1-9-3-13-5l-3-1z" fill="url(#opGrain)" stroke="#2a160e" stroke-width=".6"/>
    <path d="M22 69c12 6 26 6 38 1-9-4-26-5-38-1z" fill="#efe8dc"/>
    <circle cx="13" cy="61" r="1.3" fill="#f4efe6"/>
    <path d="M2 62l3-1-1 2z" fill="#2a160e"/>
  </g>
  <g class="op-swing">
    <circle cx="50" cy="80" r="2.4" fill="none" stroke="#d8ae4a" stroke-width="1.2"/>
    <path d="M50 83v47" stroke="#c99a34" stroke-width="1.4" stroke-dasharray="2.2 1.4"/>
    <path d="M50 83v47" stroke="#f6dc96" stroke-width=".6" stroke-dasharray="1 2.6"/>
    <circle cx="50" cy="133" r="2.2" fill="#d8ae4a"/>
    <path d="M36 153c0-12 6-18 14-18s14 6 14 18l2 18H34z" fill="url(#opBrass)" stroke="#5a3c0e" stroke-width=".6"/>
    <ellipse cx="50" cy="171" rx="16" ry="4" fill="url(#opBellIn)" stroke="#6a4a12" stroke-width=".6"/>
    <path d="M42 143c1-3 3-5 5-6" stroke="#fff6d8" stroke-width="1.2" stroke-linecap="round" opacity=".8"/>
  </g></svg>`;
/** 머리 위 고리 (그어지듯 나타난다) */
const HALO = '<svg class="op-halo" viewBox="0 0 220 44" aria-hidden="true"><defs><linearGradient id="opHaloG" x1="0" x2="1"><stop offset="0" stop-color="#b8862e" stop-opacity="0"/><stop offset=".2" stop-color="#f6dc96"/><stop offset=".5" stop-color="#fff6d8"/><stop offset=".8" stop-color="#f6dc96"/><stop offset="1" stop-color="#b8862e" stop-opacity="0"/></linearGradient></defs><ellipse cx="110" cy="22" rx="96" ry="13" fill="none" stroke="url(#opHaloG)" stroke-width="2.2" pathLength="100"/></svg>';

/** 제목: 글자마다 따로 (줄은 단어 단위 — 세로 화면에서 두 줄) */
function buildTitle(title: HTMLElement) {
  let k = 0;
  for (const word of TITLE_SHOW.split(' ')) {
    const w = document.createElement('span'); w.className = 'op-word';
    for (const ch of word) { const c = document.createElement('span'); c.className = 'op-ch'; c.textContent = ch; c.style.setProperty('--k', String(k++)); w.appendChild(c); }
    title.appendChild(w);
  }
}
/**
 * 68차 깃털: 흰 깃털과 노란 깃털이 섞여, 좌우로 흔들리며(진자처럼) 기울고, 이따금 뒤집히며 내려온다.
 * 뒤쪽(로고 뒤) 작은 깃털은 멀고 느리게, 앞쪽(로고 앞) 큰 깃털 몇 장은 가깝고 빠르며 흐릿하다.
 */
function fillFeathers(back: HTMLElement, front: HTMLElement, scale = 1) {
  const portrait = innerHeight > innerWidth;
  const addFeather = (box: HTMLElement, near: boolean, q: number) => {
    const f = document.createElement('i');
    const s = near ? 1.35 + Math.random() * 0.5 : 0.5 + Math.random() * 0.75;
    const far = !near && s < 0.75;
    const d = near ? 6.5 + Math.random() * 2.5 : far ? 13 + Math.random() * 4 : 9 + Math.random() * 4;
    f.className = (near ? 'near' : far ? 'far' : '') + (Math.random() < 0.16 ? ' spin' : '');
    f.innerHTML = `<span>${featherSvg(q % 9 < 5 ? 'white' : 'gold', Math.random() < 0.35)}</span>`;
    f.style.left = `${(3 + Math.random() * 90).toFixed(1)}%`;
    f.style.setProperty('--s', s.toFixed(2));
    f.style.setProperty('--d', `${d.toFixed(1)}s`);
    f.style.setProperty('--dl', `${(near ? 0.8 + Math.random() * 5 : Math.random() * d * 0.75).toFixed(2)}s`);
    f.style.setProperty('--sd', `${(1.6 + Math.random() * 1.6).toFixed(2)}s`); // 한 번 흔들리는 데 걸리는 시간
    f.style.setProperty('--td', `${(2.6 + Math.random() * 2.8).toFixed(2)}s`); // 뒤집히는 시간 (한 바퀴 도는 깃털은 그 두 배)
    f.style.setProperty('--sw', `${(portrait ? 14 : 22) + Math.random() * (portrait ? 26 : 44)}px`); // 흔들림 폭
    f.style.setProperty('--r0', `${(-40 + Math.random() * 80).toFixed(0)}deg`); // 기본 기울기
    box.appendChild(f);
  };
  for (let q = 0; q < Math.round((portrait ? 13 : 16) * scale); q++) addFeather(back, false, q);
  for (let q = 0; q < Math.round(4 * scale); q++) addFeather(front, true, q * 2 + 1);
  for (let q = 0; q < 22; q++) { const m = document.createElement('b'); m.style.left = `${(Math.random() * 100).toFixed(1)}%`; m.style.setProperty('--d', `${(6 + Math.random() * 6).toFixed(1)}s`); m.style.setProperty('--dl', `${(Math.random() * 5).toFixed(2)}s`); back.appendChild(m); } // 위로 떠오르는 빛 먼지
}

export async function playOpening(sc: OpeningScript): Promise<void> {
  document.body.classList.add('opening');
  const root = document.createElement('div');
  root.className = 'op-root';
  // ① 문 앞 (비 · 문 · 문틈의 빛 · 작은 종)
  const rain = Array.from({ length: 46 }, () => `<i style="left:${(Math.random() * 100).toFixed(1)}%;animation-duration:${(0.55 + Math.random() * 0.5).toFixed(2)}s;animation-delay:-${(Math.random() * 2).toFixed(2)}s;opacity:${(0.18 + Math.random() * 0.3).toFixed(2)}"></i>`).join('');
  root.innerHTML = `
    <div class="op-gate">
      <div class="op-rain">${rain}</div>
      <div class="op-street"></div>
      <div class="op-door">
        <i class="op-glow"></i><i class="op-way"></i>
        <i class="op-leaf"><i class="op-glass"></i><i class="op-kick"></i><i class="op-pull"></i>${BELL}</i>
        <i class="op-under"></i>
        <i class="op-burst"></i>
        <button class="op-tap"></button>
      </div>
      <div class="op-langs"></div>
      <button class="op-login" type="button" hidden></button>
    </div>
    <div class="op-bars"><i></i><i></i></div>
    <div class="op-veil"></div>
    <div class="op-feathers op-back" hidden></div>
    <div class="op-logo" aria-label="${TITLE}" hidden>
      ${HALO}
      <h1 class="op-title"></h1>
      <i class="op-rule"></i>
    </div>
    <div class="op-feathers op-front" hidden></div>
    <p class="op-hint" hidden></p>`;
  document.body.appendChild(root);
  // 건너뛰기는 대화창(z 20)보다 위에 있어야 해서 막 밖에 따로 둔다
  let skipText = sc.skip;
  const skipBtn = document.createElement('button'); skipBtn.className = 'op-skip'; skipBtn.hidden = true;
  document.body.appendChild(skipBtn);
  const $ = <T extends HTMLElement>(q: string) => root.querySelector(q) as T;
  const tapBtn = $<HTMLButtonElement>('.op-tap');
  tapBtn.textContent = sc.gate;
  const hint = $<HTMLElement>('.op-hint');
  hint.textContent = sc.tap;
  // 63차: 문 아래 언어 고르기 (누르면 말만 바뀌고 문은 열리지 않는다)
  // 65차: 언어 줄 전체가 문 열기를 막는다 (단추 사이 틈을 눌러도 입장되던 것) · 단추는 손가락에 맞게 크게
  { const box = $<HTMLElement>('.op-langs'); let cur = sc.lang;
    for (const ev of ['pointerdown', 'pointerup', 'click', 'touchstart', 'touchend', 'mousedown']) box.addEventListener(ev, (e) => e.stopPropagation());
    const draw = () => { box.innerHTML = ''; for (const l of sc.langs) { const b = document.createElement('button'); b.type = 'button'; b.textContent = l.label; b.className = l.id === cur ? 'on' : ''; b.onclick = () => { if (cur === l.id) return; cur = l.id; const tx = sc.setLang(l.id); tapBtn.textContent = tx.gate; skipText = tx.skip; hint.textContent = tx.tap; if (tx.login) loginBtn.textContent = tx.login; draw(); }; box.appendChild(b); } };
    draw(); }
  const loginBtn = $<HTMLButtonElement>('.op-login');
  let loginNow = false;
  if (sc.login && sc.onLogin) {
    loginBtn.textContent = sc.login; loginBtn.hidden = false;
    for (const ev of ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown']) loginBtn.addEventListener(ev, (e) => e.stopPropagation());
  }
  const back = $<HTMLElement>('.op-back'), front = $<HTMLElement>('.op-front');
  fillFeathers(back, front);
  buildTitle($<HTMLElement>('.op-title'));

  let skipped = false;
  const finish = () => {
    document.body.classList.remove('opening');
    document.body.classList.add('opening-out');
    root.classList.add('op-end');
    skipBtn.remove();
    setTimeout(() => { root.remove(); document.body.classList.remove('opening-out'); }, 1100);
  };
  const skip = new Promise<void>((res) => { skipBtn.onclick = () => { skipped = true; sc.skipNow(); res(); }; });
  const race = <T>(p: Promise<T>) => Promise.race([p, skip]);

  // ── 누를 때까지 (소리는 사람이 눌러야 열린다) ──
  // onOpen은 누르는 그 순간(손가락 이벤트 안)에 불러야 휴대폰이 소리를 열어 준다
  await new Promise<void>((res) => {
    const gate = root.querySelector('.op-gate')!;
    const go = (e: Event) => {
      const tg = e.target as Element | null;
      if (tg?.closest?.('.op-langs')) return;
      if (tg?.closest?.('.op-login')) { loginNow = true; gate.removeEventListener('click', go); res(); return; } // 89차: 문을 열지 않고 들어가기 창으로
      gate.removeEventListener('click', go); sc.onOpen(); res();
    };
    gate.addEventListener('click', go); // 손을 뗄 때(click) — 언어 줄을 누른 것은 문이 아니다
  });
  if (loginNow) { skipped = true; sc.skipNow(); finish(); sc.onLogin?.(); return; }
  root.classList.add('op-open'); // 종이 흔들리고, 문틈 빛이 번진다
  await wait(1950); // 문짝이 옆으로 밀려 들어가고, 안쪽 빛이 번진다
  root.classList.add('op-reveal'); // 문 그림이 걷히고 가게 안이 드러난다 (위아래 검은 띠는 남는다)
  skipBtn.textContent = skipText;
  skipBtn.hidden = false;
  await race(wait(700));
  if (!skipped) await race(sc.walk());
  if (!skipped) await race(wait(250));
  if (!skipped) await race(sc.talk());
  if (skipped) { finish(); return; }
  // ── 로고 ── (68차: 한 번 더 눌러야 사라진다)
  skipBtn.hidden = true; // 로고 때는 화면 어디를 눌러도 넘어가니 건너뛰기 단추는 접는다 (같은 일을 하는 것을 둘 보이지 않기)
  root.classList.add('op-dim');
  $<HTMLElement>('.op-logo').hidden = false;
  back.hidden = false; front.hidden = false; hint.hidden = false;
  await wait(60);
  root.classList.add('op-logo-in');
  setTimeout(() => sc.onEcho?.(), 1200);
  await wait(3000); // 대사를 넘기던 손가락이 로고까지 넘겨 버리지 않게 — 글자가 다 떠오를 때까지는 받지 않는다
  root.classList.add('op-ready'); // 잠시 뒤 '눌러서 시작' 한 줄이 숨 쉬듯 나타난다
  await new Promise<void>((res) => {
    // 받을 준비가 된 뒤에 새로 누른 손가락만 센다 (그 전에 누르고 있던 손을 뗀 것은 넘기지 않는다)
    let armed = false;
    const down = () => { armed = true; };
    const up = () => { if (armed) done(); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') { e.preventDefault(); done(); } };
    const done = () => { root.removeEventListener('pointerdown', down); root.removeEventListener('click', up); removeEventListener('keydown', key); res(); };
    root.addEventListener('pointerdown', down);
    root.addEventListener('click', up);
    addEventListener('keydown', key);
  });
  root.classList.add('op-logo-out');
  await wait(1900);
  finish();
}

/**
 * 69차: 다시 들어온 사람에게 — 어느 화면에서든 오프닝의 로고와 깃털이 잠깐 떠올랐다가 저절로 걷힌다.
 * 누르면 곧바로(빨리) 걷힌다. 누른 손가락은 게임으로 넘어가지 않는다. 소리는 없다 (손가락 전에는 소리를 낼 수 없다)
 */
export function playLogo(): Promise<void> {
  return new Promise((done) => {
    const root = document.createElement('div');
    root.className = 'op-root op-solo';
    root.innerHTML = `<div class="op-veil"></div><div class="op-feathers op-back"></div><div class="op-logo" aria-label="${TITLE}">${HALO.replace('opHaloG', 'opHaloG2').replace('url(#opHaloG)', 'url(#opHaloG2)')}<h1 class="op-title"></h1><i class="op-rule"></i></div><div class="op-feathers op-front"></div>`;
    buildTitle(root.querySelector('.op-title') as HTMLElement);
    fillFeathers(root.querySelector('.op-back') as HTMLElement, root.querySelector('.op-front') as HTMLElement, 0.75);
    document.body.appendChild(root);
    let gone = false;
    const end = (fast: boolean) => {
      if (gone) return;
      gone = true;
      root.classList.add(fast ? 'op-fast-out' : 'op-logo-out');
      root.style.pointerEvents = 'none';
      setTimeout(() => { root.remove(); done(); }, fast ? 650 : 2000);
    };
    // 손가락이 닿는 순간 걷는다 (그 누름은 막을 넘지 않는다)
    root.addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); end(true); });
    root.addEventListener('click', (e) => { e.stopPropagation(); e.preventDefault(); });
    const key = (e: KeyboardEvent) => { if (!gone && (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape')) { e.preventDefault(); end(true); } };
    addEventListener('keydown', key, { once: true });
    requestAnimationFrame(() => { root.classList.add('op-dim'); requestAnimationFrame(() => root.classList.add('op-logo-in')); });
    setTimeout(() => end(false), 5200); // 글자가 다 떠오르고 빛이 한 번 훑고 지나간 뒤
  });
}
