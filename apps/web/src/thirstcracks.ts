// 207차 15층 갈증 금: 마지막으로 마신 뒤 시간이 갈수록 화면 가장자리부터 마른 흙처럼 금이 번진다 (숫자 대신 화면으로 목마름을 느끼게).
// 그림만 — 체력이나 능력치는 건드리지 않는다. 물을 마시면 금이 스르르 잦아든다.
// 금 그물은 화면 크기마다 한 번 만든다: 흔들린 격자를 이은 거북등 금(바닥의 마른 흙과 같은 결). 마디마다 '가장자리에서 얼마나 들어왔나'(0~1)를
// 적어 두고, 갈증(0~1)이 그만큼 차면 그 마디까지 그린다. 금은 가장자리 띠 안(짧은 변의 17%)에서만 — 가운데 싸움터는 가리지 않는다.

type Seg = { x0: number; y0: number; x1: number; y1: number; d: number; w: number };

export class ThirstCracks {
  private cv = document.createElement('canvas');
  private g = this.cv.getContext('2d')!;
  private segs: Seg[] = [];
  private W = 0; private H = 0; private dpr = 1;
  private shown = 0;   // 지금 그린 갈증
  private want = 0;    // 가야 할 갈증
  private drawn = -1;
  private raf = 0;
  private wash = 0;    // 마셨을 때 잠깐 비치는 물빛 (1 → 0)

  constructor() {
    this.cv.className = 'thirst-cracks';
    document.body.appendChild(this.cv);
    addEventListener('resize', () => { this.W = 0; this.kick(); });
  }

  /** 가야 할 갈증 (0 = 없음 · 1 = 가장자리 띠 끝까지) */
  target(v: number) {
    v = Math.max(0, Math.min(1, v));
    if (Math.abs(v - this.want) < 1e-4) return;
    this.want = v; this.kick();
  }
  /** 물을 마셨다: 물빛이 한 번 스치고 금이 잦아든다 */
  splash() { this.wash = 1; this.want = 0; this.kick(); }

  private kick() { if (!this.raf) this.raf = requestAnimationFrame(() => this.frame()); }

  private frame() {
    this.raf = 0;
    const d = this.want - this.shown;
    // 번질 때는 천천히 (초당 4%) · 잦아들 때는 빠르게 (1.4초 안에)
    this.shown += d > 0 ? Math.min(d, 0.004) : Math.max(d, -0.012);
    if (this.wash > 0) { this.wash = Math.max(0, this.wash - 0.02); if (this.wash === 0) this.drawn = -1; } // 물빛이 끝난 장면도 한 번 지운다
    this.draw();
    if (Math.abs(this.want - this.shown) > 1e-4 || this.wash > 0) this.kick();
  }

  private build() {
    this.dpr = Math.min(1.5, devicePixelRatio || 1);
    this.W = innerWidth; this.H = innerHeight;
    this.cv.width = Math.round(this.W * this.dpr); this.cv.height = Math.round(this.H * this.dpr);
    const W = this.W, H = this.H, reach = Math.min(W, H) * 0.17;
    let seed = 20727;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const depth = (x: number, y: number) => Math.max(0, Math.min(x, y, W - x, H - y)) / reach;
    // 거북등 금: 흔들린 격자 꼭짓점을 이웃끼리 잇는다 (칸마다 가끔 대각선으로 한 번 더 갈라진다) — 바닥의 마른 흙 무늬와 같은 결
    const c = Math.max(30, Math.min(48, Math.min(W, H) / 18));
    const nx = Math.ceil(W / c) + 2, ny = Math.ceil(H / c) + 2;
    const P: [number, number][] = [];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) P.push([(i - 0.5) * c + (rnd() - 0.5) * c * 0.76, (j - 0.5) * c + (rnd() - 0.5) * c * 0.76]);
    const at = (i: number, j: number) => P[j * nx + i];
    const segs: Seg[] = [];
    const edge = (a: [number, number], b: [number, number]) => {
      const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dd = depth(mx, my);
      if (dd > 1.02) return;
      const dx = b[0] - a[0], dy = b[1] - a[1], k = (rnd() - 0.5) * 0.26;
      const kx = mx - dy * k, ky = my + dx * k;   // 가운데가 조금 꺾인 금
      const d = Math.min(1, dd * 0.84 + rnd() * 0.16), w = 2.7 * (1 - dd * 0.55);
      segs.push({ x0: a[0], y0: a[1], x1: kx, y1: ky, d, w }, { x0: kx, y0: ky, x1: b[0], y1: b[1], d, w });
    };
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      if (i + 1 < nx) edge(at(i, j), at(i + 1, j));
      if (j + 1 < ny) edge(at(i, j), at(i, j + 1));
      if (i + 1 < nx && j + 1 < ny && rnd() < 0.3) { if (rnd() < 0.5) edge(at(i, j), at(i + 1, j + 1)); else edge(at(i + 1, j), at(i, j + 1)); }
    }
    this.segs = segs;
  }

  private draw() {
    if (!this.W || this.W !== innerWidth || this.H !== innerHeight) { this.build(); this.drawn = -1; }
    const L = this.shown;
    if (Math.abs(L - this.drawn) < 0.003 && this.wash <= 0) return;
    this.drawn = L;
    const g = this.g, W = this.W, H = this.H, reach = Math.min(W, H) * 0.17;
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    this.cv.style.display = L > 0.002 || this.wash > 0 ? '' : 'none';
    if (L <= 0.002 && this.wash <= 0) return;
    // 가장자리에 앉은 마른 먼지빛 (갈증만큼 안쪽으로)
    const band = reach * (0.35 + L * 0.85), a = 0.26 * L;
    const fill = (x0: number, y0: number, x1: number, y1: number, rx: number, ry: number, rw: number, rh: number) => {
      const gr = g.createLinearGradient(x0, y0, x1, y1);
      gr.addColorStop(0, `rgba(96,66,34,${a})`); gr.addColorStop(1, 'rgba(96,66,34,0)');
      g.fillStyle = gr; g.fillRect(rx, ry, rw, rh);
    };
    fill(0, 0, 0, band, 0, 0, W, band); fill(0, H, 0, H - band, 0, H - band, W, band);
    fill(0, 0, band, 0, 0, 0, band, H); fill(W, 0, W - band, 0, W - band, 0, band, H);
    // 금: 어두운 틈 + 오른쪽 아래로 한 칸 비킨 소금빛 테두리
    g.lineCap = 'round';
    for (const pass of [0, 1]) {
      for (const s of this.segs) {
        if (s.d > L) continue;
        const fade = Math.min(1, (L - s.d) * 12), wide = s.w * (0.65 + Math.min(1, (L - s.d) * 2.5) * 0.75); // 먼저 생긴 금일수록 더 벌어진다
        if (pass === 0) { g.strokeStyle = `rgba(232,214,178,${0.3 * fade})`; g.lineWidth = Math.max(0.6, wide * 0.5); g.beginPath(); g.moveTo(s.x0 + 1.2, s.y0 + 1.2); g.lineTo(s.x1 + 1.2, s.y1 + 1.2); g.stroke(); }
        else { g.strokeStyle = `rgba(30,18,9,${0.8 * fade})`; g.lineWidth = Math.max(0.7, wide); g.beginPath(); g.moveTo(s.x0, s.y0); g.lineTo(s.x1, s.y1); g.stroke(); }
      }
    }
    // 마셨을 때: 가장자리부터 물빛이 한 번 스민다
    if (this.wash > 0) {
      const w = this.wash, gr = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.75);
      gr.addColorStop(0, 'rgba(150,210,235,0)'); gr.addColorStop(1, `rgba(150,210,235,${0.28 * w * (1 - w) * 4 * 0.6})`);
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
    }
  }
}
