/**
 * 164차 파리 필드 보스 사막메뚜기: 하루에 한 번, 30분 동안만 샹젤리제에 내려앉는다 (모두에게 같은 시각).
 * 매일 UTC 12:00 ~ 12:30 — 한국 21:00 · 방콕 19:00 · 파리 13:00(겨울) / 14:00(여름). 30분이 지나면 떼와 함께 날아간다.
 */
export const LOCUST_START_MIN = 12 * 60, LOCUST_MIN = 30;
/** 지금 내려앉아 있는 시간인가 */
export function locustOn(now = Date.now()): boolean {
  if (import.meta.env.DEV && (globalThis as { __locust?: boolean }).__locust !== undefined) return !!(globalThis as { __locust?: boolean }).__locust; // 시험용 (개발 서버에서만)
  const m = Math.floor((now % 86_400_000) / 60_000);
  return m >= LOCUST_START_MIN && m < LOCUST_START_MIN + LOCUST_MIN;
}
/** 남은 분 (내려앉아 있지 않으면 다음에 올 때까지의 분 · 음수) */
export function locustMinutes(now = Date.now()): number {
  const m = (now % 86_400_000) / 60_000;
  if (m >= LOCUST_START_MIN && m < LOCUST_START_MIN + LOCUST_MIN) return Math.ceil(LOCUST_START_MIN + LOCUST_MIN - m);
  return -Math.ceil(((LOCUST_START_MIN - m) + 1440) % 1440);
}
