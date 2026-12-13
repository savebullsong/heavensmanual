// 184차 파우더 더스팅 연출 — 185차: 가방(강화 창) 줄의 작은 장비 그림 위에서 그대로 (크게 키우면 도트가 뭉개져 보기 싫다)
//   장비 그림 위로 고운 가루가 흩뿌려져 내려앉아 반짝이고 → 가운데에 작은 빛이 생겨 번지다가
//   성공: 번쩍 빛나며 빛살이 돌고 그림 둘레에 반짝임이 남는다 · 실패: 번지던 빛이 후드득 아래로 떨어져 줄 바닥에 흩어지고 그림이 잠깐 어두워진다
//   그림 자체는 건드리지 않는다 (원래 크기 그대로) — 그 위에 투명한 캔버스를 얹어 가루 · 빛만 기기 화소로 곱게 그린다
import * as sfx from './sfx.ts';

const POWDER = ['#e8fbff', '#b8e6ec', '#c4b4ec', '#ffffff', '#9adcd8'];
type Grain = { x: number; y: number; vx: number; vy: number; r: number; c: string; stop: number; tw?: number; dead?: boolean };
type Shard = { x: number; y: number; vx: number; vy: number; r: number; c: string; life: number; bounced: boolean };
const ease = (t: number) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
const PAD = 46; // 그림 둘레로 빛 · 가루가 번질 여백 (CSS 픽셀)

/** icon: 줄의 장비 그림 · ok: 성공인가 · cap: 연출하는 동안 바꿔 쓸 글 칸(끝나면 되돌린다)과 그 글 — 연출이 끝나면 풀린다 */
export function dustFx(icon: HTMLElement, ok: boolean, cap?: HTMLElement | null, capText = ''): Promise<void> {
  return new Promise((resolve) => {
    const rc = icon.getBoundingClientRect();
    const S = Math.max(16, Math.min(rc.width, rc.height));
    const W = Math.round(rc.width + PAD * 2), H = Math.round(rc.height + PAD * 2);
    const stage = document.createElement('div');
    stage.className = 'dust-mini';
    Object.assign(stage.style, { left: `${Math.round(rc.left - PAD)}px`, top: `${Math.round(rc.top - PAD)}px`, width: `${W}px`, height: `${H}px` });
    const cv = document.createElement('canvas');
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr;
    stage.appendChild(cv);
    document.body.appendChild(stage);
    const g = cv.getContext('2d')!;
    g.scale(dpr, dpr);
    const oldCap = cap?.textContent ?? null;
    if (cap && capText) cap.textContent = capText;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cx = W / 2, cy = H / 2, floorY = cy + S / 2 + 5;
    const T_DUST = reduce ? 200 : 900, T_CORE = reduce ? 400 : 1550, T_END = reduce ? 800 : ok ? 2350 : 2650;
    const grains: Grain[] = [], shards: Shard[] = [];
    let last = performance.now(); const t0 = last;
    let emit = 0, broke = false, flashed = false;
    sfx.sift();
    setTimeout(() => sfx.sparkle(), reduce ? 150 : 800);
    const finish = () => {
      icon.classList.remove('dust-ok', 'dust-dim');
      if (cap && oldCap !== null && cap.isConnected && cap.textContent === capText) cap.textContent = oldCap;
      stage.remove();
      resolve();
    };
    const draw = (now: number) => {
      const t = now - t0, dt = Math.min(0.05, (now - last) / 1000); last = now;
      g.clearRect(0, 0, W, H);
      // 1) 가루: 그림 위쪽에서 흩뿌려져 그림 위에 내려앉는다
      if (t < T_DUST) {
        emit += dt * (reduce ? 40 : 110);
        while (emit >= 1) {
          emit -= 1;
          grains.push({ x: cx + (Math.random() - 0.5) * S * 1.05, y: cy - S * (0.75 + Math.random() * 0.55), vx: (Math.random() - 0.5) * 6, vy: 14 + Math.random() * 18,
            r: 0.45 + Math.random() * 0.75, c: POWDER[Math.floor(Math.random() * POWDER.length)], stop: cy - S * 0.38 + Math.random() * S * 0.76 });
        }
      }
      for (const q of grains) {
        if (q.dead) continue;
        if (q.tw === undefined) {
          q.vy += 60 * dt; q.x += (q.vx + Math.sin(now / 90 + q.r * 9) * 4) * dt; q.y += q.vy * dt;
          if (q.y >= q.stop) q.tw = 0.3 + Math.random() * 0.3;
          g.globalAlpha = 0.9; g.fillStyle = q.c; g.beginPath(); g.arc(q.x, q.y, q.r, 0, Math.PI * 2); g.fill();
        } else {
          q.tw -= dt;
          if (t > T_DUST + 120) { const k = Math.min(1, dt * 3.4); q.x += (cx - q.x) * k; q.y += (cy - q.y) * k; } // 2) 가운데로 빨려 든다
          const s = q.r * (1.2 + Math.max(0, q.tw) * 2.4);
          g.globalAlpha = 0.35 + Math.min(1, Math.max(0, q.tw) * 3) * 0.6; g.fillStyle = q.c;
          g.fillRect(q.x - s, q.y - 0.3, s * 2, 0.6); g.fillRect(q.x - 0.3, q.y - s, 0.6, s * 2);
          if (t > T_CORE - 150 && Math.hypot(q.x - cx, q.y - cy) < S * 0.08) q.dead = true;
        }
      }
      g.globalAlpha = 1;
      // 3) 가운데의 작은 빛이 번진다
      if (t > T_DUST - 150 && !broke) {
        const k = ease((t - (T_DUST - 150)) / (T_CORE - T_DUST + 150));
        const wob = 1 + Math.sin(now / 45) * 0.05 + (!ok && t > T_CORE ? (Math.random() - 0.5) * 0.2 : 0);
        const R = S * (0.05 + (ok ? 0.5 : 0.6) * k) * wob;
        g.globalCompositeOperation = 'lighter';
        const lg = g.createRadialGradient(cx, cy, 0, cx, cy, Math.max(1, R));
        lg.addColorStop(0, 'rgba(255,255,255,.95)'); lg.addColorStop(0.3, 'rgba(214,248,255,.7)'); lg.addColorStop(0.65, 'rgba(150,200,236,.28)'); lg.addColorStop(1, 'rgba(150,180,236,0)');
        g.fillStyle = lg; g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fill();
        g.globalCompositeOperation = 'source-over';
      }
      // 4a) 성공: 번쩍 — 하얗게 터지고 빛살이 돌고, 그림 둘레에 반짝임이 남는다
      if (ok && t >= T_CORE) {
        if (!flashed) { flashed = true; sfx.sparkle(true); icon.classList.add('dust-ok'); }
        const u = Math.min(1, (t - T_CORE) / (T_END - T_CORE));
        g.globalCompositeOperation = 'lighter';
        const R = S * (0.55 + 1.0 * ease(Math.min(1, u * 3)));
        const fg = g.createRadialGradient(cx, cy, 0, cx, cy, R);
        fg.addColorStop(0, `rgba(255,255,255,${0.95 * (1 - u)})`); fg.addColorStop(0.4, `rgba(220,250,255,${0.5 * (1 - u)})`); fg.addColorStop(1, 'rgba(200,230,255,0)');
        g.fillStyle = fg; g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fill();
        g.save(); g.translate(cx, cy); g.rotate(u * 0.8);
        for (let k = 0; k < 8; k++) { // 빛살
          g.rotate(Math.PI / 4);
          const len = S * (0.7 + (k % 2) * 0.45) * (0.45 + ease(Math.min(1, u * 2.5)));
          const rg = g.createLinearGradient(0, 0, len, 0);
          rg.addColorStop(0, `rgba(255,255,255,${0.75 * (1 - u)})`); rg.addColorStop(1, 'rgba(255,255,255,0)');
          g.fillStyle = rg; g.beginPath(); g.moveTo(0, -0.9); g.lineTo(len, 0); g.lineTo(0, 0.9); g.fill();
        }
        g.restore();
        for (let k = 0; k < 6; k++) { // 둘레에 남는 반짝임
          const a = (k / 6) * Math.PI * 2 + now / 700, rr = S * (0.62 + 0.06 * Math.sin(now / 180 + k));
          const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr, s = 1.2 + 1.3 * Math.abs(Math.sin(now / 140 + k * 1.7));
          g.fillStyle = `rgba(232,251,255,${Math.min(1, u * 3) * (1 - u * 0.6)})`;
          g.fillRect(x - s, y - 0.4, s * 2, 0.8); g.fillRect(x - 0.4, y - s, 0.8, s * 2);
        }
        g.globalCompositeOperation = 'source-over';
      }
      // 4b) 실패: 번지던 빛이 후드득 아래로 떨어져 줄 바닥에 흩어진다
      if (!ok && t >= T_CORE + 180) {
        if (!broke) {
          broke = true; sfx.sift(); icon.classList.add('dust-dim');
          for (let k = 0; k < 46; k++) { const a = Math.random() * Math.PI * 2, rr = Math.sqrt(Math.random()) * S * 0.5; shards.push({ x: cx + Math.cos(a) * rr, y: cy + Math.sin(a) * rr, vx: (Math.random() - 0.5) * 24, vy: -6 - Math.random() * 16, r: 0.5 + Math.random() * 0.8, c: POWDER[k % POWDER.length], life: 1, bounced: false }); }
        }
        for (const q of shards) {
          q.vy += 230 * dt; q.x += q.vx * dt; q.y += q.vy * dt;
          if (q.y > floorY && !q.bounced) { q.bounced = true; q.vy *= -0.25; q.vx *= 1.7; q.y = floorY; }
          if (q.bounced) { q.life -= dt * 1.3; if (q.y > floorY) { q.y = floorY; q.vy = 0; } }
          if (q.life <= 0) continue;
          g.globalAlpha = Math.max(0, q.life) * (q.bounced ? 0.75 : 0.95);
          g.fillStyle = q.bounced ? '#9a94b2' : q.c;
          g.beginPath(); g.arc(q.x, q.y, q.r, 0, Math.PI * 2); g.fill();
        }
        g.globalAlpha = 1;
      }
      if (t < T_END && icon.isConnected) { requestAnimationFrame(draw); return; }
      finish();
    };
    requestAnimationFrame(draw);
  });
}
