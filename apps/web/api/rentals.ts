// 200차 임대 상가 관리 API (Vercel 함수) — 관리자 페이지 비밀번호(x-admin-key)가 있어야 한다
// GET  /api/rentals                         → { rentals, bids, reports }  (모든 계약된 상가 · 상품 · 열린 입찰 · 신고 최근 200)
// POST /api/rentals  { act: 'wipe', id }    → 상점 비우기 (간판 · 소개 · 상품 · 게임 상품은 주인의 보관 우리로)
// POST /api/rentals  { act: 'done', report } → 신고 처리함
import { createHash, timingSafeEqual } from 'node:crypto';

const SB_URL = 'https://jrqthrgahbrscmzyfknu.supabase.co';
// 공개용 키 (브라우저에도 있는 키). 실제 권한은 MAILER_SECRET(서버 비밀)으로만 생긴다
const SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpycXRocmdhaGJyc2Ntenlma251Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU0MzY3NDQsImV4cCI6MjExMTAxMjc0NH0.QOQaiMJXKp20JurcIQa8G0R2K8Q6bnPCNVlfJ6lhIk4';

function authorized(req: Request): boolean {
  const want = process.env.ADMIN_PASSWORD;
  if (!want) return false;
  const got = req.headers.get('x-admin-key') ?? '';
  const a = createHash('sha256').update(got).digest();
  const b = createHash('sha256').update(want).digest();
  return timingSafeEqual(a, b);
}
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

async function rpc(fn: string, args: Record<string, unknown>) {
  const r = await fetch(`${SB_URL}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: SB_KEY, authorization: `Bearer ${SB_KEY}`, 'content-type': 'application/json' }, body: JSON.stringify(args) });
  if (!r.ok) return { error: `db ${r.status}` };
  return (await r.json()) as Record<string, unknown>;
}

export async function GET(req: Request) {
  if (!authorized(req)) return json({ error: 'denied' }, 401);
  const secret = process.env.MAILER_SECRET ?? '';
  if (!secret) return json({ error: 'config' }, 503);
  return json(await rpc('hm_rental_admin_list', { p_secret: secret }));
}

export async function POST(req: Request) {
  if (!authorized(req)) return json({ error: 'denied' }, 401);
  const secret = process.env.MAILER_SECRET ?? '';
  if (!secret) return json({ error: 'config' }, 503);
  let b: { act?: string; id?: string; report?: number };
  try { b = await req.json(); } catch { return json({ error: 'bad' }, 400); }
  if (b.act === 'wipe' && typeof b.id === 'string' && b.id.length <= 48) return json(await rpc('hm_rental_admin_act', { p_secret: secret, p_id: b.id, p_act: 'wipe', p_report: null }));
  if (b.act === 'done' && Number(b.report) > 0) return json(await rpc('hm_rental_admin_act', { p_secret: secret, p_id: '', p_act: 'done', p_report: Number(b.report) }));
  return json({ error: 'bad' }, 400);
}
