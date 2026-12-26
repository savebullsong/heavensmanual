/** 319차 두바이 모스크의 하루 다섯 번 기도 — 끝나는 때(게임 시각)와 그 뒤 사람들이 신발을 찾아 나가는 한 시간 반 (현실 7분 30초) */
export const PRAY_END = [6, 12.7, 15.7, 18, 19.6] as const, PRAY_OUT = 1.5;
/** 지금이 기도가 막 끝난 때인가 · 다음 기도가 끝나는 시각 */
export function prayOut(h: number, m: number): { on: boolean; next: number } {
  const t = h + m / 60, on = PRAY_END.some((e) => t >= e && t < e + PRAY_OUT);
  return { on, next: PRAY_END.find((e) => e > t) ?? PRAY_END[0] };
}
/** 6.0 → 6:00 · 12.7 → 12:42 */
export const prayHM = (t: number) => `${Math.floor(t)}:${String(Math.round((t % 1) * 60)).padStart(2, '0')}`;
