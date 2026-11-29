// 효과음: 파일 없이 Web Audio로 그 자리에서 만든다 (저작권·용량 걱정 없음).
// 휘두르는 바람 소리, 맨손·둔기·칼날 타격음, 총소리, 쓰러지는 소리.
// 소리는 내 캐릭터에서 멀수록 작게, 화면 왼쪽·오른쪽에 따라 좌우로 나뉜다.

export type HitKind = 'fist' | 'blunt' | 'blade' | 'gun';
/** 맞는 쪽의 몸: 같은 무기라도 대상마다 소리가 다르다 */
export type Body = 'flesh' | 'thug' | 'suturer' | 'monster' | 'player' | 'ash' | 'pret' | 'yak' | 'bones';

const BLADES = new Set(['knife', 'dagger', 'sword', 'arming', 'hatchet', 'needle', 'pickaxe', 'cleaver', 'hook', 'skewer', 'boathook', 'fireaxe', 'greatsword', 'sickle', 'machete', 'saber', 'rapier', 'katana', 'boltcutter']);
export function hitKind(weapon: string | null | undefined, ranged = false): HitKind {
  if (weapon === 'bow') return 'blade'; // 화살은 꽂히는 소리
  if (ranged || weapon === 'pistol') return 'gun';
  if (!weapon) return 'fist';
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

/** 휘두르는 바람 소리 (맨손은 짧고 가볍게, 둔기는 낮고 굵게, 칼은 높고 날카롭게) */
export function swing(kind: HitKind, s: Spot) {
  if (!ready() || kind === 'gun') return;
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

/** 맞는 소리 = 무기 층 + 몸 층. 치명타는 한 겹 더 묵직하게. pitch = 사람마다 다른 높낮이 */
export function impact(kind: HitKind, s: Spot, crit = false, body: Body = 'flesh', pitch = 1, size = 1) {
  if (!ready()) return;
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
    // 해골: 마른 뼈가 부딪히는 딱딱한 소리 두세 번
    for (let k = 0; k < 3; k++) noise(o, t + k * 0.035, 0.03, 'bandpass', 2600 - k * 400, 1800, 6, 0.55 - k * 0.12, 0.001);
    tone(o, t, 0.05, 'square', 900 * pitch, 500, 0.12);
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
export type Voice = 'shriek' | 'roar' | 'wail' | 'screech' | 'gurgle';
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
  const t = ctx!.currentTime + 0.01, atk = mode === 'attack', o = out(s, atk ? 1.25 : 1.1);
  const p = pitch / Math.sqrt(Math.max(0.6, size));
  if (v === 'shriek') {
    // 사람 같기도 한 날카로운 비명: 위로 찢어졌다 꺾여 내려앉는다
    const dur = atk ? 0.62 : 0.34;
    throat(o, t, dur, 'sawtooth', 560 * p, atk ? [[0, 0.9], [0.25, 1.75], [0.7, 1.5], [1, 0.8]] : [[0, 1.3], [0.2, 1.9], [1, 0.9]], [[1100 * p, 4], [2600 * p, 6]], 0.5, [9, 30]);
    noise(o, t, dur * 0.9, 'highpass', 3200, 2400, 0.7, 0.12, 0.02);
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
    throat(bus, t, dur, 'triangle', 420 * p, atk ? [[0, 0.8], [0.35, 1.5], [0.8, 1.25], [1, 0.7]] : [[0, 1.45], [1, 0.75]], [[800 * p, 3], [1500 * p, 4]], 0.55, [6, 22], undefined, false, 0.08);
    noise(bus, t, dur, 'bandpass', 1800, 900, 1.2, 0.08, 0.1);
  } else if (v === 'screech') {
    // 벌레 · 거미: 딸깍이며 끊어지는 높은 찍찍거림
    const n = atk ? 6 : 4;
    for (let k = 0; k < n; k++) {
      const tk = t + k * (atk ? 0.075 : 0.06) + Math.random() * 0.012;
      noise(o, tk, 0.05, 'bandpass', 5200 * p, 3600 * p, 5, 1.6, 0.002);
      tone(o, tk, 0.045, 'square', (2700 + Math.random() * 500) * p, 1900 * p, 0.16);
      tone(o, tk + 0.004, 0.035, 'sawtooth', (1500 + Math.random() * 300) * p, 900 * p, 0.12);
    }
    if (atk) throat(o, t, 0.4, 'sawtooth', 1900 * p, [[0, 1], [0.5, 1.3], [1, 0.8]], [[3800 * p, 4], [2200 * p, 4]], 0.4, [40, 120]);
  } else {
    // 늪 · 진흙: 목에 걸린 진흙이 꾸르륵 끓는 소리
    const dur = atk ? 0.7 : 0.38;
    throat(o, t, dur, 'sawtooth', 150 * p, atk ? [[0, 0.9], [0.4, 1.3], [1, 0.6]] : [[0, 1.2], [1, 0.6]], [[420 * p, 4], [760 * p, 5]], 0.55, [4, 8], [13, 0.8], true, 0.04);
    for (let k = 0; k < (atk ? 7 : 4); k++) tone(o, t + Math.random() * dur, 0.05, 'sine', (380 + Math.random() * 520) * p, 160, 0.22);
  }
}

/** 60차 후속(시험 창구): 비명 하나를 소리 파일(16비트 WAV)로 뽑는다 — 게임과 같은 합성 그대로 */
export async function renderScream(v: Voice, mode: 'attack' | 'pain', size = 1): Promise<Blob> {
  const sr = 44100, oc = new OfflineAudioContext(2, Math.round(sr * 1.6), sr);
  const keep = { ctx, master, noiseBuf };
  ctx = oc as unknown as AudioContext;
  master = oc.createGain(); master.gain.value = 0.55;
  const comp = oc.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6; master.connect(comp).connect(oc.destination);
  noiseBuf = oc.createBuffer(1, sr, sr); const d = noiseBuf.getChannelData(0); for (let k = 0; k < sr; k++) d[k] = Math.random() * 2 - 1;
  offline = true;
  try { scream(v, { pan: 0, vol: 1 }, mode, 1, size); } finally { offline = false; ({ ctx, master, noiseBuf } = keep); }
  const buf = await oc.startRendering();
  const L = buf.getChannelData(0), R = buf.getChannelData(1), n = buf.length, out = new DataView(new ArrayBuffer(44 + n * 4));
  const w = (o: number, str: string) => { for (let k = 0; k < str.length; k++) out.setUint8(o + k, str.charCodeAt(k)); };
  w(0, 'RIFF'); out.setUint32(4, 36 + n * 4, true); w(8, 'WAVE'); w(12, 'fmt '); out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 2, true); out.setUint32(24, sr, true); out.setUint32(28, sr * 4, true); out.setUint16(32, 4, true); out.setUint16(34, 16, true); w(36, 'data'); out.setUint32(40, n * 4, true);
  for (let k = 0; k < n; k++) { out.setInt16(44 + k * 4, Math.max(-1, Math.min(1, L[k])) * 32767, true); out.setInt16(46 + k * 4, Math.max(-1, Math.min(1, R[k])) * 32767, true); }
  return new Blob([out.buffer], { type: 'audio/wav' });
}
