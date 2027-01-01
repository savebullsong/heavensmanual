// 154차 게임 시간: 현실 2시간 = 게임 하루 (12배 — 일자리의 '게임 한 시간 = 현실 5분'과 같은 빠르기).
// 현실 하루 = 게임 12일. 12일째가 예배일 (그날 하루 종일). 연도와 달은 없다 — '7일 14:00'처럼 날과 시각만.
// 346차: 한 주는 윤회력 이레(현실 14시간) — 일요일이 예배일 (예전엔 12일마다). 일요일은 14시간마다 두 시간씩 돌아 사는 곳 · 접속하는 때가 달라도 언젠가 걸린다.
//   2026-12-31 방콕 19~21시(마지막 '12일째' 예배일)가 첫 일요일이 되도록 맞췄다.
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
export const GAME_SPEED = 12, CYCLE_DAYS = 12;
/** 1일 0시가 시작하는 현실 시각 (UTC 14:00 = 방콕 21:00) */
const EPOCH = 14 * 3600e3;
/** wd: 요일 (0 일 · 1 월 … 6 토) · week: 몇 번째 주 (월요일에 시작해 일요일에 끝난다) */
export interface GameClock { h: number; m: number; label: string; day: number; dayIdx: number; cycle: number; wd: number; week: number }
let lastG: GameClock | null = null, lastGs = -1;
/** 지금 게임 시각 · 날(1~12) · 몇 번째 날인지 · 몇 번째 12일 묶음인지 */
export function gameClock(at?: number): GameClock {
  const ms = at ?? Date.now(), sec = Math.floor(ms / 1000);
  if (at === undefined && sec === lastGs && lastG) return lastG; // 매 프레임 불린다 — 같은 초면 지난 값
  const g = (ms - EPOCH) * GAME_SPEED, dayIdx = Math.floor(g / 864e5), inDay = g - dayIdx * 864e5;
  let h = Math.floor(inDay / 3600e3), m = Math.floor((inDay % 3600e3) / 60e3);
  if (forced !== null && !Number.isNaN(forced)) { h = Math.floor(forced) % 24; m = Math.round((forced % 1) * 60); }
  const day = (((dayIdx % CYCLE_DAYS) + CYCLE_DAYS) % CYCLE_DAYS) + 1, cycle = Math.floor(dayIdx / CYCLE_DAYS), wi = dayIdx + 1;
  const wd = ((wi % 7) + 7) % 7, week = Math.floor((wi - 1) / 7);
  const out = { wd, week, h, m, label: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`, day, dayIdx, cycle };
  if (at === undefined) { lastG = out; lastGs = sec; }
  return out;
}
/** 158차 윤회력: 게임 한 달 = 30일(현실 2.5일) · 한 해 = 12달 360일(현실 정확히 30일). 요일은 달과 상관없이 이레마다 돈다 (346차) */
export const YEAR_DAYS = 360, MONTH_DAYS = 30;
export interface Calendar { y: number; mo: number; d: number }
export function calendar(at?: number): Calendar {
  const di = gameClock(at).dayIdx, yi = Math.floor(di / YEAR_DAYS), inY = di - yi * YEAR_DAYS;
  return { y: yi + 1, mo: Math.floor(inY / MONTH_DAYS) + 1, d: (inY % MONTH_DAYS) + 1 };
}
/**
 * 348차: 은행 이자 · 나라 세금 · 리브레 A · 집값의 달력은 모두 윤회력이다 (예전엔 기기의 현실 달력이라 '[2027-01] 세금 출금'이 왔다).
 * 통산 번호로 센다 — monthNo 달(30일 = 현실 이틀 반) · fortNo 보름 · yearNo 해(현실 30일)
 */
export const monthNo = (at?: number) => Math.floor(gameClock(at).dayIdx / MONTH_DAYS);
export const fortNo = (at?: number) => Math.floor(gameClock(at).dayIdx / 15);
export const yearNo = (at?: number) => Math.floor(gameClock(at).dayIdx / YEAR_DAYS);
/** 통산 며칠째가 시작하는 현실 시각 */
export const dayStartMs = (dayIdx: number) => EPOCH + (dayIdx * 864e5) / GAME_SPEED;
export const monthStartMs = (n: number) => dayStartMs(n * MONTH_DAYS);
const MONTHS = {
  ko: ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'],
  th: ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
} as const;
/** 통산 달 번호 → 달 이름 */
export const monthName = (n: number, lang: 'ko' | 'th' | 'en') => MONTHS[lang][((n % 12) + 12) % 12];
/** 198차: 계절은 게임 달력(윤회력)의 달 · 날 — 예전엔 기기의 현실 달력이라 게임은 5월인데 뉴욕에 눈이 쌓였다 (한 해 = 현실 30일 · 한 달 = 현실 2.5일) */
export function seasonDate(at?: number): { m: number; d: number } { const c = calendar(at); return { m: c.mo, d: c.d }; }
/** 화면 줄에 쓰는 짧은 날짜 (그 나라 습관대로: 3월 17일 · 17/3 · 3/17) */
export function calShort(c: Calendar, lang: 'ko' | 'th' | 'en') { return lang === 'ko' ? `${c.mo}월 ${c.d}일` : lang === 'th' ? `${c.d}/${c.mo}` : `${c.mo}/${c.d}`; }
/** 게임 1년 = 현실 30일 (나이 · 생애 단계) */
export const GAME_YEAR_MS = 30 * 864e5;
/** 346차 요일 이름 (짧은 것 · 긴 것) */
export const WD_SHORT = { ko: ['일', '월', '화', '수', '목', '금', '토'], th: ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'], en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] } as const;
export const WD_LONG = { ko: ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'], th: ['วันอาทิตย์', 'วันจันทร์', 'วันอังคาร', 'วันพุธ', 'วันพฤหัสบดี', 'วันศุกร์', 'วันเสาร์'], en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] } as const;
/** 오늘이 일요일인가 (예배일 — 하루 종일) */
export const worshipDay = () => gameClock().wd === 0;
/** 일요일까지 며칠 (일요일이면 0) */
export const daysToSunday = (at?: number) => (7 - gameClock(at).wd) % 7;
/** 347차 이번 주(월요일 0시)가 시작된 현실 시각 — 한 주에 한 번 · 한 주 한도는 '이때부터' 센다 */
export const weekStartMs = (at?: number) => EPOCH + (gameClock(at).week * 7 * 864e5) / GAME_SPEED;
/** 다음 그 요일까지 며칠 (1~7 · 오늘이 그 요일이면 7) */
export const daysToNext = (wd: number, at?: number) => ((wd - gameClock(at).wd + 6) % 7) + 1;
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
