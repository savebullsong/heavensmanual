/**
 * 334차 지옥 16층 빈집에 든 것 — 문을 열면 둘에 하나꼴로 누가 있다.
 *   불법주거자(적대 · 1~3) · 집을 잃은 영혼(중립 · 1~4) · 13~16층의 악마(1~3)
 *   집마다 10분에 한 번 정해지고 (어느 기기에서나 같다), 쓰러뜨린 것은 그 10분 동안 돌아오지 않는다 — 문만 여닫으며 사냥하는 자리가 되지 않게
 */
import { MONSTERS, floorDef } from './hell.ts';

export type InnKind = 'squat' | 'lost' | 'demon';
export interface InnWho { key: string; hp?: number; dead?: boolean }
export interface Inn16 { kind: InnKind; slot: number; seed: number; who: InnWho[] }
export const INN_SLOT = 10 * 60_000, INN_P = 0.5;
/** 문(6, 7)에서 떨어진 자리들 — 가구가 놓인 칸은 걸러 쓴다 */
export const INN_SPOTS: [number, number][] = [[3, 2], [8, 3], [5, 2], [9, 4], [2, 4], [7, 2], [4, 4], [9, 6], [2, 6], [8, 5]];
const hash = (...xs: number[]) => { let h = 2166136261 >>> 0; for (const x of xs) { h = Math.imul(h ^ (x | 0), 2246822519) >>> 0; h = (h ^ (h >>> 13)) >>> 0; h = Math.imul(h, 3266489917) >>> 0; h = (h ^ (h >>> 16)) >>> 0; } return h / 4294967296; };
/** 집 안에 들어갈 만한 13~16층의 악마 (천장에 닿는 것 · 먼저 덤비지 않는 것은 빼고) */
export const INN_DEMONS: string[] = [13, 14, 15, 16].flatMap((f) => floorDef(f).monsters).filter((k) => MONSTERS[k] && MONSTERS[k].scale < 1.6 && !MONSTERS[k].meek);
export function innRoll(house: number, now = Date.now()): Inn16 | null {
  const slot = Math.floor(now / INN_SLOT), r = (n: number) => hash(house + 1, slot, n);
  if (r(1) >= INN_P) return null;
  const u = r(2), kind: InnKind = u < 0.34 ? 'squat' : u < 0.66 ? 'lost' : 'demon', c = r(3), seed = Math.floor(r(4) * 1e6);
  const n = kind === 'lost' ? 1 + Math.floor(c * 4) : c < 0.42 ? 1 : c < 0.78 ? 2 : 3;
  const who: InnWho[] = Array.from({ length: n }, (_, k) => ({ key: kind === 'squat' ? (r(10 + k) < 0.6 ? 'squatter' : 'squatterf') : kind === 'lost' ? 'lost' : INN_DEMONS[Math.floor(r(10 + k) * INN_DEMONS.length)] }));
  return { kind, slot, seed, who };
}
export const innLeft = (q: Inn16 | null | undefined): number => q?.who.filter((w) => !w.dead).length ?? 0;
