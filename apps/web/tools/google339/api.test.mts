// 339차 구글로 로그인 — 진짜 처리기(api/google.ts)에 스스로 서명한 확인표를 넣어 본다 (위조 · 지난 표 · 다른 앱의 표는 모두 거절해야 한다).
// 돌리기: npm i --no-save @electric-sql/pglite && npx tsx tools/google339/api.test.mts
// 진짜 처리기 + 메모리 안 Postgres + 스스로 만든 열쇠로 서명한 확인표
import fs from 'fs';
import { PGlite } from '@electric-sql/pglite';
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto';
const src = fs.readFileSync(new URL('./sql.test.mjs', import.meta.url), 'utf8');
const setup = /db\.exec\(`(create schema[\s\S]*?)`\);\nconst sql/.exec(src)![1].replace(/\\\$/g, '$');
const db = new PGlite({ extensions: { pgcrypto } });
await db.exec(setup); await db.exec(fs.readFileSync(new URL('../../../../tools/sql/r339_google.sql', import.meta.url), 'utf8'));
process.env.MAILER_SECRET = 's'.repeat(40);
const pair = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const evil = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const pub = await crypto.subtle.exportKey('jwk', pair.publicKey);
let certHits = 0, certDown = false;
globalThis.fetch = (async (u: string, o?: any) => {
  if (String(u).includes('oauth2/v3/certs')) { certHits++; if (certDown) return new Response('x', { status: 500 }); return new Response(JSON.stringify({ keys: [{ ...pub, kid: 'k1', use: 'sig' }] }), { headers: { 'cache-control': 'public, max-age=20000' } }); }
  if (String(u).includes('/tokeninfo')) { const tk = new URLSearchParams(String(o.body)).get('access_token')!, v = ACC[tk]; if (tk === 'down') return new Response('x', { status: 503 }); return v ? new Response(JSON.stringify(v)) : new Response('{"error":"invalid_token"}', { status: 400 }); }
  if (String(u).includes('/userinfo')) { const v = ACC[String(o.headers.authorization).slice(7)]; return new Response(JSON.stringify({ sub: v?.realSub ?? v?.sub, ...(v?.hd ? { hd: v.hd } : {}) })); }
  const fn = /rpc\/(\w+)/.exec(String(u))![1], a = JSON.parse(o.body), ks = Object.keys(a);
  const r = await db.query(`select ${fn}(${ks.map((k, i) => `${k} => $${i + 1}`).join(', ')}) as r`, ks.map((k) => (k === 'p_save' && a[k] ? JSON.stringify(a[k]) : a[k])));
  return new Response(JSON.stringify((r.rows[0] as any).r), { status: 200 });
}) as any;
const ACC: Record<string, any> = {}; // 340차 접근표
const CID = '328429082111-jeth90ghapvjecqtnnaj13driorutddv.apps.googleusercontent.com';
const b64 = (x: any) => Buffer.from(typeof x === 'string' ? x : JSON.stringify(x)).toString('base64url');
const mk = async (over: any = {}, head: any = {}, key = pair.privateKey) => { const n = Math.floor(Date.now() / 1000); const h = b64({ alg: 'RS256', kid: 'k1', typ: 'JWT', ...head }), p = b64({ iss: 'https://accounts.google.com', aud: CID, sub: '1234567890', email: '한글@gmail.com', email_verified: true, iat: n, exp: n + 3600, name: '아무개', ...over }); return `${h}.${p}.${Buffer.from(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(`${h}.${p}`))).toString('base64url')}`; };
const { POST } = await import('../../api/google.ts');
const call = async (b: any) => (await POST(new Request('http://x/api/google', { method: 'POST', body: typeof b === 'string' ? b : JSON.stringify(b) }))).json() as any;
let bad = 0; const ok = (n: string, c: any, x?: any) => { if (!c) bad++; console.log(c ? '통과' : '실패', n, c ? '' : JSON.stringify(x)); };
let r: any;
certDown = true; r = await call({ action: 'login', credential: await mk() }); ok('열쇠를 못 받으면 net', r.error === 'net', r); certDown = false;
for (const [n, t] of Object.entries({ '남의 열쇠로 서명': await mk({}, {}, evil.privateKey), '다른 앱의 표': await mk({ aud: 'x.apps.googleusercontent.com' }), '구글이 아닌 발행자': await mk({ iss: 'https://evil.example' }), 'alg none': await mk({}, { alg: 'none' }), '모르는 kid': await mk({}, { kid: 'zz' }), '이상한 sub': await mk({ sub: "1' or" }), '빈 표': '', '조각 셋이 아님': 'a.b', '네 조각': (await mk()) + '.x' })) { r = await call({ action: 'login', credential: t }); ok('거절: ' + n, r.error === 'bad', r); }
{ const t = await mk(); const [h, , s] = t.split('.'); r = await call({ action: 'login', credential: `${h}.${b64({ iss: 'https://accounts.google.com', aud: CID, sub: '999999', exp: 9e9 })}.${s}` }); ok('거절: 내용을 바꾼 표', r.error === 'bad', r); }
r = await call({ action: 'login', credential: await mk({ exp: Math.floor(Date.now() / 1000) - 5 }) }); ok('지난 표는 expired', r.error === 'expired', r);
r = await call('{{{'); ok('깨진 본문', r.error === 'bad', r);
r = await call('null'); ok('빈 본문', r.error === 'bad', r);
r = await call({ action: 'nope', credential: await mk() }); ok('모르는 일', r.error === 'bad', r);
r = await call({ action: 'login', credential: await mk() }); ok('처음 온 사람', r.fresh && r.email === '한글@gmail.com' && !('token' in r), r);
r = await call({ action: 'join', credential: await mk(), username: 'Hello_1', save: { visits: 3 } }); ok('가입 (대문자는 소문자로)', r.token && r.username === 'hello_1', r); const tok = r.token;
r = await call({ action: 'login', credential: await mk({ iss: 'accounts.google.com' }) }); ok('다시 로그인', r.token && r.save.visits === 3 && r.username === 'hello_1', r);
r = await call({ action: 'link', credential: await mk({ sub: '777777' }), token: tok }); ok('다른 구글은 이미 있어 거절', r.error === 'has', r);
r = await call({ action: 'login', credential: await mk({ sub: '888888', email: 'a@corp.com' }) }); ok('회사 메일(hd 없음)은 처음으로', r.fresh && r.same.length === 0, r);
r = await call({ action: 'leave', credential: await mk() }); ok('탈퇴 전 확인만', r.check && r.username === 'hello_1', r);
r = await call({ action: 'leave', credential: await mk(), sure: true }); ok('탈퇴', r.ok && !r.check, r);
r = await call({ action: 'login', credential: await mk() }); ok('탈퇴 뒤엔 처음 온 사람', r.fresh, r);
// ── 340차 접근표 (아이콘과 글자뿐인 단추)
const A = (o: any = {}) => ({ aud: CID, azp: CID, sub: '5550001', email: 'pup@gmail.com', email_verified: 'true', expires_in: '3500', scope: 'openid https://www.googleapis.com/auth/userinfo.email', ...o });
Object.assign(ACC, { good: A(), other: A({ aud: 'evil.apps.googleusercontent.com', azp: 'evil.apps.googleusercontent.com' }), azp: A({ azp: 'evil' }), old: A({ expires_in: '0' }), nosub: A({ sub: undefined }), corp: A({ sub: '5550002', email: 'boss@corp.co', hd: 'corp.co' }), corpno: A({ sub: '5550003', email: 'boss@corp.co' }), swap: A({ sub: '5550004', email: 'x@corp.co', hd: 'corp.co', realSub: '999' }), noemail: A({ sub: '5550005', email: undefined, email_verified: undefined }) });
await db.query(`insert into players(username,pass_hash,email,email_verified,save) values('bossold','x','boss@corp.co',true,'{}')`);
for (const [k, e] of [['other', 'bad'], ['azp', 'bad'], ['old', 'expired'], ['nosub', 'bad'], ['zzz', 'expired'], ['down', 'net'], ["a b", 'bad'], ['', 'bad']] as const) { r = await call({ action: 'login', access: k }); ok(`접근표 거절: ${k || '(빈 것)'} → ${e}`, r.error === e, r); }
r = await call({ action: 'login', access: 'good' }); ok('접근표: 처음 온 사람', r.fresh && r.email === 'pup@gmail.com', r);
r = await call({ action: 'join', access: 'good', username: 'wingpup1', save: { visits: 9 } }); ok('접근표: 가입', r.token && r.username === 'wingpup1', r);
r = await call({ action: 'login', access: 'good' }); ok('접근표: 다시 로그인', r.token && r.save.visits === 9, r);
r = await call({ action: 'login', credential: await mk({ sub: '5550001' }) }); ok('옛 화면(ID 토큰)으로도 같은 계정', r.username === 'wingpup1', r);
r = await call({ action: 'login', access: 'corp' }); ok('워크스페이스 메일은 옛 아이디를 알려 준다', r.same?.[0] === 'bossold', r);
r = await call({ action: 'login', access: 'corpno' }); ok('hd 없는 회사 메일은 알려 주지 않는다', r.fresh && r.same.length === 0, r);
r = await call({ action: 'login', access: 'swap' }); ok('userinfo의 사람이 다르면 믿지 않는다', r.fresh && r.same.length === 0, r);
r = await call({ action: 'join', access: 'noemail', username: 'nomail_1' }); ok('이메일을 주지 않아도 가입된다', r.token, r);
ok('공개 열쇠는 기억한다', certHits <= 4, certHits);
delete process.env.MAILER_SECRET; r = await call({ action: 'login', credential: await mk() }); ok('비밀 열쇠가 없으면 config', r.error === 'config', r);
console.log(bad ? `실패 ${bad}` : '모두 통과');
