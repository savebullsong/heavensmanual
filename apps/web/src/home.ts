// 35차 내 집: 방콕 아속의 콘도(฿1,200,000) · 서울 역삼의 아파트(₩3,500,000,000) — 사면 들어가 쉴 수 있는 방이 된다.
// 가구점에서 산 가구는 따로 들고 다니지 않고, 가지고 있는 집에 저절로 놓인다 (같은 자리의 가구는 가장 좋은 것 하나만).
// 통장과 같이, 집과 가구는 다음 생에도 남는다 (영혼 앞으로 된 등기).
import type { Zone, Building, Furn } from './zone.ts';
import { walkable, tileAt } from './zone.ts';
import type { Lang } from './i18n.ts';
import { yearNo } from './clock.ts';

/** 187차 뉴욕: 콘도(nyc) · 14번가 스튜디오 한 칸(nycroom) — 비싼 동네는 방 한 칸도 사고판다 */
export type EstateCity = 'bkk' | 'seoul' | 'hk' | 'nyc' | 'nycroom' | 'paris' | 'parisroom' | 'dubai' | 'baba' | 'dubairoom'; // 230차 두바이: 마리나 탑 투베드(dubai) · 마리나 워크 스튜디오 한 칸(dubairoom) // 188차 파리: 오스만 아파트(paris) · 지붕 밑 하녀방 한 칸(parisroom)
/** 집값 (바트 셈 · 서울은 ₩1 = ฿1/40 이라 ₩3,500,000,000 = ฿87,500,000) */
export const HOME_PRICE: Record<EstateCity, number> = { bkk: 1_200_000, seoul: 87_500_000, hk: 12_800_000 / 0.22, nyc: 3_250_000 * 35, nycroom: 835_000 * 35, paris: 2_350_000 / 0.026, parisroom: 105_000 / 0.026, dubai: 2_500_000 / 0.108, baba: 62_000 * 35, dubairoom: 1_035_000 / 0.108 }; // 230차 두바이 (AED 1 = ฿9.26): 마리나 투베드 AED 2,500,000 · 스튜디오 AED 1,035,000 (2026년 마리나 완공 매물 실거래 중앙값) // 188차 파리 8구 샹젤리제 언저리: 오스만 아파트 130m² 남짓 €2,350,000(㎡당 €18,000 — 8구 평균 €12,000대의 윗자리) · 7층 하녀방 9m² €105,000 (손본 것 · 같은 동네 €86,000~110,000) // 116차 홍콩: 코즈웨이베이 하버 뷰 HK$12,800,000 (HK$1 = ฿1/0.22 · 30평 남짓에 서울 강남의 3분의 2 값)
// 187차 뉴욕 (USD $1 = ฿35): 유니언스퀘어 공원 쪽 투베드 콘도 $3,250,000 · 14번가 스튜디오 $835,000 (2025년 유니언스퀘어 스튜디오 실거래 $775,000~$869,000)
/**
 * 200차 집 시세: 한 해(윤회력 1월 1일 · 현실 30일 — 348차, 예전엔 현실 달력의 달)에 한 번, 도시마다 다르게 정해진 오르내림 — 평균 +1.5%, 한 번에 −2% ~ +5%.
 * 처음(2026년 12월)은 분양가 그대로. 같은 해면 누가 보든 같은 값 (기기 · 서버 없이 셈만으로)
 */
const MKT0 = 2026 * 12 + 11;
/** 몇 번째 시세인가 — 2027년 1월(윤회력 694년 · 695년의 초입)까지가 첫 오르내림, 그 뒤로 윤회력의 해가 바뀔 때마다 하나씩 */
export const monthIdx = (at?: number) => MKT0 + Math.max(1, yearNo(at) - 693);
function mktU(city: string, m: number) { let x = 2166136261; for (const ch of `${city}:${m}`) { x ^= ch.charCodeAt(0); x = Math.imul(x, 16777619) >>> 0; } x = Math.imul(x ^ (x >>> 15), 2246822507) >>> 0; return ((x ^ (x >>> 13)) >>> 0) / 4294967296; }
export const mktStep = (city: string, m: number) => 0.015 + (mktU(city, m) - 0.5) * 0.07;
export function marketFactor(city: EstateCity, at?: number) { let f = 1; for (let m = MKT0 + 1, m1 = monthIdx(at); m <= m1; m++) f *= 1 + mktStep(city, m); return f; }
export const marketPrice = (city: EstateCity, at?: number) => Math.round(HOME_PRICE[city] * marketFactor(city, at));
/** 지난해보다 몇 % (올해의 오르내림) */
export const marketMove = (city: EstateCity, at?: number) => (monthIdx(at) > MKT0 ? mktStep(city, monthIdx(at)) : 0);
/** 집을 팔 때 중개 수수료 */
export const SALE_FEE = 0.02;

type Slot = 'bed' | 'sofa' | 'tv' | 'table' | 'fridge' | 'washer' | 'shelf' | 'wardrobe' | 'mirror' | 'lamp' | 'rug' | 'plant' | 'treadmill' | 'safe' | 'lowtable' | 'punchbag'
  | 'bath' | 'kitchen' | 'dining' | 'counter' | 'hanger' | 'display' | 'deco'; // 200차 욕실 · 주방 · 식탁 세트 · 상가 가구
/** 조각 하나 [첫 칸에서 i, j, 너비, 깊이, 높이px, 그림 종류, 변형] */
type Piece = [number, number, number, number, number, string, number];
export interface FurnDef {
  key: string; slot: Slot; tier: number; price: number; name: Record<Lang, string>;
  /** 200차: 'shop' = 상가 가구 (계약한 상가에만 놓고, 같은 것을 여러 개 산다) */
  use?: 'shop';
  /** 200차 가구점의 묶음 (세트 · 욕실 · 주방 · 식탁 · 계산대 · 행거 · 진열대) */
  cat?: 'set' | 'bath' | 'kitchen' | 'dining' | 'counter' | 'hanger' | 'display';
  /** 200차 여러 조각으로 된 세트: 첫 조각이 자리의 기준 · at 은 처음 자리 */
  pieces?: Piece[]; at?: [number, number];
}
const N = (ko: string, th: string, en: string) => ({ ko, th, en });
export const FURN: FurnDef[] = [
  { key: 'cotbed', slot: 'bed', tier: 0, price: 2400, name: N('1인용 간이 침대', 'เตียงพับสำหรับหนึ่งคน', 'Single folding bed') }, // 251차: 오두막에 처음부터 놓인 싼 1인용 (철거 · 판매 가능)
  { key: 'mattress', slot: 'bed', tier: 1, price: 4500, name: N('바닥 매트리스', 'ที่นอนปูพื้น', 'Floor mattress') },
  { key: 'queenbed', slot: 'bed', tier: 2, price: 28000, name: N('퀸 침대', 'เตียงควีนไซซ์', 'Queen bed') },
  { key: 'kingbed', slot: 'bed', tier: 3, price: 190000, name: N('킹사이즈 호텔 침대', 'เตียงคิงไซซ์แบบโรงแรม', 'Hotel king bed') },
  { key: 'sofa2', slot: 'sofa', tier: 1, price: 12000, name: N('2인 패브릭 소파', 'โซฟาผ้า 2 ที่นั่ง', 'Two-seat fabric sofa') },
  { key: 'leathersofa', slot: 'sofa', tier: 2, price: 95000, name: N('이탈리아 가죽 소파', 'โซฟาหนังอิตาลี', 'Italian leather sofa') },
  { key: 'tv43', slot: 'tv', tier: 1, price: 14000, name: N('43인치 TV', 'ทีวี 43 นิ้ว', '43-inch TV') },
  { key: 'tv85', slot: 'tv', tier: 2, price: 165000, name: N('85인치 OLED TV', 'ทีวี OLED 85 นิ้ว', '85-inch OLED TV') },
  { key: 'woodtable', slot: 'table', tier: 1, price: 9000, name: N('원목 식탁 세트', 'ชุดโต๊ะอาหารไม้', 'Wooden dining set') },
  { key: 'marbletable', slot: 'table', tier: 2, price: 72000, name: N('대리석 식탁 세트', 'ชุดโต๊ะอาหารหินอ่อน', 'Marble dining set') },
  { key: 'lowtable', slot: 'lowtable', tier: 1, price: 6500, name: N('유리 거실 탁자', 'โต๊ะกลางกระจก', 'Glass coffee table') },
  { key: 'fridge', slot: 'fridge', tier: 1, price: 32000, name: N('양문형 냉장고', 'ตู้เย็นสองประตู', 'Double-door fridge') },
  { key: 'washer', slot: 'washer', tier: 1, price: 16000, name: N('드럼 세탁기', 'เครื่องซักผ้าฝาหน้า', 'Front-load washer') },
  { key: 'bookshelf', slot: 'shelf', tier: 1, price: 7500, name: N('원목 서랍장', 'ตู้ลิ้นชักไม้', 'Wooden chest of drawers') }, // 59차: 책장 → 서랍장 (열쇠는 그대로)
  { key: 'wardrobe', slot: 'wardrobe', tier: 1, price: 15000, name: N('붙박이 옷장', 'ตู้เสื้อผ้าบิวท์อิน', 'Built-in wardrobe') },
  { key: 'mirror', slot: 'mirror', tier: 1, price: 2800, name: N('전신 거울', 'กระจกเต็มตัว', 'Full-length mirror') },
  { key: 'floorlamp', slot: 'lamp', tier: 1, price: 3500, name: N('플로어 스탠드', 'โคมไฟตั้งพื้น', 'Floor lamp') },
  { key: 'persianrug', slot: 'rug', tier: 1, price: 48000, name: N('페르시안 러그', 'พรมเปอร์เซีย', 'Persian rug') },
  { key: 'monstera', slot: 'plant', tier: 1, price: 1200, name: N('몬스테라 화분 두 개', 'กระถางมอนสเตอร่า 2 ใบ', 'Two monstera pots') },
  { key: 'treadmill', slot: 'treadmill', tier: 1, price: 45000, name: N('러닝머신', 'ลู่วิ่ง', 'Treadmill') },
  { key: 'punchbag', slot: 'punchbag', tier: 1, price: 6000, name: N('샌드백', 'กระสอบทราย', 'Punching bag') },
  { key: 'safe', slot: 'safe', tier: 1, price: 95000, name: N('대형 금고', 'ตู้เซฟขนาดใหญ่', 'Large safe') },
  // ── 200차 집 세트: 욕실 · 주방 크기별 셋 · 식탁과 의자 묶음 (깔린 타일 위에 놓이는 열린 욕실)
  { key: 'bathL', slot: 'bath', tier: 1, cat: 'bath', price: 180000, name: N('큰 욕실 세트 (욕조 · 샤워 · 세면대 · 변기)', 'ชุดห้องน้ำใหญ่ (อ่าง · ฝักบัว · อ่างล้างหน้า · ส้วม)', 'Large bathroom set (tub · shower · vanity · toilet)'),
    at: [1, 7], pieces: [[0, 0, 4, 3, 1, 'tiles', 0], [0, 0, 2, 1, 18, 'tub', 0], [3, 0, 1, 2, 60, 'shower', 0], [0, 2, 1, 1, 60, 'vanity', 0], [3, 2, 1, 1, 30, 'toilet', 0], [2, 2, 1, 1, 26, 'towelrack', 0]] },
  { key: 'bathM', slot: 'bath', tier: 1, cat: 'bath', price: 85000, name: N('보통 욕실 세트 (샤워 · 세면대 · 변기)', 'ชุดห้องน้ำกลาง (ฝักบัว · อ่างล้างหน้า · ส้วม)', 'Standard bathroom set (shower · vanity · toilet)'),
    at: [1, 8], pieces: [[0, 0, 3, 2, 1, 'tiles', 0], [0, 0, 1, 1, 60, 'shower', 0], [1, 0, 1, 1, 60, 'vanity', 0], [2, 0, 1, 1, 30, 'toilet', 0]] },
  { key: 'bathS', slot: 'bath', tier: 1, cat: 'bath', price: 32000, name: N('아주 작은 욕실 세트 (샤워 · 변기)', 'ชุดห้องน้ำเล็กมาก (ฝักบัว · ส้วม)', 'Tiny bathroom set (shower · toilet)'),
    at: [1, 9], pieces: [[0, 0, 2, 2, 1, 'tiles', 0], [0, 0, 1, 1, 60, 'shower', 0], [1, 0, 1, 1, 30, 'toilet', 0]] },
  { key: 'kitchenL', slot: 'kitchen', tier: 1, cat: 'kitchen', price: 240000, name: N('큰 주방 세트 (조리대 · 냉장고 · 아일랜드)', 'ชุดครัวใหญ่ (เคาน์เตอร์ · ตู้เย็น · ไอส์แลนด์)', 'Large kitchen set (counter · fridge · island)'),
    at: [2, 3], pieces: [[0, 0, 4, 1, 24, 'kitchen', 1], [4, 0, 1, 1, 56, 'fridge', 0], [1, 2, 2, 1, 24, 'kitchen', 0]] }, // 아일랜드 조리대
  { key: 'kitchenM', slot: 'kitchen', tier: 1, cat: 'kitchen', price: 120000, name: N('보통 주방 세트 (조리대 · 냉장고)', 'ชุดครัวกลาง (เคาน์เตอร์ · ตู้เย็น)', 'Standard kitchen set (counter · fridge)'),
    at: [2, 3], pieces: [[0, 0, 3, 1, 24, 'kitchen', 1], [3, 0, 1, 1, 56, 'fridge', 0]] },
  { key: 'kitchenS', slot: 'kitchen', tier: 1, cat: 'kitchen', price: 45000, name: N('작은 주방 세트 (두 칸 조리대)', 'ชุดครัวเล็ก (เคาน์เตอร์สองช่อง)', 'Compact kitchen set (two-unit counter)'),
    at: [2, 3], pieces: [[0, 0, 2, 1, 24, 'kitchen', 0]] },
  { key: 'dining4', slot: 'dining', tier: 1, cat: 'dining', price: 26000, name: N('4인 식탁 세트', 'ชุดโต๊ะอาหาร 4 ที่นั่ง', 'Four-seat dining set'),
    at: [6, 5], pieces: [[0, 0, 2, 1, 16, 'table', 1], [0, -1, 1, 1, 12, 'chair', 0], [1, -1, 1, 1, 12, 'chair', 1], [0, 1, 1, 1, 12, 'chair', 0], [1, 1, 1, 1, 12, 'chair', 1]] },
  { key: 'dining6', slot: 'dining', tier: 2, cat: 'dining', price: 58000, name: N('6인 대리석 식탁 세트', 'ชุดโต๊ะอาหารหินอ่อน 6 ที่นั่ง', 'Six-seat marble dining set'),
    at: [5, 5], pieces: [[0, 0, 3, 1, 16, 'mtable', 1], [0, -1, 1, 1, 12, 'chair', 0], [1, -1, 1, 1, 12, 'chair', 1], [2, -1, 1, 1, 12, 'chair', 0], [0, 1, 1, 1, 12, 'chair', 1], [1, 1, 1, 1, 12, 'chair', 0], [2, 1, 1, 1, 12, 'chair', 1]] },
  // ── 200차 상가 가구: 계산대 · 물건 종류별 행거와 진열대 · 손님 자리 (같은 것을 여러 개)
  { key: 'scounter', slot: 'counter', tier: 1, cat: 'counter', use: 'shop', price: 18000, name: N('계산대', 'เคาน์เตอร์คิดเงิน', 'Checkout counter'), at: [5, 3], pieces: [[0, 0, 3, 1, 22, 'counter', 0]] },
  { key: 'slongcounter', slot: 'counter', tier: 2, cat: 'counter', use: 'shop', price: 34000, name: N('긴 바 카운터', 'เคาน์เตอร์บาร์ยาว', 'Long bar counter'), at: [4, 3], pieces: [[0, 0, 5, 1, 22, 'counter', 0]] },
  { key: 'shanger', slot: 'hanger', tier: 1, cat: 'hanger', use: 'shop', price: 4500, name: N('옷 행거', 'ราวแขวนเสื้อ', 'Clothing rack'), at: [2, 5], pieces: [[0, 0, 1, 2, 40, 'rack', 0]] },
  { key: 'shangerw', slot: 'hanger', tier: 2, cat: 'hanger', use: 'shop', price: 7500, name: N('긴 옷 행거', 'ราวแขวนเสื้อยาว', 'Long clothing rack'), at: [2, 5], pieces: [[0, 0, 1, 3, 40, 'rack', 1]] },
  { key: 'sshoes', slot: 'hanger', tier: 1, cat: 'hanger', use: 'shop', price: 9000, name: N('신발 진열대', 'ชั้นวางรองเท้า', 'Shoe rack'), at: [1, 5], pieces: [[0, 0, 1, 2, 34, 'shoerack', 0]] },
  { key: 'sshelf', slot: 'display', tier: 1, cat: 'display', use: 'shop', price: 8500, name: N('벽 선반 진열대', 'ชั้นวางติดผนัง', 'Wall shelf'), at: [1, 1], pieces: [[0, 0, 3, 1, 44, 'shelf', 3]] },
  { key: 'sglass', slot: 'display', tier: 2, cat: 'display', use: 'shop', price: 26000, name: N('유리 진열장 (보석 · 시계)', 'ตู้โชว์กระจก (เครื่องประดับ · นาฬิกา)', 'Glass case (jewelry · watches)'), at: [5, 6], pieces: [[0, 0, 2, 1, 28, 'glasscase', 0]] },
  { key: 'sisland', slot: 'display', tier: 1, cat: 'display', use: 'shop', price: 14000, name: N('가운데 진열 탁자', 'โต๊ะวางสินค้ากลางร้าน', 'Center display table'), at: [6, 5], pieces: [[0, 0, 2, 2, 22, 'island', 0]] },
  { key: 'sbakery', slot: 'display', tier: 1, cat: 'display', use: 'shop', price: 6000, name: N('빵 · 과자 진열대', 'ชั้นวางขนมปังและขนม', 'Bread and snack display'), at: [8, 6], pieces: [[0, 0, 2, 1, 18, 'display', 0]] },
  { key: 'scooler', slot: 'display', tier: 1, cat: 'display', use: 'shop', price: 22000, name: N('음료 냉장고', 'ตู้แช่เครื่องดื่ม', 'Drinks cooler'), at: [12, 1], pieces: [[0, 0, 1, 1, 56, 'fridge', 1]] },
  { key: 'scafe', slot: 'dining', tier: 1, cat: 'dining', use: 'shop', price: 7000, name: N('손님 테이블 (의자 둘)', 'โต๊ะลูกค้า (เก้าอี้สองตัว)', 'Guest table (two chairs)'), at: [3, 8], pieces: [[0, 0, 1, 1, 18, 'bistro', 0], [-1, 0, 1, 1, 12, 'chair', 0], [1, 0, 1, 1, 12, 'chair', 1]] },
  { key: 'splant', slot: 'deco', tier: 1, cat: 'display', use: 'shop', price: 2500, name: N('큰 화분', 'กระถางต้นไม้ใหญ่', 'Large potted plant'), at: [12, 8], pieces: [[0, 0, 1, 1, 44, 'potpalm', 0]] },
  { key: 'srug', slot: 'deco', tier: 1, cat: 'display', use: 'shop', price: 12000, name: N('매장 깔개', 'พรมหน้าร้าน', 'Shop floor rug'), at: [5, 5], pieces: [[0, 0, 3, 3, 1, 'rug', 2]] },
];
/** 200차 여러 개 산 상가 가구는 'shanger~2' 처럼 번호를 붙여 따로 놓는다 */
export const baseKey = (k: string) => k.split('~')[0];
/** 가진 가구 목록(같은 것이 여럿일 수 있다) → 놓을 수 있는 하나하나의 열쇠 */
export function instKeys(own: string[]): string[] {
  const n = new Map<string, number>(), out: string[] = [];
  for (const k of own) { const c = (n.get(k) ?? 0) + 1; n.set(k, c); out.push(c === 1 ? k : `${k}~${c}`); }
  return out;
}
export const furnByKey = (k: string) => { const b = baseKey(k); return FURN.find((f) => f.key === b); };

/** 방(W×H) 안의 자리마다 가구 한 점 — [i, j, w, d, 높이px, 그림 종류, 변형] (뒤 두 벽은 i=0 · j=0, 나가는 문은 앞 가운데) */
function spotOf(f: FurnDef, W: number, H: number): [number, number, number, number, number, string, number][] {
  const x1 = W - 2, y1 = H - 2;
  if (f.pieces) { const [ai, aj] = f.at ?? [1, 1]; return f.pieces.map((p) => [p[0] + ai, p[1] + aj, p[2], p[3], p[4], p[5], p[6]]); } // 200차 세트
  switch (f.slot) {
    case 'bed': return f.tier === 0 ? [[W - 3, 1, 1, 3, 12, 'cotbed', 0]] : [[W - 4, 1, 2, 3, f.tier === 1 ? 4 : 16, f.tier === 1 ? 'futon' : f.tier === 3 ? 'kbed' : 'vbed', 0]];
    case 'sofa': return [[4, 5, 1, 3, 14, 'homesofa', f.tier === 2 ? 1 : 0]];
    case 'rug': return [[2, 5, 3, 3, 1, 'rug', 3]];
    case 'lowtable': return [[3, 6, 1, 1, 12, 'ctable', 0]];
    case 'tv': return [[1, 5, 1, 3, f.tier === 2 ? 30 : 24, 'flattv', f.tier === 2 ? 2 : 0]];
    case 'table': return [[6, 3, 2, 1, 16, f.tier === 2 ? 'mtable' : 'table', 1], [6, 4, 1, 1, 12, 'chair', 0], [7, 4, 1, 1, 12, 'chair', 1]];
    case 'fridge': return [[4, 1, 1, 1, 56, 'fridge', 0]];
    case 'washer': return [[5, 1, 1, 1, 24, 'washer', 0]];
    case 'shelf': return [[6, 1, 2, 1, 34, 'drawers', 0]]; // 59차: 서랍장
    case 'wardrobe': return [[x1, 5, 1, 2, 58, 'wardrobe', 0]];
    case 'mirror': return [[15, 4, 1, 1, 46, 'mirror', 0]];
    case 'lamp': return [[1, 4, 1, 1, 48, 'lamp', 0]];
    case 'plant': return [[8, y1 - 1, 1, 1, 12, 'plant', 0], [1, y1 - 1, 1, 1, 12, 'plant', 1]]; // 56차: 오른쪽 앞은 테라스
    case 'treadmill': return [[9, 8, 2, 1, 26, 'treadmill', 0]];
    case 'punchbag': return [[12, 8, 1, 1, 60, 'punchbag', 0]];
    case 'safe': return [[14, 4, 1, 1, 26, 'safe', 0]]; // 56차: 침실 안 (오른쪽 앞은 테라스)
    default: return [[1, 1, 1, 1, 12, 'plant', 0]];
  }
}
/** 가진 가구 중 자리마다 가장 좋은 것 */
export function bestFurn(owned: string[]): FurnDef[] {
  const best = new Map<Slot, FurnDef>();
  for (const k of owned) { const f = furnByKey(k); if (f && (best.get(f.slot)?.tier ?? -1) < f.tier) best.set(f.slot, f); } // 251차: 0단(간이 침대)도
  return [...best.values()];
}
/** 59차 오두막 크기 — 내 집(콘도 · 아파트)과 같은 뼈대: 욕실 · 침실 · 구름 테라스가 나뉜다 */
export const HUT_W = 20, HUT_H = 13;
/** 오두막에서 가구를 둘 수 없는 붙박이 자리 [i, j, w, d, 이름 열쇠] — 부엌 · 욕실(벽 포함) · 침실 반쪽 벽 · 테라스 */
export function hutFixed(W = HUT_W, H = HUT_H, lay: HomeLayout = layNow): [number, number, number, number, 'kitchen' | 'bath' | 'wall' | 'terrace'][] {
  const out: [number, number, number, number, 'kitchen' | 'bath' | 'wall' | 'terrace'][] = [[1, 1, 3, 1, 'kitchen'], [lay === 1 ? 14 : 9, 1, 5, 5, 'bath']];
  if (lay !== 2) out.push([lay === 3 ? 12 : 14, 7, W - (lay === 3 ? 13 : 15), H - 8, 'terrace']);
  return out;
}
/**
 * 319차 집 구조 (건물관리의 '구조 변경 요청' — 구름 위 오두막 · 가구를 놓는 현실의 집):
 *  0 기본형 (욕실 가운데 · 침실 · 테라스) · 1 거실형 (욕실을 오른쪽 안 구석으로 — 거실과 침실이 한 칸으로 트인다) · 2 확장형 (테라스를 방으로) · 3 테라스형 (테라스가 두 칸 더 넓다)
 */
export type HomeLayout = 0 | 1 | 2 | 3;
let layNow: HomeLayout = 0;
/** 방을 지을 때 쓸 구조 (main이 집마다 넣어 준다 — setPlace와 함께) */
export function setLayout(l: number | undefined) { layNow = l === 1 || l === 2 || l === 3 ? l : 0; }
export function getLayout(): HomeLayout { return layNow; }
/** 옮긴 자리가 벽 밖 · 붙박이 · 문 앞 · 다른 가구와 겹치면 그 가구는 제자리로 (예전 14×11 오두막에서 옮겨 둔 자리도 여기서 걸러진다) */
export function cleanHutPos(owned: string[], pos: Record<string, [number, number]>, W = HUT_W, H = HUT_H) {
  const fixed = hutFixed(W, H), door: [number, number] = [Math.floor(W / 2), H - 2];
  const hit = (a: readonly unknown[], b: readonly unknown[]) => { const [a0, a1, a2, a3] = a as number[], [b0, b1, b2, b3] = b as number[]; return a0 < b0 + b2 && b0 < a0 + a2 && a1 < b1 + b3 && b1 < a1 + a3; };
  const taken: number[][] = [], out: Record<string, [number, number]> = {};
  const list = bestFurn(owned);
  const rectsOf = (f: FurnDef, o: [number, number]) => spotOf(f, W, H).map((s) => [s[0] + o[0], s[1] + o[1], s[2], s[3]]);
  const fits = (rs: number[][]) => rs.every((r) => r[0] >= 1 && r[1] >= 1 && r[0] + r[2] <= W - 1 && r[1] + r[3] <= H - 1 && !fixed.some((x) => hit(r, x)) && !hit(r, [door[0], door[1] - 1, 1, 2]) && !taken.some((t) => hit(r, t)));
  // 옮긴 것부터 자리를 잡고, 제자리 가구가 그 뒤에 (겹치면 옮긴 쪽을 되돌린다)
  for (const f of [...list].sort((a, b) => (pos[a.slot] ? 0 : 1) - (pos[b.slot] ? 0 : 1))) {
    const o = pos[f.slot];
    if (o && (o[0] || o[1])) { const rs = rectsOf(f, o); if (fits(rs)) { taken.push(...rs); out[f.slot] = [o[0], o[1]]; continue; } }
    taken.push(...rectsOf(f, [0, 0]));
  }
  return out;
}
// ───────────────────────── 59차 가구 설치: 산 가구는 대기, 설치한 것만 방에 ─────────────────────────
/** 가구 열쇠 → 놓인 자리(첫 칸의 i, j). 여기 없는 가구는 대기 중 */
export type Place = Record<string, [number, number]>;
export interface PRect { i: number; j: number; w: number; d: number; h: number; kind: string; v: number }
/** 가구 한 점이 차지하는 칸들 — 첫 칸이 (i, j)에 오게 (식탁 + 의자 둘, 화분 둘처럼 여러 조각이면 서로 간격 그대로) */
export function furnRects(f: FurnDef, i: number, j: number, W = HUT_W, H = HUT_H): PRect[] {
  const sp = spotOf(f, W, H), bi = sp[0][0], bj = sp[0][1];
  return sp.map((s) => ({ i: s[0] - bi + i, j: s[1] - bj + j, w: s[2], d: s[3], h: s[4], kind: s[5], v: s[6] }));
}
/** 처음 자리 (가구점이 놓아 주던 자리) */
export function defaultAnchor(f: FurnDef, W = HUT_W, H = HUT_H): [number, number] { const s = spotOf(f, W, H)[0]; return [s[0], s[1]]; }
const ov = (a: { i: number; j: number; w: number; d: number }, b: { i: number; j: number; w: number; d: number }) => a.i < b.i + b.w && b.i < a.i + a.w && a.j < b.j + b.d && b.j < a.j + a.d;
/** 놓을 수 있나: 벽 안 · 붙박이(부엌 · 욕실 · 테라스) 밖 · 문 매트와 그 앞 칸 비움 · 다른 가구와 안 겹침 (깔개는 깔개끼리만 겹치지 않으면 된다) */
export type Fixed = [number, number, number, number, string][];
/** 200차 상가: 붙박이 없이 빈 바닥 (문 앞만 비운다) */
export const SHOP_W = 14, SHOP_H = 11;
export function placeFits(rs: PRect[], taken: PRect[], W = HUT_W, H = HUT_H, fixedIn?: Fixed) {
  const fixed = fixedIn ?? hutFixed(W, H), di = Math.floor(W / 2), dj = H - 2;
  return rs.every((r) => r.i >= 1 && r.j >= 1 && r.i + r.w <= W - 1 && r.j + r.d <= H - 1
    && !fixed.some((x) => ov(r, { i: x[0], j: x[1], w: x[2], d: x[3] }))
    && !ov(r, { i: di, j: dj - 1, w: 1, d: 2 })
    && !taken.some((t) => (t.h <= 2) === (r.h <= 2) && ov(r, t)));
}
/** 설치한 가구만 방에 놓는다 (부엌은 처음부터 붙박이) — 놓인 조각들을 돌려준다 */
export function furnishPlaced(place: Place, W: number, H: number, put: (i: number, j: number, w: number, d: number, h: number, kind: string, v?: number) => void, shop = false) {
  if (!shop) put(1, 1, 3, 1, 24, 'kitchen', 0);
  const taken: PRect[] = [];
  for (const [k, a] of Object.entries(place)) {
    const f = furnByKey(k);
    if (!f || !a || (shop ? f.use !== 'shop' : f.use === 'shop')) continue; // 200차 상가 가구는 상가에만 · 집 가구는 집에만
    const rs = furnRects(f, a[0], a[1], W, H);
    if (!placeFits(rs, taken, W, H, shop ? [] : undefined)) continue;
    taken.push(...rs);
    for (const r of rs) put(r.i, r.j, r.w, r.d, r.h, r.kind, r.v);
  }
  return taken;
}
/** 예전 방식(자리마다 제일 좋은 것 하나 · 오두막은 옮긴 칸)에서 넘어올 때: 보이던 그대로 설치해 두고, 가려져 있던 아래 등급은 대기로 */
export function migratePlace(owned: string[], pos?: Record<string, [number, number]>, W = HUT_W, H = HUT_H): Place {
  const clean = pos ? cleanHutPos(owned, pos, W, H) : {};
  const out: Place = {}, taken: PRect[] = [];
  for (const f of bestFurn(owned)) {
    const [bi, bj] = defaultAnchor(f, W, H), o = clean[f.slot] ?? [0, 0];
    for (const a of [[bi + o[0], bj + o[1]], [bi, bj]] as [number, number][]) {
      const rs = furnRects(f, a[0], a[1], W, H);
      if (placeFits(rs, taken, W, H)) { taken.push(...rs); out[f.key] = a; break; }
    }
  }
  return out;
}
let placeNow: Place = {};
/** 방을 지을 때 쓸 설치 자리 (main이 오두막 · 내 집마다 넣어 준다) */
export function setPlace(p: Place) { placeNow = p; }
export function getPlace() { return placeNow; }
/** 가구점 진열: 크고 눈에 띄는 것 몇 점 */
export function furnishShowroom(W: number, H: number, put: (i: number, j: number, w: number, d: number, h: number, kind: string, v?: number) => void) {
  const y1 = H - 2;
  put(1, 1, 2, 3, 16, 'kbed'); put(4, 1, 2, 1, 34, 'drawers', 1); put(1, 5, 1, 3, 24, 'flattv', 2); put(4, 5, 1, 3, 14, 'homesofa', 1); put(3, 6, 1, 1, 12, 'ctable');
  put(2, 5, 3, 3, 1, 'rug', 3); put(5, 7, 1, 1, 48, 'lamp'); put(W - 2, y1, 1, 1, 12, 'plant'); put(W - 2, 5, 1, 2, 58, 'wardrobe');
  put(6, 4, 2, 1, 16, 'table', 7); put(6, 5, 1, 1, 12, 'chair'); put(7, 5, 1, 1, 12, 'chair', 1);
}

// ───────────────────────── 거리에 집과 가구점을 정한다 ─────────────────────────
/** 107차: n = 간판에 쓰는 그 나라 이름 (서울은 한국어 · 방콕은 태국어, 영어 상호면 영어) */
type Nm = { n: string; nko: string; nth: string; nen: string };
const NAMES: Record<EstateCity, { home: Nm; furn: Nm; tools: Nm; dojo: Nm }> = {
  bkk: { home: { n: 'The Asok Residence', nko: '더 아속 레지던스', nth: 'ดิ อโศก เรสซิเดนซ์', nen: 'The Asok Residence' }, furn: { n: 'Baan Living', nko: '반 리빙 가구', nth: 'บ้านลิฟวิ่ง', nen: 'Baan Living Furniture' }, tools: { n: 'สินไทย ฮาร์ดแวร์', nko: '신타이 철물점', nth: 'สินไทย ฮาร์ดแวร์', nen: 'Sin Thai Hardware' } , dojo: { n: 'ค่ายมวยศิษย์อโศก', nko: '싯아속 무에타이 체육관', nth: 'ค่ายมวยศิษย์อโศก', nen: 'Sit Asok Muay Thai' } },
  seoul: { home: { n: '역삼 센트럴 하이츠', nko: '역삼 센트럴 하이츠', nth: 'ยอกซัม เซ็นทรัล ไฮทส์', nen: 'Yeoksam Central Heights' }, furn: { n: '논현 리빙 가구', nko: '논현 리빙 가구', nth: 'นนฮยอน ลิฟวิ่ง', nen: 'Nonhyeon Living Furniture' }, tools: { n: '역삼 철물점', nko: '역삼 철물점', nth: 'ร้านฮาร์ดแวร์ยอกซัม', nen: 'Yeoksam Hardware' } , dojo: { n: '역삼 태권도장', nko: '역삼 태권도장', nth: 'โรงฝึกเทควันโดยอกซัม', nen: 'Yeoksam Taekwondo' } },
  nyc: { home: { n: 'Union Park Residences', nko: '유니언 파크 레지던스', nth: 'ยูเนียนพาร์ก เรสซิเดนซ์', nen: 'Union Park Residences' }, furn: { n: 'Brownstone Living', nko: '브라운스톤 리빙 가구', nth: 'บราวน์สโตน ลิฟวิ่ง', nen: 'Brownstone Living Furniture' }, tools: { n: 'Crosstown Hardware', nko: '크로스타운 철물점', nth: 'ร้านฮาร์ดแวร์ครอสทาวน์', nen: 'Crosstown Hardware' }, dojo: { n: 'Uppercut Boxing Club', nko: '어퍼컷 복싱 클럽', nth: 'ยิมมวยสากลอัปเปอร์คัต', nen: 'Uppercut Boxing Club' } },
  nycroom: { home: { n: '14th Street Studios', nko: '14번가 스튜디오', nth: 'สตูดิโอถนนที่ 14', nen: '14th Street Studios' }, furn: { n: '', nko: '', nth: '', nen: '' }, tools: { n: '', nko: '', nth: '', nen: '' }, dojo: { n: '', nko: '', nth: '', nen: '' } },
  paris: { home: { n: 'Résidence du Rond-Point', nko: '레지당스 뒤 롱푸앙', nth: 'เรซีด็องซ์ ดู รงปวง', nen: 'Résidence du Rond-Point' }, furn: { n: 'Mobilier du Faubourg', nko: '포부르 가구', nth: 'โมบีลีเย ดู โฟบูร์', nen: 'Mobilier du Faubourg' }, tools: { n: 'Quincaillerie du Rond-Point', nko: '롱푸앙 철물점', nth: 'ร้านฮาร์ดแวร์รงปวง', nen: 'Quincaillerie du Rond-Point' }, dojo: { n: 'Cercle de Savate', nko: '사바트 클럽 (프랑스식 발차기 권투)', nth: 'ชมรมซาวาต (มวยฝรั่งเศส)', nen: 'Savate Club (French kickboxing)' } },
  parisroom: { home: { n: 'Les Mansardes', nko: '레 망사르드 (지붕 밑 방)', nth: 'เล มองซาร์ด (ห้องใต้หลังคา)', nen: 'Les Mansardes (attic rooms)' }, furn: { n: '', nko: '', nth: '', nen: '' }, tools: { n: '', nko: '', nth: '', nen: '' }, dojo: { n: '', nko: '', nth: '', nen: '' } },
  dubai: { home: { n: 'Marina Harbour Residences', nko: '마리나 하버 레지던스', nth: 'มารีนา ฮาร์เบอร์ เรสซิเดนซ์', nen: 'Marina Harbour Residences' }, furn: { n: 'Dar Al Majlis Furniture', nko: '다르 알 마즐리스 가구', nth: 'ดาร์ อัล มัจลิส เฟอร์นิเจอร์', nen: 'Dar Al Majlis Furniture' }, tools: { n: 'Bin Obaid Hardware & Tools', nko: '빈 오바이드 철물점', nth: 'ร้านฮาร์ดแวร์บิน โอไบด์', nen: 'Bin Obaid Hardware & Tools' }, dojo: { n: 'Dune Boxing Club', nko: '듄 복싱 클럽', nth: 'ดูน บ็อกซิ่ง คลับ', nen: 'Dune Boxing Club' } }, baba: { home: { n: 'Residencial La Ribera', nko: '레시덴시알 라 리베라', nth: 'เรซิเดนเซียล ลา ริเบรา', nen: 'Residencial La Ribera' }, furn: { n: 'Muebles El Guayacán', nko: '엘 과야칸 가구', nth: 'เฟอร์นิเจอร์เอล กัวยากัน', nen: 'El Guayacán Furniture' }, tools: { n: 'Ferretería Tres Ríos', nko: '트레스 리오스 철물점', nth: 'ร้านฮาร์ดแวร์เตรส ริโอส', nen: 'Tres Ríos Hardware' }, dojo: { n: 'Escuela de Esgrima Montuvia', nko: '몬투비오 마체테 검술장', nth: 'สำนักดาบพร้ามอนตูเบีย', nen: 'Montuvio Machete Fencing School' } },
  dubairoom: { home: { n: 'Marina Walk Studios', nko: '마리나 워크 스튜디오', nth: 'มารีนาวอล์ก สตูดิโอ', nen: 'Marina Walk Studios' }, furn: { n: '', nko: '', nth: '', nen: '' }, tools: { n: '', nko: '', nth: '', nen: '' }, dojo: { n: '', nko: '', nth: '', nen: '' } },
  hk: { home: { n: '銅鑼灣海景閣 Causeway Harbour Court', nko: '코즈웨이 하버 코트', nth: 'คอสเวย์ ฮาร์เบอร์ คอร์ท', nen: 'Causeway Harbour Court' }, furn: { n: '利園傢俬 Lee Garden Living', nko: '리가든 리빙 가구', nth: 'ลีการ์เดน ลิฟวิ่ง', nen: 'Lee Garden Living' }, tools: { n: '永發五金 Wing Fat Hardware', nko: '윙팟 철물점', nth: 'ร้านฮาร์ดแวร์วิงฟัต', nen: 'Wing Fat Hardware' }, dojo: { n: '詠春拳館 Wing Chun Kwoon', nko: '영춘권 도장', nth: 'สำนักหมัดหย่งชุน', nen: 'Wing Chun Kwoon' } },
};
/** 319차: 단지 이름 (그 말로) */
export function homeNm(c: EstateCity, l: 'ko' | 'th' | 'en'): string { const n = NAMES[c].home; return (l === 'ko' ? n.nko : l === 'th' ? n.nth : n.nen) || n.n || c; }
/** 건물 앞(간판 면)에 걸어 설 수 있는 칸이 있으면 그 면 */
function openFace(z: Zone, b: Building): 'left' | 'right' | null {
  const okL = walkable(z, b.i0 + Math.floor(b.w / 2), b.j0 + b.d) || walkable(z, b.i0 + Math.floor(b.w / 2), b.j0 + b.d + 1);
  const okR = walkable(z, b.i0 + b.w, b.j0 + Math.floor(b.d / 2)) || walkable(z, b.i0 + b.w + 1, b.j0 + Math.floor(b.d / 2));
  return okL ? 'left' : okR ? 'right' : null;
}
/**
 * 우주새 문 가까이의 이름 없는 건물 둘을 고른다 (늘 같은 건물): 큰 건물 하나는 분양 중인 내 집, 작은 건물 하나는 가구점.
 * 아속(bkk-asok)과 강남(seoul-gangnam)에만
 */
/**
 * 188차 파리: 샹젤리제 구역은 거의 모든 건물 1층이 가게라 '이름 없는 건물'이 없다 — 옷 가게(서른 곳이 넘는다) 가운데 우주새에서 가까운 몇 곳을
 * 오스만 아파트 분양(paris) · 지붕 밑 방 분양(parisroom) · 가구점 · 철물점 · 사바트 클럽으로 바꾼다 (늘 같은 건물). 파사드(fr)는 그대로
 */
function designateParis(z: Zone) {
  type B = Building & { pois?: { t: string; n?: string; nko?: string; nth?: string; nen?: string }[]; estate?: EstateCity; fr?: number; lmk?: string };
  const d0 = z.door, COMMON = ['clothes', 'shoes', 'optician', 'cosmetics', 'perfumery', 'jewelry'];
  const free = (z.buildings as B[]).map((b, k) => ({ b, k, dist: Math.hypot(b.i0 + b.w / 2 - d0.i, b.j0 + b.d / 2 - d0.j), face: openFace(z, b) }))
    .filter((x) => x.b.cat === 'shop' && x.b.pois?.length === 1 && COMMON.includes(x.b.pois[0].t) && !x.b.lmk && x.face)
    .sort((a, b) => COMMON.indexOf(a.b.pois![0].t) - COMMON.indexOf(b.b.pois![0].t)); // 흔한 업종부터 (옷 · 구두 · 안경 · 화장품 · 향수 · 보석 — 모두 일곱 곳이 넘는다)
  const used = new Set<number>();
  // 옷 가게부터 고르고, 모자라면 다음 흔한 업종에서 (가까운 쪽 · 늘 같은 건물)
  const take = (pred: (x: (typeof free)[number]) => boolean, ideal: number) => { for (const t of COMMON) { const c = free.filter((x) => !used.has(x.k) && x.b.pois![0].t === t && pred(x)).sort((a, b) => Math.abs(a.dist - ideal) - Math.abs(b.dist - ideal) || a.k - b.k)[0]; if (c) { used.add(c.k); return c; } } return undefined; };
  const set = (x: (typeof free)[number] | undefined, cat: string, t: string, nm: Nm, estate?: EstateCity) => {
    if (!x) return;
    x.b.cat = cat as Building['cat'];
    if (estate) x.b.estate = estate;
    x.b.sign = x.face!;
    x.b.pois = [{ t, ...nm }];
  };
  set(take((x) => x.b.w * x.b.d >= 30 && x.dist >= 8 && x.dist <= 45, 16), 'estate', 'residence', NAMES.paris.home, 'paris');
  set(take((x) => x.b.w * x.b.d >= 12 && x.dist >= 8 && x.dist <= 50, 22), 'estate', 'residence', NAMES.parisroom.home, 'parisroom');
  set(take((x) => x.b.w * x.b.d >= 8 && x.dist >= 5 && x.dist <= 60, 14), 'shop', 'furniture', NAMES.paris.furn);
  set(take((x) => x.b.w * x.b.d >= 6 && x.dist >= 5 && x.dist <= 70, 18), 'shop', 'hardware', NAMES.paris.tools);
  set(take((x) => x.b.w * x.b.d >= 10 && x.dist >= 6 && x.dist <= 55, 20), 'shop', 'dojo', NAMES.paris.dojo);
  // 189차 파리 생활 시설: 우체국 · 은행 · 법률사무소 · 교회 — 지도 자료에 우체국 · 은행 · 교회(성공회 · 장로교 · 아르메니아 사도교회)가 있다. 이름은 모두 지어낸 것
  const sep = (x: (typeof free)[number], d: number) => [...used].every((k) => { const o = free.find((f) => f.k === k)!; return Math.hypot(o.b.i0 - x.b.i0, o.b.j0 - x.b.j0) > d; });
  set(take((x) => x.b.w * x.b.d >= 12 && x.dist >= 8 && x.dist <= 60 && sep(x, 6), 20), 'post', 'post_office', { n: 'Bureau de Poste des Champs-Élysées', nko: '샹젤리제 우체국', nth: 'ไปรษณีย์ช็องเซลีเซ', nen: 'Champs-Élysées Post Office' });
  set(take((x) => x.b.w * x.b.d >= 12 && x.dist >= 6 && x.dist <= 60 && sep(x, 6), 16), 'shop', 'bank', { n: 'Banque de la Mouette', nko: '무에트 은행', nth: 'ธนาคารมูแอ็ต', nen: 'Banque de la Mouette' });
  set(take((x) => x.b.w * x.b.d >= 16 && x.dist >= 10 && x.dist <= 70 && sep(x, 8), 30), 'office', 'lawyer', { n: 'Cabinet d’Avocats du Rond-Point', nko: '롱푸앙 법률사무소', nth: 'สำนักงานกฎหมายรงปวง', nen: 'Rond-Point Law Office' });
  set(take((x) => x.b.w >= 4 && x.b.d >= 4 && x.dist >= 12 && x.dist <= 80 && sep(x, 12), 36), 'worship', 'place_of_worship', { n: 'Église du Faubourg', nko: '포부르 교회', nth: 'โบสถ์คริสต์โฟบูร์', nen: 'Faubourg Church' });
}
export function designateHomes(z: Zone) {
  const city: EstateCity | null = z.id === 'bkk-asok' ? 'bkk' : z.id === 'seoul-gangnam' ? 'seoul' : z.id === 'hk-causeway' ? 'hk' : z.id === 'nyc-union' ? 'nyc' : z.id === 'dubai-marina' ? 'dubai' : z.id === 'baba-centro' ? 'baba' : null; // 311차 바바오요 · // 230차 두바이 마리나 · 187차 뉴욕 // 116차 홍콩에도 집 · 가구점 · 철물점 · 도장
  if (z.id === 'paris-champs' && !z.buildings.some((b) => b.cat === 'estate')) { designateParis(z); return; } // 188차
  if (!city || z.buildings.some((b) => b.cat === 'estate')) return;
  const d0 = z.door;
  type B = Building & { pois?: { t: string; n?: string; nko?: string; nth?: string; nen?: string }[]; estate?: EstateCity };
  const all = (z.buildings as B[]).map((b, k) => ({ b, k, dist: Math.hypot(b.i0 + b.w / 2 - d0.i, b.j0 + b.d / 2 - d0.j), face: openFace(z, b) }));
  let free = all.filter((x) => !x.b.pois?.length && !x.b.hut && x.b.cat !== 'ujusae' && x.b.cat !== 'home' && x.face && x.b.h >= 30);
  // 200차: 아속처럼 우주새 둘레에 '이름 없는 건물'이 없는 구역 — 흔한 업종(같은 구역에 넷 넘게) 가게 가운데서 고른다 (예전엔 집 · 가구점이 아예 생기지 않았다)
  if (!free.some((x) => x.b.w * x.b.d >= 36 && x.b.h >= 70 && x.dist >= 9 && x.dist <= 40)) {
    const cnt = new Map<string, number>(); for (const x of all) { const t = x.b.pois?.[0]?.t; if (t) cnt.set(t, (cnt.get(t) ?? 0) + 1); }
    const KEEP = new Set(['bank', 'pharmacy', 'chemist', 'clinic', 'hospital', 'convenience', 'supermarket', 'place_of_worship', 'post_office', 'mall', 'department_store', 'hotel', 'cinema', 'police', 'school']);
    free = all.filter((x) => x.b.pois?.length === 1 && (cnt.get(x.b.pois[0].t) ?? 0) >= 4 && !KEEP.has(x.b.pois[0].t) && !(x.b as { lmk?: string }).lmk && !x.b.hut && (x.b.cat === 'shop' || x.b.cat === 'restaurant' || x.b.cat === 'office' || x.b.cat === 'generic') && x.face && x.b.h >= 30)
      .map((x) => ({ ...x, dist: x.dist * 0.45 })); // 거리 기준을 넓힌다 (같은 '가까움' 셈으로 40칸 → 89칸)
  }
  const home = free.filter((x) => x.b.w * x.b.d >= 36 && x.b.h >= 70 && x.dist >= 9 && x.dist <= 40).sort((a, b) => Math.abs(a.dist - 18) - Math.abs(b.dist - 18) || a.k - b.k)[0];
  if (home) {
    home.b.cat = 'estate';
    home.b.estate = city;
    home.b.sign = home.face!;
    home.b.pois = [{ t: 'residence', ...NAMES[city].home }];
  }
  const shop = free.filter((x) => x !== home && x.b.w * x.b.d >= 12 && x.b.w * x.b.d <= 80 && x.dist >= 6 && x.dist <= 30).sort((a, b) => Math.abs(a.dist - 12) - Math.abs(b.dist - 12) || a.k - b.k)[0];
  if (shop) {
    shop.b.cat = 'shop';
    shop.b.sign = shop.face!;
    shop.b.pois = [{ t: 'furniture', ...NAMES[city].furn }];
  }
  // 38차: 우주새에서 멀지 않은 큰길가에 철물점 하나 (무기 수리 — 미스 황이 길을 알려 준다)
  const roadside = (x: (typeof free)[number]) => {
    const b = x.b;
    const [fi, fj, di, dj] = x.face === 'left' ? [b.i0 + Math.floor(b.w / 2), b.j0 + b.d, 0, 1] : [b.i0 + b.w, b.j0 + Math.floor(b.d / 2), 1, 0];
    for (let k = 0; k <= 6; k++) { const t = tileAt(z, fi + di * k, fj + dj * k); if (t === 'road' || t === 'cross' || t === 'median') return true; }
    return false;
  };
  const tools = free.filter((x) => x !== home && x !== shop && x.b.w * x.b.d >= 10 && x.b.w * x.b.d <= 110 && x.dist >= 5 && x.dist <= 50 && roadside(x)).sort((a, b) => Math.abs(a.dist - 14) - Math.abs(b.dist - 14) || a.k - b.k)[0];
  if (tools) {
    tools.b.cat = 'shop';
    tools.b.sign = tools.face!;
    tools.b.pois = [{ t: 'hardware', ...NAMES[city].tools }];
  }
  // 45차: 우주새에서 멀지 않은 곳에 도장 하나 (방콕 무에타이 체육관 · 서울 태권도장) — 헬스장처럼 운동해 영혼을 아주 조금 단련한다
  const dojo = free.filter((x) => x !== home && x !== shop && x !== tools && x.b.w * x.b.d >= 12 && x.b.w * x.b.d <= 120 && x.dist >= 7 && x.dist <= 45).sort((a, b) => Math.abs(a.dist - 20) - Math.abs(b.dist - 20) || a.k - b.k)[0];
  if (dojo) {
    dojo.b.cat = 'shop';
    dojo.b.sign = dojo.face!;
    dojo.b.pois = [{ t: 'dojo', ...NAMES[city].dojo }];
  }
  // 187차 뉴욕: 비싼 동네는 방 한 칸도 판다 — 콘도와 다른, 오래된 벽돌 건물 하나가 '14번가 스튜디오' (원룸 분양)
  if (city === 'nyc' || city === 'dubai') {
    const room = free.filter((x) => x !== home && x !== shop && x !== tools && x !== dojo && x.b.w * x.b.d >= 16 && x.b.w * x.b.d <= 120 && x.dist >= 8 && x.dist <= 45 && x.b.cat !== 'office')
      .sort((a, b) => Math.abs(a.dist - 15) - Math.abs(b.dist - 15) || a.k - b.k)[0];
    if (room) {
      room.b.cat = 'estate';
      room.b.estate = city === 'dubai' ? 'dubairoom' : 'nycroom'; // 230차 두바이: 마리나 워크 스튜디오
      room.b.sign = room.face!;
      room.b.pois = [{ t: 'residence', ...NAMES[city === 'dubai' ? 'dubairoom' : 'nycroom'].home }];
    }
  }
  // 40차: 서울 집 가까운 골목의 낮은 벽돌집 하나가 '유내 미용실' — 간판은 그대로인데, 지금은 유내를 모르는 사람이 가위를 든다
  if (city === 'seoul') {
    const home = z.buildings.find((b) => b.cat === 'home');
    if (home) {
      const hc = [home.i0 + home.w / 2, home.j0 + home.d / 2];
      const pick = (z.buildings as B[]).map((b, k) => ({ b, k, dist: Math.hypot(b.i0 + b.w / 2 - hc[0], b.j0 + b.d / 2 - hc[1]) }))
        .filter((x) => x.b.hut && !x.b.pois?.length && x.dist >= 3 && x.dist <= 12 && x.b.w * x.b.d >= 4 && openFace(z, x.b) === 'left')
        .sort((a, b) => Math.abs(a.dist - 5) - Math.abs(b.dist - 5) || a.k - b.k)[0];
      if (pick) {
        pick.b.cat = 'shop';
        pick.b.sign = 'left';
        pick.b.yunae = true;
        pick.b.pois = [{ t: 'hairdresser', n: 'Yunae Hair', nko: '유내 미용실', nth: 'ร้านทำผมยูแน', nen: 'Yunae Hair Salon' }];
      }
    }
  }
}
