// 325차 어느 언어로 열까 — 글 파일을 받기 전에 정한다 (배포판은 쓰는 언어의 글만 받는다 · tools/langsplit.ts)
export type LangId = 'ko' | 'th' | 'en';
const IDS: readonly string[] = ['ko', 'th', 'en'];
export const LANG_KEY = 'heavensmanual.lang';
const ok = (v: unknown): v is LangId => typeof v === 'string' && IDS.includes(v);
const ls = (k: string): string | null => { try { return localStorage.getItem(k); } catch { return null; } };
/** 주소의 _l(언어를 바꿔 다시 열 때) → 이 기기에서 마지막으로 고른 것 → 저장본 → 기기의 언어 → 영어 */
export function pickLang(): LangId {
  try { const q = new URL(location.href).searchParams.get('_l'); if (ok(q)) return q; } catch { /* 주소가 없는 곳 */ }
  const k = ls(LANG_KEY); if (ok(k)) return k;
  try { const s = JSON.parse(ls('heavensmanual.save.v2') ?? 'null') as { lang?: unknown } | null; if (ok(s?.lang)) return s.lang; } catch { /* 깨진 저장본 */ }
  if (typeof navigator === 'undefined') return 'en';
  for (const l of navigator.languages?.length ? navigator.languages : [navigator.language ?? 'en']) { const b = l.toLowerCase().slice(0, 2); if (ok(b)) return b; }
  return 'en';
}
/** 배포판이 받은 언어 (개발 서버 · 관리자 페이지는 셋 다 있어 null) */
export function loadedLang(): LangId | null { const v = (globalThis as { __hmLang?: unknown }).__hmLang; return ok(v) ? v : null; }
export function keepLang(l: LangId) { try { localStorage.setItem(LANG_KEY, l); } catch { /* 남기지 못하면 주소로 */ } }
/** 받지 않은 언어로 바꿨다 — 그 언어로 다시 연다 (이미 받은 언어면 false) */
export function reopenIn(l: LangId): boolean {
  const have = loadedLang(); if (!have || have === l) return false;
  const u = new URL(location.href); u.searchParams.set('_l', l); location.replace(u.toString()); return true;
}
/** 열린 뒤 주소의 꼬리를 지운다 */
export function cleanLangUrl() { try { const u = new URL(location.href); if (u.searchParams.has('_l')) { u.searchParams.delete('_l'); history.replaceState(history.state, '', u.pathname + u.search + u.hash); } } catch { /* 무시 */ } }
