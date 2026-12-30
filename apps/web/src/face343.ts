// 343차: 작은 사진 칸(기억나는 사람 · 연락처)에 얼굴이 온전히 들어오게 — 그림마다 크기와 얼굴 자리가 달라 한 가지 배율로는 이마나 턱이 잘렸다.
//   자리의 우선순위: 관리자가 맞춘 자리(api/portraits 의 faces) → 기본 그림의 자리(FACE_DEF) → 그림을 읽어 스스로 찾은 자리(autoFace)
//   자리 = [얼굴 가운데 x, 얼굴 가운데 y, 네모 한 변] — 모두 그림의 '가로 길이'를 1로 본 값
import { faceOver, portraitUrl, DEFAULT_PORTRAITS, type PortraitSlot } from './portraits.ts';

export type Face = [x: number, y: number, s: number];
/** 게임에 들어 있는 기본 그림의 얼굴 자리 (눈으로 보고 잡았다) */
const FACE_DEF: Partial<Record<PortraitSlot, Face>> = {
  'goat-king': [0.57, 0.27, 0.74], harden: [0.4, 0.33, 0.52], hwanghon: [0.46, 0.34, 0.48], imado: [0.49, 0.33, 0.48], kaldrek: [0.52, 0.29, 0.58], kwonsa: [0.49, 0.36, 0.46],
  luen: [0.54, 0.31, 0.44], magwi: [0.56, 0.36, 0.44], maskgirl: [0.51, 0.31, 0.44], 'miss-hwang': [0.47, 0.34, 0.48], mora: [0.53, 0.29, 0.44], onsa: [0.53, 0.32, 0.5],
  parlo: [0.53, 0.42, 0.54], pashar: [0.52, 0.27, 0.42], rsuccubus: [0.53, 0.37, 0.5], 'yellow-wing': [0.48, 0.32, 0.46],
};
const N = 96;
/** 그림을 줄여 살빛이 모인 곳을 찾는다 (반신 그림의 얼굴은 위쪽 가운데라는 것을 바탕에 깔고, 몇 번 옮겨 가며 모은다). 살빛이 거의 없으면(은빛 · 붉은 얼굴) 바탕 자리 그대로 */
export function findFace(px: Uint8ClampedArray, H: number, w: number, h: number): Face {
  const u = Math.min(1, (h * 0.75) / w), cor: number[][] = [];
  const at = (x: number, y: number) => { const o = (y * N + x) * 4; return [px[o], px[o + 1], px[o + 2], px[o + 3]]; };
  for (let y = 0; y < Math.min(8, H); y++) for (let x = 0; x < 8; x++) cor.push(at(x, y), at(N - 1 - x, y));
  const med = (k: number) => { const v = cor.map((c) => c[k]).sort((a, b) => a - b); return v[v.length >> 1]; }, bg = [med(0), med(1), med(2)];
  const pts: [number, number, number][] = []; let tot = 0, all = 0;
  const X0 = 0.5 + 0.01 * u, Y0 = 0.33 * u;
  for (let y = 0; y < H; y++) for (let x = 0; x < N; x++) {
    const X = (x + 0.5) / N, Y = (y + 0.5) / N; if (Y > 0.75 * u) continue;
    const pri = Math.exp(-(((X - X0) / (0.16 * u)) ** 2) / 2 - ((Y - Y0) / (0.1 * u)) ** 2 / 2); all += pri;
    const [r, g, b, a] = at(x, y), mx = Math.max(r, g, b), sat = (mx - Math.min(r, g, b)) / Math.max(mx, 1);
    if (a < 128 || !(r >= g - 2 && g >= b - 6 && sat > 0.12 && sat < 0.62 && mx > 95) || Math.abs(r - bg[0]) + Math.abs(g - bg[1]) + Math.abs(b - bg[2]) < 48) continue;
    pts.push([X, Y, pri]); tot += pri;
  }
  let cx = X0, cy = 0.34 * u;
  if (all && tot / all > 0.08) for (let n = 0; n < 12; n++) {
    let s = 0, sx = 0, sy = 0; for (const [X, Y, p] of pts) { const k = p * Math.exp(-((X - cx) ** 2 + (Y - cy) ** 2) / (2 * (0.11 * u) ** 2)); s += k; sx += k * X; sy += k * Y; }
    if (s < 1e-6) break; cx = sx / s; cy = sy / s;
  }
  return [cx, cy, 0.52 * u];
}
const auto = new Map<string, Promise<{ f: Face; r: number; clear?: boolean }>>();
/** 그림 한 장: 가로세로 비(r = 세로/가로)와 스스로 찾은 얼굴 자리. 한 주소에 한 번만 */
function readFace(url: string) {
  let p = auto.get(url);
  if (!p) auto.set(url, p = new Promise((res) => {
    const im = new Image(); if (/^https?:/.test(url)) im.crossOrigin = 'anonymous';
    im.onerror = () => { auto.delete(url); res({ f: [0.51, 0.34, 0.52], r: 1.5 }); };
    im.onload = () => {
      const w = im.naturalWidth || 1, h = im.naturalHeight || 1, H = Math.max(1, Math.round((N * h) / w)), r = h / w;
      try { const c = document.createElement('canvas'); c.width = N; c.height = H; const g = c.getContext('2d', { willReadFrequently: true })!; g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, N, H); const px = g.getImageData(0, 0, N, H).data; res({ f: findFace(px, H, w, h), r, clear: px[3] < 40 && px[(N - 1) * 4 + 3] < 40 }); }
      catch { res({ f: [0.51, 0.34, 0.52], r }); }
    };
    im.src = url;
  }));
  return p;
}
/** 얼굴 자리를 배경 그림의 크기 · 위치로 (네모 칸에) */
export function faceBg(url: string, [x, y, s]: Face, r: number): string {
  s = Math.min(s, 1, r); const k = (c: number, len: number) => (len - s < 0.002 ? 50 : Math.max(0, Math.min(100, ((c - s / 2) / (len - s)) * 100)));
  return `#2a2a30 url("${url}") ${k(x, 1).toFixed(2)}% ${k(y, r).toFixed(2)}% / ${(100 / s).toFixed(1)}% auto no-repeat`;
}
/** 이 칸의 그림에서 얼굴이 어디인가 (own = 관리자가 맞춘 자리) */
export async function faceOf(slot: PortraitSlot): Promise<{ url: string; face: Face; r: number; own: boolean; clear: boolean } | null> {
  const url = await portraitUrl(slot); if (!url) return null;
  const q = await readFace(url), o = await faceOver(slot, url), d = url === DEFAULT_PORTRAITS[slot] ? FACE_DEF[slot] : undefined;
  return { url, face: o ?? d ?? q.f, r: q.r, own: !!o, clear: !!q.clear };
}
/** 작은 사진 칸에 얼굴을 넣는다 (그림이 없으면 첫 글자 그대로) */
export function putFace(el: HTMLElement, slot: PortraitSlot) {
  void faceOf(slot).then((q) => { if (!q) return; el.textContent = ''; el.classList.add('photo'); el.style.background = faceBg(q.url, q.face, q.r); }).catch(() => undefined);
}
/** 343차 살펴보기 창의 큰 그림: 칸보다 짧은 그림이 바닥에 붙어 위가 비던 것 — 배경까지 그려진 그림은 얼굴을 가운데 두고 칸을 가득 채운다.
 *  칸과 비율이 너무 다르거나(절반 넘게 잘린다) 온몸 그림이면 자르지 않고, 남는 자리는 같은 그림을 흐려서 채운다 (배경이 없는 투명한 그림은 바닥에 선다) */
export async function fitFigure(fig: HTMLElement, img: HTMLImageElement, slot: PortraitSlot, full: boolean): Promise<void> {
  const q = await faceOf(slot); if (!q || !fig.isConnected) return;
  const bg = fig.querySelector('.cc-bg') as HTMLElement | null, W = fig.clientWidth || 1, H = fig.clientHeight || 1, R = H / W;
  if (bg) bg.style.backgroundImage = q.clear ? '' : `url("${q.url}")`;
  const s = Math.max(1, R / q.r), seen = Math.min(1 / s, R / (q.r * s)); // 칸을 채우는 배율 (가로 = 1) · 보이는 몫
  if (full || seen < 0.55) { img.style.objectFit = 'contain'; img.style.objectPosition = q.clear && !full ? '50% 100%' : '50% 50%'; return; }
  const at = (c: number, len: number, box: number, want: number) => (len - box < 0.004 ? 50 : Math.max(0, Math.min(100, ((c - box * want) / (len - box)) * 100)));
  img.style.objectFit = 'cover'; img.style.objectPosition = `${at(q.face[0] * s, s, 1, 0.5).toFixed(1)}% ${at(q.face[1] * s, q.r * s, R, 0.34).toFixed(1)}%`;
}
