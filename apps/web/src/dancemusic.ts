// 215차 춤 반주 (서큐버스의 레오타드): 지옥 카바레의 탱고 — 라 화성단음계, 한 박 0.48초(125 BPM), 파일 없이 그 자리에서 만든다.
// 콘트라베이스는 하바네라 박(쿵—·쿵 쿵 쿵), 피아노는 뒷박에 짧게 끊고, 반도네온이 씨앗대로 그때그때 새 가락을 지어 부른다.
// 붓 스네어 · 하이햇 · 네 마디마다 캐스터네츠. 끝낼 때는 마지막 화음을 '짠' 하고 끊는다.
// 박은 오디오 시계를 따른다 — 춤 동작(world.danceTick)도 같은 시계를 읽어 구두굽 · 돌기가 반주에 맞는다.
import { audioContext, noiseBuffer, unlockAudio } from './sfx.ts';
import { bgmMode, bgmVolume, duckBgm } from './bgm.ts';

export const DANCE_BEAT = 0.48;
const BAR = DANCE_BEAT * 4;
const hz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

/** 화음: 뿌리음(베이스 MIDI) · 손가락 셋(피아노) · 화음음(가락이 센박에 고르는 음 — 피치 클래스) */
interface Chord { root: number; pno: number[]; tones: number[]; minor: boolean }
const CH: Record<string, Chord> = {
  Dm: { root: 38, pno: [57, 62, 65], tones: [2, 5, 9], minor: true },
  C: { root: 36, pno: [55, 60, 64], tones: [0, 4, 7], minor: false },
  Bb: { root: 34, pno: [58, 62, 65], tones: [10, 2, 5], minor: false },
  A7: { root: 33, pno: [55, 61, 64], tones: [9, 1, 4, 7], minor: false },
  Gm: { root: 31, pno: [55, 58, 62], tones: [7, 10, 2], minor: true },
  F: { root: 41, pno: [57, 60, 65], tones: [5, 9, 0], minor: false },
};
/** 여덟 마디 진행 둘 — 한 바퀴마다 씨앗대로 고른다 (안달루시아 내림 · 버금딸림으로 돌아 나오기) */
const PROG: string[][] = [
  ['Dm', 'C', 'Bb', 'A7', 'Dm', 'C', 'Bb', 'A7'],
  ['Dm', 'Gm', 'A7', 'Dm', 'Bb', 'Gm', 'A7', 'A7'],
  ['Dm', 'Dm', 'Gm', 'Gm', 'C', 'F', 'A7', 'A7'],
];
/** 라 화성단음계 (가락이 걷는 사다리) — D4 둘레 두 옥타브 */
const SCALE = [62, 64, 65, 67, 69, 70, 73, 74, 76, 77, 79, 81];
/** 가락의 마디 리듬 [박, 길이] — 부르는 마디(촘촘)와 받는 마디(성글게) · 쉬는 마디 */
const CALL: [number, number][][] = [
  [[0, 1.5], [1.5, 0.5], [2, 1], [3, 1]],
  [[0, 0.75], [0.75, 0.25], [1, 1], [2, 0.5], [2.5, 0.5], [3, 1]],
  [[0.5, 0.5], [1, 0.5], [1.5, 0.5], [2, 1.5], [3.5, 0.5]],
  [[0, 0.25], [0.25, 0.25], [0.5, 1.5], [2, 0.25], [2.25, 0.25], [2.5, 1.5]],
  [[0, 0.5], [0.5, 0.5], [1, 0.5], [1.5, 0.5], [2, 2]],
];
const ANSWER: [number, number][][] = [
  [[0, 2], [2, 2]],
  [[0, 3], [3, 1]],
  [[0, 1], [1, 3]],
  [],
  [[0.5, 1.5], [2, 2]],
];

let bus: GainNode | null = null, verbIn: GainNode | null = null;
let timer = 0, playing = false, t0 = 0, nextBar = 0, barN = 0, prog = PROG[0], mel = 69, rnd: () => number = Math.random;
let srcs: AudioScheduledSourceNode[] = [];

function rng(seed: number) { let a = seed >>> 0 || 7; return () => { a = (a + 0x6d2b79f5) >>> 0; let x = a; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
const keep = (s: AudioScheduledSourceNode) => { srcs.push(s); s.onended = () => { const k = srcs.indexOf(s); if (k >= 0) srcs.splice(k, 1); }; };
function level() { return bgmMode() === 'off' ? 0 : 0.4 * bgmVolume(); }

/** 작은 클럽의 잔향 (1.1초 · 따뜻하게) */
function room(c: AudioContext): ConvolverNode {
  const len = Math.floor(c.sampleRate * 1.1), buf = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch); let lp = 0;
    for (let i = 0; i < len; i++) { const t = i / len; lp += ((Math.random() * 2 - 1) - lp) * (0.62 - 0.45 * t); d[i] = lp * Math.pow(1 - t, 3) * (i < 200 ? i / 200 : 1); }
  }
  const cv = c.createConvolver(); cv.buffer = buf; return cv;
}
function env(c: AudioContext, t: number, a: number, peak: number, hold: number, rel: number, pan = 0, wet = 0.25) {
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a);
  g.gain.setValueAtTime(peak, t + a + hold); g.gain.exponentialRampToValueAtTime(0.0001, t + a + hold + rel);
  const p = c.createStereoPanner(); p.pan.value = pan;
  g.connect(p); p.connect(bus!);
  if (wet > 0) { const w = c.createGain(); w.gain.value = wet; p.connect(w).connect(verbIn!); }
  return g;
}
function osc(c: AudioContext, type: OscillatorType, f: number, t: number, end: number, out: AudioNode, amp = 1, detune = 0) {
  const o = c.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = detune;
  const a = c.createGain(); a.gain.value = amp; o.connect(a).connect(out);
  o.start(t); o.stop(end + 0.05); keep(o);
  return o;
}
function noiseHit(c: AudioContext, t: number, dur: number, type: BiquadFilterType, f: number, q: number, peak: number, pan = 0, wet = 0.2) {
  const nb = noiseBuffer(); if (!nb) return;
  const s = c.createBufferSource(); s.buffer = nb; s.playbackRate.value = 0.9 + Math.random() * 0.2;
  const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
  const g = env(c, t, 0.002, peak, 0, dur, pan, wet);
  s.connect(fl).connect(g); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05); keep(s);
}

// ───────── 악기 ─────────
/** 콘트라베이스 (뜯는 소리): 삼각파 + 한 옥타브 아래 사인을 조금 — 휴대폰 스피커에서도 들리게 몸통은 110~180Hz에 둔다 */
function bass(c: AudioContext, m: number, t: number, len: number, peak = 0.5) {
  const g = env(c, t, 0.006, peak, 0.02, Math.min(0.42, len), 0, 0.08);
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 950; lp.Q.value = 0.7; lp.connect(g);
  osc(c, 'triangle', hz(m + 12), t, t + len + 0.45, lp, 0.85);
  osc(c, 'sine', hz(m), t, t + len + 0.3, lp, 0.3);
  osc(c, 'sawtooth', hz(m + 12), t, t + 0.06, lp, 0.12); // 줄을 튕기는 순간
}
/** 피아노 끊어치기: 삼각파 셋을 겹쳐 짧게 */
function stab(c: AudioContext, notes: number[], t: number, peak = 0.07, len = 0.16) {
  for (const [k, m] of notes.entries()) {
    const g = env(c, t + k * 0.006, 0.004, peak, 0.01, len, (k - 1) * 0.25, 0.3);
    osc(c, 'triangle', hz(m), t, t + len + 0.2, g, 1);
    osc(c, 'sine', hz(m * 1) * 2, t, t + len + 0.1, g, 0.25);
  }
}
/** 반도네온: 톱니파 둘(조금 어긋나게) + 한 옥타브 아래 네모파 — 숨이 차오르듯 열리고 늦게 떨린다 */
function bandoneon(c: AudioContext, m: number, t: number, len: number, peak = 0.11) {
  const g = env(c, t, 0.035, peak, Math.max(0.02, len - 0.08), 0.1, 0.12, 0.35);
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 0.8;
  lp.frequency.setValueAtTime(1100, t); lp.frequency.linearRampToValueAtTime(3200, t + 0.08); lp.frequency.linearRampToValueAtTime(2000, t + len);
  lp.connect(g);
  const f = hz(m);
  const a = osc(c, 'sawtooth', f, t, t + len + 0.15, lp, 0.5, -7);
  const b = osc(c, 'sawtooth', f, t, t + len + 0.15, lp, 0.5, 7);
  osc(c, 'square', f / 2, t, t + len + 0.15, lp, 0.18);
  if (len > 0.5) { // 길게 끄는 음만 늦게 떨린다
    const v = c.createOscillator(); v.frequency.value = 5.4; const vd = c.createGain(); vd.gain.setValueAtTime(0, t); vd.gain.linearRampToValueAtTime(9, t + Math.min(0.5, len * 0.6));
    v.connect(vd); vd.connect(a.detune); vd.connect(b.detune); v.start(t); v.stop(t + len + 0.15); keep(v);
  }
}
/** 큰북 (작게): 낮은 쿵 + 북채가 닿는 딱 (작은 스피커는 이쪽으로 듣는다) */
function kick(c: AudioContext, t: number, peak = 0.26) {
  const g = env(c, t, 0.003, peak, 0.01, 0.18, 0, 0);
  const o = c.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(52, t + 0.12);
  o.connect(g); o.start(t); o.stop(t + 0.3); keep(o);
  noiseHit(c, t, 0.018, 'bandpass', 1800, 1.2, peak * 0.35, 0, 0);
}
const brush = (c: AudioContext, t: number, peak = 0.09) => noiseHit(c, t, 0.14, 'bandpass', 2100, 0.9, peak, 0.15, 0.35);
const hat = (c: AudioContext, t: number, peak = 0.025) => noiseHit(c, t, 0.035, 'highpass', 7600, 0.7, peak, -0.25, 0.05);
const castanet = (c: AudioContext, t: number, peak = 0.07) => noiseHit(c, t, 0.022, 'bandpass', 3600, 7, peak, 0.35, 0.18);

/** 가락의 다음 음: 마디마다 가 닿을 높이(aim)가 있다 — 부르는 마디는 높이 올라가고 받는 마디는 내려와 앉는다.
 *  센박이면 aim 쪽으로 가는 길의 화음음 (가끔 크게 뛴다) · 여린 박이면 aim 쪽으로 음계 한 칸 (가끔 꾸밈음처럼 거꾸로) */
let aim = 72;
function nextNote(ch: Chord, strong: boolean): number {
  if (strong) {
    const cand = SCALE.concat([61, 72, 75, 78]).filter((m) => ch.tones.includes(((m % 12) + 12) % 12) && m >= 60 && m <= 81);
    const goal = mel + (aim - mel) * (0.45 + rnd() * 0.35) + (rnd() < 0.15 ? (rnd() < 0.5 ? 7 : -7) : 0);
    let best = cand[0], bd = 1e9;
    for (const m of cand) { const d = Math.abs(m - goal) + rnd() * 1.5 + (m === mel ? 2 : 0); if (d < bd) { bd = d; best = m; } }
    return best;
  }
  const k = SCALE.reduce((bi, m, i) => (Math.abs(m - mel) < Math.abs(SCALE[bi] - mel) ? i : bi), 0);
  const toward = aim > mel ? 1 : aim < mel ? -1 : rnd() < 0.5 ? 1 : -1;
  const dir = rnd() < 0.2 ? -toward : toward;
  return SCALE[Math.max(0, Math.min(SCALE.length - 1, k + dir))];
}

/** 한 마디를 걸어 둔다 */
function bar(c: AudioContext, t: number) {
  const pos = barN % 8;
  if (pos === 0) prog = PROG[Math.floor(rnd() * PROG.length)];
  const ch = CH[prog[pos]], B = DANCE_BEAT, intro = barN === 0;
  // 하바네라 베이스: 1 · 1과 ¾ · 2 · 2와 ½ (두 번)
  const third = ch.root + (ch.minor ? 3 : 4), fifth = ch.root + 7;
  if (!intro) {
    for (const [o, m] of [[0, ch.root], [0.75, ch.root], [1, third], [1.5, fifth], [2, ch.root], [2.75, ch.root], [3, fifth], [3.5, pos === 7 ? ch.root + 11 : third]] as const) bass(c, m, t + o * B, o % 1 ? 0.2 : 0.42, o % 2 === 0 ? 0.5 : 0.36);
    for (const o of [0.5, 1.5, 2.5, 3.5]) stab(c, ch.pno, t + o * B, o === 3.5 ? 0.04 : 0.055);
    kick(c, t); kick(c, t + 2 * B, 0.26);
    brush(c, t + B); brush(c, t + 3 * B, 0.1);
    for (let k = 0; k < 8; k++) hat(c, t + k * B * 0.5 + (k % 2 ? 0.02 : 0), k % 2 ? 0.03 : 0.018);
  } else {
    // 첫 마디: 캐스터네츠가 문을 열고 베이스가 끌어당긴다
    for (const o of [0, 0.25, 0.5, 2, 2.25, 2.5, 3, 3.25, 3.5, 3.75]) castanet(c, t + o * B, o >= 3 ? 0.08 : 0.06);
    bass(c, 33, t + 3 * B, 0.4, 0.4); bass(c, 37, t + 3.5 * B, 0.4, 0.42);
  }
  if (pos === 3 || pos === 7) for (const o of [3, 3.25, 3.5, 3.625, 3.75]) castanet(c, t + o * B, 0.055); // 네 마디마다 캐스터네츠
  // 반도네온: 홀수 마디는 부르고 짝수 마디는 받는다 (가끔 쉰다)
  if (!intro && !(pos === 7 && rnd() < 0.35)) {
    const rh = pos % 2 === 0 ? CALL[Math.floor(rnd() * CALL.length)] : ANSWER[Math.floor(rnd() * ANSWER.length)];
    aim = pos % 2 === 0 ? 72 + Math.floor(rnd() * 8) : pos === 7 ? 62 : 64 + Math.floor(rnd() * 6); // 부르고 · 받고 · 여덟째 마디는 으뜸음 레로 내려앉는다
    for (const [o, len] of rh) {
      mel = nextNote(ch, o % 1 === 0);
      bandoneon(c, mel, t + o * B, len * B * 0.94, o === 0 ? 0.17 : 0.15);
    }
  }
  barN++;
}

function pump(c: AudioContext) {
  while (bus && nextBar < c.currentTime + 1.4) { bar(c, nextBar); nextBar += BAR; }
  if (bus) bus.gain.setTargetAtTime(level(), c.currentTime, 0.3); // 설정 막대를 움직이면 곧 따른다
}

/** 춤을 시작할 때: 반주를 건다 (이미 울리면 그대로). 같은 씨앗이면 같은 가락 */
export function startDanceMusic(seed: number) {
  if (playing) return;
  unlockAudio();
  const c = audioContext();
  if (!c || c.state !== 'running') return;
  playing = true; rnd = rng(seed ^ 0x5bd1e995); barN = 0; mel = 69; aim = 72;
  duckBgm(true, 'dance');
  bus = c.createGain(); bus.gain.value = level();
  const comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3; comp.attack.value = 0.01; comp.release.value = 0.2;
  verbIn = c.createGain(); verbIn.gain.value = 1;
  const v = room(c), vg = c.createGain(); vg.gain.value = 0.5;
  verbIn.connect(v).connect(vg).connect(bus);
  const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 45; hp.Q.value = 0.6; // 들리지 않는 낮은 울림은 걷어 낸다
  bus.connect(hp).connect(comp).connect(c.destination);
  t0 = c.currentTime + 0.08; nextBar = t0;
  pump(c);
  timer = window.setInterval(() => { if (playing) pump(c); }, 200);
}
/** 반주의 박 시계 (초, 첫 마디 첫 박 = 0) — 울리지 않으면 null (춤은 제 시계로) */
export function danceMusicTime(): number | null {
  const c = audioContext();
  return playing && c && c.state === 'running' ? c.currentTime - t0 : null; // 소리가 잠시 멈췄으면(전화 · 다른 앱) 춤은 제 시계로
}
export const danceMusicOn = () => playing;
/** 멈춘다: 마지막 화음을 '짠' 끊고 (라단조 · 낮은 레 · 심벌 스침) 사그라진다 */
export function stopDanceMusic(cut = true) {
  if (!playing) return;
  playing = false;
  clearInterval(timer); timer = 0;
  const c = audioContext(), b = bus;
  duckBgm(false, 'dance');
  if (!c || !b) return;
  const t = c.currentTime;
  for (const s of srcs) { try { s.stop(t + 0.04); } catch { /* 이미 끝남 */ } }
  srcs = [];
  if (cut && level() > 0) { // 짠!
    const tt = t + 0.06;
    stab(c, [57, 62, 65, 69], tt, 0.12, 0.5); bass(c, 26, tt, 0.6, 0.6); kick(c, tt, 0.32);
    noiseHit(c, tt, 1.3, 'highpass', 5200, 0.5, 0.06, 0, 0.5);
  }
  b.gain.setTargetAtTime(0, t + 0.9, 0.25);
  setTimeout(() => { try { b.disconnect(); } catch { /* 그만 */ } }, 3200);
  bus = null; verbIn = null;
}
