// 200차 새 가구: 욕조 · 유리 진열장 · 신발 진열대 · CENTRAUM 벽 · 임대 안내판 · 약도 판 · 이삿짐 상자
// 같은 등각 좌표계(P(i, j, z)) — 보는 사람은 +i(오른쪽 아래) · +j(왼쪽 아래) 면을 본다 (furn120.ts 와 같다)
import type { FCtx } from './furn120.ts';

type Pt = [number, number];
/** 가구가 h보다 위로 그리는 높이 (캔버스 여유) */
export const EXTRA200: Record<string, number> = { tub: 10, glasscase: 6, shoerack: 6, centraumwall: 8, leaseboard: 14, citymapboard: 6, movebox: 10 };

export function drawFurn200(kind: string, c: FCtx): boolean {
  const { g, P, poly, box, B3, i, j, i1, j1, h, v, night } = c;
  const quadY = (yy: number, x0: number, x2: number, z0: number, z1: number, col: string, a = 1) => poly([P(x0, yy, z0), P(x2, yy, z0), P(x2, yy, z1), P(x0, yy, z1)], col, a);
  const quadX = (xx: number, y0: number, y2: number, z0: number, z1: number, col: string, a = 1) => poly([P(xx, y0, z0), P(xx, y2, z0), P(xx, y2, z1), P(xx, y0, z1)], col, a);
  const top = (x0: number, y0: number, x2: number, y2: number, z: number, col: string, a = 1) => poly([P(x0, y0, z), P(x2, y0, z), P(x2, y2, z), P(x0, y2, z)], col, a);
  const glow = (x: number, y: number, z: number, r: number, col: string, a: number) => {
    const [gx, gy] = P(x, y, z); const gr = g.createRadialGradient(gx, gy, 0.5, gx, gy, r);
    gr.addColorStop(0, col.replace('A', String(a))); gr.addColorStop(1, col.replace('A', '0'));
    g.fillStyle = gr; g.beginPath(); g.arc(gx, gy, r, 0, Math.PI * 2); g.fill();
  };
  /** y = yy 판(+j 를 본다)에 글씨 — 판이 비스듬하니 글씨도 같이 기울인다 */
  const textY = (yy: number, x: number, z: number, s: string, font: string, col: string, align: CanvasTextAlign = 'center', spacing = 0) => {
    const [tx, ty] = P(x, yy, z); g.save(); g.translate(tx, ty); g.transform(1, 0.5, 0, 1, 0, 0);
    g.fillStyle = col; g.font = font; g.textAlign = align; g.textBaseline = 'middle';
    if (spacing) { const ws = [...s].map((ch) => g.measureText(ch).width), tw = ws.reduce((a, b) => a + b, 0) + spacing * (s.length - 1); let px = align === 'center' ? -tw / 2 : 0; g.textAlign = 'left'; [...s].forEach((ch, k) => { g.fillText(ch, px, 0); px += ws[k] + spacing; }); }
    else g.fillText(s, 0, 0);
    g.restore();
  };
  switch (kind) {
    case 'tub': { // 흰 법랑 욕조: 둥근 테 · 안의 물 · 수도꼭지 (발 쪽 · +i 끝)
      box(i + 0.05, j + 0.08, i1 - 0.05, j1 - 0.08, 0, h, '#fbfbf8', '#e8e6e0', '#d4d2cc');
      top(i + 0.16, j + 0.2, i1 - 0.16, j1 - 0.2, h - 0.5, '#d8dcdc');
      top(i + 0.2, j + 0.24, i1 - 0.2, j1 - 0.24, h - 3, night ? '#6a9ab8' : '#9ed2ea', 0.9);
      top(i + 0.3, j + 0.3, i + 0.9, j + 0.42, h - 2.8, '#ffffff', 0.5); // 물빛 반짝
      B3(i1 - 0.22, j + 0.44, i1 - 0.14, j + 0.56, h, h + 7, '#c8ccd0'); B3(i1 - 0.36, j + 0.46, i1 - 0.18, j + 0.54, h + 5, h + 7, '#d8dce0');
      return true;
    }
    case 'glasscase': { // 유리 진열장: 짙은 나무 받침 · 유리 상자 · 안의 반지 · 시계 · 목걸이 · 위의 작은 불빛
      const x0 = i + 0.06, x2 = i1 - 0.06, y0 = j + 0.12, y2 = j1 - 0.12, zb = 13;
      box(x0, y0, x2, y2, 0, zb, '#4a3428', '#3a281e', '#2e1e16');
      quadY(y2, x0 + 0.05, x2 - 0.05, 3, 4, '#c9a23e');
      top(x0 + 0.04, y0 + 0.04, x2 - 0.04, y2 - 0.04, zb, '#2a1e2e');
      for (let k = 0; k < 6; k++) { const [a, b] = P(x0 + 0.25 + (k % 3) * ((x2 - x0 - 0.4) / 2), y0 + 0.25 + Math.floor(k / 3) * 0.32, zb + 0.5); const X = Math.round(a), Y = Math.round(b);
        if (k % 3 === 0) { g.strokeStyle = k ? '#e8c860' : '#d8dce0'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(X, Y - 1, 2.2, 1.4, 0, 0, Math.PI * 2); g.stroke(); g.fillStyle = k ? '#ff6a8a' : '#9ad8ff'; g.fillRect(X - 1, Y - 3, 2, 2); }
        else if (k % 3 === 1) { g.fillStyle = '#c9a23e'; g.fillRect(X - 2, Y - 1, 4, 2); g.fillStyle = '#f4f0e4'; g.beginPath(); g.arc(X, Y - 1, 1.6, 0, Math.PI * 2); g.fill(); }
        else { g.strokeStyle = '#e8d08a'; g.lineWidth = 1; g.beginPath(); g.arc(X, Y - 2, 2.6, 0.2, Math.PI - 0.2); g.stroke(); g.fillStyle = '#5ac8a8'; g.fillRect(X - 1, Y, 2, 2); } }
      // 유리 (앞 두 면 · 윗면) · 모서리 쇠
      quadY(y2, x0, x2, zb, h, '#dff2f8', 0.22); quadX(x2, y0, y2, zb, h, '#dff2f8', 0.16); top(x0, y0, x2, y2, h, '#e8f6fa', 0.28);
      for (const [x, y] of [[x0, y2], [x2, y2], [x2, y0]] as const) { const [a, b] = P(x, y, zb), [, b2] = P(x, y, h); g.strokeStyle = '#b8a070'; g.lineWidth = 1; g.beginPath(); g.moveTo(a, b); g.lineTo(a, b2); g.stroke(); }
      glow((x0 + x2) / 2, (y0 + y2) / 2, h - 2, 16, 'rgba(255,246,220,A)', night ? 0.22 : 0.1);
      return true;
    }
    case 'shoerack': { // 신발 진열대: 비스듬한 선반 셋 · 칸마다 신 한 켤레 (구두 · 운동화 · 굽)
      const x0 = i + 0.12, x2 = i + 0.55, y0 = j + 0.06, y2 = j1 - 0.06;
      B3(x0, y0, x0 + 0.06, y0 + 0.06, 0, h, '#5a4a3a'); B3(x0, y2 - 0.06, x0 + 0.06, y2, 0, h, '#5a4a3a');
      const SH = ['#1e1e22', '#e8e4dc', '#a8342a', '#3a5a8a', '#c8a070', '#2a2a2e', '#f2c84a', '#7a4a2a'];
      for (let r = 0; r < 3; r++) { const z = 6 + r * 10;
        poly([P(x0, y0, z + 3), P(x2, y0, z), P(x2, y2, z), P(x0, y2, z + 3)], '#c8b090'); quadX(x2, y0, y2, z - 1.5, z, '#8a6e4e');
        for (let n = 0; n < 3; n++) { const y = y0 + 0.15 + n * ((y2 - y0 - 0.3) / 2), col = SH[(r * 3 + n) % SH.length];
          for (const dy of [-0.07, 0.07]) { const [a, b] = P(x0 + 0.25, y + dy, z + 2); g.fillStyle = col; g.fillRect(Math.round(a) - 3, Math.round(b) - 2, 6, 3); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(Math.round(a) - 2, Math.round(b) - 2, 3, 1); } } }
      return true;
    }
    case 'centraumwall': { // CENTRAUM 뒤 벽: 짙은 남색 판 · 금빛 테 · 글자 · 도시 이름 · 구호 · 위의 띠 조명
      const yb = j + 0.1, x0 = i + 0.08, x2 = i1 - 0.08, z0 = 14, z1 = h - 2;
      quadY(yb, x0 - 0.06, x2 + 0.06, z0 - 2, z1 + 2, '#c9a23e');
      quadY(yb + 0.003, x0, x2, z0, z1, '#161c30');
      for (let z = z0 + 4; z < z1 - 2; z += 6) quadY(yb + 0.004, x0, x2, z, z + 0.5, 'rgba(255,255,255,0.03)');
      // 둥근 표지 (가운데 점 · 바깥 고리 — '중심')
      const cx = (x0 + x2) / 2;
      { const [a, b] = P(cx, yb + 0.005, z1 - 16); g.save(); g.translate(a, b); g.transform(1, 0.5, 0, 1, 0, 0); g.strokeStyle = '#e8d08a'; g.lineWidth = 1.4; g.beginPath(); g.arc(0, 0, 7, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.arc(0, 0, 3.6, 0, Math.PI * 2); g.stroke(); g.fillStyle = '#f2e2a8'; g.beginPath(); g.arc(0, 0, 1.4, 0, Math.PI * 2); g.fill(); g.restore(); }
      textY(yb + 0.006, cx, z1 - 32, 'CENTRAUM', '700 13px "Helvetica Neue", Arial, sans-serif', '#f4efe0', 'center', 3.2);
      const city = c.v === 1 ? 'Residences' : c.info.name?.replace(/^CENTRAUM\s*/i, '') ?? ''; // 319차: 집을 파는 분양사무실엔 RESIDENCES
      if (city) textY(yb + 0.006, cx, z1 - 44, city.toUpperCase(), '600 6px "Helvetica Neue", Arial, sans-serif', '#c9a23e', 'center', 2.4);
      quadY(yb + 0.006, cx - 1.2, cx + 1.2, z1 - 51, z1 - 50.5, '#c9a23e', 0.8);
      textY(yb + 0.006, cx, z1 - 57, 'Every world has a center.', 'italic 500 6px Georgia, "Times New Roman", serif', '#d8d0bc');
      quadY(yb + 0.006, x0 + 0.1, x2 - 0.1, z1 - 1.5, z1, '#fff6d8', 0.9);
      glow(cx, yb + 0.1, z1 - 28, 46, 'rgba(255,236,190,A)', night ? 0.16 : 0.07);
      B3(i, j, i1, yb + 0.32, 0, z0 - 2, '#f2f0ea'); quadY(yb + 0.32, i + 0.1, i1 - 0.1, 4, z0 - 6, '#e4e0d8'); // 아래 낮은 장
      return true;
    }
    case 'leaseboard': { // 임대 안내판 (세움 간판): 흰 판 · 남색 띠 · FOR LEASE · 임대 · 작은 CENTRAUM
      const x0 = i + 0.2, x2 = i1 - 0.2, yy = j + 0.55;
      for (const x of [x0 + 0.05, x2 - 0.1]) B3(x, yy - 0.05, x + 0.05, yy + 0.05, 0, h - 26, '#8a8e96');
      quadY(yy, x0, x2, h - 30, h, '#fbfaf6'); quadY(yy, x0, x2, h - 9, h - 4, '#1c2440');
      textY(yy + 0.002, (x0 + x2) / 2, h - 6.5, 'CENTRAUM', '700 3.5px Arial, sans-serif', '#e8d08a', 'center', 0.6);
      textY(yy + 0.002, (x0 + x2) / 2, h - 15, v === 1 ? '임대' : 'FOR', '800 6px Arial, sans-serif', '#1c2440');
      textY(yy + 0.002, (x0 + x2) / 2, h - 22, v === 1 ? 'FOR LEASE' : 'LEASE', '800 5px Arial, sans-serif', '#c8302a');
      return true;
    }
    case 'citymapboard': { // 약도 판: 금빛 테 · 크림 종이 · 길 · 블록 · 빨간 점(빈 매물) · 남색 별(사무실)
      const yb = j + 0.12, x0 = i + 0.1, x2 = i1 - 0.1, z0 = 22, z1 = h - 4;
      quadY(yb, x0 - 0.05, x2 + 0.05, z0 - 2, z1 + 2, '#c9a23e'); quadY(yb + 0.003, x0, x2, z0, z1, '#f4efe0');
      let seed = (i * 31 + j * 17) | 0; const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
      for (let x = x0 + 0.1; x < x2 - 0.3; x += 0.42) for (let z = z0 + 3; z < z1 - 6; z += 8) if (rnd() < 0.8) quadY(yb + 0.004, x, x + 0.3, z, z + 5, '#d8d0bc');
      for (let z = z0 + 9.5; z < z1 - 2; z += 16) quadY(yb + 0.005, x0, x2, z, z + 1.6, '#ffffff');
      quadY(yb + 0.005, x0 + 0.6, x0 + 0.72, z0, z1, '#ffffff');
      for (let k = 0; k < 4; k++) { const [a, b] = P(x0 + 0.3 + rnd() * (x2 - x0 - 0.6), yb + 0.006, z0 + 4 + rnd() * (z1 - z0 - 8)); g.fillStyle = '#d8302a'; g.beginPath(); g.arc(a, b, 1.8, 0, Math.PI * 2); g.fill(); }
      { const [a, b] = P((x0 + x2) / 2, yb + 0.006, (z0 + z1) / 2); g.fillStyle = '#1c2440'; g.fillRect(Math.round(a) - 2, Math.round(b) - 2, 4, 4); }
      return true;
    }
    case 'movebox': { // 이삿짐 상자 더미 (빈 가게): 갈색 상자 셋 · 테이프 띠
      const S = [[i + 0.1, j + 0.15, i + 0.6, j + 0.65, 0, 12], [i + 0.5, j + 0.3, i1 - 0.1, j1 - 0.15, 0, 10], [i + 0.18, j + 0.22, i + 0.55, j + 0.58, 12, 21]];
      for (const [a, b, x, y, z0, z1] of S) { box(a, b, x, y, z0, z1, '#c89a64', '#a87a48', '#8a6238'); top((a + x) / 2 - 0.03, b, (a + x) / 2 + 0.03, y, z1 + 0.1, '#e8d8b0'); }
      void h; void v;
      return true;
    }
  }
  return false;
}
export type { Pt };
