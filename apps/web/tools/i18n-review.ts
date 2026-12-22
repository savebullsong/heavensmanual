/**
 * 275차 텍스트 검수 장부 — 어디까지 검수했는지 기억한다 (매번 검수하지 않고, 쌓이면 주기적으로 몰아서).
 *
 *   npx tsx tools/i18n-review.ts status                     검수됨 · 외부에 보냄(돌아오지 않음) · 아직 안 함(새로 생기거나 바뀐 줄) 수
 *   npx tsx tools/i18n-review.ts pack <묶음이름> [--max 300] 아직 안 한 줄만 tools/review-out/<묶음이름>/part-NNN.json 으로 (편지 · 사용법과 함께) — 그 줄들은 '보냄'
 *   npx tsx tools/i18n-review.ts done <묶음이름> [--by 누가]  그 묶음의 '보냄' 줄을 '검수됨'으로 (고친 것은 tools/i18n-apply.ts 로 먼저 넣고, i18n-log 를 돌린 뒤)
 *   npx tsx tools/i18n-review.ts mark-log <차수...> --by 누가  그 차수 텍스트 기록(src/textlog/<차수>.json)의 줄을 '검수됨'으로 (차수마다 GPT로 검수했을 때)
 *
 * 줄마다 그때의 글(ko · th · en)의 지문을 적어 둔다 — 검수한 뒤 글이 바뀌면 다시 '아직 안 함'이 된다.
 * 지금 글은 tools/i18n-snapshot.json (i18n-log 가 차수마다 새로 적는다).
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { TEXT_GUIDE } from '../src/textbook.ts';

type Snap = Record<string, [string, string, string]>;
/** 줄마다 [지문, 상태, 묶음] — 묶음의 때 · 누가는 batches 에 한 번만 (장부가 커지지 않게) */
type Mark = [h: string, st: 'done' | 'sent', b: string];
type Ledger = { note: string; batches: Record<string, { at: string; by?: string }>; rows: Record<string, Mark> };

const SNAP = new URL('./i18n-snapshot.json', import.meta.url);
const LEDGER = new URL('./i18n-reviewed.json', import.meta.url);
const snap: Snap = JSON.parse(readFileSync(SNAP, 'utf8')).rows;
const led: Ledger = existsSync(LEDGER) ? JSON.parse(readFileSync(LEDGER, 'utf8')) : { note: '275차 텍스트 검수 장부 — tools/i18n-review.ts 로만 고친다', batches: {}, rows: {} };
const fp = (v: [string, string, string]) => createHash('sha1').update(v.join('\u0001')).digest('hex').slice(0, 12);
const today = () => new Date().toISOString();
const save = () => writeFileSync(LEDGER, JSON.stringify({ note: led.note, batches: led.batches, rows: Object.fromEntries(Object.entries(led.rows).sort(([a], [b]) => a.localeCompare(b))) }).replace(/\],"/g, '],\n"'));
const arg = (k: string, d = '') => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };

/** 이 줄은 어떤 상태인가 — 글이 바뀌었으면 다시 '아직' */
function stateOf(id: string): 'done' | 'sent' | 'todo' {
  const m = led.rows[id], v = snap[id];
  if (!m || !v) return 'todo';
  return m[0] === fp(v) ? m[1] : 'todo';
}

const cmd = process.argv[2];
if (cmd === 'status' || !cmd) {
  const c = { done: 0, sent: 0, todo: 0 }, batches = new Map<string, number>();
  for (const id of Object.keys(snap)) { const s = stateOf(id); c[s]++; if (s === 'sent') batches.set(led.rows[id][2], (batches.get(led.rows[id][2]) ?? 0) + 1); }
  console.log(`전체 ${Object.keys(snap).length}줄 · 검수됨 ${c.done} · 외부에 보냄 ${c.sent} · 아직 안 함 ${c.todo}`);
  for (const [b, n] of batches) console.log(`  보냄 '${b}': ${n}줄 (돌아오면 i18n-apply 뒤 done ${b})`);
} else if (cmd === 'pack') {
  const name = process.argv[3]; if (!name) { console.log('묶음 이름이 필요하다'); process.exit(1); }
  const max = Number(arg('--max', '300')) || 300;
  const ids = Object.keys(snap).filter((id) => stateOf(id) === 'todo').sort();
  if (!ids.length) { console.log('아직 안 한 줄이 없다'); process.exit(0); }
  const dir = new URL(`./review-out/${name}/parts/`, import.meta.url);
  mkdirSync(dir, { recursive: true });
  const parts: string[][] = []; let cur: string[] = [], curFile = '';
  for (const id of ids) {
    const f = id.split(':')[0];
    if (cur.length >= max || (cur.length && f !== curFile && cur.length >= Math.round(max * 0.66))) { parts.push(cur); cur = []; }
    cur.push(id); curFile = f;
  }
  if (cur.length) parts.push(cur);
  parts.forEach((p, i) => {
    const pk = { game: "Heaven's Manual", batch: name, part: `${String(i + 1).padStart(3, '0')}/${String(parts.length).padStart(3, '0')}`, guide: TEXT_GUIDE,
      rows: p.map((id) => ({ id, ko: snap[id][0], th: snap[id][1], en: snap[id][2], ko_fix: '', th_fix: '', en_fix: '', note: '' })) };
    writeFileSync(new URL(`part-${String(i + 1).padStart(3, '0')}.json`, dir), JSON.stringify(pk, null, 1));
  });
  const letter = new URL('./review-letter.md', import.meta.url);
  if (existsSync(letter)) copyFileSync(letter, new URL(`./review-out/${name}/00_검수_편지.md`, import.meta.url));
  for (const id of ids) led.rows[id] = [fp(snap[id]), 'sent', name];
  led.batches[name] = { at: today() };
  save();
  console.log(`'${name}': ${ids.length}줄 → ${parts.length}묶음 (tools/review-out/${name}/) · 장부에 '보냄'`);
} else if (cmd === 'done') {
  const name = process.argv[3], by = arg('--by', 'external');
  let n = 0;
  for (const [id, m] of Object.entries(led.rows)) if (m[1] === 'sent' && m[2] === name && snap[id]) { led.rows[id] = [fp(snap[id]), 'done', name]; n++; }
  led.batches[name] = { ...led.batches[name], at: today(), by };
  save(); console.log(`'${name}': ${n}줄 검수됨 (${by})`);
} else if (cmd === 'mark-log') {
  const by = arg('--by', 'gpt'), rounds = process.argv.slice(3).filter((x) => /^\d+$/.test(x));
  let n = 0;
  for (const r of rounds) {
    const f = new URL(`../src/textlog/${r}.json`, import.meta.url); if (!existsSync(f)) { console.log(`${r}차 기록 없음`); continue; }
    for (const row of JSON.parse(readFileSync(f, 'utf8')).rows as { id: string }[]) if (snap[row.id]) { led.rows[row.id] = [fp(snap[row.id]), 'done', `${r}차`]; n++; }
    led.batches[`${r}차`] = { at: today(), by };
  }
  save(); console.log(`${rounds.join(', ')}차: ${n}줄 검수됨 (${by})`);
} else {
  console.log('쓰는 법: status | pack <이름> [--max 300] | done <이름> [--by 누가] | mark-log <차수...> --by 누가');
}
