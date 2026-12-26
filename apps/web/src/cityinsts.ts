/** 295차~ 도시 인스턴스 목록 (cityinst.ts 의 틀 위에) — 새 인스턴스는 여기에 한 줄 */
import type { CiDef } from './cityinst.ts';
import { OSS } from './oss295.ts';
import { JAIL } from './jail296.ts';
import { FUN } from './funeral311.ts';

export const CITY_INSTS: CiDef[] = [OSS, JAIL, FUN];
const BY_ID = new Map(CITY_INSTS.map((d) => [d.id, d]));
const BY_KIND = new Map(CITY_INSTS.map((d) => [d.kind, d]));
export const ciOf = (id: string | undefined): CiDef | undefined => (id ? BY_ID.get(id) : undefined);
export const ciKind = (kind: string | undefined): CiDef | undefined => (kind ? BY_KIND.get(kind) : undefined);
export const CI_FLOORS: Record<string, [string, string]> = Object.assign({}, ...CITY_INSTS.map((d) => d.floorsCol));
export const CI_EXTRA: Record<string, number> = Object.assign({}, ...CITY_INSTS.map((d) => d.extra));
export const ciDrawFurn = (kind: string, c: Parameters<CiDef['drawFurn']>[1]) => CITY_INSTS.some((d) => d.drawFurn(kind, c));
