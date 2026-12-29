// 구글로 로그인 (Vercel 함수, 339차) — 구글이 준 확인표(ID 토큰)를 여기서 검증한 뒤에만 장부를 연다
// 표는 둘 가운데 하나: access(340차 — 아이콘과 글자뿐인 단추가 받아 오는 접근표) · credential(339차 — 구글이 그린 단추의 ID 토큰, 열어 둔 옛 화면용)
// POST /api/google { action: 'login', credential }                    → 이어진 계정이면 로그인 · 아니면 { fresh, email, same }
// POST /api/google { action: 'join',  credential, username, save }    → 처음 온 사람: 게임 아이디만 정해 가입
// POST /api/google { action: 'claim', credential, username }          → 같은 이메일로 인증한 옛 아이디에 잇고 로그인
// POST /api/google { action: 'link',  credential, token }             → 들어와 있는 계정에 구글을 잇기 ('내 영혼')
// POST /api/google { action: 'leave', credential, sure }              → 탈퇴 (sure 없이 부르면 어느 계정인지만 알려 준다)
// 데이터베이스 함수(hm_google_*)는 MAILER_SECRET 없이는 아무것도 하지 않는다. 이름 · 사진은 읽지도 남기지도 않는다.
const SB_URL = 'https://jrqthrgahbrscmzyfknu.supabase.co';
// 공개용 키 (브라우저에도 있는 키)
const SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpycXRocmdhaGJyc2Ntenlma251Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU0MzY3NDQsImV4cCI6MjExMTAxMjc0NH0.QOQaiMJXKp20JurcIQa8G0R2K8Q6bnPCNVlfJ6lhIk4';
// 공개된 값 (src/google339.ts와 같아야 한다)
const CLIENT_ID = '328429082111-jeth90ghapvjecqtnnaj13driorutddv.apps.googleusercontent.com';
const CERTS = 'https://www.googleapis.com/oauth2/v3/certs';

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
}
async function rpc<T>(fn: string, args: Record<string, unknown>): Promise<T | null> {
  try {
    const r = await fetch(`${SB_URL}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: SB_KEY, authorization: `Bearer ${SB_KEY}`, 'content-type': 'application/json' }, body: JSON.stringify(args) });
    if (!r.ok) { console.error('google rpc', fn, r.status); return null; }
    return (await r.json()) as T;
  } catch (e) {
    console.error('google rpc', fn, e);
    return null;
  }
}

type Jwk = JsonWebKey & { kid?: string };
let keys: { at: number; got: number; list: Jwk[] } | null = null; // 구글의 공개 열쇠 (구글이 정한 시간만큼 기억한다)
async function certs(fresh = false): Promise<Jwk[]> {
  if (keys && (fresh ? Date.now() - keys.got < 60000 : keys.at > Date.now())) return keys.list; // 모르는 열쇠 번호로 자꾸 불러도 1분에 한 번만 다시 받는다
  const r = await fetch(CERTS);
  if (!r.ok) throw new Error('certs ' + r.status);
  const age = Number(/max-age=(\d+)/.exec(r.headers.get('cache-control') ?? '')?.[1] ?? 600);
  const d = (await r.json()) as { keys?: Jwk[] };
  keys = { at: Date.now() + Math.max(60, Math.min(age, 86400)) * 1000, got: Date.now(), list: d.keys ?? [] };
  return keys.list;
}
const bytes = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const part = <T>(s: string) => JSON.parse(new TextDecoder().decode(bytes(s))) as T;

interface Who { sub: string; email: string; auth: boolean }
/** 확인표가 진짜인가: 구글의 서명 · 우리 앱에 준 것인가 · 구글이 냈나 · 시간이 남았나 */
async function verify(token: string): Promise<Who | 'bad' | 'expired' | 'net'> {
  if (token.length > 4096) return 'bad';
  const [h, p, s, more] = token.split('.');
  if (!h || !p || !s || more !== undefined) return 'bad';
  try {
    const head = part<{ alg?: string; kid?: string }>(h);
    if (head.alg !== 'RS256' || !head.kid) return 'bad';
    let list: Jwk[];
    try { list = await certs(); if (!list.some((k) => k.kid === head.kid)) list = await certs(true); } catch (e) { console.error('google certs', e); return 'net'; }
    const jwk = list.find((k) => k.kid === head.kid && k.kty === 'RSA');
    if (!jwk) return 'bad';
    const key = await crypto.subtle.importKey('jwk', { kty: 'RSA', n: jwk.n, e: jwk.e, alg: 'RS256', ext: true }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    if (!(await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, bytes(s), new TextEncoder().encode(`${h}.${p}`)))) return 'bad';
    const c = part<{ aud?: string; iss?: string; exp?: number; iat?: number; sub?: string; email?: string; email_verified?: boolean | string; hd?: string }>(p);
    const now = Date.now() / 1000;
    if (c.aud !== CLIENT_ID || (c.iss !== 'accounts.google.com' && c.iss !== 'https://accounts.google.com')) return 'bad';
    if (typeof c.exp !== 'number' || c.exp < now) return 'expired';
    if (typeof c.iat === 'number' && c.iat > now + 300) return 'bad';
    if (typeof c.sub !== 'string' || !/^\d{5,64}$/.test(c.sub)) return 'bad';
    const email = typeof c.email === 'string' && c.email.length <= 120 ? c.email.trim().toLowerCase() : '';
    const ver = c.email_verified === true || c.email_verified === 'true';
    // 구글이 그 주소의 주인임을 책임지는 것은 gmail.com과 구글 워크스페이스뿐 — 나머지는 옛 계정을 찾는 데 쓰지 않는다
    return { sub: c.sub, email, auth: ver && !!email && (email.endsWith('@gmail.com') || !!c.hd) };
  } catch {
    return 'bad';
  }
}

/** 340차 접근표 확인: 구글에 물어 '우리 앱에 준 것'인지부터 본다 (다른 앱이 받은 표를 가져와도 들어올 수 없게) */
async function verifyAccess(token: string): Promise<Who | 'bad' | 'expired' | 'net'> {
  if (token.length > 4096 || !/^[\w.~+/=-]+$/.test(token)) return 'bad';
  try {
    const r = await fetch('https://oauth2.googleapis.com/tokeninfo', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ access_token: token }) });
    if (r.status === 400 || r.status === 401) return 'expired';
    if (!r.ok) { console.error('google tokeninfo', r.status); return 'net'; }
    const c = (await r.json()) as { aud?: string; azp?: string; sub?: string; email?: string; email_verified?: string | boolean; expires_in?: string | number };
    if (c.aud !== CLIENT_ID || (c.azp !== undefined && c.azp !== CLIENT_ID)) return 'bad';
    if (!(Number(c.expires_in) > 0)) return 'expired';
    if (typeof c.sub !== 'string' || !/^\d{5,64}$/.test(c.sub)) return 'bad';
    const email = typeof c.email === 'string' && c.email.length <= 120 ? c.email.trim().toLowerCase() : '', ver = !!email && (c.email_verified === true || c.email_verified === 'true');
    let auth = ver && email.endsWith('@gmail.com');
    if (ver && !auth) { // 회사 메일: 구글 워크스페이스(hd)인지 한 번 더
      const u = await fetch('https://openidconnect.googleapis.com/v1/userinfo', { headers: { authorization: `Bearer ${token}` } }).then((x) => (x.ok ? (x.json() as Promise<{ sub?: string; hd?: string }>) : null)).catch(() => null);
      auth = !!u?.hd && u.sub === c.sub;
    }
    return { sub: c.sub, email, auth };
  } catch (e) { console.error('google tokeninfo', e); return 'net'; }
}

export async function POST(req: Request) {
  const secret = process.env.MAILER_SECRET ?? '';
  if (!secret) return json({ error: 'config' }, 503);
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return json({ error: 'bad' }, 400); }
  const str = (v: unknown) => (typeof v === 'string' ? v : '');
  const who = typeof b?.access === 'string' ? await verifyAccess(b.access) : await verify(str(b?.credential));
  if (typeof who === 'string') return json({ error: who }, who === 'net' ? 502 : 200);
  const base = { p_secret: secret, p_sub: who.sub, p_email: who.email, p_auth: who.auth };
  let r: Record<string, unknown> | null;
  switch (b.action) {
    case 'login': r = await rpc('hm_google_login', base); if (r?.fresh) r.email = who.email; break;
    case 'join': r = await rpc('hm_google_join', { ...base, p_username: str(b.username), p_save: b.save && typeof b.save === 'object' ? b.save : null }); break;
    case 'claim': r = await rpc('hm_google_claim', { ...base, p_username: str(b.username) }); break;
    case 'link': r = await rpc('hm_google_link', { ...base, p_token: str(b.token) }); break;
    case 'leave': r = await rpc('hm_google_leave', { p_secret: secret, p_sub: who.sub, p_check: b.sure !== true }); break;
    default: return json({ error: 'bad' }, 400);
  }
  return r ? json(r) : json({ error: 'net' }, 502);
}
