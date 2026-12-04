// 83차 광고판 API → 116차 옥외 디지털 광고(DOOH) 관리 (Vercel 함수) — 관리자 페이지 비밀번호(x-admin-key)가 있어야 한다.
// 주소에 'ads'를 쓰지 않는다 (광고 차단기가 /api/ads 를 막는다).
// GET  /api/signs                                   → { admin: [...], live: [...], past: [...] }  (운영 광고 · 나가는 유저 광고 · 지난 7일 끝난 것)
// POST /api/signs  { op: 'put', id?, kind, body, img?, color?, sort?, on?, link? }  → 운영 광고 넣기 · 고치기 (켜진 운영 광고 40개까지)
// POST /api/signs  { op: 'del', id }                → 운영 광고 지우기 (유저 광고면 남은 기간만큼 환불하며 내린다)
// POST /api/signs  { op: 'link', id, link }         → 링크 달기 · 떼기 (빈 문자열)
// POST /api/signs  { op: 'extend', id, hours }      → 유저 광고 연장 (시간)
// POST /api/signs  { op: 'stop', id }               → 정지 (유저 광고는 환불 없이 · 운영 광고는 끄기)
// POST /api/signs  { op: 'refund', id }             → 유저 광고를 내리고 남은 기간만큼 환불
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
  const j = (await rpc('hm_dooh_admin_list', { p_secret: secret })) as { error?: string };
  if (j?.error !== 'nodb') return json(j);
  // r116 전: 예전 목록을 새 모양으로
  const o = (await rpc('hm_ad_admin_list', { p_secret: secret })) as { admin?: unknown[]; paid?: unknown[]; error?: string };
  return json(o.error ? o : { admin: o.admin ?? [], live: o.paid ?? [], past: [], old: true });
}

export async function POST(req: Request) {
  if (!authorized(req)) return json({ error: 'denied' }, 401);
  const secret = process.env.MAILER_SECRET ?? '';
  if (!secret) return json({ error: 'config' }, 503);
  let b: { op?: string; hours?: number; id?: number | null; kind?: string; body?: string; img?: string | null; color?: string | null; sort?: number; on?: boolean; link?: string | null };
  try { b = await req.json(); } catch { return json({ error: 'bad' }, 400); }
  if (b.op === 'del' || b.op === 'extend' || b.op === 'stop' || b.op === 'refund') {
    const id = Number(b.id);
    if (!Number.isFinite(id) || id <= 0) return json({ error: 'bad' }, 400);
    const j = (await rpc('hm_dooh_admin_act', { p_secret: secret, p_id: id, p_op: b.op, p_hours: Math.max(1, Math.min(240, Math.round(Number(b.hours) || 24))) })) as { error?: string };
    if (j?.error === 'nodb' && b.op === 'del') return json(await rpc('hm_ad_admin_del', { p_secret: secret, p_id: id }));
    return json(j);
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
