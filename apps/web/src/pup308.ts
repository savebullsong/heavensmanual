/**
 * 308차 날개 달린 짐승 — 루카가 잃어버린 애완동물. 손으로 찍은 점 그림 한 묶음 (구관조 myna.ts 와 같은 틀).
 * 강아지 얼굴 · 크림색 털에 밤색 얼룩 · 등에 솟은 흰 깃 날개 · 제 몸보다 긴 꼬리(끝에 붓털)
 */
import { Texture } from 'pixi.js';
import type { CharSet, Frame, Anim, Dir } from './sprites.ts';

export const PUP_SIZE = 0.62;
const W = 34, H = 24, FX = 17, FY = 22; // 점 수 · 발끝 자리
type Pose = { sit?: boolean; leg: 0 | 1 | 2; wing: 0 | 1 | 2; tail: 0 | 1 | 2; ear: 0 | 1; blink?: boolean };
const C = { o: '#2a1c18', a: '#f0dcb4', b: '#d8b884', c: '#a8683a', d: '#7a4426', w: '#fbf6ea', v: '#cfc4b4', n: '#1a1210', e: '#241410', p: '#e88a8a', g: '#e8b43a' };

/** 날개 점 그림 (o 테두리 · w 깃 · v 깃 사이 그늘) — 오른쪽 아래가 등에 붙는 자리 */
const WING = [
  ['.oooooooo..', 'owwwwwwwwo.', '.oowvwvwwwo', 'owwwwwwwwwo', '.oooovwwwo.', '.....oooo..'],
  ['ooooo........', 'owwwwoo......', '.owwwwwoo....', 'oovwwwwwwo...', 'owwwvwwwwwo..', '.oowwwwvwwwo.', '..owwvwwwwwo.', '...oowwwvwwo.', '.....oowwwo..', '.......ooo...'],
  ['...ooo.......', '...owwoo.....', 'oo.owwwwo....', 'owoowwwwwo...', 'owwwwvwwwwo..', '.owwwwvwwwwo.', '..owwwwvwwwo.', '.oowwwwwvwwo.', 'owwwwvwwwwwo.', '.ooowwwvwwwo.', '....oowwwwo..', '......oooo...'],
];
function drawPup(p: Pose, flip: boolean): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d')!;
  if (flip) { g.translate(W, 0); g.scale(-1, 1); }
  const R = (x: number, y: number, w: number, h: number, col: string) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  g.fillStyle = 'rgba(0,0,0,0.26)'; g.beginPath(); g.ellipse(FX, FY, 9, 1.8, 0, 0, Math.PI * 2); g.fill();
  const by = p.sit ? 1 : 0, L0 = [[13, 9, 21, 17], [14, 8, 22, 16], [11, 10, 19, 18]][p.leg];
  // 꼬리 (제 몸보다 길다 — 뒤로 솟았다가 휘어 내려온다)
  const tl: [number, number][] = [[[9, 14], [7, 12], [5, 10], [3, 9], [1, 10], [0, 12]], [[9, 14], [7, 13], [5, 13], [3, 12], [1, 10], [0, 8]], [[9, 14], [7, 11], [6, 8], [4, 6], [2, 5], [0, 6]]][p.tail] as [number, number][];
  for (let k = 0; k < tl.length; k++) { const [x, y] = tl[k]; R(x, y + by, 3, 3, C.o); }
  for (let k = 0; k < tl.length; k++) { const [x, y] = tl[k]; R(x + 1, y + 1 + by, k > 3 ? 2 : 1, 1, k > 3 ? C.c : C.b); }
  // 뒷다리 · 앞다리
  if (p.sit) { R(9, 17, 7, 5, C.o); R(10, 18, 5, 3, C.b); R(11, 21, 5, 1, C.a); R(19, 15, 3, 7, C.o); R(20, 16, 1, 5, C.a); R(22, 15, 3, 7, C.o); R(23, 16, 1, 5, C.w); }
  else {
    const L = L0, hh = [[0, 0, 0, 0], [0, 1, 1, 0], [1, 0, 0, 1]][p.leg];
    L.forEach((x, k) => { R(x, 16, 4, 7 - hh[k], C.o); R(x + 1, 16, 2, 5 - hh[k], k % 2 ? C.a : C.b); R(x + 1, 20 - hh[k], 2, 2, C.w); }); // 발끝은 흰 양말
  }
  // 몸통
  R(9, 11 + by, 15, 6, C.o); R(10, 10 + by, 13, 7, C.o); if (p.sit) R(9, 16 + by, 15, 3, C.o); else { R(10, 17, 13, 1, C.o); L0.forEach((x) => R(x + 1, 17, 2, 1, C.b)); }
  R(10, 12 + by, 13, 5, C.a); R(11, 11 + by, 11, 2, C.w); R(10, 16 + by, 13, 1, C.b); R(11, 12 + by, 4, 3, C.c); R(12, 14 + by, 4, 2, C.d);
  // 머리
  const hx = 20, hy = 3 + by;
  R(hx, hy + 1, 10, 9, C.o); R(hx + 1, hy, 8, 11, C.o);
  R(hx + 1, hy + 1, 8, 8, C.a); R(hx + 2, hy + 1, 6, 2, C.w); R(hx + 1, hy + 2, 3, 4, C.c);
  R(hx + 6, hy + 6, 5, 4, C.o); R(hx + 6, hy + 6, 4, 3, C.w); R(hx + 9, hy + 6, 2, 1, C.n); // 주둥이 · 코
  if (p.blink) R(hx + 5, hy + 5, 2, 1, C.e); else { R(hx + 5, hy + 4, 2, 2, C.e); R(hx + 6, hy + 4, 1, 1, '#ffffff'); }
  R(hx + 7, hy + 9, 2, 1, C.p);
  // 귀 (축 처졌다가 쫑긋)
  if (p.ear) { R(hx, hy - 1, 5, 4, C.o); R(hx + 1, hy - 2, 3, 2, C.o); R(hx + 1, hy, 3, 3, C.d); R(hx + 2, hy - 1, 1, 1, C.d); } else { R(hx - 1, hy + 1, 4, 7, C.o); R(hx, hy + 2, 2, 5, C.d); }
  // 목걸이 자국 (닳은 털 한 줄)
  R(hx, hy + 9, 4, 1, C.g);
  // 날개: 접힘 · 반쯤 · 펼침 (등에서 꼬리 쪽으로 — 깃 끝이 갈라져 멀리서도 날개로 보인다)
  const wg = WING[p.wing], ox = 20 - wg[0].length, oy = 13 + by - wg.length;
  wg.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') R(ox + x, oy + y, 1, 1, ch === 'o' ? C.o : ch === 'v' ? C.v : C.w); }));
  return c;
}
let cached: CharSet | null = null;
export function pupCharSet(): CharSet {
  if (cached) return cached;
  const idle: Pose[] = [{ leg: 0, wing: 1, tail: 0, ear: 0 }, { leg: 0, wing: 1, tail: 1, ear: 0 }, { leg: 0, wing: 2, tail: 0, ear: 1 }, { leg: 0, wing: 1, tail: 1, ear: 0, blink: true }];
  const walk: Pose[] = [{ leg: 1, wing: 1, tail: 1, ear: 0 }, { leg: 0, wing: 2, tail: 2, ear: 1 }, { leg: 2, wing: 1, tail: 1, ear: 0 }, { leg: 0, wing: 0, tail: 0, ear: 0 }];
  const frames = new Map<string, Frame>(), k = 1 / PUP_SIZE;
  const put = (anim: Anim, list: Pose[]) => {
    for (const dir of ['se', 'sw', 'ne', 'nw'] as Dir[]) list.forEach((ps, i) => {
      const flip = dir === 'sw' || dir === 'nw', cv = drawPup(ps, flip), tex = Texture.from(cv); tex.source.scaleMode = 'nearest';
      frames.set(`${anim}-${dir}-${i}`, { tex, ax: (flip ? W - FX : FX) / W, ay: FY / H, w: W, h: H, k });
    });
  };
  put('idle', idle); put('walk', walk);
  cached = { mode: 'm', attack: null, frames, counts: { idle: idle.length, walk: walk.length }, eight: false, masks: new Map() };
  return cached;
}
