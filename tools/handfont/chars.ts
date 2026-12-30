// 342차 '기억나는 사람' 앱의 손글씨 글꼴에 넣을 한글: 인물 설명 · 사람 이름 · 구역 이름에 나오는 글자만 (없는 글자는 보통 글꼴로 나온다)
import { readdirSync, readFileSync } from 'node:fs';
const S = '../../apps/web/src/', out = new Set<string>();
const add = (s: string) => { for (const c of s) if (/[가-힣ㄱ-ㆎ]/.test(c)) out.add(c); };
const src = readFileSync(S + 'i275.ts', 'utf8'); add(src.slice(src.indexOf('\n  ko: {'), src.indexOf('\n  th: {')));
for (const f of readdirSync(S).filter((x) => /^(i\d|i18n|quest|hell|walled|heaven|inst|muay|jail|oss|nation|names)/.test(x) && x.endsWith('.ts'))) {
  for (const l of readFileSync(S + f, 'utf8').split('\n')) if (/(name|names|title|zones|Name)\b/.test(l) && l.length < 6000) for (const m of l.matchAll(/(?:[nN]ames?|title|zones|n)['"]?: ?(\{[^}]*\}|'[^']*'|"[^"]*")/g)) add(m[1]);
}
console.log([...out].sort().join(''));
