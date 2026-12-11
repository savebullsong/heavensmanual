// 170차: 관리자 '업데이트 기록' 게시판 자료 — git 기록(차수별 커밋)과 plans.json(아직 하지 않은 계획)을 모아
// apps/web/api/_history.ts 로 쓴다 (관리자 비밀번호가 있어야 읽는 API가 이 파일을 내보낸다 · 공개 폴더에 두지 않는다)
// 사용법: node tools/history/gen.mjs  (커밋 · 배포 전에)
import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '../..');
const raw = execSync('git log --format=%h%x1f%ad%x1f%s --date=short', { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 << 20 });
const rounds = new Map(); const misc = [];
for (const line of raw.split('\n')) {
  if (!line.trim()) continue;
  const [h, d, s] = line.split('\x1f');
  const m = /^(\d+)차/.exec(s);
  const it = { h, d, s: s.replace(/^\d+차(?:[-(]?\s*\d+\)?|\s*후속\s*\d*|\s*\d+부)?\s*[:·]?\s*/, '').trim() || s };
  if (m) { const n = Number(m[1]); if (!rounds.has(n)) rounds.set(n, []); rounds.get(n).push(it); } else misc.push(it);
}
const list = [...rounds.entries()].sort((a, b) => b[0] - a[0]).map(([n, items]) => ({ n, from: items[items.length - 1].d, to: items[0].d, items }));
const plans = JSON.parse(readFileSync(join(HERE, 'plans.json'), 'utf8'));
const out = { at: new Date().toISOString(), rounds: list, misc, plans };
writeFileSync(join(ROOT, 'apps/web/api/_history.ts'), `// 자동 생성 — tools/history/gen.mjs (손으로 고치지 말 것)\nexport const HISTORY = ${JSON.stringify(out)};\n`);
console.log('history', list.length, 'rounds ·', misc.length, 'misc ·', plans.length, 'plans');
