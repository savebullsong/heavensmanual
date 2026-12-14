// 유황새 — 지옥의 우주새. 같은 작은 애완동물 가게지만 층이 깊을수록 낡고 망가졌다.
// 1층(재의 문턱): 그을음과 재 더미, 그을린 차양 끝, 문 옆 쇠사슬 등불 — 아직은 멀쩡한 편
// 2층(굶주림의 늪): 무릎까지 찬 진흙 자국과 흘러내린 물때, 이끼, 판자로 막은 위층 창, 지붕 구멍, 기댄 갈대 다발
// 3층(피의 시장): 금 간 회벽, 붉은 봉랍 낙인, 판자를 엇대어 막은 진열창, 처마와 차양에 매단 붉은 종이 등롱, 핏자국
// 10층(부패의 궁정): 곰팡이 꽃 · 썩은 금박 · 얼룩진 식탁보 · 잡동사니 자루 · 파리 떼 / 11층(무명의 서고): 이름 칸이 빈 벽보 · 먹물 · 책 더미 · 깃펜
// 12층(왕관 없는 황궁): 벗겨진 금칠 · 망한 나라의 깃발 · 비스듬한 왕관 간판 · 바랜 융단 / 13층(심연의 옥좌): 보랏빛 금 · 떠오른 돌조각 · 별빛 · 보랏빛 등롱
import { TW, TH } from './gfx.ts';
import type { Building } from './zone.ts';
import { drawCosmicBird, COSMIC_TOP } from './ujusae.ts';

const G = 60, U = 34, TOP = G + U;
type Pt = [number, number];

function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function drawYuhwang(b: Building, floor: number): { canvas: HTMLCanvasElement; x: number; y: number } {
  const base = drawCosmicBird(b, true);
  const c = base.canvas, g = c.getContext('2d')!;
  const W = c.width, H = c.height;
  const { i0, j0, w, d } = b;
  const i1 = i0 + w, j1 = j0 + d, jm = (j0 + j1) / 2;
  const minX = base.x, minY = base.y;
  const P = (x: number, y: number, z: number): Pt => [(x - y) * (TW / 2) - minX, (x + y) * (TH / 2) - z - minY];
  const r = rng(floor * 977 + 31);
  const poly = (pts: Pt[], fill: string, alpha = 1) => {
    g.globalAlpha = alpha;
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.closePath();
    g.fillStyle = fill; g.fill(); g.globalAlpha = 1;
  };
  const qL = (a: number, bb: number, z0: number, z1: number, fill: string, alpha = 1, dd = 0) => poly([P(a, j1 + dd, z0), P(bb, j1 + dd, z0), P(bb, j1 + dd, z1), P(a, j1 + dd, z1)], fill, alpha);
  const qR = (a: number, bb: number, z0: number, z1: number, fill: string, alpha = 1, dd = 0) => poly([P(i1 + dd, a, z0), P(i1 + dd, bb, z0), P(i1 + dd, bb, z1), P(i1 + dd, a, z1)], fill, alpha);
  const dot = (x: number, y: number, ww: number, hh: number, col: string, alpha = 1) => { g.globalAlpha = alpha; g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), ww, hh); g.globalAlpha = 1; };
  const line = (a: Pt, bb: Pt, col: string, wd = 1, alpha = 1) => { g.globalAlpha = alpha; g.strokeStyle = col; g.lineWidth = wd; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(bb[0], bb[1]); g.stroke(); g.globalAlpha = 1; };

  // ① 건물 위에만 칠하기 (source-atop): 층마다 다른 때와 얼룩
  g.save();
  g.globalCompositeOperation = 'source-atop';
  if (floor === 1) {
    // 그을음: 창과 문 위로 번진 검은 연기 자국
    for (const [a, bb, z] of [[i0 + 0.12, i0 + 0.92, 56], [i0 + 1.08, i0 + 1.62, 40]] as const) {
      for (let k = 0; k < 6; k++) qL(a + k * 0.03, bb - k * 0.03, z + k * 3, z + 3 + k * 3, '#000', 0.13);
    }
    for (let k = 0; k < 5; k++) qR(j0 + 0.3 + k * 0.04, j0 + 1.6 - k * 0.04, 48 + k * 3, 51 + k * 3, '#000', 0.12);
    // 아래쪽 재: 회색 가루가 벽 밑동에 앉았다
    qL(i0, i1, 0, 7, '#8a847c', 0.45); qR(j0, j1, 0, 7, '#6a645c', 0.45);
  } else if (floor === 2) {
    // 진흙 자국: 무릎 높이까지 찼다가 빠진 흙탕물 띠 + 흘러내린 물때
    qL(i0, i1, 0, 15, '#3a3a1e', 0.62); qR(j0, j1, 0, 15, '#2e2e18', 0.62);
    qL(i0, i1, 14, 16, '#5a5430', 0.7); qR(j0, j1, 14, 16, '#4a4428', 0.7);
    for (let k = 0; k < 22; k++) {
      const onL = k % 2 === 0, t = r(), len = 8 + r() * 26, z0 = TOP - 4 - r() * 40;
      const [x0, y0] = onL ? P(i0 + 0.05 + t * (w - 0.1), j1, z0) : P(i1, j0 + 0.05 + t * (d - 0.1), z0);
      dot(x0, y0, 1, len, '#2a2a14', 0.35);
    }
    // 이끼: 처마 밑과 모서리에 초록 얼룩
    for (let k = 0; k < 40; k++) {
      const onL = r() < 0.5, t = r(), z = TOP - 2 - r() * 10;
      const [x0, y0] = onL ? P(i0 + t * w, j1, z) : P(i1, j0 + t * d, z);
      dot(x0, y0, 2 + Math.floor(r() * 3), 1 + Math.floor(r() * 2), r() < 0.5 ? '#4a6a2a' : '#5a7a34', 0.7);
    }
  } else if (floor === 5) {
    // 44차 5층 가면의 도시: 분칠한 듯 하얗게 바랜 벽 · 밑동에 번진 먹물
    qL(i0, i1, 0, TOP, '#efe8dc', 0.38); qR(j0, j1, 0, TOP, '#d8d0c4', 0.38);
    qL(i0, i1, 0, 8, '#1a1620', 0.55); qR(j0, j1, 0, 8, '#141018', 0.55);
    for (let k = 0; k < 10; k++) {
      const onL = k % 2 === 0, t = r(), len = 6 + r() * 18, z0 = 10 + r() * 30;
      const [x0, y0] = onL ? P(i0 + 0.05 + t * (w - 0.1), j1, z0) : P(i1, j0 + 0.05 + t * (d - 0.1), z0);
      dot(x0, y0, 1, len, '#1a1620', 0.35);
    }
  } else if (floor === 6) {
    // 59차 6층 거울 미궁: 은박을 입힌 듯 차갑게 번들거리는 벽 · 군데군데 거울판이 박혔다 · 흰 실금
    qL(i0, i1, 0, TOP, '#c8d2e0', 0.3); qR(j0, j1, 0, TOP, '#a8b2c2', 0.3);
    for (let k = 0; k < 5; k++) { const onL = k % 2 === 0, t = 0.1 + r() * 0.7, z = 12 + r() * 50; if (onL) qL(i0 + t * w, i0 + t * w + 0.18, z, z + 14, '#eef4ff', 0.55); else qR(j0 + t * d, j0 + t * d + 0.18, z, z + 14, '#d8e2f0', 0.5); }
    for (let k = 0; k < 6; k++) { const onL = k < 3, t = 0.08 + r() * 0.84, z = 8 + r() * (TOP - 20); let p: Pt = onL ? P(i0 + t * w, j1, z) : P(i1, j0 + t * d, z); for (let s2 = 0; s2 < 6; s2++) { const q: Pt = [p[0] + (r() - 0.5) * 6, p[1] + 2 + r() * 4]; line(p, q, '#f4f8ff', 1, 0.8); p = q; } }
  } else if (floor === 8) {
    // 60차 8층 검은 사냥숲: 젖은 나무처럼 검게 · 지붕 끝에서 흘러내린 검은 이끼 · 밑동 진흙
    qL(i0, i1, 0, TOP, '#1a2410', 0.35); qR(j0, j1, 0, TOP, '#141c0c', 0.35);
    qL(i0, i1, 0, 10, '#2a2014', 0.6); qR(j0, j1, 0, 10, '#201a10', 0.6);
    for (let k = 0; k < 36; k++) { const onL = r() < 0.5, t = r(), z = TOP - 2 - r() * 12; const [x0, y0] = onL ? P(i0 + t * w, j1, z) : P(i1, j0 + t * d, z); dot(x0, y0, 2 + Math.floor(r() * 3), 1 + Math.floor(r() * 4), r() < 0.5 ? '#26381a' : '#3a5226', 0.75); }
  } else if (floor === 9) {
    // 60차 9층 멈춘 시간의 도시: 먼지가 켜켜이 앉아 바랜 벽 · 놋쇠 장식에서 흐른 푸른 녹
    qL(i0, i1, 0, TOP, '#a8a6a0', 0.28); qR(j0, j1, 0, TOP, '#8a8882', 0.28);
    for (let k = 0; k < 10; k++) { const onL = k % 2 === 0, t = r(), len = 8 + r() * 22, z0 = TOP - 4 - r() * 24; const [x0, y0] = onL ? P(i0 + 0.05 + t * (w - 0.1), j1, z0) : P(i1, j0 + 0.05 + t * (d - 0.1), z0); dot(x0, y0, 1, len, '#4a7a6e', 0.5); }
  } else if (floor === 7) {
    // 59차 7층 사슬의 감옥해: 허리까지 찼다 빠진 검은 바닷물 자국 · 녹물 줄기 · 소금 꽃
    qL(i0, i1, 0, 18, '#06090c', 0.6); qR(j0, j1, 0, 18, '#04070a', 0.6);
    qL(i0, i1, 17, 19, '#c8c8c0', 0.5); qR(j0, j1, 17, 19, '#a8a8a0', 0.5);
    for (let k = 0; k < 14; k++) { const onL = k % 2 === 0, t = r(), len = 10 + r() * 30, z0 = TOP - 4 - r() * 30; const [x0, y0] = onL ? P(i0 + 0.05 + t * (w - 0.1), j1, z0) : P(i1, j0 + 0.05 + t * (d - 0.1), z0); dot(x0, y0, 1, len, '#6a3a1e', 0.55); }
  } else if (floor === 10) {
    // 60차 3단계 10층 부패의 궁정: 금박이 썩어 내린 누런 얼룩 · 벽을 타고 번진 곰팡이 꽃 · 밑동에 고인 검은 진물
    qL(i0, i1, 0, TOP, '#5a5a1a', 0.26); qR(j0, j1, 0, TOP, '#4a4a14', 0.26);
    qL(i0, i1, 0, 9, '#1a1408', 0.62); qR(j0, j1, 0, 9, '#140e06', 0.62);
    for (let k = 0; k < 26; k++) { const onL = r() < 0.55, t = r(), z = 6 + r() * (TOP - 14); const [x0, y0] = onL ? P(i0 + t * w, j1, z) : P(i1, j0 + t * d, z); const rr = 1.5 + r() * 3.5; g.globalAlpha = 0.7; g.fillStyle = r() < 0.6 ? '#6a8a2a' : '#a8a03a'; g.beginPath(); g.ellipse(x0, y0, rr, rr * 0.8, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#d8d070'; g.fillRect(Math.round(x0), Math.round(y0 - rr * 0.4), 1, 1); g.globalAlpha = 1; }
    for (let k = 0; k < 12; k++) { const onL = k % 2 === 0, t = r(), len = 6 + r() * 20, z0 = TOP - 6 - r() * 30; const [x0, y0] = onL ? P(i0 + 0.05 + t * (w - 0.1), j1, z0) : P(i1, j0 + 0.05 + t * (d - 0.1), z0); dot(x0, y0, 1, len, '#c8a83a', 0.4); }
  } else if (floor === 11) {
    // 60차 3단계 11층 무명의 서고: 벽을 덮은 벽보와 쪽지(이름 칸이 비었다) · 흘러내린 먹물 · 누렇게 바랜 종이빛
    qL(i0, i1, 0, TOP, '#d8ccb0', 0.2); qR(j0, j1, 0, TOP, '#b8ac90', 0.2);
    for (let k = 0; k < 16; k++) { const onL = k % 2 === 0, t = 0.04 + r() * 0.8, z = 6 + r() * (TOP - 24), ww = 0.12 + r() * 0.14, hh = 7 + r() * 9; const col = r() < 0.5 ? '#e8e0cc' : '#d0c4a4'; if (onL) { qL(i0 + t * w, i0 + t * w + ww, z, z + hh, col, 0.88); qL(i0 + t * w + 0.02, i0 + t * w + ww - 0.02, z + hh - 3, z + hh - 2, '#3a3428', 0.6); } else { qR(j0 + t * d, j0 + t * d + ww, z, z + hh, col, 0.84); qR(j0 + t * d + 0.02, j0 + t * d + ww - 0.02, z + hh - 3, z + hh - 2, '#3a3428', 0.6); } }
    for (let k = 0; k < 10; k++) { const onL = k % 2 === 0, t = r(), len = 10 + r() * 26, z0 = TOP - 4 - r() * 20; const [x0, y0] = onL ? P(i0 + 0.05 + t * (w - 0.1), j1, z0) : P(i1, j0 + 0.05 + t * (d - 0.1), z0); dot(x0, y0, 1, len, '#141220', 0.6); dot(x0, y0 + len, 2, 2, '#141220', 0.6); }
  } else if (floor === 12) {
    // 60차 3단계 12층 왕관 없는 황궁: 벗겨진 금칠 띠 · 갈라진 대리석 결 · 처마 밑 검붉은 그을음
    qL(i0, i1, 0, TOP, '#d8d0c0', 0.22); qR(j0, j1, 0, TOP, '#b8b0a0', 0.22);
    qL(i0, i1, TOP - 10, TOP - 6, '#c8a040', 0.75); qR(j0, j1, TOP - 10, TOP - 6, '#a88830', 0.75);
    qL(i0, i1, 0, 5, '#c8a040', 0.6); qR(j0, j1, 0, 5, '#a88830', 0.6);
    for (let k = 0; k < 8; k++) { const onL = k < 4, t = 0.08 + r() * 0.84, z = 10 + r() * (TOP - 26); let p: Pt = onL ? P(i0 + t * w, j1, z) : P(i1, j0 + t * d, z); for (let s2 = 0; s2 < 7; s2++) { const q: Pt = [p[0] + (r() - 0.5) * 7, p[1] + 1 + r() * 4]; line(p, q, '#6a6258', 1, 0.7); p = q; } }
    for (let k = 0; k < 14; k++) { const onL = r() < 0.5, t = r(), z = TOP - 10 + r() * 3; const [x0, y0] = onL ? P(i0 + t * w, j1, z) : P(i1, j0 + t * d, z); dot(x0, y0, 2, 1, '#5a3a14', 0.8); }
    for (let k = 0; k < 6; k++) qL(i0 + 0.1 + k * 0.03, i1 - 0.1 - k * 0.03, TOP - 20 + k * 2, TOP - 18 + k * 2, '#2a0a0a', 0.12);
  } else if (floor === 13) {
    // 60차 3단계 13층 심연의 옥좌: 빛을 먹은 듯 검게 꺼진 벽 · 보랏빛이 새는 금 · 벽에 박힌 작은 별 부스러기
    qL(i0, i1, 0, TOP, '#0a0814', 0.5); qR(j0, j1, 0, TOP, '#06040e', 0.55);
    for (let k = 0; k < 9; k++) { const onL = k < 5, t = 0.08 + r() * 0.84, z = 6 + r() * (TOP - 20); let p: Pt = onL ? P(i0 + t * w, j1, z) : P(i1, j0 + t * d, z); for (let s2 = 0; s2 < 8; s2++) { const q: Pt = [p[0] + (r() - 0.5) * 6, p[1] + 2 + r() * 4]; line(p, q, s2 % 3 === 0 ? '#c8a8ff' : '#7a4aff', 1, 0.9); p = q; } }
    for (let k = 0; k < 22; k++) { const onL = r() < 0.5, t = r(), z = 4 + r() * (TOP - 8); const [x0, y0] = onL ? P(i0 + t * w, j1, z) : P(i1, j0 + t * d, z); dot(x0, y0, 1, 1, r() < 0.3 ? '#ffffff' : '#b8c0ff', 0.85); }
  } else if (floor >= 4) {
    // 29차 4층 비명의 용광로: 쇳가루 그을음 띠 + 벽 틈으로 새는 쇳물빛 실금
    qL(i0, i1, 0, 12, '#1a1210', 0.7); qR(j0, j1, 0, 12, '#140e0c', 0.7);
    for (let k = 0; k < 6; k++) { qL(i0 + 0.1 + k * 0.03, i1 - 0.1 - k * 0.03, 58 + k * 3, 61 + k * 3, '#000', 0.14); qR(j0 + 0.2, j1 - 0.2, 50 + k * 3, 53 + k * 3, '#000', 0.13); }
    for (let k = 0; k < 9; k++) {
      const onL = k < 5, t = 0.08 + r() * 0.84, z = 6 + r() * (TOP - 24);
      let p: Pt = onL ? P(i0 + t * w, j1, z) : P(i1, j0 + t * d, z);
      for (let s2 = 0; s2 < 7; s2++) { const q: Pt = [p[0] + (r() - 0.5) * 5, p[1] + 2 + r() * 4]; line(p, q, s2 % 3 === 0 ? '#ffb24a' : '#ff6a1a', 1, 0.9); p = q; }
    }
  } else {
    // 금 간 회벽: 검은 실금과 떨어져 나간 회칠 (속의 붉은 벽돌)
    for (const [a, bb, z0, z1, onL] of [[i0 + 0.05, i0 + 0.5, 64, 86, true], [i1 - 0.5, i1 - 0.1, 70, 90, true], [j0 + 0.1, j0 + 0.6, 56, 80, false], [j1 - 0.6, j1 - 0.15, 6, 30, false]] as const) {
      const x = a + r() * (bb - a), z = z0 + r() * (z1 - z0), ww = 0.12 + r() * 0.12, hh = 5 + r() * 6;
      if (onL) { qL(x, x + ww, z, z + hh, '#6a2a1e', 0.9); qL(x, x + ww, z + hh - 1, z + hh, '#2a1410', 0.8); }
      else { qR(x, x + ww, z, z + hh, '#5a2418', 0.9); qR(x, x + ww, z + hh - 1, z + hh, '#2a1410', 0.8); }
    }
    for (let k = 0; k < 7; k++) {
      const onL = k < 4, t = 0.08 + r() * 0.84, z = 8 + r() * (TOP - 20);
      let p: Pt = onL ? P(i0 + t * w, j1, z) : P(i1, j0 + t * d, z);
      for (let s = 0; s < 6; s++) { const q: Pt = [p[0] + (r() - 0.5) * 5, p[1] + 2 + r() * 4]; line(p, q, '#140808', 1, 0.75); p = q; }
    }
    // 핏자국: 벽 밑동에 튀고 흘러내린 자국
    for (let k = 0; k < 9; k++) {
      const onL = r() < 0.6, t = r(), z = 1 + r() * 16;
      const [x0, y0] = onL ? P(i0 + t * w, j1, z) : P(i1, j0 + t * d, z);
      dot(x0, y0, 2 + Math.floor(r() * 4), 2, '#5a0606', 0.8); dot(x0 + 1, y0 + 2, 1, 2 + Math.floor(r() * 5), '#4a0404', 0.75);
    }
  }
  // 층이 깊을수록 전체가 어둡고 칙칙하다
  g.fillStyle = floor === 1 ? 'rgba(30,20,16,0.12)' : floor === 2 ? 'rgba(20,26,10,0.22)' : floor === 5 ? 'rgba(24,20,30,0.14)' : floor === 6 ? 'rgba(30,36,50,0.12)' : floor === 7 ? 'rgba(6,10,14,0.3)' : floor === 8 ? 'rgba(6,12,4,0.34)' : floor === 9 ? 'rgba(30,30,34,0.16)' : floor === 10 ? 'rgba(20,20,4,0.3)' : floor === 11 ? 'rgba(30,26,18,0.14)' : floor === 12 ? 'rgba(24,10,14,0.2)' : floor === 13 ? 'rgba(6,4,14,0.42)' : floor >= 4 ? 'rgba(34,14,6,0.3)' : 'rgba(40,8,6,0.28)';
  g.fillRect(0, 0, W, H);
  g.restore();
  // 빛바랜 색: 층이 깊을수록 색이 빠지고 그 층의 빛(재·늪·피)으로 물든다
  {
    const [sat, tr, tg, tb, dim] = floor === 1 ? [0.5, 1.05, 0.95, 0.88, 0.86] : floor === 2 ? [0.35, 0.92, 1.0, 0.72, 0.74] : floor === 5 ? [0.25, 1.02, 1.0, 1.02, 0.95] : floor === 6 ? [0.3, 0.95, 1.0, 1.08, 0.92] : floor === 7 ? [0.25, 0.9, 0.98, 1.0, 0.7] : floor === 8 ? [0.3, 0.9, 1.0, 0.78, 0.66] : floor === 9 ? [0.16, 1.0, 1.0, 1.03, 0.88] : floor === 10 ? [0.3, 1.0, 1.02, 0.7, 0.7] : floor === 11 ? [0.2, 1.04, 1.0, 0.9, 0.9] : floor === 12 ? [0.32, 1.06, 0.94, 0.92, 0.8] : floor === 13 ? [0.22, 0.9, 0.86, 1.14, 0.56] : floor >= 4 ? [0.3, 1.1, 0.86, 0.72, 0.68] : [0.4, 1.12, 0.78, 0.7, 0.72];
    const im = g.getImageData(0, 0, W, H), D = im.data;
    for (let k = 0; k < D.length; k += 4) {
      if (!D[k + 3]) continue;
      const lum = D[k] * 0.3 + D[k + 1] * 0.59 + D[k + 2] * 0.11;
      const hot = Math.max(D[k], D[k + 1], D[k + 2]) > 200 && D[k] > D[k + 2] + 40; // 창의 불빛은 남긴다
      const s2 = hot ? 0.85 : sat, dm = hot ? 1 : dim;
      D[k] = Math.min(255, (lum + (D[k] - lum) * s2) * tr * dm);
      D[k + 1] = Math.min(255, (lum + (D[k + 1] - lum) * s2) * tg * dm);
      D[k + 2] = Math.min(255, (lum + (D[k + 2] - lum) * s2) * tb * dm);
    }
    g.putImageData(im, 0, 0);
  }

  // ② 덧붙인 것들 (건물 밖으로 나와도 되는 것)
  if (floor === 1) {
    // 벽 밑동의 재 더미
    for (let k = 0; k < 7; k++) {
      const onL = k < 4, t = r();
      const [x0, y0] = onL ? P(i0 + 0.1 + t * (w - 0.2), j1 + 0.06, 0) : P(i1 + 0.06, j0 + 0.1 + t * (d - 0.2), 0);
      const rw = 5 + r() * 6;
      g.fillStyle = '#7a746c'; g.beginPath(); g.ellipse(x0, y0, rw, rw * 0.42, 0, Math.PI, 0); g.fill();
      g.fillStyle = '#9a948a'; g.beginPath(); g.ellipse(x0 - 1, y0 - 1, rw * 0.6, rw * 0.22, 0, Math.PI, 0); g.fill();
    }
    // 그을린 차양 끝 (검게 탄 물결)
    for (let k = 0; k < 9; k++) { const [x0, y0] = P(i0 + 0.08 + k * 0.1, j1 + 0.27, G - 13); dot(x0, y0, 3, 2, '#1a1410', 0.8); }
    // 문 옆 쇠사슬 등불 (붉은 불씨)
    const [lx, ly] = P(i0 + w / 2 + 0.72, j1 + 0.12, 46);
    for (let k = 0; k < 4; k++) dot(lx, ly - 10 + k * 2.5, 1, 2, '#3a3632');
    dot(lx - 2, ly, 5, 6, '#2a2420'); dot(lx - 1, ly + 1, 3, 4, '#ff7a2a'); dot(lx, ly + 2, 1, 2, '#ffd08a');
  } else if (floor === 2) {
    // 위층 오른쪽 좁은 창: 판자 두 장을 엇대어 못질
    for (const [z0, z1] of [[G + 10, G + 16], [G + 20, G + 25]] as const) poly([P(i1 + 0.03, j0 + 0.6, z0), P(i1 + 0.03, j0 + 1.36, z1), P(i1 + 0.03, j0 + 1.36, z1 + 4), P(i1 + 0.03, j0 + 0.6, z0 + 4)], '#5a4a30');
    // 지붕 구멍 둘 (썩어 내려앉음)
    for (const [x, y] of [[i0 + 0.5, jm + 0.35], [i0 + 1.5, jm + 0.6]] as const) { const [hx, hy] = P(x, y, TOP + 26 - (y - jm) * 26); g.fillStyle = '#100c08'; g.beginPath(); g.ellipse(hx, hy, 4, 2.2, 0.4, 0, Math.PI * 2); g.fill(); dot(hx - 3, hy - 2, 2, 1, '#4a3a24'); }
    // 처마에서 늘어진 이끼 가닥
    for (let k = 0; k < 10; k++) { const [x0, y0] = P(i0 + 0.05 + k * 0.19, j1 + 0.12, TOP - 2); dot(x0, y0, 1, 3 + Math.floor(r() * 7), '#3e5a24', 0.85); }
    // 벽에 기댄 갈대 다발과 진흙 웅덩이
    for (let k = 0; k < 2; k++) {
      const [x0, y0] = P(i1 + 0.05, j0 + 0.25 + k * 1.2, 0);
      for (let s = 0; s < 6; s++) line([x0 + s - 3, y0], [x0 + s * 1.6 - 1, y0 - 20 - r() * 8], s % 2 ? '#8a8a4a' : '#6a6a34', 1);
    }
    g.fillStyle = 'rgba(40,38,20,0.75)'; { const [x0, y0] = P(i0 + 0.7, j1 + 0.25, 0); g.beginPath(); g.ellipse(x0, y0, 14, 4, 0, 0, Math.PI * 2); g.fill(); }
  } else if (floor === 5) {
    // 44차 5층: 벽마다 걸린 가면들 (웃는 것 · 우는 것 · 금빛 · 붉은 것) · 문 옆 흰 종이 등불 (그린 웃음)
    const masks: [number, number, boolean][] = [[i0 + 0.3, 62, true], [i0 + 1.0, 70, true], [i0 + 1.65, 58, true], [j0 + 0.4, 66, false], [j0 + 1.2, 74, false], [j0 + 1.7, 52, false]];
    masks.forEach(([x, z, onL], k) => {
      const [mx, my] = onL ? P(x, j1 + 0.02, z) : P(i1 + 0.02, x, z);
      const col = ['#f2eee6', '#d8b048', '#f2eee6', '#a82a3a', '#f2eee6', '#d8b048'][k];
      g.fillStyle = col; g.beginPath(); g.ellipse(mx, my, 3.4, 4.2, 0, 0, Math.PI * 2); g.fill();
      dot(mx - 2, my - 1, 1, 1, '#141014'); dot(mx + 1, my - 1, 1, 1, '#141014');
      if (k % 2) { dot(mx - 1, my + 2, 3, 1, '#141014'); } else { dot(mx - 2, my + 1, 1, 1, '#141014'); dot(mx - 1, my + 2, 3, 1, '#141014'); dot(mx + 2, my + 1, 1, 1, '#141014'); }
    });
    const [lx, ly] = P(i0 + w / 2 + 0.72, j1 + 0.12, 46);
    for (let k = 0; k < 4; k++) dot(lx, ly - 10 + k * 2.5, 1, 2, '#3a3632');
    g.fillStyle = '#f4f0e6'; g.beginPath(); g.ellipse(lx + 0.5, ly + 4, 4.5, 5.5, 0, 0, Math.PI * 2); g.fill();
    dot(lx - 2, ly + 3, 1, 1, '#141014'); dot(lx + 2, ly + 3, 1, 1, '#141014'); dot(lx - 1, ly + 6, 3, 1, '#a82a3a');
  } else if (floor === 6) {
    // 59차 6층: 벽에 걸린 작은 손거울들 (몇 개는 깨졌다) · 문 옆 거울 등불
    const ms: [number, number, boolean][] = [[i0 + 0.3, 60, true], [i0 + 1.05, 72, true], [i0 + 1.7, 56, true], [j0 + 0.5, 64, false], [j0 + 1.4, 70, false]];
    ms.forEach(([x, z, onL], k) => {
      const [mx, my] = onL ? P(x, j1 + 0.02, z) : P(i1 + 0.02, x, z);
      g.fillStyle = '#5a5e66'; g.beginPath(); g.ellipse(mx, my, 4.2, 5.2, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#c8d2e0'; g.beginPath(); g.ellipse(mx, my, 3.2, 4.2, 0, 0, Math.PI * 2); g.fill();
      dot(mx - 2, my - 2, 1, 2, '#ffffff');
      if (k % 2) line([mx - 2, my - 2], [mx + 2, my + 3], '#3a4250', 1, 0.9);
    });
    const [lx, ly] = P(i0 + w / 2 + 0.72, j1 + 0.12, 46);
    for (let k = 0; k < 4; k++) dot(lx, ly - 10 + k * 2.5, 1, 2, '#3a3e46');
    g.fillStyle = '#e8f0ff'; g.beginPath(); g.ellipse(lx + 0.5, ly + 4, 4, 5, 0, 0, Math.PI * 2); g.fill();
  } else if (floor === 8) {
    // 60차 8층: 처마에 걸린 짐승 가죽 · 문 위 사슴뿔 · 문 옆 등불 대신 썩은 나무 그루터기에 핀 빛버섯
    { const [x0, y0] = P(i0 + 0.5, j1 + 0.08, TOP - 4); line([x0, y0], [x0 - 9, y0 - 12], '#c8bca0', 2); line([x0, y0], [x0 + 9, y0 - 12], '#c8bca0', 2); line([x0 - 6, y0 - 8], [x0 - 11, y0 - 9], '#ddd2b6', 1.5); line([x0 + 6, y0 - 8], [x0 + 11, y0 - 9], '#ddd2b6', 1.5); dot(x0 - 3, y0 - 2, 6, 4, '#ddd2b6'); }
    for (const x of [i0 + 1.1, i0 + 1.6]) { const [hx, hy] = P(x, j1 + 0.1, TOP - 6); dot(hx, hy, 1, 4, '#8a7a5a'); g.fillStyle = '#4a3020'; g.beginPath(); g.moveTo(hx - 4, hy + 4); g.lineTo(hx + 5, hy + 4); g.lineTo(hx + 6, hy + 18); g.lineTo(hx, hy + 14); g.lineTo(hx - 5, hy + 18); g.closePath(); g.fill(); }
    { const [sx, sy] = P(i1 + 0.3, j1 + 0.3, 0); dot(sx - 4, sy - 8, 8, 8, '#2a2016'); for (let k = 0; k < 4; k++) { g.globalAlpha = 0.9; g.fillStyle = '#9aff7a'; g.beginPath(); g.ellipse(sx - 4 + k * 3, sy - 9 - (k % 2) * 2, 2.2, 1.2, 0, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; } }
  } else if (floor === 9) {
    // 60차 9층: 처마 밑에 멈춘 작은 벽시계 · 바닥에서 떠오르다 멈춘 먼지 · 문 옆 가로등의 빛도 굳어 있다
    { const [cx, cy] = P(i0 + w / 2, j1 + 0.04, TOP - 14); g.fillStyle = '#8a7240'; g.beginPath(); g.ellipse(cx, cy, 6, 7, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#e8e2d0'; g.beginPath(); g.ellipse(cx, cy, 4.5, 5.5, 0, 0, Math.PI * 2); g.fill(); line([cx, cy], [cx + 2, cy - 3], '#1a1a1c', 1.5); line([cx, cy], [cx - 3, cy + 2], '#1a1a1c', 1); }
    for (let k = 0; k < 18; k++) { const [x0, y0] = P(i0 + r() * w, j1 + 0.2 + r() * 0.6, 4 + r() * 30); dot(x0, y0, 1, 1, '#c8c4b8', 0.7); }
  } else if (floor === 7) {
    // 59차 7층: 처마에 늘어진 녹슨 사슬 · 진열창을 가로지른 쇠창살 · 문고리에 걸린 큰 자물통
    for (let k = 0; k < 6; k++) { const [x0, y0] = P(i0 + 0.15 + k * 0.33, j1 + 0.12, TOP - 2); for (let c2 = 0; c2 < 4 + (k % 3); c2++) dot(x0, y0 + c2 * 3, 2, 2, c2 % 2 ? '#5a3a24' : '#3a3e42'); }
    for (const x of [i0 + 0.22, i0 + 0.38, i0 + 0.54, i0 + 0.7]) { const [a0, b0] = P(x, j1 + 0.04, 14), [a1, b1] = P(x, j1 + 0.04, 44); line([a0, b0], [a1, b1], '#2a2e32', 2, 1); }
    { const [kx, ky] = P(i0 + w / 2 + 0.3, j1 + 0.06, 18); dot(kx - 3, ky - 3, 6, 6, '#7a6a3a'); dot(kx - 2, ky - 6, 4, 3, '#4a4e54'); dot(kx, ky - 1, 1, 2, '#141210'); }
    g.globalAlpha = 0.5; g.fillStyle = '#0a1014'; { const [x0, y0] = P(i0 + 1.2, j1 + 0.4, 0); g.beginPath(); g.ellipse(x0, y0, 16, 5, 0, 0, Math.PI * 2); g.fill(); } g.globalAlpha = 1;
  } else if (floor === 10) {
    // 60차 3단계 10층: 처마에 걸친 얼룩진 연회 식탁보 · 문 옆에 터질 듯한 잡동사니 자루 · 위에서 맴도는 파리 떼 · 녹아 흘러내린 초
    { const pts: Pt[] = []; for (let k = 0; k <= 10; k++) pts.push(P(i0 + 0.05 + k * 0.19, j1 + 0.16, TOP - 4)); for (let k = 10; k >= 0; k--) { const [x, y] = P(i0 + 0.05 + k * 0.19, j1 + 0.16, TOP - 4); pts.push([x, y + 7 + (k % 2) * 4]); } poly(pts, '#c8b890', 0.92); for (let k = 0; k < 7; k++) { const [x0, y0] = P(i0 + 0.2 + k * 0.25, j1 + 0.16, TOP - 8); dot(x0, y0, 3, 2, r() < 0.5 ? '#6a2a1a' : '#5a6a2a', 0.8); } }
    { const [sx, sy] = P(i1 + 0.32, j1 + 0.3, 0); g.fillStyle = '#5a4a2a'; g.beginPath(); g.ellipse(sx, sy - 9, 9, 10, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#7a6a3a'; g.beginPath(); g.ellipse(sx - 2, sy - 12, 5, 5, 0, 0, Math.PI * 2); g.fill(); dot(sx - 2, sy - 20, 4, 3, '#3a2e1a'); line([sx + 3, sy - 14], [sx + 9, sy - 20], '#8a8a90', 1.5); dot(sx + 8, sy - 22, 3, 3, '#8a8a90'); }
    for (let k = 0; k < 14; k++) { const [x0, y0] = P(i0 + 0.3 + r() * 1.4, j1 + 0.3 + r() * 0.3, 20 + r() * 26); dot(x0, y0, 1, 1, '#0a0806'); }
    { const [cx, cy] = P(i0 + w / 2 + 0.72, j1 + 0.12, 40); dot(cx - 1, cy - 6, 3, 9, '#e8dcb0'); dot(cx - 2, cy + 2, 5, 2, '#d8cca0'); dot(cx, cy - 9, 1, 3, '#ffb04a'); dot(cx, cy - 10, 1, 1, '#fff0a0'); dot(cx + 1, cy - 2, 1, 5, '#e8dcb0'); }
  } else if (floor === 11) {
    // 60차 3단계 11층: 문 옆에 쌓인 책 더미 · 처마에서 나부끼는 종이 쪽지 · 간판 대신 꽂힌 큰 깃펜
    { const [bx, by] = P(i0 + 0.3, j1 + 0.3, 0); for (let k = 0; k < 6; k++) { const col = ['#5a2a1a', '#2a3a5a', '#4a4a2a', '#6a1a2a', '#2a2a2a', '#5a4a2a'][k]; dot(bx - 7 + (k % 2), by - 3 - k * 3, 14 - (k % 3), 3, col); dot(bx - 6 + (k % 2), by - 3 - k * 3, 12 - (k % 3), 1, '#e8e0cc', 0.6); } }
    for (let k = 0; k < 9; k++) { const [x0, y0] = P(i0 + 0.1 + k * 0.22, j1 + 0.14, TOP - 4); const hh = 4 + Math.floor(r() * 6); dot(x0, y0, 1, 2, '#3a3428'); poly([[x0 - 2, y0 + 2], [x0 + 3, y0 + 2], [x0 + 3 + (k % 2), y0 + 2 + hh], [x0 - 2 + (k % 2), y0 + 2 + hh]], '#efe8d6', 0.95); }
    { const [qx, qy] = P(i0 + w / 2 + 0.72, j1 + 0.08, 52); line([qx, qy + 8], [qx + 8, qy - 16], '#e8e0cc', 3); line([qx + 2, qy + 2], [qx + 10, qy - 14], '#c8c0ac', 1); dot(qx - 1, qy + 7, 2, 3, '#141220'); }
  } else if (floor === 12) {
    // 60차 3단계 12층: 처마에서 늘어진 찢긴 깃발 셋(망한 나라들) · 문 위에 비스듬히 걸린 금 왕관 간판 · 문 앞 바랜 붉은 융단
    const flag = (x: number, col: string, k: number) => { const [fx, fy] = P(x, j1 + 0.1, TOP - 4); poly([[fx - 3, fy], [fx + 4, fy], [fx + 4, fy + 14 + k], [fx + 1, fy + 10 + k], [fx - 3, fy + 15 + k]], col); dot(fx - 1, fy + 3, 3, 3, '#c8a040'); line([fx - 4, fy], [fx + 5, fy], '#5a4a2a', 1.5); };
    flag(i0 + 0.3, '#4a2a6a', 2); flag(i0 + 1.0, '#8a1a1a', 0); flag(i0 + 1.7, '#1e2a5a', 4);
    { const [cx, cy] = P(i0 + w / 2, j1 + 0.06, G + 6); g.save(); g.translate(cx, cy); g.rotate(-0.22); g.fillStyle = '#c8a040'; g.beginPath(); g.moveTo(-8, 4); g.lineTo(-8, -3); g.lineTo(-4, 1); g.lineTo(0, -6); g.lineTo(4, 1); g.lineTo(8, -3); g.lineTo(8, 4); g.closePath(); g.fill(); g.fillStyle = '#f2d27a'; g.fillRect(-8, 3, 16, 2); g.fillStyle = '#a82030'; g.fillRect(-1, 0, 2, 2); g.restore(); }
    g.globalAlpha = 0.85; poly([P(i0 + w / 2 - 0.25, j1 + 0.02, 0), P(i0 + w / 2 + 0.25, j1 + 0.02, 0), P(i0 + w / 2 + 0.3, j1 + 0.9, 0), P(i0 + w / 2 - 0.2, j1 + 0.9, 0)], '#6a1a22'); g.globalAlpha = 1;
    { const [x0, y0] = P(i0 + w / 2 - 0.2, j1 + 0.5, 0); dot(x0, y0, 8, 1, '#c8a040', 0.7); }
  } else if (floor === 13) {
    // 60차 3단계 13층: 지붕 모서리가 부서져 떠오른 돌조각들 · 그 주위의 별빛 · 문 옆 보랏빛 등롱 · 발밑으로 흘러내리는 어둠
    for (let k = 0; k < 7; k++) { const [x0, y0] = P(i0 + r() * w, j1 - r() * d * 0.4, TOP + 30 + r() * 22); const ww = 3 + r() * 5; poly([[x0 - ww, y0], [x0, y0 - ww * 0.6], [x0 + ww, y0], [x0 + ww * 0.3, y0 + ww * 0.7]], '#2a2438'); dot(x0 - ww * 0.6, y0 - 1, Math.max(1, ww - 1), 1, '#5a4a7a'); }
    for (let k = 0; k < 16; k++) { const [x0, y0] = P(i0 + r() * w, j0 + r() * d, TOP + 10 + r() * 50); dot(x0, y0, 1, 1, r() < 0.4 ? '#ffffff' : '#a8b0ff', 0.9); }
    { const [lx, ly] = P(i0 + w / 2 + 0.72, j1 + 0.12, 46); for (let k = 0; k < 4; k++) dot(lx, ly - 10 + k * 2.5, 1, 2, '#2a2438'); g.globalAlpha = 0.35; g.fillStyle = '#7a4aff'; g.beginPath(); g.ellipse(lx + 0.5, ly + 4, 9, 8, 0, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; dot(lx - 2, ly, 5, 7, '#1a1426'); dot(lx - 1, ly + 1, 3, 5, '#9a6aff'); dot(lx, ly + 2, 1, 2, '#e8d8ff'); }
    g.globalAlpha = 0.55; g.fillStyle = '#04020a'; { const [x0, y0] = P(i0 + 1.0, j1 + 0.45, 0); g.beginPath(); g.ellipse(x0, y0, 22, 6, 0, 0, Math.PI * 2); g.fill(); } g.globalAlpha = 1;
  } else if (floor >= 4) {
    // 29차 4층: 문 옆에 식어 가는 쇳물 찌꺼기 더미 · 처마에 늘어진 쇠사슬 · 진열창 위 쇠판
    for (const [x, y] of [[i0 + 0.35, j1 + 0.25], [i1 + 0.22, j0 + 0.5]] as const) {
      const [x0, y0] = P(x, y, 0);
      g.fillStyle = '#2a201c'; g.beginPath(); g.ellipse(x0, y0, 9, 3.6, 0, Math.PI, 0); g.fill();
      dot(x0 - 4, y0 - 3, 3, 1, '#ff7a2a'); dot(x0 + 1, y0 - 2, 2, 1, '#ffb24a'); dot(x0 + 4, y0 - 1, 2, 1, '#c8401a');
    }
    for (let k = 0; k < 6; k++) { const [x0, y0] = P(i0 + 0.15 + k * 0.33, j1 + 0.12, TOP - 2); for (let c2 = 0; c2 < 3 + (k % 3); c2++) dot(x0, y0 + c2 * 3, 2, 2, c2 % 2 ? '#3a3430' : '#5a524a'); }
    poly([P(i0 + 0.14, j1 + 0.04, 40), P(i0 + 0.86, j1 + 0.04, 40), P(i0 + 0.86, j1 + 0.04, 46), P(i0 + 0.14, j1 + 0.04, 46)], '#3a3632');
    for (const x of [i0 + 0.2, i0 + 0.5, i0 + 0.8]) { const [nx, ny] = P(x, j1 + 0.05, 43); dot(nx, ny, 1, 1, '#8a8278'); }
    g.globalAlpha = 0.35; g.fillStyle = '#ff6a1a'; { const [x0, y0] = P(i0 + 1.35, j1 + 0.35, 0); g.beginPath(); g.ellipse(x0, y0, 12, 4, 0, 0, Math.PI * 2); g.fill(); } g.globalAlpha = 1;
  } else {
    // 진열창을 판자 엇대어 막았다
    for (const [za, zb] of [[12, 44], [44, 14]] as const) poly([P(i0 + 0.16, j1 + 0.04, za), P(i0 + 0.84, j1 + 0.04, zb), P(i0 + 0.84, j1 + 0.04, zb + 5), P(i0 + 0.16, j1 + 0.04, za + 5)], '#4a3424');
    for (const x of [i0 + 0.2, i0 + 0.8]) { const [nx, ny] = P(x, j1 + 0.05, 30); dot(nx, ny, 1, 1, '#c9a23e'); }
    // 붉은 봉랍 낙인 (빚 문서처럼 벽에 찍힌 인장)
    for (const [x, z, onL] of [[i0 + 1.75, 30, true], [j0 + 0.2, 70, false], [j0 + 1.75, 22, false]] as const) {
      const [sx, sy] = onL ? P(x, j1 + 0.01, z) : P(i1 + 0.01, x, z);
      g.fillStyle = '#a8160e'; g.beginPath(); g.ellipse(sx, sy, 3.2, 2.6, 0, 0, Math.PI * 2); g.fill();
      dot(sx - 1, sy - 1, 2, 1, '#e84a2a'); dot(sx, sy + 2, 1, 3, '#a8160e');
    }
    // 처마와 차양 끝에 매단 붉은 종이 등롱 (안에 불)
    const lantern = (x: number, y: number) => {
      dot(x, y - 6, 1, 6, '#2a1410');
      g.globalAlpha = 0.28; g.fillStyle = '#ff5a2a'; g.beginPath(); g.ellipse(x, y + 4, 9, 7, 0, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
      dot(x - 3, y, 7, 8, '#c8180e'); dot(x - 2, y - 1, 5, 10, '#c8180e'); dot(x - 1, y + 1, 3, 6, '#ff6a3a'); dot(x, y + 2, 1, 3, '#ffd08a');
      dot(x - 2, y - 2, 5, 1, '#2a1410'); dot(x - 2, y + 9, 5, 1, '#2a1410'); dot(x, y + 10, 1, 3, '#e0b437');
    };
    for (const x of [i0 + 0.15, i0 + 1.0, i0 + 1.85]) { const [lx, ly] = P(x, j1 + 0.14, TOP - 6); lantern(lx, ly); }
    { const [lx, ly] = P(i0 + 0.5, j1 + 0.3, G - 22); lantern(lx, ly); }
    for (const y of [j0 + 0.4, j0 + 1.5]) { const [lx, ly] = P(i1 + 0.14, y, TOP - 6); lantern(lx, ly); }
    // 문 앞 핏물 웅덩이
    g.fillStyle = 'rgba(70,4,4,0.8)'; { const [x0, y0] = P(i0 + 1.35, j1 + 0.35, 0); g.beginPath(); g.ellipse(x0, y0, 10, 3.5, 0, 0, Math.PI * 2); g.fill(); }
  }
  void COSMIC_TOP;
  return base;
}
