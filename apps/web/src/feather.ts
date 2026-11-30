// 68차 깃털: 오프닝 로고 위로 내리는 진짜 같은 깃털 한 장을 SVG로 그린다.
// 살짝 굽은 깃대, 양쪽 깃판(빛 받는 왼쪽이 밝고 오른쪽은 그늘), 깃가지 결, 한두 군데 갈라진 틈, 밑동의 솜털, 반투명한 깃촉.
// 한 장마다 굽기 · 폭 · 틈 자리가 달라 같은 깃털이 두 번 나오지 않는다. 색은 흰 깃털과 노란(금빛) 깃털 두 가지.

export type FeatherTone = 'white' | 'gold';

interface Tone {
  /** 깃판 바깥 끝 · 가운데 · 깃대 곁 */
  lit: [string, string, string];
  shade: [string, string, string];
  barbLit: string;
  barbShade: string;
  rachis: string;
  quill: string;
  down: string;
}

const TONES: Record<FeatherTone, Tone> = {
  white: {
    lit: ['rgba(255,255,255,.12)', 'rgba(255,255,255,.94)', '#fdfaf2'],
    shade: ['rgba(226,220,210,.12)', 'rgba(232,226,214,.92)', '#f3eee4'],
    barbLit: 'rgba(150,140,126,.34)',
    barbShade: 'rgba(118,108,96,.4)',
    rachis: '#f1e8d4',
    quill: 'rgba(250,246,238,.8)',
    down: 'rgba(255,255,255,.5)',
  },
  gold: {
    lit: ['rgba(255,214,90,.12)', 'rgba(255,212,86,.95)', '#ffe9a2'],
    shade: ['rgba(212,140,22,.12)', 'rgba(228,164,40,.94)', '#f4ca68'],
    barbLit: 'rgba(170,104,6,.34)',
    barbShade: 'rgba(132,76,2,.42)',
    rachis: '#fff0c2',
    quill: 'rgba(255,238,190,.8)',
    down: 'rgba(255,222,136,.5)',
  },
};

let uid = 0;
const f1 = (n: number) => (Math.round(n * 10) / 10).toString();

/** 깃털 한 장 — viewBox 40×120, 끝이 위, 깃촉이 아래 */
/** soft: 몸깃 — 짧고 넓고 밑동이 더 보송하다 (아니면 길쭉한 날개깃) */
export function featherSvg(tone: FeatherTone, soft = false, rnd: () => number = Math.random): string {
  const id = `opF${uid++}`;
  const c = TONES[tone];
  // 깃대: 아래(깃촉) → 위(끝) 2차 곡선
  const bend = (rnd() - 0.5) * 22;
  const x0 = 20, y0 = 116, x1 = 20 + bend, y1 = 62, x2 = 20 + bend * 0.3, y2 = 5;
  const P = (t: number): [number, number] => { const u = 1 - t; return [u * u * x0 + 2 * u * t * x1 + t * t * x2, u * u * y0 + 2 * u * t * y1 + t * t * y2]; };
  /** 왼쪽을 향한 단위 법선 · 위를 향한 단위 접선 */
  const frame = (t: number) => {
    const dx = 2 * (1 - t) * (x1 - x0) + 2 * t * (x2 - x1), dy = 2 * (1 - t) * (y1 - y0) + 2 * t * (y2 - y1);
    const l = Math.hypot(dx, dy) || 1;
    return { n: [dy / l, -dx / l] as [number, number], up: [dx / l, dy / l] as [number, number] };
  };
  // 깃판은 깃대의 20%부터 끝까지 (그 아래는 솜털과 깃촉)
  const T0 = soft ? 0.3 : 0.2;
  const tv = (s: number) => T0 + (1 - T0) * s;
  const A = soft ? 0.6 + rnd() * 0.12 : 0.46 + rnd() * 0.1, B = soft ? 0.42 + rnd() * 0.12 : 0.56 + rnd() * 0.18;
  const peak = Math.pow(A / (A + B), A) * Math.pow(B / (A + B), B);
  const prof = (s: number) => (s <= 0 || s >= 1 ? 0 : (Math.pow(s, A) * Math.pow(1 - s, B)) / peak);
  const W = soft ? { L: 12 + rnd() * 2.5, R: 10.5 + rnd() * 2.5 } : { L: 9.4 + rnd() * 2.6, R: 7.4 + rnd() * 2.2 };
  // 가장자리가 자로 그은 듯 매끈하지 않게 — 깃가지 묶음마다 조금씩 들쭉날쭉
  const ph = { L: rnd() * 6.3, R: rnd() * 6.3 };
  const width = (s: number, side: 'L' | 'R') => W[side] * prof(s) * (1 + 0.045 * Math.sin(s * 41 + ph[side]) + 0.03 * Math.sin(s * 97 + ph[side] * 2));
  const edge = (s: number, side: 'L' | 'R', grow = 1): [number, number] => {
    const t = tv(s), [px, py] = P(t), { n } = frame(t), k = side === 'L' ? 1 : -1, w = width(s, side) * grow;
    return [px + n[0] * w * k, py + n[1] * w * k];
  };
  const K = 30;
  const vane = (side: 'L' | 'R') => {
    let d = '';
    for (let i = 0; i <= K; i++) { const [x, y] = edge(i / K, side); d += `${i ? 'L' : 'M'}${f1(x)} ${f1(y)}`; }
    for (let i = K; i >= 0; i--) { const [x, y] = P(tv(i / K)); d += `L${f1(x)} ${f1(y)}`; }
    return d + 'Z';
  };
  // 깃가지: 깃대에서 끝 쪽으로 비스듬히, 살짝 휘며 깃판 밖으로 조금 삐친다 (가장자리가 보송해 보이게)
  const barbs = (side: 'L' | 'R') => {
    const n = 30 + Math.floor(rnd() * 8);
    let d = '';
    for (let j = 0; j < n; j++) {
      const s = Math.min(0.97, (j + 0.5 + (rnd() - 0.5) * 0.5) / n);
      const se = Math.min(0.985, s + 0.13 * (1 - s) + 0.015);
      const [sx, sy] = P(tv(s));
      const [ex, ey] = edge(se, side, 1.04 + rnd() * 0.06);
      const { up } = frame(tv(s));
      const len = Math.hypot(ex - sx, ey - sy);
      const cx = (sx + ex) / 2 - up[0] * len * 0.2, cy = (sy + ey) / 2 - up[1] * len * 0.2;
      d += `M${f1(sx)} ${f1(sy)}Q${f1(cx)} ${f1(cy)} ${f1(ex)} ${f1(ey)}`;
    }
    return d;
  };
  // 갈라진 틈: 가장자리에서 깃가지 결을 따라 안쪽으로 파고든 가는 V (마스크로 깃판을 비운다)
  let gaps = '';
  const ng = 1 + Math.floor(rnd() * 2.6);
  for (let g = 0; g < ng; g++) {
    const side = rnd() < 0.5 ? 'L' : 'R', s0 = 0.18 + rnd() * 0.6, se = Math.min(0.97, s0 + 0.13 * (1 - s0) + 0.015);
    const t0 = tv(s0), [px, py] = P(t0), { n } = frame(t0), k = side === 'L' ? 1 : -1, w0 = width(s0, side) * (0.25 + rnd() * 0.3);
    const [ax, ay] = edge(se - 0.014, side, 1.25), [bx, by] = edge(se + 0.014, side, 1.25);
    gaps += `M${f1(px + n[0] * w0 * k)} ${f1(py + n[1] * w0 * k)}L${f1(ax)} ${f1(ay)}L${f1(bx)} ${f1(by)}Z`;
  }
  // 솜털: 깃판 아래 밑동에서 사방으로 풀린 가는 털 (깃판 아래쪽도 보송하게 풀린다)
  let down = '';
  for (let q = 0; q < (soft ? 22 : 14); q++) {
    const t = 0.07 + rnd() * (soft ? 0.3 : 0.2), [sx, sy] = P(t), { n, up } = frame(t), k = rnd() < 0.5 ? 1 : -1, len = 5 + rnd() * 8;
    const ex = sx + n[0] * k * len * 0.85 + up[0] * len * (rnd() - 0.55) * 0.7, ey = sy + n[1] * k * len * 0.85 + up[1] * len * (rnd() - 0.55) * 0.7;
    const cx = sx + n[0] * k * len * 0.45 + up[0] * len * (rnd() - 0.2) * 0.6, cy = sy + n[1] * k * len * 0.45 + up[1] * len * (rnd() - 0.2) * 0.6;
    down += `M${f1(sx)} ${f1(sy)}Q${f1(cx)} ${f1(cy)} ${f1(ex)} ${f1(ey)}`;
  }
  // 깃대: 밑이 굵고 끝으로 갈수록 가늘다
  const R = 18;
  const left: string[] = [], right: string[] = [];
  for (let i = 0; i <= R; i++) {
    const t = 0.08 + (0.995 - 0.08) * (i / R), [px, py] = P(t), { n } = frame(t), h = 0.75 * (1 - t) + 0.12;
    left.push(`${f1(px + n[0] * h)} ${f1(py + n[1] * h)}`);
    right.unshift(`${f1(px - n[0] * h)} ${f1(py - n[1] * h)}`);
  }
  const rachis = `M${left.join('L')}L${right.join('L')}Z`;
  const [q0x, q0y] = P(0), [q1x, q1y] = P(0.11);
  const mid = 20 + bend * 0.5;
  return `<svg viewBox="0 0 40 120" aria-hidden="true"><defs>`
    + `<linearGradient id="${id}L" gradientUnits="userSpaceOnUse" x1="${f1(mid - W.L - 1)}" y1="0" x2="${f1(mid)}" y2="0"><stop offset="0" stop-color="${c.lit[0]}"/><stop offset=".42" stop-color="${c.lit[1]}"/><stop offset="1" stop-color="${c.lit[2]}"/></linearGradient>`
    + `<linearGradient id="${id}R" gradientUnits="userSpaceOnUse" x1="${f1(mid + W.R + 1)}" y1="0" x2="${f1(mid)}" y2="0"><stop offset="0" stop-color="${c.shade[0]}"/><stop offset=".42" stop-color="${c.shade[1]}"/><stop offset="1" stop-color="${c.shade[2]}"/></linearGradient>`
    + `<linearGradient id="${id}V" x1="0" y1="1" x2="0" y2="0"><stop offset=".25" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity="${tone === 'gold' ? '.38' : '.2'}"/></linearGradient>`
    + `<linearGradient id="${id}G" gradientUnits="userSpaceOnUse" x1="0" y1="${soft ? 100 : 104}" x2="0" y2="${soft ? 66 : 78}"><stop offset="0" stop-color="#555"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="${id}M" maskUnits="userSpaceOnUse" x="0" y="0" width="40" height="120"><rect width="40" height="120" fill="url(#${id}G)"/><path d="${gaps}" fill="#000"/></mask>`
    + `</defs><g mask="url(#${id}M)">`
    + `<path d="${vane('L')}" fill="url(#${id}L)"/>`
    + `<path d="${vane('R')}" fill="url(#${id}R)"/>`
    + `<path d="${vane('L')}${vane('R')}" fill="url(#${id}V)"/>`
    + `<path d="${barbs('L')}" fill="none" stroke="${c.barbLit}" stroke-width=".3"/>`
    + `<path d="${barbs('R')}" fill="none" stroke="${c.barbShade}" stroke-width=".3"/></g>`
    + `<path d="${down}" fill="none" stroke="${c.down}" stroke-width=".45" stroke-linecap="round"/>`
    + `<path d="${rachis}" fill="${c.rachis}"/>`
    + `<path d="M${f1(q0x)} ${f1(q0y)}L${f1(q1x)} ${f1(q1y)}" stroke="${c.quill}" stroke-width="1.5" stroke-linecap="round"/>`
    + `</svg>`;
}
