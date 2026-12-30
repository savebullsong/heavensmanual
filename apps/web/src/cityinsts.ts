/** 295차~ 도시 인스턴스 목록 (cityinst.ts 의 틀 위에) — 새 인스턴스는 여기에 한 줄 */
import type { CiDef } from './cityinst.ts';
import { OSS } from './oss295.ts';
import { JAIL } from './jail296.ts';
import { FUN } from './funeral311.ts';
import { MALL } from './mall346.ts';

export const CITY_INSTS: CiDef[] = [OSS, JAIL, FUN, MALL];
const BY_ID = new Map(CITY_INSTS.map((d) => [d.id, d]));
const BY_KIND = new Map(CITY_INSTS.map((d) => [d.kind, d]));
export const ciOf = (id: string | undefined): CiDef | undefined => (id ? BY_ID.get(id) : undefined);
export const ciKind = (kind: string | undefined): CiDef | undefined => (kind ? BY_KIND.get(kind) : undefined);
export const CI_FLOORS: Record<string, [string, string]> = Object.assign({}, ...CITY_INSTS.map((d) => d.floorsCol));
export const CI_EXTRA: Record<string, number> = Object.assign({}, ...CITY_INSTS.map((d) => d.extra));
export const ciDrawFurn = (kind: string, c: Parameters<CiDef['drawFurn']>[1]) => CITY_INSTS.some((d) => d.drawFurn(kind, c)) || VILLA_DEF.drawFurn(kind, c) || H16_DEF.drawFurn(kind, c) || CLASS_DEF.drawFurn(kind, c) || LODGE_DEF.drawFurn(kind, c);
import { ISLE_DEF } from './isle319.ts';
/** 319차 마지막 진주의 섬: 찾는 문이 없는 곳이라 목록(CITY_INSTS)에는 올리지 않는다 — 적 · 말은 같은 틀로 */
BY_ID.set(ISLE_DEF.id, ISLE_DEF); BY_KIND.set(ISLE_DEF.kind, ISLE_DEF);
import { VILLA_DEF } from './villa329.ts';
/** 329차 물방울 섬의 별장 1층: 섬에서만 드나든다 */
BY_ID.set(VILLA_DEF.id, VILLA_DEF); BY_KIND.set(VILLA_DEF.kind, VILLA_DEF); Object.assign(CI_FLOORS, VILLA_DEF.floorsCol); Object.assign(CI_EXTRA, VILLA_DEF.extra);
import { H16_DEF } from './house16.ts';
/** 331차 지옥 16층의 집 안: 벽 · 가구 그림만 (inst 가 없는 방) */
BY_KIND.set(H16_DEF.kind, H16_DEF); Object.assign(CI_FLOORS, H16_DEF.floorsCol); Object.assign(CI_EXTRA, H16_DEF.extra);
import { LODGE_DEF, TENT_DEF } from './stay334.ts';
/** 334차 묵는 방: 호텔 객실 · 서큐버스의 천막 안 — 벽 · 가구 그림만 */
BY_KIND.set(LODGE_DEF.kind, LODGE_DEF); BY_KIND.set(TENT_DEF.kind, TENT_DEF); Object.assign(CI_FLOORS, LODGE_DEF.floorsCol); Object.assign(CI_EXTRA, LODGE_DEF.extra);
import { CLASS_DEF } from './room337.ts';
/** 337차 회상의 교실: 벽 · 가구 그림만 */
BY_KIND.set(CLASS_DEF.kind, CLASS_DEF); Object.assign(CI_FLOORS, CLASS_DEF.floorsCol); Object.assign(CI_EXTRA, CLASS_DEF.extra);
