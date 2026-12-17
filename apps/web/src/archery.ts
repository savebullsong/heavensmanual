// 228차 천궁대 양궁장 '천사 지키기' — 화면을 덮는 작은 판. 나는 움직이지 않고, 쏠 방향을 눌러 활을 쏜다.
// 뒤에 선 천사 셋을 지킨다: 악마가 뒷줄에 닿으면 천사가 하나씩 사라지고, 셋 다 사라지면 끝. 위에 점수 · 그만두기 · 끝나면 기록판.
// 모든 그림은 점으로 찍는다 (논리 해상도 360 × 높이, 정수 배로 키운다).
import type { Lang } from './i18n.ts';

type Kind = 'slow' | 'fast' | 'zig' | 'big' | 'sway' | 'dash' | 'cross' | 'ally';
interface Foe { k: Kind; x: number; y: number; vx: number; vy: number; hp: number; r: number; t: number; ph: number; hitT: number; dead?: boolean }
interface Arrow { x: number; y: number; vx: number; vy: number; life: number }
interface Puff { x: number; y: number; t: number; c: string; n: number }
interface Pop { x: number; y: number; t: number; s: string; c: string }

const PTS: Record<Kind, number> = { slow: 10, fast: 15, zig: 15, big: 25, sway: 15, dash: 20, cross: 30, ally: 0 };
const TX: Record<Lang, { score: string; quit: string; over: string; again: string; leave: string; best: string; board: string; boardOff: string; boardWait: string; angels: string; tip: string; ally: string; allyHit: string; newBest: string }> = {
  ko: { score: '점수', quit: '그만두기', over: '천사가 모두 사라졌다', again: '다시 하기', leave: '나가기', best: '내 최고 {n}', board: '천궁대 기록판', boardOff: '기록판은 아직 열리지 않았다 — 내 기록만 남는다.', boardWait: '기록판을 불러오는 중…', angels: '천사', tip: '쏠 방향을 누른다 · 날개 달린 지원군은 쏘지 않는다', ally: '지원군 도착 — 천사 하나가 돌아왔다', allyHit: '지원군을 쐈다', newBest: '새 최고 기록' },
  th: { score: 'คะแนน', quit: 'เลิกเล่น', over: 'เทวดาหายไปหมดแล้ว', again: 'เล่นอีก', leave: 'ออก', best: 'สูงสุดของฉัน {n}', board: 'กระดานกองธนูสวรรค์', boardOff: 'กระดานยังไม่เปิด — บันทึกไว้แค่ของฉัน', boardWait: 'กำลังโหลดกระดาน…', angels: 'เทวดา', tip: 'แตะทิศที่จะยิง · อย่ายิงกองหนุนที่มีปีก', ally: 'กองหนุนมาถึง — เทวดากลับมาหนึ่งองค์', allyHit: 'ยิงโดนกองหนุน', newBest: 'สถิติใหม่' },
  en: { score: 'Score', quit: 'Quit', over: 'All the angels are gone', again: 'Play again', leave: 'Leave', best: 'My best {n}', board: 'Sky Archers\' board', boardOff: 'The board isn\'t open yet — only your record is kept.', boardWait: 'Loading the board…', angels: 'Angels', tip: 'Tap a direction to shoot · don\'t shoot the winged reinforcements', ally: 'Reinforcements arrived — an angel is back', allyHit: 'You shot a reinforcement', newBest: 'New best' },
};

/** 점 그림 한 장: 글자 = 색 번호 (' ' 빈칸) */
function sprite(rows: string[], pal: Record<string, string>): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = rows[0].length; c.height = rows.length;
  const g = c.getContext('2d')!;
  rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) { const col = pal[r[x]]; if (col) { g.fillStyle = col; g.fillRect(x, y, 1, 1); } } });
  return c;
}
const IMP = ['  r    r  ', '  rr  rr  ', '   rrrr   ', '  rdrrdr  ', ' rrrYrYrr ', ' rrrrrrrr ', '  rrkkrr  ', ' r rrrr r ', ' r rrrr r ', '   r  r   ', '  rr  rr  '];
const HOUND = ['            ', '  b      b  ', ' bbb    bbb ', ' bbbbbbbbbb ', 'bbYbbbbbbYbb', 'bbbbbbbbbbbb', ' bbkkkkkkbb ', '  bbbbbbbb  ', '  b b  b b  '];
const WISP = ['   pp   ', '  pPPp  ', ' pPwwPp ', ' pPwwPp ', '  pPPp  ', '   pp   ', '  p  p  ', ' p    p '];
const BRUTE = ['  g          g  ', '  gg        gg  ', '   gggggggggg   ', '  gggggggggggg  ', ' ggYYggggggYYgg ', ' gggggggggggggg ', 'gggggkkkkkkggggg', 'ggggg kkkk ggggg', ' gggggggggggggg ', ' gggggggggggggg ', '  gggg    gggg  ', '  ggg      ggg  ', '  gg        gg  '];
const BAT = ['k          k', 'kk   kk   kk', 'kkk kkkk kkk', 'kkkkkYYkkkkk', ' kkkkkkkkkk ', '   kk  kk   '];
const DASHER = ['  o    o  ', ' ooo  ooo ', '  oooooo  ', ' ooYooYoo ', ' oooooooo ', 'oo oooo oo', 'o  o  o  o', '  o    o  '];
const CROSS = ['   ssss    ', ' sssssss  s', 'sYsssssssss', 'sssssssss  ', ' ssss ss   ', '  s    s   '];
const ALLY = ['w    hhhh    w', 'ww   hssh   ww', 'www  hssh  www', 'wwww  ss  wwww', ' wwwwwWWwwwww ', '  www WW www  ', '      WW      ', '     W  W     '];
const ANGEL = ['    HHHH    ', '   H    H   ', 'w   ssss   w', 'ww  sffs  ww', 'www  ss  www', 'wwwwWWWWwwww', ' wwWWWWWWww ', '  w WWWW w  ', '    WWWW    ', '    WWWW    ', '    W  W    '];
const ARCHER = ['   hhhh   ', '   hssh  b', '   sffs  b', '    ss  b ', '  AAAAAAb ', ' A AAAA b ', '   AAAA b ', '   AAAA  b', '   L  L  b', '   L  L   '];
const PAL: Record<string, string> = { r: '#c8382a', d: '#7a1a14', Y: '#ffe27a', k: '#1a1418', b: '#5a3a4a', p: '#8a5ad8', P: '#b88aff', w: '#f8f6f0', g: '#5a7a3a', o: '#d8742a', s: '#6a6470', h: '#4a3327', f: '#f2d2b0', W: '#ece6da', H: '#f0d27a', A: '#e8e2d4', L: '#c8bca4' };

export interface ArcheryOpts { lang: Lang; best: number; onEnd: (score: number) => Promise<{ list: { n: string; s: number }[] | null; best: number }>; sfx?: { shoot?: () => void; hit?: () => void; lose?: () => void } }

/** 판을 연다 — 닫힐 때 마지막 점수로 끝난다 */
export function openArchery(o: ArcheryOpts): Promise<number> {
  const L = TX[o.lang];
  const el = document.createElement('div'); el.className = 'archery';
  const cv = document.createElement('canvas'); cv.className = 'arch-cv';
  const top = document.createElement('div'); top.className = 'arch-top';
  const sc = document.createElement('b'); sc.className = 'arch-score';
  const hearts = document.createElement('span'); hearts.className = 'arch-angels';
  const quit = document.createElement('button'); quit.className = 'arch-quit'; quit.textContent = L.quit;
  top.append(hearts, sc, quit);
  const tip = document.createElement('p'); tip.className = 'arch-tip'; tip.textContent = L.tip;
  const over = document.createElement('div'); over.className = 'arch-over'; over.hidden = true;
  el.append(cv, top, tip, over);
  document.body.appendChild(el);
  const g = cv.getContext('2d')!;
  const SP = { slow: sprite(IMP, PAL), fast: sprite(HOUND, PAL), zig: sprite(WISP, PAL), big: sprite(BRUTE, PAL), sway: sprite(BAT, PAL), dash: sprite(DASHER, PAL), cross: sprite(CROSS, PAL), ally: sprite(ALLY, PAL) } as Record<Kind, HTMLCanvasElement>;
  const angelS = sprite(ANGEL, PAL), archerS = sprite(ARCHER, PAL);
  let LW = 360, LH = 560, S = 1;
  const fit = () => {
    const w = window.innerWidth, h = window.innerHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
    S = Math.max(1, Math.min(w / 320, h / 470)); // 228차: 폰 · 넓은 화면 모두 한 화면에 (점은 그대로 굵게)
    LW = Math.floor(w / S); LH = Math.floor(h / S);
    cv.width = Math.floor(w * dpr); cv.height = Math.floor(h * dpr); cv.style.width = `${w}px`; cv.style.height = `${h}px`;
    g.setTransform(dpr * S, 0, 0, dpr * S, 0, 0); g.imageSmoothingEnabled = false;
  };
  fit();
  const onResize = () => fit(); window.addEventListener('resize', onResize);
  // 판의 상태
  let foes: Foe[] = [], arrows: Arrow[] = [], puffs: Puff[] = [], pops: Pop[] = [];
  let score = 0, angels = 3, t = 0, spawnT = 1.2, fireT = 0, aim = -Math.PI / 2, ended = false, last = performance.now(), raf = 0, shake = 0;
  const lineY = () => LH - 104, me = () => ({ x: LW / 2, y: LH - 72 });
  const kinds = (): Kind[] => { const k: Kind[] = ['slow']; if (t > 8) k.push('fast'); if (t > 16) k.push('zig'); if (t > 24) k.push('big', 'sway'); if (t > 34) k.push('dash'); if (t > 12) k.push('cross'); return k; };
  const spawn = () => {
    const ks = kinds();
    let k = ks[Math.floor(Math.random() * ks.length)];
    if (t > 20 && angels < 3 && Math.random() < 0.06) k = 'ally';
    const f: Foe = { k, x: 24 + Math.random() * (LW - 48), y: -16, vx: 0, vy: 0, hp: k === 'big' ? 2 : 1, r: k === 'big' ? 15 : k === 'ally' ? 12 : 10, t: 0, ph: Math.random() * 6, hitT: 0 };
    const sp = 1 + Math.min(0.9, t / 120);
    if (k === 'slow') f.vy = 24 * sp;
    else if (k === 'fast') { f.vy = 62 * sp; f.vx = (Math.random() - 0.5) * 20; }
    else if (k === 'zig') { f.vy = 30 * sp; f.vx = (Math.random() < 0.5 ? -1 : 1) * 36; }
    else if (k === 'big') f.vy = 17 * sp;
    else if (k === 'sway') f.vy = 28 * sp;
    else if (k === 'dash') f.vy = 26 * sp;
    else if (k === 'ally') { f.vy = 30; }
    else { const L2 = Math.random() < 0.5; f.x = L2 ? -14 : LW + 14; f.y = 70 + Math.random() * (lineY() - 200); f.vx = (L2 ? 1 : -1) * (80 + Math.random() * 40) * sp; }
    foes.push(f);
  };
  const shoot = (ax: number, ay: number) => {
    if (ended || fireT > 0) return;
    const m = me(), a = Math.atan2(ay - (m.y - 10), ax - m.x);
    if (a > -0.08 || a < -Math.PI + 0.08) return; // 아래쪽(뒤 천사들 쪽)으로는 쏘지 않는다
    aim = a; fireT = 0.26;
    arrows.push({ x: m.x, y: m.y - 10, vx: Math.cos(a) * 460, vy: Math.sin(a) * 460, life: 2 });
    o.sfx?.shoot?.();
  };
  const toLogic = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / S, (e.clientY - r.top) / S] as const; };
  cv.addEventListener('pointerdown', (e) => { e.preventDefault(); const [x, y] = toLogic(e); shoot(x, y); });
  cv.addEventListener('pointermove', (e) => { if (ended) return; const [x, y] = toLogic(e); const m = me(), a = Math.atan2(y - (m.y - 10), x - m.x); if (a < -0.08 && a > -Math.PI + 0.08) aim = a; });
  const stopKeys = (e: KeyboardEvent) => { e.stopPropagation(); if (e.key === 'Escape') finish(); };
  window.addEventListener('keydown', stopKeys, true);
  const pop = (x: number, y: number, s: string, c: string) => pops.push({ x, y, t: 0, s, c });
  const loseAngel = () => { angels--; shake = 0.35; o.sfx?.lose?.(); puffs.push({ x: LW / 2 + (angels - 1) * 46, y: LH - 30, t: 0, c: '#f8f4ec', n: 16 }); if (angels <= 0) end(); };
  const step = (dt: number) => {
    t += dt; fireT = Math.max(0, fireT - dt); shake = Math.max(0, shake - dt);
    if ((spawnT -= dt) <= 0) { spawn(); spawnT = Math.max(0.32, 1.7 - t * 0.018) * (0.7 + Math.random() * 0.6); if (t > 45 && Math.random() < 0.25) spawn(); }
    const ly = lineY();
    for (const f of foes) {
      f.t += dt; f.hitT = Math.max(0, f.hitT - dt);
      if (f.k === 'zig') { if (Math.sin(f.t * 2.3 + f.ph) > 0.97 || f.x < 12 || f.x > LW - 12) f.vx = f.x < 12 ? 36 : f.x > LW - 12 ? -36 : (Math.random() < 0.5 ? -1 : 1) * (24 + Math.random() * 40); }
      if (f.k === 'sway') f.vx = Math.cos(f.t * 1.6 + f.ph) * 90;
      if (f.k === 'dash') { const c = (f.t + f.ph) % 2.6; f.vy = c < 1.4 ? 24 : c < 2.1 ? 0 : 150; }
      f.x += f.vx * dt; f.y += f.vy * dt;
      if (f.k === 'cross') { if (f.x < -24 || f.x > LW + 24) f.dead = true; continue; }
      if (f.y >= ly) {
        f.dead = true;
        if (f.k === 'ally') { if (angels < 3) { angels++; pop(f.x, ly - 10, L.ally, '#f6e2a0'); } }
        else loseAngel();
      }
    }
    for (const a of arrows) {
      a.x += a.vx * dt; a.y += a.vy * dt; a.life -= dt;
      for (const f of foes) {
        if (f.dead || Math.hypot(f.x - a.x, f.y - a.y) > f.r + 3) continue;
        a.life = 0; f.hp--; f.hitT = 0.12;
        if (f.hp <= 0) {
          f.dead = true;
          if (f.k === 'ally') { score = Math.max(0, score - 20); pop(f.x, f.y, `-20 ${L.allyHit}`, '#ff8a6a'); }
          else { score += PTS[f.k]; pop(f.x, f.y, `+${PTS[f.k]}`, f.k === 'cross' ? '#9ae8ff' : '#ffe27a'); }
          puffs.push({ x: f.x, y: f.y, t: 0, c: f.k === 'ally' ? '#fff6dc' : '#3a2a30', n: f.k === 'big' ? 14 : 9 });
          o.sfx?.hit?.();
        }
        break;
      }
    }
    foes = foes.filter((f) => !f.dead); arrows = arrows.filter((a) => a.life > 0 && a.y > -20 && a.x > -20 && a.x < LW + 20);
    for (const p of puffs) p.t += dt; puffs = puffs.filter((p) => p.t < 0.5);
    for (const p of pops) p.t += dt; pops = pops.filter((p) => p.t < 0.9);
  };
  const draw = () => {
    const ox = shake ? (Math.random() - 0.5) * 4 : 0;
    g.save(); g.translate(ox, 0);
    // 하늘 · 구름 바닥 · 뒷줄
    const sky = g.createLinearGradient(0, 0, 0, LH); sky.addColorStop(0, '#8ec4ee'); sky.addColorStop(0.6, '#cfe6f8'); sky.addColorStop(1, '#f4f0e6');
    g.fillStyle = sky; g.fillRect(-4, 0, LW + 8, LH);
    g.fillStyle = 'rgba(255,255,255,0.6)'; for (let k = 0; k < 6; k++) { const cx = ((k * 97 + t * 6) % (LW + 80)) - 40, cy = 40 + k * 50; g.fillRect(Math.round(cx), cy, 36, 5); g.fillRect(Math.round(cx) + 6, cy - 3, 22, 3); }
    const ly = lineY();
    g.fillStyle = '#f8f6f0'; g.fillRect(0, ly, LW, LH - ly);
    g.fillStyle = '#c9a23e'; for (let x = 0; x < LW; x += 8) g.fillRect(x, ly, 4, 2);
    g.fillStyle = 'rgba(42,64,126,0.12)'; g.fillRect(0, ly + 2, LW, 3);
    // 악마 · 지원군
    for (const f of foes) {
      const s = SP[f.k], w = s.width * (f.k === 'big' ? 3 : 2.4), h = s.height * (f.k === 'big' ? 3 : 2.4);
      g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(Math.round(f.x - w / 3), Math.round(f.y + h / 2), Math.round(w / 1.5), 2);
      g.globalAlpha = f.hitT > 0 ? 0.55 : 1;
      g.drawImage(s, Math.round(f.x - w / 2), Math.round(f.y - h / 2), Math.round(w), Math.round(h));
      g.globalAlpha = 1;
      if (f.k === 'big' && f.hp === 1) { g.fillStyle = '#ff6a4a'; g.fillRect(Math.round(f.x - 6), Math.round(f.y - h / 2 - 4), 12, 2); }
    }
    // 화살
    for (const a of arrows) { const n = Math.hypot(a.vx, a.vy), ux = a.vx / n, uy = a.vy / n; g.strokeStyle = '#8a6a3e'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(a.x - ux * 15, a.y - uy * 15); g.lineTo(a.x, a.y); g.stroke(); g.fillStyle = '#f4f2ee'; g.fillRect(Math.round(a.x - ux * 15) - 2, Math.round(a.y - uy * 15) - 2, 3, 3); g.fillStyle = '#c0c4cc'; g.fillRect(Math.round(a.x) - 1.5, Math.round(a.y) - 1.5, 3, 3); }
    // 터짐 · 점수
    for (const p of puffs) { const k = p.t / 0.5; g.fillStyle = p.c; g.globalAlpha = 1 - k; for (let q = 0; q < p.n; q++) { const a = (q / p.n) * Math.PI * 2, r = 4 + k * 16; g.fillRect(Math.round(p.x + Math.cos(a) * r), Math.round(p.y + Math.sin(a) * r), 2, 2); } g.globalAlpha = 1; }
    g.font = '700 9px system-ui, sans-serif'; g.textAlign = 'center';
    for (const p of pops) { g.globalAlpha = 1 - p.t / 0.9; g.fillStyle = '#1a1418'; g.fillText(p.s, p.x + 0.6, p.y - p.t * 22 + 0.6); g.fillStyle = p.c; g.fillText(p.s, p.x, p.y - p.t * 22); g.globalAlpha = 1; }
    // 뒤의 천사 셋 (사라진 자리는 빈 빛)
    for (let k = 0; k < 3; k++) {
      const x = LW / 2 + (k - 1) * 46, y = LH - 28;
      if (k < angels) { g.drawImage(angelS, Math.round(x - 18), Math.round(y - 20), 36, 33); g.fillStyle = 'rgba(255,230,140,0.45)'; g.fillRect(Math.round(x - 6), Math.round(y - 23), 12, 2); }
      else { g.strokeStyle = 'rgba(201,162,62,0.4)'; g.setLineDash([2, 2]); g.strokeRect(Math.round(x - 9), Math.round(y - 13), 18, 24); g.setLineDash([]); }
    }
    // 나 (활 · 겨눈 방향의 점선)
    const m = me();
    g.drawImage(archerS, Math.round(m.x - 15), Math.round(m.y - 16), 30, 30);
    g.strokeStyle = 'rgba(201,162,62,0.55)'; g.setLineDash([3, 4]); g.beginPath(); g.moveTo(m.x, m.y - 10); g.lineTo(m.x + Math.cos(aim) * 46, m.y - 10 + Math.sin(aim) * 46); g.stroke(); g.setLineDash([]);
    g.restore();
    sc.textContent = `${L.score} ${score.toLocaleString()}`;
    hearts.textContent = `${L.angels} ${'✦'.repeat(Math.max(0, angels))}${'·'.repeat(3 - Math.max(0, angels))}`;
  };
  const loop = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!ended) step(dt);
    draw();
    if (!done) raf = requestAnimationFrame(loop);
  };
  let done = false, resolve!: (n: number) => void;
  const p = new Promise<number>((r) => { resolve = r; });
  const finish = () => { if (done) return; done = true; cancelAnimationFrame(raf); window.removeEventListener('resize', onResize); window.removeEventListener('keydown', stopKeys, true); el.remove(); resolve(score); };
  const end = () => {
    if (ended) return;
    ended = true; tip.hidden = true;
    over.hidden = false;
    over.innerHTML = '';
    const h = document.createElement('h3'); h.textContent = L.over;
    const s = document.createElement('p'); s.className = 'arch-final'; s.textContent = `${L.score} ${score.toLocaleString()}`;
    const b = document.createElement('p'); b.className = 'arch-best'; b.textContent = score > o.best ? `${L.newBest} · ${score.toLocaleString()}` : L.best.replace('{n}', o.best.toLocaleString());
    const bd = document.createElement('div'); bd.className = 'arch-board'; bd.innerHTML = `<b></b><ol></ol><p class="arch-wait"></p>`;
    bd.querySelector('b')!.textContent = L.board; (bd.querySelector('.arch-wait') as HTMLElement).textContent = L.boardWait;
    const btns = document.createElement('div'); btns.className = 'arch-btns';
    const again = document.createElement('button'); again.className = 'primary'; again.textContent = L.again;
    const leave = document.createElement('button'); leave.textContent = L.leave;
    btns.append(again, leave);
    over.append(h, s, b, bd, btns);
    const fin = score;
    void o.onEnd(fin).then((r) => {
      o.best = Math.max(o.best, r.best, fin);
      const ol = bd.querySelector('ol')!, wt = bd.querySelector('.arch-wait') as HTMLElement;
      if (!r.list) { wt.textContent = L.boardOff; return; }
      wt.hidden = true;
      r.list.slice(0, 10).forEach((x, k) => { const li = document.createElement('li'); li.textContent = `${k + 1}. ${x.n} · ${x.s.toLocaleString()}`; ol.appendChild(li); });
    });
    again.onclick = () => { foes = []; arrows = []; puffs = []; pops = []; score = 0; angels = 3; t = 0; spawnT = 1.2; ended = false; over.hidden = true; tip.hidden = false; };
    leave.onclick = () => finish();
  };
  quit.onclick = () => { if (!ended && score > 0) end(); else finish(); };
  raf = requestAnimationFrame(loop);
  return p;
}
