/** 325차 나눈 글이 원본과 같은가 — 글 파일마다 원본과 나눈 판을 따로 묶어 불러와, 내보내는 것을 세 언어 모두 끝까지 견준다.  npx tsx tools/langsplit-check.ts */
import { build } from 'esbuild';
import { langSplit } from './langsplit.ts';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { writeFileSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { join, basename } from 'node:path';

const src = fileURLToPath(new URL('../src', import.meta.url)), out = '/tmp/langsplit-check'; mkdirSync(out, { recursive: true });
const g = globalThis as any; g.localStorage ??= { getItem: () => null, setItem: () => undefined, removeItem: () => undefined }; g.location ??= new URL('http://x/'); g.document ??= { createElement: () => ({ style: {}, getContext: () => null, classList: { add() {}, toggle() {} }, appendChild() {} }), querySelector: () => null, addEventListener: () => undefined, body: { appendChild() {} }, documentElement: { style: {} } }; g.window ??= g; g.addEventListener ??= () => undefined;
const p = langSplit(src) as any; await p.api.prepare();
const files = [...p.api.code.keys()] as string[];
const entry = files.map((f, k) => `export * as m${k} from ${JSON.stringify(f)};`).join('\n');
/** 바깥 묶음에서 가져다 쓰는 이름들 (껍데기를 만들려고) */
const NAMES = new Map<string, Set<string>>();
for (const f of readdirSync(src)) if (f.endsWith('.ts')) for (const m of readFileSync(join(src, f), 'utf8').matchAll(/import (?!type)(?:\w+,? ?)?\{([^}]*)\} from '([^'.][^']*)'/g)) for (const x of m[1].split(',')) { const n = x.trim().split(' as ')[0].trim(); if (n && !n.startsWith('type ')) (NAMES.get(m[2]) ?? NAMES.set(m[2], new Set()).get(m[2])!).add(n); }
const mk = async (name: string, split: boolean) => { const o = join(out, name + '.mjs'); await build({ stdin: { contents: entry, resolveDir: src, loader: 'ts' }, bundle: true, format: 'esm', platform: 'node', target: 'es2022', charset: 'utf8', outfile: o, logLevel: 'error', loader: { '.css': 'empty', '.png': 'empty' }, define: { __BUILD__: '"x"', 'import.meta.env': '{}' },
  plugins: [{ name: 'stub', setup(b) { b.onResolve({ filter: /^(pixi\.js|@supabase\/|@colyseus\/|gif)/ }, (a) => ({ path: a.path, namespace: 'stub' })); b.onLoad({ filter: /.*/, namespace: 'stub' }, (a) => ({ contents: `const P = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'prototype' ? t.prototype : k === Symbol.iterator ? function* () {} : k === 'then' ? undefined : P), apply: () => P, construct: () => P }); export default P;\n` + [...(NAMES.get(a.path) ?? [])].map((x) => `export const ${x} = P;`).join('\n'), loader: 'js' })); } }, ...(split ? [{ name: 's', setup(b) { b.onResolve({ filter: /^virtual:hm-langgate$/ }, () => ({ path: 'gate', namespace: 'g' })); b.onLoad({ filter: /.*/, namespace: 'g' }, () => ({ contents: ['ko', 'th', 'en'].map((l) => `const ${l} = [\n${p.api.pool[l].join(',\n')}\n];`).join('\n') + '\nexport const T = (i) => ({ ko: ko[i], th: th[i], en: en[i] });', loader: 'js' })); b.onLoad({ filter: /\.ts$/ }, (a) => (p.api.code.has(a.path) ? { contents: p.api.code.get(a.path), loader: 'ts', resolveDir: src } : null)); } } as any] : [])] }); return import(pathToFileURL(o).href); };
writeFileSync(join(out, 'entry.txt'), entry);
const A = await mk('a', false), B = await mk('b', true);
let n = 0; const bad: string[] = [];
const eq = (a: any, b: any, at: string, seen = new Set<any>()) => {
  if (typeof a === 'function') { n++; if (typeof b !== 'function' || a.toString().replace(/\s+/g, '') !== b.toString().replace(/\s+/g, '')) { if (!/\d+\b/.test(at) || a.length !== b?.length) bad.push(at); else if (a.toString().replace(/\s+/g, '').replace(/\d+/g, '') !== b.toString().replace(/\s+/g, '').replace(/\d+/g, '')) bad.push(at); } return; }
  if (a && typeof a === 'object') { if (seen.has(a)) return; seen.add(a); if (!b || typeof b !== 'object') { bad.push(at); return; } const ka = Object.keys(a).sort(), kb = Object.keys(b).sort(); if (ka.join('\u0001') !== kb.join('\u0001')) { bad.push(at + ' {열쇠}'); return; } for (const k of ka) eq(a[k], b[k], at + '.' + k, seen); return; }
  n++; if (!Object.is(a, b)) bad.push(at);
};
files.forEach((f, k) => eq(A['m' + k], B['m' + k], basename(f)));
console.log(`글 ${n}개 견줌 · 다른 것 ${bad.length}`); for (const b of bad.slice(0, 20)) console.log('  ', b);
process.exit(bad.length ? 1 : 0);
