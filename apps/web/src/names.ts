// 거리 가게: OpenStreetMap 에 실제로 있는 가게의 업종과 이름을 쓴다.
// 체인점(브랜드)은 이름을 숨기고 업종만 적는다 (편의점·카페·은행…). 이름 없는 가게도 업종만.
import type { Building } from './zone.ts';
import type { Lang } from './i18n.ts';
import { X158 } from './i158.ts';

export interface Poi { t: string; n?: string; nth?: string; nen?: string; nko?: string; b?: 1
  /** 음식점·카페 메뉴 묶음 (지도의 cuisine) */
  c?: string;
}
type B = Building & { pois?: Poi[] };

// 업종 [한국어, 태국어, 영어]
const TYPES: Record<string, [string, string, string]> = {
  rental: ['임대 매물', 'ให้เช่า', 'For lease'], rentshop: ['상가', 'ร้านค้า', 'Shop'], centraum: ['분양 사무소', 'สำนักงานเช่า', 'Leasing office'], // 200차 CENTRAUM
  convenience: ['편의점', 'ร้านสะดวกซื้อ', 'Convenience store'], supermarket: ['슈퍼마켓', 'ซูเปอร์มาร์เก็ต', 'Supermarket'],
  massage: ['마사지', 'ร้านนวด', 'Massage'], hairdresser: ['미용실', 'ร้านทำผม', 'Hair salon'], beauty: ['네일·뷰티', 'ร้านเสริมสวย', 'Beauty salon'],
  tailor: ['양복점', 'ร้านตัดสูท', 'Tailor'], clothes: ['옷가게', 'ร้านเสื้อผ้า', 'Clothing store'], laundry: ['세탁소', 'ร้านซักรีด', 'Laundry'],
  mall: ['쇼핑몰', 'ห้างสรรพสินค้า', 'Shopping mall'], department_store: ['백화점', 'ห้างสรรพสินค้า', 'Department store'],
  bakery: ['빵집', 'ร้านเบเกอรี่', 'Bakery'], optician: ['안경점', 'ร้านแว่นตา', 'Optician'], books: ['서점', 'ร้านหนังสือ', 'Bookstore'],
  gift: ['기념품 가게', 'ร้านของฝาก', 'Gift shop'], shoes: ['신발 가게', 'ร้านรองเท้า', 'Shoe store'], computer: ['컴퓨터 가게', 'ร้านคอมพิวเตอร์', 'Computer shop'],
  mobile_phone: ['휴대폰 가게', 'ร้านมือถือ', 'Phone shop'], electronics: ['전자제품 가게', 'ร้านเครื่องใช้ไฟฟ้า', 'Electronics'],
  hardware: ['철물점', 'ร้านวัสดุก่อสร้าง', 'Hardware store'], travel_agency: ['여행사', 'บริษัทนำเที่ยว', 'Travel agency'],
  cannabis: ['대마 판매점', 'ร้านกัญชา', 'Cannabis shop'], chemist: ['드러그스토어', 'ร้านขายยาและเครื่องสำอาง', 'Drugstore'],
  jewelry: ['보석상', 'ร้านเพชรพลอย', 'Jeweller'], florist: ['꽃집', 'ร้านดอกไม้', 'Florist'], furniture: ['가구점', 'ร้านเฟอร์นิเจอร์', 'Furniture store'], residence: ['분양 중', 'เปิดขาย', 'Now selling'], ownedhome: ['내 집', 'บ้านของฉัน', 'My home'],
  alcohol: ['주류 판매점', 'ร้านขายเหล้า', 'Liquor store'], butcher: ['정육점', 'ร้านขายเนื้อ', 'Butcher'], greengrocer: ['청과물 가게', 'ร้านผักผลไม้', 'Greengrocer'],
  car_repair: ['자동차 정비소', 'อู่ซ่อมรถ', 'Car repair'], motorcycle: ['오토바이 가게', 'ร้านมอเตอร์ไซค์', 'Motorbike shop'], motorcycle_repair: ['오토바이 정비소', 'ร้านซ่อมมอเตอร์ไซค์', 'Motorbike repair'],
  bicycle: ['자전거 가게', 'ร้านจักรยาน', 'Bicycle shop'], tattoo: ['타투숍', 'ร้านสัก', 'Tattoo studio'], pet: ['애견숍', 'ร้านสัตว์เลี้ยง', 'Pet shop'],
  sports: ['스포츠용품점', 'ร้านกีฬา', 'Sports shop'], stationery: ['문구점', 'ร้านเครื่องเขียน', 'Stationery'], tobacco: ['담배 가게', 'ร้านยาสูบ', 'Tobacconist'],
  variety_store: ['잡화점', 'ร้านขายของเบ็ดเตล็ด', 'Variety store'], kiosk: ['매점', 'ซุ้มขายของ', 'Kiosk'], coffee: ['원두 가게', 'ร้านเมล็ดกาแฟ', 'Coffee roaster'],
  tea: ['찻집', 'ร้านชา', 'Tea shop'], cosmetics: ['화장품 가게', 'ร้านเครื่องสำอาง', 'Cosmetics'], bag: ['가방 가게', 'ร้านกระเป๋า', 'Bag shop'],
  watches: ['시계점', 'ร้านนาฬิกา', 'Watch shop'], photo: ['사진관', 'ร้านถ่ายรูป', 'Photo studio'], copyshop: ['복사집', 'ร้านถ่ายเอกสาร', 'Copy shop'],
  second_hand: ['중고품 가게', 'ร้านของมือสอง', 'Second-hand shop'], toys: ['장난감 가게', 'ร้านของเล่น', 'Toy shop'], art: ['화랑', 'แกลเลอรี', 'Art gallery'],
  shop: ['철물점', 'ร้านวัสดุก่อสร้าง', 'Hardware store'], // 27차: 간판 없는 가게는 공구·농기구를 판다 · 30차: 이름도 철물점 (닳은 장비를 고쳐 준다)
  restaurant: ['식당', 'ร้านอาหาร', 'Restaurant'], fast_food: ['패스트푸드', 'ฟาสต์ฟู้ด', 'Fast food'], food_court: ['푸드코트', 'ศูนย์อาหาร', 'Food court'],
  cafe: ['카페', 'คาเฟ่', 'Café'], bar: ['바', 'บาร์', 'Bar'], pub: ['펍', 'ผับ', 'Pub'], nightclub: ['클럽', 'ไนต์คลับ', 'Nightclub'],
  ice_cream: ['아이스크림 가게', 'ร้านไอศกรีม', 'Ice cream'], internet_cafe: ['PC방', 'ร้านอินเทอร์เน็ต', 'Internet café'],
  bank: ['은행', 'ธนาคาร', 'Bank'], bureau_de_change: ['환전소', 'ร้านแลกเงิน', 'Money exchange'],
  pharmacy: ['약국', 'ร้านขายยา', 'Pharmacy'], clinic: ['의원', 'คลินิก', 'Clinic'], dentist: ['치과', 'คลินิกทันตกรรม', 'Dentist'], hospital: ['병원', 'โรงพยาบาล', 'Hospital'],
  veterinary: ['동물병원', 'คลินิกสัตว์', 'Vet'],
  school: ['학교', 'โรงเรียน', 'School'], kindergarten: ['유치원', 'โรงเรียนอนุบาล', 'Kindergarten'], library: ['도서관', 'ห้องสมุด', 'Library'],
  place_of_worship: ['사원', 'ศาสนสถาน', 'Place of worship'], cinema: ['영화관', 'โรงภาพยนตร์', 'Cinema'], theatre: ['영화관', 'โรงภาพยนตร์', 'Cinema'],
  marketplace: ['시장', 'ตลาด', 'Market'], fuel: ['주유소', 'ปั๊มน้ำมัน', 'Gas station'], car_wash: ['세차장', 'คาร์แคร์', 'Car wash'],
  coworking_space: ['공유 오피스', 'โคเวิร์กกิ้งสเปซ', 'Coworking'], post_office: ['우체국', 'ไปรษณีย์', 'Post office'],
  lawyer: ['법률사무소', 'สำนักงานกฎหมาย', 'Law office'], // 125차
  boxing: ['복싱클럽', 'ค่ายมวยสากล', 'Boxing club'], martial_arts: ['무술 도장', 'สถานฝึกศิลปะการต่อสู้', 'Martial arts gym'], dojo: ['무술 도장', 'สถานฝึกศิลปะการต่อสู้', 'Martial arts gym'], // 259차 단련장 (예전엔 '가게'로 떴다)
  karaoke: ['노래방', 'คาราโอเกะ', 'Karaoke'], academy: ['학원', 'สถาบันกวดวิชา', 'Cram school'], home: ['집', 'บ้าน', 'Home'],
  hotel: ['호텔', 'โรงแรม', 'Hotel'], hostel: ['호스텔', 'โฮสเทล', 'Hostel'], guest_house: ['게스트하우스', 'เกสต์เฮาส์', 'Guesthouse'],
  apartment_hotel: ['서비스 아파트', 'เซอร์วิสอพาร์ตเมนต์', 'Serviced apartment'], fitness_centre: ['헬스장', 'ฟิตเนส', 'Gym'],
};
const LI: Record<Lang, number> = { ko: 0, th: 1, en: 2 };
/** 113차 홍콩 간판의 업종 글자 (번체 — 홍콩에서 실제로 쓰는 말: 便利店 · 髮型屋 · 找換店 · 傢俬 …) */
const ZH: Record<string, string> = {
  rental: '吉舖招租', rentshop: '商舖', centraum: '租務中心',
  convenience: '便利店', supermarket: '超級市場', massage: '按摩', hairdresser: '髮型屋', beauty: '美容', tailor: '洋服', clothes: '時裝', laundry: '洗衣',
  mall: '商場', department_store: '百貨公司', bakery: '餅店', optician: '眼鏡', books: '書店', gift: '禮品', shoes: '鞋店', computer: '電腦', mobile_phone: '手機',
  electronics: '電器', hardware: '五金', travel_agency: '旅行社', chemist: '藥房', jewelry: '珠寶金行', florist: '花店', furniture: '傢俬', residence: '新樓盤',
  ownedhome: '我的家', alcohol: '洋酒', butcher: '肉檔', greengrocer: '生果', car_repair: '車房', motorcycle: '電單車', motorcycle_repair: '電單車維修', bicycle: '單車',
  tattoo: '紋身', pet: '寵物', sports: '運動用品', stationery: '文具', tobacco: '煙草', variety_store: '雜貨', kiosk: '報攤', coffee: '咖啡豆', tea: '茶莊',
  cosmetics: '化妝品', bag: '手袋', watches: '鐘錶', photo: '影樓', copyshop: '影印', second_hand: '二手', toys: '玩具', art: '畫廊', shop: '五金',
  restaurant: '餐廳', fast_food: '快餐', food_court: '美食廣場', cafe: '咖啡室', bar: '酒吧', pub: '酒吧', nightclub: '夜總會', ice_cream: '雪糕', internet_cafe: '網吧',
  bank: '銀行', bureau_de_change: '找換店', pharmacy: '藥房', clinic: '診所', dentist: '牙科', hospital: '醫院', veterinary: '獸醫', school: '學校', kindergarten: '幼稚園',
  library: '圖書館', place_of_worship: '廟', cinema: '戲院', theatre: '戲院', marketplace: '街市', fuel: '油站', car_wash: '洗車', coworking_space: '共享辦公室',
  post_office: '郵政局', lawyer: '律師行', karaoke: '卡拉OK', academy: '補習社', home: '家', hotel: '酒店', hostel: '旅舍', guest_house: '賓館', apartment_hotel: '服務式住宅', fitness_centre: '健身室',
};
export const han = /[\u3400-\u9FFF]/;
/** 113차: '柏寧酒店 The Park Lane Hotel' → ['柏寧酒店', 'The Park Lane Hotel'] (한자 앞 · 로마자 뒤로 나뉜 홍콩 가게 이름) */
export function splitZh(n: string): [string, string] {
  if (!han.test(n)) return ['', n];
  const m = n.match(/^(.*?[\u3400-\u9FFF][^\s]*)\s+([A-Za-z].*)$/);
  return m ? [m[1].trim(), m[2].trim()] : [n, ''];
}

export function typeLabel(t: string, l: Lang): string {
  return (TYPES[t] ?? TYPES.shop)[LI[l]];
}
export function mainPoi(b: Building): Poi | null {
  return (b as B).pois?.[0] ?? null;
}
/** 건물의 업종 (가게가 없으면 지도 분류) */
export function kindOf(b: Building): string {
  return mainPoi(b)?.t ?? b.cat;
}
const thai = /[฀-๿]/;
/** 가게 이름: 체인점이나 이름 없는 가게는 업종 이름 */
/** 262차: 지도 자료에 체인 표시(brand)가 빠져 실제 체인 이름이 그대로 보이던 곳 — 업종 이름으로 (자료를 다시 굽지 않고 여기서 거른다) */
// 277차: 서울 지도에 실제 금융그룹 이름이 든 구내식당 간판('…하나금융그룹 강남사옥점')이 그대로 떴다 — 은행 · 금융그룹 이름이 든 가게도 업종 이름으로
const BRAND_RT = /^true coffee$|anytime fitness|fitness first|virgin active|jetts|snap fitness|f45\b|planet fitness|gold'?s gym|crunch fitness|equinox|24 ?hour fitness|world class fitness|curves\b|금융그룹|금융지주|하나은행|신한은행|국민은행|우리은행|농협은행|기업은행|씨티은행|제일은행/i;
const branded = (p: Poi) => !!p.b || BRAND_RT.test(p.n ?? '') || BRAND_RT.test(p.nen ?? '');
export function poiName(p: Poi, l: Lang): string {
  if (branded(p) || !p.n) return typeLabel(p.t, l);
  // 113차 홍콩: '六福 Lukfook'처럼 한자와 영어가 같이 적힌 이름은 내 화면에선 영어 쪽 (한자는 간판에만)
  const zhEn = han.test(p.n) ? p.nen ?? (splitZh(p.n)[1] || p.n) : null;
  if (l === 'th') return p.nth ?? zhEn ?? p.n;
  if (l === 'ko') return p.nko ?? (thai.test(p.n) ? p.nen ?? p.n : zhEn ?? p.n);
  return p.nen ?? zhEn ?? (thai.test(p.n) && p.nen ? p.nen : p.n);
}
/**
 * 107차 현실 간판의 글자: 그 나라 말로 (방콕 태국어 · 서울 한국어). 가게 이름이 영어(로마자)면 영어 그대로.
 * 체인점 · 이름 없는 가게는 업종을 그 나라 말로. 내 언어로 옮긴 이름은 입구 가까이 가면 문 아이콘 위에 따로 뜬다
 */
const hangul = /[가-힣]/, latinOnly = /^[\x20-\x7E\u00C0-\u024F\u2018-\u201F\u2013\u2014]+$/;
export function signName(p: Poi, local: 'th' | 'ko' | 'zh'): string {
  if (local === 'zh') { if (branded(p) || !p.n) return ZH[p.t] ?? ZH.shop; return han.test(p.n) ? splitZh(p.n)[0] : p.n; } // 113차 홍콩: 한자 이름이 있으면 한자, 영어 이름 가게는 영어 그대로
  if (branded(p) || !p.n) return typeLabel(p.t, local);
  if (latinOnly.test(p.n)) return p.n;
  if (local === 'th') return thai.test(p.n) ? p.n : p.nth ?? p.n;
  return hangul.test(p.n) ? p.n : p.nko ?? p.n;
}
/** 113차 홍콩 간판의 둘째 줄 (영어): 한자 간판엔 영어 이름(없으면 영어 업종), 영어 간판엔 한자 업종 — 홍콩 간판은 두 말을 같이 쓴다 */
export function signNameZh2(p: Poi): string {
  if (branded(p) || !p.n) return typeLabel(p.t, 'en').toUpperCase();
  if (!han.test(p.n)) return ZH[p.t] ?? '';
  return p.nen ?? (splitZh(p.n)[1] || typeLabel(p.t, 'en').toUpperCase());
}
/** 누를 수 있는 건물인가 (가게가 있거나 우주새) */
export function interactive(b: Building) {
  return b.cat === 'ujusae' || !!b.citytop || !!mainPoi(b);
}
/** 간판·이름표에 쓰는 이름 (누를 수 없는 건물은 빈칸) */
// 203차 hkstation: 홍콩 물가 컨테이너 바 (지어낸 이름)
const LMK164: Record<string, Record<Lang, string>> = { bbcathedral: { ko: '세 강의 대성당', th: 'มหาวิหารสามสายน้ำ', en: 'Cathedral of the Three Rivers' }, hkstation: { ko: '시프런트 덱', th: 'ซีฟรอนต์ เด็ค', en: 'Seafront Deck' }, arc: { ko: '개선문', th: 'ประตูชัยฝรั่งเศส', en: 'Arc de Triomphe' }, grandpalais: { ko: '그랑 팔레', th: 'กรองด์ปาเล', en: 'Grand Palais' }, nywedge: { ko: '쐐기 빌딩', th: 'ตึกรูปลิ่ม', en: 'The Wedge Building' } }; // 195차 매디슨스퀘어 쐐기 빌딩 (실제 이름 대신)
export function buildingName(b: Building, l: Lang): string {
  if (b.citytop) return X158[l].roofName[b.citytop]; // 158차 옥상 전망대
  const lm = (b as { lmk?: string }).lmk; // 164차 파리 명소 (택시 행선지)
  if (lm && lm !== 'dxmosque') return (LMK164[lm] ?? {})[l] ?? ''; // 318차 두바이 모스크는 들어가는 곳 — 제 이름 그대로
  const p = mainPoi(b);
  return p ? poiName(p, l) : '';
}
/** 이름표 아랫줄: 업종 (이름이 곧 업종이면 비운다 — 같은 말을 두 번 쓰지 않는다) */
export function buildingSub(b: Building, l: Lang): string {
  const p = mainPoi(b);
  if (!p) return '';
  const name = poiName(p, l), label = typeLabel((b as { train?: string }).train === 'boxing' ? 'boxing' : p.t, l); // 259차: 복싱클럽은 '헬스장'이 아니다
  const extra = ((b as B).pois?.length ?? 1) - 1;
  return [name === label || name.toLowerCase().includes(label.toLowerCase()) ? '' : label, extra > 0 ? `+${extra}` : ''].filter(Boolean).join(' · '); // 259차: 이름에 이미 업종이 들어 있으면(…복싱클럽 · …Hotel) 한 번만
}

/** 일할 수 있는 업종 (시급은 방콕 최저임금) */
const NO_WORK = new Set(['place_of_worship', 'school', 'kindergarten', 'library', 'post_office', 'rental', 'rentshop', 'centraum']); // 200차: 임대 상가 · 분양 사무소에서는 일하지 않는다
export function canWork(b: Building) {
  // 43차: 내 집(서울 옛집 · 산 집)과 유내 미용실에서는 일하지 않는다
  if (b.cat === 'home' || b.cat === 'estate' || (b as { yunae?: boolean }).yunae) return false;
  const p = mainPoi(b);
  return !!p && !NO_WORK.has(p.t) && !!b.sign;
}

/** 그 가게의 메뉴 묶음 (먹을 것을 파는 첫 가게의 cuisine) */
export function cuisineOf(b: Building): string | undefined {
  const k = storeOf(b);
  if (k !== 'food' && k !== 'cafe') return undefined;
  const FOOD = ['restaurant', 'fast_food', 'food_court', 'marketplace'], CAFE = ['cafe', 'bakery', 'coffee', 'tea', 'ice_cream'];
  if (k === 'cafe' && cafeNamed(mainPoi(b))) return undefined; // 131차: 이름만 카페인 식당 — 식당 요리(중식 등) 차림표를 쓰지 않는다
  return ((b as B).pois ?? []).find((p) => (k === 'food' ? FOOD : CAFE).includes(p.t))?.c;
}

// 46차 서울 은행 간판: 체인 은행(이름을 숨긴 은행)과 이름 없는 은행에 이 세상에 없는 은행 이름을 단다 (실제 상표는 쓰지 않는다)
// 263차: 지도 자료에 이름이 그대로 적힌 실제 은행(제주은행 · 산업은행 · 한국은행 · 수협 · 외국계 은행)도 모두 — 방콕도 같은 방식 (실제 은행 · 국책 은행 이름을 쓰지 않는다)
const SEOUL_BANKS: [string, string, string][] = [
  ['미리내은행', 'ธนาคารมีรีแน', 'Mirinae Bank'], ['가람은행', 'ธนาคารการัม', 'Garam Bank'], ['새날은행', 'ธนาคารแซนัล', 'Saenal Bank'],
  ['다온은행', 'ธนาคารดาออน', 'Daon Bank'], ['누리은행', 'ธนาคารนูรี', 'Nuri Bank'], ['온새미은행', 'ธนาคารออนแซมี', 'Onsaemi Bank'],
];
// 263차 방콕: [태국어, 한국어, 영어] — 세상에 없는 은행 (벼 이삭 · 북극성 · 무지개 · 시냇물 · 금빛 바위)
const BKK_BANKS: [string, string, string][] = [
  ['ธนาคารรวงข้าว', '루앙카오은행', 'Ruangkhao Bank'], ['ธนาคารดาวเหนือ', '다오느아은행', 'Daonuea Bank'], ['ธนาคารสายรุ้ง', '사이룽은행', 'Sairung Bank'],
  ['ธนาคารลำธาร', '람탄은행', 'Lamthan Bank'], ['ธนาคารศิลาทอง', '실라통은행', 'Silathong Bank'],
];
export function nameSeoulBanks(z: { id?: string; city?: string; buildings: Building[] }, walk: (i: number, j: number) => boolean) {
  if (z.city === 'bkk' || (!z.city && /^bkk-/.test(z.id ?? ''))) { // 방콕 구역 자료엔 city가 없다 (기본 도시) // 263차: 방콕 은행 — 지도에 적힌 실제 은행 이름(시암상업 · 끄룽타이 · 정부저축 …)과 이름을 숨긴 체인 은행 모두 지어낸 이름으로
    for (const b of z.buildings) for (const p of (b as B).pois ?? []) {
      if (p.t !== 'bank') continue;
      const [th, ko, en] = BKK_BANKS[(((b.i0 * 73856093) ^ (b.j0 * 19349663)) >>> 0) % BKK_BANKS.length];
      p.n = th; p.nth = th; p.nko = ko; p.nen = en; delete p.b;
    }
    return;
  }
  if (z.city !== 'seoul') return;
  for (const b of z.buildings) {
    // 간판이 없던 은행: 걸어서 닿는 앞면(+j 면 → +i 면)에 간판을 단다
    if (!b.sign && mainPoi(b)?.t === 'bank') {
      const okL = [0, 1, -1].some((d) => walk(b.i0 + Math.floor(b.w / 2) + d, b.j0 + b.d));
      const okR = [0, 1, -1].some((d) => walk(b.i0 + b.w, b.j0 + Math.floor(b.d / 2) + d));
      if (okL || okR) b.sign = okL ? 'left' : 'right';
    }
  }
  for (const b of z.buildings) for (const p of (b as B).pois ?? []) {
    if (p.t !== 'bank') continue; // 263차: 이름이 적힌 실제 은행도 (예전엔 체인 · 이름 없는 은행만 바꿔 '제주은행'이 그대로 보였다)
    const [ko, th, en] = SEOUL_BANKS[(((b.i0 * 73856093) ^ (b.j0 * 19349663)) >>> 0) % SEOUL_BANKS.length];
    p.n = ko; p.nko = ko; p.nth = th; p.nen = en; delete p.b;
  }
}
/**
 * 52차 우체국: 기원 편지의 답장을 받는 곳 (현실 · 천국에만 — 지옥의 죄인은 답장을 받을 자격이 없다).
 * 방콕 아속은 지도 자료의 우체국 건물, 서울 강남은 정문 가까운 길가 건물 하나. 이름은 동네 이름만 (실제 기관명은 쓰지 않는다)
 */
export function designatePost(z: { id: string; city?: string; buildings: Building[]; door: { i: number; j: number } }, walk: (i: number, j: number) => boolean) {
  const bs = z.buildings as B[];
  let b = bs.find((x) => (x.pois ?? []).some((p) => p.t === 'post_office'));
  let nm: [string, string, string] = ['아속 우체국', 'ไปรษณีย์อโศก', 'Asok Post Office'];
  // 57차: 서울 구역은 동네 이름으로 (지도 자료의 우체국이 있는 역삼 · 서초도)
  const KR: Record<string, [string, string, string]> = { 'seoul-seocho': ['서초 우체국', 'ไปรษณีย์ซอโช', 'Seocho Post Office'], 'seoul-gangnam': ['강남 우체국', 'ไปรษณีย์คังนัม', 'Gangnam Post Office'], 'seoul-yeoksam': ['역삼 우체국', 'ไปรษณีย์ยอกซัม', 'Yeoksam Post Office'], 'seoul-renaissance': ['선릉 우체국', 'ไปรษณีย์ซอลลึง', 'Seolleung Post Office'] };
  if (z.city === 'seoul') { if (!KR[z.id]) return; nm = KR[z.id]; }
  if (z.city === 'hk') nm = ['코즈웨이베이 우체국', 'ไปรษณีย์คอสเวย์เบย์', 'Causeway Bay Post Office']; // 113차 (방콕 이름이 붙지 않게)
  if (z.city === 'nyc') nm = ['유니언스퀘어 우체국', 'ไปรษณีย์ยูเนียนสแควร์', 'Union Square Post Office']; // 187차
  if (z.city === 'dubai') { if (z.id !== 'dubai-marina') return; nm = ['마리나 우체국', 'ไปรษณีย์มารีนา', 'Marina Post Office']; } // 230차 (마리나에 하나)
  if (z.city === 'baba') nm = ['바바오요 우체국', 'ไปรษณีย์บาบาโฮโย', 'Babahoyo Post Office']; // 311차
  // 128차 맵 전수조사: 지도 자료의 우체국이 구역 끝(걸을 수 없는 띠)에 갇혀 둘레에 설 칸이 하나도 없으면 (선릉) — 그 건물의 우체국 표시는 지우고 가까운 건물로 옮긴다
  const reach = (x: B) => {
    for (let i = x.i0 - 1; i <= x.i0 + x.w; i++) if (walk(i, x.j0 - 1) || walk(i, x.j0 + x.d)) return true;
    for (let j = x.j0; j < x.j0 + x.d; j++) if (walk(x.i0 - 1, j) || walk(x.i0 + x.w, j)) return true;
    return false;
  };
  let moved = false;
  if (b && !reach(b)) { b.pois = (b.pois ?? []).filter((p) => p.t !== 'post_office'); if (b.cat === 'post') b.cat = 'generic'; b = undefined; moved = true; }
  if (!b && (z.id === 'seoul-gangnam' || z.city === 'nyc' || z.city === 'dubai' || z.city === 'baba' || moved)) { // 187차 뉴욕: 지도 자료의 우체국은 구역 밖
    const cands = bs.filter((x) => x.sign && ['generic', 'office', 'shop'].includes(x.cat) && x.w >= 4 && x.d >= 4 && x.w <= 12 && x.d <= 12 && !(x as { landmark?: unknown }).landmark && (!moved || reach(x)))
      .sort((a, c) => Math.hypot(a.i0 - z.door.i, a.j0 - z.door.j) - Math.hypot(c.i0 - z.door.i, c.j0 - z.door.j));
    b = moved ? cands[1] ?? cands[0] : cands[2] ?? cands[0];
    if (!moved && z.city !== 'nyc' && z.city !== 'dubai' && z.city !== 'baba') nm = ['강남 우체국', 'ไปรษณีย์คังนัม', 'Gangnam Post Office'];
  }
  if (!b) return;
  b.cat = 'post';
  b.pois = [{ t: 'post_office', n: nm[2], nko: nm[0], nth: nm[1], nen: nm[2] } as unknown as Poi];
  if (!b.sign) { const okL = [0, 1, -1].some((d) => walk(b!.i0 + Math.floor(b!.w / 2) + d, b!.j0 + b!.d)); b.sign = okL ? 'left' : 'right'; }
}
/** 126차 병원 진료과: 업종과 이름으로 고른다 (치과 · 피부과 · 성형외과 · 모발 · 안과 · 내과 · 종합병원 · 동물병원 · 그 밖은 의원) */
export function deptOf(b: Building): 'dent' | 'skin' | 'plastic' | 'hair' | 'eye' | 'internal' | 'general' | 'hospital' | 'vet' {
  const ps = (b as B).pois ?? [], t = ps[0]?.t ?? '';
  const nm = ps.map((p) => `${p.n ?? ''} ${p.nko ?? ''} ${p.nen ?? ''} ${p.nth ?? ''}`).join(' ').toLowerCase();
  if (t === 'veterinary' || /동물병원|veterin|\bvet\b|สัตว์|獸醫/.test(nm)) return 'vet';
  if (t === 'dentist' || /치과|dental|dentist|ทันตกรรม|牙科|smile|สไมล์/.test(nm)) return 'dent';
  if (/성형|plastic|ศัลยกรรม|整形/.test(nm)) return 'plastic';
  if (/모발|hair|ปลูกผม|植髮/.test(nm)) return 'hair';
  if (/안과|eye|lasik|จักษุ|眼科/.test(nm)) return 'eye';
  if (/내과|internal|อายุรกรรม|內科/.test(nm)) return 'internal';
  if (/피부|skin|derma|리프팅|lifting|laser|빔|ผิว|皮膚|클리닉/.test(nm)) return 'skin'; // 서울 강남의 '○○클리닉'은 거의 피부 · 미용
  if (t === 'hospital' || /병원|hospital|โรงพยาบาล|醫院/.test(nm)) return 'hospital';
  return 'general';
}
/**
 * 125차 법률사무소: 지도 자료에 한 곳도 없었다 — 도시마다 하나 (방콕 아속 · 서울 서초 법조 거리 · 홍콩 코즈웨이베이).
 * 가게가 없는 알맞은 크기의 건물을 문에서 조금 떨어진 큰길 쪽으로 고른다. 이름은 동네 이름만 (실제 법인 이름은 쓰지 않는다)
 */
const LAW: Record<string, [string, string, string]> = {
  'bkk-asok': ['아속 법률사무소', 'สำนักงานกฎหมายอโศก', 'Asok Law Office'],
  'seoul-seocho': ['서초 법률사무소', 'สำนักงานกฎหมายซอโช', 'Seocho Law Office'],
  'hk-causeway': ['코즈웨이베이 법률사무소', 'สำนักงานกฎหมายคอสเวย์เบย์', 'Causeway Bay Law Office'],
  'nyc-union': ['유니언스퀘어 법률사무소', 'สำนักงานกฎหมายยูเนียนสแควร์', 'Union Square Law Office'], // 187차
  'dubai-marina': ['마리나 법률사무소', 'สำนักงานกฎหมายมารีนา', 'Marina Law Office'], // 230차
  'baba-centro': ['트레스 리오스 법률사무소', 'สำนักงานกฎหมายเตรส ริโอส', 'Tres Ríos Law Office'], // 311차
};
export function designateLaw(z: { id: string; buildings: Building[]; door: { i: number; j: number } }, walk: (i: number, j: number) => boolean) {
  const nm = LAW[z.id];
  if (!nm) return;
  const bs = z.buildings as B[];
  if (bs.some((x) => mainPoi(x)?.t === 'lawyer')) return;
  const front = (x: B) => [0, 1, -1].some((d) => walk(x.i0 + Math.floor(x.w / 2) + d, x.j0 + x.d)) || [0, 1, -1].some((d) => walk(x.i0 + x.w, x.j0 + Math.floor(x.d / 2) + d));
  const cands = bs.filter((x) => !(x.pois ?? []).length && !x.mafia && ['generic', 'office', 'shop'].includes(x.cat) && x.w >= 5 && x.d >= 5 && x.w <= 12 && x.d <= 12 && !(x as { landmark?: unknown }).landmark && !(x as { estate?: unknown }).estate && front(x))
    .map((x) => [x, Math.hypot(x.i0 - z.door.i, x.j0 - z.door.j)] as const)
    .filter(([, d]) => d >= 10)
    .sort((a, c) => a[1] - c[1]);
  const b = cands[1]?.[0] ?? cands[0]?.[0];
  if (!b) return;
  b.cat = 'office';
  b.pois = [{ t: 'lawyer', n: nm[2], nko: nm[0], nth: nm[1], nen: nm[2] } as unknown as Poi];
  if (!b.sign) { const okL = [0, 1, -1].some((d) => walk(b.i0 + Math.floor(b.w / 2) + d, b.j0 + b.d)); b.sign = okL ? 'left' : 'right'; }
}
/**
 * 248차 경호 회사 테메나크(TEMENARK · 248차 이름은 테메나크): 도시마다 한 곳 — 법률사무소처럼 가게가 없는 알맞은 크기의 건물을 큰길 쪽에서 고른다.
 * 요원 계약(하루 단위 · 무기한)은 이 사무실의 접수 창구에서만. 이름은 지어낸 회사 (실제 경비 회사 이름은 쓰지 않는다)
 */
const PGUARD = new Set(['bkk-asok', 'seoul-gangnam', 'hk-causeway', 'nyc-union', 'paris-champs', 'dubai-marina', 'baba-centro']);
export function designateGuardCo(z: { id: string; buildings: Building[]; door: { i: number; j: number } }, walk: (i: number, j: number) => boolean) {
  if (!PGUARD.has(z.id)) return;
  const bs = z.buildings as B[];
  if (bs.some((x) => mainPoi(x)?.t === 'pguard')) return;
  const free = (x: B) => !x.mafia && !(x as { landmark?: unknown }).landmark && !(x as { estate?: unknown }).estate && !x.citytop && !(x as { rent?: unknown }).rent && !(x as { centraum?: unknown }).centraum && !(x as { home?: unknown }).home && !(x as { forest?: unknown }).forest && !(x as { ghost?: unknown }).ghost;
  const fronted = (x: B) => [0, 1, -1].some((d) => walk(x.i0 + Math.floor(x.w / 2) + d, x.j0 + x.d)) || [0, 1, -1].some((d) => walk(x.i0 + x.w, x.j0 + Math.floor(x.d / 2) + d));
  const near = (x: B) => Math.hypot(x.i0 - z.door.i, x.j0 - z.door.j);
  const pick = (ok: (x: B) => boolean) => bs.filter((x) => free(x) && ok(x) && x.w >= 5 && x.d >= 5 && x.w <= 12 && x.d <= 12 && fronted(x)).map((x) => [x, near(x)] as const).filter(([, d]) => d >= 12).sort((a, c) => a[1] - c[1]);
  // 가게가 없는 건물 (파리는 1층이 모두 가게 — 옷 가게 한 곳의 간판을 바꿔 단다)
  const cands = pick((x) => !(x.pois ?? []).length && ['generic', 'office', 'shop'].includes(x.cat));
  // 318차 두바이: 쇼핑몰 뒤 깊은 곳이라 눈에 띄지 않았다 — 처음 서는 곳 가까운 큰길가 건물에
  const fixed = z.id === 'dubai-marina' ? bs.find((x) => x.i0 === 203 && x.j0 === 159 && x.w === 10 && x.d === 10 && free(x)) : undefined;
  if (fixed) fixed.sign = 'left';
  const b = fixed ?? (cands[2] ?? cands[0])?.[0] ?? pick((x) => (x.pois ?? []).length === 1 && (x.pois ?? [])[0].t === 'clothes')[0]?.[0];
  if (!b) return;
  b.cat = 'office';
  b.pois = [{ t: 'pguard', n: 'TEMENARK', nko: '테메나크', nth: 'เทเมนาร์ก', nen: 'Temenark' } as unknown as Poi];
  if (!b.sign) { const okL = [0, 1, -1].some((d) => walk(b.i0 + Math.floor(b.w / 2) + d, b.j0 + b.d)); b.sign = okL ? 'left' : 'right'; }
}
/**
 * 158차 도시마다 하나의 옥상 전망대 (서울 강남 · 방콕 아속 · 홍콩 코즈웨이베이): 가게가 없는 넓은 건물 중 문 · 처음 서는 곳에서 가까운 것.
 * 고른 건물은 주변보다 우뚝하게 (서울 · 방콕 · 홍콩 모두 열아홉 층) — 높은 곳이어야 내려다볼 수 있고, 떨어질 수도 있다
 */
const CITYTOP: Record<string, 'seoul' | 'bkk' | 'hk' | 'nyc' | 'paris' | 'dubai' | 'baba'> = { 'seoul-gangnam': 'seoul', 'bkk-asok': 'bkk', 'hk-causeway': 'hk', 'nyc-union': 'nyc', 'paris-champs': 'paris', 'dubai-marina': 'dubai', 'baba-centro': 'baba' }; // 230차 두바이 마리나 스카이 라운지 // 188차 파리 지붕 테라스 // 187차 뉴욕 옥상 바
export function designateCityTop(z: { id: string; buildings: Building[]; door: { i: number; j: number }; spawn: { i: number; j: number } }, walk: (i: number, j: number) => boolean) {
  const c = CITYTOP[z.id];
  if (!c || z.buildings.some((x) => x.citytop)) return;
  const bs = z.buildings as B[], d0 = z.door, s0 = z.spawn;
  const okL = (x: B) => [0, 1, -1].some((d) => walk(x.i0 + Math.floor(x.w / 2) + d, x.j0 + x.d));
  const okR = (x: B) => [0, 1, -1].some((d) => walk(x.i0 + x.w, x.j0 + Math.floor(x.d / 2) + d));
  const dist = (x: B) => Math.min(Math.hypot(x.i0 + x.w / 2 - d0.i, x.j0 + x.d / 2 - d0.j), Math.hypot(x.i0 + x.w / 2 - s0.i, x.j0 + x.d / 2 - s0.j));
  const paris = c === 'paris'; // 188차: 파리는 1층이 모두 가게 — 옷 가게(가장 흔하다) 한 곳의 위층을 옥상 테라스로
  const cands0 = bs.filter((x) => (paris ? x.cat === 'shop' && (x.pois ?? []).length === 1 && (x.pois ?? [])[0].t === 'clothes' : !(x.pois ?? []).length) && !x.mafia && !x.forest && !x.ghost && !x.estate && !x.old && !x.yunae && !(x as { landmark?: unknown }).landmark && (paris || ['generic', 'office', 'condo'].includes(x.cat)) && x.w >= 5 && x.d >= 5 && x.w <= 14 && x.d <= 14 && x.w * x.d >= 35 && (okL(x) || okR(x)) && !bs.some((o) => o !== x && o.i0 < x.i0 + x.w && x.i0 < o.i0 + o.w && o.j0 < x.j0 + x.d && x.j0 < o.j0 + o.d)) // 165차: 바닥이 다른 건물과 겹친 건물은 뺀다 (1층만 남길 때 이웃 옥상 물탱크가 안에 보이던 것)
    .map((x) => [x, dist(x)] as const).filter(([, d]) => d >= 6 && d <= 80);
  // 167차: 문 앞이 큰길로 넓게 이어진 건물만 — 홍콩 전망대 문이 건물에 둘러싸인 마당(택시로만 닿는다)에 나 있고, 서울 · 방콕도 한 칸 골목 끝이었다.
  //   막힌 칸에서 잰 거리(체비쇼프)로 '세 칸 넘게 넓은 길'을 따라 큰길까지 닿는가 · 문 앞 둘레 11×11에 걸을 수 있는 칸이 넉넉한가
  const wide = cityTopWide(z as unknown as WideZone);
  const sideOf = (x: B): { side: 'left' | 'right'; ok: boolean; open: number } => {
    const at = (side: 'left' | 'right') => { const [fi, fj] = side === 'left' ? [x.i0 + Math.floor(x.w / 2), x.j0 + x.d] : [x.i0 + x.w, x.j0 + Math.floor(x.d / 2)]; return wide ? wide(fi, fj) : { ok: true, open: 0 }; };
    const L = okL(x) ? at('left') : null, R = okR(x) ? at('right') : null;
    if (L && (L.ok || !R?.ok) && (L.ok === !!R?.ok ? L.open >= (R?.open ?? -1) : true)) return { side: 'left', ...L };
    if (R) return { side: 'right', ...R };
    return { side: 'left', ok: false, open: 0 };
  };
  const scored = cands0.map(([x, d]) => ({ x, d, s: sideOf(x) }));
  // 가까운(40칸 안) 넓은 길 건물 → 조금 먼(80칸 안) 넓은 길 건물 → 하나도 없으면 예전처럼(가까운 것 아무거나)
  const near = scored.filter((q) => q.d <= 40), pool = near.some((q) => q.s.ok) ? near.filter((q) => q.s.ok) : scored.some((q) => q.s.ok) ? scored.filter((q) => q.s.ok) : near;
  pool.sort((a, b2) => (b2.x.w * b2.x.d - b2.d * 1.5 + b2.s.open * 0.6) - (a.x.w * a.x.d - a.d * 1.5 + a.s.open * 0.6));
  cityTopDebug = pool.slice(0, 6).map((q) => ({ i0: q.x.i0, j0: q.x.j0, w: q.x.w, d: q.x.d, dist: Math.round(q.d), side: q.s.side, ok: q.s.ok, open: q.s.open }));
  const pick = pool[0];
  if (!pick) return;
  const b = pick.x;
  b.citytop = c;
  if (b.cat === 'generic' || paris) b.cat = c === 'bkk' || c === 'baba' ? 'condo' : 'office';
  if (paris) { b.pois = []; b.h = Math.max(b.h, 16 + 15 * 7); } // 188차 파리: 오스만 지붕선(7층)을 넘지 않는다 — 탑으로 솟지 않게
  else if (c === 'dubai') b.h = Math.max(b.h, 16 + 15 * 47); // 230차 두바이: 마리나의 마천루들보다 한 뼘 높게 (마흔여덟 층)
  else if (c === 'baba') b.h = Math.max(b.h, 16 + 15 * 9); // 311차 바바오요: 열 층이면 이 도시에서 가장 높다
  else b.h = Math.max(b.h, 16 + 15 * 19);
  b.sign = pick.s.side;
}
/** 시험용: 마지막으로 고른 전망대 후보 (넓은 길 점수) */
export let cityTopDebug: unknown[] = [];
type WideZone = { W?: number; H?: number; blocked?: Uint8Array; door: { i: number; j: number } };
/**
 * 167차: 문 앞 칸(fi, fj)이 '넓은 길'로 큰길까지 이어지는가.
 *   막힌 칸에서 잰 거리 D(체비쇼프) — 2 이상이면 양옆이 한 칸씩 트인 세 칸 넘는 길. 큰길(처음 서는 곳과 이어진 가장 넓은 곳)에서 출발해
 *   '지나온 가장 좁은 곳'이 가장 넓게 되는 길(maximin)로 모든 칸을 잰다. 문 앞은 건물에 붙어 D=1이니, 문 앞 두 칸 둘레에서 가장 좋은 값을 쓴다.
 *   open = 문 앞 둘레 11×11에 걸어 닿는 칸 수 (마당 · 골목 끝이면 적다)
 */
function cityTopWide(z: WideZone): ((fi: number, fj: number) => { ok: boolean; open: number }) | null {
  const W = z.W, H = z.H, B = z.blocked;
  if (!W || !H || !B) return null;
  const N = W * H, D = new Int32Array(N).fill(1 << 20), q: number[] = [];
  for (let k = 0; k < N; k++) if (B[k]) { D[k] = 0; q.push(k); }
  for (let h = 0; h < q.length; h++) { const k = q[h], i = k % W, j = (k - i) / W; for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) { const ii = i + a, jj = j + c; if (ii < 0 || jj < 0 || ii >= W || jj >= H) continue; const kk = jj * W + ii; if (D[kk] > D[k] + 1) { D[kk] = D[k] + 1; q.push(kk); } } }
  // 처음 서는 곳과 이어진 덩어리 · 그 안에서 가장 넓은 칸
  const R = new Uint8Array(N), st = [z.door.j * W + z.door.i];
  if (B[st[0]]) return null;
  R[st[0]] = 1;
  let src = st[0];
  while (st.length) { const k = st.pop()!, i = k % W, j = (k - i) / W; if (D[k] > D[src]) src = k; for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ii = i + a, jj = j + c; if (ii < 0 || jj < 0 || ii >= W || jj >= H) continue; const kk = jj * W + ii; if (B[kk] || R[kk]) continue; R[kk] = 1; st.push(kk); } }
  // maximin: 값이 큰 칸부터 (버킷)
  const best = new Int32Array(N).fill(-1), maxD = Math.min(D[src], 8), buckets: number[][] = Array.from({ length: maxD + 1 }, () => []);
  best[src] = maxD; buckets[maxD].push(src);
  for (let v = maxD; v >= 1; v--) {
    const bk = buckets[v];
    while (bk.length) {
      const k = bk.pop()!; if (best[k] !== v) continue;
      const i = k % W, j = (k - i) / W;
      for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ii = i + a, jj = j + c; if (ii < 0 || jj < 0 || ii >= W || jj >= H) continue; const kk = jj * W + ii; if (B[kk]) continue; const nv = Math.min(v, D[kk], maxD); if (nv > best[kk]) { best[kk] = nv; buckets[nv].push(kk); } }
    }
  }
  return (fi, fj) => {
    if (fi < 0 || fj < 0 || fi >= W || fj >= H || !R[fj * W + fi]) return { ok: false, open: 0 };
    let link = 0, open = 0;
    for (let j = fj - 2; j <= fj + 2; j++) for (let i = fi - 2; i <= fi + 2; i++) if (i >= 0 && j >= 0 && i < W && j < H) link = Math.max(link, best[j * W + i]);
    for (let j = fj - 5; j <= fj + 5; j++) for (let i = fi - 5; i <= fi + 5; i++) if (i >= 0 && j >= 0 && i < W && j < H && R[j * W + i]) open++;
    return { ok: link >= 2 && open >= 45, open };
  };
}
/**
 * 56차 종교시설: 지도 자료에 종교시설이 빠진 구역이 많다 (강남 · 프롬퐁엔 하나도 없었다) — 구역마다 없는 종교의 시설을 하나씩 세운다.
 * 가게가 없는 알맞은 크기의 건물을 문(처음 서는 곳)에서 조금씩 떨어진 곳으로 골라, 지붕(교회 종탑 · 사원 지붕 · 모스크 돔)까지 그 종교 모양이 되게 한다
 * 165차 원칙: 그 도시 지도 자료에 실제로 있는 종교만 세운다 (교회밖에 없는 곳에 절 · 모스크를 지어 넣지 않는다)
 *   방콕 수쿰빗: 불교(이름 없는 큰 사원 터) · 교회 · 시크교 — 모스크는 지도에 없어 뺐다 / 서울: 교회 · 성당 · 불교(총지사) / 홍콩: 성당뿐 — 163차 불교 사원은 뺐다
 */
type Faith4 = 'buddhist' | 'church' | 'mosque';
const WORSHIP: Record<string, [Faith4, string, string, string, string?][]> = {
  'bkk-asok': [['buddhist', '아속 불교 사원', 'วัดอโศก', 'Wat Asok'], ['church', '아속 그리스도 교회', 'คริสตจักรอโศก', 'Asok Christ Church']],
  'bkk-nana': [['buddhist', '나나 불교 사원', 'วัดนานา', 'Wat Nana'], ['church', '나나 그리스도 교회', 'คริสตจักรนานา', 'Nana Christ Church']],
  'bkk-phromphong': [['buddhist', '프롬퐁 불교 사원', 'วัดพร้อมพงษ์', 'Wat Phrom Phong'], ['church', '프롬퐁 그리스도 교회', 'คริสตจักรพร้อมพงษ์', 'Phrom Phong Christ Church']],
  'seoul-gangnam': [['church', '역삼 중앙교회', 'โบสถ์คริสต์ยอกซัม', 'Yeoksam Central Church'], ['church', '강남 성당', 'โบสถ์คาทอลิกคังนัม', 'Gangnam Catholic Church'], ['buddhist', '강남 선원 (불교 사찰)', 'วัดพุทธคังนัม', 'Gangnam Seonwon Buddhist Temple']],
  // 57차: 서울 네 구역
  'seoul-seocho': [['church', '서초 중앙교회', 'โบสถ์คริสต์ซอโช', 'Seocho Central Church'], ['buddhist', '서초 법당 (불교 사찰)', 'วัดพุทธซอโช', 'Seocho Buddhist Temple']],
  'seoul-yeoksam': [['church', '역삼 은혜교회', 'โบสถ์คริสต์ยอกซัมอึนฮเย', 'Yeoksam Grace Church'], ['buddhist', '역삼 선원 (불교 사찰)', 'วัดพุทธยอกซัม', 'Yeoksam Seonwon Buddhist Temple']],
  // 163차 홍콩 코즈웨이베이: 지도 자료엔 구역 안 종교시설이 없다 (성 바오로 병원의 성당은 구역 밖) — 성당 · 불교 사원 (간판은 한자 위 · 영어 아래, 이름은 지어낸 것)
  'hk-causeway': [['church', '코즈웨이베이 성당', 'โบสถ์คาทอลิกคอสเวย์เบย์', 'Causeway Bay Catholic Church', '銅鑼灣天主堂']],
  // 187차 뉴욕 유니언스퀘어: 지도 자료의 교회(성공회 · 장로교 · 가톨릭) · 시나고그 · 퀘이커 예배당은 모두 구역 밖 — 그 가운데 교회 하나 (이름은 지어낸 것)
  'nyc-union': [['church', '유니언스퀘어 교회', 'โบสถ์คริสต์ยูเนียนสแควร์', 'Union Square Church']],
  // 230차 두바이: 지도 자료의 종교시설은 모두 모스크(마리나 다섯 · 팜 하나) — 구역마다 모스크 하나 (간판은 아랍어 · 이름은 지어낸 것)
  'dubai-marina': [['mosque', '마리나 모스크', 'มัสยิดมารีนา', 'Marina Mosque', 'مسجد المارينا']],
  'dubai-jbr': [['mosque', '해변 모스크', 'มัสยิดริมหาด', 'Beachfront Mosque', 'مسجد الشاطئ']],
  'dubai-palm': [['mosque', '팜 모스크', 'มัสยิดปาล์ม', 'Palm Mosque', 'مسجد النخلة']],
  'seoul-renaissance': [['church', '선릉 교회', 'โบสถ์คริสต์ซอลลึง', 'Seolleung Church'], ['buddhist', '선릉 법당 (불교 사찰)', 'วัดพุทธซอลลึง', 'Seolleung Buddhist Temple']],
};
const faith4 = (b: B): Faith4 | 'sikh' => { const p = b.pois?.[0]; const n = `${p?.n ?? ''} ${p?.nen ?? ''}`.toLowerCase(); return /church|chapel|cathedral|คริสต|โบสถ์|christ|catholic/.test(n) ? 'church' : /mosque|masjid|มัสยิด/.test(n) ? 'mosque' : /sikh|gurdwara|gurudwara|ซิกข์|namdhari|sangat/.test(n) ? 'sikh' : 'buddhist'; };
export function designateWorship(z: { id: string; buildings: Building[]; door: { i: number; j: number } }, walk: (i: number, j: number) => boolean) {
  const want = WORSHIP[z.id];
  if (!want) return;
  const bs = z.buildings as B[];
  const isW = (b: B) => b.cat === 'worship' || b.pois?.[0]?.t === 'place_of_worship';
  const have = new Map<string, number>();
  for (const b of bs) if (isW(b)) { const f = faith4(b); have.set(f, (have.get(f) ?? 0) + 1); }
  const o = (z as { origin?: { i: number; j: number } }).origin ?? { i: 0, j: 0 };
  const nightlife = (x: B) => !(z as { city?: string }).city && [[581, 451], [237, 501]].some(([gi, gj]) => Math.hypot(x.i0 - (gi - o.i), x.j0 - (gj - o.j)) < 30); // 소이 카우보이 · 나나 플라자 곁에는 세우지 않는다
  const cands = bs.filter((x) => !isW(x) && !nightlife(x) && !(x.pois ?? []).length && ['generic', 'office', 'shop'].includes(x.cat) && x.w >= 4 && x.d >= 4 && x.w <= 11 && x.d <= 11 && !(x as { landmark?: unknown }).landmark && !(x as { estate?: unknown }).estate)
    .sort((a, c) => Math.hypot(a.i0 - z.door.i, a.j0 - z.door.j) - Math.hypot(c.i0 - z.door.i, c.j0 - z.door.j));
  const used = new Set<B>();
  let k = 0;
  for (const [f, ko, th, en, local] of want) {
    if ((have.get(f) ?? 0) > 0 && !(f === 'church' && ko.includes('성당'))) { have.set(f, (have.get(f) ?? 1) - 1); continue; }
    // 문에서 가까운 순서로 고르되, 이미 고른 곳과 12칸 넘게 떨어진 곳 (한 골목에 몰리지 않게)
    const b = cands.slice(4 + k * 6).find((x) => !used.has(x) && [...used].every((u) => Math.hypot(u.i0 - x.i0, u.j0 - x.j0) > 12));
    if (!b) continue;
    used.add(b); k++;
    b.cat = 'worship';
    b.pois = [{ t: 'place_of_worship', n: local ?? en, nko: ko, nth: th, nen: en } as unknown as Poi];
    if ((z as { city?: string }).city === 'hk') b.h = Math.min(b.h, 16 + 15 * 3); // 홍콩: 고층 빌딩 꼭대기에 종탑이 얹히지 않게 낮은 단독 건물로
    if (!b.sign) { const okL = [0, 1, -1].some((d) => walk(b.i0 + Math.floor(b.w / 2) + d, b.j0 + b.d)); b.sign = okL ? 'left' : 'right'; }
  }
}
/**
 * 56차 소이 카우보이: 거리의 90% 넘게 술집 · 유흥업소, 나머지는 식당. 네온 문(581, 451)에서 이어지는 보행 골목에 닿은 건물을 고쳐 단다.
 * 이름은 지어낸 것 (실제 가게 이름은 쓰지 않는다)
 */
const COWBOY_BARS = ['Neon Lasso', 'Midnight Rodeo', 'Pink Spur', 'Lucky Horseshoe', 'Velvet Saloon', 'Cactus A Go-Go', 'Starlight Corral', 'Moonshine Bar', 'Ruby Boots', 'Wild Mustang', 'Silver Buckle', 'Red Lantern A Go-Go', 'Dusty Rose', 'Golden Stirrup', 'Tumbleweed', 'Firefly Lounge', 'Black Stallion', 'Honky Tonk Angel'];
const COWBOY_FOOD = [['Cowboy Noodle', '카우보이 국수', 'ก๋วยเตี๋ยวคาวบอย'], ['Soi 23 Isan Grill', '소이 23 이산 그릴', 'ย่างอีสานซอย 23']];
export function designateCowboy(z: { id: string; W: number; H: number; buildings: Building[]; origin?: { i: number; j: number } }, isWalk: (i: number, j: number) => boolean) {
  if (z.id !== 'bkk-asok') return;
  const o = z.origin ?? { i: 0, j: 0 }, gi = 581 - o.i, gj = 451 - o.j;
  if (gi < 0 || gj < 0 || gi >= z.W || gj >= z.H) return;
  // 문 앞에서 가장 가까운 보행 칸부터 이어진 골목 (문에서 동쪽으로 55칸 · 위아래 12칸 안)
  let start: [number, number] | null = null;
  for (let r = 0; r < 14 && !start; r++) for (let dj = -r; dj <= r && !start; dj++) for (let di = 4; di <= r + 10 && !start; di++) if (isWalk(gi + di, gj + dj)) start = [gi + di, gj + dj]; // 큰길(아속몬뜨리) 보도는 건너뛰고 골목 안쪽부터
  if (!start) return;
  const seen = new Set<number>(), path: [number, number][] = [], q = [start];
  seen.add(start[1] * z.W + start[0]);
  while (q.length) {
    const [a, b] = q.pop()!;
    path.push([a, b]);
    for (const [da, db] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const na = a + da, nb = b + db, key = nb * z.W + na;
      if (na < gi + 4 || na > gi + 55 || nb < gj - 12 || nb > gj + 12 || seen.has(key) || !isWalk(na, nb)) continue;
      seen.add(key); q.push([na, nb]);
    }
  }
  if (path.length < 10) return;
  const near = (b: Building) => path.some(([a, c]) => a >= b.i0 - 2 && a <= b.i0 + b.w + 1 && c >= b.j0 - 2 && c <= b.j0 + b.d + 1);
  const along = (z.buildings as B[]).filter((b) => b.cat !== 'ujusae' && b.cat !== 'home' && b.cat !== 'estate' && b.cat !== 'worship' && b.cat !== 'bank' && !(b as { lmk?: string }).lmk && b.w * b.d <= 120 && b.w * b.d >= 4 && near(b)) // 118차: 한두 칸짜리 조각은 술집으로 바꾸지 않는다 (입구의 굴뚝 같던 'Neon Lasso')
    .sort((a, c) => a.i0 - c.i0);
  let food = 0;
  along.forEach((b, n) => {
    if (['bar', 'nightclub', 'pub', 'stripclub', 'biergarten'].includes(b.pois?.[0]?.t ?? '')) { b.cat = 'bar'; return; } // 지도에 있는 술집은 제 이름 그대로
    const isFood = (n % 10 === 9) && food < COWBOY_FOOD.length; // 열에 하나쯤만 식당
    if (isFood) { const [en, ko, th] = COWBOY_FOOD[food++]; b.cat = 'restaurant'; b.pois = [{ t: 'restaurant', n: en, nen: en, nko: ko, nth: th } as unknown as Poi]; return; }
    const nm = COWBOY_BARS[n % COWBOY_BARS.length];
    b.cat = 'bar';
    b.pois = [{ t: n % 3 === 0 ? 'nightclub' : 'bar', n: nm, nen: nm, nko: nm, nth: nm } as unknown as Poi];
  });
}
/** 46차: 건물에 든 은행의 이름 (은행이 대표 가게가 아니어도 — 호텔 1층 은행 같은) */
export function bankName(b: Building, l: Lang): string {
  const p = ((b as B).pois ?? []).find((q) => q.t === 'bank');
  return p ? poiName(p, l) : '';
}
/** 120차: 방콕 은행 실내 간판 — 영어 이름 은행의 태국어 이름 (모르는 은행 · 환전소는 업종 이름) */
const TH_BANKS: [RegExp, string][] = [[/krungthai|krung thai/i, 'ธนาคารกรุงไทย'], [/siam comm/i, 'ธนาคารไทยพาณิชย์'], [/government savings|\bgsb\b/i, 'ธนาคารออมสิน'], [/bangkok bank/i, 'ธนาคารกรุงเทพ'], [/kasikorn|k ?bank/i, 'ธนาคารกสิกรไทย'], [/krungsri|ayudhya/i, 'ธนาคารกรุงศรีอยุธยา'], [/\bttb\b|tmb|thanachart/i, 'ธนาคารทหารไทยธนชาต'], [/\buob\b/i, 'ธนาคารยูโอบี'], [/cimb/i, 'ธนาคารซีไอเอ็มบี ไทย'], [/kiatnakin/i, 'ธนาคารเกียรตินาคินภัทร'], [/\btisco\b/i, 'ธนาคารทิสโก้'], [/land and houses|lh bank/i, 'ธนาคารแลนด์ แอนด์ เฮ้าส์'], [/\bgh bank|housing bank/i, 'ธนาคารอาคารสงเคราะห์'], [/\bbaac\b|agricultur/i, 'ธนาคารเพื่อการเกษตรและสหกรณ์การเกษตร'], [/icbc/i, 'ธนาคารไอซีบีซี (ไทย)'], [/hsbc/i, 'ธนาคารเอชเอสบีซี'], [/citi/i, 'ธนาคารซิตี้แบงก์']];
export function thaiBankSign(p: Poi): [string, string | undefined] {
  const n = p.n && !p.b ? p.n : '';
  if (n && thai.test(n)) return [n, p.nen && p.nen !== n ? p.nen : undefined]; // 263차: 지어낸 방콕 은행은 영어 이름을 아랫줄에 (태국 은행 간판처럼)
  const hit = n ? TH_BANKS.find(([re]) => re.test(n)) : undefined;
  if (hit) return [hit[1], n];
  return [p.t === 'bureau_de_change' ? 'รับแลกเงิน' : typeLabel(p.t, 'th'), n || undefined];
}
/** 은행이 들어 있는 건물 (저금·찾기) */
export function hasBank(b: Building) {
  return ((b as B).pois ?? []).some((p) => p.t === 'bank');
}

/** 물건을 살 수 있는 가게 */
export type StoreKind = 'mart' | 'pharmacy' | 'food' | 'cafe';
/** 131차: 이름이 카페인 식당 (지도 자료엔 식당 · 패스트푸드로 적혔지만 간판 · 이름은 카페 — 홍콩 'OO Café' 같은 곳) · 커피 · 디저트 가게 */
const CAFE_NAME = /caf[eé]|coffee|espresso|咖啡|珈琲|카페|커피|คาเฟ่|กาแฟ|bakery|베이커리|patisserie|dessert|디저트/i;
export function cafeNamed(p: Poi | null): boolean {
  if (!p || !['restaurant', 'fast_food'].includes(p.t)) return false;
  if (p.c && /coffee|cake|dessert|bubble_tea|donut|crepe/.test(p.c)) return true;
  return [p.n, p.nen, p.nko, p.nth].some((s) => !!s && CAFE_NAME.test(s));
}
export function storeOf(b: Building): StoreKind | null {
  // 32차: 대표 가게(첫 POI)만 — 미용실 건물 2층 식당 때문에 미용실 문에서 음식을 팔던 문제
  const main = mainPoi(b);
  for (const p of main ? [main] : []) {
    if (['convenience', 'supermarket', 'kiosk', 'variety_store'].includes(p.t)) return 'mart';
    if (['pharmacy', 'chemist'].includes(p.t)) return 'pharmacy';
    if (cafeNamed(p)) return 'cafe'; // 131차: 이름이 카페면 카페 (안도 카페 · 메뉴도 커피와 디저트)
    if (['restaurant', 'fast_food', 'food_court', 'marketplace'].includes(p.t)) return 'food';
    if (['cafe', 'bakery', 'coffee', 'tea', 'ice_cream'].includes(p.t)) return 'cafe';
  }
  return null;
}

/**
 * 47차 → 48차 명소 건물: 터미널 21은 표지판 둘레의 가장 큰 건물.
 * 프롬퐁(사용자: '북쪽 엠쿼티어, 남쪽 엠포리움 — 나나 플라자에서 여기까지가 가장 붐비는 번화가')은
 * 지도 자료가 10칸씩 잘게 쪼갠 덩어리를 실제 건물 하나로 합친다 (전체 지도 칸 기준)
 */
const MALLS: { key: 'emquartier' | 'emqtower' | 'emporium'; i0: number; j0: number; w: number; d: number; poi: { t: string; n: string; nth: string } }[] = [
  { key: 'emqtower', i0: 926, j0: 464, w: 40, d: 20, poi: { t: 'mall', n: 'EmQuartier', nth: 'เอ็มควอเทียร์' } }, // 뒤 동 · 헬릭스
  { key: 'emquartier', i0: 926, j0: 484, w: 20, d: 10, poi: { t: 'mall', n: 'EmQuartier', nth: 'เอ็มควอเทียร์' } }, // 앞 동 · 큰 화면
  { key: 'emporium', i0: 924, j0: 508, w: 30, d: 20, poi: { t: 'department_store', n: 'Emporium', nth: 'เอ็มโพเรียม' } }, // 대로 남쪽 · 엠쿼티어 맞은편
];
export function tagLandmarks(z: { W: number; H: number; buildings: Building[]; blocked?: Uint8Array; tiles?: Uint8Array; origin?: { i: number; j: number }; city?: string }, marks: { key: string; i: number; j: number }[]) {
  if (z.city === 'seoul' || z.city === 'hk') return; // 113차: 방콕 명소 좌표가 홍콩 건물에 붙지 않게
  const o = z.origin ?? { i: 0, j: 0 };
  for (const m of MALLS) {
    const i0 = m.i0 - o.i, j0 = m.j0 - o.j, i1 = i0 + m.w, j1 = j0 + m.d;
    if (i1 <= 0 || j1 <= 0 || i0 >= z.W || j0 >= z.H) continue;
    const parts = z.buildings.filter((b) => { const cx = b.i0 + b.w / 2, cy = b.j0 + b.d / 2; return cx >= i0 && cx < i1 && cy >= j0 && cy < j1 && b.cat !== 'ujusae' && b.cat !== 'home' && b.cat !== 'estate'; });
    if (!parts.length) continue;
    const pois = [m.poi, ...parts.flatMap((b) => ((b as B).pois ?? []).filter((p) => p.n !== m.poi.n && !/EmQuartier|Emporium/i.test(p.n ?? '')))];
    const mall = { i0, j0, w: m.w, d: m.d, h: Math.max(...parts.map((b) => b.h)), cat: 'shop', color: parts[0].color, pois, lmk: m.key } as unknown as Building;
    z.buildings = z.buildings.filter((b) => !parts.includes(b));
    z.buildings.push(mall);
    if (z.blocked) for (let j = Math.max(0, j0); j < Math.min(z.H, j1); j++) for (let i = Math.max(0, i0); i < Math.min(z.W, i1); i++) z.blocked[j * z.W + i] = 1;
  }
  for (const m of marks) {
    if (m.key !== 't21') continue;
    const li = m.i - o.i, lj = m.j - o.j;
    let best: Building | null = null, area = 0;
    for (const b of z.buildings) {
      const cx = b.i0 + b.w / 2, cy = b.j0 + b.d / 2;
      if (Math.hypot(cx - li, cy - lj) > 14 || b.cat === 'home' || b.cat === 'estate' || b.cat === 'ujusae') continue;
      if (b.w * b.d > area) { area = b.w * b.d; best = b; }
    }
    if (best && area >= 16 && !(best as Building & { lmk?: string }).lmk) (best as Building & { lmk?: string }).lmk = m.key;
  }
}
