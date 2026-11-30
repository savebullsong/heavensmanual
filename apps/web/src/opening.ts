// 62차 오프닝: 처음 온 사람에게 — 비 오는 밤, 불빛이 새는 우주새의 문.
// 누르면(문을 열면) 종이 울리고 음악이 시작되고, 빛이 문틈에서 번져 가게 안이 드러난다.
// 주인공이 문에서 미스 황에게 걸어가 두 마디를 듣고 나면, 깃털이 내리는 가운데 Heaven's Manual이 떠올랐다가 흩어진다.
// 그 뒤에야 조작이 된다. 화면 방향(세로 · 가로)에 따라 로고 줄바꿈과 크기가 달라진다.
// 그림은 모두 HTML · CSS · SVG (Pixi 장면 위에 얹는 막) — 게임 쪽은 걸음과 대사만 맡는다.

export interface OpeningScript {
  /** 문 앞 안내 한 줄 (기기 말) */
  gate: string;
  /** 건너뛰기 단추 글 */
  skip: string;
  /** 63차: 문 아래 언어 고르기 — 지금 말 · 고를 수 있는 말(이름은 그 나라 말로) · 고르면 글을 다시 받는다 */
  lang: string;
  langs: { id: string; label: string }[];
  setLang(id: string): { gate: string; skip: string };
  /** 누르는 순간: 소리 열기 · 음악 · 문 종 */
  onOpen(): void;
  /** 문에서 미스 황 앞까지 걷는다 (도착하면 끝) */
  walk(): Promise<void>;
  /** 미스 황의 두 마디 (대화창) */
  talk(): Promise<void>;
  /** 건너뛰기를 눌렀을 때 게임 쪽 정리 (대화창 닫기 · 걷던 자리 맞추기) */
  skipNow(): void;
}

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const TITLE = "Heaven's Manual";

/** 깃털 하나 (길쭉한 깃 · 가운데 깃대) */
const FEATHER = '<svg viewBox="0 0 20 60" aria-hidden="true"><path d="M10 2C4 14 3 30 6 44c1 5 3 10 4 14 1-4 3-9 4-14 3-14 2-30-4-42z" fill="rgba(255,250,238,.92)"/><path d="M10 4v54" stroke="rgba(200,180,140,.7)" stroke-width=".8"/><path d="M10 18l-4 3M10 26l-5 4M10 34l-4 3M10 22l4 3M10 30l5 4M10 38l4 3" stroke="rgba(210,196,170,.5)" stroke-width=".6"/></svg>';
/** 머리 위 고리 (그어지듯 나타난다) */
const HALO = '<svg class="op-halo" viewBox="0 0 220 44" aria-hidden="true"><defs><linearGradient id="opHaloG" x1="0" x2="1"><stop offset="0" stop-color="#b8862e" stop-opacity="0"/><stop offset=".2" stop-color="#f6dc96"/><stop offset=".5" stop-color="#fff6d8"/><stop offset=".8" stop-color="#f6dc96"/><stop offset="1" stop-color="#b8862e" stop-opacity="0"/></linearGradient></defs><ellipse cx="110" cy="22" rx="96" ry="13" fill="none" stroke="url(#opHaloG)" stroke-width="2.2" pathLength="100"/></svg>';

/**
 * 63차: 우주새 가게 앞을 도트로 (96×128 칸을 그대로 키운다) — 노랑·크림 줄무늬 차양, 나무 문틀, 유리 두 장 미닫이 문,
 * 놋쇠 손잡이, 벽 등잔, 돌 계단, 발바닥 무늬 매트, 화분, 왼쪽 진열창. 밤이라 유리에 안쪽 불빛이 비친다.
 * 문짝은 따로 그려 문틀 안에서 옆으로 밀려 들어간다 (미닫이).
 */
const FW = 96, FH = 128;
const DOOR = { x: 30, y: 26, w: 36, h: 82 }; // 문이 열리는 구멍 (문틀 안쪽)
type Px = (x: number, y: number, w: number, h: number, c: string) => void;
function pxCanvas(w: number, h: number): [HTMLCanvasElement, Px] {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d')!;
  return [cv, (x, y, ww, hh, c) => { g.fillStyle = c; g.fillRect(x, y, ww, hh); }];
}
function drawFront(): HTMLCanvasElement {
  const [cv, R] = pxCanvas(FW, FH);
  // 벽 (밤의 회청색 회벽 + 벽돌 줄눈 조금)
  R(0, 0, FW, FH, '#262a35');
  for (let y = 20; y < 112; y += 6) for (let x = (y / 6) % 2 ? 0 : 5; x < FW; x += 10) { R(x, y, 9, 1, '#2d3240'); R(x, y + 5, 9, 1, '#20232c'); }
  // 왼쪽 진열창 (따뜻한 선반 불빛)
  R(0, 30, 22, 64, '#5a3820'); R(2, 32, 18, 60, '#e8a858');
  for (const y of [44, 58, 72, 86]) { R(2, y, 18, 2, '#7a4a26'); for (let x = 3; x < 19; x += 4) R(x, y - 5 + ((x * 5 + y) % 3 === 0 ? 1 : 0), 3, 5 - ((x * 5 + y) % 3 === 0 ? 1 : 0), ['#c84a3a', '#3a7ac8', '#e8d070', '#6aa84a', '#d8d0c0'][(x * 7 + y * 3) % 5]); }
  R(2, 32, 18, 3, '#ffd89a'); R(20, 30, 2, 64, '#4a2a16'); R(0, 92, 22, 3, '#4a2a16');
  // 차양 (노랑 · 크림 줄무늬, 아래 가장자리는 물결)
  for (let x = 0; x < FW; x += 6) { const c = (x / 6) % 2 ? '#f6ecd2' : '#f2bc3e'; R(x, 0, 6, 16, c); R(x + 1, 16, 4, 2, c); R(x + 2, 18, 2, 1, c); }
  R(0, 0, FW, 2, '#c8922a'); R(0, 13, FW, 1, 'rgba(0,0,0,0.18)');
  R(0, 19, FW, 3, 'rgba(0,0,0,0.35)'); // 차양 밑 그늘
  // 문틀 (나무, 밝은 결 · 어두운 테)
  R(26, 22, 44, 88, '#4a2a16'); R(27, 23, 42, 86, '#7a4a28'); R(28, 24, 1, 84, '#9a6236'); R(67, 24, 1, 84, '#5a341c');
  R(26, 22, 44, 2, '#5a341c'); R(28, 24, 40, 1, '#a86e3c');
  R(DOOR.x, DOOR.y, DOOR.w, DOOR.h, '#1a1008'); // 구멍 (문짝이 덮는다)
  // 돌 계단 · 매트
  R(20, 108, 56, 6, '#7a808a'); R(20, 108, 56, 1, '#9aa0aa'); R(20, 113, 56, 1, '#5a6068');
  R(36, 109, 24, 4, '#7a4a2a'); R(36, 109, 24, 1, '#8a5a36');
  R(46, 110, 1, 1, '#f0e2c8'); R(48, 110, 1, 1, '#f0e2c8'); R(50, 110, 1, 1, '#f0e2c8'); R(47, 111, 3, 2, '#f0e2c8'); // 발바닥
  // 벽 등잔 (쇠 팔 · 검은 갓 · 노란 유리)
  R(70, 30, 6, 1, '#1a1a1a'); R(75, 26, 1, 5, '#1a1a1a');
  R(73, 24, 9, 2, '#14141a'); R(74, 26, 7, 12, '#14141a'); R(75, 27, 5, 10, '#ffd36a'); R(76, 28, 2, 8, '#fff2c0'); R(74, 31, 7, 1, '#14141a'); R(73, 38, 9, 2, '#14141a'); R(77, 40, 1, 2, '#14141a');
  // 화분 (테라코타 · 큰 잎)
  R(77, 100, 16, 3, '#d8743a'); R(78, 103, 14, 14, '#c8622e'); R(80, 103, 3, 14, '#e08850'); R(78, 116, 14, 1, '#8a3a1a');
  const leaf = (x: number, y: number, w: number, h: number, dx: number) => { for (let k = 0; k < h; k++) R(x + Math.round(dx * k / h), y + k, Math.max(1, w - Math.abs(k - h / 2) | 0), 1, k < h / 2 ? '#6ab04a' : '#4a8a3a'); };
  leaf(80, 78, 6, 20, 3); leaf(86, 76, 6, 22, -4); leaf(74, 86, 6, 14, 5); leaf(88, 86, 6, 14, -2); leaf(83, 72, 4, 18, 0);
  // 젖은 길 (불빛이 번진다)
  R(0, 114, FW, 14, '#121418');
  for (let x = 0; x < FW; x += 1) if ((x * 7) % 11 < 2) R(x, 117 + (x % 3), 1, 1, '#2a2e38');
  R(36, 116, 24, 1, 'rgba(255,200,120,0.35)'); R(40, 118, 16, 1, 'rgba(255,200,120,0.22)'); R(44, 120, 8, 1, 'rgba(255,200,120,0.14)');
  return cv;
}
/** 미닫이 문짝 (나무 테 · 유리 두 장 · 놋쇠 손잡이) — 안쪽 불빛이 유리 아래쪽부터 비친다 */
function drawLeaf(): HTMLCanvasElement {
  const [cv, R] = pxCanvas(DOOR.w, DOOR.h);
  R(0, 0, DOOR.w, DOOR.h, '#5a341c'); R(1, 1, DOOR.w - 2, DOOR.h - 2, '#7a4a28'); R(1, 1, 1, DOOR.h - 2, '#9a6236');
  const pane = (y: number, h: number) => {
    R(4, y, DOOR.w - 8, h, '#3a2010');
    for (let k = 0; k < h - 2; k++) { const t = k / (h - 2); const c = t < 0.35 ? '#4a78a0' : t < 0.6 ? '#6a8aa0' : t < 0.8 ? '#b88a60' : '#e0a860'; R(5, y + 1 + k, DOOR.w - 10, 1, c); }
    for (let k = 0; k < 9; k++) { R(9 + k, y + 4 + k * 2, 1, 2, 'rgba(200,230,250,0.55)'); R(14 + k, y + 3 + k * 2, 1, 1, 'rgba(220,240,255,0.4)'); } // 비스듬한 빛줄기
  };
  pane(4, 34); pane(42, 36);
  R(1, 38, DOOR.w - 2, 4, '#6a3e20'); R(1, 38, DOOR.w - 2, 1, '#9a6236');
  // 놋쇠 손잡이 (문짝 오른쪽 끝 — 왼쪽으로 민다)
  R(DOOR.w - 6, 30, 3, 18, '#8a6418'); R(DOOR.w - 6, 30, 2, 18, '#e0b040'); R(DOOR.w - 6, 31, 1, 6, '#ffe88a');
  return cv;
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
      <div class="op-door"><i class="op-lamp"></i><div class="op-way"><i class="op-inside"></i></div><i class="op-burst"></i></div>
      <button class="op-tap"></button>
      <div class="op-langs"></div>
    </div>
    <div class="op-bars"><i></i><i></i></div>
    <div class="op-veil"></div>
    <div class="op-logo" aria-label="${TITLE}" hidden>
      ${HALO}
      <h1 class="op-title"></h1>
      <i class="op-rule"></i>
    </div>
    <div class="op-feathers" hidden></div>`;
  document.body.appendChild(root);
  // 건너뛰기는 대화창(z 20)보다 위에 있어야 해서 막 밖에 따로 둔다
  let skipText = sc.skip;
  const skipBtn = document.createElement('button'); skipBtn.className = 'op-skip'; skipBtn.hidden = true;
  document.body.appendChild(skipBtn);
  const $ = <T extends HTMLElement>(q: string) => root.querySelector(q) as T;
  const tapBtn = $<HTMLButtonElement>('.op-tap');
  tapBtn.textContent = sc.gate;
  // 도트 가게 앞 · 미닫이 문짝
  { const door = $<HTMLElement>('.op-door'); const front = drawFront(); front.className = 'op-front'; door.prepend(front);
    const way = $<HTMLElement>('.op-way'); const leaf = drawLeaf(); leaf.className = 'op-leaf'; way.appendChild(leaf);
    const pc = (n: number, of: number) => `${(n / of) * 100}%`;
    way.style.left = pc(DOOR.x, FW); way.style.top = pc(DOOR.y, FH); way.style.width = pc(DOOR.w, FW); way.style.height = pc(DOOR.h, FH);
    const bu = $<HTMLElement>('.op-burst'); bu.style.left = way.style.left; bu.style.top = way.style.top; bu.style.width = way.style.width; bu.style.height = way.style.height;
    const lamp = $<HTMLElement>('.op-lamp'); lamp.style.left = pc(77.5, FW); lamp.style.top = pc(32, FH); }
  // 63차: 문 아래 언어 고르기 (누르면 말만 바뀌고 문은 열리지 않는다)
  { const box = $<HTMLElement>('.op-langs'); let cur = sc.lang;
    const draw = () => { box.innerHTML = ''; for (const l of sc.langs) { const b = document.createElement('button'); b.textContent = l.label; b.className = l.id === cur ? 'on' : ''; b.onpointerdown = (e) => e.stopPropagation(); b.onclick = (e) => { e.stopPropagation(); cur = l.id; const tx = sc.setLang(l.id); tapBtn.textContent = tx.gate; skipText = tx.skip; draw(); }; box.appendChild(b); } };
    draw(); }
  // 제목: 글자마다 따로 (줄은 단어 단위 — 세로 화면에서 두 줄)
  const title = $<HTMLElement>('.op-title');
  let k = 0;
  for (const word of TITLE.split(' ')) {
    const w = document.createElement('span'); w.className = 'op-word';
    for (const ch of word) { const c = document.createElement('span'); c.className = 'op-ch'; c.textContent = ch; c.style.setProperty('--k', String(k++)); w.appendChild(c); }
    title.appendChild(w);
  }
  // 깃털: 화면 곳곳에서 천천히 흔들리며 내려온다
  const fe = $<HTMLElement>('.op-feathers');
  for (let q = 0; q < 16; q++) {
    const f = document.createElement('i');
    f.innerHTML = FEATHER;
    f.style.left = `${(4 + Math.random() * 92).toFixed(1)}%`;
    f.style.setProperty('--d', `${(7 + Math.random() * 6).toFixed(1)}s`);
    f.style.setProperty('--dl', `${(Math.random() * 4).toFixed(2)}s`);
    f.style.setProperty('--s', (0.5 + Math.random() * 0.7).toFixed(2));
    f.style.setProperty('--sw', `${(18 + Math.random() * 40).toFixed(0)}px`);
    fe.appendChild(f);
  }
  for (let q = 0; q < 22; q++) { const m = document.createElement('b'); m.style.left = `${(Math.random() * 100).toFixed(1)}%`; m.style.setProperty('--d', `${(6 + Math.random() * 6).toFixed(1)}s`); m.style.setProperty('--dl', `${(Math.random() * 5).toFixed(2)}s`); fe.appendChild(m); } // 위로 떠오르는 빛 먼지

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
  await new Promise<void>((res) => { root.querySelector('.op-gate')!.addEventListener('pointerdown', () => { sc.onOpen(); res(); }, { once: true }); });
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
  // ── 로고 ──
  root.classList.add('op-dim');
  $<HTMLElement>('.op-logo').hidden = false;
  fe.hidden = false;
  await wait(60);
  root.classList.add('op-logo-in');
  await race(wait(5600));
  if (!skipped) { root.classList.add('op-logo-out'); await race(wait(1900)); }
  finish();
}
