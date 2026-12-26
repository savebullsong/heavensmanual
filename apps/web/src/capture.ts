import { UPDATE_PRIORITY, type Application } from 'pixi.js';

/**
 * 151차 화면 저장 · 짧은 GIF 저장 (PC 단축키 — 영혼 설정의 키 지정에서 바꾼다).
 * 게임 화면(그림판)만 담는다 — 위 상태 창 · 단추 같은 HTML은 빠진다.
 * 그림판은 WebGL이라 그린 직후에만 읽을 수 있다 → Pixi가 그린 바로 뒤(UTILITY 차례)에 한 장씩 베낀다.
 */

/** Pixi가 이번 프레임을 그린 직후에 한 번 부른다 */
export function afterRender(app: Application, fn: () => void) {
  const once = () => { app.ticker.remove(once); fn(); };
  app.ticker.add(once, undefined, UPDATE_PRIORITY.UTILITY);
}

/** 지금 화면 한 장 (기기 화소 그대로) */
export function snapCanvas(app: Application): Promise<HTMLCanvasElement> {
  return new Promise((res) => afterRender(app, () => {
    const src = app.canvas as HTMLCanvasElement;
    const c = document.createElement('canvas');
    c.width = src.width; c.height = src.height;
    c.getContext('2d')!.drawImage(src, 0, 0);
    res(c);
  }));
}

export function saveBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function stamp() {
  const d = new Date(), p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}

/** 지금 화면 한 장을 PNG로 */
export async function snapPng(app: Application): Promise<Blob | null> {
  const c = await snapCanvas(app);
  return new Promise<Blob | null>((r) => c.toBlob(r, 'image/png'));
}

/** 319차 동영상: 이 브라우저가 담을 수 있는 꼴 (mp4 먼저 · 안 되면 webm · 둘 다 안 되면 null) */
export function videoType(): { mime: string; ext: string } | null {
  if (typeof MediaRecorder === 'undefined' || typeof HTMLCanvasElement.prototype.captureStream !== 'function') return null;
  for (const [mime, ext] of [['video/mp4;codecs=avc1.640028', 'mp4'], ['video/mp4', 'mp4'], ['video/webm;codecs=vp9', 'webm'], ['video/webm', 'webm']]) if (MediaRecorder.isTypeSupported(mime)) return { mime, ext };
  return null;
}
/** 319차 동영상 녹화: 멈추거나 maxSecs가 지나면 끝난다. 게임 화면만 (소리 없이) */
export function recordVideo(app: Application, maxSecs: number, onTick: (sec: number) => void): { stop: () => void; done: Promise<{ blob: Blob; ext: string } | null> } | null {
  const ty = videoType(); if (!ty) return null;
  const st = (app.canvas as HTMLCanvasElement).captureStream(30), parts: Blob[] = [];
  let rec: MediaRecorder;
  try { rec = new MediaRecorder(st, { mimeType: ty.mime, videoBitsPerSecond: 8_000_000 }); } catch { return null; }
  const t0 = performance.now(), iv = window.setInterval(() => { const s = (performance.now() - t0) / 1000; onTick(s); if (s >= maxSecs) stop(); }, 200);
  const stop = () => { if (rec.state !== 'inactive') rec.stop(); };
  const done = new Promise<{ blob: Blob; ext: string } | null>((res) => {
    rec.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
    rec.onstop = () => { clearInterval(iv); for (const tr of st.getTracks()) tr.stop(); res(parts.length ? { blob: new Blob(parts, { type: ty.mime.split(';')[0] }), ext: ty.ext } : null); };
    rec.onerror = () => { clearInterval(iv); res(null); };
  });
  rec.start(1000);
  return { stop, done };
}

/**
 * 짧은 GIF: secs초 동안 fps장씩 (가로 maxW 화소로 줄여서) 모아 GIF로 묶는다.
 * onTick(남은 초) · onEncode(0~1) 로 화면에 알린다. 도트 그림이라 줄일 때는 가까운 점으로 (번지지 않게)
 */
export async function recordGif(app: Application, opts: { secs?: number; fps?: number; maxW?: number; onTick?: (left: number) => void; onEncode?: (k: number) => void } = {}): Promise<Blob | null> {
  const secs = opts.secs ?? 3, fps = opts.fps ?? 12, maxW = opts.maxW ?? 640;
  const src = app.canvas as HTMLCanvasElement;
  const k = Math.min(1, maxW / src.width);
  const W = Math.max(2, Math.round(src.width * k)), H = Math.max(2, Math.round(src.height * k));
  const frames: Uint8ClampedArray[] = [];
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d', { willReadFrequently: true })!;
  g.imageSmoothingEnabled = false;
  const n = Math.round(secs * fps), every = 1000 / fps;
  let last = -1e9;
  await new Promise<void>((done) => {
    const grab = () => {
      const now = performance.now();
      if (now - last < every - 2) return;
      last = now;
      g.drawImage(src, 0, 0, W, H);
      frames.push(g.getImageData(0, 0, W, H).data);
      opts.onTick?.(Math.max(0, secs - frames.length / fps));
      if (frames.length >= n) { app.ticker.remove(grab); done(); }
    };
    app.ticker.add(grab, undefined, UPDATE_PRIORITY.UTILITY);
  });
  const out = new ByteOut();
  out.str('GIF89a'); out.u16(W); out.u16(H); out.u8(0); out.u8(0); out.u8(0); // 전역 색표 없음 (장마다 제 색표)
  out.u8(0x21); out.u8(0xff); out.u8(11); out.str('NETSCAPE2.0'); out.u8(3); out.u8(1); out.u16(0); out.u8(0); // 끝없이 되풀이
  const delay = Math.round(100 / fps);
  for (let f = 0; f < frames.length; f++) {
    const { pal, idx } = quantize(frames[f], W * H);
    out.u8(0x21); out.u8(0xf9); out.u8(4); out.u8(0); out.u16(delay); out.u8(0); out.u8(0);
    out.u8(0x2c); out.u16(0); out.u16(0); out.u16(W); out.u16(H); out.u8(0x87); // 제 색표 256
    out.bytes(pal);
    lzw(idx, out);
    opts.onEncode?.((f + 1) / frames.length);
    await new Promise((r) => setTimeout(r, 0)); // 한 장마다 숨 — 게임이 멈춘 듯 보이지 않게
  }
  out.u8(0x3b);
  return new Blob([out.done()], { type: 'image/gif' });
}

/** 늘어나는 바이트 통 */
class ByteOut {
  private b = new Uint8Array(1 << 20);
  private p = 0;
  private grow(n: number) { if (this.p + n <= this.b.length) return; let m = this.b.length * 2; while (m < this.p + n) m *= 2; const nb = new Uint8Array(m); nb.set(this.b.subarray(0, this.p)); this.b = nb; }
  u8(v: number) { this.grow(1); this.b[this.p++] = v & 255; }
  u16(v: number) { this.u8(v); this.u8(v >> 8); }
  str(s: string) { for (let i = 0; i < s.length; i++) this.u8(s.charCodeAt(i)); }
  bytes(a: Uint8Array) { this.grow(a.length); this.b.set(a, this.p); this.p += a.length; }
  done() { return this.b.slice(0, this.p); }
}

/**
 * 한 장의 색을 256색으로: 15비트(5·5·5)로 묶어 자주 쓰인 색부터 256개 (도트 그림은 색 수가 적어 이것으로 충분하다).
 * 고르지 못한 색은 가장 가까운 고른 색으로 (쓰인 15비트 칸마다 한 번만 찾는다)
 */
function quantize(px: Uint8ClampedArray, n: number): { pal: Uint8Array; idx: Uint8Array } {
  const cnt = new Uint32Array(32768), key = new Uint16Array(n);
  for (let i = 0, j = 0; i < n; i++, j += 4) { const c = ((px[j] >> 3) << 10) | ((px[j + 1] >> 3) << 5) | (px[j + 2] >> 3); key[i] = c; cnt[c]++; }
  const used: number[] = [];
  for (let c = 0; c < 32768; c++) if (cnt[c]) used.push(c);
  used.sort((a, b) => cnt[b] - cnt[a]);
  const top = used.slice(0, 256);
  const pal = new Uint8Array(768), map = new Int16Array(32768).fill(-1);
  top.forEach((c, i) => { pal[i * 3] = ((c >> 10) & 31) * 255 / 31; pal[i * 3 + 1] = ((c >> 5) & 31) * 255 / 31; pal[i * 3 + 2] = (c & 31) * 255 / 31; map[c] = i; });
  for (let u = 256; u < used.length; u++) {
    const c = used[u], r = (c >> 10) & 31, g = (c >> 5) & 31, b = c & 31;
    let best = 0, bd = 1e9;
    for (let i = 0; i < top.length; i++) { const t = top[i], dr = r - ((t >> 10) & 31), dg = g - ((t >> 5) & 31), db = b - (t & 31), d = dr * dr * 3 + dg * dg * 4 + db * db * 2; if (d < bd) { bd = d; best = i; } }
    map[c] = best;
  }
  const idx = new Uint8Array(n);
  for (let i = 0; i < n; i++) idx[i] = map[key[i]];
  return { pal, idx };
}

/** GIF의 LZW (최소 부호 8비트 · 255바이트 조각) — 사전은 세대 표시로 비운다 (지울 때마다 큰 표를 다시 채우지 않게) */
const LZ_CODE = new Int32Array(4096 * 256), LZ_GEN = new Int32Array(4096 * 256);
let lzGen = 0;
function lzw(idx: Uint8Array, out: ByteOut) {
  const MIN = 8, CLEAR = 1 << MIN, EOI = CLEAR + 1;
  out.u8(MIN);
  const blk = new Uint8Array(255);
  let bl = 0, cur = 0, shift = 0, size = MIN + 1, next = EOI + 1;
  const flushByte = (v: number) => { blk[bl++] = v; if (bl === 255) { out.u8(255); out.bytes(blk); bl = 0; } };
  const emit = (code: number) => { cur |= code << shift; shift += size; while (shift >= 8) { flushByte(cur & 255); cur >>>= 8; shift -= 8; } };
  lzGen++;
  emit(CLEAR);
  let prefix = idx[0];
  for (let i = 1; i < idx.length; i++) {
    const k = idx[i], key = (prefix << 8) | k;
    if (LZ_GEN[key] === lzGen) { prefix = LZ_CODE[key]; continue; }
    emit(prefix);
    if (next === 4096) { emit(CLEAR); next = EOI + 1; size = MIN + 1; lzGen++; }
    else { if (next >= (1 << size)) size++; LZ_GEN[key] = lzGen; LZ_CODE[key] = next++; }
    prefix = k;
  }
  emit(prefix); emit(EOI);
  if (shift > 0) flushByte(cur & 255);
  if (bl) { out.u8(bl); out.bytes(blk.subarray(0, bl)); }
  out.u8(0);
}
