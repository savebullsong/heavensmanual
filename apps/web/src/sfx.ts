// 효과음: 파일 없이 Web Audio로 그 자리에서 만든다 (저작권·용량 걱정 없음).
// 휘두르는 바람 소리, 맨손·둔기·칼날 타격음, 총소리, 쓰러지는 소리.
// 소리는 내 캐릭터에서 멀수록 작게, 화면 왼쪽·오른쪽에 따라 좌우로 나뉜다.

export type HitKind = 'fist' | 'blunt' | 'blade' | 'gun' | 'whip'; // 179차 채찍: '탁' 하고 터지는 소리
/** 맞는 쪽의 몸: 같은 무기라도 대상마다 소리가 다르다 */
export type Body = 'flesh' | 'thug' | 'suturer' | 'monster' | 'player' | 'ash' | 'pret' | 'yak' | 'bones' | 'metal' | 'wood' | 'glass' | 'ghost' | 'dullbone'; // 76차: 거울 해골 (탁한 뼈) // 61차: 갑옷 · 나무 인형 · 유리 · 유령

const BLADES = new Set(['spear', 'hspear', 'trident', 'pike', 'knife', 'dagger', 'sword', 'arming', 'hatchet', 'needle', 'pickaxe', 'cleaver', 'hook', 'skewer', 'boathook', 'fireaxe', 'greatsword', 'sickle', 'machete', 'saber', 'rapier', 'katana', 'boltcutter']);
export function hitKind(weapon: string | null | undefined, ranged = false): HitKind {
  if (weapon === 'bow') return 'blade'; // 화살은 꽂히는 소리
  if (ranged || weapon === 'pistol') return 'gun';
  if (!weapon) return 'fist';
  if (weapon === 'whip') return 'whip'; // 179차
  return BLADES.has(weapon) ? 'blade' : 'blunt';
}

const KEY = 'heavensmanual.sfx';
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noiseBuf: AudioBuffer | null = null;
let muted = (() => { try { return localStorage.getItem(KEY) === 'off'; } catch { return false; } })();

/** 43차: 효과음 음량 (0~1, 영혼 설정의 막대) */
let vol = (() => { try { const v = parseFloat(localStorage.getItem('heavensmanual.sfxvol') ?? ''); return Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 1; } catch { return 1; } })();
export function isMuted() { return muted; }
export function setMuted(m: boolean) {
  muted = m;
  try { localStorage.setItem(KEY, m ? 'off' : 'on'); } catch { /* 저장 못 해도 그만 */ }
  if (master) master.gain.value = m ? 0 : 0.55 * vol;
}
export function sfxVolume() { return vol; }
export function setSfxVolume(v: number) {
  vol = Math.max(0, Math.min(1, v));
  try { localStorage.setItem('heavensmanual.sfxvol', String(vol)); } catch { /* 그만 */ }
  if (master) master.gain.value = muted ? 0 : 0.55 * vol;
}

/** 61차 후속: 괴물 소리(비명 · 울음)만 따로 — 영혼 설정의 둘째 막대 */
let monVol = (() => { try { const v = parseFloat(localStorage.getItem('heavensmanual.monvol') ?? ''); return Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0.8; } catch { return 0.8; } })();
let monBus: GainNode | null = null;
export function monsterVolume() { return monVol; }
export function setMonsterVolume(v: number) {
  monVol = Math.max(0, Math.min(1, v));
  try { localStorage.setItem('heavensmanual.monvol', String(monVol)); } catch { /* 그만 */ }
  if (monBus) monBus.gain.value = monVol;
}
/** 괴물 목소리 길: 고음을 깎아 덜 찢어지고 무겁게 (3kHz 위 -9dB · 6.5kHz 위는 걷어 낸다) + 낮은 데를 조금 받친다 */
function makeMonBus(c: BaseAudioContext, dest: AudioNode) {
  const g = c.createGain(); g.gain.value = offline ? 1 : monVol;
  const shelf = c.createBiquadFilter(); shelf.type = 'highshelf'; shelf.frequency.value = 3000; shelf.gain.value = -9;
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 6500; lp.Q.value = 0.5;
  const low = c.createBiquadFilter(); low.type = 'lowshelf'; low.frequency.value = 220; low.gain.value = 3;
  g.connect(shelf).connect(lp).connect(low).connect(dest);
  return g;
}
function outMon(s: Spot, gain: number) {
  if (!monBus) monBus = makeMonBus(ctx!, master!);
  const g = ctx!.createGain();
  g.gain.value = gain * s.vol;
  const p = ctx!.createStereoPanner();
  p.pan.value = s.pan;
  g.connect(p).connect(monBus);
  return g;
}

/** 배경 소리도 같은 AudioContext를 쓴다 (효과음 끄기와는 따로) */
export function audioContext(): AudioContext | null { return ctx; }
export function noiseBuffer(): AudioBuffer | null { return noiseBuf; }
const unlockListeners: (() => void)[] = [];
export function onUnlock(f: () => void) { unlockListeners.push(f); if (ctx && ctx.state === 'running') f(); }

/** 브라우저는 사용자가 한 번 누른 뒤에야 소리를 허락한다 */
export function unlockAudio() {
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.55 * vol;
    // 한꺼번에 여러 소리가 겹쳐도 찢어지지 않게
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 6;
    master.connect(comp).connect(ctx.destination);
    const n = ctx.sampleRate;
    noiseBuf = ctx.createBuffer(1, n, n);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') void ctx.resume().then(() => unlockListeners.forEach((f) => f()));
  else if (!unlocked) unlockListeners.forEach((f) => f());
  unlocked = true;
}
let unlocked = false;

interface Spot { pan: number; vol: number }
/** 화면에서의 위치(내 캐릭터 기준 픽셀)로 좌우·크기를 정한다 */
export function spot(dx: number, dy: number): Spot {
  const d = Math.hypot(dx, dy * 2);
  return { pan: Math.max(-0.8, Math.min(0.8, dx / 320)), vol: 1 / (1 + d / 220) };
}

function out(s: Spot, gain: number) {
  const g = ctx!.createGain();
  g.gain.value = gain * s.vol;
  const p = ctx!.createStereoPanner();
  p.pan.value = s.pan;
  g.connect(p).connect(master!);
  return g;
}
function noise(dest: AudioNode, t: number, dur: number, type: BiquadFilterType, f0: number, f1: number, q: number, peak: number, attack = 0.004) {
  const src = ctx!.createBufferSource();
  src.buffer = noiseBuf;
  src.playbackRate.value = 0.9 + Math.random() * 0.2;
  const f = ctx!.createBiquadFilter();
  f.type = type; f.Q.value = q;
  f.frequency.setValueAtTime(f0, t);
  f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  const g = ctx!.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(dest);
  src.start(t, Math.random() * 0.5, dur + 0.05);
}
function tone(dest: AudioNode, t: number, dur: number, type: OscillatorType, f0: number, f1: number, peak: number) {
  const o = ctx!.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  const g = ctx!.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(dest);
  o.start(t); o.stop(t + dur + 0.02);
}
let offline = false; // 60차 후속: 소리 미리 듣기 파일을 뽑을 때
const ready = () => offline || (!!ctx && ctx.state === 'running' && !muted);
const jit = (x: number, r = 0.08) => x * (1 - r + Math.random() * r * 2);

/** 101차: 악마가 여럿 몰려 칠 때 0.15초 안에 소리가 수십 개 겹치며 오디오 노드가 쌓여 버벅이던 것 — 겹치는 수에 한도를 둔다 (치명타 · 큰 소리는 한도를 넉넉히) */
const recent: number[] = [];
function slot(big = false): boolean {
  const now = performance.now();
  while (recent.length && now - recent[0] > 150) recent.shift();
  if (recent.length >= (big ? 14 : 8)) return false;
  recent.push(now);
  return true;
}
/** 휘두르는 바람 소리 (맨손은 짧고 가볍게, 둔기는 낮고 굵게, 칼은 높고 날카롭게) */
/** 212차 시험: 소리를 낼 때마다 (이름 · 종류 · 크기) — 개발 서버의 시험만 붙인다 */
export const tap: { on?: (name: string, kind: string, vol: number) => void } = {};
export function swing(kind: HitKind, s: Spot) {
  tap.on?.('swing', kind, s.vol);
  if (!ready() || kind === 'gun' || !slot()) return;
  const t = ctx!.currentTime, o = out(s, 1);
  if (kind === 'fist') noise(o, t, 0.12, 'bandpass', jit(700), jit(1500), 1.2, 0.25, 0.03);
  else if (kind === 'blunt') noise(o, t, 0.22, 'bandpass', jit(350), jit(900), 1.6, 0.45, 0.08);
  else noise(o, t, 0.18, 'bandpass', jit(1600), jit(4200), 2.2, 0.35, 0.06);
}

/** 짧은 신음 (톱니파 → 모음 공명 두 개) */
function grunt(o: AudioNode, t: number, f0: number, vowel: [number, number], peak: number, dur = 0.16) {
  const src = ctx!.createOscillator(); src.type = 'sawtooth';
  src.frequency.setValueAtTime(f0 * 1.15, t); src.frequency.exponentialRampToValueAtTime(f0 * 0.8, t + dur);
  const g = ctx!.createGain();
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  for (const [f, q] of [[vowel[0], 5], [vowel[1], 7]]) {
    const bp = ctx!.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q;
    src.connect(bp).connect(g);
  }
  g.connect(o);
  src.start(t); src.stop(t + dur + 0.05);
}

/** 61차: 속이 빈 것을 두드리는 소리 (나무토막 · 머리뼈) — 바탕음과 2.6배 배음이 빠르게 사그라진다 */
function knock(o: AudioNode, t: number, f: number, peak: number, dur: number) {
  for (const [k, a, d] of [[1, 1, 1], [2.63, 0.42, 0.55], [4.1, 0.16, 0.35]] as const) {
    const s = ctx!.createOscillator(); s.type = 'sine'; s.frequency.setValueAtTime(f * k * 1.04, t); s.frequency.exponentialRampToValueAtTime(f * k, t + 0.02);
    const g = ctx!.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak * a, t + 0.0015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur * d);
    s.connect(g).connect(o); s.start(t); s.stop(t + dur + 0.02);
  }
  noise(o, t, 0.012, 'bandpass', f * 3, f * 2, 2, peak * 0.5, 0.0008);
}
/** 헐거운 뼈 · 사슬이 자르르 떠는 소리: 딸깍 n번이 점점 작아지며 흩어진다 */
function rattle(o: AudioNode, t: number, n: number, span: number, f: number, peak: number) {
  for (let k = 0; k < n; k++) {
    const tk = t + (k / n) * span + Math.random() * (span / n) * 0.8, a = peak * (1 - (k / n) * 0.75);
    const ff = f * (0.75 + Math.random() * 0.6);
    knock(o, tk, ff, a * 0.5, 0.03);
  }
}
/** 쇠가 울리는 소리 (갑옷 · 종 · 유리): 서로 맞지 않는 배음 넷이 길게 */
function clang(o: AudioNode, t: number, f: number, dur: number, peak: number) {
  for (const [k, a, d] of [[1, 1, 1], [2.76, 0.6, 0.7], [5.4, 0.35, 0.45], [8.93, 0.2, 0.3]] as const) {
    const s = ctx!.createOscillator(); s.type = 'sine'; s.frequency.value = f * k * (0.995 + Math.random() * 0.01);
    const g = ctx!.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak * a, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + dur * d);
    s.connect(g).connect(o); s.start(t); s.stop(t + dur + 0.02);
  }
}
/** 나무 관절이 삐걱이는 소리 */
function creak(o: AudioNode, t: number, dur: number, f: number, peak: number) {
  const s = ctx!.createOscillator(); s.type = 'sawtooth'; s.frequency.setValueAtTime(f, t); s.frequency.linearRampToValueAtTime(f * 1.35, t + dur);
  const am = ctx!.createOscillator(); am.frequency.value = 38; const ag = ctx!.createGain(); ag.gain.value = peak * 0.8;
  const g = ctx!.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + 0.02); g.gain.setValueAtTime(peak, t + dur * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  am.connect(ag).connect(g.gain);
  const bp = ctx!.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1300; bp.Q.value = 3;
  s.connect(bp).connect(g).connect(o); s.start(t); s.stop(t + dur + 0.02); am.start(t); am.stop(t + dur + 0.02);
}

/** 맞는 소리 = 무기 층 + 몸 층. 치명타는 한 겹 더 묵직하게. pitch = 사람마다 다른 높낮이 */
export function impact(kind: HitKind, s: Spot, crit = false, body: Body = 'flesh', pitch = 1, size = 1) {
  tap.on?.('impact', kind, s.vol);
  if (!ready() || !slot(crit || size > 1.3)) return;
  const t = ctx!.currentTime, o = out(s, crit ? 1.25 : 1);
  // 19차: 큰 몸일수록 둔탁하게 — 낮게 깔리는 쿵 소리와 먹먹한 울림을 더하고, 몸 소리 높이를 낮춘다
  if (size > 1.05) {
    const k = Math.min(1.6, size - 1);
    tone(o, t, 0.22 + k * 0.18, 'sine', 78 / size, 34 / size, 0.55 + k * 0.5);
    noise(o, t, 0.16 + k * 0.12, 'lowpass', 420 / size, 120, 0.7, 0.35 + k * 0.4, 0.006);
    pitch /= Math.sqrt(size);
  }
  // 무기
  if (kind === 'fist') {
    tone(o, t, 0.13, 'sine', jit(150) * pitch, 55, 0.9);
    noise(o, t, 0.06, 'lowpass', 1400, 400, 0.7, 0.5);
  } else if (kind === 'blunt') {
    tone(o, t, 0.16, 'triangle', jit(210), 70, 0.8);
    noise(o, t, 0.09, 'bandpass', jit(950), 500, 1.4, 0.8);
    tone(o, t, 0.05, 'square', jit(620), 300, 0.08);
  } else if (kind === 'whip') { // 179차 채찍: 끝이 공기를 찢는 짧고 마른 '탁' + 가죽이 감기는 쉭
    noise(o, t, 0.035, 'highpass', jit(4300), 3000, 0.7, 0.95, 0.001);
    tone(o, t, 0.05, 'square', jit(1900), 900, 0.1);
    noise(o, t + 0.015, 0.07, 'bandpass', jit(2300), 1300, 2.2, 0.35);
  } else if (kind === 'blade') {
    noise(o, t, 0.1, 'highpass', jit(3200), 2000, 0.8, 0.55);
    tone(o, t, 0.2, 'sine', jit(2600), 2300, 0.07);
    tone(o, t, 0.16, 'sine', jit(3900), 3500, 0.05);
  } else {
    tone(o, t, 0.1, 'sine', jit(120), 50, 0.6);
  }
  // 몸
  if (body === 'thug') {
    // 단단한 근육 · 낮고 굵은 신음
    tone(o, t, 0.15, 'sine', 105 * pitch, 50, 0.85);
    noise(o, t, 0.05, 'bandpass', 600, 300, 1, 0.4);
    if (Math.random() < 0.6) grunt(o, t + 0.03, 118 * pitch, [650, 1080], 0.22);
  } else if (body === 'flesh') {
    // 행인: 가볍고 높은 비명 섞인 신음
    tone(o, t, 0.1, 'sine', 170 * pitch, 80, 0.55);
    if (Math.random() < 0.7) grunt(o, t + 0.02, 190 * pitch, [800, 1300], 0.18, 0.2);
  } else if (body === 'suturer') {
    // 두꺼운 코트를 치는 둔탁함 + 몸에 꿰맨 금실·바늘이 울리는 쇳소리
    noise(o, t, 0.07, 'bandpass', 1700, 900, 1.6, 0.6);
    tone(o, t, 0.12, 'sine', 90 * pitch, 45, 0.7);
    tone(o, t + 0.01, 0.35, 'sine', 1420 * pitch, 1400, 0.09);
    tone(o, t + 0.01, 0.28, 'sine', 2130 * pitch, 2100, 0.06);
  } else if (body === 'monster') {
    // 실밥 터진 몸: 젖은 듯 찢기는 소리 + 아주 낮은 울림 + 으르렁
    noise(o, t, 0.14, 'lowpass', 2400, 300, 0.7, 0.9, 0.002);
    noise(o, t + 0.03, 0.09, 'bandpass', 3800, 1500, 3, 0.35);
    tone(o, t, 0.28, 'sine', 62, 32, 1.0);
    const g = ctx!.createOscillator(); g.type = 'sawtooth'; g.frequency.value = 58 * pitch;
    const lf = ctx!.createBiquadFilter(); lf.type = 'lowpass'; lf.frequency.value = 420;
    const gg = ctx!.createGain(); gg.gain.setValueAtTime(0.0001, t); gg.gain.exponentialRampToValueAtTime(0.35, t + 0.04); gg.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
    const trem = ctx!.createOscillator(); trem.frequency.value = 23; const tg = ctx!.createGain(); tg.gain.value = 0.15; trem.connect(tg).connect(gg.gain);
    g.connect(lf).connect(gg).connect(o); g.start(t); g.stop(t + 0.42); trem.start(t); trem.stop(t + 0.42);
  } else if (body === 'ash') {
    // 잿빛 망자: 마른 숯이 부서지는 바삭한 소리 + 재가 흩날림
    noise(o, t, 0.12, 'highpass', 1800, 900, 0.8, 0.6, 0.002);
    noise(o, t + 0.02, 0.2, 'bandpass', 700, 300, 1.2, 0.35);
    tone(o, t, 0.1, 'sine', 120 * pitch, 60, 0.4);
  } else if (body === 'pret') {
    // 프렛: 텅 빈 몸이 울리는 소리 + 가늘고 높은 신음
    tone(o, t, 0.18, 'triangle', 240 * pitch, 140, 0.45);
    grunt(o, t + 0.03, 330 * pitch, [900, 2400], 0.16, 0.32);
  } else if (body === 'bones') {
    // 61차 해골: 텅 빈 머리뼈를 두드리는 '똑' (속이 빈 울림 두 겹) → 턱이 '딱' 맞물리고 → 헐거운 뼈마디가 자르르 떤다
    knock(o, t, 820 * pitch, 1.25, 0.14);
    knock(o, t + 0.045, 1150 * pitch, 0.85, 0.08);
    noise(o, t + 0.045, 0.02, 'bandpass', 3200 * pitch, 2600 * pitch, 7, 0.5, 0.001);
    rattle(o, t + 0.07, 7, 0.32, 2400 * pitch, 0.5);
  } else if (body === 'dullbone') {
    // 76차 거울 해골: 맑게 울리던 '똑' 대신 — 수은에 절어 무거워진 뼈를 둔기로 친 듯 탁한 '퍽', 금 간 은박이 바스러지는 마른 '사각', 울림은 남기지 않는다
    tone(o, t, 0.1, 'sine', 130 * pitch, 58, 0.85);
    knock(o, t, 360 * pitch, 0.95, 0.05);
    noise(o, t, 0.05, 'bandpass', 1050 * pitch, 700 * pitch, 1.3, 0.75, 0.001);
    noise(o, t + 0.006, 0.09, 'lowpass', 1600, 500, 0.7, 0.4, 0.002);
    for (let k = 0; k < 4; k++) noise(o, t + 0.03 + Math.random() * 0.11, 0.018, 'bandpass', (1700 + Math.random() * 900) * pitch, 1200 * pitch, 2.2, 0.16 + Math.random() * 0.1, 0.001);
  } else if (body === 'wood') {
    // 나무 인형: 마른 통나무를 치는 낮은 '통' + 관절이 삐걱
    knock(o, t, 430 * pitch, 1.0, 0.11);
    knock(o, t + 0.03, 690 * pitch, 0.45, 0.07);
    creak(o, t + 0.05, 0.22, 150 * pitch, 0.18);
  } else if (body === 'metal') {
    // 갑옷: 쇠판이 울리는 '쨍' (맞지 않는 배음 넷이 길게) + 그 밑의 둔탁한 몸
    clang(o, t, 410 * pitch, 0.5, 0.5);
    tone(o, t, 0.14, 'sine', 95 * pitch, 48, 0.55);
    noise(o, t, 0.05, 'highpass', 4200, 3000, 0.8, 0.35, 0.001);
  } else if (body === 'glass') {
    // 유리 · 거울 몸: 높게 갈라지는 소리 + 부스러기가 짤랑
    clang(o, t, 1900 * pitch, 0.3, 0.45);
    noise(o, t, 0.06, 'highpass', 5200, 4000, 0.9, 0.45, 0.001);
    for (let k = 0; k < 6; k++) tone(o, t + 0.04 + Math.random() * 0.3, 0.06, 'sine', (3200 + Math.random() * 2600) * pitch, 3000 * pitch, 0.07 + Math.random() * 0.05);
  } else if (body === 'ghost') {
    // 유령: 살이 없다 — 칼이 연기를 가르는 '휙' 소리와 흐릿하게 떨리는 울림만
    noise(o, t, 0.3, 'bandpass', 2400, 600, 1.6, 0.65, 0.01);
    const sh = ctx!.createOscillator(); sh.type = 'sine'; sh.frequency.setValueAtTime(760 * pitch, t); sh.frequency.exponentialRampToValueAtTime(300 * pitch, t + 0.4);
    const sg = ctx!.createGain(); sg.gain.setValueAtTime(0.0001, t); sg.gain.exponentialRampToValueAtTime(0.14, t + 0.04); sg.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
    const tr = ctx!.createOscillator(); tr.frequency.value = 17; const tg = ctx!.createGain(); tg.gain.value = 0.07; tr.connect(tg).connect(sg.gain);
    sh.connect(sg).connect(o); sh.start(t); sh.stop(t + 0.45); tr.start(t); tr.stop(t + 0.45);
  } else if (body === 'yak') {
    // 야크: 거대한 몸통을 치는 깊은 울림 + 낮은 노성
    tone(o, t, 0.3, 'sine', 70 * pitch, 34, 1.0);
    noise(o, t, 0.08, 'lowpass', 900, 200, 0.8, 0.6);
    if (Math.random() < 0.5) grunt(o, t + 0.05, 82 * pitch, [480, 820], 0.3, 0.3);
  } else if (body === 'player') {
    // 내가 맞을 때: 가슴이 울리는 낮은 쿵
    tone(o, t, 0.2, 'sine', 80, 40, 1.0);
    noise(o, t, 0.05, 'lowpass', 900, 300, 0.7, 0.4);
  }
  if (crit) { tone(o, t + 0.01, 0.22, 'sine', 90, 38, 0.9); noise(o, t, 0.05, 'highpass', 2500, 1500, 0.7, 0.3); }
}

/** 총소리 */
/** 121차 활시위: 놓는 순간 낮게 퉁기는 줄(빠르게 내려앉는 음) + 짧게 스치는 바람 */
export function twang(s: Spot) {
  if (!ready() || !slot()) return;
  const t = ctx!.currentTime, o = out(s, 0.9), f = jit(150);
  const src = ctx!.createOscillator(); src.type = 'triangle';
  src.frequency.setValueAtTime(f * 1.7, t); src.frequency.exponentialRampToValueAtTime(f, t + 0.05);
  const g = ctx!.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);
  src.connect(g); g.connect(o); src.start(t); src.stop(t + 0.19);
  noise(o, t, 0.1, 'bandpass', jit(1900), jit(900), 1.4, 0.16, 0.004);
}
export function gunshot(s: Spot) {
  if (!ready()) return;
  const t = ctx!.currentTime, o = out(s, 1.1);
  noise(o, t, 0.28, 'highpass', jit(900), 300, 0.6, 1.0, 0.002);
  noise(o, t, 0.45, 'lowpass', 1800, 200, 0.7, 0.5, 0.002);
  tone(o, t, 0.2, 'sine', 95, 38, 0.9);
}

/** 25차 불길: 낮게 으르렁대는 바람 + 타닥거림 (화염방사기 · 불씨귀) */
export function flame(s: Spot) {
  if (!ready()) return;
  const t = ctx!.currentTime, o = out(s, 1);
  noise(o, t, 0.5, 'lowpass', jit(700), 260, 0.8, 0.7, 0.04);
  noise(o, t, 0.42, 'bandpass', jit(1800), 900, 1.4, 0.3, 0.03);
  for (let k = 0; k < 4; k++) noise(o, t + 0.05 + k * 0.08 + Math.random() * 0.04, 0.02, 'highpass', jit(3200), 2400, 0.7, 0.25, 0.001);
}

/** 뼈주사위가 나무 상자 위를 구르는 소리: 짧은 딸깍 여럿이 잦아든다 */
export function dice() {
  if (!ready()) return;
  const t = ctx!.currentTime, o = out({ pan: 0, vol: 0.9 }, 1);
  for (let k = 0; k < 7; k++) { const dt = k * 0.07 + k * k * 0.012; noise(o, t + dt, 0.03, 'bandpass', jit(2600), 1800, 4, 0.5 * (1 - k / 8), 0.001); tone(o, t + dt, 0.04, 'triangle', jit(900), 600, 0.12 * (1 - k / 8)); }
}

/** 쓰러지는 소리 */
export function thud(s: Spot) {
  if (!ready()) return;
  const t = ctx!.currentTime, o = out(s, 1);
  noise(o, t, 0.32, 'lowpass', 420, 120, 0.8, 0.7, 0.01);
  tone(o, t, 0.26, 'sine', 75, 38, 0.8);
  noise(o, t + 0.12, 0.18, 'lowpass', 300, 100, 0.8, 0.35, 0.01);
}

/** 지옥으로 떨어질 때: 낮게 울리는 땅울림과 아래로 꺼지는 바람 소리 */
export function plunge(long = true) {
  if (!ready()) return;
  const t = ctx!.currentTime, o = out({ pan: 0, vol: 1 }, 1);
  const dur = long ? 2.2 : 1.1;
  noise(o, t, dur, 'lowpass', 260, 60, 0.9, 0.9, 0.25);
  noise(o, t + 0.05, dur * 0.9, 'bandpass', 1400, 180, 1.4, 0.45, 0.3);
  tone(o, t, dur, 'sawtooth', 62, 28, 0.32);
  tone(o, t + 0.1, dur * 0.8, 'sine', 120, 40, 0.4);
  if (long) noise(o, t + dur - 0.2, 0.5, 'lowpass', 500, 90, 0.8, 0.8, 0.01); // 바닥에 닿는 소리
}

/** 천국으로 떠오를 때: 위로 올라가는 맑은 종소리 */
export function chime() {
  if (!ready()) return;
  const t = ctx!.currentTime, o = out({ pan: 0, vol: 0.8 }, 1);
  [523, 659, 784, 1047, 1319].forEach((f, k) => tone(o, t + k * 0.16, 1.4, 'sine', f, f * 1.002, 0.22));
  noise(o, t, 1.6, 'highpass', 3000, 6000, 0.6, 0.12, 0.2);
}

/**
 * 64차 오프닝 도어벨: 가게 문 위에 매단 작은 놋쇠 종이 "딸랑딸랑" — 맑고 가볍게.
 * 작은 종 둘(조금 다른 높이)을 추가 번갈아 치며 점점 약해진다. 한 번 칠 때마다 쇳소리 '틱' + 종의 부분음(맥놀이 조금).
 * echo=true면 로고가 떠오를 때 멀리서 다시 들리는 그 종소리 (작고, 길게 번진다)
 */
export function doorBell(echo = false) {
  if (!ready()) return;
  const c = ctx!, t = c.currentTime + 0.02;
  const o = out({ pan: echo ? -0.1 : 0.22, vol: echo ? 0.32 : 0.95 }, 1);
  // 멀리서 들리는 종: 짧은 메아리 둘
  const bus = c.createGain(); bus.connect(o);
  if (echo) for (const [dl, g] of [[0.23, 0.42], [0.51, 0.2]] as const) { const d = c.createDelay(1); d.delayTime.value = dl; const dg = c.createGain(); dg.gain.value = g; bus.connect(d).connect(dg).connect(o); }
  const bells = [2093, 2104]; // 65차: 사슬 끝의 놋쇠 종 하나 — 칠 때마다 아주 조금 다르게 운다
  const ring = (at: number, which: number, amp: number) => {
    const f = bells[which] * (1 + (Math.random() - 0.5) * 0.004);
    // 작은 종의 부분음 (1 · 2.32 · 4.25배) — 높을수록 빨리 사라진다
    for (const [r, a, d] of [[1, 1, 1.5], [2.32, 0.34, 0.55], [4.25, 0.08, 0.2]] as const) {
      tone(bus, t + at, d * (echo ? 1.6 : 1), 'sine', f * r, f * r * 1.0008, 0.16 * a * amp);
      tone(bus, t + at, d * 0.8 * (echo ? 1.6 : 1), 'sine', f * r * 1.0035, f * r * 1.004, 0.05 * a * amp); // 맥놀이
    }
    noise(bus, t + at, 0.025, 'highpass', 5200, 6800, 0.7, 0.035 * amp, 0.001); // 추가 부딪는 '틱'
  };
  const hits = echo ? [[0, 0, 0.8], [0.13, 1, 0.55], [0.3, 0, 0.3]] : [[0, 0, 1], [0.085, 1, 0.82], [0.16, 0, 0.74], [0.235, 1, 0.6], [0.34, 0, 0.5], [0.47, 1, 0.36], [0.64, 0, 0.24], [0.86, 1, 0.14], [1.12, 0, 0.07]];
  for (const [at, w, a] of hits) ring(at, w, a);
}
/** 65차: 여닫이 문이 안으로 밀리는 소리 — 경첩이 낮게 끼익, 문이 공기를 밀어내는 숨 */
export function doorSlide() {
  if (!ready()) return;
  const c = ctx!, t = c.currentTime + 0.02, o = out({ pan: -0.1, vol: 0.6 }, 1);
  // 경첩: 톱니파가 흔들리며 조금 올라갔다 내려온다 (좁은 대역으로 나무 울림)
  const osc = c.createOscillator(); osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(118, t); osc.frequency.linearRampToValueAtTime(152, t + 0.28); osc.frequency.linearRampToValueAtTime(126, t + 0.62);
  const lfo = c.createOscillator(); lfo.frequency.value = 23; const lg = c.createGain(); lg.gain.value = 9; lfo.connect(lg).connect(osc.frequency);
  const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 3.5;
  const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.07, t + 0.08); g.gain.setValueAtTime(0.07, t + 0.45); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
  osc.connect(bp).connect(g).connect(o); osc.start(t); lfo.start(t); osc.stop(t + 0.75); lfo.stop(t + 0.75);
  noise(o, t + 0.1, 0.9, 'lowpass', 700, 260, 0.7, 0.12, 0.3); // 문이 밀어내는 공기
}

/** 영격이 오를 때: 낮은 울림 위로 솟는 금빛 화음 (종 두 겹 + 반짝임) */
export function rankUp() {
  if (!ready()) return;
  const t = ctx!.currentTime, o = out({ pan: 0, vol: 1 }, 1);
  tone(o, t, 1.6, 'sine', 98, 96, 0.38);
  noise(o, t, 0.9, 'lowpass', 600, 120, 0.7, 0.35, 0.05);
  [392, 494, 587, 784].forEach((f, k) => { tone(o, t + 0.08 + k * 0.11, 1.5, 'triangle', f, f * 1.003, 0.16); tone(o, t + 0.08 + k * 0.11, 1.2, 'sine', f * 2, f * 2.004, 0.07); });
  tone(o, t + 0.55, 2.0, 'sine', 1175, 1176, 0.12);
  noise(o, t + 0.5, 1.4, 'highpass', 4000, 7000, 0.5, 0.1, 0.15);
}

/** 19차: 자동차 경적 (길을 막으면). 두 음이 섞인 짧고 거친 소리, 화가 날수록 길게 */
export function horn(s: Spot, long = false) {
  if (!ready()) return;
  const t = ctx!.currentTime, o = out(s, 0.55);
  const dur = long ? 0.55 : 0.22;
  tone(o, t, dur, 'square', 392, 388, 0.16);
  tone(o, t, dur, 'square', 494, 490, 0.12);
  if (long) { tone(o, t + 0.65, 0.18, 'square', 392, 388, 0.14); tone(o, t + 0.65, 0.18, 'square', 494, 490, 0.1); }
}

/**
 * 113차 홍콩 전차의 발 종 '딩딩': 운전사가 발판을 밟아 치는 놋쇠 징 — 묵직한 쇳소리 두 번 (화나면 세 번, 더 세게).
 * 징의 부분음(1 · 2.08 · 3.2 · 4.6배)이 맥놀이하며 길게 남는다
 */
export function tramBell(s: Spot, angry = false) {
  if (!ready()) return;
  const c = ctx!, t = c.currentTime + 0.02, o = out(s, angry ? 0.9 : 0.7);
  const strike = (at: number, amp: number) => {
    const f = 880 * (1 + (Math.random() - 0.5) * 0.01);
    for (const [r, a, d] of [[1, 1, 1.1], [2.08, 0.5, 0.7], [3.2, 0.22, 0.4], [4.6, 0.1, 0.22]] as const) {
      tone(o, t + at, d, 'sine', f * r, f * r * 0.999, 0.2 * a * amp);
      tone(o, t + at, d * 0.8, 'sine', f * r * 1.006, f * r * 1.005, 0.06 * a * amp);
    }
    noise(o, t + at, 0.03, 'bandpass', 2600, 3200, 1.2, 0.08 * amp, 0.001);
  };
  const hits = angry ? [0, 0.16, 0.32] : [0, 0.19];
  hits.forEach((at, k) => strike(at, 1 - k * 0.12));
}
/** 35차: 무기가 박살나는 소리 — 쇠가 꺾이는 날카로운 울림과 흩어지는 파편 */
export function shatter() {
  if (!ready()) return;
  const t = ctx!.currentTime, o = out({ pan: 0, vol: 1 }, 1);
  noise(o, t, 0.22, 'highpass', 2400, 5200, 0.8, 0.9, 0.002);
  tone(o, t, 0.5, 'square', 1840, 1210, 0.08);
  tone(o, t, 0.9, 'triangle', 2960, 2950, 0.12);
  tone(o, t + 0.01, 0.35, 'sawtooth', 220, 70, 0.25);
  for (let k = 0; k < 6; k++) { const dt = 0.09 + k * 0.06 + Math.random() * 0.04; tone(o, t + dt, 0.12, 'triangle', jit(3200 - k * 260, 0.15), 2400 - k * 200, 0.1 * (1 - k / 7)); noise(o, t + dt, 0.04, 'bandpass', jit(4200), 3000, 5, 0.25 * (1 - k / 7), 0.001); }
}
/** 88차 에틸라 정제: 모루 위를 망치로 두드리는 소리 — 맞는 순간의 쇳소리 '깡' + 모루가 남기는 어긋난 울림 (k번째일수록 조금 낮게) */
export function anvil(k = 0) {
  if (!ready()) return;
  const t = ctx!.currentTime, o = out({ pan: 0.05 * (k % 2 ? 1 : -1), vol: 0.85 }, 1);
  const f = jit(1180 - (k % 3) * 70, 0.03);
  noise(o, t, 0.05, 'bandpass', jit(3600), 2600, 3, 0.7, 0.0008);
  [1, 2.76, 5.4, 8.93].forEach((m, q) => tone(o, t, 0.55 - q * 0.1, q % 2 ? 'triangle' : 'sine', f * m, f * m * 0.998, 0.16 / (q + 1)));
  tone(o, t, 0.12, 'sine', 160, 70, 0.35);
}
/** 88차 에틸라 정제: 불순물이 타며 걷히는 소리 — 쉬익 하는 바람 · 타닥이는 작은 불티 */
export function sift() {
  if (!ready()) return;
  const t = ctx!.currentTime, o = out({ pan: 0, vol: 0.8 }, 1);
  noise(o, t, 0.9, 'bandpass', 900, 3600, 0.9, 0.32, 0.18);
  noise(o, t + 0.1, 0.7, 'highpass', 2600, 6400, 0.7, 0.18, 0.2);
  for (let k = 0; k < 9; k++) { const dt = 0.06 + Math.random() * 0.8; noise(o, t + dt, 0.018, 'bandpass', jit(5200, 0.3), 3800, 6, 0.28 * Math.random() + 0.08, 0.0008); }
}
/** 337차 가위질: 두 날이 스치는 짧은 두 마디 (사각, 사각) */
export function snip(vol = 1) {
  if (!ready()) return;
  const t = ctx!.currentTime, o = out({ pan: 0, vol: 0.7 * vol }, 1);
  for (const [dt, f] of [[0, 3200], [0.11, 4600]] as const) { noise(o, t + dt, 0.07, 'bandpass', jit(f, 0.12), f * 1.5, 3.2, 0.3, 0.004); noise(o, t + dt + 0.05, 0.02, 'highpass', 6400, 5200, 1, 0.24, 0.001); }
  tone(o, t + 0.16, 0.12, 'sine', jit(5400, 0.05), 5100, 0.035);
}
/** 347차 할 일이 끝났다: 하프처럼 굴러 오르는 여섯 음 → 맑은 종과 짧은 합창이 받친다 (4초) */
export function taskDone() {
  if (!ready()) return;
  const t = ctx!.currentTime + 0.05, o = out({ pan: 0, vol: 0.85 }, 1);
  [392, 494, 587, 784, 988, 1175].forEach((f, k) => { tone(o, t + k * 0.085, 1.5, 'triangle', f, f, 0.13); tone(o, t + k * 0.085, 1.1, 'sine', f * 2, f * 2, 0.05); });
  noise(o, t + 0.2, 2.4, 'highpass', 5600, 8600, 0.6, 0.04, 0.5);
  const h = holyOut(1.3); churchBell(h, t + 0.56, 392, 0.13, 0.85);
  for (const [f, k] of [[196, 0.045], [293.7, 0.04], [392, 0.035], [493.9, 0.024]] as const) choirVoice(h, t + 0.6, 3, f, k, 0.7);
}
/** 347차 고장 난 장부: 자릿수가 쏟아지는 마른 기계음 (sec초) */
export function ledgerGlitch(sec = 4.2) {
  if (!ready()) return;
  const t = ctx!.currentTime, o = out({ pan: 0, vol: 0.5 }, 1);
  for (let x = 0; x < sec; x += 0.045 + Math.random() * (0.09 - Math.min(0.06, x * 0.02))) { const f = jit(900 + Math.random() * 2600, 0.2); noise(o, t + x, 0.018, 'bandpass', f, f * 0.8, 6, 0.2, 0.001); if (Math.random() < 0.12) tone(o, t + x, 0.05 + Math.random() * 0.07, 'square', 60 + Math.random() * 180, 50, 0.035); }
  noise(o, t + sec, 0.35, 'bandpass', 2400, 200, 1.4, 0.18, 0.002);
}
/** 88차 에틸라 가루를 뿌릴 때: 내려앉는 작은 빛 알갱이 소리 (높고 맑게 흩어진다) · 붙으면(ok) 아래에서 위로 맑게 차오른다 */
export function sparkle(ok?: boolean) {
  if (!ready()) return;
  const t = ctx!.currentTime, o = out({ pan: 0, vol: 0.75 }, 1);
  for (let k = 0; k < 12; k++) { const dt = k * 0.055 + Math.random() * 0.04; const f = jit([2093, 2349, 2637, 3136, 3520][k % 5], 0.02); tone(o, t + dt, 0.35, 'sine', f, f, 0.05 + 0.04 * Math.random()); }
  noise(o, t, 0.8, 'highpass', 5200, 8000, 0.6, 0.06, 0.15);
  if (ok) [784, 988, 1175, 1568].forEach((f, k) => tone(o, t + 0.75 + k * 0.09, 1.1, 'sine', f, f * 1.003, 0.16));
}
/** 35차: 무기가 갈라지기 시작할 때 — 짧게 삐걱이는 금속음 */
export function crack() {
  if (!ready()) return;
  const t = ctx!.currentTime, o = out({ pan: 0, vol: 0.9 }, 1);
  noise(o, t, 0.09, 'bandpass', 3800, 2200, 6, 0.55, 0.001);
  tone(o, t, 0.28, 'triangle', 2100, 1650, 0.1);
  noise(o, t + 0.11, 0.06, 'bandpass', 3000, 2000, 6, 0.3, 0.001);
}

// ───────────────────────── 42차: 죽은 뒤 건너가는 소리 ─────────────────────────
/** 느리게 차오르는 음 하나 (천국의 합창·지옥의 저음에 쓴다) */
function swell(dest: AudioNode, t: number, dur: number, type: OscillatorType, f: number, peak: number, rise: number) {
  const o = ctx!.createOscillator();
  o.type = type; o.frequency.setValueAtTime(f, t);
  const g = ctx!.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + rise);
  g.gain.setValueAtTime(peak, t + dur - Math.min(1.6, dur * 0.4));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(dest);
  o.start(t); o.stop(t + dur + 0.05);
}
/** 천국: 멀리서 차오르는 합창 같은 화음 (조금씩 어긋난 음 둘씩) */
export function heavenPad(dur = 7) {
  if (!ready()) return;
  const t = ctx!.currentTime, o = out({ pan: 0, vol: 0.7 }, 1);
  for (const [f, k] of [[261.6, 0.07], [329.6, 0.06], [392, 0.055], [523.3, 0.04], [659.3, 0.025]] as const) {
    swell(o, t, dur, 'sine', f, k, 2.2);
    swell(o, t + 0.3, dur - 0.3, 'triangle', f * 1.004, k * 0.4, 2.6);
  }
  noise(o, t + 1, dur - 1, 'highpass', 5000, 7000, 0.5, 0.05, 2.5);
}
// ───────── 198차: 가호 · 부활 · 기도 응답 — 천국에서 흔히 울리는 '딩' (chime) 과 다른, 경건한 소리 ─────────
// 성당 종 한 번 (낮은 울림 · 단3도 · 5도가 섞인 종의 부분음, 맥놀이) + 먼 합창 '아—' (포먼트 셋) + 파이프오르간 페달음, 그리고 돌로 된 성당의 잔향.
// 종의 부분음 비율(험 · 프라임 · 티어스 · 퀸트 · 노미널 · 상위음)은 실제 교회 종의 것을 따른다.
let churchVerb: { c: BaseAudioContext; n: ConvolverNode } | null = null;
function church(): AudioNode {
  const c = ctx!;
  if (!churchVerb || churchVerb.c !== c) {
    const sr = c.sampleRate, len = Math.round(sr * 4.2), buf = c.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let k = 0; k < len; k++) {
        const x = k / sr, early = x < 0.09 && Math.random() < 0.012 ? 1.6 : 1; // 돌벽에서 먼저 튕겨 오는 몇 줄기
        d[k] = (Math.random() * 2 - 1) * Math.pow(1 - k / len, 2.4) * Math.exp(-x * 0.9) * early;
      }
    }
    const n = c.createConvolver(); n.buffer = buf;
    const g = c.createGain(); g.gain.value = 0.55; n.connect(g).connect(master!);
    churchVerb = { c, n };
  }
  return churchVerb.n;
}
/** 같은 소리를 바로(dry) · 성당 잔향(wet) 두 갈래로 */
function holyOut(vol: number, wet = 0.8) {
  const o = out({ pan: 0, vol: 1 }, vol);
  const w = ctx!.createGain(); w.gain.value = wet; o.connect(w).connect(church());
  return o;
}
function bellPartial(o: AudioNode, t: number, f: number, dur: number, peak: number) {
  for (const d of [1, 1.0026]) { // 맥놀이 — 종이 완전히 둥글지 않아서 '우웅—우웅' 울린다
    const os = ctx!.createOscillator(); os.type = 'sine'; os.frequency.setValueAtTime(f * d, t);
    const g = ctx!.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak * (d === 1 ? 1 : 0.55), t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    os.connect(g).connect(o); os.start(t); os.stop(t + dur + 0.05);
  }
}
/** 성당 종 한 번 (f = 험 음) */
function churchBell(o: AudioNode, t: number, f: number, peak: number, len = 1) {
  ([[1, 5.5, 0.5], [2, 4, 0.42], [2.4, 3.2, 0.3], [3, 2.6, 0.16], [4, 2.2, 0.26], [5.04, 1.5, 0.1], [6.7, 1.1, 0.06], [8.2, 0.8, 0.04]] as const)
    .forEach(([r, d, k]) => bellPartial(o, t, f * r, d * len, peak * k));
  noise(o, t, 0.12, 'bandpass', f * 6, f * 3, 2, peak * 0.35, 0.002); // 추가 종을 때리는 쇳소리
}
/** 먼 합창 한 목소리 '아—' : 톱니파 → 모음 포먼트 셋 · 느린 비브라토 */
function choirVoice(o: AudioNode, t: number, dur: number, f: number, peak: number, rise = 1.1) {
  const c = ctx!, os = c.createOscillator(); os.type = 'sawtooth'; os.frequency.setValueAtTime(f, t);
  const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 4.6 + Math.random() * 0.8; lg.gain.value = f * 0.006; lfo.connect(lg).connect(os.frequency);
  os.detune.setValueAtTime((Math.random() - 0.5) * 14, t);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + rise);
  g.gain.setValueAtTime(peak, t + dur * 0.55); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  for (const [ff, q, k] of [[760, 7, 1], [1150, 8, 0.55], [2850, 10, 0.18]] as const) {
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = ff; bp.Q.value = q;
    const kg = c.createGain(); kg.gain.value = k;
    os.connect(bp).connect(kg).connect(g);
  }
  g.connect(o);
  os.start(t); lfo.start(t); os.stop(t + dur + 0.05); lfo.stop(t + dur + 0.05);
}
export type Bless = 'ward' | 'rise' | 'answer' | 'shield' | 'soft';
/**
 * 198차 가호의 소리.
 * ward: 신앙의 가호가 내린다 — 낮은 종 한 번, 그 위로 합창이 차오른다 (3초)
 * shield: 지옥에서 빛의 막이 한 대를 막는다 — 종을 짧게 (합창 없이) · 같은 소리가 겹치지 않게
 * rise: 부활 · 씻기어 올라감 — 종 두 번(낮게 · 5도 위로) + 오르간 페달 + 4성 합창 (5초)
 * answer: 기도가 들렸다 — 작은 종 하나와 짧은 합창
 * soft: 천국으로 건너갈 때 — 아주 멀리서 합창과 작은 종
 */
let lastBless = 0;
export function blessing(kind: Bless = 'ward') {
  if (!ready()) return;
  const now = ctx!.currentTime;
  if (now - lastBless < (kind === 'shield' ? 0.6 : 0.25)) return; // 여러 번 겹쳐 울리면 경건함이 사라진다
  lastBless = now;
  const t = now + 0.02;
  if (kind === 'shield') {
    const o = holyOut(1.4, 0.9);
    churchBell(o, t, 196, 0.18, 0.55);
    return;
  }
  if (kind === 'answer') {
    const o = holyOut(1.5);
    churchBell(o, t, 233, 0.16, 0.8);
    for (const [f, k] of [[233.1, 0.05], [349.2, 0.04], [466.2, 0.03]] as const) choirVoice(o, t + 0.2, 2.6, f, k, 0.8);
    return;
  }
  if (kind === 'soft') {
    const o = holyOut(1.1, 1);
    for (const [f, k] of [[196, 0.04], [293.7, 0.035], [392, 0.03], [493.9, 0.018]] as const) choirVoice(o, t, 4.2, f, k, 1.6);
    churchBell(o, t + 0.6, 392, 0.08, 0.9);
    return;
  }
  if (kind === 'ward') {
    const o = holyOut(1.4);
    churchBell(o, t, 147, 0.24);
    for (const [f, k] of [[146.8, 0.06], [220, 0.05], [293.7, 0.045], [370, 0.03], [440, 0.025]] as const) choirVoice(o, t + 0.12, 3.2, f, k, 0.9);
    noise(o, t + 0.4, 2.6, 'highpass', 6000, 9000, 0.5, 0.025, 1.2); // 빛이 내려앉는 숨결
    return;
  }
  // rise: 부활
  const o = holyOut(1.25);
  churchBell(o, t, 110, 0.26, 1.2);
  churchBell(o, t + 1.1, 164.8, 0.2, 1);
  for (const [f, k] of [[55, 0.09], [82.4, 0.05]] as const) swell(o, t, 5.2, 'triangle', f, k, 1.4); // 오르간 페달
  for (const [f, k] of [[220, 0.055], [277.2, 0.045], [329.6, 0.045], [440, 0.035], [554.4, 0.02]] as const) choirVoice(o, t + 0.3, 4.8, f, k, 1.3);
  noise(o, t + 0.8, 3.6, 'highpass', 6000, 9000, 0.5, 0.03, 1.6);
}
/** 198차(시험): 가호의 소리를 WAV로 */
export async function renderBlessing(kind: Bless): Promise<Blob> {
  const sr = 44100, oc = new OfflineAudioContext(2, Math.round(sr * 7), sr);
  const keep = { ctx, master, noiseBuf };
  ctx = oc as unknown as AudioContext;
  master = oc.createGain(); master.gain.value = 0.55;
  const comp = oc.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6; master.connect(comp).connect(oc.destination);
  noiseBuf = oc.createBuffer(1, sr, sr); const d = noiseBuf.getChannelData(0); for (let k = 0; k < sr; k++) d[k] = Math.random() * 2 - 1;
  offline = true; lastBless = -9;
  try { blessing(kind); } finally { offline = false; ({ ctx, master, noiseBuf } = keep); lastBless = 0; }
  return wavOf(await oc.startRendering());
}
/** 천국의 문이 열린다: 묵직한 문 소리 위로 맑은 종 */
export function gateOpen() {
  if (!ready()) return;
  const t = ctx!.currentTime, o = out({ pan: 0, vol: 0.9 }, 1);
  noise(o, t, 1.6, 'lowpass', 300, 120, 0.8, 0.35, 0.3);
  tone(o, t, 1.4, 'sine', 70, 55, 0.25);
  [784, 988, 1175, 1568].forEach((f, k) => tone(o, t + 0.5 + k * 0.12, 2.2, 'sine', f, f * 1.001, 0.12));
}
/** 지옥: 땅 밑에서 울리는 낮은 소리 (오래) */
export function hellDrone(dur = 8) {
  if (!ready()) return;
  const t = ctx!.currentTime, o = out({ pan: 0, vol: 0.9 }, 1);
  swell(o, t, dur, 'sawtooth', 41, 0.06, 2.5);
  swell(o, t, dur, 'sine', 55, 0.18, 2.0);
  swell(o, t + 0.5, dur - 0.5, 'sine', 58.3, 0.08, 2.5);
  noise(o, t, dur, 'lowpass', 180, 90, 0.7, 0.18, 2.0);
}
/** 294차 흑월채 옥상: 머리 위를 스치듯 지나가는 비행기 — 멀리서 차오르는 굉음 · 머리 위에서 가장 크고 낮게 가라앉는 음(도플러) · 왼쪽에서 오른쪽으로 쓸고 간다 */
export function jetRoar(dur = 6.5) {
  if (!ready()) return;
  const t = ctx!.currentTime, g = ctx!.createGain(), p = ctx!.createStereoPanner();
  g.gain.value = 0.95; p.pan.setValueAtTime(-0.85, t); p.pan.linearRampToValueAtTime(0.85, t + dur);
  g.connect(p).connect(master!);
  const peak = dur * 0.42;
  /** 잡음 버퍼는 1초뿐 — 길게 이어지게 되풀이 · 차올랐다(peak) 잦아든다 */
  const roar = (type: BiquadFilterType, f0: number, fm: number, f1: number, q: number, top: number, len: number) => {
    const src = ctx!.createBufferSource(); src.buffer = noiseBuf; src.loop = true; src.playbackRate.value = 0.85 + Math.random() * 0.1;
    const f = ctx!.createBiquadFilter(); f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(fm, t + peak); f.frequency.exponentialRampToValueAtTime(f1, t + len);
    const a = ctx!.createGain(); a.gain.setValueAtTime(0.0001, t); a.gain.exponentialRampToValueAtTime(top, t + peak); a.gain.exponentialRampToValueAtTime(0.0001, t + len);
    src.connect(f).connect(a).connect(g); src.start(t); src.stop(t + len + 0.05);
  };
  roar('lowpass', 260, 620, 140, 0.8, 0.6, dur); // 몸통을 울리는 낮은 굉음
  roar('bandpass', 1400, 2800, 600, 0.7, 0.13, dur * 0.92); // 엔진의 쇳소리 섞인 바람 (다가오며 높아졌다 지나가며 낮아진다)
  swell(g, t, dur, 'sawtooth', 48, 0.05, peak);
  tone(g, t + peak - 0.6, 2.4, 'sawtooth', 132, 84, 0.035); // 머리 위를 지나며 뚝 떨어지는 음
}
/** 43차: 뱃속에서 듣는 심장 소리 — 낮고 둔한 두 번 (쿵-쿵) */
export function heartbeat() {
  if (!ready()) return;
  const t = ctx!.currentTime, o = out({ pan: 0, vol: 0.9 }, 1);
  for (const dt of [0, 0.22]) { tone(o, t + dt, 0.18, 'sine', 62, 38, dt ? 0.38 : 0.5); noise(o, t + dt, 0.12, 'lowpass', 140, 60, 0.8, dt ? 0.18 : 0.25, 0.004); }
}
/** 무거운 발소리 한 번 (판초 악마 · 저승사자) */
export function step(heavy = false) {
  if (!ready()) return;
  const t = ctx!.currentTime, o = out({ pan: (Math.random() - 0.5) * 0.6, vol: 0.6 }, 1);
  noise(o, t, heavy ? 0.16 : 0.1, 'lowpass', heavy ? 380 : 700, 120, 0.9, heavy ? 0.5 : 0.3, 0.003);
}
/** 214차 춤의 구두굽 소리 (딱 — 높고 짧게 · 마디 첫 박은 조금 세게) */
export function heelTap(accent = false) {
  if (!ready()) return;
  const t = ctx!.currentTime, o = out({ pan: (Math.random() - 0.5) * 0.4, vol: accent ? 0.5 : 0.36 }, 1);
  noise(o, t, 0.035, 'bandpass', 3200, 2400, 4, accent ? 0.5 : 0.34, 0.001);
  tone(o, t, 0.05, 'triangle', jit(1500), 900, 0.07);
}
/** 331차 16층: 나무 문을 두 번 두드린다 (똑 · 똑) */
export function knockDoor() {
  if (!ready()) return;
  const t = ctx!.currentTime, o = out({ pan: 0, vol: 0.9 }, 1);
  for (let k = 0; k < 2; k++) { knock(o, t + k * 0.24, jit(300), 1, 0.09); knock(o, t + k * 0.24 + 0.004, jit(520), 0.4, 0.05); noise(o, t + k * 0.24, 0.02, 'bandpass', 1500, 900, 1.4, 0.3, 0.001); }
}
/** 검은 문이 열리고 닫힌다 (삐걱 · 쿵) */
export function doorCreak(close = false) {
  if (!ready()) return;
  const t = ctx!.currentTime, o = out({ pan: 0.2, vol: 0.8 }, 1);
  if (!close) for (let k = 0; k < 9; k++) tone(o, t + k * 0.09, 0.12, 'sawtooth', jit(180 + k * 9), 150, 0.05);
  noise(o, t + (close ? 0 : 0.9), 0.4, 'lowpass', 260, 80, 0.8, 0.6, 0.004);
  tone(o, t + (close ? 0 : 0.9), 0.35, 'sine', 60, 40, 0.4);
}
/** 땅이 갈라지고 거대한 손이 솟는다 */
export function groundCrack() {
  if (!ready()) return;
  const t = ctx!.currentTime, o = out({ pan: 0, vol: 1 }, 1);
  for (let k = 0; k < 6; k++) noise(o, t + k * 0.07 + Math.random() * 0.03, 0.12, 'bandpass', jit(1400), 400, 2, 0.4, 0.002);
  noise(o, t, 1.8, 'lowpass', 220, 60, 0.9, 0.8, 0.05);
  tone(o, t, 1.6, 'sawtooth', 48, 30, 0.25);
}
/** 옛날 텔레비전이 꺼지는 소리: 딸깍 + 가늘게 사라지는 고음 */
export function tvOff() {
  if (!ready()) return;
  const t = ctx!.currentTime, o = out({ pan: 0, vol: 0.8 }, 1);
  noise(o, t, 0.05, 'highpass', 3000, 2000, 1, 0.5, 0.001);
  tone(o, t, 0.9, 'sine', 15600, 9000, 0.03);
  tone(o, t, 0.25, 'sine', 120, 50, 0.3);
}
/** 어둠 속 파도: 밀려왔다 쓸려 가는 물소리 몇 번 */
export function waves(dur = 6) {
  if (!ready()) return;
  const t = ctx!.currentTime, o = out({ pan: 0, vol: 0.9 }, 1);
  for (let k = 0; k * 2.6 < dur; k++) {
    const s = t + k * 2.6 + Math.random() * 0.3;
    noise(o, s, 2.4, 'lowpass', 600, 1800, 0.6, 0.45, 1.0);
    noise(o, s + 1.1, 1.8, 'bandpass', 2400, 900, 0.8, 0.18, 0.5);
  }
}

// ───────── 60차 후속: 괴물 비명 (시험) — 칠 때(attack) 내지르는 소리 · 맞을 때(pain) 지르는 비명 ─────────
// 녹음 파일 없이 합성: 톱니파 → 일그러뜨림 → 모음 공명 두 개 → 떨림, 숨소리는 거른 잡음
export type Voice = 'shriek' | 'roar' | 'wail' | 'screech' | 'gurgle' | 'belly' | 'rattle' | 'snarl' | 'warcry' | 'hiss'; // 61차: 뚱뚱이 · 해골 · 짐승 · 갑옷 전사 · 속삭이는 것
let distCurve: Float32Array<ArrayBuffer> | null = null;
function dist(amount: number) {
  if (!distCurve) { const n = 1024; distCurve = new Float32Array(n); for (let k = 0; k < n; k++) { const x = (k / (n - 1)) * 2 - 1; distCurve[k] = ((1 + amount) * x) / (1 + amount * Math.abs(x)); } }
  const w = ctx!.createWaveShaper(); w.curve = distCurve; w.oversample = '2x'; return w;
}
/** 높이 곡선(초, 배수) 따라 우는 목 하나 */
function throat(o: AudioNode, t: number, dur: number, type: OscillatorType, f: number, path: [number, number][], formants: [number, number][], peak: number, vib: [number, number], am?: [number, number], crunch = true, attack = 0.03) {
  const src = ctx!.createOscillator(); src.type = type;
  src.frequency.setValueAtTime(f * path[0][1], t);
  for (const [at, k] of path.slice(1)) src.frequency.linearRampToValueAtTime(f * k, t + at * dur);
  const lfo = ctx!.createOscillator(); lfo.frequency.value = vib[0] * (0.9 + Math.random() * 0.2); const lg = ctx!.createGain(); lg.gain.value = vib[1]; lfo.connect(lg).connect(src.frequency);
  const g = ctx!.createGain();
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + attack); g.gain.setValueAtTime(peak, t + dur * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  let head: AudioNode = src;
  if (crunch) { const d = dist(14); src.connect(d); head = d; }
  const sum = ctx!.createGain(); sum.gain.value = 1;
  for (const [ff, q] of formants) { const bp = ctx!.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = ff; bp.Q.value = q; head.connect(bp).connect(sum); }
  if (am) { const tr = ctx!.createOscillator(); tr.frequency.value = am[0]; const tg = ctx!.createGain(); tg.gain.value = am[1] * peak; tr.connect(tg).connect(g.gain); tr.start(t); tr.stop(t + dur + 0.05); }
  sum.connect(g).connect(o);
  src.start(t); src.stop(t + dur + 0.05); lfo.start(t); lfo.stop(t + dur + 0.05);
}
/** 괴물 비명. mode: attack = 덤비며 내지름(길고 거칠게) · pain = 맞고 지르는 짧은 비명. size가 클수록 낮고 굵게 */
export function scream(v: Voice, s: Spot, mode: 'attack' | 'pain', pitch = 1, size = 1) {
  if (!ready()) return;
  const t = ctx!.currentTime + 0.01, atk = mode === 'attack', o = outMon(s, atk ? 1.25 : 1.1);
  const p = pitch / Math.sqrt(Math.max(0.6, size)) * 0.88; // 61차 후속: 모두 조금씩 낮게 (시험해 보니 너무 높고 가볍다)
  if (v === 'shriek') {
    // 사람 같기도 한 날카로운 비명: 위로 찢어졌다 꺾여 내려앉는다
    const dur = atk ? 0.62 : 0.34;
    throat(o, t, dur, 'sawtooth', 380 * p, atk ? [[0, 0.9], [0.25, 1.6], [0.7, 1.4], [1, 0.78]] : [[0, 1.25], [0.2, 1.7], [1, 0.85]], [[760 * p, 4], [1650 * p, 5]], 0.55, [8, 18]);
    tone(o, t, dur * 0.8, 'sine', 120 * p, 80 * p, 0.22); // 61차 후속: 가슴의 울림을 받친다
    noise(o, t, dur * 0.9, 'bandpass', 1900, 1300, 0.9, 0.08, 0.02);
  } else if (v === 'roar') {
    // 큰 짐승의 포효 · 맞으면 끊어지는 으르렁
    const dur = atk ? 0.85 : 0.42;
    throat(o, t, dur, 'sawtooth', 92 * p, atk ? [[0, 0.8], [0.3, 1.45], [0.75, 1.2], [1, 0.7]] : [[0, 1.4], [1, 0.75]], [[520 * p, 3], [980 * p, 5]], 0.75, [5, 6], [27, 0.55], true, 0.06);
    noise(o, t, dur, 'lowpass', 900, 260, 0.8, 0.28, 0.05);
    tone(o, t, dur * 0.8, 'sine', 64 * p, 40 * p, 0.45);
  } else if (v === 'wail') {
    // 망령의 곡소리: 가늘고 길게 떨리며 메아리친다
    const dur = atk ? 1.0 : 0.55;
    const echo = ctx!.createDelay(1); echo.delayTime.value = 0.19; const fb = ctx!.createGain(); fb.gain.value = 0.38; echo.connect(fb).connect(echo); const wet = ctx!.createGain(); wet.gain.value = 0.6; echo.connect(wet).connect(o);
    const bus = ctx!.createGain(); bus.connect(o); bus.connect(echo);
    throat(bus, t, dur, 'triangle', 250 * p, atk ? [[0, 0.8], [0.35, 1.4], [0.8, 1.2], [1, 0.68]] : [[0, 1.35], [1, 0.72]], [[520 * p, 3], [980 * p, 4]], 0.6, [5, 12], undefined, false, 0.08); // 61차 후속: 망령은 더 낮게 — 가늘게 우는 대신 바닥에서 끌어 올리듯
    throat(bus, t, dur, 'sawtooth', 125 * p, atk ? [[0, 0.85], [0.4, 1.25], [1, 0.7]] : [[0, 1.2], [1, 0.72]], [[380 * p, 3], [700 * p, 4]], 0.22, [4, 4], undefined, false, 0.1);
    noise(bus, t, dur, 'bandpass', 1000, 520, 1.2, 0.07, 0.1);
  } else if (v === 'screech') {
    // 벌레 · 거미: 딸깍이며 끊어지는 높은 찍찍거림
    const n = atk ? 6 : 4;
    for (let k = 0; k < n; k++) {
      const tk = t + k * (atk ? 0.075 : 0.06) + Math.random() * 0.012;
      // 61차 후속: 재충은 훨씬 낮게 — 찍찍이 아니라 껍데기 큰 벌레가 '딱 · 딱' 턱을 부딪치며 그르렁
      noise(o, tk, 0.06, 'bandpass', 1500 * p, 950 * p, 4, 1.3, 0.002);
      tone(o, tk, 0.05, 'square', (720 + Math.random() * 160) * p, 420 * p, 0.12);
      tone(o, tk + 0.004, 0.04, 'sawtooth', (380 + Math.random() * 90) * p, 220 * p, 0.14);
      tone(o, tk, 0.05, 'sine', 140 * p, 90 * p, 0.3);
    }
    if (atk) throat(o, t, 0.46, 'sawtooth', 300 * p, [[0, 1], [0.5, 1.22], [1, 0.78]], [[820 * p, 4], [1400 * p, 4]], 0.42, [26, 40], [22, 0.6]);
  } else if (v === 'belly') {
    // 61차 뚱뚱이: 배 속에서 올라오는 굵은 '우어억' — 출렁이는 떨림(살이 흔들린다) + 아주 낮은 바닥 울림, 덤빌 땐 끝에 트림 같은 꺾임
    const dur = atk ? 0.8 : 0.36;
    throat(o, t, dur, 'sawtooth', 112 * p, atk ? [[0, 0.85], [0.3, 1.3], [0.65, 1.1], [0.8, 1.35], [1, 0.62]] : [[0, 1.25], [0.25, 1.4], [1, 0.7]], [[360 * p, 3.5], [640 * p, 4.5]], 0.72, [4, 5], [9, 0.62], true, 0.05);
    tone(o, t, dur * 0.9, 'sine', 58 * p, 38 * p, 0.6);
    noise(o, t + dur * 0.15, dur * 0.7, 'lowpass', 700, 220, 0.8, 0.22, 0.05);
    if (atk) for (let k = 0; k < 3; k++) tone(o, t + dur * (0.55 + Math.random() * 0.4), 0.05, 'sine', (260 + Math.random() * 200) * p, 120, 0.18);
  } else if (v === 'rattle') {
    // 61차 해골 · 나무 인형: 목청이 없다 — 덤빌 땐 턱을 딱딱딱 부딪치며 뼛속으로 바람이 새고, 맞으면 턱이 몇 번 덜그럭
    const n = atk ? 9 : 4, gap = atk ? 0.052 : 0.06;
    for (let k = 0; k < n; k++) knock(o, t + k * gap + Math.random() * 0.01, (880 + (k % 2) * 180) * p, 0.65 * (1 - k / (n * 1.6)), 0.05);
    if (atk) noise(o, t, n * gap + 0.15, 'bandpass', 700 * p, 460 * p, 2.2, 0.16, 0.08);
  } else if (v === 'snarl') {
    // 61차 짐승: 으르렁 굴리다가 짧게 짖는다 · 맞으면 깨갱
    if (atk) {
      throat(o, t, 0.42, 'sawtooth', 150 * p, [[0, 0.9], [1, 1.05]], [[480 * p, 3], [900 * p, 4]], 0.55, [5, 4], [31, 0.85], true, 0.04);
      throat(o, t + 0.4, 0.2, 'sawtooth', 330 * p, [[0, 1.0], [0.3, 1.45], [1, 0.8]], [[760 * p, 5], [1500 * p, 6]], 0.7, [8, 10]);
    } else throat(o, t, 0.3, 'sawtooth', 400 * p, [[0, 1.1], [0.25, 1.55], [1, 0.75]], [[720 * p, 5], [1500 * p, 6]], 0.5, [10, 14]);
  } else if (v === 'warcry') {
    // 61차 갑옷 전사: 덤빌 땐 '하앗!' 하는 기합 · 맞으면 '윽' — 그때마다 갑옷이 쩔그럭
    if (atk) {
      throat(o, t, 0.5, 'sawtooth', 128 * p, [[0, 0.9], [0.2, 1.32], [0.6, 1.22], [1, 0.8]], [[720 * p, 4], [1180 * p, 5]], 1.0, [6, 4], undefined, true, 0.025);
      noise(o, t, 0.16, 'bandpass', 1500, 1100, 0.8, 0.08, 0.01);
    } else throat(o, t, 0.2, 'sawtooth', 118 * p, [[0, 1.2], [1, 0.82]], [[520 * p, 4], [980 * p, 5]], 0.9, [5, 3], undefined, true, 0.012);
    for (let k = 0; k < (atk ? 2 : 3); k++) clang(o, t + 0.02 + k * 0.055 + Math.random() * 0.02, (1050 + Math.random() * 300) * p, 0.12, 0.07);
  } else if (v === 'hiss') {
    // 61차 속삭이는 것 · 형체 없는 것: 쉬이익 새는 바람 속에 알아들을 수 없는 속삭임 · 맞으면 날카롭게 '쉭'
    const dur = atk ? 0.9 : 0.32;
    noise(o, t, dur, 'bandpass', 1500, 2100, 0.9, atk ? 0.4 : 0.55, atk ? 0.12 : 0.01);
    noise(o, t, dur, 'bandpass', 1000 * p, 1500 * p, 6, 0.34, 0.05);
    if (atk) for (let k = 0; k < 4; k++) noise(o, t + 0.1 + k * 0.17, 0.12, 'bandpass', (900 + Math.random() * 900) * p, (1400 + Math.random() * 600) * p, 9, 0.3, 0.03);
    else throat(o, t, 0.22, 'sawtooth', 420 * p, [[0, 1.35], [1, 0.88]], [[900 * p, 5], [1800 * p, 6]], 0.42, [12, 18]);
  } else {
    // 늪 · 진흙: 목에 걸린 진흙이 꾸르륵 끓는 소리
    const dur = atk ? 0.7 : 0.38;
    throat(o, t, dur, 'sawtooth', 150 * p, atk ? [[0, 0.9], [0.4, 1.3], [1, 0.6]] : [[0, 1.2], [1, 0.6]], [[420 * p, 4], [760 * p, 5]], 0.55, [4, 8], [13, 0.8], true, 0.04);
    for (let k = 0; k < (atk ? 7 : 4); k++) tone(o, t + Math.random() * dur, 0.05, 'sine', (380 + Math.random() * 520) * p, 160, 0.22);
  }
}

// ───────── 262차 사람의 소리 (녹음 없이 합성) — 맞을 때 새는 신음 · 크게 다칠 때의 비명 · 쓰러지며 지르는 마지막 소리 · 놀라 달아나며 지르는 소리 ─────────
// 목청: 두 겹 톱니파(조금 어긋나게 — 목소리의 두께) + 높이의 작은 흔들림(지터) · 모음 공명 넷(아 · 어 · 애 · 우) · 같은 공명을 지나는 숨소리.
// 악마(사람 꼴의 악마 · 권속)는 낮추고 거칠게 일그러뜨린다
export type Cry = 'pain' | 'hurt' | 'death' | 'panic';
const VOW: Record<'a' | 'eo' | 'ae' | 'u', number[]> = { a: [800, 1150, 2600, 3500], eo: [600, 950, 2450, 3400], ae: [700, 1700, 2550, 3500], u: [430, 900, 2300, 3300] };
function vox(o: AudioNode, t: number, dur: number, f0: number, path: [number, number][], vowel: keyof typeof VOW, fem: boolean, peak: number, rough: number, breath: number, shimmer = 0.02) {
  const N = Math.max(16, Math.round(dur * 140)), curve = new Float32Array(N), vr = 5 + Math.random() * 1.5;
  let j = 0;
  for (let k = 0; k < N; k++) {
    const u = k / (N - 1);
    let m = path[path.length - 1][1];
    for (let q = 1; q < path.length; q++) if (u <= path[q][0]) { const [a0, m0] = path[q - 1], [a1, m1] = path[q]; m = m0 + (m1 - m0) * ((u - a0) / Math.max(1e-6, a1 - a0)); break; }
    j = (j + (Math.random() * 2 - 1) * shimmer) * 0.82; // 목소리의 작은 흔들림
    curve[k] = Math.max(40, f0 * m * (1 + j + 0.014 * Math.sin(u * dur * 2 * Math.PI * vr)));
  }
  const src = ctx!.createOscillator(), src2 = ctx!.createOscillator();
  src.type = src2.type = 'sawtooth'; src2.detune.value = 8 + Math.random() * 6;
  src.frequency.setValueCurveAtTime(curve, t, dur); src2.frequency.setValueCurveAtTime(curve, t, dur);
  const mix = ctx!.createGain(); mix.gain.value = 0.5; src.connect(mix); src2.connect(mix);
  let head: AudioNode = mix;
  if (rough > 0) { const d = dist(rough); mix.connect(d); head = d; }
  const lp = ctx!.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = fem ? 5400 : 4300; head.connect(lp);
  const g = ctx!.createGain();
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + Math.min(0.035, dur * 0.15)); g.gain.setValueAtTime(peak, t + dur * 0.62); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  const fs = VOW[vowel].map((f, k) => f * (fem ? (k === 0 ? 1.12 : 1.17) : 1)), qs = [5, 7, 10, 12], gs = [1, 0.72, 0.42, 0.2];
  fs.forEach((f, k) => { const bp = ctx!.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = qs[k]; const fg = ctx!.createGain(); fg.gain.value = gs[k] * 3.4; lp.connect(bp).connect(fg).connect(g); });
  g.connect(o);
  src.start(t); src2.start(t); src.stop(t + dur + 0.05); src2.stop(t + dur + 0.05);
  if (breath > 0) { // 숨: 같은 모음 공명을 지나는 바람 소리
    const nb = ctx!.createBufferSource(); nb.buffer = noiseBuf;
    const ng = ctx!.createGain(); ng.gain.setValueAtTime(0.0001, t); ng.gain.exponentialRampToValueAtTime(breath * peak, t + 0.02); ng.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const bp = ctx!.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = fs[1]; bp.Q.value = 1.3;
    nb.connect(bp).connect(ng).connect(o); nb.start(t, Math.random() * 0.4, dur + 0.05);
  }
}
/** 사람(또는 사람 꼴의 악마)의 소리. fem = 여자 목소리 · pitch = 사람마다의 높이 · demon = 낮고 거칠게 */
export function cry(kind: Cry, fem: boolean, s: Spot, pitch = 1, demon = false) {
  if (!ready()) return;
  const t = ctx!.currentTime + 0.01, o = out(s, kind === 'pain' ? 0.7 : kind === 'death' ? 0.82 : 0.66);
  const p = pitch * (demon ? 0.7 : 1) * (0.93 + Math.random() * 0.14), rough = demon ? 9 : 0;
  const F = (m: number, f: number) => (fem ? f : m) * p;
  if (kind === 'pain') { // 263차: '읏' · '윽' — 아주 짧게 (0.1초 안팎 · 숨 들이켬 없이)
    vox(o, t, 0.085 + Math.random() * 0.045, F(160, 320), [[0, 1.16], [1, 0.86]], Math.random() < 0.5 ? 'eo' : 'u', fem, 0.85, rough + 2, 0.2, 0.03);
  } else if (kind === 'hurt') { // '악!' — 짧게 끊는다
    vox(o, t, 0.13 + Math.random() * 0.05, F(235, 470), [[0, 1.12], [0.35, 1.28], [1, 0.82]], 'a', fem, 0.85, rough + 3, 0.16, 0.04);
  } else if (kind === 'death') { // 쓰러지며 '으악' — 짧게 치솟았다 꺾이고, 끝에 숨이 한 번 빠진다
    const dur = 0.26 + Math.random() * 0.08;
    vox(o, t, dur, F(255, 520), [[0, 1.04], [0.25, 1.3], [1, 0.66]], Math.random() < 0.6 ? 'a' : 'ae', fem, 0.85, rough + 4, 0.2, 0.05);
    noise(o, t + dur * 0.8, 0.18, 'bandpass', fem ? 1400 : 1000, fem ? 700 : 500, 1.1, 0.09, 0.02);
  } else { // panic (263차부터 쓰지 않음 — 시험 창구에만 남긴다)
    const dur = 0.55 + Math.random() * 0.35;
    if (fem) vox(o, t, dur, 880 * p, [[0, 0.95], [0.18, 1.28], [0.55, 1.18], [1, 0.9]], 'ae', true, 0.5, 2, 0.15, 0.03);
    else vox(o, t, dur, 290 * p, [[0, 0.9], [0.25, 1.25], [0.7, 1.15], [1, 0.86]], Math.random() < 0.5 ? 'a' : 'eo', false, 0.55, 3, 0.17, 0.04);
  }
}
/** 262차(시험): 사람의 소리를 WAV로 */
export async function renderCry(kind: Cry, fem: boolean, demon = false, pitch = 1): Promise<Blob> {
  const sr = 44100, oc = new OfflineAudioContext(2, Math.round(sr * 1.8), sr);
  const keep = { ctx, master, noiseBuf };
  ctx = oc as unknown as AudioContext;
  master = oc.createGain(); master.gain.value = 0.55;
  const comp = oc.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6; master.connect(comp).connect(oc.destination);
  noiseBuf = oc.createBuffer(1, sr, sr); const d = noiseBuf.getChannelData(0); for (let k = 0; k < sr; k++) d[k] = Math.random() * 2 - 1;
  offline = true;
  try { cry(kind, fem, { pan: 0, vol: 1 }, pitch, demon); } finally { offline = false; ({ ctx, master, noiseBuf } = keep); }
  return wavOf(await oc.startRendering());
}
/** 60차 후속(시험 창구): 비명 하나를 소리 파일(16비트 WAV)로 뽑는다 — 게임과 같은 합성 그대로 */
export async function renderScream(v: Voice, mode: 'attack' | 'pain', size = 1, pitch = 1): Promise<Blob> {
  const sr = 44100, oc = new OfflineAudioContext(2, Math.round(sr * 1.6), sr);
  const keep = { ctx, master, noiseBuf };
  ctx = oc as unknown as AudioContext;
  master = oc.createGain(); master.gain.value = 0.55;
  const comp = oc.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6; master.connect(comp).connect(oc.destination);
  noiseBuf = oc.createBuffer(1, sr, sr); const d = noiseBuf.getChannelData(0); for (let k = 0; k < sr; k++) d[k] = Math.random() * 2 - 1;
  offline = true;
  const keepBus = monBus; monBus = makeMonBus(oc, master);
  try { scream(v, { pan: 0, vol: 1 }, mode, pitch, size); } finally { offline = false; ({ ctx, master, noiseBuf } = keep); monBus = keepBus; }
  return wavOf(await oc.startRendering());
}
/** 64차(시험 창구): 도어벨 · 미닫이 소리를 WAV로 */
export async function renderDoor(echo = false): Promise<Blob> {
  const sr = 44100, oc = new OfflineAudioContext(2, Math.round(sr * 2.6), sr);
  const keep = { ctx, master, noiseBuf };
  ctx = oc as unknown as AudioContext;
  master = oc.createGain(); master.gain.value = 0.55;
  const comp = oc.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6; master.connect(comp).connect(oc.destination);
  noiseBuf = oc.createBuffer(1, sr, sr); const d = noiseBuf.getChannelData(0); for (let k = 0; k < sr; k++) d[k] = Math.random() * 2 - 1;
  offline = true;
  try { doorBell(echo); if (!echo) doorSlide(); } finally { offline = false; ({ ctx, master, noiseBuf } = keep); }
  return wavOf(await oc.startRendering());
}
/** 61차(시험 창구): 타격음 하나를 WAV로 — 몸 재질별 미리 듣기 */
export async function renderImpact(kind: HitKind, body: Body, pitch = 1, size = 1): Promise<Blob> {
  const sr = 44100, oc = new OfflineAudioContext(2, Math.round(sr * 0.9), sr);
  const keep = { ctx, master, noiseBuf };
  ctx = oc as unknown as AudioContext;
  master = oc.createGain(); master.gain.value = 0.55;
  const comp = oc.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6; master.connect(comp).connect(oc.destination);
  noiseBuf = oc.createBuffer(1, sr, sr); const d = noiseBuf.getChannelData(0); for (let k = 0; k < sr; k++) d[k] = Math.random() * 2 - 1;
  offline = true;
  try { impact(kind, { pan: 0, vol: 1 }, false, body, pitch, size); } finally { offline = false; ({ ctx, master, noiseBuf } = keep); }
  return wavOf(await oc.startRendering());
}
function wavOf(buf: AudioBuffer): Blob {
  const sr = buf.sampleRate;
  const L = buf.getChannelData(0), R = buf.getChannelData(1), n = buf.length, out = new DataView(new ArrayBuffer(44 + n * 4));
  const w = (o: number, str: string) => { for (let k = 0; k < str.length; k++) out.setUint8(o + k, str.charCodeAt(k)); };
  w(0, 'RIFF'); out.setUint32(4, 36 + n * 4, true); w(8, 'WAVE'); w(12, 'fmt '); out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 2, true); out.setUint32(24, sr, true); out.setUint32(28, sr * 4, true); out.setUint16(32, 4, true); out.setUint16(34, 16, true); w(36, 'data'); out.setUint32(40, n * 4, true);
  for (let k = 0; k < n; k++) { out.setInt16(44 + k * 4, Math.max(-1, Math.min(1, L[k])) * 32767, true); out.setInt16(46 + k * 4, Math.max(-1, Math.min(1, R[k])) * 32767, true); }
  return new Blob([out.buffer], { type: 'audio/wav' });
}

// ───────── 167차 파리 폭력 시위 구역: 경찰 사이렌 · 최루탄 발사 · 가스 새는 소리 · 섬광탄 · 화염병 ─────────
/** 프랑스 경찰차의 두 음 사이렌 '삐-뽀' (435 · 580 Hz 를 반 초씩) — 멀리서 들리게 낮고 거칠게 */
export function siren(s: Spot, dur = 3) {
  if (!ready()) return;
  const t = ctx!.currentTime, o = out(s, 0.32);
  for (let k = 0; k * 0.5 < dur; k++) {
    const f = k % 2 ? 580 : 435, t0 = t + k * 0.5;
    tone(o, t0, 0.48, 'square', f, f * 0.995, 0.09);
    tone(o, t0, 0.48, 'sawtooth', f * 2, f * 1.99, 0.025);
  }
}
/** 최루탄 발사기의 둔탁한 '퉁' + 날아가는 쉿 소리 */
export function launcher(s: Spot) {
  if (!ready() || !slot()) return;
  const t = ctx!.currentTime, o = out(s, 0.8);
  tone(o, t, 0.12, 'sine', 150, 60, 0.7);
  noise(o, t, 0.09, 'lowpass', 900, 300, 0.8, 0.5, 0.002);
  noise(o, t + 0.05, 0.5, 'bandpass', jit(3200), 1800, 1.2, 0.12, 0.05);
}
/** 바닥에 떨어진 최루탄이 가스를 뿜는 '치익' */
export function gasHiss(s: Spot) {
  if (!ready() || !slot()) return;
  const t = ctx!.currentTime, o = out(s, 0.55);
  noise(o, t, 1.6, 'highpass', jit(2600), 1800, 0.6, 0.22, 0.08);
  tone(o, t, 0.05, 'triangle', 1400, 900, 0.12);
}
/** 섬광탄 · 폭음: 낮은 쿵 + 터지는 잡음 + 유리 떨림 */
export function boom(s: Spot) {
  if (!ready() || !slot(true)) return;
  const t = ctx!.currentTime, o = out(s, 1.2);
  tone(o, t, 0.5, 'sine', 90, 28, 1.0);
  noise(o, t, 0.6, 'lowpass', 2400, 120, 0.7, 1.1, 0.002);
  noise(o, t + 0.02, 0.25, 'highpass', jit(4200), 2500, 0.8, 0.35, 0.002);
  for (let k = 0; k < 3; k++) noise(o, t + 0.12 + k * 0.07 + Math.random() * 0.05, 0.03, 'highpass', jit(5200), 4000, 0.9, 0.1, 0.001);
}
/** 화염병이 깨지며 확 붙는 불: 유리 깨짐 + 훅 */
export function molotov(s: Spot) {
  if (!ready() || !slot()) return;
  const t = ctx!.currentTime, o = out(s, 0.9);
  for (let k = 0; k < 4; k++) noise(o, t + k * 0.025 + Math.random() * 0.02, 0.05, 'highpass', jit(4800), 3200, 1.1, 0.3, 0.001);
  noise(o, t + 0.05, 0.7, 'lowpass', jit(800), 240, 0.8, 0.75, 0.03);
  noise(o, t + 0.08, 0.5, 'bandpass', jit(1700), 900, 1.2, 0.3, 0.03);
}

/** 225차 귓속말 · 결속의 말이 닿았다: 아주 작은 두 음 (전투 소리에 묻히지 않을 만큼만) */
export function whisper() {
  if (!ready()) return;
  const t = ctx!.currentTime, o = out({ pan: 0, vol: 0.5 }, 1);
  tone(o, t, 0.2, 'sine', 988, 990, 0.09);
  tone(o, t + 0.1, 0.32, 'sine', 1319, 1321, 0.075);
}

/** 288차 링의 종: 놋쇠 종을 망치로 n번 (땡 — 땡 — 땡) — 맑고 길게 울리는 높은 종 */
export function ringBell(n = 1) {
  if (!ready()) return;
  const t = ctx!.currentTime + 0.02, o = out({ pan: 0.12, vol: 0.9 }, 1);
  for (let k = 0; k < n; k++) {
    const at = t + k * 0.42, f = 1180 * (1 + (Math.random() - 0.5) * 0.006);
    for (const [r, a, d] of [[1, 1, 2.2], [2.4, 0.45, 1.1], [3.9, 0.2, 0.6], [5.4, 0.08, 0.3]] as const) {
      tone(o, at, d, 'sine', f * r, f * r * 0.999, 0.2 * a);
      tone(o, at, d * 0.9, 'sine', f * r * 1.004, f * r * 1.003, 0.06 * a); // 맥놀이
    }
    noise(o, at, 0.03, 'bandpass', 3200, 3600, 1.1, 0.12, 0.001); // 망치가 닿는 쇳소리
  }
}
/** 288차 관중의 함성: 낮은 웅성거림이 부풀고 위로 환호가 얹힌다 (big = 끝났을 때) */
export function crowdRoar(dur = 2.6, big = 1) {
  if (!ready()) return;
  const t = ctx!.currentTime + 0.02, o = out({ pan: 0, vol: 0.5 * big }, 1);
  noise(o, t, dur, 'bandpass', 600, 820, 0.8, 0.32, dur * 0.35);
  noise(o, t + 0.12, dur * 0.9, 'bandpass', 1800, 2300, 1.2, 0.16, dur * 0.3);
  noise(o, t, dur * 1.1, 'lowpass', 420, 300, 0.7, 0.22, dur * 0.4);
}
/**
 * 288차 무에타이 시합 음악 (사라마): 피 짜와(리드 피리)의 흐느끼는 가락 · 두 북(낮은 '퉁' · 높은 '딱') · 칭(열린 '칭' · 막은 '짭').
 * 멈출 때까지 돈다 — 한 바퀴(64박)마다 조금씩 빨라진다 (실제 시합처럼 싸움이 무르익을수록). 돌려주는 함수를 부르면 천천히 잦아든다.
 */
/** 298차 불타는 도시: 낮게 우르릉거리는 불 · 잔 불티 · 멀리서 무너지는 소리 (돌려받은 함수로 곧바로 끊는다) */
export function burning(sec: number): () => void {
  if (!ready()) return () => {};
  const c = ctx!, o = out({ pan: 0, vol: 0.9 }, 1), t0 = c.currentTime;
  o.gain.setValueAtTime(0.001, t0); o.gain.exponentialRampToValueAtTime(0.9, t0 + 0.12);
  const src = c.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(320, t0); lp.frequency.linearRampToValueAtTime(620, t0 + Math.max(0.6, sec));
  const g = c.createGain(); g.gain.value = 0.85; src.connect(lp).connect(g).connect(o); src.start(t0);
  noise(o, t0, 0.55, 'lowpass', 1500, 200, 0.7, 0.9, 0.01); // 확 붙는 불
  let alive = true;
  const crackle = () => {
    if (!alive) return;
    const t = c.currentTime;
    for (let k = 0; k < 3; k++) noise(o, t + Math.random() * 0.2, 0.018, 'highpass', 2400 + Math.random() * 2600, 2200, 0.8, 0.16 + Math.random() * 0.2, 0.001);
    if (Math.random() < 0.09) noise(o, t, 0.7, 'lowpass', 240, 60, 0.8, 0.8, 0.02);
    setTimeout(crackle, 160 + Math.random() * 120);
  };
  crackle();
  return () => { if (!alive) return; alive = false; const t = c.currentTime; o.gain.cancelScheduledValues(t); o.gain.setValueAtTime(o.gain.value, t); o.gain.exponentialRampToValueAtTime(0.0008, t + 0.16); src.stop(t + 0.2); }; // 뚝 끊긴다 — 현실
}
export function sarama(): () => void {
  if (!ready()) return () => {};
  const c = ctx!, o = out({ pan: 0, vol: 0.3 }, 1);
  let next = c.currentTime + 0.08, step = 0, alive = true, bpm = 128, deg = 2, hold = 0;
  const scale = [0, 2, 4, 7, 9, 12, 14, 16]; // 다섯 음 (한 옥타브 반)
  const root = 392; // G4 근처 — 피 짜와의 높고 가는 소리
  const reed = (at: number, f: number, dur: number) => {
    const os = c.createOscillator(); os.type = 'sawtooth';
    os.frequency.setValueAtTime(f * 0.96, at); os.frequency.exponentialRampToValueAtTime(f, at + 0.06); // 아래에서 밀어 올리는 꾸밈
    const lfo = c.createOscillator(); lfo.frequency.value = 5.2 + Math.random() * 1.2;
    const lg = c.createGain(); lg.gain.value = f * 0.014; lfo.connect(lg).connect(os.frequency);
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1500; bp.Q.value = 1.4;
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.085, at + 0.04);
    g.gain.setValueAtTime(0.075, Math.max(at + 0.05, at + dur - 0.06)); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    os.connect(bp).connect(g).connect(o); os.start(at); lfo.start(at); os.stop(at + dur + 0.03); lfo.stop(at + dur + 0.03);
  };
  const tick = () => {
    if (!alive || !ctx) return;
    while (next < c.currentTime + 0.3) {
      const spb = 60 / bpm / 2; // 8분음표
      if (step % 4 === 0) noise(o, next, 0.32, 'highpass', 6200, 7200, 0.7, 0.13, 0.002); // 칭
      if (step % 4 === 2) noise(o, next, 0.05, 'highpass', 5200, 5600, 0.7, 0.12, 0.001); // 짭
      if (step % 8 === 0 || step % 8 === 3 || step % 8 === 6) tone(o, next, 0.2, 'sine', 150, 92, 0.32); // 퉁
      if (step % 8 === 2 || step % 8 === 5 || step % 8 === 7) { tone(o, next, 0.07, 'triangle', 330, 270, 0.15); noise(o, next, 0.05, 'bandpass', 950, 720, 2, 0.1, 0.001); } // 딱
      if (hold <= 0) {
        deg = Math.max(0, Math.min(scale.length - 1, deg + [-2, -1, -1, 1, 1, 2, 0][Math.floor(Math.random() * 7)]));
        hold = [1, 2, 2, 3, 4][Math.floor(Math.random() * 5)];
        reed(next, root * Math.pow(2, scale[deg] / 12), hold * spb * 0.97);
      }
      hold--; next += spb; step++;
      if (step % 64 === 0) bpm = Math.min(176, bpm + 7);
    }
  };
  tick();
  const id = setInterval(tick, 80);
  return () => { if (!alive) return; alive = false; clearInterval(id); try { o.gain.setTargetAtTime(0.0001, c.currentTime, 0.35); } catch { /* 무시 */ } };
}
