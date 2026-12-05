// 현실 세계 장면 (PixiJS): 실제 지도, 화면 근처만 불러오기, 클릭 이동, 행인·불량배, 차량, 방콕 실시간 낮밤
// 1단계-B: 대상 메뉴(말 걸기·살펴보기·공격·강제 공격), 싸움과 체력, 쓰러짐과 돈 줍기, 가게 노동, 차 사고
import { Hound } from './hound.ts';
import { shuttleCanvas, flameCanvas } from './shipgfx.ts';
import { packFor, PACK_FOOT } from './maskgear.ts';
import { vendorGear, hasVendorGear, VGEAR_FOOT } from './vendorgear.ts';
import { drawDalHouse } from './dalgfx.ts';
import { snowGround, snowBuilding } from './snow.ts';
import { drownedCanvas, monkLook, shoreF, shoreLine, shoreSkyCanvas, drawShoreChunk, capeRocks, drawCapeRock, SHORE_THINGS } from './border.ts';
import { animalFrames } from './zooart.ts';
import { drawBillboardTower, drawAdStand, drawHellStand, paintScreen, ensureAds, adAt, adImage, renderAd, BB_TOP, AD_W, AD_H, type BBScreen, type AdWhere } from './billboard.ts';
import type { AdItem } from './net.ts';
import { planMonitors, type MonSpec } from './streetads.ts';
import { drawHeavenGround, drawHeavenPalace, drawAttraction, heavenMeta , ZOO_PENS, PALACE_TOP, palaceHalf, PALACE_BG, HCART_KINDS, TAXI_STOPS } from './heavenworld.ts';
import { drawSanctum, drawMarbleShop, SANCT_TOP, drawPalaceGate, drawShipCenter } from './heavensanct.ts';
import { wingTexture, cloudTexture, cloudStairTexture, heavenTowerTexture, terraceSkyTexture, hellPortalTexture, bedTexture, BED_ANCHOR, sleepBedTexture, SLEEP_ANCHOR, batWingTexture, hornTexture, devilTailTexture, succWingTexture, spadeTailTexture, SPADE_ANCHOR, demonArmTexture, ARM_PIVOT } from './heavengfx.ts';
import { hellDecor } from './hellprops.ts';
import { smithyChimney, puppetEyes } from './hellbuild.ts';
import { Application, BlurFilter, ColorMatrixFilter, Container, Graphics, Matrix, Rectangle, RenderTexture, Sprite, Text, Texture, TilingSprite } from 'pixi.js';
import { type Look } from './character.ts';
import { beastHand } from './passgfx.ts';
import { DOT_VENDORS, hellVendorLook, GOAT_KING_WALK, type DotVendor } from './sprites.ts';
import { dropCfg, realDropCfg, fbShardRate, featherRate } from './gamecfg.ts';
import { GRETE_LOOK, CLAVIS_LOOK, FIREFLY_LOOK, LUKA_LOOK, TEMPO_LOOK, MOLLO_LOOK, DEMON_MERCHANT_LOOKS, NAMELESS_LOOK, REGAL_LOOK, STARCOUNTER_LOOK, OREMET_LOOK, DOG_LOOKS, GOAT_LOOK, MISS_HWANG, TALUS_LOOK, MASKGIRL_LOOK, YELLOW_WING_LOOK, KALDREK_LOOK, OBOLO_LOOK, NOEUL_LOOK, MARI_LOOK, yunaeLook, PONCHO_DEMON, REAPER_LOOK, charSet, frameOf, artDensity, mirrorFrameOf, applyFrame, dirFromTile, turnedDir, DIRS, auraFor, makeAuraSprite, ANIM_FPS, IMPACT, TWO, type CharSet, type Dir, type Anim, type Frame, BODY_K } from './sprites.ts';
import { type Zone, type Building, type Lane, type Prop, type HellVendor, type HellInfo, type Furn, findPath, pathStats, pathStraight, walkable, randomWalkTileNear, tileAt, groundAt, TYPES, buildingFront } from './zone.ts';
import { iso, TW, TH, drawBuilding, drawGroundChunk, buildingHeight } from './gfx.ts';
import { drawTramPart, drawDeckRow, drawDeckShadow, drawPier, altarPic, stoolPic, stallPic, DECK, TRAM_LIVERY, type HkPic } from './hkgfx.ts';
import { beyondOf } from './beyond.ts';
import { drawBuildingKit, type SignOpt, drawGroundKit, buildingTop, upperFloors, carSprite, propSprite, CAR_MODELS, CHUNK, kitOk, PPX, GPX } from './street.ts';
import { t, lang, dictFor } from './i18n.ts';
import { TX as TRAIT_TX } from './traits.ts';
import { LB } from './lobby123.ts';
const TRAIT_LINE = (k: 'pacifist' | 'saint') => TRAIT_TX[lang()][k];
/** 122차: 구역의 도시 (드랍 설정) — 표시가 없으면 방콕 */
const cityOfZone = (z: { city?: string } | null | undefined): 'bkk' | 'seoul' | 'hk' => (z?.city === 'seoul' ? 'seoul' : z?.city === 'hk' ? 'hk' : 'bkk');
import { bangkokClock, nightFactor } from './clock.ts';
import { buildingName, buildingSub, interactive, canWork, hasBank, bankName, cuisineOf, storeOf, kindOf as bKindOf, mainPoi, signName, signNameZh2, type Poi, type StoreKind } from './names.ts';
import * as sfx from './sfx.ts';
import { MONSTERS, GUARDS, floorDef, GURMA_FULL, fordWob, type MonsterDef, type GuardDef, raidState, FIELD_BOSS, floorCurve, knightMul, fieldHpMul, fieldDmgMul } from './hell.ts';
import { rollLoot, ITEMS, iconFor, moneyText, rollRealRare } from './items.ts';
import { drawHellBank, drawAtone, drawRebirthGate, drawUpGate, drawStaffDoor, staffSignArt } from './hellhalls.ts';
import { vistaParts, VISTA_UP_SS, type VistaPart } from './hellvista.ts';
import { SKIN_COLORS, HAIR_COLORS, HAIR_STYLES } from './character.ts';
import { weatherHell } from './hellweather.ts';
import { drawHellGround, hellGroundJob, type GroundJob, drawHellStructure, hellTint, hellProp, liquidInside, bloodLavaTile } from './hellgfx.ts';
import { drawCosmicBird, drawCosmicBirdHeaven, COSMIC_TOP } from './ujusae.ts';
import { SOI_SIGNS, SOI_ALIAS, BTS_STATIONS, LANDMARKS, soiSignCanvas, stationCanvas, neonGateCanvas, billboardCanvas, helixCanvas, fountainCanvas, parkSignCanvas, landmarkBuildingCanvas, landmarkTop, type Pic, type LandmarkBuild } from './landmarks.ts';
import { drawYuhwang } from './yuhwang.ts';
import { drawLoanHouse, LOAN_TOP } from './loanhouse.ts';
import { portraitUrl, type PortraitSlot } from './portraits.ts';

/** 34차 4층 대장장이 칼드렉: 대머리 · 검게 그을린 살갗 · 그을린 가죽 앞치마 (팔 넷·뿔은 따로 붙인다) */
const FERUM_LOOK: Look = { sex: 'm', build: 2, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'casual', cols: { 1: '#221a17', 10: '#221a17', 2: '#0a0706', 3: '#3a2416', 4: '#1a120e', 9: '#4a2e1a', 5: '#0a0706' } };
/** 37차: 서큐버스를 사용자 컨셉 그림대로 새 3D 몸(드레스 · 긴 머리 · 감긴 뿔을 함께 구운 'succubus')으로 — 층마다 빛깔만 다르다
 *  구역: 1 살 · 2 머리 · 3 코르셋 · 4 치마 · 5 신 · 6 눈 · 9 안감·끝동 · 12 보석 · 13 뿔 · 14 사슬 · 15 레이스
 *  1층 — 컨셉 그대로 (보랏빛 검은 머리 · 검은 레이스 · 진홍 치마 · 은사슬 · 붉은 눈)
 *  2층 — 늪의 밤빛 (포도주빛 치마 · 자줏빛 눈) · 3층 — 붉은 비단과 금사슬 · 4층 베르카 — 쇳빛 머리 · 그을린 가죽 · 쇠사슬 · 불씨 눈 */
const SUCC = (c: Record<number, string>): Look => ({ sex: 'f', build: 1, skin: 0, hair: 3, hairColor: 0, top: 0, bottom: 0, outfit: 'succubus', cols: { 5: '#120c10', 10: '#e8dcd0', ...c } });
const SUCCUBUS_LOOK: Record<number, Look> = {
  1: SUCC({ 1: '#ecd6d0', 2: '#2c1a34', 3: '#18121c', 4: '#8e1424', 6: '#ff2a3c', 9: '#4a0a16', 12: '#ff3a4e', 13: '#2a2028', 14: '#c8c4cc', 15: '#110c13' }),
  2: SUCC({ 1: '#e2d2d6', 2: '#24162e', 3: '#151018', 4: '#5c1440', 6: '#ff3a8a', 9: '#300a24', 12: '#ff4aa0', 13: '#1e1a22', 14: '#a8a4b4', 15: '#0e0b12' }),
  3: SUCC({ 1: '#f0d8cc', 2: '#1e1014', 3: '#1a0c0e', 4: '#a8101e', 6: '#ff2a2a', 9: '#5a0a12', 12: '#ff4a3a', 13: '#3a2420', 14: '#d8b048', 15: '#140a0c' }),
  4: SUCC({ 1: '#cdb8ac', 2: '#8c8a90', 3: '#2a1a12', 4: '#5a2a16', 5: '#1a120c', 6: '#ff8a1a', 9: '#2a120a', 12: '#ff9a2a', 13: '#3a3030', 14: '#7a7470', 15: '#1a120c' }), // 24차: 4층 베르카
};
/** 37차: 층마다 날개 막 · 뼈 · 꼬리 · 꼬리 끝 빛깔 */
const SUCC_WING: Record<number, [number, number, number, number]> = {
  1: [0x3a0e1a, 0x1a1218, 0x5a1424, 0xb0182c],
  2: [0x2e1030, 0x161018, 0x4a1840, 0x8a2068],
  3: [0x5a0e18, 0x1e0e0e, 0x6a1018, 0xd0201e],
  4: [0x3a2418, 0x1a120c, 0x4a2a1a, 0xd86a1a],
};
/** 113차 홍콩: 빨간 택시가 가장 흔하고 · 2층 버스 · 툭툭 · 오토바이 택시 없음 */
const HK_CARS = ['taxi-hk', 'taxi-hk', 'taxi-hk', 'taxi-hk', 'sedan-white', 'sedan-black', 'sedan-silver', 'sedan-silver', 'van-white', 'van-white', 'suv-black', 'hatch-white', 'bus-hk', 'bus-hk'];
const SEOUL_CARS = ['sedan-white', 'sedan-white', 'sedan-black', 'sedan-silver', 'sedan-silver', 'sedan-blue', 'sedan-red', 'taxi-seoul', 'taxi-seoul', 'suv-black', 'suv-white', 'hatch-yellow', 'van-white', 'pickup', 'moto', 'bus-blue']; // 88차: 서울 택시(주황) · SUV · 해치백 · 승합차 · 파란 시내버스
/** 22차: 거리 사람 모습 묶음 (구역을 옮겨도 이어 쓴다) */
const LOOK_POOL = new Map<string, Look[]>();
/** 22차: 스트리밍 작업 시간 기록 (?debug 에서 window.__perf 로 본다) */
export const PERF: Record<string, [number, number, number]> = {};
/** 120차: 건물 그림 첫 단계의 결과 (미리 그려 둘 때 프레임을 나누려고) */
type BuildDraw = { d: { canvas: HTMLCanvasElement; x: number; y: number }; bbd: ReturnType<typeof drawBillboardTower> | null; viaKit: boolean; night: number; low: boolean };
function perf<T>(k: string, f: () => T): T { const t0 = performance.now(); const r = f(); const d = performance.now() - t0; const e = (PERF[k] ??= [0, 0, 0]); e[0]++; e[1] += d; e[2] = Math.max(e[2], d); return r; }
(globalThis as { __perf?: typeof PERF }).__perf = PERF;
if (import.meta.env.DEV) (globalThis as { __path?: typeof pathStats }).__path = pathStats; // 101차 길 찾기 횟수

/** 32차: 염소대왕이 앉은 흑요석 단의 높이 (방의 gkdais 와 같게) · 말풍선을 띄울 얼굴 높이 */
const GK_LIFT = 16, GK_FACE = 218;
/** 31차 염소대왕의 앉은 도트 (2배 밀도 · 발 자리 = 아래 가운데). 관리자 칸이 비면 기본 그림 npc/goat-king.png
 *  32차: 손으로 찍은 거인 도트 (옥좌째 440×626 · 게임 속 220×313) */
let gkSet: Promise<CharSet | null> | null = null;
/** 33차: 기본 그림일 때 숨쉬고 깜빡이는 네 장 (내쉼 · 들이쉼 · 내쉼+감음 · 들이쉼+감음). 관리자 그림이면 없음 */
let gkAnim: Texture[] | null = null;
function loadGkAnim() {
  const names = ['goat-king', 'goat-king-in', 'goat-king-blink', 'goat-king-in-blink'];
  void Promise.all(names.map((n) => new Promise<Texture | null>((res) => { const im = new Image(); im.onload = () => { const tx = Texture.from(im); tx.source.scaleMode = 'nearest'; res(tx); }; im.onerror = () => res(null); im.src = `npc/${n}.png`; }))).then((a) => { if (a.every(Boolean)) gkAnim = a as Texture[]; });
}
function goatKingSet(): Promise<CharSet | null> {
  gkSet ??= portraitUrl('sprite-goat-king').catch(() => null).then((u) => new Promise<CharSet | null>((res) => {
    const im = new Image(); im.crossOrigin = 'anonymous';
    im.onload = () => {
      const tx = Texture.from(im); tx.source.scaleMode = 'nearest';
      const f: Frame = { tex: tx, ax: 0.5, ay: 1, w: im.width, h: im.height, k: Math.abs(im.width - 660) <= 3 ? 1 / 3 : 0.5 }; // 48차: 3배 그림(660×939)이면 3분의 1로
      const frames = new Map<string, Frame>();
      for (const d of ['se', 'sw', 'ne', 'nw', 's', 'e', 'n', 'w'] as Dir[]) frames.set(`idle-${d}-0`, f);
      res({ mode: 'u', attack: null, frames, counts: { idle: 1 }, eight: true, masks: new Map() });
    };
    im.onerror = () => res(null);
    if (!u) loadGkAnim();
    im.src = u ?? 'npc/goat-king.png';
  }));
  return gkSet;
}
/** 관리자가 갈아 끼운 인물 도트 그림 (베스크 · 탈루스). 칸마다 한 번만 받는다 */
const NPC_ART = new Map<string, Promise<Texture | null>>();
function npcArt(slot: PortraitSlot) {
  let p = NPC_ART.get(slot);
  if (!p) {
    p = portraitUrl(slot).catch(() => null).then((u) => !u ? null : new Promise<Texture | null>((res) => {
      const i = new Image(); i.crossOrigin = 'anonymous';
      i.onload = () => { const tx = Texture.from(i); tx.source.scaleMode = 'nearest'; res(tx); };
      i.onerror = () => res(null);
      i.src = u;
    }));
    NPC_ART.set(slot, p);
  }
  return p;
}
/** 관리자가 갈아 끼운 고유 건물 도트 그림 (우주새 낮·밤, 베스크 대부소). 한 번만 받아 둔다 */
const BLD_ART: Record<string, HTMLCanvasElement> = {};
/** 76차: 올린 건물 그림을 기본 그림의 땅 줄에 붙인 것 (그림마다 한 번만 잰다) */
const BLD_SNAP = new WeakMap<HTMLCanvasElement, HTMLCanvasElement>();
function snappedArt(art: HTMLCanvasElement, ref: HTMLCanvasElement, k: number): HTMLCanvasElement {
  const got = BLD_SNAP.get(art);
  if (got) return got;
  let small = art;
  if (k === 2) { small = document.createElement('canvas'); small.width = ref.width; small.height = ref.height; const g = small.getContext('2d')!; g.imageSmoothingEnabled = false; g.drawImage(art, 0, 0, ref.width, ref.height); }
  const { dy } = snapToGround(small, ref);
  let out = art;
  if (dy) { out = document.createElement('canvas'); out.width = art.width; out.height = art.height; const g = out.getContext('2d')!; g.imageSmoothingEnabled = false; g.drawImage(art, 0, dy * k); }
  BLD_SNAP.set(art, out);
  return out;
}
let bldArtLoad: Promise<boolean> | null = null;
function loadBuildingArt() {
  bldArtLoad ??= Promise.all((['bld-ujusae', 'bld-ujusae-night', 'bld-ujusae-heaven', 'bld-loan', 'bld-hell-1', 'bld-hell-2', 'bld-hell-3', 'bld-hell-4', 'bld-hell-5', 'bld-hell-6', 'bld-hell-7', 'bld-hell-8', 'bld-hell-9', 'bld-hell-10', 'bld-hell-11', 'bld-hell-12', 'bld-hell-13'] as const).map(async (slot) => {
    const u = await portraitUrl(slot).catch(() => null);
    if (!u) return false;
    const im = await new Promise<HTMLImageElement | null>((res) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => res(i); i.onerror = () => res(null); i.src = u; });
    if (!im) return false;
    const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d')!.drawImage(im, 0, 0);
    BLD_ART[slot] = c;
    return true;
  })).then((a) => a.some(Boolean));
  return bldArtLoad;
}
import { streetProp, type PropPic } from './propgfx.ts';
import { snapToGround } from './bldsnap.ts';
import { decorOf } from './decor.ts';
import { canEnter, drawRoom, drawFurn, tvScreen, clerkLook, grandpaLook, roomKind as roomKindOf, plaqueArt, doorPlaqueArt, deptName, HPAL, PAWN_LOOK } from './interior.ts';
import { carHit, isDanger, DANGER_SPEED, enhDmgMul, critChance, hellShieldChance, CRIT_MULTIPLIER, regenPerMinute, restRegenPerMinute, OUT_OF_COMBAT_S, armorClass, rollToHit, pvpToHit, statDamage, maxHp as maxHpFor, newStats, DEED_TABLE, type DeedKey, type Stats } from '../../../packages/shared/src/rules.ts';

/** 61차 후속: 빛 효과 단순하게 (슬림젯 등 일부 브라우저에서 가산 혼합 · 화면 필터가 화면을 하얗게 번쩍이게 할 때) */
/** 115차 개발 서버 시험용: 주소 ?month=7 로 홍콩 옷의 달을 바꿔 본다 (배포판에선 늘 0 — 실제 달) */
const DEV_MONTH = import.meta.env.DEV ? Number(new URLSearchParams(location.search).get('month')) || 0 : 0;
let GFX_COMPAT = false;
export function setGfxCompat(v: boolean) { GFX_COMPAT = v; }
export function gfxCompat() { return GFX_COMPAT; }
/**
 * 61차 후속: 처음 한 번, 이 기기 그래픽이 '빛'을 제대로 그리는지 작은 그림으로 시험한다.
 * (1) 가산 혼합 빛의 가장자리(아주 옅은 곳)가 옅게 나오는가 (2) 색 보정 필터를 거친 그림이 하얗게 날아가지 않는가.
 * 어긋나면 true — 빛 효과를 단순하게 쓴다
 */
export function gfxSelfTest(app: Application): boolean {
  try {
    const N = 32, rt = RenderTexture.create({ width: N, height: N, resolution: 1 });
    const box = new Container();
    box.addChild(new Graphics().rect(0, 0, N, N).fill(0x000000));
    const g = new Sprite(Texture.from(glowCanvas())); g.blendMode = 'add'; g.width = N; g.height = N; box.addChild(g);
    app.renderer.render({ container: box, target: rt, clear: true });
    const a = app.renderer.extract.pixels(rt).pixels;
    const at = (x: number, y: number) => a[(y * N + x) * 4];
    const edge = at(2, 16), mid = at(16, 16);
    // 필터 + 가산 혼합: 회색 판 위에 작은 빛 하나 → 평균이 하얗게 날아가면 어긋난 것
    const box2 = new Container(); box2.addChild(new Graphics().rect(0, 0, N, N).fill(0x404040));
    const g2 = new Sprite(g.texture); g2.blendMode = 'add'; g2.width = 8; g2.height = 8; g2.position.set(12, 12); box2.addChild(g2);
    const cm = new ColorMatrixFilter(); cm.brightness(1.12, false); box2.filters = [cm];
    const rt2 = RenderTexture.create({ width: N, height: N, resolution: 1 });
    app.renderer.render({ container: box2, target: rt2, clear: true });
    const b = app.renderer.extract.pixels(rt2).pixels;
    let sum = 0; for (let k = 0; k < N * N; k++) sum += b[k * 4]; const avg = sum / (N * N);
    rt.destroy(true); rt2.destroy(true); box.destroy({ children: true }); box2.destroy({ children: true });
    return edge > 110 || mid < 60 || avg > 170;
  } catch { return false; }
}
/** 94차 층 끝 지형 그림: 같은 층을 오가는 동안(건물 안에 들어갔다 나와도) 다시 그리지 않는다 — 다른 층에 가면 옛 그림을 버린다 */
const VISTA_CACHE = new Map<string, { parts: VistaPart[]; tex: Texture[] }>();
function vistaCached(floor: number, kind: string, build: () => VistaPart[]) {
  const key = `${floor}:${kind}`;
  let v = VISTA_CACHE.get(key);
  if (!v) {
    for (const [k, old] of [...VISTA_CACHE]) if (!k.startsWith(`${floor}:`)) { VISTA_CACHE.delete(k); setTimeout(() => old.tex.forEach((t2) => t2.destroy(true)), 4000); }
    const parts = build();
    v = { parts, tex: parts.map((q) => tex(q.canvas)) };
    VISTA_CACHE.set(key, v);
  }
  return v;
}
function tex(c: HTMLCanvasElement): Texture {
  const tx = Texture.from(c);
  tx.source.scaleMode = 'nearest';
  return tx;
}

export type NpcKind = 'passer' | 'thug' | 'suturer' | 'monster' | 'pashar' | 'clerk' | 'angel' | 'yellowwing' | 'officer' | 'guard' | 'talus' | 'soul' | 'vendor' | 'fighter' | 'elder' | 'sleeper' | 'goat' | 'maskgirl' | 'yunae' | 'goatking' | 'changer' | 'noeul' | 'mari' | 'marionette' | 'caged' | 'dog' | 'gkwalk' | 'oremet' | 'grete' | 'clavis' | 'reflection' | 'luka' | 'tempo' | 'firefly' | 'mollo' | 'nameless' | 'regal' | 'starcounter' | 'muay' | 'stockman'; // 83차 수쿰빗 무에타이 고수 · 강남 주식 아저씨 // 60차 루카 · 템포 · 반딧불이 · 3단계 몰로 · 무명의 기록관 · 레갈 · 별을 세는 자 // 55차 오르멧 · 59차 그레테 · 열쇠공 · 거울 속 인간
export type Realm = 'real' | 'ghost' | 'hell' | 'heaven' | 'border'; // 24차: border = 경계의 해변 (귀신 대신)
/**
 * 92차 천국 침공: 지옥 결계처럼 실제 시계로 — 한 시간에 한 번, 매시 정각부터 3분 동안 지옥문이 열린다 (모두에게 같은 시각).
 * 한국 · 태국은 UTC와 정각 단위로 어긋나므로 어디서나 'xx시 00분'. 1분 전에 문이 들썩인다고 알린다.
 */
export const INVADE = { every: 60 * 60, length: 3 * 60, off: 60 * 60 - 3 * 60, warn: 60, xp: 5 }; // 93차 xp: 악마 한 마리 = 경험치 10 × 5 (기여만큼 나눔)
let invadeForce: boolean | null = null;
export const setInvadeForce = (v: boolean | null) => { invadeForce = v; };
export function invadeState(nowMs = Date.now()): { on: boolean; left: number } {
  if (invadeForce !== null) return { on: invadeForce, left: invadeForce ? INVADE.length : INVADE.every };
  const t = (Math.floor(nowMs / 1000) + INVADE.off) % INVADE.every;
  const start = INVADE.every - INVADE.length;
  return t >= start ? { on: true, left: INVADE.every - t } : { on: false, left: start - t };
}
export type Stance = 'talk' | 'hostile' | 'all';
/** name = 아이디(프로필·신고에 쓰는 열쇠), nick = 게임 속 이름(보이는 이름) */
export interface RemoteInfo { name: string; nick?: string; look: Look; weapon: string | null; armor: string[]; member: boolean; hidden?: boolean; /** 55차: 영격 · 최대 체력 · 공격력 (PK 대식자의 힘) */ lv?: number; mhp?: number; atk?: number; /** 47차 홍보 말풍선 (소개 글) */ promo?: string; /** 80차 길드 번호 (같은 길드는 PK로 칠 수 없다) */ gid?: number; /** 98차 국적 */ nat?: string; /** 114차 이번 윤회의 악행 (이름이 천천히 붉어진다) */ ev?: number }
const bk = (w: { size?: number }) => (w.size ?? 1) * BODY_K;
/** 114차: 경비병이 싸움을 알아채는 거리 · 달아난 이를 단념하는 거리 (칸) */
const GUARD_SIGHT = 14, GUARD_GIVEUP = 18;
/** 114차: 경계의 완성자들에게 맞아 쓰러지기까지 (초, 다가서는 시간 빼고) */
const MONK_KILL_S = 9;
/** 114차: 이번 윤회의 악행이 쌓일수록 이름이 붉어진다 — 0이면 평소 빛(#fff6d8), 100이면 핏빛(#ff3b2e) */
export function evilNameColor(ev = 0): string {
  const k = Math.max(0, Math.min(1, ev / 100));
  const c = (a: number, b: number) => Math.round(a + (b - a) * k).toString(16).padStart(2, '0');
  return `#${c(0xff, 0xff)}${c(0xf6, 0x3b)}${c(0xd8, 0x2e)}`;
}
/** 42차: t = 가는 곳(길의 끝), v = 걷는 빠르기 — 위치를 0.2초마다 보내지 않고 목적지만 보낸다 (받는 쪽이 길을 찾아 걷게 한다) */
export interface NetPos { x: number; y: number; d: Dir; m: 0 | 1; a?: Anim; h?: number; c?: 1; k?: 1; t?: [number, number]; v?: number }
interface Walker {
  /** 60차 3단계 후속: 나아가기 시작한 자리 · 거기서 못 벗어난 시간 (서 있는 이가 길목을 막아 제자리걸음하는 것 풀기) */
  stepAt?: [number, number]; stuckT?: number; stuckN?: number;
  /** 60차 후속: 마지막으로 비명을 지른 때(ms) */
  yellAt?: number;
  art?: Texture; // 관리자가 손본 도트 (서 있을 때 남서·남동쪽을 볼 때만 — 남동은 좌우를 뒤집는다)
  x: number; y: number; // 연속 격자 좌표 (타일 중심 = i + 0.5)
  path: [number, number][];
  speed: number;
  cs: CharSet | null; // 미리 구운 그림 (불러오는 중이면 null)
  look: Look;
  weapon: string | null;
  armor: string[];
  dressId: number;
  sprite: Sprite;
  dir: Dir;
  anim: number;
  act: { anim: Anim; t: number; alt?: boolean } | null; // 한 번 재생하는 동작 (공격·맞음·쓰러짐) · alt = 반대 손 주먹 (29차)
  punchAlt?: boolean; // 29차: 다음 주먹은 어느 손으로
  pend: { to: Walker; dmg: number; at: number; crit?: boolean; splash?: number } | null; // 동작이 닿는 순간 들어갈 피해 · 104차 splash = 양손 근접의 곁 피해 바탕
  wait: number;
  isPlayer: boolean;
  kind: 'player' | NpcKind | 'remote';
  rid?: string; rinfo?: RemoteInfo; rpos?: NetPos; // 다른 사람 (실시간)
  rpath?: [number, number][]; rto?: string; // 42차: 다른 사람이 보낸 목적지까지 내가 찾은 길
  hitBy?: boolean; // 대식자를 이미 친 적이 있다 (악행은 한 번만)
  farT?: number;
  giveUp?: boolean; // 대식자: 쫓는 사람이 멀리 떨어져 있던 시간 (오래 도망치면 포기)
  monster?: boolean; // 변신한 대식자
  hp: number;
  maxHp: number;
  down: number; // 쓰러져 있는 남은 시간
  target: Walker | null; // 공격 대상
  atkT: number;
  firstBy: Walker | null; // 이 싸움을 먼저 건 쪽
  flee: number;
  hurtT: number;
  flashT?: number; // 맞는 순간 하얗게 번쩍
  monk?: boolean; // 24차: 경계의 가부좌한 완성자
  monkFist?: boolean; // 114차: 경계에서 손을 든 이에게 일어선 완성자 (맨주먹 · 설법)
  lagT?: number; // 114차: 그레테가 대왕에게서 처진 시간
  fled?: boolean; // 24차: 염소가 한 번 달아나기로 했다
  cards?: boolean; // 24차: 테라스에서 카드 치는 천사
  glasses?: Graphics; // 24차: 환생관 할아버지의 안경
  squashT?: number; // 24차 손맛: 맞는 순간 몸이 찌그러졌다 펴진다
  lungeT?: number; // 24차 손맛: 때리는 순간 앞으로 반 걸음
  kb?: { dx: number; dy: number; t: number }; // 밀려나기
  voice?: number; // 사람마다 다른 목소리·타격음 높낮이
  stalk?: number; // 불량배: 시비 걸며 다가오는 중 (초)
  weak?: 'drunk' | 'shade'; // 잡기 쉬운 적: 현실의 취객 · 천국의 그림자
  gang?: 'robber' | 'mafia' | 'pickpocket' | 'boxer' | 'enforcer' | 'collector'; // 48차 사채 수금원 // 17차: 불량배보다 센 적 (강도 · 마피아) · 35차 소매치기 · 무에타이 파이터(방콕) · 행동대장(서울)
  /** 35차 소매치기: 훔친 돈과 달아나는 남은 시간 */
  pick?: { stolen: number; flee: number };
  wings?: Sprite; // 천사·황색날개의 날개
  aggroCool?: number;
  /** 48차: 고문하던 괴물 — 맞기 전까지는 덤비지 않는다 */
  untilHit?: boolean;
  /** 48차 들개 무리 번호 */
  dogPack?: number;
  /** 48차 걷는 염소대왕: 떠나기까지 남은 초 */
  leaveT?: number;
  /** 49차: 엘리베이터에서 걸어 나오는 층주 (생각을 잠시 멈춘다) */
  emerging?: boolean;
  hover?: number; // 53차: 땅에서 떠 있는 높이 (하늘에서 내려오는 치안 천사)
  /** 49차: 그림은 불러 두되 아직 보이지 않게 */
  cloak?: boolean;
  /** 49차: 은행 경비원 */
  bankGuard?: boolean;
  /** 52차: 베스크의 빚을 알고 이승까지 쫓아온 수금원 · 거니는 염소대왕이 업 비율을 말했나 */
  besk?: boolean;
  /** 52차 지옥 괴물의 새 휘두르기 자세: 크게 젖혔다가(뒤로 기울며 물러섬) 몸을 실어 내리친다 */
  lunge?: { t: number; dur: number; hit: number; ux: number; uy: number };
  karmaSaid?: boolean;
  mdef?: MonsterDef; // 지옥 괴물
  gdef?: GuardDef; // 휴식 마을 경비병
  post?: number; // 경비병 번호 (순찰로)
  patrolK?: number; // 순찰로에서 다음에 갈 곳
  warnT?: number; // 경비병: 경고하고 기다리는 시간
  pdmg?: number; // 괴물: 내가 준 피해 (경비병이 마무리하면 이만큼 나눠 받는다)
  dmgBy?: Map<string, number>; // 69차: 괴물 · 필드 보스가 받은 피해를 누가 얼마나 (사람 아이디 · 'npc') — 쓰러지면 이만큼 나눈다
  rd?: boolean; // 69차: 손님 화면의 거울 — 습격 괴물
  reinf?: number; // 69차: 결계가 다시 선 뒤 몰려온 증원 경비병 (온 지 몇 초)
  closeT?: number; // 61차: 싸우며 곧장 다가서는 중 (길 없이 움직여도 걷는 모습으로 — 미끄러지던 것)
  slowT?: number; // 진흙 파문: 느려진 남은 시간
  shotT?: number; // 탈루스: 다시 쏠 수 있을 때까지
  sealT?: number; // 붉은 봉인 낙인: 남은 시간
  size?: number; // 그림 배율 (층주는 크게)
  wingK?: number; // 21차: 날개 배율 (택시 천사는 아주 크다)
  watch?: boolean; // 34차: 늘 주인공을 바라본다 (진료실의 유내)
  zb?: number; // 34차: 그리는 순서 덧셈 (그네 앉을판 위에 앉은 유내)
  ferum?: { arms: Sprite[] }; // 34차: 4층 대장장이 칼드렉 — 어깨 뒤의 두 팔 (망치 · 집게)
  murmur?: number; // 34차: 유내의 혼잣말 (시절 0·1·2)
  /** 22차: 서큐버스의 뿔 (머리 위에 따라 그린다) */
  horns?: Sprite;
  /** 33차: 악마의 꼬리 (환전상) */
  devTail?: Sprite;
  /** 37차: 꼬리가 나오는 높이 (발에서 위로 · 기본 17) */
  tailY?: number;
  /** 31차: 마스크 소녀의 짐 — 몸 뒤(under)·앞(over)에 겹치는 화염방사기와 바구니 */
  pack?: { under: Sprite; over: Sprite; vend?: HellVendor };
  raider?: boolean; // 4층부터의 습격 때 마을로 몰려든 괴물
  /** 76차: 길이 있는데 몇 초째 제자리면 (끼어서 못 움직임) — 길을 버리고 다시, 세 번 거듭되면 곁의 빈 칸으로 */
  stuck?: { x: number; y: number; t: number; n: number };
  /** 78차: 위험 지형에서 쌓인 피해 · 그것으로 쓰러졌다 (금방 다시) */
  hzAcc?: number; hzDead?: boolean;
  /** 99차: 장사꾼의 혼잣말 묶음을 따로 (10층부터의 악마 매점 직원 · 칼드렉) */
  vendMut?: string;
  kid?: boolean; // 26차: 떼의 곁가지 (재충) — 쓰러지거나 멀어지면 다시 나지 않는다
  /** 45차: 층주가 불러낸 졸개 · 층주가 성을 냈다 */
  summoned?: boolean; raged?: boolean;
  /** 45차: 싸움 중 다음 말을 할 수 있는 때 */
  barkT?: number;
  /** 45차: 지옥 정벌에 함께 온 노을 (쓰러지면 무릎 꿇었다가 다시 선다) */
  noeulAlly?: boolean;
  escort?: boolean; // 46차 예배 시간: 칼을 뽑고 곁에 선 노을
  prowlT?: number; // 46차 황색날개를 칭찬·선물하면: 칼을 뽑고 둘레를 어슬렁거리는 노을
  /** 45차: 기술 있는 층주의 불길 (발밑과 등 뒤에서 일렁인다) */
  bossGlow?: Sprite;
  brave?: boolean; // 27차: 맞으면 달아나지 않고 맞선다 (행인·관광객의 절반)
  hidden?: string | null; // 27차: 품에 숨긴 무기 (단검·권총) — 싸울 때 꺼낸다
  leave?: number; // 28차: 대문 앞의 유내가 약속 때문에 떠나는 중 (떠난 뒤 흐른 시간)
  gunman?: boolean; // 27차: 드물게 권총을 숨긴 센 행인
  fb?: string; // 31차 필드 보스 열쇠 (mafiaboss · bkkeater · rokk · gulon · merk · ferron)
  fbT?: number; // 다음 큰 공격까지
  evadeT?: number; // 91차: 자리로 돌아가는 동안(쫓기를 그만둔 괴물) — 맞지 않고 몸을 추스른다
  dash?: { fx: number; fy: number; tx: number; ty: number; t: number }; // 돌진 중
  helped?: boolean; // 29차: 행인과 싸우던 이 적을 내가 거들었다 (쓰러지면 선행)
  owe?: { t: number; ready: boolean }; // 34차: 내가 도와준 행인 — 얼마 뒤 다가와 말을 걸고, 누르면 사례를 한다
  ptier?: number; // 29차: 행인의 구역 셈 (0 = 우주새 문 앞 ~ 1 = 끝 구역) — 체력·주먹
  civ?: Civ; // 42차: 평범한 시민의 종류 (회사원 · 학생 · 아주머니 · 노인 · 노동자 · 클럽 경비 · 오토바이 기사 · 노점상)
  pray?: boolean; // 1층 악마상 앞에 엎드려 비는 영혼 · 46차 천국 성소의 회중
  choir?: boolean; // 46차 예배 때 벽가에 선 천사
  worship?: boolean; // 46차 천국 성소에 앉은 영혼
  twin?: 'boy' | 'girl'; // 46차 구름 위 옆집 쌍둥이
  /** 51차: 혼잣말 묶음 (t().mutter의 열쇠) — 지붕 빌딩의 센터장 · 직원 · 징벌국 · 민원인 · 승강기 경비 · 거니는 염소대왕 */
  mut?: string;
  /** 52차: 이 사람만 하는 혼잣말 (같은 무리의 줄을 나눠 가진 번호 — 두 사람이 같은 말을 하지 않게) · 이름표 · 순찰 범위 */
  lines?: number[];
  title?: string;
  cart?: (typeof HCART_KINDS)[number];
  job?: string; // 53차: 살펴보기에 쓰는 하는 일 (mut이 없는 이: 몰 손님 · 치안 천사 · 간수 …) // 52차 후속: 천국 수레 천사 (만나 빵 · 솜구름 사탕 · 생명 과일)
  patrol?: [number, number, number, number];
  /** 73차: 카운터 뒤 한 줄(i0~i1, j)을 오가는 점원 · 제자리(hi) */
  shuffle?: { i0: number; i1: number; j: number; hi: number };
  /** 113차 홍콩 거리 사람: 고가 밑 소인 때리는 할머니 · 자딘스 크레센트 노점 아주머니 · 장난감 노점 아저씨 · 길에 앉은 노인 */
  hkRole?: 'ritual' | 'hawker' | 'toys' | 'beggar';
  still?: 'sit' | 'lie' | 'lotus'; // 마을의 지친 영혼: 앉아 있거나 누워 있다 · 24차 가부좌 (경계의 완성자·카드 치는 천사)
  vend?: HellVendor | 'street' | 'massage' | 'bar' | 'heaven'; // 마을 장사꾼 · 19차 현실: 손수레 노점 · 마사지 호객 · 바 호객 · 21차 천국: 먹을 것을 파는 천사
  /** 19차: 호객원이 서 있는 가게 (건물 번호) */
  shopK?: number;
  /** 20차: 천국을 침공한 악마 (지옥문에서 나왔다) */
  invader?: boolean;
  pHitAt?: number; // 93차: 내가 마지막으로 때린 때 (구르마)
  hostAngel?: number; // 92차: 지옥문이 닫힌 뒤 하늘에서 내려온 천사 (온 지 몇 초)
  gateWarden?: boolean; // 93차: 지옥문 파수 천사 (여러 기기에 같은 모습으로)
  staffGuard?: boolean; // 93차: 아래층 계단 대기소 경비병 (직원 전용 통로)
  duel?: boolean; // 93차: 내려가려고 경비병과 붙는 중
  warnGate?: boolean; // 93차: 닫힌 위층 문을 넘으려는 이를 막아선 문지기
  flock?: boolean; // 93차: 위층 문이 열려 우르르 올라가는 영혼
  /** 94차: 정해진 길을 걷는다 (위층 계단을 오르는 나 · 영혼) — 막힌 칸도 지나고, fade 거리 동안 흐려지며, 끝나면 done */
  climb?: { pts: [number, number][]; k: number; speed: number; fade: number; done?: () => void; gone?: number };
  napEnd?: number; // 94차: 배부른 구르마가 깨는 때
  /** 21차 천국: 나를 따라오는 이성(구애) · 요리사(음식 권함) — 얼마쯤 따라오다 떠난다 */
  tail?: { kind: 'admire' | 'chef' | 'accubus'; t: number; cool: number; rep: number; stay?: boolean };
  /** 21차 천국: 종교시설 앞에서 행사에 오라고 외치는 천사 (건물 번호) */
  preach?: number;
  /** 21차 천국: 도시 끝의 택시 천사 */
  taxi?: boolean;
  /** 87차 현실 택시 기사: 거리 끝 승강장(city) · 공항 안 승강장(back) */
  cab?: 'city' | 'back';
  /** 88차 속죄의 회당 사제 (부활 원 곁 — 에틸라 샤워) */
  priest?: boolean;
  /** 88차 지옥 마을의 에틸라 전도사 · 가루를 타 먹는 영혼 */
  ethPreach?: boolean; ethEat?: boolean;
  /** 88차: 요금을 못 받은 공항 택시 기사 (쫓은 시간 · 멀어진 시간 · 떠날 때) */
  cabAngry?: { t: number; far: number; leave?: number };
  /** 122차 구타 유발자에게 먼저 덤빈 행인 · 영혼 (맞받아쳐도 죄가 아니다) · 소매치기를 당했다 */
  provoked?: boolean; picked?: boolean;
  taxiStop?: number; // 53차: 천국 택시 천사의 정류장 번호 (TAXI_STOPS)
  /** 19차: 외국인 관광객 (밝은 피부·검은 피부·동아시아) — 지갑이 두둑하다 */
  tour?: 'w' | 'b' | 'a';
  beg?: boolean; // 2층 층주 구르마: 먹을 것을 든 영혼에게는 싸우지 않고 조른다
  asleep?: boolean; // 배불러 잠든 구르마
  lingerT?: number; // 싸우다 나간 사람의 몸이 남아 있는 시간
  /** 41차 몹 나누기: 방장이 붙인 번호 · 손님 기기에서는 방장 몹을 비추는 거울 */
  nid?: number;
  mirror?: { tx: number; ty: number; d: Dir; seen: number; an: number; mv: boolean };
  /** 42차: 죽은 뒤 건너가는 장면에 나오는 이 (세상이 멈춘 동안에도 움직인다) · 미끄러지듯 가는 곳 · 일어서는 중 · 땅속으로 가라앉은 깊이 */
  actor?: boolean; glide?: { tx: number; ty: number; v: number }; riseT?: number; sink?: number;
  /** 43차: 마지막 일격에 날아가는 중 (포물선 높이 · 회전) */
  fly?: { t: number; dur: number; h: number; spin: number; mine?: boolean };
  /** 46차 후속: 쓰러지는 모습 (가까이 · 중간 · 멀리 날아감 · 지옥 괴물만 두 동강) */
  deathStyle?: 'near' | 'mid' | 'far' | 'split';
  /** 47차 쌍둥이 술래잡기: 술래인가 · 잠깐 내게 와서 노는 시간 */
  tagIt?: boolean; tagNear?: number;
  /** 47차 쓰레기장을 맡은 천사 */
  dumpAngel?: boolean;
  /** 47차 일당을 떼먹은 사장 (1 = 평범 · 2 = 아주 셈) — 내가 방을 나가기 전까지 칼 표시가 뜬다 · 떼인 돈 */
  stiffBoss?: 1 | 2; owed?: number;
  gestT?: number; // 42차: 고유 동작까지 남은 시간
  watchT?: number; // 43차: 노을이 다시 멀찍이 따라붙기까지
  marion?: { left: number; dmg: [number, number]; said?: number; kind?: number; skillT?: number };
  /** 60차 루카의 주문서로 길들인 짐승 (괴물 열쇠 · 이름) — 마리오네트 틀로 곁에서 싸운다 */
  petKey?: string; petName?: string;
  /** 60차 3단계 무형귀: 다음 모습 바꾸기까지 (초) */
  morphT?: number;
  /** 60차 반딧불이: 꽁무니 등불 */
  ffGlow?: Sprite; // 43차 마리오네트: 남은 초 · 한 대 피해 · 54차 종류(1 병정 돌격 · 2 무희 회전 베기 · 3 기사 막기)와 기술 대기
  burnT?: number; burnDps?: number; burnAcc?: number; // 44차 불화살: 타오르는 남은 시간 · 초당 피해
  claimT?: number; // 44차: 버려진 물건을 주우러 가는 중
  elite?: boolean; // 44차: 깊은 들판 · 층주의 터의 사나운 괴물
  feigned?: boolean; rumored?: boolean; revived?: boolean; reviveUp?: boolean; // 43차 5층: 상냥한 척 다가오는 중 · 소문을 냈다 · 실에 끌려 한 번 일어섰다 · 일어서는 중
  /** 43차: 천국 동물원 우리에 갇힌 악마·괴물·죄인 (우리 안쪽 칸 범위와 종류) */
  cage?: { i0: number; j0: number; i1: number; j1: number; kind: 'demon' | 'beast' | 'sinner' };
  pool?: [number, number, number, number]; // 53차 수영장 가를 거니는 사람
  repair?: number; // 54차 수리 천사 (다음 두드림까지)
  leadRing?: Graphics;
  wingOpen?: number; baseTint?: number; bowed?: boolean; // 54차 아큐버스 날개 펴짐 · 가면 빛깔
  /** 55차: 땅 위를 떠서 다닌다 (오르멧) · 발밑 그림자 · 가는 곳 · 세 번 베는 중 */
  drift?: boolean; hshadow?: Graphics; omEnd?: [number, number]; omCut?: number; omT?: number; omSaid?: boolean;
  /** 55차 현실 PK 대식자: 1 = 사람을 쳐서 온 것 · 2 = 사람을 죽여서 온 것(그 사람의 두 배) · 한 번에 주는 피해 */
  pk?: 1 | 2; pkDmg?: number;
  spar?: { dmg: [number, number]; home: [number, number]; hp0: number; refl?: boolean; rate?: number; reach?: number; ranged?: boolean; crit?: number; dr?: number; pots?: [string, number, number][]; potT?: number }; // 54차 도장 관장 대련 · 59차 거울 속 인간 (80차: 내 공격 간격 · 닿는 거리 · 치명 · 물약까지 그대로)
  reflBack?: boolean; // 80차: 결투가 끝난 거울 속 인간이 걸어서 거울로 돌아가는 중
  tempUntil?: number; // 80차: 소란 때 몰려온 경비병 (이 때가 지나면 돌아간다)
  repathN?: number; // 80차: 막혀서 길을 다시 찾은 횟수 (한 목적지에 두 번까지)
  ace?: boolean; shooter?: boolean; // 80차 싸우는 영혼: 베테랑 영혼(82차 이름) · 활이나 총을 쓰는 영혼
  /** 80차 습격: 마을 사람이 피신하기 전 자리 [x, y, 방향, 빠르기, 기다림] · 피신 중 · 돌아가는 중 · 천막에 숨음 */
  vhome?: [number, number, Dir, number, number]; vflee?: boolean; vback?: boolean; vhide?: boolean;
  /** 81차 치안 천사(싸우는): 내려오는 데 남은 시간(초) · −99 = 하늘로 돌아가는 중 */
  hguard?: boolean; landT?: number; waitCs?: number;
  standAt?: [number, number]; // 81차: 자리에 서 있던 이가 맞아 쓰러지면 일어날 때 이 자리로 돌아온다
  pkHurt?: boolean; // 81차: PK로 처음 맞은 이름 있는 이 (체력을 한 번 맞춘다)
  /** 81차 현실 가게: 총을 든 대식자 (가게에서 손을 든 자를 끝까지 쏜다) · 쓰러진 점원 대신 올 새 직원까지 남은 초 */
  gunEater?: boolean; newClerk?: boolean;
  /** 123차 지옥 로비 입구 반납 창구의 여직원 (철창 안) */
  pawn?: boolean;
  /** 83차 무에타이: 'm' 수쿰빗의 고수(현실) · 'f' 8층 무에타이 영혼(지옥 싸우는 영혼) */
  muay?: 'm' | 'f';
  /** 83차 주식 아저씨의 팻말 (앞 · 뒤 그림) */
  sign?: Sprite;
  /** 109차 파를로가 문 담배: 불씨 · 오르는 연기 (들이쉴 때 불씨가 밝아지고, 다 들이쉬면 크게 내뿜는다) */
  cig?: { glow: Sprite; puffs: { g: Graphics; t: number; life: number; vx: number; vy: number; r: number }[]; next: number; drag: number };
  maskPhase?: number; maskT?: number; maskSummons?: number; // 54차 마르시온 가면
  leader?: boolean; packLead?: Walker; // 54차 깊은 들판의 무리 우두머리 · 그를 따르는 무리
  /** 103차 칠흑의 막다른 길에 숨어 선 악마: 가만히 서 있다가 바로 앞에 오면 덮친다 (내다보는 쪽) */
  lurk?: Dir;
  /** 103차 천국 섬의 검은 염소: 사람은 거들떠보지 않고 암탉만 쫓는다 (쉬는 남은 초) */
  henChase?: boolean; restT?: number;
  /** 103차 서울 옛 동네의 한 권사 */
  kwonsa?: boolean;
  /** 103차 13층 아래 계단 앞의 인시토르 (나만의 싸움 — 남의 기기와 나누지 않는다) */
  insitor?: boolean;
  netActRef?: unknown; netActN?: number;
  blockT?: number; // 59차: 적에게 막혀 선 시간
  barT: number;
  repathT: number;
  home: [number, number];
  bubble?: Text;
  bubbleT: number;
}
interface Car {
  lane: Lane; x: number; speed: number; max: number;
  sprite: Sprite; ax: number; ay: number; honked: boolean; bubble?: Text; bubbleT: number;
  /** 19차: 내가 길을 막고 있는 시간 → 경적, 그다음엔 창문을 내리고 욕 */
  blockT?: number;
  /** 87차: 그려지는 줄 (차로를 갈아탈 때 한 줄씩 부드럽게 옮겨 간다) */
  vy?: number;
  /** 89차 시내 택시: 차 모델 · 택시인가 · 멈춰 선 남은 시간 · 내가 불러 세운 차 */
  model?: string; cab?: boolean; stopT?: number; hail?: boolean;
}
interface Coin { x: number; y: number; amount: number; sprite: Graphics; fromVictim: boolean; life: number; notes?: boolean; claimed?: boolean; sid?: number; taking?: boolean; pid?: number; owner?: string; until?: number; tag?: Text; takeT?: number; srv?: boolean; /** 80차: 경비병이 잡은 습격 괴물의 더미 — 아무나 줍고, 이 때까지 아무도 안 주우면 마을 사람이 가져간다 */ npcAt?: number; npcBy?: Walker }
/** 69차 나눔 더미: 쓰러진 괴물 둘레에 기여한 사람마다 떨어지는 몫 (o = 주인 아이디 · c 돈 / i 물건 · n 노전이면 1) */
interface PileSpec { id: number; x: number; y: number; o: string; c?: number; n?: number; i?: string; /** 79차: 방장이 서버에 적어 둔 더미 (주운 사람은 서버에 적힌 만큼 한 번만 받는다) */ s?: 1; /** 80차: 주인 없는 더미 (아무나 바로) */ f?: 1 }
interface BView { parts: Sprite[]; base: Texture; x: number; y: number; w: number; h: number; top: number; lx: number; ly: number; alpha?: Uint8Array; cv?: HTMLCanvasElement; b: Building; ghost?: { parts: Sprite[]; base: Texture; a: number; used: number }; /** 83차 광고판 전광판 (지금 붙은 광고 열쇠) */ bb?: { s: BBScreen; key: string }; /** 89차 거리 전광판 (면을 따라 자른 조각) */ mon?: Sprite[]; /** 96차 직원 전용 팻말 그림 */ signTex?: Texture; /** 115차: 거리 상가 그림(kit)으로 그린 건물 — 내 곁이면 1층으로 걷어낼 수 있다 */ kit?: boolean; /** 115차: 걷어낸 1층 그림 */ cut?: CutView }
/** 115차 건물 걷어내기: 내 곁 · 나를 가리는 건물의 1층 그림 (원래 높이 그림과 서로 엇갈려 나타나고 사라진다) */
interface CutView { parts: Sprite[]; base: Texture; a: number; hold: number; used: number; x: number; y: number; w: number; h: number; cv: HTMLCanvasElement; alpha?: Uint8Array; top: number; ly: number }
/** 89차 거리 전광판 그림 한 장 (테 포함) — 실제로 보이는 폭(약 110px)의 두 배 */
const MON_CW = 224, MON_CH = 132, MON_BZ = 7;
interface Floater { obj: Container; t: number; vy: number }
type LabelRef = { kind: 'shop' } | { kind: 'b'; k: number } | { kind: 'w'; w: Walker } | null;

/** 41차: 몹 나누기 — 보내는 길 (main.ts 가 net 함수를 넣는다) */
export interface MobOut {
  snap(l: unknown[]): void;
  desc(l: unknown[]): void;
  req(ids: number[]): void;
  hit(id: number, dmg: number, crit: boolean, kind: string): void;
  strike(to: string, id: number, dmg: number, crit: boolean, kind: string): void;
  kill(id: number, by: string): void;
  /** 52차: 방장 → 손님 — 몹의 말풍선 · 필드 보스 예고(땅의 붉은 표식) · 소매치기 */
  event?(ev: Record<string, unknown>): void;
  /** 69차 손님 → 방장: 이 나눔 더미를 줍겠다 */
  lootTake?(id: number): void;
}

/** main.ts 가 받는 일들 */
export interface WorldHooks {
  /** 87차: 택시 기사에게 말을 걸었다 — 거리 끝에서는 공항으로, 공항 안에서는 시내로 */
  cab?(where: 'city' | 'back'): void;
  /** 89차: 길에서 불러 세운 택시 곁에 닿았다 (행선지 고르기) */
  cabHail?(): void;
  /** 87차: 누른 쪽으로 걷지 못하고 서 있었다 — 그때 형편 한 줄 (관리자 정보 서랍에 남긴다) */
  stuck?(line: string): void;
  /** 55차 현실 PK: 오늘 해친 사람 수 (처음 친 사람이면 하나 더한다) */
  pkVictim?(rid: string): number;
  /** 55차: 대식자에게 쓰러졌다 — 장비 하나를 떨굴지 (떨굴 열쇠, 없으면 null) */
  eaterKill?(): string | null;
  /** 114차 PK 패널티: 이번 윤회의 악행만큼 쓰러질 때 장비 하나 (떨군 물건 열쇠) */
  karmaDrop?(): string | null;
  /** 55차 선한 현실인: 사람에게 맞아 위험해질 때 신앙의 가호(잠시 막힘) · 쓰러질 때 부활 */
  faithWard?(): boolean;
  pkResurrect?(): boolean;
  /** 78차: 지옥에서 신앙이 죽을 고비를 붙든다 (아주 드물게) */
  hellSave?(): boolean;
  money(n: number): void;
  /** 35차 소매치기가 지갑에서 빼 간다 — 실제로 빠진 돈 */
  stolen(n: number): number;
  deed(key: DeedKey, opt?: { floor?: number; share?: number }): void;
  /** 94차: 지옥에서 영혼(사람)을 쓰러뜨렸다 — 그 수만큼 죽음으로 쌓은 씻김이 지워진다 */
  hellKill?(): void;
  hp(hp: number, max: number): void;
  died(cause: 'car' | 'beaten' | 'hell' | 'suicide' | 'oremet' | 'starve'): void; // 50차 suicide = 지옥의 물 · 위험한 길에서 스스로 (씻김 횟수에 들지 않는다)
  menu(title: string, sub: string, options: { label: string; danger?: boolean; act: () => void }[], x: number, y: number): void;
  say(name: string, text: string, portrait?: PortraitSlot): void;
  /** 103차 13층: 인시토르 이벤트가 아직 남았나 · 계단 앞에 닿았다 · 쓰러뜨렸다 */
  insitorDue?(): boolean;
  insitorEvent?(): void;
  insitorDown?(): void;
  /** 막지 않는 짧은 알림 (위쪽에 잠깐) */
  notice(text: string): void;
  /** 21차: 넘치는 체력 (마사지) 표시 */
  over(n: number): void;
  /** 118차 비즈니스석 덤 체력: 남은 값이 바뀌었다 · 처음 값을 묻는다 */
  buff?(n: number): void;
  buffGet?(): number;
  nav(label: string | null): void;
  wear(kind: 'weapon' | 'armor'): void; // 30차 내구도
  hutDoor(which: 'mine' | 'twins'): void; // 46차 구름 위 오두막 문 앞
  /** 52차 천국의 지붕 빌딩: 번호표 기계 앞 · 창구 앞 · 배식대 앞에 섰을 때 */
  palaceSpot(kind: 'ticket' | 'counter' | 'buffet' | 'scrawl'): void;
  deptDoor(dept: number): void; // 53차: 지붕 빌딩 복도의 문 → 그 국의 방
  discard(name: string): void; // 53차: 쓰레기장 천사에게 버리기
  dumpGoldAsk?(): void;
  telescope?(): void; // 54차 섬 가장자리 망원경
  pastItem?(): string | null; // 54차 쓰레기장: 오늘 찾을 지난 생 물건 (없으면 null)
  pastFound?(key: string): void;
  arrowBack?(): void; // 54차 땅에 박힌 화살을 다시 줍는다
  sparEnd?(win: boolean): void;
  /** 59차 6층 거울 속 인간과의 결투가 끝났다 (내가 이겼나) */
  reflEnd(win: boolean): void;
  /** 80차: 거울 속 인간이 똑같이 지닐 회복 물약 [키, 회복량, 개수] */
  reflPotions?(): [string, number, number][];
  /** 80차: 같은 파티 · 같은 길드 사람 (PK를 켜도 칠 수 없다) */
  friendly?(rid: string, info?: RemoteInfo): boolean;
  /** 80차: 살펴보기 한 번이 끝났다 (돋보기 단추를 끈다) */
  inspectDone?(): void;
  /** 114차 후속: 링크가 걸린 광고를 눌렀다 */
  adLink?(item: AdItem): void;
  /** 59차 7층 감옥문: 열쇠를 쓸까? (쓰면 true — 건너간다) · 검은 바다: 몸을 던질까? */
  gateAsk(): Promise<boolean>;
  seaAsk(): Promise<boolean>;
  ferrisDate?(mode: 'lover' | 'friend' | 'family' | 'alone'): void; // 54차 아큐버스와 대관람차 // 54차 도장 관장과 맨손 대련이 끝났다
  /** 54차 떨군 물건 나누기: 서버에 올리기 · 이 구역 목록 · 줍기 (먼저 줍는 사람이 가진다) */
  dropShare?(x: number, y: number, kind: 'item' | 'notes', item: string, qty: number, life: number): Promise<number | null>;
  dropList?(): Promise<{ id: number; x: number; y: number; kind: 'item' | 'notes'; item: string; qty: number; owner: string; left: number }[] | null>;
  dropTake?(id: number): Promise<{ ok: boolean; kind?: string; item?: string; qty?: number } | null>; // 54차: 쓰레기장에 버려진 천국 돈 총액을 물어 금빛 더미를 키운다
  heavenTaxi(stop: number): void; // 53차: 천국 택시 천사 (정류장 사이)
  /** 52차 실내 몰: 가게 앞(0 · 1 · 2) · 에스컬레이터 앞에 섰을 때 */
  mallSpot(kind: number | 'esc'): void;
  twinsTalk(): void; // 46차 쌍둥이와 이야기
  /** 31차 필드 보스: 이 구역에 나와 있어야 할 보스 (자리·체력이 있으면 그대로) */
  fieldBoss(zoneId: string): { key: string; i?: number; j?: number; hp?: number }[];
  fbossAt(key: string, i: number, j: number, hp: number): void;
  fbossDown(key: string, mine: boolean): void;
  /** 31차 염소대왕: 말을 걸면 상담 (떨어진 자들의 상담자 — 싸우지 않는다) */
  goatKing(): void;
  /** 48차: 층을 거니는 염소대왕과 이야기 */
  goatKingWalk(): void;
  /** 33차: 염소대왕의 방 환전상 오볼로 */
  changer(): void;
  /** 59차 염소대왕의 몸종 그레테 · 7층 열쇠공 · 6층 거울 속 인간 · 7층 잠긴 문 */
  grete(): void;
  clavis(): void;
  reflection(force?: boolean): void; // 81차 force = PK로 거울을 쳤다 (곧바로 결투)
  /** 60차 8층 루카 · 9층 템포 · 떠도는 반딧불이 */
  luka(): void;
  tempo(): void;
  firefly(): void;
  /** 60차 길들인 짐승: 지금 데리고 있는 것 (구역을 옮겨도 따라온다) · 떠났다 */
  petNow(): { key: string; until: number } | null;
  petGone(why: 'time' | 'dead'): void;
  /** 31차: 쏘는 무기에 쏠 것이 없을 때 알림 (화살·탄약·연료·빼 둠) */
  noShots(): void; // 30차: 길 안내 켜짐(이름) · 꺼짐(null) — 화면의 '길 안내 끄기' 칩
  /** 19차: 종교시설의 가장 높은 이 — 능력치 되돌리기 */
  elder(name: string): void;
  /** 19차: 일을 마쳤다 — 번 돈을 받거나(stiffed=false), 사장에게 떼이고 쫓겨났다 */
  wage(n: number, where: string, stiffed: boolean): void;
  /** 19차: 구역 끝으로 걸어 나감 (서쪽·동쪽 이웃 구역으로). x·y = 지금 구역의 연속 좌표 */
  edge(dir: 'w' | 'e', x: number, y: number): void;
  work(state: { name: string; earned: number } | null): void;
  /** 116차 일자리: 이 가게의 공고(시급 폭) · 내 일터인가 (main이 지금 시각 · 내 기록으로 정한다) */
  jobOpt?(k: number): { post?: { lo: number; hi: number }; mine?: { wage: number } } | null;
  /** 116차: 공고를 눌렀다 (공고 창) · 일터 문 앞에서 '퇴사하기' */
  jobPost?(k: number): void;
  jobQuit?(): void;
  /** 116차: 일하러 가도 되나 (닫힌 시간 · 일터가 아님이면 main이 알리고 null) — 하루를 꽉 채울 때 깎일 체력(최대 체력의 몫) */
  jobStart?(k: number): { drain: number } | null;
  /** 116차: 일하는 동안 매 틱 — main이 받을 돈 · 피로 · 근무 시간을 쌓는다. done = 8시간을 채웠다 */
  jobTick?(dt: number): 'go' | 'done' | 'none';
  /** 122차 환생 특성 (traits.ts 키) — 걸음 · 범죄자 · 구타 유발 · 비폭력 · 성인 · 악마 · 전과자 */
  trait?(): string;
  /** 122차 소매치기: NPC 주머니 (주사위 · 돈은 main이) — 됐으면 빼낸 몫의 글, 실패면 null */
  pickNpc?(hell: boolean): { ok: boolean; line: string };
  /** 122차: 범죄를 저질렀다 (소매치기 · 악행 기록은 main이) */
  pickDeed?(): void;
  useAmmo(): boolean;
  store(kind: StoreKind, name: string, cuisine?: string): void;
  /** 걸어서 자리를 뜨면 가게·은행 창을 닫는다 */
  away(): void;
  /** 61차: 장면 갱신 중 난 오류 (게임은 멈추지 않고 이어 간다) — 관리자 화면에 알린다 */
  tickError?(msg: string): void;
  person(id: string, info: RemoteInfo, x: number, y: number, attack: () => void): void;
  /** 누른 건물·가까이 온 가게의 이름을 화면 위쪽에 잠깐 보여 준다 */
  place(name: string, sub: string): void;
  /** 113차 홍콩 거리 사람에게 말을 걸었다 (타소인 · 노점 · 장난감 · 적선) */
  hk?(role: 'ritual' | 'hawker' | 'toys' | 'beggar', name: string): void;
  /** 113차: 타소인을 받은 뒤 한동안 소매치기 · 사채 수금원이 붙지 않는다 */
  ward?(): boolean;
  /** 은행 창구 */
  bank(name: string): void;
  /** 다른 사람을 때렸다 (맞은 사람 기기로 알린다) */
  pvpHit(to: string, dmg: number, crit: boolean, kind: string): void;
  /** 다른 사람에게 쓰러졌다 (때린 사람에게 알린다: 떨어뜨린 돈, 내가 범죄 표시였는지) */
  pvpDown(by: string, cash: number, wasCriminal: boolean): void;
  /** 지금 들고 있는 돈 (쓰러질 때 떨어뜨림) */
  cash(): number;
  /** 지옥: 계단·파샤르 */
  hellAct(kind: 'up' | 'down' | 'pashar' | 'talus' | 'pawn'): void;
  /** 25차: 지옥 1층 마스크 팔이 소녀의 바구니 */
  maskGirl(): void;
  yunaeOut(): void; // 28차: 대문 앞의 20대 유내에게 말을 건다
  thanks(n: number): void; // 34차: 도움받은 행인의 사례 (돈)
  /** 48차: 사례로 물건을 쥐여 주거나(item) 길을 알려 준다(tip — 그 건물 이름) */
  passerGift(kind: 'item' | 'tip', name?: string): void;
  /** 26차: 초심자 야구 배트를 떨어뜨려도 되나 (돈·장비 없음 · 아직 받은 적 없음) */
  beginnerBat(): boolean;
  /** 지옥: 층주를 쓰러뜨렸다 */
  /** 44차: 층주가 쓰러졌다 — killer: 'me' · 다른 영혼 이름 · '' (누군지 모름) */
  bossDown(floor: number, killer: string): void;
  /** 지옥: 노전을 주웠다 */
  notes(n: number): void;
  /** 천국: 환생관 · 황색날개 · 빈 우주새 · 천국에서 손을 듦 */
  heavenAct(what: 'officer' | 'yellowwing' | 'shop' | 'assault' | 'subdued' | 'terrace' | 'taxi' | 'ceremony' | 'noeul' | 'lift' | 'scope'): void;
  /** 46차 천국 놀이기구 앞 (대관람차 · 회전목마 · 롤러코스터) */
  /** 47차 공항: 거리 끝의 공항 가는 정류장 · 출입국 심사대 앞 */
  immig(): void;
  /** 47차 홍보 말풍선을 눌렀다 (그 사람의 프로필) */
  promo(username: string): void;
  /** 47차 침대 곁에 섰다 (구름 위 오두막 · 현실의 집) */
  bed(room: string): void;
  /** 46차 아큐버스(연인)와 데이트 장소에 머물렀다 */
  accDate(key: string, x: number, y: number): void;
  /** 35차 아큐버스에게 말을 건다 */
  accubus(name: string): void;
  /** 21차 천국: 천사·요리사가 권하는 음식 (먹어도 아무 효과 없다) */
  heavenFood(from: string, cart?: (typeof HCART_KINDS)[number]): void;
  /** 21차: 안내천사 황색날개를 놓쳤다 */
  ywLost(): void;
  /** 44차: 지옥에서 선 곳이 바뀌었다 (마을 · 층계 대기소 · 광산 작업장 · 깊은 들판 · 층주의 터) */
  hellArea(key: string, floor: number): void;
  /** 베스크에게 진 빚 (남은 노전) */
  debt(): number;
  /** 미납귀가 떨어진 노전을 물어 갔다 (빚에서 뺀다) */
  debtEat(n: number): void;
  /** 건물 문 앞에 닿았다: 안으로 (out = 나왔을 때 설 자리, chaser = 쫓아오던 대식자) */
  enterBuilding(k: number, out: { i: number; j: number }, chaser: { monster: boolean; hp: number } | null, work?: boolean): void;
  /** 24차: 서울 달동네, 내 집으로 가는 골목 들머리에 들어섰다 */
  homeAlley(): void;
  /** 방의 나가는 매트를 밟았다 */
  leaveBuilding(): void;
  /** 방의 직원에게 말을 걸었다 */
  clerk(): void;
  /** 지옥: 괴물이 떨어뜨린 물건을 주웠다 */
  loot(key: string, n?: number): void;
  /** 69차: 땅에서 주운 돈 · 괴물이 떨군 물건 (파티면 나눈다 · 주사위) — 없으면 money/notes/loot 로 */
  pickCash?(amount: number, notes: boolean, src?: string): void;
  /** 71차: 지금 다치지 않는 때인가 (다시 들어올 때 로고가 떠 있는 동안) */
  shielded?(): boolean;
  pickLoot?(key: string, n: number, src?: string): void;
  /** 79차 나눔 검증: 로그인했고 서버가 받는가 · 더미를 서버에 적기 · 서버에 적힌 더미 받기 */
  shareOn?(): boolean;
  sharePut?(rows: { sid: string; cash?: number; notes?: boolean; item?: string; n?: number }[]): void;
  shareTake?(sid: string): Promise<{ r: 'ok'; cash: number; notes: boolean; item: string | null; n: number } | { r: 'off' | 'none' | 'taken' | 'net' }>;
  /** 45차: 쓰러져 떨군 물건을 아무도 줍지 않았다 — 보관 우리로 (되찾을 땐 비싼 수수료) */
  lostItem(key: string, n?: number): void;
  /** 93차: 이 층의 위층 문이 이 영혼에게 열려 있나 (층주를 쓰러뜨렸거나 쓰러지는 걸 봤다) */
  gateOpen?(): boolean;
  /** 93차: 내려가려고 경비병과 붙은 싸움이 끝났다 (이겼나) */
  staffDuel?(won: boolean): void;
  /** 93차: 직원 전용 문 경비병에게 말을 걸었다 */
  staffGuard?(name: string): void;
  /** 45차: 정벌 중 노을에게 말을 걸었다 */
  crusadeTalk(): void;
  /** 61차 후속: 정벌 강제 귀환 — hurt = 노을이 쓰러지기 전에 · gk = 염소대왕과 맞닥뜨림 · apostle = 사도(오르멧)와 맞닥뜨림 */
  crusadeForced?(why: 'hurt' | 'gk' | 'apostle'): void;
  /** 61차 후속: 노을의 남은 체력 (장면을 다시 열어도 그대로 — 차지 않는다) */
  noeulHp?(hp: number): void;
  /** 지옥 마을 장사꾼과 거래 */
  vendor(kind: HellVendor): void;
  /** 2층 구르마에게 먹이를 준다: 준 개수와 누적을 돌려준다 */
  feedGurma(): { gave: number; total: number; full: boolean; nap?: number };
  /** 94차: 잠든 구르마가 깼다 (다시 굶주린다 — 먹인 수를 처음부터) */
  gurmaWake?(): void;
  /** 95차: 층주가 엘리베이터로 돌아왔다 (위층 문이 다시 닫힌다) */
  bossBack?(floor: number): void;
  /** 가방에 먹을 것이 있는가 (구르마가 덤비지 않고 조른다) */
  hasFood(): boolean;
  /** 52차: 천국 음식을 갖고 있나 · 먹이를 줬다 (동물 · 우리 안의 인간 · 괴물) — 하나 줄이고 true */
  hasHeavenFood(): boolean;
  /** 52차: 베스크에게 진 빚 (노전) · 악행 비율(%) */
  beskDebt(): number;
  karmaPct(): number;
  fed(who: 'animal' | 'sinner' | 'monster'): boolean;
}
export interface Gear { /** 88차: 불붙은 근접 무기 (노을의 냄비) — 맞은 상대가 탄다 */ burn?: boolean; /** 50차 등 칸: 위험 지형 피해를 줄이는 비율 · 괴물이 알아채는 거리를 줄이는 비율 */ hazard?: number; quiet?: number; /** 44차 시위에 건 화살의 효과 */ arrowFx?: 'pierce' | 'fire' | 'slow' | 'drain'; atk: number; /** 101차 든 무기의 강화 단계 (악마에게 주는 한 대 배수) */ wenh?: number; def: number; dr?: number; /** 42차: 강화 3단계마다 공격 간격이 짧아진다 (0.98 · 0.96 …) */ haste?: number; ranged: boolean; /** 122차 격투선수 지망생: 맨손이면 발차기가 섞인다 */ kick?: boolean; /** 31차: 쏘는 무기인데 화살·탄약·연료가 없다 (휘둘러 치지 않는다) */ dry?: boolean; flame?: boolean; range?: number; rate?: number; /** 35차: 채찍·창 — 근접인데 이만큼 떨어져서 때린다 */ reach?: number; weapon: string | null; armor: string[] }

/** 87차 택시 기사 차림 (서울: 남색 점퍼 · 방콕: 하늘색 셔츠) */
function cabLook(seoul: boolean, hk = false): Look {
  if (hk) return { sex: 'm', build: 2, skin: 0, hair: 5, hairColor: 1, top: 0, bottom: 0, outfit: 'casual', cols: { 3: '#f2f0ea', 4: '#3a3a40', 5: '#1a1a1a', 9: '#f2f0ea' } }; // 113차 홍콩: 흰 셔츠의 나이 든 아저씨
  return seoul
    ? { sex: 'm', build: 1, skin: 0, hair: 0, hairColor: 2, top: 0, bottom: 0, outfit: 'casual', cols: { 3: '#3a4a62', 4: '#2a2a30', 5: '#1a1a1a', 9: '#3a4a62' } }
    : { sex: 'm', build: 1, skin: 1, hair: 1, hairColor: 0, top: 0, bottom: 0, outfit: 'casual', cols: { 3: '#8ab8dc', 4: '#2a2c34', 5: '#1a1a1a', 9: '#8ab8dc' } };
}
// ───────────────────────── 31차 필드 보스 ─────────────────────────
type FbPattern = 'charge' | 'ring' | 'pull' | 'leap' | 'coins' | 'slam' | 'pillars' | 'summon' | 'rain'; // 45차 summon = 졸개를 불러낸다 · rain = 하늘에서 불붙은 재가 쏟아진다
interface FbDef { hp: number; dmg: [number, number]; size: number; passive: boolean; patterns: FbPattern[]; every: number; cash?: [number, number]; loot: [string, number][]; shards?: number; deed: DeedKey; col: number }
/** 수쿰빗: 마피아 두목(필드 보스) · 방콕의 대식자(최후 보스) — 먼저 덤비지 않는다. 지옥: 층마다 하루 한 번 (설정집의 핵심 공격 두 가지) */
/** 43차: 층주와 필드 보스가 너무 약했다 — 혼자서는 1층 층주도 버거운 수준으로 (한 대가 체력의 6~10%, 깊을수록 더) */
const FB_HIT = 2.4, BOSS_HIT = 2.6;
/**
 * 45차 층주의 기술 (필드 보스와 같은 틀). 1층 아쉬갈은 환생 전 마지막 관문 — 기술 여덟, 체력이 반 아래면 성을 내어 더 자주 쓴다.
 * hp · loot · deed는 쓰지 않는다 (층주 값은 MONSTERS)
 */
const BOSS_SK: Record<string, FbDef> = {
  ashgal: { hp: 0, dmg: [24, 36], size: 0, passive: false, patterns: ['slam', 'charge', 'ring', 'pull', 'pillars', 'leap', 'summon', 'rain'], every: 5.5, loot: [], deed: 'fbossHell', col: 0xff6a1a },
  // 60차: 6~9층 층주의 기술 (설정의 모습대로 세 가지씩)
  lilmir: { hp: 0, dmg: [40, 54], size: 0, passive: false, patterns: ['summon', 'ring', 'pull'], every: 6, loot: [], deed: 'fbossHell', col: 0xc8e0ff },
  dorkain: { hp: 0, dmg: [42, 58], size: 0, passive: false, patterns: ['pull', 'slam', 'pillars'], every: 6, loot: [], deed: 'fbossHell', col: 0x7ad0d0 },
  fenrza: { hp: 0, dmg: [44, 60], size: 0, passive: false, patterns: ['charge', 'leap', 'summon'], every: 5.5, loot: [], deed: 'fbossHell', col: 0xffd04a },
  crovel: { hp: 0, dmg: [46, 62], size: 0, passive: false, patterns: ['ring', 'pillars', 'pull'], every: 6, loot: [], deed: 'fbossHell', col: 0xd8b048 },
  // 103차 인시토르: 울림이 둥글게 번지고(ring) · 끌어당기고(pull) · 땅에서 솟고(pillars) · 불붙은 재가 쏟아진다(rain) — 13층 층주 무형왕만큼
  insitor: { hp: 0, dmg: [58, 78], size: 0, passive: false, patterns: ['ring', 'pull', 'pillars', 'rain'], every: 5.2, loot: [], deed: 'fbossHell', col: 0xff6a2a },
};
// 103차: 1~2층 필드 보스를 혼자서는 버거운 선으로 (로크 6,400 → 10,500 · 굴론 7,000 → 11,500), 층마다 5~8%씩 고르게 (13층 널 26,000 → 22,600 — 무기 폭을 좁힌 몫)
export const FB: Record<string, FbDef> = {
  mafiaboss: { hp: 2600, dmg: [20, 32], size: 1.2, passive: true, patterns: ['coins', 'charge'], every: 7, cash: [600, 1400], loot: [['pistol', 0.3], ['rifleammo', 0.4], ['diary', 0.5]], deed: 'fbossDown', col: 0xffd24a },
  bkkeater: { hp: 7200, dmg: [34, 52], size: 1.45, passive: true, patterns: ['pull', 'ring', 'charge'], every: 6, cash: [2000, 4000], loot: [['katana', 0.25], ['shinsakuto', 0.08], ['firstaid', 0.8]], deed: 'fbossFinal', col: 0xc83a2a },
  rokk: { hp: 10500, dmg: [30, 44], size: 1.5, passive: false, patterns: ['charge', 'ring'], every: 6.5, loot: [['ashhide', 0.45]], shards: 2, deed: 'fbossHell', col: 0xb8b0a4 },
  gulon: { hp: 11500, dmg: [32, 46], size: 1.85, passive: false, patterns: ['pull', 'leap'], every: 6.5, loot: [['gulonstone', 0.45]], shards: 2, deed: 'fbossHell', col: 0xc8e05a },
  merk: { hp: 12000, dmg: [32, 46], size: 1.65, passive: false, patterns: ['coins', 'slam'], every: 6, loot: [['redseal', 0.45]], shards: 3, deed: 'fbossHell', col: 0xf2c84a },
  ferron: { hp: 12600, dmg: [34, 48], size: 1.55, passive: false, patterns: ['slam', 'pillars'], every: 6, loot: [['heartstone', 0.45]], shards: 3, deed: 'fbossHell', col: 0xff7a1a },
  // 48차 6~13층 필드 보스 (설정집의 핵심 공격 둘 · 전리품) — 층이 열리면
  irene: { hp: 13500, dmg: [36, 50], size: 1.9, passive: false, patterns: ['summon', 'ring'], every: 5.5, loot: [['twinshard', 0.45]], shards: 3, deed: 'fbossHell', col: 0xc8e0ff },
  varg: { hp: 14400, dmg: [38, 54], size: 1.5, passive: false, patterns: ['pull', 'leap'], every: 5.5, loot: [['sunkgreaves', 0.25]], shards: 4, deed: 'fbossHell', col: 0x7ad0d0 },
  ornel: { hp: 15300, dmg: [40, 56], size: 1.45, passive: false, patterns: ['charge', 'pillars'], every: 5, loot: [['blackantler', 0.45]], shards: 4, deed: 'fbossHell', col: 0x8a6a3a },
  temrok: { hp: 16000, dmg: [42, 58], size: 1.5, passive: false, patterns: ['ring', 'slam'], every: 5, loot: [['stilledhand', 0.45]], shards: 4, deed: 'fbossHell', col: 0xf2d27a },
  molden: { hp: 17000, dmg: [44, 60], size: 2.1, passive: false, patterns: ['rain', 'pillars'], every: 5, loot: [['rotcore', 0.45]], shards: 5, deed: 'fbossHell', col: 0xe0c84a },
  nomel: { hp: 18000, dmg: [46, 62], size: 2.0, passive: false, patterns: ['rain', 'pull'], every: 4.8, loot: [['blankcloak', 0.2]], shards: 5, deed: 'fbossHell', col: 0xf4f0e6 },
  argon: { hp: 19500, dmg: [50, 66], size: 2.2, passive: false, patterns: ['charge', 'summon'], every: 4.8, loot: [['crownlessshield', 0.2], ['thronetear', 0.008]], shards: 6, deed: 'fbossHell', col: 0xc8a040 },
  nullmaw: { hp: 22600, dmg: [56, 74], size: 2.3, passive: false, patterns: ['pull', 'ring'], every: 4.5, loot: [['abysscore', 0.45], ['starlessring', 0.006]], shards: 8, deed: 'fbossHell', col: 0x7a4aff },
  manette: { hp: 13000, dmg: [36, 50], size: 2.0, passive: false, patterns: ['pull', 'slam', 'ring'], every: 5.5, loot: [['manettethread', 0.45], ['porcelainmask', 0.3]], shards: 3, deed: 'fbossHell', col: 0xf2eee6 }, // 43차 5층 실의 어미: 실로 끌어당기고 내리찍는다
};

const PED_COUNT = 14;
/**
 * 42차: 현실은 범죄 도시가 아니다 — 평범한 시민이 대부분이고, 그들이 신경을 긁는다. 건드리면 종류마다 다르게(어떤 이는 아주 세게) 맞선다.
 * w = 나올 몫 · hp/dmg = 보통 행인 대비 · brave = 맞서는 확률 · vis/hid = 들고 다니는(보이는/숨긴) 무기와 그 확률 · rally = 같은 무리가 몰려온다
 */
export type Civ = 'office' | 'student' | 'auntie' | 'elder' | 'worker' | 'bouncer' | 'rider' | 'vendor';
const CIV: Record<Civ, { w: number; hp: number; dmg: number; brave: number; vis?: [string, number]; hid?: [string, number]; rally?: boolean }> = {
  office: { w: 18, hp: 0.85, dmg: 0.8, brave: 0.25 },
  student: { w: 12, hp: 0.75, dmg: 0.75, brave: 0.3 },
  auntie: { w: 13, hp: 1.0, dmg: 1.2, brave: 0.65, vis: ['umbrella', 0.45] },
  elder: { w: 8, hp: 0.6, dmg: 0.7, brave: 0.4, vis: ['umbrella', 0.4] },
  worker: { w: 11, hp: 1.9, dmg: 2.3, brave: 0.92, vis: ['wrench', 0.55] },
  bouncer: { w: 5, hp: 2.8, dmg: 3.0, brave: 1, hid: ['knife', 0.3] },
  rider: { w: 12, hp: 1.5, dmg: 1.7, brave: 0.85, rally: true },
  vendor: { w: 9, hp: 1.35, dmg: 2.1, brave: 0.85, hid: ['knife', 0.7], rally: true },
};
const THUG_COUNT = 4;
// 17차: 불량배보다 센 거리의 적 — 강도(복면·후드·더플백) · 마피아(정장·선글라스·권총). 남녀 모두
const ROBBER_COUNT = 3;
const MAFIA_COUNT = 2;
const DRUNK_COUNT = 5; // 현실: 비틀거리며 시비 거는 취객 (약한 적)
const ANGEL_COUNT = 5;
const MAX_CARS = 20; // 22차: 70 → 30 (차가 너무 많고 겹쳤다) · 88차: 30 → 20 (지금의 3분의 2)
export const PLAYER_MAX_HP = 1000;
/** 방콕 최저임금 하루 ฿400 (8시간) */
export const WAGE_PER_HOUR = 400 / 8;
/** 42차: 현실의 돈은 일해서 번다 — 일하는 동안은 5분이 한 시간 (116차: jobs.ts JOB_HOUR_SEC) */
/** 32차: 서울(강남) 시급 = 한국 최저임금 ₩10,320 (2026) → 방콕(하루 ฿400 ÷ 8시간) 의 약 5.2배 */
/** 32차: 쓰러진 사람이 든 무기를 떨어뜨릴 보통 확률 (25%는 너무 잦다 — 5%, 총은 2%) */
// 42차: 주운 배트를 팔아 큰돈을 버는 게 너무 쉬웠다 (5% → 1.5%) · 122차: 무기 · 권총 드랍 확률은 도시마다 관리자 설정(gamecfg realDropCfg · 기본 1.5% · 0.6%)
export const SEOUL_WAGE = 10320 / 40 / WAGE_PER_HOUR;
export const ATK_INTERVAL = 0.62; // 6차: 더 빠르게 · 114차: 영혼 창의 초당 피해도 이것으로
const HGUARD_MAX = 6; // 81차: 한꺼번에 내려오는 싸우는 치안 천사의 최대 수
/** 81차: PK를 켜면 칠 수 있게 된 이름 있는 이들 (맞서지 않고 움찔 · 쓰러지면 1분 뒤 그 자리에서 일어난다) */
const NAMED_PK = new Set<string>(['changer', 'clavis', 'luka', 'tempo', 'firefly', 'mollo', 'nameless', 'regal', 'starcounter', 'maskgirl', 'yunae', 'stockman']); // 83차 주식 아저씨
/** 81차: 쓰러진 현실 가게 점원 — 가게(방 종류 · 건물 번호 · 이름)마다 새 직원이 오는 시각 (방을 나갔다 와도 이어진다) */
const CLERK_OUT = new Map<string, number>();
const GUN_EATER_LOOK: Look = { sex: 'm', build: 1, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'suturer' };
/** 83차 수쿰빗의 무에타이 고수 (몽콘 · 쁘라찌앗 · 붉은 트렁크) · 8층 무에타이 영혼 (검정 · 금빛) · 강남 주식 아저씨 (흰 트레이닝복 · 마스크 · 백발) */
const MUAY_LOOK: Look = { sex: 'm', build: 1, skin: 2, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'muaythai', cols: { 1: '#b98258', 2: '#1c1612', 3: '#b98258', 4: '#a8262a', 9: '#f2e6c0', 10: '#efe9dc', 12: '#c8302e', 13: '#e2c45a' } };
/** 103차 인시토르: 잿빛 도는 검붉은 살 · 칠흑 머리 · 검은 긴 옷(검붉은 안감) · 붉은 금빛 눈 · 검은 뿔 · 검은 손톱 */
const INSITOR_LOOK: Look = { sex: 'f', build: 1, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'insitor', cols: { 1: '#9a7078', 2: '#1a121c', 3: '#2e1e28', 4: '#3a1c26', 5: '#1a1014', 6: '#ff6a2a', 9: '#8a2a32', 12: '#ffa04a', 13: '#b8a68a', 14: '#1e1820', 15: '#120c0e' } }; // 어둠 속에서도 몸이 보이게 조금 밝게 · 뿔은 바랜 뼈빛
/** 103차 한 권사: 남색 재킷 · 치마 · 흰 셔츠 · 남색 구두 · 검은 머리 · 진주 귀걸이 */
const KWONSA_LOOK: Look = { sex: 'f', build: 1, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'kwonsa', cols: { 1: '#e8c4a4', 2: '#1e1814', 3: '#232c48', 4: '#232c48', 5: '#1c2238', 9: '#f2eee6', 12: '#f6f2e8', 14: '#2a2e3a' } };
const MUAYF_LOOK: Look = { sex: 'f', build: 1, skin: 1, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'muaythaif', cols: { 1: '#d6ad8a', 2: '#16121a', 3: '#1d1c26', 4: '#1d1c26', 9: '#d8b24a', 10: '#eceef4', 12: '#d8b24a', 13: '#eceef4' } };
const STOCK_LOOK: Look = { sex: 'm', build: 1, skin: 1, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'stockman', cols: { 1: '#d8b08c', 2: '#cfcbc2', 3: '#ecebe6', 4: '#24408a', 5: '#7a7670', 9: '#f4f4f0', 10: '#d6d6cf' } };
/** 83차: 고수가 사는 곳 (아속 사거리 · 광고판 건물 앞 인도) · 주식 아저씨가 외치는 곳 (테헤란로 강남역 쪽 인도) */
const MUAY_HOME: Record<string, [number, number]> = { 'bkk-asok': [111, 99] };
const STOCK_HOME: Record<string, [number, number]> = { 'seoul-gangnam': [196, 278] };
/** 55차: 층마다 더해지는 괴물 피해 — 1~5층은 한 층에 15%씩(예전 25%), 6층부터는 25%씩. 괴물 자체가 층마다 세지므로 두 번 얹히지 않게 */
/** 56차: 콘도 · 아파트 안의 회복은 다른 쉼터의 세 배 (어떤 쉼보다 빠르다 — 약 50초면 다 찬다) */
const HOME_REST = 3;
/** 56차 마피아 여섯 벌: 검은 정장 남·녀 · 짙은 보라 정장 · 흰 정장(드물게) — 피부 두 가지, 넥타이 붉은색/금색 */
/** 100차 지옥 1층 밀수업자 파를로 */
/** 105차 통행국 서기 — 관유 매점 악마 직원(demonmerchant)과 같은 몸, 잿빛 살갗 · 먹빛 겉옷 · 바랜 놋쇠 */
const SCRIBE_LOOK: Look = { ...DEMON_MERCHANT_LOOKS[0], cols: { ...DEMON_MERCHANT_LOOKS[0].cols, 1: '#a4a4ae', 3: '#4c5870', 4: '#3e4048', 5: '#2c2c34', 7: '#6a6458', 10: '#efe6d0', 12: '#b8a070', 13: '#8a6a3a' } };
// 109차 파를로: 전용 몸 — 크림 베이지 정장 · 흰 셔츠 · 갈색 바탕에 푸른 줄 넥타이 · 검은 곱슬머리 · 짙은 콧수염 · 입에 문 담배 (연기는 cigFx)
const PARLO_LOOK: Look = { sex: 'm', build: 2, skin: 1, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'parlo', cols: { 1: '#c99a72', 2: '#16110e', 3: '#cdbb9c', 4: '#bba98a', 5: '#4a3022', 6: '#2a1a12', 9: '#f2efe6', 10: '#f4f0e8', 11: '#ff6a2a', 12: '#9a7452', 14: '#4a7ab8', 15: '#2a1e18' } };
/** 109차 파를로 담배 끝(불씨)의 자리 — 발 기준, 바라보는 쪽마다 (구운 그림에서 잰 값. 등진 ne · n은 머리 뒤라 반대편을 본떠 짐작) */
const PARLO_TIP: Record<Dir, [number, number]> = { se: [5, -39], sw: [-2, -37.5], s: [2, -37.5], e: [4.6, -41], w: [-4.8, -38.5], nw: [-5.4, -40.5], ne: [2, -40.5], n: [-2, -40.5] };
const MAFIA_LOOKS: Look[] = [
  { sex: 'm', build: 1, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'mafia', cols: { 3: '#16181c', 4: '#14161a', 5: '#0e0c0c', 10: '#f2f0ea', 12: '#a8202a', 14: '#d9b44a', 15: '#08080a' } },
  { sex: 'm', build: 1, skin: 2, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'mafia', cols: { 3: '#1e1a24', 4: '#14161a', 5: '#0e0c0c', 10: '#f2f0ea', 12: '#c9a23e', 14: '#d9b44a', 15: '#08080a' } },
  { sex: 'm', build: 1, skin: 1, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'mafia', cols: { 3: '#2a2a2e', 4: '#14161a', 5: '#0e0c0c', 10: '#f2f0ea', 12: '#7a1a1a', 14: '#d9b44a', 15: '#08080a' } },
  { sex: 'f', build: 1, skin: 0, hair: 3, hairColor: 0, top: 0, bottom: 0, outfit: 'mafia', cols: { 3: '#16181c', 4: '#14161a', 5: '#0e0c0c', 10: '#f2f0ea', 12: '#a8202a', 14: '#d9b44a', 15: '#08080a' } },
  { sex: 'f', build: 1, skin: 2, hair: 3, hairColor: 0, top: 0, bottom: 0, outfit: 'mafia', cols: { 3: '#1e1a24', 4: '#14161a', 5: '#0e0c0c', 10: '#f2f0ea', 12: '#c9a23e', 14: '#d9b44a', 15: '#08080a' } },
  { sex: 'm', build: 1, skin: 1, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'mafia', cols: { 3: '#f0ece4', 4: '#14161a', 5: '#0e0c0c', 10: '#f2f0ea', 12: '#a8202a', 14: '#d9b44a', 15: '#08080a' } },
];
const hellDmgMul = (f: number) => 1 + 0.15 * (Math.min(f, 5) - 1) + 0.09 * Math.max(0, f - 5); // 78차: 6층부터 층마다 +25% → +9%
/** 60차 떠도는 반딧불이: 90분마다 1~9층 중 한 층 — 5칸씩 걸음을 옮기고 0~3칸을 흔들어, 바로 앞 차례와 같은 층은 나오지 않는다 */
export const FIREFLY_SLOT_MS = 90 * 60_000;
/** 60차 3단계: 이름과 한 줄 설명이 뜨는 10~13층의 건물 */
const B60_NAMES = ['junkyard', 'library', 'flaghall', 'demontemple', 'lordstatue', 'dragonbones', 'edgeseat', 'sealstair'];
/** 60차 3단계: 무형귀가 빌리는 몸들 (1~12층의 괴물) */
const FORMLESS_BODIES = ['shadowwolf', 'hornhunter', 'headless', 'chainfiend', 'jailer', 'shardknight', 'mimic', 'maskfiend', 'whisperer', 'loopwraith', 'clockknight', 'blackservant', 'fallenknight', 'paperwraith', 'blankfiend', 'ironmask', 'dominion', 'memcollector'];
/** 61차 후속: 염소대왕이 도는 층 — 40분마다 1~13층 중 한 층 (휴대전화로 물으면 알려 준다 · 그 층엔 거의 꼭 나타난다) */
export const GK_SLOT_MS = 40 * 60_000;
export function gkPatrolFloor(now = Date.now()) {
  const s = Math.floor(now / GK_SLOT_MS);
  let h = (s * 2246822519 + 7) >>> 0; h = ((h ^ (h >>> 13)) * 3266489917) >>> 0;
  return 1 + (h % 13);
}
export function fireflyFloor(now = Date.now()) {
  const s = Math.floor(now / FIREFLY_SLOT_MS);
  let h = (s * 2654435761) >>> 0; h = ((h ^ (h >>> 15)) * 2246822519) >>> 0;
  return 1 + ((5 * s + (h % 4)) % 9 + 9) % 9;
}
/** 고문 장면 (26차: 층마다 다른 고문) */
type Torture = {
  tor: Sprite; vic: Sprite; tcs: CharSet | null; vcs: CharSet | null; x: number; y: number; tx: number; ty: number; t: number; next: number; t0: number; hitT: number; struck: boolean; lying: boolean; tdir: Dir; vdir: Dir; spark: Graphics; free?: boolean;
  /** 94차: 풀려난 괴물 — 그 몸 그림이 다 불러와질 때까지 고문자 그림을 그대로 둔다 (예전엔 먼저 지워 잠깐 사라졌다 나타났다) */
  freed?: Walker; freedT?: number;
  style: 'beat' | 'burn' | 'dunk' | 'whip' | 'furnace' | 'strings'; fx: Graphics; mask?: Graphics; sink: number; flare: number; splats: number;
  parts: { x: number; y: number; vx: number; vy: number; t: number; c: number; r: number; ring?: boolean; smoke?: boolean }[];
};
const MELEE = 1.25;
/** 49차: 층주가 다시 오기까지 (실제 시간 30분) */
export const BOSS_BACK_S = 30 * 60;
/** 49차: 멀리서 치는 괴물 무기 — 맞으면 잠시 묶인다 */
const REACH_NPC = new Set(['spear', 'boathook', 'whip', 'hook', 'chainmace']);
const RANGED = 5;
const FLAME = 3.2; // 25차: 불길이 닿는 거리 (화염방사기 · 불씨귀)
const FLAME_P = 5.2; // 104차: 내 화염방사기는 길게 곧은 줄로 — 줄 곁(0.8칸 안)의 적은 모두 탄다

const rand = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
/** 행인(중립)이 떨어뜨리는 돈 (1~300): 대개 불량배처럼 몇 바트, 아주 드물게 큰돈 */
function passerCash() {
  const r = Math.random();
  if (r < 0.86) return rand(1, 3);
  if (r < 0.96) return rand(5, 30);
  if (r < 0.993) return rand(40, 120);
  return rand(150, 300);
}
/** 19차 관광객: 지갑이 조금 더 두둑하다 — 29차: 행인·불량배보다 약간 많은 정도로 (예전엔 수천 바트까지 떨어졌다) */
function touristCash() {
  const r = Math.random();
  if (r < 0.75) return rand(8, 20);
  if (r < 0.97) return rand(20, 40);
  return rand(45, 80);
}
/** 지구 곳곳에서 온 영혼들: 피부 열세 가지(아주 흰 → 아주 검은), 머리 아홉 가지, 빛바랜 누더기 */
const SKINS = ['#f4dcc8', '#ecc8a8', '#e0b48c', '#d2a070', '#c08a5a', '#a87448', '#8e5c38', '#74482a', '#5a3620', '#442818', ...SKIN_COLORS];
const HAIRC = ['#141010', '#2a1a12', '#4a2e1a', '#6a4a2a', '#8a6a3a', '#b8a070', '#d8d0c0', '#5a5a5a', '#7a2a1a'];
const RAGS = ['#4a443c', '#3a3430', '#5a4a3a', '#2e2a28', '#4a3a2e', '#3a3e3a', '#5a5048', '#6a5a46', '#3a2a22'];
function randomSoulLook(clean = false): Look {
  const R = (a: number) => Math.floor(Math.random() * a);
  const sk = SKINS[R(SKINS.length)], sex = Math.random() < 0.5 ? 'm' : 'f';
  const outfit = clean ? 'casual' : (['casual', 'casual', 'patient', 'raincoat'] as const)[R(4)];
  const cl = clean ? ['#3a4a5a', '#5a5a62', '#6a5a4a', '#2a3a4a', '#7a6a5a', '#4a4a4a'] : RAGS;
  return { sex, build: R(3), skin: 0, hair: R(6), hairColor: 0, top: 0, bottom: 0, outfit, cols: { 1: sk, 10: sk, 2: HAIRC[R(HAIRC.length)], 3: cl[R(cl.length)], 4: cl[R(cl.length)], 9: cl[R(cl.length)], 8: cl[R(cl.length)], 5: '#2a2018' } };
}
/** 싸울 상대 위의 마우스 커서: 칼끝이 왼쪽 위를 가리키는 작은 검 (칼끝이 누르는 자리) */
const SWORD_CURSOR = `url("data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 26 26"><g stroke="#140e0a" stroke-width="1.4" stroke-linejoin="round"><path d="M2 2 L6.5 3.2 L17 13.7 L13.7 17 L3.2 6.5 Z" fill="#e8e4dc"/><path d="M3.2 3.2 L15.4 15.4" stroke="#9aa3ad" stroke-width="1"/><path d="M13 19.6 L19.6 13 L21.4 14.8 L14.8 21.4 Z" fill="#c9a23e"/><path d="M17.2 17.2 L22.6 22.6" stroke-width="3.6" stroke="#140e0a"/><path d="M17.2 17.2 L22.6 22.6" stroke-width="2" stroke="#6b4429"/><circle cx="23.4" cy="23.4" r="1.9" fill="#c9a23e"/></g></svg>')}") 2 2, crosshair`;
/** 80차 살펴보기: 돋보기 커서 (금빛 테 · 유리 빛) */
const LENS_CURSOR = `url("data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 30 30"><circle cx="12" cy="12" r="8" fill="rgba(200,220,255,0.28)" stroke="#140e0a" stroke-width="4"/><circle cx="12" cy="12" r="8" fill="none" stroke="#e0b437" stroke-width="2"/><path d="M18 18l8 8" stroke="#140e0a" stroke-width="6" stroke-linecap="round"/><path d="M18 18l8 8" stroke="#c9a23e" stroke-width="3" stroke-linecap="round"/><path d="M8.5 9a4.5 4.5 0 0 1 4-3" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>')}") 12 12, zoom-in`;

/** 46차 알림 화살표의 업종 그림 (가게 종류) */
function pingKind(b: Building): string {
  if (b.cat === 'hbank') return 'bank';
  if (b.cat === 'loan') return 'coin';
  if (b.cat === 'atone') return 'candle';
  if (b.cat === 'rebirth') return 'spiral';
  const rk = roomKindOf(b);
  if (['temple', 'church', 'mosque', 'gurdwara'].includes(rk)) return 'worship';
  if (rk === 'dojo') return 'gym';
  if (rk === 'lobby') return 'hotel';
  if (rk === 'dept') return 'bag';
  if (rk === 'furnshop') return 'sofa';
  if (rk === 'hardware') return 'tools';
  if (rk === 'shop') { const k = bKindOf(b); return ['gift', 'antiques', 'jewelry', 'art', 'pawnbroker'].includes(k) ? 'blade' : ['hardware', 'car_repair', 'motorcycle_repair', 'bicycle', 'second_hand', 'doityourself', 'shop'].includes(k) ? 'tools' : 'shop'; }
  return rk;
}
/** 12×12 안의 작은 그림 (가운데 0,0) */
function pingIcon(g: Graphics, kind: string) {
  const gold = 0xf2d27a, ln = (pts: number[], color: number, width = 1.6) => { g.moveTo(pts[0], pts[1]); for (let k = 2; k < pts.length; k += 2) g.lineTo(pts[k], pts[k + 1]); g.stroke({ color, width, cap: 'round', join: 'round' }); };
  switch (kind) {
    case 'bird': // 48차: 유황앵무 — 흰 몸 · 노란 볏 · 검은 부리
      g.ellipse(0.6, 1.6, 3.6, 4.2).fill(0xf6f4ee); g.poly([2.6, 3, 6, 6, 3.4, 5.6]).fill(0xe8e4da); g.circle(-1.6, -2.4, 2.8).fill(0xf6f4ee);
      g.poly([-2.6, -4.6, -4.4, -7.4, -1.8, -5.4, -1.2, -8, 0, -5, 1.6, -7.2, 0.8, -4]).fill(0xf2d24a);
      g.poly([-4.2, -2.8, -6, -1.6, -4.2, -1]).fill(0x2a2620); g.circle(-2, -2.8, 0.6).fill(0x18120c); break;
    case 'phoenix': // 48차: 불사조 — 펼친 불 날개 · 불꽃 꼬리
      g.poly([0, -1, -6.5, -6, -5, -1.5, -6.5, 0.5, -2, 1.2]).fill(0xff7a2a); g.poly([0, -1, 6.5, -6, 5, -1.5, 6.5, 0.5, 2, 1.2]).fill(0xff7a2a);
      g.poly([0, -1, -4.5, -4.6, -3, -1]).fill(0xffd25a); g.poly([0, -1, 4.5, -4.6, 3, -1]).fill(0xffd25a);
      g.ellipse(0, 0.6, 1.8, 2.8).fill(0xffb03a); g.circle(0, -2.6, 1.5).fill(0xffd25a);
      g.poly([-1.4, 3, 0, 6.8, 1.4, 3]).fill(0xe8381e); g.poly([-2.8, 2.6, -2.4, 6, -0.6, 3.4]).fill(0xff7a2a); g.poly([2.8, 2.6, 2.4, 6, 0.6, 3.4]).fill(0xff7a2a); break;
    case 'bank': g.poly([-6, -2, 0, -6, 6, -2]).fill(gold); for (const x of [-4.5, -1.5, 1.5, 4.5]) g.rect(x - 0.8, -1, 1.6, 5).fill(gold); g.rect(-6, 4.5, 12, 1.6).fill(gold); break;
    case 'coin': g.circle(0, 0, 5.2).fill(gold); g.circle(0, 0, 3.2).stroke({ color: 0x8a6a1a, width: 1 }); g.rect(-0.6, -2, 1.2, 4).fill(0x8a6a1a); break;
    case 'gear': ln([-5, 5, 4, -4], 0xd8dce2, 2); ln([2, -5, 5, -2], 0xd8dce2, 1.4); ln([-6, 2, -2, 6], 0xb8863a, 2); g.circle(-5.4, 5.4, 1.2).fill(0xb8863a); break; // 칼
    case 'blade': ln([-5, 5, 4, -4], 0xe8ecf0, 1.8); ln([-6, 2, -2, 6], gold, 1.8); g.circle(4.6, -4.6, 0.9).fill(0xffffff); break;
    case 'tools': ln([-5, 5, 2, -2], 0xd8dce2, 2.2); g.circle(3.2, -3.2, 2.6).stroke({ color: 0xd8dce2, width: 1.6 }); g.rect(3.6, -6.4, 2.6, 2.6).fill(0x18120c); break; // 스패너
    case 'mart': g.poly([-6, -2, 6, -2, 4.5, 5, -4.5, 5]).fill(0x7ac8f0); ln([-3.5, -2, -1, -6, 1, -6, 3.5, -2], 0x7ac8f0, 1.4); break;
    case 'pharmacy': g.roundRect(-5.5, -2.5, 11, 5, 2.5).fill(0x7ad89a); g.rect(-0.4, -2.5, 0.8, 5).fill(0x18120c); break;
    case 'clinic': g.rect(-1.8, -5.5, 3.6, 11).fill(0xff6a6a); g.rect(-5.5, -1.8, 11, 3.6).fill(0xff6a6a); break;
    case 'food': g.poly([-6, -1, 6, -1, 4, 4, -4, 4]).fill(0xffa04a); ln([1, -2, 5, -6], 0xe8dcc0, 1.1); ln([3, -2, 6, -5], 0xe8dcc0, 1.1); break;
    case 'cafe': g.roundRect(-5, -3, 8, 7, 2).fill(0xd8a878); g.circle(4, 0.5, 2).stroke({ color: 0xd8a878, width: 1.3 }); ln([-3, -5, -2, -6.5], 0xe8dcc0, 1); ln([0, -5, 1, -6.5], 0xe8dcc0, 1); break;
    case 'bar': g.poly([-5, -5, 5, -5, 0, 1]).fill(0xff7ab8); g.rect(-0.6, 0.5, 1.2, 4).fill(0xff7ab8); g.rect(-3, 4.5, 6, 1.2).fill(0xff7ab8); break;
    case 'salon': g.circle(-3, 3.5, 2).stroke({ color: 0xe8a8f0, width: 1.3 }); g.circle(3, 3.5, 2).stroke({ color: 0xe8a8f0, width: 1.3 }); ln([-2, 2, 4, -6], 0xe8a8f0, 1.3); ln([2, 2, -4, -6], 0xe8a8f0, 1.3); break;
    case 'massage': for (const a of [-0.9, 0, 0.9]) g.ellipse(Math.sin(a) * 3.2, -Math.cos(a) * 2, 1.8, 4).fill(0xf0a8c8); g.rect(-5, 3.5, 10, 1.4).fill(0xf0a8c8); break; // 연꽃
    case 'laundry': g.poly([-6, -3, -3, -5, 3, -5, 6, -3, 4, -1, 3, -2, 3, 5, -3, 5, -3, -2, -4, -1]).fill(0x9ad0f0); break;
    case 'hotel': g.rect(-6, 0, 12, 3).fill(0xb8c8f0); g.rect(-6, -4, 1.6, 9).fill(0xb8c8f0); g.roundRect(-4, -2.5, 4, 2.5, 1).fill(0xe8ecf8); g.rect(4.6, 2, 1.4, 3).fill(0xb8c8f0); break;
    case 'gym': g.rect(-3, -0.8, 6, 1.6).fill(0xd8dce2); g.rect(-6, -3.5, 2.2, 7).fill(0xd8dce2); g.rect(3.8, -3.5, 2.2, 7).fill(0xd8dce2); break;
    case 'worship': g.poly([-6, -1, 0, -6, 6, -1]).fill(gold); g.rect(-4, -1, 8, 6).fill(0xe8dcc0); g.rect(-1, 1, 2, 4).fill(0x18120c); break;
    case 'bag': g.roundRect(-5, -2, 10, 7.5, 1.5).fill(0xf0c86a); ln([-2.5, -2, -2.5, -4.5, 2.5, -4.5, 2.5, -2], 0xf0c86a, 1.3); break;
    case 'sofa': g.roundRect(-6, -1, 12, 5, 1.5).fill(0xc8a07a); g.roundRect(-4.5, -4.5, 9, 4, 1.5).fill(0xa8805a); break;
    case 'arcade': g.roundRect(-5.5, 0, 11, 5, 1.5).fill(0x9a8af0); g.rect(-0.7, -5, 1.4, 5).fill(0xe8ecf0); g.circle(0, -5, 1.8).fill(0xff5a5a); break;
    case 'candle': g.rect(-1.5, -2, 3, 7).fill(0xe8dcc0); g.ellipse(0, -4, 1.4, 2.4).fill(0xffb04a); break;
    case 'spiral': g.circle(0, 0, 5).stroke({ color: 0xb8a8f0, width: 1.3 }); g.circle(0.8, 0.6, 2.6).stroke({ color: 0xb8a8f0, width: 1.3 }); break;
    case 'ysalon': case 'myhome': case 'home': g.poly([-6, 0, 0, -5.5, 6, 0]).fill(0xe0b437); g.rect(-4, 0, 8, 5).fill(0xe0b437); g.rect(-1, 2, 2, 3).fill(0x18120c); break;
    default: g.rect(-5.5, -1, 11, 6).fill(0xe0b437); g.poly([-6.5, -1, -5, -5, 5, -5, 6.5, -1]).fill(0xc8381e); g.rect(-1.2, 1.5, 2.4, 3.5).fill(0x18120c); break; // 가게
  }
}
const ZOO_KINDS = new Set(['giraffe', 'elephant', 'lion', 'zebra', 'flamingo', 'panda']);
const GHOSTLESS = new Set<string>(['palace', 'attraction', 'sanct', 'hbank', 'atone', 'rebirth', 'loan', 'terrace', 'goatroom', 'billboard']); // 83차 광고판 빌딩은 늘 제 높이
/** 60차 후속(시험): 비명을 지르는 몹 — 1층 재충(찍찍) · 회색 망령(곡소리) · 뼈지기(포효) / 2층 늪충 · 진흙거인(꾸르륵) · 탐식귀(포효) / 3층 가면도적(비명) / 4층 불씨귀(비명) / 6층 유리거미(찍찍) */
/** 61차: 지옥 괴물의 목소리 — 비슷한 몸끼리 한 목소리를 나눠 쓰고, 높낮이(뒤의 수)만 다르다 (덩치가 크면 저절로 더 낮아진다) */
const VOICE_FAMILY: Record<sfx.Voice, Record<string, number>> = {
  screech: { ashbug: 1, glassspider: 0.9, tickbug: 1.15, merk: 0.6, temrok: 0.62, varg: 0.55 }, // 벌레 · 거미 · 게 · 금고 거미
  gurgle: { mudworm: 1, pactworm: 1.15, rotworm: 0.9, serane: 0.75, drownedwraith: 1.1 }, // 꿈틀이 · 물에 잠긴 것
  belly: { glutton: 1, bogdead: 0.92, broker: 1.08, gurma: 0.85, gulon: 0.78, nullmaw: 0.72, morbia: 1.25 }, // 뚱뚱이
  roar: { gateyak: 1, hammerman: 0.95, ashgal: 0.78, rokk: 0.8, ferron: 0.72, ornel: 0.85, voidgiant: 0.68 }, // 거구 짐승 · 거인
  snarl: { shadowwolf: 1.05, fenrza: 0.82 }, // 늑대
  wail: { ashen: 1, lostreflection: 1.1, loopwraith: 0.95, paperwraith: 1.2, abyssshadow: 0.8, hunted: 0.9, lostname: 1, chaindead: 0.85, stillcitizen: 0.95, feastghost: 0.9, courtier: 0.88 }, // 망령 · 망자
  shriek: { haggler: 1, cinderimp: 1.2, maskfiend: 1.05, mimic: 0.95, blankfiend: 0.9, marcion: 0.85, lilmir: 1.15, irene: 1.2, enochra: 0.95, memcollector: 0.9, blackservant: 1.1 }, // 사람 꼴 악귀
  hiss: { whisperer: 1, formless: 0.9, nomel: 0.7, dominion: 0.85, formlessking: 0.62 }, // 속삭이는 것 · 형체 없는 것
  warcry: { ironclad: 0.95, barkan: 0.8, shardknight: 1, headless: 0.9, clockknight: 1, fallenknight: 0.95, jailer: 1, chainfiend: 0.9, ironmask: 1.05, hornhunter: 1, palacegiant: 0.7, argon: 0.75, thanator: 0.78, dorkain: 0.8, crovel: 0.85 }, // 갑옷 전사
  rattle: { bonewalker: 1, debtbones: 1.05, chainbones: 0.95, mirrorbones: 1.15, drownbones: 0.9, huntbones: 1, clockbones: 1.1, rotbones: 0.9, inkbones: 1.05, palacebones: 1, maskbones: 1.1, puppetsoldier: 0.55, manette: 0.42 }, // 해골 · 나무 인형
};
const MONSTER_VOICE: Record<string, [sfx.Voice, number]> = {};
for (const [v, m] of Object.entries(VOICE_FAMILY)) for (const [k, p] of Object.entries(m)) MONSTER_VOICE[k] = [v as sfx.Voice, p];
/** 61차: 맞을 때 몸 재질 (타격음) — 해골은 머리뼈 두드리는 소리, 갑옷은 쇳소리, 인형은 나무, 유리 몸은 유리, 유령은 연기 */
const MONSTER_BODY: Record<string, sfx.Body> = {
  puppetsoldier: 'wood', manette: 'wood', mirrorbones: 'dullbone', // 76차: 거울 해골은 탁하게 (너무 맑고 청아했다)
  glassspider: 'glass', shardknight: 'glass', lilmir: 'glass', mimic: 'glass', irene: 'glass',
  ironclad: 'metal', barkan: 'metal', argon: 'metal', headless: 'metal', clockknight: 'metal', fallenknight: 'metal', jailer: 'metal', chainfiend: 'metal', ironmask: 'metal', dorkain: 'metal', thanator: 'metal', palacegiant: 'metal', merk: 'metal', ferron: 'metal', temrok: 'metal', tickbug: 'metal', crovel: 'metal',
  varg: 'bones', rokk: 'yak', gulon: 'pret', morbia: 'pret', molden: 'pret', nullmaw: 'pret', voidgiant: 'yak', shadowwolf: 'yak', ornel: 'yak', fenrza: 'yak', rotworm: 'pret',
};

export class WorldScene {
  /** 46차: 다음에 여는 성소가 예배 중인지 · 비워 둘 내 자리 */
  static svcNext: { on: boolean; seat: [number, number] | null } | null = null;
  readonly root = new Container();
  private camera = new Container();
  /** 39차 시야 배율 (카메라 · 불빛 층을 함께 키운다). 'auto' = 손가락 기기의 작은 화면 1.6 · 큰 화면 1.3 · PC 1 */
  private zoom = 1;
  private zoomPref = (() => { try { return localStorage.getItem('heavensmanual.zoom') ?? 'auto'; } catch { return 'auto'; } })();
  setZoomPref(v: string) { this.zoomPref = v; }
  private wantZoom(): number {
    // 42차: 염소대왕의 방은 거인이 다 보이게 (휴대폰에서 당겨 보면 염소대왕이 화면 밖이었다)
    if (this.zone.interior?.kind === 'goatroom') return Math.min(Math.min(this.app.screen.width, this.app.screen.height) < 600 ? 0.8 : 1, this.zoomPref !== 'auto' ? Number(this.zoomPref) || 1 : 1); // 50차: 휴대폰은 0.8배 (환전상 탁자까지 한 화면에)
    const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
    // 47차 후속: 휴대폰 · 태블릿은 실내에서 1.2배까지만 (당겨 보면 나가는 문이 화면 밖이라 누르기 힘들었다)
    if (coarse && this.zone.interior) return Math.min(1.2, this.zoomPref !== 'auto' ? Math.max(1, Number(this.zoomPref) || 1) : Math.min(this.app.screen.width, this.app.screen.height) < 600 ? 1 : 1.2); // 50차: 휴대폰 실내는 1배 (직원 · 문이 한 화면에)
    if (this.zoomPref !== 'auto') return Math.max(1, Math.min(2.6, Number(this.zoomPref) || 1));
    // 40차: 사람만 키우던 것(1.2배) 대신 화면 전체를 1.2배 더 당긴다 — PC 1.2 · 큰 화면 터치 1.55 · 휴대폰 1.9
    if (!coarse) return 1.2;
    return Math.min(this.app.screen.width, this.app.screen.height) < 600 ? 1.9 : 1.55;
  }
  private ground = new Container();
  private objects = new Container();
  private overlay = new Graphics();
  private danger = new Graphics();
  /** 91차 말풍선 층: 지옥 · 밤의 어두운 막(overlay) 위에 — 예전엔 막 아래라 흐리고, 확대하면 글씨가 뭉개져 겹쳐 보였다 */
  private talkLayer = new Container();
  private lights = new Container();
  private player!: Walker;
  private walkers: Walker[] = [];
  private cars: Car[] = [];
  private coins: Coin[] = [];
  /** 지옥의 고문 장면: 야크가 쇠몽둥이로 묶이거나 쓰러진 망자를 끝없이 내리친다 (만질 수 없는 풍경) */
  private tortures: Torture[] = [];
  /** 베스크의 미납귀 (빚이 있을 때만) */
  private hound: Hound | null = null;
  private floaters: Floater[] = [];
  private chunks = new Map<string, Sprite>();
  private bViews = new Map<number, BView>();
  private bIndex = new Map<string, number[]>();
  /** 32차: 지도 밖에 비친 건물 (번호는 -1, -2, … — 들어가거나 고를 수 없다) */
  private ghostB: Building[] = [];
  private bAt(k: number): Building { return k < 0 ? this.ghostB[-k - 1] : this.zone.buildings[k]; }
  /** 거리 꾸밈(전봇대·산프라품·오토바이·화분·쓰레기통): 덩어리(CHUNK)마다 화면 근처만 그린다 */
  private dIndex = new Map<string, Prop[]>();
  private wIndex = new Map<string, [number, number, number, number][]>();
  private dViews = new Map<string, { sprites: Sprite[]; wires: Graphics | null }>();

  private glows: { s: Sprite; i: number; j: number }[] = [];
  // 기둥·가로등·나무·고가 상판 (플레이어를 가리면 비친다). 상자는 objects 좌표
  private tall: { o: Container; x0: number; y0: number; x1: number; y1: number; z: number }[] = [];
  private faded = new Set<Container>();
  private addTall(o: Container, x0: number, y0: number, x1: number, y1: number) {
    this.tall.push({ o, x0, y0, x1, y1, z: o.zIndex });
  }
  private bars = new Graphics();
  private night = -1;
  private wantShop = false;
  private streamT = 0;
  private streamMore = false;
  /** 나눠 그리는 중인 지옥 바닥 덩어리 */
  private gjob: { key: string; vis: boolean; job: GroundJob } | null = null;
  private ring = new Graphics();
  private reachRing = new Graphics(); // 34차: 쏘는 무기(권총·활·저격총·화염방사기)의 사거리 — 발밑 바닥에 둥근 테
  private arrow = new Graphics();
  private aura = makeAuraSprite();
  private auraTex: Map<Dir, Frame[]> | null = null;
  private dressSeq = 0;
  private time = 0;
  // 누른 자리 표시: 이동 = 바닥 파동, 공격 = 대상 발밑 붉은 표적, 상호작용 = 출입·말풍선 아이콘
  private fxLayer = new Graphics();
  private sparkG = new Graphics();
  private sparks: { x: number; y: number; vx: number; vy: number; t: number; col: number }[] = [];
  /** 43차: 마지막 일격의 하얀 충격 고리 */
  private flingRings: { x: number; y: number; t: number; dur: number }[] = [];
  /** 45차: 두 동강 난 괴물 (윗몸이 튀어 오르며 돌고 아랫몸은 무너진다 · 잘린 자리에서 피가 솟는다) */
  private splits: { c: Container; top: Sprite; bot: Sprite; t: number; vx: number; spin: number; tip: number; cutX: number; cutY: number; col: number; w: Walker }[] = [];
  private hitStop = 0;
  /**
   * 101차 멈칫(히트스톱)은 숨을 쉬어 가며: 한 번 멈칫한 뒤 0.22초 안에는 다시 멈추지 않고, 나를 노리는 악마가 많을수록 짧게.
   * (예전엔 맞을 때마다 · 칠 때마다 세상이 4% 속도로 멈춰, 넷만 몰려도 화면이 뚝뚝 끊기는 '렉'처럼 보였다 — 습격 때는 거의 늘 멈춰 있었다)
   */
  private hsNext = 0;
  private freeze(sec: number) {
    const now = performance.now();
    if (now < this.hsNext) return;
    let crowd = 0;
    for (const w of this.walkers) if (w.target === this.player && w.down <= 0 && (w.mdef || w.fb || w.gdef || w.kind === 'thug')) crowd++;
    const s = sec * (crowd >= 6 ? 0.35 : crowd >= 3 ? 0.6 : 1);
    this.hitStop = Math.max(this.hitStop, s);
    this.hsNext = now + (s + 0.22) * 1000;
  }
  private shakeT = 0;
  private shakeA = 0;
  private ripple: { x: number; y: number; t: number } | null = null;
  private mark: { w: Walker; t: number } | null = null;
  private door = new Graphics();
  private doorFor: number | null = null; // 아이콘이 떠 있는 건물 (-1 = 우주새)
  private doorAt = { x: 0, y: 0 };
  private doorBase = { x: 0, y: 0 }; // 52차: 문이 있는 면의 밑동 (방향키로 밀어 들어가기)
  private keyPush = 0;
  private talkIcon = new Graphics();
  private fronts = new Map<number, [number, number] | null>();
  // 길게 누르기 (0.25초) = 무조건 이동, 누른 채 움직이면 목적지가 따라온다
  private press: { id: number; x: number; y: number; sx: number; sy: number; t0: number; hold: boolean; next: number } | null = null;
  private skipTap = false;
  private label = new Container();
  // 이름표: 네모칸 없이 글자만 (어두운 테두리로 읽히게) — 싸우는 장면을 가리지 않도록
  private labelFill = '#fff6d8';
  private labelText = new Text({ text: '', style: { fontFamily: 'system-ui, sans-serif', fontSize: 13, fontWeight: '700', fill: '#fff6d8', stroke: { color: '#140e0a', width: 3, join: 'round' } } });
  private labelBg = new Graphics();
  private labelT = 0;
  private labelFor: LabelRef = null;
  private hoverFor: LabelRef = null;
  private insets = { right: 0, bottom: 0 };
  private gear: Gear = { atk: 0, def: 0, ranged: false, weapon: null, armor: [] };
  private stats: Stats = newStats();
  private rank = 1;
  stance: Stance = 'talk';
  private suturerT = 0; // 다음 대식자가 나타날 수 있을 때까지 (나타났다 사라진 뒤 쉬는 시간)
  private sutDue = -1; // 이번 죄에 대식자가 오기로 정해졌다면, 나타날 때까지 남은 시간
  private combatT = 99; // 마지막 싸움 뒤 지난 시간
  private criminalT = 0; // 먼저 공격한 표시가 남은 시간
  private carCool = 0;
  private stun = 0;
  private dead = false;
  private working: { k: number; name: string; earned: number; spot: [number, number]; on: boolean; job: { mult: number; drain: number; hard: 0 | 1 | 2 } } | null = null;
  private workTick = 0;
  private pending: { kind: 'talk' | 'look' | 'pick'; w: Walker } | null = null;
  private tick = (tk: { deltaMS: number }) => {
    // 61차: 한 장면에서 오류가 하나라도 나면 Pixi는 다음 장면을 부르지 않아 게임이 통째로 멈췄다 (지옥 정벌 중 멈춤) —
    //   오류는 잡아서 알리고(관리자는 화면에 첫 줄) 다음 장면은 그대로 이어 간다
    try {
      let dt = Math.min(0.05, tk.deltaMS / 1000);
      if (this.passage) { this.updatePassage(dt); return; } // 42차: 죽은 뒤 — 세상이 멈춘다
      // 히트스톱: 맞는 순간 세상이 아주 잠깐 멈칫한다
      if (this.hitStop > 0) { this.hitStop -= dt; dt *= 0.04; }
      this.update(dt, Math.min(0.05, tk.deltaMS / 1000));
    } catch (e) { this.tickError(e); }
  };
  /** 61차 후속: 빛 효과 단순하게 — 가산 혼합(빛 · 불씨 · 번쩍임)을 보통 혼합으로 바꾸고 조금 흐리게 */
  private compatT = 0;
  private compatSweep() {
    const fix = (o: Container) => { if (o.blendMode === 'add') { o.blendMode = 'normal'; o.alpha *= 0.45; } };
    for (const layer of [this.objects, this.lights]) for (const o of layer.children) { fix(o); for (const c of o.children) fix(c); }
    if (this.camera.filters) this.camera.filters = null;
  }
  private errSeen = new Set<string>();
  private tickError(e: unknown) {
    const msg = String((e as Error)?.stack ?? e).split('\n').slice(0, 3).join(' | ').slice(0, 300);
    if (this.errSeen.has(msg) || this.errSeen.size > 20) return;
    this.errSeen.add(msg);
    console.error('[world]', e);
    try { this.hooks.tickError?.(msg); } catch { /* 무시 */ }
  }

  readonly realm: Realm;
  private bossDown: boolean;
  private embers: { x: number; y: number; vx: number; vy: number; t: number }[] = [];
  private emberG = new Graphics();
  private featureG = new Graphics();
  /** 경비병 기술 효과: 곤봉 내려치기 먼지 고리 · 진흙 파문 (바닥) / 봉인 낙인 (머리 위) */
  private gfxLow = new Graphics();
  /** 흐르는 물: 용암 위로 흘러가는 달아오른 빛줄기와 터지는 거품 · 늪의 물결 · 핏물의 거품 */
  private liquidG = new Graphics();
  private liquidT = 0;
  /** 3층: 지도 밖까지 끝없이 흐르는 피의 용암 바다 (바닥 밑에 깐 반복 그림) */
  private sea: TilingSprite | null = null;
  private gfxTop = new Graphics();
  private gfx: { kind: 'slam' | 'mud'; x: number; y: number; t: number }[] = [];
  /** 내가 마을 둘레에서 마지막으로 싸움을 건 때 (경비병 적대는 3초 뒤 풀린다) */
  private guardHostAt = -99;
  /** 경비병이 잡은 괴물 수 (그만큼 바로 다시 채운다) */
  guardKills = 0;
  constructor(private app: Application, readonly zone: Zone, look: Look, private onEnterShop: () => void, private hooks: WorldHooks, hp = PLAYER_MAX_HP, opts: { realm?: Realm; bossDown?: boolean; /** 49차: 쓰러진 층주가 돌아오기까지 남은 초 (0 = 이미 돌아옴) */ bossIn?: number; chaser?: { monster: boolean; hp: number } | null; work?: string } = {}) {
    this.realm = opts.realm ?? (zone.hell ? 'hell' : 'real');
    this.bossDown = !!opts.bossDown;
    if (this.bossDown && opts.bossIn !== undefined) this.bossBackT = Math.max(0, opts.bossIn);
    this.objects.sortableChildren = true;
    this.camera.addChild(this.ground, this.fxLayer, this.objects);
    this.fxLayer.eventMode = 'none';
    this.root.addChild(this.camera, this.overlay, this.lights, this.emberG, this.danger, this.talkLayer);
    this.talkLayer.eventMode = 'none';
    this.emberG.eventMode = 'none';
    this.lights.eventMode = 'none';
    this.overlay.eventMode = 'none';
    this.danger.eventMode = 'none';
    zone.buildings.forEach((b, k) => {
      const key = `${Math.floor(b.i0 / CHUNK)},${Math.floor(b.j0 / CHUNK)}`;
      const list = this.bIndex.get(key);
      if (list) list.push(k); else this.bIndex.set(key, [k]);
    });
    // 32차: 지도 밖(갈 수 없는 곳)도 화면 끝까지 — 거울에 비친 땅·건물 (방 안·천국 구름 위는 그대로)
    zone.beyond = undefined;
    if (!zone.interior && this.realm !== 'heaven') {
      const { beyond, ghosts } = beyondOf(zone, zone.city === 'seoul' && !zone.edges ? 2 : 0);
      zone.beyond = beyond;
      this.ghostB = ghosts;
      ghosts.forEach((b, n) => {
        const key = `${Math.floor(b.i0 / CHUNK)},${Math.floor(b.j0 / CHUNK)}`;
        const list = this.bIndex.get(key);
        if (list) list.push(-(n + 1)); else this.bIndex.set(key, [-(n + 1)]);
      });
    }
    this.placeProps();
    let decProps: Prop[] = [];
    if (!zone.hell && !zone.interior) {
      const dec = decorOf(zone);
      decProps = dec.props;
      for (const p of dec.props) { const key = `${Math.floor(p.i / CHUNK)},${Math.floor(p.j / CHUNK)}`; (this.dIndex.get(key) ?? this.dIndex.set(key, []).get(key)!).push(p); }
      for (const w of dec.wires) { const key = `${Math.floor(w[0] / CHUNK)},${Math.floor(w[1] / CHUNK)}`; (this.wIndex.get(key) ?? this.wIndex.set(key, []).get(key)!).push(w); }
    }
    this.spawnPlayer(look, hp);
    // 19차: 구역 끝 표지 (대로 위에 떠 있는 이웃 구역 이름) — 끝 너머를 누르면 그쪽으로 걸어 나간다
    if (zone.edges && !zone.interior) {
      const L = t();
      for (const [d, id] of [['w', zone.edges.w], ['e', zone.edges.e]] as const) {
        if (!id) continue;
        const tx = new Text({ text: L.edgeTo.replace('{dir}', d === 'w' ? '◀' : '▶').replace('{name}', L.zones[id] ?? id), style: { fontFamily: 'system-ui, sans-serif', fontSize: 14, fontWeight: '800', fill: '#fff6d8', stroke: { color: '#140e0a', width: 4, join: 'round' } } });
        tx.anchor.set(d === 'w' ? 0 : 1, 1);
        const [x, y] = iso(d === 'w' ? zone.edges.i0 + 0.5 : zone.edges.i1 - 0.5, zone.edges.c + 0.5);
        tx.position.set(Math.round(x), Math.round(y) - 70);
        tx.zIndex = 1e7;
        tx.alpha = 0.92;
        this.objects.addChild(tx);
      }
    }
    if (this.zone.hell) this.setupHell();
    else if (this.zone.interior) { this.setupInterior(opts.chaser ?? null); if (this.zone.interior?.kind === 'shore') this.setupShore(); if (opts.work) { const ob = this.zone.interior!.from; const js = ob.b >= 0 ? this.hooks.jobStart?.(ob.b) : null; if (js) this.workIn = { name: opts.work, earned: 0, wait: 0.8, job: { mult: 1, drain: js.drain, hard: 0 } }; } /* 116차: 하루 몫의 체력 소모는 일자리에서 */ if (this.realm === 'heaven') this.setupHeavenSky(true); }
    else if (this.realm === 'heaven') this.setupHeaven();
    else {
      this.setupCityHaze();
      for (let n = 0; n < PED_COUNT; n++) this.spawnNpc('passer');
      // 21차: 거리의 적은 구역 위험도대로 뽑는다 (rollThug). 수는 그대로(14)
      for (let n = 0; n < this.streetHostiles(); n++) this.spawnNpc('thug');
      if (this.realm === 'real') { this.setupStreetLife(decProps); for (let n = 0; n < (this.zone.id === 'seoul-gangnam' || this.zone.city === 'hk' ? 26 : 10); n++) this.spawnNpc('passer'); } // 58차: 강남역~신논현은 최대 번화가 — 행인을 더 // 19차: 사람이 더 북적이게 · 42차: 시민을 더
      if (this.realm === 'real' && Math.random() < 0.7) this.spawnGoat(); // 24차: 떠도는 염소 (구역마다 있을 수도, 없을 수도)
      if (this.realm === 'real' && this.zone.city !== 'hk' && Math.random() < 0.75) this.spawnDogs(); // 48차: 들개 무리 (113차: 코즈웨이베이 한복판엔 들개 떼가 없다)
      this.setupTaxiRanks(); // 87차: 거리 양 끝의 택시 승강장 (47차 공항 정류장 표지는 없앴다)
      if (this.realm === 'real' && this.zone.home) this.placeYunae();
      if (this.realm === 'real' && this.zone.homeAlley) this.setupHomeHood(); // 103차 옛 동네의 암탉 · 한 권사
      if (this.realm === 'real' && !this.zone.city) this.spawnFieldBosses(); // 31차: 수쿰빗 필드 보스 (113차: 홍콩에도 없다)
      if (this.realm === 'real') { this.setupMuay(); this.setupStock(); this.setupHk(); } // 83차 아속의 무에타이 고수 · 강남의 주식 아저씨 · 113차 홍콩 거리
    }
    if (this.zone.interior?.kind === 'home' && (this.zone.interior.age ?? 3) < 3) {
      // 37차 회상: 바랜 사진처럼 누렇고 조금 어둡게
      const cm = new ColorMatrixFilter();
      cm.sepia(false);
      cm.brightness(0.93, true);
      this.camera.filters = [cm];
    }
    if (this.realm === 'ghost') {
      // 귀신: 세상이 잿빛으로. 돌아다니기만 하고 우주새 말고는 아무것도 만질 수 없다
      const cm = new ColorMatrixFilter();
      cm.desaturate();
      this.camera.filters = [cm];
      this.player.sprite.alpha = 0.6;
    }
    if (this.realm !== 'heaven') this.spawnCars(); // 천국엔 차가 없다
    this.setupBeyondLife(); // 33차: 지도 밖 거리의 차 · 행인 그림자
    this.root.eventMode = 'static';
    this.root.hitArea = this.app.screen;
    this.root.on('pointerdown', (e) => {
      sfx.unlockAudio();
      this.skipTap = false;
      this.press = { id: e.pointerId, x: e.global.x, y: e.global.y, sx: e.global.x, sy: e.global.y, t0: this.time, hold: false, next: 0 };
    });
    this.root.on('globalpointermove', (e) => {
      const pr = this.press;
      if (pr && pr.id === e.pointerId) { pr.x = e.global.x; pr.y = e.global.y; }
      if (e.pointerType === 'mouse') this.onHover(e.global.x, e.global.y);
    });
    const up = (e: { pointerId: number }) => { if (this.press?.id === e.pointerId) this.press = null; };
    this.root.on('pointerup', up);
    this.root.on('pointerupoutside', up);
    this.root.on('pointertap', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return; // 59차: 오른쪽 · 가운데 단추로는 선택지 창을 열지 않는다 (상호작용 단추가 있다)
      if (this.skipTap) { this.skipTap = false; return; }
      this.touchTap = e.pointerType !== 'mouse';
      const p0 = this.player, had = p0.path.length ? p0.path[p0.path.length - 1].join() : '';
      this.onTap(e.global.x, e.global.y, e.ctrlKey || e.metaKey || e.shiftKey);
      this.tapCheck(e.global.x, e.global.y, had);
    });
    // 45차: PC 우클릭 — 겹친 몹 가운데 커서 아래의 적을 골라 친다 (같은 자리를 다시 우클릭하면 그 뒤의 적으로)
    this.root.on('rightclick', (e) => { this.touchTap = false; this.pickFoeAt(e.global.x, e.global.y, true); });
    this.label.label = 'px'; // 101차: 화소 맞춤 판 (crispAll이 건드리지 않는다)
    this.label.addChild(this.labelBg, this.labelText);
    this.label.visible = false;
    this.label.alpha = 0.92; // 칸이 없으니 글자는 또렷하게
    this.label.eventMode = 'none';
    this.label.zIndex = 1e6;
    this.bars.zIndex = 1e6 - 1;
    this.door.zIndex = 1e6 - 3;
    this.door.visible = false;
    this.talkIcon.zIndex = 1e6 - 3;
    this.talkIcon.visible = false;
    this.sparkG.zIndex = 1e6 - 2;
    this.sparkG.eventMode = 'none';
    this.objects.addChild(this.label, this.bars, this.door, this.talkIcon, this.sparkG);
    this.update(0);
    this.stream(true);
  }

  // ───────────────────────── 소품 · 바닥 · 건물 불러오기 ─────────────────────────
  private placeProps() {
    if (this.zone.hell) { this.placeHellProps(); return; }
    for (const p of this.zone.props) {
      if (this.heavenOut(p.i, p.j)) continue;
      let pt = propSprite(p.kind, (p.i * 7 + p.j * 3) % 3);
      if (!pt && this.zone.heavenGen) {
        // 35차 천국 1층의 소품(썬베드·파라솔·동물·분수·울타리)은 거리 소품 그림으로
        const pp = streetProp(p.kind, (p.i * 7 + p.j * 3) % 3, p.o ?? 0);
        const tx = Texture.from(pp.canvas); tx.source.scaleMode = 'nearest';
        pt = { tex: tx, ax: pp.ax, ay: pp.ay } as unknown as typeof pt;
      }
      if (!pt) continue;
      const s = new Sprite(pt.tex);
      const [x, y] = iso(p.i + 0.5, p.j + 0.5);
      s.anchor.set(pt.ax, pt.ay);
      s.position.set(x, y);
      s.zIndex = p.i + p.j + 0.99;
      this.objects.addChild(s);
      if ((p.kind as string) === 'telescope') this.teleSpots.push([p.i, p.j]); // 54차 망원경 (곁에 서면 들여다본다)
      if (p.kind === 'swimmer') this.bobbers.push({ s, y0: y, ph: (p.i * 1.7 + p.j * 0.9) % 6.28 }); // 53차 물에 뜬 사람 · 튜브 · 매트가 물결 따라 오르내린다
      if (this.zone.heavenGen && ZOO_KINDS.has(p.kind)) { const pen = ZOO_PENS.find(([a, b]) => p.i > a && p.i < a + 5 && p.j > b && p.j < b + 6); const fr = animalFrames(p.kind); if (fr) { s.texture = fr.frames[0]; s.anchor.set(fr.ax, fr.ay); } if (pen) this.zooAnimals.push({ s, x: p.i + 0.5, y: p.j + 0.5, tx: p.i + 0.5, ty: p.j + 0.5, wait: Math.random() * 4, pen: [pen[0], pen[1]], sp: p.kind === 'flamingo' ? 0.5 : p.kind === 'elephant' || p.kind === 'panda' ? 0.3 : p.kind === 'giraffe' ? 0.45 : 0.4, ph: Math.random() * 6, frames: fr?.frames, rest: false }); } // 46차 걷는 동물 · 51차 걷는 동작
      if (p.kind === 'pillar' || p.kind === 'lamp' || p.kind === 'tree') {
        const w = s.width, h = s.height, x0 = x - w * pt.ax, y0 = y - h * pt.ay;
        this.addTall(s, x0, y0, x0 + w, y0 + h);
      }
      if (p.kind === 'lamp') {
        const glow = new Sprite(this.glowTex());
        glow.anchor.set(0.5);
        glow.position.set(x + 19, y - 136);
        glow.blendMode = 'add';
        this.lights.addChild(glow);
        this.glows.push({ s: glow, i: p.i, j: p.j });
      }
    }
    if (!this.zone.city) this.placeDeck(); // 57차: 서울 2호선은 땅 밑 — 고가 상판 없음 (113차: 홍콩은 캐널 로드 고가를 따로)
    if (!this.zone.interior) { if (this.zone.city === 'seoul') this.placeSeoulLandmarks(); else if (this.zone.city === 'hk') this.placeHk(); else this.placeLandmarks(); }
  }

  /** 21차: 소이 번호 간판 · BTS 역사 · 구역 명소 (전체 지도 좌표 → 이 구역) */
  private landmarkSpots: { i: number; j: number; r: number; name: string; sub: string; t: number }[] = [];
  private stations: { parts: Sprite[]; i0: number; i1: number; j0: number; j1: number }[] = [];
  private underStation = -1;
  /** 57차: 강남 — 2호선 역 이름 (유리 출입구는 decor가 큰길 보도에 놓는다). 방콕의 소이 간판·BTS 역사·명소는 서울에 두지 않는다 */
  private placeSeoulLandmarks() {
    const L = t();
    for (const st of this.zone.stations ?? []) {
      const nm = L.krStations[st.key as keyof typeof L.krStations];
      if (nm) this.landmarkSpots.push({ i: st.i, j: st.j, r: 18, name: nm[0], sub: nm[1], t: 0 });
    }
  }
  private placeLandmarks() {
    const z = this.zone;
    const o = z.origin ?? { i: 0, j: 0 };
    const e = z.edges;
    const inZone = (i: number, j: number) => i >= 0 && j >= 0 && i < z.W && j < z.H && (!e || (i >= e.i0 - 1 && i < e.i1 + 1)) && !this.heavenOut(i, j);
    const L = t();
    const put = (pic: Pic, i: number, j: number, k = 0.5, bias = 0.9) => {
      const tx = Texture.from(pic.canvas);
      const s = new Sprite(tx);
      s.anchor.set(pic.ax, pic.ay);
      s.scale.set(k);
      const [x, y] = iso(i + 0.5, j + 0.5);
      s.position.set(Math.round(x), Math.round(y));
      s.zIndex = i + j + bias;
      this.objects.addChild(s);
      const w = s.width, h = s.height, x0 = x - w * pic.ax, y0 = y - h * pic.ay;
      this.cullAdd(s, x0, y0, x0 + w, y0 + h);
      this.addTall(s, x0, y0, x0 + w, y0 + h);
      return s;
    };
    const glowAt = (i: number, j: number, dx: number, dy: number, tint: number, k = 0.8) => {
      const gl = new Sprite(this.glowTex());
      gl.anchor.set(0.5);
      gl.scale.set(k);
      gl.tint = tint;
      const [x, y] = iso(i + 0.5, j + 0.5);
      gl.position.set(x + dx, y + dy);
      gl.blendMode = 'add';
      this.lights.addChild(gl);
      this.glows.push({ s: gl, i, j });
    };
    // 소이 번호 간판
    for (const [n, , gi, gj] of SOI_SIGNS) {
      const i = gi - o.i, j = gj - o.j;
      if (!inZone(i, j)) continue;
      put(soiSignCanvas(n), i, j);
      this.landmarkSpots.push({ i, j, r: 1.6, name: n === 'R' ? L.soiRoadName : L.soiName.replace('{n}', n), sub: SOI_ALIAS[n] ? SOI_ALIAS[n][1] : '', t: 0 });
    }
    // BTS 역사: 선로 기둥 줄 위, 대로 북·남 보도까지 계단
    const MAIN = ['road', 'median', 'cross'];
    for (const st of BTS_STATIONS) {
      const ci = st.i - o.i;
      if (ci < -st.len / 2 || ci > z.W + st.len / 2) continue;
      const pil = z.props.filter((p) => p.kind === 'pillar').sort((a, b) => Math.abs(a.i - ci) - Math.abs(b.i - ci))[0];
      if (!pil || Math.abs(pil.i - ci) > 12) continue;
      const jc = pil.j;
      const reach = (dir: 1 | -1) => { let j = jc; while (MAIN.includes(tileAt(z, Math.round(ci), j + dir)) && Math.abs(j - jc) < 30) j += dir; return Math.abs(j - jc) + 1.5; };
      const d = stationCanvas(st, reach(-1), reach(1), false);
      const [bx, by] = iso(ci, jc);
      const parts = this.strips(tex(d.canvas), Math.round(bx + d.x), Math.round(by + d.y), Math.floor(ci + d.i0), Math.floor(jc + d.j0), d.w, d.d, 0.3);
      for (const s of parts) this.cullAdd(s, s.x, s.y, s.x + s.width, s.y + s.height);
      this.stations.push({ parts, i0: ci - st.len / 2, i1: ci + st.len / 2, j0: jc - 7, j1: jc + 7 }); // 밑에 들어가면 역 전체가 함께 옅어진다
      for (const f of [-0.3, 0, 0.3]) glowAt(Math.round(ci + f * st.len), jc + 6, 0, -124, 0xffe2a0, 0.9);
      const nm = L.btsName.replace('{name}', L.btsNames[st.key as keyof typeof L.btsNames] ?? st.en);
      this.landmarkSpots.push({ i: ci, j: jc, r: st.len / 2 + 2, name: nm, sub: L.btsSubEn ? st.en : st.th, t: 0 });
    }
    // 구역 명소
    for (const lm of LANDMARKS) {
      const i = lm.i - o.i, j = lm.j - o.j;
      if (!inZone(i, j)) continue;
      let pic: Pic;
      if (lm.kind === 'neonGate') { pic = neonGateCanvas(lm.text!, lm.sub!, true, lm.key === 'cowboy' ? 'pink' : 'blue'); glowAt(i, j, 0, -50, lm.key === 'cowboy' ? 0xff5ab0 : 0x5ad0ff, 1.3); }
      else if (lm.kind === 'billboard') { pic = billboardCanvas(lm.text!, lm.sub!, lm.key === 't21' ? 't21' : 'emporium', false); glowAt(i, j, 0, -64, lm.key === 't21' ? 0xbfe0ff : 0xffd77a, 0.9); }
      else if (lm.kind === 'helix') { pic = helixCanvas(false); glowAt(i, j, 0, -90, 0xffe7a8, 1.2); }
      else if (lm.kind === 'fountain') pic = fountainCanvas();
      else if (lm.kind === 'spot') pic = null as unknown as Pic; // 48차: 건물 자체가 명소 — 그림 없이 이름만
      else pic = parkSignCanvas(lm.text!, lm.sub!);
      if (pic) put(pic, i, j, 0.5, lm.kind === 'fountain' ? 0.2 : 0.9);
      const nm = L.landmarks[lm.key as keyof typeof L.landmarks];
      if (nm) this.landmarkSpots.push({ i, j, r: lm.kind === 'fountain' ? 7 : lm.kind === 'spot' ? 9 : 3, name: nm[0], sub: nm[1], t: 0 });
    }
  }
  /** 명소 가까이 가면 이름을 한 번 띄운다 (같은 곳은 1분에 한 번) */
  private lmT = 0;
  private updateLandmarks(dt: number) {
    if (this.stations.length) {
      const p = this.player;
      const k = this.stations.findIndex((s) => p.x >= s.i0 && p.x <= s.i1 && p.y >= s.j0 && p.y <= s.j1);
      if (k !== this.underStation) {
        for (const [n, s] of this.stations.entries()) for (const sp of s.parts) if (!sp.destroyed) sp.alpha = n === k ? 0.38 : 1;
        this.underStation = k;
      }
    }
    if ((this.lmT -= dt) > 0 || !this.landmarkSpots.length) return;
    this.lmT = 0.4;
    const p = this.player;
    for (const s of this.landmarkSpots) {
      if (s.t > 0) { s.t -= 0.4; continue; }
      if (Math.abs(p.x - s.i - 0.5) < s.r && Math.abs(p.y - s.j - 0.5) < s.r + 1) { s.t = 60; this.hooks.place(s.name, s.sub); break; }
    }
  }

  /** 지옥: 마른 나무 · 화로(늘 타는 불빛) · 부러진 돌기둥 · 경계 · 뼈와 고문 장면 · 층마다 다른 마을 울타리 */
  private placeHellProps() {
    const theme = floorDef(this.zone.hell!.floor).theme;
    const texOf = new Map<HTMLCanvasElement, Texture>();
    const fine = Math.min(2, window.devicePixelRatio || 1) >= 2 ? 'nearest' : 'linear';
    for (const p of this.zone.props) {
      const v = (p.i * 7 + p.j * 3) % 4;
      if (p.kind === 'torture') { this.addTorture(p.i, p.j, p.o ?? 0); continue; }
      const decor = p.kind === 'fence' || p.kind === 'wall' || p.kind === 'crag' || p.kind === 'htree' || p.kind === 'rock' || p.kind === 'crack' || p.kind === 'dicetable' || p.kind === 'campfire' || p.kind === 'bones' || p.kind === 'skulls' || p.kind === 'stake' || p.kind === 'cauldron' || p.kind === 'pyre' || p.kind === 'burntree' || p.kind === 'burncorpse' || p.kind === 'cage' || p.kind === 'bonfire' || p.kind === 'junk' || p.kind === 'reeds' || p.kind === 'mattress' || p.kind === 'anvil' || p.kind === 'forge' || p.kind === 'maskpost' || p.kind === 'tent' || p.kind === 'mirrorpost' || p.kind === 'bigmirror' || p.kind === 'pgate' || p.kind === 'streetclock' || p.kind === 'clocksculpt' || (p.kind === 'lantern' && theme !== 'ash');
      if (decor) {
        // 같은 그림이 되풀이되지 않게: 나무·바위·땅 자국은 24가지, 해골 더미·꼬챙이·철창·가마솥·뼈는 12가지
        let vv = Math.floor(((p.i * 73856093) ^ (p.j * 19349663)) >>> 0) % (p.kind === 'wall' ? 3 : p.kind === 'crag' ? 8 : p.kind === 'htree' || p.kind === 'rock' || p.kind === 'crack' ? 24 : p.kind === 'fence' ? 6 : 12);
        // 60차 후속: 3층 성벽 해골 장대는 칸마다 따로 (벽 그림이 셋뿐이라 하나에 붙으면 벽 셋에 하나꼴로 해골이 늘어서던 것) — 열에 하나 남짓만
        if (p.kind === 'wall' && theme === 'market' && Math.floor(((p.i * 83492791) ^ (p.j * 2654435761)) >>> 0) % 100 < 12) vv += 3;
        const hp = hellDecor(p.kind === 'fence' ? 'wallfence' : p.kind, theme, vv, p.o ?? 0);
        let tx = texOf.get(hp.canvas);
        if (!tx) { tx = Texture.from(hp.canvas); tx.source.scaleMode = fine; texOf.set(hp.canvas, tx); }
        const s = new Sprite(tx);
        const [x, y] = iso(p.i + 0.5, p.j + 0.5);
        s.anchor.set(hp.ax, hp.ay);
        s.scale.set(0.5);
        s.position.set(x, y);
        s.zIndex = hp.flat ? p.i + p.j - 0.45 : p.i + p.j + 0.99;
        this.objects.addChild(s);
        this.cullAdd(s, x - s.width * hp.ax, y - s.height * hp.ay, x + s.width * (1 - hp.ax), y + s.height * (1 - hp.ay));
        if (this.darkTile(p.i, p.j)) this.darkProps.push({ s, i: p.i, j: p.j }); // 60차: 칠흑 속의 나무 · 바위는 빛이 닿을 때만
        if (!hp.flat && p.kind !== 'fence' && p.kind !== 'lantern') {
          const w = s.width, h = s.height, x0 = x - w * hp.ax, y0 = y - h * hp.ay;
          this.addTall(s, x0, y0, x0 + w, y0 + h);
        }
        if (p.kind === 'bonfire' || p.kind === 'campfire' || p.kind === 'forge' || p.kind === 'anvil') this.addFire(x, y, p.kind, s.zIndex + 0.001); // 46차: 불꽃이 살아 움직인다
        if (hp.fires) for (const [fx, fy, fk] of hp.fires) this.addFire(x + fx, y + fy, fk, s.zIndex + 0.001); // 104차 화로 · 불 그릇 · 들판의 모닥불 · 불타는 나무 · 시체
        if (hp.glow) {
          const glow = new Sprite(this.glowTex());
          glow.anchor.set(0.5);
          glow.scale.set(p.kind === 'bonfire' || p.kind === 'pyre' ? 1.3 : p.kind === 'burntree' ? 1.0 : p.kind === 'tent' ? 0.5 : p.kind === 'crag' ? 0.6 : p.kind === 'htree' ? 0.45 : 0.7);
          glow.tint = hp.glowTint ?? 0xff7a32;
          glow.position.set(x + hp.glow[0], y + hp.glow[1]);
          glow.blendMode = 'add';
          this.lights.addChild(glow);
          this.glows.push({ s: glow, i: p.i, j: p.j });
          this.cullAdd(glow, glow.x - glow.width / 2, glow.y - glow.height / 2, glow.x + glow.width / 2, glow.y + glow.height / 2);
        }
        continue;
      }
      if (p.kind === 'fence') {
        const fp = streetProp('fence', v, p.o ?? 0, false, true);
        const ft = Texture.from(fp.canvas);
        ft.source.scaleMode = 'nearest';
        const fs = new Sprite(ft);
        const [fx, fy] = iso(p.i + 0.5, p.j + 0.5);
        fs.anchor.set(fp.ax, fp.ay);
        fs.position.set(fx, fy);
        fs.zIndex = p.i + p.j + 0.99;
        this.objects.addChild(fs);
        this.cullAdd(fs, fx - fs.width, fy - fs.height, fx + fs.width, fy + fs.height);
        continue;
      }
      const own = p.kind === 'tree' || p.kind === 'lamp' || p.kind === 'pillar' || p.kind === 'lantern';
      const pt = own ? null : propSprite(p.kind as 'cart', v % 3);
      if (!own && !pt) continue;
      const hp = own ? hellProp(p.kind === 'lantern' ? 'lamp' : p.kind, theme, v) : { canvas: null, ax: pt!.ax, ay: pt!.ay, glow: undefined as [number, number] | undefined };
      let tex: Texture;
      if (hp.canvas) { tex = Texture.from(hp.canvas); tex.source.scaleMode = 'nearest'; } else tex = pt!.tex;
      const s = new Sprite(tex);
      const [x, y] = iso(p.i + 0.5, p.j + 0.5);
      s.anchor.set(hp.ax, hp.ay);
      s.position.set(x, y);
      s.zIndex = p.i + p.j + 0.99;
      this.objects.addChild(s);
      this.cullAdd(s, x - s.width * hp.ax, y - s.height * hp.ay, x + s.width * (1 - hp.ax), y + s.height * (1 - hp.ay));
      if (p.kind !== 'lamp') {
        const w = s.width, h = s.height, x0 = x - w * hp.ax, y0 = y - h * hp.ay;
        this.addTall(s, x0, y0, x0 + w, y0 + h);
      }
      if (hp.glow) {
        const glow = new Sprite(this.glowTex());
        glow.anchor.set(0.5);
        glow.scale.set(0.75);
        glow.tint = 0xff7a32;
        glow.position.set(x + hp.glow[0], y + hp.glow[1]);
        glow.blendMode = 'add';
        this.lights.addChild(glow);
        this.glows.push({ s: glow, i: p.i, j: p.j });
      }
    }
  }

  // BTS 고가 상판: 같은 줄의 다음 기둥까지 한 칸씩 이어 붙인다 (선로는 +i 방향).
  // 선로가 휘어 j가 조금씩 바뀌는 구간은 계단처럼 보이지 않도록 상판 그림을 기울여(전단 변환) 매끈하게 잇는다.
  private placeDeck() {
    const deck = propSprite('deck', 0);
    if (!deck) return;
    const H = 196; // 상판 가운데선의 화면 높이 (픽셀) — 여기를 기준으로 기울인다
    const ps = this.zone.props.filter((p) => p.kind === 'pillar');
    for (const p of ps) {
      let best: { i: number; j: number } | null = null;
      for (const q of ps) {
        const di = q.i - p.i;
        if (di <= 0 || di > 20 || Math.abs(q.j - p.j) > 5) continue;
        if (!best || di < best.i - p.i) best = q;
      }
      if (!best) continue;
      const n = best.i - p.i;
      const sl = (best.j - p.j) / n; // 한 칸 갈 때 j 변화
      for (let k = 0; k < n; k++) {
        const fi = p.i + k;
        const fj = p.j + sl * k;
        const [x, y] = iso(fi + 0.5, fj + 0.5);
        const s = new Sprite(deck.tex);
        s.anchor.set(deck.ax, deck.ay);
        s.position.set(0, H);
        const c = new Container();
        c.addChild(s);
        // (16,8) → (16-16s, 8+8s), (-16,8) → 그대로
        const m = new Matrix(1 - sl / 2, sl / 4, -sl, 1 + sl / 2, Math.round(x), Math.round(y) - H);
        c.setFromMatrix(m);
        c.zIndex = fi + Math.round(fj) + 0.995;
        this.objects.addChild(c);
        // 기울인 상판의 화면 상자 (네 모서리를 변환해서 구한다)
        const w = s.width, h = s.height, lx = -w * deck.ax, ly = H - h * deck.ay;
        const xs: number[] = [], ys: number[] = [];
        for (const [u, v] of [[lx, ly], [lx + w, ly], [lx, ly + h], [lx + w, ly + h]]) { xs.push(m.a * u + m.c * v + m.tx); ys.push(m.b * u + m.d * v + m.ty); }
        this.addTall(c, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
      }
    }
  }

  private _glow?: Texture;
  /** 61차: 위에서 내려오는 빛 기둥 (가운데가 밝고 양옆으로 사라짐 · 위쪽은 하늘로 흐려짐) */
  private _beam?: Texture;
  private beamTex() {
    if (!this._beam) {
      const c = document.createElement('canvas'); c.width = 32; c.height = 256;
      const g = c.getContext('2d')!, img = g.createImageData(32, 256);
      for (let y = 0; y < 256; y++) for (let x = 0; x < 32; x++) {
        const u = Math.abs(x + 0.5 - 16) / 16, v = y / 255;
        const a = Math.pow(Math.max(0, 1 - u), 2.2) * Math.min(1, v / 0.55) * (v > 0.96 ? (1 - v) / 0.04 * 0.5 + 0.5 : 1);
        const k = (y * 32 + x) * 4; img.data[k] = 255; img.data[k + 1] = 236; img.data[k + 2] = 190; img.data[k + 3] = Math.round(a * 200);
      }
      g.putImageData(img, 0, 0);
      this._beam = tex(c);
    }
    return this._beam;
  }
  /** 109차 파를로의 담배 — 끝의 불씨는 숨 쉬듯 깜박이고, 가는 연기가 끊임없이 오르다 흩어진다. 몇 초마다 한 번 깊이 빨면 불씨가 밝아지고 뒤이어 뭉게 연기를 내뿜는다 */
  private cigFx(w: Walker, dt: number) {
    let c = w.cig;
    if (!c) {
      const glow = new Sprite(this.glowTex()); glow.anchor.set(0.5); glow.tint = 0xff5a1e; glow.blendMode = 'add'; glow.eventMode = 'none'; this.objects.addChild(glow);
      c = w.cig = { glow, puffs: [], next: 0.2, drag: 3 + Math.random() * 4 };
    }
    const on = w.down <= 0 && w.sprite.visible && w.sprite.alpha > 0.05;
    const k = bk(w), fl = Math.sign(w.sprite.scale.x || 1);
    const [tx, ty] = PARLO_TIP[w.dir] ?? PARLO_TIP.sw;
    const x = w.sprite.position.x + tx * k * fl, y = w.sprite.position.y + ty * k;
    const back = w.dir === 'n' || w.dir === 'ne';
    const puff = (big: boolean) => {
      const g = new Graphics(), r = big ? 1.6 + Math.random() * 0.8 : 0.9 + Math.random() * 0.4;
      g.circle(0, 0, 1).fill({ color: 0xe8e4dc }); g.eventMode = 'none'; g.position.set(x + (big ? (Math.random() - 0.5) * 2 : 0), y - 0.5); g.zIndex = w.x + w.y + 0.01; this.objects.addChild(g);
      c!.puffs.push({ g, t: 0, life: big ? 2.4 + Math.random() * 0.8 : 1.8 + Math.random() * 0.8, vx: (big ? (fl * (w.dir === 'sw' || w.dir === 'w' || w.dir === 'nw' ? -1 : 1)) * (5 + Math.random() * 4) : (Math.random() - 0.5) * 2.4), vy: big ? -(6 + Math.random() * 3) : -(7 + Math.random() * 3), r });
    };
    c.drag -= dt;
    const inhale = c.drag < 0;
    if (c.drag <= -1.2) { c.drag = 6 + Math.random() * 6; if (on) for (let n = 0; n < 4; n++) puff(true); } // 다 빨고 나면 뭉게 연기
    c.glow.visible = on && !back;
    c.glow.position.set(x, y); c.glow.zIndex = w.x + w.y + 0.006;
    c.glow.scale.set(inhale ? 0.068 + Math.min(1, -c.drag) * 0.018 : 0.05 + Math.sin(this.time * 2.7) * 0.007);
    c.glow.alpha = inhale ? 1 : 0.6 + Math.sin(this.time * 3.3) * 0.15;
    c.next -= dt;
    if (on && !inhale && c.next <= 0 && c.puffs.length < 16) { c.next = 0.3 + Math.random() * 0.28; puff(false); }
    for (let i = c.puffs.length - 1; i >= 0; i--) {
      const q = c.puffs[i];
      q.t += dt;
      const f = q.t / q.life;
      if (f >= 1 || !on) { q.g.destroy(); c.puffs.splice(i, 1); continue; }
      q.g.position.x += (q.vx * (1 - f * 0.6) + Math.sin(this.time * 2.2 + q.life * 9) * 2.2 * f) * dt;
      q.g.position.y += q.vy * (1 - f * 0.35) * dt;
      q.g.scale.set(q.r * (1 + f * 2.6));
      q.g.alpha = (q.r > 1.5 ? 0.42 : 0.3) * (f < 0.15 ? f / 0.15 : 1 - (f - 0.15) / 0.85);
      q.g.zIndex = w.x + w.y + 0.01;
    }
  }

  private glowTex() {
    if (!this._glow) this._glow = tex(glowCanvas());
    return this._glow;
  }

  /** margin = false 면 화면에 실제로 보이는 칸만 */
  private visibleRange(margin = true) {
    const sw = this.app.screen.width, sh = this.app.screen.height;
    const pts = [[0, 0], [sw, 0], [0, sh], [sw, sh]].map(([sx, sy]) => {
      const wx = (sx - this.camera.x) / this.zoom, wy = (sy - this.camera.y) / this.zoom;
      return [(wx / (TW / 2) + wy / (TH / 2)) / 2, (wy / (TH / 2) - wx / (TW / 2)) / 2];
    });
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const a = margin ? 4 : 0, b = margin ? 16 : 2;
    return { i0: Math.min(...xs) - a, i1: Math.max(...xs) + b, j0: Math.min(...ys) - a, j1: Math.max(...ys) + b };
  }

  /**
   * 120차 거리 렉 줄이기: 화면에 보이는 덩어리 · 건물은 예전처럼 바로 (가까운 것부터 프레임당 5~6ms 안에서),
   * 그 둘레(PRE칸)는 남는 시간에 미리 — 한 프레임에 한 단계씩 (땅 그림 → 눈 덮기 / 건물 그림 → 눈 덮기 · 조각내기)으로 나눠 그린다.
   * 버리는 것은 KEEP칸 밖으로 멀어졌을 때만 (오가는 길에서 같은 덩어리를 그렸다 버렸다 하지 않게)
   */
  private static readonly PRE = 10;
  private static readonly KEEP = 22;
  /** 이번 프레임에 그리기에 쓴 시간 (ms) — 건물 걷어내기 · 덩어리 · 건물이 나눠 쓴다 */
  private frameWork = 0;
  private preJob: { type: 'chunk'; key: string; ci: number; cj: number; canvas: { canvas: HTMLCanvasElement; x: number; y: number } | null } | { type: 'bld'; k: number; d: BuildDraw } | null = null;
  /** 120차: 건물 그림이 지금 화면(조금 넉넉히)에 걸치는가 — 바닥 마름모 + 높이로 어림 */
  private bOnScreen(b: Building) {
    const sw = this.app.screen.width, sh = this.app.screen.height, z = this.zoom;
    const [lx] = iso(b.i0, b.j0 + b.d), [rx] = iso(b.i0 + b.w, b.j0), [, ty] = iso(b.i0, b.j0), [, by] = iso(b.i0 + b.w, b.j0 + b.d);
    const top = ty - (b.h * 1.35 + 26) * 4 - 120; // 탑처럼 높은 건물도 넉넉히
    const X0 = lx * z + this.camera.x, X1 = rx * z + this.camera.x, Y0 = top * z + this.camera.y, Y1 = by * z + this.camera.y;
    const m = 80;
    return X1 > -m && X0 < sw + m && Y1 > -m && Y0 < sh + m;
  }
  private chunkCanvas(ci: number, cj: number) {
    const shore = this.zone.interior?.kind === 'shore';
    return perf('chunk', () => shore ? drawShoreChunk(ci * CHUNK, cj * CHUNK) : this.zone.heavenGen ? drawHeavenGround(this.zone, ci * CHUNK, cj * CHUNK, CHUNK) : this.zone.hell ? drawHellGround(this.zone, floorDef(this.zone.hell.floor).theme, ci * CHUNK, cj * CHUNK) : kitOk ? drawGroundKit(this.zone, ci * CHUNK, cj * CHUNK, this.realm === 'heaven' ? this.zone.edges : undefined, this.realm === 'heaven') : drawGroundChunk(this.zone, ci * CHUNK, cj * CHUNK));
  }
  private chunkSnow(ci: number, cj: number, ch: { canvas: HTMLCanvasElement; x: number; y: number } | null) {
    const shore = this.zone.interior?.kind === 'shore';
    if (ch && kitOk && !shore && !this.zone.heavenGen && !this.zone.hell && this.season() === 'winter') perf('snow', () => snowGround(ch.canvas, ch.x, ch.y, this.zone, ci * CHUNK, cj * CHUNK, CHUNK, (i, j) => this.dalSnow(i, j))); // 44차 서울 겨울 눈
  }
  private chunkPlace(key: string, ch: { canvas: HTMLCanvasElement; x: number; y: number } | null) {
    const s = new Sprite(ch ? tex(ch.canvas) : Texture.EMPTY);
    if (ch) s.position.set(ch.x, ch.y);
    this.ground.addChild(s);
    this.chunks.set(key, s);
  }
  private stream(all: boolean) {
    const shore = this.zone.interior?.kind === 'shore';
    if (this.zone.interior && !shore) return; // 방은 처음에 한 장으로 다 그린다 (32차: 긴 해변은 덩어리로)
    const r = this.visibleRange();
    const out = !!this.zone.beyond || shore; // 32차: 지도 밖까지 그린다
    const cr = (m: number) => ({
      c0: Math.floor((out ? r.i0 - m : Math.max(0, r.i0 - m)) / CHUNK), c1: Math.floor((out ? r.i1 + m : Math.min(this.zone.W - 1, r.i1 + m)) / CHUNK),
      d0: Math.floor((out ? r.j0 - m : Math.max(0, r.j0 - m)) / CHUNK), d1: Math.floor((out ? r.j1 + m : Math.min(this.zone.H - 1, r.j1 + m)) / CHUNK),
    });
    const V = cr(0), Pr = this.zone.hell || all ? V : cr(WorldScene.PRE), K = this.zone.hell ? V : cr(WorldScene.KEEP);
    const { c0, c1, d0, d1 } = V;
    const want = new Set<string>();
    const missing: { key: string; ci: number; cj: number; d: number }[] = [];
    const sr = this.visibleRange(false);
    const cx = (sr.i0 + sr.i1) / 2, cy = (sr.j0 + sr.j1) / 2;
    let pick: { key: string; ci: number; cj: number; d: number; vis: boolean } | null = null;
    for (let cj = d0; cj <= d1; cj++)
      for (let ci = c0; ci <= c1; ci++) {
        const key = `${ci},${cj}`;
        want.add(key);
        if (!this.chunks.has(key) && this.zone.hell && !all) {
          // 지옥 바닥은 점마다 계산해 무겁다: 한 덩어리씩, 프레임마다 몇 ms씩 나눠 그린다 (멈칫거림 없이)
          // 화면 가운데에 가까운 덩어리부터. 화면 안에 비어 보이는 덩어리는 더 빨리(프레임당 14ms)
          if (!this.gjob) {
            const d = Math.hypot((ci + 0.5) * CHUNK - cx, (cj + 0.5) * CHUNK - cy);
            if (!pick || d < pick.d) pick = { key, ci, cj, d, vis: ci * CHUNK < sr.i1 && (ci + 1) * CHUNK > sr.i0 && cj * CHUNK < sr.j1 && (cj + 1) * CHUNK > sr.j0 };
          }
          continue;
        }
        // 120차: 화면에 실제로 걸치는 덩어리만 바로 그린다 (둘레 여백에 있는 것은 남는 시간에 미리 그리기로)
        const onScreen = all || this.zone.hell || (ci * CHUNK < sr.i1 + 2 && (ci + 1) * CHUNK > sr.i0 - 2 && cj * CHUNK < sr.j1 + 2 && (cj + 1) * CHUNK > sr.j0 - 2);
        if (!this.chunks.has(key) && onScreen) missing.push({ key, ci, cj, d: Math.hypot((ci + 0.5) * CHUNK - cx, (cj + 0.5) * CHUNK - cy) });
      }
    // 22차: 한 프레임에 몰아 그리지 않는다 — 화면 가운데에 가까운 덩어리부터, 프레임당 약 5ms 안에서 (그래도 한 프레임에 하나는)
    const t0 = performance.now();
    const spent = () => performance.now() - t0 + this.frameWork;
    missing.sort((a, b) => a.d - b.d);
    let made = 0;
    for (const { key, ci, cj } of missing) {
      if (!all && made > 0 && spent() > 5) break;
      made++;
      // 미리 그리던 덩어리가 화면에 들어왔으면 남은 단계만
      const pj = this.preJob;
      const ch = pj?.type === 'chunk' && pj.key === key ? pj.canvas : this.chunkCanvas(ci, cj);
      if (pj?.type === 'chunk' && pj.key === key) this.preJob = null;
      this.chunkSnow(ci, cj, ch);
      this.chunkPlace(key, ch);
    }
    if (pick && !this.gjob) this.gjob = { key: pick.key, vis: pick.vis, job: hellGroundJob(this.zone, floorDef(this.zone.hell!.floor).theme, pick.ci * CHUNK, pick.cj * CHUNK) };
    if (this.gjob && !want.has(this.gjob.key)) this.gjob = null;
    const keep = new Set<string>();
    for (let cj = K.d0; cj <= K.d1; cj++) for (let ci = K.c0; ci <= K.c1; ci++) keep.add(`${ci},${cj}`);
    for (const [key, s] of this.chunks) if (!keep.has(key)) { s.destroy({ texture: s.texture !== Texture.EMPTY, textureSource: s.texture !== Texture.EMPTY }); this.chunks.delete(key); }
    for (const key of want) if (!this.dViews.has(key) && (this.dIndex.has(key) || this.wIndex.has(key))) this.dViews.set(key, perf('decor', () => this.makeDecor(key)));
    for (const [key, v] of this.dViews) if (!keep.has(key)) { for (const s of v.sprites) s.destroy(); v.wires?.destroy(); this.dViews.delete(key); }
    const wantB = new Set<number>();
    const missB: { k: number; d: number }[] = [];
    for (let cj = d0 - 1; cj <= d1; cj++)
      for (let ci = c0 - 1; ci <= c1; ci++)
        for (const k of this.bIndex.get(`${ci},${cj}`) ?? []) {
          wantB.add(k);
          if (!this.bViews.has(k)) { const bb = this.bAt(k); if (this.heavenOut(bb.i0, bb.j0, bb.w, bb.d)) continue; if (!all && !this.zone.hell && !this.bOnScreen(bb)) continue; missB.push({ k, d: Math.hypot(bb.i0 + bb.w / 2 - cx, bb.j0 + bb.d / 2 - cy) }); }
        }
    // 건물도 가까운 것부터, 남은 시간 안에서 (땅을 하나도 안 그린 프레임엔 적어도 하나)
    missB.sort((a, b) => a.d - b.d);
    let madeB = 0;
    for (const { k } of missB) {
      if (!all && (made + madeB > 0) && spent() > 6) break;
      madeB++;
      const pj = this.preJob;
      const pre = pj?.type === 'bld' && pj.k === k ? pj.d : undefined;
      if (pre) this.preJob = null;
      this.bViews.set(k, perf('building', () => this.makeBuilding(this.bAt(k), pre)));
    }
    let more = missing.length > made || missB.length > madeB;
    // 120차: 할 일이 없던 프레임에만, 둘레를 미리 한 단계 (덩어리 → 건물 순, 가까운 것부터)
    if (!all && made + madeB === 0 && this.frameWork < 2 && Pr !== V) {
      if (!this.preJob) {
        let best: { key: string; ci: number; cj: number; d: number } | null = null;
        for (let cj = Pr.d0; cj <= Pr.d1; cj++) for (let ci = Pr.c0; ci <= Pr.c1; ci++) {
          const key = `${ci},${cj}`;
          if (this.chunks.has(key)) continue;
          const d = Math.hypot((ci + 0.5) * CHUNK - cx, (cj + 0.5) * CHUNK - cy);
          if (!best || d < best.d) best = { key, ci, cj, d };
        }
        if (best) { this.preJob = { type: 'chunk', key: best.key, ci: best.ci, cj: best.cj, canvas: this.chunkCanvas(best.ci, best.cj) }; more = true; }
        else {
          let bk = -1, bd = Infinity;
          for (let cj = Pr.d0 - 1; cj <= Pr.d1; cj++) for (let ci = Pr.c0 - 1; ci <= Pr.c1; ci++) for (const k of this.bIndex.get(`${ci},${cj}`) ?? []) {
            if (this.bViews.has(k)) continue;
            const bb = this.bAt(k); if (this.heavenOut(bb.i0, bb.j0, bb.w, bb.d)) continue;
            const d = Math.hypot(bb.i0 + bb.w / 2 - cx, bb.j0 + bb.d / 2 - cy);
            if (d < bd) { bd = d; bk = k; }
          }
          if (bk >= 0) { this.preJob = { type: 'bld', k: bk, d: perf('preB', () => this.drawBuildingArt(this.bAt(bk))) }; more = true; }
        }
      } else {
        const pj = this.preJob;
        this.preJob = null;
        if (pj.type === 'chunk') { if (!this.chunks.has(pj.key)) { this.chunkSnow(pj.ci, pj.cj, pj.canvas); this.chunkPlace(pj.key, pj.canvas); } }
        else if (!this.bViews.has(pj.k)) this.bViews.set(pj.k, perf('building', () => this.makeBuilding(this.bAt(pj.k), pj.d)));
        more = true;
      }
    }
    this.streamMore = more;
    this.frameWork += performance.now() - t0;
    const keepB = new Set<number>();
    for (let cj = K.d0 - 1; cj <= K.d1; cj++) for (let ci = K.c0 - 1; ci <= K.c1; ci++) for (const k of this.bIndex.get(`${ci},${cj}`) ?? []) keepB.add(k);
    for (const [k, v] of this.bViews) if (!keepB.has(k)) { this.dropBuilding(v); this.bViews.delete(k); }
  }

  private propTex = new Map<PropPic, Texture>();
  private makeDecor(key: string) {
    const sprites: Sprite[] = [];
    for (const p of this.dIndex.get(key) ?? []) {
      if (this.heavenOut(p.i, p.j)) continue;
      const v = Math.floor(((p.i * 7 + p.j * 13) % 17) % 6);
      const pp = streetProp(p.kind, v, p.o ?? 0);
      let tx = this.propTex.get(pp);
      if (!tx) { tx = Texture.from(pp.canvas); tx.source.scaleMode = 'nearest'; this.propTex.set(pp, tx); }
      const s = new Sprite(tx);
      const [x, y] = iso(p.i + 0.5, p.j + 0.5);
      s.anchor.set(pp.ax, pp.ay);
      s.position.set(x, y);
      s.zIndex = p.i + p.j + 0.98;
      s.eventMode = 'none';
      this.objects.addChild(s);
      sprites.push(s);
    }
    // 전선: 전봇대 꼭대기끼리 처지게 세 가닥 (사람·건물 위로 지나간다)
    let wires: Graphics | null = null;
    const ws = this.wIndex.get(key);
    if (ws?.length) {
      wires = new Graphics();
      wires.eventMode = 'none';
      wires.zIndex = 9e5;
      for (const [a, b, c, d] of ws) {
        const [x0, y0] = iso(a + 0.5, b + 0.5), [x1, y1] = iso(c + 0.5, d + 0.5);
        for (let k = 0; k < 3; k++) {
          const sag = 10 + k * 5, oy = -106 + k * 4;
          wires.moveTo(x0 - 12 + k * 8, y0 + oy).quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + oy + sag * 2, x1 - 12 + k * 8, y1 + oy);
        }
      }
      wires.stroke({ color: 0x1a1816, width: 1, alpha: 0.85 });
      this.objects.addChild(wires);
    }
    return { sprites, wires };
  }

  /** 건물 간판 이름 */
  private nameOf(b: Building) {
    const L = t();
    if (b.hk === 'idol') { const f = this.zone.hell?.floor ?? 1; return f === 1 ? L.idolAsh : f === 2 ? L.idolMaw : f === 4 ? L.idolAnvil : f === 5 ? L.idolMask : f === 6 ? L.idolMirror : f === 7 ? L.idolLock : f === 8 ? L.idolHunt : f === 9 ? L.idolClock : f === 10 ? L.idolRot : f === 13 ? L.idolAbyss : L.idolScale; } // 34차: 4층 거대한 모루가 '피의 저울'로 나오던 것
    if (b.hk === 'smithy') return L.ferumSmithy;
    if (b.hk === 'apostle') return L.apostles[b.n ?? 0]?.[0] ?? ''; // 60차 3단계 12층 악마 신전
    if (b.hk && (B60_NAMES as string[]).includes(b.hk)) return (L.bld60 as Record<string, string[]>)[b.hk]?.[0] ?? '';
    if (b.cat === 'billboard') return L.bbName; // 83차
    if (b.mafia) return L.mafiaDoor; // 100차 간판 없는 사무실: 이름 대신 '간판 없는 철문'
    if (b.cat === 'upgate') return L.gateLabel; // 93차
    if (b.cat === 'staffdoor') return L.staffDoorSign;
    if (b.hk === 'mineshaft') return L.mineName;
    if (b.hk === 'puppetidol') return L.puppetIdol;
    return b.cat === 'ujusae' ? '' : b.cat === 'loan' ? L.beskHouse : b.cat === 'hbank' ? L.hbankName : b.cat === 'atone' ? L.atoneName : b.cat === 'rebirth' ? L.rebirthName : buildingName(b, lang());
  }
  /** 107차 현실 간판: 방콕 구역은 태국 간판, 서울 구역은 한국 간판 — 그 나라 말로 (영어 가게 이름은 영어). 천국 · 지옥은 예전처럼 내 언어 */
  private signLocal(): 'th' | 'ko' | 'zh' | null {
    if (this.realm !== 'real' || this.zone.hell || this.zone.interior || this.zone.heavenGen) return null;
    if (this.zone.city === 'hk') return 'zh'; // 113차 홍콩: 번체 한자 · 영어 간판
    return this.zone.city === 'seoul' || /^seoul-/.test(this.zone.id) ? 'ko' : /^bkk-/.test(this.zone.id) ? 'th' : null;
  }
  private signOf(b: Building): [string, SignOpt] {
    const nm = this.nameOf(b), local = this.signLocal(), p = mainPoi(b);
    if (local && local !== 'zh' && b.cat === 'billboard') return [dictFor(local).bbName, { style: local }]; // 83차 광고판 빌딩도 그 나라 말로
    if (!local || !p || b.mafia || b.cat === 'ujusae') return [nm, {}];
    if (local === 'zh') return [signName(p, 'zh'), { style: 'zh', sign2: signNameZh2(p) }]; // 113차 홍콩: 둘째 줄은 영어 (영어 간판이면 한자 업종)
    const p2 = ((b as { pois?: Poi[] }).pois ?? []).slice(1).find((q) => q.t !== p.t);
    return [signName(p, local), { style: local, sign2: p2 ? signName(p2, local) : undefined }];
  }
  private kitDraw(b: Building) { const [sg, so] = this.signOf(b); return drawBuildingKit(b, sg, this.night === 1, this.low, so); }
  /** 107차: 간판 글자가 내 언어와 다르면 내 언어로 옮긴 이름 (입구 문 아이콘 위에 함께) — 같으면 null */
  private signTr(b: Building): { name: string; sub: string } | null {
    if (!this.signLocal()) return null;
    const [sign] = this.signOf(b), name = this.nameOf(b), l = lang();
    // 간판이 이미 내 글자(한국어 → 한글 · 태국어 → 태국 글자 · 영어 → 로마자만)면 옮기지 않는다 ('SCB Exchange' 간판 위에 'SCB'가 또 뜨던 것)
    const mine = l === 'ko' ? /[가-힣]/.test(sign) : l === 'th' ? /[\u0E00-\u0E7F]/.test(sign) : /^[\x20-\x7E\u00C0-\u024F\u2018-\u201F\u2013\u2014]+$/.test(sign);
    return name && sign !== name && !mine ? { name, sub: this.subOf(b) } : null;
  }
  /** 건물 이름 아래 한 줄 */
  private subOf(b: Building) {
    const L = t();
    if (b.hk === 'idol') { const f = this.zone.hell?.floor ?? 1; return f === 1 ? L.idolAshSub : f === 2 ? L.idolMawSub : f === 4 ? L.idolAnvilSub : f === 5 ? L.idolMaskSub : f === 6 ? L.idolMirrorSub : f === 7 ? L.idolLockSub : f === 8 ? L.idolHuntSub : f === 9 ? L.idolClockSub : f === 10 ? L.idolRotSub : f === 13 ? L.idolAbyssSub : L.idolScaleSub; }
    if (b.hk === 'smithy') return L.ferumSmithySub;
    if (b.hk === 'apostle') return L.apostles[b.n ?? 0]?.[1] ?? '';
    if (b.hk && (B60_NAMES as string[]).includes(b.hk)) return (L.bld60 as Record<string, string[]>)[b.hk]?.[1] ?? '';
    if (b.cat === 'billboard') return L.bbSub; // 83차
    if (b.hk === 'mineshaft') return L.mineSub;
    if (b.hk === 'puppetidol') return L.puppetIdolSub;
    return b.cat === 'loan' ? L.beskHouseSub : b.cat === 'hbank' ? L.hbankSub : b.cat === 'atone' ? L.atoneSub : b.cat === 'rebirth' ? L.rebirthSub : buildingSub(b, lang());
  }

  /**
   * 건물을 세로 띠(32px)로 잘라 띠마다 앞뒤 순서를 따로 준다.
   * 건물 한 장에 순서 하나만 주면 넓은 건물 뒤를 걷는 사람이 지붕 위에 그려진다
   */
  /** 그림 한 장을 세로 띠로 잘라 띠마다 앞뒤 순서를 준다 (바닥 사각형 i0·j0·w·d 기준) */
  private strips(base: Texture, dx: number, dy: number, i0: number, j0: number, bw: number, bd: number, bias = -0.2, k = 1): Sprite[] {
    const i1 = i0 + bw, j1 = j0 + bd;
    const cornerX = (i1 - j1) * (TW / 2);
    const key = (sx: number) => (sx < cornerX ? 2 * j1 + sx / (TW / 2) : 2 * i1 - sx / (TW / 2));
    const parts: Sprite[] = [];
    // k = 그림 밀도 (2 = 관리자가 올린 2배 그림: 띠도 두 배로 잘라 반으로 줄여 놓는다)
    const W = base.source.width, H = base.source.height, SW = 32 * k;
    for (let cx = 0; cx < W; cx += SW) {
      const w = Math.min(SW, W - cx);
      const s = new Sprite(new Texture({ source: base.source, frame: new Rectangle(cx, 0, w, H) }));
      s.position.set(dx + cx / k, dy);
      if (k !== 1) s.scale.set(1 / k);
      const a = dx + cx / k, z = dx + (cx + w) / k;
      s.zIndex = Math.min(key(a), key(z), a < cornerX && z > cornerX ? key(cornerX) : 1e9) + bias;
      this.objects.addChild(s);
      parts.push(s);
    }
    return parts;
  }

  /** 120차: 건물 그림의 첫 단계 (눈 · 조각내기 전) — 미리 그려 둘 때는 이것만 한 프레임에 */
  private drawBuildingArt(b: Building): BuildDraw {
    const hellTheme = this.zone.hell ? floorDef(this.zone.hell.floor).theme : null;
    const hf = this.zone.hell?.floor ?? 0;
    const dal = this.zone.city === 'seoul' && (b.hut || b.cat === 'home');
    const snowy = this.season() === 'winter';
    const lmk = (b as { lmk?: LandmarkBuild }).lmk;
    const bbd = b.cat === 'billboard' ? drawBillboardTower(b, (b as { bb?: 'L' | 'R' }).bb ?? 'L', this.night === 1, dictFor(((sl) => (sl && sl !== 'zh' ? sl : lang()))(this.signLocal())).bbDesk) : null; // 83차 광고판 빌딩
    let viaKit = false; // 115차: 거리 상가 그림으로 그렸는가 (걷어낼 수 있는 건물)
    const d = bbd ? { canvas: bbd.canvas, x: bbd.x, y: bbd.y } : b.cat === 'adstand' ? (this.zone.hell ? drawHellStand(b) : drawAdStand(b)) : lmk && this.realm === 'real' ? landmarkBuildingCanvas(b, lmk, this.night === 1) : dal ? drawDalHouse(b, this.night === 1, b.cat === 'home', !!b.yunae, snowy) : b.cat === 'palace' ? drawPalaceGate(b, this.nameOf(b) ?? '') : b.cat === 'shipctr' ? drawShipCenter(b, this.nameOf(b) ?? '') : b.cat === 'post' && this.realm === 'heaven' ? drawMarbleShop(b, this.nameOf(b) ?? '') : b.cat === 'attraction' ? drawAttraction(b) : b.cat === 'sanct' ? drawSanctum(b) : this.realm === 'heaven' && (b.cat === 'shop' || b.cat === 'hotel' || b.cat === 'hbath' || b.cat === 'hwc') && !this.zone.interior ? drawMarbleShop(b, this.nameOf(b)) : b.cat === 'ujusae' ? (hf ? drawYuhwang(b, hf) : this.realm === 'heaven' ? drawCosmicBirdHeaven(b) : drawCosmicBird(b, this.night === 1)) : b.cat === 'hbank' ? drawHellBank(b, hf || 1) : b.cat === 'atone' ? drawAtone(b, hf || 1) : b.cat === 'upgate' ? drawUpGate(b, hf || 4, this.upGateOpen()) : b.cat === 'staffdoor' ? drawStaffDoor(b, hf || 1, t().staffDoorSign) : b.cat === 'rebirth' ? drawRebirthGate(b) : b.cat === 'loan' ? drawLoanHouse(b) : hellTheme ? drawHellStructure(b, hellTheme, true) : kitOk ? ((viaKit = true), this.kitDraw(b)) : drawBuilding(b, this.signOf(b)[0], this.night === 1);
    return { d, bbd, viaKit, night: this.night, low: this.low };
  }
  private makeBuilding(b: Building, pre?: BuildDraw): BView {
    if (!bldArtLoad && (b.cat === 'ujusae' || b.cat === 'loan')) loadBuildingArt().then((any) => { if (any && !this.root.destroyed) this.clearBuildings(); }); // 바꾼 건물 그림이 오면 다시 세운다
    const hellTheme = this.zone.hell ? floorDef(this.zone.hell.floor).theme : null;
    const hf = this.zone.hell?.floor ?? 0;
    // 24차 서울 달동네: 낮은 벽돌집과 내 집은 따로 그린다
    const dal = this.zone.city === 'seoul' && (b.hut || b.cat === 'home');
    const snowy = this.season() === 'winter';
    const lmk = (b as { lmk?: LandmarkBuild }).lmk; // 47차 명소 건물
    const st = pre && pre.night === this.night && pre.low === this.low ? pre : this.drawBuildingArt(b); // 120차: 미리 그려 둔 첫 단계가 있으면 그대로
    const bbd = st.bbd, viaKit = st.viaKit;
    let d = st.d;
    // 44차 서울 겨울: 옥상 · 처마 · 창턱에 쌓인 눈 (달동네는 더 수북이)
    if (snowy && b.cat !== 'palace' && !b.yunae && !bbd) d = { ...d, canvas: snowBuilding(d.canvas, b.i0 * 31 + b.j0 * 17, dal || this.dalSnow(b.i0, b.j0), !dal && kitOk && b.cat !== 'ujusae' && b.cat !== 'loan' && b.cat !== 'attraction' ? { ox: d.x, oy: d.y, b, z: buildingTop(b, this.low) - PPX } : undefined) };
    // 17차: 지옥 건물마다 층의 흔적 (1층 화산재 · 2층 이끼와 진흙 · 3층 핏빛과 홍등). 유황새는 따로 그린다, 환생 로비는 홀로 멀쩡하다
    if (hf && b.cat !== 'ujusae' && b.cat !== 'rebirth' && b.cat !== 'upgate') d = { ...d, canvas: weatherHell(d.canvas, hf, b.i0 * 31 + b.j0 * 17, { lanterns: !['carcass', 'bonepile', 'guts', 'idol', 'smithy'].includes(b.hk ?? '') }) };
    // 관리자가 갈아 끼운 그림 (같은 크기 또는 2배)
    const art0 = b.cat === 'ujusae' && hf ? BLD_ART[`bld-hell-${hf}`] : b.cat === 'ujusae' && this.realm === 'heaven' ? BLD_ART['bld-ujusae-heaven'] : b.cat === 'ujusae' ? (this.night === 1 ? BLD_ART['bld-ujusae-night'] ?? BLD_ART['bld-ujusae'] : BLD_ART['bld-ujusae']) : b.cat === 'loan' ? BLD_ART['bld-loan'] : undefined;
    const k = art0 ? (art0.width === d.canvas.width * 2 && art0.height === d.canvas.height * 2 ? 2 : art0.width === d.canvas.width && art0.height === d.canvas.height ? 1 : 0) : 0;
    const art = art0 && k ? snappedArt(art0, d.canvas, k) : art0; // 76차: 아래쪽 투명 줄 때문에 떠 보이던 것 — 기본 그림의 땅 줄에 붙인다
    if (art && k === 2) { const c1 = document.createElement('canvas'); c1.width = d.canvas.width; c1.height = d.canvas.height; const g1 = c1.getContext('2d')!; g1.imageSmoothingEnabled = false; g1.drawImage(art, 0, 0, c1.width, c1.height); d = { ...d, canvas: c1 }; }
    else if (art && k === 1) d = { ...d, canvas: art };
    const base = tex(art && k ? art : d.canvas);
    const W = d.canvas.width, H = d.canvas.height;
    const parts = this.strips(base, d.x, d.y, b.i0, b.j0, b.w, b.d, -0.2, k === 2 ? 2 : 1);
    const top = bbd ? BB_TOP + 24 : lmk && this.realm === 'real' ? landmarkTop(b.h, lmk) + 40 : dal ? 34 + 16 + Math.min(b.w, b.d) * 3 : b.cat === 'palace' ? b.h + 40 : b.cat === 'shipctr' ? b.h + 70 : b.cat === 'post' && this.realm === 'heaven' ? b.h + 30 : b.cat === 'attraction' ? b.h + 30 : b.cat === 'sanct' ? (SANCT_TOP[(b as { att?: string }).att ?? 'church'] ?? 260) + 20 : this.realm === 'heaven' && (b.cat === 'shop' || b.cat === 'hotel') ? b.h + 30 : b.cat === 'ujusae' ? COSMIC_TOP : b.cat === 'loan' ? LOAN_TOP : b.cat === 'hbank' ? b.h + 26 + 16 + 18 + 40 : b.cat === 'atone' ? b.h + 26 + 86 : b.cat === 'rebirth' ? b.h + 4 : hellTheme ? b.h : kitOk ? buildingTop(b, this.low) : buildingHeight(b.h);
    const [lx] = iso(b.i0 + b.w / 2, b.j0 + b.d / 2);
    // 22차: 벽이 있는 자리(투명 여백 판정)는 처음 필요할 때 만든다 — 건물을 세울 때마다 픽셀 전체를 읽던 비용을 뺐다
    const mon0 = this.monitorFor(b), sign = b.cat === 'staffdoor' && !this.zone.interior ? this.signFor(b) : null;
    const mon = mon0 || sign ? [...(mon0 ?? []), ...(sign?.parts ?? [])] : null;
    return { parts, base, x: d.x, y: d.y, w: W, h: H, top, lx, ly: (b.i0 + b.j0) * (TH / 2) - top + 4, cv: d.canvas, b, ...(bbd ? { bb: { s: bbd.screen, key: '' } } : {}), ...(mon ? { mon } : {}), ...(sign ? { signTex: sign.tex } : {}), ...(viaKit && !art ? { kit: true } : {}) };
  }
  /** 96차: 직원 전용 팻말 — 화면 배율 × 기기 해상도만큼 큰 그림을 왼쪽 앞 벽면 기울기 그대로 붙인다 (건물 그림 해상도로 그린 글자가 늘어나 흐렸다).
   *  반 칸씩 잘라 조각마다 앞뒤 순서를 준다 (앞을 지나는 사람에게 가려지게) */
  private signFor(b: Building): { parts: Sprite[]; tex: Texture } {
    const S = Math.min(4, Math.max(2, Math.ceil((this.app.renderer.resolution || 1) * Math.max(this.zoom, this.wantZoom()))));
    const faceW = (b.w - 0.2) * (TW / 2);
    const art = staffSignArt(t().staffDoorSign, faceW, S);
    const j1 = b.j0 + b.d, a0 = b.i0 + 0.1 + (faceW - art.pw) / 2 / (TW / 2), lenI = art.pw / (TW / 2);
    const [ox, oy] = iso(a0, j1 + 0.05), zTop = b.h - 2;
    const tex = Texture.from(art.canvas); tex.source.scaleMode = 'linear';
    const CW = art.canvas.width, CH = art.canvas.height, N = Math.max(1, Math.ceil(lenI / 0.5)), parts: Sprite[] = [];
    for (let k = 0; k < N; k++) {
      const x0 = Math.round((k / N) * CW), x1 = Math.round(((k + 1) / N) * CW);
      const s = new Sprite(new Texture({ source: tex.source, frame: new Rectangle(x0, 0, x1 - x0, CH) }));
      s.setFromMatrix(new Matrix(1 / S, 0.5 / S, 0, 1 / S, ox + x0 / S, oy - zTop + (0.5 * x0) / S));
      s.zIndex = a0 + ((k + 1) / N) * lenI + j1 - 0.19;
      s.eventMode = 'none';
      this.objects.addChild(s);
      parts.push(s);
    }
    return { parts, tex };
  }
  // ───────── 89차 거리 전광판: 두 도시 모든 구역, 대로를 마주 보는 상가 건물 2층 높이 ─────────
  // 화면 그림은 한 장(모두 같은 순간 같은 광고)을 같이 쓰고, 건물 띠처럼 면을 따라 조각내어 앞뒤 순서를 준다 (지나가는 사람 · 앞 건물과 겹쳐도 바르게)
  private monPlan: Map<Building, MonSpec> | null = null;
  private monCv: HTMLCanvasElement | null = null;
  private monTex: Texture | null = null;
  private monKey = '';
  private monitorFor(b: Building): Sprite[] | null {
    if (this.zone.interior) return null;
    let sp: MonSpec | undefined = b.mon; // 90차: 손으로 정한 자리 (천국 영화관 · 서점 · 동물원 앞 광고판)
    if (!sp) {
      if (this.realm !== 'real' || this.zone.hell || this.zone.heavenGen || !/^(bkk|seoul)-/.test(this.zone.id)) return null;
      this.monPlan ??= planMonitors(this.zone);
      sp = this.monPlan.get(b);
    }
    if (!sp) return null;
    const src = this.ensureMonTex();
    const edge = Math.hypot(TW / 2, TH / 2);
    const hpx = (sp.len * edge * MON_CH) / MON_CW; // 화면 높이 (px) — 면 길이에 맞춘 16:9
    const z0 = b.mon?.z0 ?? GPX + 6, zTop = z0 + hpx; // 1층 처마 바로 위 (낮은 건물로 그릴 때는 옥상 난간에 걸쳐 선다)
    const i1 = b.i0 + b.w, j1 = b.j0 + b.d;
    // 왼쪽 위 꼭짓점 · 가로 방향 (L 면은 오른쪽 아래로, R 면은 오른쪽 위로 읽힌다)
    const [ox, oy] = sp.face === 'L' ? iso(sp.a, j1) : iso(i1, sp.a + sp.len);
    const ux = sp.len * (TW / 2), uy = sp.face === 'L' ? sp.len * (TH / 2) : -sp.len * (TH / 2);
    const N = Math.ceil(sp.len), out: Sprite[] = [];
    for (let k = 0; k < N; k++) {
      const f0 = k / N, fw = MON_CW / N;
      const s = new Sprite(new Texture({ source: src, frame: new Rectangle(Math.round(f0 * MON_CW), 0, Math.round(fw), MON_CH) }));
      s.setFromMatrix(new Matrix(ux / N / Math.round(fw), uy / N / Math.round(fw), 0, hpx / MON_CH, ox + ux * f0, oy + uy * f0 - zTop));
      // 이 조각이 덮는 칸 가운데 가장 앞쪽(큰 i+j)보다 아주 조금 위 — 같은 건물의 벽 띠(-0.2)보다 앞, 그 앞을 지나는 것보다 뒤
      s.zIndex = (sp.face === 'L' ? sp.a + (k + 1) * (sp.len / N) + j1 : i1 + sp.a + sp.len - k * (sp.len / N)) - 0.19;
      s.eventMode = 'none';
      this.objects.addChild(s);
      out.push(s);
      this.adSprites.push(s);
    }
    return out;
  }
  private ensureMonTex() {
    if (!this.monCv) {
      this.monCv = document.createElement('canvas'); this.monCv.width = MON_CW; this.monCv.height = MON_CH;
      this.monTex = Texture.from(this.monCv);
      this.monKey = '';
      this.paintMonitor(); // 첫 그림 (갱신 고리에서 광고로 바뀐다)
    }
    return this.monTex!.source;
  }
  /** 90차 집 TV 화면에 광고 — 그림 한 장을 면을 따라 조각내 붙인다 (+i 쪽을 보는 화면) */
  /** 90차 집 TV 광고: TV 가구 그림의 세로 띠(32px)와 같은 자리에서 잘라, 띠마다 그 띠보다 살짝 위에 둔다 (띠 경계가 어긋나면 원래 파란 화면이 군데군데 비쳤다) */
  private tvAds(f: Furn, dx: number) {
    const src = this.ensureMonTex();
    const [y0, y2, z0, z1] = tvScreen(f), x = f.i + 0.335, len = y2 - y0;
    const [ox, oy] = iso(x, y2), ux = len * (TW / 2), uy = -len * (TH / 2), hpx = z1 - z0 - 3;
    const i1 = f.i + f.w, j1 = f.j + f.d, cornerX = (i1 - j1) * (TW / 2);
    const key = (sx: number) => (sx < cornerX ? 2 * j1 + sx / (TW / 2) : 2 * i1 - sx / (TW / 2));
    const cuts = [0];
    for (let n = Math.ceil((ox - dx) / 32); dx + n * 32 < ox + ux; n++) { const c = (dx + n * 32 - ox) / ux; if (c > 0.001 && c < 0.999) cuts.push(c); }
    cuts.push(1);
    for (let k = 0; k + 1 < cuts.length; k++) {
      const sa = Math.round(cuts[k] * MON_CW), sb = Math.round(cuts[k + 1] * MON_CW);
      if (sb <= sa) continue;
      const fa = sa / MON_CW, fb = sb / MON_CW, fw = sb - sa;
      const s = new Sprite(new Texture({ source: src, frame: new Rectangle(sa, 0, fw, MON_CH) }));
      s.setFromMatrix(new Matrix((ux * (fb - fa)) / fw, (uy * (fb - fa)) / fw, 0, hpx / MON_CH, ox + ux * fa, oy + uy * fa - (z1 - 1.5)));
      const a = ox + ux * cuts[k], z = ox + ux * cuts[k + 1];
      s.zIndex = Math.min(key(a), key(z), a < cornerX && z > cornerX ? key(cornerX) : 1e9) - 0.2 + 0.01; s.eventMode = 'none';
      this.objects.addChild(s); this.adSprites.push(s);
    }
  }
  /** 화면 한 장: 검은 테 · 광고 · LED 격자 · 유리 반사 */
  private paintMonitor(ad?: HTMLCanvasElement | null) {
    const cv = this.monCv; if (!cv) return;
    const g = cv.getContext('2d')!;
    const B = MON_BZ, iw = MON_CW - B * 2, ih = MON_CH - B * 2;
    g.clearRect(0, 0, MON_CW, MON_CH);
    g.fillStyle = '#07090c'; g.fillRect(0, 0, MON_CW, MON_CH);
    g.fillStyle = '#2a3039'; g.fillRect(0, 0, MON_CW, 2); g.fillRect(0, 0, 2, MON_CH);
    g.fillStyle = '#14181e'; g.fillRect(2, MON_CH - 3, MON_CW - 2, 3);
    if (ad) { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(ad, 0, 0, AD_W, AD_H, B, B, iw, ih); }
    else { g.fillStyle = '#0d1a26'; g.fillRect(B, B, iw, ih); }
    g.globalAlpha = 0.14; g.fillStyle = '#000';
    for (let y = B + 1; y < B + ih; y += 2) g.fillRect(B, y, iw, 1);
    g.globalAlpha = 1;
    const gr = g.createLinearGradient(B, B, B + iw, B + ih);
    gr.addColorStop(0, 'rgba(255,255,255,0.13)'); gr.addColorStop(0.32, 'rgba(255,255,255,0.03)'); gr.addColorStop(0.33, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(B, B, iw, ih);
    g.fillStyle = '#3ee07a'; g.fillRect(MON_CW - B - 3, MON_CH - 4, 2, 2); // 켜짐 불빛
  }
  /** 114차 후속: 광고 화면 조각 (거리 전광판 · 천국 · 지옥 광고판 · 집 TV) — 눌렀는지 볼 때 쓴다 */
  private adSprites: Sprite[] = [];
  /** 114차 후속: 누른 곳이 광고 화면이고, 지금 걸린 광고에 링크가 있으면 그 광고 (가려져 비쳐 보이는 건물의 화면은 빼고) */
  private adLinkAt(gx: number, gy: number): AdItem | null {
    const a = adAt(undefined, this.adWhere());
    if (!a.item?.link) return null;
    const { wx, wy } = this.toWorld(gx, gy);
    for (const v of this.bViews.values()) {
      if (!v.bb || v.parts.some((p) => p.alpha < 1)) continue;
      const s = v.bb.s, px = wx - v.x - s.ox, py = wy - v.y - s.oy, det = s.ux * s.vy - s.uy * s.vx;
      if (!det) continue;
      const u = (px * s.vy - py * s.vx) / det, w = (s.ux * py - s.uy * px) / det;
      if (u >= 0 && u <= 1 && w >= 0 && w <= 1) return a.item;
    }
    this.adSprites = this.adSprites.filter((sp) => !sp.destroyed);
    for (const sp of this.adSprites) {
      if (!sp.visible || sp.alpha < 0.6 || !sp.parent) continue;
      const p = sp.toLocal({ x: gx, y: gy }), f = sp.texture.frame;
      if (p.x >= 0 && p.y >= 0 && p.x <= f.width && p.y <= f.height) return a.item;
    }
    return null;
  }
  /** 92차: 이곳의 기본 배너 갈래 (지옥 · 천국 · 방콕 · 서울) */
  private adWhere(): AdWhere { return this.zone.hell ? 'hell' : this.realm === 'heaven' ? 'heaven' : this.zone.city === 'seoul' ? 'seoul' : this.zone.city === 'hk' ? '' : 'bkk'; }
  /** 83차 광고판: 15초마다 전광판의 광고를 바꿔 붙인다 (그림 광고는 그림이 오면 다시) */
  private bbT = 0;
  private updateBillboards(dt: number) {
    this.bbT -= dt;
    if (this.bbT > 0) return;
    this.bbT = 0.4;
    let any = false;
    for (const v of this.bViews.values()) {
      if (!v.bb || !v.cv) continue;
      any = true;
      const a = adAt(undefined, this.adWhere());
      const im = a.item?.kind === 'img' ? adImage(a.item.id) : null;
      const key = a.key + (im === 'wait' ? '~' : im === null && a.item?.kind === 'img' ? '!' : '');
      if (key === v.bb.key) continue;
      v.bb.key = key;
      const L = t();
      const show = a.item?.kind === 'img' && !(im && im !== 'wait') ? { def: 0 } : a; // 그림이 오기 전 · 못 받으면 기본 배너
      paintScreen(v.cv, v.bb.s, renderAd(show, { bbDef: L.bbDef as unknown as string[][], bbTag: L.bbTag }, im && im !== 'wait' ? im : null));
      v.base.source.update();
    }
    // 89차 거리 전광판: 그림 한 장만 고친다
    if (this.monCv && this.monTex && !this.monTex.destroyed) {
      any = true;
      const a = adAt(undefined, this.adWhere());
      const im = a.item?.kind === 'img' ? adImage(a.item.id) : null;
      const key = a.key + (im === 'wait' ? '~' : im === null && a.item?.kind === 'img' ? '!' : '');
      if (key !== this.monKey) {
        this.monKey = key;
        const L = t();
        const show = a.item?.kind === 'img' && !(im && im !== 'wait') ? { def: 0 } : a;
        this.paintMonitor(renderAd(show, { bbDef: L.bbDef as unknown as string[][], bbTag: L.bbTag }, im && im !== 'wait' ? im : null));
        this.monTex.source.update();
      }
    }
    if (any) ensureAds();
  }

  private dropBuilding(v: BView) {
    for (const s of v.parts) s.destroy({ texture: true });
    for (const s of v.mon ?? []) s.destroy({ texture: true }); // 89차: 조각 틀만 버리고 함께 쓰는 화면 그림은 남긴다
    v.signTex?.destroy(true); // 96차: 팻말 그림은 건물마다 따로라 함께 버린다
    v.base.destroy(true);
    this.dropGhost(v);
    this.dropCut(v);
  }
  /** 115차: 걷어낸 1층 그림을 버린다 (원래 높이 그림은 다시 보이게) */
  private dropCut(v: BView) {
    if (!v.cut) return;
    for (const s of v.cut.parts) s.destroy({ texture: true });
    v.cut.base.destroy(true);
    v.cut = undefined;
    for (const s of v.parts) if (!s.destroyed) { s.alpha = this.faded.has(s) ? 0.28 : 1; s.renderable = true; }
  }
/** 51차: 제 그림이 따로 있는 건물은 '원래 높이' 겹침(일반 콘도 그림)을 쓰지 않는다 */
  private dropGhost(v: BView) {
    if (!v.ghost) return;
    for (const s of v.ghost.parts) s.destroy({ texture: true });
    v.ghost.base.destroy(true);
    v.ghost = undefined;
  }

  /**
   * 건물은 처음부터 낮게(1층+옥상 난간) 그린다. 가까이 다가가면 원래 높이의 모습이 희미하게 겹쳐 보인다
   * (2.5칸 안 = 가장 진하게 30%, 5칸 밖 = 사라짐). 희미한 모습은 필요할 때만 그리고 멀어지면 버린다
   */
  private updateGhosts(px: number, py: number, dt: number) {
    const on = this.low && !this.zone.hell && !this.zone.interior && kitOk && !this.zone.heavenGen; // 51차: 천국 1층(탑 · 놀이공원 · 성소 · 대리석 가게)은 제 그림 그대로 — 가까이 가면 콘도 그림이 겹쳐 보이던 것
    const now = performance.now();
    // 29차: 높은 건물이 빽빽한 곳(소이 8–17 고층 단지)에서 걸을 때마다 원래 높이 그림을 새로 그리고 버리느라 버벅이던 것 —
    // 한 프레임에 하나만 새로 그리고(가장 가까운 건물부터), 흐려진 그림은 버리지 않고 남겨 두었다가 다시 다가가면 그대로 쓴다 (최대 8채)
    let best: { v: BView; dist: number } | null = null;
    let kept = 0;
    for (const v of this.bViews.values()) {
      const b = v.b;
      let want = 0, dist = 99;
      if (on && b.cat !== 'ujusae' && b.cat !== 'home' && !b.hut && !GHOSTLESS.has(b.cat) && !(b as { lmk?: unknown }).lmk && !(this.realm === 'heaven' && b.cat === 'shop') && upperFloors(b) > 0) {
        const dx = Math.max(b.i0 - px, 0, px - (b.i0 + b.w)), dy = Math.max(b.j0 - py, 0, py - (b.j0 + b.d));
        dist = Math.hypot(dx, dy);
        want = dist < 1.5 ? 0.15 : dist < 3.5 ? (0.15 * (3.5 - dist)) / 2 : 0;
      }
      if (want > 0 && !v.ghost && (!best || dist < best.dist)) best = { v, dist };
      if (!v.ghost) continue;
      kept++;
      const g = v.ghost;
      if (want > 0) g.used = now;
      g.a += Math.sign(want - g.a) * Math.min(Math.abs(want - g.a), dt * 0.9);
      if (g.a < 0.001) g.a = 0;
      for (const s of g.parts) { s.alpha = g.a; s.renderable = g.a > 0; }
    }
    if (best) {
      const b = best.v.b;
      const [sg, so] = this.signOf(b);
      let d = drawBuildingKit(b, sg, this.night === 1, false, so);
      if (this.season() === 'winter') d = { ...d, canvas: snowBuilding(d.canvas, b.i0 * 31 + b.j0 * 17, this.dalSnow(b.i0, b.j0), { ox: d.x, oy: d.y, b, z: buildingTop(b, false) - PPX }) };
      const base = tex(d.canvas);
      const parts = this.strips(base, d.x, d.y, b.i0, b.j0, b.w, b.d, -0.19);
      for (const s of parts) { s.alpha = 0; s.renderable = false; }
      best.v.ghost = { parts, base, a: 0, used: now };
      kept++;
    }
    if (kept > 8) {
      const idle = [...this.bViews.values()].filter((v) => v.ghost && v.ghost.a === 0).sort((a, b) => a.ghost!.used - b.ghost!.used);
      for (const v of idle) { if (kept <= 8) break; this.dropGhost(v); kept--; }
    }
  }

  /**
   * 115차 건물 걷어내기 — 'near'(기본): 건물은 원래 높이, 내 곁 · 나를 가리는 앞쪽 건물만 1층으로 걷어낸다 (지나가면 다시 솟는다).
   * 'all': 예전 '건물 낮추기' — 모든 건물을 1층으로. 예전에 일부러 '건물 낮추기'를 다시 켠 사람(lowb '1')은 'all'로 이어 간다
   */
  cutMode: 'near' | 'all' = (() => { try { const v = localStorage.getItem('heavensmanual.bcut'); if (v === 'near' || v === 'all') return v; return localStorage.getItem('heavensmanual.lowb') === '1' ? 'all' : 'near'; } catch { return 'near'; } })();
  /** 모든 건물을 1층으로 그리는가 ('all'일 때만) */
  low = this.cutMode === 'all';
  setCutMode(m: 'near' | 'all') {
    if (m === this.cutMode) return;
    this.cutMode = m;
    try { localStorage.setItem('heavensmanual.bcut', m); } catch { /* 그만 */ }
    if ((m === 'all') !== this.low) { this.low = m === 'all'; this.clearBuildings(); this.stream(true); }
  }
  setLowBuildings(v: boolean) { this.setCutMode(v ? 'all' : 'near'); }

  /**
   * 115차 건물 걷어내기('near'): 거리 상가 그림 건물 가운데 내 둘레 2칸 안이거나, 내 앞(화면 아래쪽)에 서서 내 둘레 화면을 덮는 건물은
   * 1층 그림으로 바꿔 보인다 (원래 높이 그림이 0.2초에 걸쳐 사라지고 1층이 나타난다). 벗어나도 0.6초는 그대로 — 걷는 동안 깜박이지 않게.
   * 1층 그림은 한 프레임에 6ms 안에서 새로 그리고(가까운 것부터), 쓰지 않는 것은 24채까지 남겨 두었다가 다시 다가가면 그대로 쓴다.
   * 1층 그림마저 나를 가리면(내가 그 바로 뒤에 서면) 반쯤 비친다
   */
  private updateCuts(spx: number, spy: number, depth: number, dt: number) {
    const on = this.cutMode === 'near' && !this.low && !this.zone.hell && !this.zone.interior && kitOk && !this.zone.heavenGen && !this.riding;
    const p = this.player, now = performance.now();
    const X0 = spx - 150, X1 = spx + 150, Y0 = spy - 150, Y1 = spy + 100; // 내 둘레 (화면 px — 머리 위로 넉넉히)
    const x0 = spx - 14, x1 = spx + 14, y0 = spy - 52, y1 = spy - 2; // 내 몸
    const need: { v: BView; d: number }[] = [];
    let pre: { v: BView; d: number } | null = null;
    let kept = 0;
    const tw = performance.now();
    for (const v of this.bViews.values()) {
      const b = v.b;
      let want = false, dist = 99, soon = false;
      if (on && v.kit && upperFloors(b) > 0) {
        const dx = Math.max(b.i0 - p.x, 0, p.x - (b.i0 + b.w)), dy = Math.max(b.j0 - p.y, 0, p.y - (b.j0 + b.d));
        dist = Math.hypot(dx, dy);
        // 내 앞(더 가까운 쪽)에 선 세로 띠가 내 둘레 화면을 덮을 때만 — 내 뒤 · 옆의 높은 건물은 하늘을 그대로 둔다
        const cover = v.x < X1 && v.x + v.w > X0 && v.y < Y1 && v.y + v.h > Y0 && v.parts.some((q) => q.zIndex > depth + 0.5 && q.x < X1 && q.x + q.width > X0 && q.y < Y1 && q.y + q.height > Y0);
        want = dist < 2.2 || cover;
        soon = dist < 6; // 120차: 곧 다가갈 건물 — 남는 시간에 1층 그림을 미리
      }
      const c = v.cut;
      if (!c) { if (want) need.push({ v, d: dist }); else if (soon && (!pre || dist < pre.d)) pre = { v, d: dist }; continue; }
      kept++;
      if (want) { c.hold = 0.6; c.used = now; } else c.hold = Math.max(0, c.hold - dt);
      const target = want || c.hold > 0 ? 1 : 0;
      const a0 = c.a;
      c.a += Math.sign(target - c.a) * Math.min(Math.abs(target - c.a), dt * 5);
      if (c.a < 0.001) c.a = 0;
      if (c.a === 0 && a0 === 0) continue; // 쉬는 그림 (원래 높이 그대로)
      const occl = c.a > 0 && c.parts.some((s) => s.zIndex > depth && s.x < x1 && s.x + s.width > x0 && s.y < y1 && s.y + s.height > y0) && this.cutOpaque(c, spx - c.x, spy - 26 - c.y);
      for (const s of c.parts) { s.alpha = c.a * (occl ? 0.35 : 1); s.renderable = s.alpha > 0.005; }
      for (const s of v.parts) { s.alpha = (this.faded.has(s) ? 0.28 : 1) * (1 - c.a); s.renderable = s.alpha > 0.005; }
    }
    if (need.length) {
      need.sort((a, b) => a.d - b.d);
      const t0 = performance.now();
      for (const { v } of need) {
        if (performance.now() - t0 > 6 && need[0].v !== v) break;
        this.makeCut(v);
        kept++;
      }
    } else if (pre && this.frameWork < 2) { this.makeCut(pre.v); kept++; } // 120차: 급한 것이 없던 프레임에만, 가장 가까운 하나
    if (kept > 40) {
      const idle = [...this.bViews.values()].filter((v) => v.cut && v.cut.a === 0).sort((a, b) => a.cut!.used - b.cut!.used);
      for (const v of idle) { if (kept <= 40) break; this.dropCut(v); kept--; }
    }
    this.frameWork += performance.now() - tw;
  }
  /** 115차: 건물 하나의 1층 그림 (처음엔 투명 — updateCuts가 서서히 드러낸다) */
  private makeCut(v: BView) {
    const b = v.b;
    const [sg, so] = this.signOf(b);
    let d = drawBuildingKit(b, sg, this.night === 1, true, so);
    if (this.season() === 'winter') d = { ...d, canvas: snowBuilding(d.canvas, b.i0 * 31 + b.j0 * 17, this.dalSnow(b.i0, b.j0), { ox: d.x, oy: d.y, b, z: buildingTop(b, true) - PPX }) };
    const base = tex(d.canvas);
    const parts = this.strips(base, d.x, d.y, b.i0, b.j0, b.w, b.d, -0.2);
    for (const s of parts) { s.alpha = 0; s.renderable = false; }
    const top = buildingTop(b, true);
    v.cut = { parts, base, a: 0, hold: 0.6, used: performance.now(), x: d.x, y: d.y, w: d.canvas.width, h: d.canvas.height, cv: d.canvas, top, ly: (b.i0 + b.j0) * (TH / 2) - top + 4 };
  }
  /** 115차: 1층 그림의 그 자리에 벽이 있는가 (불투명 지도는 처음 필요할 때 한 번) */
  private cutAlpha(c: CutView) {
    if (!c.alpha) {
      try { const id = c.cv.getContext('2d')!.getImageData(0, 0, c.w, c.h).data; const al = new Uint8Array(c.w * c.h); for (let k = 0; k < al.length; k++) al[k] = id[k * 4 + 3] > 24 ? 1 : 0; c.alpha = al; } catch { /* 읽을 수 없으면 상자 판정 */ }
    }
    return c.alpha;
  }
  private cutOpaque(c: CutView, x: number, y: number, pts: [number, number][] = [[0, 0], [0, -10], [0, 10], [-6, 0], [6, 0]]) {
    const a = this.cutAlpha(c);
    if (!a) return true;
    const ix = Math.round(x), iy = Math.round(y);
    for (const [dx, dy] of pts) { const xx = ix + dx, yy = iy + dy; if (xx >= 0 && yy >= 0 && xx < c.w && yy < c.h && a[yy * c.w + xx]) return true; }
    return false;
  }

  private clearBuildings() {
    for (const v of this.bViews.values()) this.dropBuilding(v);
    this.bViews.clear();
  }

  // ───────────────────────── 사람 ─────────────────────────
  /** 고유 인물에 관리자 도트를 입힌다 (없으면 구운 그림 그대로) */
  private dotArt(w: Walker, slot: PortraitSlot) {
    void npcArt(slot).then((tx) => { if (tx && !w.sprite.destroyed) w.art = tx; });
  }
  /** 100차: 다음에 만드는 사람 그림을 먼저 굽는다 (방 안 사람이 늦게 솟아나지 않게) */
  private prioDress = false;
  private makeWalker(look: Look, i: number, j: number, kind: Walker['kind'], weapon: string | null = null, armor: string[] = []): Walker {
    // 39차: 서울 거리의 사람은 누구든 계절옷 (관광객 · 장사꾼 · 따라오는 이 · 맞서는 행인까지 — 반팔이 섞여 나오던 것)
    if (kind !== 'player' && kind !== 'remote' && kind !== 'clerk' && (look.outfit ?? 'casual') === 'casual' && this.clothSeason()) look = this.dressForSeason(look, kind === 'thug' ? 'thug' : 'passer');
    const sprite = new Sprite();
    sprite.visible = false;
    this.objects.addChild(sprite);
    const isPlayer = kind === 'player';
    const maxHp = isPlayer ? PLAYER_MAX_HP : kind === 'suturer' ? 700 : kind === 'thug' ? 220 : kind === 'remote' ? 1 : 120;
    const dirs: Dir[] = ['se', 'sw', 'ne', 'nw'];
    const w: Walker = {
      x: i + 0.5, y: j + 0.5, path: [], speed: isPlayer ? 2.3 : kind === 'suturer' ? 1.55 : kind === 'thug' ? 0.9 : 0.75 + Math.random() * 0.35, cs: null, look, weapon, armor, dressId: 0, sprite,
      dir: dirs[Math.floor(Math.random() * 4)], anim: 0, act: null, pend: null, wait: Math.random() * 3, isPlayer, kind,
      hp: maxHp, maxHp, down: 0, target: null, atkT: 0, firstBy: null, flee: 0, hurtT: 0, barT: 0, repathT: 0, home: [i, j], bubbleT: 0,
    };
    this.dress(w, look, weapon, armor);
    return w;
  }

  /** 87차: 사람 그림이 다 입혀질 때까지 기다린다 (덮개를 걷기 전에 — 빈 방에 사람이 뒤늦게 솟아나지 않게) */
  async dressed(maxMs = 2500) {
    const t0 = performance.now();
    while (performance.now() - t0 < maxMs && this.walkers.some((w) => !w.cs && !w.sprite.destroyed && w.kind !== 'remote')) await new Promise((r) => setTimeout(r, 100));
  }
  /** 옷·무기가 바뀌면 그림을 새로 합친다 (불러오는 동안은 이전 그림 유지) */
  private dress(w: Walker, look: Look, weapon: string | null, armor: string[] = w.armor ?? []) {
    w.look = look;
    w.weapon = weapon;
    w.armor = armor;
    const id = (w.dressId = ++this.dressSeq);
    charSet(look, weapon, armor, !!w.isPlayer || w.kind === 'muay' || w.kind === 'stockman' || w.kind === 'clerk' || this.prioDress).then((cs) => { // 83차: 이름 있는 거리 사람은 바로 보이게 · 84차: 창구 직원도 들어가자마자 보이게
      if (w.dressId !== id || w.sprite.destroyed) return;
      w.cs = cs;
      if (w.isPlayer) {
        this.auraTex = look.aura ? auraFor(cs) : null;
        this.aura.visible = !!this.auraTex;
      }
    });
  }

  private spawnPlayer(look: Look, hp: number) {
    const { i, j } = this.zone.spawn;
    this.player = this.makeWalker(look, i, j, 'player');
    this.player.hp = Math.max(1, Math.min(PLAYER_MAX_HP, hp));
    this.walkers.push(this.player);
    this.reachRing.eventMode = 'none';
    this.objects.addChild(this.reachRing, this.ring, this.aura, this.arrow);
  }

  /**
   * 22차: 거리 사람 모습은 종류마다 몇 벌만 돌려 입힌다 (사람이 바뀔 때마다 새 그림을 합치던 것이 이동 중 끊김의 큰 원인).
   * 같은 모습이면 이미 합쳐 둔 그림을 그대로 쓴다. 지옥 괴물·특별한 인물은 따로
   */
  private npcLook(kind: NpcKind, weak?: Walker['weak'], gang?: Walker['gang']): Look {
    const key = `${this.realm}|${this.zone.hell ? 'h' : ''}|${kind}|${weak ?? ''}|${gang ?? ''}|${this.clothSeason()}`;
    const cap = kind === 'passer' ? 12 : kind === 'thug' ? 4 : 5;
    let pool = LOOK_POOL.get(key);
    if (!pool) LOOK_POOL.set(key, (pool = []));
    if (pool.length >= cap) return pool[Math.floor(Math.random() * pool.length)];
    const l = this.dressForSeason(this.npcLookNew(kind, weak, gang), kind, weak, gang);
    pool.push(l);
    return l;
  }
  /**
   * 35차 도시별 계절: 방콕은 늘 여름(바꾸지 않는다). 서울은 서울 날짜로 — 11월 중순~3월 초 겨울 · 3~5월 봄 · 6~8월 여름 · 9~11월 초 가을.
   * 천국·지옥은 계절이 없다
   */
  /** 44차: 주인공의 동네(달동네 · 내 집 골목) 둘레 — 눈이 더 수북이 쌓인다 */
  private dalMask: Uint8Array | null = null;
  private dalSnow(i: number, j: number): boolean {
    const z = this.zone;
    if (!this.dalMask) {
      const m = new Uint8Array(z.W * z.H);
      const mark = (a0: number, b0: number, a1: number, b1: number) => { for (let y = Math.max(0, b0); y < Math.min(z.H, b1); y++) for (let x = Math.max(0, a0); x < Math.min(z.W, a1); x++) m[y * z.W + x] = 1; };
      for (const b of z.buildings) if (b.hut || b.cat === 'home') mark(b.i0 - 5, b.j0 - 5, b.i0 + b.w + 5, b.j0 + b.d + 5);
      if (z.homeAlley) mark(z.homeAlley.i0 - 3, z.homeAlley.j0 - 3, z.homeAlley.i1 + 4, z.homeAlley.j1 + 4);
      for (let k = 0; k < z.W * z.H; k++) if (TYPES[z.tiles[k]] === 'hill') m[k] = 1;
      this.dalMask = m;
    }
    return i >= 0 && j >= 0 && i < z.W && j < z.H && this.dalMask[j * z.W + i] === 1;
  }
  /**
   * 115차 옷의 계절 — 서울은 날씨의 계절 그대로. 홍콩(홍콩 시각): 12~2월 'hkWinter'(패딩 · 재킷) · 6~9월 'hkSummer'(반팔 · 반바지 · 미니스커트) · 그 밖 'hkLong'(긴팔 티 위주).
   * 방콕 · 천국 · 지옥은 '' (늘 그 차림). 눈 · 발자국 같은 날씨는 season()만 본다 (홍콩엔 눈이 오지 않는다)
   */
  private clothSeason(): 'winter' | 'spring' | 'summer' | 'autumn' | 'hkWinter' | 'hkSummer' | 'hkLong' | '' {
    if (this.realm === 'real' && !this.zone.hell && this.zone.city === 'hk') {
      const m = DEV_MONTH || Number(new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Hong_Kong', month: 'numeric' }).format(new Date()));
      return m === 12 || m <= 2 ? 'hkWinter' : m >= 6 && m <= 9 ? 'hkSummer' : 'hkLong';
    }
    return this.season();
  }
  private season(): 'winter' | 'spring' | 'summer' | 'autumn' | '' {
    if (this.realm !== 'real' || this.zone.hell || this.zone.city !== 'seoul') return '';
    const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', month: 'numeric', day: 'numeric' }).formatToParts(new Date());
    const m = Number(p.find((x) => x.type === 'month')?.value ?? 1), d = Number(p.find((x) => x.type === 'day')?.value ?? 1);
    if (m === 12 || m <= 2 || (m === 11 && d >= 15) || (m === 3 && d <= 10)) return 'winter';
    return m <= 5 ? 'spring' : m <= 8 ? 'summer' : 'autumn';
  }
  /**
   * 39차 서울 계절옷 (방콕은 늘 여름 그대로):
   *  겨울 — 거의 다 무릎까지 오는 롱패딩(검정·남색·회색·베이지·흰색·카키·버건디, 누빈 줄은 한 톤 어둡게) · 몇은 두툼한 긴소매 점퍼. 반팔은 없다
   *  봄 — 긴소매(밝은 셔츠·카디건·얇은 재킷) 여덟에 반팔 둘 · 가을 — 긴소매(갈색·카키·버건디·남색 재킷) 아홉
   *  여름 — 반팔 그대로. 강도는 후드 차림 그대로, 마피아·행동대장은 겨울에 검은 롱패딩
   *  (35차엔 겨울 코트가 우비 몸이라 얼굴이 두건 속에 가려지고, 점퍼 차림은 반팔 몸이었다)
   */
  private dressForSeason(l: Look, kind: NpcKind, weak?: Walker['weak'], gang?: Walker['gang']): Look {
    const se = this.clothSeason();
    if (!se || weak === 'shade' || gang === 'robber' || l.child) return l;
    const o = l.outfit ?? 'casual';
    if (o !== 'casual' && o !== 'mafia') return l; // 앞치마·수영복 같은 특별한 차림은 그대로
    const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
    const dark = (h: string) => { const n = parseInt(h.slice(1), 16); const f = (v: number) => Math.round(v * 0.62).toString(16).padStart(2, '0'); return `#${f(n >> 16)}${f((n >> 8) & 255)}${f(n & 255)}`; };
    if (se === 'hkWinter' || se === 'hkLong' || se === 'hkSummer') return this.dressHk(l, se, kind, gang, pick, dark);
    if (se === 'winter') {
      const pants = pick(['#1e1e22', '#2a2c34', '#3a3a40', '#2e3a52']);
      if (gang === 'mafia' || gang === 'enforcer') return { ...l, outfit: 'padding', cols: { ...l.cols, 3: '#121214', 9: '#060608', 4: '#121216', 5: '#0a0a0a' } };
      if (Math.random() < (kind === 'thug' ? 0.55 : 0.8)) {
        const coat = pick(['#16161a', '#16161a', '#1e2436', '#3a3c42', '#c8b89a', '#e8e6e0', '#4a4a38', '#5a2a2a']);
        return { ...l, outfit: 'padding', cols: { ...l.cols, 3: coat, 9: dark(coat), 4: pants, 5: '#1a1816' } };
      }
      const jk = pick(['#2a2c34', '#3a2a22', '#1e2a3a', '#4a3a2a', '#6a1e22']);
      return { ...l, outfit: 'casualL', cols: { ...l.cols, 3: jk, 9: jk, 4: pants, 5: '#1a1816' } };
    }
    if (se === 'summer' || o === 'mafia') return l;
    const longP = se === 'autumn' ? 0.9 : 0.8;
    if (Math.random() > longP) return l;
    const jk = se === 'autumn' ? pick(['#7a5a3a', '#4a5a3a', '#5a2a2e', '#3a4a5a', '#8a7a5a', '#2a2c34']) : pick(['#e8e2d0', '#a8c0d8', '#d8b8b0', '#c8d0a8', '#f2efe6', '#7a8aa0']);
    return { ...l, outfit: 'casualL', cols: { ...l.cols, 3: jk, 9: jk } };
  }
  /**
   * 115차 홍콩 계절옷 (사용자 정한 대로):
   *  12~2월 — 패딩 넷에 재킷 여섯 (홍콩 겨울은 서울만큼 춥지 않아 재킷이 더 많다) · 마피아 · 행동대장은 검은 패딩
   *  6~9월 — 반팔 · 반바지 · 미니스커트: 남자는 반바지 여섯 · 반팔에 긴 바지 넷 / 여자는 미니스커트 넷 · 반바지 셋 · 반팔에 긴 바지 셋
   *  그 밖(3~5 · 10~11월) — 긴팔 티 여덟 반에 반팔 한 반
   */
  private dressHk(l: Look, se: 'hkWinter' | 'hkLong' | 'hkSummer', kind: NpcKind, gang: Walker['gang'] | undefined, pick: <T>(a: T[]) => T, dark: (h: string) => string): Look {
    const o = l.outfit ?? 'casual';
    if (se === 'hkWinter') {
      const pants = pick(['#1e1e22', '#2a2c34', '#3a3a40', '#2e3a52', '#4a4a44']);
      if (gang === 'mafia' || gang === 'enforcer') return { ...l, outfit: 'padding', cols: { ...l.cols, 3: '#121214', 9: '#060608', 4: '#121216', 5: '#0a0a0a' } };
      if (o === 'mafia') return l;
      if (Math.random() < (kind === 'thug' ? 0.3 : 0.4)) {
        const coat = pick(['#16161a', '#1e2436', '#3a3c42', '#c8b89a', '#4a4a38', '#e8e6e0']);
        return { ...l, outfit: 'padding', cols: { ...l.cols, 3: coat, 9: dark(coat), 4: pants, 5: '#1a1816' } };
      }
      const jk = pick(['#1e2436', '#16161a', '#4a5236', '#3a4e6a', '#5a5e64', '#8a6a44', '#6a2a2e', '#a89a80']); // 남색 · 검정 · 카키 · 데님 · 회색 · 낙타 · 버건디 · 베이지
      return { ...l, outfit: 'casualL', cols: { ...l.cols, 3: jk, 9: jk, 4: pants, 5: '#1a1816' } };
    }
    if (o === 'mafia') return l;
    if (se === 'hkLong') {
      if (Math.random() > 0.85) return l;
      const tee = pick(['#f2f0ea', '#d8d8d4', '#16161a', '#1e2a3a', '#e8c8c8', '#b8c8b0', '#efe6d2', '#8a9ab0', '#5a2a2e']);
      return { ...l, outfit: 'casualL', cols: { ...l.cols, 3: tee, 9: tee } };
    }
    // 여름: 체형 1 몸 (반바지 · 미니스커트 몸은 한 체형만 구웠다)
    const r = Math.random(), f = l.sex === 'f';
    const tee = pick(['#f4f2ec', '#f4f2ec', '#16161a', '#e8546a', '#3a7ad0', '#f2c84a', '#6ab8a8', '#d8d0f0', '#ff8a5a', '#8ac26a']);
    if (f ? r < 0.4 : false) return { ...l, build: 1, outfit: 'casualM', cols: { ...l.cols, 3: tee, 4: pick(['#3a5a8a', '#16161a', '#f2efe6', '#e8b8c8', '#5a6a8a', '#c8a878']), 5: pick(['#f2f0ea', '#1a1816', '#c8a878']) } };
    if (f ? r < 0.7 : r < 0.6) return { ...l, build: 1, outfit: 'casualS', cols: { ...l.cols, 3: tee, 4: pick(['#4a6a9a', '#c8b48a', '#16161a', '#5a6040', '#e8e4da', '#3a4a6a']), 5: pick(['#f2f0ea', '#1a1816', '#5a4a3a']) } };
    return { ...l, cols: { ...l.cols, 3: tee } }; // 반팔 · 긴 바지 그대로
  }
  private npcLookNew(kind: NpcKind, weak?: Walker['weak'], gang?: Walker['gang']): Look {
    const r = (n: number) => Math.floor(Math.random() * n);
    const pick = <T,>(a: T[]) => a[r(a.length)];
    // 취객: 풀어헤친 차림, 술기운에 붉은 얼굴
    if (weak === 'drunk') return { sex: Math.random() < 0.8 ? 'm' : 'f', build: r(3), skin: r(3), hair: pick([0, 1, 5]), hairColor: r(2), top: r(4), bottom: r(3), cols: { 1: pick(['#d69a80', '#c48266', '#a8684e']) } };
    // 그림자: 사람 모양의 짙은 미련 (눈만 희게 빛난다)
    if (weak === 'shade') return { sex: Math.random() < 0.5 ? 'm' : 'f', build: r(3), skin: 0, hair: r(6), hairColor: 0, top: 0, bottom: 0, cols: { 1: '#2a2836', 2: '#16141e', 3: '#1e1c28', 4: '#18161f', 5: '#0e0c14', 6: '#f0f4ff', 9: '#1e1c28', 10: '#2a2836' } };
    if (this.realm === 'heaven') {
      // 천국의 영혼: 흰빛·연한 빛깔 옷. 천사는 흰 겉옷과 금빛 머리
      if (kind !== 'angel' && Math.random() < 0.25) return this.swimLook(Math.random() < 0.5 ? 'f' : 'm'); // 21차: 천국은 늘 여름 — 수영복 차림
      // 39차: 천사는 전용 몸 — 흰 튜닉 · 금빛 가슴받이·어깨 갑·팔목 보호대 · 금발 (예전엔 두건 달린 우비 몸이라 얼굴이 어둠에 가려졌다)
      if (kind === 'angel') return { sex: Math.random() < 0.5 ? 'f' : 'm', build: 1, skin: r(3), hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'angelk', cols: { 2: pick(['#e8c870', '#f2e6c8', '#d8b060']), 3: '#f8f4ea', 4: '#efe8d8', 5: '#b89a6a', 14: pick(['#e0b450', '#d8a83a']), 12: '#7ad8ff' } };
      return { sex: Math.random() < 0.5 ? 'f' : 'm', build: r(3), skin: r(3), hair: r(6), hairColor: r(3), top: 0, bottom: 0, cols: { 3: pick(['#f4f0e6', '#eae4f2', '#e6f0ea', '#f2ead8']), 4: pick(['#e8e2d4', '#dcd6c8', '#ece6da']), 5: '#c8bca8' } };
    }

    // 강도: 검은·짙은 후드에 눈만 뚫린 복면, 카고 바지, 등에 더플백 (여자 강도도 같은 차림)
    if (gang === 'robber') return { sex: Math.random() < 0.7 ? 'm' : 'f', build: 1, skin: r(3), hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'robber', cols: { 3: pick(['#24262c', '#2e3238', '#3a2e2a', '#28302a']), 8: '#121214', 4: pick(['#3a3a30', '#2a2c30', '#4a4232']), 5: '#1a1816', 7: pick(['#2a2a2e', '#3a4a5a', '#5a2a22']), 15: '#141414' } };
    // 마피아: 짙은 정장·흰 셔츠·붉은 넥타이·금붙이·선글라스, 단정히 빗어 넘긴 머리 (여자 마피아도 정장)
    // 35차: 소매치기는 눈에 띄지 않는 평범한 차림(모자·작은 가방) · 무에타이 파이터는 민소매와 반바지 · 행동대장은 짧은 머리에 검은 양복
    if (gang === 'pickpocket') return { sex: Math.random() < 0.6 ? 'm' : 'f', build: r(2), skin: r(3), hair: [0, 1, 5][r(3)], hairColor: r(2), top: 0, bottom: 0, cols: { 3: pick(['#8a8478', '#6a7078', '#a09a8c', '#5a5e52']), 4: pick(['#3a3c40', '#4a4438', '#2e3440']), 5: '#2a2622' } };
    if (gang === 'boxer') return { sex: 'm', build: 2, skin: 1 + r(2), hair: 5, hairColor: 0, top: 0, bottom: 0, cols: { 3: pick(['#c8282a', '#2a48c0', '#e8e4dc']), 4: pick(['#c8282a', '#1a1a1e', '#2a48c0', '#d8a83a']), 5: '#3a2a20' } };
    // 48차 사채 수금원: 잿빛 정장에 단추를 푼 흰 셔츠, 금 목걸이 · 넥타이 없이 · 손에 장부 대신 쇠파이프
    if (gang === 'collector') return { sex: Math.random() < 0.8 ? 'm' : 'f', build: 1 + r(2), skin: r(3), hair: [5, 0][r(2)], hairColor: 0, top: 0, bottom: 0, outfit: 'mafia', cols: { 3: pick(['#5a5e64', '#6a6258', '#4a4e56']), 4: pick(['#3a3c42', '#4a443c']), 5: '#1a1816', 10: '#ece8e0', 12: '#ece8e0', 14: '#e0b84a', 15: '#2a2622' } };
    if (gang === 'enforcer') return { sex: 'm', build: 2, skin: r(2), hair: 5, hairColor: 0, top: 0, bottom: 0, outfit: 'mafia', cols: { 3: '#121216', 4: '#121216', 5: '#0a0a0a', 10: '#f2f0ea', 12: '#121216', 14: '#c9a23e', 15: '#08080a' } };
    // 56차: 마피아는 정해 둔 여섯 벌 중 하나 (떼로 몰려올 때 사람마다 그림을 새로 합치느라 버벅이던 것 — 같은 벌은 그림을 함께 쓴다)
    if (gang === 'mafia') return { ...MAFIA_LOOKS[Math.floor(Math.random() * MAFIA_LOOKS.length)] };
    if (kind === 'thug') return { sex: Math.random() < 0.85 ? 'm' : 'f', build: 1 + r(2), skin: r(3), hair: [0, 5, 1][r(3)], hairColor: r(2), top: 4, bottom: 3 };
    // 19차: 수쿰빗 거리는 여자가 훨씬 많다
    return { sex: Math.random() < (this.realm === 'real' ? 0.68 : 0.5) ? 'f' : 'm', build: r(3), skin: r(3), hair: r(6), hairColor: r(3), top: r(4), bottom: r(3) };
  }
  /** 19차 외국인 관광객: 피부·머리색이 다른 세 무리, 반바지·민소매처럼 가벼운 차림 */
  private touristLook(tour: 'w' | 'b' | 'a'): Look {
    const r = (n: number) => Math.floor(Math.random() * n);
    const pick = <T,>(a: T[]) => a[r(a.length)];
    const skin = tour === 'w' ? pick(['#f2d2bc', '#ecc4aa', '#f6dccb', '#e6b89c']) : tour === 'b' ? pick(['#6a4430', '#5a3826', '#4a2c1e', '#7a5038']) : pick(['#f0d2b2', '#e8c6a2', '#f2d8bc']);
    const hair = tour === 'w' ? pick(['#d8b862', '#c89a52', '#8a6a44', '#a8522e', '#4a3424', '#e8d8a8']) : tour === 'b' ? pick(['#141010', '#1e1612', '#2a1e16']) : pick(['#16120f', '#241a14', '#5a3a26']);
    const top = pick(['#f2f2ee', '#3a7ac0', '#e86a4a', '#2a2a2e', '#f2d24a', '#6ab07a', '#e8a8c0', '#ffffff']);
    const bottom = pick(['#c8b48a', '#3a4a6a', '#e8e2d4', '#2a2a2a', '#6a7a4a']);
    return { sex: Math.random() < 0.55 ? 'f' : 'm', build: r(3), skin: 0, hair: r(6), hairColor: 0, top: r(4), bottom: r(3), cols: { 1: skin, 10: skin, 2: hair, 3: top, 9: top, 4: bottom } };
  }
  /** 19차 거리 장사꾼·호객원 차림: 노점 = 앞치마, 마사지 = 같은 빛깔 유니폼, 바 = 짧고 화려한 옷 */
  private streetLook(kind: 'street' | 'massage' | 'bar'): Look {
    const r = (n: number) => Math.floor(Math.random() * n);
    const pick = <T,>(a: T[]) => a[r(a.length)];
    if (kind === 'street') return { sex: Math.random() < 0.6 ? 'f' : 'm', build: 1 + r(2), skin: r(3), hair: pick([0, 1, 2, 5]), hairColor: 0, top: 0, bottom: 0, cols: { 3: pick(['#e8e4d8', '#c84a3a', '#3a6a9a']), 9: '#f2efe6', 4: '#2a2a2e' } };
    if (kind === 'massage') { const u = pick(['#7a3a6a', '#3a7a6a', '#c8862a', '#8a2a3a', '#2a5a8a']); return { sex: 'f', build: 0, skin: r(3), hair: pick([2, 3, 4]), hairColor: 0, top: 0, bottom: 0, cols: { 3: u, 9: u, 4: u } }; }
    return { sex: 'f', build: 0, skin: r(3), hair: pick([2, 3, 4]), hairColor: r(2), top: 0, bottom: 0, cols: { 3: pick(['#e83a6a', '#f2f2f2', '#2a2a2e', '#c8a23e', '#e8487a']), 9: '#f2dcc8', 4: pick(['#141414', '#e83a6a', '#f2f2f2']) } };
  }
  /** 19차 거리의 삶: 손수레 노점 옆 장사꾼, 마사지 가게·바 앞 호객원 (현실 구역에만) */
  private setupStreetLife(props: Prop[]) {
    const lim = this.zone.edges;
    const inside = (i: number, j: number) => !lim || (i >= lim.i0 && i < lim.i1 && j >= lim.j0 && j < lim.j1);
    let nv = 0;
    for (const pr of props) {
      if (pr.kind !== 'pushcart' || nv >= 16 || !inside(pr.i, pr.j)) continue;
      const order = (pr.o ? [[0, 1], [1, 0], [-1, 0], [0, -1]] : [[1, 0], [0, 1], [-1, 0], [0, -1]]) as [number, number][]; // 52차 후속: 손잡이 쪽에 선다
      const spot = order.map(([a, b]) => [pr.i + a, pr.j + b] as [number, number]).find(([a, b]) => walkable(this.zone, a, b));
      if (!spot) continue;
      const v = this.makeWalker(this.streetLook('street'), spot[0], spot[1], 'vendor');
      v.vend = 'street'; v.speed = 0; v.wait = 1e9; v.dir = dirFromTile(pr.i - spot[0], pr.j - spot[1], 'sw');
      this.walkers.push(v);
      nv++;
    }
    let np = 0;
    for (let k = 0; k < this.zone.buildings.length && np < 30; k++) {
      const b = this.zone.buildings[k];
      if (!b.sign || !mainPoi(b)) continue;
      const kd = bKindOf(b);
      const massage = kd === 'massage', bar = ['bar', 'pub', 'nightclub'].includes(kd);
      if (!massage && !bar) continue;
      const f = this.frontOf(b);
      if (!f || !inside(f[0], f[1])) continue;
      // 문 바로 앞은 비워 두고 한 칸 옆에 선다
      const spot = ([[1, 0], [-1, 0], [0, 1], [1, 1]] as const).map(([a, c]) => [f[0] + a, f[1] + c] as [number, number]).find(([a, c]) => walkable(this.zone, a, c)) ?? f;
      for (let n = 0; n < (massage && Math.random() < 0.4 ? 2 : 1); n++) {
        const s2 = n ? ([[2, 0], [-1, 1], [0, 2]] as const).map(([a, c]) => [f[0] + a, f[1] + c] as [number, number]).find(([a, c]) => walkable(this.zone, a, c)) : spot;
        if (!s2) continue;
        const pw = this.makeWalker(this.streetLook(massage ? 'massage' : 'bar'), s2[0], s2[1], 'vendor');
        pw.vend = massage ? 'massage' : 'bar'; pw.shopK = k; pw.speed = 0; pw.wait = 1e9; pw.dir = 'se';
        this.walkers.push(pw);
        np++;
      }
    }
  }

  /** 관리자 캐릭터의 투명 모드: 몹이 알아보지 못하고, 다른 사람에게 보이지 않는다 (나에게는 반투명) */
  private invisible = false;
  setInvisible(on: boolean) {
    this.invisible = on;
    this.player.sprite.alpha = on ? 0.35 : this.realm === 'ghost' ? 0.6 : 1;
    if (on) for (const w of this.walkers) { if (w.target === this.player) { w.target = null; w.path = []; w.pend = null; } w.stalk = 0; }
    if (on) { const p = this.player; p.target = null; p.pend = null; this.lock = null; this.kite = false; } // 114차: 싸우던 중에 투명해지면 내 손도 멈춘다 (계속 치면 맞은 몹이 다시 나를 노렸다)
  }

  /** 잡기 쉬운 적: 체력·속도·피해를 낮춘다 (취객은 비틀, 그림자는 반투명) */
  private makeWeak(w: Walker, weak: Walker['weak']) {
    w.weak = weak;
    if (!weak) { w.sprite.alpha = 1; if (w.kind === 'thug') w.speed = 0.9; return; }
    w.maxHp = w.hp = weak === 'drunk' ? 70 : 50;
    w.speed = weak === 'drunk' ? 0.55 : 0.7;
    w.sprite.alpha = weak === 'shade' ? 0.78 : 1;
  }

  /** 강도·마피아: 불량배보다 질기고 빠르다. 불량배는 취객 다음으로 약한 적 (체력 150) */
  private makeGang(w: Walker, gang: Walker['gang']) {
    w.gang = gang;
    if (w.kind !== 'thug' || w.weak) return;
    w.maxHp = w.hp = gang === 'mafia' ? 520 : gang === 'robber' ? 320 : gang === 'enforcer' ? 640 : gang === 'boxer' ? 440 : gang === 'pickpocket' ? 110 : gang === 'collector' ? 400 : 150;
  }
  /**
   * 21차 거리의 위험도: 우주새가 있는 아속(시작)은 취객·불량배뿐 — 우주새 문에서 멀어질수록 강도가 가끔 섞인다.
   * 소이 8–17·소이 20–33은 강도 구역, 나나·프롬퐁은 마피아 구역. 먼 곳일수록 서로 섞인다
   */
  /** 35차 새 거리의 적들 글 (i18n 키: pickpocket · pickpocketSub · pickpocketLook · …Lines · …Taunt · …Demand · …GiveUp) */
  private gangText(g: string, suf: string): string | string[] {
    const L = t() as unknown as Record<string, string | string[]>;
    return L[g + suf] ?? L['thug' + suf] ?? '';
  }
  /**
   * 35차 소매치기: 평범한 행인처럼 다가와 슬쩍 부딪히고 지갑에서 몇 푼(4–9%, 많아야 ฿900)을 빼 달아난다.
   * 나보다 조금 빨라 쫓기 어렵지만, 때려 눕히면 훔친 돈이 고스란히 떨어진다. 18초쯤 달아나다 멀어지면 사라진다
   */
  private thinkPickpocket(w: Walker, dt: number) {
    const p = this.netRole === 'host' ? this.nearestBody(w) : this.player; // 52차: 방장의 소매치기는 손님도 노린다
    const pick = (a: string[]) => a[Math.floor(Math.random() * a.length)];
    const d = Math.hypot(p.x - w.x, p.y - w.y);
    const hidden = !!this.working?.on || this.invisible || (p === this.player && this.realm === 'real' && this.hooks.trait?.() === 'mafia'); // 122차 마피아 조직원의 주머니는 건드리지 않는다
    if (w.pick && w.pick.flee > 0) {
      w.pick.flee -= dt;
      w.repathT -= dt;
      if (w.repathT <= 0 || !w.path.length) {
        w.repathT = 0.6;
        const ax = w.x + (w.x - p.x) * 2.5, ay = w.y + (w.y - p.y) * 2.5;
        const to = this.nearestWalkable(Math.floor(ax), Math.floor(ay)) ?? randomWalkTileNear(this.zone, Math.floor(w.x), Math.floor(w.y), 8, ['walk', 'soi', 'cross', 'park']);
        if (to) w.path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), to[0], to[1]) ?? [];
      }
      if (w.pick.flee <= 0 && d > 14) this.spawnNpc('thug', w); // 멀리 달아나면 사라지고 다른 사람이 거리에 나온다
      return;
    }
    w.aggroCool = Math.max(0, (w.aggroCool ?? 0) - dt);
    if (w.stalk) {
      w.stalk += dt;
      if (hidden || d > 12 || w.stalk > 25) { w.stalk = 0; w.aggroCool = 25; w.path = []; return; }
      if (d < 0.95) {
        w.stalk = 0; w.path = [];
        if (p.kind === 'remote' && p.rid) { // 손님의 지갑은 손님 기기가 센다
          w.nid ??= ++this.nidSeq;
          this.mobOut?.event?.({ e: 'pick', id: w.nid, to: p.rid, p: 0.04 + Math.random() * 0.05 });
          w.pick = { stolen: w.pick?.stolen ?? 0, flee: 14 };
          this.bubble(w, pick(this.gangText('pickpocket', 'Demand') as string[]));
          return;
        }
        if (!w.cs || !w.sprite.visible || w.sprite.alpha < 0.5) { w.aggroCool = 6; return; } // 56차: 그림이 안 보이는 소매치기는 훔치지 못한다 (보이지 않는 손)
        const wallet = this.hooks.cash();
        const want = Math.min(900, Math.max(wallet > 20 ? 8 : 0, Math.round(wallet * (0.04 + Math.random() * 0.05))));
        const got = want > 0 ? this.hooks.stolen(want) : 0;
        w.pick = { stolen: (w.pick?.stolen ?? 0) + got, flee: 14 };
        if (got > 0) { w.barT = 6; this.showLabel({ kind: 'w', w }, 3); } // 56차: 누가 훔쳤는지 보이게 (이름표 · 체력 막대)
        this.bubble(w, pick(this.gangText('pickpocket', 'Demand') as string[]));
        if (got > 0) this.float(p, `−${moneyText(got)}`, '#ff8a6a');
        return;
      }
      w.repathT -= dt;
      if (w.repathT <= 0 || !w.path.length) {
        w.repathT = 0.35;
        const path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), Math.floor(p.x), Math.floor(p.y));
        if (path) w.path = path;
      }
      return;
    }
    // 아무렇지 않게 걷다가 가까이 오면 슬며시 붙는다 (말은 하지 않는다)
    if (!w.aggroCool && !hidden && !w.pick && d < 7 && this.hooks.cash() > 20 && Math.random() < dt * 0.5) { w.stalk = 0.01; w.repathT = 0; }
  }
  private rollThug(spot: [number, number]): { weak?: Walker['weak']; gang?: Walker['gang'] } {
    const o = this.zone.origin ?? { i: 533, j: 512 }, hk = this.zone.city === 'hk';
    const d = hk ? Math.hypot(spot[0] - this.zone.door.i, spot[1] - this.zone.door.j) : Math.hypot(spot[0] + o.i - 533, spot[1] + o.j - 512); // 우주새 문까지 (전체 지도 칸, 1칸 = 3 m) · 113차 홍콩은 백화점 사거리까지
    const r = Math.random();
    // 35차: 현실이 심심하다 — 어디서나 소매치기가 섞이고, 방콕은 무에타이 파이터 · 서울은 조직 행동대장이 가끔 길을 막는다
    const seoul = this.zone.id.startsWith('seoul') || this.zone.city === 'hk'; // 113차 홍콩 길막이는 조직(삼합회) 행동대장
    const r0 = Math.random();
    const ward = !!this.hooks.ward?.(); // 113차 타소인: 소인(소매치기 · 수금원)이 한동안 붙지 않는다
    if (!ward && r0 < (this.zone.shop === false ? 0.06 : 0.05)) return { gang: 'pickpocket' }; // 42차: 소매치기는 가끔만
    if (!ward && r0 > 0.93 && this.hooks.cash() > 100) return { gang: 'collector' }; // 48차: 사채 수금원 — 돈 냄새를 맡고 온다 (어디서나 가끔)
    if (r0 < (this.gangZone() ? 0.3 : 0.2)) return { gang: seoul ? 'enforcer' : 'boxer' };
    // 23차: 끝 구역(나나 · 프롬퐁)은 마피아만 — 무리 지어 덤빈다
    if (this.gangZone()) return { gang: 'mafia' };
    if (this.zone.shop === false && !hk) { // 113차 홍콩 한 구역은 아속 · 강남처럼 '가운데 구역' (취객 · 불량배 위주)
      // 사이 구역(소이 8–17 · 소이 20–33): 우주새 쪽 가장자리는 불량배·강도, 끝 구역 쪽으로 갈수록 강도와 마피아
      const m = Math.max(0, Math.min(1, (d - 90) / 200));
      if (r < 0.08 * (1 - m)) return { weak: 'drunk' };
      if (r < 0.08 * (1 - m) + 0.32 * (1 - m)) return {};
      if (r < 0.95 - m * 0.4) return { gang: 'robber' };
      return { gang: 'mafia' };
    }
    // 우주새 구역: 취객·불량배 위주, 멀어질수록 강도가 조금
    const mix = Math.max(0, Math.min(1, (d - 60) / 400));
    if (r < 0.25 - mix * 0.1) return { weak: 'drunk' }; // 42차: 취객이 너무 많았다
    if (r < 1 - mix * 0.22) return {};
    return { gang: 'robber' };
  }
  /**
   * 29차: 행인·관광객의 셈 (0 = 우주새 문 앞 · 1 = 끝 구역). 수쿰빗도 구역마다 다르다 —
   * 아속(우주새 구역) 0~0.3 · 사이 구역(소이 8–17 · 20–33) 0.35~0.8(끝 구역 쪽으로 갈수록) · 나나 · 프롬퐁 1. 서울은 우주새 구역처럼
   */
  private passerTier(i: number, j: number) {
    if (this.realm !== 'real') return 0;
    if (this.gangZone()) return 1;
    const o = this.zone.origin ?? { i: 533, j: 512 };
    if (this.zone.city === 'hk') return 0.3 * Math.max(0, Math.min(1, (Math.hypot(i - this.zone.door.i, j - this.zone.door.j) - 60) / 400)); // 113차 홍콩: 가운데 구역처럼
    const d = Math.hypot(i + o.i - 533, j + o.j - 512);
    if (this.zone.shop === false) return 0.35 + 0.45 * Math.max(0, Math.min(1, (d - 90) / 200));
    return 0.3 * Math.max(0, Math.min(1, (d - 60) / 400));
  }
  /**
   * 29차: 가끔 적대 행인(취객 말고 불량배·강도·마피아)이 지나가는 사람에게 시비를 건다.
   * 맞서는 행인은 싸우고 아닌 사람은 도와 달라며 달아난다. 플레이어가 그 적을 거들어 쓰러뜨리면 선행
   */
  private brawlT = 20 + Math.random() * 30;
  private startBrawl() {
    if (this.dead) return;
    const p = this.player;
    const thugs = this.walkers.filter((w) => w.kind === 'thug' && !w.weak && w.gang !== 'pickpocket' && !w.target && !(w.stalk && w.stalk > 0) && w.down <= 0 && Math.hypot(w.x - p.x, w.y - p.y) < 13);
    for (const th of thugs.sort(() => Math.random() - 0.5)) {
      let v: Walker | null = null, bd = 9;
      for (const o of this.walkers) if (o.kind === 'passer' && o.down <= 0 && !o.target && !o.tail && !o.look.child) { const d = Math.hypot(o.x - th.x, o.y - th.y); if (d < bd) { bd = d; v = o; } }
      if (!v) continue;
      const L = t();
      th.target = v; th.home = [Math.floor(th.x), Math.floor(th.y)]; th.path = [];
      this.bubble(th, L.brawlThug[Math.floor(Math.random() * L.brawlThug.length)]);
      v.firstBy = th;
      if (v.brave) this.standUp(v, th);
      else { v.flee = 7; v.path = []; this.bubble(v, L.help); }
      return;
    }
  }
  /**
   * 42차: 현실은 범죄 도시가 아니다 — 거리의 적의 수는 구역마다. 우주새 구역(아속 · 서울)은 골목 안에 몇만,
   * 사이 구역은 골목·구역 끝에 조금 더, 끝 구역(나나 · 프롬퐁)은 '적이 많은 구역'으로 마피아 떼가 그대로
   */
  private streetHostiles() {
    if (this.realm !== 'real') return THUG_COUNT;
    if (this.gangZone()) return MAFIA_COUNT + ROBBER_COUNT + THUG_COUNT + DRUNK_COUNT;
    return this.zone.city === 'hk' ? 7 : this.zone.shop === false ? 9 : 5; // 113차 홍콩: 사이 구역보다 조금 덜
  }
  /** 42차: 골목(소이 · 빈터)이거나 구역 끝 언저리인가 — 거리의 적이 시비를 거는 곳 */
  private roughAt(x: number, y: number) {
    const tt = tileAt(this.zone, Math.floor(x), Math.floor(y));
    return tt === 'soi' || tt === 'lot' || x < 15 || x > this.zone.W - 16;
  }
  /** 23차: 마피아만 나오는 끝 구역 (나나 · 프롬퐁) */
  private gangZone() {
    const id = this.zone.id;
    return this.realm === 'real' && !this.zone.interior && (id === 'bkk-nana' || id === 'bkk-phromphong');
  }
  /** 한꺼번에 덤비는 적의 수 — 23차: 둘로 묶는 건 우주새 구역만. 다른 구역은 제한 없음 */
  private attackCap() {
    return this.zone.city === 'hk' ? 3 : this.zone.shop === false ? 99 : 2;
  }
  /** 23차: 끝 구역에서 마피아 하나가 나를 노리면 가까운 마피아가 모두 몰려온다 */
  private rallyMafia(src: Walker) {
    if (!this.gangZone() || src.gang !== 'mafia') return;
    const p = this.player;
    let called = 0;
    for (const w of this.walkers) {
      if (w === src || w.kind !== 'thug' || w.gang !== 'mafia' || w.down > 0 || w.target === p || (w.stalk ?? 0) > 0 || w.fb) continue; // 31차: 두목은 먼저 덤비지 않는다
      if (Math.hypot(w.x - src.x, w.y - src.y) > 9) continue;
      w.stalk = 0.01; w.repathT = 0; w.aggroCool = 0;
      w.home = [Math.floor(p.x), Math.floor(p.y)]; // 멀리서 달려와도 포기하지 않게
      if (called++ < 2) this.bubble(w, t().mafiaRally[Math.floor(Math.random() * t().mafiaRally.length)]);
    }
  }
  private attackersOnMe() {
    const p = this.player;
    let n = 0;
    for (const w of this.walkers) if (w.kind === 'thug' && w.down <= 0 && (w.target === p || (w.stalk ?? 0) > 0)) n++;
    return n;
  }

  /** 날개 (천사·황색날개): 등 뒤에 붙고, 위쪽을 볼 때는 앞으로 보인다. 천천히 퍼덕인다 */
  private giveWings(w: Walker, color: number) {
    const s = new Sprite(wingTexture(color));
    s.anchor.set(0.5, 0.62);
    s.scale.set(0.5);
    this.objects.addChild(s);
    w.wings = s;
  }

  /** 천국: 현실과 같은 거리지만 구름 위. 차·불량배 없음. 구원받은 영혼·천사·황색날개·환생관, 그리고 약한 그림자 */
  private setupHeaven() {
    for (let n = 0; n < PED_COUNT; n++) this.spawnNpc('passer');
    for (let n = 0; n < ANGEL_COUNT; n++) this.spawnNpc('angel');
    // 20차: 천국에 그림자는 없다
    const d = this.zone.door;
    // 19차: 환생관 루엔은 거리에 없다 — 구름 계단을 올라간 '환생의 테라스'에 있다 (황색날개와 따로)
    // 26차: 구름 계단은 우주새 곁이 아니라 지도 끝(방콕은 동쪽 끝 프롬퐁의 북동 모서리, 서울은 북쪽 가장자리). 그 너머 구름 위로 아직 갈 수 없는 천국의 탑
    const home = this.zone.shop !== false;
    const ed = this.zone.edges;
    const endZone = ed ? ed.e === null : true;
    void d;
    this.heavenStair = this.zone.heavenGen ? heavenMeta()?.base ?? null : endZone ? this.findEdgeStairSpot() : null;
    if (this.heavenStair && !this.zone.heavenGen) this.addHeavenTower(this.heavenStair);
    if (this.heavenStair && this.zone.heavenGen) this.addShipBase(heavenMeta()?.ship ?? this.heavenStair); // 35차: 동쪽 끝 우주선 기지 (구름 계단 대신) · 52차: 계단 자리는 우주센터 문
    else if (this.heavenStair) {
      const st = new Sprite(cloudStairTexture());
      st.anchor.set(0.5, 1);
      const [sx, sy] = iso(this.heavenStair.i + 0.5, this.heavenStair.j + 0.5);
      st.position.set(Math.round(sx), Math.round(sy) + 10);
      st.zIndex = this.heavenStair.i + this.heavenStair.j + 0.4;
      st.scale.set(1.45);
      this.objects.addChild(st);
      this.stairBox = [sx - 87, sy + 10 - 275, sx + 87, sy + 10];
      // 21차: 멀리서도 보이게 — 하늘로 솟는 빛기둥과 늘 떠 있는 이름 (누르면 테라스로)
      const beam = new Sprite(this.glowTex());
      beam.anchor.set(0.5, 1);
      beam.scale.set(1.1, 5.5);
      beam.tint = 0xfff0b8;
      beam.alpha = 0.55;
      beam.blendMode = 'add';
      beam.position.set(Math.round(sx), Math.round(sy) - 30);
      beam.zIndex = st.zIndex - 0.01;
      this.objects.addChild(beam);
      const L = t();
      const tag = new Text({ text: `☁ ${L.cloudStair}`, style: { fontFamily: 'system-ui, sans-serif', fontSize: 14, fontWeight: '800', fill: '#fff4c8', stroke: { color: '#5a4418', width: 4, join: 'round' } } });
      tag.anchor.set(0.5, 1);
      tag.position.set(Math.round(sx), Math.round(sy) - 296);
      tag.zIndex = 1e7 - 1;
      this.objects.addChild(tag);
    }
    if (home) {
      // 황색날개: 미스 황과 같은 얼굴, 흰 옷에 금빛 띠, 노란 날개. 우주새 둘레를 거닌다 (처음 온 영혼에게는 안내천사로 따라붙는다)
      this.makeYellowWing(d.i, d.j + 2);
    }
    this.setupHeavenSky(false);
    if (this.zone.heavenGen) this.setupPalaceBg();
    this.setupHeavenEdge();
    if (home) this.setupPortal();
    this.setupHeavenLife();
    this.spawnNoeul();
    this.setupZooCages();
  }
  /**
   * 52차 천국의 지붕 빌딩: 섬 북쪽 끝 너머 하늘에 선 배경 탑 — 땅보다 뒤에 그린다 (섬 위의 어떤 것도 가리지 않고, 그 뒤를 걸을 일도 없다).
   * 들어가는 곳은 섬 가장자리의 금빛 현관(건물 'palace'). 가끔 꼭대기 구름 속에서 빛 한 줄기가 섬으로 내려온다 (위층의 복선)
   */
  private palaceBg: { s: Sprite; cx: number; cy: number; topX: number; topY: number } | null = null;
  private palaceBeam: { c: Container; t: number; w: Walker | null; y0: number } | null = null;
  private palaceBeamT = 70 + Math.random() * 120;
  private setupPalaceBg() {
    const b = { ...PALACE_BG, h: PALACE_TOP, cat: 'palace', color: '#ffffff' } as unknown as Building;
    const d = drawHeavenPalace(b);
    const s = new Sprite(tex(d.canvas));
    s.position.set(d.x, d.y);
    s.eventMode = 'none';
    this.camera.addChildAt(s, Math.max(0, this.camera.children.indexOf(this.ground)));
    const cx = PALACE_BG.i0 + PALACE_BG.w / 2, cy = PALACE_BG.j0 + PALACE_BG.d / 2;
    const [tx, ty] = iso(cx, cy);
    this.palaceBg = { s, cx, cy, topX: tx, topY: ty - (PALACE_TOP - 330) };
  }
  /** 누른 자리가 하늘의 탑인가 — 섬의 땅을 누른 것이면 아니다 */
  private palaceBgAt(gx: number, gy: number) {
    const pb = this.palaceBg;
    if (!pb || this.zone.interior) return false;
    const { wx, wy } = this.toWorld(gx, gy);
    const gi = Math.floor((wx / (TW / 2) + wy / (TH / 2)) / 2), gj = Math.floor((wy / (TH / 2) - wx / (TW / 2)) / 2);
    if (gi >= 0 && gj >= 0 && gi < this.zone.W && gj < this.zone.H && this.zone.tiles[gj * this.zone.W + gi] !== 0 && walkable(this.zone, gi, gj)) return false;
    for (let z = 0; z <= PALACE_TOP; z += 8) {
      const fx = (wx / (TW / 2) + (wy + z) / (TH / 2)) / 2, fy = ((wy + z) / (TH / 2) - wx / (TW / 2)) / 2;
      const a = palaceHalf(z, PALACE_BG.w / 2);
      if (Math.abs(fx - pb.cx) <= a && Math.abs(fy - pb.cy) <= a) return true;
    }
    return false;
  }
  /** 꼭대기 구름에서 내려오는 빛 한 줄기 — 곁의 영혼 하나가 빛을 타고 위층으로 불려 간다 (잠시 뒤 다른 곳에 다시 나타난다) */
  private updatePalaceBeam(dt: number) {
    const pb = this.palaceBg;
    if (!pb) return;
    const bm = this.palaceBeam;
    if (!bm) {
      this.palaceBeamT -= dt;
      if (this.palaceBeamT > 0) return;
      this.palaceBeamT = 150 + Math.random() * 200;
      const p = this.player;
      const pool = this.walkers.filter((w) => !w.isPlayer && (w.kind === 'passer' || w.kind === 'soul') && w.down <= 0 && !w.bubble && Math.hypot(w.x - p.x, w.y - p.y) < 11 && Math.hypot(w.x - p.x, w.y - p.y) > 2.5);
      const w = pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
      const [gx, gy] = w ? iso(w.x, w.y) : iso(p.x + 4 - Math.random() * 8, p.y + 4 - Math.random() * 8);
      // 61차: 빛 기둥을 똑바로 위에서 내린다. 전에는 둥근 빛 그림(120칸)을 탑 꼭대기에서 수천 픽셀 길이로 늘여 비스듬히 그어
      //   폭은 화면만 하고 길이는 목표의 두 배 가까이 되어, 가산 혼합으로 화면 전체가 몇 초 동안 하얗게 바랬다
      const c = new Container(), H = 760, bt = this.beamTex();
      // 61차 후속: 슬림젯에서 빛이 내릴 때 화면 전체가 하얘지던 것 — 색 보정 필터가 걸린 카메라 밖(빛 층)에, 가산 혼합 없이 그린다
      const ray = new Sprite(bt); ray.anchor.set(0.5, 1); ray.tint = 0xfff2c0;
      ray.scale.set(30 / bt.width, H / bt.height); ray.position.set(gx, gy - 4); ray.alpha = 0.38;
      const core = new Sprite(bt); core.anchor.set(0.5, 1); core.tint = 0xffffff;
      core.scale.set(9 / bt.width, H / bt.height); core.position.set(gx, gy - 4); core.alpha = 0.55;
      const pool2 = new Sprite(this.glowTex()); pool2.anchor.set(0.5); pool2.tint = 0xfff0b0; pool2.scale.set(0.55, 0.24); pool2.position.set(gx, gy); pool2.alpha = 0.6;
      c.addChild(ray, core, pool2);
      c.alpha = 0; c.eventMode = 'none';
      this.lights.addChild(c);
      this.palaceBeam = { c, t: 0, w, y0: w ? w.y : 0 };
      if (w) { w.path = []; w.wait = 99; }
      if (Math.hypot(gx - iso(p.x, p.y)[0], gy - iso(p.x, p.y)[1]) < 500) sfx.chime();
      return;
    }
    bm.t += dt;
    bm.c.alpha = bm.t < 1.2 ? bm.t / 1.2 : bm.t < 5.5 ? 1 : Math.max(0, 1 - (bm.t - 5.5) / 1.8);
    const w = bm.w;
    if (w && !w.sprite.destroyed) {
      if (bm.t > 1.4 && bm.t < 5.5) { w.sprite.alpha = Math.max(0, 1 - (bm.t - 1.4) / 3.6); w.sprite.y -= dt * 40 * Math.min(1, (bm.t - 1.4) / 2); }
      if (bm.t >= 5.5 && w.sprite.alpha <= 0.01) {
        // 다른 곳에 다시 내려놓는다 (빛을 탄 영혼이 지도에서 사라지지는 않게)
        const s0 = randomWalkTileNear(this.zone, Math.floor(w.x), Math.floor(w.y), 30, ['walk', 'park', 'lot']);
        if (s0) { w.x = s0[0] + 0.5; w.y = s0[1] + 0.5; }
        w.sprite.alpha = 1; w.wait = 2; bm.w = null;
        const seen = this.walkers.find((o) => !o.isPlayer && o !== w && (o.kind === 'passer' || o.kind === 'soul') && !o.bubble && Math.hypot(o.x - this.player.x, o.y - this.player.y) < 9);
        const L = t().palaceBeamSay;
        if (seen && L?.length) this.bubble(seen, L[Math.floor(Math.random() * L.length)]);
      }
    }
    if (bm.t > 7.3) { bm.c.destroy({ children: true }); this.palaceBeam = null; }
  }
  /** 43차: 천국 동물원의 지옥 우리 — 악마 · 괴물, 그리고 죄 지은 인간들 (우리 안을 서성이고, 가끔 철창 밖으로 한마디) */
  private setupZooCages() {
    // 47차 과소비의 쓰레기장 관리 천사 · 돌아다니는 닭 한 마리
    const hm = this.zone.heavenGen ? heavenMeta() : null;
    if (hm?.dump) {
      const d = hm.dump;
      for (const [ai, aj] of [[Math.floor((d.i0 + d.i1) / 2), d.j1 + 1], [d.i0 - 1, Math.floor((d.j0 + d.j1) / 2)]] as const) { // 53차: 둘 — 하나는 문 앞(말을 걸면 버리기), 하나는 옆 울타리
        if (!walkable(this.zone, ai, aj)) continue;
        const a = this.makeWalker(this.npcLook('angel'), ai, aj, 'angel');
        a.dumpAngel = true; a.wait = 1e9; a.speed = 0; a.dir = 'ne'; a.maxHp = a.hp = 99999; a.home = [ai, aj];
        this.giveWings(a, 0xe8e2d4);
        this.walkers.push(a);
      }
    }
    if (hm?.chicken) this.makeChicken(hm.chicken.i, hm.chicken.j);
    if (hm?.dump) this.hooks.dumpGoldAsk?.();
    // 53차 수영장 가: 비키니 · 수영 반바지 차림이 물가를 거닐다 멈춰 서서 물을 본다 (물속 사람은 소품)
    if (hm?.pools) {
      const SUIT = ['#e8325a', '#2ab0c8', '#f2c230', '#1e2a4a', '#ff7a3a', '#7a4ae8', '#f6f4f0', '#2a8a5a'];
      hm.pools.forEach(([a, b, c, d], pk) => {
        for (let k = 0; k < 3; k++) {
          const ring = this.poolDeck([a, b, c, d]);
          if (!ring) continue;
          const lk = randomSoulLook(true), col = SUIT[(pk * 3 + k * 5) % SUIT.length];
          lk.outfit = 'swim'; lk.build = 1; lk.cols = { ...lk.cols, 3: col, 4: k === 2 ? SUIT[(pk + 4) % SUIT.length] : col };
          const w = this.makeWalker(lk, ring[0], ring[1], 'soul');
          w.pool = [a, b, c, d]; w.mut = 'swimmer'; w.job = 'swimmer'; w.speed = 0.5; w.wait = 1 + Math.random() * 5; w.maxHp = w.hp = 99999;
          this.walkers.push(w);
        }
      });
    }
    const cages = this.zone.heavenGen ? heavenMeta()?.cages ?? [] : [];
    const R = (a: number) => Math.floor(Math.random() * a);
    for (const c of cages) {
      const keys = c.kind === 'demon' ? ['cinderimp', 'glutton', 'broker', 'haggler'] : c.kind === 'beast' ? ['gateyak', 'bogdead', 'hammerman'] : [];
      const n = c.kind === 'sinner' ? 4 : 2;
      for (let k = 0; k < n; k++) {
        const i = c.i0 + R(c.i1 - c.i0 + 1), j = c.j0 + R(c.j1 - c.j0 + 1);
        let w: Walker;
        if (c.kind === 'sinner') {
          const look = randomSoulLook(true);
          look.cols = { ...look.cols, 3: ['#8a8478', '#7a746a', '#9a948a'][k % 3], 4: '#5a564e' }; // 잿빛 수의
          w = this.makeWalker(look, i, j, 'caged');
          if (k === 3) w.still = 'sit';
        } else {
          const m = MONSTERS[keys[(k + R(keys.length)) % keys.length]];
          if (!m) continue;
          w = this.makeWalker(this.monsterLook(m), i, j, 'caged', null);
          w.size = Math.min(1.2, m.scale);
        }
        w.cage = c; w.speed = 0.55; w.wait = 2 + Math.random() * 4; w.maxHp = w.hp = 99999; w.home = [i, j];
        this.walkers.push(w);
      }
    }
  }
  /** 54차 수리 천사: 오두막 뒷벽 배관 앞에 쪼그려 앉아 스패너로 두드린다 (공구 상자 · 불똥 · 혼잣말) */
  spawnRepairAngel() {
    const spots: [number, number][] = [[3, 2], [4, 2], [2, 2], [5, 2], [3, 3]];
    const at = spots.find(([i, j]) => walkable(this.zone, i, j));
    if (!at) return;
    const look = this.npcLook('angel');
    const w = this.makeWalker(look, at[0], at[1], 'angel', 'wrench');
    w.mut = 'repairAngel'; w.job = 'repairAngel'; w.speed = 0; w.wait = 1e9; w.dir = 'ne'; w.maxHp = w.hp = 99999; w.repair = 0.8;
    this.giveWings(w, 0xe8e2d4);
    this.walkers.push(w);
    const box = new Graphics(); // 빨간 공구 상자
    box.rect(-7, -6, 14, 6).fill(0xc8302a).rect(-7, -8, 14, 2).fill(0xe04a3a).rect(-3, -10, 6, 2).fill(0x3a3a40).rect(-6, -5, 12, 1).fill({ color: 0x000000, alpha: 0.25 });
    const [bx, by] = iso(at[0] + 1.3, at[1] + 0.6); box.position.set(bx, by); box.zIndex = at[0] + at[1] + 1.9;
    this.objects.addChild(box);
  }
  private updateRepair(w: Walker, dt: number) {
    w.repair = (w.repair ?? 1) - dt;
    if (w.repair > 0) return;
    w.repair = 1.1 + Math.random() * 1.4;
    w.act = { anim: 'swing', t: 0 };
    try { sfx.impact('blunt', sfx.spot(w.x - this.player.x, w.y - this.player.y), false, 'metal', 1.5, 0.4); } catch { /* 무시 */ }
    const [x, y] = iso(w.x - 0.3, w.y - 0.55);
    for (let k = 0; k < 6; k++) { // 불똥
      const s = new Graphics().rect(-1, -1, 2, 2).fill(k % 2 ? 0xffe48a : 0xffffff);
      s.position.set(x + (Math.random() - 0.5) * 6, y - 34); s.zIndex = w.x + w.y + 0.6; this.objects.addChild(s);
      const vx = (Math.random() - 0.5) * 60, vy = -30 - Math.random() * 40; let tt = 0;
      const tick = () => { if (s.destroyed) return; tt += 1 / 60; s.x += vx / 60; s.y += (vy + 160 * tt) / 60; s.alpha = 1 - tt / 0.5; if (tt < 0.5) requestAnimationFrame(tick); else s.destroy(); };
      requestAnimationFrame(tick);
    }
    if (!w.bubble && Math.random() < 0.3) { const ls = (t().mutter54 as Record<string, string[]>).repairAngel; this.bubble(w, ls[Math.floor(Math.random() * ls.length)]); }
  }
  /** 54차: 버려진 천국 돈 총액만큼 자라는 금빛 더미 (지폐 · 동전 · 금괴) — 관리 천사의 한숨도 단계가 바뀐다 */
  private dumpGold = 0;
  private dumpGoldS: Sprite | null = null;
  setDumpGold(n: number) {
    this.dumpGold = n;
    const d = this.zone.heavenGen ? heavenMeta()?.dump : undefined;
    if (!d || this.objects.destroyed) return;
    if (!this.dumpGoldS) {
      const c = document.createElement('canvas'); c.width = 240; c.height = 150;
      const g = c.getContext('2d')!;
      g.fillStyle = 'rgba(80,60,30,0.22)'; g.beginPath(); g.ellipse(120, 128, 110, 20, 0, 0, Math.PI * 2); g.fill();
      const lay = (cy: number, rx: number, ry: number) => { const gr = g.createRadialGradient(120 - rx * 0.3, cy - ry * 0.6, 4, 120, cy, rx); gr.addColorStop(0, '#fff2b0'); gr.addColorStop(0.45, '#e8c24e'); gr.addColorStop(1, '#a8781e'); g.fillStyle = gr; g.beginPath(); g.ellipse(120, cy, rx, ry, 0, Math.PI, Math.PI * 2); g.lineTo(120 + rx, cy); g.ellipse(120, cy, rx, ry * 0.35, 0, 0, Math.PI); g.fill(); };
      lay(126, 104, 62); lay(104, 70, 46); lay(80, 40, 30);
      let sd = 3; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
      for (let k = 0; k < 140; k++) { const a = r() * Math.PI, rr = r(); const x = 120 + Math.cos(a) * 100 * rr * (r() < 0.5 ? 1 : -1), y = 126 - Math.sin(a) * 58 * rr; g.fillStyle = ['#fff0a0', '#d8a83a', '#f6d870', '#b8862a'][k % 4]; g.beginPath(); g.ellipse(x, y, 4, 2, 0, 0, Math.PI * 2); g.fill(); }
      for (let k = 0; k < 18; k++) { const x = 40 + r() * 160, y = 60 + r() * 60; g.save(); g.translate(x, y); g.rotate(r() * 1.2 - 0.6); g.fillStyle = r() < 0.5 ? '#f6f2e0' : '#e8e0c0'; g.fillRect(-9, -4, 18, 8); g.strokeStyle = '#c9a23e'; g.lineWidth = 1; g.strokeRect(-7, -2.5, 14, 5); g.restore(); } // 천국 지폐
      for (const [x, y] of [[96, 112], [140, 98], [118, 70]]) { g.fillStyle = '#d8a02a'; g.beginPath(); g.moveTo(x - 12, y); g.lineTo(x + 8, y); g.lineTo(x + 14, y - 6); g.lineTo(x - 6, y - 6); g.closePath(); g.fill(); g.fillStyle = '#ffe48a'; g.fillRect(x - 6, y - 6, 20, 2); } // 금괴
      for (let k = 0; k < 10; k++) { const x = 30 + r() * 180, y = 40 + r() * 80; g.fillStyle = '#ffffff'; g.fillRect(x, y - 3, 1, 7); g.fillRect(x - 3, y, 7, 1); } // 반짝임
      const tx = Texture.from(c); tx.source.scaleMode = 'linear';
      const s = new Sprite(tx); s.anchor.set(0.5, 0.86);
      const gi = d.i0 + 3.5, gj = d.j0 + 2.5, [x, y] = iso(gi, gj);
      s.position.set(x, y); s.zIndex = gi + gj + 0.5;
      this.objects.addChild(s); this.dumpGoldS = s;
    }
    const sc = Math.max(0, Math.min(1.6, Math.log10(Math.max(1, n)) * 0.22 - 0.35)); // 1만 닢쯤부터 보이기 시작해 1억이면 크게
    this.dumpGoldS.visible = sc > 0.05; this.dumpGoldS.scale.set(sc);
  }
  /** 쓰레기장 천사의 한숨: 금빛 더미가 클수록 돈 이야기가 섞인다 */
  private dumpLine() {
    const L = t(), n = this.dumpGold;
    const tier = n >= 1e8 ? L.dumpGold3 : n >= 1e6 ? L.dumpGold2 : n >= 1e4 ? L.dumpGold1 : null;
    const pool = tier && Math.random() < 0.45 ? tier : L.dumpLines;
    return pool[Math.floor(Math.random() * pool.length)];
  }
  /** 53차: 수영장 둘레(물 바깥 두 칸 띠)에서 걸을 수 있는 칸 하나 */
  private poolDeck([a, b, c, d]: [number, number, number, number]): [number, number] | null {
    for (let n = 0; n < 40; n++) {
      const i = a - 2 + Math.floor(Math.random() * (c - a + 5)), j = b - 2 + Math.floor(Math.random() * (d - b + 5));
      if (i >= a && i <= c && j >= b && j <= d) continue;
      if (walkable(this.zone, i, j)) return [i, j];
    }
    return null;
  }
  /** 53차 수영장 가의 사람: 물가를 몇 걸음 걷고, 멈추면 물 쪽을 본다 */
  private thinkPool(w: Walker, moving: boolean, dt: number) {
    const [a, b, c, d] = w.pool!;
    if (moving) return;
    w.wait -= dt;
    if (w.wait > 0) { if (w.wait < 3) w.dir = dirFromTile((a + c) / 2 - w.x, (b + d) / 2 - w.y, w.dir); return; }
    w.wait = 4 + Math.random() * 8;
    const to = this.poolDeck([a, b, c, d]);
    if (!to) return;
    const path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), to[0], to[1]);
    if (path && path.length < 14 && path.every(([i, j]) => i >= a - 2 && i <= c + 2 && j >= b - 2 && j <= d + 2)) w.path = path;
  }
  private thinkCaged(w: Walker, moving: boolean, dt: number) {
    const c = w.cage!, p = this.player, d = Math.hypot(p.x - w.x, p.y - w.y);
    if (d < 9 && !w.bubble && Math.random() < dt * (c.kind === 'sinner' ? 0.06 : 0.03)) { const L = t(); const a = c.kind === 'sinner' ? L.zooSinnerCalls : L.zooDemonCalls; this.bubble(w, a[Math.floor(Math.random() * a.length)]); }
    if (moving || w.still) { if (!moving && d < 6) w.dir = dirFromTile(p.x - w.x, p.y - w.y, w.dir); return; }
    w.wait -= dt;
    if (w.wait > 0) { if (d < 6) w.dir = dirFromTile(p.x - w.x, p.y - w.y, w.dir); return; }
    w.wait = 3 + Math.random() * 6;
    const i = c.i0 + Math.floor(Math.random() * (c.i1 - c.i0 + 1)), j = c.j0 + Math.floor(Math.random() * (c.j1 - c.j0 + 1));
    const path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), i, j);
    if (path && path.every(([a, b]) => a >= c.i0 && a <= c.i1 && b >= c.j0 && b <= c.j1)) w.path = path;
  }
  // ───────── 43차: 천국의 신앙 감시자 노을 (유내와 똑같은 얼굴 · 긴 장검) ─────────
  /** 아무 데나 서 있다가, 내가 움직이면 가끔 멀찍이(9~15칸) 따라와 어슬렁거리며 지켜본다. 먼저 다가오지는 않는다 */
  private spawnNoeul() {
    if (this.zone.interior || this.walkers.some((w) => w.kind === 'noeul')) return;
    const p = this.player;
    let s = randomWalkTileNear(this.zone, Math.floor(p.x), Math.floor(p.y), 30, ['walk', 'park', 'lot']);
    if (!s || Math.hypot(s[0] - p.x, s[1] - p.y) < 9) s = randomWalkTileNear(this.zone, Math.floor(p.x) + 14, Math.floor(p.y) - 6, 8, ['walk', 'park', 'lot']);
    if (!s) return;
    const w = this.makeWalker(NOEUL_LOOK, s[0], s[1], 'noeul');
    w.speed = 0.9; w.home = [s[0], s[1]]; w.maxHp = w.hp = 99999; w.wait = 2;
    this.giveWings(w, 0xf8f8fc); // 46차 컨셉 그림: 새하얀 깃털 날개
    w.watchT = 20 + Math.random() * 30;
    this.walkers.push(w);
  }
  /** 46차: 노을을 곁으로 (없으면 내려앉힌다) — 날개를 펄럭이며 */
  private noeulNear(r: number): Walker | null {
    let n = this.walkers.find((w) => w.kind === 'noeul');
    if (!n) { this.spawnNoeul(); n = this.walkers.find((w) => w.kind === 'noeul'); }
    if (!n) return null;
    const p = this.player;
    const s0 = randomWalkTileNear(this.zone, Math.floor(p.x + r), Math.floor(p.y + 1), 2, ['walk', 'park', 'lot', 'cross']);
    if (s0) { n.x = s0[0] + 0.5; n.y = s0[1] + 0.5; n.path = []; n.home = [s0[0], s0[1]]; }
    this.burst(n.x, n.y, 0xffffff, 14);
    return n;
  }
  /** 46차 예배 시간: 칼을 뽑은 노을과 황색날개가 곁으로 온다 (off면 칼을 거둔다) */
  noeulEscort(on: boolean) {
    if (on) {
      const n = this.noeulNear(2);
      if (!n) return;
      this.dress(n, n.look, 'sword'); n.escort = true; n.prowlT = 0;
      this.bubble(n, t().noeulDraw);
      this.setYwFollow(true);
      const y = this.walkers.find((w) => w.kind === 'yellowwing');
      if (y) { y.x = this.player.x - 1.6; y.y = this.player.y + 0.6; y.path = []; y.dir = dirFromTile(this.player.x - y.x, this.player.y - y.y, y.dir); }
    } else {
      const n = this.walkers.find((w) => w.kind === 'noeul');
      if (n) { n.escort = false; this.dress(n, n.look, null); }
    }
  }
  /** 46차 황색날개를 칭찬하거나 선물하면: 노을이 칼을 뽑고 둘레를 어슬렁거린다 */
  noeulProwl(sec: number) {
    if (this.zone.interior) return;
    const n = this.walkers.find((w) => w.kind === 'noeul') ?? this.noeulNear(6);
    if (!n) return;
    if (!n.prowlT) { this.dress(n, n.look, 'sword'); this.bubble(n, t().noeulDraw); }
    n.prowlT = Math.max(n.prowlT ?? 0, sec); n.wait = 0.5;
  }
  private thinkNoeul(w: Walker, moving: boolean, dt: number) {
    const p = this.player, d = Math.hypot(p.x - w.x, p.y - w.y);
    w.target = null;
    if (w.escort) { w.path = []; w.dir = dirFromTile(p.x - w.x, p.y - w.y, w.dir); return; } // 46차 예배로 데려간다
    if ((w.prowlT ?? 0) > 0) { // 46차 칼을 뽑고 둘레를 어슬렁 (내가 황색날개에게 다정했다)
      w.prowlT! -= dt;
      if (w.prowlT! <= 0) { w.prowlT = 0; this.dress(w, w.look, null); this.bubble(w, t().noeulSheathe); return; }
      if (!moving) {
        w.wait -= dt;
        if (w.wait <= 0) {
          w.wait = 1.2 + Math.random() * 1.6;
          const a = Math.random() * Math.PI * 2, r = 3.5 + Math.random() * 2.5;
          const s0 = randomWalkTileNear(this.zone, Math.floor(p.x + Math.cos(a) * r), Math.floor(p.y + Math.sin(a) * r), 2, ['walk', 'park', 'lot', 'cross']);
          if (s0) { const path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), s0[0], s0[1]); if (path) w.path = path; }
        } else w.dir = dirFromTile(p.x - w.x, p.y - w.y, w.dir);
      }
      if (!w.bubble && Math.random() < dt * 0.22) { const c = t().noeulProwl; this.bubble(w, c[Math.floor(Math.random() * c.length)]); }
      return;
    }
    const pMoving = p.path.length > 0;
    w.watchT = (w.watchT ?? 30) - dt * (pMoving ? 1 : 0.35);
    if (w.watchT <= 0) {
      // 멀찍이 따라붙는다: 내 둘레 9~15칸 어딘가로 (아주 멀면 보이지 않는 곳에서 내려앉는다)
      w.watchT = 35 + Math.random() * 50;
      for (let n = 0; n < 8; n++) {
        const a = Math.random() * Math.PI * 2, r = 9 + Math.random() * 6;
        const s0 = randomWalkTileNear(this.zone, Math.floor(p.x + Math.cos(a) * r), Math.floor(p.y + Math.sin(a) * r), 3, ['walk', 'park', 'lot', 'cross']);
        if (!s0 || Math.hypot(s0[0] - p.x, s0[1] - p.y) < 8) continue;
        w.home = [s0[0], s0[1]];
        if (d > 26) { w.x = s0[0] + 0.5; w.y = s0[1] + 0.5; w.path = []; }
        else { const path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), s0[0], s0[1]); if (path) w.path = path; }
        break;
      }
      return;
    }
    if (moving) return;
    if (d < 15) w.dir = dirFromTile(p.x - w.x, p.y - w.y, w.dir);
    if (d < 13 && !w.bubble && Math.random() < dt * 0.045) { const c = t().noeulCalls; this.bubble(w, c[Math.floor(Math.random() * c.length)]); }
    w.wait -= dt;
    if (w.wait <= 0) {
      w.wait = 4 + Math.random() * 6;
      const s0 = randomWalkTileNear(this.zone, w.home[0], w.home[1], 2, ['walk', 'park', 'lot', 'cross']);
      if (s0 && Math.hypot(s0[0] - p.x, s0[1] - p.y) > 5) { const path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), s0[0], s0[1]); if (path) w.path = path; }
    }
  }
  /** 35차 천국 1층 동쪽 끝의 우주선 기지: 금빛 발사대 위에 선 흰 우주선 · 하늘로 솟는 빛기둥 · 늘 떠 있는 이름 (누르면 환생의 테라스로) */
  private addShipBase(st: { i: number; j: number }) {
    const [sx, sy] = iso(st.i + 0.5, st.j + 0.5);
    const pad = new Graphics();
    for (const [rx, ry, c] of [[150, 75, 0xe8dcc0], [128, 64, 0xf6efe0], [96, 48, 0xf2d27a], [84, 42, 0xfbf8f0]] as const) pad.ellipse(0, 0, rx, ry).fill(c);
    for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; pad.circle(Math.cos(a) * 112, Math.sin(a) * 56, 3).fill(0xffd86a); }
    pad.position.set(Math.round(sx), Math.round(sy));
    pad.zIndex = -5;
    this.ground.addChild(pad);
    const pic = shuttleCanvas(false);
    const cv = document.createElement('canvas'); cv.width = pic.back.width; cv.height = pic.back.height;
    { const g = cv.getContext('2d')!; for (const l of [pic.back, pic.stack, pic.front]) g.drawImage(l, 0, 0); }
    const ship = new Sprite(tex(cv));
    ship.anchor.set(pic.ax, pic.ay);
    ship.scale.set(0.62); // 2배 캔버스
    ship.position.set(Math.round(sx), Math.round(sy) + 6);
    ship.zIndex = st.i + st.j + 0.4;
    this.objects.addChild(ship);
    const h = ship.height;
    this.stairBox = [sx - ship.width / 2, sy - h, sx + ship.width / 2, sy + 10];
    const beam = new Sprite(this.glowTex());
    beam.anchor.set(0.5, 1); beam.scale.set(1.3, 6); beam.tint = 0xfff0b8; beam.alpha = 0.5; beam.blendMode = 'add';
    beam.position.set(Math.round(sx), Math.round(sy) - 20); beam.zIndex = ship.zIndex - 0.01;
    this.objects.addChild(beam);
    const tag = new Text({ text: `🚀 ${t().shipBase}`, style: { fontFamily: 'system-ui, sans-serif', fontSize: 14, fontWeight: '800', fill: '#fff4c8', stroke: { color: '#5a4418', width: 4, join: 'round' } } });
    tag.anchor.set(0.5, 1);
    tag.position.set(Math.round(sx), Math.round(sy) - h - 14);
    tag.zIndex = 1e7 - 1;
    this.objects.addChild(tag);
  }
  private makeYellowWing(i: number, j: number) {
    const yw = this.makeWalker(YELLOW_WING_LOOK, i, j, 'yellowwing'); // 43차: 황색날개 전용 몸 (웨이브 금발 · 흰 드레이프 드레스 · 금 밑단 · 이마의 금관)
    yw.speed = 0.6;
    yw.home = [i, j];
    this.giveWings(yw, 0xf2cf3a);
    this.walkers.push(yw);
    return yw;
  }
  /** 21차: 안내천사 황색날개가 따라다닌다 (처음 온 영혼이 천국에 익숙해질 때까지 — 구역마다 함께, 너무 멀리 달아나면 놓친다) */
  /** 35차 아큐버스와 정한 사이 */
  private accMode: 'lover' | 'friend' | 'family' | 'alone' | undefined;
  setAccubusMode(m: 'lover' | 'friend' | 'family' | 'alone' | undefined) { this.accMode = m; }
  get hpRatio() { return this.player.hp / this.player.maxHp; }
  /** 48차: 연락이 와도 되는 한가한 때 — 싸움 · 쓰러짐 · 타는 중 · 날아가는 몸이 없을 때 */
  get calm() { const p = this.player; return !this.dead && p.down <= 0 && !p.target && !p.act && this.attackersOnMe() === 0 && !this.riding && !this.walkers.some((w) => w.target === p && w.down <= 0); }
  /** 48차: 한 시간에 한 번 황색날개가 날아와 곁에 내린다 (따라다니던 중이면 그 자리에서) */
  /** 52차 등 칸 쉬기 → 78차: 앉아서 망토 · 판초 · 담요를 머리까지 뒤집어쓴다 — 캐릭터는 담요에 가려 보이지 않고(갑옷을 벗은 듯 보이던 것),
   *  담요가 숨 쉬듯 들썩이고 김이 피어오른다 (몸을 데우는 중). 피가 더 빨리 찬다 (움직이거나 싸움이 붙으면 일어난다) */
  private camp: { c: Container; body: Graphics; glow: Graphics; puffs: { g: Graphics; t: number; x: number }[]; t: number; puffT: number; lie?: boolean } | null = null;
  campStart(color: number, paper = false): 'ok' | 'fight' | 'here' {
    // 116차 현실의 노숙: 담요 · 신문지 망토 · 외투를 덮고 누워서 잔다 (실내도 된다 · 우주새 안은 가게 장면이라 여기 오지 않는다)
    const lie = this.realm === 'real';
    if ((this.zone.interior && !lie) || this.dead || this.riding || this.seat || this.working || this.workIn) return 'here';
    if (this.combatT < OUT_OF_COMBAT_S || this.hzKind) return 'fight';
    const p = this.player;
    p.path = []; p.target = null;
    this.endRestSit();
    if (lie) { this.camp = this.lieDown(color, paper); p.sprite.visible = false; return 'ok'; }
    const c = new Container(); c.eventMode = 'none';
    const shade = (k: number) => { const r = (color >> 16) & 255, g0 = (color >> 8) & 255, b = color & 255, f = (v: number) => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)))); return (f(r) << 16) | (f(g0) << 8) | f(b); };
    const D = shade(-0.42), DD = shade(-0.6), H = shade(0.22), HH = shade(0.4);
    // 따뜻한 기운: 발밑의 옅은 등불빛
    const glow = new Graphics().ellipse(0, 2, 30, 11).fill({ color: 0xffa040, alpha: 0.16 }).ellipse(0, 2, 19, 7).fill({ color: 0xffc070, alpha: 0.14 });
    // 바닥에 퍼진 자락 (그늘)
    const body = new Graphics();
    body.ellipse(0, 3, 27, 9).fill({ color: 0x000000, alpha: 0.32 });
    body.poly([-25, 2, -21, -6, 21, -6, 25, 2, 14, 8, -14, 8]).fill(D);
    // 둥근 더미: 앉은 사람 위로 내려온 담요 — 왼쪽은 밝고 오른쪽은 그늘
    body.moveTo(-23, 2).bezierCurveTo(-24, -14, -16, -28, -9, -33).bezierCurveTo(-8, -43, -4, -48, 1, -48).bezierCurveTo(7, -48, 11, -43, 10, -34)
      .bezierCurveTo(17, -28, 24, -15, 23, 2).bezierCurveTo(14, 7, -14, 7, -23, 2).fill(color);
    body.moveTo(3, -47).bezierCurveTo(9, -45, 11, -41, 10, -34).bezierCurveTo(17, -28, 24, -15, 23, 2).bezierCurveTo(18, 5, 12, 6, 7, 6).bezierCurveTo(12, -8, 11, -26, 3, -47).fill({ color: D, alpha: 0.75 });
    body.moveTo(-20, -2).bezierCurveTo(-20, -15, -13, -26, -7, -31).bezierCurveTo(-9, -22, -13, -12, -14, 0).fill({ color: H, alpha: 0.55 });
    body.moveTo(-5, -45).bezierCurveTo(-3, -47, 1, -47, 3, -46).bezierCurveTo(0, -43, -3, -41, -5, -45).fill({ color: HH, alpha: 0.5 });
    // 접힌 주름
    for (const [x0, y0, x1, y1, cx, cy] of [[-9, -31, -14, 1, -15, -14], [-2, -36, -4, 5, -6, -15], [6, -33, 8, 5, 10, -14], [12, -26, 17, 2, 17, -12]] as const) body.moveTo(x0, y0).quadraticCurveTo(cx, cy, x1, y1).stroke({ color: DD, width: 1.2, alpha: 0.55 });
    // 모포 가장자리 줄무늬 · 술
    body.moveTo(-22, -3).bezierCurveTo(-12, 2, 12, 2, 22, -3).stroke({ color: HH, width: 1.6, alpha: 0.6 });
    body.moveTo(-23, 1).bezierCurveTo(-12, 6, 12, 6, 23, 1).stroke({ color: DD, width: 1.2, alpha: 0.7 });
    for (let k = -20; k <= 20; k += 4) body.moveTo(k, 4 - Math.abs(k) * 0.08).lineTo(k + 0.6, 7 - Math.abs(k) * 0.08).stroke({ color: D, width: 1, alpha: 0.8 });
    // 담요 틈으로 보이는 어둠 (얼굴 자리)
    body.ellipse(-1, -37, 3.4, 2.4).fill({ color: 0x120c08, alpha: 0.8 });
    c.addChild(glow, body);
    const [x, y] = iso(p.x, p.y);
    c.position.set(x, y + 2); c.zIndex = p.x + p.y + 0.02;
    this.objects.addChild(c);
    this.camp = { c, body, glow, puffs: [], t: 0, puffT: 0.4 };
    p.sprite.visible = false;
    return 'ok';
  }
  /** 숨 쉬듯 들썩임 · 피어오르는 김 · 일렁이는 온기 */
  /** 116차: 담요를 덮고 누운 사람 — 발치부터 어깨까지 덮고, 베개 쪽으로 머리와 머리칼이 보인다. 숨 쉴 때 이불이 들썩이고 Z가 떠오른다 */
  private lieDown(color: number, paper: boolean): { c: Container; body: Graphics; glow: Graphics; puffs: { g: Graphics; t: number; x: number }[]; t: number; puffT: number; lie?: boolean } {
    const p = this.player;
    const shade = (k: number) => { const r = (color >> 16) & 255, g0 = (color >> 8) & 255, b = color & 255, f = (v: number) => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)))); return (f(r) << 16) | (f(g0) << 8) | f(b); };
    const D = shade(-0.38), DD = shade(-0.58), H = shade(0.25);
    const skin = parseInt((SKIN_COLORS[p.look.skin] ?? SKIN_COLORS[0]).slice(1), 16), hair = parseInt((HAIR_COLORS[p.look.hairColor] ?? HAIR_COLORS[0]).slice(1), 16);
    const c = new Container(); c.eventMode = 'none';
    const glow = new Graphics().ellipse(0, 2, 30, 9).fill({ color: 0x000000, alpha: 0.3 }); // 바닥에 진 그늘
    const body = new Graphics();
    // 바닥에 깐 납작한 종이 상자 (노숙 자리)
    body.poly([-31, 3, -2, -11, 31, 3, 2, 17]).fill({ color: 0x8a6a42, alpha: 0.85 }).stroke({ color: 0x5a4228, width: 1, alpha: 0.8 });
    body.poly([-25, 3, -2, -8, 25, 3, 2, 14]).fill({ color: 0xa07c4c, alpha: 0.5 });
    // 머리 (베개 쪽 · 오른쪽 위) — 얼굴은 반쯤 이불에 묻는다
    body.ellipse(16, -9, 5.2, 4.6).fill(skin);
    body.ellipse(17.5, -11.5, 5.6, 3.6).fill(hair);
    body.ellipse(20, -9, 2.6, 3.8).fill(hair);
    body.circle(14.2, -8.2, 0.7).fill({ color: 0x2a1a12, alpha: 0.8 }); // 감은 눈
    // 덮은 이불: 발치(왼쪽 아래)에서 어깨(오른쪽 위)로 — 몸의 굴곡이 드러나게
    body.moveTo(-25, 4).bezierCurveTo(-27, -3, -20, -6, -12, -6).bezierCurveTo(-6, -11, 2, -13, 8, -11).bezierCurveTo(13, -12, 15, -8, 13, -4).bezierCurveTo(15, 0, 13, 5, 8, 7).bezierCurveTo(-2, 10, -16, 10, -25, 4).fill(color);
    body.moveTo(-24, 5).bezierCurveTo(-14, 9, 0, 10, 8, 7).bezierCurveTo(12, 5, 13, 2, 12, -1).bezierCurveTo(8, 3, -8, 5, -24, 5).fill({ color: D, alpha: 0.75 });
    body.moveTo(-19, -4).bezierCurveTo(-12, -8, -3, -11, 6, -11).bezierCurveTo(-2, -8, -10, -5, -19, -4).fill({ color: H, alpha: 0.55 });
    for (const [x0, y0, x1, y1, cx, cy] of [[-14, -5, -10, 7, -14, 1], [-4, -9, 0, 8, -3, 0], [5, -10, 8, 6, 9, -2]] as const) body.moveTo(x0, y0).quadraticCurveTo(cx, cy, x1, y1).stroke({ color: DD, width: 1, alpha: 0.5 });
    if (paper) { // 신문지: 칸 나눈 글줄 · 굵은 제목 띠
      body.rect(-15, -6, 9, 2).fill({ color: 0x2a2a2a, alpha: 0.55 });
      for (let k = 0; k < 9; k++) { const x = -20 + (k % 3) * 9, y = -2 + Math.floor(k / 3) * 3; body.rect(x, y, 6, 0.8).fill({ color: 0x3a3a3a, alpha: 0.45 }); }
      body.rect(2, -8, 6, 4).fill({ color: 0x6a6a6a, alpha: 0.4 });
    } else body.moveTo(9, -11).bezierCurveTo(13, -9, 14, -6, 13, -3).stroke({ color: H, width: 1.4, alpha: 0.7 }); // 이불 깃
    c.addChild(glow, body);
    const [x, y] = iso(p.x, p.y);
    c.position.set(x, y + 1); c.zIndex = p.x + p.y + 0.02;
    this.objects.addChild(c);
    return { c, body, glow, puffs: [], t: 0, puffT: 1.2, lie: true };
  }
  private updateCamp(dt: number) {
    const cp = this.camp; if (!cp) return;
    cp.t += dt;
    this.player.sprite.visible = false;
    if (cp.lie) { // 116차: 누워 자는 숨결 · 떠오르는 Z
      cp.body.scale.set(1, 1 + Math.sin(cp.t * 1.3) * 0.02);
      cp.puffT -= dt;
      if (cp.puffT <= 0 && cp.puffs.length < 3) {
        cp.puffT = 1.4 + Math.random() * 0.8;
        const z = 2.6 + Math.random() * 1.2, g = new Graphics().moveTo(-z, -z).lineTo(z, -z).lineTo(-z, z).lineTo(z, z).stroke({ color: 0xf4eedc, width: 1.3, alpha: 0.9 });
        g.position.set(20, -18); cp.c.addChild(g);
        cp.puffs.push({ g, t: 0, x: 20 });
      }
      for (const q of cp.puffs.slice()) {
        q.t += dt;
        const k = q.t / 2.6;
        q.g.position.set(q.x + q.t * 5 + Math.sin(q.t * 2.2) * 2, -18 - q.t * 11);
        q.g.scale.set(0.8 + k * 0.7); q.g.alpha = Math.max(0, 1 - k);
        if (k >= 1) { q.g.destroy(); cp.puffs.splice(cp.puffs.indexOf(q), 1); }
      }
      return;
    }
    cp.body.scale.set(1 + Math.sin(cp.t * 1.6) * 0.012, 1 + Math.sin(cp.t * 1.6 + 0.4) * 0.025);
    cp.glow.alpha = 0.75 + Math.sin(cp.t * 2.3) * 0.25;
    cp.puffT -= dt;
    if (cp.puffT <= 0 && cp.puffs.length < 6) {
      cp.puffT = 0.55 + Math.random() * 0.5;
      const g = new Graphics().circle(0, 0, 3 + Math.random() * 2).fill({ color: 0xfff4e6, alpha: 0.5 });
      const px = -6 + Math.random() * 10; g.position.set(px, -42); cp.c.addChild(g);
      cp.puffs.push({ g, t: 0, x: px });
    }
    for (const q of cp.puffs.slice()) {
      q.t += dt;
      const k = q.t / 2.2;
      q.g.position.set(q.x + Math.sin(q.t * 2.4 + q.x) * 3, -42 - q.t * 14);
      q.g.scale.set(1 + k * 1.6); q.g.alpha = Math.max(0, 0.55 * (1 - k));
      if (k >= 1) { q.g.destroy(); cp.puffs.splice(cp.puffs.indexOf(q), 1); }
    }
  }
  campStop() {
    if (!this.camp) return;
    this.camp.c.destroy({ children: true }); this.camp = null;
    if (!this.working?.on && !this.dead) this.player.sprite.visible = true;
  }
  get camping() { return !!this.camp; }
  /** 52차: 기원에 답이 달린 시설 — 제단(없으면 직원) 곁에 촛불 하나 */
  lightCandle() {
    const info = this.zone.interior;
    if (!info || this.candle) return;
    const f = info.furn.find((x) => ['altar', 'mihrab', 'lampstand', 'candle', 'counter', 'teller'].includes(x.kind));
    const at = f ? { i: f.i + f.w + 0.3, j: f.j + f.d - 0.3, z: Math.min(f.h, 30) } : info.clerk ? { i: info.clerk.i + 1.2, j: info.clerk.j + 0.6, z: 0 } : null;
    if (!at) return;
    const c = new Container(); c.eventMode = 'none';
    const g = new Graphics();
    g.rect(-2.5, -14, 5, 14).fill(0xfbf6ea); g.rect(-2.5, -14, 5, 2).fill(0xe8e0cc); g.rect(-0.5, -17, 1, 3).fill(0x3a2a1a);
    g.ellipse(0, -21, 2.6, 4.6).fill(0xffd36a); g.ellipse(0, -20, 1.2, 2.4).fill(0xffffff);
    const glow = new Sprite(this.glowTex()); glow.anchor.set(0.5); glow.tint = 0xffc860; glow.blendMode = 'add'; glow.alpha = 0.55; glow.scale.set(0.7); glow.position.set(0, -20);
    c.addChild(glow, g);
    const [x, y] = iso(at.i, at.j);
    c.position.set(x, y - at.z); c.zIndex = at.i + at.j + 0.6;
    this.objects.addChild(c);
    this.candle = { c, glow, t: 0 };
  }
  private candle: { c: Container; glow: Sprite; t: number } | null = null;
  /** 52차: 곁의 영혼 하나가 한마디 (오르멧이 하늘을 지날 때 등) */
  nearbySay(text: string) {
    const p = this.player;
    const w = this.walkers.filter((x) => !x.isPlayer && (x.kind === 'soul' || x.kind === 'passer' || x.kind === 'vendor') && x.down <= 0 && !x.bubble).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
    if (w && Math.hypot(w.x - p.x, w.y - p.y) < 12) this.bubble(w, text);
  }
  /** 52차 휴대전화: 그 사람이 곁에 있나 (전화할 필요가 없다) */
  nearKind(kind: 'noeul' | 'yellowwing', r: number) {
    const w = this.walkers.find((x) => x.kind === kind);
    return !!w && Math.hypot(w.x - this.player.x, w.y - this.player.y) < r;
  }
  /** 52차: 전화는 안 받지만 곁으로 내려앉는 노을 */
  noeulCome(): boolean {
    if (this.realm !== 'heaven' || this.zone.interior) return false;
    const n = this.noeulNear(2);
    if (!n) return false;
    n.wait = 4; const b = t().noeulPhoneBub; this.bubble(n, b[Math.floor(Math.random() * b.length)]);
    return true;
  }
  /** 53차: 황색날개가 징벌(쓰레기장 청소)로 하루 자리를 비운다 */
  private ywAwayFlag = false;
  setYwAway(on: boolean) {
    this.ywAwayFlag = on;
    if (on && this.zone.interior?.kind !== 'cloudisle') for (const w of this.walkers.filter((x) => x.kind === 'yellowwing')) this.removeWalker(w);
  }
  ywCome(): boolean {
    if (this.realm !== 'heaven' || this.zone.interior || this.ywAwayFlag) return false;
    const p = this.player;
    let yw = this.walkers.find((w) => w.kind === 'yellowwing');
    const s0 = this.nearestWalkable(Math.floor(p.x + 1.5), Math.floor(p.y + 1));
    if (!s0) return false;
    if (!yw) yw = this.makeYellowWing(s0[0], s0[1]);
    else if (Math.hypot(yw.x - p.x, yw.y - p.y) > 3) { yw.x = s0[0] + 0.5; yw.y = s0[1] + 0.5; }
    yw.path = []; yw.dir = dirFromTile(p.x - yw.x, p.y - yw.y, yw.dir);
    p.dir = dirFromTile(yw.x - p.x, yw.y - p.y, p.dir);
    for (let k = 0; k < 14; k++) { const a = Math.random() * Math.PI * 2, v = 20 + Math.random() * 40; const [sx, sy] = iso(yw.x, yw.y); this.sparks.push({ x: sx, y: sy - 30, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.4, t: 0.5 + Math.random() * 0.3, col: 0xf2d24a }); }
    return true;
  }
  private ywFollow = false;
  setYwFollow(on: boolean) {
    this.ywFollow = on && this.realm === 'heaven' && !this.zone.interior && !this.ywAwayFlag;
    if (!this.ywFollow) return;
    if (!this.walkers.some((w) => w.kind === 'yellowwing')) {
      const s = randomWalkTileNear(this.zone, Math.floor(this.player.x), Math.floor(this.player.y), 3, ['walk', 'lot', 'cross', 'park', 'soi']) ?? [Math.floor(this.player.x), Math.floor(this.player.y)];
      this.makeYellowWing(s[0], s[1]);
    }
  }
  private thinkYellowWing(w: Walker, moving: boolean, dt: number) {
    const p = this.player;
    const d = Math.hypot(p.x - w.x, p.y - w.y);
    w.farT = d > 16 ? (w.farT ?? 0) + dt : 0;
    // 43차: 천국에 올 때마다 잘 따라다닌다 — 멀어지면 서둘러 쫓고, 아주 멀면 노란 날개로 날아와 곁에 내린다 (예전엔 6초 만에 놓쳤다)
    if (w.farT > 3) {
      const s0 = this.nearestWalkable(Math.floor(p.x + 1.5), Math.floor(p.y + 1.5));
      if (s0) { w.x = s0[0] + 0.5; w.y = s0[1] + 0.5; w.path = []; w.farT = 0; w.dir = dirFromTile(p.x - w.x, p.y - w.y, w.dir); if (!w.bubble) this.bubble(w, t().ywCatchUp[Math.floor(Math.random() * t().ywCatchUp.length)]); return; }
    }
    if (w.farT > 60) {
      // 놓쳤다: 그 자리에 멈춰 숨을 고른다 (다시 말을 걸면 또 따라온다)
      this.ywFollow = false;
      w.farT = 0;
      w.path = [];
      w.home = [Math.floor(w.x), Math.floor(w.y)];
      this.bubble(w, t().ywLostLine);
      this.hooks.ywLost();
      return;
    }
    w.speed = d > 6 ? 2.4 : 1.6;
    w.repathT -= dt;
    if (d > 2.6 && (w.repathT <= 0 || !moving)) {
      w.repathT = 0.6;
      const path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), Math.floor(p.x), Math.floor(p.y));
      if (path) w.path = path.slice(0, Math.max(1, path.length - 2));
    }
    // 90차: 내 몸에 겹쳐 서지 않는다 (날개가 캐릭터를 덮던 것) — 너무 붙으면 한 걸음 물러선다
    if (!moving && d < 1.15 && !p.path.length) {
      const ux = (w.x - p.x) / (d || 1), uy = (w.y - p.y) / (d || 1);
      for (const [ax, ay] of [[ux, uy], [uy, -ux], [-uy, ux], [-ux, -uy]] as const) {
        const ti = Math.floor(p.x + ax * 1.7 + (d ? 0 : 1)), tj = Math.floor(p.y + ay * 1.7);
        if (walkable(this.zone, ti, tj) && !(ti === Math.floor(p.x) && tj === Math.floor(p.y))) { w.path = [[ti, tj]]; break; }
      }
    }
    if (!moving && d < 3) w.dir = dirFromTile(p.x - w.x, p.y - w.y, w.dir);
    if (!w.bubble && Math.random() < dt * 0.035) { const L = t(); this.bubble(w, L.ywGuideLines[Math.floor(Math.random() * L.ywGuideLines.length)]); }
  }
  /** 천국 사람들 차림: 넷에 하나쯤은 수영복 (여자는 원피스 수영복, 남자는 웃통 벗고 반바지) */
  private swimLook(sex: 'm' | 'f'): Look {
    const r = (n: number) => Math.floor(Math.random() * n);
    const pick = <T,>(a: T[]) => a[r(a.length)];
    const skin = pick(['#f2d2bc', '#e8c4a0', '#d8a882', '#a8744e', '#f0d2b2']);
    const sw = pick(['#e83a5a', '#2a8ad8', '#f2c83a', '#1ab0a0', '#f27a3a', '#a85ad8', '#ffffff', '#1e1e22']);
    return sex === 'f'
      ? { sex, build: r(2), skin: 0, hair: r(6), hairColor: r(3), top: 0, bottom: 0, cols: { 1: skin, 3: sw, 4: skin, 5: skin } } // 래시가드 수영복 · 맨다리 · 맨발
      : { sex, build: r(3), skin: 0, hair: r(6), hairColor: r(3), top: 0, bottom: 0, cols: { 1: skin, 3: skin, 4: sw, 5: skin } }; // 웃통 벗고 수영 바지 · 맨발
  }
  /**
   * 21차 천국의 거리: 나를 따라오는 이성(구애하는 이)과 음식을 권하는 요리사, 수영복 차림, 길가 침대에서 자는 사람들,
   * 가게 앞에서 먹을 것을 파는 천사(먹어도 아무 효과 없다), 종교시설 앞에서 행사에 오라고 외치며 행인을 때리는 천사, 도시 끝의 택시 천사
   */
  private setupHeavenLife() {
    const e = this.zone.edges;
    const p = this.player;
    const inside = (i: number, j: number) => !e || (i >= e.i0 && i < e.i1 && j >= e.j0 && j < e.j1);
    const mySex = (p.look?.sex ?? 'm') === 'f' ? 'm' : 'f';
    const folk = (kind: 'admire' | 'chef') => {
      const s = randomWalkTileNear(this.zone, Math.floor(p.x), Math.floor(p.y), 22, ['walk', 'cross', 'park', 'lot']);
      if (!s) return;
      const r = (n: number) => Math.floor(Math.random() * n);
      const look: Look = kind === 'chef'
        ? { sex: Math.random() < 0.5 ? 'm' : 'f', build: 1 + r(2), skin: r(3), hair: r(6), hairColor: r(3), top: 0, bottom: 0, cols: { 3: '#fbfaf6', 4: '#2a2a2e', 5: '#1a1a1e' } } // 흰 조리복 · 검은 바지
        : Math.random() < 0.4 ? this.swimLook(mySex) : { ...this.npcLook('passer'), sex: mySex };
      const w = this.makeWalker(look, s[0], s[1], 'passer');
      w.tail = { kind, t: 0, cool: 4 + Math.random() * 20, rep: 0 };
      w.speed = 1.1;
      this.walkers.push(w);
    };
    for (let n = 0; n < 3; n++) folk('admire');
    for (let n = 0; n < 2; n++) folk('chef');
    // 35차 아큐버스: 천국 1층에만 산다. 내가 좋아할 얼굴의 이성
    // 37차: 사용자 컨셉 그림대로 — 은빛 긴 머리 · 머리 위 금빛 고리 · 금실 무늬 흰 드레스와 별 브로치(남자는 금 영대를 건 흰 긴 옷) · 작은 흰 깃털 날개
    // 43차: 천국에 올 때마다 아큐버스 하나는 내 곁에 나타나 계속 따라다닌다 (혼자 있고 싶다고 하면 물러난다)
    if (this.zone.heavenGen) for (let n = 0; n < 4; n++) {
      const s = n === 0 ? (randomWalkTileNear(this.zone, Math.floor(p.x), Math.floor(p.y), 4, ['walk', 'park', 'lot']) ?? randomWalkTileNear(this.zone, Math.floor(p.x), Math.floor(p.y), 26, ['walk', 'park', 'lot'])) : randomWalkTileNear(this.zone, Math.floor(p.x), Math.floor(p.y), 26, ['walk', 'park', 'lot']);
      if (!s) continue;
      const r = (k: number) => Math.floor(Math.random() * k);
      const pick = <T,>(a: T[]) => a[r(a.length)];
      const look: Look = { sex: mySex, build: 1, skin: r(3), hair: 3, hairColor: 0, top: 0, bottom: 0, outfit: 'accubus', cols: { 2: pick(['#e8e6ee', '#dcdce8', '#efe8d6', '#e4dcef']), 3: pick(['#f8f4ec', '#f7eef0', '#eef2f8']), 4: '#fbf8f2', 5: '#e8dcc0', 6: pick(['#7ab8e8', '#e8c860', '#b08ae8']), 12: '#ffd65a', 14: '#e0b450' } };
      const w = this.makeWalker(look, s[0], s[1], 'passer');
      w.tail = n === 0 ? { kind: 'accubus', t: 1e9, cool: 0, rep: 1, stay: true } : { kind: 'accubus', t: 0, cool: 3 + Math.random() * 10, rep: 0 };
      w.speed = 1.25;
      this.giveWings(w, 0xfbf8f2);
      w.wingK = 0.8; // 천사보다 작은 날개
      this.walkers.push(w);
    }
    // 길가 침대와 편히 자는 사람들 (구역마다 같은 자리)
    // 37차: 침대마다 꼭 한 사람, 매트리스 한가운데 — 침대끼리 붙지 않게 둘레 한 칸을 비우고, 침대 칸은 막아 지나가던 이가 올라서지 않게
    const hsh = (a: number) => { const v = Math.sin(a * 91.7 + this.zone.W * 3.1) * 43758.5; return v - Math.floor(v); };
    const zb = this.zone as Zone & { heavenBeds?: [number, number, number][] };
    if (!zb.heavenBeds) {
      const list: [number, number, number][] = [];
      const taken = new Set<number>();
      const key = (i: number, j: number) => j * this.zone.W + i;
      for (let n = 0; n < 1400 && list.length < (this.zone.heavenGen ? 28 : 12); n++) { // 35차: 천국 1층은 곳곳에 침대
        const i = Math.floor((e ? e.i0 : 0) + hsh(n) * ((e ? e.i1 - e.i0 : this.zone.W) - 2)), j = Math.floor((e ? e.j0 : 0) + hsh(n + 777) * ((e ? e.j1 - e.j0 : this.zone.H) - 2));
        const tt = tileAt(this.zone, i, j);
        if (!inside(i, j) || !['walk', 'park', 'lot'].includes(tt) || !walkable(this.zone, i, j) || !walkable(this.zone, i + 1, j) || !walkable(this.zone, i, j + 1) || !walkable(this.zone, i + 1, j + 1)) continue;
        let clash = false;
        for (let a2 = -1; a2 <= 2 && !clash; a2++) for (let c2 = -1; c2 <= 1; c2++) if (taken.has(key(i + a2, j + c2))) { clash = true; break; }
        if (clash) continue;
        for (let a2 = -1; a2 <= 2; a2++) for (let c2 = -1; c2 <= 1; c2++) taken.add(key(i + a2, j + c2));
        list.push([i, j, n]);
      }
      // 침대 두 칸은 걸어 들어가지 못한다 (구역 그림은 한 번 만들어 계속 쓰니 한 번만)
      for (const [i, j] of list) for (const ii of [i, i + 1]) this.zone.blocked[j * this.zone.W + ii] = 1;
      zb.heavenBeds = list;
    }
    // 50차: 잠든 사람은 침대 그림에 그린다 — 베개에 머리, 몸의 굴곡을 따라 덮은 이불 (옆으로 · 바로 · 둘이 함께). 말을 거는 사람은 그 자리에 보이지 않게 둔다
    for (const [i, j, n] of zb.heavenBeds) {
      const two = n % 3 === 1; // 고를 때 이미 (i, j+1) · (i+1, j+1)이 비어 있었다
      if (two) for (const ii of [i, i + 1]) this.zone.blocked[(j + 1) * this.zone.W + ii] = 1;
      const people: { look: Look; side: boolean; flip?: boolean }[] = [];
      for (let m = 0; m < (two ? 2 : 1); m++) {
        const look = Math.random() < 0.3 ? this.swimLook(m === 1 && two ? (people[0].look.sex === 'm' ? 'f' : 'm') : Math.random() < 0.5 ? 'm' : 'f') : this.npcLook('passer');
        people.push({ look, side: two ? true : (n * 7 + m) % 3 !== 0, flip: two ? m === 0 : (n % 2 === 0) });
      }
      const sp = new Sprite(sleepBedTexture(n, people.map((p) => ({ skin: SKIN_COLORS[p.look.skin] ?? SKIN_COLORS[0], hair: HAIR_COLORS[p.look.hairColor] ?? HAIR_COLORS[0], long: ['long', 'bob', 'ponytail'].includes(HAIR_STYLES[p.look.hair] ?? '') || p.look.sex === 'f', side: p.side, flip: p.flip }))));
      const an = SLEEP_ANCHOR(two);
      sp.anchor.set(an[0], an[1]);
      const [x, y] = iso(i, j);
      sp.position.set(Math.round(x), Math.round(y));
      sp.zIndex = i + j + (two ? 2.2 : 1.2);
      this.objects.addChild(sp);
      people.forEach((p, m) => {
        const sl = this.makeWalker(p.look, i, j, 'sleeper');
        sl.still = 'lie'; sl.speed = 0; sl.wait = 1e9; sl.dir = 'se'; sl.cloak = true;
        sl.x = i + 0.45; sl.y = j + 0.5 + m;
        this.walkers.push(sl);
      });
    }
    // 가게 앞 천사 (먹을 것을 판다) · 종교시설 앞 천사 (행사에 오라고 외친다)
    let nv = 0, np = 0;
    for (let k = 0; k < this.zone.buildings.length; k++) {
      const b = this.zone.buildings[k];
      if (!canEnter(b)) continue;
      const rk = roomKindOf(b);
      const food = ['food', 'cafe', 'mart'].includes(rk), faith = ['temple', 'church', 'mosque', 'gurdwara'].includes(rk);
      if ((!food || nv >= 14) && (!faith || np >= 8)) continue;
      const f = this.frontOf(b);
      if (!f || !inside(f[0], f[1])) continue;
      const spots = ([[1, 0], [-1, 0], [0, 1], [1, 1]] as const).map(([a, c]) => [f[0] + a, f[1] + c] as [number, number]).filter(([a, c]) => walkable(this.zone, a, c));
      for (let n = 0; n < (faith ? 2 : 1) && n < spots.length; n++) {
        const a = this.makeWalker(this.npcLook('angel'), spots[n][0], spots[n][1], faith ? 'angel' : 'vendor', faith ? 'sword' : null);
        this.giveWings(a, 0xf8f4ea);
        a.speed = 0; a.wait = 1e9; a.dir = 'se'; a.maxHp = a.hp = 900;
        if (faith) { a.preach = k; np++; } else { a.vend = 'heaven'; a.shopK = k; nv++; }
        this.walkers.push(a);
      }
    }
    // 53차 택시 천사 정류장 넷: 큰 날개의 기사 천사가 표지 곁에 서서 기다린다
    if (this.zone.heavenGen) TAXI_STOPS.forEach((st, n) => {
      const at = walkable(this.zone, st.i, st.j) ? [st.i, st.j] : this.nearestWalkable(st.i, st.j);
      if (!at) return;
      const al = this.npcLook('angel'), sex = n % 2 ? 'f' : 'm';
      const tw = this.makeWalker({ ...al, sex, cols: { ...al.cols, 3: '#34445e', 4: '#2a3448', 5: '#1a1e28', 14: '#c8ccd2', 2: sex === 'f' ? '#e8d8a8' : '#3a2a1e' } }, at[0], at[1], 'angel');
      this.giveWings(tw, 0xfffaf0); tw.wingK = 2.6; tw.size = 1.16;
      tw.taxi = true; tw.taxiStop = n; tw.speed = 0; tw.wait = 1e9; tw.dir = 'sw'; tw.maxHp = tw.hp = 900;
      this.walkers.push(tw);
    });
    // 52차 후속: 천사가 끄는 흰 수레 다섯 — 손잡이 쪽에 천사가 서서 지나가는 사람을 부른다
    for (const pr of this.zone.props) {
      if ((pr.kind as string) !== 'hcart') continue;
      const o = pr.o ?? 0, order = ((o & 1) ? [[0, 1], [1, 0], [-1, 0], [0, -1]] : [[1, 0], [0, 1], [-1, 0], [0, -1]]) as [number, number][];
      const spot = order.map(([a, c]) => [pr.i + a, pr.j + c] as [number, number]).find(([a, c]) => walkable(this.zone, a, c));
      if (!spot) continue;
      const a = this.makeWalker(this.npcLook('angel'), spot[0], spot[1], 'vendor');
      this.giveWings(a, 0xf8f4ea);
      a.speed = 0; a.wait = 1e9; a.dir = dirFromTile(pr.i - spot[0], pr.j - spot[1], 'sw'); a.maxHp = a.hp = 900;
      a.vend = 'heaven'; a.cart = HCART_KINDS[(o >> 1) % 3];
      this.walkers.push(a);
    }
    // 도시 끝(이웃 구역이 없는 쪽)의 택시 천사: 아주 큰 날개, 남녀 기사
    if (e) for (const [side, id] of [['w', e.w], ['e', e.e]] as const) {
      if (id) continue;
      const i0 = side === 'w' ? e.i0 + 5 : e.i1 - 6;
      for (const [k, sex] of [[0, 'm'], [1, 'f']] as const) {
        let at: [number, number] | null = null;
        for (let dj = 8; dj < 30 && !at; dj++) { const j = e.c + (k ? -dj : dj); if (walkable(this.zone, i0, j)) at = [i0, j]; }
        if (!at) continue;
        const al = this.npcLook('angel');
        const tw = this.makeWalker({ ...al, sex, cols: { ...al.cols, 3: '#34445e', 4: '#2a3448', 5: '#1a1e28', 14: '#c8ccd2', 2: sex === 'f' ? '#e8d8a8' : '#3a2a1e' } }, at[0], at[1], 'angel'); // 남색 튜닉 · 은빛 갑 (택시 기사)
        this.giveWings(tw, 0xfffaf0);
        tw.wingK = 2.6;
        tw.size = 1.16;
        tw.taxi = true; tw.speed = 0; tw.wait = 1e9; tw.dir = side === 'w' ? 'se' : 'sw'; tw.maxHp = tw.hp = 900;
        this.walkers.push(tw);
      }
    }
  }
  /** 22차 서큐버스 → 37차: 뿔은 몸에 함께 구웠다. 등에는 뼈와 발톱이 선 박쥐 날개, 허리 뒤로는 스페이드 꼬리 (층마다 빛깔이 다르다) */
  private dressSuccubus(w: Walker, floor: number) {
    const [mem, bone, tail, tip] = SUCC_WING[floor] ?? SUCC_WING[1];
    const s = new Sprite(succWingTexture(mem, bone));
    s.anchor.set(0.5, 0.62);
    s.scale.set(0.5);
    this.objects.addChild(s);
    w.wings = s;
    w.wingK = 0.74; // 몸에 맞춘 크기 (컨셉: 어깨 너비의 두어 배)
    const tl = new Sprite(spadeTailTexture(tail, tip));
    tl.anchor.set(SPADE_ANCHOR[0], SPADE_ANCHOR[1]);
    tl.scale.set(0.5);
    this.objects.addChild(tl);
    w.devTail = tl;
    w.tailY = 25; // 드레스 허리 뒤에서 나와 옆으로 늘어진다
  }
  /** 따라오는 이(구애·요리사): 눈에 띄면 다가와 얼마쯤 곁을 따라다니며 말을 걸다 떠난다 */
  private thinkTail(w: Walker, moving: boolean, dt: number) {
    const tl = w.tail!;
    const p = this.player;
    const d = Math.hypot(p.x - w.x, p.y - w.y);
    const L = t();
    const am = this.accMode;
    if (tl.kind === 'accubus' && am === 'alone' && (tl.t <= 0 || tl.stay)) { if (tl.stay) { tl.stay = false; tl.t = 0; tl.cool = 60; } return false; } // 혼자 있고 싶다고 했다 — 다가오지 않는다 (부르면 온다)
    // 43차: 곁의 아큐버스는 놓치지 않는다 — 멀어지면 서둘러 쫓아오고, 아주 멀면 날개로 날아와 곁에 내린다
    if (tl.stay) {
      w.speed = d > 8 ? 2.8 : 1.25;
      if (d > 30 && !this.dead) { const s0 = this.nearestWalkable(Math.floor(p.x - 1.5), Math.floor(p.y + 1.5)); if (s0) { w.x = s0[0] + 0.5; w.y = s0[1] + 0.5; w.path = []; } }
    }
    const lines = tl.kind === 'chef' ? L.chefLines : tl.kind === 'accubus' ? L.accLines[am === 'lover' ? 1 : am === 'friend' ? 2 : am === 'family' ? 3 : 0] : (p.look?.sex === 'f' ? L.admireToF : L.admireToM);
    if (tl.t > 0) {
      tl.t -= dt;
      w.repathT -= dt;
      if (d > 2.2 && (w.repathT <= 0 || !moving)) { w.repathT = 0.7; const path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), Math.floor(p.x), Math.floor(p.y)); if (path) w.path = path.slice(0, Math.max(1, path.length - 2)); }
      if (!moving && d < 3) w.dir = dirFromTile(p.x - w.x, p.y - w.y, w.dir);
      if (!w.bubble && Math.random() < dt * 0.22) { const pool = tl.kind === 'accubus' && Math.random() < 0.4 ? L.accMuse : lines; this.bubble(w, pool[Math.floor(Math.random() * pool.length)]); } // 50차: 아큐버스 혼잣말
      if (tl.kind === 'accubus' && am && am !== 'alone' && d <= 18) tl.t = Math.max(tl.t, 4); // 정한 사이면 곁을 떠나지 않는다
      if (tl.stay) { if (tl.t < 1e6) tl.t = 1e9; return true; }
      // 43차: 이성(구애하는 이)은 내가 떠나면(12칸 넘게 멀어지면) 아쉬워하며 처음 있던 자리로 돌아간다
      if (tl.t <= 0 || d > (tl.kind === 'admire' ? 12 : 18)) {
        this.bubble(w, (tl.kind === 'chef' ? L.chefBye : tl.kind === 'accubus' ? L.accBye : L.admireBye)[Math.floor(Math.random() * 3)]);
        tl.t = 0;
        tl.cool = tl.kind === 'admire' ? 25 + Math.random() * 30 : 70 + Math.random() * 80;
        const away = tl.kind === 'admire' ? w.home : randomWalkTileNear(this.zone, Math.floor(w.x), Math.floor(w.y), 14, ['walk', 'cross', 'park']);
        if (away) { const path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), away[0], away[1]); if (path) w.path = path; }
      }
      return true;
    }
    tl.cool -= dt;
    // 이성은 내가 곁에 가야(6칸 안) 따라붙는다 — 요리사·아큐버스는 예전처럼 먼저 다가온다
    if (tl.cool <= 0 && d < (tl.kind === 'admire' ? 6 : 11) && !this.dead) { tl.t = tl.kind === 'admire' ? 60 + Math.random() * 60 : 18 + Math.random() * 24; tl.rep++; this.bubble(w, lines[Math.floor(Math.random() * lines.length)]); return true; }
    if (tl.kind === 'admire' && !moving && Math.hypot(w.x - w.home[0] - 0.5, w.y - w.home[1] - 0.5) > 1.5 && Math.random() < dt * 0.5) { const path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), w.home[0], w.home[1]); if (path) w.path = path; return true; }
    if (tl.kind === 'admire') return !moving; // 제자리에서 기다린다 (아무 데나 돌아다니지 않는다)
    return false;
  }
  /** 종교시설 앞 천사: 행사에 오라고 외치며 가까운 행인을 가끔 때린다 (행인도 가끔 되받아친다 · 아무도 죽지 않는다 · 나는 건드리지 않는다) */
  private thinkPreacher(w: Walker, dt: number) {
    const L = t();
    const p = this.player;
    if (Math.hypot(p.x - w.x, p.y - w.y) < 10 && !w.bubble && Math.random() < dt * 0.14) this.bubble(w, L.preachCalls[Math.floor(Math.random() * L.preachCalls.length)]);
    w.atkT -= dt;
    if (w.atkT > 0) return;
    w.atkT = 5 + Math.random() * 6;
    let tg: Walker | null = null, bd = 5;
    for (const o of this.walkers) if (o.kind === 'passer' && !o.tail && o.down <= 0) { const d = Math.hypot(o.x - w.x, o.y - w.y); if (d < bd) { bd = d; tg = o; } }
    if (!tg) return;
    w.dir = dirFromTile(tg.x - w.x, tg.y - w.y, w.dir, true, 0.03);
    this.startAttack(w, tg, rand(4, 9));
    this.bubble(w, L.preachHit[Math.floor(Math.random() * L.preachHit.length)]);
    const victim = tg;
    // 맞은 행인도 가끔 되받아친다 (천사는 맞고도 꿈쩍 않는다)
    if (Math.random() < 0.35) setTimeout(() => { if (victim.down <= 0 && !victim.sprite.destroyed && !w.sprite.destroyed && !this.root.destroyed) { victim.flee = 0; victim.dir = dirFromTile(w.x - victim.x, w.y - victim.y, victim.dir); this.startAttack(victim, w, rand(2, 5)); this.bubble(victim, t().preachBack[Math.floor(Math.random() * 3)]); } }, 900);
  }
  /** 20차: 천국 구역의 가장자리 — 걷는 범위 밖은 하늘, 경계에 구름 벽 (구름 위에 뜬 도시) */
  private setupHeavenEdge() {
    const e = this.zone.edges;
    if (!e && this.zone.heavenGen) {
      // 35차: 구름섬 둘레는 하늘 — 하늘 그림만 깐다 (가장자리 구름은 바닥 그림에 있다)
      const sky = new Sprite(terraceSkyTexture());
      sky.width = this.app.screen.width; sky.height = this.app.screen.height;
      (sky as Sprite & { bg?: boolean }).bg = true;
      this.root.addChildAt(sky, 0);
      this.terraceSky = sky;
      return;
    }
    if (!e) return;
    const sky = new Sprite(terraceSkyTexture());
    sky.width = this.app.screen.width; sky.height = this.app.screen.height;
    this.root.addChildAt(sky, 0);
    this.terraceSky = sky;
    const ct = cloudTexture();
    const put = (i: number, j: number, k: number) => {
      const c = new Sprite(ct);
      c.anchor.set(0.5, 0.6);
      const [x, y] = iso(i, j);
      c.position.set(x + ((k * 37) % 21) - 10, y + ((k * 53) % 13) - 6);
      c.scale.set(0.9 + ((k * 7) % 5) * 0.12);
      c.alpha = 0.95;
      c.zIndex = i + j + 0.5; // 걷는 범위 바로 바깥 — 안쪽 사람·건물을 가리지 않게 보통 순서로
      this.objects.addChild(c);
    };
    let k = 0;
    for (let i = e.i0 - 3; i <= e.i1 + 3; i += 2) { put(i, e.j0 - 1.2, k++); put(i, e.j1 + 1.2, k++); }
    for (let j = e.j0; j <= e.j1; j += 2) { put(e.i0 - 1.2, j, k++); put(e.i1 + 1.2, j, k++); }
  }
  /**
   * 22차: 도시 끝 — 지도 바깥의 검은 바탕 대신 도시를 덮은 뿌연 스모그. 바탕색을 스모그 빛으로 하고,
   * 지도 가장자리를 따라 회색 연무 덩어리를 겹쳐 경계를 흐린다 (밤에는 화면 전체의 밤빛이 함께 덮는다)
   */
  private hazeOn = false;
  private setupCityHaze() {
    const z = this.zone;
    this.hazeOn = true;
    // 바탕 전체 대신 이 세계 뒤에만 스모그 판을 깐다 (가게·방 장면의 어두운 바탕은 그대로)
    const bg = new Sprite(Texture.WHITE);
    bg.tint = 0xaaa59a;
    bg.width = this.app.screen.width; bg.height = this.app.screen.height;
    this.root.addChildAt(bg, 0);
    this.terraceSky = bg;
    const ct = cloudTexture();
    const put = (i: number, j: number, k: number) => {
      const c = new Sprite(ct);
      c.anchor.set(0.5, 0.6);
      const [x, y] = iso(i, j);
      c.position.set(x + ((k * 37) % 23) - 11, y + ((k * 53) % 15) - 7);
      c.scale.set(1.5 + ((k * 7) % 5) * 0.18);
      c.tint = 0xa8a398;
      c.alpha = 0.92;
      c.zIndex = i + j + 0.5;
      c.eventMode = 'none';
      this.objects.addChild(c);
      const w = c.width, h = c.height;
      this.cullAdd(c, c.x - w / 2, c.y - h * 0.6, c.x + w / 2, c.y + h * 0.4);
    };
    if (z.beyond) return; // 32차: 지도 밖까지 도시를 그리니 가장자리 연무 벽은 걷는다 (바탕 스모그빛은 아직 안 그린 곳 몫)
    let k = 0;
    for (let i = -2; i <= z.W + 2; i += 3) { put(i, -0.8, k++); put(i, z.H + 0.8, k++); }
    for (let j = 0; j <= z.H; j += 3) { put(-0.8, j, k++); put(z.W + 0.8, j, k++); }
  }
  /** 천국에서 걷는 범위 밖(구름 아래)은 그리지 않는다 */
  private heavenOut(i: number, j: number, w = 1, d = 1) {
    const e = this.zone.edges;
    return this.realm === 'heaven' && !!e && !this.zone.interior && (i + w <= e.i0 || i >= e.i1 || j + d <= e.j0 || j >= e.j1);
  }
  // ── 20차: 천국의 지옥문 — 가끔 1~13층의 악마들이 쏟아져 나오고, 천사들이 맞서 싸운다 ──
  private portal: { i: number; j: number; spr: Sprite; f: number; t: number } | null = null;
  private invadeT = 0;
  private setupPortal() {
    const e = this.zone.edges;
    if (!e && !this.zone.heavenGen) return; // 92차: 새 천국 섬(heavenGen)에는 edges가 없어 문이 아예 안 섰다 — 섬 남서쪽 구석에 세운다
    // 대로 동쪽 끝, 구름과 맞닿은 가장자리
    let at: [number, number] | null = null;
    // 21차: 문(240×330px)이 건물에 가리지 않는 빈 자리 — 문 앞쪽(화면 아래) 띠에 건물이 없는 칸을 고른다.
    // 대로 가운데의 구역 끝 표지와는 떨어지고(남북 6칸 이상), 구름 가장자리에 가까울수록 좋다
    const blocked = (i: number, j: number) => !this.heavenOut(i, j) && !walkable(this.zone, i, j) && !['water', 'void'].includes(tileAt(this.zone, i, j));
    let best = 1e9;
    const cands: [number, number, number][] = []; // [i, j, 덤 점수]
    if (e) { for (let di = 4; di < 46; di++) for (let dj = -32; dj <= 32; dj++) if (Math.abs(dj) >= 6) cands.push([e.i1 - di, e.c + dj, di * 0.6 + Math.abs(Math.abs(dj) - 12) * 0.4]); }
    else { // 남서쪽 구석의 잔디밭: 둘레 5×5가 모두 걸을 수 있는 땅(악마가 쏟아질 자리) · 구석(34, H−22)에 가까울수록
      const ci = 34, cj = this.zone.H - 22, open5 = (i: number, j: number) => { for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (!walkable(this.zone, i + a, j + b)) return false; return true; };
      for (let i = 26; i <= 64; i++) for (let j = this.zone.H - 40; j <= this.zone.H - 8; j++) if (open5(i, j)) cands.push([i, j, Math.hypot(i - ci, j - cj) * 0.5]);
    }
    for (const [i, j, extra] of cands) {
      {
        if (this.heavenOut(i, j) || !walkable(this.zone, i, j) || !walkable(this.zone, i - 1, j) || !walkable(this.zone, i, j + 1) || !walkable(this.zone, i - 1, j + 1)) continue;
        let n = 0;
        const d0 = i - j, s0 = i + j;
        for (let s = s0 + 1; s <= s0 + 14; s++) for (let d = d0 - 5; d <= d0 + 5; d++) { if ((s + d) & 1) continue; if (blocked((s + d) / 2, (s - d) / 2)) n++; }
        // 문 뒤(위로 솟은 부분)에 붙은 높은 건물도 조금 덜어 본다
        for (let s = s0 - 3; s <= s0; s++) for (let d = d0 - 2; d <= d0 + 2; d++) { if ((s + d) & 1) continue; if (blocked((s + d) / 2, (s - d) / 2)) n += 0.3; }
        const score = n * 100 + extra;
        if (score < best) { best = score; at = [i, j]; }
      }
    }
    if (!at) return;
    const spr = new Sprite(hellPortalTexture(0));
    spr.anchor.set(0.5, 0.96);
    const [x, y] = iso(at[0] + 0.5, at[1] + 0.5);
    spr.position.set(Math.round(x), Math.round(y));
    spr.zIndex = at[0] + at[1] + 0.5;
    this.objects.addChild(spr);
    this.addTall(spr, x - 120, y - 317, x + 120, y + 13); // 뒤로 들어가면 옅어진다
    this.portal = { i: at[0], j: at[1], spr, f: 0, t: 0 };
    // 92차: 문 위 이름표 · 문지기 천사 둘 (문 앞을 천천히 돈다 — 멀리 있어도 내 곁으로 옮겨지지 않게 patrol)
    const L = t();
    const tag = new Text({ text: L.hellGateTag, style: { fontFamily: 'system-ui, sans-serif', fontSize: 14, fontWeight: '800', fill: '#ffd2b8', stroke: { color: '#3a0e0a', width: 4, join: 'round' } } });
    tag.anchor.set(0.5, 1); tag.position.set(Math.round(x), Math.round(y) - 322); tag.zIndex = 1e7 - 1;
    this.objects.addChild(tag);
    for (const [di, dj, dir] of [[-3, 2, 'ne'], [3, 2, 'nw']] as [number, number, Dir][]) {
      const sp = randomWalkTileNear(this.zone, at[0] + di, at[1] + dj, 3, ['walk', 'cross', 'lot', 'park', 'soi']);
      if (!sp) continue;
      const a = this.makeWalker(this.npcLook('angel'), sp[0], sp[1], 'angel', 'sword');
      a.dir = dir; a.title = L.gateTitle; a.mut = 'hgate'; a.speed = 0.6; a.wait = 2 + Math.random() * 3; a.gateWarden = true;
      a.patrol = [at[0] - 5, at[1] - 3, at[0] + 5, at[1] + 4];
      this.walkers.push(a);
    }
    this.invading = invadeState().on; this.invWarned = false;
    if (this.invading) { this.invWaves = [0, 25, 25]; this.hooks.notice(L.invasion); } // 열려 있는 동안 들어왔다
  }
  private invading = false;
  private invWarned = false;
  private invWaves: number[] = [];
  private invCloseT = -1;
  private updatePortal(dt: number) {
    const pt = this.portal!;
    pt.t += dt;
    const open = this.invading || this.invWaves.length > 0;
    const f = Math.floor(pt.t * (open ? 6 : 1.5)) % 3; // 닫혀 있을 땐 느리게 숨 쉬듯
    if (f !== pt.f) { pt.f = f; pt.spr.texture = hellPortalTexture(f); }
    pt.spr.tint = open ? 0xffffff : 0x76687e; // 닫혀 있을 땐 어둡게 식어 있다
    pt.spr.scale.set(open ? 1 + Math.sin(pt.t * 4) * 0.02 : 1);
    // 물결: 열린 뒤 0 · 25 · 50초
    if (this.invWaves.length) { this.invWaves[0] -= dt; if (this.invWaves[0] <= 0) { this.invWaves.shift(); if (this.netRole !== 'guest') this.invade(); } } // 93차: 손님 기기는 방장의 악마를 비춘다
    if (this.invCloseT >= 0) { this.invCloseT += dt; this.checkInvadeClose(); }
    this.invadeT -= dt;
    if (this.invadeT > 0) return;
    this.invadeT = 1;
    const st = invadeState(), L = t();
    if (!st.on && st.left <= INVADE.warn && st.left > INVADE.warn - 3 && !this.invWarned) { this.invWarned = true; this.hooks.notice(L.invasionSoon); sfx.thud(this.spotOf({ x: pt.i, y: pt.j } as Walker)); }
    if (st.on === this.invading) return;
    this.invading = st.on;
    if (st.on) { this.invWarned = false; this.invCloseT = -1; this.invWaves = [0, 25, 25]; this.hooks.notice(L.invasion); if (this.netRole !== 'guest') this.callHost(4, true); return; } // 93차: 문이 열리면 먼저 넷이 내려와 맞선다
    // 문이 닫혔다: 하늘에서 천사들이 내려와 남은 악마를 몰아낸다
    this.invWaves = [];
    const left = this.walkers.filter((w) => w.invader && w.down <= 0).length;
    this.hooks.notice(L.invasionShut);
    if (left && this.netRole !== 'guest') this.callHost(Math.max(4, Math.min(12, Math.ceil(left / 2))));
    this.invCloseT = 0;
  }
  /** 92차: 하늘의 군대 — 문 둘레에 내려와 악마를 찾아 친다 */
  private callHost(n: number, first = false) {
    const pt = this.portal; if (!pt) return;
    void first;
    const L = t();
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2, d = 5;
      const spot = randomWalkTileNear(this.zone, Math.round(pt.i + Math.cos(a) * d), Math.round(pt.j + Math.sin(a) * d), 3, ['walk', 'cross', 'lot', 'park', 'soi']);
      if (!spot) continue;
      const w = this.makeWalker(this.npcLook('angel'), spot[0], spot[1], 'angel', 'sword');
      w.hostAngel = 0; w.speed = 1.4; w.sprite.alpha = 0; w.maxHp = w.hp = 2400;
      this.walkers.push(w);
      if (k === 0) this.bubble(w, L.hostCry[Math.floor(Math.random() * L.hostCry.length)]);
    }
  }
  /** 남은 악마가 없거나 4분이 지나면 끝 — 남은 것은 문 속으로 빨려 들어간다 */
  private checkInvadeClose() {
    const left = this.walkers.some((w) => w.invader && w.down <= 0);
    if (left && this.invCloseT < 240) { if (this.netRole !== 'guest' && this.invCloseT > 30 && !this.walkers.some((w) => w.hostAngel !== undefined && w.down <= 0 && w.leaveT === undefined) && Math.floor(this.invCloseT) % 30 === 0) this.callHost(4); return; }
    this.invCloseT = -1;
    if (this.netRole !== 'guest') for (const w of this.walkers.slice()) if (w.invader) this.removeWalker(w);
    this.hooks.notice(t().invasionOver);
  }
  /** 하늘의 군대 천사: 악마를 찾아 치고, 없으면 흐려지며 하늘로 */
  private thinkHostAngel(w: Walker, moving: boolean, dt: number) {
    w.hostAngel = (w.hostAngel ?? 0) + dt;
    if (w.hostAngel < 1 && w.leaveT === undefined) w.sprite.alpha = Math.min(1, w.hostAngel);
    if (w.target && (w.target.down > 0 || !this.walkers.includes(w.target))) w.target = null;
    if (!w.target && Math.random() < dt * 6) {
      let best: Walker | null = null, bd = 70;
      for (const o of this.walkers) if (o.invader && o.down <= 0) { const d = Math.hypot(o.x - w.x, o.y - w.y); if (d < bd) { bd = d; best = o; } }
      if (best) { w.target = best; w.repathT = 0; w.leaveT = undefined; }
    }
    if (w.target) return;
    // 문이 열려 있는 동안은 문 둘레에서 기다린다 (다음 물결)
    if (this.invading || this.invWaves.length) {
      const pt = this.portal;
      if (pt && !moving && Math.random() < dt * 0.5) { const sp = randomWalkTileNear(this.zone, pt.i, pt.j + 3, 5, ['walk', 'cross', 'lot', 'park', 'soi']); if (sp) { const path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), sp[0], sp[1]); if (path) w.path = path; } }
      return;
    }
    if (w.hostAngel < 4 && !moving) return;
    w.leaveT = (w.leaveT ?? 0) + dt;
    w.sprite.alpha = Math.max(0, 1 - w.leaveT / 1.6);
    if (w.leaveT > 1.7) this.removeWalker(w);
  }
  /** 악마들이 지옥문을 넘어온다 (모든 층의 괴물 가운데서 아무렇게나, 층주는 빼고) */
  private invade() {
    const pt = this.portal!;
    const fbs = new Set(Object.values(FIELD_BOSS));
    const pool = Object.values(MONSTERS).filter((m) => !m.boss && m.key !== 'gurma' && m.key !== 'talus' && !fbs.has(m.key)); // 93차: 필드 보스는 빼고
    const n = 5 + Math.floor(Math.random() * 4); // 92차: 한 물결 5~8 (물결 셋)
    for (let k = 0; k < n; k++) {
      const m = pool[Math.floor(Math.random() * pool.length)];
      const spot = randomWalkTileNear(this.zone, pt.i, pt.j, 3, ['walk', 'cross', 'lot', 'park', 'soi', 'road']) ?? [pt.i, pt.j];
      const w = this.makeMonster(m, spot[0], spot[1]);
      w.invader = true;
      w.home = [pt.i, pt.j];
      this.walkers.push(w);
    }
    sfx.thud(this.spotOf({ x: pt.i, y: pt.j } as Walker));
    // 가까운 천사들이 지옥문 쪽으로
    for (const a of this.walkers) if (a.kind === 'angel' && a.down <= 0 && Math.random() < 0.5) this.bubble(a, t().angelCry[Math.floor(Math.random() * t().angelCry.length)]);
  }
  /** 천사: 악마가 보이면 맞선다. 내가 가까이 오면 물러나라 · 조심하라고 한다 */
  private thinkAngel(w: Walker, moving: boolean, dt: number) {
    const p = this.player;
    if (w.target && (w.target.down > 0 || w.target.sprite.destroyed)) w.target = null;
    // 93차: 악마와 싸우는 건 파수 천사 · 하늘의 군대뿐 (기기마다 따로 노는 천사가 싸우면 화면이 서로 달라진다) — 다른 천사는 외치며 물러선다
    if (!w.gateWarden) {
      if (!w.bubble && Math.random() < dt * 0.15 && this.walkers.some((o) => o.invader && o.down <= 0 && Math.hypot(o.x - w.x, o.y - w.y) < 10)) this.bubble(w, t().angelWarn[Math.floor(Math.random() * t().angelWarn.length)]);
      return false;
    }
    if (!w.target) {
      let best: Walker | null = null, bd = 18;
      for (const o of this.walkers) if (o.invader && o.down <= 0) { const d = Math.hypot(o.x - w.x, o.y - w.y); if (d < bd) { bd = d; best = o; } }
      if (best) { w.target = best; w.wait = 0; }
    }
    if (w.target && Math.hypot(p.x - w.x, p.y - w.y) < 7 && !w.bubble && Math.random() < dt * 0.3) {
      const L = t();
      this.bubble(w, L.angelWarn[Math.floor(Math.random() * L.angelWarn.length)]);
    }
    return !!w.target;
  }
  /** 구름 계단 자리: 우주새 문에서 6~12칸, 황색날개가 거니는 곳과 떨어진 보도 (늘 같은 곳) */
  heavenStair: { i: number; j: number } | null = null;
  /** 21차: 구름 계단 그림의 화면 상자 (누르면 걸어가 올라간다) · 걸어가는 중인가 */
  private stairBox: [number, number, number, number] | null = null;
  private stairWant = false;
  /** 21차: 구름 계단 자리 — 우주새 앞쪽(화면에 잘 보이는 남·동쪽)의 트인 칸. 계단 앞을 가리는 건물이 없을수록, 문에서 가까울수록 좋다 */
  /** 26차: 지도 끝의 구름 계단 자리 — 가장자리(북쪽 구름)에 붙은 트인 바닥, 앞에 건물이 덜 가리는 곳 */
  private findEdgeStairSpot(): { i: number; j: number } | null {
    const z = this.zone, e = z.edges;
    const ok = (i: number, j: number) => walkable(z, i, j) && !this.heavenOut(i, j) && ['walk', 'lot', 'soi', 'park'].includes(tileAt(z, i, j)) && [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]].every(([a, b]) => walkable(z, i + a, j + b));
    const blocked = (i: number, j: number) => !this.heavenOut(i, j) && !walkable(z, i, j) && !['water', 'void'].includes(tileAt(z, i, j));
    const i0 = e ? e.i0 : 1, i1 = e ? e.i1 : z.W - 1, j0 = e ? e.j0 : 1, j1 = e ? e.j1 : z.H - 1;
    const c = e ? e.c : Math.floor(z.H / 2);
    const from: [number, number] = e ? [Math.floor((i0 + i1) / 2), e.c] : [z.door.i, z.door.j + 1];
    const cands: [number, number, number][] = [];
    // 동쪽 끝 가장자리(그 너머는 구름) 가까이, 앞쪽에 건물이 덜 가리는 트인 바닥
    for (let j = j0 + 4; j <= j1 - 4; j++)
      for (let i = i1 - 10; i <= i1 - 2; i++) {
        if (i < i0 || !ok(i, j)) continue;
        let n = 0;
        const d0 = i - j, s0 = i + j;
        for (let ss = s0 + 1; ss <= s0 + 9; ss++) for (let dd = d0 - 3; dd <= d0 + 3; dd++) { if ((ss + dd) & 1) continue; if (blocked((ss + dd) / 2, (ss - dd) / 2)) n++; }
        // 계단 오른쪽(너머 구름)도 건물에 막히지 않게
        for (let k = 1; k <= 6; k++) if (blocked(i + k, j - k)) n += 0.6;
        cands.push([i, j, n * 40 + (i1 - i) * 2 + Math.abs(j - c) * 0.08]);
      }
    cands.sort((a, b) => a[2] - b[2]);
    for (const [i, j] of cands.slice(0, 60)) if (findPath(z, from[0], from[1], i, j)) return { i, j };
    return null;
  }
  /** 26차: 계단 너머 구름 위에 솟은 천국의 탑 (닿을 수 없다 — 바라볼 뿐) */
  private addHeavenTower(st: { i: number; j: number }) {
    const e = this.zone.edges;
    // 계단 오른쪽, 동쪽 가장자리 너머 구름 위 (i를 늘리고 j를 줄이면 화면에서 같은 높이로 오른쪽)
    const k = (e ? e.i1 : this.zone.W) - st.i + 3;
    const ti = st.i + k, tj = st.j - k; // 화면에서 계단과 같은 높이, 오른쪽 구름 위
    const [x, y] = iso(ti + 0.5, tj + 0.5);
    const s = new Sprite(heavenTowerTexture());
    s.anchor.set(0.5, 0.86);
    s.position.set(Math.round(x), Math.round(y));
    s.scale.set(0.82);
    s.zIndex = ti + tj + 0.3;
    this.objects.addChild(s);
    const L = t();
    const tag = new Text({ text: L.heavenTower, style: { fontFamily: 'system-ui, sans-serif', fontSize: 13, fontWeight: '700', fill: '#fff8de', stroke: { color: '#7a6230', width: 3, join: 'round' } } });
    tag.anchor.set(0.5, 0);
    tag.alpha = 0.85;
    tag.position.set(Math.round(x), Math.round(y) - 60);
    tag.zIndex = s.zIndex + 0.01;
    this.objects.addChild(tag);
  }
  private findStairSpot(di: number, dj: number): { i: number; j: number } | null {
    const ok = (i: number, j: number) => walkable(this.zone, i, j) && ['walk', 'lot', 'soi', 'park'].includes(tileAt(this.zone, i, j)) && [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]].every(([a, b]) => walkable(this.zone, i + a, j + b));
    const blocked = (i: number, j: number) => !walkable(this.zone, i, j) && !['water', 'void'].includes(tileAt(this.zone, i, j));
    const cands: [number, number, number][] = [];
    for (let j = dj - 16; j <= dj + 16; j++)
      for (let i = di - 16; i <= di + 16; i++) {
        const dd = Math.hypot(i - di, j - (dj + 2));
        if (dd < 5 || dd > 16 || this.heavenOut(i, j) || !ok(i, j)) continue;
        let n = 0;
        const d0 = i - j, s0 = i + j;
        for (let ss = s0 + 1; ss <= s0 + 9; ss++) for (let d = d0 - 3; d <= d0 + 3; d++) { if ((ss + d) & 1) continue; if (blocked((ss + d) / 2, (ss - d) / 2)) n++; }
        cands.push([i, j, n * 40 + dd + (i + j < di + dj ? 12 : 0)]);
      }
    cands.sort((a, b) => a[2] - b[2]);
    for (const [i, j] of cands.slice(0, 40)) if (findPath(this.zone, di, dj, i, j)) return { i, j };
    return null;
  }
  /** 구름과 금빛 기운: 세상을 밝고 따뜻하게, 화면 가장자리에 흘러가는 구름 (테라스: 둘레가 하늘) */
  /** 24차 사나운 염소: 아무 데서나 나타나 사람을 보면 들이받고, 죽기 직전엔 무섭게 빨리 달아난다. 가끔은 죽는다. 그래도 다시 나타난다 */
  private goatT = -1;
  private inAlley = false;
  private fromHome = false;
  /** 28차: 오늘 집에 있는 유내의 시절 (0 = 10대 · 1 = 20대 · 2 = 30대 후반). 골목 들머리를 지날 때마다 다시 정해진다 */
  yunaeAge: 0 | 1 | 2 = Math.floor(Math.random() * 3) as 0 | 1 | 2;
  private yunaeW: Walker | null = null;
  private ambushT = 0;
  private spawnGoat() {
    const p0 = this.player;
    // 47차: 염소는 주인공의 집(서울 옛집 · 산 집) 앞에서도 나타난다 — 문 앞을 서성인다
    const home = this.zone.buildings.find((b) => b.cat === 'home' || (b.cat === 'estate' && (b as { pois?: { t: string }[] }).pois?.[0]?.t === 'ownedhome'));
    const hf = home && Math.random() < 0.35 ? this.frontOf(home) : null;
    const spot = hf ? randomWalkTileNear(this.zone, hf[0], hf[1], 3, ['walk', 'soi', 'park', 'lot', 'cross']) ?? hf : randomWalkTileNear(this.zone, Math.floor(p0.x), Math.floor(p0.y), 40, ['walk', 'soi', 'park']);
    if (!spot || (!hf && Math.hypot(spot[0] - p0.x, spot[1] - p0.y) < 12)) return;
    const w = this.makeWalker(GOAT_LOOK, spot[0], spot[1], 'goat'); // 56차: Blender로 구운 검은 염소
    w.maxHp = w.hp = 320;
    w.speed = 0.85;
    w.size = 1.12;
    w.home = [spot[0], spot[1]];
    this.walkers.push(w);
  }
  /**
   * 48차 들개 무리: 골목 끝 · 공터 · 큰길 뒤편을 셋에서 다섯이 떼 지어 돈다 (밤에는 더 사납다).
   * 하나가 나를 보거나 맞으면 무리 전체가 덤빈다. 다치면 깨갱 달아나고, 둘 이하로 줄면 남은 것도 달아난다. 나보다 조금 느려 도망칠 수는 있다
   */
  private dogT = -1;
  private gkVisitT = -1;
  /** 49차: 쓰러진 층주가 엘리베이터로 돌아오기까지 남은 초 (-1 = 없음, 0 = 이미 돌아옴) */
  private bossBackT = -1;
  private elev: { i: number; j: number; t: number; back: Graphics; front: Graphics; boss: Walker | null; floor: number; opened: boolean; closed: boolean } | null = null; // 48차: 염소대왕이 거닐러 오기까지
  private packN = 0;
  private spawnDogs() {
    const p0 = this.player;
    let spot: [number, number] | null = null;
    for (let n = 0; n < 30 && !spot; n++) {
      const s0 = randomWalkTileNear(this.zone, Math.floor(p0.x), Math.floor(p0.y), 45, ['soi', 'lot', 'park', 'walk']);
      if (s0 && Math.hypot(s0[0] - p0.x, s0[1] - p0.y) > 16 && !this.inSafe(s0[0], s0[1])) spot = s0;
    }
    if (!spot) { this.dogT = 60; return; }
    const id = ++this.packN, n = 3 + Math.floor(Math.random() * 3);
    for (let k = 0; k < n; k++) {
      const at = randomWalkTileNear(this.zone, spot[0], spot[1], 2, ['soi', 'lot', 'park', 'walk', 'cross']) ?? spot;
      const w = this.makeWalker(DOG_LOOKS[Math.floor(Math.random() * DOG_LOOKS.length)], at[0], at[1], 'dog'); // 56차: Blender로 구운 떠돌이 개 (털빛 넷)
      w.maxHp = w.hp = 130 + Math.floor(Math.random() * 40);
      w.speed = 0.9;
      w.size = 1.0; // 56차: 구운 몸은 제 크기
      w.home = [spot[0], spot[1]];
      w.dogPack = id;
      w.wait = Math.random() * 3;
      this.walkers.push(w);
    }
  }
  private packOf(w: Walker) { return this.walkers.filter((x) => x.kind === 'dog' && x.dogPack === w.dogPack && x.down <= 0); }
  private thinkDog(w: Walker, moving: boolean, dt: number) {
    const p = this.player;
    const d = Math.hypot(p.x - w.x, p.y - w.y);
    const L = t();
    if (w.flee > 0) {
      if (d > 15 || w.flee < 0.3) { this.removeWalker(w); if (!this.walkers.some((x) => x.kind === 'dog' && x.down <= 0)) this.dogT = 150 + Math.random() * 120; return; }
      if (!w.path.length) { const ax = w.x + (w.x - p.x) * 3, ay = w.y + (w.y - p.y) * 3; const to = this.nearestWalkable(Math.floor(ax), Math.floor(ay)); if (to) w.path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), to[0], to[1]) ?? []; }
      w.flee = Math.max(0.31, w.flee - dt);
      return;
    }
    if (w.target) {
      // 무리가 둘 이하로 줄면 꼬리를 말고 달아난다
      if (this.packOf(w).length <= 2 && Math.random() < dt * 0.6) { w.flee = 9; w.target = null; w.path = []; this.bubble(w, L.dogYelp[Math.floor(Math.random() * L.dogYelp.length)]); }
      else if (!w.bubble && Math.random() < dt * 0.25) this.bubble(w, L.dogBark[Math.floor(Math.random() * L.dogBark.length)]);
      return;
    }
    const hidden = this.dead || this.invisible || !!this.zone.interior || !!this.working?.on;
    const notice = this.night === 1 ? 8 : 6;
    if (!hidden && d < notice && !this.inSafe(p.x, p.y) && Math.random() < dt * (this.night === 1 ? 2 : 1.1)) {
      for (const x of this.packOf(w)) { x.target = p; x.repathT = 0; x.firstBy ??= x; }
      this.bubble(w, L.dogGrowl[Math.floor(Math.random() * L.dogGrowl.length)]);
      return;
    }
    // 무리 지어 어슬렁 — 우두머리(가장 먼저 난 것)를 느슨하게 따라간다
    w.wait -= dt;
    if (!moving && w.wait <= 0) {
      const lead = this.packOf(w)[0];
      const c = lead && lead !== w ? [Math.floor(lead.x), Math.floor(lead.y)] : w.home;
      const to = randomWalkTileNear(this.zone, c[0], c[1], lead && lead !== w ? 2 : 9);
      if (to) w.path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), to[0], to[1]) ?? [];
      w.wait = 1.5 + Math.random() * 3.5;
      if (lead === w && Math.random() < 0.3) w.home = [to?.[0] ?? w.home[0], to?.[1] ?? w.home[1]];
    }
  }
  /** 25차 마스크 팔이 소녀: 휴식 마을 울타리 바깥, 몇 칸 떨어진 고리 위를 천천히 돈다 */
  private maskGirlSpot(): [number, number] | null {
    const h = this.zone.hell;
    if (!h) return null;
    for (let n = 0; n < 40; n++) {
      const to = randomWalkTileNear(this.zone, h.rest.i, h.rest.j, h.rest.r + 9, ['lot', 'walk', 'soi']);
      if (to && Math.hypot(to[0] - h.rest.i, to[1] - h.rest.j) > h.rest.r + 2.5) return to;
    }
    return null;
  }
  private thinkMaskGirl(w: Walker, moving: boolean, dt: number) {
    const p = this.player, d = Math.hypot(p.x - w.x, p.y - w.y);
    w.target = null;
    if (d < 9 && !w.bubble && Math.random() < dt * 0.05) { const c = t().maskCalls; this.bubble(w, c[Math.floor(Math.random() * c.length)]); }
    if (!moving && d < 3) { w.dir = dirFromTile(p.x - w.x, p.y - w.y, w.dir); return; } // 손님이 오면 멈춰 선다
    w.wait -= dt;
    if (!moving && w.wait <= 0) {
      const to = this.maskGirlSpot();
      if (to) w.path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), to[0], to[1]) ?? [];
      w.wait = 4 + Math.random() * 7;
    }
  }
  // ── 31차 필드 보스 ──
  private fbWarns: { g: Graphics; t: number; dur: number; fire: () => void }[] = [];
  /** 구역이 열릴 때 main이 정해 준 보스를 세운다 (자리·체력이 있으면 그대로 — 떠났다 와도 남아 있다) */
  /**
   * 31차 염소대왕 (지옥 142층 · 자기 방의 판관석 뒤에 앉아 있다): 사용자 그림을 따라 찍은 도트 — 판관 모자 · 숫양 뿔 · 붉은 눈 ·
   * 검붉은 관복 · 깍지 낀 손. 앉은 윗몸만 있고 아랫몸은 판관석이 가린다. 관리자 칸 sprite-goat-king에 그림을 올리면 그것으로
   */
  /** 33차 염소대왕의 방: 숨쉬기 · 눈 깜빡임 · 눈빛 · 화로 불꽃 */
  /** 34차: 칼드렉의 대장간 굴뚝에서 솟는 붉은 불꽃 (혀 · 빛무리 · 날리는 불티) */
  private chimFx: { g: Graphics; glow: Sprite; x: number; y: number; sparks: { x: number; y: number; vx: number; vy: number; life: number }[] } | null = null;
  /** 43차 마리의 공방: 진열창 인형 몇은 살아 있는 사람처럼 눈을 굴린다 — 가까이 오면 나를 따라 본다 */
  private dollEyes: { g: Graphics; eyes: { x: number; y: number; o: number; next: number; blink: number }[] } | null = null;
  private setupDollEyes() {
    const b = this.zone.buildings.find((x) => x.hk === 'puppetshop');
    if (!b) return;
    const g = new Graphics(); g.zIndex = b.i0 + b.w + b.j0 + b.d + 0.6; g.eventMode = 'none';
    this.objects.addChild(g);
    const eyes = puppetEyes(b).map(([i, j, z]) => { const [x, y0] = iso(i, j); return { x: Math.round(x), y: Math.round(y0 - z - 1), o: 0, next: Math.random() * 3, blink: 0 }; });
    this.dollEyes = { g, eyes };
  }
  private updateDollEyes(dt: number) {
    const fx = this.dollEyes;
    if (!fx || fx.g.destroyed) { this.dollEyes = null; return; }
    const [px] = iso(this.player.x, this.player.y);
    const near = this.zone.buildings.some((b) => b.hk === 'puppetshop' && Math.hypot(this.player.x - (b.i0 + b.w / 2), this.player.y - (b.j0 + b.d)) < 7);
    const g = fx.g;
    g.clear();
    for (const e of fx.eyes) {
      e.next -= dt; e.blink -= dt;
      if (e.next <= 0) { e.o = near ? Math.sign(px - e.x) : [-1, 0, 1][Math.floor(Math.random() * 3)]; e.next = near ? 0.4 + Math.random() * 0.8 : 1.5 + Math.random() * 4; if (Math.random() < 0.12) e.blink = 0.14; }
      g.rect(e.x - 2, e.y, 5, 1).fill(e.blink > 0 ? 0xe6ded2 : 0xf2eee6);
      if (e.blink > 0) continue;
      g.rect(e.x - 1 + e.o, e.y, 1, 1).fill(0x141014);
      g.rect(e.x + 1 + e.o, e.y, 1, 1).fill(0x141014);
    }
  }
  // ───── 46차 아큐버스 데이트: 연인으로 정한 아큐버스가 곁에 있을 때 데이트 장소(분수 · 대관람차 · 회전목마 · 풀사이드 바 · 동물원)에 2초 머물면 한 장면 (장소마다 하루 한 번) ─────
  private dateSpots: { i: number; j: number; key: string }[] | null = null;
  private dateT = 0; private dateHold = 0; private dateAt = '';
  private updateDates(dt: number) {
    if (this.realm !== 'heaven' || !this.zone.heavenGen || this.zone.interior || this.accMode !== 'lover' || this.riding) return;
    this.dateT -= dt; if (this.dateT > 0) return; this.dateT = 0.5;
    const acc = this.walkers.find((w) => w.tail?.kind === 'accubus' && w.tail.t > 0);
    const p = this.player;
    if (!acc || Math.hypot(acc.x - p.x, acc.y - p.y) > 4) { this.dateHold = 0; return; }
    if (!this.dateSpots) {
      const ds: { i: number; j: number; key: string }[] = [];
      for (const q of this.zone.props) if (q.kind === 'fountain' && !ds.some((d) => d.key === 'fountain' && Math.hypot(d.i - q.i, d.j - q.j) < 8)) ds.push({ i: q.i + 0.5, j: q.j + 0.5, key: 'fountain' });
      this.zone.buildings.forEach((b) => {
        const att = (b as { att?: string }).att, f = this.frontOf(b);
        if (!f) return;
        if (b.cat === 'attraction' && (att === 'ferris' || att === 'carousel')) ds.push({ i: f[0] + 0.5, j: f[1] + 0.5, key: att });
        else if (mainPoi(b)?.t === 'bar') ds.push({ i: f[0] + 0.5, j: f[1] + 0.5, key: 'bar' });
      });
      for (const [a, b] of ZOO_PENS) ds.push({ i: a + 2.5, j: b + 7.5, key: 'zoo' });
      this.dateSpots = ds;
    }
    const near = this.dateSpots.find((d) => Math.hypot(d.i - p.x, d.j - p.y) < (d.key === 'fountain' ? 3.2 : 2.6));
    if (!near) { this.dateHold = 0; this.dateAt = ''; return; }
    if (this.dateAt !== near.key) { this.dateAt = near.key; this.dateHold = 0; }
    this.dateHold += 0.5;
    if (this.dateHold >= 2) { this.dateHold = -1e9; this.hooks.accDate(near.key, acc.x, acc.y); }
  }
  /** 데이트 장면의 말 (아큐버스 → 나) · 둘 사이에 떠오르는 하트 */
  dateScene(lines: [string, string]) {
    const acc = this.walkers.find((w) => w.tail?.kind === 'accubus');
    if (acc) { acc.dir = dirFromTile(this.player.x - acc.x, this.player.y - acc.y, acc.dir); this.bubble(acc, lines[0]); }
    window.setTimeout(() => { if (!this.player.sprite.destroyed) this.bubble(this.player, lines[1]); }, 2600);
    const [hx, hy] = iso((this.player.x + (acc?.x ?? this.player.x)) / 2, (this.player.y + (acc?.y ?? this.player.y)) / 2);
    for (let k = 0; k < 7; k++) {
      const h = new Text({ text: '♥', style: { fontFamily: 'system-ui, sans-serif', fontSize: 11 + Math.random() * 6, fill: k % 2 ? '#ff7aa8' : '#ffb8d0', fontWeight: '800' } });
      h.anchor.set(0.5); h.position.set(hx + (Math.random() - 0.5) * 30, hy - 40); h.zIndex = 9e5; h.eventMode = 'none';
      this.objects.addChild(h);
      const t0 = performance.now() + k * 160, vx = (Math.random() - 0.5) * 14;
      const tick = () => { if (h.destroyed) return; const q = (performance.now() - t0) / 1800; if (q < 0) { h.alpha = 0; requestAnimationFrame(tick); return; } if (q >= 1) { h.destroy(); return; } h.alpha = 1 - q; h.y = hy - 40 - q * 40; h.x += vx * 0.016; requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }
  }
  // ───── 47차 홍보 말풍선: 소개 글이 캐릭터 머리 위에 떠 있다 (나 · 다른 사람). 누르면 그 사람의 프로필 ─────
  private promos = new Map<Walker, { o: Container; text: string; user: string }>();
  private myPromo: { text: string; user: string } | null = null;
  setMyPromo(text: string | null, user: string) {
    const cur = this.myPromo;
    if ((cur?.text ?? null) === text && (cur?.user ?? '') === user) return;
    this.myPromo = text ? { text, user } : null;
  }
  private promoTag(text: string) {
    const o = new Container(); o.eventMode = 'none'; o.zIndex = 9e5 - 2;
    const tx = new Text({ text, style: { fontFamily: 'system-ui, sans-serif', fontSize: 10, fontWeight: '600', fill: '#2a2216', wordWrap: true, wordWrapWidth: 140, breakWords: true, lineHeight: 13 } });
    tx.anchor.set(0.5, 1);
    const w = Math.min(152, Math.ceil(tx.width) + 14), h = Math.ceil(tx.height) + 8;
    const g = new Graphics();
    g.roundRect(-w / 2, -h, w, h, 7).fill({ color: 0xfffbf0, alpha: 0.95 }).stroke({ color: 0xe0b437, width: 1.5 });
    g.poly([-5, 0, 5, 0, 0, 7]).fill(0xfffbf0);
    tx.position.set(0, -4);
    o.addChild(g, tx);
    return o;
  }
  private updatePromos() {
    const want = new Map<Walker, { text: string; user: string }>();
    if (this.myPromo && !this.dead && !this.invisible) want.set(this.player, this.myPromo);
    for (const w of this.walkers) if (w.kind === 'remote' && w.rinfo?.promo && w.down <= 0 && !w.rinfo.hidden) want.set(w, { text: w.rinfo.promo, user: w.rinfo.name });
    for (const [w, pr] of this.promos) { const n = want.get(w); if (!n || n.text !== pr.text || w.sprite.destroyed) { pr.o.destroy({ children: true }); this.promos.delete(w); } }
    for (const [w, n] of want) {
      let pr = this.promos.get(w);
      if (!pr) { pr = { o: this.promoTag(n.text), text: n.text, user: n.user }; this.objects.addChild(pr.o); this.promos.set(w, pr); }
      pr.o.position.set(Math.round(w.sprite.x), Math.round(w.sprite.y - 74 * BODY_K - (w.bubble ? 30 : 0)));
      pr.o.visible = w.sprite.visible;
    }
  }
  /** 화면 좌표의 홍보 말풍선 (누른 곳) */
  private promoAt(gx: number, gy: number): string | null {
    for (const pr of this.promos.values()) { if (!pr.o.visible) continue; const b = pr.o.getBounds(); if (gx >= b.x - 4 && gx <= b.x + b.width + 4 && gy >= b.y - 4 && gy <= b.y + b.height + 8) return pr.user; }
    return null;
  }
  // ───── 47차 천국의 닭 한 마리: 걷다 서서 모이를 쪼고, 가끔 푸드덕 ─────
  // 103차: 암탉 · 정한 둘레(range) 안을 돌아다닌다 (서울 옛 동네는 골목 여럿을 넘나들 만큼) · 놀라면(flee) 날개를 퍼덕이며 달아난다
  private chicken: { s: Sprite; x: number; y: number; tx: number; ty: number; wait: number; peck: number; tex: Texture[]; ax: number; ay: number; range: number; flee: number; cool: number } | null = null;
  private makeChicken(i: number, j: number, range = 5) {
    const tex = [0, 1, 2].map((v) => { const pp = streetProp('chicken', v, 0); const tx = Texture.from(pp.canvas); tx.source.scaleMode = 'nearest'; return tx; });
    const pp = streetProp('chicken', 0, 0);
    const s = new Sprite(tex[0]); s.anchor.set(pp.ax, pp.ay); s.eventMode = 'none';
    this.objects.addChild(s);
    this.chicken = { s, x: i + 0.5, y: j + 0.5, tx: i + 0.5, ty: j + 0.5, wait: 1, peck: 0, tex, ax: i + 0.5, ay: j + 0.5, range, flee: 0, cool: 0 };
  }
  /** 103차: 암탉이 놀라 (fx, fy)에서 먼 쪽으로 몇 칸 달아난다 */
  private scareHen(fx: number, fy: number, dur = 1.1) {
    const c = this.chicken; if (!c) return;
    let best: [number, number] | null = null, bd = -1;
    for (let k = 0; k < 14; k++) {
      const ti = Math.floor(c.x + (Math.random() - 0.5) * 9), tj = Math.floor(c.y + (Math.random() - 0.5) * 9);
      if (!walkable(this.zone, ti, tj) || Math.hypot(ti + 0.5 - c.ax, tj + 0.5 - c.ay) > c.range + 2) continue;
      const d = Math.hypot(ti + 0.5 - fx, tj + 0.5 - fy); if (d > bd) { bd = d; best = [ti, tj]; }
    }
    if (best) { c.tx = best[0] + 0.5; c.ty = best[1] + 0.5; }
    c.flee = dur; c.wait = 1.5 + Math.random() * 2;
  }
  private updateChicken(dt: number) {
    const c = this.chicken; if (!c || c.s.destroyed) return;
    c.cool -= dt;
    // 103차: 사람이 바로 곁(1.2칸)에 오면 퍼덕 (서울 옛 동네 · 천국 모두)
    const p = this.player;
    if (c.flee <= 0 && c.cool <= 0 && Math.hypot(p.x - c.x, p.y - c.y) < 1.2) { this.scareHen(p.x, p.y, 0.8); c.cool = 3; }
    const dx = c.tx - c.x, dy = c.ty - c.y, d = Math.hypot(dx, dy);
    let hop = 0;
    if (c.flee > 0) c.flee -= dt;
    if (d < 0.05) {
      c.wait -= dt;
      c.peck += dt;
      c.s.texture = c.tex[Math.floor(c.peck * 3) % 2]; // 쪼기
      if (c.wait <= 0) {
        for (let k = 0; k < 10; k++) {
          let ti = Math.floor(c.x + (Math.random() - 0.5) * 10), tj = Math.floor(c.y + (Math.random() - 0.5) * 10);
          if (Math.hypot(ti + 0.5 - c.ax, tj + 0.5 - c.ay) > c.range) { ti = Math.floor(c.x + (c.ax - c.x) * 0.5 + (Math.random() - 0.5) * 4); tj = Math.floor(c.y + (c.ay - c.y) * 0.5 + (Math.random() - 0.5) * 4); } // 둘레 밖이면 처음 자리 쪽으로
          if (walkable(this.zone, ti, tj)) { c.tx = ti + 0.5; c.ty = tj + 0.5; break; }
        }
        c.wait = 2 + Math.random() * 5;
      }
    } else {
      const fast = c.flee > 0;
      const st = Math.min(d, (fast ? 2.6 : d > 3 ? 1.1 : 0.7) * dt);
      const nx = c.x + (dx / d) * st, ny = c.y + (dy / d) * st;
      if (walkable(this.zone, Math.floor(nx), Math.floor(ny))) { c.x = nx; c.y = ny; } else { c.tx = c.x; c.ty = c.y; } // 담 · 건물에 막히면 그 자리에 선다
      c.s.texture = fast ? c.tex[Math.floor(this.time * 14) % 2 ? 2 : 0] : c.tex[0]; c.peck = 0;
      hop = Math.abs(Math.sin(this.time * (fast ? 22 : 14))) * (fast ? 4 : 1.5);
      const sdx = dx - dy; if (Math.abs(sdx) > 0.02) c.s.scale.x = sdx > 0 ? 1 : -1;
    }
    const [x, y] = iso(c.x, c.y);
    c.s.position.set(x, y - hop);
    c.s.zIndex = c.x + c.y + 0.49;
  }
  /** 103차 천국 섬(내 오두막 앞): 검은 염소가 암탉을 쫓는다 — 닿을 듯하면 암탉이 퍼덕 달아나고, 염소는 가끔 멈춰 숨을 고른다 */
  private setupIsleHen() {
    const spot = (ti: number, tj: number): [number, number] | null => (walkable(this.zone, ti, tj) ? [ti, tj] : this.nearestWalkable(ti, tj));
    const h = spot(6, 10) ?? spot(9, 10); if (!h) return;
    this.makeChicken(h[0], h[1], 9);
    const g = spot(14, 11) ?? spot(12, 9); if (!g) return;
    const w = this.makeWalker(GOAT_LOOK, g[0], g[1], 'goat');
    w.henChase = true; w.maxHp = w.hp = 99999; w.size = 0.95; w.home = [g[0], g[1]]; w.restT = 2;
    this.walkers.push(w);
  }
  private thinkHenGoat(w: Walker, moving: boolean, dt: number) {
    const c = this.chicken;
    w.target = null;
    if (!c) return;
    if ((w.restT ?? 0) > 0) { w.restT! -= dt; w.path = []; if (!w.bubble && Math.random() < dt * 0.12) this.bubble(w, t().goatBleat[Math.floor(Math.random() * t().goatBleat.length)]); return; }
    const d = Math.hypot(c.x - w.x, c.y - w.y);
    if (d < 1.25 && c.flee <= 0) { this.scareHen(w.x, w.y); if (Math.random() < 0.35) { w.restT = 1.5 + Math.random() * 3; w.path = []; } return; }
    w.repathT -= dt;
    if (!moving || w.repathT <= 0) { w.repathT = 0.5; const path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), Math.floor(c.x), Math.floor(c.y)); if (path?.length) w.path = path; else w.restT = 1.5; }
  }
  // ───── 46차 천국 동물원: 우리 안을 천천히 걷다 서다 한다 (가는 쪽을 바라본다 · 걸을 때 살짝 들썩) ─────
  /** 52차 먹이 주기: 우리 안의 인간은 고마워 울고, 괴물은 먹고 나서 천사나 인간을 달라고 한다 */
  private feedCaged(w: Walker) {
    const human = w.cage?.kind === 'sinner';
    if (!this.hooks.fed(human ? 'sinner' : 'monster')) return;
    const L = t();
    w.dir = dirFromTile(this.player.x - w.x, this.player.y - w.y, w.dir);
    const pool = human ? L.feedSinner : L.feedMonster;
    this.bubble(w, pool[Math.floor(Math.random() * pool.length)]);
    if (human) for (let k = 0; k < 6; k++) { const [sx, sy] = iso(w.x, w.y); this.sparks.push({ x: sx + (Math.random() - 0.5) * 8, y: sy - 40, vx: (Math.random() - 0.5) * 10, vy: 20 + Math.random() * 20, t: 0.7, col: 0x8ad0ff }); }
  }
  /** 52차: 우리 안 동물을 눌렀나 (먹이 주기) */
  private zooAnimalAt(gx: number, gy: number) {
    const { wx, wy } = this.toWorld(gx, gy);
    for (const a of this.zooAnimals) { if (a.s.destroyed) continue; const b = a.s.getBounds(); const lx = (gx - b.x), ly = (gy - b.y); if (lx >= 0 && ly >= 0 && lx <= b.width && ly <= b.height) return a; void wx; void wy; }
    return null;
  }
  private bobbers: { s: Sprite; y0: number; ph: number }[] = [];
  private teleSpots: [number, number][] = [];
  /** 54차 밤 수영장의 별빛: 방콕이 밤이면(19시~5시) 천국 수영장 물이 짙어지고 별이 비쳐 반짝인다 (천국 땅은 늘 낮) */
  private poolStars: Container | null = null;
  /** 54차: 땅에 박힌 화살 (1분 동안 · 밟으면 화살통으로) */
  private arrowsDown: { x: number; y: number; g: Graphics; t: number }[] = [];
  private dropArrow(x: number, y: number) {
    if (this.objects.destroyed) return;
    [x, y] = this.reachableSpot(x, y, 0, 0);
    const g = new Graphics(), lean = (Math.random() - 0.5) * 0.9;
    g.moveTo(0, 0).lineTo(lean * 10, -13).stroke({ color: 0x6a4a2a, width: 1.6 });
    g.moveTo(lean * 10 - 2, -14).lineTo(lean * 10 + 2, -11).moveTo(lean * 10 + 2, -14).lineTo(lean * 10 - 2, -11).stroke({ color: 0xe8e2d4, width: 1.4 });
    g.ellipse(0, 0.5, 3, 1.2).fill({ color: 0x000000, alpha: 0.25 });
    const [sx, sy] = iso(x, y); g.position.set(sx, sy); g.zIndex = x + y - 0.3;
    this.objects.addChild(g);
    this.arrowsDown.push({ x, y, g, t: 60 });
  }
  private updateArrowsDown(dt: number) {
    const p = this.player;
    for (let k = this.arrowsDown.length - 1; k >= 0; k--) {
      const a = this.arrowsDown[k];
      a.t -= dt;
      const got = !this.dead && Math.hypot(a.x - p.x, a.y - p.y) < 0.75;
      if (got) { this.hooks.arrowBack?.(); this.float(p, t().arrowBack, '#e8e2d4'); }
      if (got || a.t <= 0) { a.g.destroy(); this.arrowsDown.splice(k, 1); }
    }
  }
  /** 54차 서울 겨울: 눈 덮인 땅을 걸으면 발자국이 남고 천천히 지워진다 (나 · 행인 · 누구든) */
  private snowSteps: { x: number; y: number; a: number; side: number; t: number }[] = [];
  private stepG: Graphics | null = null;
  private stepDraw = 0;
  private stepAt = new WeakMap<Walker, { x: number; y: number; side: number }>();
  private updateSteps(dt: number) {
    const SNOWY = new Set(['park', 'hill', 'lot', 'soi', 'walk', 'median']);
    const near = (w: Walker) => Math.abs(w.x - this.player.x) < 22 && Math.abs(w.y - this.player.y) < 22;
    for (const w of [this.player, ...this.walkers]) {
      if (w.down > 0 || (w.size ?? 1) > 1.3 || !near(w)) continue;
      const last = this.stepAt.get(w);
      if (!last) { this.stepAt.set(w, { x: w.x, y: w.y, side: 0 }); continue; }
      const d = Math.hypot(w.x - last.x, w.y - last.y);
      if (d < 0.42) continue;
      if (d < 2 && SNOWY.has(groundAt(this.zone, Math.floor(w.x), Math.floor(w.y)))) {
        const [ax, ay] = iso(last.x, last.y), [bx, by] = iso(w.x, w.y);
        this.snowSteps.push({ x: w.x, y: w.y, a: Math.atan2(by - ay, bx - ax), side: last.side, t: 0 });
        if (this.snowSteps.length > 360) this.snowSteps.splice(0, this.snowSteps.length - 360);
      }
      this.stepAt.set(w, { x: w.x, y: w.y, side: last.side ? 0 : 1 });
    }
    for (const s of this.snowSteps) s.t += dt;
    while (this.snowSteps.length && this.snowSteps[0].t > 40) this.snowSteps.shift();
    this.stepDraw -= dt;
    if (this.stepDraw > 0) return;
    this.stepDraw = 0.25;
    if (!this.stepG) { this.stepG = new Graphics(); this.stepG.zIndex = -1e6 + 1; this.objects.addChild(this.stepG); }
    const g = this.stepG.clear();
    for (const s of this.snowSteps) {
      const [x, y] = iso(s.x, s.y), a = s.a, nx = -Math.sin(a), ny = Math.cos(a), off = (s.side ? 1 : -1) * 2.2;
      const al = Math.max(0, 0.42 * (1 - s.t / 40));
      g.ellipse(x + nx * off, y + ny * off * 0.6, 2.4, 1.3).fill({ color: 0x6a7a92, alpha: al });
      g.ellipse(x + nx * off + Math.cos(a) * 3, y + ny * off * 0.6 + Math.sin(a) * 1.6, 1.6, 1).fill({ color: 0x6a7a92, alpha: al * 0.9 });
    }
  }
  private poolStarT = 0;
  private updatePoolStars(dt: number) {
    this.poolStarT -= dt;
    if (this.poolStarT <= 0) {
      this.poolStarT = 60;
      let h = 12; try { h = Number(new Date().toLocaleString('en-US', { timeZone: 'Asia/Bangkok', hour: 'numeric', hour12: false })) % 24; } catch { /* 무시 */ }
      const on = h >= 19 || h < 5 || (globalThis as { __hmNight?: boolean }).__hmNight === true;
      if (on && !this.poolStars) {
        const pools = heavenMeta()?.pools ?? [], box = new Container();
        for (const [a, b, c, d] of pools) {
          const g = new Graphics(), [x0, y0] = iso(a, b), [x1, y1] = iso(c + 1, b), [x2, y2] = iso(c + 1, d + 1), [x3, y3] = iso(a, d + 1);
          g.poly([x0, y0, x1, y1, x2, y2, x3, y3]).fill({ color: 0x0a1a48, alpha: 0.42 }); box.addChild(g);
          const n = Math.round((c - a + 1) * (d - b + 1) * 0.5);
          for (let k = 0; k < n; k++) {
            const i = a + Math.random() * (c - a + 1), j = b + Math.random() * (d - b + 1), [x, y] = iso(i, j), r = 1 + Math.random() * 1.6;
            const s = new Graphics().poly([0, -r * 2.2, r * 0.4, -r * 0.4, r * 2.2, 0, r * 0.4, r * 0.4, 0, r * 2.2, -r * 0.4, r * 0.4, -r * 2.2, 0, -r * 0.4, -r * 0.4]).fill(k % 5 ? 0xfff8e0 : 0xbfe0ff);
            s.position.set(x, y); (s as Graphics & { ph?: number }).ph = Math.random() * 6.28; box.addChild(s);
          }
        }
        box.zIndex = -1e6; this.objects.addChild(box); this.poolStars = box; // 바닥 위 · 모든 것 아래
      } else if (!on && this.poolStars) { this.poolStars.destroy({ children: true }); this.poolStars = null; }
    }
    if (this.poolStars) { const tt = performance.now() / 1000; for (const s of this.poolStars.children) { const ph = (s as Graphics & { ph?: number }).ph; if (ph !== undefined) s.alpha = 0.35 + 0.65 * Math.abs(Math.sin(tt * 1.3 + ph)); } }
  }
  private dropPollT = 2;
  private pastT = 0;
  private pastShown = false;
  /** 54차: 이 구역에 떨어진 나눈 물건을 서버 목록과 맞춘다 — 새로 보이는 것은 놓고, 남이 주워 간 것은 치운다 */
  private async syncDrops() {
    const rows = await this.hooks.dropList?.();
    if (!rows || this.objects.destroyed) return;
    const ids = new Set(rows.map((r) => r.id));
    for (let k = this.loots.length - 1; k >= 0; k--) { const l = this.loots[k]; if (l.sid && !l.taking && !ids.has(l.sid)) { l.death = false; l.sprite.destroy({ children: true }); this.loots.splice(k, 1); } }
    for (let k = this.coins.length - 1; k >= 0; k--) { const c = this.coins[k]; if (c.sid && !c.taking && !ids.has(c.sid)) { c.sprite.destroy(); this.coins.splice(k, 1); } }
    for (const r of rows) {
      if (this.loots.some((l) => l.sid === r.id) || this.coins.some((c) => c.sid === r.id)) continue;
      if (r.kind === 'notes') { this.dropCoin(r.x - 0.3, r.y - 0.15, r.qty, false, true); const c = this.coins[this.coins.length - 1]; c.life = r.left + 30; c.claimed = false; c.sid = r.id; }
      else { const n0 = this.loots.length; this.dropLoot(r.x - 0.25, r.y - 0.2, r.item, r.left + 30); const l = this.loots[n0]; if (l) { l.sid = r.id; l.n = r.qty; } }
    }
  }
  private teleAt = -1;
  private zooAnimals: { s: Sprite; x: number; y: number; tx: number; ty: number; wait: number; pen: [number, number]; sp: number; ph: number; frames?: Texture[]; rest: boolean }[] = [];
  private updateZoo(dt: number) {
    for (const a of this.zooAnimals) {
      if (a.s.destroyed) continue;
      const dx = a.tx - a.x, dy = a.ty - a.y, d = Math.hypot(dx, dy);
      let walking = false;
      if (d < 0.05) {
        a.wait -= dt;
        if (a.wait <= 0) { a.tx = a.pen[0] + 1.4 + Math.random() * 3.2; a.ty = a.pen[1] + 1.4 + Math.random() * 4.2; a.rest = Math.random() < 0.4; a.wait = a.rest ? 6 + Math.random() * 10 : 2 + Math.random() * 5; } // 51차: 가끔 쉬는 모습 (풀 뜯기 · 엎드리기 · 앉아 먹기)
      } else {
        const st = Math.min(d, a.sp * dt);
        a.x += (dx / d) * st; a.y += (dy / d) * st; walking = true;
        const sdx = dx - dy; if (Math.abs(sdx) > 0.02) a.s.scale.x = sdx > 0 ? 1 : -1; // 화면에서 오른쪽으로 가면 오른쪽을 본다
      }
      const [x, y] = iso(a.x, a.y);
      a.ph += dt * (walking ? 5.5 : 0);
      if (a.frames) { const f = walking ? 1 + (Math.floor(a.ph / (Math.PI / 4)) % 8) : a.rest && a.wait > 0 ? 9 : 0; if (a.s.texture !== a.frames[f]) a.s.texture = a.frames[f]; }
      a.s.position.set(x, y);
      a.s.zIndex = a.x + a.y + 0.49;
    }
  }
  // ───── 46차: 모닥불 · 화톳불 · 대장간 화덕의 불꽃이 살아 움직인다 (불 혀 · 불티) ─────
  private liveFires: { g: Graphics; x: number; y: number; hw: number; base: number; top: number; n: number; seed: number; sparks: { x: number; y: number; vx: number; vy: number; life: number }[] }[] = [];
  private addFire(x: number, y: number, kind: string, z: number) {
    // 104차 새 불: 들판의 큰 모닥불 · 화로 · 불 그릇 · 나뭇가지 끝 · 줄기 · 쓰러진 몸 위 (위치는 그림이 정한 불 자리 — 바탕 높이 0)
    const more: Record<string, { hw: number; base: number; top: number; n: number }> = { pyre: { hw: 12, base: 0, top: 42, n: 8 }, brazier: { hw: 6, base: 0, top: 15, n: 5 }, bowl: { hw: 7.5, base: 0, top: 14, n: 5 }, branch: { hw: 3.2, base: 0, top: 12, n: 3 }, trunk: { hw: 4.5, base: 0, top: 15, n: 4 }, corpse: { hw: 4, base: 0, top: 10, n: 4 } };
    const spec = more[kind] ? more[kind] : kind === 'bonfire' ? { hw: 15, base: 7, top: 50, n: 9 } : kind === 'campfire' ? { hw: 5.5, base: 4, top: 16, n: 5 } : kind === 'anvil' ? { hw: 3.6, base: 5, top: 12, n: 4 } : { hw: 6.5, base: 40, top: 51, n: 6 };
    if (kind === 'anvil') x += 11; // 모루 옆 숯불 화로
    const g = new Graphics(); g.blendMode = 'add'; g.zIndex = z; g.eventMode = 'none';
    this.objects.addChild(g);
    this.liveFires.push({ g, x, y, ...spec, seed: Math.random() * 10, sparks: [] });
  }
  private updateFires(dt: number) {
    if (!this.liveFires.length) return;
    const t0 = this.time;
    const vx0 = -this.camera.x / this.zoom, vy0 = -this.camera.y / this.zoom, vw = this.app.screen.width / this.zoom, vh = this.app.screen.height / this.zoom;
    for (const f of this.liveFires) {
      if (f.g.destroyed) continue;
      const g = f.g;
      g.clear();
      if (f.x < vx0 - 60 || f.x > vx0 + vw + 60 || f.y < vy0 - 80 || f.y > vy0 + vh + 80) { f.sparks.length = 0; continue; } // 화면 밖은 쉰다
      const H = f.top - f.base, s0 = f.seed;
      for (let n = 0; n < f.n; n++) {
        const u = f.n === 1 ? 0 : n / (f.n - 1) * 2 - 1, dx = u * f.hw;
        const edge = 1 - u * u * 0.65;
        const hh = H * edge * (0.5 + 0.5 * Math.abs(Math.sin(t0 * (4.2 + n * 0.63) + n * 1.7 + s0)));
        const sway = Math.sin(t0 * (5.1 + n * 0.4) + n + s0) * f.hw * 0.18;
        const wd = Math.max(1.4, f.hw * 0.42 * edge);
        const col = Math.abs(u) < 0.25 ? 0xffb43a : Math.abs(u) < 0.6 ? 0xff6a1a : 0xd8321a;
        const bx = f.x + dx, by = f.y - f.base;
        g.moveTo(bx - wd, by).quadraticCurveTo(bx - wd * 0.6 + sway * 0.5, by - hh * 0.55, bx + sway, by - hh).quadraticCurveTo(bx + wd * 0.6 + sway * 0.5, by - hh * 0.55, bx + wd, by).closePath().fill({ color: col, alpha: 0.55 });
        if (Math.abs(u) < 0.5) g.moveTo(bx - wd * 0.45, by).quadraticCurveTo(bx + sway * 0.4, by - hh * 0.5, bx + sway * 0.7, by - hh * 0.7).quadraticCurveTo(bx + sway * 0.3, by - hh * 0.3, bx + wd * 0.45, by).closePath().fill({ color: 0xfff0b0, alpha: 0.5 });
      }
      if (Math.random() < dt * (f.n + 2)) f.sparks.push({ x: f.x + (Math.random() - 0.5) * f.hw * 1.4, y: f.y - f.base - H * 0.5, vx: (Math.random() - 0.5) * 12, vy: -30 - Math.random() * 35, life: 0.7 + Math.random() * 0.8 });
      f.sparks = f.sparks.filter((p) => (p.life -= dt) > 0);
      for (const p of f.sparks) { p.x += p.vx * dt + Math.sin(t0 * 7 + p.y) * 0.3; p.y += p.vy * dt; g.rect(Math.round(p.x), Math.round(p.y), 1.5, 1.5).fill({ color: p.life > 0.5 ? 0xffd26a : 0xff5a1a, alpha: Math.min(1, p.life * 1.6) }); }
    }
  }
  private setupChimney() {
    const b = this.zone.buildings.find((x) => x.hk === 'smithy');
    if (!b) return;
    const [ci, cj, cz] = smithyChimney(b);
    const [x, y0] = iso(ci, cj);
    const y = y0 - cz;
    const z = b.i0 + b.w + b.j0 + b.d + 0.6;
    const g = new Graphics(); g.blendMode = 'add'; g.zIndex = z; g.eventMode = 'none';
    const glow = new Sprite(this.glowTex()); glow.anchor.set(0.5); glow.tint = 0xff3a1a; glow.blendMode = 'add'; glow.position.set(x, y - 16); glow.zIndex = z - 0.01; glow.eventMode = 'none';
    this.objects.addChild(glow, g);
    this.chimFx = { g, glow, x, y, sparks: [] };
  }
  private updateChimney(dt: number) {
    const fx = this.chimFx;
    if (!fx || fx.g.destroyed) { this.chimFx = null; return; }
    const t0 = this.time, g = fx.g;
    const fl = 0.75 + 0.25 * Math.sin(t0 * 8.3) * Math.sin(t0 * 4.1 + 1);
    fx.glow.alpha = 0.45 + 0.3 * fl; fx.glow.scale.set(1.1 + 0.2 * fl, 1.4 + 0.3 * fl);
    g.clear();
    // 불꽃 혀: 붉은 것이 길게, 가운데는 누런 심지
    for (let n = 0; n < 7; n++) {
      const dx = -9 + n * 3, hh = 22 + 20 * Math.abs(Math.sin(t0 * (4.5 + n * 0.7) + n * 1.9)) + (n === 3 ? 14 : 0);
      const col = n === 3 ? 0xff8a2a : n % 2 ? 0xff3a1a : 0xc81e10;
      g.moveTo(fx.x + dx - 3.5, fx.y).quadraticCurveTo(fx.x + dx - 3 + Math.sin(t0 * 6 + n) * 3, fx.y - hh * 0.55, fx.x + dx + Math.sin(t0 * 4 + n * 2) * 4, fx.y - hh).quadraticCurveTo(fx.x + dx + 3, fx.y - hh * 0.45, fx.x + dx + 3.5, fx.y).fill({ color: col, alpha: 0.6 });
    }
    // 불티: 위로 날아오르다 사그라진다
    if (Math.random() < dt * 9) fx.sparks.push({ x: fx.x + (Math.random() - 0.5) * 10, y: fx.y - 10, vx: (Math.random() - 0.3) * 14, vy: -40 - Math.random() * 40, life: 1 + Math.random() * 0.8 });
    fx.sparks = fx.sparks.filter((p) => (p.life -= dt) > 0);
    for (const p of fx.sparks) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 8 * dt; g.rect(Math.round(p.x), Math.round(p.y), 2, 2).fill({ color: p.life > 0.6 ? 0xffd26a : 0xff5a1a, alpha: Math.min(1, p.life) }); }
  }
  private gkFx: { king: Walker; eyes: Sprite[]; blinkT: number; blinkOn: number; breathIn: boolean; fires: { g: Graphics; glow: Sprite; pool: Sprite; x: number; y: number; seed: number }[] } | null = null;
  private setupGoatFx(king: Walker) {
    const eyes = [-1, 1].map(() => { const e = new Sprite(this.glowTex()); e.anchor.set(0.5); e.tint = 0xff3a22; e.blendMode = 'add'; e.scale.set(0.22, 0.14); e.eventMode = 'none'; this.objects.addChild(e); return e; });
    const fires: NonNullable<typeof this.gkFx>['fires'] = [];
    for (const f of this.zone.interior?.furn ?? []) {
      if (f.kind !== 'gkbrazier') continue;
      const [x, y0] = iso(f.i + 0.5, f.j + 0.5);
      const y = y0 - (f.h - 6);
      const g = new Graphics(); g.blendMode = 'add'; g.zIndex = f.i + f.j + 1.2; g.eventMode = 'none';
      const glow = new Sprite(this.glowTex()); glow.anchor.set(0.5); glow.tint = 0xff6a2a; glow.blendMode = 'add'; glow.position.set(x, y - 14); glow.zIndex = f.i + f.j + 1.1; glow.eventMode = 'none';
      const pool = new Sprite(this.glowTex()); pool.anchor.set(0.5); pool.tint = 0xff4a1a; pool.blendMode = 'add'; pool.position.set(x, y0 + 4); pool.zIndex = -50; pool.eventMode = 'none';
      this.objects.addChild(pool, glow, g);
      fires.push({ g, glow, pool, x, y, seed: f.i * 3 + f.j });
    }
    this.gkFx = { king, eyes, blinkT: 3 + Math.random() * 3, blinkOn: 0, breathIn: false, fires };
  }
  private updateGoatFx(dt: number) {
    const fx = this.gkFx;
    if (!fx) return;
    const k = fx.king, t0 = this.time;
    if (k.sprite.destroyed) { this.gkFx = null; return; }
    // 숨: 천천히 들이쉬고 내쉰다 (넘나드는 자리에서 떨리지 않게 문턱을 둘로)
    const br = Math.sin(t0 * 0.9);
    if (br > 0.25) fx.breathIn = true; else if (br < -0.25) fx.breathIn = false;
    // 깜빡임: 몇 초에 한 번, 아주 잠깐
    fx.blinkT -= dt;
    if (fx.blinkT <= 0) { fx.blinkOn = 0.14; fx.blinkT = 3.5 + Math.random() * 4.5; if (Math.random() < 0.25) fx.blinkT = 0.3; }
    if (fx.blinkOn > 0) fx.blinkOn -= dt;
    const blink = fx.blinkOn > 0;
    if (gkAnim && k.cs?.frames.size) k.sprite.texture = gkAnim[(fx.breathIn ? 1 : 0) + (blink ? 2 : 0)];
    // 붉은 눈빛 (기본 그림일 때만 — 관리자 그림은 눈 자리를 모른다)
    const [sx, sy] = iso(k.x, k.y);
    fx.eyes.forEach((e, n) => {
      e.visible = !!gkAnim && !blink && k.sprite.visible;
      e.position.set(sx + (n ? 10.3 : -10.3), sy - GK_LIFT - 227 - (fx.breathIn ? 1 : 0));
      e.alpha = 0.4 + 0.22 * Math.sin(t0 * 3.3 + n) + 0.12 * Math.sin(t0 * 11.7 + n * 2);
      e.zIndex = k.sprite.zIndex + 0.01;
    });
    // 화로: 일렁이는 불꽃 혀 · 빛무리 · 바닥의 붉은 빛
    for (const f of fx.fires) {
      const fl = 0.8 + 0.2 * Math.sin(t0 * 9.1 + f.seed) * Math.sin(t0 * 5.3 + f.seed * 2);
      f.glow.alpha = 0.35 + 0.25 * fl; f.glow.scale.set(0.9 + 0.15 * fl, 0.8 + 0.15 * fl);
      f.pool.alpha = 0.16 + 0.1 * fl; f.pool.scale.set(2.6 + 0.3 * fl, 1.2 + 0.15 * fl);
      const g = f.g; g.clear();
      for (let n = 0; n < 5; n++) {
        const dx = -7 + n * 3.5, hh = 10 + 9 * Math.abs(Math.sin(t0 * (6 + n) + f.seed + n * 1.7)) + (n === 2 ? 6 : 0);
        const col = n === 2 ? 0xffc04a : n % 2 ? 0xff5a2a : 0xd8301e;
        g.moveTo(f.x + dx - 3, f.y).quadraticCurveTo(f.x + dx - 2 + Math.sin(t0 * 7 + n) * 2, f.y - hh * 0.6, f.x + dx + Math.sin(t0 * 5 + n) * 2.5, f.y - hh).quadraticCurveTo(f.x + dx + 2, f.y - hh * 0.5, f.x + dx + 3, f.y).fill({ color: col, alpha: 0.55 });
      }
    }
  }
  /** 48차 층을 거니는 염소대왕: 휴식 마을을 천천히 돌다 몇 분 뒤 재 속으로 사라진다. 싸우지 않고, 말을 걸면 묻고 답하기 */
  private spawnGkWalk() {
    const h = this.zone.hell;
    if (!h || this.zone.interior || this.dead || this.walkers.some((x) => x.kind === 'goatking' || x.kind === 'gkwalk')) return;
    const vs = h.villages ?? [h.rest];
    const v = vs[Math.floor(Math.random() * vs.length)];
    const to = randomWalkTileNear(this.zone, Math.floor(v.i), Math.floor(v.j), Math.max(2, Math.floor(v.r) - 1));
    if (!to) return;
    const w = this.makeWalker(GOAT_KING_WALK, to[0], to[1], 'gkwalk');
    w.mut = 'gkwalk'; // 51차: 마을을 거닐며 혼잣말
    w.maxHp = w.hp = 99999;
    w.speed = 0.85; w.size = 1.3; w.wait = 3;
    w.home = [Math.floor(v.i), Math.floor(v.j)];
    w.leaveT = 240 + Math.random() * 120;
    this.walkers.push(w);
    this.spawnGrete(w, true); // 59차: 몸종 그레테가 뒤를 따른다
    for (let k = 0; k < 16; k++) { const a = Math.random() * Math.PI * 2, v = 20 + Math.random() * 40; const [sx, sy] = iso(w.x, w.y); this.sparks.push({ x: sx, y: sy - 30, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.4, t: 0.5 + Math.random() * 0.3, col: 0xd8b040 }); }
    this.hooks.notice(t().gkWalkArrive);
  }
  private thinkGkWalk(w: Walker, moving: boolean, dt: number) {
    const p = this.player, d = Math.hypot(p.x - w.x, p.y - w.y);
    if ((w.leaveT = (w.leaveT ?? 0) - dt) <= 0 && d > 3) {
      { const [sx, sy] = iso(w.x, w.y); for (let k = 0; k < 16; k++) { const a = Math.random() * Math.PI * 2, v = 20 + Math.random() * 40; this.sparks.push({ x: sx, y: sy - 30, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.4, t: 0.5 + Math.random() * 0.3, col: 0xd8b040 }); } }
      if (d < 12) this.hooks.notice(t().gkWalkLeave);
      for (const gw of this.walkers.filter((x) => x.kind === 'grete')) this.removeWalker(gw); // 59차: 몸종도 함께 사라진다
      this.removeWalker(w);
      this.gkVisitT = 900 + Math.random() * 900; // 한참 뒤 또
      return;
    }
    if (d < 4 && !w.karmaSaid && !w.bubble) { // 52차: 마주친 영혼에게 업 비율 한마디 (한 번)
      w.karmaSaid = true;
      const pct = Math.round(this.hooks.karmaPct()), L = t();
      const pool = L.gkWalkKarma[pct < 20 ? 0 : pct < 50 ? 1 : pct < 80 ? 2 : 3];
      w.dir = dirFromTile(p.x - w.x, p.y - w.y, w.dir);
      this.bubble(w, pool[Math.floor(Math.random() * pool.length)].replace('{p}', String(pct)));
      if (w.bubble) w.bubbleT = 4.5;
    }
    if (d < 6 && !w.bubble && Math.random() < dt * 0.05) { const c = t().gkWalkIdle; this.bubble(w, c[Math.floor(Math.random() * c.length)]); }
    if (d < 2.2 && !moving) { w.dir = dirFromTile(p.x - w.x, p.y - w.y, w.dir); return; }
    // 114차: 몸종 그레테가 처지면 멈춰 서서 기다린다 (대왕 혼자 마을 밖을 거닐지 않게)
    const gr = this.walkers.find((x) => x.kind === 'grete' && x.speed > 0);
    if (gr && Math.hypot(gr.x - w.x, gr.y - w.y) > 4) { w.path = []; w.wait = Math.max(w.wait, 0.6); w.dir = dirFromTile(gr.x - w.x, gr.y - w.y, w.dir); return; }
    w.wait -= dt;
    if (!moving && w.wait <= 0) {
      const to = randomWalkTileNear(this.zone, w.home[0], w.home[1], 7);
      if (to) w.path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), to[0], to[1]) ?? [];
      w.wait = 4 + Math.random() * 6;
    }
  }
  // ───────── 60차: 칠흑 (8층부터) · 떠도는 반딧불이 · 길들인 짐승 · 볼프람 ─────────
  private darkOn = false;
  private darkRows = new Map<number, Graphics>();
  private lantern = false;
  private lampGlow: Sprite | null = null;
  private ffCheckT = -1;
  private petDue = -1;
  private wolfDone = false;
  private darkWarned = false;
  private darkProps: { s: Sprite; i: number; j: number }[] = [];
  private wolf: { g: Walker; f: Walker; t: number; step: number } | null = null;
  /** 반딧불이 등롱을 들었나 (가방에 있으면 둘레를 비춘다) */
  setLantern(on: boolean) { this.lantern = on; }
  private darkTile(i: number, j: number) {
    const d = this.zone.hell?.dark, W = this.zone.W;
    if (!d || i < 0 || j < 0 || i >= W || j >= this.zone.H) return false;
    return d[j * W + i] === 1;
  }
  /** 이 점의 어둠 (0 보인다 ~ 1 칠흑): 칠흑 칸이면 내 둘레 빛(등롱이 있으면 넓게)만큼 걷힌다
   *  94차: 등롱 빛은 칠흑에 들어서면 천천히 넓어지고(lampR), 가장자리는 길게 번진다 — 산 순간 구역 전체가 환해지는 것처럼 보이지 않게 */
  private lampR = 0.9;
  private darkA(x: number, y: number) {
    if (!this.darkTile(Math.floor(x), Math.floor(y))) return 0;
    const p = this.player, r0 = this.lampR, soft = this.lantern ? 2.4 : 1.1;
    return Math.max(0, Math.min(1, (Math.hypot(x - p.x, y - p.y) - r0) / soft));
  }
  /** 94차: 칸마다 어둠이 천천히 걷히고(약 1초) 천천히 되돌아온다(약 2초) — 바닥 · 기둥 따로 */
  private darkCurG: Float32Array | null = null;
  private darkCurV: Float32Array | null = null;
  private updateHell60(dt: number) {
    const h = this.zone.hell!;
    this.shardGlows.forEach((gl, k) => { if (!gl.destroyed) gl.alpha = 0.32 + 0.16 * Math.sin(this.time * 1.7 + k * 1.3); });
    // ① 칠흑: 칸마다 바닥 마름모부터 사람 키 넘게 검은 기둥 (줄(i+j)마다 그래픽 하나 — 앞줄의 것이 뒷줄을 가린다)
    this.darkOn = !!h.dark && !this.zone.interior;
    if (this.darkOn) {
      const v = this.visibleRange(false), H = 104;
      const i0 = Math.max(0, Math.floor(v.i0) - 1), i1 = Math.min(this.zone.W - 1, Math.ceil(v.i1) + 4), j0 = Math.max(0, Math.floor(v.j0) - 1), j1 = Math.min(this.zone.H - 1, Math.ceil(v.j1) + 4);
      const used = new Set<number>();
      // 바닥 마름모는 땅 위 거리로, 그 위로 솟은 기둥은 화면 위 거리로 걷는다 — 내 앞(아래쪽) 칸의 기둥이 내 몸과 빛을 가리지 않게
      const pl = this.player, [lx0, ly0] = iso(pl.x, pl.y), lcx = lx0, lcy = ly0 - 30;
      const inDark = this.darkTile(Math.floor(pl.x), Math.floor(pl.y));
      // 등롱: 칠흑 속에서 2초쯤 걸려 빛이 자란다 (나오면 줄어든다) · 불꽃처럼 조금 흔들린다
      const lampWant = this.lantern ? (inDark ? 2.3 : 1.2) : 0.9;
      this.lampR += (lampWant - this.lampR) * Math.min(1, dt * (lampWant > this.lampR ? 0.8 : 1.6));
      const r0 = this.lampR + (this.lantern ? Math.sin(this.time * 7.3) * 0.06 + Math.sin(this.time * 2.1) * 0.05 : 0), soft = this.lantern ? 2.4 : 1.1;
      const NW = this.zone.W * this.zone.H;
      if (!this.darkCurG || this.darkCurG.length !== NW) { this.darkCurG = new Float32Array(NW).fill(1); this.darkCurV = new Float32Array(NW).fill(1); }
      const curG = this.darkCurG, curV = this.darkCurV!;
      const ease = (cur: number, want: number) => cur + (want - cur) * Math.min(1, dt * (want < cur ? 1.15 : 0.55));
      const scr = (x0: number, x1: number, y0: number, y1: number) => { const dx = lcx < x0 ? x0 - lcx : lcx > x1 ? lcx - x1 : 0, dy = lcy < y0 ? y0 - lcy : lcy > y1 ? lcy - y1 : 0; return Math.max(0, Math.min(1, (Math.hypot(dx / 45, dy / 22.6) - r0) / soft)); };
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        if (!this.darkTile(i, j)) continue;
        const [nx, ny] = iso(i, j), [ex, ey] = iso(i + 1, j), [sx, sy] = iso(i + 1, j + 1), [wx, wy] = iso(i, j + 1);
        const k0 = j * this.zone.W + i;
        const aG = curG[k0] = ease(curG[k0], this.darkA(i + 0.5, j + 0.5)), aV = curV[k0] = ease(curV[k0], scr(wx, ex, ny - H, ey));
        if (aG <= 0.02 && aV <= 0.02) continue;
        const r = i + j;
        let g = this.darkRows.get(r);
        if (!g) { g = new Graphics(); g.eventMode = 'none'; g.zIndex = r + 0.995; this.objects.addChild(g); this.darkRows.set(r, g); }
        if (!used.has(r)) { g.clear(); used.add(r); g.visible = true; }
        // 93차: 단단한 검은 기둥이 '깨진 그래픽'처럼 보였다 — 위로 갈수록 옅어지는 검은 안개 · 가장자리 칸은 반쯤만 (경계가 번진다)
        const edge = !this.darkTile(i - 1, j) || !this.darkTile(i + 1, j) || !this.darkTile(i, j - 1) || !this.darkTile(i, j + 1);
        const ek = edge ? 0.62 : 1;
        if (aG > 0.02) g.poly([nx, ny, ex, ey, sx, sy, wx, wy]).fill({ color: 0x050308, alpha: aG * (edge ? 0.8 : 1) });
        if (aV > 0.02) for (const [z0, z1, k] of [[0, 34, 0.92], [34, 62, 0.7], [62, 84, 0.45], [84, H, 0.22]] as const) g.poly([wx, wy - z0, nx, ny - z0, ex, ey - z0, ex, ey - z1, nx, ny - z1, wx, wy - z1]).fill({ color: 0x050308, alpha: aV * k * ek });
      }
      for (const [r, g] of this.darkRows) if (!used.has(r)) { g.clear(); g.visible = false; }
      for (const q of this.darkProps) if (!q.s.destroyed) q.s.renderable = curG[q.j * this.zone.W + q.i] < 0.6;
      if (!this.lantern && !this.darkWarned && this.darkTile(Math.floor(this.player.x), Math.floor(this.player.y))) { this.darkWarned = true; this.hooks.notice(t().darkNoLamp); }
      // 등롱의 빛: 칠흑 가까이에서만 내 손에 연둣빛
      const p = this.player, near = this.lantern && (this.darkTile(Math.floor(p.x), Math.floor(p.y)) || this.darkTile(Math.floor(p.x) + 2, Math.floor(p.y)) || this.darkTile(Math.floor(p.x), Math.floor(p.y) + 2) || this.darkTile(Math.floor(p.x) - 2, Math.floor(p.y)) || this.darkTile(Math.floor(p.x), Math.floor(p.y) - 2));
      if (near && !this.lampGlow) { const g = new Sprite(this.glowTex()); g.anchor.set(0.5); g.blendMode = 'add'; g.eventMode = 'none'; g.tint = 0xc8ff7a; this.objects.addChild(g); this.lampGlow = g; }
      if (this.lampGlow) { this.lampGlow.visible = !!near && !this.dead; const [lx, ly] = iso(p.x, p.y); this.lampGlow.position.set(lx + 8, ly - 26); this.lampGlow.scale.set(1.5 + Math.sin(this.time * 5) * 0.05); this.lampGlow.alpha = 0.34; this.lampGlow.zIndex = p.x + p.y + 0.01; }
    } else if (this.darkRows.size) { for (const g of this.darkRows.values()) g.destroy(); this.darkRows.clear(); }
    // ② 반딧불이: 90분마다 다른 층으로 (바로 앞의 층과는 늘 다르다) — 이 층 차례면 마을에 떠 있다
    if (this.ffCheckT > 0 && (this.ffCheckT -= dt) <= 0) {
      this.ffCheckT = 20;
      const ff = this.walkers.find((x) => x.kind === 'firefly');
      const here = fireflyFloor() === h.floor && !this.zone.interior;
      if (here && !ff) this.spawnFirefly();
      else if (!here && ff && Math.hypot(ff.x - this.player.x, ff.y - this.player.y) > 6) { this.burst(ff.x, ff.y, 0xd8ff6a, 10); this.removeWalker(ff); }
    }
    // ③ 길들인 짐승: 구역을 옮기면 곁으로 따라온다
    if (this.petDue > 0 && (this.petDue -= dt) <= 0) {
      this.petDue = -1;
      const pt = this.hooks.petNow();
      if (pt && pt.until > Date.now() && !this.zone.interior && !this.walkers.some((x) => x.petKey)) this.summonPet(pt.key, (pt.until - Date.now()) / 1000);
    }
    // ④ 볼프람
    if (this.wolf) this.updateWolfram(dt);
    // ⑤ 60차 3단계 13층 무형귀: 가끔 다른 몸으로 흘러내리듯 바뀐다
    for (const w of this.walkers) {
      if (w.mdef?.key !== 'formless' || w.down > 0 || w.morphT === undefined) continue;
      if ((w.morphT -= dt) > 0) continue;
      w.morphT = 12 + Math.random() * 14;
      const { look, weapon } = this.formlessShape();
      this.burst(w.x, w.y, 0x6a4aaa, 14);
      this.dress(w, look, weapon, []);
      if (!w.bubble && Math.random() < 0.4) { const c = t().formlessMorph; this.bubble(w, c[Math.floor(Math.random() * c.length)]); }
    }
  }
  private spawnFirefly() {
    const h = this.zone.hell!;
    const vs = h.villages ?? [h.rest];
    const gk = this.walkers.find((x) => x.kind === 'gkwalk');
    const v = vs[Math.floor(Math.random() * vs.length)];
    const c = gk ? gk.home : [Math.floor(v.i), Math.floor(v.j)];
    const to = randomWalkTileNear(this.zone, c[0], c[1], 5);
    if (!to) return;
    const w = this.makeWalker(FIREFLY_LOOK, to[0], to[1], 'firefly');
    w.maxHp = w.hp = 99999; w.speed = 0.55; w.wait = 2; w.drift = true;
    w.home = [c[0], c[1]];
    const g = new Sprite(this.glowTex()); g.anchor.set(0.5); g.blendMode = 'add'; g.eventMode = 'none'; g.tint = 0xd8ff6a; this.objects.addChild(g); w.ffGlow = g;
    this.walkers.push(w);
  }
  private thinkFirefly(w: Walker, moving: boolean, dt: number) {
    const p = this.player, d = Math.hypot(p.x - w.x, p.y - w.y);
    w.target = null;
    const g = w.ffGlow;
    if (g && !g.destroyed) {
      const [sx, sy] = iso(w.x, w.y);
      const fl = this.wolf?.f === w ? (Math.sin(this.time * 23) > 0.2 ? 1 : 0.15) : 0.75 + Math.sin(this.time * 2.4 + w.home[0]) * 0.25; // 볼프람 앞에선 깜빡인다
      const hov = 14 + Math.sin(this.time * 2.1 + w.home[0]) * 3; g.position.set(sx + (w.dir === 'sw' || w.dir === 'w' || w.dir === 'nw' ? 6 : -6), sy - 26 - hov); g.scale.set(0.55 + fl * 0.25); g.alpha = 0.7 * fl; g.zIndex = w.x + w.y + 0.02; g.visible = w.sprite.visible;
    }
    if (this.wolf?.f === w) { w.path = []; w.dir = dirFromTile(this.wolf.g.x - w.x, this.wolf.g.y - w.y, w.dir); return; }
    if (!w.bubble && d < 7 && Math.random() < dt * 0.05) { const c = t().fireflyIdle; this.bubble(w, c[Math.floor(Math.random() * c.length)]); }
    if (w.wait > 5) { w.wait -= dt; if (d < 4) w.dir = dirFromTile(p.x - w.x, p.y - w.y, w.dir); return; }
    if (!moving && d < 2.4) { w.dir = dirFromTile(p.x - w.x, p.y - w.y, w.dir); return; }
    const gk = this.walkers.find((x) => x.kind === 'gkwalk');
    if (gk && Math.random() < dt * 0.2) w.home = [Math.floor(gk.x), Math.floor(gk.y)]; // 염소대왕의 걸음 쪽으로 저도 모르게 흘러간다
    w.wait -= dt;
    if (!moving && w.wait <= 0) {
      const to = randomWalkTileNear(this.zone, w.home[0], w.home[1], 6);
      if (to) w.path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), to[0], to[1]) ?? [];
      w.wait = 3 + Math.random() * 5;
    }
  }
  private startWolfram(g: Walker, f: Walker) {
    this.wolfDone = true;
    this.wolf = { g, f, t: 0, step: 0 };
    g.path = []; f.path = [];
    const gk = this.walkers.find((x) => x.kind === 'gkwalk');
    if (gk) { gk.path = []; gk.wait = 20; }
  }
  private updateWolfram(dt: number) {
    const e = this.wolf!, L = t();
    if (e.g.sprite.destroyed || e.f.sprite.destroyed) { this.wolf = null; return; }
    e.t += dt;
    const gk = this.walkers.find((x) => x.kind === 'gkwalk');
    if (gk) { gk.path = []; gk.wait = Math.max(gk.wait, 3); }
    const say = (w: Walker, s: string, secs: number) => { this.bubble(w, s); if (w.bubble) w.bubbleT = secs; };
    const at = [0, 3.2, 6, 9.6, 13, 16.5];
    while (e.step < at.length && e.t >= at[e.step]) {
      const k = e.step++;
      if (k === 0) say(e.g, L.wolframLines[0], 3);
      else if (k === 1) say(e.f, L.wolframFly[0], 2.6);
      else if (k === 2) say(e.g, L.wolframLines[1], 3.4);
      else if (k === 3) say(e.g, L.wolframLines[2], 3.2);
      else if (k === 4 && gk) say(gk, L.wolframGk, 3.4);
      else if (k === 5) { say(e.f, L.wolframFly[1], 2.4); e.g.wait = 1; this.wolf = null; return; }
    }
  }
  /** 60차 루카의 주문서: 지금 노리는(또는 곁의) 괴물 — 층주 · 필드 보스는 안 된다 */
  tameTarget(): { key: string; name: string; hp: number; maxHp: number; boss: boolean; far: boolean } | null {
    const p = this.player;
    let w: Walker | null = p.target && p.target.mdef && p.target.down <= 0 ? p.target : null;
    if (!w) { let bd = 3; for (const o of this.walkers) { if (!o.mdef || o.down > 0 || o.sprite.destroyed) continue; const d = Math.hypot(o.x - p.x, o.y - p.y); if (d < bd) { bd = d; w = o; } } }
    if (!w || !w.mdef) return null;
    this.tameW = w;
    return { key: w.mdef.key, name: w.mdef.name[lang()], hp: w.hp, maxHp: w.maxHp, boss: !!w.mdef.boss || !!w.fb || !!FB[w.mdef.key], far: Math.hypot(w.x - p.x, w.y - p.y) > 4.5 };
  }
  private tameW: Walker | null = null;
  /** 주문서를 읽은 결과: 길들였으면 그 자리에서 내 짐승이 되고, 못 했으면 화가 나서 덤빈다 */
  tameApply(ok: boolean, secs: number): boolean {
    const w = this.tameW; this.tameW = null;
    if (!w || w.sprite.destroyed || w.down > 0 || !w.mdef) return false;
    const L = t();
    this.burst(w.x, w.y, ok ? 0xd8c890 : 0xff3a2a, 14);
    if (!ok) { w.untilHit = false; w.target = this.player; w.repathT = 0; w.atkT = 0.2; const c = L.tameFailBark; this.bubble(w, c[Math.floor(Math.random() * c.length)]); return false; }
    const hpFrac = w.hp / w.maxHp, x = Math.floor(w.x), y = Math.floor(w.y), key = w.mdef.key;
    for (const o of this.walkers) if (o.target === w) o.target = null;
    if (this.player.target === w) this.player.target = null;
    this.removeWalker(w);
    this.summonPet(key, secs, hpFrac, [x, y]);
    return true;
  }
  /** 길들인 짐승을 곁에 세운다 (괴물 모습 그대로 · 싸움은 마리오네트와 같은 틀 — 괴물이 아니라서 다시 태어나지 않는다) */
  summonPet(key: string, secs: number, hpFrac = 1, at?: [number, number]) {
    const m = MONSTERS[key];
    if (!m || !this.zone.hell || this.zone.interior) return;
    const p = this.player, f = this.zone.hell.floor;
    const spot = at ?? randomWalkTileNear(this.zone, Math.floor(p.x), Math.floor(p.y), 2, ['walk', 'lot', 'park', 'soi', 'cross']) ?? [Math.floor(p.x), Math.floor(p.y)];
    const w = this.makeWalker(this.monsterLook(m), spot[0], spot[1], 'marionette', m.weapon === undefined ? null : m.weapon ?? null);
    w.size = m.scale;
    w.maxHp = Math.round(m.hp * (1 + 0.25 * Math.min(f - 1, 7) + 0.05 * Math.max(0, f - 8)) * floorCurve(f).hp); // 78차: 괴물과 같은 곡선
    w.hp = Math.max(1, Math.round(w.maxHp * Math.max(0.35, hpFrac)));
    w.speed = Math.max(0.9, m.speed);
    const mul = hellDmgMul(f) * floorCurve(f).dmg;
    w.marion = { left: secs, dmg: [Math.round(m.dmg[0] * mul), Math.round(m.dmg[1] * mul)] };
    w.petKey = key; w.petName = m.name[lang()];
    w.home = [spot[0], spot[1]]; w.dir = p.dir;
    if (m.ghost) w.sprite.alpha = 0.72;
    this.walkers.push(w);
    const hi = t().petHi; this.bubble(w, hi[Math.floor(Math.random() * hi.length)]);
  }
  /** 59차 그레테: 염소대왕 곁 (판관석 아래에 서 있거나, 층을 거닐 때는 몇 걸음 뒤를 따른다) */
  private spawnGrete(gk: Walker, follow: boolean) {
    const at = this.nearestWalkable(Math.floor(gk.x) + (follow ? 1 : 3), Math.floor(gk.y) + (follow ? 1 : 2));
    if (!at) return null;
    const w = this.makeWalker(GRETE_LOOK, at[0], at[1], 'grete');
    w.maxHp = w.hp = 99999;
    w.speed = follow ? 0.95 : 0; w.wait = follow ? 1 : 1e9; w.dir = 'sw';
    w.home = [at[0], at[1]];
    this.walkers.push(w);
    return w;
  }
  private thinkGrete(w: Walker, moving: boolean, dt: number) {
    const p = this.player, d = Math.hypot(p.x - w.x, p.y - w.y);
    w.target = null;
    if (this.wolf?.g === w) { w.path = []; w.dir = dirFromTile(this.wolf.f.x - w.x, this.wolf.f.y - w.y, w.dir); return; } // 60차: 볼프람 앞에서 멈춰 선다
    if (w.speed > 0 && !this.wolfDone) { // 60차: 거니는 염소대왕 곁에서 반딧불이를 마주치면
      const ff = this.walkers.find((x) => x.kind === 'firefly');
      if (ff && Math.hypot(ff.x - w.x, ff.y - w.y) < 5 && d < 13 && Math.random() < dt * 0.3) { this.startWolfram(w, ff); return; }
    }
    if (!w.bubble && d < 5 && Math.random() < dt * 0.06) { const c = t().greteWhisper; this.bubble(w, c[Math.floor(Math.random() * c.length)]); } // 속삭임
    if (w.speed === 0) { if (d < 6) w.dir = dirFromTile(p.x - w.x, p.y - w.y, w.dir); return; } // 판관석 아래에 서 있는 그레테
    if (w.wait > 5) { w.wait -= dt; if (d < 4) w.dir = dirFromTile(p.x - w.x, p.y - w.y, w.dir); return; } // 내가 말을 거는 동안은 멈춰 선다
    const gk = this.walkers.find((x) => x.kind === 'gkwalk');
    if (!gk) return;
    const g = Math.hypot(gk.x - w.x, gk.y - w.y);
    // 114차: 대왕 곁을 떠나지 않는다 — 길을 못 찾아 처지거나(3초) 열 칸 넘게 벌어지면 대왕 곁에 다시 선다 (족쇄에 묶인 몸종)
    w.lagT = g > 4 ? (w.lagT ?? 0) + dt : 0;
    if (g > 10 || w.lagT > 3) {
      const at = this.nearestWalkable(Math.floor(gk.x) + 1, Math.floor(gk.y) + 1);
      if (at) { w.x = at[0] + 0.5; w.y = at[1] + 0.5; w.path = []; w.lagT = 0; const [sx, sy] = iso(w.x, w.y); for (let k = 0; k < 10; k++) { const a = Math.random() * Math.PI * 2, v = 14 + Math.random() * 26; this.sparks.push({ x: sx, y: sy - 24, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.4, t: 0.4 + Math.random() * 0.3, col: 0x9a7ab8 }); } }
      return;
    }
    w.wait -= dt;
    if (g > 2.2 && (w.wait <= 0 || !moving)) {
      w.wait = 0.7;
      const path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), Math.floor(gk.x), Math.floor(gk.y));
      if (path) w.path = path.slice(0, Math.max(1, path.length - 2));
    } else if (!moving && g <= 2.2) w.dir = dirFromTile(gk.x - w.x, gk.y - w.y, w.dir);
  }
  private placeGoatKing(i: number, j: number) {
    const w = this.makeWalker(this.npcLook('passer'), i, j, 'goatking');
    w.dressId = -1; // 사람 옷을 입히지 않는다
    w.maxHp = w.hp = 99999;
    w.speed = 0; w.wait = 1e9; w.dir = 'sw';
    w.size = 1; // 32차: 그림 자체가 열두 길 거인 (옥좌에 앉아 사람 다섯 길)
    w.x += 0.5; w.y += 0.5; // 단 한가운데보다 조금 앞으로 (옥좌 등받이가 모서리 벽에 닿게)
    this.walkers.push(w);
    void goatKingSet().then((cs) => { if (cs && !w.sprite.destroyed) w.cs = cs; });
    return w;
  }
  /** 33차 환전상 오볼로: 붉은 피부 · 검붉은 두건 로브 · 박쥐 날개 · 뿔 · 끝이 세모난 꼬리. 환전 탁자 뒤에 선다 (싸우지 않는다) */
  private placeChanger(i: number, j: number) {
    // 43차: 환전상 오볼로 전용 3D 몸 (붉은 살 · 검은 로브 금 테두리 · 외알 안경 · 접힌 박쥐 날개 · 꼬리를 몸에 함께) — 서 있으면 가끔 동전을 센다
    const w = this.makeWalker(OBOLO_LOOK, i, j, 'changer');
    w.maxHp = w.hp = 99999;
    w.speed = 0; w.wait = 1e9; w.dir = 'sw';
    this.walkers.push(w);
    return w;
  }
  private thinkChanger(w: Walker, dt: number) {
    const p = this.player, d = Math.hypot(p.x - w.x, p.y - w.y);
    w.target = null; w.path = [];
    if (d < 6) w.dir = p.x - w.x >= p.y - w.y ? 'se' : 'sw';
    if (d < 9 && !w.bubble && Math.random() < dt * 0.05) { const c = t().xchIdle; this.bubble(w, c[Math.floor(Math.random() * c.length)]); }
  }
  private thinkGoatKing(w: Walker, dt: number) {
    const p = this.player, d = Math.hypot(p.x - w.x, p.y - w.y);
    w.target = null; w.path = [];
    if (d < 8 && !w.bubble && Math.random() < dt * 0.03) { const c = t().gkIdle; this.bubble(w, c[Math.floor(Math.random() * c.length)]); }
  }
  private spawnFieldBosses() {
    for (const sp of this.hooks.fieldBoss(this.zone.id)) {
      const def = FB[sp.key];
      if (!def || this.walkers.some((w) => w.fb === sp.key)) continue;
      let at: [number, number] | null = sp.i !== undefined && sp.j !== undefined && walkable(this.zone, sp.i, sp.j) ? [sp.i, sp.j] : null;
      if (!at) at = this.fieldBossSpot(sp.key);
      if (!at) continue;
      let w: Walker;
      if (this.zone.hell) {
        w = this.makeMonster(MONSTERS[sp.key], at[0], at[1]);
      } else if (sp.key === 'mafiaboss') {
        // 흰 정장 · 금빛 넥타이 · 검은 안경 — 마피아 정장 몸을 크게
        w = this.makeWalker({ sex: 'm', build: 2, skin: 1, hair: 5, hairColor: 0, top: 0, bottom: 0, outfit: 'mafiaboss', cols: { 2: '#141010', 3: '#ecebe6', 4: '#e4e2dc', 5: '#2a1a12', 9: '#16120f', 10: '#141010', 12: '#d8b040', 13: '#efede6', 14: '#d8b040', 15: '#0c0a0a' } }, at[0], at[1], 'thug', 'pistol'); // 49차 전용 몸: 배 나온 거구 · 흰 정장 · 어깨에 걸친 검은 털 코트 · 흰 중절모 · 시가
        w.gang = 'mafia';
      } else {
        w = this.makeWalker({ sex: 'm', build: 1, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'bkkeater', cols: { 1: '#8a7e72', 3: '#3a322c', 4: '#26201c', 5: '#1a1410', 10: '#e8e2d6', 11: '#d8d0b8', 12: '#c02a1a', 13: '#1a1614', 14: '#9aa4b0', 15: '#141010' } }, at[0], at[1], 'thug', null); // 49차 전용 몸: 굽은 거인 · 귀까지 꿰맨 입 · 갈고리 손가락
        w.monster = true;
      }
      w.fb = sp.key;
      w.size = def.size;
      w.maxHp = def.hp;
      w.hp = Math.max(1, Math.min(def.hp, sp.hp ?? def.hp));
      w.home = [at[0], at[1]];
      w.fbT = 4 + Math.random() * 3;
      w.wait = 2;
      this.walkers.push(w);
      this.hooks.fbossAt(sp.key, at[0], at[1], Math.round(w.hp));
    }
  }
  /** 자리: 지옥은 날마다 다른 들판 (휴식처에서 먼 곳), 수쿰빗은 내게서 조금 떨어진 길 */
  private fieldBossSpot(key: string): [number, number] | null {
    const h = this.zone.hell;
    if (h) {
      const field = h.spawns.filter(([i, j]) => !this.nearRest(i + 0.5, j + 0.5, 12) && this.regionAt(i, j) === 0); // 44차: 필드 보스는 마을과 같은 들판에만
      if (!field.length) return null;
      const day = Math.floor(Date.now() / 86400000);
      return field[(day * 7 + h.floor * 13 + key.length) % field.length];
    }
    const p = this.player;
    for (let k = 0; k < 60; k++) {
      const t0 = randomWalkTileNear(this.zone, Math.floor(p.x), Math.floor(p.y), 26, ['walk', 'soi', 'lot', 'park']);
      if (t0 && Math.hypot(t0[0] - p.x, t0[1] - p.y) > 12) return t0;
    }
    return randomWalkTileNear(this.zone, Math.floor(p.x), Math.floor(p.y), 30, ['walk', 'soi', 'lot', 'park']);
  }
  /** 91차: 쫓기를 그만둔 괴물 — 제자리로 돌아가는 동안은 맞지 않고(회피) 몸을 추스른다.
   *  예전엔 돌아가는 등에 계속 맞거나(맞으면서 다른 곳으로 걸어감), 돌아갈 길이 없으면 그 자리에 서서 죽을 때까지 맞았다 */
  //   97차: 회피는 사람(나 · 다른 영혼 · 그 편의 마리오네트) 앞에서만. 싸우는 영혼 · 경비병과 싸우다 놓친 괴물은 그냥 돌아간다 —
  //   다친 싸우는 영혼이 마을로 쉬러 들어가면 쫓던 괴물이 '회피'로 맞지 않고 체력을 다 채워 돌아오기를 되풀이했다 (죽지 않는 재충)
  private leash(w: Walker, evade = true) {
    w.target = null;
    const path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), w.home[0], w.home[1]);
    if (!path) { w.home = [Math.floor(w.x), Math.floor(w.y)]; w.path = []; return; } // 돌아갈 길이 없으면 여기가 새 자리 (멈춰 서서 맞기만 하지 않게)
    w.path = path;
    if (evade) w.evadeT = Math.max(w.evadeT ?? 0, Math.min(10, 2 + path.length * 0.35));
  }
  /** 97차: 사람 쪽인가 — 나 · 다른 영혼 · 마리오네트(노을 · 길들인 짐승). 괴물의 회피는 이쪽에만 */
  private playerSide(x: Walker | null | undefined): boolean { return !!x && (x.isPlayer || x.kind === 'remote' || x.kind === 'marionette'); }
  /** 101차: 강화한 무기의 한 대 배수 — 사람끼리는 그대로, 층주 · 필드 보스에겐 절반만 (파티로 잡는 상대라) */
  private enhVs(tg: Walker): number {
    if (this.playerSide(tg)) return 1;
    const m = enhDmgMul(this.gear.wenh ?? 0);
    return tg.mdef?.boss || tg.fb ? 1 + (m - 1) * 0.5 : m;
  }
  /** 먼저 덤비지 않는 보스는 제자리 둘레를 거닌다. 맞으면 싸운다. 휴식처에는 따라 들어가지 않는다 */
  private thinkFieldBoss(w: Walker, moving: boolean, dt: number): boolean {
    const def = FB[w.fb!];
    const p = this.player;
    const tg = w.target; // 97차: 내가 마을에 있어도, 싸우는 영혼과 싸우던 보스까지 돌아가던 것 — 노리는 상대의 자리로 본다
    if (tg && (this.inRest(tg.x, tg.y) || (Math.hypot(w.x - w.home[0], w.y - w.home[1]) > 18 && Math.hypot(tg.x - w.x, tg.y - w.y) > 3.7) || (tg === p && this.dead))) { // 101차: 바로 앞에서 맞서는 상대는 놓지 않는다
      this.leash(w, this.playerSide(tg));
      return true;
    }
    if (!def.passive || w.target) return false;
    if (moving) return true;
    w.wait -= dt;
    if (w.wait > 0) return true;
    w.wait = 3 + Math.random() * 5;
    const spot = randomWalkTileNear(this.zone, w.home[0], w.home[1], 3, ['walk', 'soi', 'lot', 'park']);
    if (spot) { const path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), spot[0], spot[1]); if (path) w.path = path; }
    return true;
  }
  /** 큰 공격은 땅의 붉은 표식으로 먼저 알린다 (1초 남짓) */
  private fbMark(draw: (g: Graphics) => void, dur: number, fire: () => void) {
    const g = new Graphics();
    draw(g);
    g.zIndex = -1e6;
    g.alpha = 0.15;
    this.objects.addChild(g);
    this.fbWarns.push({ g, t: 0, dur, fire });
  }
  private fbRing(g: Graphics, x: number, y: number, r: number, col: number) {
    const [sx, sy] = iso(x, y);
    g.ellipse(sx, sy, r * 45.25, r * 22.6).fill({ color: col, alpha: 0.32 }).stroke({ color: col, width: 2, alpha: 0.9 });
  }
  /** 45차: 기술을 쓰는 큰 적 — 필드 보스, 또는 기술이 있는 층주 */
  private skillDef(w: Walker): FbDef | null { return w.fb ? FB[w.fb] ?? null : (w.mdef?.boss || w.insitor) && w.mdef ? BOSS_SK[w.mdef.key] ?? null : null; }
  private fbHitPlayer(w: Walker, mult: number) {
    const def = this.skillDef(w)!;
    if (this.dead || this.invisible) return;
    this.hit(w, this.player, Math.round(rand(def.dmg[0], def.dmg[1]) * mult * FB_HIT), false, 'blunt');
    this.shakeT = Math.max(this.shakeT, 0.25); this.shakeA = Math.max(this.shakeA, 4);
  }
  private fbCast(w: Walker) {
    const def = this.skillDef(w)!;
    const p = this.player;
    const pat = def.patterns[Math.floor(Math.random() * def.patterns.length)];
    const col = def.col;
    const inside = (x: number, y: number, r: number) => Math.hypot(p.x - x, p.y - y) <= r;
    w.path = [];
    const L = t();
    // 52차: 방장의 필드 보스 예고를 손님도 본다 — 표식이 떨어지는 때 손님 기기가 제 몸이 그 안에 있는지 본다
    const share = (rings: [number, number, number][], dur: number, mult: number, line?: [number, number, number, number]) => {
      if (this.netRole !== 'host' || !this.mobOut?.event) return;
      w.nid ??= ++this.nidSeq;
      this.mobOut.event({ e: 'warn', id: w.nid, r: rings.map(([x, y, r]) => [Math.round(x * 100), Math.round(y * 100), Math.round(r * 100)]), d: dur, c: col, l: line?.map((v) => Math.round(v * 100)), dmg: mult > 0 ? Math.round(rand(def.dmg[0], def.dmg[1]) * mult * FB_HIT) : 0 });
    };
    const shoutKey = w.fb ?? w.mdef?.key ?? '';
    const shouts = (w.fb ? (L.fbShout as Record<string, string[]>)[shoutKey] : (L.bossShout as Record<string, string[]>)[shoutKey]) ?? null;
    if (shouts?.length) this.bubble(w, shouts[def.patterns.indexOf(pat)] ?? shouts[0]);
    if (pat === 'ring') {
      const cx = w.x, cy = w.y;
      this.fbMark((g) => this.fbRing(g, cx, cy, 3.2, col), 1.25, () => { if (inside(cx, cy, 3.2)) this.fbHitPlayer(w, 1.2); this.burst(cx, cy, col, 22); });
      share([[cx, cy, 3.2]], 1.25, 1.2);
    } else if (pat === 'charge') {
      const dx = p.x - w.x, dy = p.y - w.y, d = Math.hypot(dx, dy) || 1;
      let tx = w.x, ty = w.y;
      for (let k = 1; k <= 16; k++) { const nx = w.x + (dx / d) * k * 0.5, ny = w.y + (dy / d) * k * 0.5; if (!walkable(this.zone, Math.floor(nx), Math.floor(ny)) || this.inRest(nx, ny)) break; tx = nx; ty = ny; } // 91차: 마을(휴식 공간) 안으로는 돌진하지 않는다 — 들어가면 갇혀 서서 맞기만 했다
      const fx = w.x, fy = w.y;
      share([], 1.1, 1.35, [fx, fy, tx, ty]);
      this.fbMark((g) => {
        const nx = -dy / d * 0.6, ny = dx / d * 0.6;
        const pts = [iso(fx + nx, fy + ny), iso(tx + nx, ty + ny), iso(tx - nx, ty - ny), iso(fx - nx, fy - ny)];
        g.poly(pts.flat()).fill({ color: col, alpha: 0.3 }).stroke({ color: col, width: 2, alpha: 0.9 });
      }, 1.1, () => {
        w.dash = { fx, fy, tx, ty, t: 0 };
        // 선분에서 한 칸 안이면 치인다
        const ux = tx - fx, uy = ty - fy, L2 = ux * ux + uy * uy || 1;
        const s0 = Math.max(0, Math.min(1, ((p.x - fx) * ux + (p.y - fy) * uy) / L2));
        if (Math.hypot(p.x - (fx + ux * s0), p.y - (fy + uy * s0)) <= 1.0) this.fbHitPlayer(w, 1.35);
      });
    } else if (pat === 'pull') {
      const cx = w.x, cy = w.y;
      share([[cx, cy, 6.5]], 1.3, 0.6);
      this.fbMark((g) => this.fbRing(g, cx, cy, 6.5, col), 1.3, () => {
        if (!inside(cx, cy, 6.5)) return;
        // 보스 쪽으로 끌려간다 (막히면 그 자리에서 멈춘다)
        const d = Math.hypot(p.x - cx, p.y - cy);
        for (let k = 0; k < 10 && d > 1.6; k++) { const nx = p.x + ((cx - p.x) / d) * 0.4, ny = p.y + ((cy - p.y) / d) * 0.4; if (!walkable(this.zone, Math.floor(nx), Math.floor(ny)) || Math.hypot(nx - cx, ny - cy) < 1.5) break; p.x = nx; p.y = ny; }
        p.path = []; this.kite = false;
        this.fbHitPlayer(w, 0.6);
      });
    } else if (pat === 'leap') {
      const tx = p.x, ty = p.y;
      share([[tx, ty, 2.2]], 1.15, 1.25);
      this.fbMark((g) => this.fbRing(g, tx, ty, 2.2, col), 1.15, () => {
        if (walkable(this.zone, Math.floor(tx), Math.floor(ty)) && !this.inRest(tx, ty)) { w.x = tx; w.y = ty; w.path = []; } // 91차: 마을 안으로는 뛰어들지 않는다
        if (inside(tx, ty, 2.2)) { this.fbHitPlayer(w, 1.25); p.slowT = 3; }
        this.burst(tx, ty, col, 26);
      });
    } else if (pat === 'coins' || pat === 'pillars') {
      const spots: [number, number][] = [[p.x, p.y]];
      for (let k = 0; k < (pat === 'coins' ? 5 : 3); k++) spots.push([p.x + (Math.random() - 0.5) * 6, p.y + (Math.random() - 0.5) * 6]);
      const r = pat === 'coins' ? 1.0 : 1.2;
      share(spots.map(([x, y]) => [x, y, r]), pat === 'coins' ? 1.3 : 1.15, pat === 'coins' ? 0.9 : 1.15);
      this.fbMark((g) => { for (const [x, y] of spots) this.fbRing(g, x, y, r, col); }, pat === 'coins' ? 1.3 : 1.15, () => {
        if (spots.some(([x, y]) => inside(x, y, r))) this.fbHitPlayer(w, pat === 'coins' ? 0.9 : 1.15);
        for (const [x, y] of spots) this.burst(x, y, col, 8);
      });
    } else if (pat === 'summon') {
      // 잿더미에서 망자 셋이 일어난다 (층주 둘레 · 이미 많으면 둘)
      const live = this.walkers.filter((x) => x.kid && x.summoned && x.down <= 0).length;
      const n = Math.max(0, Math.min(3, 6 - live));
      const spots: [number, number][] = [];
      for (let k = 0; k < n; k++) { const to = randomWalkTileNear(this.zone, Math.floor(w.x), Math.floor(w.y), 3, ['lot', 'walk', 'soi', 'park']); if (to) spots.push(to); }
      share(spots.map(([x, y]) => [x + 0.5, y + 0.5, 0.7]), 1.0, 0);
      this.fbMark((g) => { for (const [x, y] of spots) this.fbRing(g, x + 0.5, y + 0.5, 0.7, col); }, 1.0, () => {
        const m = MONSTERS[w.mdef?.key === 'ashgal' ? 'ashen' : floorDef(this.zone.hell?.floor ?? 1).monsters[0]];
        for (const [x, y] of spots) {
          if (!m) break;
          const k = this.makeMonster(m, x, y);
          k.kid = true; k.summoned = true; k.elite = false;
          k.target = p; k.firstBy ??= k;
          this.walkers.push(k);
          this.burst(x + 0.5, y + 0.5, col, 14);
        }
      });
    } else if (pat === 'rain') {
      // 하늘에서 불붙은 재가 쏟아진다: 내 둘레 일곱 곳에 차례로 떨어진다
      const spots: [number, number][] = [[p.x, p.y]];
      for (let k = 0; k < 6; k++) spots.push([p.x + (Math.random() - 0.5) * 7, p.y + (Math.random() - 0.5) * 7]);
      spots.forEach(([x, y], k) => {
        this.fbMark((g) => this.fbRing(g, x, y, 1.1, col), 1.0 + k * 0.18, () => { if (inside(x, y, 1.1)) this.fbHitPlayer(w, 0.7); this.burst(x, y, col, 10); });
        share([[x, y, 1.1]], 1.0 + k * 0.18, 0.7);
      });
    } else if (pat === 'slam') {
      const d = Math.hypot(p.x - w.x, p.y - w.y) || 1;
      const cx = w.x + ((p.x - w.x) / d) * Math.min(1.6, d), cy = w.y + ((p.y - w.y) / d) * Math.min(1.6, d);
      this.fbMark((g) => this.fbRing(g, cx, cy, 2.3, col), 0.95, () => { if (inside(cx, cy, 2.3)) this.fbHitPlayer(w, 1.4); this.burst(cx, cy, col, 18); });
      share([[cx, cy, 2.3]], 0.95, 1.4);
    }
  }
  /** 불티·먼지 */
  private burst(x: number, y: number, col: number, n: number) {
    const [bx, by] = iso(x, y);
    for (let k = 0; k < n; k++) { const a = Math.random() * Math.PI * 2, v = 60 * (0.4 + Math.random()); this.sparks.push({ x: bx, y: by - 6, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6 - 30, t: 0.35, col }); }
  }
  /** 52차: 손님 기기는 방장이 나눠 준 예고 표식만 센다 */
  private tickFbWarns(dt: number) {
    for (let k = this.fbWarns.length - 1; k >= 0; k--) {
      const m = this.fbWarns[k];
      m.t += dt;
      m.g.alpha = 0.15 + 0.85 * Math.min(1, m.t / m.dur) * (0.75 + 0.25 * Math.sin(this.time * 18));
      if (m.t >= m.dur) { m.g.destroy(); this.fbWarns.splice(k, 1); if (!this.dead) m.fire(); }
    }
  }
  /** 52차 손님: 방장이 보낸 일 — 몹의 말풍선 · 필드 보스 예고 · 소매치기 */
  mobEvent(host: string, ev: Record<string, unknown>) {
    if (this.netRole !== 'guest' || host !== this.netHost) return;
    const id = Number(ev.id) || 0;
    const m = this.mirrors.get(id);
    // 69차 나눔: 방장이 떨군 더미 · 누가 주웠다 · 내 몫의 경험치 · 결계 방어 보상
    if (ev.e === 'lp' && Array.isArray(ev.l)) { const l = (ev.l as Record<string, unknown>[]).map((q) => ({ id: Number(q.id), x: Number(q.x) / 100, y: Number(q.y) / 100, o: String(q.o ?? ''), c: q.c ? Math.max(0, Math.min(1e7, Number(q.c))) : undefined, n: Number(q.n) ? 1 : 0, i: typeof q.i === 'string' ? q.i : undefined, ...(q.s ? { s: 1 as const } : {}) })).filter((q) => Number.isFinite(q.id) && Number.isFinite(q.x) && (q.c || (q.i && ITEMS.some((it) => it.key === q.i)))); this.placePiles(l, Math.max(30, Math.min(900, Number(ev.life) || 180))); return; }
    if (ev.e === 'lt') { this.lootTaken(Number(ev.id), String(ev.by ?? '')); return; }
    if (ev.e === 'lx' && ev.to === this.myNetId && !this.dead) { const sv = Math.max(0.01, Math.min(1, Number(ev.s) || 1)), k = String(ev.k ?? ''); if (k === 'hellMonster') this.hooks.deed('hellMonster', { floor: Math.max(1, Math.min(200, Number(ev.m) || 1)), ...(sv < 0.995 ? { share: sv } : {}) }); else if (k && k in DEED_TABLE) this.hooks.deed(k as DeedKey); if (ev.fb) this.hooks.fbossDown(String(ev.fb), true); return; }
    if (ev.e === 'lr' && ev.to === this.myNetId && !this.dead) { this.raidReward(Math.max(0, Math.min(1e6, Number(ev.c) || 0)), Math.max(1, Math.min(200, Number(ev.m) || 1)), Math.max(0.01, Math.min(1, Number(ev.s) || 1))); return; }
    if (ev.e === 'say' && m && typeof ev.s === 'string') { if (this.showBubbles) { m.bubble?.destroy(); m.bubble = this.talkText(ev.s.slice(0, 120), 12); m.bubbleT = Math.min(4.2, 1.6 + Math.max(0, ev.s.length - 12) * 0.07); } return; }
    if (ev.e === 'pick' && ev.to === this.myNetId) {
      // 56차: 내 화면에 그 소매치기가 곁(2.5칸 안)에 보일 때만 — 아무도 없는데 돈만 사라지던 것 (방장 화면과 자리가 어긋난 경우)
      const pp = this.player;
      if (!m || m.down > 0 || !m.sprite.visible || Math.hypot(m.x - pp.x, m.y - pp.y) > 2.5) return;
      const pct = Math.max(0.01, Math.min(0.12, Number(ev.p) || 0.05));
      const wallet = this.hooks.cash();
      const want = Math.min(900, Math.max(wallet > 20 ? 8 : 0, Math.round(wallet * pct)));
      const got = want > 0 ? this.hooks.stolen(want) : 0;
      if (got > 0) this.float(this.player, `−${moneyText(got)}`, '#ff8a6a');
      return;
    }
    if (ev.e === 'warn') {
      const rings = (Array.isArray(ev.r) ? ev.r : []).map((r) => (Array.isArray(r) ? [Number(r[0]) / 100, Number(r[1]) / 100, Number(r[2]) / 100] : null)).filter(Boolean) as [number, number, number][];
      const line = Array.isArray(ev.l) && ev.l.length === 4 ? (ev.l as number[]).map((v) => Number(v) / 100) : null;
      const col = Number(ev.c) || 0xff4a2a, dur = Math.max(0.3, Math.min(3, Number(ev.d) || 1)), dmg = Math.max(0, Math.min(400, Number(ev.dmg) || 0));
      this.fbMark((g) => {
        for (const [x, y, r] of rings) this.fbRing(g, x, y, r, col);
        if (line) { const [fx, fy, tx, ty] = line, d = Math.hypot(tx - fx, ty - fy) || 1, nx = -(ty - fy) / d * 0.6, ny = (tx - fx) / d * 0.6; const pts = [iso(fx + nx, fy + ny), iso(tx + nx, ty + ny), iso(tx - nx, ty - ny), iso(fx - nx, fy - ny)]; g.poly(pts.flat()).fill({ color: col, alpha: 0.3 }).stroke({ color: col, width: 2, alpha: 0.9 }); }
      }, dur, () => {
        if (!dmg) return;
        const p = this.player;
        let hitMe = rings.some(([x, y, r]) => Math.hypot(p.x - x, p.y - y) <= r);
        if (!hitMe && line) { const [fx, fy, tx, ty] = line, ux = tx - fx, uy = ty - fy, L2 = ux * ux + uy * uy || 1, s0 = Math.max(0, Math.min(1, ((p.x - fx) * ux + (p.y - fy) * uy) / L2)); hitMe = Math.hypot(p.x - (fx + ux * s0), p.y - (fy + uy * s0)) <= 1.0; }
        for (const [x, y] of rings) this.burst(x, y, col, 10);
        if (hitMe) this.mobStrikeIn(id, dmg, false, 'blunt');
      });
    }
  }
  private updateFieldBosses(dt: number) {
    for (let k = this.fbWarns.length - 1; k >= 0; k--) {
      const m = this.fbWarns[k];
      m.t += dt;
      m.g.alpha = 0.15 + 0.85 * Math.min(1, m.t / m.dur) * (0.75 + 0.25 * Math.sin(this.time * 18));
      if (m.t >= m.dur) { m.g.destroy(); this.fbWarns.splice(k, 1); if (!this.dead) m.fire(); }
    }
    for (const w of this.walkers) {
      if (w.down > 0) continue;
      const sk = this.skillDef(w);
      if (!sk) continue;
      if (w.dash) {
        const d = w.dash; d.t += dt / 0.3;
        const k2 = Math.min(1, d.t);
        w.x = d.fx + (d.tx - d.fx) * k2; w.y = d.fy + (d.ty - d.fy) * k2;
        if (k2 >= 1) w.dash = undefined;
        continue;
      }
      if (!w.target || this.dead) continue;
      w.fbT = (w.fbT ?? 5) - dt;
      // 45차: 기술 있는 층주는 체력이 반 아래면 성을 낸다 (더 자주 · 몸에 불길)
      const rage = !w.fb && w.hp < w.maxHp * 0.5;
      if (rage && !w.raged) { w.raged = true; this.bubble(w, (t().bossRage as Record<string, string>)[w.mdef?.key ?? ''] ?? '!'); this.shakeT = Math.max(this.shakeT, 0.6); this.shakeA = Math.max(this.shakeA, 7); this.burst(w.x, w.y, sk.col, 40); sfx.gateOpen(); }
      if (w.fbT <= 0 && Math.hypot(this.player.x - w.x, this.player.y - w.y) < 9) { this.fbCast(w); w.fbT = sk.every * (rage ? 0.62 : 1) * (0.8 + Math.random() * 0.4); }
    }
  }
  /** 쓰러뜨렸다: 돈 · 희귀 전리품 · (지옥) 템브라 파편 · 경험치. 다시 나오는 때는 main이 정한다 */
  private fieldBossDown(w: Walker, by: Walker) {
    const def = FB[w.fb!];
    const key = w.fb!;
    w.down = 3;
    this.float(w, t().fbDown, '#ffd45a');
    // 69차: 거울(손님 화면)이면 나눔은 방장이 보낸다 · 방장 · 혼자면 여기서 기여도대로 — 돈은 기여한 몫만큼(경비병 · 영혼 몫은 빠진다),
    //   물건은 비싼 것부터 기여 1위 · 2위 · 3위 … 저마다 3초 동안 먼저 주울 권리
    if (w.mirror) { this.hooks.fbossDown(key, false); return; } // 다시 나올 때를 적어 둔다 (내 몫이면 방장이 'lx'로 알려 준다)
    const sh = this.sharesOf(w, by);
    if (!sh.some((q) => q.id === this.meId())) this.hooks.fbossDown(key, false);
    if (!sh.length) return;
    for (const s2 of sh) this.grantXp(s2, def.deed, 0, key);
    const items: string[] = [];
    for (const [k, ch] of def.loot) if (Math.random() < ch) items.push(k);
    for (let s2 = 0; s2 < (def.shards ?? 0); s2++) if (Math.random() < fbShardRate()) items.push('tshard'); // 50차: 파편 하나하나 60%
    if (Math.random() < 0.05) items.push('tembra'); // 88차: 필드 보스는 낮은 확률로 에틸라 원석도
    this.dealLoot(w, sh, def.cash ? rand(def.cash[0], def.cash[1]) : 0, false, items, 900);
    // w.fb는 그대로 둔다: 쓰러진 시간이 끝나면 그냥 사라져야 한다 (지우면 보통 괴물·불량배로 다시 태어난다)
  }
  /** 28차: 스무 살 무렵의 유내는 대문 앞에 서 있었다 — 34차부터는 미용실에서 일한다 (대문을 열면 그곳). 남은 유내만 치운다 */
  /** 103차 서울 옛 동네: 골목 여럿을 넘나드는 암탉 한 마리 · 동네를 천천히 오가는 한 권사 (집 앞이 아니라 동네 어딘가에서) */
  private setupHomeHood() {
    const a = this.zone.homeAlley!, W = this.zone.W, H = this.zone.H;
    const box: [number, number, number, number] = [Math.max(2, a.i0 - 12), Math.max(2, a.j0 - 12), Math.min(W - 3, a.i1 + 12), Math.min(H - 3, a.j1 + 12)];
    const home = this.zone.buildings.find((b) => b.cat === 'home'), hf = home ? this.frontOf(home) : null;
    const pick = (): [number, number] | null => {
      for (let k = 0; k < 80; k++) {
        const i = box[0] + Math.floor(Math.random() * (box[2] - box[0] + 1)), j = box[1] + Math.floor(Math.random() * (box[3] - box[1] + 1));
        if (!walkable(this.zone, i, j) || (hf && Math.hypot(i - hf[0], j - hf[1]) < 6) || Math.hypot(i - this.player.x, j - this.player.y) < 4) continue;
        return [i, j];
      }
      return null;
    };
    const hs = pick(); if (hs) this.makeChicken(hs[0], hs[1], 16);
    const ks = pick();
    if (ks) {
      const w = this.makeWalker(KWONSA_LOOK, ks[0], ks[1], 'elder');
      w.kwonsa = true; w.mut = 'kwonsa'; w.title = t().kwonsaName; w.patrol = box; w.speed = 0.55; w.wait = 2 + Math.random() * 3; w.maxHp = w.hp = 99999;
      this.walkers.push(w);
    }
  }
  private placeYunae() {
    if (this.yunaeW) { this.removeWalker(this.yunaeW); this.yunaeW = null; }
  }
  /** 말을 다 하고 나면 — 그 사람 만나러 간다며 골목 아래로 총총 내려간다. 눈에서 멀어지면 사라진다 */
  yunaeGo() {
    const w = this.yunaeW;
    if (!w || w.leave !== undefined) return;
    w.leave = 0; w.speed = 1.3; w.bubbleT = 0;
    const a = this.zone.homeAlley;
    const to = a ? [Math.floor((a.i0 + a.i1) / 2), Math.floor((a.j0 + a.j1) / 2)] : randomWalkTileNear(this.zone, Math.floor(w.x), Math.floor(w.y), 18);
    if (to) w.path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), to[0], to[1]) ?? [];
  }
  private thinkYunae(w: Walker, moving: boolean, dt: number) {
    const p = this.player, d = Math.hypot(p.x - w.x, p.y - w.y);
    w.target = null;
    if (w.leave !== undefined) {
      w.leave += dt;
      if (d > 10 || w.leave > 40 || (!moving && !w.path.length && w.leave > 1)) { this.removeWalker(w); if (this.yunaeW === w) this.yunaeW = null; }
      return;
    }
    if (d < 8 && !w.bubble && Math.random() < dt * 0.07) { const c = t().yunaeCalls; this.bubble(w, c[Math.floor(Math.random() * c.length)]); }
    if (d < 5) w.dir = dirFromTile(p.x - w.x, p.y - w.y, w.dir);
  }
  private thinkGoat(w: Walker, moving: boolean, dt: number) {
    if (w.henChase) { this.thinkHenGoat(w, moving, dt); return; } // 103차
    const p = this.player;
    const d = Math.hypot(p.x - w.x, p.y - w.y);
    if (w.flee > 0) {
      // 달아나는 중: 시야 밖으로 사라지면 끝 (한참 뒤 다른 데서 다시)
      if (d > 16 || w.flee < 0.3) { this.removeWalker(w); this.goatT = 70 + Math.random() * 80; return; }
      if (!w.path.length) { const ax = w.x + (w.x - p.x) * 3, ay = w.y + (w.y - p.y) * 3; const to = this.nearestWalkable(Math.floor(ax), Math.floor(ay)); if (to) w.path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), to[0], to[1]) ?? []; }
      w.flee = Math.max(0.31, w.flee - dt);
      return;
    }
    if (w.target) return; // 싸우는 중 (fight가 다룬다)
    const hidden = this.dead || this.invisible || !!this.zone.interior;
    if (!hidden && d < 6.5 && Math.random() < dt * 2.2) {
      w.target = p;
      this.bubble(w, t().goatBleat[Math.floor(Math.random() * t().goatBleat.length)]);
      return;
    }
    w.wait -= dt;
    if (!moving && w.wait <= 0) {
      const to = randomWalkTileNear(this.zone, w.home[0], w.home[1], 8);
      if (to) w.path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), to[0], to[1]) ?? [];
      w.wait = 2 + Math.random() * 4;
    }
  }
  /** 24차 환생의 우주왕복선 */
  private grandpa = false;
  forceGrandpa?: boolean;
  get clerkIsGrandpa() { return this.grandpa; }
  private ship: { s: Sprite; f: Furn; door: [number, number]; hell: boolean; y0: number } | null = null;
  private shipGo: { res: () => void; phase: 'walk' | 'board' | 'lift'; t: number; v: number; flame?: Sprite; smoke: Sprite[] } | null = null;
  private addShip(f: Furn) {
    const hell = (f.v ?? 0) === 1;
    const pic = shuttleCanvas(hell);
    const [x, y] = iso(f.i + f.w / 2, f.j + f.d / 2);
    const z0 = f.i + f.w / 2 + f.j + f.d / 2;
    const put = (cv: HTMLCanvasElement, z: number) => { const sp = new Sprite(Texture.from(cv)); sp.anchor.set(pic.ax, pic.ay); sp.scale.set(0.5); sp.position.set(x, y + 8); sp.zIndex = z; this.objects.addChild(sp); return sp; };
    put(pic.back, z0 - 3); // 발사대·발사탑은 남는다
    const s = put(pic.stack, z0 + 0.5);
    put(pic.front, z0 + 0.6);
    this.ship = { s, f, door: [f.i + 1, f.j + f.d], hell, y0: s.y };
  }
  private wearGlasses(w: Walker) {
    const g = new Graphics();
    // 37차: 머리 꼭대기에 검은 띠처럼 보이던 것 — 눈높이로 내리고, 가는 금테 · 맑은 알로 (멀리서 검게 뭉치지 않게)
    g.circle(-1.9, 0, 1.25).fill({ color: 0xffffff, alpha: 0.4 }).circle(1.9, 0, 1.25).fill({ color: 0xffffff, alpha: 0.4 });
    g.circle(-1.9, 0, 1.25).stroke({ color: 0x8a6e3a, width: 0.5 }).circle(1.9, 0, 1.25).stroke({ color: 0x8a6e3a, width: 0.5 }).moveTo(-0.65, -0.1).lineTo(0.65, -0.1).stroke({ color: 0x8a6e3a, width: 0.45 });
    this.objects.addChild(g);
    w.glasses = g;
  }
  /** 우주선까지 걸어가 타고 떠오른다 (다 떠오르면 끝) */
  boardShip(): Promise<void> {
    const sh = this.ship;
    if (!sh) return Promise.resolve();
    this.cancelActs();
    const to = this.nearestWalkable(sh.door[0], sh.door[1]);
    return new Promise((res) => {
      this.shipGo = { res, phase: 'walk', t: 0, v: 0, smoke: [] };
      if (!to || !this.walkTo(to[0], to[1])) this.shipGo.phase = 'board';
    });
  }
  private updateShip(dt: number) {
    const go = this.shipGo, sh = this.ship;
    if (!go || !sh) return;
    const p = this.player;
    go.t += dt;
    if (go.phase === 'walk') {
      if ((!p.path.length && go.t > 0.3) || go.t > 14) { go.phase = 'board'; go.t = 0; }
      return;
    }
    if (go.phase === 'board') {
      p.sprite.alpha = Math.max(0, 1 - go.t * 2);
      if (go.t > 0.7) {
        go.phase = 'lift'; go.t = 0;
        const fl = new Sprite(Texture.from(flameCanvas(sh.hell)));
        fl.anchor.set(0.5, 0); fl.zIndex = sh.s.zIndex - 0.05; fl.blendMode = 'add'; // 발밑 구름(앞 장)에 불꽃 끝이 가린다
        this.objects.addChild(fl);
        go.flame = fl;
        sfx.thud(this.spotOf(p));
      }
      return;
    }
    // 떠오르기: 처음엔 느리게, 점점 빠르게. 불꽃이 깜박이고 발밑에 연기가 부푼다
    go.v += dt * (go.t < 1 ? 18 : 120);
    sh.s.y -= go.v * dt;
    const rise = sh.y0 - sh.s.y;
    if (go.flame) { go.flame.position.set(sh.s.x, sh.s.y - 12); go.flame.scale.set(0.5 + Math.random() * 0.12, 0.45 + Math.min(0.5, rise / 160) + Math.random() * 0.12); go.flame.alpha = 0.85 + Math.random() * 0.15; }
    this.shakeT = Math.max(this.shakeT, 0.1); this.shakeA = Math.max(this.shakeA, go.t < 2 ? 3 : 1.5);
    if (Math.random() < dt * 14) {
      const c = new Sprite(cloudTexture());
      c.anchor.set(0.5); c.tint = sh.hell ? 0x7a6a50 : 0xffffff; c.alpha = 0.7;
      c.scale.set(0.15 + Math.random() * 0.1);
      c.position.set(sh.s.x + (Math.random() - 0.5) * 90, sh.y0 - 6 + (Math.random() - 0.5) * 20);
      c.zIndex = sh.s.zIndex + 0.02;
      this.objects.addChild(c);
      go.smoke.push(c);
    }
    for (const c of go.smoke) { c.scale.x += dt * 0.25; c.scale.y += dt * 0.18; c.alpha = Math.max(0, c.alpha - dt * 0.28); }
    if (go.t > 3.4) {
      const res = go.res;
      for (const c of go.smoke) c.destroy();
      go.flame?.destroy();
      this.shipGo = null;
      res();
    }
  }
  /** 24차 경계의 해변: 저녁 하늘 · 어스름 색 · 낮게 깔린 안개 · 가끔 떠오르는 익사체 · 밀려왔다 빠지는 거품 */
  private shoreFx: { fog: Sprite[]; bodies: { s: Sprite; t: number; T: number; i: number; j: number }[]; foam: Graphics; ft: number } | null = null;
  private setupShore() {
    const sky = new Sprite(Texture.from(shoreSkyCanvas()));
    sky.width = this.app.screen.width; sky.height = this.app.screen.height;
    this.root.addChildAt(sky, 0);
    this.terraceSky = sky;
    this.hazeOn = true;
    const cm = new ColorMatrixFilter();
    cm.saturate(-0.28, false);
    const dusk = new ColorMatrixFilter();
    dusk.tint(0xe8c8c0, true);
    this.camera.filters = GFX_COMPAT ? null : [cm, dusk];
    const fog: Sprite[] = [];
    for (let k = 0; k < 9; k++) {
      const c = new Sprite(cloudTexture());
      c.anchor.set(0.5); c.tint = 0xb4aab8; c.alpha = 0.16 + Math.random() * 0.14;
      c.scale.set(1.6 + Math.random() * 1.4, 0.9 + Math.random() * 0.6);
      c.position.set(Math.random() * this.app.screen.width, this.app.screen.height * (0.15 + Math.random() * 0.8));
      this.overlay.addChild(c);
      fog.push(c);
    }
    const tx = [0, 1, 2, 3].map((v) => { const t2 = Texture.from(drownedCanvas(v)); return t2; });
    const bodies = [0, 1, 2].map((k) => {
      const s = new Sprite(tx[k % 4]);
      s.anchor.set(0.5); s.scale.set(0.5); s.alpha = 0; s.zIndex = -50;
      this.objects.addChild(s);
      return { s, t: -k * 9 - Math.random() * 6, T: 22 + Math.random() * 14, i: 0, j: 0 };
    });
    // 33차: 해변 양 끝의 바위 곶 · 그 너머 안개 벽
    for (const r of capeRocks()) {
      const d = drawCapeRock(r);
      const sp = new Sprite(tex(d.canvas));
      sp.position.set(d.x, d.y);
      sp.zIndex = r.i + r.j + (r.w + r.d) / 2;
      sp.eventMode = 'none';
      this.objects.addChild(sp);
      this.cullAdd(sp, d.x, d.y, d.x + d.canvas.width, d.y + d.canvas.height);
    }
    for (const side of [-1, 1]) for (let j = -14; j < this.zone.H + 16; j += 3.2) {
      const c = new Sprite(cloudTexture());
      c.anchor.set(0.5, 0.6); c.tint = 0xa49aa8; c.alpha = 0.78;
      const [x, y] = iso(side < 0 ? -11 - (j % 2) : this.zone.W + 10 + (j % 2), j);
      c.position.set(x, y);
      c.scale.set(1.9 + Math.abs(Math.sin(j)) * 0.6);
      c.zIndex = 9e5;
      c.eventMode = 'none';
      this.objects.addChild(c);
      this.cullAdd(c, x - 360, y - 120, x + 360, y + 80);
    }
    const foam = new Graphics();
    foam.zIndex = -60;
    this.objects.addChild(foam);
    this.shoreFx = { fog, bodies, foam, ft: 0 };
  }
  private updateShore(dt: number) {
    const fx = this.shoreFx;
    if (!fx) return;
    const Wd = this.app.screen.width;
    for (const [k, c] of fx.fog.entries()) { c.x += dt * (6 + k * 1.5); if (c.x - c.width / 2 > Wd) c.x = -c.width / 2; }
    // 익사체: 물가에서 몇 칸 떨어진 바다에 천천히 떠올랐다가 가라앉는다
    for (const b of fx.bodies) {
      b.t += dt;
      if (b.t < 0) continue;
      if (b.t > b.T) { b.t = -8 - Math.random() * 14; b.s.alpha = 0; continue; }
      if (b.t - dt <= 0) { b.i = this.player.x - 14 + Math.random() * 28; /* 32차: 긴 해변 — 내 둘레 바다에 */ b.j = shoreLine(Math.floor(b.i)) - 2.5 - Math.random() * 4; b.s.texture = b.s.texture; }
      const a = Math.min(1, b.t / 4, (b.T - b.t) / 4);
      const [x, y] = iso(b.i + b.t * 0.02, b.j + b.t * 0.03);
      b.s.position.set(x, y + Math.sin(this.time * 1.3 + b.T) * 1.5);
      b.s.alpha = a * 0.85;
      b.s.rotation = Math.sin(this.time * 0.4 + b.T) * 0.05;
    }
    // 물가 거품: 밀려왔다 빠진다
    fx.ft += dt;
    if (fx.ft < 1 / 15) return;
    fx.ft = 0;
    const g = fx.foam;
    g.clear();
    const reach = (Math.sin(this.time * 0.55) + 1) / 2;
    for (let pass = 0; pass < 2; pass++) {
      const off = pass === 0 ? 0.35 * reach : -0.6 + 0.3 * reach;
      let first = true;
      const pi = Math.floor(this.player.x);
      for (let i = pi - 40; i <= pi + 40; i += 0.5) {
        const [x, y] = iso(i, shoreF(i) + off + Math.sin(i * 1.7 + this.time) * 0.06);
        if (first) { g.moveTo(x, y); first = false; } else g.lineTo(x, y);
      }
      g.stroke({ color: 0xe6e8ea, width: pass === 0 ? 1.5 : 1, alpha: pass === 0 ? 0.55 * (1 - reach * 0.4) : 0.25 });
    }
  }
  private setupHeavenSky(terrace: boolean) {
    if (terrace) {
      const sky = new Sprite(terraceSkyTexture());
      sky.width = this.app.screen.width; sky.height = this.app.screen.height;
      (sky as Sprite & { bg?: boolean }).bg = true;
      this.root.addChildAt(sky, 0);
      this.terraceSky = sky;
    }
    const cm = new ColorMatrixFilter();
    const gen = !!this.zone.heavenGen; // 35차: 구름섬은 바닥부터 희다 — 덜 밝게, 덜 바래게
    cm.brightness(terrace ? 1.0 : gen ? 1.0 : 1.12, false); // 테라스는 흰 대리석·구름이라 덜 밝게 (흰빛에 묻히지 않게)
    cm.saturate(terrace ? -0.05 : gen ? 0.08 : -0.22, true);
    if (!terrace) cm.contrast(0.08, true); // 72차: 맑게 — 뿌연 막 대신 또렷하게
    const warm = new ColorMatrixFilter();
    warm.matrix = [1.03, 0, 0, 0, 0, 0, 1.01, 0, 0, 0, 0, 0, 0.97, 0, 0, 0, 0, 0, 1, 0]; // 72차: 어두운 곳을 들어 올리던 더하기 값(+0.03)을 빼서 스모그처럼 뿌옇던 것을 걷었다
    this.camera.filters = GFX_COMPAT ? null : terrace ? [cm] : [cm, warm]; // 61차 후속: 빛 효과 단순하게면 화면 필터 없이
    this.heavenSky = new Container();
    this.root.addChildAt(this.heavenSky, this.root.children.indexOf(this.camera) + 1);
    // 72차: 화면 가장자리의 흰 안개(비네트)는 없앴다 — 넓은 가로 화면에서 땅 전체를 뿌옇게 덮어 스모그처럼 보였다.
    // 떠가는 구름도 화면 맨 위 띠에만 몇 점, 옅게 (아래쪽 구름은 땅 위에 깔린 안개로 보였다)
    const ct = cloudTexture();
    for (let k = 0; k < (terrace ? 6 : 4); k++) {
      const c = new Sprite(ct);
      c.anchor.set(0.5);
      c.scale.set(terrace ? 1.2 + Math.random() * 1.4 : 0.8 + Math.random() * 0.6);
      c.alpha = terrace ? 0.3 + Math.random() * 0.2 : 0.22 + Math.random() * 0.12;
      c.position.set(Math.random() * this.app.screen.width, terrace ? (k % 2 ? 0.05 : 0.95) * this.app.screen.height + (Math.random() - 0.5) * 80 : -10 + Math.random() * 40);
      (c as Sprite & { vx?: number }).vx = 6 + Math.random() * 10;
      this.heavenSky.addChild(c);
    }
    this.heavenSky.eventMode = 'none';
  }
  private heavenSky: Container | null = null;
  private terraceSky: Sprite | null = null;
  private updateHeaven(dt: number) {
    if (this.terraceSky) { this.terraceSky.width = this.app.screen.width; this.terraceSky.height = this.app.screen.height; }
    const sky = this.heavenSky;
    if (!sky) return;
    const W = this.app.screen.width;
    for (const c of sky.children as (Sprite & { vx?: number; vig?: boolean })[]) {
      if (c.vig) { c.width = W; c.height = this.app.screen.height; continue; }
      c.x += (c.vx ?? 8) * dt;
      if (c.x - c.width / 2 > W) c.x = -c.width / 2;
    }
  }

  /** 대식자: 죄를 지은 사람(빨간 표시) 근처에 나타나 쫓아온다 */
  private spawnSuturer(opt: { pk?: 1 | 2; hp?: number; dmg?: number; speed?: number } = {}) {
    if (this.hooks.trait?.() === 'devil') return; // 122차 인간의 탈을 쓴 악마 (PK 대식자도)
    const p = this.player;
    let spot: [number, number] | null = null;
    const far = opt.pk ? 13 : 10; // 55차: PK 대식자는 화면 밖에서 온다
    for (let n = 0; n < 10 && !spot; n++) {
      const s = randomWalkTileNear(this.zone, Math.floor(p.x), Math.floor(p.y), opt.pk ? 20 : 18, ['walk', 'soi', 'cross', 'lot']);
      if (s && Math.hypot(s[0] - p.x, s[1] - p.y) > far) spot = s;
    }
    if (!spot && opt.pk) spot = this.nearestWalkable(Math.floor(p.x) + (Math.random() < 0.5 ? 12 : -12), Math.floor(p.y)) ?? null;
    if (!spot) return;
    const s = this.makeWalker({ sex: 'm', build: 1, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'suturer' }, spot[0], spot[1], 'suturer', 'needle');
    s.target = p;
    s.firstBy = s;
    if (opt.pk) { s.pk = opt.pk; s.speed = opt.speed ?? 1.95; if (opt.hp) s.maxHp = s.hp = opt.hp; if (opt.dmg) s.pkDmg = opt.dmg; if (opt.pk === 2) s.size = 1.12; }
    this.walkers.push(s);
    this.bubble(s, opt.pk ? t().pkEaterLines[Math.floor(Math.random() * t().pkEaterLines.length)] : t().suturerLines[Math.floor(Math.random() * 3)]);
  }
  // ───────── 55차 현실 PK: 사람을 치면 대식자 ─────────
  /** 사람을 친 시각 (그 사람이 쓰러질 때 함께 친 사람인지 본다) · 대식자가 쫓는 끝 시각 · 건물 안까지 따라오나 (오늘 셋째 사람부터) */
  private pkHit = new Map<string, number>();
  private pkUntil = 0;
  private pkFollow = false;
  /** 처음 친 사람마다 대식자 하나가 화면 밖에서 나타난다 */
  private pkStrike(to: Walker) {
    if (this.realm !== 'real' || !to.rid) return;
    const last = this.pkHit.get(to.rid);
    this.pkHit.set(to.rid, this.time);
    this.pkUntil = Math.max(this.pkUntil, this.time + 150);
    if (last !== undefined && last > this.time - 90) return;
    const n = this.hooks.pkVictim?.(to.rid) ?? 1;
    if (n >= 3) this.pkFollow = true;
    if (this.zone.interior) return;
    this.spawnSuturer({ pk: 1 });
    this.float(this.player, n >= 3 ? t().pkEaterFollow : t().pkEaterCome, '#ff8a6a');
  }
  /** 내가 함께 친 사람이 쓰러졌다 — 그 사람의 두 배 힘을 가진 아주 빠른 대식자 둘 (공격자마다 둘 = 모두 합해 공격자의 두 배) */
  private pkKill(v: Walker | undefined, victimId: string) {
    if (this.realm !== 'real') return;
    const at = this.pkHit.get(victimId);
    if (at === undefined || at < this.time - 30) return;
    this.pkHit.delete(victimId);
    this.pkUntil = Math.max(this.pkUntil, this.time + 240);
    const ri = v?.rinfo;
    const mhp = Math.max(1000, ri?.mhp ?? 1000), lv = Math.max(1, ri?.lv ?? 1), atk = Math.max(0, ri?.atk ?? 0);
    const hp = Math.round(mhp * 2), dmg = Math.round((6 + atk * 3 + lv * 1.5) * 2);
    this.float(this.player, t().pkEaterTwo, '#ff5a4a');
    for (let k = 0; k < 2; k++) setTimeout(() => { if (!this.dead && !this.objects.destroyed && !this.zone.interior) this.spawnSuturer({ pk: 2, hp, dmg, speed: 3.1 }); }, 500 + k * 600);
  }
  /** 55차 선한 현실인: 신앙의 가호(잠시 사람의 공격이 닿지 않는다) */
  private wardUntil = 0;
  private wardNext = 0;
  private eaterHitAt = -99;
  /** 체력이 절반 아래로 떨어진 대식자는 실밥이 터지며 괴물로 변한다 */
  private transform(w: Walker) {
    w.monster = true;
    w.speed = Math.max(w.speed, 2.0); // 55차: PK 대식자는 더 빠를 수 있다
    w.act = null;
    this.dress(w, { ...w.look, outfit: 'stitched' }, 'needle', []);
    this.bubble(w, t().stitchBurst);
  }
  private removeWalker(w: Walker) {
    const k = this.walkers.indexOf(w);
    if (k >= 0) this.walkers.splice(k, 1);
    w.bubble?.destroy();
    w.bossGlow?.destroy(); w.leadRing?.destroy(); w.hshadow?.destroy(); w.ffGlow?.destroy();
    w.wings?.destroy();
    w.horns?.destroy(); w.sign?.destroy();
    if (w.cig) { w.cig.glow.destroy(); for (const q of w.cig.puffs) q.g.destroy(); w.cig = undefined; }
    w.ferum?.arms.forEach((a) => a.destroy());
    w.devTail?.destroy();
    w.pack?.under.destroy(); w.pack?.over.destroy();
    w.sprite.destroy();
    for (const o of this.walkers) if (o.target === w) o.target = null;
  }

  private npcWeapon(kind: NpcKind, gang?: Walker['gang']): string | null {
    if (kind === 'angel') return 'sword'; // 20차: 지옥문을 지키는 천사의 칼
    if (kind !== 'thug') return null;
    const r = Math.random();
    if (gang === 'robber') return ['knife', 'pipe', 'hatchet', 'bat'][Math.floor(r * 4)];
    if (gang === 'mafia') return r < 0.6 ? 'pistol' : 'dagger'; // 56차: 두 가지만 (그림 묶음 수를 줄인다)
    if (gang === 'pickpocket') return r < 0.35 ? 'knife' : null;
    if (gang === 'boxer') return null; // 맨몸: 팔꿈치·무릎·발차기
    if (gang === 'enforcer') return r < 0.45 ? 'metalbat' : r < 0.75 ? 'dagger' : 'pipe';
    if (gang === 'collector') return r < 0.5 ? 'pipe' : r < 0.8 ? 'bat' : 'knife';
    if (this.realm === 'real' && this.zone.shop !== false && this.zone.city !== 'hk' && !this.zone.interior) return r < 0.6 ? 'bat' : r < 0.8 ? 'pipe' : null; // 116차: 홍콩에 우주새가 생겨도 불량배 차림은 그대로 // 21차: 시작 구역 불량배는 야구배트를 자주 든다 (쓰러뜨리면 떨어뜨린다)
    return [null, 'bat', 'pipe', 'knife', 'bat', null][Math.floor(r * 6)];
  }

  /**
   * 27차: 현실의 행인·관광객 절반은 맞으면 맞선다. 큰 것(장우산·야구방망이)은 들고 다니는 게 보이고,
   * 작은 것(단검)과 아주 드문 권총은 품에 숨겼다가 싸울 때 꺼낸다. 권총 든 행인은 단단하고 세다
   */
  private rollPasserArms(noFight: boolean, tier = 0): { brave: boolean; hidden: string | null; gunman: boolean; vis: string | null } {
    const out = { brave: false, hidden: null as string | null, gunman: false, vis: null as string | null };
    if (this.realm !== 'real' || noFight) return out;
    out.brave = Math.random() < 0.45 + 0.2 * tier; // 29차: 끝 구역일수록 맞서는 사람이 많다 (45% → 65%)
    const r = Math.random();
    if (out.brave) {
      if (r < 0.03) { out.hidden = 'pistol'; out.gunman = true; }
      else if (r < 0.25) out.hidden = 'dagger';
      else if (r < 0.4) out.vis = 'umbrella';
      else if (r < 0.5) out.vis = 'bat';
    } else if (r < 0.1) out.vis = 'umbrella';
    return out;
  }
  private applyPasserArms(w: Walker, a: { brave: boolean; hidden: string | null; gunman: boolean }, tier = 0) {
    w.brave = a.brave; w.hidden = a.hidden; w.gunman = a.gunman;
    // 29차: 구역마다 단단함이 다르다 — 아속 140~200 · 사이 구역 220~320 · 끝 구역 360 (권총 행인은 세 배)
    w.ptier = tier;
    w.maxHp = w.hp = Math.round(140 * (1 + 1.6 * tier) * (a.gunman ? 3 : 1) * (w.civ ? CIV[w.civ].hp : 1));
  }
  // ───────── 42차: 시민 ─────────
  private rollCiv(): Civ {
    const seoul = this.zone.city === 'seoul';
    const night = (() => { const h = bangkokClock().h; return h >= 20 || h < 4; })();
    const wt = (c: Civ) => CIV[c].w * (c === 'bouncer' ? (this.zone.id === 'bkk-nana' || this.zone.id === 'bkk-soi8-17' ? 3 : 1) * (night ? 2 : 0.5) : 1) * (c === 'student' && night ? 0.2 : 1) * (c === 'rider' && seoul ? 1.2 : 1);
    const all = Object.keys(CIV) as Civ[];
    let r = Math.random() * all.reduce((a, c) => a + wt(c), 0);
    for (const c of all) { r -= wt(c); if (r <= 0) return c; }
    return 'office';
  }
  /**
   * 42차 시민 겉모습 → 43차: 서울과 방콕은 피부색이 아니라 옷차림으로 갈린다
   *   서울: 회사원은 짙은 정장·베이지 트렌치 · 학생은 남색 교복 재킷(야구모자도) · 아주머니는 선캡과 꽃무늬 · 어르신은 원색 등산복과 등산모 · 배달 기사는 색 재킷과 헬멧
   *   방콕: 회사원은 흰 셔츠에 검은 바지(재킷 없음) · 학생은 흰 교복 셔츠 · 아주머니는 헐렁한 꽃무늬 · 어르신은 밝은 셔츠와 농 모자 · 윈 기사는 주황 조끼 · 노점상은 농 모자
   */
  private civLook(c: Civ, armor: string[]): Look {
    const r = (n: number) => Math.floor(Math.random() * n);
    const pick = <T,>(a: T[]) => a[r(a.length)];
    const hk = this.zone.city === 'hk', seoul = this.zone.city === 'seoul' || hk; // 113차 홍콩: 도시 옷차림은 서울 쪽 (어르신 등산복 · 선캡은 빼고)
    const sex: 'm' | 'f' = c === 'auntie' ? 'f' : c === 'worker' || c === 'bouncer' ? 'm' : c === 'rider' ? (Math.random() < 0.9 ? 'm' : 'f') : Math.random() < 0.55 ? 'f' : 'm';
    const base = { sex, build: r(3), skin: r(3), hair: r(6), hairColor: r(3), top: 0, bottom: 0 };
    switch (c) {
      case 'office':
        if (seoul) {
          if (Math.random() < 0.3) armor.push(`trench${pick(['#b89a6a', '#a8885a', '#4a4440'])}`);
          else if (Math.random() < 0.8) armor.push(`jacket${pick(['#22262e', '#2e3440', '#3a3a44', '#262a34'])}`);
          return { ...base, hairColor: 0, cols: { 3: pick(['#f2f0ea', '#dce6f2', '#e8e4f0']), 4: pick(['#22262e', '#2e3440', '#26282e']), 5: '#141414' } };
        }
        if (Math.random() < 0.15) armor.push('jacket#3a3a44');
        return { ...base, cols: { 3: pick(['#f6f4ee', '#f6f4ee', '#e8f0f6', '#c8d8e8']), 4: pick(['#141416', '#1e2028', '#2a2c34']), 5: '#141414' } };
      case 'student':
        if (seoul) { armor.push(pick(['jacket#1e2a4a', 'jacket#2a2e3a', 'jacket#4a2a34'])); if (sex === 'm' && Math.random() < 0.3) armor.push(`cap${pick(['#141416', '#f2f0ea', '#2a3a5a'])}`); }
        return { ...base, build: r(2), hair: sex === 'f' ? pick([2, 4]) : pick([0, 1, 5]), hairColor: 0, cols: { 3: seoul ? pick(['#f4f4f0', '#e8ecf2']) : '#fafaf6', 4: seoul ? pick(['#2a2e40', '#3a3e48']) : pick(['#1e2a44', '#141418']), 5: seoul ? '#f0f0ea' : pick(['#141414', '#f0f0ea']) } };
      case 'auntie':
        if (seoul && Math.random() < (hk ? 0.25 : 0.65)) armor.push(`visor${pick(['#f2f0ea', '#e8c0d0', '#c8e0f0', '#f0e0a0'])}`);
        return seoul
          ? { ...base, build: 1 + r(2), hair: 0, hairColor: r(2), outfit: Math.random() < 0.25 ? 'apron' : undefined, cols: { 3: pick(['#c8507a', '#8a5aa8', '#d86a4a', '#2a8aa8']), 4: pick(['#141416', '#2e2e36', '#3a3440']), 7: pick(['#e8c0c8', '#c8d8e8']), 5: '#2a2620' } }
          : { ...base, build: 1 + r(2), hair: pick([0, 2]), hairColor: 0, outfit: Math.random() < 0.35 ? 'apron' : undefined, cols: { 3: pick(['#e0a040', '#5a9a6a', '#d8607a', '#f0c860', '#6ab0c8']), 4: pick(['#4a3a30', '#6a4a3a', '#3a4a3a']), 7: pick(['#e8d0a0', '#d8e8c0']), 5: '#5a4a40' } };
      case 'elder':
        if (hk) return { ...base, build: r(2), hair: sex === 'm' ? pick([0, 5]) : pick([0, 2]), cols: { 2: pick(['#c8c4bc', '#a8a49c', '#3a3430']), 3: pick(['#f2f0ea', '#e8e4dc', '#c8d8e8', '#d8c8a8']), 4: pick(['#4a4a50', '#5a5448', '#2a2c34']), 5: '#2a2a2e' } }; // 흰 러닝셔츠 · 폴로셔츠 · 회색 바지
        if (seoul) {
          armor.push(`jacket${pick(['#c8302a', '#6a3aa8', '#1a8a6a', '#e86a1a', '#2a5ac8'])}`);
          if (Math.random() < 0.7) armor.push(`cap${pick(['#c8b890', '#4a4a3a', '#8a2a2a'])}`);
          return { ...base, build: r(2), hair: sex === 'm' ? pick([0, 5]) : 0, cols: { 2: pick(['#c8c4bc', '#a8a49c', '#3a3430']), 3: pick(['#e8e4dc', '#4a4a50']), 4: pick(['#3a3a3e', '#5a5448']), 5: '#2a2a2e' } };
        }
        if (Math.random() < 0.4) armor.push('ngob#c8a868');
        return { ...base, build: r(2), hair: sex === 'm' ? pick([0, 5]) : pick([2, 4]), cols: { 2: pick(['#c8c4bc', '#a8a49c', '#e0dcd4']), 3: pick(['#f0e8d8', '#d8e8f0', '#e8d8a0', '#a8c8a0']), 4: pick(['#6a4a3a', '#4a4640', '#3a4a6a']), 5: '#3a3430' } };
      case 'worker':
        armor.push('workpants', `vest${pick(['#e8741a', '#d8c83a', '#8ac83a'])}`, 'helmet#e8c83a');
        return { ...base, build: 1 + r(2), hair: 5, cols: { 3: pick(['#7a6a4a', '#5a6a7a', '#8a5a3a']), 5: '#4a3a2a' } };
      case 'bouncer':
        return { ...base, build: 2, hair: 5, hairColor: 0, cols: { 3: '#121214', 4: '#121214', 5: '#0a0a0a' } };
      case 'rider':
        if (seoul) armor.push(`jacket${pick(['#2ab8b0', '#e8a020', '#1a6ad8', '#141416'])}`, 'helmet#f2f2f2');
        else { armor.push('vest#e8741a'); if (Math.random() < 0.4) armor.push(`cap${pick(['#141416', '#e8741a', '#2a3a5a'])}`); }
        return { ...base, hair: pick([0, 1, 5]), cols: { 3: pick(['#3a4a5a', '#5a5a5e', '#e8e4dc']), 4: pick(['#2a2c30', '#3a3a30']), 5: '#1a1a1a' } };
      case 'vendor':
        if (seoul) { if (sex === 'f' && Math.random() < 0.6) armor.push('visor#f2f0ea'); else if (sex === 'm') armor.push('vest#3a4a3a'); }
        else { if (Math.random() < 0.55) armor.push('ngob#c8a868'); if (sex === 'm') armor.push('vest#4a6a8a'); }
        return { ...base, outfit: sex === 'f' ? 'apron' : undefined, cols: { 3: seoul ? pick(['#5a6a7a', '#8a3a3a', '#d8d0c0']) : pick(['#d8d0c0', '#e8c8a0', '#c8d8c8', '#f0d860']), 4: pick(['#3a3a30', '#2a2a2e']), 7: seoul ? pick(['#2a3a5a', '#8a2a2a']) : pick(['#4a6a8a', '#8a3a3a', '#5a6a3a']), 5: '#2a2622' } };
    }
  }
  private civArms(c: Civ): { brave: boolean; hidden: string | null; gunman: boolean; vis: string | null } {
    const d = CIV[c];
    return { brave: Math.random() < d.brave, hidden: d.hid && Math.random() < d.hid[1] ? d.hid[0] : null, gunman: false, vis: d.vis && Math.random() < d.vis[1] ? d.vis[0] : null };
  }
  /** 구역 끝(이웃 구역으로 넘어가는 언저리)의 걸을 수 있는 칸 — 플레이어에게서 너무 멀면 없음 */
  private edgeSpot(p: Walker): [number, number] | null {
    const W = this.zone.W;
    for (const side of Math.random() < 0.5 ? [0, 1] : [1, 0]) {
      const i = side ? W - 3 - Math.floor(Math.random() * 12) : 2 + Math.floor(Math.random() * 12);
      if (Math.abs(i - p.x) > 40) continue;
      const s = randomWalkTileNear(this.zone, i, Math.floor(p.y), 14, ['soi', 'walk', 'lot']);
      if (s) return s;
    }
    return null;
  }
  /** 42차: 시민의 신경 긁기 — 곁을 지나며 한마디, 가끔은 어깨로 툭 (한 번에 하나, 몇 초에 한 번) */
  private jabT = 6;
  private civJab(w: Walker, d: number, dt: number) {
    if (this.jabT > 0 || this.dead || this.invisible || w.target || w.flee > 0 || w.bubble || this.working?.on || this.zone.interior) return;
    if (d > 3.2 || Math.random() > dt * (w.civ ? 0.5 : 0.25)) return;
    const L = t();
    const p = this.player;
    this.jabT = 7 + Math.random() * 9;
    if (d < 1.3 && Math.random() < 0.35) {
      // 어깨로 툭: 살짝 밀린다 (맞은 것은 아니다)
      const dx = p.x - w.x, dy = p.y - w.y, n = Math.hypot(dx, dy) || 1;
      p.kb = { dx: (dx / n) * 0.35, dy: (dy / n) * 0.35, t: 0.15 };
      w.squashT = 0.1;
      this.bubble(w, L.bump[Math.floor(Math.random() * L.bump.length)]);
      return;
    }
    const pool = w.civ && Math.random() < 0.7 ? L.civ[w.civ].jab : L.jab;
    w.dir = dirFromTile(p.x - w.x, p.y - w.y, w.dir);
    this.bubble(w, pool[Math.floor(Math.random() * pool.length)]);
  }
  /** 45차 싸움 중의 말: 시민은 시민답게, 불량배·강도·마피아·무에타이·행동대장은 저마다 — 때렸을 때와 맞았을 때가 다르다 */
  private fightBark(w: Walker, hitter: boolean) {
    if (w.down > 0 || w.bubble || (w.barkT ?? 0) > this.time || Math.random() > 0.38) return;
    w.barkT = this.time + 4 + Math.random() * 4;
    const L = t() as unknown as Record<string, string[] | Record<string, string[]>>;
    const crook = w.kind === 'thug';
    const g = w.weak === 'drunk' ? 'drunk' : w.gang ?? (crook ? 'thug' : 'civ');
    const byGang = (L[hitter ? 'barkHitG' : 'barkHurtG'] as Record<string, string[]>)[g];
    const pool = byGang && Math.random() < 0.6 ? byGang : (L[crook ? (hitter ? 'crookHit' : 'crookHurt') : hitter ? 'civHit' : 'civHurt'] as string[]);
    if (pool?.length) this.bubble(w, pool[Math.floor(Math.random() * pool.length)]);
  }
  /** 맞선다: 숨긴 무기가 있으면 꺼낸다 */
  private standUp(w: Walker, by: Walker) {
    w.flee = 0; w.path = [];
    if (!w.target) {
      w.target = by;
      // 29차: 싸움이 시작된 자리에서부터 12칸 — 걷다가 제자리에서 멀어진 행인이 맞서자마자 포기하던 것(서로 공격을 멈추는 느낌) 고침
      w.home = [Math.floor(w.x), Math.floor(w.y)];
      const L = t();
      const one = (a: string[]) => a[Math.floor(Math.random() * a.length)];
      if (w.hidden) { this.dress(w, w.look, w.hidden); w.hidden = null; this.bubble(w, one(w.gunman ? L.passerGun : L.passerDraw)); }
      else this.bubble(w, one(L.passerFight));
      // 42차: 오토바이 기사·노점상은 동료가 몰려온다
      if (w.civ && CIV[w.civ].rally && by.isPlayer) {
        let n = 0;
        for (const o of this.walkers) {
          if (o === w || o.civ !== w.civ || o.down > 0 || o.target || n >= 3 || Math.hypot(o.x - w.x, o.y - w.y) > 11) continue;
          o.target = by; o.flee = 0; o.path = []; o.home = [Math.floor(o.x), Math.floor(o.y)]; o.brave = true;
          if (!n) this.bubble(o, one(L.civRally));
          n++;
        }
      }
    }
  }
  /** 플레이어 근처 보도(불량배는 골목)에 사람을 세운다. 이미 있던 사람이면 자리만 옮긴다 */
  private spawnNpc(kind: NpcKind, existing?: Walker, weakIn?: Walker['weak'], gangIn?: Walker['gang']) {
    const p = this.netRole === 'host' && (kind === 'passer' || kind === 'thug') ? this.leastBody() : this.player;
    let weak = existing?.weak ?? weakIn;
    let gang = existing?.gang ?? gangIn;
    const prefer: Parameters<typeof randomWalkTileNear>[4] = kind === 'thug' ? ['soi', 'walk'] : ['walk', 'cross', 'park'];
    let spot: [number, number] | null = null;
    // 42차: 현실의 거리의 적은 대로변이 아니라 골목(소이)과 구역 끝(이웃 구역으로 넘어가는 언저리)에 산다
    const streetThug = kind === 'thug' && this.realm === 'real' && weak !== 'shade' && !this.gangZone();
    for (let n = 0; n < (streetThug ? 12 : 6) && !spot; n++) {
      const s = streetThug ? (n % 3 === 2 ? this.edgeSpot(p) : randomWalkTileNear(this.zone, Math.floor(p.x), Math.floor(p.y), 30, ['soi'])) : randomWalkTileNear(this.zone, Math.floor(p.x), Math.floor(p.y), 24, prefer);
      if (s && this.bodies().every((b) => Math.hypot(s[0] - b.x, s[1] - b.y) > 9)) spot = s;
    }
    if (!spot) return;
    if (kind === 'thug' && this.realm === 'real' && weak !== 'shade') ({ weak, gang } = this.rollThug(spot));
    // 19차: 현실 거리의 행인 넷에 하나는 외국인 관광객 (나나·소이 11 쪽은 더 많다)
    const tourRate = this.zone.id === 'bkk-nana' || this.zone.id === 'bkk-soi8-17' ? 0.34 : 0.24;
    const tour = kind === 'passer' && this.realm === 'real' && !weak && Math.random() < tourRate ? (['w', 'w', 'b', 'a', 'a'] as const)[Math.floor(Math.random() * 5)] : undefined;
    const lookOf = () => {
      if (!tour) return this.npcLook(kind, weak, gang);
      const key = `tour|${JSON.stringify(tour)}|${this.clothSeason()}`;
      let pool = LOOK_POOL.get(key);
      if (!pool) LOOK_POOL.set(key, (pool = []));
      if (pool.length >= 4) return pool[Math.floor(Math.random() * pool.length)];
      const l = this.dressForSeason(this.touristLook(tour), kind); // 35차: 서울 겨울엔 관광객도 패딩
      pool.push(l);
      return l;
    };
    // 42차: 현실의 행인 열에 일곱은 종류가 있는 시민 (회사원 · 학생 · 아주머니 · 노인 · 노동자 · 클럽 경비 · 오토바이 기사 · 노점상)
    const civ = kind === 'passer' && this.realm === 'real' && !tour && !weak && Math.random() < 0.7 ? this.rollCiv() : undefined;
    const civArmor: string[] = [];
    const look = civ ? this.civLook(civ, civArmor) : lookOf();
    // 27차: 행인의 무기는 옷을 입힐 때 한 번에 (두 번 합치지 않게)
    const tier = kind === 'passer' ? this.passerTier(spot[0], spot[1]) : 0;
    const arms = civ ? this.civArms(civ) : kind === 'passer' ? this.rollPasserArms(!!weak || !!look.child, tier) : null;
    const weapon = weak ? null : arms ? arms.vis : this.npcWeapon(kind, gang);
    if (existing) {
      Object.assign(existing, { x: spot[0] + 0.5, y: spot[1] + 0.5, path: [], hp: existing.maxHp, down: 0, target: null, firstBy: null, flee: 0, home: spot, pick: undefined, stalk: 0 });
      existing.act = null;
      existing.pend = null;
      existing.tour = tour;
      existing.civ = civ;
      this.dress(existing, look, weapon, civArmor);
      this.makeWeak(existing, weak);
      this.makeGang(existing, gang);
      if (arms) this.applyPasserArms(existing, arms, tier);
      return;
    }
    const w = this.makeWalker(look, spot[0], spot[1], kind, weapon, civArmor);
    w.tour = tour;
    w.civ = civ;
    this.makeWeak(w, weak);
    this.makeGang(w, gang);
    if (arms) this.applyPasserArms(w, arms, tier);
    if (kind === 'angel') { this.giveWings(w, 0xf8f4ea); w.maxHp = w.hp = 900; w.speed = 1.1; }
    this.walkers.push(w);
  }

  // ───────────────────────── 건물 안 ─────────────────────────
  private clerkW: Walker | null = null;
  // ───── 46차 천국 예배 ─────
  private serviceOn = false;
  private serviceSeat: [number, number] | null = null;
  private seat: { i: number; j: number; pose: 'sit' | 'lotus'; dir: Dir; dy?: number } | null = null;
  /** 예배 중인가 (성소 안을 채우는 사람 수가 다르다) · 내 자리를 비워 둔다 */
  setService(on: boolean, seat: [number, number] | null = null) { this.serviceOn = on; this.serviceSeat = seat; }
  /** 예배 자리 후보: 앞쪽 가운데에서 가까운 순 */
  serviceSeats(): [number, number][] {
    const info = this.zone.interior; if (!info) return [];
    const mid = this.zone.W / 2;
    return info.seats.slice().sort((a, b) => (a[1] + Math.abs(a[0] + 0.5 - mid) * 0.6) - (b[1] + Math.abs(b[0] + 0.5 - mid) * 0.6));
  }
  /** 자리에 앉힌다 (null이면 일어난다). 앉아 있는 동안은 걷지도 치지도 않는다 */
  seatPlayer(s: { i: number; j: number; pose: 'sit' | 'lotus'; dir: Dir; dy?: number } | null) {
    const p = this.player;
    this.seat = s;
    if (s) { this.cancelActs(); p.path = []; p.target = null; p.act = null; this.dress(p, p.look, null, []); this.holdSeat(); }
    else { p.still = undefined; this.dress(p, p.look, this.gear.weapon, this.gear.armor); } // 53차: 일어나면 입던 갑옷 · 든 무기를 그대로 (예전엔 칼을 뺐다 껴야 갑옷이 돌아왔다)
  }
  get seated() { return !!this.seat; }
  playerTile() { return { i: Math.floor(this.player.x), j: Math.floor(this.player.y) }; }
  // ───── 46차 쌍둥이 (노을이 부모천사) ─────
  private spawnTwins() {
    const mk = (sex: 'm' | 'f', i: number, j: number, which: 'boy' | 'girl') => {
      const look: Look = sex === 'm'
        ? { sex: 'm', build: 0, skin: 1, hair: 1, hairColor: 0, top: 0, bottom: 0, cols: { 2: '#2a1e18', 3: '#8ab8e8', 4: '#e8e2d4', 5: '#6a4a32' } }
        : { sex: 'f', build: 0, skin: 1, hair: 4, hairColor: 0, top: 0, bottom: 0, cols: { 2: '#2a1e18', 3: '#f2a8bc', 4: '#f6f0e8', 5: '#c86a7a' } };
      const w = this.makeWalker(look, i, j, 'soul');
      w.size = 0.62; w.speed = 1.5; w.maxHp = w.hp = 99999; w.twin = which; w.wait = 1 + Math.random() * 2; w.home = [i, j];
      this.walkers.push(w);
      return w;
    };
    mk('m', 7, 5, 'boy'); mk('f', 8, 6, 'girl');
  }
  /** 54차 쌍둥이 술래잡기에 끼기: 60초 — 술래는 셋 중 누구든, 닿으면 넘어간다. 끝날 때 술래인 사람이 진다 */
  private tagGame: { it: Walker; t: number; hold: number } | null = null;
  startTag() {
    const tw = this.walkers.filter((x) => x.twin);
    if (tw.length < 2 || this.tagGame) return;
    const all = [this.player, ...tw];
    this.tagGame = { it: all[Math.floor(Math.random() * all.length)], t: 60, hold: 2 };
    for (const x of tw) { x.tagNear = 0; x.path = []; x.speed = 2.1; }
    const L = t(); this.hooks.notice(this.tagGame.it === this.player ? L.tagYouIt : L.tagTwinIt.replace('{n}', this.tagGame.it.twin === 'boy' ? L.twinBoy : L.twinGirl));
  }
  private updateTag(dt: number) {
    const g = this.tagGame!, p = this.player, L = t();
    g.t -= dt; g.hold -= dt;
    const tw = this.walkers.filter((x) => x.twin);
    if (g.t <= 0 || !tw.length || this.zone.interior?.kind !== 'cloudisle') {
      this.tagGame = null;
      const lost = g.it === p;
      this.hooks.notice(lost ? L.tagLose : L.tagWin.replace('{n}', g.it.twin === 'boy' ? L.twinBoy : L.twinGirl));
      for (const x of tw) this.bubble(x, (lost ? L.tagTwinWin : L.tagTwinLose)[Math.floor(Math.random() * 3)].replaceAll('{sib}', p.look.sex === 'f' ? '누나' : '형아'));
      return;
    }
    if (g.hold > 0) return;
    for (const a of [p, ...tw]) if (a !== g.it && Math.hypot(a.x - g.it.x, a.y - g.it.y) < 0.85) { // 닿았다 — 술래가 넘어간다
      const was = g.it; g.it = a; g.hold = 1.4;
      if (a === p) { this.float(p, L.tagYouItShort, '#ffd27a'); this.bubble(was, L.twinTag[Math.floor(Math.random() * L.twinTag.length)]); }
      else { this.bubble(a, L.twinCaught[Math.floor(Math.random() * L.twinCaught.length)]); a.path = []; }
      break;
    }
    for (const w of tw) {
      w.repathT -= dt;
      if (w.repathT > 0 && w.path.length) continue;
      w.repathT = g.it === w ? 0.4 : 0.8;
      let ti: number, tj: number;
      if (g.it === w) { const prey = Math.random() < 0.6 ? p : tw.find((x) => x !== w) ?? p; ti = Math.floor(prey.x); tj = Math.floor(prey.y); }
      else { const ax = w.x + (w.x - g.it.x) * 2 + (Math.random() - 0.5) * 4, ay = w.y + (w.y - g.it.y) * 2 + (Math.random() - 0.5) * 4; ti = Math.max(2, Math.min(this.zone.W - 3, Math.floor(ax))); tj = Math.max(5, Math.min(this.zone.H - 3, Math.floor(ay))); }
      const path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), ti, tj);
      if (path) w.path = path;
    }
  }
  /** 쌍둥이: 내 오두막 둘레를 쫓아다니며 장난 · 가끔 내게 달려와 한마디 */
  private thinkTwin(w: Walker, moving: boolean, dt: number) {
    const p = this.player;
    if (!w.bubble && Math.random() < dt * 0.05) { const b = t().twinBark, sib = this.player.look.sex === 'f' ? '누나' : '형아'; this.bubble(w, b[Math.floor(Math.random() * b.length)].replaceAll('{sib}', sib)); }
    // 47차: 둘이 술래잡기하며 뛰어논다 — 오빠(업이)가 먼저 술래, 잡으면 술래가 바뀐다. 가끔 내게 달려온다
    const o = this.walkers.find((x) => x.twin && x !== w);
    if (o && !w.tagNear) {
      if (w.tagIt === undefined) w.tagIt = w.twin === 'boy';
      w.speed = 2.3;
      const d = Math.hypot(o.x - w.x, o.y - w.y);
      w.wait -= dt;
      if (w.tagIt && d < 0.9 && w.wait <= 0) {
        w.tagIt = false; o.tagIt = true; o.wait = 1.2; w.wait = 0.4; w.path = []; o.path = [];
        const L = t(); this.bubble(w, L.twinTag[Math.floor(Math.random() * L.twinTag.length)]); if (!o.bubble) this.bubble(o, L.twinCaught[Math.floor(Math.random() * L.twinCaught.length)]);
        if (Math.random() < 0.25) { w.tagNear = 4; }
        return;
      }
      if (w.wait > 0) return;
      w.repathT -= dt;
      if (w.repathT > 0 && moving) return;
      w.repathT = w.tagIt ? 0.45 : 0.9;
      let ti: number, tj: number;
      if (w.tagIt) { ti = Math.floor(o.x); tj = Math.floor(o.y); }
      else { const ax = w.x + (w.x - o.x) * 2 + (Math.random() - 0.5) * 4, ay = w.y + (w.y - o.y) * 2 + (Math.random() - 0.5) * 4; ti = Math.max(2, Math.min(this.zone.W - 3, Math.floor(ax))); tj = Math.max(5, Math.min(this.zone.H - 3, Math.floor(ay))); }
      const path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), ti, tj);
      if (path) w.path = path;
      return;
    }
    if (w.tagNear) { w.tagNear -= dt; if (w.tagNear <= 0) w.tagNear = 0; w.speed = 1.5; }
    if (moving) return;
    w.wait -= dt;
    if (w.wait > 0) { if (Math.hypot(p.x - w.x, p.y - w.y) < 5) w.dir = dirFromTile(p.x - w.x, p.y - w.y, w.dir); return; }
    w.wait = 1.5 + Math.random() * 3;
    const near = Math.random() < 0.3;
    const ti = near ? Math.floor(p.x + (Math.random() - 0.5) * 3) : 2 + Math.floor(Math.random() * 7), tj = near ? Math.floor(p.y + 1 + Math.random() * 1.5) : 5 + Math.floor(Math.random() * 5);
    const path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), ti, tj);
    if (path) w.path = path;
  }
  /** 오두막 문 앞에 서면 (내 집 · 쌍둥이네) */
  private hutAt = '';
  private checkHutDoor() {
    const info = this.zone.interior;
    if (!info || info.kind !== 'cloudisle' || this.player.path.length) return;
    const pi = Math.floor(this.player.x), pj = Math.floor(this.player.y);
    const hit = info.furn.find((f) => (f.kind === 'hut' || f.kind === 'hut2') && pj === f.j + f.d && pi >= f.i + 1 && pi <= f.i + f.w - 2);
    const key = hit ? `${hit.kind}` : '';
    if (key && key !== this.hutAt) this.hooks.hutDoor(hit!.kind === 'hut' ? 'mine' : 'twins');
    this.hutAt = key;
  }
  /** 90차 지붕 빌딩 승강기 앞에 서면 (환생 로비로 가는 길) */
  private liftAt = false;
  private checkSkyLift() {
    const info = this.zone.interior;
    if (!info || info.kind !== 'hpalace' || this.player.path.length) { this.liftAt = false; return; }
    const pi = Math.floor(this.player.x), pj = Math.floor(this.player.y);
    const hit = info.furn.some((f) => f.kind === 'skyelev' && pi >= f.i + 1 && pi <= f.i + f.w - 2 && pj >= f.j + f.d && pj <= f.j + f.d + 1);
    if (hit && !this.liftAt) this.hooks.heavenAct('lift');
    this.liftAt = hit;
  }
  /** 90차 전망대 망원경 곁에 서면 들여다본다 */
  private scopeAt = '';
  private checkScope() {
    if (!this.zone.heavenGen || this.zone.interior || this.player.path.length) { if (this.player.path.length) this.scopeAt = ''; return; }
    const p = this.player;
    const sc = this.zone.props.find((pr) => pr.kind === ('telescope' as Prop['kind']) && Math.hypot(pr.i + 0.5 - p.x, pr.j + 0.5 - p.y) < 1.5);
    const key = sc ? `${sc.i},${sc.j}` : '';
    if (key && key !== this.scopeAt) this.hooks.heavenAct('scope');
    this.scopeAt = key;
  }
  /** 47차 출입국 심사대 앞에 서면 */
  private immigAt = false;
  private checkImmig() {
    const info = this.zone.interior;
    if (!info || info.kind !== 'airport' || this.player.path.length) { this.immigAt = false; return; }
    const pi = Math.floor(this.player.x), pj = Math.floor(this.player.y);
    const hit = info.furn.some((f) => f.kind === 'immig' && pi >= f.i - 1 && pi <= f.i + f.w && pj >= f.j + f.d && pj <= f.j + f.d + 1);
    if (hit && !this.immigAt) this.hooks.immig();
    this.immigAt = hit;
  }
  /**
   * 87차 공항 사람들: 체크인 직원 넷(말 거는 직원 포함) · 출국 심사관 둘(모자) · 보안 요원 · 안내 데스크 · 청소 직원 · 줄 선 여행객 · 시내 택시 기사.
   * 서울은 남색 제복과 하늘색, 방콕은 자주 제복 · 카키 경찰 제복(심사관) · 하늘색 셔츠의 택시 기사 · 가사를 걸친 스님
   */
  private setupAirport(info: NonNullable<Zone['interior']>) {
    const hk = this.zone.city === 'hk', bkk = this.zone.city !== 'seoul' && !hk, L = t(), T = L.apStaff, seed = Math.abs(info.from.b) + 3; // 113차 홍콩 공항: 청록 제복 · 스님 없음
    const uni = (role: 'agent' | 'immig' | 'sec' | 'info' | 'clean', k: number): Look => {
      const sex = role === 'immig' || role === 'sec' ? (k % 3 ? 'm' : 'f') : role === 'clean' ? 'f' : k % 2 ? 'm' : 'f';
      const c: Record<string, [string, string]> = bkk
        ? { agent: ['#6a2a78', '#3a1a40'], immig: ['#7a6440', '#4a3a24'], sec: ['#22304a', '#1a2030'], info: ['#a8842e', '#2a2a30'], clean: ['#7aa8c8', '#3a4a5a'] }
        : hk ? { agent: ['#1f4f5a', '#1e2a34'], immig: ['#26304a', '#161c2a'], sec: ['#1a1c22', '#1a1c22'], info: ['#1f7a72', '#2a2e36'], clean: ['#6a8a84', '#3a4a48'] }
        : { agent: ['#1e2e4e', '#1e2a3a'], immig: ['#1c2638', '#141a26'], sec: ['#1a1c22', '#1a1c22'], info: ['#2f7fc0', '#2a2e36'], clean: ['#8a929c', '#4a4e56'] };
      const [top, bot] = c[role];
      return { sex, build: 1, skin: bkk ? 1 + (k % 2) : 0, hair: sex === 'f' ? 3 : 0, hairColor: k % 3 === 2 ? 1 : 0, top: 0, bottom: 0, outfit: 'casual', cols: { 3: top, 4: bot, 5: '#141414', 9: top } } as Look;
    };
    const stand = (look: Look, i: number, j: number, d: Dir, mut: string, title: string, armor: string[] = []) => {
      if (!walkable(this.zone, i, j)) return null;
      const w = this.makeWalker(look, i, j, 'soul', null, armor);
      w.dir = d; w.wait = 1e9; w.speed = 0; w.maxHp = w.hp = 99999; w.mut = mut; w.title = title;
      this.walkers.push(w); return w;
    };
    if (this.clerkW) { const c = this.clerkW; this.dress(c, uni('agent', seed), null, []); c.title = T.agent; }
    [3, 9, 11].forEach((i, k) => stand(uni('agent', seed + k + 1), i, 1, 'sw', 'aagent', T.agent));
    const W = this.zone.W, H = this.zone.H;
    stand(uni('immig', seed), W - 6, 3, 'sw', 'aimmig', T.immig, ['cap']);
    stand(uni('immig', seed + 1), W - 3, 3, 'sw', 'aimmig', T.immig, ['cap']);
    stand(uni('sec', seed), W - 5, 7, 'sw', 'asec', T.sec, ['cap']);
    stand(uni('info', seed), 19, 8, 'sw', 'ainfo', T.info);
    stand(uni('clean', seed), 10, H - 4, 'ne', 'aclean', T.clean);
    stand(uni('info', seed + 2), 1, 13, 'se', 'axch', T.xch); // 87차 환전소 (왼쪽 벽 시세판 앞)
    // 줄 선 여행객 (카운터를 본다) · 방콕은 의자에 스님 한 분
    for (const [i, j] of [[4, 6], [5, 7], [9, 6]] as const) stand(this.npcLook('passer'), i, j, 'ne', 'atrav', T.trav);
    // 의자 칸은 걸을 수 없는 칸이라 stand가 아니라 직접 앉힌다 (예배당 의자와 같은 방식)
    const sit = (look: Look, i: number, j: number, mut: string, title: string) => { const w = this.makeWalker(look, i, j, 'soul'); w.x = i + 0.5; w.y = j + 0.38; w.still = 'sit'; w.dir = 'ne'; w.wait = 1e9; w.speed = 0; w.maxHp = w.hp = 99999; w.mut = mut; w.title = title; this.walkers.push(w); };
    if (bkk) sit(monkLook(seed), 6, 9, 'amonk', T.monk);
    sit(this.npcLook('passer'), 4, 11, 'atrav', T.trav); sit(this.npcLook('passer'), 19, 13, 'atrav', T.trav);
    // 시내로 가는 택시 기사 (입구 택시 표지 곁)
    const dw = stand(bkk
      ? { sex: 'm', build: 1, skin: 1, hair: 1, hairColor: 0, top: 0, bottom: 0, outfit: 'casual', cols: { 3: '#8ab8dc', 4: '#2a2c34', 5: '#1a1a1a', 9: '#8ab8dc' } } as Look
      : hk ? { sex: 'm', build: 2, skin: 0, hair: 5, hairColor: 1, top: 0, bottom: 0, outfit: 'casual', cols: { 3: '#f2f0ea', 4: '#3a3a40', 5: '#1a1a1a', 9: '#f2f0ea' } } as Look // 홍콩 택시 기사: 흰 셔츠의 나이 든 아저씨
      : { sex: 'm', build: 1, skin: 0, hair: 0, hairColor: 2, top: 0, bottom: 0, outfit: 'casual', cols: { 3: '#3a4a62', 4: '#2a2a30', 5: '#1a1a1a', 9: '#3a4a62' } } as Look, 14, H - 3, 'sw', '', L.cabDriver);
    if (dw) { dw.cab = 'back'; dw.mut = undefined; }
  }
  /** 88차: 공항에서 돈 없이 탄 택시 기사 — 시내에 내리자마자 요금을 내라며 덤빈다 (멀리 도망치거나 오래 버티면 포기한다) */
  spawnAngryCab(line: string) {
    const p = this.player, seoul = this.zone.city === 'seoul';
    const c = randomWalkTileNear(this.zone, Math.floor(p.x), Math.floor(p.y), 2, ['walk', 'soi', 'cross', 'lot', 'road', 'park']) ?? [Math.floor(p.x), Math.floor(p.y)];
    const w = this.makeWalker(cabLook(seoul, this.zone.city === 'hk'), c[0], c[1], 'thug', 'crowbar');
    w.maxHp = w.hp = 260; w.target = p; w.cabAngry = { t: 0, far: 0 }; w.title = t().cabDriver;
    w.speed = Math.min(w.speed, p.speed * 0.82); // 배 나온 택시 기사 — 달아나면 따라잡지 못한다 (도주할 수 있게)
    w.dir = dirFromTile(p.x - w.x, p.y - w.y, 'sw');
    this.walkers.push(w);
    this.bubble(w, line);
  }
  // ───── 122차 구타 유발자: 지나가던 행인(현실) · 영혼(지옥)이 가끔 욕을 하며 먼저 덤빈다 — 맞받아쳐도 죄가 아니다 ─────
  private provokeT = 45 + Math.random() * 60;
  private updateProvoke(dt: number) {
    if (this.hooks.trait?.() !== 'provoker' || this.dead || this.invisible || this.zone.interior || (this.realm !== 'real' && this.realm !== 'hell') || this.working?.on) return;
    if ((this.provokeT -= dt) > 0) return;
    this.provokeT = 70 + Math.random() * 110; // 2분 안팎에 한 번
    const p = this.player;
    if (this.safeAt(p.x, p.y) || this.walkers.some((w) => w.target === p && w.down <= 0)) return; // 쉬는 곳이거나 이미 싸우는 중이면 넘긴다
    let v: Walker | null = null, bd = 7;
    for (const o of this.walkers) {
      if ((o.kind !== 'passer' && o.kind !== 'soul') || o.mirror || o.down > 0 || o.target || o.tail || o.vend || o.still || o.look.child || o.flee > 0 || o.taxi || o.preach !== undefined || o.cage || o.hkRole || o.kwonsa || o.job) continue;
      const d = Math.hypot(o.x - p.x, o.y - p.y);
      if (d < bd) { bd = d; v = o; }
    }
    const L = TRAIT_TX[lang()];
    if (!v) {
      // 손님 기기(행인은 방장 것을 비춘다): 그 자리에 나만 보는 시비꾼 하나
      if (this.realm !== 'real' || this.netRole !== 'guest') return;
      const c = randomWalkTileNear(this.zone, Math.floor(p.x), Math.floor(p.y), 4, ['walk', 'soi', 'cross', 'lot', 'park']);
      if (!c) return;
      v = this.makeWalker(this.npcLook('passer'), c[0], c[1], 'thug');
      v.maxHp = v.hp = 220; v.cabAngry = { t: 0, far: 0 }; // 화난 택시 기사처럼: 멀어지면 단념하고 떠난다
      this.walkers.push(v);
    }
    v.target = p; v.firstBy = v; v.provoked = true; v.brave = true; v.flee = 0; v.path = []; v.repathT = 0; v.wait = 0;
    v.home = [Math.floor(v.x), Math.floor(v.y)];
    v.dir = dirFromTile(p.x - v.x, p.y - v.y, v.dir);
    this.bubble(v, L.provoke[Math.floor(Math.random() * L.provoke.length)]);
  }
  private updateAngryCab(dt: number) {
    const p = this.player, L = t();
    for (const w of [...this.walkers]) {
      const c = w.cabAngry;
      if (!c || w.sprite.destroyed) continue;
      if (c.leave !== undefined) { if (this.time > c.leave) this.removeWalker(w); continue; }
      if (w.down > 0) { c.leave = this.time + 12; continue; } // 쓰러지면 일어나 제 갈 길로
      c.t += dt;
      c.far = Math.hypot(w.x - p.x, w.y - p.y) > 9 ? c.far + dt : 0;
      if (c.far > 2.5 || c.t > 45 || this.dead) {
        c.leave = this.time + 7; w.target = null; w.path = [];
        const to = randomWalkTileNear(this.zone, Math.floor(w.x), Math.floor(w.y), 12, ['walk', 'soi', 'cross', 'road']);
        if (to) w.path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), to[0], to[1]) ?? [];
        this.bubble(w, L.cabGiveUp[Math.floor(Math.random() * L.cabGiveUp.length)]);
      }
    }
  }
  // ───── 87차 택시 승강장: 구역 양 끝마다 빈 택시 셋 · 기사 하나 (말을 걸면 공항으로) ─────
  /** 차가 다니지 않는 찻길(세로 길 · 차로 밖) → 골목 → 빈터 순으로, 구역 끝에서 18칸 안에 택시 셋(한 대에 두 칸)이 나란히 설 자리를 고른다 */
  private taxiRank(side: 'w' | 'e'): { cells: [number, number][]; vert: boolean; drv: [number, number]; dirIn: 1 | -1 } | null {
    const z = this.zone, e = z.edges;
    if (!e) return null;
    const onLane = (i: number, j: number) => z.lanes.some((l) => l.j === j && i >= l.i0 - 1 && i <= l.i1 + 1);
    const pref: Record<string, number> = { road: 4, soi: 2, lot: 1 };
    const parkOk = (i: number, j: number) => walkable(z, i, j) && pref[tileAt(z, i, j)] !== undefined && !onLane(i, j);
    const laneRows = [...new Set(z.lanes.map((l) => l.j))];
    const near = (j: number) => laneRows.length ? Math.min(...laneRows.map((r) => Math.abs(r - j))) : 0;
    const dirIn: 1 | -1 = side === 'w' ? 1 : -1, edgeI = side === 'w' ? e.i0 : e.i1 - 1;
    const busy = (i: number, j: number) => Math.abs(i - z.door.i) + Math.abs(j - z.door.j) < 6 || z.buildings.some((b) => i >= b.i0 - 1 && i <= b.i0 + b.w && j >= b.j0 + b.d && j <= b.j0 + b.d + 1 && canEnter(b)); // 가게 문 앞은 비운다
    let best: { cells: [number, number][]; vert: boolean; drv: [number, number]; dirIn: 1 | -1 } | null = null, bs = -1e9;
    for (let d = 2; d < 18; d++) {
      const i = edgeI + dirIn * d;
      for (let j = e.j0 + 3; j < e.j1 - 8; j++) for (const vert of [false, true]) {
        const cells: [number, number][] = [];
        let ok = true;
        for (let k = 0; k < 6 && ok; k++) { const ci = vert ? i : i + dirIn * k, cj = vert ? j + k : j; if (!parkOk(ci, cj) || busy(ci, cj)) ok = false; else cells.push([ci, cj]); }
        if (!ok) continue;
        const pass = (o: number) => cells.every(([a, b]) => (vert ? walkable(z, a + o, b) : walkable(z, a, b + o)));
        if (!pass(1) && !pass(-1)) continue; // 곁으로 지나갈 길이 남아야
        const t0 = tileAt(z, cells[0][0], cells[0][1]);
        // 기사: 첫 차 곁의 걸을 수 있는 칸 (보도 · 골목이면 더 좋다)
        const cand: [number, number][] = vert ? [[i + 1, j], [i - 1, j], [i, j - 1]] : [[i, j + 1], [i, j - 1], [i - dirIn, j]];
        const drv = cand.find(([a, b]) => walkable(z, a, b) && !cells.some(([c, f]) => c === a && f === b) && !busy(a, b));
        if (!drv) continue;
        const walkSide = cells.some(([a, b]) => ['walk'].includes(tileAt(z, vert ? a + 1 : a, vert ? b : b + 1)) || ['walk'].includes(tileAt(z, vert ? a - 1 : a, vert ? b : b - 1)));
        const sc = pref[t0] * 10 + (walkSide ? 8 : 0) - d * 0.8 - Math.min(30, near(j)) * 0.9 - Math.abs(j - z.door.j) * 0.05;
        if (sc > bs) { bs = sc; best = { cells, vert, drv, dirIn }; }
      }
    }
    return best;
  }
  private setupTaxiRanks() {
    if (this.realm !== 'real' || this.zone.interior || this.zone.hell || this.zone.heavenGen) return;
    const z = this.zone as Zone & { taxiRanks?: ({ cells: [number, number][]; vert: boolean; drv: [number, number]; dirIn: 1 | -1 } | null)[] };
    if (!z.taxiRanks) { // 구역 그림은 한 번 만들어 계속 쓰니 자리도 한 번만 (택시 칸은 걸어 들어가지 못한다)
      z.taxiRanks = (['w', 'e'] as const).map((sd) => this.taxiRank(sd));
      for (const r of z.taxiRanks) if (r) for (let k = 0; k < r.cells.length; k += 2) { const [a, b] = r.cells[k]; z.blocked[b * z.W + a] = 1; const [c, f] = r.cells[k + 1]; z.blocked[f * z.W + c] = 1; }
    }
    const seoul = z.city === 'seoul', L = t();
    z.taxiRanks.forEach((r, n) => {
      if (!r) return;
      for (let k = 0; k < 3; k++) {
        const [a, b] = r.cells[k * 2], [c, f] = r.cells[k * 2 + 1];
        const model = seoul ? 'taxi-seoul' : z.city === 'hk' ? 'taxi-hk' : (k + n) % 3 === 2 ? 'taxi-green' : 'taxi-pink'; // 88차: 서울 승강장엔 주황 서울 택시 · 113차 홍콩은 빨간 택시
        // 차는 길 따라 바깥(구역 끝)을 보고 선다 — 가로 줄은 차로 그림 그대로, 세로 줄은 좌우를 뒤집어 j 방향으로
        const ct = carSprite(model, r.vert ? 1 : (r.dirIn > 0 ? -1 : 1));
        if (!ct) continue;
        const sp = new Sprite(ct.tex);
        sp.anchor.set(ct.ax, ct.ay);
        if (r.vert) sp.scale.x = -1;
        const cx = (a + c) / 2 + 0.5, cy = (b + f) / 2 + 0.5, [sx, sy] = iso(cx, cy);
        sp.position.set(sx, sy); sp.zIndex = cx + cy;
        this.objects.addChild(sp);
        if (seoul) { // 서울 택시: 흰 차 지붕의 노란 표시등 · 문의 주황 띠
          const g = new Graphics();
          g.roundRect(-9, -40, 18, 7, 2).fill(0xf2b81e).stroke({ color: 0x5a4210, width: 1 });
          g.rect(-6, -38, 12, 1.5).fill(0x3a2a08); g.rect(-6, -35.5, 8, 1).fill(0x3a2a08);
          g.position.set(sx, sy); g.zIndex = cx + cy + 0.01; g.eventMode = 'none';
          this.objects.addChild(g);
        }
      }
      const [di, dj] = r.drv;
      const dw = this.makeWalker(cabLook(seoul, z.city === 'hk'), di, dj, 'soul');
      const [fx, fy] = r.cells[0];
      dw.dir = dirFromTile(fx - di, fy - dj, 'sw'); dw.wait = 1e9; dw.speed = 0; dw.maxHp = dw.hp = 99999;
      dw.cab = 'city'; dw.title = L.cabDriver;
      this.walkers.push(dw);
      // 120차: 승강장 표지 (기사 곁 · 그 나라 말: 택시 TAXI · แท็กซี่ TAXI · 的士 TAXI) — 구역 끝에서 돌아갈 택시를 멀리서도 찾게
      const away = r.vert ? [0.32, 0] : [0, 0.32], sd = r.vert ? (di > fx ? 1 : -1) : (dj > fy ? 1 : -1);
      const sgf = { i: di + away[0] * sd, j: dj + away[1] * sd, w: 1, d: 1, h: 34, kind: 'taxisign', v: seoul ? 0 : z.city === 'hk' ? 2 : 1 };
      const sgd = drawFurn(sgf, { kind: 'street' } as unknown as Parameters<typeof drawFurn>[1], this.night === 1);
      const ssp = new Sprite(tex(sgd.canvas)); ssp.position.set(sgd.x, sgd.y); ssp.zIndex = di + dj + 0.95; ssp.eventMode = 'none';
      this.objects.addChild(ssp);
    });
  }
  // ───── 52차 천국 1층 주민센터: 번호판 · 번호표(실제 시간 5분 뒤 호출) · 창구 · 구내식당 배급 ─────
  private palaceTicket: { n: number; from: number; at: number; called?: boolean } | null = null;
  private palaceBoard: Text | null = null;
  private palaceSpotAt = '';
  private eatWant: { ci: number; cj: number; ti: number; tj: number; t: number; seated: boolean; done: () => void; back?: boolean } | null = null;
  private deptWant: { j: number; dept: number } | null = null; // 53차: 복도 문으로 걸어가는 중
  resetSpot() { this.palaceSpotAt = ''; }
  setPalaceTicket(tk: { n: number; from: number; at: number; called?: boolean } | null) { this.palaceTicket = tk; }
  private setupPalaceBoard() {
    // 53차: 번호 전광판은 민원실 뒤 벽의 검은 판 위에 (벽면을 따라 비스듬히) — 허공에 뜬 글씨가 아니다
    const tx = new Text({ text: '', resolution: 3, style: { fontFamily: 'ui-monospace, Menlo, monospace', fontSize: 11, fontWeight: '800', fill: '#ffcf5a', align: 'center', dropShadow: { color: '#ff9a20', blur: 3, distance: 0, alpha: 0.8 } } });
    tx.anchor.set(0.5, 0.5);
    const [x, y] = iso(HPAL.board.i, HPAL.lobby);
    tx.position.set(x, y - 74); tx.skew.set(0, Math.atan2(16, 32)); tx.zIndex = HPAL.board.i + HPAL.lobby + 0.5; tx.eventMode = 'none';
    this.objects.addChild(tx);
    this.palaceBoard = tx;
    // 주민센터 명판: 창구 위 벽면에 붙인다 (3배 해상도)
    const pa = plaqueArt(7, 3, false), ptx = Texture.from(pa.canvas); ptx.source.scaleMode = 'linear';
    const ps = new Sprite(ptx); ps.anchor.set(pa.ax, pa.ay); ps.scale.set(1 / pa.S); ps.skew.set(0, Math.atan2(16, 32));
    const [qx, qy] = iso(HPAL.board.i, HPAL.lobby); ps.position.set(qx, qy - 45); ps.zIndex = HPAL.board.i + HPAL.lobby + 0.5; ps.eventMode = 'none';
    this.objects.addChild(ps);
  }
  /** 53차: 복도 왼쪽 벽의 문마다 작은 명판 (국 표지만 — 이름은 마우스를 대면) */
  private doorTag: Container | null = null;
  private setupDoorPlaques(info: { doors?: { i: number; j: number; dept: number }[] }) {
    for (const d of info.doors ?? []) {
      const pa = doorPlaqueArt(d.dept), ptx = Texture.from(pa.canvas); ptx.source.scaleMode = 'linear';
      const ps = new Sprite(ptx); ps.anchor.set(0.5, 0.5); ps.scale.set(1 / pa.S); ps.skew.set(0, Math.atan2(-16, 32));
      const [qx, qy] = iso(1.02, d.j + 1.48); ps.position.set(qx, qy - 52); ps.zIndex = 1 + d.j + 0.3; ps.eventMode = 'none';
      this.objects.addChild(ps);
    }
  }
  /** 53차: 화면 좌표 → 복도 벽의 어느 문 (문짝 · 명판 자리) */
  private doorAtScreen(gx: number, gy: number) {
    const info = this.zone.interior; if (!info?.doors) return null;
    const { wx, wy } = this.toWorld(gx, gy);
    const y = 1 - wx / (TW / 2), z = (1 + y) * (TH / 2) - wy;
    return info.doors.find((d) => y >= d.j - 0.2 && y <= d.j + 1.8 && z >= -4 && z <= 72) ?? null;
  }
  private showDoorTag(d: { j: number; dept: number } | null) {
    if (!d) { if (this.doorTag) this.doorTag.visible = false; return; }
    if (!this.doorTag) {
      const c = new Container(); c.eventMode = 'none'; c.zIndex = 1e6;
      const bg = new Graphics(); const tx = new Text({ text: '', resolution: 3, style: { fontFamily: 'system-ui, sans-serif', fontSize: 12, fontWeight: '700', fill: '#fff4d0' } });
      tx.anchor.set(0.5, 0.5); c.addChild(bg, tx); this.objects.addChild(c); this.doorTag = c;
    }
    const c = this.doorTag, bg = c.children[0] as Graphics, tx = c.children[1] as Text;
    tx.text = deptName(d.dept);
    bg.clear().roundRect(-tx.width / 2 - 7, -10, tx.width + 14, 20, 6).fill({ color: 0x2a2010, alpha: 0.88 }).stroke({ color: 0xd9b04a, width: 1 });
    const [qx, qy] = iso(1.02, d.j + 1.48); c.position.set(qx, qy - 76); c.visible = true;
  }
  /** 지금 창구가 부르는 번호 — 번호표가 있으면 5분 동안 내 번호까지 차례로 오른다 */
  private palaceNow() {
    const tk = this.palaceTicket, now = Date.now();
    if (!tk) return 400 + (Math.floor(now / 37000) % 500);
    if (now >= tk.at) return tk.n;
    const f = (now - (tk.at - 300000)) / 300000;
    return Math.max(tk.from, Math.min(tk.n - 1, tk.from + Math.floor((tk.n - tk.from) * Math.max(0, f))));
  }
  private updatePalace(dt: number) {
    const L = t();
    const tk = this.palaceTicket;
    if (this.palaceBoard && Math.floor(this.time) !== Math.floor(this.time - dt)) {
      const pad = (n: number) => String(n).padStart(4, '0');
      this.palaceBoard.text = `${L.palaceNowNo} ${pad(this.palaceNow())}` + (tk ? `\n${L.palaceMyNo} ${pad(tk.n)}` : '');
    }
    // 내 번호가 불린다 (창구 직원 · 알림 · 종소리)
    if (tk && !tk.called && Date.now() >= tk.at) {
      tk.called = true;
      const c = this.walkers.find((w) => w.mut === 'hcounter');
      const say = L.palaceCall.replace('{n}', String(tk.n));
      if (c) this.bubble(c, say);
      this.hooks.notice(say);
      sfx.chime();
    }
    // 번호표 기계 · 창구 · 배식대 앞
    const p = this.player;
    let key = '';
    if (!p.path.length && !this.seat && !this.eatWant) {
      const pi = Math.floor(p.x), pj = Math.floor(p.y);
      const info = this.zone.interior;
      if (info?.kind === 'hpalace') {
        if (Math.abs(pi - HPAL.ticket.i) + Math.abs(pj - HPAL.ticket.j) === 1) key = 'ticket';
        else if (pj === HPAL.counterJ && pi >= HPAL.teller.i && pi < HPAL.teller.i + HPAL.teller.w) key = 'counter';
      } else if (info?.kind === 'hdept' && info.dept === 6 && pj === 3 && pi >= 3 && pi <= 11) key = 'buffet';
      else if (info?.kind === 'hprison' && pi === 3 && pj === 2) key = 'scrawl'; // 54차 감옥 뒷벽 낙서 앞 // 53차: 배식대는 구내식당 방 안
      const dw = this.deptWant; // 53차: 복도의 문 앞에 닿으면 그 국으로
      if (dw && Math.abs(pj - dw.j) <= 0 && pi <= 2) { this.deptWant = null; this.hooks.deptDoor(dw.dept); }
    }
    if (key && key !== this.palaceSpotAt) this.hooks.palaceSpot(key as 'ticket' | 'counter' | 'buffet' | 'scrawl');
    this.palaceSpotAt = key;
    // 배급받은 판을 들고 빈 의자로 걸어가 앉아 먹는다
    const e = this.eatWant;
    if (e) {
      if (!e.seated) {
        if (!p.path.length) {
          if (Math.hypot(p.x - (e.ti + 0.5), p.y - (e.tj + 0.5)) < 1.2) { e.seated = true; this.seatPlayer({ i: e.ci, j: e.cj, pose: 'sit', dir: e.back ? 'ne' : 'sw', dy: e.back ? 0.42 : 0.58 }); { const eb = L.palaceEatBub; this.bubble(p, eb[Math.floor(Math.random() * eb.length)]); } } // 53차: 식탁을 보고 앉는다 (의자 등받이 반대쪽)
          else { this.eatWant = null; }
        }
      } else {
        e.t -= dt;
        if (e.t <= 0) { this.seatPlayer(null); this.eatWant = null; e.done(); }
      }
    }
  }
  /** 구내식당 배급: 빈 의자를 골라 걸어가 앉는다 (8초 동안 먹고, 다 먹으면 done) */
  palaceEat(done: () => void) {
    const info = this.zone.interior;
    if (!info || info.kind !== 'hdept' || info.dept !== 6) return false;
    const taken = (i: number, j: number) => this.walkers.some((w) => !w.isPlayer && Math.floor(w.x) === i && Math.floor(w.y) === j);
    const chairs = info.furn.filter((f) => f.kind === 'chair' && !taken(f.i, f.j));
    chairs.sort((a, b) => Math.hypot(a.i - this.player.x, a.j - this.player.y) - Math.hypot(b.i - this.player.x, b.j - this.player.y));
    for (const c of chairs) {
      for (const [di, dj] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const ti = c.i + di, tj = c.j + dj;
        if (!walkable(this.zone, ti, tj) || taken(ti, tj)) continue;
        if (this.walkTo(ti, tj)) { this.eatWant = { ci: c.i, cj: c.j, ti, tj, t: 8, seated: false, done, back: c.v === 1 }; return true; }
      }
    }
    return false;
  }
  private mallAt = '';
  private updateMall() {
    const p = this.player;
    let key = '';
    if (!p.path.length) {
      const pi = Math.floor(p.x), pj = Math.floor(p.y);
      if (pj === 2 && pi >= 3 && pi <= 8) key = '0';
      else if (pj === 2 && pi >= 13 && pi <= 18) key = '1';
      else if (pi === 2 && pj >= 5 && pj <= 10) key = '2';
      else if (pi >= 10 && pi <= 14 && pj >= 6 && pj <= 10) key = 'esc';
    }
    if (key && key !== this.mallAt) this.hooks.mallSpot(key === 'esc' ? 'esc' : Number(key));
    this.mallAt = key;
  }
  private bedAt = '';
  private checkBed() {
    const info = this.zone.interior;
    if (!info || (info.kind !== 'hhome' && info.kind !== 'myhome') || this.player.path.length) { if (!info) this.bedAt = ''; return; }
    const pi = Math.floor(this.player.x), pj = Math.floor(this.player.y);
    const bed = info.furn.find((f) => ['cbed', 'futon', 'vbed', 'kbed'].includes(f.kind) && pi >= f.i - 1 && pi <= f.i + f.w && pj >= f.j - 1 && pj <= f.j + f.d);
    const key = bed ? 'bed' : '';
    if (key && key !== this.bedAt) this.hooks.bed(info.kind);
    this.bedAt = key;
  }
  private holdSeat() {
    const s = this.seat; if (!s) return;
    const p = this.player;
    p.path = []; p.target = null; p.x = s.i + 0.5; p.y = s.j + (s.dy ?? (s.pose === 'sit' ? 0.38 : 0.5)); p.still = s.pose; p.dir = s.dir;
  }
  /** 예배를 이끄는 이(제단 곁의 천사)의 말 · 회중의 웅얼거림 */
  officiantSay(text: string) { if (this.clerkW) this.bubble(this.clerkW, text); }
  /** 54차 예배의 찬송 · 염불 · 낭송 장면: 성당은 음표가 떠오르고 · 불당은 향 연기와 은은한 종소리 · 모스크는 위에서 금빛이 내리고 회중이 고개를 숙인다 */
  private svcFx: { kind: string; t: number; parts: { g: Container; vy: number; vx: number; life: number }[]; beam?: Graphics } | null = null;
  serviceScene(kind: string, on: boolean) {
    if (!on) { if (this.svcFx) { for (const q of this.svcFx.parts) q.g.destroy({ children: true }); this.svcFx.beam?.destroy(); this.svcFx = null; } for (const w of this.walkers) if (w.worship && w.still === 'lotus' && w.bowed) { w.still = 'sit'; w.bowed = false; } return; }
    if (this.svcFx) return;
    this.svcFx = { kind, t: 0, parts: [] };
    if (kind === 'mosque') {
      const W = this.zone.W, [x, y] = iso(W / 2, 3), b = new Graphics();
      b.poly([x - 30, y - 260, x + 30, y - 260, x + 120, y + 20, x - 120, y + 20]).fill({ color: 0xfff0b0, alpha: 0.14 }); b.zIndex = 1e6; b.blendMode = 'add'; this.objects.addChild(b); this.svcFx.beam = b;
      for (const w of this.walkers) if (w.worship && w.still === 'sit' && Math.random() < 0.8) { w.still = 'lotus'; w.bowed = true; } // 고개 숙여 앉는다
    }
  }
  private updateSvcFx(dt: number) {
    const fx = this.svcFx!; fx.t += dt;
    const cong = this.walkers.filter((w) => w.worship && w.still);
    const spawnEvery = fx.kind === 'church' ? 0.35 : fx.kind === 'temple' ? 0.22 : 0.5;
    if (Math.random() < dt / spawnEvery && cong.length && fx.parts.length < 60) {
      const w = cong[Math.floor(Math.random() * cong.length)], [x, y] = iso(w.x, w.y), c = new Container();
      if (fx.kind === 'church') { const tx = new Text({ text: Math.random() < 0.5 ? '♪' : '♫', style: { fontFamily: 'serif', fontSize: 14, fill: 0xfff2c0, stroke: { color: 0x8a6a2a, width: 2 } } }); tx.anchor.set(0.5); c.addChild(tx); }
      else if (fx.kind === 'temple') { const g = new Graphics().ellipse(0, 0, 6, 4).fill({ color: 0xe8e2d8, alpha: 0.35 }).ellipse(4, -5, 5, 3).fill({ color: 0xf2ece4, alpha: 0.25 }); c.addChild(g); }
      else { const g = new Graphics().circle(0, 0, 2.2).fill({ color: 0xfff0a0, alpha: 0.9 }); c.addChild(g); }
      c.position.set(x + (Math.random() - 0.5) * 10, y - 40); c.zIndex = 1e6;
      this.objects.addChild(c);
      fx.parts.push({ g: c, vy: fx.kind === 'mosque' ? 18 : -(18 + Math.random() * 14), vx: (Math.random() - 0.5) * (fx.kind === 'temple' ? 14 : 8), life: fx.kind === 'temple' ? 4 : 3 });
      if (fx.kind === 'temple' && Math.random() < 0.08) try { sfx.chime(); } catch { /* 무시 */ }
    }
    for (let k = fx.parts.length - 1; k >= 0; k--) {
      const q = fx.parts[k]; q.life -= dt;
      q.g.y += q.vy * dt; q.g.x += q.vx * dt + Math.sin(fx.t * 2 + k) * 0.15;
      if (fx.kind === 'temple') q.g.scale.set(1 + (4 - q.life) * 0.35);
      q.g.alpha = Math.max(0, Math.min(1, q.life));
      if (q.life <= 0) { q.g.destroy({ children: true }); fx.parts.splice(k, 1); }
    }
    if (fx.beam) fx.beam.alpha = 0.7 + Math.sin(fx.t * 1.4) * 0.3;
  }
  congregationSay(text: string) {
    const cs = this.walkers.filter((w) => w.worship && w.still && !w.bubble);
    const w = cs[Math.floor(Math.random() * cs.length)]; if (w) this.bubble(w, text);
  }
  /** 천국의 예배에 온 영혼: 흰빛 · 연한 빛깔 옷 (수영복은 갈아입고 왔다) */
  // 59차: 예배 자리를 채우는 영혼들 — 모두 다른 모습이면 몸을 칠하는 데 몇 초씩 걸려, 그동안 안 보이는 이가 말하는 것처럼 보였다.
  //   한 번 만든 열두 모습을 돌려 쓴다 (한 번 칠한 몸은 다음부터 바로 나온다)
  private static CONG: Look[] = [];
  private congregantLook(): Look {
    const P = WorldScene.CONG;
    if (!P.length) {
      const cols3 = ['#f4f0e6', '#eae4f2', '#e6f0ea', '#f2ead8', '#ffffff'], cols4 = ['#d8d2c4', '#c8c4d8', '#e2dccf', '#b8b2a4'];
      for (let k = 0; k < 12; k++) P.push({ sex: k % 2 ? 'f' : 'm', build: k % 3, skin: (k * 7) % 3, hair: (k * 5) % 6, hairColor: (k * 2) % 3, top: 0, bottom: 0, cols: { 3: cols3[k % 5], 4: cols4[(k * 3) % 4] } });
      void Promise.all(P.slice(0, 6).map((l) => charSet(l, null, []).catch(() => null))); // 미리 칠해 둔다
    }
    return { ...P[Math.floor(Math.random() * P.length)] };
  }
  private leaving = false;
  private matArmed = false;
  /** 59차: 나가려다 막혔을 때 — 매트에서 한 칸 안으로 물러선다 (다시 밟으면 또 문을 민다) */
  /** 123차: 짧은 장면 — 이동 조작을 막는다 (main이 대화 · 단추는 busy로 막는다) */
  cutscene = false;
  /** 123차: 지금 내 체력 · 최대 체력 (정보 줄 미리 보기용) */
  hpPair(): [number, number] { return [this.player.hp, this.player.maxHp]; }
  /** 123차 반납 창구의 여직원 */
  private pawnW: Walker | null = null;
  /** 123차: 정한 칸까지 스스로 걷는다 (닿거나 길이 없거나 시간이 지나면 끝) */
  autoWalk(i: number, j: number, maxS = 9): Promise<boolean> {
    const p = this.player;
    this.cancelActs(); p.target = null; p.path = []; this.press = null;
    if (!this.walkTo(i, j)) return Promise.resolve(false);
    const t0 = performance.now(), room = this.zone;
    return new Promise((res) => {
      const tick = () => {
        if (this.root.destroyed || this.zone !== room) return res(false);
        if (!p.path.length && Math.hypot(p.x - (i + 0.5), p.y - (j + 0.5)) < 0.6) return res(true);
        if (performance.now() - t0 > maxS * 1000) return res(false);
        setTimeout(tick, 80);
      };
      setTimeout(tick, 80);
    });
  }
  /** 123차: 반납 창구 쪽을 본다 · 여직원이 한마디 */
  facePawn() { const w = this.pawnW; if (w) this.player.dir = dirFromTile(w.x - this.player.x, w.y - this.player.y, this.player.dir); }
  pawnSay(text: string) { const w = this.pawnW; if (w && !w.sprite.destroyed) this.bubble(w, text); }
  stayInside() {
    this.leaving = false;
    const info = this.zone.interior, p = this.player;
    if (!info) return;
    const bi = Math.floor(p.x), bj = info.exit.j - 1;
    if (walkable(this.zone, bi, bj)) p.path = [[bi, bj]];
  }
  /** 가게 안에서 일하는 중: 조작 없이 가게 안을 오가며 시급이 쌓인다 */
  /** 32차: 서울이면 한국 시급 */
  private workIn: { name: string; earned: number; wait: number; job: { mult: number; drain: number; hard: 0 | 1 | 2 }; post?: [number, number] | null; left?: number } | null = null;
  /** 118차 일하는 가게의 손님: 들어와 어슬렁거리거나 계산대 앞에 잠시 섰다가 나간다 (5분에 한두세 명) */
  private custs: { w: Walker; phase: 'in' | 'browse' | 'counter' | 'out'; t: number; n: number; buy: boolean; said?: boolean }[] = [];
  private custT = 25 + Math.random() * 45;
  private custQ: number[] = [];
  /** 118차: 내가 서 있을 계산대 자리 — 점원 옆, 계산대 바로 뒤 칸 (없으면 계산대 앞 곁) */
  private workPost(): [number, number] | null {
    const info = this.zone.interior!, c = info.clerk, z = this.zone;
    const me = [Math.floor(this.player.x), Math.floor(this.player.y)] as const;
    const reach = (i: number, j: number) => walkable(z, i, j) && !(i === info.exit.i && j === info.exit.j) && !!findPath(z, me[0], me[1], i, j);
    if (c) {
      const behind = (i: number) => walkable(z, i, c.j) && !walkable(z, i, c.j + 1);
      for (const d of [1, -1, 2, -2, 3, -3]) if (behind(c.i + d) && reach(c.i + d, c.j)) return [c.i + d, c.j];
    }
    const k = info.counter;
    if (k) for (const [a, b] of [[1, 0], [-1, 0], [0, 0], [0, 1]] as const) if (reach(k.i + a, k.j + b)) return [k.i + a, k.j + b];
    return null;
  }
  private updateCusts(dt: number) {
    const info = this.zone.interior!, z = this.zone, L = t();
    if (this.workIn) {
      this.custT -= dt;
      if (this.custT <= 0) { this.custT = 270 + Math.random() * 60; const n = 1 + Math.floor(Math.random() * 3); this.custQ = Array.from({ length: n }, (_, k) => k * (2.5 + Math.random() * 4)); }
    }
    if (this.custQ.length) {
      this.custQ = this.custQ.map((v) => v - dt);
      while (this.custQ.length && this.custQ[0] <= 0 && this.custs.length < 4) {
        this.custQ.shift();
        const w = this.makeWalker(this.npcLook('passer'), info.exit.i, info.exit.j, 'passer');
        w.wait = 1e9; w.speed = 0.5 + Math.random() * 0.2; w.job = 'shopper'; w.dir = 'nw';
        this.walkers.push(w);
        this.custs.push({ w, phase: 'in', t: 0, n: 1 + Math.floor(Math.random() * 3), buy: Math.random() < 0.6 });
        if (this.workIn && Math.random() < 0.6 && !this.player.bubble) { const g = L.workGreet; this.bubble(this.player, g[Math.floor(Math.random() * g.length)]); }
      }
    }
    const spot = () => { for (let n = 0; n < 30; n++) { const i = 1 + Math.floor(Math.random() * (z.W - 2)), j = 1 + Math.floor(Math.random() * (z.H - 2)); if (walkable(z, i, j) && j < info.exit.j - 1 && !(info.clerk && j <= info.clerk.j)) return [i, j] as [number, number]; } return null; };
    const go = (w: Walker, to: [number, number] | null) => { if (!to) return false; const path = findPath(z, Math.floor(w.x), Math.floor(w.y), to[0], to[1]); if (!path) return false; w.path = path; return true; };
    for (const c of [...this.custs]) {
      const w = c.w;
      if (w.sprite.destroyed || w.down > 0 || w.target) { this.custs.splice(this.custs.indexOf(c), 1); continue; } // 맞거나 쓰러진 손님은 손님이 아니다 (보통 걸음꾼으로)
      if (w.path.length) continue;
      if (c.phase === 'counter') {
        if (info.clerk) w.dir = dirFromTile(info.clerk.i + 0.5 - w.x, info.clerk.j + 0.5 - w.y, w.dir);
        if (!c.said) { c.said = true; const q = L.custLines; this.bubble(w, q[Math.floor(Math.random() * q.length)]); }
      }
      c.t -= dt;
      if (c.t > 0) continue;
      if (c.phase === 'in' || (c.phase === 'browse' && c.n > 0)) {
        c.phase = 'browse'; c.n--;
        if (!go(w, spot())) c.n = 0;
        c.t = 2 + Math.random() * 4;
      } else if (c.phase === 'browse' && c.buy && info.counter) {
        c.phase = 'counter';
        const k = info.counter, at = walkable(z, k.i, k.j) ? [k.i, k.j] as [number, number] : this.nearestWalkable(k.i, k.j);
        if (!go(w, at)) { c.phase = 'out'; go(w, [info.exit.i, info.exit.j]); }
        c.t = 4 + Math.random() * 7;
      } else if (c.phase !== 'out') {
        c.phase = 'out';
        if (!go(w, [info.exit.i, info.exit.j])) { this.removeWalker(w); this.custs.splice(this.custs.indexOf(c), 1); }
      } else { this.removeWalker(w); this.custs.splice(this.custs.indexOf(c), 1); }
    }
  }
  get isWorkingInside() {
    return !!this.workIn;
  }
  /** 48차: 휴대폰에서 일하다 앱을 나가면 쌓인 시급이 사라졌다 — 화면이 가려질 때 지금까지 번 돈을 먼저 쥐여 준다 (일은 이어진다) */
  payWorkSoFar() { /* 116차: 받을 돈은 main의 저장(state.job.owed)에 바로 쌓인다 — 화면을 가려도 사라지지 않는다 */ }
  /** 122차: 건물 안에서 바로 일을 시작한다 (공항 카운터처럼 거리의 가게 문이 아닌 곳) */
  beginWorkInside(name: string, drain: number) {
    if (!this.zone.interior || this.workIn || this.dead) return false;
    this.cancelActs();
    this.workIn = { name, earned: 0, wait: 0.8, job: { mult: 1, drain, hard: 0 } };
    this.hooks.work({ name, earned: 0 });
    return true;
  }
  stopWorkInside() {
    if (!this.workIn) return;
    this.workIn = null;
    this.player.path = [];
    this.hooks.work(null); // 116차: 받을 돈은 main이 (하루를 채우면 · 퇴사할 때)
  }
  /** 116차: 퇴사하며 돈을 떼였다 — 사장이 계산대에서 걸어 나와 비웃는다 (47차 떼먹은 사장) */
  stiffBoss(owed: number) { if (this.realm === 'real' && this.zone.interior && !this.zone.interior.rest) this.armStiffBoss(owed); }
  /**
   * 47차: 돈을 떼먹은 사장 — 내가 방을 나가기 전까지 머리 위에 칼 표시(덤비라는 듯). 먼저 치면 악행.
   * 사장마다 들고 있는 것이 다르다: 셋에 하나는 아주 세다(일본도 · 오함마 · 마체테), 나머지는 평범하다(식칼 · 쇠파이프 · 배트 · 맨손)
   */
  private stiffMark: Graphics | null = null;
  private armStiffBoss(owed: number) {
    const c = this.clerkW;
    if (!c || c.down > 0) return;
    const strong = Math.random() < 0.33;
    const pool = strong ? ['katana', 'sledge', 'machete'] : ['knife', 'pipe', 'bat', null];
    const wpn = pool[Math.floor(Math.random() * pool.length)];
    c.kind = 'thug'; c.stiffBoss = strong ? 2 : 1; c.owed = Math.max(1, owed);
    c.maxHp = c.hp = strong ? 1600 : 280; c.speed = strong ? 1.6 : 1.1; c.target = null; c.path = []; c.wait = 1e9;
    this.dress(c, c.look, wpn, c.armor ?? []);
    this.clerkW = null;
    // 계산대 뒤에서 걸어 나와 내 앞을 막아선다 (팔짱 끼고 비웃는다)
    const p = this.player, to = this.nearestWalkable(Math.floor(p.x + 1.5), Math.floor(p.y - 1)) ?? this.nearestWalkable(Math.floor(p.x), Math.floor(p.y - 2));
    if (to) { const path = findPath(this.zone, Math.floor(c.x), Math.floor(c.y), to[0], to[1]); if (path) c.path = path; else { c.x = to[0] + 0.5; c.y = to[1] + 0.5; } } // 계산대에 갇혀 있으면 넘어 나온다
    this.stiffMark?.destroy();
    const g = new Graphics(); g.eventMode = 'none'; g.zIndex = 9e5;
    g.poly([-2, -12, 2, -12, 1.2, 2, -1.2, 2]).fill(0xe8ecf0).stroke({ color: 0x3a3a40, width: 1 }); // 날
    g.rect(-5, 2, 10, 2).fill(0xc9a23e); g.rect(-1.5, 4, 3, 7).fill(0x5a3a22); // 날밑 · 손잡이
    g.circle(0, -2, 13).stroke({ color: 0xff5a4a, width: 1.5, alpha: 0.7 });
    this.objects.addChild(g);
    this.stiffMark = g;
  }
  /**
   * 117차 구인 표지: 지금 공고가 붙은 가게 앞 보도에 세운 입간판 (흰 판 · 붉은 띠 · '구인'). 누르면 공고.
   * 공고는 현실 한 시간마다 바뀌므로 2초마다 시각 · 내 일터를 보고 다시 세운다 (현실 거리에서만)
   */
  private jobSigns: { k: number; s: Sprite }[] = [];
  private jobSignKey = '';
  private jobSignT = 0;
  private static jobSignTex: Record<string, Texture> = {};
  private jobSignTexture(label: string) {
    const hit = WorldScene.jobSignTex[label]; if (hit) return hit;
    const S = 3, W = 30, H = 36, cx = W / 2;
    const c = document.createElement('canvas'); c.width = W * S; c.height = H * S;
    const g = c.getContext('2d')!; g.scale(S, S);
    // 바닥 그늘 · A자 다리 (뒤 다리는 어둡게)
    g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.ellipse(cx, 34.4, 11.5, 2, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#3a2a1c'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(9.5, 6); g.lineTo(7, 34); g.moveTo(20.5, 6); g.lineTo(23, 34); g.stroke();
    g.strokeStyle = '#6a4a30'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(6.5, 34); g.lineTo(8.5, 26.5); g.moveTo(23.5, 34); g.lineTo(21.5, 26.5); g.stroke();
    // 판: 나무 테 · 흰 종이 · 붉은 띠 (글은 띠 안에만 — 못은 테 모서리에)
    g.fillStyle = '#5a3d26'; g.fillRect(3, 3, 24, 24);
    g.fillStyle = '#f6f1e4'; g.fillRect(4.5, 4.5, 21, 21);
    g.fillStyle = '#c8283a'; g.fillRect(4.5, 4.5, 21, 8.4);
    g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const fam = "system-ui, 'Noto Sans KR', 'Noto Sans Thai', sans-serif";
    let px = 7; g.font = `900 ${px}px ${fam}`;
    while (px > 4 && g.measureText(label).width > 19.5) { px -= 0.2; g.font = `900 ${px}px ${fam}`; }
    g.fillText(label, cx, 8.9);
    // 아래 글줄 (손글씨 공고처럼) · 테 모서리 못
    g.fillStyle = '#3a3a40'; for (const [y, w] of [[16, 13], [19.2, 15], [22.4, 9]] as const) g.fillRect(cx - w / 2, y, w, 1);
    g.fillStyle = '#e0b437'; for (const [x, y] of [[3.8, 3.8], [26.2, 3.8], [3.8, 26.2], [26.2, 26.2]] as const) { g.beginPath(); g.arc(x, y, 0.65, 0, Math.PI * 2); g.fill(); }
    const tx = Texture.from(c); tx.source.scaleMode = 'linear';
    WorldScene.jobSignTex[label] = tx;
    return tx;
  }
  private updateJobSigns(dt: number) {
    this.jobSignT -= dt;
    if (this.jobSignT > 0) return;
    this.jobSignT = this.jobSigns.length ? 2 : 0.5; // 표지가 없을 때는 자주 본다 (구역에 막 들어왔을 때 바로 서게)
    const on = this.realm === 'real' && !this.zone.interior && !this.zone.hell && !!this.hooks.jobOpt;
    const ks: number[] = [];
    if (on) this.zone.buildings.forEach((_, k) => { if (this.hooks.jobOpt!(k)?.post) ks.push(k); });
    const tag = dictFor(this.zone.city === 'seoul' || /^seoul-/.test(this.zone.id) ? 'ko' : this.zone.city === 'hk' ? 'en' : 'th').jobSignTag; // 120차: 구인 표지도 그 나라 말로 (서울 · 방콕 · 홍콩 영어)
    const key = `${Math.floor(Date.now() / 3600e3)}|${tag}|${ks.join(',')}`;
    if (key === this.jobSignKey) return;
    this.jobSignKey = key;
    for (const j of this.jobSigns) j.s.destroy();
    this.jobSigns = [];
    if (!ks.length) return;
    const tex = this.jobSignTexture(tag);
    for (const k of ks) {
      const f = this.frontCached(k); if (!f) continue;
      const b = this.zone.buildings[k];
      // 문 앞 칸에서 건물 면을 따라 조금 비켜 세운다 (문 아이콘을 가리지 않게)
      const along = b.sign === 'right' ? [0, 0.45] : [0.45, 0];
      const [x, y] = iso(f[0] + 0.5 + along[0], f[1] + 0.5 + along[1]);
      const s = new Sprite(tex); s.anchor.set(0.5, 1); s.scale.set(1 / 3); s.eventMode = 'none';
      s.position.set(Math.round(x), Math.round(y + 2)); s.zIndex = f[0] + f[1] + 0.9 + along[0] + along[1];
      this.objects.addChild(s);
      this.jobSigns.push({ k, s });
    }
  }
  /** 건물 그림은 세로 띠로 잘려 띠마다 깊이가 다르다 — 그 화면 점을 덮는 띠의 깊이 (실제로 그려지는 순서) */
  private stripZAt(k: number, gx: number, gy: number) {
    const v = this.bViews.get(k); if (!v) return -1e9;
    const parts = v.cut && v.cut.a > 0.5 ? v.cut.parts : v.parts;
    let z = -1e9;
    for (const p of parts) { if (!p.visible || p.alpha < 0.5) continue; /* 내 앞을 가려 흐려진 건물은 비쳐 보인다 */ const r = p.getBounds(); if (gx >= r.x && gx <= r.x + r.width && gy >= r.y && gy <= r.y + r.height) z = Math.max(z, p.zIndex); }
    return z;
  }
  private jobSignAt(gx: number, gy: number): number | null {
    if (!this.jobSigns.length) return null;
    let bAt: number | null | undefined;
    for (const j of this.jobSigns) {
      if (!j.s.visible) continue;
      const r = j.s.getBounds();
      if (gx < r.x - 3 || gx > r.x + r.width + 3 || gy < r.y - 3 || gy > r.y + r.height + 3) continue;
      // 앞 건물에 가려진 표지는 누를 수 없다 (그 자리를 누르면 앞 건물)
      if (bAt === undefined) bAt = this.buildingAt(gx, gy);
      if (bAt !== null && bAt !== j.k && this.stripZAt(bAt, gx, gy) > j.s.zIndex) continue;
      return j.k;
    }
    return null;
  }
  /** 116차 설정 · 화면 '내 아이디 보이기': 내 머리 위에 아이디 (다른 사람 이름표처럼 작게) */
  private myTag: Container | null = null;
  setMyTag(text: string | null) {
    this.myTag?.destroy({ children: true }); this.myTag = null;
    if (!text) return;
    const c = new Container(); c.label = 'px'; c.eventMode = 'none'; c.zIndex = 1e6 - 4;
    const tx = new Text({ text, style: { fontFamily: 'system-ui, sans-serif', fontSize: 11, fontWeight: '800', fill: '#fff3d0', stroke: { color: '#140e0a', width: 3, join: 'round' } } });
    tx.anchor.set(0.5, 1);
    c.addChild(tx);
    this.objects.addChild(c);
    this.myTag = c;
  }
  private updateMyTag() {
    const c = this.myTag; if (!c) return;
    const p = this.player;
    c.visible = p.sprite.visible && !this.dead;
    this.pxSnap(c, p.sprite.x, p.sprite.y - 82 * BODY_K);
  }
  private updateStiffMark() {
    const g = this.stiffMark; if (!g) return;
    const b = this.walkers.find((x) => x.stiffBoss && x.down <= 0);
    if (!b) { g.destroy(); this.stiffMark = null; return; }
    g.position.set(b.sprite.x, b.sprite.y - 78 * BODY_K + Math.sin(this.time * 4) * 2);
    g.visible = b.sprite.visible;
  }
  /** 빨간 표시(먼저 공격한 죄)가 남은 시간 — 건물 안팎을 오갈 때 이어진다 */
  get crimeT() {
    return this.criminalT;
  }
  set crimeT(v: number) {
    this.criminalT = v;
  }
  private chaserDue: { t: number; monster: boolean; hp: number; w?: Walker; stay?: number; n?: number; pk?: 1 | 2; dmg?: number; speed?: number } | null = null;
  private setupInterior(chaser: { monster: boolean; hp: number } | null) {
    const info = this.zone.interior!;
    // 밤이면 창밖이 어둡고 실내등이 따뜻하다 (들어갈 때의 방콕 시각)
    const { h: hh, m: mm } = bangkokClock();
    const nightIn = this.realm === 'hell' || (this.realm !== 'heaven' && nightFactor(hh, mm) > 0.5);
    // 32차: 경계의 해변은 긴 해변이라 거리처럼 덩어리로 끝없이 그린다 (stream)
    if (info.kind !== 'shore') {
      const room = drawRoom(this.zone, nightIn);
      const rs = new Sprite(tex(room.canvas));
      rs.position.set(room.x, room.y);
      this.ground.addChild(rs);
    }
    this.shoreThings = [];
    for (const f of info.furn) {
      if (f.kind === 'shuttle') { this.addShip(f); continue; }
      if (f.kind === 'hsign') { // 52차 후속: 국 이름 명판은 3배 해상도로 따로 (방 그림에 1배로 찍으면 휴대폰에서 글씨가 뭉개졌다)
        const pa = plaqueArt(f.v ?? 0), ptx = Texture.from(pa.canvas); ptx.source.scaleMode = 'linear';
        const ps = new Sprite(ptx); ps.anchor.set(pa.ax, pa.ay); ps.scale.set(1 / pa.S);
        const [qx, qy] = iso(f.i + 0.5, f.j + 0.5); ps.position.set(Math.round(qx), Math.round(qy - f.h - 12));
        ps.zIndex = f.i + f.j + 2.2; ps.eventMode = 'none'; this.objects.addChild(ps);
        continue;
      }
      const d = drawFurn(f, info, nightIn) as { canvas: HTMLCanvasElement; x: number; y: number; k?: number };
      const fk = d.k ?? 1, ftx = tex(d.canvas);
      if (fk > 1) ftx.source.scaleMode = 'linear'; // 114차 후속: 두 배로 그린 해변 볼거리 (식탁 · 요트 · 인어)
      this.strips(ftx, d.x, d.y, f.i, f.j, f.w, f.d, f.h <= 2 ? -40 : f.kind === 'podshell' ? -1.6 : -0.2, fk); // 92차: 부활 칸 뒤 껍데기는 그 안에 선 사람보다 뒤에
      if (SHORE_THINGS.has(f.kind)) this.shoreThings.push({ kind: f.kind, x: d.x, y: d.y, k: fk, cv: d.canvas });
      if (f.kind === 'podshell') this.makePod(f);
      if (f.kind === 'flattv') this.tvAds(f, d.x); // 90차 집 TV에 광고
    }
    // 24차: 가끔은 루엔·파샤르 대신 안경 쓴 아주 늙은 할아버지가 앉아 있다 (천국·지옥 같은 사람, 옷차림만 다름)
    this.grandpa = (info.kind === 'terrace' || info.kind === 'rebirth') && (this.forceGrandpa ?? Math.random() < 0.1); // 123차: 열에 한 번쯤 (전에는 0.14)
    if (info.kind === 'cloudisle' && info.clerk) { // 46차 구름 위의 오두막: 데려다준 황색날개 · 옆집 쌍둥이
      const yw = this.makeYellowWing(info.clerk.i, info.clerk.j); yw.wait = 1e9; yw.speed = 0; yw.dir = 'sw';
      this.spawnTwins();
      this.setupIsleHen(); // 103차 검은 염소와 암탉
    } else     if (info.kind === 'goatroom' && info.clerk) { const gk = this.placeGoatKing(info.clerk.i, info.clerk.j); this.setupGoatFx(gk); this.placeChanger(13, 2); this.spawnGrete(gk, false); } // 32차: 뒤 모서리 흑요석 단 한가운데의 옥좌 · 33차: 오른쪽 벽가 환전 탁자 뒤의 환전상
    else if (info.clerk) {
      const w = this.makeWalker(this.grandpa ? grandpaLook(info.kind === 'rebirth') : info.kind === 'home' ? yunaeLook((info.age ?? 1) as 0 | 1 | 2) : info.heaven ? this.npcLook('angel') : clerkLook(info.kind, info.from.b), info.clerk.i, info.clerk.j, 'clerk');
      if (info.heaven) this.giveWings(w, 0xf4efe4); // 52차 천국 우체국의 천사
      w.dir = 'sw';
      w.wait = 1e9;
      this.walkers.push(w);
      this.clerkW = w;
      const gone = this.realm === 'real' && !this.grandpa ? CLERK_OUT.get(this.clerkKey()) ?? 0 : 0; // 81차: 점원이 쓰러진 가게 — 새 직원이 올 때까지 계산대가 비어 있다
      if (gone > Date.now()) { this.removeWalker(w); this.clerkW = null; this.clerkDue = (gone - Date.now()) / 1000; } else if (gone) CLERK_OUT.delete(this.clerkKey());
      // 73차: 가게 점원은 카운터 뒤 한 줄을 천천히 오간다 (카운터 밖으로는 나오지 않는다)
      if (!this.grandpa && ['mart', 'pharmacy', 'food', 'cafe', 'bar', 'clinic', 'post', 'massage', 'lobby'].includes(info.kind)) {
        const cj = info.clerk.j, behind = (i: number) => walkable(this.zone, i, cj) && !walkable(this.zone, i, cj + 1);
        let a = info.clerk.i, b = info.clerk.i;
        while (a - 1 >= info.clerk.i - 3 && behind(a - 1)) a--;
        while (b + 1 <= info.clerk.i + 3 && behind(b + 1)) b++;
        if (b > a) { w.shuffle = { i0: a, i1: b, j: cj, hi: info.clerk.i }; w.wait = 1 + Math.random() * 2; w.speed = 0.6; }
      }
      if (info.kind === 'loan') this.dotArt(w, 'sprite-besk'); // 관리자가 손본 베스크 도트
      if (info.kind === 'home' && !this.grandpa) {
        this.dotArt(w, info.age === 0 ? 'sprite-yunae-teen' : info.age === 1 ? 'sprite-yunae-20s' : 'sprite-yunae-30s'); // 28차: 시절별 유내 도트
        if (info.age === 0) w.size = 0.86; // 31차: 열여섯 무렵의 유내는 키가 작다 (구운 그림 · 관리자 도트 모두)
        // 34차: 놀이터에선 그네에 앉아 · 미용실에선 손님 머리를 자르며(손님 쪽을 본다) · 진료실에선 의자에 앉아 이쪽을 지켜본다
        if (info.age === 0 || info.age === 2) w.still = 'sit';
        if (info.age === 2) w.watch = true;
        if (info.age === 0) { w.dir = 'sw'; w.x = info.clerk.i + 0.62; w.y = info.clerk.j + 0.38; w.zb = 0.9; } // 그네 앉을판 위 (앉은 그림은 엉덩이가 뒤로 빠져 있다)
        if (info.age === 1) w.dir = 'w';
        w.murmur = info.age;
      }
      if (info.kind === 'mall') { // 52차: 몰을 거니는 손님들
      for (let k = 0; k < 7; k++) {
        const s0 = randomWalkTileNear(this.zone, 12, 9, 9, ['walk']);
        if (!s0) continue;
        const a = this.makeWalker(this.npcLook('passer'), s0[0], s0[1], 'passer');
        a.wait = 1 + Math.random() * 4; a.speed = 0.55; a.patrol = [2, 3, this.zone.W - 3, this.zone.H - 3]; a.maxHp = a.hp = 99999; a.job = 'shopper';
        this.walkers.push(a);
      }
    }
    if (info.kind === 'shore') { this.dotArt(w, 'sprite-bulda'); w.dir = 'se'; }
      if (info.kind === 'terrace' && !this.grandpa) this.giveWings(w, 0xf4efe4); // 루엔의 흰 날개
      if (this.grandpa) this.wearGlasses(w);
    }
    if (info.kind === 'terrace') {
      // 24차: 우주선 근처에서 카드 치는 천사 둘 (가부좌로 마주 앉아)
      const tb = info.furn.find((f) => f.kind === 'cardtable');
      if (tb) for (const [di, dir] of [[-1, 'se'], [1, 'nw']] as const) {
        const a = this.makeWalker(this.npcLook('angel'), tb.i + di, tb.j, 'soul');
        a.still = 'lotus'; a.dir = dir; a.wait = 1e9; a.speed = 0; a.cards = true;
        this.giveWings(a, 0xf8f4ea);
        this.walkers.push(a);
      }
    }
    if (['temple', 'church', 'mosque', 'gurdwara'].includes(info.kind)) {
      // 19차: 종교마다 가장 높은 이 (주지 스님 · 대주교 · 대이맘 · 수석 그란티) — 제단 옆. 신앙을 뺀 능력치를 되돌려 준다
      const ei = Math.min(this.zone.W - 3, Math.floor(this.zone.W / 2) + 3), ej = 2;
      const look: Look = info.kind === 'temple' ? { sex: 'm', build: 0, skin: 1, hair: 5, hairColor: 0, top: 0, bottom: 0, cols: { 3: '#c9701e', 9: '#c9701e', 4: '#b8601a' } }
        : info.kind === 'church' ? { sex: 'm', build: 1, skin: 0, hair: 1, hairColor: 2, top: 0, bottom: 0, outfit: 'raincoat', cols: { 8: '#8a1a2a', 3: '#8a1a2a', 4: '#8a1a2a', 2: '#d8d4cc' } }
        : info.kind === 'mosque' ? { sex: 'm', build: 1, skin: 1, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'raincoat', cols: { 8: '#f2efe6', 3: '#f2efe6', 4: '#f2efe6', 2: '#e8e4da' } }
        : { sex: 'm', build: 1, skin: 1, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'raincoat', cols: { 8: '#e8a23a', 3: '#f2efe6', 4: '#f2efe6', 2: '#2a3a6a' } };
      const [ex, ey] = this.nearestWalkable(ei, ej) ?? [ei, ej];
      const el = this.makeWalker(look, ex, ey, 'elder');
      el.dir = 'sw'; el.wait = 1e9; el.speed = 0;
      this.walkers.push(el);
    }
    if (info.kind === 'terrace') {
      // 문 양옆을 지키는 천사 둘 (말을 걸면 한마디)
      for (const [i, j] of [[info.clerk!.i - 3, 3], [info.clerk!.i + 3, 3]] as const) {
        const a = this.makeWalker(this.npcLook('angel'), i, j, 'angel');
        a.dir = 'sw'; a.wait = 1e9; a.speed = 0; a.mut = 'tlobby'; // 92차 환생 로비 천사의 혼잣말
        this.giveWings(a, 0xf8f4ea);
        this.walkers.push(a);
      }
    }
    if (info.kind === 'rebirth') {
      // 지옥 로비: 다른 창구 넷의 상담관 (흰 셔츠·회색 조끼)과 창구마다 줄 선 영혼들, 대기 의자 둘레의 사람들
      for (let k = 0; k < 5; k++) {
        if (k === 2) continue; // 가운데 = 파샤르
        const i0 = 2 + k * 4;
        const offLook = randomSoulLook(true);
        offLook.cols = { ...offLook.cols, 3: '#e8e8e4', 9: '#e8e8e4', 4: '#3a3e44' };
        const o = this.makeWalker(offLook, i0 + 1, 1, 'soul');
        o.dir = 'sw'; o.wait = 1e9; o.speed = 0; o.mut = 'lobbyoff'; // 92차
        this.walkers.push(o);
        for (let q = 0; q < 2 + ((k * 5) % 3); q++) {
          const s2 = this.makeWalker(randomSoulLook(), i0 + 1, 4 + q, 'soul');
          s2.dir = 'ne'; s2.wait = 1e9; s2.speed = 0; s2.mut = 'lobbysoul'; // 92차
          this.walkers.push(s2);
        }
      }
      for (const [i, j] of [[3, 10], [9, 11], [15, 11], [19, 10], [6, 13], [17, 14]] as const) {
        const s3 = this.makeWalker(randomSoulLook(), i, j, 'soul');
        s3.dir = (['se', 'sw', 'ne', 'nw'] as Dir[])[(i + j) % 4]; s3.wait = 1e9; s3.speed = 0; s3.mut = 'lobbysoul'; // 92차
        this.walkers.push(s3);
      }
      // 123차 입구 반납 창구: 보안 철창 안의 여직원 (흰 셔츠 · 회색 조끼 — 상담관들과 같은 제복)
      const bo = info.booth;
      if (bo) {
        const pw = this.makeWalker(PAWN_LOOK, Math.floor(bo.i), Math.floor(bo.j), 'soul');
        pw.x = bo.i; pw.y = bo.j; pw.dir = 'sw'; pw.wait = 1e9; pw.speed = 0; pw.pawn = true;
        this.walkers.push(pw);
        this.pawnW = pw;
      }
    }
    const seats = info.seats.slice();
    // 46차 천국 성소: 예배 때는 자리를 영혼들이 거의 채우고(앉아서 제단을 본다), 벽가에 천사들이 선다. 예배가 아니면 몇 사람만 기도한다
    if (info.kind === 'hchurch' || info.kind === 'htemple' || info.kind === 'hmosque') {
      const sv = WorldScene.svcNext; if (sv) { this.serviceOn = sv.on; this.serviceSeat = sv.seat; WorldScene.svcNext = null; }
      if (this.clerkW) { this.giveWings(this.clerkW, 0xf6f2e6); this.clerkW.dir = 'sw'; }
      const pose: 'sit' | 'lotus' = info.kind === 'hchurch' ? 'sit' : 'lotus';
      const keep = this.serviceSeat ? `${this.serviceSeat[0]},${this.serviceSeat[1]}` : '';
      const fill = this.serviceOn ? 0.86 : 0.12;
      for (const [i, j] of seats) {
        if (`${i},${j}` === keep || Math.random() > fill) continue;
        const c = this.makeWalker(this.congregantLook(), i, j, 'soul');
        c.x = i + 0.5; c.y = j + (pose === 'sit' ? 0.38 : 0.5); c.still = pose; c.dir = 'ne'; c.wait = 1e9; c.speed = 0; c.maxHp = c.hp = 99999; c.worship = true;
        this.walkers.push(c);
      }
      if (this.serviceOn) for (let k = 0; k < 6; k++) { // 벽가에 선 천사들
        const side = k % 2 ? this.zone.W - 3 : 2, jj = 4 + Math.floor(k / 2) * 3;
        const a = this.makeWalker(this.npcLook('angel'), side, jj, 'angel');
        a.dir = side < this.zone.W / 2 ? 'e' : 'n'; a.wait = 1e9; a.speed = 0; a.maxHp = a.hp = 99999; a.preach = undefined; a.choir = true;
        this.giveWings(a, 0xf4efe4);
        this.walkers.push(a);
      }
      seats.length = 0;
    }
    if (info.kind === 'hpalace' || info.kind === 'hdept' || info.kind === 'hprison') {
      const L = t(), T = L.palaceTitles, D = L.deptTitles;
      const still = (wk: Walker, d: Dir, mut?: string, title?: string) => { wk.dir = d; wk.wait = 1e9; wk.speed = 0; wk.maxHp = wk.hp = 99999; if (mut) wk.mut = mut; if (title) wk.title = title; this.walkers.push(wk); return wk; };
      const angel = (i: number, j: number, d: Dir, mut: string, title: string, weapon: string | null = null) => this.giveWings(still(this.makeWalker(this.npcLook('angel'), i, j, 'angel', weapon), d, mut, title), 0xf4efe4);
      const sitAngel = (i: number, j: number, d: Dir, mut: string, title: string, dy = 0.4) => { const a = this.makeWalker(this.npcLook('angel'), i, j, 'angel'); a.x = i + 0.5; a.y = j + dy; a.still = 'sit'; return this.giveWings(still(a, d, mut, title), 0xf4efe4); };
      const walkerA = (i: number, j: number, mut: string, title: string, patrol: [number, number, number, number], speed = 0.7, weapon: string | null = null) => { const a = this.makeWalker(this.npcLook('angel'), i, j, 'angel', weapon); a.wait = 2 + Math.random() * 5; a.speed = speed; a.maxHp = a.hp = 99999; a.mut = mut; a.title = title; a.patrol = patrol; this.giveWings(a, 0xf4efe4); this.walkers.push(a); return a; };
      if (info.kind === 'hpalace') {
        // 53차 지붕 빌딩 1층: 민원실을 순찰하는 센터장 · 창구 직원 셋과 민원인 · 복도를 오가는 천사 · 승강기를 지키는 칼 든 천사 둘
        if (this.clerkW) { const c = this.clerkW; this.giveWings(c, 0xf6f2e6); c.dir = 'sw'; c.mut = 'hchief'; c.patrol = [...HPAL.chief]; c.speed = 0.55; c.wait = 2; c.title = L.palaceClerkSub; }
        for (const i of [11, 14, 17]) angel(i, HPAL.teller.j - 1, 'sw', 'hcounter', T.counter);
        for (const i of [12, 15, 18]) still(this.makeWalker(this.congregantLook(), i, HPAL.counterJ, 'soul'), 'ne', 'hpetition', T.petitioner);
        for (const [i, j] of info.seats) { if (Math.random() > 0.45) continue; const c = this.makeWalker(this.congregantLook(), i, j, 'soul'); c.x = i + 0.5; c.y = j + 0.38; c.still = 'sit'; still(c, 'ne', 'hpetition', T.petitioner); }
        for (let k = 0; k < 5; k++) walkerA(1 + (k % 5), 12 + k * 9, 'hstaff', T.staff, [1, 10, 5, HPAL.lobby - 2]);
        for (const i of [6, 10]) walkerA(i, 3, 'helev', T.elev, [5, 2, 11, 5], 0.35, 'sword'); // 59차: 치안 천사 — 승강기 둘레(앞 몇 칸)만 천천히 오간다
        this.setupPalaceBoard();
        this.setupDoorPlaques(info);
      } else if (info.kind === 'hdept') {
        const dv = info.dept ?? 0, c = this.clerkW;
        const desk: Record<number, [string, string]> = { 0: ['hsec', T.sec], 1: ['hpunish', T.punish], 2: ['hfaith', T.faith], 3: ['hpass', T.pass], 4: ['hpeti', T.peti], 9: ['hreb', D.reb], 10: ['hrh', D.rh] };
        if (dv === 6) {
          if (c) { c.mut = 'hcook'; c.title = T.cook; c.job = 'hcook'; }
          for (const i of [5, 9]) angel(i, 1, 'sw', 'hcook', T.cook);
          for (const f of info.furn) if (f.kind === 'chair' && Math.random() < 0.4) sitAngel(f.i, f.j, f.v === 1 ? 'ne' : 'sw', 'hdiner', T.diner, f.v === 1 ? 0.42 : 0.58);
        } else if (dv === 5) {
          if (c) { c.mut = 'hwc'; c.title = T.wc; c.job = 'hwc'; c.speed = 0.5; c.wait = 3; c.patrol = [6, 4, 10, 7]; }
        } else if (dv === 8) {
          if (c) { c.mut = 'hlounge'; c.title = T.lounge; c.job = 'hlounge'; }
          sitAngel(1, 3, 'se', 'hlounge', T.lounge, 0.5); sitAngel(1, 6, 'se', 'hlounge', T.lounge, 0.5); angel(10, 2, 'sw', 'hlounge', T.lounge);
        } else {
          const [mut, title] = desk[dv] ?? desk[0];
          if (c) { c.mut = mut; c.title = title; c.job = mut; }
          for (const i of [7, 10]) angel(i, 1, 'sw', mut, title);
        }
      } else {
        // 감옥: 간수 천사 · 다른 칸의 갇힌 영혼 둘
        const c = this.clerkW;
        if (c) { c.mut = 'hjailer'; c.title = D.jailer; c.job = 'hjailer'; c.dir = 'ne'; }
        for (const [i, j] of [[8, 3], [13, 3]] as const) { const sw = this.makeWalker(this.congregantLook(), i, j, 'soul'); sw.x = i + 0.5; sw.y = j + 0.5; sw.still = 'sit'; still(sw, 'sw', 'hprisoner', D.prisoner); }
      }
      seats.length = 0;
      this.dealLines();
    }
    // 90차 천국 우주센터 관제실 · 대중목욕탕 · 큰 화장실: 일하는 천사 · 탕에 걸터앉은 영혼
    if (info.kind === 'spacectr' || info.kind === 'hbath' || info.kind === 'hwcbig') {
      const L = t();
      const still = (wk: Walker, d: Dir, mut: string, title: string) => { wk.dir = d; wk.wait = 1e9; wk.speed = 0; wk.maxHp = wk.hp = 99999; wk.mut = mut; wk.title = title; this.walkers.push(wk); return wk; };
      const c = this.clerkW;
      if (info.kind === 'spacectr') {
        if (c) { this.giveWings(c, 0xf4efe4); c.mut = 'hspace'; c.title = L.spaceTitle; c.job = 'hspace'; }
        for (const [i, j] of seats) { const a = this.makeWalker(this.npcLook('angel'), i, j, 'angel'); a.x = i + 0.5; a.y = j + 0.42; a.still = 'sit'; this.giveWings(still(a, 'ne', 'hspace', L.spaceTitle), 0xf4efe4); }
      } else if (info.kind === 'hbath') {
        if (c) { this.giveWings(c, 0xf6f2e6); c.mut = 'hbathatt'; c.title = L.bathTitle; c.job = 'hbathatt'; }
        seats.forEach(([i, j], k) => { if (k % 2 && Math.random() < 0.5) return; const sw = this.makeWalker(this.congregantLook(), i, j, 'soul'); sw.x = i + 0.5; sw.y = j + 0.3; sw.still = 'sit'; still(sw, 'ne', 'hbather', L.batherTitle); });
      } else if (c) { this.giveWings(c, 0xf6f2e6); c.mut = 'hwcatt'; c.title = L.wcTitle; c.job = 'hwcatt'; c.speed = 0.5; c.wait = 3; c.patrol = [3, 4, this.zone.W - 3, this.zone.H - 2]; }
      seats.length = 0;
      this.dealLines();
    }
    // 100차 간판 없는 범죄조직 사무실: 흰 양복의 두목(창구) · 조직원 셋 (안에선 손님 — 덤비지 않는다)
    if (info.kind === 'mafia') {
      const L = t(), seoul = this.zone.city === 'seoul', W = this.zone.W, H = this.zone.H, mid = Math.floor(W / 2);
      const c = this.clerkW;
      if (c) { c.mut = 'mafiaboss'; c.title = seoul ? L.mafiaBossKr : L.mafiaBossTh; }
      const spots: [number, number, Dir, boolean][] = [[W - 4, 4, 'sw', false], [mid + 2, H - 3, 'nw', false], [W - 2, 6, 'nw', false]]; // 문 곁 · 궤짝 곁 · 탁자 곁에 선다
      spots.forEach(([i, j, d, sit], k) => {
        if (!walkable(this.zone, i, j)) return;
        this.prioDress = true; // 방에 들어서자마자 보이게 (창구 직원처럼 먼저 굽는다)
        const m = this.makeWalker({ ...MAFIA_LOOKS[(info.from.b + k * 2) % MAFIA_LOOKS.length] }, i, j, 'soul');
        this.prioDress = false;
        if (sit) { m.x = i + 0.5; m.y = j + 0.42; m.still = 'sit'; }
        m.dir = d; m.wait = 1e9; m.speed = 0; m.maxHp = m.hp = 99999; m.mut = 'mafiaman'; m.title = L.mafiaManTitle;
        this.walkers.push(m);
      });
      seats.length = 0;
    }
    if (info.kind === 'shore') {
      // 24차 경계: 마른 모래 위에 가부좌한 완성자들 — 바다를 본다
      info.seats.forEach(([i, j], k) => {
        const m = this.makeWalker(monkLook(k), i, j, 'soul');
        m.still = 'lotus'; m.dir = k % 2 ? 'ne' : 'nw'; m.wait = 1e9; m.speed = 0; m.monk = true; m.title = t().monkTitle; // 114차: 이름표 '완성자' (예전엔 '지친 영혼'으로 떴다)
        this.walkers.push(m);
      });
    }
    const n = info.kind === 'rebirth' || info.kind === 'terrace' || info.kind === 'shore' ? 0 : Math.min(seats.length, info.rest ? 2 : 3, 1 + (info.from.b % 3));
    for (let k = 0; k < n; k++) {
      const [i, j] = seats.splice((info.from.b * 7 + k * 3) % seats.length, 1)[0];
      const w = this.makeWalker(this.npcLook('passer'), i, j, 'passer');
      w.wait = 6 + Math.random() * 20;
      this.walkers.push(w);
    }
    // 84차 지옥 은행: 양옆 창구의 잿빛 직원 둘 · 창구 앞에 선 영혼 · 융단 위 줄 선 영혼
    if (info.kind === 'airport') this.setupAirport(info);
    // 88차 속죄의 회당: 부활 원 곁의 사제 (층마다 남 · 여가 번갈아) — 쓰러진 영혼이 깨어나면 에틸라 가루를 뿌린다
    if (info.kind === 'atone') {
      const mid = Math.floor(this.zone.W / 2), L = t(), f = info.hellFloor ?? 1, fem = f % 2 === 1;
      const look: Look = fem
        ? { sex: 'f', build: 1, skin: 0, hair: 3, hairColor: 0, top: 0, bottom: 0, outfit: 'priestf', cols: { 1: '#dcc2ac', 3: '#2a2226', 4: '#1e1a1c', 5: '#140e0c', 9: '#5a1a1e', 10: '#ece6dc', 12: '#b89a6a', 13: '#6a4a30', 15: '#18141a' } }
        : { sex: 'm', build: 1, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'priest', cols: { 1: '#d4b496', 2: '#2a2420', 3: '#2a2226', 4: '#1e1a1c', 5: '#140e0c', 9: '#5a1a1e', 12: '#b89a6a', 13: '#6a4a30' } };
      // 93차: 샤워존(가운데 통로) 양옆에 사제 둘 — 왼쪽은 예전 자리에서 왼쪽으로 한 칸, 맞은편에 하나 더 (층 홀짝대로 남 · 여가 번갈아)
      const otherLook: Look = fem
        ? { sex: 'm', build: 1, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'priest', cols: { 1: '#d4b496', 2: '#2a2420', 3: '#2a2226', 4: '#1e1a1c', 5: '#140e0c', 9: '#5a1a1e', 12: '#b89a6a', 13: '#6a4a30' } }
        : { sex: 'f', build: 1, skin: 0, hair: 3, hairColor: 0, top: 0, bottom: 0, outfit: 'priestf', cols: { 1: '#dcc2ac', 3: '#2a2226', 4: '#1e1a1c', 5: '#140e0c', 9: '#5a1a1e', 10: '#ece6dc', 12: '#b89a6a', 13: '#6a4a30', 15: '#18141a' } };
      for (const [pi, pj, lk, f2, d0] of [[mid - 2, 9, look, fem, 'se'], [mid + 2, 9, otherLook, !fem, 'sw']] as [number, number, Look, boolean, Dir][]) {
        if (!walkable(this.zone, pi, pj)) continue;
        const pr = this.makeWalker(lk, pi, pj, 'soul');
        pr.dir = dirFromTile(pi < mid ? 1 : -1, 0, d0); pr.wait = 1e9; pr.speed = 0; pr.maxHp = pr.hp = 99999;
        pr.priest = true; pr.mut = 'apriest'; pr.title = f2 ? L.atonePriestF : L.atonePriestM;
        this.walkers.push(pr);
      }
      // 92차 복제 기사 둘: 뒤쪽 양옆 관제 책상 앞에서 화면을 본다 (흰 가운 · 회색 장갑)
      for (const [ti, tj, sx] of [[4, 2, 'm'], [this.zone.W - 5, 2, 'f']] as const) {
        if (!walkable(this.zone, ti, tj)) continue;
        const tl: Look = { sex: sx, build: 1, skin: 0, hair: sx === 'f' ? 3 : 1, hairColor: 0, top: 0, bottom: 0, outfit: 'casual', cols: { 1: '#cfc8c0', 2: '#eceae6', 3: '#e4e2de', 4: '#3a3c40', 5: '#2a2c30', 9: '#e4e2de', 10: '#eceae6' } } as Look;
        const tw = this.makeWalker(tl, ti, tj, 'soul');
        tw.dir = 'nw'; tw.wait = 1e9; tw.speed = 0; tw.maxHp = tw.hp = 99999; tw.mut = 'aclone'; tw.title = L.atoneTech;
        this.walkers.push(tw);
      }
    }
    if (info.kind === 'hbank') {
      const mid = Math.floor(this.zone.W / 2), L = t();
      const stand = (w: Walker, d: Dir) => { w.dir = d; w.wait = 1e9; w.speed = 0; w.maxHp = w.hp = 99999; this.walkers.push(w); return w; };
      for (const [k, di] of [[1, -4], [2, 4]] as const) {
        const ti = mid + di, base = clerkLook('hbank', info.from.b + k * 7);
        if (walkable(this.zone, ti, 2)) { const tw = stand(this.makeWalker({ ...base, sex: k === 1 ? 'f' : 'm', hair: k === 1 ? 3 : 0 }, ti, 2, 'soul'), 'sw'); tw.mut = 'hteller'; tw.title = L.bankTeller; }
        if (walkable(this.zone, ti, 4) && (info.from.b + k) % 3 !== 0) { const cw = stand(this.makeWalker(randomSoulLook(), ti, 4, 'soul'), 'ne'); cw.mut = 'hcust'; cw.title = L.bankCustomer; }
      }
      if (walkable(this.zone, mid, 6)) { const qw = stand(this.makeWalker(randomSoulLook(), mid, 6, 'soul'), 'ne'); qw.mut = 'hcust'; qw.title = L.bankCustomer; }
    }
    // 49차: 은행 문 안쪽의 경비원 (남색 제복 · 모자) — 서서 문을 지킨다
    if (info.kind === 'bank' && info.from.b >= 0) {
      const gx = info.exit.i - 2, gy = info.exit.j - 1;
      const gd = this.makeWalker({ sex: 'm', build: 1, skin: info.from.b % 3, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'casual', cols: { 3: '#2a3a5a', 4: '#1e2a40', 5: '#101010' } }, gx, gy, 'soul', null, ['cap']);
      gd.dir = 'ne'; gd.wait = 1e9; gd.speed = 0; gd.maxHp = gd.hp = 99999; gd.bankGuard = true;
      this.walkers.push(gd);
      // 52차: 창구 직원 셋(가운데는 말을 거는 직원) · 옆 창구 앞 손님 · 줄 선 손님들
      const mid = Math.floor(this.zone.W / 2), L = t();
      const stand = (w: Walker, d: Dir) => { w.dir = d; w.wait = 1e9; w.speed = 0; w.maxHp = w.hp = 99999; this.walkers.push(w); return w; };
      for (const [k, di] of [[1, -3], [2, 3]] as const) {
        const ti = mid + di;
        if (walkable(this.zone, ti, 2)) { const tw = stand(this.makeWalker(clerkLook('bank', info.from.b + k * 7), ti, 2, 'soul'), 'sw'); tw.mut = 'bteller'; tw.title = L.bankTeller; }
        if (walkable(this.zone, ti, 4)) { const cw = stand(this.makeWalker(this.npcLook('passer'), ti, 4, 'soul'), 'ne'); cw.mut = 'bcust'; cw.title = L.bankCustomer; }
      }
      for (let q = 0; q < 3; q++) { const qi = 5, qj = 5 + q; if (walkable(this.zone, qi, qj) && !(qi === info.exit.i && qj === info.exit.j)) { const cw = stand(this.makeWalker(this.npcLook('passer'), qi, qj, 'soul'), 'ne'); cw.mut = 'bcust'; cw.title = L.bankCustomer; } }
      this.dealLines();
    }
    if (chaser) this.chaserDue = { t: 2.5, ...chaser };
  }

  /** 방: 쫓아오던 대식자가 문으로 들어온다 (쉬는 곳이면 문턱에서 멈췄다가 돌아간다) · 나가는 매트 */
  private updateInterior(dt: number) {
    const info = this.zone.interior!;
    if (this.candle) { const cd = this.candle; cd.t += dt; cd.glow.alpha = 0.45 + Math.sin(cd.t * 7) * 0.08 + Math.sin(cd.t * 13.3) * 0.05; cd.glow.scale.set(0.68 + Math.sin(cd.t * 5.1) * 0.04); }
    const p = this.player;
    const ch = this.chaserDue;
    if (ch) {
      if (!ch.w) {
        ch.t -= dt;
        if (ch.t <= 0) {
          const s = this.makeWalker({ sex: 'm', build: 1, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: ch.monster ? 'stitched' : 'suturer' }, info.exit.i, info.exit.j, 'suturer', 'needle');
          s.hp = Math.max(1, ch.hp);
          if (ch.monster) { s.monster = true; s.speed = 2.0; }
          if (ch.pk) { s.pk = ch.pk; s.pkDmg = ch.dmg; s.speed = ch.speed ?? s.speed; s.maxHp = Math.max(s.maxHp, ch.hp); }
          s.dir = 'ne';
          this.walkers.push(s);
          ch.w = s;
          if (info.rest && !ch.pk) { ch.stay = 8; s.target = null; this.bubble(s, t().suturerSanctuary); }
          else { s.target = p; s.firstBy = s; this.bubble(s, ch.pk ? t().pkEaterIn : t().suturerFollow); }
          // 55차: 셋째 사람을 친 PK — 함께 쫓던 대식자 모두가 줄지어 들어온다
          for (let k = 1; k < (ch.n ?? 1); k++) {
            const o = this.makeWalker({ sex: 'm', build: 1, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: ch.monster ? 'stitched' : 'suturer' }, info.exit.i, info.exit.j, 'suturer', 'needle');
            o.pk = ch.pk; o.pkDmg = ch.dmg; o.speed = ch.speed ?? o.speed; o.maxHp = o.hp = Math.max(1, ch.hp); o.dir = 'ne'; o.target = p; o.firstBy = o;
            o.x += (k % 2 ? 0.6 : -0.6); this.walkers.push(o);
          }
        }
      } else if (ch.stay !== undefined) {
        ch.stay -= dt;
        ch.w.path = [];
        if (ch.stay <= 0) { this.removeWalker(ch.w); this.chaserDue = null; }
      } else if (ch.w.sprite.destroyed || ch.w.down > 0) this.chaserDue = null;
    }
    if (this.workIn && !this.dead) {
      const w = this.workIn;
      const r = this.jobStep(dt, w.job.drain); // 116차
      if (r !== 'go') { this.stopWorkInside(); if (r === 'done') this.sitAfterWork(); return; }
      this.workTick -= dt;
      if (this.workTick <= 0) { this.workTick = 1; this.hooks.work({ name: w.name, earned: w.earned }); }
      // 118차: 대부분은 계산대 자리에 서 있고, 가끔 가게 안을 한두 군데 돌고 다시 계산대로 (손님이 계산대 앞에 서면 그쪽을 본다)
      if (w.post === undefined) { w.post = this.workPost(); w.left = 0; if (w.post && this.clerkW) { this.clerkW.shuffle = undefined; this.clerkW.path = []; } }
      const atPost = !!w.post && Math.floor(p.x) === w.post[0] && Math.floor(p.y) === w.post[1];
      if (!p.path.length) {
        w.wait -= dt;
        if (atPost) {
          const c = this.custs.find((q) => q.phase === 'counter' && !q.w.sprite.destroyed);
          p.dir = c ? dirFromTile(c.w.x - p.x, c.w.y - p.y, p.dir) : 'sw';
        }
        if (w.wait <= 0) {
          if (w.post && !atPost && (w.left ?? 0) <= 0) { if (!this.walkTo(w.post[0], w.post[1])) w.post = null; w.wait = 0.6; }
          else if (!w.post || Math.random() < 0.24 || (w.left ?? 0) > 0) {
            // 다음 할 일 자리: 진열대 앞 · 빈자리 (나가는 매트는 빼고)
            const spots: [number, number][] = [];
            for (let j = 1; j < this.zone.H - 1; j++) for (let i = 1; i < this.zone.W - 1; i++) if (!this.zone.blocked[j * this.zone.W + i] && !(i === info.exit.i && j === info.exit.j) && j < info.exit.j - 1) spots.push([i, j]);
            const [ti, tj] = spots[Math.floor(Math.random() * spots.length)] ?? [info.exit.i, info.exit.j - 2];
            this.walkTo(ti, tj);
            if ((w.left ?? 0) > 0) w.left = (w.left ?? 1) - 1; else w.left = Math.random() < 0.4 ? 1 : 0;
            w.wait = 1.6 + Math.random() * 2.6;
          } else w.wait = 9 + Math.random() * 14; // 계산대에서 한참
        }
      }
    }
    if (this.workIn || this.custs.length) this.updateCusts(dt);
    const onMat = Math.abs(Math.floor(p.x) - info.exit.i) <= (info.exitW ?? 1) >> 1 && Math.floor(p.y) === info.exit.j;
    if (this.leaving && !onMat) this.leaving = false; // 59차: 나가지 못하고(잠긴 문 · 예배 중 · 다른 일 중) 매트를 벗어나면 다시 나갈 수 있다 — 한 번 막히면 영영 못 나가던 것
    if (!onMat) this.matArmed = true; // 59차: 들어서자마자 매트 위에 놓이면(문 앞 칸이 막혀) 저절로 나가지 않게 — 한 번 벗어난 뒤에만
    if (info.kind !== 'shore' && !this.workIn && !this.leaving && !this.dead && !p.path.length && onMat && this.matArmed && this.time > 0.6) {
      this.cancelActs();
      this.leaving = true;
      setTimeout(() => this.hooks.leaveBuilding(), 0); // 이 장면의 틱이 끝난 뒤에 버린다
    }
  }
  /** 방에서 나갈 때 아직 쫓고 있는 대식자 (밖으로 따라 나온다) */
  chaserLeft(): { monster: boolean; hp: number } | null {
    const w = this.chaserDue?.w;
    if (!w || w.sprite.destroyed || w.down > 0 || this.chaserDue?.stay !== undefined || w.giveUp) return null;
    return { monster: !!w.monster, hp: w.hp };
  }
  /** 거리: 들어가는 순간 쫓아오던 대식자 (8칸 안) → 방으로 따라 들어온다 */
  takeChaser(): { monster: boolean; hp: number; n?: number; pk?: 1 | 2; dmg?: number; speed?: number } | null {
    const p = this.player;
    // 55차: PK 대식자는 건물 앞에서 기다린다 — 오늘 셋째 사람을 친 뒤로는 안까지 따라 들어온다 (모두)
    if (this.pkFollow) {
      const all = this.walkers.filter((w) => w.kind === 'suturer' && w.pk && w.down <= 0 && !w.giveUp && Math.hypot(w.x - p.x, w.y - p.y) < 16);
      if (all.length) {
        const top = all.reduce((a, b) => ((b.pkDmg ?? 0) > (a.pkDmg ?? 0) ? b : a));
        for (const w of all) this.removeWalker(w);
        return { monster: !!top.monster, hp: top.hp, n: all.length, pk: top.pk, dmg: top.pkDmg, speed: top.speed };
      }
    }
    const s = this.walkers.find((w) => w.kind === 'suturer' && !w.pk && !w.gunEater && w.target === p && w.down <= 0 && !w.giveUp && Math.hypot(w.x - p.x, w.y - p.y) < 8);
    if (!s) return null;
    this.removeWalker(s);
    return { monster: !!s.monster, hp: s.hp };
  }
  /** 거리로 돌아왔을 때 따라 나오는 대식자 */
  releaseChaser(c: { monster: boolean; hp: number }) {
    const d = this.zone.door;
    void d;
    const p = this.player;
    const s = this.makeWalker({ sex: 'm', build: 1, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: c.monster ? 'stitched' : 'suturer' }, Math.floor(p.x), Math.floor(p.y), 'suturer', 'needle');
    s.hp = c.hp;
    if (c.monster) { s.monster = true; s.speed = 2.0; }
    s.target = p;
    s.firstBy = s;
    s.x = p.x + 0.6;
    this.walkers.push(s);
    this.suturerT = 300;
  }

  // ───────────────────────── 지옥 ─────────────────────────
  /** 지옥 층: 괴물을 풀고, 층주를 세우고, 계단·파샤르를 놓는다 */
  private setupHell() {
    const h = this.zone.hell!;
    const n = h.floor === 1 ? 22 : 12; // 1층은 넓어진 만큼 더
    for (let k = 0; k < n; k++) this.spawnMonster();
    if (h.dark) this.spawnLurkers(); // 103차 칠흑의 막다른 길
    if (!this.bossDown) this.spawnBoss();
    else if (this.bossBackT === 0) { this.bossBackT = -1; this.spawnBoss(); } // 49차: 없는 동안 이미 돌아와 있다
    if (FIELD_BOSS[h.floor]) this.spawnFieldBosses(); // 31차: 하루 한 번 나오는 필드 보스
    if (gkPatrolFloor() === h.floor ? Math.random() < 0.85 : Math.random() < 0.08) this.gkVisitT = 30 + Math.random() * 210; // 48차: 염소대왕이 가끔 이 층을 거닌다 (1~4분 뒤) · 61차 후속: 도는 층이 정해져 있다 (그 밖의 층엔 드물게)
    // (환생관 파샤르는 1층 불탄 도시 골목 끝 '지옥 로비' 안 상담 책상으로 옮겼다)
    this.featureG.zIndex = 0;
    this.objects.addChild(this.featureG);
    this.drawFeatures();
    this.buildVistas();
    // 94차 조형물 점검: 13층 심연 조각의 결정이 어둠 속에서 숨 쉬듯 빛난다
    for (const b of this.zone.buildings) if (b.hk === 'abyssshard') {
      const gl = new Sprite(this.glowTex()); gl.anchor.set(0.5); gl.blendMode = 'add'; gl.eventMode = 'none'; gl.tint = 0x9a6aff;
      const [x, y] = iso(b.i0 + b.w / 2, b.j0 + b.d / 2); gl.position.set(x, y - b.h * 0.66); gl.zIndex = b.i0 + b.w + b.j0 + b.d; gl.scale.set(1.6 + Math.min(b.w, b.d) * 0.5);
      this.objects.addChild(gl); this.shardGlows.push(gl);
    }
    if (floorDef(h.floor).theme === 'market' || floorDef(h.floor).theme === 'forge') {
      const st = Texture.from(bloodLavaTile(floorDef(h.floor).theme === 'forge')); st.source.scaleMode = 'nearest';
      const M = 2400, x0 = -this.zone.H * (TW / 2) - M, x1 = this.zone.W * (TW / 2) + M, y1 = (this.zone.W + this.zone.H) * (TH / 2) + M;
      this.sea = new TilingSprite({ texture: st, width: x1 - x0, height: y1 + M });
      this.sea.position.set(x0, -M);
      this.ground.addChildAt(this.sea, 0);
    }
    this.liquidG.zIndex = -1;
    this.objects.addChild(this.liquidG);
    this.gfxLow.zIndex = 0.6;
    this.gfxTop.zIndex = 1e6 - 6;
    this.objects.addChild(this.gfxLow, this.gfxTop);
    // 2층 들판의 노름꾼 탈루스 (악마가 다가오면 산탄총 한 방)
    if (h.talus) {
      const tw = this.makeWalker(TALUS_LOOK, h.talus.i, h.talus.j, 'talus', 'shotgun');
      this.dotArt(tw, 'sprite-talus');
      tw.dir = 'sw'; tw.wait = 1e9; tw.maxHp = tw.hp = 99999; tw.shotT = 0;
      this.walkers.push(tw);
    }
    // 25차: 1층 마을 바깥을 맴도는 마스크 팔이 소녀 (아무도 치지 않고, 아무도 그를 치지 못한다)
    if (h.floor === 1) {
      const at = this.maskGirlSpot() ?? [h.rest.i + h.rest.r + 4, h.rest.j];
      // 43차: 전용 3D 몸 (바구니 · 화염방사기를 몸에 함께 — 관리자 도트는 쓰지 않는다)
      const mg = this.makeWalker(MASKGIRL_LOOK, at[0], at[1], 'maskgirl');
      mg.home = [h.rest.i, h.rest.j]; mg.speed = 0.8; mg.wait = 2; mg.maxHp = mg.hp = 99999;
      this.walkers.push(mg);
    }
    const gk = floorDef(h.floor).guard;
    if (gk && GUARDS[gk]) for (let k = 0; k < 2; k++) this.walkers.push(this.makeGuard(GUARDS[gk], k));
    // 위층 길 들머리를 지키는 문지기 둘 (1층 골목 · 2층 여울 · 3층 나루터) — 통행세를 받는다
    if (gk && GUARDS[gk]) for (const post of [2, 3]) this.walkers.push(this.makeGuard(GUARDS[gk], post));
    // 93차: 아래층 계단 대기소 — 직원 전용 문 앞의 경비병 (내려가려면 이 사람에게 말을 건다)
    if (gk && GUARDS[gk] && h.staff && walkable(this.zone, h.staff.i, h.staff.j)) {
      const sg = this.makeGuard(GUARDS[gk], 0);
      sg.x = h.staff.i + 0.5; sg.y = h.staff.j + 0.5; sg.home = [h.staff.i, h.staff.j]; sg.path = []; sg.dir = 'sw';
      sg.staffGuard = true; sg.title = t().sgTitle; sg.speed = 0;
      this.walkers.push(sg);
    }
    this.setupVillage();
  }

  /** 마을 사람들: 앉거나 누운 지친 영혼, 고깃간·넝마 장사꾼, 들판으로 나가 싸우는 영혼 (사람마다 피부·머리·옷이 다르다) */
  private setupVillage() {
    const h = this.zone.hell!;
    const R = (a: number) => Math.floor(Math.random() * a);
    const soulLook = randomSoulLook;
    const DIR4: Dir[] = ['se', 'sw', 'ne', 'nw'];
    for (const so of h.souls) {
      const w = this.makeWalker(soulLook(), so.i, so.j, 'soul');
      w.still = so.pose === 'stand' ? undefined : so.pose;
      w.dir = DIR4[so.d % 4];
      // 24차: 앉은 영혼은 가까운 모닥불·화톳불을 바라본다 (빌던 이는 악마상 그대로)
      if (so.pose === 'sit' && !so.pray) {
        let best: Prop | null = null, bd = 9;
        for (const q of this.zone.props) if ((q.kind === 'bonfire' || q.kind === 'campfire') && Math.hypot(q.i - so.i, q.j - so.j) < bd) { bd = Math.hypot(q.i - so.i, q.j - so.j); best = q; }
        if (best) w.dir = dirFromTile(best.i + 0.5 - (so.i + 0.5), best.j + 0.5 - (so.j + 0.5), w.dir);
      }
      if (so.pray) w.pray = true;
      w.wait = 1e9; w.speed = 0; w.maxHp = w.hp = 400;
      this.walkers.push(w);
    }
    // 88차 에틸라 전도사: 마을마다 하나 — 마을 안을 오가며 '에틸라 가루 한 숟갈!'을 외치고, 말을 걸면 권한다 (곁에 앉아 가루를 타 먹는 영혼도 가끔)
    for (const [n, v] of (h.villages ?? [h.rest]).entries()) {
      const sp = this.nearestWalkable(v.i + 2 - n, v.j + 3);
      if (!sp) continue;
      const look = randomSoulLook();
      const ew = this.makeWalker({ ...look, cols: { ...(look.cols ?? {}), 3: '#c8c0b0', 9: '#c8c0b0' } }, sp[0], sp[1], 'soul');
      ew.ethPreach = true; ew.home = [v.i, v.j]; ew.maxHp = ew.hp = 400; ew.speed = 0.7; ew.wait = 2 + Math.random() * 3;
      ew.mut = 'aeth'; ew.title = t().ethPreacher;
      this.walkers.push(ew);
      const ep = this.nearestWalkable(v.i - 3, v.j + 2);
      if (ep && Math.random() < 0.7) { const eat = this.makeWalker(randomSoulLook(), ep[0], ep[1], 'soul'); eat.still = 'sit'; eat.dir = 'se'; eat.wait = 1e9; eat.speed = 0; eat.maxHp = eat.hp = 400; eat.mut = 'aethEat'; eat.title = t().ethEater; eat.ethEat = true; this.walkers.push(eat); }
    }
    this.ffCheckT = 0.5; // 60차: 반딧불이가 이 층에 와 있을 때면 마을에 띄운다
    this.petDue = this.hooks.petNow() ? 0.8 : -1; // 60차: 길들인 짐승은 따라온다
    this.setupChimney(); // 34차: 4층 칼드렉의 대장간 굴뚝 불꽃
    this.setupDollEyes(); // 43차: 5층 마리의 공방 인형 눈
    for (const v of h.vendors) {
      if (v.kind === 'clavis') { // 59차 7층 열쇠 노인 클라비스 (전용 3D 몸 · 서서 나를 본다)
        const w = this.makeWalker(CLAVIS_LOOK, v.i, v.j, 'clavis');
        w.dir = 'sw'; w.wait = 1e9; w.speed = 0; w.maxHp = w.hp = 99999; w.home = [v.i, v.j];
        this.walkers.push(w);
        continue;
      }
      if (v.kind === 'mollo' || v.kind === 'nameless' || v.kind === 'regal' || v.kind === 'starcounter') { // 60차 3단계 10~13층의 이들 (전용 3D 몸 · 제 자리에 선다)
        const look = v.kind === 'mollo' ? MOLLO_LOOK : v.kind === 'nameless' ? NAMELESS_LOOK : v.kind === 'regal' ? REGAL_LOOK : STARCOUNTER_LOOK;
        const w = this.makeWalker(look, v.i, v.j, v.kind);
        w.dir = v.kind === 'starcounter' ? 'nw' : 'sw'; w.wait = 1e9; w.speed = 0; w.maxHp = w.hp = 99999; w.home = [v.i, v.j];
        if (v.kind === 'mollo') w.size = 1.08;
        this.walkers.push(w);
        continue;
      }
      if (v.kind === 'luka' || v.kind === 'tempo') { // 60차 8층 사육사 루카 · 9층 우체부 템포 (전용 3D 몸 · 제 건물 앞에 선다)
        const w = this.makeWalker(v.kind === 'luka' ? LUKA_LOOK : TEMPO_LOOK, v.i, v.j, v.kind);
        w.dir = 'sw'; w.wait = 1e9; w.speed = 0; w.maxHp = w.hp = 99999; w.home = [v.i, v.j];
        this.walkers.push(w);
        continue;
      }
      if (v.kind === 'reflection') { // 59차 6층 거울 속 인간: 나와 똑같은 모습 (조금 푸르게 비친다)
        const w = this.makeWalker(this.player.look, v.i, v.j, 'reflection', this.gear.weapon, this.gear.armor);
        w.dir = 'se'; w.wait = 1e9; w.speed = 0; w.maxHp = w.hp = 99999; w.home = [v.i, v.j];
        w.baseTint = 0x9ab8ff; w.sprite.alpha = 0.85;
        this.walkers.push(w);
        continue;
      }
      if (v.kind === 'scribe') { // 105차 6~13층 통행국 서기: 관유 매점 직원과 같은 악마 몸 · 잿빛 살갗과 먹빛 옷 (층계 대기소에서 도착 장부를 든다)
        const w = this.makeWalker(SCRIBE_LOOK, v.i, v.j, 'vendor');
        w.vend = 'scribe'; w.dir = 'sw'; w.wait = 1e9; w.speed = 0; w.maxHp = w.hp = 99999;
        this.walkers.push(w);
        continue;
      }
      if (v.kind === 'parlo') { // 100차 1층 밀수업자 파를로: 덩치 큰 인간 영혼 — 검은 곱슬머리 · 크림색 폴로 셔츠 · 청바지 (마을 귀퉁이에 서서 손님을 본다)
        const w = this.makeWalker(PARLO_LOOK, v.i, v.j, 'vendor');
        w.vend = 'parlo'; w.dir = 'sw'; w.wait = 1e9; w.speed = 0; w.maxHp = w.hp = 99999;
        this.walkers.push(w);
        continue;
      }
      const sk = SKINS[R(SKINS.length)];
      const sex = (p: number): 'm' | 'f' => (Math.random() < p ? 'm' : 'f');
      // 22차: 장사꾼마다 차림이 다르다 — 고깃간(앞치마·식칼) · 물장수(푸른 두건) · 넝마(우비) · 약장수(바랜 흰 겉옷) · 장사꾼(덕지덕지 기운 옷) · 무기상(가죽·활) · 호텔 지배인(붉은 조끼) · 서큐버스(층마다 다른 모습)
      const dv = (DOT_VENDORS as string[]).includes(v.kind) ? (v.kind as DotVendor) : null;
      const look: Look = dv ? hellVendorLook(dv, sk, v.kind === 'smith' ? 'm' : sex(v.kind === 'trader' ? 0.7 : v.kind === 'butcher' || v.kind === 'arms' || v.kind === 'hotel' ? 0.6 : 0.5)) : v.kind === 'succubus' ? SUCCUBUS_LOOK[h.floor] ?? SUCCUBUS_LOOK[1] : MARI_LOOK; // 48차: 차림은 sprites.ts (관리자 그림 칸과 함께)
      const weapon = v.kind === 'butcher' ? 'knife' : v.kind === 'arms' ? 'bow' : v.kind === 'smith' ? 'hammer' : null;
      const ferum = v.kind === 'smith' && h.floor === 4;
      const demon = h.floor >= 10; // 60차 3단계 10층: 장사꾼은 모두 악마 (같은 족속이라 괴물들이 건드리지 않는다)
      const w = this.makeWalker(ferum ? KALDREK_LOOK : demon ? DEMON_MERCHANT_LOOKS[R(DEMON_MERCHANT_LOOKS.length)] : look, v.i, v.j, 'vendor', ferum || demon ? null : weapon);
      if (dv && !ferum && !demon) this.dotArt(w, `sprite-vendor-${dv}` as PortraitSlot); // 48차: 관리자가 올린 장사꾼 도트 (서 있을 때)
      w.vend = v.kind; w.dir = 'sw'; w.wait = 1e9; w.speed = 0; w.maxHp = w.hp = 400;
      if (ferum) w.vendMut = 'kaldrek'; else if (demon) w.vendMut = 'dvend'; // 99차: 재정국 광산 관리 · 관유 매점의 악마 직원 (인간 상인의 형기 이야기는 하지 않는다)
      if (ferum) {
        // 34차 칼드렉 → 43차: 팔 넷 · 뿔 · 망치와 집게를 모두 몸에 함께 구운 전용 3D 몸 (서 있으면 가끔 망치질)
        w.size = 1.12; w.maxHp = w.hp = 99999;
        w.ferum = { arms: [] };
      } else if (v.kind === 'succubus') this.dressSuccubus(w, h.floor);
      else if (hasVendorGear(v.kind) && !demon) { const under = new Sprite(), over = new Sprite(); this.objects.addChild(under, over); w.pack = { under, over, vend: v.kind }; } // 31차: 장사마다 알아볼 차림
      this.walkers.push(w);
    }
    // 환생하려고 들판으로 나가 괴물과 싸우는 영혼들 (1층 6 · 2층 4 · 3층 3): 다치면 마을로 돌아와 쉰다
    const nF = h.floor === 1 ? 6 : h.floor === 2 ? 4 : 3;
    for (let k = 0; k < nF; k++) {
      const look = soulLook();
      look.outfit = 'casual';
      // 80차: 가끔 갑옷을 갖춰 입은 고수(넷에 하나) · 활이나 총을 쓰는 영혼(여섯에 하나)
      const roll = Math.random(), ace = roll < 0.25, shooter = !ace && roll < 0.42;
      const weapon = shooter ? (Math.random() < 0.55 ? 'bow' : 'pistol') : ace ? (['sword', 'arming', 'saber', 'spear'] as const)[R(4)] : (['bat', 'pipe', 'hammer', 'knife', 'sword', 'hatchet', 'shovel'] as const)[R(7)];
      const g = this.villageGate(k);
      const kit = ace ? [(['platecoat', 'hauberk'] as const)[R(2)] + (['#5a5e66', '#3a3e46', '#6a5a48'] as const)[R(3)], (['greathelm', 'hornhelm', 'helmet'] as const)[R(3)], 'gloves', 'shinguard', 'boots'] : Math.random() < 0.5 ? ['vest'] : ['jacket'];
      const w = this.makeWalker(look, g[0], g[1], 'fighter', weapon, kit);
      w.maxHp = w.hp = Math.round((900 + h.floor * 250) * (ace ? 1.8 : shooter ? 0.85 : 1));
      w.speed = ace ? 0.95 : 1.05;
      if (ace) w.ace = true;
      if (shooter) w.shooter = true;
      w.home = [h.rest.i, h.rest.j];
      w.wait = Math.random() * 4;
      this.walkers.push(w);
    }
    if (h.floor === 8) { // 83차 8층 무에타이 영혼: 검은 사냥숲의 괴물과 맨몸으로 싸운다 (발차기 · 와이크루)
      const g = this.villageGate(1);
      const w = this.makeWalker(MUAYF_LOOK, g[0], g[1], 'fighter');
      w.muay = 'f'; w.maxHp = w.hp = Math.round((900 + h.floor * 250) * 2.2); w.speed = 1.2;
      w.home = [h.rest.i, h.rest.j]; w.wait = 1 + Math.random() * 2;
      w.baseTint = 0xd6e4ff; w.sprite.alpha = 0.92;
      this.walkers.push(w);
    }
  }
  /** 마을 문 바깥 한 칸 (k번째 문) */
  private villageGate(k: number): [number, number] {
    const r = this.zone.hell!.rest, R2 = r.r + 2;
    const g: [number, number][] = [[r.i, r.j - R2], [r.i - R2, r.j], [r.i + R2, r.j], [r.i, r.j + R2]];
    const [i, j] = g[k % 4];
    return randomWalkTileNear(this.zone, i, j, 2, ['walk', 'lot', 'park', 'soi', 'cross']) ?? [r.i, r.j];
  }
  /** 싸우는 영혼: 마을 둘레 들판을 돌다 괴물을 보면 덤빈다. 체력이 3할 아래면 마을로 돌아가 다 찰 때까지 쉰다 */
  private thinkFighter(w: Walker, moving: boolean, dt: number) {
    const h = this.zone.hell!;
    const home = this.inRest(w.x, w.y);
    if (home && w.hp < w.maxHp) w.hp = Math.min(w.maxHp, w.hp + w.maxHp * 0.12 * dt);
    if (w.hp < w.maxHp * 0.3 && !home) {
      w.target = null;
      if (!moving) { const path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), h.rest.i, h.rest.j); if (path) w.path = path; }
      return;
    }
    if (home && w.hp < w.maxHp * 0.95) { w.target = null; return; }
    if (w.target) return;
    if (Math.random() < dt * 3) {
      let best: Walker | null = null, bd = 7;
      for (const m of this.walkers) {
        if (!m.mdef || m.mdef.boss || m.fb || m.down > 0) continue;
        const d = Math.hypot(m.x - w.x, m.y - w.y);
        if (d < bd) { bd = d; best = m; }
      }
      if (best) { w.target = best; w.repathT = 0; if (!best.target || best.target === w) { best.target = w; best.firstBy ??= best; } if (Math.random() < (w.muay ? 0.45 : 0.3)) { const fs = w.muay ? t().muayFShout : t().fighterShout; this.bubble(w, fs[Math.floor(Math.random() * fs.length)]); } return; } // 83차 무에타이 영혼
    }
    if (moving) return;
    w.wait -= dt;
    if (w.wait > 0) return;
    w.wait = 3 + Math.random() * 6;
    const sp = h.spawns[Math.floor(Math.random() * h.spawns.length)];
    if (!sp || Math.hypot(sp[0] - h.rest.i, sp[1] - h.rest.j) > h.rest.r + 22) return;
    const path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), sp[0], sp[1]);
    if (path) w.path = path.slice(0, 40);
  }
  /** 43차 마리오네트: 남은 초 (없으면 0) */
  get marionetteLeft(): number {
    const m = this.walkers.find((x) => x.kind === 'marionette' && x.down <= 0 && !x.petKey);
    return m?.marion ? Math.max(0, m.marion.left) : 0;
  }
  /** 43차 마리의 마리오네트를 부른다: 위에서 실이 내려와 곁에 선다 — 지옥 들판에서만, 한 번에 하나 */
  /** 45차 지옥 정벌: 노을이 곁에서 함께 싸운다 (마리오네트와 같은 틀 — 내가 노리는 괴물부터, 할 일이 없으면 내 곁) */
  summonNoeul(hp: number, dmg: [number, number], hpNow = hp) {
    if (!this.zone.hell || this.walkers.some((x) => x.noeulAlly)) return;
    const p = this.player;
    const spot = randomWalkTileNear(this.zone, Math.floor(p.x), Math.floor(p.y), 2, ['walk', 'lot', 'park', 'soi', 'cross']) ?? [Math.floor(p.x), Math.floor(p.y)];
    const w = this.makeWalker(NOEUL_LOOK, spot[0], spot[1], 'marionette', 'sword');
    w.noeulAlly = true;
    w.maxHp = hp; w.hp = Math.max(1, Math.min(hp, hpNow));
    w.speed = 1.3;
    w.home = [spot[0], spot[1]];
    w.marion = { left: 1e9, dmg };
    w.dir = p.dir;
    this.walkers.push(w);
    this.giveWings(w, 0xf8f8fc); // 46차 컨셉 그림: 새하얀 깃털 날개
    const hi = t().crusadeHi;
    this.bubble(w, hi[Math.floor(Math.random() * hi.length)]);
  }
  /** 45차: 정벌 중에는 쉬어도 체력이 차지 않는다 (만피로 가서 다 닳으면 끝) */
  /** 47차 무게: 걷는 빠르기 · 회복 배수 · 기어감 */
  private load = { speed: 1, regen: 1, crawl: false };
  setLoad(speed: number, regen: number, crawl: boolean) { this.load = { speed, regen, crawl }; }
  private noRegen = false;
  setNoRegen(v: boolean) { this.noRegen = v; }
  // ───────── 61차 후속: 지옥 정벌의 규칙 ─────────
  /** 정벌 중: guardsAt(이 시각이 지나면 경비병이 적대) · hostile · out(노을이 돌아가는 중) · clash(염소대왕 · 사도와의 맞닥뜨림) */
  private crusade: { guardsAt: number; hostile: boolean; out: boolean; clash: { foe: Walker; t: number; why: 'gk' | 'apostle' } | null } | null = null;
  setCrusade(guardsAt: number | null) { this.crusade = guardsAt === null ? null : { guardsAt, hostile: Date.now() >= guardsAt, out: false, clash: null }; }
  /** 노을이 나를 데리고 천국으로 (한 번만) */
  private noeulRetreat(why: 'hurt' | 'gk' | 'apostle') {
    const cr = this.crusade;
    if (!cr || cr.out) return;
    cr.out = true;
    const n = this.walkers.find((x) => x.noeulAlly);
    const L = t();
    if (n) { n.target = null; n.path = []; const ln = why === 'hurt' ? L.crusadeNoeulRetreat : why === 'gk' ? L.crusadeGkLose : L.crusadeApostleLose; this.bubble(n, ln[Math.floor(Math.random() * ln.length)]); }
    this.player.target = null;
    setTimeout(() => { if (!this.root.destroyed) this.hooks.crusadeForced?.(why); }, 1600);
  }
  /** 매 장면: 10분이 지나면 경비병 적대 · 염소대왕(거니는) · 사도 오르멧이 가까이 오면 노을이 맞선다(지고 돌아간다) */
  private updateCrusade(dt: number) {
    const cr = this.crusade;
    if (!cr || cr.out || this.dead) return;
    const L = t(), p = this.player;
    if (!cr.hostile && Date.now() >= cr.guardsAt) {
      cr.hostile = true;
      this.hooks.notice(L.crusadeGuardsTurn);
      const n = this.walkers.find((x) => x.noeulAlly);
      if (n) this.bubble(n, L.crusadeGuardsNoeul[Math.floor(Math.random() * L.crusadeGuardsNoeul.length)]);
    }
    const n = this.walkers.find((x) => x.noeulAlly && x.down <= 0);
    if (!n) return;
    if (!cr.clash) {
      const foe = this.walkers.find((w) => (w.kind === 'gkwalk' || w.kind === 'goatking' || w.kind === 'oremet') && w.down <= 0 && w.sprite.visible && Math.hypot(w.x - p.x, w.y - p.y) < 7);
      if (!foe) return;
      const why = foe.kind === 'oremet' ? 'apostle' : 'gk';
      cr.clash = { foe, t: 0, why };
      n.target = null; n.path = [];
      const ln = why === 'gk' ? L.crusadeGkMeet : L.crusadeApostleMeet;
      this.bubble(n, ln[Math.floor(Math.random() * ln.length)]);
      this.hooks.notice(why === 'gk' ? L.crusadeGkNotice : L.crusadeApostleNotice);
      return;
    }
    const c = cr.clash, f = c.foe;
    c.t += dt;
    if (f.sprite.destroyed) { cr.clash = null; return; }
    // 노을이 칼을 뽑고 덤빈다 → 몇 번 엇갈린다 → 크게 맞고 밀려난다
    const d = Math.hypot(f.x - n.x, f.y - n.y);
    n.dir = dirFromTile(f.x - n.x, f.y - n.y, n.dir);
    if (d > 1.6 && c.t < 2.4) this.stepToward(n, f, Math.min(d - 1.4, dt * 4));
    if (c.t > 0.8 && c.t < 2.6 && !n.act) { n.act = { anim: n.cs?.attack ?? 'swing', t: 0 }; sfx.swing('blade', this.spotOf(n)); if (Math.random() < 0.5) sfx.impact('blade', this.spotOf(f), false, 'metal', 0.8, 1.4); }
    if (c.t > 2.6 && !n.flashT) {
      n.flashT = 0.12; n.hp = Math.max(1, Math.round(n.maxHp * 0.08));
      const dx = n.x - f.x, dy = n.y - f.y, L2 = Math.hypot(dx, dy) || 1;
      n.kb = { dx: (dx / L2) * 1.6, dy: (dy / L2) * 1.6, t: 0.3 };
      sfx.impact('blunt', this.spotOf(n), true, 'flesh', 1, 1.6);
      this.shakeT = Math.max(this.shakeT, 0.35); this.shakeA = Math.max(this.shakeA, 6);
      f.dir = dirFromTile(n.x - f.x, n.y - f.y, f.dir);
      if (!f.act) f.act = { anim: f.cs?.attack ?? 'swing', t: 0 };
    }
    if (c.t > 3.2) this.noeulRetreat(c.why);
  }
  summonMarionette(hp: number, dmg: [number, number], cols: Record<number, string>, secs: number, kind = 0): boolean {
    if (!this.zone.hell || this.zone.interior || this.dead) return false;
    if (this.walkers.some((x) => x.kind === 'marionette' && x.down <= 0 && !x.petKey)) return false;
    const p = this.player;
    const spot = randomWalkTileNear(this.zone, Math.floor(p.x), Math.floor(p.y), 2, ['walk', 'lot', 'park', 'soi', 'cross']) ?? [Math.floor(p.x), Math.floor(p.y)];
    const look: Look = { sex: 'm', build: 1, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'puppet' as Look['outfit'], cols: { 1: cols[13] ?? '#b88a5a', 5: '#1a1410', 6: '#e0b437', ...cols } };
    const w = this.makeWalker(look, spot[0], spot[1], 'marionette', 'saber');
    w.maxHp = w.hp = hp;
    w.speed = 1.2;
    w.size = 0.94;
    w.home = [spot[0], spot[1]];
    w.marion = { left: secs, dmg, kind, skillT: 3 };
    w.dir = p.dir;
    w.riseT = 0.5;
    this.walkers.push(w);
    this.shakeT = Math.max(this.shakeT, 0.18); this.shakeA = Math.max(this.shakeA, 3);
    this.burst(w.x, w.y, 0xf2eee6, 16);
    sfx.chime();
    const hi = t().marionetteHi;
    this.bubble(w, hi[Math.floor(Math.random() * hi.length)]);
    return true;
  }
  /** 마리오네트: 내가 노리는 괴물부터, 없으면 내 곁 7칸 안 가장 가까운 괴물 (층주·필드 보스도). 할 일이 없으면 내 뒤를 따른다 */
  private thinkMarionette(w: Walker, moving: boolean, dt: number) {
    const m = w.marion!;
    const p = this.player;
    m.left -= dt;
    const L = t();
    if (w.petKey && (m.left <= 0 || !this.zone.hell)) { // 60차: 길들인 시간이 다 되면 짐승은 제 길로 돌아간다 (싸우지 않고 사라진다)
      const nm = w.petName ?? '';
      this.burst(w.x, w.y, 0x3a3a30, 12);
      this.removeWalker(w);
      this.hooks.petGone('time');
      this.hooks.notice(L.petLeft.replace('{m}', nm));
      return;
    }
    if (w.petKey && this.dead) { w.target = null; w.path = []; return; }
    if (m.left <= 0 || !this.zone.hell || this.dead) {
      // 시간이 다 되면 실이 툭 끊긴다
      w.target = null; w.path = [];
      w.act = { anim: 'fall', t: 0 };
      w.down = 1.4;
      m.left = 0;
      this.hooks.notice(L.marionetteGone);
      return;
    }
    if (m.left < 15 && (m.said ?? 0) < 1) { m.said = 1; const lo = w.petKey ? L.petLow : L.marionetteLow; this.bubble(w, lo[Math.floor(Math.random() * lo.length)]); }
    if (m.kind) this.marionSkill(w, m, dt); // 54차 고유 기술
    if (w.noeulAlly) this.noeulCombo(w, dt); // 54차 노을의 연계
    const dp = Math.hypot(p.x - w.x, p.y - w.y);
    if (dp > 22) { const to = randomWalkTileNear(this.zone, Math.floor(p.x), Math.floor(p.y), 2, ['walk', 'lot', 'park', 'soi', 'cross']); if (to) { w.x = to[0] + 0.5; w.y = to[1] + 0.5; w.path = []; w.target = null; } return; }
    if (w.target && (w.target.down > 0 || w.target.sprite.destroyed || Math.hypot(w.target.x - p.x, w.target.y - p.y) > 11)) w.target = null;
    const mine = p.target && (p.target.mdef || p.target.fb) && p.target.down <= 0 ? p.target : null;
    if (mine && w.target !== mine) { w.target = mine; w.repathT = 0; return; }
    if (w.target) return;
    if (Math.random() < dt * 4) {
      let best: Walker | null = null, bd = 7;
      for (const o of this.walkers) {
        if (!(o.mdef || o.fb) || o.down > 0 || o.asleep) continue;
        const d = Math.hypot(o.x - p.x, o.y - p.y);
        if (d < bd) { bd = d; best = o; }
      }
      if (best) { w.target = best; w.repathT = 0; if (!best.target) best.target = w; const go = w.noeulAlly ? L.crusadeAtk : w.petKey ? L.petGo : L.marionetteGo; if (Math.random() < 0.25) this.bubble(w, go[Math.floor(Math.random() * go.length)]); return; }
    }
    if (dp > 2.6 && !moving) {
      const to = randomWalkTileNear(this.zone, Math.floor(p.x), Math.floor(p.y), 1, ['walk', 'lot', 'park', 'soi', 'cross']);
      const path = to ? findPath(this.zone, Math.floor(w.x), Math.floor(w.y), to[0], to[1]) : null;
      if (path) w.path = path.slice(0, 30);
    }
    if (!moving && dp < 3) w.dir = p.dir;
  }
  /** 54차 도장 관장과 맨손 대련 */
  startSpar(hp: number, dmg: [number, number]): boolean {
    const c = this.walkers.find((w) => w.kind === 'clerk' && w.down <= 0);
    if (!c || this.dead) return false;
    c.spar = { dmg, home: [c.x, c.y], hp0: c.maxHp };
    c.maxHp = c.hp = hp; c.speed = 1.15; c.target = this.player; c.firstBy = c; c.atkT = 1.2; c.path = [];
    this.player.target = c;
    const L = t(); this.bubble(c, L.sparStart[Math.floor(Math.random() * L.sparStart.length)]);
    return true;
  }
  /**
   * 59차 6층 거울 속 인간과 결투 — 80차: 거울 앞에서만. 지금 내 모습 · 무기 · 갑옷을 그대로 입고 거울에서 걸어 나오고,
   * 힘도 나와 똑같다: 최대 체력 · 한 대의 피해(무기 공격력 × 3 + 스탯 · 양손 1.35) · 공격 간격(강화 공속) · 닿는 거리 · 치명 · 피해 감소,
   * 가방의 회복 물약도 같은 수만큼 들고 나와 체력이 절반 아래로 떨어지면 마신다. 둘 다 반드시 맞힌다 (회피는 서로 같아 지운다)
   * 'far' = 거울에서 너무 멀다
   */
  /** 80차: 거울 앞(6.5칸)에서 멀리 있나 */
  reflFar(): boolean {
    const c = this.walkers.find((w) => w.kind === 'reflection');
    return !!c && Math.hypot(this.player.x - c.home[0], this.player.y - c.home[1]) > 6.5;
  }
  startReflDuel(): boolean | 'far' {
    const c = this.walkers.find((w) => w.kind === 'reflection' && w.down <= 0);
    if (!c || this.dead) return false;
    const p = this.player, g = this.gear;
    if (Math.hypot(p.x - c.home[0], p.y - c.home[1]) > 6.5) return 'far';
    if (c.reflBack) { c.reflBack = false; c.path = []; c.x = c.home[0] + 0.5; c.y = c.home[1] + 0.5; }
    this.dress(c, p.look, g.weapon, g.armor);
    const ranged = g.ranged && !g.dry, two = !ranged && TWO.has(g.weapon ?? '');
    const per = g.atk * 3 + statDamage(this.stats, ranged), mul = (two ? 1.35 : 1) * enhDmgMul(g.wenh ?? 0); // 101차: 거울 속 나도 강화 배수만큼
    c.spar = {
      dmg: [Math.max(1, Math.round((4 + per) * mul)), Math.max(2, Math.round((8 + per) * mul))], home: [c.home[0] + 0.5, c.home[1] + 0.5], hp0: 99999, refl: true,
      rate: ATK_INTERVAL * (two ? 1.6 : 1) * (ranged ? g.rate ?? 1 : 1) * (g.haste ?? 1), reach: ranged ? undefined : g.reach, ranged,
      crit: critChance(this.stats.fai, this.stats.agi), dr: g.dr ?? 0, pots: (this.hooks.reflPotions?.() ?? []).map(([k, h, n]) => [k, h, n] as [string, number, number]), potT: 0,
    };
    c.maxHp = c.hp = p.maxHp; c.speed = p.speed || 1; c.target = p; c.firstBy = c; c.atkT = 0.8; c.path = []; c.wait = 0;
    c.sprite.alpha = 1;
    this.burst(c.x, c.y, 0xc8d8ff, 16);
    p.target = c;
    this.shakeT = Math.max(this.shakeT, 0.3); this.shakeA = Math.max(this.shakeA, 4);
    return true;
  }
  private checkSpar(w: Walker, dt = 0) {
    const p = this.player, sp = w.spar!;
    const lose = this.dead || p.hp <= p.maxHp * 0.3, win = w.hp <= w.maxHp * 0.3;
    if (!lose && !win) {
      if (!w.target) w.target = p;
      // 80차: 거울 속 인간도 내가 가진 만큼 물약을 마신다 (절반 아래로 떨어지면 · 1.2초에 한 병)
      if (sp.refl && sp.pots?.length && (sp.potT = (sp.potT ?? 0) - dt) <= 0 && w.hp < w.maxHp * 0.5 && w.down <= 0) {
        const need = w.maxHp - w.hp, left = sp.pots.filter((q) => q[2] > 0).sort((a, b) => a[1] - b[1]);
        const q = left.find((x) => x[1] >= need * 0.6) ?? left[left.length - 1];
        if (q) {
          q[2]--; sp.potT = 1.2;
          const add = Math.min(need, q[1]); w.hp += add;
          this.float(w, `+${Math.round(add)}`, '#8affa0');
        }
      }
      return;
    }
    w.target = null; w.path = []; p.target = null; w.act = null;
    const L = t();
    if (sp.refl) { // 59차 · 80차: 순간이동하지 않고 걸어서 거울로 돌아간다 (내 힘을 흉내 내던 것도 내려놓는다)
      w.spar = undefined; w.maxHp = w.hp = sp.hp0; w.speed = 0.9; w.wait = 0; w.reflBack = true; w.sprite.alpha = 0.92;
      const path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), Math.floor(sp.home[0]), Math.floor(sp.home[1]));
      w.path = path ?? [];
      const ln = win && !lose ? L.reflWin : L.reflLose; this.bubble(w, ln[Math.floor(Math.random() * ln.length)]); this.hooks.reflEnd(win && !lose); return;
    }
    w.x = sp.home[0]; w.y = sp.home[1]; w.maxHp = w.hp = sp.hp0; w.spar = undefined; w.speed = 0;
    this.bubble(w, (win && !lose ? L.sparLoseMaster : L.sparWinMaster)[Math.floor(Math.random() * 3)]);
    this.hooks.sparEnd?.(win && !lose);
  }
  /** 54차 5층 층주 마르시온: 체력에 따라 가면을 바꿔 쓴다 — 웃는 가면(빠른 찌르기 · 등 뒤로 순간이동) → 우는 가면(무거운 일격 · 눈물 실 고리) → 빈 가면(실로 끌어당기기 · 인형 부르기) */
  private marcionMasks(w: Walker, dt: number) {
    const L = t(), one = (a: string[]) => a[Math.floor(Math.random() * a.length)];
    const r = w.hp / w.maxHp, ph = r > 0.66 ? 1 : r > 0.33 ? 2 : 3;
    if (w.maskPhase !== ph) {
      w.maskPhase = ph; w.maskT = 3;
      this.bubble(w, one([L.maskSmile, L.maskWeep, L.maskBlank][ph - 1]));
      this.burst(w.x, w.y, [0xf2eee6, 0x9ab8ff, 0xd8483a][ph - 1], 18);
      w.baseTint = [0xffffff, 0xc8d4ff, 0xffb0a8][ph - 1];
      this.shakeT = Math.max(this.shakeT, 0.25); this.shakeA = Math.max(this.shakeA, 4);
      if (ph > 1) this.hooks.notice(L.maskNotice[ph - 2]);
      return;
    }
    w.maskT = (w.maskT ?? 0) - dt;
    if (w.maskT > 0) return;
    const p = this.player, tg = w.target!;
    if (ph === 1) { // 등 뒤로
      w.maskT = 7;
      if (tg.isPlayer) { const DV: Record<string, [number, number]> = { se: [1, 0], sw: [0, 1], ne: [0, -1], nw: [-1, 0], s: [0.71, 0.71], n: [-0.71, -0.71], e: [0.71, -0.71], w: [-0.71, 0.71] }, v = DV[p.dir] ?? [1, 0]; const back = this.reachableSpot(p.x - v[0] * 1.2, p.y - v[1] * 1.2, 0, 0); this.burst(w.x, w.y, 0xf2eee6, 10); w.x = back[0]; w.y = back[1]; w.path = []; w.atkT = 0.15; this.bubble(w, one(L.maskBlink)); }
    } else if (ph === 2) { // 눈물 실 고리: 0.9초 예고 뒤 둘레 2.6칸
      w.maskT = 9;
      const [x, y] = iso(w.x, w.y), ring = new Graphics(); ring.position.set(x, y); ring.zIndex = w.x + w.y - 0.4; this.objects.addChild(ring);
      let tt = 0; const cx = w.x, cy = w.y;
      const tick = () => { if (ring.destroyed) return; tt += 1 / 60; const k = Math.min(1, tt / 0.9); ring.clear().ellipse(0, 0, 2.6 * 32 * k, 2.6 * 16 * k).stroke({ color: 0x9ab8ff, width: 2, alpha: 0.9 }).ellipse(0, 0, 2.6 * 32, 2.6 * 16).fill({ color: 0x6a8aff, alpha: 0.08 + 0.1 * k }); if (tt < 0.9) requestAnimationFrame(tick); else { ring.destroy(); if (!this.dead && Math.hypot(p.x - cx, p.y - cy) < 2.6 && w.down <= 0) this.hit(w, p, Math.round(rand(w.mdef!.dmg[0], w.mdef!.dmg[1]) * 1.3), false, 'blade'); } };
      requestAnimationFrame(tick); this.bubble(w, one(L.maskTears));
    } else { // 실로 끌어당기고 인형 하나
      w.maskT = 8;
      if (tg.isPlayer) { const d = Math.hypot(w.x - p.x, w.y - p.y); if (d > 1.6) { const to = this.reachableSpot(p.x + (w.x - p.x) / d * Math.min(2.2, d - 1.2), p.y + (w.y - p.y) / d * Math.min(2.2, d - 1.2), 0, 0); p.x = to[0]; p.y = to[1]; p.path = []; } }
      this.bubble(w, one(L.maskPull));
      if ((w.maskSummons ?? 0) < 4) { const defs = floorDef(this.zone.hell?.floor ?? 5).monsters; const spot = randomWalkTileNear(this.zone, Math.floor(w.x), Math.floor(w.y), 2, ['lot', 'walk', 'soi', 'park']); if (spot && defs.length) { const k = this.makeMonster(MONSTERS[defs[0]], spot[0], spot[1]); k.kid = true; k.summoned = true; k.elite = false; k.target = p; k.firstBy = k; this.walkers.push(k); w.maskSummons = (w.maskSummons ?? 0) + 1; } }
    }
  }
  /** 54차 지옥 정벌: 층주 · 필드 보스 앞에서 내가 친 직후 노을이 이어 벤다 (은빛 십자 베기 · 비틀거림) — 그리고 '지금!' 하면 내 다음 한 대가 1.5배 */
  private lastMyHit: { to: Walker; at: number } | null = null;
  private comboUntil = 0;
  private noeulComboT = 6;
  private noeulCombo(w: Walker, dt: number) {
    this.noeulComboT -= dt;
    const tg = w.target, mh = this.lastMyHit;
    if (this.noeulComboT > 0 || !tg || tg.down > 0 || !(tg.mdef?.boss || tg.fb) || !mh || mh.to !== tg || this.time - mh.at > 1.6) return;
    if (Math.hypot(tg.x - w.x, tg.y - w.y) > 2.4) return;
    this.noeulComboT = 12;
    const L = t(), one = (a: string[]) => a[Math.floor(Math.random() * a.length)];
    this.bubble(w, one(L.noeulCombo));
    w.act = { anim: 'swing', t: 0 };
    this.hit(w, tg, Math.round(rand(w.marion!.dmg[0], w.marion!.dmg[1]) * 2.2), true, 'blade');
    tg.slowT = Math.max(tg.slowT ?? 0, 2);
    const [x, y] = iso(tg.x, tg.y), fx = new Graphics(); fx.position.set(x, y - 40); fx.zIndex = tg.x + tg.y + 0.8; this.objects.addChild(fx);
    let tt = 0; const tick = () => { if (fx.destroyed) return; tt += 1 / 60; const a = Math.max(0, 1 - tt * 2.5), r = 30 + tt * 40; fx.clear().moveTo(-r, -r * 0.6).lineTo(r, r * 0.6).moveTo(r, -r * 0.6).lineTo(-r, r * 0.6).stroke({ color: 0xe8eef8, width: 4, alpha: a }); if (tt < 0.4) requestAnimationFrame(tick); else fx.destroy(); };
    requestAnimationFrame(tick);
    this.comboUntil = this.time + 2.2;
    setTimeout(() => { if (!this.objects.destroyed && this.comboUntil > this.time) this.bubble(w, one(L.noeulNow)); }, 650);
  }
  /** 54차 마리오네트 고유 기술: 병정은 멀리서 돌격해 찌르고(느려진다), 무희는 둘레를 회전 베기, 기사는 방패를 들어 괴물을 제게 끌어온다 (막기는 hit에서) */
  private marionSkill(w: Walker, m: NonNullable<Walker['marion']>, dt: number) {
    m.skillT = (m.skillT ?? 0) - dt;
    if (m.skillT > 0 || w.down > 0) return;
    const L = t(), one = (a: string[]) => a[Math.floor(Math.random() * a.length)];
    const foes = this.walkers.filter((o) => (o.mdef || o.fb) && o.down <= 0 && !o.asleep);
    const dm = () => rand(m.dmg[0], m.dmg[1]);
    if (m.kind === 2) {
      const near = foes.filter((o) => Math.hypot(o.x - w.x, o.y - w.y) < 1.9);
      if (!near.length) return;
      m.skillT = 7; w.act = { anim: 'swing', t: 0 }; this.bubble(w, one(L.marionSpin));
      for (const o of near) this.hit(w, o, Math.round(dm() * 0.9), false, 'blade');
      const [x, y] = iso(w.x, w.y), ring = new Graphics(); ring.position.set(x, y - 20); ring.zIndex = w.x + w.y + 0.7; this.objects.addChild(ring);
      let tt = 0; const tick = () => { if (ring.destroyed) return; tt += 1 / 60; ring.clear().ellipse(0, 0, 18 + tt * 70, (18 + tt * 70) * 0.45).stroke({ color: 0xf2eee6, width: 3, alpha: Math.max(0, 1 - tt * 2.6) }).ellipse(0, 0, 12 + tt * 60, (12 + tt * 60) * 0.45).stroke({ color: 0xd8483a, width: 2, alpha: Math.max(0, 0.8 - tt * 2.6) }); if (tt < 0.4) requestAnimationFrame(tick); else ring.destroy(); };
      requestAnimationFrame(tick);
    } else if (m.kind === 1) {
      const tg = w.target && w.target.down <= 0 ? w.target : null;
      const d = tg ? Math.hypot(tg.x - w.x, tg.y - w.y) : 0;
      if (!tg || d < 1.8 || d > 6.5) return;
      m.skillT = 8; this.bubble(w, one(L.marionCharge));
      const ux = (tg.x - w.x) / d, uy = (tg.y - w.y) / d;
      this.burst(w.x, w.y, 0xb88a5a, 8);
      w.x = tg.x - ux * 0.9; w.y = tg.y - uy * 0.9; w.path = []; w.act = { anim: 'swing', t: 0 };
      this.hit(w, tg, Math.round(dm() * 1.6), true, 'blade');
      tg.slowT = Math.max(tg.slowT ?? 0, 1.8);
    } else if (m.kind === 3) {
      const p = this.player;
      const onMe = foes.filter((o) => o.target === p && Math.hypot(o.x - w.x, o.y - w.y) < 5.5);
      if (!onMe.length) return;
      m.skillT = 10; this.bubble(w, one(L.marionTaunt));
      for (const o of onMe) { o.target = w; o.repathT = 0; }
      this.burst(w.x, w.y, 0xc8ccd4, 12);
    }
  }
  private reviveFighter(w: Walker) {
    const [i, j] = this.villageGate(Math.floor(Math.random() * 4));
    w.x = i + 0.5; w.y = j + 0.5; w.path = []; w.target = null; w.hp = w.maxHp; w.act = null; w.pend = null;
  }
  /** 구르마가 배불러 드러눕는다: 이번에는 싸우지 않고 여울을 막지 않는다 */
  gurmaSleep(w?: Walker, napMs = 180_000) {
    const g = w ?? this.walkers.find((x) => x.mdef?.key === 'gurma');
    if (!g) return;
    g.asleep = true; g.target = null; g.path = []; g.beg = false;
    g.napEnd = this.time + napMs / 1000; // 94차: 잠깐 잔다 — 깨면 다시 굶주려 여울을 막는다
    g.act = { anim: 'fall', t: 0 };
    g.down = 0;
    this.bubble(g, t().gurmaFull);
    this.bossDown = true;
    this.drawFeatures();
  }

  // ───────── 떨어진 물건 (지옥 괴물이 드물게) ─────────
  private loots: { x: number; y: number; key: string; sprite: Container; life: number; npcAt?: number; npcBy?: Walker; n?: number; discard?: boolean; claimer?: Walker; hold?: boolean; gone?: boolean; death?: boolean; sid?: number; taking?: boolean; past?: boolean; pid?: number; owner?: string; until?: number; tag?: Text; takeT?: number; srv?: boolean }[] = [];
  dropLoot(x: number, y: number, key: string, life = 180) {
    const it = ITEMS.find((q) => q.key === key);
    if (!it) return;
    // 26차: 걸어갈 수 없는 칸(건물 벽·울타리)에 떨어지면 주울 수 없다 — 가장 가까운 바닥으로
    [x, y] = this.reachableSpot(x, y, 0.25, 0.2); // 35차: 닿지 않는 바닥(숲·늪 건너편)도 피한다
    const box = new Container();
    const feather = key === 'ujufeather'; // 107차 우주새 깃털: 보랏빛 넓은 빛 · 바닥에 오래 남는다
    if (feather) life = Math.max(life, 1800);
    const glow = new Graphics().ellipse(0, 0, feather ? 14 : 9, feather ? 6 : 4).fill({ color: feather ? 0x9a86ff : 0xffd27a, alpha: feather ? 0.5 : 0.35 });
    const icc = iconFor(it);
    const ic = new Sprite(Texture.from(icc));
    ic.texture.source.scaleMode = icc.dataset.hd ? 'linear' : 'nearest'; // 45차 후속: 고급 무기 그림(96칸)은 부드럽게 줄인다
    ic.anchor.set(0.5, 0.85); ic.scale.set(0.55 * 32 / icc.width);
    box.addChild(glow, ic);
    const cx = x + 0.25, cy = y + 0.2;
    const [sx, sy] = iso(cx, cy);
    box.position.set(sx, sy);
    box.zIndex = cx + cy - 0.35;
    this.objects.addChild(box);
    this.loots.push({ x: cx, y: cy, key, sprite: box, life });
  }
  /** 44차: 가방에서 버린 물건은 발치에 떨어져 보인다. 아무도 안 주우면 2~3분 뒤 둘레의 누군가(행인 · 영혼 · 불량배)가 와서 주워 간다 */
  dropDiscard(key: string, n: number) {
    const p = this.player;
    const before = this.loots.length;
    this.dropLoot(p.x + 0.6, p.y + 0.3, key, 140 + Math.random() * 60);
    const l = this.loots[before];
    if (!l) return;
    l.n = n; l.discard = true; l.hold = true;
    if (n > 1) { const tag = new Text({ text: `×${n}`, style: { fontFamily: 'sans-serif', fontSize: 9, fill: 0xffffff, stroke: { color: 0x000000, width: 3 }, fontWeight: '700' } }); tag.anchor.set(0, 1); tag.position.set(5, -2); l.sprite.addChild(tag); }
  }
  /** 주워 가러 온 이: 물건에 닿으면 집어 들고 한마디 */
  private thinkClaim(w: Walker, moving: boolean): boolean {
    const l = this.loots.find((x) => x.claimer === w);
    if (!l) { w.claimT = undefined; return false; }
    if (w.down > 0 || w.target) { l.claimer = undefined; w.claimT = undefined; return false; }
    if (Math.hypot(l.x - w.x, l.y - w.y) < 1) {
      l.sprite.destroy({ children: true }); this.loots.splice(this.loots.indexOf(l), 1);
      w.path = []; w.claimT = undefined; w.act = { anim: 'hit', t: 0 };
      const c = w.dumpAngel ? t().dumpSigh : t().lootClaimed; this.bubble(w, c[Math.floor(Math.random() * c.length)]);
      if (w.dumpAngel && w.home) { const path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), w.home[0], w.home[1]); if (path) w.path = path; } // 53차: 한숨 쉬며 주워 들고 제자리로
      return true;
    }
    if (!moving) { const path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), Math.floor(l.x), Math.floor(l.y)); if (path) w.path = path; else { l.claimer = undefined; w.claimT = undefined; return false; } }
    return true;
  }
  /** 쓰러진 자리에 들고 있던 노전과 물건을 떨어뜨린다 (오래 남는다) */
  dropOnDeath(notes: number, item: string | null, qty = 1) {
    const p = this.player;
    if (notes > 0) { this.dropCoin(p.x, p.y, notes, false, true); const c = this.coins[this.coins.length - 1]; c.life = 600; c.claimed = false; void this.hooks.dropShare?.(c.x, c.y, 'notes', 'notes', notes, 600).then((id) => { if (id) c.sid = id; }); } // 54차: 같은 구역 누구든 줍게
    if (item) { const n0 = this.loots.length; this.dropLoot(p.x + 0.5, p.y + 0.2, item, 600); const l = this.loots[n0]; if (l) { l.death = true; if (qty > 1) l.n = qty; void this.hooks.dropShare?.(l.x, l.y, 'item', item, qty, 600).then((id) => { if (id) l.sid = id; }); } else this.hooks.lostItem(item, qty); }
  }
  private updateLoot(dt: number) {
    const p = this.player;
    for (let k = this.loots.length - 1; k >= 0; k--) {
      const l = this.loots[k];
      l.life -= dt;
      l.sprite.children[1].y = Math.sin(this.time * 3 + k) * 1.5;
      const dp = Math.hypot(l.x - p.x, l.y - p.y);
      if (l.hold && dp > 1.6) l.hold = false; // 44차: 방금 버린 물건은 한 번 멀어졌다 와야 다시 줍는다
      const close = !this.dead && !l.hold && dp < 1.0;
      if (l.pid !== undefined) { // 69차 나눔 더미 (물건)
        this.freePile(l);
        if (close && !l.taking && (l.owner === this.meId() || l.until === undefined)) { l.taking = true; l.takeT = this.time; this.lootTake(l.pid); }
        else if (l.taking && this.time - (l.takeT ?? 0) > 1.5) l.taking = false;
        if (l.life <= 0) { l.tag?.destroy(); l.sprite.destroy({ children: true }); this.loots.splice(k, 1); }
        continue;
      }
      if (close && l.sid) { // 54차: 나눈 물건은 서버가 먼저 준 사람에게만
        if (!l.taking) { l.taking = true; const sid = l.sid; void this.hooks.dropTake?.(sid).then((r) => { const k2 = this.loots.indexOf(l); if (r?.ok) { this.hooks.loot(l.key, l.n ?? 1); const it = ITEMS.find((q) => q.key === l.key); if (it) this.float(this.player, `+ ${it.name[lang()]}${(l.n ?? 1) > 1 ? ` ×${l.n}` : ''}`, '#ffd27a'); } else this.float(this.player, t().dropTaken, '#c8c0b0'); if (k2 >= 0) { l.sprite.destroy({ children: true }); this.loots.splice(k2, 1); } }); }
        continue;
      }
      if (close && l.past) this.hooks.pastFound?.(l.key); // 54차
      if (close) this.creditLoot(l.key, l.n ?? 1, !l.discard && !l.death && !l.past); // 69차: 괴물이 떨군 물건이면 파티 주사위
      // 53차: 천국 쓰레기장 둘레에 버리면 쓰레기장 천사가 곧 한숨을 쉬며 주워 간다
      const hd = this.zone.heavenGen ? heavenMeta()?.dump : undefined;
      if (hd && l.discard && !l.claimer && !l.gone && l.life < 135 && l.x > hd.i0 - 8 && l.x < hd.i1 + 8 && l.y > hd.j0 - 8 && l.y < hd.j1 + 8) {
        const da = this.walkers.filter((w) => w.dumpAngel && !this.loots.some((o) => o.claimer === w)).sort((a, b) => Math.hypot(a.x - l.x, a.y - l.y) - Math.hypot(b.x - l.x, b.y - l.y))[0];
        if (da) { l.gone = true; l.claimer = da; da.claimT = 1; da.speed = 0.9; da.path = []; l.life = 40; this.bubble(da, t().dumpSigh[0]); continue; }
      }
      // 44차: 버린 물건 — 때가 되면 둘레의 누군가가 주우러 온다 (오는 동안 25초 안에 못 닿으면 그냥 사라진다)
      if (!close && l.discard && l.life <= 0 && !l.claimer && !l.gone) {
        const who = this.walkers.filter((w) => !w.isPlayer && w.kind !== 'remote' && !w.mirror && w.down <= 0 && !w.target && !w.taxi && w.preach === undefined && !w.gdef && !w.fb && !w.mdef?.boss && w.speed > 0 && ['passer', 'thug', 'soul', 'fighter', 'monster', 'angel'].includes(w.kind) && Math.hypot(w.x - l.x, w.y - l.y) < 24 && !this.loots.some((o) => o.claimer === w));
        who.sort((a, b) => Math.hypot(a.x - l.x, a.y - l.y) - Math.hypot(b.x - l.x, b.y - l.y));
        l.gone = true;
        if (who[0]) { l.claimer = who[0]; who[0].claimT = 1; who[0].path = []; l.life = 25; continue; }
      }
      if (close || l.life <= 0) { if (l.claimer) l.claimer.claimT = undefined; if (!close && l.death) this.hooks.lostItem(l.key, l.n ?? 1); l.sprite.destroy({ children: true }); this.loots.splice(k, 1); }
    }
  }

  /** 경비병 순찰로: 마을 가운데(모닥불·공동 식탁·등불 가게 앞) ↔ 문 안쪽. 둘이 네 문을 나눠 돈다 */
  private patrolOf(post: number): [number, number][] {
    const r = this.zone.hell!.rest;
    if (post >= 2) { const pp = this.zone.hell!.posts[post - 2]; return [walkable(this.zone, pp[0], pp[1]) ? pp : randomWalkTileNear(this.zone, pp[0], pp[1], 2, ['walk', 'lot', 'park', 'soi', 'cross']) ?? pp]; } // 위층 길 문지기: 제자리
    const C: [number, number] = [r.i, r.j], In = r.r - 1;
    const pts: [number, number][] = post === 0
      ? [[C[0] + 2, C[1] + 2], [C[0], C[1] - In], [C[0] - 1, C[1] - 1], [C[0] - In, C[1]]]
      : [[C[0] - 2, C[1] + 2], [C[0] + In, C[1]], [C[0] + 1, C[1] + 1], [C[0], C[1] + In]];
    return pts.map(([i, j]) => (walkable(this.zone, i, j) ? [i, j] : randomWalkTileNear(this.zone, i, j, 3, ['walk', 'lot', 'park', 'soi']) ?? [C[0], C[1]]) as [number, number]);
  }
  private makeGuard(g: GuardDef, post: number): Walker {
    const look: Look = { sex: 'm', build: 1, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: g.body, cols: g.cols };
    const [i, j] = this.patrolOf(post)[0];
    const w = this.makeWalker(look, i, j, 'guard', g.weapon);
    w.gdef = g;
    w.size = 1.14; // 마을 괴물보다 한 뼘 크다
    w.post = post;
    w.patrolK = 1;
    w.maxHp = w.hp = g.hp;
    w.speed = g.speed;
    w.voice = 0.7 + Math.random() * 0.15;
    w.wait = 1 + Math.random() * 2;
    return w;
  }
  /** 휴식 마을 둘레 (울타리 안 + 바깥 extra칸까지의 정사각형) */
  private nearRest(x: number, y: number, extra: number) {
    const r = this.zone.hell?.rest;
    return !!r && Math.max(Math.abs(x - (r.i + 0.5)), Math.abs(y - (r.j + 0.5))) < r.r + extra;
  }
  /** 내가 마을 둘레에서 싸움을 걸었다: 가까운 경비병이 1초쯤 경고하고 제압하러 온다. 맞은 경비병은 바로 */
  private guardAlarm(hitGuard: Walker | null, sight = 20) {
    const L = t();
    const p = this.player;
    // 114차: 본 경비병이 하나도 없으면 아무도 모른다 (쫓던 경비병도 이 싸움을 못 봤다면 3초 뒤 단념)
    const saw = !!hitGuard || this.walkers.some((g) => g.gdef && g.down <= 0 && !g.staffGuard && Math.hypot(g.x - p.x, g.y - p.y) <= sight);
    if (!saw) return;
    this.guardHostAt = this.time;
    for (const g of this.walkers) {
      if (!g.gdef || g.down > 0 || g.target === p) continue;
      if (g === hitGuard) { g.target = p; g.warnT = 0; this.bubble(g, L.guardWarn[Math.floor(Math.random() * L.guardWarn.length)]); continue; }
      if (Math.hypot(g.x - p.x, g.y - p.y) > sight || (g.warnT ?? 0) > 0) continue;
      g.warnT = 1;
      g.path = [];
      g.dir = dirFromTile(p.x - g.x, p.y - g.y, g.dir);
      this.bubble(g, L.guardWarn[Math.floor(Math.random() * L.guardWarn.length)]);
    }
  }
  /** 80차: 우주새 문턱은 대식자도 넘지 못한다 — 들어가는 순간 쫓던 대식자는 모두 단념하고 물러난다 */
  private shopRefuge() {
    const L = t();
    for (const s2 of this.walkers) {
      if (s2.kind !== 'suturer' || s2.down > 0) continue;
      if (!s2.giveUp) { s2.giveUp = true; this.bubble(s2, L.suturerGiveUp); }
      s2.target = null; s2.path = []; s2.flee = 8;
    }
    this.pkUntil = Math.min(this.pkUntil, this.time);
    this.chaserDue = null;
    this.shopHeat = Math.min(this.shopHeat, this.time); this.gunDue = -1; // 81차: 총을 든 대식자도
  }

  // ───── 81차 현실 가게에서 손을 들었다: 점원은 비상벨, 총을 든 대식자가 들어와 난사한다 ─────
  private shopHeat = -99; // 이 때까지 총을 든 대식자가 나를 쫓는다
  private gunDue = -1; // 다음 대식자가 들어오는 때 (−1 = 없음)
  private gunN = 0; // 이번 소란에 들어온 수 (셋까지)
  /** 현실의 쉬는 곳이 아닌 방 (가게 · 식당 · 술집 · 로비 …) — PK를 켜면 여기서는 누구든 칠 수 있다 */
  private pkRoom() { return this.stance === 'all' && this.realm === 'real' && !!this.zone.interior && !this.zone.interior.rest; }
  /** 가게에서 사람(점원 · 손님)을 쳤다 — 2분 동안 총을 든 대식자가 온다 (처음이면 1.6초 뒤 문으로 들어온다) */
  private shopAlarm() {
    if (this.realm !== 'real' || !this.zone.interior || this.zone.interior.rest || this.dead) return;
    const first = this.shopHeat < this.time;
    this.shopHeat = this.time + 120;
    if (!first) return;
    this.gunN = 0; this.gunDue = this.time + 1.6;
    this.float(this.player, t().gunEaterCome, '#ff5a4a');
  }
  /** 방을 나설 때: 남은 소란(초). 거리로 따라 나온다 */
  shopHeatLeft() { return this.shopHeat > this.time && this.walkers.some((w) => w.gunEater && w.down <= 0 && !w.giveUp) || this.gunDue >= 0 ? Math.max(0, this.shopHeat - this.time) : 0; }
  /** 거리로 나왔다: 총을 든 대식자가 곧 문밖에서 나타난다 */
  gunEaterChase(left: number) {
    if (left <= 0 || this.realm !== 'real') return;
    this.shopHeat = this.time + left; this.gunN = 0; this.gunDue = this.time + 1.2;
  }
  private updateShopHeat() {
    if (this.gunDue < 0 || this.time < this.gunDue) return;
    this.gunDue = -1;
    if (this.dead || this.shopHeat <= this.time || this.gunN >= 3) return;
    this.gunN++;
    this.spawnGunEater();
  }
  private spawnGunEater() {
    const p = this.player, info = this.zone.interior;
    let spot: [number, number] | null = null;
    if (info) spot = this.nearestWalkable(info.exit.i, info.exit.j - 1) ?? this.nearestWalkable(info.exit.i, info.exit.j);
    for (let n = 0; n < 10 && !spot; n++) {
      const s2 = randomWalkTileNear(this.zone, Math.floor(p.x), Math.floor(p.y), 9, ['walk', 'soi', 'cross', 'lot']);
      if (s2 && Math.hypot(s2[0] - p.x, s2[1] - p.y) > 4.5) spot = s2;
    }
    spot ??= this.nearestWalkable(Math.floor(p.x) + 5, Math.floor(p.y));
    if (!spot) return;
    const s2 = this.makeWalker(GUN_EATER_LOOK, spot[0], spot[1], 'suturer', 'pistol');
    s2.gunEater = true; s2.target = null; s2.firstBy = s2; s2.size = 1.06; // 그림이 뜨면 노린다 (thinkGunEater)
    s2.maxHp = s2.hp = Math.round(Math.max(5000, this.myDps() * 35));
    s2.speed = Math.max(2.4, p.speed * 1.2);
    this.walkers.push(s2);
    const ls = t().gunEaterLines; this.bubble(s2, ls[Math.floor(Math.random() * ls.length)]);
    sfx.gunshot(this.spotOf(s2));
  }
  /** 총을 든 대식자: 소란이 식거나(2분 · 우주새 문턱) 내가 쓰러질 때까지 쏜다. 그다음엔 걸어 나가 사라진다 */
  /** 83차 아속의 무에타이 고수 (현실 경비병): 이 구역에 한 사람 */
  private setupMuay() {
    const h = MUAY_HOME[this.zone.id];
    if (!h || this.zone.interior || this.realm !== 'real' || this.walkers.some((x) => x.kind === 'muay')) return;
    const sp = randomWalkTileNear(this.zone, h[0], h[1], 4, ['walk', 'cross']) ?? h;
    const w = this.makeWalker(MUAY_LOOK, sp[0], sp[1], 'muay');
    w.muay = 'm'; w.home = [h[0], h[1]]; w.maxHp = w.hp = 9000; w.speed = 1.35; w.wait = 1 + Math.random() * 3; w.size = 1.02;
    this.walkers.push(w);
  }
  /** 83차 무에타이 고수: 아속 둘레 인도를 돌다 거리의 적(불량배 · 대식자 · 덤비는 들개)을 보면 먼저 덤빈다 — 사람을 노리는 자부터.
   *  노리던 이는 그를 놓고 고수에게 돌아선다. 쉬면 체력이 차고, 집에서 26칸 넘게는 쫓지 않는다 */
  private thinkMuay(w: Walker, moving: boolean, dt: number) {
    const L = t(), one = (a: string[]) => a[Math.floor(Math.random() * a.length)];
    if (w.target) {
      const tg = w.target, far = Math.hypot(w.x - w.home[0], w.y - w.home[1]) > 26;
      if (tg.down > 0 || tg.sprite.destroyed || far) {
        if (tg.down > 0 && !tg.isPlayer && !w.bubble && Math.random() < 0.6) this.bubble(w, one(L.muayWin));
        w.target = null; w.path = []; w.wait = 1.2 + Math.random() * 2;
        if (tg.down > 0 && !tg.isPlayer && w.cs?.counts.gest && Math.random() < 0.5) w.act = { anim: 'gest', t: 0 }; // 이기면 가끔 와이크루
      }
      return;
    }
    if (w.hp < w.maxHp) w.hp = Math.min(w.maxHp, w.hp + w.maxHp * 0.04 * dt);
    if (Math.random() < dt * 3) {
      let best: Walker | null = null, bs = -1;
      for (const o of this.walkers) {
        if (o === w || o.down > 0 || o.isPlayer || o.gunEater || o.mirror || o.sprite.destroyed) continue; // 방장의 거울 몹은 그 기기가 싸운다
        if (!((o.kind === 'thug' && !o.weak) || o.kind === 'suturer' || (o.kind === 'dog' && !!o.target))) continue;
        const d = Math.hypot(o.x - w.x, o.y - w.y);
        if (d > 9 || Math.hypot(o.x - w.home[0], o.y - w.home[1]) > 24) continue;
        const sc = (o.target && (o.target.isPlayer || o.target.kind === 'passer') ? 10 : 0) + (10 - d);
        if (sc > bs) { bs = sc; best = o; }
      }
      if (best) {
        w.target = best; w.repathT = 0; w.path = [];
        best.target = w; best.firstBy ??= w; best.path = [];
        if (!w.bubble) this.bubble(w, one(L.muayShout));
        return;
      }
    }
    if (!w.bubble && Math.random() < dt * 0.03 && Math.hypot(this.player.x - w.x, this.player.y - w.y) < 10) this.bubble(w, one(L.muayIdle));
    if (moving) return;
    w.wait -= dt;
    if (w.wait > 0) return;
    w.wait = 4 + Math.random() * 7;
    const sp = randomWalkTileNear(this.zone, w.home[0] + Math.round((Math.random() - 0.5) * 36), w.home[1] + Math.round((Math.random() - 0.5) * 24), 4, ['walk', 'cross']);
    if (sp) { const path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), sp[0], sp[1]); if (path) w.path = path.slice(0, 40); }
  }
  /** 88차 에틸라 전도사: 마을 안(가운데에서 6칸)을 천천히 오가며 외친다 — 가까이 오면 더 자주, 곁에서는 나를 본다 */
  private thinkEthPreach(w: Walker, moving: boolean, dt: number) {
    w.target = null;
    const d = Math.hypot(this.player.x - w.x, this.player.y - w.y);
    if (!w.bubble && Math.random() < dt * (d < 8 ? 0.12 : 0.03)) { const ls = t().ethShout; this.bubble(w, ls[Math.floor(Math.random() * ls.length)]); }
    if (d < 2.6 && !moving) { w.dir = dirFromTile(this.player.x - w.x, this.player.y - w.y, w.dir); return; }
    if (moving) return;
    w.wait -= dt;
    if (w.wait > 0) return;
    w.wait = 3 + Math.random() * 6;
    const to = this.nearestWalkable(w.home[0] + Math.round((Math.random() - 0.5) * 12), w.home[1] + Math.round((Math.random() - 0.5) * 12));
    if (to && Math.hypot(to[0] - w.home[0], to[1] - w.home[1]) < 7) { const path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), to[0], to[1]); if (path) w.path = path.slice(0, 16); }
  }
  /** 83차 강남의 주식 아저씨: 팻말을 머리 위로 들고 테헤란로 인도를 오가며 외친다 (맞서지 않는다 — PK를 켠 나만 칠 수 있다) */
  private setupStock() {
    const h = STOCK_HOME[this.zone.id];
    if (!h || this.zone.interior || this.realm !== 'real' || this.walkers.some((x) => x.kind === 'stockman')) return;
    const sp = randomWalkTileNear(this.zone, h[0], h[1], 4, ['walk']) ?? h;
    const w = this.makeWalker(STOCK_LOOK, sp[0], sp[1], 'stockman');
    w.home = [h[0], h[1]]; w.maxHp = w.hp = 800; w.speed = 0.6; w.wait = 2;
    const sg = new Sprite(this.signTex(false)); sg.anchor.set(0.5, 1); sg.eventMode = 'none'; this.objects.addChild(sg); w.sign = sg;
    this.walkers.push(w);
  }
  // ───────── 113차 홍콩: 캐널 로드 고가 · 고가 밑 타소인 · 자딘스 크레센트 노점 · 2층 전차 ─────────
  /** 고가(줄마다 한 조각) · 기둥 · 그늘 · 제단 · 노점 · 지명 — 구역 그림과 함께 한 번 */
  private placeHk() {
    const z = this.zone, hk = z.hk;
    if (!hk || z.interior) return;
    const H = z.H, L = t();
    const sh = new Graphics(); drawDeckShadow(sh, -6, H + 6); sh.eventMode = 'none';
    this.camera.addChildAt(sh, Math.max(0, this.camera.children.indexOf(this.objects)));
    const add = (g: Graphics, zi: number, tall = true) => {
      g.eventMode = 'none'; g.zIndex = zi; this.objects.addChild(g);
      const b = g.getLocalBounds(); this.cullAdd(g, b.minX, b.minY, b.maxX, b.maxY); if (tall) this.addTall(g, b.minX, b.minY, b.maxX, b.maxY);
    };
    for (let j = -6; j < H + 6; j++) {
      const g = new Graphics(); drawDeckRow(g, j);
      if (((j % 8) + 8) % 8 === 3) { // 고가 가로등 (바깥 난간) — 밤이면 주황 빛
        const [x0, y0] = iso(DECK.b - 0.1, j + 0.5), top = DECK.z1 + DECK.wall;
        g.moveTo(x0, y0 - top).lineTo(x0, y0 - top - 46).lineTo(x0 - 12, y0 - top - 52).stroke({ color: 0x4a4c50, width: 2 });
        g.rect(x0 - 17, y0 - top - 54, 8, 3).fill(0xf2d89a);
        const glow = new Sprite(this.glowTex()); glow.anchor.set(0.5); glow.scale.set(0.6); glow.position.set(x0 - 13, y0 - top - 50); glow.blendMode = 'add';
        this.lights.addChild(glow); this.glows.push({ s: glow, i: Math.round(DECK.b), j });
      }
      add(g, DECK.b + j + 0.995);
    }
    for (const [i, j] of hk.pillars) {
      const g = new Graphics(); drawPier(g, i, j); add(g, i + j + 1.6);
      if (i >= 0 && j >= 0 && i < z.W && j < z.H) z.blocked[j * z.W + i] = 1;
    }
    const sprite = (pc: HkPic, i: number, j: number, zi: number) => {
      const tx = Texture.from(pc.canvas); tx.source.scaleMode = 'nearest';
      const sp = new Sprite(tx); sp.anchor.set(pc.ax, pc.ay);
      const [x, y] = iso(i + 0.5, j + 0.5); sp.position.set(Math.round(x), Math.round(y)); sp.zIndex = zi; sp.eventMode = 'none';
      this.objects.addChild(sp);
      return sp;
    };
    const day = this.hkDay();
    if (hk.ritual) {
      const { i, j } = hk.ritual;
      sprite(altarPic(day.jingzhe), i, j + 1, i + j + 2);
      sprite(stoolPic(), i, j, i + j + 0.9);
      if (j + 1 < z.H) z.blocked[(j + 1) * z.W + i] = 1;
      this.landmarkSpots.push({ i, j, r: 6, name: L.hkPlace.fly[0], sub: L.hkPlace.fly[1], t: 0 });
    }
    hk.stalls.forEach((st, k) => {
      const v = k === hk.stalls.length - 1 ? 2 : k % 2;
      sprite(stallPic(v, v === 2 ? day.season : ''), st.i, st.j, st.i + st.j + 1);
      z.blocked[st.j * z.W + st.i] = 1;
    });
    if (hk.stalls.length) { const m = hk.stalls[hk.stalls.length >> 1]; this.landmarkSpots.push({ i: m.i, j: m.j, r: 7, name: L.hkPlace.jardine[0], sub: L.hkPlace.jardine[1], t: 0 }); }
    this.landmarkSpots.push({ i: z.door.i, j: z.door.j, r: 5, name: L.hkPlace.cwb[0], sub: L.hkPlace.cwb[1], t: 0 });
    this.landmarkSpots.push({ i: 60, j: hk.henJ, r: 8, name: L.hkPlace.hennessy[0], sub: L.hkPlace.hennessy[1], t: 0 });
  }
  /** 홍콩 날짜: 경칩(3월 5~6일 앞뒤) · 설(1월 중순~2월 중순) · 중추(8월 말~10월 초) · 성탄(12월) */
  private hkDay(): { jingzhe: boolean; season: '' | 'lny' | 'moon' | 'xmas'; night: boolean } {
    let m = 1, d = 1, h = 12;
    try { const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Hong_Kong', month: 'numeric', day: 'numeric', hour: 'numeric', hour12: false }).formatToParts(new Date()); m = Number(p.find((x) => x.type === 'month')?.value ?? 1); d = Number(p.find((x) => x.type === 'day')?.value ?? 1); h = Number(p.find((x) => x.type === 'hour')?.value ?? 12) % 24; } catch { /* 기본값 */ }
    const season = (m === 1 && d >= 15) || (m === 2 && d <= 20) ? 'lny' : (m === 8 && d >= 25) || m === 9 || (m === 10 && d <= 8) ? 'moon' : m === 12 ? 'xmas' : '';
    return { jingzhe: m === 3 && d >= 3 && d <= 8, season, night: h >= 19 || h < 5 };
  }
  private hkPeople: Walker[] = [];
  private hkTalkT = 0;
  private setupHk() {
    const z = this.zone, hk = z.hk;
    if (!hk || z.interior || this.realm !== 'real') return;
    const L = t(), day = this.hkDay();
    const stay = (look: Look, i: number, j: number, role: NonNullable<Walker['hkRole']>, title: string, sit = false, dir: Dir = 'sw') => {
      const w = this.makeWalker(look, i, j, 'soul');
      if (sit) { w.x = i + 0.5; w.y = j + 0.42; w.still = 'sit'; }
      w.dir = dir; w.wait = 1e9; w.speed = 0; w.maxHp = w.hp = 99999; w.hkRole = role; w.title = title;
      this.walkers.push(w); this.hkPeople.push(w);
      return w;
    };
    // 고가 밑 소인 때리는 할머니 (낮은 의자에 앉아 제단을 본다)
    if (hk.ritual) stay({ sex: 'f', build: 1, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, cols: { 2: '#d8d4cc', 3: '#3a4a6a', 4: '#1e1e22', 5: '#1a1a1a' } } as Look, hk.ritual.i, hk.ritual.j, 'ritual', L.hkGranny, true, 'sw');
    // 경칩: 제단 앞에 줄 선 사람들
    if (hk.ritual && day.jingzhe) for (let k = 1; k <= 3; k++) { const sp = randomWalkTileNear(z, hk.ritual.i, hk.ritual.j + 2 + k, 2, ['walk', 'cross']); if (sp) { const q = this.makeWalker(this.npcLook('passer'), sp[0], sp[1], 'soul'); q.dir = 'ne'; q.wait = 1e9; q.speed = 0; q.maxHp = q.hp = 99999; q.mut = 'hkQueue'; this.walkers.push(q); } }
    // 노점: 가운데는 양말 · 머리핀 아주머니, 맨 끝은 장난감 · 명절 물건 아저씨 (노점 뒤 보도에 선다)
    const behind = (st: { i: number; j: number }) => ([[0, -1], [-1, 0], [1, 0], [0, 1]] as const).map(([a, b]) => [st.i + a, st.j + b] as [number, number]).find(([a, b]) => walkable(z, a, b));
    if (hk.stalls.length >= 2) {
      const mid = hk.stalls[Math.min(hk.stalls.length - 2, hk.stalls.length >> 1)], sp = behind(mid);
      if (sp) stay({ sex: 'f', build: 1, skin: 0, hair: 2, hairColor: 0, top: 0, bottom: 0, outfit: 'apron', cols: { 3: '#c84a6a', 4: '#2a2a2e', 7: '#3a6a9a', 5: '#2a2622' } } as Look, sp[0], sp[1], 'hawker', L.hkHawker, false, dirFromTile(mid.i - sp[0], mid.j - sp[1], 'sw'));
      const last = hk.stalls[hk.stalls.length - 1], sp2 = behind(last);
      if (sp2) stay({ sex: 'm', build: 2, skin: 0, hair: 5, hairColor: 1, top: 0, bottom: 0, cols: { 3: '#f2f0ea', 4: '#4a4a50', 5: '#1a1a1a' } } as Look, sp2[0], sp2[1], 'toys', L.hkToys, false, dirFromTile(last.i - sp2[0], last.j - sp2[1], 'sw'));
    }
    // 길에 앉은 노인 (가끔) — 백화점 사거리 곁 보도
    if (Math.random() < 0.45) { const sp = randomWalkTileNear(z, z.door.i - 6, z.door.j + 2, 5, ['walk']); if (sp && !(Math.abs(sp[0] - z.door.i) + Math.abs(sp[1] - z.door.j) < 3)) stay({ sex: 'm', build: 0, skin: 1, hair: 5, hairColor: 1, top: 0, bottom: 0, cols: { 2: '#bcb8b0', 3: '#6a6458', 4: '#4a4438', 5: '#2a2620' } } as Look, sp[0], sp[1], 'beggar', L.hkBeggar, true, 'se'); }
    this.initTrams();
  }
  // ─── 2층 전차 ───
  private hkRoutes: { pts: [number, number][]; cum: number[]; len: number; stopS: number | null }[] = [];
  private trams: { r: number; s: number; v: number; liv: number; seed: number; parts: Graphics[]; wait: number; stopT: number; served: boolean; bellT: number; bubble?: Text; bubbleT: number }[] = [];
  private static TRAM_L = 6;
  private initTrams() {
    const hk = this.zone.hk;
    if (!hk) return;
    for (const pts of hk.routes) {
      const cum = [0];
      for (let k = 1; k < pts.length; k++) cum.push(cum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
      // 정류장: 처음 서는 곳(백화점 사거리)에서 가장 가까운 선로 자리 (7칸 안이면)
      let best = -1, bd = 7;
      for (let s0 = 0; s0 < cum[cum.length - 1]; s0 += 0.5) { const q = this.routeAt(pts, cum, s0); const d = Math.hypot(q.x - this.zone.door.i, q.y - this.zone.door.j); if (d < bd) { bd = d; best = s0; } }
      this.hkRoutes.push({ pts, cum, len: cum[cum.length - 1], stopS: best >= 0 ? best : null });
    }
    this.hkRoutes.forEach((rt, r) => {
      for (let n = 0; n < 2; n++) {
        const parts = [0, 1, 2].map(() => { const g = new Graphics(); g.eventMode = 'none'; this.objects.addChild(g); return g; });
        const first = n === 0;
        this.trams.push({ r, s: first ? rt.len * (0.25 + Math.random() * 0.4) : -WorldScene.TRAM_L, v: first ? 2.6 : 0, liv: (r * 2 + n + Math.floor(Math.random() * 4)) % TRAM_LIVERY.length, seed: Math.floor(Math.random() * 97), parts, wait: first ? 0 : 10 + Math.random() * 30, stopT: 0, served: false, bellT: 0, bubbleT: 0 });
      }
    });
  }
  private routeAt(pts: [number, number][], cum: number[], s: number): { x: number; y: number; hx: number; hy: number } {
    const n = pts.length;
    let k = 1;
    if (s <= 0) k = 1; else if (s >= cum[n - 1]) k = n - 1; else while (k < n - 1 && cum[k] < s) k++;
    const a = pts[k - 1], b = pts[k], L = cum[k] - cum[k - 1] || 1, u = (s - cum[k - 1]) / L;
    const hx = (b[0] - a[0]) / L, hy = (b[1] - a[1]) / L;
    return { x: a[0] + (b[0] - a[0]) * u, y: a[1] + (b[1] - a[1]) * u, hx, hy };
  }
  private updateHk(dt: number) {
    const p = this.player, TL = WorldScene.TRAM_L, night = this.night === 1;
    const z = this.zoom, vx0 = -this.camera.x / z - 200, vy0 = -this.camera.y / z - 220, vx1 = vx0 + this.app.screen.width / z + 400, vy1 = vy0 + this.app.screen.height / z + 440;
    for (const tr of this.trams) {
      const rt = this.hkRoutes[tr.r];
      if (tr.wait > 0) { tr.wait -= dt; if (tr.wait <= 0) { tr.s = -TL / 2 - 1; tr.v = 2.6; tr.served = false; } else { for (const g of tr.parts) g.visible = false; continue; } }
      const front = tr.s + TL / 2;
      // 앞을 막은 나 (선로 위 1.3칸 · 앞 0.3~2.4칸) — 서서 종을 친다
      let blocked = false;
      if (!this.dead) for (const d of [0.4, 1.2, 2.2]) { const q = this.routeAt(rt.pts, rt.cum, front + d); if (Math.hypot(p.x - q.x, p.y - q.y) < 0.95) { blocked = true; break; } }
      // 정류장: 앞이 정류장에 닿으면 5초 선다
      if (rt.stopS !== null && !tr.served && front >= rt.stopS && front < rt.stopS + 1.5) { tr.served = true; tr.stopT = 4 + Math.random() * 3; }
      const halt = tr.stopT > 0;
      if (halt) { tr.stopT -= dt; if (tr.stopT <= 0) this.tramBell(tr, false); }
      const want = blocked || halt ? 0 : 3.1;
      tr.v = want < tr.v ? Math.max(want, tr.v - 4.5 * dt) : Math.min(want, tr.v + 1.1 * dt);
      tr.bellT -= dt;
      if (blocked && tr.bellT <= 0) this.tramBell(tr, true);
      tr.s += tr.v * dt;
      if (tr.s - TL / 2 > rt.len + 1) { tr.wait = 14 + Math.random() * 26; tr.bubble?.destroy(); tr.bubble = undefined; for (const g of tr.parts) g.visible = false; continue; }
      // 그리기 (화면 근처일 때만)
      const mid = this.routeAt(rt.pts, rt.cum, tr.s), [mx, my] = iso(mid.x, mid.y);
      const on = mx > vx0 && mx < vx1 && my > vy0 && my < vy1;
      tr.parts.forEach((g, k) => {
        g.visible = on;
        if (!on) return;
        const off = (1 - k) * (TL / 3), q = this.routeAt(rt.pts, rt.cum, tr.s + off);
        g.clear();
        drawTramPart(g, { cx: q.x, cy: q.y, hx: q.hx, hy: q.hy, len: TL / 3 + 0.02, front: k === 0, back: k === 2, mid: k === 1 }, tr.liv, night, tr.seed);
        g.zIndex = q.x + q.y + 0.55;
      });
      if (tr.bubble) { tr.bubbleT -= dt; tr.bubble.position.set(mx, my - 118); tr.bubble.zIndex = 99999; if (tr.bubbleT <= 0) { tr.bubble.destroy(); tr.bubble = undefined; } }
    }
    // 거리 사람들의 혼잣말 (가까이 있을 때만, 가끔)
    if ((this.hkTalkT -= dt) <= 0) {
      this.hkTalkT = 2.5;
      const L = t(), M = L.hkMutter as Record<string, string[]>;
      for (const w of this.hkPeople) {
        if (w.sprite.destroyed || w.bubble || Math.hypot(p.x - w.x, p.y - w.y) > 9 || Math.random() > 0.35) continue;
        const key = w.hkRole === 'toys' ? `toys${this.hkDay().season}` : w.hkRole ?? '';
        const pool = M[key] ?? M[w.hkRole ?? ''];
        if (pool?.length) this.bubble(w, this.lineOf(w, pool));
        break;
      }
    }
  }
  /** 딩딩 — 홍콩 전차의 발 종 (정류장을 떠날 때 · 앞을 막은 사람에게) */
  private tramBell(tr: { r: number; s: number; bellT: number; bubble?: Text; bubbleT: number }, angry: boolean) {
    tr.bellT = angry ? 2.2 : 6;
    const rt = this.hkRoutes[tr.r], q = this.routeAt(rt.pts, rt.cum, tr.s);
    const d = Math.hypot(q.x - this.player.x, q.y - this.player.y);
    if (d < 16) sfx.tramBell(this.spotOf({ x: q.x, y: q.y } as Walker), angry);
    if (d < 12) { tr.bubble?.destroy(); tr.bubble = this.talkText(angry ? t().hkTramBlock : '叮叮', angry ? 13 : 15, '#fff2c0'); tr.bubble.anchor.set(0.5); tr.bubbleT = angry ? 2 : 1.4; }
  }
  private thinkStock(w: Walker, moving: boolean, dt: number) {
    w.target = null;
    const d = Math.hypot(this.player.x - w.x, this.player.y - w.y);
    if (!w.bubble && Math.random() < dt * (d < 12 ? 0.17 : 0.04)) { const ls = t().stockShout; this.bubble(w, ls[Math.floor(Math.random() * ls.length)]); }
    if (d < 2.6 && !moving) w.dir = dirFromTile(this.player.x - w.x, this.player.y - w.y, w.dir);
    if (moving) return;
    w.wait -= dt;
    if (w.wait > 0) return;
    w.wait = 5 + Math.random() * 9;
    const sp = randomWalkTileNear(this.zone, w.home[0] + Math.round((Math.random() - 0.5) * 80), Math.random() < 0.78 ? w.home[1] : w.home[1] + 16, 3, ['walk']);
    if (sp) { const path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), sp[0], sp[1]); if (path) w.path = path.slice(0, 50); }
  }
  /** 83차 주식 아저씨의 팻말: 골판지에 매직으로 쓴 글씨 (앞) · 골판지 뒷면 (뒤). 기기 언어로 */
  private signTexs: Texture[] | null = null;
  private signTex(back: boolean): Texture {
    if (!this.signTexs) {
      const [l1, l2] = t().stockSign as unknown as [string, string];
      const mk = (b: boolean) => {
        const S = 4, W = 60, H = 30, c = document.createElement('canvas');
        c.width = W * S; c.height = H * S;
        const g = c.getContext('2d')!;
        g.scale(S, S);
        // 손으로 뜯은 듯 살짝 고르지 않은 골판지 모서리
        g.beginPath(); g.moveTo(1.2, 1.6); g.lineTo(W - 1.6, 0.8); g.lineTo(W - 0.8, H - 1.4); g.lineTo(0.8, H - 0.9); g.closePath();
        const gr = g.createLinearGradient(0, 0, 0, H);
        gr.addColorStop(0, b ? '#b48c58' : '#e2c792'); gr.addColorStop(1, b ? '#9a7646' : '#cfae78');
        g.fillStyle = gr; g.fill();
        g.lineWidth = 0.8; g.strokeStyle = b ? '#6e5230' : '#8c6a3c'; g.stroke();
        g.globalAlpha = 0.18; g.fillStyle = '#6e5230';
        for (let y = 3; y < H - 2; y += 2.2) g.fillRect(2, y, W - 4, 0.35); // 골판지 결
        g.globalAlpha = 1;
        if (b) { g.fillStyle = '#6e5230'; g.globalAlpha = 0.5; g.fillRect(W / 2 - 9, H / 2 - 0.6, 18, 1.2); g.globalAlpha = 1; } // 테이프 자국
        else {
          const fit = (txt: string, px: number, maxW: number) => { g.font = `900 ${px}px system-ui, 'Apple SD Gothic Neo', 'Noto Sans KR', 'Noto Sans Thai', sans-serif`; const m = g.measureText(txt).width; if (m > maxW) g.font = `900 ${(px * maxW) / m}px system-ui, 'Apple SD Gothic Neo', 'Noto Sans KR', 'Noto Sans Thai', sans-serif`; };
          g.save(); g.translate(W / 2, H / 2); g.rotate(-0.035);
          g.textAlign = 'center'; g.textBaseline = 'middle';
          fit(l1, 12.5, W - 7); g.fillStyle = '#16120e'; g.fillText(l1, 0, -5);
          fit(l2, 8.4, W - 10); g.fillStyle = '#b0201a'; g.fillText(l2, 0.6, 7.4);
          g.strokeStyle = '#b0201a'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(-W / 2 + 7, 12); g.lineTo(W / 2 - 8, 11.5); g.stroke(); // 밑줄
          g.restore();
        }
        const tx = Texture.from(c); tx.source.scaleMode = 'linear';
        return tx;
      };
      this.signTexs = [mk(false), mk(true)];
    }
    return this.signTexs[back ? 1 : 0];
  }

  private thinkGunEater(w: Walker, dt: number) {
    const p = this.player, d = Math.hypot(p.x - w.x, p.y - w.y);
    w.farT = d > 18 ? (w.farT ?? 0) + dt : 0;
    if (!w.giveUp && (this.dead || this.shopHeat <= this.time || w.farT > 20)) { w.giveUp = true; if (!this.dead) this.bubble(w, t().suturerGiveUp); }
    if (w.giveUp) {
      w.target = null; w.pend = null;
      w.leaveT = (w.leaveT ?? 0) + dt;
      if (d > 15 || w.leaveT > 7) { this.removeWalker(w); return; }
      if (!w.path.length) {
        const ex = this.zone.interior?.exit;
        const to = ex ? this.nearestWalkable(ex.i, ex.j - 1) : randomWalkTileNear(this.zone, Math.floor(w.x + (w.x - p.x) * 2), Math.floor(w.y + (w.y - p.y) * 2), 4, ['walk', 'soi', 'cross', 'lot']);
        if (to) { const path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), to[0], to[1]); if (path) w.path = path; }
      }
      return;
    }
    if (!w.cs && (w.waitCs = (w.waitCs ?? 0) + dt) < 5) { w.target = null; return; } // 그림이 아직이면 쏘지 않는다 (보이지 않는 총잡이가 없게)
    if (w.target !== p) { w.target = p; w.repathT = 0; }
    if (d < 14) this.shopHeat = Math.max(this.shopHeat, this.time + 15); // 곁에서 쏘는 동안은 식지 않는다
    if (!w.bubble && Math.random() < dt * 0.12) { const ls = t().gunEaterLines; this.bubble(w, ls[Math.floor(Math.random() * ls.length)]); }
  }
  /** 쓰러진 점원: 새 직원이 3~10분 뒤에 온다 (그동안 카운터는 비어 있다) */
  private clerkGone(w: Walker) {
    w.down = 1e9;
    const key = this.clerkKey(); if (!key) return;
    const sec = 180 + Math.random() * 420;
    CLERK_OUT.set(key, Date.now() + sec * 1000);
    this.clerkDue = this.time + sec;
  }
  private clerkDue = -1;
  private clerkKey() { const info = this.zone.interior; return info ? `${info.kind}|${info.from.b}|${info.name}` : ''; }
  /** 새 직원이 문으로 들어와 계산대 뒤로 간다 (쓰러진 점원은 그사이 치워진다) */
  private clerkArrive() {
    const info = this.zone.interior; if (!info?.clerk) return;
    CLERK_OUT.delete(this.clerkKey());
    const old = this.clerkW;
    if (old && old.down > 0) this.removeWalker(old);
    const at = this.nearestWalkable(info.exit.i, info.exit.j - 1) ?? [info.clerk.i, info.clerk.j];
    const w = this.makeWalker(clerkLook(info.kind, info.from.b + 7 + Math.floor(Math.random() * 50)), at[0], at[1], 'clerk');
    w.wait = 1e9; w.speed = 1.1;
    this.walkers.push(w);
    this.clerkW = w;
    const path = findPath(this.zone, at[0], at[1], info.clerk.i, info.clerk.j);
    if (path) w.path = path; else { w.x = info.clerk.i + 0.5; w.y = info.clerk.j + 0.5; }
    w.newClerk = true; w.speed = 1.5;
  }
  /** 새 직원이 계산대 뒤에 닿으면 원래 점원처럼 선다 (73차: 카운터 뒤 한 줄을 오간다) */
  private settleClerk(w: Walker) {
    const info = this.zone.interior; if (!info?.clerk) return;
    w.newClerk = false; w.dir = 'sw'; w.wait = 1e9; w.speed = 1.1;
    if (Math.hypot(this.player.x - w.x, this.player.y - w.y) < 12) this.bubble(w, t().clerkNew);
    if (['mart', 'pharmacy', 'food', 'cafe', 'bar', 'clinic', 'post', 'massage', 'lobby'].includes(info.kind)) {
      const cj = info.clerk.j, behind = (i: number) => walkable(this.zone, i, cj) && !walkable(this.zone, i, cj + 1);
      let a = info.clerk.i, b = info.clerk.i;
      while (a - 1 >= info.clerk.i - 3 && behind(a - 1)) a--;
      while (b + 1 <= info.clerk.i + 3 && behind(b + 1)) b++;
      if (b > a) { w.shuffle = { i0: a, i1: b, j: cj, hi: info.clerk.i }; w.wait = 1 + Math.random() * 2; w.speed = 0.6; }
    }
  }
  /** 80차: 마을 사람(장사꾼 · 영혼)을 쳤다 — 경비병이 15초 동안 나를 노리고, 둘레에서 둘이 더 달려온다 (20초에 한 번) */
  private crimeAt = -99;
  private villageCrime() {
    const h = this.zone.hell; if (!h) return;
    this.guardAlarm(null);
    this.guardHostAt = this.time + 12;
    if (this.time - this.crimeAt < 20) return;
    this.crimeAt = this.time;
    const gk = floorDef(h.floor).guard, p = this.player, L = t();
    if (!gk || !GUARDS[gk]) return;
    for (let k = 0; k < 2; k++) {
      const a = Math.random() * Math.PI * 2;
      const spot = randomWalkTileNear(this.zone, Math.round(p.x + Math.cos(a) * 7), Math.round(p.y + Math.sin(a) * 7), 3, ['walk', 'lot', 'park', 'soi', 'cross']);
      if (!spot) continue;
      const g = this.makeGuard(GUARDS[gk], k % 2);
      g.x = spot[0] + 0.5; g.y = spot[1] + 0.5; g.speed *= 1.3; g.target = p; g.warnT = 0; g.tempUntil = this.time + 60;
      this.walkers.push(g);
      if (k === 0) this.bubble(g, L.guardWarn[Math.floor(Math.random() * L.guardWarn.length)]);
    }
  }
  /** 80차: 염소대왕이나 그레테에게 손을 들었다 — 둘이 함께 돌아서고, 대왕의 뿔 한 번에 끝난다 */
  private wrathAt = -99;
  private goatWrath(w: Walker) {
    if (this.dead || this.time - this.wrathAt < 4) return;
    this.wrathAt = this.time;
    const L = t(), p = this.player, one = (a: string[]) => a[Math.floor(Math.random() * a.length)];
    const gk = this.walkers.find((x) => (x.kind === 'goatking' || x.kind === 'gkwalk') && x.down <= 0 && x.sprite.visible);
    const gr = this.walkers.find((x) => x.kind === 'grete' && x.down <= 0);
    this.cancelActs(); p.path = []; p.target = null;
    p.dir = dirFromTile(w.x - p.x, w.y - p.y, p.dir, true, 0.03);
    p.act = { anim: p.cs?.attack ?? 'punch', t: 0 }; sfx.swing(this.kindOf(p), this.spotOf(p));
    for (const x of [gk, gr]) if (x) { x.path = []; x.wait = 6; x.dir = dirFromTile(p.x - x.x, p.y - x.y, x.dir); }
    if (gr) this.bubble(gr, one(L.wrathGrete));
    if (gk) setTimeout(() => { if (!gk.sprite.destroyed) this.bubble(gk, one(L.wrathGk)); }, 450);
    this.shakeT = Math.max(this.shakeT, 0.5); this.shakeA = Math.max(this.shakeA, 8);
    setTimeout(() => {
      if (this.dead || this.root.destroyed) return;
      const by = gk ?? gr ?? w;
      if (gr) { gr.act = { anim: gr.cs?.attack ?? 'punch', t: 0 }; }
      if (gk) { gk.act = { anim: gk.cs?.attack ?? 'punch', t: 0 }; }
      sfx.impact('blunt', this.spotOf(p), true, 'flesh', 0.7, 1.6);
      this.hitStop = Math.max(this.hitStop, 0.3); this.shakeT = Math.max(this.shakeT, 0.7); this.shakeA = Math.max(this.shakeA, 16);
      p.hp = 0; this.hooks.hp(0, p.maxHp);
      this.knockDown(p, by);
      this.die('beaten');
    }, 1300);
  }
  /** 81차: 탈루스에게 손을 들었다 — 돌아서서 한 발 (괴물을 쏘듯이) */
  private talusWrath(w: Walker) {
    if (this.dead || this.time - this.wrathAt < 4) return;
    this.wrathAt = this.time;
    const p = this.player, L = t();
    this.cancelActs(); p.path = []; p.target = null;
    p.dir = dirFromTile(w.x - p.x, w.y - p.y, p.dir, true, 0.03);
    p.act = { anim: p.cs?.attack ?? 'punch', t: 0 }; sfx.swing(this.kindOf(p), this.spotOf(p));
    w.dir = dirFromTile(p.x - w.x, p.y - w.y, w.dir, !!w.cs?.eight, 0.03);
    this.bubble(w, L.talusWrath[Math.floor(Math.random() * L.talusWrath.length)]);
    setTimeout(() => {
      if (this.dead || this.root.destroyed || w.sprite.destroyed) return;
      w.act = { anim: w.cs?.attack ?? 'shoot', t: 0 };
      sfx.gunshot(this.spotOf(w)); sfx.gunshot(this.spotOf(w));
      this.swing(w, p, true);
      this.impactFx(w, p, true, 'gun');
      this.hitStop = Math.max(this.hitStop, 0.3); this.shakeT = Math.max(this.shakeT, 0.6); this.shakeA = Math.max(this.shakeA, 12);
      p.hp = 0; this.hooks.hp(0, p.maxHp);
      this.knockDown(p, w);
      this.die('beaten');
    }, 700);
  }
  /** 체력 1까지 제압된 영혼을 마을 둘레 바깥으로 내던진다 */
  private evict(by: Walker) {
    const p = this.player, r = this.zone.hell!.rest;
    const L = t();
    this.guardHostAt = -99;
    for (const g of this.walkers) if (g.gdef && g.target === p) { g.target = null; g.warnT = 0; }
    this.cancelActs();
    const dx = p.x - (r.i + 0.5), dy = p.y - (r.j + 0.5), d = Math.hypot(dx, dy) || 1;
    const far = r.r + 9;
    let spot: [number, number] | null = null;
    for (let n = 0; n < 8 && !spot; n++) {
      const s = randomWalkTileNear(this.zone, Math.floor(r.i + 0.5 + (dx / d) * far), Math.floor(r.j + 0.5 + (dy / d) * far), 3 + n, ['walk', 'lot', 'park', 'soi']);
      if (s && !this.nearRest(s[0] + 0.5, s[1] + 0.5, 7)) spot = s;
    }
    this.bubble(by, by.gdef!.line[lang()]);
    if (!spot) return;
    p.x = spot[0] + 0.5; p.y = spot[1] + 0.5; p.path = []; p.kb = undefined;
    p.act = { anim: 'hit', t: 0 }; p.pend = null;
    this.rippleAt(spot[0], spot[1]);
    this.shakeT = Math.max(this.shakeT, 0.3); this.shakeA = Math.max(this.shakeA, 5);
    this.hooks.say(by.gdef!.name[lang()], L.guardEvict);
  }
  /** 경비병의 기술: 재문지기 = 곤봉으로 내려쳐 크게 밀어냄 · 빈그릇귀 = 진흙 파문으로 비틀거리고 느려짐 · 봉랍귀 = 붉은 봉인 낙인 */
  private guardSpecial(g: Walker, to: Walker) {
    const sp = g.gdef!.special;
    if (sp === 'push') {
      const dx = to.x - g.x, dy = to.y - g.y, d = Math.hypot(dx, dy) || 1;
      to.kb = { dx: (dx / d) * 1.5, dy: (dy / d) * 1.5, t: 0.26 };
      this.gfx.push({ kind: 'slam', x: g.x + (dx / d) * 0.8, y: g.y + (dy / d) * 0.8, t: 0 });
    } else if (sp === 'mud') {
      to.slowT = 2.6;
      to.atkT = Math.max(to.atkT, 0.7); // 비틀거리는 동안 바로 치지 못한다
      this.gfx.push({ kind: 'mud', x: to.x, y: to.y, t: 0 });
    } else to.sealT = 5;
  }
  /** 경비병 효과 그리기 */
  private drawGuardFx(dt: number) {
    const lo = this.gfxLow, top = this.gfxTop;
    lo.clear(); top.clear();
    for (const e of this.gfx) e.t += dt;
    this.gfx = this.gfx.filter((e) => e.t < 0.7);
    for (const e of this.gfx) {
      const a = e.t / 0.7, [x, y] = iso(e.x, e.y);
      if (e.kind === 'slam') {
        const r = 10 + a * 46;
        lo.ellipse(x, y, r, r / 2).stroke({ color: 0xd8ccb0, width: 3 * (1 - a) + 1, alpha: 1 - a });
        lo.ellipse(x, y, r * 0.6, r * 0.3).fill({ color: 0x6a5a4a, alpha: 0.35 * (1 - a) });
        for (let k = 0; k < 6; k++) { const an = k * 1.05 + 0.3; lo.moveTo(x, y).lineTo(x + Math.cos(an) * r * 0.7, y + Math.sin(an) * r * 0.35).stroke({ color: 0x2a2018, width: 1.5, alpha: 1 - a }); }
      } else {
        for (const k of [0, 0.35]) { const b = Math.max(0, a - k) / (1 - k); if (b <= 0) continue; const r = 8 + b * 34; lo.ellipse(x, y, r, r / 2).stroke({ color: 0x6a5232, width: 3, alpha: 0.85 * (1 - b) }); }
        lo.ellipse(x, y, 16, 7).fill({ color: 0x4a3a22, alpha: 0.5 * (1 - a) });
      }
    }
    for (const w of this.walkers) {
      if (w.down > 0) { w.slowT = 0; w.sealT = 0; w.burnT = 0; continue; }
      if (w.burnT && w.burnT > 0) { // 44차 불화살: 0.5초마다 타오른다 (잡으면 내 몫)
        w.burnT -= dt; w.burnAcc = (w.burnAcc ?? 0) + dt;
        const [x, y0] = iso(w.x, w.y), y = y0 - 30 * bk(w);
        for (let k = 0; k < 3; k++) { const fy = y - ((this.time * 40 + k * 9) % 18); top.ellipse(x - 5 + k * 5, fy, 2.2, 3.4).fill({ color: k % 2 ? 0xffb030 : 0xff5a1a, alpha: 0.8 }); }
        if (w.burnAcc >= 0.5) {
          w.burnAcc -= 0.5;
          const d = Math.max(1, Math.round((w.burnDps ?? 2) * 0.5));
          w.hp = Math.max(0, w.hp - d); w.barT = 5;
          if (w.mdef) w.pdmg = (w.pdmg ?? 0) + d;
          if (w.mdef || w.fb) this.noteDmg(w, this.meId(), d); // 69차
          if (w.hp <= 0) { w.burnT = 0; this.knockDown(w, this.player); continue; }
        }
      }
      if (w.slowT && w.slowT > 0) {
        w.slowT -= dt;
        const [x, y] = iso(w.x, w.y);
        lo.ellipse(x, y + 1, 13, 5).fill({ color: 0x4a3a22, alpha: 0.6 });
        lo.ellipse(x - 4, y, 3, 1.5).fill({ color: 0x8a6a42, alpha: 0.7 });
      }
      if (w.sealT && w.sealT > 0) {
        w.sealT -= dt;
        const [x, y0] = iso(w.x, w.y), y = y0 - 58 * bk(w), sp = this.time * 2.2;
        top.circle(x, y, 8).fill(0x8a1a12).stroke({ color: 0xc9a23e, width: 1.5 });
        top.circle(x, y, 5).stroke({ color: 0xff5a3a, width: 1 });
        for (let k = 0; k < 4; k++) { const an = sp + k * Math.PI / 2; top.moveTo(x, y).lineTo(x + Math.cos(an) * 4.5, y + Math.sin(an) * 4.5).stroke({ color: 0xffb08a, width: 1 }); }
        for (let k = 0; k < 5; k++) { const an = -sp * 0.6 + k * 1.2566; top.circle(x + Math.cos(an) * 11, y + Math.sin(an) * 11, 1.2).fill({ color: 0xc9a23e, alpha: 0.8 }); }
      }
    }
  }
  /** 탈루스: 자리에서 노름판을 지키다가, 악마(괴물)가 7칸 안에 들어오면 산탄총 한 방에 쓰러뜨린다 */
  private thinkTalus(w: Walker, dt: number) {
    const p = this.player;
    w.shotT = Math.max(0, (w.shotT ?? 0) - dt);
    w.target = null; w.path = [];
    let best: Walker | null = null, bd = 7;
    for (const m of this.walkers) {
      if (!m.mdef || m.mdef.boss || m.fb || m.down > 0) continue;
      const d = Math.hypot(m.x - w.x, m.y - w.y);
      if (d < bd) { bd = d; best = m; }
    }
    if (best) {
      w.dir = dirFromTile(best.x - w.x, best.y - w.y, w.dir, !!w.cs?.eight, 0.03);
      if (w.shotT <= 0 && (!w.act || w.act.anim !== 'shoot')) {
        w.shotT = 1.5;
        const tg = best;
        w.act = { anim: w.cs?.attack ?? 'shoot', t: 0 };
        setTimeout(() => {
          if (w.sprite.destroyed || tg.down > 0 || tg.sprite.destroyed) return;
          sfx.gunshot(this.spotOf(w)); sfx.gunshot(this.spotOf(w));
          this.swing(w, tg, true);
          if (tg.isPlayer) { this.shakeT = Math.max(this.shakeT, 0.12); this.shakeA = Math.max(this.shakeA, 2.5); } // 45차 후속: 탈루스가 남을 쏠 때는 내 화면을 흔들지 않는다
          const [bx, by] = iso(tg.x, tg.y);
          for (let k = 0; k < 14; k++) { const a = Math.random() * Math.PI * 2, v = 60 + Math.random() * 90; this.sparks.push({ x: bx, y: by - 26, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.7 - 20, t: 0.2 + Math.random() * 0.12, col: k % 3 ? 0x9a1a10 : 0xffd27a }); }
          this.impactFx(w, tg, true, 'gun');
          tg.hp = 0;
          this.knockDown(tg, w);
          if (Math.random() < 0.5) this.bubble(w, t().talusShoot[Math.floor(Math.random() * t().talusShoot.length)]);
        }, 180);
      }
      return;
    }
    // 가까이 온 사람은 돌아본다
    if (Math.hypot(p.x - w.x, p.y - w.y) < 5) w.dir = dirFromTile(p.x - w.x, p.y - w.y, w.dir);
  }

  /** 경비병의 평소 행동: 순찰 → 감지 → 개입 → 복귀 */
  private thinkGuard(w: Walker, moving: boolean, dt: number) {
    const p = this.player, L = t();
    // 93차 직원 전용 문 경비병: 제자리를 지키고 다가오는 이를 본다 · 내려가려고 붙은 싸움(duel)은 한쪽이 넘어질 때까지
    if (w.staffGuard) {
      if (w.duel) {
        if (this.dead || p.hp <= Math.max(1, p.maxHp * 0.05)) { w.duel = false; w.target = null; w.path = []; this.bubble(w, L.sgDuelLose); this.hooks.staffDuel?.(false); return; }
        if (w.target !== p) { w.target = p; w.repathT = 0; }
        this.guardHostAt = this.time;
        return;
      }
      if (w.target) return;
      if (!moving && Math.hypot(w.x - w.home[0] - 0.5, w.y - w.home[1] - 0.5) > 0.6) { const path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), w.home[0], w.home[1]); if (path) { w.speed = 0.8; w.path = path; } return; }
      if (!moving) { w.speed = 0; if (Math.hypot(p.x - w.x, p.y - w.y) < 6) w.dir = dirFromTile(p.x - w.x, p.y - w.y, w.dir); }
      return;
    }
    if (w.tempUntil && this.time > w.tempUntil && w.target !== p) { this.removeWalker(w); return; } // 80차: 소란 때 몰려온 경비병
    if (this.raid && !w.target) { w.path = []; return; } // 습격 중: 휴전 협약대로 지켜보기만 한다 (자기를 친 자에게만 맞선다)
    if (w.hp < w.maxHp && !w.target) w.hp = Math.min(w.maxHp, w.hp + w.maxHp * 0.03 * dt);
    // 경고 중: 1초 동안 노려보다가, 그동안에도 싸움이 이어졌으면 제압하러 간다
    if (w.warnT && w.warnT > 0) {
      w.warnT -= dt;
      w.dir = dirFromTile(p.x - w.x, p.y - w.y, w.dir);
      if (w.warnT <= 0 && this.time - this.guardHostAt < 3 && !this.dead) w.target = p;
      return;
    }
    // 61차 후속: 정벌이 10분을 넘기면 경비병이 천국의 존재를 몰아낸다 (마을에서도)
    if (this.crusade?.hostile && !this.dead && w.down <= 0) {
      if (w.target !== p && Math.hypot(p.x - w.x, p.y - w.y) < 14) { w.target = p; w.repathT = 0; const sh = L.crusadeGuardShout; if (Math.random() < 0.7) this.bubble(w, sh[Math.floor(Math.random() * sh.length)]); }
      if (w.target === p) return;
    }
    // 114차: 달아난 이는 끝까지 쫓지 않는다 — 18칸 넘게 벌어지면 단념하고, 다시 보지 않는 한 다음에 덤비지 않는다
    if (w.target === p && !this.dead && !this.crusade?.hostile && Math.hypot(p.x - w.x, p.y - w.y) > GUARD_GIVEUP) {
      w.target = null; w.path = [];
      this.bubble(w, L.guardLost[Math.floor(Math.random() * L.guardLost.length)]);
      return;
    }
    // 사람에 대한 적대는 마지막 싸움 뒤 3초면 풀린다
    if (w.target === p && (this.time - this.guardHostAt > 3 || this.dead)) {
      w.target = null;
      this.bubble(w, L.guardCalm[Math.floor(Math.random() * L.guardCalm.length)]);
    }
    // 마을과 둘레(울타리 밖 6칸)에 들어온 괴물을 잡는다
    if (!w.target && Math.random() < dt * 5) {
      let best: Walker | null = null, bd = 15;
      for (const m of this.walkers) {
        if (!m.mdef || m.fb || m.mirror || m.insitor || m.down > 0 || !(this.nearRest(m.x, m.y, 6) || (m.target === p && this.nearRest(m.x, m.y, 12)))) continue; // 78차: 나를 노리는 괴물이면 울타리 밖 12칸까지 도우러 온다 // 31차: 필드 보스는 경비병이 건드리지 않는다 (영혼들이 잡는 것)
        const d = Math.hypot(m.x - w.x, m.y - w.y);
        if (d < bd) { bd = d; best = m; }
      }
      if (best) { w.target = best; w.repathT = 0; if (Math.random() < 0.6) this.bubble(w, L.guardShout[Math.floor(Math.random() * L.guardShout.length)]); }
    }
    if (w.target || moving) return;
    w.wait -= dt;
    if (w.wait > 0) return;
    w.wait = 2.5 + Math.random() * 3;
    const pts = this.patrolOf(w.post ?? 0);
    const k = (w.patrolK ?? 0) % pts.length;
    w.patrolK = k + 1;
    // 60차 3단계 후속: 순찰 자리에 노점 · 앉은 영혼이 서 있으면 바로 옆 빈칸으로 (그 칸에 들어가려다 제자리걸음하던 것)
    let [gi, gj] = pts[k];
    const taken = (i: number, j: number) => this.walkers.some((o) => o !== w && !o.isPlayer && this.anchored(o) && Math.floor(o.x) === i && Math.floor(o.y) === j);
    if (taken(gi, gj)) { const alt = ([[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]] as const).map(([a, b]) => [gi + a, gj + b] as [number, number]).find(([i, j]) => walkable(this.zone, i, j) && !taken(i, j)); if (!alt) return; [gi, gj] = alt; }
    const path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), gi, gj);
    if (path) w.path = path;
  }

  /** 층의 길 그림: 위층 길(3층 나루터 · 2층 늪 여울 · 1층은 골목 끝 건물) + 남쪽 끝에서 아래로 내려가는 돌계단 */
  private drawFeatures() {
    const h = this.zone.hell;
    if (!h) return;
    const g = this.featureG;
    g.clear();
    if (h.exit === 'ferry') this.drawFerry(g, h);
    else if (h.exit === 'ford') this.drawFord(g, h);
    if (!h.vista?.down) this.drawStairsDown(g, h); // 94차: 낭떠러지 지형이 계단을 그린다
    g.zIndex = 0.5;
    if (this.bossDown && !this.litPath) this.makeLitPath(false);
  }
  /** 44차: 층주가 쓰러지면 층주의 자리에서 위층 길까지 빛이 켜진다 (쓰러진 순간엔 층주 쪽에서부터 차례로 번진다) */
  private litPath: { g: Graphics; pts: [number, number][]; t: number } | null = null;
  private makeLitPath(reveal: boolean) {
    const h = this.zone.hell;
    if (!h || this.zone.interior) return;
    const a = this.nearestWalkable(h.boss.i, h.boss.j + 1) ?? [h.boss.i, h.boss.j];
    const sU = h.safes?.find((q) => q.kind === 'stairUp');
    const b = this.nearestWalkable(sU ? sU.i : h.up.i, sU ? sU.j : h.up.j + 2) ?? [h.up.i, h.up.j];
    const path = findPath(this.zone, a[0], a[1], b[0], b[1]);
    if (!path?.length) return;
    const pts: [number, number][] = [[a[0], a[1]], ...path.map(([i, j]) => [i, j] as [number, number])];
    const g = new Graphics(); g.blendMode = 'add'; g.zIndex = 0.6; g.eventMode = 'none';
    this.objects.addChild(g);
    this.litPath = { g, pts, t: reveal ? 0 : 99 };
  }
  private updateLitPath(dt: number) {
    const lp = this.litPath;
    if (!lp) return;
    if (lp.g.destroyed) { this.litPath = null; return; }
    lp.t += dt;
    const g = lp.g;
    g.clear();
    const T = this.time;
    lp.pts.forEach(([i, j], k) => {
      const on = Math.min(1, Math.max(0, (lp.t * 14 - k) / 4)); // 쓰러진 순간: 초당 14칸씩 번진다
      if (on <= 0) return;
      const [x, y] = iso(i + 0.5, j + 0.5);
      const a = (0.35 + 0.25 * Math.sin(T * 3 - k * 0.45)) * on;
      g.ellipse(x, y, 26, 12).fill({ color: 0xffc860, alpha: a * 0.45 });
      g.ellipse(x, y, 12, 5.5).fill({ color: 0xfff0b0, alpha: a * 0.7 });
      if (k % 3 === 0) { const fy = y - 6 - ((T * 18 + k * 7) % 22); g.rect(x - 1, fy, 2, 2).fill({ color: 0xffe8a0, alpha: a }); }
    });
  }
  /** 44차 층주가 쓰러지는 순간: 길게 멈칫 · 크게 흔들림 · 하얀 번쩍임 · 금빛 불티 */
  private bossFallFx(w: Walker) {
    this.hitStop = Math.max(this.hitStop, 0.5);
    this.shakeT = Math.max(this.shakeT, 1.1); this.shakeA = Math.max(this.shakeA, 14);
    this.burst(w.x, w.y, 0xffd27a, 60);
    this.burst(w.x, w.y, 0xffffff, 30);
    sfx.gateOpen();
    if (this.litPath) { this.litPath.g.destroy(); this.litPath = null; }
    this.makeLitPath(true);
  }

  /** 2층 늪 여울: 갈대 사이 징검돌·널빤지 길, 두개골 등을 단 길잡이 말뚝, 북쪽 끝은 짙은 안개. 구르마의 진흙 웅덩이 */
  private drawFord(g: Graphics, h: NonNullable<Zone['hell']>) {
    const [bx, by] = iso(h.boss.i + 0.5, h.boss.j + 0.5);
    g.ellipse(bx, by, 70, 34).fill({ color: 0x2a2414, alpha: 0.75 });
    g.ellipse(bx - 8, by + 4, 44, 20).fill({ color: 0x3a3018, alpha: 0.7 });
    for (let k = 0; k < 9; k++) { const a = k * 0.7; g.ellipse(bx + Math.cos(a) * 46, by + Math.sin(a) * 20, 5, 2).fill({ color: 0x5a4a28, alpha: 0.8 }); }
    // 길잡이 말뚝 (여울 양옆, 여섯 칸마다): 끝에 매단 두개골 등
    for (let j = h.up.j + 3; j < h.boss.j - 5; j += 6) {
      const wob = fordWob(j);
      for (const di of [-1, 2]) {
        const [x, y] = iso(h.up.i + wob + di + 0.5, j + 0.5);
        g.rect(x - 1.5, y - 26, 3, 28).fill(0x2a2216);
        g.circle(x, y - 28, 3).fill(0xd8ccb0);
        g.rect(x - 1.5, y - 29, 1, 1).fill(0x1a1410).rect(x + 0.5, y - 29, 1, 1).fill(0x1a1410);
        g.circle(x, y - 28, 6).fill({ color: 0xb8e06a, alpha: 0.18 });
      }
    }
    // 북쪽 끝: 늪 안개 (건너편이 보이지 않는다)
    for (let k = 0; k < 14; k++) {
      const [x, y] = iso(h.up.i - 6 + k * 1.1, h.up.j + (k % 3) * 0.6);
      g.ellipse(x, y - 6, 46, 18).fill({ color: 0x8a9a7a, alpha: 0.13 });
    }
  }

  /** 남쪽 끝 돌계단: 마을 쪽 계단 머리에서 맵 가장자리 너머 어둠으로 내려간다 (양옆 돌난간·횃불) */
  /**
   * 69차: 아래층 계단은 땅을 파고 내려가는 큰 구덩이 — 계단 머리(횃불 둘)에서부터 디딤돌이 한 칸에 한 단씩 깊어지고,
   * 계단 몸통의 오른쪽 옆면은 구덩이 바닥까지 이어진 돌 기둥으로 보인다. 구덩이의 뒤 벽(북쪽) · 왼쪽 벽은 켜켜이 쌓인 지층이
   * 아래로 갈수록 어두워지고, 바닥 깊은 곳에서 붉은 불빛이 희미하게 올라온다. 오른쪽 가장자리의 바위턱이 계단 아래를 가린다.
   * 바다로 둘린 층(3 · 4 · 7 · 13층)은 바위 대신 다듬은 돌을 쌓은 우물 같은 둘레
   */
  // ───────── 94차 층 끝 지형: 위층 길 뒤로 솟은 산(계단이 산을 타고 오른다) · 아래층 계단 앞의 낭떠러지 ─────────
  private vistaUp: NonNullable<HellInfo['vista']>['up'] | null = null;
  private vistaLook = 0;
  private shardGlows: Sprite[] = [];
  private buildVistas() {
    const h = this.zone.hell;
    if (!h?.vista || this.zone.interior) return;
    const th = floorDef(h.floor).theme;
    const above = floorDef(Math.max(1, h.floor - 1)).theme, below = floorDef(Math.min(13, h.floor + 1)).theme;
    for (const plan of [h.vista.up, h.vista.down]) {
      if (!plan) continue;
      if (plan.kind === 'up') this.vistaUp = plan;
      const v = vistaCached(h.floor, plan.kind, () => vistaParts(plan, h.floor, th, this.zone.H, above, below));
      v.parts.forEach((q, n) => {
        const tx = v.tex[n];
        if (q.z !== null || !q.keys) {
          const sp = new Sprite(tx); sp.position.set(q.x, q.y); sp.scale.set(1 / q.scale); sp.zIndex = q.z ?? -0.6; sp.eventMode = 'none';
          this.objects.addChild(sp);
          return;
        }
        // 띠마다 앞뒤 순서 (계단 오른쪽 바위가 계단 위의 사람을 가린다)
        const W2 = tx.source.width, H2 = tx.source.height, SW = 32 * q.scale;
        for (let k = 0; k < q.keys.length; k++) {
          if (q.keys[k] < -1e8) continue;
          const cx = k * SW, w2 = Math.min(SW, W2 - cx);
          if (w2 <= 0) break;
          const sp = new Sprite(new Texture({ source: tx.source, frame: new Rectangle(cx, 0, w2, H2) }));
          sp.position.set(q.x + cx / q.scale, q.y); sp.scale.set(1 / q.scale); sp.zIndex = q.keys[k]; sp.eventMode = 'none';
          this.objects.addChild(sp);
        }
      });
    }
  }
  /** 94차: 계단 오르기 한 걸음 — 남은 거리가 fade 안이면 흐려지고, 다 가면 done (영혼은 사라진다) */
  private stepClimb(w: Walker, dt: number): boolean {
    const c = w.climb!;
    const pt = c.pts[c.k];
    if (!pt) { const done = c.done; w.climb = undefined; if (w.isPlayer) { w.sprite.alpha = 0; w.path = []; } else this.removeWalker(w); done?.(); return false; }
    const dx = pt[0] - w.x, dy = pt[1] - w.y, dist = Math.hypot(dx, dy), step = c.speed * dt;
    w.dir = dirFromTile(dx, dy, w.dir);
    if (dist <= step) { w.x = pt[0]; w.y = pt[1]; c.k++; } else { w.x += (dx / dist) * step; w.y += (dy / dist) * step; }
    let left = Math.max(0, dist - step);
    for (let q = c.k + 1; q < c.pts.length; q++) left += Math.hypot(c.pts[q][0] - c.pts[q - 1][0], c.pts[q][1] - c.pts[q - 1][1]);
    if (c.fade > 0) w.sprite.alpha = Math.max(0, Math.min(1, left / c.fade));
    return true;
  }
  /** 94차: 위층 계단을 오른다 — 계단 세 줄 가운데로 다가가 여섯 단쯤 오르며 위층 빛 속으로 흐려진다 */
  climbUp(): Promise<void> {
    const v = this.vistaUp, p = this.player;
    if (!v?.stair || this.zone.interior || this.dead) return Promise.resolve();
    const x = v.ci + 0.5 + Math.max(-0.5, Math.min(0.5, (p.x - (v.ci + 0.5)) * 0.5));
    p.path = []; p.target = null; this.kite = false;
    return new Promise((res) => { p.climb = { pts: [[x, v.at + 1.5], [x, v.at - 4]], k: 0, speed: 2.3, fade: 2.4, done: res }; setTimeout(() => { if (p.climb) { p.climb = undefined; res(); } }, 6000); });
  }
  /** 94차: 위층 계단에 올라선 사람은 단 높이만큼 떠오른다 (계단 세 줄 안 · 산이 시작되는 줄부터) */
  private stairRise(x: number, y: number): number {
    const v = this.vistaUp;
    if (!v?.stair || this.zone.interior) return 0;
    if (Math.abs(x - (v.ci + 0.5)) > 1.7 || y >= v.at + 1) return 0;
    return (v.at + 1 - y) * VISTA_UP_SS;
  }
  private static STAIR_STEP = 10;
  private stairDrop(x: number, y: number): number {
    const h = this.zone.hell;
    if (!h || this.zone.interior) return 0;
    const D = h.down;
    if (Math.abs(x - (D.i + 0.5)) > 1.7 || y < D.j + 1) return 0;
    return (y - (D.j + 1)) * WorldScene.STAIR_STEP;
  }
  private drawStairsDown(g: Graphics, h: NonNullable<Zone['hell']>) {
    const D = h.down, H = this.zone.H, th = floorDef(h.floor).theme;
    const sea = th === 'market' || th === 'forge' || th === 'prison' || th === 'abyss';
    const pal = th === 'market' ? [0x5a3028, 0x42221c, 0x2a1612] : th === 'forge' ? [0x5a4a3e, 0x3e3028, 0x281c16] : th === 'prison' || th === 'abyss' ? [0x4a4a56, 0x34343e, 0x202028] : th === 'swamp' ? [0x5a5c4e, 0x44463a, 0x2c2e26] : [0x625c56, 0x4a4540, 0x34302c];
    const hs = (a: number, b: number) => { let x = (a * 374761393 + b * 668265263 + h.floor * 97) | 0; x = Math.imul(x ^ (x >>> 13), 1274126177); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
    const mix = (c: number, k: number) => { const t2 = Math.max(0, Math.min(1, k)); const r = ((c >> 16) & 255) * (1 - t2) + 5 * t2, gg = ((c >> 8) & 255) * (1 - t2) + 3 * t2, b = (c & 255) * (1 - t2) + 3 * t2; return (Math.round(r) << 16) | (Math.round(gg) << 8) | Math.round(b); };
    const STEP = WorldScene.STAIR_STEP, top = D.j + 1, bot = H + 5, R = 4.3;
    const DEPTH = (bot - top) * STEP + 90;
    const P = (i: number, j: number, dz = 0): [number, number] => { const [x, y] = iso(i, j); return [x, y + dz]; };
    // 둘레(땅 높이): 뒤(북) 가장자리 서 → 동, 오른쪽(동) 가장자리 북 → 남, 왼쪽(서) 가장자리 남 → 북
    const north: [number, number][] = [], east: [number, number][] = [], west: [number, number][] = [];
    for (let k = 0; k <= 17; k++) { const i = D.i + 0.5 - R + (k / 17) * 2 * R, mid = Math.abs(i - D.i - 0.5) < 1.6; north.push([i, top + (mid ? 0 : (hs(k, 1) - 0.5) * 0.5 + 0.1)]); }
    for (let j = top; j <= bot; j += 0.5) east.push([D.i + 0.5 + R + (hs(Math.round(j * 2), 2) - 0.5) * 0.6, j]);
    for (let j = bot; j >= top; j -= 0.5) west.push([D.i + 0.5 - R + (hs(Math.round(j * 2), 3) - 0.5) * 0.6, j]);
    // ① 구덩이 입: 칠흑
    const mouth = [...north, ...east, ...west].flatMap(([i, j]) => P(i, j));
    g.poly(mouth).fill({ color: 0x060303 });
    // ② 뒤 벽 · 왼쪽 벽: 지층 띠 (아래로 갈수록 어둡게)
    const BANDS = 7;
    const wall = (pts: [number, number][], shade: number) => {
      for (let n = 0; n + 1 < pts.length; n++) {
        const [ai, aj] = pts[n], [bi, bj] = pts[n + 1];
        for (let k = 0; k < BANDS; k++) {
          const z0 = (k / BANDS) * DEPTH * 0.62, z1 = ((k + 1) / BANDS) * DEPTH * 0.62;
          const base = k % 2 ? pal[1] : pal[0];
          const col = mix(base, 0.18 + shade + (k / BANDS) * 0.9 + (hs(n, k + 10) - 0.5) * 0.12);
          g.poly([...P(ai, aj, z0), ...P(bi, bj, z0), ...P(bi, bj, z1), ...P(ai, aj, z1)]).fill({ color: col });
        }
        // 벽에 박힌 돌 · 금
        if (hs(n, 40) < 0.5) { const [x, y] = P((ai + bi) / 2, (aj + bj) / 2, 8 + hs(n, 41) * 30); g.ellipse(x, y, 3 + hs(n, 42) * 3, 2).fill({ color: mix(pal[0], 0.1) }); }
      }
    };
    wall(north, 0);
    wall(west.slice().reverse(), 0.12);
    // ③ 바닥 깊은 곳의 붉은 기운
    { const [x, y] = P(D.i + 0.5, (top + bot) / 2, DEPTH * 0.55); for (let k = 0; k < 4; k++) g.ellipse(x, y, 70 - k * 14, 26 - k * 5).fill({ color: 0xb8300e, alpha: 0.06 + k * 0.025 }); }
    // ④ 계단: 한 칸에 한 단씩 내려가는 디딤돌 · 앞 턱 · 오른쪽 옆면(바닥까지 이어진 돌 몸통)
    const i0 = D.i - 1, i1 = D.i + 2;
    for (let j = D.j - 1; j < bot; j++) {
      const z = Math.max(0, (j - top) * STEP), dk = Math.min(1, z / (DEPTH * 0.5));
      const a = j >= H + 3 ? Math.max(0, 1 - (j - H - 2) * 0.4) : 1;
      if (a <= 0) break;
      const z2 = Math.max(0, (j + 1 - top) * STEP);
      if (j >= top) g.poly([...P(i1, j, z), ...P(i1, j + 1, z2), ...P(i1, j + 1, z2 + DEPTH * 0.6), ...P(i1, j, z + DEPTH * 0.6)]).fill({ color: mix(pal[2], 0.25 + dk * 0.7), alpha: a }); // 옆면
      g.poly([...P(i0, j, z), ...P(i1, j, z), ...P(i1, j + 1, z), ...P(i0, j + 1, z)]).fill({ color: mix(j % 2 ? pal[0] : pal[1], dk * 0.85), alpha: a }); // 디딤판
      if (z2 > z) g.poly([...P(i0, j + 1, z), ...P(i1, j + 1, z), ...P(i1, j + 1, z2), ...P(i0, j + 1, z2)]).fill({ color: mix(pal[2], 0.1 + dk * 0.85), alpha: a }); // 앞 턱
      const [lx, ly] = P(i0, j + 1, z), [rx, ry] = P(i1, j + 1, z);
      g.moveTo(lx, ly).lineTo(rx, ry).stroke({ color: 0x120c0a, width: 1, alpha: a * 0.7 });
      // 난간 기둥 (양쪽)
      if (j >= D.j && j % 2 === 0) for (const si of [i0, i1]) { const [x, y] = P(si, j + 0.5, z); g.rect(x - 2, y - 13, 4, 13).fill({ color: mix(pal[1], dk * 0.8), alpha: a }).rect(x - 2, y - 13, 4, 2).fill({ color: mix(pal[0], dk * 0.6), alpha: a }); }
    }
    // ⑤ 오른쪽 가장자리 바위턱 (계단 아래쪽을 가린다) · 뒤 가장자리의 바위 · 바다 층은 다듬은 돌 둘레
    const lip = (i: number, j: number, k: number) => {
      const [x, y] = P(i, j);
      if (sea) { const w2 = 9 + hs(k, 5) * 4; g.poly([x - w2, y - 1, x, y - 6, x + w2, y - 1, x, y + 4]).fill({ color: pal[0] }); g.poly([x - w2, y - 1, x, y + 4, x, y + 9, x - w2, y + 4]).fill({ color: pal[1] }); g.poly([x, y + 4, x + w2, y - 1, x + w2, y + 4, x, y + 9]).fill({ color: pal[2] }); return; }
      const rr = 5 + hs(k, 6) * 7, hh = 4 + hs(k, 7) * 8;
      g.poly([x - rr, y + 2, x - rr * 0.6, y - hh, x + rr * 0.3, y - hh * 1.1, x + rr, y + 1, x + rr * 0.4, y + 5, x - rr * 0.5, y + 5]).fill({ color: mix(pal[1], 0.05) });
      g.poly([x - rr * 0.6, y - hh, x + rr * 0.3, y - hh * 1.1, x + rr * 0.1, y - hh * 0.4, x - rr * 0.4, y - hh * 0.5]).fill({ color: pal[0] });
    };
    east.forEach(([i, j], k) => { if (j < H + 3) lip(i, j, k); });
    north.forEach(([i, j], k) => { if (Math.abs(i - D.i - 0.5) > 1.8) lip(i, j - 0.15, k + 50); });
    west.forEach(([i, j], k) => { if (j < H + 3 && k % 2) lip(i, j, k + 90); });
    // 아래쪽 어둠: 지도 끝 너머로 구덩이가 사라지는 곳
    const [ex, ey] = P(D.i + 0.5, H + 4);
    for (let k = 0; k < 5; k++) g.ellipse(ex, ey + 20, 140 - k * 20, 60 - k * 9).fill({ color: 0x050202, alpha: 0.2 });
    // 계단 머리의 횃불 둘
    for (const side of [-2.1, 2.1]) {
      const [x, y] = iso(D.i + 0.5 + side, D.j - 0.2);
      g.rect(x - 1.5, y - 26, 3, 26).fill(0x2a1c14);
      g.ellipse(x, y - 30, 3.5, 5).fill(0xff8a2a).ellipse(x, y - 31, 1.8, 3).fill(0xffd26a);
    }
  }

  /** 여울 끝(위층)·계단 끝(아래층)을 밟으면 저절로: 한 번 일어나면 그 자리를 떠났다 돌아와야 다시 */
  private edgeArm = { up: true, down: true };
  private edgeWalk(p: Walker, dt: number) {
    void dt;
    if (this.dead) return;
    const h = this.zone.hell!;
    const i = Math.floor(p.x), j = Math.floor(p.y);
    const atUp = (h.exit === 'ford' && j <= h.up.j + 1 && Math.abs(i - h.up.i - 0.5) <= 2.5) || (h.exit === 'gate' && j <= h.up.j && Math.abs(i - h.up.i) <= 1); // 93차: 거대한 문의 문턱
    const atDown = j >= this.zone.H - 2 && Math.abs(i - h.down.i) <= 1;
    if (atUp && this.edgeArm.up) { this.edgeArm.up = false; p.path = []; this.hooks.hellAct('up'); }
    if (!atUp && j > h.up.j + 3) this.edgeArm.up = true;
    if (atDown && this.edgeArm.down) { this.edgeArm.down = false; p.path = []; this.hooks.hellAct('down'); }
    if (!atDown && j < this.zone.H - 4) this.edgeArm.down = true;
  }

  /** 땅에서 솟은 손들이 주인공을 붙잡는다 (1층 골목 끝, 환생 로비 앞). on=false 면 천천히 가라앉는다 */
  private handsG = new Graphics();
  private hands: { a: number; r: number; t: number; h: number; sw: number }[] = [];
  private handsOn = false;
  handsFx(on: boolean) {
    this.handsOn = on;
    if (on && !this.hands.length) {
      this.hands = Array.from({ length: 14 }, (_, k) => ({ a: (k / 14) * Math.PI * 2 + Math.random() * 0.3, r: 0.45 + Math.random() * 0.9, t: -k * 0.07, h: 30 + Math.random() * 26, sw: Math.random() * 6 }));
      if (!this.handsG.parent) this.objects.addChild(this.handsG);
      this.shakeT = Math.max(this.shakeT, 0.4); this.shakeA = Math.max(this.shakeA, 3);
      this.player.path = [];
    }
  }
  private drawHands(dt: number) {
    const g = this.handsG;
    if (!this.hands.length) return;
    g.clear();
    const p = this.player;
    let alive = false;
    for (const hd of this.hands) {
      hd.t += this.handsOn ? dt : -dt * 1.5;
      const grow = Math.max(0, Math.min(1, hd.t / 0.7));
      if (grow > 0) alive = true;
      if (grow <= 0) continue;
      const bx0 = p.x + Math.cos(hd.a) * hd.r, by0 = p.y + Math.sin(hd.a) * hd.r * 0.8;
      const [bx, by] = iso(bx0, by0);
      const [px, py] = iso(p.x, p.y);
      const lean = (px - bx) * 0.45, h = hd.h * grow;
      const sway = Math.sin(this.time * 2.2 + hd.sw) * 2;
      const tx = bx + lean + sway, ty = by - h;
      g.ellipse(bx, by, 10, 4.5).fill({ color: 0x0a0604, alpha: 0.85 * grow }); // 땅이 갈라진 구멍
      g.ellipse(bx, by, 6, 2.5).fill({ color: 0x5a1a08, alpha: 0.6 * grow });
      // 팔: 아래는 굵고 위로 갈수록 가늘다, 팔꿈치에서 한 번 꺾인다
      const ex = (bx + tx) / 2 - lean * 0.25, ey = (by + ty) / 2 + 2;
      g.moveTo(bx, by).lineTo(ex, ey).lineTo(tx, ty).stroke({ color: 0x140e0c, width: 9, join: 'round' });
      g.moveTo(bx, by).lineTo(ex, ey).lineTo(tx, ty).stroke({ color: 0x4e463e, width: 6, join: 'round' });
      g.moveTo(bx - 1, by).lineTo(ex - 1, ey).lineTo(tx - 1, ty).stroke({ color: 0x6e665c, width: 2, join: 'round' });
      // 손바닥과 휘어진 손가락 다섯 (주인공 쪽으로 움켜쥔다)
      g.ellipse(tx, ty - 3, 6, 5).fill(0x625a50).stroke({ color: 0x140e0c, width: 1.5 });
      const dirx = Math.sign(px - tx) || 1;
      for (let f = 0; f < 5; f++) {
        const fx = tx - 5 + f * 2.5, fy = ty - 7;
        g.moveTo(fx, fy).lineTo(fx + dirx * (3 + grow * 3), fy - 7 + grow * 3).lineTo(fx + dirx * (6 + grow * 3), fy - 2).stroke({ color: 0x140e0c, width: 3, join: 'round' });
        g.moveTo(fx, fy).lineTo(fx + dirx * (3 + grow * 3), fy - 7 + grow * 3).lineTo(fx + dirx * (6 + grow * 3), fy - 2).stroke({ color: 0x5a524a, width: 1.6, join: 'round' });
      }
    }
    g.zIndex = p.x + p.y + 0.02;
    if (!alive && !this.handsOn) { this.hands = []; g.clear(); }
  }

  private ferryG = new Graphics();
  private ferryGlow: Sprite | null = null;
  private drawFerry(g: Graphics, h: NonNullable<Zone['hell']>) {
    const ui = h.up.i, uj = h.up.j;
    // 부두: 널빤지와 기둥 (기슭 → 바다)
    for (let jj = 3; jj < uj; jj += 0.34) {
      const p = [iso(ui - 0.05, jj), iso(ui + 1.05, jj), iso(ui + 1.05, jj + 0.28), iso(ui - 0.05, jj + 0.28)].flat();
      g.poly(p).fill(((jj * 3) | 0) % 2 ? 0x4a3020 : 0x3e281a).stroke({ color: 0x1a0e08, width: 1 });
    }
    for (const [pi, pj] of [[ui - 0.05, 3], [ui + 1.05, 3], [ui - 0.05, uj - 1], [ui + 1.05, uj - 1]] as [number, number][]) {
      const [x, y] = iso(pi, pj);
      g.rect(x - 2, y - 14, 4, 18).fill(0x2a1810).rect(x - 2, y - 14, 1.5, 18).fill(0x4a3020);
    }
    // 나룻배: 부두 끝에 옆으로 댄 검은 배 (선체 옆면 → 갑판 → 뱃전 → 가로 널 → 노 → 고물의 붉은 등롱)
    const f = this.ferryG;
    f.clear();
    const bj0 = 1.2, bj1 = 2.5, ba = ui - 1.6, bb = ui + 2.4, bm = (bj0 + bj1) / 2;
    const rim = [iso(ba, bj0), iso(bb, bj0), iso(bb + 0.5, bm), iso(bb, bj1), iso(ba, bj1), iso(ba - 0.5, bm)];
    const lift = (p: number[], d: number) => [p[0], p[1] - d];
    f.poly([...lift(rim[3], 6), ...lift(rim[4], 6), ...lift(rim[5], 6), ...lift(rim[5], -4), ...lift(rim[4], -6), ...lift(rim[3], -6), ...lift(rim[2], -4), ...lift(rim[2], 6)]).fill(0x24140c).stroke({ color: 0x0e0604, width: 1 });
    f.poly(rim.flatMap((p) => lift(p, 6))).fill(0x3a2418).stroke({ color: 0x5a3a24, width: 1.5 });
    const inner = [iso(ba + 0.2, bj0 + 0.2), iso(bb - 0.1, bj0 + 0.2), iso(bb + 0.25, bm), iso(bb - 0.1, bj1 - 0.2), iso(ba + 0.2, bj1 - 0.2), iso(ba - 0.2, bm)];
    f.poly(inner.flatMap((p) => lift(p, 4))).fill(0x1a0e08);
    for (const ti of [ui - 0.6, ui + 0.6, ui + 1.6]) { const a = iso(ti, bj0 + 0.15), b = iso(ti, bj1 - 0.15); f.moveTo(a[0], a[1] - 6).lineTo(b[0], b[1] - 6).stroke({ color: 0x5a3a24, width: 3 }); }
    { const a = iso(ui + 0.2, bj1 - 0.2), b = iso(ui + 1.4, bj1 + 0.9); f.moveTo(a[0], a[1] - 7).lineTo(b[0], b[1] + 2).stroke({ color: 0x6a4a2a, width: 2 }); f.ellipse(b[0], b[1] + 3, 5, 2.5).fill(0x6a4a2a); }
    const [sx, sy] = iso(ba - 0.2, bm);
    f.moveTo(sx, sy - 6).lineTo(sx, sy - 40).stroke({ color: 0x2a1810, width: 2.5 });
    f.moveTo(sx, sy - 40).lineTo(sx + 9, sy - 40).stroke({ color: 0x2a1810, width: 2 });
    f.ellipse(sx + 9, sy - 32, 6, 8).fill(0xa8140e).stroke({ color: 0x3a0a06, width: 1 });
    f.rect(sx + 5, sy - 41, 8, 2).fill(0x2a1810).rect(sx + 5, sy - 25, 8, 2).fill(0x2a1810);
    for (let k = -5; k <= 5; k += 2.5) f.moveTo(sx + 3, sy - 32 + k).lineTo(sx + 15, sy - 32 + k).stroke({ color: 0x7a0e0a, width: 1 });
    if (!this.bossDown) {
      // 층주가 살아 있는 동안: 배는 쇠사슬로 부두 기둥에 묶여 있다
      const a = iso(ui - 0.05, 3), b = iso(ui - 0.4, bj1 - 0.1);
      for (let k = 0; k <= 8; k++) { const tq = k / 8; f.ellipse(a[0] + (b[0] - a[0]) * tq, a[1] - 10 + (b[1] - a[1] - 2) * tq + Math.sin(tq * Math.PI) * 6, 2.2, 1.4).stroke({ color: 0x8a8680, width: 1 }); }
    }
    f.zIndex = ui + bm + 0.4;
    if (!f.parent) this.objects.addChild(f);
    if (!this.ferryGlow) {
      const gl = new Sprite(this.glowTex());
      gl.anchor.set(0.5); gl.scale.set(0.8); gl.tint = 0xff3a2a; gl.blendMode = 'add';
      gl.position.set(sx + 9, sy - 32);
      this.lights.addChild(gl);
      this.glows.push({ s: gl, i: Math.floor(ba), j: Math.floor(bm) });
      this.ferryGlow = gl;
    }
  }

  // ───── 103차 13층 → 14층 계단 앞: 인시토르 ─────
  /** 계단(직원 전용 문) 7칸 안에 들어서면 한 번 — 쓰러뜨리기 전에는 멀어졌다(9칸 밖) 돌아오면 다시 */
  private insitorFired = false;
  private insitorPre = false;
  private watchInsitor() {
    if (!this.insitorPre) { this.insitorPre = true; if (this.hooks.insitorDue?.()) void charSet(INSITOR_LOOK, null); } // 솟아오르는 순간 그림이 비어 있지 않게 미리
    const st = this.zone.hell?.staff; if (!st || this.zone.interior) return;
    const p = this.player, d = Math.hypot(p.x - st.door.i - 0.5, p.y - st.door.j - 0.5);
    if (this.insitorFired) {
      const iw = this.walkers.find((w) => w.insitor && w.down <= 0);
      if (iw && !iw.untilHit && (this.dead || Math.hypot(p.x - iw.home[0], p.y - iw.home[1]) > 26)) { this.removeWalker(iw); return; } // 멀리 달아났거나 쓰러졌다 — 계단 앞으로 돌아가 다시 기다린다
      if (d > 9 && !iw) this.insitorFired = false;
      return;
    }
    if (this.dead || this.invisible || d > 7 || !this.hooks.insitorDue?.()) return;
    this.insitorFired = true;
    p.path = []; p.target = null;
    this.hooks.insitorEvent?.();
  }
  /** 계단 앞에 솟아오른다 (땅이 갈라지고 붉은 재가 터진다) — 말이 끝날 때까지는 서서 내려다본다 */
  spawnInsitor(): void {
    const st = this.zone.hell?.staff; if (!st) return;
    for (const w of this.walkers.filter((x) => x.insitor)) this.removeWalker(w);
    const p = this.player;
    let at: [number, number] | null = null, bd = Infinity;
    for (let dj = -2; dj <= 4; dj++) for (let di = -3; di <= 3; di++) {
      const i = st.door.i + di, j = st.door.j + dj;
      if (!walkable(this.zone, i, j)) continue;
      const dp = Math.hypot(i + 0.5 - p.x, j + 0.5 - p.y); if (dp < 3) continue;
      const k = Math.hypot(di, dj - 1.5) + Math.abs(dp - 4) * 0.3; if (k < bd) { bd = k; at = [i, j]; }
    }
    at ??= this.nearestWalkable(Math.floor(p.x) + 3, Math.floor(p.y) - 3);
    if (!at) return;
    const w = this.makeMonster(MONSTERS.insitor, at[0], at[1]);
    this.dress(w, INSITOR_LOOK, null, []);
    w.insitor = true; w.elite = false; w.size = MONSTERS.insitor.scale; w.maxHp = w.hp = 17000; w.home = [at[0], at[1]];
    w.target = null; w.path = []; w.wait = 1e9; w.untilHit = true; w.fbT = 6; w.dir = dirFromTile(p.x - w.x, p.y - w.y, 'sw');
    const tl = new Sprite(spadeTailTexture(0x1a1218, 0xff6a2a)); tl.anchor.set(SPADE_ANCHOR[0], SPADE_ANCHOR[1]); tl.scale.set(0.5); this.objects.addChild(tl);
    w.devTail = tl; w.tailY = 36;
    this.walkers.push(w);
    this.shakeT = Math.max(this.shakeT, 1.1); this.shakeA = Math.max(this.shakeA, 9);
    this.burst(w.x, w.y, 0xff4a1a, 46); this.burst(w.x, w.y, 0x1a0c0c, 30);
    sfx.groundCrack();
  }
  insitorAlive(): boolean { return this.walkers.some((w) => w.insitor && w.down <= 0); }
  /** 말이 끝났다 — 덤빈다 */
  insitorFight(): void {
    const w = this.walkers.find((x) => x.insitor && x.down <= 0); if (!w) return;
    w.untilHit = false; w.wait = 0; w.target = this.dead ? null : this.player; w.firstBy ??= w; w.atkT = 0.6; w.repathT = 0;
  }
  /** 103차 칠흑 구역의 막다른 길 (네 이웃 중 하나만 트인 칸) — 층마다 같은 자리 다섯 곳까지, 서로 7칸 넘게 떨어지게 */
  private lurkSpots: { i: number; j: number; dir: Dir }[] | null = null;
  private lurkT = 20;
  private lurkSpotsOf(): { i: number; j: number; dir: Dir }[] {
    if (this.lurkSpots) return this.lurkSpots;
    const h = this.zone.hell, d = h?.dark, W = this.zone.W, out: { i: number; j: number; dir: Dir }[] = [];
    if (!h || !d) return (this.lurkSpots = out);
    const cand: { i: number; j: number; dir: Dir; k: number }[] = [];
    for (let j = 1; j < this.zone.H - 1; j++) for (let i = 1; i < W - 1; i++) {
      if (!d[j * W + i] || !walkable(this.zone, i, j) || this.nearRest(i + 0.5, j + 0.5, 10)) continue;
      const open = ([[1, 0], [-1, 0], [0, 1], [0, -1]] as const).filter(([x, y]) => walkable(this.zone, i + x, j + y));
      if (open.length !== 1) continue;
      cand.push({ i, j, dir: dirFromTile(open[0][0], open[0][1], 'sw'), k: ((i * 73856093) ^ (j * 19349663) ^ (h.floor * 83492791)) >>> 0 });
    }
    cand.sort((a, b) => a.k - b.k);
    for (const c of cand) { if (out.length >= 5) break; if (out.every((o) => Math.hypot(o.i - c.i, o.j - c.j) > 7)) out.push({ i: c.i, j: c.j, dir: c.dir }); }
    return (this.lurkSpots = out);
  }
  /** 103차 숨은 악마: 그 층에서 가장 단단한 들판 악마 (떼 · 먼저 덤비지 않는 것은 빼고) — 비어 있는 자리 중 아무도 가까이 없는 곳에만 */
  private spawnLurkers() {
    if (this.netRole === 'guest' || !this.zone.hell?.dark || this.zone.interior) return;
    const def = floorDef(this.zone.hell.floor);
    const pool = def.monsters.map((k) => MONSTERS[k]).filter((m) => m && !m.swarm && !m.meek && !m.feign);
    if (!pool.length) return;
    const m = pool.reduce((a, b) => (b.hp > a.hp ? b : a));
    const bs = this.bodies();
    for (const sp of this.lurkSpotsOf()) {
      if (this.walkers.some((w) => w.lurk && w.home[0] === sp.i && w.home[1] === sp.j)) continue;
      if (bs.some((b) => Math.hypot(b.x - sp.i, b.y - sp.j) < 12)) continue; // 눈앞에서 솟지 않게
      const w = this.makeMonster(m, sp.i, sp.j);
      w.x = sp.i + 0.5; w.y = sp.j + 0.5; w.home = [sp.i, sp.j]; w.lurk = sp.dir; w.dir = sp.dir; w.wait = 1e9;
      this.walkers.push(w);
    }
  }
  /** 층마다 일반 괴물 3종 중 하나를 내 둘레(휴식 공간 밖)에 세운다 */
  private spawnMonster(existing?: Walker) {
    const h = this.zone.hell!;
    const p = this.netRole === 'host' ? this.leastBody() : this.player;
    const def = floorDef(h.floor);
    const field = h.spawns.filter(([i, j]) => !this.nearRest(i + 0.5, j + 0.5, 8)); // 경비병 둘레 밖 들판
    const near = field.filter(([i, j]) => { const d = Math.hypot(i - p.x, j - p.y); return d > 10 && d < 30; });
    const pool = near.length ? near : field.length ? field : h.spawns;
    const [i, j] = pool[Math.floor(Math.random() * pool.length)];
    const m = MONSTERS[def.monsters[Math.floor(Math.random() * def.monsters.length)]];
    if (existing) this.removeWalker(existing);
    // 54차 깊은 들판의 무리 우두머리: 층에 하나씩 · 셋~넷을 거느리고 · 쓰러뜨리면 작은 보물
    if (this.regionAt(i, j) === 1 && !this.walkers.some((x) => x.leader && x.down <= 0) && Math.random() < 0.3) {
      const lead = this.makeMonster(m, i, j);
      lead.leader = true; lead.size = (lead.size ?? 1) * 1.16; lead.maxHp = lead.hp = Math.round(lead.maxHp * 2.4); lead.speed *= 1.08;
      this.walkers.push(lead);
      for (let n = 0; n < 3 + (Math.random() < 0.5 ? 1 : 0); n++) {
        const to = randomWalkTileNear(this.zone, i, j, 3, ['lot', 'walk', 'soi', 'park']);
        if (!to) continue;
        const k = this.makeMonster(m, to[0], to[1]); k.packLead = lead; k.kid = true;
        this.walkers.push(k);
      }
      return;
    }
    this.walkers.push(this.makeMonster(m, i, j));
    // 26차: 떼로 나오는 것 (재충): 곁에 몇 마리 더
    const kids = this.walkers.filter((x) => x.kid && x.down <= 0).length;
    for (let n = 1; n < (m.swarm ?? 1) && kids + n <= 8; n++) {
      const to = randomWalkTileNear(this.zone, i, j, 2, ['lot', 'walk', 'soi', 'park']);
      if (!to) continue;
      const k = this.makeMonster(m, to[0], to[1]);
      k.kid = true;
      this.walkers.push(k);
    }
  }
  /** 52차: 지옥에서 베스크에게 빚을 졌으면 — 이승까지 장부를 들고 쫓아오는 수금원 (몇 분마다) */
  private beskT = 150 + Math.random() * 150;
  private updateBeskCollector(dt: number) {
    if (this.realm !== 'real' || this.zone.interior || this.netRole === 'guest' || this.dead) return;
    if ((this.beskT -= dt) > 0) return;
    this.beskT = 260 + Math.random() * 260;
    if (this.hooks.beskDebt() <= 0 || this.walkers.some((w) => w.besk && w.down <= 0)) return;
    const p = this.player;
    let s0: [number, number] | null = null;
    for (let n = 0; n < 10 && !s0; n++) { const c = randomWalkTileNear(this.zone, Math.floor(p.x), Math.floor(p.y), 14, ['walk', 'soi', 'cross']); if (c && Math.hypot(c[0] - p.x, c[1] - p.y) > 8) s0 = c; }
    if (!s0) return;
    const w = this.makeWalker(this.npcLook('thug', undefined, 'collector'), s0[0], s0[1], 'thug', this.npcWeapon('thug', 'collector'));
    this.makeGang(w, 'collector');
    w.besk = true; w.maxHp = w.hp = 520; w.target = this.player;
    this.walkers.push(w);
    const L = t();
    this.bubble(w, L.beskCollectCall[Math.floor(Math.random() * L.beskCollectCall.length)]);
    this.hooks.notice(L.beskCollectNotice);
  }
  /** 52차 지옥 엘리베이터: 가끔 층주 대신 관리자 악마가 내려 둘레를 훑어보고 다시 타 사라진다 (층주 자리 근처에 있을 때) */
  private admElevT = 200 + Math.random() * 200;
  private admElev: { e: { i: number; j: number; back: Graphics; front: Graphics }; t: number; w: Walker | null; dinged: boolean; said: boolean; back: boolean } | null = null;
  private updateAdminElev(dt: number) {
    const h = this.zone.hell;
    if (!h || this.zone.interior || this.netRole === 'guest') return;
    if (!this.admElev) {
      if ((this.admElevT -= dt) > 0 || this.elev) return;
      const i = h.boss.i - 1, j = h.boss.j - 2;
      if (Math.hypot(this.player.x - (i + 1), this.player.y - (j + 1)) > 18) { this.admElevT = 20; return; }
      this.admElevT = 300 + Math.random() * 300;
      const back = new Graphics(), front = new Graphics();
      back.zIndex = i + j + 0.5; front.zIndex = i + j + 2.6;
      this.objects.addChild(back, front);
      this.admElev = { e: { i, j, back, front }, t: 0, w: null, dinged: false, said: false, back: false };
      sfx.impact('blunt', this.spotAt(i + 1, j + 0.7), true, 'metal', 0.4, 2.2);
      return;
    }
    const a = this.admElev, e = a.e;
    a.t += dt;
    const t0 = a.t;
    // 0~1.2 나타남 · 1.3 띵 · 1.4~2.2 문 열림 · 2.2 내림 · 3~8 둘러봄(한마디) · 8 다시 탐 · 9.6~10.3 문 닫힘 · 10.4~11.4 사라짐
    const alpha = t0 < 1.2 ? Math.min(1, t0 / 1.2) * (0.55 + 0.45 * (Math.sin(t0 * 47) > -0.2 ? 1 : 0.3)) : t0 > 10.4 ? Math.max(0, 1 - (t0 - 10.4)) * (Math.sin(t0 * 41) > -0.4 ? 1 : 0.35) : 1;
    const open = t0 < 1.4 ? 0 : t0 < 2.2 ? (t0 - 1.4) / 0.8 : t0 < 9.6 ? 1 : t0 < 10.3 ? 1 - (t0 - 9.6) / 0.7 : 0;
    if (!a.dinged && t0 >= 1.3) { a.dinged = true; sfx.chime(); }
    if (!a.w) {
      const w = this.makeWalker(clerkLook('rebirth', 7), e.i + 1, e.j, 'soul'); w.x = e.i + 1.0; w.y = e.j + 0.55; w.dir = 'sw'; w.cloak = true; w.wait = 1e9; w.speed = 0.95; w.maxHp = w.hp = 99999; w.title = t().admDemon;
      this.walkers.push(w); a.w = w;
    }
    const w = a.w;
    if (w.cloak && t0 >= 2.2) { w.cloak = false; w.path = [[e.i + 1, e.j + 2]]; }
    if (!a.said && t0 >= 3.4 && !w.sprite.destroyed) { a.said = true; const L = t().admDemonSay; w.dir = dirFromTile(this.player.x - w.x, this.player.y - w.y, w.dir); this.bubble(w, L[Math.floor(Math.random() * L.length)]); }
    if (t0 >= 5.6 && t0 < 5.7) w.dir = 'se';
    if (!a.back && t0 >= 8) { a.back = true; w.path = [[e.i + 1, e.j]]; }
    if (t0 >= 9.5 && !w.cloak) { w.cloak = true; }
    if (t0 >= 11.4 || this.zone.hell?.floor === undefined) { e.back.destroy(); e.front.destroy(); this.removeWalker(w); this.admElev = null; return; }
    this.drawElevator(e, open, alpha, t0);
  }
  /** 49차 지옥 엘리베이터: 관리자들이 타는 승강기 — 천장을 뚫지 않고 그 층에 '나타났다' 사라진다. 문이 열리면 층주가 걸어 나온다 */
  private bossByElevator() {
    const h = this.zone.hell;
    if (!h || this.zone.interior) return;
    if (this.walkers.some((w) => w.mdef?.boss) || this.netRole === 'guest') { this.bossReturned(); return; } // 95차: 층주가 이미 있거나 남의 화면을 따르는 손님이면 문만 닫는다
    if (this.elev) return;
    const i = h.boss.i - 1, j = h.boss.j - 2;
    const back = new Graphics(), front = new Graphics();
    back.zIndex = i + j + 0.5; front.zIndex = i + j + 2.6;
    this.objects.addChild(back, front);
    this.elev = { i, j, t: 0, back, front, boss: null, floor: h.floor, opened: false, closed: false };
    sfx.impact('blunt', this.spotAt(i + 1, j + 0.7), true, 'metal', 0.5, 2.2);
    if (Math.hypot(this.player.x - (i + 1), this.player.y - (j + 1)) < 22) { this.shakeT = Math.max(this.shakeT, 0.6); this.shakeA = Math.max(this.shakeA, 3); this.hooks.notice(t().elevComing); }
  }
  private spotAt(x: number, y: number) {
    const p = this.player;
    return sfx.spot((x - y - (p.x - p.y)) * (TW / 2), (x + y - (p.x + p.y)) * (TH / 2));
  }
  private updateElevator(dt: number) {
    const e = this.elev!;
    e.t += dt;
    const t0 = e.t;
    // 0~1.2 나타남(깜빡임) · 1.3 '띵' · 1.4~2.2 문 열림 · 2.0 층주 · 4.6~5.3 문 닫힘 · 5.4~6.4 사라짐
    let alpha = t0 < 1.2 ? Math.min(1, t0 / 1.2) * (0.55 + 0.45 * (Math.sin(t0 * 47) > -0.2 ? 1 : 0.3)) : t0 > 5.4 ? Math.max(0, 1 - (t0 - 5.4)) * (Math.sin(t0 * 41) > -0.4 ? 1 : 0.35) : 1;
    const open = t0 < 1.4 ? 0 : t0 < 2.2 ? (t0 - 1.4) / 0.8 : t0 < 4.6 ? 1 : t0 < 5.3 ? 1 - (t0 - 4.6) / 0.7 : 0;
    if (!e.opened && t0 >= 1.3) { e.opened = true; sfx.chime(); }
    if (!e.boss) { // 그림을 미리 불러 두려고 처음부터 안에 세워 두되 보이지 않게
      const h = this.zone.hell!;
      const m = MONSTERS[floorDef(h.floor).boss];
      const b = this.makeMonster(m, e.i + 1, e.j);
      b.x = e.i + 1.0; b.y = e.j + 0.55; b.dir = 'sw'; b.emerging = true; b.target = null; b.path = []; b.wait = 99;
      b.cloak = true;
      this.walkers.push(b);
      e.boss = b;
    }
    if (e.boss?.cloak && t0 >= 2.0 && !e.boss.sprite.destroyed) {
      const h = this.zone.hell!, b = e.boss, m = b.mdef!;
      b.cloak = false;
      this.bossReturned(); // 95차: 층주가 돌아오면 위층 문이 닫히고 길 안내 빛이 꺼진다
      b.path = findPath(this.zone, Math.floor(b.x), Math.floor(b.y), h.boss.i, h.boss.j) ?? [[e.i + 1, e.j + 1], [e.i + 1, e.j + 2], [h.boss.i, h.boss.j]];
      const near = Math.hypot(this.player.x - h.boss.i, this.player.y - h.boss.j) < 22;
      if (near) { const nm = m.name[lang()], c = nm.charCodeAt(nm.length - 1); this.hooks.notice(t().elevBoss.replace('{boss}이(가)', nm + (c >= 0xac00 && c <= 0xd7a3 ? ((c - 0xac00) % 28 ? '이' : '가') : '이(가)')).replace('{boss}', nm)); }
    }
    if (e.closed === false && t0 >= 5.3) { e.closed = true; sfx.thud(this.spotAt(e.i + 1, e.j + 1)); }
    if (t0 >= 6.4 || this.zone.hell?.floor !== e.floor) { e.back.destroy(); e.front.destroy(); this.elev = null; return; }
    if (t0 < 1.2 || t0 > 5.4) for (let k = 0; k < 2; k++) { const [sx, sy] = iso(e.i + Math.random() * 2, e.j + 1 + Math.random() * 0.2); this.sparks.push({ x: sx, y: sy - Math.random() * 150, vx: (Math.random() - 0.5) * 30, vy: -10 - Math.random() * 30, t: 0.4 + Math.random() * 0.3, col: Math.random() < 0.5 ? 0xd8b040 : 0xff7a2a }); }
    this.drawElevator(e, open, alpha, t0);
  }
  /** 바닥 2×1.4칸 · 높이 170: 검은 쇠틀 · 놋쇠 문 두 짝(왼쪽 앞면) · 문 위 반달 층수 바늘 · 안은 붉은 등빛 */
  private drawElevator(e: { i: number; j: number; back: Graphics; front: Graphics }, open: number, alpha: number, tt: number) {
    const { i, j, back, front } = e;
    const W = 2, D = 1.4, H = 170;
    const P = (x: number, y: number, z = 0) => { const [sx, sy] = iso(i + x, j + y); return [sx, sy - z] as [number, number]; };
    back.clear(); front.clear(); back.alpha = front.alpha = alpha;
    // 뒤 판: 안쪽 벽(뒤 · 오른쪽) · 바닥
    const quad = (g: Graphics, a: [number, number], b: [number, number], c: [number, number], d: [number, number], col: number, al = 1) => g.poly([...a, ...b, ...c, ...d]).fill({ color: col, alpha: al });
    quad(back, P(0, 0), P(W, 0), P(W, 0, H), P(0, 0, H), 0x2a1410);
    quad(back, P(0, 0), P(0, D), P(0, D, H), P(0, 0, H), 0x3a1a12);
    quad(back, P(0, 0), P(W, 0), P(W, D), P(0, D), 0x4a2a1a);
    // 안의 등빛 (문이 열릴수록 바닥으로 번진다)
    const [lx, ly] = P(W / 2, D * 0.4, H * 0.86);
    back.ellipse(lx, ly, 16, 6).fill({ color: 0xffb060, alpha: 0.9 });
    const [fx, fy] = P(W / 2, D, 0);
    back.ellipse(fx, fy, 40 * open + 4, 12 * open + 2).fill({ color: 0xff8a3a, alpha: 0.35 * open });
    const [gx, gy] = P(W / 2, D + 0.9, 0);   // 문 앞 바닥으로 쏟아지는 붉은 등빛
    back.ellipse(gx, gy, 46 * open, 16 * open).fill({ color: 0xff6a2a, alpha: 0.22 * open });
    // 앞 판: 오른쪽 옆면(쇠) · 문 면 틀 · 문짝 · 지붕 · 층수 바늘
    quad(front, P(W, 0), P(W, D), P(W, D, H), P(W, 0, H), 0x1a1210);
    for (const u of [0.25, 0.5, 0.75]) { const a = P(W, D * u, 4), b = P(W, D * u, H - 6); front.moveTo(a[0], a[1]).lineTo(b[0], b[1]).stroke({ color: 0x8a6a2a, width: 1.2, alpha: 0.8 }); }
    const u0 = 0.16, u1 = 0.84, dh = H * 0.74;
    // 문 면: 틀(문 구멍을 남기고)
    quad(front, P(0, D), P(W * u0, D), P(W * u0, D, H), P(0, D, H), 0x241a14);
    quad(front, P(W * u1, D), P(W, D), P(W, D, H), P(W * u1, D, H), 0x241a14);
    quad(front, P(W * u0, D, dh), P(W * u1, D, dh), P(W * u1, D, H), P(W * u0, D, H), 0x241a14);
    // 놋쇠 테
    const edge = (a: [number, number], b: [number, number], c = 0xc9a23e, w = 2) => front.moveTo(a[0], a[1]).lineTo(b[0], b[1]).stroke({ color: c, width: w });
    edge(P(W * u0, D, 0), P(W * u0, D, dh)); edge(P(W * u1, D, 0), P(W * u1, D, dh)); edge(P(W * u0, D, dh), P(W * u1, D, dh));
    edge(P(0, D, H), P(W, D, H)); edge(P(W, D, H), P(W, 0, H)); edge(P(0, D, 0), P(0, D, H), 0x8a6a2a, 1.5); edge(P(W, D, 0), P(W, D, H), 0x8a6a2a, 1.5);
    // 지붕 · 처마 띠(놋쇠 테 두 줄) · 처마 위 붉게 빛나는 내림 화살표
    const k = 0.1, ch = 12;
    quad(front, P(-k, D + k, H), P(W + k, D + k, H), P(W + k, D + k, H + ch), P(-k, D + k, H + ch), 0x1a1210);
    quad(front, P(W + k, D + k, H), P(W + k, -k, H), P(W + k, -k, H + ch), P(W + k, D + k, H + ch), 0x120c0a);
    quad(front, P(-k, -k, H + ch), P(W + k, -k, H + ch), P(W + k, D + k, H + ch), P(-k, D + k, H + ch), 0x0e0a08);
    edge(P(-k, D + k, H), P(W + k, D + k, H)); edge(P(-k, D + k, H + ch), P(W + k, D + k, H + ch)); edge(P(W + k, D + k, H + ch), P(W + k, -k, H + ch));
    const [ax, ay] = P(W / 2, D + k, H + ch * 0.5);
    const on = 0.55 + 0.45 * Math.abs(Math.sin(tt * 5));
    front.poly([ax - 5, ay - 3, ax + 5, ay - 3, ax, ay + 3]).fill({ color: 0xff3a1a, alpha: on });
    // 문짝 두 장 (가운데서 양옆으로 밀려 들어간다)
    const mid = (u0 + u1) / 2, half = (u1 - u0) / 2;
    const leaf = (a: number, b: number) => { if (b - a < 0.005) return; quad(front, P(W * a, D, 0), P(W * b, D, 0), P(W * b, D, dh), P(W * a, D, dh), 0x9a7a34); const c = P(W * (a + b) / 2, D, dh * 0.5); front.rect(c[0] - 1, c[1] - dh * 0.3, 2, dh * 0.6).fill({ color: 0xd8b860, alpha: 0.5 }); };
    leaf(u0, mid - half * open); leaf(mid + half * open, u1);
    // 문 위 반달 층수 바늘
    const [dx, dy] = P(W * mid, D, H * 0.87);
    // 95차: arc 앞에 moveTo — 앞 도형을 채운 뒤 바로 arc를 그리면 Pixi가 (0,0)에서 시작해 지도 꼭대기까지 긴 '줄'이 생겼다
    front.moveTo(dx - 13, dy).arc(dx, dy, 13, Math.PI, 0).closePath().fill({ color: 0x1a1210 });
    front.moveTo(dx - 13, dy).arc(dx, dy, 13, Math.PI, 0).stroke({ color: 0xc9a23e, width: 2 });
    const ang = Math.PI + Math.min(1, tt / 1.3) * Math.PI * 0.86;
    front.moveTo(dx, dy).lineTo(dx + Math.cos(ang) * 11, dy + Math.sin(ang) * 11).stroke({ color: 0xff5a2a, width: 2 });
    front.circle(dx, dy, 2).fill({ color: 0xc9a23e });
  }
  private spawnBoss() {
    const h = this.zone.hell!;
    const m = MONSTERS[floorDef(h.floor).boss];
    const b = this.makeMonster(m, h.boss.i, h.boss.j);
    this.walkers.push(b);
  }
  /** 괴물 겉모습: 살·옷·빛 세 색 + 괴물마다 덮어쓰는 구역 색. 무기 쇠는 녹슨 쇳빛 (층주만 금빛) */
  private monsterLook(m: MonsterDef): Look {
    return { sex: 'm', build: 1, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: m.body, cols: { 1: m.skin, 3: m.cloth, 4: m.cloth, 5: '#1a1410', 6: m.glow, 9: m.cloth, 10: m.skin, 12: m.glow, 13: '#4a3422', 14: m.boss ? '#c9a23e' : '#7e7468', 15: '#140e0c', ...(m.cols ?? {}) } };
  }
  private npcLook60(w: Walker) { const L = t(); return w.kind === 'mollo' ? L.molloLook : w.kind === 'nameless' ? L.namelessLook : w.kind === 'regal' ? L.regalLook : L.starLook; }
  /** 60차 3단계 13층 무형귀: 정해진 형태가 없다 — 나타날 때마다(그리고 가끔 싸우는 중에도) 다른 괴물의 몸을 빌린다. 먹빛 몸에 보랏빛 눈 */
  private formlessShape(): { look: Look; weapon: string | null } {
    const src = MONSTERS[FORMLESS_BODIES[Math.floor(Math.random() * FORMLESS_BODIES.length)]];
    const base = this.monsterLook(src);
    const cols: Record<number, string> = {};
    for (let k = 1; k <= 15; k++) cols[k] = k === 6 || k === 12 ? '#9a6aff' : ['#16121e', '#1e1828', '#120e18', '#241c30'][k % 4];
    return { look: { ...base, cols }, weapon: src.weapon === undefined ? null : src.weapon ?? null };
  }
  private makeMonster(m: MonsterDef, i: number, j: number): Walker {
    let look = this.monsterLook(m), weapon: string | null = m.weapon === undefined ? null : m.weapon ?? null, armor: string[] | undefined;
    if (m.key === 'formless') ({ look, weapon } = this.formlessShape());
    if (m.key === 'abyssshadow') { look = { ...this.player.look }; weapon = this.gear.weapon; armor = this.gear.armor; } // 60차 3단계: 심연의 그림자 — 마주친 사람의 모습과 무기를 흡수한다
    const w = this.makeWalker(look, i, j, 'monster', weapon, armor);
    if (m.key === 'abyssshadow') { w.baseTint = 0x3a2a5a; w.sprite.alpha = 0.88; }
    if (m.key === 'formless') { w.sprite.alpha = 0.9; w.morphT = 10 + Math.random() * 12; }
    const f = this.zone.hell?.floor ?? 1;
    w.mdef = m;
    w.size = m.scale;
    // 44차: 깊은 들판 · 층주의 터의 괴물은 사납다 (체력 1.9배 · 피해 1.5배 · 노전과 영격 두 배쯤)
    if (this.zone.hell && !m.boss && this.regionAt(i, j) % 3 !== 0) w.elite = true;
    if (w.elite) w.size = (w.size ?? 1) * 1.08;
    w.maxHp = w.hp = Math.round(m.hp * (1 + (0.25 * Math.min(f - 1, 7) + 0.05 * Math.max(0, f - 8)) * (m.boss ? 0 : 1)) * (w.elite ? 1.9 : 1) * floorCurve(f).hp * (this.zone.hell && !m.boss ? fieldHpMul(f) : 1)); // 101차 들판 악마 체력 몫 // 78차: 9층부터는 층마다 +25% → +5% (깊은 층 괴물은 제 몸이 이미 크다) // 46차: 6층부터 곡선을 더 얹는다 // 26차: 무기 공격력 폭을 좁힌 만큼 층마다 덜 단단하게 (0.35 → 0.25)
    w.speed = m.speed;
    w.voice = 0.8 + Math.random() * 0.3;
    if (m.ghost) w.sprite.alpha = 0.72; // 회색 망령: 반쯤 비친다
    if (m.meek) w.untilHit = true; // 59차: 먼저 덤비지 않는다
    return w;
  }
  /** 휴식 공간 안인가 (싸움 불가, 괴물은 못 들어옴) */
  private inRest(x: number, y: number) {
    const h = this.zone.hell;
    if (!h) return false;
    if (this.inSafe(x, y)) return true; // 44차: 층계 대기소 · 광산 작업장도 괴물이 못 들어온다 (습격 때도)
    if (this.raid) return false; // 4층부터: 결계가 걷힌 동안은 마을도 들판과 같다
    for (const r of h.villages ?? [h.rest]) if (Math.abs(x - (r.i + 0.5)) < r.r && Math.abs(y - (r.j + 0.5)) < r.r) return true; // 44차: 둘째 마을도
    return false;
  }
  /** 44차 보호구역(층계 대기소 · 광산 작업장): 괴물이 못 들어오고 영혼끼리 싸울 수 없다 */
  private inSafe(x: number, y: number): { kind: 'stairUp' | 'stairDown' | 'mine' } | null {
    for (const q of this.zone.hell?.safes ?? []) if (Math.abs(x - (q.i + 0.5)) <= q.r + 0.5 && Math.abs(y - (q.j + 0.5)) <= q.r + 0.5) return q;
    return null;
  }
  /** 44차 구역: 0 들판 · 1 깊은 들판 · 2 층주의 터 · 3 광산 */
  regionAt(x: number, y: number): number {
    const h = this.zone.hell;
    if (!h?.region) return 0;
    const i = Math.floor(x), j = Math.floor(y);
    if (i < 0 || j < 0 || i >= this.zone.W || j >= this.zone.H) return 0;
    return h.region[j * this.zone.W + i];
  }
  /** 44차: 쓰러진 자리에서 가장 가까운 마을 (일부러 쓰러져 건너가는 영혼들) */
  /** 88차: 지금 자리에서 가장 가까운 속죄의 회당 (건물 번호 · 문 앞 칸) — 쓰러지면 여기서 깨어난다 */
  nearestAtone(): { k: number; spot: [number, number] } | null {
    const p = this.player;
    let best: { k: number; spot: [number, number] } | null = null, bd = Infinity;
    this.zone.buildings.forEach((b, k) => { if (b.cat !== 'atone') return; const sp = this.frontOf(b); if (!sp) return; const d = Math.hypot(sp[0] + 0.5 - p.x, sp[1] + 0.5 - p.y); if (d < bd) { bd = d; best = { k, spot: sp }; } });
    return best;
  }
  /** 88차 에틸라 샤워: 회당 가운데 부활 원 위에서 깨어난다 — 곁의 사제가 가루를 뿌리며 한마디 */
  // ───── 92차 회당 부활 칸: 원통 유리 앞쪽 반과 문 (뒤 껍데기는 가구 그림) — 문이 둥근 유리를 따라 옆으로 돌아 열린다 ─────
  // 93차: 칸이 넷 (가운데 칸을 없앴다) — 깨어날 때마다 무작위 한 칸
  private pods: { cx: number; cy: number; r: number; top: number; open: number; want: number; glow: number; g: Graphics; exit: [number, number] }[] = [];
  private get pod() { return this.pods[0] ?? null; }
  private makePod(f: Furn) {
    const g = new Graphics();
    const cx = f.i + f.w / 2, cy = f.j + f.d / 2;
    const pd = { cx, cy, r: Math.min(f.w, f.d) / 2 - 0.12, top: f.h - 10, open: 0, want: 0, glow: 0, g, exit: [f.i + f.w, f.j + f.d] as [number, number] };
    this.pods.push(pd);
    g.zIndex = cx + cy + 1.3; g.eventMode = 'none';
    this.objects.addChild(g);
    this.drawPod(pd);
  }
  private drawPod(pd: WorldScene['pods'][number]) {
    if (pd.g.destroyed) return;
    const { cx, cy, r, top, open, glow, g } = pd;
    const C = (t: number, z: number): [number, number] => { const [x, y] = iso(cx + Math.cos(t) * r, cy + Math.sin(t) * r); return [x, y - z]; };
    const a0 = -Math.PI / 4, a1 = (3 * Math.PI) / 4;
    const band = (b0: number, b1: number, za: number, zb: number) => { const pts: number[] = []; for (let q = 0; q <= 16; q++) { const [x, y] = C(b0 + ((b1 - b0) * q) / 16, za); pts.push(x, y); } for (let q = 16; q >= 0; q--) { const [x, y] = C(b0 + ((b1 - b0) * q) / 16, zb); pts.push(x, y); } return pts; };
    g.clear();
    // 안의 빛 (깨어날 때)
    if (glow > 0.01) { const [x, y] = C(Math.PI / 4, top * 0.5); g.ellipse(x - 0, y + top * 0.08, r * 30, top * 0.55).fill({ color: 0xe8fff8, alpha: 0.22 * glow }); }
    // 문: 가운데(정면) 0.78rad 너비, 열리면 오른쪽으로 돌아 뒤로 숨는다
    const dc = Math.PI / 4 - open * 1.9, dw = 0.78;
    const d0 = Math.max(a0, dc - dw), d1 = Math.min(a1, dc + dw);
    const w0 = Math.PI / 4 - dw, w1 = Math.PI / 4 + dw; // 문틀(닫혔을 때 문 자리)
    // 앞 유리 (맑게) — 문이 열리면 문틀 안쪽은 유리 없이 비어 보인다
    if (open < 0.02) g.poly(band(a0, a1, 7, top)).fill({ color: 0xd2ecf0, alpha: 0.18 });
    else {
      g.poly(band(a0, w0, 7, top)).fill({ color: 0xd2ecf0, alpha: 0.18 }); g.poly(band(w1, a1, 7, top)).fill({ color: 0xd2ecf0, alpha: 0.18 });
      const e0 = Math.max(w0, d1);
      if (w1 > e0 + 0.02) g.poly(band(e0, w1, 6, 8)).fill({ color: 0x2a2e34, alpha: 0.55 * Math.min(1, open * 2) }); // 열린 문턱 홈
      for (const e of [w0, w1]) { const [xa, ya] = C(e, 6), [, yb] = C(e, top); g.rect(Math.round(xa) - 1, Math.round(yb), 2, Math.round(ya - yb)).fill({ color: 0xb8902e }); } // 문틀 기둥
    }
    if (d1 > d0 + 0.02) {
      g.poly(band(d0, d1, 8, top - 1)).fill({ color: 0xe6f4f6, alpha: 0.5 + 0.1 * (1 - glow) });
      for (const e of [d0, d1]) { const [xa, ya] = C(e, 8), [, yb] = C(e, top - 1); g.rect(Math.round(xa), Math.round(yb), 1.4, Math.round(ya - yb)).fill({ color: 0xc9a23e }); }
      const [hx, hy] = C(Math.min(d1, dc + dw) - 0.12, top * 0.45); g.rect(Math.round(hx) - 1, Math.round(hy) - 6, 2, 12).fill({ color: 0xd9b44a }); // 손잡이
    }
    // 유리 반사 줄 · 위 아래 테
    for (const a of [0.05, 0.3]) { const [x, y0] = C(a, 14), [, y1] = C(a, top - 6); g.rect(Math.round(x), Math.round(y1), 1, Math.round(y0 - y1)).fill({ color: 0xffffff, alpha: 0.5 }); }
    g.poly(band(a0, a1, top - 1, top + 1)).fill({ color: 0x9aa0a6 });
    g.poly(band(a0, a1, 6, 8)).fill({ color: 0x8a9096 });
  }
  private updatePod(dt: number) {
    for (const pd of this.pods) {
      if (pd.g.destroyed) continue;
      const o = pd.open, gl = pd.glow;
      pd.open += Math.sign(pd.want - pd.open) * Math.min(Math.abs(pd.want - pd.open), dt / 0.7);
      pd.glow = Math.max(0, pd.glow - dt * 0.35);
      if (o !== pd.open || Math.abs(gl - pd.glow) > 0.004) this.drawPod(pd);
    }
    this.updateShower(dt);
  }
  // ───── 93차 샤워존: 가운데 통로의 우주 빛깔 타일. 그 위에 선 영혼(나 · 다른 사람)마다 가루가 쏟아지고, 두 사제가 번갈아 뿌린다 ─────
  private showerT = 0;
  private showerPr = 0;
  private showerZone(): { i0: number; j0: number; i1: number; j1: number } | null {
    const f = this.zone.interior?.furn.find((x) => x.kind === 'cosmictile');
    return f ? { i0: f.i, j0: f.j, i1: f.i + f.w, j1: f.j + f.d } : null;
  }
  private updateShower(dt: number) {
    const z = this.showerZone(); if (!z) return;
    this.showerT -= dt;
    if (this.showerT > 0) return;
    this.showerT = 1.3;
    const inZ = (w: Walker) => w.x >= z.i0 && w.x < z.i1 && w.y >= z.j0 && w.y < z.j1 && w.down <= 0;
    const souls = this.walkers.filter((w) => (w.isPlayer || w.kind === 'remote') && inZ(w));
    // 아무도 없어도 별가루가 조금씩 내려앉는다 (샤워존이 살아 있게)
    if (!souls.length) { if (Math.random() < 0.5) this.ethylaDust({ x: z.i0 + Math.random() * (z.i1 - z.i0), y: z.j0 + Math.random() * (z.j1 - z.j0), sprite: this.player.sprite } as Walker, 6, 1); return; }
    for (const w of souls) this.ethylaDust(w, 22, 1.2);
    const prs = this.walkers.filter((w) => w.priest && !w.sprite.destroyed);
    if (!prs.length) return;
    const pr = prs[this.showerPr++ % prs.length], who = souls[0];
    pr.dir = dirFromTile(who.x - pr.x, who.y - pr.y, pr.dir);
    if (pr.cs?.counts.gest) pr.act = { anim: 'gest', t: 0 };
  }
  atoneRevive(line: string, tries = 0) {
    if (this.zone.interior?.kind !== 'atone') return;
    // 방 가구(부활 칸)가 아직 안 세워졌으면 잠깐 기다린다
    const want = this.zone.interior.furn.filter((f) => f.kind === 'podshell').length;
    if (this.pods.length < want && tries < 30) { const z0 = this.showerZone(); if (z0) { this.player.x = z0.i0 + 1.5; this.player.y = z0.j0 + 1.5; } setTimeout(() => this.atoneRevive(line, tries + 1), 100); return; }
    const p = this.player, mid = Math.floor(this.zone.W / 2), live = this.pods.filter((x) => !x.g.destroyed);
    // 93차: 네 칸 중 무작위 한 칸에서 깨어난다 → 빛 · 가루 → 문이 열리면 칸 앞으로 나와 가운데 샤워존까지 스스로 걸어간다
    const pd = live.length ? live[Math.floor(Math.random() * live.length)] : null;
    if (pd) { p.x = pd.cx + 0.1; p.y = pd.cy + 0.45; pd.open = 0; pd.want = 0; pd.glow = 1; this.drawPod(pd); }
    else { p.x = mid + 0.5; p.y = 9.5; }
    p.path = []; p.target = null; p.dir = 'se';
    this.ethylaDust(p, 90, 2.6);
    sfx.sift();
    const exitTo: [number, number] = pd ? pd.exit : [mid, 9]; // 문(정면 · 둥근 유리의 앞쪽) 바로 앞
    const z = this.showerZone();
    // 샤워존 안에서 설 자리: 다른 영혼이 선 칸은 피한다 (모두 차 있으면 아무 칸)
    const spot = (): [number, number] => {
      if (!z) return [mid, 9];
      const taken = new Set(this.walkers.filter((w) => w !== p && !w.priest).map((w) => `${Math.floor(w.x)},${Math.floor(w.y)}`));
      const cells: [number, number][] = [];
      for (let j = z.j0; j < z.j1 - 1; j++) for (let i = z.i0; i < z.i1; i++) if (!taken.has(`${i},${j}`)) cells.push([i, j]);
      return cells.length ? cells[Math.floor(Math.random() * cells.length)] : [z.i0 + 1, z.j0 + 1];
    };
    const prs = this.walkers.filter((w) => w.priest);
    const room = this.zone.interior;
    setTimeout(() => {
      if (this.zone.interior !== room) return;
      if (pd) { pd.want = 1; sfx.doorSlide(); }
      setTimeout(() => {
        if (this.zone.interior !== room) return;
        if (pd && Math.hypot(p.x - pd.cx, p.y - pd.cy) < 1) {
          const [si, sj] = spot();
          const rest = findPath(this.zone, exitTo[0], exitTo[1], si, sj);
          p.path = [exitTo, ...(rest ?? [])];
        }
        setTimeout(() => { if (this.zone.interior === room && pd) pd.want = 0; }, 2600);
        if (!prs.length) return;
        // 두 사제는 샤워존에 닿은 사람에게 가루를 뿌린다 (방을 막 열었으면 그림이 생길 때까지 기다린다 — 그림 없는 이는 말하지 않는다)
        const t0 = performance.now();
        const go = () => {
          if (this.zone.interior !== room) return;
          const there = z && p.x >= z.i0 && p.x < z.i1 && p.y >= z.j0 && p.y < z.j1;
          if ((!there || prs.some((pr) => !pr.cs)) && performance.now() - t0 < 9000) { setTimeout(go, 150); return; }
          prs.forEach((pr, n) => {
            if (pr.sprite.destroyed) return;
            pr.dir = dirFromTile(p.x - pr.x, p.y - pr.y, pr.dir);
            setTimeout(() => { if (!pr.sprite.destroyed && pr.cs?.counts.gest) pr.act = { anim: 'gest', t: 0 }; this.ethylaDust(p, 40, 1.4); }, n * 450);
          });
          const sp = prs[Math.floor(Math.random() * prs.length)];
          setTimeout(() => { if (!sp.sprite.destroyed) this.bubble(sp, line); }, 700);
          this.showerT = 1.6;
        };
        setTimeout(go, 400);
      }, pd ? 750 : 0);
    }, pd ? 1700 : 300);
  }
  /** 95차: 층주가 엘리베이터로 돌아왔다 — 쓰러져 있는 동안만 열리던 위층 문 · 길 안내 빛 · 나룻배를 다시 닫는다 */
  private bossReturned() {
    if (!this.bossDown) return;
    this.bossDown = false;
    if (this.litPath) { this.litPath.g.destroy(); this.litPath = null; }
    if (this.gateOpenV) { this.gateOpenV = false; this.clearBuildings(); sfx.thud(this.spotAt(this.zone.hell!.up.i + 0.5, this.zone.hell!.up.j)); }
    this.drawFeatures();
    this.hooks.bossBack?.(this.zone.hell!.floor);
  }
  // ───── 93차 위층으로 가는 거대한 문: 이 영혼이 층주가 쓰러지는 걸 봤으면(또는 쓰러뜨렸으면) 열려 있다 ─────
  private gateOpenV: boolean | null = null;
  upGateOpen(): boolean { if (this.gateOpenV === null) this.gateOpenV = !!this.hooks.gateOpen?.(); return this.gateOpenV; }
  /** 층주가 쓰러졌다: 문이 열리는 소리 · 흙먼지 · 흔들림 → 열린 문 그림 · 영혼들이 우르르 몰려간다 */
  openUpGate() {
    const h = this.zone.hell; if (!h || h.exit !== 'gate' || this.zone.interior) return;
    if (this.gateOpenV) return;
    this.gateOpenV = true;
    const at = { x: h.up.i + 0.5, y: h.up.j - 1 } as Walker;
    sfx.gateOpen(); setTimeout(() => sfx.thud(this.spotOf(at)), 700);
    this.shakeT = Math.max(this.shakeT, 0.9); this.shakeA = Math.max(this.shakeA, 6);
    for (let k = -2; k <= 2; k++) this.burst(h.up.i + 0.5 + k, h.up.j + 0.6, 0xc8b89a, 14);
    this.clearBuildings();
    this.hooks.notice(t().gateOpened.replace('{n}', String(h.floor - 1)));
    // 영혼들이 우르르 — 층주의 터 둘레에서 나타나 문으로 걸어가 사라진다
    for (let k = 0; k < 12; k++) setTimeout(() => this.spawnFlock(), k * 380);
  }
  private spawnFlock() {
    const h = this.zone.hell; if (!h || this.zone.interior) return;
    const sp = randomWalkTileNear(this.zone, h.boss.i, h.boss.j + 2, 6, ['walk', 'lot', 'park', 'soi', 'cross']); if (!sp) return;
    const w = this.makeWalker(this.npcLook('soul'), sp[0], sp[1], 'soul');
    const path = findPath(this.zone, sp[0], sp[1], h.up.i, h.up.j); if (!path) return;
    w.path = path; w.speed = 1.05 + Math.random() * 0.4; w.flock = true; w.wait = 1e9; w.maxHp = w.hp = 99999;
    this.walkers.push(w);
    if (Math.random() < 0.35) this.bubble(w, t().flockCry[Math.floor(Math.random() * t().flockCry.length)]);
  }
  /** 93차: 내려가려고 직원 전용 문 경비병과 붙는다 (넘어지는 쪽이 진다 — 경비병은 죽이지 않는다) */
  staffDuel() {
    const g = this.walkers.find((w) => w.staffGuard && w.down <= 0); if (!g) return false;
    g.duel = true; g.target = this.player; g.repathT = 0; g.speed = g.gdef?.speed ?? 0.8;
    this.guardHostAt = this.time;
    this.bubble(g, t().sgDuelStart);
    return true;
  }
  /** 닫힌 문으로 층주를 지나쳐 가려 했다 — 문지기들이 막아선다 (보호구역이어도) */
  gateBreach() {
    const h = this.zone.hell, p = this.player; if (!h) return;
    const L = t();
    p.path = []; p.target = null;
    const back = this.nearestWalkable(h.up.i, h.up.j + 2); if (back) { p.x = back[0] + 0.5; p.y = back[1] + 0.5; }
    this.guardHostAt = this.time;
    let n = 0;
    for (const w of this.walkers) {
      if (!w.gdef || w.staffGuard || w.down > 0 || Math.hypot(w.x - h.up.i, w.y - h.up.j) > 18) continue;
      w.warnT = 0.7; w.target = null; w.warnGate = true;
      if (n++ < 2) this.bubble(w, L.gateBreach[Math.floor(Math.random() * L.gateBreach.length)]);
    }
  }
  nearestVillage(): { i: number; j: number; k: number } {
    const h = this.zone.hell!;
    const vs = h.villages ?? [h.rest];
    const p = this.player;
    let k = 0, bd = Infinity;
    vs.forEach((v, n) => { const d = Math.hypot(v.i - p.x, v.j - p.y); if (d < bd) { bd = d; k = n; } });
    return { i: vs[k].i, j: vs[k].j, k };
  }
  /** 44차: 지금 선 곳 — 마을 몇째 · 보호구역 · 구역 (바뀌면 알린다) */
  private areaKey = '';
  private areaT = 0;
  private updateArea(dt: number) {
    const h = this.zone.hell;
    if (!h || this.zone.interior || this.dead) return;
    this.areaT -= dt;
    if (this.areaT > 0) return;
    this.areaT = 0.5;
    const p = this.player;
    const safe = this.inSafe(p.x, p.y);
    const vi = (h.villages ?? [h.rest]).findIndex((r) => Math.abs(p.x - (r.i + 0.5)) < r.r && Math.abs(p.y - (r.j + 0.5)) < r.r);
    const key = safe ? `s:${safe.kind}` : vi >= 0 ? `v:${vi}` : `r:${this.regionAt(p.x, p.y)}`;
    if (key === this.areaKey) return;
    const first = !this.areaKey;
    this.areaKey = key;
    if (first && key.startsWith('r:0')) return;
    this.hooks.hellArea(key, h.floor);
  }
  /**
   * 4층부터의 습격 → 69차: 4~9층(마을이 있는 층)만, 한 시간에 한 번 3분. 결계가 걷히면 괴물 떼(수십 마리)가 세 물결로 마을에 몰려들고
   * 경비병은 휴전 협약대로 지켜보기만 한다. 결계가 다시 서면 증원 경비병들이 몰려와 남은 괴물을 쓸어 내고 돌아간다.
   * 습격 괴물에게 피해를 준 사람(열둘까지)은 기여한 만큼 노전과 경험치를 받는다 (괴물이 떨군 것은 따로 — 기여도 나눔)
   */
  private raid = false;
  private raidOn = false; // 이번 습격을 내 기기(방장 · 혼자)가 굴리는 중
  private raidT = 0;
  private raidWaves: number[] = [];
  private raidDmg = new Map<string, number>();
  private raidCloseT = -1;
  private updateRaid(dt: number) {
    const h = this.zone.hell;
    if (!h || this.zone.interior) return;
    const run = this.netRole !== 'guest';
    // 물결: 결계가 걷힌 뒤 0 · 25 · 50초에 마을 둘레에서
    if (run && this.raid && this.raidWaves.length) { this.raidWaves[0] -= dt; if (this.raidWaves[0] <= 0) { this.raidWaves.shift(); this.raidWave(); } }
    // 101차: 한 물결(10여 마리)을 한 장면에 다 세우면 그 순간 화면이 멎었다 — 0.08초에 한 마리씩 흘려 내보낸다 (1초 안에 다 나온다)
    if (run && this.raidQ > 0) { this.raidQT -= dt; while (this.raidQ > 0 && this.raidQT <= 0) { this.raidQT += 0.08; this.raidQ--; this.raidSpawnOne(this.raidQK++); } }
    if (run && this.raidCloseT >= 0) { this.raidCloseT += dt; this.checkRaidClose(); }
    this.npcPickups(dt);
    this.raidT -= dt;
    if (this.raidT > 0) return;
    this.raidT = 1;
    this.villagers(this.raid || this.raidOn || this.walkers.some((m) => m.raider && m.down <= 0 && this.nearRest(m.x, m.y, 4))); // 80차
    const on = raidState(h.floor).on;
    if (on === this.raid) return;
    this.raid = on;
    const L = t();
    this.hooks.notice(on ? L.raidStart : L.raidEnd);
    if (on) {
      for (const g of this.walkers) if (g.gdef && !g.reinf) { g.target = null; g.path = []; this.bubble(g, L.raidGuard); }
      if (!run) return;
      this.raidOn = true; this.raidDmg.clear(); this.raidCloseT = -1;
      this.raidWaves = [0, 25, 25];
      return;
    }
    // 결계가 다시 섰다: 증원 경비병 (손님 화면에도 따로 세워 둔다 — 실제로 쓰러뜨리는 것은 방장 기기)
    this.raidWaves = []; this.raidQ = 0;
    // 78차: 결계가 걷힌 동안 마을로 들어온 들판 괴물도 습격 괴물로 친다 (다시 선 결계 안에 갇혀 서 있다가 '끝났는데 한 마리 남은' 것)
    for (const m of this.walkers) if (m.mdef && !m.mdef.boss && !m.fb && !m.mirror && m.down <= 0 && this.nearRest(m.x, m.y, 2)) { m.raider = true; m.home = [h.rest.i, h.rest.j]; }
    for (const m of this.walkers) if (m.raider && m.target && (m.target.isPlayer || m.target.kind === 'remote') && this.inRest(m.target.x, m.target.y)) { m.target = null; m.path = []; } // 76차
    const left0 = this.walkers.filter((m) => m.raider && m.down <= 0).length;
    this.callReinf(Math.max(6 + Math.min(4, Math.floor(h.floor / 2)), Math.min(16, Math.ceil(left0 / 3)))); // 76차: 남은 괴물이 많으면 더 많이 온다
    if (run) this.raidCloseT = 0;
  }
  /** 증원 경비병 n명 (마을 둘레에서 걸어 들어온다) */
  private reinfAgainAt = 0;
  private callReinf(n: number) {
    const h = this.zone.hell; if (!h) return;
    const L = t();
    const gk = floorDef(h.floor).guard, r = h.rest;
    if (gk && GUARDS[gk]) {
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2, d = r.r + 1;
        const spot = randomWalkTileNear(this.zone, Math.round(r.i + Math.cos(a) * d), Math.round(r.j + Math.sin(a) * d), 3, ['walk', 'lot', 'park', 'soi', 'cross']);
        if (!spot) continue;
        const g = this.makeGuard(GUARDS[gk], k % 2);
        g.x = spot[0] + 0.5; g.y = spot[1] + 0.5; g.reinf = 0; g.speed *= 1.25; g.sprite.alpha = 0;
        this.walkers.push(g);
        if (k === 0) this.bubble(g, L.raidReinf[Math.floor(Math.random() * L.raidReinf.length)]);
      }
    }
  }
  private raidQ = 0; private raidQT = 0; private raidQK = 0;
  private raidWave() {
    const h = this.zone.hell!;
    this.raidQ += 9 + Math.floor(h.floor / 2);
    if (this.raidQT < 0) this.raidQT = 0;
  }
  private raidSpawnOne(k: number) {
    const h = this.zone.hell; if (!h || this.zone.interior || !this.raid) { this.raidQ = 0; return; }
    const def = floorDef(h.floor), r = h.rest;
    const bodies = this.bodies().filter((x) => !x.isPlayer || !this.invisible);
    const a = Math.random() * Math.PI * 2, d = r.r + 6 + Math.random() * 5;
    const spot = randomWalkTileNear(this.zone, Math.round(r.i + Math.cos(a) * d), Math.round(r.j + Math.sin(a) * d), 4, ['walk', 'lot', 'park', 'soi', 'cross']);
    if (!spot) return;
    const m = this.makeMonster(MONSTERS[def.monsters[k % def.monsters.length]], spot[0], spot[1]);
    m.raider = true;
    m.home = [r.i, r.j];
    const b = bodies[k % Math.max(1, bodies.length)];
    if (b && (!b.isPlayer || !this.dead)) { m.target = b; m.firstBy = m; }
    this.walkers.push(m);
  }
  /** 증원 경비병이 남은 습격 괴물을 다 잡았으면(또는 90초) — 기여한 사람에게 보상, 경비병은 돌아간다 */
  private checkRaidClose() {
    // 78차: 마을 안(울타리 둘레 2칸까지)의 괴물이 모두 사라져야 끝난다 — 습격 괴물이든 따라 들어온 들판 괴물이든
    const inVillage = (m: Walker) => !!m.mdef && !m.mdef.boss && !m.fb && !m.mirror && m.down <= 0 && this.nearRest(m.x, m.y, 2);
    for (const m of this.walkers) if (inVillage(m) && !m.raider) { m.raider = true; m.home = [this.zone.hell!.rest.i, this.zone.hell!.rest.j]; }
    const left = this.walkers.some((m) => m.raider && m.down <= 0);
    const guards = this.walkers.some((g) => g.gdef && g.reinf !== undefined && g.down <= 0 && g.leaveT === undefined);
    if (left && !guards && this.raidCloseT >= 20 && this.raidCloseT < 300 && (this.reinfAgainAt ?? 0) < this.raidCloseT) { this.reinfAgainAt = this.raidCloseT + 30; this.callReinf(4); } // 경비병이 다 쓰러지거나 돌아갔는데 남았으면 더 부른다
    if (left && this.raidCloseT < 300) return; // 76차: 90초에 잘려 괴물이 재로 사라지던 것 · 78차: 마을이 빌 때까지 (5분이 지나도 남은 것은 재가 된다)
    this.raidCloseT = -1;
    this.raidOn = false;
    this.reinfAgainAt = 0;
    for (const m of this.walkers.slice()) if (m.raider && m.down <= 0) this.removeWalker(m); // 5분이 지나도 남은 것은 재가 되어 흩어진다
    this.hooks.notice(t().raidOver);
    const f = this.zone.hell?.floor ?? 4;
    let total = 0; for (const v of this.raidDmg.values()) total += v;
    if (total <= 0) return;
    const pool = f * 600; // 4층 2,400닢 · 9층 5,400닢 (떨군 노전은 따로)
    const list = [...this.raidDmg.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12);
    for (const [id, d] of list) {
      const share = d / total, cash = Math.max(50, Math.round(pool * share));
      if (id === this.meId()) this.raidReward(cash, f * 4, share);
      else if (this.netRole === 'host') this.mobOut?.event?.({ e: 'lr', to: id, c: cash, m: f * 4, s: share });
    }
    this.raidDmg.clear();
  }
  private raidReward(cash: number, mult: number, share: number) {
    if (this.dead) return;
    this.hooks.notes(cash);
    this.hooks.deed('hellMonster', { floor: mult, ...(share < 0.995 ? { share } : {}) });
    this.hooks.notice(t().raidReward.replace('{n}', String(cash)).replace('{p}', String(Math.max(1, Math.round(share * 100)))));
  }
  /** 증원 경비병: 습격 괴물(손님 화면에선 표시된 거울)을 찾아 잡고, 없으면 마을 밖으로 걸어가며 사라진다 */
  private thinkReinf(w: Walker, moving: boolean, dt: number) {
    w.reinf = (w.reinf ?? 0) + dt;
    if (w.reinf < 1) { w.sprite.alpha = Math.min(1, w.reinf); }
    if (w.target && (w.target.down > 0 || !this.walkers.includes(w.target))) w.target = null;
    if (!w.target && Math.random() < dt * 6) {
      let best: Walker | null = null, bd = 70; // 76차: 34칸 → 70칸 (멀리 있는 습격 괴물을 두고 돌아가던 것)
      for (const m of this.walkers) {
        if (!m.mdef || m.fb || m.mdef.boss || m.down > 0 || !(m.raider || m.rd)) continue;
        const d = Math.hypot(m.x - w.x, m.y - w.y);
        if (d < bd) { bd = d; best = m; }
      }
      if (best) { w.target = best; w.repathT = 0; w.leaveT = undefined; }
    }
    if (w.target) return;
    if (w.reinf < 6 && !moving) { w.wait -= dt; return; }
    // 할 일이 끝났다: 마을 밖으로 몇 걸음 걸어가며 흐려진다
    w.leaveT = (w.leaveT ?? 0) + dt;
    if (!moving && w.leaveT < 0.2) { const r = this.zone.hell!.rest, a = Math.atan2(w.y - r.j, w.x - r.i), sp = randomWalkTileNear(this.zone, Math.round(w.x + Math.cos(a) * 8), Math.round(w.y + Math.sin(a) * 8), 3, ['walk', 'lot', 'park', 'soi', 'cross']); if (sp) { const path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), sp[0], sp[1]); if (path) w.path = path; } }
    w.sprite.alpha = Math.max(0, 1 - Math.max(0, w.leaveT - 2) / 2);
    if (w.leaveT > 4) this.removeWalker(w);
  }

  /**
   * 33차: 지도 밖 거울 거리에도 오가는 차와 행인 그림자 — 화면에 지도 밖이 보일 때만 몇 대·몇 명씩 (부딪히지도, 고를 수도 없다)
   */
  private beyondLife: { cars: { s: Sprite; x: number; j: number; dir: 1 | -1; v: number; end: number; on: boolean }[]; peds: { s: Sprite; x: number; y: number; dx: number; dy: number; t: number; on: boolean; ph: number }[]; t: number; cs: CharSet | null } | null = null;
  private setupBeyondLife() {
    if (!this.zone.beyond || this.realm !== 'real' || this.zone.interior) return;
    const bl: NonNullable<typeof this.beyondLife> = { cars: [], peds: [], t: 0, cs: null };
    for (let n = 0; n < 5; n++) { const s = new Sprite(); s.visible = false; s.eventMode = 'none'; this.objects.addChild(s); bl.cars.push({ s, x: 0, j: 0, dir: 1, v: 4, end: 0, on: false }); }
    for (let n = 0; n < 10; n++) { const s = new Sprite(); s.visible = false; s.eventMode = 'none'; s.tint = 0x14141a; s.alpha = 0.55; this.objects.addChild(s); bl.peds.push({ s, x: 0, y: 0, dx: 0, dy: 0, t: 0, on: false, ph: Math.random() * 4 }); }
    void charSet({ sex: 'm', build: 1, skin: 0, hair: 1, hairColor: 0, top: 0, bottom: 0, outfit: 'casual' }).then((cs) => { bl.cs = cs; });
    this.beyondLife = bl;
  }
  private updateBeyondLife(dt: number) {
    const bl = this.beyondLife, z = this.zone, by = z.beyond;
    if (!bl || !by) return;
    const m = by.m, W = z.W, H = z.H;
    const out = (i: number, j: number) => i < m || j < m || i >= W - m || j >= H - m;
    const r = this.visibleRange(false);
    const showsOut = r.i0 < m + 2 || r.j0 < m + 2 || r.i1 > W - m - 2 || r.j1 > H - m - 2;
    bl.t -= dt;
    if (showsOut && bl.t <= 0) {
      bl.t = 0.35;
      // 차: 화면에 걸친 바깥 차선 하나를 골라 화면 끝에서 끝으로
      const c = bl.cars.find((q) => !q.on);
      if (c) {
        const lanes = by.lanes.filter((l) => l.j >= r.j0 - 1 && l.j <= r.j1 + 1 && l.i1 > r.i0 && l.i0 < r.i1 && (out(Math.max(l.i0, Math.floor(r.i0)), l.j) || out(Math.min(l.i1, Math.floor(r.i1)), l.j)));
        const l = lanes[Math.floor(Math.random() * lanes.length)];
        if (l) {
          const a = Math.max(l.i0, r.i0 - 3), b = Math.min(l.i1, r.i1 + 3);
          const ms = (z.city === 'seoul' ? SEOUL_CARS : z.city === 'hk' ? HK_CARS : CAR_MODELS).filter((m) => !m.startsWith('bus')); // 56차: 지도 밖 차로에는 버스를 보내지 않는다 (차도 폭을 알 수 없다)
          const ct = carSprite(ms[Math.floor(Math.random() * ms.length)], l.dir);
          if (ct && b - a > 6) {
            c.s.texture = ct.tex; c.s.anchor.set(ct.ax, ct.ay);
            Object.assign(c, { x: l.dir > 0 ? a : b, j: l.j + 0.5, dir: l.dir, v: 3.5 + Math.random() * 2.5, end: l.dir > 0 ? b : a, on: true });
          }
        }
      }
      // 행인 그림자: 화면 안 바깥 보도에서 나타나 보도를 따라 걷는다
      const pd = bl.peds.find((q) => !q.on);
      if (pd && bl.cs) {
        for (let tries = 0; tries < 12; tries++) {
          const i = Math.floor(r.i0 + Math.random() * (r.i1 - r.i0)), j = Math.floor(r.j0 + Math.random() * (r.j1 - r.j0));
          if (!out(i, j)) continue;
          const tt = groundAt(z, i, j);
          if (tt !== 'walk' && tt !== 'soi') continue;
          const alongI = groundAt(z, i + 1, j) === tt || groundAt(z, i - 1, j) === tt;
          const sg = Math.random() < 0.5 ? 1 : -1;
          Object.assign(pd, { x: i + 0.5, y: j + 0.5, dx: alongI ? sg : 0, dy: alongI ? 0 : sg, t: 6 + Math.random() * 8, on: true });
          break;
        }
      }
    }
    for (const c of bl.cars) {
      if (!c.on) { c.s.visible = false; continue; }
      c.x += c.dir * c.v * dt;
      if ((c.dir > 0 && c.x > c.end) || (c.dir < 0 && c.x < c.end) || !out(Math.floor(c.x), Math.floor(c.j))) { c.on = false; c.s.visible = false; continue; }
      const [sx, sy] = iso(c.x, c.j);
      c.s.position.set(sx, sy); c.s.zIndex = c.x + c.j; c.s.visible = true;
    }
    for (const p of bl.peds) {
      if (!p.on || !bl.cs) { p.s.visible = false; continue; }
      p.t -= dt;
      const nx = p.x + p.dx * 1.1 * dt, ny = p.y + p.dy * 1.1 * dt;
      const tt = groundAt(z, Math.floor(nx), Math.floor(ny));
      if (p.t <= 0 || !out(Math.floor(nx), Math.floor(ny)) || (tt !== 'walk' && tt !== 'soi' && tt !== 'cross')) { p.on = false; p.s.visible = false; continue; }
      p.x = nx; p.y = ny; p.ph += dt * 8;
      const dir: Dir = p.dx > 0 ? 'se' : p.dx < 0 ? 'nw' : p.dy > 0 ? 'sw' : 'ne';
      applyFrame(p.s, frameOf(bl.cs, 'walk', dir, Math.floor(p.ph) % (bl.cs.counts.walk ?? 1)), BODY_K);
      const [sx, sy] = iso(p.x, p.y);
      p.s.position.set(sx, sy); p.s.zIndex = p.x + p.y; p.s.visible = true;
      p.s.alpha = Math.min(0.55, p.t * 0.4);
    }
  }
  /** 56차: 이 차로의 위아래 칸이 거의 다 차도(차도 · 중앙분리대 · 건널목)인가 — 버스는 이런 차로에만 */
  private laneWide(l: Lane) {
    const z = this.zone, ok = (i: number, j: number) => { const t = TYPES[z.tiles[j * z.W + i]]; return t === 'road' || t === 'median' || t === 'cross'; };
    let n = 0, good = 0;
    for (let i = Math.max(0, l.i0); i < Math.min(z.W, l.i1); i += 2) { n++; if (l.j > 0 && l.j < z.H - 1 && ok(i, l.j - 1) && ok(i, l.j + 1)) good++; }
    return n > 0 && good / n >= 0.9;
  }
  /**
   * 87차 차로 잇기: 차로는 가로줄 조각이라 비스듬한 길은 여러 조각으로 나뉜다. 한 조각이 끝나는 곳에서 같은 방향으로 이어지는
   * 옆줄(위아래 두 줄 안) 조각을 다음 차로로 이어, 차가 길을 따라 지도 끝까지 간다 (예전엔 조각 끝에서 사라져 조각 처음에 갑자기 나타났다).
   * 이어 가도 지도 끝에 닿지 않는 길(지도 가운데서 시작하거나 끝나는 길 — 서울 르네상스 종로김밥 앞 좁은 길)에는 차를 두지 않는다
   */
  private laneNext = new Map<Lane, Lane>();
  private lanePrev = new Map<Lane, Lane>();
  private carLanes(): Lane[] {
    const L = this.zone.lanes, z = this.zone, e = z.edges, i0e = e?.i0 ?? 0, i1e = e?.i1 ?? z.W, T = 8;
    this.laneNext.clear(); this.lanePrev.clear();
    const link = (l: Lane, fwd: boolean): Lane | null => {
      let best: Lane | null = null, bs = 1e9;
      const ahead = (l.dir > 0) === fwd;
      for (const o of L) {
        if (o === l || o.dir !== l.dir || Math.abs(o.j - l.j) > 2) continue;
        const ok = ahead ? o.i0 <= l.i1 + 1 && o.i1 > l.i1 + 3 && o.i0 >= l.i0 : o.i1 >= l.i0 - 1 && o.i0 < l.i0 - 3 && o.i1 <= l.i1;
        if (!ok) continue;
        const sc = Math.abs(o.j - l.j) * 1000 + (ahead ? -o.i1 : o.i0);
        if (sc < bs) { bs = sc; best = o; }
      }
      return best;
    };
    for (const l of L) { const n = link(l, true), b = link(l, false); if (l.dir > 0) { if (n) this.laneNext.set(l, n); if (b) this.lanePrev.set(l, b); } else { if (b) this.laneNext.set(l, b); if (n) this.lanePrev.set(l, n); } }
    const ends = (l: Lane, out: boolean) => { // out = 나가는 끝(지도 끝에 닿는가) · 아니면 들어오는 끝
      const seen = new Set<Lane>();
      for (let c: Lane | undefined = l; c && !seen.has(c); c = (out ? this.laneNext : this.lanePrev).get(c)) {
        seen.add(c);
        if (out ? (c.dir > 0 ? c.i1 >= i1e - T : c.i0 <= i0e + T) : (c.dir > 0 ? c.i0 <= i0e + T : c.i1 >= i1e - T)) return true;
      }
      return false;
    };
    const ok = L.filter((l) => ends(l, true) && ends(l, false));
    if (!ok.length && L.length) return L.slice(); // 이어 봐도 끝에 닿는 길이 없는 지도(방콕 나나 · 프롬퐁의 비스듬한 수쿰빗 — 차로 조각이 길의 가운데 줄에만 있다)는 이은 채로 모두 (사라지는 곳이 조각마다에서 이어진 끝으로 준다)
    const keep = new Set(ok);
    for (const [a, b] of [...this.laneNext]) if (!keep.has(a) || !keep.has(b)) this.laneNext.delete(a);
    for (const [a, b] of [...this.lanePrev]) if (!keep.has(a) || !keep.has(b)) this.lanePrev.delete(a);
    return ok;
  }
  /** 87차: 이어진 차로의 맨 앞 조각 (지도 끝으로 나간 차는 여기서 다시 들어온다) */
  private laneHead(l: Lane): Lane {
    const seen = new Set<Lane>();
    let c = l;
    while (this.lanePrev.has(c) && !seen.has(c)) { seen.add(c); c = this.lanePrev.get(c)!; }
    return c;
  }
  private spawnCars() {
    const lanes = this.carLanes().sort((a, b) => b.i1 - b.i0 - (a.i1 - a.i0));
    for (const lane of lanes) {
      // 88차: 지금의 3분의 2 — 차로마다 예전 대수의 2/3 (끝수는 그만큼의 확률로 한 대 더)
      const want = Math.max(1, Math.floor((lane.i1 - lane.i0) / 70)) * (2 / 3);
      const n = Math.floor(want) + (Math.random() < want % 1 ? 1 : 0);
      for (let k = 0; k < n && this.cars.length < MAX_CARS; k++) {
        let models = this.zone.city === 'seoul' ? SEOUL_CARS : this.zone.city === 'hk' ? HK_CARS : CAR_MODELS; // 24차: 서울엔 툭툭·분홍 택시가 없다
        if (!this.laneWide(lane)) models = models.filter((m) => !m.startsWith('bus')); // 56차: 버스는 위아래가 모두 차도인 넓은 길의 안쪽 차로에만 (좁은 길에서 차체가 인도로 넘어오던 것)
        const model = models[Math.floor(Math.random() * models.length)];
        const ct = carSprite(model, lane.dir);
        if (!ct) continue;
        const sprite = new Sprite(ct.tex);
        sprite.anchor.set(ct.ax, ct.ay);
        this.objects.addChild(sprite);
        const max = 4.5 + Math.random() * 2.5;
        // 같은 차로에서는 고르게 띄워 놓는다 (처음부터 겹치지 않게)
        const x = lane.i0 + ((k + 0.2 + Math.random() * 0.6) / n) * (lane.i1 - lane.i0);
        this.cars.push({ lane, x, speed: max, max, sprite, ax: ct.ax, ay: ct.ay, honked: false, bubbleT: 0, model, cab: model.startsWith('taxi') });
      }
    }
    // 89차 시내 택시: 구역마다 적어도 넷 (모자라면 승용차 몇 대를 택시로)
    if (this.realm === 'real' && !this.zone.interior) {
      const want = 4 - this.cars.filter((c) => c.cab).length;
      const pool = this.cars.filter((c) => !c.cab && (c.model ?? '').startsWith('sedan')).sort(() => Math.random() - 0.5);
      for (let k = 0; k < want && k < pool.length; k++) {
        const c = pool[k], model = this.zone.city === 'seoul' ? 'taxi-seoul' : this.zone.city === 'hk' ? 'taxi-hk' : k % 3 === 2 ? 'taxi-green' : 'taxi-pink', ct = carSprite(model, c.lane.dir);
        if (!ct) continue;
        c.sprite.texture = ct.tex; c.sprite.anchor.set(ct.ax, ct.ay); c.ax = ct.ax; c.ay = ct.ay; c.model = model; c.cab = true;
      }
    }
  }
  // ───────── 89차 시내 택시: 넓은 길에선 가끔 멈춰 손님을 기다리고, 누르면 선다 · 곁에 가면 행선지를 묻는다 ─────────
  private cabWant: Car | null = null;
  private cabAsked = false;
  private wideLane = new Map<Lane, boolean>();
  /** 누른 자리의 택시 (몸통 가운데쯤을 눌러야 — 곁을 지나가는 사람을 누르려던 것과 헷갈리지 않게) */
  private cabAt(gx: number, gy: number): Car | null {
    let best: Car | null = null, bz = -1e9;
    for (const c of this.cars) {
      if (!c.cab || !c.sprite.visible) continue;
      const b = c.sprite.getBounds(), mx = (b.maxX - b.minX) * 0.14, my = (b.maxY - b.minY) * 0.12;
      if (gx >= b.minX + mx && gx <= b.maxX - mx && gy >= b.minY + my && gy <= b.maxY - my && c.x + (c.vy ?? 0) > bz) { best = c; bz = c.x + (c.vy ?? 0); }
    }
    return best;
  }
  private hailCab(c: Car) {
    const L = t();
    if (this.fighting) { this.bubble(this.player, L.cabNoFight); return; }
    if (this.cabWant && this.cabWant !== c) this.cabRelease(false);
    c.hail = true; c.stopT = 30; this.cabWant = c; this.cabAsked = false;
    this.carBubble(c, L.cabHailOk[Math.floor(Math.random() * L.cabHailOk.length)]);
    sfx.horn(this.spotOf({ x: c.x, y: c.lane.j + 0.5 } as Walker));
    this.cancelActs();
    // 차 옆 인도(없으면 차 바로 옆 칸)까지 걸어간다
    const ci = Math.floor(c.x), cj = c.lane.j;
    const spots: [number, number][] = [[ci, cj + 1], [ci, cj - 1], [ci + 1, cj + 1], [ci - 1, cj + 1], [ci + 1, cj - 1], [ci - 1, cj - 1], [ci, cj + 2], [ci, cj - 2]];
    spots.sort((a, b) => Math.hypot(a[0] - this.player.x, a[1] - this.player.y) - Math.hypot(b[0] - this.player.x, b[1] - this.player.y));
    for (const [a, b] of spots) if (walkable(this.zone, a, b) && this.walkTo(a, b)) { this.rippleAt(a, b); return; }
  }
  /** 행선지를 고르지 않았거나 타고 떠났으면 차를 보낸다 */
  cabRelease(rode: boolean) {
    const c = this.cabWant;
    this.cabWant = null; this.cabAsked = false;
    if (!c) return;
    c.hail = false; c.stopT = 0;
    if (!rode && c.sprite.visible) { const L = t(); this.carBubble(c, L.cabBye[Math.floor(Math.random() * L.cabBye.length)]); }
  }
  /** 89차: 건물 앞 칸 (택시가 내려 주는 자리) */
  frontTile(k: number): [number, number] | null {
    if (k < 0) return [this.zone.door.i, this.zone.door.j];
    const f = this.frontCached(k);
    return f ? [f[0], f[1]] : null;
  }

  // ───────────────────────── 바깥에서 부르는 것 ─────────────────────────
  setLook(look: Look) {
    this.dress(this.player, look, this.gear.weapon, this.gear.armor);
  }
  /** 34차 관리자 성능 표시: 장면에 올라간 것들의 수 */
  perfInfo() {
    let sprites = 0;
    const walk = (c: Container) => { for (const ch of c.children) { sprites++; if ((ch as Container).children?.length) walk(ch as Container); } };
    walk(this.root);
    return { walkers: this.walkers.length, objects: this.objects.children.length, sprites, zone: this.zone.id, W: this.zone.W, H: this.zone.H, room: this.zone.interior?.kind ?? '' };
  }
  setGear(g: Gear) {
    // 45차: 천국에서도 천국의 무기는 든다 (침공한 악마와 싸우려고) — 다른 세계의 무기는 gear()가 이미 뺐다
    const changed = g.weapon !== this.gear.weapon || g.armor.join() !== this.gear.armor.join();
    this.gear = g;
    if (changed && this.player) this.dress(this.player, this.player.look, g.weapon, g.armor);
    if (changed && this.player) for (const r of this.walkers ?? []) if (r.kind === 'reflection' && !r.spar) this.dress(r, this.player.look, g.weapon, g.armor); // 80차: 거울 속 인간은 늘 지금의 나를 입는다 (예전엔 층에 들어올 때의 빈손)
  }
  /** 영혼의 스탯: 생명력 → 최대 체력, 힘 → 피해, 민첩 → 피하기, 신앙 → 치명타·회복 */
  private born = 1000;
  setStats(s: Stats, rank = this.rank, born = this.born) {
    this.stats = s;
    this.rank = rank;
    this.born = born;
    const p = this.player;
    const max = maxHpFor(s.vit, rank, born); // 55차: 생명력 > 영격 · 78차: 타고난 체력까지 (빠져 있어 최대 체력이 main과 달라 체력이 오르내리며 찼다)
    if (p.maxHp !== max) { p.hp = Math.round((p.hp / p.maxHp) * max); p.maxHp = max; this.hooks.hp(p.hp, p.maxHp); }
  }
  setStance(s: Stance) {
    this.stance = s;
  }
  /** 실시간: 내 위치 (다른 사람에게 보낼 것) */
  netPos(): NetPos {
    const p = this.player;
    const end = p.path.length ? p.path[p.path.length - 1] : null;
    return {
      x: Math.round(p.x * 100) / 100, y: Math.round(p.y * 100) / 100, d: p.dir, m: p.path.length ? 1 : 0,
      t: end ? [end[0] + 0.5, end[1] + 0.5] : undefined,
      v: end ? Math.round(p.speed * (isDanger(p.hp, p.maxHp) ? DANGER_SPEED : 1) * 100) / 100 : undefined,
      a: p.act && p.act.anim !== 'fall' ? p.act.anim : undefined,
      h: Math.round((p.hp / p.maxHp) * 100) / 100,
      c: this.criminalT > 0 ? 1 : undefined,
      k: this.dead ? 1 : undefined,
    };
  }
  /** 42차: 내 둘레 40칸 안에 다른 사람이 없다 (보내는 횟수를 더 줄인다) */
  get netAlone() { const p = this.player; return !this.walkers.some((w) => w.kind === 'remote' && !w.lingerT && Math.hypot(w.x - p.x, w.y - p.y) < 40); }
  /** 실시간: 다른 사람 나타남·움직임 */
  // ───────────────────────── 42차: 죽은 뒤 건너가는 장면 ─────────────────────────
  // 세상이 멈추고(차·사람·괴물 모두 그 자리에) 쓰러진 몸과 장면에 나오는 이들만 움직인다. 회색으로 바래는 것·글·어둠은 main(passage.ts)이 맡는다
  private passage = false;
  private passFx: ((dt: number) => void) | null = null;
  passageStart() {
    this.passage = true;
    for (const w of this.walkers) { w.path = []; w.target = null; if (w.bubble) w.bubble.visible = false; }
    this.ring.visible = false; this.reachRing.visible = false; this.arrow.visible = false; this.danger.clear();
    this.labelT = 0; this.drawLabel(null);
  }
  private updatePassage(dt: number) {
    this.time += dt;
    for (const w of this.walkers) {
      if (!w.actor && !w.isPlayer) continue;
      let moving = false;
      if (w.glide) {
        const g = w.glide, dx = g.tx - w.x, dy = g.ty - w.y, d = Math.hypot(dx, dy);
        if (d > 0.02) {
          const st = Math.min(d, g.v * dt);
          w.x += (dx / d) * st; w.y += (dy / d) * st;
          if (!w.isPlayer || !this.dead) { moving = true; w.dir = dirFromTile(dx, dy, w.dir); }
        } else w.glide = undefined;
      }
      w.anim = moving ? w.anim + dt * (w.glide?.v ?? 1) * 8.5 : 0;
      this.pose(w, moving, dt);
      const [sx, sy0] = iso(w.x, w.y);
      const sy = sy0 - (w.hover ?? 0); // 53차: 하늘에서 내려오거나 날아오르는 몸
      w.sprite.position.set(sx, sy + (w.sink ?? 0));
      w.sprite.zIndex = w.x + w.y + (w.isPlayer && this.dead ? -0.3 : 0) + (w.zb ?? 0);
    }
    this.passFx?.(dt);
  }
  /** 장면에 나오는 이 (그림을 다 불러온 뒤에 세운다) */
  private async passActor(look: Look, x: number, y: number) {
    await charSet(look);
    const w = this.makeWalker(look, Math.floor(x), Math.floor(y), 'passer');
    w.x = x; w.y = y; w.actor = true; w.speed = 1;
    this.walkers.push(w);
    return w;
  }
  /** 화면 오른쪽(+1,-1) 방향으로 화면 끝까지의 칸 수 */
  private halfTiles() { return this.app.screen.width / 2 / this.zoom / TW + 1.4; }
  private after(ms: number) { return new Promise<void>((r) => setTimeout(r, ms)); }
  /** 53차: 걸린 시간으로 0→1 (프레임이 느려도 제 시간에 끝난다) */
  private async tween(sec: number, f: (q: number) => void) { const t0 = performance.now(); for (;;) { const q = Math.min(1, (performance.now() - t0) / (sec * 1000)); f(q); if (q >= 1) return; await this.after(16); } }
  private glideTo(w: Walker, x: number, y: number, v: number) { w.glide = { tx: x, ty: y, v }; }
  /** 발소리 (걷는 동안 0.45초마다) */
  private steps(sec: number, heavy: boolean) { const n = Math.floor(sec / 0.45); for (let k = 0; k < n; k++) setTimeout(() => sfx.step(heavy), k * 450); }

  /**
   * 지옥으로 끌려간다 — 세 가지 중 하나:
   * 0 검은 판초를 길게 뒤집어쓴 성게머리 악마 둘이 화면 밖 양쪽에서 걸어와, 몸을 끌고 화면 밖으로 사라진다
   * 1 갓을 쓴 저승사자가 검은 문을 열고 나와, 몸에서 일어선 넋을 데리고 문 안으로 사라진다 (문이 닫힌다)
   * 2 땅이 갈라지고 거대한 검은 짐승의 손이 솟아 몸을 움켜쥐고 땅 아래로 가라앉는다
   * 끝날 무렵(어둠이 내려도 될 때) 돌아온다
   */
  async hellTake(kind: 0 | 1 | 2) {
    const p = this.player, P = { x: p.x, y: p.y };
    if (kind === 0) {
      const h = this.halfTiles();
      const [L, R] = await Promise.all([this.passActor(PONCHO_DEMON, P.x - h, P.y + h), this.passActor(PONCHO_DEMON, P.x + h, P.y - h - 0.4)]);
      const tIn = 3.0, v = (h * Math.SQRT2) / tIn;
      this.glideTo(L, P.x - 0.6, P.y + 0.6, v); this.glideTo(R, P.x + 0.62, P.y - 0.62, v);
      this.steps(tIn, true);
      await this.after(tIn * 1000 + 250);
      L.dir = dirFromTile(P.x - L.x, P.y - L.y, L.dir); R.dir = dirFromTile(P.x - R.x, P.y - R.y, R.dir);
      await this.after(1100);
      // 끌고 간다: 화면 왼쪽 아래로 (몸은 둘 사이에서 질질 끌린다)
      const T = { x: P.x - h - 1.5, y: P.y + h + 2.5 }, v2 = 0.95;
      this.glideTo(L, T.x - 0.6, T.y + 0.6, v2); this.glideTo(p, T.x, T.y, v2); this.glideTo(R, T.x + 0.62, T.y - 0.62, v2);
      this.steps(3.6, true);
      await this.after(3200);
      return;
    }
    if (kind === 1) {
      const D = { x: P.x + 1.45, y: P.y - 1.45 };
      const g = new Graphics();
      g.zIndex = 1e6 - 30; // 문은 이 세상 것이 아니다: 고가·차양에 가리지 않고 앞에 선다 (나오는 이와 넋은 그보다 앞)
      this.objects.addChild(g);
      let alpha = 0, open = 0, smoke: { x: number; y: number; r: number; t: number }[] = [];
      const [dx0, dy0] = iso(D.x, D.y);
      const DW = 44, DH = 84;
      this.passFx = (dt) => {
        if (Math.random() < dt * 14 * alpha) smoke.push({ x: dx0 + (Math.random() - 0.5) * DW * 1.3, y: dy0 - Math.random() * 10, r: 4 + Math.random() * 6, t: 0 });
        smoke = smoke.filter((q) => (q.t += dt) < 1.6);
        g.clear();
        for (const q of smoke) g.circle(q.x, q.y - q.t * 18, q.r + q.t * 10).fill({ color: 0x080606, alpha: 0.35 * (1 - q.t / 1.6) * alpha });
        if (alpha <= 0) return;
        // 문틀: 검게 옻칠한 두 기둥과 지붕돌, 안은 빛 하나 없는 어둠
        g.rect(dx0 - DW / 2 - 6, dy0 - DH - 10, DW + 12, 10).fill({ color: 0x141012, alpha });
        g.rect(dx0 - DW / 2 - 9, dy0 - DH - 14, DW + 18, 5).fill({ color: 0x0c0a0a, alpha });
        g.rect(dx0 - DW / 2 - 6, dy0 - DH, 6, DH).fill({ color: 0x141012, alpha });
        g.rect(dx0 + DW / 2, dy0 - DH, 6, DH).fill({ color: 0x141012, alpha });
        g.rect(dx0 - DW / 2, dy0 - DH, DW, DH).fill({ color: 0x000000, alpha });
        // 문짝 둘: 열릴수록 좁아지며 안쪽으로 젖혀진다
        const ww = (DW / 2) * (1 - open);
        if (ww > 0.5) {
          g.poly([dx0 - DW / 2, dy0 - DH, dx0 - DW / 2 + ww, dy0 - DH + open * 6, dx0 - DW / 2 + ww, dy0 - open * 6, dx0 - DW / 2, dy0]).fill({ color: 0x1a1618, alpha });
          g.poly([dx0 + DW / 2, dy0 - DH, dx0 + DW / 2 - ww, dy0 - DH + open * 6, dx0 + DW / 2 - ww, dy0 - open * 6, dx0 + DW / 2, dy0]).fill({ color: 0x1a1618, alpha });
          for (const sx of [-1, 1]) for (const fy of [0.25, 0.5, 0.75]) g.circle(dx0 + sx * (DW / 2 - ww * 0.82), dy0 - DH * fy, 1.6).fill({ color: 0x3a3436, alpha });
        }
        g.ellipse(dx0, dy0 + 2, DW * 0.7, 7).fill({ color: 0x000000, alpha: 0.4 * alpha });
      };
      const fade = async (to: number, sec: number, set: (v: number) => void, from: number) => { const n = Math.max(1, Math.round(sec * 30)); for (let k = 1; k <= n; k++) { set(from + (to - from) * (k / n)); await this.after(1000 / 30); } };
      await fade(1, 1.1, (v) => (alpha = v), 0);
      sfx.doorCreak();
      await fade(1, 1.0, (v) => (open = v), 0);
      const rp = await this.passActor(REAPER_LOOK, D.x, D.y);
      rp.sprite.alpha = 0; rp.zb = 1e6;
      for (let k = 1; k <= 10; k++) setTimeout(() => (rp.sprite.alpha = k / 10), k * 50);
      this.glideTo(rp, P.x + 0.55, P.y - 0.55, 0.75);
      this.steps(1.6, false);
      await this.after(1700);
      rp.dir = dirFromTile(P.x - rp.x, P.y - rp.y, rp.dir);
      await this.after(700);
      // 몸에서 넋이 일어선다 (반쯤 비친 같은 모습)
      const soul = await this.passActor({ ...p.look }, P.x, P.y);
      soul.sprite.alpha = 0; soul.zb = 1e6;
      soul.dir = dirFromTile(rp.x - P.x, rp.y - P.y, p.dir);
      for (let k = 1; k <= 12; k++) setTimeout(() => (soul.sprite.alpha = 0.55 * (k / 12)), k * 60);
      await this.after(1100);
      this.glideTo(rp, D.x, D.y, 0.7);
      setTimeout(() => this.glideTo(soul, D.x, D.y, 0.7), 450);
      this.steps(2.4, false);
      // 문턱을 넘으면 어둠에 녹는다
      const melt = (w: Walker, a0: number) => { const id = setInterval(() => { if (w.sprite.destroyed) { clearInterval(id); return; } if (Math.hypot(w.x - D.x, w.y - D.y) < 0.5) { w.sprite.alpha = Math.max(0, w.sprite.alpha - 0.08 * a0); if (w.sprite.alpha <= 0) clearInterval(id); } }, 33); };
      melt(rp, 1); melt(soul, 0.55);
      await this.after(2700);
      sfx.doorCreak(true);
      await fade(0, 0.6, (v) => (open = v), 1);
      await this.after(300);
      return;
    }
    // 2: 짐승의 손
    const tex = beastHand();
    const [px0, py0] = iso(P.x, P.y);
    const pit = new Graphics(); pit.zIndex = P.x + P.y - 0.6;
    const hand = new Sprite(tex.open); hand.anchor.set(0.5, 1); hand.scale.set(0.5);
    hand.position.set(px0, py0 + 150); hand.zIndex = 1e6 - 30; // 손은 고가·차양에 가리지 않는다
    const mask = new Graphics().rect(px0 - 220, py0 - 420, 440, 422).fill(0xffffff);
    this.objects.addChild(pit, hand, mask);
    hand.mask = mask;
    let r = 0, shake = 0, close = 0;
    const cracks = Array.from({ length: 9 }, (_, k) => ({ a: (k / 9) * Math.PI * 2 + Math.random() * 0.4, l: 0.8 + Math.random() * 0.8 }));
    this.passFx = () => {
      pit.clear();
      if (r > 0) {
        for (const c of cracks) { const L = 50 * r * c.l; pit.moveTo(px0, py0).lineTo(px0 + Math.cos(c.a) * L, py0 + Math.sin(c.a) * L * 0.5); }
        pit.stroke({ color: 0x050404, width: 2 });
        pit.ellipse(px0, py0, 40 * r * (1 - close * 0.9), 15 * r * (1 - close * 0.9)).fill(0x000000);
        pit.ellipse(px0, py0 - 1, 44 * r * (1 - close * 0.9), 17 * r * (1 - close * 0.9)).stroke({ color: 0x2a2424, width: 2 });
      }
      this.root.position.set(shake ? (Math.random() * 2 - 1) * shake : 0, shake ? (Math.random() * 2 - 1) * shake * 0.6 : 0);
    };
    const tween = async (sec: number, f: (k: number) => void) => { const n = Math.max(1, Math.round(sec * 30)); for (let k = 1; k <= n; k++) { f(k / n); await this.after(1000 / 30); } };
    sfx.groundCrack();
    shake = 3;
    await tween(0.9, (k) => (r = k));
    await tween(1.1, (k) => { hand.y = py0 + 150 - 150 * (1 - (1 - k) * (1 - k)); });
    shake = 1;
    await this.after(500);
    // 움켜쥔다: 주먹이 몸을 감싼다 (몸은 주먹 안으로)
    hand.texture = tex.fist;
    p.sprite.visible = false; p.sprite.alpha = 0;
    sfx.thud(sfx.spot(0, 0));
    shake = 4;
    await this.after(700);
    shake = 2;
    await tween(1.3, (k) => { hand.y = py0 + 150 * k * k; });
    shake = 0;
    await tween(0.6, (k) => (close = k));
    await this.after(400);
    this.root.position.set(0, 0);
  }
  /** 천국으로: 몸 위로 빛기둥이 내리고, 하얗게 빛나는 넋이 일어나 위로 떠오른다 */
  async soulRise() {
    const p = this.player, cs = p.cs;
    const [sx, sy] = iso(p.x, p.y);
    // 세상은 저물녘처럼 어두워지고(빛과 넋만 밝다), 빛기둥과 넋은 고가·차양에 가리지 않는 맨 위 층에
    const dusk = new ColorMatrixFilter(); dusk.brightness(0.55, false); dusk.saturate(-0.35, true);
    this.ground.filters = [dusk]; this.objects.filters = [dusk];
    const top = new Container(); this.camera.addChild(top);
    const beam = new Graphics();
    beam.blendMode = 'add';
    top.addChild(beam);
    const soul = new Sprite(), glow = new Sprite();
    const f = cs ? frameOf(cs, 'idle', 'sw', 0) : null;
    if (f) { applyFrame(soul, f, bk(p)); applyFrame(glow, f, bk(p)); }
    const white = new ColorMatrixFilter();
    white.matrix = [0, 0, 0, 0, 1, 0, 0, 0, 0, 0.97, 0, 0, 0, 0, 0.86, 0, 0, 0, 1, 0];
    soul.filters = [white];
    const white2 = new ColorMatrixFilter(); white2.matrix = white.matrix.slice() as typeof white.matrix;
    glow.filters = [white2, new BlurFilter({ strength: 10 })];
    glow.scale.x *= 1.25; glow.scale.y *= 1.12;
    glow.blendMode = 'add';
    for (const s of [glow, soul]) { s.alpha = 0; s.position.set(sx, sy); top.addChild(s); }
    let b = 0;
    this.passFx = () => {
      beam.clear();
      if (b <= 0) return;
      for (let k = 0; k < 12; k++) beam.rect(sx - 20 + k * 1.4, sy - 560, 40 - k * 2.8, 560).fill({ color: 0xffe8a8, alpha: 0.03 * b });
      beam.ellipse(sx, sy, 30, 11).fill({ color: 0xfff0c0, alpha: 0.3 * b });
    };
    const tween = async (sec: number, fn: (k: number) => void) => { const n = Math.max(1, Math.round(sec * 30)); for (let k = 1; k <= n; k++) { fn(k / n); await this.after(1000 / 30); } };
    await tween(0.9, (k) => (b = k));
    await tween(0.8, (k) => { soul.alpha = 0.95 * k; glow.alpha = 0.9 * k; });
    await tween(2.6, (k) => { const y = sy - 190 * k * k, sw = Math.sin(k * 6) * 3; soul.position.set(sx + sw, y); glow.position.set(sx + sw, y); soul.alpha = 0.95 * (1 - k * 0.4); glow.alpha = 0.9 * (1 - k * 0.2); });
  }
  /** 50차: 염소대왕 방의 카메라 — 상담 전에는 나와 염소대왕 사이, 끝나면 나를 따라간다 (휴대폰에서 환전상 쪽이 보이게) */
  gkFocus = true;
  /** 염소대왕과 이야기하기 전에는 방을 나갈 수 없다: 판관석에서 한마디 */
  gkBlock() {
    const k = this.walkers.find((w) => w.kind === 'goatking');
    if (!k) return;
    const c = t().gkWait;
    this.bubble(k, c[Math.floor(Math.random() * c.length)]);
  }
  /** 경계의 해변 · 지옥 방에서 깨어난다: 잠시 누워 있다가 일어선다 */
  wakeUp(sec: number) {
    const p = this.player;
    p.down = sec; p.act = null; p.path = []; p.target = null;
  }
  /** 천국에 닿은 뒤: 황색날개가 곁에 와 선다 (없으면 불러온다) */
  ywMeet() {
    if (this.realm !== 'heaven' || this.ywAwayFlag) return false;
    const p = this.player;
    let yw = this.walkers.find((w) => w.kind === 'yellowwing');
    const spot = this.nearestWalkable(Math.floor(p.x + 1), Math.floor(p.y)) ?? [Math.floor(p.x), Math.floor(p.y)];
    if (!yw) yw = this.makeYellowWing(spot[0], spot[1]);
    yw.x = spot[0] + 0.5; yw.y = spot[1] + 0.5; yw.path = []; yw.wait = 8;
    yw.dir = dirFromTile(p.x - yw.x, p.y - yw.y, yw.dir);
    p.dir = dirFromTile(yw.x - p.x, yw.y - p.y, p.dir);
    return true;
  }

  // ───────────────────────── 41차: 몹 나누기 (구역 방장) ─────────────────────────
  // 방장 기기가 이 구역의 행인·적·괴물·필드 보스를 움직이고 0.2초마다 나눠 준다. 손님은 그것을 비춰(거울) 그리고,
  // 때리면 방장에게 알린다. 쓰러뜨린 사람의 기기에 돈·물건·행위가 남는다. (나중에 전용 서버가 방장 자리를 맡는다)
  netRole: 'solo' | 'host' | 'guest' = 'solo';
  mobOut: MobOut | null = null;
  private netHost = '';
  private nidSeq = 0;
  private sentSig = new Map<number, string>();
  private mirrors = new Map<number, Walker>();
  private snapT = 0;
  private topT = 3;
  private reqT = 0;
  private askIds = new Set<number>();
  /** 나누는 것: 행인 · 거리의 적 · 지옥 괴물(층주 포함) · 필드 보스. 장사꾼·경비병·천사·따라오는 이·쫓아오는 대식자는 각자 */
  private isShared(w: Walker): boolean {
    if (w.isPlayer || w.kind === 'remote' || w.mirror || w.insitor) return false; // 103차 인시토르는 나만의 싸움
    if (w.fb) return true;
    if (w.kind === 'monster') return !!w.mdef; // 93차: 천국 침공 악마도 방장 기기가 굴린다 (여러 기기에 같은 악마)
    if (w.kind === 'angel') return w.hostAngel !== undefined || !!w.gateWarden; // 93차: 악마와 싸우는 천사(파수 · 하늘의 군대)도
    if (w.kind === 'passer') return !w.tail && !w.vend && !w.still;
    return w.kind === 'thug';
  }
  /** 몹이 볼 수 있는 사람들: 나 + (방장이면) 같은 구역 손님들 */
  private bodies(): Walker[] {
    const out: Walker[] = [];
    if (!this.dead) out.push(this.player);
    if (this.netRole === 'host') for (const w of this.walkers) if (w.kind === 'remote' && !w.lingerT && w.down <= 0 && !w.rinfo?.hidden) out.push(w);
    if (!out.length) out.push(this.player);
    return out;
  }
  private nearestBody(w: Walker): Walker {
    let best = this.player, bd = Infinity;
    for (const b of this.bodies()) { const d = Math.hypot(b.x - w.x, b.y - w.y); if (d < bd) { bd = d; best = b; } }
    return best;
  }
  /** 새 몹이 날 자리: 둘레에 몹이 가장 적은 사람 곁 */
  private leastBody(): Walker {
    const bs = this.bodies();
    if (bs.length === 1) return bs[0];
    let best = bs[0], bn = Infinity;
    for (const b of bs) {
      let n = 0;
      for (const w of this.walkers) if (this.isShared(w) && Math.hypot(w.x - b.x, w.y - b.y) < 24) n++;
      if (n < bn) { bn = n; best = b; }
    }
    return best;
  }
  /** 방장이 정해졌다 (main.ts → net.ts 에서) */
  setNet(host: boolean, hostId: string, peers: number) {
    const role: 'solo' | 'host' | 'guest' = peers === 0 ? 'solo' : host ? 'host' : 'guest';
    this.netHost = hostId;
    const prev = this.netRole;
    if (role === prev) return;
    this.netRole = role;
    this.sentSig.clear();
    if (role === 'guest') {
      // 손님이 되었다: 내 기기가 만든 몹은 걷어 내고 방장의 것을 비춘다
      for (const w of this.walkers.slice()) if (this.isShared(w)) { if (this.player.target === w) this.player.target = null; this.removeWalker(w); }
      this.mirrors.clear();
      this.preloadMobArt(); // 52차: 이 층 · 이 거리에 나올 몹 그림을 미리 불러 둔다 (방장의 몹이 처음 몇 초 안 보이던 것)
    } else if (prev === 'guest') {
      // 방장이 되었다 (먼저 온 사람이 떠났다) — 52차: 비추던 것을 걷지 않고 그 자리 그대로 내 몹으로 이어받는다 (몹이 한꺼번에 사라졌다 새로 나타나던 것)
      let kept = 0;
      for (const w of this.mirrors.values()) {
        if (w.down > 0 || w.sprite.destroyed) { if (this.player.target === w) this.player.target = null; this.removeWalker(w); continue; }
        w.mirror = undefined; w.path = []; w.target = null; w.home = [Math.floor(w.x), Math.floor(w.y)]; w.wait = Math.random() * 2; w.act = null;
        if (w.mdef) { w.speed = w.mdef.speed; }
        kept++;
      }
      this.mirrors.clear();
      this.sentSig.clear();
      if (!kept) this.populateShared(); else this.topT = 0.5; // 모자라면 곧 채운다
    }
  }
  private preloadMobArt() {
    const h = this.zone.hell;
    if (h) {
      const def = floorDef(h.floor);
      for (const k of [...def.monsters, def.boss]) { const m = MONSTERS[k]; if (m) void charSet(this.monsterLook(m), m.weapon === undefined ? null : m.weapon ?? null); }
      return;
    }
    if (this.realm !== 'real') return;
    for (const g of ['robber', 'mafia', 'pickpocket', 'collector', this.zone.city ? 'enforcer' : 'boxer'] as const) void charSet(this.npcLook('thug', undefined, g), this.npcWeapon('thug', g));
    if (this.gangZone()) for (const l of MAFIA_LOOKS.slice(0, 4)) void charSet(l, 'pistol'); // 56차: 마피아 구역이면 자주 나오는 벌을 미리 합쳐 둔다
    for (let k = 0; k < 4; k++) void charSet(this.npcLook('passer'));
  }
  private populateShared() {
    if (this.zone.interior || this.realm === 'ghost' || this.realm === 'border') return;
    if (this.zone.hell) {
      for (let k = 0; k < this.sharedBase().monster; k++) this.spawnMonster();
      if (!this.bossDown && !this.walkers.some((w) => w.mdef?.boss)) this.spawnBoss();
      if (FIELD_BOSS[this.zone.hell.floor]) this.spawnFieldBosses();
      if (this.zone.hell.dark) this.spawnLurkers();
      return;
    }
    const b = this.sharedBase();
    for (let n = 0; n < b.passer; n++) this.spawnNpc('passer');
    for (let n = 0; n < b.thug; n++) this.spawnNpc('thug');
    if (this.realm === 'real' && !this.zone.city) this.spawnFieldBosses();
  }
  private sharedBase(): { passer: number; thug: number; monster: number } {
    if (this.zone.hell) return { passer: 0, thug: 0, monster: this.zone.hell.floor === 1 ? 22 : 12 };
    if (this.realm === 'heaven') return { passer: PED_COUNT, thug: 0, monster: 0 };
    return { passer: PED_COUNT + (this.realm === 'real' ? 10 : 0), thug: this.streetHostiles(), monster: 0 };
  }
  /** 손님이 있으면 몹을 더 (손님 한 명에 8할씩, 셋까지) · 손님이 떠나면 아무도 없는 곳의 몹부터 줄인다 */
  private topUp() {
    if (this.zone.interior || this.realm === 'ghost' || this.realm === 'border') return;
    const bs = this.bodies();
    const mult = 1 + 0.8 * Math.min(3, Math.max(0, bs.length - 1));
    const base = this.sharedBase();
    const cat = (w: Walker) => (w.fb ? '' : w.kind === 'monster' ? (w.mdef && !w.mdef.boss && !w.raider && !w.kid && !w.lurk && !w.insitor ? 'monster' : '') : w.kind);
    if (this.zone.hell?.dark) this.spawnLurkers(); // 103차: 쓰러진 숨은 악마는 아무도 안 볼 때 제자리에 다시
    for (const k of ['passer', 'thug', 'monster'] as const) {
      if (!base[k]) continue;
      const list = this.walkers.filter((w) => this.isShared(w) && cat(w) === k);
      const want = Math.round(base[k] * mult);
      if (list.length < want) { for (let n = 0; n < Math.min(2, want - list.length); n++) { if (k === 'monster') this.spawnMonster(); else this.spawnNpc(k); } }
      else if (list.length > want + 2) {
        let cut = Math.min(2, list.length - want);
        for (const w of list) {
          if (cut <= 0) break;
          if (w.down > 0 || w.target) continue;
          if (bs.every((b) => Math.hypot(b.x - w.x, b.y - w.y) > 30)) { this.removeWalker(w); cut--; }
        }
      }
    }
  }
  private sigOf(w: Walker) {
    return JSON.stringify([w.kind, w.look, w.weapon, w.armor, w.size ?? 1, w.maxHp, w.mdef?.key ?? '', w.fb ?? '', w.gang ?? '', w.weak ?? '', w.tour ?? '', w.monster ? 1 : 0, w.civ ?? '']);
  }
  private descOf(w: Walker) {
    return { i: w.nid, k: w.kind, l: w.look, w: w.weapon, ar: w.armor, s: w.size ?? 1, hp: w.maxHp, m: w.mdef?.key, fb: w.fb, g: w.gang, wk: w.weak, t: w.tour, c: w.civ, mo: w.monster ? 1 : 0, x: Math.round(w.x * 100), y: Math.round(w.y * 100), sp: w.speed, ...(w.raider ? { rd: 1 } : {}) };
  }
  /** 방장: 0.2초마다 손님 둘레 40칸 안의 몹을 나눠 준다 (새로 나왔거나 생김새가 바뀐 것은 생김새도) */
  private hostTick(dt: number) {
    if ((this.topT -= dt) <= 0) { this.topT = 3; this.topUp(); }
    if ((this.snapT -= dt) > 0) return;
    this.snapT = 0.2;
    const guests = this.walkers.filter((w) => w.kind === 'remote' && !w.lingerT);
    if (!guests.length || !this.mobOut) return;
    const rows: unknown[] = [], descs: unknown[] = [];
    for (const w of this.walkers) {
      if (!this.isShared(w) || w.sprite.destroyed) continue;
      if (!guests.some((b) => Math.hypot(b.x - w.x, b.y - w.y) < 40)) continue;
      w.nid ??= ++this.nidSeq;
      const sig = this.sigOf(w);
      if (this.sentSig.get(w.nid) !== sig) { this.sentSig.set(w.nid, sig); descs.push(this.descOf(w)); }
      if (w.act !== w.netActRef) { w.netActRef = w.act; if (w.act && w.act.anim !== 'fall') w.netActN = ((w.netActN ?? 0) + 1) % 1000; }
      const row: unknown[] = [w.nid, Math.round(w.x * 100), Math.round(w.y * 100), Math.max(0, DIRS.indexOf(w.dir)), Math.round((100 * Math.max(0, w.hp)) / (w.maxHp || 1)), w.down > 0 ? 1 : 0, w.netActN ?? 0];
      if (w.act && w.act.anim !== 'fall') row.push(w.act.anim);
      rows.push(row);
    }
    if (descs.length) this.mobOut.desc(descs);
    this.mobOut.snap(rows);
  }
  /** 방장: 손님이 모르는 몹의 생김새를 달라고 했다 */
  mobReq(ids: number[]) {
    if (this.netRole !== 'host') return;
    const out: unknown[] = [];
    for (const id of ids) { const w = this.walkers.find((x) => x.nid === id && this.isShared(x)); if (w) out.push(this.descOf(w)); }
    if (out.length) this.mobOut?.desc(out);
  }
  /** 손님: 오래(2.5초) 소식이 없는 거울은 걷는다 · 모르는 번호는 모아서 묻는다 */
  private guestTick() {
    for (const [id, w] of this.mirrors) if (this.time - w.mirror!.seen > 2.5) { if (this.player.target === w) this.player.target = null; this.removeWalker(w); this.mirrors.delete(id); }
    if (this.askIds.size && this.time > this.reqT) { this.reqT = this.time + 1.2; this.mobOut?.req([...this.askIds]); this.askIds.clear(); }
  }
  mobSnap(host: string, l: unknown[]) {
    if (this.netRole !== 'guest' || host !== this.netHost) return;
    for (const raw of l) {
      if (!Array.isArray(raw)) continue;
      const [id, x, y, di, hp, dn, an, a] = raw as [number, number, number, number, number, number, number, string | undefined];
      const w = this.mirrors.get(id);
      if (!w) { this.askIds.add(id); continue; }
      const m = w.mirror!;
      m.tx = x / 100; m.ty = y / 100; m.d = DIRS[di] ?? w.dir; m.seen = this.time;
      const ratio = Math.max(0, Math.min(1, hp / 100));
      if (ratio < w.hp / (w.maxHp || 1) - 0.005) w.barT = 5;
      w.hp = ratio * w.maxHp;
      if (dn && w.down <= 0) { w.down = 999; w.act = { anim: 'fall', t: 0 }; w.path = []; if (this.player.target === w) this.player.target = null; }
      else if (!dn && w.down > 0) { w.down = 0; w.act = null; }
      if (an !== m.an) { const first = m.an < 0; m.an = an; if (!first && a && !dn && w.cs?.counts[a as Anim]) w.act = { anim: a as Anim, t: 0 }; }
    }
  }
  mobDesc(host: string, l: unknown[]) {
    if (this.netRole !== 'guest' || host !== this.netHost) return;
    for (const raw of l) {
      const d = raw as { i: number; k: string; l: Look; w: string | null; ar: string[]; s: number; hp: number; m?: string; fb?: string; g?: Walker['gang']; wk?: Walker['weak']; t?: Walker['tour']; c?: Civ; mo?: number; x: number; y: number; sp?: number; rd?: number };
      if (!d || typeof d.i !== 'number' || !d.l || typeof d.x !== 'number') continue;
      const x = d.x / 100, y = d.y / 100;
      const old = this.mirrors.get(d.i);
      if (old) {
        old.mirror!.tx = x; old.mirror!.ty = y;
        if (JSON.stringify([old.look, old.weapon, old.armor]) !== JSON.stringify([d.l, d.w ?? null, d.ar ?? []])) this.dress(old, d.l, d.w ?? null, d.ar ?? []);
        old.gang = d.g; old.weak = d.wk; old.tour = d.t; old.civ = d.c && d.c in CIV ? d.c : undefined; old.fb = d.fb; old.size = d.s; old.maxHp = d.hp; old.monster = !!d.mo;
        old.mdef = d.m ? MONSTERS[d.m] : undefined;
        continue;
      }
      const md = d.m ? MONSTERS[d.m] : undefined;
      const kind = (['passer', 'thug', 'monster', 'angel'].includes(d.k) ? d.k : 'passer') as NpcKind;
      const w = md ? this.makeMonster(md, Math.floor(x), Math.floor(y)) : this.makeWalker(d.l, Math.floor(x), Math.floor(y), kind, d.w ?? null, d.ar ?? []);
      if (md && JSON.stringify(d.l) !== JSON.stringify(w.look)) this.dress(w, d.l, d.w ?? null, d.ar ?? []);
      w.kind = kind; w.x = x; w.y = y;
      w.gang = d.g; w.weak = d.wk; w.tour = d.t; w.civ = d.c && d.c in CIV ? d.c : undefined; w.fb = d.fb; w.size = d.s; w.maxHp = w.hp = d.hp; w.monster = !!d.mo;
      if (d.sp) w.speed = d.sp;
      w.nid = d.i;
      w.rd = !!d.rd;
      if (this.realm === 'heaven' && md) w.invader = true; // 93차: 천국의 괴물 거울은 침공 악마 (칠 수 있고, 수를 센다)
      if (kind === 'angel') this.giveWings(w, 0xf8f4ea);
      w.mirror = { tx: x, ty: y, d: w.dir, seen: this.time, an: -1, mv: false };
      this.walkers.push(w);
      this.mirrors.set(d.i, w);
    }
  }
  /** 거울: 방장이 보낸 자리로 미끄러지듯 (0.2초 사이를 메운다). 많이 벌어지면 곧장 옮긴다 */
  private moveMirror(w: Walker, dt: number) {
    const m = w.mirror!;
    const dx = m.tx - w.x, dy = m.ty - w.y, d = Math.hypot(dx, dy);
    if (d > 6) { w.x = m.tx; w.y = m.ty; m.mv = false; return; }
    m.mv = d > 0.05 && w.down <= 0;
    if (d > 0.002) { const step = Math.min(d, Math.max(w.speed || 2, d / 0.2) * dt); w.x += (dx / d) * step; w.y += (dy / d) * step; }
    w.dir = m.mv && (!w.act || w.act.anim === 'hit') ? dirFromTile(dx, dy, w.dir) : m.d;
  }
  /** 방장: 손님이 내 몹을 때렸다 → 그 손님의 몸이 때린 것으로 계산한다 (몹은 그 손님에게 맞선다) */
  mobHitIn(from: string, id: number, dmg: number, crit: boolean, kind: string) {
    if (this.netRole !== 'host') return;
    const mob = this.walkers.find((w) => w.nid === id && this.isShared(w));
    const r = this.walkers.find((w) => w.rid === from && w.kind === 'remote');
    if (!mob || !r || mob.down > 0) return;
    this.hit(r, mob, dmg, crit, (['fist', 'blunt', 'blade', 'gun'].includes(kind) ? kind : 'fist') as sfx.HitKind);
  }
  /** 손님: 방장의 몹이 나를 쳤다 (회피·방어구는 내 기기가 계산한다) */
  mobStrikeIn(id: number, dmg: number, crit: boolean, kind: string) {
    if (this.netRole !== 'guest' || this.hooks.shielded?.()) return; // 71차: 로고 동안 무적
    const p = this.player;
    if (this.dead || this.safeAt(p.x, p.y)) return;
    const k = (['fist', 'blunt', 'blade', 'gun'].includes(kind) ? kind : 'fist') as sfx.HitKind;
    dmg = Math.max(1, Math.round(dmg) - (this.gear.dr ?? 0));
    const m = this.mirrors.get(id);
    if (m && m.down <= 0) { this.hit(m, p, dmg, crit, k); return; }
    if (!this.rollHits(4)) return;
    p.hp -= dmg; p.hurtT = 0.18; this.combatT = 0;
    this.hooks.hp(Math.max(0, p.hp), p.maxHp);
    if (p.hp <= 0) this.die('beaten');
  }
  /** 손님: 방장의 몹이 쓰러졌다 — 내가 쓰러뜨렸으면 돈·물건·행위가 내 기기에 남는다 */
  mobKillIn(id: number, by: string) {
    if (this.netRole !== 'guest') return;
    const w = this.mirrors.get(id);
    if (!w) return;
    if (this.player.target === w) this.player.target = null;
    if (by === this.myNetId) { w.down = 0; w.hp = 0; this.knockDown(w, this.player); return; }
    if (w.down > 0) return;
    w.down = 999; w.hp = 0; w.act = { anim: 'fall', t: 0 };
    sfx.thud(this.spotOf(w));
    // 층주는 누가 잡든 그 층에 있던 모두에게 '정리됨'
    if (w.mdef?.boss && this.zone.hell) this.bossBackT = BOSS_BACK_S; // 49차: 층주는 얼마 뒤 엘리베이터를 타고 다시 온다
    if (w.mdef?.boss && this.zone.hell && !this.bossDown) { const r = this.walkers.find((x) => x.kind === 'remote' && x.rid === by); this.bossDown = true; this.drawFeatures(); this.bossFallFx(w); this.hooks.bossDown(this.zone.hell.floor, r?.rinfo?.nick || r?.rinfo?.name || ''); }
    if (w.fb) this.float(w, t().fbDown, '#ffd45a');
  }


  // ───────────────────────── 69차: 기여도 나눔 · 나눔 더미 (3초 먼저 주울 권리) ─────────────────────────
  // 괴물 · 필드 보스가 받은 피해를 사람마다(아이디) · 그 밖(경비병 · 싸우는 영혼 · 탈루스 = 'npc')으로 적어 두었다가,
  // 쓰러지면 방장(혼자면 내 기기)이 나눈다. 기여한 사람 열둘까지 — 돈은 저마다의 몫만큼 한 무더기씩(NPC 몫은 아무도 받지 않는다),
  // 물건은 비싼 것부터 기여 1위 · 2위 · 3위 … 저마다 3초 동안은 주인만 주울 수 있고, 그 뒤엔 누구나.
  // 같은 구역 사람들 화면에 똑같이 떨어진다 (방장 → 'lp'), 줍기는 방장이 먼저 온 사람에게 준다 (손님 → 'lq' → 방장 → 'lt')
  meId() { return this.myNetId || 'me'; }
  private contribKey(from: Walker): string {
    if (from.isPlayer || from.kind === 'marionette' || from.noeulAlly) return this.meId(); // 내 인형 · 길들인 짐승 · 노을은 내 몫
    if (from.kind === 'remote' && from.rid) return from.rid;
    return 'npc';
  }
  private noteDmg(to: Walker, who: string, amt: number) {
    if (amt <= 0 || to.mirror) return;
    const m = (to.dmgBy ??= new Map());
    m.set(who, (m.get(who) ?? 0) + amt);
    if (to.raider && who !== 'npc' && this.raidOn) this.raidDmg.set(who, (this.raidDmg.get(who) ?? 0) + amt);
  }
  /** 기여한 사람들 (많이 준 순서 · 열둘까지) — f = 전체 피해(경비병 몫 포함) 가운데 그 사람의 몫 */
  private sharesOf(w: Walker, by: Walker): { id: string; f: number }[] {
    const m = w.dmgBy;
    let total = 0;
    if (m) for (const v of m.values()) total += v;
    if (!m || total <= 0) { const k = this.contribKey(by); return k === 'npc' ? [] : [{ id: k, f: 1 }]; }
    return [...m.entries()].filter(([k]) => k !== 'npc').sort((a, b) => b[1] - a[1]).slice(0, 12).map(([id, d]) => ({ id, f: d / total }));
  }
  /** 경험치 · 카르마: 내 몫이면 바로, 손님 몫이면 그 사람 기기로 */
  private grantXp(s2: { id: string; f: number }, key: DeedKey, mult: number, fb?: string) {
    const share = s2.f < 0.995 ? Math.max(0.01, s2.f) : undefined;
    if (s2.id === this.meId()) {
      if (this.dead) return;
      if (key === 'hellMonster') this.hooks.deed('hellMonster', { floor: mult, ...(share !== undefined ? { share } : {}) });
      else this.hooks.deed(key);
      if (fb) this.hooks.fbossDown(fb, true);
      return;
    }
    if (this.netRole === 'host') this.mobOut?.event?.({ e: 'lx', to: s2.id, k: key, m: mult, s: s2.f, fb: fb ?? '' });
  }
  private pileSeq = Math.floor(Math.random() * 1e6) * 1000;
  /** 나눔: 돈은 기여한 사람마다 한 무더기 (몹 둘레에 둥글게) · 물건은 비싼 순서로 기여 순위대로 */
  private dealLoot(w: Walker, sh: { id: string; f: number }[], cash: number, notes: boolean, items: string[], life: number) {
    const piles: PileSpec[] = [];
    sh.forEach((s2, k) => {
      const c = Math.round(cash * s2.f);
      if (c <= 0) return;
      const a = (k / Math.max(1, sh.length)) * Math.PI * 2 + 0.5, r = sh.length > 1 ? 0.5 + (k % 3) * 0.18 : 0;
      piles.push({ id: ++this.pileSeq, x: w.x + Math.cos(a) * r, y: w.y + Math.sin(a) * r * 0.8, o: s2.id, c, n: notes ? 1 : 0 });
    });
    const price = (k: string) => ITEMS.find((q) => q.key === k)?.price ?? 0;
    items.sort((a, b) => price(b) - price(a)).forEach((key, k) => piles.push({ id: ++this.pileSeq, x: w.x + (k % 3) * 0.55 - 0.5, y: w.y + 0.45 + Math.floor(k / 3) * 0.45, o: sh[k % sh.length].id, i: key }));
    if (!piles.length) return;
    // 79차: 다른 사람이 있는 판(방장)이면 더미를 서버에 적어 둔다 — 줍는 사람은 서버에 적힌 만큼 한 번만 받는다
    if (this.netRole === 'host' && this.hooks.shareOn?.()) { for (const q of piles) q.s = 1; this.hooks.sharePut?.(piles.map((q) => ({ sid: `p${q.id}`, ...(q.c ? { cash: q.c, notes: !!q.n } : {}), ...(q.i ? { item: q.i, n: 1 } : {}) }))); }
    this.placePiles(piles, life);
    if (this.netRole === 'host') this.mobOut?.event?.({ e: 'lp', life, l: piles.map((q) => ({ ...q, x: Math.round(q.x * 100), y: Math.round(q.y * 100) })) });
  }
  /** 80차: 경비병이 잡은 습격 괴물 — 평소와 같은 확률로 노전과 물건이 떨어진다. 주인이 없어 아무나 줍고, 30초 동안 아무도 안 주우면 마을 사람이 주워 간다 */
  private freeLoot(w: Walker, f: number) {
    if (!w.mdef) return;
    const dc = dropCfg(f), items: string[] = [];
    if (Math.random() < (w.elite ? dc.elite : dc.item)) items.push(rollLoot(f, Math.random, dc.items));
    if (Math.random() < dc.shard) items.push('tshard');
    const nr = dc.cash[w.mdef.key] ?? [w.mdef.notes[0], Math.round(w.mdef.notes[1] * 1.8)];
    const cash = Math.max(1, Math.round(rand(nr[0], Math.max(nr[0], nr[1])) * f * (w.elite ? 2.2 : 1) * dc.cashMul));
    const piles: PileSpec[] = [{ id: ++this.pileSeq, x: w.x, y: w.y, o: '', c: cash, n: 1, f: 1 }];
    items.forEach((key, k) => piles.push({ id: ++this.pileSeq, x: w.x + (k % 2) * 0.5 - 0.25, y: w.y + 0.45, o: '', i: key, f: 1 }));
    if (this.netRole === 'host' && this.hooks.shareOn?.()) { for (const q of piles) q.s = 1; this.hooks.sharePut?.(piles.map((q) => ({ sid: `p${q.id}`, ...(q.c ? { cash: q.c, notes: true } : {}), ...(q.i ? { item: q.i, n: 1 } : {}) }))); }
    this.placePiles(piles, 60);
    if (this.netRole === 'host') this.mobOut?.event?.({ e: 'lp', life: 60, l: piles.map((q) => ({ ...q, x: Math.round(q.x * 100), y: Math.round(q.y * 100) })) });
  }
  /** 80차: 30초 동안 아무도 안 주운 주인 없는 더미는 가까운 마을 영혼이 걸어가 주워 간다 (방장 · 혼자일 때만 정하고 알린다) */
  private npcPickT = 0;
  private npcPickups(dt: number) {
    if (this.netRole === 'guest' || !this.zone.hell) return;
    if ((this.npcPickT -= dt) > 0) return;
    this.npcPickT = 0.5;
    const L = t();
    for (const o of [...this.coins, ...this.loots] as { x: number; y: number; pid?: number; npcAt?: number; npcBy?: Walker }[]) {
      if (o.npcAt === undefined || this.time < o.npcAt || o.pid === undefined) continue;
      let w = o.npcBy && this.walkers.includes(o.npcBy) && o.npcBy.down <= 0 ? o.npcBy : undefined;
      if (!w) {
        let bd = 16;
        for (const x of this.walkers) { if ((x.kind !== 'soul' && x.kind !== 'fighter') || x.down > 0 || x.target || x.vflee || !x.speed) continue; const d = Math.hypot(x.x - o.x, x.y - o.y); if (d < bd) { bd = d; w = x; } }
        if (!w) { if (this.time > o.npcAt + 30) this.lootResolve(o.pid, 'npc'); continue; } // 아무도 없으면 바람에 흩어진다
        o.npcBy = w; w.path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), Math.floor(o.x), Math.floor(o.y)) ?? []; w.wait = 8;
      }
      if (Math.hypot(w.x - o.x, w.y - o.y) < 1 || this.time > o.npcAt + 14) {
        this.bubble(w, L.npcPickLines[Math.floor(Math.random() * L.npcPickLines.length)]);
        this.lootResolve(o.pid, 'npc');
      }
    }
  }
  /** 80차 습격: 결계가 걷히면 마을 사람(장사꾼 · 영혼)은 마을 구석으로 피하고 서큐버스는 천막으로 사라진다. 끝나면 모두 제자리로 */
  private villageAlarm = false;
  private villagers(danger: boolean) {
    const h = this.zone.hell; if (!h) return;
    const r = h.rest, L = t();
    if (danger && !this.villageAlarm) {
      this.villageAlarm = true;
      const corners: [number, number][] = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => [Math.round(r.i + a * (r.r - 1.5)), Math.round(r.j + b * (r.r - 1.5))]);
      for (const w of this.walkers) {
        if (w.down > 0 || w.vflee || w.isPlayer || w.mdef || w.gdef) continue;
        const isV = (w.kind === 'vendor' && this.nearRest(w.x, w.y, 3)) || (w.kind === 'soul' && this.inRest(w.x, w.y));
        if (!isV) continue;
        w.vhome = [w.x, w.y, w.dir, w.speed, w.wait]; w.vflee = true; w.vback = false;
        if (w.vend === 'succubus') { w.vhide = true; w.path = []; w.target = null; this.burst(w.x, w.y, 0xff7ab0, 10); w.cloak = true; continue; }
        const c = corners.reduce((a, b) => (Math.hypot(b[0] - w.x, b[1] - w.y) < Math.hypot(a[0] - w.x, a[1] - w.y) ? b : a));
        const spot = randomWalkTileNear(this.zone, c[0], c[1], 3, ['walk', 'lot', 'park', 'soi', 'cross']) ?? c;
        w.speed = Math.max(w.speed, 1.15); w.wait = 1e9; w.target = null;
        w.path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), spot[0], spot[1]) ?? [];
        if (Math.random() < 0.45) this.bubble(w, L.raidFleeLines[Math.floor(Math.random() * L.raidFleeLines.length)]);
      }
      return;
    }
    if (!danger && this.villageAlarm) {
      this.villageAlarm = false;
      for (const w of this.walkers) {
        if (!w.vflee || !w.vhome) continue;
        w.vflee = false;
        if (w.vhide) { w.vhide = false; w.cloak = false; w.x = w.vhome[0]; w.y = w.vhome[1]; w.dir = w.vhome[2]; this.burst(w.x, w.y, 0xff7ab0, 10); w.vhome = undefined; continue; }
        w.vback = true;
        w.path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), Math.floor(w.vhome[0]), Math.floor(w.vhome[1])) ?? [];
      }
    }
    for (const w of this.walkers) { // 제자리에 닿으면 처음 그대로
      if (!w.vback || !w.vhome || w.path.length) continue;
      w.x = w.vhome[0]; w.y = w.vhome[1]; w.dir = w.vhome[2]; w.speed = w.vhome[3]; w.wait = w.vhome[4];
      w.vback = false; w.vhome = undefined;
    }
  }
  private ownerName(id: string) { const r = this.walkers.find((x) => x.rid === id); return r?.rinfo?.nick || r?.rinfo?.name || ''; }
  private placePiles(list: PileSpec[], life: number) {
    const me = this.meId();
    for (const q of list) {
      let obj: { sprite: Container; pid?: number; owner?: string; until?: number; tag?: Text } | undefined;
      if (q.c) { this.dropCoin(q.x, q.y, q.c, false, !!q.n); obj = this.coins[this.coins.length - 1]; }
      else if (q.i) { const n0 = this.loots.length; this.dropLoot(q.x, q.y, q.i, life); obj = this.loots[n0]; }
      if (!obj) continue;
      obj.pid = q.id; obj.owner = q.o; obj.until = this.time + 3; if (q.s) (obj as { srv?: boolean }).srv = true;
      if (q.f) { obj.until = undefined; (obj as { npcAt?: number }).npcAt = this.time + 30; continue; } // 80차: 아무나 · 30초 뒤엔 마을 사람이
      if (q.o !== me) {
        obj.sprite.alpha = 0.55; // 남의 몫: 3초 동안 흐리게 · 주인 이름
        const nm = this.ownerName(q.o);
        if (nm) { const tx = new Text({ text: nm, style: { fontFamily: 'system-ui, sans-serif', fontSize: 9, fontWeight: '700', fill: '#e8dcc0', stroke: { color: '#14100c', width: 3 } } }); tx.anchor.set(0.5, 1); tx.position.set(obj.sprite.x, obj.sprite.y - 10); tx.zIndex = 1e6 - 5; this.objects.addChild(tx); obj.tag = tx; }
      }
    }
  }
  /** 우선권이 끝난 더미는 이름표를 걷고 또렷하게 */
  private freePile(o: { sprite: Container; until?: number; tag?: Text }) {
    if (o.until === undefined || this.time < o.until) return;
    o.until = undefined;
    o.sprite.alpha = 1;
    o.tag?.destroy(); o.tag = undefined;
  }
  private lootTake(pid: number) {
    if (this.netRole === 'guest') { this.mobOut?.lootTake?.(pid); return; }
    this.lootResolve(pid, this.meId());
  }
  /** 방장: 손님이 줍겠다고 했다 — 아직 있고, 주인이거나 3초가 지났으면 그 사람 것 */
  lootReq(from: string, pid: number) {
    if (this.netRole !== 'host') return;
    const o = this.coins.find((x) => x.pid === pid) ?? this.loots.find((x) => x.pid === pid);
    if (!o) return;
    if (o.owner !== from && o.until !== undefined && this.time < o.until) return;
    this.lootResolve(pid, from);
  }
  private lootResolve(pid: number, by: string) {
    if (this.netRole === 'host') this.mobOut?.event?.({ e: 'lt', id: pid, by });
    this.lootTaken(pid, by);
  }
  private lootTaken(pid: number, by: string) {
    const me = this.meId();
    const k = this.coins.findIndex((x) => x.pid === pid);
    if (k >= 0) {
      const c = this.coins[k];
      if (by === me) { if (c.srv && this.hooks.shareTake) this.takeShared(pid, { cash: c.amount, notes: !!c.notes }); else this.creditCash(c.amount, !!c.notes, false); }
      c.tag?.destroy(); c.sprite.destroy(); this.coins.splice(k, 1);
      return;
    }
    const j = this.loots.findIndex((x) => x.pid === pid);
    if (j >= 0) {
      const l = this.loots[j];
      if (by === me) { if (l.srv && this.hooks.shareTake) this.takeShared(pid, { item: l.key, n: l.n ?? 1 }); else this.creditLoot(l.key, l.n ?? 1, true); }
      l.tag?.destroy(); l.sprite.destroy({ children: true }); this.loots.splice(j, 1);
    }
  }
  /** 79차: 서버에 적힌 더미 받기 — 적힌 만큼만, 한 번만. 서버가 아직 없거나 닿지 않으면 화면의 더미대로 (적히기 전이면 한 번 더 기다려 본다) */
  private takeShared(pid: number, local: { cash?: number; notes?: boolean; item?: string; n?: number }, again = true) {
    const sid = `p${pid}`;
    void this.hooks.shareTake!(sid).then((res) => {
      // 장면을 이미 떠났으면 글씨 없이 몫만 넣는다
      const cash = (c: number, nt: boolean, src?: string) => { if (this.destroyed) { if (this.hooks.pickCash) this.hooks.pickCash(c, nt, src); else if (nt) this.hooks.notes(c); else this.hooks.money(c); } else this.creditCash(c, nt, false, src); };
      const loot = (k: string, n: number, src?: string) => { if (this.destroyed) { if (this.hooks.pickLoot) this.hooks.pickLoot(k, n, src); else this.hooks.loot(k, n); } else this.creditLoot(k, n, true, src); };
      if (res.r === 'ok') { if (res.cash > 0) cash(res.cash, res.notes, sid); if (res.item && ITEMS.some((q) => q.key === res.item)) loot(res.item, res.n, sid); return; }
      if (res.r === 'none' && again) { setTimeout(() => this.takeShared(pid, local, false), 2000); return; }
      if (res.r === 'off' || res.r === 'net') { if (local.cash) cash(local.cash, !!local.notes); if (local.item) loot(local.item, local.n ?? 1); }
      // none · taken: 서버에 없는 더미이거나 이미 누가 받았다 — 받지 않는다
    });
  }
  /** 주운 돈: 파티면 main.ts 가 똑같이 나눈다 */
  private creditCash(amount: number, notes: boolean, fromVictim: boolean, src?: string) {
    const p = this.player;
    if (this.hooks.pickCash) this.hooks.pickCash(amount, notes, src);
    else if (notes) this.hooks.notes(amount); else this.hooks.money(amount);
    this.float(p, notes ? t().notesGain.replace('{n}', String(amount)) : `+${moneyText(amount)}`, notes ? '#f2a07a' : '#f2d27a');
    if (fromVictim) this.hooks.deed('rob');
  }
  /** 주운 물건: 파티면 main.ts 가 주사위로 임자를 정한다 */
  private creditLoot(key: string, n: number, kill: boolean, src?: string) {
    const it = ITEMS.find((q) => q.key === key);
    if (kill && this.hooks.pickLoot) this.hooks.pickLoot(key, n, src); else this.hooks.loot(key, n);
    if (it) this.float(this.player, `+ ${it.name[lang()]}${n > 1 ? ` ×${n}` : ''}`, '#ffd27a');
  }

  upsertRemote(id: string, info: RemoteInfo | null, pos: NetPos | null) {
    if (info?.hidden) { this.removeRemote(id); return; } // 투명한 관리자는 그리지 않는다
    let r = this.walkers.find((w) => w.rid === id);
    if (!r) {
      if (!info || !pos) return;
      r = this.makeWalker(info.look, Math.floor(pos.x), Math.floor(pos.y), 'remote', info.weapon, info.armor);
      r.x = pos.x; r.y = pos.y; r.rid = id; r.rinfo = info; r.rpos = pos;
      this.walkers.push(r);
      return;
    }
    if (info && JSON.stringify(info) !== JSON.stringify(r.rinfo)) { r.rinfo = info; this.dress(r, info.look, info.weapon, info.armor); }
    if (pos) {
      if (pos.a && pos.a !== r.rpos?.a) r.act = { anim: pos.a, t: 0 };
      if (pos.h !== undefined && pos.h < (r.rpos?.h ?? 1)) r.barT = 5;
      r.rpos = pos;
      r.hp = pos.h ?? 1;
      r.maxHp = 1;
      r.down = pos.k ? 999 : 0;
      r.lingerT = undefined;
      if (Math.hypot(pos.x - r.x, pos.y - r.y) > 6) { r.x = pos.x; r.y = pos.y; r.rto = undefined; }
      // 42차: 목적지가 새로 오면 내 쪽에서 길을 찾아 그 사람을 걷게 한다
      const to = pos.m && pos.t ? `${pos.t[0]},${pos.t[1]}` : undefined;
      if (to !== r.rto) {
        r.rto = to;
        r.rpath = pos.m && pos.t ? findPath(this.zone, Math.floor(r.x), Math.floor(r.y), Math.floor(pos.t[0]), Math.floor(pos.t[1])) ?? [[Math.floor(pos.t[0]), Math.floor(pos.t[1])]] : [];
      }
    }
  }

  // ───────────────────────── 사람끼리 싸움 (PvP) ─────────────────────────
  /** 우주새 문 근처는 싸울 수 없다 (다시 태어나는 자리) */
  /** 빨간 표시가 새로 붙을 때: 대식자는 가끔만 온다 (35%, 20~60초 뒤, 한 번 다녀가면 5분은 쉼) */
  private markCrime() {
    const fresh = this.criminalT <= 0;
    this.criminalT = 180;
    const tr = this.hooks.trait?.();
    if (tr === 'devil') return; // 122차 인간의 탈을 쓴 악마: 대식자가 오지 않는다 (빨간 표시는 남는다 — 남은 정당방위로 칠 수 있다)
    if (tr === 'excon' && !this.zone.hell && this.realm === 'real') { if (!this.walkers.some((x) => x.kind === 'suturer' && x.down <= 0 && x.target === this.player) && !this.chaserDue) this.sendEater(); return; } // 122차 전과자: 곧장 (이미 쫓고 있으면 하나 더 부르지 않는다)
    if (fresh && this.sutDue < 0 && this.suturerT <= 0 && !this.zone.hell && Math.random() < 0.35) this.sutDue = 20 + Math.random() * 40;
  }
  /** 빨리 회복하는 자리 */
  private restAt(x: number, y: number) {
    if (this.zone.interior) return !!this.zone.interior.rest;
    return this.safeAt(x, y);
  }
  private safeAt(x: number, y: number) {
    if (this.zone.hell) return this.inRest(x, y);
    if (this.zone.interior) return !!this.zone.interior.rest;
    return Math.hypot(x - (this.zone.door.i + 0.5), y - (this.zone.door.j + 0.5)) < 5;
  }
  /** 최근 60초 안에 나를 먼저 때린 사람 */
  private attackedBy = new Map<string, number>();
  private recentAttacker(id?: string) {
    return !!id && (this.attackedBy.get(id) ?? -1e9) > this.time - 60;
  }
  /** 122차 비폭력운동가: 현실에서는 손을 들지 않는다 */
  private noHands() { return this.realm === 'real' && this.hooks.trait?.() === 'pacifist'; }
  /** 122차 성인: 나에게 먼저 덤빈 이인가 (나를 노리는 이 · 나를 먼저 친 사람 · 대식자는 늘) */
  private struckMe(w: Walker) {
    if (w.kind === 'remote') return this.recentAttacker(w.rid);
    if (w.kind === 'suturer') return true;
    return w.target === this.player;
  }
  /** 내가 먼저 때린 사람 (그 사람에게는 이미 선공 악행을 받았다) */
  private struckFirst = new Set<string>();
  /** 다른 사람이 나를 때렸다 */
  pvpHit(fromId: string, dmg: number, crit: boolean, kind: string, lv = 0, atk = 0) {
    const p = this.player;
    if (this.hooks.shielded?.()) return; // 71차
    if (this.dead || this.safeAt(p.x, p.y)) return;
    if (this.zone.interior && this.realm !== 'heaven') return; // 55차: 건물 안은 싸울 수 없다
    if (this.wardUntil > this.time) { this.float(p, t().faithWardBlock, '#f2e6a8'); return; } // 55차 신앙의 가호
    const from = this.walkers.find((w) => w.rid === fromId);
    if (!this.struckFirst.has(fromId)) this.attackedBy.set(fromId, this.time);
    this.lastHitBy = fromId;
    // 회피 굴림 (PvP 도 같다). 맞으면 피해 그대로 · 피해 감소 물건만 줄인다
    const [kind0, fx] = kind.split(':'); kind = kind0;
    if (!this.rollHits(lv || atk ? pvpToHit(lv, atk) : 4)) return; // 50차: 치는 사람의 영격·공격력으로 굴린다 · 31차: '빗나감' 글자 없이 — 휘두르는 소리만 나고 맞는 소리·번쩍임이 없는 헛방으로 안다
    dmg = Math.max(1, Math.round(dmg) - (this.gear.dr ?? 0));
    // 55차 선한 현실인: 사람에게 맞아 위험해질 때, 신앙이 잠시 막아 준다 (5분에 한 번 굴린다)
    if (this.realm === 'real' && p.hp - dmg < p.maxHp * 0.35 && this.time > this.wardNext) {
      this.wardNext = this.time + 300;
      if (this.hooks.faithWard?.()) { this.wardUntil = this.time + 8; this.float(p, t().faithWardOn, '#f2e6a8'); sfx.chime(); return; }
    }
    if (from) {
      this.hit(from, p, dmg, crit, (['fist', 'blunt', 'blade', 'gun'].includes(kind) ? kind : 'fist') as sfx.HitKind);
      if (fx === 'slow') p.slowT = Math.max(p.slowT ?? 0, 1.2); // 49차: 창·채찍에 묶였다
      // 공격 태세가 '적대'나 '모두'면 바로 반격
      if (!p.target && this.stance !== 'talk' && !this.working?.on && !this.noHands()) p.target = from;
    } else {
      p.hp -= dmg;
      p.hurtT = 0.18;
      this.combatT = 0;
      this.hooks.hp(Math.max(0, p.hp), p.maxHp);
      if (p.hp <= 0) this.die('beaten');
    }
  }
  /** 누군가 다른 사람에게 쓰러졌다 (나에게 쓰러졌으면 돈이 떨어지고 행위가 기록된다) */
  pvpDown(victimId: string, byId: string, cash: number, wasCriminal: boolean) {
    const v = this.walkers.find((w) => w.rid === victimId);
    if (v) { v.down = 999; v.act = { anim: 'fall', t: 0 }; sfx.thud(this.spotOf(v)); }
    if (!wasCriminal && !this.recentAttacker(victimId)) this.pkKill(v, victimId); // 55차: 함께 친 사람 모두에게
    if (byId !== this.myNetId) return;
    if (this.player.target === v) this.player.target = null;
    if (this.realm === 'hell' && this.zone.hell) this.hooks.hellKill?.(); // 94차
    if (wasCriminal) this.hooks.deed('criminalUserDown');
    else if (this.recentAttacker(victimId) && !this.struckFirst.has(victimId)) this.hooks.deed('counterWin');
    else this.hooks.deed('murder');
    if (cash > 0 && v) this.dropCoin(v.x, v.y, cash, !wasCriminal && this.struckFirst.has(victimId));
  }
  myNetId = '';
  /** 69차: 그 사람이 지금 이 구역에 보이는가 · 화면 속 이름 (파티 나눔 · 거래) */
  hasRemote(id: string) { return this.walkers.some((w) => w.rid === id && w.kind === 'remote' && !w.lingerT); }
  remoteName(id: string) { return this.ownerName(id); }
  /** 122차 소매치기 (사람끼리): 손이 닿는 곳(2.3칸)에 선 사람인가 · 쉬는 곳 · 건물 안은 아니다 */
  remotePickable(id: string): 'ok' | 'far' | 'safe' {
    const r = this.walkers.find((w) => w.rid === id && w.kind === 'remote' && !w.lingerT && w.down <= 0), p = this.player;
    if (!r) return 'far';
    if (this.safeAt(p.x, p.y) || this.safeAt(r.x, r.y) || (this.zone.interior && this.realm !== 'heaven')) return 'safe';
    return Math.hypot(r.x - p.x, r.y - p.y) <= 2.3 ? 'ok' : 'far';
  }
  /** 122차: 내가 사람의 주머니에 손을 댔다 — 현실은 범죄 표시(들켰으면 대식자), 지옥은 본 경비병이 덤빈다 */
  pickCrime(caught: boolean) {
    if (this.zone.hell) { this.guardAlarm(null, caught ? GUARD_SIGHT : 6); return; }
    if (this.realm !== 'real') return;
    this.markCrime();
    if (caught) this.sendEater();
  }
  /** 122차: 이 사람이 내 주머니를 털었다 — 맞서 쳐도 정당방위 */
  pickedBy(id: string) { if (!this.struckFirst.has(id)) this.attackedBy.set(id, this.time); }
  /** 91차 채팅: 말한 사람 머리 위 말풍선 (나 = 'me') — NPC 말풍선과 구별되게 조금 밝은 흰색 · 오래 */
  chatSay(id: string, text: string): boolean {
    const w = id === 'me' ? this.player : this.walkers.find((x) => x.rid === id && x.kind === 'remote');
    if (!w || w.down > 0 && !w.isPlayer) return false;
    w.bubble?.destroy();
    w.bubble = this.talkText(text, 12.5, '#ffffff');
    w.bubbleT = Math.min(9, 4 + [...text].length * 0.08);
    return true;
  }
  private lastHitBy: string | null = null;
  removeRemote(id: string) {
    const k = this.walkers.findIndex((w) => w.rid === id);
    if (k < 0) return;
    const r = this.walkers[k];
    // 싸우다 나가면 몸이 30초 남는다 (그동안 맞으면 쓰러진다 — 지금은 이 기기 안에서만)
    const fighting = this.recentAttacker(id) || this.struckFirst.has(id) || this.player.target === r || r.rpos?.c;
    if (fighting && r.down <= 0 && !r.lingerT) { r.lingerT = 30; r.rpos = undefined; r.path = []; return; }
    r.sprite.destroy(); r.bubble?.destroy(); r.bubble = undefined;
    this.walkers.splice(k, 1);
  }
  // ───── 88차 에틸라: 뿌린 가루가 몸 둘레로 반짝이며 내려앉고, 붙으면 몸에서 빛이 번진다 · 속죄의 회당 에틸라 샤워 ─────
  private ethG = new Graphics();
  private ethMotes: { w: Walker; dx: number; h: number; v: number; ph: number; t: number; col: number }[] = [];
  private ethGlow: { w: Walker; t: number } | null = null;
  /** 가루가 머리 위에서 몸 둘레로 내려앉는다 (n알 · 길이 dur초) */
  ethylaDust(w: Walker = this.player, n = 46, dur = 1.6, palette?: number[]) {
    if (!this.ethG.parent) { this.ethG.blendMode = 'add'; this.ethG.eventMode = 'none'; this.objects.addChild(this.ethG); }
    const cols = palette ?? [0xe8fbff, 0xb8e6ec, 0xc4b4ec, 0xffffff, 0x9adcd8];
    for (let k = 0; k < n; k++) this.ethMotes.push({ w, dx: (Math.random() - 0.5) * 34, h: 62 + Math.random() * 30, v: 26 + Math.random() * 30, ph: Math.random() * 6.3, t: -Math.random() * dur * 0.6, col: cols[k % cols.length] });
  }
  /** 101차: 지금 지옥의 들판(마을 · 층계 대기소 · 광산 작업장 밖, 실내 아님)에 서 있나 — 에틸라를 들판에서 뿌리면 확률이 조금 오른다 */
  fieldHere(): boolean {
    const h = this.zone.hell, p = this.player;
    if (!h || this.zone.interior || !p || this.inSafe(p.x, p.y)) return false;
    return Math.hypot(p.x - h.rest.i - 0.5, p.y - h.rest.j - 0.5) > h.rest.r + 1;
  }
  /** 100차 지전송금: 기도하면 촛불 빛 알갱이가 천천히 오른다 (교회 · 모스크) */
  prayLight() { this.ethylaDust(this.player, 34, 2.4, [0xffe6a8, 0xffd27a, 0xfff4d8, 0xf2c060]); }
  // ───────── 100차 배웅의 등불: 법당 안 연못에 연꽃 등불을 띄운다 (물 위를 천천히 떠가다 30초 뒤 사그라진다) ─────────
  private lanterns: { x: number; y: number; tx: number; ty: number; t: number; ph: number; z: number; zs: number }[] = [];
  private lanternG = new Graphics();
  floatLantern(): boolean {
    const f = this.zone.interior?.furn.find((q) => q.kind === 'lotuspond');
    if (!f) return false;
    if (!this.lanternG.parent) { this.lanternG.eventMode = 'none'; this.objects.addChild(this.lanternG); }
    this.lanterns.push({ x: f.i + 0.3 + Math.random() * 0.3, y: f.j + f.d - 0.35, tx: f.i + f.w * (0.35 + Math.random() * 0.3), ty: f.j + f.d * (0.3 + Math.random() * 0.25), t: 0, ph: Math.random() * 6.3, z: f.h + 1, zs: f.i + f.w + f.j + f.d + 0.1 }); // zs: 연못 그림(칸 띠)보다 앞에
    const p = this.player;
    p.dir = dirFromTile(f.i + f.w / 2 - p.x, f.j + f.d / 2 - p.y, p.dir);
    return true;
  }
  private drawLanterns(dt: number) {
    const g = this.lanternG;
    if (!this.lanterns.length) { if (g.parent) g.clear(); return; }
    if (this.zone.interior?.kind !== 'temple') { this.lanterns = []; g.clear(); return; }
    g.clear();
    let zi = 0;
    for (let k = this.lanterns.length - 1; k >= 0; k--) {
      const l = this.lanterns[k];
      l.t += dt;
      const LIFE = 30;
      if (l.t > LIFE) { this.lanterns.splice(k, 1); continue; }
      const q = Math.min(1, l.t / 9), e = 1 - (1 - q) ** 2;
      const x = l.x + (l.tx - l.x) * e + Math.sin(l.ph + l.t * 0.5) * 0.08, y = l.y + (l.ty - l.y) * e + Math.cos(l.ph + l.t * 0.4) * 0.06;
      const [sx, sy0] = iso(x, y), sy = sy0 - l.z - Math.sin(l.t * 1.6 + l.ph) * 0.8;
      const a = Math.min(1, l.t * 2) * Math.min(1, (LIFE - l.t) / 4);
      const fl = 0.8 + 0.2 * Math.sin(l.t * 11 + l.ph) * Math.sin(l.t * 7.3);
      zi = Math.max(zi, l.zs);
      g.ellipse(sx, sy + 1, 9, 3).fill({ color: 0xffd27a, alpha: 0.16 * a * fl }); // 물에 비친 빛
      g.ellipse(sx, sy, 6, 2.2).fill({ color: 0x5a8a4a, alpha: a }); // 연잎 받침
      for (const [dx, h0, c] of [[-4, 3, 0xe8869e], [4, 3, 0xe8869e], [-2, 5, 0xf2b8c8], [2, 5, 0xf2b8c8], [0, 6, 0xfbd8e2]] as const) g.ellipse(sx + dx * 0.8, sy - h0 * 0.6, 2.2, h0 * 0.55).fill({ color: c, alpha: a });
      g.rect(Math.round(sx) - 1, Math.round(sy) - 6, 2, 3).fill({ color: 0xfff4c8, alpha: a }); // 심지 불
      g.circle(sx, sy - 6, 5 * fl).fill({ color: 0xffe0a0, alpha: 0.22 * a });
      g.circle(sx, sy - 6, 2.2).fill({ color: 0xfff6d8, alpha: 0.9 * a * fl });
    }
    g.zIndex = zi + 0.07;
  }
  /** 붙었다: 몸에서 신기루 같은 빛이 번진다 */
  ethylaGlow(w: Walker = this.player) {
    if (!this.ethG.parent) { this.ethG.blendMode = 'add'; this.ethG.eventMode = 'none'; this.objects.addChild(this.ethG); }
    this.ethGlow = { w, t: 0 };
  }
  private drawEthyla(dt: number) {
    const g = this.ethG;
    if (!this.ethMotes.length && !this.ethGlow) { if (g.parent) g.clear(); return; }
    g.clear();
    let z = 0;
    for (let k = this.ethMotes.length - 1; k >= 0; k--) {
      const m = this.ethMotes[k];
      m.t += dt;
      if (m.t < 0) continue;
      m.h -= m.v * dt;
      if (m.h <= 2 || m.w.sprite.destroyed) { this.ethMotes.splice(k, 1); continue; }
      const [x, y] = iso(m.w.x, m.w.y);
      z = Math.max(z, m.w.x + m.w.y);
      const tw = 0.45 + 0.55 * Math.abs(Math.sin(m.ph + m.t * 9));
      const px = Math.round(x + m.dx + Math.sin(m.ph + m.t * 2.6) * 3), py = Math.round(y - m.h);
      const al = Math.min(1, m.h / 14) * tw;
      g.rect(px, py, 1, 1).fill({ color: m.col, alpha: al });
      if (tw > 0.85) { g.rect(px - 1, py, 3, 1).fill({ color: m.col, alpha: al * 0.6 }); g.rect(px, py - 1, 1, 3).fill({ color: m.col, alpha: al * 0.6 }); }
    }
    const gl = this.ethGlow;
    if (gl) {
      gl.t += dt;
      const T = 1.5;
      if (gl.t >= T || gl.w.sprite.destroyed) this.ethGlow = null;
      else {
        const [x, y] = iso(gl.w.x, gl.w.y);
        z = Math.max(z, gl.w.x + gl.w.y);
        const q = gl.t / T, a = Math.min(1, q * 8) * (1 - q) ** 1.4;
        for (const [rw, rh, col, al] of [[26, 70, 0x9adcd8, 0.14], [18, 62, 0xc4b4ec, 0.16], [10, 56, 0xe8fbff, 0.24]] as const) g.ellipse(x, y - 34, rw * (0.9 + q * 0.3), rh * 0.55 * (0.9 + q * 0.2)).fill({ color: col, alpha: al * a });
        const r = 8 + q * 30;
        g.ellipse(x, y, r, r / 2).stroke({ color: 0xb8e6ec, width: 2, alpha: a * 0.8 });
      }
    }
    g.zIndex = z + 0.06;
  }

  /** 영격이 올랐다: 발밑에서 금빛 기둥이 솟고 빛 알갱이가 떠오른다 (체력도 가득) */
  private lvT = 0;
  private lvMotes: { a: number; r: number; y: number; v: number }[] = [];
  private lvG = new Graphics();
  rankUpFx() {
    this.lvT = 2.2;
    this.lvMotes = Array.from({ length: 26 }, () => ({ a: Math.random() * Math.PI * 2, r: 4 + Math.random() * 14, y: Math.random() * 10, v: 30 + Math.random() * 50 }));
    if (!this.lvG.parent) { this.lvG.blendMode = 'add'; this.lvG.eventMode = 'none'; this.objects.addChild(this.lvG); }
    const p = this.player;
    p.hp = p.maxHp;
    this.hooks.hp(p.hp, p.maxHp);
    this.shakeT = Math.max(this.shakeT, 0.25); this.shakeA = Math.max(this.shakeA, 2.5);
  }
  private drawRankUp(dt: number) {
    const g = this.lvG;
    if (this.lvT <= 0) { if (g.parent) g.clear(); return; }
    this.lvT -= dt;
    g.clear();
    const p = this.player;
    const [x, y] = iso(p.x, p.y);
    const k = Math.max(0, this.lvT) / 2.2, a = Math.min(1, (1 - k) * 6) * Math.min(1, k * 2.2); // 빨리 솟고 천천히 사라진다
    g.zIndex = p.x + p.y + 0.02;
    // 바닥 고리 (퍼져 나간다)
    const r = 8 + (1 - k) * 34;
    g.ellipse(x, y, r, r / 2).stroke({ color: 0xffd36a, width: 2, alpha: a * 0.8 });
    g.ellipse(x, y, r * 0.6, r * 0.3).stroke({ color: 0xfff1b8, width: 1, alpha: a * 0.6 });
    // 빛기둥 (안쪽 밝게)
    const H = 70 + (1 - k) * 40;
    for (const [w, al] of [[16, 0.16], [9, 0.24], [4, 0.4]] as const) g.rect(x - w / 2, y - H, w, H).fill({ color: 0xffc94a, alpha: al * a });
    // 떠오르는 빛 알갱이
    for (const m of this.lvMotes) {
      m.y += m.v * dt; m.a += dt * 2.4;
      const mx = x + Math.cos(m.a) * m.r, my = y - m.y + Math.sin(m.a) * m.r * 0.4;
      g.rect(Math.round(mx), Math.round(my), 2, 2).fill({ color: 0xfff1b8, alpha: a * Math.max(0, 1 - m.y / 120) });
    }
  }
  /**
   * 화면 밖 소품 숨기기 (렉 줄이기): 지옥은 나무·바위·뼈 같은 소품이 2천 개 가까이라
   * 0.2초마다 화면(+여유) 밖의 것은 그리지 않는다. 불빛(가산 혼합)도 같이
   */
  private cullList: { o: Container; x0: number; y0: number; x1: number; y1: number }[] = [];
  private cullT = 0;
  private cullAdd(o: Container, x0: number, y0: number, x1: number, y1: number) { this.cullList.push({ o, x0, y0, x1, y1 }); }
  private cullStatic(dt: number) {
    if (!this.cullList.length || (this.cullT -= dt) > 0) return;
    this.cullT = 0.2;
    const z = this.zoom, M = 96, x0 = -this.camera.x / z - M, y0 = -this.camera.y / z - M, x1 = x0 + this.app.screen.width / z + 2 * M, y1 = y0 + this.app.screen.height / z + 2 * M;
    for (const c of this.cullList) c.o.visible = c.x1 > x0 && c.x0 < x1 && c.y1 > y0 && c.y0 < y1;
  }
  /** 먹거나 붕대를 감아 체력을 채운다 */
  /** 116차 피로 누적 · 굶주림: 체력 막대의 위쪽 몫은 쉬거나(피로) 먹어야(굶주림) 찬다 — 1이면 막대 전부 */
  private capFrac = 1;
  setHpCap(f: number) { this.capFrac = Math.max(0, Math.min(1, f)); }
  hpCap() { return this.player.maxHp * this.capFrac; }
  /** 116차: 노숙 · 볏짚 잠 — 피로가 풀린 만큼 그 칸까지 체력이 함께 찬다 (1분에 1%) */
  restHeal(n: number) { const p = this.player; if (this.dead) return; p.hp = Math.min(this.hpCap(), p.hp + n); this.hooks.hp(p.hp, p.maxHp); }
  /** 116차: 굶어 죽는다 */
  starve() { if (!this.dead) this.die('starve'); }
  heal(n: number) {
    const p = this.player;
    p.hp = Math.min(this.hpCap(), p.hp + n);
    this.float(p, t().healed, '#8fe08a');
    this.hooks.hp(p.hp, p.maxHp);
  }
  setInsets(right: number, bottom: number) {
    this.insets = { right, bottom };
  }
  turnPlayer() {
    this.player.dir = turnedDir(this.player.dir);
  }
  relabel() {
    this.clearBuildings();
    this.stream(true);
  }

  /** 우주새에서 나올 때 (또는 다시 태어날 때): 가게 문 앞에 선다 */
  placeAtDoor(hp?: number) {
    const p = this.player;
    const { i, j } = this.zone.door;
    const out = [[i, j + 1], [i + 1, j + 1], [i - 1, j + 1], [i, j + 2]].find(([a, b]) => walkable(this.zone, a, b)) ?? [i, j];
    p.x = out[0] + 0.5;
    p.y = out[1] + 0.5;
    p.path = [];
    p.target = null;
    p.dir = 'se';
    p.act = null;
    if (hp !== undefined) p.hp = hp;
    this.dead = false;
    this.wantShop = false;
    this.stopWork();
    this.hooks.hp(p.hp, p.maxHp);
    this.settle();
  }

  /** 다시 태어날 때 몸을 일으킨다 */
  revive(look: Look) {
    const p = this.player;
    this.passage = false; this.passFx = null; // 42차: 건너가는 장면이 끝났다
    p.sprite.alpha = 1;
    p.act = null;
    p.pend = null;
    p.hp = p.maxHp;
    this.criminalT = 0;
    this.dead = false;
    this.setLook(look);
  }

  /** 지옥에 떨어지거나 층을 옮길 때: 이 자리(휴식처·계단)에서 일어선다 */
  placeNear(i: number, j: number, hp?: number) {
    const p = this.player;
    this.doorMute = undefined; // 89차: 옮겨진 자리에서는 잠깐 출입 아이콘을 띄우지 않는다
    const to = this.nearestWalkable(Math.floor(i), Math.floor(j)) ?? [Math.floor(i), Math.floor(j)];
    p.x = to[0] + 0.5;
    p.y = to[1] + 0.5;
    p.path = [];
    p.target = null;
    p.pend = null;
    p.act = null;
    p.dir = 'se';
    if (hp !== undefined) p.hp = hp;
    this.dead = false;
    this.wantShop = false;
    this.stopWork();
    this.hooks.hp(p.hp, p.maxHp);
    this.settle();
  }
  /** 19차: 옮겨 선 자리 둘레의 땅·건물을 한 번에 세운다 (구역을 건너거나 순간이동한 뒤 검은 땅이 몇 초씩 보이지 않게). 지옥은 땅 그리기가 무거워 나눠 그린다 */
  private settle() {
    if (this.zone.hell || this.zone.interior) return;
    this.update(0);
    this.stream(true);
  }

  /** 다른 세계·다른 층으로 옮겨 가면 이 장면은 버린다 */
  /** 79차: 떠난 장면 (늦게 온 서버 답을 버린다) */
  destroyed = false;
  destroy() {
    this.destroyed = true;
    for (const l of this.loots) if (l.death) this.hooks.lostItem(l.key, l.n ?? 1); // 45차: 떨군 채 떠나면 그 물건은 보관 우리로
    this.loots = [];
    if (this.guide) this.hooks.nav(null); // 30차: 구역을 떠나면 길 안내 칩도 끈다
    for (const w of this.walkers) if (w.fb && w.down <= 0) this.hooks.fbossAt(w.fb, Math.floor(w.x), Math.floor(w.y), Math.round(w.hp)); // 31차: 필드 보스는 떠나도 남는다
    this.stop();
    this.root.parent?.removeChild(this.root);
    this.root.destroy({ children: true });
    this.monTex?.destroy(true); this.monTex = null; this.monCv = null; // 89차 거리 전광판 그림
  }

  start() {
    this.app.ticker.add(this.tick);
    if (this.realm === 'heaven') void charSet(this.hguardLook(), 'metalbat', [], false).catch(() => {}); // 81차: 치안 천사 그림을 미리 (내려올 때 보이지 않는 채 치던 것)
    if (this.realm === 'real' && this.zone.interior && !this.zone.interior.rest) void charSet(GUN_EATER_LOOK, 'pistol', [], false).catch(() => {}); // 81차: 총을 든 대식자도
  }
  stop() {
    this.app.ticker.remove(this.tick);
    document.body.style.cursor = '';
  }

  // ───────────────────────── 누르기 ─────────────────────────
  private toWorld(gx: number, gy: number) {
    return { wx: (gx - this.camera.x) / this.zoom, wy: (gy - this.camera.y) / this.zoom };
  }

  /** 고문하는 야크를 누르면: 고문을 멈추고 진짜 괴물이 되어 덤빈다 (누른 그 자리에서) */
  private torturerAt(gx: number, gy: number, peek = false): Walker | null {
    if (!this.zone.hell) return null;
    const { wx, wy } = this.toWorld(gx, gy);
    for (const q of this.tortures) {
      if (q.free) continue;
      const [sx, sy] = iso(q.tx, q.ty);
      if (wx < sx - 13 || wx > sx + 13 || wy < sy - 50 * BODY_K || wy > sy + 4) continue;
      if (peek) return this.player; // 살펴보기만 (마우스 커서)
      return this.freeTorture(q);
    }
    return null;
  }
  /** 고문하던 괴물을 풀어 진짜 괴물로 (누르기 · 92차 R 키 가까운 적) */
  private freeTorture(q: Torture): Walker {
    q.free = true;
    const f = this.zone.hell!.floor;
    const tm = { ...MONSTERS[floorDef(f).torturer], weapon: 'club' };
    const m = this.makeMonster(tm, Math.floor(q.tx), Math.floor(q.ty));
    m.x = q.tx; m.y = q.ty; m.dir = q.tdir;
    m.home = [Math.floor(q.tx), Math.floor(q.ty)];
    this.walkers.push(m);
    m.untilHit = true; // 48차: 칼 태세로 누르기만 해서는 눈치채지 않는다 — 내가 먼저 때리면 그때 반격
    q.freed = m; q.freedT = 0;
    return m;
  }

  /** 21차: 손가락으로 눌렀다 (모바일) — 사람을 누르는 범위를 넓히고, 빗나가도 가까운 상대를 잡아 준다 */
  private touchTap = false;
  private walkerAt(gx: number, gy: number, foeFallback = false): Walker | null {
    const { wx, wy } = this.toWorld(gx, gy);
    const k = this.touchTap ? (foeFallback ? 1.9 : 1.35) : 1.15; // 36차: 손 태세에선 몸을 정확히 눌러야 (붐비는 곳에서 걷기가 사람에게 막히지 않게)
    let best: Walker | null = null, bz = -1e9;
    for (const w of this.walkers) {
      if (w.isPlayer || w.vhide) continue; // 80차: 천막에 숨은 서큐버스는 누를 수 없다
      if (w.kind === 'goatking' && w.sprite.visible) { // 50차: 열두 길 거인은 단 위에 들려 있다 — 보이는 그림 그대로 누른다
        const b = w.sprite.getBounds(), cx = (b.minX + b.maxX) / 2, hw = (b.maxX - b.minX) * 0.36;
        if (gx >= cx - hw && gx <= cx + hw && gy >= b.minY + (b.maxY - b.minY) * 0.1 && gy <= b.maxY) { best = w; bz = 1e9; }
        continue;
      }
      const [sx, sy] = iso(w.x, w.y);
      const sz = Math.max(1, w.size ?? 1) * BODY_K;
      const box = w.down > 0 ? { x0: sx - 22 * k, x1: sx + 22 * k, y0: sy - 14 * k, y1: sy + 8 * k } : { x0: sx - 11 * k * sz, x1: sx + 11 * k * sz, y0: sy - 44 * sz - 6 * k, y1: sy + 6 * k };
      if (wx >= box.x0 && wx <= box.x1 && wy >= box.y0 && wy <= box.y1 && w.x + w.y > bz) { best = w; bz = w.x + w.y; }
    }
    if (best || !this.touchTap || !foeFallback) return best;
    // 칼 태세에서 빗나갔다면: 누른 곳 둘레(손가락 하나 반쯤)에서 가장 가까운 적만 (중립은 고르지 않는다)
    let bd = 46;
    for (const w of this.walkers) {
      if (w.isPlayer || w.down > 0 || !this.isFoe(w)) continue;
      const [sx, sy] = iso(w.x, w.y);
      const d = Math.hypot(wx - sx, wy - (sy - 20 * BODY_K)) - (this.isFoe(w) ? 14 : 0);
      if (d < bd) { bd = d; best = w; }
    }
    return best;
  }

  /** 45차: 누른 자리에 겹쳐 선 적들 (앞쪽부터) */
  private foesAt(gx: number, gy: number): Walker[] {
    const { wx, wy } = this.toWorld(gx, gy);
    const k = this.touchTap ? 1.35 : 1.1;
    const out: Walker[] = [];
    for (const w of this.walkers) {
      if (w.isPlayer || w.down > 0 || w.noeulAlly || w.kind === 'marionette' || !this.canHitFoe(w)) continue;
      const [sx, sy] = iso(w.x, w.y);
      const sz = Math.max(1, w.size ?? 1) * BODY_K;
      if (wx >= sx - 11 * k * sz && wx <= sx + 11 * k * sz && wy >= sy - 44 * sz - 6 * k && wy <= sy + 6 * k) out.push(w);
    }
    return out.sort((a, b) => b.x + b.y - (a.x + a.y));
  }
  /** 칠 수 있는 적인가 (적대하는 사람 · 괴물 · 필드 보스 · 나를 노리는 이) */
  private canHitFoe(w: Walker) {
    if (w.kind === 'remote') return false;
    if (this.realm === 'heaven') return !!w.invader || (!!w.hguard && (w.landT ?? 0) > -50); // 81차: 나를 치는 치안 천사
    return this.isFoe(w) || !!w.fb || w.target === this.player;
  }
  private lastPick: { x: number; y: number; t: number; w: Walker } | null = null;
  /**
   * 45차 겹친 적 고르기. explicit = PC 우클릭 (적이 하나라도 있으면 바로 친다)
   * 그렇지 않으면 같은 자리를 1.5초 안에 다시 눌렀고 그 자리에 적이 둘 이상일 때만 다음 적으로 넘긴다 (처음 누름은 평소처럼)
   */
  private pickFoeAt(gx: number, gy: number, explicit: boolean): boolean {
    const list = this.foesAt(gx, gy);
    const lp = this.lastPick;
    const again = !!lp && Math.hypot(gx - lp.x, gy - lp.y) < 26 && this.time - lp.t < 1.5;
    if (!explicit && (!again || list.length < 2)) { this.lastPick = list[0] ? { x: gx, y: gy, t: this.time, w: list[0] } : null; return false; }
    if (!list.length) {
      if (!explicit) return false;
      // 우클릭이 빗나갔으면 커서 둘레의 가장 가까운 적
      const { wx, wy } = this.toWorld(gx, gy);
      let best: Walker | null = null, bd = 40;
      for (const w of this.walkers) { if (w.isPlayer || w.down > 0 || w.noeulAlly || w.kind === 'marionette' || !this.canHitFoe(w)) continue; const [sx, sy] = iso(w.x, w.y); const d = Math.hypot(wx - sx, wy - (sy - 20 * BODY_K)); if (d < bd) { bd = d; best = w; } }
      if (!best) return false;
      list.push(best);
    }
    const k0 = again && lp ? list.indexOf(lp.w) : -1;
    const w = list[(k0 + 1) % list.length];
    this.lastPick = { x: gx, y: gy, t: this.time, w };
    this.showLabel({ kind: 'w', w }, 1.6);
    this.attack(w);
    return true;
  }
  /** 45차: 대상 바꾸기 (모바일 단추 · PC Tab) — 내 둘레 9칸 안의 적을 가까운 순으로 돌아가며 */
  cycleTarget(): boolean {
    if (this.dead || this.zone.interior) return false;
    const p = this.player;
    const list = this.walkers.filter((w) => !w.isPlayer && w.down <= 0 && !w.noeulAlly && w.kind !== 'marionette' && this.canHitFoe(w) && Math.hypot(w.x - p.x, w.y - p.y) < 9)
      .sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y));
    if (!list.length) return false;
    // 61차: 대상 단추 = 대상 바꾸기 (고정). 싸우는 중이면 새 대상과 싸우고, 아니면 정해 두기만 한다
    const cur = this.lockOk(this.lock) ? this.lock : p.target;
    const k0 = cur ? list.indexOf(cur) : -1;
    const w = list[(k0 + 1) % list.length];
    this.showLabel({ kind: 'w', w }, 1.6);
    this.mark = { w, t: 0 };
    if (this.fighting) this.attack(w);
    else this.lock = w;
    return true;
  }
  private coinAt(gx: number, gy: number): Coin | null {
    const { wx, wy } = this.toWorld(gx, gy);
    for (const c of this.coins) {
      const [sx, sy] = iso(c.x, c.y);
      if (Math.abs(wx - sx) < 10 && Math.abs(wy - sy + 2) < 8) return c;
    }
    return null;
  }

  /** 화면 좌표 아래의 건물 (가장 앞쪽). 벽·지붕이 실제로 덮는 곳만 */
  private buildingAt(gx: number, gy: number): number | null {
    const { wx, wy } = this.toWorld(gx, gy);
    let best: number | null = null, bz = -1e9;
    for (const [k, v] of this.bViews) {
      if (k < 0 || wx < v.x || wx > v.x + v.w || wy < v.y || wy > v.y + v.h) continue; // 지도 밖 건물은 고를 수 없다
      const b = this.zone.buildings[k];
      const cut = v.cut && v.cut.a > 0.5 ? v.cut : null; // 115차: 걷어낸 건물은 1층 그림으로 고른다
      const h = b.cat === 'attraction' ? 0 : cut ? cut.top : v.top; // 53차: 놀이기구는 바닥 받침만 누를 수 있다 — 대관람차 바퀴 · 레일은 하늘이라 그 너머 땅(관람차 북쪽 길)을 누른 것
      let hitB = false;
      for (let z = 0; z <= h && !hitB; z += 4) {
        const fx = (wx / (TW / 2) + (wy + z) / (TH / 2)) / 2, fy = ((wy + z) / (TH / 2) - wx / (TW / 2)) / 2;
        if (fx >= b.i0 && fx <= b.i0 + b.w && fy >= b.j0 && fy <= b.j0 + b.d) hitB = true;
      }
      if (!hitB) continue;
      // 61차: 상자(바닥 × 가장 높은 곳)만 보면 낮은 날개채 위 · 지붕 너머의 빈 하늘까지 건물로 잡혀, 그 뒤의 땅을 눌렀는데
      //   건물 앞 밑동으로 돌아 내려갔다 (천국 구름 대성당 북쪽 잔디). 누른 그 픽셀에 건물 그림이 실제로 있을 때만 건물이다
      if (cut ? !this.cutOpaque(cut, wx - cut.x, wy - cut.y, [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2]]) : !this.solidAt(v, wx - v.x, wy - v.y)) continue;
      const z = b.i0 + b.j0 + b.w + b.d;
      if (z > bz) { best = k; bz = z; }
    }
    return best;
  }

  /** 적대 대상: 불량배·강도·마피아·대식자·깨어 있는 괴물·나를 노리는 누구든 (경비병은 나를 공격했을 때만) */
  private isFoe(w: Walker) {
    if (w.kind === 'remote') return this.recentAttacker(w.rid) || !!w.rpos?.c;
    if (w.gdef) return w.target === this.player;
    return w.kind === 'thug' || (w.kind === 'goat' && !w.henChase) || w.kind === 'dog' || w.kind === 'suturer' || (!!w.mdef && !w.asleep) || w.target === this.player;
  }
  private onHover(gx: number, gy: number) {
    const w = this.walkerAt(gx, gy);
    const door = this.zone.interior?.kind === 'hpalace' && !w ? this.doorAtScreen(gx, gy) : null; // 53차: 문에 마우스를 대면 국 이름
    this.showDoorTag(door);
    if (door) { document.body.style.cursor = 'pointer'; this.hoverFor = null; return; }
    this.hoverFor = w ? { kind: 'w', w } : null;
    this.hoverTip = w && w.down <= 0 && this.stance === 'talk' && !this.inspecting && this.talkable(w) ? w : null; // 80차: 마우스를 올리면 머리 위 작은 말풍선
    if (this.inspecting) { document.body.style.cursor = LENS_CURSOR; return; } // 80차 살펴보기: 돋보기
    // 싸울 상대(괴물·불량배·대식자·고문하는 괴물·나를 노리는 누구든) 위에서는 칼 모양.
    // 경비병은 나를 공격했을 때만 적 ('모두 공격' 태세면 누구든 칼)
    const foe = this.realm !== 'ghost' && ((w && w.down <= 0 && (this.isFoe(w) || (this.stance === 'all' && this.canForce(w)))) || (!w && this.torturerAt(gx, gy, true)));
    document.body.style.cursor = foe ? SWORD_CURSOR : this.hoverFor || this.coinAt(gx, gy) || this.onDoorIcon(gx, gy) || this.onTalkIcon(gx, gy) ? 'pointer' : '';
  }

  /** 출입 아이콘을 눌렀나 (손가락 크기를 생각해 넉넉하게) */
  private onDoorIcon(gx: number, gy: number) {
    if (!this.door.visible || this.doorFor === null) return false;
    const { wx, wy } = this.toWorld(gx, gy);
    return Math.hypot(wx - this.doorAt.x, wy - this.doorAt.y) < 15; // 89차: 20 → 15 (그린 동그라미 12 + 손가락 여유) — 아이콘 뒤 땅을 누른 것까지 문으로 받던 것
  }

  /** 36차: 곁에 선 사람에게 하는 일 메뉴 (살펴보기 · 말 걸기 · 강제 공격) — 같은 사람을 곁에서 한 번 더 눌렀을 때 */
  private openPersonMenu(w: Walker) {
    const L = t();
    const [sx, sy] = iso(w.x, w.y);
    const opts: { label: string; danger?: boolean; act: () => void }[] = [];
    if (w.kind === 'thug' || (w.kind === 'goat' && !w.henChase) || w.kind === 'dog' || w.kind === 'suturer' || w.kind === 'oremet' || (w.mdef && !w.asleep) || w.gdef) opts.push({ label: L.act.attack, act: () => this.attack(w) }); // 55차 오르멧도 칠 수는 있다
    if (w.mdef?.key === 'gurma') opts.push({ label: w.asleep ? L.act.look : L.gurmaFeedBtn, act: () => this.approach(w, 'talk') });
    if (!w.mdef && w.kind !== 'oremet') opts.push({ label: L.act.talk, act: () => this.approach(w, 'talk') });
    opts.push({ label: L.act.look, act: () => this.approach(w, 'look') });
    if (w.kind === 'caged' && this.hooks.hasHeavenFood()) opts.push({ label: L.feedBtn, act: () => this.feedCaged(w) }); // 52차 먹이 주기
    if (this.canPick(w)) opts.push({ label: TRAIT_TX[lang()].pickBtn, danger: true, act: () => this.approach(w, 'pick') }); // 122차 소매치기 (현실 행인 · 지옥 영혼 · 장사꾼)
    if (w.kind === 'passer' || w.kind === 'angel' || w.kind === 'yellowwing' || w.kind === 'noeul' || w.kind === 'officer' || w.kind === 'soul' || w.kind === 'vendor' || w.kind === 'fighter' || w.kind === 'muay') opts.push({ label: L.act.force, danger: true, act: () => this.attack(w) });
    this.hooks.menu(this.npcName(w), this.npcSub(w), opts, sx * this.zoom + this.camera.x, (sy - 44 * BODY_K) * this.zoom + this.camera.y);
  }
  // ───── 122차 소매치기 (NPC): 기본 10% · 도벽 20%. 현실에서 실패하면 대식자, 성공해도 범죄 표시 · 지옥은 경비병이 보면 덤빈다 ─────
  private pickAt = -99;
  private canPick(w: Walker) {
    if (w.down > 0 || w.isPlayer || w.look.child || this.crusade || this.invisible) return false;
    if (this.realm === 'real') return w.kind === 'passer' && !w.tail && !w.taxi && !w.hkRole && !w.kwonsa && !w.target; // 방장이 굴리는 행인(손님 기기의 거울)도 주머니는 내 기기에서 턴다
    if (this.realm === 'hell') return (w.kind === 'soul' || (w.kind === 'vendor' && !w.vendMut)) && !w.target;
    return false;
  }
  private doPick(w: Walker) {
    const L = TRAIT_TX[lang()], p = this.player;
    if (w.down > 0 || w.sprite.destroyed || !this.canPick(w)) return;
    if (Math.hypot(w.x - p.x, w.y - p.y) > 2.3) { this.hooks.notice(L.pickFar); return; }
    if (w.picked) { this.hooks.notice(L.pickDone); return; }
    if (this.time < this.pickAt) { this.hooks.notice(L.pickCool); return; }
    this.pickAt = this.time + 3;
    w.picked = true;
    const hell = !!this.zone.hell;
    const r = this.hooks.pickNpc?.(hell);
    if (!r) return;
    p.path = []; p.dir = dirFromTile(w.x - p.x, w.y - p.y, p.dir);
    if (r.ok) {
      this.float(p, r.line, '#ffd98a');
      sfx.sift();
      if (hell) this.guardAlarm(null, 6); // 바로 곁의 경비병은 손을 본다
      else if (this.realm === 'real') this.markCrime(); // 들키지 않아도 죄 — 빨간 표시 (대식자는 가끔 · 전과자는 곧장)
      return;
    }
    this.hooks.notice(r.line);
    const sh = hell ? L.pickShoutHell : L.pickShout;
    this.bubble(w, sh[Math.floor(Math.random() * sh.length)]);
    w.dir = dirFromTile(p.x - w.x, p.y - w.y, w.dir);
    if (w.kind === 'passer' && !w.mirror) { w.flee = 6; w.path = []; }
    if (hell) this.guardAlarm(null, GUARD_SIGHT); // 비명을 들은(본) 경비병이 덤빈다
    else if (this.realm === 'real') { this.markCrime(); this.sendEater(); } // 현실: 대식자가 잡으러 온다
  }
  /** 36차: 말을 걸 수 있는 사람 (적·쓰러진 이·다른 유저·차는 아니다) */
  private talkable(w: Walker) {
    if (this.fighting) return false; // 89차: 싸우는 동안에는 누구에게도 말을 걸지 않는다 (말풍선도 뜨지 않는다)
    if (w.isPlayer || w.down > 0 || w.kind === 'remote' || w.invader || w.kind === 'oremet' || w.hguard || w.gunEater || w.newClerk) return false; // 81차: 싸우러 온 치안 천사 · 총을 든 대식자 · 계산대로 가는 중인 새 직원은 말을 걸 수 없다
    if (w.kind === 'clerk') return true;
    if (w.mdef && w.mdef.key !== 'gurma') return false;
    if (w.mdef?.key === 'gurma') return !!(w.beg || w.asleep) && w.target !== this.player; // 80차: 먹을 것을 조르거나 잠든 구르마는 누르면 먹이 주기
    if (w.kind === 'thug' || (w.kind === 'goat' && !w.henChase) || w.kind === 'dog' || w.kind === 'suturer') return false;
    return !this.isFoe(w);
  }
  /**
   * 50차 말 거는 자리: 단 위의 염소대왕은 판관석(단 앞 융단 끝)에서, 탁자 뒤 환전상은 탁자 앞에서, 직원은 카운터 앞에서.
   * [x, y, 반지름] — 이 안에 들어오면 말풍선이 뜨고, 눌러 둔 말 걸기가 이루어진다
   */
  private talkSpot(w: Walker): [number, number, number] {
    const info = this.zone.interior;
    if (w.kind === 'goatking' && info?.counter) return [info.counter.i + 0.5, info.counter.j + 0.5, 1.6];
    if (w.kind === 'changer') return [w.x, w.y + 1.8, 1.4];
    if (w.kind === 'clerk') return [w.x, w.y, 2.6];
    if (w.pawn) return [w.x + 1.0, w.y + 1.4, 1.2]; // 123차: 철창 앞 반납 구멍 (구멍 앞 칸)
    return [w.x, w.y, 1.6];
  }
  /** 그 자리까지 걸어가서 말을 건다 (단 · 탁자 너머라 곁으로 갈 수 없는 이) */
  private approachSpot(w: Walker) {
    const [x, y] = this.talkSpot(w);
    this.cancelActs();
    this.pending = { kind: 'talk', w };
    const i = Math.floor(x), j = Math.floor(y);
    if (!this.walkTo(i, j)) { const to = randomWalkTileNear(this.zone, i, j, 2); if (!to || !this.walkTo(to[0], to[1])) this.finishPending(); }
    this.rippleAt(i, j);
  }
  /** 36차: 손 태세에서 내 곁(1.9칸)의 말을 걸 수 있는 사람 하나 — 머리 위에 말풍선. 마지막으로 누른 사람이 먼저 */
  private focusW: Walker | null = null;
  nearFor: Walker | null = null;
  /** 80차: 머리 위 말풍선 — 눌러 둔 사람(다른 곳을 누를 때까지) · 마우스를 올린 사람 · 지금 말풍선이 떠 있는 사람 */
  private tipFor: Walker | null = null;
  private hoverTip: Walker | null = null;
  private iconWho: Walker | null = null;
  /** 80차 살펴보기: 돋보기를 들었다 (다음에 누르는 것을 살펴본다) */
  inspecting = false;
  setInspect(on: boolean) {
    this.inspecting = on;
    this.tipFor = null; this.hoverTip = null;
    document.body.style.cursor = on ? LENS_CURSOR : '';
  }
  /** 80차: 말 걸기 — 곁이면 바로, 멀면 그 사람 옆 칸까지 걸어가서 (몸에 겹치지 않게) */
  private talkTo(w: Walker) {
    const [x, y, r] = this.talkSpot(w);
    if (Math.hypot(x - this.player.x, y - this.player.y) < Math.max(1.9, r + 0.3)) { this.interactNear(w); return; }
    if (w.kind === 'clerk') { this.showLabel({ kind: 'w', w }, 2); this.approachClerk(); return; }
    if (w.kind === 'goatking' || w.kind === 'changer' || w.pawn) { this.approachSpot(w); return; }
    this.focusW = w;
    this.showLabel({ kind: 'w', w }, 2);
    this.approach(w, 'talk');
  }
  /** 80차: 그 사람 둘레 여덟 칸 중 걸을 수 있고 비어 있으며 나에게서 가장 가까운 칸 (없으면 그 사람 칸) */
  private besideTile(w: Walker): [number, number] {
    const i0 = Math.floor(w.x), j0 = Math.floor(w.y), p = this.player;
    let best: [number, number] | null = null, bd = 1e9;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      if (!di && !dj) continue;
      const i = i0 + di, j = j0 + dj;
      if (!walkable(this.zone, i, j)) continue;
      if (this.walkers.some((o) => o !== w && !o.isPlayer && o.down <= 0 && Math.floor(o.x) === i && Math.floor(o.y) === j)) continue;
      const d = Math.hypot(i + 0.5 - p.x, j + 0.5 - p.y) + (di && dj ? 0.25 : 0);
      if (d < bd) { bd = d; best = [i, j]; }
    }
    return best ?? [i0, j0];
  }
  /**
   * 80차 살펴보기: 돋보기로 누른 것 — 사람 · 괴물(층마다 귀띔) · 건물 · 소품 · 땅(층마다 · 위험한 길 · 들어가면 죽는 땅).
   * 이야기와 싸움의 힌트를 여기 숨겨 둔다
   */
  private inspectAt(gx: number, gy: number) {
    const L = t();
    const pick = (v: unknown) => (Array.isArray(v) ? (v[Math.floor(Math.random() * v.length)] as string) : (v as string | undefined));
    const cond = (w: Walker) => { const r = w.hp / Math.max(1, w.maxHp); return L.hpWords[r > 0.85 ? 0 : r > 0.5 ? 1 : r > 0.25 ? 2 : 3]; };
    const w = this.walkerAt(gx, gy, true);
    if (w) {
      if (w.isPlayer) { this.hooks.say(L.inspSelfName, pick(L.inspSelf) ?? ''); return; }
      if (w.kind === 'remote') { this.hooks.say(w.rinfo?.nick || w.rinfo?.name || '', L.inspRemote.replace('{lv}', String(w.rinfo?.lv ?? 1))); return; }
      if (w.mdef) { const ml = (L.inspMon as Record<string, string>)[w.mdef.key] ?? (w.mdef.boss ? L.inspBoss : L.monsterLook); this.hooks.say(this.npcName(w), `${ml} ${cond(w)}`); return; }
      this.focusW = w;
      this.approach(w, 'look');
      return;
    }
    if (this.torturerAt(gx, gy, true)) { this.hooks.say(L.inspTortureName, pick(L.inspTorture) ?? ''); return; }
    { const st = this.shoreThingAt(gx, gy); if (st) { this.sayShoreThing(st); return; } } // 114차 후속: 해변 양 끝
    const kb = this.buildingAt(gx, gy);
    if (kb !== null) { const b = this.zone.buildings[kb]; this.hooks.say(this.nameOf(b) || this.bldTitle(b), this.buildingLook(b)); return; }
    const { wx, wy } = this.toWorld(gx, gy);
    const i = Math.floor((wx / (TW / 2) + wy / (TH / 2)) / 2), j = Math.floor((wy / (TH / 2) - wx / (TW / 2)) / 2);
    const PR = L.inspProp as Record<string, string>;
    for (const [di, dj] of [[0, 0], [1, 1], [1, 0], [0, 1]] as const) { // 서 있는 소품은 그 뒤쪽 칸을 누르게 된다
      const pr = this.zone.props.find((q) => q.i === i + di && q.j === j + dj && PR[q.kind]);
      if (pr) { this.hooks.say((L.inspPropName as Record<string, string>)[pr.kind] ?? '', PR[pr.kind]); return; }
    }
    const Z = this.zone, out = i < 0 || j < 0 || i >= Z.W || j >= Z.H || (Z.edges && !Z.interior && (i < Z.edges.i0 || i >= Z.edges.i1));
    if (out) { this.hooks.say(L.inspEdgeName, L.inspEdge); return; }
    const hz = Z.hell?.hazard?.[j * Z.W + i] ?? 0;
    const theme = Z.hell ? floorDef(Z.hell.floor).theme : null;
    if (hz >= 7 && hz <= 9) {
      const k = ['fire', 'lava', 'thorn'][hz - 7], HZ = L.inspHz as Record<string, string>;
      this.hooks.say((L.inspHzName as Record<string, string>)[k], HZ[`${theme}.${k}`] ?? HZ[k]);
      return;
    }
    const ty = tileAt(Z, i, j);
    const cls = ty === 'lot' ? 'floor' : ty === 'park' ? 'sand' : ty === 'water' ? 'liquid' : ty === 'walk' || ty === 'cross' ? 'path' : ty === 'soi' || ty === 'road' || ty === 'median' ? 'alley' : 'rock';
    const G = L.inspGround as Record<string, string>, GN = L.inspGroundName as Record<string, string>;
    let key: string;
    if (Z.interior) key = 'room';
    else if (theme) key = G[`${theme}.${cls}`] ? `${theme}.${cls}` : `hell.${cls}`;
    else if (this.realm === 'heaven') key = G[`heaven.${cls}`] ? `heaven.${cls}` : 'heaven.floor';
    else key = Z.city === 'seoul' && G[`seoul.${ty}`] ? `seoul.${ty}` : G[`real.${ty}`] ? `real.${ty}` : 'real.lot';
    this.hooks.say(GN[key] ?? GN[cls] ?? '', G[key] ?? '');
  }
  /** 80차: 이름 없는 건물의 머리글 */
  private bldTitle(b: Building) {
    const N = t().inspBldName as Record<string, string>;
    return N[`hk.${b.hk ?? ''}`] ?? N[b.cat] ?? N.generic;
  }
  /** 80차: 건물 살펴보기 문장 */
  private buildingLook(b: Building) {
    const B = t().inspBld as Record<string, string>;
    if (b.cat === 'ujusae') return this.zone.hell ? B.ujusaeHell : this.realm === 'heaven' ? B.ujusaeHeaven : B.ujusae;
    if (b.hk && B[`hk.${b.hk}`]) return B[`hk.${b.hk}`];
    if (this.zone.hell) return B[b.cat] ?? B.hellGeneric;
    if (this.realm === 'heaven') return B[`heaven.${b.cat}`] ?? B[b.cat] ?? B.heavenGeneric;
    return B[b.cat] ?? B.generic;
  }
  /** 80차 PK: 누구를 칠 수 있나 (점원 · 같은 파티 · 같은 길드는 안 된다) */
  private canForce(w: Walker) {
    if (w.isPlayer || w.kind === 'pashar' || w.pawn || (w.kind === 'marionette' && w.petName)) return false;
    if (w.kind === 'clerk') return this.pkRoom() || this.realm === 'heaven'; // 81차: PK면 현실 가게 · 천국의 점원도
    if (w.kind === 'remote') return !this.hooks.friendly?.(w.rid ?? '', w.rinfo);
    return true;
  }
  private findNear() {
    if (this.stance !== 'talk' || this.dead || this.realm === 'ghost' || this.pending || this.working?.on) return null;
    const p = this.player;
    const f = this.focusW;
    const dOf = (w: Walker) => { const [x, y, r] = this.talkSpot(w); return Math.hypot(x - p.x, y - p.y) - (r - 1.6); }; // 50차: 단·탁자 너머는 그 앞 자리에서
    if (f && this.walkers.includes(f) && this.talkable(f) && dOf(f) < 1.9) return f;
    let best: Walker | null = null, bd = 1.9;
    for (const w of this.walkers) {
      const d = dOf(w);
      if (d < bd && this.talkable(w)) { bd = d; best = w; }
    }
    return best;
  }
  /** 말풍선을 눌렀나 (손가락 크기를 생각해 넉넉하게) */
  private onTalkIcon(gx: number, gy: number) {
    if (!this.talkIcon.visible || !this.iconWho) return false;
    const { wx, wy } = this.toWorld(gx, gy);
    return Math.hypot(wx - this.talkIcon.x, wy - this.talkIcon.y) < (this.touchTap ? 24 : 16);
  }
  /** 38차 키(F1 상호작용): 문 아이콘이 떠 있으면 들어가고, 말풍선이 떠 있으면 말을 건다. 할 것이 없으면 false */
  interactKey(): boolean {
    if (this.dead) return false;
    if (this.door.visible && this.doorFor !== null) { this.interact(this.doorFor); return true; }
    if (this.nearFor) { this.interactNear(this.nearFor); return true; }
    if (this.iconWho && this.talkable(this.iconWho)) { this.talkTo(this.iconWho); return true; } // 80차: 눌러 둔 사람의 말풍선
    return false;
  }
  /**
   * 38차 줍기 단추(F4): 가까운 돈과 물건만 — 팔 닿는 곳(1.4칸)은 곧바로 줍고, 3.5칸 안에 있으면 가장 가까운 것까지 걸어가 줍는다.
   * 남이 노리는 돈(소매치기가 집으려는 것)은 건드리지 않는다
   */
  pickNearby(): 'got' | 'walk' | 'none' {
    const p = this.player;
    if (this.dead || this.realm === 'ghost') return 'none';
    let got = 0, best: { x: number; y: number } | null = null, bd = 3.5;
    const take = (o: { x: number; y: number }) => {
      const d = Math.hypot(o.x - p.x, o.y - p.y);
      if (d < 1.4) { o.x = p.x; o.y = p.y; got++; } // 다음 장면에서 발밑의 것처럼 주워진다
      else if (d < bd) { bd = d; best = o; }
    };
    for (const c of this.coins) if (!c.claimed) take(c);
    for (const l of this.loots) take(l);
    for (const a of this.arrowsDown) take(a); // 61차 후속: 땅에 박힌 화살도 줍기로 (팔 닿는 데 것은 한꺼번에)
    if (got) return 'got';
    const b = best as { x: number; y: number } | null;
    if (b) { this.cancelActs(); if (this.walkTo(Math.floor(b.x), Math.floor(b.y))) { this.rippleAt(Math.floor(b.x), Math.floor(b.y)); return 'walk'; } }
    return 'none';
  }
  /** 말풍선: 점원이면 계산대로, 그 밖엔 말 걸기 */
  private interactNear(w: Walker) {
    this.focusW = w;
    if (w.kind === 'clerk') { this.showLabel({ kind: 'w', w }, 2); this.approachClerk(); return; }
    this.showLabel({ kind: 'w', w }, 2);
    this.approach(w, 'talk');
  }

  private onTap(gx: number, gy: number, force: boolean) {
    if (this.cutscene) return; // 123차: 짧은 장면 (스스로 걷는 중)
    if (this.camp) this.campStop(); // 52차: 깔고 쉬다가 누르면 일어난다
    this.endRestSit(); // 116차: 일을 마치고 주저앉아 있다가 누르면 일어난다
    if (this.seat) { if (!this.player.bubble) this.bubble(this.player, this.eatWant?.seated ? t().eatStay : t().svcStay); return; } // 46차: 예배 중에는 가만히 · 53차: 먹는 중이면 먹는 중이라고
    if (this.riding) return; // 46차: 놀이기구를 타는 동안
    { const u = this.promoAt(gx, gy); if (u) { this.hooks.promo(u); return; } } // 47차: 홍보 말풍선을 누르면 그 사람의 프로필
    if (this.dead) return;
    { const k = this.jobSignAt(gx, gy); if (k !== null && !this.working?.on && !this.workIn) { this.hooks.jobPost?.(k); return; } } // 117차: 구인 표지를 누르면 공고
    const L = t();
    // 일하는 중이면: 어디를 누르든 일을 그만두고 가게에서 나온다
    if (this.working?.on) { this.stopWork(); return; }
    if (this.workIn) return; // 가게 안에서 일하는 중: 조작 없음 (위쪽 '그만두기')
    if (this.hound && !this.hound.leaving && this.hound.contains(gx, gy)) { this.hooks.say(L.mibnap, L.mibnapLook); return; }
    // 53차 지붕 빌딩 복도의 문: 누르면 문 앞까지 걸어가 그 국으로 들어간다 (이름은 잠깐 뜬다)
    if (this.zone.interior?.kind === 'hpalace' && !this.walkerAt(gx, gy)) {
      const d = this.doorAtScreen(gx, gy);
      if (d) {
        this.showDoorTag(d); this.cancelActs();
        if (Math.hypot(1.5 - this.player.x, d.j + 0.5 - this.player.y) < 1.7) { this.hooks.deptDoor(d.dept); return; }
        if (this.walkTo(1, d.j)) { this.deptWant = { j: d.j, dept: d.dept }; this.rippleAt(1, d.j); }
        return;
      }
    }
    // 귀신: 사람·돈·가게는 만질 수 없다. 걷기와 우주새 문만
    if (this.realm === 'ghost') {
      if (this.onDoorIcon(gx, gy)) { this.interact(this.doorFor!); return; }
      const kb = this.buildingAt(gx, gy);
      if (kb !== null && this.zone.buildings[kb].cat === 'ujusae') {
        this.hooks.place(t().shopLabel, '');
        this.cancelActs();
        if (this.walkTo(this.zone.door.i, this.zone.door.j)) { this.rippleAt(this.zone.door.i, this.zone.door.j); return; }
      }
      this.cancelActs();
      this.moveToScreen(gx, gy);
      return;
    }
    // 36차 조작: ✋ 손 태세 — 사람을 누르면 이름이 뜨고 곁으로 걸어간다. 가까이 가면 머리 위에 말풍선이 뜨고, 그걸 눌러야 말을 건다
    //   (곁에 선 채 같은 사람을 한 번 더 누르면 살펴보기·강제 공격 메뉴). ⚔ 칼 태세 — 적은 누르면 공격, 중립은 누르면 그 곁으로 걷기만.
    //   고문하던 괴물은 칼 태세에서 몸을 정확히 눌렀을 때만 고문을 멈추고 덤빈다
    // 89차 시내 택시: 지나가거나 서 있는 택시를 누르면 선다 (사람을 누른 것이 먼저)
    if (this.realm === 'real' && !this.zone.interior && !this.inspecting) { const c = this.cabAt(gx, gy); if (c && !this.walkerAt(gx, gy)) { this.hailCab(c); return; } }
    const sword = this.stance !== 'talk';
    // 80차 살펴보기: 돋보기를 든 채 누른 것을 살펴본다 (한 번 보면 돋보기를 내려놓는다)
    if (this.inspecting) { this.inspecting = false; this.hooks.inspectDone?.(); this.inspectAt(gx, gy); return; }
    // 출입 아이콘(가게 문 앞에 서 있을 때만 뜬다)과 말풍선은 사람보다 먼저 — 일부러 누른 것이니까
    if (this.onDoorIcon(gx, gy)) { this.interact(this.doorFor!); return; }
    if (!sword && this.iconWho && this.onTalkIcon(gx, gy)) { const tw = this.iconWho; this.tipFor = null; this.talkTo(tw); return; }
    this.tipFor = null; // 80차: 다른 곳을 누르면 말풍선은 사라진다
    // 45차: 칼 태세에서 겹친 적을 같은 자리에 다시 누르면 그 뒤의 적으로 (모바일 · PC 공통)
    if (sword && this.pickFoeAt(gx, gy, false)) return;
    const w = this.walkerAt(gx, gy, sword) ?? this.torturerAt(gx, gy); // 91차: 고문하는 괴물도 적 — PK를 켜지 않아도 누르면 친다
    // 21차: 천국의 구름 계단을 누르면 그 앞까지 걸어가 테라스로 올라간다
    if (!w && this.stairBox && this.heavenStair && this.realm === 'heaven' && !this.zone.interior && !this.zone.heavenGen) { // 90차: 천국 1층 우주선은 이제 그냥 우주선 (환생 로비는 지붕 빌딩 승강기로)
      const wx = (gx - this.camera.x) / this.zoom, wy = (gy - this.camera.y) / this.zoom, b = this.stairBox;
      if (wx >= b[0] && wx <= b[2] && wy >= b[1] && wy <= b[3]) {
        const st = this.heavenStair;
        this.cancelActs();
        this.hooks.place(L.cloudStair, L.cloudStairSub);
        if (Math.hypot(st.i + 0.5 - this.player.x, st.j + 0.5 - this.player.y) < 1.6) { this.hooks.heavenAct('terrace'); return; }
        if (this.walkTo(st.i, st.j + 1) || this.walkTo(st.i, st.j)) { this.stairWant = true; this.rippleAt(st.i, st.j); return; }
      }
    }
    if (w && w.kind === 'remote' && w.rid && w.rinfo) {
      const hostile = this.recentAttacker(w.rid) || !!w.rpos?.c;
      const fighting = this.recentAttacker(w.rid) && (this.combatT < OUT_OF_COMBAT_S || this.player.target === w); // 56차: 상호작용 태세여도 싸우는 중(반격)이면 정보 창 없이 바로 친다
      const pal = !!this.hooks.friendly?.(w.rid, w.rinfo); // 80차: 같은 파티 · 길드는 PK를 켜도 치지 않는다
      if (w.down <= 0 && !pal && (force || fighting || hostile || this.stance === 'all')) { this.attack(w); return; }
      const [sx, sy] = iso(w.x, w.y);
      this.hooks.person(w.rid, w.rinfo, sx * this.zoom + this.camera.x, (sy - 44 * BODY_K) * this.zoom + this.camera.y, () => this.attack(w));
      return;
    }
    if (w && w.noeulAlly && w.down <= 0) { this.showLabel({ kind: 'w', w }, 2); this.hooks.crusadeTalk(); return; } // 45차: 정벌 중 노을에게 말 걸기 (돌아가기)
    if (w && w.down <= 0 && w.kind === 'clerk' && !force && !(this.stance === 'all' && this.canForce(w))) { this.showLabel({ kind: 'w', w }, 2); this.approachClerk(); return; } // 81차: PK를 켜면 점원도 친다
    if (w && (w.kind === 'goatking' || w.kind === 'changer' || w.pawn) && !force && this.stance !== 'all') { this.showLabel({ kind: 'w', w }, 2); this.approachSpot(w); return; } // 50차: 염소대왕 · 환전상은 누르면 판관석 · 탁자 앞으로 가서 바로 말을 건다
    if (w && w.down <= 0) {
      // 공격 태세: 적대 대상만 / 모두
      const hostile = this.isFoe(w);
      // 81차 천국: 누구에게든 손을 들면 실제로 친다 — 손이 닿는 순간 치안 천사가 내려온다 (hit → heavenAlarm)
      const fighting = this.realm !== 'heaven' && (w.target === this.player || this.player.target === w) && (hostile || this.combatT < OUT_OF_COMBAT_S); // 56차: 나와 싸우는 상대는 상호작용 태세여도 바로 친다 (정보 창 없음)
      // 80차: 적은 언제나 누르면 친다 · PK를 켜면 누구든 (칠 수 없는 이는 attack이 한마디로 막는다)
      const feed = w.mdef?.key === 'gurma' && this.talkable(w);
      if (force || fighting || (hostile && w.kind !== 'caged' && !feed) || this.stance === 'all') { this.attack(w); return; }
      // 89차: 싸우는 중에는 말을 걸지 않는다 — 적을 누르려다 곁의 경비병 · 사람이 손가락에 걸리면, 그 자리의 적을 치거나 이름만 보이고 그대로 싸운다
      //   (멈추면 다시 말을 걸 수 있다 · 살펴보기는 돋보기로 언제든)
      if (this.fighting) {
        const foe = this.walkerAt(gx, gy, true);
        if (foe && foe !== w && foe.down <= 0 && this.isFoe(foe)) { this.attack(foe); return; }
        this.showLabel({ kind: 'w', w }, 1.6);
        return;
      }
      this.showLabel({ kind: 'w', w }, 2.5);
      // 87차: 걷는 중에 오가는 행인 · 영혼을 누른 것은 그쪽 땅을 누른 것 — 예전엔 그 사람에게 말을 걸러 가서 걸음이 멈췄다
      //   (사람이 많은 곳을 눌러 가다 보면 지나가던 사람이 손가락 밑에 걸린다). 말은 머리 위 말풍선을 누르면 건다
      const passerby = w.kind === 'passer' || w.kind === 'soul' || w.kind === 'fighter' || w.kind === 'angel'; // 87차: 서 있는 영혼도 (마을 곳곳에 서 있어 손가락에 자주 걸린다)
      if (passerby && this.talkable(w)) {
        const [tx, ty, tr] = this.talkSpot(w), near = Math.hypot(tx - this.player.x, ty - this.player.y) < Math.max(1.9, tr + 0.3);
        if (this.player.path.length > 0 || this.keyDir.on || !near) { this.groundMove(gx, gy); this.tipFor = w; return; } // 멀면 그쪽으로 걸을 뿐 (말풍선은 떠 있다)
      }
      if (this.talkable(w)) {
        // 80차: 말을 걸 수 있는 이 — 머리 위에 작은 말풍선. 곁이면 바로 말을 걸고, 멀면 터치는 말풍선만 (다른 곳을 누르면 사라진다) · 마우스는 곁으로 걸어가 말을 건다
        this.focusW = w;
        this.tipFor = w;
        const [tx, ty, tr] = this.talkSpot(w);
        if (Math.hypot(tx - this.player.x, ty - this.player.y) < Math.max(1.9, tr + 0.3)) { this.interactNear(w); return; }
        if (this.touchTap) { this.groundMove(gx, gy); this.tipFor = w; this.focusW = w; return; } // 87차: 손가락은 말풍선을 띄운 채 그쪽으로 걷는다 (예전엔 말풍선만 뜨고 제자리 — 눌러도 안 걷는다)
        this.talkTo(w);
        return;
      }
      this.groundMove(gx, gy); // 말을 걸 수 없는 중립 (잠든 괴물 등): 이름만 보이고 그쪽으로 걷기
      return;
    }
    // 52차: 동물원 동물 — 곁에 서서 누르면 먹이 주기 (천국 음식이 있을 때)
    if (this.zooAnimals.length && this.realm === 'heaven') {
      const a = this.zooAnimalAt(gx, gy);
      if (a) {
        const near = Math.hypot(a.x - this.player.x, a.y - this.player.y) < 4.5;
        if (near && this.hooks.hasHeavenFood()) {
          const [sx, sy] = iso(a.x, a.y);
          this.hooks.menu(L.zooAnimal, '', [{ label: L.feedBtn, act: () => { if (this.hooks.fed('animal')) { a.wait = 3; a.tx = a.x; a.ty = a.y; for (let k = 0; k < 5; k++) this.sparks.push({ x: sx + (Math.random() - 0.5) * 20, y: sy - 50, vx: (Math.random() - 0.5) * 16, vy: -20 - Math.random() * 20, t: 0.9, col: 0xff7a9a }); } } }], sx * this.zoom + this.camera.x, (sy - 60) * this.zoom + this.camera.y);
          return;
        }
        if (!near) { const tgt = this.nearestWalkable(Math.floor(a.x), Math.floor(a.y) + 4); if (tgt && this.walkTo(tgt[0], tgt[1])) { this.rippleAt(tgt[0], tgt[1]); return; } }
      }
    }
    // 3) 떨어진 돈
    const c = this.coinAt(gx, gy);
    if (c) { this.cancelActs(); this.walkTo(Math.floor(c.x), Math.floor(c.y)); this.rippleAt(Math.floor(c.x), Math.floor(c.y)); return; }
    // 114차 후속: 해변 양 끝의 식탁 · 요트 · 인어 — 누르면 한 줄 (그쪽으로 걷지는 않는다)
    { const st = this.shoreThingAt(gx, gy); if (st) { this.sayShoreThing(st); return; } }
    // 114차 후속: 광고판 — 지금 걸린 광고에 링크가 있으면 '링크로 연결할까요?'
    { const ad = this.adLinkAt(gx, gy); if (ad) { this.hooks.adLink?.(ad); return; } }
    // 4) 건물: 메뉴 없이 이동만. 이름 있는 건물이면 위쪽에 이름이 잠깐 뜬다.
    //    손가락 아래 벽 밑동(앞쪽 보도)으로 걸어간다. 가게 문 근처면 문 앞으로 맞춰 준다 → 도착하면 출입 아이콘
    let kb = this.buildingAt(gx, gy);
    // 비쳐 보이는(앞을 가리는) 건물은 누를 수 없다: 그 너머의 땅을 누른 것
    { const vv = kb !== null ? this.bViews.get(kb) : undefined; if (vv && (vv.cut && vv.cut.a > 0.5 ? vv.cut.parts.some((s) => s.alpha < 0.9) : vv.parts.some((s) => s.alpha < 1))) kb = null; } // 115차: 걷어낸 건물은 1층 그림이 비칠 때만
    if (kb !== null && this.zone.buildings[kb].cat === 'shipctr' && this.heavenStair && !this.zone.heavenGen) { // 52차: 우주센터 — 문 앞으로 가면 환생 로비로 · 90차: 천국 1층은 들어가는 관제실
      const st = this.heavenStair, b = this.zone.buildings[kb];
      this.cancelActs(); this.hooks.place(this.nameOf(b) ?? L.cloudStair, L.cloudStairSub);
      if (Math.hypot(st.i + 0.5 - this.player.x, st.j + 0.5 - this.player.y) < 1.6) { this.hooks.heavenAct('terrace'); return; }
      if (this.walkTo(st.i, st.j)) { this.stairWant = true; this.rippleAt(st.i, st.j); return; }
    }
    if (kb !== null && this.zone.buildings[kb].hk === 'chaingiant') { this.hooks.say(L.giantName, L.giantLook); return; } // 59차 7층 바다 끝의 거인
    if (kb !== null) {
      // 61차: 건물을 눌러도 기본은 그 쪽으로 곧게 걷기 — 입구(문 둘레)를 누른 때만 문 앞까지 간다
      const b = this.zone.buildings[kb];
      const { wx, wy } = this.toWorld(gx, gy);
      const isShop = b.cat === 'ujusae';
      const loan = b.cat === 'loan';
      if (isShop) this.hooks.place(t().shopLabel, '');
      else if (interactive(b) || loan) { const n = this.nameOf(b); if (n) this.hooks.place(n, this.subOf(b)); }
      const door = isShop ? [this.zone.door.i, this.zone.door.j] as [number, number] : interactive(b) || loan ? this.frontCached(kb) : null;
      if (door && this.nearDoor(door, wx, wy)) {
        this.cancelActs();
        if (this.walkTo(door[0], door[1])) { this.rippleAt(door[0], door[1]); return; }
      }
    }
    // 52차: 하늘의 탑을 누르면 섬 가장자리의 현관으로
    if (this.palaceBgAt(gx, gy)) { // 61차: 이름만 띄우고, 걷기는 누른 쪽으로 곧게
      const hm = heavenMeta(), k = hm?.palace;
      if (k !== undefined) { const b = this.zone.buildings[k]; const n = this.nameOf(b); if (n) this.hooks.place(n, this.subOf(b)); }
    }
    // 5) 땅 (지나가는 길의 사람·건물은 신경 쓰지 않는다) — 24차: 활이면 표적을 쥔 채 무빙샷
    this.groundMove(gx, gy);
  }

  /** 화면 좌표의 땅으로 걸어간다 (못 가는 칸이면 가장 가까운 갈 수 있는 칸) */
  /**
   * 19차 켈베로스: 지옥 로비에서 사 온 호출로 부르는 지옥견. 10분 동안 곁을 따라다니며
   * 나를 노리는 자와 내가 싸우는 상대를 문다 (미납귀보다 훨씬 큰 몸, 붉은 기운)
   */
  private kerb: { h: Hound; t: number; bite: number; aim: Walker | null; glow: Graphics } | null = null;
  get kerberosLeft() {
    return this.kerb ? Math.max(0, this.kerb.t) : 0;
  }
  summonKerberos(seconds: number) {
    if (this.kerb || this.realm !== 'real' || this.zone.interior) return false;
    const p = this.player;
    const h = new Hound(p.x - 1.4, p.y + 0.8);
    h.view.scale.set(1.75);
    const glow = new Graphics().ellipse(0, -18, 30, 20).fill({ color: 0xff3a1a, alpha: 0.16 });
    h.view.addChildAt(glow, 0);
    this.objects.addChild(h.view);
    this.kerb = { h, t: seconds, bite: 0, aim: null, glow };
    this.bubble(p, t().kerberosCome);
    sfx.thud(this.spotOf(p));
    return true;
  }
  private updateKerberos(dt: number) {
    const k = this.kerb!;
    const p = this.player;
    k.t -= dt;
    k.bite -= dt;
    if (k.t <= 0 || this.dead) {
      k.h.view.alpha -= dt * 1.5;
      if (k.h.view.alpha <= 0) { k.h.destroy(); this.kerb = null; this.hooks.notice(t().kerberosGone); }
      return;
    }
    // 노릴 상대: 나를 노리는 자 · 내가 싸우는 상대 (가까운 순)
    if (!k.aim || k.aim.down > 0 || k.aim.sprite.destroyed || Math.hypot(k.aim.x - p.x, k.aim.y - p.y) > 9) {
      k.aim = null;
      let bd = 8;
      for (const w of this.walkers) {
        if (w.isPlayer || w.down > 0 || w.kind === 'remote') continue;
        if (w.target !== p && p.target !== w) continue;
        const d = Math.hypot(w.x - k.h.x, w.y - k.h.y);
        if (d < bd) { bd = d; k.aim = w; }
      }
    }
    const goal = k.aim ? { x: k.aim.x, y: k.aim.y } : { x: p.x - 1.2, y: p.y + 0.7 };
    const dx = goal.x - k.h.x, dy = goal.y - k.h.y, d = Math.hypot(dx, dy);
    const reach = k.aim ? 0.9 : 1.1;
    const moving = d > reach;
    if (moving) {
      const sp = (k.aim ? 5.2 : d > 4 ? 6 : 3.4) * dt;
      const nx = k.h.x + (dx / d) * Math.min(sp, d - reach), ny = k.h.y + (dy / d) * Math.min(sp, d - reach);
      if (walkable(this.zone, Math.floor(nx), Math.floor(ny)) || d > 6) { k.h.x = nx; k.h.y = ny; }
      else if (d > 3) { k.h.x = nx; k.h.y = ny; } // 막혀도 짐승은 뛰어넘는다
    }
    if (d > 14) { k.h.x = p.x - 1.2; k.h.y = p.y + 0.7; } // 너무 떨어지면 곁으로
    const [sx, sy] = iso(k.h.x, k.h.y);
    k.h.pose(dt, moving, dx - dy);
    k.h.view.position.set(Math.round(sx), Math.round(sy));
    k.h.view.zIndex = k.h.x + k.h.y;
    k.glow.alpha = 0.7 + Math.sin(this.time * 4) * 0.3;
    // 물기: 0.85초마다, 세 머리가 번갈아
    if (k.aim && d <= reach + 0.15 && k.bite <= 0) {
      k.bite = 0.85;
      this.petBite(k.aim, 45 + Math.floor(Math.random() * 40));
    }
  }
  /** 지옥견이 문다: 맞는 쪽 반응은 내가 친 것과 같다 (쓰러뜨리면 내 공) */
  private petBite(to: Walker, dmg: number) {
    if (to.down > 0) return;
    sfx.impact('blade', this.spotOf(to), false, this.bodyOf(to), (to.voice ??= 0.85 + Math.random() * 0.3), to.size ?? 1);
    to.flashT = 0.07;
    to.hp -= dmg;
    to.hurtT = 0.18;
    if (!to.act || to.act.anim === 'hit') { to.act = { anim: 'hit', t: 0 }; to.pend = null; }
    to.barT = 5;
    const [bx, by] = iso(to.x, to.y);
    for (let n = 0; n < 6; n++) { const a = Math.random() * Math.PI * 2, v = 50 * (0.5 + Math.random()); this.sparks.push({ x: bx, y: by - 22, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.7 - 20, t: 0.18, col: 0xff6a3a }); }
    if (!to.target && to.kind !== 'passer') to.target = this.player;
    if (to.kind === 'passer' && to.brave && this.realm === 'real') this.standUp(to, this.player);
    else if (to.kind === 'passer') { to.flee = 7; to.path = []; }
    if (to.hp <= 0) this.knockDown(to, this.player);
  }
  /** 20차: 훔치다 걸렸다 — 대식자 하나가 나를 잡으러 온다 (방 안이면 문으로 들어온다) */
  sendEater() {
    if (this.realm === 'heaven' || this.realm === 'ghost') return;
    if (this.hooks.trait?.() === 'devil') { this.criminalT = Math.max(this.criminalT, 120); return; } // 122차 악마: 대식자는 오지 않는다
    this.criminalT = Math.max(this.criminalT, 120); // 도둑 표시: 대식자는 표시가 남아 있는 동안 쫓는다
    if (this.zone.interior) { if (!this.chaserDue) this.chaserDue = { t: 1.6, monster: false, hp: 700 }; return; }
    this.spawnSuturer();
  }
  /** 21차: 미스 황이 알려 준 곳 — 건물 위에 금빛 표시 (다다르거나 5분이 지나면 사라진다) */
  private guide: { at: [number, number]; lift: number; front: [number, number] | null; spr: Text; t: number; arrow: Graphics } | null = null;
  /** 33차: 가장 가까운 은행으로 길 안내 (없으면 false) */
  guideBank(): boolean {
    if (this.realm !== 'real' || this.zone.interior) return false;
    const p = this.player;
    let best = -1, bd = 1e9;
    this.zone.buildings.forEach((b, k) => { if (roomKindOf(b) !== 'bank') return; const d = Math.hypot(b.i0 + b.w / 2 - p.x, b.j0 + b.d / 2 - p.y); if (d < bd) { bd = d; best = k; } });
    if (best < 0) return false;
    this.setGuide(best);
    return true;
  }
  // ───────── 38차 상점 알림 화살표 (33차 은행 지붕 간판을 대신한다) ─────────
  // 가게 문 가까이(6칸) 오면 그 문 위에 이름과 아래 화살표가 잠깐(3초 남짓) 떴다 사라진다. 멀리(10칸) 갔다 다시 오면 또.
  // 문 앞에 서서 출입 아이콘이 뜨면 그 가게의 화살표는 감춘다 (같은 것을 두 번 보이지 않게). 영혼 설정에서 끈다
  private shopPing = (() => { try { return localStorage.getItem('heavensmanual.shopping') !== '0'; } catch { return true; } })();
  setShopPing(v: boolean) { this.shopPing = v; if (!v) { for (const pg of this.pings.values()) pg.o.destroy({ children: true }); this.pings.clear(); } }
  private pings = new Map<number, { o: Container; t: number; y: number; x: number }>();
  private pingSeen = new Map<number, number>();
  private pingScanT = 0;
  private pingDoor(k: number): [number, number] | null {
    if (k === -1) return [this.zone.door.i + 0.5, this.zone.door.j];
    const b = this.zone.buildings[k];
    const f = this.frontCached(k);
    if (!b || !f) return null;
    return b.sign === 'right' ? [b.i0 + b.w, f[1] + 0.5] : [f[0] + 0.5, b.j0 + b.d];
  }
  private pingable(k: number) {
    const b = this.zone.buildings[k];
    if (!b) return false;
    const hellDoor = b.cat === 'loan' || b.cat === 'hbank' || b.cat === 'atone' || b.cat === 'rebirth';
    return hellDoor || !(this.zone.hell || b.cat === 'ujusae' || !interactive(b) || (!canEnter(b) && !storeOf(b) && !canWork(b) && !hasBank(b)));
  }
  private makePing(k: number, at: [number, number]) {
    const L = t();
    const b = k >= 0 ? this.zone.buildings[k] : null;
    const bank = !!b && (roomKindOf(b) === 'bank' || hasBank(b));
    let name = k === -1 ? (this.zone.hell ? L.hellShop : this.realm === 'heaven' ? L.ywShopName : L.shopLabel) : bank && bankName(b!, lang()) ? bankName(b!, lang()) : this.nameOf(b!); // 46차: 은행이 든 건물은 은행 이름으로
    if (!name) return;
    if (name.length > 22) name = name.slice(0, 21) + '…'; // 107차 16 → 22 (영어 이름이 'Convenience sto…'처럼 잘리던 것)
    const o = new Container();
    o.eventMode = 'none'; o.label = 'px';
    const tx = new Text({ text: name, resolution: this.pxScale().dz, style: { fontFamily: 'system-ui, sans-serif', fontSize: 10, fontWeight: '800', fill: bank ? '#ffe9a8' : '#fff3d0' } });
    const w = Math.ceil(tx.width) + 14 + 15; // 46차: 왼쪽에 업종 그림
    tx.position.set(Math.round(7 - tx.width / 2), -Math.round(tx.height / 2)); // 101차: 가운데 맞춤도 정수 자리에
    const g = new Graphics();
    g.roundRect(-w / 2, -9, w, 18, 5).fill({ color: bank ? 0x14233a : 0x18120c, alpha: 0.92 }).stroke({ color: bank ? 0xf2d27a : 0xe0b437, width: 1.5 });
    g.poly([-5, 9, 5, 9, 0, 16]).fill({ color: bank ? 0xf2d27a : 0xe0b437 });
    g.poly([-3, 18, 3, 18, 0, 22]).fill({ color: bank ? 0xf2d27a : 0xe0b437, alpha: 0.7 });
    const ic = new Graphics();
    pingIcon(ic, k === -1 ? (this.zone.hell ? 'phoenix' : 'bird') : bank ? 'bank' : pingKind(b!)); // 48차: 우주새(본디 동물 가게) = 새 · 지옥 유황새 = 불사조
    ic.position.set(-w / 2 + 10, 0);
    o.addChild(g, ic, tx);
    const [x, y0] = iso(at[0], at[1]);
    const y = y0 - 66;
    o.position.set(Math.round(x), y);
    o.zIndex = 9e5 - 1;
    o.alpha = 0;
    this.objects.addChild(o);
    this.pings.set(k, { o, t: 0, y, x });
    this.pxSnap(o, x, y);
  }
  private updatePings(dt: number, p: Walker) {
    const LIFE = 3.4;
    for (const [k, pg] of this.pings) {
      pg.t += dt;
      const a = pg.t < 0.25 ? pg.t / 0.25 : pg.t > LIFE - 0.6 ? Math.max(0, (LIFE - pg.t) / 0.6) : 1;
      pg.o.alpha = a;
      pg.o.visible = a > 0 && this.doorFor !== k;
      this.pxSnap(pg.o, pg.x, pg.y + Math.sin(this.time * 4 + k) * 1.5 - (1 - Math.min(1, pg.t / 0.25)) * 6); // 101차: 출렁여도 화면 화소에 맞춰 선다 (반 화소에 걸려 흐려지던 것)
      if (pg.t > LIFE) { pg.o.destroy({ children: true }); this.pings.delete(k); }
    }
    if (!this.shopPing || this.dead || this.zone.interior || this.realm === 'ghost') return;
    this.pingScanT -= dt;
    if (this.pingScanT > 0) return;
    this.pingScanT = 0.3;
    const cands = [...this.bViews.keys()].filter((k) => k >= 0 && this.pingable(k));
    if (this.zone.shop !== false) cands.push(-1);
    for (const k of cands) {
      const dp = this.pingDoor(k);
      if (!dp) continue;
      const d = Math.hypot(dp[0] - p.x, dp[1] - p.y);
      const last = this.pingSeen.get(k);
      if (d > 10) { if (last !== undefined && this.time - last > 20) this.pingSeen.delete(k); continue; }
      if (d > 6.5 || last !== undefined || this.pings.has(k)) continue;
      this.pingSeen.set(k, this.time);
      this.makePing(k, dp);
    }
  }
  /** 48차: 도와준 행인이 알려 주는 가게 — 은행 · 철물점 · 약국 · 백화점 · 골동품·전당포 (이 구역, 너무 가깝지도 멀지도 않은 곳) */
  private passerTip(w: Walker): boolean {
    const p = this.player;
    const cands: { k: number; d: number }[] = [];
    this.zone.buildings.forEach((b, k) => {
      const rk = roomKindOf(b);
      const ok = hasBank(b) || rk === 'bank' || rk === 'hardware' || rk === 'pharmacy' || rk === 'dept' || (rk === 'shop' && ['antiques', 'pawnbroker', 'second_hand'].includes(bKindOf(b)));
      if (!ok || !canEnter(b)) return;
      const d = Math.hypot(b.i0 + b.w / 2 - p.x, b.j0 + b.d / 2 - p.y);
      if (d > 8 && d < 80) cands.push({ k, d });
    });
    if (!cands.length) return false;
    const c = cands[Math.floor(Math.random() * cands.length)];
    const b = this.zone.buildings[c.k];
    const name = hasBank(b) && bankName(b, lang()) ? bankName(b, lang())! : this.nameOf(b);
    if (!name) return false;
    this.bubble(w, t().tipLines[Math.floor(Math.random() * t().tipLines.length)].replace('{name}', name));
    this.setGuide(c.k);
    this.hooks.passerGift('tip', name);
    return true;
  }
  setGuide(k: number) {
    const b = this.zone.buildings[k];
    if (!b) return;
    this.markGuide(this.nameOf(b), [b.i0 + b.w / 2, b.j0 + b.d / 2], b.h + 18, this.frontOf(b));
  }
  /** 53차: 택시 천사가 데려다준다 (같은 섬 안) */
  flyTo(i: number, j: number) { const at = this.nearestWalkable(i, j + 1) ?? [i, j]; this.cancelActs(); this.player.path = []; this.player.x = at[0] + 0.5; this.player.y = at[1] + 0.5; this.clearGuide(false); }
  /** 53차: 건물이 아닌 곳(쓰레기장 · 동물원 정문 · 광장)에 길 표시 */
  guideAt(label: string, i: number, j: number) { this.markGuide(label, [i + 0.5, j + 0.5], 70, [i, j]); }
  /** 69차: 건물 하나로 길 안내 (이름 · 문 앞) */
  guideToBuilding(k: number) { const b = this.zone.buildings[k]; if (b) this.markGuide(this.nameOf(b), [b.i0 + b.w / 2, b.j0 + b.d / 2], b.h + 18, this.frontOf(b)); }
  /** 21차: 황색날개가 알려 준 구름 계단 (루엔에게 가는 길). 계단이 없는 구역이면 false */
  guideStair(): boolean {
    if (this.zone.heavenGen) { // 90차: 환생은 지붕 빌딩 환생국에서 접수 → 승강기 (우주센터 계단은 닫혔다)
      const b = this.zone.buildings.find((x) => x.cat === 'palace');
      if (!b) return false;
      const f = buildingFront(this.zone, b);
      this.markGuide(t().rebRoute, [b.i0 + b.w / 2, b.j0 + b.d], b.h + 30, f ? [f[0], f[1]] : null);
      return true;
    }
    const st = this.heavenStair;
    if (!st || this.realm !== 'heaven') return false;
    this.markGuide(t().cloudStair, [st.i + 0.5, st.j + 0.5], 120, [st.i, st.j]);
    return true;
  }
  private markGuide(label: string, at: [number, number], lift: number, front: [number, number] | null) {
    this.clearGuide(false);
    const tx = new Text({ text: `▼ ${label}`, style: { fontFamily: 'system-ui, sans-serif', fontSize: 15, fontWeight: '800', fill: '#ffe08a', stroke: { color: '#1a120a', width: 4, join: 'round' } } });
    tx.anchor.set(0.5, 1);
    tx.zIndex = 1e7;
    this.objects.addChild(tx);
    // 30차 길 안내 화살표: 내 발밑을 도는 금빛 화살이 가야 할 쪽을 가리킨다 (다다르거나 끄면 사라진다)
    const ar = new Graphics();
    ar.poly([14, 0, -6, -9, -2, 0, -6, 9]).fill({ color: 0xffd45a }).stroke({ color: 0x1a120a, width: 2, alpha: 0.85 });
    ar.zIndex = 1e7;
    this.objects.addChild(ar);
    this.guide = { at, lift, front, spr: tx, t: Infinity, arrow: ar };
    this.hooks.nav(label);
  }
  /** 30차: 길 안내 끄기 (화면 칩의 ✕) */
  clearGuide(tell = true) {
    if (!this.guide) return;
    this.guide.spr.destroy();
    this.guide.arrow.destroy();
    this.guide = null;
    if (tell) this.hooks.nav(null);
  }
  private updateGuide(dt: number) {
    const g = this.guide!;
    g.t -= dt;
    const [x, y] = iso(g.at[0], g.at[1]);
    g.spr.position.set(Math.round(x), Math.round(y - g.lift + Math.sin(this.time * 3) * 4));
    const [px, py] = iso(this.player.x, this.player.y);
    const tx = g.front ? iso(g.front[0] + 0.5, g.front[1] + 0.5) : [x, y];
    const ang = Math.atan2(tx[1] - (py - 18), tx[0] - px);
    const r = 34 + Math.sin(this.time * 5) * 3;
    g.arrow.position.set(Math.round(px + Math.cos(ang) * r), Math.round(py - 18 + Math.sin(ang) * r * 0.75));
    g.arrow.rotation = ang;
    g.arrow.visible = !this.dead;
    const f = g.front;
    if (g.t <= 0 || (f && Math.hypot(f[0] + 0.5 - this.player.x, f[1] + 0.5 - this.player.y) < 2)) this.clearGuide();
  }
  /** 21차: 넘치는 체력 (마사지) — 맞으면 이것부터 깎이고, 10분에 걸쳐 천천히 빠진다 */
  private overHp = 0;
  private overMax = 0;
  /** 118차 비즈니스석 덤 체력 (구역을 옮겨도 main이 들고 있다) — 맞거나 일하면 넘치는 체력 다음으로 이것부터 닳는다 */
  private buffHp = 0;
  private buffReady = false;
  private buffSentT = 0;
  setBuffHp(n: number) { this.buffHp = Math.max(0, n); this.buffReady = true; this.hooks.buff?.(this.buffHp); }
  get buffLeft() { return this.buffHp; }
  addOverHp(n: number) {
    this.overHp = Math.max(this.overHp, n);
    this.overMax = this.overHp;
    this.hooks.over(this.overHp);
  }
  /** 19차: 자동 반격 (영혼 설정) */
  private autoCounter = true;
  setAutoCounter(v: boolean) {
    this.autoCounter = v;
  }
  /** 19차: 구역 끝 너머를 눌렀다 → 끝 칸까지 걸어가면 이웃 구역으로 */
  private edgeWant: 'w' | 'e' | null = null;
  private moveToScreen(gx: number, gy: number, fx = true) {
    const { wx, wy } = this.toWorld(gx, gy);
    let x = (wx / (TW / 2) + wy / (TH / 2)) / 2, y = (wy / (TH / 2) - wx / (TW / 2)) / 2;
    const e = this.zone.edges;
    this.edgeWant = null;
    if (e && !this.zone.interior && (x < e.i0 || x >= e.i1)) {
      this.edgeWant = x < e.i0 ? 'w' : 'e';
      x = x < e.i0 ? e.i0 + 0.5 : e.i1 - 0.5;
      // 끝 칸에서 누른 높이에 가장 가까운 걸을 수 있는 칸 (대로·보도)
      const col = Math.floor(x), row = Math.max(e.j0, Math.min(e.j1 - 1, Math.floor(y)));
      for (let r = 0; r < 40; r++) { if (walkable(this.zone, col, row - r)) { y = row - r + 0.5; break; } if (walkable(this.zone, col, row + r)) { y = row + r + 0.5; break; } }
    }
    const hd = this.zone.hell?.deep, ti0 = Math.floor(x), tj0 = Math.floor(y);
    if (this.zone.hell && !this.zone.interior && this.prisonTap(ti0, tj0, hd)) return; // 59차 7층 감옥문 · 검은 바다
    const water = !!hd && !this.zone.interior && ti0 >= 0 && tj0 >= 0 && ti0 < this.zone.W && tj0 < this.zone.H && !!hd[tj0 * this.zone.W + ti0];
    if (water || this.edgeWant) { // 50차: 지옥의 물은 누른 그 칸으로 · 지도 끝(다음 구역)은 그 끝 칸으로
      const to = water ? [ti0, tj0] as [number, number] : this.nearestWalkable(ti0, tj0);
      if (to && this.walkTo(to[0], to[1]) && fx) this.rippleAt(to[0], to[1]);
      return;
    }
    // 61차 클릭 이동 공식: 누른 쪽으로 곧게 (작은 것은 살짝 돌고, 건물 · 벽 앞에서는 멈춘다 — 뒤로 크게 돌아 엉뚱한 쪽으로 가지 않는다)
    const p = this.player, from: [number, number] = p.path.length ? p.path[0] : [Math.floor(p.x), Math.floor(p.y)];
    const path = pathStraight(this.zone, from[0], from[1], x, y);
    if (!path) return;
    p.path = p.path.length ? [p.path[0], ...path] : path;
    const last = path[path.length - 1];
    if (fx) this.rippleAt(last[0], last[1]);
  }

  // ───────────────────────── 59차 7층 사슬의 감옥해 ─────────────────────────
  private gateWant: NonNullable<HellInfo['gates']>[number] | null = null;
  private asking = false;
  /** 감옥문 · 검은 바다를 눌렀다: 문이면 그 앞까지 가서 열쇠를 쓸지 묻고, 바다면 몸을 던질지 묻는다 */
  private prisonTap(i: number, j: number, hd?: Uint8Array): boolean {
    const h = this.zone.hell!;
    if (this.asking) return true;
    const g = h.gates?.find((q) => Math.abs(q.i - i) + Math.abs(q.j - j) <= 2 && (q.o === 1 ? Math.abs(q.i - i) <= 0 || Math.abs(q.j - j) <= 1 : Math.abs(q.j - j) <= 0 || Math.abs(q.i - i) <= 1));
    if (g) {
      const p = this.player, near = this.gateSide(g);
      if (Math.hypot(near[0] + 0.5 - p.x, near[1] + 0.5 - p.y) < 1.5) { void this.useGate(g); return true; }
      this.cancelActs();
      if (this.walkTo(near[0], near[1])) { this.gateWant = g; this.rippleAt(near[0], near[1]); }
      return true;
    }
    // 61차 후속: 몸을 던질지는 검은 바다 한가운데(물가에서 세 칸 넘게)를 눌렀을 때만 묻는다 — 가장자리를 누르면 그냥 그쪽으로 걷는다
    const W0 = this.zone.W, H0 = this.zone.H;
    const deep = (ci: number, cj: number) => { for (let dj = -3; dj <= 3; dj++) for (let di = -3; di <= 3; di++) { const a = ci + di, b = cj + dj; if (a < 0 || b < 0 || a >= W0 || b >= H0) continue; if (!hd![b * W0 + a]) return false; } return true; };
    if (floorDef(h.floor).theme === 'prison' && hd && i >= 0 && j >= 0 && i < W0 && j < H0 && hd[j * W0 + i] && deep(i, j)) {
      this.asking = true;
      this.cancelActs();
      void this.hooks.seaAsk().then((ok) => {
        this.asking = false;
        if (!ok || this.dead) return;
        if (this.walkTo(i, j)) this.rippleAt(i, j);
      });
      return true;
    }
    return false;
  }
  /** 감옥문의 내 쪽 선 자리 */
  private gateSide(g: NonNullable<HellInfo['gates']>[number]): [number, number] {
    const p = this.player;
    return Math.hypot(g.a[0] - p.x, g.a[1] - p.y) <= Math.hypot(g.b[0] - p.x, g.b[1] - p.y) ? g.a : g.b;
  }
  private async useGate(g: NonNullable<HellInfo['gates']>[number]) {
    if (this.asking) return;
    this.asking = true; this.gateWant = null;
    const p = this.player;
    p.path = []; p.dir = dirFromTile(g.i + 0.5 - p.x, g.j + 0.5 - p.y, p.dir);
    const ok = await this.hooks.gateAsk();
    this.asking = false;
    if (!ok || this.dead) return;
    const near = this.gateSide(g), far = near === g.a ? g.b : g.a;
    sfx.thud(this.spotOf(p));
    p.x = far[0] + 0.5; p.y = far[1] + 0.5; p.path = []; p.target = null;
    this.shakeT = Math.max(this.shakeT, 0.18); this.shakeA = Math.max(this.shakeA, 2.5);
    this.dir2(p, far[0] - g.i, far[1] - g.j);
  }
  private dir2(w: Walker, dx: number, dy: number) { w.dir = dirFromTile(dx, dy, w.dir); }

  private nearestWalkable(i: number, j: number): [number, number] | null {
    if (walkable(this.zone, i, j)) return [i, j];
    for (let r = 1; r <= 5; r++) {
      let best: [number, number] | null = null, bd = 1e9;
      for (let a = -r; a <= r; a++)
        for (let c = -r; c <= r; c++) {
          if (Math.max(Math.abs(a), Math.abs(c)) !== r || !walkable(this.zone, i + a, j + c)) continue;
          const d = a * a + c * c;
          if (d < bd) { bd = d; best = [i + a, j + c]; }
        }
      if (best) return best;
    }
    return null;
  }

  /** 61차: 누른 자리가 그 건물 입구 둘레인가 — 문 앞 칸의 화면 자리에서 좌우 40 · 위로 문 높이(80) · 아래로 반 칸 */
  private nearDoor(door: [number, number], wx: number, wy: number) {
    const [dx, dy] = iso(door[0] + 0.5, door[1] + 0.5);
    return Math.abs(wx - dx) < 40 && wy > dy - 84 && wy < dy + 14;
  }
  /** 건물 앞쪽(화면에 보이는 두 면) 밑동의 보도 중 손가락 가로 위치에 가장 가까운 칸 */
  private baseSpot(b: Building, wx: number): [number, number] | null {
    const i1 = b.i0 + b.w, j1 = b.j0 + b.d;
    let best: [number, number] | null = null, bd = 1e9;
    const test = (i: number, j: number) => {
      if (!walkable(this.zone, i, j)) return;
      const [sx] = iso(i + 0.5, j + 0.5);
      const d = Math.abs(sx - wx);
      if (d < bd) { bd = d; best = [i, j]; }
    };
    for (let i = b.i0 - 1; i <= i1; i++) test(i, j1);
    for (let j = b.j0 - 1; j < j1; j++) test(i1, j);
    return best;
  }

  private frontCached(k: number) {
    if (!this.fronts.has(k)) this.fronts.set(k, this.frontOf(this.zone.buildings[k]));
    return this.fronts.get(k)!;
  }

  /** 문 앞에서 아이콘을 눌렀을 때: 우주새는 들어가기, 가게는 사기·일하기 (하나뿐이면 바로) */
  private interact(k: number) {
    const L = t();
    if (this.realm === 'ghost' && k !== -1) return;
    // 천국: 우주새는 비어 있고(황색날개는 거리에), 다른 건물에는 들어가지 않는다
    if (this.realm === 'heaven') {
      if (k === -1 && this.zone.interior) { this.cancelActs(); this.walkTo(this.zone.interior.exit.i, this.zone.interior.exit.j); return; }
      if (k === -4) { this.cancelActs(); this.hooks.heavenAct('terrace'); return; } // 구름 계단 → 환생의 테라스
      if (k === -1 || this.zone.buildings[k]?.cat === 'ujusae') { this.hooks.heavenAct('shop'); return; }
      const hb = this.zone.buildings[k];
      // 37차: 천국 1층(구름섬)의 가게·은행·호텔·오락실은 현실처럼 들어간다 (일자리는 없다 — 천국엔 돈이 모자랄 일이 없으니)
      if (hb && (hb as { att?: string }).att === 'ferris' && this.accMode && this.accMode !== 'alone' && this.walkers.some((x) => x.tail?.kind === 'accubus' && x.down <= 0 && Math.hypot(x.x - this.player.x, x.y - this.player.y) < 6)) { this.hooks.ferrisDate?.(this.accMode); return; } // 54차: 아큐버스와 함께라면 대관람차를 탄다 (혼자서는 보기만)
      if (hb && (hb as { att?: string }).att && hb.cat === 'attraction') { const n = this.nameOf(hb); if (n) this.hooks.place(n, this.subOf(hb)); return; } // 53차: 놀이기구는 타지 않는다 — 보고 감상하는 것 (이름만)
      if (hb && this.zone.heavenGen) { if (canEnter(hb)) this.goEnter(k); return; }
      if (hb && ['food', 'cafe', 'mart'].includes(roomKindOf(hb))) this.hooks.heavenFood(this.nameOf(hb)); // 21차: 천국의 가게는 모두 열려 있다
      return;
    }
    if (k === -2) { this.hooks.hellAct('up'); return; }
    if (k === -3) { this.hooks.hellAct('down'); return; }
    if (k === -1 && this.zone.interior) { this.cancelActs(); this.walkTo(this.zone.interior.exit.i, this.zone.interior.exit.j); return; }
    if (k === -1) {
      this.cancelActs();
      this.walkTo(this.zone.door.i, this.zone.door.j);
      this.wantShop = true;
      return;
    }
    const b = this.zone.buildings[k];
    if (this.crusade && b.cat !== 'hbank') { this.hooks.notice(t().crusadeNoTalk); return; } // 61차 후속: 정벌 중엔 은행과 유황새(황혼)만
    if (b.cat === 'loan' || b.cat === 'hbank' || b.cat === 'atone') { this.goEnter(k); return; } // 지옥 마을: 베스크 대부소 · 지옥 은행 · 속죄의 회당
    if (b.cat === 'rebirth') { this.cancelActs(); this.hooks.hellAct('up'); return; } // 1층 골목 끝: 지옥 로비 (통행·손들 장면은 main)
    if (b.cat === 'upgate') { this.cancelActs(); this.hooks.hellAct('up'); return; } // 93차: 위층으로 가는 거대한 문 (열렸으면 오르고, 닫혔으면 문지기가 막는다)
    if (b.cat === 'staffdoor') { if (this.invisible) { this.cancelActs(); this.hooks.hellAct('down'); return; } const g = this.walkers.find((w) => w.staffGuard && w.down <= 0); if (g) this.approach(g, 'talk'); return; } // 93차: 직원 전용 문 — 앞의 경비병에게 (94차 후속: 관리자 투명은 바로 지나간다)
    const opts: { label: string; act: () => void }[] = [];
    if (canEnter(b) && this.realm === 'real') opts.push({ label: L.goInside, act: () => this.goEnter(k) });
    else {
      const store = storeOf(b);
      if (store) opts.push({ label: L.enter, act: () => this.goStore(k, store) });
      if (hasBank(b)) opts.push({ label: L.bankGo, act: () => this.goStore(k, 'bank') });
    }
    // 116차 일자리: 내 일터면 출근 · 퇴사, 아니면 이 시각에 붙은 구인 공고 (공고는 현실 한 시간마다 바뀐다)
    if (this.realm === 'real' && canWork(b)) {
      const jo = this.hooks.jobOpt?.(k);
      if (jo?.mine) { opts.push({ label: L.jobWorkOpt.replace('{w}', moneyText(jo.mine.wage)), act: () => this.goWork(k) }); opts.push({ label: L.jobQuitOpt, act: () => this.hooks.jobQuit?.() }); }
      else if (jo?.post) { const po = jo.post; opts.push({ label: L.jobPostOpt.replace('{lo}', moneyText(po.lo)).replace('{hi}', moneyText(po.hi)), act: () => this.hooks.jobPost?.(k) }); }
    }
    if (opts.length === 1) { opts[0].act(); return; }
    if (!opts.length) return;
    opts.push({ label: L.act.close, act: () => undefined });
    this.hooks.menu(this.nameOf(b), buildingSub(b, lang()), opts, this.doorAt.x * this.zoom + this.camera.x, (this.doorAt.y - 14) * this.zoom + this.camera.y);
  }

  private rippleAt(i: number, j: number) {
    const [x, y] = iso(i + 0.5, j + 0.5);
    this.ripple = { x, y, t: 0 };
  }

  private cancelActs() {
    this.hooks.away();
    this.player.target = null;
    this.kite = false;
    this.pending = null;
    this.stairWant = false;
    this.gateWant = null;
    this.wantShop = false;
    this.storeWant = null;
    this.edgeWant = null;
    this.stopWork();
  }

  private walkTo(i: number, j: number) {
    const p = this.player;
    const from: [number, number] = p.path.length ? p.path[0] : [Math.floor(p.x), Math.floor(p.y)];
    let path: [number, number][] | null = null;
    const h = this.zone.hell, ZW = this.zone.W;
    if (h && !this.zone.interior) {
      // 50차: 물을 누르면 물로 걸어 들어간다 (물속에서는 물을 지나 뭍으로) · 위험한 길은 돌아갈 수 있으면 돌아간다
      const deep = (a: number, b: number) => a >= 0 && b >= 0 && a < ZW && b < this.zone.H && !!h.deep?.[b * ZW + a];
      const haz = (a: number, b: number) => !!h.hazard?.[b * ZW + a];
      if (deep(i, j) || deep(from[0], from[1])) path = findPath(this.zone, from[0], from[1], i, j, (a, b) => walkable(this.zone, a, b) || deep(a, b));
      else if (!haz(i, j) && !haz(from[0], from[1])) path = findPath(this.zone, from[0], from[1], i, j, (a, b) => walkable(this.zone, a, b) && !haz(a, b));
    }
    path ??= findPath(this.zone, from[0], from[1], i, j) ?? findPath(this.zone, from[0], from[1], i, j, undefined, 44); // 61차: 크게 돌아가야 하는 곳은 더 넓게
    if (!path) return false;
    p.path = p.path.length ? [p.path[0], ...path] : path;
    return true;
  }

  /** 사람에게 다가가 말을 걸거나 살펴본다 */
  private approach(w: Walker, kind: 'talk' | 'look' | 'pick') {
    this.cancelActs();
    this.pending = { kind, w };
    if (kind === 'look') { this.finishPending(); return; }
    const [bi, bj] = this.besideTile(w); // 80차: 사람 칸이 아니라 그 옆 칸으로 (몸에 겹쳐 서던 것)
    if (!this.walkTo(bi, bj)) this.walkTo(Math.floor(w.x), Math.floor(w.y));
    this.rippleAt(bi, bj);
  }

  private finishPending() {
    const pd = this.pending;
    if (!pd) return;
    this.pending = null;
    const L = t();
    const w = pd.w;
    if (pd.kind === 'pick') { this.doPick(w); return; } // 122차 소매치기
    if (w.kwonsa) { w.dir = dirFromTile(this.player.x - w.x, this.player.y - w.y, w.dir); w.path = []; w.wait = 4; const LK = t(); this.hooks.say(LK.kwonsaName, pd.kind === 'look' ? LK.kwonsaLook : this.lineOf(w, LK.kwonsaTalk), 'kwonsa'); return; }
    if (w.hkRole) { // 113차 홍콩 거리 사람
      if (!w.still) w.dir = dirFromTile(this.player.x - w.x, this.player.y - w.y, w.dir);
      if (pd.kind === 'look') { this.hooks.say(this.npcName(w), (t().hkLook as Record<string, string>)[w.hkRole] ?? ''); return; }
      this.hooks.hk?.(w.hkRole, this.npcName(w));
      return;
    } // 103차 한 권사 (초상화와 함께)
    // 61차 후속: 정벌 중엔 대부분과 말을 나눌 수 없다 (노을 · 지옥 은행 창구만 — 황혼은 유황새 문으로)
    if (this.crusade && pd.kind === 'talk' && !w.noeulAlly && !(w.kind === 'clerk' && this.zone.interior?.kind === 'hbank')) { this.hooks.notice(L.crusadeNoTalk); return; }
    if (pd.kind === 'look') { const s0 = this.lookLine(w); if (s0) { this.hooks.say(this.npcName(w), s0); return; } } // 53차: 살펴보기는 인물 · 하는 일마다 제 문장
    if (w.pawn) { this.hooks.hellAct('pawn'); return; } // 123차 반납 창구
    if (w.kind === 'pashar') { this.hooks.hellAct('pashar'); return; }
    if (w.kind === 'clerk') { this.hooks.clerk(); return; }
    // 천국: 환생관·황색날개는 큰 대화, 천사는 한마디
    if (w.kind === 'officer' && pd.kind === 'talk') { w.dir = dirFromTile(this.player.x - w.x, this.player.y - w.y, w.dir); this.hooks.heavenAct('officer'); return; }
    // 87차 택시 기사 (거리 승강장 · 공항 입구) · 공항 카운터 직원은 누구에게 말을 걸어도 행선지 목록
    if (w.cab && pd.kind === 'talk') { w.dir = dirFromTile(this.player.x - w.x, this.player.y - w.y, w.dir); this.hooks.cab?.(w.cab); return; }
    if (w.mut === 'aagent' && pd.kind === 'talk' && this.zone.interior?.kind === 'airport') { w.dir = dirFromTile(this.player.x - w.x, this.player.y - w.y, w.dir); this.hooks.clerk(); return; }
    if (this.realm === 'heaven' && pd.kind === 'talk') {
      const face = () => { w.dir = dirFromTile(this.player.x - w.x, this.player.y - w.y, w.dir); };
      if (w.kind === 'sleeper') { this.hooks.say(this.npcName(w), L.sleeperLines[Math.floor(Math.random() * L.sleeperLines.length)]); return; }
      if (w.taxi) { face(); if (w.taxiStop !== undefined) this.hooks.heavenTaxi(w.taxiStop); else this.hooks.heavenAct('taxi'); return; } // 53차: 천국 안 정류장 택시
      if (w.preach !== undefined) { face(); this.hooks.heavenAct('ceremony'); return; }
      if (w.vend === 'heaven' || w.tail?.kind === 'chef') { face(); this.hooks.heavenFood(this.npcName(w), w.cart); return; }
      if (w.tail?.kind === 'accubus') { face(); w.tail.t = Math.max(w.tail.t, 20); this.hooks.accubus(this.npcName(w)); return; }
      if (w.tail) { face(); const lines = this.player.look?.sex === 'f' ? L.admireToF : L.admireToM; this.hooks.say(this.npcName(w), lines[Math.floor(Math.random() * lines.length)]); return; }
    }
    if (w.kind === 'caged' && pd.kind === 'talk' && this.hooks.hasHeavenFood()) { this.feedCaged(w); return; } // 80차: 메뉴가 없어져서 — 먹을 것이 있으면 말 걸기가 곧 먹이 주기
    if (w.kind === 'caged') { this.hooks.say(this.npcName(w), pd.kind === 'look' ? this.npcSub(w) : (w.cage?.kind === 'sinner' ? t().zooSinnerCalls : t().zooDemonCalls)[Math.floor(Math.random() * 4)]); return; }
    if (w.twin && pd.kind === 'talk') { for (const x of this.walkers) if (x.twin) { x.path = []; x.wait = 6; x.dir = dirFromTile(this.player.x - x.x, this.player.y - x.y, x.dir); } this.hooks.twinsTalk(); return; } // 46차 쌍둥이
    if (w.kind === 'noeul' && pd.kind === 'talk') { w.path = []; w.wait = 8; w.watchT = 40; w.dir = dirFromTile(this.player.x - w.x, this.player.y - w.y, w.dir); this.hooks.heavenAct('noeul'); return; }
    if (w.kind === 'yellowwing' && pd.kind === 'talk') { w.path = []; w.wait = 6; w.dir = dirFromTile(this.player.x - w.x, this.player.y - w.y, w.dir); this.hooks.heavenAct('yellowwing'); return; }
    if (w.kind === 'goat') { this.hooks.say(L.goatName, pd.kind === 'look' ? L.goatTag : L.goatTalk); return; }
    if (w.kind === 'dog') { this.hooks.say(L.dogName, pd.kind === 'look' ? L.dogLook : L.dogGrowl[0]); return; }
    if (w.kind === 'goatking') { w.path = []; w.dir = this.player.x - w.x - (this.player.y - w.y) >= 0 ? 'e' : 'w'; if (pd.kind === 'look') this.hooks.say(L.gkName, L.gkLook); else this.hooks.goatKing(); return; }
    if (w.kind === 'changer') { w.path = []; if (pd.kind === 'look') this.hooks.say(L.xchName, L.xchSub); else this.hooks.changer(); return; }
    if (w.kind === 'grete') { w.path = []; w.wait = Math.max(w.wait, 10); w.dir = dirFromTile(this.player.x - w.x, this.player.y - w.y, w.dir); if (pd.kind === 'look') this.hooks.say(L.greteName, L.greteLook); else this.hooks.grete(); return; } // 59차
    if (w.kind === 'clavis') { w.path = []; w.dir = dirFromTile(this.player.x - w.x, this.player.y - w.y, w.dir); if (pd.kind === 'look') this.hooks.say(L.clavisName, L.clavisLook); else this.hooks.clavis(); return; }
    if (w.kind === 'mollo' || w.kind === 'nameless' || w.kind === 'regal' || w.kind === 'starcounter') { w.path = []; w.dir = dirFromTile(this.player.x - w.x, this.player.y - w.y, w.dir); if (pd.kind === 'look') this.hooks.say(this.npcName(w), this.npcLook60(w)); else this.hooks.vendor(w.kind); return; } // 60차 3단계
    if (w.kind === 'luka' || w.kind === 'tempo' || w.kind === 'firefly') { w.path = []; w.wait = Math.max(w.wait, 6); w.dir = dirFromTile(this.player.x - w.x, this.player.y - w.y, w.dir); const L6 = t(); if (pd.kind === 'look') this.hooks.say(w.kind === 'luka' ? L6.lukaName : w.kind === 'tempo' ? L6.tempoName : L6.fireflyName, w.kind === 'luka' ? L6.lukaLook : w.kind === 'tempo' ? L6.tempoLook : L6.fireflyLook); else if (w.kind === 'luka') this.hooks.luka(); else if (w.kind === 'tempo') this.hooks.tempo(); else this.hooks.firefly(); return; } // 60차
    if (w.kind === 'reflection' && !w.target) { w.path = []; if (pd.kind === 'look') this.hooks.say(L.reflName, L.reflLook); else this.hooks.reflection(); return; }
    if (w.bankGuard) { w.dir = dirFromTile(this.player.x - w.x, this.player.y - w.y, w.dir); const ls = Math.random() < 0.65 ? t().bankGuardTips : t().bankGuardLines; this.hooks.say(L.bankGuard, pd.kind === 'look' ? L.bankGuardLook : ls[Math.floor(Math.random() * ls.length)]); return; } // 49차 은행 경비원 · 52차 이용 팁
    if (w.kind === 'gkwalk') { w.path = []; w.wait = 12; w.dir = dirFromTile(this.player.x - w.x, this.player.y - w.y, w.dir); if (pd.kind === 'look') this.hooks.say(L.gkName, L.gkWalkLook); else this.hooks.goatKingWalk(); return; } // 48차: 층을 거니는 염소대왕
    if (w.dumpAngel) { if (pd.kind === 'talk') { w.dir = dirFromTile(this.player.x - w.x, this.player.y - w.y, w.dir); this.hooks.discard(this.npcName(w)); return; } this.hooks.say(this.npcName(w), L.dumpLook); return; } // 47차 쓰레기장 천사 · 53차: 말을 걸면 버리기
    if (w.mut && pd.kind === 'talk') { const pool = ({ ...(t().mutter as Record<string, string[]>), ...(t().mutter53 as Record<string, string[]>), ...(t().mutter54 as Record<string, string[]>), ...(t().mutter90 as Record<string, string[]>), ...(t().mutter92 as Record<string, string[]>), ...(t().mutter99 as Record<string, string[]>), ...(t().mutter100 as Record<string, string[]>), ...(t().mutter113 as Record<string, string[]>) })[w.mut] ?? []; if (pool.length) { w.dir = dirFromTile(this.player.x - w.x, this.player.y - w.y, w.dir); this.hooks.say(this.npcName(w), w.lines && !w.lines.length ? t().palaceBusy : this.lineOf(w, pool)); return; } } // 51차 · 52차 몫의 말
    if (w.kind === 'angel' || w.kind === 'officer' || w.kind === 'yellowwing' || w.kind === 'noeul') {
      if (pd.kind === 'look') { this.hooks.say(this.npcName(w), this.npcSub(w)); return; }
      this.hooks.say(this.npcName(w), L.angelLines[Math.floor(Math.random() * L.angelLines.length)]);
      return;
    }
    if (w.weak && pd.kind === 'look') {
      const r0 = w.hp / w.maxHp;
      this.hooks.say(this.npcName(w), `${w.weak === 'drunk' ? L.drunkLook : L.shadeLook} ${L.hpWords[r0 > 0.85 ? 0 : r0 > 0.5 ? 1 : r0 > 0.25 ? 2 : 3]}`);
      return;
    }
    if (w.weak && pd.kind === 'talk') {
      const a = w.weak === 'drunk' ? L.drunkTaunt : L.shadeTaunt;
      this.hooks.say(this.npcName(w), a[Math.floor(Math.random() * a.length)]);
      w.target = this.player; w.firstBy ??= w;
      return;
    }
    if (w.kind === 'passer' && w.owe?.ready && pd.kind === 'talk' && this.realm === 'real') {
      // 34차: 도움받은 행인의 사례 — 돈을 쥐여 주고 제 갈 길을 간다 (관광객은 조금 더)
      w.dir = dirFromTile(this.player.x - w.x, this.player.y - w.y, w.dir);
      w.owe = undefined;
      const n = Math.round(((40 + Math.random() * 260) * (w.tour ? 1.8 : 1) * (1 + 0.5 * (w.ptier ?? 0))) / 10) * 10;
      const th = L.thanksLines;
      // 48차: 사례는 돈만이 아니다 — 가끔 손에 든 걸 쥐여 주거나, 쓸 만한 가게 자리를 알려 준다
      const r = Math.random();
      if (r < 0.2 && this.passerTip(w)) { /* 길 정보 */ }
      else if (r < 0.5) { this.bubble(w, L.giftLines[Math.floor(Math.random() * L.giftLines.length)]); this.hooks.passerGift('item'); }
      else { this.bubble(w, th[Math.floor(Math.random() * th.length)]); this.hooks.thanks(n); }
      w.wait = 2; w.path = [];
      return;
    }
    if (w.muay || w.kind === 'stockman') { // 83차 무에타이 고수 · 무에타이 영혼 · 주식 아저씨
      if (!w.target) { w.dir = dirFromTile(this.player.x - w.x, this.player.y - w.y, w.dir); w.path = []; w.wait = Math.max(w.wait, 3); }
      const pool = w.kind === 'stockman' ? L.stockTalk : w.muay === 'm' ? L.muayTalk : L.muayFTalk;
      this.hooks.say(this.npcName(w), pd.kind === 'look' ? this.npcSub(w) : pool[Math.floor(Math.random() * pool.length)]);
      return;
    }
    if (w.kind === 'soul' || w.kind === 'fighter') {
      if (!w.still) w.dir = dirFromTile(this.player.x - w.x, this.player.y - w.y, w.dir);
      const f = this.zone.hell?.floor ?? 0;
      const lines = w.kind === 'fighter' ? L.fighterLines : w.monk ? L.monkLines : w.cards ? L.cardLines : this.zone.interior?.kind === 'rebirth' ? L.lobbySoulLines : w.worship ? L.svcSoulLines : w.pray ? L.idolPrayLines : f === 2 ? L.soulHungryLines : f === 3 && !w.still ? L.soulHaggleLines : w.still === 'lie' ? L.soulLieLines : L.soulLines;
      this.hooks.say(this.npcName(w), pd.kind === 'look' ? this.npcSub(w) : lines[Math.floor(Math.random() * lines.length)]);
      return;
    }
    if (w.kind === 'vendor' && (w.vend === 'street' || w.vend === 'massage' || w.vend === 'bar')) {
      w.dir = dirFromTile(this.player.x - w.x, this.player.y - w.y, w.dir);
      if (w.vend === 'street') {
        if (pd.kind === 'look') { this.hooks.say(this.npcName(w), L.streetVendorLook); return; }
        this.hooks.store('food', L.streetVendor, 'thai');
        return;
      }
      const lines = w.vend === 'massage' ? L.massageLines : L.barLines;
      if (pd.kind === 'look') { this.hooks.say(this.npcName(w), w.vend === 'massage' ? L.massageLook : L.barLook); return; }
      this.hooks.say(this.npcName(w), lines[Math.floor(Math.random() * lines.length)]);
      const k = w.shopK;
      if (k !== undefined && canEnter(this.zone.buildings[k])) this.goEnter(k); // 손을 잡아끈다: 가게 문 앞으로
      return;
    }
    if (w.kind === 'vendor') {
      w.dir = dirFromTile(this.player.x - w.x, this.player.y - w.y, w.dir);
      const hv = (w.vend ?? 'junk') as HellVendor;
      if (pd.kind === 'look') { this.hooks.say(this.npcName(w), hv === 'butcher' ? L.butcherLook : hv === 'junk' ? L.junkLook : L.hvLook[hv as keyof typeof L.hvLook] ?? L.junkLook, hv === 'parlo' ? 'parlo' : undefined); return; } // 109차: 파를로를 살펴보면 그림과 함께
      this.hooks.vendor(hv);
      return;
    }
    if (w.mdef?.key === 'gurma' && pd.kind === 'talk') {
      if (w.asleep) { this.hooks.say(w.mdef.name[lang()], L.gurmaSleeping); return; }
      const r0 = this.hooks.feedGurma();
      if (!r0.gave) { this.hooks.say(w.mdef.name[lang()], L.gurmaNoFood); return; }
      this.bubble(w, L.gurmaMunch[Math.floor(Math.random() * L.gurmaMunch.length)]);
      this.float(w, L.gurmaFed.replace('{n}', String(r0.total)).replace('{m}', String(GURMA_FULL)), '#e8f06a');
      if (r0.full) this.gurmaSleep(w, r0.nap);
      return;
    }
    if (w.kind === 'elder') {
      w.dir = dirFromTile(this.player.x - w.x, this.player.y - w.y, w.dir);
      if (pd.kind === 'look') { this.hooks.say(this.npcName(w), L.elderLook); return; }
      this.hooks.elder(this.npcName(w));
      return;
    }
    if (w.kind === 'yunae') {
      if (w.leave !== undefined) return;
      w.dir = dirFromTile(this.player.x - w.x, this.player.y - w.y, w.dir);
      w.bubbleT = 0;
      if (pd.kind === 'look') { this.hooks.say(this.npcName(w), L.yunaeLook[1]); return; }
      this.hooks.yunaeOut();
      return;
    }
    if (w.kind === 'maskgirl') {
      w.dir = dirFromTile(this.player.x - w.x, this.player.y - w.y, w.dir);
      w.path = []; w.wait = 6;
      if (pd.kind === 'look') { this.hooks.say(this.npcName(w), L.maskLook); return; }
      this.hooks.maskGirl();
      return;
    }
    if (w.kind === 'talus') {
      w.dir = dirFromTile(this.player.x - w.x, this.player.y - w.y, w.dir);
      if (pd.kind === 'look') { this.hooks.say(this.npcName(w), L.talusLook); return; }
      this.hooks.hellAct('talus');
      return;
    }
    if (w.gdef) {
      const r1 = w.hp / w.maxHp;
      if (pd.kind === 'look') { this.hooks.say(this.npcName(w), `${w.gdef.look[lang()]} ${L.guardLookTail} ${L.hpWords[r1 > 0.85 ? 0 : r1 > 0.5 ? 1 : r1 > 0.25 ? 2 : 3]}`); return; }
      w.path = []; w.wait = 4; w.dir = dirFromTile(this.player.x - w.x, this.player.y - w.y, w.dir);
      if (w.staffGuard) { if (!w.duel) this.hooks.staffGuard?.(this.npcName(w)); return; } // 93차: 직원 전용 통로 (내려가기)
      this.hooks.say(this.npcName(w), w.gdef.line[lang()]);
      return;
    }
    const kind = w.kind as NpcKind;
    const r = w.hp / w.maxHp;
    if (kind === 'oremet') { this.hooks.say(t().oremetName, t().oremetLook); return; } // 55차
    if (w.mdef) {
      const cond = L.hpWords[r > 0.85 ? 0 : r > 0.5 ? 1 : r > 0.25 ? 2 : 3];
      this.hooks.say(this.npcName(w), `${L.monsterLook} ${cond}`);
      return;
    }
    if (pd.kind === 'look') {
      const cond = L.hpWords[r > 0.85 ? 0 : r > 0.5 ? 1 : r > 0.25 ? 2 : 3];
      this.hooks.say(this.npcName(w), `${kind === 'suturer' ? L.suturerLook : w.gang === 'robber' ? L.robberLook : w.gang === 'mafia' ? L.mafiaLook : w.gang ? (this.gangText(w.gang, 'Look') as string) : w.tour ? L.touristLook : w.civ ? L.civ[w.civ].look : L.inspect[kind as 'passer' | 'thug']} ${cond}`);
      return;
    }
    const lines = kind === 'suturer' ? L.suturerLines : w.gang === 'robber' ? L.robberLines : w.gang === 'mafia' ? L.mafiaLines : w.gang ? (this.gangText(w.gang, 'Lines') as string[]) : w.tour ? L.touristLines : L.lines[kind as 'passer' | 'thug'];
    this.hooks.say(this.npcName(w), lines[Math.floor(Math.random() * lines.length)]);
    if (kind === 'thug' && Math.random() < 0.5) { w.target = this.player; w.firstBy ??= w; }
  }

  /** 53차 살펴보기: 주요 인물 · 하는 일 · 무리마다 한 문장 (없으면 null → 예전 길: 몸 상태가 붙는 괴물 · 불량배 등) */
  /** 114차 후속: 해변 양 끝의 볼거리 (그림의 칠해진 점을 눌렀을 때만) */
  private shoreThings: { kind: string; x: number; y: number; k: number; cv: HTMLCanvasElement }[] = [];
  private shoreThingAt(gx: number, gy: number): string | null {
    if (this.zone.interior?.kind !== 'shore' || !this.shoreThings.length) return null;
    const { wx, wy } = this.toWorld(gx, gy);
    for (const s of this.shoreThings) {
      const px = Math.floor((wx - s.x) * s.k), py = Math.floor((wy - s.y) * s.k);
      if (px < 0 || py < 0 || px >= s.cv.width || py >= s.cv.height) continue;
      try { if (s.cv.getContext('2d')!.getImageData(px, py, 1, 1).data[3] > 60) return s.kind; } catch { return s.kind; }
    }
    return null;
  }
  private sayShoreThing(kind: string) {
    const L = t(), N = L.shoreThingName as Record<string, string>, K = L.shoreThingLook as Record<string, string[]>;
    const a = K[kind] ?? [];
    this.hooks.say(N[kind] ?? '', a[Math.floor(Math.random() * a.length)] ?? '');
  }
  private lookLine(w: Walker): string | null {
    const L = t(), M = L.lookMain as Record<string, string>, J = { ...(L.lookJob as Record<string, string>), ...(L.lookJob2 as Record<string, string>) };
    const one = (a: string[]) => a[Math.floor(Math.random() * a.length)];
    const ik = this.zone.interior?.kind;
    if (w.pawn) return LB[lang()].pawnLook; // 123차
    if (w.kind === 'clerk') {
      if (this.grandpa) return M.grandpa;
      if (ik === 'terrace') return M.officer;
      if (ik === 'rebirth') return M.pashar;
      if (ik === 'loan') return M.besk;
      if (ik === 'hpalace') return J.hchief;
      if (ik === 'hdept') return J[w.job ?? ''] ?? null;
      if (ik === 'home' || ik === 'shore' || ik === 'goatroom') return null;
      const C = L.lookClerk as Record<string, string>;
      const key = ik === 'lobby' ? 'hotel' : ik === 'ysalon' ? 'salon' : ik ?? 'other';
      return C[key] ?? C.other;
    }
    if (w.monk || w.monkFist) { const F = L.finisherLook; return one(w.monk && w.still ? F : F.slice(1)); } // 114차 후속: 완성자 — '돌상 같다'는 가부좌로 앉아 있을 때만
    if (w.job && J[w.job]) return J[w.job];
    if (w.mut && J[w.mut]) return J[w.mut];
    if (w.kind === 'yellowwing') return M.yellowwing;
    if (w.kind === 'noeul' || w.noeulAlly) return M.noeul;
    if (w.tail) return w.tail.kind === 'accubus' ? M.accubus : w.tail.kind === 'chef' ? M.chef : M.admirer;
    if (w.kind === 'officer') return M.officer;
    if (w.kind === 'pashar') return M.pashar;
    if (w.twin) return M.twin;
    if (w.taxi) return M.taxi;
    if (w.preach !== undefined) return M.preach;
    if (w.cart) return M.cart;
    if (w.vend === 'heaven') return M.hvendor;
    if (w.kind === 'sleeper') return M.sleeper;
    if (w.kind === 'changer') return M.changer;
    if (w.muay) return w.muay === 'm' ? L.muayLook : L.muayFLook; // 83차
    if (w.kind === 'stockman') return L.stockLook;
    if (w.kind === 'fighter') return w.ace ? one(L.lookFighterAce) : w.shooter ? one(L.lookFighterShooter) : one(L.lookFighter); // 80차
    if (w.kind === 'soul' && this.zone.hell && !w.still) return one(L.lookHellSoul);
    if ((w.kind === 'passer' || w.kind === 'soul') && this.realm === 'heaven' && !w.mdef) return one(L.lookHeavenSoul);
    return null;
  }

  // ───── 53차 천국의 폭력: 치안 천사 · 지하 감옥 · 빛 ─────
  private guards: Walker[] = [];
  /**
   * 81차 천국에서 사람을 쳤다 → 치안 천사가 하늘에서 내려와 실제로 싸운다 (대본이 아니다).
   * 천사의 체력은 내 초당 피해의 90배 남짓(아무리 세져도 한 천사를 쓰러뜨리는 데 한참 걸린다) · 한 대에 내 최대 체력의 9~13% ·
   * 갑옷과 회피를 지나 반드시 맞는다 · 나보다 빠르다. 하나를 쓰러뜨리면 둘이 더 내려온다 (최대 여섯). 죽이지 않고 체력 1까지 제압한다
   */
  heavenGuards(n: number) {
    if (this.dead || this.realm !== 'heaven') return;
    const p = this.player, L = t();
    this.subdued = false;
    this.guards = this.guards.filter((g) => this.walkers.includes(g) && !g.sprite.destroyed && (g.landT ?? 0) > -50);
    const hp = Math.round(Math.max(12000, this.myDps() * 90));
    const add = Math.min(HGUARD_MAX, this.guards.length + 2) - this.guards.length;
    const spots = [[1.6, 0.4], [-0.4, 1.6], [-1.6, -0.4], [0.4, -1.6]] as const;
    for (let k = 0; k < add; k++) {
      const [dx, dy] = spots[(this.guards.length + k) % spots.length];
      const at = this.nearestWalkable(Math.floor(p.x + dx), Math.floor(p.y + dy)) ?? [Math.floor(p.x), Math.floor(p.y)];
      const g = this.makeWalker(this.hguardLook(), at[0], at[1], 'angel', 'metalbat');
      this.giveWings(g, 0xffffff); g.wingK = 1.5;
      g.maxHp = g.hp = hp; g.mut = 'hwatch'; g.job = 'hguard'; // 105차: 혼잣말 열쇠를 'hwatch'로 — 'hguard'는 지옥 경비병 말이라 천국 말이 지옥 경비병 입에서 나오던 것 g.title = L.deptTitles.guard; g.hover = 150;
      g.hguard = true; g.landT = 0.9 + k * 0.22; g.wait = 0; g.flee = 0;
      g.speed = Math.max(2.6, p.speed * 1.35);
      g.dir = dirFromTile(p.x - g.x, p.y - g.y, 'sw');
      this.walkers.push(g); this.guards.push(g);
    }
    if (add > 0) sfx.chime();
    this.guardLine = Math.min(2, Math.max(0, n - 1));
  }
  private guardLine = 0;
  /**
   * 114차 경계에서 손을 들었다 → 가부좌한 완성자들이 모두 일어나 맨주먹으로 친다. 대천사 · 악마기사와 맞먹는다:
   * 체력은 내 초당 피해의 90배 남짓 · 반드시 맞는다 · 나보다 빠르다 · 쓰러져도 3초면 일어난다 · 10초 남짓이면 맞아 쓰러진다 (monkPunch).
   * 치는 내내 자비로운 설법을 한다 (한 번에 한 분만). 쓰러지면 현실에서 다시 태어난다 (main)
   */
  private monksRise() {
    if (this.dead) return;
    const p = this.player, hp = Math.round(Math.max(15000, this.myDps() * 90));
    let n = 0;
    const ms = this.walkers.filter((m) => m.monk && !m.monkFist).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y)); // 가까운 분부터
    for (const m of ms) {
      m.monk = false; m.monkFist = true; m.still = undefined;
      m.wait = 0; m.maxHp = m.hp = hp; m.speed = Math.max(2.5, p.speed * 1.25);
      m.target = p; m.repathT = 0; m.firstBy ??= p;
      m.atkT = 0.35 + n * 0.2 + Math.random() * 0.3; // 가까운 분부터 차례로 (한꺼번에 덮치지 않게)
      m.dir = dirFromTile(p.x - m.x, p.y - m.y, m.dir);
      n++;
    }
    if (!n) return;
    sfx.thud(sfx.spot(0, 0));
    const first = this.walkers.filter((m) => m.monkFist).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
    if (first) { const ls = t().monkRise; this.bubble(first, ls[Math.floor(Math.random() * ls.length)]); }
  }
  /**
   * 114차: 경계에서는 맞아 죽기까지 10초 남짓 — 몇 분이 둘러싸든, 쉬는 자리의 회복이나 물약이 있든 체력이 첫 주먹부터 9초에 걸쳐 고르게 줄어
   * 바닥에 닿는다 (다가서는 1초쯤을 더해 손을 든 뒤 대략 10초). 갑옷의 피해 감소도 지나간다. 4초 넘게 주먹이 멎으면 처음부터 다시 센다
   */
  private monkHitAt = -1;
  private monkFightAt = -1;
  private monkPunch(tg: Walker) {
    // 처음이거나 4초 넘게 멎었다가 다시 맞기 시작하면: 지금 남은 체력에서 이어 센다 (가득 찼으면 9초, 반이면 4.5초)
    if (this.monkFightAt < 0 || this.time - this.monkHitAt > 4) this.monkFightAt = this.time - (1 - Math.max(0, tg.hp) / tg.maxHp) * MONK_KILL_S;
    this.monkHitAt = this.time;
    const want = tg.maxHp * Math.max(0, 1 - (this.time - this.monkFightAt) / MONK_KILL_S); // 지금쯤 남아 있을 체력
    return Math.max(tg.maxHp * 0.002, tg.hp - want) * (0.92 + Math.random() * 0.16);
  }
  private thinkMonk(w: Walker, dt: number) {
    const p = this.player;
    if (this.dead) { w.target = null; w.path = []; return; }
    if (w.target !== p) { w.target = p; w.repathT = 0; }
    // 설법은 한 번에 한 분만 (말풍선이 겹치지 않게) — 주먹이 닿는 거리에서
    if (!w.bubble && Math.random() < dt * 0.9 && Math.hypot(p.x - w.x, p.y - w.y) < 3.2 && !this.walkers.some((o) => o !== w && o.monkFist && o.bubble)) {
      const ls = t().monkSermon; this.bubble(w, ls[Math.floor(Math.random() * ls.length)]);
    }
  }
  private subdued = false;
  /** 치안 천사의 차림 — 장면마다 하나로 (제복처럼 모두 같다 · 그림을 미리 구워 둘 수 있게) */
  private hgLook: Look | null = null;
  private hguardLook(): Look { if (!this.hgLook) { const al = this.npcLook('angel'); this.hgLook = { ...al, cols: { ...al.cols, 3: '#d6dae2', 4: '#8a909c', 5: '#3a3e48', 14: '#eef2f8' } }; } return this.hgLook; }
  /** 싸우는 치안 천사가 하늘에 떠 있거나 땅에 있다 (내려오는 중 포함 · 돌아가는 중은 빼고) */
  /** 114차: 경계에서 일어선 완성자가 있다 (싸우는 중) */
  get monksUp() { return this.walkers.some((w) => w.monkFist && w.down <= 0); }
  get guardsOn() { return this.guards.some((g) => this.walkers.includes(g) && !g.sprite.destroyed && (g.landT ?? 0) > -50); }
  /** 지금 내 장비 · 스탯으로 낼 수 있는 초당 피해 (치명 기댓값까지) */
  private myDps() {
    const ranged = !!this.gear.ranged, two = !ranged && TWO.has(this.gear.weapon ?? '');
    const per = (6 + this.gear.atk * 3 + statDamage(this.stats, ranged)) * (two ? 1.35 : 1) * enhDmgMul(this.gear.wenh ?? 0) * (1 + (critChance(this.stats.fai, this.stats.agi) / 100) * (CRIT_MULTIPLIER - 1));
    return per / (ATK_INTERVAL * (two ? 1.6 : 1) * (ranged ? this.gear.rate ?? 1 : 1) * (this.gear.haste ?? 1));
  }
  /** 치안 천사의 생각: 내려온다 → 나를 친다 (제압되면 멈추고 내려다본다) */
  private thinkHGuard(w: Walker, dt: number) {
    const p = this.player, L = t();
    if ((w.landT ?? 0) < -50) { w.target = null; w.path = []; return; }
    if ((w.landT ?? 0) > 0) {
      if (!w.cs && (w.waitCs = (w.waitCs ?? 0) + dt) < 6) { w.hover = 150; w.target = null; w.path = []; return; } // 그림이 아직이면 하늘에서 기다린다 (6초까지)
      w.landT! -= dt; w.target = null; w.path = [];
      w.hover = 150 * Math.max(0, w.landT! / 0.9) ** 2;
      w.dir = dirFromTile(p.x - w.x, p.y - w.y, w.dir);
      if (w.landT! <= 0) { w.landT = 0; w.hover = 0; if (w === this.guards[0] || !this.guards.some((g) => g.bubble)) this.bubble(w, L.strikeGuardBub[this.guardLine]); }
      return;
    }
    if (this.subdued || this.dead) { w.target = null; w.path = []; if (Math.hypot(p.x - w.x, p.y - w.y) < 6) w.dir = dirFromTile(p.x - w.x, p.y - w.y, w.dir); return; }
    if (w.target !== p) { w.target = p; w.repathT = 0; }
    if (!w.bubble && Math.random() < dt * 0.07) { const ls = L.hguardFight; this.bubble(w, ls[Math.floor(Math.random() * ls.length)]); }
  }
  /** 치안 천사가 쓰러졌다 — 곧 털고 일어나고, 둘이 더 내려온다 */
  private hguardMore() {
    if (this.time - this.hguardMoreAt < 3) return;
    this.hguardMoreAt = this.time;
    const before = this.guards.length;
    this.heavenGuards(this.guardLine + 1);
    if (this.guards.length > before) { const g = this.guards[this.guards.length - 1]; this.bubble(g, t().hguardMore); }
  }
  private hguardMoreAt = -99;
  /** 체력 1까지 제압당했다: 쓰러진 채로, 천사들은 멈춰 내려다본다 (그다음은 main이 정한다) */
  private heavenSubdue(by: Walker) {
    if (this.subdued) return;
    this.subdued = true;
    const p = this.player;
    p.hp = 1; this.hooks.hp(1, p.maxHp);
    this.cancelActs(); p.path = []; p.target = null; p.pend = null; this.lock = null; this.kite = false;
    p.down = 999; p.act = { anim: 'fall', t: 0 }; sfx.thud(this.spotOf(p));
    this.hitStop = Math.max(this.hitStop, 0.25); this.shakeT = Math.max(this.shakeT, 0.4); this.shakeA = Math.max(this.shakeA, 8);
    for (const g of this.guards) { g.target = null; g.path = []; g.pend = null; }
    this.bubble(by, t().strikeGuardBub[2]);
    setTimeout(() => { if (!this.root.destroyed) this.hooks.heavenAct('subdued'); }, 1000);
  }
  /** 제압이 끝났다 (경고로 끝나든, 감옥으로 가든): 일어나고 천사들은 하늘로 */
  heavenRelease() {
    const p = this.player;
    this.subdued = false;
    if (p.down > 0 && !this.dead) { p.down = 0; p.riseT = 0.4; p.act = null; }
    void this.guardsLeave();
  }
  /** 81차: 천국에서 내가 누군가를 쳤다 (처음 닿는 순간) — 치안 천사를 부른다 */
  private heavenAlarm() {
    if (this.time - this.alarmAt < 2 || this.guardsOn || this.subdued) return;
    this.alarmAt = this.time;
    this.hooks.heavenAct('assault');
  }
  private alarmAt = -99;
  /** 53차 감옥: 징벌 천사가 창살 앞에 와 선다 */
  spawnJudge() {
    const al = this.npcLook('angel');
    const j = this.makeWalker({ ...al, cols: { ...al.cols, 3: '#f4f0e6', 4: '#1e1a1e', 5: '#7a1014' } }, 2, 7, 'angel');
    this.giveWings(j, 0xf0ece4); j.speed = 0; j.wait = 1e9; j.maxHp = j.hp = 99999; j.dir = 'ne'; j.title = t().deptTitles.judge; j.job = 'hjudge';
    this.walkers.push(j);
    return j;
  }
  /** 치안 천사가 다시 하늘로 (대화가 끝나면) */
  async guardsLeave() {
    const gs = this.guards; this.guards = [];
    for (const g of gs) { g.landT = -99; g.target = null; g.path = []; g.pend = null; g.act = null; }
    await this.tween(0.8, (q) => { for (const g of gs) g.hover = 160 * q * q; });
    for (const g of gs) this.removeWalker(g);
  }
  /** 마지막 기회를 쓰고도 또: 하늘에서 내려온 빛에 몸이 탄다 (빛기둥 · 몸이 하얗게 바래며 사라진다) */
  async burnInLight() {
    const p = this.player;
    const [x, y] = iso(p.x, p.y);
    const g = new Graphics(); g.eventMode = 'none'; g.zIndex = 1e7; this.objects.addChild(g);
    sfx.chime();
    let shook = 0;
    await this.tween(2.6, (q) => {
      const w = 10 + q * 46;
      g.clear();
      g.rect(x - w / 2, y - 1400, w, 1400).fill({ color: 0xfff6d0, alpha: 0.25 + q * 0.55 });
      g.rect(x - w / 5, y - 1400, w / 2.5, 1400).fill({ color: 0xffffff, alpha: 0.4 + q * 0.5 });
      g.ellipse(x, y, w * 0.9, w * 0.35).fill({ color: 0xffffff, alpha: 0.3 + q * 0.6 });
      p.sprite.tint = 0xffffff; p.sprite.alpha = 1 - Math.max(0, (q - 0.45) / 0.55);
      if (q - shook > 0.1) { shook = q; this.shakeT = Math.max(this.shakeT, 0.1); this.shakeA = Math.max(this.shakeA, 2 + q * 5); }
    });
    await this.after(400);
    g.destroy();
  }

  /** 직원 앞(카운터 앞 칸)으로 가서 말을 건다 */
  /** 73차: 카운터 뒤 점원 — 선반을 정리하는 시늉(뒤를 봄) · 가게를 둘러봄 · 몇 걸음 옮김. 손님이 카운터 앞에 오거나 말을 걸러 오면 제자리로 와서 손님을 본다 */
  private thinkShuffle(w: Walker, moving: boolean, dt: number) {
    const s = w.shuffle!, p = this.player, c = this.zone.interior?.counter;
    const row = (ti: number): [number, number][] => { const out: [number, number][] = [], si = Math.floor(w.x), d = ti > si ? 1 : -1; for (let i = si + d; d > 0 ? i <= ti : i >= ti; i += d) out.push([i, s.j]); return out; };
    const cust = (c && Math.hypot(p.x - (c.i + 0.5), p.y - (c.j + 0.5)) < 0.9) || (this.pending?.kind === 'talk' && this.pending.w === w); // 카운터 칸에 서거나 말을 걸러 오면
    if (cust) {
      if (Math.floor(w.x) !== s.hi) { if (!w.path.length) w.path = row(s.hi); w.speed = 1.2; }
      else if (!moving) { w.path = []; w.dir = dirFromTile(p.x - w.x, p.y - w.y, w.dir); w.speed = 0.6; }
      return;
    }
    if (moving) return;
    w.speed = 0.6;
    if ((w.wait -= dt) > 0) return;
    w.wait = 1.8 + Math.random() * 3.2;
    const r = Math.random();
    if (r < 0.25) { w.dir = dirFromTile(0, -1, w.dir); return; } // 뒤 선반 정리
    if (r < 0.37) { w.dir = 'sw'; return; }
    const here = Math.floor(w.x), opts: number[] = [];
    for (let i = s.i0; i <= s.i1; i++) if (i !== here) opts.push(i);
    if (opts.length) w.path = row(opts[Math.floor(Math.random() * opts.length)]);
  }
  approachClerk() {
    const info = this.zone.interior;
    const w = this.clerkW;
    if (!info || !w) return;
    if (w.patrol) { this.approach(w, 'talk'); return; } // 52차: 순찰하는 센터장 — 그 곁으로
    this.cancelActs();
    this.pending = { kind: 'talk', w };
    const c = info.counter ?? { i: Math.floor(w.x), j: Math.floor(w.y) + 2 };
    if (!this.walkTo(c.i, c.j)) this.finishPending();
  }
  private npcName(w: Walker) {
    if (w.pawn) return LB[lang()].pawnClerk; // 123차
    if (w.fb && (t().fbName as Record<string, string>)[w.fb]) return (t().fbName as Record<string, string>)[w.fb]; // 31차 필드 보스
    if (w.title) return w.title; // 52차: 지붕 빌딩 천사들은 하는 일로 (건물 이름이 이름표로 뜨던 것)
    const L = t();
    if (w.kind === 'clerk' && this.zone.interior?.kind === 'shore') return L.bulda;
    if (w.kind === 'clerk' && this.zone.interior?.kind === 'atone') return L.atoneHigh; // 88차: '속죄의 회당'이 이름표로 뜨던 것 → 대사제
    if (w.kind === 'clerk' && this.grandpa) return L.grandpaName;
    if (w.kind === 'clerk' && this.zone.interior?.kind === 'home') return L.yunae;
    if (w.kind === 'yunae') return L.yunae;
    if (w.cards) return L.angel;
    if (w.kind === 'goat') return L.goatName;
    if (w.kind === 'dog') return L.dogName;
    if (w.kind === 'goatking' || w.kind === 'gkwalk') return L.gkName;
    if (w.bankGuard) return L.bankGuard;
    if (w.kind === 'changer') return L.xchName;
    if (w.kind === 'grete') return L.greteName;
    if (w.kind === 'clavis') return L.clavisName;
    if (w.kind === 'reflection') return L.reflName;
    if (w.kind === 'luka') return L.lukaName;
    if (w.kind === 'tempo') return L.tempoName;
    if (w.kind === 'mollo') return L.molloName;
    if (w.kind === 'nameless') return L.namelessName;
    if (w.kind === 'regal') return L.regalName;
    if (w.kind === 'starcounter') return L.starName;
    if (w.kind === 'firefly') return L.fireflyName;
    if (w.kind === 'marionette' && w.petName) return L.petName.replace('{m}', w.petName);
    if (w.kind === 'clerk') return this.zone.interior?.kind === 'loan' ? L.besk : this.zone.interior?.kind === 'rebirth' ? L.pashar : this.zone.interior?.kind === 'terrace' ? L.officer : this.zone.interior?.name ?? '';
    if (w.mdef) return w.leader ? L.packLeaderName.replace('{n}', w.mdef.name[lang()]) : w.elite ? L.eliteName.replace('{n}', w.mdef.name[lang()]) : w.mdef.name[lang()];
    if (w.gdef) return w.gdef.name[lang()];
    if (w.kind === 'talus') return L.talus;
    if (w.kind === 'maskgirl') return L.maskGirl;
    if (w.kind === 'elder') return L.elderName[(this.zone.interior?.kind ?? 'temple') as 'temple'];
    if (w.kind === 'pashar') return L.pashar;
    if (w.twin) return w.twin === 'boy' ? L.twinBoy : L.twinGirl; // 59차: 쌍둥이가 '지친 영혼'으로 뜨던 것
    if (w.kind === 'soul') return L.soulTired;
    if (w.cart) return L.hcartVendor;
    if (w.vend === 'heaven') return L.heavenVendor;
    if (w.ferum) return L.ferumName;
    if (w.kind === 'vendor' && w.vend && w.vend in L.hvName) return L.hvName[w.vend as keyof typeof L.hvName][0];
    if (w.kind === 'vendor') return w.vend === 'street' ? L.streetVendor : w.vend === 'massage' ? L.massagePromoter : w.vend === 'bar' ? L.barPromoter : w.vend === 'butcher' ? L.vendorButcher : L.vendorJunk;
    if (w.tour) return L.tourist;
    if (w.civ) return L.civ[w.civ].name;
    if (w.noeulAlly) return L.noeulName; // 45차
    if (w.kind === 'marionette') return L.marionetteName;
    if (w.muay) return w.muay === 'm' ? L.muayName : L.muayFName; // 83차
    if (w.kind === 'stockman') return L.stockName;
    if (w.kind === 'fighter') return w.ace ? L.fighterAce : w.shooter ? (w.weapon === 'bow' ? L.fighterBow : L.fighterGun) : L.soulFighter; // 80차
    if (w.weak === 'drunk') return L.drunk;
    if (w.weak === 'shade') return L.shade;
    if (w.gang === 'robber') return L.robber;
    if (w.gang === 'mafia') return L.mafia;
    if (w.gang) return this.gangText(w.gang, '') as string;
    if (w.kind === 'yellowwing') return L.yellowWing;
    if (w.kind === 'noeul') return L.noeulName;
    if (w.kind === 'caged') return w.cage?.kind === 'sinner' ? L.zooSinner : w.cage?.kind === 'beast' ? L.zooBeast : L.zooDemon;
    if (w.kind === 'sleeper') return L.sleeper;
    if (w.taxi) return L.taxiAngel;
    if (w.preach !== undefined) return L.preachAngel;
    if (w.tail) return w.tail.kind === 'chef' ? L.chefName : w.tail.kind === 'accubus' ? L.accName : L.admirer;
    if (w.kind === 'officer') return L.officer;
    if (w.dumpAngel) return L.dumpAngel;
    if (w.stiffBoss) return L.bossOf.replace('{shop}', this.zone.interior?.name ?? '');
    if (w.kind === 'angel') return L.angel;
    if (w.kind === 'passer' && this.realm === 'heaven') return L.soulPasser;
    if (w.kind === 'oremet') return L.oremetName;
    return w.kind === 'suturer' ? L.suturer : L.npc[w.kind as 'passer' | 'thug'];
  }
  private npcSub(w: Walker) {
    if (w.fb && (t().fbTitle as Record<string, string>)[w.fb]) return (t().fbTitle as Record<string, string>)[w.fb]; // 31차 필드 보스
    const L = t();
    if (w.kind === 'clerk' && this.zone.interior?.kind === 'shore') return L.buldaSub;
    if (w.kind === 'clerk' && this.grandpa) return L.grandpaSub;
    if (w.kind === 'clerk' && this.zone.interior?.kind === 'home') return L.yunaeSub[this.zone.interior.age ?? 1];
    if (w.kind === 'yunae') return L.yunaeSub[1];
    if (w.cards) return L.cardSub;
    if (w.kind === 'goat') return L.goatSub;
    if (w.kind === 'dog') return L.dogSub;
    if (w.kind === 'goatking') return L.gkSub;
    if (w.kind === 'gkwalk') return L.gkWalkSub;
    if (w.bankGuard) return L.bankGuardSub;
    if (w.kind === 'changer') return L.xchSub;
    if (w.kind === 'grete') return L.greteSub;
    if (w.kind === 'clavis') return L.clavisSub;
    if (w.kind === 'reflection') return L.reflSub;
    if (w.kind === 'luka') return L.lukaSub;
    if (w.kind === 'tempo') return L.tempoSub;
    if (w.kind === 'mollo') return L.molloSub;
    if (w.kind === 'nameless') return L.namelessSub;
    if (w.kind === 'regal') return L.regalSub;
    if (w.kind === 'starcounter') return L.starSub;
    if (w.kind === 'firefly') return L.fireflySub;
    if (w.kind === 'marionette' && w.petName) return L.petSub.replace('{s}', String(Math.ceil((w.marion?.left ?? 0) / 60)));
    if (w.kind === 'clerk') return this.zone.interior?.kind === 'terrace' ? L.officerSub : this.zone.interior?.kind === 'hpalace' ? '' : L.clerkSub[(this.zone.interior?.kind ?? 'shop') as keyof typeof L.clerkSub] ?? '';
    if (w.mdef) return w.mdef.title ? `${L.hellBoss.replace('{n}', String(this.zone.hell?.floor ?? 1))} · ${w.mdef.title[lang()]}` : w.mdef.boss ? L.hellBoss.replace('{n}', String(this.zone.hell?.floor ?? 1)) : L.hellMonster;
    if (w.kind === 'pashar') return L.pasharSub;
    if (w.kwonsa) return L.kwonsaSub; // 103차
    if (w.kind === 'elder') return L.elderSub;
    if (w.gdef) return L.guardSub;
    if (w.kind === 'talus') return L.talusSub;
    if (w.kind === 'maskgirl') return L.maskGirlSub;
    if (w.twin) return L.twinSub;
    if (w.kind === 'soul') return L.soulTiredSub;
    if (w.cart) return L.hcartNames[w.cart];
    if (w.vend === 'heaven') return this.nameOf(this.zone.buildings[w.shopK ?? 0]);
    if (w.ferum) return L.ferumSub;
    if (w.kind === 'vendor' && w.vend && w.vend in L.hvName) return L.hvName[w.vend as keyof typeof L.hvName][1];
    if (w.kind === 'vendor') return w.vend === 'street' ? L.streetVendorSub : (w.vend === 'massage' || w.vend === 'bar') ? this.nameOf(this.zone.buildings[w.shopK ?? 0]) : w.vend === 'butcher' ? L.vendorButcherSub : L.vendorJunkSub;
    if (w.tour) return L.touristSub;
    if (w.civ) return CIV[w.civ].dmg >= 1.6 ? L.civStrong : L.npcSub.passer; // 42차: 건드리면 크게 맞서는 시민
    if (w.noeulAlly) return L.crusadeNoeulSub;
    if (w.kind === 'marionette') return L.marionetteSub.replace('{s}', String(Math.ceil(w.marion?.left ?? 0)));
    if (w.muay) return w.muay === 'm' ? L.muaySub : L.muayFSub; // 83차
    if (w.kind === 'stockman') return L.stockSub;
    if (w.kind === 'fighter') return L.soulFighterSub;
    if (w.weak === 'drunk') return L.drunkSub;
    if (w.weak === 'shade') return L.shadeSub;
    if (w.gang === 'robber') return L.robberSub;
    if (w.gang === 'mafia') return L.mafiaSub;
    if (w.gang) return this.gangText(w.gang, 'Sub') as string;
    if (w.kind === 'yellowwing') return L.ywSubParent;
    if (w.kind === 'noeul') return L.noeulSubArch;
    if (w.kind === 'caged') return w.cage?.kind === 'sinner' ? L.zooSinnerSub : w.cage?.kind === 'beast' ? L.zooBeastSub : L.zooDemonSub;
    if (w.kind === 'sleeper') return L.sleeperSub;
    if (w.taxi && w.taxiStop !== undefined) return L.taxiStopName[TAXI_STOPS[w.taxiStop].key];
    if (w.taxi) return L.taxiAngelSub[w.look?.sex === 'f' ? 1 : 0];
    if (w.preach !== undefined) return this.nameOf(this.zone.buildings[w.preach]);
    if (w.tail) return w.tail.kind === 'chef' ? L.chefSub : w.tail.kind === 'accubus' ? L.accSub : L.admirerSub;
    if (w.kind === 'officer') return L.officerSub;
    if (w.dumpAngel) return L.dumpAngelSub;
    if (w.stiffBoss) return w.stiffBoss === 2 ? L.stiffBossSub2 : L.stiffBossSub;
    if (w.kind === 'angel') return L.angelSub;
    if (w.kind === 'passer' && this.realm === 'heaven') return L.soulPasserSub;
    if (w.kind === 'oremet') return '';
    return w.kind === 'suturer' ? L.suturerSub : L.npcSub[w.kind as 'passer' | 'thug'];
  }

  /** 가게에 들어가 물건을 산다 */
  private goStore(k: number, kind: StoreKind | 'bank') {
    const b = this.zone.buildings[k];
    const spot = this.frontOf(b);
    if (!spot) return;
    this.cancelActs();
    if (!this.walkTo(spot[0], spot[1]) && Math.hypot(spot[0] + 0.5 - this.player.x, spot[1] + 0.5 - this.player.y) >= 2.6) return;
    this.storeWant = { k, kind, spot };
  }
  private storeWant: { k: number; kind: StoreKind | 'bank' | 'enter'; spot: [number, number] } | null = null;
  // ───── 46차 놀이기구 타기: 대관람차는 한 바퀴(칸에 앉아 하늘까지) · 회전목마는 두 바퀴(오르내리며) · 롤러코스터는 레일을 따라 오르내린다 ─────
  private riding: { k: number; att: string; t: number; t0: number; T: number; back: [number, number] } | null = null;
  private rideCar: Graphics | null = null;
  /** 타는 것: 대관람차 칸(지붕 · 창틀 · 앞판) · 날개 달린 목마(기둥) · 롤러코스터 빨간 칸 — 사람 앞에 그린다 */
  private drawRideCar(att: string, x: number, y: number, t: number) {
    const g = this.rideCar!; g.clear();
    if (att === 'ferris') {
      g.moveTo(x, y - 40).lineTo(x, y - 30).stroke({ color: 0xc9a23e, width: 2 });
      g.roundRect(x - 15, y - 31, 30, 6, 3).fill(0xf28aa8);
      g.rect(x - 14, y - 26, 2, 22).fill(0xfbf8f0); g.rect(x + 12, y - 26, 2, 22).fill(0xfbf8f0);
      g.roundRect(x - 15, y - 10, 30, 12, 3).fill(0xf28aa8).stroke({ color: 0xfbf8f0, width: 1.5 });
      g.rect(x - 11, y - 7, 22, 2).fill({ color: 0xffffff, alpha: 0.6 });
    } else if (att === 'carousel') {
      g.rect(x - 1, y - 60, 2, 66).fill(0xd9b44a);
      g.ellipse(x, y - 4, 13, 6).fill(0xfbfaf6); g.rect(x + 9, y - 14, 5, 10).fill(0xfbfaf6); g.ellipse(x + 13, y - 15, 4, 3).fill(0xfbfaf6);
      g.rect(x - 9, y + 1, 2, 7).fill(0xeeeae0); g.rect(x + 6, y + 1, 2, 7).fill(0xeeeae0);
      const fl = Math.sin(t * 8) * 3; g.poly([x - 4, y - 8, x - 16, y - 16 - fl, x - 10, y - 6]).fill(0xf2d27a); g.rect(x - 6, y - 7, 10, 3).fill(0xe85a6a);
    } else {
      g.roundRect(x - 14, y - 9, 28, 11, 3).fill(0xe83a4a).stroke({ color: 0x8a1a22, width: 1 });
      g.rect(x - 12, y - 7, 24, 2).fill({ color: 0xffd8a8, alpha: 0.8 }); g.circle(x - 8, y + 3, 2.5).fill(0x3a3a40); g.circle(x + 8, y + 3, 2.5).fill(0x3a3a40);
    }
  }
  get isRiding() { return !!this.riding; }
  ride(k: number) {
    const b = this.zone.buildings[k] as Building & { att?: string };
    if (!b?.att || b.cat !== 'attraction' || this.riding) return;
    this.rideCar?.destroy(); this.rideCar = new Graphics(); this.rideCar.eventMode = 'none'; this.objects.addChild(this.rideCar);
    const p = this.player;
    this.cancelActs(); p.path = []; p.target = null; p.act = null;
    this.riding = { k, att: b.att, t: 0, t0: performance.now(), T: b.att === 'ferris' ? 18 : b.att === 'carousel' ? 14 : 10, back: [p.x, p.y] };
  }
  private updateRide(dt: number) {
    const r = this.riding; if (!r) return;
    const p = this.player, b = this.zone.buildings[r.k] as Building & { att?: string };
    r.t = (performance.now() - r.t0) / 1000; // 벽시계로 (프레임이 느려도 제때 끝난다)
    const q = Math.min(1, r.t / r.T);
    const cx = b.i0 + b.w / 2, cy = b.j0 + b.d / 2;
    p.path = []; p.target = null; p.x = cx; p.y = b.j0 + b.d + 0.6; // 카메라는 놀이기구를 본다
    const [bx, by] = iso(cx, cy);
    let x = bx, y = by, sc = 0.82, front = true;
    if (r.att === 'ferris') {
      const a = Math.PI / 2 - q * Math.PI * 2, R = 130; // 맨 아래에서 시작해 한 바퀴
      x = bx + Math.cos(a) * R; y = by - 160 + Math.sin(a) * R + 36; // 바퀴 테에 매달린 칸 바닥
      p.dir = 'sw';
    } else if (r.att === 'carousel') {
      const a = Math.PI / 2 + q * Math.PI * 4;
      x = bx + Math.cos(a) * 70; y = by - 70 + Math.sin(a) * 30 + 48 - Math.abs(Math.sin(r.t * 3)) * 6; front = Math.sin(a) > -0.2;
      p.dir = Math.cos(a) > 0 ? 'nw' : 'se'; sc = 0.78;
    } else {
      const u = q < 0.5 ? q * 2 : 2 - q * 2; // 끝까지 갔다가 되돌아온다
      const ii = b.i0 + 0.6 + u * (b.w - 1.2), jj = b.j0 + b.d / 2 + Math.sin(u * Math.PI * 3) * (b.d / 2 - 1), z = 30 + Math.abs(Math.sin(u * Math.PI * 2.2)) * (b.h - 50);
      const [ax, ay] = iso(ii, jj); x = ax; y = ay - z - 6;
      p.dir = q < 0.5 ? 'se' : 'nw'; sc = 0.75;
    }
    const base = Math.abs(p.sprite.scale.y) || 0.5; // 이 프레임에 몸 그림이 정한 크기 (도트 밀도마다 다르다)
    sc = base * (r.att === 'carousel' ? 0.9 : 0.8);
    const yy = r.att === 'carousel' ? y - 6 : y;
    p.sprite.position.set(x, yy);
    p.sprite.scale.set(Math.sign(p.sprite.scale.x || 1) * sc, sc);
    p.sprite.zIndex = front ? 1e7 : (b.i0 + b.j0) - 1;
    if (this.rideCar) { this.drawRideCar(r.att, x, y, r.t); this.rideCar.zIndex = p.sprite.zIndex + 0.5; }
    if (q >= 1) {
      this.riding = null;
      this.rideCar?.destroy(); this.rideCar = null;
      p.sprite.scale.set(base);
      const f = this.frontOf(b) ?? [Math.round(r.back[0]), Math.round(r.back[1])];
      p.x = f[0] + 0.5; p.y = f[1] + 0.5;
      const ls = t().rideDone[r.att === 'ferris' ? 0 : r.att === 'carousel' ? 1 : 2]; this.bubble(p, ls[Math.floor(Math.random() * ls.length)]);
    }
  }
  private goEnter(k: number) {
    const b = this.zone.buildings[k];
    const spot = this.frontOf(b);
    if (!spot) return;
    this.cancelActs();
    const p = this.player;
    // 19차: 출입 아이콘이 떴다 = 문 앞에 서 있다. 길이 막혀도(울타리·물) 바로 들어간다
    if (!this.walkTo(spot[0], spot[1])) {
      if (Math.hypot(spot[0] + 0.5 - p.x, spot[1] + 0.5 - p.y) < 2.6) this.hooks.enterBuilding(k, { i: spot[0], j: spot[1] }, this.zone.buildings[k]?.cat === 'home' ? null : this.takeChaser());
      return;
    }
    this.storeWant = { k, kind: 'enter', spot };
  }

  /** 간판 면 앞 (사람이 설 수 있는 칸) */
  private frontOf(b: Building): [number, number] | null { return buildingFront(this.zone, b); } // 89차: 택시 행선지도 같은 자리를 쓰게 zone.ts로

  /** 공격 시작 (행인은 강제 공격) */
  private attack(w: Walker) {
    if (this.realm === 'ghost' || w.kind === 'pashar') return;
    if (this.invisible) { this.bubble(this.player, t().invisibleNoFight); return; } // 투명한 관리자는 싸우지 않는다
    if (this.realm === 'real' && w.down <= 0) { // 122차 특성: 비폭력운동가는 현실에서 손을 들 수 없다 · 성인은 먼저 덤빈 이에게만
      const tr = this.hooks.trait?.();
      if (tr === 'pacifist') { this.hooks.notice(TRAIT_LINE('pacifist')); this.player.target = null; return; }
      if (tr === 'saint' && !this.struckMe(w)) { this.hooks.notice(TRAIT_LINE('saint')); this.player.target = null; return; }
    }
    if (w.kind === 'remote' && (this.safeAt(w.x, w.y) || this.safeAt(this.player.x, this.player.y))) { this.hooks.say('', t().pvpSafe); return; }
    if (w.kind === 'remote' && this.hooks.friendly?.(w.rid ?? '', w.rinfo)) { this.float(this.player, t().pkFriend, '#a8e0ff'); return; } // 80차: 같은 파티 · 같은 길드
    if (w.kind === 'marionette' && w.petName) { w.dir = dirFromTile(this.player.x - w.x, this.player.y - w.y, w.dir); const n = t().petNoFight; this.bubble(w, n[Math.floor(Math.random() * n.length)]); return; } // 60차: 내 짐승은 PK여도 치지 않는다
    if ((w.kind === 'grete' || w.kind === 'goatking' || w.kind === 'gkwalk' || this.zone.interior?.kind === 'goatroom') && this.stance === 'all') { this.goatWrath(w); return; } // 80차: 손을 들면 둘이 함께 친다 · 81차: 대왕의 방에서는 누구에게 손을 들든 (환전상도)
    if (w.kind === 'talus' && this.stance === 'all') { this.talusWrath(w); return; } // 81차: 총구 앞에서 손을 들었다 — 한 발
    if (w.kind === 'reflection' && !w.target && this.stance === 'all') { w.path = []; this.hooks.reflection(true); return; } // 81차: 거울을 치면 곧바로 결투
    if (this.stance !== 'all') { // 81차: PK가 꺼져 있으면 예전처럼 한마디로 막는다 (켜면 누구든 — 맞서지 않는 이들은 움찔하며 맞는다)
      if (w.kind === 'talus') { w.dir = dirFromTile(this.player.x - w.x, this.player.y - w.y, w.dir); this.bubble(w, t().talusNoFight); return; } // 총구 앞에서는 손을 들 수 없다
      if (w.kind === 'changer') { const n = t().xchIdle; this.bubble(w, n[Math.floor(Math.random() * n.length)]); return; } // 33차: 환전상은 싸우지 않는다
      if (w.kind === 'mollo' || w.kind === 'nameless' || w.kind === 'regal' || w.kind === 'starcounter') { w.dir = dirFromTile(this.player.x - w.x, this.player.y - w.y, w.dir); const L6 = t(), n = w.kind === 'mollo' ? L6.molloNoFight : w.kind === 'nameless' ? L6.namelessNoFight : w.kind === 'regal' ? L6.regalNoFight : L6.starNoFight; this.bubble(w, n[Math.floor(Math.random() * n.length)]); return; } // 60차 3단계
      if (w.kind === 'luka' || w.kind === 'tempo' || w.kind === 'firefly' || (w.kind === 'marionette' && w.petName)) { w.dir = dirFromTile(this.player.x - w.x, this.player.y - w.y, w.dir); const L6 = t(), n = w.kind === 'luka' ? L6.lukaNoFight : w.kind === 'tempo' ? L6.tempoNoFight : w.kind === 'firefly' ? L6.fireflyNoFight : L6.petNoFight; this.bubble(w, n[Math.floor(Math.random() * n.length)]); return; } // 60차
      if (w.kind === 'grete' || w.kind === 'clavis' || (w.kind === 'reflection' && !w.target)) { w.dir = dirFromTile(this.player.x - w.x, this.player.y - w.y, w.dir); const n = w.kind === 'grete' ? t().greteNoFight : w.kind === 'clavis' ? t().clavisNoFight : t().reflNoFight; this.bubble(w, n[Math.floor(Math.random() * n.length)]); return; } // 59차: 싸우지 않는다 (거울 속 인간은 말을 걸어 결투를 청한다)
      if (w.kind === 'goatking' || w.kind === 'gkwalk') { w.path = []; w.dir = dirFromTile(this.player.x - w.x, this.player.y - w.y, w.dir); const n = t().gkNoFight; this.bubble(w, n[Math.floor(Math.random() * n.length)]); return; } // 31차: 염소대왕은 싸우지 않는다 (뿔은 그냥 달려 있다)
      if (w.kind === 'maskgirl') { w.dir = dirFromTile(this.player.x - w.x, this.player.y - w.y, w.dir); this.bubble(w, t().maskNoFight); return; } // 25차: 중립 — 맞지도 때리지도 않는다
      if (w.kind === 'yunae') { w.dir = dirFromTile(this.player.x - w.x, this.player.y - w.y, w.dir); const n = t().yunaeNoFight; this.bubble(w, n[Math.floor(Math.random() * n.length)]); return; } // 28차: 유내에게는 손을 들 수 없다
    }
    if (w.down > 0) return;
    // 31차: 활·총을 들었는데 쏠 것이 없으면 붙어서 활로 때리지 않는다 — 알리고 멈춘다
    if (this.gear.dry) { this.player.target = null; this.hooks.noShots(); return; }
    // 22차: 싸우는 중인 상대를 계속 누르면 — 다섯 번에 한 번, 다음 공격이 반 박자 빨리 나간다 (자동 공격보다 시간당 피해가 조금 많다).
    // 누를 때마다 쿨타임을 지우던 것은 막았다 (연타로 무한히 빨라지지 않게)
    if (this.player.target === w) {
      this.tapCombo++;
      this.mark = { w, t: 0 };
      if (this.tapCombo % 5 === 0 && !this.quickUsed) {
        const two = !this.gear.ranged && TWO.has(this.gear.weapon ?? '');
        const half = ATK_INTERVAL * (two ? 1.6 : 1) * 0.5;
        if (this.player.atkT > 0.05) { this.player.atkT = Math.max(0.02, this.player.atkT - half); this.quickUsed = true; this.float(this.player, '⚡', '#ffe08a'); }
      }
      return;
    }
    this.cancelActs();
    this.tapCombo = 0;
    this.quickUsed = false;
    this.mark = { w, t: 0 };
    this.player.target = w;
    this.lock = w; // 61차: 싸우는 상대 = 고정 대상 (멈춰도 남는다)
    this.player.atkT = Math.min(this.player.atkT, 0.2);
  }
  // ───────── 61차 공격 단추 · 대상 고정 ─────────
  /** 고정 대상: 대상 단추(또는 직접 누른 적)로 정한다. 공격을 멈춰도 쓰러지거나 대상을 다시 바꾸기 전까지 남는다 */
  private lock: Walker | null = null;
  private stopAt = -1e9;
  private lockOk(w: Walker | null): w is Walker {
    return !!w && !w.sprite.destroyed && w.down <= 0 && this.walkers.includes(w) && Math.hypot(w.x - this.player.x, w.y - this.player.y) < 16;
  }
  /** 멈추고 달아나는 중 (자동 반격이 다시 붙잡지 않게): 공격을 멈춘 뒤 3초 · 또는 걷고 있는 동안 싸우는 상대가 없을 때 */
  private fleeing() {
    if (this.time - this.stopAt < 3) return true;
    // 114차: 패드 · 길게 눌러 방향을 잡고 걷는 동안은 맞아도 돌아서지 않는다 — 반격하러 돌아섰다 다시 걷기를 되풀이해 적을 보며 게걸음으로 가던 것 (활은 걸으며 쏘니 그대로)
    if ((this.keyDir.on || !!this.press?.hold) && !this.bowOn()) return true;
    return !this.player.target && this.time - this.stopAt < 12 && (this.player.path.length > 0 || this.keyDir.on);
  }
  /** 공격 단추: 싸우는 중이면 멈추고, 아니면 고정 대상(없으면 가장 가까운 적)과 쓰러질 때까지 싸운다 */
  attackNearest(): 'start' | 'switch' | 'stop' | 'none' | 'fail' {
    const p = this.player;
    if (this.dead || this.realm === 'ghost') return 'none';
    // 123차: 공격 단추는 언제나 가장 가까운 적 — 싸우는 중에 다시 누르면 더 가까운 적이 있을 때 그쪽으로 바꾸고, 지금 상대가 가장 가까우면 멈춘다
    const cur = p.target && p.target.down <= 0 ? p.target : null;
    let w: Walker | null = null;
    {
      const list = this.foeList(9);
      w = list[0] ?? null;
      if (cur && w && w !== cur && Math.hypot(w.x - p.x, w.y - p.y) + 0.6 >= Math.hypot(cur.x - p.x, cur.y - p.y)) w = cur; // 거의 같은 거리면 바꾸지 않는다 (왔다 갔다 하지 않게)
      // 92차: 고문하는 괴물도 R 키 대상 — 가까운 적보다 가까우면 그것부터
      if (this.zone.hell && !this.zone.interior) {
        const dq = (q: Torture) => Math.hypot(q.tx - p.x, q.ty - p.y);
        const q = this.tortures.filter((x) => !x.free && dq(x) < 9).sort((a, b) => dq(a) - dq(b))[0];
        if (q && (!w || dq(q) < Math.hypot(w.x - p.x, w.y - p.y))) w = this.freeTorture(q);
      }
    }
    if (cur && (!w || w === cur)) { p.target = null; this.kite = false; this.stopAt = this.time; return 'stop'; }
    if (!w) return 'none';
    this.stopAt = -1e9;
    this.lock = w; // 바꾼 상대를 고정 대상으로 (위 작은 알림)
    this.showLabel({ kind: 'w', w }, 1.6);
    if (cur) { p.target = null; p.path = []; }
    this.attack(w);
    return p.target === w ? (cur ? 'switch' : 'start') : 'fail'; // fail = 화살이 없거나 싸울 수 없는 상대 (그쪽에서 이미 알렸다)
  }
  /** 내 둘레 r칸 안의 적 (가까운 순) */
  private foeList(r: number) {
    const p = this.player;
    return this.walkers.filter((w) => !w.isPlayer && w.down <= 0 && !w.noeulAlly && w.kind !== 'marionette' && this.canHitFoe(w) && Math.hypot(w.x - p.x, w.y - p.y) < r)
      .sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y));
  }
  /** 고정 대상 알림 (화면 위에 작게): 이름 · 남은 체력 · 지금 싸우는 중인지 */
  lockInfo(): { name: string; hp: number; fight: boolean } | null {
    if (!this.lockOk(this.lock)) { this.lock = null; return null; }
    const w = this.lock;
    return { name: this.npcName(w), hp: Math.max(0, Math.min(1, w.hp / (w.maxHp || 1))), fight: this.player.target === w };
  }
  clearLock() { this.lock = null; }
  get fighting() { const tg = this.player?.target; return !!tg && tg.down <= 0; }
  /** 61차 장비창: 지금 내 모습 (앞모습으로 서 있기) */
  portrait(): HTMLCanvasElement | null {
    const cs = this.player?.cs;
    if (!cs) return null;
    const f = frameOf(cs, 'idle', 's', 0) ?? frameOf(cs, 'idle', 'se', 0);
    if (!f) return null;
    const fr = f.tex.frame, src = f.tex.source.resource as CanvasImageSource;
    const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(fr.width)); c.height = Math.max(1, Math.round(fr.height));
    try { c.getContext('2d')!.drawImage(src, fr.x, fr.y, fr.width, fr.height, 0, 0, fr.width, fr.height); } catch { return null; }
    return c;
  }
  private tapCombo = 0;
  private quickUsed = false;
  /** 24차 무빙샷: 활을 든 채 땅을 누르면 표적을 놓지 않고 걸으며 쏜다 */
  private kite = false;
  private bowOn() { return this.gear.ranged && this.gear.weapon === 'bow'; }
  private keepKite() {
    const p = this.player, tg = p.target;
    const ok = !!tg && this.bowOn() && tg.down <= 0 && Math.hypot(tg.x - p.x, tg.y - p.y) <= RANGED + 4;
    return ok ? tg : null;
  }
  /** 땅을 눌러 걷기 시작: 활이면 표적을 그대로 쥔다 */
  private groundMove(gx: number, gy: number, fx = true) {
    const keep = this.keepKite();
    this.cancelActs();
    this.focusW = null; // 87차: 땅을 누르면 말을 걸던 사람은 놓는다 (곁에서 걸음이 멈추지 않게)
    if (keep) { this.player.target = keep; this.kite = true; }
    this.moveToScreen(gx, gy, fx);
  }
  /** 24차 손맛: 땅에 남는 핏방울·뼛가루 (몇 초 뒤 사라진다) */
  private splats: { x: number; y: number; r: number; col: number; t: number }[] = [];
  /** 45차 헬스장·도장: 제자리에서 샌드백·미트를 친다 (움직이면 main이 운동을 그만둔다) */
  trainSwing(): boolean {
    const p = this.player;
    if (!p || this.dead || p.path.length || p.target) return false;
    if (!p.act) { const anim: Anim = p.cs?.attack ?? 'punch'; p.act = { anim, t: 0, alt: anim === 'punch' ? (p.punchAlt = !p.punchAlt) : false }; }
    return true;
  }
  playerMoving() { return !!this.player?.path.length || !!this.player?.target; }
  /** 45차 지옥 괴물의 마지막: 지금 장면을 허리에서 둘로 잘라, 윗몸은 맞은 쪽 반대로 튀며 돌고 아랫몸은 잠깐 섰다가 무너진다 */
  private splitDeath(w: Walker, by: Walker) {
    const sp = w.sprite, tx = sp.texture;
    if (!tx || tx === Texture.EMPTY || !sp.visible) return;
    const fr = tx.frame, W = fr.width, H = fr.height;
    if (W < 4 || H < 8) return;
    const cut = Math.round(H * (0.42 + Math.random() * 0.12));
    const tTop = new Texture({ source: tx.source, frame: new Rectangle(fr.x, fr.y, W, cut) });
    const tBot = new Texture({ source: tx.source, frame: new Rectangle(fr.x, fr.y + cut, W, H - cut) });
    const c = new Container();
    c.position.copyFrom(sp.position); c.scale.copyFrom(sp.scale); c.zIndex = sp.zIndex;
    const lx = -sp.anchor.x * W + W / 2, ly = -sp.anchor.y * H;
    const top = new Sprite(tTop); top.anchor.set(0.5, 1); top.position.set(lx, ly + cut);
    const bot = new Sprite(tBot); bot.anchor.set(0.5, 1); bot.position.set(lx, ly + H);
    c.addChild(bot, top);
    this.objects.addChild(c);
    sp.renderable = false;
    const away = Math.sign((w.x - w.y) - (by.x - by.y)) || 1;
    const b = this.bodyOf(w);
    const col = b === 'bones' ? 0xcfc2a2 : b === 'ash' || b === 'metal' ? 0x2e2824 : b === 'pret' ? 0x4e5a24 : b === 'wood' ? 0x6a4a2a : b === 'glass' ? 0xcfe6f0 : b === 'ghost' ? 0xd8e0ff : 0x8a0e0a;
    this.splits.push({ c, top, bot, t: 0, vx: away * (10 + Math.random() * 8) * Math.sign(sp.scale.x || 1), spin: away * (1.4 + Math.random() * 0.8) * Math.sign(sp.scale.x || 1), tip: (Math.random() < 0.5 ? -1 : 1) * (1.1 + Math.random() * 0.3), cutX: lx, cutY: ly + cut, col, w });
    this.splat(w, 26);
    sfx.thud(this.spotOf(w));
  }
  private updateSplits(dt: number) {
    for (let k = this.splits.length - 1; k >= 0; k--) {
      const q = this.splits[k];
      q.t += dt;
      const t = q.t;
      // 윗몸: 솟았다가 떨어지며 돈다 (땅에 닿으면 멈춤)
      const air = Math.min(t / 0.55, 1);
      q.top.x = q.cutX + q.vx * air * 2.2;
      q.top.y = q.cutY - Math.sin(air * Math.PI) * 26 + air * (q.bot.y - q.cutY - 4);
      q.top.rotation = q.spin * air * 1.2;
      // 아랫몸: 0.25초 서 있다가 옆으로 무너진다
      const fall = Math.max(0, Math.min(1, (t - 0.25) / 0.35));
      q.bot.rotation = q.tip * fall * fall;
      // 잘린 자리에서 피가 솟는다 (0.7초)
      if (t < 0.7 && q.w.sprite && !q.c.destroyed) {
        const gx = q.c.x + (q.cutX + q.vx * air * 1.1) * q.c.scale.x, gy = q.c.y + (q.cutY - Math.sin(air * Math.PI) * 13) * q.c.scale.y;
        for (let n = 0; n < 3; n++) this.sparks.push({ x: gx + (Math.random() - 0.5) * 6, y: gy, vx: (Math.random() - 0.5) * 70, vy: -90 - Math.random() * 110, t: 0.35 + Math.random() * 0.3, col: q.col });
      }
      if (t > 2.0) q.c.alpha = Math.max(0, 1 - (t - 2.0) / 0.6);
      if (t > 2.6) {
        q.c.destroy({ children: true });
        this.splits.splice(k, 1);
        if (!q.w.sprite.destroyed) q.w.sprite.renderable = true;
      }
    }
  }
  private splat(to: Walker, n: number) {
    if (this.realm === 'heaven') return;
    const b = this.bodyOf(to);
    const col = b === 'bones' ? 0xcfc2a2 : b === 'ash' || b === 'metal' ? 0x2e2824 : b === 'pret' ? 0x4e5a24 : b === 'wood' ? 0x6a4a2a : b === 'glass' ? 0xcfe6f0 : b === 'ghost' ? 0xd8e0ff : b === 'monster' ? 0x3a4a1a : 0x7a120e;
    const [x, y] = iso(to.x, to.y);
    for (let k = 0; k < n; k++) {
      const a = Math.random() * Math.PI * 2, d = 3 + Math.random() * 11;
      this.splats.push({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d * 0.5, r: 1 + Math.random() * 2.2, col, t: 4 + Math.random() * 2 });
    }
    if (this.splats.length > 90) this.splats.splice(0, this.splats.length - 90);
  }

  // ───────────────────────── 일하기 (116차: 시급 · 체력 소모 · 피로는 jobs.ts의 일자리에서) ─────────────────────────
  private goWork(k: number) {
    const b = this.zone.buildings[k];
    const near = this.frontOf(b);
    if (!near) return;
    const js = this.hooks.jobStart?.(k); // 116차: 닫힌 시간이거나 내 일터가 아니면 main이 알리고 멈춘다
    if (!js) return;
    this.cancelActs();
    this.walkTo(near[0], near[1]);
    this.working = { k, name: this.nameOf(b), earned: 0, spot: near, on: false, job: { mult: 1, drain: js.drain, hard: 0 } };
  }
  /**
   * 116차 일하는 한 틱: 하루 8시간(현실 40분)에 걸쳐 체력이 drain만큼 닳는다 (자연 회복은 일하는 동안 멈춘다).
   * 받을 돈 · 피로 · 근무 시간은 main이 쌓는다. 'stop' = 손을 놓는다 · 'done' = 8시간을 채웠다
   */
  private jobStep(dt: number, drain: number): 'go' | 'stop' | 'done' {
    const p = this.player;
    let cost = p.maxHp * drain / 2400 * dt;
    if (this.buffHp > 0) { const a = Math.min(this.buffHp, cost); this.buffHp -= a; cost -= a; if ((this.buffSentT -= dt) <= 0 || this.buffHp <= 0) { this.buffSentT = 1; this.hooks.buff?.(this.buffHp); } } // 118차: 일할 때도 덤 체력부터
    p.hp -= cost;
    this.hooks.hp(Math.max(0, p.hp), p.maxHp);
    if (p.hp <= p.maxHp * 0.08) { p.hp = Math.max(1, p.hp); this.hooks.notice(t().workSpent); return 'stop'; }
    const r = this.hooks.jobTick?.(dt) ?? 'none';
    return r === 'done' ? 'done' : r === 'none' ? 'stop' : 'go';
  }
  /** 116차: 하루 일을 마치면 그 자리에 주저앉아 쉰다 (누르거나 움직이면 일어난다) */
  private restSit = false;
  private sitAfterWork() {
    const p = this.player;
    p.path = []; p.target = null; p.act = null;
    p.still = 'sit'; p.dir = 'sw';
    this.restSit = true;
    const lines = t().jobRest;
    this.bubble(p, lines[Math.floor(Math.random() * lines.length)]);
  }
  private endRestSit() { if (!this.restSit) return; this.restSit = false; if (!this.seat) this.player.still = undefined; }

  private stopWork() {
    if (!this.working) return;
    this.working = null;
    this.player.sprite.visible = true;
    this.hooks.work(null); // 116차: 받을 돈은 main이 들고 있다 (하루를 채우면 · 퇴사할 때 받는다)
  }

  // ───────────────────────── 싸움 ─────────────────────────
  /** 나를 맞히려는 쪽의 명중 보너스 (d20 에 더한다) */
  private toHitBonus(w: Walker): number {
    if (w.gdef) return 10;
    if (w.mdef) { const fc = floorCurve(this.zone.hell?.floor ?? 1); return w.mdef.boss || w.insitor ? fc.bossHit : fc.hit; } // 46차 기준점 (1~5층은 예전 그대로)
    if (w.kind === 'suturer') return 8;
    if (w.kind === 'fighter') return 5;
    if (w.kind === 'remote') return 4;
    if (w.weak) return 1;
    if (w.gang === 'mafia' || w.gang === 'enforcer') return 7;
    if (w.gang === 'robber' || w.gang === 'boxer') return w.gang === 'boxer' ? 6 : 5;
    if (w.gang === 'pickpocket') return 4;
    return 3; // 불량배
  }
  private rollHits(bonus: number, demon = false) {
    const ac = armorClass(this.gear.def, this.stats.agi);
    // 101차: 지옥 악마는 아무리 두꺼운 갑옷이라도 열에 셋은 맞힌다 (d20에서 15 이상이면 — 예전엔 강화 방어구로 20만 맞히던 것)
    return rollToHit(bonus, demon ? Math.min(ac, bonus + 15) : ac).hit;
  }
  private hit(from: Walker, to: Walker, dmg: number, crit = false, kind?: sfx.HitKind) {
    if (to.emerging) to.emerging = false;
    if (to.kind === 'goatking' || to.kind === 'gkwalk' || to.kind === 'grete' || (to.kind === 'reflection' && !to.target)) return; // 80차: 염소대왕 · 그레테는 손을 들면 둘이 함께 치고(goatWrath), 거울 속 인간은 결투로
    if (NAMED_PK.has(to.kind) && !(from.isPlayer && this.stance === 'all')) return; // 81차: 이름 있는 이들은 PK를 켠 나만 칠 수 있다 (괴물 · 경비병은 건드리지 않는다)
    if (to.fb && !from.isPlayer && from.kind !== 'remote' && from.kind !== 'fighter' && from.kind !== 'marionette') return; // 31차: 필드 보스는 영혼(과 부른 켈베로스)에게만 맞는다 — 경비병·탈루스가 몰래 잡던 것 // 25차: 소녀는 맞지 않는다 · 28차: 유내도
    if (to.down > 0 || this.dead) return;
    if ((to.evadeT ?? 0) > 0 && (to.mdef || to.fb) && from !== to && this.playerSide(from)) {
      // 101차: 돌아가는 악마를 곁에서(3.2칸 안) · 마을 밖에서 치면 돌아서서 맞선다. 멀리서 쏘거나 마을 안에서 친 것만 피한다
      if (Math.hypot(from.x - to.x, from.y - to.y) <= 3.2 && !this.inRest(from.x, from.y)) { to.evadeT = 0; to.sprite.alpha = to.mdef?.ghost ? 0.72 : 1; to.target = from; to.firstBy ??= from; to.path = []; to.repathT = 0; }
      else { if (from.isPlayer && Math.random() < 0.6) this.float(to, t().evadeTxt, '#cfd8ea'); return; }
    } // 91차: 자리로 돌아가는 괴물은 맞지 않는다 · 97차: 사람의 손에만 (경비병 · 싸우는 영혼의 몽둥이는 닿는다)
    if (to.isPlayer && this.hooks.shielded?.()) return;
    if (to.isPlayer && this.invisible && from !== to) return; // 114차: 투명해지기 전에 휘두른 주먹도 닿지 않는다
    if (to.isPlayer && from.muay === 'm' && from !== to) { // 83차: 고수는 사람을 죽이지 않는다 — 한 줌 남기고 멈춘다
      dmg = Math.min(dmg, Math.max(0, Math.floor(to.hp) - 1));
      if (dmg <= 0) { from.target = null; from.path = []; from.wait = 5; const ms = t().muayStop; this.bubble(from, ms[Math.floor(Math.random() * ms.length)]); if (from.cs?.counts.gest) from.act = { anim: 'gest', t: 0 }; return; }
    }
    if (to.isPlayer && from !== to && this.wardUntil > this.time) { this.float(to, t().faithWardBlock, '#f2e6a8'); return; } // 78차: 신앙의 가호 동안은 괴물에게도
    if (to.isPlayer && this.zone.hell && from !== to && (from.mdef || from.fb || from.gdef) && dmg > 0 && Math.random() * 100 < hellShieldChance(this.stats.fai)) { // 78차 지옥의 신앙: 아주 드물게 빛의 막이 한 대를 막는다
      this.wardUntil = this.time + 1.2; this.float(to, t().hellShield, '#f2e6a8'); sfx.chime();
      const [bx, by] = iso(to.x, to.y); for (let n = 0; n < 14; n++) { const a2 = Math.random() * Math.PI * 2; this.sparks.push({ x: bx + Math.cos(a2) * 12, y: by - 30 + Math.sin(a2) * 16, vx: Math.cos(a2) * 26, vy: Math.sin(a2) * 14, t: 0.6, col: 0xfff0b0 }); }
      return;
    }
    if (from.reinf !== undefined && to.raider) dmg = Math.max(dmg, Math.round(to.maxHp * (0.16 + Math.random() * 0.08))); // 76차: 증원 경비병은 남은 습격 괴물을 쓸어 낸다 (예전엔 한 마리에 스무 대 넘게 걸려 끝나기 전에 시간이 다 갔다) // 71차: 로고가 떠 있는 동안 무적
    if ((to.isPlayer && from.spar) || (to.spar && from.isPlayer)) dmg = Math.min(dmg, Math.max(1, Math.floor(to.hp - to.maxHp * 0.25))); // 54차 대련: 쓰러지기 전에 멈춘다
    if (from.isPlayer && to !== from) { // 54차: 노을 연계 — 방금 누굴 쳤나 · '지금!' 뒤의 한 대
      this.lastMyHit = { to, at: this.time };
      if (this.comboUntil > this.time && (to.mdef?.boss || to.fb)) { this.comboUntil = 0; dmg = Math.round(dmg * 1.5); crit = true; this.float(to, t().comboHit, '#e8eef8'); }
    }
    // 44차 층계 대기소 · 광산 작업장: 영혼끼리는 싸울 수 없다 (치는 쪽이든 맞는 쪽이든 그 안에 있으면)
    if (to.kind === 'remote' && from.isPlayer && (this.inSafe(from.x, from.y) || this.inSafe(to.x, to.y))) { this.float(from, t().safeNoFight, '#e8e0c8'); from.target = null; return; }
    // 55차 오르멧: 치면 세 번 벤다 (다른 무엇에도 다치지 않는다)
    if (to.kind === 'oremet') { if (from.isPlayer) this.oremetStrike(to); return; }
    // 55차: 현실·지옥의 건물 안은 싸울 수 없는 곳 — 이벤트(쫓아 들어온 대식자 · 강도 · 대련 · 나를 노리는 이)만 예외
    if (from.isPlayer && this.zone.interior && this.realm !== 'heaven' && this.realm !== 'border' && !this.eventFoe(to) && !this.pkRoom()) { this.float(from, t().roomNoFight, '#e8e0c8'); from.target = null; from.path = []; return; } // 81차: PK를 켜면 현실 가게에서도 (대신 총을 든 대식자가 온다)
    if (from.isPlayer && this.realm === 'heaven' && to !== from && !to.hguard && !to.mdef && !to.weak && !to.invader && !to.fb) this.heavenAlarm(); // 81차: 천국에서 사람에게 손이 닿았다 — 치안 천사가 내려온다
    if (to.isPlayer && from.kind === 'suturer') this.eaterHitAt = this.time;
    // 44차 화살 효과 (내가 활로 쏜 화살이 닿았을 때)
    if (from.isPlayer && to !== from && this.gear.ranged && this.gear.arrowFx && dmg > 0 && !to.mirror && to.kind !== 'remote') {
      const fx = this.gear.arrowFx;
      if (fx === 'pierce' && (to.mdef?.boss || to.fb || to.gdef)) dmg = Math.round(dmg * 1.3);
      else if (fx === 'fire') { to.burnT = 3; to.burnDps = Math.max(2, dmg * 0.3); }
      else if (fx === 'slow') to.slowT = Math.max(to.slowT ?? 0, 2.5);
      else if (fx === 'drain') { const g = Math.max(1, Math.round(dmg * 0.2)); from.hp = Math.min(from.maxHp, from.hp + g); this.float(from, `+${g}`, '#8ae07a'); }
    }
    // 88차 불붙은 냄비: 근접으로 맞힌 상대에게 불이 옮겨 붙는다 (3초 · 0.5초마다 · 내 몫)
    if (from.isPlayer && to !== from && this.gear.burn && !this.gear.ranged && dmg > 0 && !to.mirror && to.kind !== 'remote') {
      to.burnT = 3; to.burnDps = Math.max(2, dmg * 0.3);
      const [bx, by] = iso(to.x, to.y); for (let n = 0; n < 6; n++) this.sparks.push({ x: bx + (Math.random() - 0.5) * 12, y: by - 26, vx: (Math.random() - 0.5) * 50, vy: -60 - Math.random() * 60, t: 0.3 + Math.random() * 0.2, col: n % 2 ? 0xffb43a : 0xff6a1a });
    }
    // 43차 마리오네트: 곁(3칸 안)에 있으면 괴물이 나를 칠 때 셋 중 하나쯤은 대신 맞는다
    if (to.isPlayer && (from.mdef || from.fb) && dmg > 0) {
      const mr = this.walkers.find((x) => x.kind === 'marionette' && x.down <= 0);
      const knight = mr?.marion?.kind === 3; // 54차 검은 실 기사: 더 자주 막아서고, 방패로 받아 덜 다친다
      if (mr && Math.hypot(mr.x - to.x, mr.y - to.y) < 3 && Math.random() < (knight ? 0.55 : 0.35)) { if (knight) { this.float(mr, t().marionBlock, '#c8ccd4'); this.hit(from, mr, Math.max(1, Math.round(dmg * 0.3)), false, kind); } else this.hit(from, mr, dmg, crit, kind); return; }
    }
    // 17차 회피: 공격자가 d20 + 명중 보너스를 굴려 내 회피 등급(10 + 방어력 ÷ 2 + 민첩 ÷ 5)을 넘어야 맞는다. 방어력은 피해를 줄이지 않는다
    if (to.spar?.refl && from.isPlayer && (to.spar.dr ?? 0) > 0) dmg = Math.max(1, dmg - to.spar.dr!); // 80차: 거울 속 인간도 내 갑옷의 피해 감소를 그대로
    if (to.isPlayer && from !== to && from.kind !== 'remote' && !from.spar?.refl && !from.hguard && !from.monkFist && !from.gunEater && !this.rollHits(this.toHitBonus(from), !!(from.mdef || from.fb) && !!this.zone.hell)) { // 81차: 치안 천사 · 총을 든 대식자도 반드시 맞힌다 // 80차: 거울 속 인간은 나처럼 반드시 맞힌다 // 50차: 사람끼리는 pvpHit에서 이미 굴렸다
      // 46차: 빗나가도 스친다 (101차: 1층부터 10% — 10층부터는 회피만으로 버틸 수 없다)
      const gz = (from.mdef || from.fb) && this.zone.hell ? floorCurve(this.zone.hell.floor).graze : 0;
      if (gz <= 0 || dmg <= 0) return;
      dmg = Math.max(1, Math.round(dmg * gz)); crit = false;
    } // 31차: 헛방 — 글자 없이 (휘두름만 있고 타격음·번쩍임·움찔이 없다)
    if (to.isPlayer) this.lastHitBy = from.kind === 'remote' ? (from.rid ?? null) : null;
    // 30차 내구도: 내가 때리면 무기가, 맞으면 입은 방어구가 닳는다
    if (from.gang === 'collector' && to.isPlayer && dmg > 0 && Math.random() < 0.55) { const want = Math.min(1500, Math.max(5, Math.round(this.hooks.cash() * (0.02 + Math.random() * 0.03)))); const got = this.hooks.cash() > 0 ? this.hooks.stolen(want) : 0; if (got > 0) { from.pick = { stolen: (from.pick?.stolen ?? 0) + got, flee: 0 }; this.float(to, `−${moneyText(got)}`, '#ff8a6a'); if (!from.bubble) { const il = from.besk ? t().beskCollectHit : (this.gangText('collector', 'Interest') as string[]); this.bubble(from, il[Math.floor(Math.random() * il.length)]); } } } // 48차: 맞을 때마다 '이자'를 떼 간다 — 쓰러뜨리면 고스란히 떨어진다
    if (to.untilHit && from.isPlayer) { to.untilHit = false; to.target = from; to.firstBy ??= from; const ag = to.mdef?.meek ? t().meekAngry : t().torturerAngry; this.bubble(to, ag[Math.floor(Math.random() * ag.length)]); } // 48차: 고문하던 괴물은 맞고서야 돌아선다
    if (from.isPlayer && to.stiffBoss && !to.firstBy) { to.firstBy = from; to.wait = 0; to.target = from; this.hooks.deed('firstStrike'); this.markCrime(); this.bubble(to, t().stiffBossFight[Math.floor(Math.random() * t().stiffBossFight.length)]); } // 47차: 사장을 먼저 치면 악행
    if (from.isPlayer && from !== to && this.gear.weapon) this.hooks.wear('weapon');
    if (to.isPlayer && from !== to && dmg > 0) this.hooks.wear('armor');
    // 경비병을 치면 그 경비병이 바로 · 114차: 다른 영혼을 먼저 치면 (마을 밖이어도) 그걸 본 경비병만 나선다 — 맞받아치는 것(나를 먼저 친 이 · 붉은 표시)은 싸움을 건 게 아니다
    if (from.isPlayer && this.zone.hell && to.gdef) this.guardAlarm(to);
    else if (from.isPlayer && this.zone.hell && to.kind === 'remote' && !to.rpos?.c && !this.recentAttacker(to.rid)) this.guardAlarm(null, GUARD_SIGHT);
    if (from.isPlayer && this.zone.hell && !this.zone.interior && !to.mdef && !to.gdef && !to.fb && !to.provoked && (to.kind === 'vendor' || to.kind === 'soul' || to.kind === 'fighter' || to.kind === 'passer' || NAMED_PK.has(to.kind)) && this.nearRest(to.x, to.y, 6)) this.villageCrime(); // 80차 · 81차: 이름 있는 이를 쳐도
    if (kind) { // 91차: 남의 싸움(경비병 · 싸우는 영혼 · 다른 사람)은 작게 · 멀면 안 들린다 · 치명타의 울림은 내 싸움에서만 (싸우지 않는데 '쩡' 하고 울리던 것)
      const mine = from.isPlayer || to.isPlayer, sp = this.spotOf(to), far = Math.hypot(to.x - this.player.x, to.y - this.player.y);
      if (mine || far < 12) { if (!mine) sp.vol *= 0.4 * Math.max(0, 1 - far / 12); sfx.impact(kind, sp, crit && mine, this.bodyOf(to), (to.voice ??= 0.85 + Math.random() * 0.3), to.size ?? (to.gang === 'mafia' ? 1.1 : 1)); }
    }
    this.impactFx(from, to, crit, kind, dmg);
    if (kind && to.mdef && dmg > 0) this.yell(to, 'pain'); // 60차 후속: 맞으면 비명
    // 45차: 현실의 싸움은 말이 많다 — 시민·범죄자가 나와 주먹을 주고받는 동안 가끔 한마디 (사람마다 몇 초에 한 번)
    if (this.realm === 'real' && dmg > 0 && (from.isPlayer || to.isPlayer)) { const o = from.isPlayer ? to : from; if (o.kind === 'passer' || o.kind === 'thug') this.fightBark(o, from === o); }
    // 41차: 방장 몹의 거울 — 체력은 방장 기기가 계산한다. 나는 '때렸다'만 알린다 (먼저 때린 행인이면 악행은 내 몫)
    if (to.mirror) {
      if (from.isPlayer || from.kind === 'fighter') {
        if (!to.firstBy && from.isPlayer && to.kind === 'passer') { to.firstBy = from; this.hooks.deed('firstStrike'); this.markCrime(); }
        to.hurtT = 0.18; to.barT = 5;
        if (!to.act) to.act = { anim: 'hit', t: 0 };
        if (from.isPlayer) this.combatT = 0;
        if (to.nid) this.mobOut?.hit(to.nid, dmg, crit, kind ?? 'fist');
      }
      return;
    }
    // 다른 사람(실시간): 체력은 그 사람 기기가 계산한다. 몸만 남은 사람은 여기서 계산
    if (to.kind === 'remote' && to.rid && !to.lingerT) {
      if (!from.isPlayer && this.netRole === 'host' && this.isShared(from)) { from.nid ??= ++this.nidSeq; this.mobOut?.strike(to.rid, from.nid, dmg, crit, kind ?? 'fist'); to.barT = 5; return; }
      if (from.isPlayer) {
        if (!to.rpos?.c && !this.recentAttacker(to.rid) && !this.struckFirst.has(to.rid)) {
          this.struckFirst.add(to.rid);
          // 지옥에서 다른 영혼을 치면 '지옥 영혼 공격' 악행 (악행 비율이 오르면 아래층으로 떨어진다)
          this.hooks.deed(this.zone.hell ? 'hellSoulHit' : 'firstStrike');
          if (!this.zone.hell) this.markCrime();
        }
        this.combatT = 0;
        to.barT = 5;
        if (!this.recentAttacker(to.rid) && !to.rpos?.c) this.pkStrike(to); // 55차: 먼저 친 쪽(정당방위 · 범죄자 제압은 빼고)에게 대식자
        this.hooks.pvpHit(to.rid, dmg, crit, (kind ?? 'fist') + (this.slowNext > 0 ? ':slow' : '')); // 49차: 창·채찍에 맞은 사람은 그쪽 기기에서 잠시 느려진다
      }
      return;
    }
    if (to.kind === 'remote' && to.lingerT) {
      to.hp -= dmg / 600;
      to.barT = 5;
      if (to.hp <= 0) { to.down = 999; to.act = { anim: 'fall', t: 0 }; sfx.thud(this.spotOf(to)); if (from.isPlayer) { this.player.target = null; this.hooks.deed(to.rpos?.c ? 'criminalUserDown' : 'murder'); } }
      return;
    }
    if (from.gdef) {
      this.guardSpecial(from, to);
      if (to.isPlayer) dmg = Math.min(dmg, Math.max(0, to.hp - 1)); // 경비병은 죽이지 않는다: 체력 1까지 제압
    }
    if (from.hguard && to.isPlayer) dmg = Math.min(dmg, Math.max(0, to.hp - 1)); // 81차: 치안 천사도 죽이지 않는다 — 체력 1까지 제압해 데려간다
    if (from.isPlayer && !to.pkHurt && (NAMED_PK.has(to.kind) || to.kind === 'clerk')) { to.pkHurt = true; const want = to.kind === 'clerk' ? Math.max(30000, Math.round(this.myDps() * 150)) : 800; if (to.maxHp > 5000 || to.maxHp < want) to.maxHp = to.hp = want; } // 81차: 이름 있는 이 · 점원 — 처음 맞을 때 체력을 맞춘다
    if (from.isPlayer && to.mdef) to.pdmg = (to.pdmg ?? 0) + Math.min(dmg, Math.max(0, to.hp));
    if (from.isPlayer && to.mdef?.key === 'gurma') to.pHitAt = performance.now(); // 93차: 때린 지 얼마 안 됐으면 먹이를 줘도 화가 안 풀린다
    if (to.mdef || to.fb) this.noteDmg(to, this.contribKey(from), Math.min(dmg, Math.max(0, to.hp))); // 69차 기여도
    if (to.asleep) { to.asleep = false; to.act = null; this.bubble(to, t().gurmaNoFood); }
    to.hp -= dmg;
    to.hurtT = 0.18;
    // 26차 회색 망령: 맞으면 가끔 가던 길을 잃는다 (누른 길이 지워진다)
    if (to.isPlayer && from.mdef?.ghost && to.path.length && Math.random() < 0.3) { to.path = []; this.kite = false; this.float(to, t().lostWay, '#c8d2ff'); }
    if (to.kind === 'dog' && to.hp > 0 && to.hp < to.maxHp * 0.3 && !to.flee && Math.random() < 0.6) { to.flee = 8; to.target = null; to.path = []; to.act = null; to.pend = null; this.bubble(to, t().dogYelp[Math.floor(Math.random() * t().dogYelp.length)]); if (from.isPlayer) this.player.target = null; return; } // 48차: 다친 개는 깨갱 달아난다
    if (to.kind === 'dog' && from.isPlayer) for (const x of this.packOf(to)) if (!x.target && !x.flee) { x.target = from; x.repathT = 0; } // 하나를 때리면 무리가 덤빈다
    if (to.kind === 'goat' && to.hp > 0 && to.hp < to.maxHp * 0.28 && !to.fled) {
      to.fled = true;
      if (Math.random() < 0.72) { to.flee = 9; to.target = null; to.path = []; to.act = null; to.pend = null; this.bubble(to, t().goatFlee); if (from.isPlayer) this.player.target = null; return; } // 대개는 달아난다 — 가끔은 끝까지 버티다 죽는다
    }
    if (!to.act || to.act.anim === 'hit') { to.act = { anim: 'hit', t: 0 }; to.pend = null; }
    to.barT = 5;
    // 피해 숫자는 보여 주지 않는다: 체력 막대로만 짐작
    if (from.isPlayer || to.isPlayer) this.combatT = 0;
    if (to.isPlayer) {
      this.stopWork();
      let left = dmg;
      if (this.overHp > 0) { const a = Math.min(this.overHp, dmg); this.overHp -= a; to.hp += a; left -= a; this.hooks.over(this.overHp); } // 넘치는 체력이 먼저 막는다
      if (this.buffHp > 0 && left > 0) { const a = Math.min(this.buffHp, left); this.buffHp -= a; to.hp += a; this.hooks.buff?.(this.buffHp); } // 118차: 그다음 비즈니스석 덤 체력
      this.hooks.hp(Math.max(0, to.hp), to.maxHp);
      if (from.gdef && to.hp <= 1) { this.evict(from); return; }
      if (from.hguard && to.hp <= 1) { this.heavenSubdue(from); return; }
      if (to.hp <= 0) { this.die('beaten'); return; }
      // 19차 자동 반격: 싸우는 상대가 없으면 나를 친 자에게 곧바로 맞선다 (말 걸러 가던 길·가게 가던 길은 멈춘다)
      if (this.autoCounter && !to.target && !from.isPlayer && !from.gdef && from.down <= 0 && this.realm !== 'heaven' && this.realm !== 'ghost' && !this.zone.interior?.rest && !this.fleeing()) this.attack(from); // 61차: 멈추고 달아나는 중엔 다시 붙잡지 않는다
      return;
    }
    // 114차 경계의 해변: 누구에게든 손을 들면 가부좌한 완성자들이 일어선다 · 경계에서의 폭력도 악업 (맞은 이마다 한 번)
    if (from.isPlayer && this.realm === 'border') {
      if (!to.firstBy) { to.firstBy = from; this.hooks.deed('borderHit'); }
      this.monksRise();
      if (!to.monkFist) { to.path = []; to.dir = dirFromTile(from.x - to.x, from.y - to.y, to.dir); }
      if (to.hp <= 0) this.knockDown(to, from);
      return;
    }
    // 81차: PK로 친 이름 있는 이 — 맞서지 않는다. 움찔하며 한마디, 쓰러지면 1분 뒤 그 자리에서 일어난다
    if (from.isPlayer && NAMED_PK.has(to.kind)) {
      if (!to.firstBy) { to.firstBy = from; if (this.zone.hell) this.hooks.deed('hellSoulHit'); else if (this.realm === 'real') { this.hooks.deed('firstStrike'); this.markCrime(); } }
      to.target = null; to.path = []; to.wait = Math.max(to.wait, 2);
      to.dir = dirFromTile(from.x - to.x, from.y - to.y, to.dir);
      if (!to.bubble && Math.random() < 0.6) { const hl = t().namedHurt; this.bubble(to, hl[Math.floor(Math.random() * hl.length)]); }
      if (to.hp <= 0) this.knockDown(to, from);
      return;
    }
    // 81차: 현실 가게의 점원을 쳤다 — 맞서지 않고 비상벨을 누른다 (총을 든 대식자가 온다)
    if (from.isPlayer && to.kind === 'clerk' && this.realm === 'real') {
      if (!to.firstBy) { to.firstBy = from; this.hooks.deed('firstStrike'); this.markCrime(); }
      to.target = null; to.path = [];
      if (!to.bubble) { const hl = t().clerkHurt; this.bubble(to, hl[Math.floor(Math.random() * hl.length)]); }
      this.shopAlarm();
      if (to.hp <= 0) this.knockDown(to, from);
      return;
    }
    if (from.isPlayer && this.realm === 'real' && this.zone.interior && !to.gunEater && to.kind !== 'suturer' && to.kind !== 'thug' && to.target !== from && !to.spar) this.shopAlarm(); // 81차: 가게 손님을 쳐도
    // 처음 맞은 사람: 누가 먼저 걸었는지 기록. 죄 없는 행인을 먼저 치면 악행, 선공 표시
    if (!to.firstBy) {
      to.firstBy = from;
      if (from.isPlayer && (to.kind === 'passer' || to.kind === 'muay')) { // 83차: 거리를 지키는 고수를 먼저 쳐도
        this.hooks.deed('firstStrike');
        this.markCrime();
      }
    }
    // 29차: 행인에게 시비를 건 적대 행인을 거든다 — 그 적이 쓰러지면 선행 (누가 마무리하든)
    if (from.isPlayer && to.kind === 'thug' && to.target && !to.target.isPlayer && to.target.kind === 'passer' && !to.helped) {
      to.helped = true;
      const v = to.target;
      if (v.down <= 0 && !v.bubble) this.bubble(v, t().helpCalls[Math.floor(Math.random() * t().helpCalls.length)]);
    }
    if (to.kind === 'suturer' && from.isPlayer) {
      if (!to.hitBy) { to.hitBy = true; this.hooks.deed('suturerHit'); }
      if (!to.monster && !to.gunEater && to.hp < to.maxHp * 0.5) this.transform(to);
    }
    if (to.kind === 'passer' && to.brave && this.realm === 'real') this.standUp(to, from);
    else if (to.kind === 'passer') {
      to.flee = 7;
      to.path = [];
      if (Math.random() < 0.6) this.bubble(to, t().help);
    } else if (!to.target && to.preach === undefined && !to.taxi && !(to.isPlayer && this.noHands())) { to.target = from; if (from.isPlayer && to.gang === 'mafia') this.rallyMafia(to); } // 122차: 비폭력운동가는 맞아도 되받아치지 않는다
    // 76차: 괴물은 노리던 상대가 멀리 있거나 쓰러졌으면, 지금 자기를 친 자에게 돌아선다 (증원 경비병에게 맞기만 하던 것)
    else if (to.mdef && !to.mdef.boss && to.target && to.target !== from && from.down <= 0 && (to.target.down > 0 || Math.hypot(to.target.x - to.x, to.target.y - to.y) > 2.4)) { to.target = from; to.path = []; to.repathT = 0; }
    if (to.noeulAlly) this.hooks.noeulHp?.(Math.max(1, Math.round(to.hp)));
    if (to.noeulAlly && to.hp <= to.maxHp * 0.15) { to.hp = Math.max(1, to.hp); this.noeulRetreat('hurt'); return; } // 61차 후속: 노을은 쓰러지기 전에 나를 데리고 돌아간다 (다시 일어나 싸우지 않는다)
    if (to.hp <= 0) this.knockDown(to, from);
  }

  /** 맞은 몸의 재질 → 타격음이 달라진다 */
  private bodyOf(w: Walker): sfx.Body {
    if (w.kind === 'goat' || w.kind === 'dog') return 'yak';
    if (w.gdef) return w.gdef.body === 'warden1' ? 'ash' : w.gdef.body === 'warden2' ? 'pret' : 'suturer';
    if (w.mdef) {
      const mb = MONSTER_BODY[w.mdef.key];
      if (mb) return mb;
      if (w.mdef.ghost) return 'ghost';
      const b = w.mdef.body;
      return b === 'yak' || b === 'ashgal' || b === 'glutton' || b === 'broker' ? 'yak' : b === 'pret' || b === 'serane' || b === 'gurma' || b === 'bloat' ? 'pret' : b === 'bones' || b === 'debtor' ? 'bones' : 'ash';
    }
    if (w.kind === 'suturer') return w.monster ? 'monster' : 'suturer';
    if (w.kind === 'thug') return 'thug';
    if (w.isPlayer || w.kind === 'remote') return 'player';
    return 'flesh';
  }

  /** 타격감: 멈칫(히트스톱) · 화면 흔들림 · 번쩍 · 밀려남 · 불꽃 */
  private impactFx(from: Walker, to: Walker, crit: boolean, kind?: sfx.HitKind, dmg = 0) {
    const mine = from.isPlayer || to.isPlayer;
    // 24차 손맛: 무기 무게에 따라 멈칫·흔들림이 다르다 (양손·둔기는 묵직하게, 활은 짧고 가볍게, 총은 쾅)
    const heavy = from.isPlayer && !this.gear.ranged && (TWO.has(this.gear.weapon ?? '') || kind === 'blunt');
    const bow = from.isPlayer && this.bowOn(), gun = from.isPlayer && this.gear.ranged && !bow;
    if (from.isPlayer && from !== to) { // 101차: 멈칫은 내가 칠 때만 (freeze가 간격 · 몰린 수를 본다)
      this.freeze(crit ? 0.1 : bow ? 0.03 : heavy ? 0.08 : gun ? 0.065 : 0.055);
      this.shakeT = Math.max(this.shakeT, crit ? 0.22 : heavy || gun ? 0.13 : 0.09);
      this.shakeA = Math.max(this.shakeA, crit ? 5 : heavy ? 3.6 : gun ? 3.2 : bow ? 1.4 : 2.2);
    } else if (to.isPlayer && from !== to && (crit || dmg >= to.maxHp * 0.06)) { // 맞을 때는 아픈 한 대만 살짝 흔들린다 (멈칫은 치명타만, 아주 짧게)
      if (crit) this.freeze(0.04);
      this.shakeT = Math.max(this.shakeT, crit ? 0.16 : 0.11);
      this.shakeA = Math.max(this.shakeA, crit ? 3 : 2);
    }
    to.flashT = 0.08;
    to.squashT = 0.13;
    if (from.isPlayer || to.isPlayer) this.splat(to, crit ? 5 : heavy ? 4 : 2);
    const dx = to.x - from.x, dy = to.y - from.y, d = Math.hypot(dx, dy) || 1;
    // 42차: 맞아서 밀려나는 것은 치명타 때만 (보통 타격은 움찔만 한다)
    if (crit && mine) { const push = (heavy ? 0.5 : 0.42) * (to.kind === 'suturer' && !to.monster ? 0.5 : 1); to.kb = { dx: (dx / d) * push, dy: (dy / d) * push, t: 0.12 }; } // 61차: 남의 싸움 치명타는 밀려나지 않는다 (움찔 · 번쩍만)
    const [ax, ay] = iso(from.x, from.y), [bx, by] = iso(to.x, to.y);
    const sx = ax + (bx - ax) * 0.7, sy = ay + (by - ay) * 0.7 - 24;
    const n = crit ? 11 : 7;
    for (let k = 0; k < n; k++) {
      const a = Math.random() * Math.PI * 2, v = (crit ? 90 : 60) * (0.5 + Math.random());
      this.sparks.push({ x: sx, y: sy, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.7 - 20, t: 0.16 + Math.random() * 0.1, col: crit ? 0xffd27a : kind === 'blade' ? 0xeaf4ff : 0xfff1c4 });
    }
  }

  private knockDown(w: Walker, by: Walker) {
    sfx.thud(this.spotOf(w));
    if (!w.isPlayer && !w.standAt && (w.kind === 'clerk' || NAMED_PK.has(w.kind) || (!w.mdef && !w.gdef && this.anchored(w)))) w.standAt = [w.x, w.y]; // 81차: 자리에 서 있던 이는 일어나면 그 자리로
    {
      // 24차 손맛 → 43차: 어떤 공격이든(주먹·칼·총·활·불길) 마지막 일격은 화끈하게 — 길게 멈칫, 하얗게 번쩍, 크게 흔들리고,
      // 몸이 포물선을 그리며 두어 칸 날아가 굴러떨어진다 (땅에 닿을 때 한 번 더 쿵 · 먼지). 큰 몸(층주·필드 보스·염소)은 덜 날아간다
      const mine = by.isPlayer, heavy = !!(w.mdef?.boss || w.fb || w.kind === 'goat' || w.kind === 'goatking');
      // 45차 후속: 남의 싸움(경비병·다른 영혼·노을·마리오네트)으로 내 화면이 흔들리고 멈칫하던 것 — 내가 치거나 내가 쓰러질 때만
      if (mine || w.isPlayer) {
        if (w.isPlayer) this.hitStop = Math.max(this.hitStop, 0.12); else this.freeze(0.2); // 101차: 쓰러뜨리는 멈칫도 간격을 둔다 (떼를 쓸 때 연달아 멈추지 않게)
        this.shakeT = Math.max(this.shakeT, mine ? 0.42 : 0.2); this.shakeA = Math.max(this.shakeA, mine ? (heavy ? 12 : 9) : 4);
      }
      const dx = w.x - by.x, dy = w.y - by.y, d = Math.hypot(dx, dy) || 1;
      // 46차 후속: 쓰러지는 모습을 무작위로 — 가까이(0.5칸) · 중간(1.3칸) · 멀리(2.6칸, 높이 솟아 크게 돈다) · 두 동강(지옥 괴물만, 현실엔 없다)
      // 큰 몸(층주 · 필드 보스 · 염소)과 나 자신은 예전처럼 조금만. 남이 쓰러뜨린 것은 조금 덜 날아간다
      const canSplit = !!(this.zone.hell && w.mdef && !w.mdef.boss && !w.fb && !w.mirror && !(w.mdef.revive && !w.revived));
      const r = Math.random();
      const style: NonNullable<Walker['deathStyle']> = heavy || w.isPlayer ? 'near' : canSplit ? (r < 0.22 ? 'near' : r < 0.5 ? 'mid' : r < 0.72 ? 'far' : 'split') : r < 0.33 ? 'near' : r < 0.72 ? 'mid' : 'far';
      w.deathStyle = style;
      const k0 = mine ? 1 : 0.7;
      const far = heavy ? 0.6 : w.isPlayer ? 0.9 : (style === 'near' ? 0.5 : style === 'mid' ? 1.3 : style === 'far' ? 2.6 : 0.25) * k0;
      const hh = heavy ? 4 : w.isPlayer ? 8 : (style === 'near' ? 5 : style === 'mid' ? 11 : style === 'far' ? 22 : 2) * (mine ? 1 : 0.8);
      const sp = heavy ? 0.1 : style === 'far' ? 0.9 + Math.random() * 0.5 : style === 'near' ? 0.25 : style === 'split' ? 0 : 0.45;
      w.kb = { dx: (dx / d) * far, dy: (dy / d) * far, t: style === 'far' ? 0.5 : 0.33 };
      w.fly = { t: 0, dur: style === 'far' ? 0.6 : style === 'near' ? 0.3 : 0.4, h: hh, spin: (dx - dy >= 0 ? 1 : -1) * sp, mine: mine || w.isPlayer };
      w.flashT = Math.max(w.flashT ?? 0, 0.07);
      this.splat(w, mine ? 16 : 9);
      const [sx, sy] = iso(w.x, w.y);
      const col = this.realm === 'heaven' ? 0xfff2b0 : 0xb8a888, blood = this.realm === 'heaven' ? 0xffffff : 0x9a1a10;
      for (let k = 0; k < (mine ? 28 : 14); k++) { const a = Math.random() * Math.PI * 2, v = 70 + Math.random() * 120; this.sparks.push({ x: sx, y: sy - 14, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.45 - 30, t: 0.22 + Math.random() * 0.18, col: k % 3 ? col : blood }); }
      this.flingRings.push({ x: sx, y: sy - 12, t: 0, dur: 0.28 });
    }
    w.hp = 0;
    w.down = !w.mdef && !w.gdef && !w.fb && (w.kind === 'vendor' || w.kind === 'soul' || w.kind === 'passer' || w.kind === 'fighter' || w.kind === 'angel' || NAMED_PK.has(w.kind)) ? 60 : 30; // 80차: 사람은 1분 뒤에 다시 일어난다 · 81차: PK로 쓰러뜨린 이름 있는 이도
    if (w.kind === 'clerk' && this.realm === 'real') this.clerkGone(w); // 81차: 현실 가게의 점원은 일어나지 않는다 — 10분 안에 새 직원이 온다
    w.path = [];
    w.target = null;
    w.flee = 0;
    w.pend = null;
    w.act = { anim: 'fall', t: 0 };
    const remoteKill = by.kind === 'remote' && this.netRole === 'host';
    if (remoteKill && by.rid) { w.nid ??= ++this.nidSeq; this.mobOut?.kill(w.nid, by.rid); }
    if (w.fb) this.fieldBossDown(w, by);
    if (w.kind === 'thug' && w.helped && !this.dead && this.realm === 'real') {
      w.helped = false;
      this.hooks.deed('helpNpc');
      this.float(w, t().helpedNpc, '#9fe0a8');
      const v = this.walkers.find((o) => o.kind === 'passer' && o.firstBy === w && o.down <= 0);
      if (v) {
        v.target = null; v.dir = dirFromTile(this.player.x - v.x, this.player.y - v.y, v.dir); const th = t().helpThanks; this.bubble(v, th[Math.floor(Math.random() * th.length)]);
        if (Math.random() < 0.6) v.owe = { t: 5 + Math.random() * 18, ready: false }; // 34차: 가끔은 나중에 찾아와 사례를 한다
      }
    }
    if (by.isPlayer) {
      by.target = null;
      if (w.kind === 'thug' && w.stiffBoss) { /* 47차 떼먹은 사장: 쓰러뜨려도 선행은 아니다 (먼저 친 악행은 이미 셈했다) */ }
      else if (w.kind === 'thug') {
        if (w.weak === 'drunk') this.hooks.deed('drunkDown');
        else if (w.weak === 'shade') this.hooks.deed('shadeDown');
        else {
          this.hooks.deed(w.gang === 'mafia' || w.gang === 'enforcer' ? 'gangDown' : w.gang === 'robber' || w.gang === 'boxer' ? 'robberDown' : 'thugDown');
          if (w.firstBy === w) this.hooks.deed('counterWin');
        }
      }
      // 32차: 쓰러뜨린 사람이 들고 있던 무기 — 처음 만난 야구 배트만 반드시, 그 뒤로는 무엇이든(배트·쇠파이프·칼·우산…) 보통 확률로
      if (this.realm === 'real' && (w.kind === 'thug' || w.kind === 'passer') && w.weapon) {
        const first = w.weapon === 'bat' && !this.loots.some((l) => l.key === 'bat') && this.hooks.beginnerBat();
        const rc = realDropCfg(cityOfZone(this.zone)); // 122차: 도시마다 관리자가 고친 확률
        if (first || Math.random() < (w.weapon === 'pistol' ? rc.gun : rc.weapon)) this.dropLoot(w.x + 0.4, w.y + 0.2, w.weapon, first ? 300 : 240);
      }
      // 59차 현실의 드랍 전용 물건 (가게에서 팔지 않는다): 거리의 적이 아주 드물게 — 마피아 · 해결사는 두 배, 인장 반지 · 방탄조끼가 잘 나온다
      if (this.realm === 'real' && w.kind === 'thug' && !w.stiffBoss) { const big = w.gang === 'mafia' || w.gang === 'enforcer', rc = realDropCfg(cityOfZone(this.zone)); if (Math.random() < (big ? rc.rareBig : rc.rare)) this.dropLoot(w.x - 0.3, w.y + 0.4, rollRealRare(big, Math.random, rc.items), 300); } // 122차: 도시마다
    }
    if (w.noeulAlly) { w.hp = 1; w.down = 0; w.target = null; this.noeulRetreat('hurt'); return; } // 61차 후속: 쓰러져 다시 일어나던 것 — 이제는 데리고 돌아간다 // 45차: 노을은 무릎 꿇었다가 다시 선다
    if (w.gunEater && this.shopHeat > this.time) this.gunDue = this.time + 5; // 81차: 총을 든 대식자를 쓰러뜨려도 다음이 온다
    if (w.kind === 'suturer') { w.down = 4; return; }
    // 경비병: 쓰러뜨려도 보상·카르마·영격 없음. 잠시 뒤 자리로 돌아온다
    if (w.gdef && w.duel) { w.duel = false; w.target = null; w.down = 6; this.hooks.staffDuel?.(true); return; } // 93차: 내려가려고 붙은 싸움에서 경비병이 넘어졌다
    if (w.gdef) { w.down = 25; w.warnT = 0; if (by.isPlayer) this.float(w, t().guardNoReward, '#c9c0b0'); return; }
    if (w.monkFist) { w.down = 3; return; } // 114차: 완성자는 곧 털고 일어선다
    if (w.hguard) { w.down = 6; if (by.isPlayer) this.hguardMore(); return; } // 81차: 치안 천사는 곧 털고 일어나고, 둘이 더 내려온다
    // 20차 천국: 악마를 쓰러뜨려도 보상·경험치·카르마 없음. 천사는 쓰러졌다 다시 일어난다
    if (this.realm === 'heaven' && (w.mdef || w.kind === 'angel' || w.kind === 'passer')) {
      w.down = w.kind === 'angel' ? 8 : 3;
      // 93차: 침공 악마는 경험치만 (노전 · 물건 · 카르마 없음) — 준 피해만큼 나눈다. 손님 몫은 방장이 보낸다
      if (w.invader && !w.mirror) { for (const s2 of this.sharesOf(w, by)) this.grantXp(s2, 'hellMonster', INVADE.xp); if (by.isPlayer) this.float(w, t().invadeXp, '#d8e8ff'); }
      else if (by.isPlayer && w.mdef && !w.invader) this.float(w, t().heavenNoReward, '#e8e0c8');
      return;
    } // 21차: 천국의 행인은 맞아도 죽지 않는다
    // 43차 인형병사: 처음 쓰러지면 보이지 않는 실이 끌어올려 한 번 더 선다 (보상은 두 번째에)
    if (w.mdef?.revive && !w.revived && !remoteKill) { w.revived = true; w.reviveUp = true; w.down = 2.2; this.float(w, t().puppetRise, '#e8e0d0'); return; }
    if (w.mdef) {
      if (w.deathStyle === 'split' && this.zone.hell) this.splitDeath(w, by); // 45차 → 46차 후속: 지옥 괴물은 가끔(넷에 하나쯤) 피를 뿜으며 두 동강 난다
      const f = this.zone.hell?.floor ?? 1;
      const worth = w.mdef.boss || !this.zone.hell ? 1 : fieldHpMul(f); // 101차: 들판 악마는 체력 몫만큼 경험치 · 노전 (물건 확률은 제곱근만큼)
      const mult = Math.max(1, Math.round(f * (w.mdef.boss || w.insitor ? 6 : w.elite ? 2 : 1) * (w.insitor ? 1 : worth))); // 44차: 사나운 괴물은 두 배 · 103차 인시토르는 층주만큼
      w.down = 5;
      if (w.insitor) { this.shakeT = Math.max(this.shakeT, 0.8); this.shakeA = Math.max(this.shakeA, 8); this.burst(w.x, w.y, 0xff6a2a, 40); this.hooks.insitorDown?.(); }
      if (by.gdef || by.kind === 'talus' || by.kind === 'fighter') { if (!w.mdef.boss) w.down = 1.2; this.guardKills++; } // 경비병이 잡은 만큼 곧바로 다시 채운다
      if (w.mdef.boss) { this.bossDown = true; this.bossBackT = BOSS_BACK_S; this.drawFeatures(); this.bossFallFx(w); this.hooks.bossDown(f, by.isPlayer || by.kind === 'marionette' ? 'me' : by.kind === 'remote' ? by.rinfo?.nick || by.rinfo?.name || '' : ''); }
      if (w.leader) { const pl = this.player; if (pl && Math.hypot(w.x - pl.x, w.y - pl.y) < 14) this.hooks.notice(t().packLeaderDown.replace('{n}', w.mdef.name[lang()])); for (const o of this.walkers) if (o.packLead === w) { o.packLead = undefined; if (o.down <= 0 && !o.target) o.speed *= 1.15; } }
      // 69차 기여도 나눔: 거울(손님 화면)이면 방장이 정해서 보낸다. 방장 · 혼자면 여기서 — 경험치 · 노전은 저마다 준 피해만큼
      //   (경비병 · 싸우는 영혼 몫은 아무에게도 가지 않는다), 물건은 비싼 것부터 기여 1위 · 2위 · 3위 …, 저마다 3초 동안 먼저 주울 권리
      if (w.mirror) return;
      const sh = this.sharesOf(w, by);
      if (!sh.length) { if (w.raider && this.netRole !== 'guest') this.freeLoot(w, f); return; } // 80차: 경비병이 잡은 습격 괴물 — 아무나 줍는 노전 · 물건
      for (const s2 of sh) this.grantXp(s2, 'hellMonster', mult);
      const dc = dropCfg(f); // 50차: 관리자가 층마다 고친 드랍
      const items: string[] = [];
      const wq = Math.sqrt(worth);
      for (let n = w.mdef.boss || w.insitor ? 2 : Math.random() < (w.elite ? dc.elite : dc.item) * wq ? 1 : 0; n > 0; n--) items.push(rollLoot(f, Math.random, dc.items));
      if (Math.random() < (w.mdef.boss ? dc.shardBoss : dc.shard * wq)) items.push('tshard'); // 30차 에틸라 파편 (50차: 기본 1.2% · 층주 25%)
      if (w.mdef.boss && Math.random() < 0.06) items.push('tembra'); // 88차: 층주는 낮은 확률로 에틸라 원석도
      if (f === 7) { if (w.mdef.boss) items.push('prisonkey', 'prisonkey'); else if (Math.random() < (w.elite || w.leader ? 0.18 : 0.08)) items.push('prisonkey'); } // 76차: 7층 감옥섬 괴물은 가끔 감옥문 열쇠를 (열둘에 하나쯤 · 사나운 것 · 우두머리는 더 자주 · 층주는 둘)
      if (w.leader) { for (let n = 0; n < 2; n++) items.push(rollLoot(f, Math.random, dc.items)); if (Math.random() < 0.25) items.push('tshard'); } // 54차 무리 우두머리의 작은 보물
      if (w.insitor && Math.random() < featherRate()) { items.push('ujufeather'); this.hooks.notice(t().featherDrop); this.burst(w.x, w.y, 0xb8a8ff, 36); } // 107차 우주새 깃털 (백만에 하나)
      // 22차: 지옥 괴물의 노전도 폭을 넓혀 무작위로 (최소는 그대로, 최대는 약 1.8배) · 50차: 괴물마다 고친 노전 폭
      const nr = dc.cash[w.mdef.key] ?? [w.mdef.notes[0], Math.round(w.mdef.notes[1] * 1.8)];
      const cash = Math.max(1, Math.round(rand(nr[0], Math.max(nr[0], nr[1])) * (w.mdef.boss ? 1 : f) * (w.elite ? 2.2 : 1) * (w.leader ? 4 : 1) * dc.cashMul * worth));
      this.dealLoot(w, sh, cash, true, items, w.mdef.boss ? 300 : 180);
      return;
    }
    if (w.weak === 'shade') { w.down = 2.5; return; } // 그림자는 흩어질 뿐 남기는 게 없다
    if (remoteKill) return; // 41차: 손님이 쓰러뜨린 사람의 돈은 손님 기기에 떨어진다
    // 22차: 적대 NPC가 떨어뜨리는 돈은 폭을 넓혀 무작위로 — 취객 1~4 · 불량배 2~6 · 강도 3~9 · 마피아 4~12
    // 26차 경제: 싸움 한 번에 드는 끼니값보다 조금 더 (취객 2~6 · 불량배 5~12 · 강도 12~28 · 마피아 25~60)
    // 42차: 현실의 돈은 일해서 번다 — 거리의 적이 떨어뜨리는 돈을 대략 절반으로
    // 53차: 지옥에서 쓰러진 사람(싸우는 영혼 · 망자)은 바트가 아니라 노전을 떨군다 (5층에서 싸우는 영혼이 바트를 떨궜다) · 천국에서는 아무것도 떨구지 않는다
    if (this.zone.hell) { const f = this.zone.hell.floor; this.dropCoin(w.x, w.y, Math.max(1, Math.round(rand(2, 6) * (1 + f * 0.5))), false, true); return; }
    if (this.realm === 'heaven') return;
    const amount = w.stiffBoss ? Math.round((w.owed ?? 50) * (1.5 + Math.random())) : w.kind === 'thug' ? (w.gang === 'mafia' ? rand(15, 35) : w.gang === 'robber' ? rand(7, 16) : w.gang === 'enforcer' ? rand(24, 50) : w.gang === 'boxer' ? rand(12, 25) : w.gang === 'pickpocket' ? rand(3, 8) + (w.pick?.stolen ?? 0) : w.gang === 'collector' ? rand(18, 40) + (w.pick?.stolen ?? 0) : w.weak === 'drunk' ? rand(1, 3) : rand(3, 7)) : w.tour ? touristCash() : passerCash();
    this.dropCoin(w.x, w.y, w.stiffBoss ? amount : Math.max(1, Math.round(amount * realDropCfg(cityOfZone(this.zone)).cashMul)), w.kind === 'passer'); // 122차: 도시마다 돈 배수 (떼인 일당은 그대로)
  }

  /**
   * 고문 장면 하나: 0 = 그 층의 고문(26차 — 1층 화형 · 2층 늪에 담그기 · 3층 피 흥건한 채찍질 · 4층 용광로), 1 = 바닥에 쓰러진 망자를 몽둥이로
   * (1~4층 밖은 0도 말뚝에 묶어 두고 때린다)
   */
  private addTorture(i: number, j: number, variant: number) {
    const f = this.zone.hell!.floor;
    const lying = variant === 1;
    const style: Torture['style'] = lying ? 'beat' : ({ 1: 'burn', 2: 'dunk', 3: 'whip', 4: 'furnace', 5: 'strings' } as Record<number, Torture['style']>)[f] ?? 'beat';
    const vx = i + 0.5, vy = j + 0.5, tx = i + 1.55, ty = j + 0.45;
    const vic = new Sprite(), tor = new Sprite(), spark = new Graphics(), fx = new Graphics();
    // 고문자: 그 층의 큰 괴물(1층 뼈지기 · 2층 탐식귀 · 3층 피상인 · 4층 쇠망치병)이 몽둥이를 든다
    const tm = MONSTERS[floorDef(f).torturer];
    const tlook = this.monsterLook(tm);
    const vlook: Look = { sex: 'm', build: 1, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'ash', cols: { 1: '#8a8a90', 3: '#3a3434', 4: '#2e2828', 5: '#1a1410', 6: '#7a2a22', 9: '#3a3434', 10: '#8a8a90', 12: '#7a2a22', 13: '#2a1e18', 14: '#5a5652', 15: '#140e0c' } };
    const q: Torture = { tor, vic, tcs: null, vcs: null, x: vx, y: vy, tx, ty, t: Math.random() * 2, next: 0.5 + Math.random() * 1.5, t0: -9, hitT: -9, struck: true, lying, tdir: dirFromTile(vx - tx, vy - ty, 'sw'), vdir: dirFromTile(tx - vx, ty - vy, 'se'), spark, style, fx, sink: 0, flare: 0, parts: [], splats: 0 };
    const g = new Graphics();
    const [sx, sy] = iso(vx, vy);
    const stake = () => {
      g.rect(sx - 3, sy - 66, 6, 64).fill(0x2a1c16).rect(sx - 3, sy - 66, 2, 64).fill(0x4a3628);
      g.rect(sx - 8, sy - 50, 16, 3).fill(0x3a3632);
      for (const dy of [-44, -28]) for (let k = -10; k <= 10; k += 3) g.ellipse(sx + k, sy + dy + Math.abs(k) * 0.2, 1.6, 1).stroke({ color: 0x6a6660, width: 1 });
    };
    if (style === 'beat') {
      if (!lying) stake();
      g.ellipse(sx + 8, sy + 4, 18, 6).fill({ color: 0x4a0606, alpha: 0.75 });
      g.ellipse(sx + 2, sy + 2, 9, 3).fill({ color: 0x6a0a08, alpha: 0.8 });
    } else if (style === 'burn') {
      // 화형: 말뚝 둘레에 쌓은 장작과 숯, 그을린 땅
      g.ellipse(sx, sy + 2, 30, 11).fill({ color: 0x140c08, alpha: 0.8 });
      stake();
      for (let k = 0; k < 14; k++) {
        const a = (k / 14) * Math.PI * 2, r = 12 + (k % 3) * 3, lx = sx + Math.cos(a) * r, ly = sy + Math.sin(a) * r * 0.38;
        g.poly([lx - 8, ly - 2 - (k % 2) * 4, lx + 8, ly - 5 - (k % 2) * 4, lx + 8, ly - 1 - (k % 2) * 4, lx - 8, ly + 2 - (k % 2) * 4]).fill(k % 3 ? 0x4a3020 : 0x2a1a12);
      }
    } else if (style === 'dunk' || style === 'furnace') {
      // 늪: 검은 진흙 웅덩이와 나무 교수대 / 용광로: 돌 도가니에 끓는 쇳물과 쇠 기중기 (망자를 쇠사슬로 매단다)
      const molten = style === 'furnace';
      if (molten) {
        g.ellipse(sx, sy + 3, 30, 12).fill(0x3a3634);
        g.ellipse(sx, sy + 1, 30, 11).fill(0x5a5450);
      }
      if (!molten) g.ellipse(sx, sy + 2, 31, 12).fill(0x5a4a2a);
      g.ellipse(sx, sy + 1, molten ? 25 : 28, molten ? 9 : 10).fill(molten ? 0xff7a1a : 0x16110a);
      g.ellipse(sx - 3, sy, molten ? 18 : 20, 6).fill(molten ? 0xffc04a : 0x2a2214);
      if (!molten) g.ellipse(sx - 9, sy - 2, 7, 2).fill({ color: 0x6a5a3a, alpha: 0.6 });
      if (!molten) for (const [dx, dy] of [[-22, 2], [20, 4], [-12, 8], [14, -5]]) g.ellipse(sx + dx, sy + dy, 5, 2).fill({ color: 0x4a5a2a, alpha: 0.8 });
      const post = molten ? 0x3a3a3e : 0x4a3220, post2 = molten ? 0x5a5a60 : 0x6a4a30;
      for (const dx of [-30, 30]) g.rect(sx + dx - 3, sy - 94, 6, 92).fill(post).rect(sx + dx - 3, sy - 94, 2, 92).fill(post2);
      g.rect(sx - 34, sy - 98, 68, 6).fill(post).rect(sx - 34, sy - 98, 68, 2).fill(post2);
    } else if (style === 'strings') {
      // 43차 5층 실 매달기: 두 기둥에 걸친 커다란 마리오네트 십자 막대 — 망자는 손목·목·발목이 실에 묶여 땅에서 조금 떠 있다. 발밑엔 깨진 가면
      g.ellipse(sx, sy + 3, 28, 10).fill({ color: 0x1a1820, alpha: 0.55 });
      for (const dx of [-30, 30]) g.rect(sx + dx - 3, sy - 112, 6, 110).fill(0x3a2a20).rect(sx + dx - 3, sy - 112, 2, 110).fill(0x5a4230);
      g.rect(sx - 36, sy - 116, 72, 6).fill(0x4a3424).rect(sx - 36, sy - 116, 72, 2).fill(0x6a4c34);
      g.rect(sx - 3, sy - 122, 6, 18).fill(0x4a3424).rect(sx - 18, sy - 108, 36, 4).fill(0x4a3424); // 십자 막대
      for (const [dx, dy, c] of [[-16, 4, 0xece6da], [12, 6, 0xd8d0c4], [-4, 9, 0xf2eee6]] as [number, number, number][]) {
        g.ellipse(sx + dx, sy + dy, 4, 2.4).fill(c);
        g.rect(sx + dx - 2, sy + dy - 1, 1, 1).fill(0x141014).rect(sx + dx + 1, sy + dy - 1, 1, 1).fill(0x141014);
        g.moveTo(sx + dx - 2, sy + dy + 1).lineTo(sx + dx + 2, sy + dy + 1).stroke({ color: 0xa82030, width: 1 });
      }
    } else if (style === 'whip') {
      // 채찍질: 말뚝, 흥건한 핏물
      g.ellipse(sx + 6, sy + 4, 26, 9).fill({ color: 0x4a0606, alpha: 0.8 });
      g.ellipse(sx - 4, sy + 2, 14, 5).fill({ color: 0x6a0a08, alpha: 0.85 });
      for (let k = 0; k < 9; k++) g.ellipse(sx - 24 + ((k * 37) % 50), sy - 6 + ((k * 23) % 18), 2 + (k % 3), 1 + (k % 2)).fill({ color: 0x7a0c0a, alpha: 0.8 });
      stake();
    }
    g.zIndex = vx + vy - 0.02;
    this.objects.addChild(g);
    const [ttx, tty] = iso(tx, ty);
    tor.position.set(ttx, tty); tor.zIndex = tx + ty;
    vic.position.set(sx, sy); vic.zIndex = vx + vy;
    spark.zIndex = 1e6 - 5;
    fx.zIndex = vx + vy + 0.01;
    this.objects.addChild(vic, tor, spark, fx);
    if (style === 'dunk' || style === 'furnace') {
      // 웅덩이 아래로 들어간 몸은 보이지 않게 (수면 위만 그린다)
      const m = new Graphics().rect(sx - 80, sy - 260, 160, 260 + 1).fill(0xffffff);
      this.objects.addChild(m);
      vic.mask = m;
      q.mask = m;
    }
    charSet(tlook, f === 5 ? 'saber' : 'club').then((cs) => { q.tcs = cs; });
    charSet(vlook).then((cs) => { q.vcs = cs; });
    this.tortures.push(q);
  }
  private updateTorture(dt: number) {
    const p = this.player;
    const SW = 0.55;
    for (const q of this.tortures) {
      q.t += dt;
      const [sx, sy] = iso(q.x, q.y);
      const near = Math.hypot(q.x - p.x, q.y - p.y) < 13;
      const spot = () => sfx.spot((q.x - q.y - (p.x - p.y)) * (TW / 2), (q.x + q.y - (p.x + p.y)) * (TH / 2));
      if (q.style !== 'beat') { this.tortureFx(q, dt, sx, sy); }
      if (q.free) { // 고문하던 괴물이 싸우러 나섰다: 망자만 남는다
        // 94차: 새 몸이 그려질 때까지 (최대 4초) 고문자 그림이 자리를 지킨다 — 새 몸이 움직이면 그 자리로 따라간다
        if (!q.tor.destroyed) {
          const m = q.freed;
          q.freedT = (q.freedT ?? 0) + dt;
          if (!m || m.cs || m.sprite.destroyed || q.freedT > 4) q.tor.destroy();
          else { const [mx, my] = iso(m.x, m.y); q.tor.position.set(mx, my); q.tor.zIndex = m.x + m.y; if (q.tcs) applyFrame(q.tor, frameOf(q.tcs, 'idle', m.dir, 0), 1.12 * BODY_K); }
        }
        if (q.style === 'dunk' || q.style === 'furnace') q.sink = Math.max(0, q.sink - dt * 0.8);
        if (q.vcs) applyFrame(q.vic, q.lying ? frameOf(q.vcs, 'fall', q.vdir, (q.vcs.counts.fall ?? 1) - 1) : frameOf(q.vcs, 'idle', q.vdir, 0), BODY_K);
        if (q.style === 'dunk' || q.style === 'furnace') q.vic.y = sy - 8 + q.sink * 46;
        if (q.style === 'strings') q.vic.y = sy - 10 - 3 * Math.sin(q.t * 1.7);
        if (q.spark.alpha > 0) q.spark.alpha = Math.max(0, q.spark.alpha - dt * 5);
        continue;
      }
      // 늪·용광로는 한 번 담갔다 꺼내는 데 더 오래 걸린다
      const cycle = q.style === 'dunk' || q.style === 'furnace' ? 4.2 + Math.random() * 1.6 : 1.5 + Math.random() * 1.1;
      if (q.t >= q.next) { q.t0 = q.t; q.struck = false; q.next = q.t + cycle; }
      const a = (q.t - q.t0) / SW;
      if (q.tcs) {
        const n = q.tcs.counts.swing ?? 0;
        if (a >= 0 && a < 1 && n) applyFrame(q.tor, frameOf(q.tcs, 'swing', q.tdir, Math.min(n - 1, Math.floor(a * n))), 1.12 * BODY_K);
        else applyFrame(q.tor, frameOf(q.tcs, 'idle', q.tdir, 0), 1.12 * BODY_K);
      }
      if (!q.struck && a >= 0.62) {
        q.struck = true;
        q.hitT = q.t;
        if (q.style === 'burn') { q.flare = 1; if (near) sfx.flame(spot()); }
        else if (q.style === 'dunk' || q.style === 'furnace') { if (near) { if (q.style === 'furnace') sfx.flame(spot()); else sfx.impact('blunt', spot(), false, 'pret', 0.6); } }
        else if (q.style === 'strings') { if (near) sfx.impact('blade', spot(), false, 'ash', 1.35); } // 실을 홱 잡아챈다
        else {
          if (near) sfx.impact(q.style === 'whip' ? 'blade' : 'blunt', spot(), Math.random() < 0.2, 'ash', q.style === 'whip' ? 1.2 : 0.85);
          q.spark.clear();
          for (let k = 0; k < 6; k++) { const ang = Math.random() * Math.PI * 2, l = 4 + Math.random() * 7; q.spark.moveTo(sx, sy - 30).lineTo(sx + Math.cos(ang) * l, sy - 30 + Math.sin(ang) * l * 0.7).stroke({ color: k % 2 ? 0xff3a1a : 0xffd28a, width: 1.5 }); }
          q.spark.alpha = 1;
          if (q.style === 'whip') for (let k = 0; k < 7; k++) q.parts.push({ x: sx + (Math.random() - 0.5) * 6, y: sy - 32, vx: (Math.random() - 0.3) * 60, vy: -30 - Math.random() * 40, t: 0.7, c: 0x9a0a0a, r: 1.4 });
        }
      }
      if (q.spark.alpha > 0) q.spark.alpha = Math.max(0, q.spark.alpha - dt * 5);
      if (q.vcs) {
        const since = q.t - q.hitT;
        const nh = q.vcs.counts.hit ?? 0;
        if (q.style === 'dunk' || q.style === 'furnace') {
          // 내려가 잠기고(늪은 머리까지, 용광로는 허리까지) 잠시 버틴 뒤 끌어올린다. 올라오면 몸부림
          const deep = q.style === 'dunk' ? 1.02 : 0.55;
          const u = q.t - q.t0;
          const target = u < 0.6 ? 0 : u < 1.4 ? deep * ((u - 0.6) / 0.8) : u < 2.6 ? deep : u < 3.3 ? deep * (1 - (u - 2.6) / 0.7) : 0;
          q.sink += (target - q.sink) * Math.min(1, dt * 10);
          q.vic.y = sy - 8 + q.sink * 46;
          const writhe = (u > 3.2 && u < 3.9) || (q.style === 'furnace' && q.sink > 0.2);
          if (writhe && nh) applyFrame(q.vic, frameOf(q.vcs, 'hit', q.vdir, Math.floor(q.t * 8) % nh), BODY_K);
          else applyFrame(q.vic, frameOf(q.vcs, 'idle', q.vdir, 0), BODY_K);
        } else if (q.style === 'strings') {
          // 잡아챌 때마다 실에 끌려 홱 솟았다가 축 늘어진다
          const u = q.t - q.hitT;
          const lift = u >= 0 && u < 0.55 ? 16 * Math.sin((u / 0.55) * Math.PI) : 0;
          q.vic.y = sy - 10 - lift - 3 * Math.sin(q.t * 1.7);
          if (u >= 0 && u < 0.55 && nh) applyFrame(q.vic, frameOf(q.vcs, 'hit', q.vdir, Math.min(nh - 1, Math.floor((u / 0.55) * nh))), BODY_K);
          else applyFrame(q.vic, frameOf(q.vcs, 'idle', q.vdir, 0), BODY_K);
        } else if (q.lying) {
          const nf = q.vcs.counts.fall ?? 1;
          applyFrame(q.vic, frameOf(q.vcs, 'fall', q.vdir, nf - 1), BODY_K);
          q.vic.y = sy - (since < 0.12 ? 2 : 0);
        } else {
          const burning = q.style === 'burn' && q.flare > 0.25;
          if ((since < 0.35 || burning) && nh) applyFrame(q.vic, frameOf(q.vcs, 'hit', q.vdir, burning ? Math.floor(q.t * 7) % nh : Math.min(nh - 1, Math.floor((since / 0.35) * nh))), BODY_K);
          else applyFrame(q.vic, frameOf(q.vcs, 'idle', q.vdir, 0), BODY_K);
        }
      }
    }
  }
  /** 26차: 층마다 다른 고문의 움직이는 부분 — 불길 · 진흙 거품 · 쇳물 불티 · 채찍 줄과 핏방울 */
  private tortureFx(q: Torture, dt: number, sx: number, sy: number) {
    const g = q.fx;
    g.clear();
    const T = this.time;
    if (q.style === 'burn') {
      q.flare = Math.max(0, q.flare - dt * 0.7);
      const h = 16 + q.flare * 26;
      for (let k = 0; k < 9; k++) {
        const ox = (k - 4) * 4.2, ph = T * 9 + k * 1.7, hh = h * (0.55 + 0.45 * Math.abs(Math.sin(ph))) * (1 - Math.abs(k - 4) * 0.08);
        const bx = sx + ox, by = sy - 2;
        g.poly([bx - 5, by, bx + 5, by, bx + Math.sin(ph) * 2, by - hh]).fill({ color: 0xd83a12, alpha: 0.85 });
        g.poly([bx - 3, by, bx + 3, by, bx + Math.sin(ph + 1) * 1.5, by - hh * 0.66]).fill({ color: 0xffa030, alpha: 0.9 });
        g.poly([bx - 1.5, by, bx + 1.5, by, bx, by - hh * 0.35]).fill({ color: 0xfff0a0, alpha: 0.9 });
      }
      g.ellipse(sx, sy - 10, 26 + q.flare * 10, 16 + q.flare * 6).fill({ color: 0xff7a1a, alpha: 0.1 + q.flare * 0.1 });
      if (Math.random() < dt * (6 + q.flare * 20)) q.parts.push({ x: sx + (Math.random() - 0.5) * 20, y: sy - 10, vx: (Math.random() - 0.5) * 14, vy: -30 - Math.random() * 30, t: 1.2, c: Math.random() < 0.5 ? 0xffb040 : 0x5a4a44, r: 1.1 });
    } else if (q.style === 'dunk') {
      if (q.sink > 0.4 && Math.random() < dt * 8) q.parts.push({ x: sx + (Math.random() - 0.5) * 16, y: sy, vx: 0, vy: -3, t: 0.5, c: 0x5a5236, r: 1.6, ring: true });
      if (q.sink < 0.2 && q.t - q.t0 > 3 && q.t - q.t0 < 4.5 && Math.random() < dt * 10) q.parts.push({ x: sx + (Math.random() - 0.5) * 8, y: q.vic.y - 20 - Math.random() * 20, vx: 0, vy: 40, t: 0.4, c: 0x3a3220, r: 1.2 });
      const ropeTop = sy - 94, head = q.vic.y - 46 * BODY_K;
      g.moveTo(sx, ropeTop).lineTo(sx, head).stroke({ color: 0x8a7a5a, width: 1.5 });
      g.ellipse(sx, sy + 1, 25 * (0.9 + 0.1 * Math.sin(T * 2)), 9).stroke({ color: 0x4a4228, width: 1, alpha: 0.6 });
    } else if (q.style === 'furnace') {
      const glow = 0.25 + q.sink * 0.9;
      g.ellipse(sx, sy - 6, 34, 18).fill({ color: 0xff6a1a, alpha: 0.08 + glow * 0.12 });
      if (Math.random() < dt * (5 + q.sink * 40)) q.parts.push({ x: sx + (Math.random() - 0.5) * 30, y: sy, vx: (Math.random() - 0.5) * 50, vy: -40 - Math.random() * 60, t: 0.9, c: Math.random() < 0.6 ? 0xffd060 : 0xff6a1a, r: 1.2 });
      if (q.sink > 0.3 && Math.random() < dt * 6) q.parts.push({ x: sx + (Math.random() - 0.5) * 12, y: sy - 20, vx: (Math.random() - 0.5) * 8, vy: -22, t: 1.6, c: 0x4a4444, r: 3, smoke: true });
      const top = sy - 94, head = q.vic.y - 46 * BODY_K;
      for (let y = top; y < head; y += 4) g.ellipse(sx + (Math.floor((y - top) / 4) % 2 ? 1 : -1), y, 1.6, 2.2).stroke({ color: 0x6a6660, width: 1 });
    } else if (q.style === 'strings') {
      // 십자 막대에서 내려온 실 다섯 가닥: 머리 · 두 손목 · 두 발목 (바람에 흔들리고, 잡아챌 때 팽팽해진다)
      const top = sy - 108, vy = q.vic.y, k = BODY_K;
      const taut = q.t - q.hitT < 0.4 ? 0 : 1;
      const pts: [number, number, number][] = [[0, -46 * k, -2], [-9 * k, -28 * k, -16], [9 * k, -28 * k, 16], [-4 * k, -2, -10], [4 * k, -2, 10]];
      for (const [dx, dy, ax] of pts) {
        const ex = sx + dx, ey = vy + dy, mx = (sx + ax + ex) / 2 + Math.sin(T * 1.3 + ax) * 2 * taut;
        g.moveTo(sx + ax, top).quadraticCurveTo(mx, (top + ey) / 2, ex, ey).stroke({ color: 0xece8e0, width: 1, alpha: 0.85 });
      }
    } else if (q.style === 'whip') {
      // 채찍: 휘두르는 동안 고문자 손에서 망자 등으로 휘어 들어가는 줄
      const u = (q.t - q.t0) / 0.55;
      if (u >= 0.2 && u < 1.1 && !q.free) {
        const [hx, hy] = iso(q.tx, q.ty);
        const k = Math.min(1, (u - 0.2) / 0.5);
        const ex = hx + (sx - hx) * k, ey = hy - 34 + (sy - 30 - (hy - 34)) * k;
        const cx = (hx + ex) / 2, cy = Math.min(hy, sy) - 58 + k * 30;
        g.moveTo(hx, hy - 34).quadraticCurveTo(cx, cy, ex, ey).stroke({ color: 0x2a1a12, width: 1.6 });
      }
    }
    // 불티 · 거품 · 핏방울 · 연기
    for (let k = q.parts.length - 1; k >= 0; k--) {
      const pt = q.parts[k];
      pt.t -= dt;
      if (pt.t <= 0) { q.parts.splice(k, 1); continue; }
      pt.x += pt.vx * dt; pt.y += pt.vy * dt;
      if (!pt.ring && !pt.smoke && q.style === 'whip') pt.vy += 160 * dt;
      if (pt.ring) g.ellipse(pt.x, pt.y, pt.r * (2 - pt.t * 2), pt.r * (1 - pt.t)).stroke({ color: pt.c, width: 1, alpha: Math.min(1, pt.t * 3) });
      else g.circle(pt.x, pt.y, pt.smoke ? pt.r * (2.2 - pt.t) : pt.r).fill({ color: pt.c, alpha: Math.min(pt.smoke ? 0.4 : 1, pt.t * 2) });
    }
  }

  /** 미납귀: 빚이 남아 있으면 나타나 따라다니고, 미납귀 몫의 노전으로 달려가 문다. 다 갚으면 흐려지며 돌아간다 */
  private updateHound(dt: number) {
    const p = this.player;
    const debt = this.hooks.debt();
    if (debt > 0 && !this.hound && !this.dead) {
      this.hound = new Hound(p.x - 1.2, p.y + 0.6);
      this.objects.addChild(this.hound.view);
    }
    const hd = this.hound;
    if (!hd) return;
    if (debt <= 0 && !hd.leaving) {
      hd.leaving = true;
      for (const c of this.coins) c.claimed = false;
    }
    let mx = 0, my = 0;
    if (hd.leaving) {
      hd.view.alpha -= dt * 0.8;
      mx = -1.6 * dt; my = -1.6 * dt;
      if (hd.view.alpha <= 0) { hd.destroy(); this.hound = null; return; }
    } else {
      let tgt: Coin | null = null, best = 30;
      for (const c of this.coins) if (c.claimed) { const d = Math.hypot(c.x - hd.x, c.y - hd.y); if (d < best) { best = d; tgt = c; } }
      if (tgt) {
        const dx = tgt.x - hd.x, dy = tgt.y - hd.y, d = Math.hypot(dx, dy);
        const step = 5.2 * dt;
        if (d <= Math.max(0.35, step)) {
          const take = Math.min(tgt.amount, this.hooks.debt());
          this.hooks.debtEat(take);
          tgt.amount -= take;
          sfx.thud(sfx.spot(hd.x - p.x, hd.y - p.y));
          if (tgt.amount <= 0) { tgt.sprite.destroy(); this.coins.splice(this.coins.indexOf(tgt), 1); }
          else tgt.claimed = false; // 빚보다 많이 떨어지면 남은 것은 내 몫
        } else { mx = (dx / d) * step; my = (dy / d) * step; }
      } else {
        // 내 뒤 한 칸 반쯤에서 따라온다. 너무 멀어지면 가까이 다시 나타난다
        const tx = p.x - 1.1, ty = p.y + 0.9;
        const dx = tx - hd.x, dy = ty - hd.y, d = Math.hypot(dx, dy);
        if (d > 16) { hd.x = tx; hd.y = ty; }
        else if (d > 0.6) { const step = Math.min(d, Math.max(3, d * 1.6) * dt); mx = (dx / d) * step; my = (dy / d) * step; }
      }
    }
    hd.x += mx; hd.y += my;
    const [sx, sy] = iso(hd.x, hd.y);
    hd.view.position.set(Math.round(sx), Math.round(sy));
    hd.view.zIndex = hd.x + hd.y;
    hd.pose(dt, Math.hypot(mx, my) > 1e-4, mx - my);
  }

  /**
   * 35차: 떨어진 돈·물건이 주울 수 없는 곳(숲·늪·벽 너머)에 놓이던 것 — 떨어질 칸이 막혔거나 내 발로 닿지 않으면
   * 가까운 바닥 중 내가 걸어갈 수 있는 곳으로 옮긴다 (없으면 내 발밑)
   */
  private reachableSpot(x: number, y: number, ox: number, oy: number): [number, number] {
    const p = this.player, z = this.zone;
    const pi = Math.floor(p.x), pj = Math.floor(p.y);
    const ti = Math.floor(x + ox), tj = Math.floor(y + oy);
    // 내 발에서 퍼져 나가는 바닥 (떨어진 곳 둘레까지만, 많아야 4000칸)
    const seen = new Set<number>();
    const far = Math.max(Math.abs(ti - pi), Math.abs(tj - pj)) + 8;
    if (walkable(z, pi, pj)) {
      const q = [pj * z.W + pi]; seen.add(q[0]);
      for (let h = 0; h < q.length && seen.size < 4000; h++) {
        const i = q[h] % z.W, j = (q[h] - i) / z.W;
        for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const ni = i + a, nj = j + c, k = nj * z.W + ni;
          if (seen.has(k) || !walkable(z, ni, nj) || Math.max(Math.abs(ni - pi), Math.abs(nj - pj)) > far) continue;
          seen.add(k); q.push(k);
        }
      }
    }
    const capped = seen.size >= 4000 || !seen.size;
    const ok = (i: number, j: number) => walkable(z, i, j) && (capped || seen.has(j * z.W + i));
    if (ok(ti, tj)) return [x, y];
    for (let r = 1; r <= 6; r++) {
      const ring: [number, number, number][] = [];
      for (let a = -r; a <= r; a++) for (let c = -r; c <= r; c++) if (Math.max(Math.abs(a), Math.abs(c)) === r) ring.push([ti + a, tj + c, a * a + c * c + Math.hypot(ti + a - pi, tj + c - pj) * 0.15]);
      ring.sort((u, v) => u[2] - v[2]);
      for (const [i, j] of ring) if (ok(i, j)) return [i + 0.5 - ox, j + 0.5 - oy];
    }
    return [p.x - ox + 0.1, p.y - oy + 0.1];
  }

  private dropCoin(x: number, y: number, amount: number, fromVictim: boolean, notes = false) {
    [x, y] = this.reachableSpot(x, y, 0.3, 0.15);
    const g = new Graphics();
    g.ellipse(0, 0, 6, 2.6).fill({ color: 0x000000, alpha: 0.35 });
    if (notes) {
      // 노전: 붉고 누런 종이돈 몇 장
      for (const [dx, dy, c] of [[-3, -2, 0xb8302a], [2, -2, 0xd9a03a], [0, -4, 0xc94a2a]] as const) g.rect(dx - 3, dy - 1.5, 6, 3).fill(c).stroke({ color: 0x3a1410, width: 0.6 });
    } else for (const [dx, dy, c] of [[-2, -1, 0xc9a23e], [2, -1, 0xe0b437], [0, -3, 0xf2d27a]] as const) g.ellipse(dx, dy, 3, 1.6).fill(c).stroke({ color: 0x6b4a1c, width: 0.6 });
    const cx = x + 0.3, cy = y + 0.15;
    const [sx, sy] = iso(cx, cy);
    g.position.set(sx, sy);
    g.zIndex = cx + cy - 0.4;
    this.objects.addChild(g);
    // 빚이 있으면 떨어진 노전은 미납귀 몫 (내가 먼저 밟아도 못 줍는다)
    const claimed = notes && !!this.zone.hell && this.hooks.debt() > 0;
    if (claimed) g.circle(0, -9, 2.2).fill({ color: 0xff3a1a, alpha: 0.85 });
    this.coins.push({ x: cx, y: cy, amount, sprite: g, fromVictim, life: 120, notes, claimed });
  }

  // ───────────────────────── 50차 위험한 땅 ─────────────────────────
  // 화염길 · 용암길 · 가시밭길은 걸을수록 다치고, 물가(용암 강 · 늪 · 핏물 · 쇳물)는 더 아프다. 그 너머 깊은 곳은 죽음 —
  // 지옥인들이 가까운 마을로 가려고 일부러 뛰어드는 길이다. 스스로 죽은 것은 씻김 횟수에 들지 않는다
  private wadeSink = 0;
  private drownT = 0;
  private hzAcc = 0;
  /** 지금 밟은 땅: 0 없음 · 1 화염길 · 2 용암길 · 3 가시밭길 · 4 물가 · 5 깊은 물 */
  private hzKind = 0;
  private hzSaid = new Set<number>();
  private wadeRing: Graphics | null = null;
  private updateHazard(dt: number, p: Walker) {
    const h = this.zone.hell!, ZW = this.zone.W;
    const i = Math.floor(p.x), j = Math.floor(p.y), inMap = i >= 0 && j >= 0 && i < ZW && j < this.zone.H, k = j * ZW + i;
    const dp = inMap ? h.deep?.[k] ?? 0 : 0, hk = inMap ? h.hazard?.[k] ?? 0 : 0;
    const kind = this.dead || this.invisible ? 0 : dp >= 2 ? 5 : dp === 1 ? 4 : hk;
    this.hzKind = kind;
    const th = floorDef(h.floor).theme;
    const sinkTo = kind === 5 ? 9 + Math.min(1, this.drownT / 0.7) * 24 : kind === 4 ? 6 : 0;
    this.wadeSink += (sinkTo - this.wadeSink) * Math.min(1, dt * 9);
    // 발목을 덮는 물빛 (물에 들어가 있는 동안)
    if (this.wadeSink > 0.5 && !this.dead) {
      if (!this.wadeRing) {
        const col = th === 'swamp' ? 0x24302a : th === 'mask' ? 0x14121a : th === 'mirror' ? 0xa8b0bc : th === 'prison' ? 0x06080c : th === 'forest' ? 0x0a0e08 : th === 'clock' ? 0x4a525c : th === 'rot' ? 0x3a3214 : th === 'archive' ? 0x0c0c1e : th === 'palace' ? 0x242a32 : th === 'abyss' ? 0x06040e : th === 'forge' ? 0xff9a2a : th === 'market' ? 0xb8140e : 0xff6a1a;
        const g = new Graphics(); g.ellipse(0, 0, 15, 6).fill({ color: col, alpha: 0.92 }); g.ellipse(0, -1, 11, 4).stroke({ color: th === 'swamp' || th === 'mask' || th === 'prison' || th === 'forest' ? 0x6a7a70 : th === 'mirror' || th === 'clock' || th === 'palace' ? 0xeef2f8 : th === 'rot' ? 0x8a8a3a : th === 'archive' ? 0x4a4a7a : th === 'abyss' ? 0x9a6aff : 0xffe08a, width: 1.2, alpha: 0.8 });
        g.eventMode = 'none'; this.objects.addChild(g); this.wadeRing = g;
      }
      const [sx, sy] = iso(p.x, p.y);
      this.wadeRing.position.set(sx, sy + 2); this.wadeRing.zIndex = p.x + p.y + 0.02;
      this.wadeRing.scale.set(1 + Math.sin(this.time * 6) * 0.05);
    } else if (this.wadeRing) { this.wadeRing.destroy(); this.wadeRing = null; }
    // 둘레의 화염길 · 용암길에서 불티가 튄다
    if (Math.random() < dt * 6) {
      const a = i + Math.floor(Math.random() * 15) - 7, b = j + Math.floor(Math.random() * 15) - 7, v = a >= 0 && b >= 0 && a < ZW && b < this.zone.H ? h.hazard?.[b * ZW + a] ?? 0 : 0;
      if (v === 1 || v === 2) { const [sx, sy] = iso(a + Math.random(), b + Math.random()); for (let n = 0; n < 3; n++) this.sparks.push({ x: sx, y: sy, vx: (Math.random() - 0.5) * 24, vy: -70 - Math.random() * 50, t: 0.35 + Math.random() * 0.25, col: Math.random() < 0.5 ? 0xffb02a : v === 2 && th === 'market' ? 0xff3a2a : 0xff6a1a }); }
    }
    if (!kind || this.hooks.shielded?.()) { this.drownT = 0; this.hzAcc = 0; return; } // 71차: 로고 동안 무적
    const L = t();
    if (!this.hzSaid.has(kind)) {
      this.hzSaid.add(kind);
      const msg = kind === 5 ? '' : kind === 4 ? (L.hzShore as Record<string, string>)[th] ?? L.hzShore.ash : [L.hzFire, L.hzLava, L.hzThorn][kind - 1];
      if (msg) this.hooks.notice(msg);
    }
    if (kind === 5) {
      this.drownT += dt;
      p.path = p.path.slice(0, 1);
      if (this.drownT > 0.7) { this.drownT = 0; this.die('suicide'); }
      return;
    }
    this.drownT = 0;
    const rate = (kind === 4 ? 0.07 : kind === 2 ? 0.035 : kind === 1 ? 0.028 : 0.018) * (1 - Math.min(0.9, this.gear.hazard ?? 0)); // 1초에 체력의 몫
    this.hzAcc += p.maxHp * rate * dt;
    const hot = kind === 1 || kind === 2 || (kind === 4 && th !== 'swamp' && th !== 'mask' && th !== 'mirror' && th !== 'prison');
    if (hot && Math.random() < dt * 10) { const [sx, sy] = iso(p.x, p.y); this.sparks.push({ x: sx + (Math.random() - 0.5) * 16, y: sy - Math.random() * 6, vx: (Math.random() - 0.5) * 20, vy: -30 - Math.random() * 40, t: 0.4 + Math.random() * 0.3, col: Math.random() < 0.5 ? 0xffb02a : 0xff6a1a }); }
    const chunk = Math.max(1, Math.round(p.maxHp * 0.02));
    if (this.hzAcc >= chunk) {
      const n = Math.floor(this.hzAcc);
      this.hzAcc -= n;
      p.hp -= n; p.hurtT = 0.12;
      this.float(p, `-${n}`, kind === 3 ? '#e8dcc0' : '#ff8a4a');
      this.hooks.hp(Math.max(0, p.hp), p.maxHp);
      if (p.hp <= 0) this.die('suicide');
    }
  }

  /** 78차: 화염길 · 용암길 · 가시밭은 싸우는 영혼 · 경비병 · 괴물도 태운다 (예전엔 다치지 않는 것처럼 보였다).
   *  그것으로 쓰러지면 금방 다시 (괴물은 1초 · 경비병 · 싸우는 영혼도 곧). 층주 · 필드 보스는 빼고 (용암으로 꾀어 잡는 것을 막는다) */
  private npcHzT = 0;
  private updateNpcHazard(dt: number) {
    const h = this.zone.hell; if (!h?.hazard) return;
    this.npcHzT += dt;
    if (this.npcHzT < 0.25) return;
    const st = this.npcHzT; this.npcHzT = 0;
    const ZW = this.zone.W;
    for (const w of this.walkers.slice()) {
      if (w.isPlayer || w.mirror || w.rid || w.down > 0 || w.fly || w.drift || (w.hover ?? 0) > 0.5) continue;
      if (!(w.mdef || w.gdef || w.kind === 'fighter') || w.mdef?.boss || w.fb) continue;
      const i = Math.floor(w.x), j = Math.floor(w.y);
      if (i < 0 || j < 0 || i >= ZW || j >= this.zone.H) continue;
      const kind = h.hazard[j * ZW + i] ?? 0;
      if (kind < 1 || kind > 3) { w.hzAcc = 0; continue; }
      const rate = kind === 2 ? 0.035 : kind === 1 ? 0.028 : 0.018; // 내 몸과 같은 몫 (1초에 최대 체력의)
      w.hzAcc = (w.hzAcc ?? 0) + w.maxHp * rate * st;
      if ((kind === 1 || kind === 2) && Math.random() < 0.5) { const [sx, sy] = iso(w.x, w.y); this.sparks.push({ x: sx + (Math.random() - 0.5) * 14, y: sy - Math.random() * 6, vx: (Math.random() - 0.5) * 20, vy: -30 - Math.random() * 40, t: 0.4 + Math.random() * 0.3, col: kind === 2 ? 0xff7a2a : 0xffb04a }); }
      const chunk = Math.max(1, Math.round(w.maxHp * 0.04));
      if (w.hzAcc < chunk) continue;
      const n = Math.floor(w.hzAcc); w.hzAcc -= n;
      w.hp -= n; w.hurtT = 0.12;
      if (Math.hypot(w.x - this.player.x, w.y - this.player.y) < 14) this.float(w, `-${n}`, kind === 3 ? '#e8dcc0' : '#ff8a4a');
      if (w.hp <= 0) { w.hp = 0; this.knockDown(w, w); w.down = Math.min(w.down, 1); w.hzDead = true; }
    }
  }
  /** 50차: 지옥의 사도 오르멧에게 베인다 (은행원에게 손을 댄 값 · 씻김에 들지 않는다) */
  slain() { if (!this.dead) { this.shakeT = Math.max(this.shakeT, 0.5); this.shakeA = Math.max(this.shakeA, 6); this.die('oremet'); } }
  private die(cause: 'car' | 'beaten' | 'suicide' | 'oremet' | 'starve') {
    if (this.camp) this.campStop(); // 78차: 모포를 덮은 채 쓰러지면 모포부터 걷는다 (몸이 안 보이는 채 남지 않게)
    // 55차 선한 현실인: 사람에게 쓰러질 때 부활 (24시간에 한 번, 신앙이 높을수록)
    if (!this.dead && cause === 'beaten' && this.realm === 'real' && !this.zone.interior && this.lastHitBy && this.combatT < 3 && this.hooks.pkResurrect?.()) { this.faithRise(); return; }
    if (!this.dead && cause === 'beaten' && this.zone.hell && this.hooks.hellSave?.()) { this.faithRise(t().hellSaved); return; } // 78차 지옥에서도 아주 드물게 (30분에 한 번)
    sfx.thud(sfx.spot(0, 0));
    if (!this.dead && this.realm === 'real' && this.time - this.eaterHitAt < 3) { const k = this.hooks.eaterKill?.(); if (k) this.dropOnDeath(0, k); } // 55차: 대식자에게 쓰러지면 장비 하나를 떨군다
    if (!this.dead && (this.realm === 'real' || this.zone.hell) && !this.crusade) { const k = this.hooks.karmaDrop?.(); if (k) this.dropOnDeath(0, k); } // 114차: 악업이 무거우면 장비 하나를 떨군다 (PK 패널티)
    if (cause === 'beaten' && this.lastHitBy && this.combatT < 3) this.hooks.pvpDown(this.lastHitBy, Math.floor(this.hooks.cash()), this.criminalT > 0);
    if (this.dead) return;
    this.dead = true;
    const p = this.player;
    p.hp = 0;
    p.path = [];
    p.target = null;
    p.pend = null;
    p.act = { anim: 'fall', t: 0 };
    this.stopWork();
    this.hooks.hp(0, p.maxHp);
    for (const w of this.walkers) if (w.target === p) w.target = null;
    setTimeout(() => this.hooks.died(this.zone.hell ? (cause === 'suicide' || cause === 'oremet' ? cause : 'hell') : cause === 'suicide' || cause === 'oremet' ? 'beaten' : cause), 1100); // 116차 starve: 현실에서 굶어 죽음 (지옥은 'hell')
  }

  /** 55차: 빛 속에서 다시 일어선다 (체력 30% · 10초 동안 사람의 공격이 닿지 않는다) */
  private faithRise(line?: string) {
    const p = this.player;
    p.hp = Math.max(1, Math.round(p.maxHp * 0.3));
    p.path = []; p.target = null; p.pend = null;
    p.act = { anim: 'fall', t: 0 }; p.down = 1.8;
    this.hooks.hp(p.hp, p.maxHp);
    this.wardUntil = this.time + 10;
    this.lastHitBy = null;
    for (const w of this.walkers) if (w.target === p && w.kind === 'remote') w.target = null;
    const [bx, by] = iso(p.x, p.y);
    for (let n = 0; n < 26; n++) { const a = Math.random() * Math.PI * 2, v = 30 + Math.random() * 60; this.sparks.push({ x: bx + Math.cos(a) * 10, y: by - 30 - Math.random() * 40, vx: Math.cos(a) * v * 0.4, vy: -40 - Math.random() * 60, t: 0.9, col: 0xfff0b0 }); }
    this.float(p, line ?? t().faithRise, '#fff0b0');
    sfx.chime();
  }
  /** 55차: 실내에서 칠 수 있는 상대 — 이벤트로 나온 이들만 (쫓아 들어온 대식자 · 강도 · 대련 상대 · 괴물 · 나를 노리는 이) */
  private eventFoe(w: Walker) {
    if (w.kind === 'remote' || w.kind === 'passer' || w.kind === 'clerk' || w.kind === 'soul' || w.kind === 'vendor' || w.kind === 'elder') return w.target === this.player && w.kind !== 'remote';
    return w.kind === 'suturer' || w.kind === 'thug' || !!w.spar || !!w.mdef || w.target === this.player;
  }

  // ───────── 55차 오르멧: 땅 위를 한 뼘 떠서 스쳐 간다 ─────────
  /** 화면 밖 한쪽에서 나와 내 곁(두세 칸)을 지나 반대쪽 화면 밖으로 사라진다. 길을 따르지 않고 곧게 미끄러진다 */
  spawnOremet(): boolean {
    if (!this.zone.hell || this.zone.interior || this.dead || this.walkers.some((w) => w.kind === 'oremet')) return false;
    const p = this.player;
    const ok = (i: number, j: number) => i >= 1 && j >= 1 && i < this.zone.W - 1 && j < this.zone.H - 1;
    for (let n = 0; n < 16; n++) {
      const a = Math.random() * Math.PI * 2, ux = Math.cos(a), uy = Math.sin(a), side = (Math.random() < 0.5 ? 1 : -1) * (1.6 + Math.random() * 1.2);
      const si = Math.floor(p.x - ux * 13 - uy * side), sj = Math.floor(p.y - uy * 13 + ux * side);
      const ei = Math.floor(p.x + ux * 14 - uy * side), ej = Math.floor(p.y + uy * 14 + ux * side);
      if (!ok(si, sj) || !ok(ei, ej)) continue;
      const w = this.makeWalker(OREMET_LOOK, si, sj, 'oremet', 'greatsword');
      w.drift = true; w.speed = 1.25; w.maxHp = w.hp = 1e9; w.wait = 1e9; w.size = 1.08;
      w.omEnd = [ei + 0.5, ej + 0.5];
      w.dir = dirFromTile(ux, uy, 'se');
      this.giveWings(w, 0x0b0a10); w.wingK = 1.15;
      const sh = new Graphics().ellipse(0, 0, 15, 5).fill({ color: 0x000000, alpha: 0.32 });
      sh.eventMode = 'none'; this.objects.addChild(sh); w.hshadow = sh;
      w.sprite.alpha = 0;
      this.walkers.push(w);
      return true;
    }
    return false;
  }
  /** 곧게 미끄러져 간다 · 가까이 지날 때 가끔 한마디 · 끝에 닿으면 흐려지며 사라진다 */
  private thinkOremet(w: Walker, dt: number) {
    if (w.omCut !== undefined) { this.oremetCutting(w, dt); return; }
    const e = w.omEnd!;
    const dx = e[0] - w.x, dy = e[1] - w.y, d = Math.hypot(dx, dy);
    w.sprite.alpha = Math.min(1, w.sprite.alpha + dt * 1.2);
    if (d < 0.3) { w.sprite.alpha = Math.max(0, w.sprite.alpha - dt * 3); if (w.sprite.alpha <= 0.02) this.removeWalker(w); return; }
    if (d < 3) w.sprite.alpha = Math.min(w.sprite.alpha, d / 3);
    const v = w.speed * dt;
    w.x += (dx / d) * Math.min(v, d); w.y += (dy / d) * Math.min(v, d);
    w.dir = dirFromTile(dx, dy, w.dir);
    const pd = Math.hypot(this.player.x - w.x, this.player.y - w.y);
    if (pd < 4 && !w.bubble && !w.omSaid) { w.omSaid = true; if (Math.random() < 0.5) this.bubble(w, t().oremetPass[Math.floor(Math.random() * t().oremetPass.length)]); }
  }
  /** 치면: 눈 깜짝할 새 곁으로 와서 세 번 벤다 — 마지막 칼에 쓰러진다 */
  private oremetStrike(w: Walker) {
    if (w.omCut !== undefined || this.dead) return;
    const p = this.player;
    p.target = null; p.path = []; p.pend = null;
    const d = Math.hypot(p.x - w.x, p.y - w.y);
    if (d > 1.3) { // 검은 잔상을 남기며 곁으로
      const [ax, ay] = iso(w.x, w.y);
      const ux = (p.x - w.x) / d, uy = (p.y - w.y) / d;
      w.x = p.x - ux * 1.05; w.y = p.y - uy * 1.05;
      const [bx, by] = iso(w.x, w.y);
      for (let k = 0; k < 14; k++) { const q = k / 13; this.sparks.push({ x: ax + (bx - ax) * q, y: ay + (by - ay) * q - 30, vx: 0, vy: -8, t: 0.4, col: 0x2a1838 }); }
    }
    w.dir = dirFromTile(p.x - w.x, p.y - w.y, w.dir, false);
    w.omCut = 0; w.omT = 0.12;
    this.bubble(w, t().oremetCutLine[Math.floor(Math.random() * t().oremetCutLine.length)]);
  }
  private oremetCutting(w: Walker, dt: number) {
    const p = this.player;
    w.omT = (w.omT ?? 0) - dt;
    if (w.omT > 0 || this.dead) return;
    w.omCut = (w.omCut ?? 0) + 1;
    w.dir = dirFromTile(p.x - w.x, p.y - w.y, w.dir, false);
    w.act = { anim: 'heavy', t: 0 };
    const [sx, sy] = iso(p.x, p.y);
    sfx.impact('blade', this.spotOf(p), w.omCut === 3, this.bodyOf(p), 1, 1);
    p.flashT = 0.08; p.hurtT = 0.2;
    if (!p.act || p.act.anim === 'hit') p.act = { anim: 'hit', t: 0 };
    for (let n = 0; n < 12; n++) { const a = Math.random() * Math.PI * 2, v = 60 + Math.random() * 80; this.sparks.push({ x: sx, y: sy - 26, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6, t: 0.25, col: n % 3 ? 0xd8d0f0 : 0xff3a2a }); }
    this.shakeT = Math.max(this.shakeT, 0.18); this.shakeA = Math.max(this.shakeA, 3 + w.omCut * 2);
    p.hp = Math.max(0, Math.round(p.hp * (w.omCut === 3 ? 0 : 0.45)));
    this.hooks.hp(p.hp, p.maxHp);
    if (w.omCut >= 3) { w.omCut = undefined; w.omSaid = true; this.die('oremet'); return; }
    w.omT = 0.26;
  }

  /** 50차: 머리 위 말풍선 보기 (영혼 설정에서 끄면 남의 말은 머리 위에 뜨지 않는다 — 내 말 · 대화창은 그대로) */
  private showBubbles = (() => { try { return localStorage.getItem('heavensmanual.bubbles') !== '0'; } catch { return true; } })();
  setBubbles(on: boolean) {
    this.showBubbles = on;
    if (!on) for (const w of this.walkers) if (!w.isPlayer && w.bubble) { w.bubble.destroy(); w.bubble = undefined; }
  }
  /**
   * 50차 혼잣말: 시장 상인 · 지옥 영혼 · 경비병 · 천국 천사 · 잠든 사람 · 노인 · 환생관이 가끔 한마디.
   * 상인끼리는 겹치지 않게 한 번에 한 사람만, 한 번 떠들면 15~35초 쉰다 (서큐버스는 따로 자주)
   */
  private mutterT = 6;
  private mutter(w: Walker, dt: number) {
    const key = w.mut ? w.mut : w.vendMut ? w.vendMut : w.kind === 'vendor' ? (w.vend === 'succubus' || w.vend === 'massage' || w.vend === 'bar' || w.vend === 'street' || w.vend === 'heaven' ? '' : w.vend ?? '') : w.kind === 'soul' || w.kind === 'guard' || w.kind === 'angel' || w.kind === 'sleeper' || w.kind === 'elder' || w.kind === 'officer' || w.kind === 'pashar' || w.kind === 'clerk' ? w.kind : '';
    if (!key) return;
    const M = { ...(t().mutter as Record<string, string[]>), ...(t().mutter53 as Record<string, string[]>), ...(t().mutter54 as Record<string, string[]>), ...(t().mutter90 as Record<string, string[]>), ...(t().mutter92 as Record<string, string[]>), ...(t().mutter99 as Record<string, string[]>), ...(t().mutter100 as Record<string, string[]>) };
    if (key === 'soul' && this.realm !== 'hell') return; // 92차: '여기가 몇 층이었지' 같은 지옥 영혼의 말은 지옥에서만
    const pool = M[w.mut ? w.mut : w.vendMut ? w.vendMut : w.kind === 'clerk' ? (this.zone.interior?.kind === 'atone' ? 'ahigh' : `clerk_${this.realm}`) : w.kind === 'guard' && this.zone.hell ? 'hguard' : key];
    if (!pool?.length) return;
    if (w.lines && !w.lines.length) return; // 52차: 나눌 줄이 모자라 몫이 없는 이는 조용히 일만 한다
    if (this.mutterT > 0) return;
    if (Math.random() > dt * 0.25) return;
    if (Math.hypot(this.player.x - w.x, this.player.y - w.y) > 10) return;
    this.mutterT = this.zone.interior?.kind === 'hpalace' ? 6 + Math.random() * 8 : 15 + Math.random() * 20; // 51차: 지붕 빌딩 안은 일하는 천사가 많아 자주
    this.bubble(w, this.lineOf(w, pool));
  }
  /** 52차: 그 사람 몫의 혼잣말 하나 (몫이 정해졌으면 그 안에서) */
  private lineOf(w: Walker, pool: string[]) {
    const ls = w.lines?.filter((k) => k < pool.length);
    const cand = ls?.length ? ls : pool.map((_, k) => k);
    // 92차: 같은 말이 겹치지 않게 — 방금 누가 한 말(최근 열둘)은 빼고, 다 했으면 처음부터
    const fresh = cand.filter((k) => !this.saidRecent.includes(pool[k]));
    const pickFrom = fresh.length ? fresh : cand;
    const line = pool[pickFrom[Math.floor(Math.random() * pickFrom.length)]];
    this.saidRecent.push(line); if (this.saidRecent.length > 12) this.saidRecent.shift();
    return line;
  }
  private saidRecent: string[] = [];
  /** 52차: 같은 무리(mut)의 사람들이 혼잣말을 나눠 갖는다 — 두 사람이 같은 말을 하지 않게 (줄이 모자라면 몫 없는 이는 말이 없다) */
  private dealLines() {
    const M = { ...(t().mutter as Record<string, string[]>), ...(t().mutter53 as Record<string, string[]>), ...(t().mutter54 as Record<string, string[]>), ...(t().mutter90 as Record<string, string[]>), ...(t().mutter92 as Record<string, string[]>), ...(t().mutter99 as Record<string, string[]>), ...(t().mutter100 as Record<string, string[]>) };
    const groups = new Map<string, Walker[]>();
    for (const w of this.walkers) if (w.mut) { const g = groups.get(w.mut) ?? []; g.push(w); groups.set(w.mut, g); }
    for (const [key, ws] of groups) {
      const n = M[key]?.length ?? 0;
      if (ws.length < 2 || !n) continue;
      const idx = Array.from({ length: n }, (_, k) => k).sort(() => Math.random() - 0.5);
      ws.sort(() => Math.random() - 0.5).forEach((w) => { w.lines = []; });
      idx.forEach((k, q) => ws[q % ws.length].lines!.push(k));
    }
  }
  /** 91차: 겹친 말풍선은 아래(앞) 것부터 자리를 잡고, 뒤의 것을 위로 비켜 올린다 (매 프레임 사람 머리 위에서 다시 계산하므로 흔들리지 않는다) */
  private declutterBubbles() {
    const bs: Text[] = [];
    for (const w of this.walkers) if (w.bubble && !w.bubble.destroyed && w.bubble.visible) bs.push(w.bubble);
    if (bs.length < 2) return;
    bs.sort((a, b) => b.y - a.y);
    const placed: [number, number, number, number][] = [];
    for (const tx of bs) {
      const hw = tx.width / 2 + 3, h = tx.height;
      let y = tx.y;
      for (let n = 0; n < 8; n++) {
        const hit = placed.find(([l, r, t2, b2]) => tx.x - hw < r && tx.x + hw > l && y - h < b2 && y > t2);
        if (!hit) break;
        y = hit[2] - 1;
      }
      tx.y = y;
      placed.push([tx.x - hw, tx.x + hw, y - h, y]);
    }
  }
  /** 101차: 세상 속 글씨(건물 이름표 · 이름 · 떠오르는 글자 · 길 표지)의 해상도 = 화면 밀도 × 확대 (확대한 만큼 흐려지던 것) */
  private textRes() { return Math.min(4, Math.max(1, Math.ceil((this.app.renderer.resolution || 1) * Math.max(1, this.zoom)))); }
  private crisp<T extends Text>(tx: T): T { const r = this.textRes(); if (tx.resolution !== r) tx.resolution = r; tx.roundPixels = true; return tx; } // 104차: 화면 화소에 맞춰 선다 (반 화소에 걸려 흐려지던 것)
  /** 확대가 바뀌었거나 새로 생긴 글씨: 세상 층(두 겹까지)의 글씨를 지금 해상도로 */
  private crispT = 0;
  /** 101차: 글자 판(이름표 · 가게 알림)은 확대 배수를 '기기 화소 정수배'로 반올림한 크기로 그리고 자리도 화소에 맞춘다 — 반 화소에 걸치면 번져 보였다 */
  private pxScale() { const res = this.app.renderer.resolution || 1, dz = Math.min(6, Math.max(1, Math.round(res * this.zoom))); return { dz, k: dz / res / this.zoom }; }
  private pxSnap(o: Container, x: number, y: number) {
    const s = (this.app.renderer.resolution || 1) * this.zoom, { k, dz } = this.pxScale();
    if (o.scale.x !== k) o.scale.set(k);
    o.position.set(Math.round(x * s) / s, Math.round(y * s) / s);
    for (const c of o.children) if (c instanceof Text && c.resolution !== dz) c.resolution = dz;
  }
  private crispAll() {
    const r = this.textRes();
    const fix = (o: Container) => { if (o.label === 'px') return; if (o instanceof Text) { if (o.resolution !== r) o.resolution = r; o.roundPixels = true; return; } for (const c of o.children) if (c instanceof Text) { if (c.resolution !== r) c.resolution = r; c.roundPixels = true; } }; // 104차 화소에 맞춰
    for (const o of this.objects.children) fix(o as Container);
  }
  /** 91차: 말풍선 글씨 — 어두운 막 위 층에, 지금 확대만큼 높은 해상도로 (확대해도 또렷하게) */
  private talkText(text: string, size: number, fill = '#fff6d8') {
    const res = Math.min(4, Math.max(1, Math.ceil((this.app.renderer.resolution || 1) * this.zoom)));
    const tx = new Text({ text, resolution: res, style: { fontFamily: 'system-ui, sans-serif', fontSize: size, fontWeight: '700', fill, stroke: { color: '#1a1410', width: 3 }, wordWrap: true, wordWrapWidth: 260, align: 'center', breakWords: true } });
    tx.anchor.set(0.5, 1);
    this.talkLayer.addChild(tx);
    return tx;
  }
  private bubble(w: Walker, text: string) {
    if (this.netRole === 'host' && !w.isPlayer && w.kind !== 'remote' && this.isShared(w) && w.nid && this.mobOut?.event) this.mobOut.event({ e: 'say', id: w.nid, s: text.slice(0, 120) }); // 52차: 손님도 같은 말풍선
    if (!this.showBubbles && !w.isPlayer) return;
    // 59차: 보이지 않는 이(몸이 아직 안 그려졌거나 · 숨었거나 · 벽 속 · 투명)는 말하지 않는다 — 허공에서 말이 들리지 않게
    if (!w.isPlayer && (!w.cs || !w.sprite.visible || w.sprite.alpha < 0.35)) return;
    w.bubble?.destroy();
    w.bubble = this.talkText(text, 12);
    w.bubbleT = Math.min(4.2, 1.6 + Math.max(0, text.length - 12) * 0.07); // 51차: 긴 말은 조금 더 오래
  }

  private float(w: Walker, text: string, color: string) {
    // 104차: 읽을 틈이 있게 — 0.9초 → 1.7초 · 천천히 떠오르고 끝에서만 사라진다 · 글자 조금 크게
    const tx = this.crisp(new Text({ text, style: { fontFamily: 'system-ui, sans-serif', fontSize: 13, fontWeight: '800', fill: color, stroke: { color: '#140e0a', width: 3 } } }));
    tx.anchor.set(0.5, 1);
    const [sx, sy] = iso(w.x, w.y);
    tx.position.set(Math.round(sx + (Math.random() * 10 - 5)), Math.round(sy - 44 * bk(w)));
    tx.zIndex = 1e6 - 3;
    this.objects.addChild(tx);
    this.floaters.push({ obj: tx, t: 1.7, vy: -15 });
  }

  /** 휘두르는 순간의 짧은 빛 줄 */
  /** 맞는 순간의 효과: 근접은 베는 선, 총은 총구 불꽃과 탄도 */
  /** 25차: 불을 뿜는 이 — 화염방사기를 든 나(연료가 남았을 때) · 불씨귀 */
  private flames(w: Walker) {
    return w.isPlayer ? !!this.gear.flame && this.gear.ranged : !!w.mdef?.flame;
  }
  private fires: { x: number; y: number; vx: number; vy: number; t: number; T: number; d: number; r: number }[] = [];
  private jets: { x0: number; y0: number; x1: number; y1: number; t: number; w: number }[] = [];
  private fireG = new Graphics();
  /** 불길: 분사구에서 표적까지 불덩이가 부풀며 흘러가고, 끝은 그을음이 되어 떠오른다 */
  private flameJet(from: Walker, to: Walker) {
    if (!this.fireG.parent) { this.fireG.zIndex = 1e6 - 3; this.objects.addChild(this.fireG); }
    const [ax, ay] = iso(from.x, from.y);
    // 104차: 내 화염방사기는 표적에서 멈추지 않고 끝까지 곧게 뻗는다
    const tl = Math.hypot(to.x - from.x, to.y - from.y) || 1, far = from.isPlayer ? FLAME_P / tl : 1;
    const [bx, by] = iso(from.x + (to.x - from.x) * far, from.y + (to.y - from.y) * far);
    const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1;
    const mx = ax + (dx / L) * 16, my = ay - 24 + (dy / L) * 6;
    // 불길은 표적을 지나 조금 더 뻗는다
    const tx = bx + (dx / L) * 10, ty = by - 20 + (dy / L) * 5;
    const big = from.isPlayer ? 1.15 : 0.85;
    this.jets.push({ x0: mx, y0: my, x1: tx, y1: ty, t: 0.28, w: big });
    for (let k = 0; k < (from.isPlayer ? 46 : 34); k++) {
      const T = 0.3 + Math.random() * 0.22, go = T * 0.7;
      const nx = -(ty - my) / L, ny = (tx - mx) / L, sp = (Math.random() - 0.5) * 34;
      this.fires.push({ x: mx, y: my, vx: (tx - mx) / go + nx * sp, vy: (ty - my) / go + ny * sp * 0.6, t: T, T, d: k * 0.008, r: big * (0.6 + Math.random() * 0.6) });
    }
  }
  private drawFire(dt: number) {
    const g = this.fireG;
    if (!this.fires.length && !this.jets.length) { if (g.parent) g.clear(); return; }
    g.clear();
    // 분사구에서 뻗는 불줄기: 바깥 주황, 안쪽 노란 심지 (끝으로 갈수록 넓어진다)
    for (let k = this.jets.length - 1; k >= 0; k--) {
      const j = this.jets[k];
      j.t -= dt;
      if (j.t <= 0) { this.jets.splice(k, 1); continue; }
      const L = Math.hypot(j.x1 - j.x0, j.y1 - j.y0) || 1, nx = -(j.y1 - j.y0) / L, ny = (j.x1 - j.x0) / L, a = Math.min(1, j.t / 0.12);
      for (const [wd, col, al] of [[9, 0xe8481a, 0.55], [5.5, 0xffa030, 0.75], [2.2, 0xfff4c0, 0.9]] as [number, number, number][]) {
        const w0 = 1.2 * j.w, w1 = wd * j.w;
        g.poly([j.x0 + nx * w0, j.y0 + ny * w0, j.x1 + nx * w1, j.y1 + ny * w1, j.x1 - nx * w1, j.y1 - ny * w1, j.x0 - nx * w0, j.y0 - ny * w0]).fill({ color: col, alpha: al * a });
      }
    }
    for (let k = this.fires.length - 1; k >= 0; k--) {
      const f = this.fires[k];
      if (f.d > 0) { f.d -= dt; continue; }
      f.t -= dt;
      if (f.t <= 0) { this.fires.splice(k, 1); continue; }
      const a = 1 - f.t / f.T; // 0 → 1
      const slow = a > 0.7 ? 0.25 : 1;
      f.x += f.vx * dt * slow; f.y += f.vy * dt * slow;
      if (a > 0.7) f.y -= 38 * dt;
      const r = (2.2 + a * 7.5) * f.r;
      const col = a < 0.22 ? 0xfff4b0 : a < 0.5 ? 0xffb03a : a < 0.78 ? 0xe8481a : 0x3a2a26;
      const al = a < 0.78 ? 0.9 - a * 0.4 : (1 - a) * 1.6;
      if (a < 0.6) g.circle(f.x, f.y, r * 1.6).fill({ color: 0xff7a1a, alpha: 0.12 });
      g.circle(f.x, f.y, r).fill({ color: col, alpha: al });
    }
  }

  private swing(from: Walker, to: Walker, ranged = false, flame = false) {
    if (flame) { this.flameJet(from, to); return; }
    const g = new Graphics();
    if (ranged && (from.isPlayer ? this.bowOn() : from.weapon === 'bow')) {
      // 24차: 활 — 화살이 날아가 꽂힌다 (총구 불꽃 대신)
      const [ax, ay] = iso(from.x, from.y), [bx, by] = iso(to.x, to.y);
      const x0 = ax, y0 = ay - 30, x1 = bx, y1 = by - 26, a = Math.atan2(y1 - y0, x1 - x0);
      g.moveTo(-9, 0).lineTo(5, 0).stroke({ color: 0xd8c8a0, width: 1.4 }).poly([5, -2, 9, 0, 5, 2]).fill(0xeeeeee).moveTo(-9, -2).lineTo(-6, 0).lineTo(-9, 2).stroke({ color: 0xc0402a, width: 1 });
      g.rotation = a; g.position.set(x0, y0); g.zIndex = 1e6 - 4;
      this.objects.addChild(g);
      this.flyArrows.push({ g, x0, y0, x1, y1, t: 0, T: Math.max(0.04, Math.hypot(x1 - x0, y1 - y0) / 900) });
      return;
    }
    if (ranged) {
      const [ax, ay] = iso(from.x, from.y), [bx, by] = iso(to.x, to.y);
      const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1;
      const mx = ax + (dx / L) * 15, my = ay - 31 + (dy / L) * 7;
      g.circle(mx, my, 6).fill({ color: 0xffb040, alpha: 0.35 }).circle(mx, my, 3).fill({ color: 0xfff2a0, alpha: 0.95 });
      g.moveTo(mx, my).lineTo(bx, by - 26).stroke({ color: 0xfff6d8, width: 1, alpha: 0.55 });
      g.circle(bx, by - 26, 2.5).fill({ color: 0xffe08a, alpha: 0.9 });
      g.zIndex = 1e6 - 4;
      this.objects.addChild(g);
      this.floaters.push({ obj: g, t: 0.09, vy: 0 });
      return;
    }
    const [ax, ay] = iso(to.x, to.y);
    const anim = from.act?.anim;
    // 39차 타격감: 휘두르기는 상대 몸을 가로지르는 초승달 궤적(위에서 아래로), 찌르기는 곧게 꿰뚫는 줄, 주먹은 예전처럼 작은 엇갈린 줄
    if (anim === 'swing' || anim === 'heavy' || anim === 'stab') {
      const [fx, fy] = iso(from.x, from.y);
      const dir = Math.atan2(ay - fy, ax - fx); // 화면에서 상대 쪽
      const big = (anim === 'heavy' ? 1.3 : 1) * (from.noeulAlly ? 1.5 : 1); // 46차: 대천사 노을의 칼질은 크고 금빛 — 두 번 엇갈려 베인다
      const glowC = from.noeulAlly ? 0xffd86a : from.mdef ? 0xff6a3a : 0xfff6d8, coreC = from.noeulAlly ? 0xfffbe8 : from.mdef ? 0xffd8b0 : 0xffffff; // 52차: 지옥 괴물의 칼질은 잉걸불 빛
      if (anim === 'stab') {
        const ux = Math.cos(dir), uy = Math.sin(dir) * 0.6;
        g.moveTo(-ux * 16, -uy * 16).lineTo(ux * 12, uy * 12).stroke({ color: 0xfff6d8, width: 2.4, alpha: 0.95 });
        g.moveTo(-ux * 10, -uy * 10 - 2).lineTo(ux * 8, uy * 8 - 2).stroke({ color: 0xffffff, width: 1, alpha: 0.7 });
        g.circle(ux * 12, uy * 12, 3).fill({ color: 0xffffff, alpha: 0.85 });
      } else {
        // 공격하는 쪽에서 보아 오른쪽 위 → 왼쪽 아래로 크게 베인 호 (두께가 가운데서 굵다)
        const side = Math.cos(dir) >= 0 ? 1 : -1;
        const R = 17 * big;
        const a0 = -Math.PI / 2 - 0.9 * side, a1 = Math.PI / 2 + 0.35 * side;
        const N = 10;
        for (let k = 0; k < N; k++) {
          const t0 = k / N, t1 = (k + 1) / N;
          const w = (0.6 + Math.sin(t0 * Math.PI) * 2.6) * big;
          const p0 = [Math.cos(a0 + (a1 - a0) * t0) * R * side, Math.sin(a0 + (a1 - a0) * t0) * R * 0.75], p1 = [Math.cos(a0 + (a1 - a0) * t1) * R * side, Math.sin(a0 + (a1 - a0) * t1) * R * 0.75];
          g.moveTo(p0[0], p0[1]).lineTo(p1[0], p1[1]).stroke({ color: glowC, width: w + 1.6, alpha: from.noeulAlly ? 0.6 : 0.35 });
          g.moveTo(p0[0], p0[1]).lineTo(p1[0], p1[1]).stroke({ color: coreC, width: w, alpha: 0.95 });
          if (from.noeulAlly) { g.moveTo(-p0[0], p0[1]).lineTo(-p1[0], p1[1]).stroke({ color: glowC, width: w * 0.8 + 1.2, alpha: 0.5 }); g.moveTo(-p0[0], p0[1]).lineTo(-p1[0], p1[1]).stroke({ color: coreC, width: w * 0.7, alpha: 0.9 }); }
        }
      }
      g.position.set(ax, ay - 26 * BODY_K); g.scale.set(BODY_K);
      g.zIndex = 1e6 - 4;
      this.objects.addChild(g);
      this.floaters.push({ obj: g, t: 0.18, vy: 0 });
      if (from.isPlayer) { this.shakeT = Math.max(this.shakeT, 0.09); this.shakeA = Math.max(this.shakeA, anim === 'heavy' ? 3 : 1.8); } // 내 칼이 들어갈 때 화면이 살짝 울린다
      return;
    }
    g.moveTo(-7, -3).lineTo(7, 3).stroke({ color: 0xfff6d8, width: 2, alpha: 0.9 });
    g.moveTo(-5, 2).lineTo(4, -2).stroke({ color: 0xffffff, width: 1, alpha: 0.6 });
    g.position.set(ax, ay - 28 * BODY_K); g.scale.set(BODY_K);
    g.zIndex = 1e6 - 4;
    this.objects.addChild(g);
    this.floaters.push({ obj: g, t: 0.14, vy: 0 });
  }

  /** 다른 사람: 받은 위치로 부드럽게 따라간다 */
  private moveRemote(w: Walker, dt: number) {
    const rp = w.rpos;
    if (!rp) return;
    let moving = false;
    if (rp.t && rp.m && w.rpath) {
      // 42차: 받은 목적지까지 내가 찾은 길을 그 사람의 빠르기로 걷는다 (위치는 가끔 오는 확인으로만 맞춘다)
      const v = rp.v ?? 2.3;
      let left = v * dt;
      while (left > 0 && w.rpath.length) {
        const [ti, tj] = w.rpath[0], tx = ti + 0.5, ty = tj + 0.5;
        const dx = tx - w.x, dy = ty - w.y, d = Math.hypot(dx, dy);
        if (d < 0.02) { w.rpath.shift(); continue; }
        const st = Math.min(d, left);
        w.x += (dx / d) * st; w.y += (dy / d) * st; left -= st;
        w.dir = dirFromTile(dx, dy, w.dir);
        moving = true;
      }
      if (moving) w.anim += dt * v * 8.5;
      else { w.dir = rp.d; w.anim = 0; }
    } else {
      const dx = rp.x - w.x, dy = rp.y - w.y, d = Math.hypot(dx, dy);
      moving = d > 0.04;
      if (moving) {
        const step = Math.min(d, (2.3 + d) * dt);
        w.x += (dx / d) * step; w.y += (dy / d) * step;
        w.dir = dirFromTile(dx, dy, w.dir);
        w.anim += dt * 2.3 * 8.5;
      } else { w.dir = rp.d; w.anim = 0; }
    }
    this.pose(w, moving, dt);
    const [sx, sy] = iso(w.x, w.y);
    w.sprite.position.set(sx, sy);
    w.sprite.zIndex = w.x + w.y;
    if (w.lunge) { // 52차: 괴물의 휘두르기 — 젖힘(뒤로 기울며 반 걸음) → 몸을 실어 앞으로 → 제자리
      const L = w.lunge; L.t += dt;
      const wind = L.hit * 0.68, side = L.ux >= 0 ? 1 : -1;
      let off: number, rot: number;
      if (L.t < wind) { const q = L.t / wind; off = -7 * q; rot = -0.16 * q; }
      else if (L.t < L.hit + 0.06) { const q = Math.min(1, (L.t - wind) / (L.hit + 0.06 - wind)); off = -7 + 22 * q * q; rot = -0.16 + 0.32 * q; }
      else { const q = Math.min(1, (L.t - L.hit - 0.06) / Math.max(0.05, L.dur - L.hit - 0.06)); off = 15 * (1 - q); rot = 0.16 * (1 - q); }
      w.sprite.x += L.ux * off; w.sprite.y += L.uy * off * 0.6; w.sprite.rotation = rot * side;
      if (L.t >= L.dur || w.down > 0) { w.lunge = undefined; w.sprite.rotation = 0; }
    }
    // 42차 먼 사람 잔상: 40칸 넘게 떨어진 사람은 흐릿하게 (소식도 드물게 온다)
    const far = Math.hypot(w.x - this.player.x, w.y - this.player.y) > 40;
    w.sprite.alpha = far ? 0.35 : 1;
  }

  /** 지금 보여 줄 장면을 고른다: 한 번 재생하는 동작 → 쓰러져 있음 → 걷기 → 서 있기 */
  private pose(w: Walker, moving: boolean, dt: number) {
    if (w.act) {
      w.act.t += dt;
      if (w.pend && w.act.t >= w.pend.at) this.landHit(w);
    } else if (w.pend) this.landHit(w);
    const cs = w.cs;
    w.sprite.visible = !!cs && !w.cloak; // 49차 cloak: 엘리베이터 안에서 문이 열리기 전
    if (!cs) return;
    const downed = w.down > 0 || (w.isPlayer && this.dead);
    let anim: Anim = moving ? 'walk' : 'idle';
    let i = moving ? Math.floor(w.anim) : 0;
    if (w.act) {
      const n = cs.counts[w.act.anim] ?? 0;
      const fi = Math.floor(w.act.t * ANIM_FPS[w.act.anim]);
      if (w.act.anim === 'fall' && n) { anim = 'fall'; i = Math.min(n - 1, fi); }
      else if (!n || fi >= n) w.act = null;
      else { anim = w.act.anim; i = fi; }
    }
    if (!w.act && downed) { anim = 'fall'; i = (cs.counts.fall ?? 1) - 1; }
    else if (!w.act && w.riseT && w.riseT > 0) { anim = 'fall'; i = Math.max(0, Math.min((cs.counts.fall ?? 1) - 1, Math.floor((w.riseT / 0.4) * (cs.counts.fall ?? 1)))); w.riseT -= dt; }
    else if (!w.act && w.still) { const sa: Anim = w.still === 'lotus' && cs.counts.lotus ? 'lotus' : 'sit'; if (w.still === 'lie' || !cs.counts[sa]) { anim = w.still === 'lie' ? 'fall' : 'idle'; i = w.still === 'lie' ? (cs.counts.fall ?? 1) - 1 : 0; } else { anim = sa; i = 0; } }
    if (anim === 'walk') i %= cs.counts.walk ?? 8;
    if (w.art && anim === 'idle' && (w.dir === 'sw' || w.dir === 'se') && this.poseArt(w, cs, w.art)) return;
    if (anim === 'punch' && w.act?.alt) {
      const f = mirrorFrameOf(cs, 'punch', w.dir, i);
      if (f) { applyFrame(w.sprite, f, bk(w)); w.sprite.scale.x = -Math.abs(w.sprite.scale.x); return; }
    }
    applyFrame(w.sprite, frameOf(cs, anim, w.dir, i), bk(w));
  }
  /** 관리자 도트로 서 있기: 같은 크기면 1배, 2배 크기면 반으로 (더 섬세한 그림), 크기가 다르면 게임 속 키에 맞춘다 */
  private poseArt(w: Walker, cs: CharSet, tx: Texture): boolean {
    const f = frameOf(cs, 'idle', 'sw', 0);
    if (!f) return false;
    const s = w.sprite, size = bk(w), flip = w.dir === 'se' ? -1 : 1;
    const lw = Math.round(f.w * f.k), lh = Math.round(f.h * f.k);
    const k = artDensity(tx, lw, lh); // 32차: 1·2·3배
    if (cs.px === 3 && k !== 3) return false; // 도트 3배 시험 중에는 3배로 그린 관리자 도트만 (아니면 3배로 구운 그림)
    // 112차: 3배로 그린 관리자 도트를 PC(픽셀 밀도 1~2)에서 줄여 그릴 때 '가장 가까운 점'만 고르면 줄 · 칸이 빠져 얼굴 · 머리결이 깨졌다 —
    //   구운 그림(sprites.ts)과 같은 규칙으로, 화면이 그 밀도를 다 못 보여 주면 네 점을 섞어 줄인다
    const sm = Math.min(3, window.devicePixelRatio || 1) >= (k || 1) ? 'nearest' : 'linear';
    if (tx.source.scaleMode !== sm) tx.source.scaleMode = sm;
    if (s.texture !== tx) s.texture = tx;
    if (k) { s.anchor.set(f.ax, f.ay); s.scale.set((flip * size) / k, size / k); }
    else { s.anchor.set(0.5, 1); const z = (lh / tx.height) * size; s.scale.set(flip * z, z); }
    return true;
  }

  /** 사람 한 명의 싸움 행동 (쫓아가서 때리기) */
  private fight(w: Walker, dt: number) {
    const tg = w.target;
    if (!tg) return;
    if (tg.down > 0 || (tg.isPlayer && this.dead)) { w.target = null; return; }
    // 114차: 관리자 투명 — 나는 싸우지 않고, 나를 노리던 이도 나를 잃는다 (방장 기기에선 숨은 손님도)
    if ((this.invisible && (w.isPlayer || tg.isPlayer)) || (tg.kind === 'remote' && tg.rinfo?.hidden)) { w.target = null; w.path = []; w.pend = null; if (w.isPlayer) this.kite = false; return; }
    if (w.isPlayer && this.gear.dry) { w.target = null; w.path = []; this.kite = false; return; } // 31차: 쏠 것이 없는 활·총으로는 싸우지 않는다
    if (w.isPlayer && this.noHands()) { w.target = null; w.path = []; this.kite = false; return; } // 122차 비폭력운동가
    const dist = Math.hypot(tg.x - w.x, tg.y - w.y);
    const flame = this.flames(w);
    const ranged = w.isPlayer ? this.gear.ranged : w.weapon === 'pistol' || flame || !!w.spar?.ranged || !!w.shooter;
    const reach = flame ? (w.isPlayer ? FLAME_P : FLAME) : ranged ? (w.isPlayer ? this.gear.range ?? RANGED : RANGED) : w.isPlayer ? this.gear.reach ?? MELEE : w.spar?.reach ?? MELEE;
    // 불량배는 자기 골목에서 너무 멀어지면 포기한다
    if (w.kind === 'thug' && Math.hypot(w.x - w.home[0], w.y - w.home[1]) > (this.gangZone() ? 22 : 14)) { w.target = null; w.path = []; return; }
    // 27차: 맞선 행인도 자리에서 12칸 넘게는 쫓지 않는다
    if (w.kind === 'passer' && (Math.hypot(w.x - w.home[0], w.y - w.home[1]) > 12 || (tg.isPlayer && this.invisible))) { w.target = null; w.path = []; return; }
    // 괴물: 영혼이 휴식 공간에 들어가면 포기, 층주는 자리에서 10칸 넘게 쫓지 않는다
    // 76차: 습격 괴물은 예외 — 결계가 다시 선 뒤 마을 안에 갇혀 서 있기만 하고, 증원 경비병이 쳐도 맞서지 못했다
    // 101차: 자리에서 멀어졌어도 상대가 바로 앞(사거리 + 2.5칸 안)에서 맞서면 끝까지 싸운다 — 도망가는 상대만 놓고 돌아간다 (맞아도 반격 없이 걸어가던 것)
    // 104차: 마을 안이라도 바로 곁에서 때리는 경비병에게는 맞선다 — 돌아가는 길이 마을을 지나면 경비병에게 맞으면서도 그냥 걸어가던 것 (1층 우두머리 뼈지기)
    if (w.mdef && !w.invader && !w.insitor && !(w.raider && !tg.isPlayer && tg.kind !== 'remote') && ((this.inRest(tg.x, tg.y) && !(tg.gdef && dist < reach + 1.5)) || (Math.hypot(w.x - w.home[0], w.y - w.home[1]) > (w.mdef.boss ? 10 : w.lurk ? 6 : 18) && dist > reach + 2.5))) {
      this.leash(w, this.playerSide(tg));
      return;
    }
    // 경비병: 마을 둘레(울타리 밖 10칸)를 넘어서까지 쫓지 않는다
    if (w.gdef && w.reinf === undefined && !w.duel && !((w.staffGuard || w.warnGate) && Math.hypot(tg.x - w.x, tg.y - w.y) < 14) && !this.nearRest(tg.x, tg.y, tg.mdef && tg.target === this.player ? 15 : 10)) { // 93차: 직원 문 결투 · 위층 문을 막아선 문지기는 그 자리에서 // 78차: 나와 싸우는 괴물은 울타리 밖 15칸까지 쫓는다 (예전 10칸에서 돌아가 '안 도와주고 그냥 간다') // 76차: 증원 경비병은 남은 습격 괴물을 끝까지 쫓는다
      w.target = null; w.path = [];
      if (tg.isPlayer) this.guardHostAt = -99;
      return;
    }
    // 24차 무빙샷: 내가 누른 길을 걸으면서 사거리 안이면 쏜다 (멀어지면 화살을 아끼고 걷기만)
    const kiting = w.isPlayer && this.kite && ranged && w.path.length > 0;
    if (kiting && dist > RANGED + 7) { w.target = null; this.kite = false; return; }
    if (kiting && dist > reach) { w.atkT = Math.max(0, w.atkT - dt); return; }
    if (dist > reach && !kiting) {
      w.repathT -= dt;
      // 59차: 바로 곁(사거리 + 1.6칸 안)에서는 칸 한가운데로 가지 않고 곧장 다가선다 — 여럿이 같은 칸으로 몰려 겹치던 것 (밀어내기와 함께 둘레에 퍼진다)
      if (!w.isPlayer && dist < reach + 1.6 && this.straightClear(w, tg)) { w.path = []; this.closeIn(w, tg, dt, reach); return; }
      if (w.repathT <= 0 || !w.path.length) {
        w.repathT = 0.45;
        const path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), Math.floor(tg.x), Math.floor(tg.y));
        if (path) w.path = path.length > 1 ? path.slice(0, -1) : path;
      }
      // 38차: 같은 칸(길이 비어 나온다)이나 막힌 칸에 선 상대에게는 곧장 다가간다 — 둘 다 사거리 밖에서 멈춰 서던 것
      if (!w.path.length) this.closeIn(w, tg, dt, reach);
      return;
    }
    if (!kiting) w.path = [];
    // 공격 장면이 대각선으로만 있으면 대각선 넷 중에서, 상하좌우까지 있으면(2배 그림) 8방향으로 바라본다
    if (!w.act || w.act.anim !== 'fall') w.dir = dirFromTile(tg.x - w.x, tg.y - w.y, w.dir, !!w.cs?.eight, 0.03); // 60차 후속: 칠 때는 상대 쪽을 바로 본다
    w.atkT -= dt;
    if (w.atkT > 0) return;
    if (w.isPlayer) {
      // 양손 무기: 한 번 내려찍는 데 더 오래 걸리지만 훨씬 묵직하다
      const two = !ranged && TWO.has(this.gear.weapon ?? '');
      w.atkT = ATK_INTERVAL * (two ? 1.6 : 1) * (ranged ? this.gear.rate ?? 1 : 1) * (this.gear.haste ?? 1); // 저격총은 천천히 · 42차 강화 공속
      this.quickUsed = false; // 반 박자 당기기는 공격 한 번에 한 번
      if (ranged && !this.hooks.useAmmo()) { this.gear.ranged = false; this.gear.dry = true; w.target = null; w.path = []; this.kite = false; return; } // 31차: 다 쏘면 멈춘다 (예전엔 붙어서 활로 때렸다)
      if (ranged && this.gear.weapon === 'bow' && !this.zone.interior && Math.random() < 0.35) { const tx = tg.x, ty = tg.y; setTimeout(() => this.dropArrow(tx + (Math.random() - 0.5) * 1.4, ty + (Math.random() - 0.5) * 1.4), 380); } // 54차: 쏜 화살 셋에 하나꼴은 땅에 박혀 다시 줍는다
      // 근접은 힘, 원거리(권총·활)는 민첩이 공격력에 더해진다
      const raw = (rand(4, 8) + this.gear.atk * 3 + statDamage(this.stats, ranged)) * (two ? 1.35 : 1);
      // 104차 보스급(층주 · 필드 보스 · 인시토르)에게: 화살 −30% · 창 · 채찍처럼 멀리서 치는 근접 −20% · 바로 붙어 치는 양손 근접 +10%
      const bossy = !!(tg.mdef?.boss || tg.fb || tg.insitor), reachW = !ranged && (this.gear.reach ?? MELEE) > MELEE + 0.3;
      const bossMul = !bossy ? 1 : ranged ? (this.gear.weapon === 'bow' ? 0.7 : 1) : reachW ? 0.8 : two ? 1.1 : 1;
      let dmg = Math.round(raw * this.enhVs(tg) * bossMul); // 55차: 근접 힘 × 1.3 · 원거리 민첩 × 1.8 · 101차: 강화 배수 (사람끼리는 그대로)
      const crit = Math.random() * 100 < critChance(this.stats.fai, this.stats.agi); // 78차: 신앙이 가장 크게 · 민첩 조금
      if (crit) dmg *= CRIT_MULTIPLIER;
      this.startAttack(w, tg, dmg, crit);
      if (two && w.pend) w.pend.splash = raw; // 104차 양손 근접(양손창 포함): 앞쪽 부채꼴의 다른 적에게도 10%
    } else {
      w.atkT = w.muay ? (w.muay === 'm' ? 0.55 : 0.62) : w.monkFist ? 0.72 : w.hguard ? 0.85 : w.gunEater ? 0.22 : w.spar?.rate ? w.spar.rate : w.noeulAlly ? 0.48 : w.kind === 'goat' ? 1.05 : w.kind === 'dog' ? 0.75 : w.gdef ? w.gdef.atk : w.mdef ? w.mdef.atk : w.kind === 'suturer' ? (w.monster ? 0.68 : 0.8) : w.weak ? 1.25 : w.weapon === 'pistol' ? 1.4 : w.gang ? 0.8 : 0.9;
      const f = this.zone.hell?.floor ?? 1;
      const base = w.monkFist ? (tg.isPlayer ? this.monkPunch(tg) : rand(70, 100)) : w.muay === 'm' ? (tg.isPlayer ? tg.maxHp * (0.05 + Math.random() * 0.03) : rand(45, 75)) : w.muay === 'f' ? rand(20, 34) * (1 + 0.3 * (f - 1)) * 1.9 : w.hguard ? (tg.isPlayer ? tg.maxHp * (0.09 + Math.random() * 0.04) : rand(60, 90)) : w.gunEater ? (tg.isPlayer ? tg.maxHp * (0.07 + Math.random() * 0.04) : rand(40, 60)) : w.spar ? rand(w.spar.dmg[0], w.spar.dmg[1]) : w.fb && FB[w.fb] ? rand(FB[w.fb].dmg[0], FB[w.fb].dmg[1]) * FB_HIT : w.kind === 'goat' ? rand(10, 19) : w.kind === 'dog' ? rand(4, 9) * (this.night === 1 ? 1.25 : 1) : w.kind === 'angel' ? rand(30, 52) : w.gdef ? (tg.isPlayer ? Math.max(rand(w.gdef.dmg[0], w.gdef.dmg[1]) * 0.6, tg.maxHp * 0.12) : rand(w.gdef.dmg[0], w.gdef.dmg[1])) * (tg.sealT && tg.sealT > 0 ? 1.5 : 1) : w.mdef ? rand(w.mdef.dmg[0], w.mdef.dmg[1]) * (w.mdef.boss ? BOSS_HIT * (1 + 0.15 * (f - 1)) : hellDmgMul(f)) * (w.sealT && w.sealT > 0 ? 0.5 : 1) * (w.elite ? 1.5 : 1) * floorCurve(f).dmg * knightMul(w.mdef.key, f) * (w.mdef.boss ? 1 : fieldDmgMul(f)) : w.kind === 'suturer' ? (w.pkDmg ? rand(Math.round(w.pkDmg * 0.8), Math.round(w.pkDmg * 1.2)) : rand(10, 18) * (w.monster ? 1.6 : 1)) : w.marion ? rand(w.marion.dmg[0], w.marion.dmg[1]) : w.kind === 'fighter' ? rand(20, 34) * (1 + 0.3 * (f - 1)) * (w.ace ? 1.6 : w.shooter ? 0.9 : 1) : w.weak ? rand(1, 4) : w.stiffBoss ? (w.stiffBoss === 2 ? rand(26, 42) : rand(6, 12)) + (w.weapon ? 3 : 0) : w.kind === 'passer' ? (w.gunman ? rand(14, 22) : rand(3, 7) + (w.weapon ? 3 : 0)) * (1 + 0.9 * (w.ptier ?? 0)) * (w.civ ? CIV[w.civ].dmg : 1) : w.gang === 'mafia' ? rand(10, 17) + (w.weapon ? 4 : 0) : w.gang === 'robber' ? rand(6, 12) + (w.weapon ? 3 : 0) : w.gang === 'enforcer' ? rand(13, 21) + (w.weapon ? 4 : 0) : w.gang === 'boxer' ? rand(11, 19) : w.gang === 'pickpocket' ? rand(3, 6) + (w.weapon ? 3 : 0) : w.gang === 'collector' ? rand(8, 14) + (w.weapon ? 3 : 0) : rand(3, 7) + (w.weapon ? 2 : 0);
      if (w.maskPhase === 1) w.atkT *= 0.7; // 54차 마르시온 웃는 가면: 빠르게
      const rcrit = !!w.spar?.refl && Math.random() * 100 < (w.spar.crit ?? 0); // 80차 거울 속 인간: 나와 같은 치명
      const dmg = Math.max(1, Math.round(base * (w.maskPhase === 2 ? 1.5 : 1) * (rcrit ? CRIT_MULTIPLIER : 1)) - (tg.isPlayer && !w.hguard && !w.gunEater && !w.monkFist ? this.gear.dr ?? 0 : 0)); // 우는 가면: 무겁게 · 81차: 치안 천사의 빛 · 총을 든 대식자의 총알은 갑옷을 지난다
      this.startAttack(w, tg, dmg, rcrit);
    }
  }

  /** 59차: 둘 사이 곧은 선이 막힌 칸 없이 이어지나 (반 칸 간격으로 살핀다) */
  private straightClear(w: Walker, tg: Walker) {
    const dx = tg.x - w.x, dy = tg.y - w.y, n = Math.ceil(Math.hypot(dx, dy) * 2);
    for (let k = 1; k < n; k++) if (!walkable(this.zone, Math.floor(w.x + (dx * k) / n), Math.floor(w.y + (dy * k) / n))) return false;
    return true;
  }
  /** 38차: 길 찾기로 닿지 않는 거리(같은 칸의 반대쪽 귀퉁이 등)에서는 상대 쪽으로 곧장 몇 걸음 */
  private closeIn(w: Walker, tg: Walker, dt: number, reach: number) {
    const sp = w.speed ? this.moveSpeed(w) : 0;
    if (!sp || w.down > 0 || (w.act && w.act.anim === 'fall')) return;
    const dx = tg.x - w.x, dy = tg.y - w.y, d = Math.hypot(dx, dy);
    const step = Math.min(d - reach * 0.8, sp * dt);
    if (step <= 0) return;
    const nx = w.x + (dx / d) * step, ny = w.y + (dy / d) * step;
    if (!walkable(this.zone, Math.floor(nx), Math.floor(ny))) return;
    w.x = nx; w.y = ny;
    w.dir = dirFromTile(dx, dy, w.dir, !!w.cs?.eight);
    w.closeT = 0.12;
  }

  /** 공격 동작을 시작하고, 무기가 닿는 장면에서 피해를 준다 */
  private startAttack(w: Walker, tg: Walker, dmg: number, crit = false) {
    const kicker = w.muay || (w.isPlayer && this.gear.kick && (w.cs?.attack ?? 'punch') === 'punch'); // 122차 격투선수 지망생: 맨손이면 나도
    const anim: Anim = kicker && w.cs?.counts.kick && Math.random() < 0.45 ? 'kick' : w.cs?.attack ?? 'punch'; // 83차 무에타이: 둘에 하나꼴 발차기
    // 29차: 맨손 주먹은 오른손 · 왼손 번갈아 (방패를 든 손은 빼고)
    const alt = anim === 'punch' && !(w.isPlayer && this.gear.armor.includes('shield')) ? (w.punchAlt = !w.punchAlt) : false;
    w.act = { anim, t: 0, alt };
    w.pend = { to: tg, dmg, at: (IMPACT[anim] ?? 1) / ANIM_FPS[anim], crit };
    if (w.mdef && !w.isPlayer) { const [fx, fy] = iso(w.x, w.y), [tx, ty] = iso(tg.x, tg.y), d = Math.hypot(tx - fx, ty - fy) || 1, hit = w.pend.at; w.lunge = { t: 0, dur: hit + 0.34, hit, ux: (tx - fx) / d, uy: (ty - fy) / d }; }
    if (anim !== 'bow') sfx.swing(this.kindOf(w), this.spotOf(w)); // 121차: 활은 당길 때 휘두르는 바람 소리 없이 — 놓을 때 시위 소리
    if (w.mdef && !w.isPlayer) this.yell(w, 'attack'); // 60차 후속: 덤비며 내지른다
  }

  /** 60차 후속(시험): 괴물 비명 — 칠 때 내지르고 맞을 때 지른다. 몹마다 간격을 두고, 한꺼번에 너무 많이 울지 않게 */
  private yell(w: Walker, mode: 'attack' | 'pain') {
    const vp = w.mdef ? MONSTER_VOICE[w.mdef.key] : undefined;
    if (!vp || w.isPlayer) return;
    const [v, vpitch] = vp;
    const now = performance.now();
    if (now - (w.yellAt ?? -1e9) < (mode === 'attack' ? 1600 : 650)) return;
    if (mode === 'attack' && Math.random() > 0.6) return;
    if (now - this.yellAll < 140) return;
    w.yellAt = now; this.yellAll = now;
    try { sfx.scream(v, this.spotOf(w), mode, vpitch * (w.voice ??= 0.85 + Math.random() * 0.3), w.size ?? 1); } catch { /* 무시 */ }
  }
  private yellAll = -1e9;

  /** 효과음: 무기 종류와 내 캐릭터에서 본 위치 */
  private kindOf(w: Walker) {
    return w.isPlayer ? sfx.hitKind(this.gear.weapon, this.gear.ranged) : sfx.hitKind(w.weapon);
  }
  private spotOf(w: Walker) {
    const p = this.player;
    return sfx.spot((w.x - w.y - (p.x - p.y)) * (TW / 2), (w.x + w.y - (p.x + p.y)) * (TH / 2));
  }

  private landHit(w: Walker) {
    const pd = w.pend!;
    w.pend = null;
    const tg = pd.to;
    if (tg.down > 0 || (tg.isPlayer && this.dead) || w.down > 0) return;
    const flame = this.flames(w);
    const ranged = w.isPlayer ? this.gear.ranged : w.weapon === 'pistol' || flame || !!w.spar?.ranged || !!w.shooter;
    if (flame) sfx.flame(this.spotOf(w));
    else if (ranged && (w.isPlayer ? this.gear.weapon : w.weapon) !== 'bow') sfx.gunshot(this.spotOf(w));
    else if (ranged) sfx.twang(this.spotOf(w)); // 121차 활시위
    // 49차 근거리 vs 원거리: 달아나며 쏘는 상대에게도 근접이 닿는다 — 움직이는 상대면 반 걸음 더 뻗고, 실제로 내딛는다
    const melee = !ranged && !flame;
    const moving = tg.path.length > 0 || tg.kind === 'remote';
    const range = flame ? (w.isPlayer ? FLAME_P : FLAME) : ranged ? (w.isPlayer ? this.gear.range ?? RANGED : RANGED) : w.isPlayer ? this.gear.reach ?? MELEE : w.spar?.reach ?? MELEE;
    const d0 = Math.hypot(tg.x - w.x, tg.y - w.y);
    if (d0 > range + (w.isPlayer && this.kite ? 2 : melee && moving ? 1.15 : 0.6)) return;
    if (melee && d0 > range) this.stepToward(w, tg, Math.min(0.55, d0 - range + 0.15));
    if (w.isPlayer) w.lungeT = ranged ? 0 : 0.1;
    // 창·채찍(멀리서 치는 근접 무기)은 맞은 상대를 잠시 묶는다 — 활을 든 상대가 달아나기 어렵게
    const bind = melee ? this.reachBind(w) : 0;
    this.slowNext = bind;
    this.swing(w, tg, ranged, flame);
    this.hit(w, tg, pd.dmg, pd.crit, this.kindOf(w));
    if (pd.splash && w.isPlayer && melee) this.splashHit(w, tg, pd.splash, range);
    if (flame && w.isPlayer) this.flameLine(w, tg, pd.dmg); // 104차 화염방사기: 곧은 불줄 곁의 적 모두
    this.slowNext = 0;
    if (bind > 0 && tg.down <= 0 && tg.kind !== 'remote') tg.slowT = Math.max(tg.slowT ?? 0, bind * (tg.fb || tg.mdef?.boss ? 0.5 : 1));
  }
  /**
   * 104차 양손 근접 무기의 곁 피해: 내 앞쪽(친 상대 쪽으로 좌우 60도) 사거리 + 0.8칸 안의 다른 적 셋까지, 무기 한 대의 10%
   * (강화 배수는 그 상대에 맞게 · 사람끼리는 없다 · 쓰러진 것 · 남의 영혼 · 싸우지 않는 이는 빼고)
   */
  private splashHit(w: Walker, tg: Walker, raw: number, range: number) {
    const fx = tg.x - w.x, fy = tg.y - w.y, fl = Math.hypot(fx, fy) || 1, ux = fx / fl, uy = fy / fl, R = range + 0.8;
    const near: [Walker, number][] = [];
    for (const o of this.walkers) {
      if (o === tg || o.isPlayer || o.down > 0 || o.kind === 'remote' || !this.isFoe(o)) continue; // 손님 화면의 거울 악마도 (방장에게 보낸다)
      const dx = o.x - w.x, dy = o.y - w.y, d = Math.hypot(dx, dy);
      if (d > R || d < 0.05 || (dx * ux + dy * uy) / d < 0.5) continue;
      near.push([o, d]);
    }
    near.sort((a, b) => a[1] - b[1]);
    for (const [o] of near.slice(0, 3)) this.hit(w, o, Math.max(1, Math.round(raw * 0.1 * this.enhVs(o))), false, this.kindOf(w));
  }
  /** 104차 화염방사기: 나에서 표적 쪽으로 FLAME_P + 0.4칸 곧은 줄 — 줄에서 0.8칸 안의 다른 적도 같은 불에 덴다 (사람끼리 · 싸우지 않는 이는 빼고) */
  private flameLine(w: Walker, tg: Walker, dmg: number) {
    const fx = tg.x - w.x, fy = tg.y - w.y, fl = Math.hypot(fx, fy) || 1, ux = fx / fl, uy = fy / fl, Lmax = FLAME_P + 0.4;
    for (const o of [...this.walkers]) {
      if (o === tg || o.isPlayer || o.down > 0 || o.kind === 'remote' || !this.isFoe(o)) continue;
      const dx = o.x - w.x, dy = o.y - w.y, along = dx * ux + dy * uy;
      if (along < 0.2 || along > Lmax || Math.abs(dx * uy - dy * ux) > 0.8) continue;
      this.hit(w, o, dmg, false, this.kindOf(w));
    }
  }
  /** 49차: 창·채찍이 묶는 시간(초) — 채찍은 휘감아 더 오래, 창은 꿰어 잠깐. 그 밖의 무기는 0 */
  private slowNext = 0;
  private reachBind(w: Walker) {
    const k = w.isPlayer ? (this.gear.reach ? this.gear.weapon ?? '' : '') : REACH_NPC.has(w.weapon ?? '') || w.spar?.reach ? w.weapon ?? '' : '';
    if (!k) return 0;
    return /whip/.test(k) ? 1.6 : 1.1;
  }
  /** 49차: 걸음 반쯤 상대 쪽으로 내딛는다 (막힌 칸이면 그대로) */
  private stepToward(w: Walker, tg: Walker, by: number) {
    const dx = tg.x - w.x, dy = tg.y - w.y, L = Math.hypot(dx, dy) || 1;
    const nx = w.x + (dx / L) * by, ny = w.y + (dy / L) * by;
    if (walkable(this.zone, Math.floor(nx), Math.floor(ny))) { w.x = nx; w.y = ny; }
  }

  // ───────────────────────── 59차: 몸끼리 겹치지 않게 ─────────────────────────
  // 보통 게임들의 방식을 섞었다: MMO(와우 · 로스트아크)는 사람끼리 지나가게 두고, 몹은 서로 밀어 둘레에 퍼지게(분리 조향) 한다.
  // 핵앤슬래시(디아블로 · 패스 오브 엑자일)는 적이 몸으로 길을 막는다(바디 블록). 리니지처럼 칸마다 한 명만 서게 하면 길이 자주 막힌다.
  // 그래서: 편 · 중립은 지나갈 수 있지만 멈추면 살짝 비켜서 겹쳐 서지 않고, 나를 노리는 적은 몸으로 막는다 (뚫고 지나갈 수 없다).
  private static SEP = 0.66; // 이만큼보다 가까우면 서로 민다 (칸 단위)
  private static BLOCK = 0.7; // 적이 나를 막는 거리
  private solidOf(w: Walker) {
    if (w.kind === 'remote' || w.down > 0 || w.mirror || w.fly || w.drift || w.actor || w.glide || w.cloak || w.cage) return false;
    if ((w.hover ?? 0) > 0.5 || !w.sprite.visible || w.sprite.alpha < 0.35 || w.sprite.destroyed) return false;
    if (w.isPlayer && (this.dead || this.invisible)) return false;
    return true;
  }
  /** 밀려나지 않는 이 (나 · 자리에 선 점원 · 앉은 이 · 노점 · 큰 보스) — 다른 이가 비켜 간다 */
  private anchored(w: Walker) {
    return w.isPlayer || w.speed === 0 || w.wait > 1e6 || !!w.still || !!w.pray || !!w.worship || !!w.choir || !!w.cards || !!w.monk || !!w.vend || !!w.taxi || w.preach !== undefined || !!w.watch || !!w.zb || !!w.fb || !!w.mdef?.boss || !!w.dash || !!w.emerging;
  }
  /** 나를 노리는 적 (막힌다) */
  private hostileToMe(w: Walker) {
    if (w.isPlayer || w.down > 0) return false;
    if (w.target === this.player) return true;
    if (w.mdef && !w.untilHit && !w.asleep && !w.beg && !w.feigned) return true;
    return w.kind === 'suturer' && !w.giveUp;
  }
  private separate(dt: number) {
    const S = WorldScene.SEP, B = WorldScene.BLOCK;
    const solid = this.walkers.filter((w) => this.solidOf(w));
    if (solid.length < 2) return;
    const grid = new Map<number, Walker[]>(), key = (i: number, j: number) => i * 4096 + j;
    for (const w of solid) { const k = key(Math.floor(w.x), Math.floor(w.y)); const c = grid.get(k); if (c) c.push(w); else grid.set(k, [w]); }
    const p = this.player, kk = Math.min(1, dt * 9), idx = new Map<Walker, number>(solid.map((w, n) => [w, n]));
    const nudge = (w: Walker, dx: number, dy: number) => {
      const nx = w.x + dx, ny = w.y + dy;
      if (!walkable(this.zone, Math.floor(nx), Math.floor(ny))) { // 벽이면 한 축으로만이라도
        if (walkable(this.zone, Math.floor(nx), Math.floor(w.y))) w.x = nx; else if (walkable(this.zone, Math.floor(w.x), Math.floor(ny))) w.y = ny;
        return;
      }
      if (w.mdef && !w.raider && this.inRest(nx, ny) && !this.inRest(w.x, w.y)) return; // 76차: 습격 괴물은 결계가 다시 서도 마을 안에 남아 싸운다 · 91차: 이미 안에 갇힌 것은 나갈 수 있게
      w.x = nx; w.y = ny;
    };
    for (const a of solid) {
      const ai = Math.floor(a.x), aj = Math.floor(a.y);
      for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) {
        for (const b of grid.get(key(ai + di, aj + dj)) ?? []) {
          if (b === a || (idx.get(b) ?? 0) <= (idx.get(a) ?? 0)) continue; // 한 쌍에 한 번
          let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
          const mePair = a === p || b === p, other = a === p ? b : a;
          const hostile = mePair && this.hostileToMe(other);
          const R = hostile ? B : S;
          if (d >= R) continue;
          if (d < 1e-4) { const t = ((idx.get(a) ?? 0) * 2.399) % (Math.PI * 2); dx = Math.cos(t); dy = Math.sin(t); d = 1e-4; } // 꼭 같은 자리면 정해진 쪽으로
          const ux = dx / d, uy = dy / d, over = (R - d) * kk;
          if (mePair) { // 나는 밀리지 않는다 — 상대가 비켜선다 (적은 바로, 편 · 중립은 천천히: 걸으면 지나갈 수 있다)
            if (this.anchored(other) && !other.isPlayer) continue;
            const s = hostile ? 1 : p.path.length ? 0.35 : 0.6, sg = other === b ? 1 : -1;
            nudge(other, ux * over * s * sg, uy * over * s * sg);
            continue;
          }
          const fa = this.anchored(a), fb = this.anchored(b);
          if (fa && fb) continue;
          // 76차: 길을 걷는 중이면 편 · 중립끼리는 서로 지나간다 (서로 노리는 사이만 막힌다) — 6층 은거울지기가 노점 사이에 끼어 못 움직이던 것.
          // 멈춰 서면 다시 밀어 겹치지 않게
          if ((a.path.length || b.path.length) && a.target !== b && b.target !== a) continue;
          // 걷는 쪽보다 서 있는 쪽이 더 비켜선다 (스타크래프트식 밀어내기)
          let wa = fa ? 0 : a.path.length ? 0.35 : 0.65, wb = fb ? 0 : b.path.length ? 0.35 : 0.65;
          const sum = wa + wb || 1; wa /= sum; wb /= sum;
          if (wa) nudge(a, -ux * over * wa, -uy * over * wa);
          if (wb) nudge(b, ux * over * wb, uy * over * wb);
        }
      }
    }
  }
  /** 59차: 내가 걷는 한 걸음을 막는 적이 있으면 그쪽으로 가는 성분을 빼고 옆으로 미끄러진다 (적은 뚫고 지나갈 수 없다) */
  private blockStep(w: Walker, nx: number, ny: number): [number, number] {
    const B = WorldScene.BLOCK;
    let mx = nx - w.x, my = ny - w.y;
    for (const h of this.walkers) {
      if (h === w || !this.hostileToMe(h) || !this.solidOf(h)) continue;
      const d1 = Math.hypot(w.x + mx - h.x, w.y + my - h.y);
      if (d1 >= B) continue;
      const tx = h.x - w.x, ty = h.y - w.y, d0 = Math.hypot(tx, ty) || 1e-4, ux = tx / d0, uy = ty / d0;
      const toward = mx * ux + my * uy;
      if (toward > 0) { mx -= ux * toward; my -= uy * toward; }
    }
    const fx = w.x + mx, fy = w.y + my;
    // 86차: 지금 선 칸이 막힌 칸이면(밀려 들어갔거나 발밑에 물건이 놓였다) 걸음을 막지 않는다 — 예전엔 그 칸을 영영 못 벗어났다
    const here = walkable(this.zone, Math.floor(w.x), Math.floor(w.y));
    return walkable(this.zone, Math.floor(fx), Math.floor(fy)) || (!here && w.isPlayer) ? [fx, fy] : [w.x, w.y];
  }
  /** 걷는 빠르기 (칸/초) — 59차: 곧장 다가설 때(closeIn)도 같은 빠르기를 쓰게 따로 뺐다 */
  private moveSpeed(w: Walker) {
    let speed = w.speed;
    if (w.isPlayer && this.kite && w.target) speed *= 0.72; // 49차: 시위를 당긴 채 걷는 동안은 늘 느리다 — 근접이 따라붙을 수 있게
    if (w.isPlayer && this.kite && w.act) speed *= 0.35; // 30차: 쏘는 동작 동안은 크게 느려진다 — 걸으며 쏘아도 무적이 아니게 (예전 0.8)
    if (w.flee > 0) speed = 1.9;
    if (w.isPlayer && isDanger(w.hp, w.maxHp)) speed *= DANGER_SPEED;
    if (w.isPlayer) speed *= this.load.speed * (this.hzKind === 3 ? 0.7 : this.hzKind === 4 ? 0.6 : 1); // 47차 무게 · 50차 가시밭 · 물가는 더디다
    if (w.isPlayer && this.hooks.trait?.() === 'sprinter') speed *= 1.08; // 122차 육상 선수
    if (w.isPlayer && this.invisible) speed *= 2; // 90차: 관리자 투명 상태는 두 배로 빨리 (둘러보기)
    if (w.kind === 'thug' && w.pick && w.pick.flee > 0 && !w.target) speed = 2.0; // 35차 → 42차: 너무 빨라 잡을 수 없었다 — 나(2.3)보다 조금 느리게
    else if (w.kind === 'thug' && w.target) speed = w.weak ? 1.05 : w.gang === 'robber' ? 1.95 : w.gang === 'mafia' ? 1.75 : w.gang === 'boxer' ? 1.9 : w.gang === 'enforcer' ? 1.7 : w.gang === 'pickpocket' ? 2.1 : w.gang === 'collector' ? 1.85 : 1.6;
    else if (w.kind === 'thug' && w.stalk) speed = w.weak ? 0.85 : 1.3;
    if (w.mdef && w.target) speed = w.mdef.speed * 1.35;
    if (w.gdef && w.target) speed = w.gdef.speed * 2.4;
    if (w.kind === 'goat') speed = w.henChase ? 1.3 : w.flee > 0 ? 5.2 : w.target ? 2.1 : 0.85; // 103차 암탉을 쫓는 염소는 암탉(놀라면 2.6)보다 느리게
    if (w.kind === 'dog') speed = w.flee > 0 ? 3.4 : w.target ? 2.05 : 0.9; // 나(2.3)보다 조금 느리다 — 달아나면 산다 // 죽기 직전의 염소는 믿기지 않게 빠르다
    if (!w.isPlayer && w.target === this.player && this.kite && w.flee <= 0) speed *= 1.25; // 49차: 쏘며 물러나는 나를 쫓는 것들은 조금 더 빨리 따라붙는다 (그냥 달아나면 여전히 산다)
    if (w.slowT && w.slowT > 0) speed *= 0.5;
    return speed;
  }
  private stepWalker(w: Walker, dt: number) {
    if (w.climb) return this.stepClimb(w, dt);
    if (!w.path.length) return false;
    const [ti, tj] = w.path[0];
    const tx = ti + 0.5, ty = tj + 0.5;
    const dx = tx - w.x, dy = ty - w.y, dist = Math.hypot(dx, dy);
    // 바라보는 쪽은 앞으로 갈 두세 칸의 평균으로 정한다 (지그재그 길에서도 몸이 한쪽을 본다)
    let ax = 0, ay = 0;
    const look = Math.min(3, w.path.length);
    for (let k = 0; k < look; k++) { ax += w.path[k][0] + 0.5; ay += w.path[k][1] + 0.5; }
    if (!(w.isPlayer && this.kite && w.act && w.target)) w.dir = dirFromTile(ax / look - w.x, ay / look - w.y, w.dir); // 무빙샷: 쏘는 동안은 표적을 본다
    const speed = this.moveSpeed(w);
    // 괴물은 휴식 공간에 들어오지 못한다
    if (w.mdef && !w.raider && this.inRest(tx, ty) && !this.inRest(w.x, w.y)) { w.path = []; return false; } // 91차: 안에 갇힌 괴물(돌진 · 밀림)은 걸어 나갈 수 있다
    const step = speed * dt;
    if (w.isPlayer && !this.dead) { // 59차: 나를 노리는 적은 뚫고 지나갈 수 없다
      let [bx, by] = dist <= step ? this.blockStep(w, tx, ty) : this.blockStep(w, w.x + (dx / dist) * step, w.y + (dy / dist) * step);
      if (bx === tx && by === ty) { w.x = tx; w.y = ty; w.path.shift(); w.repathN = 0; return true; }
      // 80차: 밀려서(몸 겹침 · 맞고 밀림 · 끊긴 화면 뒤의 큰 걸음) 길 한가운데서 벗어나 칸 모서리에 걸리면 — 한 축씩 미끄러져 지나간다
      if (bx === w.x && by === w.y && !walkable(this.zone, Math.floor(w.x + (dx / dist) * step), Math.floor(w.y + (dy / dist) * step))) {
        const sx = w.x + Math.sign(dx) * Math.min(Math.abs(dx), step), sy = w.y + Math.sign(dy) * Math.min(Math.abs(dy), step);
        const ax = walkable(this.zone, Math.floor(sx), Math.floor(w.y)) ? this.blockStep(w, sx, w.y) : null;
        const ay = walkable(this.zone, Math.floor(w.x), Math.floor(sy)) ? this.blockStep(w, w.x, sy) : null;
        const pick = ax && (ax[0] !== w.x || ax[1] !== w.y) ? ax : ay;
        if (pick) [bx, by] = pick;
      }
      const moved = Math.hypot(bx - w.x, by - w.y);
      w.x = bx; w.y = by;
      if (moved < step * 0.15) {
        w.blockT = (w.blockT ?? 0) + dt;
        if (w.blockT > 0.6) {
          w.blockT = 0;
          // 80차: 적이 막은 게 아니면 그 자리에서 길을 다시 찾아 이어 간다 (두 번까지) — 중간에 멈춰 서던 것
          const end = w.path[w.path.length - 1];
          const foe = this.walkers.some((h) => h !== w && this.hostileToMe(h) && Math.hypot(h.x - w.x, h.y - w.y) < WorldScene.BLOCK + 0.3);
          if (!foe && end && (w.repathN ?? 0) < 2) {
            const np = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), end[0], end[1]);
            w.repathN = (w.repathN ?? 0) + 1;
            if (np && np.length) { w.path = np; return moved > 1e-4; }
          }
          w.path = []; w.repathN = 0;
        }
        return moved > 1e-4;
      } // 정면으로 막혀 오래 서 있으면 멈춘다
      w.blockT = 0;
      return true;
    }
    // 60차 3단계 후속: 노점 · 앉은 영혼처럼 밀리지 않는 이가 길목 칸에 서 있으면, 걸어도 몸 겹침 밀어내기에 되밀려 제자리걸음이 된다.
    // 한동안 나아가지 못하면 그 칸들을 피해 길을 다시 찾고, 가려던 칸이 막혀 있으면 거기서 멈춘다
    const at = w.stepAt;
    if (!at || Math.hypot(w.x - at[0], w.y - at[1]) > Math.max(0.05, speed * 0.24)) { if (at) w.stuckN = 0; w.stepAt = [w.x, w.y]; w.stuckT = 0; } else w.stuckT = (w.stuckT ?? 0) + dt; // 0.8초 동안 걸을 거리의 3할도 못 갔으면 막힌 것
    if ((w.stuckT ?? 0) > 0.8) {
      w.stuckT = 0; w.stepAt = undefined; w.stuckN = (w.stuckN ?? 0) + 1;
      const blocked = new Set<number>();
      for (const o of this.walkers) if (o !== w && !o.isPlayer && this.anchored(o) && this.solidOf(o) && Math.abs(o.x - w.x) < 6 && Math.abs(o.y - w.y) < 6) blocked.add(Math.floor(o.x) * 4096 + Math.floor(o.y));
      // 걷는 둘이 한 칸을 맞서 지나가려다 서로 밀어 둘 다 멈춘 때: 곁의 걷는 이가 선 칸도 피한다
      for (const o of this.walkers) if (o !== w && !o.isPlayer && this.solidOf(o) && Math.hypot(o.x - w.x, o.y - w.y) < 1.2) blocked.add(Math.floor(o.x) * 4096 + Math.floor(o.y));
      blocked.delete(Math.floor(w.x) * 4096 + Math.floor(w.y));
      const [fi, fj] = w.path[w.path.length - 1];
      if (w.stuckN < 2 && blocked.size && !blocked.has(fi * 4096 + fj)) {
        const np = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), fi, fj, (i, j) => walkable(this.zone, i, j) && !blocked.has(i * 4096 + j));
        if (np && np.length) { w.path = np; return true; }
      }
      // 길을 바꿔도 안 되면 그 자리에 선다 — 다음 생각에서 다른 곳으로 간다 (영영 제자리걸음하지 않게)
      w.path = []; w.stuckN = 0;
      if (!w.target) w.wait = Math.max(w.wait, 0.6 + Math.random());
      return false;
    }
    if (dist <= step) { w.x = tx; w.y = ty; w.path.shift(); } else { w.x += (dx / dist) * step; w.y += (dy / dist) * step; }
    return true;
  }

  // ───────────────────────── 매 장면 ─────────────────────────
  private update(dt: number, realDt = dt) {
    this.frameWork = 0; // 120차: 이번 프레임에 그리기에 쓴 시간
    const p = this.player;
    this.drawSparks(realDt);
    if (this.splits.length) this.updateSplits(realDt); // 45차 두 동강
    this.drawFire(realDt);
    if (this.zone.hell) { this.drawEmbers(realDt); this.updateHound(dt); this.updateTorture(dt); this.drawGuardFx(dt); this.drawLiquid(realDt); }
    if (this.realm === 'heaven') { this.updateHeaven(realDt); if (this.palaceBg) this.updatePalaceBeam(realDt); }
    if (this.shoreFx) this.updateShore(realDt);
    if (this.shipGo) this.updateShip(realDt);
    if (this.zone.homeAlley && !this.zone.interior && this.realm === 'real') {
      const a = this.zone.homeAlley, pl = this.player, hm = this.zone.home;
      if (hm && Math.hypot(pl.x - hm.i - 0.5, pl.y - hm.j - 0.5) < 9) this.fromHome = true; // 118차: 집에서 나와 골목 어귀를 지날 때는 혼잣말이 없다 (집으로 갈 때만)
      const inA = pl.x >= a.i0 && pl.x <= a.i1 + 1 && pl.y >= a.j0 && pl.y <= a.j1 + 1;
      if (inA && !this.inAlley) { this.inAlley = true; this.yunaeAge = Math.floor(Math.random() * 3) as 0 | 1 | 2; this.placeYunae(); if (!this.fromHome) { this.hooks.homeAlley(); if (Math.random() < 0.22) this.ambushT = 2.2 + Math.random() * 2; } this.fromHome = false; } // 가끔 집 가는 길에 대식자
      else if (!inA && this.inAlley && (pl.x > a.i1 + 6 || pl.y > a.j1 + 6)) this.inAlley = false;
    }
    if (this.ambushT > 0 && (this.ambushT -= dt) <= 0 && !this.zone.interior) this.spawnSuturer();
    if (this.wardUntil > this.time && !this.dead && Math.random() < dt * 22) { // 55차 신앙의 가호: 금빛이 몸을 두른다
      const [wx, wy] = iso(p.x, p.y), a = Math.random() * Math.PI * 2;
      this.sparks.push({ x: wx + Math.cos(a) * 16, y: wy - 20 + Math.sin(a) * 8 - Math.random() * 24, vx: 0, vy: -24 - Math.random() * 20, t: 0.6, col: 0xfff0b0 });
    }
    if (this.goatT > 0 && (this.goatT -= dt) <= 0) { this.goatT = -1; if (!this.walkers.some((x) => x.kind === 'goat')) this.spawnGoat(); }
    if (this.mutterT > 0) this.mutterT -= dt;
    if (this.bossBackT > 0 && (this.bossBackT -= dt) <= 0) { this.bossBackT = -1; this.bossByElevator(); } // 49차: 층주가 엘리베이터를 타고 돌아온다
    if (this.elev) this.updateElevator(dt);
    if (this.zone.hell) this.updateAdminElev(dt); // 52차 관리자 악마
    if (this.realm === 'real') this.updateBeskCollector(dt); // 52차 베스크의 수금원
    if (this.realm === 'real') { this.updateShopHeat(); if (this.clerkDue >= 0 && this.time >= this.clerkDue) { this.clerkDue = -1; this.clerkArrive(); } } // 81차
    if (this.gkVisitT > 0 && (this.gkVisitT -= dt) <= 0) { this.gkVisitT = -1; this.spawnGkWalk(); } // 48차: 염소대왕이 가끔 층을 거닌다
    if (this.dogT > 0 && (this.dogT -= dt) <= 0) { this.dogT = -1; if (!this.walkers.some((x) => x.kind === 'dog' && x.down <= 0)) this.spawnDogs(); }
    if (this.realm === 'real' && !this.zone.interior && this.netRole !== 'guest' && (this.brawlT -= dt) <= 0) { this.brawlT = 70 + Math.random() * 80; this.startBrawl(); } // 42차: 거리 싸움은 드물게
    if (this.kerb) this.updateKerberos(dt);
    if (this.guide) this.updateGuide(dt);
    if (this.netRole !== 'guest' && (this.fbWarns.length || this.walkers.some((w) => w.fb || (w.mdef?.boss && BOSS_SK[w.mdef.key])))) this.updateFieldBosses(dt);
    else if (this.netRole === 'guest' && this.fbWarns.length) this.tickFbWarns(dt); // 52차
    if (this.netRole === 'host') this.hostTick(dt);
    else if (this.netRole === 'guest') this.guestTick();
    this.updateLandmarks(dt);
    if (this.hazeOn && this.terraceSky) { this.terraceSky.width = this.app.screen.width; this.terraceSky.height = this.app.screen.height; }
    if (this.gateWant) { // 59차: 감옥문 앞에 닿으면 열쇠를 쓸지 묻는다
      const g = this.gateWant, sd = this.gateSide(g);
      if (Math.hypot(sd[0] + 0.5 - this.player.x, sd[1] + 0.5 - this.player.y) < 1.2) void this.useGate(g);
      else if (!this.player.path.length) this.gateWant = null;
    }
    if (this.stairWant && this.heavenStair) {
      const st = this.heavenStair;
      if (Math.hypot(st.i + 0.5 - this.player.x, st.j + 0.5 - this.player.y) < 1.6) { this.stairWant = false; this.hooks.heavenAct('terrace'); }
      else if (!this.player.path.length) this.stairWant = false;
    }
    if (this.jabT > 0) this.jabT -= dt;
    if (!this.buffReady) { this.buffReady = true; this.buffHp = this.hooks.buffGet?.() ?? 0; if (this.buffHp > 0) this.hooks.buff?.(this.buffHp); } // 118차
    if (this.overHp > 0) { this.overHp = Math.max(0, this.overHp - (this.overMax / 600) * dt); if (Math.floor(this.time * 2) !== Math.floor((this.time - dt) * 2)) this.hooks.over(this.overHp); }
    if (this.portal) this.updatePortal(dt);
    this.time += dt;
    if (this.stun > 0) { this.stun -= dt; p.path = []; }
    this.watchStuck(dt);
    const clk = bangkokClock();
    const nf = nightFactor(clk.h, clk.m);
    // 대식자: 죄를 지었을 때 가끔(35%) 하나가 나타난다. 오래 도망치면(14칸 밖에서 8초) 포기하고, 표시가 사라져도 물러난다
    const sut = this.walkers.filter((w) => w.kind === 'suturer');
    if (!sut.length) this.suturerT -= dt;
    if (this.sutDue >= 0) {
      this.sutDue -= dt;
      if (this.sutDue < 0) { if (this.criminalT > 0 && !this.dead && !sut.length) { this.spawnSuturer(); this.suturerT = 300; } }
    }
    for (const s of sut) {
      if (s.gunEater) continue; // 81차: 총을 든 대식자는 thinkGunEater가
      if (s.pk) { // 55차 PK 대식자: 쉽게 물러나지 않는다 (40초 넘게 멀리 떨어지거나 쫓는 시간이 끝나야)
        const d = Math.hypot(s.x - p.x, s.y - p.y);
        s.farT = d > 16 ? (s.farT ?? 0) + dt : 0;
        if (!this.dead && this.pkUntil > this.time && s.farT < 40 && !s.giveUp) { if (s.down <= 0) s.target = p; continue; }
        if (!s.giveUp) { s.giveUp = true; this.bubble(s, t().suturerGiveUp); }
        s.target = null;
        if (d > 16) this.removeWalker(s); else if (s.flee <= 0) s.flee = 6;
        continue;
      }
      if (this.zone.interior?.rest) { s.target = null; continue; } // 성소: 문턱에서 기다리다 돌아간다
      const d = Math.hypot(s.x - p.x, s.y - p.y);
      s.farT = d > 14 ? (s.farT ?? 0) + dt : 0;
      if (this.criminalT > 0 && !this.dead && s.farT < 8 && !s.giveUp) { if (s.down <= 0) s.target = p; continue; }
      if (!s.giveUp && s.farT >= 8) { s.giveUp = true; this.bubble(s, t().suturerGiveUp); }
      s.target = null;
      if (d > 16) this.removeWalker(s);
      else if (s.flee <= 0) s.flee = 6;
    }
    this.separate(dt); // 59차: 겹쳐 선 몸을 떼어 놓는다
    for (const w of [...this.walkers]) {
      if (w.kind === 'remote') {
        if (w.lingerT !== undefined) {
          // 싸우다 나간 사람의 몸: 30초 뒤 사라진다
          w.lingerT -= dt;
          this.pose(w, false, dt);
          if (w.lingerT <= 0) { w.sprite.destroy(); w.bubble?.destroy(); w.bubble = undefined; this.walkers.splice(this.walkers.indexOf(w), 1); }
          continue;
        }
        this.moveRemote(w, dt);
        if (w.bubble) { // 91차 채팅: 다른 사람 머리 위 말풍선도 따라가고 사라진다
          w.bubbleT -= dt;
          const [bx, by] = iso(w.x, w.y);
          w.bubble.position.set(bx, by - 46 * bk(w));
          if (w.bubbleT <= 0) { w.bubble.destroy(); w.bubble = undefined; }
        }
        continue;
      }
      if (w.mirror) this.moveMirror(w, dt);
      else if (w.down > 0) {
        if (w.isPlayer && !this.dead) { w.down -= dt; if (w.down <= 0) { w.down = 0; w.riseT = 0.4; } } // 42차: 깨어나 일어선다
        if (!w.isPlayer) {
          w.down -= dt;
          if (w.down <= 0) {
            if (w.fb) { this.removeWalker(w); continue; } // 31차: 쓰러진 필드 보스는 사라진다 (다시 나올 때는 정해진 시간 뒤)
            if (w.kind === 'suturer') { this.removeWalker(w); continue; }
            if (w.kind === 'goat') { this.removeWalker(w); this.goatT = 90 + Math.random() * 90; continue; }
            if (w.kind === 'dog') { this.removeWalker(w); if (!this.walkers.some((x) => x.kind === 'dog' && x.down <= 0)) this.dogT = 120 + Math.random() * 120; continue; }
            if (w.reviveUp) { w.reviveUp = false; w.hp = Math.round(w.maxHp * 0.55); w.act = null; w.riseT = 0.4; w.sprite.rotation = 0; w.target = this.dead ? null : this.player; w.repathT = 0; continue; } // 실에 끌려 일어선다
            if (w.mdef) { if (w.mdef.boss || w.raider || w.invader || w.kid || w.lurk || w.insitor || !this.zone.hell) this.removeWalker(w); else this.spawnMonster(w); continue; }
            if (w.gdef && w.reinf !== undefined) { this.removeWalker(w); continue; } // 69차: 증원 경비병은 쓰러지면 돌아오지 않는다
            if (w.gdef) { const g = this.makeGuard(w.gdef, w.post ?? 0); this.removeWalker(w); this.walkers.push(g); continue; }
            if (w.kind === 'fighter') { this.reviveFighter(w); continue; }
            if (w.noeulAlly) { w.hp = Math.round(w.maxHp * 0.4); w.act = null; w.riseT = 0.5; w.sprite.rotation = 0; const ul = t().crusadeNoeulUp; this.bubble(w, ul[Math.floor(Math.random() * ul.length)]); continue; } // 45차
            if (w.kind === 'marionette') { if (w.petKey) { this.hooks.petGone('dead'); this.hooks.notice(t().petDied.replace('{m}', w.petName ?? '')); } this.removeWalker(w); continue; } // 43차: 줄이 끊긴 인형은 다시 일어나지 않는다 · 60차 길들인 짐승도
            if (w.standAt) { w.x = w.standAt[0]; w.y = w.standAt[1]; w.standAt = undefined; } // 81차: 서 있던 자리로
            if (w.monkFist) { w.hp = w.maxHp; w.act = null; w.riseT = 0.4; w.sprite.rotation = 0; w.target = this.dead ? null : this.player; w.repathT = 0; continue; } // 114차
            if (w.kind === 'soul' || w.kind === 'vendor') { w.hp = w.maxHp; continue; }
            if (w.hguard) { w.hp = w.maxHp; w.act = null; w.riseT = 0.4; w.sprite.rotation = 0; w.target = this.dead || this.subdued ? null : this.player; w.repathT = 0; continue; } // 81차 치안 천사
            if (w.kind === 'clerk' && this.realm === 'real') continue; // 81차: 쓰러진 점원은 새 직원이 올 때까지 그대로
            if (this.realm === 'heaven' && (w.kind === 'passer' || w.kind === 'angel')) { w.hp = w.maxHp; w.flee = 2; continue; } // 21차: 천국에서는 아무도 죽지 않는다 — 털고 일어난다
            if (w.kind !== 'passer' && w.kind !== 'thug') { w.hp = w.maxHp; w.act = null; w.riseT = 0.5; w.sprite.rotation = 0; w.target = null; w.flee = 0; w.path = []; w.kb = undefined; continue; } // 81차: 이름 있는 이 · 점원 · 자리 지키는 이는 그 자리에서 털고 일어난다 (예전엔 거리의 아무 곳으로 다시 태어났다)
            this.spawnNpc(w.kind as NpcKind, w);
          }
        }
      } else if (!(w.isPlayer && this.dead)) this.fight(w, dt);
      if (w.sprite.destroyed) continue;
      const stepped = w.mirror ? w.mirror.mv : w.down <= 0 && !(w.isPlayer && this.dead) && this.stepWalker(w, dt);
      // 61차: 곧장 다가서는 몹 · 경비병도 걷는 모습 (무빙샷을 쫓을 때 미끄러지던 것)
      const moving = stepped || (!!w.closeT && w.closeT > 0 && w.down <= 0 && !w.act);
      if (w.closeT) w.closeT = Math.max(0, w.closeT - dt);
      if (!w.isPlayer && !w.mirror && !w.rid && w.speed > 0 && !w.fly && !w.drift && w.down <= 0 && w.path.length && !w.target && !w.act) { // 76차: 끼어서 못 움직이는 이 (6층 은거울지기)
        const st = (w.stuck ??= { x: w.x, y: w.y, t: 0, n: 0 });
        st.t += dt;
        if (st.t > 2.5) {
          if (Math.hypot(w.x - st.x, w.y - st.y) < 0.12) {
            w.path = []; w.wait = 0.4 + Math.random() * 0.8; st.n++;
            if (st.n >= 3) { const sp = randomWalkTileNear(this.zone, Math.floor(w.x), Math.floor(w.y), 2, ['walk', 'lot', 'park', 'soi', 'cross']); if (sp) { w.x = sp[0] + 0.5; w.y = sp[1] + 0.5; } st.n = 0; }
          } else st.n = 0;
          st.x = w.x; st.y = w.y; st.t = 0;
        }
      }
      // 42차: 주요 인물의 고유 동작 (서 있을 때 가끔 한 번 — 장부에 적기 · 등불 들기 · 안경 고쳐 쓰기 · 랩 한 소절)
      if (!w.isPlayer && !moving && !w.act && w.down <= 0 && w.cs?.counts.gest) { w.gestT = (w.gestT ?? 3 + Math.random() * 5) - dt; if (w.gestT <= 0) { w.act = { anim: 'gest', t: 0 }; w.gestT = 7 + Math.random() * 9; } }
      if (!w.isPlayer && w.down <= 0 && !w.mirror) this.think(w, moving, dt, nf);
      if (w.sprite.destroyed) continue;
      w.anim = moving && !w.drift ? w.anim + dt * (w.flee > 0 ? 1.9 : w.speed) * 8.5 * (w.isPlayer ? Math.max(0.35, this.load.speed) : 1) : 0; // 55차: 떠 다니는 이는 걷지 않는다 // 48차: 무거우면 발걸음도 느리다 (미끄러지지 않게)
      this.pose(w, moving && !w.drift, dt);
      if (w.isPlayer && this.load.crawl && !w.act && w.down <= 0 && !this.dead && !w.fly) { // 48차: 누운 그림 대신 짐에 짓눌려 허리를 숙이고 끌듯이 걷는다
        const lean = /e/.test(w.dir) ? 0.2 : /w/.test(w.dir) ? -0.2 : 0;
        w.sprite.rotation = lean + (moving ? Math.sin(w.anim * 1.6) * 0.04 : 0);
        w.sprite.scale.y *= 0.86;
      }
      const [sx, sy] = iso(w.x, w.y);
      // 취객은 걸을 때 비틀거린다
      const sway = w.weak === 'drunk' && moving ? Math.sin(this.time * 3.1 + w.home[0]) * 2.2 : 0;
      let lx = 0, ly = 0;
      if (w.lungeT && w.lungeT > 0 && w.target) { // 24차: 때리는 순간 반 걸음 앞으로
        const [tx2, ty2] = iso(w.target.x, w.target.y), q = Math.sin((w.lungeT / 0.1) * Math.PI) * 4, L = Math.hypot(tx2 - sx, ty2 - sy) || 1;
        lx = ((tx2 - sx) / L) * q; ly = ((ty2 - sy) / L) * q; w.lungeT -= dt;
      }
      // 43차: 마지막 일격에 날아가는 몸 — 포물선으로 떴다가 떨어지며 살짝 돈다. 땅에 닿으면 쿵 · 먼지
      let fy = 0;
      if (w.fly) {
        w.fly.t += dt;
        const q = Math.min(1, w.fly.t / w.fly.dur);
        fy = Math.sin(q * Math.PI) * w.fly.h;
        w.sprite.rotation = w.fly.spin * Math.sin(q * Math.PI * 0.5) * (q < 1 ? 1 : 0.6);
        if (q >= 1) {
          sfx.thud(this.spotOf(w));
          for (let k = 0; k < 10; k++) { const a = Math.PI + Math.random() * Math.PI, v = 30 + Math.random() * 50; this.sparks.push({ x: sx, y: sy, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.3, t: 0.25 + Math.random() * 0.15, col: this.realm === 'heaven' ? 0xf4eedc : 0x8a7e6e }); }
          if (w.fly.mine) { this.shakeT = Math.max(this.shakeT, 0.12); this.shakeA = Math.max(this.shakeA, 3); } // 45차 후속: 내가 쓰러뜨린 몸이 떨어질 때만
          w.fly = undefined;
        }
      } else if (w.sprite.rotation && w.down <= 0 && !(w.isPlayer && this.load.crawl && !w.act && !this.dead)) w.sprite.rotation = 0;
      const hov = w.drift ? 14 + Math.sin(this.time * 2.1 + w.home[0]) * 3 : 0; // 55차: 땅에서 한 뼘 떠서 둥둥
      if (w.hshadow) { w.hshadow.position.set(sx, sy); w.hshadow.zIndex = w.x + w.y - 0.2; w.hshadow.alpha = w.sprite.alpha * (0.85 - Math.sin(this.time * 2.1 + w.home[0]) * 0.1); w.hshadow.scale.set(1 - Math.sin(this.time * 2.1 + w.home[0]) * 0.06); }
      w.sprite.position.set(sx + sway + lx, sy + ly - fy - hov - (w.kind === 'goatking' ? GK_LIFT : 0) + (w.isPlayer ? this.wadeSink : 0) + this.stairDrop(w.x, w.y) - this.stairRise(w.x, w.y)); // 69차: 구덩이 계단을 내려가면 몸도 내려간다 // 32차: 염소대왕은 흑요석 단 위 · 50차: 물에 들어가면 잠긴다
      // 45차: 기술 있는 층주(1층 아쉬갈)는 불길을 두른다 — 성을 내면 더 크고 붉게, 둘레로 불티가 오른다
      if (w.mdef?.boss && BOSS_SK[w.mdef.key] && this.zone.hell) {
        if (!w.bossGlow) { const g = new Sprite(this.glowTex()); g.anchor.set(0.5); g.blendMode = 'add'; g.eventMode = 'none'; this.objects.addChild(g); w.bossGlow = g; }
        const g = w.bossGlow, rg = w.raged ? 1 : 0, pul = 0.5 + 0.5 * Math.sin(this.time * (3 + rg * 3));
        g.visible = w.down <= 0 && w.sprite.visible;
        g.tint = rg ? 0xff3a10 : 0xff7a20;
        g.position.set(sx, sy - 34 * (w.size ?? 1));
        g.scale.set((2.4 + rg * 0.9 + pul * 0.35) * (w.size ?? 1) * 0.5);
        g.alpha = 0.32 + rg * 0.18 + pul * 0.12;
        g.zIndex = w.x + w.y - 0.05;
        if (w.down <= 0 && Math.random() < dt * (6 + rg * 10)) { const a = Math.random() * Math.PI * 2; this.sparks.push({ x: sx + Math.cos(a) * 22 * (w.size ?? 1), y: sy - 6 - Math.random() * 40, vx: (Math.random() - 0.5) * 20, vy: -40 - Math.random() * 40, t: 0.9 + Math.random() * 0.6, col: rg ? 0xff4a1a : 0xffa040 }); }
      }
      if (w.squashT && w.squashT > 0) { const q = w.squashT / 0.13; w.sprite.scale.x *= 1 + 0.16 * q; w.sprite.scale.y *= 1 - 0.13 * q; w.squashT -= dt; }
      if (this.darkOn && !w.isPlayer && w.sprite.visible && this.darkA(w.x, w.y) > 0.6) w.sprite.visible = false; // 60차: 칠흑 속에 선 것은 보이지 않는다
      w.sprite.zIndex = w.down > 0 ? w.x + w.y - 0.3 : w.x + w.y + (w.kind === 'goatking' ? 7.4 : 0) + (w.zb ?? 0); // 32차: 옥좌는 단의 앞 모서리보다 앞에 (단 위에 앉아 있다)
      // 42차: 할아버지 전용 몸은 머리가 몸 가운데에 있어 안경을 ±0.4만 민다 (사람 몸 때의 ±1.5는 안경이 얼굴 밖으로 나갔다)
      if (w.glasses) { const fr = w.dir === 'ne' || w.dir === 'nw' || w.dir === 'n'; w.glasses.visible = !fr && w.down <= 0 && w.sprite.visible; w.glasses.position.set(sx + (w.dir === 'sw' || w.dir === 'w' ? -0.4 : w.dir === 'se' || w.dir === 'e' ? 0.4 : 0), sy - (w.sprite.height * w.sprite.anchor.y - 5.5)); w.glasses.zIndex = w.x + w.y + 0.004; }
      if (w.pack?.vend) {
        // 31차: 장사꾼 차림 — 왼쪽 아래(sw)·오른쪽 아래(se)만 본다 (그림은 sw 기준, se는 좌우 뒤집기)
        if (w.dir !== 'sw' && w.dir !== 'se') w.dir = this.player.x - w.x - (this.player.y - w.y) >= 0 ? 'se' : 'sw';
        const flip = w.dir === 'se', on = w.down <= 0 && w.sprite.visible && !(w.art && w.sprite.texture === w.art); // 48차: 관리자 도트엔 차림이 그려져 있다
        for (const [sp, layer, dz] of [[w.pack.under, 'under', -0.003], [w.pack.over, 'over', 0.003]] as const) {
          const tx = vendorGear(w.pack.vend, layer);
          sp.visible = on && !!tx;
          if (!tx) continue;
          if (sp.texture !== tx) sp.texture = tx;
          sp.anchor.set(VGEAR_FOOT[0], VGEAR_FOOT[1]);
          sp.scale.set(0.5 * bk(w) * (flip ? -1 : 1), 0.5 * bk(w));
          sp.position.set(sx, sy);
          sp.zIndex = w.x + w.y + dz;
        }
      } else if (w.pack) {
        // 31차: 마스크 소녀의 짐 — 바라보는 쪽마다 앞·뒤·옆 그림, 몸 뒤와 앞에 나눠 겹친다 (관리자 도트가 서 있을 땐 숨김: 그 그림에 이미 그려 넣었을 수 있다)
        const pk = packFor(w.dir), on = w.down <= 0 && w.sprite.visible && !(w.art && w.sprite.texture === w.art);
        const bob = moving && Math.floor(this.time * 8) % 2 ? -1 : 0;
        for (const [sp, tx, dz] of [[w.pack.under, pk.under, -0.003], [w.pack.over, pk.over, 0.003]] as const) {
          sp.visible = on;
          if (sp.texture !== tx) sp.texture = tx;
          sp.anchor.set(PACK_FOOT[0], PACK_FOOT[1]);
          sp.scale.set(0.5 * bk(w) * (pk.flip ? -1 : 1), 0.5 * bk(w));
          sp.position.set(sx, sy + bob);
          sp.zIndex = w.x + w.y + dz;
        }
      }
      if (w.horns) { w.horns.visible = w.down <= 0 && w.sprite.visible; w.horns.position.set(sx, sy - 47 * bk(w)); w.horns.zIndex = w.x + w.y + 0.003; }
      if (w.vend === 'parlo') this.cigFx(w, dt); // 109차
      if (w.sign) { // 83차 주식 아저씨의 팻말: 머리 위 두 손에 — 등지면 뒷면이 몸 뒤로. 외칠 때(팔 흔들기) 들썩인다
        const k = bk(w), backSide = w.dir === 'n' || w.dir === 'ne' || w.dir === 'nw';
        const tx = this.signTex(backSide); if (w.sign.texture !== tx) w.sign.texture = tx;
        const pump = w.act?.anim === 'gest' ? Math.abs(Math.sin(w.act.t * 9)) * 2.6 : 0, bob = moving ? (Math.floor(w.anim) % 2) * 0.8 : 0;
        w.sign.visible = w.down <= 0 && w.sprite.visible;
        w.sign.alpha = w.sprite.alpha;
        w.sign.scale.set(0.25 * k);
        w.sign.position.set(sx + (w.dir === 'se' || w.dir === 'e' ? 1.2 : w.dir === 'sw' || w.dir === 'w' ? -1.2 : 0) * k, w.sprite.position.y - (44.5 - bob + pump) * k);
        w.sign.zIndex = w.x + w.y + (backSide ? -0.004 : 0.004);
      }
      if (w.ferum) { // 34차: 어깨 뒤 두 팔 — 오른쪽은 망치를 내리치고, 왼쪽은 집게를 든 채 살짝 흔들린다
        const k = bk(w), strike = Math.max(0, Math.sin(this.time * 2.6));
        w.ferum.arms.forEach((a, n) => {
          const side = n ? -1 : 1;
          a.visible = w.down <= 0 && w.sprite.visible;
          a.position.set(sx + side * 8 * k, sy - 33 * k);
          a.scale.set(0.5 * k * side, 0.5 * k);
          a.rotation = side * (n ? -0.1 + Math.sin(this.time * 1.3) * 0.06 : -0.35 + strike * strike * 0.75);
          a.zIndex = w.x + w.y - 0.004;
        });
      }
      if (w.devTail) { // 33차: 허리 뒤로 나와 살랑인다 (돌아서면 앞쪽으로 보인다)
        const back = w.dir === 'ne' || w.dir === 'nw' || w.dir === 'n';
        const flip = w.dir === 'se' || w.dir === 'e' || w.dir === 'ne' ? -1 : 1;
        w.devTail.visible = w.down <= 0 && w.sprite.visible;
        const tk = w.insitor ? (w.size ?? 1) : 1; // 103차 인시토르: 몸 크기만큼 꼬리도
        w.devTail.position.set(sx + flip * 5 * BODY_K * tk, sy - (w.tailY ?? 17) * bk(w));
        w.devTail.scale.set(0.5 * BODY_K * flip * tk, 0.5 * BODY_K * tk);
        w.devTail.rotation = Math.sin(this.time * 2.1 + w.home[0]) * 0.22 * flip;
        w.devTail.zIndex = w.x + w.y + (back ? 0.004 : -0.004);
      }
      if (w.wings) {
        const up = w.dir === 'ne' || w.dir === 'nw' || w.dir === 'n';
        w.wings.visible = w.down <= 0 && w.sprite.visible;
        const seat = w.still === 'lotus' || w.still === 'sit' ? 14 : 0; // 34차: 앉은 천사는 어깨가 낮다 (날개가 머리 위에 떠 있던 것)
        w.wings.position.set(sx, sy - hov - (27 - seat) * bk(w) - (w.wingK ? (w.wingK - 1) * 6 * BODY_K : 0)); // 55차: 떠 있는 만큼
        w.wings.alpha = w.sprite.alpha;
        w.wings.zIndex = w.x + w.y + (up ? 0.002 : -0.002);
        const wk = 0.5 * BODY_K * (w.wingK ?? 1) * (seat ? 0.86 : 1);
        let open = 1;
        if (w.tail?.kind === 'accubus') { // 54차 아큐버스 날개: 사이에 따라 편다 — 연인은 활짝 · 친구는 반쯤 · 가족은 감싸듯 접고 · 홀로는 늘어뜨린다
          const am = this.accMode, near = Math.hypot(this.player.x - w.x, this.player.y - w.y) < 2.5;
          const want = am === 'lover' ? (near ? 1.22 : 1.08) : am === 'friend' ? 0.84 : am === 'family' ? 0.6 : am === 'alone' ? 0.46 : 0.9;
          w.wingOpen = (w.wingOpen ?? want) + (want - (w.wingOpen ?? want)) * Math.min(1, dt * 2.5);
          open = w.wingOpen;
        }
        w.wings.scale.set(wk * (w.dir === 'e' || w.dir === 'w' ? 0.55 : 1) * open, wk * (0.88 + 0.12 * Math.min(1.2, open)) * (1 + Math.sin(this.time * (moving ? 6 : 2.2) + w.home[1]) * 0.07 * open));
      }
      if (w.flashT && w.flashT > 0) { w.flashT -= dt; w.sprite.tint = GFX_COMPAT ? 0xffe0d0 : 0xffffff; if (!GFX_COMPAT && w.sprite.blendMode !== 'add') w.sprite.blendMode = 'add'; }
      else { if (w.sprite.blendMode !== 'normal') w.sprite.blendMode = 'normal'; if (w.hurtT > 0) { w.hurtT -= dt; w.sprite.tint = 0xff7a6a; } else w.sprite.tint = w.baseTint ?? 0xffffff; }
      if (w.kb) {
        const k = Math.min(1, dt / w.kb.t);
        const nx = w.x + w.kb.dx * k, ny = w.y + w.kb.dy * k;
        if (walkable(this.zone, Math.floor(nx), Math.floor(ny)) && !(w.mdef && !w.raider && this.inRest(nx, ny) && !this.inRest(w.x, w.y))) { w.x = nx; w.y = ny; }
        w.kb.dx *= 1 - k; w.kb.dy *= 1 - k; w.kb.t -= dt;
        if (w.kb.t <= 0) w.kb = undefined;
      }
      if (w.barT > 0) w.barT -= dt;
      if (w.evadeT) { // 91차: 돌아가는 동안 몸을 추스르고, 자리에 닿으면(또는 시간이 다 되면) 다시 싸울 수 있다
        w.evadeT -= dt; w.hp = Math.min(w.maxHp, w.hp + w.maxHp * 0.12 * dt); w.sprite.alpha = 0.72 + Math.sin(this.time * 9) * 0.12;
        if (w.evadeT <= 0 || (!w.path.length && Math.hypot(w.x - w.home[0], w.y - w.home[1]) < 2.5) || w.down > 0 || (w.target && !this.playerSide(w.target))) { w.evadeT = 0; w.sprite.alpha = w.mdef?.ghost ? 0.72 : 1; } // 97차: 돌아가다 경비병 · 싸우는 영혼과 맞붙으면 회피도 끝 (맞서 싸우면서 체력을 채우지 않게)
      }
      if (w.bubble) {
        w.bubbleT -= dt;
        w.bubble.position.set(sx, sy - (w.kind === 'goatking' ? GK_FACE : w.sign ? 80 : 46)); // 83차: 주식 아저씨는 팻말 위로
        if (w.bubbleT <= 0) { w.bubble.destroy(); w.bubble = undefined; }
      }
    }
    // 말 걸기: 가까이 가면
    if (this.pending) { const [sx0, sy0, sr] = this.talkSpot(this.pending.w); if (Math.hypot(sx0 - p.x, sy0 - p.y) < sr) { p.path = []; this.finishPending(); } } // 50차: 말 거는 자리
    // 일하기: 자리에 서 있는 동안 현실 시간으로 돈이 쌓인다. 움직이면 그만
    if (this.working) {
      const at = Math.floor(p.x) === this.working.spot[0] && Math.floor(p.y) === this.working.spot[1] && !p.path.length;
      if (at && this.realm === 'real' && canEnter(this.zone.buildings[this.working.k])) {
        const wk = this.working;
        this.working = null;
        this.hooks.enterBuilding(wk.k, { i: wk.spot[0], j: wk.spot[1] }, this.takeChaser(), true);
      } else if (at) {
        if (!this.working.on) {
          this.working.on = true;
          this.workTick = 0;
          p.sprite.visible = false;
          const b = this.zone.buildings[this.working.k];
          const bx = b.i0 + b.w / 2 - p.x, by = b.j0 + b.d / 2 - p.y;
          p.dir = dirFromTile(bx, by, p.dir);
        }
        // 116차: 받을 돈 · 근무 시간 · 피로는 main이 (jobTick) — 하루 8시간을 채우면 그 자리에 주저앉는다
        const r = this.jobStep(dt, this.working.job.drain);
        if (r !== 'go') { this.stopWork(); if (r === 'done') this.sitAfterWork(); return; }
        this.workTick -= dt;
        if (this.workTick <= 0) { this.workTick = 1; this.hooks.work({ name: this.working.name, earned: 0 }); }
      } else if (this.working.on) this.stopWork();
      if (this.working?.on) p.sprite.visible = false;
    }
    // 구역 끝: 끝 칸에 닿으면 이웃 구역으로 (이웃이 없으면 main 이 알려 준다)
    if (this.edgeWant && !p.path.length) {
      const e = this.zone.edges!, d = this.edgeWant, fx = Math.floor(p.x);
      this.edgeWant = null;
      if ((d === 'w' && fx <= e.i0) || (d === 'e' && fx >= e.i1 - 1)) this.hooks.edge(d, p.x, p.y);
    }
    // 가게: 문 앞에 닿으면 물건 고르기
    if (this.storeWant && !p.path.length && Math.hypot(this.storeWant.spot[0] + 0.5 - p.x, this.storeWant.spot[1] + 0.5 - p.y) < (Math.floor(p.x) === this.storeWant.spot[0] && Math.floor(p.y) === this.storeWant.spot[1] ? 9 : 2.6)) {
      const sw = this.storeWant;
      this.storeWant = null;
      if (sw.kind === 'enter') this.hooks.enterBuilding(sw.k, { i: sw.spot[0], j: sw.spot[1] }, this.zone.buildings[sw.k]?.cat === 'home' ? null : this.takeChaser()); // 24차: 내 집 문은 도망가는 문 — 대식자는 따라 들어오지 못한다
      else if (sw.kind === 'bank') this.hooks.bank(this.nameOf(this.zone.buildings[sw.k]));
      else this.hooks.store(sw.kind, this.nameOf(this.zone.buildings[sw.k]), cuisineOf(this.zone.buildings[sw.k]));
    }
    // 돈 줍기
    for (let k = this.coins.length - 1; k >= 0; k--) {
      const c = this.coins[k];
      c.life -= dt;
      const close = !this.dead && !c.claimed && Math.hypot(c.x - p.x, c.y - p.y) < 0.8;
      if (c.pid !== undefined) { // 69차 나눔 더미: 주인이면 바로, 남의 것이면 3초 뒤 — 방장이 먼저 온 사람에게 준다
        this.freePile(c);
        if (close && !c.taking && (c.owner === this.meId() || c.until === undefined)) { c.taking = true; c.takeT = this.time; this.lootTake(c.pid); }
        else if (c.taking && this.time - (c.takeT ?? 0) > 1.5) c.taking = false;
        if (c.life <= 0) { c.tag?.destroy(); c.sprite.destroy(); this.coins.splice(k, 1); }
        continue;
      }
      if (close && c.sid) { // 54차: 나눈 노전
        if (!c.taking) { c.taking = true; void this.hooks.dropTake?.(c.sid).then((r) => { const k2 = this.coins.indexOf(c); if (r?.ok) { this.hooks.notes(c.amount); this.float(this.player, t().notesGain.replace('{n}', String(c.amount)), '#f2a07a'); } else this.float(this.player, t().dropTaken, '#c8c0b0'); if (k2 >= 0) { c.sprite.destroy(); this.coins.splice(k2, 1); } }); }
        continue;
      }
      if (close || c.life <= 0) {
        if (close) this.creditCash(c.amount, !!c.notes, c.fromVictim); // 32차: 서울이면 원화 · 69차: 파티면 나눈다
        c.sprite.destroy();
        this.coins.splice(k, 1);
      }
    }
    if (this.wantShop && !p.path.length) {
      const { i, j } = this.zone.door;
      if (Math.floor(p.x) === i && Math.floor(p.y) === j) { this.wantShop = false; this.stopWork(); this.shopRefuge(); this.onEnterShop(); }
    }
    // 체력: 싸움이 끝나고 잠시 지나면 찬다. 휴식처(지옥 마을·우주새 앞·쉬는 시설 안)에서는 바로, 아주 빠르게
    this.combatT += dt;
    if (this.camp && this.combatT < 0.5) this.campStop(); // 52차: 싸움이 붙으면 일어난다
    if (this.camp) this.updateCamp(dt); // 78차
    if (this.restSit && (p.path.length || p.target || this.working || this.workIn)) this.endRestSit(); // 116차
    const resting = this.restAt(p.x, p.y);
    if (this.zone.hell && !this.zone.interior) this.updateNpcHazard(dt); // 78차
    if (this.zone.hell && !this.zone.interior) this.updateHazard(dt, p); else if (this.wadeSink || this.hzKind) { this.wadeSink = 0; this.hzKind = 0; this.wadeRing?.destroy(); this.wadeRing = null; }
    const hcap = this.hpCap();
    if (!this.dead && p.hp > hcap + 0.5) { p.hp = Math.max(1, hcap); this.hooks.hp(p.hp, p.maxHp); } // 116차: 피로 · 굶주림 몫은 비워 둔다
    if (!this.dead && !this.hzKind && (resting || this.combatT > OUT_OF_COMBAT_S) && p.hp < hcap && !this.working?.on && !this.workIn) { // 116차: 일하는 동안은 저절로 차지 않는다
      const before = Math.floor(p.hp);
      if (!this.noRegen || !!this.zone.interior || this.inRest(p.x, p.y)) p.hp = Math.min(hcap, p.hp + ((resting ? restRegenPerMinute(p.maxHp, this.stats.fai) : regenPerMinute(p.maxHp, this.stats.fai)) / 60) * dt * this.load.regen * (this.camp && !resting ? 2.6 : 1) * (resting && (this.zone.interior?.kind === 'condo' || this.zone.interior?.kind === 'myhome') ? HOME_REST : 1)); // 47차: 무거우면 회복이 더디다 · 52차 깔고 쉬면 빨리 · 56차 내 집(콘도 · 아파트)이 가장 빠르다
      if (Math.floor(p.hp) !== before) this.hooks.hp(p.hp, p.maxHp);
    }
    if (this.criminalT > 0) this.criminalT -= dt;
    if (this.zone.interior) this.updateInterior(dt);
    this.updateCars(dt, p);
    if (this.hkRoutes.length) this.updateHk(dt); // 113차 홍콩 전차 · 거리 사람 말
    // 떠오르는 글씨
    for (let k = this.floaters.length - 1; k >= 0; k--) {
      const f = this.floaters[k];
      f.t -= dt;
      f.obj.y += f.vy * dt;
      f.obj.alpha = Math.min(1, f.t * 2.5);
      if (f.t <= 0) { f.obj.destroy(); this.floaters.splice(k, 1); }
    }
    // 체력 막대
    this.bars.clear();
    const hov = this.hoverFor?.kind === 'w' ? this.hoverFor.w : this.labelT > 0 && this.labelFor?.kind === 'w' ? this.labelFor.w : null;
    for (const w of this.walkers) {
      // 114차: 마우스를 댄 적(싸울 상대)은 맞기 전이라도 체력 막대를 보인다 — 이름은 그 위에
      const show = w.isPlayer ? !this.dead && (this.combatT < 6 || isDanger(w.hp, w.maxHp)) : (w.barT > 0 || (w === hov && (this.isFoe(w) || w.hp < w.maxHp))) && w.down <= 0 && w.sprite.visible;
      if (!show) continue;
      const [sx, sy] = iso(w.x, w.y);
      const r = Math.max(0, w.hp / w.maxHp), hy = Math.round(sy - 49 * bk(w));
      this.bars.rect(sx - 11, hy, 22, 4).fill({ color: 0x140e0a, alpha: 0.85 });
      this.bars.rect(sx - 10, hy + 1, 20 * r, 2).fill(r > 0.25 ? (w.isPlayer ? 0x6fd06a : 0xd9534f) : 0xff3b30);
    }
    // 다른 사람 중 먼저 공격한(범죄 표시) 사람: 머리 위 붉은 표시
    for (const w of this.walkers) {
      if (w.kind !== 'remote' || w.down > 0 || !(w.rpos?.c || w.lingerT)) continue;
      const [sx, sy] = iso(w.x, w.y);
      const col = w.lingerT ? 0x9a9a9a : 0xe0463a;
      this.bars.poly([sx - 4, sy - 56 * BODY_K, sx + 4, sy - 56 * BODY_K, sx, sy - 56 * BODY_K + 5]).fill(col).stroke({ color: 0x140e0a, width: 1 });
    }
    // 플레이어 표시: 발밑 고리와 머리 위 화살 (먼저 공격했으면 붉게)
    const [px, py] = iso(p.x, p.y);
    const col = this.criminalT > 0 ? 0xe0463a : 0xe0b437;
    this.ring.clear().ellipse(0, 0, 12, 5).stroke({ color: col, width: 2, alpha: 0.95 }).ellipse(0, 0, 15, 6.5).stroke({ color: col, width: 1, alpha: 0.35 });
    this.ring.position.set(px, py + this.stairDrop(p.x, p.y) - this.stairRise(p.x, p.y)); // 94차: 계단을 오르내리면 발밑 고리도 함께
    this.ring.zIndex = p.x + p.y - 0.01;
    this.ring.alpha = p.climb ? p.sprite.alpha : 1;
    const bob = Math.sin(this.time * 4) * 1.5;
    this.arrow.clear().poly([-4, 0, 4, 0, 0, 5]).fill(col).stroke({ color: 0x140e0a, width: 1 });
    this.arrow.position.set(px, py - (this.combatT < 6 || isDanger(p.hp, p.maxHp) ? 60 : 52) * bk(p) + bob + this.stairDrop(p.x, p.y) - this.stairRise(p.x, p.y)); this.arrow.alpha = p.climb ? p.sprite.alpha : 1;
    this.arrow.zIndex = 1e6 - 5;
    const inside = !!this.working?.on || (!!this.shipGo && this.shipGo.phase !== 'walk'); // 26차: 우주선에 오르면 표시도 함께 사라진다
    this.arrow.visible = !this.dead && !inside;
    this.ring.visible = !inside;
    this.reachRing.visible = false; // 61차 후속: 쏘는 무기의 사거리 테는 걷어 냈다 (화면이 어지럽다)
    if (this.auraTex) {
      applyFrame(this.aura, this.auraTex.get(p.dir)?.[Math.floor(this.time * 9) % 4], bk(p));
      this.aura.position.set(px, py);
      this.aura.zIndex = p.x + p.y - 0.005;
      this.aura.alpha = 0.75 + Math.sin(this.time * 5.3) * 0.2;
      this.aura.visible = !this.dead && !inside;
    }
    const vw = this.app.screen.width - this.insets.right, vh = this.app.screen.height - this.insets.bottom;
    let shx = 0, shy = 0;
    if (this.shakeT > 0) {
      this.shakeT -= realDt;
      const a = this.shakeA * Math.max(0, this.shakeT) / 0.2;
      shx = (Math.random() * 2 - 1) * a; shy = (Math.random() * 2 - 1) * a * 0.7;
      if (this.shakeT <= 0) this.shakeA = 0;
    }
    // 32차: 거인의 방은 위를 더 보이게 — 42차: 문 앞에서 깨어나도 판관석의 염소대왕이 보이게, 사람과 염소대왕 사이를 본다
    let lift = 0, cpx = px, cpy = py;
    if (this.zone.interior?.kind === 'goatroom' && this.gkFocus) {
      const k = this.walkers.find((w) => w.kind === 'goatking');
      if (k) { const [kx, ky] = iso(k.x, k.y); const kTop = ky - GK_LIFT - Math.min(260, k.sprite.height * 0.55); cpx = px * 0.45 + kx * 0.55; cpy = py * 0.45 + kTop * 0.55; }
      else lift = Math.min(150, vh * 0.2);
    } else if (this.zone.interior && this.zone.interior.kind !== 'goatroom' && Math.min(vw, vh) < 600) {
      // 50차 휴대폰 실내: 나와 방 한가운데 사이를 본다 (들어서면 직원이 화면 밖이었다)
      // 나 · 직원 · 나가는 문이 한 화면에 들어오면 셋의 가운데를, 아니면 나와 방 가운데 사이를
      const info = this.zone.interior, pts: [number, number][] = [[px, py]];
      if (this.clerkW) { const [cx, cy] = iso(this.clerkW.x, this.clerkW.y); pts.push([cx, cy - 50]); }
      pts.push(iso(info.exit.i + 0.5, info.exit.j + 0.5) as [number, number]);
      const x0 = Math.min(...pts.map((q) => q[0])), x1 = Math.max(...pts.map((q) => q[0])), y0 = Math.min(...pts.map((q) => q[1])), y1 = Math.max(...pts.map((q) => q[1]));
      const z = this.zoom || 1;
      if ((x1 - x0) * z < vw * 0.92 && (y1 - y0) * z < vh * 0.7) { cpx = (x0 + x1) / 2; cpy = (y0 + y1) / 2; }
      else { const [rx, ry] = iso(this.zone.W / 2, this.zone.H / 2 - 1); cpx = px * 0.5 + rx * 0.5; cpy = py * 0.55 + ry * 0.45; }
    } else if (this.zone.interior?.kind === 'goatroom') {
      // 50차: 상담이 끝나면 나와 환전상 사이를 본다 (휴대폰에서 환전상 탁자가 화면 밖이었다)
      const c = this.walkers.find((w) => w.kind === 'changer');
      if (c) { const [cx, cy] = iso(c.x, c.y); cpx = px * 0.5 + cx * 0.5; cpy = py * 0.5 + (cy - 40) * 0.5; }
    }
    // 52차 후속: 휴대폰 실내는 무엇을 보든(직원 · 문 · 염소대왕 · 환전상) 내 몸이 늘 화면 안전 구역(위 막대 아래 · 조이스틱 위) 안에
    //   넓은 방(천국의 지붕 빌딩 주민센터 34×56)이나 염소대왕의 방 앞쪽에서는 '나와 방 가운데 사이'가 나에게서 수백 점 떨어져, 폴드 겉화면 같은 좁은 화면에서 걸어도 내가 화면 밖이었다
    if (this.zone.interior && Math.min(vw, vh) < 600) {
      const zz = this.wantZoom(), mx = Math.max(0, Math.min(vw / 2 - 56, vw * 0.28) / zz); // 가로: 화면 가운데에서 28% 안 (가장자리에 붙으면 갈 쪽이 안 보인다)
      cpx = Math.max(px - mx, Math.min(px + mx, cpx));
      const yMin = 118 + 84 * zz, yMax = vh - 190;
      if (yMax > yMin) { const lo = py - (yMax - vh / 2 - 20 - lift) / zz, hi = py - (yMin - vh / 2 - 20 - lift) / zz; cpy = Math.max(lo, Math.min(hi, cpy)); } else cpy = py;
    }
    // 39차 시야: 휴대폰은 가까이(1.6배) · 태블릿 1.3배 · PC 1배 (영혼 설정에서 바꾼다)
    // 94차: 위층 길 · 아래층 계단 가까이 서면 시선이 산 위로 · 낭떠러지 아래로 기운다 (층을 오르내리는 길이 화면에 가득)
    if (this.zone.hell?.vista && !this.zone.interior) {
      const hv = this.zone.hell, du = Math.hypot(p.x - hv.up.i - 0.5, p.y - hv.up.j), dd = Math.hypot(p.x - hv.down.i - 0.5, p.y - hv.down.j);
      const sm = (t2: number) => { const u = Math.max(0, Math.min(1, t2)); return u * u * (3 - 2 * u); };
      const want = du < 14 ? 120 * sm((14 - du) / 8) : dd < 12 ? -90 * sm((12 - dd) / 7) : 0;
      this.vistaLook += (want - this.vistaLook) * Math.min(1, realDt * 2.2);
      lift += this.vistaLook;
    }
    const zw = this.wantZoom();
    if (zw !== this.zoom) { this.zoom = zw; this.camera.scale.set(zw); this.lights.scale.set(zw); this.talkLayer.scale.set(zw); this.cullT = 0; this.crispT = 0; if (this.zone.buildings.some((q) => q.cat === 'staffdoor')) this.clearBuildings(); } // 96차: 팻말 해상도를 새 배율에 맞춘다
    const z = this.zoom;
    { const rs = this.app.renderer.resolution || 1; this.camera.position.set(Math.round((vw / 2 - cpx * z + shx) * rs) / rs, Math.round((vh / 2 - cpy * z + 20 + shy + lift) * rs) / rs); } // 101차: 기기 화소에 맞춘다 (배율 2.625 같은 휴대폰에서 글자가 번지던 것)
    this.lights.position.copyFrom(this.camera.position);
    this.talkLayer.position.copyFrom(this.camera.position);
    this.declutterBubbles(); // 91차: 가까이 선 둘이 함께 말하면 글이 겹쳐 흐리게 읽히던 것 — 위로 비켜 쌓는다
    // 이름표: 사람만 (건물 이름은 화면 위쪽에 잠깐)
    if (this.labelT > 0) this.labelT -= dt;
    this.drawLabel(this.labelT > 0 ? this.labelFor : this.hoverFor);
    this.updatePress();
    this.updateKeys();
    this.holdSeat(); // 46차 예배 자리
    this.checkHutDoor(); // 46차 구름 위 오두막 문
    this.checkSkyLift(); this.checkScope(); // 90차 지붕 빌딩 승강기 · 전망대 망원경
    this.checkBed(); // 47차 침대
    if (this.zone.interior?.kind === 'hpalace' || this.zone.interior?.kind === 'hprison' || (this.zone.interior?.kind === 'hdept' && this.zone.interior.dept === 6)) this.updatePalace(dt); // 52차 번호판 · 번호표 · 창구 · 53차 구내식당 배식
    if (this.zone.interior?.kind === 'mall') this.updateMall(); // 52차 몰 가게 앞 · 에스컬레이터
    this.checkImmig(); this.updateAngryCab(dt); // 47차 공항 · 88차 화난 택시 기사
    this.updateProvoke(dt); // 122차 구타 유발자
    this.updateRide(dt); // 46차 놀이기구
    if (this.stiffMark) this.updateStiffMark(); // 47차 떼먹은 사장의 칼 표시
    if (this.myTag) this.updateMyTag(); // 116차 내 아이디
    this.updateJobSigns(dt); // 117차 구인 표지
    if (this.myPromo || this.promos.size || this.walkers.some((w) => w.rinfo?.promo)) this.updatePromos(); // 47차 홍보 말풍선
    this.drawFx(dt);
    this.updateDoor(p);
    this.updatePings(dt, p); // 38차 상점 알림 화살표
    if (this.loots.length) this.updateLoot(dt); // 26차: 현실에서도 줍는다 (지옥에서만 돌던 탓에 야구 배트가 주워지지 않았다)
    if (this.zone.hell) this.edgeWalk(p, dt);
    // 위험 상태: 화면 가장자리가 붉게 뛴다
    const W = this.app.screen.width, H = this.app.screen.height;
    this.danger.clear();
    if (!this.dead && isDanger(p.hp, p.maxHp)) {
      const a = 0.2 + Math.sin(this.time * 5) * 0.08;
      for (let k = 0; k < 6; k++) this.danger.rect(k * 6, k * 6, W - k * 12, H - k * 12).stroke({ color: 0xb01010, width: 6, alpha: a * (1 - k / 6) });
    }
    if (this.riding) this.seeThrough(-1e6, -1e6, -1e6); else this.seeThrough(px, py, p.x + p.y); // 46차: 놀이기구 위에선 건물을 비추지 않는다
    this.updateGhosts(p.x, p.y, dt);
    this.updateCuts(px, py, p.x + p.y, dt); // 115차 건물 걷어내기
    this.updateBillboards(dt); // 83차
    this.refreshNight(nf);
    if (GFX_COMPAT && (this.compatT -= dt) <= 0) { this.compatT = 0.5; this.compatSweep(); }
    if (this.crusade) this.updateCrusade(dt); // 61차 후속: 정벌의 규칙
    this.streamT -= dt;
    if (this.streamT <= 0 || this.streamMore) { this.streamT = 0.12; this.stream(false); } // 22차: 남은 일이 있으면 다음 프레임에 조금 더
    this.updateRaid(dt); // 69차: 손님도 알림 · 증원 경비병은 보인다 (괴물을 부르고 보상을 정하는 것은 방장)
    this.updateGoatFx(dt); // 33차
    this.updateChimney(dt); // 34차
    this.updateFires(dt); // 46차
    if (this.zooAnimals.length) this.updateZoo(dt); // 46차
    if (this.pods.length) this.updatePod(dt); // 92차 회당 부활 칸 문 · 93차 샤워존
    if (this.zone.hell && !this.zone.interior && this.hooks.dropList) { this.dropPollT -= dt; if (this.dropPollT <= 0) { this.dropPollT = 8; void this.syncDrops(); } }
    if (this.teleSpots.length && !this.zone.interior && !this.zone.heavenGen) { // 54차: 망원경 곁에 멈춰 서면 들여다본다 (한 번 떠났다 다시 와야 또) · 90차: 천국 전망대 망원경은 checkScope(하늘 풍경 → 단추로 아래 세상)
      const p = this.player, pi = Math.floor(p.x), pj = Math.floor(p.y);
      const k = !p.path.length ? this.teleSpots.findIndex(([i, j]) => Math.abs(i - pi) + Math.abs(j - pj) === 1) : -1;
      if (k >= 0 && k !== this.teleAt) this.hooks.telescope?.();
      if (k >= 0 || p.path.length) this.teleAt = k;
    }
    if (this.zone.heavenGen && !this.zone.interior) this.updatePoolStars(dt);
    if (this.zone.heavenGen && !this.zone.interior && this.hooks.pastItem) { // 54차 지난 생 물건: 쓰레기장 안에 30초쯤 머물면 더미 하나가 반짝이고, 가 보면 있다
      const d = heavenMeta()?.dump, p = this.player;
      if (d && p.x > d.i0 && p.x < d.i1 && p.y > d.j0 && p.y < d.j1) { this.pastT += dt; if (this.pastT > 30 && !this.pastShown) { this.pastShown = true; const k = this.hooks.pastItem(); if (k) { const pile = this.zone.props.filter((q) => (q.kind as string) === 'junkpile' && Math.hypot(q.i - p.x, q.j - p.y) < 7)[0]; const [x, y] = pile ? [pile.i + 0.2, pile.j + 1.1] : [p.x + 1.5, p.y + 0.5]; const n0 = this.loots.length; this.dropLoot(x, y, k, 900); const l = this.loots[n0]; if (l) { l.past = true; this.burst(l.x, l.y, 0xfff0a0, 14); this.hooks.notice(t().pastGlint); } } } }
    }
    if (this.arrowsDown.length) this.updateArrowsDown(dt);
    if (this.tagGame) this.updateTag(dt);
    if (this.svcFx) this.updateSvcFx(dt);
    if (!this.zone.interior && !this.zone.hell && !this.zone.heavenGen && this.season() === 'winter') this.updateSteps(dt);
    if (this.bobbers.length) { const tt = performance.now() / 1000; for (const f of this.bobbers) if (!f.s.destroyed) f.s.y = f.y0 + Math.sin(tt * 1.7 + f.ph) * 1.3; }
    this.updateDates(dt); // 46차 아큐버스 데이트
    if (this.chicken) this.updateChicken(dt); // 47차 닭
    this.updateDollEyes(dt); // 43차
    this.updateArea(dt); // 44차
    if (this.zone.hell) this.updateHell60(dt); // 60차 칠흑 · 반딧불이 · 길들인 짐승 · 볼프람
    if (this.zone.hell?.floor === 13) this.watchInsitor(); // 103차
    if (this.zone.hell?.dark && this.netRole === 'solo' && (this.lurkT -= dt) <= 0) { this.lurkT = 20; this.spawnLurkers(); } // 103차: 혼자일 때도 쓰러진 숨은 악마가 (아무도 안 볼 때) 제자리에
    this.updateLitPath(dt);
    this.updateBeyondLife(dt);
    if (this.gjob) {
      const { key, job } = this.gjob;
      if (job.step(this.gjob.vis ? 14 : 5)) {
        this.gjob = null;
        if (!this.chunks.has(key)) {
          const s = new Sprite(tex(job.canvas));
          s.position.set(job.x, job.y);
          this.ground.addChild(s);
          this.chunks.set(key, s);
        }
        this.streamT = 0; // 다음 덩어리를 바로
      }
    }
  }

  /** 행인·불량배의 평소 행동 */
  private think(w: Walker, moving: boolean, dt: number, nf: number) {
    if (w.emerging) { if (!moving && !w.path.length) w.emerging = false; return; } // 49차: 엘리베이터에서 걸어 나오는 중
    if (w.newClerk) { if (!moving && !w.path.length) this.settleClerk(w); return; } // 81차: 새로 온 직원이 계산대 뒤로 가는 중
    if (w.claimT && this.thinkClaim(w, moving)) return; // 44차: 버려진 물건을 주우러 가는 중
    const p = this.netRole === 'host' && this.isShared(w) ? this.nearestBody(w) : this.player; // 41차: 방장 기기는 손님들도 '사람'으로 본다
    if (w.stiffBoss && !w.target && w.down <= 0) { if (!moving) w.dir = dirFromTile(this.player.x - w.x, this.player.y - w.y, w.dir); if (!w.bubble && Math.random() < dt * 0.06) { const ls = t().stiffBossTaunt; this.bubble(w, ls[Math.floor(Math.random() * ls.length)]); } return; } // 47차: 떼먹은 사장은 먼저 덤비지 않고 비웃는다
    if (w.fb && this.thinkFieldBoss(w, moving, dt)) return;
    if (!w.bubble && !w.target && w.down <= 0) this.mutter(w, dt); // 50차: 혼잣말
    if (w.kind === 'oremet') { this.thinkOremet(w, dt); return; } // 55차
    if (w.hguard) { this.thinkHGuard(w, dt); return; } // 81차 싸우는 치안 천사
    if (w.monkFist) { this.thinkMonk(w, dt); return; } // 114차 일어선 완성자
    if (w.gunEater) { this.thinkGunEater(w, dt); return; } // 81차 총을 든 대식자
    if (w.kind === 'muay') { this.thinkMuay(w, moving, dt); return; } // 83차
    if (w.kind === 'stockman') { this.thinkStock(w, moving, dt); return; } // 83차
    if (w.kind === 'guard' && w.reinf !== undefined) { this.thinkReinf(w, moving, dt); return; } // 69차 증원 경비병
    if (w.kind === 'guard') { this.thinkGuard(w, moving, dt); return; }
    if (w.kind === 'talus') { this.thinkTalus(w, dt); return; }
    if (w.kind === 'maskgirl') { this.thinkMaskGirl(w, moving, dt); return; }
    if (w.kind === 'yunae') { this.thinkYunae(w, moving, dt); return; }
    if (w.pray && Math.random() < dt * 0.04 && Math.hypot(this.player.x - w.x, this.player.y - w.y) < 9) { const m = t().idolMurmur; this.bubble(w, m[Math.floor(Math.random() * m.length)]); }
    if (w.kind === 'passer' && this.realm === 'real' && !w.tail && !w.mirror) this.civJab(w, Math.hypot(this.player.x - w.x, this.player.y - w.y), dt); // 42차: 신경 긁는 시민
    if (w.kind === 'vendor' && (w.vend === 'massage' || w.vend === 'bar' || w.vend === 'street' || w.vend === 'heaven')) {
      // 19차: 지나가는 사람을 부른다 (가까이 올수록 자주). 바 호객원은 밤에 더 바쁘다 · 21차: 천국의 천사는 공짜 음식을 권한다
      const d = Math.hypot(this.player.x - w.x, this.player.y - w.y);
      if (d < 9 && !w.bubble && Math.random() < dt * (w.vend === 'bar' ? 0.06 + nf * 0.2 : w.vend === 'massage' || w.vend === 'heaven' ? 0.14 : 0.05)) {
        const L = t();
        const c = w.vend === 'massage' ? L.massageCalls : w.vend === 'bar' ? L.barCalls : w.cart ? L.hcartCalls : w.vend === 'heaven' ? L.heavenVendorCalls : L.streetCalls;
        this.bubble(w, c[Math.floor(Math.random() * c.length)]);
      }
      if (d < 4) w.dir = dirFromTile(this.player.x - w.x, this.player.y - w.y, w.dir);
      return;
    }
    if (w.vend === 'succubus' && !w.bubble && Math.random() < dt * 0.16 && Math.hypot(this.player.x - w.x, this.player.y - w.y) < 9) { const S = t().succubus[Math.min(3, Math.max(0, (this.zone.hell?.floor ?? 1) - 1))]; const pool = Math.random() < 0.55 ? t().succIdle : S.call; this.bubble(w, pool[Math.floor(Math.random() * pool.length)]); } // 22차: 서큐버스가 부른다 · 50차: 더 자주, 층과 상관없는 말도
    if (w.kind === 'soul' || w.kind === 'vendor' || (w.kind === 'elder' && !w.kwonsa)) { if (!w.still && !moving && w.target === null && Math.hypot(this.player.x - w.x, this.player.y - w.y) < 3) w.dir = dirFromTile(this.player.x - w.x, this.player.y - w.y, w.dir); return; }
    if (w.kind === 'fighter') { this.thinkFighter(w, moving, dt); return; }
    if (w.kind === 'marionette') { this.thinkMarionette(w, moving, dt); return; }
    if (w.taxi) return;
    if (w.preach !== undefined) { this.thinkPreacher(w, dt); return; }
    if (w.ethPreach) { this.thinkEthPreach(w, moving, dt); return; } // 88차
    if (w.ethEat) { if (!w.bubble && Math.random() < dt * 0.025 && Math.hypot(this.player.x - w.x, this.player.y - w.y) < 9) { const ls = t().ethEatShout; this.bubble(w, ls[Math.floor(Math.random() * ls.length)]); } return; }
    if (w.kind === 'sleeper') return;
    if (w.kind === 'goat') { this.thinkGoat(w, moving, dt); return; }
    if (w.kind === 'dog') { this.thinkDog(w, moving, dt); return; }
    if (w.kind === 'goatking') { this.thinkGoatKing(w, dt); return; }
    if (w.kind === 'gkwalk') { this.thinkGkWalk(w, moving, dt); return; }
    if (w.kind === 'changer') { this.thinkChanger(w, dt); return; }
    if (w.kind === 'grete') { this.thinkGrete(w, moving, dt); return; } // 59차
    if (w.kind === 'mollo' || w.kind === 'nameless' || w.kind === 'regal' || w.kind === 'starcounter') { w.target = null; if (Math.hypot(this.player.x - w.x, this.player.y - w.y) < 5) w.dir = dirFromTile(this.player.x - w.x, this.player.y - w.y, w.dir); if (!w.bubble && Math.random() < dt * (w.kind === 'starcounter' ? 0.02 : 0.04)) { const L6 = t(), c = w.kind === 'mollo' ? L6.molloIdle : w.kind === 'nameless' ? L6.namelessIdle : w.kind === 'regal' ? L6.regalIdle : L6.starIdle; this.bubble(w, c[Math.floor(Math.random() * c.length)]); } return; } // 60차 3단계
    if (w.kind === 'luka' || w.kind === 'tempo') { w.target = null; if (Math.hypot(this.player.x - w.x, this.player.y - w.y) < 5) w.dir = dirFromTile(this.player.x - w.x, this.player.y - w.y, w.dir); if (!w.bubble && Math.random() < dt * 0.04) { const c = w.kind === 'luka' ? t().lukaIdle : t().tempoIdle; this.bubble(w, c[Math.floor(Math.random() * c.length)]); } return; } // 60차
    if (w.kind === 'firefly') { this.thinkFirefly(w, moving, dt); return; } // 60차
    if (w.kind === 'clavis') { w.target = null; if (Math.hypot(this.player.x - w.x, this.player.y - w.y) < 5) w.dir = dirFromTile(this.player.x - w.x, this.player.y - w.y, w.dir); if (!w.bubble && Math.random() < dt * 0.04) { const c = t().clavisIdle; this.bubble(w, c[Math.floor(Math.random() * c.length)]); } return; }
    if (w.twin && this.tagGame) return; // 54차 술래잡기 중 (updateTag가 움직인다)
    if (w.twin) { this.thinkTwin(w, moving, dt); return; } // 46차
    if (w.kind === 'noeul') { this.thinkNoeul(w, moving, dt); return; }
    if (w.kind === 'caged') { this.thinkCaged(w, moving, dt); return; }
    if (w.pool) { this.thinkPool(w, moving, dt); return; } // 53차
    if (w.repair !== undefined) { this.updateRepair(w, dt); return; } // 54차 수리 천사
    if (w.tail && this.realm === 'heaven' && this.thinkTail(w, moving, dt)) return;
    if (w.kind === 'yellowwing' && this.ywFollow) { this.thinkYellowWing(w, moving, dt); return; }
    if (w.dumpAngel) { if (!w.bubble && Math.random() < dt * 0.09 && Math.hypot(this.player.x - w.x, this.player.y - w.y) < 10) this.bubble(w, this.dumpLine()); return; } // 47차: 한숨 쉬며 혼잣말
    if (w.flock) { // 93차: 열린 위층 문으로 몰려가 사라지는 영혼
      const h = this.zone.hell;
      const v = this.vistaUp;
      if (h && v?.stair && !w.climb && Math.hypot(w.x - h.up.i - 0.5, w.y - h.up.j - 0.5) < 1.6) { // 94차: 문을 지나 계단을 타고 산 위 빛 속으로
        const x = v.ci + 0.5 + (Math.random() - 0.5) * 1.6;
        w.path = []; w.climb = { pts: [[x, v.at + 1.2], [x + (Math.random() - 0.5) * 0.6, v.at - 7]], k: 0, speed: w.speed * 1.1, fade: 3.2 };
        return;
      }
      if (!h || (!v?.stair && Math.hypot(w.x - h.up.i - 0.5, w.y - h.up.j - 0.5) < 1.2) || (!moving && !w.path.length && !w.climb)) { w.leaveT = (w.leaveT ?? 0) + dt; w.sprite.alpha = Math.max(0, 1 - w.leaveT / 0.8); if (w.leaveT > 0.85) this.removeWalker(w); }
      return;
    }
    if (w.hostAngel !== undefined) { this.thinkHostAngel(w, moving, dt); return; } // 92차
    if (w.kind === 'angel' && this.realm === 'heaven' && this.thinkAngel(w, moving, dt)) return;
    if (w.invader) {
      // 천국의 악마: 가까운 천사부터 (나를 친 자에게는 맞선다)
      if (w.target && (w.target.down > 0 || w.target.sprite.destroyed)) w.target = null;
      if (!w.target) {
        let best: Walker | null = null, bd = 40;
        for (const o of this.walkers) if (o.kind === 'angel' && (o.gateWarden || o.hostAngel !== undefined) && o.down <= 0) { const d = Math.hypot(o.x - w.x, o.y - w.y); if (d < bd) { bd = d; best = o; } } // 93차: 맞서는 천사만 (모든 기기에 보이는 천사)
        w.target = best;
      }
      // 92차: 침공 중에는 멀리 있어도 남는다 (문 둘레를 지킨다) — 끝난 뒤 멀리 남은 것만 지운다
      if (!w.target && !moving && w.down <= 0 && Math.random() < dt * 0.4) { const sp = randomWalkTileNear(this.zone, w.home[0], w.home[1], 6, ['walk', 'cross', 'lot', 'park', 'soi']); if (sp) { const path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), sp[0], sp[1]); if (path) w.path = path; } }
      if (!this.invading && this.invCloseT < 0 && Math.hypot(w.x - p.x, w.y - p.y) > 60) this.removeWalker(w);
      return;
    }
    // 59차: 실내(주민센터처럼 긴 방)와 순찰하는 이는 멀어도 내 곁으로 옮겨 오지 않는다 — 승강기 치안 천사가 민원실에 나타나던 것
    if (!this.zone.interior && !w.patrol && w.kind !== 'pashar' && w.kind !== 'clerk' && w.kind !== 'officer' && w.kind !== 'yellowwing' && w.kind !== 'mari' && !w.taxi && w.preach === undefined && w.vend !== 'heaven' && !w.mdef?.boss && !w.tail && !w.fb && Math.hypot(w.x - p.x, w.y - p.y) > 34) { if (w.kind === 'suturer' || w.raider || w.kid) this.removeWalker(w); else if (w.mdef && this.zone.hell) this.spawnMonster(w); else if (w.mdef) this.removeWalker(w); else this.spawnNpc(w.kind as NpcKind, w); return; }
    if (w.flee > 0) {
      w.flee -= dt;
      if (!w.path.length) {
        const ax = w.x - p.x, ay = w.y - p.y, d = Math.hypot(ax, ay) || 1;
        const spot = randomWalkTileNear(this.zone, Math.floor(w.x + (ax / d) * 8), Math.floor(w.y + (ay / d) * 8), 3, ['walk', 'cross', 'park', 'soi', 'lot']);
        if (spot) { const path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), spot[0], spot[1]); if (path) w.path = path; }
      }
      return;
    }
    if (w.watch) w.dir = dirFromTile(p.x - w.x, p.y - w.y, w.dir);
    // 34차: 도움받은 행인 — 잠시 뒤 주인공에게 다가와 말을 건다 (누르면 사례). 너무 멀어지면 그만둔다
    if (w.kind === 'passer' && w.owe && w.down <= 0 && !w.target && w.flee <= 0) {
      const d = Math.hypot(p.x - w.x, p.y - w.y);
      if (!w.owe.ready) { w.owe.t -= dt; if (w.owe.t <= 0) { if (d < 14) { w.owe.ready = true; w.bubbleT = 0; } else w.owe = undefined; } }
      if (w.owe?.ready) {
        if (d > 22) { w.owe = undefined; return; }
        if (d > 1.8 && !w.path.length) { const tgt = this.nearestWalkable(Math.floor(p.x), Math.floor(p.y) + 1); if (tgt) w.path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), tgt[0], tgt[1]) ?? []; }
        if (d <= 2.4) { w.path = []; w.dir = dirFromTile(p.x - w.x, p.y - w.y, w.dir); }
        if (!w.bubble && Math.random() < dt * 0.5) { const c = t().thanksCalls; this.bubble(w, c[Math.floor(Math.random() * c.length)]); }
        return;
      }
    }
    if (w.murmur !== undefined && !w.bubble && Math.random() < dt * 0.05) { const m = t().yunaeBub[w.murmur] ?? []; if (m.length) this.bubble(w, m[Math.floor(Math.random() * m.length)]); }
    if (w.patrol && w.down <= 0) { // 52차: 주민센터장 · 복도의 천사 — 정해진 구역을 천천히 돈다 (내가 곁에 서면 멈춰 나를 본다)
      const near = Math.hypot(p.x - w.x, p.y - w.y) < 2.2;
      if (near) { w.path = []; w.dir = dirFromTile(p.x - w.x, p.y - w.y, w.dir); return; }
      if (!moving) { w.wait -= dt; if (w.wait <= 0) { w.wait = 3 + Math.random() * 6; const [a0, b0, a1, b1] = w.patrol; for (let q = 0; q < 8; q++) { const ti = a0 + Math.floor(Math.random() * (a1 - a0 + 1)), tj = b0 + Math.floor(Math.random() * (b1 - b0 + 1)); if (!walkable(this.zone, ti, tj)) continue; const path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), ti, tj); if (path) { w.path = path; break; } } } }
      return;
    }
    if (w.spar) { this.checkSpar(w, dt); return; } // 54차 대련 중인 관장
    if (w.reflBack) { // 80차: 거울 앞에 닿으면 처음 자리 · 처음 빛으로
      if (!moving && !w.path.length) { if (Math.hypot(w.x - w.home[0] - 0.5, w.y - w.home[1] - 0.5) > 0.6) { const path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), w.home[0], w.home[1]); if (path?.length) { w.path = path; return; } } w.x = w.home[0] + 0.5; w.y = w.home[1] + 0.5; w.reflBack = false; w.speed = 0; w.wait = 1e9; w.dir = 'se'; w.sprite.alpha = 0.85; this.burst(w.x, w.y, 0xc8d8ff, 10); }
      return;
    }
    if (w.shuffle && w.down <= 0) { this.thinkShuffle(w, moving, dt); return; } // 73차
    if (w.kind === 'pashar' || w.kind === 'clerk') return;
    // 지옥 괴물: 휴식 공간 밖의 영혼을 보면 곧장 덤빈다. 층주는 자기 자리를 크게 벗어나지 않는다
    // 93차: 먹을 것을 든 영혼이 오면 (8초 안에 맞지 않았다면) 싸움을 멈추고 조른다 — 예전엔 한 번 덤빈 구르마는 계속 덤벼 먹이를 줄 수 없었다
    if (w.mdef?.key === 'gurma' && !w.asleep && w.target === p && this.hooks.hasFood() && performance.now() - (w.pHitAt ?? -1e9) > 8000) { w.target = null; w.path = []; w.act = null; }
    if (w.mdef?.key === 'gurma' && w.asleep && w.napEnd !== undefined && this.time > w.napEnd) { // 94차: 낮잠이 끝났다
      w.asleep = false; w.napEnd = undefined; w.act = null; w.down = 0;
      this.bubble(w, t().gurmaWake);
      if (this.bossDown && !this.hooks.gateOpen?.()) { this.bossDown = false; if (this.litPath) { this.litPath.g.destroy(); this.litPath = null; } this.drawFeatures(); }
      this.hooks.gurmaWake?.();
    }
    if (w.mdef?.key === 'gurma' && (w.asleep || (w.beg = !w.target && this.hooks.hasFood()))) {
      if (w.asleep) { w.path = []; w.target = null; return; }
      const d = Math.hypot(p.x - w.x, p.y - w.y);
      if (d < w.mdef.notice && !this.dead && !this.invisible) {
        w.dir = dirFromTile(p.x - w.x, p.y - w.y, w.dir);
        if (d > 2.2 && !moving && Math.hypot(w.x - w.home[0], w.y - w.home[1]) < 6) { const path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), Math.floor(p.x), Math.floor(p.y)); if (path) w.path = path.slice(0, Math.max(1, path.length - 2)); }
        if (Math.random() < dt * 0.4) this.bubble(w, t().gurmaBeg[Math.floor(Math.random() * t().gurmaBeg.length)]);
      }
      return;
    }
    if (w.mdef?.key === 'marcion' && w.target && w.down <= 0) this.marcionMasks(w, dt); // 54차 가면을 바꿔 쓰는 층주전
    if (w.mdef) {
      const d = Math.hypot(p.x - w.x, p.y - w.y);
      const L5 = t();
      const one5 = (a: string[]) => a[Math.floor(Math.random() * a.length)];
      // 59차 먼저 덤비지 않는 것들: 곁을 지나면 혼잣말을 중얼거린다
      if (w.mdef.meek && w.untilHit && !w.bubble && d < 4.5 && Math.random() < dt * 0.2) { const mm = (L5.meekMutter as Record<string, string[]>)[w.mdef.key] ?? []; if (mm.length) this.bubble(w, one5(mm)); }
      // 43차 가면귀: 선량한 얼굴로 천천히 다가와 상냥한 말을 건네다, 곁에 닿으면 찌른다
      if (w.mdef.feign && !w.target && !this.dead && !this.invisible && !this.inRest(p.x, p.y) && d < w.mdef.notice + 2) {
        if (d < 1.7) { w.target = p; w.firstBy ??= w; w.atkT = 0; w.feigned = false; w.path = []; this.bubble(w, one5(L5.feignStab)); return; }
        if (!w.feigned) { w.feigned = true; this.bubble(w, one5(L5.feignHi)); }
        else if (!w.bubble && Math.random() < dt * 0.35) this.bubble(w, one5(L5.feignHi));
        if (!moving) { const path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), Math.floor(p.x), Math.floor(p.y)); if (path) w.path = path.length > 1 ? path.slice(0, -1) : path; }
        return;
      }
      if (w.lurk) { // 103차 칠흑의 막다른 길: 숨도 안 쉬는 것처럼 서 있다가, 바로 앞(1.7칸)에 오면 덮친다 · 맞으면 맞선다 · 제자리에서 6칸 넘게는 쫓지 않는다
        if (w.target) return;
        if (!this.dead && !this.invisible && d < 1.7 && !(w.evadeT! > 0)) { w.target = p; w.firstBy ??= w; w.atkT = 0; w.path = []; w.dir = dirFromTile(p.x - w.x, p.y - w.y, w.dir); return; }
        if (moving) return;
        if (Math.hypot(w.x - w.home[0] - 0.5, w.y - w.home[1] - 0.5) > 0.45) { const path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), w.home[0], w.home[1]); if (path?.length) { w.path = path; return; } w.x = w.home[0] + 0.5; w.y = w.home[1] + 0.5; }
        w.dir = w.lurk;
        return;
      }
      if (!w.target && !w.untilHit && !(w.evadeT! > 0) && !this.dead && !this.invisible && !this.inRest(p.x, p.y) && d < w.mdef.notice * (1 - (this.gear.quiet ?? 0)) && Math.random() < dt * 3) { // 50차: 검은 깃 망토 · 외투는 늦게 알아챈다
        w.target = p;
        w.firstBy ??= w;
        // 43차 속삭임꾼: 나를 보면 거짓 소문을 퍼뜨린다 — 둘레 10칸의 괴물이 모두 나를 노린다
        if (w.mdef.rumor && !w.rumored) {
          w.rumored = true;
          this.bubble(w, one5(L5.rumorLines));
          let n = 0;
          for (const o of this.walkers) if (o !== w && o.mdef && !o.mdef.boss && !o.target && o.down <= 0 && Math.hypot(o.x - w.x, o.y - w.y) < 10) { o.target = p; o.firstBy ??= o; o.repathT = 0; if (n++ === 0) this.bubble(o, one5(L5.rumorHeard)); }
          if (n) this.hooks.notice(L5.rumorNotice.replace('{n}', String(n)));
        }
      }
      if (w.packLead) { // 54차 무리: 우두머리가 노리면 같이 · 쉴 땐 우두머리 곁으로
        const ld = w.packLead;
        if (ld.down > 0 || !this.walkers.includes(ld)) w.packLead = undefined;
        else if (!w.target && !(w.evadeT! > 0) && ld.target && !this.dead && !this.invisible && !this.inRest(p.x, p.y)) { w.target = ld.target; w.firstBy ??= w; w.repathT = 0; }
        else if (!w.target && !moving && Math.hypot(ld.x - w.x, ld.y - w.y) > 4.5) { const to = randomWalkTileNear(this.zone, Math.floor(ld.x), Math.floor(ld.y), 2, ['lot', 'walk', 'soi', 'park']); if (to) { const path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), to[0], to[1]); if (path) w.path = path; } return; }
      }
      if (w.leader) { // 우두머리 발밑의 붉은 고리 (숨 쉬듯)
        if (!w.leadRing || w.leadRing.destroyed) { w.leadRing = new Graphics().ellipse(0, 0, 26, 11).stroke({ color: 0xff4a1a, width: 2.5, alpha: 0.85 }).ellipse(0, 0, 20, 8).fill({ color: 0xff3a1a, alpha: 0.16 }); this.objects.addChild(w.leadRing); }
        const [rx, ry] = iso(w.x, w.y); w.leadRing.position.set(rx, ry); w.leadRing.zIndex = w.x + w.y - 0.45; w.leadRing.alpha = w.down > 0 ? 0 : 0.6 + Math.sin(this.time * 3) * 0.3; w.leadRing.scale.set(w.size ?? 1);
      }
      if (w.leader && w.target && !w.bubble && Math.random() < dt * 0.15) this.bubble(w, L5.packRoar[Math.floor(Math.random() * L5.packRoar.length)]);
      if (w.target) return;
      if (moving) return;
      w.wait -= dt;
      if (w.wait > 0) return;
      w.wait = 2 + Math.random() * 4;
      const spot = randomWalkTileNear(this.zone, w.home[0], w.home[1], w.mdef.boss ? 3 : 6, ['lot', 'walk', 'park', 'soi']);
      if (spot && !this.inRest(spot[0], spot[1])) { const path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), spot[0], spot[1]); if (path) w.path = path; }
      return;
    }
    // 귀신에게는 아무도 시비를 걸지 않는다 (보이지 않는 사람)
    if (this.realm === 'ghost' && w.kind === 'thug') { w.stalk = 0; }
    // 불량배: 눈에 띄면 시비를 걸며 다가오고, 코앞에서 돈을 요구하며 덤빈다 (밤에는 더 멀리서 알아본다)
    else if (w.kind === 'thug' && w.gang === 'pickpocket' && !w.target && !this.dead && w.down <= 0) { this.thinkPickpocket(w, dt); return; }
    else if (w.kind === 'thug' && !w.target && !this.dead && w.down <= 0) {
      const L = t();
      const pick = (a: string[]) => a[Math.floor(Math.random() * a.length)];
      const d = Math.hypot(p.x - w.x, p.y - w.y);
      const notice = nf > 0.5 ? 8.5 : 6;
      w.aggroCool = Math.max(0, (w.aggroCool ?? 0) - dt);
      const hidden = !!this.working?.on || this.invisible || (this.realm === 'real' && this.hooks.trait?.() === 'mafia'); // 122차 마피아 조직원: 거리의 범죄자들은 먼저 덤비지 않는다
      if (w.stalk) {
        w.stalk += dt;
        if (hidden || d > notice + (this.gangZone() ? 12 : 5) || Math.hypot(w.x - w.home[0], w.y - w.home[1]) > (this.gangZone() ? 22 : 14)) {
          if (!hidden) this.bubble(w, pick(w.weak === 'drunk' ? L.drunkGiveUp : w.weak === 'shade' ? L.shadeGiveUp : w.gang === 'robber' ? L.robberGiveUp : w.gang === 'mafia' ? L.mafiaGiveUp : w.gang ? (this.gangText(w.gang, 'GiveUp') as string[]) : L.thugGiveUp));
          w.stalk = 0; w.aggroCool = 20; w.path = [];
        } else if (d < 1.8 && w.stalk > 0.7) {
          w.stalk = 0;
          w.path = [];
          w.target = p;
          w.firstBy ??= w;
          this.bubble(w, pick(w.weak === 'drunk' ? L.drunkDemand : w.weak === 'shade' ? L.shadeDemand : w.gang === 'robber' ? L.robberDemand : w.gang === 'mafia' ? L.mafiaDemand : w.gang ? (this.gangText(w.gang, 'Demand') as string[]) : L.thugDemand));
        } else {
          w.repathT -= dt;
          if (w.repathT <= 0 || !w.path.length) {
            w.repathT = 0.4;
            const path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), Math.floor(p.x), Math.floor(p.y));
            if (path) w.path = path.length > 1 ? path.slice(0, -1) : path;
          }
        }
        return;
      }
      const gz = this.gangZone();
      // 42차: 대로변은 조용하다 — 거리의 적은 내가 골목·구역 끝에 들어섰을 때만 시비를 건다 (끝 구역은 어디서나)
      const rough = this.realm !== 'real' || gz || this.roughAt(p.x, p.y);
      if (rough && !w.aggroCool && !hidden && d < (notice + (gz ? 2.5 : 0)) * (1 - (this.gear.quiet ?? 0)) && Math.random() < dt * (gz ? 2.4 : 1.6) && (this.realm !== 'real' || this.attackersOnMe() < this.attackCap())) {
        w.stalk = 0.01;
        w.repathT = 0;
        { const X = t() as unknown as Record<string, string[]>; const more = X[(w.weak === 'drunk' ? 'drunk' : w.weak === 'shade' ? 'shade' : w.gang ?? 'thug') + 'Taunt45'] ?? []; // 45차: 시비 말을 늘렸다
          const base0 = w.weak === 'drunk' ? L.drunkTaunt : w.weak === 'shade' ? L.shadeTaunt : w.gang === 'robber' ? L.robberTaunt : w.gang === 'mafia' ? L.mafiaTaunt : w.gang ? (this.gangText(w.gang, 'Taunt') as string[] | string) : L.thugTaunt;
          this.bubble(w, pick([...(Array.isArray(base0) ? base0 : [base0]), ...more])); }
        this.rallyMafia(w);
        return;
      }
    }
    if (w.target || moving) return;
    w.wait -= dt;
    if (w.wait > 0) return;
    w.wait = 2 + Math.random() * 5;
    const thug = w.kind === 'thug' || w.kind === 'yellowwing';
    const spot = randomWalkTileNear(this.zone, thug ? w.home[0] : Math.floor(w.x), thug ? w.home[1] : Math.floor(w.y), w.kind === 'yellowwing' ? 7 : thug ? 5 : 10, thug && w.kind === 'thug' ? (this.realm === 'real' && !this.gangZone() ? ['soi', 'lot'] : ['soi', 'walk']) : ['walk', 'cross', 'park']); // 42차: 거리의 적은 골목 안에서만 서성인다
    if (spot) { const path = findPath(this.zone, Math.floor(w.x), Math.floor(w.y), spot[0], spot[1]); if (path) w.path = path; }
  }

  /** 차량: 앞에 사람이 있으면 서고 경적. 바로 앞에 뛰어든 플레이어는 피하지 못한다 */
  private updateCars(dt: number, p: Walker) {
    if (this.carCool > 0) this.carCool -= dt;
    // 22차: 같은 차로의 앞차와 거리를 둔다 (겹쳐 달리지 않게) · 사람은 차로 줄별로 미리 묶어 한 번만 훑는다
    const byLane = new Map<Lane, Car[]>();
    for (const c of this.cars) { const a = byLane.get(c.lane); if (a) a.push(c); else byLane.set(c.lane, [c]); }
    const ahead = new Map<Car, number>();
    for (const [lane, cs] of byLane) {
      cs.sort((a, b) => (a.x - b.x) * lane.dir);
      for (let k = 0; k < cs.length - 1; k++) ahead.set(cs[k], (cs[k + 1].x - cs[k].x) * lane.dir);
    }
    const rowWalkers = new Map<number, Walker[]>();
    for (const w of this.walkers) { if (w.down > 0) continue; const r = Math.floor(w.y); const a = rowWalkers.get(r); if (a) a.push(w); else rowWalkers.set(r, [w]); }
    for (const c of this.cars) {
      const cy = c.lane.j + 0.5;
      let blocked = false, byMe = false;
      const gap = ahead.get(c);
      const carBlocked = gap !== undefined && gap < 3.4;
      for (const w of rowWalkers.get(c.lane.j) ?? []) {
        const ahead = (w.x - c.x) * c.lane.dir;
        if (ahead > 0.9 && ahead < 2.6) { blocked = true; if (w.isPlayer) byMe = true; }
        if (w.isPlayer && !this.dead && this.realm !== 'ghost' && ahead > -0.3 && ahead <= 0.9 && c.speed > 2.5 && this.carCool <= 0) this.carHitsPlayer(c);
      }
      // 89차 택시: 멈춰 선 시간 (넓은 길에서 손님 기다리기 · 불러 세움)
      if ((c.stopT ?? 0) > 0) { c.stopT! -= dt; if (c.stopT! <= 0 && c.hail) this.cabRelease(false); }
      else if (c.cab && !c.hail && c.sprite.visible && this.realm === 'real' && Math.random() < dt * 0.025) {
        let wide = this.wideLane.get(c.lane);
        if (wide === undefined) { wide = this.laneWide(c.lane); this.wideLane.set(c.lane, wide); }
        if (wide && this.cars.filter((o) => (o.stopT ?? 0) > 0).length < 2) c.stopT = 6 + Math.random() * 9;
      }
      const halt = (c.stopT ?? 0) > 0;
      c.speed = blocked || carBlocked || halt ? Math.max(0, c.speed - (halt ? 9 : 14) * dt) : Math.min(c.max, c.speed + 3 * dt);
      if (blocked && !c.honked && c.sprite.visible) { c.honked = true; this.carBubble(c, t().honk); if (byMe) sfx.horn(this.spotOf({ x: c.x, y: cy } as Walker)); }
      if (!blocked) c.honked = false;
      // 19차: 내가 차 앞을 막고 서 있으면 — 길게 경적, 그다음엔 운전사가 창문을 내리고 욕을 퍼붓는다
      if (byMe && c.sprite.visible && this.realm === 'real') {
        const before = c.blockT ?? 0;
        c.blockT = before + dt;
        const L = t();
        if (before < 1.6 && c.blockT >= 1.6) sfx.horn(this.spotOf({ x: c.x, y: cy } as Walker), true);
        if (Math.floor(before / 3.2) !== Math.floor(c.blockT / 3.2) && c.blockT > 3) this.carBubble(c, L.carCurse[Math.floor(Math.random() * L.carCurse.length)]);
      } else c.blockT = 0;
      c.x += c.lane.dir * c.speed * dt;
      // 87차: 조각 끝에 닿으면 이어진 다음 조각으로 (줄은 부드럽게 옮겨 간다) · 지도 끝으로 나가면 맨 앞 조각의 처음으로
      const past = c.lane.dir > 0 ? c.x > c.lane.i1 + 1 : c.x < c.lane.i0;
      if (past) {
        const nx = this.laneNext.get(c.lane);
        if (nx) c.lane = nx;
        else { const hd = this.laneHead(c.lane); c.lane = hd; c.x = hd.dir > 0 ? hd.i0 : hd.i1 + 1; c.vy = hd.j + 0.5; }
      }
      const ly = c.lane.j + 0.5;
      c.vy = c.vy === undefined ? ly : c.vy + (ly - c.vy) * Math.min(1, dt * 2.2);
      const near = Math.abs(c.x - p.x) + Math.abs(c.vy - p.y) < 40;
      c.sprite.visible = near;
      if (near) {
        const [sx, sy] = iso(c.x, c.vy);
        c.sprite.position.set(sx, sy);
        c.sprite.zIndex = c.x + c.vy;
      }
      if (c.bubble) {
        c.bubbleT -= dt;
        const [sx, sy] = iso(c.x, c.vy);
        c.bubble.position.set(sx, sy - 52);
        c.bubble.zIndex = 99999;
        if (c.bubbleT <= 0) { c.bubble.destroy(); c.bubble = undefined; }
      }
    }
    // 89차: 불러 세운 택시 곁에 닿으면 행선지를 묻는다 · 멀어지면 떠난다
    const cw = this.cabWant;
    if (cw) {
      if (!this.cars.includes(cw) || !cw.hail) { this.cabWant = null; this.cabAsked = false; }
      else {
        const d = Math.hypot(cw.x - p.x, (cw.vy ?? cw.lane.j + 0.5) - p.y);
        if (!this.cabAsked && d < 2.6 && cw.speed < 0.5 && !this.dead) { this.cabAsked = true; p.path = []; p.dir = dirFromTile(cw.x - p.x, (cw.vy ?? cw.lane.j) - p.y, p.dir); this.hooks.cabHail?.(); }
        else if (d > 16 || this.fighting) this.cabRelease(false);
      }
    }
  }

  /** 차에 치임: 위험 상태가 아니면 크게 다치고 보도로 튕겨 나간다. 위험 상태면 죽는다 */
  private carHitsPlayer(c: Car) {
    const p = this.player;
    this.carCool = 1.5;
    this.stopWork();
    p.target = null;
    c.speed = 0;
    this.carBubble(c, t().crash);
    this.combatT = 0;
    const res = carHit(p.hp, p.maxHp);
    sfx.impact('blunt', sfx.spot(0, 0), true);
    if (res.dead) { this.die('car'); return; }
    // 피해 숫자는 보여 주지 않는다 (체력 막대로만)
    p.hp = res.hp;
    this.hooks.hp(p.hp, p.maxHp);
    let best: [number, number] | null = null, bd = 1e9;
    for (let dj = -3; dj <= 3; dj++)
      for (let di = -2; di <= 2; di++) {
        const i = Math.floor(p.x) + di, j = Math.floor(p.y) + dj;
        const tt = tileAt(this.zone, i, j);
        if (!walkable(this.zone, i, j) || tt === 'road' || tt === 'median') continue;
        const d = Math.hypot(di, dj);
        if (d < bd) { bd = d; best = [i, j]; }
      }
    if (best) { p.x = best[0] + 0.5; p.y = best[1] + 0.5; }
    p.path = [];
    this.stun = 0.8;
    p.hurtT = 0.4;
  }

  private carBubble(c: Car, text: string) {
    c.bubble?.destroy();
    c.bubble = this.talkText(text, 14);
    c.bubble.anchor.set(0.5);
    c.bubbleT = text.length > 6 ? 2.4 : 1.2;
  }

  /** 36차 PC 키보드 이동 (W·A·S·D, 방향키): 누르고 있는 동안 화면 방향으로 걷는다 — 사람·건물 위를 눌러 생기는 일 없이 */
  private keyDir = { x: 0, y: 0, next: 0, on: false };
  /**
   * 87차 걸음 막힘 감시: 패드 · 방향키 · 길게 누르기로 걷는데 0.9초 넘게 제자리이고, 앞 칸이 벽이 아니며 나를 노리는 적에게 막힌 것도 아니면
   * 그때 형편을 적어 두고(관리자 정보 서랍) 풀어 준다 — 남은 누르기 · 말 걸러 가던 일 · 표적을 버리고, 막힌 칸이면 가까운 걷는 칸으로,
   * 아니면 누른 쪽 옆 칸으로 곧장 한 걸음 (3층 무기상 · 대장간 곁에서 움직이지 못하던 일 — 기기에서만 나서 원인을 끝내 못 잡았다)
   */
  /**
   * 87차: 땅을 눌렀는데 아무 일도 일어나지 않은 것이 두 번 이어지면, 그 자리의 형편을 적어 둔다 (관리자 정보 서랍 — '패드로는 걸리는데 눌러서는 안 걷는다')
   */
  private tapMiss = 0;
  private tapCheck(gx: number, gy: number, had: string) {
    const p = this.player, now = p.path.length ? p.path[p.path.length - 1].join() : '';
    const acted = (now && now !== had) || !!this.pending || !!p.target || this.wantShop || !!this.storeWant || !!this.edgeWant || this.dead || !!this.seat || !!this.working || !!this.inspecting || !!document.querySelector('.store-panel,.shop-menu,.dlg:not([hidden])');
    if (acted) { this.tapMiss = 0; return; }
    if (++this.tapMiss < 2) return;
    this.tapMiss = 0;
    const { wx, wy } = this.toWorld(gx, gy);
    const ti = Math.floor((wx / (TW / 2) + wy / (TH / 2)) / 2), tj = Math.floor((wy / (TH / 2) - wx / (TW / 2)) / 2);
    const w = this.walkerAt(gx, gy, this.stance !== 'talk');
    const from: [number, number] = p.path.length ? p.path[0] : [Math.floor(p.x), Math.floor(p.y)];
    const ps = pathStraight(this.zone, from[0], from[1], ti + 0.5, tj + 0.5);
    this.hooks.stuck?.(`TAP ${this.zone.id} me${p.x.toFixed(1)},${p.y.toFixed(1)} at${ti},${tj} walk${walkable(this.zone, ti, tj) ? 1 : 0} straight${ps ? ps.length : 'x'} who${w ? w.kind + (w.vend ? ':' + w.vend : '') + (this.anchored(w) ? '@' : '') : '-'} door${this.onDoorIcon(gx, gy) ? 1 : 0} icon${this.onTalkIcon(gx, gy) ? 1 : 0} hound${this.hound?.contains(gx, gy) ? 1 : 0} promo${this.promoAt(gx, gy) ? 1 : 0} st${this.stance} riding${this.riding ? 1 : 0} work${this.workIn ? 1 : 0} ask${this.asking ? 1 : 0} skip${this.skipTap ? 1 : 0}`);
  }
  private stuckT = 0;
  private stuckAt: [number, number] = [0, 0];
  private watchStuck(dt: number) {
    const p = this.player, k = this.keyDir, pr = this.press;
    const want = (k.on || !!pr?.hold) && !this.dead && !this.workIn && !this.seat && !this.riding && this.stun <= 0 && p.down <= 0 && !this.camp && !this.working?.on;
    if (!want || Math.hypot(p.x - this.stuckAt[0], p.y - this.stuckAt[1]) > 0.12) { this.stuckT = 0; this.stuckAt = [p.x, p.y]; return; }
    this.stuckT += dt;
    if (this.stuckT < 0.9) return;
    this.stuckT = 0;
    const z = this.zone, i = Math.floor(p.x), j = Math.floor(p.y);
    // 누른 쪽 (화면 방향 → 칸 방향)
    let sx = 0, sy = 0;
    if (k.on) { sx = k.x * 110; sy = k.y * 62; } else if (pr) { const [px, py] = iso(p.x, p.y); sx = (pr.x - this.camera.x) / this.zoom - px; sy = (pr.y - this.camera.y) / this.zoom - py; }
    const di = sx / (TW / 2) + sy / (TH / 2), dj = sy / (TH / 2) - sx / (TW / 2), dm = Math.hypot(di, dj) || 1;
    const ai = Math.floor(i + 0.5 + (di / dm) * 1.05), aj = Math.floor(j + 0.5 + (dj / dm) * 1.05); // 칸 한가운데서 한 칸 앞
    const here = walkable(z, i, j);
    if (here && !walkable(z, ai, aj)) return; // 벽 · 물건을 미는 것 — 막힌 게 맞다
    if (this.walkers.some((h) => h !== p && this.hostileToMe(h) && this.solidOf(h) && Math.hypot(h.x - p.x, h.y - p.y) < WorldScene.BLOCK + 0.35)) return; // 적에게 막혔다
    const ring = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => (walkable(z, i + a, j + b) ? '.' : '#')).join('');
    this.hooks.stuck?.(`${z.id} ${p.x.toFixed(2)},${p.y.toFixed(2)} ${here ? '.' : '#'}${ring} ahead${ai - i},${aj - j} path${p.path.length} ${k.on ? 'pad' : 'hold'} press${pr ? (pr.hold ? 'H' : 'P') : '-'} tgt${p.target?.kind ?? '-'} pend${this.pending ? 1 : 0} lock${this.lock ? 1 : 0} kite${this.kite ? 1 : 0} act${p.act?.anim ?? '-'} kb${p.kb ? 1 : 0} keyNext${(k.next - this.time).toFixed(1)} net${this.netRole ?? '-'} focus${this.focusW?.kind ?? '-'}`);
    if (k.on) this.press = null; // 패드로 걷는 동안 남아 있던 화면 누르기(떼는 신호를 못 받은 것)는 버린다
    this.pending = null; this.lock = null; this.kite = false; k.next = 0;
    if (p.target && !this.hostileToMe(p.target)) p.target = null;
    if (!here) { const to = this.nearestWalkable(i, j); if (to) { p.x = to[0] + 0.5; p.y = to[1] + 0.5; } p.path = []; }
    else p.path = [[ai, aj]];
    this.stuckAt = [p.x, p.y];
  }
  setKeyDir(x: number, y: number) {
    const k = this.keyDir;
    const was = k.on;
    k.x = x; k.y = y; k.on = !!(x || y);
    if (k.on && !was) {
      this.press = null; // 87차: 패드를 잡으면 화면 누르기는 끝난 것 (떼는 신호를 못 받고 남은 누르기가 걸음을 끌어당기지 않게)
      if (this.working?.on) this.stopWork();
      this.cancelActs();
      this.focusW = null;
      k.next = 0;
    }
    if (!k.on && was) this.player.path = this.player.path.slice(0, 1); // 손을 떼면 지금 걸음에서 멈춘다
  }
  private updateKeys() {
    const k = this.keyDir;
    if (!k.on || this.dead || this.workIn || this.cutscene || this.time < k.next) return;
    if (this.camp) this.campStop(); // 52차: 쉬다가 방향키를 누르면 일어난다
    this.endRestSit();
    k.next = this.time + 0.12;
    const p = this.player;
    const [sx, sy] = iso(p.x, p.y);
    const n = Math.hypot(k.x, k.y) || 1;
    // 52차: 방향키로 드나들기 — 문 앞에서 문 쪽으로 밀면 들어간다 · 방 안에선 나가는 문 쪽으로 밀면 곧장 문으로
    {
      const kx = k.x / n, ky = k.y / n;
      const info = this.zone.interior;
      if (info && !this.workIn) {
        const [ex, ey] = iso(info.exit.i + 0.5, info.exit.j + 0.5), dx = ex - sx, dy = ey - sy, d = Math.hypot(dx, dy);
        if (d > 4 && d < 110 && (dx * kx + dy * ky) / d > 0.55) { this.keyPush = 0; if (this.walkTo(info.exit.i, info.exit.j)) return; }
      } else if (this.doorFor !== null) {
        const dx = this.doorBase.x - sx, dy = this.doorBase.y - sy, d = Math.hypot(dx, dy);
        if (d < 80 && (d < 6 || (dx * kx + dy * ky) / d > 0.5)) { this.keyPush += 0.12; if (this.keyPush >= 0.24) { this.keyPush = 0; this.interact(this.doorFor); return; } }
        else this.keyPush = 0;
      } else this.keyPush = 0;
    }
    const tx = sx * this.zoom + this.camera.x + (k.x / n) * 110 * this.zoom, ty = sy * this.zoom + this.camera.y + (k.y / n) * 62 * this.zoom;
    const keep = this.keepKite();
    p.path = p.path.slice(0, 1);
    if (keep) { p.target = keep; this.kite = true; } else p.target = null;
    this.moveToScreen(tx, ty, false);
  }
  /** 길게 누르기: 0.25초가 지나면 무조건 이동, 누른 채 움직이면 목적지를 다시 잡는다 */
  private updatePress() {
    const pr = this.press;
    if (!pr || this.dead) return;
    if (!pr.hold) {
      if (this.time - pr.t0 < 0.25) return;
      pr.hold = true;
      this.skipTap = true;
      if (this.working?.on) { this.stopWork(); }
      this.groundMove(pr.x, pr.y);
      pr.next = this.time + 0.15;
      return;
    }
    if (this.time >= pr.next) {
      pr.next = this.time + 0.15;
      this.player.path = this.player.path.slice(0, 1);
      this.moveToScreen(pr.x, pr.y, false);
      const last = this.player.path[this.player.path.length - 1];
      if (last) { const [x, y] = iso(last[0] + 0.5, last[1] + 0.5); if (this.ripple) { this.ripple.x = x; this.ripple.y = y; } }
    }
  }

  /** 지옥의 불티: 화면 아래에서 위로 날아오른다 */
  private drawLiquid(dt: number) {
    if (this.sea) this.sea.tilePosition.x += dt * 9;
    this.liquidT += dt;
    if (this.liquidT < 1 / 30) return; // 초당 30번이면 충분
    const tt = this.time;
    this.liquidT = 0;
    const g = this.liquidG;
    g.clear();
    const z = this.zone, theme = floorDef(z.hell!.floor).theme;
    const Wd = this.app.screen.width, Hd = this.app.screen.height;
    // 화면 네 모서리 → 칸 범위
    const toTile = (sx: number, sy: number) => { const X = (sx - this.camera.x) / this.zoom, Y = (sy - this.camera.y) / this.zoom; return [(X / (TW / 2) + Y / (TH / 2)) / 2, (Y / (TH / 2) - X / (TW / 2)) / 2]; };
    const cs = [toTile(0, 0), toTile(Wd, 0), toTile(0, Hd), toTile(Wd, Hd)];
    const sea = !!this.sea, lo = sea ? -60 : 1;
    const ia = Math.max(lo, Math.floor(Math.min(...cs.map((q) => q[0]))) - 1), ib = Math.min(sea ? z.W + 60 : z.W - 2, Math.ceil(Math.max(...cs.map((q) => q[0]))) + 1);
    const ja = Math.max(lo, Math.floor(Math.min(...cs.map((q) => q[1]))) - 1), jb = Math.min(sea ? z.H + 60 : z.H - 2, Math.ceil(Math.max(...cs.map((q) => q[1]))) + 1);
    let n = 0;
    for (let j = ja; j <= jb && n < 600; j++) for (let i = ia; i <= ib && n < 600; i++) {
      const out = i < 1 || j < 1 || i >= z.W - 1 || j >= z.H - 1;
      if (out ? !sea : !liquidInside(z, i, j)) continue;
      n++;
      const h1 = ((i * 73856093) ^ (j * 19349663)) >>> 0, a = (h1 % 1000) / 1000, bq = ((h1 >> 10) % 1000) / 1000, c = ((h1 >> 20) % 1000) / 1000;
      if (theme === 'ash') {
        // 용암: 칸을 가로질러 흘러가는 달아오른 빛줄기 둘 (i 방향으로 흐른다) + 가끔 부풀어 터지는 거품
        for (let k = 0; k < 2; k++) {
          const t = (tt * (0.16 + c * 0.08) + a + k * 0.5) % 1;
          const [x0, y0] = iso(i + t, j + 0.2 + ((bq + k * 0.43) % 0.6));
          const al = Math.sin(t * Math.PI);
          g.moveTo(x0, y0).lineTo(x0 + 7 + c * 5, y0 + 3.5 + c * 2.5).stroke({ color: k ? 0xffd27a : 0xffa83a, width: 1.4, alpha: 0.75 * al });
        }
        const bt = (tt * 0.35 + bq) % 1;
        if (bt < 0.22) { const [bx, by] = iso(i + 0.3 + a * 0.4, j + 0.3 + c * 0.4); const r = 1 + bt * 14; g.ellipse(bx, by, r, r * 0.5).stroke({ color: 0xffe08a, width: 1, alpha: 1 - bt / 0.22 }); }
      } else if (theme === 'swamp') {
        // 늪: 느리게 퍼지는 물결 (칸의 셋에 하나)
        if (a > 0.33) continue;
        const t = (tt * 0.18 + bq) % 1;
        const [x, y] = iso(i + 0.5, j + 0.5); const r = 3 + t * 16;
        g.ellipse(x + (c - 0.5) * 20, y, r, r * 0.5).stroke({ color: 0x5a6a5a, width: 1, alpha: 0.45 * (1 - t) });
      } else {
        // 피의 용암: 칸을 가로질러 흐르는 핏빛 빛줄기 + 부풀어 터지는 거품
        if (a > 0.6) continue;
        const t = (tt * (0.12 + c * 0.06) + a) % 1;
        const [x0, y0] = iso(i + t, j + 0.25 + bq * 0.5);
        g.moveTo(x0, y0).lineTo(x0 + 7 + c * 5, y0 + 3.5 + c * 2.5).stroke({ color: c > 0.5 ? 0xffa08a : 0xff3a2a, width: 1.3, alpha: 0.7 * Math.sin(t * Math.PI) });
        const bt = (tt * 0.3 + bq) % 1;
        if (bt < 0.16) { const [bx, by] = iso(i + 0.3 + a * 0.4, j + 0.3 + c * 0.4); const r = 1 + bt * 12; g.ellipse(bx, by, r, r * 0.5).stroke({ color: 0xff7a6a, width: 1, alpha: 1 - bt / 0.16 }); }
      }
    }
  }

  private drawEmbers(dt: number) {
    const W = this.app.screen.width, H = this.app.screen.height;
    const g = this.emberG;
    g.clear();
    const theme = floorDef(this.zone.hell!.floor).theme;
    const want = theme === 'swamp' ? 18 : 45;
    while (this.embers.length < want) this.embers.push({ x: Math.random() * W, y: H + Math.random() * H * 0.5, vx: (Math.random() - 0.5) * 14, vy: -(18 + Math.random() * 40), t: 4 + Math.random() * 6 });
    const col = theme === 'swamp' ? 0xb8d06a : 0xff8a2a;
    for (let k = this.embers.length - 1; k >= 0; k--) {
      const e = this.embers[k];
      e.t -= dt; e.x += (e.vx + Math.sin(this.time * 2 + k) * 8) * dt; e.y += e.vy * dt;
      if (e.t <= 0 || e.y < -10) { this.embers.splice(k, 1); continue; }
      g.rect(Math.round(e.x), Math.round(e.y), 2, 2).fill({ color: col, alpha: Math.min(1, e.t / 2) * 0.8 });
    }
  }

  /** 타격 불꽃 */
  private flyArrows: { g: Graphics; x0: number; y0: number; x1: number; y1: number; t: number; T: number }[] = [];
  private drawSparks(dt: number) {
    for (let k = this.flyArrows.length - 1; k >= 0; k--) {
      const f = this.flyArrows[k];
      f.t += dt;
      const q = Math.min(1, f.t / f.T);
      f.g.position.set(f.x0 + (f.x1 - f.x0) * q, f.y0 + (f.y1 - f.y0) * q);
      if (f.t > f.T + 0.12) { f.g.destroy(); this.flyArrows.splice(k, 1); }
    }
    this.drawRankUp(dt);
    this.drawEthyla(dt); // 88차
    this.drawLanterns(dt); // 100차 배웅의 등불
    if ((this.crispT -= dt) <= 0) { this.crispT = 1; this.crispAll(); } // 101차: 세상 속 글씨를 지금 확대에 맞춘 해상도로 (1초마다 · 확대가 바뀌면 바로)
    this.drawHands(dt);
    this.cullStatic(dt);
    const g = this.sparkG;
    g.clear();
    for (let k = this.sparks.length - 1; k >= 0; k--) {
      const s = this.sparks[k];
      s.t -= dt;
      if (s.t <= 0) { this.sparks.splice(k, 1); continue; }
      const x0 = s.x, y0 = s.y;
      s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 260 * dt;
      g.moveTo(x0, y0).lineTo(s.x, s.y).stroke({ color: s.col, width: 2, alpha: Math.min(1, s.t * 7) });
    }
    for (let k = this.flingRings.length - 1; k >= 0; k--) {
      const r = this.flingRings[k];
      r.t += dt;
      if (r.t >= r.dur) { this.flingRings.splice(k, 1); continue; }
      const q = r.t / r.dur, R = 6 + q * 30;
      g.ellipse(r.x, r.y, R, R * 0.55).stroke({ color: 0xffffff, width: 3 * (1 - q) + 0.5, alpha: 0.85 * (1 - q) });
    }
  }

  /** 바닥 파동(이동)과 붉은 표적(공격) */
  private drawFx(dt: number) {
    const g = this.fxLayer;
    g.clear();
    // 24차: 땅에 떨어진 핏방울·뼛가루 — 천천히 스민다
    for (let k = this.splats.length - 1; k >= 0; k--) {
      const sp = this.splats[k];
      sp.t -= dt;
      if (sp.t <= 0) { this.splats.splice(k, 1); continue; }
      g.ellipse(sp.x, sp.y, sp.r * 1.4, sp.r * 0.7).fill({ color: sp.col, alpha: Math.min(0.75, sp.t * 0.4) });
    }
    const rp = this.ripple;
    if (rp) {
      rp.t += dt;
      const hold = !!this.press?.hold;
      const T = 0.55;
      for (const off of [0, 0.18]) {
        const k = hold ? ((rp.t + off) % T) / T : (rp.t - off) / T;
        if (k < 0 || k > 1) continue;
        g.ellipse(rp.x, rp.y, 4 + 13 * k, (4 + 13 * k) / 2).stroke({ color: 0xfff1c4, width: 1.5, alpha: (1 - k) * 0.9 });
      }
      if (!hold && rp.t > T + 0.2) this.ripple = null;
    }
    const m = this.mark;
    if (m) {
      m.t += dt;
      if (m.t > 0.8 || m.w.down > 0) this.mark = null;
      else {
        const [x, y] = iso(m.w.x, m.w.y);
        const k = Math.min(1, m.t / 0.15), a = m.t < 0.5 ? 1 : 1 - (m.t - 0.5) / 0.3;
        const r = 16 - 4 * k;
        g.ellipse(x, y, r, r / 2).stroke({ color: 0xe0463a, width: 2, alpha: a });
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.moveTo(x + dx * (r + 1), y + dy * (r / 2 + 1)).lineTo(x + dx * (r + 5), y + dy * (r / 2 + 3)).stroke({ color: 0xe0463a, width: 2, alpha: a });
      }
    }
  }

  /** 문 앞에 멈춰 서면 그 가게 위에 출입 아이콘. 사람에게 말 걸러 가는 중이면 그 사람 머리 위에 말풍선 */
  private doorPlaced: number | null = null;
  /**
   * 89차: 막 나온 문 앞(가게 · 건물에서 나오거나 · 깨어나거나 · 자리를 옮긴 곳)에서는 그 자리를 1.6칸 벗어날 때까지 출입 아이콘을 띄우지 않는다 —
   * 나오자마자 떠 있는 아이콘(문 위 높이 떠서 뒤쪽 땅을 가린다)을 누르게 되어, 걸어가려던 손가락이 다시 가게로 들어가던 일 (지옥 3 · 7 · 9층 유황새 앞 기록)
   */
  private doorMute: [number, number] | null | undefined = undefined;
  /** 105차 통행국 서기가 소문을 한 줄 흘린다 (내가 대기소 가까이 있을 때만 — 멀리서 말이 들리지 않게) */
  scribeSay(text: string): boolean {
    const w = this.walkers.find((x) => x.vend === 'scribe' && x.down <= 0);
    if (!w || Math.hypot(w.x - this.player.x, w.y - this.player.y) > 14) return false;
    w.dir = dirFromTile(this.player.x - w.x, this.player.y - w.y, w.dir);
    this.bubble(w, text);
    return !!w.bubble && !w.bubble.destroyed; // 몸이 아직 안 그려졌으면 말풍선이 서지 않는다 — 부른 쪽이 조금 뒤 다시
  }
  /** 107차: 문 아이콘 위의 이름표 — 간판이 다른 나라 글자일 때 내 언어 이름 (상점 알림 화살표와 같은 모양 · 업종 그림 · 업종은 아랫줄 작게) */
  private doorTr: { name: string; sub: string; k: number } | null = null;
  private doorTrC: Container | null = null;
  private doorTrKey = '';
  private drawDoorTr(tr: { name: string; sub: string; k: number } | null) {
    if (!tr) { if (this.doorTrC) this.doorTrC.visible = false; return; }
    if (!this.doorTrC) {
      const c = new Container(); c.eventMode = 'none'; c.zIndex = 1e6 - 2; c.label = 'px';
      const nm = new Text({ text: '', style: { fontFamily: 'system-ui, sans-serif', fontSize: 11, fontWeight: '800', fill: '#fff3d0' } });
      const sb = new Text({ text: '', style: { fontFamily: 'system-ui, sans-serif', fontSize: 9, fontWeight: '600', fill: '#d6c194' } });
      c.addChild(new Graphics(), new Graphics(), nm, sb); this.objects.addChild(c); this.doorTrC = c;
    }
    const c = this.doorTrC, bg = c.children[0] as Graphics, ic = c.children[1] as Graphics, nm = c.children[2] as Text, sb = c.children[3] as Text;
    const key = `${tr.k}|${tr.name}|${tr.sub}`;
    if (key !== this.doorTrKey) {
      this.doorTrKey = key;
      nm.text = tr.name.length > 26 ? tr.name.slice(0, 25) + '…' : tr.name; sb.text = tr.sub; sb.visible = !!tr.sub;
      const tw = Math.max(nm.width, tr.sub ? sb.width : 0), w = Math.ceil(tw) + 14 + 15, h = tr.sub ? 30 : 18;
      bg.clear().roundRect(-w / 2, -h, w, h, 5).fill({ color: 0x18120c, alpha: 0.92 }).stroke({ color: 0xe0b437, width: 1.5 });
      ic.clear(); pingIcon(ic, pingKind(this.zone.buildings[tr.k])); ic.position.set(-w / 2 + 10, -h / 2);
      const cx = Math.round(7 - tw / 2);
      nm.position.set(cx + Math.round((tw - nm.width) / 2), tr.sub ? -h + 3 : -h / 2 - Math.round(nm.height / 2));
      sb.position.set(cx + Math.round((tw - sb.width) / 2), -h + 16);
    }
    const bob = Math.sin(this.time * 3.2) * 1.5;
    this.pxSnap(c, this.doorAt.x, this.doorAt.y + bob - 16);
    c.visible = true;
  }
  /** 104차: 이 자리에서 바로 출입 아이콘을 (관리자 순간이동처럼 일부러 문 앞에 온 때) */
  doorReady() { this.doorMute = null; }
  private updateDoor(p: Walker) {
    // 59차: 걷는 중에도 가게 문 곁을 지나면 누를 문 아이콘이 뜬다 (이름 알림은 멈췄을 때만 — 지나가며 줄줄이 뜨지 않게)
    const moving = p.path.length > 0;
    let found: number | null = null, fd = moving ? 2.8 : 2.3;
    if (this.doorMute === undefined) this.doorMute = [p.x, p.y];
    else if (this.doorMute && Math.hypot(p.x - this.doorMute[0], p.y - this.doorMute[1]) > 1.6) this.doorMute = null;
    if (!this.dead && !this.working && !p.target && !this.doorMute) {
      const di = this.zone.door;
      const dd = Math.hypot(di.i + 0.5 - p.x, di.j + 0.5 - p.y);
      if (dd < fd && !this.zone.interior && this.zone.shop !== false) { fd = dd; found = -1; }
      // 지옥: 올라가는 계단(-2) · 내려가는 구덩이(-3)
      const h = this.zone.hell;
      if (h) {
        for (const [code, f] of [[-2, h.up], [-3, h.down]] as const) {
          if (code === -2 && h.exit === 'alley') continue; // 1층: 골목 끝 환생 로비 건물의 문으로
          const d = Math.hypot(f.i + 0.5 - p.x, f.j + 0.5 - p.y);
          if (d < fd + 0.4) { fd = d; found = code; }
        }
      }
      if (this.heavenStair && this.realm === 'heaven') {
        const d = Math.hypot(this.heavenStair.i + 0.5 - p.x, this.heavenStair.j + 0.5 - p.y);
        if (d < fd + 0.4) { fd = d; found = -4; }
      }
      if (this.realm !== 'ghost') for (const k of this.bViews.keys()) {
        if (k < 0) continue;
        const b = this.zone.buildings[k];
        const hellDoor = b.cat === 'loan' || b.cat === 'hbank' || b.cat === 'atone' || b.cat === 'rebirth';
        if (!hellDoor && (this.zone.hell || b.cat === 'ujusae' || !interactive(b) || (!canEnter(b) && !storeOf(b) && !canWork(b) && !hasBank(b)))) continue;
        const f = this.frontCached(k);
        if (!f) continue;
        const d = Math.hypot(f[0] + 0.5 - p.x, f[1] + 0.5 - p.y);
        if (d < fd) { fd = d; found = k; }
      }
    }
    const placeOk = !moving && this.doorPlaced !== found;
    if (found === null) this.doorPlaced = null;
    if (found !== this.doorFor || (placeOk && found !== null)) {
      const fresh = found !== this.doorFor;
      this.doorFor = found;
      const place = (a: string, b: string) => { if (!moving) { this.doorPlaced = found; this.hooks.place(a, b); } };
      if (found !== null && (fresh || placeOk)) {
        // 문이 있는 면의 가운데 (간판 쪽), 1층 차양 위
        let fx: number, fy: number;
        if (found === -1) { fx = this.zone.door.i + 0.5; fy = this.zone.door.j; }
        else if (found === -4) {
          fx = this.heavenStair!.i + 0.5; fy = this.heavenStair!.j - 0.6;
          const hc = this.zone.heavenGen ? heavenMeta()?.ctr : undefined, cb = hc !== undefined ? this.zone.buildings[hc] : null;
          place(cb ? this.nameOf(cb) ?? t().cloudStair : t().cloudStair, cb ? t().shipCtrSub : t().cloudStairSub);
        }
        else if (found === -2 || found === -3) {
          const f = found === -2 ? this.zone.hell!.up : this.zone.hell!.down;
          fx = f.i + 0.5; fy = f.j + 0.5;
          const L = t();
          const ex = this.zone.hell!.exit;
          place(found === -2 ? (ex === 'ferry' ? L.ferryLabel : ex === 'ford' ? L.fordLabel : ex === 'gate' ? L.gateLabel : L.hellUp) : L.hellDownEdge, found === -2 ? (ex === 'ferry' ? (this.bossDown ? L.ferryOpen : L.ferryLocked) : ex === 'ford' ? (this.bossDown ? L.fordOpen : L.fordLocked) : ex === 'gate' ? (this.upGateOpen() ? L.gateOpenTag : L.gateShutTag) : '') : L.hellDownUp);
        } else {
          const b = this.zone.buildings[found];
          const f = this.frontCached(found)!;
          if (b.sign === 'right') { fx = b.i0 + b.w; fy = f[1] + 0.5; } else { fx = f[0] + 0.5; fy = b.j0 + b.d; }
          const tr0 = this.signTr(b), tr = tr0 ? { ...tr0, k: found } : null; // 107차: 간판이 다른 나라 글자면 문 아이콘 위에 내 언어 이름 (그때는 위쪽 이름 알림을 띄우지 않는다 — 같은 이름 두 번)
          this.doorTr = tr;
          const n = this.nameOf(b);
          if (n && !tr) place(n, this.subOf(b));
        }
        if (found < 0) this.doorTr = null;
        if (found === -1) place(this.zone.hell ? t().hellShop : t().shopLabel, '');
        const [x, y] = iso(fx, fy);
        this.doorAt = { x, y: y - 74 };
        this.doorBase = { x, y };
      }
    }
    this.door.visible = found !== null;
    this.drawDoorTr(found !== null ? this.doorTr : null);
    if (found !== null) {
      const bob = Math.sin(this.time * 3.2) * 1.5;
      const { x, y } = this.doorAt;
      this.door.clear()
        .circle(0, 0, 12).fill({ color: 0x140e0a, alpha: 0.88 }).stroke({ color: 0xe0b437, width: 1.5 })
        .rect(-4.5, -6, 9, 12).stroke({ color: 0xfff1c4, width: 1.4 })
        .circle(2, 0.5, 1.1).fill(0xe0b437)
        .poly([-2, 9, 2, 9, 0, 13]).fill(0xe0b437);
      this.door.position.set(Math.round(x), Math.round(y + bob));
    }
    const pd = this.pending;
    // 36차: 걸어가던 사람 곁에 닿으면 멈춘다 (몸에 부딪히며 걷지 않게)
    const fw = this.focusW, pl = this.player;
    // 87차: 그 사람 쪽으로 걸어갈 때만 (길 끝이 그 사람 곁일 때만) — 예전엔 말을 건 사람(대장장이 · 무기상)이 곁에 있는 한
    //   어디를 눌러도 첫걸음에 길이 지워져, 패드로만 움직일 수 있었다 (3층 대장간 · 무기상 앞에서 '갇힘')
    const fEnd = pl.path.length ? pl.path[pl.path.length - 1] : null;
    if (fw && fEnd && !pd && Math.hypot(fEnd[0] + 0.5 - fw.x, fEnd[1] + 0.5 - fw.y) < 2.2 && Math.hypot(fw.x - pl.x, fw.y - pl.y) < 1.25 && !pl.target) pl.path = []; // 80차: 한 칸 더 가서 몸에 겹치던 것 — 그 자리에서 멈춘다
    this.nearFor = pd ? null : this.findNear();
    const ok = (w: Walker | null) => !!w && this.walkers.includes(w) && w.down <= 0 && this.stance === 'talk' && !this.inspecting && this.talkable(w);
    if (this.tipFor && !ok(this.tipFor)) this.tipFor = null;
    const who = pd && pd.kind === 'talk' ? pd.w : ok(this.tipFor) ? this.tipFor : ok(this.hoverTip) ? this.hoverTip : this.nearFor;
    this.iconWho = who;
    this.talkIcon.visible = !!who;
    if (who) {
      const [x, y] = iso(who.x, who.y);
      // 80차: 작고 반투명한 말풍선 (화면을 가리지 않게) — 곁에 있으면 조금 더 또렷하게
      const near = who === this.nearFor || pd?.w === who, a = near ? 0.78 : 0.5;
      this.talkIcon.clear().roundRect(-7, -6, 14, 9.5, 3.5).fill({ color: 0xfff6d8, alpha: a }).stroke({ color: 0x140e0a, width: 0.8, alpha: a })
        .poly([-2, 3.5, 2.5, 3.5, -2.5, 7]).fill({ color: 0xfff6d8, alpha: a })
        .circle(-3.4, -1.3, 0.85).circle(0, -1.3, 0.85).circle(3.4, -1.3, 0.85).fill({ color: 0x140e0a, alpha: a + 0.15 });
      this.talkIcon.scale.set(this.touchTap ? 1.15 : 0.95);
      // 82차: 머리 위(이름표 자리)가 아니라 머리 오른쪽 옆에 — 이름표와 겹치지 않게. 꼬리는 왼쪽 아래(머리 쪽)를 가리킨다
      const k = bk(who), gk = who.kind === 'goatking';
      this.talkIcon.position.set(Math.round(x + (gk ? 46 : 13 * k + 7)), Math.round(y - (gk ? GK_FACE : 40 * k) + Math.sin(this.time * 4)));
    }
  }

  private showLabel(f: NonNullable<LabelRef>, hold: number) {
    this.labelFor = f;
    this.labelT = hold;
  }

  private drawLabel(f: LabelRef) {
    if (!f) { this.label.visible = false; return; }
    let text = '', x = 0, y = 0, fill = '#fff6d8';
    if (f.kind === 'w') {
      const w = f.w;
      text = w.kind === 'remote' ? w.rinfo?.nick || w.rinfo?.name || '' : this.npcName(w);
      if (w.kind === 'remote') fill = evilNameColor(w.rinfo?.ev); // 114차: 악업이 무거운 영혼은 이름이 붉다
      const [sx, sy] = iso(w.x, w.y);
      // 114차: 이름은 언제나 체력 막대 바로 위 같은 자리 — 막대가 떠 있든 없든, 큰 몸(크기 배율)이든 이름이 막대를 덮지 않고, 마우스를 대고 뗄 때 자리가 움직이지 않는다
      x = sx; y = w.sign ? sy - 80 : Math.round(sy - 49 * bk(w)) - 2; // 83차: 팻말 위로
    } else {
      let k = f.kind === 'b' ? f.k : -1;
      if (f.kind === 'shop') for (const kk of this.bViews.keys()) if (kk >= 0 && this.zone.buildings[kk].cat === 'ujusae') k = kk;
      const v = this.bViews.get(k);
      if (!v) { this.label.visible = false; return; }
      text = f.kind === 'shop' ? t().shopLabel : this.nameOf(this.zone.buildings[k]);
      x = v.lx; y = v.cut && v.cut.a > 0.5 ? v.cut.ly : v.ly; // 115차: 걷어낸 건물은 1층 지붕 위에
    }
    if (this.labelFill !== fill) { this.labelFill = fill; this.labelText.style.fill = fill; }
    if (this.labelText.text !== text || this.labelText.resolution !== this.pxScale().dz) {
      this.labelText.resolution = this.pxScale().dz;
      this.labelText.text = text;
      this.labelBg.clear();
      this.labelText.position.set(-Math.round(this.labelText.width / 2), -2 - Math.round(this.labelText.height)); // 101차: 정수 자리에 (가운데 맞춤이 반 화소에 걸치면 번진다)
    }
    this.pxSnap(this.label, x, y);
    this.label.visible = true;
  }

  /** 플레이어 앞을 가리는 건물 띠·기둥은 반쯤 비친다 (사람이 지붕이나 기둥 위에 선 것처럼 보이지 않게) */
  private behindTower = false;
  private seeThrough(px: number, py: number, depth: number) {
    // 플레이어를 가리는 건물은 통째로 비친다 (띠 하나만 비치면 사람이 지붕 위에 서 있는 것처럼 보인다)
    const x0 = px - 12, x1 = px + 12, y0 = py - 48, y1 = py - 4;
    const hit = (s: Sprite, w: number, h: number, ax: number, ay: number) => {
      const sx = s.x - w * ax, sy = s.y - h * ay;
      return s.zIndex > depth && sx < x1 && sx + w > x0 && sy < y1 && sy + h > y0;
    };
    const now = new Set<Container>();
    for (const v of this.bViews.values()) {
      if (v.x > x1 || v.x + v.w < x0 || v.y > y1 || v.y + v.h < y0) continue;
      if (v.parts.some((s) => hit(s, s.width, s.height, 0, 0) && this.opaqueAt(v, px - v.x, py - 26 - v.y))) for (const s of [...v.parts, ...(v.mon ?? [])]) now.add(s);
    }
    // 내 둘레의 길을 가리는 앞쪽 건물도 비친다 (도심에서 길을 눌러 움직일 수 있게)
    const X0 = px - 130, X1 = px + 130, Y0 = py - 120, Y1 = py + 90;
    for (const v of this.bViews.values()) {
      if (v.x > X1 || v.x + v.w < X0 || v.y > Y1 || v.y + v.h < Y0) continue;
      if (!v.parts.some((s) => s.zIndex > depth + 1)) continue;
      if (v.b.cat === 'attraction') continue; // 53차: 놀이기구(바퀴 · 레일)는 길을 가리지 않는다 — 대관람차가 곁에만 가도 통째로 비치던 것
      // 건물 바닥 앞 모서리가 내 발보다 화면 아래쪽(가까운 쪽)이고, 지붕이 내 둘레를 덮을 때만
      if (v.parts.some((s) => s.zIndex > depth + 1 && s.x < X1 && s.x + s.width > X0 && s.y < Y1 && s.y + s.height > Y0 && this.opaqueAt(v, Math.min(Math.max(px, s.x + 2), s.x + s.width - 2) - v.x, py - 30 - v.y))) for (const s of [...v.parts, ...(v.mon ?? [])]) now.add(s);
    }
    for (const t of this.tall) if (t.z > depth && t.x0 < x1 && t.x1 > x0 && t.y0 < y1 && t.y1 > y0) now.add(t.o);
    const behind = false; // 52차: 탑은 섬 너머의 배경이라 그 뒤를 걸을 일이 없다 (탑 위를 걷는 것처럼 보이던 옅은 그림자 없앰)
    for (const s of this.faded) if (!now.has(s) && !s.destroyed) s.alpha = 1;
    for (const s of now) s.alpha = 0.28;
    this.faded = now;
    const ps = this.player.sprite;
    if (behind) { ps.zIndex = 1e6 - 20; ps.alpha = 0.62; ps.tint = 0xb8c8e8; this.behindTower = true; }
    else if (this.behindTower) { ps.alpha = 1; ps.tint = 0xffffff; this.behindTower = false; }
  }

  /** 건물 그림의 불투명 지도 (처음 필요할 때 한 번 만든다) */
  private alphaOf(v: BView) {
    if (!v.alpha && v.cv) {
      try {
        const id = v.cv.getContext('2d')!.getImageData(0, 0, v.w, v.h).data;
        const al = new Uint8Array(v.w * v.h);
        for (let k = 0; k < al.length; k++) al[k] = id[k * 4 + 3] > 24 ? 1 : 0;
        v.alpha = al;
      } catch { /* 읽을 수 없으면 상자 판정 그대로 */ }
      if (!v.bb) v.cv = undefined; // 89차: 광고판 빌딩은 전광판을 다시 칠해야 한다 (예전엔 한 번 눌리거나 비친 뒤 광고가 멈췄다)
    }
    return v.alpha;
  }
  /** 61차: 누른 자리에 건물 그림이 실제로 있는가 (손가락 굵기만큼 2픽셀 여유) */
  private solidAt(v: BView, x: number, y: number) {
    const a = this.alphaOf(v);
    if (!a) return true;
    const ix = Math.round(x), iy = Math.round(y);
    for (const [dx, dy] of [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2]]) {
      const xx = ix + dx, yy = iy + dy;
      if (xx < 0 || yy < 0 || xx >= v.w || yy >= v.h) continue;
      if (a[yy * v.w + xx]) return true;
    }
    return false;
  }
  /** 건물 그림에서 그 자리에 실제로 벽이 있는가 (투명한 여백이면 가리지 않는 것) */
  private opaqueAt(v: BView, x: number, y: number) {
    const a = this.alphaOf(v);
    if (!a) return true;
    const ix = Math.round(x), iy = Math.round(y);
    for (const [dx, dy] of [[0, 0], [0, -10], [0, 10], [-6, 0], [6, 0]]) {
      const xx = ix + dx, yy = iy + dy;
      if (xx < 0 || yy < 0 || xx >= v.w || yy >= v.h) continue;
      if (a[yy * v.w + xx]) return true;
    }
    return false;
  }

  private refreshNight(nf: number) {
    if (this.zone.interior) { this.overlay.clear(); return; } // 방 안은 늘 불이 켜져 있다
    if (this.zone.hell) {
      // 지옥: 늘 어둡고 붉다. 화로는 늘 탄다
      if (this.night !== 1) { this.night = 1; this.clearBuildings(); }
      const W = this.app.screen.width, H = this.app.screen.height, ht = hellTint(this.zone.hell.floor);
      this.overlay.clear().rect(0, 0, W, H).fill({ color: ht.color, alpha: ht.alpha });
      for (const g of this.glows) g.s.alpha = 1;
      return;
    }
    if (this.realm === 'heaven') nf = 0; // 천국은 늘 낮
    const isNight = nf > 0.5 ? 1 : 0;
    if (isNight !== this.night) { this.night = isNight; this.clearBuildings(); }
    const W = this.app.screen.width, H = this.app.screen.height;
    this.overlay.clear().rect(0, 0, W, H).fill({ color: 0x0b1030, alpha: 0.5 * nf });
    for (const g of this.glows) g.s.alpha = nf;
  }

  here() {
    return tileAt(this.zone, Math.floor(this.player.x), Math.floor(this.player.y));
  }

  get isDead() {
    return this.dead;
  }
}

function glowCanvas() {
  const c = document.createElement('canvas');
  c.width = c.height = 120;
  const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(60, 60, 4, 60, 60, 60);
  gr.addColorStop(0, 'rgba(255,214,140,0.75)');
  gr.addColorStop(1, 'rgba(255,214,140,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 120, 120);
  return c;
}

export { walkable };
