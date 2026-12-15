// 154차 게임 시간: 현실 2시간 = 게임 하루 (12배 — 일자리의 '게임 한 시간 = 현실 5분'과 같은 빠르기).
// 현실 하루 = 게임 12일. 12일째가 예배일 (그날 하루 종일). 연도와 달은 없다 — '7일 14:00'처럼 날과 시각만.
// 1일 0시는 방콕 21:00(현실)에 시작한다 → 12일(예배일)은 방콕 19:00~21:00 · 서울 21:00~23:00 (두 나라 모두 저녁).
// 도시마다 시차는 두지 않는다 (게임 안의 하루는 어디서나 같다). 계절은 기기의 현실 달력을 따른다 (temp.ts · 계절 장식).
// 주소에 ?hour=21 을 붙이면 그 시각으로 미리보기 (개발용)
const forced = (() => {
  try {
    const v = new URLSearchParams(location.search).get('hour');
    return v === null ? null : Number(v);
  } catch {
    return null;
  }
})();
export const GAME_SPEED = 12, CYCLE_DAYS = 12, WORSHIP_DAY = 12;
/** 1일 0시가 시작하는 현실 시각 (UTC 14:00 = 방콕 21:00) */
const EPOCH = 14 * 3600e3;
export interface GameClock { h: number; m: number; label: string; day: number; dayIdx: number; cycle: number }
let lastG: GameClock | null = null, lastGs = -1;
/** 지금 게임 시각 · 날(1~12) · 몇 번째 날인지 · 몇 번째 12일 묶음인지 */
export function gameClock(at?: number): GameClock {
  const ms = at ?? Date.now(), sec = Math.floor(ms / 1000);
  if (at === undefined && sec === lastGs && lastG) return lastG; // 매 프레임 불린다 — 같은 초면 지난 값
  const g = (ms - EPOCH) * GAME_SPEED, dayIdx = Math.floor(g / 864e5), inDay = g - dayIdx * 864e5;
  let h = Math.floor(inDay / 3600e3), m = Math.floor((inDay % 3600e3) / 60e3);
  if (forced !== null && !Number.isNaN(forced)) { h = Math.floor(forced) % 24; m = Math.round((forced % 1) * 60); }
  const day = (((dayIdx % CYCLE_DAYS) + CYCLE_DAYS) % CYCLE_DAYS) + 1, cycle = Math.floor(dayIdx / CYCLE_DAYS);
  const out = { h, m, label: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`, day, dayIdx, cycle };
  if (at === undefined) { lastG = out; lastGs = sec; }
  return out;
}
/** 158차 윤회력: 게임 한 달 = 30일(현실 2.5일) · 한 해 = 12달 360일(현실 정확히 30일). 예배일은 따로 12일마다 (한 해에 꼭 30번 · 해마다 같은 날짜) */
export const YEAR_DAYS = 360, MONTH_DAYS = 30;
export interface Calendar { y: number; mo: number; d: number }
export function calendar(at?: number): Calendar {
  const di = gameClock(at).dayIdx, yi = Math.floor(di / YEAR_DAYS), inY = di - yi * YEAR_DAYS;
  return { y: yi + 1, mo: Math.floor(inY / MONTH_DAYS) + 1, d: (inY % MONTH_DAYS) + 1 };
}
/** 198차: 계절은 게임 달력(윤회력)의 달 · 날 — 예전엔 기기의 현실 달력이라 게임은 5월인데 뉴욕에 눈이 쌓였다 (한 해 = 현실 30일 · 한 달 = 현실 2.5일) */
export function seasonDate(at?: number): { m: number; d: number } { const c = calendar(at); return { m: c.mo, d: c.d }; }
/** 화면 줄에 쓰는 짧은 날짜 (그 나라 습관대로: 3월 17일 · 17/3 · 3/17) */
export function calShort(c: Calendar, lang: 'ko' | 'th' | 'en') { return lang === 'ko' ? `${c.mo}월 ${c.d}일` : lang === 'th' ? `${c.d}/${c.mo}` : `${c.mo}/${c.d}`; }
/** 게임 1년 = 현실 30일 (나이 · 생애 단계) */
export const GAME_YEAR_MS = 30 * 864e5;
/** 오늘이 예배일인가 (12일 하루 종일) */
export const worshipDay = () => gameClock().day === WORSHIP_DAY;
/** 다음 예배일이 시작하기까지 현실 밀리초 */
export function msToWorship(ms = Date.now()) {
  const c = gameClock(ms), dayMs = 864e5 / GAME_SPEED;
  if (c.day === WORSHIP_DAY) return 0;
  const g = (ms - EPOCH) * GAME_SPEED, intoDay = (g - c.dayIdx * 864e5) / GAME_SPEED;
  return (WORSHIP_DAY - c.day) * dayMs - intoDay;
}
/** 날 이름 ('7일' · 'วันที่ 7' · 'Day 7') */
export function dayName(day: number, lang: 'ko' | 'th' | 'en') { return lang === 'ko' ? `${day}일` : lang === 'th' ? `วันที่ ${day}` : `Day ${day}`; }
/** 예전 이름들 — 이제는 모두 같은 게임 시각 (도시마다 시차 없음) */
export function seoulClock(): { h: number; m: number; label: string } { return gameClock(); }
export function hongkongClock(): { h: number; m: number; label: string } { return gameClock(); }
export function cityClock(_city: string | undefined) { return gameClock(); }
export function bangkokClock(): { h: number; m: number; label: string } { return gameClock(); }

/** 0 = 한낮, 1 = 한밤 */
export function nightFactor(h: number, m: number): number {
  const tt = h + m / 60;
  if (tt >= 7 && tt <= 17) return 0;
  if (tt > 17 && tt < 19.5) return (tt - 17) / 2.5;
  if (tt >= 19.5 || tt < 5) return 1;
  return 1 - (tt - 5) / 2;
}
