/**
 * 239차 텍스트 전수 점검 (노드): npx tsx tools/i18n-lint.ts [--json out.json] [--csv out.csv]
 * 게임과 같은 모음(textbook.ts)을 쓰고, 문제 종류별 개수와 줄을 보여 준다.
 */
import { readdirSync, writeFileSync } from 'node:fs';
import { collectTexts, textsCsv, textsJson } from '../src/textbook.ts';
import { TEXT_FILES } from '../src/textfiles.ts';

const mods: Record<string, unknown> = {};
const fail: string[] = [];
const have = new Set(readdirSync(new URL('../src/', import.meta.url)));
for (const f of TEXT_FILES) {
  if (!have.has(f)) { fail.push(`${f} (없음)`); continue; }
  try { mods[f] = await import(`../src/${f}`); } catch (e) { fail.push(`${f}: ${String(e).slice(0, 120)}`); }
}
const rows = collectTexts(mods);
const kinds = new Map<string, number>();
for (const r of rows) for (const i of r.issues) { const k = i.replace(/ ko:.*$/, '').replace(/\(.*\)$/, ''); kinds.set(k, (kinds.get(k) ?? 0) + 1); }
console.log(`줄 ${rows.length} · 문제 있는 줄 ${rows.filter((r) => r.issues.length).length}`);
for (const [k, n] of [...kinds].sort((a, b) => b[1] - a[1])) console.log(`  ${k}: ${n}`);
if (fail.length) console.log('못 읽은 파일:', fail.join(' | '));
const a = process.argv;
const j = a.indexOf('--json'); if (j > 0) writeFileSync(a[j + 1], textsJson(rows));
const c = a.indexOf('--csv'); if (c > 0) writeFileSync(a[c + 1], '\ufeff' + textsCsv(rows));
const s = a.indexOf('--show'); if (s > 0) { const q = a[s + 1]; for (const r of rows.filter((r) => r.issues.some((i) => i.includes(q))).slice(0, Number(a[s + 2] ?? 40))) console.log(`${r.id}\n  ko: ${r.ko.slice(0, 160)}\n  th: ${r.th.slice(0, 160)}\n  en: ${r.en.slice(0, 160)}\n  !! ${r.issues.join(' · ')}`); }
