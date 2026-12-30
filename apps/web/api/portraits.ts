// 인물 그림 API (Vercel 함수)
// GET    /api/portraits              → { slots: { 칸: 그림 주소 } }  관리자가 바꾼 그림만
// POST   /api/portraits?check=1      → 비밀번호 확인
// POST   /api/portraits?slot=칸      → 본문(이미지)으로 그림 교체      [x-admin-key 필요]
// POST   /api/portraits?face=칸&x=&y=&s= → 얼굴 자리 (343차, 그림의 가로 = 1) · s=0이면 지운다 [x-admin-key 필요]
// DELETE /api/portraits?slot=칸      → 기본 그림으로 되돌리기          [x-admin-key 필요]
import { put, del, list } from '@vercel/blob';
import { createHash, timingSafeEqual } from 'node:crypto';

// 36차: src/portraits.ts의 PORTRAIT_SLOTS와 똑같아야 한다 (다르면 vite 빌드가 멈춘다 — vite.config.ts)
const SLOTS = ['kaldrek', 'full-kaldrek', 'magwi', 'full-magwi', 'miss-hwang', 'yellow-wing', 'hwanghon', 'parrot', 'luen', 'pashar', 'goat-king', 'changer', 'succubus', 'accubus', 'besk', 'talus', 'grandpa', 'bulda', 'yunae', 'yunae-teen', 'yunae-20s', 'yunae-30s', 'kwonsa', 'maskgirl', 'grete', 'clavis', 'luka', 'tempo', 'firefly', 'mollo', 'nameless', 'regal', 'starcounter', 'noeul', 'parlo', 'chansaem', 'imado', 'dumi', 'mora', 'onsa', 'full-mora', 'full-onsa', 'harden', 'sprite-miss-hwang', 'sprite-hwanghon', 'sprite-parrot', 'sprite-parrot-up', 'sprite-besk', 'sprite-talus', 'sprite-bulda', 'sprite-maskgirl', 'sprite-yunae-teen', 'sprite-yunae-20s', 'sprite-yunae-30s', 'sprite-goat-king', 'sprite-vendor-butcher', 'sprite-vendor-junk', 'sprite-vendor-water', 'sprite-vendor-medic', 'sprite-vendor-trader', 'sprite-vendor-arms', 'sprite-vendor-hotel', 'sprite-vendor-smith', 'sprite-vendor-tailor', 'bld-ujusae', 'bld-ujusae-night', 'bld-ujusae-heaven', 'bld-loan', 'bld-hell-1', 'bld-hell-2', 'bld-hell-3', 'bld-hell-4', 'bld-hell-5', 'bld-hell-6', 'bld-hell-7', 'bld-hell-8', 'bld-hell-9', 'bld-hell-10', 'bld-hell-11', 'bld-hell-12', 'bld-hell-13', 'load-w1', 'load-w2', 'load-w3', 'load-w4', 'load-t1', 'load-t2', 'load-t3', 'load-t4', 'rsuccubus', 'full-miss-hwang', 'full-yellow-wing', 'full-hwanghon', 'full-luen', 'full-pashar', 'full-goat-king', 'full-changer', 'full-succubus', 'full-rsuccubus', 'full-accubus', 'full-besk', 'full-talus', 'full-grandpa', 'full-bulda', 'full-yunae', 'full-yunae-teen', 'full-yunae-30s', 'full-kwonsa', 'full-maskgirl', 'full-grete', 'full-clavis', 'full-luka', 'full-tempo', 'full-firefly', 'full-mollo', 'full-nameless', 'full-regal', 'full-starcounter', 'full-noeul', 'full-parlo', 'full-harden', 'full-chansaem', 'full-imado', 'full-dumi', 'scene-yw-wake', 'evangel', 'full-evangel'];
// 170차 후속: 예전엔 칸 목록을 manifest.json 한 파일에 적고 '읽고 → 고치고 → 다시 쓰기'를 했다. 그런데 공개(public) 파일은
//   캐시를 건너뛰는 읽기(useCache: false)가 먹지 않아(@vercel/blob: 비공개 파일만 지원) 1분 동안 옛 목록을 읽었다 —
//   그 사이에 다른 칸을 올리면 방금 올린 그림이 빠진 옛 목록이 덮어써져 '새로고침하면 사라짐'.
//   이제 목록 파일 없이, 저장소에 실제로 있는 파일(portraits/칸-시각.확장자)에서 칸마다 가장 늦게 올린 것을 고른다 (덮어쓰기 경쟁이 없다)
const TYPES: Record<string, string> = { 'image/webp': 'webp', 'image/png': 'png', 'image/jpeg': 'jpg' };
const MAX_BYTES = 4 * 1024 * 1024;
const FILE = /^portraits\/(.+)-(\d{13})\.(webp|png|jpg)$/;

// 343차 얼굴 자리도 같은 방식 — 파일 이름에 값을 적는다 (faces/칸-시각-x-y-s.txt, 천 배한 정수). 목록만 읽으면 되고 덮어쓰기 경쟁이 없다.
//   그림을 새로 올리면 그보다 먼저 맞춘 자리는 쓰지 않는다 (다른 그림이니까)
const FACE = /^faces\/(.+)-(\d{13})-(\d{1,4})-(\d{1,4})-(\d{1,4})\.txt$/;
type FaceCur = { at: number; v: [number, number, number]; all: string[] };
async function faceMap(only?: string): Promise<Map<string, FaceCur>> {
  const out = new Map<string, FaceCur>();
  let cursor: string | undefined;
  do {
    const r = await list({ prefix: only ? `faces/${only}-` : 'faces/', limit: 1000, cursor });
    for (const b of r.blobs) {
      const m = FACE.exec(b.pathname);
      if (!m || !SLOTS.includes(m[1]) || (only && m[1] !== only)) continue;
      const at = Number(m[2]), v: [number, number, number] = [Number(m[3]) / 1000, Number(m[4]) / 1000, Number(m[5]) / 1000], c = out.get(m[1]);
      if (!c) out.set(m[1], { at, v, all: [b.url] });
      else { c.all.push(b.url); if (at > c.at) { c.at = at; c.v = v; } }
    }
    cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor);
  return out;
}

type Cur = { url: string; at: number; all: { url: string; at: number }[] };
/** 저장소의 그림 파일 → 칸마다 { 가장 늦은 것, 모든 판 } */
async function current(only?: string): Promise<Map<string, Cur>> {
  const out = new Map<string, Cur>();
  let cursor: string | undefined;
  do {
    const r = await list({ prefix: only ? `portraits/${only}-` : 'portraits/', limit: 1000, cursor });
    for (const b of r.blobs) {
      const m = FILE.exec(b.pathname);
      if (!m || !SLOTS.includes(m[1]) || (only && m[1] !== only)) continue; // 'yunae-'로 찾으면 'yunae-teen-…'도 걸린다 — 칸 이름이 꼭 같아야
      const at = Number(m[2]), c = out.get(m[1]);
      if (!c) out.set(m[1], { url: b.url, at, all: [{ url: b.url, at }] });
      else { c.all.push({ url: b.url, at }); if (at > c.at) { c.url = b.url; c.at = at; } }
    }
    cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor);
  return out;
}

function authorized(req: Request): boolean {
  const want = process.env.ADMIN_PASSWORD;
  if (!want) return false;
  const got = req.headers.get('x-admin-key') ?? '';
  const a = createHash('sha256').update(got).digest();
  const b = createHash('sha256').update(want).digest();
  return timingSafeEqual(a, b);
}

function json(body: unknown, status = 200, cache = 'no-store') {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': cache } });
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function deny() {
  await sleep(800); // 비밀번호 대입을 느리게
  return json({ error: 'unauthorized' }, 401);
}

export async function GET() {
  try {
    const [cur, fc] = await Promise.all([current(), faceMap().catch(() => new Map<string, FaceCur>())]);
    const faces = Object.fromEntries([...fc.entries()].filter(([k, v]) => v.at > (cur.get(k)?.at ?? 0)).map(([k, v]) => [k, v.v]));
    const slots = Object.fromEntries([...cur.entries()].map(([k, v]) => [k, v.url]));
    // 관리자 페이지는 ?fresh= 로 묻는다 (가장자리 캐시를 건너뛴다) · 게임은 30초 가장자리 캐시
    return json({ slots, faces }, 200, 'public, max-age=0, s-maxage=30, stale-while-revalidate=300');
  } catch {
    return json({ slots: {} });
  }
}

export async function POST(req: Request) {
  if (!authorized(req)) return deny();
  const url = new URL(req.url);
  if (url.searchParams.get('check') === '1') return json({ ok: true });
  const fslot = url.searchParams.get('face');
  if (fslot !== null) { // 343차 얼굴 자리
    if (!SLOTS.includes(fslot)) return json({ error: 'unknown slot' }, 400);
    const v = ['x', 'y', 's'].map((k) => Math.round(Number(url.searchParams.get(k)) * 1000));
    if (v.some((n) => !Number.isFinite(n) || n < 0 || n > 4000)) return json({ error: 'bad numbers' }, 400);
    try {
      const olds = (await faceMap(fslot)).get(fslot)?.all ?? [];
      if (v[2] > 0) await put(`faces/${fslot}-${Date.now()}-${v[0]}-${v[1]}-${v[2]}.txt`, 'face', { access: 'public', contentType: 'text/plain', addRandomSuffix: false });
      if (olds.length) await del(olds).catch(() => undefined);
      return json({ ok: true });
    } catch (e) {
      return json({ error: e instanceof Error ? e.message : 'storage error' }, 500);
    }
  }
  const slot = url.searchParams.get('slot') ?? '';
  if (!SLOTS.includes(slot)) return json({ error: 'unknown slot' }, 400);
  const type = (req.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase();
  const ext = TYPES[type];
  if (!ext) return json({ error: 'webp, png, jpeg only' }, 415);
  const body = Buffer.from(await req.arrayBuffer());
  if (!body.length || body.length > MAX_BYTES) return json({ error: 'image too large' }, 413);
  try {
    const at = Date.now();
    const blob = await put(`portraits/${slot}-${at}.${ext}`, body, { access: 'public', contentType: type, addRandomSuffix: false, cacheControlMaxAge: 31536000 });
    // 이 칸의 더 이른 판만 지운다 (같은 칸을 거의 동시에 두 번 올려도 늦은 쪽이 남는다)
    const olds = ((await current(slot)).get(slot)?.all ?? []).filter((x) => x.at < at).map((x) => x.url);
    if (olds.length) await del(olds).catch(() => undefined);
    return json({ ok: true, url: blob.url });
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : 'storage error' }, 500);
  }
}

export async function DELETE(req: Request) {
  if (!authorized(req)) return deny();
  const slot = new URL(req.url).searchParams.get('slot') ?? '';
  if (!SLOTS.includes(slot)) return json({ error: 'unknown slot' }, 400);
  try {
    const all = ((await current(slot)).get(slot)?.all ?? []).map((x) => x.url); // 이 칸의 모든 판 (예전에 남은 것까지 — 기본 그림으로 되돌리면 옛 판이 다시 떠오르지 않게)
    if (all.length) await del(all);
    return json({ ok: true });
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : 'storage error' }, 500);
  }
}
