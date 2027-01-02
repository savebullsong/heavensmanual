// 153차 기온: 현실 · 지옥의 들판마다 온도가 다르다 (천국은 늘 알맞아 재지 않는다)
// 일반 들판은 −30 ~ +45°C, 극한 지역은 −66 ~ +66°C.
// 더위(33°C 넘게) → 갈증: 가방의 물을 마시고 몸에 뿌린다. 물이 없으면 주사위만큼 체력이 깎인다.
// 추위(0°C 밑으로) → 오한: 담요를 덮거나 불 곁으로 가야 한다. 못 하면 주사위만큼 체력이 깎인다.
// 둘 다 피로가 더 쌓인다 (12 ~ 28°C를 벗어난 만큼). 세게 덥고 추울수록 자주 찾아온다.
// 154차: 하루의 오르내림은 게임 시각(현실 2시간 = 하루)을 따른다 · 198차: 계절도 게임 달력(윤회력)을 따른다 (같은 날 같은 시각엔 모두 같은 값).
import { gameClock, calendar } from './clock.ts';

export type TempCity = 'bkk' | 'seoul' | 'hk' | 'paris' | 'nyc' | 'dubai' | 'baba';
export const T_MIN = -66, T_MAX = 66;
export const HEAT_AT = 33, COLD_AT = 0; // 방콕은 가장 더운 오후에만 · 서울은 얼음이 어는 시각에만
export const COMFORT_LO = 12, COMFORT_HI = 28;

/** 월별 평년 최고 · 최저 (°C, 1월부터) */
const NORMALS: Record<TempCity, [number, number][]> = {
  bkk: [[32.6, 22.0], [33.3, 24.1], [34.3, 25.6], [35.4, 26.8], [34.4, 26.4], [33.6, 26.1], [33.1, 25.7], [32.9, 25.6], [32.5, 25.3], [32.4, 25.0], [32.2, 23.8], [31.7, 21.6]],
  seoul: [[1.5, -5.9], [4.6, -3.6], [10.6, 1.5], [17.8, 7.4], [23.2, 13.0], [27.0, 18.0], [28.8, 21.9], [29.9, 22.4], [25.9, 17.3], [19.8, 10.3], [11.6, 3.4], [3.6, -3.4]],
  paris: [[7.6, 3.0], [8.8, 3.2], [12.8, 5.6], [16.3, 7.9], [19.9, 11.3], [23.4, 14.4], [25.7, 16.5], [25.4, 16.3], [21.4, 13.0], [16.6, 10.0], [11.2, 6.0], [8.1, 3.6]], // 164차 파리 (1991~2020 평년)
  nyc: [[4.2, -2.8], [5.7, -1.7], [9.9, 1.8], [16.6, 7.3], [21.9, 12.6], [26.5, 18.0], [29.4, 21.2], [28.5, 20.6], [24.6, 16.8], [18.1, 10.6], [12.2, 5.1], [6.8, 0.2]], // 187차 뉴욕 센트럴파크 (1991~2020 평년)
  dubai: [[24.0, 15.0], [25.5, 16.2], [28.6, 18.6], [33.3, 22.0], [37.8, 25.9], [39.5, 28.6], [41.0, 30.9], [41.3, 31.0], [39.0, 28.4], [35.5, 24.6], [30.2, 20.3], [26.0, 16.8]], baba: [[29.4, 22.2], [29.6, 22.6], [30.4, 22.8], [30.3, 22.7], [29.1, 22.1], [28.8, 21.2], [29.5, 20.5], [30.9, 20.0], [32.2, 20.4], [32.7, 20.7], [33.3, 20.9], [31.4, 22.0]], // 230차 두바이 국제공항 평년 — 6~9월 한낮은 40°C를 넘고 밤에도 30°C (마른 사막 · 바닷가라 습하다)
  hk: [[18.7, 14.5], [19.4, 15.1], [21.9, 17.4], [25.4, 20.9], [28.9, 24.3], [30.7, 26.3], [31.4, 26.6], [31.3, 26.4], [30.4, 25.6], [28.1, 23.4], [24.4, 19.6], [20.3, 15.8]],
};

function hash(s: string) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 100000) / 100000; }

/** 현실 도시의 지금 기온: 그달 평년값(198차: 게임 달력) + 하루의 오르내림(게임 시각 — 새벽 6시 가장 낮고 오후 3시 가장 높다) + 게임 날마다 ±2.5°C */
export function realTemp(city: TempCity, now = Date.now()): number {
  const c = calendar(now), mo = c.mo - 1, day = c.d, dim = 30; // 198차: 계절은 게임 달력 (한 달 30일)
  // 달 사이를 부드럽게 (그달 15일이 평년값 그대로)
  const f = (day - 15) / dim, mo2 = (mo + (f >= 0 ? 1 : 11)) % 12, w = Math.abs(f);
  const [hi1, lo1] = NORMALS[city][mo], [hi2, lo2] = NORMALS[city][mo2];
  const hi = hi1 + (hi2 - hi1) * w, lo = lo1 + (lo2 - lo1) * w;
  const g = gameClock(now), h = g.h + g.m / 60;
  const u = h >= 6 && h <= 15 ? 0.5 - 0.5 * Math.cos((Math.PI * (h - 6)) / 9) : 0.5 + 0.5 * Math.cos((Math.PI * (((h + 24 - 15) % 24))) / 15);
  const key = `${city}:${g.dayIdx}`;
  const daily = (hash(key) - 0.5) * 5, hourly = (hash(`${key}:${g.h}`) - 0.5) * 1;
  return lo + (hi - lo) * u + daily + hourly;
}

/** 지옥 층마다 [가장 낮을 때, 가장 높을 때] — 9층은 시간이 멈춰 온도도 멈춰 있다 */
export const HELL_TEMP: Record<number, [number, number]> = {
  1: [33, 40],    // 재의 문턱: 뜨거운 잿바람
  2: [16, 23],    // 굶주림의 늪: 눅눅하지만 견딜 만하다
  3: [36, 43],    // 피의 시장: 끓는 피바다
  4: [52, 61],    // 비명의 용광로: 극한 더위
  5: [10, 17],    // 가면의 도시: 고요하고 서늘하다
  6: [-14, -6],   // 거울 미궁: 수은 해자의 냉기
  7: [-4, 4],     // 사슬의 감옥해: 젖은 추위
  8: [-22, -12],  // 검은 사냥숲: 달 없는 밤의 추위
  9: [-7, -7],    // 멈춘 시간의 도시: 멈춘 온도
  10: [30, 36],   // 부패의 궁정: 발효하는 열기
  11: [6, 12],    // 무명의 서고: 종이를 위한 마른 서늘함
  12: [-28, -18], // 왕관 없는 황궁: 바람 부는 폐허
  13: [-60, -49], // 심연의 옥좌: 극한 추위
  14: [27, 36],   // 반쪽빵 골목: 화덕 열기
  15: [34, 44],   // 213차 갈라진 우물터: 물을 빼앗긴 마른 땡볕 (예전엔 빠져 있어 15층에만 더위가 없었다 — 층주의 우물 속은 축축하고 서늘하다)
  16: [-12, -4],  // 352차 지워진 문패길: 난방이 끊긴 골목의 냉골 — 사람이 떠난 집은 바깥보다 춥다 (331차에 층을 열 때 빠져 있어 16층에만 온도가 없었다. 새 층을 열면 여기부터 한 줄)
};
/** 지옥 층의 지금 기온 (47분 주기로 천천히 오르내린다 · 층마다 다른 박자) */
export function hellTemp(floor: number, now = Date.now()): number | null {
  const r = HELL_TEMP[floor];
  if (!r) return null;
  if (r[0] === r[1]) return r[0];
  const ph = hash(`hell${floor}`) * Math.PI * 2, u = 0.5 + 0.5 * Math.sin((now / 60000 / 47) * Math.PI * 2 + ph);
  return r[0] + (r[1] - r[0]) * u;
}

/** 실내: 현실 가게는 냉난방으로 24°C에 가깝다 (약한 곳은 바깥을 많이 따른다) · 지옥 실내는 20°C 쪽으로 조금 */
export function indoorTemp(out: number, how: 'real' | 'realWeak' | 'hell' | 'nave') {
  const [base, k] = how === 'real' ? [24, 0.1] : how === 'realWeak' ? [24, 0.85] : how === 'nave' ? [20, 0.25] : [20, 0.4];
  return base + (out - base) * k;
}
/** 약한 냉난방 가게 (넷 중 하나쯤 — 은행 · 병원 · 백화점 · 공항 · 내 집은 빼고) */
const STRONG = new Set(['bank', 'clinic', 'dept', 'airport', 'myhome', 'lobby', 'hotel', 'rebirth', 'temple', 'church', 'mosque', 'gurdwara']);
export function weakHvac(zoneId: string, b: number, kind: string) { return !STRONG.has(kind) && hash(`${zoneId}#${b}`) < 0.25; }

/** 더위 · 추위의 세기 (0 ~ 1) */
export const heatSev = (T: number) => Math.max(0, Math.min(1, (T - HEAT_AT) / (T_MAX - HEAT_AT)));
export const coldSev = (T: number) => Math.max(0, Math.min(1, (COLD_AT - T) / (COLD_AT - T_MIN)));
/** 알맞은 온도(12 ~ 28°C)에서 벗어난 몫 (0 ~ 1) — 피로가 쌓이는 빠르기 */
export const strain = (T: number) => (T < COMFORT_LO ? Math.min(1, (COMFORT_LO - T) / (COMFORT_LO - T_MIN)) : T > COMFORT_HI ? Math.min(1, (T - COMFORT_HI) / (T_MAX - COMFORT_HI)) : 0);
/** 한 번 찾아올 때 실제로 덮칠 확률 — 셀수록 높다 */
export const fireChance = (sev: number) => Math.min(0.97, 0.06 + 0.9 * Math.pow(sev, 0.75));
/** 기온 띠 (화면 글자 색) */
export type TempBand = 'freeze' | 'cold' | 'cool' | 'mild' | 'warm' | 'hot' | 'scorch';
export function tempBand(T: number): TempBand {
  return T <= -30 ? 'freeze' : T < COLD_AT ? 'cold' : T < COMFORT_LO ? 'cool' : T <= COMFORT_HI ? 'mild' : T <= HEAT_AT ? 'warm' : T < 45 ? 'hot' : 'scorch';
}
export const tempText = (T: number) => `${Math.round(T) < 0 ? '−' : ''}${Math.abs(Math.round(T))}°C`;

/** 마실 것 (끼니마다 물 하나 · 탈수를 푼다) — 맹물 쪽(갈증에 마시고 몸에 뿌린다)은 WATERISH */
export const DRINK = new Set(['water', 'aguacoco', 'karak', 'gahwa', 'cola', 'energydrink', 'saline', 'coffee', 'espresso', 'americano', 'latte', 'hcoffee', 'henergy', 'cafecreme', 'thaitea', 'matcha', 'lassi', 'hkmilktea', 'lemontea', 'bananamilk', 'bubbletea', 'lethe', 'ethwater', 'hmurky', 'hboiled', 'bogroot', 'lanternwine', 'milkhoney', 'hnectar', 'dregwater', 'foulwater', 'chansaemwater', 'jugwater']); // 206차 15층 우물 바닥물 · 찬샘물
export const WATERISH = new Set(['water', 'saline', 'hmurky', 'hboiled', 'lethe', 'ethwater', 'bogroot', 'dregwater', 'foulwater', 'chansaemwater', 'jugwater']);
