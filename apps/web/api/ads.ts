// 83차 광고판 API (Vercel 함수) — 관리자 페이지 비밀번호(x-admin-key)가 있어야 한다
// GET  /api/ads                                   → { admin: [...], paid: [...] }  (관리자 광고 · 지금 내보내는 유료 광고)
// POST /api/ads  { op: 'put', id?, kind, body, img?, color?, sort?, on? }  → 관리자 광고 넣기 · 고치기
// POST /api/ads  { op: 'del', id }                → 관리자 광고는 지우고, 유료 광고는 내리면서 남은 시간만큼 돌려준다
// POST /api/ads  { op: 'link', id, link }         → 114차 후속: 광고에 링크 달기 · 떼기 (빈 문자열) — 관리자 광고 · 유료 광고 모두
import { createHash, timingSafeEqual } from 'node:crypto';

const SB_URL = 'https://jrqthrgahbrscmzyfknu.supabase.co';
// 공개용 키 (브라우저에도 있는 키). 실제 권한은 MAILER_SECRET(서버 비밀)으로만 생긴다
const SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpycXRocmdhaGJyc2Ntenlma251Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU0MzY3NDQsImV4cCI6MjExMTAxMjc0NH0.QOQaiMJXKp20JurcIQa8G0R2K8Q6bnPCNVlfJ6lhIk4';

function authorized(req: Request): boolean {
  const want = process.env.ADMIN_PASSWORD;
  if (!want) return false;
  const got = req.headers.get('x-admin-key') ?? '';
  return timingSafeEqual(createHash('sha256').update(got).digest(), createHash('sha256').update(want).digest());
}
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
async function rpc(fn: string, args: Record<string, unknown>) {
  const r = await fetch(`${SB_URL}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: SB_KEY, authorization: `Bearer ${SB_KEY}`, 'content-type': 'application/json' }, body: JSON.stringify(args) });
  if (!r.ok) return { error: r.status === 404 ? 'nodb' : `db ${r.status}` };
  return (await r.json()) as unknown;
}

export async function GET(req: Request) {
  if (!authorized(req)) return json({ error: 'denied' }, 401);
  const secret = process.env.MAILER_SECRET ?? '';
  if (!secret) return json({ error: 'config' }, 503);
  return json(await rpc('hm_ad_admin_list', { p_secret: secret }));
}

export async function POST(req: Request) {
  if (!authorized(req)) return json({ error: 'denied' }, 401);
  const secret = process.env.MAILER_SECRET ?? '';
  if (!secret) return json({ error: 'config' }, 503);
  let b: { op?: string; id?: number | null; kind?: string; body?: string; img?: string | null; color?: string | null; sort?: number; on?: boolean; link?: string | null };
  try { b = await req.json(); } catch { return json({ error: 'bad' }, 400); }
  if (b.op === 'del') {
    const id = Number(b.id);
    if (!Number.isFinite(id) || id <= 0) return json({ error: 'bad' }, 400);
    return json(await rpc('hm_ad_admin_del', { p_secret: secret, p_id: id }));
  }
  if (b.op === 'link') {
    const id = Number(b.id);
    if (!Number.isFinite(id) || id <= 0) return json({ error: 'bad' }, 400);
    return json(await rpc('hm_ad_admin_link', { p_secret: secret, p_id: id, p_link: String(b.link ?? '').trim().slice(0, 300) }));
  }
  if (b.op === 'put') {
    const id = b.id == null ? null : Number(b.id);
    if (id !== null && (!Number.isFinite(id) || id <= 0)) return json({ error: 'bad' }, 400);
    if (b.kind !== 'text' && b.kind !== 'img') return json({ error: 'bad' }, 400);
    const j = (await rpc('hm_ad_admin_put', { p_secret: secret, p_id: id, p_kind: b.kind, p_body: String(b.body ?? '').slice(0, 60), p_img: b.img ?? null, p_color: b.color ?? null, p_sort: Math.round(Number(b.sort) || 0), p_on: b.on !== false })) as { ok?: boolean; id?: number; link?: unknown };
    // 114차 후속: 새로 넣을 때 링크도 함께 (link가 오면 — 켜고 끄기에선 보내지 않아 그대로 둔다)
    if (j?.ok && j.id && typeof b.link === 'string') j.link = await rpc('hm_ad_admin_link', { p_secret: secret, p_id: j.id, p_link: b.link.trim().slice(0, 300) });
    return json(j);
  }
  return json({ error: 'bad' }, 400);
}
