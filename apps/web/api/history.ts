// 170차 관리자 '업데이트 기록' (Vercel 함수) — 관리자 페이지 비밀번호(x-admin-key)가 있어야 읽는다
// GET /api/history → { at, rounds: [{ n, from, to, items: [{ h, d, s }] }], misc, plans }
// 자료는 tools/history/gen.mjs 가 git 기록과 plans.json 에서 만든 api/_history.ts (공개 폴더에 두지 않는다 — 아이디어 · 계획이 새지 않게)
import { createHash, timingSafeEqual } from 'node:crypto';
import { HISTORY } from './_history.js';

function authorized(req: Request): boolean {
  const want = process.env.ADMIN_PASSWORD;
  if (!want) return false;
  const got = req.headers.get('x-admin-key') ?? '';
  return timingSafeEqual(createHash('sha256').update(got).digest(), createHash('sha256').update(want).digest());
}
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

export async function GET(req: Request) {
  if (!authorized(req)) return json({ error: 'denied' }, 401);
  return json(HISTORY);
}
