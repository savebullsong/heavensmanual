// 35차 천국 1층: 현실 지도를 덮어 쓰던 천국을 버리고, 구름 위에 따로 지은 넓은 세계.
// 서쪽 끝 우주새(도착) → 상점가(현실의 모든 가게 · 돈을 마음껏 꺼내는 은행) → 한가운데 거대한 천국 본청 →
// 북쪽 놀이공원 · 남쪽 동물원 · 동쪽 휴양지(수영장 · 썬베드 · 호텔 · 오락실) → 동쪽 끝 우주선 기지(환생)까지 걸어서 간다.
import { X342G } from './i342g.ts'; // 342차 식료품점 이름
import { captureText, textLayer } from './textlayer.ts';
import { TYPES, finalize, type Zone, type Building, type Prop, type InteriorInfo } from './zone.ts';
import { TW, TH, iso } from './gfx.ts';
import type { PropPic } from './propgfx.ts';
import { lang } from './i18n.ts';
import { drawTableSet, drawCart } from './isoprop.ts';

const TI = Object.fromEntries(TYPES.map((t, k) => [t, k])) as Record<(typeof TYPES)[number], number>;
export const HEAVEN_ID = 'heaven-1';
const W = 216, H = 124;

type B = Building & { pois?: { t: string; n: string; nko: string; nth: string; nen: string; c?: string }[]; att?: string };
const P = (t: string, ko: string, th: string, en: string, c?: string) => ({ t, n: en, nko: ko, nth: th, nen: en, ...(c ? { c } : {}) });
/** 상점가의 가게들 (이름은 천국의 것, 파는 것은 현실의 것) */
const SHOPS = [
  P('bank', '천상은행 본점', 'ธนาคารสวรรค์', 'Bank of Heaven'),
  P('convenience', '구름 편의점', 'ร้านสะดวกซื้อเมฆ', 'Cloud Mart'),
  P('restaurant', '천상 타이 키친', 'ครัวไทยสวรรค์', 'Celestial Thai Kitchen', 'thai'),
  P('cafe', '엔젤 커피', 'แองเจิลคอฟฟี่', 'Angel Coffee'),
  P('pharmacy', '은하 약국', 'ร้านยากาแล็กซี่', 'Galaxy Pharmacy'),
  P('restaurant', '하늘 한식당', 'ร้านอาหารเกาหลีฟ้า', 'Sky Korean Table', 'korean'),
  P('hairdresser', '날개 미용실', 'ร้านทำผมปีก', 'Wings Salon'),
  P('jewelry', '성배 보석관', 'หอเพชรจอกศักดิ์สิทธิ์', 'Grail Jewels'),
  P('massage', '솜구름 마사지', 'นวดเมฆฝ้าย', 'Cottoncloud Massage'),
  P('bar', '헤일로 바', 'เฮโลบาร์', 'Halo Bar'),
  P('restaurant', '만나 버거', 'มานาเบอร์เกอร์', 'Manna Burger', 'burger'),
  P('fitness_centre', '천상 피트니스', 'ฟิตเนสสวรรค์', 'Celestial Fitness'),
  P('department_store', '에덴 백화점', 'ห้างอีเดน', 'Eden Department Store'),
  P('hardware', '천국 공구점', 'ร้านเครื่องมือสวรรค์', 'Heaven Hardware'),
  P('bank', '구름은행', 'ธนาคารเมฆ', 'Cloud Bank'),
  P('furniture', '구름 가구점', 'ร้านเฟอร์นิเจอร์เมฆ', 'Cloud Furniture'), // 47차: 구름 위 내 오두막에 놓을 가구 (거리 칸이 열여섯이라 스시집 자리에)
  P('cafe', '무지개 디저트', 'ขนมรุ้ง', 'Rainbow Desserts', 'dessert'),
  P('antiques', '영원 골동품', 'ของเก่านิรันดร์', 'Eternity Antiques'),
];
/** 가게마다 값이 다르다 — 이름으로 정해지는 배수 (어떤 곳은 터무니없이 비싸다) */
export function heavenPriceMul(name: string): number {
  if (/보석|Jewel|เพชร|골동|Antique|ของเก่า/.test(name)) return 1000;
  return HEAVEN_PRICE_MUL; // 246차: 모든 천국 물건은 비싸다 — 콜라(17바트)가 9만 원(2,250바트) · 많이 찾은 돈을 쓰는 보람 (예전엔 가게마다 1~200배)
}
/** 246차 천국 물가: 콜라 17바트 → 2,250바트(₩90,000) */
export const HEAVEN_PRICE_MUL = 2250 / 17;

/** 52차: 천국의 지붕 빌딩 — 섬 북쪽 끝 너머 하늘에 선 배경 탑(지도 칸 밖, 그림만) · 섬 가장자리의 정문 현관(들어가는 건물) */
export const PALACE_BG = { i0: 90, j0: -14, w: 18, d: 18 };
/** 228차 천궁대: 구름 언덕의 가운데 · 병영 발자국 (정문 = 왼쪽 면 9번째 칸, 168~171 길 끝) */
export const SKYFORT_C = { i: 175, j: 7 };
export const SKYFORT = { i0: 160, j0: 1, w: 20, d: 10 };
export const PALACE_GATE = { i0: 96, j0: 4, w: 6, d: 5 };
export interface HeavenMeta { sancts: Record<'church' | 'temple' | 'mosque', number>; palace: number; base: { i: number; j: number }; ship: { i: number; j: number }; ctr: number; post: number; pools: [number, number, number, number][]; cages: { i0: number; j0: number; i1: number; j1: number; kind: 'demon' | 'beast' | 'sinner' }[]; dump: { i0: number; j0: number; i1: number; j1: number }; chicken: { i: number; j: number } }
let meta: HeavenMeta | null = null;
export const heavenMeta = () => meta;

export function heavenZone(): Zone {
  const tiles = new Uint8Array(W * H).fill(TI.void);
  const set = (i: number, j: number, t: keyof typeof TI) => { if (i >= 0 && j >= 0 && i < W && j < H) tiles[j * W + i] = TI[t]; };
  const rect = (i0: number, j0: number, i1: number, j1: number, t: keyof typeof TI) => { for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) set(i, j, t); };
  const cx = W / 2, cy = H / 2;
  // 구름섬: 가장자리가 뭉게뭉게한 긴 타원
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const a = Math.atan2(j - cy, i - cx);
    const wob = 0.06 * Math.sin(a * 5 + 1.3) + 0.04 * Math.sin(a * 11 + 0.4) + 0.03 * Math.sin(a * 17);
    const r = ((i - cx) / (cx - 3)) ** 2 + ((j - cy) / (cy - 3)) ** 2;
    if (r < 1 + wob) set(i, j, 'park');
  }
  // 52차: 천국의 지붕 빌딩은 섬 북쪽 끝 너머 하늘에 선 배경 — 그 뒤(화면 위)에 걸을 수 있는 땅이 남지 않게 깎는다
  for (let j = 0; j < PALACE_BG.j0 + PALACE_BG.d; j++) for (let i = PALACE_BG.i0 - 5 + j; i < PALACE_BG.i0 + PALACE_BG.w; i++) set(i, j, 'void');
  // 228차 천궁대: 전망대 오른쪽, 섬 끝에서 끊기던 남북 길(168~171) 너머에 구름을 더 쌓아 올린 언덕 — 그 위에 궁수 천사들의 병영
  for (let j = 1; j <= 18; j++) for (let i = 150; i <= 202; i++) {
    const a = Math.atan2(j - SKYFORT_C.j, i - SKYFORT_C.i), wob = 0.07 * Math.sin(a * 6 + 0.7) + 0.04 * Math.sin(a * 13 + 2.1);
    if (((i - SKYFORT_C.i) / 25) ** 2 + ((j - SKYFORT_C.j) / 10.5) ** 2 < 1 + wob) set(i, j, 'park');
  }
  // 246차: 천궁대 언덕과 본섬이 만나는 곳 — 둘 사이에 남은 빈 하늘 한 칸(섬 안의 구름 점)과 톱니처럼 파인 틈을 잔디로 메운다
  //   (서쪽과 북쪽 가까이에 모두 땅이 있는 빈칸 = 두 섬 사이 오목한 틈)
  { const t0 = tiles.slice(); // 원래 모양만 보고 판단 (메운 칸이 다음 줄을 또 메우며 번지지 않게)
    for (let j = 1; j <= 30; j++) for (let i = 160; i <= 210; i++) {
      if (t0[j * W + i] !== TI.void) continue;
      let west = false, north = false;
      for (let k = 1; k <= 4 && !west; k++) if (i - k >= 0 && t0[j * W + i - k] !== TI.void) west = true;
      for (let k = 1; k <= 4 && !north; k++) if (j - k >= 0 && t0[(j - k) * W + i] !== TI.void) north = true;
      if (west && north) tiles[j * W + i] = TI.park;
    } }
  // 큰길(동서) · 상점가 뒷길 · 남북 길
  rect(6, 56, W - 6, 61, 'walk');
  rect(24, 69, 90, 71, 'walk');
  for (const i of [24, 56, 128, 168]) rect(i, 14, i + 3, H - 14, 'walk');
  rect(168, SKYFORT.j0 + SKYFORT.d, 171, 14, 'walk'); // 228차: 그 길을 천궁대 정문까지 · 정문 앞 연병장
  rect(163, SKYFORT.j0 + SKYFORT.d, 176, SKYFORT.j0 + SKYFORT.d + 1, 'lot');
  // 중앙 광장 (천국 본청)
  rect(92, 34, 128, 82, 'lot');
  // 북쪽 놀이공원 · 남쪽 동물원 길
  rect(92, 12, 126, 33, 'lot'); rect(100, 24, 120, 26, 'walk');
  rect(96, 86, 124, 88, 'walk'); for (const i of [100, 110, 120]) rect(i, 86, i + 1, 110, 'walk');
  // 동쪽 휴양지: 수영장 여럿 (물가는 흰 타일 바닥)
  const pools: [number, number, number, number][] = [[134, 64, 145, 72], [150, 66, 162, 76], [134, 80, 146, 90], [152, 84, 162, 94], [134, 40, 146, 48], [150, 36, 162, 46]];
  for (const [a, b, c, d] of pools) { rect(a - 2, b - 2, c + 2, d + 2, 'lot'); rect(a, b, c, d, 'water'); }
  // 동쪽 끝 우주선 기지 — 52차: 발사대 옆 '천국 우주센터' 건물로 들어가야 환생 로비(테라스)가 나온다
  rect(198, 41, 207, 50, 'lot'); rect(168, 56, 184, 61, 'walk'); rect(184, 57, 196, 60, 'walk'); // 90차: 우주센터 둘레는 잔디, 우주선 둘레만 모래 (발사대)
  rect(20, 67, 23, 69, 'walk'); rect(20, 77, 23, 79, 'walk'); // 90차: 큰길에서 목욕탕 · 화장실 문(오른쪽 면)까지 짧은 대리석 길
  // 건물
  const buildings: B[] = [];
  // 우주새: 도착하는 문 (서쪽 끝)
  buildings.push({ i0: 16, j0: 52, w: 2, d: 2, h: 58, cat: 'ujusae', sign: 'left', color: '#ffffff' });
  // 상점가: 큰길 북쪽 줄(간판이 큰길 쪽 +j) · 뒷길 줄(간판이 뒷길 쪽 +j)
  let s = 0;
  for (let i = 28; i + 6 <= 90 && s < SHOPS.length; i += 7) {
    if (i >= 56 && i <= 59) continue;
    const big = SHOPS[s].t === 'department_store';
    buildings.push({ i0: i, j0: big ? 44 : 49, w: 6, d: big ? 12 : 7, h: big ? 190 : 84 + ((i * 7) % 5) * 18, cat: 'shop', sign: 'left', color: ['#f6f0e4', '#eef2f6', '#f8ecee', '#eef6ee', '#f4f0f8'][s % 5], pois: [SHOPS[s]] });
    s++;
  }
  for (let i = 28; i + 6 <= 90 && s < SHOPS.length; i += 7) {
    if (i >= 56 && i <= 59) continue;
    buildings.push({ i0: i, j0: 62, w: 6, d: 7, h: 78 + ((i * 5) % 4) * 20, cat: 'shop', sign: 'left', color: ['#f4f0f8', '#f6f0e4', '#eef6ee', '#eef2f6'][s % 4], pois: [SHOPS[s]] });
    s++;
  }
  // 52차: 천국의 지붕 빌딩은 광장 한가운데가 아니라 섬 북쪽 끝 너머에 선 배경(PALACE_BG). 섬 가장자리의 금빛 정문(현관)으로 들어간다
  //   (광장 한가운데 서 있으니 뒤를 걸으면 탑 위를 걷는 것처럼 보였고, 뒤쪽 놀이공원 · 오락실을 통째로 가렸다)
  const palace = buildings.length;
  buildings.push({ i0: PALACE_GATE.i0, j0: PALACE_GATE.j0, w: PALACE_GATE.w, d: PALACE_GATE.d, h: 170, cat: 'palace', sign: 'left', color: '#ffffff', pois: [P('palace', '천국의 지붕 빌딩', 'ตึกหลังคาสวรรค์', 'Roof of Heaven Building')] });
  rect(PALACE_GATE.i0 + 1, PALACE_GATE.j0 + PALACE_GATE.d, PALACE_GATE.i0 + PALACE_GATE.w - 2, 12, 'walk');
  // 놀이공원 · 오락실
  // 53차 하늘 전망 놀이공원: 섬 북쪽 가장자리를 따라 — 북동쪽 끝에 아시아티크만 한 대관람차(바퀴 너머가 하늘) · 북서쪽에 허공으로 나갔다가 돌아와 땅속 굴로 들어가는 롤러코스터 ·
  //   가장자리 산책길(망원경 · 하늘을 보는 벤치 · 유리 전망대). 타는 기능은 없다 — 보고 감상하는 곳
  buildings.push({ i0: 116, j0: 7, w: 14, d: 6, h: 500, cat: 'attraction', att: 'ferris', color: '#ffffff', pois: [P('attraction', '하늘 대관람차', 'ชิงช้าสวรรค์ฟ้า', 'Sky Ferris Wheel')] });
  buildings.push({ i0: 105, j0: 16, w: 6, d: 6, h: 220, cat: 'attraction', att: 'carousel', color: '#ffffff', pois: [P('attraction', '날개 회전목마', 'ม้าหมุนปีก', 'Winged Carousel')] });
  buildings.push({ i0: 58, j0: 1, w: 30, d: 15, h: 300, cat: 'attraction', att: 'coaster', color: '#ffffff', pois: [P('attraction', '구름 롤러코스터', 'รถไฟเหาะเมฆ', 'Cloud Coaster')] });
  // 92차: 영화관을 남서쪽으로 — 롤러코스터 앞을 넓게 비운다. 둘 다 잔디 끝(i = 92)에 맞춰 문은 남동쪽(광장 쪽) 1층 · 영화관 광고판은 그 문 위 2층
  //   스타라이트 오락실은 영화관의 남서쪽 (건물 번호는 그대로 — 자리만 옮긴다)
  buildings.push({ i0: 85, j0: 30, w: 7, d: 6, h: 96, cat: 'shop', sign: 'right', color: '#2a2440', pois: [P('amusement_arcade', '스타라이트 오락실', 'อาเขตสตาร์ไลท์', 'Starlight Arcade')] })
  ;buildings.push({ i0: 85, j0: 21, w: 7, d: 6, h: 124, cat: 'shop', sign: 'right', color: '#3a2440', pois: [P('cinema', '천국 시네마', 'โรงภาพยนตร์สวรรค์', 'Heaven Cinema')], mon: { face: 'R', a: 22.3, len: 3.4, z0: 54 } });
  // 휴양지 호텔 (큰길 북쪽)
  buildings.push({ i0: 134, j0: 50, w: 12, d: 6, h: 260, cat: 'hotel', sign: 'left', color: '#fbf6ea', pois: [P('hotel', '그랜드 헤븐 호텔', 'แกรนด์เฮเว่นโฮเต็ล', 'Grand Heaven Hotel')] });
  buildings.push({ i0: 150, j0: 50, w: 8, d: 6, h: 120, cat: 'shop', sign: 'left', color: '#eef6f4', pois: [P('bar', '풀사이드 바', 'พูลไซด์บาร์', 'Poolside Bar')] });
  // 46차 성소의 언덕 (남서쪽): 구름 대성당 · 연화 불당 · 새벽빛 모스크 — 하루 한 번 예배(안으로 들어가 앉는다)
  rect(26, 88, 92, 90, 'walk'); rect(41, 77, 41, 87, 'park'); rect(54, 77, 55, 87, 'lot');
  const sancts = {} as Record<'church' | 'temple' | 'mosque', number>;
  sancts.church = buildings.length;
  buildings.push({ i0: 29, j0: 77, w: 11, d: 10, h: 150, cat: 'sanct', att: 'church', sign: 'left', color: '#ffffff', pois: [P('place_of_worship', '구름 대성당', 'มหาวิหารเมฆ', 'Cloud Cathedral', 'church')] });
  sancts.temple = buildings.length;
  buildings.push({ i0: 42, j0: 77, w: 11, d: 10, h: 120, cat: 'sanct', att: 'temple', sign: 'left', color: '#ffffff', pois: [P('place_of_worship', '연화 불당', 'วิหารดอกบัว', 'Lotus Hall', 'temple')] });
  sancts.mosque = buildings.length;
  buildings.push({ i0: 61, j0: 77, w: 11, d: 10, h: 130, cat: 'sanct', att: 'mosque', sign: 'left', color: '#ffffff', pois: [P('place_of_worship', '새벽빛 모스크', 'มัสยิดรุ่งอรุณ', 'Mosque of Dawn', 'mosque')] });
  // 52차 천국 우체국 (성소 앞길 동쪽 끝): 기원 편지의 답장은 현실 · 천국의 우체국에서만 받는다
  const post = buildings.length;
  buildings.push({ i0: 76, j0: 80, w: 7, d: 7, h: 110, cat: 'post' as Building['cat'], att: 'heaven', sign: 'left', color: '#ffffff', pois: [P('post_office', '구름 우체국', 'ไปรษณีย์เมฆ', 'Cloud Post Office')] });
  // 소품
  // 90차 광고: 우주새 곁 광고판 빌딩(신청 창구) · 동물원 앞 커다란 광고판(건물 없이 기둥 위) · 우주센터 왼쪽 서점(2층 광고판)
  buildings.push({ i0: 17, j0: 42, w: 6, d: 6, h: 300, cat: 'billboard', color: '#f6f0e2', bb: 'L', sign: 'left', pois: [P('advertising', '광고판 빌딩', 'ตึกป้ายโฆษณา', 'Billboard Tower')] } as B);
  buildings.push({ i0: 113, j0: 84, w: 6, d: 1, h: 12, cat: 'adstand', color: '#c9a23e', mon: { face: 'L', a: 113.4, len: 5.2, z0: 30 } });
  buildings.push({ i0: 175, j0: 47, w: 7, d: 7, h: 110, cat: 'shop', sign: 'left', color: '#f4ecdc', pois: [P('books', '구름 서점', 'ร้านหนังสือเมฆ', 'Cloud Books')], mon: { face: 'L', a: 177, len: 3, z0: 56 } });
  // 90차 대중목욕탕 · 큰 공중화장실 (서쪽 큰길 아래)
  buildings.push({ ...SKYFORT, h: 210, cat: 'skyfort', sign: 'left', door: ['L', 9], color: '#f6f2ea', pois: [P('barracks', '천궁대', 'กองธนูสวรรค์', 'Sky Archers\' Keep')] } as Building); // 228차 천궁대 (정문은 남쪽 길 끝 — 왼쪽 면 9번째 칸)
  buildings.push({ i0: 9, j0: 64, w: 11, d: 9, h: 130, cat: 'hbath', sign: 'right', color: '#f4ecdc', pois: [P('public_bath', '구름 대중목욕탕', 'โรงอาบน้ำเมฆ', 'Cloud Bathhouse')] });
  buildings.push({ i0: 12, j0: 75, w: 8, d: 6, h: 90, cat: 'hwc', sign: 'right', color: '#f6f4ee', pois: [P('toilets', '구름 공중화장실', 'ห้องน้ำสาธารณะเมฆ', 'Cloud Restrooms')] });
  // 342차 구름 식료품점: 성소 앞길 남쪽 · 가운데 큰길(지옥문으로 가는 길) 서쪽 — 문은 큰길 쪽
  buildings.push({ i0: 47, j0: 93, w: 8, d: 7, h: 88, cat: 'shop', sign: 'right', color: '#eef6ea', att: 'hgrocer', pois: [P('supermarket', X342G.ko.shop.name, X342G.th.shop.name, X342G.en.shop.name)] } as unknown as B);
  rect(55, 95, 56, 98, 'walk');
  const props: Prop[] = [];
  const prop = (i: number, j: number, kind: string, o = 0) => { if (tiles[j * W + i] !== TI.water && tiles[j * W + i] !== TI.void) props.push({ i, j, kind: kind as Prop['kind'], o }); };
  // 수영장 가의 썬베드와 파라솔
  for (const [a, b, c, d] of pools) {
    // 53차: 썬베드 셋에 하나꼴로 비키니 · 수영복 차림이 누워 볕을 쬔다 (o = 1)
    for (let i = a; i <= c; i += 2) { prop(i, b - 2, i % 4 ? 'sunbed' : 'parasol', (i + b) % 3 === 1 ? 1 : 0); prop(i, d + 2, (i + 1) % 4 ? 'sunbed' : 'parasol', (i + d) % 3 === 0 ? 1 : 0); }
  }
  // 53차: 물속의 사람들 — 자유형 · 튜브 · 에어매트 · 물가에서 수다 (물 위에 바로 놓는다)
  pools.forEach(([a, b, c, d], pk) => {
    const spots: [number, number, number][] = [[a + 2 + (pk % 3), b + 2, 0], [c - 2, d - 2 - (pk % 2), 1], [Math.floor((a + c) / 2), Math.floor((b + d) / 2), 2], [a + 1, d - 1, 3], [c - 4, b + 1, pk % 2 ? 0 : 1]];
    for (const [i, j, v] of spots) if (tiles[j * W + i] === TI.water) props.push({ i, j, kind: 'swimmer' as Prop['kind'], o: v + (pk % 4) * 4 });
  });
  // 동물원: 울타리 친 우리 여섯, 우리마다 동물
  const zoo = ZOO_PENS;
  // 50차: 나무 울타리 → 끝이 뾰족한 높은 쇠창살 (감옥처럼) · 동물원 둘레도 창살로 막고 북쪽 큰길에 정문 하나
  // 51차: 둘레 창살은 걷어 냈다(길을 막는 바리케이드 같았다) — 큰길의 정문 아치만 남긴다. 우리는 모서리까지 빈틈없이 이어진다
  props.push({ i: 110, j: 89, kind: 'zoogate' as Prop['kind'], o: 0 });
  // 창살 칸: o = 반쪽 막대 묶음 (1 = −i쪽 · 2 = +i쪽 · 4 = −j쪽 · 8 = +j쪽) — 곧은 칸은 3(i) · 12(j), 모서리는 둘을 잇는다
  const pen = (a: number, b: number, a1: number, b1: number) => {
    for (let i = a; i <= a1; i++) for (const j of [b, b1]) prop(i, j, 'zoobar', i === a ? (j === b ? 2 | 8 : 2 | 4) : i === a1 ? (j === b ? 1 | 8 : 1 | 4) : 3);
    for (let j = b + 1; j < b1; j++) { prop(a, j, 'zoobar', 12); prop(a1, j, 'zoobar', 12); }
  };
  for (const [a, b, an] of zoo) {
    pen(a, b, a + 5, b + 6);
    for (let n = 0; n < (an === 'flamingo' ? 4 : 2); n++) prop(a + 2 + (n % 2) * 2, b + 2 + Math.floor(n / 2) * 2, an);
  }
  // 43차: 동물원 남쪽 줄 — 지옥에서 데려온 악마 · 괴물, 그리고 죄 지은 인간들의 우리 (사람이 걸어 다니며 구경한다)
  rect(94, 109, 124, 110, 'walk'); for (const i of [102, 112]) rect(i, 110, i + 1, 113, 'walk');
  const cages: HeavenMeta['cages'] = [];
  for (const [a, b, kind] of [[94, 112, 'demon'], [104, 112, 'beast'], [114, 112, 'sinner']] as const) {
    rect(a + 1, b + 1, a + 6, b + 5, 'park');
    pen(a, b, a + 7, b + 6);
    cages.push({ i0: a + 1, j0: b + 1, i1: a + 6, j1: b + 5, kind });
  }
  // 광장 분수 · 놀이공원 풍선 수레 · 길가 나무
  // 51차: 분수를 크게 — 둘레 여덟 칸도 막아 수반 위로 걸어 들어가지 않게
  const fountain = (i: number, j: number) => { prop(i, j, 'fountain'); for (let a2 = -1; a2 <= 1; a2++) for (let b2 = -1; b2 <= 1; b2++) if (a2 || b2) prop(i + a2, j + b2, 'fblock' as string); };
  fountain(98, 70); fountain(122, 70); fountain(98, 38); fountain(122, 38);
  // 52차: 탑이 떠난 광장 한가운데 — 날개 편 천사상과 둥근 꽃밭 (사진 찍는 자리)
  { const [i, j] = [110, 52]; prop(i, j, 'angelstatue'); for (let a2 = -2; a2 <= 2; a2++) for (let b2 = -2; b2 <= 2; b2++) if (a2 || b2) prop(i + a2, j + b2, 'fblock'); }
  for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; prop(Math.round(110 + Math.cos(a) * 6.5), Math.round(52 + Math.sin(a) * 6.5), 'flowerbed', k); }
  prop(100, 28, 'balloons'); prop(118, 28, 'balloons');
  // 가장자리 산책길: 하늘과 맞닿은 칸(바로 위가 빈 하늘)마다 번갈아 망원경 · 하늘을 보는 벤치 — 유리 전망대는 가장자리 너머로 튀어나온다
  // 90차 전망대: 대관람차 오른쪽 섬 끝 한 곳 — 넓은 유리 난간 · 망원경 셋 · 하늘을 보는 벤치 (다른 곳 망원경 · 유리 바닥은 없앰)
  { const edge: [number, number][] = [];
    for (let i = 132; i <= 150; i++) for (let j = 1; j <= 16; j++) { if (tiles[j * W + i] === TI.void || tiles[(j - 1) * W + i] !== TI.void) continue; edge.push([i, j]); break; }
    for (const [i, j] of edge) props.push({ i, j, kind: 'glassrail' as Prop['kind'], o: 0 });
    // 228차: 가장자리가 계단처럼 꺾이는 곳 — 북쪽 변 난간만 있어 위아래로 따로 떠 보였다. 꺾인 높이만큼 옆 변(동 · 서) 난간으로 잇는다
    for (let k = 0; k + 1 < edge.length; k++) {
      const [i, j] = edge[k], [i2, j2] = edge[k + 1];
      if (i2 !== i + 1 || j2 === j) continue;
      if (j2 > j) for (let jj = j; jj < j2; jj++) props.push({ i, j: jj, kind: 'glassrail' as Prop['kind'], o: 1 }); // 오른쪽이 내려앉았다: 내 칸의 동쪽 변
      else for (let jj = j2; jj < j; jj++) props.push({ i: i2, j: jj, kind: 'glassrail' as Prop['kind'], o: 2 }); // 오른쪽이 솟았다: 오른쪽 칸의 서쪽 변
    }
    // 망원경 · 벤치: 가장자리가 곧은(양옆이 같은 줄) 곳에만, 난간에서 한 칸 떨어져 (벤치가 난간에 붙어 보이던 것)
    const flat = (k: number) => k > 0 && k + 1 < edge.length && edge[k - 1][1] === edge[k][1] && edge[k + 1][1] === edge[k][1];
    let lastBench = -9;
    edge.forEach(([i, j], k) => { const m = k % 6; if (m === 1 && k < 17) prop(i, j + 1, 'telescope'); else if (m >= 3 && flat(k) && k - lastBench >= 5) { prop(i, j + 2, 'skybench'); lastBench = k; } }); }
  // 52차 후속: 길 아무 데나 흩어져 있던 손수레(장사꾼도 없이 들판 길에 덩그러니)를 걷어 내고, 사람이 모이는 다섯 자리에만 천사가 끄는 흰 수레를 둔다
  //   o = 종류 × 2 + 방향 (종류 0 만나 빵 · 1 솜구름 사탕 · 2 생명 과일 / 방향 0 = 길과 나란히 i)
  for (const st of TAXI_STOPS) prop(st.i + 1, st.j - 1, 'taxistand'); // 53차 택시 천사 정류장 표지
  for (const [i, j, kind, ax] of [[91, 57, 0, 0], [131, 57, 2, 0], [104, 87, 1, 0], [58, 89, 0, 0], [102, 19, 1, 1]] as const) prop(i, j, 'hcart', kind * 2 + ax); // 92차: 다섯째 수레는 회전목마 왼쪽으로 (그 자리엔 바이킹)
  for (let i = 8; i < W - 8; i += 6) { if ((i > 88 && i < 130) || i > 180) continue; prop(i, 55, 'tree'); prop(i + 3, 62, 'tree'); }
  // 우주선 기지: 발사대 (계단 대신) · 52차 우주센터 건물(문은 큰길 쪽) · 발사 지원탑 · 연료 탱크 · 레이더 · 유도등
  const ship = { i: 203, j: 45 }; // 90차: 깃발 곁으로
  const ctr = buildings.length;
  buildings.push({ i0: 186, j0: 47, w: 9, d: 8, h: 150, cat: 'shipctr' as Building['cat'], sign: 'left', color: '#ffffff', pois: [P('shipctr', '천국 우주센터', 'ศูนย์อวกาศสวรรค์', 'Heaven Space Center')] });
  const base = { i: 203, j: 48 }; // 246차: 환생 로비(테라스)로 가는 자리를 우주센터 문 앞(관제실 이름이 뜨는데 로비로 가던 것) → 우주선 발사대 앞으로
  for (let a2 = -1; a2 <= 1; a2++) for (let b2 = -1; b2 <= 1; b2++) prop(ship.i + a2, ship.j + b2, 'fblock'); // 우주선 밑은 지나가지 못한다
  prop(184, 66, 'radar'); prop(188, 70, 'radar'); // 248차: 추진 장치 없는 배 — H₂ 연료통은 걷는다
  for (let k = 0; k < 5; k++) { prop(199 + k * 2, 50, 'padlight'); prop(198, 41 + k * 2, 'padlight'); }
  for (const [i, j] of [[183, 44], [183, 74], [205, 44]]) prop(i, j, 'flag', i + j);
  const door = { i: 17, j: 55 };
  // 성소 앞길의 나무 · 분수
  for (let i = 30; i <= 90; i += 5) { if (i >= 55 && i <= 60) continue; prop(i, 92, 'tree'); }
  fountain(57, 84);
  // 47차 과소비의 쓰레기장 (남동쪽): 뜯지도 않은 선물 상자 · 쇼핑백 · 멀쩡한 TV · 매트리스 · 금 의자 · 샴페인 병 더미. 관리 천사가 한숨을 쉰다
  const dump = { i0: 173, j0: 80, i1: 190, j1: 97 };
  rect(dump.i0, dump.j0, dump.i1, dump.j1, 'lot'); rect(172, 58, 172, 80, 'walk');
  // 50차: 명품 가방 더미 · 귀금속 더미 · 멀쩡한 TV · 냉장고 · 세탁기가 섞인다
  // 52차: 줄 맞춘 더미가 아니라 뒤죽박죽 — 크고 작은 더미가 제멋대로 흩어지고, 낱개 쓰레기가 그 사이에 굴러다닌다. 쓰레기차가 와서 쏟고 집게 굴삭기가 집어 올린다
  props.push(...dumpHeap(dump));
  // 92차 바이킹: 회전목마 맞은편(큰길 건너) — 흰 배가 금빛 A자 다리 사이에서 흔들린다 (타는 기능은 없다 · 맨 끝에 붙여 다른 건물 번호는 그대로)
  { const vk = { i0: 105, j0: 29, w: 7, d: 5 };
    for (let k = props.length - 1; k >= 0; k--) { const q = props[k]; if (q.i >= vk.i0 - 1 && q.i <= vk.i0 + vk.w && q.j >= vk.j0 - 1 && q.j <= vk.j0 + vk.d) props.splice(k, 1); }
    buildings.push({ ...vk, h: 170, cat: 'attraction', att: 'viking', color: '#ffffff', pois: [P('attraction', '구름 바이킹', 'ไวกิ้งเมฆ', 'Cloud Viking')] } as B); }
  // 151차 작은 병원 '헤럴드 의원' (책방 남쪽 큰길 건너 잔디밭): 대머리 의사 헤럴드 — 성전환 시술 (천국은 남녀의 구별이 흐리다) · 맨 끝에 붙여 다른 건물 번호는 그대로
  { const hc = { i0: 176, j0: 63, w: 7, d: 6 };
    for (let k = props.length - 1; k >= 0; k--) { const q = props[k]; if (q.i >= hc.i0 - 1 && q.i <= hc.i0 + hc.w && q.j >= hc.j0 - 1 && q.j <= hc.j0 + hc.d) props.splice(k, 1); }
    buildings.push({ ...hc, h: 96, cat: 'shop', sign: 'left', color: '#f2f6f4', pois: [P('clinic', '헤럴드 의원', 'คลินิกเฮรัลด์', "Herald's Clinic")] }); }
  // 47차 닭 한 마리 (광장 서쪽에서 돌아다닌다)
  const chicken = { i: 88, j: 64 };
  meta = { sancts, palace, base, ship, ctr, post, pools, cages, dump, chicken };
  // 246차: 건물 안에 박힌 소품 걷어 내기 — 길가 나무 줄(j 55 · 62)이 상점 · 호텔 바닥 칸 안에 서서 벽을 뚫고 반쯤 잘려 보였다 (보석관 · 미용실 등 17곳)
  //   fblock(지나가지 못하는 칸 표시)은 그대로 둔다
  for (let k = props.length - 1; k >= 0; k--) {
    const q = props[k];
    if (q.kind === ('fblock' as Prop['kind'])) continue;
    if (buildings.some((b2) => q.i >= b2.i0 && q.i < b2.i0 + b2.w && q.j >= b2.j0 && q.j < b2.j0 + b2.d)) props.splice(k, 1);
  }
  return finalize({ id: HEAVEN_ID, W, H, tiles, buildings, props, lanes: [], door, spawn: door, heavenGen: true } as unknown as Omit<Zone, 'blocked'>);
}

/** 과소비의 쓰레기장 더미: 그 네모 안의 소품 전부 (천국 1층의 그 자리 · 308차 알약의 꿈이 같은 것을 쓴다) */
interface Dump { i0: number; j0: number; i1: number; j1: number }
function dumpHeap(d: Dump): Prop[] {
  const out: Prop[] = [], rr = rnd(5252), taken = new Set<string>();
  const prop = (i: number, j: number, kind: string, o = 0) => out.push({ i, j, kind, o } as unknown as Prop);
  const claim = (i: number, j: number, r0 = 1) => { for (let a2 = -r0; a2 <= r0; a2++) for (let b2 = -r0; b2 <= r0; b2++) taken.add(`${i + a2},${j + b2}`); };
  claim(d.i0 + 3, d.j0 + 12, 2); claim(d.i0 + 13, d.j0 + 4, 2); claim(d.i0 + 8, d.j0 + 1, 1);
  prop(d.i0 + 3, d.j0 + 12, 'garbagetruck'); prop(d.i0 + 13, d.j0 + 4, 'grabber'); prop(d.i0 + 8, d.j0 + 2, 'junkpile', 7);
  for (let n = 0; n < 320; n++) {
    const i = d.i0 + 1 + Math.floor(rr() * (d.i1 - d.i0 - 1)), j = d.j0 + 1 + Math.floor(rr() * (d.j1 - d.j0 - 1));
    if (taken.has(`${i},${j}`)) continue;
    const hh = rr();
    const kind = hh < 0.16 ? 'bagpile' : hh < 0.27 ? 'jewelpile' : hh < 0.42 ? 'appliance' : hh < 0.62 ? 'litter' : 'junkpile';
    prop(i, j, kind, Math.floor(rr() * 97)); claim(i, j, kind === 'appliance' && rr() < 0.4 ? 1 : 0);
  }
  return out;
}
/** 308차 버릴 수 없는 것: 쓰레기장만 떼어 낸 구름섬 하나 (놀이터 회상처럼 그 자리에서 깨어난다 · 나가는 문이 없다) */
export const DREAM = { me: [11, 11] as [number, number], angel: [12, 9] as [number, number] }; // 천사는 뒤 오른쪽에 — 나를 내려다보며 얼굴이 보인다
export function dumpDreamZone(name: string): Zone {
  const N = 23, tiles = new Uint8Array(N * N).fill(TI.void), d: Dump = { i0: 3, j0: 3, i1: 20, j1: 20 };
  const c = (d.i0 + d.i1 + 1) / 2;
  for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const x = Math.abs(i + 0.5 - c) / 9.9, y = Math.abs(j + 0.5 - c) / 9.9, a = Math.atan2(j - c, i - c); if (x ** 5 + y ** 5 < 1 + 0.16 * Math.sin(a * 7 + 0.8)) tiles[j * N + i] = TI.lot; }
  // 주저앉은 자리 · 천사 자리 · 둘을 가리는 앞쪽 칸은 비운다
  const [mi, mj] = DREAM.me, clear = (i: number, j: number) => { const a = i - mi, b = j - mj; return (Math.abs(a) <= 1 && Math.abs(b) <= 1) || (Math.abs(i - DREAM.angel[0]) <= 1 && Math.abs(j - DREAM.angel[1]) <= 1) || (a >= -1 && a <= 5 && b >= -1 && b <= 4 && a - b <= 4 && b - a <= 2 && a + b <= 7); };
  const props = dumpHeap(d).filter((p) => tiles[p.j * N + p.i] === TI.lot && !clear(p.i, p.j));
  const info: InteriorInfo = { kind: 'ddump', rest: true, name, floor: 'cloud', wall: '#f6f2ea', trim: '#c9a23e', exit: { i: -9, j: -9 }, furn: [], from: { b: -9, out: { i: 0, j: 0 } }, seats: [] };
  return finalize({ id: 'dream-dump', W: N, H: N, tiles, buildings: [], props, lanes: [], door: { i: mi, j: mj }, spawn: { i: mi, j: mj }, interior: info });
}

// ───────────────────────── 바닥 ─────────────────────────
const rnd = (seed: number) => { let s = seed >>> 0 || 1; return () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) ^ Math.imul(s ^ (s >>> 13), 3266489917)) >>> 0) / 4294967296; };
/** 구름 잔디 · 흰 대리석 길(금줄) · 옅은 금빛 광장 · 하늘빛 수영장 · 섬 가장자리의 뭉게구름 */
export function drawHeavenGround(z: Zone, i0: number, j0: number, chunk: number): { canvas: HTMLCanvasElement; x: number; y: number } | null {
  const i1 = Math.min(z.W, i0 + chunk), j1 = Math.min(z.H, j0 + chunk);
  const at = (i: number, j: number) => (i < 0 || j < 0 || i >= z.W || j >= z.H ? 'void' : TYPES[z.tiles[j * z.W + i]]);
  let any = false;
  for (let j = j0; j < j1 && !any; j++) for (let i = i0; i < i1; i++) if (at(i, j) !== 'void') { any = true; break; }
  if (!any) return null;
  const minX = (i0 - j1) * (TW / 2), minY = (i0 + j0) * (TH / 2);
  const c = document.createElement('canvas');
  c.width = (i1 - i0 + j1 - j0) * (TW / 2) + 2;
  c.height = (i1 - i0 + j1 - j0) * (TH / 2) + 118; // 90차: 섬 앞쪽 구름 절벽이 아래로 내려갈 자리
  const g = c.getContext('2d')!;
  const S = (x: number, y: number): [number, number] => { const [a, b] = iso(x, y); return [a - minX, b - minY]; };
  const r = rnd(11 + i0 * 131 + j0 * 977);
  const quad = (i: number, j: number, col: string) => {
    const a = S(i, j), b = S(i + 1, j), cc = S(i + 1, j + 1), d = S(i, j + 1);
    g.fillStyle = col; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(cc[0], cc[1]); g.lineTo(d[0], d[1]); g.closePath(); g.fill();
  };
  // 37차: 네모 칸이 보이지 않게 — 종류마다 한 장의 바닥(경로)으로 칠하고, 세상 좌표에 묶인 부드러운 얼룩(몇 칸에 걸친 원형 번짐)으로
  // 결을 낸다. 얼룩은 덩어리 경계 밖 몇 칸까지 그려 이웃 덩어리와 이어지게 한다
  const h2 = (i: number, j: number, s2 = 0) => { const v = Math.sin(i * 127.1 + j * 311.7 + s2 * 74.7) * 43758.5453; return v - Math.floor(v); };
  const paths: Record<string, Path2D> = { park: new Path2D(), walk: new Path2D(), lot: new Path2D(), water: new Path2D() };
  const grow = 0.012; // 칸 사이 머리카락 틈이 생기지 않게 살짝 키운다
  for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
    const t = at(i, j);
    const pth = paths[t];
    if (!pth) continue;
    const a = S(i - grow, j - grow), b = S(i + 1 + grow, j - grow), cc = S(i + 1 + grow, j + 1 + grow), d = S(i - grow, j + 1 + grow);
    pth.moveTo(a[0], a[1]); pth.lineTo(b[0], b[1]); pth.lineTo(cc[0], cc[1]); pth.lineTo(d[0], d[1]); pth.closePath();
  }
  const SKIN: Record<string, { base: string; lite: string; dark: string; amt: number }> = {
    park: { base: '#d8eac2', lite: '#eef7e0', dark: '#bcd6a2', amt: 0.42 },
    walk: { base: '#f5f2ea', lite: '#ffffff', dark: '#e2dccf', amt: 0.6 },
    lot: { base: '#f2e8cf', lite: '#fbf5e6', dark: '#e6d8b4', amt: 0.32 }, // 72차: 주황 얼룩이 스모그처럼 보여 옅게
    water: { base: '#7fd6ea', lite: '#b4ecf6', dark: '#62c2dc', amt: 0.5 },
  };
  const M = 4, STEP = 3;
  for (const t of ['park', 'walk', 'lot', 'water'] as const) {
    const sk = SKIN[t];
    g.save();
    g.clip(paths[t]);
    g.fillStyle = sk.base;
    g.fill(paths[t]);
    for (let j = Math.floor((j0 - M) / STEP) * STEP; j < j1 + M; j += STEP) for (let i = Math.floor((i0 - M) / STEP) * STEP; i < i1 + M; i += STEP) {
      const k = h2(i, j, t.length);
      const [x, y] = S(i + h2(i, j, 3) * STEP, j + h2(i, j, 4) * STEP);
      const rad = 28 + h2(i, j, 5) * 34; // 72차: 큰 번짐(46~116)이 흐릿한 연무처럼 보여 작게
      const gr = g.createRadialGradient(x, y, 0, x, y, rad);
      const col = k < 0.5 ? sk.lite : sk.dark;
      gr.addColorStop(0, col);
      gr.addColorStop(1, col + '00');
      g.globalAlpha = sk.amt * (0.35 + Math.abs(k - 0.5));
      g.fillStyle = gr;
      g.beginPath(); g.ellipse(x, y, rad, rad * 0.5, 0, 0, Math.PI * 2); g.fill();
    }
    g.globalAlpha = 1;
    // 잔 무늬 (칸 자리와 상관없이 흩뿌린다)
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
      if (at(i, j) !== t) continue;
      if (t === 'park') {
        // 솜털 같은 풀 · 드문드문 작은 꽃
        for (let q = 0; q < 4; q++) { const [x, y] = S(i + r(), j + r()); g.fillStyle = r() < 0.5 ? '#f8fcf0' : '#b2cc96'; g.fillRect(Math.round(x), Math.round(y), 1, 2); }
        if (h2(i, j, 9) < 0.12) { const [x, y] = S(i + r(), j + r()); g.fillStyle = ['#ffffff', '#f6c8d8', '#f2e28a', '#d8c8f2'][Math.floor(h2(i, j, 10) * 4)]; g.fillRect(Math.round(x), Math.round(y), 2, 2); g.fillRect(Math.round(x) - 3, Math.round(y) + 1, 2, 2); }
      } else if (t === 'walk') {
        // 대리석 결: 가늘고 길게 휘는 잿빛 금
        if (h2(i, j, 11) < 0.22) {
          const [x, y] = S(i + r(), j + r());
          g.strokeStyle = 'rgba(150,140,130,0.28)'; g.lineWidth = 0.7;
          g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 14 * (r() - 0.3), y + 6 * r(), x + 30 * r(), y - 4 + 8 * r(), x + 44 * (r() - 0.1), y + 10 * (r() - 0.5)); g.stroke();
        }
      } else if (t === 'lot') {
        for (let q = 0; q < 6; q++) { const [x, y] = S(i + r(), j + r()); g.fillStyle = r() < 0.45 ? '#fffdf6' : r() < 0.7 ? '#d8c69a' : '#c8b07a'; g.fillRect(Math.round(x), Math.round(y), 1, 1); } // 72차: 또렷한 모래알
        if (h2(i, j, 12) < 0.08) { const [x, y] = S(i + r(), j + r()); g.fillStyle = '#e8dcc0'; g.fillRect(Math.round(x) - 1, Math.round(y), 3, 2); g.fillStyle = '#fffaf0'; g.fillRect(Math.round(x) - 1, Math.round(y), 2, 1); } // 조약돌
      } else if (t === 'water') {
        for (let q = 0; q < 2; q++) { const [x, y] = S(i + r(), j + r()); g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillRect(Math.round(x), Math.round(y), 5, 1); }
      }
    }
    g.restore();
  }
  // 경계: 흰 대리석 길 가장자리의 금줄 · 수영장 흰 타일 테두리 (네 면 모두)
  const edge = (i: number, j: number, side: 0 | 1 | 2 | 3, col: string, w: number) => {
    const pts = side === 0 ? [S(i, j), S(i + 1, j)] : side === 1 ? [S(i, j), S(i, j + 1)] : side === 2 ? [S(i, j + 1), S(i + 1, j + 1)] : [S(i + 1, j), S(i + 1, j + 1)];
    g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); g.lineTo(pts[1][0], pts[1][1]); g.stroke();
  };
  for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
    const t = at(i, j);
    if (t !== 'walk' && t !== 'water') continue;
    const nb: [number, number, 0 | 1 | 2 | 3][] = [[i, j - 1, 0], [i - 1, j, 1], [i, j + 1, 2], [i + 1, j, 3]];
    for (const [a2, b2, sd] of nb) {
      const o = at(a2, b2);
      if (o === t || o === 'void') continue;
      if (t === 'walk') edge(i, j, sd, 'rgba(216,184,96,0.85)', 1);
      else edge(i, j, sd, '#ffffff', 2);
    }
  }
  // 50차 섬 가장자리 (뒤쪽 두 면): 칸 모서리가 계단처럼 각져 보이던 것 — 테두리를 따라 뭉게구름을 얹어 둥글게 감싼다
  for (let j = j0 - 1; j < j1 + 1; j++) for (let i = i0 - 1; i < i1 + 1; i++) {
    if (at(i, j) === 'void') continue;
    const sides: [number, number, [number, number], [number, number]][] = [];
    if (at(i - 1, j) === 'void') sides.push([-1, 0, [i, j], [i, j + 1]]);
    if (at(i, j - 1) === 'void') sides.push([0, -1, [i, j], [i + 1, j]]);
    if (at(i - 1, j - 1) === 'void' && at(i - 1, j) !== 'void' && at(i, j - 1) !== 'void') sides.push([-1, -1, [i, j], [i, j]]); // 안쪽으로 꺾인 모서리
    for (const [di, dj, p0, p1] of sides) {
      for (const t2 of p0[0] === p1[0] && p0[1] === p1[1] ? [0] : [0.2, 0.7]) {
        const fi = p0[0] + (p1[0] - p0[0]) * (t2 + r() * 0.1) + di * 0.12, fj = p0[1] + (p1[1] - p0[1]) * (t2 + r() * 0.1) + dj * 0.12;
        const [x, y] = S(fi, fj);
        const rx = 13 + r() * 9, ry = 6 + r() * 4;
        g.fillStyle = 'rgba(214,222,238,0.9)'; g.beginPath(); g.ellipse(x, y + 2, rx, ry, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = 'rgba(255,255,255,0.97)'; g.beginPath(); g.ellipse(x - 2, y - 1, rx * 0.85, ry * 0.8, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); g.ellipse(x + rx * 0.5, y - 3, rx * 0.45, ry * 0.55, 0, 0, Math.PI * 2); g.fill();
      }
    }
  }
  // 90차 섬 앞쪽 가장자리의 두께: 구름 절벽이 아래로 (예전엔 가장자리가 납작해 섬이 호수처럼 보였다)
  //   깊이는 꼭짓점마다 정해 이웃 칸과 이어지게 · 빛 받는 앞왼쪽 면은 밝게, 앞오른쪽 면은 그늘지게 · 아랫자락은 둥근 구름 덩이로 맺고 그 아래만 하늘로 흐려진다
  { const hh = (i: number, j: number, s2: number) => { const v = Math.sin(i * 12.9898 + j * 78.233 + s2 * 37.7) * 43758.5453; return v - Math.floor(v); };
    const dep = (vi: number, vj: number) => 54 + hh(vi, vj, 1) * 30;
    const TONE: Record<'L' | 'R', [string, string, string, string]> = { L: ['#fbfcff', '#e3e8f5', '#c7d0e8', '#aebbdc'], R: ['#e6eaf6', '#c9d1e8', '#aab5d6', '#94a2cc'] };
    const faces: [[number, number], [number, number], number, number, 'L' | 'R'][] = [];
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
      if (at(i, j) === 'void') continue;
      if (at(i, j + 1) === 'void') faces.push([S(i, j + 1), S(i + 1, j + 1), dep(i, j + 1), dep(i + 1, j + 1), 'L']);
      if (at(i + 1, j) === 'void') faces.push([S(i + 1, j), S(i + 1, j + 1), dep(i + 1, j), dep(i + 1, j + 1), 'R']);
    }
    // 절벽은 빈 하늘 칸 위에만 — 가장자리가 들쭉날쭉한 곳에서 아래 이웃 땅(다른 덩어리 포함)을 덮지 않게 빈 칸 마름모들로 오려 낸다
    g.save(); g.beginPath();
    for (let b2 = j0 - 1; b2 < j1 + 8; b2++) for (let a2 = i0 - 1; a2 < i1 + 8; a2++) {
      if (at(a2, b2) !== 'void') continue;
      const p0 = S(a2, b2), p1 = S(a2 + 1, b2), p2 = S(a2 + 1, b2 + 1), p3 = S(a2, b2 + 1);
      g.moveTo(p0[0], p0[1] - 0.5); g.lineTo(p1[0] + 0.5, p1[1]); g.lineTo(p2[0], p2[1] + 0.5); g.lineTo(p3[0] - 0.5, p3[1]); g.closePath();
    }
    g.clip();
    for (const [a, b, d0, d1, side] of faces) {
      const T = TONE[side], top = Math.min(a[1], b[1]), bot = Math.max(a[1] + d0, b[1] + d1);
      const gr = g.createLinearGradient(0, top, 0, bot);
      gr.addColorStop(0, T[0]); gr.addColorStop(0.18, T[1]); gr.addColorStop(0.7, T[2]); gr.addColorStop(1, T[3]);
      g.fillStyle = gr; g.beginPath(); g.moveTo(a[0], a[1] - 1); g.lineTo(b[0], b[1] - 1); g.lineTo(b[0], b[1] + d1); g.lineTo(a[0], a[1] + d0); g.closePath(); g.fill();
      // 결: 옅은 가로 줄 둘 (구름이 켜켜이 쌓인 층)
      for (const u of [0.34, 0.62]) { g.strokeStyle = side === 'L' ? 'rgba(150,164,204,0.28)' : 'rgba(120,136,186,0.32)'; g.lineWidth = 1; g.beginPath(); g.moveTo(a[0], a[1] + d0 * u); g.lineTo(b[0], b[1] + d1 * u); g.stroke(); }
    }
    // 아랫자락: 둥근 구름 덩이 (아랫쪽이 그늘) → 그 아래 하늘로 흐려지는 꼬리
    for (const [a, b, d0, d1, side] of faces) for (let q = 0; q < 2; q++) {
      const u = 0.25 + q * 0.5, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u + d0 + (d1 - d0) * u;
      const rx = 15 + hh(Math.round(x), Math.round(y), 3) * 7, ry = 8 + hh(Math.round(y), Math.round(x), 5) * 4;
      const pg = g.createLinearGradient(0, y - ry, 0, y + ry);
      pg.addColorStop(0, side === 'L' ? '#c4cde6' : '#a9b4d6'); pg.addColorStop(1, side === 'L' ? '#9fadd4' : '#8e9cc8');
      g.fillStyle = pg; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill();
      const fg = g.createLinearGradient(0, y + ry * 0.4, 0, y + ry + 12);
      fg.addColorStop(0, 'rgba(160,174,214,0.45)'); fg.addColorStop(1, 'rgba(190,204,236,0)');
      g.fillStyle = fg; g.beginPath(); g.ellipse(x, y + ry * 0.6, rx * 0.9, ry * 0.4 + 10, 0, 0, Math.PI); g.fill();
    }
    g.restore();
    // 위 모서리: 섬 땅과 절벽이 만나는 곳의 밝은 선 (모서리가 또렷해야 두께로 읽힌다)
    for (const [a, b] of faces) { g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
  }
  // 섬 가장자리: 아래로 흘러내리는 구름 덩이 (앞쪽 두 면)
  for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
    if (at(i, j) === 'void') continue;
    if (at(i, j + 1) === 'void' || at(i + 1, j) === 'void') {
      const [x, y] = S(i + 1, j + 1);
      for (let k = 0; k < 3; k++) {
        const rx = 10 + r() * 12, ry = 6 + r() * 6;
        g.fillStyle = k === 0 ? 'rgba(220,226,240,0.95)' : 'rgba(255,255,255,0.95)';
        g.beginPath(); g.ellipse(x - 14 + r() * 28, y + 4 + k * 4 + r() * 6, rx, ry, 0, 0, Math.PI * 2); g.fill();
      }
    }
  }
  return { canvas: c, x: minX, y: minY };
}

// ───────────────────────── 건물 ─────────────────────────
export function frame(b: Building, top: number) {
  const i1 = b.i0 + b.w, j1 = b.j0 + b.d;
  const minX = (b.i0 - j1) * (TW / 2) - 8, maxX = (i1 - b.j0) * (TW / 2) + 8;
  const minY = (b.i0 + b.j0) * (TH / 2) - top - 8, maxY = (i1 + j1) * (TH / 2) + 6;
  const c = document.createElement('canvas');
  c.width = Math.ceil(maxX - minX); c.height = Math.ceil(maxY - minY);
  const g = c.getContext('2d')!;
  const Q = (x: number, y: number, z: number): [number, number] => [(x - y) * (TW / 2) - minX, (x + y) * (TH / 2) - z - minY];
  const poly = (pts: [number, number][], col: string, a = 1) => { g.globalAlpha = a; g.fillStyle = col; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.closePath(); g.fill(); g.globalAlpha = 1; };
  const box = (x0: number, y0: number, x1: number, y1: number, z0: number, z1: number, top2: string, left: string, right: string) => {
    poly([Q(x1, y0, z0), Q(x1, y1, z0), Q(x1, y1, z1), Q(x1, y0, z1)], right);
    poly([Q(x0, y1, z0), Q(x1, y1, z0), Q(x1, y1, z1), Q(x0, y1, z1)], left);
    poly([Q(x0, y0, z1), Q(x1, y0, z1), Q(x1, y1, z1), Q(x0, y1, z1)], top2);
  };
  return { c, g, Q, poly, box, x: minX, y: minY };
}
/**
 * 171차 천국의 지붕 빌딩 (리모델링) — 바벨탑의 계단 단 대신, 밑동이 조금 벌어진 채 위로 부드럽게 좁아지는 둥근 흰 탑.
 * 세로 홈 기둥(플루팅) · 층마다 아치 창(몇은 금빛 불) · 금 띠 고리와 흰 난간 · 금빛 세로 장식 줄(작은 마름모 문장) ·
 * 정문 쪽(왼쪽 앞, 금빛 현관 뒤)의 커다란 금빛 고딕 아치 · 오른쪽 앞의 높은 스테인드글라스 창(땅에 닿지 않아 문으로 읽히지 않는다 — 92차) ·
 * 탑을 감싸는 뭉게구름 띠(뒤쪽 구름은 탑 뒤에, 앞쪽 구름은 탑 앞에) · 밑동은 두꺼운 구름 바다 속에서 솟는다(하늘에 떠 보이던 기단을 가린다) ·
 * 위에서 내려오는 옅은 빛줄기 · 높이 오를수록 하늘빛에 바래고, 맨 위는 구름과 빛 속으로 사라진다 — 꼭대기는 보이지 않는다
 */
export const PALACE_TOP = 2300;
const PAL_R0 = 9, PAL_R1 = 3;
/** 171차: 높이 z에서 탑의 반지름(칸) — 누른 자리가 탑인지 가릴 때도 같은 모양으로 */
export function palaceR(z: number): number {
  if (z < 0 || z > PALACE_TOP) return 0;
  return PAL_R1 + (PAL_R0 - PAL_R1) * Math.pow(1 - z / PALACE_TOP, 1.3);
}
export function drawHeavenPalace(b: Building) {
  const TOP = PALACE_TOP;
  // 구름 바다가 탑 밑동보다 넓게 퍼지도록 그림 틀을 사방 2칸 넓힌다
  const f = frame({ ...b, i0: b.i0 - 2, j0: b.j0 - 2, w: b.w + 4, d: b.d + 4 } as Building, TOP + 120);
  const { g, Q } = f;
  const cx = b.i0 + b.w / 2, cy = b.j0 + b.d / 2;
  const r = rnd(17101);
  const SKY = [226, 238, 252];
  const hx = (h: string) => [1, 3, 5].map((o) => parseInt(h.slice(o, o + 2), 16));
  const mix = (a: string, b2: string, k: number) => { const A = hx(a), B = hx(b2); return A.map((v, n) => Math.round(v + (B[n] - v) * k)); };
  const rgb = (c: number[], t: number, al = 1) => { const k = Math.max(0, Math.min(0.85, t)); const v = c.map((x, n) => Math.round(x + (SKY[n] - x) * k)); return al >= 1 ? `rgb(${v.join(',')})` : `rgba(${v.join(',')},${al})`; };
  const haze = (z: number) => Math.pow(Math.max(0, z) / TOP, 1.1) * 0.92;
  // 탑 겉의 한 점: φ = 0 이 화면 쪽(아래) · 음수가 왼쪽(정문 쪽 -45°) · 양수가 오른쪽
  const P = (phi: number, rad: number, z: number): [number, number] => Q(cx + rad * Math.cos(Math.PI / 4 - phi), cy + rad * Math.sin(Math.PI / 4 - phi), z);
  const RX = (rad: number) => rad * 32 * Math.SQRT2; // 화면 가로 반지름(px)
  const [X0] = Q(cx, cy, 0);
  // 빛은 왼쪽 위에서 — 밝은 쪽은 흰 대리석, 그늘은 푸르스름하게 (참고 그림처럼)
  const LIT = '#ffffff', SHADE = '#c3cfdf';
  const shade = (phi: number) => Math.max(0, Math.min(1, 0.6 + 0.4 * Math.cos(phi + 0.85)));
  const wall = (phi: number) => mix(SHADE, LIT, shade(phi));
  /** 앞쪽 반 둘레(φ: -90°→90°)의 점들 */
  const arc = (rad: number, z: number, n = 40, rev = false) => { const o: [number, number][] = []; for (let q = 0; q <= n; q++) { const t = (rev ? n - q : q) / n; o.push(P(-Math.PI / 2 + t * Math.PI, rad, z)); } return o; };
  const fillPts = (pts: [number, number][]) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.closePath(); g.fill(); };
  /** 뭉게구름: 덩이마다 그늘(아래 · 푸르스름)을 먼저 모두 깔고, 그 위에 흰 윗면을 얹어 한 덩어리로 보이게 (공처럼 하나하나 떨어져 보이지 않게) */
  type Puff = { x: number; y: number; rad: number; sx: number; al: number; t: number; front: boolean };
  const puffs: Puff[] = [];
  /** 가로로 sx배 늘인 동그라미를 그러데이션째 그린다 (그러데이션은 둥글어서, 타원만 늘이면 가장자리가 투명해져 공처럼 보였다) */
  const blob = (x: number, y: number, rad: number, sx: number, fx: number, fy: number, r0: number, stops: [number, string][]) => {
    g.save(); g.translate(x, y); g.scale(sx, 1);
    const gr = g.createRadialGradient(fx / sx, fy, r0, 0, 0, rad);
    for (const [o, c] of stops) gr.addColorStop(o, c);
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rad, 0, Math.PI * 2); g.fill(); g.restore();
  };
  const drawGroup = (ps: Puff[]) => {
    const sorted = [...ps].sort((a2, b2) => a2.y - b2.y);
    for (const p of sorted) { // 그늘 (오른쪽 아래로 조금 비켜)
      const tt = p.t * 0.5;
      blob(p.x + p.rad * 0.08, p.y + p.rad * 0.18, p.rad, p.sx, 0, 0, p.rad * 0.4, [[0, rgb([206, 218, 236], tt, p.al)], [0.86, rgb([216, 228, 243], tt, p.al)], [1, rgb([226, 236, 250], tt, 0)]]);
    }
    for (const p of sorted) { // 흰 윗면 (왼쪽 위에서 빛)
      const rr = p.rad * 0.88, tt = p.t * 0.4;
      blob(p.x, p.y - p.rad * 0.12, rr, p.sx, -rr * 0.3 * p.sx, -rr * 0.35, rr * 0.05, [[0, rgb([255, 255, 255], tt, p.al)], [0.8, rgb([250, 252, 255], tt, p.al)], [1, rgb([244, 249, 255], tt, 0)]]);
    }
  };
  /** 뭉게구름 한 무더기: 아래는 평평하게 늘어선 큰 덩이 몇 + 위로 부푼 덩이 한둘 (화면 x, y = 밑변 가운데 · w 너비 · h 높이) · flat = 납작한 줄구름 */
  const CW = f.c.width, CH = f.c.height;
  const cluster = (x: number, y: number, w: number, h: number, al: number, t: number, front: boolean, flat = false) => {
    // 171차: 그림 틀 밖으로 나가면 구름이 세로로 똑 잘려 보인다 — 틀 안으로 당기고, 그래도 넓으면 줄인다
    const pad = 0.8 * h + 24;
    w = Math.min(w, CW - 2 * pad);
    x = Math.max(w / 2 + pad, Math.min(CW - w / 2 - pad, x));
    y = Math.min(CH - 0.75 * h - 10, y);
    const nb = Math.max(2, Math.round(w / (h * (flat ? 2.2 : 1.25))));
    for (let q = 0; q < nb; q++) { const u = q / (nb - 1); puffs.push({ x: x - w / 2 + u * w + (r() - 0.5) * h * 0.25, y: y - h * 0.34 + (r() - 0.5) * h * 0.1, rad: h * (flat ? 0.42 + r() * 0.1 : 0.48 + r() * 0.12), sx: flat ? 2.4 : 1.3, al, t, front }); }
    if (flat) { if (r() < 0.6) puffs.push({ x: x + (r() - 0.5) * w * 0.4, y: y - h * 0.62, rad: h * 0.4, sx: 1.6, al, t, front }); return; }
    const nt = 1 + Math.floor(r() * 2.4);
    for (let q = 0; q < nt; q++) { const u = (q + 0.5) / nt; puffs.push({ x: x - w * 0.3 + u * w * 0.6 + (r() - 0.5) * h * 0.3, y: y - h * (0.66 + r() * 0.16), rad: h * (0.42 + r() * 0.2), sx: 1.1, al, t, front }); }
  };
  /** 탑 둘레에 구름 무더기를 둘러 놓는다 — 뒤쪽은 탑 뒤에, 앞쪽은 탑 앞에 그린다 */
  const ring = (z: number, rad: number, n: number, spread: number, wMin: number, wMax: number, hMin: number, hMax: number, zj: number, al: number, flat = false) => {
    for (let q = 0; q < n; q++) {
      const ang = (q / n) * Math.PI * 2 + r() * 0.5, rr = rad + spread * (0.15 + r() * 0.85);
      const zz = z + (r() - 0.5) * zj;
      const [x, y] = Q(cx + rr * Math.cos(ang), cy + rr * Math.sin(ang), zz);
      const phi = Math.PI / 4 - ang, front = Math.cos(phi) > -0.05, k = front ? 1 : 0.8; // 뒤쪽 무더기는 조금 작게
      cluster(x, y, (wMin + r() * (wMax - wMin)) * k, (hMin + r() * (hMax - hMin)) * k, al, haze(zz), front, flat);
    }
  };
  // 밑동의 구름 바다 (두껍게 · 넓게 · 앞쪽일수록 낮게 깔린다) — 하늘에 떠 보이던 밑바닥을 덮는다
  ring(60, PAL_R0 - 0.2, 10, 2.4, 200, 300, 100, 140, 50, 1);
  ring(20, PAL_R0 + 1, 13, 4.5, 240, 360, 120, 170, 40, 1);
  ring(-35, PAL_R0 + 2.5, 12, 5.5, 280, 420, 130, 180, 30, 1);
  // 탑 허리의 구름 띠 셋 — 탑에 바짝 붙어 한 바퀴 감기는 납작한 구름 고리 (군데군데 끊긴다 · 앞쪽 반은 탑 앞에)
  const band = (z: number, n: number, al: number) => {
    for (let q = 0; q < n; q++) {
      if (r() < 0.14) continue;
      const ang = (q / n) * Math.PI * 2 + (r() - 0.5) * 0.12, rr = palaceR(z) + 0.5 + r() * 1.1;
      const zz = z + (r() - 0.5) * 18 + Math.sin(ang * 3 + z) * 10;
      const [x, y] = Q(cx + rr * Math.cos(ang), cy + rr * Math.sin(ang), zz);
      const phi = Math.PI / 4 - ang;
      puffs.push({ x, y, rad: 18 + r() * 16, sx: 2 + r() * 0.8, al, t: haze(zz), front: Math.cos(phi) > -0.05 });
      if (r() < 0.35) puffs.push({ x: x + (r() - 0.5) * 30, y: y - 16, rad: 14 + r() * 10, sx: 1.5, al, t: haze(zz), front: Math.cos(phi) > -0.05 });
    }
  };
  band(640, 46, 0.94); band(1180, 40, 0.9); band(1640, 36, 0.86);
  // 맨 위: 두꺼운 뭉게구름 지붕이 탑 끝을 삼킨다 (꼭대기는 보이지 않는다)
  ring(TOP - 470, palaceR(TOP - 470), 12, 3, 220, 320, 80, 110, 30, 1); // 넓게 펼쳐진 구름 천장의 아랫단
  for (const [z, n, w0, w1, h0, h1] of [[TOP - 380, 11, 220, 320, 100, 140], [TOP - 270, 9, 220, 320, 110, 150], [TOP - 160, 7, 200, 280, 100, 140], [TOP - 60, 5, 160, 240, 90, 120]] as [number, number, number, number, number, number][]) ring(z, palaceR(z) - 0.6, n, 2.2, w0, w1, h0, h1, 40, 1);
  const drawPuffs = (front: boolean) => drawGroup(puffs.filter((p) => p.front === front));
  drawPuffs(false);
  // ── 탑 몸통: 높이 띠마다 가로 그러데이션(빛 → 그늘) ──
  const SEG = 36, ZTOP = TOP - 160;
  for (let z0 = -40; z0 < ZTOP; z0 += SEG) {
    const z1 = Math.min(ZTOP, z0 + SEG), rm = palaceR(Math.max(0, (z0 + z1) / 2)), t = haze((z0 + z1) / 2);
    const [xm] = P(0, rm, (z0 + z1) / 2), rxm = RX(rm);
    const gr = g.createLinearGradient(xm - rxm, 0, xm + rxm, 0);
    for (let q = 0; q <= 10; q++) { const u = q / 10, phi = Math.asin(Math.max(-1, Math.min(1, u * 2 - 1))); gr.addColorStop(u, rgb(wall(phi), t)); }
    g.fillStyle = gr;
    fillPts([...arc(palaceR(Math.min(ZTOP, z1 + 1.5)) , Math.min(ZTOP, z1 + 1.5)), ...arc(palaceR(Math.max(0, z0)), z0, 40, true)]);
  }
  // ── 세로 홈 기둥: 홈(그늘 선)과 그 옆의 밝은 모서리 ──
  const NF = 72;
  const flutes: number[] = [];
  for (let k = 0; k < NF; k++) { let phi = Math.PI / 4 - (k / NF) * Math.PI * 2; while (phi < -Math.PI) phi += Math.PI * 2; while (phi > Math.PI) phi -= Math.PI * 2; if (Math.abs(phi) < Math.PI / 2 - 0.04) flutes.push(phi); }
  flutes.sort((a2, b2) => a2 - b2);
  const vline = (phi: number, zA: number, zB: number, col: (t: number) => string, wdt: number) => {
    for (let z = zA; z < zB; z += 60) {
      const z2 = Math.min(zB, z + 60), [xa, ya] = P(phi, palaceR(z), z), [xb, yb] = P(phi, palaceR(z2), z2);
      g.strokeStyle = col(haze(z)); g.lineWidth = wdt; g.beginPath(); g.moveTo(xa, ya); g.lineTo(xb, yb); g.stroke();
    }
  };
  for (const phi of flutes) {
    const k = 0.25 + 0.75 * Math.abs(Math.sin(phi)); // 가장자리로 갈수록 홈이 촘촘히 보인다
    vline(phi, 0, ZTOP, (t) => rgb([150, 166, 190], t, 0.32 * k), 1.3);
    vline(phi + 0.012, 0, ZTOP, (t) => rgb([255, 255, 255], t, 0.55), 1);
  }
  // ── 문 · 창 자리 (창 열을 비운다) ──
  const GATE = -Math.PI / 4, GW = 0.16, GZ = 250; // 정문: 각도 · 반폭(라디안) · 높이
  const STAIN = Math.PI / 4, SW = 0.1, SZ0 = 90, SZ1 = 330; // 오른쪽 앞 높은 창
  const ORN = [GATE, 0.02, STAIN]; // 금빛 세로 장식 줄
  // ── 기둥 (세 칸마다 한 칸은 창 없이 밝은 기둥) · 층마다 아치 창 두 줄씩 ──
  const isPier = (q: number) => q % 3 === 2;
  for (let q = 0; q < flutes.length - 1; q++) {
    if (!isPier(q)) continue;
    const pa = flutes[q], pb = flutes[q + 1];
    for (let z = 0; z < ZTOP; z += 60) {
      const z2 = Math.min(ZTOP, z + 60), t = haze(z);
      g.fillStyle = rgb([255, 255, 255], t, 0.45 + 0.3 * shade((pa + pb) / 2));
      fillPts([P(pa, palaceR(z), z), P(pb, palaceR(z), z), P(pb, palaceR(z2), z2), P(pa, palaceR(z2), z2)]);
    }
  }
  const FH = 34, BAND = 6; // 층 높이 · 몇 층마다 금 띠
  for (let fl = 0, z = 34; z < ZTOP - 60; fl++, z += FH) {
    if (fl % BAND === BAND - 1) continue; // 금 띠 자리
    const t = haze(z), rad = palaceR(z);
    for (let q = 0; q < flutes.length - 1; q++) {
      if (isPier(q)) continue;
      const pa = flutes[q], pb = flutes[q + 1], phi = (pa + pb) / 2;
      if (Math.abs(phi) > 1.32) continue;
      if (z < GZ + 40 && Math.abs(phi - GATE) < GW + 0.08) continue;
      if (z > SZ0 - 30 && z < SZ1 + 40 && Math.abs(phi - STAIN) < SW + 0.06) continue;
      if (ORN.some((o) => Math.abs(phi - o) < 0.05)) continue;
      const [xa] = P(pa, rad, z), [xb] = P(pb, rad, z), [x, y] = P(phi, rad, z);
      const w = Math.abs(xb - xa) * 0.5, h = 21;
      if (w < 1.6) continue;
      const lit = r() < 0.07;
      const glass = lit ? [255, 226, 150] : mix('#93a9c2', '#c2d4e6', shade(phi));
      g.fillStyle = rgb(glass, t * (lit ? 0.6 : 1));
      g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x - w / 2, y - h + w / 2); g.arc(x, y - h + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w / 2, y); g.closePath(); g.fill();
      g.fillStyle = rgb([255, 255, 255], t, 0.75); g.fillRect(x - w / 2 - 0.5, y, w + 1, 1.4); // 창턱
    }
  }
  // ── 금 띠 고리와 흰 난간 ──
  for (let z = 34 + FH * (BAND - 1) - 4; z < ZTOP - 40; z += FH * BAND) {
    const t = haze(z), rad = palaceR(z) + 0.06;
    const [xm] = P(0, rad, z), rxm = RX(rad);
    const gr = g.createLinearGradient(xm - rxm, 0, xm + rxm, 0);
    for (let q = 0; q <= 8; q++) { const u = q / 8, phi = Math.asin(u * 2 - 1); gr.addColorStop(u, rgb(mix('#b08a2a', '#f6d77e', shade(phi)), t * 0.85)); }
    g.fillStyle = gr; fillPts([...arc(rad, z + 6), ...arc(rad, z, 40, true)]);
    g.fillStyle = rgb([255, 255, 255], t, 0.8); fillPts([...arc(rad + 0.05, z + 7.5), ...arc(rad + 0.05, z + 6, 40, true)]);
    // 난간 기둥 (짧은 세로 금)
    g.strokeStyle = rgb([255, 255, 255], t, 0.85); g.lineWidth = 1;
    const nb = Math.round(rad * 9);
    for (let q = 1; q < nb; q++) { const phi = -Math.PI / 2 + (q / nb) * Math.PI; const [x, y] = P(phi, rad + 0.05, z + 7.5); g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 6); g.stroke(); }
    g.fillStyle = rgb([255, 255, 255], t, 0.9); fillPts([...arc(rad + 0.05, z + 15, 40), ...arc(rad + 0.05, z + 13.5, 40, true)]);
  }
  // ── 금빛 세로 장식 줄 (마름모 문장) ──
  for (const o of ORN) {
    const zA = o === GATE ? GZ + 30 : o === STAIN ? SZ1 + 30 : 40;
    vline(o - 0.012, zA, ZTOP - 80, (t) => rgb([214, 172, 70], t * 0.9, 0.95), 1.6);
    vline(o + 0.012, zA, ZTOP - 80, (t) => rgb([214, 172, 70], t * 0.9, 0.95), 1.6);
    for (let z = zA + 60; z < ZTOP - 120; z += 140) {
      const [x, y] = P(o, palaceR(z), z), s2 = 5.5 * Math.max(0.4, Math.cos(o)), t = haze(z);
      g.fillStyle = rgb([238, 196, 90], t * 0.9);
      g.beginPath(); g.moveTo(x, y - 9); g.lineTo(x + s2, y); g.lineTo(x, y + 9); g.lineTo(x - s2, y); g.closePath(); g.fill();
      g.fillStyle = rgb([255, 244, 210], t); g.beginPath(); g.arc(x, y, 1.6, 0, Math.PI * 2); g.fill();
    }
  }
  /** 뾰족 아치 (고딕) — 화면에서 바로 선 모양 · 밑변 가운데 (x, y) · 반폭 hw · 높이 h */
  const pointed = (x: number, y: number, hw: number, h: number) => {
    const ys = y - h + hw * 1.6; // 아치가 시작되는 높이
    g.beginPath(); g.moveTo(x - hw, y); g.lineTo(x - hw, ys);
    g.quadraticCurveTo(x - hw, y - h + hw * 0.35, x, y - h);
    g.quadraticCurveTo(x + hw, y - h + hw * 0.35, x + hw, ys);
    g.lineTo(x + hw, y); g.closePath();
  };
  // ── 정문: 금빛 고딕 아치 (금빛 현관 뒤에서 위쪽이 솟아 보인다) ──
  {
    const rad = palaceR(0), [xa] = P(GATE - GW, rad, 0), [xb] = P(GATE + GW, rad, 0), [x, y] = P(GATE, rad, 0);
    const hw = Math.abs(xb - xa) / 2;
    g.fillStyle = '#c99d38'; pointed(x, y, hw + 9, GZ + 14); g.fill();
    g.fillStyle = '#f3d47c'; pointed(x, y, hw + 5, GZ + 8); g.fill();
    const glow = g.createLinearGradient(0, y - GZ, 0, y);
    glow.addColorStop(0, '#fff7da'); glow.addColorStop(0.5, '#ffe9a6'); glow.addColorStop(1, '#ffd774');
    g.fillStyle = glow; pointed(x, y, hw, GZ); g.fill();
    g.strokeStyle = 'rgba(201,157,56,0.85)'; g.lineWidth = 2;
    for (const du of [-0.5, 0, 0.5]) { g.beginPath(); g.moveTo(x + du * hw, y); g.lineTo(x + du * hw, y - GZ + hw * 1.7); g.stroke(); }
    g.beginPath(); g.arc(x, y - GZ + hw * 1.15, hw * 0.42, 0, Math.PI * 2); g.stroke(); // 장미창
    for (let q = 0; q < 8; q++) { const a2 = (q / 8) * Math.PI * 2, rr = hw * 0.42; g.beginPath(); g.moveTo(x, y - GZ + hw * 1.15); g.lineTo(x + Math.cos(a2) * rr, y - GZ + hw * 1.15 + Math.sin(a2) * rr); g.stroke(); }
    const halo = g.createRadialGradient(x, y - GZ * 0.45, 4, x, y - GZ * 0.45, GZ * 0.8);
    halo.addColorStop(0, 'rgba(255,240,190,0.45)'); halo.addColorStop(1, 'rgba(255,240,190,0)');
    g.fillStyle = halo; g.beginPath(); g.arc(x, y - GZ * 0.45, GZ * 0.8, 0, Math.PI * 2); g.fill();
  }
  // ── 오른쪽 앞: 높이 띄운 스테인드글라스 창 (땅에 닿지 않는다) ──
  {
    const zm = (SZ0 + SZ1) / 2, rad = palaceR(zm), [xa] = P(STAIN - SW, rad, SZ0), [xb] = P(STAIN + SW, rad, SZ0), [x, y] = P(STAIN, rad, SZ0);
    const hw = Math.abs(xb - xa) / 2, h = SZ1 - SZ0;
    g.fillStyle = '#c99d38'; pointed(x, y, hw + 5, h + 8); g.fill();
    const gl = g.createLinearGradient(0, y - h, 0, y);
    gl.addColorStop(0, '#e9f1fb'); gl.addColorStop(0.6, '#c7d9ee'); gl.addColorStop(1, '#fff1c8');
    g.fillStyle = gl; pointed(x, y, hw, h); g.fill();
    g.strokeStyle = 'rgba(190,148,52,0.9)'; g.lineWidth = 1.4;
    for (const du of [-0.33, 0.33]) { g.beginPath(); g.moveTo(x + du * hw, y); g.lineTo(x + du * hw, y - h + hw * 1.5); g.stroke(); }
    for (const zz of [0.3, 0.55]) { g.beginPath(); g.moveTo(x - hw, y - h * zz); g.lineTo(x + hw, y - h * zz); g.stroke(); }
    g.fillStyle = '#f3d47c'; g.fillRect(x - hw - 7, y, hw * 2 + 14, 4); // 창턱
  }
  // ── 위에서 내려오는 옅은 빛줄기 ──
  {
    const [, yC] = Q(cx, cy, TOP - 300), [, yM] = Q(cx, cy, 700);
    for (const [dx, w, al] of [[-0.55, 60, 0.22], [-0.15, 34, 0.16], [0.3, 70, 0.14], [0.68, 40, 0.16]] as [number, number, number][]) {
      const x = X0 + dx * RX(palaceR(1400));
      const gr = g.createLinearGradient(x - w, 0, x + w, 0);
      gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, `rgba(255,253,240,${al})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.save(); g.fillStyle = gr; g.beginPath(); g.moveTo(x - w * 0.4, yC); g.lineTo(x + w * 0.4, yC); g.lineTo(x + w, yM); g.lineTo(x - w, yM); g.closePath();
      const fadeV = g.createLinearGradient(0, yC, 0, yM); fadeV.addColorStop(0, 'rgba(0,0,0,1)'); fadeV.addColorStop(1, 'rgba(0,0,0,0)');
      g.fill(); g.restore();
    }
  }
  // ── 앞쪽 구름 (밑동의 구름 바다 · 허리 띠) — 먼저 밑동에 넓고 부드러운 구름 바닥을 한 겹 깐다 (무더기 사이로 탑 밑바닥이 비치지 않게) ──
  {
    const [x, y] = Q(cx, cy, 0), w = RX(PAL_R0) + 300, h = 170;
    const gr = g.createRadialGradient(x, y + 30, 20, x, y + 30, w);
    gr.addColorStop(0, 'rgba(250,252,255,0.98)'); gr.addColorStop(0.55, 'rgba(244,248,254,0.9)'); gr.addColorStop(1, 'rgba(236,243,252,0)');
    g.save(); g.translate(x, y + 30); g.scale(1, h / w); g.translate(-x, -(y + 30)); g.fillStyle = gr; g.beginPath(); g.arc(x, y + 30, w, 0, Math.PI * 2); g.fill(); g.restore();
  }
  drawPuffs(true);
  // 171차: 그림 틀의 왼쪽 · 오른쪽 끝은 투명하게 녹인다 (혹시 남은 구름 끝이 칼로 자른 듯 보이지 않게)
  {
    g.save(); g.globalCompositeOperation = 'destination-out';
    for (const [x0, x1] of [[0, 60], [CW, CW - 60]] as [number, number][]) { const gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(Math.min(x0, x1), 0, 60, CH); }
    g.restore();
  }
  // ── 맨 위: 구름 지붕 위로 빛기둥과 후광 (꼭대기가 보이지 않는다) ──
  {
    const zc = TOP - 330;
    const [x0] = Q(cx, cy, zc);
    const [, yTop] = Q(cx, cy, TOP + 110);
    const beam = g.createLinearGradient(x0 - 40, 0, x0 + 40, 0);
    beam.addColorStop(0, 'rgba(255,250,235,0)'); beam.addColorStop(0.5, 'rgba(255,252,240,0.42)'); beam.addColorStop(1, 'rgba(255,250,235,0)'); // 171차: 하늘 위에서 녹색 기가 돌지 않게 흰빛으로
    g.fillStyle = beam; g.fillRect(x0 - 40, 0, 80, yTop + 140);
    const halo = g.createRadialGradient(x0, yTop + 120, 4, x0, yTop + 120, 200);
    halo.addColorStop(0, 'rgba(255,248,214,0.85)'); halo.addColorStop(1, 'rgba(255,248,214,0)');
    g.fillStyle = halo; g.beginPath(); g.arc(x0, yTop + 120, 200, 0, Math.PI * 2); g.fill();
  }
  return { canvas: f.c, x: f.x, y: f.y };
}
/**
 * 69차 날개 회전목마: 둥근 나무 단(금 테 · 거울 판 장식) · 가운데 거울 기둥 · 붉은 · 흰 줄무늬 원뿔 지붕과 물결 휘장 · 휘장의 전구 ·
 * 꼭대기 금빛 날개 장식 · 금줄 꼬인 기둥에 꽂힌 목마 여덟(오르내린 높이가 저마다 다르다 — 앞발을 든 질주 자세, 작은 날개 · 안장 · 갈기 · 꼬리)
 */
function drawCarousel(f: ReturnType<typeof frame>, b: Building) {
  const { g, Q, poly } = f;
  const cx = b.i0 + b.w / 2, cy = b.j0 + b.d / 2;
  const P = (a: number, r: number, z: number) => Q(cx + Math.cos(a) * r, cy + Math.sin(a) * r, z);
  const vis = (a: number) => Math.cos(a) + Math.sin(a) > -0.05; // 바깥을 향한 면이 보이는가 (보는 쪽은 i+j)
  const N = 48;
  const ring = (r: number, z: number) => Array.from({ length: N }, (_, k) => P((k / N) * Math.PI * 2, r, z));
  const lerp = (c1: number[], c2: number[], t: number) => `rgb(${c1.map((v, k) => Math.round(v + (c2[k] - v) * t)).join(',')})`;
  const shadeOf = (a: number) => 0.5 + 0.5 * Math.sin(a + Math.PI / 4); // 오른쪽 앞이 밝다
  const band = (r: number, z0: number, z1: number, col: (a: number, k: number) => string, step = N) => {
    const order = Array.from({ length: step }, (_, k) => k).sort((p2, q2) => Math.sin(((p2 + 0.5) / step) * Math.PI * 2 + Math.PI / 4) - Math.sin(((q2 + 0.5) / step) * Math.PI * 2 + Math.PI / 4));
    for (const k of order) {
      const a0 = (k / step) * Math.PI * 2, a1 = ((k + 1) / step) * Math.PI * 2, am = (a0 + a1) / 2;
      if (!vis(am)) continue;
      poly([P(a0, r, z0), P(a1, r, z0), P(a1, r, z1), P(a0, r, z1)], col(am, k));
    }
  };
  // 그림자
  poly(ring(3.0, 0), 'rgba(120,110,140,0.22)');
  // ① 둥근 단: 옆 띠(금 테 · 거울 판) · 윗면(크림빛 나무 · 동심원)
  const R0 = 2.7;
  band(R0, 0, 11, (a) => lerp([200, 176, 120], [250, 236, 200], shadeOf(a)));
  for (let k = 0; k < 16; k++) { const a = ((k + 0.5) / 16) * Math.PI * 2; if (!vis(a)) continue; const p0 = P(a - 0.11, R0 + 0.01, 3), p1 = P(a + 0.11, R0 + 0.01, 3), p2 = P(a + 0.11, R0 + 0.01, 8), p3 = P(a - 0.11, R0 + 0.01, 8); poly([p0, p1, p2, p3], k % 2 ? '#dff0f8' : '#f8e0ea'); }
  g.strokeStyle = '#c9a23e'; g.lineWidth = 1.6; g.beginPath(); ring(R0, 11).forEach((p, k) => (k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.stroke();
  poly(ring(R0, 11), '#f4ead8');
  for (const rr of [2.2, 1.6]) { g.strokeStyle = 'rgba(184,150,90,0.55)'; g.lineWidth = 1; g.beginPath(); ring(rr, 11).forEach((p, k) => (k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.stroke(); }
  for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2, p0 = P(a, 0.6, 11), p1 = P(a, R0, 11); g.strokeStyle = 'rgba(184,150,90,0.3)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(p0[0], p0[1]); g.lineTo(p1[0], p1[1]); g.stroke(); }
  // ② 목마 여덟 — 뒤쪽 먼저 (가운데 기둥 뒤), 앞쪽은 기둥 다음
  const COLS = [{ body: '#fbf8f2', mane: '#f2d27a', saddle: '#e2566a' }, { body: '#f8d8e2', mane: '#a89ae6', saddle: '#c9a23e' }, { body: '#dcecf8', mane: '#f2d27a', saddle: '#6a8ad8' }, { body: '#f6e8cc', mane: '#e2566a', saddle: '#5aa88a' }];
  const horses = Array.from({ length: 8 }, (_, k) => { const a = ((k + 0.5) / 8) * Math.PI * 2; return { k, a, z: 36 + Math.sin(k * 1.7) * 9, d: Math.cos(a) + Math.sin(a) }; });
  const pole = (a: number, z0: number, z1: number) => {
    const [x0, y0] = P(a, 1.95, z0), [, y1] = P(a, 1.95, z1);
    g.fillStyle = '#b8902e'; g.fillRect(Math.round(x0) - 1.5, Math.round(y1), 3, Math.round(y0 - y1));
    g.fillStyle = '#fff2c0'; for (let y = y1; y < y0; y += 5) g.fillRect(Math.round(x0) - 1.5, Math.round(y), 3, 2);
  };
  const horse = (h2: { k: number; a: number; z: number }) => {
    const c = COLS[h2.k % 4];
    const tx = -Math.sin(h2.a), ty = Math.cos(h2.a); // 돌아가는 쪽 (시계 반대)
    const face = (tx - ty) >= 0 ? 1 : -1; // 화면에서 머리가 향하는 쪽
    const [x, y] = P(h2.a, 1.95, h2.z);
    const S = 1.45, X = (dx: number) => x + dx * face * S, Y = (dy: number) => y + dy * S;
    g.lineJoin = 'round'; g.lineCap = 'round';
    // 꼬리
    g.strokeStyle = c.mane; g.lineWidth = 3 * S; g.beginPath(); g.moveTo(X(-8), Y(-1)); g.quadraticCurveTo(X(-15), Y(-2), X(-14), Y(8)); g.stroke();
    // 뒷다리 (뻗음)
    g.strokeStyle = c.body; g.lineWidth = 2.6 * S;
    g.beginPath(); g.moveTo(X(-6), Y(2)); g.lineTo(X(-10), Y(9)); g.lineTo(X(-12), Y(12)); g.stroke();
    g.beginPath(); g.moveTo(X(-4), Y(3)); g.lineTo(X(-6), Y(10)); g.lineTo(X(-5), Y(13)); g.stroke();
    // 앞다리 (들어 올림)
    g.beginPath(); g.moveTo(X(6), Y(2)); g.lineTo(X(10), Y(6)); g.lineTo(X(8), Y(9)); g.stroke();
    g.beginPath(); g.moveTo(X(4), Y(3)); g.lineTo(X(9), Y(3)); g.lineTo(X(11), Y(6)); g.stroke();
    g.fillStyle = '#c9a23e'; for (const [hx, hy] of [[-12, 12], [-5, 13], [8, 9], [11, 6]]) { g.beginPath(); g.arc(X(hx), Y(hy), 1.3, 0, Math.PI * 2); g.fill(); } // 금빛 발굽
    // 몸통
    g.fillStyle = c.body; g.beginPath(); g.ellipse(x, Y(0), 9.5 * S, 5 * S, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(120,100,80,0.55)'; g.lineWidth = 0.8; g.stroke();
    // 목 · 머리
    g.fillStyle = c.body; g.beginPath(); g.moveTo(X(5), Y(-3)); g.lineTo(X(9), Y(-12)); g.lineTo(X(14), Y(-13)); g.lineTo(X(16), Y(-9)); g.lineTo(X(12), Y(-8)); g.lineTo(X(9), Y(1)); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(X(10), Y(-13)); g.lineTo(X(11), Y(-17)); g.lineTo(X(12), Y(-13)); g.closePath(); g.fill(); // 귀
    g.fillStyle = '#3a2a2a'; g.fillRect(X(12.5) - 0.7, Y(-11.5), 1.4, 1.4); // 눈
    // 갈기
    g.strokeStyle = c.mane; g.lineWidth = 2.2 * S; g.beginPath(); g.moveTo(X(5), Y(-4)); g.lineTo(X(7), Y(-8)); g.lineTo(X(8), Y(-11)); g.lineTo(X(10), Y(-14)); g.stroke();
    // 굴레 · 고삐
    g.strokeStyle = '#c9a23e'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(X(13), Y(-12)); g.lineTo(X(14), Y(-9)); g.lineTo(X(6), Y(-3)); g.stroke();
    // 안장 · 등자
    g.fillStyle = c.saddle; g.beginPath(); g.ellipse(X(-1), Y(-4.2), 4.5 * S, 2 * S, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#c9a23e'; g.fillRect(X(-1) - 0.6, Y(-3), 1.2, 6); g.fillRect(X(-1) - 1.4, Y(3), 2.8, 1.2);
    // 작은 날개 (깃 셋)
    g.fillStyle = '#ffffff'; g.strokeStyle = '#e8d6a0'; g.lineWidth = 0.7;
    for (let q = 0; q < 3; q++) { g.beginPath(); g.moveTo(X(-2), Y(-4)); g.quadraticCurveTo(X(-6 - q * 2), Y(-12 - q * 2), X(-10 - q * 2.5), Y(-9 - q * 3.5)); g.quadraticCurveTo(X(-6 - q), Y(-6 - q), X(-2), Y(-4)); g.fill(); g.stroke(); }
  };
  for (const h2 of horses.filter((h3) => h3.d < 0).sort((p2, q2) => p2.d - q2.d)) { pole(h2.a, 11, 104); horse(h2); }
  // ③ 가운데 기둥: 거울 판 · 금 띠
  const RC = 0.6;
  band(RC, 11, 104, (a, k) => (k % 2 ? lerp([196, 214, 226], [246, 250, 252], shadeOf(a)) : lerp([176, 140, 60], [242, 210, 122], shadeOf(a))), 16);
  band(RC + 0.02, 11, 16, (a) => lerp([168, 132, 52], [242, 210, 122], shadeOf(a)), 16);
  band(RC + 0.02, 98, 104, (a) => lerp([168, 132, 52], [242, 210, 122], shadeOf(a)), 16);
  for (const h2 of horses.filter((h3) => h3.d >= 0).sort((p2, q2) => p2.d - q2.d)) { pole(h2.a, 11, 104); horse(h2); }
  // ④ 지붕: 원뿔 줄무늬 (뒤에서 앞으로) · 물결 휘장 · 전구 · 꼭대기 날개
  const RR = 2.75, ZR = 114, ZT = 198, apex = Q(cx, cy, ZT);
  const segs = 24;
  const order = Array.from({ length: segs }, (_, k) => k).sort((p2, q2) => Math.sin(((p2 + 0.5) / segs) * Math.PI * 2 + Math.PI / 4) - Math.sin(((q2 + 0.5) / segs) * Math.PI * 2 + Math.PI / 4));
  for (const k of order) {
    const a0 = (k / segs) * Math.PI * 2, a1 = ((k + 1) / segs) * Math.PI * 2, sh = shadeOf((a0 + a1) / 2);
    poly([P(a0, RR, ZR), P(a1, RR, ZR), apex], k % 2 ? lerp([196, 70, 86], [240, 104, 120], sh) : lerp([220, 210, 196], [255, 252, 246], sh));
  }
  band(RR, 100, ZR, (a, k) => (k % 2 ? lerp([196, 70, 86], [240, 104, 120], shadeOf(a)) : lerp([220, 210, 196], [255, 252, 246], shadeOf(a))), segs);
  for (let k = 0; k < segs; k++) { // 물결 끝단
    const am = ((k + 0.5) / segs) * Math.PI * 2; if (!vis(am)) continue;
    const [mx, my] = P(am, RR, 100); g.fillStyle = k % 2 ? '#e2566a' : '#fbf6ee'; g.beginPath(); g.ellipse(mx, my, 6.5, 4, 0, 0, Math.PI); g.fill();
  }
  for (const zz of [100, ZR]) { g.strokeStyle = '#d9b44a'; g.lineWidth = 1.4; g.beginPath(); let first = true; for (let k = 0; k <= N; k++) { const a = (k / N) * Math.PI * 2; if (!vis(a)) { first = true; continue; } const [px, py] = P(a, RR, zz); if (first) { g.moveTo(px, py); first = false; } else g.lineTo(px, py); } g.stroke(); }
  for (let k = 0; k < segs; k++) { // 전구
    const a = (k / segs) * Math.PI * 2; if (!vis(a)) continue;
    const [lx, ly] = P(a, RR + 0.02, 107);
    const glow = g.createRadialGradient(lx, ly, 0, lx, ly, 6); glow.addColorStop(0, 'rgba(255,240,190,0.85)'); glow.addColorStop(1, 'rgba(255,240,190,0)');
    g.fillStyle = glow; g.beginPath(); g.arc(lx, ly, 6, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fffbe8'; g.beginPath(); g.arc(lx, ly, 1.5, 0, Math.PI * 2); g.fill();
  }
  // 꼭대기: 금 구슬 · 작은 금빛 날개 한 쌍 · 깃발
  const [ax, ay] = apex;
  g.fillStyle = '#c9a23e'; g.fillRect(ax - 1, ay - 10, 2, 10);
  g.fillStyle = '#f2d27a'; g.beginPath(); g.arc(ax, ay - 11, 3.2, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#fff2c0'; g.beginPath(); g.arc(ax - 1, ay - 12, 1.2, 0, Math.PI * 2); g.fill();
  for (const sd of [-1, 1]) for (let q = 0; q < 3; q++) { g.fillStyle = q ? '#f2d27a' : '#fff2c0'; g.beginPath(); g.moveTo(ax + sd * 2, ay - 11); g.quadraticCurveTo(ax + sd * (8 + q * 3), ay - 18 - q * 3, ax + sd * (13 + q * 2), ay - 14 - q * 4); g.quadraticCurveTo(ax + sd * (8 + q), ay - 12 - q, ax + sd * 2, ay - 11); g.fill(); }
  g.strokeStyle = '#c9a23e'; g.lineWidth = 1; g.beginPath(); g.moveTo(ax, ay - 14); g.lineTo(ax, ay - 26); g.stroke();
  g.fillStyle = '#e2566a'; g.beginPath(); g.moveTo(ax, ay - 26); g.lineTo(ax + 9, ay - 23.5); g.lineTo(ax, ay - 21); g.closePath(); g.fill();
}
/** 놀이공원 탈것: 대관람차 · 회전목마 · 롤러코스터 */
/** 46차: 동물원 우리 (울타리 i a..a+5 · j b..b+6) — 동물은 우리 안을 천천히 걸어 다닌다 */
export const ZOO_PENS: [number, number, string][] = [[96, 92, 'giraffe'], [104, 92, 'elephant'], [114, 92, 'lion'], [96, 102, 'zebra'], [104, 102, 'flamingo'], [114, 102, 'panda']];
export function drawAttraction(b: Building & { att?: string }) {
  const f = frame(b, b.h + 20);
  const { g, Q, box, poly } = f;
  const cx = b.i0 + b.w / 2, cy = b.j0 + b.d / 2;
  const line = (a: [number, number], c2: [number, number], col: string, w = 2) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(c2[0], c2[1]); g.stroke(); };
  if (b.att === 'viking') {
    // 92차 바이킹: 흰 대리석 승강장 · 금빛 A자 다리 두 쌍(뒤 · 앞) · 굴대 · 팔 · 흔들리다 기운 흰 배(하늘빛 띠 · 금 테 · 뱃머리 천사 · 갑판의 영혼들)
    const pz = b.h - 34, ang = 0.3, L = 36; // 굴대 높이 · 기운 각 · 한 칸 길이(px)
    box(b.i0 + 0.8, b.j0 + 0.9, b.i0 + b.w - 0.8, b.j0 + b.d - 0.9, 0, 5, '#fbf8f0', '#ece6da', '#d8d0c0');
    box(cx - 0.9, b.j0 + b.d - 0.9, cx + 0.9, b.j0 + b.d - 0.2, 0, 3, '#fbf8f0', '#e6dfcf', '#d0c8b6');
    const legs = (jj: number, back: boolean) => {
      const top = Q(cx, jj, pz);
      for (const di of [-2.5, 2.5]) { const foot = Q(cx + di, jj, 5); line(foot, top, back ? '#b8963e' : '#d9b44a', 4.5); line(foot, top, back ? '#a8862e' : '#fff0b8', 1.2); }
      const [ax, ay] = Q(cx - 1.25, jj, pz * 0.48), [bx2, by2] = Q(cx + 1.25, jj, pz * 0.48); line([ax, ay], [bx2, by2], back ? '#b8963e' : '#d9b44a', 3);
    };
    const jm = cy, jb = jm - 0.62, jf = jm + 0.62, jL0 = b.j0 + 0.55, jL1 = b.j0 + b.d - 0.55;
    legs(jL0, true);
    // 굴대 뒤쪽 절반: 뒤 다리 꼭대기 → 가운데 (배보다 먼저 그려 배 뒤에 숨는다)
    { const a = Q(cx, jL0, pz), c2 = Q(cx, jm, pz); line(a, c2, '#a8862e', 5); line(a, c2, '#e8c45a', 1.4); g.fillStyle = '#c9a23e'; g.beginPath(); g.arc(a[0], a[1], 3.2, 0, Math.PI * 2); g.fill(); }
    const P2 = (u: number, h: number, jj: number): [number, number] => { const dx = u * L, dz = h - pz; const rx = dx * Math.cos(ang) - dz * Math.sin(ang), rz = dx * Math.sin(ang) + dz * Math.cos(ang); return Q(cx + rx / L, jj, pz + rz); };
    const N = 18, topH = (u: number) => 48 + Math.pow(Math.abs(u) / 3.1, 2.6) * 30, botH = (u: number) => 12 + Math.pow(Math.abs(u) / 2.6, 2) * 12;
    const us = Array.from({ length: N + 1 }, (_, k) => -3.1 + (6.2 * k) / N), ub = Array.from({ length: N + 1 }, (_, k) => -2.6 + (5.2 * k) / N);
    const side = (jj: number) => [...us.map((u) => P2(u, topH(u), jj)), ...ub.slice().reverse().map((u) => P2(u, botH(u), jj))];
    // 팔: 굴대 → 배
    const hubB = Q(cx, jb, pz), hubF = Q(cx, jf, pz);
    for (const u of [-1.8, 1.8]) { line(hubB, P2(u, 44, jb), '#b8963e', 3); }
    poly(side(jb), '#d6cebe'); // 배 뒷면 (그늘)
    // 갑판 안쪽 (짙은 나무) · 좌석 줄 · 영혼들
    poly([...us.map((u) => P2(u, topH(u) - 3, jb)), ...us.slice().reverse().map((u) => P2(u, topH(u) - 3, jf))], '#6a4a32');
    for (let k = 0; k < 7; k++) {
      const u = -2.4 + k * 0.8;
      for (const jj of [jm - 0.25, jm + 0.25]) {
        const [sx, sy] = P2(u, topH(u) - 1, jj); g.fillStyle = '#b83a3a'; g.fillRect(Math.round(sx) - 4, Math.round(sy) - 1, 8, 3);
        const [hx, hy] = P2(u, topH(u) + 6, jj); g.fillStyle = (k + (jj > jm ? 1 : 0)) % 3 === 0 ? '#f2dcc4' : (k % 3 === 1 ? '#c89a78' : '#e8c8a8'); g.beginPath(); g.arc(hx, hy, 2.8, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#3a2a1a'; g.beginPath(); g.arc(hx, hy - 1.2, 2.8, Math.PI, Math.PI * 2); g.fill();
      }
    }
    // 배 앞면: 흰 몸 · 하늘빛 띠 · 금 테 · 짙은 금 윤곽 · 아래쪽 그늘
    const front = side(jf);
    const fg = g.createLinearGradient(0, Math.min(...front.map((p) => p[1])), 0, Math.max(...front.map((p) => p[1])));
    fg.addColorStop(0, '#ffffff'); fg.addColorStop(0.7, '#f4f0e8'); fg.addColorStop(1, '#d8d2c6');
    g.fillStyle = fg; g.beginPath(); front.forEach((p, k) => (k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill();
    const band = (h0: number, h1: number, col: string) => poly([...ub.map((u) => P2(u, botH(u) + h0, jf + 0.01)), ...ub.slice().reverse().map((u) => P2(u, botH(u) + h1, jf + 0.01))], col);
    band(16, 23, '#7ab8e8'); band(23, 25, '#f2d27a');
    g.strokeStyle = '#9a7a30'; g.lineWidth = 1.5; g.beginPath(); front.forEach((p, k) => (k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.stroke();
    g.strokeStyle = '#e8c45a'; g.lineWidth = 2.5; g.beginPath(); us.forEach((u, k) => { const p = P2(u, topH(u), jf + 0.02); k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.stroke();
    // 뱃머리 천사 (날개 편 작은 금상)
    const [fx, fy] = P2(3.25, topH(3.1) + 4, jm + 0.2);
    g.fillStyle = '#f2d27a'; g.beginPath(); g.ellipse(fx - 6, fy - 4, 6, 3, -0.6, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(fx + 5, fy - 6, 6, 3, 0.6, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(fx, fy - 7, 3.4, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#e8c45a'; g.fillRect(Math.round(fx) - 2, Math.round(fy) - 4, 4, 8);
    // 팔 (앞) · 굴대 · 앞 다리
    for (const u of [-1.8, 1.8]) line(hubF, P2(u, 44, jf), '#d9b44a', 3);
    { const c2 = Q(cx, jm, pz), a = Q(cx, jL1, pz); line(c2, a, '#c9a23e', 5); line(c2, a, '#fff0b8', 1.4); } // 굴대 앞쪽 절반 → 앞 다리 꼭대기
    legs(jL1, false);
    g.fillStyle = '#fff2c0'; g.beginPath(); g.arc(hubF[0], hubF[1], 3.5, 0, Math.PI * 2); g.fill();
  } else if (b.att === 'ferris') {
    // 53차 하늘 대관람차 (아시아티크만 하게): 바퀴는 i 방향 세로 면 — 앞뒤 두 테 · 살 · 매달린 칸 스물넷 · 양쪽 A자 다리 · 금빛 축 · 테의 전구 · 아래 승강장
    const hubZ = 270, R = 220, Rt = R / 32, cj0 = cy, gap = 0.42;
    const W3 = (t: number, jj: number, r = R): [number, number] => Q(cx + Math.cos(t) * (r / 32), jj, hubZ + Math.sin(t) * r);
    // 승강장 (계단 · 지붕)
    box(cx - 2.2, b.j0 + b.d - 1.6, cx + 2.2, b.j0 + b.d - 0.2, 0, 14, '#fbf8f0', '#ece6da', '#d8d0c0');
    for (let k = 0; k < 4; k++) box(cx - 1.2, b.j0 + b.d - 0.2 + k * 0.0, cx + 1.2, b.j0 + b.d - 0.2 + 0.18, 0, 12 - k * 3, '#fbf8f0', '#e6dfcf', '#d0c8b6');
    const leg = (s: number) => { // s = -1 뒤 · 1 앞
      const jj = cj0 + s * 1.6, top = Q(cx, cj0 + s * gap * 0.9, hubZ);
      for (const di of [-3.4, 3.4]) { const foot = Q(cx + di, jj, 0); line(foot, top, s < 0 ? '#d6cfbf' : '#f4efe4', 9); line(foot, top, s < 0 ? '#c4bca8' : '#ffffff', 3); }
      const [ax, ay] = Q(cx - 1.7, jj - s * 0.8, hubZ * 0.5), [bx2, by2] = Q(cx + 1.7, jj - s * 0.8, hubZ * 0.5); line([ax, ay], [bx2, by2], s < 0 ? '#d6cfbf' : '#f4efe4', 5);
    };
    const rim = (jj: number, col: string, w2: number) => { g.strokeStyle = col; g.lineWidth = w2; g.beginPath(); for (let k = 0; k <= 96; k++) { const p = W3((k / 96) * Math.PI * 2, jj); k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.stroke(); };
    leg(-1);
    rim(cj0 - gap, '#e2c46e', 5); rim(cj0 - gap, '#fff2c0', 1.5);
    const hb = Q(cx, cj0 - gap, hubZ), hf = Q(cx, cj0 + gap, hubZ);
    for (let k = 0; k < 24; k++) { const t = (k / 24) * Math.PI * 2; line(hb, W3(t, cj0 - gap), 'rgba(230,214,170,0.85)', 1.2); }
    // 칸 (뒤쪽 반 먼저 · 앞쪽 반 나중 — 바퀴가 칸을 가린다)
    const cols = ['#f28aa8', '#8ac8f2', '#f2d27a', '#a8e0a0', '#c8a8f2', '#f2a87a'];
    const gond = (k: number) => {
      const t = (k / 24) * Math.PI * 2, [x, y] = W3(t, cj0), gx = Math.round(x), gy = Math.round(y) + 4;
      line([gx, gy - 6], [gx, gy], '#c9a23e', 2);
      g.fillStyle = cols[k % cols.length]; g.beginPath(); g.roundRect(gx - 9, gy, 18, 17, 5); g.fill();
      g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(gx + 4, gy + 2, 4, 14);
      g.fillStyle = 'rgba(235,248,255,0.92)'; g.fillRect(gx - 6, gy + 4, 12, 6);
      g.fillStyle = '#ffffff'; g.fillRect(gx - 7, gy - 1, 14, 2);
    };
    for (let k = 0; k < 24; k++) if (Math.sin((k / 24) * Math.PI * 2) > 0) gond(k);
    for (let k = 0; k < 24; k++) if (Math.sin((k / 24) * Math.PI * 2) <= 0) gond(k);
    rim(cj0 + gap, '#f2d27a', 6); rim(cj0 + gap, '#fff6d0', 2);
    for (let k = 0; k < 24; k++) { const t = (k / 24) * Math.PI * 2; line(hf, W3(t, cj0 + gap), 'rgba(255,250,232,0.95)', 1.4); }
    for (let k = 0; k < 48; k++) { const [x, y] = W3((k / 48) * Math.PI * 2, cj0 + gap); g.fillStyle = k % 2 ? '#fff6c8' : '#ffd8f0'; g.beginPath(); g.arc(x, y, 1.6, 0, Math.PI * 2); g.fill(); } // 테의 전구
    // 축 (앞뒤를 꿴 금빛 통)
    line(hb, hf, '#b8902e', 10); line(hb, hf, '#f2d27a', 4);
    g.fillStyle = '#c9a23e'; g.beginPath(); g.ellipse(hf[0], hf[1], 13, 13, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#fff2c0'; g.beginPath(); g.ellipse(hf[0] - 3, hf[1] - 3, 5, 5, 0, 0, Math.PI * 2); g.fill();
    leg(1);
    void Rt;
  } else if (b.att === 'carousel') {
    drawCarousel(f, b);
  } else if (b.att === 'coaster') {
    // 53차 구름 롤러코스터: 승강장 → 높은 언덕 → 섬 가장자리 너머 허공으로 떨어져 → 공중 고리 → 나선 → 다시 섬 위로 낙타 등 → 땅속 굴로 들어간다.
    //   땅 위 구간은 흰 격자 기둥이 받치고, 허공 구간의 기둥은 아래 구름 속으로 사라진다. 레일 두 줄 · 침목 · 앞에서 뒤로(먼 것부터) 그린다
    const i0 = b.i0, j0 = b.j0;
    const C: [number, number, number][] = [
      [i0 + 21, j0 + 13, 8], [i0 + 15, j0 + 13, 8], [i0 + 10, j0 + 12, 30], [i0 + 6, j0 + 10, 150], [i0 + 4, j0 + 8, 255], [i0 + 4.6, j0 + 6, 262],
      [i0 + 7, j0 + 3.5, 120], [i0 + 10, j0 + 1.5, 70], [i0 + 13, j0 + 1, 95],
      [i0 + 15.5, j0 + 1.2, 175], [i0 + 17, j0 + 1.6, 230], [i0 + 16, j0 + 2.0, 200], [i0 + 15.2, j0 + 2.4, 140], [i0 + 17.5, j0 + 2.8, 92],
      [i0 + 21, j0 + 2.2, 120], [i0 + 24, j0 + 3.2, 160], [i0 + 26.5, j0 + 5.5, 140], [i0 + 25, j0 + 8, 105], [i0 + 22, j0 + 7.4, 85], [i0 + 23, j0 + 5.2, 70], [i0 + 26, j0 + 7, 60],
      [i0 + 27, j0 + 10, 110], [i0 + 28.6, j0 + 11, 70], [i0 + 29, j0 + 8.6, 30], [i0 + 28.2, j0 + 6.8, 6], [i0 + 27.6, j0 + 6.2, -18],
      // 90차: 굴 속을 지나 승강장 동쪽 굴에서 다시 나와 승강장으로 (끊겨 있던 끝과 처음을 잇는다)
      [i0 + 28.4, j0 + 9.4, -24], [i0 + 26.8, j0 + 12.8, -16], [i0 + 24.6, j0 + 13.1, -2], [i0 + 22.8, j0 + 13, 6], [i0 + 21, j0 + 13, 8],
    ];
    const cr = (p0: number, p1: number, p2: number, p3: number, t: number) => 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
    const P3: [number, number, number][] = [];
    for (let k = 0; k < C.length - 1; k++) for (let s2 = 0; s2 < 10; s2++) { const t = s2 / 10, a0 = C[Math.max(0, k - 1)], a1 = C[k], a2 = C[k + 1], a3 = C[Math.min(C.length - 1, k + 2)]; P3.push([cr(a0[0], a1[0], a2[0], a3[0], t), cr(a0[1], a1[1], a2[1], a3[1], t), cr(a0[2], a1[2], a2[2], a3[2], t)]); }
    P3.push(C[C.length - 1]);
    const isl = (i: number, j: number) => { const W0 = 216, H0 = 124, ccx = W0 / 2, ccy = H0 / 2; return ((i - ccx) / (ccx - 3)) ** 2 + ((j - ccy) / (ccy - 3)) ** 2 < 0.97; };
    // 승강장 (흰 지붕 · 금 테) · 굴 입구(땅속으로)
    box(i0 + 14.6, j0 + 12.4, i0 + 21.6, j0 + 14.2, 0, 10, '#ece6da', '#ddd6c8', '#cfc8b8');
    // 레일 그리기: 마디마다 깊이(i+j) 순서로 · 받침 기둥 · 침목 · 레일 둘
    type Seg = { a: [number, number, number]; c: [number, number, number]; d: number };
    const segs: Seg[] = [];
    for (let k = 0; k + 1 < P3.length; k++) segs.push({ a: P3[k], c: P3[k + 1], d: (P3[k][0] + P3[k][1] + P3[k + 1][0] + P3[k + 1][1]) / 2 });
    segs.sort((x, y) => x.d - y.d);
    // 90차: 승강장 동쪽 굴 (열차가 땅속에서 다시 나오는 곳) — 레일보다 먼저 그려 레일이 그 어둠에서 나온다
    { const tc = Q(i0 + 24.9, j0 + 13.1, 0); g.fillStyle = '#7a7266'; g.beginPath(); g.ellipse(tc[0], tc[1] - 8, 20, 20, 0, Math.PI, 0); g.lineTo(tc[0] + 20, tc[1] + 4); g.lineTo(tc[0] - 20, tc[1] + 4); g.fill(); g.fillStyle = '#1e1a16'; g.beginPath(); g.ellipse(tc[0], tc[1] - 6, 13, 13, 0, Math.PI, 0); g.lineTo(tc[0] + 13, tc[1] + 4); g.lineTo(tc[0] - 13, tc[1] + 4); g.fill(); g.fillStyle = '#a8a094'; for (let k = 0; k < 7; k++) { const a = Math.PI + (k / 6) * Math.PI; g.fillRect(Math.round(tc[0] + Math.cos(a) * 17) - 3, Math.round(tc[1] - 8 + Math.sin(a) * 17) - 2, 6, 4); } }
    for (const sg of segs) {
      const [ai, aj, az] = sg.a, [ci, cj, cz] = sg.c;
      if (az < 0 && cz < 0) continue; // 땅속
      const k0 = Math.round((ai + aj) * 3);
      // 71차: 받침은 두 다리 + X자 버팀 (땅 위 흰 격자) · 허공은 두 은빛 다리가 구름 속으로 흐려진다
      const di = ci - ai, dj = cj - aj, L0 = Math.hypot(di, dj) || 1, ni = -dj / L0 * 0.13, nj = di / L0 * 0.13;
      if (k0 % 3 === 0 && az > 20) {
        const on = isl(ai, aj), la: [number, number] = [ai + ni * 1.5, aj + nj * 1.5], lb: [number, number] = [ai - ni * 1.5, aj - nj * 1.5];
        if (on) {
          for (const [li, lj] of [la, lb]) { const foot = Q(li, lj, 0), top = Q(li, lj, az - 4); line(foot, top, '#e8e2d4', 3); line([foot[0] + 1, foot[1]], [top[0] + 1, top[1]], '#fbf8f0', 1); }
          for (let z = 16, n = 0; z < az - 14; z += 22, n++) { const A = Q(la[0], la[1], z), B = Q(lb[0], lb[1], z + 22 > az - 4 ? az - 4 : z + 22), A2 = Q(la[0], la[1], z + 22 > az - 4 ? az - 4 : z + 22), B2 = Q(lb[0], lb[1], z); line(A, B, '#d8d0c0', 1); line(B2, A2, '#d8d0c0', 1); line(A, B2, '#cfc8b8', 1.5); }
          const f1 = Q(la[0], la[1], 0), f2 = Q(lb[0], lb[1], 0); g.fillStyle = '#d0c8b6'; g.fillRect(Math.round(f1[0]) - 3, Math.round(f1[1]) - 1, 6, 3); g.fillRect(Math.round(f2[0]) - 3, Math.round(f2[1]) - 1, 6, 3);
        } else {
          for (const [li, lj] of [la, lb]) { const top = Q(li, lj, az - 4), foot = Q(li, lj, -120); const gr = g.createLinearGradient(0, top[1], 0, foot[1]); gr.addColorStop(0, 'rgba(226,232,242,0.95)'); gr.addColorStop(1, 'rgba(226,232,242,0)'); g.strokeStyle = gr; g.lineWidth = 3; g.beginPath(); g.moveTo(top[0], top[1]); g.lineTo(foot[0], foot[1]); g.stroke(); }
          for (let z = az - 26, n = 0; z > az - 100 && n < 3; z -= 24, n++) { const A = Q(la[0], la[1], z), B = Q(lb[0], lb[1], z + 20); g.strokeStyle = `rgba(214,220,232,${0.8 - n * 0.25})`; g.lineWidth = 1; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke(); }
        }
      }
      // 레일 바탕 (흰 판 · 가까운 쪽 아래로 두께) · 침목 · 금빛 레일 둘
      const za = Math.max(az, 0), zc = Math.max(cz, 0);
      const r1a = Q(ai + ni, aj + nj, za), r1c = Q(ci + ni, cj + nj, zc), r2a = Q(ai - ni, aj - nj, za), r2c = Q(ci - ni, cj - nj, zc);
      const [na, nc] = ni + nj > 0 ? [r1a, r1c] : [r2a, r2c];
      poly([na, nc, [nc[0], nc[1] + 5], [na[0], na[1] + 5]], '#c4b894');
      poly([r1a, r1c, r2c, r2a], '#f4efe4');
      g.strokeStyle = '#8a7a5a'; g.lineWidth = 2; g.beginPath(); g.moveTo(r1a[0], r1a[1]); g.lineTo(r2a[0], r2a[1]); g.stroke();
      line(r1a, r1c, '#c89a34', 3); line(r2a, r2c, '#f2d27a', 3);
      line([r1a[0], r1a[1] - 1], [r1c[0], r1c[1] - 1], '#fff2c0', 1);
    }
    // 71차: 승강장 지붕은 레일 다음에 (열차가 지붕 밑으로 들어간다) — 기둥 · 금 처마띠 · 작은 깃발
    for (const pi of [15, 18, 21]) for (const pj of [j0 + 12.5, j0 + 13.9]) box(i0 + pi - 0.1, pj, i0 + pi + 0.15, pj + 0.25, 10, 40, '#fbf8f0', '#ece6da', '#d8d0c0');
    box(i0 + 14.4, j0 + 12.2, i0 + 21.8, j0 + 14.4, 40, 46, '#fbf8f0', '#d9b04a', '#b8902e');
    box(i0 + 14.3, j0 + 12.1, i0 + 21.9, j0 + 14.5, 46, 48, '#ffffff', '#e8c86a', '#c8a040');
    for (let k = 0; k < 8; k++) { const [x, y] = Q(i0 + 14.6 + k, j0 + 14.5, 48); g.fillStyle = '#e8e2d4'; g.fillRect(Math.round(x), Math.round(y) - 14, 1, 14); g.fillStyle = k % 2 ? '#e83a4a' : '#8ac8f2'; g.beginPath(); g.moveTo(x + 1, y - 14); g.lineTo(x + 8, y - 11); g.lineTo(x + 1, y - 8); g.fill(); }
    // 굴 입구: 땅에 묻힌 돌 아치 · 안은 어둡다 (레일이 그 속으로 사라진다)
    { const tc = Q(i0 + 27.9, j0 + 6.5, 0); /* 굴은 동쪽 끝 — 가게 지붕 뒤에 가리지 않는 자리 */ g.fillStyle = '#7a7266'; g.beginPath(); g.ellipse(tc[0], tc[1] - 8, 22, 22, 0, Math.PI, 0); g.lineTo(tc[0] + 22, tc[1] + 4); g.lineTo(tc[0] - 22, tc[1] + 4); g.fill(); g.fillStyle = '#1e1a16'; g.beginPath(); g.ellipse(tc[0], tc[1] - 6, 15, 15, 0, Math.PI, 0); g.lineTo(tc[0] + 15, tc[1] + 4); g.lineTo(tc[0] - 15, tc[1] + 4); g.fill(); g.fillStyle = '#a8a094'; for (let k = 0; k < 7; k++) { const a = Math.PI + (k / 6) * Math.PI; g.fillRect(Math.round(tc[0] + Math.cos(a) * 19) - 3, Math.round(tc[1] - 8 + Math.sin(a) * 19) - 2, 6, 4); } }
    // 열차: 높은 언덕 꼭대기에 막 걸린 빨간 칸 다섯 — 칸은 레일 기울기를 따라 눕고, 탄 사람들은 두 팔을 든다
    for (let k = 4; k >= 0; k--) {
      const p = P3[38 + k * 2], q = P3[39 + k * 2]; if (!p || !q) continue;
      const a = Q(p[0], p[1], p[2] + 3), c2 = Q(q[0], q[1], q[2] + 3), L1 = Math.hypot(c2[0] - a[0], c2[1] - a[1]) || 1, dx = (c2[0] - a[0]) / L1, dy = (c2[1] - a[1]) / L1;
      const A: [number, number] = [a[0] - dx * 8, a[1] - dy * 8], B: [number, number] = [a[0] + dx * 8, a[1] + dy * 8];
      poly([A, B, [B[0], B[1] - 10], [A[0], A[1] - 10]], '#c82a3a');
      poly([A, B, [B[0], B[1] - 4], [A[0], A[1] - 4]], '#9a1a2a');
      line([A[0], A[1] - 10], [B[0], B[1] - 10], '#ffffff', 2);
      if (k === 4) poly([B, [B[0] + dx * 4, B[1] + dy * 4 - 3], [B[0], B[1] - 10]], '#e0b850');
      for (const t of [-3.5, 3.5]) { const hx = a[0] + dx * t, hy = a[1] + dy * t - 14; g.fillStyle = '#ffd8a8'; g.fillRect(Math.round(hx) - 2, Math.round(hy), 4, 4); g.fillStyle = k % 2 ? '#5a3a24' : '#e8c86a'; g.fillRect(Math.round(hx) - 2, Math.round(hy) - 1, 4, 2); line([hx - 2, hy + 3], [hx - 4, hy - 5], '#ffd8a8', 1.2); line([hx + 2, hy + 3], [hx + 4, hy - 5], '#ffd8a8', 1.2); }
    }
  }
  return { canvas: f.c, x: f.x, y: f.y };
}

// ───────────────────────── 소품 ─────────────────────────
/** 53차 천국 택시 천사 정류장: 시작 지점 · 천국의 지붕 빌딩 앞 · 종교시설 구역 · 쓰레기장 (서로 오간다) */
export const TAXI_STOPS: { key: 'start' | 'palace' | 'sanct' | 'dump' | 'zoo' | 'shipctr'; i: number; j: number }[] = [{ key: 'start', i: 22, j: 57 }, { key: 'palace', i: 103, j: 12 }, { key: 'sanct', i: 44, j: 89 }, { key: 'zoo', i: 106, j: 87 }, { key: 'shipctr', i: 178, j: 59 }, { key: 'dump', i: 178, j: 99 }]; // 90차: 동물원 · 우주센터 앞
/** 52차 후속: 천국 수레 종류 (prop o >> 1) */
export const HCART_KINDS = ['manna', 'cotton', 'fruit'] as const;
const HCART_GOODS = ['manna', 'cotton', 'lifefruit'] as const;
export const HEAVEN_PROPS = new Set(['glassrail', 'sunbed', 'parasol', 'giraffe', 'elephant', 'lion', 'zebra', 'flamingo', 'panda', 'fountain', 'balloons', 'icecream', 'junkpile', 'chicken', 'zoobar', 'zoogate', 'bagpile', 'jewelpile', 'appliance', 'fblock', 'angelstatue', 'flowerbed', 'gantry', 'fueltank', 'radar', 'padlight', 'flag', 'garbagetruck', 'grabber', 'litter', 'hcafe', 'hcart', 'taxistand', 'telescope', 'skybench', 'skydeck', 'swimmer']);
function pic(w: number, h: number, ax: number, ay: number, draw: (R: (x: number, y: number, w: number, h: number, c: string) => void, g: CanvasRenderingContext2D) => void): PropPic {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d')!;
  const texts = captureText(g); // 175차: 동물원 표지 같은 글씨는 고해상도 판으로
  const R = (x: number, y: number, ww: number, hh: number, col: string) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(ww), Math.round(hh)); };
  draw(R, g);
  return { canvas: c, ax: ax / w, ay: ay / h, txt: textLayer(texts) };
}
/** 50차 동물 그림 도우미: 채운 다각형 + 윤곽선 · 다리 (위가 굵고 아래가 가는 기둥 + 발굽) · 무늬 얼룩 */
function shape(g: CanvasRenderingContext2D, pts: [number, number][], fill: string, line: string) {
  g.beginPath(); pts.forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath();
  g.fillStyle = fill; g.fill(); g.strokeStyle = line; g.lineWidth = 1.5; g.lineJoin = 'round'; g.stroke();
}
function leg(g: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, w: number, fill: string, line: string) {
  shape(g, [[x0 - w / 2, y0], [x0 + w / 2, y0], [x1 + w * 0.35, y1 - 3], [x1 - w * 0.35, y1 - 3]], fill, line);
  g.fillStyle = line; g.fillRect(Math.round(x1 - w * 0.45), y1 - 4, Math.round(w * 0.9) + 1, 4);
}
function patch(g: CanvasRenderingContext2D, x: number, y: number, r: number, col: string) {
  g.fillStyle = col; g.beginPath();
  for (let k = 0; k < 7; k++) { const a = (k / 7) * Math.PI * 2, rr = r * (0.75 + ((Math.sin(x * 3.1 + y * 1.7 + k * 2.3) + 1) / 2) * 0.45); g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.85); }
  g.closePath(); g.fill();
}
function footShadow(g: CanvasRenderingContext2D, pts: [number, number][], a = 0.26, dx = 3, dy = 1.5) {
  g.save(); g.filter = 'blur(1.4px)'; g.fillStyle = `rgba(60,48,30,${a})`;
  g.beginPath(); pts.forEach(([x, y], n) => (n ? g.lineTo(x + dx, y + dy) : g.moveTo(x + dx, y + dy))); g.closePath(); g.fill();
  g.filter = 'blur(0.6px)'; g.fillStyle = `rgba(40,30,20,${a * 1.1})`; g.beginPath(); pts.forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill();
  g.restore();
}
/** 53차 썬베드에 누운 사람 (발은 왼쪽 아래 · 머리는 등받이) — 살은 둥근 명암, 비키니/수영 반바지 */
function sunbather(g: CanvasRenderingContext2D, v: number) {
  const sk = ['#f0cfb4', '#d8a882', '#a8744e'][v % 3], skd = ['#d8b094', '#b88a66', '#865a3a'][v % 3];
  const suit = ['#e8325a', '#2ab0c8', '#f2c230', '#1e2a4a', '#ff7a3a'][(v * 3 + 1) % 5], fem = v % 2 === 0;
  const st = (pts: [number, number][], w: number, c: string) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
  g.fillStyle = 'rgba(80,60,40,0.14)'; g.beginPath(); g.ellipse(27, 22, 15, 3, -0.3, 0, Math.PI * 2); g.fill(); // 몸이 썬베드에 드리운 그림자
  st([[10, 20.5], [20, 21.5], [27, 20.5]], 3.4, skd); st([[10, 19.5], [20, 20.5], [27, 19.6]], 2.6, sk); // 다리 둘 (겹쳐 뻗음)
  st([[12, 22], [21, 22.6], [27, 21.4]], 3, skd); st([[12, 21.3], [21, 21.8], [27, 20.8]], 2.2, sk);
  const tg = g.createLinearGradient(27, 16, 31, 24); tg.addColorStop(0, sk); tg.addColorStop(1, skd);
  g.fillStyle = tg; g.beginPath(); g.moveTo(26, 18.6); g.quadraticCurveTo(33, 14.4, 40, 12.6); g.lineTo(41.5, 16.6); g.quadraticCurveTo(34, 19.6, 27, 22.4); g.closePath(); g.fill(); // 몸통 (등받이로 비스듬히)
  g.fillStyle = suit; g.beginPath(); g.moveTo(26, 18.6); g.lineTo(30, 17); g.lineTo(31, 20.6); g.lineTo(27, 22.4); g.closePath(); g.fill(); // 아랫도리 · 반바지
  if (fem) { g.beginPath(); g.moveTo(35.4, 14.4); g.lineTo(38.4, 13.2); g.lineTo(39.4, 16.6); g.lineTo(36.4, 17.6); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(36, 14, 2, 1); } // 비키니 윗도리
  st([[33, 19.4], [29, 22.6], [25, 23.4]], 1.8, skd); // 팔 (몸 옆에 내려놓음)
  const hg = g.createRadialGradient(42.3, 9.6, 0.6, 43, 10.6, 4); hg.addColorStop(0, sk); hg.addColorStop(1, skd);
  g.fillStyle = hg; g.beginPath(); g.arc(43, 10.6, 3.4, 0, Math.PI * 2); g.fill(); // 머리
  g.fillStyle = ['#2a1e16', '#6a4a2a', '#e8d098', '#141012'][v % 4]; g.beginPath(); g.arc(43.6, 9.8, 3.6, Math.PI * 1.05, Math.PI * 2.1); g.fill(); if (fem) { g.beginPath(); g.ellipse(46, 12, 1.8, 3.6, -0.3, 0, Math.PI * 2); g.fill(); } // 머리카락
  g.fillStyle = '#141414'; g.fillRect(40.6, 10.4, 4, 1.2); // 선글라스
}
export function heavenProp(kind: string, v: number, o = 0): PropPic {
  const E = (g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, col: string) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); };
  switch (kind) {
    case 'sunbed': return pic(52, 30, 26, 22, (R, g) => {
      E(g, 26, 24, 22, 6, 'rgba(0,0,0,0.12)');
      g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(6, 22); g.lineTo(32, 26); g.lineTo(46, 19); g.lineTo(20, 15); g.closePath(); g.fill();
      g.fillStyle = ['#7ac8e8', '#f2a8b8', '#f2d27a'][v % 3]; g.beginPath(); g.moveTo(9, 20); g.lineTo(30, 23.5); g.lineTo(40, 18); g.lineTo(19, 15); g.closePath(); g.fill();
      g.fillStyle = '#f6f2ea'; g.beginPath(); g.moveTo(32, 26); g.lineTo(46, 19); g.lineTo(46, 9); g.lineTo(36, 14); g.closePath(); g.fill();
      R(8, 22, 2, 4, '#d8d0c0'); R(30, 25, 2, 4, '#d8d0c0'); R(44, 19, 2, 4, '#d8d0c0');
      if (o === 1) sunbather(g, v);
    });
    case 'parasol': return pic(56, 70, 28, 64, (R, g) => {
      E(g, 28, 64, 18, 5, 'rgba(0,0,0,0.12)');
      R(27, 18, 2, 46, '#e8e0d0');
      for (let k = 0; k < 8; k++) { const a0 = (k / 8) * Math.PI * 2, a1 = ((k + 1) / 8) * Math.PI * 2; g.fillStyle = k % 2 ? '#ffffff' : ['#f28aa8', '#7ac8e8', '#f2c84a'][v % 3]; g.beginPath(); g.moveTo(28, 6); g.lineTo(28 + Math.cos(a0) * 26, 20 + Math.sin(a0) * 9); g.lineTo(28 + Math.cos(a1) * 26, 20 + Math.sin(a1) * 9); g.closePath(); g.fill(); }
    });
    // 50차 동물을 크게 · 윤곽선 · 그늘 (오른쪽을 본다 — 걸을 때 뒤집힌다)
    case 'giraffe': return pic(76, 156, 34, 150, (_R, g) => {
      E(g, 34, 150, 20, 5, 'rgba(0,0,0,0.16)');
      const Y = '#ecbc5c', S = '#9a5a22', O = '#5a3412', D = '#c8964a';
      leg(g, 20, 98, 18, 148, 4, D, O); leg(g, 27, 100, 28, 148, 4, Y, O); leg(g, 42, 98, 44, 148, 4, D, O); leg(g, 49, 96, 50, 148, 4, Y, O);
      shape(g, [[12, 92], [16, 80], [34, 76], [50, 80], [56, 92], [50, 104], [30, 106], [16, 102]], Y, O);
      shape(g, [[44, 84], [50, 76], [58, 30], [64, 22], [70, 26], [66, 36], [58, 84], [52, 92]], Y, O);
      g.strokeStyle = '#8a4a1a'; g.lineWidth = 3; g.beginPath(); g.moveTo(52, 80); g.lineTo(59, 30); g.stroke(); // 갈기
      shape(g, [[58, 22], [64, 14], [74, 16], [76, 22], [72, 26], [62, 28]], Y, O);
      g.fillStyle = O; g.fillRect(62, 8, 2, 7); g.fillRect(66, 8, 2, 7); E(g, 63, 8, 2, 1.6, '#3a200c'); E(g, 67, 8, 2, 1.6, '#3a200c');
      E(g, 60, 18, 3, 1.6, D); E(g, 69, 19, 1.4, 1.4, '#1a0e06'); E(g, 75, 22, 1.2, 1, '#3a200c');
      for (const [x, y, r] of [[22, 86, 4], [32, 82, 4.5], [42, 86, 4], [28, 94, 4], [40, 96, 3.6], [18, 96, 3], [50, 90, 3], [54, 70, 3], [55, 56, 2.8], [57, 42, 2.4], [53, 80, 2.6]] as [number, number, number][]) patch(g, x, y, r, S);
      g.strokeStyle = O; g.lineWidth = 1.5; g.beginPath(); g.moveTo(13, 92); g.quadraticCurveTo(6, 104, 8, 114); g.stroke(); E(g, 8, 116, 2, 3, '#3a200c');
    });
    case 'elephant': return pic(124, 100, 60, 94, (_R, g) => {
      E(g, 60, 94, 40, 7, 'rgba(0,0,0,0.16)');
      const C = '#a2a2ae', D = '#7e7e8c', L2 = '#c0c0cc', O = '#3e3e48';
      for (const [x, c] of [[26, D], [38, C], [62, D], [74, C]] as [number, string][]) { shape(g, [[x - 7, 62], [x + 7, 62], [x + 7, 90], [x - 8, 90]], c, O); g.fillStyle = '#e8e6e0'; for (let k = 0; k < 3; k++) g.fillRect(x - 6 + k * 4, 88, 3, 2); }
      shape(g, [[10, 48], [18, 26], [44, 18], [72, 22], [86, 34], [86, 58], [74, 70], [34, 72], [14, 64]], C, O);
      E(g, 46, 30, 22, 7, L2);
      shape(g, [[80, 22], [96, 16], [108, 26], [108, 44], [100, 52], [86, 50]], C, O); // 머리
      shape(g, [[100, 44], [108, 42], [112, 58], [116, 76], [112, 86], [106, 84], [108, 72], [102, 56]], C, O); // 코
      for (let k = 0; k < 6; k++) { g.strokeStyle = D; g.lineWidth = 1; g.beginPath(); g.moveTo(103 + k * 0.8, 52 + k * 5); g.lineTo(110 + k * 0.6, 51 + k * 5); g.stroke(); }
      shape(g, [[78, 24], [92, 26], [94, 52], [84, 62], [72, 54], [70, 34]], D, O); // 귀
      shape(g, [[98, 48], [104, 52], [102, 62], [96, 58]], '#f4f0e4', '#a8a090'); // 상아
      E(g, 100, 30, 1.8, 1.8, '#1a1a20'); E(g, 99.4, 29.4, 0.6, 0.6, '#ffffff');
      g.strokeStyle = O; g.lineWidth = 2; g.beginPath(); g.moveTo(11, 46); g.quadraticCurveTo(4, 56, 6, 66); g.stroke();
    });
    case 'lion': return pic(98, 78, 46, 72, (_R, g) => {
      E(g, 46, 72, 30, 5, 'rgba(0,0,0,0.16)');
      const C = '#dcaa58', D = '#b8863c', M = '#8a4a18', O = '#4a2a0e';
      leg(g, 22, 44, 20, 70, 5, D, O); leg(g, 30, 46, 32, 70, 5, C, O); leg(g, 58, 46, 58, 70, 5, D, O); leg(g, 66, 44, 68, 70, 5, C, O);
      shape(g, [[12, 36], [20, 28], [50, 26], [70, 30], [74, 44], [66, 52], [24, 52], [12, 46]], C, O);
      g.strokeStyle = O; g.lineWidth = 2.2; g.beginPath(); g.moveTo(13, 38); g.quadraticCurveTo(0, 30, 4, 18); g.stroke(); E(g, 4, 16, 3.5, 4.5, M);
      // 갈기: 들쭉날쭉한 둥근 털 덩어리
      g.fillStyle = M; g.beginPath(); for (let k = 0; k <= 18; k++) { const a = (k / 18) * Math.PI * 2, r = k % 2 ? 17 : 21; g.lineTo(74 + Math.cos(a) * r, 24 + Math.sin(a) * r * 0.95); } g.closePath(); g.fill(); g.strokeStyle = O; g.lineWidth = 1.4; g.stroke();
      E(g, 72, 22, 14, 13, '#a8601e');
      shape(g, [[70, 12], [84, 14], [90, 24], [86, 34], [76, 36], [68, 28]], C, O); // 얼굴
      E(g, 86, 27, 4, 3, '#f2d8a8'); E(g, 88, 24, 2, 1.4, '#3a1a0a'); E(g, 80, 20, 1.6, 1.6, '#1a0e06'); E(g, 79.5, 19.5, 0.5, 0.5, '#fff');
      E(g, 72, 12, 3, 3, C);
    });
    case 'zebra': return pic(92, 86, 42, 80, (_R, g) => {
      E(g, 42, 80, 26, 5, 'rgba(0,0,0,0.16)');
      const W0 = '#fbfaf4', K = '#1c1c22', O = '#2a2a30';
      leg(g, 20, 48, 18, 78, 4, W0, O); leg(g, 27, 50, 28, 78, 4, W0, O); leg(g, 52, 50, 52, 78, 4, W0, O); leg(g, 59, 48, 61, 78, 4, W0, O);
      const body: [number, number][] = [[12, 40], [18, 30], [46, 28], [62, 30], [74, 14], [80, 8], [88, 14], [86, 22], [76, 26], [70, 44], [62, 54], [22, 54], [12, 48]];
      shape(g, body, W0, O);
      g.save(); g.beginPath(); body.forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip();
      g.strokeStyle = K; g.lineWidth = 2.6;
      for (let x = 14; x < 64; x += 6) { g.beginPath(); g.moveTo(x, 26); g.quadraticCurveTo(x + 3, 40, x - 1, 56); g.stroke(); }
      for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(62 + k * 3, 18 + k); g.lineTo(70 + k * 2.4, 34 + k); g.stroke(); }
      g.restore();
      for (const x of [18, 28, 52, 61]) { g.fillStyle = K; for (let y = 58; y < 74; y += 5) g.fillRect(x - 2, y, 4, 2); }
      g.strokeStyle = K; g.lineWidth = 3; g.beginPath(); g.moveTo(64, 26); g.lineTo(78, 8); g.stroke(); // 갈기
      E(g, 86, 18, 3, 3, '#3a3a40'); E(g, 80, 13, 1.4, 1.4, '#0a0a0e');
      g.strokeStyle = O; g.lineWidth = 1.6; g.beginPath(); g.moveTo(13, 42); g.quadraticCurveTo(6, 50, 8, 62); g.stroke(); E(g, 8, 63, 2, 3, K);
    });
    case 'flamingo': return pic(46, 100, 22, 96, (_R, g) => {
      E(g, 22, 96, 10, 3, 'rgba(0,0,0,0.14)');
      const P1 = '#f6a0b2', P2 = '#e8788e', O = '#a8485a';
      g.strokeStyle = '#d8687e'; g.lineWidth = 2; g.beginPath(); g.moveTo(20, 58); g.lineTo(21, 96); g.stroke(); // 선 다리
      g.beginPath(); g.moveTo(25, 58); g.lineTo(30, 70); g.lineTo(21, 74); g.stroke(); // 접은 다리
      shape(g, [[6, 50], [14, 42], [30, 42], [38, 48], [32, 58], [14, 60]], P1, O);
      shape(g, [[10, 50], [18, 46], [30, 48], [24, 56], [12, 56]], P2, O);
      g.strokeStyle = P1; g.lineWidth = 4.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(32, 46); g.bezierCurveTo(42, 32, 22, 26, 28, 12); g.stroke();
      g.strokeStyle = O; g.lineWidth = 1; g.stroke();
      E(g, 30, 10, 5, 4, P1); shape(g, [[33, 9], [41, 12], [40, 18], [36, 15]], '#f4ece0', O); shape(g, [[38, 13], [41, 12], [40, 18]], '#1a1a1e', '#1a1a1e');
      E(g, 30, 9, 1.2, 1.2, '#1a1a1e');
    });
    case 'panda': return pic(82, 72, 40, 66, (_R, g) => {
      E(g, 40, 66, 24, 5, 'rgba(0,0,0,0.16)');
      const W0 = '#fbfaf4', K = '#1e1e24', O = '#2a2a30';
      E(g, 26, 58, 11, 8, K); E(g, 50, 60, 10, 7, K); // 앉은 다리
      shape(g, [[16, 40], [22, 26], [40, 20], [56, 26], [60, 44], [52, 60], [26, 60]], W0, O);
      E(g, 38, 34, 20, 6, K); // 어깨 띠
      E(g, 56, 40, 6, 10, K); g.strokeStyle = '#3a7a3a'; g.lineWidth = 3; g.beginPath(); g.moveTo(62, 58); g.lineTo(70, 18); g.stroke(); // 대나무
      for (const y of [26, 38, 50]) { g.fillStyle = '#2a5a2a'; g.fillRect(64 + (58 - y) * 0.2 - 2, y, 6, 2); }
      g.fillStyle = '#5aa04a'; g.beginPath(); g.ellipse(74, 22, 7, 2.5, -0.6, 0, Math.PI * 2); g.fill();
      E(g, 52, 14, 14, 12, W0); g.strokeStyle = O; g.lineWidth = 1.5; g.beginPath(); g.ellipse(52, 14, 14, 12, 0, 0, Math.PI * 2); g.stroke();
      E(g, 42, 4, 5, 4.5, K); E(g, 61, 4, 5, 4.5, K);
      g.fillStyle = K; g.beginPath(); g.ellipse(47, 14, 3.6, 4.6, 0.5, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(58, 14, 3.6, 4.6, -0.5, 0, Math.PI * 2); g.fill();
      E(g, 47.5, 13.5, 1, 1, '#fff'); E(g, 57.5, 13.5, 1, 1, '#fff'); E(g, 53, 20, 2.4, 1.6, K);
    });
    // 50차 동물원 창살: 한 칸마다 쇠기둥 넷 · 위아래 가로대 · 끝은 금빛 창날 (o 0 = i 방향 · 1 = j 방향)
    case 'zoobar': return pic(68, 104, 34, 92, (_R, g) => {
      // 51차: 칸 가운데에서 네 방향 반쪽 막대를 골라 잇는다 (모서리는 굵은 기둥) — 우리끼리 이어져 빈틈이 없다
      const m = o === 0 ? 3 : o === 1 ? 12 : o;
      const C: [number, number] = [34, 92];
      const dir: Record<number, [number, number]> = { 1: [-16, -8], 2: [16, 8], 4: [16, -8], 8: [-16, 8] }; // 반 칸 = 화면 (16, 8)
      const halves = [1, 4, 2, 8].filter((k) => m & k); // 뒤쪽(−i · −j) 먼저
      const at = (k: number, t: number, z: number): [number, number] => [C[0] + dir[k][0] * t, C[1] + dir[k][1] * t - z];
      const line = (a: [number, number], b: [number, number], w: number, c: string) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
      const bar = (x: number, y: number) => {
        g.fillStyle = '#26262e'; g.fillRect(Math.round(x) - 1, y - 72, 3, 72);
        g.fillStyle = '#6a6a7a'; g.fillRect(Math.round(x) - 1, y - 72, 1, 72);
        g.fillStyle = '#c9a23e'; g.fillRect(Math.round(x) - 2, y - 74, 5, 2);
        g.beginPath(); g.moveTo(x + 0.5, y - 86); g.lineTo(x + 3.5, y - 76); g.lineTo(x + 0.5, y - 73); g.lineTo(x - 2.5, y - 76); g.closePath(); g.fillStyle = '#e8c24e'; g.fill();
        g.fillStyle = '#fff2b8'; g.fillRect(Math.round(x), y - 83, 1, 6);
      };
      for (const k of halves) { const a = at(k, 0, -1), b = at(k, 1, -1); g.fillStyle = 'rgba(40,40,60,0.15)'; g.beginPath(); g.moveTo(a[0], a[1] + 2); g.lineTo(b[0], b[1] + 2); g.lineTo(b[0] + 3, b[1] + 5); g.lineTo(a[0] + 3, a[1] + 5); g.fill(); }
      for (const k of halves) {
        line(at(k, 0, 2), at(k, 1, 2), 3, '#2a2a32');
        for (const t of [0.25, 0.75]) { const [x, y] = at(k, t, 0); bar(x, y); }
        line(at(k, 0, 30), at(k, 1, 30), 2.5, '#2e2e36'); line(at(k, 0, 64), at(k, 1, 64), 3, '#2a2a32'); line(at(k, 0, 64.8), at(k, 1, 64.8), 1, '#7a7a88');
      }
      const corner = halves.length === 2 && !((m === 3) || (m === 12));
      if (corner) { g.fillStyle = '#1e1e26'; g.fillRect(C[0] - 3, C[1] - 80, 6, 80); g.fillStyle = '#5a5a6a'; g.fillRect(C[0] - 3, C[1] - 80, 2, 80); g.fillStyle = '#c9a23e'; g.fillRect(C[0] - 4, C[1] - 84, 8, 4); g.beginPath(); g.arc(C[0], C[1] - 88, 4, 0, Math.PI * 2); g.fillStyle = '#e8c24e'; g.fill(); }
      else { const [x, y] = at(halves[0], 0, 0); bar(x, y); }
    });
    case 'zoogate': return pic(150, 210, 59, 186, (_R, g) => {
      // 50차 동물원 정문: 흰 돌기둥 둘 · 위로 굽은 쇠 아치(창날 장식) · 금빛 간판 · 기둥 위 등불. 문짝은 활짝 열려 안쪽 창살에 붙어 있다
      const C = [75, 194] as const, U: [number, number] = [32, 16];
      const pt = (ti: number, z: number): [number, number] => [C[0] + U[0] * ti, C[1] + U[1] * ti - z];
      const pillar = (ti: number) => {
        const [x, y] = pt(ti, 0);
        g.fillStyle = 'rgba(40,40,60,0.18)'; g.beginPath(); g.ellipse(x + 2, y + 2, 13, 5, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#e8e2d6'; g.fillRect(x - 9, y - 118, 9, 118); g.fillStyle = '#fbf8f0'; g.fillRect(x - 9, y - 118, 4, 118);
        g.fillStyle = '#cfc8b8'; g.fillRect(x, y - 118, 8, 118);
        g.fillStyle = '#c9a23e'; g.fillRect(x - 11, y - 124, 21, 6); g.fillRect(x - 10, y - 8, 19, 4);
        g.fillStyle = '#2a2a32'; g.fillRect(x - 3, y - 140, 6, 16); g.fillStyle = '#fff2b8'; g.fillRect(x - 2, y - 138, 4, 10); // 등불
        g.fillStyle = 'rgba(255,240,180,0.35)'; g.beginPath(); g.arc(x, y - 133, 10, 0, Math.PI * 2); g.fill();
      };
      pillar(-1.5);
      // 아치
      const L = pt(-1.5, 112), Rr = pt(1.5, 112);
      const mx = (L[0] + Rr[0]) / 2, my = (L[1] + Rr[1]) / 2 - 34;
      g.strokeStyle = '#26262e'; g.lineWidth = 5; g.beginPath(); g.moveTo(L[0], L[1]); g.quadraticCurveTo(mx, my - 16, Rr[0], Rr[1]); g.stroke();
      g.strokeStyle = '#6a6a7a'; g.lineWidth = 1; g.stroke();
      for (let k = 1; k < 12; k++) { const t = k / 12, x = (1 - t) * (1 - t) * L[0] + 2 * (1 - t) * t * mx + t * t * Rr[0], y = (1 - t) * (1 - t) * L[1] + 2 * (1 - t) * t * (my - 16) + t * t * Rr[1]; g.fillStyle = '#26262e'; g.fillRect(x - 1, y - 9, 2, 9); g.beginPath(); g.moveTo(x, y - 15); g.lineTo(x + 2.5, y - 9); g.lineTo(x - 2.5, y - 9); g.closePath(); g.fillStyle = '#e8c24e'; g.fill(); }
      // 간판
      const sw = 74, sh = 20, sx = mx - sw / 2, sy = my + 4;
      g.fillStyle = '#7a5a2a'; g.fillRect(sx - 2, sy - 2, sw + 4, sh + 4); g.fillStyle = '#c9a23e'; g.fillRect(sx, sy, sw, sh); g.fillStyle = '#f2d27a'; g.fillRect(sx + 2, sy + 2, sw - 4, 3);
      g.strokeStyle = '#26262e'; g.lineWidth = 1; g.beginPath(); g.moveTo(sx + 8, sy); g.lineTo(sx + 12, sy - 10); g.moveTo(sx + sw - 8, sy); g.lineTo(sx + sw - 12, sy - 10); g.stroke();
      g.fillStyle = '#3a240c'; g.font = 'bold 11px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(({ ko: '천국 동물원', th: 'สวนสัตว์สวรรค์', en: 'HEAVEN ZOO' } as Record<string, string>)[lang()] ?? 'HEAVEN ZOO', mx, sy + sh / 2 + 1);
      pillar(1.5);
    });
    case 'fountain': return pic(176, 176, 88, 112, (_R, g) => { // 90차: 아래가 잘려 납작해 보이던 것 — 그림판을 늘리고 받침단을 둔다
      // 51차 천국의 분수: 팔각 대리석 수반(금 테 · 조각한 판) · 잔물결 · 가장자리 네 물줄기 · 두 단 물그릇에서 흘러내리는 물막 · 금빛 연꽃 꼭지에서 솟는 물기둥
      const cx = 88, cy = 104, RX = 74, RY = 36, H = 14;
      const oct = (rx: number, ry: number, y: number): [number, number][] => Array.from({ length: 8 }, (_, k) => { const a = (k / 8) * Math.PI * 2 + Math.PI / 8; return [cx + Math.cos(a) * rx, y + Math.sin(a) * ry]; });
      const P = (pts: [number, number][], col: string | CanvasGradient, line?: string) => { g.beginPath(); pts.forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = col; g.fill(); if (line) { g.strokeStyle = line; g.lineWidth = 1; g.stroke(); } };
      E(g, cx + 4, cy + H + 10, RX + 12, RY + 8, 'rgba(120,130,160,0.2)');
      // 90차 받침단: 수반보다 조금 넓은 낮은 팔각 단 (앞 면만 — 그늘진 옆면으로 두께)
      { const st0 = oct(RX + 7, RY + 4, cy + H - 2), st1 = oct(RX + 7, RY + 4, cy + H + 5);
        for (let k = 0; k < 8; k++) { const a = st0[k], b2 = st0[(k + 1) % 8], c2 = st1[(k + 1) % 8], d2 = st1[k]; if (Math.max(a[1], b2[1]) < cy + H - 4) continue; const sh = 0.74 + 0.16 * Math.cos(((k + 0.5) / 8) * Math.PI * 2 + Math.PI / 8 - Math.PI * 0.75); P([a, b2, c2, d2], `rgb(${Math.round(232 * sh)},${Math.round(226 * sh)},${Math.round(214 * sh)})`, 'rgba(140,130,110,0.35)'); }
        P(st0, '#ece6da'); }
      // 수반 바깥벽 (앞쪽 다섯 면) — 면마다 조각한 판과 금 띠
      const top = oct(RX, RY, cy), bot = oct(RX, RY, cy + H);
      for (let k = 0; k < 8; k++) {
        const a = top[k], b2 = top[(k + 1) % 8], c2 = bot[(k + 1) % 8], d2 = bot[k];
        if (Math.max(a[1], b2[1]) < cy - 2) continue; // 뒤쪽 면은 보이지 않는다
        const shade = 0.86 + 0.14 * Math.cos(((k + 0.5) / 8) * Math.PI * 2 + Math.PI / 8 - Math.PI * 0.75);
        const col = `rgb(${Math.round(244 * shade)},${Math.round(240 * shade)},${Math.round(230 * shade)})`;
        P([a, b2, c2, d2], col, 'rgba(150,140,120,0.4)');
        const m = (u: number, v: number): [number, number] => [a[0] + (b2[0] - a[0]) * u + (d2[0] - a[0]) * v, a[1] + (b2[1] - a[1]) * u + (d2[1] - a[1]) * v];
        P([m(0.18, 0.3), m(0.82, 0.3), m(0.82, 0.8), m(0.18, 0.8)], `rgba(200,190,168,0.45)`);
        g.strokeStyle = '#d8b44a'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(...m(0, 0.12)); g.lineTo(...m(1, 0.12)); g.stroke();
      }
      // 테두리 윗면 (넓은 대리석 띠) · 물
      P(top, '#fbf9f2', 'rgba(170,150,110,0.6)');
      const inner = oct(RX - 9, RY - 5, cy);
      const wg = g.createRadialGradient(cx, cy, 4, cx, cy, RX);
      wg.addColorStop(0, '#bff0f8'); wg.addColorStop(0.6, '#8fdcec'); wg.addColorStop(1, '#6ec8de');
      P(inner, wg, '#d8b44a');
      g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 1;
      for (const k of [0.3, 0.5, 0.7, 0.88]) { g.beginPath(); g.ellipse(cx, cy + 2, (RX - 9) * k, (RY - 5) * k, 0, 0, Math.PI * 2); g.stroke(); }
      for (let q = 0; q < 26; q++) { const a = (q / 26) * Math.PI * 2, rr = 0.35 + ((q * 37) % 10) / 16; g.fillStyle = 'rgba(255,255,255,0.85)'; g.fillRect(Math.round(cx + Math.cos(a) * (RX - 12) * rr), Math.round(cy + 2 + Math.sin(a) * (RY - 7) * rr), 2, 1); }
      // 가장자리 네 물줄기 (안쪽으로 휘어 떨어진다)
      g.lineCap = 'round';
      for (const [ax, ay] of [[cx - RX + 10, cy], [cx + RX - 10, cy], [cx, cy - RY + 6], [cx, cy + RY - 6]] as [number, number][]) {
        const mx = (ax + cx) / 2, my = (ay + cy) / 2 - 26;
        g.strokeStyle = 'rgba(170,225,240,0.9)'; g.lineWidth = 3; g.beginPath(); g.moveTo(ax, ay - 2); g.quadraticCurveTo(mx, my, ax + (cx - ax) * 0.62, ay + (cy - ay) * 0.62); g.stroke();
        g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 1.2; g.stroke();
        E(g, ax + (cx - ax) * 0.62, ay + (cy - ay) * 0.62 + 1, 4, 1.6, 'rgba(255,255,255,0.8)');
        E(g, ax, ay - 1, 3, 2, '#e0b84e');
      }
      // 기둥 · 아래 물그릇
      const col = (y0: number, y1: number, w: number) => { const gr = g.createLinearGradient(cx - w, 0, cx + w, 0); gr.addColorStop(0, '#fffdf6'); gr.addColorStop(0.6, '#ebe4d4'); gr.addColorStop(1, '#cfc6b2'); g.fillStyle = gr; g.fillRect(cx - w, y0, w * 2, y1 - y0); g.fillStyle = '#d8b44a'; g.fillRect(cx - w - 1, y0, w * 2 + 2, 2); g.fillRect(cx - w - 1, y1 - 3, w * 2 + 2, 2); };
      col(62, cy + 2, 6);
      const bowl = (y: number, rx: number, ry: number) => {
        // 물막: 그릇 앞 가장자리에서 아래로 흘러내린다
        for (let q = 0; q < 14; q++) { const t2 = q / 13, x = cx - rx + t2 * rx * 2, yy = y + Math.sin(t2 * Math.PI) * ry; g.strokeStyle = q % 2 ? 'rgba(190,235,246,0.65)' : 'rgba(255,255,255,0.7)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, yy + 3); g.lineTo(x + (x - cx) * 0.06, yy + 20 + (q % 3) * 3); g.stroke(); }
        E(g, cx, y + 3, rx, ry + 2, '#d8cfbc');
        const bg = g.createLinearGradient(0, y - ry, 0, y + ry + 4); bg.addColorStop(0, '#fffdf6'); bg.addColorStop(1, '#ddd4c0');
        g.fillStyle = bg; g.beginPath(); g.ellipse(cx, y, rx, ry, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = '#d8b44a'; g.lineWidth = 1.4; g.beginPath(); g.ellipse(cx, y, rx, ry, 0, 0, Math.PI * 2); g.stroke();
        for (let q = 0; q < 12; q++) { const a = (q / 12) * Math.PI; g.fillStyle = 'rgba(200,180,140,0.6)'; g.fillRect(Math.round(cx + Math.cos(a) * rx * 0.96), Math.round(y + Math.sin(a) * ry + 1), 1, 3); } // 조가비 홈
        E(g, cx, y - 1, rx - 4, ry - 2, '#9fe2f0'); E(g, cx - rx * 0.3, y - 2, rx * 0.35, ry * 0.3, 'rgba(255,255,255,0.5)');
      };
      bowl(64, 30, 10);
      col(36, 62, 4);
      bowl(38, 17, 6);
      // 금빛 연꽃 꼭지 · 솟는 물기둥 · 떨어지는 물방울
      for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI - Math.PI; g.fillStyle = k % 2 ? '#e8c24e' : '#f4d878'; g.beginPath(); g.ellipse(cx + Math.cos(a) * 4, 30 + Math.sin(a) * 2, 2.6, 5, a + Math.PI / 2, 0, Math.PI * 2); g.fill(); }
      E(g, cx, 31, 3, 2, '#f8e7a0');
      const jet = g.createLinearGradient(0, 2, 0, 30); jet.addColorStop(0, 'rgba(255,255,255,0)'); jet.addColorStop(0.3, 'rgba(230,248,255,0.95)'); jet.addColorStop(1, 'rgba(200,236,248,0.9)');
      g.fillStyle = jet; g.fillRect(cx - 1.5, 4, 3, 26);
      g.strokeStyle = 'rgba(220,244,252,0.85)'; g.lineWidth = 1.2;
      for (const sd of [-1, 1]) for (const w of [10, 16]) { g.beginPath(); g.moveTo(cx, 8); g.quadraticCurveTo(cx + sd * w * 0.6, -2, cx + sd * w, 34); g.stroke(); }
      for (let q = 0; q < 10; q++) { const x = cx + (q % 2 ? 1 : -1) * (6 + q * 1.4), y = 14 + q * 2.2; g.fillStyle = 'rgba(255,255,255,0.9)'; g.fillRect(Math.round(x), Math.round(y), 1, 2); }
    });
    case 'fblock': return pic(2, 2, 1, 1, () => {});
    case 'balloons': return pic(40, 86, 20, 80, (R, g) => {
      E(g, 20, 80, 12, 4, 'rgba(0,0,0,0.12)');
      R(10, 64, 20, 14, '#f6efe0'); R(10, 64, 20, 3, '#e85a6a'); R(12, 78, 3, 3, '#5a4a3a'); R(25, 78, 3, 3, '#5a4a3a');
      const cols = ['#f28aa8', '#7ac8e8', '#f2d27a', '#a8e0a0', '#c8a8f2', '#f2a87a', '#ffffff'];
      for (let k = 0; k < 7; k++) { const x = 8 + ((k * 37) % 25), y = 8 + ((k * 23) % 26); g.strokeStyle = 'rgba(120,110,100,0.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(20, 64); g.lineTo(x, y + 8); g.stroke(); E(g, x, y, 6, 7.5, cols[k]); E(g, x - 2, y - 3, 1.5, 2, 'rgba(255,255,255,0.7)'); }
    });
    case 'junkpile': return pic(76, 58, 38, 50, (R, g) => {
      // 47차 과소비의 더미: 리본 달린 선물 상자 · 브랜드 쇼핑백 · 멀쩡한 TV · 금 의자 · 샴페인 병 · 하이힐 · 꽃다발 (여섯 가지가 섞인다)
      E(g, 38, 50, 34, 8, 'rgba(0,0,0,0.12)');
      const r = (k: number) => { const x = Math.sin((v + 1) * 91.7 + k * 12.9) * 43758.5453; return x - Math.floor(x); };
      E(g, 38, 43, 34, 12, '#d8d2c6'); E(g, 37, 38, 27, 12, '#e6e0d6'); E(g, 36, 31, 17, 10, '#efeae2'); // 봉긋 쌓인 더미 (포장재 · 비닐)
      for (let k = 0; k < 14; k++) R(6 + r(k + 60) * 62, 28 + r(k + 75) * 20, 4, 2, ['#ffffff', '#d8e4f0', '#f2e6d0'][k % 3]); // 구겨진 포장지
      const box = (x: number, y: number, w: number, h: number, c: string, rb: string) => { R(x, y, w, h, c); R(x, y, w, 2, 'rgba(255,255,255,0.45)'); R(x + w - 2, y, 2, h, 'rgba(0,0,0,0.12)'); R(x + w / 2 - 1, y, 2, h, rb); R(x, y + h / 2 - 1, w, 2, rb); R(x + w / 2 - 4, y - 3, 3, 3, rb); R(x + w / 2 + 1, y - 3, 3, 3, rb); };
      const cols = ['#f28aa8', '#8ac8f2', '#f2d27a', '#c8a8f2', '#a8e0a0', '#ffffff', '#e85a6a'];
      for (let k = 0; k < 8; k++) box(6 + r(k) * 52, 14 + r(k + 9) * 26, 9 + r(k + 3) * 9, 7 + r(k + 5) * 7, cols[Math.floor(r(k + 7) * cols.length)], k % 2 ? '#c9a23e' : '#ffffff');
      if (v % 3 === 0) { R(46, 20, 20, 14, '#1e1e24'); R(48, 22, 16, 10, '#3a4a6a'); R(49, 23, 6, 3, '#8aa8d8'); R(54, 34, 4, 3, '#2a2a30'); } // 멀쩡한 TV
      if (v % 3 === 1) { R(12, 14, 3, 20, '#c9a23e'); R(12, 26, 14, 3, '#e0b84e'); R(24, 26, 3, 12, '#c9a23e'); R(12, 14, 12, 3, '#e0b84e'); R(14, 17, 9, 8, '#e85a6a'); } // 금 의자
      if (v % 3 === 2) { R(40, 12, 22, 8, '#fbfaf6'); R(40, 12, 22, 2, '#e8e4dc'); for (let x = 42; x < 62; x += 4) R(x, 14, 1, 5, '#d8d4cc'); } // 매트리스
      for (let k = 0; k < 3; k++) { const x = 18 + r(k + 20) * 40, y = 34 + r(k + 23) * 8; R(x, y, 3, 8, '#2a5a3a'); R(x, y - 3, 2, 3, '#e0b84e'); } // 샴페인 병
      R(26 + r(30) * 20, 40, 8, 10, '#1e1e1e'); R(26 + r(30) * 20, 40, 8, 2, '#c9a23e'); R(27 + r(30) * 20, 37, 6, 3, '#1e1e1e'); // 쇼핑백
      R(50 + r(31) * 10, 44, 6, 3, '#e85a6a'); R(55 + r(31) * 10, 41, 1, 4, '#e85a6a'); // 하이힐
      for (let k = 0; k < 4; k++) E(g, 10 + r(k + 40) * 56, 46 + r(k + 44) * 6, 2.5, 2, ['#f28aa8', '#f2d27a', '#ffffff', '#c8a8f2'][k]); // 시든 꽃잎
    });
    // 50차 과소비의 쓰레기장: 명품 가방 더미 (누빔 · 금 사슬 · 손잡이 · 상표 없는 무늬)
    case 'bagpile': return pic(84, 64, 42, 56, (_R, g) => {
      E(g, 42, 56, 36, 7, 'rgba(0,0,0,0.13)');
      const r = (k: number) => { const x = Math.sin((v + 3) * 77.3 + k * 19.1) * 43758.5453; return x - Math.floor(x); };
      E(g, 42, 48, 34, 11, '#e2dcd0'); E(g, 40, 42, 26, 10, '#ece6dc');
      const bag = (x: number, y: number, w: number, h: number, body: string, trim: string, kind: number) => {
        g.fillStyle = 'rgba(0,0,0,0.15)'; g.fillRect(x + 2, y + h - 1, w, 3);
        g.fillStyle = body; g.beginPath(); g.moveTo(x + 2, y); g.lineTo(x + w - 2, y); g.lineTo(x + w, y + h); g.lineTo(x, y + h); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 1; g.stroke();
        if (kind === 0) { g.strokeStyle = 'rgba(255,255,255,0.18)'; for (let q = -h; q < w; q += 4) { g.beginPath(); g.moveTo(x + q, y + h); g.lineTo(x + q + h, y); g.moveTo(x + q, y); g.lineTo(x + q + h, y + h); g.stroke(); } } // 누빔
        if (kind === 1) { g.fillStyle = trim; for (let yy = y + 2; yy < y + h - 1; yy += 3) for (let xx = x + 2 + ((yy - y) % 6 ? 1.5 : 0); xx < x + w - 1; xx += 3) g.fillRect(Math.round(xx), Math.round(yy), 1, 1); } // 잔무늬
        g.fillStyle = 'rgba(255,255,255,0.2)'; g.fillRect(x + 2, y + 1, w - 4, 2);
        g.strokeStyle = kind === 0 ? '#e0b84e' : trim; g.lineWidth = kind === 0 ? 1.2 : 2; g.beginPath(); g.ellipse(x + w / 2, y, w * 0.32, kind === 0 ? 6 : 5, 0, Math.PI, 0); g.stroke(); // 손잡이 · 금 사슬
        g.fillStyle = '#e8c24e'; g.fillRect(Math.round(x + w / 2 - 2), Math.round(y + h * 0.35), 4, 3); // 잠금 장식
      };
      const cols: [string, string, number][] = [['#1e1c1e', '#e0b84e', 0], ['#7a4a2a', '#c89a5a', 1], ['#d8702a', '#8a3a10', 2], ['#b8282e', '#f2d27a', 0], ['#efe4d0', '#a8865a', 2], ['#2a3a5a', '#c9a23e', 1], ['#f2c8d4', '#c9a23e', 0]];
      for (let k = 0; k < 9; k++) { const c = cols[Math.floor(r(k) * cols.length)]; bag(8 + r(k + 10) * 56, 14 + r(k + 20) * 28, 12 + r(k + 30) * 8, 9 + r(k + 40) * 6, c[0], c[1], c[2]); }
      for (let k = 0; k < 3; k++) { const x = 10 + r(k + 50) * 60, y = 40 + r(k + 55) * 8; g.fillStyle = ['#f6f2ea', '#1e1e1e', '#e8d6b0'][k]; g.fillRect(x, y, 10, 9); g.fillStyle = '#c9a23e'; g.fillRect(x + 4, y + 3, 2, 2); } // 상자
    });
    // 53차 수영장 안의 사람들 (o % 4): 0 자유형 · 1 튜브 · 2 에어매트 · 3 물가에서 수다. 몸은 물에 잠겨 물빛 너머로 비친다
    case 'swimmer': return pic(64, 46, 32, 30, (_R, g) => {
      const k = o % 4, q = Math.floor(o / 4) + v;
      const sk = ['#f0cfb4', '#d8a882', '#a8744e', '#e8bf9c'][q % 4], skd = ['#d0a888', '#b08060', '#7a4e30', '#c89a78'][q % 4];
      const hair = ['#2a1e16', '#6a4a2a', '#e8d098', '#141012', '#8a3a1e'][q % 5], suit = ['#e8325a', '#2ab0c8', '#f2c230', '#ff7a3a', '#7a4ae8'][q % 5];
      const ring = (cx: number, cy: number, rx: number, ry: number, a: number) => { g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = 1.1; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.stroke(); };
      const head = (x: number, y: number, r: number, cap?: string) => {
        const hg = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.2, x, y, r); hg.addColorStop(0, sk); hg.addColorStop(1, skd);
        g.fillStyle = hg; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
        g.fillStyle = cap ?? hair; g.beginPath(); g.arc(x, y - r * 0.12, r * 1.04, Math.PI * 1.02, Math.PI * 1.98); g.fill();
        if (cap) { g.fillStyle = 'rgba(255,255,255,0.45)'; g.fillRect(Math.round(x - r * 0.5), Math.round(y - r * 0.85), Math.round(r * 0.5), 1); }
      };
      const under = (x: number, y: number, rx: number, ry: number) => { g.fillStyle = 'rgba(220,170,140,0.32)'; g.beginPath(); g.ellipse(x, y, rx, ry, -0.35, 0, Math.PI * 2); g.fill(); }; // 물 밑으로 비치는 몸
      const surf = (x: number, y: number, rx: number, ry: number) => { g.fillStyle = 'rgba(122,200,232,0.5)'; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); ring(x, y, rx, ry, 0.7); }; // 몸을 자르는 물낯
      const torus = (cx: number, cy: number, rx: number, ry: number, c0: string, c1: string, front: boolean) => {
        const tg = g.createLinearGradient(cx, cy - ry, cx, cy + ry); tg.addColorStop(0, c0); tg.addColorStop(1, c1);
        g.fillStyle = tg; g.beginPath();
        if (front) { g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI); g.ellipse(cx, cy - 1, rx * 0.5, ry * 0.45, 0, Math.PI, 0, true); }
        else { g.ellipse(cx, cy, rx, ry, 0, Math.PI, Math.PI * 2); g.ellipse(cx, cy - 1, rx * 0.5, ry * 0.45, 0, 0, Math.PI, true); }
        g.closePath(); g.fill();
        g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(cx, cy - 1.5, rx * 0.78, ry * 0.62, 0, front ? 0.3 : Math.PI + 0.3, front ? 1.2 : Math.PI + 1.1); g.stroke();
      };
      if (k === 0) { // 자유형: 물보라 · 물 밑 몸 · 수영모 · 물 밖으로 휘두른 팔
        ring(32, 31, 22, 6.5, 0.35); ring(32, 31, 14, 4, 0.55);
        under(39, 33, 13, 3.6);
        head(26, 27, 5, ['#e8325a', '#ffffff', '#2ab0c8', '#f2c230'][q % 4]);
        g.fillStyle = '#1e2a3a'; g.fillRect(22, 26, 8, 1.6); // 물안경
        surf(27, 31, 9, 2.6);
        g.strokeStyle = skd; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(31, 30); g.quadraticCurveTo(38, 12, 47, 20); g.stroke();
        g.strokeStyle = sk; g.lineWidth = 2.4; g.beginPath(); g.moveTo(31, 29.4); g.quadraticCurveTo(38, 11.4, 47, 19.4); g.stroke();
        g.fillStyle = 'rgba(255,255,255,0.85)'; for (const [x, y] of [[49, 22], [51, 18], [46, 24], [52, 25], [44, 27]]) g.fillRect(x, y, 1.5, 1.5); // 물방울
      } else if (k === 1) { // 튜브: 뒤 반쪽 → 몸 → 앞 반쪽
        ring(32, 32, 20, 6, 0.35);
        const tc = [['#f28aa8', '#c8506e'], ['#f2d27a', '#c89a2a'], ['#8ad8f2', '#3a9ac8']][q % 3];
        torus(32, 30, 14, 6.5, tc[0], tc[1], false);
        const bg = g.createLinearGradient(27, 20, 37, 28); bg.addColorStop(0, sk); bg.addColorStop(1, skd);
        g.fillStyle = bg; g.beginPath(); g.ellipse(32, 25, 6.2, 4.4, 0, 0, Math.PI * 2); g.fill(); // 어깨 · 가슴
        if (q % 2 === 0) { g.fillStyle = suit; g.fillRect(27.6, 25.2, 8.8, 2.4); } // 비키니 윗도리
        g.strokeStyle = skd; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(27, 24); g.lineTo(21, 29); g.moveTo(37, 24); g.lineTo(43, 29); g.stroke(); // 튜브에 걸친 팔
        head(32, 17.6, 4.4);
        g.fillStyle = '#141414'; g.fillRect(29.4, 17.4, 5.4, 1.3);
        torus(32, 30, 14, 6.5, tc[0], tc[1], true);
      } else if (k === 2) { // 에어매트에 누워 둥둥
        ring(32, 32, 24, 7.5, 0.3);
        const M = (x: number, y: number) => [x, y] as [number, number];
        const top = [M(10, 30), M(36, 39), M(54, 30), M(28, 21)], side = [M(10, 30), M(36, 39), M(36, 42), M(10, 33)], side2 = [M(36, 39), M(54, 30), M(54, 33), M(36, 42)];
        const poly = (pts: [number, number][], c: string) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
        const mc = [['#f2d27a', '#d8b040', '#c09a30'], ['#8ad8f2', '#5ab4d8', '#3a9ac8'], ['#f28aa8', '#d86a88', '#b8506e']][q % 3];
        poly(side, mc[1]); poly(side2, mc[2]); poly(top, mc[0]);
        g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 1; for (let t2 = 0.25; t2 < 1; t2 += 0.25) { g.beginPath(); g.moveTo(10 + 18 * t2, 30 - 9 * t2); g.lineTo(36 + 18 * t2, 39 - 9 * t2); g.stroke(); } // 매트 골
        g.lineCap = 'round';
        g.strokeStyle = skd; g.lineWidth = 3; g.beginPath(); g.moveTo(16, 31); g.lineTo(28, 33); g.moveTo(17, 33); g.lineTo(28, 34.4); g.stroke(); // 다리
        g.strokeStyle = sk; g.lineWidth = 2.2; g.beginPath(); g.moveTo(16, 30.4); g.lineTo(28, 32.4); g.stroke();
        const tg = g.createLinearGradient(30, 28, 34, 36); tg.addColorStop(0, sk); tg.addColorStop(1, skd);
        g.fillStyle = tg; g.beginPath(); g.ellipse(36, 31.4, 8.4, 3.6, 0.2, 0, Math.PI * 2); g.fill(); // 몸통
        g.fillStyle = suit; g.fillRect(28.6, 30.4, 4.4, 3.4); if (q % 2 === 0) g.fillRect(37.4, 29.6, 4.2, 3.2);
        head(47, 28.6, 3.6); g.fillStyle = '#141414'; g.fillRect(45, 28.4, 4.4, 1.2);
      } else { // 물가에 기대 수다 떠는 둘
        ring(26, 31, 12, 3.6, 0.4); ring(40, 31, 12, 3.6, 0.4);
        under(26, 34, 6, 2.4); under(40, 34, 6, 2.4);
        const bod = (x: number, s2: string) => { const bg = g.createLinearGradient(x - 5, 24, x + 5, 32); bg.addColorStop(0, sk); bg.addColorStop(1, skd); g.fillStyle = bg; g.beginPath(); g.ellipse(x, 28.4, 5.2, 3.4, 0, Math.PI, Math.PI * 2); g.fill(); if (s2) { g.fillStyle = s2; g.fillRect(x - 4.2, 27.4, 8.4, 1.8); } };
        bod(26, suit); bod(40, '');
        head(26, 20.6, 4.2); head(40, 20.4, 4.4);
        g.fillStyle = hair; g.beginPath(); g.ellipse(23, 24, 2, 4.6, 0.2, 0, Math.PI * 2); g.fill(); // 젖은 긴 머리
        surf(26, 30.4, 7.4, 2); surf(40, 30.4, 7.4, 2);
      }
    });
    // 50차 귀금속 더미: 금빛 무더기 · 목걸이 사슬 · 진주 · 보석 반지 · 시계 · 왕관 (반짝임)
    case 'jewelpile': return pic(70, 52, 35, 44, (_R, g) => {
      E(g, 35, 44, 30, 6, 'rgba(0,0,0,0.13)');
      const r = (k: number) => { const x = Math.sin((v + 5) * 63.1 + k * 23.7) * 43758.5453; return x - Math.floor(x); };
      E(g, 35, 38, 28, 9, '#b8862a'); E(g, 34, 34, 22, 9, '#d8a83a'); E(g, 33, 30, 14, 7, '#f2c84a'); E(g, 30, 27, 6, 3, '#fff0a8');
      for (let k = 0; k < 40; k++) { const x = 8 + r(k) * 54, y = 24 + r(k + 50) * 20; g.fillStyle = ['#ffe07a', '#c9922a', '#fff4c0'][k % 3]; g.fillRect(Math.round(x), Math.round(y), 2, 1); } // 금 사슬 고리
      g.strokeStyle = '#ffe07a'; g.lineWidth = 1.2; for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(18 + k * 16, 34 - k * 2, 9, 4, 0.2 * k, 0, Math.PI); g.stroke(); }
      for (let k = 0; k < 9; k++) { const t = k / 8; g.fillStyle = '#fbf8f0'; g.beginPath(); g.arc(14 + t * 20, 40 - Math.sin(t * Math.PI) * 5, 1.6, 0, Math.PI * 2); g.fill(); } // 진주
      const gem = (x: number, y: number, c: string) => { g.strokeStyle = '#e0b84e'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(x, y + 2, 3, 1.6, 0, 0, Math.PI * 2); g.stroke(); g.fillStyle = c; g.beginPath(); g.moveTo(x, y - 3); g.lineTo(x + 2.4, y); g.lineTo(x, y + 1.4); g.lineTo(x - 2.4, y); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillRect(x - 1, y - 2, 1, 1); };
      gem(22, 26, '#3a7ae8'); gem(44, 30, '#e8283a'); gem(52, 38, '#2ac87a'); gem(28, 36, '#ffffff');
      g.fillStyle = '#3a3a40'; g.fillRect(46, 22, 8, 6); g.fillStyle = '#e8e6e0'; g.beginPath(); g.arc(50, 25, 2.4, 0, Math.PI * 2); g.fill(); g.fillStyle = '#c9a23e'; g.fillRect(49, 20, 2, 2); g.fillRect(49, 28, 2, 2); // 시계
      g.fillStyle = '#e8c24e'; g.beginPath(); g.moveTo(26, 22); for (const [x, y] of [[28, 14], [31, 19], [34, 12], [37, 19], [40, 14], [42, 22]]) g.lineTo(x, y); g.closePath(); g.fill(); g.fillStyle = '#e8283a'; g.fillRect(33, 16, 2, 2); // 작은 왕관
      for (const [x, y] of [[18, 22], [40, 26], [56, 32], [30, 32]]) { g.fillStyle = '#ffffff'; g.fillRect(x, y - 2, 1, 5); g.fillRect(x - 2, y, 5, 1); } // 반짝임
    });
    // 50차 멀쩡한 가전: v 0 = 겹쳐 세운 TV · 1 = 양문 냉장고 · 2 = 세탁기 두 대
    case 'appliance': return pic(72, 76, 36, 68, (_R, g) => {
      // 53차: 바닥에 붙인다 — 둥근 그림자 원판 위에 떠 보이던 것 → 상자 바닥 그대로의 접지 그림자 (먼저 다 깔고 나서 상자)
      const k = v % 3;
      const fp = (ox: number, oy: number, a: number, b: number) => { const S = (i: number, j: number): [number, number] => [ox + (i - a) - (j - b), oy + (i - a) * 0.5 + (j - b) * 0.5]; footShadow(g, [S(0, 0), S(a, 0), S(a, b), S(0, b)]); };
      if (k === 0) { for (const [ox, oy] of [[30, 64], [50, 58], [22, 46]]) fp(ox - 11, oy - 2.5 + 2, 12, 9); }
      else if (k === 1) fp(40, 66, 18, 16);
      else for (const [ox, oy] of [[30, 66], [54, 58]]) fp(ox, oy, 16, 16);
      // 쿼터뷰 상자: (a, b) 바닥 · h 높이 · 바닥 앞 모서리가 (ox, oy). 윗면 · 왼쪽 앞면(+j) · 오른쪽 앞면(+i)
      const box = (ox: number, oy: number, a: number, b: number, h: number, top: string, left: string, right: string) => {
        const S = (i: number, j: number, z: number): [number, number] => [ox + (i - a) - (j - b), oy + (i - a) * 0.5 + (j - b) * 0.5 - z];
        const f = (pts: [number, number][], c: string) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 0.8; g.stroke(); };
        f([S(0, b, 0), S(a, b, 0), S(a, b, h), S(0, b, h)], left);
        f([S(a, 0, 0), S(a, b, 0), S(a, b, h), S(a, 0, h)], right);
        f([S(0, 0, h), S(a, 0, h), S(a, b, h), S(0, b, h)], top);
        return S;
      };
      if (k === 0) {
        for (const [ox, oy, tilt] of [[30, 64, 0], [50, 58, 1], [22, 46, 0]] as [number, number, number][]) {
          box(ox - 11, oy - 0.5, 12, 9, 2, '#3a3a42', '#222228', '#2c2c32'); // TV 받침대 (발판)
          box(ox - 13.5, oy - 4.5, 3, 2, 4, '#4a4a52', '#2a2a30', '#36363c'); // 목
          const S = box(ox, oy - 6, 26, 3, 17, '#2a2a30', '#141418', '#1e1e24');
          const p0 = S(1.5, 3, 1.5), p1 = S(24.5, 3, 1.5), p2 = S(24.5, 3, 15.5), p3 = S(1.5, 3, 15.5);
          g.fillStyle = tilt ? '#2a3e5a' : '#1e2a40'; g.beginPath(); g.moveTo(...p0); g.lineTo(...p1); g.lineTo(...p2); g.lineTo(...p3); g.closePath(); g.fill();
          g.strokeStyle = 'rgba(180,210,255,0.4)'; g.lineWidth = 1; g.beginPath(); g.moveTo(...S(4, 3, 13)); g.lineTo(...S(10, 3, 9)); g.stroke(); // 화면 반사
        }
      } else if (k === 1) {
        const S = box(40, 66, 18, 16, 46, '#e8ecf0', '#c8ced6', '#a8b0ba');
        g.strokeStyle = '#8a929c'; g.lineWidth = 1; g.beginPath(); g.moveTo(...S(9, 16, 1)); g.lineTo(...S(9, 16, 45)); g.stroke(); // 양문 틈
        g.fillStyle = '#6a727c'; for (const [i, z] of [[7.5, 24], [10.5, 24]]) { const [x, y] = S(i, 16, z); g.fillRect(x - 0.5, y - 8, 1.5, 12); } // 손잡이
        g.fillStyle = '#2a3a4a'; { const [x, y] = S(3, 16, 34); g.fillRect(x, y - 5, 4, 5); g.fillStyle = '#7ad8ff'; g.fillRect(x + 1, y - 4, 2, 1); } // 디스플레이
        g.fillStyle = 'rgba(255,255,255,0.35)'; { const [x, y] = S(1, 16, 44); g.fillRect(x, y, 2, 30); }
      } else {
        for (const [ox, oy] of [[30, 66], [54, 58]] as [number, number][]) {
          const S = box(ox, oy, 16, 16, 19, '#f6f6f4', '#e2e2de', '#c8c8c2');
          const [cx, cy] = S(8, 16, 8.5);
          g.fillStyle = '#9aa0a8'; g.beginPath(); g.ellipse(cx, cy, 6.2, 6.8, -0.45, 0, Math.PI * 2); g.fill();
          g.fillStyle = '#3a4a5e'; g.beginPath(); g.ellipse(cx, cy, 4.6, 5.2, -0.45, 0, Math.PI * 2); g.fill();
          g.fillStyle = 'rgba(200,230,255,0.45)'; g.beginPath(); g.ellipse(cx - 1.4, cy - 1.6, 1.6, 2, -0.45, 0, Math.PI * 2); g.fill();
          g.fillStyle = '#b8bcc2'; { const [x, y] = S(3, 16, 17); g.fillRect(x, y, 10, 2); } g.fillStyle = '#5ac87a'; { const [x, y] = S(12, 16, 17); g.fillRect(x, y, 2, 2); } // 조작판
        }
      }
    });
    // ── 52차: 광장의 천사상 · 꽃밭 · 우주센터 마당 · 쓰레기장의 쓰레기차 · 집게 굴삭기 · 낱개 쓰레기 ──
    case 'angelstatue': return pic(255, 357, 128, 299, (_R, g) => {
      // 246차 리모델링: 대리석 세 단 받침(금 띠 · 날개 문장 부조 · 명판) 위, 겹겹이 깃이 난 날개를 활짝 편 천사 — 주름진 옷자락 · 금 허리띠 ·
      //   한 손은 가슴에, 한 손은 별을 높이 든다 · 머리 위 금 고리 · 빛은 왼쪽 위에서 (예전엔 막대 몸에 부채 날개)
      g.scale(1.7, 1.7);
      E(g, 75, 177, 64, 22, 'rgba(0,0,0,0.13)');
      const oct = (cy: number, rx: number, ry: number, hgt: number, top: string, side: string, side2: string) => {
        const pts: [number, number][] = []; for (let q = 0; q < 8; q++) { const a = (q / 8) * Math.PI * 2 + Math.PI / 8; pts.push([75 + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
        const sg = g.createLinearGradient(75 - rx, 0, 75 + rx, 0); sg.addColorStop(0, side); sg.addColorStop(1, side2);
        g.fillStyle = sg; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const [x, y] of pts) g.lineTo(x, y); for (const [x, y] of pts.slice().reverse()) g.lineTo(x, y - hgt); g.closePath(); g.fill();
        g.fillRect(75 - rx, cy - hgt, rx * 2, hgt);
        g.fillStyle = top; g.beginPath(); pts.forEach(([x, y], n) => (n ? g.lineTo(x, y - hgt) : g.moveTo(x, y - hgt))); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 0.8; g.beginPath(); pts.slice(2, 7).forEach(([x, y], n) => (n ? g.lineTo(x, y - hgt) : g.moveTo(x, y - hgt))); g.stroke();
      };
      oct(173, 60, 22, 7, '#fbf9f4', '#e6dfd0', '#c8bfae');
      g.fillStyle = '#d8b450'; g.fillRect(15, 166, 120, 1.6);
      oct(165, 48, 17, 7, '#f8f5ee', '#e2dacb', '#c4baa8');
      // 기둥 받침: 네모진 몸 · 위아래 금 띠 · 앞면 명판과 날개 부조
      { const top = 121, bot = 158;
        const pg = g.createLinearGradient(52, 0, 98, 0); pg.addColorStop(0, '#fbf8f1'); pg.addColorStop(0.55, '#ebe5d8'); pg.addColorStop(1, '#cfc6b4');
        g.fillStyle = pg; g.beginPath(); g.moveTo(54, top + 4); g.lineTo(96, top + 4); g.lineTo(96, bot); g.lineTo(54, bot); g.closePath(); g.fill();
        E(g, 75, top + 4, 21, 6, '#fbf9f4'); E(g, 75, top + 3, 19, 5, '#f4efe4');
        for (const y of [top + 9, bot - 4]) { const gg = g.createLinearGradient(54, 0, 96, 0); gg.addColorStop(0, '#f2d27a'); gg.addColorStop(0.6, '#d8b048'); gg.addColorStop(1, '#a8842c'); g.fillStyle = gg; g.fillRect(54, y, 42, 2.6); }
        g.fillStyle = 'rgba(120,110,90,0.18)'; g.fillRect(60, top + 15, 30, 21); g.fillStyle = '#f6f2e8'; g.fillRect(61, top + 16, 28, 19);
        // 날개 문장 (금)
        g.fillStyle = '#d8b450'; for (const sd of [-1, 1]) for (let q = 0; q < 4; q++) { g.beginPath(); g.ellipse(75 + sd * (4 + q * 2.6), top + 24 - q * 1.2, 3.2 - q * 0.4, 1.3, sd * (0.5 + q * 0.12), 0, Math.PI * 2); g.fill(); }
        g.beginPath(); g.arc(75, top + 25, 2, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#c9a23e'; g.fillRect(66, top + 30, 18, 1.2); g.fillRect(68, top + 32.5, 14, 1);
        g.fillStyle = 'rgba(0,0,0,0.08)'; g.fillRect(90, top + 4, 6, bot - top - 4); }
      // 날개 — 첫째 깃(길고 뾰족) · 둘째 깃 · 덮깃(짧고 둥근) 세 겹, 날개뼈를 따라 바깥 아래로
      const feather = (x: number, y: number, ang: number, len: number, wid: number, col: string) => {
        const dx = Math.cos(ang), dy = Math.sin(ang), px = -dy, py = dx, tx = x + dx * len, ty = y + dy * len;
        g.fillStyle = col; g.beginPath(); g.moveTo(x, y);
        g.quadraticCurveTo(x + dx * len * 0.55 + px * wid, y + dy * len * 0.55 + py * wid, tx, ty);
        g.quadraticCurveTo(x + dx * len * 0.5 - px * wid * 0.55, y + dy * len * 0.5 - py * wid * 0.55, x, y); g.fill();
        g.strokeStyle = 'rgba(118,124,146,0.34)'; g.lineWidth = 0.55; g.stroke();
        g.strokeStyle = 'rgba(160,160,170,0.2)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + dx * len * 0.85, y + dy * len * 0.85); g.stroke();
      };
      const bone = (sd: number, t2: number): [number, number] => { const u = 1 - t2; return [u * u * (75 + sd * 7) + 2 * u * t2 * (75 + sd * 28) + t2 * t2 * (75 + sd * 61), u * u * 76 + 2 * u * t2 * 28 + t2 * t2 * 18]; };
      for (const sd of [-1, 1]) {
        const shade = sd > 0; // 오른쪽 날개는 빛을 등져 조금 어둡게
        for (let q = 0; q <= 9; q++) { const t2 = 0.52 + q * 0.053, [x, y] = bone(sd, t2); feather(x, y, Math.PI / 2 - sd * (0.32 + t2 * 0.62), 48 - q * 2.2, 6, q % 2 ? (shade ? '#e6e3dc' : '#f4f2ec') : (shade ? '#eeebe4' : '#ffffff')); }
        for (let q = 0; q <= 9; q++) { const t2 = 0.08 + q * 0.05, [x, y] = bone(sd, t2); feather(x, y, Math.PI / 2 - sd * (0.08 + t2 * 0.45), 35 + q * 0.9, 6.6, q % 2 ? (shade ? '#e8e4dc' : '#f6f3ec') : (shade ? '#f0ece4' : '#fffdf8')); }
        for (let q = 0; q <= 13; q++) { const t2 = 0.02 + q * 0.065, [x, y] = bone(sd, t2); feather(x, y + 1, Math.PI / 2 - sd * (0.15 + t2 * 0.55), 15 + (q % 3) * 2, 5.4, shade ? '#f2efe8' : '#ffffff'); }
        for (let q = 0; q <= 12; q++) { const t2 = 0.04 + q * 0.07, [x, y] = bone(sd, t2); E(g, x, y + 2, 3.6, 2.2, shade ? '#f4f1ea' : '#ffffff'); }
        g.strokeStyle = shade ? 'rgba(190,186,176,0.9)' : 'rgba(255,255,255,0.95)'; g.lineWidth = 2.2; g.beginPath();
        for (let k = 0; k <= 12; k++) { const [x, y] = bone(sd, k / 12); if (k) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke();
        g.strokeStyle = 'rgba(216,180,80,0.55)'; g.lineWidth = 0.7; g.beginPath(); for (let k = 0; k <= 12; k++) { const [x, y] = bone(sd, k / 12); if (k) g.lineTo(x, y - 1.2); else g.moveTo(x, y - 1.2); } g.stroke();
      }
      // 옷자락: 어깨에서 흘러내려 발치에서 퍼진다 · 왼쪽이 밝다 · 주름 · 금 허리띠 · 밑단 물결
      { const rg = g.createLinearGradient(60, 0, 90, 0); rg.addColorStop(0, '#fdfbf6'); rg.addColorStop(0.5, '#eee8dc'); rg.addColorStop(1, '#cdc4b2');
        g.fillStyle = rg; g.beginPath(); g.moveTo(71, 75); g.quadraticCurveTo(66, 77, 66.5, 82); g.quadraticCurveTo(68, 96, 69, 99); g.quadraticCurveTo(63, 110, 60, 123);
        for (let k = 0; k <= 6; k++) g.quadraticCurveTo(60 + k * 4.8 + 2.4, 126 + (k % 2 ? 1.5 : -0.5), 60 + (k + 1) * 4.8 - 0.4, 123.5);
        g.quadraticCurveTo(87, 110, 81, 99); g.quadraticCurveTo(83, 92, 83.5, 82); g.quadraticCurveTo(84, 77, 79, 75); g.closePath(); g.fill();
        for (const [x0, x1, c2] of [[71, 64, 'rgba(140,128,104,0.32)'], [74, 70, 'rgba(140,128,104,0.3)'], [77, 77, 'rgba(140,128,104,0.34)'], [80, 84, 'rgba(120,110,90,0.4)'], [72.5, 67, 'rgba(255,255,255,0.8)'], [75.5, 74, 'rgba(255,255,255,0.7)']] as [number, number, string][]) {
          g.strokeStyle = c2; g.lineWidth = 0.9; g.beginPath(); g.moveTo(x0, 100); g.bezierCurveTo(x0 + (x1 - x0) * 0.3, 108, x1 - 1, 115, x1, 123); g.stroke(); }
        g.strokeStyle = 'rgba(140,128,104,0.3)'; g.lineWidth = 0.8; for (const x of [70.5, 74, 78]) { g.beginPath(); g.moveTo(x, 80); g.quadraticCurveTo(x + 1, 90, x + 0.5, 97); g.stroke(); }
        const bg = g.createLinearGradient(68, 0, 82, 0); bg.addColorStop(0, '#f6da84'); bg.addColorStop(1, '#b08a2c'); g.fillStyle = bg; g.beginPath(); g.moveTo(68.5, 97); g.quadraticCurveTo(75, 99.5, 81.5, 97); g.lineTo(81.5, 99.6); g.quadraticCurveTo(75, 102, 68.5, 99.6); g.closePath(); g.fill();
        g.fillStyle = '#c9a23e'; g.beginPath(); g.moveTo(77, 100); g.quadraticCurveTo(79, 108, 77.5, 114); g.lineTo(79.5, 114); g.quadraticCurveTo(81, 107, 79, 100); g.closePath(); g.fill(); // 늘어진 띠 끝
      }
      // 가슴에 얹은 왼손 (소매가 드리운다)
      g.fillStyle = '#f1ece2'; g.beginPath(); g.moveTo(67, 80); g.quadraticCurveTo(65, 88, 69, 93); g.quadraticCurveTo(73, 92, 75, 88); g.quadraticCurveTo(71, 86, 70, 80); g.closePath(); g.fill();
      E(g, 75, 87.5, 2.6, 2, '#f8f4ec');
      // 별을 든 오른팔
      g.strokeStyle = '#e2dbcd'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(81, 80); g.quadraticCurveTo(88, 66, 90, 48); g.stroke();
      g.strokeStyle = '#f6f2ea'; g.lineWidth = 3; g.beginPath(); g.moveTo(80.5, 80); g.quadraticCurveTo(87, 66, 89.2, 48); g.stroke(); g.lineCap = 'butt';
      g.fillStyle = '#efe9dd'; g.beginPath(); g.moveTo(80, 76); g.quadraticCurveTo(87, 78, 87, 86); g.quadraticCurveTo(83, 84, 80, 82); g.closePath(); g.fill(); // 소매
      E(g, 90, 46, 2.6, 2.4, '#f8f4ec');
      // 얼굴 · 머리 (뒤로 묶은 물결 머리) · 목
      g.fillStyle = '#ebe5d9'; g.fillRect(73.2, 70, 3.6, 6);
      E(g, 75, 64, 6.2, 7, '#f6f2ea'); g.fillStyle = '#e2dbcd'; g.beginPath(); g.ellipse(76.5, 65, 4.4, 6, 0.2, -0.9, 1.9); g.fill();
      g.fillStyle = '#efe9dc'; for (const [x, y, r2] of [[70, 60, 3.4], [72, 56.5, 3.6], [76, 55.5, 3.8], [79.6, 58, 3.2], [81, 62, 2.8], [80.5, 67, 2.6], [70.2, 65, 2.4]] as [number, number, number][]) { g.beginPath(); g.arc(x, y, r2, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = '#d8d0c0'; for (const [x, y] of [[80.4, 62.5], [79.4, 67.5], [77, 56.5]] as [number, number][]) { g.beginPath(); g.arc(x, y, 1.3, 0, Math.PI * 2); g.fill(); }
      E(g, 73, 64.5, 3.4, 4.2, '#faf7f0'); g.fillStyle = 'rgba(150,140,120,0.55)'; g.fillRect(71.3, 63.6, 1.6, 0.6); g.fillRect(74.2, 63.6, 1.4, 0.6); // 감은 눈
      // 금 고리 (뒤쪽 반 → 앞쪽 반)
      { const hg = g.createRadialGradient(75, 52, 1, 75, 52, 16); hg.addColorStop(0, 'rgba(255,240,180,0.55)'); hg.addColorStop(1, 'rgba(255,240,180,0)'); g.fillStyle = hg; g.beginPath(); g.arc(75, 52, 16, 0, Math.PI * 2); g.fill();
        g.strokeStyle = '#b8902e'; g.lineWidth = 2.2; g.beginPath(); g.ellipse(75, 50.5, 9, 2.8, 0, Math.PI, Math.PI * 2); g.stroke();
        g.strokeStyle = '#f2d27a'; g.lineWidth = 2.2; g.beginPath(); g.ellipse(75, 50.5, 9, 2.8, 0, 0, Math.PI); g.stroke();
        g.strokeStyle = '#fff6cc'; g.lineWidth = 0.8; g.beginPath(); g.ellipse(75, 50.2, 8.4, 2.4, 0, 0.3, 1.6); g.stroke(); }
      // 별 (빛살)
      { const sx2 = 91, sy2 = 36;
        const gl = g.createRadialGradient(sx2, sy2, 1, sx2, sy2, 22); gl.addColorStop(0, 'rgba(255,248,210,0.95)'); gl.addColorStop(0.4, 'rgba(255,236,170,0.4)'); gl.addColorStop(1, 'rgba(255,236,170,0)'); g.fillStyle = gl; g.beginPath(); g.arc(sx2, sy2, 22, 0, Math.PI * 2); g.fill();
        g.strokeStyle = 'rgba(255,240,190,0.7)'; g.lineWidth = 0.7; for (let q = 0; q < 8; q++) { const a = (q / 8) * Math.PI * 2; g.beginPath(); g.moveTo(sx2 + Math.cos(a) * 9, sy2 + Math.sin(a) * 9); g.lineTo(sx2 + Math.cos(a) * (q % 2 ? 15 : 20), sy2 + Math.sin(a) * (q % 2 ? 15 : 20)); g.stroke(); }
        const sgr = g.createLinearGradient(sx2 - 7, sy2 - 7, sx2 + 7, sy2 + 7); sgr.addColorStop(0, '#fff2b8'); sgr.addColorStop(1, '#d8a838');
        g.fillStyle = sgr; g.beginPath(); for (let q = 0; q < 10; q++) { const a = (q / 10) * Math.PI * 2 - Math.PI / 2, rr = q % 2 ? 3.2 : 7.5; g.lineTo(sx2 + Math.cos(a) * rr, sy2 + Math.sin(a) * rr); } g.closePath(); g.fill();
        g.fillStyle = '#ffffff'; g.beginPath(); g.arc(sx2 - 1.2, sy2 - 1.4, 1.3, 0, Math.PI * 2); g.fill(); }
    });
    case 'flowerbed': return pic(122, 68, 61, 48, (_R, g) => {
      g.scale(1.6, 1.6);
      E(g, 38, 30, 34, 11, '#e6e0d4'); E(g, 38, 28, 31, 10, '#fbf8f0'); E(g, 38, 27, 28, 8.5, '#7ab86a'); E(g, 38, 26, 24, 7, '#8ac87a');
      const cols = [['#f28aa8', '#ffffff'], ['#f2d27a', '#ffffff'], ['#c8a8f2', '#f2d27a'], ['#ffffff', '#f28aa8'], ['#f2a87a', '#ffe0a0'], ['#8ac8f2', '#ffffff'], ['#e85a6a', '#f2d27a'], ['#ffffff', '#c8a8f2']][v % 8];
      for (let q = 0; q < 34; q++) { const a = q * 2.399, rr = Math.sqrt(q / 34); const x = 38 + Math.cos(a) * rr * 24, y = 26 + Math.sin(a) * rr * 6.5 - 2; g.fillStyle = cols[q % 2]; g.beginPath(); g.arc(x, y, 1.8, 0, Math.PI * 2); g.fill(); if (q % 5 === 0) { g.fillStyle = '#f2d27a'; g.fillRect(Math.round(x), Math.round(y), 1, 1); } }
    });
    case 'gantry': return pic(110, 270, 55, 250, (_R, g) => {
      E(g, 55, 250, 40, 12, 'rgba(0,0,0,0.13)');
      g.fillStyle = '#e0e2e8'; g.beginPath(); g.moveTo(20, 250); g.lineTo(55, 262); g.lineTo(90, 250); g.lineTo(55, 238); g.closePath(); g.fill();
      for (const x of [36, 62]) { g.fillStyle = x < 50 ? '#f4f5f8' : '#d4d8e0'; g.fillRect(x, 20, 10, 230); }
      g.strokeStyle = '#c9a23e'; g.lineWidth = 1.2; for (let y = 30; y < 246; y += 14) { g.beginPath(); g.moveTo(36, y); g.lineTo(72, y + 14); g.moveTo(72, y); g.lineTo(36, y + 14); g.stroke(); }
      for (let y = 26; y < 250; y += 28) { g.fillStyle = '#e8c24e'; g.fillRect(34, y, 40, 3); }
      for (const y of [70, 150, 210]) { g.fillStyle = '#eceef2'; g.fillRect(6, y, 32, 5); g.fillStyle = '#c9a23e'; g.fillRect(6, y + 5, 32, 2); } // 우주선 쪽으로 뻗은 팔
      g.fillStyle = '#e8322a'; g.beginPath(); g.arc(54, 14, 3, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#b8bcc6'; g.beginPath(); g.moveTo(54, 20); g.lineTo(54, 10); g.stroke();
    });
    case 'fueltank': return pic(84, 124, 42, 110, (_R, g) => {
      E(g, 42, 110, 34, 10, 'rgba(0,0,0,0.13)');
      if (v % 2) {
        for (const [x, y] of [[20, 108], [64, 108], [30, 112], [54, 112]]) { g.fillStyle = '#b8bcc6'; g.fillRect(x - 1, y - 40, 3, 40); }
        const gr = g.createRadialGradient(34, 46, 6, 42, 58, 36); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.7, '#e6e8ee'); gr.addColorStop(1, '#b8bfcc');
        g.fillStyle = gr; g.beginPath(); g.arc(42, 58, 32, 0, Math.PI * 2); g.fill();
        g.strokeStyle = '#e0b84e'; g.lineWidth = 2; g.beginPath(); g.ellipse(42, 58, 32, 6, 0, 0, Math.PI); g.stroke();
      } else {
        const gr = g.createLinearGradient(14, 0, 70, 0); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.6, '#e6e8ee'); gr.addColorStop(1, '#b0b8c4');
        g.fillStyle = gr; g.fillRect(14, 22, 56, 86); E(g, 42, 108, 28, 7, '#c4cad4'); E(g, 42, 22, 28, 7, '#f6f7fa');
        for (const y of [40, 72]) { g.fillStyle = '#e0b84e'; g.fillRect(14, y, 56, 4); }
        g.fillStyle = '#2a3a5a'; g.fillRect(30, 50, 24, 14); g.fillStyle = '#f6e2a0'; g.font = 'bold 9px system-ui'; g.textAlign = 'center'; g.fillText('H₂', 42, 61);
      }
    });
    case 'radar': return pic(84, 116, 42, 104, (_R, g) => {
      E(g, 42, 104, 26, 8, 'rgba(0,0,0,0.13)');
      g.fillStyle = '#d4d8e0'; g.fillRect(36, 60, 12, 44); g.fillStyle = '#f4f5f8'; g.fillRect(36, 60, 6, 44); E(g, 42, 104, 16, 5, '#c4cad4');
      g.save(); g.translate(42, 46); g.rotate(-0.45);
      const gr = g.createLinearGradient(-34, 0, 34, 0); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#c2c8d4');
      g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, 34, 20, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#e0b84e'; g.lineWidth = 2; g.stroke();
      g.fillStyle = '#dfe3ea'; g.beginPath(); g.ellipse(0, 2, 24, 13, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#9aa2ae'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, 2); g.lineTo(0, -22); g.stroke(); g.fillStyle = '#e8322a'; g.beginPath(); g.arc(0, -23, 2.2, 0, Math.PI * 2); g.fill();
      g.restore();
    });
    case 'padlight': return pic(14, 16, 7, 12, (_R, g) => {
      E(g, 7, 12, 5, 2, 'rgba(0,0,0,0.15)'); g.fillStyle = '#c9a23e'; g.fillRect(5, 6, 4, 6);
      const gl = g.createRadialGradient(7, 6, 0.5, 7, 6, 6); gl.addColorStop(0, '#fffbe0'); gl.addColorStop(1, 'rgba(255,230,150,0)'); g.fillStyle = gl; g.beginPath(); g.arc(7, 6, 6, 0, Math.PI * 2); g.fill();
    });
    case 'flag': return pic(40, 96, 6, 92, (_R, g) => {
      E(g, 6, 92, 5, 2, 'rgba(0,0,0,0.15)'); g.fillStyle = '#e0e2e8'; g.fillRect(5, 6, 2, 86); g.fillStyle = '#e8c24e'; g.beginPath(); g.arc(6, 5, 2.5, 0, Math.PI * 2); g.fill();
      const wv = v % 3;
      g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(7, 9); for (let x = 0; x <= 30; x += 3) g.lineTo(7 + x, 9 + Math.sin(x * 0.25 + wv) * 2); for (let x = 30; x >= 0; x -= 3) g.lineTo(7 + x, 29 + Math.sin(x * 0.25 + wv) * 2); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(0,0,0,0.12)'; g.stroke();
      g.fillStyle = '#e0b84e'; g.beginPath(); g.moveTo(22, 19); for (let q = 0; q < 4; q++) g.lineTo(22 - 3 - q * 2, 15 + q * 2.5); g.lineTo(22, 22); for (let q = 3; q >= 0; q--) g.lineTo(22 + 3 + q * 2, 15 + q * 2.5); g.closePath(); g.fill();
    });
    case 'litter': return pic(44, 28, 22, 20, (_R, g) => {
      E(g, 22, 20, 16, 4, 'rgba(0,0,0,0.1)');
      const k = v % 6;
      if (k === 0) { g.fillStyle = '#1e1e1e'; g.fillRect(10, 10, 9, 10); g.fillStyle = '#c9a23e'; g.fillRect(10, 10, 9, 2); g.fillStyle = '#f2c8d4'; g.fillRect(24, 13, 9, 7); } // 쇼핑백 둘
      else if (k === 1) { g.fillStyle = '#e85a6a'; g.fillRect(12, 16, 8, 3); g.fillRect(18, 11, 2, 6); g.fillStyle = '#2a5a3a'; g.fillRect(26, 9, 3, 11); g.fillStyle = '#e0b84e'; g.fillRect(26, 7, 2, 2); } // 하이힐 · 샴페인 병
      else if (k === 2) { g.fillStyle = '#f28aa8'; g.fillRect(8, 9, 12, 10); g.fillStyle = '#ffffff'; g.fillRect(13, 9, 2, 10); g.fillRect(8, 13, 12, 2); g.fillStyle = '#8ac8f2'; g.fillRect(24, 12, 10, 8); g.fillStyle = '#c9a23e'; g.fillRect(28, 12, 2, 8); } // 뜯지 않은 선물 상자
      else if (k === 3) { g.fillStyle = '#1e1e24'; g.beginPath(); g.moveTo(6, 18); g.lineTo(30, 20); g.lineTo(38, 14); g.lineTo(14, 12); g.closePath(); g.fill(); g.fillStyle = '#2a3e5a'; g.beginPath(); g.moveTo(9, 17); g.lineTo(29, 18.6); g.lineTo(35, 14); g.lineTo(15, 12.6); g.closePath(); g.fill(); } // 엎어진 TV
      else if (k === 4) { g.fillStyle = '#fbfaf6'; g.fillRect(6, 12, 30, 7); g.fillStyle = '#e8e4dc'; g.fillRect(6, 12, 30, 2); for (let x = 8; x < 34; x += 4) { g.fillStyle = '#d8d4cc'; g.fillRect(x, 14, 1, 4); } } // 매트리스
      else { g.fillStyle = '#7a4a2a'; g.fillRect(10, 12, 10, 8); g.fillStyle = '#c89a5a'; g.fillRect(11, 13, 8, 1); g.strokeStyle = '#e0b84e'; g.beginPath(); g.ellipse(15, 12, 3, 3, 0, Math.PI, 0); g.stroke(); g.fillStyle = '#ffe07a'; for (let q = 0; q < 6; q++) g.fillRect(24 + q * 2, 17 - (q % 2), 2, 1); } // 가방 · 금 사슬
    });
    case 'garbagetruck': return pic(170, 124, 82, 86, (_R, g) => {
      // 53차: 그림자가 차 옆으로 비껴 떠 보이던 것 → 차 바닥 그대로 그림자 · 바퀴 밑 접지 · 기준점 = 차 바닥 가운데
      // 쿼터뷰 상자: 길이 방향 = +i (오른쪽 아래)
      const S = (i: number, j: number, z: number): [number, number] => [60 + i * 1.6 - j * 1.6, 60 + i * 0.8 + j * 0.8 - z];
      footShadow(g, [S(-3, -1, 0), S(48, -1, 0), S(48, 19, 0), S(-3, 19, 0)], 0.3, 4, 2);
      footShadow(g, [S(-24, 1, 0), S(-4, 1, 0), S(-4, 17, 0), S(-24, 17, 0)], 0.16, 2, 1); // 쏟아진 더미 밑
      const f = (pts: [number, number][], c: string) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); g.strokeStyle = 'rgba(0,0,0,0.22)'; g.lineWidth = 0.8; g.stroke(); };
      const bx = (i0: number, j0: number, i1: number, j1: number, z0: number, z1: number, top: string, left: string, right: string) => { f([S(i0, j1, z0), S(i1, j1, z0), S(i1, j1, z1), S(i0, j1, z1)], left); f([S(i1, j0, z0), S(i1, j1, z0), S(i1, j1, z1), S(i1, j0, z1)], right); f([S(i0, j0, z1), S(i1, j0, z1), S(i1, j1, z1), S(i0, j1, z1)], top); };
      // 바퀴
      for (const i of [8, 30, 40]) for (const j of [0, 18]) { const [x, y] = S(i, j + (j ? 0.5 : 0), 5); g.fillStyle = 'rgba(30,24,16,0.45)'; g.beginPath(); g.ellipse(x + 1, y + 6, 6, 2, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#1e1e22'; g.beginPath(); g.ellipse(x, y, 5, 6, -0.5, 0, Math.PI * 2); g.fill(); g.fillStyle = '#c9c9c9'; g.beginPath(); g.ellipse(x, y, 2, 2.4, -0.5, 0, Math.PI * 2); g.fill(); }
      bx(0, 0, 46, 18, 6, 9, '#4a4a50', '#3a3a40', '#2e2e34'); // 차대
      bx(0, 1, 32, 17, 9, 38, '#f4f5f8', '#e2e4ea', '#c8ccd6'); // 압축 적재함 (흰색 · 금 띠)
      f([S(0, 17, 22), S(32, 17, 22), S(32, 17, 25), S(0, 17, 25)], '#e0b84e');
      bx(33, 2, 46, 16, 9, 30, '#f8f9fc', '#eceef2', '#d4d8e0'); // 운전석
      f([S(38, 16, 20), S(45, 16, 20), S(45, 16, 28), S(38, 16, 28)], '#8ab0d8'); f([S(46, 4, 20), S(46, 14, 20), S(46, 14, 28), S(46, 4, 28)], '#6a90b8');
      // 뒤쪽 뚜껑이 열리고 쏟아지는 더미
      f([S(-2, 1, 38), S(-2, 17, 38), S(-6, 17, 26), S(-6, 1, 26)], '#d8dbe2');
      const r = (k: number) => { const x = Math.sin(k * 77.7 + 3.3) * 43758.5; return x - Math.floor(x); };
      for (let q = 0; q < 18; q++) { const [x, y] = S(-10 - r(q) * 12, 2 + r(q + 30) * 14, 2 + r(q + 60) * 10); g.fillStyle = ['#f28aa8', '#8ac8f2', '#f2d27a', '#1e1e1e', '#ffffff', '#7a4a2a', '#e85a6a'][q % 7]; g.fillRect(Math.round(x) - 3, Math.round(y) - 3, 5 + (q % 3) * 2, 4 + (q % 2) * 2); }
      { const [x, y] = S(20, 17, 30); g.fillStyle = '#c9a23e'; g.font = 'bold 7px system-ui'; g.fillText('♲', x - 3, y); }
    });
    case 'grabber': return pic(200, 210, 96, 186, (_R, g) => {
      footShadow(g, [[38, 177], [138, 196], [160, 184], [60, 165]], 0.32, 5, 2); // 궤도 바닥
      footShadow(g, [[60, 162], [126, 174], [142, 162], [78, 150]], 0.12, 10, 4); // 몸통이 드리운 그림자
      E(g, 34, 150, 14, 4, 'rgba(60,48,30,0.14)'); // 공중의 집게 그림자 (땅에)
      // 무한궤도 · 몸통 · 운전석
      g.fillStyle = '#2a2a2e'; g.beginPath(); g.moveTo(40, 176); g.lineTo(136, 194); g.lineTo(156, 182); g.lineTo(60, 164); g.closePath(); g.fill();
      g.fillStyle = '#3a3a40'; g.beginPath(); g.moveTo(40, 176); g.lineTo(136, 194); g.lineTo(136, 186); g.lineTo(40, 168); g.closePath(); g.fill();
      for (let q = 0; q < 10; q++) { g.fillStyle = '#55555c'; g.fillRect(44 + q * 9.4, 170 + q * 1.8, 3, 6); }
      g.fillStyle = '#e8c24e'; g.beginPath(); g.moveTo(60, 160); g.lineTo(124, 172); g.lineTo(140, 160); g.lineTo(76, 148); g.closePath(); g.fill();
      g.fillStyle = '#c9a23e'; g.beginPath(); g.moveTo(60, 160); g.lineTo(124, 172); g.lineTo(124, 150); g.lineTo(60, 138); g.closePath(); g.fill();
      g.fillStyle = '#d9b44a'; g.beginPath(); g.moveTo(124, 172); g.lineTo(140, 160); g.lineTo(140, 138); g.lineTo(124, 150); g.closePath(); g.fill();
      g.fillStyle = '#f6dc8a'; g.beginPath(); g.moveTo(60, 138); g.lineTo(124, 150); g.lineTo(140, 138); g.lineTo(76, 126); g.closePath(); g.fill();
      g.fillStyle = '#efc848'; g.fillRect(96, 104, 30, 40); g.fillStyle = '#8ab0d8'; g.fillRect(100, 108, 22, 18); g.fillStyle = '#b8d4f0'; g.fillRect(100, 108, 22, 5); g.fillStyle = '#c9a23e'; g.fillRect(126, 104, 6, 40);
      // 붐 · 암 · 집게 (쓰레기를 집어 올린 채)
      g.strokeStyle = '#d9b44a'; g.lineCap = 'round'; g.lineWidth = 11; g.beginPath(); g.moveTo(92, 132); g.lineTo(60, 52); g.stroke();
      g.strokeStyle = '#efc848'; g.lineWidth = 8; g.beginPath(); g.moveTo(60, 52); g.lineTo(28, 96); g.stroke();
      g.strokeStyle = '#3a3a40'; g.lineWidth = 3; g.beginPath(); g.moveTo(84, 120); g.lineTo(64, 66); g.stroke();
      g.fillStyle = '#55555c'; g.beginPath(); g.arc(60, 52, 6, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(28, 96, 5, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#4a4a50'; g.lineWidth = 3; for (let q = 0; q < 5; q++) { const a = -2.2 + q * 0.55; g.beginPath(); g.moveTo(28, 98); g.quadraticCurveTo(28 + Math.cos(a) * 16, 106 + Math.sin(a) * 4, 28 + Math.cos(a) * 12, 124); g.stroke(); }
      for (let q = 0; q < 9; q++) { g.fillStyle = ['#f28aa8', '#1e1e24', '#8ac8f2', '#f2d27a', '#7a4a2a', '#ffffff'][q % 6]; g.fillRect(18 + (q * 7) % 20, 108 + (q * 5) % 12, 6, 5); }
      g.fillStyle = 'rgba(255,255,255,0.55)'; for (let q = 0; q < 4; q++) g.fillRect(22 + q * 5, 128 + q * 6, 2, 2); // 떨어지는 부스러기
    });
    case 'chicken': return pic(24, 24, 12, 21, (R, g) => {
      // 103차 암탉: 통통한 적갈색 몸 · 밝은 가슴 · 짙은 날개깃 · 짧게 치켜든 꼬리 · 작은 볏과 턱볏 (v 1 = 모이 쪼기 · 2 = 푸드덕 날개를 든다)
      E(g, 12, 21, 7, 2, 'rgba(0,0,0,0.15)');
      const dn = v % 3 === 1 ? 3 : 0, flap = v % 3 === 2;
      R(10, 17, 1, 3, '#d8962a'); R(13, 17, 1, 3, '#d8962a'); R(9, 20, 3, 1, '#c8862a'); R(12, 20, 3, 1, '#c8862a');
      g.fillStyle = '#4a2614'; g.beginPath(); g.moveTo(6, 14); g.lineTo(2.5, 7); g.lineTo(5, 8.5); g.lineTo(4.5, 5.5); g.lineTo(8, 9.5); g.lineTo(8.5, 13); g.closePath(); g.fill(); // 꼬리깃
      g.fillStyle = '#6a3a1c'; g.fillRect(4, 8, 1, 3); g.fillRect(6, 9, 1, 3);
      E(g, 11, 14, 6.4, 4.8, '#a4522a'); E(g, 14.2, 14.6, 3.4, 3.6, '#c8783e'); E(g, 11, 17.2, 4.6, 1.5, '#86401e'); // 몸 · 가슴 · 배 그늘
      if (flap) {
        g.fillStyle = '#7a3a1a'; g.beginPath(); g.moveTo(8, 13); g.lineTo(4, 6); g.lineTo(7, 7); g.lineTo(8, 5); g.lineTo(10, 8); g.lineTo(12, 12); g.closePath(); g.fill();
        g.fillStyle = '#9a5226'; g.fillRect(6, 8, 1, 3); g.fillRect(8, 7, 1, 4);
      } else {
        E(g, 9.8, 14, 3.9, 2.6, '#7a3a1a'); R(7, 15, 5, 1, '#5a2a12'); R(8, 13, 4, 1, '#9a5226');
      }
      E(g, 14.6, 11 + dn * 0.6, 2.2, 2.8, '#ac5a2e'); E(g, 15.6, 8.6 + dn, 2.6, 2.6, '#b2602e'); // 목 · 머리
      R(15, 5 + dn, 2, 1, '#d8322a'); R(16, 4 + dn, 1, 1, '#e0402e'); // 작은 볏
      R(18, 8 + dn, 2, 1, '#ecbc44'); R(17, 10 + dn, 1, 2, '#d8322a'); R(16, 7 + dn, 1, 1, '#140e0a');
    });
    // 52차 후속: 식당 · 카페 앞 바깥 자리 (흰 대리석 둥근 탁자 · 금빛 의자 넷 · 찻주전자) — 쿼터뷰 입체
    case 'hcafe': return pic(72, 52, 36, 38, (_R, g) => drawTableSet(g, 36, 38, 'heaven', v));
    // 52차 후속: 천사가 끄는 흰 수레 (o = 종류 × 2 + 방향 · 종류 0 만나 빵 · 1 솜구름 사탕 · 2 생명 과일)
    case 'hcart': return pic(72, 80, 36, 62, (_R, g) => drawCart(g, 36, 62, (o & 1) as 0 | 1, 'heaven', HCART_GOODS[(o >> 1) % 3], v));
    // 53차 하늘을 보는 망원경: 금빛 받침 기둥 · 둥근 몸통(하늘 쪽을 본다) · 접안경 · 동전 넣는 곳
    case 'telescope': return pic(36, 60, 18, 54, (_R, g) => {
      E(g, 18, 54, 9, 3.5, 'rgba(0,0,0,0.14)'); E(g, 18, 53, 6, 2.5, '#b8902e');
      g.fillStyle = '#c9a23e'; g.fillRect(16, 26, 4, 27); g.fillStyle = '#f2d27a'; g.fillRect(16, 26, 1.5, 27);
      g.fillStyle = '#d9b04a'; g.beginPath(); g.ellipse(18, 24, 6, 4, 0, 0, Math.PI * 2); g.fill();
      g.save(); g.translate(18, 18); g.rotate(-0.45);
      g.fillStyle = '#e8ecef'; g.beginPath(); g.roundRect(-11, -5, 22, 10, 4); g.fill(); g.fillStyle = '#c8d0d6'; g.fillRect(-11, 1, 22, 4);
      g.fillStyle = '#34445e'; g.beginPath(); g.ellipse(11, 0, 3, 5, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#8ac8f2'; g.beginPath(); g.ellipse(11.5, -1, 1.5, 2.5, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#2a2a2e'; g.fillRect(-14, -3, 4, 6); g.restore();
    });
    // 53차 하늘을 보는 벤치: 흰 대리석 받침 · 나무 앉음판 · 등받이 (뒤쪽 — 북쪽 하늘을 본다)
    case 'skybench': return pic(84, 56, 42, 38, (_R, g) => {
      // 90차: 하늘(북쪽 섬 끝)을 바라보도록 — 등받이가 이쪽(앞), 앉음판은 그 너머 · 섬 끝을 따라 i 방향으로 길게
      // 228차 입체: 떠 보이던 가는 다리를 두툼한 대리석 받침(윗면 · 앞면 · 옆면)으로, 앉음판 · 등받이에 두께를 주고 받침 밑에 짙은 그림자
      const P = (i: number, j: number, z = 0): [number, number] => [42 + (i - j) * 32, 38 + (i + j) * 16 - z];
      const pl = (pts: [number, number][], col: string) => { g.fillStyle = col; g.beginPath(); pts.forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
      /** 상자 (i0..i1, j0..j1, z0..z1): 윗면 · 남서(앞) 면 · 남동(옆) 면 */
      const box = (i0: number, i1: number, j0: number, j1: number, z0: number, z1: number, top: string, front: string, sideC: string) => {
        pl([P(i1, j0, z0), P(i1, j1, z0), P(i1, j1, z1), P(i1, j0, z1)], sideC);
        pl([P(i0, j1, z0), P(i1, j1, z0), P(i1, j1, z1), P(i0, j1, z1)], front);
        pl([P(i0, j0, z1), P(i1, j0, z1), P(i1, j1, z1), P(i0, j1, z1)], top);
      };
      E(g, 42, 40, 36, 8, 'rgba(40,60,90,0.16)');
      for (const a of [-0.78, 0.62]) { pl([P(a - 0.04, -0.34, 0), P(a + 0.2, -0.34, 0), P(a + 0.2, 0.24, 0), P(a - 0.04, 0.24, 0)], 'rgba(30,40,60,0.22)'); box(a, a + 0.16, -0.3, 0.2, 0, 8, '#fbf8f2', '#e6dfd2', '#cfc6b6'); }
      box(-1, 1, -0.38, 0.16, 8, 10.5, '#e2cba2', '#b89a72', '#a8885e'); // 앉음판 (두께)
      for (const a of [-0.95, -0.32, 0.32, 0.95]) pl([P(a - 0.01, -0.38, 10.5), P(a + 0.01, -0.38, 10.5), P(a + 0.01, 0.16, 10.5), P(a - 0.01, 0.16, 10.5)], '#c8ae84'); // 앉음판 나뭇결
      for (const a of [-0.7, 0, 0.7]) box(a - 0.04, a + 0.04, 0.18, 0.28, 10.5, 20, '#c4a274', '#a8865e', '#94744e'); // 등받이 살
      box(-1, 1, 0.16, 0.3, 17.5, 22.5, '#f0dcb6', '#c8b08a', '#b49a72'); // 등받이 판 (두께)
    });
    // 90차 넓은 유리 난간 (전망대 섬 끝 한 칸씩): 칸의 북쪽 변을 따라 맑은 유리판 · 금 손잡이 · 금 기둥
    case 'glassrail': return pic(72, 60, 36, 44, (_R, g) => {
      const P = (i: number, j: number, z = 0): [number, number] => [36 + (i - j) * 32, 44 + (i + j) * 16 - z];
      const pl = (pts: [number, number][], col: string, a = 1) => { g.globalAlpha = a; g.fillStyle = col; g.beginPath(); pts.forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); g.globalAlpha = 1; };
      // 228차: o 0 = 북쪽 변 (i 방향) · 1 = 동쪽 변 · 2 = 서쪽 변 (j 방향 — 계단처럼 꺾인 가장자리를 잇는다)
      const side = o === 1 || o === 2, X = o === 1 ? 0.46 : -0.46, y = -0.46;
      const Q = (t: number, z: number, d = 0): [number, number] => (side ? P(X + d, t, z) : P(t, y + d, z));
      pl([Q(-0.5, 1), Q(0.5, 1), Q(0.5, 20), Q(-0.5, 20)], '#dff2fc', 0.32);
      pl([Q(-0.45, 3), Q(-0.15, 3), Q(0.05, 18), Q(-0.25, 18)], '#ffffff', 0.25);
      pl([Q(-0.5, 0), Q(0.5, 0), Q(0.5, 2), Q(-0.5, 2)], '#c9a23e');
      pl([Q(-0.5, 20), Q(0.5, 20), Q(0.5, 22.5), Q(-0.5, 22.5)], '#e8c86a');
      pl([Q(-0.5, 22.5, -0.06), Q(0.5, 22.5, -0.06), Q(0.5, 22.5), Q(-0.5, 22.5)], '#f6e2a0');
      for (const a of [-0.5, 0.5]) pl([Q(a - 0.03, 0), Q(a + 0.03, 0), Q(a + 0.03, 22), Q(a - 0.03, 22)], '#b8902e');
    });
    // 53차 유리 전망대: 섬 가장자리 너머 빈 하늘 위로 튀어나온 유리 바닥 · 금빛 난간 (위에 서지는 못한다 — 보는 곳)
    case 'skydeck': return pic(120, 70, 60, 40, (_R, g) => {
      const P = (i: number, j: number, z = 0): [number, number] => [60 + (i - j) * 32, 40 + (i + j) * 16 - z];
      const pl = (pts: [number, number][], col: string, a = 1) => { g.globalAlpha = a; g.fillStyle = col; g.beginPath(); pts.forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); g.globalAlpha = 1; };
      pl([P(-0.9, -0.9), P(0.9, -0.9), P(0.9, 0.9), P(-0.9, 0.9)], '#cfe8f6', 0.45);
      pl([P(-0.9, 0.9), P(0.9, 0.9), P(0.9, 0.9, -4), P(-0.9, 0.9, -4)], '#c9a23e');
      pl([P(0.9, -0.9), P(0.9, 0.9), P(0.9, 0.9, -4), P(0.9, -0.9, -4)], '#a8862e');
      for (const [a0, a1] of [[P(-0.9, -0.9, 18), P(0.9, -0.9, 18)], [P(0.9, -0.9, 18), P(0.9, 0.9, 18)], [P(-0.9, -0.9, 18), P(-0.9, 0.9, 18)]] as const) { g.strokeStyle = '#d9b04a'; g.lineWidth = 2; g.beginPath(); g.moveTo(a0[0], a0[1]); g.lineTo(a1[0], a1[1]); g.stroke(); }
      for (const [i, j] of [[-0.9, -0.9], [0.9, -0.9], [0.9, 0.9], [-0.9, 0.9], [0, -0.9], [0.9, 0]]) { const a0 = P(i, j, 0), a1 = P(i, j, 18); g.strokeStyle = '#c9a23e'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(a0[0], a0[1]); g.lineTo(a1[0], a1[1]); g.stroke(); }
      pl([P(-0.9, -0.9, 2), P(0.9, -0.9, 2), P(0.9, -0.9, 16), P(-0.9, -0.9, 16)], '#e6f4fc', 0.25);
      pl([P(0.9, -0.9, 2), P(0.9, 0.9, 2), P(0.9, 0.9, 16), P(0.9, -0.9, 16)], '#e6f4fc', 0.3);
    });
    // 53차 택시 천사 정류장: 금빛 기둥(둥근 그늘) · 흰 둥근 표지판(날개 · 금테 · 기울어진 두께) · 받침
    case 'taxistand': return pic(40, 96, 20, 90, (_R, g) => {
      E(g, 20, 90, 11, 4, 'rgba(0,0,0,0.14)');
      E(g, 20, 89, 7, 3, '#b8902e'); E(g, 20, 88, 6, 2.5, '#d9b04a');
      const pole = g.createLinearGradient(17, 0, 23, 0); pole.addColorStop(0, '#f6dc8a'); pole.addColorStop(0.5, '#d9b04a'); pole.addColorStop(1, '#8a661c');
      g.fillStyle = pole; g.fillRect(18, 28, 4, 60);
      g.fillStyle = '#c9a23e'; g.beginPath(); g.ellipse(21.5, 20, 15, 14, 0, 0, Math.PI * 2); g.fill(); // 두께 (뒤로 비껴 보이는 테)
      g.fillStyle = '#e8c86a'; g.beginPath(); g.ellipse(20, 20, 15, 14, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fffcf2'; g.beginPath(); g.ellipse(20, 20, 12.5, 11.5, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#34445e'; g.beginPath(); g.moveTo(8.5, 23); g.quadraticCurveTo(10, 11, 20, 10); g.quadraticCurveTo(15, 15, 17, 16); g.quadraticCurveTo(12, 18, 15, 20); g.quadraticCurveTo(11, 21, 8.5, 23); g.fill();
      g.beginPath(); g.moveTo(31.5, 23); g.quadraticCurveTo(30, 11, 20, 10); g.quadraticCurveTo(25, 15, 23, 16); g.quadraticCurveTo(28, 18, 25, 20); g.quadraticCurveTo(29, 21, 31.5, 23); g.fill();
      g.fillStyle = '#d9b04a'; g.beginPath(); g.arc(20, 25, 2.5, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.55)'; g.beginPath(); g.ellipse(15, 15, 4, 2, -0.6, 0, Math.PI * 2); g.fill();
    });
    case 'icecream': return pic(44, 56, 22, 50, (R, g) => {
      E(g, 22, 50, 16, 4, 'rgba(0,0,0,0.12)');
      R(8, 30, 28, 18, '#fbfaf6'); R(8, 30, 28, 4, '#8ac8f2'); R(10, 48, 4, 3, '#4a4a4e'); R(30, 48, 4, 3, '#4a4a4e');
      for (let k = 0; k < 10; k++) { g.fillStyle = k % 2 ? '#f28aa8' : '#ffffff'; g.beginPath(); g.moveTo(22, 4); g.lineTo(6 + k * 3.2, 18); g.lineTo(9.2 + k * 3.2, 18); g.closePath(); g.fill(); }
      R(21, 18, 2, 12, '#c9a23e');
      E(g, 15, 33, 3, 3, '#f2d27a'); E(g, 22, 33, 3, 3, '#f28aa8'); E(g, 29, 33, 3, 3, '#a8e0a0');
    });
  }
  return pic(2, 2, 1, 1, () => {});
}
