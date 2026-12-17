// 226차 마을 밖 판매 권속 PK (Vercel 함수)
// POST /api/stallhit  { id, dmg, reach }  Authorization: Bearer <계정 토큰>
// 치는 사람이 정말 그 권속 곁에 있는지는 게임 기기의 말이 아니라 실시간 서버(Colyseus)가 아는 자리로 본다:
//   1) 실시간 서버 /where 에 그 토큰으로 '내 자리'를 묻고 (토큰의 주인 자기 자리만 알려 준다)
//   2) DB hm_stall_hit 에 서버 비밀(MAILER_SECRET)과 그 자리를 함께 넘긴다 — DB가 같은 구역 · 무기가 닿는 거리인지 보고 체력을 센다
// 게임 기기는 hm_stall_hit 를 직접 부를 수 없다 (서버 비밀이 없다).
const SB_URL = process.env.HM_SB_URL_TEST || 'https://jrqthrgahbrscmzyfknu.supabase.co';
// 공개용 키 (브라우저에도 있는 키). 실제 권한은 MAILER_SECRET(서버 비밀)으로만 생긴다
const SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpycXRocmdhaGJyc2Ntenlma251Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU0MzY3NDQsImV4cCI6MjExMTAxMjc0NH0.QOQaiMJXKp20JurcIQa8G0R2K8Q6bnPCNVlfJ6lhIk4';
const COLY_URL = 'https://sg-sgp-8429cb8e.colyseus.cloud';

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
async function rpc(fn: string, args: Record<string, unknown>): Promise<Record<string, unknown>> {
  try {
    const r = await fetch(`${SB_URL}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: SB_KEY, authorization: `Bearer ${SB_KEY}`, 'content-type': 'application/json' }, body: JSON.stringify(args), signal: AbortSignal.timeout(6000) });
    if (r.status === 404) return { ok: false, error: 'off' }; // DB 함수가 아직 없다 ('DB 적용' 전)
    if (!r.ok) return { ok: false, error: 'net' };
    const d = await r.json();
    return d && typeof d === 'object' ? (d as Record<string, unknown>) : { ok: false, error: 'net' };
  } catch { return { ok: false, error: 'net' }; }
}
/** 실시간 서버 주소: 관리자 설정(net.url)이 있으면 그것 (colyseus.cloud 만) — 5분 기억 */
let colyAt = 0, coly = COLY_URL;
async function colyUrl(): Promise<string> {
  if (process.env.HM_COLY_URL_TEST) return process.env.HM_COLY_URL_TEST;
  if (Date.now() - colyAt < 300_000) return coly;
  colyAt = Date.now();
  const c = (await rpc('hm_config_get', { p_key: 'net' })) as { url?: unknown };
  coly = typeof c?.url === 'string' && /^https:\/\/[a-z0-9.-]+\.colyseus\.cloud$/i.test(c.url) ? c.url : COLY_URL;
  return coly;
}

export async function POST(req: Request) {
  const secret = process.env.MAILER_SECRET ?? '';
  if (!secret) return json({ ok: false, error: 'config' }, 503);
  const a = req.headers.get('authorization') ?? '', token = a.startsWith('Bearer ') ? a.slice(7).trim() : '';
  if (!token || token.length > 200) return json({ ok: false, error: 'login' }, 401);
  let b: { id?: unknown; dmg?: unknown; reach?: unknown };
  try { b = await req.json(); } catch { return json({ ok: false, error: 'bad' }, 400); }
  const id = Math.floor(Number(b.id)), dmg = Math.floor(Number(b.dmg)), reach = Number(b.reach);
  if (!(id > 0) || !(dmg > 0) || !Number.isFinite(reach)) return json({ ok: false, error: 'bad' }, 400);
  // 1) 실시간 서버가 아는 내 자리
  type Where = { key?: unknown; x?: unknown; y?: unknown; at?: unknown; error?: unknown };
  const w: Where | null = await (async () => {
    try {
      const r = await fetch(`${await colyUrl()}/where`, { headers: { authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(4000) });
      return r.ok ? ((await r.json()) as Where) : null;
    } catch { return null; }
  })();
  if (!w || w.error || typeof w.key !== 'string' || typeof w.x !== 'number' || typeof w.y !== 'number') return json({ ok: false, error: 'where' });
  // 2) DB: 같은 구역 · 닿는 거리 · 체력
  const age = Math.max(0, Date.now() - (Number(w.at) || 0));
  return json(await rpc('hm_stall_hit', { p_secret: secret, p_token: token, p_id: id, p_dmg: Math.min(dmg, 1e6), p_zone: w.key, p_x: w.x, p_y: w.y, p_reach: Math.max(0, Math.min(20, reach)), p_age: Math.min(age, 1e9) }));
}
