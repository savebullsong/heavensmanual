/**
 * 239차 고친 텍스트 되돌려 적용: npx tsx tools/i18n-apply.ts <고친 파일.json|.csv> [--dry]
 * 관리자 '게임 텍스트'에서 내려받은 파일에 ko_fix · th_fix · en_fix 를 채워 오면, 그 줄의 원래 글을 소스에서 찾아 고친 글로 바꾼다.
 * 원래 글이 그 파일에 꼭 한 번만 있을 때만 바꾼다 (두 번 이상 · 없음 · 코드가 만드는 글(fn)은 건너뛰고 알린다).
 */
import { readFileSync, writeFileSync } from 'node:fs';

type Row = { id: string; ko: string; th: string; en: string; fn?: boolean; ko_fix?: string; th_fix?: string; en_fix?: string; note?: string };
const [, , input, flag] = process.argv;
if (!input) { console.log('쓰는 법: npx tsx tools/i18n-apply.ts <파일.json|파일.csv> [--dry]'); process.exit(1); }
const dry = flag === '--dry';
const raw = readFileSync(input, 'utf8').replace(/^\ufeff/, '');

function parseCsv(s: string): Row[] {
  const rows: string[][] = []; let cur: string[] = [], cell = '', q = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === '"') { if (s[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; continue; }
    if (c === '"') q = true; else if (c === ',') { cur.push(cell); cell = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && s[i + 1] === '\n') i++; cur.push(cell); rows.push(cur); cur = []; cell = ''; } else cell += c;
  }
  if (cell || cur.length) { cur.push(cell); rows.push(cur); }
  const head = rows.shift() ?? [];
  return rows.filter((r) => r.length > 1).map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])) as unknown as Row).map((r) => ({ ...r, fn: String(r.fn) === '1' }));
}
const rows: Row[] = input.endsWith('.csv') ? parseCsv(raw) : (JSON.parse(raw).rows as Row[]);

/** 소스에 적힌 꼴 (작은따옴표 · 큰따옴표 · 백틱) */
const forms = (s: string) => {
  const esc = (q: string) => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').split(q).join('\\' + q);
  return [`'${esc("'")}'`, `"${esc('"')}"`, '`' + s.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${') + '`'];
};
const count = (hay: string, n: string) => { let k = 0, i = -1; while ((i = hay.indexOf(n, i + 1)) >= 0) k++; return k; };

const files = new Map<string, string>();
let done = 0;
const skip: string[] = [];
for (const r of rows) {
  for (const l of ['ko', 'th', 'en'] as const) {
    const fix = (r[`${l}_fix` as const] ?? '').trim() ? r[`${l}_fix` as const]! : '';
    if (!fix || fix === r[l]) continue;
    if (r.fn) { skip.push(`${r.id} (${l}) — 코드가 만드는 글: 손으로 고쳐야 한다`); continue; }
    const file = r.id.slice(0, r.id.indexOf(':'));
    const path = new URL(`../src/${file}`, import.meta.url);
    if (!files.has(file)) { try { files.set(file, readFileSync(path, 'utf8')); } catch { skip.push(`${r.id} — 파일 없음`); continue; } }
    let src = files.get(file)!;
    let olds = forms(r[l]), news = forms(fix), hits = olds.map((o) => count(src, o)), total = hits.reduce((a, b) => a + b, 0);
    if (total > 1) { // 같은 글이 여러 번 — 열쇠 이름(마지막 칸)을 앞에 붙여 다시 찾는다 (예: tpNo: 'Never mind')
      const last = r.id.slice(r.id.lastIndexOf('.') + 1);
      if (/^[A-Za-z_$][\w$]*$/.test(last)) { const o2 = olds.map((o) => `${last}: ${o}`), h2 = o2.map((o) => count(src, o)); if (h2.reduce((a, b) => a + b, 0) === 1) { olds = o2; news = forms(fix).map((n) => `${last}: ${n}`); hits = h2; total = 1; } }
    }
    if (total !== 1) { skip.push(`${r.id} (${l}) — 원래 글이 ${total === 0 ? '없다' : `${total}번 있다`}`); continue; }
    const k = hits.findIndex((h) => h === 1);
    src = src.replace(olds[k], news[k]);
    files.set(file, src); done++;
  }
}
if (!dry) for (const [f, s] of files) writeFileSync(new URL(`../src/${f}`, import.meta.url), s);
console.log(`${dry ? '(시험) ' : ''}바꾼 글 ${done}개 · 건너뛴 것 ${skip.length}개`);
for (const s of skip) console.log('  ' + s);
