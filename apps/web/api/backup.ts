// 170차 게임 백업 (Vercel 함수)
// POST /api/backup                  → 지금 백업을 만들어 디스크(Vercel Blob)에 쌓고 { pathname, url, size, at } [x-admin-key]
// GET  /api/backup?list=1           → 쌓인 백업 목록 { items: [{ pathname, url, size, at }] } [x-admin-key]
// GET  /api/backup?cron=1           → 날마다 한 번 (Vercel Cron · Authorization: Bearer CRON_SECRET) — 쌓고 30일 넘은 것은 지운다
// 백업 파일은 gzip으로 줄인 뒤 AES-256-GCM으로 잠근다 (열쇠 = sha256('hm-backup:' + 관리자 비밀번호)) — Blob 주소가 새어도 읽을 수 없다.
// 관리자 페이지가 내려받아 브라우저에서 같은 열쇠로 풀어 .json 으로 저장한다. 관리자 비밀번호를 바꾸면 그 전 백업은 예전 비밀번호로만 풀린다.
// 자료는 DB 함수 hm_backup_export (170차 · 'DB 적용' 뒤에 생긴다) — 계정 저장본 · 설정 · 편지 · 길드 · 광고 · 송금 · 기록 (세션 · 로그인 시도 · 메일 토큰 · 비밀값은 빼고)
import { createHash, createCipheriv, randomBytes, timingSafeEqual } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { put, list, del } from '@vercel/blob';

const SB_URL = 'https://jrqthrgahbrscmzyfknu.supabase.co';
// 공개용 키 (브라우저에도 있는 키). 실제 권한은 MAILER_SECRET(서버 비밀)으로만 생긴다
const SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpycXRocmdhaGJyc2Ntenlma251Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU0MzY3NDQsImV4cCI6MjExMTAxMjc0NH0.QOQaiMJXKp20JurcIQa8G0R2K8Q6bnPCNVlfJ6lhIk4';
const KEEP_DAYS = 30;
const PREFIX = 'backups/';

const same = (a: string, b: string) => timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest());
function admin(req: Request): boolean {
  const want = process.env.ADMIN_PASSWORD;
  return !!want && same(req.headers.get('x-admin-key') ?? '', want);
}
function cron(req: Request): boolean {
  const want = process.env.CRON_SECRET;
  return !!want && same(req.headers.get('authorization') ?? '', `Bearer ${want}`);
}
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

async function exportAll(): Promise<{ ok?: boolean; error?: string; [k: string]: unknown }> {
  const secret = process.env.MAILER_SECRET ?? '';
  if (!secret) return { error: 'config' };
  const r = await fetch(`${SB_URL}/rest/v1/rpc/hm_backup_export`, { method: 'POST', headers: { apikey: SB_KEY, authorization: `Bearer ${SB_KEY}`, 'content-type': 'application/json' }, body: JSON.stringify({ p_secret: secret }) });
  if (r.status === 404) return { error: 'nofn' }; // DB 함수가 아직 없다 ('DB 적용' 전)
  if (!r.ok) return { error: `db ${r.status}` };
  return (await r.json()) as { ok?: boolean; error?: string };
}
/** gzip → AES-256-GCM: 'HMB1' + iv(12) + 암호문 + 태그(16) (브라우저 WebCrypto와 같은 꼴) */
function seal(data: unknown): Buffer {
  const key = createHash('sha256').update('hm-backup:' + (process.env.ADMIN_PASSWORD ?? '')).digest();
  const iv = randomBytes(12);
  const c = createCipheriv('aes-256-gcm', key, iv);
  const body = Buffer.concat([c.update(gzipSync(Buffer.from(JSON.stringify(data)))), c.final()]);
  return Buffer.concat([Buffer.from('HMB1'), iv, body, c.getAuthTag()]);
}
async function makeBackup(kind: 'manual' | 'daily') {
  if (!process.env.ADMIN_PASSWORD) return { error: 'config' };
  const data = await exportAll();
  if (!data || data.error) return { error: data?.error ?? 'db' };
  const at = new Date();
  const stamp = at.toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const blob = await put(`${PREFIX}${stamp}-${kind}.hmb`, seal({ v: 1, game: 'heavensmanual', kind, at: at.toISOString(), data }), { access: 'public', contentType: 'application/octet-stream', addRandomSuffix: true, cacheControlMaxAge: 0 });
  return { pathname: blob.pathname, url: blob.url, at: at.toISOString() };
}
async function listAll() {
  const out: { pathname: string; url: string; size: number; at: string }[] = [];
  let cursor: string | undefined;
  do {
    const r = await list({ prefix: PREFIX, cursor, limit: 1000 });
    for (const b of r.blobs) out.push({ pathname: b.pathname, url: b.url, size: b.size, at: new Date(b.uploadedAt).toISOString() });
    cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor);
  return out.sort((a, b) => (a.at < b.at ? 1 : -1));
}
async function prune() {
  const old = (await listAll()).filter((b) => Date.now() - Date.parse(b.at) > KEEP_DAYS * 86400e3).map((b) => b.url);
  if (old.length) await del(old);
  return old.length;
}

export async function GET(req: Request) {
  const u = new URL(req.url);
  if (u.searchParams.get('cron')) {
    if (!cron(req)) return json({ error: 'denied' }, 401);
    const made = await makeBackup('daily');
    const pruned = await prune().catch(() => 0);
    return json({ ...made, pruned }, 'error' in made ? 500 : 200);
  }
  if (!admin(req)) return json({ error: 'denied' }, 401);
  if (u.searchParams.get('list')) {
    try { return json({ items: await listAll(), keepDays: KEEP_DAYS, cron: !!process.env.CRON_SECRET }); } catch { return json({ error: 'blob' }, 500); }
  }
  return json({ error: 'bad' }, 400);
}

export async function POST(req: Request) {
  if (!admin(req)) return json({ error: 'denied' }, 401);
  try {
    const made = await makeBackup('manual');
    return json(made, 'error' in made ? (made.error === 'nofn' ? 503 : 500) : 200);
  } catch { return json({ error: 'blob' }, 500); }
}
