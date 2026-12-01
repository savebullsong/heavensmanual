/**
 * 88차 소개 · 약관 페이지의 천국 하늘 (캔버스 한 장).
 * 위는 깊은 하늘빛, 아래로 갈수록 금빛 지평. 위 가운데 해무리와 느리게 흔들리는 빛줄기,
 * 멀고 · 중간 · 가까운 세 겹 구름이 서로 다른 빠르기로 흘러간다 (구름 그림은 처음에 한 번만 그려 둔다).
 */
interface Cloud { img: HTMLCanvasElement; x: number; y: number; v: number; a: number; layer: number }

const rnd = (a: number, b: number) => a + Math.random() * (b - a);

/** 구름 한 덩이: 겹친 솜뭉치(부드러운 원) → 위는 금빛, 아래는 푸른 그늘 */
function cloudSprite(w: number, h: number, tint: 'far' | 'mid' | 'near') {
  const c = document.createElement('canvas');
  c.width = Math.ceil(w); c.height = Math.ceil(h);
  const g = c.getContext('2d')!;
  const puffs = Math.round(rnd(14, 22));
  const base = h * 0.72;
  for (let i = 0; i < puffs; i++) {
    const t = i / (puffs - 1);
    const hump = Math.sin(t * Math.PI); // 가운데가 높다
    const r = h * (0.16 + 0.24 * hump * rnd(0.7, 1.1));
    const x = w * (0.1 + 0.8 * t) + rnd(-w * 0.04, w * 0.04);
    const y = base - r * rnd(0.35, 0.95) * (0.6 + hump * 0.6);
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(255,255,255,0.96)');
    gr.addColorStop(0.55, 'rgba(255,255,255,0.86)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  // 바닥은 평평하게 (구름 밑면)
  g.globalCompositeOperation = 'destination-out';
  const cut = g.createLinearGradient(0, base - h * 0.02, 0, base + h * 0.16);
  cut.addColorStop(0, 'rgba(0,0,0,0)'); cut.addColorStop(1, 'rgba(0,0,0,1)');
  g.fillStyle = cut; g.fillRect(0, base - h * 0.02, w, h);
  // 빛과 그늘 — 위는 따뜻하게, 아래는 하늘빛 그늘
  g.globalCompositeOperation = 'source-atop';
  const sh = g.createLinearGradient(0, 0, 0, h);
  if (tint === 'far') { sh.addColorStop(0, 'rgba(255,246,226,0.25)'); sh.addColorStop(0.75, 'rgba(176,196,228,0.5)'); sh.addColorStop(1, 'rgba(150,172,214,0.6)'); }
  else if (tint === 'mid') { sh.addColorStop(0, 'rgba(255,240,206,0.5)'); sh.addColorStop(0.55, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(170,184,220,0.55)'); }
  else { sh.addColorStop(0, 'rgba(255,232,186,0.6)'); sh.addColorStop(0.5, 'rgba(255,252,244,0)'); sh.addColorStop(1, 'rgba(196,186,214,0.5)'); }
  g.fillStyle = sh; g.fillRect(0, 0, w, h);
  return c;
}

export interface Sky { stop(): void }

export function startSky(cv: HTMLCanvasElement, opts: { animate?: boolean } = {}): Sky {
  const animate = opts.animate !== false && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ctx = cv.getContext('2d')!;
  let W = 0, H = 0, dpr = 1;
  let bg: HTMLCanvasElement | null = null;
  let clouds: Cloud[] = [];
  let raf = 0, last = 0, t = 0, stopped = false;

  const build = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = Math.max(1, Math.round(innerWidth * dpr)); H = Math.max(1, Math.round(innerHeight * dpr));
    cv.width = W; cv.height = H;
    // 하늘 바탕 (한 번 그려 둔다)
    bg = document.createElement('canvas'); bg.width = W; bg.height = H;
    const b = bg.getContext('2d')!;
    const sky = b.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#1f3f78'); sky.addColorStop(0.3, '#3f6eb0'); sky.addColorStop(0.58, '#8db6e2');
    sky.addColorStop(0.82, '#d9e4ee'); sky.addColorStop(1, '#f6e4bc');
    b.fillStyle = sky; b.fillRect(0, 0, W, H);
    const sx = W * 0.5, sy = H * 0.1, R = Math.max(W, H) * 0.75;
    const sun = b.createRadialGradient(sx, sy, 0, sx, sy, R);
    sun.addColorStop(0, 'rgba(255,250,232,0.95)'); sun.addColorStop(0.08, 'rgba(255,240,200,0.6)');
    sun.addColorStop(0.3, 'rgba(255,226,170,0.18)'); sun.addColorStop(1, 'rgba(255,226,170,0)');
    b.fillStyle = sun; b.fillRect(0, 0, W, H);
    // 지평의 금빛 안개
    const haze = b.createLinearGradient(0, H * 0.7, 0, H);
    haze.addColorStop(0, 'rgba(255,236,196,0)'); haze.addColorStop(1, 'rgba(255,230,180,0.55)');
    b.fillStyle = haze; b.fillRect(0, H * 0.7, W, H * 0.3);
    // 구름: 먼 것은 작고 흐리고 느리게, 가까운 것은 크고 진하고 빠르게
    clouds = [];
    const unit = Math.max(W, H * 1.2);
    const add = (layer: number, n: number) => {
      for (let i = 0; i < n; i++) {
        const tint = layer === 0 ? 'far' : layer === 1 ? 'mid' : 'near';
        const w = unit * (layer === 0 ? rnd(0.16, 0.26) : layer === 1 ? rnd(0.26, 0.4) : rnd(0.4, 0.62));
        const h = w * rnd(0.3, 0.42);
        const band = layer === 0 ? [0.28, 0.5] : layer === 1 ? [0.42, 0.72] : [0.62, 0.95];
        clouds.push({
          img: cloudSprite(w, h, tint), x: rnd(-w, W), y: H * rnd(band[0], band[1]) - h * 0.7,
          v: (layer === 0 ? rnd(4, 7) : layer === 1 ? rnd(9, 14) : rnd(16, 24)) * dpr * (Math.random() < 0.5 ? 1 : 1.15),
          a: layer === 0 ? rnd(0.5, 0.7) : layer === 1 ? rnd(0.75, 0.9) : rnd(0.88, 1), layer,
        });
      }
    };
    const portrait = H > W;
    add(0, portrait ? 6 : 8); add(1, portrait ? 5 : 6); add(2, portrait ? 4 : 5);
    clouds.sort((p, q) => p.layer - q.layer);
  };

  const draw = () => {
    if (!bg) return;
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.drawImage(bg, 0, 0);
    // 빛줄기 — 해무리에서 아래로 퍼지는 옅은 빛, 아주 느리게 흔들린다
    const sx = W * 0.5, sy = H * 0.1, L = Math.hypot(W, H);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 9; i++) {
      const ang = Math.PI / 2 + (i - 4) * 0.2 + Math.sin(t * 0.07 + i * 1.7) * 0.05;
      const spread = 0.035 + (i % 3) * 0.012;
      const a = 0.035 + 0.025 * (0.5 + 0.5 * Math.sin(t * 0.25 + i * 2.1));
      const gr = ctx.createLinearGradient(sx, sy, sx + Math.cos(ang) * L * 0.8, sy + Math.sin(ang) * L * 0.8);
      gr.addColorStop(0, `rgba(255,244,214,${a * 2})`); gr.addColorStop(1, 'rgba(255,244,214,0)');
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + Math.cos(ang - spread) * L, sy + Math.sin(ang - spread) * L);
      ctx.lineTo(sx + Math.cos(ang + spread) * L, sy + Math.sin(ang + spread) * L);
      ctx.closePath(); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
    for (const c of clouds) {
      ctx.globalAlpha = c.a;
      ctx.drawImage(c.img, Math.round(c.x), Math.round(c.y + Math.sin(t * 0.18 + c.v) * 2 * dpr));
    }
    ctx.globalAlpha = 1;
  };

  const tick = (now: number) => {
    if (stopped) return;
    raf = requestAnimationFrame(tick);
    if (document.hidden) { last = now; return; }
    const dt = Math.min(0.1, (now - (last || now)) / 1000);
    if (now - last < 32 && last) return; // 30번/초면 충분하다
    last = now;
    t += dt;
    for (const c of clouds) { c.x += c.v * dt; if (c.x > W + 10) c.x = -c.img.width - rnd(0, W * 0.2); }
    draw();
  };

  build(); draw();
  let rs = 0;
  const onResize = () => { clearTimeout(rs); rs = window.setTimeout(() => { build(); draw(); }, 160); };
  addEventListener('resize', onResize);
  if (animate) raf = requestAnimationFrame(tick);
  return { stop() { stopped = true; cancelAnimationFrame(raf); removeEventListener('resize', onResize); } };
}
