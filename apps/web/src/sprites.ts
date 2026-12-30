import { artUrl } from './art.ts';
// 미리 구운 캐릭터 그림 (3D 인형 → 도트). tools/sprite3d 가 만든 층을 합치고 색을 입힌다.
// 층: 몸(체형·차림·동작 묶음) + 머리카락 + 무기. 한 픽셀 = 구역 번호 × 16 + 음영 단계, 알파는 0 또는 255.
import { Rectangle, Sprite, Texture, type TextureSource } from 'pixi.js';
import { SKIN_COLORS, HAIR_COLORS, TOP_COLORS, BOTTOM_COLORS, HAIR_STYLES, AURA_PAD, auraFromMask, type Look } from './character.ts';

/** 화면 기준 8방향. 대각선 넷은 모든 동작, 상하좌우 넷(s·e·n·w)은 서기·걷기만 구워져 있다 */
export type Dir = 'se' | 'sw' | 'ne' | 'nw' | 's' | 'e' | 'n' | 'w';
export type Anim = 'idle' | 'walk' | 'hit' | 'fall' | 'punch' | 'swing' | 'shoot' | 'shoot2' | 'bow' | 'heavy' | 'sit' | 'lotus' | 'idle2' | 'walk2' | 'stab' | 'gest' | 'kick' | 'ledge' | 'doze' | 'sdoze' | 'sleep' | 'bench' | 'rest' | 'situp'; // 340차 situp: 침대에서 윗몸만 일으킨다 (0 팔꿈치로 받치고 · 1 손을 짚고 · 2 앉았다 · 3 눈을 비빈다) // 290차 rest: 남자의 땅바닥 쉬어 앉기 (한쪽 무릎을 세우고 팔뚝을 걸친다) // 181차 권속: 선 채로 졸기 · 웅크려 누워 자기 // 155차 doze: 쭈그려 앉아 졸기 (2장면 — 고개 반쯤 · 꾸벅) // 128차 ledge: 섬 끝에 걸터앉기 // 83차 kick: 무에타이 앞차기 · 42차 gest: 주요 인물의 고유 동작
export type Mode = 'u' | 'm' | 'g' | 'w';
export const DIRS: Dir[] = ['se', 'sw', 'ne', 'nw', 's', 'e', 'n', 'w'];
/** 상하좌우로 굽지 않은 동작(공격·맞음·쓰러짐)을 보여 줄 때 쓸 가까운 대각선 */
const DIAG: Record<string, Dir> = { s: 'sw', e: 'se', n: 'ne', w: 'nw' };
/** 발 기준점이 칸 안에서 있는 곳 (굽기 도구와 같아야 한다) */
export const FOOT = { x: 48, y: 82 };
/** 사람 머리 꼭대기까지 대략의 높이 (이름표·체력 막대 자리) */
export const HEAD_H = 50;

/** k = 화면 배율 (2배 해상도로 구운 그림은 0.5로 줄여 같은 크기로 보인다) */
export interface Frame { tex: Texture; ax: number; ay: number; w: number; h: number; k: number }

/** 구운 인물 그림의 픽셀 밀도 (sprites/scale.json · 없으면 1) */
export let PX = 1;
export const pxReady: Promise<number> = fetch('./sprites/scale.json').then((r) => (r.ok ? r.json() : { px: 1 })).then((j: { px?: number }) => (PX = Math.max(1, Math.min(4, j.px ?? 1)))).catch(() => 1);
/**
 * 31차 도트 3배 시험: 켜져 있고(설정 · 주소 ?dot3) 한 사람의 모든 층이 sprites3x/에 3배로 구워져 있으면 그 사람만 3배 그림으로.
 * 층 하나라도 없으면 그 사람은 원래(2배) 그대로 — 밀도가 다른 층은 섞지 않는다
 */
/**
 * 82차: 3배 도트를 정식으로 — 화면 픽셀 밀도가 2를 넘는 기기(요즘 휴대폰 대부분)는 늘 3배 그림. 2 이하(보통 PC 화면)는
 * 3배를 그려도 줄여서 보일 뿐이라 구운 2배 그대로. 시험용 주소: ?dot3 = 늘 3배 · ?dot2 = 늘 2배
 * (79차에 관리자 '3배 시험' 설정을 없애면서 3배까지 꺼 버렸던 것을 되살림)
 */
export const DOT3: boolean = (() => { try { localStorage.removeItem('hm.dot3'); const q = location.search; if (q.includes('dot2')) return false; return q.includes('dot3') || (window.devicePixelRatio || 1) > 2; } catch { return false; } })();
let set3: Set<string> = new Set();
const set3Ready: Promise<unknown> = DOT3 ? fetch('./sprites3x/index.json').then((r) => (r.ok ? r.json() : [])).then((a: string[]) => (set3 = new Set(a))).catch(() => null) : Promise.resolve();
/** 32차: 관리자 도트가 게임 속 크기(lw×lh)의 몇 배 밀도인가 — 1·2·3배 (구운 그림이 바뀌어 한두 점 달라져도 맞춘다). 0 = 맞는 배수 없음 */
export function artDensity(tx: { width: number; height: number }, lw: number, lh: number): 0 | 1 | 2 | 3 {
  for (const k of [1, 2, 3] as const) if (Math.abs(tx.width - lw * k) <= k && Math.abs(tx.height - lh * k) <= k) return k;
  return 0;
}
/** 32차: 관리자 페이지의 '3배 밑그림' — 3배로 구운 층이 다 있으면 그 사람을 3배로 합친다 (없으면 null) */
export async function charSet3(look: Look, weapon: string | null = null): Promise<CharSet | null> {
  await pxReady;
  const have: string[] = await fetch('./sprites3x/index.json').then((r) => (r.ok ? r.json() : [])).catch(() => []);
  const keys = layerKeys(look, weapon, []);
  const all = [keys.base, keys.hair, keys.weapon].filter((k): k is string => !!k);
  if (!all.every((k) => have.includes(k))) return null;
  const cs = await build(look, keys, 3, true);
  return cs.frames.size ? cs : null;
}
export function setDot3(on: boolean) { try { if (on) localStorage.setItem('hm.dot3', '1'); else localStorage.removeItem('hm.dot3'); } catch { /* 무시 */ } }
export interface CharSet {
  /** 31차: 이 묶음의 픽셀 밀도 (3배 시험이면 3) */
  px?: number;
  mode: Mode;
  attack: Anim | null;
  frames: Map<string, Frame>;
  counts: Partial<Record<Anim, number>>;
  /** 공격·맞기·쓰러짐까지 상하좌우로 구워져 있으면 싸울 때도 8방향을 본다 */
  eight: boolean;
  /** 광채용: 서 있는 장면의 실루엣 (방향별) */
  masks: Map<Dir, { w: number; h: number; ox: number; oy: number; solid: Uint8Array }>;
  /** 19차: 양손 무기 — 서 있을 때·걸을 때도 두 손으로 쥔다 (idle2 · walk2 장면이 모든 층에 있을 때) */
  hold2?: boolean;
  /** 323차 거리 사람: 걷기 · 서기 · 앉기만 먼저 합친 묶음 (counts는 온전한 것과 같다 — 나머지 장면이 필요해지면 온전한 것으로 갈아입힌다) */
  lite?: boolean;
}
/** 323차: 거리에서 그냥 지나다니는 사람에게 필요한 장면 — 합칠 점의 열에 넷이면 된다 (나머지는 맞기 · 쓰러지기 · 주먹 · 졸기) */
export const LITE_POSES: ReadonlySet<string> = new Set(['idle', 'walk', 'idle2', 'walk2', 'sit', 'lotus', 'rest', 'bench', 'ledge']);

/** 미스 황의 겉모습 (우주새 카운터 뒤, 관리자 페이지 도트 칸에서도 쓴다) */
/** 39차: 미스 황 전용 몸 — 웨이브 긴 머리와 노란 깃털 핀 · 흰 블라우스와 목 리본 · 짙은 앞치마(유황앵무 볏 자수 · 이름표) · 종아리 치마 · 발목 부츠 */
export const MISS_HWANG: Look = { sex: 'f', build: 1, skin: 0, hair: 3, hairColor: 3, top: 0, bottom: 0, outfit: 'misshwang', cols: { 2: '#b9a07a', 3: '#f4f0e6', 4: '#3a2f28', 5: '#4a2e1e', 7: '#5a4636', 12: '#f2c42a', 14: '#d8c070', 15: '#2a2420' } };
/** 유황새(지옥)의 황혼: 미스 황과는 다른 사람이라고 스스로 믿는다. 검붉은 긴 머리, 핏빛 옷, 창백한 피부 */
/** 지옥 3층 대부업자 베스크 · 2층 들판의 노름꾼 탈루스 (관리자 도트 칸이 같은 모습을 밑그림으로 쓴다) */
export const BESK_LOOK: Look = { sex: 'm', build: 1, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'besk', cols: { 1: '#b8382a', 3: '#3a1410', 4: '#2a100c', 5: '#140a08', 6: '#e8c050', 9: '#3a1410', 10: '#e8dcc0', 12: '#f2d27a', 13: '#4a2a1a', 14: '#e0b437', 15: '#140e0c' } };
/** 25차 지옥 1층 마스크 팔이 소녀: 헝클어진 갈색 단발, 해진 갈색 숄, 검붉은 원피스 (사용자 컨셉 그림) */
/** 43차: 마스크 팔이 소녀 전용 3D 몸 — 헝클어진 갈색 단발 · 등과 어깨를 덮은 해진 숄 · 검붉은 원피스 · 왼팔의 검은 마스크 바구니 · 등의 화염방사기 */
export const MASKGIRL_LOOK: Look = { sex: 'f', build: 0, skin: 0, hair: 2, hairColor: 0, top: 0, bottom: 0, outfit: 'maskgirl', cols: { 2: '#4a2e1c', 3: '#7a6a56', 4: '#5e2a2e', 5: '#2a1e18', 13: '#8a6a3a', 15: '#1a1616', 14: '#6a6e72', 12: '#d8a02a' } };
/** 43차: 황색날개 전용 몸 (웨이브 금발 · 흰 드레이프 드레스 · 금 밑단 · 이마의 가는 금관) — 노란 날개는 게임이 붙인다 */
/** 48차 층을 거니는 염소대왕: 검붉은 관복 · 금테 감긴 뿔 · 붉은 눈 · 흰 수염 · 구슬 */
export const GOAT_KING_WALK: Look = { sex: 'm', build: 1, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'goatkingw', cols: { 1: '#d8ccb4', 2: '#f2ede2', 3: '#6a1418', 4: '#3a0c0e', 5: '#2a1a12', 9: '#2a0a0c', 10: '#c8a060', 12: '#ff2a1a', 13: '#8a7458', 14: '#d8b040', 15: '#140c0a' } };
export const YELLOW_WING_LOOK: Look = { sex: 'f', build: 1, skin: 0, hair: 3, hairColor: 0, top: 0, bottom: 0, outfit: 'yellowwing', cols: { 2: '#e8c870', 3: '#f8f4ea', 4: '#f6f1e6', 5: '#d8c49a', 12: '#f2c42a', 14: '#e0b844' } };
/** 342차: 지옥 재정국 과장 칼드렉 (팔 넷 · 검은 양복 · 금발에 땋은 수염 · 돌 같은 뿔 — 사용자 그림) · 굽는 법은 tools/sprite3d/bodies342.py */
export const KALDREK_LOOK: Look = { sex: 'm', build: 1, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'kaldrek', cols: { 1: '#4a3530', 2: '#e6d8c6', 3: '#1e1d22', 4: '#1a191d', 5: '#121216', 9: '#2c2a31', 10: '#eceae6', 12: '#ff3a1a', 13: '#7a6660', 14: '#d8a23a', 15: '#0c0b0d' } };
/** 43차: 환전상 오볼로 (붉은 살 · 검은 로브 금 테두리 · 외알 안경 · 접힌 박쥐 날개 · 가는 꼬리) */
export const OBOLO_LOOK: Look = { sex: 'm', build: 1, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'obolo', cols: { 1: '#b8382a', 3: '#1e1416', 4: '#1a1012', 5: '#140a08', 7: '#5a3a1e', 9: '#5a1a1a', 13: '#2a1a14', 14: '#e0b437' } };
/** 43차: 천국의 신앙 감시자 노을 — 유내와 똑같은 얼굴 · 흰 튜닉 · 은 갑 · 노을빛 띠 · 긴 장검 */
export const NOEUL_LOOK: Look = { sex: 'f', build: 1, skin: 0, hair: 2, hairColor: 0, top: 0, bottom: 0, outfit: 'noeul', cols: { 1: '#f2e2da', 2: '#141216', 3: '#f6f4f0', 4: '#eeece8', 5: '#d8d2c8', 10: '#f2f4f8', 12: '#e2e4ea', 13: '#dcdce2', 14: '#c8ccd6' } }; // 46차 사용자 컨셉 그림: 검은 웨이브 긴 머리 · 창백한 피부 · 흰 민소매 드레스와 숄 · 은빛 장검
/** 59차: 염소대왕의 몸종 그레테 (젊은 마녀 — 검은 고깔모자 · 검붉은 곱슬머리 · 검은 드레스와 흰 앞치마 · 발목의 끊긴 쇠고랑) */
export const GRETE_LOOK: Look = { sex: 'f', build: 1, skin: 0, hair: 2, hairColor: 0, top: 0, bottom: 0, outfit: 'grete', cols: { 1: '#ecd8cc', 2: '#6a1a24', 3: '#1c1820', 4: '#1c1820', 5: '#141014', 6: '#3a8a5a', 7: '#efe9de', 9: '#f4f0e8', 12: '#6a2a7a', 14: '#b0b0b8', 15: '#241a2c' } };
/** 59차: 7층 열쇠공 클라비스 (허리 굽은 노인 · 온몸의 열쇠 · 가죽 앞치마 · 발목의 녹슨 족쇄) */
/** 60차: 떠도는 반딧불이 (마디진 껍질 · 꽁무니 등불) · 8층 사육사 루카 · 9층 우체부 템포 */
export const FIREFLY_LOOK: Look = { sex: 'm', build: 1, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'firefly', cols: { 1: '#2a2420', 3: '#1e1a16', 4: '#2a2418', 6: '#3a3020', 7: '#c84a2a', 9: '#f0e2b0', 12: '#d8ff6a', 13: '#6a4a2a', 15: '#141210' } };
export const LUKA_LOOK: Look = { sex: 'f', build: 1, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'luka', cols: { 1: '#c89a7a', 2: '#8a8478', 3: '#6a4a30', 4: '#3a3024', 5: '#2a2018', 6: '#3a5a4a', 9: '#e8dcc8', 10: '#8a8680', 12: '#8a2a24', 13: '#4a3020', 15: '#1a1410' } };
export const TEMPO_LOOK: Look = { sex: 'm', build: 1, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'tempo', cols: { 1: '#e8c8a8', 2: '#5a3a24', 3: '#24304a', 4: '#1c2436', 5: '#1a1410', 6: '#4a6a8a', 9: '#f0e8d8', 12: '#c9a23e', 13: '#6a4426', 15: '#141a28' } };
/** 60차 3단계: 10층 고물 수집가 몰로 · 악마 상인 · 11층 무명의 기록관 · 12층 레갈 · 13층 별을 세는 자 */
export const MOLLO_LOOK: Look = { sex: 'm', build: 1, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'mollo', cols: { 1: '#7a6a5a', 2: '#2a2018', 3: '#3a3028', 4: '#4a3a2a', 5: '#2a2018', 6: '#d8c848', 7: '#7a9a4a', 10: '#d8c8a8', 13: '#8a7450', 14: '#6a6a70', 15: '#2a2018' } };
export const DEMON_MERCHANT_LOOKS: Look[] = [
  { 1: '#a83a2a', 3: '#3a2a2a', 7: '#6a4a2a' }, { 1: '#6a2a3a', 3: '#2a2a3a', 7: '#4a3a5a' }, { 1: '#8a4a2a', 3: '#3a3020', 7: '#5a5a2a' }, { 1: '#4a2a2a', 3: '#2a1a1a', 7: '#6a2a2a' }, { 1: '#9a5a3a', 3: '#2a2430', 7: '#3a4a5a' },
].map((c) => ({ sex: 'm', build: 1, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'demonmerchant', cols: { 2: '#1a1010', 4: '#2a2020', 5: '#1a1414', 6: '#ffd048', 10: '#e8dcc0', 12: '#d8b048', 13: '#5a3a20', ...c } }) as Look);
export const NAMELESS_LOOK: Look = { sex: 'm', build: 1, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'nameless', cols: { 1: '#b8a47a', 3: '#b8a47a', 4: '#3a3028', 5: '#6a5a40', 9: '#e8dcc0', 10: '#f0e8d8', 13: '#6a5030', 15: '#141018' } };
export const REGAL_LOOK: Look = { sex: 'm', build: 1, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'regal', cols: { 1: '#c8a080', 2: '#e8e4dc', 3: '#4a2a5a', 4: '#3a3040', 5: '#2a2420', 7: '#8a2a2a', 8: '#2a4a6a', 9: '#d8ccaa', 12: '#e8dcb0', 13: '#6a4a2a' } };
export const STARCOUNTER_LOOK: Look = { sex: 'm', build: 1, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'starcounter', cols: { 1: '#0e0c14', 3: '#06060a', 9: '#ffffff', 12: '#d8e0ff', 13: '#8a8070', 14: '#8a8aa0', 15: '#0e0c14' } };
export const CLAVIS_LOOK: Look = { sex: 'm', build: 1, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'clavis', cols: { 1: '#c8a080', 2: '#e8e4dc', 3: '#5a4a3a', 4: '#3a3028', 5: '#2a2018', 7: '#6a4a2a', 9: '#a8d0e0', 12: '#d8b048', 14: '#6a6660' } };
/** 43차: 5층 인형술사 마리 (검은 드레스 · 손가락의 흰 실 · 실에 매달린 작은 인형) */
export const MARI_LOOK: Look = { sex: 'f', build: 1, skin: 0, hair: 2, hairColor: 0, top: 0, bottom: 0, outfit: 'mari', cols: { 1: '#e6dcd2', 2: '#3a3634', 3: '#141214', 4: '#141214', 5: '#0e0c0c', 9: '#d8d2c8', 10: '#ece8e0', 12: '#8a1a24', 13: '#a87a4a' } };
/** 28차 유내: 내 집의 동양인 여성. 올 때마다 10대 · 20대 · 30대 후반 중 한 시절로 나온다
 *  10대 — 질끈 묶은 말총머리, 노란 후드 집업, 청바지 (아이 몸이 아니라 키가 다 자란 열몇 살)
 *  20대 — 갈색으로 물들인 긴 머리, 검은 앞치마 같은 윗옷, 밝은 통바지, 붉은 구두 (동네 미용실 원장)
 *  30대 후반 — 단발, 팥죽색 카디건, 짙은 바지, 회색 슬리퍼 (밥상을 차려 놓고 기다리는 사람) */
/** 42차: 유내 세 시절 전용 3D 몸 (10대 말총머리·노란 반팔 / 20대 갈색 긴 머리·검은 셔츠·허리 앞치마 / 30대 후반 단발·카디건·긴 치마) */
export function yunaeLook(age: 0 | 1 | 2): Look {
  // 43차: 사용자가 올린 도트 세 장에 맞춘 차림 (10대 긴 생머리·짙은 갈색 맨투맨·회청 청바지 / 20대 올림머리·검은 반팔·남색 청바지 / 30대 후반 낮게 묶은 머리·갈색 긴소매·연청바지)
  if (age === 0) return { sex: 'f', build: 0, skin: 0, hair: 3, hairColor: 0, top: 0, bottom: 0, outfit: 'yunae1', cols: { 2: '#2a1c16', 3: '#3a2620', 4: '#4a5468', 5: '#1e1a18' } };
  if (age === 1) return { sex: 'f', build: 0, skin: 0, hair: 4, hairColor: 0, top: 0, bottom: 0, outfit: 'yunae2', cols: { 2: '#1e140e', 3: '#1c1a1c', 4: '#2a3048', 5: '#1a1616' } };
  return { sex: 'f', build: 0, skin: 0, hair: 4, hairColor: 0, top: 0, bottom: 0, outfit: 'yunae3', cols: { 2: '#2a1c14', 3: '#5a3a2a', 4: '#7a90b0', 5: '#2a2220' } };
}
/** 42차: 지옥으로 데려가는 판초 악마 (검은 판초 · 잿빛 살 · 붉은 눈 · 성게머리) */
export const PONCHO_DEMON: Look = { sex: 'm', build: 1, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'ponchod', cols: { 1: '#a8a49c', 2: '#141416', 3: '#1c1c20', 5: '#141414', 6: '#e02a20', 9: '#3a3434', 10: '#a8a49c', 15: '#0e0e10' } };
/** 42차: 저승사자 (검은 도포 · 흰 동정 · 붉은 세조대 · 갓) */
/** 56차 네발짐승 (Blender로 구운 3D 도트 — tools/sprite3d/bakeanimal.py): 떠돌이 개 털빛 넷 · 검은 염소. 구역 털 3 · 배 9 · 얼룩 12 · 코 15 · 눈 6 · 혀 1 · 뿔 13 · 긴 털 4 */
const ANIMAL_BASE = { sex: 'm', build: 1, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0 } as const;
export const DOG_LOOKS: Look[] = [
  { ...ANIMAL_BASE, outfit: 'dog', cols: { 3: '#b8864e', 9: '#d8b07a', 12: '#b8864e', 15: '#1a1612', 6: '#120e0a', 1: '#b85a62' } }, // 누렁이
  { ...ANIMAL_BASE, outfit: 'dog', cols: { 3: '#34302c', 9: '#4e4842', 12: '#34302c', 15: '#0e0c0a', 6: '#0a0808', 1: '#a8505a' } }, // 검둥이
  { ...ANIMAL_BASE, outfit: 'dog', cols: { 3: '#d8d0c2', 9: '#ece6da', 12: '#d8d0c2', 15: '#2a2420', 6: '#141010', 1: '#c0606a' } }, // 흰둥이
  { ...ANIMAL_BASE, outfit: 'dog', cols: { 3: '#d8d0c2', 9: '#ece6da', 12: '#4a3a2a', 15: '#2a2420', 6: '#141010', 1: '#c0606a' } }, // 얼룩이
];
/** 340차 루카의 날개 달린 짐승: 크림색 강아지 · 흰 가슴과 양말 · 밤색 귀와 얼룩 · 깃 끝이 금빛인 흰 날개 (tools/sprite3d/bakeanimal.py pup) */
export const WINGPUP_LOOK: Look = { ...ANIMAL_BASE, outfit: 'wingpup', cols: { 1: '#e88a8a', 3: '#ecd0a0', 4: '#fbf7ee', 6: '#1c1210', 9: '#fff9ee', 12: '#a5663a', 13: '#ecd092', 15: '#2a1a16' } };
export const GOAT_LOOK: Look = { ...ANIMAL_BASE, outfit: 'goat', cols: { 3: '#2c2824', 4: '#201c1a', 13: '#b8a68a', 12: '#d8b030', 15: '#121010', 6: '#121010', 1: '#5a3a3a' } };
/** 55차 오르멧: 검은 긴 코트 · 짙은 보랏빛 안감 · 흑철 어깨받이 · 붉은 눈 · 검은 대검 (날개는 게임이 붙인다) */
export const OREMET_LOOK: Look = { sex: 'm', build: 1, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'oremet', cols: { 1: '#e2dad4', 10: '#e2dad4', 2: '#0c0b10', 3: '#1c1a22', 4: '#121016', 5: '#0e0c10', 9: '#2c1a3a', 12: '#ff2a1a', 13: '#2c2934', 14: '#7c788c', 15: '#0c0b0f' } };
export const REAPER_LOOK: Look = { sex: 'm', build: 1, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'reaper', cols: { 1: '#dcd8d0', 2: '#101012', 3: '#16161a', 4: '#16161a', 5: '#121212', 6: '#141010', 9: '#ece8e0', 10: '#dcd8d0', 12: '#7a1a1a', 15: '#0c0c0e' } };
/** 48차: 지옥 장사꾼 차림 (world 와 관리자 그림 칸이 함께 쓴다) — 고깃간(앞치마·식칼) · 넝마(우비) · 물장수(푸른 두건) · 약장수(바랜 흰 겉옷) · 장사꾼(기운 옷) · 무기상(가죽·활) · 호텔 지배인(붉은 조끼) · 대장장이(그을린 가죽) */
export type DotVendor = 'butcher' | 'junk' | 'water' | 'medic' | 'trader' | 'arms' | 'hotel' | 'smith' | 'tailor' | 'dumi' | 'capriest';
export const DOT_VENDORS: DotVendor[] = ['butcher', 'junk', 'water', 'medic', 'trader', 'arms', 'hotel', 'smith', 'tailor', 'dumi', 'capriest'];
export function hellVendorLook(kind: DotVendor, sk = '#a8785a', sex: 'm' | 'f' = 'm'): Look {
  const L: Record<DotVendor, Look> = {
    butcher: { sex, build: 2, skin: 0, hair: 5, hairColor: 0, top: 0, bottom: 0, outfit: 'casual', cols: { 1: sk, 10: sk, 2: '#1a1410', 3: '#8a7a6a', 4: '#3a2a22', 9: '#8a7a6a', 5: '#2a1a10' } },
    junk: { sex, build: 0, skin: 0, hair: 1, hairColor: 0, top: 0, bottom: 0, outfit: 'raincoat', cols: { 1: sk, 10: sk, 8: '#3a3430', 3: '#2a2420', 4: '#2a2420', 5: '#1a1410' } },
    water: { sex, build: 0, skin: 0, hair: 3, hairColor: 0, top: 0, bottom: 0, outfit: 'raincoat', cols: { 1: sk, 10: sk, 8: '#2e4458', 3: '#22303a', 4: '#1e2228', 5: '#141618' } },
    medic: { sex, build: 1, skin: 0, hair: 4, hairColor: 0, top: 0, bottom: 0, outfit: 'raincoat', cols: { 1: sk, 10: sk, 8: '#b8b098', 3: '#8a846e', 4: '#3a362e', 5: '#1a1814' } },
    trader: { sex, build: 2, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'casual', cols: { 1: sk, 10: sk, 2: '#2a1a10', 3: '#7a5a3a', 4: '#4a5a3a', 9: '#8a3a2a', 5: '#2a1a10' } },
    arms: { sex, build: 2, skin: 0, hair: 5, hairColor: 0, top: 0, bottom: 0, outfit: 'casual', cols: { 1: sk, 10: sk, 2: '#1a1410', 3: '#4a3424', 4: '#2a2018', 9: '#4a3424', 5: '#120c08' } },
    hotel: { sex, build: 1, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'casual', cols: { 1: sk, 10: sk, 2: '#0e0a08', 3: '#5a1a14', 4: '#1a1414', 9: '#e8e0d0', 5: '#0e0a08' } },
    capriest: { sex: 'm', build: 1, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'priest', cols: { 1: '#d4b496', 2: '#2a2420', 3: '#2a2226', 4: '#1e1a1c', 5: '#140e0c', 9: '#5a1a1e', 12: '#b89a6a', 13: '#6a4a30' } }, // 148차 부활 캡슐 곁 사제 — 속죄의 회당 사제와 같은 붉은 사제복
    dumi: { sex: 'm', build: 0, skin: 0, hair: 1, hairColor: 0, top: 0, bottom: 0, outfit: 'casual', cols: { 1: '#c8a88a', 10: '#c8a88a', 2: '#d8d0c0', 3: '#e8e0cc', 4: '#3a2e24', 9: '#b8ac94', 5: '#1a1410' } }, // 147차 14층 빵꼬다리 장수 두미: 작고 마른 늙은이 · 밀가루 앞치마 · 센 머리
    tailor: { sex: 'f', build: 1, skin: 0, hair: 2, hairColor: 0, top: 0, bottom: 0, outfit: 'casual', cols: { 1: sk, 10: sk, 2: '#5a2a1e', 3: '#4a3a4e', 4: '#2a222c', 9: '#6a5666', 5: '#1a1216' } }, // 319차 재단사: 자줏빛 소매 · 붉은 갈색 머리
    smith: { sex: 'm', build: 2, skin: 0, hair: 5, hairColor: 0, top: 0, bottom: 0, outfit: 'casual', cols: { 1: sk, 10: sk, 2: '#0e0a08', 3: '#2a1e16', 4: '#1e1612', 9: '#5a3a24', 5: '#0e0a08' } },
  };
  return L[kind];
}
export const VENDOR_WEAPON: Partial<Record<DotVendor, string>> = { butcher: 'knife', arms: 'bow', smith: 'hammer' };
/** 311차 바바오요의 두 사람 (전용 몸) — 금 권총 · 은 권총은 14번 색만 바꾼다 */
export const DAMA_LOOK: Look = { sex: 'f', build: 1, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'dama', cols: { 1: '#b98a64', 2: '#17120f', 3: '#efe6d2', 4: '#efe6d2', 5: '#b98a64', 6: '#3a2412', 9: '#efe6d2', 10: '#fbf6ea', 12: '#9a2a2a', 13: '#3a2a1a', 14: '#e0b040', 15: '#1a1410' } };
export const damaGunLook = (gold: boolean): Look => ({ ...DAMA_LOOK, outfit: 'damagun', cols: { ...DAMA_LOOK.cols, 14: gold ? '#f0c040' : '#dfe6ee' } });
export const ROMERO_LOOK: Look = { sex: 'm', build: 1, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'romero', cols: { 1: '#c9ab92', 2: '#8a8680', 3: '#1c1c22', 4: '#26262c', 5: '#0e0e10', 6: '#201810', 9: '#5a5a66', 10: '#eeeae0', 12: '#4a1a2a', 13: '#c8b060', 14: '#a8a6a0', 15: '#141418' } };
export const TALUS_LOOK: Look = { sex: 'm', build: 1, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'talus', cols: { 1: '#d8ccb0', 3: '#5a4430', 4: '#3a2e22', 5: '#1a1410', 6: '#ffd08a', 10: '#d8ccb0', 12: '#a8281e', 13: '#2e2420', 14: '#c9a23e', 15: '#140e0c' } };
export const HWANGHON: Look = { sex: 'f', build: 1, skin: 0, hair: 3, hairColor: 0, top: 0, bottom: 0, outfit: 'misshwang', cols: { 1: '#ead2c4', 2: '#3a0e12', 3: '#5a0e18', 4: '#2a0a10', 5: '#0c0808', 6: '#1a1210', 7: '#140a0c', 10: '#ead2c4', 12: '#b8862a', 14: '#8a6a2a', 15: '#0c0808' } }; // 39차: 미스 황과 같은 몸 · 핏빛 블라우스 · 검은 앞치마 · 바랜 금빛

export const MELEE = ['pipe', 'hammer', 'knife', 'shovel', 'bat', 'hatchet', 'dagger', 'sword', 'needle', 'arming', 'umbrella', 'sickle', 'crowbar', 'wrench', 'machete', 'metalbat', 'saber', 'rapier', 'katana', 'whip', 'spear', 'chainwhip', 'pot', 'twinmoon', 'picket', 'flagpole']; // 198차 시위 팻말 · 깃발 (손에 쥐고 든다 · 휘두르면 판으로 친다) · 26차 현실 무기 더 · 35차 채찍·창 · 80차 7층 족쇄 채찍
/** 양손 무기 (16차): 두 손으로 크게 들어 내려찍는다 (heavy 동작) — 느리지만 묵직하다 */
export const TWO = new Set(['sledge', 'fireaxe', 'greatsword', 'maul', 'boltcutter', 'spear']);
/** 16차 괴물 몸: 차림 → [굽기 키, 자세] (무기를 들면 m) */
const MON16: Record<string, [string, string, Mode]> = { wingpup: ['wp', 'wingpup', 'u'], /* 340차 루카의 날개 달린 짐승 */ doorpick: ['rt', 'doorpick', 'm'], mover: ['rm', 'mover', 'm'], evictor: ['re', 'evictor', 'm'], wireman: ['rw', 'wireman', 'm'], doorcrab: ['cb', 'doorcrab', 'u'], makin: ['mk', 'makin', 'm'], pactimp: ['px', 'pactimp', 'u'], mora: ['oa', 'mora', 'u'], onsa: ['on', 'onsa', 'u'], /* 331차 */ budaryah: ['bq', 'budaryah', 'u'], altantal: ['tl', 'altantal', 'u'], galsoe: ['gs', 'galsoe', 'm'], bucketcat: ['bm', 'bucketcat', 'm'], parchmouth: ['mi', 'parchmouth', 'm'], cracklurk: ['gq', 'cracklurk', 'u'], waterbailiff: ['wb', 'waterbailiff', 'm'], saltgolem: ['sx', 'saltgolem', 'm'], wellbones: ['wk', 'wellbones', 'm'], dryseeker: ['ds', 'dryseeker', 'u'], ashmaw: ['am', 'ashmaw', 'u'], pactmaw: ['pm', 'pactmaw', 'u'], locust: ['lc', 'locust', 'u'], gator: ['ag', 'gator', 'u'], ashgal: ['h', 'ashgal', 'm'], gurma: ['u', 'gurma', 'u'], cinder: ['n', 'cinder', 'm'], bloat: ['l', 'bloat', 'm'], glutton: ['e', 'glutton', 'm'], hawker: ['v', 'hawker', 'm'], debtor: ['d', 'debtor', 'm'], broker: ['k', 'besk', 'm'], forgeknight: ['z', 'forgeknight', 'm'], maskfiend: ['gm', 'maskfiend', 'm'], whisperer: ['ws', 'whisperer', 'u'], puppet: ['ip', 'puppet', 'm'], marcion: ['mc', 'marcion', 'm'], oremet: ['om', 'oremet', 'm'], dog: ['dg', 'dog', 'u'], goat: ['gt', 'goat', 'u'], manette: ['mn', 'manette', 'u'], rokkb: ['rk', 'rokkb', 'u'], gulonb: ['gn', 'gulonb', 'u'], merkb: ['mq', 'merkb', 'u'], ferronb: ['fr', 'ferronb', 'u'], mimic: ['mm', 'mimic', 'u'], shardknight: ['sk', 'shardknight', 'm'], lilmir: ['lm', 'lilmir', 'm'], iren: ['ir', 'iren', 'm'], chainfiend: ['cf', 'chainfiend', 'm'], drowned: ['dw', 'drowned', 'u'], jailer: ['jl', 'jailer', 'm'], dorkain: ['dk', 'dorkain', 'm'], glassspider: ['sp', 'glassspider', 'u'], varg: ['vg', 'varg', 'u'], shadowwolf: ['wf', 'shadowwolf', 'u'], hornhunter: ['hh', 'hornhunter', 'm'], headless: ['hl', 'headless', 'm'], fenrza: ['fz', 'fenrza', 'm'], ornel: ['st', 'ornel', 'u'], tickbug: ['tk', 'tickbug', 'u'], loopwraith: ['lw', 'loopwraith', 'u'], clockknight: ['ck', 'clockknight', 'm'], crovel: ['cr', 'crovel', 'm'], temrok: ['tb', 'temrok', 'u'], rotworm: ['rw', 'rotworm', 'u'], blackservant: ['bs', 'blackservant', 'm'], fallenknight: ['fk', 'fallenknight', 'm'], morbia: ['mo', 'morbia', 'm'], paperwraith: ['pw', 'paperwraith', 'u'], blankfiend: ['bf', 'blankfiend', 'u'], memcollector: ['me', 'memcollector', 'm'], enochra: ['en', 'enochra', 'm'], ironmask: ['im', 'ironmask', 'm'], dominion: ['dm', 'dominion', 'm'], palacegiant: ['pg', 'palacegiant', 'm'], thanator: ['tn', 'thanator', 'm'], voidgiant: ['vd', 'voidgiant', 'u'], formlessking: ['fl', 'formlessking', 'm'], muaythai: ['mt', 'muaythai', 'u'], muaythaif: ['mw', 'muaythaif', 'u'], stockman: ['st', 'stockman', 'u'], molden: ['md', 'molden', 'u'], hpriest: ['hp', 'hpriest', 'u'], priest: ['pr', 'priest', 'u'], priestf: ['pf', 'priestf', 'u'], vampire: ['vp', 'vampire', 'u'], kwonsa: ['kw', 'kwonsa', 'u'], insitor: ['is', 'insitor', 'u'], harden: ['hd', 'harden', 'm'], starveling: ['sv', 'starveling', 'u'], doughfiend: ['dh', 'doughfiend', 'u'], rationkeeper: ['ra', 'rationkeeper', 'm'], banchi: ['bn', 'banchi', 'm'], ovenboar: ['hb', 'ovenboar', 'u'] }; // 151차 14층 반쪽빵 골목 전용 몸 (배급 집행관은 오른 팔뚝이 밀대 · 반치는 화덕 삽) // 141차 문지방 하르덴 (봉인 지팡이) // 103차 서울 옛 동네의 한 권사 · 13층 아래 계단 앞의 인시토르 // 88차 속죄의 회당 대사제 · 사제 · 여사제 · 3층 흡혈귀(쭈그려 앉기 = gest) // 83차 무에타이 고수 · 무에타이 영혼 · 주식 아저씨 (팻말은 게임이 그린다) // 60차 3단계 10~13층 // 60차: 8층 검은 사냥숲 · 9층 멈춘 시간의 도시 // 59차: 6층 거울 미궁 · 7층 사슬의 감옥해 // 24차: 4층 층주 바르칸 · 25차 철갑마
/** 방어구 겉모습: 그리는 순서와 색 (구역 3 = 본색, 구역 5 = 신발) */
const ARMOR_ORDER = ['workpants', 'skirt', 'shinguard', 'boots', 'oddshoe', 'jacket', 'vest', 'trench', 'cheollik', 'firesuit', 'combatcoat', 'hauberk', 'platecoat', 'prajioud', 'gloves', 'ropewrap', 'boxmitt', 'shield']; /* 297차 쁘라찌앗: 소매 위에 */ // 236차 서울 수문장 철릭 // 40차: 긴 겉옷은 바지·신 위에, 장갑 아래에
const ARMOR_COLOR: Record<string, string> = { oddshoe: '#17151a', mongkol: '#b8242c#f0c63c', prajioud: '#b8242c#f0c63c', boxmitt: '#b8262a#ece8de#7a1418', ropewrap: '#d8c39a#efe2c2#8a7048', cheollik: '#b8262a#ece8de#161618', jeonrip: '#34343a#eef0f2#c8242e', ghutra: '#f4f2ec#f4f2ec#141414', shayla: '#16161a#16161a#26262c', crown: '#6a0c1c', feathercap: '#2a2a36#e8e4d8', skirt: '#e6dcc4#9a2a30', greathelm: '#c83a1e', hornhelm: '#d8ccb0', skullhelm: '#d8ccb0', maskhelm: '#f2eee6', cap: '#2a3a5a', visor: '#f2f0ea', ngob: '#c8a868', paja: '#dcc48e#dcc48e#3a2a1e', mask: '#262322', helmet: '#b0302a', jacket: '#4a5236', vest: '#3a3f46', gloves: '#d8cfb4', workpants: '#4a4536', shinguard: '#2b2f36', boots: '#3a2a1a', shield: '#7a4a2a', trench: '#8a6a44', firesuit: '#b8954a', combatcoat: '#4e5638', hauberk: '#5a1a16', platecoat: '#3a2a5a' };
const LONG_COATS = new Set(['trench', 'cheollik', 'firesuit', 'combatcoat', 'hauberk', 'platecoat']);
/** 44차 멋있는 투구 넷 (통투구 · 뿔투구 · 해골 투구 · 5층 도자기 얼굴 투구) — 머리카락 위, 보통 체형 하나로 */
const HELMS = ['greathelm', 'hornhelm', 'skullhelm', 'maskhelm', 'crown', 'feathercap', 'mongkol']; /* 297차 몽콘 */ // 79차: 12층 잃어버린 왕관 · 11층 깃털 모자
const PER_BUILD = new Set(['jacket', 'vest', 'workpants', 'skirt', 'trench', 'firesuit', 'combatcoat', 'hauberk', 'platecoat']); // 236차 철릭은 보통 체형 하나 (수문장은 보통 체형으로만)
const COSTUMES = new Set(['raincoat', 'patient', 'parrot', 'robber']); // 강도: 복면이 머리를 덮는다
/** 맨손 몸(u: 주먹질 장면)까지 구운 차림. 강도는 늘 무기를 들어 무기 자세(m) 몸만 있다 */
const COSTUME_BARE = new Set(['raincoat', 'patient', 'parrot']);

/** 동작 속도 (초당 장면 수)와 맞히는 장면 */
export const ANIM_FPS: Record<Anim, number> = { idle: 1, walk: 9, hit: 16, fall: 11, punch: 22, swing: 19, shoot: 16, shoot2: 16, bow: 13, heavy: 15, sit: 1, lotus: 1, idle2: 1, walk2: 9, stab: 20, gest: 6, kick: 14, ledge: 1, doze: 1, sdoze: 1, sleep: 1, bench: 1, rest: 1, situp: 1 };
export const IMPACT: Partial<Record<Anim, number>> = { punch: 2, swing: 3, shoot: 1, shoot2: 1, bow: 3, heavy: 3, stab: 2, kick: 2 };
/** 39차: 찌르는 무기 (단검 · 식칼 · 레이피어) — 휘두르지 않고 찌른다 */
export const STABBERS = new Set(['dagger', 'knife', 'rapier', 'hoekal']);

/** 칸 좌표로 움직이는 방향(di, dj) → 바라보는 쪽.
 *  +i = 화면 오른쪽 아래(se), +i+j = 아래(s), +j = 왼쪽 아래(sw), -i+j = 왼쪽(w) … (칸 각도 45°마다 한 방향)
 *  eight = false 이면 대각선 넷만 (공격처럼 대각선으로만 구운 동작)
 *  앞 방향과 크게 다르지 않으면 그대로 둬서 지그재그 길에서 몸이 떨리지 않게 한다 */
const D8: Dir[] = ['se', 's', 'sw', 'w', 'nw', 'n', 'ne', 'e'];
const D4: Dir[] = ['se', 'sw', 'nw', 'ne'];
/** hold: 경계를 이만큼(라디안) 넘어야 방향을 바꾼다 — 걸을 때 깜빡임 막기. 60차 후속: 싸울 때는 거의 0 (대각선 아래 상대를 남쪽을 보고 치던 것) */
export function dirFromTile(di: number, dj: number, prev: Dir, eight = true, hold = 0.14): Dir {
  if (Math.abs(di) < 1e-3 && Math.abs(dj) < 1e-3) return prev;
  const a = Math.atan2(dj, di);
  const list = eight ? D8 : D4, step = (Math.PI * 2) / list.length;
  const pi = list.indexOf(prev);
  if (pi >= 0) {
    const d = Math.abs(((a - pi * step) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI);
    if (d < step / 2 + hold) return prev;
  }
  return list[((Math.round(a / step) % list.length) + list.length) % list.length];
}

// ───────────────────────── 층 읽기 ─────────────────────────
interface Layer { w: number; /** 점마다 구역(위 4비트) · 밝기(아래 4비트) 하나 — 320차: 네 칸짜리 색 그대로 들고 있던 것 (한 장에 2.8~6.6MB → 0.8~1.9MB) */ v: Uint8Array; /** 비치지 않는 점 (여덟 점이 한 칸) */ on: Uint8Array; meta: Record<string, number[] | null>; /** 이 층의 픽셀 밀도 (_px, 없으면 1) */ lp: number }
/**
 * 181차 동그란 눈: 구운 얼굴의 눈은 2배 그림에서 한 점, 3배 그림에서 가로 두 점(정면) · 세로 두 점(비스듬히)이라 가늘고 작았다.
 * 불러올 때 눈 한 쪽을 2×2로 키운다 (곁의 살갗 점만 눈으로 — 몸의 테두리는 그대로). 정면은 바깥쪽 · 아래로, 비스듬히 보이면 얼굴 안쪽으로.
 * 2 = 위 한 점에 작은 눈빛(흰 점)까지. 기본은 3배 그림(휴대폰 · 고해상도)만 눈빛까지 — 2배 그림은 눈빛이 회색 점처럼 흐려져 동그란 눈만.
 * 시험: ?eyes=0 (예전 눈) · ?eyes=1 (동그란 눈) · ?eyes=2 (눈빛까지)
 */
const EYES_MODE: number = (() => { try { const v = new URLSearchParams(location.search).get('eyes'); return v === null ? 0 : v === 'auto' ? -1 : Math.max(0, Math.min(2, Number(v) || 0)); } catch { return 0; } })(); // 182차: 보류 — 기본은 예전 눈 (?eyes=auto · 1 · 2 로만 시험)
const EYES_ROUND = EYES_MODE !== 0;
/** 사람 · 얼굴을 다듬은 NPC(두 글자) · 권속 서큐버스 · 아큐버스의 몸 (괴물의 눈은 그대로) */
const EYE_BODY = /^b-(?:[mf]\d|c|[a-z]{2}|[a-z]\d|q|qr|j|i)-/;
function roundEyes(L: { w: number; px: Uint8ClampedArray; meta: Layer['meta']; lp: number }) {
  const { px, w: W, meta } = L;
  const at = (x: number, y: number) => (y * W + x) * 4;
  const reg = (x: number, y: number) => (px[at(x, y) + 3] > 0 ? px[at(x, y)] >> 4 : -1);
  for (const name in meta) {
    const r = meta[name]; if (!r) continue;
    const [fx, fy, fw, fh] = r;
    const inR = (x: number, y: number) => x >= fx && y >= fy && x < fx + fw && y < fy + fh;
    const eyes: [number, number][] = [];
    for (let y = fy; y < fy + Math.min(fh, 60 * L.lp); y++) for (let x = fx; x < fx + fw; x++) if (reg(x, y) === 6) eyes.push([x, y]);
    if (!eyes.length || eyes.length > 6) continue; // 눈이 없거나(뒷모습) 눈 구역이 큰 몸은 건드리지 않는다
    // 이어진 점끼리 한 눈
    const comps: [number, number][][] = [], seen = new Set<number>();
    for (const e of eyes) {
      const k0 = e[1] * W + e[0]; if (seen.has(k0)) continue;
      const c: [number, number][] = [], st = [e]; seen.add(k0);
      while (st.length) { const [x, y] = st.pop()!; c.push([x, y]); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, nk = ny * W + nx; if (!seen.has(nk) && inR(nx, ny) && reg(nx, ny) === 6) { seen.add(nk); st.push([nx, ny]); } } }
      comps.push(c);
    }
    if (comps.some((c) => c.length > 2)) continue;
    const skin = (x: number, y: number) => inR(x, y) && reg(x, y) === 1;
    const paint = (x: number, y: number, from: [number, number], dim = 0) => { const i = at(x, y), j = at(from[0], from[1]); const lv = Math.max(0, (px[j] & 15) - dim); px[i] = px[i + 1] = px[i + 2] = 6 * 16 + lv; };
    for (const c of comps) {
      const cx = c.reduce((a, q) => a + q[0], 0) / c.length;
      const other = comps.find((o) => o !== c);
      const ox = other ? other.reduce((a, q) => a + q[0], 0) / other.length : null;
      const x0 = Math.min(...c.map((q) => q[0])), x1 = Math.max(...c.map((q) => q[0])), y0 = Math.min(...c.map((q) => q[1])), y1 = Math.max(...c.map((q) => q[1]));
      // 가로로 늘릴 쪽: 다른 눈과 멀어지는 쪽(정면) · 살갗이 이어지는 쪽 (비스듬히 — 얼굴 가장자리 밖으로 나가지 않게)
      let dx = 0;
      if (x1 === x0) {
        const away = ox === null ? 0 : cx < ox ? -1 : 1;
        const okL = skin(x0 - 1, y0) && skin(x0 - 1, y1), okR = skin(x0 + 1, y0) && skin(x0 + 1, y1);
        dx = away && (away < 0 ? okL : okR) ? away : okR && !okL ? 1 : okL && !okR ? -1 : okR ? 1 : 0;
        if (y1 > y0 && (reg(x0 - 1, y0) === -1 || reg(x0 + 1, y0) === -1)) dx = okL && reg(x0 + 1, y0) === -1 ? -1 : okR && reg(x0 - 1, y0) === -1 ? 1 : dx; // 실루엣 끝의 눈은 안쪽으로
      }
      const add: [number, number][] = [];
      if (dx) for (let y = y0; y <= y1; y++) add.push([x0 + dx, y]);
      const xs0 = Math.min(x0, x0 + dx), xs1 = Math.max(x1, x0 + dx);
      if (y1 === y0) { const dy = skin(xs0, y0 + 1) || skin(xs1, y0 + 1) ? 1 : skin(xs0, y0 - 1) ? -1 : 0; if (dy) for (let x = xs0; x <= xs1; x++) add.push([x, y0 + dy]); }
      for (const [x, y] of add) if (skin(x, y)) paint(x, y, c[0], y > y0 ? 1 : 0);
      if (EYES_MODE === 2 || (EYES_MODE === -1 && L.lp >= 3)) { const hx = xs0, hy = Math.min(y0, ...add.map((q) => q[1])); const i = at(hx, hy); if (reg(hx, hy) === 6) { px[i] = px[i + 1] = px[i + 2] = 11 * 16 + 11; } } // 눈빛 (흰 점 — 왼쪽 위)
    }
  }
}
/**
 * 320차: 불러온 몸 · 옷 · 머리 · 무기 조각은 창을 닫을 때까지 하나도 놓지 않았다 — 옷차림이 가장 다양한 바바오요에서 건물을 드나들수록 쌓여
 * 휴대폰에서 창이 저절로 다시 열릴 만큼 커졌다. 점 하나를 네 칸 대신 한 칸(과 1비트)에 담고, 합이 LAYER_CAP을 넘으면 오래 안 쓴 것부터 놓아준다 (다시 필요하면 브라우저에 받아 둔 그림을 푼다)
 */
const LAYER_CAP = 96e6;
const layers = new Map<string, Promise<Layer | null>>(), layerSize = new Map<string, number>();
let layerSum = 0;
function layerKeep(id: string, L: Layer) {
  const n = L.v.byteLength + L.on.byteLength; layerSize.set(id, n); layerSum += n;
  for (const k of layers.keys()) { if (layerSum <= LAYER_CAP) break; const s = layerSize.get(k); if (s === undefined || k === id) continue; layers.delete(k); layerSize.delete(k); layerSum -= s; }
}
function pack(px: Uint8ClampedArray): [Uint8Array, Uint8Array] {
  const n = px.length >> 2, v = new Uint8Array(n), on = new Uint8Array((n + 7) >> 3);
  for (let i = 0, j = 0; i < n; i++, j += 4) if (px[j + 3] >= 128) { v[i] = px[j]; on[i >> 3] |= 1 << (i & 7); }
  return [v, on];
}
function loadLayer(key: string, dir = 'sprites'): Promise<Layer | null> {
  const id = dir + '/' + key;
  let p = layers.get(id);
  if (p) { layers.delete(id); layers.set(id, p); } // 방금 쓴 것은 맨 뒤로
  if (!p) {
    p = (async () => {
      try {
        const [ju, pu] = await Promise.all([artUrl(`${dir}/${key}.json`), artUrl(`${dir}/${key}.png`)]); // 42차: 그림 캐시를 앱과 떼어 놓는다 (지문을 붙여 받는다)
        const [meta, img] = await Promise.all([
          fetch(ju).then((r) => (r.ok ? r.json() : null)),
          new Promise<HTMLImageElement>((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = pu; }),
        ]);
        if (!meta) return null;
        const lp = Math.max(1, (meta._px as number[] | undefined)?.[0] ?? 1);
        delete meta._px;
        const c = document.createElement('canvas');
        c.width = img.width; c.height = img.height;
        const g = c.getContext('2d', { willReadFrequently: true })!;
        g.drawImage(img, 0, 0);
        const raw = { w: img.width, px: g.getImageData(0, 0, img.width, img.height).data, meta, lp };
        if (EYES_ROUND && EYE_BODY.test(key)) roundEyes(raw); // 181차: 사람 얼굴의 눈을 조금 동그랗게 (구운 그림은 그대로 — 불러올 때 고친다)
        c.width = c.height = 0; // 320차: 풀 때 쓴 캔버스는 바로 놓는다
        const [v, on] = pack(raw.px), L: Layer = { w: raw.w, v, on, meta, lp };
        layerKeep(id, L);
        return L;
      } catch {
        return null;
      }
    })();
    layers.set(id, p);
  }
  return p;
}

// ───────────────────────── 색 ─────────────────────────
const FIXED: Record<number, string> = { 6: '#1a1210', 7: '#b49c74', 8: '#c9a53c', 9: '#a3b7c6', 10: '#eeebe2', 11: '#efede4', 12: '#efc63a', 13: '#c49a66', 14: '#a9b2bb', 15: '#2a2624' };
function hex(h: string): [number, number, number] { return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as [number, number, number]; }
/** 구역 색 하나 → 16단계 음영 (그늘은 살짝 푸르게, 밝은 곳은 희게) */
function ramp(h: string): Uint8ClampedArray {
  const c = hex(h);
  const out = new Uint8ClampedArray(16 * 3);
  const cool = [0.82, 0.86, 1.1];
  for (let lv = 0; lv < 16; lv++) {
    const f = lv / 11;
    for (let k = 0; k < 3; k++) {
      let v: number;
      if (f <= 1) {
        const g = Math.pow(f, 1.6);
        v = c[k] * g;
        v = v * (1 - (1 - g) * 0.5) + v * cool[k] * (1 - g) * 0.5;
      } else v = c[k] + (1 - c[k]) * (f - 1) * 1.4;
      out[lv * 3 + k] = Math.round(Math.max(0, Math.min(1, v)) * 255);
    }
  }
  return out;
}
const sstep = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** 214차 공단(레오타드): 그늘은 더 깊고, 빛 받는 곳에 분홍빛 도는 날카로운 윤이 선다 */
function satinRamp(h: string): Uint8ClampedArray {
  const c = hex(h), out = new Uint8ClampedArray(48);
  const hl = [Math.min(1, c[0] * 1.35 + 0.46), Math.min(1, c[1] * 1.2 + 0.24), Math.min(1, c[2] * 1.2 + 0.25)];
  const cool = [0.8, 0.84, 1.12];
  for (let lv = 0; lv < 16; lv++) {
    const f = lv / 11, g = Math.pow(Math.min(f, 1.2), 2.1), sh = sstep(0.8, 1.36, f) * 0.55;
    for (let k = 0; k < 3; k++) {
      let v = c[k] * g;
      if (f < 1) v = v * (1 - (1 - f) * 0.45) + v * cool[k] * (1 - f) * 0.45;
      v += (hl[k] - v) * sh;
      out[lv * 3 + k] = Math.round(Math.max(0, Math.min(1, v)) * 255);
    }
  }
  return out;
}
/** 214차 비치는 스타킹: 가장자리 · 그늘은 검고, 빛을 받아 천이 얇게 펴진 곳으로 살빛이 비친다 (끝에 아주 엷은 윤) */
function sheerRamp(h: string, skin: string): Uint8ClampedArray {
  const a = ramp(h), b = ramp(skin), out = new Uint8ClampedArray(48);
  for (let lv = 0; lv < 16; lv++) {
    const f = lv / 11, t = 0.04 + 0.2 * sstep(0.35, 1.1, f), gl = sstep(1.0, 1.36, f) * 0.12;
    for (let k = 0; k < 3; k++) {
      const v = a[lv * 3 + k] + (b[lv * 3 + k] - a[lv * 3 + k]) * t;
      out[lv * 3 + k] = Math.round(v + (255 - v) * gl);
    }
  }
  return out;
}
function palette(look: Look): Uint8ClampedArray[] {
  const o = look.outfit ?? 'casual';
  const shoe = o === 'raincoat' ? '#2d342e' : o === 'patient' ? '#d6d2c8' : o === 'apron' ? '#3a2418' : o === 'parrot' ? '#8f7f70' : o === 'leotard' ? '#141016' : '#3a332e';
  const cols: Record<number, string> = {
    ...FIXED,
    1: SKIN_COLORS[look.skin] ?? SKIN_COLORS[0],
    2: HAIR_COLORS[look.hairColor] ?? HAIR_COLORS[0],
    3: o === 'apron' ? '#e6e1d6' : TOP_COLORS[look.top] ?? TOP_COLORS[0],
    4: o === 'apron' ? '#3a2f28' : BOTTOM_COLORS[look.bottom] ?? BOTTOM_COLORS[0],
    5: shoe,
    // 몇 구역만 정해 준 모습(취객의 붉은 얼굴, 천국의 흰 옷 등)은 나머지를 기본색으로 채운다
    ...(look.cols ?? {}),
  };
  const pal: Uint8ClampedArray[] = [], fab = look.fabric;
  for (let k = 0; k < 16; k++) pal.push(fab?.[k] === 'satin' ? satinRamp(cols[k] ?? '#ff00ff') : fab?.[k] === 'sheer' ? sheerRamp(cols[k] ?? '#ff00ff', cols[1]) : ramp(cols[k] ?? '#ff00ff')); // 214차 공단 · 비치는 천
  return pal;
}

// ───────────────────────── 어떤 층을 쓰나 ─────────────────────────
export function layerKeys(look: Look, weapon: string | null, armorIn0: string[] = []): { base: string; hair: string | null; weapon: string | null; armor: { key: string; piece: string; tint?: string }[]; mode: Mode; two?: boolean; stab?: boolean; wtint?: string } {
  // 45차: 'wtint#쇠빛#나무빛' — 무기의 빛 (방어구 목록에 실려 온다)
  if (weapon === 'matchlock') { weapon = 'rifle'; if (!armorIn0.some((a) => a.startsWith('wtint#'))) armorIn0 = [...armorIn0, 'wtint#4a4448#6a3a22']; } // 343차 화승총: 긴 총 자세 · 거무스름한 총열 · 붉은 나무 개머리
  if (weapon === 'hoekal') { weapon = 'knife'; if (!armorIn0.some((a) => a.startsWith('wtint#'))) armorIn0 = [...armorIn0, 'wtint#eef4f8#d8b888']; } // 328차 회칼: 식칼 자세 · 흰 날 · 나무 자루
  const wt = armorIn0.find((a) => a.startsWith('wtint#'));
  const armorIn = wt ? armorIn0.filter((a) => a !== wt) : armorIn0;
  const r0 = layerKeys0(look, weapon, armorIn);
  return wt && r0.weapon ? { ...r0, wtint: wt.slice(5) } : r0;
}
function layerKeys0(look: Look, weapon: string | null, armorIn: string[] = []): { base: string; hair: string | null; weapon: string | null; armor: { key: string; piece: string; tint?: string }[]; mode: Mode; two?: boolean; stab?: boolean; wtint?: string } {
  // 40차: '그림#색' — 천 색이 있는 겉옷
  const tints = new Map<string, string>();
  const armor = armorIn.map((a) => { const i = a.indexOf('#'); if (i < 0) return a; tints.set(a.slice(0, i), a.slice(i)); return a.slice(0, i); });
  const o = look.outfit ?? 'casual';
  // 대식자: 사람 모습 / 변신한 모습 (머리카락·방어구 없음, 늘 큰 바늘)
  // 290차: 총을 든 대식자(81차)는 총 든 자세의 몸 + 권총 — 예전엔 언제나 큰 바늘 층이라, 총을 쏘는데(빠른 난사) 바늘을 칼처럼 휘둘렀다
  if ((o as string) === 'suturer' && weapon === 'pistol') return { base: 'b-m1-suturer-g', hair: null, weapon: 'w-m-pistol', armor: [] as { key: string; piece: string }[], mode: 'g' as Mode };
  if ((o as string) === 'suturer') return { base: 'b-m1-suturer-m', hair: null, weapon: 'w-m-needle', armor: [] as { key: string; piece: string }[], mode: 'm' as Mode };
  if ((o as string) === 'stitched') return { base: 'b-x-stitched-m', hair: null, weapon: 'w-x-needle', armor: [] as { key: string; piece: string }[], mode: 'm' as Mode };
  // 지옥 괴물: 망자(맨손) · 프렛(맨손) · 야크(몽둥이)
  // 무기를 든 괴물은 무기 자세(m)의 몸 + 그 몸에 맞춘 무기 층 (지옥 무기는 사람 무기와 따로)
  if (o === 'ash' || o === 'pret' || o === 'bones') {
    const mk = o === 'ash' ? 'a' : o === 'pret' ? 'p' : 's';
    return { base: `b-${mk}-${o}-${weapon ? 'm' : 'u'}`, hair: null, weapon: weapon ? `w-${mk}-${weapon}` : null, armor: [] as { key: string; piece: string }[], mode: (weapon ? 'm' : 'u') as Mode };
  }
  // 49차 수쿰빗 필드 보스 전용 몸: 마피아 두목(권총을 쥔 자세 · 총은 그 몸에 맞춰 구운 층) · 방콕의 대식자(맨손 갈고리)
  if ((o as string) === 'mafiaboss') return { base: 'b-mb-mafiaboss-g', hair: null, weapon: weapon ? 'w-mb-pistol' : null, armor: [] as { key: string; piece: string }[], mode: 'g' as Mode };
  if ((o as string) === 'bkkeater') return { base: 'b-be-bkkeater-u', hair: null, weapon: null, armor: [] as { key: string; piece: string }[], mode: 'u' as Mode };
  // 128차 홍콩 부두: 로팅(물고기 인간 · 필드 보스) · 괴이한 싱시(사자탈) — 맨손 싸움 / 천국의 왕자 (서기 · 걷기 · 섬 끝에 걸터앉기)
  if ((o as string) === 'loting') return { base: 'b-lt-loting-u', hair: null, weapon: null, armor: [] as { key: string; piece: string }[], mode: 'u' as Mode };
  if ((o as string) === 'singsi') return { base: 'b-sg-singsi-u', hair: null, weapon: null, armor: [] as { key: string; piece: string }[], mode: 'u' as Mode };
  if ((o as string) === 'prince') return { base: 'b-wp-prince-w', hair: null, weapon: null, armor: [] as { key: string; piece: string }[], mode: 'w' as Mode };
  const m16 = MON16[o as string];
  if (m16) {
    const [mk, body, md] = m16;
    return { base: `b-${mk}-${body}-${md}`, hair: null, weapon: md === 'm' && weapon ? `w-${mk}-${weapon}` : null, armor: [] as { key: string; piece: string }[], mode: md, two: false };
  }
  if (o === 'serane') return { base: 'b-r-serane-u', hair: null, weapon: null, armor: [] as { key: string; piece: string }[], mode: 'u' as Mode };
  if (o === 'talus') return { base: 'b-t-talus-g', hair: null, weapon: 'w-t-shotgun', armor: [] as { key: string; piece: string }[], mode: 'g' as Mode };
  if (o === 'besk') return { base: 'b-k-besk-m', hair: null, weapon: 'w-k-ledger', armor: [] as { key: string; piece: string }[], mode: 'm' as Mode };
  // 37차 서큐버스(검은 레이스 · 진홍 치마 · 감긴 뿔) · 아큐버스(흰 드레스 · 금실 · 머리 위 고리): 서기·걷기만, 8방향 (박쥐/깃털 날개 · 꼬리는 게임이 붙인다)
  // 39차 주요 인물 전용 몸: 미스 황(황혼 · 황색날개도) · 천사(칼은 천사 몸에 맞춰 구운 것, 다른 무기는 들지 않는다)
  if (o === 'misshwang') return { base: 'b-hw-misshwang-w', hair: null, weapon: null, armor: [] as { key: string; piece: string }[], mode: 'w' as Mode };
  if (o === 'angelk') { const mk = look.sex === 'f' ? 'af' : 'an', wp = weapon === 'sword' ? 'sword' : null; return { base: `b-${mk}-angelk-${wp ? 'm' : 'u'}`, hair: null, weapon: wp ? `w-${mk}-${wp}` : null, armor: [] as { key: string; piece: string }[], mode: (wp ? 'm' : 'u') as Mode }; }
  // 42차: 지옥으로 데려가는 이들(판초 악마 · 저승사자) · 유내 세 시절 (서기·걷기 · 유내는 앉기도)
  const D42: Record<string, string> = { ponchod: 'b-pd-ponchod-w', reaper: 'b-jr-reaper-w', yunae1: 'b-y1-yunae1-w', yunae2: 'b-y2-yunae2-w', yunae3: 'b-y3-yunae3-w', pashar: 'b-ps-pashar-w', luen: 'b-lu-luen-w', grandpa: 'b-gp-grandpa-w', bulda: 'b-bd-bulda-w',
    yellowwing: 'b-yw-yellowwing-w', maskgirl: 'b-mg-maskgirl-w', kaldrek: 'b-kd-kaldrek-w', obolo: 'b-ob-obolo-w', noeul: 'b-no-noeul-w', mari: 'b-mr-mari-w', goatkingw: 'b-gw-goatkingw-w', grete: 'b-gr-grete-w', clavis: 'b-cv-clavis-w', firefly: 'b-ff-firefly-w', luka: 'b-lk-luka-w', tempo: 'b-tp-tempo-w', mollo: 'b-ml-mollo-w', demonmerchant: 'b-dv-demonmerchant-w', nameless: 'b-nm-nameless-w', regal: 'b-rg-regal-w', starcounter: 'b-sc-starcounter-w', parlo: 'b-pl-parlo-w', chansaem: 'b-cn-chansaem-w', imado: 'b-id-imado-w' }; // 216차 15층 밀수꾼 이마도 // 206차 물소리꾼 찬샘 // 109차 파를로 (베이지 정장 · 곱슬머리 · 콧수염 · 담배) // 60차 반딧불이 · 루카 · 템포 // 59차 그레테 · 열쇠공 클라비스 // 43차 · 48차 걷는 염소대왕
  if (o === 'noeul' && weapon) return { base: 'b-no-noeul-m', hair: null, weapon: null, armor: [] as { key: string; piece: string }[], mode: 'm' as Mode }; // 45차: 지옥 정벌에서 함께 싸우는 노을 (장검은 몸에 붙어 있다)
  if (D42[o as string]) return { base: D42[o as string], hair: null, weapon: null, armor: [] as { key: string; piece: string }[], mode: 'w' as Mode };
  // 174차 깃털 용병: 무기를 든 서큐버스 셋은 무기 자세(m)의 몸 + 그 몸에 맞춰 구운 무기 층 (관문 = 장창을 두 손으로 · 내려찍기 · 배급 = 가는 가죽 채찍 · 아큐버스 = 장검)
  if (o === 'succubus' && weapon === 'spear') return { base: 'b-q-succubus-m', hair: null, weapon: 'w-q-spear', armor: [] as { key: string; piece: string }[], mode: 'm' as Mode, two: true };
  if (o === 'rsuccubus' && weapon === 'whip') return { base: 'b-qr-rsuccubus-m', hair: null, weapon: 'w-qr-lash', armor: [] as { key: string; piece: string }[], mode: 'm' as Mode };
  // 311차 바바오요: 카차리의 여인(맨손 · 손에 쥔 권총은 몸에 함께 구웠다 — 14번 색이 금 · 은) · 장의사 로메로(삽)
  if (o === 'dama') return { base: 'b-cd-dama-u', hair: null, weapon: null, armor: [] as { key: string; piece: string }[], mode: 'u' as Mode };
  if (o === 'damagun') return { base: 'b-cd-damagun-g', hair: null, weapon: null, armor: [] as { key: string; piece: string }[], mode: 'g' as Mode };
  if (o === 'romero') return { base: 'b-rz-romero-m', hair: null, weapon: weapon ? 'w-rz-shovel' : null, armor: [] as { key: string; piece: string }[], mode: 'm' as Mode, two: weapon ? true : undefined };
  if (o === 'magwi') return { base: 'b-ma-magwi-g', hair: null, weapon: weapon ? 'w-ma-bow' : null, armor: [] as { key: string; piece: string }[], mode: 'g' as Mode }; // 228차 천궁대 궁수 천사 마귀: 전용 몸(상아 판금 · 겹 치마 · 올림머리 · 고리) — 늘 활을 든다 (당기는 장면까지)
  if (o === 'accubus' && weapon === 'sword' && look.sex !== 'm') return { base: 'b-j-accubus-m', hair: null, weapon: 'w-j-sword', armor: [] as { key: string; piece: string }[], mode: 'm' as Mode };
  if (o === 'succubus') return { base: 'b-q-succubus-w', hair: null, weapon: null, armor: [] as { key: string; piece: string }[], mode: 'w' as Mode };
  if (o === 'rsuccubus') return { base: 'b-qr-rsuccubus-w', hair: null, weapon: null, armor: [] as { key: string; piece: string }[], mode: 'w' as Mode }; // 170차 배급 서큐버스 (13층 아래) · 174차 겉옷을 걷고 미니스커트
  if (o === 'accubus') return { base: `b-${look.sex === 'm' ? 'i' : 'j'}-accubus-w`, hair: null, weapon: null, armor: [] as { key: string; piece: string }[], mode: 'w' as Mode };
  if (o === 'swim') return { base: `b-${look.sex}1-swim-w`, hair: `h-${look.sex}-${HAIR_STYLES[look.hair] ?? 'short'}`, weapon: null, armor: [] as { key: string; piece: string }[], mode: 'w' as Mode }; // 53차 천국 수영장: 비키니 · 수영 반바지 (서기·걷기)
  if (o === 'cockatoo') return { base: 'b-b-cockatoo-u', hair: null, weapon: null, armor: [] as { key: string; piece: string }[], mode: 'u' as Mode };
  // 휴식 마을 경비병: 재문지기(뼈 곤봉) · 빈그릇귀(맨손·사발) · 봉랍귀(인장 지팡이)
  if (o === 'warden1') return { base: 'b-g-warden1-m', hair: null, weapon: 'w-g-knocker', armor: [] as { key: string; piece: string }[], mode: 'm' as Mode };
  if (o === 'warden2') return { base: 'b-o-warden2-u', hair: null, weapon: null, armor: [] as { key: string; piece: string }[], mode: 'u' as Mode };
  if (o === 'warden3') return { base: 'b-w-warden3-m', hair: null, weapon: 'w-w-sealstaff', armor: [] as { key: string; piece: string }[], mode: 'm' as Mode };
  if (o === 'warden4') return { base: 'b-w4-anvilward-m', hair: null, weapon: 'w-w4-sledge', armor: [] as { key: string; piece: string }[], mode: 'm' as Mode }; // 44차 4층 쇠모루지기
  if (o === 'warden5') return { base: 'b-w5-maskward-m', hair: null, weapon: 'w-w5-spear', armor: [] as { key: string; piece: string }[], mode: 'm' as Mode }; // 44차 5층 가면파수꾼
  if (o === 'ovenward') return { base: 'b-ov-ovenward-m', hair: null, weapon: 'w-ov-ovensledge', armor: [] as { key: string; piece: string }[], mode: 'm' as Mode }; // 152차 14층 화덕지기 (둥근 쇠 화덕 투구 · 앞치마 · 화덕 문짝 견갑 · 땔나무 다발 · 화덕 쇠망치)
  if (o === 'alleyward') return { base: 'b-aw-alleyward-m', hair: null, weapon: 'w-aw-spear', armor: [] as { key: string; piece: string }[], mode: 'm' as Mode }; // 331차 16층 골목 야경꾼
  if (o === 'wellward') return { base: 'b-wd-wellward-m', hair: null, weapon: 'w-wd-wellspear', armor: [] as { key: string; piece: string }[], mode: 'm' as Mode }; // 207차 15층 경비병 두레지기 (밑 빠진 두레박 투구 · 갈고리 장창)
  if (o === 'yak') return { base: 'b-y-yak-m', hair: null, weapon: weapon === null ? null : `w-y-${weapon ?? 'club'}`, armor: [] as { key: string; piece: string }[], mode: 'm' as Mode };
  const child = !!look.child;
  const GUNS = ['pistol', 'bow', 'flamer', 'rifle', 'smg'];
  const w = child ? null : weapon && (MELEE.includes(weapon) || TWO.has(weapon) || GUNS.includes(weapon)) ? weapon : null;
  let mode: Mode = w && GUNS.includes(w) ? 'g' : w ? 'm' : 'u'; // 권총·활·화염방사기·저격총은 쏘는 자세
  const sex = look.sex;
  const build = Math.max(0, Math.min(2, look.build ?? 1));
  // 우비·환자복·앵무새 옷 차림이라도 몸 방어구(재킷·조끼·작업 바지)를 입으면 그 옷 대신 방어구가 보인다
  const costume = COSTUMES.has(o) && !(!child && armor.some((p) => PER_BUILD.has(p)));
  let base: string;
  if (child && look.kid) { base = 'b-kc-casual-w'; mode = 'w'; } // 200차 어린 아이
  else if (child) { base = 'b-c-casual-w'; mode = 'w'; }
  else if (o === 'apron' && sex === 'f' && !w) { base = 'b-f1-apron-w'; mode = 'w'; }
  else if (o === 'mafia') { if (mode === 'u') mode = 'm'; base = `b-${sex}1-mafia-${mode}`; } // 마피아 정장 (머리카락은 보인다)
  // 맨손이면 맨손 몸을 써야 주먹질 장면이 있다 (무기 자세 몸에는 휘두르기만 있어 공격 동작이 비었다)
  else if (costume) base = `b-${sex}1-${o}-${mode === 'u' && !COSTUME_BARE.has(o) ? 'm' : mode}`;
  else if (o === 'leotard' && sex === 'f') base = `b-f${build}-leotard-${mode}`; // 214차 서큐버스의 레오타드 (여자 몸만 · 체형마다 · 머리카락은 보인다)
  else if (o === 'casualL' || o === 'padding') base = `b-${sex}${build}-${o}-${mode}`; // 39차 서울 봄·가을 긴소매 · 겨울 롱패딩 (머리카락은 보인다)
  else if (o === 'casualS' || o === 'casualM') base = `b-${sex}1-${o === 'casualM' && sex !== 'f' ? 'casualS' : o}-${mode}`; // 115차 홍콩 여름: 반팔 · 반바지 / 미니스커트 (체형 1 하나)
  else base = `b-${sex}${build}-casual-${mode}`;
  const style = HAIR_STYLES[look.hair] ?? 'short';
  const hair = costume || armor.includes('ghutra') || armor.includes('shayla') ? null : child ? `h-${look.kid ? 'kc' : 'c'}-${style}` : `h-${sex}-${style}`;
  const arm: { key: string; piece: string; tint?: string }[] = [];
  if (mode !== 'w') {
    const ab = costume ? 1 : build;
    for (const piece of [...ARMOR_ORDER, 'mask', 'helmet', ...HELMS, 'cap', 'visor', 'ngob', 'paja', 'ghutra', 'shayla', 'jeonrip']) { // 236차 서울 수문장 전립 // 230차 두바이 머릿수건 (구트라 · 샤일라 — 머리카락을 덮는다) // 25차: 검은 마스크 (헬멧 자리) · 43차 시민 모자 (서울 야구모자·아주머니 선캡 · 방콕 농 모자)
      if (!armor.includes(piece)) continue;
      if (piece === 'mask' && o === 'parrot') continue;
      if (piece === 'skirt' && (costume || armor.some((p) => LONG_COATS.has(p)))) continue; // 79차: 긴 겉옷 · 한 벌 옷 밑에서는 치마가 보이지 않는다
      if ((piece === 'cap' || piece === 'visor' || piece === 'ngob' || piece === 'paja' || piece === 'ghutra' || piece === 'shayla' || piece === 'jeonrip') && (costume || armor.includes('helmet') || armor.includes('mask') || HELMS.some((h) => armor.includes(h)))) continue; // 43차: 모자는 맨머리에만
      if ((piece === 'helmet' || HELMS.includes(piece)) && costume && o !== 'patient') continue; // 우비 모자·앵무새 머리 위에는 헬멧을 씌우지 않는다
      if (piece === 'shield' && (mode === 'g' || (!!w && TWO.has(w)))) continue; // 20차: 권총·활·양손 무기와는 방패를 들지 않는다
      arm.push({ key: `a-${sex}${PER_BUILD.has(piece) ? ab : 1}-${piece}-${mode}`, piece, ...(tints.has(piece) ? { tint: tints.get(piece) } : {}) });
    }
  }
  return { base, hair, weapon: w ? `w-${sex}-${w}` : null, armor: arm, mode, two: !!w && TWO.has(w), stab: !!w && STABBERS.has(w) };
}

// ───────────────────────── 합치기 ─────────────────────────
/** 층을 합칠 때 키우는 배수: 화면 밀도(PX) ÷ 층 밀도 (2배 그림 사이에 1배 층이 섞여도 맞물린다) */
const up = (L: Layer, P = PX) => Math.max(1, Math.round(P / L.lp));
const sets = new Map<string, Promise<CharSet>>();
/** 253차: 지금 합치는 중인 벌 수 — 로딩 덮개는 다 합쳐질 때까지 기다린다 · 다 합친 그림은 (덮개 아래면) 바로 그래픽 칩에 올린다 */
let csBusy = 0;
const csWait: (() => void)[] = [];
let csUp: ((src: TextureSource) => void) | null = null;
export const csPending = () => csBusy;
export function setCsUpload(f: (src: TextureSource) => void) { csUp = f; }
/** 253차: 로딩 덮개 아래에서는 쉬어 가지 않고 한 번에 합친다 (쉬어 가는 틈 setTimeout이 절반을 놀리고 있었다 — 덮개가 길어지던 것) */
let csRush: () => boolean = () => false;
export function setCsRush(f: () => boolean) { csRush = f; }
export function csIdle(): Promise<void> { return csBusy ? new Promise((r) => csWait.push(r)) : Promise.resolve(); }
const MAX_SETS = 32; // 오래 안 쓴 것부터 놓아준다 (거리 사람은 계속 바뀐다 · 2배 그림은 한 벌에 약 3MB)
/**
 * 320차 그림 합치기의 줄: 거리에 나설 때마다 마흔 · 예순 벌을 한꺼번에 펼쳐 놓고 합치느라(한 벌 4~10MB) 느린 기기일수록 다 끝나기 전에 다음 것이 쌓였다.
 * 바로 보여야 하는 사람(prio)은 예전처럼 곧장, 나머지는 셋씩 차례로 — 조각은 미리 받아 두어 늦어지지 않는다. 기다리는 사이 떠난 사람(want가 거짓)의 것은 합치지 않는다
 */
const BUILD_MAX = 3;
/** 쉬어 가기: setTimeout은 되풀이하면 적어도 4ms씩 놀아 셋만 돌리면 느려진다 — 화면을 그릴 틈만 주고 곧장 이어 간다 */
let restCh: MessageChannel | null | undefined; const restQ: (() => void)[] = []; // 321차: 처음 쉴 때 만든다 (파일을 읽기만 해도 만들면 글 기록 도구가 끝나지 않는다)
const rest = () => new Promise<void>((r) => { if (restCh === undefined) { restCh = typeof MessageChannel === 'function' ? new MessageChannel() : null; if (restCh) restCh.port1.onmessage = () => restQ.shift()?.(); } if (!restCh) { setTimeout(r, 0); return; } restQ.push(r); restCh.port2.postMessage(0); });
/**
 * 320차 다 쓴 그림 놓아주기: 한 벌(4~10MB)은 자바스크립트 메모리가 아니라 그림 메모리(휴대전화의 GPU · 이미지 한 벌씩)에 올라간다. 보관함(MAX_SETS)에서 밀려나도
 * 그림 라이브러리가 1분 ~ 1분 반을 더 쥐고 있어, 건물을 몇 초마다 드나들면 스물 몇 벌씩 그대로 쌓였다 (바바오요 스물여섯 곳: 브라우저 전체 1.3GB → 3.2~3.5GB, 고친 뒤 2.3~2.6GB에서 멈춘다).
 * 보관함에서 밀려났고 8초 넘게 화면에 그려지지 않은 것은 곧장 내린다. 화면이 멈춘 동안(창을 내림)은 나이를 먹지 않는다 · 다시 보이면 라이브러리가 알아서 올린다
 */
const CS_IDLE = 8_000;
type LiveSource = TextureSource & { _gcLastUsed?: number; destroyed?: boolean };
/** 그림 → 다 합친 때 (아직 안 그려진 사람 것은 1분까지 기다려 준다) */
const made = new Map<LiveSource, number>(), srcOf = new Map<string, LiveSource>();
let sweepT = 0;
function csSweep() {
  let now = 0; const keep = new Set<LiveSource>();
  for (const id of [...srcOf.keys()]) if (sets.has(id)) keep.add(srcOf.get(id)!); else srcOf.delete(id);
  for (const s of made.keys()) now = Math.max(now, s._gcLastUsed ?? 0);
  for (const [s, born] of made) {
    if (keep.has(s) && !s.destroyed) continue;
    const at = s._gcLastUsed ?? -1;
    if (s.destroyed) { made.delete(s); continue; }
    if (at < 0) { if (now - born > 60_000) made.delete(s); continue; } // 이미 내려갔거나 아직 한 번도 올리지 않았다
    if (now - at > CS_IDLE) { made.delete(s); try { s.unload(); } catch { /* 무시 */ } }
  }
}
interface BuildWant { /** 비면 누군가 꼭 기다린다 */ wants: (() => boolean)[] | null; /** 줄에 서기 전에 '바로'가 왔다 */ rush?: boolean }
interface BuildJob { w: BuildWant; go: () => void; drop: () => void }
/** 그 그림을 기다리는 이들 (다 합치면 비운다) */
const buildWant = new WeakMap<Promise<CharSet>, BuildWant>();
const buildQ: BuildJob[] = [];
let buildN = 0;
function buildPump() {
  while (buildN < BUILD_MAX && buildQ.length) { const j = buildQ.shift()!; if (j.w.wants && !j.w.wants.some((w) => w())) { j.drop(); continue; } buildN++; j.go(); }
}
if (typeof window !== 'undefined' && import.meta.env.DEV) (globalThis as { __art?: () => unknown }).__art = () => ({ layers: layerSize.size, layerMB: Math.round(layerSum / 1e6), sets: sets.size, queue: buildQ.length, building: buildN, busy: csBusy, made: made.size, up: [...made.keys()].filter((s) => (s._gcLastUsed ?? -1) >= 0).length });
/** prio = 주인공·가게 주인처럼 바로 보여야 하는 사람 — 쉬어 가지 않고 한 번에 합친다 (31차: 3배 그림은 거리 사람들 뒤로 밀려 늦게 나타나던 것) · want = 아직 그 그림을 기다리는가 (320차) */
export function charSet(look: Look, weapon: string | null = null, armor: string[] = [], prio = false, want?: () => boolean, lite = false): Promise<CharSet> {
  const keys = layerKeys(look, weapon, armor);
  const id0 = JSON.stringify([keys, look.skin, look.hairColor, look.top, look.bottom, look.outfit ?? 'casual', look.cols ?? null, look.fabric ?? null]);
  if (lite && sets.has(id0)) lite = false; // 323차: 온전한 한 벌이 이미 있으면 그것을
  const id = lite ? id0 + '|lite' : id0;
  let p = sets.get(id);
  if (import.meta.env.DEV) { const st = ((globalThis as { __sets?: { hit: number; miss: number; size: number; keys: string[] } }).__sets ??= { hit: 0, miss: 0, size: 0, keys: [] }); if (p) st.hit++; else { st.miss++; st.keys.push((look.outfit ?? 'casual') + (weapon ? ':' + weapon : '')); } st.size = sets.size; }
  if (p) {
    sets.delete(id); sets.set(id, p);
    const bw = buildWant.get(p); // 아직 합치지 않았으면: 기다리는 이를 더하고 · 바로 보여야 하면 줄을 건너뛴다
    if (bw) { if (!want) bw.wants = null; else bw.wants?.push(want); const j = prio ? buildQ.findIndex((q) => q.w === bw) : -1; if (j >= 0) { const [q] = buildQ.splice(j, 1); buildN++; q.go(); } else if (prio) bw.rush = true; }
    return p;
  }
  const mine: BuildWant = { wants: want ? [want] : null };
  p = Promise.all([pxReady, set3Ready]).then(async () => {
    const all = [keys.base, keys.hair, keys.weapon, ...keys.armor.map((a) => a.key)].filter((k): k is string => !!k);
    const P = DOT3 && all.every((k) => set3.has(k)) ? 3 : PX;
    if (!prio) {
      for (const k of all) void loadLayer(k, P === 3 && P !== PX ? 'sprites3x' : 'sprites'); // 조각은 줄을 서는 동안 받아 둔다
      if (mine.rush) buildN++; else await new Promise<void>((go) => { buildQ.push({ w: mine, go, drop: () => { if (sets.get(id) === p) sets.delete(id); fin(); } }); buildPump(); });
    }
    try {
    const cs = await build(look, keys, P, prio, lite);
    // 괴물 몸을 아직 굽지 않았으면 실밥 터진 대식자 몸에 색만 입혀 쓴다
    if (!cs.frames.size && ['ash', 'pret', 'yak', 'ashgal', 'gurma', 'cinder', 'bloat', 'glutton', 'hawker', 'debtor', 'broker', 'forgeknight'].includes(look.outfit ?? '')) return await build({ ...look, outfit: 'stitched' }, layerKeys({ ...look, outfit: 'stitched' }, 'needle'));
    return cs;
    } finally { if (!prio) { buildN--; buildPump(); } }
  });
  sets.set(id, p); buildWant.set(p, mine);
  csBusy++;
  const fin = () => { mine.wants = null; csBusy = Math.max(0, csBusy - 1); if (!csBusy) for (const f of csWait.splice(0)) f(); };
  p.then((cs) => { try { const f0 = cs.frames.values().next().value; if (f0 && csUp) csUp(f0.tex.source); } catch { /* 무시 */ } try { const f1 = cs.frames.values().next().value; if (f1) { const s = f1.tex.source as LiveSource; made.set(s, performance.now()); if (sets.get(id) === p) srcOf.set(id, s); } } catch { /* 무시 */ } fin(); }, fin);
  if (!sweepT) sweepT = window.setInterval(csSweep, 3000);
  while (sets.size > MAX_SETS) sets.delete(sets.keys().next().value as string);
  return p;
}

async function build(look: Look, keys: ReturnType<typeof layerKeys>, P = PX, prio = false, lite = false): Promise<CharSet> {
  const t0 = performance.now();
  const r = await build0(look, keys, P, prio, lite);
  const perf = ((globalThis as { __perf?: Record<string, [number, number, number]> }).__perf ??= {});
  const e = (perf.charset ??= [0, 0, 0]); e[0]++; const dd = performance.now() - t0; e[1] += dd; e[2] = Math.max(e[2], dd);
  return r;
}
async function build0(look: Look, keys: ReturnType<typeof layerKeys>, P = PX, prio = false, lite = false): Promise<CharSet> {
  const dir = P === 3 && P !== PX ? 'sprites3x' : 'sprites';
  const [base, hair, weap, ...arms] = await Promise.all([loadLayer(keys.base, dir), keys.hair ? loadLayer(keys.hair, dir) : null, keys.weapon ? loadLayer(keys.weapon, dir) : null, ...keys.armor.map((a) => loadLayer(a.key, dir))]);
  // 318차: 머릿수건(구트라 · 샤일라) · 밀짚모자 · 전립에는 앉은 · 조는 장면이 없어, 두르고 앉으면 옷까지 벗겨진 채 서 있었다 — 같은 몸의 머리카락이 옮겨 간 만큼 서 있는 장면을 옮겨 쓴다
  for (let k = 0; k < arms.length; k++) {
    const L = arms[k], piece = keys.armor[k].piece;
    if (!L || !['ghutra', 'shayla', 'paja', 'jeonrip'].includes(piece) || 'lotus-s-0' in L.meta) continue;
    const H = await loadLayer(`h-${look.sex}-short`, dir);
    if (H) for (const n of Object.keys(H.meta)) {
      const [pose, d8] = n.split('-'), a = H.meta[`idle-${d8}-0`], s = L.meta[`idle-${d8}-0`], q = H.meta[n];
      if (n in L.meta || !a || !s || !q || !['sit', 'lotus', 'doze', 'rest', 'bench', 'kick'].includes(pose)) continue;
      const f = L.lp / H.lp;
      L.meta[n] = [s[0], s[1], s[2], s[3], s[4] + Math.round((q[4] + q[2] / 2 - a[4] - a[2] / 2) * f), s[5] + Math.round((q[5] - a[5]) * f)];
    }
  }
  const pal = palette(look);
  // 40차: 긴 겉옷을 입으면 속 윗옷(어깨·목둘레로 살짝 비치는 곳)도 겉옷 색으로 — 반팔 티 색이 어깨에 점처럼 남던 것
  const longA = keys.armor.find((a) => LONG_COATS.has(a.piece));
  if (longA) pal[3] = ramp(longA.tint ?? ARMOR_COLOR[longA.piece]);
  // 그리는 순서: 몸 → 옷 방어구 → 머리카락 → 헬멧 → 무기. 방어구는 자기 색을 쓴다
  type Lay = { L: Layer | null; pal: Uint8ClampedArray[] };
  const armorLay = (k: number): Lay => {
    const piece = keys.armor[k].piece, p2 = pal.slice();
    const [col, metal, dark] = (keys.armor[k].tint ?? ARMOR_COLOR[piece]).split(/(?=#)/); // 44차: '#본색#쇠빛' · 98차: 세 번째 빛은 어두운 곳(허리 · 매듭 · 얼룩) — 처음 옷 치마는 무늬 없이 한 빛
    p2[3] = ramp(col); p2[5] = ramp(col);
    if (metal) p2[14] = ramp(metal);
    if (dark) p2[15] = ramp(dark);
    return { L: arms[k], pal: p2 };
  };
  const order: Lay[] = [{ L: base, pal }];
  const overHair = (p: string) => p === 'helmet' || HELMS.includes(p) || p === 'mask' || p === 'cap' || p === 'visor' || p === 'ngob' || p === 'paja' || p === 'ghutra' || p === 'shayla' || p === 'jeonrip'; // 25차: 마스크도 머리카락 위에 · 43차 모자도
  keys.armor.forEach((a, k) => { if (!overHair(a.piece)) order.push(armorLay(k)); });
  order.push({ L: hair, pal });
  keys.armor.forEach((a, k) => { if (overHair(a.piece)) order.push(armorLay(k)); });
  { const wp = pal.slice(); if (keys.wtint) { const [m, wd] = keys.wtint.split(/(?=#)/); wp[14] = ramp(m); if (wd) wp[13] = ramp(wd); } order.push({ L: weap, pal: wp }); } // 45차 무기 빛
  // 121차 활 당기기('bow'): 몸 · 팔을 덮는 방어구 · 활에만 구웠다 — 머리카락 · 투구 · 다리 쪽 층은 쏘는 첫 장면을 그대로 쓴다 (머리 · 다리 자세가 같다).
  //   활을 들었고, 활 층에도 당기는 장면이 있을 때만 (없으면 예전처럼 들어 올려 쏜다)
  const bowOK = !!weap && /-bow$/.test(keys.weapon ?? '') && 'bow-se-0' in weap.meta;
  const metaOf = (L: Layer, n: string) => (n in L.meta ? L.meta[n] : n.startsWith('bow-') ? L.meta[`shoot-${n.split('-')[1]}-0`] : n.startsWith('shoot2-') && L !== base ? L.meta[`shoot-${n.slice(7)}`] : undefined); // 254차: 권총 두 손 쥐기는 팔이 없는 층(머리카락 · 모자 · 다른 총)엔 굽지 않았다 — 같은 장의 쏘기를 쓴다 (몸통 · 머리는 같다) // null = 그 장면에 그 층이 안 보인다 (있는 장면)
  // 모든 층에 있는 장면만 (1배·2배가 섞여 어느 층에 상하좌우 공격 장면이 없으면 대각선 장면을 쓴다)
  const names = base ? Object.keys(base.meta).filter((n) => (bowOK || !n.startsWith('bow-')) && order.every(({ L }) => !L || metaOf(L, n) !== undefined)) : [];
  const all: string[] = names; // 323차: 장면 수 · 8방향 여부는 온전한 목록으로 센다
  const pick = lite ? names.filter((n) => LITE_POSES.has(n.slice(0, n.indexOf('-')))) : names;
  // 장면마다 겹친 테두리 상자 (발 기준)
  type Box = { name: string; x0: number; y0: number; x1: number; y1: number };
  const boxes: Box[] = [];
  for (const name of pick) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const { L } of order) {
      const r = L ? metaOf(L, name) : undefined;
      if (!r) continue;
      const k = up(L!, P);
      x0 = Math.min(x0, r[4] * k); y0 = Math.min(y0, r[5] * k); x1 = Math.max(x1, (r[4] + r[2]) * k); y1 = Math.max(y1, (r[5] + r[3]) * k);
    }
    if (x1 < x0) continue;
    // 외곽선 자리 (2배 그림은 2px). 2배면 상자를 짝수 칸에 맞춰 게임 속 크기·발 기준점이 정수로 떨어지게
    const al = (v: number, dn: boolean) => (dn ? Math.floor(v / P) : Math.ceil(v / P)) * P;
    boxes.push({ name, x0: al(x0 - P, true), y0: al(y0 - P, true), x1: al(x1 + P, false), y1: al(y1 + P, false) });
  }
  // 선반 쌓기
  const AW = 512 * P;
  let x = 0, y = 0, rowH = 0;
  const place = new Map<string, [number, number]>();
  for (const b of boxes.slice().sort((a, c) => c.y1 - c.y0 - (a.y1 - a.y0))) {
    const w = b.x1 - b.x0, h = b.y1 - b.y0;
    if (x + w > AW) { x = 0; y += rowH; rowH = 0; }
    place.set(b.name, [x, y]);
    x += w; rowH = Math.max(rowH, h);
  }
  const AH = Math.max(1, y + rowH);
  const img = new ImageData(AW, AH);
  const d = img.data, rowB = AW * 4;
  const masks: CharSet['masks'] = new Map();
  // 22차: 장면을 합치는 일을 한 프레임에 몰지 않는다 — 4ms마다 한 번 쉬어 가며 (새 사람이 나타날 때 끊기지 않게)
  let slice = performance.now();
  for (const b of boxes) {
    if (!prio && performance.now() - slice > (csRush() ? 40 : buildQ.length > 4 ? 9 : 4)) { await rest(); slice = performance.now(); } // 253차: 덮개 아래에선 40ms씩 (막대 · 새가 멈추지 않을 만큼만 쉰다)
    const [px, py] = place.get(b.name)!;
    const w = b.x1 - b.x0, h = b.y1 - b.y0;
    for (const { L, pal } of order) {
      const r = L ? metaOf(L, b.name) : undefined;
      if (!L || !r) continue;
      const [sx, sy, sw, sh, ox, oy] = r;
      const k = up(L, P);
      const dx = px + ox * k - b.x0, dy = py + oy * k - b.y0;
      if (k === 1) {
        for (let yy = 0; yy < sh; yy++) {
          let si = (sy + yy) * L.w + sx;
          let di = ((dy + yy) * AW + dx) * 4;
          for (let xx = 0; xx < sw; xx++, si++, di += 4) {
            if (!(L.on[si >> 3] & (1 << (si & 7)))) continue;
            const v = L.v[si];
            const rg = pal[v >> 4], lv = (v & 15) * 3;
            d[di] = rg[lv]; d[di + 1] = rg[lv + 1]; d[di + 2] = rg[lv + 2]; d[di + 3] = 255;
          }
        }
      } else {
        // 아직 1배로만 구운 층: 점 하나를 k×k로 키워 2배 그림에 맞춘다
        for (let yy = 0; yy < sh; yy++)
          for (let xx = 0; xx < sw; xx++) {
            const si = (sy + yy) * L.w + sx + xx;
            if (!(L.on[si >> 3] & (1 << (si & 7)))) continue;
            const v = L.v[si];
            const rg = pal[v >> 4], lv = (v & 15) * 3;
            for (let a = 0; a < k; a++)
              for (let c = 0; c < k; c++) {
                const di = ((dy + yy * k + a) * AW + dx + xx * k + c) * 4;
                d[di] = rg[lv]; d[di + 1] = rg[lv + 1]; d[di + 2] = rg[lv + 2]; d[di + 3] = 255;
              }
          }
      }
    }
    // 선택적 외곽선: 바깥 빈칸에 가장 어두운 이웃 색을 더 어둡게 (2배 그림은 두 겹 = 같은 굵기로 보임)
    for (let pass = 0; pass < P; pass++) {
    const add: number[] = [];
    for (let yy = 0; yy < h; yy++)
      for (let xx = 0; xx < w; xx++) {
        const i = ((py + yy) * AW + px + xx) * 4;
        if (d[i + 3]) continue;
        // 320차: 점마다 작은 배열 넷을 새로 만들어 돌던 것 — 한 벌을 합치는 시간의 대부분이었다 (차례 · 결과는 그대로: 오른쪽 · 왼쪽 · 아래 · 위)
        let best = -1, bl = 1e9, j = i + 4, l = 0;
        if (xx + 1 < w && d[j + 3]) { l = d[j] + d[j + 1] + d[j + 2]; if (l < bl) { bl = l; best = j; } }
        j = i - 4; if (xx > 0 && d[j + 3]) { l = d[j] + d[j + 1] + d[j + 2]; if (l < bl) { bl = l; best = j; } }
        j = i + rowB; if (yy + 1 < h && d[j + 3]) { l = d[j] + d[j + 1] + d[j + 2]; if (l < bl) { bl = l; best = j; } }
        j = i - rowB; if (yy > 0 && d[j + 3]) { l = d[j] + d[j + 1] + d[j + 2]; if (l < bl) best = j; }
        if (best >= 0) add.push(i, Math.round(d[best] * 0.32 + 8), Math.round(d[best + 1] * 0.3 + 6), Math.round(d[best + 2] * 0.3 + 6));
      }
    for (let k = 0; k < add.length; k += 4) { const i = add[k]; d[i] = add[k + 1]; d[i + 1] = add[k + 2]; d[i + 2] = add[k + 3]; d[i + 3] = 255; }
    }
    // 광채용 실루엣 (서 있는 장면)
    const m = /^idle-(se|sw|ne|nw|s|e|n|w)-0$/.exec(b.name);
    if (m) {
      const solid = new Uint8Array(w * h);
      for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) solid[yy * w + xx] = d[((py + yy) * AW + px + xx) * 4 + 3] ? 1 : 0;
      masks.set(m[1] as Dir, { w, h, ox: b.x0, oy: b.y0, solid });
    }
  }
  // 85차: 다 합친 그림은 캔버스로 들고 있지 않고 ImageBitmap 하나로 (괴물까지 3배가 되며 한 벌 7~15MB —
  // 캔버스 메모리 한도가 있는 아이폰 사파리에서 사람이 많은 곳의 그림이 비지 않게). 못 만들면 예전처럼 캔버스
  let res: ImageBitmap | HTMLCanvasElement | null = null;
  if (typeof createImageBitmap === 'function') { try { res = await createImageBitmap(img, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); } catch { res = null; } }
  if (!res) { const canvas = document.createElement('canvas'); canvas.width = AW; canvas.height = AH; canvas.getContext('2d')!.putImageData(img, 0, 0); res = canvas; }
  const src = Texture.from(res, true).source;
  // 2배 그림을 보통 화면(픽셀 밀도 1)에서 반으로 줄이면 '가장 가까운 점'만 골라 깨진다 → 네 점을 섞어 줄인다
  src.scaleMode = Math.min(DOT3 ? 3 : 2, window.devicePixelRatio || 1) >= P ? 'nearest' : 'linear';
  const frames = new Map<string, Frame>();
  const counts: CharSet['counts'] = {};
  for (const b of boxes) {
    const [px, py] = place.get(b.name)!;
    const w = b.x1 - b.x0, h = b.y1 - b.y0;
    const tex = new Texture({ source: src, frame: new Rectangle(px, py, w, h) });
    frames.set(b.name, { tex, ax: -b.x0 / w, ay: -b.y0 / h, w, h, k: 1 / P });
  }
  for (const nm of lite ? all : boxes.map((b) => b.name)) {
    const [an, , idx] = nm.split('-');
    const n = Number(idx) + 1;
    if ((counts[an as Anim] ?? 0) < n) counts[an as Anim] = n;
  }
  // 양손 무기는 내려찍기 (아직 굽지 않은 그림이면 휘두르기로)
  let attack: Anim | null = keys.two && counts.heavy ? 'heavy' : keys.stab && counts.stab ? 'stab' : keys.mode === 'u' ? 'punch' : keys.mode === 'm' ? 'swing' : keys.mode === 'g' ? (bowOK && counts.bow ? 'bow' : /-pistol$/.test(keys.weapon ?? '') && counts.shoot2 ? 'shoot2' : 'shoot') : null; /* 254차: 권총은 두 손으로 모아 쥐고 */ // 39차 · 121차 활은 당겨 쏜다: 단검류는 찌르기
  // 그 몸에 그 공격 장면이 없으면 (아직 굽지 않은 차림 등) 있는 공격 장면으로 — 서 있는 그대로 때리지 않게
  if (attack && !counts[attack]) attack = (['punch', 'swing', 'heavy', 'shoot'] as Anim[]).find((a) => counts[a]) ?? attack;
  return { px: P, mode: keys.mode, attack, frames, counts, masks, eight: lite ? all.includes('hit-s-0') : frames.has('hit-s-0'), hold2: !!keys.two && !!counts.idle2 && !!counts.walk2, ...(lite ? { lite: true } : {}) };
}

/** 장면 하나 (없으면 서 있는 장면) */
export function frameOf(cs: CharSet, anim: Anim, dir: Dir, i: number): Frame | undefined {
  if (cs.hold2 && (anim === 'idle' || anim === 'walk')) {
    // 213차: 두 손 자세가 그 방향에 없으면 그 방향의 보통 자세로 — 2배 그림의 긴 겉옷(전투 코트 · 트렌치 · 방화복 · 판금 코트 · 사슬 갑옷)에는
    //   두 손 걷기의 위 · 아래 장면이 없어, 양손 무기를 들면 북쪽 · 남쪽으로 걸어도 대각선을 보며 걸었다
    const a2: Anim = anim === 'idle' ? 'idle2' : 'walk2';
    if (cs.frames.has(`${a2}-${dir}-0`) || !cs.frames.has(`${anim}-${dir}-0`)) anim = a2;
  }
  const n = cs.counts[anim];
  if (!n) return cs.frames.get(`idle-${dir}-0`) ?? cs.frames.get(`idle-${DIAG[dir] ?? dir}-0`);
  const k = Math.max(0, Math.min(n - 1, i));
  // 45차: 찌르기는 대각선 넷뿐이다 — 바로 위·아래·옆을 찌를 때는 그 방향 휘두르기 장면으로 (대각선으로 꺾여 엉뚱한 쪽을 찌르지 않게)
  if (anim === 'stab' && !cs.frames.has(`stab-${dir}-0`) && cs.frames.has(`swing-${dir}-0`)) {
    const m = cs.counts.swing ?? 1;
    return cs.frames.get(`swing-${dir}-${Math.min(m - 1, Math.round((k / Math.max(1, n - 1)) * (m - 1)))}`);
  }
  return cs.frames.get(`${anim}-${dir}-${k}`) ?? cs.frames.get(`${anim}-${DIAG[dir] ?? dir}-${k}`) ?? (cs.lite ? cs.frames.get(`idle-${dir}-0`) ?? cs.frames.get(`idle-${DIAG[dir] ?? dir}-0`) : undefined); // 323차: 온전한 것이 올 때까지 (잠깐) 서 있는 장면
}
/**
 * 29차 맨손 주먹을 양손 번갈아: 거울 방향의 장면을 좌우로 뒤집으면 같은 쪽을 보며 다른 손으로 친다.
 * (그 방향 장면이 없으면 쓰는 대각선 방향을 먼저 정하고 그 거울을 쓴다)
 */
const MIRROR: Record<Dir, Dir> = { se: 'sw', sw: 'se', ne: 'nw', nw: 'ne', s: 's', n: 'n', e: 'w', w: 'e' };
export function mirrorFrameOf(cs: CharSet, anim: Anim, dir: Dir, i: number): Frame | undefined {
  const real: Dir = cs.frames.has(`${anim}-${dir}-0`) ? dir : (DIAG[dir] ?? dir);
  return frameOf(cs, anim, MIRROR[real], i);
}
/** 반대로 돌아선 방향 (문을 나서며 뒤돌기 등): 위아래만 뒤집는다 */
export function turnedDir(d: Dir): Dir {
  if (d.length === 2) return ((d[0] === 's' ? 'n' : 's') + d[1]) as Dir;
  return d === 's' ? 'n' : d === 'n' ? 's' : d;
}

/** 스프라이트에 장면을 건다 (장면마다 발 위치가 달라 기준점도 바꾼다). size = 괴물·층주처럼 크게 그릴 때 */
/** 39차: 사람·몹 그림 배율 (건물·차·땅은 그대로). 40차: 사람만 키우니 건물이 작아 보여 1로 — 대신 화면 전체(시야)를 1.2배 당긴다 */
export const BODY_K = 1;

export function applyFrame(s: { texture: Texture; anchor: { set(x: number, y: number): void }; scale: { set(x: number, y?: number): void } }, f: Frame | undefined, size = 1) {
  if (!f) return;
  if (s.texture !== f.tex) s.texture = f.tex;
  s.anchor.set(f.ax, f.ay);
  s.scale.set(f.k * size);
}

/** 미리 불러오기 (첫 장면이 비지 않도록) */
export function preload(keys: string[]) {
  return Promise.all(keys.map((k) => loadLayer(k)));
}

// ───────────────────────── 광채 ─────────────────────────
const auras = new WeakMap<CharSet, Map<Dir, Frame[]>>();
/** 서 있는 실루엣에서 방향별 광채 4장면을 만든다 (가산 혼합) */
export function auraFor(cs: CharSet): Map<Dir, Frame[]> {
  let a = auras.get(cs);
  if (a) return a;
  a = new Map();
  for (const [dir, m] of cs.masks) {
    const W = m.w + AURA_PAD * 2, H = m.h + AURA_PAD * 2;
    const list = auraFromMask(m.solid, m.w, m.h).map((c) => {
      const tex = Texture.from(c);
      tex.source.scaleMode = 'nearest';
      return { tex, ax: (-m.ox + AURA_PAD) / W, ay: (-m.oy + AURA_PAD) / H, w: W, h: H, k: 1 / (cs.px ?? PX) };
    });
    a.set(dir, list);
  }
  auras.set(cs, a);
  return a;
}
export function makeAuraSprite(): Sprite {
  const s = new Sprite();
  s.blendMode = 'add';
  s.eventMode = 'none';
  return s;
}
