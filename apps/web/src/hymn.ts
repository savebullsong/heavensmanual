// 103차 13층 아래 계단 앞: 끌 수 없이 울리는 찬송 — 새로 지은 네 성부 코랄(바장조, 느린 2분음표), 파이프 오르간 소리를 그 자리에서 만든다.
// 파일이 없다 (오실레이터 · 합성 잔향). 배경 소리는 그동안 거의 끈다. 끝날 때는 테이프가 늘어지듯 음이 가라앉으며 꺼진다.
import { audioContext, isMuted, sfxVolume, unlockAudio } from './sfx.ts';
import { duckBgm } from './bgm.ts';

/** 한 칸 = 2분음표. [소프라노, 알토, 테너, 베이스] (MIDI) · f = 늘임표 (한 칸 반) */
type Slot = [number, number, number, number, boolean?];
const SCORE: Slot[] = [
  // 1악절 — 반마침
  [69, 65, 60, 53], [70, 65, 62, 58], [72, 69, 60, 57], [74, 69, 62, 50], [72, 65, 57, 53], [70, 65, 62, 46], [69, 65, 60, 48], [67, 64, 60, 48, true],
  // 2악절 — 온마침
  [72, 69, 65, 53], [74, 70, 65, 58], [72, 69, 65, 57], [69, 65, 62, 50], [70, 67, 62, 55], [69, 65, 60, 48], [67, 64, 58, 48], [65, 60, 57, 41, true],
  // 3악절 — 높이 올라 반마침
  [72, 69, 65, 53], [77, 72, 65, 57], [76, 72, 67, 48], [74, 69, 65, 50], [74, 70, 67, 58], [72, 67, 64, 48], [70, 67, 64, 48], [69, 65, 60, 53, true],
  // 4악절 — 2악절을 되받아 끝맺음
  [72, 69, 65, 53], [74, 70, 65, 58], [72, 69, 65, 57], [69, 65, 62, 50], [70, 67, 62, 55], [69, 65, 60, 48], [67, 64, 58, 48], [65, 60, 57, 41, true],
];
const SLOT = 1.05; // 초

let bus: GainNode | null = null;
let oscs: OscillatorNode[] = [];
let timer = 0;
let playing = false;

const hz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

function reverb(c: AudioContext): ConvolverNode {
  // 돌로 된 큰 방의 잔향 (3초 남짓 · 높은 소리가 먼저 사그라진다)
  const len = Math.floor(c.sampleRate * 3.2), buf = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch); let lp = 0;
    for (let i = 0; i < len; i++) { const t = i / len; lp += ((Math.random() * 2 - 1) - lp) * (0.5 - 0.4 * t); d[i] = lp * Math.pow(1 - t, 2.6) * (i < 400 ? i / 400 : 1); }
  }
  const cv = c.createConvolver(); cv.buffer = buf; return cv;
}

/** 오르간 한 음: 8' 기본 + 4' 옥타브 + 2⅔' 5도 + 2' (+ 베이스는 16' 페달) — 바람이 들어차듯 부드럽게 열리고 닫힌다 */
function pipe(c: AudioContext, out: AudioNode, m: number, t0: number, dur: number, pedal: boolean) {
  const g = c.createGain();
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(1, t0 + 0.06); g.gain.setValueAtTime(1, t0 + dur - 0.05); g.gain.linearRampToValueAtTime(0, t0 + dur + 0.04);
  g.connect(out);
  const f = hz(m);
  const ranks: [number, number, OscillatorType][] = pedal ? [[0.5, 0.5, 'sine'], [1, 0.42, 'triangle'], [2, 0.16, 'sine']] : [[1, 0.36, 'triangle'], [2, 0.2, 'sine'], [3, 0.07, 'sine'], [4, 0.06, 'sine']];
  for (const [mul, amp, type] of ranks) {
    const o = c.createOscillator(); o.type = type; o.frequency.value = f * mul; o.detune.value = (Math.random() - 0.5) * 5;
    const a = c.createGain(); a.gain.value = amp; o.connect(a).connect(g);
    o.start(t0); o.stop(t0 + dur + 0.08);
    oscs.push(o); o.onended = () => { const k = oscs.indexOf(o); if (k >= 0) oscs.splice(k, 1); };
  }
}

/** 2초 앞까지만 음을 걸어 둔다 (오실레이터를 한꺼번에 수백 개 만들지 않게) · 끝까지 가면 잠깐 쉬고 처음부터 */
let at = 0, idx = 0;
function pump(c: AudioContext) {
  while (bus && at < c.currentTime + 2) {
    const [s, a, te, b, ferm] = SCORE[idx];
    const dur = SLOT * (ferm ? 1.7 : 1);
    for (const [m, ped] of [[s, false], [a, false], [te, false], [b, true]] as const) pipe(c, bus, m, at, dur - 0.03, ped);
    at += dur + (ferm ? 0.25 : 0);
    idx = (idx + 1) % SCORE.length;
    if (idx === 0) at += 0.8;
  }
}

/** 찬송을 시작한다 (이미 울리면 그대로). 끝까지 가면 처음부터 다시 — stopHymn을 부를 때까지 */
export function startHymn() {
  if (playing) return;
  unlockAudio();
  const c = audioContext();
  if (!c) return;
  playing = true;
  duckBgm(true);
  bus = c.createGain();
  bus.gain.value = isMuted() ? 0 : 0.2 * Math.max(0.45, sfxVolume());
  const dry = c.createGain(); dry.gain.value = 0.6;
  const wet = c.createGain(); wet.gain.value = 0.75;
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3800;
  bus.connect(lp); lp.connect(dry).connect(c.destination); lp.connect(reverb(c)).connect(wet).connect(c.destination);
  at = c.currentTime + 0.15; idx = 0;
  pump(c);
  timer = window.setInterval(() => { if (playing) pump(c); }, 250);
}

/** 멈춘다. warp = 테이프가 늘어지듯 음이 한 옥타브 가까이 가라앉으며 사그라진다 (쓰러뜨렸을 때) */
export function stopHymn(warp = false) {
  if (!playing) return;
  playing = false;
  clearInterval(timer); timer = 0;
  const c = audioContext(), b = bus;
  duckBgm(false);
  if (!c || !b) return;
  const t = c.currentTime, len = warp ? 2.2 : 0.6;
  for (const o of oscs) { try { if (warp) o.frequency.exponentialRampToValueAtTime(Math.max(20, o.frequency.value * 0.55), t + len); o.stop(t + len + 0.1); } catch { /* 이미 끝남 */ } }
  b.gain.setValueAtTime(b.gain.value, t); b.gain.linearRampToValueAtTime(0, t + len);
  setTimeout(() => { try { b.disconnect(); } catch { /* 그만 */ } }, (len + 3.6) * 1000);
  oscs = []; bus = null;
}
export const hymnPlaying = () => playing;
