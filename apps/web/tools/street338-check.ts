/** 338차: 도시마다 다른 거리의 말 — 언어마다 도시끼리(그리고 한 도시 안에서) 같은 줄이 없는지 · 세 언어의 줄 수가 같은지. `npx tsx tools/street338-check.ts` */
import { X338, type StreetTx } from '../src/i338.ts';
const flat = (t: StreetTx) => [...t.pity, ...t.disgust, ...t.mock, ...t.kid, ...Object.values(t.season).flat(), ...t.thug, ...t.drunk, ...t.robber, ...t.mafia, ...t.brawl] as string[];
let bad = 0;
for (const [l, C] of Object.entries(X338)) {
  const seen = new Map<string, string>(); let n = 0;
  for (const [c, t] of Object.entries(C)) for (const s of flat(t)) { n++; const k = s.replace(/[\s.,!?…]/g, ''); const p = seen.get(k); if (p) { bad++; console.log(`겹침 ${l} ${p} = ${c}: ${s}`); } seen.set(k, c); }
  console.log(l, n, '줄');
}
for (const c of Object.keys(X338.ko) as (keyof typeof X338.ko)[]) for (const l of ['th', 'en'] as const) if (flat(X338[l][c]).length !== flat(X338.ko[c]).length) { bad++; console.log('줄 수 다름', l, c); }
console.log(bad ? `문제 ${bad}` : '문제 없음'); process.exit(bad ? 1 : 0);
