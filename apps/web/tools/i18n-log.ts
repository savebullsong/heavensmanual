/**
 * 240차 텍스트 변경 기록: npx tsx tools/i18n-log.ts <차수> [--base <이전 src 폴더>]
 * 지난 기록(tools/i18n-snapshot.json, 또는 --base 로 준 옛 소스)과 지금 글을 견주어, 새로 생긴 글 · 고친 글 · 지운 글을
 * src/textlog/<차수>.json 에 남긴다 (관리자 '텍스트 변경 기록' 게시판 · AI 검토 · tools/i18n-apply.ts 로 되돌려 적용하는 꼴 그대로).
 * 텍스트가 더해지거나 고쳐지는 업데이트마다 커밋 전에 한 번 돌린다.
 */
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { collectTexts, TEXT_GUIDE, type TextRow } from '../src/textbook.ts';
import { TEXT_FILES } from '../src/textfiles.ts';

const round = Number(process.argv[2]);
if (!(round > 0)) { console.log('쓰는 법: npx tsx tools/i18n-log.ts <차수> [--base <옛 src 폴더>]'); process.exit(1); }
const bi = process.argv.indexOf('--base'), base = bi > 0 ? resolve(process.argv[bi + 1]) : null;
const SNAP = new URL('./i18n-snapshot.json', import.meta.url);

async function rowsFrom(dir: string): Promise<TextRow[]> {
  const have = new Set(readdirSync(dir)), mods: Record<string, unknown> = {};
  for (const f of TEXT_FILES) { if (!have.has(f)) continue; try { mods[f] = await import(pathToFileURL(`${dir}/${f}`).href); } catch { /* 읽지 못한 파일은 건너뛴다 */ } }
  return collectTexts(mods);
}
type Snap = Record<string, [string, string, string]>;
const toSnap = (rows: TextRow[]): Snap => Object.fromEntries(rows.map((r) => [r.id, [r.ko, r.th, r.en]]));

const now = await rowsFrom(resolve(new URL('../src', import.meta.url).pathname));
const prev: Snap = base ? toSnap(await rowsFrom(base)) : existsSync(SNAP) ? (JSON.parse(readFileSync(SNAP, 'utf8')).rows as Snap) : {};
const out: (TextRow & { kind: 'added' | 'changed'; old?: { ko: string; th: string; en: string } })[] = [];
const seen = new Set<string>();
for (const r of now) {
  seen.add(r.id);
  const o = prev[r.id];
  if (!o) out.push({ ...r, kind: 'added' });
  else if (o[0] !== r.ko || o[1] !== r.th || o[2] !== r.en) out.push({ ...r, kind: 'changed', old: { ko: o[0], th: o[1], en: o[2] } });
}
const removed = Object.keys(prev).filter((id) => !seen.has(id));
const added = out.filter((r) => r.kind === 'added').length, changed = out.length - added;
const file = new URL(`../src/textlog/${round}.json`, import.meta.url);
writeFileSync(file, JSON.stringify({
  game: "Heaven's Manual", round, made: new Date().toISOString(), counts: { added, changed, removed: removed.length }, guide: TEXT_GUIDE,
  rows: out.map((r) => ({ id: r.id, kind: r.kind, ko: r.ko, th: r.th, en: r.en, ...(r.fn ? { fn: true } : {}), ...(r.old ? { old: r.old } : {}), ...(r.issues.length ? { issues: r.issues } : {}), ko_fix: '', th_fix: '', en_fix: '', note: '' })),
  removed,
}, null, 1));
writeFileSync(SNAP, JSON.stringify({ round, at: new Date().toISOString(), rows: toSnap(now) }));
console.log(`${round}차 텍스트 기록: 새 글 ${added} · 고친 글 ${changed} · 지운 글 ${removed.length} → src/textlog/${round}.json`);
