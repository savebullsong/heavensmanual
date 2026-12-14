/**
 * 187차 뉴욕 유니언스퀘어 — 거리 소품(공원 가로등 · 벤치 · 기마상 · 1달러 책 수레 · 소화전 · 철망 쓰레기통 · 신문함 · 지하철 입구)과
 * 시위 팻말 · 무지개 깃발 · 촛불 그림. 모두 점으로 직접 그린다 (거리 소품은 1배, 팻말은 3배로 그려 1/3로 줄인다).
 */
import type { PropPic } from './propgfx.ts';

function pic(w: number, h: number, ax: number, ay: number, draw: (R: (x: number, y: number, w: number, h: number, c: string) => void, g: CanvasRenderingContext2D) => void): PropPic {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d')!;
  const R = (x: number, y: number, ww: number, hh: number, col: string) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(ww), Math.round(hh)); };
  draw(R, g);
  return { canvas: c, ax: ax / w, ay: ay / h };
}
const ell = (g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, col: string) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); };
const poly = (g: CanvasRenderingContext2D, pts: [number, number][], col: string) => { g.fillStyle = col; g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.closePath(); g.fill(); };

/** 거리 · 공원 소품 (kind는 'ny'로 시작) — 없는 종류는 null (nyblock: 보이지 않는 막이) */
export function nycProp(kind: string, v: number, o: number, night: boolean): PropPic | null {
  const dim = (c: string, t = 0.45) => (night ? mixC(c, '#0e1220', t) : c);
  switch (kind) {
    case 'nylamp': // 공원 가로등: 검은 주철 기둥(밑동이 두툼) · 위의 등롱 (밤엔 따뜻한 빛)
      return pic(24, 120, 12, 116, (R, g) => {
        ell(g, 12, 116, 8, 3, 'rgba(0,0,0,0.3)');
        R(8, 98, 8, 18, dim('#1e2220')); R(9, 98, 2, 18, dim('#3a403c'));
        R(10, 40, 4, 60, dim('#1e2220')); R(10, 40, 1, 60, dim('#3c423e'));
        for (const y of [60, 80]) R(9, y, 6, 2, dim('#2a2e2c'));
        R(6, 36, 12, 4, dim('#1a1c1b'));
        poly(g, [[7, 36], [17, 36], [19, 18], [5, 18]], night ? '#ffe7a8' : '#e8ecea');
        R(11, 19, 2, 17, dim('#1a1c1b')); R(5, 26, 14, 1, dim('#1a1c1b'));
        poly(g, [[3, 18], [21, 18], [16, 11], [8, 11]], dim('#1a1c1b')); R(11, 6, 2, 5, dim('#1a1c1b'));
      });
    case 'nybench': // 공원 벤치: 초록 나무 살 · 검은 쇠 팔걸이 (o: 0 = i축을 따라 · 1 = j축)
      return pic(44, 42, 22, 32, (R, g) => {
        ell(g, 22, 31, 18, 6, 'rgba(0,0,0,0.22)');
        const [x0, y0, x1, y1] = o ? [6, 24, 38, 8] : [6, 8, 38, 24];
        const slat = (dy: number, col: string) => poly(g, [[x0, y0 + dy], [x1, y1 + dy], [x1, y1 + dy + 2.2], [x0, y0 + dy + 2.2]], col);
        const iron = dim('#1a1c1b');
        R(x0, y0 + 7, 2, 9, iron); R(x1 - 2, y1 + 7, 2, 9, iron);
        slat(-3, dim('#3d7048')); slat(-0.4, dim('#2f5a3a'));
        slat(6, dim('#4a8256')); slat(8.6, dim('#3d7048'));
        R(x0 - 1, y0 - 4, 2, 14, iron); R(x1 - 1, y1 - 4, 2, 14, iron);
      });
    case 'nystatue': // 기마상: 화강암 받침(2×2) 위 청동 기수 — 말은 앞발 하나를 들었다 (누구인지는 적지 않는다)
      return pic(110, 170, 55, 150, (R, g) => {
        ell(g, 55, 148, 46, 18, 'rgba(0,0,0,0.25)');
        // 받침: 두 단 화강암
        poly(g, [[55, 112], [99, 134], [55, 156], [11, 134]], dim('#8a8680')); poly(g, [[11, 134], [55, 156], [55, 162], [11, 140]], dim('#6e6a64')); poly(g, [[55, 156], [99, 134], [99, 140], [55, 162]], dim('#5a5650'));
        poly(g, [[55, 98], [85, 113], [55, 128], [25, 113]], dim('#a8a49c'));
        poly(g, [[25, 113], [55, 128], [55, 152], [25, 137]], dim('#8e8a82')); poly(g, [[55, 128], [85, 113], [85, 137], [55, 152]], dim('#76726a'));
        R(30, 122, 20, 2, dim('#6a665e')); R(58, 122, 22, 2, dim('#5e5a52'));
        // 말 (청동 · 녹청)
        const br = dim('#3e4a3e'), brL = dim('#5e7258'), brD = dim('#263026');
        poly(g, [[38, 98], [44, 70], [70, 66], [80, 72], [78, 98], [72, 98], [70, 80], [48, 82], [46, 100]], br); // 몸통 · 뒷다리
        poly(g, [[44, 70], [70, 66], [72, 72], [46, 76]], brL);
        poly(g, [[70, 66], [84, 50], [92, 52], [88, 60], [80, 72]], br); // 목
        poly(g, [[84, 50], [96, 54], [98, 60], [92, 62], [88, 58]], br); // 머리
        poly(g, [[82, 50], [86, 46], [88, 52]], brD); // 귀
        poly(g, [[74, 74], [86, 82], [90, 76], [80, 70]], br); poly(g, [[86, 82], [92, 80], [94, 84], [88, 86]], brD); // 든 앞발
        R(72, 80, 4, 20, br); R(41, 84, 4, 16, brD); R(48, 84, 4, 16, br); // 다리
        poly(g, [[38, 74], [30, 92], [34, 92], [42, 78]], brD); // 꼬리
        // 기수: 망토 · 모자 · 뻗은 팔
        poly(g, [[54, 66], [52, 44], [62, 40], [68, 46], [66, 66]], br); poly(g, [[52, 46], [46, 70], [56, 70]], brD);
        poly(g, [[62, 46], [80, 38], [82, 42], [64, 52]], br); // 뻗은 팔
        ell(g, 60, 36, 5, 6, br); poly(g, [[52, 32], [68, 32], [66, 28], [54, 28]], brD);
        R(56, 50, 3, 10, brL); R(46, 64, 2, 2, brL);
      });
    case 'nybooks': // 1달러 책 수레: 나무 수레 · 비스듬한 책칸 · 알록달록한 책등 · "$1"
      return pic(46, 40, 23, 34, (R, g) => {
        ell(g, 23, 35, 18, 5, 'rgba(0,0,0,0.25)');
        R(6, 20, 34, 12, dim('#6a4a2e')); R(6, 20, 34, 2, dim('#8a6440'));
        R(7, 31, 3, 5, dim('#3a2a1a')); R(36, 31, 3, 5, dim('#3a2a1a'));
        poly(g, [[5, 20], [41, 20], [37, 8], [9, 8]], dim('#5a3e26'));
        const cols = ['#a83a2a', '#2a5a8a', '#d8b84a', '#3a7a4a', '#ece6d6', '#6a3a7a', '#c86a2a', '#2a2a2a'];
        for (let x = 10, k = v * 3; x < 37; x += 2.4, k++) { const hh = 8 + ((k * 7) % 4); R(x, 19 - hh, 2, hh, dim(cols[k % cols.length])); R(x, 19 - hh, 2, 1, dim('#f4f0e6', 0.3)); }
        R(17, 23, 12, 7, dim('#f4f0e6')); g.fillStyle = dim('#a01e1e'); g.font = '700 7px Georgia, serif'; g.textAlign = 'center'; g.fillText('$1', 23, 29.5);
      });
    case 'nyfount': // 분수: 둥근 화강암 수반(두 칸) · 가운데 작은 청동 꽃받침에서 물이 솟는다 (그림 중심이 두 칸 사이에 오게 닻을 옮겼다)
      return pic(84, 60, 26, 46, (R, g) => {
        const cx = 42, cy = 38;
        ell(g, cx, cy + 4, 33, 15, 'rgba(0,0,0,0.22)');
        ell(g, cx, cy + 2, 31, 14, dim('#7e7a72'));
        ell(g, cx, cy, 31, 14, dim('#b4b0a6'));
        ell(g, cx, cy, 27, 11.5, dim('#8a867e'));
        ell(g, cx, cy + 1, 25, 10.5, night ? '#1e3448' : '#4f84a6');
        ell(g, cx - 6, cy - 2, 9, 3, night ? 'rgba(120,160,200,0.25)' : 'rgba(220,240,250,0.45)');
        for (const [dx, dy] of [[-14, 3], [10, -3], [16, 4], [-4, 6]]) ell(g, cx + dx, cy + dy, 3, 1, 'rgba(230,245,255,0.5)');
        R(cx - 2, cy - 16, 4, 16, dim('#5a4a32')); R(cx - 2, cy - 16, 1, 16, dim('#7a6646'));
        ell(g, cx, cy - 17, 7, 2.6, dim('#6a5638')); ell(g, cx, cy - 18, 5.5, 1.8, night ? '#2a4258' : '#8fc0dc');
        g.strokeStyle = night ? 'rgba(170,200,230,0.55)' : 'rgba(235,248,255,0.85)'; g.lineWidth = 1.2;
        g.beginPath(); g.moveTo(cx, cy - 19); g.quadraticCurveTo(cx - 1, cy - 28, cx - 7, cy - 18); g.moveTo(cx, cy - 19); g.quadraticCurveTo(cx + 1, cy - 28, cx + 7, cy - 18); g.stroke();
        R(cx - 0.5, cy - 27, 1, 8, night ? '#9ab8d4' : '#f2fbff');
      });
    case 'nyhyd': // 소화전: 은빛 몸통 · 빨간 뚜껑 · 양옆 마개
      return pic(16, 26, 8, 23, (R, g) => {
        ell(g, 8, 23, 6, 2, 'rgba(0,0,0,0.3)');
        R(4, 10, 8, 13, dim('#c8ccd0')); R(4, 10, 2, 13, dim('#e8ecee')); R(10, 10, 2, 13, dim('#8a9096'));
        R(2, 13, 12, 3, dim('#aab0b6')); R(3, 20, 10, 3, dim('#9aa0a6'));
        poly(g, [[4, 10], [12, 10], [10, 5], [6, 5]], dim('#c8282a')); R(7, 3, 2, 3, dim('#c8282a'));
      });
    case 'nybin': // 초록 철망 쓰레기통
      return pic(18, 26, 9, 23, (R, g) => {
        ell(g, 9, 23, 7, 2.5, 'rgba(0,0,0,0.28)');
        poly(g, [[3, 7], [15, 7], [14, 23], [4, 23]], dim('#2e5e3c'));
        for (let x = 4; x < 15; x += 2) R(x, 8, 1, 15, dim('#1e3e28'));
        for (let y = 10; y < 23; y += 3) R(3, y, 12, 1, dim('#1e3e28'));
        R(2, 6, 14, 2, dim('#3e7a4e')); R(5, 9, 3, 2, dim('#e8e4d8')); R(10, 8, 3, 2, dim('#c8c0a8'));
      });
    case 'nynews': // 신문함 (빨강 · 파랑 · 노랑)
      return pic(16, 28, 8, 25, (R, g) => {
        const c = ['#b8282a', '#2a4e9a', '#e0b828'][v % 3];
        ell(g, 8, 25, 6, 2, 'rgba(0,0,0,0.28)');
        R(5, 18, 2, 7, dim('#2a2a2a')); R(10, 18, 2, 7, dim('#2a2a2a'));
        R(2, 4, 12, 15, dim(c)); R(2, 4, 12, 2, dim(mixC(c, '#ffffff', 0.3)));
        R(4, 8, 8, 6, dim('#e8ecee')); R(5, 9, 6, 1, dim('#5a5a5a')); R(5, 11, 4, 1, dim('#5a5a5a'));
      });
    case 'nysub': // 지하철 입구: 초록 쇠 난간 · 계단 · 양쪽 초록 공 등 (흰 띠 표지)
      return pic(60, 64, 30, 50, (R, g) => {
        ell(g, 30, 51, 26, 9, 'rgba(0,0,0,0.25)');
        poly(g, [[30, 34], [52, 45], [30, 56], [8, 45]], dim('#2a2c30')); // 계단 구멍
        for (let k = 0; k < 4; k++) poly(g, [[30, 37 + k * 3], [47, 45.5 + k * 1.5], [44, 47 + k * 1.5], [30, 40 + k * 3]], dim(k % 2 ? '#4a4c50' : '#5e6064'));
        const rail = dim('#1e4a32');
        for (const [a, b] of [[[8, 45], [30, 34]], [[30, 34], [52, 45]], [[8, 45], [30, 56]]] as [[number, number], [number, number]][]) { g.strokeStyle = rail; g.lineWidth = 2; g.beginPath(); g.moveTo(a[0], a[1] - 12); g.lineTo(b[0], b[1] - 12); g.stroke(); g.lineWidth = 1; g.beginPath(); g.moveTo(a[0], a[1] - 6); g.lineTo(b[0], b[1] - 6); g.stroke(); }
        for (const [x, y] of [[8, 45], [30, 34], [52, 45], [30, 56]] as [number, number][]) R(x - 1, y - 13, 2, 13, rail);
        for (const [x, y] of [[8, 45], [52, 45]] as [number, number][]) { R(x - 1, y - 26, 2, 14, dim('#1e4a32')); ell(g, x, y - 29, 4.5, 4.5, night ? '#7affa8' : '#3aa86a'); ell(g, x - 1.2, y - 30.4, 1.6, 1.6, night ? '#e8fff0' : '#9ae0b8'); }
        R(18, 16, 24, 5, dim('#1a1a1a')); R(18, 16, 24, 1, dim('#ffffff', 0.2));
      });
    case 'nytable': // 194차 보행 광장 탁자: 초록 철제 둥근 탁자 · 의자 둘 (o 1: 베이지 파라솔 · o 2: 의자 하나가 비스듬히 밀려나 있다)
      return pic(44, 70, 22, 60, (R, g) => {
        ell(g, 22, 60, 17, 5, 'rgba(0,0,0,0.24)');
        const iron = dim('#2d5a3c'), dark = dim('#1f4029'), hi = dim('#4f8a62');
        const chair = (x: number, y: number, back: -1 | 1) => { // 등받이 쪽(back): -1 왼쪽 · 1 오른쪽
          R(x - 4, y - 8, 8, 2, iron); R(x - 4, y - 8, 8, 1, hi); // 앉는 판
          R(x - 4, y - 6, 1, 7, dark); R(x + 3, y - 6, 1, 7, dark); R(x - 1, y - 6, 1, 6, dark); // 다리
          const bx = back < 0 ? x - 5 : x + 4; R(bx, y - 17, 1, 11, iron); R(bx + (back < 0 ? 1 : -1), y - 17, 1, 1, hi);
          for (let k = 0; k < 3; k++) R(back < 0 ? x - 5 : x + 1, y - 16 + k * 3, 4, 1, iron); // 등받이 살
        };
        chair(9, o === 2 ? 60 : 57, -1);
        // 탁자: 둥근 철판 (가장자리 구멍 무늬) · 가운데 다리 · 십자 발
        R(21, 42, 2, 14, dark); R(15, 55, 14, 2, dark); R(20, 54, 4, 2, iron);
        ell(g, 22, 41, 11, 4, iron); ell(g, 22, 40.4, 11, 3.6, hi); ell(g, 22, 40.6, 9, 2.8, iron);
        for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; R(22 + Math.cos(a) * 8.2, 40.6 + Math.sin(a) * 2.6, 1, 1, dark); }
        chair(o === 2 ? 38 : 35, o === 2 ? 52 : 57, 1);
        if (o === 1) { // 베이지 파라솔
          R(21, 8, 2, 34, dim('#6a6a66'));
          poly(g, [[22, 3], [2, 17], [42, 17]], dim('#e4d8bc')); poly(g, [[22, 3], [2, 17], [12, 17]], dim('#d2c4a4')); poly(g, [[22, 3], [32, 17], [42, 17]], dim('#d2c4a4'));
          R(2, 17, 40, 2, dim('#bcae8e'));
        } else ell(g, 25, 39.6, 2.2, 1.2, dim('#f4f0e6')); // 빈 종이컵 하나
      });
    case 'nyfence': // 195차 개 놀이터 철책: 검은 쇠 창살 (o 0: i축을 따라 · 1: j축 · 2~5: 모서리 — 이웃 쪽으로 반씩 이어진다)
    case 'nydogsign': // 195차 개 놀이터 문 곁 표지판: 철책(o 0 · 1) 위에 초록 판 · 흰 개 그림
      return pic(44, 56, 22, 42, (R, g) => {
        const iron = dim('#1b1d1c'), hi = dim('#3d4240');
        // 한 칸을 가로지르는 철책 조각: 축 a (0 = i · 1 = j), t0 ~ t1 (−1 ~ 1, 칸 가운데 = 0)
        const seg = (a: 0 | 1, t0: number, t1: number) => {
          const P = (t: number, h: number): [number, number] => [22 + (a === 0 ? 16 : -16) * t, 42 + 8 * t - h];
          const line = (p: [number, number], q: [number, number], col: string, w = 1.2) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); };
          line(P(t0, 2), P(t1, 2), iron, 1.4); line(P(t0, 17), P(t1, 17), iron, 1.4); line(P(t0, 17.8), P(t1, 17.8), hi, 0.6);
          const n = Math.max(1, Math.round((t1 - t0) * 6));
          for (let k = 0; k <= n; k++) { const t = t0 + ((t1 - t0) * k) / n, [x, y] = P(t, 0); R(x - 0.5, y - 20, 1, 20, iron); R(x - 0.5, y - 21, 1, 1, hi); }
        };
        const post = () => { R(21, 19, 2, 23, iron); R(21, 19, 1, 23, hi); R(20, 17, 4, 2, iron); };
        ell(g, 22, 42, 14, 3, 'rgba(0,0,0,0.14)');
        if (o <= 1) seg(o as 0 | 1, -1, 1);
        else { const c = o - 2, east = c & 1, south = c & 2; seg(0, east ? -1 : 0, east ? 0 : 1); seg(1, south ? -1 : 0, south ? 0 : 1); post(); }
        if (kind === 'nydogsign') { // 초록 표지판 · 흰 개 그림 (글씨 없이)
          R(21, 4, 2, 38, dim('#2a2c2a'));
          R(12, 2, 20, 15, dim('#1f5a36')); R(12, 2, 20, 1, dim('#3a8a58')); R(13, 3, 18, 13, dim('#246640'));
          const W = dim('#f2f0e8');
          R(16, 8, 10, 3, W); R(24, 5, 3, 4, W); R(26, 6, 2, 1, W); R(16, 11, 1, 3, W); R(19, 11, 1, 3, W); R(22, 11, 1, 3, W); R(25, 11, 1, 3, W); R(14, 6, 2, 1, W); R(15, 7, 1, 1, W);
        }
      });
    case 'nybowl': // 195차 개 물그릇: 스테인리스 큰 그릇 · 물 (곁에 고무 공 하나)
      return pic(28, 20, 14, 14, (R, g) => {
        ell(g, 14, 14, 10, 4, 'rgba(0,0,0,0.22)');
        ell(g, 13, 12, 8, 3.6, dim('#9aa2a8')); ell(g, 13, 11.2, 8, 3.2, dim('#d8dee2')); ell(g, 13, 11.4, 6.4, 2.4, dim('#6a9ab8')); ell(g, 11.5, 10.8, 2, 0.8, dim('#cfe6f4'));
        ell(g, 23, 13, 2.6, 2.6, dim('#e8c22a')); R(22, 11, 1, 1, dim('#fff2a8'));
      });
    case 'nycart': // 노점 손수레 (핫도그 · 땅콩): 은빛 상자 · 노랑 파랑 줄무늬 파라솔
      return pic(40, 64, 20, 58, (R, g) => {
        ell(g, 20, 58, 16, 4, 'rgba(0,0,0,0.28)');
        R(6, 36, 28, 18, dim('#c8ccd0')); R(6, 36, 28, 2, dim('#eef0f2')); R(30, 36, 4, 18, dim('#8a9096'));
        R(9, 40, 9, 6, dim('#e8c84a')); R(20, 40, 9, 6, dim('#c8302a'));
        ell(g, 10, 55, 3.4, 3.4, dim('#1a1a1a')); ell(g, 30, 55, 3.4, 3.4, dim('#1a1a1a'));
        R(19, 10, 2, 26, dim('#5a5a5a'));
        for (let k = 0; k < 6; k++) poly(g, [[20, 6], [2 + k * 6, 16], [8 + k * 6, 16]], dim(k % 2 ? '#f2d43a' : '#2a5aa8'));
      });
  }
  return null;
}

function mixC(a: string, b: string, t: number) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t);
  return `#${((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1)}`;
}

// ───────────────────────── 시위 손팻말 ─────────────────────────
export type PlacardKind = 'sign' | 'flag' | 'candle' | 'banner';
const BOARD = ['#f6f2e6', '#f6e27a', '#f4c8d0', '#cfe6f6', '#d8eec8', '#fbe0b8', '#ffffff'];
const INK = ['#1a1a1a', '#a81e22', '#1e3a8a', '#1a5a2a', '#5a1a6a'];
const RAINBOW = ['#e43a2e', '#f08a24', '#f6d02a', '#2a9a4a', '#2a5ac8', '#7a3aa8'];
const cache = new Map<string, HTMLCanvasElement>();
const S = 3; // 3배로 그려 1/3로 줄인다 (글씨가 또렷하게)
/** 팻말 그림 (3배) — 막대 아래 끝이 (ax, ay) */
export function placardCanvas(kind: PlacardKind, text: string, seed: number): { canvas: HTMLCanvasElement; ax: number; ay: number; scale: number } {
  const key = `${kind}|${text}|${seed % 7}`;
  let c = cache.get(key);
  if (!c) {
    c = document.createElement('canvas');
    const g = c.getContext('2d')!;
    if (kind === 'flag') {
      c.width = 34 * S; c.height = 44 * S;
      g.scale(S, S);
      g.fillStyle = '#5a4a3a'; g.fillRect(2, 2, 1.6, 42);
      for (let k = 0; k < 6; k++) { g.fillStyle = RAINBOW[k]; g.beginPath(); g.moveTo(3.6, 3 + k * 3.2); for (let x = 3.6; x <= 32; x += 2) g.lineTo(x, 3 + k * 3.2 + Math.sin(x / 5 + seed) * 1.2); for (let x = 32; x >= 3.6; x -= 2) g.lineTo(x, 6.2 + k * 3.2 + Math.sin(x / 5 + seed) * 1.2); g.closePath(); g.fill(); }
    } else if (kind === 'candle') {
      c.width = 12 * S; c.height = 22 * S;
      g.scale(S, S);
      const rg = g.createRadialGradient(6, 6, 0, 6, 6, 6); rg.addColorStop(0, 'rgba(255,214,120,0.9)'); rg.addColorStop(1, 'rgba(255,214,120,0)'); g.fillStyle = rg; g.fillRect(0, 0, 12, 12);
      g.fillStyle = '#fff2c4'; g.beginPath(); g.ellipse(6, 6, 1.4, 2.6, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#f2ede2'; g.fillRect(4, 9, 4, 9); g.fillStyle = '#ffffff'; g.fillRect(4, 9, 1, 9);
      g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.moveTo(2.5, 12); g.lineTo(9.5, 12); g.lineTo(8.5, 19); g.lineTo(3.5, 19); g.closePath(); g.fill();
    } else {
      const words = text.split(' ');
      const wide = kind === 'banner';
      const bw = wide ? 64 : 40, bh = wide ? 18 : 28;
      c.width = (bw + 4) * S; c.height = (bh + (wide ? 22 : 24)) * S;
      g.scale(S, S);
      g.fillStyle = '#6a4e32'; g.fillRect(wide ? 4 : bw / 2 + 1, bh - 2, 2, wide ? 22 : 24); if (wide) g.fillRect(bw - 2, bh - 2, 2, 22);
      const board = BOARD[seed % BOARD.length], ink = INK[(seed >> 2) % INK.length];
      g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(3, 3, bw, bh);
      g.fillStyle = board; g.fillRect(2, 2, bw, bh);
      g.fillStyle = 'rgba(0,0,0,0.07)'; g.fillRect(2, 2 + bh - 3, bw, 3);
      // 글씨: 줄을 나눠 칸을 채운다 (손글씨 마커처럼 굵게 · 살짝 기울게)
      const font = (fs: number) => `900 ${fs}px Impact, 'Arial Black', 'Helvetica Neue', sans-serif`;
      let lines: string[] = [], fs = wide ? 9 : 10;
      for (; fs >= 4; fs -= 0.5) {
        g.font = font(fs);
        lines = []; let cur = '';
        for (const w of words) { const t = cur ? `${cur} ${w}` : w; if (g.measureText(t).width <= bw - 5) cur = t; else { if (cur) lines.push(cur); cur = w; } }
        if (cur) lines.push(cur);
        if (lines.length * fs * 1.05 <= bh - 4 && lines.every((l) => g.measureText(l).width <= bw - 5)) break;
      }
      g.save(); g.translate(2 + bw / 2, 2 + bh / 2); g.rotate(((seed % 5) - 2) * 0.012);
      g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle';
      lines.forEach((l, k) => g.fillText(l, 0, (k - (lines.length - 1) / 2) * fs * 1.05 + 0.5));
      g.restore();
    }
    cache.set(key, c);
  }
  const W = c.width / S, H = c.height / S;
  const ax = kind === 'flag' ? 2.8 : kind === 'candle' ? 6 : kind === 'banner' ? W / 2 : W / 2 + 0.5;
  return { canvas: c, ax: ax / W, ay: 1, scale: 1 / S };
}
