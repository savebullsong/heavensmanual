/**
 * 162차 파리 거리의 손그림 — 공사 가림막에 걸린 여행 광고 천(Dream big, Live slow · Explore France) ·
 * 방송 마이크 · 어깨 카메라 · 사진기 · 이젤 · 접이 의자 (사람 곁에 붙여 그린다)
 */
import type { Graphics } from 'pixi.js';

/** 광고 천 그림. W · H = 화면 px(건물 면 기준), S = 배율 (글자가 흐리지 않게 크게 그려 줄여 붙인다) */
export function posterCanvas(W: number, H: number, S: number, night: boolean): HTMLCanvasElement {
  const cw = Math.round(W * S), ch = Math.round(H * S);
  const c = document.createElement('canvas');
  c.width = cw; c.height = ch;
  const g = c.getContext('2d')!;
  let seed = 16207;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const X = (u: number) => u * cw, Y = (v: number) => v * ch;
  // 하늘: 짙은 남색 → 보랏빛 → 살구 → 해 질 녘 금빛
  const sky = g.createLinearGradient(0, 0, 0, Y(0.7));
  sky.addColorStop(0, '#1b2147'); sky.addColorStop(0.36, '#5d4677'); sky.addColorStop(0.62, '#d9826a'); sky.addColorStop(0.82, '#f3be7c'); sky.addColorStop(1, '#f6d394');
  g.fillStyle = sky; g.fillRect(0, 0, cw, ch);
  // 높은 하늘의 별 몇 개 (아주 옅게)
  for (let k = 0; k < 26; k++) { g.fillStyle = `rgba(255,244,220,${0.15 + rnd() * 0.35})`; const r = (0.6 + rnd() * 0.9) * S * 0.5; g.beginPath(); g.arc(X(rnd()), Y(rnd() * 0.22), r, 0, Math.PI * 2); g.fill(); }
  // 낮게 걸린 해 (번진 빛 · 둥근 해)
  const sx = X(0.68), sy = Y(0.61), sr = cw * 0.12;
  const halo = g.createRadialGradient(sx, sy, sr * 0.6, sx, sy, sr * 3.2);
  halo.addColorStop(0, 'rgba(255,226,160,0.55)'); halo.addColorStop(1, 'rgba(255,200,140,0)');
  g.fillStyle = halo; g.fillRect(0, 0, cw, ch);
  const sun = g.createRadialGradient(sx, sy - sr * 0.3, sr * 0.1, sx, sy, sr);
  sun.addColorStop(0, '#fff6d6'); sun.addColorStop(1, '#f6c06e');
  g.fillStyle = sun; g.beginPath(); g.arc(sx, sy, sr, 0, Math.PI * 2); g.fill();
  // 해를 가로지르는 가는 구름 띠
  g.fillStyle = 'rgba(214,122,110,0.55)';
  for (const [v, a, b] of [[0.56, 0.48, 0.92], [0.585, 0.56, 0.98], [0.47, 0.06, 0.38]] as const) { g.beginPath(); g.ellipse(X((a + b) / 2), Y(v), X((b - a) / 2), Y(0.006), 0, 0, Math.PI * 2); g.fill(); }
  // 먼 언덕 (안개 낀 잿보라) → 가까운 언덕 (짙은 올리브)
  const hill = (base: number, amp: number, col: string, ph: number) => {
    g.fillStyle = col; g.beginPath(); g.moveTo(0, ch);
    for (let x = 0; x <= cw; x += Math.max(2, cw / 120)) { const u = x / cw; g.lineTo(x, Y(base - amp * (Math.sin(u * 5.1 + ph) * 0.6 + Math.sin(u * 11.3 + ph * 2) * 0.25 + Math.sin(u * 2.2 - ph) * 0.5))); }
    g.lineTo(cw, ch); g.closePath(); g.fill();
  };
  hill(0.655, 0.022, '#8a7395', 0.4);
  hill(0.69, 0.025, '#5f6650', 1.7);
  // 언덕 위의 돌집 하나와 사이프러스 줄
  const house = (u: number, v: number, s: number) => {
    const x = X(u), y = Y(v), w = cw * 0.05 * s, h = ch * 0.03 * s;
    g.fillStyle = '#d8b487'; g.fillRect(x, y - h, w, h);
    g.fillStyle = '#b8936a'; g.fillRect(x + w, y - h * 0.92, w * 0.42, h * 0.92);
    g.fillStyle = '#9c4f36'; g.beginPath(); g.moveTo(x - w * 0.06, y - h); g.lineTo(x + w * 0.55, y - h * 1.55); g.lineTo(x + w * 1.08, y - h); g.closePath(); g.fill();
    g.fillStyle = '#3e2c22'; g.fillRect(x + w * 0.2, y - h * 0.62, w * 0.14, h * 0.24); g.fillRect(x + w * 0.62, y - h * 0.62, w * 0.14, h * 0.24);
    g.fillStyle = 'rgba(255,214,140,0.9)'; g.fillRect(x + w * 0.62, y - h * 0.6, w * 0.1, h * 0.18); // 저녁 불 켜진 창 하나
  };
  const cypress = (u: number, v: number, h: number) => {
    const x = X(u), y = Y(v), hh = ch * h, ww = hh * 0.17;
    g.fillStyle = '#26352a'; g.beginPath(); g.moveTo(x, y - hh);
    g.bezierCurveTo(x + ww * 0.9, y - hh * 0.62, x + ww * 0.75, y - hh * 0.12, x + ww * 0.2, y);
    g.lineTo(x - ww * 0.2, y); g.bezierCurveTo(x - ww * 0.75, y - hh * 0.12, x - ww * 0.9, y - hh * 0.62, x, y - hh); g.fill();
    g.fillStyle = 'rgba(240,170,110,0.28)'; g.beginPath(); g.moveTo(x, y - hh); g.bezierCurveTo(x + ww * 0.9, y - hh * 0.62, x + ww * 0.75, y - hh * 0.12, x + ww * 0.2, y); g.lineTo(x + ww * 0.1, y); g.bezierCurveTo(x + ww * 0.4, y - hh * 0.3, x + ww * 0.45, y - hh * 0.7, x, y - hh); g.fill(); // 해 쪽 가장자리 빛
  };
  house(0.24, 0.676, 1);
  for (const [u, v, h] of [[0.12, 0.69, 0.1], [0.155, 0.688, 0.13], [0.19, 0.686, 0.09], [0.36, 0.678, 0.075], [0.86, 0.69, 0.11], [0.9, 0.692, 0.085]] as const) cypress(u, v, h);
  // 라벤더 밭: 해 아래 한 점으로 모이는 이랑
  const vy = Y(0.69), vx = X(0.62);
  const field = g.createLinearGradient(0, vy, 0, ch);
  field.addColorStop(0, '#6a4d8c'); field.addColorStop(1, '#3b2660');
  g.fillStyle = field; g.fillRect(0, vy, cw, ch - vy);
  const rows = 15;
  for (let k = -rows; k <= rows + 4; k++) {
    const xb = X(0.62 + k * 0.14), xb2 = X(0.62 + (k + 0.55) * 0.14);
    const grad = g.createLinearGradient(0, vy, 0, ch);
    grad.addColorStop(0, 'rgba(160,128,206,0.25)'); grad.addColorStop(1, 'rgba(176,146,222,0.95)');
    g.fillStyle = grad; g.beginPath(); g.moveTo(vx, vy); g.lineTo(xb, ch); g.lineTo(xb2, ch); g.closePath(); g.fill();
  }
  // 가까운 이랑의 꽃대 (점 무늬)
  for (let k = 0; k < 900; k++) {
    const v = 0.74 + Math.pow(rnd(), 0.7) * 0.26, u = rnd();
    const d = (v - 0.69) / 0.31;
    g.fillStyle = rnd() < 0.5 ? `rgba(196,170,236,${0.35 + d * 0.5})` : `rgba(92,62,140,${0.3 + d * 0.5})`;
    g.fillRect(X(u), Y(v), Math.max(1, S * (0.4 + d * 1.6)), Math.max(1, S * (0.8 + d * 3)));
  }
  // 글자 아래를 살짝 어둡게 (읽히게)
  const shade = g.createLinearGradient(0, 0, 0, Y(0.42));
  shade.addColorStop(0, 'rgba(10,10,30,0.28)'); shade.addColorStop(1, 'rgba(10,10,30,0)');
  g.fillStyle = shade; g.fillRect(0, 0, cw, Y(0.42));
  // 글자: 기울인 세리프 / 바로 선 세리프 · 가는 선 · 아래 띄어 쓴 대문자
  const L = X(0.085), cream = '#f7efdc';
  g.textBaseline = 'alphabetic';
  g.shadowColor = 'rgba(20,10,30,0.35)'; g.shadowBlur = 2 * S; g.shadowOffsetY = 1 * S;
  g.fillStyle = cream;
  const big = Math.round(ch * 0.112);
  g.font = `italic 400 ${big}px Georgia, 'Times New Roman', 'Noto Serif', serif`;
  g.fillText('Dream big,', L, Y(0.175));
  g.font = `400 ${big}px Georgia, 'Times New Roman', 'Noto Serif', serif`;
  g.fillText('Live slow', L + X(0.06), Y(0.3));
  g.shadowBlur = 0; g.shadowOffsetY = 0;
  g.fillStyle = 'rgba(247,239,220,0.75)'; g.fillRect(L + X(0.062), Y(0.333), X(0.26), Math.max(1, Math.round(S * 0.7)));
  const small = Math.round(ch * 0.034);
  g.font = `600 ${small}px 'Helvetica Neue', Arial, 'Noto Sans', sans-serif`;
  const word = 'EXPLORE  FRANCE', sp = small * 0.42;
  let tw = 0; for (const chh of word) tw += g.measureText(chh).width + sp; tw -= sp;
  let tx = (cw - tw) / 2; const ty = Y(0.925);
  g.fillStyle = 'rgba(24,14,44,0.35)'; g.fillRect(tx - small * 1.1, ty - small * 1.25, tw + small * 2.2, small * 1.9);
  g.fillStyle = cream;
  for (const chh of word) { g.fillText(chh, tx, ty); tx += g.measureText(chh).width + sp; }
  // 작은 세 빛깔 띠
  const bw = X(0.06), bx = (cw - bw) / 2, by = ty + small * 0.95, bh = Math.max(2, Math.round(S * 1.1)); // 글자 띠 바로 아래 (낱말 사이에 밑줄처럼 끼던 것)
  g.fillStyle = '#2b4a98'; g.fillRect(bx, by, bw / 3, bh); g.fillStyle = '#f4f1ea'; g.fillRect(bx + bw / 3, by, bw / 3, bh); g.fillStyle = '#c8322e'; g.fillRect(bx + (2 * bw) / 3, by, bw / 3, bh);
  // 천의 결: 성긴 낟알 · 세로 주름 · 가장자리 그늘
  for (let k = 0; k < (cw * ch) / 90; k++) { g.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)'; g.fillRect(rnd() * cw, rnd() * ch, S, S); }
  for (let k = 0; k < 7; k++) {
    const fx = rnd() * cw, fw = cw * (0.02 + rnd() * 0.04);
    const fg = g.createLinearGradient(fx - fw, 0, fx + fw, 0);
    fg.addColorStop(0, 'rgba(0,0,0,0)'); fg.addColorStop(0.5, 'rgba(0,0,0,0.07)'); fg.addColorStop(0.62, 'rgba(255,255,255,0.05)'); fg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = fg; g.fillRect(fx - fw, 0, fw * 2, ch);
  }
  const vig = g.createRadialGradient(cw / 2, ch / 2, Math.min(cw, ch) * 0.45, cw / 2, ch / 2, Math.max(cw, ch) * 0.78);
  vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,0.28)');
  g.fillStyle = vig; g.fillRect(0, 0, cw, ch);
  // 테두리 그물 띠와 쇠고리 (비계에 묶은 끈 자리)
  const band = Math.max(2, Math.round(S * 2.2));
  g.fillStyle = '#e9e4d8'; g.fillRect(0, 0, cw, band); g.fillRect(0, ch - band, cw, band); g.fillRect(0, 0, band, ch); g.fillRect(cw - band, 0, band, ch);
  for (let x = band * 3; x < cw - band * 2; x += Math.round(cw / 11)) for (const y of [band / 2, ch - band / 2]) {
    g.fillStyle = '#8a8e94'; g.beginPath(); g.arc(x, y, band * 0.55, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#2a2a2e'; g.beginPath(); g.arc(x, y, band * 0.28, 0, Math.PI * 2); g.fill();
  }
  if (night) {
    // 밤: 거리의 밤빛이 천도 함께 가라앉힌다 — 여기서는 아래에서 올려 비추는 투광등 두 줄기만 더한다
    g.globalCompositeOperation = 'lighter';
    for (const u of [0.22, 0.78]) {
      const sp = g.createRadialGradient(X(u), ch * 1.02, 0, X(u), ch * 1.02, ch * 0.95);
      sp.addColorStop(0, 'rgba(255,214,150,0.30)'); sp.addColorStop(0.5, 'rgba(255,214,150,0.10)'); sp.addColorStop(1, 'rgba(255,214,150,0)');
      g.fillStyle = sp; g.fillRect(0, 0, cw, ch);
    }
    g.globalCompositeOperation = 'source-over';
  }
  return c;
}

/** 방송 마이크: 검은 손잡이 · 둥근 바람막이 · 방송국 네모 깃 (이름 없이 색만) */
export function drawMic(g: Graphics) {
  g.rect(-0.7, -1, 1.4, 8).fill(0x16161a);
  g.rect(-2.1, 0.6, 4.2, 3.2).fill(0xb82c2a);
  g.rect(-1.2, 1.5, 2.4, 1.2).fill(0xf2efe6);
  g.circle(0, -2.2, 2.4).fill(0x2a2b30);
  g.circle(-0.7, -2.9, 0.8).fill(0x45464c);
}

/** 어깨에 얹는 방송 카메라 (오른쪽이 렌즈 — 왼쪽을 볼 때는 뒤집는다) */
export function drawShoulderCam(g: Graphics) {
  g.roundRect(-7, -4, 13, 8, 1.6).fill(0x2c2e33);
  g.rect(-7, -1, 13, 1).fill(0x3c3f46);
  g.rect(6, -3, 4, 6).fill(0x18181c);          // 렌즈 통
  g.rect(9.4, -3.6, 1.6, 7.2).fill(0x0e0e10);   // 렌즈 후드
  g.circle(8.6, 0, 1.3).fill(0x3a5a7a);         // 유리 빛
  g.roundRect(-4, -7.5, 8, 2.2, 1).fill(0x1c1d21); // 손잡이
  g.rect(-3.2, -5.6, 1, 1.8).fill(0x1c1d21); g.rect(2.2, -5.6, 1, 1.8).fill(0x1c1d21);
  g.rect(-6.4, -6.2, 3.2, 2.6).fill(0x111114);  // 뷰파인더
  g.circle(-5.6, -2.4, 0.8).fill(0xe2322e);     // 녹화 불
}

/** 사진기 (몸통 · 렌즈 · 플래시 다리) — 오른쪽이 렌즈 */
export function drawCamera(g: Graphics) {
  g.roundRect(-3.6, -2.6, 7, 5.2, 1).fill(0x1a1a1e);
  g.rect(-2.6, -4, 3, 1.6).fill(0x1a1a1e);
  g.rect(3.2, -2, 3.2, 4).fill(0x101012);
  g.circle(5.6, 0, 1.3).fill(0x4a6a8a);
  g.rect(-3.6, -0.6, 7, 0.8).fill(0x2e2e34);
}

/** 이젤: 세 다리 · 받침 · 종이 (sketch: 목탄 밑그림 / painted: 다 그린 초상화) */
export function drawEasel(g: Graphics, kind: 'sketch' | 'painted') {
  const wood = 0x8a5a32, dark = 0x5e3a1e;
  g.moveTo(0, -36).lineTo(0, -2).stroke({ color: dark, width: 1.6 });
  g.moveTo(-1.5, -40).lineTo(-8, 0).stroke({ color: wood, width: 1.8 });
  g.moveTo(1.5, -40).lineTo(8, 0).stroke({ color: wood, width: 1.8 });
  g.rect(-10, -18, 20, 2).fill(wood);
  g.rect(-9, -40, 18, 22).fill(0xd6c9ac);
  g.rect(-8.2, -39.2, 16.4, 20.4).fill(0xf4ecda);
  if (kind === 'sketch') {
    g.ellipse(0, -29.5, 4.6, 5.8).stroke({ color: 0x3a332e, width: 0.8 });
    g.moveTo(-4.8, -31).quadraticCurveTo(-3.5, -37.5, 0.5, -36.2).quadraticCurveTo(4.6, -35.6, 4.9, -30).stroke({ color: 0x2a2420, width: 1.1 });
    g.rect(-2.2, -30.4, 1.2, 0.6).fill(0x2a2420); g.rect(1.0, -30.4, 1.2, 0.6).fill(0x2a2420);
    g.moveTo(-1.2, -26.6).quadraticCurveTo(0, -25.8, 1.2, -26.6).stroke({ color: 0x3a332e, width: 0.6 });
    g.moveTo(-3.5, -24).lineTo(-6, -20).stroke({ color: 0x5a524c, width: 0.6 }); g.moveTo(3.5, -24).lineTo(6, -20).stroke({ color: 0x5a524c, width: 0.6 });
  } else {
    g.rect(-8.2, -39.2, 16.4, 20.4).fill(0xa9bccd);
    g.ellipse(0, -25, 6.5, 6).fill(0x3a4a5e);          // 어깨 (짙은 옷)
    g.ellipse(0, -30, 3.8, 4.8).fill(0xe0b694);         // 얼굴
    g.moveTo(-4, -30.5).quadraticCurveTo(-3.6, -37.4, 0.4, -35.8).quadraticCurveTo(4.4, -35.2, 4.2, -29).quadraticCurveTo(3, -33.6, -1.8, -33.4).closePath().fill(0x5a3a26);
    g.rect(-1.8, -30.6, 1, 0.6).fill(0x2a1e18); g.rect(0.9, -30.6, 1, 0.6).fill(0x2a1e18);
    g.rect(-0.8, -27.4, 1.6, 0.5).fill(0xb05a4a);
  }
}

/** 접이 의자 (앉은 사람 아래) */
export function drawStool(g: Graphics) {
  g.moveTo(-4, 0).lineTo(3.5, -8).stroke({ color: 0x4a3a2a, width: 1.3 });
  g.moveTo(4, 0).lineTo(-3.5, -8).stroke({ color: 0x4a3a2a, width: 1.3 });
  g.rect(-4.6, -9.4, 9.2, 2).fill(0x8a2a2a);
}
