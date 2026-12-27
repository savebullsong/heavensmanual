/**
 * 325차 쓰는 언어만 받기 — 배포판을 만들 때 글 파일(src/textfiles.ts)의 { ko, th, en } 을 언어마다 다른 파일로 뗀다.
 *   떼는 것: '내 언어로만 읽는' 글 — 밖에서 늘 이름[lang()] 으로만 쓰이고, 값이 다른 코드를 부르지 않는 것.
 *   그대로 두는 것: 도시의 말로 보이는 간판 · 꼬리표처럼 다른 언어도 읽는 것 (이름.th · 이름[l] …) · 다른 코드를 부르는 함수 — 스스로 가려내므로 새 글을 만들 때 신경 쓸 것이 없다.
 *   큰 사전(i18n*.ts)은 열쇠마다: dictFor(다른 언어)로 읽는 열쇠는 KEEP에 적는다. 새 dictFor 쓰임이 생기면 빌드가 멈추고 알려 준다.
 *   개발 서버 · tsx 도구에는 아무 영향이 없다. 관리자 페이지는 세 언어를 모두 받는다.
 */
import type { Plugin } from 'vite';
import { transformWithEsbuild } from 'vite';
import { parseAst } from 'rollup/parseAst';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

type N = { type: string; start: number; end: number; [k: string]: any };
const IDS = ['ko', 'th', 'en'] as const;
/** 다른 언어의 사전에서도 읽는 열쇠: 구인 표지 · 공항 이름 · 그 도시 말로 적힌 구인 쪽지 · 인물 이름(npcnames.ts) */
const KEEP = ['jobSignTag', 'airportOf', 'jobWage', 'jobShift', 'twinGirl', 'shopName', 'hwanghon', 'fbName', 'hvName'];
const DICT_CALLS = 5; // dictFor( 를 부르는 곳 — main 둘 · world 하나 · npcnames 하나 · dialogbook 하나(관리자 페이지 — 세 언어를 모두 받는다)
const GLOBALS = new Set(['String', 'Number', 'Math', 'Object', 'Array', 'JSON', 'Intl', 'Date', 'undefined', 'NaN', 'Infinity', 'parseInt', 'parseFloat', 'isNaN', 'Set', 'Map', 'RegExp', 'Boolean']);

function walk(n: any, f: (n: N, parent: N | null, key: string) => void, parent: N | null = null, key = '') {
  if (!n || typeof n.type !== 'string') return;
  f(n, parent, key);
  for (const k of Object.keys(n)) { const v = n[k]; if (k === 'type' || !v || typeof v !== 'object') continue; if (Array.isArray(v)) for (const x of v) walk(x, f, n, k); else walk(v, f, n, k); }
}
const patNames = (p: any, out: Set<string>) => { if (!p) return; if (p.type === 'Identifier') out.add(p.name); else if (p.type === 'ObjectPattern') for (const q of p.properties) patNames(q.value ?? q.argument, out); else if (p.type === 'ArrayPattern') for (const q of p.elements) patNames(q, out); else if (p.type === 'AssignmentPattern') patNames(p.left, out); else if (p.type === 'RestElement') patNames(p.argument, out); };
/** 이 값이 바깥의 것을 부르지 않는가 */
function pure(v: N, top: Set<string>): boolean {
  const inner = new Set<string>(); let bad = false; const refs: string[] = [];
  walk(v, (n, p, k) => {
    if (n.type === 'ArrowFunctionExpression' || n.type === 'FunctionExpression' || n.type === 'FunctionDeclaration') { for (const q of n.params) patNames(q, inner); if (n.id) inner.add(n.id.name); }
    else if (n.type === 'VariableDeclarator') patNames(n.id, inner);
    else if (n.type === 'ThisExpression' || n.type === 'AwaitExpression' || n.type === 'MetaProperty' || n.type === 'ImportExpression' || n.type === 'ClassExpression') bad = true;
    else if (n.type === 'Identifier') { if (p?.type === 'MemberExpression' && k === 'property' && !p.computed) return; if (p?.type === 'Property' && k === 'key' && !p.computed) return; refs.push(n.name); }
  });
  if (bad) return false;
  return refs.every((r) => !top.has(r) && (inner.has(r) || GLOBALS.has(r)));
}
const keyOf = (p: N): string | null => (p.type === 'Property' && !p.computed ? (p.key.type === 'Identifier' ? p.key.name : String(p.key.value)) : null);

export function langSplit(srcDir: string): Plugin {
  const code = new Map<string, string>(), pool: Record<(typeof IDS)[number], string[]> = { ko: [], th: [], en: [] };
  const ids = { gate: '\0hm-langgate', ko: '\0hm-lang-ko', th: '\0hm-lang-th', en: '\0hm-lang-en' } as const;
  let taken = 0, left = 0;
  const prepare = async () => {
    const files = JSON.parse(/\[[\s\S]*?\]/.exec(readFileSync(join(srcDir, 'textfiles.ts'), 'utf8'))![0]) as string[];
    const all = Object.fromEntries(readdirSync(srcDir).filter((f) => f.endsWith('.ts')).map((f) => [f, readFileSync(join(srcDir, f), 'utf8')]));
    { let n = 0; for (const [f, s] of Object.entries(all)) if (f !== 'i18n.ts') n += (s.match(/\bdictFor\(/g) ?? []).length; if (n !== DICT_CALLS) throw new Error(`langsplit: dictFor( 를 부르는 곳이 ${n}군데 (알던 것 ${DICT_CALLS}) — 그곳에서 읽는 열쇠를 tools/langsplit.ts KEEP에 넣고 DICT_CALLS를 고치세요`); }
    const keep = new Set([...KEEP, ...(JSON.parse(/= (\[.*\])/.exec(all['npckeys.gen.ts'])![1]) as string[])]);
    /** 밖에서 늘 이름[lang()] 으로만 쓰이나 (불러오기 줄은 빼고) */
    const mine = (name: string, home: string) => {
      const re = new RegExp(`(?<![\\w.$])${name.replace(/\$/g, '\\$')}(?![\\w$])`, 'g');
      for (const [f, s] of Object.entries(all)) for (const m of s.matchAll(re)) {
        const at = m.index!, after = s.slice(at + name.length, at + name.length + 10), ls = s.lastIndexOf('\n', at) + 1, line = s.slice(ls, s.indexOf('\n', at) < 0 ? undefined : s.indexOf('\n', at));
        if (after.startsWith('[lang()]')) continue;
        if (/^\s*import\b/.test(line) && at < ls + line.indexOf(' from ')) continue;
        if (f === home && new RegExp(`^export const ${name.replace(/\$/g, '\\$')}\\b`).test(line)) continue;
        if (f === 'textfiles.ts') continue;
        return false;
      }
      return true;
    };
    const put = (vals: string[]) => { IDS.forEach((l, k) => pool[l].push(vals[k])); taken += vals[1].length + vals[2].length; return pool.ko.length - 1; };
    for (const f of files) {
      if (!all[f]) continue;
      const js = (await transformWithEsbuild(all[f], join(srcDir, f), { loader: 'ts', target: 'es2022', sourcemap: false, charset: 'utf8' } as never)).code;
      const ast = parseAst(js) as unknown as N, top = new Set<string>();
      for (const n of ast.body) { const d = n.type === 'ExportNamedDeclaration' ? n.declaration : n; if (d?.type === 'ImportDeclaration') for (const s of d.specifiers) top.add(s.local.name); else if (d?.type === 'VariableDeclaration') for (const v of d.declarations) patNames(v.id, top); else if (d?.id) top.add(d.id.name); }
      const edits: [number, number, string][] = [], dict = /^i18n\d*\.ts$/.test(f);
      for (const n of ast.body) {
        const d = n.type === 'ExportNamedDeclaration' ? n.declaration : n; if (d?.type !== 'VariableDeclaration') continue;
        // esbuild는 export를 끝에 모은다 (export { X322 }) — 이름은 원본에서 본다
        for (const v of d.declarations) {
          const o = v.init as N | null; if (o?.type !== 'ObjectExpression' || v.id.type !== 'Identifier') continue;
          const ps = o.properties as N[], by = Object.fromEntries(ps.map((p) => [keyOf(p) ?? '?', p])); if (ps.length !== 3 || !IDS.every((l) => by[l])) continue;
          const name = v.id.name as string, exported = new RegExp(`export const ${name}\\b`).test(all[f]);
          if (!dict && (!exported || !mine(name, f))) { left += o.end - o.start; continue; }
          const vals = IDS.map((l) => by[l].value as N), src = (x: N) => js.slice(x.start, x.end);
          if (!dict && vals.every((x) => pure(x, top))) { edits.push([o.start, o.end, `__T(${put(vals.map(src))})`]); continue; }
          if (!vals.every((x) => x.type === 'ObjectExpression' && (x.properties as N[]).every((p) => keyOf(p) !== null && !p.shorthand && !p.method && p.kind === 'init'))) { left += o.end - o.start; continue; }
          // 열쇠마다: 세 언어 모두 순수한 것만 뗀다 (같은 열쇠가 두 번이면 손대지 않는다)
          const keys = vals.map((x) => (x.properties as N[]).map((p) => keyOf(p)!)); if (keys.some((k) => new Set(k).size !== k.length)) { left += o.end - o.start; continue; }
          const maps = vals.map((x) => new Map((x.properties as N[]).map((p) => [keyOf(p)!, p])));
          const go = keys[0].filter((k) => !(dict && keep.has(k)) && maps.every((m) => m.has(k) && pure(m.get(k)!.value, top))); if (!go.length) { left += o.end - o.start; continue; }
          const G = new Set(go), i = put(maps.map((m) => `{${go.map((k) => src(m.get(k)!)).join(',')}}`));
          edits.push([o.start, o.end, `((q)=>({${IDS.map((l, k) => `${l}:{...q.${l}${[...maps[k]].filter(([kk]) => !G.has(kk)).map(([, p]) => ',' + src(p)).join('')}}`).join(',')}}))(__T(${i}))`]);
        }
      }
      if (!edits.length) continue;
      let out = js; for (const [a, b, t] of edits.sort((x, y) => y[0] - x[0])) out = out.slice(0, a) + t + out.slice(b);
      code.set(join(srcDir, f), `import { T as __T } from 'virtual:hm-langgate';\n${out}`);
    }
  };
  return {
    api: { prepare, code, pool }, // tools/langsplit-check.ts 가 견준다
    name: 'hm-langsplit', apply: 'build', enforce: 'pre',
    async buildStart() { code.clear(); for (const l of IDS) pool[l].length = 0; taken = left = 0; await prepare(); this.info(`언어 나누기: 파일 ${code.size} · 묶음 ${pool.ko.length} · 안 받는 글 ${(taken / 1e6).toFixed(2)}M자 · 그대로 둔 글 ${(left / 1e6).toFixed(2)}M자`); },
    resolveId(id) { if (id === 'virtual:hm-langgate') return ids.gate; const m = /^virtual:hm-lang-(ko|th|en)$/.exec(id); return m ? ids[m[1] as 'ko'] : null; },
    load(id) {
      if (id === ids.gate) return `import { pickLang } from ${JSON.stringify(join(srcDir, 'langpick.ts'))};
const load = { ko: () => import('virtual:hm-lang-ko'), th: () => import('virtual:hm-lang-th'), en: () => import('virtual:hm-lang-en') };
let ko, th, en;
if (/admin/.test(location.pathname)) [ko, th, en] = (await Promise.all([load.ko(), load.th(), load.en()])).map((m) => m.default);
else { const l = pickLang(); ko = th = en = (await load[l]()).default; globalThis.__hmLang = l; }
export const T = (i) => ({ ko: ko[i], th: th[i], en: en[i] });`;
      for (const l of IDS) if (id === ids[l]) return `export default [\n${pool[l].join(',\n')}\n];`;
      return code.get(id.split('?')[0]) ?? null;
    },
    transformIndexHtml: { order: 'post', handler(html, ctx) {
      if (!ctx.bundle || !/index\.html$/.test(ctx.filename)) return html;
      const u: Record<string, string> = {}; for (const c of Object.values(ctx.bundle)) if (c.type === 'chunk') for (const l of IDS) if (c.moduleIds.includes(ids[l])) u[l] = './' + c.fileName;
      if (Object.keys(u).length !== 3) throw new Error('langsplit: 언어 파일 셋을 찾지 못했다');
      // 큰 파일과 나란히 받는다 (글 파일은 큰 파일을 다 읽은 뒤에야 부르므로) — 고르는 차례는 langpick.ts와 같다
      const js = `(function(){var u=${JSON.stringify(u)},l,g=function(k){try{return localStorage.getItem(k)}catch(e){}};try{l=new URL(location.href).searchParams.get('_l')}catch(e){}if(!u[l])l=g('heavensmanual.lang');if(!u[l])try{l=(JSON.parse(g('heavensmanual.save.v2'))||{}).lang}catch(e){}if(!u[l]){var a=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||'en'];for(var i=0;i<a.length&&!u[l];i++)l=a[i].toLowerCase().slice(0,2)}var e=document.createElement('link');e.rel='modulepreload';e.crossOrigin='';e.href=u[l]||u.en;document.head.appendChild(e)})()`;
      return html.replace('</head>', `<script>${js}</script>\n</head>`);
    } },
  };
}
