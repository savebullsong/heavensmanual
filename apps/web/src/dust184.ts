// 184차 파우더 더스팅 연출: 장비 그림 위로 에틸라 가루가 흩뿌려져 내려앉고, 가운데에서 작은 빛이 생겨 번진다 —
// 성공이면 번쩍 터지며 장비 둘레에 빛이 남고, 실패면 번지던 빛이 후드득 아래로 떨어져 바닥에 흩어진다.
// 강화 창(가루 뿌리기) 위에 그대로 덮어 그린다 (창 크기 그대로 · 끝나면 걷힌다)
import * as sfx from './sfx.ts';

const POWDER = ['#e8fbff', '#b8e6ec', '#c4b4ec', '#ffffff', '#9adcd8'];
type Grain = { x: number; y: number; vx: number; vy: number; r: number; c: string; stop: number; t: number; dead?: boolean; tw?: number };
type Shard = { x: number; y: number; vx: number; vy: number; r: number; c: string; life: number; bounced: boolean };

const ease = (t: number) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);

/** over: 덮을 창 · icon: 장비 그림(도트) · ok: 성공인가 — 연출이 끝나면 풀린다 */
export function dustFx(over: HTMLElement, icon: HTMLCanvasElement, ok: boolean, cap = ''): Promise<void> {
  return new Promise((resolve) => {
    const rc = over.getBoundingClientRect();
    const stage = document.createElement('div');
    stage.className = 'dust-stage';
    Object.assign(stage.style, { left: `${rc.left}px`, top: `${rc.top}px`, width: `${rc.width}px`, height: `${rc.height}px` });
    const cv = document.createElement('canvas');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = Math.max(1, Math.round(rc.width)), H = Math.max(1, Math.round(rc.height));
    cv.width = W * dpr; cv.height = H * dpr;
    stage.appendChild(cv);
    let capEl: HTMLElement | null = null;
    if (cap) { capEl = document.createElement('div'); capEl.className = 'dust-cap'; capEl.textContent = cap; stage.appendChild(capEl); }
    document.body.appendChild(stage);
    requestAnimationFrame(() => stage.classList.add('show'));
    const g = cv.getContext('2d')!;
    g.scale(dpr, dpr);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const S = Math.round(Math.min(W * 0.42, H * 0.32, 150)); // 장비 그림 크기
    const cx = W / 2, cy = Math.min(H * 0.46, H / 2 - 10);
    const floorY = cy + S * 0.72;
    const T_DUST = reduce ? 250 : 1300, T_CORE = reduce ? 500 : 2200, T_END = reduce ? 1000 : ok ? 3150 : 3500;
    const grains: Grain[] = [];
    const shards: Shard[] = [];
    let last = performance.now(), t0 = last, emit = 0, broke = false, flashed = false;
    sfx.sift();
    setTimeout(() => sfx.sparkle(), reduce ? 200 : 1150);
    const draw = (now: number) => {
      const t = now - t0, dt = Math.min(0.05, (now - last) / 1000); last = now;
      g.clearRect(0, 0, W, H);
      // 바닥 그림자 · 장비 그림
      const dim = !ok && t > T_CORE + 300 ? Math.min(1, (t - T_CORE - 300) / 600) : 0;
      g.save();
      g.globalAlpha = 0.5;
      const sh = g.createRadialGradient(cx, floorY, 2, cx, floorY, S * 0.6);
      sh.addColorStop(0, 'rgba(0,0,0,.55)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = sh; g.beginPath(); g.ellipse(cx, floorY, S * 0.6, S * 0.16, 0, 0, Math.PI * 2); g.fill();
      g.restore();
      g.imageSmoothingEnabled = false;
      const bob = Math.sin(t / 380) * 2;
      g.globalAlpha = 1 - dim * 0.28;
      g.drawImage(icon, cx - S / 2, cy - S / 2 + bob, S, S);
      g.globalAlpha = 1;
      // 1) 가루: 위에서 흩뿌려져 장비 위에 내려앉는다
      if (t < T_DUST) { emit += dt * (reduce ? 60 : 150); while (emit >= 1) { emit -= 1; grains.push({ x: cx + (Math.random() - 0.5) * S * 1.15, y: cy - S * (0.95 + Math.random() * 0.7), vx: (Math.random() - 0.5) * 14, vy: 40 + Math.random() * 60, r: 0.7 + Math.random() * 1.6, c: POWDER[Math.floor(Math.random() * POWDER.length)], stop: cy - S * 0.3 + Math.random() * S * 0.62, t: 0 }); } }
      for (const q of grains) {
        if (q.dead) continue;
        q.t += dt;
        if (q.tw === undefined) {
          q.vy += 150 * dt; q.x += (q.vx + Math.sin((q.t + q.r) * 7) * 10) * dt; q.y += q.vy * dt;
          if (q.y >= q.stop) q.tw = 0.35 + Math.random() * 0.3; // 내려앉아 반짝인다
          g.globalAlpha = 0.9; g.fillStyle = q.c; g.beginPath(); g.arc(q.x, q.y, q.r, 0, Math.PI * 2); g.fill();
        } else {
          q.tw -= dt;
          if (t > T_DUST + 200) { // 2) 내려앉은 가루가 가운데로 빨려 든다
            const k = Math.min(1, dt * 3.2); q.x += (cx - q.x) * k; q.y += (cy + bob - q.y) * k;
          }
          const a = Math.max(0, Math.min(1, q.tw * 3)) * 0.9 + 0.1;
          g.globalAlpha = a; g.fillStyle = q.c;
          g.fillRect(q.x - q.r * 1.6, q.y - 0.4, q.r * 3.2, 0.8); g.fillRect(q.x - 0.4, q.y - q.r * 1.6, 0.8, q.r * 3.2);
          if (t > T_CORE && Math.hypot(q.x - cx, q.y - cy) < S * 0.08) q.dead = true;
        }
      }
      g.globalAlpha = 1;
      // 3) 가운데의 작은 빛이 번진다
      if (t > T_DUST - 200 && !broke) {
        const k = ease((t - (T_DUST - 200)) / (T_CORE - T_DUST + 200));
        const wob = 1 + Math.sin(t / 45) * 0.05 + (!ok && t > T_CORE ? (Math.random() - 0.5) * 0.18 : 0);
        const R = S * (0.04 + (ok ? 0.5 : 0.62) * k) * wob;
        g.globalCompositeOperation = 'lighter';
        const lg = g.createRadialGradient(cx, cy + bob, 0, cx, cy + bob, Math.max(1, R));
        lg.addColorStop(0, 'rgba(255,255,255,.95)'); lg.addColorStop(0.25, 'rgba(214,248,255,.75)'); lg.addColorStop(0.6, 'rgba(150,200,236,.3)'); lg.addColorStop(1, 'rgba(150,180,236,0)');
        g.fillStyle = lg; g.beginPath(); g.arc(cx, cy + bob, R, 0, Math.PI * 2); g.fill();
        g.globalCompositeOperation = 'source-over';
      }
      if (capEl && t >= T_CORE) { capEl.style.opacity = '0'; capEl = null; } // 결과 장면에서는 '뿌리는 중' 글을 걷는다
      // 4a) 성공: 번쩍 — 하얗게 터지고, 빛살이 돌고, 장비 둘레에 빛이 남는다
      if (ok && t >= T_CORE) {
        if (!flashed) { flashed = true; sfx.sparkle(true); }
        const u = (t - T_CORE) / (T_END - T_CORE);
        g.globalCompositeOperation = 'lighter';
        const R = S * (0.6 + 3.2 * ease(Math.min(1, u * 3)));
        const fg = g.createRadialGradient(cx, cy, 0, cx, cy, R);
        fg.addColorStop(0, `rgba(255,255,255,${0.95 * (1 - u)})`); fg.addColorStop(0.35, `rgba(220,250,255,${0.55 * (1 - u)})`); fg.addColorStop(1, 'rgba(200,230,255,0)');
        g.fillStyle = fg; g.fillRect(0, 0, W, H);
        g.save(); g.translate(cx, cy); g.rotate(u * 0.9);
        for (let k = 0; k < 10; k++) { // 빛살
          g.rotate(Math.PI / 5);
          const len = S * (0.9 + (k % 2) * 0.6) * (0.4 + ease(Math.min(1, u * 2.5)));
          const rg = g.createLinearGradient(0, 0, len, 0);
          rg.addColorStop(0, `rgba(255,255,255,${0.7 * (1 - u)})`); rg.addColorStop(1, 'rgba(255,255,255,0)');
          g.fillStyle = rg; g.beginPath(); g.moveTo(0, -2.2); g.lineTo(len, 0); g.lineTo(0, 2.2); g.fill();
        }
        g.restore();
        for (let k = 0; k < 7; k++) { // 둘레에 남는 반짝임
          const a = k / 7 * Math.PI * 2 + t / 900, rr = S * (0.55 + 0.08 * Math.sin(t / 200 + k));
          const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr * 0.85, s = 2 + 2 * Math.abs(Math.sin(t / 160 + k * 1.7));
          g.fillStyle = `rgba(232,251,255,${Math.min(1, u * 3) * 0.9})`;
          g.fillRect(x - s, y - 0.6, s * 2, 1.2); g.fillRect(x - 0.6, y - s, 1.2, s * 2);
        }
        g.globalCompositeOperation = 'source-over';
      }
      // 4b) 실패: 번지던 빛이 후드득 아래로 떨어져 흩어진다
      if (!ok && t >= T_CORE + 300) {
        if (!broke) {
          broke = true; sfx.sift();
          for (let k = 0; k < 90; k++) { const a = Math.random() * Math.PI * 2, rr = Math.sqrt(Math.random()) * S * 0.6; shards.push({ x: cx + Math.cos(a) * rr, y: cy + Math.sin(a) * rr, vx: (Math.random() - 0.5) * 60, vy: -20 - Math.random() * 50, r: 0.8 + Math.random() * 1.8, c: POWDER[k % POWDER.length], life: 1, bounced: false }); }
        }
        for (const q of shards) {
          q.vy += 520 * dt; q.x += q.vx * dt; q.y += q.vy * dt;
          if (q.y > floorY + (q.r * 3) && !q.bounced) { q.bounced = true; q.vy *= -0.28; q.vx *= 1.6; q.y = floorY + q.r * 3; }
          if (q.bounced) q.life -= dt * 1.1;
          if (q.life <= 0) continue;
          g.globalAlpha = Math.max(0, q.life) * (q.bounced ? 0.7 : 0.95);
          g.fillStyle = q.bounced ? '#8e88a6' : q.c;
          g.beginPath(); g.arc(q.x, q.y, q.r, 0, Math.PI * 2); g.fill();
        }
        g.globalAlpha = 1;
      }
      if (t < T_END) { requestAnimationFrame(draw); return; }
      stage.classList.remove('show');
      setTimeout(() => { stage.remove(); }, 260);
      resolve();
    };
    requestAnimationFrame(draw);
  });
}
