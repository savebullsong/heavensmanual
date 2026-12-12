// 160차 천국 오락실 — 메뉴 셋에 맞는 아주 간단한 미니게임 (눌러서 하는 한 손 게임)
//   0 격투: 오가는 막대가 가운데 빛 칸에 들었을 때 눌러 친다 — 먼저 세 대 맞히는 쪽이 이긴다 (빛 칸은 판마다 좁아지고 막대는 빨라진다)
//   1 인형 뽑기: 오가는 집게를 눌러 내린다 — 인형 한가운데를 잡으면 들어 올리고, 올라가는 길에 가끔 미끄러진다
//   2 리듬: 세 줄로 떨어지는 음표를 판정선에서 누른다 (화면의 줄 · A S D · ← ↓ →) — 열여덟 개 중 열셋을 맞히면 이긴다
import { audioContext } from './sfx.ts';

export interface ArcadeText { title: [string, string, string]; how: [string, string, string]; start: string; win: string; lose: string; you: string; cpu: string; hit: string; miss: string; slip: string; perfect: string; good: string; tap: string }

const C = { bg: '#0a0618', grid: 'rgba(160,120,255,0.08)', neon: '#ff4fd8', neon2: '#46e6ff', gold: '#ffd76a', text: '#f4ecff', dim: '#8a7aa8' };

function beep(freq: number, dur = 0.08, type: OscillatorType = 'square', vol = 0.05) {
  const ac = audioContext(); if (!ac) return;
  try {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = freq; g.gain.value = vol;
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
    o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + dur + 0.02);
  } catch { /* 소리 없이 */ }
}

/** 게임 하나를 띄우고 이겼는지 돌려준다 (닫으면 진 것으로) */
export function playArcade(kind: 0 | 1 | 2, L: ArcadeText): Promise<boolean> {
  return new Promise((resolve) => {
    const wrap = document.createElement('div'); wrap.className = 'arcade-wrap';
    const box = document.createElement('div'); box.className = 'arcade-box';
    box.innerHTML = `<div class="arc-head"><b></b><button class="arc-x" type="button">✕</button></div><canvas class="arc-cv"></canvas><p class="arc-how"></p>`;
    (box.querySelector('.arc-head b') as HTMLElement).textContent = L.title[kind];
    (box.querySelector('.arc-how') as HTMLElement).textContent = L.how[kind];
    wrap.appendChild(box); document.body.appendChild(wrap);
    const cv = box.querySelector('.arc-cv') as HTMLCanvasElement;
    const W = 320, H = 360, dpr = Math.min(3, devicePixelRatio || 1); // 175차: 2 → 3
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = `${W}px`; cv.style.height = `${H}px`;
    const g = cv.getContext('2d')!; g.scale(dpr, dpr);
    let over = false, raf = 0, last = performance.now();
    const finish = (win: boolean) => { if (over) return; over = true; setTimeout(() => { cancelAnimationFrame(raf); removeEventListener('keydown', onKey); wrap.remove(); resolve(win); }, 1400); };
    (box.querySelector('.arc-x') as HTMLButtonElement).onclick = () => { over = true; cancelAnimationFrame(raf); removeEventListener('keydown', onKey); wrap.remove(); resolve(false); };
    const press = (lane = -1) => { if (!over) game.press(lane); };
    const onKey = (e: KeyboardEvent) => {
      const k = e.code;
      if (kind === 2) { const lane = k === 'KeyA' || k === 'ArrowLeft' ? 0 : k === 'KeyS' || k === 'ArrowDown' ? 1 : k === 'KeyD' || k === 'ArrowRight' ? 2 : -1; if (lane >= 0) { e.preventDefault(); press(lane); } return; }
      if (k === 'Space' || k === 'Enter') { e.preventDefault(); press(); }
    };
    addEventListener('keydown', onKey);
    cv.onpointerdown = (e) => { const r = cv.getBoundingClientRect(); press(kind === 2 ? Math.min(2, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * 3))) : -1); };
    // 배경: 네온 격자 · 화면 테두리
    const frameBg = (t: number) => {
      g.fillStyle = C.bg; g.fillRect(0, 0, W, H);
      g.strokeStyle = C.grid; g.lineWidth = 1;
      for (let x = 0; x <= W; x += 20) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
      for (let y = (t * 20) % 20; y <= H; y += 20) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    };
    const banner = (txt: string, col: string) => {
      g.save(); g.font = '900 30px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.shadowColor = col; g.shadowBlur = 18; g.fillStyle = col; g.fillText(txt, W / 2, H / 2); g.restore();
    };
    const text = (s: string, x: number, y: number, col = C.text, size = 13, align: CanvasTextAlign = 'center', weight = 800) => { g.font = `${weight} ${size}px system-ui, sans-serif`; g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y); };
    let result: '' | 'win' | 'lose' = '';
    const end = (win: boolean) => { result = win ? 'win' : 'lose'; if (win) { beep(660, 0.1); setTimeout(() => beep(880, 0.12), 110); setTimeout(() => beep(1320, 0.2, 'triangle'), 230); } else { beep(220, 0.25, 'sawtooth'); } finish(win); };

    // ── 0 격투 ──
    const fight = () => {
      let you = 3, cpu = 3, pos = 0, dir = 1, speed = 0.9, zone = 0.22, flash = 0, flashWho: 'you' | 'cpu' | '' = '', msg = '', msgT = 0, cool = 0;
      const fighter = (x: number, col: string, face: 1 | -1, hurt: number, punch: number) => {
        g.save(); g.translate(x, 230); if (hurt > 0) g.translate(-face * 6 * hurt, 0);
        g.fillStyle = 'rgba(0,0,0,0.4)'; g.beginPath(); g.ellipse(0, 52, 26, 6, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = col; g.fillRect(-10, -10, 20, 36); g.fillRect(-12, 26, 9, 26); g.fillRect(3, 26, 9, 26); // 몸 · 다리
        g.fillStyle = '#f0c8a0'; g.beginPath(); g.arc(0, -22, 12, 0, Math.PI * 2); g.fill(); // 머리
        g.fillStyle = col; g.fillRect(-12, -36, 24, 7); // 머리띠
        const reach = 14 + punch * 26; g.fillStyle = '#f0c8a0'; g.fillRect(face > 0 ? 8 : -8 - reach, -4, reach, 8); g.fillStyle = '#e83a4a'; g.fillRect(face > 0 ? 8 + reach - 9 : -8 - reach, -6, 9, 12); // 팔 · 장갑
        g.restore();
      };
      let punchY = 0, punchC = 0;
      return {
        press() {
          if (result || cool > 0) return;
          cool = 0.25;
          const c = 0.5, inZone = Math.abs(pos - c) <= zone / 2;
          if (inZone) { cpu--; flashWho = 'cpu'; punchY = 1; msg = L.hit; beep(520, 0.06); beep(180, 0.12, 'sawtooth', 0.06); }
          else { you--; flashWho = 'you'; punchC = 1; msg = L.miss; beep(140, 0.15, 'sawtooth', 0.06); }
          flash = 0.35; msgT = 0.7; zone = Math.max(0.09, zone * 0.84); speed *= 1.14;
          if (cpu <= 0) end(true); else if (you <= 0) end(false);
        },
        step(dt: number, t: number) {
          if (!result) { pos += dir * speed * dt; if (pos > 1) { pos = 1; dir = -1; } if (pos < 0) { pos = 0; dir = 1; } }
          cool -= dt; flash = Math.max(0, flash - dt); msgT -= dt; punchY = Math.max(0, punchY - dt * 4); punchC = Math.max(0, punchC - dt * 4);
          frameBg(t);
          // 체력
          const bar = (x: number, n: number, col: string, lab: string, right: boolean) => { text(lab, right ? x + 120 : x, 26, C.text, 12, right ? 'right' : 'left'); for (let k = 0; k < 3; k++) { g.fillStyle = k < n ? col : 'rgba(255,255,255,0.12)'; g.fillRect(right ? x + 120 - (k + 1) * 38 : x + k * 38, 36, 34, 10); } };
          bar(16, you, C.neon2, L.you, false); bar(184, cpu, C.neon, L.cpu, true);
          // 바닥
          g.fillStyle = 'rgba(255,79,216,0.18)'; g.fillRect(0, 282, W, 2);
          fighter(110, '#2a6ad8', 1, flashWho === 'you' ? flash : 0, punchY);
          fighter(210, '#c8283a', -1, flashWho === 'cpu' ? flash : 0, punchC);
          // 타이밍 막대
          const bx = 30, bw = W - 60, by = 316;
          g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(bx, by, bw, 16);
          g.fillStyle = 'rgba(255,215,106,0.85)'; g.fillRect(bx + bw * (0.5 - zone / 2), by, bw * zone, 16);
          g.fillStyle = '#ffffff'; g.shadowColor = C.neon2; g.shadowBlur = 10; g.fillRect(bx + bw * pos - 2, by - 5, 4, 26); g.shadowBlur = 0;
          if (msgT > 0) text(msg, W / 2, 96, flashWho === 'cpu' ? C.gold : '#ff7a8a', 22, 'center', 900);
          if (flash > 0) { g.fillStyle = `rgba(255,255,255,${flash * 0.25})`; g.fillRect(0, 0, W, H); }
        },
      };
    };

    // ── 1 인형 뽑기 ──
    const claw = () => {
      const prizes = Array.from({ length: 5 }, (_, k) => ({ x: 64 + k * 50 + (Math.random() - 0.5) * 14, col: ['#ffb3d9', '#b3e6ff', '#fff0a8', '#c8b3ff', '#b8f0c8'][k], kind: k % 3, got: false }));
      let cx = 60, dir = 1, phase: 'move' | 'down' | 'up' | 'carry' | 'done' = 'move', cy = 60, held: (typeof prizes)[number] | null = null, slipAt = -1, msg = '', msgT = 0;
      const drawPrize = (x: number, y: number, col: string, kind: number) => {
        g.fillStyle = col; g.beginPath(); g.arc(x, y, 15, 0, Math.PI * 2); g.fill();
        if (kind === 0) { g.beginPath(); g.arc(x - 10, y - 12, 6, 0, Math.PI * 2); g.arc(x + 10, y - 12, 6, 0, Math.PI * 2); g.fill(); } // 곰 귀
        if (kind === 1) { g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.ellipse(x - 14, y - 2, 8, 5, -0.5, 0, Math.PI * 2); g.ellipse(x + 14, y - 2, 8, 5, 0.5, 0, Math.PI * 2); g.fill(); } // 천사 날개
        if (kind === 2) { g.strokeStyle = C.gold; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y - 18, 9, 3, 0, 0, Math.PI * 2); g.stroke(); } // 후광
        g.fillStyle = '#2a1830'; g.fillRect(x - 6, y - 3, 3, 3); g.fillRect(x + 3, y - 3, 3, 3); g.fillRect(x - 2, y + 4, 4, 2);
      };
      return {
        press() { if (phase === 'move' && !result) { phase = 'down'; beep(330, 0.08); } },
        step(dt: number, t: number) {
          if (phase === 'move') { cx += dir * 120 * dt; if (cx > W - 40) { cx = W - 40; dir = -1; } if (cx < 60) { cx = 60; dir = 1; } }
          else if (phase === 'down') { cy += 150 * dt; if (cy >= 258) { cy = 258; const p = prizes.filter((q) => !q.got).sort((a, b) => Math.abs(a.x - cx) - Math.abs(b.x - cx))[0]; held = p && Math.abs(p.x - cx) < 11 ? p : null; if (held) { held.got = true; beep(660, 0.06); slipAt = Math.random() < 0.28 ? 150 + Math.random() * 80 : -1; } phase = 'up'; } }
          else if (phase === 'up') { cy -= 110 * dt; if (held && slipAt > 0 && cy < slipAt) { held.got = false; held = null; slipAt = -1; msg = L.slip; msgT = 1.4; beep(200, 0.2, 'sawtooth'); } if (cy <= 60) { cy = 60; phase = held ? 'carry' : 'done'; if (!held) end(false); } }
          else if (phase === 'carry') { cx -= 110 * dt; if (cx <= 34) { cx = 34; phase = 'done'; end(true); } }
          msgT -= dt;
          frameBg(t);
          // 기계 유리 상자
          g.strokeStyle = C.neon; g.lineWidth = 3; g.shadowColor = C.neon; g.shadowBlur = 12; g.strokeRect(14, 40, W - 28, 260); g.shadowBlur = 0;
          g.fillStyle = 'rgba(120,200,255,0.05)'; g.fillRect(14, 40, W - 28, 260);
          g.fillStyle = '#1a1030'; g.fillRect(16, 46, 36, 248); text('↓', 34, 180, C.gold, 18); // 내보내는 구멍
          g.fillStyle = 'rgba(255,255,255,0.06)'; g.fillRect(54, 276, W - 70, 22);
          for (const p of prizes) if (!p.got) drawPrize(p.x, 270, p.col, p.kind);
          // 집게
          g.strokeStyle = '#d8d8e8'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, 40); g.lineTo(cx, cy - 10); g.stroke();
          g.fillStyle = '#c8c8d8'; g.fillRect(cx - 10, cy - 14, 20, 8);
          const open = phase === 'move' || phase === 'down' ? 1 : 0.3;
          g.beginPath(); g.moveTo(cx - 8, cy - 6); g.lineTo(cx - 8 - 8 * open, cy + 10); g.moveTo(cx + 8, cy - 6); g.lineTo(cx + 8 + 8 * open, cy + 10); g.stroke();
          if (held) drawPrize(cx, cy + 16, held.col, held.kind);
          g.fillStyle = C.neon2; g.fillRect(14, 310, W - 28, 2);
          if (phase === 'move') text(L.tap, W / 2, 332, C.dim, 12);
          if (msgT > 0) text(msg, W / 2, 110, '#ff7a8a', 20, 'center', 900);
        },
      };
    };

    // ── 2 리듬 ──
    const rhythm = () => {
      const N = 18, need = 13, lead = 1.6, gap = 0.48;
      const notes = Array.from({ length: N }, (_, k) => ({ lane: Math.floor(Math.random() * 3), at: lead + k * gap * (k % 4 === 3 ? 1.4 : 1) + (k > 8 ? -0.05 * (k - 8) : 0), hit: '' as '' | 'p' | 'g' | 'm' }));
      let t0 = -1, judged = 0, ok = 0, combo = 0, msg = '', msgT = 0, lanePulse = [0, 0, 0];
      const laneX = (l: number) => 60 + l * 100, hitY = 300, fall = 260; // 판정선 · 떨어지는 길이 (1.0초)
      const tones = [523, 659, 784];
      return {
        press(lane: number) {
          if (lane < 0 || result || t0 < 0) return;
          lanePulse[lane] = 0.25;
          const now = (performance.now() - t0) / 1000;
          const n = notes.filter((q) => !q.hit && q.lane === lane).sort((a, b) => Math.abs(a.at - now) - Math.abs(b.at - now))[0];
          if (!n) return;
          const d = Math.abs(n.at - now);
          if (d <= 0.12) { n.hit = 'p'; ok++; combo++; msg = L.perfect; msgT = 0.5; beep(tones[lane], 0.09, 'triangle', 0.07); judged++; }
          else if (d <= 0.22) { n.hit = 'g'; ok++; combo++; msg = L.good; msgT = 0.5; beep(tones[lane], 0.07, 'square', 0.05); judged++; }
        },
        step(_dt: number, t: number) {
          if (t0 < 0) t0 = performance.now();
          const now = (performance.now() - t0) / 1000;
          for (const n of notes) if (!n.hit && now - n.at > 0.22) { n.hit = 'm'; judged++; combo = 0; msg = 'MISS'; msgT = 0.45; }
          if (!result && judged >= N) end(ok >= need);
          lanePulse = lanePulse.map((v) => Math.max(0, v - _dt));
          msgT -= _dt;
          frameBg(t);
          for (let l = 0; l < 3; l++) {
            const x = laneX(l);
            g.fillStyle = `rgba(70,230,255,${0.05 + lanePulse[l] * 0.6})`; g.fillRect(x - 40, 30, 80, hitY + 20 - 30);
            g.strokeStyle = 'rgba(160,120,255,0.25)'; g.lineWidth = 1; g.strokeRect(x - 40, 30, 80, hitY + 20 - 30);
            text(['A', 'S', 'D'][l], x, hitY + 34, C.dim, 11);
          }
          g.fillStyle = C.gold; g.shadowColor = C.gold; g.shadowBlur = 10; g.fillRect(14, hitY - 1, W - 28, 3); g.shadowBlur = 0;
          for (const n of notes) {
            if (n.hit === 'p' || n.hit === 'g') continue;
            const y = hitY - (n.at - now) * fall;
            if (y < 20 || y > hitY + 30) continue;
            const x = laneX(n.lane);
            g.fillStyle = n.hit === 'm' ? 'rgba(255,90,110,0.5)' : [C.neon, C.neon2, C.gold][n.lane];
            g.shadowColor = g.fillStyle as string; g.shadowBlur = 8; g.beginPath(); g.roundRect(x - 30, y - 7, 60, 14, 7); g.fill(); g.shadowBlur = 0;
          }
          text(`${ok} / ${need}`, W - 18, 16, ok >= need ? C.gold : C.text, 13, 'right');
          if (combo > 2) text(`${combo} COMBO`, 18, 16, C.neon2, 12, 'left');
          if (msgT > 0) text(msg, W / 2, 150, msg === 'MISS' ? '#ff7a8a' : C.gold, 20, 'center', 900);
        },
      };
    };

    const game: { press: (lane: number) => void; step: (dt: number, t: number) => void } = kind === 0 ? fight() : kind === 1 ? claw() : rhythm();
    let t = 0;
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
      game.step(dt, t);
      if (result) { g.fillStyle = 'rgba(10,6,24,0.55)'; g.fillRect(0, 0, W, H); banner(result === 'win' ? L.win : L.lose, result === 'win' ? C.gold : '#ff5a6a'); }
      if (!over || result) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  });
}
