/**
 * 239차 게임 텍스트 모음 — 모든 사전(ko · th · en)을 같은 열쇠끼리 나란히 펼쳐, 언어별로 비교 · 검토 · 수정할 수 있는 표로 만든다.
 * 관리자 페이지 '게임 텍스트' 탭이 내려받기(CSV · JSON)에 쓰고, tools/i18n-lint.ts(노드)가 전수 점검에 쓴다.
 * 고친 파일은 tools/i18n-apply.ts 가 소스에 되돌려 적용한다 (*_fix 칸이 채워진 줄만).
 */
export interface TextRow { id: string; file: string; key: string; ko: string; th: string; en: string; fn?: boolean; issues: string[] }

const isLangRec = (v: unknown): v is Record<'ko' | 'th' | 'en', unknown> => !!v && typeof v === 'object' && !Array.isArray(v) && 'ko' in v && 'th' in v && 'en' in v;
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object';

/** 글 하나 (함수로 만든 글은 1을 넣어 본보기를 만든다) */
function str(v: unknown): { s: string; fn: boolean } | null {
  if (typeof v === 'string') return { s: v, fn: false };
  if (typeof v === 'function') { try { const r = (v as (...a: unknown[]) => unknown)(1, 1, 1); return typeof r === 'string' ? { s: r, fn: true } : null; } catch { return null; } }
  return null;
}
/** 배열 칸의 이름: 물건 · 인물처럼 key · id가 있으면 그것으로 (순서가 바뀌어도 같은 줄) */
function idx(arr: unknown[] | undefined, i: number): string {
  const x = arr?.[i];
  if (isObj(x)) { const k = (x as { key?: unknown; id?: unknown }).key ?? (x as { id?: unknown }).id; if (typeof k === 'string' || typeof k === 'number') return `[${k}]`; }
  return `[${i}]`;
}

function zip(file: string, key: string, a: unknown, b: unknown, c: unknown, out: TextRow[], depth: number) {
  if (depth > 10) return;
  const sa = str(a), sb = str(b), sc = str(c);
  if (sa || sb || sc) { out.push({ id: `${file}:${key}`, file, key, ko: sa?.s ?? '', th: sb?.s ?? '', en: sc?.s ?? '', ...(sa?.fn || sb?.fn || sc?.fn ? { fn: true } : {}), issues: [] }); return; }
  if (Array.isArray(a) || Array.isArray(b) || Array.isArray(c)) {
    const A = Array.isArray(a) ? a : undefined, B = Array.isArray(b) ? b : undefined, C = Array.isArray(c) ? c : undefined;
    const n = Math.max(A?.length ?? 0, B?.length ?? 0, C?.length ?? 0);
    for (let i = 0; i < n; i++) zip(file, `${key}${idx(A ?? B ?? C, i)}`, A?.[i], B?.[i], C?.[i], out, depth + 1);
    return;
  }
  if (isObj(a) || isObj(b) || isObj(c)) {
    const ks = new Set([...Object.keys(isObj(a) ? a : {}), ...Object.keys(isObj(b) ? b : {}), ...Object.keys(isObj(c) ? c : {})]);
    for (const k of ks) zip(file, key ? `${key}.${k}` : k, isObj(a) ? a[k] : undefined, isObj(b) ? b[k] : undefined, isObj(c) ? c[k] : undefined, out, depth + 1);
  }
}
function walk(file: string, key: string, v: unknown, out: TextRow[], seen: Set<unknown>, depth: number) {
  if (!isObj(v) || seen.has(v) || depth > 9) return;
  seen.add(v);
  if (isLangRec(v)) { zip(file, key, v.ko, v.th, v.en, out, 0); return; }
  if (Array.isArray(v)) { const arr = v as unknown[]; arr.forEach((x, i) => walk(file, `${key}${idx(arr, i)}`, x, out, seen, depth + 1)); return; }
  for (const [k, x] of Object.entries(v)) walk(file, key ? `${key}.${k}` : k, x, out, seen, depth + 1);
}

const HANGUL = /[\uac00-\ud7a3]/, THAI = /[\u0e00-\u0e3e\u0e40-\u0e7f]/; // ฿(U+0E3F)는 태국 글자가 아니라 돈 표시
/** 말마다 다른 꾸밈 자리(한국어 조사 · 호칭)는 비교에서 뺀다 */
const LANG_ONLY = new Set(['{iyo}', '{sib}', '{sp}', '{g}', '{eul}', '{i}', '{ga}', '{eun}']);
const holes = (s: string) => [...new Set((s.match(/\{[a-zA-Z0-9_]+\}/g) ?? []))].filter((h) => !LANG_ONLY.has(h)).sort().join(' ');
/** 자동 점검: 사람(AI)이 먼저 볼 곳을 짚는다 */
export function lintRow(r: TextRow): string[] {
  const out: string[] = [];
  const L = [['ko', r.ko], ['th', r.th], ['en', r.en]] as const;
  const filled = L.filter(([, s]) => s.trim()).length;
  if (filled && filled < 3) for (const [l, s] of L) if (!s.trim()) out.push(`빈 칸(${l})`);
  if (filled > 1 && !r.fn) { const h = L.filter(([, s]) => s.trim()).map(([, s]) => holes(s)); if (h.some((x) => x !== h[0])) out.push(`자리표시 불일치 ${L.filter(([, s]) => s.trim()).map(([l, s]) => `${l}:${holes(s) || '-'}`).join(' / ')}`); }
  if (HANGUL.test(r.th)) out.push('번역 안 됨(th에 한글)');
  if (HANGUL.test(r.en) || THAI.test(r.en)) out.push('번역 안 됨(en에 한글·태국어)');
  if (THAI.test(r.ko)) out.push('ko에 태국어');
  if (r.ko && r.ko === r.th && HANGUL.test(r.ko)) out.push('th가 ko와 같음');
  if (r.ko && r.ko === r.en && HANGUL.test(r.ko)) out.push('en이 ko와 같음');
  if (/선행|악행/.test(r.ko)) out.push('옛 용어(선행·악행 → 선업·악업)');
  if (/게임 시간|게임 하루|게임 12일/.test(r.ko)) out.push('시간 표기(→ 윤회력)');
  if (/하루에 한|하루 한 번|오늘 몫/.test(r.ko)) out.push('하루 단위 확인(현실 하루 = 윤회력 12일)');
  return out;
}
/** 모듈 묶음 → 줄 (파일 이름 · 열쇠 순서 그대로) */
export function collectTexts(mods: Record<string, unknown>): TextRow[] {
  const out: TextRow[] = [], seen = new Set<unknown>();
  for (const [path, mod] of Object.entries(mods)) {
    const file = path.replace(/^.*\//, '');
    if (!isObj(mod)) continue;
    for (const [name, v] of Object.entries(mod)) walk(file, name, v, out, seen, 0);
  }
  const ids = new Set<string>();
  return out.filter((r) => { if (ids.has(r.id) || !(r.ko || r.th || r.en).trim()) return false; ids.add(r.id); r.issues = lintRow(r); return true; });
}

/** AI에게 맡길 때 함께 주는 지시문 */
export const TEXT_GUIDE = [
  "Heaven's Manual — 현실(방콕 · 서울 · 홍콩 · 파리 · 뉴욕 · 두바이) · 천국 · 지옥을 오가는 2D 도트 웹 MMO의 게임 안 텍스트입니다.",
  '한 줄 = 같은 열쇠(key)의 한국어(ko) · 태국어(th) · 영어(en). 한국어가 원문이고 th · en은 같은 뜻 · 같은 말투로 맞춥니다.',
  '고칠 줄만 ko_fix · th_fix · en_fix 칸에 고친 글 전체를 적고, 왜 고쳤는지는 note에 짧게. 고칠 것이 없으면 빈칸으로 둡니다.',
  '{n} {name} {a} 같은 중괄호 자리표시는 바꾸거나 지우지 말고 세 언어에 똑같이 남깁니다. 줄바꿈 · 따옴표 · 이모지도 그대로.',
  '인물마다 말투가 다릅니다 (예: 파샤르 · 템포 · 성직자는 존댓말, 오볼로 · 밀수꾼은 반말, 대사제는 하게체). 한 인물 안에서 말투가 바뀌면 고칩니다.',
  '용어: 선업 · 악업(선행 · 악행 아님), 노전(지옥 돈, th โอบอล · en obol), 윤회력(게임 시간 — 현실 2시간 = 윤회력 하루, 현실 하루 = 윤회력 12일), 영격(영혼 레벨) · 육격(현실 몸 레벨).',
  'AI가 쓴 티(번역투 · 과한 수식 · 같은 문장 틀의 반복)를 걷고, 짧고 자연스러운 게임 말로. 실존 상표 · 가게 · 기관 이름은 넣지 않습니다.',
  'fn=true 인 줄은 코드가 숫자를 넣어 만드는 글이라 본보기(숫자 1)로 보입니다 — 숫자는 무시하고 문장만 봅니다.',
  'issues 칸은 자동 점검이 짚은 곳입니다 (자리표시 불일치 · 번역 안 됨 · 빈 칸 · 옛 용어 · 시간 표기). 먼저 봐 주세요.',
];

const csvCell = (s: string) => /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
export function textsCsv(rows: TextRow[]): string {
  const head = ['id', 'file', 'key', 'ko', 'th', 'en', 'fn', 'issues', 'ko_fix', 'th_fix', 'en_fix', 'note'];
  return [head.join(','), ...rows.map((r) => [r.id, r.file, r.key, r.ko, r.th, r.en, r.fn ? '1' : '', r.issues.join(' · '), '', '', '', ''].map(csvCell).join(','))].join('\r\n');
}
export function textsJson(rows: TextRow[]): string {
  return JSON.stringify({ game: "Heaven's Manual", made: new Date().toISOString(), guide: TEXT_GUIDE, count: rows.length, rows: rows.map((r) => ({ id: r.id, ko: r.ko, th: r.th, en: r.en, ...(r.fn ? { fn: true } : {}), ...(r.issues.length ? { issues: r.issues } : {}), ko_fix: '', th_fix: '', en_fix: '', note: '' })) }, null, 1);
}
