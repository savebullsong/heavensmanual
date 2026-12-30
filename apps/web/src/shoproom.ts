// 우주새 상점 안 — 거리와 같은 축척의 등각 방. 첫 장면이고, 미스 황을 눌러 말을 건다
import { Application, Assets, ColorMatrixFilter, Container, Graphics, Matrix, Sprite, Text, Texture } from 'pixi.js';
import { portraitUrl } from './portraits.ts';
import { viewBand, followIn, peek, peekK, fitZoom } from './safearea.ts';
import { parrotPixels, type Look } from './character.ts';
import { toCanvas } from './raster.ts';
import { iso } from './gfx.ts';
import { t } from './i18n.ts';
import { MISS_HWANG, HWANGHON, YELLOW_WING_LOOK, GOAT_LOOK, charSet, frameOf, applyFrame, BODY_K, artDensity, dirFromTile, turnedDir, auraFor, makeAuraSprite, type CharSet, type Dir, type Frame } from './sprites.ts';
import { RW, RD, COUNTER, ROOM_BOUNDS, PARROT_PERCH, CAGE, STRAW, NEST, drawCage, drawStraw, drawNest, drawRoomBackground, drawCounterPieces, nightFactor } from './shopgfx.ts';
import { bangkokClock } from './clock.ts';
import { wingTexture, foldWingTexture, foldSuccWingTexture, FOLD_ANCHOR, spadeTailTexture, SPADE_ANCHOR } from './heavengfx.ts';
import { shopKitReady, counterStrips, type ShopKit } from './shopkit.ts';

export { MISS_HWANG };
/** 156차(3) 떨어지기: 높이(px) · 떨어지는 시간 · 엎어져 있는 시간 (초) */
const DROP_H = 260, DROP_FALL = 0.55, DROP_LIE = 1.5;
/** 지옥의 우주새: 같은 얼굴, 검은 레이스 옷의 황혼 */

/** 관리자가 올린 도트 그림 (뭉개지지 않게 nearest) */
async function loadPixel(u: string): Promise<Texture | null> {
  try {
    const tx = await Assets.load({ src: u, loadParser: 'loadTextures' });
    tx.source.scaleMode = 'nearest';
    return tx;
  } catch { return null; }
}

// 170차: 방을 1.5배로 넓히며 자리를 모두 옮겼다 (섬 카운터 4.3~9.4 · 뒤 j 2.4~2.95)
const HWANG = { x: 6.8, y: 1.75 };
const TALK_TILE: [number, number] = [6, 3];
const GOAT_SPOT: [number, number] = [6.9, 10.6]; // 24차: 가게 안 염소가 서는 자리 (문 쪽 바닥 · 옷걸이와 보관 우리 사이)
/** 88차: 지옥 3층 유황새의 흡혈귀 — 카운터 끝 화분 곁 구석에 늘 쭈그려 앉아 바닥만 본다 (그 칸은 앵무새도 비켜 간다) */
const VAMP_SPOT: [number, number] = [13.55, 7.55]; // 140차 오른쪽 구석 · 170차: 총 거치대 옆
const VAMP_LOOK: Look = { sex: 'm', build: 1, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'vampire', cols: { 1: '#e6dcd6', 2: '#141216', 3: '#16141a', 4: '#18161c', 5: '#0e0c10', 9: '#7a1018', 10: '#efeae2', 12: '#9a1420', 15: '#0c0a0e' } };
let vampRoom = false;
const DOOR_TILE: [number, number] = [1, RD - 1]; // 남서쪽(앞 왼쪽) 벽의 문 안쪽 매트 — 바깥 우주새의 문과 같은 쪽
const START_FIRST: [number, number] = [6, 6];
const START_BACK: [number, number] = [2, RD - 2];
const SPEED = 2.3;
/** 유황새: 바닥에 선 큰 앵무새 (사람 키쯤), 베스크 자리와 말 거는 칸 */
const BIRD_START = { x: 6.5, y: 7.5 }; // 35차: 앵무새는 가운데에서
const CAGE_TILE: [number, number] = [12, 9]; // 35차: 보관 우리 왼쪽에 서는 칸 · 184차: 남쪽 모서리로 옮긴 우리의 뒷면 쪽문 앞 (방 안쪽)
/** 116차 볏짚 · 177차 둥지 곁에 서는 칸들 — 184차: 앞 선으로 옮긴 볏짚(둥지)의 뒤(위)쪽 · 막힌 칸은 건너뛴다 (둥지는 (10,10)까지 덮는다) */
const STRAW_TILES: [number, number][] = [[10, 10], [9, 10], [10, 9], [11, 9]];
const STRAW_TILE: [number, number] = STRAW_TILES[0];
let nestRoom = false; // 184차: 유황새 알 둥지 — 볏짚보다 넓어 (10,10) 칸까지 덮는다
let strawRoom = true; // 116차: 볏짚은 현실 우주새에만 (천국에는 없다) · 140차: 지옥 유황새에는 같은 자리에 알 둥지 — 둘 다 '누울 자리'
const BIRD_SPEED = 1.15;
/** 유황새의 앵무새: 사람 키로 자라 두 발로 걷는 유황앵무 (사람 NPC처럼 가게 안을 돌아다닌다) */
const BIRD_LOOK: Look = { sex: 'm', build: 1, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'cockatoo', cols: { 5: '#8a8078', 6: '#141010', 11: '#efede4', 12: '#efc63a', 15: '#2a2624' } };

function tex(c: HTMLCanvasElement): Texture {
  const t = Texture.from(c);
  t.source.scaleMode = 'nearest';
  return t;
}

/** 걸을 수 없는 칸: 카운터와 그 뒤, 창 아래 의자, 화분, 우산꽂이 */
/** 90차: 등을 올린 높이(px) · 유황새 TV 자리 [왼쪽 벽 j0, j1, 아래 높이 z0] */
const LAMP_UP = 40;
const TV_SPOT: [number, number, number] = [7.55, 9.05, 21]; // 170차: 왼쪽 벽 액자 자리
/** 170차: 매달린 등 넷 — 카운터 위 둘 · 무기 유리장 위 · 옷걸이 위 (구운 방의 빛과 같은 자리) */
const LAMPS: [number, number][] = [[5.3, 2.0], [8.5, 2.0], [12.1, 4.7], [4.6, 9.95]];
function blocked(i: number, j: number) {
  if (i < 0 || j < 0 || i >= RW || j >= RD) return true;
  // 170차: 넓힌 방 — 벽 앞 진열 · 카운터 뒤(주인 자리) · 바닥에 선 진열대 · 보관 우리 · 볏짚
  if (j === 0) return true; // 뒤 벽: 칼 걸이판 · 총 진열장 · 냉장고 (벽에 바짝 붙지 않는다)
  if (j <= 2 && i >= 3 && i <= 9) return true; // 섬 카운터와 그 뒤 (주인 자리)
  if (i <= 1 && j >= 1 && j <= 4) return true; // 왼쪽 벽 방어구 마네킹 둘 · 선인장 화분
  if (i === 0 && (j === 5 || j === 6)) return true; // 창 아래 긴 의자
  if (i === 0 && j === RD - 1) return true; // 문 옆 우산꽂이
  if (j === 2 && i >= 11) return true; // 과자 진열대
  if (j === 4 && i >= 10) return true; // 무기 유리장
  if (j === 6 && i >= 10) return true; // 탄약 상자 · 총 거치대
  if (i === 3 && j >= 4 && j <= 8) return true; // 옷걸이 둘 — 184차: 북동-남서로 돌려 양탄자 왼쪽 선에 나란히
  if (j >= 10 && i >= 11) return true; // 보관 우리 — 184차: 남쪽 모서리
  if (strawRoom && j === 11 && (i === 9 || i === 10)) return true; // 116차 볏짚 · 140차 알 둥지 — 184차: 보관 우리 왼쪽 앞 선
  if (nestRoom && j === 10 && i === 10) return true; // 184차: 둥지의 뒤 테
  if (vampRoom && i === 13 && j === 7) return true; // 88차 흡혈귀 자리
  return false;
}

/** 방 안 길찾기 (8방향, 모서리 끼어들기 없음) */
function roomPath(si: number, sj: number, ti: number, tj: number): [number, number][] | null {
  if (blocked(ti, tj)) return null;
  const key = (i: number, j: number) => j * RW + i;
  const prev = new Map<number, number>();
  const q: [number, number][] = [[si, sj]];
  prev.set(key(si, sj), -1);
  while (q.length) {
    const [i, j] = q.shift()!;
    if (i === ti && j === tj) break;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const ni = i + di, nj = j + dj;
      if (blocked(ni, nj) || prev.has(key(ni, nj))) continue;
      if (di && dj && (blocked(i + di, j) || blocked(i, j + dj))) continue;
      prev.set(key(ni, nj), key(i, j));
      q.push([ni, nj]);
    }
  }
  if (!prev.has(key(ti, tj))) return null;
  const path: [number, number][] = [];
  let k = key(ti, tj);
  while (k !== key(si, sj)) { path.unshift([k % RW, Math.floor(k / RW)]); k = prev.get(k)!; }
  return path;
}

export type ShopTarget = 'hwang' | 'parrot' | 'door' | 'goat' | 'cage' | 'vampire' | 'straw';

export interface ShopLabels {
  hwang: string;
  parrot: string;
  door: string;
  goat: string;
  cage: string;
  vampire: string;
  straw: string;
}

export class ShopRoom {
  /** 48차: 무게 — 상점 안에서도 무거우면 느리고 허리가 굽는다 */
  load = { speed: 1, crawl: false };
  setLoad(speed: number, crawl: boolean) { this.load = { speed, crawl }; }
  readonly root = new Container();
  private camera = new Container();
  private objects = new Container();
  private topLayer = new Container();
  private overlay = new Graphics();
  private bg = new Sprite();
  private glow: Sprite;
  private glows: Sprite[] = [];
  private player: Sprite;
  private cs: CharSet | null = null;
  private dressId = 0;
  private hwang: Sprite;
  /** 73차: 카운터 뒤를 오가는 주인 (미스 황 · 황혼 · 황색날개) — 손님이 다가오거나 대화 중이면 제자리로 */
  private kx = HWANG.x;
  private ky = HWANG.y;
  private kTo: [number, number] | null = null;
  private kWait = 5;
  private kDir: Dir = 'sw';
  private kAnim = 0;
  private keeperCS: CharSet | null = null;
  private keeperArt: { tx: Texture; sx: number; ax: number; ay: number } | null = null;
  private parrot: Sprite;
  private parrotTex: Texture[];
  /** 유황새의 앵무새: 사람만큼 커져 가게 안을 걸어 다닌다 */
  private bird = new Sprite();
  private birdShadow = new Graphics();
  private birdCS: CharSet | null = null;
  private bx = BIRD_START.x;
  private by = BIRD_START.y;
  private bdir: Dir = 'sw';
  private bpath: [number, number][] = [];
  private bwait = 1.5;
  private banim = 0;
  private hellOn = false;
  private px = START_FIRST[0] + 0.5;
  private py = START_FIRST[1] + 0.5;
  private path: [number, number][] = [];
  private dir: Dir = 'se';
  private anim = 0;
  private ghost = false;
  private ghostFilter = new ColorMatrixFilter();
  private aura = makeAuraSprite();
  private auraTex: Map<Dir, Frame[]> | null = null;
  private time = 0;
  private crestT = 0;
  private bgMinute = -1;
  private kit: ShopKit | null = null;
  private customParrot: [Texture, Texture] | null = null;
  private counterSprites: Sprite[] = [];
  /** 90차: 등불이 바닥에 번진 자리 (방을 고즈넉하게) · 등불 아래 떠도는 먼지 */
  private pools = new Container();
  private motes = new Graphics();
  private moteP: [number, number, number, number][] = [];
  /** 92차 유황새 입구 왼쪽 벽 액자 (90차에 TV로 바꿨다가 되돌림) */
  private tv = new Container();
  private tvCv: HTMLCanvasElement | null = null;
  private tvTex: Texture | null = null;
  private clock = new Graphics();
  private pending: ShopTarget | null = null;
  private label = new Container();
  private labelText = new Text({ text: '', style: { fontFamily: 'system-ui, sans-serif', fontSize: 13, fontWeight: '600', fill: '#fff6d8' } });
  private labelBg = new Graphics();
  private labelFor: ShopTarget | null = null;
  private labelT = 0;
  private insets = { right: 0, bottom: 0 };
  private locked = false;
  private tick = (tk: { deltaMS: number }) => { try { this.update(Math.min(0.05, tk.deltaMS / 1000)); } catch (e) { console.error('[shop]', e); } }; // 61차: 오류 하나로 화면이 멈추지 않게

  /** 대상(미스 황·앵무새·문)을 눌러 도착했을 때 */
  onArrive: (t: ShopTarget) => void = () => {};

  /** 20차: 앵무새를 눌렀다 (대화) */
  onParrot?: () => void;
  onGoat?: () => void;
  onVampire?: () => void;
  /** 183차 가게 안 조작: 살펴보기(돋보기를 든 다음 누른 것) · 곁에 데리고 온 권속을 눌렀다 */
  onInspect?: (t: ShopTarget | 'comp') => void;
  onComp?: () => void;
  private inspecting = false;
  get inspectOn() { return this.inspecting; }
  setInspect(on: boolean) { this.inspecting = on; document.body.style.cursor = on ? 'zoom-in' : ''; }
  /** 말을 걸 수 있는 것들 (대상 바꾸기 단추가 차례로 돈다) */
  talkables(): (ShopTarget | 'comp')[] { const r: (ShopTarget | 'comp')[] = ['hwang', 'parrot']; if (this.comp?.cs) r.push('comp'); return r; }
  /** 대상 바꾸기 · 키보드: 그것을 누른 것처럼 (이름표를 띄우고 걸어가 말을 건다) */
  tapTarget(t: ShopTarget | 'comp') {
    if (this.locked) return;
    if (t === 'comp') { this.onComp?.(); return; }
    this.showLabel(t, 2.2);
    if (t === 'parrot') { this.crestT = 0.8; this.onParrot?.(); if (this.hellOn) { this.bpath = []; this.bwait = 3; this.bdir = dirFromTile(this.px - this.bx, this.py - this.by, this.bdir); } return; }
    if (t === 'goat') { this.onGoat?.(); return; }
    if (t === 'vampire') { this.onVampire?.(); return; }
    this.goTo(t);
  }
  private cage = new Sprite();
  /** 116차 볏짚 더미 · 그 위에서 자는 중인가 (누워 자는 몸 · 떠오르는 Z) */
  private straw = new Sprite();
  /** 140차 유황새 알 둥지: 뒤쪽(그늘 · 뒤 테 · 깔개 · 알) · 앞 테 — 누운 몸이 그 사이에 든다 */
  private nestBack = new Sprite();
  private nestFront = new Sprite();
  private sleeping = false;
  private zzz: { g: Graphics; t: number }[] = [];
  private zT = 0;
  onWake?: () => void;
  get onStraw() { return this.sleeping; }
  /** 볏짚에 눕는다 (true) · 일어난다 (false) */
  setSleep(on: boolean) {
    this.sleeping = on;
    this.path = []; this.pending = null;
    if (on) { const cx = (STRAW.x0 + STRAW.x1) / 2, cy = (STRAW.y0 + STRAW.y1) / 2; if (this.hellOn) { this.px = NEST.x + 0.475; this.py = NEST.y - 0.065; } else { this.px = cx - 0.005; this.py = cy + 0.035; } this.dir = 'se'; } // 140차: 둥지에서는 몸이 둥지 한가운데에 오게 (발 자리를 오른쪽 아래로) · 170차: 볏짚 자리에서 잰다
    else { this.px = this.strawFrom[0] + 0.5; this.py = this.strawFrom[1] + 0.5; for (const z of this.zzz) z.g.destroy(); this.zzz = []; } // 177차: 올라온 쪽으로 내려선다
  }
  /** 177차: 둥지 · 볏짚에 오르는 칸 — 앞(아래)쪽과 뒤(위)쪽 가운데 가까운 쪽. 흡혈귀 곁(위쪽)에서 누르면 보관 우리 밑으로 빙 돌아가던 것 */
  private strawFrom: [number, number] = STRAW_TILE;
  private strawSide(si: number, sj: number): [number, number] {
    let best: [number, number] = STRAW_TILE, bl = Infinity;
    for (const t of STRAW_TILES) {
      if (blocked(t[0], t[1])) continue;
      const p = t[0] === si && t[1] === sj ? [] : roomPath(si, sj, t[0], t[1]);
      if (p && p.length < bl) { bl = p.length; best = t; }
    }
    this.strawFrom = best;
    return best;
  }
  private cageItems: HTMLCanvasElement[] = [];
  /** 24차: 가끔 가게 안에 들어와 있는 염소 (안에서는 얌전하다) */
  private goat: Sprite | null = null;
  setGoat(on: boolean) {
    if (!on) { this.goat?.destroy(); this.goat = null; return; }
    if (this.goat) return;
    const g = new Sprite(); // 56차: 밖의 염소와 같은 구운 3D 몸 (서 있는 모습)
    void charSet(GOAT_LOOK, null, []).then((cs) => { if (!g.destroyed) applyFrame(g, frameOf(cs, 'idle', 'sw', 0), BODY_K * 1.05); });
    const [x, y] = iso(GOAT_SPOT[0], GOAT_SPOT[1]);
    g.position.set(x, y); g.zIndex = GOAT_SPOT[0] + GOAT_SPOT[1];
    this.objects.addChild(g);
    this.goat = g;
  }
  /**
   * 174차 지옥 용병: 황혼의 가게 안에서도 곁을 따라다닌다 (거리에서 데리고 들어온 그대로 — 한두 걸음 뒤 · 길은 roomPath).
   * 싸우지 않는다 (가게 안은 싸움이 없다)
   */
  private comp: { s: Sprite; wing: Sprite | null; tail: Sprite | null; cs: CharSet | null; /** 177차 조는 몸 (든 것 없이) */ dz: CharSet | null; /** 179차 든 것 없는 몸 (졸고 눕는 그림이 없는 권속이 졸고 누울 때) */ bare: CharSet | null; x: number; y: number; dir: Dir; path: [number, number][]; anim: number; rep: number; key: string; dozing: boolean; /** 179차 내가 잘 때: 지키기 · 졸기 · 눕기 */ mode?: 'guard' | 'doze' | 'lie'; modeT: number; lie: number; lookT: number; /** 184차 기적으로 일어서는 중 (0 → 1) */ fade?: number } | null = null;
  setCompanion(spec: { look: Look; weapon: string | null; armor: string[]; wing?: 'angel' | 'succ'; wc?: [number, number, number, number] } | null) {
    const key = spec ? JSON.stringify(spec) : '';
    if (this.comp && this.comp.key === key) return;
    if (this.comp) { this.comp.s.destroy(); this.comp.wing?.destroy(); this.comp.tail?.destroy(); this.comp = null; }
    if (!spec) return;
    const s = new Sprite(); s.visible = false;
    this.objects.addChild(s);
    let wing: Sprite | null = null, tail: Sprite | null = null;
    // 177차: 권속의 날개는 계약에 묶여 접힌 작은 날개 (거리와 같다)
    if (spec.wing === 'angel') { wing = new Sprite(foldWingTexture(spec.wc?.[0] ?? 0xfbf8f2)); wing.anchor.set(FOLD_ANCHOR[0], FOLD_ANCHOR[1]); }
    else if (spec.wing === 'succ' && spec.wc) { wing = new Sprite(foldSuccWingTexture(spec.wc[0], spec.wc[1])); wing.anchor.set(FOLD_ANCHOR[0], FOLD_ANCHOR[1]); tail = new Sprite(spadeTailTexture(spec.wc[2], spec.wc[3])); tail.anchor.set(SPADE_ANCHOR[0], SPADE_ANCHOR[1]); }
    for (const x of [wing, tail]) if (x) { x.visible = false; this.objects.addChild(x); }
    const c = { s, wing, tail, cs: null as CharSet | null, dz: null as CharSet | null, bare: null as CharSet | null, x: this.px - 1, y: this.py + 0.6, dir: this.dir, path: [] as [number, number][], anim: 0, rep: 0, key, dozing: false, modeT: 0, lie: 0, lookT: 2 };
    this.comp = c;
    this.placeComp();
    void charSet(spec.look, spec.weapon, spec.armor, true).then((cs) => { if (this.comp === c && !s.destroyed) c.cs = cs; });
    void charSet(spec.look, null, [], true).then((cs) => { if (this.comp !== c || s.destroyed) return; c.bare = cs; if (cs.counts.doze) c.dz = cs; }); // 177차 내가 잘 때 곁에서 존다 · 179차 졸고 누울 땐 칼을 내려놓는다
  }
  /** 184차 부활의 기적: 가게 안에서 쓰면 권속이 내 곁에서 빛 속에 선 채로 서서히 (거리의 일어섬과 같은 금빛) */
  private riseFx: { s: Sprite; t: number; x: number; y: number }[] = [];
  compRise() {
    const c = this.comp; if (!c) return;
    c.fade = 0;
    const [x, y] = iso(c.x, c.y);
    for (const k of [0, 1]) {
      const g = new Sprite(this.glow.texture); g.anchor.set(0.5); g.blendMode = 'add'; g.eventMode = 'none'; g.tint = k ? 0xffe9a8 : 0xfff6dc;
      g.position.set(x, y - (k ? 6 : 22)); g.alpha = 0; this.topLayer.addChild(g);
      this.riseFx.push({ s: g, t: k ? -0.12 : 0, x, y });
    }
  }
  private updateRise(dt: number) {
    const c = this.comp;
    if (c && c.fade !== undefined && c.fade < 1) { c.fade = Math.min(1, c.fade + dt * 1.4); c.s.alpha = c.fade; if (c.wing) c.wing.alpha = c.fade; if (c.tail) c.tail.alpha = c.fade; }
    this.riseFx = this.riseFx.filter((f) => {
      f.t += dt;
      const u = f.t / 1.5;
      if (u >= 1) { f.s.destroy(); return false; }
      if (u < 0) return true;
      f.s.alpha = Math.sin(u * Math.PI) * 0.9;
      f.s.scale.set(0.5 + u * 0.9, (0.5 + u * 0.9) * (f.s.y < f.y - 10 ? 1.4 : 0.45));
      return true;
    });
  }
  /** 내 곁의 빈 칸 하나에 세운다 (들어올 때 · 처음 데려올 때) */
  private placeComp() {
    const c = this.comp; if (!c) return;
    const pi = Math.floor(this.px), pj = Math.floor(this.py);
    for (const [a, b] of [[-1, 1], [1, 1], [-1, 0], [0, 1], [1, 0], [0, -1], [-1, -1], [1, -1]]) if (!blocked(pi + a, pj + b)) { c.x = pi + a + 0.5; c.y = pj + b + 0.5; c.path = []; c.dir = this.dir; return; }
    c.x = this.px; c.y = this.py;
  }
  /** 177차: 내가 둥지 · 볏짚에 누우면 권속이 곁의 빈 칸에 와서 쭈그려 존다 (사라지던 것) */
  private compDozeTile(): [number, number] | null {
    const pi = Math.floor(this.px), pj = Math.floor(this.py);
    for (const [i, j] of [[11, 9], [9, 10], [10, 9], [10, 10], [8, 11], [8, 10]] as [number, number][]) if (!blocked(i, j) && !(i === pi && j === pj)) return [i, j];
    return null;
  }
  private updateComp(dt: number, moving: boolean) {
    const c = this.comp; if (!c) return;
    if (this.sleeping && this.compSleep(c, dt)) return;
    c.dozing = false; c.mode = undefined;
    if (c.s.rotation) c.s.rotation = 0;
    const d = Math.hypot(this.px - c.x, this.py - c.y);
    if ((c.rep -= dt) <= 0 && d > 1.7) { // 반걸음마다 내 곁의 빈 칸(가장 가까운 것)으로 길을 다시 잡는다
      c.rep = 0.5;
      const pi = Math.floor(this.px), pj = Math.floor(this.py), si = Math.floor(c.x), sj = Math.floor(c.y);
      let best: [number, number][] | null = null;
      for (const [a, b] of [[-1, 1], [1, 1], [-1, 0], [0, 1], [1, 0], [0, -1], [-1, -1], [1, -1]]) {
        const ti = pi + a, tj = pj + b;
        if (blocked(ti, tj)) continue;
        const p = ti === si && tj === sj ? [] : roomPath(si, sj, ti, tj);
        if (p && (!best || p.length < best.length)) best = p;
      }
      if (best) c.path = best;
    }
    if (d > 6) this.placeComp(); // 너무 떨어졌으면 (잠에서 깨어나 · 다시 태어나 떨어질 때) 곁으로
    let walk = false;
    if (c.path.length && d > 1.15) {
      const [ti, tj] = c.path[0], tx = ti + 0.5, ty = tj + 0.5, dx = tx - c.x, dy = ty - c.y, dd = Math.hypot(dx, dy);
      if (Math.floor(this.px) === ti && Math.floor(this.py) === tj) c.path = []; // 내 칸으로는 들어가지 않는다
      else {
        c.dir = dirFromTile(dx, dy, c.dir);
        const step = SPEED * 1.02 * dt;
        if (dd <= step) { c.x = tx; c.y = ty; c.path.shift(); } else { c.x += (dx / dd) * step; c.y += (dy / dd) * step; }
        walk = true;
      }
    } else if (!moving && d < 2.2) c.dir = this.dir; // 서면 나와 같은 쪽을 본다
    c.anim = walk ? c.anim + dt * SPEED * 8.5 : 0;
    c.s.visible = !!c.cs;
    if (c.cs) applyFrame(c.s, frameOf(c.cs, walk ? 'walk' : 'idle', c.dir, walk ? Math.floor(c.anim) % (c.cs.counts.walk ?? 8) : 0), BODY_K);
    const [x, y] = iso(c.x, c.y);
    c.s.position.set(Math.round(x), Math.round(y));
    c.s.zIndex = c.x + c.y + 0.009;
    const back = c.dir === 'ne' || c.dir === 'nw' || c.dir === 'n';
    this.compWing(c, x, y, back, walk, false);
    if (c.tail) {
      const flip = c.dir === 'se' || c.dir === 'e' || c.dir === 'ne' ? -1 : 1;
      c.tail.visible = c.s.visible;
      c.tail.position.set(Math.round(x) + flip * 5 * BODY_K, Math.round(y) - 25 * BODY_K);
      c.tail.scale.set(0.5 * BODY_K * flip, 0.5 * BODY_K);
      c.tail.rotation = Math.sin(this.time * 2.1) * 0.22 * flip;
      c.tail.zIndex = c.x + c.y + 0.009 + (back ? 0.004 : -0.004);
    }
  }
  /** 177차 접힌 날개 (거리와 같은 자리 · 크기) — 졸 때는 어깨가 낮다 */
  private compWing(c: NonNullable<ShopRoom['comp']>, x: number, y: number, back: boolean, walk: boolean, seat: boolean) {
    if (!c.wing) return;
    const side = c.dir === 'e' || c.dir === 'w', bob = walk ? Math.sin(this.time * 9) * 0.6 : Math.sin(this.time * 2) * 0.3;
    c.wing.visible = c.s.visible; c.wing.rotation = 0;
    c.wing.scale.set(0.5 * BODY_K * (seat ? 0.92 : 1) * (side ? 0.62 : 1), 0.5 * BODY_K * (seat ? 0.92 : 1));
    c.wing.position.set(Math.round(x), Math.round(y) - (seat ? 13 : 27) * BODY_K + bob);
    c.wing.zIndex = c.x + c.y + 0.009 + (back ? 0.002 : -0.002);
  }
  /** 177차: 내가 자는 동안 — 곁의 빈 칸으로 걸어가 둥지를 보며 쭈그려 존다 (꾸벅). 조는 그림이 없으면 선 채로 곁에 */
  private compSleep(c: NonNullable<ShopRoom['comp']>, dt: number): boolean {
    const to = this.compDozeTile();
    if (!to) return false;
    const tx = to[0] + 0.5, ty = to[1] + 0.5, d = Math.hypot(tx - c.x, ty - c.y);
    let walk = false;
    if (d > 0.08) {
      if ((c.rep -= dt) <= 0 || !c.path.length) { c.rep = 0.6; const p = roomPath(Math.floor(c.x), Math.floor(c.y), to[0], to[1]); c.path = p ?? []; if (!p) { c.x = tx; c.y = ty; } }
      if (c.path.length) {
        const [pi, pj] = c.path[0], px = pi + 0.5, py = pj + 0.5, dx = px - c.x, dy = py - c.y, dd = Math.hypot(dx, dy);
        c.dir = dirFromTile(dx, dy, c.dir);
        const step = SPEED * dt;
        if (dd <= step) { c.x = px; c.y = py; c.path.shift(); } else { c.x += (dx / dd) * step; c.y += (dy / dd) * step; }
        walk = true;
      } else { c.x = tx; c.y = ty; }
    }
    // 179차: 내가 자는 동안 권속은 기본으로 깨어서 지킨다 — 가끔 서서 꾸벅 졸고, 가끔은 뻔뻔하게 드러누워 잔다 (40~80초마다 다시 정한다)
    if (!walk && (!c.mode || (c.modeT -= dt) <= 0)) { const r = Math.random(); c.mode = r < 0.55 ? 'guard' : r < 0.85 ? 'doze' : 'lie'; c.modeT = 40 + Math.random() * 40; c.lie = c.mode === 'lie' ? (Math.random() < 0.5 ? -1 : 1) * Math.PI / 2 : 0; }
    const mode = walk ? null : c.mode;
    const doze = mode === 'doze' && !!c.dz;
    const sd = mode === 'doze' && !doze && !!c.bare?.counts.sdoze, sl = mode === 'lie' && !!c.bare?.counts.sleep; // 181차: 선 채로 꾸벅 · 웅크려 누운 그림 (있으면 몸을 기울이거나 눕히지 않는다)
    if (mode === 'guard') { if ((c.lookT -= dt) <= 0) { c.lookT = 3 + Math.random() * 4; c.dir = (['s', 'sw', 'w', 'nw', 'n', 'ne', 'e', 'se'] as Dir[])[Math.floor(Math.random() * 8)]; } }
    else if (!walk) c.dir = dirFromTile(this.px - c.x, this.py - c.y, c.dir); // 둥지 쪽을 보고
    c.dozing = mode === 'doze' || mode === 'lie';
    c.anim = walk ? c.anim + dt * SPEED * 8.5 : 0;
    c.s.visible = !!c.cs;
    const nod = (this.time % 5.4) < 3.8 ? 1 : 0;
    if (doze) applyFrame(c.s, frameOf(c.dz!, 'doze', c.dir, Math.min((c.dz!.counts.doze ?? 1) - 1, nod)), BODY_K);
    else if (sd) applyFrame(c.s, frameOf(c.bare!, 'sdoze', c.dir, Math.min((c.bare!.counts.sdoze ?? 1) - 1, nod)), BODY_K);
    else if (sl) applyFrame(c.s, frameOf(c.bare!, 'sleep', c.dir, Math.min((c.bare!.counts.sleep ?? 1) - 1, (this.time % 3.6) < 1.8 ? 0 : 1)), BODY_K);
    else if (c.cs) applyFrame(c.s, frameOf((mode === 'doze' || mode === 'lie') && c.bare ? c.bare : c.cs, walk ? 'walk' : 'idle', c.dir, walk ? Math.floor(c.anim) % (c.cs.counts.walk ?? 8) : 0), BODY_K);
    c.s.rotation = sl || sd ? 0 : mode === 'lie' ? c.lie : mode === 'doze' && !doze ? (nod ? 0.085 : 0.015) * (/w/.test(c.dir) ? -1 : 1) : 0; // 쭈그려 앉는 그림이 없는 몸 — 선 채로 꾸벅 · 누우면 몸을 눕힌다
    const [x, y] = iso(c.x, c.y);
    const rl = mode === 'lie' && !sl; // 그림 없이 눕힌 몸만 옮긴다
    c.s.position.set(Math.round(x) + (rl ? -Math.sign(c.lie) * 21 * BODY_K : 0), Math.round(y) - (rl ? 13 * BODY_K : sl ? 8 * BODY_K : 0)); // 눕는 칸이 방 모서리라 몸을 반 칸 안쪽(둥지 곁)으로 — 바닥 밖으로 삐져나가던 것
    c.s.zIndex = c.x + c.y + 0.009;
    const back = c.dir === 'ne' || c.dir === 'nw' || c.dir === 'n';
    this.compWing(c, x, y, back, walk, doze);
    if (c.wing) { c.wing.rotation = c.s.rotation * 0.6; if (mode === 'lie') c.wing.visible = false; } // 누우면 날개는 등 밑에
    if (c.tail) {
      const flip = c.dir === 'se' || c.dir === 'e' || c.dir === 'ne' ? -1 : 1;
      c.tail.visible = c.s.visible && mode !== 'lie';
      c.tail.position.set(Math.round(x) + flip * 5 * BODY_K, Math.round(y) - (doze ? 11 : 25) * BODY_K);
      c.tail.scale.set(0.5 * BODY_K * flip, 0.5 * BODY_K);
      c.tail.rotation = Math.sin(this.time * (doze ? 0.9 : 2.1)) * 0.22 * flip;
      c.tail.zIndex = c.x + c.y + 0.009 + (back ? 0.004 : -0.004);
    }
    return true;
  }
  private vamp: Sprite | null = null;
  setVampire(on: boolean) {
    vampRoom = on;
    if (!on) { this.vamp?.destroy(); this.vamp = null; return; }
    if (this.vamp) return;
    const v = new Sprite();
    void charSet(VAMP_LOOK, null, [], true).then((cs) => { if (!v.destroyed) applyFrame(v, frameOf(cs, cs.counts.gest ? 'gest' : 'sit', 'sw', 0), BODY_K); });
    const [x, y] = iso(VAMP_SPOT[0], VAMP_SPOT[1]);
    v.position.set(Math.round(x), Math.round(y)); v.zIndex = VAMP_SPOT[0] + VAMP_SPOT[1];
    this.objects.addChild(v);
    this.vamp = v;
  }
  constructor(private app: Application, look: Look, ghost: boolean, private labels: ShopLabels) {
    this.objects.sortableChildren = true;
    this.bg.zIndex = -1;
    this.camera.addChild(this.bg, this.pools, this.tv, this.objects, this.topLayer); // 90차: 바닥에 번지는 등불 · 유황새 벽걸이 TV
    this.root.addChild(this.camera, this.overlay);
    this.overlay.eventMode = 'none';
    this.refreshBackground();
    for (const piece of drawCounterPieces()) {
      const s = new Sprite(tex(piece.canvas));
      s.position.set(piece.x, piece.y);
      s.zIndex = piece.i + 0.5 + (COUNTER.y0 + COUNTER.y1) / 2;
      this.objects.addChild(s);
      this.counterSprites.push(s);
    }
    // 미스 황
    this.hwang = new Sprite();
    // 관리자가 손본 도트 그림이 있으면 그것을, 없으면 구운 그림을 쓴다
    // 관리자 그림은 구운 그림과 크기가 같으니 발 기준점도 그대로 쓴다
    this.dressKeeper('real');
    const [hx, hy] = iso(HWANG.x, HWANG.y);
    this.hwang.position.set(hx, hy);
    this.hwang.zIndex = HWANG.x + HWANG.y;
    this.objects.addChild(this.hwang);
    // 48차: 천국에서는 황색날개가 카운터 뒤에 — 금빛 날개를 등에 단다
    this.kWings = new Sprite(wingTexture(0xf2c42a, 0xfbf8f0)); // 201차: 안쪽 노랑 · 가장자리 흰빛
    this.kWings.anchor.set(0.5, 0.62); this.kWings.scale.set(0.5 * BODY_K); this.kWings.position.set(hx, hy - 27 * BODY_K); this.kWings.zIndex = HWANG.x + HWANG.y - 0.002; this.kWings.visible = false;
    this.objects.addChild(this.kWings);
    // 카운터 끝 횃대 위의 앵무새
    this.parrotTex = [tex(toCanvas(parrotPixels(false), 16, 18)), tex(toCanvas(parrotPixels(true), 16, 18))];
    this.parrot = new Sprite(this.parrotTex[0]);
    this.parrot.anchor.set(0.5, 16 / 18);
    const [ax, ay] = iso(PARROT_PERCH.x, PARROT_PERCH.y);
    this.parrot.position.set(ax + 1, ay - PARROT_PERCH.z);
    this.parrot.zIndex = PARROT_PERCH.x + PARROT_PERCH.y + 1;
    this.objects.addChild(this.parrot);
    // 29차: 데스크 앞 보관 우리 (맡긴 물건이 몇 개 보인다)
    this.cage.zIndex = (CAGE.x0 + CAGE.x1 + CAGE.y0 + CAGE.y1) / 2 - 0.3; // 35차: 우리 한가운데 (앞에 선 사람은 앞으로, 뒤의 사람은 뒤로) · 170차: 자리에서 잰다
    this.objects.addChild(this.cage);
    { const d = drawStraw(); this.straw.texture = tex(d.canvas); this.straw.position.set(d.x, d.y); this.straw.zIndex = STRAW.x1 + STRAW.y0 + 0.4; /* 184차: 뒤쪽 오른 끝으로 잰다 (긴 볏짚 뒤에 선 사람이 앞에 그려지던 것) */ this.objects.addChild(this.straw); } // 116차
    { const d = drawNest(); this.nestBack.texture = tex(d.back); this.nestFront.texture = tex(d.front); this.nestBack.position.set(d.x, d.y); this.nestFront.position.set(d.x, d.y); const sc = NEST.x + NEST.y; /* 184차: 둥지 한가운데 */ this.nestBack.zIndex = sc - 0.14; /* 140차 후속: 누운 몸보다 뒤 · 170차: 볏짚 자리에서 잰다 */ this.nestFront.zIndex = sc + 0.56; this.nestBack.visible = this.nestFront.visible = false; this.objects.addChild(this.nestBack, this.nestFront); } // 140차: 누운 몸(8.1 + 3.45)과 그 앞에 선 몸(7.5 + 4.5) 사이
    this.redrawCage();
    // 유황새: 같은 앵무새가 사람 키만큼 자라 두 발로 가게 안을 걷는다
    this.birdShadow.ellipse(0, 0, 11, 4.5).fill({ color: 0x000000, alpha: 0.3 });
    this.bird.visible = this.birdShadow.visible = false;
    this.objects.addChild(this.birdShadow, this.bird);
    // (대부업자 베스크는 3층 피의 시장의 자기 대부소로 옮겼다)
    // 184차: 매달린 등은 걷었다 — 천장이 열려 있으니 보이지 않는 천장의 등에서 빛만 내려온다 (바닥의 빛 웅덩이 · 위에서 내려오는 엷은 빛줄기 · 떠도는 먼지)
    this.glow = new Sprite(tex(glowCanvas()));
    const beamTex = tex(beamCanvas());
    for (const [gx2, gy2] of LAMPS) {
      const [lx, ly] = iso(gx2, gy2);
      const glow = new Sprite(beamTex);
      glow.anchor.set(0.5, 1);
      glow.position.set(lx, ly + 10);
      // 90차: 등 아래 바닥에 번지는 따뜻한 빛 웅덩이
      const pool = new Sprite(this.glow.texture); pool.anchor.set(0.5); pool.position.set(lx, ly + 6); pool.scale.set(0.95, 0.42); pool.blendMode = 'add'; pool.alpha = 0.5; pool.eventMode = 'none'; this.pools.addChild(pool);
      for (let q = 0; q < 7; q++) this.moteP.push([lx + (Math.random() - 0.5) * 60, ly - 40 - LAMP_UP + Math.random() * 70, Math.random() * 6.28, 0.3 + Math.random() * 0.5]);
      glow.blendMode = 'add';
      glow.eventMode = 'none';
      this.topLayer.addChild(glow);
      this.glows.push(glow);
    }
    this.topLayer.addChild(this.motes);
    // 플레이어
    this.player = new Sprite();
    this.player.visible = false;
    this.objects.addChild(this.aura);
    this.objects.addChild(this.player);
    this.setLook(look);
    this.ghostFilter.desaturate();
    this.setGhost(ghost);
    // 이름표
    this.labelText.anchor.set(0.5, 1);
    this.label.addChild(this.labelBg, this.labelText);
    this.label.visible = false;
    this.label.eventMode = 'none';
    this.topLayer.addChild(this.label);
    // 입력
    this.root.eventMode = 'static';
    this.root.hitArea = this.app.screen;
    this.root.on('pointertap', (e) => this.onTap(e.global.x, e.global.y));
    this.root.on('pointermove', (e) => { if (e.pointerType === 'mouse') this.onHover(e.global.x, e.global.y); });
    this.update(0);
    shopKitReady.then((k) => { if (k) this.useKit(k); });
    // 앵무새: 볏 내림·세움 두 칸 (하나만 있으면 둘 다 그것으로)
    Promise.all([portraitUrl('sprite-parrot'), portraitUrl('sprite-parrot-up')]).then(async ([a, b]) => {
      const [t0, t1] = await Promise.all([a ? loadPixel(a) : null, b ? loadPixel(b) : null]);
      if (t0 || t1) this.customParrot = [t0 ?? t1!, t1 ?? t0!];
    });
  }

  /** 미리 구운 방으로 바꾼다 (실패하면 그린 방을 그대로 쓴다) */
  private useKit(k: ShopKit) {
    this.kit = k;
    for (const s of this.counterSprites) s.destroy({ texture: true, textureSource: true });
    this.counterSprites = [];
    const gyc = (COUNTER.y0 + COUNTER.y1) / 2;
    for (const st of counterStrips(k.counter)) {
      const s = new Sprite(st.tex);
      s.position.set(st.x, st.y);
      s.zIndex = Math.floor(st.sx / 32 + gyc) + 0.5 + gyc;
      this.objects.addChild(s);
      this.counterSprites.push(s);
    }
    // 170차: 바닥에 홀로 선 진열대 (과자 · 무기 유리장 · 탄약과 총 거치대 · 옷걸이 둘) — 카운터처럼 32px 띠로 잘라 사람과 앞뒤를 맞춘다
    for (const pr of k.props) {
      for (const st of counterStrips(pr.piece)) {
        const s = new Sprite(st.tex);
        s.position.set(st.x, st.y);
        s.zIndex = pr.gx === undefined ? Math.floor(st.sx / 32 + pr.gy) + 0.5 + pr.gy : Math.floor(pr.gx - st.sx / 32) + 0.5 + pr.gx; // 184차: j를 따라 놓인 옷걸이는 띠마다 그 줄(j)로 잰다
        this.objects.addChild(s);
        this.counterSprites.push(s);
      }
    }
    this.parrot.anchor.set(0, 0);
    // 184차: 매달린 등(구운 등 · 줄)은 걷었다
    this.topLayer.addChildAt(this.clock, 0);
    this.refreshBackground();
  }

  private refreshBackground() {
    if (this.kit) {
      const { h, m } = bangkokClock();
      const p = nightFactor(h, m) > 0.5 ? this.kit.night : this.kit.day;
      this.bg.texture = p.tex;
      this.bg.position.set(p.x, p.y);
      this.bgMinute = m;
      this.drawClock(h, m);
      return;
    }
    const d = drawRoomBackground();
    const old = this.bg.texture;
    this.bg.texture = tex(d.canvas);
    this.bg.position.set(d.x, d.y);
    if (old && old !== Texture.EMPTY) old.destroy(true);
    this.bgMinute = bangkokClock().m;
  }

  /** 왼쪽 벽 시계 바늘 (방콕 시각) */
  private drawClock(h: number, m: number) {
    const [cx, cy] = iso(0.08, 4.65); // 170차: 왼쪽 벽 시계 (마네킹과 창 사이)
    const x0 = cx, y0 = cy - 68;
    const up = [0, -1], right = [0.894, -0.447];
    const hand = (a: number, len: number, col: number) => {
      const vx = (up[0] * Math.cos(a) + right[0] * Math.sin(a)) * len, vy = (up[1] * Math.cos(a) + right[1] * Math.sin(a)) * len;
      this.clock.moveTo(x0, y0).lineTo(x0 + vx, y0 + vy).stroke({ color: col, width: 1 });
    };
    this.clock.clear();
    hand((((h % 12) + m / 60) / 12) * Math.PI * 2, 2.2, 0x1a120c);
    hand((m / 60) * Math.PI * 2, 3.2, 0x2a1a10);
  }

  /** 카운터 뒤의 사람: 현실은 미스 황(관리자가 손본 도트가 있으면 그것), 지옥은 검은 레이스의 황혼 */
  private keeperId = 0;
  private keeperKind: 'real' | 'hell' | 'heaven' | null = null;
  private kWings!: Sprite;
  private dressKeeper(kind: 'real' | 'hell' | 'heaven') {
    if (this.keeperKind === kind) return;
    this.keeperKind = kind;
    const id = ++this.keeperId;
    if (this.kWings) this.kWings.visible = kind === 'heaven';
    const look = kind === 'hell' ? HWANGHON : kind === 'heaven' ? YELLOW_WING_LOOK : MISS_HWANG;
    Promise.all([charSet(look, null, [], true), kind === 'heaven' ? Promise.resolve(null) : portraitUrl(kind === 'hell' ? 'sprite-hwanghon' : 'sprite-miss-hwang')]).then(async ([cs, u]) => {
      if (id !== this.keeperId) return;
      this.keeperCS = cs; this.keeperArt = null;
      const f = frameOf(cs, 'idle', 'sw', 0);
      applyFrame(this.hwang, f, BODY_K);
      if (!u || !f) return;
      const tx = await loadPixel(u);
      if (!tx || id !== this.keeperId) return;
      // 같은 크기 또는 2배·3배(더 섬세한 그림)면 그 배율 그대로, 맞는 배수가 없으면 게임 속 키에 맞춰 줄인다 — 거인이 되지 않게 (발 기준점은 아래 가운데)
      const lw = Math.round(f.w * f.k), lh = Math.round(f.h * f.k); // 게임 속 크기
      const k = artDensity(tx, lw, lh);
      // 32차: 도트 3배 시험 중에는 관리자가 3배로 그려 올린 그림만 쓴다 (1·2배 그림이면 3배로 구운 그림)
      if (cs.px === 3 && k !== 3) return;
      this.hwang.texture = tx;
      if (k) { this.hwang.scale.set(BODY_K / k); this.hwang.anchor.set(f.ax, f.ay); }
      else { this.hwang.scale.set((lh / tx.height) * BODY_K); this.hwang.anchor.set(0.5, 1); }
      this.keeperArt = { tx, sx: this.hwang.scale.x, ax: this.hwang.anchor.x, ay: this.hwang.anchor.y }; // 73차: 서서 이쪽을 볼 때만 손본 그림, 걸을 때는 구운 걸음 그림
    });
  }

  /** 29차: 보관 우리 안에 보일 맡긴 물건 그림 (현실 · 지옥 따로) */
  setCage(items: HTMLCanvasElement[]) {
    this.cageItems = items;
    this.redrawCage();
  }
  private redrawCage() {
    const d = drawCage(this.cageItems, this.hellOn);
    const old = this.cage.texture;
    this.cage.texture = tex(d.canvas);
    if (old && old !== Texture.EMPTY) old.destroy(true);
    this.cage.position.set(d.x, d.y);
  }
  /** 116차: 자는 머리 위로 떠오르는 Z */
  private updateZzz(dt: number) {
    this.zT -= dt;
    const [hx, hy] = iso(this.px + 0.35, this.py - 0.2);
    if (this.zT <= 0 && this.zzz.length < 3) {
      this.zT = 1.3 + Math.random() * 0.8;
      const z = 2.6 + Math.random() * 1.2, g = new Graphics().moveTo(-z, -z).lineTo(z, -z).lineTo(-z, z).lineTo(z, z).stroke({ color: 0xf4eedc, width: 1.3, alpha: 0.9 });
      g.zIndex = 40; this.objects.addChild(g); this.zzz.push({ g, t: 0 });
    }
    for (const q of this.zzz.slice()) {
      q.t += dt; const k = q.t / 2.6;
      q.g.position.set(hx + 8 + q.t * 5 + Math.sin(q.t * 2.2) * 2, hy - 18 - q.t * 11);
      q.g.scale.set(0.8 + k * 0.7); q.g.alpha = Math.max(0, 1 - k);
      if (k >= 1) { q.g.destroy(); this.zzz.splice(this.zzz.indexOf(q), 1); }
    }
  }
  /** 세계마다 같은 가게, 다른 빛: 귀신에게는 잿빛, 지옥에서는 황혼의 붉은 가게 */
  setRealm(r: 'real' | 'ghost' | 'hell' | 'heaven') {
    this.dressKeeper(r === 'hell' ? 'hell' : r === 'heaven' ? 'heaven' : 'real');
    const wasHell = this.hellOn;
    this.hellOn = r === 'hell';
    strawRoom = r === 'real' || r === 'hell'; nestRoom = r === 'hell'; // 116차: 볏짚은 현실 우주새 · 140차: 지옥 유황새는 알 둥지
    this.straw.visible = r === 'real';
    this.nestBack.visible = this.nestFront.visible = r === 'hell';
    if (!strawRoom && this.sleeping) { this.setSleep(false); this.onWake?.(); }
    if (wasHell !== this.hellOn) this.redrawCage();
    this.parrot.visible = r === 'real' || r === 'ghost'; // 127차: 천국(황색날개의 가게)에는 앵무새가 없다 · 지옥은 사람 키 유황앵무
    this.tv.visible = this.hellOn;
    if (this.hellOn) this.buildTv();
    this.bird.visible = this.birdShadow.visible = this.hellOn;
    if (this.hellOn && !this.birdCS) charSet(BIRD_LOOK).then((cs) => { this.birdCS = cs; });
    if (r === 'real') { this.camera.filters = []; this.setGhost(false); return; }
    const cm = new ColorMatrixFilter();
    if (r === 'ghost') cm.desaturate();
    else if (r === 'heaven') cm.matrix = [0.78, 0.1, 0.06, 0, 0.2, 0.06, 0.8, 0.06, 0, 0.2, 0.04, 0.08, 0.74, 0, 0.2, 0, 0, 0, 1, 0]; // 48차: 황색날개의 가게 — 같은 방이 크림빛으로 환하다
    else cm.matrix = [0.95, 0.25, 0.05, 0, 0.04, 0.1, 0.42, 0.04, 0, 0, 0.06, 0.12, 0.3, 0, 0.01, 0, 0, 0, 1, 0];
    this.camera.filters = [cm];
    this.setGhost(r === 'ghost');
  }

  /** 92차 유황새: 입구 왼쪽 벽은 다시 액자 — TV는 글씨가 안 보일 만큼 작았다. 그림 속엔 여자 둘이 희미하게 (빛바랜 초상) */
  private buildTv() {
    if (this.tvCv) return;
    const W = 192, H = 114;
    this.tvCv = document.createElement('canvas'); this.tvCv.width = W; this.tvCv.height = H;
    const g = this.tvCv.getContext('2d')!;
    // 액자 틀: 짙은 나무 · 금빛 안쪽 선 · 모서리 장식
    g.fillStyle = '#24140c'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#4a2c18'; g.fillRect(3, 3, W - 6, H - 6);
    g.fillStyle = '#2a170c'; g.fillRect(8, 8, W - 16, H - 16);
    g.fillStyle = '#9a7434'; g.fillRect(10, 10, W - 20, 1); g.fillRect(10, H - 11, W - 20, 1); g.fillRect(10, 10, 1, H - 20); g.fillRect(W - 11, 10, 1, H - 20);
    for (const [cx, cy] of [[6, 6], [W - 6, 6], [6, H - 6], [W - 6, H - 6]]) { g.fillStyle = '#b8903e'; g.beginPath(); g.arc(cx, cy, 3, 0, Math.PI * 2); g.fill(); }
    // 화폭: 어두운 갈색 바탕 · 가운데가 조금 밝은 번짐
    const x0 = 12, y0 = 12, w = W - 24, h = H - 24;
    const bg = g.createRadialGradient(x0 + w * 0.5, y0 + h * 0.45, 4, x0 + w * 0.5, y0 + h * 0.5, w * 0.62);
    bg.addColorStop(0, '#5a4636'); bg.addColorStop(0.6, '#33261c'); bg.addColorStop(1, '#1a120c');
    g.fillStyle = bg; g.fillRect(x0, y0, w, h);
    // 두 여자 (빛바랜 초상): 왼쪽은 긴 머리 · 오른쪽은 올림머리, 어깨를 맞대고 이쪽을 본다 — 얼굴은 흐릿하게
    const woman = (cx: number, top: number, s: number, hair: string, dress: string, bun: boolean) => {
      g.save(); g.globalAlpha = 0.55;
      // 옷 (어깨 · 가슴)
      g.fillStyle = dress; g.beginPath(); g.moveTo(cx - 22 * s, y0 + h); g.quadraticCurveTo(cx - 20 * s, top + 40 * s, cx, top + 36 * s); g.quadraticCurveTo(cx + 20 * s, top + 40 * s, cx + 22 * s, y0 + h); g.closePath(); g.fill();
      // 목
      g.fillStyle = '#c8a88a'; g.fillRect(cx - 3 * s, top + 26 * s, 6 * s, 11 * s);
      // 머리카락 뒤 (긴 머리)
      g.fillStyle = hair;
      if (!bun) { g.beginPath(); g.ellipse(cx, top + 22 * s, 13 * s, 22 * s, 0, 0, Math.PI * 2); g.fill(); }
      // 얼굴
      g.fillStyle = '#d8b898'; g.beginPath(); g.ellipse(cx, top + 16 * s, 9 * s, 12 * s, 0, 0, Math.PI * 2); g.fill();
      // 앞머리 · 올림머리
      g.fillStyle = hair; g.beginPath(); g.ellipse(cx, top + 8 * s, 10 * s, 7 * s, 0, Math.PI, Math.PI * 2); g.fill();
      if (bun) { g.beginPath(); g.arc(cx + 2 * s, top - 1 * s, 6 * s, 0, Math.PI * 2); g.fill(); }
      // 눈 · 입 (아주 흐릿하게)
      g.globalAlpha = 0.35; g.fillStyle = '#2a1a12'; g.fillRect(cx - 5 * s, top + 15 * s, 3 * s, 1.4 * s); g.fillRect(cx + 2 * s, top + 15 * s, 3 * s, 1.4 * s);
      g.fillStyle = '#7a3a30'; g.fillRect(cx - 2 * s, top + 22 * s, 4 * s, 1.2 * s);
      g.restore();
    };
    woman(x0 + w * 0.36, y0 + 6, 1.5, '#2a1a12', '#5a2a2a', false);
    woman(x0 + w * 0.65, y0 + 11, 1.38, '#4a3020', '#2a3a3a', true);
    // 희미하게: 바탕색 엷은 막 · 위에서 내려오는 어둠 · 갈라진 칠 · 니스 반사
    g.globalAlpha = 0.28; g.fillStyle = '#33261c'; g.fillRect(x0, y0, w, h); g.globalAlpha = 1;
    const vg = g.createLinearGradient(0, y0, 0, y0 + h); vg.addColorStop(0, 'rgba(10,6,4,0.45)'); vg.addColorStop(0.5, 'rgba(10,6,4,0)'); vg.addColorStop(1, 'rgba(10,6,4,0.35)');
    g.fillStyle = vg; g.fillRect(x0, y0, w, h);
    let sd = 7; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    g.strokeStyle = 'rgba(20,12,8,0.35)'; g.lineWidth = 0.6;
    for (let k = 0; k < 14; k++) { const ax = x0 + r() * w, ay = y0 + r() * h; g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax + (r() - 0.5) * 18, ay + (r() - 0.5) * 10); g.stroke(); }
    const sh = g.createLinearGradient(x0, y0, x0 + w, y0 + h); sh.addColorStop(0, 'rgba(255,230,190,0.10)'); sh.addColorStop(0.3, 'rgba(255,230,190,0)'); sh.addColorStop(1, 'rgba(255,230,190,0)');
    g.fillStyle = sh; g.fillRect(x0, y0, w, h);
    this.tvTex = Texture.from(this.tvCv);
    const [y0w, y2, z0] = TV_SPOT, len = y2 - y0w, hpx = (len * Math.hypot(32, 16) * H) / W;
    const [ox, oy] = iso(0.06, y2), ux = len * 32, uy = -len * 16;
    const sp = new Sprite(this.tvTex);
    sp.setFromMatrix(new Matrix(ux / W, uy / W, 0, hpx / H, ox, oy - z0 - hpx));
    this.tv.addChild(sp);
  }
  private updateTv() { /* 92차: 액자는 바뀌지 않는다 */ }

  setGhost(on: boolean) {
    this.ghost = on;
    this.player.filters = on ? [this.ghostFilter] : [];
    this.player.alpha = on ? 0.55 : 1;
  }

  /** 몸과 입은 것: 방어구도 거리처럼 그린다 (안 주면 맨몸 — 처음 모습 고르기) */
  setLook(look: Look, g?: { weapon: string | null; armor: string[] }) {
    const id = ++this.dressId;
    charSet(look, g?.weapon ?? null, g?.armor ?? [], true).then((cs) => {
      if (id !== this.dressId) return;
      this.cs = cs;
      this.auraTex = look.aura ? auraFor(cs) : null;
      this.aura.visible = !!this.auraTex;
    });
  }

  setLabels(labels: ShopLabels) {
    this.labels = labels;
    if (this.labelFor) this.showLabel(this.labelFor, 0);
  }

  turn() {
    this.dir = turnedDir(this.dir);
  }

  /** 대화·외형 창이 열려 있으면 화면 이동만 막는다 */
  lock(on: boolean) {
    this.locked = on;
    if (on) this.path = [];
    this.hideLabel();
  }

  /** 옆이나 아래를 가리는 창이 있으면 그만큼 비켜서 방을 보여 준다 */
  setInsets(right: number, bottom: number) {
    this.insets = { right, bottom };
  }

  /** 상점에 들어온다 (처음이면 방 가운데, 거리에서 왔으면 문 앞) */
  enter(fromStreet: boolean, walk = true) {
    const [i, j] = fromStreet ? DOOR_TILE : START_FIRST;
    this.px = i + 0.5;
    this.py = j + 0.5;
    this.dir = 'se';
    this.path = fromStreet && walk ? roomPath(i, j, START_BACK[0], START_BACK[1]) ?? [] : []; // 62차: 오프닝은 문 앞에 세워 두기만
    this.pending = null;
    this.placeComp(); // 174차 용병도 함께 들어온다
    this.refreshBackground();
    this.update(0);
  }

  start() {
    this.app.ticker.add(this.tick);
    this.root.visible = true;
  }
  stop() {
    this.app.ticker.remove(this.tick);
    this.root.visible = false;
    if (this.inspecting) this.setInspect(false); // 183차
  }

  /** 156차(3): 다시 태어나 떨어진다 — 천장 위에서 바닥으로 · 쿵(먼지) · 잠깐 엎어져 있다가 일어선다. onLand = 닿는 순간 */
  private dropT = -1;
  private dropHit = false;
  private onDrop: (() => void) | null = null;
  fallIn(onLand?: () => void) { this.dropT = 0; this.dropHit = false; this.onDrop = onLand ?? null; this.path = []; this.dir = 'se'; }
  get dropping() { return this.dropT >= 0; }
  private dust() {
    const [sx, sy] = iso(this.px, this.py);
    for (let k = 0; k < 7; k++) {
      const g = new Graphics().ellipse(0, 0, 5 + Math.random() * 4, 2.5 + Math.random() * 1.5).fill({ color: 0xd8ccb4, alpha: 0.55 });
      const a = (k / 7) * Math.PI * 2, v = 14 + Math.random() * 10;
      g.position.set(sx, sy - 2); g.zIndex = this.px + this.py + 0.02; g.eventMode = 'none';
      this.objects.addChild(g);
      const t0 = performance.now();
      const tick = () => {
        if (g.destroyed) return;
        const q = (performance.now() - t0) / 650;
        if (q >= 1) { g.destroy(); return; }
        g.position.set(sx + Math.cos(a) * v * q * 1.6, sy - 2 + Math.sin(a) * v * q * 0.6 - q * 6);
        g.alpha = 0.55 * (1 - q); g.scale.set(1 + q * 1.4);
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }
  /** 앵무새가 머리깃을 세운다 (말하는 장면) */
  crest(on: boolean) {
    this.crestT = on ? 9999 : 0;
  }
  /** 127차 앵무새 먹이를 사람이 먹었다: 머리 위로 하트 (다른 효과는 없다) */
  /** 156차: 볏짚 · 둥지에서 자는 동안 머리 위 속엣말 (기울인 작은 글씨 · 천천히 떠올라 사라진다) */
  private thoughtTx: Text | null = null;
  /** 161차: 볏짚 · 둥지에서 자는 동안 한 줄만 붙잡아 둔다 (일어나면 releaseThought) */
  private thoughtHold = false;
  holdThought(text: string) { this.thoughtHold = true; this.thought(text, true); }
  releaseThought() { this.thoughtHold = false; }
  thought(text: string, hold = false) {
    if (this.player.destroyed) return;
    if (!hold && this.thoughtHold && this.thoughtTx && !this.thoughtTx.destroyed) return;
    if (this.thoughtTx && !this.thoughtTx.destroyed) this.thoughtTx.destroy();
    const h = this.crispNew(new Text({ text, style: hold ? { fontFamily: 'system-ui, sans-serif', fontSize: 9.5, fontWeight: '500', fontStyle: 'italic', fill: '#c9cee6', stroke: { color: '#140e0a', width: 2.5 }, letterSpacing: 0.1, wordWrap: true, wordWrapWidth: 180 } // 261차: 쉼의 속엣말은 작고 옅게
      : { fontFamily: 'system-ui, sans-serif', fontSize: 11.5, fontWeight: '600', fontStyle: 'italic', fill: '#d6dbf6', stroke: { color: '#140e0a', width: 3 }, letterSpacing: 0.2 } }));
    h.anchor.set(0.5, 1); h.zIndex = 1e6 - 2; h.eventMode = 'none'; h.alpha = 0; h.resolution = 2;
    this.objects.addChild(h); this.thoughtTx = h;
    const t0 = performance.now(), T = 4600;
    let rel = 0; // 붙잡아 둔 줄: 놓을 때부터 사라진다
    const tick = () => {
      if (h.destroyed) return;
      if (hold && this.thoughtHold && this.thoughtTx === h) { // 161차: 자는 동안 그대로 (천천히 나타난 뒤 머문다)
        const [sx, sy] = iso(this.px, this.py);
        h.alpha = Math.min(1, (performance.now() - t0) / 700);
        h.position.set(Math.round(sx), Math.round(sy - (this.sleeping ? 30 : this.player.height + 6)));
        requestAnimationFrame(tick); return;
      }
      if (hold && !rel) rel = performance.now();
      const q = hold ? 0.75 + (performance.now() - rel) / T : (performance.now() - t0) / T;
      if (q >= 1 || this.player.destroyed) { h.destroy(); return; }
      const [sx, sy] = iso(this.px, this.py);
      h.alpha = Math.min(1, q / 0.15, (1 - q) / 0.25);
      h.position.set(Math.round(sx), Math.round(sy - (this.sleeping ? 30 : this.player.height + 6) - (hold ? 0 : q * 18))); // 누워 있으면 몸 바로 위
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  /** 342차 할 일 22: 황혼이 담배 연기를 길게 내뿜는다 — 둥지 쪽으로 흘러와 내려앉는다 */
  watching = false;
  smoke342() {
    const [hx, hy] = iso(this.kx, this.ky), [nx, ny] = iso(this.px, this.py);
    { const e = new Graphics().circle(0, 0, 1.4).fill(0xffd08a).circle(0, 0, 4).fill({ color: 0xff5a1a, alpha: 0.4 }); e.position.set(hx + 6, hy - 40); e.zIndex = 1e6 - 3; e.blendMode = 'add'; e.eventMode = 'none'; this.objects.addChild(e); setTimeout(() => { if (!e.destroyed) e.destroy(); }, 900); }
    for (let k = 0; k < 26; k++) {
      const g = new Graphics(), r = 5 + Math.random() * 8; for (let q = 3; q > 0; q--) g.circle(0, 0, (r * q) / 3).fill({ color: 0xf0e8e4, alpha: 0.2 }); g.zIndex = 1e6 - 4; g.eventMode = 'none'; g.alpha = 0; this.objects.addChild(g);
      const t0 = performance.now() + k * 70, x0 = hx + 7, y0 = hy - 41, x1 = nx + (Math.random() - 0.5) * 58, y1 = ny - 14 - Math.random() * 26, sw = Math.random() * 6;
      const tick = () => { if (g.destroyed) return; const u = (performance.now() - t0) / 2300; if (u >= 1) { g.destroy(); return; } if (u >= 0) { const e = 1 - (1 - u) * (1 - u); g.position.set(x0 + (x1 - x0) * e + Math.sin(u * 6 + sw) * 5, y0 + (y1 - y0) * e - Math.sin(u * 3.1) * 16); g.scale.set(0.35 + e * 1.7); g.alpha = u < 0.2 ? u * 5 : 1 - (u - 0.2) / 0.8; } requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }
  }
  hearts() {
    for (let k = 0; k < 5; k++) {
      const h = this.crispNew(new Text({ text: '♥', style: { fontFamily: 'system-ui, sans-serif', fontSize: 14 + Math.random() * 6, fill: k % 2 ? '#ff6f9c' : '#ffb3cc', fontWeight: '800', stroke: { color: '#5a1830', width: 2 } } }));
      h.anchor.set(0.5); h.zIndex = 1e6 - 2; h.eventMode = 'none'; h.alpha = 0;
      this.objects.addChild(h);
      const t0 = performance.now() + k * 170, ox = (Math.random() - 0.5) * 18, sw = Math.random() * Math.PI * 2;
      const tick = () => {
        if (h.destroyed) return;
        const q = (performance.now() - t0) / 1600;
        if (q >= 1 || this.player.destroyed) { h.destroy(); return; }
        if (q >= 0) {
          const [sx, sy] = iso(this.px, this.py);
          h.alpha = q < 0.15 ? q / 0.15 : 1 - Math.max(0, q - 0.55) / 0.45;
          h.position.set(sx + ox + Math.sin(q * 6 + sw) * 3, sy - this.player.height - 2 - q * 34);
          h.scale.set(0.7 + Math.min(1, q * 4) * 0.3);
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }

  /** 지정한 대상 앞으로 걸어간다 */
  goTo(t: ShopTarget) {
    const si = Math.floor(this.px), sj = Math.floor(this.py);
    const [ti, tj] = t === 'door' ? DOOR_TILE : t === 'cage' ? CAGE_TILE : t === 'straw' ? this.strawSide(si, sj) : TALK_TILE;
    this.pending = t;
    if (si === ti && sj === tj) { this.path = []; return; }
    const p = roomPath(si, sj, ti, tj);
    this.path = p ?? [];
    if (!p) this.pending = null;
  }

  private toWorld(gx: number, gy: number) {
    return { x: (gx - this.camera.x) / this.zoom, y: (gy - this.camera.y) / this.zoom };
  }
  /** 40차: 가게 안도 시야를 당긴다 (거리와 같은 설정 · 방이 좁아 최대 1.6배) */
  private zoom = 1;
  private textRes = 0;
  private crispTexts(o: Container) { for (const c of o.children) { if (c instanceof Text) { if (c.resolution !== this.textRes) c.resolution = this.textRes; c.roundPixels = true; } else if ((c as Container).children?.length) this.crispTexts(c as Container); } }
  private crispNew<T extends Text>(tx: T): T { if (this.textRes && tx.resolution !== this.textRes) tx.resolution = this.textRes; tx.roundPixels = true; return tx; }
  private zoomPref: string = (() => { try { return localStorage.getItem('heavensmanual.zoom') ?? 'auto'; } catch { return 'auto'; } })();
  setZoomPref(v: string) { this.zoomPref = v; }
  private wantZoom(): number {
    const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
    if (coarse) return Math.min(1.4, this.zoomPref !== 'auto' ? Math.max(1, Number(this.zoomPref) || 1) : 1.4); // 47차 후속: 휴대폰 실내는 1.2배까지 · 194차: 1.4배 (카메라가 방 경계까지 따라가 보여 준다)
    if (this.zoomPref !== 'auto') return Math.max(1, Math.min(1.6, Number(this.zoomPref) || 1));
    return 1.2;
  }

  /** 183차: 곁의 권속을 눌렀나 */
  private compHit(gx: number, gy: number): boolean {
    const c = this.comp;
    if (!c || !c.s.visible || c.s.destroyed) return false;
    const b = c.s.getBounds();
    return gx >= b.x - 3 && gx <= b.x + b.width + 3 && gy >= b.y - 3 && gy <= b.y + b.height + 3;
  }
  private hit(gx: number, gy: number): ShopTarget | null {
    const { x, y } = this.toWorld(gx, gy);
    const inSprite = (s: Sprite, pad = 0) => {
      const b = s.getBounds();
      return gx >= b.x - pad && gx <= b.x + b.width + pad && gy >= b.y - pad && gy <= b.y + b.height + pad;
    };
    if (this.hellOn) {
      if (inSprite(this.bird, 4)) return 'parrot';
    } else if (this.parrot.visible && inSprite(this.parrot, 6)) return 'parrot';
    if (this.goat && inSprite(this.goat, 4)) return 'goat';
    if (this.vamp && inSprite(this.vamp, 2)) return 'vampire';
    if (inSprite(this.hwang)) return 'hwang';
    if (inSprite(this.cage)) return 'cage';
    if (strawRoom && ((this.straw.visible && inSprite(this.straw, 2)) || (this.nestBack.visible && inSprite(this.nestBack, 2)))) return 'straw'; // 116차 · 140차 둥지
    // 남서쪽 앞 벽(j = RD)의 문: 화면 좌표를 그 벽 위의 (i, 높이)로 바꿔 본다
    const di = x / 32 + RD, dz = (di + RD) * 16 - y;
    if (di >= 0.85 && di <= 2.35 && dz >= -14 && dz <= 36) return 'door';
    // 문 안쪽 매트 칸을 눌러도 나간다
    const fx = (x / 32 + y / 16) / 2, fy = (y / 16 - x / 32) / 2;
    if (Math.floor(fx) === DOOR_TILE[0] && Math.floor(fy) === DOOR_TILE[1]) return 'door';
    return null;
  }

  private onHover(gx: number, gy: number) {
    if (this.locked) return;
    const t = this.hit(gx, gy);
    if (t) this.showLabel(t, 0); else if (this.labelT <= 0) this.hideLabel();
    document.body.style.cursor = this.inspecting ? 'zoom-in' : t || this.compHit(gx, gy) ? 'pointer' : ''; // 183차 돋보기를 든 동안은 돋보기 손
  }

  private onTap(gx: number, gy: number) {
    if (this.locked) return;
    if (this.sleeping) { this.setSleep(false); this.onWake?.(); return; } // 116차: 누르면 볏짚에서 일어난다
    if (this.inspecting) { // 183차: 돋보기 — 누른 것을 살펴보고 내려놓는다
      const it = this.compHit(gx, gy) ? 'comp' : this.hit(gx, gy);
      this.setInspect(false);
      if (it && it !== 'comp') this.showLabel(it, 2.2);
      this.onInspect?.(it ?? 'door');
      return;
    }
    if (this.compHit(gx, gy)) { this.onComp?.(); return; } // 183차: 데리고 온 권속
    const t = this.hit(gx, gy);
    if (t) {
      this.showLabel(t, 2.2);
      if (t === 'goat') { this.onGoat?.(); return; }
      if (t === 'vampire') { this.onVampire?.(); return; } // 88차: 일어나지도 고개를 들지도 않는다
      if (t === 'parrot') {
        this.crestT = 0.8;
        this.onParrot?.();
        // 걷던 앵무새는 멈춰 서서 나를 돌아본다
        if (this.hellOn) { this.bpath = []; this.bwait = 3; this.bdir = dirFromTile(this.px - this.bx, this.py - this.by, this.bdir); }
        return;
      }
      this.goTo(t);
      return;
    }
    const { x, y } = this.toWorld(gx, gy);
    const fx = (x / 32 + y / 16) / 2, fy = (y / 16 - x / 32) / 2;
    const ti = Math.floor(fx), tj = Math.floor(fy);
    const p = roomPath(Math.floor(this.px), Math.floor(this.py), ti, tj);
    if (p) { this.path = p; this.pending = null; }
  }

  private showLabel(t: ShopTarget, hold: number) {
    this.labelFor = t;
    this.labelT = Math.max(this.labelT, hold);
    this.labelText.text = this.labels[t];
    const w = Math.ceil(this.labelText.width) + 14, h = 20;
    this.labelBg.clear().roundRect(-w / 2, -h + 2, w, h, 4).fill({ color: 0x140e0a, alpha: 0.82 }).stroke({ color: 0xc9a23e, width: 1, alpha: 0.9 });
    this.labelText.position.set(0, -2);
    this.label.visible = true;
  }
  private hideLabel() {
    this.labelFor = null;
    this.labelT = 0;
    this.label.visible = false;
  }
  private labelAnchor(t: ShopTarget): [number, number] {
    if (t === 'hwang') { const [x, y] = iso(this.kx, this.ky); return [x, y - 48]; }
    if (t === 'goat') { const [x, y] = iso(GOAT_SPOT[0], GOAT_SPOT[1]); return [x, y - 34]; }
    if (t === 'vampire') { const [x, y] = iso(VAMP_SPOT[0], VAMP_SPOT[1]); return [x, y - 30]; }
    if (t === 'cage') { const [x, y] = iso((CAGE.x0 + CAGE.x1) / 2, (CAGE.y0 + CAGE.y1) / 2); return [x, y - CAGE.h - 12]; }
    if (t === 'straw') { const [x, y] = this.nestBack.visible ? iso(NEST.x, NEST.y) : iso((STRAW.x0 + STRAW.x1) / 2, (STRAW.y0 + STRAW.y1) / 2); return [x, y - STRAW.h - 14]; }
    if (t === 'parrot' && this.hellOn) { const [x, y] = iso(this.bx, this.by); return [x, y - 64]; }
    if (t === 'parrot') { const [x, y] = iso(PARROT_PERCH.x, PARROT_PERCH.y); return [x + 1, y - PARROT_PERCH.z - 20]; }
    const [x, y] = iso(1.6, RD);
    return [x, y - 36];
  }

  /** 큰 앵무새: 잠깐 서 있다가 빈 바닥 한 곳을 골라 걸어간다 (나와 베스크 자리는 피한다) */
  private updateBird(dt: number) {
    let moving = false;
    if (this.bpath.length) {
      const [ti, tj] = this.bpath[0];
      const tx = ti + 0.5, ty = tj + 0.5, dx = tx - this.bx, dy = ty - this.by, d = Math.hypot(dx, dy);
      // 내가 그 칸에 서 있으면 기다린다
      if (Math.floor(this.px) === ti && Math.floor(this.py) === tj) { this.bpath = []; this.bwait = 1.2; }
      else {
        this.bdir = dirFromTile(dx, dy, this.bdir);
        const step = BIRD_SPEED * dt;
        if (d <= step) { this.bx = tx; this.by = ty; this.bpath.shift(); if (!this.bpath.length) this.bwait = 2 + Math.random() * 4; }
        else { this.bx += (dx / d) * step; this.by += (dy / d) * step; }
        moving = true;
      }
    } else if ((this.bwait -= dt) <= 0) {
      const si = Math.floor(this.bx), sj = Math.floor(this.by);
      for (let k = 0; k < 12; k++) {
        const ti = Math.floor(Math.random() * RW), tj = 3 + Math.floor(Math.random() * (RD - 3));
        if (blocked(ti, tj) || (ti === Math.floor(this.px) && tj === Math.floor(this.py)) || Math.hypot(ti - si, tj - sj) < 2) continue;
        const p = roomPath(si, sj, ti, tj);
        if (p && p.length <= 12) { this.bpath = p; break; }
      }
      this.bwait = 1.5;
      if (!this.bpath.length && Math.random() < 0.5) this.bdir = dirFromTile(this.px - this.bx, this.py - this.by, this.bdir);
    }
    this.banim = moving ? this.banim + dt * BIRD_SPEED * 7.5 : 0;
    if (this.birdCS) applyFrame(this.bird, frameOf(this.birdCS, moving ? 'walk' : 'idle', this.bdir, moving ? Math.floor(this.banim) % (this.birdCS.counts.walk ?? 8) : 0), BODY_K);
    const [x, y] = iso(this.bx, this.by);
    this.bird.position.set(Math.round(x), Math.round(y));
    this.birdShadow.position.set(Math.round(x), Math.round(y));
    this.bird.zIndex = this.bx + this.by + 0.008;
    this.birdShadow.zIndex = this.bx + this.by - 0.3;
  }

  /** 73차: 주인은 카운터 뒤 선반 앞을 천천히 오간다 — 서서 선반을 정리하는 시늉 · 가게 안을 둘러보기.
   *  말을 걸러 오거나(누름) 카운터 앞에 서거나 대화 중이면 제자리(가운데)로 돌아와 손님을 본다 */
  private updateKeeper(dt: number) {
    const atDesk = Math.hypot(this.px - (TALK_TILE[0] + 0.5), this.py - (TALK_TILE[1] + 0.5)) < 1.6;
    const home = this.locked || this.pending === 'hwang' || atDesk;
    if (this.watching) { this.kTo = null; this.kx = NEST.x - 1.55; this.ky = NEST.y + 0.1; this.kDir = dirFromTile(this.px - this.kx, this.py - this.ky, this.kDir); } else // 342차 둥지 곁에서 지켜본다
    if (home) this.kTo = Math.hypot(this.kx - HWANG.x, this.ky - HWANG.y) > 0.04 ? [HWANG.x, HWANG.y] : null;
    else if (!this.kTo && (this.kWait -= dt) <= 0) {
      this.kWait = 2 + Math.random() * 3.5;
      const r = Math.random();
      if (r < 0.25) this.kDir = dirFromTile(0, -1, this.kDir); // 뒤 선반을 정리한다
      else if (r < 0.35) this.kDir = 'sw';
      else { const tx = 4.9 + Math.random() * 3.8; if (Math.abs(tx - this.kx) > 0.6) this.kTo = [tx, 1.55 + Math.random() * 0.3]; } // 170차: 섬 카운터 뒤 (4.3~9.4)
    }
    let moving = false;
    if (this.kTo) {
      const [tx, ty] = this.kTo, dx = tx - this.kx, dy = ty - this.ky, d = Math.hypot(dx, dy), sp = (home ? 1.8 : 0.8) * dt;
      if (d <= sp) { this.kx = tx; this.ky = ty; this.kTo = null; this.kWait = Math.max(this.kWait, 1.5); }
      else { this.kx += (dx / d) * sp; this.ky += (dy / d) * sp; this.kDir = dirFromTile(dx, dy, this.kDir); moving = true; }
    }
    if (home && !moving && !this.watching) this.kDir = 'sw'; // 제자리에서는 앞(손님 쪽)을 본다
    this.kAnim = moving ? this.kAnim + dt * (home ? 11 : 6) : 0;
    const cs = this.keeperCS, art = this.keeperArt;
    if (!moving && art && this.kDir === 'sw') { this.hwang.texture = art.tx; this.hwang.scale.set(art.sx); this.hwang.anchor.set(art.ax, art.ay); }
    else if (cs) applyFrame(this.hwang, frameOf(cs, moving ? 'walk' : 'idle', this.kDir, moving ? Math.floor(this.kAnim) % (cs.counts.walk ?? 8) : 0), BODY_K);
    const [x, y] = iso(this.kx, this.ky);
    this.hwang.position.set(Math.round(x), Math.round(y));
    this.hwang.zIndex = this.kx + this.ky;
    if (this.kWings) { this.kWings.position.set(Math.round(x), Math.round(y) - 27 * BODY_K); this.kWings.zIndex = this.kx + this.ky + (/n/.test(this.kDir) ? 0.002 : -0.002); } // 등을 보이면 날개가 앞에
  }

  /** 50차 혼잣말: 미스 황 · 황혼 · 황색날개가 대화가 없을 때 가끔 혼자 중얼거린다 */
  private mutterLines: string[] = [];
  private mutterBusy: () => boolean = () => false;
  private mutterT = 9;
  private mutterText: Text | null = null;
  private mutterLeft = 0;
  setMutter(lines: string[], busy: () => boolean) { this.mutterLines = lines; this.mutterBusy = busy; this.mutterT = 7 + Math.random() * 6; }
  private updateMutter(dt: number) {
    if (this.mutterText) {
      this.mutterText.position.set(this.hwang.x, this.hwang.y - this.hwang.height - 6);
      this.mutterLeft -= dt;
      this.mutterText.alpha = Math.min(1, this.mutterLeft * 2);
      if (this.mutterLeft <= 0 || this.mutterBusy()) { this.mutterText.destroy(); this.mutterText = null; }
      return;
    }
    if (!this.mutterLines.length || (this.mutterT -= dt) > 0) return;
    this.mutterT = 22 + Math.random() * 22;
    if (this.mutterBusy()) return;
    const line = this.mutterLines[Math.floor(Math.random() * this.mutterLines.length)];
    const tx = this.crispNew(new Text({ text: line, style: { fontFamily: 'system-ui, sans-serif', fontSize: 12, fontWeight: '700', fill: '#fff6d8', stroke: { color: '#1a1410', width: 3 }, wordWrap: true, wordWrapWidth: 220, align: 'center' } }));
    tx.anchor.set(0.5, 1);
    tx.position.set(this.hwang.x, this.hwang.y - this.hwang.height - 6);
    tx.zIndex = 1e6;
    this.objects.addChild(tx);
    this.mutterText = tx; this.mutterLeft = 4.2;
  }
  // 219차: 휴대폰 이동 패드 · PC 방향키로 가게 안을 걷는다 (예전엔 누른 곳으로만 걸었다 — 실내에서 왼쪽 패드가 사라져 보였다)
  private kd = { x: 0, y: 0, on: false, next: 0 };
  setKeyDir(x: number, y: number) {
    const k = this.kd, was = k.on;
    k.x = x; k.y = y; k.on = !!(x || y);
    if (was && !k.on) this.path = this.path.slice(0, 1); // 손을 떼면 지금 칸까지만
  }
  private updateKeys() {
    const k = this.kd;
    if (!k.on || this.locked || this.time < k.next) return;
    k.next = this.time + 0.12;
    if (this.sleeping) { this.setSleep(false); this.onWake?.(); return; }
    // 화면 방향 → 바닥 칸 방향 (칸 하나 = 화면 가로 64 · 세로 32)
    const n = Math.hypot(k.x, k.y) || 1, ux = k.x / n, uy = k.y / n;
    const fi = (ux / 32 + uy / 16) / 2, fj = (uy / 16 - ux / 32) / 2, m = Math.hypot(fi, fj) || 1;
    const si = Math.floor(this.px), sj = Math.floor(this.py);
    for (const r of [1.6, 1.0]) {
      const ti = Math.floor(this.px + (fi / m) * r), tj = Math.floor(this.py + (fj / m) * r);
      if (ti === si && tj === sj) continue;
      const p = roomPath(si, sj, ti, tj);
      if (p && p.length <= 3) { this.path = p; this.pending = null; return; }
    }
  }
  private update(dt: number) {
    this.time += dt;
    this.updateKeys(); // 219차
    this.updateRise(dt); // 184차
    this.updateKeeper(dt);
    this.updateMutter(dt);
    // 걷기
    let moving = false;
    if (this.path.length) {
      const [ti, tj] = this.path[0];
      const tx = ti + 0.5, ty = tj + 0.5;
      const dx = tx - this.px, dy = ty - this.py, dist = Math.hypot(dx, dy);
      let ax = 0, ay = 0;
      const look = Math.min(3, this.path.length);
      for (let k = 0; k < look; k++) { ax += this.path[k][0] + 0.5; ay += this.path[k][1] + 0.5; }
      this.dir = dirFromTile(ax / look - this.px, ay / look - this.py, this.dir);
      const step = SPEED * this.load.speed * dt;
      if (dist <= step) { this.px = tx; this.py = ty; this.path.shift(); } else { this.px += (dx / dist) * step; this.py += (dy / dist) * step; }
      moving = true;
    } else if (this.pending) {
      const t = this.pending;
      this.pending = null;
      if (t === 'hwang') this.dir = 'ne';
      this.onArrive(t);
    }
    this.anim = moving ? this.anim + dt * SPEED * 8.5 * Math.max(0.35, this.load.speed) : 0;
    this.player.visible = !!this.cs;
    let dropOff = 0; // 156차(3): 다시 태어나면 천장 위에서 상점 바닥으로 떨어진다 (성체로) — 떨어지는 동안 · 엎어져 있는 동안
    if (this.dropT >= 0) {
      this.dropT += dt;
      const t = this.dropT;
      if (t < DROP_FALL) { const q = t / DROP_FALL; dropOff = -DROP_H * (1 - q * q); }
      else if (!this.dropHit) { this.dropHit = true; this.dust(); this.onDrop?.(); }
      if (t >= DROP_FALL + DROP_LIE) this.dropT = -1;
    }
    const lying = this.sleeping || (this.dropT >= 0 && this.dropT >= DROP_FALL);
    if (this.cs) applyFrame(this.player, this.dropT >= 0 && this.dropT < DROP_FALL ? frameOf(this.cs, 'fall', this.dir, 0) : lying ? frameOf(this.cs, 'fall', this.dir, Math.max(0, (this.cs.counts.fall ?? 1) - 1)) : frameOf(this.cs, moving ? 'walk' : 'idle', this.dir, moving ? Math.floor(this.anim) % (this.cs.counts.walk ?? 8) : 0), BODY_K); // 116차: 볏짚 위에 누워 잔다
    if (this.sleeping) this.updateZzz(dt);
    if (this.load.crawl) { this.player.rotation = (/e/.test(this.dir) ? 0.2 : /w/.test(this.dir) ? -0.2 : 0) + (moving ? Math.sin(this.anim * 1.6) * 0.04 : 0); this.player.scale.y *= 0.86; } else if (this.player.rotation) this.player.rotation = 0;
    const [sx, sy] = iso(this.px, this.py);
    const float = this.ghost ? -3 + Math.sin(this.time * 2.2) : 0;
    this.player.position.set(sx, sy + float + dropOff - (this.sleeping && this.hellOn ? 6 : 0)); // 140차: 둥지에서는 깔개 위에 (바닥보다 조금 높이)
    this.player.zIndex = this.px + this.py + 0.01;
    if (this.auraTex) {
      applyFrame(this.aura, this.auraTex.get(this.dir)?.[Math.floor(this.time * 9) % 4], BODY_K);
      this.aura.position.set(sx, sy + float);
      this.aura.zIndex = this.px + this.py + 0.005;
      this.aura.alpha = 0.75 + Math.sin(this.time * 5.3) * 0.2;
    }
    // 앵무새: 가끔 머리깃을 세운다
    if (this.crestT > 0) this.crestT -= dt;
    else if (Math.random() < dt * 0.25) this.crestT = 0.6;
    const ci = this.crestT > 0 ? 1 : 0;
    if (this.kit) {
      // 관리자 그림은 구운 그림과 크기가 같아 같은 자리(왼쪽 위 기준)에 둔다
      const pp = this.kit.parrot[ci];
      const ct = this.customParrot?.[ci];
      this.parrot.texture = ct ?? pp.tex;
      this.parrot.scale.set((ct ?? pp.tex).width >= pp.w * 1.9 ? 0.5 : 1); // 80차: 구운 앵무새도 2배로 (반으로 줄여 그린다)
      this.parrot.position.set(pp.x, pp.y);
    } else this.parrot.texture = this.customParrot?.[ci] ?? this.parrotTex[ci];
    if (this.hellOn) {
      this.updateBird(dt);
    }
    this.updateComp(dt, moving); // 174차
    // 이름표
    if (this.labelT > 0) { this.labelT -= dt; if (this.labelT <= 0) this.hideLabel(); }
    if (this.labelFor) { const [lx, ly] = this.labelAnchor(this.labelFor); this.label.position.set(Math.round(lx), Math.round(ly)); }
    // 카메라: 방이 화면에 들어오면 방 가운데, 아니면 플레이어를 따라가되 방 밖은 보이지 않게
    // 194차: 방 경계까지 — 보이는 띠(위 막대 아래 · 휴대폰 아래 단추 위) 안에서, 나를 거의 그대로 따라간다
    //   (예전엔 나와 방 가운데의 중간을 봐서, 벽 끝까지 걸어가도 왼쪽 벽 · 앞쪽 끝이 화면 밖이었다)
    const vw = this.app.screen.width - this.insets.right, vh = this.app.screen.height - this.insets.bottom;
    const B = ROOM_BOUNDS;
    const roomCx = (B.x0 + B.x1) / 2;
    const band = viewBand(vw, vh), bandH = Math.max(160, vh - band.top - band.bot);
    // 195차: '방 전체' 단추 — 평소 배율과 방 전체가 들어오는 배율 사이를 부드럽게
    const z0 = this.wantZoom(), zf = Math.min(z0, fitZoom(B.x1 - B.x0, B.y1 - B.y0, vw, bandH)), pk = peekK();
    peek.shop = zf < z0 * 0.97;
    const z = (this.zoom = z0 + (zf - z0) * (peek.shop ? pk : 0));
    // 175차: 가게 안 글씨(이름표 · 혼잣말 · 하트)도 화면이 키우는 만큼의 해상도로 — 기본 해상도로 만든 글씨를 배율만큼 늘려 흐렸다 (물러서는 동안은 다시 굽지 않는다)
    if (!pk) { const tr = Math.min(6, Math.max(1, Math.ceil((this.app.renderer.resolution || 1) * z))); if (tr !== this.textRes) { this.textRes = tr; this.crispTexts(this.root); } }
    this.camera.scale.set(z);
    const cx0 = followIn(B.x0, B.x1, sx + (roomCx - sx) * 0.15, vw / z0), cy0 = followIn(B.y0, B.y1, sy - 30, bandH / z0);
    const k = peek.shop ? pk : 0, cx = cx0 + (roomCx - cx0) * k, cy = cy0 + ((B.y0 + B.y1) / 2 - cy0) * k;
    this.camera.position.set(Math.round(vw / 2 - cx * z), Math.round(band.top + bandH / 2 - cy * z));
    // 밤에는 방이 조금 어둡고 등불이 밝다
    const { h, m } = bangkokClock();
    const nf = nightFactor(h, m);
    for (const gl of this.glows) gl.alpha = 0.22 + nf * 0.22 + Math.sin(this.time * 1.7) * 0.02; // 184차: 빛줄기 (등이 없으니 은은하게)
    for (const pl of this.pools.children) pl.alpha = 0.32 + nf * 0.3 + Math.sin(this.time * 2.2) * 0.02;
    // 90차: 등불 속을 천천히 떠도는 먼지
    this.motes.clear();
    for (const m of this.moteP) { m[2] += 0.016 * m[3]; const x = m[0] + Math.sin(m[2]) * 9, y = m[1] + Math.cos(m[2] * 0.7) * 6; this.motes.rect(Math.round(x), Math.round(y), 1, 1).fill({ color: 0xffe8b8, alpha: 0.25 + 0.25 * Math.sin(m[2] * 2) ** 2 }); }
    if (this.hellOn) this.updateTv();
    this.overlay.clear().rect(0, 0, this.app.screen.width, this.app.screen.height).fill({ color: 0x0b0a18, alpha: 0.18 * nf });
    if (m !== this.bgMinute) this.refreshBackground();
  }

  destroy() {
    this.stop();
    this.root.destroy({ children: true });
  }
}

/** 184차: 보이지 않는 천장에서 내려오는 엷은 빛줄기 (위는 사라지고 아래로 갈수록 넓고 밝다) */
function beamCanvas() {
  const W = 96, H = 170, c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d')!, img = g.createImageData(W, H);
  for (let y = 0; y < H; y++) {
    const v = y / (H - 1), half = 9 + v * 36, a = Math.pow(v, 1.6) * (1 - Math.pow(Math.max(0, v - 0.86) / 0.14, 2)) * 0.5;
    for (let x = 0; x < W; x++) {
      const d = Math.abs(x - W / 2 + 0.5) / half, k = d >= 1 ? 0 : Math.pow(1 - d * d, 1.5);
      const o = (y * W + x) * 4;
      img.data[o] = 255; img.data[o + 1] = 214; img.data[o + 2] = 150; img.data[o + 3] = Math.round(255 * a * k);
    }
  }
  g.putImageData(img, 0, 0);
  return c;
}
function glowCanvas() {
  const c = document.createElement('canvas');
  c.width = c.height = 300;
  const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(150, 150, 4, 150, 150, 150);
  gr.addColorStop(0, 'rgba(255,214,140,0.55)');
  gr.addColorStop(0.4, 'rgba(255,200,120,0.18)');
  gr.addColorStop(1, 'rgba(255,200,120,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 300, 300);
  return c;
}
