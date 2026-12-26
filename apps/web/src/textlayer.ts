/**
 * 175차 또렷한 글씨: 1배로 그리는 그림(방 · 가구 · 건물)에 찍던 글씨를 따로 받아 두었다가 3배 판에 다시 쓴다.
 * 그림은 도트 그대로(1배), 글씨만 화면 해상도에 맞게 — 휴대폰(배율 1.6 × 기기 3)에서 1배 글씨가 5배로 늘어나 흐렸던 것.
 *
 * captureText(g): 그 붓의 fillText · strokeText를 '받아 두기'로 바꾼다 (그 자리의 변환 · 글꼴 · 색 · 그림자를 함께).
 *   그다음 textLayer(): 글씨만 담은 작은 판(글씨들이 차지하는 네모만) · hiresWith(): 1배 그림을 3배로 키운 위에 글씨를 쓴 한 장.
 */
type Paint = string | CanvasGradient | CanvasPattern;
export interface TextOp {
  m: DOMMatrix; font: string; fill: Paint; stroke: Paint; lw: number; join: CanvasLineJoin; align: CanvasTextAlign; base: CanvasTextBaseline;
  alpha: number; op: 'f' | 's'; s: string; x: number; y: number; mw?: number; sc: string; sb: number; sx: number; sy: number;
}
/** 글씨판: canvas는 K배 · (x, y)는 1배 그림 안의 왼쪽 위 */
export interface TextLayer { canvas: HTMLCanvasElement; x: number; y: number; k: number }
/** 글씨판 밀도: 화면이 그림을 키우는 배수(기기 해상도 × 확대)에 맞춘다 — 3~6 (world가 정한다) */
export let TEXT_K = 3;
export function setTextK(k: number) { TEXT_K = Math.min(6, Math.max(3, Math.ceil(k - 0.05))); }

export type TextOps = TextOp[] & { release?: () => void };
export function captureText(g: CanvasRenderingContext2D): TextOps {
  const ops: TextOps = [];
  const rec = (op: 'f' | 's') => (s: string, x: number, y: number, mw?: number) => {
    if (!s) return;
    ops.push({ m: g.getTransform(), font: g.font, fill: g.fillStyle, stroke: g.strokeStyle, lw: g.lineWidth, join: g.lineJoin, align: g.textAlign, base: g.textBaseline,
      alpha: g.globalAlpha, op, s: String(s), x, y, mw, sc: g.shadowColor, sb: g.shadowBlur, sx: g.shadowOffsetX, sy: g.shadowOffsetY });
  };
  g.fillText = rec('f');
  g.strokeText = rec('s');
  // 다 그린 뒤엔 붓을 되돌린다 (같은 캔버스에 나중에 쓰는 이 — 눈 · 지옥 흔적 등 — 의 글씨가 사라지지 않게)
  ops.release = () => { if (import.meta.env.DEV && (globalThis as { __signs?: unknown[] }).__signs) auditText(g, ops); delete (g as unknown as Record<string, unknown>).fillText; delete (g as unknown as Record<string, unknown>).strokeText; };
  return ops;
}

/**
 * 318차 봇의 간판 검사 (개발판에서만 · __signs 배열이 있을 때): 글씨를 받아 둔 순간엔 그림에 글씨가 없다 — 글씨가 놓일 자리의 바탕을 읽어
 * 글씨 양 끝의 바탕이 가운데 바탕(간판 판)과 다르면 '판 밖으로 나간 글씨'로 적는다. out: 양 끝 가운데 판을 벗어난 쪽 · clip: 그림 밖으로 잘린 쪽
 */
function auditText(g: CanvasRenderingContext2D, ops: TextOp[]) {
  const list = (globalThis as { __signs?: unknown[] }).__signs!, cw = g.canvas.width, ch = g.canvas.height;
  scratch ??= document.createElement('canvas').getContext('2d')!;
  let px: Uint8ClampedArray | null = null;
  for (const o of ops) {
    if (o.op !== 'f' || o.s.trim().length < 2) continue;
    scratch.font = o.font; scratch.textAlign = o.align; scratch.textBaseline = o.base;
    const t = scratch.measureText(o.s), sq = o.mw !== undefined && t.width > o.mw ? o.mw / Math.max(1, t.width) : 1;
    const l = o.x - t.actualBoundingBoxLeft * sq, r = o.x + t.actualBoundingBoxRight * sq, y = o.y + (t.actualBoundingBoxDescent - t.actualBoundingBoxAscent) / 2, w = r - l;
    if (w < 6) continue;
    px ??= g.getImageData(0, 0, cw, ch).data;
    const at = (x: number): [number, number, number, number] | null => { const X = Math.round(o.m.a * x + o.m.c * y + o.m.e), Y = Math.round(o.m.b * x + o.m.d * y + o.m.f); if (X < 0 || Y < 0 || X >= cw || Y >= ch) return null; const k = (Y * cw + X) * 4; return [px![k], px![k + 1], px![k + 2], px![k + 3]]; };
    const mid = [0.35, 0.45, 0.5, 0.55, 0.65].map((q) => at(l + w * q)).filter((c): c is [number, number, number, number] => !!c && c[3] > 40);
    if (mid.length < 3) continue; // 바탕 없는 글씨 (벽에 바로 쓴 것 · 네온)
    const med = [0, 1, 2].map((n) => mid.map((c) => c[n]).sort((a, b) => a - b)[mid.length >> 1]);
    const far = (c: [number, number, number, number] | null) => !c || c[3] < 40 || Math.hypot(c[0] - med[0], c[1] - med[1], c[2] - med[2]) > 70;
    if (mid.filter((c) => far(c)).length > 1) continue; // 무늬 있는 바탕은 판정하지 않는다
    const outL = far(at(l + 0.5)), outR = far(at(r - 0.5)), clip = !at(l) || !at(r);
    if (outL || outR) list.push({ s: o.s, out: `${outL ? 'L' : ''}${outR ? 'R' : ''}`, clip, w: Math.round(w), at: [Math.round(o.m.a * (l + r) / 2 + o.m.c * y + o.m.e), Math.round(o.m.b * (l + r) / 2 + o.m.d * y + o.m.f)] });
  }
}
let scratch: CanvasRenderingContext2D | null = null;
/** 글씨들이 1배 그림에서 차지하는 네모 (그림자 · 테두리 몫까지) */
function boundsOf(ops: TextOp[]): [number, number, number, number] | null {
  scratch ??= document.createElement('canvas').getContext('2d')!;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const o of ops) {
    scratch.font = o.font; scratch.textAlign = o.align; scratch.textBaseline = o.base;
    const t = scratch.measureText(o.s);
    const sq = o.mw !== undefined && t.width > o.mw ? o.mw / Math.max(1, t.width) : 1;
    const pad = 1.5 + (o.op === 's' ? o.lw : 0) + o.sb + Math.max(Math.abs(o.sx), Math.abs(o.sy));
    const l = o.x - t.actualBoundingBoxLeft * sq - pad, r = o.x + t.actualBoundingBoxRight * sq + pad;
    const tp = o.y - t.actualBoundingBoxAscent - pad, bt = o.y + t.actualBoundingBoxDescent + pad;
    for (const [px, py] of [[l, tp], [r, tp], [l, bt], [r, bt]]) {
      const X = o.m.a * px + o.m.c * py + o.m.e, Y = o.m.b * px + o.m.d * py + o.m.f;
      if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y;
    }
  }
  return Number.isFinite(x0) ? [Math.floor(x0), Math.floor(y0), Math.ceil(x1), Math.ceil(y1)] : null;
}
function replay(g: CanvasRenderingContext2D, ops: TextOp[], K: number, ox: number, oy: number) {
  for (const o of ops) {
    g.setTransform(K * o.m.a, K * o.m.b, K * o.m.c, K * o.m.d, K * (o.m.e - ox), K * (o.m.f - oy));
    g.font = o.font; g.textAlign = o.align; g.textBaseline = o.base; g.globalAlpha = o.alpha;
    g.shadowColor = o.sc; g.shadowBlur = o.sb * K; g.shadowOffsetX = o.sx * K; g.shadowOffsetY = o.sy * K;
    if (o.op === 'f') { g.fillStyle = o.fill; g.fillText(o.s, o.x, o.y, o.mw); }
    else { g.strokeStyle = o.stroke; g.lineWidth = o.lw; g.lineJoin = o.join; g.strokeText(o.s, o.x, o.y, o.mw); }
  }
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.shadowColor = 'rgba(0,0,0,0)'; g.shadowBlur = 0;
}
/** 받아 둔 글씨만 담은 K배 판 (글씨가 없으면 null) — 1배 그림 위 (x, y)에 1/K로 줄여 얹는다 */
export function textLayer(ops: TextOps, K = TEXT_K, alignX = 1): TextLayer | null {
  ops.release?.();
  if (!ops.length) return null;
  const bb = boundsOf(ops); if (!bb) return null;
  const [x0r, y0, x1r, y1] = bb, x0 = Math.floor(x0r / alignX) * alignX, x1 = Math.ceil(x1r / alignX) * alignX, w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0); // alignX: 건물 띠(32px)에 맞춘다 (앞뒤 순서가 같은 띠끼리 맞게)
  const c = document.createElement('canvas'); c.width = w * K; c.height = h * K;
  replay(c.getContext('2d')!, ops, K, x0, y0);
  return { canvas: c, x: x0, y: y0, k: K };
}
/** 1배 그림을 K배로 (도트 그대로) 키운 위에 글씨를 쓴 한 장 — 작은 그림(가구 · 표지)에 (글씨가 없으면 null) */
export function hiresWith(base: HTMLCanvasElement, ops: TextOps, K = Math.min(4, TEXT_K)): HTMLCanvasElement | null { // 그림 전체를 키우니 4배까지
  ops.release?.();
  if (!ops.length) return null;
  const c = document.createElement('canvas'); c.width = base.width * K; c.height = base.height * K;
  const g = c.getContext('2d')!; g.imageSmoothingEnabled = false; g.drawImage(base, 0, 0, c.width, c.height);
  replay(g, ops, K, 0, 0);
  return c;
}
