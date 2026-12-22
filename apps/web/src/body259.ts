/**
 * 259차 현실 육격(몸의 격) 경험치 개편 — 하루 상한(253차 FAT_CAP)을 걷고, 피로 · 돈 · 시간이 저절로 막게 한다.
 *
 *   경험치 크기:  기부 > 직업 > 단련 > 전투 > 봉사
 *     기부: 그 도시의 기부 값(방콕 ฿500)마다 육격 DONATE_BODY — 신앙 · 선업도 함께 (한 번은 가장 크다 · 261차: 그날 많이 낼수록 줄어든다)
 *     직업: 1분에 6 (윤회력 하루 8시간 = 현실 40분 근무에 240) — 일당도 받는다. 같은 곳에선 하루 한 근무라 저절로 막힌다
 *     단련: 단련장마다 다르다 (헬스장 < 복싱 < 그 나라의 무술) · 비싸고 몹시 지친다
 *     전투: 처치 몫의 FIGHT_BODY배 (불량배 하나에 2쯤) · 가장 빨리 지치고 · 이길 때마다 다칠 수 있다
 *     봉사: 8시간을 채우면 20 — 대신 신앙 · 선업 (몸은 거의 늘지 않는다)
 *   피로가 쌓이는 빠르기:  전투 > 단련 > 직업
 *
 * 예전(253차)엔 윤회력 하루마다 갈래별 상한(전투 360 · 단련 270 · 직업 100 · 기부 80)에 닿으면 더 늘지 않아 현실이 답답했다.
 */

/** 직업: 일하는 1초의 육격 (1분 6) */
export const BODY_JOB_SEC = 1 / 10;
/** 달리기 1초의 육격 (1분 2.4 — 공짜라 단련장보다 적게) */
export const BODY_RUN_SEC259 = 0.04;
/** 전투: 처치 몫(영혼 경험치 표)의 이만큼이 육격으로 (조각은 모아 둔다) */
export const FIGHT_BODY = 0.06;
/** 기부: 그 도시의 기부 값(0.1)마다 육격 — 261차: 그날(윤회력) 낸 몫이 쌓일수록 줄어든다 (donateBodyExp) */
export const DONATE_BODY = 60;
/**
 * 261차 기부의 육격은 그날 이미 낸 몫(done)이 쌓일수록 줄어든다 — k번째(0부터) 기부 값의 육격 = DONATE_BODY ÷ (1 + k ÷ DONATE_SOFT).
 *   몸은 땀으로 자란다 · 돈으로 살 수는 없다: 하루 1번 60 · 10번 ≈ 320 · 서울 1,000만 원(기부 값 4만 원 × 250번) ≈ 1,000 (육격 1 → 2).
 *   (예전엔 몫마다 60을 그대로 더해 1,000만 원에 15,000 — 단번에 육격 8이 됐다)
 */
export const DONATE_SOFT = 4;
export function donateBodyExp(done: number, n: number): number {
  let s = 0;
  const N = Math.min(n, 200_000);
  for (let k = 0; k < N; k++) s += DONATE_BODY / (1 + (done + k) / DONATE_SOFT);
  return s;
}
/** 전투 중(맞거나 친 지 3초 안) 피로가 쌓이는 배수 — 가장 빠르다 */
export const FIGHT_FAT = 2.6;
/** 현실 싸움에서 이길 때마다 다칠 확률과 몫 (주먹이 얼얼하다 · 손목을 접질렸다) */
export const FIGHT_INJ_P = 0.06, FIGHT_INJ: [number, number] = [0.03, 0.07];

/** 단련장 갈래 — 헬스장 · 복싱클럽 · 그 나라의 무술 도장 (방콕 무에타이 · 서울 태권도 · 홍콩 영춘권 · 파리 사바트) */
export type TrainHall = 'gym' | 'boxing' | 'dojo';
/** 한 시간 값(방콕 바트 — 도시 물가로 보인다) · 1분의 육격 · 피로 배수 (걷기 1 · 직업은 업종마다 0.3~1.5 · 전투 2.6) */
export const TRAIN_HALL: Record<TrainHall, { fee: number; exp: number; fat: number }> = {
  gym: { fee: 400, exp: 4, fat: 1.8 },
  boxing: { fee: 550, exp: 4.5, fat: 2.1 },
  dojo: { fee: 700, exp: 5, fat: 2.3 },
};
/** 한 번 끊으면 60분 */
export const TRAIN_MIN259 = 60;
/** 피로가 이만큼이면 단련장이 받아 주지 않는다 · 하던 운동도 멈춘다 (직업의 FATIGUE_WORK_MAX와 같다) */
export const TRAIN_FAT_STOP = 0.7;
/** 무술 도장의 갈래 (도시마다) */
export type DojoStyle = 'muay' | 'tkd' | 'wingchun' | 'savate';
export function dojoStyleOf(city: string | undefined): DojoStyle {
  return city === 'seoul' ? 'tkd' : city === 'hk' ? 'wingchun' : city === 'paris' ? 'savate' : 'muay';
}
