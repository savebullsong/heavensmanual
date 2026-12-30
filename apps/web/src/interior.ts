// 건물 안: 들어갈 때만 업종에 맞는 작은 방을 만든다 (내려받는 그림 없음 · 한 번에 한 방만 메모리에)
// 방 = 작은 존. 뒤쪽 두 벽(i=0 줄, j=0 줄)은 막히고, 앞쪽 두 가장자리는 잘라 보인다(컷어웨이).
// 앞 가장자리 가운데의 매트를 밟으면 거리로 나간다.
import { TYPES, finalize, lodgeGuess, type Zone, type Building, type Furn, type InteriorInfo } from './zone.ts';
import { kindOf, mainPoi, hasBank, storeOf, canWork, cuisineOf, cafeNamed } from './names.ts';
import { faithOf } from './street.ts';
import { TW, TH } from './gfx.ts';
import { BESK_LOOK, YELLOW_WING_LOOK } from './sprites.ts';
import { drawShore, drawShoreFurn, BULDA_LOOK, SHORE_THINGS } from './border.ts';
import { menuFor, itemByKey } from './items.ts';
import { furnishShowroom, furnishPlaced, getPlace, getLayout, SHOP_W, SHOP_H, type HomeLayout } from './home.ts';
import { lang } from './i18n.ts';
import { captureText, textLayer, hiresWith, TEXT_K, type TextLayer } from './textlayer.ts';
import { drawFurn120, EXTRA120, drawStyleWalls, NOWIN120 } from './furn120.ts'; // 120차 업종별 가구 · 벽
import { drawFurn200, EXTRA200 } from './furn200.ts'; // 200차 욕조 · 진열장 · CENTRAUM
import { rentalOf, staffLook, centraumLook } from './rental.ts';
import { drawFurn164, EXTRA164, drawTempleWalls164 } from './temple164.ts'; // 164차 홍콩 중국식 사원 · 서울 한국식 법당
import { isHole, drawHole, drawRail } from './stair335.ts'; // 335차 내려가는 계단
import { drawFurn277, EXTRA277, drawGhostWalls } from './ghostbldg.ts'; // 277차 명월빌딩
import { drawFurn287, EXTRA287, drawMiWalls } from './mafinst.ts'; // 287차 장부회 인스턴스 (경쟁 사무실 · 도박장 · 사채)
import { drawFurn288, EXTRA288, drawPitWalls } from './pit288.ts'; // 288차 방콕 얼음 밑 링 (지하 격투장)
import { drawFurn292, EXTRA292, drawYachtWalls } from './yacht292.ts'; // 292차 두바이 사라브 호
import { drawTempleWalls } from './templewall308.ts';
import { drawFurn308, EXTRA308 } from './salon308.ts'; // 308차 유내 미용실
import { drawFurn318, EXTRA318, drawMosqueWalls, mqTile, mqInlay, MQ } from './mosqueroom318.ts'; // 318차 두바이 모스크 안
import { drawFurn294, EXTRA294, drawWalledWalls } from './walled294.ts'; // 294차 홍콩 흑월채
import { ciKind, ciDrawFurn, CI_FLOORS, CI_EXTRA } from './cityinsts.ts'; // 295차~ 도시 인스턴스 (파리 납골당 …)
export { BESK_LOOK };

const TI = Object.fromEntries(TYPES.map((t, k) => [t, k])) as Record<(typeof TYPES)[number], number>;
const heavenRoom = (info: InteriorInfo) => !!info.heaven;

/** 들어갈 수 있는 건물: 가게·시설이 있고 문(간판 면)이 있는 곳 */
/** 45차: 관리자는 아파트·콘도 안에도 들어가 본다 (main이 관리자 로그인 때 켠다) */
let adminVisit = false;
export function setAdminVisit(v: boolean) { adminVisit = v; }
/** 84차: 지금 천국에서 들어가는 방인가 (천국 거리의 가게 · 은행은 흰 대리석으로) */
let heavenVisit = false;
export function setHeavenVisit(v: boolean) { heavenVisit = v; }
/** 54차: 콘도 · 아파트를 산 사람(내 집이 있는 사람)도 둘레의 콘도 · 아파트에 입주민 카드로 들어간다 */
let ownerVisit = false;
export function setOwnerVisit(v: boolean) { ownerVisit = v; }
/** 164차 파리에서 들어갈 수 있는 가게 (안쪽이 방콕 같지 않은 곳만) */
const PARIS_IN188 = new Set(['furniture', 'hardware', 'dojo', 'post_office', 'bank', 'lawyer', 'place_of_worship', 'martial_arts', 'fitness_centre', 'fitness_center', 'sports_centre', 'gym']); // 189차 우체국 · 은행 · 법률사무소 · 교회 · 260차 단련장(헬스장 · 복싱 · 사바트) — 택시 목록엔 뜨는데 들어가지 못하던 것
const PARIS_IN = new Set(['restaurant', 'cafe', 'bakery', 'pharmacy', 'clothes', 'shoes', 'bag', 'jewelry', 'optician', 'perfumery', 'cosmetics', 'beauty', 'books', 'theatre', 'hostel', 'hotel']); // 172차 호스텔 · 198차 호텔
/** 277차: 찾아낸 인스턴스 건물 (명월빌딩 …) — 찾기 전엔 문이 없는 빈 건물이다 */
let instOpen = new Set<string>();
export function setInstOpen(ids: string[]) { instOpen = new Set(ids); }
export function canEnter(b: Building) {
  { const ii = (b as { inst?: string }).inst; if (ii) return instOpen.has(ii); }
  if (b.mafia) return true; // 219차: 파리처럼 간판을 뗀 가게(b.fr)도 철문으로 들어간다 — 파리 갈래보다 먼저
  if (b.rent || b.centraum) return true; // 200차 임대 매물 · CENTRAUM
  if (b.fr) return PARIS_IN.has(mainPoi(b)?.t ?? '') || b.cat === 'estate' || !!(b as { citytop?: string }).citytop || PARIS_IN188.has(mainPoi(b)?.t ?? ''); // 188차 파리 집 · 지붕 밑 방 · 옥상 · 가구점 · 철물점 · 사바트 클럽 // 160차 파리: 방콕식 가게 안이 열리지 않게 막았던 것 → 164차 유로 가게 (식당 · 카페 · 빵집 · 약국 · 옷 · 구두 · 보석 · 안경 · 향수 · 화장품 · 책방 · 극장) — 몰 · 학교는 아직
  const p = mainPoi(b);
  if ((b as { citytop?: string }).citytop) return true; // 158차 전망대
  if (b.cat === 'condo' && (adminVisit || ownerVisit)) return true;
  if (b.cat === 'home' || b.cat === 'estate') return true; // 24차 내 집 · 35차 사는 집
  if (b.cat === 'palace') return true; // 46차 천국 본청
  if (b.cat === 'dtemple') return true; // 69차 12층 지옥 군주의 신전
  if (b.hk === 'ration' || b.hk === 'naveladder' || b.hk === 'well14' || b.hk === 'watertax') return true; // 212차 15층 물세 출장소도 // 147차 14층 배급 창 (반쪽빵을 돌려준다)
  if (b.cat === 'billboard') return true; // 83차 광고판 빌딩 1층 광고 창구
  if (b.mafia) return true; // 100차 간판 없는 범죄조직 사무실
  if (b.cat === 'shipctr' || b.cat === 'hbath' || b.cat === 'hwc' || b.cat === 'skyfort') return true; // 90차 · 228차 천궁대
  if (isMall(b)) return true; // 52차 실내 몰
  if (!p || b.cat === 'ujusae') return false;
  // 간판이 없어도 들어갈 수 있는 곳: 종교시설·병원·은행
  // 32차: 물건을 파는 곳·은행은 반드시 안으로 들어가서 산다 (문 앞에서 사던 버그)
  // 198차: 숙소(호텔 · 모텔 · 게스트하우스 · 호스텔)는 간판이 없어도 로비에 들어간다 — 택시가 숙소로 데려다주고 피로를 풀 곳이 도시마다 있어야 한다
  return !!b.sign || ['place_of_worship', 'hospital', 'clinic', 'bank', 'fitness_centre', 'fitness_center', 'sports_centre', 'gym', 'dojo', 'martial_arts', 'hotel', 'motel', 'guest_house', 'hostel', 'apartment_hotel'].includes(p.t) || !!storeOf(b) || hasBank(b); // 45차: 헬스장 · 도장은 간판이 없어도 들어간다
}

/** 343차: 업종만 적힌 가게(이름 없는 옷가게 · 영화관 · 전자 가게 …)인데 간판이 없어, 누르면 '옷가게'라고 뜨면서 문은 없던 것 — 걸어 닿는 앞면에 간판과 문을 단다.
 *  (서울에는 들어갈 수 있는 옷가게가 하나도 없었다.) 집 · 사무실 · 모스크를 고르는 다른 일이 모두 끝난 뒤에 부른다 */
const DOOR_KINDS = new Set(['clothes', 'shoes', 'bag', 'tailor', 'cinema', 'electronics', 'mobile_phone', 'computer', 'massage', 'pub', 'bar', 'nightclub', 'furniture', 'sports', 'gift', 'optician', 'laundry', 'hairdresser', 'shop']);
export function openDoors(z: { city?: string; buildings: Building[] }, walk: (i: number, j: number) => boolean): number {
  if (z.city === 'paris') return 0; let n = 0;
  for (const b of z.buildings) {
    if (b.sign || b.noDoor || b.foot || canEnter(b)) continue;
    const p = mainPoi(b) as { t: string; n?: string } | null; if (!p || p.n || !DOOR_KINDS.has(p.t)) continue;
    const okL = [0, 1, -1].some((d) => walk(b.i0 + Math.floor(b.w / 2) + d, b.j0 + b.d)), okR = [0, 1, -1].some((d) => walk(b.i0 + b.w, b.j0 + Math.floor(b.d / 2) + d));
    if (okL || okR) { b.sign = okL ? 'left' : 'right'; n++; }
  }
  return n;
}
/** 343차: 이름은 있어도 들어갈 수 없고 할 일도 없는 곳 — 누를 때 이름을 띄우지 않는다 (문이 없는 여느 건물) */
export const closedPlace = (b: Building) => b.cat !== 'ujusae' && !b.mafia && !(b as { lmk?: string }).lmk && !(b as { citytop?: string }).citytop && !canEnter(b) && !storeOf(b) && !canWork(b) && !hasBank(b);
/** 17차: 우주새와 다른 무기를 파는 거리 상인 — 철물점·수리점(공구) · 백화점·쇼핑몰(주방칼·운동용품) */
export function streetSeller(b: Building): 'tools' | 'dept' | 'antique' | 'clothes' | 'jewel' | undefined {
  const k = kindOf(b);
  if (['clothes', 'fashion', 'boutique', 'fashion_accessories', 'tailor', 'fabric'].includes(k)) return 'clothes'; // 56차 옷 가게
  // 26차: 이름 없는 가게(잡화점)도 공구·농기구를 판다 · 기념품·골동품·보석 가게는 진열장의 칼
  if (['hardware', 'car_repair', 'motorcycle_repair', 'bicycle', 'second_hand', 'doityourself', 'general', 'houseware', 'garden_centre'].includes(k)) return 'tools';
  if (k === 'shop' && !mainPoi(b)?.n) return 'tools'; // 간판 없는 가게 = 동네 잡화점 (이름 있는 가게는 제 업종대로)
  if (k === 'jewelry') return 'jewel'; // 172차 보석 가게는 현실 장신구 (칼은 기념품 · 골동품 · 전당포 · 시계점에)
  if (['gift', 'antiques', 'art', 'pawnbroker', 'watches'].includes(k)) return 'antique';
  if (['department_store', 'mall'].includes(k)) return 'dept';
  return undefined;
}

/** 52차 엠쿼티어 · 엠포리움 실내 몰: 층마다 가게 셋 (가게 이름은 지어낸 것 — 실제 상표는 쓰지 않는다) */
export const MALL_FLOORS: { label: [string, string, string]; shops: { store: 'mart' | 'pharmacy' | 'food' | 'cafe' | 'tools' | 'dept' | 'antique' | 'clothes'; cuisine?: string; name: [string, string, string]; col: string }[] }[] = [
  { label: ['지하 푸드홀', 'ฟู้ดฮอลล์ชั้นใต้ดิน', 'Basement food hall'], shops: [
    { store: 'food', cuisine: 'thai', name: ['쏘이 팟타이 키친', 'ซอยผัดไทยคิทเช่น', 'Soi Pad Thai Kitchen'], col: '#d8642a' },
    { store: 'cafe', name: ['프롬퐁 커피 바', 'พร้อมพงษ์คอฟฟี่บาร์', 'Phrom Phong Coffee Bar'], col: '#5a3a2a' },
    { store: 'mart', name: ['고메 마켓', 'กูร์เมต์มาร์เก็ต', 'Gourmet Market'], col: '#2a7a4a' } ] },
  { label: ['1층 명품관', 'ชั้น 1 แบรนด์หรู', '1F Luxury'], shops: [
    { store: 'antique', name: ['황금 시계방', 'ร้านนาฬิกาทองคำ', 'Golden Watch House'], col: '#b8922e' },
    { store: 'clothes', name: ['실크 부티크', 'ซิลค์บูติก', 'Silk Boutique'], col: '#7a2a4a' }, // 56차 옷 가게
    { store: 'pharmacy', name: ['향수 라운지', 'เลานจ์น้ำหอม', 'Perfume Lounge'], col: '#c88aa8' } ] },
  { label: ['2층 리빙 · 스포츠', 'ชั้น 2 ของใช้ · กีฬา', '2F Living & Sports'], shops: [
    { store: 'tools', name: ['홈 앤 툴', 'โฮมแอนด์ทูล', 'Home & Tool'], col: '#3a5a7a' },
    { store: 'dept', name: ['스포츠 하우스', 'สปอร์ตเฮาส์', 'Sports House'], col: '#2a6a8a' },
    { store: 'pharmacy', name: ['헬스 드러그', 'เฮลท์ดรัก', 'Health Drug'], col: '#3a8a5a' } ] },
];
let mallFloor = 0;
export function setMallFloor(n: number) { mallFloor = Math.max(0, Math.min(MALL_FLOORS.length - 1, n)); }
export function getMallFloor() { return mallFloor; } // 179차: 함께 쓰는 방 키 (몰은 층마다)
export const isMall = (b: Building) => ['emquartier', 'emqtower', 'emporium'].includes((b as { lmk?: string }).lmk ?? '');
/**
 * 53차 천국의 지붕 빌딩 1층 (34×72)
 * - 민원실: j ≥ lobby (창구 · 번호표 · 의자 · 순찰하는 센터장), 뒤는 금빛 띠의 대리석 벽(주민센터 명판 · 번호 전광판 · 시계)
 * - 복도: i 1..5, 왼쪽은 건물의 뒤 벽 — 문 열 개(문 옆 작은 명판, 누르면 그 국의 방으로), 오른쪽은 하늘이 보이는 유리 난간
 * - 승강기 홀: j 1..8, i 1..hallW — 뒤 벽에 박힌 금빛 승강기 둘 (칼 든 천사 둘)
 */
export const HPAL = {
  lobby: 59, hallW: 16,
  doors: [{ j: 55, dept: 5 }, { j: 50, dept: 6 }, { j: 45, dept: 4 }, { j: 40, dept: 0 }, { j: 35, dept: 2 }, { j: 30, dept: 3 }, { j: 25, dept: 9 }, { j: 20, dept: 10 }, { j: 15, dept: 1 }, { j: 11, dept: 8 }],
  teller: { i: 9, j: 61, w: 11 }, counterJ: 62, ticket: { i: 19, j: 68 } /* 344차: 의자 뒤 구석 → 들어서면 바로 오른쪽 */, chief: [2, 62, 31, 69] as [number, number, number, number],
  board: { i: 14.5, j: 58 },
};
/** 53차 국 방 크기 (국 번호 → 가로 · 세로) */
export const DEPT_SIZE: Record<number, [number, number]> = { 5: [12, 10], 6: [16, 13], 8: [13, 10] };

export function roomKind(b: Building): string {
  if (b.rent) return 'rental'; // 200차 임대 매물 (빈 상가 · 계약한 가게)
  if (b.centraum) return 'centraum'; // 200차 분양 사무소
  if ((b as { citytop?: string }).citytop) return 'citytop'; // 158차 도시마다 하나의 전망대 (옥상)
  if (isMall(b)) return 'mall'; // 52차 엠쿼티어 · 엠포리움 실내 몰
  if (b.cat === 'loan') return 'loan'; // 지옥 3층 베스크 대부소
  if ((b as { suite?: boolean }).suite) return 'suite'; // 257차 특급호텔 객실 (선업 투숙권 — 프런트를 지나 곧장)
  if ((b as { sales?: boolean }).sales) return 'sales'; // 125차 아직 내 집이 아닌 단지: 1층 분양 사무소
  if (b.cat === 'estate') return 'myhome'; // 35차 내가 산 집
  if (b.cat === 'condo' && !mainPoi(b)) return 'condo'; // 45차 아파트·콘도 한 집 (관리자만 들어가 본다)
  if (b.yunae) return 'ysalon'; // 40차 유내 미용실 (회상 속 그 미용실 그대로, 사람만 다르다)
  if (b.cat === 'sanct') { const att = (b as { att?: string }).att; return att === 'temple' ? 'htemple' : att === 'mosque' ? 'hmosque' : 'hchurch'; } // 46차 천국 성소
  if (b.cat === 'cottage') return 'cloudisle'; // 46차 구름 위의 오두막 (옆집 쌍둥이)
  if (b.cat === 'post') return 'post'; // 52차 우체국 (기원 편지의 답장)
  if (b.cat === 'palace') return 'hpalace'; // 46차 천국 본청 안 (생명책 · 저울 · 접수 천사)
  if (b.cat === 'hdept' || b.cat === 'hprison') return b.cat; // 53차 지붕 빌딩의 국 방 · 지하 감옥
  if (b.cat === 'thome') return 'thome'; // 200차 쌍둥이네 오두막
  if (b.cat === 'hhome') return 'hhome'; // 47차 구름 위 내 오두막 안 (천국 가구 · 침대에서 자기)
  if (b.cat === 'airport') return 'airport'; // 47차 공항 (표 사기 · 출입국 심사대)
  if (b.cat === 'dtemple') return 'dtemple'; // 69차
  if (b.cat === 'billboard') return 'adhall'; // 83차 광고 창구
  if (b.mafia) return 'mafia'; // 100차 간판 없는 사무실
  if (b.cat === 'shipctr') return 'spacectr'; // 90차 천국 우주센터: 천사들이 일하는 관제실 (환생 로비는 지붕 빌딩 승강기로)
  if (b.cat === 'hbath') return 'hbath'; // 90차 천국 대중목욕탕
  if (b.cat === 'skyfort') return 'skyfort'; // 228차 천궁대 (궁수 천사들의 병영 · 양궁장)
  if (b.cat === 'hwc') return 'hwcbig'; // 90차 천국 큰 공중화장실
  if (b.hk === 'watertax') return 'htax'; // 212차 15층 재정국 물세 출장소 — 들어가면 안의 서기가 답한다 (예전엔 문 앞에서 건물이 답했다)
  if (b.hk === 'ration') return 'hration'; // 212차 14층 배급 창 — 안쪽 쇠창살 창구의 배급관이 답한다
  if (b.cat === 'hbank' || b.cat === 'atone' || b.cat === 'rebirth' || b.cat === 'terrace' || b.cat === 'home' || b.cat === 'goatroom') return b.cat; // 31차 goatroom = 지옥 142층 염소대왕의 방 // 지옥 은행 · 속죄의 회당 · 지옥 로비 · 천국 환생의 테라스
  const k = kindOf(b);
  if (k === 'place_of_worship' || b.cat === 'worship') {
    const f = faithOf(b);
    return f === 'church' ? 'church' : f === 'mosque' ? 'mosque' : f === 'sikh' ? 'gurdwara' : 'temple';
  }
  if (k === 'cinema' || k === 'theatre') return 'cinema'; // 89차 영화관 (예전엔 옷 가게 실내로 열렸다)
  if (k === 'bank' || k === 'bureau_de_change') return 'bank';
  if (k === 'pguard') return 'pguard'; // 248차 경호 회사 테메나크
  if (k === 'lawyer' || k === 'notary') return 'law'; // 125차 법률사무소 (도시마다 하나)
  if (['clinic', 'hospital', 'dentist', 'veterinary'].includes(k) || b.cat === 'clinic') return 'clinic';
  if (b.train === 'boxing') return 'boxing'; // 259차 복싱클럽 (헬스장 방이 아닌 링이 있는 방)
  if (['dojo', 'martial_arts'].includes(k)) return 'dojo'; // 45차 도장 (방콕 무에타이 체육관 · 서울 태권도장)
  if (['fitness_centre', 'fitness_center', 'sports_centre', 'gym'].includes(k)) return 'gym'; // 19차 헬스장
  if (['department_store', 'mall'].includes(k)) return 'dept'; // 22차 백화점·쇼핑몰: 넓은 매장
  // 대표 가게(첫 POI)의 업종이 먼저 (한 건물에 식당·미용실이 같이 있으면 대표 가게의 방)
  if (['convenience', 'supermarket', 'kiosk', 'variety_store'].includes(k)) return 'mart';
  if (['pharmacy', 'chemist'].includes(k)) return 'pharmacy';
  if (cafeNamed(mainPoi(b))) return 'cafe'; // 131차: 이름이 카페인 식당은 카페 실내 (식당 주방 · 배기 후드 대신 케이크 진열장 · 커피 머신)
  if (['restaurant', 'fast_food', 'food_court', 'marketplace'].includes(k)) return 'food';
  if (['cafe', 'bakery', 'coffee', 'tea', 'ice_cream'].includes(k)) return 'cafe';
  if (['bar', 'pub', 'nightclub'].includes(k) || b.cat === 'bar') return 'bar';
  if (['hairdresser', 'beauty', 'tattoo', 'cosmetics'].includes(k)) return 'salon';
  if (k === 'massage') return 'massage';
  if (k === 'laundry' || b.cat === 'laundry') return 'laundry';
  if (k === 'hostel') return 'hostel'; // 172차 호스텔: 2층 침대가 놓인 다인실 (안내 데스크 · 사물함)
  if (['hotel', 'guest_house', 'apartment_hotel'].includes(k) || b.cat === 'hotel') return 'lobby';
  if (k === 'furniture') return 'furnshop'; // 35차 가구점
  if (k === 'hardware' || k === 'doityourself') return 'hardware'; // 38차 철물점 (수리)
  if (k === 'amusement_arcade') return 'arcade'; // 35차 천국 오락실
  if (k === 'books') return 'books'; // 90차 서점
  if (hasBank(b)) return 'bank';
  return 'shop';
}

/** 쉬는 곳: 종교시설·은행·병원·약국 (싸움 불가 · 빠른 회복) */
export const REST_ROOMS = new Set(['mafia', 'suite', 'condo', 'hhome', 'thome', 'hpalace', 'hdept', 'hprison', 'hchurch', 'htemple', 'hmosque', 'cloudisle', 'home', 'myhome', 'temple', 'church', 'mosque', 'gurdwara', 'bank', 'clinic', 'pharmacy', 'hbank', 'atone', 'rebirth', 'terrace', 'goatroom']);

/** 84차: 천국 거리의 가게 · 은행 · 병원 실내는 흰 대리석 · 상아빛 벽 · 금빛 띠 (오락실 · 바는 제 색) */
const HEAVEN_RETONE = new Set(['bank', 'mart', 'food', 'cafe', 'pharmacy', 'salon', 'shop', 'massage', 'gym', 'dept', 'hardware', 'furnshop', 'lobby', 'laundry', 'clinic', 'books']); // 90차: 천국 서점도
const SIZE: Record<string, [number, number]> = {
  hchurch: [19, 16], htemple: [19, 16], hmosque: [19, 16], cloudisle: [20, 15], // 46차
  post: [12, 9], // 52차 우체국
  cinema: [18, 22], // 89차 영화관 · 250차 다시 · 251차: 앞쪽 밝은 로비(매표 · 매점) → 복도 → 뒤쪽 어두운 상영관
  mall: [24, 16], // 52차 실내 몰 (층마다)
  hpalace: [34, 72], // 53차: 민원실(앞) · 왼쪽 벽을 따라 끝없이 긴 복도(문 열 · 벽의 작은 명판) · 복도 끝 승강기 홀 (국은 문을 열고 들어가는 방)
  hdept: [14, 11], hprison: [16, 11], // 52차 아주 넓게 (민원실 → 긴 복도 · 좌우 번갈아 방 여덟 → 승강기 홀) · 51차 천국의 지붕 빌딩 1층 (주민센터 · 긴 복도 · 하늘 승강기 · 국 다섯 · 화장실 · 구내식당)
   hhome: [20, 13], thome: [14, 11], rental: [SHOP_W, SHOP_H], centraum: [16, 12], airport: [24, 16], // 87차 공항 넓게 · 200차 쌍둥이네
  temple: [13, 11], church: [13, 11], mosque: [MQ.W, MQ.H], // 318차 큰 예배실 · 여성 기도실 · 현관
  gurdwara: [12, 11], bank: [14, 11], clinic: [12, 10], pharmacy: [9, 8],
  mart: [11, 9], food: [12, 10], cafe: [10, 9], bar: [10, 9], salon: [9, 8], ysalon: [10, 9], massage: [10, 9], laundry: [9, 8], lobby: [11, 9], shop: [9, 8], loan: [14, 10],
  hostel: [12, 11], // 172차 호스텔 다인실
  suite: [20, 13], // 257차 특급호텔 객실 (내 집과 같은 뼈대 — 욕실 · 침실 · 테라스)
  adhall: [12, 10], // 83차 광고 창구
  law: [13, 11], // 125차 법률사무소
  pguard: [14, 11], // 248차 경호 회사 테메나크
  sales: [15, 12], // 125차 분양 사무소
  mafia: [13, 10], // 100차 간판 없는 범죄조직 사무실
  skyfort: [24, 16], // 228차 천궁대
  spacectr: [18, 13], books: [12, 10], hbath: [20, 15], hwcbig: [14, 10], // 90차 우주센터 관제실 · 서점 · 대중목욕탕 · 큰 화장실
  dtemple: [19, 27], // 69차 지옥 군주의 신전 (긴 회랑) · 308차 넓힘
  citytop: [16, 13], // 158차 옥상 전망대
  htax: [15, 11], hration: [13, 10], // 212차
  hbank: [16, 12], atone: [19, 16], myhome: [20, 13], furnshop: [12, 10], hardware: [12, 10], arcade: [13, 10], rebirth: [31, 21], /* 123차: 앞쪽에 반납 창구 들머리 네 줄 */ terrace: [23, 16], home: [11, 9], gym: [13, 11], boxing: [14, 11], dojo: [13, 11], condo: [20, 13], dept: [26, 20], goatroom: [17, 17],
};
const LOOKS: Record<string, { floor: string; wall: string; trim: string }> = {
  dtemple: { floor: 'obsidian', wall: '#221a20', trim: '#8a1a14' }, // 69차 흑요석 바닥
  adhall: { floor: 'marble', wall: '#262a32', trim: '#d8b24a' }, // 83차 광고 창구 (짙은 벽 · 금빛 띠)
  sales: { floor: 'marble', wall: '#f4f1ea', trim: '#b8902e' }, // 125차 분양 사무소 (흰 대리석 · 상아 벽 · 금빛 띠)
  centraum: { floor: 'marble', wall: '#eef0f4', trim: '#1c2440' }, // 200차 CENTRAUM (흰 대리석 · 서늘한 흰 벽 · 남색 띠)
  rental: { floor: 'pale', wall: '#efebe3', trim: '#8a8478' }, // 200차 임대 상가 (밝은 바닥 · 흰 벽 · 회색 띠 — 주인이 가구로 채운다)
  thome: { floor: 'wood', wall: '#fbf3e4', trim: '#e0a868' }, // 200차 쌍둥이네 오두막 (원목 · 크림 벽 · 살굿빛 띠)
  pguard: { floor: 'grey', wall: '#262c38', trim: '#c9ced8' }, // 248차 테메나크 (짙은 남회색 벽 · 은빛 띠 · 회색 바닥)
  law: { floor: 'wood', wall: '#ebe3d2', trim: '#5a1e24' }, // 125차 법률사무소 (상아 벽 · 짙은 포도주빛 띠 · 원목 바닥)
  mafia: { floor: 'dark', wall: '#2c2420', trim: '#8a6a2a' }, // 100차 간판 없는 사무실 (짙은 나무 벽 · 놋쇠 띠)
  cinema: { floor: 'dark', wall: '#2a1a1e', trim: '#b8902e' }, // 89차 영화관 (짙은 자줏빛 벽 · 금빛 띠)
  spacectr: { floor: 'pale', wall: '#eef1f6', trim: '#3a6ab0' }, books: { floor: 'wood', wall: '#efe4d0', trim: '#7a4a24' }, // 90차
  hostel: { floor: 'wood', wall: '#ece2cf', trim: '#2f6a6a' }, // 172차 호스텔 (크림 벽 · 청록 띠 · 나무 바닥)
  suite: { floor: 'marble', wall: '#efe6d6', trim: '#b8913e' }, // 257차 특급호텔 객실 (흰 대리석 · 따뜻한 상아 벽 · 금빛 띠)
  skyfort: { floor: 'marble', wall: '#f4f0e6', trim: '#2f4f8f' }, // 228차 천궁대 (상아 대리석 · 남청 띠)
  hbath: { floor: 'pale', wall: '#f4ecdc', trim: '#c9a23e' }, hwcbig: { floor: 'marble', wall: '#f6f6f2', trim: '#c9a23e' }, // 90차 목욕탕 (나무 벽 · 흰 타일) · 화장실 (대리석)
  hchurch: { floor: 'marble', wall: '#f6f2ea', trim: '#c9a23e' }, htemple: { floor: 'temple', wall: '#faf2e2', trim: '#c9a23e' }, hmosque: { floor: 'prayer', wall: '#f8f6f0', trim: '#2a8a80' }, // 46차 천국 성소
  cloudisle: { floor: 'cloud', wall: '#f6f2ea', trim: '#c9a23e' }, // 46차 구름 위 오두막
  hpalace: { floor: 'marble', wall: '#fbf8f0', trim: '#c9a23e' }, // 46차 천국 본청
  hdept: { floor: 'marble', wall: '#fbf8f0', trim: '#c9a23e' }, // 53차 국 방
  hprison: { floor: 'pale', wall: '#d6d3cc', trim: '#7e7a72' }, // 53차 지붕 빌딩 지하 감옥 (차가운 흰 돌 · 은빛 창살)
  post: { floor: 'pale', wall: '#efeae0', trim: '#c8402e' },
  mall: { floor: 'marble', wall: '#ece8e2', trim: '#8a7a5a' }, // 52차 실내 몰 // 52차 우체국 (천국은 아래에서 대리석 · 금)
  hhome: { floor: 'wood', wall: '#f8f2e6', trim: '#c9a23e' }, // 47차 구름 위 내 오두막
  airport: { floor: 'marble', wall: '#eef0f2', trim: '#3a6a9a' }, // 47차 공항 출국장
  temple: { floor: 'temple', wall: '#e9dcc0', trim: '#a8322a' }, church: { floor: 'stone', wall: '#e8e2d4', trim: '#6b4a30' },
  mosque: { floor: 'prayer', wall: '#efe8d8', trim: '#2a6a5a' }, gurdwara: { floor: 'prayer', wall: '#f2ecdc', trim: '#c9822a' },
  bank: { floor: 'marble', wall: '#dfe2e4', trim: '#2a4a6a' }, clinic: { floor: 'pale', wall: '#e8eeec', trim: '#3a8a7a' },
  pharmacy: { floor: 'pale', wall: '#edf2ee', trim: '#2a8a4a' }, mart: { floor: 'grey', wall: '#e4e4e0', trim: '#2a6aa8' },
  food: { floor: 'terracotta', wall: '#e8d8b8', trim: '#8a3a2a' }, cafe: { floor: 'wood', wall: '#d8c8b0', trim: '#4a3022' },
  bar: { floor: 'dark', wall: '#3a2e2a', trim: '#7a2a5a' }, salon: { floor: 'checker', wall: '#f0e8ea', trim: '#c96a8a' },
  massage: { floor: 'wood', wall: '#e2d6c0', trim: '#6a4a2a' }, laundry: { floor: 'pale', wall: '#dce6ee', trim: '#3a6a9a' },
  lobby: { floor: 'marble', wall: '#e6ddd0', trim: '#8a6a3a' }, shop: { floor: 'wood', wall: '#e6e0d4', trim: '#5a5a5a' },
  loan: { floor: 'dark', wall: '#3a2420', trim: '#8a6a2a' },
  htax: { floor: 'stone', wall: '#2a2826', trim: '#4a8a9a' }, hration: { floor: 'dark', wall: '#2c221a', trim: '#c07a2e' }, // 212차 15층 물세 출장소: 마른 돌 · 물빛 띠 · 14층 배급 창: 그을린 벽 · 화덕빛 띠
  hbank: { floor: 'obsidian', wall: '#2c2422', trim: '#b08a3a' }, atone: { floor: 'labtile', wall: '#5a5c60', trim: '#6a2a22' }, // 84차 지옥 은행: 흑요석 바닥 · 그을린 벽 · 금빛 띠
  rebirth: { floor: 'marble', wall: '#dfe3e6', trim: '#56687a' },
  terrace: { floor: 'cloud', wall: '#f6f2ea', trim: '#c9a23e' },
  home: { floor: 'jangpan', wall: '#e6dcc6', trim: '#7a5a3e' },
  condo: { floor: 'wood', wall: '#eae6de', trim: '#5a6a7a' }, // 45차 아파트·콘도
  dojo: { floor: 'rubber', wall: '#e8e0d0', trim: '#b8302a' }, // 45차 도장
  myhome: { floor: 'wood', wall: '#ece4d6', trim: '#7a6450' }, // 35차 방콕 콘도 (서울 아파트는 아래에서 대리석)
  furnshop: { floor: 'wood', wall: '#e6ddd0', trim: '#5a4636' },
  hardware: { floor: 'grey', wall: '#dcd6c8', trim: '#d8641e' }, // 38차 철물점: 시멘트 바닥 · 주황 띠
  arcade: { floor: 'dark', wall: '#241e3a', trim: '#c83ac8' }, // 24차 내 집: 누런 장판 · 바랜 벽지
  gym: { floor: 'rubber', wall: '#d6d8da', trim: '#c83a2a' },
  boxing: { floor: 'rubber', wall: '#c9ccd2', trim: '#2a4a8a' }, // 259차 복싱클럽: 잿빛 벽 · 남색 띠
  dept: { floor: 'marble', wall: '#ece6dc', trim: '#b08a4a' },
  citytop: { floor: 'grey', wall: '#9a968e', trim: '#5a5a5a' }, // 158차 (그림은 drawRooftop이 따로)
  goatroom: { floor: 'obsidian', wall: '#2c1214', trim: '#a8822e' }, // 31차: 검붉은 벽 · 금빛 띠 · 흑요석 바닥
};

/** 120차: 같은 방 종류 안에서 업종마다 다른 실내 (시계점 · 양복점 · 옷 가게 · 전자 가게 · 여행사 / 피자집 · 일식집 · 고깃집) */
export function roomStyle(b: Building, kind: string): string | undefined {
  const k = kindOf(b), nm = (mainPoi(b)?.n ?? '').toLowerCase();
  if (kind === 'temple') return b.zh ? 'cn' : b.kr ? 'kr' : undefined; // 164차: 홍콩은 중국식 사원 · 서울은 한국식 법당 (방콕은 태국식 그대로)
  if (kind === 'lobby') return b.cat === 'hotel' ? 'hlux' : (['hlux', 'hmid', 'hcheap'] as const)[lodgeGuess(b)]; // 246차: 숙소 등급마다 다른 로비 (천국 호텔은 고급)
  if (kind === 'shop') {
    if (k === 'watches' || k === 'clock') return 'watch';
    if (k === 'jewelry') return 'jewel';
    if (k === 'optician') return 'optic';
    if (k === 'tailor') return 'tailor';
    if (['clothes', 'boutique', 'fashion', 'fashion_accessories', 'bag', 'shoes', 'leather'].includes(k)) return /tailor|양복|맞춤/.test(nm) ? 'tailor' : 'boutique';
    if (['electronics', 'mobile_phone', 'computer', 'camera', 'hifi', 'video_games', 'telecommunication'].includes(k)) return 'gadget';
    if (k === 'travel_agency') return 'travel';
    if (k === 'cannabis') return 'dispensary'; // 방콕 대마 가게: 유리 병 진열장 · 초록 네온 잎
    return undefined;
  }
  if (kind === 'food') {
    const cu = cuisineOf(b) ?? '';
    if (/pizza|italian/.test(cu) || /pizz|italian|trattoria|pasta|피자|파스타/.test(nm)) return 'pizza';
    if (/japanese|sushi|ramen/.test(cu) || /sushi|ramen|izakaya|udon|katsu|스시|초밥|라멘|우동|돈까스|돈카츠|이자카야/.test(nm)) return 'jp';
    if (/korean/.test(cu) && /고기|갈비|곱창|대창|막창|삼겹|불고기|불백|구이|고깃|숯불|한우|bbq|grill/.test(nm)) return 'kbbq';
    // 246차: 식당 종류마다 실내 — 한식당(좌식 · 소주 냉장고 · 정수기) · 타이 식당(웍 주방 · 스테인리스 식탁 · 플라스틱 의자 · 선풍기) · 버거 · 미국식 식당(빨간 부스 · 바 의자)
    if (/korean/.test(cu) || /한식|국밥|찌개|백반|분식|김밥|비빔|냉면|칼국수|순두부|korean/i.test(nm)) return 'krdine';
    if (/thai/.test(cu) || /타이|팟타이|쏨땀|thai|ไทย/i.test(nm)) return 'thaidine';
    if (/burger|american|diner|steak|hot_dog/.test(cu) || /버거|burger|diner|다이너/i.test(nm)) return 'diner';
  }
  return undefined;
}
const WORK_ROOMS = new Set(['shop', 'food', 'cafe', 'mart', 'pharmacy', 'bar', 'salon', 'massage', 'laundry', 'lobby', 'hostel', 'clinic', 'gym', 'boxing', 'dojo', 'bank', 'hardware', 'furnshop', 'books', 'cinema']);
const WEST_FOOD = /italian|pizza|burger|american|steak|mexican|indian|middle_eastern|lebanese|turkish|greek|french|german|spanish|brunch|western|international|british|irish|kebab|arab|persian|european|diner|grill|sandwich|bagel|cajun/;
const STYLE_SIZE: Record<string, [number, number]> = { hlux: [15, 11], hmid: [12, 9], hcheap: [9, 8], dispensary: [11, 9], watch: [11, 9], jewel: [11, 9], optic: [11, 9], tailor: [11, 9], boutique: [11, 9], gadget: [11, 9], travel: [11, 9] };
const STYLE_LOOKS: Record<string, { floor: string; wall: string; trim: string }> = {
  watch: { floor: 'dark', wall: '#24372f', trim: '#c9a23e' }, // 짙은 초록 벽 · 놋쇠
  dispensary: { floor: 'dark', wall: '#1e2a22', trim: '#3ac86a' },
  jewel: { floor: 'marble', wall: '#f1e8da', trim: '#b8902e' }, // 상아 벽 · 금
  optic: { floor: 'pale', wall: '#eef2f4', trim: '#2a5a8a' },
  tailor: { floor: 'wood', wall: '#e8dbc2', trim: '#5a2e1e' }, // 낡은 나무 · 갈색 띠
  boutique: { floor: 'marble', wall: '#f4f0ea', trim: '#2a2a2e' },
  gadget: { floor: 'pale', wall: '#f3f5f7', trim: '#2a6ad8' },
  travel: { floor: 'wood', wall: '#eaf2f4', trim: '#1e7a9a' },
  pizza: { floor: 'wood', wall: '#efe2c8', trim: '#2f5a3a' }, // 크림 벽 · 짙은 초록 · 벽돌
  jp: { floor: 'hinoki', wall: '#efe7d4', trim: '#3a2a1e' }, // 밝은 나무 바닥 · 한지 벽 · 검은 나무
  kbbq: { floor: 'grey', wall: '#e6d6bc', trim: '#6a3a22' }, // 시멘트 바닥 · 나무 벽
  hlux: { floor: 'marble', wall: '#f3ecdc', trim: '#b8902e' }, // 246차 고급 호텔: 상아 대리석 · 금
  hmid: { floor: 'wood', wall: '#e6ddd0', trim: '#8a6a3a' }, // 중급: 나무 바닥 · 베이지 벽
  hcheap: { floor: 'grey', wall: '#dad5c6', trim: '#6a6a5e' }, // 저렴: 시멘트 바닥 · 누렇게 바랜 벽
  krdine: { floor: 'wood', wall: '#efe4cc', trim: '#7a3e24' }, // 246차 한식당: 장판빛 나무 바닥 · 한지빛 벽 · 짙은 밤색 띠
  thaidine: { floor: 'pale', wall: '#f3ead2', trim: '#2a7a4a' }, // 246차 타이 식당: 밝은 타일 · 크림 벽 · 초록 띠
  diner: { floor: 'pale', wall: '#f7efe0', trim: '#c8282e' }, // 246차 버거 식당: 크림 벽 · 빨간 띠
  cn: { floor: 'cntile', wall: '#a3352a', trim: '#c9a23e' }, // 164차 중국식 사원: 붉은 벽 · 금 띠 · 잿빛 돌바닥
  kr: { floor: 'maru', wall: '#efe6d2', trim: '#2f7a5e' }, // 164차 한국식 법당: 흰 회벽 · 단청 초록 · 나무 마루
};

/** 거리의 건물 k에 들어갈 때 방을 만든다 (같은 건물이면 늘 같은 방) */
export function interiorZone(b: Building, k: number, out: { i: number; j: number }, name: string, yunaeAge?: 0 | 1 | 2 | 3, owned?: string[]): Zone {
  if (name.includes('&')) name = name.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>'); // 231차: 지도 자료의 HTML 글자를 풀어서 (방 이름 · 대화창)
  const kind = roomKind(b), style = roomStyle(b, kind); // 120차
  // 37차: 내 집은 한 곳(3 = 지금의 빈집). 가끔 대문을 열면 회상 — 10대 놀이터 · 20대 동네 미용실 · 30대 후반 진료실
  const hAge = kind === 'home' ? (yunaeAge ?? 3) : undefined;
  const dept = kind === 'hdept' ? ((b as { dept?: number }).dept ?? 0) : undefined;
  const apAtt = (b as { att?: string }).att, apBkk = kind === 'airport' && apAtt !== 'seoul' && apAtt !== 'hk' && apAtt !== 'paris' && apAtt !== 'nyc' && apAtt !== 'dubai' && apAtt !== 'baba'; // 311차 바바오요 · 230차 두바이 · 187차 뉴욕 국제공항 // 164차 파리 국제공항 // 87차: 공항은 도시마다 (서울 인천 · 방콕 수완나품 · 113차 홍콩 첵랍콕)
  const [W, H] = hAge === 0 ? [14, 12] : hAge !== undefined ? [10, 9] : kind === 'myhome' && (b.estate === 'nycroom' || b.estate === 'dubairoom') ? [13, 10] : kind === 'myhome' && b.estate === 'parisroom' ? [11, 9] : dept !== undefined ? DEPT_SIZE[dept] ?? SIZE.hdept : STYLE_SIZE[style ?? ''] ?? SIZE[kind]; // 35차: 강남 아파트는 콘도보다 넓다
  const tiles = new Uint8Array(W * H);
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++) tiles[j * W + i] = i === 0 || j === 0 ? TI.block : i === W - 1 || j === H - 1 ? TI.void : TI.walk;
  const furn: Furn[] = [];
  const F = (i: number, j: number, w: number, d: number, h: number, kind2: string, v = 0) => furn.push({ i, j, w, d, h, kind: kind2, v });
  const seats: [number, number][] = [];
  const mid = Math.floor(W / 2);
  let clerk = { i: W - 4, j: 1 }, counter = { i: W - 4, j: 3 };
  let staff: Look | undefined, noClerk = false, rentOwner: string | null = null; // 200차 임대 상가 · CENTRAUM
  const x1 = W - 2, y1 = H - 2; // 마지막 바닥 칸
  switch (kind) {
    case 'mart':
      // 19차 손질: 뒤 벽 진열대 · 냉장고 줄 · 가운데 진열대 두 줄(끝에 특가 매대) · 계산대 앞 과자 걸이 · 아이스크림 냉동고 · 장바구니
      F(W - 5, 2, 3, 1, 22, 'counter'); clerk = { i: W - 4, j: 1 }; counter = { i: W - 4, j: 3 };
      F(1, 1, W - 6, 1, 50, 'shelf', 1);
      for (const jj of [4, 6]) if (jj < y1 - 1) { F(3, jj, W - 8, 1, 40, 'shelf', jj); F(W - 5, jj, 1, 1, 22, 'island', jj); } // 251차: 가운데 진열대를 남동쪽으로 한 칸 (왼쪽 벽 냉장고와 붙어 있던 것 — 사이로 지나다닌다)
      F(1, 4, 1, 3, 56, 'fridge'); // 246차: 오른쪽 가장자리(컷어웨이)에 서서 유리문이 방 밖을 보던 것 → 왼쪽 벽 (문이 방 안을 본다)
      F(W - 6, 3, 1, 1, 30, 'snackrack', 2);
      if (y1 - 1 > 6) F(1, y1 - 1, 2, 1, 18, 'freezer');
      F(mid + 1, y1, 1, 1, 8, 'baskets');
      seats.push([3, 5], [5, 3]);
      break;
    case 'pharmacy':
      F(1, 1, W - 2, 1, 54, 'shelf', 3); F(2, 3, W - 4, 1, 24, 'counter', 1); clerk = { i: mid, j: 2 }; counter = { i: mid, j: 4 };
      F(1, 5, 1, 1, 14, 'chair'); F(x1, 5, 1, 1, 40, 'shelf', 5);
      break;
    case 'food':
      if (style === 'pizza') {
        // 120차 피자집: 뒤 벽 와인 선반 · 대리석 작업대(반죽 · 소스 · 바질) · 오른쪽 뒤 장작 화덕과 장작 · 왼쪽 벽 초록 가죽 긴 의자 · 체크 식탁보 작은 식탁
        F(1, 1, 3, 1, 58, 'wineshelf'); F(5, 2, 4, 1, 24, 'pizzapass'); clerk = { i: 6, j: 1 }; counter = { i: 6, j: 3 }; // (4, 2)는 비워 둔다 — 직원 자리로 드나드는 길
        F(8, 1, 3, 1, 58, 'pizzaoven'); F(x1, 3, 1, 1, 14, 'logs'); F(1, 4, 1, 4, 14, 'banquette');
        for (const [a, bb] of [[2, 5], [2, 7], [8, 5], [8, 7]]) { F(a, bb, 1, 1, 16, 'checktable'); seats.push([a + 1, bb]); }
        break;
      }
      if (style === 'jp') {
        // 120차 일식집: 뒤 벽 사케 선반 · 주방 · 앞에 길게 초밥 카운터(유리 냉장 진열장) · 둥근 의자 · 좌식 탁자 둘
        F(1, 1, 3, 1, 52, 'sakeshelf'); F(4, 1, 6, 1, 26, 'jpback'); F(2, 3, 8, 1, 22, 'sushibar'); clerk = { i: 6, j: 2 }; counter = { i: 6, j: 4 };
        for (const a of [3, 4, 8, 9]) F(a, 4, 1, 1, 10, 'stool');
        F(2, 6, 1, 1, 14, 'jtable'); F(9, 6, 1, 1, 14, 'jtable'); seats.push([3, 6], [8, 6], [5, 4], [7, 4]);
        break;
      }
      if (style === 'kbbq') {
        // 120차 고깃집: 주방 · 초록 병 소주 냉장고 · 숯불 불판 식탁 넷(천장까지 은빛 배기 덕트)
        F(2, 2, 5, 1, 24, 'kitchen'); clerk = { i: 4, j: 1 }; counter = { i: 4, j: 3 };
        F(8, 1, 2, 1, 56, 'fridge', 9);
        for (const [a, bb] of [[2, 5], [2, 7], [7, 5], [7, 7]]) { F(a, bb, 2, 1, 16, 'grilltable'); seats.push([a + 2, bb]); }
        break;
      }
      if (style === 'krdine') {
        // 246차 한식당: 뒤 벽 주방 창 · 초록 병 소주 냉장고 · 정수기 · 좌식 상 넷(양옆 방석) — 신발은 문간에 벗는다
        F(2, 2, 5, 1, 24, 'kitchen'); clerk = { i: 4, j: 1 }; counter = { i: 4, j: 3 };
        F(8, 1, 2, 1, 56, 'fridge', 9); F(x1, 3, 1, 1, 40, 'cooler');
        for (const [a, bb] of [[2, 5], [2, 7], [8, 5], [8, 7]]) { F(a, bb, 1, 1, 10, 'lowtable'); F(a - 1, bb, 1, 1, 3, 'cushion', 2); F(a + 1, bb, 1, 1, 3, 'cushion', 2); seats.push([a + 1, bb]); }
        break;
      }
      if (style === 'thaidine') {
        // 246차 타이 식당: 웍이 놓인 주방 · 음료 냉장고 · 스테인리스 식탁마다 플라스틱 의자 · 벽 선풍기 바람
        F(2, 2, 5, 1, 24, 'kitchen'); clerk = { i: 4, j: 1 }; counter = { i: 4, j: 3 };
        F(8, 1, 2, 1, 56, 'fridge');
        for (const [a, bb] of [[2, 5], [2, 7], [8, 5], [8, 7]]) { F(a, bb, 1, 1, 16, 'table', a + bb); F(a + 1, bb, 1, 1, 10, 'stool'); F(a - 1, bb, 1, 1, 10, 'stool'); seats.push([a + 1, bb]); }
        break;
      }
      if (style === 'diner') {
        // 246차 버거 식당: 뒤 벽 그릴 주방 · 바 의자 넷 · 왼쪽 벽 빨간 가죽 부스 · 체크 식탁 · 음료 냉장고
        F(2, 2, 6, 1, 24, 'kitchen'); clerk = { i: 4, j: 1 }; counter = { i: 4, j: 3 };
        F(9, 1, 2, 1, 56, 'fridge');
        for (const a of [2, 3, 6, 7]) F(a, 3, 1, 1, 10, 'stool');
        F(1, 5, 1, 3, 14, 'banquette'); for (const bb of [5, 7]) { F(2, bb, 1, 1, 16, 'checktable'); seats.push([3, bb]); }
        for (const bb of [5, 7]) { F(8, bb, 1, 1, 16, 'checktable'); F(9, bb, 1, 1, 10, 'stool'); seats.push([9, bb]); }
        break;
      }
      F(2, 2, W - 4, 1, 24, 'kitchen'); clerk = { i: mid, j: 1 }; counter = { i: mid, j: 3 };
      for (let jj = 5; jj < y1; jj += 2) for (let ii = 2; ii < x1; ii += 3) { if (ii === mid || ii + 1 === mid) continue; F(ii, jj, 1, 1, 16, 'table', ii + jj); seats.push([ii + 1, jj]); }
      break;
    case 'cafe':
      // 131차 카페: 왼쪽 뒤 유리문 냉장고(주스 · 우유 · 샌드위치 · 컵 디저트) · 앞줄 유리 케이크 진열장 + 에스프레소 바(계산기 · 그라인더 · 머신) — 직원은 바 뒤에 그대로 보인다
      F(1, 1, 2, 1, 54, 'cafefridge');
      F(W - 7, 2, 2, 1, 26, 'pastrycase'); F(W - 5, 2, 3, 1, 24, 'cafebar'); clerk = { i: W - 4, j: 1 }; counter = { i: W - 4, j: 3 };
      F(1, 3, 1, 3, 14, 'sofa'); F(2, 4, 1, 1, 14, 'table', 1);
      for (const [ii, jj] of [[3, 6], [6, 6]]) if (jj < y1) { F(ii, jj, 1, 1, 16, 'table', ii); seats.push([ii + 1, jj]); }
      F(1, y1 - 1, 1, 1, 12, 'plant');
      break;
    case 'bar':
      F(2, 2, W - 4, 1, 26, 'bar'); clerk = { i: mid, j: 1 }; counter = { i: mid - 1, j: 3 };
      for (let ii = 3; ii < W - 3; ii += 2) if (ii !== mid - 1) F(ii, 3, 1, 1, 10, 'stool');
      F(2, 6, 1, 1, 16, 'table', 3); F(W - 4, 6, 1, 1, 16, 'table', 4); seats.push([3, 6], [W - 3, 6]);
      break;
    case 'bank':
      // 49차 리모델링: 대리석 바닥 · 놋쇠 틀 창구 셋(번호등) · 왼쪽 벽 둥근 금고문 · 줄 세우는 기둥 · 번호표 기계 · ATM 둘 · 기다리는 의자 두 줄 · 화분
      F(2, 3, W - 4, 1, 28, 'teller', 1); clerk = { i: mid, j: 2 }; counter = { i: mid, j: 4 };
      F(x1, 5, 1, 1, 44, 'atm'); F(x1, 6, 1, 1, 44, 'atm');
      F(4, 5, 1, 2, 12, 'rope');
      F(x1, y1 - 1, 1, 1, 26, 'qticket');
      F(mid + 1, 6, 3, 1, 12, 'bench'); F(mid + 1, 7, 3, 1, 12, 'bench'); seats.push([mid + 2, 6], [mid + 3, 7]);
      F(1, 5, 1, 1, 30, 'plant'); F(1, y1 - 1, 1, 1, 30, 'plant');
      break;
    case 'clinic':
      F(W - 5, 2, 3, 1, 24, 'counter', 3); clerk = { i: W - 4, j: 1 }; counter = { i: W - 4, j: 3 };
      F(1, 2, 1, 2, 16, 'bed'); F(1, 5, 1, 2, 16, 'bed'); F(3, y1 - 1, 3, 1, 12, 'bench'); seats.push([2, 3]);
      break;
    case 'temple':
      if (style === 'cn' || style === 'kr') {
        // 164차: 신감(불상 · 지붕/닫집) + 불단 탁자 · 탁자 앞 방석 줄 · 오른쪽 앞 향 · 점대(목탁) 탁자 · 연못은 그 자리 그대로 (배웅의 등불)
        const kr2 = style === 'kr' ? 1 : 0;
        F(mid - 2, 1, 4, 2, 24, 'cnshrine', kr2); clerk = { i: mid + 3, j: 2 }; counter = { i: mid + 2, j: 4 };
        F(mid + 3, 3, 1, 1, 14, 'qiantable', kr2);
        F(mid + 2, 6, 2, 2, 6, 'lotuspond');
        if (!kr2) {
          F(mid - 1, 5, 2, 1, 16, 'censer');
          for (let ii = mid - 2; ii <= mid + 1; ii++) F(ii, 3, 1, 1, 1, 'pudian', 0);
          F(mid - 3, 4, 1, 1, 2, 'incoil', 1); F(mid - 3, 7, 1, 1, 2, 'incoil', 2); F(mid + 3, 5, 1, 1, 2, 'incoil', 0); F(mid + 4, 8, 1, 1, 2, 'incoil', 1); F(mid - 1, 7, 1, 1, 2, 'incoil', 0);
          F(mid - 2, 8, 1, 1, 2, 'cnlantern', 0); F(mid + 2, 8, 1, 1, 2, 'cnlantern', 0);
        } else {
          for (const jj of [3, 5]) for (let ii = mid - 2; ii <= mid + 1; ii++) F(ii, jj, 1, 1, 1, 'pudian', 1);
          F(mid - 3, 4, 1, 1, 2, 'cnlantern', 1); F(mid, 7, 1, 1, 2, 'cnlantern', 1); F(mid + 3, 5, 1, 1, 2, 'cnlantern', 1); F(mid - 3, 8, 1, 1, 2, 'cnlantern', 1);
        }
        for (let jj = 4; jj < y1 - 1; jj += 2) for (const ii of [mid - 3, mid - 1]) seats.push([ii, jj]);
        break;
      }
      F(mid - 2, 1, 4, 2, 24, 'altar'); clerk = { i: mid + 3, j: 2 }; counter = { i: mid + 2, j: 4 };
      F(mid - 4, 2, 1, 1, 22, 'candle'); F(mid + 2, 1, 1, 1, 22, 'candle');
      F(mid + 2, 6, 2, 2, 6, 'lotuspond'); // 100차 배웅의 등불: 등불을 띄우는 법당 안 작은 연못
      for (let jj = 4; jj < y1 - 1; jj += 2) for (const ii of [mid - 3, mid - 1]) seats.push([ii, jj]);
      break;
    case 'cloudisle': {
      // 46차 구름 위의 작은 섬: 왼쪽 뒤 내 오두막 · 오른쪽 뒤 쌍둥이네 집(그네) · 빨랫줄 · 꽃밭 · 벤치. 황색날개가 데려다주고 곁에 있다
      clerk = { i: 9, j: 7 }; counter = { i: 9, j: 8 };
      F(2, 1, 5, 4, 74, 'hut'); F(13, 1, 4, 4, 62, 'hut2');
      F(13, 7, 4, 1, 40, 'swing'); F(2, 8, 4, 1, 36, 'washline');
      for (const [ii, jj, v] of [[8, 2, 0], [10, 3, 1], [1, 11, 2], [17, 10, 3], [7, 11, 1], [12, 12, 0]] as const) F(ii, jj, 1, 1, 4, 'flowerbed', v);
      F(10, 11, 2, 1, 12, 'cbench');
      F(7, 5, 1, 1, 46, 'lampstand'); F(12, 5, 1, 1, 46, 'lampstand'); F(12, 11, 1, 1, 46, 'lampstand'); // 85차: 두 집 앞과 벤치 곁 금 촛대 (밤에도 섬이 밝게)
      // 둥근 섬: 네 귀퉁이를 깎는다
      for (const [ii, jj] of [[1, 1], [W - 2, 1], [W - 3, 1], [W - 2, 2], [1, H - 2], [2, H - 2], [1, H - 3], [W - 2, H - 2], [W - 3, H - 2], [W - 2, H - 3], [W - 4, H - 2], [W - 2, H - 4]]) tiles[jj * W + ii] = TI.void;
      break;
    }
    case 'mall': {
      // 52차 실내 몰: 가운데 에스컬레이터 · 뒤 벽 가게 둘 · 왼쪽 벽 가게 하나 (가게 앞에 서면 그 가게) · 벤치 · 화분 · 기둥
      const fl = MALL_FLOORS[mallFloor];
      F(3, 1, 6, 1, 76, 'storefront', 0); F(13, 1, 6, 1, 76, 'storefront', 1); F(1, 5, 1, 6, 76, 'storefront', 2);
      F(11, 7, 3, 3, 40, 'escalator', mallFloor);
      for (const [ii, jj] of [[8, 6], [16, 6], [8, 11], [16, 11]] as const) F(ii, jj, 1, 1, 110, 'pillar');
      F(4, 11, 3, 1, 12, 'bench'); F(17, 12, 3, 1, 12, 'bench'); seats.push([5, 11], [18, 12]);
      for (const [ii, jj] of [[21, 2], [x1, 9], [2, 13]] as const) F(ii, jj, 1, 1, 30, 'plant');
      if (mallFloor === 0) for (const [ti, tj] of [[5, 4], [16, 4], [19, 8]] as const) { F(ti, tj, 1, 1, 16, 'table', ti); seats.push([ti + 1, tj]); }
      clerk = { i: 12, j: 11 }; counter = { i: 12, j: 12 }; void fl;
      break;
    }
    case 'cinema': {
      // 251차 영화관: 문을 열면 밝은 로비(매표 · 매점 · 포스터 · 벨벳 줄 · 의자) — 가운데 복도를 지나 — 어두운 상영관(무대 턱 위 큰 은막 · 스피커 탑 · 좌석 넷 줄 · 영사 빛).
      //   예전엔 어두운 상영관 안에서 표와 팝콘을 팔았다 (어두운 데서 표를 어떻게 파나)
      F(1, 3, W - 2, 10, 1, 'cdim'); // 상영관 바닥은 어둡게 (맨 먼저 — 좌석 아래로)
      F(2, 1, W - 4, 1, 104, 'cscreen');
      F(2, 2, W - 4, 1, 5, 'cstage');
      F(1, 1, 1, 2, 74, 'cspeaker'); F(x1, 1, 1, 2, 74, 'cspeaker', 1);
      for (const [r, v] of [[4, 0], [6, 1], [8, 2], [10, 3]] as const) { F(2, r, mid - 3, 1, 14, 'cseats', v); F(mid + 1, r, mid - 3, 1, 14, 'cseats', v + 4); }
      for (const r of [4, 6, 8, 10]) seats.push([3, r], [5, r], [mid + 2, r], [mid + 4, r]);
      F(mid - 1, 3, 2, 13, 1, 'aislelt'); // 통로 · 복도 발치 등 (상영관에서 로비 앞까지)
      F(2, 12, W - 4, 1, 2, 'cbeam'); // 영사 빛 (칸막이 위 영사실 창에서)
      // 칸막이 벽 (가운데만 뚫렸다) · 복도 양옆 벽 — 짙은 벨벳 · 놋쇠 띠 · 복도 위 '상영관' 등
      F(1, 13, mid - 2, 1, 46, 'cwall'); F(mid + 1, 13, W - mid - 2, 1, 46, 'cwall', 2);
      F(mid - 2, 14, 1, 2, 46, 'cwall', 1); F(mid + 1, 14, 1, 2, 46, 'cwall', 1);
      // 로비 (j 16 ~)
      F(2, 16, W - 4, y1 - 15, 1, 'rug', 2);
      F(1, 16, 1, 4, 54, 'cposters');
      F(x1 - 3, 17, 4, 1, 26, 'counter', 4); clerk = { i: x1 - 1, j: 16 }; counter = { i: x1 - 1, j: 18 };
      F(x1 - 4, 17, 1, 1, 30, 'popcorn');
      F(x1 - 4, 19, 3, 1, 2, 'cqueue'); // 매표 앞 벨벳 줄
      F(3, y1 - 1, 3, 1, 12, 'bench'); seats.push([3, y1 - 1], [5, y1 - 1]);
      F(1, y1, 1, 1, 30, 'plant'); F(x1, y1, 1, 1, 30, 'plant');
      break;
    }
    case 'spacectr':
      // 90차 천국 우주센터 관제실: 뒤 벽 가득 관제 화면(행성 · 궤도 · 파편 무리) · 좌우 관제 책상 두 줄(앉은 천사) · 가운데 떠 있는 행성 홀로그램 ·
      //   왼쪽 벽 별자리 지도 · 앞 안내 창구(천사) · 화분 — 일하는 곳이라 손님 의자는 없다
      F(2, 1, W - 4, 1, 92, 'skyscreen');
      for (const r of [4, 7]) { F(2, r, 5, 1, 20, 'console', r); F(W - 7, r, 5, 1, 20, 'console', r + 1); }
      for (const r of [5, 8]) for (const a of [3, 5, W - 6, W - 4]) seats.push([a, r]);
      F(mid - 1, 5, 2, 2, 34, 'holoplanet');
      F(1, 3, 1, 6, 64, 'starchart');
      F(mid - 2, 10, 4, 1, 26, 'counter', 4); clerk = { i: mid, j: 9 }; counter = { i: mid, j: 11 };
      F(1, y1, 1, 1, 30, 'plant'); F(x1, y1, 1, 1, 30, 'plant'); F(x1, 3, 1, 1, 30, 'plant');
      break;
    case 'books':
      // 90차 서점: 뒤 벽 · 왼쪽 벽 가득 책장 · 가운데 평대 둘(쌓인 새 책) · 오른쪽 앞 계산대 · 창가 독서 의자 · 화분
      F(1, 1, W - 2, 1, 72, 'bookwall');
      F(1, 3, 1, 5, 72, 'bookwall', 1);
      F(3, 4, 2, 2, 20, 'booktable'); F(7, 4, 2, 2, 20, 'booktable', 1);
      F(x1 - 2, 7, 3, 1, 26, 'counter', 4); clerk = { i: x1 - 1, j: 6 }; counter = { i: x1 - 1, j: 8 };
      F(3, 7, 3, 1, 12, 'bench'); seats.push([3, 7], [4, 7]);
      F(x1, 3, 1, 1, 30, 'plant'); F(1, y1, 1, 1, 30, 'plant');
      break;
    case 'skyfort':
      // 228차 천궁대 병영: 뒤 벽 남청 깃발(금 날개 문장) · 왼쪽 반은 훈련장(벽 앞 과녁 넷 — 궁수 천사들이 쏜다) · 왼쪽 벽 활 걸이 · 화살 통
      //   오른쪽 반은 양궁장 '천사 지키기' — 안쪽에 과녁 둘, 앞쪽 접수대 앞에 마귀가 선다 (clerk)
      F(1, 1, W - 2, 1, 76, 'skybanner');
      for (const a of [2, 5, 8, 11]) F(a, 2, 1, 1, 34, 'atarget', a);
      F(1, 4, 1, 6, 48, 'bowrack', 1);
      F(2, y1, 2, 1, 18, 'arrowbin'); F(9, y1, 2, 1, 18, 'arrowbin', 1);
      F(16, 2, 1, 1, 34, 'atarget', 21); F(20, 2, 1, 1, 34, 'atarget', 22);
      F(14, y1 - 4, 4, 1, 26, 'counter', 4); clerk = { i: 16, j: y1 - 3 }; counter = { i: 16, j: y1 - 1 }; // 246차: 접수대를 문 가까이 (폰 화면에선 오른쪽 끝 마귀 · 양궁장이 화면 밖이라 안 보였다) // 228차 후속: 마귀가 접수대 앞에 선다 (뒤에 서면 접수대에 가려 날개만 보였다)
      F(x1, 4, 1, 1, 30, 'plant'); F(14, y1, 1, 1, 30, 'plant');
      break;
    case 'hbath':
      // 90차 천국 대중목욕탕: 뒤 벽 구름산 벽화 · 그 앞 커다란 온탕(김이 오르고, 영혼들이 몸을 담그고 있다) · 왼쪽 벽 씻는 자리(낮은 의자 · 수도꼭지 · 거울) ·
      //   오른쪽 벽 신발장 겸 옷장 · 앞 카운터(지킴이 천사) · 탕 가장자리 걸터앉은 자리
      F(1, 1, W - 2, 1, 70, 'bathmural');
      F(3, 2, W - 6, 6, 6, 'hotpool');
      F(1, 9, 1, 4, 44, 'washrow', 1);
      F(1, 2, 1, 5, 58, 'lockers'); // 246차: 오른쪽 가장자리에서 문이 방 밖을 보던 것 → 왼쪽 벽 (씻는 자리 위쪽)
      F(mid - 1, y1, 3, 1, 26, 'counter', 4); clerk = { i: mid, j: y1 - 1 }; counter = { i: mid, j: y1 - 2 };
      for (const a of [4, 7, 10, 13]) seats.push([a, 8]);
      F(x1, y1, 1, 1, 30, 'plant'); F(2, y1, 1, 1, 30, 'plant');
      break;
    case 'hwcbig':
      // 90차 천국 큰 공중화장실: 뒤 벽 칸막이 칸 여섯(금 손잡이) · 왼쪽 벽 세면대 줄(긴 거울) · 오른쪽 손 말리는 곳 · 화분 · 관리 천사
      F(1, 1, W - 2, 2, 62, 'stalls');
      F(1, 4, 1, 4, 44, 'sinkrow', 1);
      F(x1, 4, 1, 1, 40, 'handdryer');
      clerk = { i: mid + 2, j: 6 }; counter = { i: mid + 2, j: 7 };
      F(x1, y1, 1, 1, 30, 'plant'); F(x1, 6, 1, 1, 30, 'plant');
      break;
    case 'mafia':
      // 100차 간판 없는 범죄조직 사무실: 뒤 벽 앞 두목의 큰 책상(초록 갓 등 · 다이얼 전화 · 재떨이 · 돈다발) · 왼쪽 뒤 금고 ·
      //   오른쪽 뒤 노끈으로 묶은 밀수 궤짝 더미 · 가운데 융단 · 왼쪽 벽 TV를 보는 밤색 가죽 소파와 낮은 탁자 · 오른쪽 탁자 · 화분 · 스탠드
      F(mid - 2, 2, 5, 1, 26, 'bossdesk'); clerk = { i: mid, j: 1 }; counter = { i: mid, j: 3 };
      F(1, 1, 1, 1, 40, 'safe');
      F(x1 - 1, 1, 2, 1, 30, 'crates'); F(x1, 3, 1, 2, 24, 'crates', 1);
      F(mid - 2, 4, 5, 3, 1, 'rug', 2);
      F(1, 5, 1, 3, 24, 'flattv', 1); F(3, 5, 1, 3, 14, 'homesofa', 1); F(2, 6, 1, 1, 10, 'lowtable');
      F(x1 - 1, 6, 1, 1, 16, 'table', 7); seats.push([x1, 6]);
      F(1, y1, 1, 1, 30, 'plant'); F(x1, y1, 1, 1, 30, 'plant'); F(1, 2, 1, 1, 46, 'lamp');
      break;
    case 'sales':
      // 125차 분양 사무소: 뒤 벽 가득 단지 조감도(불 켜진 판) · 가운데 유리 상자 속 단지 모형(깔개 위) · 오른쪽 상담 책상(실장 · 손님 의자 둘) ·
      //   왼쪽 벽 평면도 꽂이 · 오른쪽 벽 기다리는 소파와 유리 탁자 · 양쪽 스탠드 등 · 큰 화분 · 난초
      F(2, 1, 7, 1, 76, 'renderwall', b.estate === 'baba' ? 1 : 0); F(9, 1, 4, 1, 76, 'centraumwall', 1); // 319차: 집은 모두 CENTRAUM이 판다 — 상담 책상 뒤에 그 이름 판
      F(2, 3, 5, 5, 1, 'rug', 3); F(3, 4, 3, 3, b.estate === 'baba' ? 46 : 78, 'towermodel', b.estate === 'baba' ? 1 : 0); // 311차 바바오요는 탑이 아니라 강가 이층집
      F(9, 3, 3, 1, 22, 'agentdesk'); clerk = { i: 10, j: 2 }; counter = { i: 10, j: 4 };
      F(9, 4, 1, 1, 14, 'chair', 1); F(11, 4, 1, 1, 14, 'chair', 1); seats.push([9, 4], [11, 4]);
      F(1, 3, 1, 3, 44, 'brochures');
      F(x1, 6, 1, 3, 14, 'homesofa', 1); F(x1 - 1, 7, 1, 1, 10, 'ctable'); seats.push([x1, 7]);
      F(1, 1, 1, 1, 46, 'lamp'); F(x1, 1, 1, 1, 46, 'lamp');
      F(1, 8, 1, 1, 44, 'potpalm'); F(x1, y1, 1, 1, 24, 'orchid'); F(x1, 4, 1, 1, 30, 'plant');
      break;
    case 'pguard':
      // 248차 경호 회사 테메나크: 뒤 벽 가운데 방패 문장 판(은빛 글자 TEMENARK (277차 이름 바꿈)) · 그 앞 접수대(직원) · 왼쪽 뒤 관제 화면 벽(거리 카메라 여럿) ·
      //   왼쪽 벽 철제 사물함 줄 · 오른쪽 벽 대기 소파와 낮은 탁자 · 금고 · 남색 깔개 · 화분 — 요원 둘이 사물함 앞에 선다(world)
      F(5, 1, 4, 1, 82, 'pgwall');
      F(1, 1, 4, 1, 64, 'pgcctv');
      F(10, 1, 1, 1, 40, 'safe');
      F(4, 3, 6, 4, 1, 'rug', 2);
      F(5, 3, 4, 1, 28, 'pgdesk'); clerk = { i: 7, j: 2 }; counter = { i: 7, j: 4 };
      F(1, 3, 1, 5, 58, 'pglockers');
      F(x1, 4, 1, 3, 14, 'homesofa', 1); F(x1 - 1, 5, 1, 1, 10, 'lowtable'); seats.push([x1, 5]);
      F(x1, 1, 1, 1, 44, 'potpalm'); F(x1, 8, 1, 1, 30, 'plant'); F(1, y1, 1, 1, 30, 'plant');
      break;
    case 'law':
      // 125차 법률사무소: 뒤 벽 양쪽 가득 법전 책장(가죽 장정 · 금박 띠) · 가운데 놋쇠 정의의 저울 문장판 · 그 앞 변호사의 호두나무 책상(은행 등 · 사건 서류철 ·
      //   작은 저울) · 의뢰인 의자 둘 · 포도주빛 깔개 · 왼쪽 벽 법전 책장과 서류 서랍장 · 오른쪽 벽 기다리는 가죽 소파와 낮은 탁자 · 스탠드 등 · 화분
      F(1, 1, 4, 1, 72, 'bookwall', 2); F(8, 1, 4, 1, 72, 'bookwall', 2);
      F(5, 1, 3, 1, 74, 'lawcrest');
      F(3, 3, 7, 3, 1, 'rug', 0);
      F(4, 3, 5, 1, 26, 'lawdesk'); clerk = { i: 6, j: 2 }; counter = { i: 6, j: 4 };
      F(5, 4, 1, 1, 16, 'chair', 1); F(7, 4, 1, 1, 16, 'chair', 1); seats.push([5, 4], [7, 4]);
      F(1, 3, 1, 4, 72, 'bookwall', 3); F(1, 7, 1, 2, 30, 'drawers', 1);
      F(x1, 4, 1, 3, 14, 'homesofa', 1); F(x1 - 1, 5, 1, 1, 10, 'lowtable'); seats.push([x1, 5]);
      F(1, 2, 1, 1, 46, 'lamp'); F(x1, 8, 1, 1, 46, 'lamp');
      F(x1, 2, 1, 1, 44, 'potpalm'); F(x1 - 1, 8, 1, 1, 30, 'plant');
      break;
    case 'adhall':
      // 83차 광고 창구: 뒤 벽 가득 LED 영상벽 · 그 앞 창구(직원) · 왼쪽 벽 광고 견본 액자 · 번호표 · 기다리는 의자 · 화분
      F(2, 1, 8, 1, 72, 'adwall');
      F(3, 3, 5, 1, 26, 'counter', 4); clerk = { i: 5, j: 2 }; counter = { i: 5, j: 4 };
      F(1, 4, 1, 3, 52, 'adframe');
      F(9, 3, 1, 1, 30, 'qticket');
      F(7, 6, 3, 1, 12, 'cbench'); F(7, 8, 3, 1, 12, 'cbench'); seats.push([8, 6], [8, 8]);
      F(1, 1, 1, 1, 30, 'plant'); F(x1, 1, 1, 1, 30, 'plant'); F(1, y1, 1, 1, 30, 'plant');
      break;
    case 'post':
      // 52차 우체국: 창구(직원) · 벽 가득 사서함 · 소포 선반 · 빨간 우체통(천국은 금빛) · 기다리는 의자
      F(2, 2, W - 5, 1, 26, 'counter', 4); clerk = { i: mid, j: 1 }; counter = { i: mid, j: 3 };
      F(1, 4, 1, 3, 54, 'poboxes'); F(x1, 4, 1, 3, 54, 'poboxes', 1);
      F(W - 3, 1, 1, 1, 50, 'shelf', 6);
      F(2, y1 - 1, 1, 1, 30, 'mailbox'); F(mid + 1, 5, 3, 1, 12, 'bench'); seats.push([mid + 2, 5]);
      F(x1, y1, 1, 1, 30, 'plant');
      break;
    case 'hpalace': {
      // 53차: 민원실 · 긴 복도(왼쪽 벽의 문 열 개 — 들어가면 그 국의 방) · 승강기 홀. 복도 오른쪽과 홀 오른쪽은 하늘(빈칸)
      const LB = HPAL.lobby;
      for (let j = 9; j < LB - 1; j++) for (let i = 6; i < W - 1; i++) tiles[j * W + i] = TI.void;
      for (let j = 1; j <= 8; j++) for (let i = HPAL.hallW + 1; i < W - 1; i++) tiles[j * W + i] = TI.void;
      // 복도 오른쪽 유리 난간 (하늘이 보인다) · 민원실 뒤 벽
      for (let jj = 9; jj < LB - 1; jj += 2) F(6, jj, 1, Math.min(2, LB - 1 - jj), 64, 'glasswall');
      F(6, LB - 1, W - 7, 1, 100, 'pwall');
      // 복도: 금실 깔개
      F(1, 9, 5, LB - 9, 1, 'rug', 0);
      // 승강기 홀: 뒤 벽에 박힌 금빛 승강기 둘 · 기둥 · 화분
      F(4, 1, 8, 1, 100, 'skyelev');
      for (const [ii, jj] of [[2, 3], [14, 3]] as const) F(ii, jj, 1, 1, 120, 'pillar');
      for (const [ii, jj] of [[1, 1], [HPAL.hallW, 1], [HPAL.hallW, 7]] as const) F(ii, jj, 1, 1, 30, 'plant');
      // 민원실: 창구(뒤에 직원 셋) · 번호표 기계 · 기다리는 의자 · 화분
      F(HPAL.teller.i, HPAL.teller.j, HPAL.teller.w, 1, 26, 'teller');
      clerk = { i: 16, j: 64 }; counter = { i: 16, j: 65 };
      F(HPAL.ticket.i, HPAL.ticket.j, 1, 1, 30, 'qticket');
      for (const jj of [64, 66, 68]) { F(8, jj, 6, 1, 12, 'cbench'); F(20, jj, 5, 1, 12, 'cbench'); for (let ii = 8; ii < 14; ii++) seats.push([ii, jj]); for (let ii = 20; ii < 25; ii++) seats.push([ii, jj]); }
      for (const [ii, jj] of [[1, y1], [x1, y1], [x1, LB], [7, LB]] as const) F(ii, jj, 1, 1, 30, 'plant');
      break;
    }
    case 'hdept': {
      // 53차 국 방: 앞쪽 손님 자리 · 가운데 창구(직원 한 명) · 뒤쪽 책상과 그 국의 물건
      const dv = dept ?? 0;
      if (dv === 5) {
        // 화장실: 뒤 벽을 따라 문 달린 칸 다섯(칸막이 · 문 · 발밑 틈) · 왼쪽 벽에 거울 달린 세면대 · 청소 수레
        for (let k = 0; k < 5; k++) F(2 + k, 1, 1, 2, 58, 'wcstall', k === 4 ? 10 + (k % 3) : k % 3);
        F(1, 4, 1, 3, 30, 'hsinks'); F(9, 1, 1, 1, 26, 'mopcart'); F(x1, y1, 1, 1, 30, 'plant');
        F(1, 7, 1, 1, 34, 'towelrack'); F(x1, 1, 1, 1, 44, 'potpalm'); // 85차: 수건걸이 · 큰 화분 (벽등은 drawRoom)
        clerk = { i: 8, j: 4 }; counter = { i: 7, j: 5 };
      } else if (dv === 6) {
        // 구내식당: 배식대(뒤) · 가운데 통로를 두고 식탁 네 줄 (의자는 식탁을 본다)
        F(3, 2, 9, 1, 26, 'buffet');
        for (const ti of [2, 5, 10, 13]) for (const tj of [6, 9]) { F(ti, tj, 2, 1, 22, 'mtable'); for (const di of [0, 1]) { F(ti + di, tj - 1, 1, 1, 16, 'chair'); F(ti + di, tj + 1, 1, 1, 16, 'chair', 1); } }
        clerk = { i: 7, j: 1 }; counter = { i: 7, j: 3 };
      } else if (dv === 8) {
        // 천사 휴게실: 왼쪽 벽 소파 둘 · 낮은 탁자 · 물통 · 화분 · 뒤 벽 큰 창(하늘)
        F(1, 2, 1, 3, 14, 'sofa'); F(1, 6, 1, 2, 14, 'sofa'); F(3, 3, 1, 1, 16, 'table', 2); F(3, 6, 1, 1, 16, 'table', 5);
        F(x1, 1, 1, 1, 40, 'cooler'); F(x1, 4, 1, 1, 30, 'plant'); F(7, 1, 1, 1, 30, 'plant');
        F(1, 1, 1, 1, 40, 'lamp'); F(1, 5, 1, 1, 40, 'lamp'); F(8, 1, 2, 1, 50, 'shelf', 3); F(2, 2, 3, 6, 1, 'rug', 1); F(x1, y1, 1, 1, 44, 'potpalm'); // 85차: 스탠드 둘 · 책장 · 깔개 · 큰 화분 (뒤 벽 큰 하늘 창은 drawRoom)
        clerk = { i: 9, j: 3 }; counter = { i: 9, j: 4 };
      } else {
        // 사무국 · 징벌국 · 신앙국 · 통행국 · 청원국 · 환생국 · 하계국(옛 현실지옥국): 뒤 벽에 그 국의 물건 · 책상 둘 · 창구 · 앞 의자
        if (dv === 0) { F(2, 1, 3, 2, 46, 'lifebook'); F(x1, 1, 1, 1, 50, 'shelf', 3); }
        else if (dv === 1) { F(2, 1, 3, 2, 44, 'hscale'); F(x1, 1, 1, 1, 30, 'ledgers'); }
        else if (dv === 2) { F(2, 1, 1, 1, 34, 'lampstand'); F(4, 1, 1, 1, 34, 'lampstand'); F(x1, 1, 1, 1, 22, 'candle'); }
        else if (dv === 3) { F(2, 1, 4, 1, 40, 'fboard'); F(x1, 1, 1, 1, 30, 'ledgers'); }
        else if (dv === 4) { F(2, 1, 3, 1, 54, 'poboxes'); F(x1, 1, 1, 1, 30, 'ledgers'); }
        else if (dv === 9) { F(2, 1, 3, 1, 40, 'fboard', 1); F(x1, 1, 1, 1, 30, 'shipmodel'); }
        else if (dv === 10) { F(2, 1, 5, 1, 60, 'rhscreens'); }
        F(7, 2, 2, 1, 22, 'cdesk'); F(10, 2, 2, 1, 22, 'cdesk');
        F(2, 4, 10, 1, 26, 'teller');
        clerk = { i: 6, j: 3 }; counter = { i: 6, j: 5 };
        F(2, 7, 3, 1, 12, 'cbench'); F(9, 7, 3, 1, 12, 'cbench'); seats.push([3, 7], [10, 7]);
        F(1, y1, 1, 1, 30, 'plant'); F(x1, y1, 1, 1, 30, 'plant');
        // 85차: 기다리는 홀을 여는 대리석 기둥 둘 · 뒤 모서리 금 촛대 둘 · 문에서 창구까지 금실 깔개 · 번호표 기계
        F(1, 6, 1, 1, 110, 'pillar'); F(x1, 6, 1, 1, 110, 'pillar');
        F(1, 3, 1, 1, 40, 'lampstand'); F(x1, 3, 1, 1, 40, 'lampstand');
        F(6, 5, 3, y1 - 5, 1, 'rug', 9); F(x1, y1 - 1, 1, 1, 30, 'qticket');
      }
      break;
    }
    case 'hprison': {
      // 53차 지붕 빌딩 지하 감옥: 뒤쪽에 창살 칸 셋(내 칸은 왼쪽) · 앞 복도에 간수 책상 · 나가는 문은 잠겨 있다
      for (let ii = 1; ii <= x1; ii++) F(ii, 5, 1, 1, 66, 'cellbars', ii === 2 || ii === 7 || ii === 12 ? 1 : 0);
      for (const ii of [5, 10]) F(ii, 1, 1, 4, 66, 'cellbars', 2);
      F(1, 1, 2, 1, 16, 'bunk'); F(6, 1, 2, 1, 16, 'bunk'); F(11, 1, 2, 1, 16, 'bunk');
      F(4, 1, 1, 1, 14, 'bucket');
      F(3, 1, 1, 1, 70, 'scrawl'); // 54차: 내 칸 뒷벽의 낙서 (곁에 서면 낙서하기 · 보기)
      F(11, 7, 2, 1, 22, 'cdesk'); F(x1, 7, 1, 1, 30, 'keyrack');
      F(1, y1, 1, 1, 40, 'lampstand'); F(x1, y1, 1, 1, 40, 'lampstand'); F(5, 7, 1, 1, 26, 'mopcart'); // 85차: 복도 앞 모서리 촛대 둘 · 청소 수레 (칸마다 높은 창과 빛줄기 · 왼쪽 벽 율법 석판은 drawRoom)
      clerk = { i: 12, j: 8 }; counter = { i: 3, j: 4 };
      break;
    }
    // ── 46차 천국 성소: 하루 한 번 예배. 자리(seats)는 앉는 곳 — 많은 영혼이 채운다 ──
    case 'hchurch':
      F(mid - 2, 1, 5, 1, 22, 'altar', 1); F(mid, 1, 1, 1, 70, 'hcross'); clerk = { i: mid + 1, j: 3 }; counter = { i: mid + 1, j: 4 };
      for (const ii of [mid - 4, mid + 4]) F(ii, 1, 1, 1, 30, 'lampstand');
      for (let jj = 3; jj < y1; jj += 3) { F(1, jj, 1, 1, 96, 'pillar'); F(x1, jj, 1, 1, 96, 'pillar'); }
      for (let jj = 6; jj < y1; jj += 2) {
        // 칸마다 한 토막씩 (앉은 사람과 의자 등받이가 칸 단위로 겹쳐 그려지게)
        for (let ii = 2; ii < mid - 1; ii++) { F(ii, jj, 1, 1, 12, 'hpew', ii === 2 ? 1 : ii === mid - 2 ? 2 : 0); seats.push([ii, jj]); }
        for (let ii = mid + 2; ii < x1; ii++) { F(ii, jj, 1, 1, 12, 'hpew', ii === mid + 2 ? 1 : ii === x1 - 1 ? 2 : 0); seats.push([ii, jj]); }
      }
      break;
    case 'htemple':
      F(mid - 2, 1, 5, 2, 30, 'altar'); clerk = { i: mid + 3, j: 3 }; counter = { i: mid + 3, j: 4 };
      for (const ii of [mid - 4, mid + 4]) F(ii, 1, 1, 1, 30, 'lampstand');
      F(mid - 3, 1, 1, 1, 22, 'candle'); F(mid + 3, 1, 1, 1, 22, 'candle');
      for (let jj = 3; jj < y1; jj += 3) { F(1, jj, 1, 1, 96, 'pillar', 1); F(x1, jj, 1, 1, 96, 'pillar', 1); }
      for (let jj = 6; jj < y1; jj += 2) for (let ii = 3; ii < x1 - 1; ii += 2) { if (ii === mid || ii === mid + 1) continue; F(ii, jj, 1, 1, 3, 'cushion', 1); seats.push([ii, jj]); }
      break;
    case 'hmosque':
      F(mid - 1, 0, 3, 1, 80, 'mihrab'); F(mid + 3, 1, 1, 2, 30, 'minbar'); clerk = { i: mid - 3, j: 3 }; counter = { i: mid - 3, j: 4 };
      for (const ii of [mid - 5, mid + 5]) F(ii, 1, 1, 1, 34, 'lampstand', 2);
      for (let jj = 3; jj < y1; jj += 3) { F(1, jj, 1, 1, 96, 'pillar', 2); F(x1, jj, 1, 1, 96, 'pillar', 2); }
      for (let jj = 6; jj < y1; jj += 2) for (let ii = 3; ii < x1 - 1; ii++) { if (ii === mid) continue; seats.push([ii, jj]); }
      break;
    case 'church':
      F(mid - 1, 1, 3, 1, 20, 'altar', 1); clerk = { i: mid + 3, j: 2 }; counter = { i: mid + 2, j: 3 };
      for (let jj = 4; jj < y1 - 1; jj += 2) { F(2, jj, mid - 3, 1, 14, 'pew'); F(mid + 2, jj, W - mid - 4, 1, 14, 'pew'); seats.push([3, jj + 1]); }
      break;
    case 'mosque': { // 318차: 큰 예배실(왼쪽) · 창살 너머 여성 기도실(오른쪽) · 앞쪽 대리석 현관
      const S = MQ.screen, m = MQ.mid;
      F(m - 1, 0, 3, 1, 90, 'mqmihrab'); F(m + 2, 1, 1, 3, 30, 'mqminbar'); clerk = { i: m, j: 2 }; counter = { i: m, j: 4 };
      F(10, 1, 2, 1, 50, 'mqshelf'); F(15, 1, 1, 1, 26, 'plant'); F(18, 1, 2, 1, 50, 'mqshelf', 1);
      F(S, 1, 1, MQ.hall, 46, 'mqscreen');
      for (const [a, bb] of [[3, 4], [10, 4], [3, 7], [10, 7]]) F(a, bb, 1, 1, 98, 'mqcol');
      F(m - 1, 4, 3, 3, 1, 'mqlamp'); F(15, 4, 3, 3, 1, 'mqlamp', 1);
      F(2, 2, 1, 1, 13, 'mqrehal'); F(11, 5, 1, 1, 13, 'mqrehal'); F(19, 4, 1, 1, 13, 'mqrehal');
      F(1, 8, 1, 1, 2, 'mqchair'); F(19, 7, 1, 1, 2, 'mqchair'); tiles[8 * W + 1] = tiles[7 * W + 19] = TI.block; // 앉은 이가 의자에 가리지 않게 바닥에 깔고, 칸은 막는다
      F(1, 10, 3, 1, 17, 'mqrack', 0); F(8, 10, 3, 1, 17, 'mqrack', 1); F(14, 10, 3, 1, 17, 'mqrack', 2);
      F(1, 12, 1, 2, 30, 'mqwudu'); F(12, 12, 2, 1, 44, 'mqrail'); F(19, 12, 1, 1, 26, 'mqtree'); F(1, 1, 1, 1, 26, 'mqtree');
      seats.push([4, 5], [8, 5], [5, 7], [8, 8], [2, 6], [11, 8], [4, 3], [6, 9]);
      break;
    }
    case 'gurdwara':
      F(mid - 1, 1, 3, 2, 22, 'altar', 2); clerk = { i: mid + 3, j: 2 }; counter = { i: mid + 2, j: 4 };
      for (let jj = 4; jj < y1; jj += 2) seats.push([mid - 2, jj], [mid + 2, jj]);
      break;
    case 'salon':
      for (let ii = 2; ii < W - 3; ii += 2) F(ii, 1, 1, 1, 14, 'salonchair');
      F(W - 4, 4, 2, 1, 22, 'counter', 4); clerk = { i: 3, j: 2 }; counter = { i: 3, j: 3 };
      F(1, y1 - 1, 2, 1, 14, 'sofa');
      break;
    case 'massage':
      for (let jj = 2; jj < y1 - 1; jj += 2) F(2, jj, 3, 1, 8, 'mat', jj);
      F(W - 5, 2, 3, 1, 22, 'counter', 5); clerk = { i: W - 4, j: 1 }; counter = { i: W - 4, j: 3 };
      F(x1, y1 - 1, 1, 1, 12, 'plant');
      break;
    case 'laundry':
      for (let ii = 1; ii < W - 3; ii++) F(ii, 1, 1, 1, 28, 'washer', ii);
      F(W - 3, 3, 1, 2, 22, 'counter', 6); clerk = { i: x1, j: 3 }; counter = { i: W - 4, j: 4 };
      F(2, 4, 3, 1, 12, 'bench');
      break;
    case 'hostel':
      // 172차 호스텔 다인실: 뒤 벽을 따라 2층 침대 셋 · 왼쪽 벽에 둘(침대 사이엔 배낭) · 오른쪽 벽 사물함 · 앞 오른쪽 안내 데스크(직원) · 가운데 작은 탁자
      F(1, 1, 2, 1, 64, 'bunk', 0); F(4, 1, 2, 1, 64, 'bunk', 1); F(7, 1, 2, 1, 64, 'bunk', 2);
      F(3, 1, 1, 1, 12, 'backpack', 0); F(6, 1, 1, 1, 12, 'backpack', 1);
      F(1, 3, 1, 2, 64, 'bunk', 3); F(1, 6, 1, 2, 64, 'bunk', 4); F(1, 5, 1, 1, 12, 'backpack', 2);
      F(x1, 1, 1, 3, 52, 'lockers');
      F(x1 - 2, 6, 3, 1, 24, 'counter', 7); clerk = { i: x1 - 1, j: 5 }; counter = { i: x1 - 1, j: 7 };
      F(4, 4, 1, 1, 16, 'table', 2); seats.push([5, 4], [4, 5]);
      F(x1, y1, 1, 1, 30, 'plant');
      break;
    case 'lobby':
      if (style === 'hlux') {
        // 246차 고급 호텔 로비 (15×11): 긴 대리석 프런트(직원 셋) · 양쪽 큰 야자 화분 · 가운데 긴 융단 · 라운지 소파 넷과 스탠드 · 컨시어지 책상 · 짐수레 · 난초
        F(4, 2, W - 8, 1, 24, 'counter', 7); clerk = { i: mid, j: 1 }; counter = { i: mid, j: 3 };
        F(1, 1, 1, 1, 44, 'potpalm'); F(x1, 1, 1, 1, 44, 'potpalm'); F(2, 1, 1, 1, 42, 'lampstand'); F(x1 - 1, 1, 1, 1, 42, 'lampstand');
        F(mid - 1, 4, 3, y1 - 4, 1, 'rug', 2);
        F(1, 5, 1, 2, 14, 'sofa'); F(1, 8, 1, 2, 14, 'sofa'); F(x1, 5, 1, 2, 14, 'sofa'); F(x1, 8, 1, 2, 14, 'sofa'); seats.push([2, 5], [2, 8], [x1 - 1, 5]);
        F(x1 - 2, y1, 2, 1, 22, 'cdesk'); F(2, y1, 1, 1, 24, 'orchid'); F(x1 - 3, y1, 1, 1, 30, 'luggage');
        break;
      }
      if (style === 'hcheap') {
        // 246차 싼 숙소 로비 (9×8): 작은 창구와 열쇠걸이 · 플라스틱 의자 둘 · 선풍기 · 음료 냉장고 · 시든 화분
        F(2, 2, W - 5, 1, 24, 'counter', 7); clerk = { i: mid, j: 1 }; counter = { i: mid, j: 3 };
        F(x1, 1, 1, 1, 30, 'keyrack'); F(1, 5, 1, 1, 10, 'stool'); F(1, 6, 1, 1, 10, 'stool'); seats.push([2, 5]);
        F(x1, 5, 1, 1, 40, 'cooler'); F(x1, y1, 1, 1, 34, 'fan');
        break;
      }
      // 중급 (12×9): 프런트(직원 둘) · 소파 둘 · 화분 · 스탠드 · 짐수레
      F(3, 2, W - 6, 1, 24, 'counter', 7); clerk = { i: mid, j: 1 }; counter = { i: mid, j: 3 };
      F(1, 5, 1, 2, 14, 'sofa'); F(x1, 5, 1, 2, 14, 'sofa'); F(1, 1, 1, 1, 30, 'plant'); seats.push([2, 5]);
      if (style === 'hmid') { F(x1, 1, 1, 1, 44, 'potpalm'); F(1, 3, 1, 1, 42, 'lampstand'); F(x1 - 1, y1, 1, 1, 30, 'luggage'); }
      break;
    case 'loan':
      // 베스크의 장부 책상 · 장부가 빽빽한 서가 · 쇠 금고 · 노전 자루 · 촛대
      // 84차 보강: 넓힌 방(14×10) — 뒤 벽 가득 장부 · 청동 화로 · 왼쪽 벽 담보 금고 · 빚의 저울 · 지전 수레 · 붉은 융단 · 금 촛대
      F(W - 6, 2, 4, 1, 22, 'ledgerdesk'); clerk = { i: W - 4, j: 1 }; counter = { i: W - 4, j: 3 };
      F(1, 1, W - 7, 1, 58, 'ledgers', 3);
      F(W - 7, 1, 1, 1, 28, 'gkbrazier');
      F(x1, 1, 1, 1, 34, 'safe');
      F(1, 3, 1, 4, 60, 'vaults');
      F(3, 4, 2, 2, 48, 'hscale', 1);
      F(3, 2, 2, 1, 20, 'notestack');
      F(mid - 1, 4, 3, y1 - 4, 1, 'rug', 0);
      F(x1, 3, 1, 1, 40, 'lampstand'); F(x1, 6, 1, 1, 20, 'candle');
      F(1, y1, 1, 1, 18, 'coinsacks', 1); F(2, y1, 1, 1, 14, 'coinsacks', 2); F(x1, y1, 1, 1, 18, 'coinsacks', 1);
      break;
    case 'htax':
      // 212차 15층 재정국 물세 출장소 (자주 오는 창구): 뒤 벽 가운데 재정국 문장 · 양쪽 구석 커다란 물 탱크(계량기) · 물세 장부 서가 · 청동 화로 둘
      //   쇠창살 창구(가운데가 서기) · 왼쪽 벽 물 허가증 서랍 · 물통 · 기다리는 긴 의자 둘 · 번호표 · 낸 물세 자루 · 문 앞까지 융단
      F(1, 1, 2, 2, 74, 'watertank'); F(x1 - 1, 1, 2, 2, 74, 'watertank', 1);
      F(mid - 1, 1, 3, 1, 74, 'lawcrest');
      F(3, 1, 2, 1, 58, 'ledgers', 3); F(mid + 2, 1, 2, 1, 22, 'notestack');
      F(mid - 2, 1, 1, 1, 30, 'gkbrazier'); F(mid + 4, 1, 1, 1, 30, 'gkbrazier', 1);
      F(2, 3, W - 4, 1, 30, 'teller', 2); clerk = { i: mid, j: 2 }; counter = { i: mid, j: 4 };
      F(1, 4, 1, 3, 54, 'poboxes');
      F(2, 4, 1, 1, 40, 'lampstand'); F(x1 - 1, 4, 1, 1, 40, 'lampstand');
      F(mid - 1, 5, 3, y1 - 5, 1, 'rug', 0);
      F(2, 7, 2, 1, 12, 'pew'); F(x1 - 2, 7, 2, 1, 12, 'pew'); seats.push([2, 8], [3, 8], [x1 - 2, 8]);
      F(x1, 5, 1, 1, 14, 'bucket'); F(x1, 6, 1, 1, 14, 'bucket'); F(1, y1, 1, 1, 14, 'bucket');
      F(x1, y1 - 1, 1, 1, 30, 'qticket'); F(x1, y1, 1, 1, 18, 'coinsacks', 1);
      break;
    case 'hration':
      // 212차 14층 배급 창 (빵 굴뚝 마을): 쇠창살 창구 안 배급관 · 뒤 벽 배급 장부 · 반쪽빵 진열장 · 밀가루 궤짝 · 화덕빛 화로 둘
      //   왼쪽 벽 배급 명부 서랍 · 오른쪽 궤짝 더미 · 기다리는 긴 의자 · 번호표 · 등 둘 · 문 앞까지 융단
      F(1, 1, 3, 1, 44, 'crates'); F(mid - 1, 1, 3, 1, 58, 'ledgers', 3); F(x1 - 2, 1, 3, 1, 26, 'pastrycase');
      F(4, 1, 1, 1, 30, 'gkbrazier'); F(x1 - 3, 1, 1, 1, 30, 'gkbrazier', 1);
      F(2, 3, W - 4, 1, 30, 'teller', 2); clerk = { i: mid, j: 2 }; counter = { i: mid, j: 4 };
      F(1, 4, 1, 3, 54, 'poboxes', 1);
      F(2, 4, 1, 1, 40, 'lampstand'); F(x1 - 1, 4, 1, 1, 40, 'lampstand');
      F(mid - 1, 5, 3, y1 - 5, 1, 'rug', 0);
      F(2, 6, 2, 1, 12, 'pew'); seats.push([2, 7], [3, 7]);
      F(x1, 5, 1, 1, 24, 'crates', 1); F(x1, 6, 1, 1, 8, 'baskets'); F(1, y1, 1, 1, 8, 'baskets');
      F(x1, y1 - 1, 1, 1, 30, 'qticket');
      break;
    case 'hbank':
      // 84차 지옥 은행 (리모델링 — 자주 오는 곳): 뒤 벽 가운데 거대한 원형 금고문 · 양옆 청동 화로 · 장부 서가 · 지전 수레 · 쇠 금고
      // 쇠창살 아치 창구 셋(가운데가 말 거는 직원 · 양옆은 world가 세운다) · 왼쪽 벽 대여 금고 · 영혼의 저울 · 검붉은 기둥 넷 · 붉은 융단 · 긴 의자 · 금 촛대
      F(6, 0, 4, 1, 100, 'vaultdoor');
      F(4, 1, 1, 1, 30, 'gkbrazier'); F(11, 1, 1, 1, 30, 'gkbrazier', 1);
      F(1, 1, 3, 1, 62, 'ledgers', 3); F(12, 1, 2, 1, 22, 'notestack'); F(x1, 1, 1, 1, 36, 'safe');
      F(2, 3, W - 4, 1, 30, 'teller', 2); clerk = { i: mid, j: 2 }; counter = { i: mid, j: 4 };
      F(2, 4, 1, 1, 40, 'lampstand'); F(13, 4, 1, 1, 40, 'lampstand');
      F(1, 5, 1, 4, 66, 'vaults');
      F(7, 5, 3, y1 - 5, 1, 'rug', 0); // 문 칸(나가는 문 위 가구는 치운다)에 닿지 않게 한 칸 앞에서 끝
      F(3, 6, 1, 1, 120, 'gkpillar'); F(12, 6, 1, 1, 120, 'gkpillar', 1); F(3, 9, 1, 1, 120, 'gkpillar', 2); F(12, 9, 1, 1, 120, 'gkpillar', 3);
      F(4, 7, 2, 2, 52, 'hscale', 1);
      F(10, 7, 2, 1, 12, 'pew'); F(10, 9, 2, 1, 12, 'pew'); seats.push([10, 8], [11, 8], [10, 10]);
      F(x1, 5, 1, 1, 18, 'coinsacks', 1); F(x1, y1, 1, 1, 14, 'coinsacks', 2);
      break;
    case 'atone':
      // 92차 속죄의 회당 = 영혼 복제 시설: 뒤 벽 제단 · 촛대 · 그 위 천국이 보이는 그림 · 헌금함과 대사제 ·
      //   가운데 줄 원통 복제실 다섯 (가운데가 부활하는 칸 — 문이 열리며 나온다, 양옆은 김 서린 유리 속에 만들어지는 몸) ·
      //   뒤쪽 양옆 관제 책상(심박 화면) · 왼쪽 벽 에틸라 탱크 · 바닥 배관 · 앞쪽 기다리는 긴 의자
      F(mid - 1, 1, 3, 1, 22, 'altar', 3); clerk = { i: mid + 3, j: 2 }; counter = { i: mid + 2, j: 3 };
      F(mid - 3, 1, 1, 1, 22, 'candle'); F(mid + 3, 1, 1, 1, 22, 'candle');
      F(mid, 3, 1, 1, 16, 'offerbox');
      F(2, 1, 4, 1, 34, 'labconsole'); F(W - 6, 1, 4, 1, 34, 'labconsole', 1);
      F(2, 4, W - 4, 1, 1, 'podpipes'); // 바닥 배관 (밟고 지나간다)
      // 93차: 가운데 칸을 없애 좌우 대칭 — 남은 네 칸이 모두 부활 칸 (무작위로 한 칸에서 깨어난다 · 유리 앞문은 장면이 그린다)
      for (const [pi, v] of [[2, 0], [5, 2], [W - 7, 3], [W - 4, 0]] as const) F(pi, 5, 2, 2, 86, 'podshell', v);
      for (const jj of [9, 10]) { F(1, jj, 1, 1, 64, 'ethtank', jj); F(x1, jj, 1, 1, 64, 'ethtank', jj + 1); }
      F(1, 12, 1, 1, 30, 'ethurn'); F(x1, 12, 1, 1, 30, 'ethurn', 1);
      F(mid - 1, 8, 3, 5, 1, 'cosmictile'); // 93차 샤워존: 가운데 통로 — 우주 빛깔 타일 (깨어난 영혼이 걸어와 서면 두 사제가 가루를 뿌린다)
      for (const jj of [11, 12]) { F(3, jj, mid - 5, 1, 12, 'pew'); F(mid + 3, jj, W - mid - 6, 1, 12, 'pew'); seats.push([4, jj], [W - 5, jj]); }
      break;
    case 'rebirth': {
      // 지옥 로비: 현대식 큰 홀. 뒤 벽을 따라 환생 상담 창구 다섯 (칸막이 사이 책상), 창구마다 줄을 세우는 기둥 줄, 아래쪽 대기 의자
      for (let k = 0; k < 5; k++) {
        const i0 = 2 + k * 4;
        F(i0, 2, 3, 1, 24, 'cdesk', k);
        if (k < 4) F(i0 + 3, 1, 1, 2, 44, 'partition');
        F(i0, 4, 1, 4, 12, 'rope'); F(i0 + 2, 4, 1, 4, 12, 'rope');
      }
      clerk = { i: 11, j: 1 }; counter = { i: 11, j: 3 };
      F(22, 0, 5, 1, 56, 'fboard'); // 84차: 뒤 벽의 출발 안내판 (환생선 출발 시각)
      F(W - 8, 2, 6, 6, 6, 'shuttle', 1); // 24차: 로비 오른쪽 끝의 발사장 — 환생할 영혼은 이 우주선을 탄다
      F(2, 11, 4, 1, 12, 'bench'); F(8, 12, 3, 1, 12, 'bench'); F(14, 12, 3, 1, 12, 'bench'); F(18, 11, 3, 1, 12, 'bench');
      F(1, 1, 1, 1, 30, 'plant'); F(x1, 9, 1, 1, 30, 'plant'); F(1, 13, 1, 1, 30, 'plant');
      // 123차 들머리의 반납 창구 (전당포처럼): 문으로 들어서면 오른쪽. 뒤판 · 앞의 계산대와 보안 철창(반납 구멍)을 따로 세운다 —
      // 여직원은 둘 사이(앞판 줄 안쪽)에 서서, 뒤판보다 앞 · 철창보다 뒤에 그려진다
      F(mid + 2, y1 - 3, 4, 1, 104, 'pawnwall'); F(mid + 2, y1 - 2, 4, 1, 104, 'pawnfront'); // 높이: 지붕 밑이 여직원 머리보다 위
      F(mid - 4, y1 - 2, 1, 1, 30, 'plant', 7); F(mid + 7, y1 - 1, 1, 1, 34, 'cooler');
      break;
    }
    case 'terrace': {
      // 천국 환생의 테라스: 구름 위에 뜬 흰 대리석 단 (벽 없음). 뒤쪽 가운데 환생의 문 — 문 안으로 아래 세상의 빛이 비친다.
      // 문 앞에 환생관 루엔, 네 귀퉁이 등불 기둥, 앞쪽 대리석 의자 둘. 앞 가장자리 가운데에서 구름 계단으로 내려간다
      // 24차: 환생의 문 대신 오른쪽 뒤에 우주왕복선 발사대 — 환생하려면 걸어가 탄다. 왼쪽엔 카드 치는 천사 둘
      clerk = { i: mid - 1, j: 3 }; counter = { i: mid - 1, j: 5 };
      F(W - 8, 1, 6, 6, 6, 'shuttle', 0);
      for (const [ii, jj] of [[2, 2], [2, 10], [W - 3, 10], [mid - 4, 1]]) F(ii, jj, 1, 1, 70, 'cpillar', ii + jj);
      F(4, 6, 1, 1, 10, 'cardtable');
      F(3, 13, 2, 1, 12, 'cbench'); F(W - 6, 13, 2, 1, 12, 'cbench');
      // 둥글게 깎은 모서리 (구름 위의 단이라 반듯한 네모가 아니게)
      for (const [ii, jj] of [[W - 2, 1], [W - 3, 1], [W - 2, 2], [1, H - 2], [2, H - 2], [1, H - 3], [W - 2, H - 2], [W - 3, H - 2], [W - 2, H - 3], [W - 4, H - 2], [W - 2, H - 4]]) tiles[jj * W + ii] = TI.void;
      break;
    }
    case 'dtemple': {
      // 69차 12층 지옥 군주의 신전 안 → 308차 다시: 안쪽 끝 단 위 똬리 튼 뿔 군주 · 양쪽에 날개 달린 괴물로 깎은 열두 사도상 · 갈라진 바닥에서 새는 불빛 ·
      //   부러진 기둥 · 무너진 담과 불 켜진 쇠창살 · 일렁이는 화로 여섯 (그림은 temple308.ts — world 가 세운다). 문 옆에 두건 쓴 신전지기
      F(mid - 3, 1, 6, 3, 210, 'dlord');
      for (const [bi, bj] of [[4, 4], [14, 4], [6, 13], [12, 13], [6, 22], [12, 22]] as const) F(bi, bj, 1, 1, 24, 'tbrazier');
      F(mid, 6, 1, 1, 16, 'offerbox');
      for (let n = 0; n < 12; n++) { const side = n % 2 ? 1 : -1, row = Math.floor(n / 2); F(side < 0 ? 3 : W - 4, 7 + row * 3, 1, 1, 96, 'dapost', n); }
      for (const jj of [6, 14, 21]) F(1, jj, 1, 1, 150, 'tpillar'); for (const jj of [9, 17]) F(1, jj, 1, 2, 120, 'truin', 1);
      F(2, 1, 2, 1, 120, 'truin'); F(W - 5, 1, 2, 1, 120, 'truin'); for (const jj of [3, y1]) F(x1, jj, 1, 1, 80, 'tpillar', 1);
      clerk = { i: mid + 3, j: y1 - 1 }; counter = { i: mid + 2, j: y1 - 1 };
      break;
    }
    case 'goatroom': {
      // 32차 지옥 142층 · 염소대왕의 방: 뒤 모서리의 흑요석 단 위, 열두 길 거인이 옥좌에 앉아 문 쪽을 내려다본다.
      // 단 양옆 청동 화로(붉은 불), 쇠사슬 감긴 검붉은 기둥 넷, 문(앞 모서리)에서 단까지 비스듬한 붉은 융단
      clerk = { i: 3, j: 3 }; counter = { i: 7, j: 7 };
      F(1, 1, 5, 5, 16, 'gkdais');
      F(7, 1, 1, 1, 24, 'gkbrazier'); F(1, 7, 1, 1, 24, 'gkbrazier', 1);
      F(10, 1, 1, 1, 236, 'gkpillar', 2); F(1, 10, 1, 1, 236, 'gkpillar', 3);
      F(11, 7, 1, 1, 236, 'gkpillar'); F(7, 11, 1, 1, 236, 'gkpillar', 1);
      F(12, 3, 3, 1, 20, 'xchdesk'); // 33차: 환전상 오볼로의 탁자 (오른쪽 벽가)
      break;
    }
    case 'citytop': {
      // 158차 도시마다 하나의 전망대 — 뒤 두 변은 낮은 벽(그림), 오른쪽 · 앞 두 변은 난간(가구 — 내 몸보다 앞에 그려진다). 앞 가운데는 내려가는 계단
      // 165차: 난간 위 망원경 대신 난간 바로 안쪽 바닥의 '내려다보는 자리'(닳은 발자국 · 난간 쪽 화살) — 거기 서면 몸을 내밀어 바로 밑을 내려다본다 (미끄러질 수 있다)
      const rc0 = (b as { citytop?: string }).citytop ?? 'seoul', nyTop = rc0 === 'nyc', paTop = rc0 === 'paris', dxTop = rc0 === 'dubai' || rc0 === 'baba', rc = nyTop || paTop || dxTop ? 'bkk' : rc0, rail = paTop ? 'ironrail' : rc === 'hk' ? 'piperail' : 'rail', bstyle = rc === 'seoul' ? 0 : rc === 'bkk' ? 10 : 20;
      const looks: [number, number, number][] = rc === 'seoul' ? [[3, y1 - 1, 1], [11, y1 - 1, 1], [x1 - 1, 4, 0], [x1 - 1, 8, 0]] : rc === 'bkk' ? [[3, y1 - 1, 1], [12, y1 - 1, 1], [x1 - 1, 6, 0]] : [[4, y1 - 1, 1], [x1 - 1, 5, 0]];
      for (const [a, bb, v] of looks) F(a, bb, 1, 1, 1, 'lookout', v + bstyle);
      // 167차: 내려가는 계단은 옥상 안쪽의 계단실(콘크리트 상자 · 오른쪽 면에 철문)로 — 난간 끊긴 틈으로 계단이 건물 가장자리 밖으로 삐져나와
      //   '난간 너머로 걸어 나가는' 것처럼 보이던 것. 앞 · 오른쪽 난간은 끊김 없이. 나가는 칸은 계단실 문 앞(mid+1, y1-1)
      F(mid - 1, y1 - 2, 2, 2, 54, 'stairhut', rc === 'seoul' ? 0 : rc === 'bkk' ? 1 : 2);
      F(1, y1, x1 - 1, 1, 28, rail, 1);
      F(x1, 1, 1, y1, 28, rail, 0);
      if (rc === 'seoul') {
        // 하늘마루 전망대: 헬기장 표시(바닥 그림) · 냉각탑 · 붉은 항공등 · 안내 데스크 · 벤치 · 화분
        F(1, 1, 2, 2, 40, 'coolingtower'); F(4, 1, 1, 1, 52, 'avlight'); F(x1 - 1, 1, 1, 1, 52, 'avlight');
        F(9, 2, 3, 1, 22, 'counter', 4); clerk = { i: 10, j: 1 }; counter = { i: 10, j: 3 };
        F(1, 6, 1, 2, 12, 'bench'); F(1, 9, 1, 1, 30, 'plant'); F(12, 9, 1, 1, 30, 'plant');
        seats.push([2, 6], [2, 7]);
      } else if (paTop) {
        // 188차 롱푸앙 지붕 테라스: 함석 바닥(그림은 drawRooftop) · 굴뚝 몸통 셋(붉은 토관) · 작은 바 · 술병 선반 · 올리브 화분 · 둥근 탁자 넷 · 겨울 난로 하나
        F(2, 1, 3, 1, 58, 'wineshelf'); F(5, 2, 5, 1, 24, 'bar'); clerk = { i: 7, j: 1 }; counter = { i: 7, j: 3 };
        F(11, 1, 2, 1, 64, 'chimney'); F(1, 5, 1, 2, 64, 'chimney'); F(12, 5, 1, 1, 58, 'chimney');
        F(1, 1, 1, 1, 30, 'plant', 1); F(1, 9, 1, 1, 30, 'plant', 2);
        F(9, 5, 1, 1, 62, 'pheater');
        for (const [a, bb] of [[3, 6], [6, 8], [10, 8], [4, 9]] as const) { F(a, bb, 1, 1, 20, 'bistro'); seats.push([a + 1, bb]); }
      } else if (dxTop) {
        // 230차 마리나 스카이 라운지: 긴 바(대추 · 카락 차 · 목테일) · 붉은 항공등(마천루 꼭대기) · 야자 화분 · 흰 선베드 · 낮은 탁자 · 물안개 분무 기둥
        F(5, 2, 5, 1, 24, 'bar'); clerk = { i: 7, j: 1 }; counter = { i: 7, j: 3 };
        F(1, 1, 1, 1, 52, 'avlight'); F(x1 - 1, 1, 1, 1, 52, 'avlight');
        F(2, 1, 1, 1, 30, 'potpalm'); F(11, 1, 1, 1, 30, 'potpalm'); F(1, 9, 1, 1, 30, 'potpalm');
        F(10, 4, 1, 2, 12, 'lounger', 0); F(12, 4, 1, 2, 12, 'lounger', 1); F(1, 4, 1, 2, 12, 'lounger', 0);
        for (const [a, bb] of [[4, 6], [7, 8], [10, 8]] as const) { F(a, bb, 1, 1, 20, 'bistro'); seats.push([a + 1, bb]); }
      } else if (nyTop) {
        // 187차 유니언스퀘어 루프톱: 술병 선반 · 긴 바 · 나무 물탱크(뉴욕 옥상의 상징) · 상록수 화분 · 야외 난로 둘 · 둥근 탁자 넷 (야자 · 선베드는 뉴욕 겨울에 맞지 않는다)
        F(2, 1, 3, 1, 58, 'wineshelf'); F(5, 2, 5, 1, 24, 'bar'); clerk = { i: 7, j: 1 }; counter = { i: 7, j: 3 };
        F(11, 1, 2, 2, 74, 'watertank', 2);
        F(1, 1, 1, 1, 30, 'plant', 1); F(1, 9, 1, 1, 30, 'plant', 1);
        F(9, 5, 1, 1, 62, 'pheater'); F(4, 9, 1, 1, 62, 'pheater');
        for (const [a, bb] of [[3, 6], [6, 8], [10, 8], [11, 5]] as const) { F(a, bb, 1, 1, 20, 'bistro'); seats.push([a + 1, bb]); }
      } else if (rc === 'bkk') {
        // 스카이 가든 루프톱 바: 술병 선반 · 긴 바 · 선베드 · 둥근 탁자 · 야자 화분 (바닥은 티크 데크)
        F(2, 1, 3, 1, 58, 'wineshelf'); F(5, 2, 5, 1, 24, 'bar'); clerk = { i: 7, j: 1 }; counter = { i: 7, j: 3 };
        F(1, 1, 1, 1, 30, 'potpalm'); F(11, 1, 1, 1, 30, 'potpalm'); F(1, 9, 1, 1, 30, 'potpalm');
        F(10, 4, 1, 2, 12, 'lounger', 0); F(12, 4, 1, 2, 12, 'lounger', 1);
        for (const [a, bb] of [[3, 6], [6, 8], [10, 8]] as const) { F(a, bb, 1, 1, 20, 'bistro'); seats.push([a + 1, bb]); }
      } else {
        // 텐토이 옥상: 물탱크 둘 · 네온 간판 철골 · 빨랫줄 · 궤짝 · 쓰레기통 — 빨래 너는 할머니
        F(1, 1, 2, 2, 50, 'watertank'); F(1, 4, 2, 2, 50, 'watertank', 1);
        F(8, 1, 5, 1, 120, 'neonframe');
        F(5, 5, 4, 1, 34, 'washline'); clerk = { i: 6, j: 4 }; counter = { i: 6, j: 7 };
        F(1, 8, 1, 1, 18, 'crates'); F(2, 9, 1, 1, 18, 'crates'); F(12, 3, 1, 1, 22, 'bin');
      }
      break;
    }
    case 'myhome': if (b.estate === 'nycroom' || b.estate === 'dubairoom') studioShell(F); else if (b.estate === 'parisroom') atticShell(F); else { homeShell(W, H, F, b.estate === 'paris' ? 2 : b.estate === 'seoul' || b.estate === 'nyc' || b.estate === 'dubai' ? 1 : 0, getLayout()); furnishPlaced(getPlace(), W, H, F); } break; // 188차 파리: 오스만 아파트(돌 발코니 · 무쇠 난간) · 지붕 밑 방 // 187차 뉴욕 스튜디오는 가구가 딸린 원룸 // 56차: 욕실 · 침실 · 테라스 · 59차: 설치한 가구만
    case 'airport': {
      // 47차 공항 출국장 → 87차 넓히고 도시마다 다르게: 뒤 벽 체크인 카운터 줄(칸마다 모니터 · 짐 저울 벨트 · 번호판) · 큰 출발 안내판 ·
      //   왼쪽 벽 무인 발권기 셋 · 줄 가림끈 · 오른쪽 출국 심사대 · 대기 의자 두 줄과 짐 · 짐수레 · 안내 데스크 · 입구의 택시 승강장 표지 ·
      //   도시의 얼굴(서울: 단청 한옥 문 / 방콕: 금관 쓴 수호신 약 상과 난초)
      F(2, 2, 10, 2, 24, 'checkin', apBkk ? 1 : 0); clerk = { i: 6, j: 1 }; counter = { i: 6, j: 4 };
      F(13, 0, 6, 1, 60, 'fboard');
      F(1, 5, 1, 1, 34, 'kiosk', apBkk ? 1 : 0); F(1, 7, 1, 1, 34, 'kiosk', apBkk ? 1 : 0);
      F(3, 5, 3, 1, 14, 'stanchion', apBkk ? 1 : 0); F(8, 5, 3, 1, 14, 'stanchion', apBkk ? 1 : 0);
      F(W - 7, 4, 2, 2, 34, 'immig', apBkk ? 2 : 0); F(W - 4, 4, 2, 2, 34, 'immig', apBkk ? 3 : 1);
      F(W - 5, 0, 4, 1, 78, 'depgate', apBkk ? 1 : apAtt === 'hk' ? 2 : apAtt === 'paris' ? 3 : apAtt === 'nyc' ? 4 : apAtt === 'dubai' ? 5 : apAtt === 'baba' ? 6 : 0); // 174차: 심사대 뒤 출국장 입구 (탑승구로 가는 밝은 통로 · 위의 불 켜진 표지)
      for (const jj of [9, 11]) { F(3, jj, 5, 1, 12, 'bench'); for (let ii = 3; ii < 8; ii++) seats.push([ii, jj]); }
      F(8, 9, 1, 1, 12, 'luggage', 0); F(2, 11, 1, 1, 12, 'luggage', 1);
      if (apBkk) { F(14, 8, 2, 2, 104, 'yakstatue'); F(13, 8, 1, 1, 30, 'orchid'); F(16, 9, 1, 1, 30, 'orchid', 1); }
      else if (apAtt === 'hk') { F(13, 8, 3, 2, 72, 'junkmodel'); F(16, 9, 1, 1, 30, 'plant', 1); } // 113차 홍콩: 붉은 돛 정크선 모형 (빅토리아 항구의 배)
      else if (apAtt === 'paris') { F(13, 8, 3, 2, 26, 'eiffelmodel'); F(16, 9, 1, 1, 30, 'plant', 1); }
      else if (apAtt === 'dubai') { F(13, 8, 3, 2, 60, 'dxmodel'); F(16, 9, 1, 1, 30, 'plant', 1); } // 230차 두바이: 야자 잎 섬 모형
      else if (apAtt === 'nyc') { F(13, 8, 3, 2, 70, 'nycmodel'); F(16, 9, 1, 1, 30, 'plant', 1); } // 187차 뉴욕: 빌딩 숲 모형 (한옥 대문이 서던 것) // 164차 파리: 돌 기단 위 쇠 탑 모형 (철골 격자 · 아래 네 다리 아치)
      else if (apAtt === 'baba') { F(13, 8, 3, 2, 62, 'raftmodel'); F(16, 9, 1, 1, 44, 'potpalm'); } // 311차 바바오요: 발사 통나무 뗏목 위의 물집 모형
      else { F(13, 8, 3, 2, 72, 'hanokgate'); F(16, 9, 1, 1, 30, 'plant', 1); }
      F(18, 9, 3, 1, 24, 'counter', 7); // 안내 데스크
      F(x1, 7, 1, 2, 22, 'trolley'); F(5, y1, 2, 1, 22, 'trolley');
      F(15, y1 - 1, 1, 1, 60, 'taxisign', apBkk ? 1 : apAtt === 'hk' ? 2 : apAtt === 'paris' || apAtt === 'nyc' || apAtt === 'baba' ? 3 : apAtt === 'dubai' ? 4 : 0);
      F(1, y1, 1, 1, 30, apBkk ? 'orchid' : 'plant'); F(x1, y1, 1, 1, 30, 'plant', 1); F(x1, 1, 1, 1, 30, apBkk ? 'orchid' : 'plant', 1);
      // 앞쪽 빈 바닥: 왼쪽 벽 환전소(시세판은 벽에 — drawAirportWalls) · 의자 두 줄 더 · 오른쪽 ATM 둘 · 큰 화분
      F(2, 12, 1, 3, 24, 'counter', 7);
      F(4, 13, 4, 1, 12, 'bench'); for (let ii = 4; ii < 8; ii++) seats.push([ii, 13]);
      F(17, 13, 4, 1, 12, 'bench'); for (let ii = 17; ii < 21; ii++) seats.push([ii, 13]);
      F(x1, 11, 1, 1, 44, 'atm'); F(x1, 12, 1, 1, 44, 'atm');
      F(9, 14, 1, 1, 44, apBkk ? 'potpalm' : 'plant', 1); F(21, 11, 1, 1, 44, apBkk ? 'potpalm' : 'plant');
      break;
    }
    case 'rental': { // 200차 임대 상가: 계약 전엔 빈 가게(이삿짐 상자 · 사다리 · 페인트 통 · 임대 안내판 · CENTRAUM 직원) · 계약하면 주인이 놓은 상가 가구 · 고른 직원
      const r = rentalOf(b.rent);
      rentOwner = r?.owned ? r.ownerNet : null;
      if (!r?.owned) {
        F(1, 1, 1, 1, 22, 'movebox'); F(2, 1, 1, 1, 22, 'movebox'); F(x1, 1, 1, 1, 22, 'movebox'); F(1, 4, 1, 1, 60, 'ladder');
        F(x1, y1 - 1, 1, 1, 14, 'bucket'); F(mid + 2, y1 - 1, 1, 1, 40, 'leaseboard', 1); F(3, 3, 5, 4, 1, 'rug', 2);
        clerk = { i: mid, j: 3 }; counter = { i: mid, j: 5 }; staff = centraumLook(Math.floor(Math.random() * 1000));
      } else {
        const placed = (r.shop.place ?? {}) as Record<string, [number, number]>;
        const taken = furnishPlaced(placed, W, H, F, true);
        if (r.shop.staff) {
          staff = staffLook(r.shop.staff, b.i0 + b.j0);
          const ct = taken.find((t) => t.kind === 'counter');
          const free = (ci: number, cj: number) => ci >= 1 && cj >= 1 && ci < W - 1 && cj < H - 1 && !taken.some((t) => t.h > 2 && ci >= t.i && ci < t.i + t.w && cj >= t.j && cj < t.j + t.d);
          const spots: [number, number][] = ct ? [[ct.i + Math.floor(ct.w / 2), ct.j - 1], [ct.i + Math.floor(ct.w / 2), ct.j + 1], [ct.i - 1, ct.j]] : [];
          spots.push([mid, 3], [mid - 2, 3], [mid + 2, 4], [3, 3]);
          const s = spots.find(([ci, cj]) => free(ci, cj)) ?? [mid, 3];
          clerk = { i: s[0], j: s[1] }; counter = ct && s[1] === ct.j - 1 ? { i: s[0], j: ct.j + 1 } : { i: s[0], j: s[1] + 1 };
        } else noClerk = true;
      }
      break;
    }
    case 'centraum': { // 200차 CENTRAUM 분양 사무소: 뒤 벽 가득 남색 판(글자 · 도시 · 구호) · 오른쪽 벽 약도 판 · 가운데 상담 책상 · 왼쪽 벽 팸플릿 꽂이 · 기다리는 소파 · 화분
      F(2, 1, 8, 1, 86, 'centraumwall'); F(11, 1, 4, 1, 62, 'citymapboard');
      F(4, 6, 8, 4, 1, 'rug', 2);
      F(6, 4, 4, 1, 22, 'agentdesk'); clerk = { i: 8, j: 3 }; counter = { i: 8, j: 5 };
      F(7, 5, 1, 1, 14, 'chair', 1); F(9, 5, 1, 1, 14, 'chair', 1); seats.push([7, 5], [9, 5]);
      F(1, 3, 1, 3, 44, 'brochures');
      F(x1, 6, 1, 3, 14, 'homesofa', 1); F(x1 - 1, 7, 1, 1, 10, 'ctable'); seats.push([x1, 7]);
      F(1, 1, 1, 1, 44, 'potpalm'); F(x1, y1, 1, 1, 44, 'potpalm'); F(1, y1, 1, 1, 24, 'orchid'); F(x1, 3, 1, 1, 46, 'lamp');
      staff = centraumLook(Math.floor(Math.random() * 1000));
      break;
    }
    case 'thome': { // 200차 쌍둥이네 오두막: 구름 침대 둘 · 장난감 상자 · 그림 이젤 · 낮은 탁자와 작은 의자 둘 · 깔개 · 장난감 선반
      F(W - 4, 1, 2, 3, 12, 'cbed'); F(W - 7, 1, 2, 3, 12, 'cbed');
      F(1, 1, 2, 1, 18, 'toybox'); F(4, 1, 2, 1, 34, 'drawers', 0);
      F(3, 4, 5, 4, 1, 'rug', 4); F(4, 5, 2, 1, 14, 'table', 2); F(4, 6, 1, 1, 10, 'chair'); F(5, 6, 1, 1, 10, 'chair', 1);
      F(1, 4, 1, 1, 40, 'kiddraw'); F(1, 6, 1, 1, 40, 'kiddraw', 1);
      F(x1, 6, 1, 1, 30, 'plant'); F(1, y1, 1, 1, 40, 'lamp'); F(x1, y1, 1, 1, 18, 'toybox', 1);
      clerk = { i: 6, j: 3 }; counter = { i: 6, j: 4 };
      break;
    }
    case 'hhome': { // 47차: 천국에서 산 가구가 놓인다. 침대를 안 샀으면 구름 침대 하나 (여기서 잔다)
      // 59차: 내 집과 같은 뼈대 — 뒤 벽 가운데 욕실(샤워 · 세면대 · 변기) · 오른쪽 뒤 침실 · 오른쪽 앞 구름 테라스. 둥근 하늘 창은 벽에 (drawRoom)
      homeShell(W, H, F, 1, getLayout());
      const placed = getPlace(), taken = furnishPlaced(placed, W, H, F); // 59차: 가구 설치에서 놓은 것만
      void taken; // 251차: 침대를 놓지 않았을 때 저절로 깔리던 구름 침대는 걷었다 — 오두막엔 처음부터 1인용 간이 침대(가구)가 놓이고, 팔거나 철거하면 정말 없다
      break;
    } // 35차: 산 가구가 저절로 놓인다 (직원 없음)
    case 'dojo': {
      // 45차 도장: 바닥 매트 넷 · 샌드백 줄 · 거울 · 앞쪽 관장 자리 (무에타이는 샌드백, 태권도는 매트 위 발차기)
      F(W - 5, y1 - 2, 3, 1, 22, 'counter', 6); clerk = { i: W - 4, j: y1 - 3 }; counter = { i: W - 4, j: y1 - 1 };
      if (b.ec) { F(1, 1, 4, 1, 58, 'machrack'); for (let n = 0; n < 3; n++) F(5 + n, 1, 1, 1, 52, 'canepost', n); } // 311차 몬투비오 마체테 검술장: 칼 걸이 · 베어 넘길 사탕수수 묶음
      else for (let n = 0; n < 4; n++) F(1 + n * 2, 1, 1, 1, 64, 'punchbag', n);
      F(2, 4, 5, 5, 1, 'rug', 5); // 넓은 수련 매트 한 장
      F(x1, 1, 1, 1, 30, 'rope'); F(x1, 3, 1, 1, 20, 'towels'); F(9, 1, 2, 1, 24, 'dumbbells');
      seats.push([3, 5], [6, 5], [3, 8]);
      break;
    }
    case 'suite': {
      // 257차 특급호텔 객실 (선업 투숙권): 내 집과 같은 뼈대(욕실 · 침실 · 테라스) 위에 — 킹 침대와 협탁 둘 · 와인장 · 괘종시계 · 창가 식탁 ·
      //   큰 화면 앞 소파와 융단 · 거울 · 옷장 · 난초와 야자 화분. 직원은 없다 (프런트는 지나쳐 왔다)
      homeShell(W, H, F, 1);
      F(1, 1, 1, 2, 60, 'wineshelf'); F(2, 1, 2, 1, 34, 'drawers', 2); F(4, 1, 1, 1, 48, 'lamp'); F(6, 1, 1, 1, 74, 'grandclock'); F(7, 1, 1, 1, 30, 'orchid');
      F(5, 3, 2, 1, 16, 'table', 4); F(5, 4, 1, 1, 12, 'chair'); F(6, 4, 1, 1, 12, 'chair', 1);
      F(1, 5, 1, 3, 24, 'flattv', 1); F(4, 5, 1, 3, 14, 'homesofa', 1); F(3, 6, 1, 1, 12, 'ctable'); F(2, 5, 3, 3, 1, 'rug', 1); F(1, 4, 1, 1, 48, 'lamp');
      F(16, 1, 2, 3, 16, 'kbed', 1); F(15, 1, 1, 1, 20, 'nightstand'); F(x1, 1, 1, 1, 20, 'nightstand'); F(x1, 4, 1, 2, 58, 'wardrobe'); F(14, 4, 1, 1, 46, 'mirror');
      F(1, y1 - 1, 1, 1, 44, 'potpalm'); F(8, y1 - 1, 1, 1, 30, 'orchid', 1);
      break;
    }
    case 'condo': {
      // 45차 아파트·콘도 한 집 · 56차 구조: 욕실 · 침실 · 테라스가 나뉜 집 (사람은 없다). 건물마다 테라스와 색이 조금 다르다
      const hv = Math.abs(hashStr(name || String(k))) % 2;
      homeShell(W, H, F, hv);
      F(1, 1, 3, 1, 24, 'kitchen', 1); F(4, 1, 1, 1, 56, 'fridge'); F(6, 1, 2, 1, 34, 'drawers', 2); // 59차: 진열장 → 흰 서랍장
      F(5, 3, 2, 1, 16, 'table', 4); F(5, 4, 1, 1, 12, 'chair'); F(6, 4, 1, 1, 12, 'chair', 1);
      F(1, 5, 1, 3, 24, 'flattv', 1); F(4, 5, 1, 3, 14, 'homesofa', hv); F(3, 6, 1, 1, 12, 'ctable'); F(2, 5, 3, 3, 1, 'rug', 2 + hv); F(1, 4, 1, 1, 48, 'lamp');
      F(16, 1, 2, 3, 16, 'kbed', hv); F(15, 1, 1, 1, 20, 'nightstand'); F(x1, 4, 1, 2, 58, 'wardrobe'); F(14, 4, 1, 1, 46, 'mirror');
      F(1, y1 - 1, 1, 1, 12, 'plant'); F(8, y1 - 1, 1, 1, 12, 'plant', 1);
      break;
    }
    case 'arcade':
      // 35차 오락실: 뒤 벽을 따라 게임기 줄 · 왼쪽 벽 인형 뽑기 둘 · 가운데 에어하키 · 앞쪽 리듬 발판 · 동전 바꾸는 계산대
      for (let n = 0; n < 6; n++) F(1 + n, 1, 1, 1, 44, 'arcadecab', n);
      F(1, 4, 1, 1, 50, 'claw', 0); F(1, 6, 1, 1, 50, 'claw', 1);
      F(4, 5, 2, 1, 14, 'airhockey'); F(8, 5, 2, 2, 3, 'ddr');
      F(W - 4, 2, 2, 1, 24, 'counter', 5); clerk = { i: W - 3, j: 1 }; counter = { i: W - 3, j: 3 };
      break;
    case 'furnshop':
      F(W - 5, 2, 3, 1, 24, 'counter', 3); clerk = { i: W - 4, j: 1 }; counter = { i: W - 4, j: 3 };
      furnishShowroom(W, H, F);
      break;
    case 'home': {
      if (hAge === 3) {
        // 37차 지금의 집: 달동네 단칸방 — 장판, 개어 둔 이불, 식은 밥상, 브라운관 TV, 자개 옷장, 낡은 냉장고. 아무도 없다
        F(1, 1, 1, 2, 58, 'wardrobe'); F(3, 1, 2, 1, 32, 'drawers', 3); F(6, 1, 1, 1, 56, 'fridge'); // 59차: 옛집 소나무 서랍장
        F(x1, 3, 1, 1, 26, 'tv'); F(4, 4, 1, 1, 10, 'lowtable'); F(1, 4, 2, 3, 4, 'futon');
        F(7, 1, 2, 1, 24, 'gasrange'); // 88차: 부엌 한켠 (가스레인지 · 과일바구니의 아보카도 · 벽의 프라이팬)
        F(x1, 5, 1, 1, 46, 'mirror'); F(x1, y1, 1, 1, 12, 'plant', 1);
      } else if (hAge === 0) {
        // 34차 놀이터 (해 질 녘): 그네 둘(하나에 유내) · 미끄럼틀 · 시소 · 정글짐 · 벤치 · 가로등
        F(2, 2, 4, 1, 46, 'swing'); F(8, 2, 2, 3, 40, 'slide'); F(8, 7, 3, 1, 12, 'seesaw'); F(2, 6, 2, 2, 34, 'jungle');
        F(2, y1 - 1, 2, 1, 14, 'pbench'); F(x1, 5, 1, 1, 92, 'plamp');
        clerk = { i: 3, j: 2 }; counter = { i: 3, j: 4 };
      } else if (hAge === 1) {
        // 34차 동네 미용실: 거울 앞 의자 둘(하나엔 보자기 쓴 손님) · 둥근 머리 말리개 · 머리 감는 곳 · 대기 소파와 잡지 탁자 — 유내는 손님 옆에 서서 자른다
        F(2, 1, 1, 1, 14, 'salonchair', 9); F(4, 1, 1, 1, 14, 'salonchair'); F(6, 1, 1, 1, 40, 'hooddryer');
        F(x1, 3, 1, 2, 22, 'washbasin'); F(1, y1 - 1, 2, 1, 14, 'sofa'); F(3, y1 - 1, 1, 1, 12, 'table', 2); F(x1, y1 - 1, 1, 1, 12, 'plant');
        clerk = { i: 3, j: 1 }; counter = { i: 3, j: 3 };
      } else {
        // 34차 진료실: 의사 없는 책상(모니터·차트) · 빈 환자 의자 · 커튼 친 진찰대(구겨진 담요) · 링거대 · 약장 — 유내는 의자에 앉아 이쪽을 본다
        F(5, 1, 3, 1, 24, 'mdesk'); F(6, 2, 1, 1, 12, 'chair'); F(1, 4, 1, 2, 16, 'bed', 1); F(2, 3, 1, 1, 52, 'ivstand');
        F(x1, 3, 1, 2, 44, 'shelf', 7); F(3, 3, 1, 1, 12, 'chair', 1);
        clerk = { i: 3, j: 3 }; counter = { i: 4, j: 5 };
      }
      break;
    }
    case 'ysalon':
      // 40차 유내 미용실: 회상 속 미용실과 같은 자리에 같은 것들 — 거울 앞 의자 둘(하나엔 보자기 쓴 손님) · 머리 말리개 · 머리 감는 곳 · 소파와 잡지 탁자
      // 308차 다시 꾸밈: 전구 거울 셋 앞에 거울을 보는 의자 셋(첫 자리엔 진짜 손님이 앉는다 — world.ts) · 머리 감는 곳 · 도구 수레 · 샴푸 선반 · 왼쪽 벽 소파 · 입구 오른쪽 접수 카운터
      for (const [k, ii] of [2, 4, 6].entries()) { F(ii, 1, 1, 1, 66, 'svanity', k === 0 ? 1 : 0); F(ii, 2, 1, 1, 24, 'schair', k === 0 ? 1 : 0); F(ii, 2, 1, 1, 38, 'schairb', k === 0 ? 1 : 0); }
      F(5, 2, 1, 1, 26, 'strolley'); F(x1, 1, 1, 2, 22, 'washbasin');
      F(1, 2, 1, 2, 50, 'sshelf', 2); F(1, y1 - 2, 1, 2, 27, 'slounge'); F(2, y1, 1, 1, 12, 'table', 2);
      F(6, y1 - 2, 3, 1, 22, 'scounter'); F(x1, y1, 1, 1, 12, 'plant'); F(3, y1, 1, 1, 46, 'spole');
      clerk = { i: 3, j: 2 }; counter = { i: 3, j: 4 };
      break;
    case 'gym': {
      // 19차 헬스장: 거울 벽 앞 덤벨 걸이 · 러닝머신 줄 · 벤치 프레스 · 스쿼트 랙 · 샌드백 · 요가 매트 · 안내 데스크(트레이너)
      F(W - 5, y1 - 2, 3, 1, 22, 'counter', 4); clerk = { i: W - 4, j: y1 - 3 }; counter = { i: W - 4, j: y1 - 1 };
      F(2, 1, 4, 1, 24, 'dumbbells');
      for (let n = 0; n < 3; n++) F(1, 3 + n * 2, 2, 1, 26, 'treadmill', n);
      F(7, 1, 2, 2, 60, 'squatrack');
      F(5, 4, 2, 1, 20, 'benchpress'); F(8, 5, 2, 1, 20, 'benchpress', 1);
      F(x1, 1, 1, 1, 64, 'punchbag'); F(x1, 3, 1, 1, 64, 'punchbag', 1);
      F(5, 7, 2, 1, 2, 'mat'); F(8, 7, 2, 1, 2, 'mat', 1);
      seats.push([4, 6], [9, 3], [6, 8]);
      break;
    }
    case 'boxing': {
      // 259차 복싱클럽: 가운데 링(캔버스 · 코너 기둥 넷 · 로프 세 줄) · 왼쪽 벽 샌드백 줄 · 오른쪽 덤벨 걸이와 매트 · 뒤쪽 안내 데스크(코치)
      F(W - 5, y1 - 2, 3, 1, 22, 'counter', 4); clerk = { i: W - 4, j: y1 - 3 }; counter = { i: W - 4, j: y1 - 1 };
      F(4, 2, 5, 5, 8, 'ring');
      for (let n = 0; n < 3; n++) F(1, 2 + n * 2, 1, 1, 64, 'punchbag', n % 2);
      F(10, 1, 3, 1, 24, 'dumbbells'); F(x1, 3, 1, 1, 64, 'punchbag', 1);
      F(10, 5, 2, 1, 2, 'mat'); F(10, 7, 2, 1, 2, 'mat', 1);
      seats.push([3, 8], [9, 3], [7, 8]);
      break;
    }
    case 'dept': {
      // 22차 백화점: 넓은 대리석 홀 — 뒤 벽을 따라 명품 진열장, 왼쪽 화장품 매대 줄, 오른쪽 옷걸이 숲과 거울,
      // 가운데 분수 대신 화분 섬과 쉬는 소파, 안내 데스크(점원). 앞쪽 가운데가 입구
      F(1, 1, 7, 1, 56, 'shelf', 8); F(9, 1, 8, 1, 60, 'display', 2); F(18, 1, W - 19, 1, 56, 'shelf', 3);
      for (let jj = 4; jj <= 12; jj += 4) { F(2, jj, 3, 1, 24, 'counter', jj); F(2, jj + 1, 1, 1, 34, 'mirror'); }
      for (let jj = 4; jj <= 13; jj += 3) for (const ii of [W - 7, W - 4]) F(ii, jj, 1, 2, 34, 'rack', ii + jj);
      F(x1, 3, 1, 1, 50, 'mirror'); F(x1, 9, 1, 1, 50, 'mirror');
      F(mid - 2, 6, 1, 1, 40, 'plant', 1); F(mid + 1, 6, 1, 1, 40, 'plant', 2); F(mid - 2, 9, 1, 1, 40, 'plant', 3); F(mid + 1, 9, 1, 1, 40, 'plant', 4);
      F(mid - 1, 7, 2, 1, 14, 'sofa'); F(mid - 1, 9, 2, 1, 14, 'sofa', 1);
      F(8, 5, 2, 1, 18, 'island', 2); F(8, 10, 2, 1, 18, 'island', 5); F(W - 11, 5, 2, 1, 18, 'island', 3); F(W - 11, 10, 2, 1, 18, 'island', 6);
      F(mid + 3, y1 - 3, 3, 1, 22, 'counter', 9); clerk = { i: mid + 4, j: y1 - 4 }; counter = { i: mid + 4, j: y1 - 2 };
      F(mid - 4, y1, 1, 1, 8, 'baskets');
      seats.push([mid - 1, 8], [mid, 8], [6, 7], [W - 9, 8], [10, 14], [W - 12, 14], [mid - 3, 12], [mid + 3, 12]);
      break;
    }
    case 'hardware':
      // 38차 철물점: 뒤 벽 구멍판에 걸린 공구 · 페인트 깡통 선반 · 계산대(주인) / 왼쪽 벽 목재·파이프 거치대와 사다리 /
      // 가운데 수리 작업대(바이스 · 그라인더 · 고치던 칼)와 나사통 진열대 / 오른쪽 벽 밧줄·사슬·호스 감개, 빗자루 통 / 빨간 공구함
      F(1, 1, 5, 1, 54, 'pegboard'); F(6, 1, 2, 1, 50, 'paintshelf');
      F(8, 2, 3, 1, 22, 'counter', 8); clerk = { i: 9, j: 1 }; counter = { i: 9, j: 3 };
      F(1, 3, 1, 3, 46, 'lumber'); F(1, 6, 1, 1, 52, 'ladder');
      F(3, 4, 3, 1, 20, 'workbench'); F(3, 6, 3, 1, 30, 'binshelf');
      F(x1, 4, 1, 2, 50, 'ropespool'); F(x1, y1 - 1, 1, 1, 30, 'brooms'); F(7, 5, 1, 1, 24, 'toolchest');
      F(mid - 1, y1, 1, 1, 8, 'baskets');
      break;
    default:
      if (style === 'watch' || style === 'jewel' || style === 'optic') {
        // 120차 시계점 · 보석점 · 안경점: 뒤 벽 유리 진열장(조명) · 놋쇠 띠 유리 계산대 · 가운데 유리 진열대 둘 · 왼쪽 벽 괘종시계(보석 = 목걸이 흉상 · 안경 = 검안 의자)와 수리 작업대 · 벨벳 의자
        const gv = style === 'jewel' ? 1 : style === 'optic' ? 2 : 0;
        F(1, 1, 5, 1, 56, 'wallcase', gv); F(6, 2, 3, 1, 22, 'vitrine', gv | 16); clerk = { i: 7, j: 1 }; counter = { i: 7, j: 3 };
        F(3, 4, 2, 1, 20, 'vitrine', gv); F(3, 6, 2, 1, 20, 'vitrine', gv);
        F(1, 3, 1, 1, gv === 0 ? 66 : gv === 1 ? 46 : 30, gv === 0 ? 'grandclock' : gv === 1 ? 'jbust' : 'eyetest');
        F(1, 5, 1, 2, 26, 'watchbench'); F(x1, 4, 1, 1, 22, 'vchair', gv === 1 ? 1 : 0);
        seats.push([8, 5], [5, 4]);
        break;
      }
      if (style === 'dispensary') {
        // 120차 대마 가게 (방콕): 뒤 벽 유리 병 진열장 · 유리 계산대(병 · 저울) · 가운데 진열대 · 왼쪽 벽 소파 · 벨벳 의자
        F(1, 1, 5, 1, 56, 'wallcase', 3); F(6, 2, 3, 1, 22, 'vitrine', 3 | 16); clerk = { i: 7, j: 1 }; counter = { i: 7, j: 3 };
        F(3, 4, 2, 1, 20, 'vitrine', 3); F(1, 4, 1, 2, 14, 'sofa'); F(x1, 4, 1, 1, 22, 'vchair', 0);
        seats.push([8, 5], [5, 5]);
        break;
      }
      if (style === 'tailor') {
        // 120차 양복점: 뒤 벽 원단 칸장 · 재단 탁자(주인) · 시침질한 재킷 · 다 지은 정장 마네킹 · 왼쪽 벽 정장 걸이 · 재봉틀 · 거울
        F(1, 1, 5, 1, 56, 'fabricwall'); F(6, 2, 3, 1, 22, 'cuttable'); clerk = { i: 7, j: 1 }; counter = { i: 7, j: 3 };
        F(3, 4, 1, 1, 48, 'dressform', 0); F(3, 6, 1, 1, 48, 'dressform', 1); F(1, 4, 1, 3, 46, 'suitrack');
        F(x1, 4, 1, 1, 24, 'sewing'); F(x1, 6, 1, 1, 50, 'mirror');
        seats.push([8, 5], [5, 5]);
        break;
      }
      if (style === 'boutique') {
        // 120차 옷 가게: 뒤 벽 · 왼쪽 벽 옷걸이(위 선반의 개어 둔 옷 · 가방) · 개어 둔 옷 탁자 · 마네킹 둘 · 옷걸이 · 탈의실
        const bag = ['bag', 'shoes', 'leather', 'fashion_accessories'].includes(kindOf(b)) ? 1 : 0;
        F(1, 1, 5, 1, 50, 'wallrack', bag); F(W - 5, 2, 3, 1, 22, 'counter', 8); clerk = { i: W - 4, j: 1 }; counter = { i: W - 4, j: 3 };
        F(1, 3, 1, 4, 50, 'wallrack', bag); F(3, 4, 2, 1, 18, 'island', 1); F(3, 6, 1, 1, 50, 'dressform', 2); F(4, 6, 1, 1, 50, 'dressform', 2);
        F(x1, 4, 1, 2, 34, 'rack', 2); F(x1, 6, 1, 1, 62, 'fitting', bag);
        seats.push([8, 4], [5, 5]);
        break;
      }
      if (style === 'gadget') {
        // 120차 전자 · 휴대폰 · 컴퓨터 가게: 뒤 벽 액세서리 벽(불 띠) · 계산대 · 체험 탁자 둘(휴대폰 · 태블릿 / 노트북) · 유리 진열탑
        const kk = kindOf(b), lap = kk === 'computer' ? 1 : 0;
        F(1, 1, 5, 1, 56, 'phonewall'); F(W - 5, 2, 3, 1, 22, 'counter', 8); clerk = { i: W - 4, j: 1 }; counter = { i: W - 4, j: 3 };
        F(2, 4, 3, 1, 18, 'phonetable', lap); F(2, 6, 3, 1, 18, 'phonetable', kk === 'electronics' ? 1 - lap : lap); F(x1, 4, 1, 1, 50, 'tower');
        seats.push([5, 5], [8, 5]);
        break;
      }
      if (style === 'travel') {
        // 120차 여행사: 상담 책상 둘(모니터) · 손님 의자 · 왼쪽 벽 팸플릿 꽂이와 소파 · 지구본 (벽: 세계 지도 · 바다 · 산 포스터)
        F(2, 2, 3, 1, 22, 'agentdesk'); F(6, 2, 3, 1, 22, 'agentdesk'); clerk = { i: 7, j: 1 }; counter = { i: 7, j: 3 };
        F(3, 3, 1, 1, 14, 'chair', 1); F(6, 3, 1, 1, 14, 'chair', 1); F(1, 4, 1, 2, 44, 'brochures'); F(1, 6, 1, 2, 14, 'sofa'); F(x1, 4, 1, 1, 30, 'globe');
        seats.push([5, 5], [8, 5]);
        break;
      }
      // 19차 손질: 뒤 벽·왼쪽 벽 진열장, 가운데 진열 탁자 둘과 옷걸이, 거울, 입구 매트 앞 장바구니, 계산대(금전등록기)
      F(W - 5, 2, 3, 1, 22, 'counter', 8); clerk = { i: W - 4, j: 1 }; counter = { i: W - 4, j: 3 };
      F(1, 1, W - 6, 1, 46, 'shelf', 8);
      if (y1 - 2 > 3) F(1, 3, 1, y1 - 4, 40, 'shelf', 5);
      F(3, 4, 2, 1, 18, 'island', 1); if (y1 > 6) F(3, 6, 2, 1, 18, 'island', 4);
      F(W - 4, 5, 1, 2, 34, 'rack', 2);
      F(x1, y1 - 1, 1, 1, 50, 'mirror');
      F(mid - 1, y1, 1, 1, 8, 'baskets');
      break;
  }
  // 25차: 방마다 손때 묻은 살림을 더한다 — 빈 바닥에만, 드나드는 길(문 → 창구 · 자리)을 막지 않을 때만
  const DECOR: Record<string, [number, number, number, number, number, string, number?][]> = {
    mart: [[x1, 1, 1, 1, 20, 'crates', 1], [1, y1, 1, 1, 10, 'bin']],
    pharmacy: [[1, y1, 1, 1, 10, 'bin'], [x1, 3, 1, 1, 34, 'cooler']],
    food: [[1, 1, 1, 1, 20, 'crates', 2], [x1, 1, 1, 1, 34, 'cooler'], [1, y1, 1, 1, 10, 'bin'], [x1, y1 - 1, 1, 1, 34, 'fan']],
    cafe: [[x1, 1, 1, 1, 42, 'lamp'], [x1, y1, 1, 1, 10, 'bin'], [1, 2, 3, 3, 1, 'rug', 2]],
    bar: [[1, 1, 1, 1, 22, 'crates', 3], [x1, 1, 1, 1, 22, 'crates', 4], [x1, y1, 1, 1, 10, 'bin']],
    bank: [[1, y1, 1, 1, 18, 'umbrella'], [x1, 1, 1, 1, 34, 'cooler'], [2, 5, 4, 3, 1, 'rug', 3]],
    clinic: [[x1, 1, 1, 1, 22, 'tv'], [x1, y1 - 1, 1, 1, 34, 'cooler'], [1, y1, 1, 1, 10, 'bin']],
    temple: [[mid - 1, y1, 1, 1, 1, 'shoes'], [mid + 1, y1, 1, 1, 1, 'shoes', 1], [1, y1 - 1, 1, 1, 34, 'fan']],
    cn: [[1, y1 - 1, 1, 1, 34, 'fan'], [x1, y1, 1, 1, 30, 'plant']], // 164차: 홍콩 사원은 신을 벗지 않는다
    kr: [[mid - 1, y1, 1, 1, 1, 'shoes'], [mid + 1, y1, 1, 1, 1, 'shoes', 1], [x1, y1, 1, 1, 30, 'plant']], // 164차: 법당 앞 섬돌에 벗어 둔 신
    // 83차 보강: 모스크 — 미흐랍 · 청록 띠 기둥 넷 · 금 촛대 · 화분 / 구르드와라 — 가운데 융단 길 · 흰 기둥 · 촛대 · 화분 · 선풍기
    // 318차: 모스크의 세간은 방을 짤 때 모두 놓는다
    gurdwara: [[mid - 1, y1, 1, 1, 1, 'shoes', 1], [mid + 1, y1, 1, 1, 1, 'shoes'], [mid - 1, 3, 3, Math.max(1, y1 - 4), 1, 'rug', 0], [mid - 3, 1, 1, 1, 34, 'lampstand'], [mid + 2, 1, 1, 1, 22, 'candle'], [1, 3, 1, 1, 96, 'pillar'], [x1, 3, 1, 1, 96, 'pillar'], [1, 1, 1, 1, 30, 'plant'], [x1, 1, 1, 1, 30, 'plant'], [1, y1 - 1, 1, 1, 34, 'fan']],
    // 83차 보강: 교회 — 제단 곁 촛대 둘 · 화분 / 도장 — 거울 · 물통 냉장고 · 신발 · 대기 벤치
    church: [[mid - 3, 1, 1, 1, 34, 'lampstand'], [mid + 2, 1, 1, 1, 34, 'lampstand'], [1, 1, 1, 1, 30, 'plant'], [x1, y1, 1, 1, 30, 'plant']],
    dojo: [[x1, 5, 1, 1, 50, 'mirror'], [x1, 7, 1, 1, 34, 'cooler'], [mid - 1, y1, 1, 1, 1, 'shoes'], [mid + 1, y1, 1, 1, 1, 'shoes', 1], [1, y1, 3, 1, 12, 'bench'], [1, y1 - 2, 1, 1, 34, 'fan']],
    salon: [[x1, 1, 1, 1, 18, 'towels'], [x1, y1, 1, 1, 10, 'bin'], [1, y1 - 2, 1, 1, 34, 'fan']],
    massage: [[x1, 1, 1, 1, 18, 'towels'], [1, 1, 1, 1, 42, 'lamp'], [x1, 4, 1, 1, 34, 'fan'], [mid - 1, y1, 1, 1, 1, 'shoes'], [mid + 1, y1, 1, 1, 1, 'shoes', 1], [mid - 1, 1, 1, 1, 20, 'candle'], [1, y1 - 1, 1, 1, 40, 'towelrack'], [x1, y1 - 1, 1, 1, 30, 'plant']], // 84차: 향초 · 수건걸이 · 화분
    laundry: [[1, y1, 1, 1, 14, 'baskets'], [x1, 1, 1, 1, 10, 'bin'], [x1, y1, 1, 1, 34, 'fan']],
    lobby: [[x1, 1, 1, 1, 18, 'umbrella'], [1, y1, 1, 1, 42, 'lamp'], [3, 4, W - 6, 2, 1, 'rug', 0], [x1, y1, 1, 1, 22, 'tv']],
    hmid: [[1, y1, 1, 1, 42, 'lamp'], [3, 4, W - 6, 2, 1, 'rug', 0], [x1, y1 - 2, 1, 1, 18, 'umbrella']],
    hcheap: [[1, y1, 1, 1, 10, 'bin'], [x1 - 1, y1, 1, 1, 22, 'tv']],
    loan: [[1, y1, 1, 1, 10, 'bin']],
    // 84차 보강: 속죄의 회당 — 가운데 붉은 융단 · 금 촛대 · 청동 화로 / 지옥 로비 — 출발 안내판 · 번호표 · 물 · 화분 / 천국 성소 — 융단 길 · 화분 · 기도 깔개
    atone: [[1, y1 - 1, 1, 1, 28, 'gkbrazier'], [x1, y1 - 1, 1, 1, 28, 'gkbrazier', 1]], // 92차: 촛대 · 화로는 앞쪽으로, 뒤는 관제 책상 · 93차: 융단 자리는 샤워존
    rebirth: [[6, 9, 1, 1, 110, 'pillar'], [12, 9, 1, 1, 110, 'pillar'], [18, 9, 1, 1, 110, 'pillar'], [1, 10, 6, 3, 1, 'rug', 3], [13, 11, 9, 3, 1, 'rug', 3], [x1, 11, 1, 1, 22, 'tv'], [1, 4, 1, 1, 30, 'qticket'], [1, 8, 1, 1, 34, 'cooler'], [x1, 13, 1, 1, 30, 'plant'], [12, y1, 1, 1, 30, 'plant']],
    hchurch: [[mid - 1, 5, 3, y1 - 5, 1, 'rug', 0], [2, 2, 1, 1, 30, 'plant'], [x1 - 1, 2, 1, 1, 30, 'plant'], [2, y1, 1, 1, 30, 'plant'], [x1 - 1, y1, 1, 1, 30, 'plant']],
    hmosque: [[3, 6, W - 6, 1, 1, 'rug', 3], [3, 8, W - 6, 1, 1, 'rug', 3], [3, 10, W - 6, 1, 1, 'rug', 3], [3, 12, W - 6, 1, 1, 'rug', 3], [2, 1, 1, 1, 30, 'plant'], [x1 - 1, 1, 1, 1, 30, 'plant'], [2, y1, 1, 1, 30, 'plant'], [x1 - 1, y1, 1, 1, 30, 'plant']],
    htemple: [[2, 1, 1, 1, 30, 'plant'], [x1 - 1, 1, 1, 1, 30, 'plant']],
    gym: [[1, y1, 1, 1, 34, 'cooler'], [x1, y1, 1, 1, 10, 'bin']],
    boxing: [[1, y1, 1, 1, 34, 'cooler'], [x1, y1, 1, 1, 10, 'bin'], [x1, 6, 1, 1, 18, 'towels']],
    dept: [[1, y1, 1, 1, 18, 'umbrella'], [x1, y1, 1, 1, 10, 'bin'], [mid - 2, 7, 4, 3, 1, 'rug', 3], [mid - 7, y1 - 1, 3, 1, 12, 'bench'], [mid + 5, y1 - 1, 3, 1, 12, 'bench'], [mid - 4, y1 - 2, 1, 1, 40, 'plant', 5], [mid + 3, y1 - 2, 1, 1, 40, 'plant', 6], [x1, 6, 1, 1, 22, 'tv']], // 83차 보강: 앞쪽 쉬는 벤치 · 화분 · 안내 화면
    home: [[mid - 1, y1, 1, 1, 1, 'shoes']],
    shop: [[1, y1, 1, 1, 10, 'bin'], [x1, 1, 1, 1, 20, 'crates']],
    // 120차 업종별 살림
    watch: [[2, 3, 5, 4, 1, 'rug', 3], [1, y1, 1, 1, 30, 'plant'], [x1, y1 - 1, 1, 1, 30, 'plant']],
    dispensary: [[2, 3, 5, 4, 1, 'rug', 2], [1, y1, 1, 1, 30, 'plant'], [x1, y1 - 1, 1, 1, 30, 'plant']],
    jewel: [[2, 3, 5, 4, 1, 'rug', 1], [1, y1, 1, 1, 30, 'plant'], [x1, y1 - 1, 1, 1, 30, 'plant']],
    optic: [[1, y1, 1, 1, 30, 'plant'], [x1, y1 - 1, 1, 1, 50, 'mirror']],
    tailor: [[2, 3, 5, 4, 1, 'rug', 2], [1, y1, 1, 1, 10, 'bin'], [x1, y1, 1, 1, 20, 'crates', 2]],
    boutique: [[1, y1, 1, 1, 30, 'plant'], [mid - 1, y1, 1, 1, 8, 'baskets']],
    gadget: [[1, y1, 1, 1, 10, 'bin'], [x1, y1, 1, 1, 20, 'crates', 5], [x1, y1 - 1, 1, 1, 30, 'plant']],
    travel: [[x1, y1 - 1, 1, 1, 30, 'plant'], [x1, 1, 1, 1, 34, 'cooler']],
    pizza: [[x1, y1 - 1, 1, 1, 30, 'plant'], [x1, y1, 1, 1, 10, 'bin']],
    jp: [[1, y1, 1, 1, 30, 'plant'], [x1, y1, 1, 1, 10, 'bin'], [mid - 1, y1, 1, 1, 1, 'shoes']],
    kbbq: [[x1, 3, 1, 1, 22, 'crates', 6], [1, y1, 1, 1, 10, 'bin'], [x1, y1 - 1, 1, 1, 34, 'fan']],
    krdine: [[mid - 1, y1, 1, 1, 1, 'shoes'], [x1, y1, 1, 1, 30, 'plant'], [1, y1, 1, 1, 10, 'bin']],
    thaidine: [[x1, y1 - 1, 1, 1, 34, 'fan'], [1, y1, 1, 1, 20, 'crates', 2], [x1, 3, 1, 1, 30, 'plant']],
    diner: [[x1, y1 - 1, 1, 1, 30, 'plant'], [1, y1, 1, 1, 10, 'bin']],
  };
  const blockedBy = (list: Furn[]) => { const B = new Uint8Array(W * H); for (const f of list) if (f.h > 2) for (let j = f.j; j < f.j + f.d; j++) for (let i = f.i; i < f.i + f.w; i++) B[j * W + i] = 1; return B; };
  const reachAll = (withClerk = false) => {
    const B = blockedBy(furn), seen = new Uint8Array(W * H), q: [number, number][] = [[mid, y1]];
    seen[y1 * W + mid] = 1;
    while (q.length) {
      const [a, b] = q.pop()!;
      for (const [da, db] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const na = a + da, nb = b + db;
        if (na < 1 || nb < 1 || na > x1 || nb > y1 || seen[nb * W + na] || B[nb * W + na]) continue;
        seen[nb * W + na] = 1; q.push([na, nb]);
      }
    }
    return [counter, ...(withClerk ? [clerk] : []), ...seats.map(([a, b]) => ({ i: a, j: b }))].every((p) => !B[p.j * W + p.i] ? !!seen[p.j * W + p.i] : true);
  };
  // 120차: 일하는 가게는 직원 자리(계산대 뒤)로 드나드는 길도 살림으로 막지 않는다 (처음부터 닿던 곳만)
  const clerkPath = WORK_ROOMS.has(kind) && reachAll(true);
  for (const [a, b, w2, d2, h2, k2, v2] of (style && DECOR[style]) || DECOR[kind] || []) {
    if (a < 1 || b < 1 || a + w2 - 1 > x1 || b + d2 - 1 > y1) continue;
    const flat = h2 <= 2;
    if (!flat) {
      const B = blockedBy(furn);
      let clash = false;
      for (let j = b; j < b + d2; j++) for (let i = a; i < a + w2; i++) if (B[j * W + i] || (i === mid && j === y1) || (i === clerk.i && j === clerk.j) || (i === counter.i && j === counter.j) || seats.some(([si, sj]) => si === i && sj === j)) clash = true;
      if (clash) continue;
    } else if (furn.some((f) => f.h <= 2 && a < f.i + f.w && f.i < a + w2 && b < f.j + f.d && f.j < b + d2)) continue;
    furn.push({ i: a, j: b, w: w2, d: d2, h: h2, kind: k2, v: v2 ?? 0 });
    if (!flat && !reachAll(clerkPath)) furn.pop();
  }
  // 59차: 방 밖으로 삐져나온 가구는 뺀다 (작은 방에 큰 집 자리표를 쓰면 다음 줄 칸을 막던 것)
  for (let n = furn.length - 1; n >= 0; n--) { const f = furn[n]; if (f.i < 0 || f.j < 0 || f.i + f.w > W || f.j + f.d > H) furn.splice(n, 1); }
  // 깔개는 맨 아래에 (가구 밑에 깔린다)
  furn.sort((p, q) => (p.h <= 2 ? 0 : 1) - (q.h <= 2 ? 0 : 1));
  for (const f of furn) if (f.h > 2) for (let j = f.j; j < f.j + f.d; j++) for (let i = f.i; i < f.i + f.w; i++) tiles[j * W + i] = TI.block;
  const exit = kind === 'goatroom' ? { i: x1, j: y1 } : kind === 'citytop' ? { i: mid + 1, j: y1 - 1 } : { i: mid, j: y1 }; // 32차: 염소대왕의 방은 옥좌 맞은편 앞 모서리가 문 · 167차 옥상은 계단실 문 앞
  // 59차: 주민센터 · 몰 · 공항 · 성소처럼 큰 실내는 나가는 문을 세 칸으로 (그 칸 위 가구는 치운다)
  const exitW = !['citytop', 'goatroom', 'terrace', 'cloudisle', 'shore', 'voidroom', 'home', 'hhome', 'myhome', 'condo', 'scrawl'].includes(kind) && W >= 16 ? 3 : 1;
  for (let di = -(exitW >> 1); di <= exitW >> 1; di++) {
    const ei = exit.i + di;
    for (let n = furn.length - 1; n >= 0; n--) { const f = furn[n]; if (ei >= f.i && ei < f.i + f.w && exit.j >= f.j && exit.j < f.j + f.d) furn.splice(n, 1); }
    tiles[exit.j * W + ei] = TI.walk;
  }
  const hvRoom = (b as { att?: string }).att === 'heaven';
  const look = kind === 'airport' ? (apBkk ? { floor: 'marble', wall: '#f3ece0', trim: '#9a7a3a' } : apAtt === 'hk' ? { floor: 'marble', wall: '#eef1f0', trim: '#1f7a72' } : apAtt === 'paris' ? { floor: 'marble', wall: '#f1efe9', trim: '#1e3a6e' } : apAtt === 'nyc' ? { floor: 'marble', wall: '#eceef0', trim: '#1e2a4a' } : apAtt === 'dubai' ? { floor: 'marble', wall: '#f4eee2', trim: '#b8862a' } : apAtt === 'baba' ? { floor: 'marble', wall: '#eff2ea', trim: '#2e7d4f' } : { floor: 'marble', wall: '#eef2f6', trim: '#2f7fc0' }) : (hvRoom && kind === 'post') || (heavenVisit && HEAVEN_RETONE.has(kind)) ? { floor: 'marble', wall: '#fbf8f0', trim: '#c9a23e' } : kind === 'myhome' && b.estate === 'seoul' ? { floor: 'marble', wall: '#f2eee6', trim: '#9a8a6a' } : kind === 'myhome' && b.estate === 'paris' ? { floor: 'herring', wall: '#f3ede2', trim: '#b89a62' } : kind === 'myhome' && b.estate === 'parisroom' ? { floor: 'wood', wall: '#efe7d8', trim: '#7a6a56' } : hAge === 0 ? { floor: 'sand', wall: '#b8b0a4', trim: '#6a6a66' } : hAge === 1 || kind === 'ysalon' ? { floor: 'checker', wall: '#f2e6e0', trim: '#b85a74' } : hAge === 2 ? { floor: 'pale', wall: '#e6ecea', trim: '#3a8a7a' } : STYLE_LOOKS[style ?? ''] ?? LOOKS[kind];
  const info: InteriorInfo = {
    // 28차: 내 집의 유내 — 거리에서 정해 둔 시절을 따른다. 20대(1)면 방은 비어 있다 (대문 앞에 나가 있거나, 그 사람 만나러 갔다)
    booth: kind === 'rebirth' ? { i: mid + 3, j: y1 - 1.9, front: { i: mid + 4, j: y1 - 1 } } : undefined, // 123차 반납 창구 (여직원은 뒤판 바로 앞 · 철창 뒤)
    roof: kind === 'citytop' ? ((['nyc', 'paris', 'dubai', 'baba'].includes((b as { citytop?: string }).citytop ?? 'seoul') ? 'bkk' : (b as { citytop?: string }).citytop ?? 'seoul') as 'seoul' | 'bkk' | 'hk') : undefined, roofCity: kind === 'citytop' ? ((b as { citytop?: string }).citytop as 'seoul' | 'bkk' | 'hk' | 'nyc' | 'paris' | 'dubai' | 'baba' | undefined) : undefined, // 158차 · 187차 뉴욕은 꾸밈은 루프톱 바, 말은 뉴욕
    kind, style, heaven: hvRoom || kind === 'hdept' || kind === 'hprison' || undefined, studio: (kind === 'myhome' && (b.estate === 'nycroom' || b.estate === 'parisroom' || b.estate === 'dubairoom')) || undefined, haus: (kind === 'myhome' && b.estate === 'paris') || undefined, attic: (kind === 'myhome' && b.estate === 'parisroom') || undefined, mallFloor: kind === 'mall' ? mallFloor : undefined, rest: REST_ROOMS.has(kind), name, ...look, exit, exitW, clerk: kind === 'myhome' || kind === 'hhome' || kind === 'condo' || hAge === 3 || noClerk ? undefined : clerk, counter: kind === 'myhome' || kind === 'hhome' || kind === 'condo' || hAge === 3 || noClerk ? undefined : counter, staffLook: staff, rent: b.rent, rentOwner, furn, age: hAge,
    dept, doors: kind === 'hpalace' ? HPAL.doors.map((d) => ({ i: 1, j: d.j, dept: d.dept })) : undefined, wallI: kind === 'hpalace' ? HPAL.hallW + 1 : undefined,
    from: { b: k, out, bd: b }, store: kind === 'bank' ? 'bank' : kind === 'furnshop' ? 'furniture' : ['mart', 'pharmacy', 'food', 'cafe'].includes(kind) ? kind : streetSeller(b), cuisine: cuisineOf(b), seats: kind === 'hchurch' || kind === 'htemple' || kind === 'hpalace' || kind === 'cinema' ? seats : seats.filter(([i, j]) => tiles[j * W + i] === TI.walk), // 46차: 성소는 의자 · 방석 위가 자리
  };
  return finalize({ id: `in-${k}`, W, H, tiles, buildings: [], props: [], lanes: [], door: exit, spawn: { i: exit.i, j: exit.j - 1 }, interior: info });
}

/** 이름 → 정수 (집마다 구조 변형을 고정한다) */
function hashStr(t: string) { let h = 0; for (let n = 0; n < t.length; n++) h = (h * 31 + t.charCodeAt(n)) | 0; return h; }
/**
 * 56차 콘도 · 아파트의 뼈대 (방 20×13): 뒤 벽 가운데 욕실(타일 · 유리 샤워 부스 · 세면대와 거울 · 변기, 문은 앞쪽 한 칸) ·
 * 오른쪽 뒤 침실(욕실 벽을 같이 쓰고 앞은 반쯤 막힘) · 오른쪽 앞 테라스(나무 데크 · 유리 미닫이 · 유리 난간 · 의자 · 화분).
 * 왼쪽은 부엌 · 식탁 · 거실이 들어갈 자리로 비워 둔다. v = 1 이면 테라스에 선베드 둘 · 큰 화분 (서울 아파트 · 일부 콘도)
 */
/** 188차 파리 지붕 밑 방(하녀방) 11×9 — 가구가 딸린 한 칸: 작은 부엌 · 냉장고 · 구석 욕실(샤워 · 세면대 · 변기) · 침대 · 책상 · 의자 · 옷장 · 깔개 · 화분 */
function atticShell(F: (i: number, j: number, w: number, d: number, h: number, kind: string, v?: number) => void) {
  F(1, 1, 2, 1, 24, 'kitchen', 0); F(3, 1, 1, 1, 40, 'fridge', 0);
  F(7, 1, 3, 2, 1, 'tiles');
  F(6, 1, 1, 2, 46, 'twall', 2 + 8); F(7, 3, 1, 1, 46, 'twall', 1 + 4); F(9, 3, 1, 1, 46, 'twall', 1); // 201차: 얇은 칸막이 (타일 경계선 위 · 모서리 맞닿게)
  F(7, 1, 1, 2, 60, 'shower'); F(8, 1, 1, 1, 60, 'vanity'); F(9, 1, 1, 1, 30, 'toilet');
  F(8, 4, 2, 3, 16, 'vbed', 0); F(7, 4, 1, 1, 48, 'lamp', 0);
  F(1, 3, 2, 1, 16, 'table', 1); F(2, 4, 1, 1, 12, 'chair', 0);
  F(6, 5, 1, 2, 58, 'wardrobe', 0);
  F(2, 5, 2, 2, 1, 'rug', 3); F(1, 7, 1, 1, 30, 'plant', 0);
}
/** 187차 뉴욕 14번가 스튜디오 (13×10, 가구 딸린 원룸): 뒤 벽 왼쪽 작은 부엌 · 냉장고 · 오른쪽 구석 욕실(샤워 · 세면대 · 변기) · 침대 · 옷장 · 작은 식탁 · 소파 · 깔개 · 화분 */
function studioShell(F: (i: number, j: number, w: number, d: number, h: number, kind: string, v?: number) => void) {
  F(1, 1, 3, 1, 24, 'kitchen', 0); F(4, 1, 1, 1, 56, 'fridge', 0); F(5, 1, 1, 1, 24, 'washer', 0);
  F(9, 1, 3, 3, 1, 'tiles');
  F(8, 1, 1, 3, 46, 'twall', 2 + 8); F(9, 4, 1, 1, 46, 'twall', 1 + 4); F(11, 4, 1, 1, 46, 'twall', 1); // 201차: 얇은 칸막이
  F(9, 1, 1, 2, 60, 'shower'); F(10, 1, 1, 1, 60, 'vanity'); F(11, 1, 1, 1, 30, 'toilet'); F(11, 3, 1, 1, 26, 'towelrack');
  F(10, 5, 2, 3, 16, 'vbed', 0); F(8, 5, 1, 2, 58, 'wardrobe', 0); F(9, 5, 1, 1, 48, 'lamp', 0);
  F(3, 3, 2, 1, 16, 'table', 1); F(3, 4, 1, 1, 12, 'chair', 0); F(4, 4, 1, 1, 12, 'chair', 1);
  F(1, 5, 3, 3, 1, 'rug', 3); F(1, 5, 1, 3, 14, 'homesofa', 1); F(2, 6, 1, 1, 12, 'ctable', 0); F(1, 8, 1, 1, 12, 'plant', 0);
}
function homeShell(W: number, H: number, F: (i: number, j: number, w: number, d: number, h: number, kind: string, v?: number) => void, v: number, lay: HomeLayout = 0) {
  if (lay === 1) { // 319차 거실형: 욕실이 오른쪽 안 구석 (안쪽 i 15..18 × j 1..4 · 오른쪽은 집의 바깥이라 칸막이가 없다)
    F(15, 1, 4, 4, 1, 'tiles');
    F(14, 1, 1, 4, 46, 'twall', 2 + 8);
    F(15, 5, 1, 1, 46, 'twall', 1 + 4); F(17, 5, 1, 1, 46, 'twall', 1); F(18, 5, 1, 1, 46, 'twall', 1);
    F(15, 1, 1, 2, 60, 'shower'); F(16, 1, 1, 1, 60, 'vanity'); F(17, 1, 1, 1, 30, 'toilet'); F(18, 1, 1, 1, 12, 'plant', 1);
    F(18, 3, 1, 1, 26, 'towelrack');
  } else {
    // 욕실 (안쪽 i 10..12 × j 1..4)
    F(10, 1, 3, 4, 1, 'tiles');
    // 201차: 벽은 방 바깥벽 끝 두께(0.12)의 얇은 칸막이 — 칸 가운데가 아니라 욕실 바닥 경계선 위에 세우고, 모서리 쪽 끝을 두께만큼 늘려 맞닿게 한다
    // (예전엔 칸 가운데에 굵게 서서 옆벽과 앞벽 사이가 0.4칸 떠 따로 놀았다). 막힌 칸은 그대로 욕실 바깥 — 욕실 안 걷는 자리는 줄지 않는다
    F(9, 1, 1, 4, 46, 'twall', 2 + 8); F(13, 1, 1, 4, 46, 'twall', 0 + 8);
    F(10, 5, 1, 1, 46, 'twall', 1 + 4); F(12, 5, 1, 1, 46, 'twall', 1 + 8);
    F(10, 1, 1, 2, 60, 'shower'); F(11, 1, 1, 1, 60, 'vanity'); F(12, 1, 1, 1, 30, 'toilet');
    F(12, 3, 1, 1, 26, 'towelrack');
  }
  // 200차: 침실 앞 반쪽 벽은 없앤다 — 거실에서 침실로 바로 걸어 들어간다 (예전엔 테라스 유리문 틈으로만 들어갈 수 있어 막힌 방처럼 보였다)
  if (lay === 2) return; // 319차 확장형: 테라스 자리까지 방
  // 테라스 (안쪽 i 14..17 × j 8..10) — 유리 미닫이는 가운데 한 칸이 열려 있다
  const rail = v === 2 ? 'ironrail' : 'rail';
  if (lay === 3) { // 319차 테라스형: 왼쪽으로 두 칸 더
    F(12, 8, 7, 4, 1, 'deck', v);
    F(12, 7, 2, 1, 52, 'gdoor', 1); F(17, 7, 2, 1, 52, 'gdoor', 1);
    F(18, 8, 1, 4, 24, rail, 0); F(12, 11, 6, 1, 24, rail, 1);
    F(12, 8, 1, 1, 12, 'plant', 1); F(12, 10, 1, 1, 30, v === 1 ? 'potpalm' : 'plant', 2);
  } else {
    F(14, 8, 5, 4, 1, 'deck', v);
    F(14, 7, 2, 1, 52, 'gdoor', 1); F(17, 7, 2, 1, 52, 'gdoor', 1);
    F(18, 8, 1, 4, 24, rail, 0); F(14, 11, 4, 1, 24, rail, 1); // 188차 파리: 오스만식 무쇠 난간
  }
  if (v === 2) { F(14, 8, 1, 1, 12, 'plant', 1); F(16, 9, 1, 1, 18, 'bistro'); F(17, 8, 1, 1, 30, 'plant', 0); F(14, 10, 1, 1, 30, 'plant', 2); } // 188차 파리 돌 발코니: 화분 · 둥근 탁자
  else if (v === 1) { F(14, 9, 1, 2, 16, 'lounger'); F(15, 9, 1, 2, 16, 'lounger', 1); F(17, 8, 1, 1, 12, 'plant', 1); F(17, 10, 1, 1, 30, 'potpalm'); }
  else { F(14, 8, 1, 1, 30, 'potpalm'); F(16, 9, 1, 1, 18, 'bistro'); F(14, 10, 1, 1, 16, 'lounger', 2); F(17, 8, 1, 1, 12, 'plant'); }
}

/**
 * 53차 지붕 빌딩 복도의 왼쪽 벽(i = 1 면): 대리석 허리판 · 금빛 띠 · 문 열 개(튀어나온 문틀 · 쑥 들어간 문짝 · 금 손잡이) · 문 사이 벽등.
 * 문 옆의 작은 명판은 world가 3배 해상도로 벽에 붙인다 (마우스를 대면 국 이름)
 */
/**
 * 87차 공항 벽: 위로 높게 트인 유리벽(창살 · 도시의 하늘 · 활주로 · 서 있는 비행기) · 아래 체크인 뒤 긴 빛 띠와 글씨 · 심사대 위 표지 ·
 * 천장 줄 조명(불빛) · 도시 무늬 띠 (서울: 단청 · 방콕: 금빛 끄녹 세모)
 */
function drawAirportWalls(g: CanvasRenderingContext2D, P: (x: number, y: number, z: number) => Pt, poly: (pts: Pt[], col: string, a?: number) => void, W: number, H: number, night: boolean, city: string | undefined) {
  const pa = city === 'paris', ny = city === 'nyc', dx = city === 'dubai', ec = city === 'baba', bkk = city !== 'seoul' && city !== 'hk' && !pa && !ny && !dx && !ec, hk = city === 'hk'; // 311차 바바오요: 비 갠 흐린 하늘 · 야자 줄 · 갈색 강 · 초록 띠 // 230차 두바이: 모래빛 아지랑이 하늘 · 사막 땅 · 가는 마천루 숲 · 아랍어 표지 · 국기 빛 띠 // 187차 뉴욕: 빌딩 숲 실루엣 // 113차: 홍콩 공항 (첵랍콕) — 서울처럼 산이 보이는 유리벽 · 청록 띠 · 번체 · 영어 표지 · 164차 파리: 남색 · 삼색 띠 · 낮은 지평선의 쇠 탑
  const onL = (y0: number, y2: number, z0: number, z1: number, col: string, a = 1) => poly([P(1, y0, z0), P(1, y2, z0), P(1, y2, z1), P(1, y0, z1)], col, a);
  const onR = (x0: number, x2: number, z0: number, z1: number, col: string, a = 1) => poly([P(x0, 1, z0), P(x2, 1, z0), P(x2, 1, z1), P(x0, 1, z1)], col, a);
  const acc = bkk ? '#5a2468' : hk ? '#1f7a72' : pa ? '#1e3a6e' : dx ? '#7a5a26' : ec ? '#2e7d4f' : '#2f7fc0', gold = bkk ? '#d8b04a' : dx ? '#e8c872' : ec ? '#f2cf4a' : '#e8f2fa';
  const skyT = night ? '#141c34' : bkk ? '#e8b878' : pa ? '#8aa4c4' : dx ? '#9cc0dc' : ec ? '#8fb2c4' : '#6aa8e8', skyB = night ? '#2a3456' : bkk ? '#f6e2b8' : pa ? '#e4e8ec' : dx ? '#f0e2c4' : ec ? '#e6e8da' : '#d8ecfa'; // 164차 파리: 옅은 잿빛 하늘
  // 유리벽: 하늘 (세로 줄무늬로 위→아래 색을 섞는다)
  const glass = (onLeft: boolean, a0: number, a2: number, z0: number, z1: number) => {
    for (let z = z0; z < z1; z += 2) { const t2 = (z - z0) / (z1 - z0); const col = mixHex(skyB, skyT, t2); if (onLeft) onL(a0, a2, z, z + 2.2, col); else onR(a0, a2, z, z + 2.2, col); }
    // 먼 땅 · 활주로 (아래쪽 띠)
    if (onLeft) { onL(a0, a2, z0, z0 + 6, night ? '#20242c' : bkk ? '#9a9a7a' : dx ? '#c8aa78' : ec ? '#8a7a54' : '#8a96a2'); onL(a0, a2, z0 + 2, z0 + 3, '#e8e4c8', 0.6); }
    else { onR(a0, a2, z0, z0 + 6, night ? '#20242c' : bkk ? '#9a9a7a' : dx ? '#c8aa78' : ec ? '#8a7a54' : '#8a96a2'); onR(a0, a2, z0 + 2, z0 + 3, '#e8e4c8', 0.6); }
  };
  // 왼쪽 벽 유리 (발권기 뒤) — 먼 산(서울) · 야자수(방콕) · 서 있는 비행기 하나
  glass(true, 1.2, H - 1.2, 40, 96);
  if (pa) { // 164차 파리: 산 대신 낮은 잿빛 지붕 줄 · 멀리 쇠 탑 하나 (격자 실루엣)
    for (let y = 1.3; y < H - 1.3; y += 0.45) { const hh = 3 + ((y * 37) % 5); onL(y, y + 0.42, 46, 46 + hh, night ? '#1c2236' : '#8e98a6', 0.8); }
    const ty = H * 0.3, [bx, by] = P(1, ty, 46);
    g.fillStyle = night ? '#232c44' : '#5e6a7c'; g.globalAlpha = 0.9;
    g.beginPath(); g.moveTo(bx - 7, by); g.quadraticCurveTo(bx - 2, by - 14, bx - 1, by - 34); g.lineTo(bx + 1, by - 34); g.quadraticCurveTo(bx + 2, by - 14, bx + 7, by); g.lineTo(bx + 4, by); g.quadraticCurveTo(bx, by - 6, bx - 4, by); g.closePath(); g.fill();
    g.fillRect(Math.round(bx) - 4, Math.round(by) - 13, 8, 1); g.fillRect(Math.round(bx) - 2, Math.round(by) - 24, 4, 1); g.fillRect(Math.round(bx), Math.round(by) - 40, 1, 6);
    g.globalAlpha = 1;
    if (night) { g.fillStyle = '#f2d27a'; g.fillRect(Math.round(bx), Math.round(by) - 41, 1, 1); }
  } else if (ny) { // 187차 뉴욕: 강 건너 빌딩 숲 (높낮이가 들쭉날쭉한 사각 실루엣 · 밤엔 창 불빛 점)
    for (let y = 1.3; y < H - 1.3; y += 0.38) { const hh = 4 + ((y * 53) % 13) + (Math.abs(y - H * 0.42) < 1 ? 12 : 0); onL(y, y + 0.36, 46, 46 + hh, night ? '#161c30' : '#7a8aa0', 0.85); if (night && (y * 7) % 3 < 1.2) { const [wx, wy] = P(1, y + 0.18, 48 + (hh * 0.6)); g.fillStyle = '#f2d27a'; g.fillRect(Math.round(wx), Math.round(wy), 1, 1); } }
  } else if (dx) { // 230차 두바이: 모래 아지랑이 너머 가는 마천루 숲 · 가운데 아주 높은 바늘 탑 하나 · 밤엔 꼭대기 붉은 항공등
    for (let y = 1.3; y < H - 1.3; y += 0.55) { const tall = Math.abs(y - H * 0.38) < 0.5, hh = tall ? 40 : 6 + ((y * 61) % 17); onL(y + 0.1, y + 0.36, 46, 46 + hh, night ? '#161c30' : '#9aa8b8', tall ? 0.95 : 0.75); if (night) { const [wx, wy] = P(1, y + 0.22, 46 + hh); g.fillStyle = '#ff4a3a'; g.fillRect(Math.round(wx), Math.round(wy) - 1, 1, 1); } }
  } else if (!bkk && !ec) for (let y = 1.4; y < H - 1.4; y += 2.6) poly([P(1, y, 46), P(1, y + 1.3, 54), P(1, y + 2.6, 46)], night ? '#1a2238' : '#7a94ae', 0.7);
  else for (let y = 2; y < H - 1.4; y += 3.1) { const [tx, ty] = P(1, y, 46); g.fillStyle = night ? '#141a24' : '#4a6a3a'; g.fillRect(Math.round(tx), Math.round(ty) - 12, 1, 12); for (const a of [-1, 1]) { g.beginPath(); g.ellipse(tx + a * 4, ty - 12, 5, 1.6, a * 0.5, 0, Math.PI * 2); g.fill(); } }
  { // 서 있는 비행기 (흰 몸 · 도시 빛깔 꼬리 날개 · 창 점선)
    const yc = H * 0.55, [px, py] = P(1, yc, 52);
    g.fillStyle = night ? '#9aa4b4' : '#f4f6f8'; g.beginPath(); g.ellipse(px, py, 22, 3.4, -0.46, 0, Math.PI * 2); g.fill();
    g.fillStyle = acc; g.beginPath(); g.moveTo(px - 16, py + 7); g.lineTo(px - 21, py - 3); g.lineTo(px - 13, py + 4); g.closePath(); g.fill();
    g.fillStyle = night ? '#8a94a4' : '#dde2e8'; g.beginPath(); g.moveTo(px - 3, py + 1); g.lineTo(px + 6, py + 7); g.lineTo(px + 9, py + 6); g.lineTo(px + 3, py - 1); g.closePath(); g.fill();
    g.fillStyle = '#3a4a5e'; for (let k = -12; k < 14; k += 3) g.fillRect(Math.round(px + k), Math.round(py - 0.5 - k * 0.46 * 0.5), 1, 1);
  }
  for (let y = 1.2; y <= H - 1.2; y += 1.5) onL(y, y + 0.05, 40, 96, '#b8c0c8'); // 창살
  onL(1, H - 1, 38, 40, '#9aa2aa'); onL(1, H - 1, 96, 98, '#9aa2aa');
  // 뒤 벽: 위 유리 띠 + 아래 긴 빛 띠 (체크인 뒤)
  glass(false, 1.2, W - 1.2, 64, 96);
  for (let x = 1.2; x <= W - 1.2; x += 1.5) onR(x, x + 0.05, 64, 96, '#b8c0c8');
  onR(1, W - 1, 62, 64, '#9aa2aa');
  onR(1.4, 12.6, 38, 54, acc); onR(1.4, 12.6, 38, 39, gold); onR(1.4, 12.6, 53, 54, gold);
  { const [tx, ty] = P(7, 1, 46); g.save(); g.translate(tx, ty); g.transform(1, 0.5, 0, 1, 0, 0); g.fillStyle = '#ffffff'; g.font = '700 9px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(bkk ? 'ขาออก  DEPARTURES' : hk ? '離港  DEPARTURES' : pa ? 'DÉPARTS  DEPARTURES' : ny ? 'DEPARTURES' : dx ? 'المغادرة  DEPARTURES' : ec ? 'SALIDAS  DEPARTURES' : '출국  DEPARTURES', 0, 0); g.restore(); }
  // 심사대 위 표지
  onR(W - 7.4, W - 1.4, 52, 60, '#2a2e36'); onR(W - 7.4, W - 1.4, 52, 53, gold);
  { const [tx, ty] = P(W - 4.4, 1, 56); g.save(); g.translate(tx, ty); g.transform(1, 0.5, 0, 1, 0, 0); g.fillStyle = bkk ? '#f2d27a' : '#ffffff'; g.font = '700 7px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(bkk ? 'ตรวจคนเข้าเมือง  IMMIGRATION' : hk ? '出境檢查  IMMIGRATION' : pa ? 'CONTRÔLE  PASSPORTS' : ny ? 'PASSPORT CONTROL' : dx ? 'الجوازات  PASSPORT CONTROL' : ec ? 'MIGRACIÓN  PASSPORTS' : '출국심사  IMMIGRATION', 0, 0); g.restore(); }
  // 도시 무늬 띠 (왼쪽 벽 유리 아래 · 뒤 벽 빛 띠 아래)
  const band = (onLeft: boolean, a0: number, a2: number, z: number) => {
    for (let u = a0; u < a2 - 0.3; u += 0.6) {
      if (bkk) { const pts: Pt[] = onLeft ? [P(1, u, z), P(1, u + 0.6, z), P(1, u + 0.3, z + 5)] : [P(u, 1, z), P(u + 0.6, 1, z), P(u + 0.3, 1, z + 5)]; poly(pts, '#d8b04a'); }
      else if (dx) { const c = ['#1e7a3a', '#f4f2ec', '#141414', '#c8102e'][Math.round(u * 5 / 3) % 4]; if (onLeft) onL(u, u + 0.6, z, z + 4, c); else onR(u, u + 0.6, z, z + 4, c); } // 230차 두바이: 국기 빛 (초록 · 하양 · 검정 · 빨강)
      else if (pa) { const c = ['#1e3a8e', '#f4f2ee', '#c8283a'][Math.round(u * 5 / 3) % 3]; if (onLeft) onL(u, u + 0.6, z, z + 4, c); else onR(u, u + 0.6, z, z + 4, c); } // 164차 파리: 파랑 · 하양 · 빨강
      else { const c = ['#2e6a4a', '#b83a2a', '#d8a83a', '#2a5a9a'][Math.round(u * 5 / 3) % 4]; if (onLeft) onL(u, u + 0.6, z, z + 4, c); else onR(u, u + 0.6, z, z + 4, c); }
    }
    if (bkk) { if (onLeft) onL(a0, a2, z - 1, z, '#7a2a22'); else onR(a0, a2, z - 1, z, '#7a2a22'); }
  };
  band(true, 1.2, H - 1.2, 33); band(false, 1.4, 12.6, 33);
  // 87차 환전소 시세판 (왼쪽 벽 앞쪽 · 유리 아래 끝을 가린다): 검은 판 · 도시 글자 · 통화 줄마다 빛 숫자
  {
    const y0 = H - 4.3, y2 = H - 1.4;
    onL(y0, y2, 38, 62, '#1c2030'); onL(y0, y2, 61, 63, gold); onL(y0, y2, 37, 38, gold);
    const [tx, ty] = P(1, (y0 + y2) / 2, 57);
    g.save(); g.translate(tx, ty); g.transform(1, -0.5, 0, 1, 0, 0); g.fillStyle = bkk ? '#f2d27a' : '#ffffff'; g.font = '700 7px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(bkk ? 'แลกเงิน  EXCHANGE' : hk ? '找換  EXCHANGE' : pa ? 'CHANGE  EXCHANGE' : dx ? 'صرافة  EXCHANGE' : ny ? 'CURRENCY EXCHANGE' : ec ? 'CAMBIO  EXCHANGE' : '환전  EXCHANGE', 0, 0); g.restore(); // 187차 뉴욕은 영어 한 줄 · 203차: 주석에 먹혀 빠졌던 restore — 시세판 통화 줄 · 빛 숫자 · 천장 조명이 허공으로 밀려 그려졌다
    const cur = bkk ? ['KRW', 'USD', 'JPY'] : hk ? ['THB', 'KRW', 'USD'] : pa ? ['USD', 'GBP', 'THB'] : dx ? ['INR', 'THB', 'USD'] : ['THB', 'USD', 'JPY'];
    cur.forEach((c, r) => {
      const z = 49 - r * 4.6, [cx, cy] = P(1, y2 - 0.25, z);
      g.save(); g.translate(cx, cy); g.transform(1, -0.5, 0, 1, 0, 0); g.fillStyle = '#9ac8ff'; g.font = '600 4px ui-monospace, monospace'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(c, 0, 0); g.restore();
      onL(y0 + 0.35, y0 + 1.6, z - 1.2, z + 1.2, '#ffb43a', 0.9);
    });
  }
  // 천장 줄 조명 (벽 위 끝을 따라 · 빛이 번진다)
  for (const [onLeft, a] of [[true, 3], [true, 7], [true, 11], [false, 4], [false, 9], [false, 15], [false, 20]] as [boolean, number][]) {
    const [x, y] = onLeft ? P(1, a, 99) : P(a, 1, 99);
    const gr = g.createRadialGradient(x, y + 6, 1, x, y + 6, 26); gr.addColorStop(0, 'rgba(255,250,236,0.5)'); gr.addColorStop(1, 'rgba(255,250,236,0)'); g.fillStyle = gr; g.fillRect(x - 26, y - 20, 52, 52);
    g.fillStyle = '#fffaf0'; g.fillRect(Math.round(x) - 6, Math.round(y), 12, 2);
  }
}
/** 85차 벽등: 받침 · 등 · 번지는 빛 (cold = 감옥의 찬 은빛) */
/** 92차 속죄의 회당 제단 위 그림: 천국이 보이는 창 — 구름 위로 금빛 빛줄기 · 멀리 지붕 빌딩 · 날아가는 천사들 · 금 액자 · 그림등 */
function drawHeavenPainting(g: CanvasRenderingContext2D, P: (x: number, y: number, z: number) => Pt, poly: (pts: Pt[], col: string, a?: number) => void, xa: number, xb: number, z0: number, z1: number, night: boolean) {
  // 92차(사진 참고): 구름 띠를 몇 겹 뚫고 솟은 '천국의 지붕 빌딩' — 흰 세로 결 · 금 장식 · 아래 구름 들판의 작은 집들 · 앞의 뭉게구름
  const CW = 200, CH = 176;
  const c = document.createElement('canvas'); c.width = CW; c.height = CH;
  const q = c.getContext('2d')!;
  let sd = 9203; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const circ = (x: number, y: number, rr: number) => { q.beginPath(); q.arc(x, y, Math.max(0.5, rr), 0, Math.PI * 2); q.fill(); };
  // 하늘: 위는 짙은 파랑 → 지평선 쪽 맑은 하늘색
  const sky = q.createLinearGradient(0, 0, 0, CH);
  sky.addColorStop(0, '#2c78d2'); sky.addColorStop(0.42, '#55a2e8'); sky.addColorStop(0.76, '#86cfee'); sky.addColorStop(1, '#a6e3ee');
  q.fillStyle = sky; q.fillRect(0, 0, CW, CH);
  // 먼 하늘 새털구름
  q.fillStyle = 'rgba(255,255,255,0.32)';
  for (let k = 0; k < 16; k++) { q.beginPath(); q.ellipse(r() * CW, CH * (0.12 + r() * 0.6), 6 + r() * 18, 0.9 + r() * 1.6, -0.08, 0, Math.PI * 2); q.fill(); }
  // 뭉게구름 덩이: 그늘(연보라) → 몸(흰) → 볕(따뜻한 흰) 순서로 겹쳐 한 덩이처럼
  const mass = (pts: [number, number, number][], shade = '#c4c0e6', body = '#f6f4fc', lit = 'rgba(255,247,226,0.95)') => {
    q.fillStyle = shade; for (const [x, y, rr] of pts) circ(x + rr * 0.16, y + rr * 0.24, rr);
    q.fillStyle = body; for (const [x, y, rr] of pts) circ(x, y, rr * 0.9);
    q.fillStyle = lit; for (const [x, y, rr] of pts) circ(x - rr * 0.26, y - rr * 0.3, rr * 0.52);
  };
  const band = (x0: number, x1: number, y: number, rr: number, flat = true) => {
    const pts: [number, number, number][] = [];
    for (let x = x0; x < x1; x += rr * (0.7 + r() * 0.5)) { const e = Math.min(1, (x - x0) / (rr * 3), (x1 - x) / (rr * 3)); pts.push([x, y - r() * rr * 0.5, rr * (0.45 + r() * 0.55) * (0.4 + 0.6 * e)]); }
    if (flat) { q.fillStyle = 'rgba(178,172,222,0.85)'; q.beginPath(); q.ellipse((x0 + x1) / 2, y + rr * 0.45, (x1 - x0) / 2, rr * 0.42, 0, 0, Math.PI * 2); q.fill(); }
    mass(pts);
    q.fillStyle = 'rgba(255,255,255,0.35)'; q.beginPath(); q.ellipse(x1 - rr, y + rr * 0.2, rr * 3, rr * 0.5, 0, 0, Math.PI * 2); q.fill(); // 끝자락 안개
  };
  // 탑: 아래가 넓고 위로 좁아지며 화면 위로 사라진다
  const tcx = CW * 0.62, by = CH * 0.8, ty = -8, bw = CW * 0.5, tw = CW * 0.1;
  const X = (u: number, y: number) => { const t = (by - y) / (by - ty); return tcx + (u * (bw + (tw - bw) * t)) / 2; };
  { const tg = q.createLinearGradient(tcx - bw / 2, 0, tcx + bw / 2, 0);
    tg.addColorStop(0, '#d8d4e6'); tg.addColorStop(0.22, '#fbfaf7'); tg.addColorStop(0.55, '#f2eff2'); tg.addColorStop(1, '#cfcbe0');
    q.fillStyle = tg; q.beginPath(); q.moveTo(X(-1, by), by); q.lineTo(X(1, by), by); q.lineTo(X(1, ty), ty); q.lineTo(X(-1, ty), ty); q.closePath(); q.fill();
    const N = 18; // 세로 결(기둥 홈)
    for (let k = 1; k < N; k++) { const u = -1 + (2 * k) / N; q.strokeStyle = k % 2 ? 'rgba(190,186,210,0.6)' : 'rgba(255,255,255,0.75)'; q.lineWidth = k % 2 ? 0.8 : 0.6; q.beginPath(); q.moveTo(X(u, by), by); q.lineTo(X(u, ty), ty); q.stroke(); }
    // 작은 창 (홈 사이 · 위로 갈수록 촘촘)
    for (let k = 0; k < N; k++) { const u = -1 + (2 * k + 1) / N; if (k === 4 || k === 9 || k === 14) continue;
      for (let y = by - 6; y > 2; y -= 3.2 + ((y / by) * 2.2)) { q.fillStyle = 'rgba(132,142,178,0.55)'; q.fillRect(X(u, y) - 0.5, y, 1, 1.8); } }
    // 금 기둥 · 장식
    for (const k of [4, 9, 14]) { const u = -1 + (2 * k + 1) / N;
      q.strokeStyle = 'rgba(214,172,80,0.95)'; q.lineWidth = 1; q.beginPath(); q.moveTo(X(u, by), by); q.lineTo(X(u, ty), ty); q.stroke();
      for (let y = by - 10; y > 4; y -= 17) { const x = X(u, y); q.fillStyle = '#e2b850'; q.beginPath(); q.moveTo(x, y - 3); q.lineTo(x + 2, y); q.lineTo(x, y + 3); q.lineTo(x - 2, y); q.closePath(); q.fill(); q.fillStyle = '#fff0b8'; q.fillRect(x - 0.5, y - 0.5, 1, 1); } }
    // 위쪽은 빛에 잠긴다
    const glow = q.createLinearGradient(0, 0, 0, CH * 0.35); glow.addColorStop(0, 'rgba(255,255,255,0.55)'); glow.addColorStop(1, 'rgba(255,255,255,0)');
    q.fillStyle = glow; q.beginPath(); q.moveTo(X(-1, CH * 0.35), CH * 0.35); q.lineTo(X(1, CH * 0.35), CH * 0.35); q.lineTo(X(1, ty), ty); q.lineTo(X(-1, ty), ty); q.closePath(); q.fill(); }
  // 탑을 감싸는 구름 띠 (위 → 아래)
  band(CW * 0.34, CW * 1.04, CH * 0.1, 7);
  band(CW * 0.18, CW * 1.04, CH * 0.3, 8);
  band(-CW * 0.04, CW * 0.98, CH * 0.5, 10);
  // 탑 밑 구름 들판 · 작은 집들 · 나무
  { const pl = q.createLinearGradient(0, by - 6, 0, CH); pl.addColorStop(0, '#f6f3fa'); pl.addColorStop(1, '#dcd8ee');
    q.fillStyle = pl; q.fillRect(0, by - 2, CW, CH - by + 2);
    for (let k = 0; k < 9; k++) { const x = CW * (0.2 + k * 0.085) + (r() - 0.5) * 4, y = by - 1 + (r() - 0.5) * 1.5;
      q.fillStyle = '#fbf8f0'; q.fillRect(x - 3, y - 3, 6, 3); q.fillStyle = '#d6aa6a'; q.beginPath(); q.moveTo(x - 3.6, y - 3); q.lineTo(x, y - 5.2); q.lineTo(x + 3.6, y - 3); q.closePath(); q.fill();
      q.fillStyle = '#6aa882'; circ(x + 5, y - 1.4, 1.2); }
    const mist = q.createLinearGradient(0, by - 14, 0, by + 4); mist.addColorStop(0, 'rgba(255,255,255,0)'); mist.addColorStop(1, 'rgba(255,255,255,0.75)');
    q.fillStyle = mist; q.fillRect(tcx - bw * 0.7, by - 14, bw * 1.4, 18); }
  // 앞의 큰 뭉게구름 (왼쪽 아래 · 오른쪽 아래 · 아래 가장자리)
  { const L: [number, number, number][] = []; for (let k = 0; k < 16; k++) L.push([CW * (0.02 + r() * 0.3), CH * (0.66 + r() * 0.32), 9 + r() * 12]); mass(L);
    const R: [number, number, number][] = []; for (let k = 0; k < 14; k++) R.push([CW * (0.74 + r() * 0.3), CH * (0.72 + r() * 0.28), 8 + r() * 11]); mass(R);
    const B: [number, number, number][] = []; for (let x = 0; x < CW; x += 9) B.push([x, CH * 0.98 + r() * 4, 8 + r() * 6]); mass(B); }
  // 그림 결: 붓 자국 · 가장자리 그늘 · 바니시
  q.globalAlpha = 0.07; q.fillStyle = '#4a3a2a'; for (let k = 0; k < 220; k++) q.fillRect(Math.floor(r() * CW), Math.floor(r() * CH), 3, 1); q.globalAlpha = 1;
  const vg = q.createRadialGradient(CW / 2, CH / 2, CH * 0.35, CW / 2, CH / 2, CH * 0.8); vg.addColorStop(0, 'rgba(40,30,20,0)'); vg.addColorStop(1, night ? 'rgba(40,30,20,0.45)' : 'rgba(40,30,20,0.28)');
  q.fillStyle = vg; q.fillRect(0, 0, CW, CH);
  // 벽 위에 붙이기: 액자 → 그림
  const fr = 0.18, fz = 6;
  poly([P(xa - fr, 1, z0 - fz), P(xb + fr, 1, z0 - fz), P(xb + fr, 1, z1 + fz), P(xa - fr, 1, z1 + fz)], '#3a2810');
  poly([P(xa - fr + 0.05, 1, z0 - fz + 1.5), P(xb + fr - 0.05, 1, z0 - fz + 1.5), P(xb + fr - 0.05, 1, z1 + fz - 1.5), P(xa - fr + 0.05, 1, z1 + fz - 1.5)], '#c9a23e');
  poly([P(xa - 0.04, 1, z0 - 1.5), P(xb + 0.04, 1, z0 - 1.5), P(xb + 0.04, 1, z1 + 1.5), P(xa - 0.04, 1, z1 + 1.5)], '#6a4a1a');
  const [ox, oy] = P(xa, 1, z1), [ux, uy] = P(xb, 1, z1), [vx, vy] = P(xa, 1, z0);
  g.save(); g.setTransform((ux - ox) / CW, (uy - oy) / CW, (vx - ox) / CH, (vy - oy) / CH, ox, oy); g.imageSmoothingEnabled = true; g.drawImage(c, 0, 0); g.restore();
  // 그림등 (액자 위 금 갓) · 그림을 비추는 따뜻한 빛
  const mx = (xa + xb) / 2; // 그림등은 천장 관과 부딪혀 빼고, 아래 촛불 빛이 그림을 비춘다
  const [lx, ly] = P(mx, 1, z0 + 30);
  const lg = g.createRadialGradient(lx, ly + 22, 4, lx, ly + 22, 70); lg.addColorStop(0, night ? 'rgba(255,236,190,0.3)' : 'rgba(255,236,190,0.18)'); lg.addColorStop(1, 'rgba(255,236,190,0)');
  g.fillStyle = lg; g.fillRect(lx - 70, ly - 48, 140, 140);
}
/** 89차 영화관 벽: 짙은 벨벳 판(세로 주름) · 금빛 띠 · 벽등 넷 · 오른쪽 앞 '출구' 초록 등 */
function drawCinemaWalls(g: CanvasRenderingContext2D, P: (x: number, y: number, z: number) => Pt, poly: (pts: Pt[], col: string, a?: number) => void, W: number, H: number) {
  const onL = (y0: number, y2: number, z0: number, z1: number, col: string, a = 1) => poly([P(1, y0, z0), P(1, y2, z0), P(1, y2, z1), P(1, y0, z1)], col, a);
  const onR = (x0: number, x2: number, z0: number, z1: number, col: string, a = 1) => poly([P(x0, 1, z0), P(x2, 1, z0), P(x2, 1, z1), P(x0, 1, z1)], col, a);
  // 250차: 누빈 흡음 패널 (짙은 자줏빛 · 금빛 단추) — 포스터 위 · 아래 줄 (예전 세로 줄무늬 대신)
  for (let y = 1.3; y < H - 1.4; y += 1.25) for (const [z0, z1] of [[8, 20], [56, 88]] as const) {
    onL(y, y + 1.08, z0, z1, '#3a1824'); onL(y + 0.06, y + 1.02, z0 + 1.5, z1 - 1.5, '#4a2030');
    for (const q of [0.3, 0.75]) { const [bx, by] = P(1, y + 0.54, z0 + (z1 - z0) * q); g.fillStyle = '#c9a23e'; g.fillRect(Math.round(bx), Math.round(by), 1, 1); }
  }
  for (let x = 1.3; x < W - 1.4; x += 1.25) if (x < 1.9 || x > W - 2.8) onR(x, x + 1.08, 8, 60, '#3a1824', 0.8);
  onL(1, H - 1, 30, 33, '#b8902e'); onL(1, H - 1, 92, 95, '#b8902e');
  onR(1, W - 1, 92, 95, '#b8902e');
  for (const y of [3.2, 7.4, 11.2]) if (y < H - 1.5) { const [x, yy] = P(1, y, 70); wallSconce(g, x, yy); }
  { const [x, yy] = P(W - 1.6, 1, 72); wallSconce(g, x, yy); }
  // 출구 등 (오른쪽 앞, 초록)
  const [ex, ey] = P(1, H - 1.6, 86);
  g.fillStyle = '#0e3a1c'; g.fillRect(Math.round(ex) - 9, Math.round(ey) - 4, 18, 8);
  g.fillStyle = '#3ae87a'; g.fillRect(Math.round(ex) - 7, Math.round(ey) - 2, 14, 4);
  g.fillStyle = 'rgba(80,255,140,0.18)'; g.beginPath(); g.ellipse(ex, ey + 8, 14, 7, 0, 0, Math.PI * 2); g.fill();
}

function wallSconce(g: CanvasRenderingContext2D, x: number, y: number, cold = false) {
  const glow = cold ? '220,236,255' : '255,230,160';
  const gr = g.createRadialGradient(x, y - 4, 1, x, y - 4, 22); gr.addColorStop(0, `rgba(${glow},0.45)`); gr.addColorStop(1, `rgba(${glow},0)`);
  g.fillStyle = gr; g.fillRect(x - 22, y - 26, 44, 44);
  const X = Math.round(x), Y = Math.round(y);
  g.fillStyle = cold ? '#8a9096' : '#9a7a2e'; g.fillRect(X - 3, Y, 6, 2); g.fillRect(X - 1, Y - 3, 2, 4);
  g.fillStyle = cold ? '#eef6ff' : '#f6eed6'; g.fillRect(X - 2, Y - 9, 4, 6); g.fillStyle = cold ? '#ffffff' : '#fff6d8'; g.fillRect(X - 1, Y - 8, 2, 4);
  g.fillStyle = cold ? '#a8aeb4' : '#c9a23e'; g.fillRect(X - 3, Y - 10, 6, 1);
}
/** 85차 지하 감옥의 벽: 칸마다 높은 쇠창살 창 · 비스듬히 내려오는 빛줄기 · 왼쪽 벽(복도) 율법 석판 · 찬 빛 벽등 */
function drawPrisonWalls(g: CanvasRenderingContext2D, P: (x: number, y: number, z: number) => Pt, poly: (pts: Pt[], col: string, a?: number) => void, W: number, H: number, night: boolean) {
  const onL = (y0: number, y2: number, z0: number, z1: number, col: string, a = 1) => poly([P(1, y0, z0), P(1, y2, z0), P(1, y2, z1), P(1, y0, z1)], col, a);
  const onR = (x0: number, x2: number, z0: number, z1: number, col: string, a = 1) => poly([P(x0, 1, z0), P(x2, 1, z0), P(x2, 1, z1), P(x0, 1, z1)], col, a);
  // 큰 돌 쌓기 결 (두 벽)
  for (let z = 14; z < 96; z += 14) { onL(1, H - 1, z, z + 1, '#c2beb6'); onR(1, W - 1, z, z + 1, '#c6c2ba'); }
  for (let z = 0, r = 0; z < 96; z += 14, r++) { for (let y = 1.6 + (r % 2) * 0.7; y < H - 1; y += 1.4) onL(y, y + 0.03, z + 1, z + 14, '#c2beb6'); for (let x = 1.6 + (r % 2) * 0.7; x < W - 1; x += 1.4) onR(x, x + 0.03, z + 1, z + 14, '#c6c2ba'); }
  onL(1, H - 1, 0, 6, '#b8b4ac'); onR(1, W - 1, 0, 6, '#bcb8b0'); // 굽돌
  // 칸마다 높은 창 (하늘 한 조각 · 창살 넷) · 빛줄기
  for (const c of [1.95, 8.4, 13.4]) {
    onR(c - 0.5, c + 0.5, 66, 84, '#8a867e'); onR(c - 0.42, c + 0.42, 68, 82, night ? '#25324c' : '#cfe6f6');
    for (let q = 1; q < 4; q++) onR(c - 0.42 + q * 0.21, c - 0.42 + q * 0.21 + 0.04, 68, 82, '#9aa0a6');
    onR(c - 0.55, c + 0.55, 64, 66, '#a8a49c');
    if (!night) poly([P(c - 0.4, 1.02, 68), P(c + 0.4, 1.02, 68), P(c + 0.95, 3.6, 0), P(c + 0.15, 3.6, 0)], '#fff2c0', 0.22);
  }
  // 율법 석판 (복도 쪽 왼쪽 벽): 둥근 머리 흰 돌 · 금 글줄 · 아래 받침
  const y0 = 6.5, y2 = 8.7, zb = 26, zt = 76;
  const head: Pt[] = [P(1, y0, zb), P(1, y2, zb)]; for (let n = 0; n <= 12; n++) { const a = (n / 12) * Math.PI; head.push(P(1, (y0 + y2) / 2 + Math.cos(a) * (y2 - y0) / 2, zt + Math.sin(a) * 10)); }
  poly(head, '#9a968e'); poly(head.map(([x, y]) => [x + 1, y + 1] as Pt), '#ece8e0');
  for (let n = 0; n < 7; n++) { const z = zt - 4 - n * 6.4; onL(y0 + 0.25, y0 + 0.25 + (n % 3 === 2 ? 1.1 : 1.65), z, z - 1.6, '#c9a23e'); }
  onL(y0 - 0.15, y2 + 0.15, zb - 4, zb, '#a8a49c');
  // 찬 빛 벽등 (은빛 받침 · 흰 불) — 왼쪽 벽 둘
  for (const c of [3, 9.7]) { const [x, y] = P(1, c, 60); wallSconce(g, x, y, true); }
}
/** 85차 국 방의 벽: 대리석 허리판 · 금줄 · 아치 하늘 창(뒤 벽 · 왼쪽 벽) · 금 벽등(불빛 둘 이상) · 국 문장 메달 */
const DEPT_HUE: Record<number, string> = { 0: '#4a7ac9', 1: '#b83a2a', 2: '#e0b84e', 3: '#3a9a7a', 4: '#8a6ac9', 5: '#7ab8d8', 6: '#d8903a', 8: '#7aa86a', 9: '#e88aa8', 10: '#5a4a3a' };
function drawDeptWalls(g: CanvasRenderingContext2D, P: (x: number, y: number, z: number) => Pt, poly: (pts: Pt[], col: string, a?: number) => void, info: InteriorInfo, W: number, H: number, night: boolean) {
  const dv = info.dept ?? 0, GOLD = '#c9a23e', GL = '#f2dc98';
  const onL = (y0: number, y2: number, z0: number, z1: number, col: string, a = 1) => poly([P(1, y0, z0), P(1, y2, z0), P(1, y2, z1), P(1, y0, z1)], col, a);
  const onR = (x0: number, x2: number, z0: number, z1: number, col: string, a = 1) => poly([P(x0, 1, z0), P(x2, 1, z0), P(x2, 1, z1), P(x0, 1, z1)], col, a);
  // 허리판 · 금줄 (두 벽)
  onL(1, H - 1, 6, 34, '#efe9dd'); onR(1, W - 1, 6, 34, '#f2ede2');
  for (let y = 2; y < H - 1; y += 1.5) onL(y, y + 0.03, 8, 32, '#d8d0c0');
  for (let x = 2; x < W - 1; x += 1.5) onR(x, x + 0.03, 8, 32, '#ddd5c6');
  onL(1, H - 1, 34, 36, GOLD); onR(1, W - 1, 34, 36, GOLD); onL(1, H - 1, 36, 37, GL); onR(1, W - 1, 36, 37, GL);
  onL(1, H - 1, 92, 94, GOLD); onR(1, W - 1, 92, 94, GOLD); // 위 몰딩
  const sky = night ? '#1e2c4a' : '#9fd0f2', cloud = night ? '#2c3a5a' : '#ffffff';
  // 아치 창: 금 테 · 하늘 · 구름 한 점 · 창살
  const arch = (onLeft: boolean, c: number, half: number, z0: number, z1: number) => {
    const at = (u: number, z: number): Pt => onLeft ? P(1, c + u, z) : P(c + u, 1, z);
    const shape = (hw: number, zb: number, zt: number): Pt[] => { const pts: Pt[] = [at(-hw, zb), at(hw, zb)]; for (let n = 0; n <= 12; n++) { const a = (n / 12) * Math.PI; pts.push(at(Math.cos(a) * hw, zt + Math.sin(a) * hw * 16)); } return pts; };
    poly(shape(half + 0.08, z0 - 2, z1), mixHex(GOLD, '#000000', 0.2));
    poly(shape(half + 0.03, z0 - 1, z1), GOLD);
    poly(shape(half - 0.04, z0, z1), sky);
    if (!night) { const [cx, cy] = at(-half * 0.3, z0 + (z1 - z0) * 0.55); g.fillStyle = cloud; g.beginPath(); g.ellipse(cx, cy, 5, 2.2, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(cx + 5, cy + 1.5, 4, 1.8, 0, 0, Math.PI * 2); g.fill(); }
    poly([at(-0.02, z0), at(0.02, z0), at(0.02, z1 + half * 16), at(-0.02, z1 + half * 16)], GL);
    poly([at(-half + 0.04, (z0 + z1) / 2), at(half - 0.04, (z0 + z1) / 2), at(half - 0.04, (z0 + z1) / 2 + 1), at(-half + 0.04, (z0 + z1) / 2 + 1)], GL);
    poly([at(-half - 0.1, z0 - 4), at(half + 0.1, z0 - 4), at(half + 0.1, z0 - 1), at(-half - 0.1, z0 - 1)], mixHex(GL, '#ffffff', 0.3)); // 창턱
  };
  // 금 벽등: 받침 · 등 · 번지는 빛
  const sconce = (onLeft: boolean, c: number, z: number) => { const [x, y] = onLeft ? P(1, c, z) : P(c, 1, z); wallSconce(g, x, y); };
  const L = H - 2, nL = Math.max(2, Math.round((L - 1) / 3));
  if (dv !== 5) for (let q = 0; q < nL; q++) { const c = 1.5 + ((L - 1) * (q + 0.5)) / nL; arch(true, c, 0.42, 46, 76); }
  for (let q = 0; q <= nL; q++) { const c = 1.5 + ((L - 1) * q) / nL; if (c > 1.6 && c < H - 1.6) sconce(true, c, 62); }
  if (dv === 8) arch(false, 4.4, 1.7, 44, 70); // 휴게실: 뒤 벽 큰 하늘 창
  else if (dv === 6) for (const c of [4.5, 7.5, 10.5]) arch(false, c, 0.55, 48, 74); // 식당: 배식대 위 창 셋
  else if (dv !== 5) {
    for (const c of [5.8, 11]) arch(false, c, 0.5, 48, 76);
    // 국 문장: 금 고리 · 국 빛깔 · 흰 날개 한 쌍 · 가운데 별
    const [cx, cy] = P(8.4, 1, 72), hue = DEPT_HUE[dv] ?? GOLD;
    const disc = (r: number, col: string) => { g.fillStyle = col; g.beginPath(); g.ellipse(cx, cy, r, r * 1.08, 0, 0, Math.PI * 2); g.fill(); };
    disc(12, mixHex(GOLD, '#000000', 0.25)); disc(11, GOLD); disc(8.6, hue); disc(5, mixHex(hue, '#ffffff', 0.35));
    g.fillStyle = '#ffffff'; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(cx + sd * 2, cy - 1); g.quadraticCurveTo(cx + sd * 13, cy - 9, cx + sd * 17, cy - 3); g.quadraticCurveTo(cx + sd * 11, cy - 2, cx + sd * 13, cy + 2); g.quadraticCurveTo(cx + sd * 8, cy + 1, cx + sd * 2, cy + 2); g.fill(); }
    g.fillStyle = GL; g.fillRect(Math.round(cx) - 1, Math.round(cy) - 3, 2, 6); g.fillRect(Math.round(cx) - 3, Math.round(cy) - 1, 6, 2);
  }
  if (dv !== 6) for (const c of dv === 8 ? [7.6, W - 2.6] : dv === 5 ? [W - 3.2, W - 1.6] : [3.8, 9.9]) sconce(false, c, 64);
  else for (const c of [3, 6, 9, 12]) sconce(false, c, 64);
}
function drawPalaceCorridor(g: CanvasRenderingContext2D, P: (x: number, y: number, z: number) => Pt, poly: (pts: Pt[], col: string, a?: number) => void, info: InteriorInfo, H: number) {
  const onL = (y0: number, y2: number, z0: number, z1: number, col: string, a = 1) => poly([P(1, y0, z0), P(1, y2, z0), P(1, y2, z1), P(1, y0, z1)], col, a);
  // 허리판 · 금줄
  onL(1, H - 1, 8, 38, '#ece6da'); onL(1, H - 1, 38, 40, '#c9a23e'); onL(1, H - 1, 40, 41, '#f2dc98');
  for (let y = 2; y < H - 1; y += 1.5) onL(y, y + 0.03, 10, 36, '#d8d0c0');
  const box = (x0: number, y0: number, x2: number, y2: number, z0: number, z1: number, top: string, left: string, right: string) => {
    poly([P(x2, y0, z0), P(x2, y2, z0), P(x2, y2, z1), P(x2, y0, z1)], right);
    poly([P(x0, y2, z0), P(x2, y2, z0), P(x2, y2, z1), P(x0, y2, z1)], left);
    poly([P(x0, y0, z1), P(x2, y0, z1), P(x2, y2, z1), P(x0, y2, z1)], top);
  };
  for (const d of info.doors ?? []) {
    const y0 = d.j - 0.05, y2 = d.j + 1.05, DH = 66;
    // 문짝 (벽보다 살짝 들어간 어두운 틀 안에 두 장의 판)
    onL(y0, y2, 0, DH, '#7a5a32');
    onL(y0 + 0.06, y2 - 0.06, 0, DH - 4, '#a07a46');
    for (const [a0, a1, z0, z1] of [[y0 + 0.14, y2 - 0.14, 36, DH - 10], [y0 + 0.14, y2 - 0.14, 8, 30]] as const) { onL(a0, a1, z0, z1, '#b8905a'); onL(a0 + 0.04, a1 - 0.04, z0 + 2, z1 - 2, '#a8804c'); }
    onL(y0 + 0.5, y0 + 0.53, 2, DH - 6, '#6a4a28'); // 두 짝 사이
    // 금 손잡이 둘
    for (const yy of [y0 + 0.4, y0 + 0.66]) { const [hx, hy] = P(1.05, yy, 34); g.fillStyle = '#e8c86a'; g.fillRect(Math.round(hx) - 1, Math.round(hy) - 3, 2, 6); g.fillStyle = '#fff4c4'; g.fillRect(Math.round(hx) - 1, Math.round(hy) - 3, 1, 2); }
    // 튀어나온 문틀 (세 토막 상자 — 윗면 · 옆면이 보여 입체)
    box(1, y0 - 0.12, 1.1, y0, 0, DH + 6, '#fff8e6', '#e6dcc4', '#d4c8ac');
    box(1, y2, 1.1, y2 + 0.12, 0, DH + 6, '#fff8e6', '#e6dcc4', '#d4c8ac');
    box(1, y0 - 0.12, 1.12, y2 + 0.12, DH, DH + 9, '#fffaf0', '#ece2c8', '#d8ccb0');
    box(1, y0 - 0.16, 1.14, y2 + 0.16, DH + 9, DH + 11, '#f2d27a', '#d9b04a', '#b8902e'); // 금빛 처마
    // 문틀 발밑 문턱
    box(1, y0, 1.16, y2, 0, 1.5, '#d8d0c0', '#c8c0b0', '#b8b0a0');
  }
  // 문 사이 벽등 (금 받침 · 불빛)
  const ds = (info.doors ?? []).map((d) => d.j).sort((a, b) => a - b);
  for (let n = 0; n + 1 < ds.length; n++) {
    const y = (ds[n] + 1.05 + ds[n + 1] - 0.05) / 2, [lx, ly] = P(1.02, y, 62);
    g.fillStyle = '#c9a23e'; g.fillRect(Math.round(lx) - 1, Math.round(ly) - 2, 3, 8); g.fillRect(Math.round(lx) - 3, Math.round(ly) - 3, 7, 2);
    const glow = g.createRadialGradient(lx, ly - 6, 0, lx, ly - 6, 16); glow.addColorStop(0, 'rgba(255,240,190,0.85)'); glow.addColorStop(1, 'rgba(255,240,190,0)');
    g.fillStyle = glow; g.beginPath(); g.arc(lx, ly - 6, 16, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fffbe8'; g.beginPath(); g.ellipse(lx + 0.5, ly - 7, 2, 3, 0, 0, Math.PI * 2); g.fill();
  }
}

// ───────────────────────── 그림 ─────────────────────────
type Pt = [number, number];
/** 방 그림 (175차: 벽 · 바닥의 글씨는 txt — 3배 판으로 따로) */
export type RoomDraw = { canvas: HTMLCanvasElement; x: number; y: number; txt?: TextLayer | null };
let WALL = 100; // 벽 높이 px (32차: 염소대왕의 방은 거인이 앉을 만큼 높다)

function mixHex(a: string, b: string, t: number) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t);
  return `#${[16, 8, 0].map((s) => ch(s).toString(16).padStart(2, '0')).join('')}`;
}

function seg2(g: CanvasRenderingContext2D, a: Pt, b: Pt, col: string, w = 1) { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
function painter(minX: number, minY: number, W: number, H: number) {
  const c = document.createElement('canvas');
  c.width = Math.ceil(W); c.height = Math.ceil(H);
  const g = c.getContext('2d')!;
  const texts = captureText(g); // 175차: 글씨는 따로 받아 3배로 (방 · 가구 그림은 1배 도트 그대로)
  const P = (x: number, y: number, z: number): Pt => [(x - y) * (TW / 2) - minX, (x + y) * (TH / 2) - z - minY];
  const poly = (pts: Pt[], fill: string, alpha = 1) => {
    g.globalAlpha = alpha;
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    for (const p of pts.slice(1)) g.lineTo(p[0], p[1]);
    g.closePath(); g.fillStyle = fill; g.fill();
    g.globalAlpha = 1;
  };
  return { c, g, P, poly, texts };
}

const FLOORS: Record<string, [string, string]> = {
  temple: ['#8a3a2a', '#9a4632'], stone: ['#b8b0a2', '#aaa294'], prayer: ['#2f6a52', '#3a7a5e'], marble: ['#e4e0da', '#d6d2cc'], pale: ['#e2e8e6', '#d4dcda'],
  herring: ['#b4865a', '#a67a4e'], // 188차 파리 오스만 아파트: 헤링본 쪽마루
  ruin: ['#57544e', '#4f4c46'], // 277차 명월빌딩: 먼지 앉은 낡은 타일
  grey: ['#c8c8c4', '#bcbcb8'], terracotta: ['#b8704a', '#a8643e'], wood: ['#a0764e', '#946a44'], dark: ['#4a3426', '#3e2c20'], checker: ['#ece8e4', '#3a3434'],
  cloud: ['#ebe4d6', '#e2dacb'], labtile: ['#8a8e92', '#7e8286'], // 92차 속죄의 회당 (복제 시설): 찬 회색 타일
  jangpan: ['#d8b46a', '#d0ab62'],
  rubber: ['#3a3c40', '#34363a'],
  obsidian: ['#221818', '#1a1212'],
  sand: ['#d4bd8c', '#ccb482'], // 34차 놀이터 모래
  hinoki: ['#d2b07a', '#c8a56e'], // 120차 일식집 밝은 나무
  cntile: ['#7e766e', '#746c64'], // 164차 중국식 사원: 잿빛 네모 돌
  concrete: ['#66625c', '#5e5a54'], casinored: ['#5a1a20', '#4e161b'], // 287차 창고 사무실의 시멘트 바닥 · 지하 도박장의 붉은 융단
  wetconc: ['#5c6266', '#555b60'], pitdark: ['#2c2828', '#262222'], // 288차 얼음공장의 젖은 시멘트 · 링 층의 어두운 바닥
  maru: ['#b48452', '#a87a4a'], // 164차 법당 마루: 누런 나무
  teak: ['#b07a44', '#a4703c'], ycarpet: ['#1a2440', '#162038'], ywhite: ['#e8eaec', '#dcdfe2'], hkslab: ['#6a665e', '#646058'], hktile: ['#9aa89a', '#8e9c8e'], hkroof: ['#3c3c42', '#38383e'], // 294차 흑월채: 젖은 시멘트 골목 · 옛 모자이크 타일 · 타르 칠한 옥상
   // 292차 요트 갑판의 티크 · 카지노 살롱의 남색 융단 · 선교의 흰 바닥
};

/** 뭉게구름 한 덩이: 아래는 옅은 보랏빛 그늘, 위는 흰 빛 (도트 느낌이 나게 좌표를 반올림) */
const lerpN = (a: number, b: number, t: number) => a + (b - a) * t;
function cloudPuff(g: CanvasRenderingContext2D, x: number, y: number, r: number, a = 1) {
  x = Math.round(x); y = Math.round(y); r = Math.round(r);
  g.globalAlpha = a;
  g.fillStyle = '#cfd3e2'; g.beginPath(); g.ellipse(x, y + r * 0.22, r, r * 0.6, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#f4f3f0'; g.beginPath(); g.ellipse(x - r * 0.06, y, r * 0.94, r * 0.56, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x - r * 0.28, y - r * 0.2, r * 0.52, r * 0.3, 0, 0, Math.PI * 2); g.fill();
  g.globalAlpha = 1;
}

/** 19차: 천국 '환생의 테라스' — 벽 없이 구름 위에 뜬 흰 대리석 단. 뒤로는 먼 구름 봉우리, 가장자리 아래는 구름 바다 */
/** 46차 구름 위의 작은 섬: 먼 구름 봉우리 · 섬 밑의 뭉게구름 · 풀밭(작은 들꽃) · 출구에서 오두막까지 징검돌 */
function drawCloudIsle(z: Zone): RoomDraw {
  const info = z.interior!;
  const W = z.W, H = z.H;
  const M = 170;
  const minX = (0 - H) * (TW / 2) - M, maxX = W * (TW / 2) + M;
  const minY = -190, maxY = (W + H) * (TH / 2) + M;
  const { c, g, P, poly, texts } = painter(minX, minY, maxX - minX, maxY - minY);
  const VOID = TI.void;
  const floor = (i: number, j: number) => i >= 1 && j >= 1 && i < W - 1 && j < H - 1 && z.tiles[j * W + i] !== VOID;
  const hsh = (a: number, b: number) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
  for (let n = 0; n < 9; n++) { const [x, y] = P(-1.5 + n * 0.2, -1 + n * 1.8, 30 + hsh(n, 1) * 60); for (let k = 0; k < 4; k++) cloudPuff(g, x + (k - 1.5) * 22 + hsh(n, k) * 10, y + k * 9, 24 + hsh(k, n) * 16, 0.7); }
  for (let n = 0; n < 11; n++) { const [x, y] = P(-1 + n * 2, -1.5 + n * 0.2, 30 + hsh(n, 7) * 70); for (let k = 0; k < 4; k++) cloudPuff(g, x + (k - 1.5) * 22 + hsh(k, n + 3) * 10, y + k * 9, 24 + hsh(n + 2, k) * 16, 0.7); }
  for (let j = 0; j < H; j += 1.3) { const [x, y] = P(0.8, j, -6); cloudPuff(g, x, y, 26 + hsh(j, 2) * 10); }
  for (let i = 0; i < W; i += 1.3) { const [x, y] = P(i, 0.8, -6); cloudPuff(g, x, y, 26 + hsh(i, 5) * 10); }
  // 풀밭: 칸마다 조금씩 다른 초록 + 밝은 얼룩 + 작은 들꽃
  const greens = ['#cfe6b0', '#c6e0a4', '#d6ebba', '#bfdb9c'];
  for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) {
    if (!floor(i, j)) continue;
    poly([P(i - 0.01, j - 0.01, 0), P(i + 1.01, j - 0.01, 0), P(i + 1.01, j + 1.01, 0), P(i - 0.01, j + 1.01, 0)], greens[Math.floor(hsh(i, j) * 4)]);
    if (hsh(j, i) < 0.35) { const [x, y] = P(i + hsh(i, 3), j + hsh(4, j), 0); g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.ellipse(x, y, 10, 4, 0, 0, Math.PI * 2); g.fill(); }
    for (let k = 0; k < 3; k++) if (hsh(i * 3 + k, j * 5) < 0.28) { const [x, y] = P(i + hsh(i + k, 9), j + hsh(k, j + 2), 0); g.fillStyle = ['#ffffff', '#f6d860', '#f4a8c0', '#a8c8f4'][Math.floor(hsh(k, i + j) * 4)]; g.fillRect(Math.round(x), Math.round(y) - 2, 2, 2); g.fillStyle = '#7aa05a'; g.fillRect(Math.round(x), Math.round(y), 1, 2); }
  }
  // 섬 가장자리: 풀이 구름 위로 살짝 넘친다 · 앞쪽 아래 뭉게구름
  for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) {
    if (!floor(i, j)) continue;
    if (!floor(i + 1, j)) { poly([P(i + 1, j, 0), P(i + 1, j + 1, 0), P(i + 1, j + 1, -6), P(i + 1, j, -6)], '#a8c888'); const [x, y] = P(i + 1.3, j + 0.5, -20); cloudPuff(g, x, y, 22 + hsh(i, j) * 9); }
    if (!floor(i, j + 1)) { poly([P(i, j + 1, 0), P(i + 1, j + 1, 0), P(i + 1, j + 1, -6), P(i, j + 1, -6)], '#b8d498'); if (i !== info.exit.i) { const [x, y] = P(i + 0.5, j + 1.3, -20); cloudPuff(g, x, y, 22 + hsh(j, i) * 9); } }
  }
  // 징검돌: 출구에서 내 오두막 문까지
  const ex = info.exit;
  for (let k = 0; k <= 8; k++) { const t2 = k / 8, si = ex.i + 0.5 + (4.5 - ex.i - 0.5) * t2, sj = ex.j + 0.5 + (5.6 - ex.j - 0.5) * t2; const [x, y] = P(si, sj, 0.3); g.fillStyle = '#c8c0b0'; g.beginPath(); g.ellipse(x, y + 1, 9, 4.5, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#ece6da'; g.beginPath(); g.ellipse(x - 1, y, 8, 4, 0, 0, Math.PI * 2); g.fill(); }
  // 출구: 구름 계단 (황색날개가 안고 내려간다)
  for (let k = 2; k >= 0; k--) { const y0 = H - 1 + k * 0.55, z0 = -8 - k * 12; poly([P(ex.i, y0, z0), P(ex.i + 1, y0, z0), P(ex.i + 1, y0 + 0.55, z0), P(ex.i, y0 + 0.55, z0)], '#f4f1ea'); const [x, y] = P(ex.i + 1.1, y0 + 0.3, z0 - 10); cloudPuff(g, x, y, 12, 0.9); }
  return { canvas: c, x: minX, y: minY, txt: textLayer(texts) }; // 175차 벽의 글씨는 3배 판으로 따로
}
/**
 * 158차 도시마다 하나의 전망대(옥상): 발아래 실제 거리(작게 · 멀리 · 옅은 안개) → 이 건물의 앞 두 면(창 줄이 아래로 사라진다) →
 * 옥상 바닥(서울 콘크리트와 헬기장 · 방콕 티크 데크 · 홍콩 낡은 콘크리트와 방수 페인트) → 뒤 두 변의 낮은 벽 → 내려가는 계단.
 * 오른쪽 · 앞 난간과 망원경은 가구(내 몸과 앞뒤가 맞게)
 */
/** 167차 서울 전망대 헬기장 자리 (가운데 · 반 폭) */
const HELI = { x: (W: number) => W / 2 + 0.8, y: 5.9, r: 2.9 };
function drawRooftop(z: Zone, night: boolean): RoomDraw {
  const info = z.interior!, W = z.W, H = z.H, rc = info.roof ?? 'seoul', rcity = info.roofCity ?? rc; // 188차: 꾸밈(rc)과 도시(rcity) — 뉴욕 벽돌 · 파리 석회암 벽과 함석 지붕
  const paTop = rcity === 'paris'; // 189차 파리: 오스만 건물은 일곱 층 — 외벽이 일곱 층에서 길에 닿고(층마다 16), 길은 조금 더 가깝게(크게)
  const baTop = rcity === 'baba', low = paTop || baTop; // 311차 바바오요: 여덟 층 호텔 — 둘레는 함석지붕과 갈색 강
  const MX = 620, TOP = 420, BOT = 760, DROP = paTop ? 6 + 16 * 7 : baTop ? 6 + 16 * 8 : 360, K = low ? 0.6 : 0.42;
  const minX = (0 - H) * (TW / 2) - MX, maxX = W * (TW / 2) + MX;
  const minY = -TOP, maxY = (W + H) * (TH / 2) + BOT;
  const { c, g, P, poly, texts } = painter(minX, minY, maxX - minX, maxY - minY);
  const polyN = (pts: Pt[], fill: string, a = 1) => poly(pts, night && /^#[0-9a-f]{6}$/i.test(fill) ? mixHex(fill, '#10142a', 0.5) : fill, a); // 밤: 바깥이니 바닥 · 벽도 어둡게 (등 아래만 밝다)
  const hsh = (a: number, b: number) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
  // 1) 하늘 (위쪽 바탕) — 낮은 옅은 하늘빛 · 밤은 짙은 남빛 (도시 불빛이 밑에서 비친다)
  { const sky = g.createLinearGradient(0, 0, 0, c.height); if (night) { sky.addColorStop(0, '#060a18'); sky.addColorStop(0.55, '#121a30'); sky.addColorStop(1, '#2a2438'); } else { sky.addColorStop(0, '#9ec4e4'); sky.addColorStop(0.6, '#c8dcea'); sky.addColorStop(1, '#dfe6e8'); } g.fillStyle = sky; g.fillRect(0, 0, c.width, c.height); }
  // 2) 발아래 거리: 이 건물 가운데 칸이 옥상 가운데 바로 밑(DROP)에 오게, 칸을 K배로
  //   165차 다듬음: 칸 이음새 없이 · 먼 곳일수록 하늘빛에 녹는다(가운데서 잰 거리) · 찻길 차선과 차 · 횡단보도 · 공원 결 · 나무 ·
  //   건물은 층마다 창 줄(유리 건물은 띠 창 · 밤엔 군데군데 불) · 지붕 난간 띠와 실외기 · 방콕 물탱크 · 모서리 선
  const [rcx, rcy] = P(W / 2, H / 2, 0);
  const b0 = info.below;
  const skyC = night ? '#161c30' : '#cddcea';
  if (b0) {
    const S = b0.z, ci = b0.ci, cj = b0.cj, TI0 = Object.fromEntries(TYPES.map((t, k) => [t, k])) as Record<(typeof TYPES)[number], number>;
    const Q = (si: number, sj: number, sz = 0): Pt => [rcx + ((si - ci) - (sj - cj)) * (TW / 2) * K, rcy + DROP + ((si - ci) + (sj - cj)) * (TH / 2) * K - sz * K];
    const col: Record<number, string> = night
      ? { [TI0.lot]: '#23262c', [TI0.park]: '#18281e', [TI0.water]: '#0e1a2c', [TI0.walk]: '#34343a', [TI0.soi]: '#2a2a30', [TI0.road]: '#18181e', [TI0.median]: '#1e2a22', [TI0.cross]: '#18181e', [TI0.block]: '#202228' }
      : { [TI0.lot]: '#a49e90', [TI0.park]: '#6a9a52', [TI0.water]: '#5a8ab0', [TI0.walk]: '#c6c0b2', [TI0.soi]: '#958f85', [TI0.road]: '#55565c', [TI0.median]: '#709a5e', [TI0.cross]: '#55565c', [TI0.block]: '#8a867c' };
    if (baTop) { col[TI0.water] = night ? '#1a1c16' : '#7f7a54'; col[TI0.lot] = night ? '#23262c' : '#a89c86'; }
    const R = 52, i0 = Math.max(0, ci - R), i1 = Math.min(S.W - 1, ci + R), j0 = Math.max(0, cj - R), j1 = Math.min(S.H - 1, cj + R);
    const tw = (TW / 2) * K, th = (TH / 2) * K;
    const far = (si: number, sj: number) => Math.max(0, Math.min(1, (Math.hypot(si - ci, sj - cj) - 18) / (R - 18)));
    const tint = (hx: string, k: number) => mixHex(hx, skyC, Math.min(0.85, 0.04 + k * k * 0.8));
    const quadF = (pts: Pt[], fill: string) => { g.fillStyle = fill; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const q of pts.slice(1)) g.lineTo(q[0], q[1]); g.closePath(); g.fill(); };
    const vis = (x: number, y: number) => x > -tw * 3 && x < c.width + tw * 3 && y > -th * 3 && y < c.height + th * 3;
    // 땅: 칸마다 같은 색으로 테두리까지 칠해 이음새를 없앤다
    g.lineWidth = 1;
    // 189차: 구역 밖(지도 끝)도 하늘빛 빈칸 대신 안개 낀 도시 바닥으로 — 구역 끝 가까이 선 전망대(파리)에서 발아래 한쪽이 비어 보이던 것
    { const out0 = night ? '#1e2026' : '#9a958a';
      for (let sum = ci + cj - 2 * R; sum <= ci + cj + 2 * R; sum++) for (let si = Math.max(ci - R, sum - (cj + R)); si <= Math.min(ci + R, sum - (cj - R)); si++) {
        const sj = sum - si; if (si >= 0 && sj >= 0 && si < S.W && sj < S.H) continue;
        const [x, y] = Q(si, sj); if (!vis(x, y)) continue;
        const fill = tint(out0, Math.max(0.55, far(si, sj)));
        g.fillStyle = fill; g.strokeStyle = fill; g.beginPath(); g.moveTo(x, y); g.lineTo(x + tw, y + th); g.lineTo(x, y + th * 2); g.lineTo(x - tw, y + th); g.closePath(); g.fill(); g.stroke();
      } }
    for (let sum = i0 + j0; sum <= i1 + j1; sum++) for (let si = Math.max(i0, sum - j1); si <= Math.min(i1, sum - j0); si++) {
      const sj = sum - si, t = S.tiles[sj * S.W + si];
      const [x, y] = Q(si, sj);
      if (!vis(x, y)) continue;
      const fk = far(si, sj), fill = tint(col[t] ?? (night ? '#202228' : '#8a867c'), fk);
      g.fillStyle = fill; g.strokeStyle = fill; g.beginPath(); g.moveTo(x, y); g.lineTo(x + tw, y + th); g.lineTo(x, y + th * 2); g.lineTo(x - tw, y + th); g.closePath(); g.fill(); g.stroke();
      if (t === TI0.cross) { g.fillStyle = tint(night ? '#5a5a62' : '#ecebe6', fk); for (let q = 0; q < 3; q++) { const a0 = Q(si + 0.15 + q * 0.3, sj + 0.12), a1 = Q(si + 0.27 + q * 0.3, sj + 0.12), a2 = Q(si + 0.27 + q * 0.3, sj + 0.88), a3 = Q(si + 0.15 + q * 0.3, sj + 0.88); quadF([a0, a1, a2, a3], g.fillStyle as string); } }
      else if (t === TI0.park && hsh(si, sj) < 0.45) { g.fillStyle = tint(night ? '#14221a' : '#5a8a46', fk); g.fillRect(Math.round(x - 2 + hsh(sj, si) * 4), Math.round(y + th - 1), 2, 1); }
      else if (night && t === TI0.walk && hsh(si, sj) < 0.035) { const rg = g.createRadialGradient(x, y + th, 0, x, y + th, 9); rg.addColorStop(0, 'rgba(255,214,140,0.45)'); rg.addColorStop(1, 'rgba(255,214,140,0)'); g.fillStyle = rg; g.fillRect(x - 9, y + th - 9, 18, 18); } // 가로등 빛
    }
    // 차선 (차로 경계의 흰 점선) · 차 (위에서 본 작은 상자 — 밤엔 앞 불 · 뒤 붉은 불)
    const carCols = ['#e8e8ec', '#2a2c34', '#8a1e22', '#3a5a8a', '#a8acb4', '#f0c020', '#e8e8ec'];
    for (const l of S.lanes) {
      if (l.j < j0 || l.j > j1) continue;
      for (let si = Math.max(i0, l.i0); si < Math.min(i1, l.i1); si++) {
        const fk = far(si, l.j);
        if (fk > 0.95) continue;
        if (si % 2 === 0) { const e = l.dir > 0 ? l.j + 1 : l.j; quadF([Q(si + 0.15, e - 0.03), Q(si + 0.65, e - 0.03), Q(si + 0.65, e + 0.03), Q(si + 0.15, e + 0.03)], tint(night ? '#6a6658' : '#f2f0ea', fk)); }
        if (hsh(si * 1.7, l.j * 2.3) < 0.085) {
          const cc = tint(night ? mixHex(carCols[Math.floor(hsh(si, l.j) * carCols.length)], '#000000', 0.55) : carCols[Math.floor(hsh(si, l.j) * carCols.length)], fk), y0 = l.j + 0.22, y1 = l.j + 0.78;
          quadF([Q(si, y1, 0), Q(si + 1.4, y1, 0), Q(si + 1.4, y1, 9), Q(si, y1, 9)], mixHex(cc, '#000000', 0.25));
          quadF([Q(si + 1.4, y0, 0), Q(si + 1.4, y1, 0), Q(si + 1.4, y1, 9), Q(si + 1.4, y0, 9)], mixHex(cc, '#000000', 0.4));
          quadF([Q(si, y0, 9), Q(si + 1.4, y0, 9), Q(si + 1.4, y1, 9), Q(si, y1, 9)], cc);
          quadF([Q(si + 0.45, y0 + 0.05, 10), Q(si + 0.95, y0 + 0.05, 10), Q(si + 0.95, y1 - 0.05, 10), Q(si + 0.45, y1 - 0.05, 10)], night ? 'rgba(10,14,22,0.8)' : 'rgba(40,52,66,0.55)');
          if (night) { const hx = l.dir > 0 ? si + 1.4 : si, [x, y] = Q(hx + l.dir * 0.8, (y0 + y1) / 2, 2); const rg = g.createRadialGradient(x, y, 0, x, y, 10); rg.addColorStop(0, 'rgba(255,240,200,0.5)'); rg.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = rg; g.fillRect(x - 10, y - 10, 20, 20); const [tx, ty] = Q(l.dir > 0 ? si : si + 1.4, (y0 + y1) / 2, 4); g.fillStyle = 'rgba(255,60,50,0.85)'; g.fillRect(Math.round(tx) - 1, Math.round(ty) - 1, 2, 2); }
        }
      }
    }
    // 나무: 둥근 잎 (밤엔 짙게)
    for (const pr of S.props) {
      if (pr.i < i0 || pr.i > i1 || pr.j < j0 || pr.j > j1 || (pr.kind !== 'tree' && pr.kind !== 'ktree')) continue;
      const fk = far(pr.i, pr.j), [x, y] = Q(pr.i + 0.5, pr.j + 0.5, 0);
      if (!vis(x, y)) continue;
      g.fillStyle = 'rgba(0,0,0,0.18)'; g.beginPath(); g.ellipse(x + 2, y + 1, 5, 2, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = tint(night ? '#1a2e20' : '#4a7a3a', fk); g.beginPath(); g.arc(x, y - 6, 4.6, 0, Math.PI * 2); g.fill();
      g.fillStyle = tint(night ? '#22402a' : '#6c9c50', fk); g.beginPath(); g.arc(x - 1.3, y - 7.4, 2.4, 0, Math.PI * 2); g.fill();
    }
    // 건물: 뒤에서 앞으로
    const bs = S.buildings.filter((b) => b.i0 + b.w >= i0 && b.i0 <= i1 && b.j0 + b.d >= j0 && b.j0 <= j1 && !b.forest && !b.ghost && !(b.i0 >= b0.bi0 && b.i0 < b0.bi1 && b.j0 >= b0.bj0 && b.j0 < b0.bj1)).sort((a, b) => a.i0 + a.j0 + a.w + a.d - (b.i0 + b.j0 + b.w + b.d));
    const city = S.city ?? S.id.split('-')[0];
    for (const b of bs) {
      const hh = Math.min(300, Math.max(8, b.h * 0.85)), up = hh * K;
      const A = Q(b.i0, b.j0 + b.d), B = Q(b.i0 + b.w, b.j0 + b.d), C = Q(b.i0 + b.w, b.j0);
      if (Math.max(A[0], B[0], C[0]) < -20 || Math.min(A[0], B[0], C[0]) > c.width + 20 || A[1] - up > c.height + 20 || B[1] < -20) continue;
      const fk = far(b.i0 + b.w / 2, b.j0 + b.d / 2);
      const glassy = !baTop && (b.cat === 'office' || b.cat === 'hotel' || !!b.citytop || hh > 200);
      const wall0 = b.color && /^#[0-9a-f]{6}$/i.test(b.color) ? b.color : '#c8c0b2';
      const wall = glassy && !night ? mixHex(wall0, '#7a8a9a', 0.45) : wall0;
      const cL = night ? tint('#2e323c', fk) : tint(mixHex(wall, '#000000', 0.06), fk), cR = night ? tint('#22252d', fk) : tint(mixHex(wall, '#000000', 0.3), fk), cT = night ? tint('#383c48', fk) : tint(mixHex(wall, '#ffffff', 0.2), fk);
      quadF([A, B, [B[0], B[1] - up], [A[0], A[1] - up]], cL);
      quadF([B, C, [C[0], C[1] - up], [B[0], B[1] - up]], cR);
      // 층마다 창: 유리 건물은 띠 창 · 나머지는 칸마다 창 둘
      const fl = 15 * K, win = night ? '#12151c' : glassy ? '#4e6a86' : '#4a5260';
      for (const [P0, P1, n, side] of [[A, B, b.w, 0], [B, C, b.d, 1]] as [Pt, Pt, number, number][]) {
        for (let zz = fl * 0.7, row = 0; zz < up - fl * 0.5; zz += fl, row++) {
          if (glassy && !night) { const k0 = 0.04, k1 = 0.96; quadF([[P0[0] + (P1[0] - P0[0]) * k0, P0[1] + (P1[1] - P0[1]) * k0 - zz], [P0[0] + (P1[0] - P0[0]) * k1, P0[1] + (P1[1] - P0[1]) * k1 - zz], [P0[0] + (P1[0] - P0[0]) * k1, P0[1] + (P1[1] - P0[1]) * k1 - zz - fl * 0.55], [P0[0] + (P1[0] - P0[0]) * k0, P0[1] + (P1[1] - P0[1]) * k0 - zz - fl * 0.55]], tint(side ? '#3e566e' : mixHex('#5a7896', '#a8c4dc', hsh(b.i0, row) * 0.4), fk)); continue; }
          const per = glassy ? 3 : 2;
          for (let q = 0; q < n * per; q++) {
            const t = (q + 0.5) / (n * per), x = P0[0] + (P1[0] - P0[0]) * t, y = P0[1] + (P1[1] - P0[1]) * t - zz;
            const lit = night && hsh(b.i0 * 3 + q + side * 7, b.j0 + row * 5) < (glassy ? 0.5 : 0.42);
            g.fillStyle = lit ? tint(hsh(q, row) < 0.22 ? '#cfe6ff' : '#ffd890', fk * 0.6) : tint(win, fk);
            g.fillRect(Math.round(x - 1), Math.round(y - fl * 0.55), 2, Math.max(2, Math.round(fl * 0.5)));
          }
        }
      }
      // 지붕 · 난간 띠 · 옥상 설비
      const T0 = Q(b.i0, b.j0, hh), T1 = Q(b.i0 + b.w, b.j0, hh), T2 = Q(b.i0 + b.w, b.j0 + b.d, hh), T3 = Q(b.i0, b.j0 + b.d, hh);
      quadF([T0, T1, T2, T3], cT);
      if (baTop && !night && hsh(b.i0 * 2, b.j0) < 0.62) { // 311차 함석지붕: 골과 녹
        quadF([T0, T1, T2, T3], tint(['#a9b0ae', '#9aa49f', '#b3aea2', '#a4705a'][Math.floor(hsh(b.j0, b.i0 * 3) * 4)], fk)); g.strokeStyle = tint('#7e8784', fk); g.lineWidth = 1;
        for (let q = 0.5; q < b.w; q += 0.5) { const p0 = Q(b.i0 + q, b.j0, hh), p1 = Q(b.i0 + q, b.j0 + b.d, hh); g.globalAlpha = 0.45; g.beginPath(); g.moveTo(p0[0], p0[1]); g.lineTo(p1[0], p1[1]); g.stroke(); } g.globalAlpha = 1;
        for (let q = 0; q < (b.w * b.d) / 14; q++) { const u = b.i0 + hsh(b.i0 + q, b.j0 * 3) * (b.w - 1), v = b.j0 + hsh(b.j0 + q, b.i0 * 5) * (b.d - 0.6); quadF([Q(u, v, hh), Q(u + 0.9, v, hh), Q(u + 0.9, v + 0.5, hh), Q(u, v + 0.5, hh)], tint('#a5674a', fk)); }
      } else if (b.w >= 2 && b.d >= 2) {
        const e = 0.18, I0 = Q(b.i0 + e, b.j0 + e, hh), I1 = Q(b.i0 + b.w - e, b.j0 + e, hh), I2 = Q(b.i0 + b.w - e, b.j0 + b.d - e, hh), I3 = Q(b.i0 + e, b.j0 + b.d - e, hh);
        quadF([I0, I1, I2, I3], night ? tint('#30343e', fk) : tint(mixHex(wall, '#ffffff', 0.08), fk));
        const nAc = Math.min(3, Math.floor((b.w * b.d) / 14));
        for (let n = 0; n < nAc; n++) { const [x, y] = Q(b.i0 + 0.6 + hsh(b.i0 + n, b.j0) * (b.w - 1.2), b.j0 + 0.6 + hsh(b.j0 + n, b.i0) * (b.d - 1.2), hh); g.fillStyle = tint(night ? '#4a4e58' : '#eceae4', fk); g.fillRect(Math.round(x - 2), Math.round(y - 3), 4, 3); g.fillStyle = tint(night ? '#2a2d34' : '#9a9a96', fk); g.fillRect(Math.round(x - 2), Math.round(y), 4, 1); }
        if (city === 'bkk' && !glassy && hsh(b.i0, b.j0 * 3) < 0.6) { const [x, y] = Q(b.i0 + 0.8 + hsh(b.j0, b.i0) * (b.w - 1.6), b.j0 + 0.8, hh); g.fillStyle = tint(night ? '#1a3050' : '#2a6aa8', fk); g.fillRect(Math.round(x - 2), Math.round(y - 6), 4, 6); g.fillStyle = tint(night ? '#24406a' : '#5a9ad8', fk); g.beginPath(); g.ellipse(x, y - 6, 2, 1, 0, 0, Math.PI * 2); g.fill(); }
      }
      // 모서리: 지붕 앞 두 변은 밝게 · 앞 세로 모서리는 어둡게 (손으로 찍은 도트처럼 또렷하게)
      g.lineWidth = 1;
      g.strokeStyle = night ? 'rgba(255,255,255,0.06)' : `rgba(255,255,255,${0.35 * (1 - fk)})`; g.beginPath(); g.moveTo(T3[0], T3[1]); g.lineTo(T2[0], T2[1]); g.lineTo(T1[0], T1[1]); g.stroke();
      g.strokeStyle = `rgba(0,0,0,${0.22 * (1 - fk)})`; g.beginPath(); g.moveTo(B[0], B[1]); g.lineTo(B[0], B[1] - up); g.stroke();
    }
    // 아득함: 위(먼 쪽)로 갈수록 하늘에 녹는 옅은 띠 하나 (전체를 덮던 안개는 걷었다)
    const hz = g.createLinearGradient(0, 0, 0, rcy); hz.addColorStop(0, night ? 'rgba(22,28,48,0.5)' : 'rgba(205,220,234,0.5)'); hz.addColorStop(1, night ? 'rgba(22,28,48,0)' : 'rgba(205,220,234,0)');
    g.fillStyle = hz; g.fillRect(0, 0, c.width, rcy);
  }
  // 3) 이 건물의 앞 두 면: 옥상 가장자리에서 거리까지 — 층마다 창 · 서울 유리벽(세로 창틀 · 하늘 반사) · 방콕 콘도(발코니 띠 · 실외기 · 화분) ·
  //    홍콩 타일 벽(작은 창 · 창 밑 실외기 · 빨래 장대). 아래로 갈수록 옅어져 안개 속 거리로 사라진다 (따로 그려 아래쪽을 지운다)
  {
    const fx0 = Math.floor(P(0, H - 1, 0)[0]) - 2, fx1 = Math.ceil(P(W - 1, 0, 0)[0]) + 2, fy0 = Math.floor(P(W - 1, 0, 0)[1]) - 2, fy1 = Math.ceil(P(W - 1, H - 1, -DROP)[1]) + 2;
    const fc = document.createElement('canvas'); fc.width = Math.max(1, fx1 - fx0); fc.height = Math.max(1, fy1 - fy0);
    const f2 = fc.getContext('2d')!;
    f2.translate(-fx0, -fy0);
    const qf = (pts: Pt[], fill: string | CanvasGradient) => { f2.fillStyle = fill; f2.beginPath(); f2.moveTo(pts[0][0], pts[0][1]); for (const q of pts.slice(1)) f2.lineTo(q[0], q[1]); f2.closePath(); f2.fill(); };
    const faceC = rcity === 'paris' ? '#e4d9c3' : rcity === 'dubai' ? '#7a96aa' : rcity === 'baba' ? '#e6d2a8' : rcity === 'nyc' ? '#8c4c3a' : rc === 'seoul' ? '#5c7390' : rc === 'bkk' ? '#e0d4bc' : '#d6cfbf';
    // 두 면 (왼쪽 앞면 · 오른쪽 앞면) — face(u, z): u는 면을 따라 0..n칸
    const faces: { at: (u: number, z: number) => Pt; n: number; dark: number }[] = [
      { at: (u, zz) => P(u, H - 1, zz), n: W - 1, dark: 0 },
      { at: (u, zz) => P(W - 1, H - 1 - u, zz), n: H - 1, dark: 0.22 },
    ];
    const FL = 16;
    for (const fa of faces) {
      const base = night ? mixHex(faceC, '#0c1020', 0.7) : mixHex(faceC, '#000000', fa.dark);
      qf([fa.at(0, 0), fa.at(fa.n, 0), fa.at(fa.n, -DROP), fa.at(0, -DROP)], base);
      for (let zz = -6, row = 0; zz > -DROP; zz -= FL, row++) {
        if (rc === 'seoul') { // 유리 띠 (하늘이 비친다) · 층 사이 검은 띠 · 세로 창틀
          const gl = f2.createLinearGradient(fa.at(0, zz)[0], 0, fa.at(fa.n, zz)[0], 0);
          if (night) { gl.addColorStop(0, '#1a2234'); gl.addColorStop(1, '#141a28'); } else { gl.addColorStop(0, mixHex('#9cc0dc', '#000000', fa.dark)); gl.addColorStop(0.5, mixHex('#6a8eae', '#000000', fa.dark)); gl.addColorStop(1, mixHex('#a8c8e0', '#000000', fa.dark)); }
          qf([fa.at(0.05, zz), fa.at(fa.n - 0.05, zz), fa.at(fa.n - 0.05, zz - FL + 4), fa.at(0.05, zz - FL + 4)], gl);
          for (let u = 0; u < fa.n; u += 0.5) { const lit = night && hsh(u * 3 + fa.dark * 10, row) < 0.38; if (lit) qf([fa.at(u + 0.04, zz - 1), fa.at(u + 0.46, zz - 1), fa.at(u + 0.46, zz - FL + 5), fa.at(u + 0.04, zz - FL + 5)], hsh(u, row) < 0.3 ? 'rgba(200,226,255,0.8)' : 'rgba(255,216,150,0.75)'); const a1 = fa.at(u, zz), a2 = fa.at(u, zz - FL + 4); f2.strokeStyle = night ? 'rgba(0,0,0,0.5)' : 'rgba(40,52,66,0.5)'; f2.lineWidth = 1; f2.beginPath(); f2.moveTo(a1[0], a1[1]); f2.lineTo(a2[0], a2[1]); f2.stroke(); }
        } else {
          for (let u = 0; u < fa.n; u++) {
            const lit = night && hsh(u * 3 + fa.dark * 10, row) < (rc === 'bkk' ? 0.4 : 0.48);
            const wc = lit ? (hsh(u, row) < 0.25 ? '#cfe2ff' : '#ffd38a') : night ? '#0e111a' : mixHex(rc === 'bkk' ? '#3e4a58' : '#4a5562', '#000000', fa.dark * 0.6);
            const wu0 = rc === 'hk' ? 0.28 : rcity === 'paris' ? 0.26 : 0.16, wu1 = rc === 'hk' ? 0.72 : rcity === 'paris' ? 0.74 : 0.84, wz = rc === 'hk' ? 7 : rcity === 'paris' ? 11 : 9; // 188차 파리: 좁고 키 큰 창
            qf([fa.at(u + wu0, zz - 2), fa.at(u + wu1, zz - 2), fa.at(u + wu1, zz - 2 - wz), fa.at(u + wu0, zz - 2 - wz)], wc);
            if (!night) { const a1 = fa.at(u + (wu0 + wu1) / 2, zz - 2), a2 = fa.at(u + (wu0 + wu1) / 2, zz - 2 - wz); f2.strokeStyle = 'rgba(255,255,255,0.35)'; f2.lineWidth = 1; f2.beginPath(); f2.moveTo(a1[0], a1[1]); f2.lineTo(a2[0], a2[1]); f2.stroke(); } // 창틀
            if (rc === 'hk' && hsh(u * 5, row * 3) < 0.4) qf([fa.at(u + 0.32, zz - 11), fa.at(u + 0.68, zz - 11), fa.at(u + 0.68, zz - 15), fa.at(u + 0.32, zz - 15)], night ? '#3a3e46' : '#ecebe6'); // 창 밑 실외기
            if (rc === 'hk' && hsh(u * 7, row) < 0.12 && !night) { const a1 = fa.at(u + 0.5, zz - 3), a2 = fa.at(u + 0.5, zz - 3), dx = fa.dark ? 10 : -10; f2.strokeStyle = '#8a7a62'; f2.lineWidth = 1; f2.beginPath(); f2.moveTo(a1[0], a1[1]); f2.lineTo(a2[0] + dx, a2[1] + 5); f2.stroke(); f2.fillStyle = ['#c84a4a', '#4a7ac8', '#e8e4d8'][Math.floor(hsh(u, row * 9) * 3)]; f2.fillRect(Math.round(a1[0] + dx * 0.5) - 2, Math.round(a1[1] + 2.5), 4, 4); } // 빨래 장대
          }
          if (rcity === 'paris') { // 188차 오스만 파사드: 층 띠(코니스) · 2층 · 5층에 길게 이어진 무쇠 발코니 · 창 위 작은 처마
            qf([fa.at(0, zz - 13.5), fa.at(fa.n, zz - 13.5), fa.at(fa.n, zz - 14.5), fa.at(0, zz - 14.5)], night ? '#2a2a34' : mixHex('#cfc3aa', '#000000', fa.dark));
            for (let u = 0; u < fa.n; u++) qf([fa.at(u + 0.22, zz - 1), fa.at(u + 0.78, zz - 1), fa.at(u + 0.78, zz - 2.2), fa.at(u + 0.22, zz - 2.2)], night ? '#30303a' : mixHex('#d8ccb4', '#000000', fa.dark));
            if (row === 6) { qf([fa.at(0, zz + 4), fa.at(fa.n, zz + 4), fa.at(fa.n, zz - 12), fa.at(0, zz - 12)], night ? '#2a2418' : mixHex('#cfc3aa', '#000000', fa.dark)); for (let u = 0; u < fa.n; u++) { qf([fa.at(u + 0.08, zz + 3), fa.at(u + 0.92, zz + 3), fa.at(u + 0.92, zz - 7), fa.at(u + 0.08, zz - 7)], night ? (hsh(u, 9) < 0.7 ? '#ffd890' : '#3a3428') : mixHex('#3a4048', '#000000', fa.dark)); qf([fa.at(u + 0.04, zz - 7), fa.at(u + 0.96, zz - 7), fa.at(u + 0.96, zz - 10), fa.at(u + 0.04, zz - 10)], ['#7a1e22', '#1e4a3a', '#1e2a4a', '#2a2a2a'][Math.floor(hsh(u * 3, fa.dark * 9) * 4)]); } } // 1층 가게: 유리 진열창 · 천 차양 (밤엔 불 켜진 진열창)
            if (row === 1 || row === 4) { qf([fa.at(0, zz - 12.5), fa.at(fa.n, zz - 12.5), fa.at(fa.n, zz - 13.5), fa.at(0, zz - 13.5)], night ? '#1a1a20' : '#24221f'); for (let u = 0; u < fa.n; u += 0.12) { const a1 = fa.at(u, zz - 9), a2 = fa.at(u, zz - 12.5); f2.strokeStyle = night ? 'rgba(20,20,26,0.9)' : 'rgba(30,28,26,0.85)'; f2.lineWidth = 1; f2.beginPath(); f2.moveTo(a1[0], a1[1]); f2.lineTo(a2[0], a2[1]); f2.stroke(); } qf([fa.at(0, zz - 8.6), fa.at(fa.n, zz - 8.6), fa.at(fa.n, zz - 9.4), fa.at(0, zz - 9.4)], night ? '#1a1a20' : '#24221f'); }
          } else if (rcity === 'nyc') { // 188차 뉴욕 벽돌: 창 위 흰 상인방 · 세 칸마다 검은 비상계단 (층마다 발판 · 비스듬한 사다리)
            for (let u = 0; u < fa.n; u++) qf([fa.at(u + 0.12, zz - 0.5), fa.at(u + 0.88, zz - 0.5), fa.at(u + 0.88, zz - 2), fa.at(u + 0.12, zz - 2)], night ? '#3a3a40' : mixHex('#e8e2d4', '#000000', fa.dark));
            for (let u = 1; u < fa.n - 1; u += 3) { qf([fa.at(u - 0.1, zz - 12), fa.at(u + 1.1, zz - 12), fa.at(u + 1.1, zz - 13), fa.at(u - 0.1, zz - 13)], night ? '#121216' : '#1c1c1e'); const a1 = fa.at(u + 0.1, zz - 12.5), a2 = fa.at(u + 0.9, zz - 12.5 + FL); f2.strokeStyle = night ? 'rgba(18,18,22,0.9)' : 'rgba(26,26,28,0.9)'; f2.lineWidth = 1; f2.beginPath(); f2.moveTo(a1[0], a1[1]); f2.lineTo(a2[0], a2[1]); f2.stroke(); }
          } else if (rc === 'bkk') { // 발코니 띠 (층 아래 밝은 슬래브 · 난간 줄) · 군데군데 실외기 · 화분
            qf([fa.at(0, zz - 12), fa.at(fa.n, zz - 12), fa.at(fa.n, zz - 14.5), fa.at(0, zz - 14.5)], night ? '#2a2e3a' : mixHex('#f4efe4', '#000000', fa.dark));
            const r0 = fa.at(0, zz - 9), r1 = fa.at(fa.n, zz - 9); f2.strokeStyle = night ? 'rgba(120,130,150,0.35)' : 'rgba(70,74,80,0.55)'; f2.lineWidth = 1; f2.beginPath(); f2.moveTo(r0[0], r0[1]); f2.lineTo(r1[0], r1[1]); f2.stroke();
            for (let u = 0; u < fa.n; u++) if (hsh(u * 3, row * 7 + fa.dark) < 0.16) qf([fa.at(u + 0.62, zz - 6), fa.at(u + 0.92, zz - 6), fa.at(u + 0.92, zz - 11.5), fa.at(u + 0.62, zz - 11.5)], night ? '#3a3e48' : '#efeee8');
            for (let u = 0; u < fa.n; u++) if (hsh(u * 9, row * 2 + fa.dark) < 0.1 && !night) { const [px, py] = fa.at(u + 0.3, zz - 9); f2.fillStyle = '#4a8a3e'; f2.beginPath(); f2.arc(px, py - 1, 2.2, 0, Math.PI * 2); f2.fill(); }
          }
        }
      }
    }
    // 모서리 기둥 띠 (두 면이 만나는 곳)
    { const f0 = faces[0], n0 = f0.n; qf([f0.at(n0 - 0.12, 0), f0.at(n0, 0), f0.at(n0, -DROP), f0.at(n0 - 0.12, -DROP)], night ? '#1a1e2a' : mixHex(faceC, '#000000', 0.12)); }
    // 아래로 갈수록 지운다 (안개 속으로)
    f2.setTransform(1, 0, 0, 1, 0, 0);
    f2.globalCompositeOperation = 'destination-in';
    const top0 = P(0, H - 1, 0)[1] - fy0, bot = P(W - 1, H - 1, -DROP * (low ? 1 : 0.9))[1] - fy0;
    const mk = f2.createLinearGradient(0, top0, 0, bot); mk.addColorStop(0, 'rgba(0,0,0,1)'); mk.addColorStop(low ? 0.9 : 0.55, 'rgba(0,0,0,1)'); mk.addColorStop(low ? 1 : 0.8, 'rgba(0,0,0,0.6)'); mk.addColorStop(1, low ? 'rgba(0,0,0,0.6)' : 'rgba(0,0,0,0)'); // 189차 파리: 낮은 건물이라 1층까지 보인다
    f2.fillStyle = mk; f2.fillRect(0, 0, fc.width, fc.height);
    f2.globalCompositeOperation = 'source-over';
    // 안개 빛을 살짝 입힌다 (아래쪽일수록)
    f2.globalCompositeOperation = 'source-atop';
    const hz2 = f2.createLinearGradient(0, top0, 0, bot); hz2.addColorStop(0, 'rgba(0,0,0,0)'); hz2.addColorStop(0.5, night ? 'rgba(22,28,48,0.15)' : 'rgba(205,220,234,0.2)'); hz2.addColorStop(1, night ? 'rgba(22,28,48,0.75)' : 'rgba(205,220,234,0.8)');
    f2.fillStyle = hz2; f2.fillRect(0, 0, fc.width, fc.height);
    f2.globalCompositeOperation = 'source-over';
    g.drawImage(fc, fx0, fy0);
  }
  // 4) 슬래브 두께 (가장자리 띠)
  polyN([P(0, H - 1, 0), P(W - 1, H - 1, 0), P(W - 1, H - 1, -9), P(0, H - 1, -9)], rcity === 'paris' ? '#8a949a' : rc === 'bkk' ? '#8a6a4a' : '#8a8680');
  polyN([P(W - 1, 0, 0), P(W - 1, H - 1, 0), P(W - 1, H - 1, -9), P(W - 1, 0, -9)], rcity === 'paris' ? '#6e787e' : rc === 'bkk' ? '#6e5038' : '#6e6a64');
  // 5) 옥상 바닥
  for (let j = 0; j < H - 1; j++) for (let i = 0; i < W - 1; i++) {
    const n = hsh(i, j), q = [P(i, j, 0), P(i + 1, j, 0), P(i + 1, j + 1, 0), P(i, j + 1, 0)];
    if (rcity === 'paris') { // 188차 파리 함석 지붕: 회청색 판 · 0.5칸마다 솟은 이음(밝은 줄 · 그늘 줄) · 군데군데 빗물 얼룩
      polyN(q, n < 0.5 ? '#949ea6' : '#8e98a0');
      for (const u of [0, 0.5]) { polyN([P(i + u, j, 0.2), P(i + u + 0.04, j, 0.2), P(i + u + 0.04, j + 1, 0.2), P(i + u, j + 1, 0.2)], '#b4bec6'); polyN([P(i + u + 0.04, j, 0.2), P(i + u + 0.07, j, 0.2), P(i + u + 0.07, j + 1, 0.2), P(i + u + 0.04, j + 1, 0.2)], '#6c767e'); }
      if (n > 0.88) polyN([P(i + 0.2, j + 0.2, 0.1), P(i + 0.8, j + 0.25, 0.1), P(i + 0.75, j + 0.8, 0.1), P(i + 0.25, j + 0.75, 0.1)], '#7a848c', 0.5);
    } else if (rc === 'bkk') { // 티크 데크: 판자 넷
      for (let k = 0; k < 4; k++) polyN([P(i + k * 0.25, j, 0), P(i + k * 0.25 + 0.23, j, 0), P(i + k * 0.25 + 0.23, j + 1, 0), P(i + k * 0.25, j + 1, 0)], (k + j) % 2 ? '#9a6e46' : '#a87a4e');
    } else if (rc === 'hk') { // 낡은 콘크리트 · 군데군데 초록 방수 페인트 · 얼룩
      polyN(q, n < 0.5 ? '#a29e96' : '#9a968e');
      if (hsh(i * 3, j * 7) < 0.33) polyN([P(i + 0.1, j + 0.1, 0.1), P(i + 0.9, j + 0.15, 0.1), P(i + 0.85, j + 0.9, 0.1), P(i + 0.15, j + 0.85, 0.1)], '#4a7a5a', 0.55);
      if (n > 0.86) { const [x, y] = P(i + 0.5, j + 0.5, 0.2); g.fillStyle = 'rgba(40,36,30,0.25)'; g.beginPath(); g.ellipse(x, y, 14, 6, 0, 0, Math.PI * 2); g.fill(); }
    } else { // 서울: 밝은 회색 콘크리트 판 · 넷째 줄마다 줄눈
      polyN(q, (i + j) % 2 ? '#bcbab4' : '#c4c2bc');
      if (i % 4 === 0) { const a = P(i, j, 0.1), b2 = P(i, j + 1, 0.1); g.strokeStyle = 'rgba(70,70,66,0.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b2[0], b2[1]); g.stroke(); }
    }
  }
  if (rc === 'seoul') { // 헬기장: 짙은 초록 바탕 · 노란 원 · 흰 H (실제 헬기는 오지 않는다)
    const cx = HELI.x(W), cy = HELI.y, hs = HELI.r; // 167차: 계단실(앞 가운데)에 겹치지 않게 조금 뒤 · 오른쪽으로
    polyN([P(cx - hs, cy - hs, 0.2), P(cx + hs, cy - hs, 0.2), P(cx + hs, cy + hs, 0.2), P(cx - hs, cy + hs, 0.2)], '#3a5a48');
    const [ex, ey] = P(cx, cy, 0.3); g.strokeStyle = '#f2c21e'; g.lineWidth = 4; g.beginPath(); g.ellipse(ex, ey, (hs - 0.6) * TW * 0.5 * 1.41, (hs - 0.6) * TH * 0.5 * 1.41, 0, 0, Math.PI * 2); g.stroke();
    const Hs = (pts: [number, number][]) => polyN(pts.map(([a, b2]) => P(cx + a, cy + b2, 0.4)), '#f4f4f0');
    Hs([[-1.1, -1.1], [-0.7, -1.1], [-0.7, 1.1], [-1.1, 1.1]]); Hs([[0.7, -1.1], [1.1, -1.1], [1.1, 1.1], [0.7, 1.1]]); Hs([[-0.7, -0.18], [0.7, -0.18], [0.7, 0.18], [-0.7, 0.18]]);
  }
  if (night) { // 밤의 빛 웅덩이: 서울 헬기장 가장자리 초록 표시등 · 홍콩 네온 간판이 바닥에 번진 빛
    const pool = (x: number, y: number, r: number, col: string) => { const rg = g.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, col); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.fillRect(x - r, y - r * 0.6, r * 2, r * 1.2); };
    if (rc === 'seoul') { for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2, [x, y] = P(HELI.x(W) + Math.cos(a) * (HELI.r + 0.1), HELI.y + Math.sin(a) * (HELI.r + 0.1), 0.4); pool(x, y, 10, 'rgba(120,255,150,0.45)'); g.fillStyle = '#b8ffc8'; g.fillRect(x - 1, y - 1, 2, 2); } const [lx, ly] = P(10, 3.5, 0); pool(lx, ly, 90, 'rgba(255,236,200,0.22)'); }
    if (rc === 'hk') { const [x1, y1] = P(9.5, 2.6, 0), [x2, y2] = P(12, 2.6, 0); pool(x1, y1, 80, 'rgba(255,60,90,0.3)'); pool(x2, y2, 80, 'rgba(70,150,255,0.28)'); const [x3, y3] = P(6.5, 6, 0); pool(x3, y3, 70, 'rgba(255,220,150,0.2)'); }
  }
  if (rc === 'bkk' && night) for (const [a, b2] of [[3, 5], [7, 7], [11, 7], [4, 9]]) { const [x, y] = P(a, b2, 0.3); const rg = g.createRadialGradient(x, y, 0, x, y, 70); rg.addColorStop(0, 'rgba(255,200,120,0.28)'); rg.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = rg; g.fillRect(x - 70, y - 40, 140, 80); } // 줄전구 아래 번지는 빛
  if (rc === 'bkk') { // 루프톱 바의 줄전구 두 줄 (늘어진 전선 · 밤엔 불)
    for (const jj of [3.4, 7.6]) {
      const a = P(0.6, jj, 74), b2 = P(W - 1.6, jj, 74), m = P((W - 1) / 2, jj, 58);
      g.strokeStyle = night ? 'rgba(40,30,20,0.7)' : 'rgba(40,34,28,0.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(m[0] * 2 - (a[0] + b2[0]) / 2, m[1] * 2 - (a[1] + b2[1]) / 2, b2[0], b2[1]); g.stroke();
      for (let k = 1; k < 18; k++) {
        const t2 = k / 18, cx = m[0] * 2 - (a[0] + b2[0]) / 2, cy = m[1] * 2 - (a[1] + b2[1]) / 2;
        const x = (1 - t2) * (1 - t2) * a[0] + 2 * (1 - t2) * t2 * cx + t2 * t2 * b2[0], y = (1 - t2) * (1 - t2) * a[1] + 2 * (1 - t2) * t2 * cy + t2 * t2 * b2[1] + 2;
        if (night) { const rg = g.createRadialGradient(x, y, 0, x, y, 7); rg.addColorStop(0, 'rgba(255,214,140,0.8)'); rg.addColorStop(1, 'rgba(255,214,140,0)'); g.fillStyle = rg; g.fillRect(x - 7, y - 7, 14, 14); }
        g.fillStyle = night ? '#fff0c8' : '#f2e8d0'; g.beginPath(); g.arc(x, y, 1.6, 0, Math.PI * 2); g.fill();
      }
    }
  }
  // 6) 뒤 두 변의 낮은 벽 (+ 위에 유리 난간 · 홍콩은 쇠파이프)
  const wallC = rc === 'bkk' ? '#d8ccb4' : rc === 'hk' ? '#a8a49a' : '#b4b6b8', PAR = 14;
  polyN([P(0, 0, 0), P(W - 1, 0, 0), P(W - 1, 0, PAR), P(0, 0, PAR)], mixHex(wallC, '#000000', 0.1)); // 뒤 (j=0) 벽의 앞면
  polyN([P(0, 0, PAR), P(W - 1, 0, PAR), P(W - 1, 0.3, PAR), P(0, 0.3, PAR)], mixHex(wallC, '#ffffff', 0.2));
  polyN([P(0, 0, 0), P(0, H - 1, 0), P(0, H - 1, PAR), P(0, 0, PAR)], mixHex(wallC, '#000000', 0.2)); // 왼쪽 (i=0) 벽
  polyN([P(0, 0, PAR), P(0.3, 0, PAR), P(0.3, H - 1, PAR), P(0, H - 1, PAR)], mixHex(wallC, '#ffffff', 0.15));
  if (rc === 'hk') { g.strokeStyle = '#7a5a3e'; g.lineWidth = 2; for (const zz of [PAR + 10, PAR + 20]) { const a = P(0, 0.15, zz), b2 = P(W - 1, 0.15, zz), c2 = P(0.15, H - 1, zz); g.beginPath(); g.moveTo(c2[0], c2[1]); g.lineTo(a[0], a[1]); g.lineTo(b2[0], b2[1]); g.stroke(); } }
  else { polyN([P(0, 0.15, PAR), P(W - 1, 0.15, PAR), P(W - 1, 0.15, PAR + 18), P(0, 0.15, PAR + 18)], '#cfe6f2', 0.28); polyN([P(0.15, 0, PAR), P(0.15, H - 1, PAR), P(0.15, H - 1, PAR + 18), P(0.15, 0, PAR + 18)], '#cfe6f2', 0.24); }
  // 7) 167차: 계단실 문 앞 바닥 — 닳은 고무 매트 (계단실 자체는 가구 'stairhut')
  const ex = info.exit;
  polyN([P(ex.i + 0.1, ex.j + 0.14, 0.2), P(ex.i + 0.78, ex.j + 0.14, 0.2), P(ex.i + 0.78, ex.j + 0.86, 0.2), P(ex.i + 0.1, ex.j + 0.86, 0.2)], rc === 'bkk' ? '#5a4a3a' : '#3a3a3c', 0.85);
  return { canvas: c, x: minX, y: minY, txt: textLayer(texts) }; // 175차 벽의 글씨는 3배 판으로 따로
}
function drawTerrace(z: Zone): RoomDraw {
  const info = z.interior!;
  const W = z.W, H = z.H;
  const M = 170;
  const minX = (0 - H) * (TW / 2) - M, maxX = W * (TW / 2) + M;
  const minY = -190, maxY = (W + H) * (TH / 2) + M;
  const { c, g, P, poly, texts } = painter(minX, minY, maxX - minX, maxY - minY);
  const VOID = TI.void;
  const floor = (i: number, j: number) => i >= 1 && j >= 1 && i < W - 1 && j < H - 1 && z.tiles[j * W + i] !== VOID;
  const hsh = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  // 1) 먼 구름 봉우리 (단 뒤쪽 하늘 — 벽이 있던 자리)
  for (let n = 0; n < 9; n++) {
    const [x, y] = P(-1.5 + n * 0.2, -1 + n * 2.1, 40 + hsh(n, 1) * 70);
    for (let k = 0; k < 4; k++) cloudPuff(g, x + (k - 1.5) * 22 + hsh(n, k) * 10, y + k * 9, 26 + hsh(k, n) * 16, 0.75);
  }
  for (let n = 0; n < 9; n++) {
    const [x, y] = P(-1 + n * 2.1, -1.5 + n * 0.2, 40 + hsh(n, 7) * 80);
    for (let k = 0; k < 4; k++) cloudPuff(g, x + (k - 1.5) * 22 + hsh(k, n + 3) * 10, y + k * 9, 26 + hsh(n + 2, k) * 16, 0.75);
  }
  // 2) 단 뒤쪽 가장자리 밑의 구름 (단이 그 위에 얹혀 있다)
  for (let j = 0; j < H; j += 1.4) { const [x, y] = P(0.6, j, -4); cloudPuff(g, x, y, 24 + hsh(j, 2) * 10); }
  for (let i = 0; i < W; i += 1.4) { const [x, y] = P(i, 0.6, -4); cloudPuff(g, x, y, 24 + hsh(i, 5) * 10); }
  // 3) 대리석 단의 두께 (앞쪽 면) — 금띠 한 줄
  const T = 14;
  for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) {
    if (!floor(i, j)) continue;
    if (!floor(i + 1, j)) { poly([P(i + 1, j, 0), P(i + 1, j + 1, 0), P(i + 1, j + 1, -T), P(i + 1, j, -T)], '#cfc9bc'); poly([P(i + 1, j, -3), P(i + 1, j + 1, -3), P(i + 1, j + 1, -5), P(i + 1, j, -5)], '#c9a23e'); }
    if (!floor(i, j + 1)) { poly([P(i, j + 1, 0), P(i + 1, j + 1, 0), P(i + 1, j + 1, -T), P(i, j + 1, -T)], '#e2ddd2'); poly([P(i, j + 1, -3), P(i + 1, j + 1, -3), P(i + 1, j + 1, -5), P(i, j + 1, -5)], '#d9b44a'); }
  }
  // 4) 바닥: 흰 대리석 (옅은 결) + 가운데 금빛 해무늬 + 출구에서 문까지 옅은 하늘빛 길
  const [fa, fb] = FLOORS.cloud;
  for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) {
    if (!floor(i, j)) continue;
    poly([P(i, j, 0), P(i + 1, j, 0), P(i + 1, j + 1, 0), P(i, j + 1, 0)], (i + j) % 2 ? fb : fa);
    if (hsh(i, j) < 0.3) poly([P(i + 0.15, j + 0.25, 0), P(i + 0.75, j + 0.5, 0), P(i + 0.77, j + 0.54, 0), P(i + 0.17, j + 0.29, 0)], '#d2c9b8');
  }
  const mid = Math.floor(W / 2), ex = info.exit;
  poly([P(mid - 0.1, 3, 0.2), P(mid + 1.1, 3, 0.2), P(mid + 1.1, H - 1, 0.2), P(mid - 0.1, H - 1, 0.2)], '#d9b44a');
  poly([P(mid + 0.02, 3, 0.3), P(mid + 0.98, 3, 0.3), P(mid + 0.98, H - 1, 0.3), P(mid + 0.02, H - 1, 0.3)], '#c8d4ec');
  {
    const [cx, cy] = P(mid + 0.5, Math.floor(H / 2) + 0.5, 0.4);
    g.strokeStyle = '#d9b44a'; g.lineWidth = 2;
    g.beginPath(); g.ellipse(cx, cy, 58, 29, 0, 0, Math.PI * 2); g.stroke();
    g.lineWidth = 1;
    for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; g.beginPath(); g.moveTo(cx + Math.cos(a) * 46, cy + Math.sin(a) * 23); g.lineTo(cx + Math.cos(a) * 56, cy + Math.sin(a) * 28); g.stroke(); }
  }
  // 5) 앞 가장자리 아래 구름 (단이 구름 위에 떠 있다)
  for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) {
    if (!floor(i, j)) continue;
    if (!floor(i + 1, j)) { const [x, y] = P(i + 1.3, j + 0.5, -24); cloudPuff(g, x, y, 20 + hsh(i, j) * 9); }
    if (!floor(i, j + 1) && !(i === ex.i)) { const [x, y] = P(i + 0.5, j + 1.3, -24); cloudPuff(g, x, y, 20 + hsh(j, i) * 9); }
  }
  // 6) 나가는 곳: 구름 계단 셋이 아래로 이어진다 (거리로 내려가는 길)
  for (let k = 2; k >= 0; k--) {
    const y0 = H - 1 + k * 0.55, z0 = -8 - k * 12;
    poly([P(ex.i, y0, z0), P(ex.i + 1, y0, z0), P(ex.i + 1, y0 + 0.55, z0), P(ex.i, y0 + 0.55, z0)], '#f4f1ea');
    poly([P(ex.i, y0 + 0.55, z0), P(ex.i + 1, y0 + 0.55, z0), P(ex.i + 1, y0 + 0.55, z0 - 6), P(ex.i, y0 + 0.55, z0 - 6)], '#d8d3c8');
    const [x, y] = P(ex.i + 1.1, y0 + 0.3, z0 - 10); cloudPuff(g, x, y, 12, 0.9);
    const [x2, y2] = P(ex.i - 0.1, y0 + 0.5, z0 - 12); cloudPuff(g, x2, y2, 11, 0.9);
  }
  poly([P(ex.i, ex.j, 0.5), P(ex.i + 1, ex.j, 0.5), P(ex.i + 1, ex.j + 1, 0.5), P(ex.i, ex.j + 1, 0.5)], '#e6dcc0');
  void c;
  return { canvas: c, x: minX, y: minY, txt: textLayer(texts) }; // 175차 벽의 글씨는 3배 판으로 따로
}

/** 바닥 + 뒤쪽 두 벽 + 벽 장식 (방 전체를 한 장으로) */
/**
 * 34차 앵무새 먹이 144번째: 어두운 우주 어딘가 — 벽도 천장도 없이 별 위에 깔린 유리 바닥, 그 위에 침대와 살림 몇 가지.
 * 잠깐 보였다 사라지는 곳이라 문이 없다 (장면이 끝나면 우주새로 돌아간다)
 */
export function voidZone(name: string): Zone {
  const W = 13, H = 11;
  const tiles = new Uint8Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) tiles[j * W + i] = i === 0 || j === 0 ? TI.block : i === W - 1 || j === H - 1 ? TI.void : TI.walk;
  const furn: Furn[] = [];
  const F = (i: number, j: number, w: number, d: number, h: number, kind: string, v = 0) => furn.push({ i, j, w, d, h, kind, v });
  F(4, 3, 4, 3, 1, 'rug', 2); F(5, 2, 2, 3, 16, 'vbed'); F(2, 2, 2, 1, 46, 'wardrobe'); F(8, 2, 1, 1, 34, 'lamp'); F(9, 5, 1, 1, 12, 'chair'); F(3, 6, 2, 1, 8, 'lowtable', 1);
  for (const f of furn) if (f.h > 2) for (let j = f.j; j < f.j + f.d; j++) for (let i = f.i; i < f.i + f.w; i++) tiles[j * W + i] = TI.block;
  const info: InteriorInfo = { kind: 'voidroom', rest: true, name, floor: 'glass', wall: '#0a0816', trim: '#2a2a4a', exit: { i: -9, j: -9 }, furn, from: { b: -9, out: { i: 0, j: 0 } }, seats: [] };
  return finalize({ id: 'void-room', W, H, tiles, buildings: [], props: [], lanes: [], door: { i: 6, j: 8 }, spawn: { i: 6, j: 8 }, interior: info });
}
function drawVoidRoom(z: Zone): RoomDraw {
  const W = z.W, H = z.H, M = 520;
  const minX = (0 - H) * (TW / 2) - M, maxX = W * (TW / 2) + M;
  const minY = -M * 0.75, maxY = (W + H) * (TH / 2) + M * 0.75;
  const { c, g, P, poly, texts } = painter(minX, minY, maxX - minX, maxY - minY);
  const hsh = (a: number, b: number) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
  // 1) 깊은 우주: 위는 검푸르고 아래는 검보라 · 성운 두 덩이 · 별 (몇은 십자 빛)
  const sky = g.createLinearGradient(0, 0, 0, c.height);
  sky.addColorStop(0, '#04030a'); sky.addColorStop(0.5, '#0a0718'); sky.addColorStop(1, '#120820');
  g.fillStyle = sky; g.fillRect(0, 0, c.width, c.height);
  for (const [fx, fy, r, col] of [[0.28, 0.62, 380, '90,40,140'], [0.74, 0.3, 300, '30,90,130'], [0.55, 0.85, 260, '120,40,80']] as const) {
    const gr = g.createRadialGradient(c.width * fx, c.height * fy, 10, c.width * fx, c.height * fy, r);
    gr.addColorStop(0, `rgba(${col},0.32)`); gr.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height);
  }
  for (let k = 0; k < 900; k++) {
    const x = hsh(k, 1) * c.width, y = hsh(k, 2) * c.height, b = hsh(k, 3);
    g.fillStyle = b > 0.97 ? '#fff6e0' : b > 0.85 ? '#c8d8ff' : b > 0.6 ? '#8a90b8' : '#4a4a6a';
    g.fillRect(Math.round(x), Math.round(y), b > 0.93 ? 2 : 1, b > 0.93 ? 2 : 1);
    if (b > 0.985) { g.fillStyle = 'rgba(255,246,224,0.5)'; g.fillRect(Math.round(x) - 3, Math.round(y), 8, 1); g.fillRect(Math.round(x), Math.round(y) - 3, 1, 8); }
  }
  // 2) 유리 바닥: 거의 비치는 푸른 판 · 판 사이 줄눈 · 비스듬한 빛 반사 · 앞 가장자리 두께
  for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) poly([P(i, j, 0), P(i + 1, j, 0), P(i + 1, j + 1, 0), P(i, j + 1, 0)], (i + j) % 2 ? '#9ac0ff' : '#b8d4ff', 0.08);
  g.strokeStyle = 'rgba(200,225,255,0.28)'; g.lineWidth = 1;
  for (let i = 1; i <= W - 1; i++) { const a = P(i, 1, 0), b = P(i, H - 1, 0); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
  for (let j = 1; j <= H - 1; j++) { const a = P(1, j, 0), b = P(W - 1, j, 0); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
  for (let k = 0; k < 6; k++) { const a = 2 + k * 1.7; poly([P(a, 1.2, 0), P(a + 0.5, 1.2, 0), P(a - 1.5, H - 1.4, 0), P(a - 2, H - 1.4, 0)], '#ffffff', 0.035); }
  poly([P(W - 1, 1, 0), P(W - 1, H - 1, 0), P(W - 1, H - 1, -5), P(W - 1, 1, -5)], '#8ab0e8', 0.35);
  poly([P(1, H - 1, 0), P(W - 1, H - 1, 0), P(W - 1, H - 1, -5), P(1, H - 1, -5)], '#a8c8ff', 0.4);
  poly([P(1, 1, 0), P(W - 1, 1, 0), P(W - 1, 1, 1), P(1, 1, 1)], '#c8dcff', 0.4);
  poly([P(1, 1, 0), P(1, H - 1, 0), P(1, H - 1, 1), P(1, 1, 1)], '#c8dcff', 0.4);
  return { canvas: c, x: minX, y: minY, txt: textLayer(texts) }; // 175차 벽의 글씨는 3배 판으로 따로
}

/**
 * 34차: 10대 유내의 놀이터 — 해 질 녘. 모래 바닥, 뒤로는 낮은 시멘트 담과 철망, 그 너머 복도식 아파트(불 켜진 창 몇 개)와
 * 보랏빛에서 주홍으로 내려오는 하늘, 전봇대 전선. 앞 가장자리는 연석, 가운데가 나가는 길
 */
function drawPlayground(z: Zone, night: boolean): RoomDraw {
  const info = z.interior!, duo = !!info.duo; // 301차: 두 아이의 겨울밤 — 눈 덮인 바닥 · 짙푸른 하늘
  if (duo) night = true;
  const W = z.W, H = z.H, SKY = 210;
  const minX = (0 - H) * (TW / 2) - 8, maxX = W * (TW / 2) + 8;
  const minY = -SKY - 30, maxY = (W + H) * (TH / 2) + 10;
  const { c, g, P, poly, texts } = painter(minX, minY, maxX - minX, maxY - minY);
  const hsh = (a: number, b: number) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
  // 1) 하늘 (뒤 두 면 전체) — 위는 보라, 지평선은 주홍
  const [, skyTop] = P(1, 1, SKY), [, skyBot] = P(W - 1, 1, 0);
  const sky = g.createLinearGradient(0, skyTop, 0, skyBot);
  if (duo) { sky.addColorStop(0, '#0a0e1e'); sky.addColorStop(0.5, '#141c34'); sky.addColorStop(0.85, '#263252'); sky.addColorStop(1, '#36425e'); }
  else { sky.addColorStop(0, night ? '#14142a' : '#3a2e5a'); sky.addColorStop(0.45, night ? '#2a2440' : '#8a4a6a'); sky.addColorStop(0.8, night ? '#4a3040' : '#e0875a'); sky.addColorStop(1, night ? '#5a3a3a' : '#f2b46a'); }
  for (const pts of [[P(1, 1, 0), P(1, H - 1, 0), P(1, H - 1, SKY), P(1, 1, SKY)], [P(1, 1, 0), P(W - 1, 1, 0), P(W - 1, 1, SKY), P(1, 1, SKY)]]) {
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const q of pts.slice(1)) g.lineTo(q[0], q[1]); g.closePath(); g.fillStyle = sky; g.fill();
  }
  // 2) 복도식 아파트 (벽면 위 어두운 덩어리 · 켜진 창) — 왼쪽 뒤 면과 오른쪽 뒤 면
  const block = (onLeft: boolean, a0: number, a1: number, ht: number, seed: number) => {
    const Q = (a: number, zz: number) => (onLeft ? P(1, a, zz) : P(a, 1, zz));
    const col = onLeft ? '#2e2a40' : '#3a3450';
    poly([Q(a0, 30), Q(a1, 30), Q(a1, ht), Q(a0, ht)], col);
    poly([Q(a0, ht), Q(a1, ht), Q(a1, ht + 3), Q(a0, ht + 3)], '#24203a');
    poly([Q(a0 + (a1 - a0) * 0.7, ht + 3), Q(a0 + (a1 - a0) * 0.85, ht + 3), Q(a0 + (a1 - a0) * 0.85, ht + 12), Q(a0 + (a1 - a0) * 0.7, ht + 12)], '#24203a'); // 물탱크
    for (let zz = 40; zz < ht - 6; zz += 9) for (let a = a0 + 0.15; a < a1 - 0.2; a += 0.38) {
      const lit = hsh(a * 3 + seed, zz) < 0.22;
      poly([Q(a, zz), Q(a + 0.16, zz), Q(a + 0.16, zz + 4), Q(a, zz + 4)], lit ? (hsh(zz, a) < 0.5 ? '#f2d48a' : '#e8e0c0') : 'rgba(20,18,32,0.6)');
    }
  };
  block(true, 1.6, 5.2, 150, 1); block(true, 6.4, 10.6, 120, 2);
  block(false, 1.8, 6.8, 170, 3); block(false, 8.2, 12.6, 140, 4);
  { const [tx, ty] = P(4.3, 1, 156); g.fillStyle = '#4a4466'; g.font = 'bold 10px monospace'; g.textAlign = 'center'; g.fillText('103', tx, ty); } // 동 번호
  // 3) 전봇대 · 처진 전선
  {
    const [px, py] = P(1, H - 2.5, 0), [, pt] = P(1, H - 2.5, 140);
    g.fillStyle = '#3a3230'; g.fillRect(Math.round(px) - 2, Math.round(pt), 4, Math.round(py - pt));
    g.fillRect(Math.round(px) - 9, Math.round(pt) + 8, 18, 2);
    g.strokeStyle = 'rgba(30,24,30,0.85)'; g.lineWidth = 1;
    for (const dz of [8, 14]) { const [ax, ay] = [px - 8, pt + dz], [bx2, by2] = P(W - 2, 1, 150 - dz); g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo((ax + bx2) / 2, Math.max(ay, by2) + 26, bx2, by2); g.stroke(); }
  }
  // 4) 낮은 시멘트 담 + 철망
  const wallL = '#9a968e', wallR = '#aaa69e';
  poly([P(1, 1, 0), P(1, H - 1, 0), P(1, H - 1, 18), P(1, 1, 18)], wallL);
  poly([P(1, 1, 0), P(W - 1, 1, 0), P(W - 1, 1, 18), P(1, 1, 18)], wallR);
  poly([P(1, 1, 18), P(1, H - 1, 18), P(1, H - 1, 21), P(1, 1, 21)], '#bab6ae');
  poly([P(1, 1, 18), P(W - 1, 1, 18), P(W - 1, 1, 21), P(1, 1, 21)], '#c6c2ba');
  if (duo) { poly([P(1, 1, 20), P(1, H - 1, 20), P(1, H - 1, 25), P(1, 1, 25)], '#dfe7f0'); poly([P(1, 1, 20), P(W - 1, 1, 20), P(W - 1, 1, 25), P(1, 1, 25)], '#eef3f8'); } // 담 위에 쌓인 눈
  for (let a = 1.5; a < H - 1; a += 1.3) poly([P(1, a, 2), P(1, a + 0.02, 2), P(1, a + 0.02, 18), P(1, a, 18)], '#8a867e'); // 블록 줄눈
  for (let a = 1.5; a < W - 1; a += 1.3) poly([P(a, 1, 2), P(a + 0.02, 1, 2), P(a + 0.02, 1, 18), P(a, 1, 18)], '#9a968e');
  g.strokeStyle = 'rgba(96,100,104,0.75)'; g.lineWidth = 1;
  for (const onLeft of [true, false]) {
    const n = onLeft ? H - 1 : W - 1;
    for (let a = 1; a <= n; a += 0.25) { const [x1p, y1p] = onLeft ? P(1, a, 21) : P(a, 1, 21), [x2p, y2p] = onLeft ? P(1, Math.min(n, a + 0.25), 48) : P(Math.min(n, a + 0.25), 1, 48); g.beginPath(); g.moveTo(x1p, y1p); g.lineTo(x2p, y2p); g.stroke(); const [x3p, y3p] = onLeft ? P(1, Math.min(n, a + 0.25), 21) : P(Math.min(n, a + 0.25), 1, 21), [x4p, y4p] = onLeft ? P(1, a, 48) : P(a, 1, 48); g.beginPath(); g.moveTo(x3p, y3p); g.lineTo(x4p, y4p); g.stroke(); }
    for (let a = 1; a <= n; a += 2) { const [x1p, y1p] = onLeft ? P(1, a, 18) : P(a, 1, 18), [, y2p] = onLeft ? P(1, a, 50) : P(a, 1, 50); g.fillStyle = '#5a5e62'; g.fillRect(Math.round(x1p) - 1, Math.round(y2p), 2, Math.round(y1p - y2p)); }
  }
  // 5) 모래 바닥 (점점이 자갈 · 발자국) + 연석
  const [fa, fb] = duo ? ['#dfe6ee', '#e9eff5'] : FLOORS.sand;
  for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) {
    poly([P(i, j, 0), P(i + 1, j, 0), P(i + 1, j + 1, 0), P(i, j + 1, 0)], (i * 3 + j * 5) % 7 < 3 ? fb : fa);
    for (let n = 0; n < 3; n++) { const [sx, sy] = P(i + hsh(i, j + n), j + hsh(j, i + n), 0); g.fillStyle = duo ? (hsh(n, i * j) < 0.5 ? '#c4d0de' : '#fbfdff') : hsh(n, i * j) < 0.5 ? '#b8a072' : '#e4d0a4'; g.fillRect(Math.round(sx), Math.round(sy), 2, 1); }
  }
  for (const [a, b2] of [[3.2, 3.6], [3.6, 4.3], [3.1, 5.0], [3.7, 5.7]] as const) { const [fx, fy] = P(a, b2, 0); g.fillStyle = duo ? 'rgba(120,136,160,0.75)' : 'rgba(150,120,80,0.5)'; g.beginPath(); g.ellipse(fx, fy, 3, 1.6, 0.3, 0, Math.PI * 2); g.fill(); } // 그네 밑 발자국
  if (duo) { // 문에서 두 아이가 선 자리까지 이어진 발자국 두 줄 · 그네 밑만 파인 눈
    for (let k = 0; k < 11; k++) for (const o of [0, 0.75]) { const t2 = k / 10, [fx, fy] = P(info.exit.i + 0.3 + o - t2 * (info.exit.i - 4.7), info.exit.j - 0.2 - t2 * (info.exit.j - 7.9) + (k % 2) * 0.16, 0); g.fillStyle = 'rgba(112,128,154,0.7)'; g.beginPath(); g.ellipse(fx, fy, 2.4, 1.3, 0.3, 0, Math.PI * 2); g.fill(); }
    for (const x of [3.5, 4.5]) { const [fx, fy] = P(x, 2.7, 0); g.fillStyle = 'rgba(150,134,104,0.7)'; g.beginPath(); g.ellipse(fx, fy, 13, 5.5, 0, 0, Math.PI * 2); g.fill(); }
  }
  if (!duo) { const [bx, by] = P(4.4, 7.6, 0); g.fillStyle = '#d8402a'; g.fillRect(Math.round(bx) - 3, Math.round(by) - 5, 6, 5); g.fillStyle = '#2a7ac8'; g.fillRect(Math.round(bx) + 4, Math.round(by) - 2, 7, 2); } // 두고 간 모래 놀이 통과 삽
  { const [lx, ly] = P(W - 2.5, 5.5, 0); const gl = g.createRadialGradient(lx, ly, 2, lx, ly, 46); gl.addColorStop(0, 'rgba(255,226,150,0.35)'); gl.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = gl; g.beginPath(); g.ellipse(lx, ly, 46, 24, 0, 0, Math.PI * 2); g.fill(); } // 가로등 불빛
  poly([P(1, 1, 0), P(W - 1, 1, 0), P(W - 1, H - 1, 0), P(1, H - 1, 0)], duo ? '#0c1430' : night ? '#101030' : '#3a2050', duo ? 0.42 : night ? 0.25 : 0.1); // 저녁빛
  poly([P(W - 1, 1, 0), P(W - 1, H - 1, 0), P(W - 1, H - 1, 6), P(W - 1, 1, 6)], '#8a867e');
  poly([P(1, H - 1, 0), P(W - 1, H - 1, 0), P(W - 1, H - 1, 6), P(1, H - 1, 6)], '#a29e96');
  const ex = info.exit;
  poly([P(ex.i, ex.j, 0.5), P(ex.i + 1, ex.j, 0.5), P(ex.i + 1, ex.j + 1, 0.5), P(ex.i, ex.j + 1, 0.5)], '#8a8478'); // 나가는 시멘트 길
  poly([P(ex.i, H - 1, 0), P(ex.i + 1, H - 1, 0), P(ex.i + 1.3, H - 0.2, 0), P(ex.i - 0.3, H - 0.2, 0)], '#fff2c8', 0.25);
  poly([P(1, 1, 0), P(1.06, 1, 0), P(1.06, 1, 21), P(1, 1, 21)], '#7a766e');
  return { canvas: c, x: minX, y: minY, txt: textLayer(texts) }; // 175차 벽의 글씨는 3배 판으로 따로
}

export function drawRoom(z: Zone, night: boolean): RoomDraw {
  if (z.interior!.kind === 'terrace') return drawTerrace(z);
  if (z.interior!.kind === 'citytop') return drawRooftop(z, night); // 158차 옥상 전망대
  if (z.interior!.kind === 'cloudisle') return drawCloudIsle(z); // 46차
  if (z.interior!.kind === 'shore') return drawShore(z); // 24차 경계의 해변
  if (z.interior!.kind === 'home' && z.interior!.age === 0) return drawPlayground(z, night); // 34차 10대 유내의 놀이터
  if (z.interior!.kind === 'voidroom') return drawVoidRoom(z); // 34차 우주 위 유리 바닥의 방
  const info = z.interior!;
  WALL = info.kind === 'goatroom' ? 270 : info.kind === 'atone' ? 132 : 100; // 32차: 거인의 방은 벽이 높다 · 92차: 속죄의 회당은 제단화가 걸리게 높게
  const W = z.W, H = z.H;
  const minX = (0 - H) * (TW / 2) - 8, maxX = W * (TW / 2) + 8;
  const minY = -WALL - 20, maxY = (W + H) * (TH / 2) + 8;
  const { c, g, P, poly, texts } = painter(minX, minY, maxX - minX, maxY - minY);
  const [fa, fb] = FLOORS[info.floor] ?? CI_FLOORS[info.floor] ?? FLOORS.wood, ciD = ciKind(info.kind);
  // 바닥 (1..W-1 × 1..H-1)
  for (let j = 1; j < H - 1; j++)
    for (let i = 1; i < W - 1; i++) {
      if (z.tiles[j * W + i] === TI.void) continue; // 53차: 하늘(빈칸)에는 바닥이 없다 — 지붕 빌딩 복도 옆
      if (info.kind === 'mosque') { mqTile(i, j, P, poly); continue; } // 318차
      const alt = info.floor === 'prayer' ? j % 2 === 0 : info.floor === 'wood' || info.floor === 'dark' || info.floor === 'cloud' || info.floor === 'maru' || info.floor === 'teak' || info.floor === 'ycarpet' || info.floor === 'hkslab' || info.floor === 'hkroof' ? false : (i + j) % 2 === 0;
      poly([P(i, j, 0), P(i + 1, j, 0), P(i + 1, j + 1, 0), P(i, j + 1, 0)], alt ? fb : fa);
      if (info.floor === 'wood' || info.floor === 'dark') for (let k = 1; k < 4; k++) poly([P(i, j + k / 4, 0), P(i + 1, j + k / 4, 0), P(i + 1, j + k / 4 + 0.02, 0), P(i, j + k / 4 + 0.02, 0)], fb);
      if (info.floor === 'maru') { for (let k = 1; k < 3; k++) poly([P(i + k / 3, j, 0), P(i + k / 3 + 0.02, j, 0), P(i + k / 3 + 0.02, j + 1, 0), P(i + k / 3, j + 1, 0)], '#946a3e'); if ((i * 5 + j * 3) % 7 === 0) poly([P(i + 0.1, j + 0.4, 0), P(i + 0.3, j + 0.4, 0), P(i + 0.3, j + 0.45, 0), P(i + 0.1, j + 0.45, 0)], '#8a5e36'); } // 164차 마루: 세로 널 · 옹이
      if (info.floor === 'herring') { for (let s2 = 0; s2 < 4; s2++) { const x0 = i + s2 * 0.25, up = s2 % 2 === 1; for (let t = -0.25; t < 1; t += 0.25) { const ya = Math.max(j, Math.min(j + 1, j + t + (up ? 0.25 : 0))), yb = Math.max(j, Math.min(j + 1, j + t + (up ? 0 : 0.25))); poly([P(x0, ya, 0), P(x0 + 0.25, yb, 0), P(x0 + 0.25, Math.min(j + 1, yb + 0.02), 0), P(x0, Math.min(j + 1, ya + 0.02), 0)], 'rgba(70,44,22,0.35)'); } poly([P(x0, j, 0), P(x0 + 0.015, j, 0), P(x0 + 0.015, j + 1, 0), P(x0, j + 1, 0)], 'rgba(70,44,22,0.3)'); } } // 188차 헤링본: 네 줄 띠마다 비스듬한 널 이음이 엇갈린다
      if (info.floor === 'cntile') { poly([P(i, j, 0), P(i + 1, j, 0), P(i + 1, j + 0.035, 0), P(i, j + 0.035, 0)], '#5e5852'); poly([P(i, j, 0), P(i + 0.035, j, 0), P(i + 0.035, j + 1, 0), P(i, j + 1, 0)], '#5e5852'); } // 164차 돌 줄눈
      if (info.floor === 'teak') { for (let k = 1; k < 4; k++) poly([P(i, j + k / 4, 0), P(i + 1, j + k / 4, 0), P(i + 1, j + k / 4 + 0.025, 0), P(i, j + k / 4 + 0.025, 0)], '#2a1c12'); const off = ((j * 3 + i) % 4) / 4; poly([P(i + off, j, 0), P(i + off + 0.02, j, 0), P(i + off + 0.02, j + 0.25, 0), P(i + off, j + 0.25, 0)], '#3a2618'); if ((i * 7 + j * 5) % 6 === 0) poly([P(i + 0.2, j + 0.55, 0), P(i + 0.6, j + 0.55, 0), P(i + 0.6, j + 0.6, 0), P(i + 0.2, j + 0.6, 0)], '#bc864e'); } // 292차 요트 티크 갑판: 판 사이 검은 코킹 줄 · 엇갈린 이음매
      if (info.floor === 'ycarpet') { if ((i + j) % 2 === 0) { const c0 = P(i + 0.5, j + 0.5, 0); for (const [dx, dy] of [[0, -3], [3, 0], [0, 3], [-3, 0]] as const) poly([[c0[0] + dx * 0.4, c0[1] + dy * 0.4], [c0[0] + dx, c0[1] + dy * 0.5], [c0[0] + dx * 0.4 + dy * 0.3, c0[1] + dy * 0.2]], '#8a7440', 0.45); } if (i % 6 === 0 || j % 6 === 0) poly([P(i, j + 0.48, 0), P(i + 1, j + 0.48, 0), P(i + 1, j + 0.52, 0), P(i, j + 0.52, 0)], '#2a3050', 0.6); } // 292차 카지노 살롱 융단: 남색 · 은은한 금빛 네잎 무늬 · 큰 칸 줄
      if (ciD?.drawTile) ciD.drawTile(info.floor, i, j, P, poly); // 295차
      if (info.floor === 'hkslab') { // 294차 골목 바닥: 판 줄눈 · 금 · 고인 물웅덩이(천장 불빛이 비친다) · 기름 얼룩 · 배수구
        if (i % 3 === 0) poly([P(i, j, 0), P(i + 0.03, j, 0), P(i + 0.03, j + 1, 0), P(i, j + 1, 0)], '#56524a');
        if (j % 3 === 0) poly([P(i, j, 0), P(i + 1, j, 0), P(i + 1, j + 0.03, 0), P(i, j + 0.03, 0)], '#56524a');
        const hsh = (i * 73 + j * 151) % 23;
        if (hsh === 0) poly([P(i + 0.15, j + 0.3, 0), P(i + 0.75, j + 0.2, 0), P(i + 0.85, j + 0.7, 0), P(i + 0.3, j + 0.85, 0)], '#3a4250', 0.75);
        if (hsh === 0) poly([P(i + 0.35, j + 0.4, 0), P(i + 0.55, j + 0.38, 0), P(i + 0.5, j + 0.48, 0)], '#c8d0d8', 0.35);
        if (hsh === 7) poly([P(i + 0.2, j + 0.2, 0), P(i + 0.8, j + 0.5, 0), P(i + 0.82, j + 0.53, 0), P(i + 0.22, j + 0.23, 0)], '#4a463e');
        if (hsh === 13) poly([P(i + 0.2, j + 0.3, 0), P(i + 0.6, j + 0.3, 0), P(i + 0.6, j + 0.6, 0), P(i + 0.2, j + 0.6, 0)], '#2e2a26', 0.45);
        if (hsh === 19) { poly([P(i + 0.3, j + 0.3, 0), P(i + 0.7, j + 0.3, 0), P(i + 0.7, j + 0.7, 0), P(i + 0.3, j + 0.7, 0)], '#2a2a2c'); for (let k = 0; k < 4; k++) poly([P(i + 0.33 + k * 0.1, j + 0.32, 0), P(i + 0.36 + k * 0.1, j + 0.32, 0), P(i + 0.36 + k * 0.1, j + 0.68, 0), P(i + 0.33 + k * 0.1, j + 0.68, 0)], '#4a4a4e'); }
      }
      if (info.floor === 'hktile') { // 294차 중간층: 작은 모자이크 타일 (군데군데 깨진 칸 · 붉은 무늬 칸)
        for (let k = 1; k < 4; k++) { poly([P(i + k / 4, j, 0), P(i + k / 4 + 0.015, j, 0), P(i + k / 4 + 0.015, j + 1, 0), P(i + k / 4, j + 1, 0)], '#b8b49a', 0.7); poly([P(i, j + k / 4, 0), P(i + 1, j + k / 4, 0), P(i + 1, j + k / 4 + 0.015, 0), P(i, j + k / 4 + 0.015, 0)], '#b8b49a', 0.7); }
        const hsh = (i * 31 + j * 17) % 11;
        if (hsh === 3) poly([P(i + 0.5, j + 0.25, 0), P(i + 0.75, j + 0.25, 0), P(i + 0.75, j + 0.5, 0), P(i + 0.5, j + 0.5, 0)], '#a84a3a', 0.6);
        if (hsh === 8) poly([P(i + 0.25, j + 0.5, 0), P(i + 0.5, j + 0.5, 0), P(i + 0.45, j + 0.72, 0), P(i + 0.28, j + 0.75, 0)], '#5a5e52', 0.8);
      }
      if (info.floor === 'hkroof') { // 294차 옥상: 타르 이음매 · 덧댄 방수포 · 고인 빗물 · 비둘기 깃털
        if (i % 2 === 0) poly([P(i, j, 0), P(i + 0.05, j, 0), P(i + 0.05, j + 1, 0), P(i, j + 1, 0)], '#2a2a2e');
        const hsh = (i * 53 + j * 97) % 17;
        if (hsh === 2) poly([P(i + 0.1, j + 0.1, 0), P(i + 0.9, j + 0.15, 0), P(i + 0.85, j + 0.8, 0), P(i + 0.05, j + 0.85, 0)], '#4a4a52', 0.8);
        if (hsh === 9) poly([P(i + 0.2, j + 0.3, 0), P(i + 0.7, j + 0.25, 0), P(i + 0.8, j + 0.7, 0), P(i + 0.25, j + 0.75, 0)], '#222838', 0.7);
        if (hsh === 14) poly([P(i + 0.4, j + 0.4, 0), P(i + 0.5, j + 0.38, 0), P(i + 0.48, j + 0.42, 0)], '#e8e8e4', 0.8);
      }
      if (info.floor === 'ywhite' && (i * 5 + j * 7) % 9 === 0) poly([P(i + 0.15, j + 0.15, 0), P(i + 0.45, j + 0.15, 0), P(i + 0.45, j + 0.2, 0), P(i + 0.15, j + 0.2, 0)], '#ffffff', 0.7); // 292차 선교의 흰 바닥: 윤이 나는 반사
      if (info.floor === 'marble' && (i * 7 + j * 3) % 5 === 0) poly([P(i + 0.2, j + 0.3, 0), P(i + 0.7, j + 0.5, 0), P(i + 0.72, j + 0.53, 0), P(i + 0.22, j + 0.33, 0)], '#c4c0ba');
    }
  if (info.kind === 'mosque') mqInlay(g, P); // 318차 현관 별 상감
  if (info.floor === 'cloud') {
    // 37차 환생의 테라스: 네모 칸 대신 구름을 밟는 듯 — 흰빛·모랫빛 번짐이 겹친 한 장의 바닥
    const fl = [P(1, 1, 0), P(W - 1, 1, 0), P(W - 1, H - 1, 0), P(1, H - 1, 0)];
    g.save();
    g.beginPath(); g.moveTo(fl[0][0], fl[0][1]); for (const q of fl.slice(1)) g.lineTo(q[0], q[1]); g.closePath(); g.clip();
    let sd = 7;
    const rr = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    for (let n = 0; n < (W + H) * 6; n++) {
      const [x, y] = P(1 + rr() * (W - 2), 1 + rr() * (H - 2), 0);
      const rad = 24 + rr() * 60;
      const col = rr() < 0.55 ? '#ffffff' : '#d8ccb4';
      const gr = g.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, col); gr.addColorStop(1, col + '00');
      g.globalAlpha = 0.18 + rr() * 0.22;
      g.fillStyle = gr;
      g.beginPath(); g.ellipse(x, y, rad, rad * 0.5, 0, 0, Math.PI * 2); g.fill();
    }
    g.globalAlpha = 1;
    g.restore();
  }
  if (info.floor === 'temple') {
    // 법당: 가운데 붉은 융단 + 금빛 테
    const a = Math.floor(W / 2) - 3, b2 = Math.floor(W / 2) + 2;
    poly([P(a, 3, 0), P(b2, 3, 0), P(b2, H - 2, 0), P(a, H - 2, 0)], '#c9a23e');
    poly([P(a + 0.12, 3.12, 0), P(b2 - 0.12, 3.12, 0), P(b2 - 0.12, H - 2.12, 0), P(a + 0.12, H - 2.12, 0)], '#a8282a');
  }
  if (info.kind === 'goatroom') {
    // 32차: 문(앞 모서리)에서 옥좌의 단까지 비스듬히 곧게 깔린 붉은 융단 (금빛 테) · 흑요석 바닥의 붉은 실금
    const band = (a0: number, a1: number, wd: number, col: string) => poly([P(a0 + wd, a0 - wd, 0), P(a1 + wd, a1 - wd, 0), P(a1 - wd, a1 + wd, 0), P(a0 - wd, a0 + wd, 0)], col);
    band(5.6, H - 1.4, 1.25, '#c9a23e');
    band(5.7, H - 1.45, 1.1, '#7a1014');
    band(5.8, H - 1.5, 0.85, '#8e1418');
    for (let t = 7; t < H - 2; t += 2) { const [cx, cy] = P(t + 0.5, t + 0.5, 0); g.fillStyle = '#c9a23e'; g.beginPath(); g.moveTo(cx, cy - 5); g.lineTo(cx + 9, cy); g.lineTo(cx, cy + 5); g.lineTo(cx - 9, cy); g.closePath(); g.fill(); g.fillStyle = '#7a1014'; g.fillRect(Math.round(cx) - 2, Math.round(cy) - 1, 4, 2); }
    for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) if ((i * 7 + j * 13) % 9 === 0 && Math.abs(i - j) > 2) poly([P(i + 0.2, j + 0.4, 0), P(i + 0.8, j + 0.6, 0), P(i + 0.82, j + 0.63, 0), P(i + 0.22, j + 0.43, 0)], '#5a1a14');
  }
  // 앞 가장자리 걸레받이 (잘린 벽 단면)
  poly([P(W - 1, 1, 0), P(W - 1, H - 1, 0), P(W - 1, H - 1, 6), P(W - 1, 1, 6)], mixHex(info.wall, '#000000', 0.45));
  poly([P(1, H - 1, 0), P(W - 1, H - 1, 0), P(W - 1, H - 1, 6), P(1, H - 1, 6)], mixHex(info.wall, '#000000', 0.3));
  // 나가는 매트 + 바깥 빛
  const ex = info.exit, eh = (info.exitW ?? 1) >> 1, e0 = ex.i - eh, e1 = ex.i + eh + 1; // 59차: 큰 실내는 세 칸 매트
  const pit = info.furn.some((f) => isHole(f) && ex.i >= f.i && ex.i < f.i + f.w && ex.j >= f.j && ex.j < f.j + f.d); // 335차: 나가는 곳이 내려가는 계단이면 매트 · 바깥 빛이 없다
  if (!pit) {
  poly([P(e0, ex.j, 0.5), P(e1, ex.j, 0.5), P(e1, ex.j + 1, 0.5), P(e0, ex.j + 1, 0.5)], '#5a4632');
  poly([P(e0 + 0.1, ex.j + 0.1, 0.6), P(e1 - 0.1, ex.j + 0.1, 0.6), P(e1 - 0.1, ex.j + 0.9, 0.6), P(e0 + 0.1, ex.j + 0.9, 0.6)], '#7a6448');
  if (ex.j >= H - 2) poly([P(e0, H - 1, 0), P(e1, H - 1, 0), P(e1 + 0.3, H - 0.2, 0), P(e0 - 0.3, H - 0.2, 0)], night ? '#3a4a6a' : '#fff2c8', 0.35); // 287차: 문이 앞 가장자리에 없는 방(지하 도박장 — 뒤쪽 계단)엔 바깥 빛을 그리지 않는다
  }
  // 뒤 벽: x = 1 면(왼쪽 뒤, 어두운 쪽)과 y = 1 면(오른쪽 뒤, 밝은 쪽)
  const wl = mixHex(info.wall, '#000000', 0.18), wr = info.wall;
  const WI = info.wallI ?? W - 1; // 53차: 뒤 벽이 서는 데까지 (지붕 빌딩 승강기 홀 너머는 하늘)
  poly([P(1, 1, 0), P(1, H - 1, 0), P(1, H - 1, WALL), P(1, 1, WALL)], wl);
  poly([P(1, 1, 0), P(WI, 1, 0), P(WI, 1, WALL), P(1, 1, WALL)], wr);
  if (WI < W - 1) { poly([P(WI, 1, 0), P(WI, 1.12, 0), P(WI, 1.12, WALL), P(WI, 1, WALL)], mixHex(info.wall, '#000000', 0.3)); poly([P(1, 1, WALL), P(WI, 1, WALL), P(WI, 1.12, WALL), P(1, 1.12, WALL)], info.trim); } // 벽 끝 단면
  // 벽 윗단·아랫단
  poly([P(1, 1, WALL - 6), P(1, H - 1, WALL - 6), P(1, H - 1, WALL), P(1, 1, WALL)], mixHex(info.trim, '#000000', 0.2));
  poly([P(1, 1, WALL - 6), P(WI, 1, WALL - 6), P(WI, 1, WALL), P(1, 1, WALL)], info.trim);
  poly([P(1, 1, 0), P(1, H - 1, 0), P(1, H - 1, 8), P(1, 1, 8)], mixHex(info.trim, '#000000', 0.35));
  poly([P(1, 1, 0), P(WI, 1, 0), P(WI, 1, 8), P(1, 1, 8)], mixHex(info.trim, '#000000', 0.15));
  // 53차: 빈 하늘과 맞닿은 바닥 가장자리 (잘린 단면)
  for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) {
    if (z.tiles[j * W + i] === TI.void) continue;
    if (z.tiles[j * W + i + 1] === TI.void && i + 1 < W - 1) poly([P(i + 1, j, 0), P(i + 1, j + 1, 0), P(i + 1, j + 1, 6), P(i + 1, j, 6)], mixHex(info.wall, '#000000', 0.45));
    if (z.tiles[(j + 1) * W + i] === TI.void && j + 1 < H - 1) poly([P(i, j + 1, 0), P(i + 1, j + 1, 0), P(i + 1, j + 1, 6), P(i, j + 1, 6)], mixHex(info.wall, '#000000', 0.3));
  }
  // 벽 장식
  const winL = (y0: number, y2: number, z0: number, z1: number, col = night ? '#22304a' : '#a8c8d8') => {
    poly([P(1, y0, z0), P(1, y2, z0), P(1, y2, z1), P(1, y0, z1)], mixHex(info.trim, '#000000', 0.3));
    poly([P(1, y0 + 0.08, z0 + 3), P(1, y2 - 0.08, z0 + 3), P(1, y2 - 0.08, z1 - 3), P(1, y0 + 0.08, z1 - 3)], col);
  };
  const onR = (x0: number, x2: number, z0: number, z1: number, col: string) => poly([P(x0, 1, z0), P(x2, 1, z0), P(x2, 1, z1), P(x0, 1, z1)], col);
  const k = (info.kind === 'home' && info.age === 1) || info.kind === 'ysalon' ? 'salon' : info.kind === 'home' && info.age === 2 ? 'clinic' : info.kind, mid = Math.floor(W / 2); // 34차: 유내의 미용실·진료실은 그 가게처럼 꾸민다
  if (k === 'hpalace') drawPalaceCorridor(g, P, poly, info, H);
  if (k === 'ghost') drawGhostWalls({ g, P, poly, W, H, info, WALL }); // 277차 명월빌딩: 그을린 벽 · 판자 댄 창 · 멈춘 시계
  if (k === 'minst') drawMiWalls({ g, P, poly, W, H, info, WALL, night }); // 287차 장부회 인스턴스의 벽
  if (k === 'pit') drawPitWalls({ g, P, poly, W, H, info, WALL, night }); // 288차 얼음 밑 링의 벽
  if (k === 'yacht') drawYachtWalls({ g, P, poly, W, H, info, WALL, night }); // 292차 사라브 호의 벽
  if (k === 'walled') drawWalledWalls({ g, P, poly, W, H, info, WALL, night }); // 294차 흑월채의 벽
  if (k === 'dtemple') drawTempleWalls(g, P, poly, W, H, WALL); // 308차 신전의 돌벽
  if (ciD) ciD.drawWalls({ g, P, poly, W, H, info, WALL, night }); // 295차~
  if (k === 'hhome') {
    // 59차 오두막의 둥근 하늘 창: 왼쪽 벽에 셋, 침대 머리 위 뒤 벽에 하나 — 금테 · 하늘 · 흘러가는 구름 · 창턱
    const round = (wallX: boolean, c: number, z: number) => {
      const at = (u: number, v: number): Pt => wallX ? P(1, c + u, z + v) : P(c + u, 1, z + v);
      const ring = (r: number, rz: number) => { const pts: Pt[] = []; for (let n = 0; n <= 24; n++) { const a = (n / 24) * Math.PI * 2; pts.push(at(Math.cos(a) * r, Math.sin(a) * rz)); } return pts; };
      poly(ring(0.5, 15), mixHex(info.trim, '#000000', 0.25));
      poly(ring(0.46, 13.8), '#c9a23e');
      poly(ring(0.38, 11.4), night ? '#1e2c4a' : '#9fd0f2');
      if (!night) { const [cx, cy] = at(-0.05, -2); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(cx - 3, cy + 4, 6, 2.6, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(cx + 4, cy + 2.5, 4, 2.2, 0, 0, Math.PI * 2); g.fill(); }
      else { const [cx, cy] = at(0.1, 4); g.fillStyle = '#f4ecc8'; g.fillRect(Math.round(cx), Math.round(cy), 2, 2); g.fillRect(Math.round(cx) - 6, Math.round(cy) + 5, 1, 1); }
      poly([at(-0.22, -6), at(-0.12, -6), at(0.12, 8), at(0.02, 8)], '#ffffff', night ? 0.1 : 0.35); // 유리 비침
      poly([at(-0.42, -12.5), at(0.42, -12.5), at(0.42, -15), at(-0.42, -15)], mixHex(info.trim, '#ffffff', 0.2)); // 창턱
    };
    for (const y of [3.6, 6.6, 9.6]) if (y < H - 2) round(true, y, 56);
    round(false, W - 3, 62);
    for (const y of [5.1, 8.1]) { const [x, yy] = P(1, y, 60); wallSconce(g, x, yy); } // 85차: 창 사이 금 벽등 둘
    { const [x, yy] = P(W - 5, 1, 64); wallSconce(g, x, yy); }
  }
  if (k === 'myhome' && info.haus) {
    // 188차 파리 오스만 아파트: 천장 코니스 · 허리 벽판(부아즈리) · 뒤 벽 대리석 벽난로와 금빛 거울 · 왼쪽 벽 바닥까지 내려오는 프랑스 창 셋(무쇠 난간 · 크림빛 커튼)
    const onLh = (y0: number, y2: number, z0: number, z1: number, col: string, a = 1) => poly([P(1, y0, z0), P(1, y2, z0), P(1, y2, z1), P(1, y0, z1)], col, a);
    const pale = mixHex(info.wall, '#ffffff', 0.35), shade = mixHex(info.wall, '#000000', 0.12);
    onR(1.02, W - 1.02, WALL - 9, WALL - 5, pale); onR(1.02, W - 1.02, WALL - 10, WALL - 9, shade); onLh(1.02, H - 1.02, WALL - 9, WALL - 5, pale); onLh(1.02, H - 1.02, WALL - 10, WALL - 9, shade);
    for (let x = 1.3; x < W - 1.2; x += 0.3) onR(x, x + 0.12, WALL - 12, WALL - 10, pale); // 이 모양 장식(덴틸)
    const panelR = (x0: number, x2: number) => { onR(x0, x2, 8, 9, shade); onR(x0, x2, 40, 41, shade); onR(x0, x0 + 0.04, 8, 41, shade); onR(x2 - 0.04, x2, 8, 41, shade); };
    for (let x = 14.3; x + 1.2 < W - 1; x += 1.5) panelR(x, x + 1.2);
    // 대리석 벽난로 · 위 금빛 거울
    const fx0 = 5.4, fx1 = 8.2;
    onR(fx0, fx1, 0, 30, '#ece6dc'); onR(fx0 + 0.05, fx0 + 0.3, 0, 30, '#ddd5c8'); onR(fx1 - 0.3, fx1 - 0.05, 0, 30, '#ddd5c8');
    onR(fx0 + 0.55, fx1 - 0.55, 2, 20, '#241c18');
    onR(fx0 + 0.75, fx1 - 0.75, 3, 7, night ? '#ff8a2a' : '#e8762a'); onR(fx0 + 0.95, fx1 - 0.95, 6, 11, '#ffc04a'); onR(fx0 + 0.7, fx1 - 0.7, 2.5, 3.5, '#5a3a26');
    { const [gx, gy] = P((fx0 + fx1) / 2, 1.1, 8); const gr = g.createRadialGradient(gx, gy, 2, gx, gy, 60); gr.addColorStop(0, 'rgba(255,170,90,0.35)'); gr.addColorStop(1, 'rgba(255,170,90,0)'); g.fillStyle = gr; g.beginPath(); g.arc(gx, gy, 60, 0, Math.PI * 2); g.fill(); }
    onR(fx0 - 0.15, fx1 + 0.15, 30, 33, '#f4efe6');
    onR(fx0 + 0.25, fx1 - 0.25, 36, 88, '#c9a23e'); onR(fx0 + 0.38, fx1 - 0.38, 39, 85, night ? '#3a4656' : '#c4d2da');
    poly([P(fx0 + 0.6, 1, 44), P(fx0 + 0.9, 1, 44), P(fx0 + 1.5, 1, 80), P(fx0 + 1.2, 1, 80)], '#ffffff', night ? 0.08 : 0.3);
    for (const x of [fx0 + 0.3, fx1 - 0.4]) { onR(x, x + 0.1, 33, 41, '#c9a23e'); onR(x + 0.02, x + 0.08, 41, 45, '#f4efe2'); const [cx, cy] = P(x + 0.05, 1, 47); g.fillStyle = 'rgba(255,214,140,0.9)'; g.beginPath(); g.ellipse(cx, cy, 1.4, 2.4, 0, 0, Math.PI * 2); g.fill(); }
    // 프랑스 창 셋
    for (const y of [2.8, 6.2, 9.6]) {
      if (y + 1.3 > H - 1.2) continue;
      onLh(y - 0.08, y + 1.38, 0, 92, mixHex(info.trim, '#ffffff', 0.45));
      onLh(y, y + 1.3, 1, 90, night ? '#22304a' : '#b4ccd8');
      onLh(y + 0.63, y + 0.67, 1, 90, mixHex(info.trim, '#ffffff', 0.45)); for (const zz of [30, 60]) onLh(y, y + 1.3, zz, zz + 1, mixHex(info.trim, '#ffffff', 0.45));
      for (let u = y + 0.04; u < y + 1.3; u += 0.11) onLh(u, u + 0.02, 1, 20, '#24221f'); onLh(y, y + 1.3, 19, 21, '#24221f');
      onLh(y - 0.35, y + 0.05, 4, 94, '#efe6d2'); onLh(y + 1.25, y + 1.65, 4, 94, '#efe6d2'); onLh(y - 0.35, y - 0.3, 4, 94, '#d8ccb4'); onLh(y + 1.6, y + 1.65, 4, 94, '#d8ccb4');
    }
  }
  if (k === 'myhome' && info.attic) {
    // 188차 파리 지붕 밑 방: 기운 천장(벽 윗부분이 안쪽으로 눕는다 — 그늘진 판 · 들보) · 지붕 창(하늘) · 왼쪽 벽 둥근 창(외눈 창)
    const onLh = (y0: number, y2: number, z0: number, z1: number, col: string, a = 1) => poly([P(1, y0, z0), P(1, y2, z0), P(1, y2, z1), P(1, y0, z1)], col, a);
    const slope = mixHex(info.wall, '#000000', 0.14);
    onR(1.02, W - 1.02, 62, WALL, slope); onLh(1.02, H - 1.02, 62, WALL, slope);
    onR(1.02, W - 1.02, 60, 63, '#7a5a3a'); onLh(1.02, H - 1.02, 60, 63, '#7a5a3a');
    for (const x of [3.5, 7.5]) onR(x, x + 0.18, 63, WALL, '#8a6a46');
    onR(4.3, 6.3, 68, 94, '#5a4a3a'); onR(4.42, 6.18, 70, 92, night ? '#1e2a44' : '#9fc6e6'); onR(5.28, 5.32, 70, 92, '#5a4a3a');
    if (!night) { const [cx, cy] = P(5.0, 1, 86); g.fillStyle = 'rgba(255,255,255,0.85)'; g.beginPath(); g.ellipse(cx, cy, 6, 2.4, 0, 0, Math.PI * 2); g.fill(); }
    const yc = 4.4, zc = 40, ring = (r: number, rz: number) => { const pts: Pt[] = []; for (let n = 0; n <= 24; n++) { const a = (n / 24) * Math.PI * 2; pts.push(P(1, yc + Math.cos(a) * r, zc + Math.sin(a) * rz)); } return pts; };
    poly(ring(0.62, 18), mixHex(info.trim, '#000000', 0.15)); poly(ring(0.5, 14.5), night ? '#22304a' : '#a8cce2');
    onLh(yc - 0.02, yc + 0.02, zc - 14, zc + 14, mixHex(info.trim, '#000000', 0.15)); onLh(yc - 0.5, yc + 0.5, zc - 0.6, zc + 0.6, mixHex(info.trim, '#000000', 0.15));
  }
  for (let y = 3; y < H - 2; y += 3) {
    if (k === 'hpalace' || k === 'hprison' || k === 'hhome' || k === 'hdept' || k === 'airport' || k === 'ghost' || k === 'pit' || k === 'yacht' || k === 'walled' || !!ciD || (k === 'minst' && !!info.inst?.id.startsWith('mi:casino') && info.inst.floor === 1) || info.haus || info.attic) break; // 288차 얼음 밑 링(1층은 골함석 벽 · 지하는 창이 없다) · 지하 도박장도 창 없이 // 277차 명월빌딩은 제 창(판자 · 금 간 유리)으로 // 188차 파리 집 · 지붕 밑 방은 제 창으로 // 85차: 국 방은 아치 하늘 창(아래) · 53차: 지붕 빌딩 왼쪽 벽은 문 열 개 · 감옥은 창이 없다
    if (k === 'mosque') break; // 318차: 벽은 아래에서 통째로
    if (k === 'church') { winL(y, y + 1, 34, 86, night ? '#3a2a5a' : '#c94a6a'); winL(y + 0.3, y + 0.7, 40, 80, night ? '#2a3a6a' : '#4a8ac9'); }
    else if (k === 'bank' && y < 5.5) continue; // 49차: 금고문 자리
    else if (k !== 'bar' && k !== 'dtemple' && k !== 'goatroom' && k !== 'cinema' && !NOWIN120.has(info.style ?? '')) winL(y, y + 1.2, 34, 74); // 120차: 업종 벽은 제 살림으로
  }
  if (info.style === 'cn' || info.style === 'kr') drawTempleWalls164({ g, P, poly, W, H, night, info, seoul: z.city === 'seoul', sconce: (x, y, cold) => wallSconce(g, x, y, cold) }); // 164차
  else if (info.style) drawStyleWalls({ g, P, poly, W, H, night, info, seoul: z.city === 'seoul', sconce: (x, y, cold) => wallSconce(g, x, y, cold) }); // 120차 업종별 벽 (서울 메뉴판은 이 위에 걸린다)
  if (k === 'temple' && !info.style) {
    // 벽화: 금빛 띠와 연꽃
    onR(2, W - 2, 64, 70, '#c9a23e');
    for (let x = 2.5; x < W - 2; x += 1.5) { const [lx, ly] = P(x, 1, 46); g.fillStyle = '#d9849a'; g.beginPath(); g.ellipse(lx, ly, 6, 4, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#4a7a3a'; g.fillRect(lx - 1, ly + 3, 2, 8); }
  } else if (k === 'church') {
    onR(mid, mid + 0.2, 34, 92, '#6b4a30'); onR(mid - 0.6, mid + 0.8, 70, 76, '#6b4a30'); // 십자가
  } else if (k === 'mosque') {
    drawMosqueWalls({ g, P, poly, W, H, night, info, seoul: false, sconce: (x, y, cold) => wallSconce(g, x, y, cold) }, WALL); // 318차
  } else if (k === 'gurdwara') {
    onR(2, W - 2, 60, 66, '#c9822a');
  } else if (k === 'bank') {
    // 49차: 오른쪽 뒤 벽 — 대리석 허리판 · 남색 띠와 금줄 · 은행 이름 금글씨 · 창구 위 번호 전광판 · 왼쪽 벽 둥근 금고문
    onR(1.05, W - 1.05, 8, 40, '#cfcac0'); for (let x = 2; x < W - 1; x += 2) onR(x - 0.02, x + 0.02, 8, 40, '#b8b2a6');
    onR(1.05, W - 1.05, 40, 43, '#c9a23e');
    const two = !!info.localName2, bz0 = two ? 72 : 78, bz1 = two ? 96 : 92; // 120차: 홍콩은 한자 · 영어 두 줄이라 띠를 넓게
    onR(2, W - 2, bz0, bz1, info.trim); onR(2, W - 2, bz0 - 2, bz0, '#c9a23e'); onR(2, W - 2, bz1, bz1 + 2, '#c9a23e');
    { const [tx, ty] = P(mid, 1, two ? 88.5 : 85); g.save(); g.translate(tx, ty); g.transform(1, 0.5, 0, 1, 0, 0); g.fillStyle = '#f2d27a'; g.font = '700 10px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const nm1 = (info.localName ?? info.name).slice(0, 26); g.fillText(nm1, 0, 0); if (two) { g.font = '600 7px sans-serif'; g.fillText(info.localName2!.slice(0, 30), 0, 10.5); } g.restore(); } // 120차: 그 나라 말 이름 (홍콩은 한자 · 영어 두 줄)
    const nWin = Math.max(2, Math.round((W - 4) / 3));
    for (let q = 0; q < nWin; q++) {
      const x = 2 + ((W - 4) * (q + 0.5)) / nWin;
      onR(x - 0.55, x + 0.55, 56, 70, '#141a20'); onR(x - 0.5, x + 0.5, 57.5, 68.5, '#0a0e12');
      const [tx, ty] = P(x, 1, 63); g.save(); g.translate(tx, ty); g.transform(1, 0.5, 0, 1, 0, 0); g.fillStyle = night ? '#ff5a3a' : '#ff3a2a'; g.font = '700 9px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(200 + q * 37 + ((W * 7 + q * 13) % 30)).padStart(4, '0'), 0, 0); g.restore();
    }
    // 금고문: 왼쪽 벽(x = 1) 앞쪽에 크게 — 두꺼운 쇠테 · 볼트 · 바퀴 손잡이
    const yc = 3.4, zc = 46, ry = 1.25, rz = 38;
    const ring = (r1: number, r2: number, col: string) => { const pts: Pt[] = []; for (let a = 0; a <= 24; a++) { const t = (a / 24) * Math.PI * 2; pts.push(P(1, yc + Math.cos(t) * ry * r1, zc + Math.sin(t) * rz * r1)); } poly(pts, col); if (r2 > 0) { const q2: Pt[] = []; for (let a = 0; a <= 24; a++) { const t = (a / 24) * Math.PI * 2; q2.push(P(1, yc + Math.cos(t) * ry * r2, zc + Math.sin(t) * rz * r2)); } poly(q2, col); } };
    ring(1.08, 0, '#5a6068'); ring(1.0, 0, '#9aa2aa'); ring(0.82, 0, '#b8c0c8'); ring(0.74, 0, '#a8b0b8');
    for (let a = 0; a < 12; a++) { const t = (a / 12) * Math.PI * 2; const [bx, by] = P(1, yc + Math.cos(t) * ry * 0.91, zc + Math.sin(t) * rz * 0.91); g.fillStyle = '#5a6068'; g.beginPath(); g.arc(bx, by, 1.8, 0, Math.PI * 2); g.fill(); }
    const [hx, hy] = P(1, yc, zc); g.strokeStyle = '#4a5058'; g.lineWidth = 2.5;
    for (let a = 0; a < 3; a++) { const t = (a / 3) * Math.PI; const [ax, ay] = P(1, yc + Math.cos(t) * ry * 0.38, zc + Math.sin(t) * rz * 0.38), [bx, by] = P(1, yc - Math.cos(t) * ry * 0.38, zc - Math.sin(t) * rz * 0.38); g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke(); }
    g.fillStyle = '#c9a23e'; g.beginPath(); g.arc(hx, hy, 4, 0, Math.PI * 2); g.fill();
  } else if (k === 'clinic' || k === 'pharmacy') {
    // 녹색 십자 (약국·의원 표시)
    const x0 = k === 'pharmacy' ? W - 2.6 : 2.4;
    onR(x0, x0 + 0.9, 64, 72, '#2a9a5a'); onR(x0 + 0.32, x0 + 0.58, 56, 80, '#2a9a5a');
  } else if ((k === 'food' || k === 'cafe' || k === 'mart') && z.city === 'seoul' && info.store) {
    // 33차 서울 가게: 한국어 메뉴판 (이 가게가 실제로 파는 것과 값 — 원)
    const menu = menuFor(k as 'food' | 'cafe' | 'mart', info.cuisine, true, info.name).slice(0, info.style === 'jp' ? 4 : 5); // 120차: 일식집은 노렌 옆에 넷
    // 34차: 값은 한국 메뉴판 식으로 천 원 단위 (7.0 = 7,000원) — 편의점 가격표만 원 단위 그대로
    const rows = menu.map((m) => { const won = Math.round(m.price * 40); return [itemByKey(m.key).name.ko, k === 'mart' ? won.toLocaleString('en-US') : (won / 1000).toFixed(1)] as [string, string]; });
    // 34차: 벽에 붙인 메뉴 — 한국 가게 벽에 나란히 박은 세로 메뉴 패 (이름은 세로로, 값은 아래). 패가 좁아 벽면 기울기에도 글씨가 곧게 읽힌다.
    // 식당 = 나무 패에 먹글씨 · 카페 = 검은 칠판 패에 분필 글씨 · 편의점 = 흰 가격표에 파란 띠. 글씨는 세 배로 그려 벽면에 맞춰 줄인다
    const look = k === 'cafe' ? { bg: '#24221f', ink: '#efe8d8', price: '#e8c86a', edge: '#5a3e28' } : k === 'mart' ? { bg: '#f6f6f2', ink: '#1e2a3a', price: '#c8302a', edge: '#2a6aa8' } : { bg: '#d8b880', ink: '#2a1a10', price: '#7a1a10', edge: '#7a5430' };
    const FONT = '"Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR","Nanum Gothic",sans-serif';
    const S = 3, PW = k === 'mart' ? 19 : 17, GAP = k === 'mart' ? 3 : 4, ZT = 92;
    const x0w = k === 'mart' ? Math.max(6.05, W - 1.25 - (rows.length * (PW + GAP)) / 32) : k === 'cafe' ? 3.15 : info.style === 'jp' ? 4.15 : mid - 2; // 편의점: 진열대(왼쪽)와 벽 끝(오른쪽) 사이에 · 131차 카페: 왼쪽 유리 냉장고 옆부터
    // 패를 박은 나무 띠 (벽 위쪽)
    poly([P(x0w - 0.1, 1, ZT + 4), P(x0w + (rows.length * (PW + GAP)) / 32 + 0.05, 1, ZT + 4), P(x0w + (rows.length * (PW + GAP)) / 32 + 0.05, 1, ZT), P(x0w - 0.1, 1, ZT)], look.edge);
    rows.forEach(([nm, pr], r) => {
      const chars = Array.from(nm);
      const PH = 8 + chars.length * 10 + 13;
      const off = document.createElement('canvas'); off.width = PW * S; off.height = PH * S;
      const o = off.getContext('2d')!;
      o.fillStyle = look.edge; o.fillRect(0, 0, PW * S, PH * S);
      o.fillStyle = look.bg; o.fillRect(S, S, (PW - 2) * S, (PH - 2) * S);
      if (k === 'mart') { o.fillStyle = look.edge; o.fillRect(S, S, (PW - 2) * S, 4 * S); }
      if (k === 'food') { o.fillStyle = 'rgba(120,80,40,0.25)'; for (let yy = 4; yy < PH; yy += 5) o.fillRect(2 * S, yy * S, (PW - 4) * S, Math.max(1, S >> 1)); } // 나뭇결
      o.textAlign = 'center'; o.textBaseline = 'middle';
      o.fillStyle = look.ink; o.font = `700 ${9 * S}px ${FONT}`;
      chars.forEach((ch, n) => o.fillText(ch, (PW / 2) * S, (7 + 4 + n * 10) * S));
      o.fillStyle = look.price; o.font = `800 ${(k === 'mart' ? 6.4 : 7.4) * S}px ${FONT}`;
      o.fillText(pr, (PW / 2) * S, (PH - 6) * S);
      if (night) { o.fillStyle = 'rgba(255,240,200,0.08)'; o.fillRect(0, 0, off.width, off.height); }
      const xa = x0w + (r * (PW + GAP)) / 32;
      poly([P(xa + 0.06, 1, ZT - 2), P(xa + 0.06 + PW / 32, 1, ZT - 2), P(xa + 0.06 + PW / 32, 1, ZT - PH - 3), P(xa + 0.06, 1, ZT - PH - 3)], 'rgba(0,0,0,0.2)'); // 벽 그림자
      const [ox, oy] = P(xa, 1, ZT);
      g.save();
      g.imageSmoothingEnabled = true;
      g.setTransform(1 / S, 0.5 / S, 0, 1 / S, ox, oy);
      g.drawImage(off, 0, 0);
      g.restore();
      const [nx, ny] = P(xa + PW / 64, 1, ZT - 1); g.fillStyle = '#3a3230'; g.fillRect(Math.round(nx), Math.round(ny), 1, 1); // 못
    });
  } else if ((k === 'food' && !info.style) || k === 'cafe') {
    onR(mid - 2, mid + 2, 56, 84, k === 'cafe' ? '#2a2a28' : '#e8dcc0'); // 메뉴판
    for (let n = 0; n < 4; n++) onR(mid - 1.7, mid - 1.7 + 1.2 + (n % 2) * 0.8, 62 + n * 5, 64 + n * 5, k === 'cafe' ? '#d8d4c8' : '#8a3a2a');
  } else if (k === 'bar') {
    for (const z of [40, 60, 80]) { onR(2, W - 2, z, z + 3, '#5a3a2a'); for (let x = 2.2; x < W - 2.2; x += 0.35) onR(x, x + 0.15, z + 3, z + 13, ['#3a7a4a', '#a83a2a', '#c9a23e', '#5a4a8a'][Math.floor(x * 3) % 4]); }
    onR(mid - 1.5, mid + 1.5, 86, 92, night ? '#ff4ab0' : '#c94a8a');
  } else if (k === 'salon') {
    if (info.kind !== 'ysalon') for (let x = 2; x < W - 3; x += 2) onR(x + 0.1, x + 0.9, 30, 70, '#c8dce4'); // 308차: 유내 미용실은 거울이 가구로
  } else if (k === 'dept') {
    // 22차 백화점: 뒤 벽 위 금빛 간판 띠와 층 안내판, 높은 유리창
    onR(2, W - 2, 84, 92, info.trim); onR(mid - 3, mid + 3, 60, 78, '#2a2622');
    for (let n = 0; n < 4; n++) onR(mid - 2.6, mid - 2.6 + 4.2 - n * 0.6, 63 + n * 4, 65 + n * 4, '#e8d8a8');
    winL(2, H - 3, 30, 76, night ? '#2a3448' : '#bcd4e2');
  } else if (k === 'mart' || (k === 'shop' && !info.style)) {
    onR(W - 5, W - 2, 66, 76, info.trim);
    onR(2, W - 6, 80, 86, mixHex(info.trim, '#ffffff', 0.35)); // 19차: 뒤 벽 위 간판 띠
  } else if (k === 'gym' || k === 'boxing') {
    // 거울 벽과 붉은 띠, 동기 부여 문구판 (259차 복싱클럽도 — 띠 색은 방마다)
    onR(2, W - 2, 12, 72, night ? '#5a6a80' : '#a8c0d0'); for (let x = 3; x < W - 2; x += 2.5) onR(x, x + 0.08, 12, 72, '#7a8a9a');
    onR(2, W - 2, 76, 82, info.trim);
    winL(2, 6, 30, 70, night ? '#22304a' : '#a8c8d8');
  } else if (k === 'rebirth') {
    // 창구 위 번호판(붉은 숫자) · 가운데 큰 안내판 · 시계
    for (let n = 0; n < 5; n++) {
      const x0 = 2 + n * 4;
      onR(x0 + 0.6, x0 + 2.4, 70, 84, '#20262c');
      const [nx, ny] = P(x0 + 1.5, 1, 80);
      g.fillStyle = n === 2 ? '#ff4a3a' : '#c8302a'; g.font = 'bold 9px monospace'; g.textAlign = 'center'; g.fillText(String(n + 1), nx, ny + 3);
      onR(x0 + 0.3, x0 + 2.7, 56, 58, info.trim);
    }
    winL(2, 6, 30, 86, night ? '#2a3448' : '#cfe0ea'); winL(8, 12, 30, 86, night ? '#2a3448' : '#cfe0ea');
    { const [cx, cy] = P(1, 14, 76); g.fillStyle = '#f4f4f0'; g.beginPath(); g.ellipse(cx, cy, 6, 7, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#2a2a2a'; g.lineWidth = 1; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx, cy - 5); g.moveTo(cx, cy); g.lineTo(cx + 3, cy + 1); g.stroke(); }
  } else if (k === 'hbank') {
    onR(2, W - 2, 56, 62, '#5a4a2a'); onR(2, W - 2, 64, 66, '#c9a23e');
    for (let x = 2.5; x < W - 2; x += 2) { const [cx, cy] = P(x, 1, 74); g.fillStyle = '#b8902a'; g.beginPath(); g.ellipse(cx, cy, 5, 4, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#2a1a0c'; g.fillRect(Math.round(cx) - 1, Math.round(cy) - 1, 3, 2); }
  } else if (k === 'atone') {
    // 92차: 예전 제단 위 금 고리(깨진 후광)는 지웠다 — 그 자리에 천국이 보이는 그림 · 벽은 복제 시설의 타일 판과 배관
    for (let x = 1.5; x < W - 1; x += 1.5) onR(x, x + 0.03, 4, WALL - 4, '#4a4c50');
    for (let z = 24; z < WALL; z += 24) onR(1, W - 1, z, z + 1, '#4a4c50');
    for (let y = 1.5; y < H - 1; y += 1.5) poly([P(1, y, 4), P(1, y + 0.03, 4), P(1, y + 0.03, WALL - 4), P(1, y, WALL - 4)], '#45474b');
    // 천장 가까이 지나는 굵은 관 (뒤 벽 · 왼쪽 벽) · 관 이음새
    onR(1, W - 1, WALL - 14, WALL - 8, '#6a6e74'); onR(1, W - 1, WALL - 9, WALL - 8, '#8a9096');
    poly([P(1, 1, WALL - 14), P(1, H - 1, WALL - 14), P(1, H - 1, WALL - 8), P(1, 1, WALL - 8)], '#5e6268');
    for (let x = 2; x < W - 1; x += 3) onR(x, x + 0.2, WALL - 15, WALL - 7, '#3a3c40');
    drawHeavenPainting(g, P, poly, mid - 0.9, mid + 1.9, 30, WALL - 26, night); // 제단(3칸) 위 세로로 긴 제단화
  } else if (k === 'goatroom') {
    // 32차 염소대왕의 방 (높은 벽): 금빛 글자를 수놓은 긴 붉은 깃발 · 벽을 타고 내려오는 쇠사슬
    const hz = 2.3; // 깃발 길이 (벽이 높다)
    const banner = (x0: number, z0: number, onLeft: boolean) => {
      const quad = (a: number, b: number, z1: number, z2: number, col: string) => onLeft ? poly([P(1, a, z1), P(1, b, z1), P(1, b, z2), P(1, a, z2)], col) : onR(a, b, z1, z2, col);
      const L = 62 * hz;
      quad(x0 - 0.05, x0 + 0.85, z0 - 2, z0 + L, '#3a0a0c');
      quad(x0, x0 + 0.8, z0, z0 + L - 2, '#8a1418');
      quad(x0 + 0.06, x0 + 0.74, z0 + 3, z0 + L - 5, '#a8181c');
      quad(x0, x0 + 0.8, z0 + L - 4, z0 + L, '#c9a23e');
      for (let n = 0; n < 4; n++) {
        const zc = z0 + L - 26 - n * 28;
        quad(x0 + 0.3, x0 + 0.5, zc - 8, zc + 8, '#d9b44a');
        quad(x0 + 0.16, x0 + 0.64, zc - 1.5, zc + 1.5, '#d9b44a');
        quad(x0 + 0.24, x0 + 0.3, zc - 6, zc - 3, '#e8c86a');
      }
      for (let n = 0; n < 4; n++) quad(x0 + 0.1 + n * 0.18, x0 + 0.16 + n * 0.18, z0 - 12, z0, n % 2 ? '#c9a23e' : '#8a1418');
    };
    for (const x0 of [7.3, 12.4, W - 3.2]) banner(x0, 70, false);
    for (const y0 of [7.3, 12.4, H - 3.2]) banner(y0, 70, true);
    const chain = (x0: number, onLeft: boolean) => { for (let z = WALL - 8; z > 40; z -= 5) { const q = (z / 5) % 2; if (onLeft) poly([P(1, x0, z), P(1, x0 + 0.12, z), P(1, x0 + 0.12, z - 4), P(1, x0, z - 4)], q ? '#3a3638' : '#5a5458'); else onR(x0 + (q ? 0.02 : 0), x0 + 0.1 + (q ? 0 : 0.02), z - 4, z, q ? '#3a3638' : '#5a5458'); } };
    for (const x0 of [9.2, 14.0]) { chain(x0, false); chain(x0, true); }
  } else if (k === 'lobby') {
    winL(2, 3, 0, 64, '#8a8a84'); winL(4, 5, 0, 64, '#8a8a84'); // 승강기 문
    onR(3, W - 3, 60, 66, '#c9a23e');
  } else if (k === 'hostel') {
    // 172차 호스텔: 왼쪽 벽 코르크 게시판(엽서 · 쪽지 · 압정) · 세계 지도 · 뒤 벽 위 줄전구(밤엔 빛난다) · 벽등 둘 · 침대 위 창 하나
    const onLw = (y0: number, y2: number, z0: number, z1: number, col: string, a = 1) => poly([P(1, y0, z0), P(1, y2, z0), P(1, y2, z1), P(1, y0, z1)], col, a);
    onLw(8.3, 9.85, 40, 70, '#6a4a2e'); onLw(8.4, 9.75, 42, 68, '#c8925a'); // 코르크 게시판
    const pc = ['#f4efe2', '#e8c86a', '#9ac8e0', '#f0a8a8', '#b8d8a0', '#ffffff'];
    for (let n = 0; n < 9; n++) { const y = 8.5 + (n % 3) * 0.42, z = 45 + Math.floor(n / 3) * 7.5 + (n % 2) * 1.5; onLw(y, y + 0.32, z, z + 5.5, pc[(n * 5) % pc.length]); const [tx, ty] = P(1, y + 0.16, z + 5); g.fillStyle = ['#c8302a', '#2a6aa8', '#e8c02a'][n % 3]; g.fillRect(Math.round(tx), Math.round(ty), 1, 1); }
    // 세계 지도 (바다 · 대륙 덩어리)
    onLw(3.1, 5.9, 72, 92, '#5a4a3a'); onLw(3.2, 5.8, 73.5, 90.5, '#9cc4d4');
    for (const [y, z, a, bz] of [[3.5, 84, 0.55, 5], [3.7, 76, 0.4, 6], [4.4, 82, 0.6, 6], [4.6, 76, 0.35, 5], [5.1, 81, 0.5, 6], [5.3, 76, 0.3, 3]] as const) onLw(y, y + a, z, z + bz, '#c8b888');
    // 뒤 벽 위 줄전구 (처지는 줄 · 따뜻한 알)
    { const z0 = WALL - 12; g.strokeStyle = '#3a3430'; g.lineWidth = 1; g.beginPath(); for (let x = 1.2; x <= W - 1.4; x += 0.1) { const [px, py] = P(x, 1.02, z0 - Math.sin(((x - 1.2) % 2.2) / 2.2 * Math.PI) * 4); if (x === 1.2) g.moveTo(px, py); else g.lineTo(px, py); } g.stroke();
      for (let x = 1.5; x <= W - 1.5; x += 0.55) { const [px, py] = P(x, 1.02, z0 - Math.sin(((x - 1.2) % 2.2) / 2.2 * Math.PI) * 4 - 1.5); g.fillStyle = night ? '#ffd58a' : '#f2e2b8'; g.fillRect(Math.round(px) - 1, Math.round(py), 2, 2); if (night) { g.fillStyle = 'rgba(255,200,110,0.22)'; g.beginPath(); g.ellipse(px, py + 1, 4, 3, 0, 0, Math.PI * 2); g.fill(); } } }
    // 벽등 둘 (불빛)
    for (const [onLeft, c, zz] of [[true, 6.9, 74], [false, W - 3.4, 80]] as const) { const [x, y] = onLeft ? P(1, c, zz) : P(c, 1, zz); wallSconce(g, x, y); }
    // 침대 위 작은 창 (뒤 벽)
    poly([P(5.2, 1, 76), P(7.2, 1, 76), P(7.2, 1, 94), P(5.2, 1, 94)], mixHex(info.trim, '#000000', 0.25));
    poly([P(5.3, 1, 77.5), P(7.1, 1, 77.5), P(7.1, 1, 92.5), P(5.3, 1, 92.5)], night ? '#22304a' : '#b8d4e2');
    poly([P(6.18, 1, 77.5), P(6.22, 1, 77.5), P(6.22, 1, 92.5), P(6.18, 1, 92.5)], mixHex(info.trim, '#000000', 0.25));
  }
  if (k === 'hdept') drawDeptWalls(g, P, poly, info, W, H, night);
  if (k === 'airport') drawAirportWalls(g, P, poly, W, H, night, z.city);
  if (k === 'cinema') drawCinemaWalls(g, P, poly, W, H);
  if (k === 'books' || k === 'law' || k === 'sales' || k === 'hbath' || k === 'hwcbig' || k === 'spacectr') { // 90차 새 방: 불빛 둘 이상 (벽등) · 125차 법률사무소
    const L: [boolean, number, number][] = k === 'books' || k === 'law' || k === 'sales' ? [[false, 3, 84], [false, W - 3.5, 84], [true, H - 2.4, 84]] : k === 'hbath' ? [[true, 3.6, 66], [true, H - 1.8, 66], [false, W - 2.4, 84]] : k === 'hwcbig' ? [[true, 2.6, 66], [true, 8.6, 66], [false, W / 2, 80]] : [[true, H - 2.2, 72], [true, 2.2, 72]];
    for (const [onLeft, c, z] of L) { const [x, y] = onLeft ? P(1, c, z) : P(c, 1, z); wallSconce(g, x, y, k === 'spacectr'); }
  }
  if (k === 'hprison') drawPrisonWalls(g, P, poly, W, H, night);
  // ── 25차: 벽에 사는 흔적 — 시계 · 달력 · 액자 · 포스터 · 홍등 · 족자 · 벽보 ──
  const clock = (x: number, z: number) => {
    const [cx, cy] = P(x, 1, z);
    g.fillStyle = '#3a2e26'; g.beginPath(); g.ellipse(cx, cy, 7, 8, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#f4f2ea'; g.beginPath(); g.ellipse(cx, cy, 5.5, 6.5, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#2a2a2a'; g.lineWidth = 1; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx, cy - 4.5); g.moveTo(cx, cy); g.lineTo(cx + 3, cy + 1.5); g.stroke();
  };
  const frame = (x0: number, x2: number, z0: number, z1: number, inner: string, edge = '#5a4030') => { onR(x0, x2, z0, z1, edge); onR(x0 + 0.08, x2 - 0.08, z0 + 2, z1 - 2, inner); };
  const calendar = (x: number, z: number) => { onR(x, x + 0.7, z, z + 18, '#f4f0e6'); onR(x, x + 0.7, z + 14, z + 18, '#c8302a'); for (let r = 0; r < 3; r++) for (let q = 0; q < 4; q++) onR(x + 0.08 + q * 0.15, x + 0.14 + q * 0.15, z + 3 + r * 3.5, z + 4.5 + r * 3.5, r === 1 && q === 2 ? '#c8302a' : '#8a8478'); };
  const leftPaper = (y: number, z: number, col = '#efe8d4') => { poly([P(1, y, z), P(1, y + 0.55, z), P(1, y + 0.55, z + 12), P(1, y, z + 12)], col); poly([P(1, y + 0.05, z + 9), P(1, y + 0.5, z + 9), P(1, y + 0.5, z + 10), P(1, y + 0.05, z + 10)], '#8a8478'); };
  if (k === 'bank' || k === 'lobby' || k === 'laundry' || k === 'food' || k === 'clinic' || k === 'loan' || k === 'hbank') { if (!info.style || /^h(lux|mid|cheap)$/.test(info.style)) clock(k === 'food' ? W - 2.4 : mid + 2.6, 78); }
  if (k === 'food' && !info.style) {
    // 131차 식당 뒤 벽: 흰 타일 벽판 · 스테인리스 배기 후드(뒤 벽에 붙어 직원 머리 위를 가리지 않는다) · 덕트 · 걸어 둔 국자와 웍
    const xa = 1.5, xb = Math.min(4.6, mid - 1.2);
    onR(xa - 0.1, xb + 0.1, 28, 48, '#eef0ec'); for (let x = xa; x < xb; x += 0.35) onR(x, x + 0.02, 28, 48, '#d0d4d0'); for (const zz of [34, 41]) onR(xa - 0.1, xb + 0.1, zz, zz + 0.6, '#d0d4d0');
    poly([P(xa, 1.42, 50), P(xb, 1.42, 50), P(xb, 1.42, 53), P(xa, 1.42, 53)], '#9aa0a6'); // 아랫 테
    poly([P(xa, 1.42, 53), P(xb, 1.42, 53), P(xb - 0.12, 1.02, 64), P(xa + 0.12, 1.02, 64)], '#c4c9cd'); // 기운 갓
    poly([P(xb, 1.02, 50), P(xb, 1.42, 50), P(xb, 1.42, 53), P(xb - 0.12, 1.02, 64)], '#a8aeb2'); // 옆면
    for (let x = xa + 0.25; x < xb - 0.2; x += 0.3) poly([P(x, 1.4, 54), P(x + 0.04, 1.4, 54), P(x + 0.03, 1.06, 62.5), P(x - 0.01, 1.06, 62.5)], '#b0b6ba'); // 기름 거름망 줄
    onR((xa + xb) / 2 - 0.35, (xa + xb) / 2 + 0.35, 64, 96, '#b8bec2'); onR((xa + xb) / 2 + 0.2, (xa + xb) / 2 + 0.35, 64, 96, '#9ea4a8'); // 덕트
    for (const [x, col] of [[xa + 0.4, '#3a3a3e'], [xa + 0.9, '#8a9096'], [xa + 1.4, '#3a3a3e']] as [number, string][]) { onR(x - 0.02, x + 0.02, 38, 46, '#6a6e72'); const [px, py] = P(x, 1, 36); g.fillStyle = col; g.beginPath(); g.ellipse(px, py, 4, 2.4, 0, 0, Math.PI * 2); g.fill(); } // 걸린 국자 · 웍
  }
  if (k === 'clinic' && info.kind === 'home') {
    // 34차 진료실: 왼쪽 벽 엑스레이 판 (빛나는 흰 판 · 갈비뼈 그림자)
    const yc = 5.1;
    poly([P(1, yc - 0.8, 38), P(1, yc + 0.8, 38), P(1, yc + 0.8, 74), P(1, yc - 0.8, 74)], '#3a4448');
    poly([P(1, yc - 0.7, 41), P(1, yc + 0.7, 41), P(1, yc + 0.7, 71), P(1, yc - 0.7, 71)], night ? '#a8c8d8' : '#dceef4');
    poly([P(1, yc - 0.1, 44), P(1, yc + 0.1, 44), P(1, yc + 0.1, 68), P(1, yc - 0.1, 68)], '#6a7a84'); // 등뼈
    for (let r = 0; r < 5; r++) for (const sd of [-1, 1]) { const y0 = yc + sd * 0.08, y2 = yc + sd * 0.55; poly([P(1, y0, 64 - r * 4.6), P(1, y2, 61 - r * 4.6), P(1, y2, 59.6 - r * 4.6), P(1, y0, 62.6 - r * 4.6)], '#7a8a94'); }
  }
  if (k === 'clinic') {
    // 시력표: 흰 판에 아래로 갈수록 작아지는 검은 글자 줄
    onR(mid - 1.6, mid - 0.4, 36, 74, '#f4f4ee'); for (let r = 0; r < 6; r++) { const half = 0.42 - r * 0.06; onR(mid - 1 - half, mid - 1 + half, 68 - r * 5.5, 70.5 - r * 5.5, '#1e1e1e'); }
    frame(mid + 0.4, mid + 1.8, 40, 62, '#cfe6e0');
  } else if (k === 'food' && z.city !== 'seoul' && !info.style && (WEST_FOOD.test(info.cuisine ?? '') || z.city === 'paris' || z.city === 'nyc' || z.city === 'baba')) { // 311차 바바오요도 · 187차 뉴욕도 // 164차 파리 식당에도 홍등 대신 줄 전구 · 액자
    // 120차: 서양 · 인도 · 중동 음식점에 붉은 홍등은 어색하다 — 벽 위를 따라 늘어진 줄 전구 · 액자 둘
    for (const [onLeft, a0, a1] of [[false, 1.3, W - 1.2], [true, 1.3, H - 1.2]] as [boolean, number, number][]) for (let a = a0; a < a1; a += 0.5) { const sag = Math.abs(Math.sin(((a - a0) / 1.5) * Math.PI)) * 3; const [x, y] = onLeft ? P(1, a, 92 - sag) : P(a, 1, 92 - sag); g.fillStyle = '#2a2a2a'; g.fillRect(Math.round(x), Math.round(y) - 1, 1, 2); g.fillStyle = night ? '#ffe08a' : '#f6e2a8'; g.fillRect(Math.round(x) - 1, Math.round(y) + 1, 3, 3); }
    frame(1.6, 3.0, 50, 72, '#c8a878', '#3a2418'); frame(W - 3.6, W - 2.2, 46, 68, '#a8c0c8', '#3a2418');
  } else if (k === 'food' && z.city !== 'seoul' && !info.style) { // 33차: 서울 식당은 홍등 대신 매단 한국어 메뉴판
    // 홍등: 벽 위로 걸린 줄에 붉은 등 다섯
    onR(1.5, W - 1.5, 90, 91, '#2a2a2a');
    for (let x = 2.2; x < W - 2; x += (W - 4) / 5) { const [lx, ly] = P(x, 1, 84); g.fillStyle = '#c8282a'; g.beginPath(); g.ellipse(lx, ly, 5, 6, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#e8b83a'; g.fillRect(Math.round(lx) - 3, Math.round(ly) - 7, 6, 2); g.fillRect(Math.round(lx) - 3, Math.round(ly) + 5, 6, 2); if (night) { g.fillStyle = 'rgba(255,120,80,0.25)'; g.beginPath(); g.ellipse(lx, ly, 10, 11, 0, 0, Math.PI * 2); g.fill(); } }
  } else if (k === 'cafe') {
    // 컵 선반: 나무 선반 둘에 색 다른 머그
    for (const z of [40, 52]) { onR(W - 5, W - 2, z, z + 2, '#6a4a32'); for (let x = W - 4.8; x < W - 2.3; x += 0.42) onR(x, x + 0.26, z + 2, z + 7, ['#f2ece0', '#c86a4a', '#3a6a8a', '#e8c86a'][Math.floor(x * 7) % 4]); }
    if (z.city !== 'seoul') frame(1.5, 2.9, 62, 82, '#8aa86a'); // 33차: 서울 카페는 그 자리에 메뉴판 · 131차: 유리 냉장고 위로 올림
  } else if (k === 'massage') {
    // 족자 둘 (먹으로 친 대나무) · 난초 액자
    for (const x of [2.2, 4.4]) { onR(x, x + 0.9, 30, 78, '#efe6cc'); onR(x - 0.05, x + 0.95, 77, 80, '#6a4a2a'); onR(x - 0.05, x + 0.95, 28, 31, '#6a4a2a'); for (let n = 0; n < 3; n++) onR(x + 0.3 + n * 0.12, x + 0.34 + n * 0.12, 36 + n * 3, 70 - n * 4, '#3a4a3a'); }
    frame(mid + 1, mid + 2.4, 46, 64, '#e8dcf0');
  } else if (k === 'salon') {
    // 머리 모양 포스터 셋
    for (let n = 0; n < 3; n++) { const x0 = 2.2 + n * 1.6; frame(x0, x0 + 1.2, 74, 92, ['#f2d8e0', '#d8e8f2', '#f2ecd0'][n], '#c96a8a'); const [hx, hy] = P(x0 + 0.6, 1, 82); g.fillStyle = ['#3a2a22', '#c89a4a', '#1e1e1e'][n]; g.beginPath(); g.ellipse(hx, hy - 1, 4, 4.5, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#e8c8a8'; g.beginPath(); g.ellipse(hx, hy + 1, 2.5, 3, 0, 0, Math.PI * 2); g.fill(); }
  } else if (k === 'laundry') {
    // 요금표 (파란 판) · 벽에 붙은 안내문
    onR(mid - 1.5, mid + 1, 50, 74, '#2a5a8a'); for (let r = 0; r < 4; r++) onR(mid - 1.3, mid + 0.6 - (r % 2) * 0.4, 66 - r * 5, 68 - r * 5, '#e8f0f8');
    leftPaper(3, 44);
  } else if (k === 'home') {
    // 바랜 벽지 잔꽃 · 물 얼룩 · 가족사진 액자 · 달력 · 벽시계
    for (let x = 1.6; x < W - 1.5; x += 0.7) for (let z = 16; z < 86; z += 12) { const [dx, dy] = P(x + ((z * 7) % 5) / 20, 1, z); g.fillStyle = 'rgba(160,120,90,0.35)'; g.fillRect(Math.round(dx), Math.round(dy), 2, 2); }
    { const [sx, sy] = P(W - 3.2, 1, 82); g.fillStyle = 'rgba(120,96,60,0.22)'; g.beginPath(); g.ellipse(sx, sy, 16, 7, 0.3, 0, Math.PI * 2); g.fill(); }
    frame(mid - 0.6, mid + 0.8, 52, 70, '#c8b8a0', '#4a3a2a');
    { const [px, py] = P(mid + 0.1, 1, 61); g.fillStyle = '#6a5a4a'; g.beginPath(); g.ellipse(px - 3, py, 2.5, 3, 0, 0, Math.PI * 2); g.ellipse(px + 3, py + 1, 2, 2.5, 0, 0, Math.PI * 2); g.fill(); }
    calendar(mid + 1.6, 50);
    clock(mid - 2, 74);
  } else if (k === 'loan') {
    // 압류 딱지 같은 벽보들 (붉은 도장)
    for (let n = 0; n < 5; n++) { const x0 = 2 + n * 0.9; onR(x0, x0 + 0.6, 50 + (n % 2) * 8, 64 + (n % 2) * 8, '#e8dcc0'); const [sx, sy] = P(x0 + 0.42, 1, 54 + (n % 2) * 8); g.fillStyle = '#a8201a'; g.beginPath(); g.ellipse(sx, sy, 2.5, 2.5, 0, 0, Math.PI * 2); g.fill(); }
  } else if (k === 'mart') {
    // 특가 포스터 (노란 바탕 · 붉은 띠)
    for (const x of [2.4, 4.6]) { onR(x, x + 1.4, 56, 74, '#f2d23a'); onR(x, x + 1.4, 66, 70, '#c8302a'); }
  } else if ((k === 'shop' && !info.style) || k === 'pharmacy') {
    frame(mid - 1, mid + 0.6, 44, 62, k === 'pharmacy' ? '#e8f2e8' : '#e8e0d0');
  } else if (k === 'lobby' || k === 'bank') {
    frame(mid - 1.6, mid + 1, 40, 58, k === 'bank' ? '#3a5a7a' : '#7a8a5a', '#8a6a3a');
  }
  // 벽 모서리 기둥
  poly([P(1, 1, 0), P(1.06, 1, 0), P(1.06, 1, WALL), P(1, 1, WALL)], mixHex(info.trim, '#000000', 0.4));
  return { canvas: c, x: minX, y: minY, txt: textLayer(texts) }; // 175차 벽의 글씨는 3배 판으로 따로
}

/** 가구 하나 (바닥 사각형 i·j·w·d, 높이 h) */
/** 90차 집 TV 화면 자리 [y0, y2, z0, z1] (화면 면은 x = i + 0.32, +i 쪽을 본다) — 그림과 광고 화면이 같이 쓴다 */
export function tvScreen(f: Furn): [number, number, number, number] {
  const big = f.v === 2, j1 = f.j + f.d;
  const [y0, y2] = big ? [f.j - 0.15, j1 + 0.15] : [f.j + 0.22, j1 - 0.22];
  return [y0, y2, 12, 12 + Math.round((y2 - y0) * 18)]; // 90차: 16:9에 가까운 큰 화면 (가로로 길쭉한 띠처럼 보이던 것)
}
/** 343차 등판: [빛, 몸통이 칸에서 들어간 만큼, 앞면이 어느 쪽인가 (r = +i · l = +j · long = 긴 쪽)] */
const FURN_BACK: Record<string, [string, number, 'r' | 'l' | 'long']> = { wardrobe: ['#bda582', 0.04, 'long'], lockers: ['#94693f', 0.1, 'r'], shelf: ['#8a9096', 0, 'long'], keyrack: ['#745634', 0.25, 'r'], cooler: ['#d6dcdf', 0.28, 'l'], tv: ['#3e3026', 0.2, 'l'], bookwall: ['#5e4430', 0, 'long'], wallcase: ['#5a4a3e', 0, 'long'], ethshelf: ['#2a2226', 0, 'long'] };
export function drawFurn(f: Furn, info: InteriorInfo, night: boolean): { canvas: HTMLCanvasElement; x: number; y: number; k?: number } {
  if (f.kind === 'boat' || f.kind === 'bigdrift' || f.kind === 'netpole' || f.kind === 'drift' || f.kind === 'flot' || SHORE_THINGS.has(f.kind)) return drawShoreFurn(f); // 114차 후속: 식탁 · 요트 · 인어
  if (f.kind === 'shuttle') { const e = document.createElement('canvas'); e.width = e.height = 1; return { canvas: e, x: 0, y: 0 }; } // 우주선은 장면이 따로 세운다 (떠오를 수 있게)
  if (f.kind === 'cardtable') {
    // 구름 대리석 작은 탁자 위에 펼친 카드 (천사 둘의 노름 — 판돈은 없다)
    const [x, y] = [(f.i - f.j) * (TW / 2), (f.i + f.j + 1) * (TH / 2)];
    const c = document.createElement('canvas'); c.width = 72; c.height = 44;
    const g = c.getContext('2d')!;
    g.fillStyle = 'rgba(120,110,140,0.25)'; g.beginPath(); g.ellipse(36, 36, 26, 8, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#d8cfbe'; g.fillRect(33, 22, 6, 14);
    g.fillStyle = '#efe8da'; g.beginPath(); g.ellipse(36, 20, 28, 11, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#c9a23e'; g.beginPath(); g.ellipse(36, 22, 28, 11, 0, 0, Math.PI); g.fill(); g.fillStyle = '#efe8da'; g.beginPath(); g.ellipse(36, 20, 28, 10, 0, 0, Math.PI * 2); g.fill();
    const cards: [number, number, string][] = [[22, 17, '#ffffff'], [27, 15, '#ffffff'], [44, 18, '#ffffff'], [48, 21, '#ffffff'], [34, 19, '#b8282a']];
    for (const [cx2, cy2, col] of cards) { g.fillStyle = '#4a3a2a'; g.fillRect(cx2, cy2 + 1, 6, 4); g.fillStyle = col; g.fillRect(cx2, cy2, 6, 4); g.fillStyle = col === '#ffffff' ? '#b8282a' : '#ffffff'; g.fillRect(cx2 + 2, cy2 + 1, 2, 2); }
    return { canvas: c, x: x - 36, y: y - 28 };
  }
  const { i, j, w, d, h } = f;
  const i1 = i + w, j1 = j + d;
  const extra = EXTRA120[f.kind] ?? EXTRA164[f.kind] ?? EXTRA200[f.kind] ?? EXTRA277[f.kind] ?? EXTRA287[f.kind] ?? EXTRA288[f.kind] ?? EXTRA292[f.kind] ?? EXTRA294[f.kind] ?? EXTRA308[f.kind] ?? EXTRA318[f.kind] ?? CI_EXTRA[f.kind] ?? (f.kind === 'strail' || f.kind === 'strailb' ? 32 : f.kind === 'cwall' ? (f.v === 2 ? 44 : 8) : f.kind === 'bossdesk' ? 26 : f.kind === 'clonepod' || f.kind === 'podshell' ? 30 : f.kind === 'labconsole' ? 18 : f.kind === 'flattv' ? 52 : f.kind === 'potpalm' ? 26 : f.kind === 'lounger' ? 8 : f.kind === 'hut' || f.kind === 'hut2' ? 44 : f.kind === 'hcross' ? 30 : f.kind === 'lampstand' ? 12 : f.kind === 'kbed' ? 34 : f.kind === 'drawers' ? 16 : f.kind === 'flattv' ? 14 : f.kind === 'homesofa' ? 14 : f.kind === 'vbed' ? 24 : f.kind === 'plamp' ? 30 : f.kind === 'salonchair' && f.v === 9 ? 30 : f.kind === 'ivstand' || f.kind === 'hooddryer' ? 16 : f.kind === 'gkbrazier' ? 40 : f.kind === 'gkdesk' ? 20 : f.kind === 'xchdesk' ? 30 : f.kind === 'altar' ? 64 : f.kind === 'skyelev' ? 24 : f.kind === 'pwall' ? 12 : f.kind === 'rhscreens' ? 10 : f.kind === 'cellbars' || f.kind === 'glasswall' ? 6 : f.kind === 'hsign' ? 40 : f.kind === 'sinks' ? 40 : f.kind === 'rgate' ? 46 : f.kind === 'cpillar' ? 30 : f.kind === 'checkin' ? 40 : f.kind === 'ethurn' ? 14 : f.kind === 'gasrange' ? 36 : f.kind === 'cscreen' ? 12 : f.kind === 'cposters' ? 6 : f.kind === 'popcorn' ? 18 : f.kind === 'cseats' ? 4 : f.kind === 'ethshelf' ? 10 : f.kind === 'taxisign' ? 14 : f.kind === 'yakstatue' ? 30 : f.kind === 'hanokgate' || f.kind === 'junkmodel' ? 30 : f.kind === 'orchid' ? 16 : f.kind === 'immig' ? 32 : f.kind === 'salonchair' || f.kind === 'candle' || f.kind === 'fan' || f.kind === 'lamp' || f.kind === 'cooler' ? 18 : 14);
  const minX = (i - j1) * (TW / 2) - 4, maxX = (i1 - j) * (TW / 2) + 4;
  const minY = (i + j) * (TH / 2) - h - extra, maxY = (i1 + j1) * (TH / 2) + 4;
  const { c, g, P, poly, texts } = painter(minX, minY, maxX - minX, maxY - minY);
  const box = (x0: number, y0: number, x2: number, y2: number, z0: number, z1: number, top: string, left: string, right: string) => {
    poly([P(x2, y0, z0), P(x2, y2, z0), P(x2, y2, z1), P(x2, y0, z1)], right);
    poly([P(x0, y2, z0), P(x2, y2, z0), P(x2, y2, z1), P(x0, y2, z1)], left);
    poly([P(x0, y0, z1), P(x2, y0, z1), P(x2, y2, z1), P(x0, y2, z1)], top);
    // 43차: 손으로 찍은 도트처럼 모서리를 또렷하게 — 앞 윗모서리 두 줄은 밝게, 앞 세로 모서리는 어둡게 (아주 얇은 것은 건너뛴다)
    if (z1 - z0 >= 3 && Math.min(x2 - x0, y2 - y0) >= 0.12) {
      const ln = (a: [number, number], b2: [number, number], col: string) => { g.strokeStyle = col; g.lineWidth = 1; g.beginPath(); g.moveTo(Math.round(a[0]) + 0.5, Math.round(a[1]) + 0.5); g.lineTo(Math.round(b2[0]) + 0.5, Math.round(b2[1]) + 0.5); g.stroke(); };
      ln(P(x0, y2, z1), P(x2, y2, z1), mixHex(top, '#ffffff', 0.35));
      ln(P(x2, y0, z1), P(x2, y2, z1), mixHex(top, '#ffffff', 0.25));
      ln(P(x2, y2, z0), P(x2, y2, z1), mixHex(right, '#000000', 0.35));
    }
  };
  const tri = (base: string) => [mixHex(base, '#ffffff', 0.18), base, mixHex(base, '#000000', 0.25)] as const;
  const B3 = (x0: number, y0: number, x2: number, y2: number, z0: number, z1: number, col: string) => { const [a, b, cc] = tri(col); box(x0, y0, x2, y2, z0, z1, a, b, cc); };
  const faceL = (x0: number, x2: number, z0: number, z1: number, col: string) => poly([P(x0, j1, z0), P(x2, j1, z0), P(x2, j1, z1), P(x0, j1, z1)], col);
  const faceR = (y0: number, y2: number, z0: number, z1: number, col: string) => poly([P(i1, y0, z0), P(i1, y2, z0), P(i1, y2, z1), P(i1, y0, z1)], col);
  const prod = ['#c9302a', '#2a6aa8', '#e8c02a', '#3a9a5a', '#e87a2a', '#8a4ac9', '#f2f2ea'];
  const pick = (n: number) => prod[(n * 7 + (f.v ?? 0) * 3) % prod.length];
  // 그림자
  if (f.kind !== 'hsign' && f.kind !== 'strail' && f.kind !== 'strailb' && !isHole(f)) poly([P(i, j1, 0), P(i1, j1, 0), P(i1 + 0.12, j1 + 0.12, 0), P(i + 0.12, j1 + 0.12, 0)], '#000000', 0.18);
  switch (f.kind) {
    case 'cscreen': {
      // 89차 은막: 검은 틀 속 흰 화면(지금 상영 중인 장면 — 노을빛 하늘 · 산 · 두 사람 그림자) · 양옆 붉은 벨벳 막 · 위 금빛 처마 · 바닥에 번지는 빛
      const y = j1 - 0.6, z0 = 22, z1 = h - 6, zz = (q: number) => z0 + (z1 - z0) * q;
      const x0 = i + 0.9, x2 = i1 - 0.9;
      poly([P(i, y, 0), P(i1, y, 0), P(i1, y, h), P(i, y, h)], '#120a0c');
      // 화면 (위 → 아래 하늘빛)
      const sky = ['#3a2a6a', '#6a3a8a', '#c85a6a', '#f29a5a', '#f6c87a'];
      for (let k = 0; k < sky.length; k++) poly([P(x0, y + 0.01, zz(1 - (k + 1) / sky.length)), P(x2, y + 0.01, zz(1 - (k + 1) / sky.length)), P(x2, y + 0.01, zz(1 - k / sky.length)), P(x0, y + 0.01, zz(1 - k / sky.length))], night ? mixHex(sky[k], '#ffffff', 0.08) : sky[k]);
      const [sx, sy] = P((x0 + x2) / 2 + 1.2, y + 0.02, zz(0.42)); g.fillStyle = '#ffe8b0'; g.beginPath(); g.arc(sx, sy, 6, 0, Math.PI * 2); g.fill(); // 지는 해
      poly([P(x0, y + 0.02, zz(0)), P(x0 + (x2 - x0) * 0.3, y + 0.02, zz(0.34)), P(x0 + (x2 - x0) * 0.55, y + 0.02, zz(0.18)), P(x0 + (x2 - x0) * 0.8, y + 0.02, zz(0.4)), P(x2, y + 0.02, zz(0.12)), P(x2, y + 0.02, zz(0))], '#2a1a2e'); // 산
      for (const [q, ht] of [[0.44, 0.3], [0.5, 0.27]] as const) poly([P(x0 + (x2 - x0) * q, y + 0.03, zz(0)), P(x0 + (x2 - x0) * (q + 0.025), y + 0.03, zz(0)), P(x0 + (x2 - x0) * (q + 0.025), y + 0.03, zz(ht)), P(x0 + (x2 - x0) * q, y + 0.03, zz(ht))], '#120a10'); // 두 사람
      // 틀 · 처마
      poly([P(x0 - 0.1, y + 0.015, z0 - 3), P(x2 + 0.1, y + 0.015, z0 - 3), P(x2 + 0.1, y + 0.015, z0), P(x0 - 0.1, y + 0.015, z0)], '#050304');
      box(i - 0.05, j + 0.1, i1 + 0.05, y + 0.25, h - 6, h, '#d8b048', '#b8902e', '#8a6a1e');
      // 막 (왼쪽 · 오른쪽, 주름)
      for (const [a0, a1] of [[i, x0 + 0.15], [x2 - 0.15, i1]] as const) {
        for (let x = a0; x < a1 - 0.01; x += 0.2) poly([P(x, y + 0.05, 0), P(Math.min(a1, x + 0.2), y + 0.05, 0), P(Math.min(a1, x + 0.2), y + 0.05, h - 6), P(x, y + 0.05, h - 6)], ((x - a0) / 0.2) % 2 < 1 ? '#8a1424' : '#6a0e1a');
        poly([P(a0, y + 0.06, h - 12), P(a1, y + 0.06, h - 12), P(a1, y + 0.06, h - 9), P(a0, y + 0.06, h - 9)], '#d8b048'); // 금 술 띠
      }
      // 바닥으로 번지는 화면 빛
      poly([P(x0, j1 + 0.05, 0), P(x2, j1 + 0.05, 0), P(x2 - 0.6, j1 + 2.4, 0), P(x0 + 0.6, j1 + 2.4, 0)], '#f6b878', night ? 0.12 : 0.09);
      break;
    }
    case 'cseats': {
      // 89차 극장 좌석 한 줄: 붉은 벨벳 등받이 · 방석 · 검은 팔걸이 (자리마다)
      const n = Math.max(1, Math.round(w)), sw = w / n;
      B3(i + 0.02, j + 0.55, i1 - 0.02, j1 - 0.05, 0, 3, '#1a1012'); // 받침
      for (let k = 0; k < n; k++) {
        const a = i + k * sw + 0.06, b2 = a + sw - 0.12;
        // 247차: 등받이가 은막 쪽에 있어 좌석이 거꾸로 보였다 — 등받이는 뒤(아래쪽 · 보는 이 쪽), 방석은 은막 쪽으로
        box(a, j + 0.1, b2, j1 - 0.45, 3, 7, '#b8243a', '#8a1424', '#6a0e1a'); // 방석
        box(a, j1 - 0.42, b2, j1 - 0.12, 3, h, '#a81e34', '#7a1222', '#5a0c18'); // 등받이
        poly([P(a + 0.08, j1 - 0.12, h - 3), P(b2 - 0.08, j1 - 0.12, h - 3), P(b2 - 0.08, j1 - 0.12, h - 2), P(a + 0.08, j1 - 0.12, h - 2)], '#d8b048', 0.6); // 금 테 (뒤에서 보이는 쪽)
        if (k < n - 1) { B3(b2 + 0.01, j + 0.1, b2 + 0.11, j1 - 0.35, 3, 9, '#1e1416'); const [cx, cy] = P(b2 + 0.06, j + 0.3, 9.2); g.fillStyle = '#0a0607'; g.beginPath(); g.ellipse(cx, cy, 2.2, 1.1, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = 'rgba(216,176,72,0.55)'; g.lineWidth = 0.6; g.stroke(); } // 팔걸이 · 250차 컵홀더
      }
      { // 250차: 통로 쪽 끝에 줄 글자판 (A ~ D, 금빛 작은 판 · 발치 불)
        const row = (f.v ?? 0) % 4, ax = (f.v ?? 0) >= 4 ? i + 0.02 : i1 - 0.02, [lx, ly] = P(ax, j + 0.55, 6);
        g.fillStyle = '#1a1012'; g.fillRect(Math.round(lx) - 4, Math.round(ly) - 4, 8, 7);
        g.fillStyle = '#d8b048'; g.font = 'bold 6px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ABCD'[row], Math.round(lx), Math.round(ly) - 0.5);
        const [fx, fy] = P(ax, j1 - 0.1, 0.6); g.fillStyle = 'rgba(255,200,110,0.35)'; g.beginPath(); g.ellipse(fx, fy, 4, 1.8, 0, 0, Math.PI * 2); g.fill();
      }
      break;
    }
    case 'cstage': {
      // 250차 무대 턱: 은막 아래 검은 단 · 앞 모서리 금빛 줄 · 발치 등 여럿 (화면 빛을 받아 위가 살짝 붉다)
      B3(i, j, i1, j1 - 0.2, 0, h, '#1a1012');
      poly([P(i, j, h), P(i1, j, h), P(i1, j1 - 0.2, h), P(i, j1 - 0.2, h)], '#2a1418');
      poly([P(i, j1 - 0.2, h - 1), P(i1, j1 - 0.2, h - 1), P(i1, j1 - 0.2, h), P(i, j1 - 0.2, h)], '#d8b048');
      for (let x = i + 0.6; x < i1 - 0.3; x += 1.1) { const [lx, ly] = P(x, j1 - 0.19, 2); g.fillStyle = 'rgba(255,196,110,0.32)'; g.beginPath(); g.ellipse(lx, ly + 3, 6, 2.6, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#ffd88a'; g.fillRect(Math.round(lx) - 1, Math.round(ly) - 1, 2, 2); }
      break;
    }
    case 'cspeaker': {
      // 250차 스피커 탑: 검은 함 · 위아래 큰 울림판 둘 · 가운데 작은 고음판 · 금빛 테 (은막 양옆)
      box(i + 0.12, j + 0.2, i1 - 0.12, j1 - 0.25, 0, h, '#1a1416', '#121012', '#0c0a0b');
      const fx = f.v ? i + 0.12 : i1 - 0.12, side = (y0: number, y2: number, z0: number, z1: number, col: string, a = 1) => poly([P(fx, y0, z0), P(fx, y2, z0), P(fx, y2, z1), P(fx, y0, z1)], col, a);
      const face = f.v ? 'L' : 'R';
      const cone = (zc: number, r: number) => {
        const yc = (j + j1) / 2 - 0.02, [cx, cy] = face === 'R' ? P(fx + 0.01, yc, zc) : P(fx - 0.01, yc, zc);
        g.fillStyle = '#26201f'; g.beginPath(); g.ellipse(cx, cy, r * 0.62, r, -0.45, 0, Math.PI * 2); g.fill();
        g.strokeStyle = 'rgba(216,176,72,0.6)'; g.lineWidth = 1; g.stroke();
        g.fillStyle = '#0a0808'; g.beginPath(); g.ellipse(cx, cy, r * 0.24, r * 0.38, -0.45, 0, Math.PI * 2); g.fill();
      };
      side(j + 0.2, j1 - 0.25, h - 2, h, '#d8b048', 0.7);
      cone(h * 0.78, 9); cone(h * 0.5, 5); cone(h * 0.24, 9);
      box(i + 0.06, j + 0.14, i1 - 0.06, j1 - 0.19, h, h + 2, '#2a2022', '#201819', '#181213');
      break;
    }
    case 'cqueue': {
      // 250차 매표 앞 벨벳 줄: 금빛 기둥 셋 · 처진 붉은 줄 (낮다 — 지나다닐 수 있다)
      const post = (x: number) => { const [px, py] = P(x, j + 0.5, 0), [qx, qy] = P(x, j + 0.5, 15); g.strokeStyle = '#b8902e'; g.lineWidth = 2; g.beginPath(); g.moveTo(px, py); g.lineTo(qx, qy); g.stroke(); g.fillStyle = '#e8c860'; g.beginPath(); g.arc(qx, qy - 1, 2.2, 0, Math.PI * 2); g.fill(); g.fillStyle = '#8a6a1e'; g.beginPath(); g.ellipse(px, py, 4, 2, 0, 0, Math.PI * 2); g.fill(); return [qx, qy] as const; };
      const xs = [i + 0.15, (i + i1) / 2, i1 - 0.15], tops = xs.map(post);
      g.strokeStyle = '#a8142a'; g.lineWidth = 2.2;
      for (let k = 0; k < 2; k++) { const [ax, ay] = tops[k], [bx, by] = tops[k + 1]; g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo((ax + bx) / 2, (ay + by) / 2 + 7, bx, by); g.stroke(); }
      break;
    }
    case 'cdim': {
      // 251차 상영관 바닥의 어둠 (좌석 아래 · 로비와 갈린다)
      poly([P(i, j, 0.3), P(i1, j, 0.3), P(i1, j1, 0.3), P(i, j1, 0.3)], '#06030a', night ? 0.55 : 0.45);
      poly([P(i, j1 - 0.04, 0.35), P(i1, j1 - 0.04, 0.35), P(i1, j1, 0.35), P(i, j1, 0.35)], '#2a1418', 0.8);
      break;
    }
    case 'cwall': {
      // 251차 상영관 칸막이 · 복도 벽: 짙은 벨벳 판 · 위 놋쇠 띠 · 아래 굽 · 벽등 (v 2: 복도 쪽 끝 위에 '상영관' 등 · v 1: 복도 옆벽)
      box(i + 0.02, j + 0.2, i1 - 0.02, j1 - 0.2, 0, h, '#2a1418', '#3a1a22', '#24101a');
      box(i, j + 0.16, i1, j1 - 0.16, 0, 5, '#1a0c10', '#24121a', '#160a0e');
      if (w < d) box(i + 0.34, j + 0.02, i1 - 0.34, j1 - 0.02, h - 2, h + 1, '#c9a23e', '#a88228', '#7a5e18'); // 위 놋쇠 띠 (가늘게 · 벽 결을 따라)
      else box(i + 0.02, j + 0.34, i1 - 0.02, j1 - 0.34, h - 2, h + 1, '#c9a23e', '#a88228', '#7a5e18');
      if (f.v !== 1) for (let x = i + 1.2; x < i1 - 0.5; x += 2.2) { const [sx, sy] = P(x, j1 - 0.2, h - 14); const gr = g.createRadialGradient(sx, sy - 3, 1, sx, sy - 3, 16); gr.addColorStop(0, 'rgba(255,214,140,0.5)'); gr.addColorStop(1, 'rgba(255,214,140,0)'); g.fillStyle = gr; g.fillRect(sx - 16, sy - 19, 32, 32); g.fillStyle = '#c9a23e'; g.fillRect(Math.round(sx) - 2, Math.round(sy), 4, 2); g.fillStyle = '#fff0c8'; g.fillRect(Math.round(sx) - 1, Math.round(sy) - 5, 2, 5); }
      if (f.v === 2) { // 복도 입구 위 '상영관' 등 (오른쪽 칸막이의 왼쪽 끝)
        const [lx, ly] = P(i + 0.1, j1 - 0.3, h + 26);
        g.strokeStyle = '#6a5428'; g.lineWidth = 1; g.beginPath(); g.moveTo(Math.round(lx) - 10 + 0.5, Math.round(ly) - 6); g.lineTo(Math.round(lx) - 10 + 0.5, Math.round(ly) - 16); g.moveTo(Math.round(lx) + 10 + 0.5, Math.round(ly) - 6); g.lineTo(Math.round(lx) + 10 + 0.5, Math.round(ly) - 16); g.stroke(); // 매단 줄
        g.fillStyle = '#140a0c'; g.fillRect(Math.round(lx) - 16, Math.round(ly) - 6, 32, 11);
        g.strokeStyle = '#c9a23e'; g.lineWidth = 1; g.strokeRect(Math.round(lx) - 16 + 0.5, Math.round(ly) - 6 + 0.5, 31, 10);
        g.fillStyle = '#ffd88a'; g.font = 'bold 7px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SCREEN 1', Math.round(lx), Math.round(ly) - 0.5);
        const gl = g.createRadialGradient(lx, ly, 2, lx, ly, 26); gl.addColorStop(0, 'rgba(255,200,110,0.28)'); gl.addColorStop(1, 'rgba(255,200,110,0)'); g.fillStyle = gl; g.fillRect(lx - 26, ly - 26, 52, 52);
      }
      break;
    }
    case 'cbeam': {
      // 250차 영사 빛: 보는 이 쪽 위(영사실 창)에서 은막으로 퍼지는 빛 — 은막 쪽이 넓고 밝다 · 떠다니는 먼지
      const [ox, oy] = P((i + i1) / 2, j1 + 0.4, 118), [ax, ay] = P(i + 0.9, 1.5, 98), [bx, by] = P(i1 - 0.9, 1.5, 98), [cx2, cy2] = P(i1 - 0.9, 1.5, 30), [dx, dy] = P(i + 0.9, 1.5, 30);
      const gr = g.createLinearGradient(ox, oy, (ax + bx) / 2, (ay + cy2) / 2); gr.addColorStop(0, 'rgba(255,246,220,0.0)'); gr.addColorStop(0.35, 'rgba(255,240,210,0.018)'); gr.addColorStop(1, night ? 'rgba(255,236,200,0.075)' : 'rgba(255,236,200,0.045)');
      g.fillStyle = gr; g.beginPath(); g.moveTo(ox, oy); g.lineTo(ax, ay); g.lineTo(bx, by); g.lineTo(cx2, cy2); g.lineTo(dx, dy); g.closePath(); g.fill();
      g.strokeStyle = night ? 'rgba(255,240,210,0.07)' : 'rgba(255,240,210,0.045)'; g.lineWidth = 1; // 빛살 몇 가닥
      for (const q of [0.18, 0.42, 0.66, 0.86]) { g.beginPath(); g.moveTo(ox, oy); g.lineTo(ax + (bx - ax) * q, ay + (by - ay) * q + (cy2 - ay) * 0.45); g.stroke(); }
      let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      for (let k = 0; k < 46; k++) { const t2 = 0.25 + rnd() * 0.75, ux = ox + ((ax + bx) / 2 - ox) * t2 + (rnd() - 0.5) * (bx - ax) * t2 * 0.9, uy = oy + ((ay + cy2) / 2 - oy) * t2 + (rnd() - 0.5) * (cy2 - ay) * t2 * 0.9; g.fillStyle = `rgba(255,244,214,${0.12 + rnd() * 0.25})`; g.fillRect(Math.round(ux), Math.round(uy), 1, 1); }
      break;
    }
    case 'aislelt': {
      // 89차 통로: 짙은 붉은 카펫 · 양옆 발치 등 (호박빛 점)
      poly([P(i + 0.15, j, 0.5), P(i1 - 0.15, j, 0.5), P(i1 - 0.15, j1, 0.5), P(i + 0.15, j1, 0.5)], '#4a1420');
      poly([P(i + 0.25, j, 0.6), P(i1 - 0.25, j, 0.6), P(i1 - 0.25, j1, 0.6), P(i + 0.25, j1, 0.6)], '#5a1a28');
      for (let y = j + 0.5; y < j1; y += 1) for (const x of [i + 0.2, i1 - 0.2]) {
        const [lx, ly] = P(x, y, 0.8);
        g.fillStyle = 'rgba(255,190,90,0.28)'; g.beginPath(); g.ellipse(lx, ly, 5, 2.5, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#ffd07a'; g.fillRect(Math.round(lx) - 1, Math.round(ly) - 1, 2, 2);
      }
      break;
    }
    case 'skyscreen': {
      // 90차 우주센터 관제 화면: 짙은 우주 · 푸른 행성(고리) · 궤도선 · 붉은 파편 무리 · 아래 글줄 — 뒤 벽 가득
      const y = j1 - 0.6, z0 = 18, z1 = h - 6, zz = (q: number) => z0 + (z1 - z0) * q, x0 = i + 0.4, x2 = i1 - 0.4, X = (q: number) => x0 + (x2 - x0) * q;
      poly([P(i, y, 0), P(i1, y, 0), P(i1, y, h), P(i, y, h)], '#dfe4ec');
      poly([P(x0 - 0.15, y + 0.005, z0 - 3), P(x2 + 0.15, y + 0.005, z0 - 3), P(x2 + 0.15, y + 0.005, z1 + 3), P(x0 - 0.15, y + 0.005, z1 + 3)], '#1a1e28');
      const bands = ['#050816', '#0a1030', '#101a44', '#0c1436'];
      for (let k = 0; k < bands.length; k++) poly([P(x0, y + 0.01, zz(1 - (k + 1) / bands.length)), P(x2, y + 0.01, zz(1 - (k + 1) / bands.length)), P(x2, y + 0.01, zz(1 - k / bands.length)), P(x0, y + 0.01, zz(1 - k / bands.length))], bands[k]);
      let seed = 9091; const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
      for (let k = 0; k < 46; k++) { const [sx, sy] = P(X(rnd()), y + 0.02, zz(0.1 + rnd() * 0.88)); g.fillStyle = rnd() < 0.2 ? '#bcd8ff' : '#ffffff'; g.globalAlpha = 0.5 + rnd() * 0.5; g.fillRect(Math.round(sx), Math.round(sy), 1, 1); }
      g.globalAlpha = 1;
      // 궤도선 · 행성
      const [cx, cy] = P(X(0.34), y + 0.02, zz(0.52));
      g.strokeStyle = 'rgba(120,200,255,0.55)'; g.lineWidth = 1;
      for (const r of [22, 34, 48]) { g.beginPath(); g.ellipse(cx, cy, r, r * 0.42, -0.42, 0, Math.PI * 2); g.stroke(); }
      const pg = g.createRadialGradient(cx - 4, cy - 4, 1, cx, cy, 12); pg.addColorStop(0, '#9ad8ff'); pg.addColorStop(0.6, '#2a7ac8'); pg.addColorStop(1, '#123a6a');
      g.fillStyle = pg; g.beginPath(); g.arc(cx, cy, 12, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#e8d8a8'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(cx, cy, 19, 5, -0.42, 0.15, Math.PI - 0.15); g.stroke();
      // 탐사선 · 파편 무리 (붉은 점) · 표적 고리
      const [px, py] = P(X(0.6), y + 0.02, zz(0.7)); g.fillStyle = '#f2d27a'; g.fillRect(Math.round(px) - 1, Math.round(py) - 1, 3, 3);
      for (let k = 0; k < 14; k++) { const [dx, dy] = P(X(0.72 + rnd() * 0.16), y + 0.02, zz(0.3 + rnd() * 0.3)); g.fillStyle = '#ff5a4a'; g.fillRect(Math.round(dx), Math.round(dy), 2, 2); }
      { const [tx, ty] = P(X(0.8), y + 0.02, zz(0.45)); g.strokeStyle = '#ff8a6a'; g.lineWidth = 1; g.beginPath(); g.arc(tx, ty, 9, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.moveTo(tx - 13, ty); g.lineTo(tx - 6, ty); g.moveTo(tx + 6, ty); g.lineTo(tx + 13, ty); g.stroke(); }
      // 아래 글줄 (자료)
      for (let k = 0; k < 3; k++) poly([P(X(0.04), y + 0.02, zz(0.06 + k * 0.05)), P(X(0.04 + 0.12 + k * 0.05), y + 0.02, zz(0.06 + k * 0.05)), P(X(0.04 + 0.12 + k * 0.05), y + 0.02, zz(0.06 + k * 0.05) + 1.5), P(X(0.04), y + 0.02, zz(0.06 + k * 0.05) + 1.5)], '#7ad8ff', 0.7);
      box(i - 0.05, j + 0.1, i1 + 0.05, y + 0.2, h - 6, h, '#f2f4f8', '#d8dde6', '#b8c0cc');
      poly([P(x0, j1 + 0.05, 0), P(x2, j1 + 0.05, 0), P(x2 - 0.5, j1 + 2, 0), P(x0 + 0.5, j1 + 2, 0)], '#7ab8ff', night ? 0.12 : 0.06);
      break;
    }
    case 'console': {
      // 90차 관제 책상: 흰 책상 · 비스듬한 화면 셋(파랑 · 초록 선) · 자판 · 작은 불빛
      B3(i + 0.05, j + 0.1, i1 - 0.05, j1 - 0.05, 0, 12, '#e8ecf2');
      poly([P(i + 0.1, j1 - 0.05, 3), P(i1 - 0.1, j1 - 0.05, 3), P(i1 - 0.1, j1 - 0.05, 10), P(i + 0.1, j1 - 0.05, 10)], '#c8d0dc');
      const n = Math.max(2, Math.round(w * 0.6)), sw = (w - 0.4) / n;
      for (let k = 0; k < n; k++) {
        const a = i + 0.2 + k * sw, b2 = a + sw - 0.12;
        box(a, j + 0.15, b2, j + 0.35, 12, h, '#2a3040', '#1a1e28', '#12151c');
        const scr = ['#0e2a4a', '#0e3a2a', '#2a1a3a'][(k + (f.v ?? 0)) % 3];
        poly([P(a + 0.05, j + 0.36, 13.5), P(b2 - 0.05, j + 0.36, 13.5), P(b2 - 0.05, j + 0.36, h - 1.5), P(a + 0.05, j + 0.36, h - 1.5)], night ? mixHex(scr, '#ffffff', 0.1) : scr);
        for (let q = 0; q < 3; q++) poly([P(a + 0.1, j + 0.37, 15 + q * 1.6), P(a + 0.1 + (b2 - a - 0.2) * (0.4 + ((k + q) % 3) * 0.2), j + 0.37, 15 + q * 1.6), P(a + 0.1 + (b2 - a - 0.2) * (0.4 + ((k + q) % 3) * 0.2), j + 0.37, 15.8 + q * 1.6), P(a + 0.1, j + 0.37, 15.8 + q * 1.6)], q === 1 ? '#7ae8a8' : '#7ac8ff', 0.85);
        box(a + 0.05, j + 0.5, b2 - 0.05, j + 0.75, 12, 12.8, '#3a404c', '#2a2f38', '#20242c'); // 자판
      }
      { const [lx, ly] = P(i1 - 0.2, j1 - 0.1, 11); g.fillStyle = '#5ae87a'; g.fillRect(Math.round(lx), Math.round(ly), 1, 1); }
      break;
    }
    case 'holoplanet': {
      // 90차 가운데 행성 홀로그램: 흰 받침 · 푸른 빛기둥 · 떠 있는 반투명 행성 · 도는 고리
      B3(i + 0.4, j + 0.4, i1 - 0.4, j1 - 0.4, 0, 8, '#eef1f6');
      box(i + 0.55, j + 0.55, i1 - 0.55, j1 - 0.55, 8, 10, '#7ac8ff', '#5aa8e8', '#4a8ac8');
      const [cx, cy] = P((i + i1) / 2, (j + j1) / 2, 24);
      const beam = g.createLinearGradient(cx, cy + 14, cx, cy - 10); beam.addColorStop(0, 'rgba(122,200,255,0.4)'); beam.addColorStop(1, 'rgba(122,200,255,0)');
      g.fillStyle = beam; g.beginPath(); g.moveTo(cx - 8, cy + 14); g.lineTo(cx + 8, cy + 14); g.lineTo(cx + 12, cy - 10); g.lineTo(cx - 12, cy - 10); g.closePath(); g.fill();
      const pg = g.createRadialGradient(cx - 3, cy - 3, 1, cx, cy, 9); pg.addColorStop(0, 'rgba(200,240,255,0.9)'); pg.addColorStop(0.7, 'rgba(90,170,240,0.6)'); pg.addColorStop(1, 'rgba(60,120,200,0.25)');
      g.fillStyle = pg; g.beginPath(); g.arc(cx, cy, 9, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(242,210,122,0.85)'; g.lineWidth = 1; g.beginPath(); g.ellipse(cx, cy, 15, 4, -0.3, 0, Math.PI * 2); g.stroke();
      break;
    }
    case 'starchart': {
      // 90차 왼쪽 벽 별자리 지도 (+i 쪽을 본다): 금 테 · 짙은 남색 · 별 · 잇는 선
      const x = i + 0.14, y0 = j + 0.2, y2 = j1 - 0.2, z0 = 20, z1 = h - 2;
      poly([P(x, y0, z0), P(x, y2, z0), P(x, y2, z1), P(x, y0, z1)], '#c9a23e');
      poly([P(x + 0.01, y0 + 0.08, z0 + 2), P(x + 0.01, y2 - 0.08, z0 + 2), P(x + 0.01, y2 - 0.08, z1 - 2), P(x + 0.01, y0 + 0.08, z1 - 2)], '#0e1636');
      const st: [number, number][] = [[0.1, 0.8], [0.25, 0.62], [0.42, 0.7], [0.55, 0.45], [0.7, 0.55], [0.86, 0.3], [0.3, 0.25], [0.6, 0.15]];
      g.strokeStyle = 'rgba(180,210,255,0.5)'; g.lineWidth = 1; g.beginPath();
      st.slice(0, 6).forEach(([a, b2], k) => { const [sx, sy] = P(x + 0.02, y0 + (y2 - y0) * a, z0 + (z1 - z0) * b2); if (k) g.lineTo(sx, sy); else g.moveTo(sx, sy); }); g.stroke();
      for (const [a, b2] of st) { const [sx, sy] = P(x + 0.02, y0 + (y2 - y0) * a, z0 + (z1 - z0) * b2); g.fillStyle = '#ffffff'; g.fillRect(Math.round(sx) - 1, Math.round(sy), 3, 1); g.fillRect(Math.round(sx), Math.round(sy) - 1, 1, 3); }
      break;
    }
    case 'bookwall': {
      // 90차 서점 책장: 나무 틀 · 선반 칸마다 색 다른 책등(높이 · 두께가 조금씩) — 뒤 벽(v 0)은 +j로, 왼쪽 벽(v 1)은 +i로 본다
      const side = f.v === 1 || f.v === 3, law = f.v === 2 || f.v === 3; // 125차: 2 · 3 = 법률사무소 법전 (가죽 장정 · 금박 띠)
      const along0 = side ? j + 0.1 : i + 0.1, along1 = side ? j1 - 0.1 : i1 - 0.1;
      const plane = side ? i + 0.5 : j1 - 0.5;
      const Q3 = (a: number, z: number) => (side ? P(plane, a, z) : P(a, plane, z));
      const quad = (a0: number, a1: number, z0: number, z1: number, col: string, al?: number) => poly([Q3(a0, z0), Q3(a1, z0), Q3(a1, z1), Q3(a0, z1)], col, al);
      const fr: [string, string, string] = law ? ['#5a3422', '#432414', '#4e2c1a'] : ['#8a5a32', '#6a4024', '#7a4a2a']; // 법률사무소는 짙은 호두나무
      if (side) box(i + 0.05, j + 0.05, plane, j1 - 0.05, 0, h, ...fr); else box(i + 0.05, j + 0.05, i1 - 0.05, plane, 0, h, ...fr);
      const cols = law ? ['#5a1a1e', '#6e2226', '#1e2e4a', '#24384e', '#3e2a1c', '#4a3020', '#1e3a2a', '#6a5a3a'] : ['#a8323a', '#2a5a8a', '#3a7a4a', '#d8a83a', '#6a3a7a', '#e8e0cc', '#1e3a5a', '#c8602a', '#4a4a52'];
      let seed = (i * 37 + j * 91 + (f.v ?? 0)) | 0; const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
      for (let z = 4; z < h - 8; z += 13) {
        quad(along0, along1, z - 1, z, '#5a3a20');
        let a = along0 + 0.04;
        if (law) { // 법전 전집: 같은 높이 · 같은 빛깔 묶음으로 꽂히고, 책등마다 금박 띠 둘
          while (a < along1 - 0.06) { const col = cols[Math.floor(rnd() * cols.length)], n = 3 + Math.floor(rnd() * 5), th = 9.6 + rnd() * 1.2; for (let q = 0; q < n && a < along1 - 0.06; q++) { const a2 = Math.min(along1 - 0.04, a + 0.085); quad(a, a2, z, z + th, col); quad(a, a2, z + th * 0.2, z + th * 0.2 + 0.7, '#d8b048', 0.9); quad(a, a2, z + th * 0.78, z + th * 0.78 + 0.7, '#d8b048', 0.9); a = a2 + 0.008; } if (rnd() < 0.08) a += 0.12; }
        } else
        while (a < along1 - 0.06) { const tw = 0.07 + rnd() * 0.07, th = 8 + rnd() * 3.5; quad(a, Math.min(along1 - 0.04, a + tw), z, z + th, cols[Math.floor(rnd() * cols.length)]); if (rnd() < 0.25) quad(a, Math.min(along1 - 0.04, a + tw), z + th * 0.7, z + th * 0.7 + 0.8, '#f2d27a', 0.8); a += tw + 0.01; if (rnd() < 0.06) a += 0.15; }
      }
      break;
    }
    case 'booktable': {
      // 90차 평대: 나무 탁자 위 새 책 더미 · 세워 둔 추천 책 한 권
      B3(i + 0.1, j + 0.1, i1 - 0.1, j1 - 0.1, 0, 14, '#9a6a3a');
      const cov = ['#f2e8d0', '#2a5a8a', '#a8323a', '#3a7a4a', '#e8c04a', '#6a3a7a'];
      for (let k = 0; k < 6; k++) { const a = i + 0.2 + (k % 3) * 0.55, b2 = j + 0.25 + Math.floor(k / 3) * 0.75, n = 2 + ((k + (f.v ?? 0)) % 3); for (let q = 0; q < n; q++) box(a, b2, a + 0.42, b2 + 0.55, 14 + q * 2, 16 + q * 2, cov[(k + q) % cov.length], mixHex(cov[(k + q) % cov.length], '#000000', 0.2), '#f2f0e8'); }
      box(i1 - 0.55, j + 0.3, i1 - 0.35, j + 0.95, 14, 26, '#e8c04a', '#c8a02a', '#f2f0e8');
      break;
    }
    case 'skybanner': {
      // 228차 천궁대 뒤 벽: 상아 돌벽 · 금 띠 · 남청 깃발(금 날개 문장 · 아래 금술) 여러 장
      const y = j1 - 0.6;
      poly([P(i, y, 0), P(i1, y, 0), P(i1, y, h), P(i, y, h)], '#f2ede2');
      for (let z = 8; z < h; z += 9) poly([P(i, y + 0.004, z), P(i1, y + 0.004, z), P(i1, y + 0.004, z + 0.6), P(i, y + 0.004, z + 0.6)], '#ddd4c2', 0.7);
      poly([P(i, y + 0.006, h - 6), P(i1, y + 0.006, h - 6), P(i1, y + 0.006, h - 3), P(i, y + 0.006, h - 3)], '#c9a23e');
      for (let a = i + 1.2; a < i1 - 0.8; a += 2.6) {
        const z0 = 14, z1 = h - 10, aa = a + 0.9;
        poly([P(a, y + 0.01, z1), P(aa, y + 0.01, z1), P(aa, y + 0.01, z0 + 6), P((a + aa) / 2, y + 0.01, z0), P(a, y + 0.01, z0 + 6)], '#22407e');
        poly([P(a + 0.06, y + 0.012, z1 - 2), P(aa - 0.06, y + 0.012, z1 - 2), P(aa - 0.06, y + 0.012, z1 - 3), P(a + 0.06, y + 0.012, z1 - 3)], '#c9a23e');
        const [cx, cy] = P((a + aa) / 2, y + 0.015, (z0 + z1) / 2 + 4);
        g.fillStyle = '#e8c04a'; g.beginPath(); g.moveTo(cx, cy + 3); g.quadraticCurveTo(cx - 9, cy - 1, cx - 11, cy - 8); g.quadraticCurveTo(cx - 5, cy - 4, cx, cy - 1); g.quadraticCurveTo(cx + 5, cy - 4, cx + 11, cy - 8); g.quadraticCurveTo(cx + 9, cy - 1, cx, cy + 3); g.fill();
        g.fillStyle = '#fff2c0'; g.beginPath(); g.arc(cx, cy - 4, 2.2, 0, Math.PI * 2); g.fill();
        const [tx, ty] = P((a + aa) / 2, y + 0.015, z0 - 1); g.fillStyle = '#c9a23e'; g.fillRect(Math.round(tx) - 1, Math.round(ty), 2, 4);
      }
      break;
    }
    case 'atarget': {
      // 228차 과녁: 나무 다리 셋 · 짚 둥근 판 (흰 · 검정 · 파랑 · 빨강 · 금 고리) · 박힌 화살 몇 개
      const cx0 = i + 0.5, cy0 = j + 0.55;
      for (const [dx, dy] of [[-0.25, 0.2], [0.25, 0.2], [0, -0.15]] as const) { const [ax, ay] = P(cx0 + dx, cy0 + dy, 0), [bx, by] = P(cx0, cy0 - 0.05, 22); g.strokeStyle = '#7a5a36'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke(); }
      const [ox, oy] = P(cx0, cy0, h - 12);
      const R = [[15, '#efe6d0'], [12, '#2a2a2e'], [9, '#3a6ab8'], [6, '#c83a2e'], [3, '#f0c84a']] as const;
      g.fillStyle = '#c8b080'; g.beginPath(); g.ellipse(ox + 1.5, oy + 1.5, 16, 16, 0, 0, Math.PI * 2); g.fill();
      for (const [r, c] of R) { g.fillStyle = c; g.beginPath(); g.ellipse(ox, oy, r, r, 0, 0, Math.PI * 2); g.fill(); }
      let sd = (f.v ?? 0) * 7919 + 13; const rr = () => ((sd = (sd * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
      for (let k = 0; k < 3; k++) { const ax = ox + (rr() - 0.5) * 16, ay = oy + (rr() - 0.5) * 16; g.strokeStyle = '#8a6a3e'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax + 6, ay + 4); g.stroke(); g.fillStyle = '#f4f2ee'; g.fillRect(Math.round(ax + 5), Math.round(ay + 3), 3, 2); }
      break;
    }
    case 'bowrack': {
      // 228차 활 걸이 (왼쪽 벽 · +i 쪽을 본다): 나무 틀 · 걸린 긴 활 여럿 (금 끝) · 화살 묶음
      B3(i + 0.1, j + 0.05, i + 0.4, j1 - 0.05, 0, h, '#a8865a');
      const n = Math.max(3, Math.round(d * 1.2));
      for (let k = 0; k < n; k++) {
        const y0 = j + 0.3 + (k / n) * (d - 0.5);
        const [ax, ay] = P(i + 0.42, y0, h - 6), [bx, by] = P(i + 0.42, y0, 8), [mx, my] = P(i + 0.62, y0, (h - 6 + 8) / 2);
        g.strokeStyle = k % 2 ? '#e8dcc0' : '#c8a26a'; g.lineWidth = 2; g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo(mx + 6, my, bx, by); g.stroke();
        g.strokeStyle = 'rgba(240,240,240,0.8)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke();
        g.fillStyle = '#e8c04a'; g.fillRect(Math.round(ax) - 1, Math.round(ay) - 1, 2, 2); g.fillRect(Math.round(bx) - 1, Math.round(by) - 1, 2, 2);
      }
      break;
    }
    case 'arrowbin': {
      // 228차 화살 통: 나무 통 · 꽂힌 흰 깃 화살 다발
      box(i + 0.15, j + 0.2, i1 - 0.15, j1 - 0.2, 0, h - 6, '#b8905e', '#9a7446', '#84623a');
      let sd = (f.v ?? 0) * 31 + 7; const rr = () => ((sd = (sd * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
      for (let k = 0; k < 16; k++) { const [x0, y0] = P(i + 0.3 + rr() * (w - 0.6), j + 0.35 + rr() * (d - 0.7), h - 6), lx = (rr() - 0.5) * 4; g.strokeStyle = '#8a6a3e'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + lx, y0 - 9); g.stroke(); g.fillStyle = k % 3 ? '#f6f4ee' : '#dfe8f6'; g.fillRect(Math.round(x0 + lx) - 1, Math.round(y0 - 12), 3, 4); }
      break;
    }
    case 'bathmural': {
      // 90차 목욕탕 뒤 벽 벽화: 흰 타일 위에 하늘 · 구름산 · 금빛 해 (옛 목욕탕 벽화를 천국식으로)
      const y = j1 - 0.6, z0 = 14, z1 = h - 4, zz = (q: number) => z0 + (z1 - z0) * q, X = (q: number) => i + 0.3 + (i1 - i - 0.6) * q;
      poly([P(i, y, 0), P(i1, y, 0), P(i1, y, h), P(i, y, h)], '#f2f2ee');
      for (let z = 4; z < h; z += 5) poly([P(i, y + 0.004, z), P(i1, y + 0.004, z), P(i1, y + 0.004, z + 0.5), P(i, y + 0.004, z + 0.5)], '#d8dcdc', 0.8);
      const sky = ['#bfe4f6', '#9ad0f0', '#7ab8e8'];
      for (let k = 0; k < sky.length; k++) poly([P(X(0), y + 0.01, zz(1 - (k + 1) / 3)), P(X(1), y + 0.01, zz(1 - (k + 1) / 3)), P(X(1), y + 0.01, zz(1 - k / 3)), P(X(0), y + 0.01, zz(1 - k / 3))], sky[2 - k]);
      poly([P(X(0.18), y + 0.02, zz(0)), P(X(0.5), y + 0.02, zz(0.78)), P(X(0.82), y + 0.02, zz(0))], '#f8fbff');
      poly([P(X(0.4), y + 0.025, zz(0.56)), P(X(0.5), y + 0.025, zz(0.78)), P(X(0.6), y + 0.025, zz(0.56)), P(X(0.55), y + 0.025, zz(0.6)), P(X(0.5), y + 0.025, zz(0.54)), P(X(0.45), y + 0.025, zz(0.6))], '#e8eef6');
      for (const [q, r] of [[0.08, 0.2], [0.92, 0.25], [0.3, 0.12], [0.7, 0.1]] as const) { const [cx, cy] = P(X(q), y + 0.03, zz(r)); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(cx, cy, 14, 5, 0, 0, Math.PI * 2); g.fill(); }
      { const [sx, sy] = P(X(0.84), y + 0.03, zz(0.82)); g.fillStyle = '#f6d27a'; g.beginPath(); g.arc(sx, sy, 6, 0, Math.PI * 2); g.fill(); }
      break;
    }
    case 'hotpool': {
      // 90차 큰 온탕: 나무 테두리 · 맑은 물(빛 무늬) · 몸 담근 영혼들(머리 · 어깨, 머리에 얹은 수건) · 오르는 김
      box(i, j, i1, j1, 0, h, '#c9a87a', '#a8865a', '#8a6a44');
      poly([P(i + 0.3, j + 0.3, h - 0.5), P(i1 - 0.3, j + 0.3, h - 0.5), P(i1 - 0.3, j1 - 0.3, h - 0.5), P(i + 0.3, j1 - 0.3, h - 0.5)], night ? '#5ab0c8' : '#7ad0e0');
      let seed = 4242; const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
      for (let k = 0; k < 18; k++) { const [wx, wy] = P(i + 0.6 + rnd() * (w - 1.2), j + 0.6 + rnd() * (d - 1.2), h - 0.4); g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 1; g.beginPath(); g.ellipse(wx, wy, 4 + rnd() * 3, 1.3, 0, 0, Math.PI * 2); g.stroke(); }
      const skins = ['#f2d2b0', '#e0b088', '#c88a60', '#8a5a3a', '#f6dcc4'], hairs = ['#2a1c14', '#5a3a20', '#1a1a1a', '#a8a8a8', '#8a5a2a'];
      const spots: [number, number][] = [[0.12, 0.25], [0.3, 0.58], [0.47, 0.28], [0.6, 0.72], [0.76, 0.34], [0.9, 0.66], [0.2, 0.84], [0.44, 0.88], [0.35, 0.16], [0.68, 0.12], [0.84, 0.86], [0.56, 0.48]]; // 90차: 머리가 점처럼 작던 것 — 사람 크기에 맞게 키우고 수를 늘린다
      spots.forEach(([a, b2], k) => {
        const [hx, hy] = P(i + 0.4 + (w - 0.8) * a, j + 0.4 + (d - 0.8) * b2, h - 0.4);
        const sk = skins[k % skins.length];
        g.fillStyle = 'rgba(40,110,140,0.22)'; g.beginPath(); g.ellipse(hx, hy + 2.5, 12, 3.4, 0, 0, Math.PI * 2); g.fill(); // 물속 몸 그림자
        g.fillStyle = sk; g.beginPath(); g.ellipse(hx, hy + 0.5, 9, 3.6, 0, Math.PI, Math.PI * 2); g.fill(); // 어깨 (물 위로 조금)
        g.fillStyle = 'rgba(160,226,238,0.7)'; g.beginPath(); g.ellipse(hx, hy + 1.2, 11, 2.2, 0, 0, Math.PI * 2); g.fill(); // 물 고리
        g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 1; g.beginPath(); g.ellipse(hx, hy + 1.2, 11, 2.2, 0, 0, Math.PI); g.stroke();
        g.fillStyle = sk; g.beginPath(); g.arc(hx, hy - 5, 5, 0, Math.PI * 2); g.fill(); // 머리
        g.fillStyle = 'rgba(0,0,0,0.12)'; g.beginPath(); g.arc(hx + 1.6, hy - 4.4, 4.2, -0.4, Math.PI * 0.6); g.fill(); // 얼굴 그늘
        g.fillStyle = hairs[k % hairs.length]; g.beginPath(); g.arc(hx, hy - 6.6, 5.1, Math.PI * 1.02, Math.PI * 1.98); g.fill();
        g.fillStyle = '#e88a7a'; g.globalAlpha = 0.45; g.fillRect(Math.round(hx) - 3, Math.round(hy) - 4, 2, 1); g.fillRect(Math.round(hx) + 1, Math.round(hy) - 4, 2, 1); g.globalAlpha = 1; // 발그레한 볼
        if (k % 3 === 0) { g.fillStyle = '#ffffff'; g.fillRect(Math.round(hx) - 4, Math.round(hy) - 13, 8, 3); g.fillStyle = '#e4e4e4'; g.fillRect(Math.round(hx) - 4, Math.round(hy) - 11, 8, 1); } // 머리 위 수건
      });
      for (let k = 0; k < 7; k++) { const [sx, sy] = P(i + 0.8 + rnd() * (w - 1.6), j + 0.8 + rnd() * (d - 1.6), h + 8 + rnd() * 10); const sg = g.createRadialGradient(sx, sy, 0, sx, sy, 12); sg.addColorStop(0, 'rgba(255,255,255,0.35)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sg; g.fillRect(sx - 12, sy - 12, 24, 24); }
      break;
    }
    case 'washrow': {
      // 90차 씻는 자리 (왼쪽 벽, +i 쪽을 본다): 칸마다 거울 · 수도꼭지 · 낮은 나무 의자 · 노란 바가지
      const x = i + 0.12, n = Math.max(2, Math.round(d)), sd = (d - 0.2) / n;
      for (let k = 0; k < n; k++) {
        const y0 = j + 0.1 + k * sd, y2 = y0 + sd - 0.15;
        poly([P(x, y0 + 0.1, 24), P(x, y2 - 0.1, 24), P(x, y2 - 0.1, h - 4), P(x, y0 + 0.1, h - 4)], '#c8d8e0');
        poly([P(x + 0.01, y0 + 0.15, 25), P(x + 0.01, (y0 + y2) / 2, 25), P(x + 0.01, y0 + 0.3, h - 6), P(x + 0.01, y0 + 0.15, h - 6)], '#ffffff', 0.35);
        box(x, (y0 + y2) / 2 - 0.08, x + 0.22, (y0 + y2) / 2 + 0.08, 16, 18, '#e8e8e8', '#c8c8c8', '#a8a8a8'); // 꼭지
        B3(i + 0.6, y0 + 0.25, i + 0.95, y2 - 0.25, 0, 5, '#c89a62'); // 낮은 의자
        box(i + 0.25, y0 + 0.3, i + 0.5, y0 + 0.55, 0, 3, '#f2d24a', '#e0b82a', '#c89a1a'); // 바가지
      }
      break;
    }
    case 'lockers': {
      // 90차 옷장 (나무 문 칸칸 · 금 번호표)
      B3(i + 0.1, j + 0.05, i1 - 0.1, j1 - 0.05, 0, h, '#b8875a');
      const rows = 4, cols = Math.max(2, Math.round(d * 1.4)), cd = (d - 0.2) / cols, zh = (h - 4) / rows;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const y0 = j + 0.12 + c * cd, y2 = y0 + cd - 0.06, z0 = 2 + r * zh, z1 = z0 + zh - 1;
        poly([P(i1 - 0.09, y0, z0), P(i1 - 0.09, y2, z0), P(i1 - 0.09, y2, z1), P(i1 - 0.09, y0, z1)], (r + c) % 2 ? '#a8784c' : '#9a6c42');
        const [nx, ny] = P(i1 - 0.08, (y0 + y2) / 2, z1 - 3); g.fillStyle = '#e8c04a'; g.fillRect(Math.round(nx) - 1, Math.round(ny), 3, 2);
      }
      break;
    }
    case 'stalls': {
      // 90차 칸막이 화장실 줄: 흰 벽 · 칸 사이 대리석 칸막이 · 문(금 손잡이 · 비었음 초록 / 사용 중 빨강) · 하나는 열려 변기가 보인다
      poly([P(i, j + 0.1, 0), P(i1, j + 0.1, 0), P(i1, j + 0.1, h), P(i, j + 0.1, h)], '#f4f2ec');
      const n = Math.max(3, Math.round(w / 2)), sw = w / n, open = 1 + ((f.v ?? 0) % Math.max(1, n - 1));
      for (let k = 0; k <= n; k++) box(i + k * sw - 0.04, j + 0.1, i + k * sw + 0.04, j1, 0, h - 4, '#e8e2d6', '#d8d0c0', '#c8bea8');
      for (let k = 0; k < n; k++) {
        const a = i + k * sw + 0.08, b2 = a + sw - 0.16;
        if (k === open) {
          box(a + sw * 0.25, j + 0.25, b2 - sw * 0.25, j + 0.85, 0, 9, '#ffffff', '#e8e8e8', '#d0d0d0'); // 변기
          poly([P(a, j1, 2), P(a + 0.12, j1 + 0.5, 2), P(a + 0.12, j1 + 0.5, h - 8), P(a, j1, h - 8)], '#f8f6f0'); // 열린 문
        } else {
          poly([P(a, j1, 2), P(b2, j1, 2), P(b2, j1, h - 8), P(a, j1, h - 8)], '#fbf8f0');
          const [hx, hy] = P(b2 - 0.15, j1 + 0.01, (h - 6) / 2); g.fillStyle = '#c9a23e'; g.fillRect(Math.round(hx), Math.round(hy), 2, 3);
          const [lx, ly] = P(b2 - 0.15, j1 + 0.01, (h - 6) / 2 + 6); g.fillStyle = k % 3 === 0 ? '#d8402a' : '#3aa85a'; g.fillRect(Math.round(lx), Math.round(ly), 2, 2);
        }
      }
      box(i, j + 0.1, i1, j1 + 0.05, h - 4, h - 2, '#c9a23e', '#b8902e', '#9a7a22');
      break;
    }
    case 'sinkrow': {
      // 90차 세면대 줄 (왼쪽 벽, +i 쪽을 본다): 대리석 상판 · 둥근 세면기 · 금 수도꼭지 · 긴 거울(반사 줄)
      const x = i + 0.12;
      poly([P(x, j + 0.1, 24), P(x, j1 - 0.1, 24), P(x, j1 - 0.1, h - 2), P(x, j + 0.1, h - 2)], '#c9a23e');
      poly([P(x + 0.01, j + 0.18, 25.5), P(x + 0.01, j1 - 0.18, 25.5), P(x + 0.01, j1 - 0.18, h - 3.5), P(x + 0.01, j + 0.18, h - 3.5)], '#d8e8f0');
      for (const q of [0.15, 0.55]) poly([P(x + 0.02, j + 0.2 + (d - 0.4) * q, 26), P(x + 0.02, j + 0.2 + (d - 0.4) * (q + 0.12), 26), P(x + 0.02, j + 0.2 + (d - 0.4) * (q + 0.3), h - 4), P(x + 0.02, j + 0.2 + (d - 0.4) * (q + 0.18), h - 4)], '#ffffff', 0.4);
      box(i + 0.1, j + 0.05, i + 0.9, j1 - 0.05, 14, 18, '#f6f4ee', '#e2ddd2', '#d0c8b8');
      B3(i + 0.15, j + 0.1, i + 0.85, j1 - 0.1, 0, 14, '#ece6da');
      const n = Math.max(2, Math.round(d)), sd = (d - 0.2) / n;
      for (let k = 0; k < n; k++) { const cy2 = j + 0.1 + sd * (k + 0.5); const [bx, by] = P(i + 0.52, cy2, 18); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(bx, by, 7, 3, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#d8e4ea'; g.beginPath(); g.ellipse(bx, by + 0.5, 5, 2, 0, 0, Math.PI * 2); g.fill(); box(i + 0.15, cy2 - 0.05, i + 0.3, cy2 + 0.05, 18, 22, '#e8c04a', '#c8a02a', '#a8821a'); }
      break;
    }
    case 'handdryer': {
      // 90차 손 닦는 곳: 금 받침 위 흰 수건 바구니
      B3(i + 0.25, j + 0.25, i1 - 0.25, j1 - 0.25, 0, 22, '#f2ede2');
      box(i + 0.2, j + 0.2, i1 - 0.2, j1 - 0.2, 22, 24, '#c9a23e', '#b8902e', '#9a7a22');
      for (let k = 0; k < 4; k++) box(i + 0.28 + (k % 2) * 0.22, j + 0.3 + Math.floor(k / 2) * 0.2, i + 0.46 + (k % 2) * 0.22, j + 0.46 + Math.floor(k / 2) * 0.2, 24, 28, '#ffffff', '#ecebe6', '#d8d6ce');
      break;
    }
    case 'cposters': {
      // 89차 왼쪽 벽 상영작 포스터 셋 (빛 상자 액자, +i 쪽을 본다)
      const x = i + 0.14, n = 3, ph = (d - 0.4) / n;
      const art = [['#1a2a4a', '#e8c04a', '#f2f0e8'], ['#4a0e16', '#e83a3a', '#f6e2c8'], ['#0e3a32', '#7ae8c8', '#eaf6f2']];
      for (let k = 0; k < n; k++) {
        const y0 = j + 0.2 + k * ph, y2 = y0 + ph - 0.18, z0 = 22, z1 = h - 2;
        poly([P(x, y0, z0), P(x, y2, z0), P(x, y2, z1), P(x, y0, z1)], '#d8b048');
        const [bg, hi, tx] = art[k];
        poly([P(x + 0.01, y0 + 0.06, z0 + 2), P(x + 0.01, y2 - 0.06, z0 + 2), P(x + 0.01, y2 - 0.06, z1 - 2), P(x + 0.01, y0 + 0.06, z1 - 2)], night ? mixHex(bg, '#ffffff', 0.12) : bg);
        const [cx, cy] = P(x + 0.02, (y0 + y2) / 2, z0 + (z1 - z0) * 0.6); g.fillStyle = hi; g.beginPath(); g.arc(cx, cy, 4.5, 0, Math.PI * 2); g.fill();
        poly([P(x + 0.02, y0 + 0.12, z0 + 5), P(x + 0.02, y2 - 0.12, z0 + 5), P(x + 0.02, y2 - 0.12, z0 + 8), P(x + 0.02, y0 + 0.12, z0 + 8)], tx);
        poly([P(x + 0.02, y0 + 0.12, z0 + 10), P(x + 0.02, y2 - 0.3, z0 + 10), P(x + 0.02, y2 - 0.3, z0 + 11.5), P(x + 0.02, y0 + 0.12, z0 + 11.5)], tx, 0.6);
      }
      break;
    }
    case 'popcorn': {
      // 89차 팝콘 기계: 붉은 수레 위 유리 상자 · 노란 팝콘 · 위 등 (따뜻한 빛)
      B3(i + 0.15, j + 0.15, i1 - 0.15, j1 - 0.15, 0, 12, '#b8202a');
      poly([P(i + 0.2, j1 - 0.15, 4), P(i1 - 0.2, j1 - 0.15, 4), P(i1 - 0.2, j1 - 0.15, 7), P(i + 0.2, j1 - 0.15, 7)], '#f2e6c8');
      box(i + 0.2, j + 0.2, i1 - 0.2, j1 - 0.2, 12, h - 4, 'rgba(255,255,255,0.18)', 'rgba(210,230,240,0.35)', 'rgba(180,200,210,0.35)');
      box(i + 0.24, j + 0.24, i1 - 0.24, j1 - 0.24, 12, 20, '#f6dc7a', '#e8c05a', '#c8a03a');
      for (let k = 0; k < 9; k++) { const [px, py] = P(i + 0.3 + (k % 3) * 0.17, j + 0.3 + Math.floor(k / 3) * 0.15, 20 + (k % 2) * 2); g.fillStyle = '#fff4c8'; g.fillRect(Math.round(px), Math.round(py), 2, 2); }
      box(i + 0.12, j + 0.12, i1 - 0.12, j1 - 0.12, h - 4, h, '#d8202a', '#a8141e', '#7a0e14');
      { const [lx, ly] = P(i + 0.5, j + 0.5, h - 6); const gl = g.createRadialGradient(lx, ly, 0, lx, ly, 14); gl.addColorStop(0, 'rgba(255,220,140,0.55)'); gl.addColorStop(1, 'rgba(255,220,140,0)'); g.fillStyle = gl; g.fillRect(lx - 14, ly - 14, 28, 28); }
      break;
    }
    case 'depgate': { // 174차 출국장 입구 (출국 심사대 뒤 벽): 두 기둥 사이로 뚫린 짧은 통로 — 안쪽 바닥 · 왼쪽 안벽 · 끝의 밝은 복도(소실점) · 양옆으로 열린 유리 자동문 · 위의 불 켜진 표지(그 나라 말 / DEPARTURES · ✈) · 문 앞 바닥의 노란 안내 화살표 둘
      const city = f.v ?? 0;
      const [word, band, ink] = city === 1 ? ['ขาออก', '#4a1e58', '#e8c060'] : city === 2 ? ['離港', '#17505a', '#f2f6f4'] : city === 3 ? ['Départs', '#1a2648', '#f2c84a'] : city === 4 ? ['Departures', '#1c2633', '#f2c21a'] : city === 5 ? ['المغادرة', '#3a2a14', '#f2d070'] : city === 6 ? ['Salidas', '#1c4a32', '#f2cf4a'] : ['출국', '#18345e', '#ffd84a']; // 187차 4 = 뉴욕 · 230차 5 = 두바이
      const top = h - 22, a0 = i + 0.55, a1 = i1 - 0.55, jb = j + 0.12;
      const glow = night ? '#fff2d2' : '#f4f9fd', far = night ? '#ffe9b8' : '#e2eef8';
      // 통로 끝: 멀리 이어지는 밝은 복도 (소실점으로 모이는 바닥 · 천장 줄, 가운데가 가장 밝다)
      poly([P(a0, jb, 0), P(a1, jb, 0), P(a1, jb, top), P(a0, jb, top)], far);
      { const cx = (a0 + a1) / 2, vw = 0.42, vz0 = top * 0.28, vz1 = top * 0.62;
        poly([P(cx - vw, jb, vz0), P(cx + vw, jb, vz0), P(cx + vw, jb, vz1), P(cx - vw, jb, vz1)], glow);
        g.strokeStyle = night ? 'rgba(150,120,80,0.35)' : 'rgba(110,130,150,0.35)'; g.lineWidth = 1;
        for (const [x, z, x2, z2] of [[a0, 0, cx - vw, vz0], [a1, 0, cx + vw, vz0], [a0, top, cx - vw, vz1], [a1, top, cx + vw, vz1]] as const) { g.beginPath(); g.moveTo(...P(x, jb, z)); g.lineTo(...P(x2, jb, z2)); g.stroke(); }
        for (let k = 1; k <= 3; k++) { const q = k / 4, zc = top - (top - vz1) * q; poly([P(cx - 0.3 * (1 - q) - 0.06, jb, zc), P(cx + 0.3 * (1 - q) + 0.06, jb, zc), P(cx + 0.3 * (1 - q) + 0.06, jb, zc - 1.2), P(cx - 0.3 * (1 - q) - 0.06, jb, zc - 1.2)], '#ffffff'); } }
      // 통로 바닥 (밝은 돌 · 가운데 줄) · 왼쪽 안벽 (오른쪽 안벽은 이쪽에서 보이지 않는다)
      poly([P(a0, jb, 0.3), P(a1, jb, 0.3), P(a1, j1, 0.3), P(a0, j1, 0.3)], night ? '#e8dcc4' : '#e6e8ea');
      poly([P((a0 + a1) / 2 - 0.05, jb, 0.4), P((a0 + a1) / 2 + 0.05, jb, 0.4), P((a0 + a1) / 2 + 0.05, j1, 0.4), P((a0 + a1) / 2 - 0.05, j1, 0.4)], ink, 0.85);
      poly([P(a0, jb, 0), P(a0, j1, 0), P(a0, j1, top), P(a0, jb, top)], night ? '#c8b89a' : '#b8c2cc');
      poly([P(a0, jb, top - 3), P(a0, j1, top - 3), P(a0, j1, top - 1.6), P(a0, jb, top - 1.6)], '#ffffff', 0.8);
      // 유리 자동문: 열려서 양옆 기둥 쪽으로 밀려 있다 (반쯤 비치는 판 · 아래 레일 · 빛 한 줄)
      for (const [x0, x1] of [[a0, a0 + (a1 - a0) * 0.22], [a1 - (a1 - a0) * 0.22, a1]] as const) {
        poly([P(x0, j1 - 0.06, 0), P(x1, j1 - 0.06, 0), P(x1, j1 - 0.06, top - 1), P(x0, j1 - 0.06, top - 1)], 'rgba(150,200,232,0.38)');
        g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(...P(x0 + 0.1, j1 - 0.06, top - 10)); g.lineTo(...P(x0 + 0.24, j1 - 0.06, top - 30)); g.stroke();
      }
      poly([P(a0, j1 - 0.06, 0), P(a1, j1 - 0.06, 0), P(a1, j1 - 0.06, 1.4), P(a0, j1 - 0.06, 1.4)], '#8a929c');
      // 두 기둥 (흰 돌 · 아래 어두운 띠) · 위 표지 상자
      for (const [x0, x1] of [[i, a0], [a1, i1]] as const) { B3(x0, j, x1, j1, 0, 3, '#5a6068'); B3(x0, j, x1, j1, 3, top, '#eceef2'); }
      B3(i, j, i1, j1, top, h, band);
      poly([P(i, j1, top), P(i1, j1, top), P(i1, j1, top + 1.4), P(i, j1, top + 1.4)], ink);
      poly([P(a0, j1, top - 0.5), P(a1, j1, top - 0.5), P(a1, j1, top), P(a0, j1, top)], glow); // 천장 끝의 불빛 줄
      { // 표지 글: 앞면(L) 기울기에 맞춰 — ✈ · 그 나라 말(굵게) / 아래 줄 DEPARTURES
        const [ox, oy] = P(i + 0.35, j1, top + (h - top) / 2);
        g.save(); g.translate(Math.round(ox), Math.round(oy)); g.transform(1, 0.5, 0, 1, 0, 0);
        g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = ink;
        g.font = '700 13px sans-serif'; g.fillText('✈', 0, 0);
        const fam = city === 1 ? '"Noto Sans Thai", "Leelawadee UI", Tahoma, sans-serif' : city === 3 ? 'Georgia, "Times New Roman", serif' : 'sans-serif';
        g.font = `700 ${city === 1 ? 10 : 9}px ${fam}`; g.fillText(word, 17, -4);
        g.fillStyle = '#ffffff'; g.font = '700 6px sans-serif'; g.fillText(city === 3 ? 'PORTES · GATES' : city === 4 ? 'ALL GATES' : 'DEPARTURES · GATES', 17, 5);
        g.restore(); }
      // 문 앞 바닥: 문으로 이끄는 노란 화살표 둘 (그림 안에 들도록 문 바로 앞 한 칸 안)
      for (const jj of [j1 + 0.32, j1 + 0.86]) { const cx = i + w / 2; poly([P(cx - 0.4, jj + 0.2, 0.4), P(cx, jj - 0.14, 0.4), P(cx + 0.4, jj + 0.2, 0.4), P(cx + 0.27, jj + 0.3, 0.4), P(cx, jj + 0.06, 0.4), P(cx - 0.27, jj + 0.3, 0.4)], night ? '#e6c04a' : '#f2c84a'); }
      break;
    }
    case 'fboard': { // 47차 출발 안내판: 검은 판 · 노란 글줄 · 시계
      const yy = j1 - 0.05;
      poly([P(i, yy, h - 30), P(i1, yy, h - 30), P(i1, yy, h), P(i, yy, h)], '#1a1e24');
      for (let n = 0; n < 5; n++) { const z = h - 6 - n * 5; poly([P(i + 0.2, yy, z), P(i + 1.6, yy, z), P(i + 1.6, yy, z - 2), P(i + 0.2, yy, z - 2)], n % 2 ? '#f2c84a' : '#e8e4dc'); poly([P(i + 2, yy, z), P(i1 - 0.3, yy, z), P(i1 - 0.3, yy, z - 2), P(i + 2, yy, z - 2)], n === 1 ? '#7ad8a8' : '#f2c84a'); }
      break;
    }
    case 'immig': { // 47차 출입국 심사대: 유리 칸막이 부스 · 안의 심사관 책상 · 위의 표지 (v1 = 둘째 줄) · 87차 v2·v3 방콕: 티크 나무 몸 · 금빛 표지
      const ibk = (f.v ?? 0) >= 2, ic = ibk ? '#7a5a2e' : '#3a6a9a';
      B3(i + 0.1, j + 0.1, i1 - 0.1, j1 - 0.1, 0, 20, ibk ? '#6a4a2a' : '#5a6a7a');
      box(i + 0.05, j + 0.05, i1 - 0.05, j1 - 0.05, 20, 22, '#e8ecf0', '#c8ccd2', '#b0b4ba');
      poly([P(i + 0.1, j1 - 0.05, 22), P(i1 - 0.1, j1 - 0.05, 22), P(i1 - 0.1, j1 - 0.05, h + 14), P(i + 0.1, j1 - 0.05, h + 14)], 'rgba(170,210,235,0.35)');
      B3(i + 0.05, j + 0.05, i1 - 0.05, j + 0.2, 0, h + 20, ic);
      if (ibk) faceL(i + 0.1, i1 - 0.1, 17, 19, '#d8b04a');
      { const [cx, cy] = P(i + w / 2, j1, h + 26); g.fillStyle = ic; g.fillRect(Math.round(cx) - 14, Math.round(cy) - 7, 28, 10); g.fillStyle = '#ffffff'; g.fillRect(Math.round(cx) - 9, Math.round(cy) - 4, 18, 2); g.fillRect(Math.round(cx) - 6, Math.round(cy) - 1, 12, 2); }
      break;
    }
    case 'checkin': { // 87차 항공사 체크인 카운터 줄: 흰 상판 · 도시 빛깔 앞판(서울 하늘색 · 방콕 자주와 금줄) · 칸마다 모니터 · 앞의 짐 저울 벨트 · 위 번호판
      const bk = f.v === 1, front = bk ? '#5a2468' : '#2f7fc0', line = bk ? '#d8b04a' : '#e8f2fa', jm = j + 1;
      B3(i, j, i1, jm, 0, h - 3, '#dfe3e8');
      box(i - 0.04, j - 0.04, i1 + 0.04, jm + 0.04, h - 3, h, '#f6f7f9', '#d8dce2', '#c4c8ce');
      poly([P(i, jm, 3), P(i1, jm, 3), P(i1, jm, h - 6), P(i, jm, h - 6)], front);
      poly([P(i, jm, h - 7), P(i1, jm, h - 7), P(i1, jm, h - 6), P(i, jm, h - 6)], line);
      poly([P(i, jm, 0), P(i1, jm, 0), P(i1, jm, 3), P(i, jm, 3)], '#4a4e56');
      const n = Math.max(1, Math.floor(w / 2));
      for (let k = 0; k < n; k++) {
        const x0 = i + k * (w / n), xm = x0 + w / n / 2;
        if (k) poly([P(x0 - 0.02, jm, 0), P(x0 + 0.02, jm, 0), P(x0 + 0.02, jm, h - 3), P(x0 - 0.02, jm, h - 3)], '#9aa0a8');
        B3(xm - 0.2, j + 0.2, xm + 0.2, j + 0.3, h, h + 10, '#2a2e36'); // 모니터 (직원 쪽)
        poly([P(xm - 0.17, j + 0.31, h + 2), P(xm + 0.17, j + 0.31, h + 2), P(xm + 0.17, j + 0.31, h + 9), P(xm - 0.17, j + 0.31, h + 9)], '#3a4a5e');
        box(xm - 0.42, jm + 0.06, xm + 0.42, jm + 0.62, 0, 5, '#4a4e56', '#3a3e46', '#2e3238'); // 짐 저울 벨트
        for (let r = 0; r < 5; r++) { const yy = jm + 0.1 + r * 0.1; poly([P(xm - 0.38, yy, 5.2), P(xm + 0.38, yy, 5.2), P(xm + 0.38, yy + 0.03, 5.2), P(xm - 0.38, yy + 0.03, 5.2)], '#6e727a'); }
        const [sx, sy] = P(xm, j + 0.1, h + 30);
        g.fillStyle = '#6a6e76'; g.fillRect(Math.round(sx) - 1, Math.round(sy) + 2, 2, 22);
        g.fillStyle = front; g.fillRect(Math.round(sx) - 10, Math.round(sy) - 6, 20, 10); g.fillStyle = line; g.fillRect(Math.round(sx) - 10, Math.round(sy) + 3, 20, 1);
        g.fillStyle = '#ffffff'; g.font = '700 7px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(`${bk ? 'D' : 'A'}${k + 1}`, Math.round(sx), Math.round(sy) - 1);
      }
      break;
    }
    case 'kiosk': { // 87차 무인 발권기: 흰 몸 · 방 쪽(오른쪽 면) 비스듬한 화면 · 여권 읽는 판 · 도시 빛깔 띠
      const kc = f.v === 1 ? '#5a2468' : '#2f7fc0';
      B3(i + 0.3, j + 0.3, i1 - 0.3, j1 - 0.3, 0, h - 14, '#e6e9ee');
      box(i + 0.22, j + 0.22, i1 - 0.22, j1 - 0.22, h - 14, h, '#f6f8fa', '#d8dce2', '#c6cad0');
      poly([P(i1 - 0.21, j + 0.3, h - 3), P(i1 - 0.21, j1 - 0.3, h - 3), P(i1 - 0.21, j1 - 0.3, h - 12), P(i1 - 0.21, j + 0.3, h - 12)], night ? '#2a6ad0' : '#58a8f0');
      poly([P(i1 - 0.2, j + 0.34, h - 5), P(i1 - 0.2, j + 0.5, h - 5), P(i1 - 0.2, j + 0.5, h - 9), P(i1 - 0.2, j + 0.34, h - 9)], '#ffffff', 0.55);
      poly([P(i1 - 0.29, j + 0.3, h - 20), P(i1 - 0.29, j1 - 0.3, h - 20), P(i1 - 0.29, j1 - 0.3, h - 16), P(i1 - 0.29, j + 0.3, h - 16)], kc);
      break;
    }
    case 'stanchion': { // 87차 줄 가림끈: 은빛 기둥 · 둥근 받침 · 사이를 잇는 띠 (서울 파랑 · 방콕 붉은 띠)
      const belt = f.v === 1 ? '#a8242a' : '#2a5aa8', n = Math.max(2, w + 1);
      const posts: [number, number][] = [];
      for (let k = 0; k < n; k++) { const x = i + 0.15 + (k * (w - 0.3)) / (n - 1); posts.push([x, j + 0.5]); }
      for (let k = 0; k < posts.length - 1; k++) { const [a, b2] = posts[k], [c2] = posts[k + 1]; poly([P(a, b2, h - 4), P(c2, b2, h - 4), P(c2, b2, h - 1.5), P(a, b2, h - 1.5)], belt); }
      for (const [x, y] of posts) { const [bx, by] = P(x, y, 0); g.fillStyle = '#8a8e96'; g.beginPath(); g.ellipse(bx, by, 4, 2, 0, 0, Math.PI * 2); g.fill(); B3(x - 0.04, y - 0.04, x + 0.04, y + 0.04, 0, h, '#c8ccd2'); const [tx, ty] = P(x, y, h); g.fillStyle = '#e8ecf0'; g.fillRect(Math.round(tx) - 2, Math.round(ty) - 2, 4, 2); }
      break;
    }
    case 'trolley': { // 87차 짐수레: 겹쳐 세운 은빛 수레 몇 대 (바퀴 · 손잡이 · 바닥판)
      const along = w >= d, n = Math.max(2, Math.round((along ? w : d) * 2));
      for (let k = 0; k < n; k++) {
        const u = (k + 0.5) / n, x = along ? i + u * w : i + 0.5, y = along ? j + 0.5 : j + u * d;
        B3(x - 0.16, y - 0.22, x + 0.16, y + 0.22, 3, 5, '#9aa0a8');
        for (const [a, b2] of [[-0.14, -0.2], [0.14, -0.2], [-0.14, 0.2], [0.14, 0.2]] as const) { const [wx, wy] = P(x + a, y + b2, 0); g.fillStyle = '#2a2c30'; g.fillRect(Math.round(wx) - 1, Math.round(wy) - 2, 2, 2); }
        const [p0, p1] = [P(x - 0.16, y + 0.22, h), P(x + 0.16, y + 0.22, h)]; g.strokeStyle = '#c8ccd2'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(p0[0], p0[1]); g.lineTo(p1[0], p1[1]); g.stroke();
        for (const a of [-0.15, 0.15]) { const [q0, q1] = [P(x + a, y + 0.22, 5), P(x + a, y + 0.22, h)]; g.beginPath(); g.moveTo(q0[0], q0[1]); g.lineTo(q1[0], q1[1]); g.stroke(); }
      }
      break;
    }
    case 'taxisign': { // 87차 택시 승강장 표지: 기둥 · 노란 판 · 차 그림 · 글씨 (서울: 택시 TAXI · 방콕: แท็กซี่ TAXI)
      const [bx, by] = P(i + 0.5, j + 0.5, 0), [tx, ty] = P(i + 0.5, j + 0.5, h);
      g.fillStyle = '#4a4e56'; g.fillRect(Math.round(bx) - 1.5, Math.round(ty), 3, Math.round(by - ty));
      g.fillStyle = '#2a2c30'; g.beginPath(); g.ellipse(bx, by, 5, 2.4, 0, 0, Math.PI * 2); g.fill();
      const X = Math.round(tx), Y = Math.round(ty);
      if (f.v === 4) { // 230차 두바이: 크림 판 위에 붉은 띠 (택시 지붕 빛) · 'TAXI' · 'تاكسي'
        g.fillStyle = '#2a2a2e'; g.fillRect(X - 18, Y - 24, 36, 24); g.fillStyle = '#efe6cc'; g.fillRect(X - 17, Y - 23, 34, 22); g.fillStyle = '#c8102e'; g.fillRect(X - 17, Y - 23, 34, 6);
        g.fillStyle = '#ffffff'; g.font = '800 5px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('RTA', X, Y - 20);
        g.fillStyle = '#1e1e22'; g.font = '800 8px sans-serif'; g.fillText('TAXI', X, Y - 12); g.font = '700 7px sans-serif'; g.fillText('تاكسي', X, Y - 5);
        break;
      }
      if (f.v === 3) { // 164차 파리: 남색 판 · 흰 'TAXIS' · 아래 흰 차 그림
        g.fillStyle = '#e8eaee'; g.fillRect(X - 17, Y - 22, 34, 22); g.fillStyle = '#1e3a8e'; g.fillRect(X - 16, Y - 21, 32, 20);
        g.fillStyle = '#ffffff'; g.font = '800 8px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TAXIS', X, Y - 15);
        g.fillRect(X - 7, Y - 10, 14, 3); g.fillRect(X - 10, Y - 7, 20, 3); g.fillStyle = '#1e3a8e'; g.fillRect(X - 8, Y - 4, 3, 2); g.fillRect(X + 5, Y - 4, 3, 2);
        break;
      }
      g.fillStyle = '#1e1e22'; g.fillRect(X - 17, Y - 22, 34, 22); g.fillStyle = '#f2c22a'; g.fillRect(X - 16, Y - 21, 32, 20);
      g.fillStyle = '#1e1e22'; g.fillRect(X - 8, Y - 18, 16, 5); g.fillRect(X - 11, Y - 14, 22, 5); g.fillStyle = '#f2c22a'; g.fillRect(X - 9, Y - 10, 4, 3); g.fillRect(X + 5, Y - 10, 4, 3); // 차 그림
      g.fillStyle = '#1e1e22'; g.font = '700 6px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(f.v === 1 ? 'แท็กซี่ TAXI' : f.v === 2 ? '的士 TAXI' : '택시 TAXI', X, Y - 4);
      break;
    }
    case 'luggage': { // 87차 의자 곁의 짐: 바퀴 달린 가방 둘 (v마다 빛깔)
      const cols = f.v === 1 ? ['#b8382a', '#2a4a6a'] : ['#2a6a5a', '#c9a23e'];
      B3(i + 0.2, j + 0.25, i + 0.6, j + 0.75, 0, h, cols[0]); B3(i + 0.55, j + 0.35, i + 0.85, j + 0.7, 0, h - 4, cols[1]);
      const [hx, hy] = P(i + 0.4, j + 0.5, h + 6); g.fillStyle = '#4a4e56'; g.fillRect(Math.round(hx) - 3, Math.round(hy), 6, 1); g.fillRect(Math.round(hx) - 3, Math.round(hy), 1, 6); g.fillRect(Math.round(hx) + 2, Math.round(hy), 1, 6);
      break;
    }
    case 'orchid': { // 87차 방콕 난초 화분: 흰 사기 화분 · 휘어진 꽃대에 자주 · 흰 꽃
      const [cx, cy] = P(i + 0.5, j + 0.5, 0);
      B3(i + 0.3, j + 0.3, i1 - 0.3, j1 - 0.3, 0, 9, '#eeeae2');
      g.fillStyle = '#3a6a2a'; for (const a of [-1, 1]) { g.beginPath(); g.ellipse(cx + a * 5, cy - 11, 6, 2.2, a * 0.4, 0, Math.PI * 2); g.fill(); }
      const fl = f.v === 1 ? ['#f4f0f6', '#d8a8d8'] : ['#b84ab8', '#e8a8e0'];
      for (const s2 of [-1, 1]) { g.strokeStyle = '#4a6a2a'; g.lineWidth = 1; g.beginPath(); g.moveTo(cx, cy - 12); g.quadraticCurveTo(cx + s2 * 4, cy - h - 4, cx + s2 * 11, cy - h + 4); g.stroke();
        for (let k = 0; k < 4; k++) { const t2 = k / 4, px = cx + s2 * (3 + t2 * 9), py = cy - h + 2 + t2 * 6 - Math.sin(t2 * 3) * 3; g.fillStyle = fl[k % 2]; g.beginPath(); g.ellipse(px, py, 2.6, 2, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#f2d27a'; g.fillRect(Math.round(px), Math.round(py), 1, 1); } }
      break;
    }
    case 'eiffelmodel': { // 164차 파리 공항: 돌 기단 위 쇠 탑 모형 — 네 다리 · 아래 아치 · 층마다 난간 · 위로 갈수록 좁아지는 격자 · 꼭대기 바늘
      box(i + 0.05, j + 0.1, i1 - 0.05, j1 - 0.1, 0, 10, '#c8c4ba', '#aaa69c', '#96928a');
      box(i + 0.12, j + 0.17, i1 - 0.12, j1 - 0.17, 10, 12, '#5a5048', '#4a423a', '#3a342e');
      const [bx, by] = P((i + i1) / 2, (j + j1) / 2, 12), iron = night ? '#6a5a4a' : '#7a5e44', ironL = night ? '#8a7860' : '#a8845e';
      const TH2 = 92; // 탑 높이 (px)
      const half = (u: number) => 26 * Math.pow(1 - u, 1.9) + 1.2; // 높이 u(0~1)에서 반 폭
      g.strokeStyle = iron; g.lineWidth = 1;
      // 두 옆선 (휘어 오르는 다리)
      for (const sg of [-1, 1]) { g.beginPath(); for (let n = 0; n <= 40; n++) { const u = n / 40, x = bx + sg * half(u), y = by - u * TH2; if (n) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); }
      // 격자 (엇갈린 대각선)
      g.globalAlpha = 0.75;
      for (let n = 0; n < 18; n++) { const u0 = n / 18 * 0.92, u1 = (n + 1) / 18 * 0.92; g.beginPath(); g.moveTo(bx - half(u0), by - u0 * TH2); g.lineTo(bx + half(u1), by - u1 * TH2); g.moveTo(bx + half(u0), by - u0 * TH2); g.lineTo(bx - half(u1), by - u1 * TH2); g.stroke(); }
      g.globalAlpha = 1;
      // 아래 아치
      g.strokeStyle = ironL; g.beginPath(); g.moveTo(bx - half(0.02), by - 1); g.quadraticCurveTo(bx, by - 26, bx + half(0.02), by - 1); g.stroke();
      // 난간 셋 (1층 · 2층 · 전망대)
      for (const u of [0.2, 0.47, 0.82]) { const w2 = half(u) + 2, y = Math.round(by - u * TH2); g.fillStyle = ironL; g.fillRect(Math.round(bx - w2), y - 2, Math.round(w2 * 2), 2); g.fillStyle = iron; g.fillRect(Math.round(bx - w2), y, Math.round(w2 * 2), 1); }
      // 꼭대기 바늘 · 밤엔 불빛
      g.fillStyle = iron; g.fillRect(Math.round(bx), Math.round(by - TH2) - 8, 1, 9);
      if (night) { g.fillStyle = 'rgba(255,220,140,0.5)'; g.beginPath(); g.arc(bx, by - TH2 - 8, 4, 0, Math.PI * 2); g.fill(); }
      // 유리 덮개 (진열장)
      poly([P(i + 0.12, j1 - 0.17, 12), P(i1 - 0.12, j1 - 0.17, 12), P(i1 - 0.12, j1 - 0.17, 12 + TH2 + 10), P(i + 0.12, j1 - 0.17, 12 + TH2 + 10)], '#cfe4ee', 0.12);
      poly([P(i1 - 0.12, j + 0.17, 12), P(i1 - 0.12, j1 - 0.17, 12), P(i1 - 0.12, j1 - 0.17, 12 + TH2 + 10), P(i1 - 0.12, j + 0.17, 12 + TH2 + 10)], '#b8d0dc', 0.12);
      break;
    }
    case 'junkmodel': { // 113차 홍콩 공항: 돌 기단 위 유리 진열대 안의 정크선 — 갈색 배 · 높은 고물 · 대나무 살 박힌 붉은 돛 셋
      box(i + 0.05, j + 0.1, i1 - 0.05, j1 - 0.1, 0, 10, '#c8c4ba', '#aaa69c', '#96928a');
      box(i + 0.12, j + 0.17, i1 - 0.12, j1 - 0.17, 10, 12, '#2a2c30', '#222428', '#1a1c20');
      const jy = (j + j1) / 2, zb = 14, x0 = i + 0.35, x2 = i1 - 0.25;
      // 배: 앞이 낮고 뒤(고물)가 높은 갈색 몸통
      poly([P(x0, jy + 0.28, zb + 4), P(x2, jy + 0.28, zb + 8), P(x2 + 0.15, jy + 0.28, zb + 20), P(x0 + 0.1, jy + 0.28, zb + 12)], '#7a4a2a');
      poly([P(x2, jy - 0.28, zb + 8), P(x2, jy + 0.28, zb + 8), P(x2 + 0.15, jy + 0.28, zb + 20), P(x2 + 0.15, jy - 0.28, zb + 20)], '#5e3a20');
      poly([P(x0 + 0.1, jy - 0.28, zb + 12), P(x2 + 0.15, jy - 0.28, zb + 20), P(x2 + 0.15, jy + 0.28, zb + 20), P(x0 + 0.1, jy + 0.28, zb + 12)], '#9a6a40');
      poly([P(x0, jy + 0.28, zb + 7), P(x2, jy + 0.28, zb + 11), P(x2, jy + 0.28, zb + 12), P(x0, jy + 0.28, zb + 8)], '#d8b04a', 0.9);
      // 돛대 셋 · 붉은 돛 (가로 대나무 살)
      for (const [mx, ht, wd] of [[x0 + 0.5, 46, 0.55], [x0 + 1.25, 56, 0.7], [x2 - 0.35, 40, 0.45]] as const) {
        const [bx2, by2] = P(mx, jy, zb + 14), [tx2, ty2] = P(mx, jy, zb + 14 + ht);
        g.strokeStyle = '#3a2a1a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(bx2, by2); g.lineTo(tx2, ty2); g.stroke();
        poly([P(mx - wd * 0.15, jy + 0.02, zb + 18), P(mx + wd, jy + 0.02, zb + 20), P(mx + wd * 0.85, jy + 0.02, zb + 12 + ht), P(mx - wd * 0.05, jy + 0.02, zb + 10 + ht)], '#b8321e');
        for (let k = 1; k < 5; k++) { const zz = zb + 18 + (ht - 8) * k / 5; poly([P(mx - wd * 0.12, jy + 0.03, zz), P(mx + wd * 0.95, jy + 0.03, zz + 1), P(mx + wd * 0.95, jy + 0.03, zz + 2), P(mx - wd * 0.12, jy + 0.03, zz + 1)], '#6a1a10'); }
      }
      break;
    }
    case 'hanokgate': { // 87차 서울 공항의 한옥 문(전통 문화 쉼터): 돌 기단 · 붉은 기둥 넷 · 초록 단청 보 · 기와 지붕 끝이 살짝 들린 처마
      box(i + 0.05, j + 0.05, i1 - 0.05, j1 - 0.05, 0, 5, '#c8c2b4', '#a8a294', '#948e80');
      for (const [x, y] of [[i + 0.4, j + 0.35], [i1 - 0.4, j + 0.35], [i + 0.4, j1 - 0.35], [i1 - 0.4, j1 - 0.35]] as const) B3(x - 0.08, y - 0.08, x + 0.08, y + 0.08, 5, h - 22, '#9a2a22');
      box(i + 0.2, j + 0.2, i1 - 0.2, j1 - 0.2, h - 24, h - 16, '#2e6a4a', '#2a5e42', '#224e36'); // 단청 보
      for (let x = i + 0.4; x < i1 - 0.3; x += 0.42) { poly([P(x, j1 - 0.2, h - 22), P(x + 0.2, j1 - 0.2, h - 22), P(x + 0.2, j1 - 0.2, h - 18), P(x, j1 - 0.2, h - 18)], '#d8a83a'); poly([P(x + 0.06, j1 - 0.2, h - 21), P(x + 0.14, j1 - 0.2, h - 21), P(x + 0.14, j1 - 0.2, h - 19), P(x + 0.06, j1 - 0.2, h - 19)], '#b83a2a'); }
      // 기와 지붕: 앞뒤로 기운 두 면 · 처마 끝이 들린다
      const zr = h - 16, zt = h, mjy = (j + j1) / 2;
      poly([P(i - 0.25, j1 + 0.25, zr + 3), P(i1 + 0.25, j1 + 0.25, zr + 3), P(i1 + 0.05, mjy, zt), P(i - 0.05, mjy, zt)], '#3a3e44');
      poly([P(i1 + 0.25, j - 0.25, zr + 3), P(i1 + 0.25, j1 + 0.25, zr + 3), P(i1 + 0.05, mjy, zt)], '#2c3036');
      for (let x = i - 0.15; x < i1 + 0.2; x += 0.22) { const [a0, a1] = [P(x, j1 + 0.24, zr + 3), P(x, mjy, zt)]; g.strokeStyle = '#50555c'; g.lineWidth = 1; g.beginPath(); g.moveTo(a0[0], a0[1]); g.lineTo(a1[0], a1[1]); g.stroke(); }
      poly([P(i - 0.1, mjy - 0.05, zt), P(i1 + 0.1, mjy - 0.05, zt), P(i1 + 0.1, mjy + 0.05, zt + 3), P(i - 0.1, mjy + 0.05, zt + 3)], '#e8e4dc'); // 용마루
      for (const x of [i - 0.25, i1 + 0.25]) { const [ex, ey] = P(x, j1 + 0.25, zr + 3); g.fillStyle = '#3a3e44'; g.beginPath(); g.moveTo(ex - 3, ey); g.lineTo(ex + 3, ey); g.lineTo(ex + (x < i ? -5 : 5), ey - 6); g.closePath(); g.fill(); }
      break;
    }
    case 'yakstatue': { // 87차 방콕 공항의 수호신 약(ยักษ์): 붉은 금 기단 · 초록 몸 · 금빛 갑옷 · 송곳니 · 뾰족 금관 · 두 손으로 짚은 몽둥이
      box(i + 0.05, j + 0.05, i1 - 0.05, j1 - 0.05, 0, 8, '#8a2a22', '#7a2420', '#641c18');
      box(i + 0.15, j + 0.15, i1 - 0.15, j1 - 0.15, 8, 12, '#d8b04a', '#c09a3a', '#a8842e');
      const cx2 = i + w / 2, cy2 = j + d / 2, G = '#3a8a4a', GD = '#2a6a36', AU = '#d8b04a', AD = '#a8842e';
      for (const a of [-0.2, 0.2]) B3(cx2 + a - 0.1, cy2 - 0.1, cx2 + a + 0.1, cy2 + 0.1, 12, 44, G); // 다리
      box(cx2 - 0.34, cy2 - 0.22, cx2 + 0.34, cy2 + 0.22, 40, 50, AU, AD, mixHex(AD, '#000000', 0.2)); // 허리띠 · 치마
      box(cx2 - 0.3, cy2 - 0.2, cx2 + 0.3, cy2 + 0.2, 50, 74, G, GD, mixHex(GD, '#000000', 0.2)); // 몸
      box(cx2 - 0.32, cy2 - 0.22, cx2 + 0.32, cy2 + 0.22, 64, 72, AU, AD, mixHex(AD, '#000000', 0.2)); // 가슴 갑
      for (const a of [-0.42, 0.42]) B3(cx2 + a - 0.08, cy2 - 0.08, cx2 + a + 0.08, cy2 + 0.08, 46, 70, G); // 팔
      B3(cx2 - 0.05, cy2 + 0.3, cx2 + 0.05, cy2 + 0.4, 12, 64, '#5a3a1a'); // 몽둥이
      box(cx2 - 0.2, cy2 - 0.18, cx2 + 0.2, cy2 + 0.18, 74, 88, G, GD, mixHex(GD, '#000000', 0.2)); // 머리
      { const [fx, fy] = P(cx2, cy2 + 0.18, 82); g.fillStyle = '#f6f0e0'; g.fillRect(Math.round(fx) - 4, Math.round(fy) - 1, 2, 3); g.fillRect(Math.round(fx) + 2, Math.round(fy) - 1, 2, 3); g.fillStyle = '#b8282a'; g.fillRect(Math.round(fx) - 3, Math.round(fy) - 6, 2, 2); g.fillRect(Math.round(fx) + 1, Math.round(fy) - 6, 2, 2); }
      { const [tx, ty] = P(cx2, cy2, 88); g.fillStyle = AU; g.beginPath(); g.moveTo(tx - 7, ty); g.lineTo(tx + 7, ty); g.lineTo(tx, ty - h + 82); g.closePath(); g.fill(); g.fillStyle = AD; g.fillRect(Math.round(tx) - 7, Math.round(ty) - 2, 14, 2); for (let k = 1; k < 4; k++) g.fillRect(Math.round(tx) - 6 + k, Math.round(ty) - 4 - k * 5, 12 - k * 2, 1); }
      break;
    }
    case 'toybox': { // 200차 장난감 상자: 나무 상자 · 위에 쌓인 색 블록 (v1 = 굴러다니는 공 하나 더)
      box(i + 0.1, j + 0.15, i1 - 0.1, j1 - 0.1, 0, h, '#c8945a', '#a87440', '#8a5c30');
      B3(i + 0.06, j + 0.1, i1 - 0.06, j1 - 0.05, h, h + 2, '#b07a44');
      const cols = ['#e85a4a', '#4a8ae8', '#f2c84a', '#5ac87a', '#c86ae8'];
      for (let k = 0; k < 5; k++) { const x = i + 0.25 + (k % 3) * 0.5, y = j + 0.35 + Math.floor(k / 3) * 0.3, z = h + 2 + Math.floor(k / 3) * 7; B3(x, y, x + 0.28, y + 0.28, z, z + 7, cols[k]); }
      if (f.v === 1) { const [bx, by] = P(i + 0.5, j1 + 0.1, 5); g.fillStyle = '#e85a4a'; g.beginPath(); g.arc(bx, by, 5, 0, Math.PI * 2); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(Math.round(bx) - 4, Math.round(by) - 1, 8, 2); }
      break;
    }
    case 'kiddraw': { // 200차 그림 이젤: 나무 다리 셋 · 크레용 그림 한 장 (v0 노을 언니 · v1 구름과 해)
      for (const [x0, y0] of [[i + 0.2, j + 0.75], [i + 0.8, j + 0.75], [i + 0.5, j + 0.25]] as const) B3(x0, y0, x0 + 0.08, y0 + 0.08, 0, h - 4, '#8a5c30');
      const [ax, ay] = P(i + 0.5, j + 0.6, h - 6);
      g.fillStyle = '#fbf8f0'; g.fillRect(Math.round(ax) - 9, Math.round(ay) - 22, 18, 16); g.strokeStyle = '#c8b898'; g.lineWidth = 1; g.strokeRect(Math.round(ax) - 9 + 0.5, Math.round(ay) - 22 + 0.5, 17, 15);
      g.lineWidth = 1.2;
      if (f.v === 1) { g.strokeStyle = '#f2b02a'; g.beginPath(); g.arc(ax + 4, ay - 17, 3, 0, Math.PI * 2); g.stroke(); g.strokeStyle = '#7ab8e8'; g.beginPath(); g.moveTo(ax - 7, ay - 10); g.quadraticCurveTo(ax - 4, ay - 14, ax - 1, ay - 10); g.quadraticCurveTo(ax + 2, ay - 13, ax + 5, ay - 9); g.stroke(); }
      else { g.strokeStyle = '#e8907a'; g.beginPath(); g.arc(ax, ay - 17, 2.6, 0, Math.PI * 2); g.stroke(); g.strokeStyle = '#d8b84a'; g.beginPath(); g.moveTo(ax - 2, ay - 14); g.lineTo(ax - 7, ay - 17); g.moveTo(ax + 2, ay - 14); g.lineTo(ax + 7, ay - 17); g.stroke(); g.strokeStyle = '#c86a7a'; g.beginPath(); g.moveTo(ax, ay - 14); g.lineTo(ax - 3, ay - 8); g.lineTo(ax + 3, ay - 8); g.closePath(); g.stroke(); }
      break;
    }
    case 'cbed': { // 47차 구름 침대: 뭉게구름 받침 · 흰 매트 · 금빛 머리판 · 베개 둘 · 얇은 이불
      for (let k = 0; k < 6; k++) { const [cx, cy] = P(i + 0.3 + (k % 3) * 0.7, j + 0.4 + Math.floor(k / 3) * 2.2, 4); g.fillStyle = k % 2 ? '#f4f6fb' : '#ffffff'; g.beginPath(); g.ellipse(cx, cy, 18, 9, 0, 0, Math.PI * 2); g.fill(); }
      box(i + 0.1, j + 0.1, i1 - 0.1, j1 - 0.1, 6, h, '#fbfaf6', '#e6e4de', '#d8d6d0');
      B3(i + 0.08, j + 0.02, i1 - 0.08, j + 0.14, 4, h + 20, '#e0b84e'); B3(i + 0.2, j + 0.04, i1 - 0.2, j + 0.12, h + 14, h + 18, '#f2d27a');
      for (const x of [i + 0.25, i + 1.1]) B3(x, j + 0.25, x + 0.65, j + 0.65, h, h + 4, '#ffffff');
      poly([P(i + 0.12, j + 1.2, h + 1), P(i1 - 0.12, j + 1.2, h + 1), P(i1 - 0.12, j1 - 0.12, h + 1), P(i + 0.12, j1 - 0.12, h + 1)], '#dfe8f6');
      faceL(i + 0.12, i1 - 0.12, h - 3, h, '#c8d6ec');
      break;
    }
    case 'skywin': { // 47차 벽에 난 둥근 창: 바깥은 하늘과 구름
      const wall = f.v === 1 ? 'L' : 'R';
      const pts: Pt[] = [];
      for (let k = 0; k <= 16; k++) { const a = (k / 16) * Math.PI * 2; pts.push(wall === 'R' ? P(i + 0.05, j + 0.5 + Math.cos(a) * 0.35, h - 14 + Math.sin(a) * 11) : P(i + 1 + Math.cos(a) * 0.35, j + 0.95, h - 14 + Math.sin(a) * 11)); }
      poly(pts, '#c9a23e');
      const inner = pts.map(([x, y]) => [x + (pts[0][0] - x) * 0, y] as Pt);
      poly(pts.map(([x, y], k) => { const [cx, cy] = wall === 'R' ? P(i + 0.05, j + 0.5, h - 14) : P(i + 1, j + 0.95, h - 14); return [cx + (x - cx) * 0.82, cy + (y - cy) * 0.82] as Pt; }), '#9fd0f2');
      { const [cx, cy] = wall === 'R' ? P(i + 0.05, j + 0.5, h - 18) : P(i + 1, j + 0.95, h - 18); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(cx - 2, cy + 6, 6, 3, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(cx + 3, cy + 4, 4, 2.5, 0, 0, Math.PI * 2); g.fill(); }
      void inner;
      break;
    }
    case 'vbed': {
      // 34차 우주의 방 침대: 나무 머리판 · 흰 이불 위 접힌 푸른 이불 · 베개 둘 (누군가 막 일어난 듯 한쪽이 젖혀졌다)
      B3(i + 0.05, j + 0.05, i1 - 0.05, j1 - 0.05, 0, 8, '#6a4a32');
      box(i + 0.08, j + 0.08, i1 - 0.08, j1 - 0.08, 8, h, '#f2f0ea', '#d8d4cc', '#c4c0b8');
      B3(i + 0.05, j + 0.02, i1 - 0.05, j + 0.16, 0, h + 18, '#7a5638');
      for (const x of [i + 0.25, i + 1.1]) B3(x, j + 0.25, x + 0.65, j + 0.65, h, h + 4, '#ffffff');
      poly([P(i + 0.1, j + 1.3, h + 1), P(i1 - 0.1, j + 1.3, h + 1), P(i1 - 0.1, j1 - 0.1, h + 1), P(i + 0.1, j1 - 0.1, h + 1)], '#4a6a9a');
      poly([P(i + 0.1, j + 1.3, h + 1), P(i + 1.0, j + 1.1, h + 3), P(i + 1.0, j + 1.3, h + 3), P(i + 0.1, j + 1.5, h + 1)], '#6a8aba');
      faceL(i + 0.1, i1 - 0.1, 2, h, '#3a5a8a');
      break;
    }
    // ── 34차: 유내의 세 곳 ──
    case 'swing': {
      // 그네: 양 끝 ㅅ자 붉은 쇠다리 · 가로대 · 쇠사슬 · 검은 고무 앉을판 둘
      const ln = (a: Pt, b: Pt, wd: number, col: string) => { g.strokeStyle = col; g.lineWidth = wd; g.lineCap = 'round'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
      const red = '#b8402e', redD = '#7e2a20';
      for (const x of [i + 0.15, i1 - 0.15]) ln(P(x, j + 0.05, 0), P(x, j + 0.5, h), 3, redD); // 뒷다리
      ln(P(i + 0.15, j + 0.5, h), P(i1 - 0.15, j + 0.5, h), 3.5, red); // 가로대
      if (f.v !== 7) for (const x of [i + 1.5, i + 2.5]) { // 301차: v 7 = 앉을판 없이 (흔들리는 앉을판은 세계가 따로 그린다)
        for (const dx of [-0.2, 0.2]) ln(P(x + dx, j + 0.5, h - 1), P(x + dx, j + 0.5, 13), 1, '#8a8a8a');
        B3(x - 0.24, j + 0.38, x + 0.24, j + 0.62, 10, 12.5, '#2a2a2a');
      }
      for (const x of [i + 0.15, i1 - 0.15]) ln(P(x, j + 0.95, 0), P(x, j + 0.5, h), 3, red); // 앞다리
      break;
    }
    case 'slide': {
      // 미끄럼틀: 뒤 사다리 → 난간 두른 발판 → 앞으로 내려오는 노란 미끄럼판
      const ln = (a: Pt, b: Pt, wd: number, col: string) => { g.strokeStyle = col; g.lineWidth = wd; g.lineCap = 'round'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
      const ph = h - 6, pj0 = j + 0.35, pj1 = j + 1.15;
      for (const x of [i + 0.45, i1 - 0.45]) ln(P(x, j + 0.05, 0), P(x, pj0, ph), 2.5, '#2a5a9a'); // 사다리 기둥
      for (let r = 1; r < 5; r++) { const t2 = r / 5; ln(P(i + 0.45, j + 0.05 + (pj0 - j - 0.05) * t2, ph * t2), P(i1 - 0.45, j + 0.05 + (pj0 - j - 0.05) * t2, ph * t2), 1.5, '#4a7ab8'); }
      for (const [x, y] of [[i + 0.4, pj1], [i1 - 0.4, pj1]] as const) ln(P(x, y, 0), P(x, y, ph), 2.5, '#2a5a9a');
      B3(i + 0.35, pj0, i1 - 0.35, pj1, ph - 2, ph, '#3a6aa8'); // 발판
      for (const x of [i + 0.35, i1 - 0.35]) ln(P(x, pj0, ph + 9), P(x, pj1, ph + 9), 2, '#c8402e'); // 난간
      for (const [x, y] of [[i + 0.35, pj0], [i1 - 0.35, pj0], [i + 0.35, pj1], [i1 - 0.35, pj1]] as const) ln(P(x, y, ph), P(x, y, ph + 9), 2, '#c8402e');
      // 미끄럼판
      poly([P(i + 0.5, pj1, ph), P(i1 - 0.5, pj1, ph), P(i1 - 0.5, j1 - 0.1, 2), P(i + 0.5, j1 - 0.1, 2)], '#e8b83a');
      poly([P(i + 0.62, pj1, ph - 0.5), P(i1 - 0.62, pj1, ph - 0.5), P(i1 - 0.62, j1 - 0.15, 2), P(i + 0.62, j1 - 0.15, 2)], '#f4d060');
      for (const x of [i + 0.5, i1 - 0.5]) poly([P(x, pj1, ph), P(x, j1 - 0.1, 2), P(x, j1 - 0.1, 6), P(x, pj1, ph + 4)], '#c8902a');
      break;
    }
    case 'seesaw': {
      // 시소: 가운데 받침 · 기운 널빤지 · 양끝 손잡이
      const ln = (a: Pt, b: Pt, wd: number, col: string) => { g.strokeStyle = col; g.lineWidth = wd; g.lineCap = 'round'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
      const cxm = i + w / 2;
      poly([P(cxm - 0.3, j + 0.5, 0), P(cxm + 0.3, j + 0.5, 0), P(cxm, j + 0.5, 8)], '#5a5e64');
      poly([P(i + 0.1, j + 0.32, 3), P(i1 - 0.1, j + 0.32, 13), P(i1 - 0.1, j + 0.68, 13), P(i + 0.1, j + 0.68, 3)], '#3a8a5a');
      poly([P(i + 0.1, j + 0.68, 3), P(i1 - 0.1, j + 0.68, 13), P(i1 - 0.1, j + 0.68, 11), P(i + 0.1, j + 0.68, 1)], '#2a6a42');
      for (const [x, z] of [[i + 0.45, 4.5], [i1 - 0.45, 11.5]] as const) ln(P(x, j + 0.5, z), P(x, j + 0.5, z + 7), 2, '#c8402e');
      break;
    }
    case 'jungle': {
      // 정글짐: 세 겹 쇠 격자 (칠이 벗겨진 파랑·초록)
      const ln = (a: Pt, b: Pt, wd: number, col: string) => { g.strokeStyle = col; g.lineWidth = wd; g.lineCap = 'round'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
      const xs = [i + 0.1, i + w / 2, i1 - 0.1], ys = [j + 0.1, j + d / 2, j1 - 0.1], zs = [h / 3, (h * 2) / 3, h];
      const col = (n: number) => (n % 2 ? '#3a7a5a' : '#2a5a9a');
      for (const y of ys) for (const x of xs) ln(P(x, y, 0), P(x, y, h), 2, '#24486a');
      zs.forEach((z, n) => { for (const y of ys) ln(P(xs[0], y, z), P(xs[2], y, z), 1.8, col(n)); for (const x of xs) ln(P(x, ys[0], z), P(x, ys[2], z), 1.8, col(n + 1)); });
      break;
    }
    case 'pbench': {
      // 공원 벤치: 쇠다리 · 나무 살 앉을판 · 등받이 (뒤쪽)
      for (const x of [i + 0.15, i1 - 0.2]) B3(x, j + 0.25, x + 0.06, j + 0.8, 0, h, '#3a3a3a');
      for (let n = 0; n < 3; n++) B3(i + 0.05, j + 0.3 + n * 0.17, i1 - 0.05, j + 0.42 + n * 0.17, h - 2, h, '#9a6a3e');
      for (let n = 0; n < 2; n++) B3(i + 0.05, j + 0.2, i1 - 0.05, j + 0.28, h + 4 + n * 6, h + 8 + n * 6, '#8a5e36');
      break;
    }
    case 'plamp': {
      // 놀이터 가로등: 긴 쇠기둥 · 꺾인 팔 · 등갓 (해 질 녘이라 켜져 있다)
      const [bx, by] = P(i + 0.5, j + 0.5, 0), [tx, ty] = P(i + 0.5, j + 0.5, h - 6);
      g.fillStyle = '#2e3236'; g.fillRect(Math.round(bx) - 2, Math.round(ty), 4, Math.round(by - ty));
      g.fillRect(Math.round(tx) - 12, Math.round(ty) - 2, 14, 3);
      const lx = Math.round(tx) - 12, ly = Math.round(ty) + 1;
      const gl = g.createRadialGradient(lx, ly + 4, 1, lx, ly + 4, 26); gl.addColorStop(0, f.v === 8 ? 'rgba(255,230,160,0)' : 'rgba(255,230,160,0.75)'); gl.addColorStop(1, 'rgba(255,220,150,0)'); // 301차: v 8 = 낮이라 꺼져 있다
      g.fillStyle = gl; g.beginPath(); g.ellipse(lx, ly + 4, 26, 26, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#3a3e42'; g.beginPath(); g.moveTo(lx - 6, ly + 4); g.lineTo(lx + 6, ly + 4); g.lineTo(lx + 3, ly - 1); g.lineTo(lx - 3, ly - 1); g.closePath(); g.fill();
      g.fillStyle = '#fff2c4'; g.fillRect(lx - 4, ly + 4, 8, 2);
      break;
    }
    case 'hooddryer': {
      // 둥근 머리 말리개: 의자 + 뒤에서 솟은 대 + 크림색 둥근 갓
      B3(i + 0.25, j + 0.3, i1 - 0.25, j1 - 0.2, 0, 14, '#5a3a44'); B3(i + 0.25, j + 0.15, i1 - 0.25, j + 0.3, 14, 28, '#4a2e38');
      B3(i + 0.46, j + 0.18, i + 0.54, j + 0.26, 28, h - 6, '#8a8a86');
      const [hx, hy] = P(i + 0.5, j + 0.45, h);
      g.fillStyle = '#b8ab98'; g.beginPath(); g.ellipse(hx, hy + 2, 11, 9, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#e8dcc8'; g.beginPath(); g.ellipse(hx, hy, 10, 8, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#5a4a3a'; g.beginPath(); g.ellipse(hx + 1, hy + 5, 7, 3, 0, 0, Math.PI); g.fill();
      break;
    }
    case 'washbasin': {
      // 머리 감는 곳: 뒤쪽 흰 세면 대야(목 받침) · 앞쪽 뒤로 젖힌 의자 · 샤워기
      B3(i + 0.1, j + 0.05, i1 - 0.1, j + 0.9, 0, h, '#2a2a2e');
      const [sx, sy] = P(i + 0.5, j + 0.48, h);
      g.fillStyle = '#f2f2ee'; g.beginPath(); g.ellipse(sx, sy, 10, 6, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#c8d0d4'; g.beginPath(); g.ellipse(sx, sy + 1, 7, 3.5, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#9aa0a4'; g.fillRect(Math.round(sx) - 1, Math.round(sy) - 10, 2, 8); g.fillRect(Math.round(sx) - 1, Math.round(sy) - 10, 5, 2);
      B3(i + 0.2, j + 1.0, i1 - 0.2, j1 - 0.05, 0, 12, '#3a3236');
      poly([P(i + 0.2, j + 0.95, 12), P(i1 - 0.2, j + 0.95, 12), P(i1 - 0.2, j + 1.2, 22), P(i + 0.2, j + 1.2, 22)], '#4a4046'); // 젖힌 등받이
      break;
    }
    case 'mdesk': {
      // 진료 책상: 흰 상판 · 모니터 · 차트철 · 펜꽂이 · 혈압계 (의사는 없다)
      B3(i + 0.05, j + 0.1, i1 - 0.05, j1 - 0.1, 0, h - 3, '#b8b0a2');
      box(i, j + 0.05, i1, j1 - 0.05, h - 3, h, '#eeeae2', '#d6d0c4', '#c0baae');
      B3(i1 - 1.0, j + 0.2, i1 - 0.3, j + 0.32, h, h + 18, '#2a2c30'); faceL(i1 - 0.95, i1 - 0.35, h + 4, h + 16, night ? '#5a8ab0' : '#7ab0d0');
      B3(i + 0.3, j + 0.45, i + 0.9, j + 0.85, h, h + 2, '#e8e4d4'); B3(i + 0.32, j + 0.47, i + 0.88, j + 0.83, h + 2, h + 3, '#c8d8e8'); // 차트
      B3(i + 1.2, j + 0.5, i + 1.32, j + 0.62, h, h + 6, '#5a6a7a');
      B3(i + 1.5, j + 0.4, i + 1.9, j + 0.8, h, h + 4, '#3a4a5a'); // 혈압계
      break;
    }
    case 'ivstand': {
      // 링거대: 바퀴 달린 받침 · 긴 대 · 걸린 수액 봉지와 줄
      const [bx, by] = P(i + 0.5, j + 0.5, 0), [, ty] = P(i + 0.5, j + 0.5, h);
      g.fillStyle = '#6a6e72'; g.fillRect(Math.round(bx) - 6, Math.round(by) - 1, 12, 2);
      g.fillStyle = '#9aa0a4'; g.fillRect(Math.round(bx) - 1, Math.round(ty), 2, Math.round(by - ty));
      g.fillRect(Math.round(bx) - 6, Math.round(ty), 12, 2);
      g.fillStyle = 'rgba(200,230,240,0.85)'; g.fillRect(Math.round(bx) - 5, Math.round(ty) + 3, 6, 10);
      g.fillStyle = '#e8f4f8'; g.fillRect(Math.round(bx) - 4, Math.round(ty) + 4, 2, 5);
      g.strokeStyle = 'rgba(220,235,240,0.9)'; g.lineWidth = 1; g.beginPath(); g.moveTo(bx - 2, ty + 13); g.quadraticCurveTo(bx - 10, ty + 30, bx - 16, ty + 34); g.stroke();
      break;
    }
    case 'counter': case 'kitchen': case 'bar': case 'teller': {
      const wood = f.kind === 'bar' ? '#4a2a22' : f.kind === 'teller' ? (f.v === 2 ? '#2e1a14' : '#6a7a8a') : f.kind === 'kitchen' ? '#8a8a86' : info.trim;
      B3(i, j, i1, j1, 0, h - 3, wood);
      if (f.kind === 'teller' && f.v === 2) box(i - 0.05, j - 0.05, i1 + 0.05, j1 + 0.05, h - 3, h, '#3a2420', '#2a1814', '#1e100c'); // 84차 지옥 은행: 검붉은 상판
      else box(i - 0.05, j - 0.05, i1 + 0.05, j1 + 0.05, h - 3, h, '#e8e4dc', '#c8c4bc', '#b0aca4');
      if (f.kind === 'teller' && f.v === 2) {
        // 84차 지옥 은행 창구: 검은 나무 몸(세로 판 · 금 띠) · 창마다 쇠창살 아치와 놋쇠 테 · 말하는 구멍 · 번호판(I · II · III) · 작은 등불 · 위 금빛 처마
        const yy = j + 0.5, n = Math.max(2, Math.round((i1 - i) / 4));
        for (let x = i + 0.15; x < i1 - 0.2; x += 0.6) faceL(x, x + 0.5, 4, h - 6, '#3a2018');
        faceL(i, i1, h - 7, h - 5, '#b08a3a'); faceL(i, i1, 2, 3.5, '#8a6a2a');
        const top = h + 40;
        for (let q = 0; q < n; q++) {
          const xa = i + ((i1 - i) * q) / n + 0.25, xb = i + ((i1 - i) * (q + 1)) / n - 0.25, xm = (xa + xb) / 2;
          // 창 뒤 어둠 · 쇠창살 · 아치
          poly([P(xa, yy, h), P(xb, yy, h), P(xb, yy, h + 26), P(xa, yy, h + 26)], 'rgba(20,10,8,0.35)');
          for (let x = xa + 0.12; x < xb - 0.05; x += 0.2) poly([P(x - 0.02, yy, h), P(x + 0.02, yy, h), P(x + 0.02, yy, h + 26 + Math.sin(((x - xa) / (xb - xa)) * Math.PI) * 6), P(x - 0.02, yy, h + 26 + Math.sin(((x - xa) / (xb - xa)) * Math.PI) * 6)], '#3a3634');
          const arch: Pt[] = []; for (let k = 0; k <= 12; k++) { const t2 = k / 12; arch.push(P(xa + (xb - xa) * t2, yy, h + 26 + Math.sin(t2 * Math.PI) * 6)); }
          g.strokeStyle = '#c9a23e'; g.lineWidth = 1.6; g.beginPath(); arch.forEach(([ax, ay], k) => (k ? g.lineTo(ax, ay) : g.moveTo(ax, ay))); g.stroke();
          poly([P(xa, yy, h + 10), P(xb, yy, h + 10), P(xb, yy, h + 11.4), P(xa, yy, h + 11.4)], '#5a5450');
          const [hx, hy] = P(xm, yy, h + 5); g.fillStyle = 'rgba(10,6,4,0.7)'; g.beginPath(); g.ellipse(hx, hy, 4, 2.4, 0, 0, Math.PI * 2); g.fill();
          // 번호판 · 등불
          poly([P(xm - 0.3, yy, h + 33), P(xm + 0.3, yy, h + 33), P(xm + 0.3, yy, h + 39), P(xm - 0.3, yy, h + 39)], '#1a0e0a');
          const [tx, ty] = P(xm, yy, h + 36); g.save(); g.translate(tx, ty); g.transform(1, 0.5, 0, 1, 0, 0); g.fillStyle = '#f2d27a'; g.font = '700 6px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(['I', 'II', 'III', 'IV'][q] ?? String(q + 1), 0, 0); g.restore();
          const [lx, ly] = P(xb - 0.12, yy, h + 22); const gl = g.createRadialGradient(lx, ly, 0.5, lx, ly, 12); gl.addColorStop(0, 'rgba(255,190,90,0.75)'); gl.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = gl; g.beginPath(); g.arc(lx, ly, 12, 0, Math.PI * 2); g.fill(); g.fillStyle = '#ffd27a'; g.fillRect(Math.round(lx) - 1, Math.round(ly) - 2, 2, 3);
        }
        for (let q = 0; q <= n; q++) { const x = i + ((i1 - i) * q) / n; poly([P(x - 0.06, yy, h), P(x + 0.06, yy, h), P(x + 0.06, yy, top), P(x - 0.06, yy, top)], '#2a1612'); poly([P(x - 0.02, yy, h), P(x + 0.02, yy, h), P(x + 0.02, yy, top), P(x - 0.02, yy, top)], '#8a6a2a'); }
        box(i - 0.08, yy - 0.12, i1 + 0.08, yy + 0.12, top, top + 6, '#3a2420', '#2a1612', '#1e0e0a'); faceL(i - 0.08, i1 + 0.08, top + 4, top + 5, '#c9a23e');
      } else if (f.kind === 'teller' && f.v === 1) {
        // 49차 은행 창구: 유리 칸막이 · 놋쇠 기둥과 윗테 · 창구마다 말하는 구멍 · 번호판 (1 · 2 · 3)
        faceL(i + 0.05, i1 - 0.05, 4, h - 6, '#3a4a5c');
        for (let x = i + 0.3; x < i1 - 0.2; x += 0.9) faceL(x, x + 0.6, 8, h - 10, '#4a5c70');
        poly([P(i, j + 0.5, h), P(i1, j + 0.5, h), P(i1, j + 0.5, h + 36), P(i, j + 0.5, h + 36)], '#cfe6ee', 0.3);
        const n = Math.max(2, Math.round((i1 - i) / 3));
        for (let q = 0; q <= n; q++) { const x = i + ((i1 - i) * q) / n; poly([P(x - 0.03, j + 0.5, h), P(x + 0.03, j + 0.5, h), P(x + 0.03, j + 0.5, h + 38), P(x - 0.03, j + 0.5, h + 38)], '#c9a23e'); }
        poly([P(i, j + 0.5, h + 35), P(i1, j + 0.5, h + 35), P(i1, j + 0.5, h + 39), P(i, j + 0.5, h + 39)], '#c9a23e');
        for (let q = 0; q < n; q++) {
          const x = i + ((i1 - i) * (q + 0.5)) / n;
          const [hx, hy] = P(x, j + 0.5, h + 12); g.fillStyle = 'rgba(30,40,50,0.55)'; g.beginPath(); g.ellipse(hx, hy, 4, 3, 0, 0, Math.PI * 2); g.fill();
          poly([P(x - 0.28, j + 0.5, h + 26), P(x + 0.28, j + 0.5, h + 26), P(x + 0.28, j + 0.5, h + 33), P(x - 0.28, j + 0.5, h + 33)], '#1a2430');
          const [tx, ty] = P(x, j + 0.5, h + 29.5); g.save(); g.translate(tx, ty); g.transform(1, 0.5, 0, 1, 0, 0); g.fillStyle = '#f2d27a'; g.font = '700 7px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(q + 1), 0, 0); g.restore();
        }
      } else if (f.kind === 'teller') { poly([P(i, j + 0.5, h), P(i1, j + 0.5, h), P(i1, j + 0.5, h + 34), P(i, j + 0.5, h + 34)], '#bcdce8', 0.35); for (let x = i + 1; x < i1; x += 1.5) poly([P(x, j + 0.5, h), P(x + 0.04, j + 0.5, h), P(x + 0.04, j + 0.5, h + 34), P(x, j + 0.5, h + 34)], '#8a9aa8'); }
      if (f.kind === 'kitchen') {
        // 43차: 붙박이 주방 — 아래 서랍 문짝 줄 · 스테인리스 개수대와 수도꼭지 · 가스레인지 화구 둘 · 벽의 위 수납장과 후드
        for (let x = i + 0.08; x < i1 - 0.1; x += 0.5) faceL(x, x + 0.44, 3, h - 6, mixHex(wood, '#ffffff', 0.1));
        for (let x = i + 0.2; x < i1 - 0.1; x += 0.5) faceL(x, x + 0.1, h - 10, h - 9, '#d8d8d4');
        box(i + 0.25, j + 0.2, i + 1.05, j + 0.75, h - 1, h + 0.5, '#c8ccd0', '#a8acb0', '#90949a');
        poly([P(i + 0.32, j + 0.28, h + 0.6), P(i + 0.98, j + 0.28, h + 0.6), P(i + 0.98, j + 0.68, h + 0.6), P(i + 0.32, j + 0.68, h + 0.6)], '#7a8288');
        B3(i + 0.62, j + 0.08, i + 0.68, j + 0.16, h, h + 9, '#d8dcde');
        for (const x of [i1 - 1.0, i1 - 0.55]) { const [bx, by] = P(x + 0.18, j + 0.45, h + 0.6); g.fillStyle = '#1e1e1e'; g.beginPath(); g.ellipse(bx, by, 5, 2.6, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = night ? '#3a6ae8' : '#5a5a5a'; g.lineWidth = 1; g.beginPath(); g.ellipse(bx, by, 3, 1.5, 0, 0, Math.PI * 2); g.stroke(); }
        if (info.kind !== 'food') { // 131차: 식당 주방(손님 쪽 카운터)엔 매단 찬장 · 후드를 달지 않는다 — 그 뒤에 선 직원을 가렸다 (후드는 뒤 벽에)
          box(i, j, i1, j + 0.35, h + 26, h + 44, '#e8e4dc', mixHex(wood, '#ffffff', 0.15), mixHex(wood, '#000000', 0.1));
          for (let x = i + 0.08; x < i1 - 0.1; x += 0.75) faceL(x, x + 0.68, h + 28, h + 42, mixHex(wood, '#ffffff', 0.25));
          box(i1 - 1.05, j, i1 - 0.35, j + 0.55, h + 20, h + 26, '#b8bcc0', '#a0a4a8', '#888c90');
        }
      }
      if (f.kind === 'counter') B3(i1 - 0.8, j + 0.2, i1 - 0.3, j + 0.7, h, h + 7, '#2a2a2a'); // 계산대
      if (f.kind === 'bar') for (let x = i + 0.4; x < i1; x += 0.9) B3(x, j + 0.3, x + 0.12, j + 0.42, h, h + 8, pick(Math.floor(x * 5)));
      break;
    }
    case 'shelf': {
      if (f.v === 7) {
        // 34차 약장: 흰 철제 · 유리문 너머 약병
        B3(i + 0.1, j, i1, j1, 0, h, '#e8eae8');
        faceL(i + 0.16, i1 - 0.06, 6, h - 4, '#cfe0e4'); faceR(j + 0.08, j1 - 0.08, 6, h - 4, night ? '#8aa8b4' : '#bcd4dc');
        for (let z = 10; z < h - 6; z += 10) for (let y = j + 0.15; y < j1 - 0.15; y += 0.2) faceR(y, y + 0.1, z, z + 6, ['#f2f2ee', '#c86a3a', '#3a7a9a', '#e8d8a8'][Math.floor(y * 9 + z) % 4]);
        poly([P(i1, j + 0.2, 10), P(i1, j + 0.3, 10), P(i1, j + 0.5, h - 8), P(i1, j + 0.4, h - 8)], '#ffffff', 0.4);
        break;
      }
      // 59차: 통짜 회색 상자에 물건을 창문처럼 붙이던 것(작은 빌딩처럼 보였다) → 뚫린 진열대: 옆판 · 뒤판 · 앞으로 나온 선반 판 · 판 위에 줄지어 선 물건(같은 것끼리 몇 개씩) · 위 가격 띠
      const horiz = w >= d, gond = horiz ? j > 1 : i > 1; // 가운데 진열대는 양쪽에서 집는다 (가운데 칸막이)
      const R = (u0: number, u1: number, s0: number, s1: number, z0: number, z1: number, col: string) => horiz ? B3(i + u0, j + s0, i + u1, j + s1, z0, z1, col) : B3(i + s0, j + u0, i + s1, j + u1, z0, z1, col);
      const L0 = horiz ? w : d, D0 = horiz ? d : w;
      const pc = (n: number) => prod[((n % 97) * 5 + (f.v ?? 0) * 3 + (n >> 2)) % prod.length]; // 물건 색 (pick은 7의 배수라 한 색만 나왔다)
      const lux = f.v === 8, post = f.v === 6, pharm = f.v === 3;
      const frame = lux ? '#3a2e26' : pharm ? '#e8eae6' : post ? '#b8a88a' : '#b8bcc0', back = lux ? '#5a4a3e' : pharm ? '#d4dcd8' : post ? '#9a8a6e' : '#8e949a', board = lux ? '#c9a23e' : pharm ? '#f4f6f4' : post ? '#d8c8a8' : '#d8dcde';
      const sideL = gond ? [[0.5, 0.56]] : [[0, 0.22]]; // 뒤판(벽에 붙은 것) 또는 가운데 칸막이
      for (const [b0, b1] of sideL) R(0.02, L0 - 0.02, b0 * D0, b1 * D0, 0, h - (gond ? 6 : 0), back);
      R(0, L0, 0.18 * D0, D0, 0, 4, mixHex(frame, '#000000', 0.25)); // 걸레받이
      const fronts: [number, number][] = gond ? [[0.08, 0.48], [0.58, 0.96]] : [[0.24, 0.96]];
      const step = lux ? 16 : 11;
      for (let z = 4, row = 0; z < h - 8; z += step, row++) {
        for (const [s0, s1] of fronts) {
          R(0.04, L0 - 0.04, s0 * D0, s1 * D0, z, z + 1.5, board); // 선반 판
          if (lux) { for (let u = 0.3; u < L0 - 0.3; u += 0.9) R(u, u + 0.28, (s0 + 0.15) * D0, (s1 - 0.12) * D0, z + 1.5, z + 1.5 + 6 + (Math.floor(u * 3 + row) % 2) * 3, pc(Math.floor(u * 5 + row * 3) + 2)); continue; }
          let u = 0.08, n = 0;
          while (u < L0 - 0.14) { // 같은 물건 서너 개씩 · 키가 다르게
            const kind = Math.floor(u * 13 + row * 7 + s0 * 5 + (f.v ?? 0) * 3), col = post ? ['#d8a868', '#c09060', '#e8c890'][kind % 3] : pc(kind), hh = post ? 5 + (kind % 3) * 2 : 4 + (kind % 4) * 1.5, wd = post ? 0.3 : 0.11 + (kind % 3) * 0.03;
            const cnt = post ? 1 : 2 + (kind % 3);
            for (let c2 = 0; c2 < cnt && u < L0 - 0.14; c2++) { R(u, Math.min(u + wd, L0 - 0.06), (s0 + 0.08) * D0, (s1 - 0.06) * D0, z + 1.5, z + 1.5 + hh, col); u += wd + 0.025; }
            u += 0.06; n++;
          }
        }
      }
      // 옆판 둘 · 꼭대기 가격 띠
      R(0, 0.05, 0, D0, 0, h, frame); R(L0 - 0.05, L0, 0, D0, 0, h, frame);
      if (!lux) for (const [s0, s1] of fronts) R(0.05, L0 - 0.05, s1 * D0 - 0.05, s1 * D0, h - 6, h - 1, pharm ? '#3a9a6a' : post ? '#c83a2a' : pc(5 + (f.v ?? 0)));
      else R(0.05, L0 - 0.05, 0.9 * D0, D0, h - 3, h, '#c9a23e');
      break;
    }
    case 'fridge': {
      if (info.kind === 'home') {
        // 43차 옛집 냉장고: 누렇게 바랜 상아색 · 위 냉동칸 · 세로 손잡이 · 붙여 둔 자석과 쪽지
        B3(i + 0.05, j + 0.08, i1 - 0.05, j1 - 0.05, 0, h, '#e8e0c8');
        faceL(i + 0.08, i1 - 0.08, h - 16, h - 15, '#a89a7a');
        for (const [z0, z1] of [[h - 13, h - 4], [12, h - 20]]) faceL(i1 - 0.22, i1 - 0.17, z0, z1, '#8a8070');
        for (const [x, z, col] of [[i + 0.3, h - 26, '#c83a3a'], [i + 0.5, h - 32, '#3a7aa8'], [i + 0.38, h - 40, '#f2f0e4']] as [number, number, string][]) faceL(x, x + 0.12, z, z + 3, col);
        break;
      }
      if (['myhome', 'hhome', 'condo', 'furnshop'].includes(info.kind)) {
        // 59차 집 냉장고: 은빛 양문형 — 문 둘 사이 틈 · 긴 손잡이 · 왼쪽 문 얼음물 칸 · 아래 냉동 서랍 (유리창 달린 상자처럼 보이던 것)
        B3(i + 0.06, j + 0.1, i1 - 0.06, j1 - 0.04, 0, h, '#c8ced2');
        const a0 = i + 0.08, a2 = i1 - 0.08, m = (a0 + a2) / 2;
        faceL(a0, m - 0.01, 14, h - 3, '#d8dde0'); faceL(m + 0.01, a2, 14, h - 3, '#d2d8dc'); faceL(a0, a2, 3, 13, '#ccd2d6');
        faceL(m - 0.01, m + 0.01, 14, h - 3, '#8a9298'); faceL(a0, a2, 13, 14, '#8a9298');
        faceL(m - 0.07, m - 0.04, h - 26, h - 8, '#7a8288'); faceL(m + 0.04, m + 0.07, h - 26, h - 8, '#7a8288'); faceL(a0 + 0.2, a2 - 0.2, 9, 10, '#7a8288');
        faceL(a0 + 0.08, m - 0.14, h - 30, h - 20, '#4a5258'); faceL(a0 + 0.12, m - 0.18, h - 27, h - 24, night ? '#6ac8e8' : '#9ad8ee');
        poly([P(a0 + 0.06, j1 - 0.04, 20), P(a0 + 0.12, j1 - 0.04, 20), P(a0 + 0.2, j1 - 0.04, h - 6), P(a0 + 0.14, j1 - 0.04, h - 6)], '#ffffff', 0.35);
        break;
      }
      // 59차 가게 음료 냉장고: 검은 틀 · 위 불 켜진 간판 띠 · 칸마다 유리문(세로 틀 · 손잡이) · 안에 병이 줄지어 · 유리 비침
      const fr = w >= d, Lc = fr ? w : d;
      B3(i, j, i1, j1, 0, h, '#2a2e34');
      const face = (u0: number, u1: number, z0: number, z1: number, col: string, a = 1) => fr ? poly([P(i + u0, j1, z0), P(i + u1, j1, z0), P(i + u1, j1, z1), P(i + u0, j1, z1)], col, a) : poly([P(i1, j + u0, z0), P(i1, j + u1, z0), P(i1, j + u1, z1), P(i1, j + u0, z1)], col, a);
      face(0.04, Lc - 0.04, h - 9, h - 2, night ? '#e8404a' : '#d8303a'); face(0.1, Lc - 0.1, h - 6.5, h - 5, '#ffffff', 0.8);
      for (let u = 0; u < Lc - 0.01; u += 1) {
        face(u + 0.06, u + 0.94, 4, h - 11, night ? '#2a3a48' : '#3a4a58');
        for (let z = 7; z < h - 16; z += 9) {
          face(u + 0.08, u + 0.92, z - 1, z, '#c8d0d6', 0.6);
          for (let x = u + 0.12, n = 0; x < u + 0.88; x += 0.1, n++) { const col = f.v === 9 ? (n % 4 === 3 ? '#6a3a14' : '#2e8a4a') : prod[(Math.floor(u * 5 + z / 9) * 3 + (n > 3 ? 1 : 0) + n % 2) % prod.length]; face(x, x + 0.06, z, z + 6, col); face(x + 0.015, x + 0.045, z + 6, z + 7.5, '#e8e8e8'); }
        }
        face(u + 0.06, u + 0.94, 4, h - 11, night ? '#9ad8ff' : '#dff2fa', night ? 0.16 : 0.22);
        face(u + 0.12, u + 0.2, 8, h - 14, '#ffffff', 0.28);
        face(u, u + 0.06, 4, h - 9, '#1a1e24'); face(u + 0.8, u + 0.84, h * 0.4, h * 0.65, '#c8d0d6');
      }
      break;
    }
    case 'table': {
      box(i + 0.1, j + 0.1, i1 - 0.1, j1 - 0.1, h - 3, h, '#c89a6a', '#9a6a42', '#7a5232');
      B3(i + 0.42, j + 0.42, i + 0.58, j + 0.58, 0, h - 3, '#4a3424');
      const [px, py] = P(i + 0.5, j + 0.5, h);
      g.fillStyle = '#f2f0e8'; g.beginPath(); g.ellipse(px, py, 7, 3.5, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = pick(f.v ?? 1); g.beginPath(); g.ellipse(px, py - 1, 4, 2, 0, 0, Math.PI * 2); g.fill();
      if (info.kind === 'ysalon') { // 88차 → 118차: 원장이 먹다 만 초콜릿바 — 접시 오른쪽 앞에 크게 (붉은 포장지 · 금빛 띠 · 은박 · 조각 홈 · 베어 문 자리)
        const z0 = h, zt = h + 1.8;
        g.fillStyle = 'rgba(60,36,20,0.3)'; { const q = [P(i + 0.44, j + 0.8, h), P(i + 0.87, j + 0.8, h), P(i + 0.87, j + 0.57, h), P(i + 0.44, j + 0.57, h)]; g.beginPath(); g.moveTo(q[0][0] + 1, q[0][1] + 1); for (const r of q.slice(1)) g.lineTo(r[0] + 1, r[1] + 1); g.closePath(); g.fill(); } // 그림자
        box(i + 0.48, j + 0.57, i + 0.66, j + 0.77, z0, zt, '#6a3a1c', '#4a2410', '#3a1c0c'); // 남은 초콜릿
        for (const u of [0.54, 0.6]) { const q0 = P(i + u, j + 0.57, zt), q1 = P(i + u, j + 0.77, zt); g.strokeStyle = '#3a1c0c'; g.lineWidth = 1; g.beginPath(); g.moveTo(q0[0], q0[1]); g.lineTo(q1[0], q1[1]); g.stroke(); } // 조각 홈
        { const q0 = P(i + 0.49, j + 0.67, zt), q1 = P(i + 0.65, j + 0.67, zt); g.strokeStyle = '#3a1c0c'; g.beginPath(); g.moveTo(q0[0], q0[1]); g.lineTo(q1[0], q1[1]); g.stroke(); }
        { const q = P(i + 0.52, j + 0.61, zt); g.fillStyle = 'rgba(255,220,180,0.35)'; g.fillRect(Math.round(q[0]), Math.round(q[1]), 2, 1); } // 윤기
        { const q = P(i + 0.48, j + 0.57, zt); g.fillStyle = '#c89a6a'; g.fillRect(Math.round(q[0]) - 1, Math.round(q[1]) - 1, 3, 2); } // 베어 문 자리 (모서리가 비었다)
        box(i + 0.66, j + 0.56, i + 0.69, j + 0.78, z0, zt + 0.3, '#f2f2ee', '#c8c8c4', '#9a9a96'); // 벗겨져 구겨진 은박
        box(i + 0.69, j + 0.57, i + 0.86, j + 0.77, z0, zt + 0.2, '#d8323e', '#a8222c', '#861a22'); // 포장지
        box(i + 0.74, j + 0.57, i + 0.77, j + 0.77, z0, zt + 0.25, '#f2c84a', '#c8a030', '#a07c1c'); // 금빛 띠
        g.fillStyle = '#4a2410'; for (const [u, v] of [[0.42, 0.83], [0.58, 0.87], [0.4, 0.69]] as const) { const q = P(i + u, j + v, h); g.fillRect(Math.round(q[0]), Math.round(q[1]), 1, 1); } // 부스러기
      }
      break;
    }
    case 'gasrange': { // 88차 주인공의 집 부엌 한켠: 낡은 하부장 위 휴대용 두 구 가스레인지(찌그러진 냄비 하나) · 작은 과일바구니(아보카도) · 벽에 걸린 프라이팬과 국자
      box(i + 0.06, j + 0.08, i1 - 0.06, j1 - 0.08, 0, h - 2, '#d8ccb0', '#bcae90', '#9a8c70');
      faceL(i + 0.1, i + w / 2 - 0.04, 3, h - 6, '#c8b898'); faceL(i + w / 2 + 0.04, i1 - 0.1, 3, h - 6, '#c8b898');
      for (const x of [i + w / 2 - 0.12, i + w / 2 + 0.12]) { const [kx, ky] = P(x, j1 - 0.08, h - 12); g.fillStyle = '#6a5a40'; g.fillRect(Math.round(kx), Math.round(ky), 1, 3); }
      box(i + 0.04, j + 0.06, i1 - 0.04, j1 - 0.06, h - 2, h, '#e6e2da', '#c8c4bc', '#a8a49c'); // 상판
      // 가스레인지 (왼쪽 칸)
      box(i + 0.12, j + 0.2, i + 0.92, j1 - 0.2, h, h + 4, '#3a3a3e', '#2a2a2e', '#1e1e22');
      for (const x of [i + 0.32, i + 0.72]) { const [bx, by] = P(x, j + 0.5, h + 4); g.fillStyle = '#121214'; g.beginPath(); g.ellipse(bx, by, 5, 2.4, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#6a6a6e'; g.lineWidth = 1; g.beginPath(); g.ellipse(bx, by, 4, 1.8, 0, 0, Math.PI * 2); g.stroke(); }
      for (const x of [i + 0.3, i + 0.74]) { const [kx, ky] = P(x, j1 - 0.2, h + 2); g.fillStyle = '#d8d8d4'; g.fillRect(Math.round(kx) - 1, Math.round(ky), 2, 2); }
      { const [nx, ny] = P(i + 0.72, j + 0.5, h + 4); g.fillStyle = '#8a8e92'; g.fillRect(Math.round(nx) - 4, Math.round(ny) - 6, 8, 5); g.fillStyle = '#b0b4b8'; g.fillRect(Math.round(nx) - 4, Math.round(ny) - 7, 8, 2); g.fillStyle = '#5a5e62'; g.fillRect(Math.round(nx) + 4, Math.round(ny) - 6, 3, 1); g.fillStyle = '#6e7276'; g.fillRect(Math.round(nx) - 1, Math.round(ny) - 4, 2, 2); } // 찌그러진 냄비
      // 과일바구니 (오른쪽 칸) — 118차: 냄비만큼 크게. 엮은 바구니 · 통 아보카도(오돌토돌한 짙은 초록 껍질) · 반 가른 아보카도(연두 속살 · 큰 갈색 씨) · 바나나
      { const [qx, qy] = P(i1 - 0.42, j + 0.52, h); const X = Math.round(qx), Y = Math.round(qy);
        g.fillStyle = 'rgba(40,30,20,0.3)'; g.beginPath(); g.ellipse(X + 1, Y + 1, 9, 3, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#7a5428'; g.fillRect(X - 8, Y - 4, 16, 4); g.fillStyle = '#a8783c'; for (let k = -8; k < 8; k += 2) g.fillRect(X + k, Y - 4, 1, 4); g.fillStyle = '#5a3c1a'; g.fillRect(X - 8, Y, 16, 1); g.fillStyle = '#c89a58'; g.fillRect(X - 8, Y - 5, 16, 1); // 바구니 · 테두리
        g.fillStyle = '#e8c84a'; g.beginPath(); g.ellipse(X - 4, Y - 6, 4.5, 1.6, -0.25, 0, Math.PI * 2); g.fill(); g.fillStyle = '#c8a028'; g.fillRect(X - 8, Y - 6, 1, 2); g.fillStyle = '#6a4a18'; g.fillRect(X - 1, Y - 8, 1, 1); // 바나나 (꼭지)
        g.fillStyle = '#2e4a16'; g.beginPath(); g.ellipse(X + 3, Y - 7, 3.6, 4.6, 0.35, 0, Math.PI * 2); g.fill(); // 통 아보카도
        g.fillStyle = '#4e7426'; g.beginPath(); g.ellipse(X + 2.2, Y - 8.2, 1.6, 2.4, 0.35, 0, Math.PI * 2); g.fill(); // 껍질 빛
        g.fillStyle = '#1e3410'; for (const [a, c] of [[4, -9], [5, -6], [2, -5], [3, -10]] as const) g.fillRect(X + a, Y + c, 1, 1); // 오돌토돌
        g.fillStyle = '#5a3a1a'; g.fillRect(X + 4, Y - 12, 1, 1); // 꼭지
        g.fillStyle = '#2e4a16'; g.beginPath(); g.ellipse(X - 3, Y - 4, 4, 3.2, -0.15, 0, Math.PI * 2); g.fill(); // 반 가른 아보카도: 껍질 테
        g.fillStyle = '#a8c852'; g.beginPath(); g.ellipse(X - 3, Y - 4.4, 3.3, 2.6, -0.15, 0, Math.PI * 2); g.fill(); // 속살 가장자리 (초록)
        g.fillStyle = '#e2e88a'; g.beginPath(); g.ellipse(X - 3, Y - 4.6, 2.5, 1.9, -0.15, 0, Math.PI * 2); g.fill(); // 속살 (연두)
        g.fillStyle = '#8a5428'; g.beginPath(); g.arc(X - 3, Y - 4.6, 1.5, 0, Math.PI * 2); g.fill(); g.fillStyle = '#c08048'; g.fillRect(X - 4, Y - 5.6, 1, 1); } // 씨 · 씨의 빛
      // 벽의 걸이: 프라이팬 · 국자
      { const [rx, ry] = P(i + 0.2, j + 0.04, h + 30), [rx2, ry2] = P(i1 - 0.2, j + 0.04, h + 30); g.strokeStyle = '#8a8478'; g.lineWidth = 1; g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx2, ry2); g.stroke();
        const [fx, fy] = P(i + 0.55, j + 0.04, h + 14); g.fillStyle = '#1a1a1c'; g.beginPath(); g.ellipse(fx, fy, 6, 6.5, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#2e2e32'; g.beginPath(); g.ellipse(fx - 1, fy - 1, 4, 4.5, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#4a4a4e'; g.fillRect(Math.round(fx) - 3, Math.round(fy) - 4, 2, 1);
        g.fillStyle = '#3a2a1e'; g.fillRect(Math.round(fx) - 1, Math.round(fy) - 15, 2, 9); // 손잡이 (위로)
        const [lx, ly] = P(i1 - 0.4, j + 0.04, h + 18); g.fillStyle = '#9a9ea2'; g.fillRect(Math.round(lx), Math.round(ly) - 10, 1, 10); g.beginPath(); g.ellipse(lx, ly + 1, 2.4, 2, 0, 0, Math.PI * 2); g.fill(); }
      break;
    }
    case 'chair': case 'stool': {
      // 43차: 상자 대신 진짜 의자 — 네 다리 · 앉는 판 · (의자는) 등받이. v=1은 등받이가 반대쪽
      const col = f.kind === 'stool' ? '#5a3a2a' : info.kind === 'myhome' || info.kind === 'furnshop' ? '#7a5638' : '#6a7a8a';
      for (const [x, y] of [[i + 0.27, j + 0.27], [i1 - 0.33, j + 0.27], [i + 0.27, j1 - 0.33], [i1 - 0.33, j1 - 0.33]]) B3(x, y, x + 0.06, y + 0.06, 0, h - 3, mixHex(col, '#000000', 0.25));
      box(i + 0.24, j + 0.24, i1 - 0.24, j1 - 0.24, h - 3, h, mixHex(col, '#ffffff', 0.2), col, mixHex(col, '#000000', 0.2));
      if (f.kind === 'chair') { const back = f.v === 1 ? j1 - 0.3 : j + 0.24; B3(i + 0.24, back, i1 - 0.24, back + 0.06, h, h + 13, col); }
      break;
    }
    case 'bench': B3(i + 0.05, j + 0.2, i1 - 0.05, j1 - 0.2, 0, h, '#6a7a8a'); break;
    case 'sofa': B3(i + 0.05, j + 0.05, i1 - 0.05, j1 - 0.05, 0, h, '#7a4a5a'); B3(i + 0.05, j + 0.05, i + 0.3, j1 - 0.05, h, h + 10, '#6a3a4a'); break;
    case 'bunk': {
      // 172차 호스텔 2층 침대: 짙은 쇠 기둥 넷 · 아래 칸 · 위 칸(앞 난간) · 흰 시트와 베개 · 칸마다 다른 담요 · 앞면 끝의 사다리 · 홀수 칸은 아래 칸 가림 천을 반쯤
      const long = w >= d; // true: 뒤 벽을 따라 i 쪽으로 길다 · false: 왼쪽 벽을 따라 j 쪽으로 길다
      const fr = '#3a424e', x0 = i + 0.07, x2 = i1 - 0.07, y0 = j + 0.07, y2 = j1 - 0.07, zl = 7, zu = h - 26;
      const post = (x: number, y: number) => B3(x - 0.045, y - 0.045, x + 0.045, y + 0.045, 0, h, fr);
      const BL = ['#3e5f86', '#8a3e3a', '#4f7448', '#b8862e', '#5a4a7a', '#2f6a6a'];
      post(x0 + 0.045, y0 + 0.045); post(x2 - 0.045, y0 + 0.045); post(x0 + 0.045, y2 - 0.045);
      const level = (z: number, k: number) => {
        B3(x0, y0, x2, y2, z, z + 2, '#6a5440'); // 받침 판
        box(x0 + 0.03, y0 + 0.03, x2 - 0.03, y2 - 0.03, z + 2, z + 6, '#f4f2ec', '#dedad2', '#cac6be'); // 매트리스 · 흰 시트
        if (long) B3(x0 + 0.1, y0 + 0.14, x0 + 0.48, y2 - 0.14, z + 6, z + 9, '#ffffff'); else B3(x0 + 0.14, y0 + 0.1, x2 - 0.14, y0 + 0.48, z + 6, z + 9, '#ffffff'); // 베개 (머리는 벽 쪽 끝)
        const col = BL[((f.v ?? 0) + k * 3) % BL.length], [ct, cl, cr] = tri(col);
        if (long) box(x0 + 0.6, y0 + 0.05, x2 - 0.05, y2 - 0.02, z + 6, z + 8, ct, cl, cr); else box(x0 + 0.05, y0 + 0.6, x2 - 0.02, y2 - 0.05, z + 6, z + 8, ct, cl, cr);
        // 담요 접힌 끝선
        if (long) poly([P(x0 + 0.6, y2 - 0.02, z + 8), P(x0 + 0.68, y2 - 0.02, z + 8), P(x0 + 0.68, y2 - 0.02, z + 6), P(x0 + 0.6, y2 - 0.02, z + 6)], mixHex(col, '#ffffff', 0.35));
      };
      level(zl, 0);
      if ((f.v ?? 0) % 2) { // 아래 칸 가림 천 (발 쪽 반)
        const cc = '#c8b89a';
        if (long) poly([P(x2 - 0.9, y2 + 0.01, zl + 6), P(x2 - 0.02, y2 + 0.01, zl + 6), P(x2 - 0.02, y2 + 0.01, zu - 1), P(x2 - 0.9, y2 + 0.01, zu - 1)], cc, 0.92);
        else poly([P(x2 + 0.01, y2 - 0.9, zl + 6), P(x2 + 0.01, y2 - 0.02, zl + 6), P(x2 + 0.01, y2 - 0.02, zu - 1), P(x2 + 0.01, y2 - 0.9, zu - 1)], cc, 0.92);
      }
      level(zu, 1);
      // 위 칸 앞 난간 (사다리 쪽 끝은 비운다)
      if (long) { B3(x0 + 0.05, y2 - 0.05, x2 - 0.5, y2 + 0.01, zu + 11, zu + 13, fr); for (const x of [x0 + 0.3, (x0 + x2) / 2 - 0.2]) B3(x - 0.03, y2 - 0.04, x + 0.03, y2 + 0.01, zu + 2, zu + 11, fr); }
      else { B3(x2 - 0.05, y0 + 0.05, x2 + 0.01, y2 - 0.5, zu + 11, zu + 13, fr); for (const y of [y0 + 0.3, (y0 + y2) / 2 - 0.2]) B3(x2 - 0.04, y - 0.03, x2 + 0.01, y + 0.03, zu + 2, zu + 11, fr); }
      post(x2 - 0.045, y2 - 0.045); // 맨 앞 기둥
      // 사다리: 앞 긴 면의 끝 — 두 줄 손잡이 · 가로대
      const rail = (a: number) => long ? B3(a - 0.02, y2 + 0.02, a + 0.02, y2 + 0.06, 0, zu + 13, '#5a6270') : B3(x2 + 0.02, a - 0.02, x2 + 0.06, a + 0.02, 0, zu + 13, '#5a6270');
      const la = long ? x2 - 0.42 : y2 - 0.42, lb = long ? x2 - 0.12 : y2 - 0.12;
      rail(la); rail(lb);
      for (let z = 6; z < zu + 10; z += 7) { if (long) poly([P(la, y2 + 0.05, z), P(lb, y2 + 0.05, z), P(lb, y2 + 0.05, z + 1.3), P(la, y2 + 0.05, z + 1.3)], '#7a828e'); else poly([P(x2 + 0.05, la, z), P(x2 + 0.05, lb, z), P(x2 + 0.05, lb, z + 1.3), P(x2 + 0.05, la, z + 1.3)], '#7a828e'); }
      break;
    }
    case 'backpack': {
      // 172차 배낭 (침대 곁 바닥): 색 천 몸통 · 덮개 · 앞주머니 · 위에 묶은 침낭
      const col = ['#c8582a', '#2e5a8a', '#4a6a3a', '#8a2e4a'][(f.v ?? 0) % 4], [ct, cl, cr] = tri(col);
      const cx = i + 0.5, cy = j + 0.5;
      box(cx - 0.22, cy - 0.15, cx + 0.22, cy + 0.15, 0, 14, ct, cl, cr);
      box(cx - 0.2, cy - 0.13, cx + 0.2, cy + 0.17, 11, 16, mixHex(col, '#000000', 0.08), mixHex(col, '#000000', 0.15), mixHex(col, '#000000', 0.3));
      poly([P(cx - 0.12, cy + 0.16, 3), P(cx + 0.12, cy + 0.16, 3), P(cx + 0.12, cy + 0.16, 9), P(cx - 0.12, cy + 0.16, 9)], mixHex(col, '#000000', 0.2));
      box(cx - 0.26, cy - 0.09, cx + 0.26, cy + 0.09, 16, 20, '#d8c8a0', '#c4b48c', '#a89874');
      break;
    }
    case 'cotbed': {
      // 251차 오두막의 1인용 간이 침대: 옹이 진 소나무 틀 · 얇은 매트 · 작은 베개 · 회색 모포 (v 1: 방금 일어난 듯 젖혀진 모포)
      const wood = '#c89a62', woodL = '#b0844e', woodR = '#946c3c';
      box(i + 0.06, j + 0.04, i1 - 0.06, j + 0.16, 0, h + 13, '#d4a86e', woodL, woodR); // 머리판
      for (const [x, y] of [[i + 0.08, j1 - 0.1], [i1 - 0.14, j1 - 0.1]] as const) box(x, y - 0.06, x + 0.06, y, 0, h - 5, wood, woodL, woodR); // 앞 다리
      box(i + 0.06, j + 0.14, i1 - 0.06, j1 - 0.06, h - 8, h - 4, wood, woodL, woodR); // 옆 틀
      { const [kx, ky] = P(i + 0.06, j + 1.4, h - 6); g.fillStyle = '#7a5630'; g.fillRect(Math.round(kx) - 1, Math.round(ky), 2, 1); } // 옹이
      box(i + 0.1, j + 0.16, i1 - 0.1, j1 - 0.1, h - 4, h, '#f2eee4', '#ddd8cc', '#c8c2b6'); // 얇은 매트
      box(i + 0.16, j + 0.24, i1 - 0.16, j + 0.62, h, h + 3, '#fbfaf6', '#e6e2da', '#d4d0c8'); // 작은 베개
      if (f.v === 1) { // 젖혀진 모포 (발치로 밀려 접혔다)
        poly([P(i + 0.1, j + 1.9, h + 1), P(i1 - 0.1, j + 1.75, h + 1), P(i1 - 0.1, j1 - 0.1, h + 1), P(i + 0.1, j1 - 0.1, h + 1)], '#8e9eae');
        poly([P(i + 0.1, j + 1.9, h + 1), P(i1 - 0.1, j + 1.75, h + 1), P(i1 - 0.1, j + 1.9, h + 4), P(i + 0.1, j + 2.05, h + 4)], '#a8b6c4');
        const [px, py] = P(i + 0.5, j + 0.42, h + 3); g.fillStyle = '#dcd8ce'; g.beginPath(); g.ellipse(px, py, 3, 1.5, 0, 0, Math.PI * 2); g.fill(); // 베개에 눌린 자국
      } else {
        poly([P(i + 0.1, j + 0.85, h + 1), P(i1 - 0.1, j + 0.85, h + 1), P(i1 - 0.1, j1 - 0.1, h + 1), P(i + 0.1, j1 - 0.1, h + 1)], '#8e9eae');
        poly([P(i + 0.1, j + 0.85, h + 1), P(i1 - 0.1, j + 0.85, h + 1), P(i1 - 0.1, j + 1.0, h + 2), P(i + 0.1, j + 1.0, h + 2)], '#c8d2dc'); // 접어 내린 홑청
        poly([P(i1 - 0.1, j + 0.85, h + 1), P(i1 - 0.02, j + 0.85, h - 6), P(i1 - 0.02, j1 - 0.1, h - 6), P(i1 - 0.1, j1 - 0.1, h + 1)], '#7a8a9a'); // 옆으로 늘어진 자락
      }
      break;
    }
    case 'bed': {
      B3(i + 0.05, j + 0.05, i1 - 0.05, j1 - 0.05, 0, h - 4, '#a8b0b4');
      box(i + 0.05, j + 0.05, i1 - 0.05, j1 - 0.05, h - 4, h, '#f4f4f0', '#dcdcd8', '#c8c8c4');
      B3(i + 0.15, j + 0.1, i1 - 0.15, j + 0.45, h, h + 3, '#ffffff');
      if (f.v === 1) { // 34차: 방금까지 누가 누워 있던 것처럼 젖혀진 담요 · 베개에 눌린 자국
        poly([P(i + 0.1, j + 0.9, h + 1), P(i1 - 0.1, j + 0.7, h + 1), P(i1 - 0.1, j1 - 0.1, h + 1), P(i + 0.1, j1 - 0.1, h + 1)], '#9ab8d8');
        poly([P(i + 0.1, j + 0.9, h + 1), P(i1 - 0.1, j + 0.7, h + 1), P(i1 - 0.1, j + 0.85, h + 3), P(i + 0.1, j + 1.05, h + 3)], '#b8d0e8');
        const [px, py] = P(i + 0.5, j + 0.28, h + 3); g.fillStyle = '#e0e0da'; g.beginPath(); g.ellipse(px, py, 4, 2, 0, 0, Math.PI * 2); g.fill();
      }
      poly([P(i1 + 0.05, j, 0), P(i1 + 0.05, j1, 0), P(i1 + 0.05, j1, 50), P(i1 + 0.05, j, 50)], '#9ac8c0', 0.5); // 커튼
      break;
    }
    case 'altar': {
      if (f.v === 1) { B3(i, j, i1, j1, 0, h, '#e8e2d4'); faceL(i + 0.2, i1 - 0.2, 4, h - 4, '#c9a23e'); B3(i + w / 2 - 0.1, j + 0.4, i + w / 2 + 0.1, j + 0.6, h, h + 12, '#c9a23e'); break; }
      if (f.v === 3) { B3(i, j, i1, j1, 0, h, '#4a4440'); faceL(i + 0.2, i1 - 0.2, 4, h - 4, '#2a2420'); for (let n = 0; n < 5; n++) { const [cx, cy] = P(i + 0.4 + n * 0.5, j + 0.5, h); g.fillStyle = '#efe6d0'; g.fillRect(Math.round(cx) - 1, Math.round(cy) - 7, 2, 7); g.fillStyle = '#ffc04a'; g.fillRect(Math.round(cx) - 1, Math.round(cy) - 10, 2, 3); } break; }
      if (f.v === 2) { B3(i, j, i1, j1, 0, h, '#c9822a'); box(i, j, i1, j1, h + 36, h + 40, '#e8a23a', '#c9822a', '#a8621a'); for (const [x, y] of [[i, j1], [i1, j1], [i1, j]] as const) poly([P(x - 0.03, y, h), P(x + 0.03, y, h), P(x + 0.03, y, h + 36), P(x - 0.03, y, h + 36)], '#c9a23e'); break; }
      // 불단: 붉은·금빛 계단 + 금빛 불상
      B3(i, j, i1, j1, 0, h * 0.5, '#a8282a'); B3(i + 0.3, j + 0.2, i1 - 0.3, j1 - 0.2, h * 0.5, h, '#c9a23e');
      const [bx, by] = P(i + w / 2, j + d / 2, h);
      g.fillStyle = '#d9b04a'; g.beginPath(); g.ellipse(bx, by - 8, 16, 9, 0, 0, Math.PI * 2); g.fill(); // 무릎
      g.fillStyle = '#e0b84e'; g.beginPath(); g.ellipse(bx, by - 26, 9, 15, 0, 0, Math.PI * 2); g.fill(); // 몸
      g.fillStyle = '#ecc866'; g.beginPath(); g.ellipse(bx, by - 46, 6, 7, 0, 0, Math.PI * 2); g.fill(); // 머리
      g.fillStyle = '#c9a23e'; g.fillRect(Math.round(bx) - 1, Math.round(by) - 58, 3, 6); // 육계
      g.fillStyle = '#f6e6a0'; g.globalAlpha = 0.25; g.beginPath(); g.ellipse(bx, by - 34, 22, 30, 0, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
      for (const x of [i + 0.3, i1 - 0.3]) { const [fx, fy] = P(x, j1 - 0.2, h * 0.5); g.fillStyle = '#f2a03a'; g.beginPath(); g.ellipse(fx, fy - 4, 4, 4, 0, 0, Math.PI * 2); g.fill(); }
      break;
    }
    case 'rgate': {
      // 환생의 문: 흰 대리석 기둥 둘과 둥근 아치, 금띠. 열린 문 안으로 아래 세상의 빛이 위로 비쳐 오른다.
      // 아치 위에는 루엔의 별 가시 후광과 같은 금빛 별
      const yz = j + 0.5, top = h - 16, spring = h - 40;
      const xa = i + 0.95, xb = i1 - 0.95, cxm = (xa + xb) / 2, rr = (xb - xa) / 2;
      // 문 안의 빛 (아래가 밝은 하늘빛 → 위로 흰빛)
      for (let n = 0; n < 14; n++) {
        const z0 = (n / 14) * spring, z1 = ((n + 1) / 14) * spring;
        poly([P(xa, yz, z0), P(xb, yz, z0), P(xb, yz, z1), P(xa, yz, z1)], mixHex('#9fc4ec', '#fffaf0', n / 13));
      }
      { const pts: Pt[] = [P(xa, yz, spring)]; for (let k = 0; k <= 12; k++) { const a = Math.PI - (k / 12) * Math.PI; pts.push(P(cxm + Math.cos(a) * rr, yz, spring + Math.sin(a) * (top - spring))); } pts.push(P(xb, yz, spring)); poly(pts, '#fffdf6'); }
      // 빛줄기와 반짝임
      for (let n = 0; n < 5; n++) { const x = xa + 0.25 + n * ((xb - xa - 0.5) / 4); poly([P(x - 0.04, yz, 0), P(x + 0.04, yz, 0), P(x + 0.02, yz, spring - 6), P(x - 0.02, yz, spring - 6)], '#ffffff', 0.55); }
      for (let n = 0; n < 9; n++) { const [sx, sy] = P(xa + ((n * 37) % 10) / 10 * (xb - xa), yz, 8 + ((n * 23) % 9) * 6); g.fillStyle = '#ffffff'; g.fillRect(Math.round(sx), Math.round(sy), 1, 1); g.fillRect(Math.round(sx) - 1, Math.round(sy), 3, 1); g.fillRect(Math.round(sx), Math.round(sy) - 1, 1, 3); }
      // 아치 테 (문 둘레 대리석) — 앞면만
      { const outer: Pt[] = []; const inner: Pt[] = []; for (let k = 0; k <= 12; k++) { const a = Math.PI - (k / 12) * Math.PI; outer.push(P(cxm + Math.cos(a) * (rr + 0.18), j1, spring + Math.sin(a) * (top - spring + 6))); inner.push(P(cxm + Math.cos(a) * rr, j1, spring + Math.sin(a) * (top - spring))); } poly([...outer, ...inner.reverse()], '#ece6d8'); }
      // 기둥 (받침·몸·머리)
      for (const x0 of [i + 0.1, i1 - 0.9]) {
        B3(x0 - 0.05, j + 0.05, x0 + 0.85, j1 - 0.05, 0, 8, '#e2dccf');
        B3(x0 + 0.08, j + 0.15, x0 + 0.72, j1 - 0.15, 8, top, '#f4f0e8');
        for (let q = 0; q < 3; q++) faceL(x0 + 0.18 + q * 0.2, x0 + 0.22 + q * 0.2, 12, top - 4, '#ddd7ca');
        B3(x0 - 0.05, j + 0.05, x0 + 0.85, j1 - 0.05, top - 6, top, '#d9b44a');
      }
      // 상인방과 금띠, 위의 별
      B3(i, j + 0.05, i1, j1 - 0.05, top, h, '#f2eee6');
      faceL(i + 0.1, i1 - 0.1, top + 5, top + 8, '#c9a23e');
      { const [sx, sy] = P(i + w / 2, j1, h + 20);
        g.fillStyle = '#fff4c8'; g.globalAlpha = 0.35; g.beginPath(); g.ellipse(sx, sy, 24, 24, 0, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
        g.strokeStyle = '#d9b44a'; g.lineWidth = 2;
        for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2 + Math.PI / 8, L2 = k % 2 ? 11 : 18; g.beginPath(); g.moveTo(sx + Math.cos(a) * 5, sy + Math.sin(a) * 5); g.lineTo(sx + Math.cos(a) * L2, sy + Math.sin(a) * L2); g.stroke(); }
        g.fillStyle = '#f2d27a'; g.beginPath(); g.ellipse(sx, sy, 5, 5, 0, 0, Math.PI * 2); g.fill(); }
      break;
    }
    case 'cpillar': {
      // 등불 기둥: 구름 받침 위 흰 기둥, 금빛 머리, 위에 작은 등불 (루엔의 등불과 같은 빛)
      B3(i + 0.22, j + 0.22, i1 - 0.22, j1 - 0.22, 0, h, '#f4f0e8');
      faceL(i + 0.3, i + 0.34, 6, h - 6, '#ddd7ca'); faceL(i + 0.6, i + 0.64, 6, h - 6, '#ddd7ca');
      B3(i + 0.12, j + 0.12, i1 - 0.12, j1 - 0.12, h - 5, h, '#d9b44a');
      const [lx, ly] = P(i + 0.5, j + 0.5, h);
      g.fillStyle = '#fff2c0'; g.globalAlpha = 0.3; g.beginPath(); g.ellipse(lx, ly - 12, 18, 18, 0, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
      g.fillStyle = '#c9a23e'; g.fillRect(Math.round(lx) - 5, Math.round(ly) - 4, 10, 3);
      g.fillStyle = '#fff6d8'; g.fillRect(Math.round(lx) - 4, Math.round(ly) - 17, 8, 13);
      g.fillStyle = '#f2c85a'; g.fillRect(Math.round(lx) - 2, Math.round(ly) - 13, 4, 6);
      g.fillStyle = '#c9a23e'; g.fillRect(Math.round(lx) - 5, Math.round(ly) - 19, 10, 2); g.fillRect(Math.round(lx) - 1, Math.round(ly) - 22, 2, 3);
      { const [bx, by] = P(i + 0.5, j + 0.5, 0); cloudPuff(g, bx - 6, by + 2, 11, 0.95); cloudPuff(g, bx + 8, by + 4, 9, 0.95); }
      break;
    }
    case 'cbench': B3(i + 0.05, j + 0.2, i1 - 0.05, j1 - 0.2, 6, h, '#f2eee6'); for (const x of [i + 0.15, i1 - 0.45]) B3(x, j + 0.25, x + 0.3, j1 - 0.25, 0, 6, '#d9d2c4'); faceL(i + 0.1, i1 - 0.1, h - 2, h, '#d9b44a'); break;
    case 'ledgerdesk': {
      // 검붉은 책상, 펼친 장부와 깃펜, 쌓인 노전, 앞판의 금 테
      box(i + 0.05, j + 0.1, i1 - 0.05, j1 - 0.1, 0, h, '#4a1e16', '#3a1410', '#2a0e0a');
      faceL(i + 0.15, i1 - 0.15, h - 6, h - 4, '#c9a23e'); faceL(i + 0.15, i1 - 0.15, 4, 6, '#c9a23e');
      box(i + 0.6, j + 0.25, i + 1.6, j + 0.75, h, h + 2, '#efe6cc', '#d8ccaa', '#c8b898'); // 펼친 장부
      { const [lx, ly] = P(i + 1.1, j + 0.5, h + 2); g.fillStyle = '#b8a888'; g.fillRect(Math.round(lx), Math.round(ly) - 4, 1, 8); g.fillStyle = '#5a3a2a'; for (let n = 0; n < 4; n++) g.fillRect(Math.round(lx) - 12 + n * 2, Math.round(ly) - 3 + n, 8, 1); }
      { const [qx, qy] = P(i + 1.55, j + 0.4, h + 2); g.strokeStyle = '#f2ece0'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(qx, qy); g.lineTo(qx + 6, qy - 12); g.stroke(); }
      for (let n = 0; n < 3; n++) for (let m = 0; m < 3 + n; m++) { const [cx, cy] = P(i1 - 0.9 + n * 0.22, j + 0.5, h + m * 2); g.fillStyle = m % 2 ? '#e8c86a' : '#c9a23e'; g.fillRect(Math.round(cx) - 3, Math.round(cy) - 1, 6, 2); }
      break;
    }
    case 'ledgers': {
      // 장부 서가: 검은 나무 칸마다 붉은·갈색 장부 등, 금 띠, 사슬로 묶은 칸
      B3(i, j, i1, j1, 0, h, '#2a1612');
      const spine = ['#6a1a14', '#4a2a1a', '#7a3a1a', '#3a1a14', '#8a2a1a'];
      for (let z = 6; z < h - 4; z += 12) {
        for (let x = i + 0.05; x < i1 - 0.1; x += 0.14) { faceL(x, x + 0.11, z, z + 9 - (Math.floor(x * 31) % 3), spine[Math.floor(x * 17 + z) % 5]); faceL(x, x + 0.11, z + 6, z + 6.8, '#c9a23e'); }
        faceL(i, i1, z - 1.5, z, '#1a0c0a');
      }
      for (const x of [i + w * 0.3, i + w * 0.72]) for (let z = 10; z < h - 8; z += 3) faceL(x, x + 0.04, z, z + 2, '#7a7670');
      break;
    }
    case 'lawdesk': {
      // 125차 변호사의 책상: 짙은 호두나무 · 앞판 판넬 둘과 놋쇠 띠 · 초록 가죽 상판 · 초록 갓 은행 등 · 색 띠를 붙인 사건 서류철 더미 ·
      //   작은 놋쇠 저울 · 만년필과 펼친 서면 · 앞쪽 끝 놋쇠 명패
      box(i + 0.05, j + 0.08, i1 - 0.05, j1 - 0.08, 0, h - 2, '#4a2c1c', '#381e12', '#2a160c');
      box(i, j + 0.02, i1, j1 - 0.02, h - 2, h, '#5a3624', '#442618', '#331c10');
      faceL(i + 0.12, i1 - 0.12, h - 6, h - 5, '#b8902e'); faceL(i + 0.12, i1 - 0.12, 3, 4, '#8a6a22');
      for (let x = i + 0.35; x < i1 - 0.5; x += 1.15) { faceL(x, x + 0.85, 7, h - 9, '#3a2014'); faceL(x + 0.06, x + 0.79, 8, h - 10, '#48281a'); }
      box(i + 0.35, j + 0.2, i1 - 0.35, j1 - 0.2, h, h + 0.6, '#2a4632', '#203828', '#182c1e'); // 초록 가죽 상판
      { const [lx, ly] = P(i + 0.7, j + 0.45, h); g.fillStyle = '#b8902e'; g.fillRect(Math.round(lx) - 3, Math.round(ly) - 1, 6, 2); g.fillRect(Math.round(lx), Math.round(ly) - 14, 1, 13);
        if (night) { g.fillStyle = 'rgba(255,220,140,0.28)'; g.beginPath(); g.ellipse(lx, ly - 2, 14, 5, 0, 0, Math.PI * 2); g.fill(); }
        g.fillStyle = '#1e5a3a'; g.beginPath(); g.ellipse(lx, ly - 16, 7, 3, 0, Math.PI, 0); g.fill(); g.fillRect(Math.round(lx) - 7, Math.round(ly) - 16, 14, 2);
        g.fillStyle = '#3a8a5a'; g.fillRect(Math.round(lx) - 5, Math.round(ly) - 18, 6, 1); if (night) { g.fillStyle = '#ffe9a8'; g.fillRect(Math.round(lx) - 5, Math.round(ly) - 14, 10, 1); } }
      // 사건 서류철 더미 (마닐라 봉투 · 색 띠)
      { const tabs = ['#c83a3a', '#2a6ab0', '#e0b440', '#3a8a5a', '#c83a3a'];
        for (let n = 0; n < 5; n++) { const z0 = h + 0.6 + n * 1.6; box(i + 1.45 + (n % 2) * 0.04, j + 0.28, i + 2.25 + (n % 2) * 0.04, j + 0.72, z0, z0 + 1.5, '#e2d2a6', '#c8b88a', '#b8a878'); const [tx, ty] = P(i + 2.27 + (n % 2) * 0.04, j + 0.5, z0 + 0.8); g.fillStyle = tabs[n]; g.fillRect(Math.round(tx), Math.round(ty) - 1, 2, 2); } }
      // 작은 놋쇠 저울
      { const [cx, cy] = P(i1 - 1.5, j + 0.5, h + 0.6); g.fillStyle = '#8a6a22'; g.fillRect(Math.round(cx) - 4, Math.round(cy) - 1, 8, 2); g.fillStyle = '#c9a23e'; g.fillRect(Math.round(cx), Math.round(cy) - 15, 1, 14);
        g.strokeStyle = '#e0b84e'; g.lineWidth = 1; g.beginPath(); g.moveTo(cx - 8, cy - 13); g.lineTo(cx + 9, cy - 15); g.stroke();
        for (const [dx, dy] of [[-8, -13], [9, -15]]) { g.beginPath(); g.moveTo(cx + dx, cy + dy); g.lineTo(cx + dx - 2, cy + dy + 6); g.moveTo(cx + dx, cy + dy); g.lineTo(cx + dx + 2, cy + dy + 6); g.stroke(); g.fillStyle = '#d8b048'; g.beginPath(); g.ellipse(cx + dx, cy + dy + 6.5, 3.2, 1.2, 0, 0, Math.PI * 2); g.fill(); }
        g.fillStyle = '#f0d070'; g.beginPath(); g.arc(cx + 0.5, cy - 16, 1.4, 0, Math.PI * 2); g.fill(); }
      // 펼친 서면과 만년필
      box(i + 2.55, j + 0.32, i + 3.25, j + 0.78, h + 0.6, h + 1, '#f6f2e8', '#e2dccc', '#d2cab8');
      for (let n = 0; n < 4; n++) poly([P(i + 2.62, j + 0.4 + n * 0.08, h + 1.05), P(i + 3.15, j + 0.4 + n * 0.08, h + 1.05), P(i + 3.15, j + 0.415 + n * 0.08, h + 1.05), P(i + 2.62, j + 0.415 + n * 0.08, h + 1.05)], '#8a8478');
      { const [ax, ay] = P(i + 3.0, j + 0.7, h + 1.2); g.strokeStyle = '#141214'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(ax - 4, ay + 1); g.lineTo(ax + 4, ay - 2); g.stroke(); g.fillStyle = '#d8b048'; g.fillRect(Math.round(ax) + 3, Math.round(ay) - 3, 2, 1); }
      // 앞쪽 놋쇠 명패
      { const [nx, ny] = P(i + w / 2, j1 - 0.25, h + 0.6); g.fillStyle = '#2a1a12'; g.fillRect(Math.round(nx) - 9, Math.round(ny) - 4, 18, 4); g.fillStyle = '#d8b048'; g.fillRect(Math.round(nx) - 8, Math.round(ny) - 5, 16, 3); g.fillStyle = '#6a4a1a'; g.fillRect(Math.round(nx) - 6, Math.round(ny) - 4, 12, 1); }
      break;
    }
    case 'pgwall': {
      // 248차 테메나크 문장 판: 짙은 남색 판넬 · 은빛 테 · 가운데 방패(위 둥근 어깨 · 아래 뾰족) 속 왕관 모양 세 뿔 · 아래 은빛 글자 TEMENARK (277차 이름 바꿈) · 판 위 아래 숨은 빛
      const y = j + 0.16;
      poly([P(i + 0.05, y, 6), P(i1 - 0.05, y, 6), P(i1 - 0.05, y, h), P(i + 0.05, y, h)], '#141a26');
      poly([P(i + 0.12, y + 0.004, 9), P(i1 - 0.12, y + 0.004, 9), P(i1 - 0.12, y + 0.004, h - 3), P(i + 0.12, y + 0.004, h - 3)], '#1c2434');
      for (const z of [9, h - 4]) poly([P(i + 0.12, y + 0.006, z), P(i1 - 0.12, y + 0.006, z), P(i1 - 0.12, y + 0.006, z + 1.2), P(i + 0.12, y + 0.006, z + 1.2)], '#c9ced8');
      // 위 · 아래 숨은 빛
      poly([P(i + 0.2, y + 0.008, h - 10), P(i1 - 0.2, y + 0.008, h - 10), P(i1 - 0.2, y + 0.008, h - 4), P(i + 0.2, y + 0.008, h - 4)], '#7ab0ff', 0.12);
      const [cx, cy] = P(i + w / 2, y + 0.01, 30 + (h - 30) * 0.5);
      const sh = (s0: number, col: string) => { g.fillStyle = col; g.beginPath(); g.moveTo(cx - 14 * s0, cy - 14 * s0); g.quadraticCurveTo(cx, cy - 19 * s0, cx + 14 * s0, cy - 14 * s0); g.lineTo(cx + 13 * s0, cy + 2 * s0); g.quadraticCurveTo(cx + 9 * s0, cy + 14 * s0, cx, cy + 20 * s0); g.quadraticCurveTo(cx - 9 * s0, cy + 14 * s0, cx - 13 * s0, cy + 2 * s0); g.closePath(); g.fill(); };
      sh(1.08, '#e4e8ee'); sh(1, '#2a3a5e'); sh(0.82, '#1a2440');
      g.fillStyle = '#e4e8ee'; // 왕관 세 뿔 · 띠
      g.beginPath(); g.moveTo(cx - 8, cy + 1); g.lineTo(cx - 8, cy - 7); g.lineTo(cx - 4, cy - 2); g.lineTo(cx, cy - 10); g.lineTo(cx + 4, cy - 2); g.lineTo(cx + 8, cy - 7); g.lineTo(cx + 8, cy + 1); g.closePath(); g.fill();
      g.fillRect(Math.round(cx) - 8, Math.round(cy) + 3, 16, 2);
      g.fillStyle = '#7ab0ff'; g.fillRect(Math.round(cx) - 1, Math.round(cy) - 12, 2, 2);
      { const [tx, ty] = P(i + w / 2, y + 0.01, 19); g.save(); g.translate(tx, ty); g.transform(1, 0.5, 0, 1, 0, 0); g.fillStyle = '#e4e8ee'; g.font = '700 8px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('T E M E N A R K', 0, 0); g.restore(); }
      break;
    }
    case 'pgdesk': {
      // 248차 접수대: 짙은 남색 몸통 · 은빛 상판 · 앞면 가운데 작은 방패 · 모니터 둘 · 출입증 꽂이
      box(i, j + 0.15, i1, j1 - 0.1, 0, h - 3, '#2a3446', '#1c2434', '#141a26');
      box(i - 0.04, j + 0.1, i1 + 0.04, j1 - 0.05, h - 3, h, '#d8dde6', '#a8aeb8', '#8a909a');
      poly([P(i + 0.1, j1 - 0.1, 4), P(i1 - 0.1, j1 - 0.1, 4), P(i1 - 0.1, j1 - 0.1, 6), P(i + 0.1, j1 - 0.1, 6)], '#7ab0ff', 0.35);
      { const [fx, fy] = P(i + w / 2, j1 - 0.1, h * 0.55); g.fillStyle = '#c9ced8'; g.beginPath(); g.moveTo(fx - 4, fy - 4); g.lineTo(fx + 4, fy - 4); g.lineTo(fx + 4, fy); g.lineTo(fx, fy + 5); g.lineTo(fx - 4, fy); g.closePath(); g.fill(); }
      for (const q of [0.25, 0.7]) { const a = i + w * q; box(a, j + 0.2, a + 0.5, j + 0.28, h, h + 12, '#0e1218', '#1a2030', '#0a0e14'); poly([P(a + 0.04, j + 0.29, h + 2), P(a + 0.46, j + 0.29, h + 2), P(a + 0.46, j + 0.29, h + 11), P(a + 0.04, j + 0.29, h + 11)], '#3a6aa8', 0.8); }
      box(i + w * 0.5 - 0.15, j + 0.45, i + w * 0.5 + 0.15, j + 0.6, h, h + 3, '#e8e8ea', '#b8b8bc', '#9a9aa0');
      break;
    }
    case 'pgcctv': {
      // 248차 관제 화면 벽: 3×2 화면(거리 · 골목 · 문 앞을 비추는 흐린 회색 장면, 녹화 중 붉은 점) · 아래 낮은 장비 선반
      const y = j + 0.16;
      box(i + 0.05, j + 0.1, i1 - 0.05, j + 0.6, 0, 20, '#2a2e36', '#1e2228', '#14181e');
      poly([P(i + 0.05, y, 22), P(i1 - 0.05, y, 22), P(i1 - 0.05, y, h), P(i + 0.05, y, h)], '#0a0c10');
      const cw = (w - 0.3) / 3, chh = (h - 26) / 2;
      for (let r = 0; r < 2; r++) for (let c2 = 0; c2 < 3; c2++) {
        const a = i + 0.15 + c2 * cw, z0 = 24 + r * chh;
        const tone = ['#5a6a72', '#4a5862', '#66747a', '#52606a', '#5e6c70', '#48565e'][(r * 3 + c2 + (f.v ?? 0)) % 6];
        poly([P(a + 0.04, y + 0.005, z0 + 1), P(a + cw - 0.04, y + 0.005, z0 + 1), P(a + cw - 0.04, y + 0.005, z0 + chh - 1), P(a + 0.04, y + 0.005, z0 + chh - 1)], tone);
        poly([P(a + 0.1, y + 0.008, z0 + 2), P(a + cw * 0.6, y + 0.008, z0 + 2), P(a + cw * 0.45, y + 0.008, z0 + chh * 0.55), P(a + 0.2, y + 0.008, z0 + chh * 0.55)], '#3a464e', 0.8); // 길
        poly([P(a + cw * 0.62, y + 0.008, z0 + 2), P(a + cw - 0.1, y + 0.008, z0 + 2), P(a + cw - 0.1, y + 0.008, z0 + chh * 0.8), P(a + cw * 0.62, y + 0.008, z0 + chh * 0.8)], '#2e3a42', 0.9); // 건물
        const [rx, ry] = P(a + cw - 0.14, y + 0.01, z0 + chh - 3); g.fillStyle = '#ff4a3a'; g.fillRect(Math.round(rx), Math.round(ry), 2, 2);
      }
      break;
    }
    case 'pglockers': {
      // 248차 철제 사물함 줄 (왼쪽 벽 · 오른쪽을 본다): 칸마다 문 · 환기 틈 셋 · 손잡이 · 이름표
      box(i + 0.05, j, i1 - 0.15, j1, 0, h, '#8a929e', '#6a727e', '#5a626e');
      const n = Math.max(1, Math.round(d));
      for (let k = 0; k < n; k++) {
        const a = j + k * (d / n) + 0.05, b2 = j + (k + 1) * (d / n) - 0.05;
        poly([P(i1 - 0.149, a, 2), P(i1 - 0.149, b2, 2), P(i1 - 0.149, b2, h - 2), P(i1 - 0.149, a, h - 2)], k % 2 ? '#7a828e' : '#828a96');
        for (const z of [h - 8, h - 11, h - 14]) poly([P(i1 - 0.148, a + 0.15, z), P(i1 - 0.148, b2 - 0.15, z), P(i1 - 0.148, b2 - 0.15, z + 1), P(i1 - 0.148, a + 0.15, z + 1)], '#3a404a');
        const [hx, hy] = P(i1 - 0.147, b2 - 0.2, h * 0.5); g.fillStyle = '#d8dde6'; g.fillRect(Math.round(hx), Math.round(hy) - 3, 1.5, 6);
        poly([P(i1 - 0.148, a + 0.25, h - 20), P(i1 - 0.148, b2 - 0.25, h - 20), P(i1 - 0.148, b2 - 0.25, h - 17), P(i1 - 0.148, a + 0.25, h - 17)], '#e8e4d8');
      }
      break;
    }
    case 'lawcrest': {
      // 125차 법률사무소 뒤 벽 한가운데: 낮은 호두나무 장 위에 짙은 판넬 · 놋쇠 정의의 저울 문장(월계수 가지 둘) · 아래 놋쇠 띠
      const y = j + 0.18;
      box(i + 0.08, j + 0.1, i1 - 0.08, j1 - 0.25, 0, 22, '#5a3624', '#442618', '#331c10');
      faceL(i + 0.15, i1 - 0.15, 18, 19, '#b8902e');
      for (let x = i + 0.25; x < i1 - 0.4; x += 0.95) faceL(x, x + 0.75, 4, 16, '#3e2216');
      poly([P(i + 0.25, y, 28), P(i1 - 0.25, y, 28), P(i1 - 0.25, y, h), P(i + 0.25, y, h)], '#3a2218');
      poly([P(i + 0.35, y + 0.005, 30), P(i1 - 0.35, y + 0.005, 30), P(i1 - 0.35, y + 0.005, h - 2), P(i + 0.35, y + 0.005, h - 2)], '#4a2c1e');
      poly([P(i + 0.35, y + 0.01, 30), P(i1 - 0.35, y + 0.01, 30), P(i1 - 0.35, y + 0.01, 31), P(i + 0.35, y + 0.01, 31)], '#c9a23e');
      poly([P(i + 0.35, y + 0.01, h - 3), P(i1 - 0.35, y + 0.01, h - 3), P(i1 - 0.35, y + 0.01, h - 2), P(i + 0.35, y + 0.01, h - 2)], '#c9a23e');
      const [cx, cy] = P(i + w / 2, y + 0.02, 30 + (h - 32) * 0.55);
      // 월계수 가지
      g.strokeStyle = '#a8862a'; g.lineWidth = 1.2;
      for (const sd of [-1, 1]) { g.beginPath(); g.arc(cx, cy + 2, 15, sd < 0 ? Math.PI * 0.55 : Math.PI * 0.12, sd < 0 ? Math.PI * 0.88 : Math.PI * 0.45); g.stroke();
        for (let n = 0; n < 5; n++) { const a = (sd < 0 ? Math.PI * 0.58 : Math.PI * 0.42) + sd * -n * 0.07 * Math.PI; const lx = cx + Math.cos(a) * 15, ly = cy + 2 + Math.sin(a) * 15; g.fillStyle = n % 2 ? '#c9a23e' : '#a8862a'; g.beginPath(); g.ellipse(lx, ly, 2.6, 1.2, a + Math.PI / 2, 0, Math.PI * 2); g.fill(); } }
      // 저울: 기둥 · 가로대 · 두 접시
      g.fillStyle = '#c9a23e'; g.fillRect(Math.round(cx) - 1, Math.round(cy) - 14, 2, 22); g.fillRect(Math.round(cx) - 5, Math.round(cy) + 8, 10, 2);
      g.fillStyle = '#f0d070'; g.fillRect(Math.round(cx) - 1, Math.round(cy) - 14, 1, 22);
      g.strokeStyle = '#e0b84e'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx - 12, cy - 10); g.lineTo(cx + 12, cy - 10); g.stroke();
      for (const dx of [-12, 12]) { g.lineWidth = 0.8; g.beginPath(); g.moveTo(cx + dx, cy - 10); g.lineTo(cx + dx - 3, cy - 2); g.moveTo(cx + dx, cy - 10); g.lineTo(cx + dx + 3, cy - 2); g.stroke(); g.fillStyle = '#d8b048'; g.beginPath(); g.ellipse(cx + dx, cy - 1.5, 4.5, 1.6, 0, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = '#f0d070'; g.beginPath(); g.arc(cx, cy - 15, 2, 0, Math.PI * 2); g.fill();
      if (night) { const gl = g.createRadialGradient(cx, cy, 2, cx, cy, 26); gl.addColorStop(0, 'rgba(255,220,140,0.18)'); gl.addColorStop(1, 'rgba(255,220,140,0)'); g.fillStyle = gl; g.fillRect(cx - 26, cy - 26, 52, 52); }
      break;
    }
    case 'bossdesk': {
      // 100차 간판 없는 사무실 두목의 책상: 짙은 호두나무 · 앞판 놋쇠 띠와 판넬 · 초록 가죽 상판 · 초록 갓 은행 등 · 검은 다이얼 전화 ·
      //   유리 재떨이의 시가(가는 연기) · 띠를 두른 돈다발 · 서류철
      box(i + 0.05, j + 0.08, i1 - 0.05, j1 - 0.08, 0, h - 2, '#4e2e1e', '#3a2014', '#2a160e');
      box(i, j + 0.02, i1, j1 - 0.02, h - 2, h, '#5e3826', '#46281a', '#341c12');
      faceL(i + 0.12, i1 - 0.12, h - 6, h - 5, '#b8902e'); faceL(i + 0.12, i1 - 0.12, 3, 4, '#8a6a22');
      for (let x = i + 0.35; x < i1 - 0.5; x += 1.15) { faceL(x, x + 0.85, 7, h - 9, '#3e2216'); faceL(x + 0.05, x + 0.8, 8, h - 10, '#4a2a1a'); const [kx, ky] = P(x + 0.42, j1, h - 13); g.fillStyle = '#d8b44a'; g.fillRect(Math.round(kx), Math.round(ky), 2, 1); }
      box(i + 0.35, j + 0.2, i1 - 0.35, j1 - 0.2, h, h + 0.6, '#2e4a34', '#22382a', '#1a2c20'); // 초록 가죽 상판
      // 은행 등 (오른쪽): 놋쇠 기둥 · 초록 유리 갓 · 밤이면 아래로 노란 빛
      { const [lx, ly] = P(i1 - 0.7, j + 0.45, h); g.fillStyle = '#b8902e'; g.fillRect(Math.round(lx) - 3, Math.round(ly) - 1, 6, 2); g.fillRect(Math.round(lx), Math.round(ly) - 14, 1, 13);
        if (night) { g.fillStyle = 'rgba(255,220,140,0.28)'; g.beginPath(); g.ellipse(lx, ly - 2, 14, 5, 0, 0, Math.PI * 2); g.fill(); }
        g.fillStyle = '#1e5a3a'; g.beginPath(); g.ellipse(lx, ly - 16, 7, 3, 0, Math.PI, 0); g.fill(); g.fillRect(Math.round(lx) - 7, Math.round(ly) - 16, 14, 2);
        g.fillStyle = '#3a8a5a'; g.fillRect(Math.round(lx) - 5, Math.round(ly) - 18, 6, 1); if (night) { g.fillStyle = '#ffe9a8'; g.fillRect(Math.round(lx) - 5, Math.round(ly) - 14, 10, 1); } }
      // 다이얼 전화 (왼쪽)
      { const [px, py] = P(i + 0.75, j + 0.5, h + 0.6); g.fillStyle = '#141214'; g.beginPath(); g.ellipse(px, py - 2, 6, 3, 0, 0, Math.PI * 2); g.fill(); g.fillRect(Math.round(px) - 6, Math.round(py) - 3, 12, 3);
        g.fillStyle = '#2a2628'; g.fillRect(Math.round(px) - 7, Math.round(py) - 7, 14, 3); g.fillStyle = '#e8e0cc'; g.beginPath(); g.arc(px, py - 2, 2, 0, Math.PI * 2); g.fill(); }
      // 돈다발 셋 (띠)
      for (let n = 0; n < 3; n++) { const [mx, my] = P(i + 1.5 + n * 0.2, j + 0.55 - n * 0.06, h + 0.6 + n * 2); g.fillStyle = '#6a8a5a'; g.fillRect(Math.round(mx) - 5, Math.round(my) - 3, 10, 3); g.fillStyle = '#8aa878'; g.fillRect(Math.round(mx) - 5, Math.round(my) - 3, 10, 1); g.fillStyle = '#f2ead6'; g.fillRect(Math.round(mx) - 1, Math.round(my) - 3, 2, 3); }
      // 서류철
      box(i + 2.3, j + 0.3, i + 2.9, j + 0.75, h + 0.6, h + 2, '#d8ccaa', '#c0b490', '#a89c78');
      // 유리 재떨이와 시가 · 가는 연기
      { const [ax, ay] = P(i1 - 1.5, j + 0.6, h + 0.6); g.fillStyle = 'rgba(200,220,230,0.55)'; g.beginPath(); g.ellipse(ax, ay - 1, 5, 2.2, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#5a3a22'; g.fillRect(Math.round(ax) - 1, Math.round(ay) - 3, 8, 2); g.fillStyle = '#e86a2a'; g.fillRect(Math.round(ax) + 7, Math.round(ay) - 3, 1, 2);
        g.strokeStyle = 'rgba(220,220,224,0.45)'; g.lineWidth = 1; g.beginPath(); g.moveTo(ax + 7.5, ay - 4); g.bezierCurveTo(ax + 4, ay - 10, ax + 11, ay - 14, ax + 7, ay - 21); g.stroke(); }
      break;
    }
    case 'lotuspond': {
      // 100차 법당 안 작은 연못: 붉은 칠 나무 둘레 · 검푸른 물 · 연잎과 연꽃 · 물 위 등불을 띄우는 곳 (등불은 장면이 따로 띄운다)
      const rim = '#7a2a22', rimTop = '#a8463a';
      box(i + 0.05, j + 0.05, i1 - 0.05, j1 - 0.05, 0, h, rimTop, rim, mixHex(rim, '#000000', 0.25));
      poly([P(i + 0.22, j + 0.22, h + 0.2), P(i1 - 0.22, j + 0.22, h + 0.2), P(i1 - 0.22, j1 - 0.22, h + 0.2), P(i + 0.22, j1 - 0.22, h + 0.2)], night ? '#0e1e2a' : '#1e3a4a');
      poly([P(i + 0.3, j + 0.3, h + 0.3), P(i1 - 0.5, j + 0.3, h + 0.3), P(i1 - 0.5, j + 0.6, h + 0.3), P(i + 0.3, j + 0.6, h + 0.3)], night ? 'rgba(90,140,170,0.25)' : 'rgba(150,200,220,0.3)'); // 물빛
      for (const [lx, ly, r0] of [[0.45, 0.55, 5], [1.3, 0.9, 4], [0.8, 1.45, 4.5], [1.55, 1.5, 3.5]] as const) {
        if (i + lx > i1 - 0.2 || j + ly > j1 - 0.2) continue;
        const [x, y] = P(i + lx, j + ly, h + 0.4); g.fillStyle = '#3a6a3a'; g.beginPath(); g.ellipse(x, y, r0, r0 * 0.5, 0, 0.3, Math.PI * 2 - 0.2); g.fill(); g.fillStyle = '#5a8a4a'; g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 2, 1);
      }
      for (const [lx, ly] of [[0.6, 1.1], [1.45, 0.55]] as const) { const [x, y] = P(i + lx, j + ly, h + 0.4); g.fillStyle = '#f2b8c8'; g.beginPath(); g.ellipse(x, y - 3, 3, 2.4, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#e8869e'; g.fillRect(Math.round(x) - 1, Math.round(y) - 6, 2, 3); g.fillStyle = '#ffe6a0'; g.fillRect(Math.round(x), Math.round(y) - 3, 1, 1); }
      break;
    }
    case 'safe': {
      // 쇠 금고: 리벳, 금 자물쇠
      box(i + 0.1, j + 0.1, i1 - 0.1, j1 - 0.1, 0, h, '#5a5652', '#3a3632', '#2a2622');
      faceL(i + 0.18, i1 - 0.18, 4, h - 4, '#2e2a26');
      for (const z of [6, h - 8]) for (const x of [i + 0.22, i1 - 0.26]) faceL(x, x + 0.04, z, z + 2, '#8a8680');
      { const [sx, sy] = P(i + 0.5, j1 - 0.1, h * 0.55); g.fillStyle = '#c9a23e'; g.beginPath(); g.arc(sx, sy, 5, 0, Math.PI * 2); g.fill(); g.fillStyle = '#2a2622'; g.beginPath(); g.arc(sx, sy, 2, 0, Math.PI * 2); g.fill(); g.fillStyle = '#e8c86a'; g.fillRect(Math.round(sx) - 1, Math.round(sy) - 7, 2, 3); }
      break;
    }
    case 'coinsacks': {
      // 노전 자루: 묶인 삼베 자루와 흘러나온 동전
      for (let n = 0; n < (f.v === 1 ? 3 : 2); n++) {
        const [cx, cy] = P(i + 0.3 + n * 0.25, j + 0.5 + (n % 2) * 0.15, 0);
        g.fillStyle = '#8a6a42'; g.beginPath(); g.ellipse(cx, cy - 7, 8, 8, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#a8865a'; g.beginPath(); g.ellipse(cx - 2, cy - 9, 4, 4, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#5a3a22'; g.fillRect(Math.round(cx) - 3, Math.round(cy) - 16, 6, 2);
        g.fillStyle = '#8a6a42'; g.fillRect(Math.round(cx) - 2, Math.round(cy) - 19, 4, 3);
      }
      for (let n = 0; n < 6; n++) { const [cx, cy] = P(i + 0.2 + n * 0.12, j1 - 0.1, 0); g.fillStyle = n % 2 ? '#e8c86a' : '#c9a23e'; g.fillRect(Math.round(cx), Math.round(cy) - 2, 3, 2); }
      break;
    }
    case 'candle': {
      B3(i + 0.35, j + 0.35, i1 - 0.35, j1 - 0.35, 0, h, '#c9a23e');
      for (let n = 0; n < 3; n++) { const [cx, cy] = P(i + 0.38 + n * 0.12, j + 0.5, h); g.fillStyle = '#f2ece0'; g.fillRect(Math.round(cx) - 1, Math.round(cy) - 8, 2, 8); g.fillStyle = '#ffc04a'; g.fillRect(Math.round(cx) - 1, Math.round(cy) - 11, 2, 3); }
      break;
    }
    case 'pew': B3(i, j + 0.3, i1, j1, 0, h, '#7a5232'); B3(i, j, i1, j + 0.3, 0, h + 14, '#6a4628'); break;
    // ── 46차 구름 위의 오두막 ──
    case 'hut': case 'hut2': {
      // 통나무 오두막: 돌 기초 · 꿀빛 통나무 벽 · 하늘빛(쌍둥이네는 분홍) 너와 지붕 · 굴뚝 · 둥근 창의 따뜻한 불빛 · 꽃 상자 · 앞문
      const twins = f.kind === 'hut2';
      const x0 = i + 0.2, x2 = i1 - 0.2, y0 = j + 0.2, y2 = j1 - 0.2, wallH = h * 0.55, ym = (y0 + y2) / 2;
      B3(x0 - 0.05, y0 - 0.05, x2 + 0.05, y2 + 0.05, 0, 5, '#b8b0a0');
      const log = twins ? '#e8c89a' : '#d8a868';
      for (let z = 5; z < wallH; z += 5) { box(x0, y0, x2, y2, z, Math.min(wallH, z + 5), mixHex(log, '#ffffff', 0.15), mixHex(log, '#000000', (z / 5) % 2 ? 0.06 : 0.12), mixHex(log, '#000000', (z / 5) % 2 ? 0.22 : 0.28)); }
      // 앞문 (+j 면) · 둥근 창
      const dx = (x0 + x2) / 2;
      poly([P(dx - 0.35, y2 + 0.01, 5), P(dx + 0.35, y2 + 0.01, 5), P(dx + 0.35, y2 + 0.01, 30), P(dx - 0.35, y2 + 0.01, 30)], '#7a4e2e');
      poly([P(dx - 0.29, y2 + 0.02, 7), P(dx + 0.29, y2 + 0.02, 7), P(dx + 0.29, y2 + 0.02, 28), P(dx - 0.29, y2 + 0.02, 28)], '#8e5c36');
      { const [kx, ky] = P(dx + 0.2, y2 + 0.03, 18); g.fillStyle = '#e8c45a'; g.fillRect(Math.round(kx), Math.round(ky), 2, 2); }
      for (const wx of [x0 + 0.6, x2 - 0.6]) { const [cx, cy] = P(wx, y2 + 0.01, wallH * 0.62); g.fillStyle = '#7a4e2e'; g.beginPath(); g.ellipse(cx, cy, 8, 8, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#ffe9a8'; g.beginPath(); g.ellipse(cx, cy, 6, 6, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#7a4e2e'; g.lineWidth = 1; g.beginPath(); g.moveTo(cx - 6, cy); g.lineTo(cx + 6, cy); g.moveTo(cx, cy - 6); g.lineTo(cx, cy + 6); g.stroke();
        poly([P(wx - 0.35, y2 + 0.05, wallH * 0.62 - 11), P(wx + 0.35, y2 + 0.05, wallH * 0.62 - 11), P(wx + 0.35, y2 + 0.05, wallH * 0.62 - 15), P(wx - 0.35, y2 + 0.05, wallH * 0.62 - 15)], '#8a5a32');
        for (let k = 0; k < 4; k++) { const [fx, fy] = P(wx - 0.28 + k * 0.18, y2 + 0.06, wallH * 0.62 - 13); g.fillStyle = ['#f4a8c0', '#ffffff', '#f6d860', '#a8c8f4'][k]; g.beginPath(); g.arc(fx, fy - 3, 2.4, 0, Math.PI * 2); g.fill(); } }
      { const [cx, cy] = P(x2 + 0.01, ym, wallH * 0.6); g.fillStyle = '#7a4e2e'; g.beginPath(); g.ellipse(cx, cy, 6, 7, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#ffe2a0'; g.beginPath(); g.ellipse(cx, cy, 4.5, 5.5, 0, 0, Math.PI * 2); g.fill(); }
      // 지붕: 앞뒤로 기운 박공 (처마가 튀어나온다) · 너와 줄무늬
      const roofC = twins ? '#e89aa8' : '#7aa8d8', RZ = h;
      const eave = 0.35;
      const front = [P(x0 - eave, y2 + eave, wallH - 2), P(x2 + eave, y2 + eave, wallH - 2), P(x2 + eave, ym, RZ), P(x0 - eave, ym, RZ)] as Pt[];
      poly(front, roofC);
      for (let k = 1; k < 6; k++) { const t2 = k / 6; const a2 = P(x0 - eave, lerpN(y2 + eave, ym, t2), lerpN(wallH - 2, RZ, t2)), b2 = P(x2 + eave, lerpN(y2 + eave, ym, t2), lerpN(wallH - 2, RZ, t2)); g.strokeStyle = mixHex(roofC, '#000000', 0.18); g.lineWidth = 1; g.beginPath(); g.moveTo(a2[0], a2[1]); g.lineTo(b2[0], b2[1]); g.stroke(); }
      poly([P(x2, y0, wallH), P(x2, y2, wallH), P(x2, ym, RZ - 4)], mixHex(log, '#000000', 0.12));
      poly([P(x2 + eave, y2 + eave, wallH - 2), P(x2 + eave, ym, RZ), P(x2 + eave, y0 - eave, wallH - 2), P(x2 + eave + 0.02, y0 - eave, wallH - 5), P(x2 + eave + 0.02, ym, RZ - 3), P(x2 + eave + 0.02, y2 + eave, wallH - 5)], mixHex(roofC, '#000000', 0.3));
      { const a2 = P(x0 - eave, ym, RZ), b2 = P(x2 + eave, ym, RZ); g.strokeStyle = mixHex(roofC, '#ffffff', 0.4); g.lineWidth = 2; g.beginPath(); g.moveTo(a2[0], a2[1]); g.lineTo(b2[0], b2[1]); g.stroke(); }
      // 굴뚝과 옅은 연기
      { const cx0 = x0 + 0.5, cy0 = ym - 0.3; B3(cx0, cy0, cx0 + 0.5, cy0 + 0.5, RZ - 14, RZ + 14, '#b8a898'); const [sx, sy] = P(cx0 + 0.25, cy0 + 0.25, RZ + 16); for (let k = 0; k < 4; k++) { g.fillStyle = `rgba(255,255,255,${0.5 - k * 0.1})`; g.beginPath(); g.arc(sx + k * 4, sy - k * 9, 4 + k * 2, 0, Math.PI * 2); g.fill(); } }
      if (twins) { // 쌍둥이네 문 앞: 공 · 나무 칼 두 자루
        const [bx, by] = P(x2 - 0.3, y2 + 0.6, 0); g.fillStyle = '#e85a5a'; g.beginPath(); g.arc(bx, by - 3, 3.5, 0, Math.PI * 2); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(Math.round(bx) - 3, Math.round(by) - 4, 6, 1);
        const [sx, sy] = P(x0 + 0.4, y2 + 0.5, 0); g.strokeStyle = '#b8864a'; g.lineWidth = 2; g.beginPath(); g.moveTo(sx - 6, sy); g.lineTo(sx + 6, sy - 4); g.moveTo(sx - 4, sy + 3); g.lineTo(sx + 8, sy); g.stroke();
      }
      break;
    }
    case 'washline': { // 빨랫줄: 기둥 둘 · 흰 이불 · 셔츠 · 작은 옷 둘 (쌍둥이 것이 섞여 있다)
      const ln = (a: Pt, b2: Pt, wd: number, col: string) => { g.strokeStyle = col; g.lineWidth = wd; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b2[0], b2[1]); g.stroke(); };
      ln(P(i + 0.2, j + 0.5, 0), P(i + 0.2, j + 0.5, h), 2.5, '#9a7a52'); ln(P(i1 - 0.2, j + 0.5, 0), P(i1 - 0.2, j + 0.5, h), 2.5, '#9a7a52');
      ln(P(i + 0.2, j + 0.5, h - 2), P(i1 - 0.2, j + 0.5, h - 4), 1, '#e8e2d6');
      const cloths: [number, number, string][] = [[0.5, 1.2, '#ffffff'], [1.85, 0.6, '#a8c8f4'], [2.6, 0.38, '#f4a8c0'], [3.1, 0.38, '#f6d860']];
      for (const [u, wd, col] of cloths) { const za = h - 3, zb = h - 3 - (wd > 1 ? 18 : 11); poly([P(i + 0.2 + u, j + 0.5, za), P(i + 0.2 + u + wd, j + 0.5, za - 0.5), P(i + 0.2 + u + wd, j + 0.5, zb), P(i + 0.2 + u, j + 0.5, zb + 1)], col); poly([P(i + 0.2 + u, j + 0.5, zb + 1), P(i + 0.2 + u + wd, j + 0.5, zb), P(i + 0.2 + u + wd, j + 0.5, zb - 1.5), P(i + 0.2 + u, j + 0.5, zb - 0.5)], mixHex(col, '#000000', 0.15)); }
      break;
    }
    case 'flowerbed': { // 작은 꽃밭 (돌 테두리 · 색은 v마다)
      const cols = [['#f4a8c0', '#ffffff'], ['#f6d860', '#f2a040'], ['#a8c8f4', '#ffffff'], ['#e86a6a', '#f6d860']][(f.v ?? 0) % 4];
      const [cx, cy] = P(i + 0.5, j + 0.5, 0);
      g.fillStyle = '#b8ae9c'; g.beginPath(); g.ellipse(cx, cy, 20, 10, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#6a8a4a'; g.beginPath(); g.ellipse(cx, cy - 1, 17, 8, 0, 0, Math.PI * 2); g.fill();
      for (let k = 0; k < 11; k++) { const a = k * 2.4, r = (k % 4) * 3.4 + 2; const fx = cx + Math.cos(a) * r * 1.6, fy = cy - 2 + Math.sin(a) * r * 0.7; g.fillStyle = '#4a7a3a'; g.fillRect(Math.round(fx), Math.round(fy) - 1, 1, 4); g.fillStyle = cols[k % 2]; g.beginPath(); g.arc(fx, fy - 2, 2.2, 0, Math.PI * 2); g.fill(); }
      break;
    }
    // ── 46차 천국 성소의 가구 ──
    case 'hpew': // 등받이가 뒤(+j)에 있는 흰 나무 의자 (앞의 제단을 보고 앉는다) · 금 테
      B3(i, j + 0.05, i1, j1 - 0.3, 0, h, '#e8dcc4'); B3(i, j1 - 0.3, i1, j1, 0, h + 16, '#d8c8a8');
      poly([P(i, j1, h + 14), P(i1, j1, h + 14), P(i1, j1, h + 16), P(i, j1, h + 16)], '#d9b44a');
      if (f.v === 1) B3(i, j + 0.05, i + 0.12, j1, 0, h + 10, '#cdb88e'); // 줄 끝의 팔걸이
      if (f.v === 2) B3(i1 - 0.12, j + 0.05, i1, j1, 0, h + 10, '#cdb88e');
      break;
    case 'hcross': { // 제단 뒤 큰 금 십자가와 둘레의 빛
      const [cx, cy] = P(i + 0.5, j + 0.2, 0);
      const gl = g.createRadialGradient(cx, cy - h * 0.6, 2, cx, cy - h * 0.6, 40); gl.addColorStop(0, 'rgba(255,240,180,0.9)'); gl.addColorStop(1, 'rgba(255,240,180,0)');
      g.fillStyle = gl; g.beginPath(); g.arc(cx, cy - h * 0.6, 40, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#c9a23e'; g.fillRect(Math.round(cx) - 3, Math.round(cy - h), 6, h - 22); g.fillRect(Math.round(cx) - 16, Math.round(cy - h * 0.72), 32, 6);
      g.fillStyle = '#f6dc8a'; g.fillRect(Math.round(cx) - 2, Math.round(cy - h), 2, h - 22); g.fillRect(Math.round(cx) - 16, Math.round(cy - h * 0.72), 32, 2);
      break;
    }
    case 'pillar': { // 흰 대리석 기둥 (금 기둥머리) · v1 붉은 기둥(불당) · v2 청록 띠(모스크)
      const col = f.v === 1 ? '#b8322a' : '#f6f2ea';
      B3(i + 0.15, j + 0.15, i1 - 0.15, j1 - 0.15, 0, 8, '#e8e0d0');
      B3(i + 0.25, j + 0.25, i1 - 0.25, j1 - 0.25, 8, h - 10, col);
      B3(i + 0.15, j + 0.15, i1 - 0.15, j1 - 0.15, h - 10, h, '#e0b84e');
      if (f.v === 2) B3(i + 0.24, j + 0.24, i1 - 0.24, j1 - 0.24, h * 0.45, h * 0.45 + 6, '#2a8a80');
      break;
    }
    case 'cushion': { // 둥근 방석 (주황 · 금 테)
      const [cx, cy] = P(i + 0.5, j + 0.5, 0);
      if (f.v === 2) { // 246차 한식당 방석: 네모진 팥빛 방석 · 누빈 줄
        poly([P(i + 0.14, j + 0.14, 2), P(i1 - 0.14, j + 0.14, 2), P(i1 - 0.14, j1 - 0.14, 2), P(i + 0.14, j1 - 0.14, 2)], '#8a3a34');
        poly([P(i + 0.18, j + 0.18, 4), P(i1 - 0.18, j + 0.18, 4), P(i1 - 0.18, j1 - 0.18, 4), P(i + 0.18, j1 - 0.18, 4)], '#b04e46');
        g.strokeStyle = 'rgba(255,230,210,0.45)'; g.lineWidth = 0.8; g.beginPath(); { const a1 = P(i + 0.5, j + 0.2, 4), b1 = P(i + 0.5, j1 - 0.2, 4), c1 = P(i + 0.2, j + 0.5, 4), d1 = P(i1 - 0.2, j + 0.5, 4); g.moveTo(a1[0], a1[1]); g.lineTo(b1[0], b1[1]); g.moveTo(c1[0], c1[1]); g.lineTo(d1[0], d1[1]); } g.stroke();
        break;
      }
      g.fillStyle = '#a8621a'; g.beginPath(); g.ellipse(cx, cy, 16, 8, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#e8963a'; g.beginPath(); g.ellipse(cx, cy - 2, 15, 7, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#f2d27a'; g.lineWidth = 1; g.beginPath(); g.ellipse(cx, cy - 2, 11, 5, 0, 0, Math.PI * 2); g.stroke();
      break;
    }
    case 'mihrab': { // 앞벽의 미흐랍: 금 테 두른 뾰족 아치 벽감 · 안은 청록 타일 · 위로 빛
      const yy = j1 - 0.05, xa = i + 0.3, xb = i1 - 0.3, cxm = (xa + xb) / 2;
      const arch = (inset: number, col: string, top: number) => { const pts: Pt[] = [P(xa + inset, yy, 0), P(xb - inset, yy, 0), P(xb - inset, yy, top * 0.6)]; for (let k = 1; k < 10; k++) { const a = Math.PI * k / 10; pts.push(P(cxm + Math.cos(a) * ((xb - xa) / 2 - inset), yy, top * 0.6 + Math.sin(a) * top * 0.4 * Math.pow(Math.sin(a), 0.4))); } pts.push(P(xa + inset, yy, top * 0.6)); poly(pts, col); };
      arch(0, '#e0b84e', h); arch(0.18, '#f6f2ea', h - 8); arch(0.32, '#2a8a80', h - 18); arch(0.5, '#1e6a62', h - 30);
      const [lx, ly] = P(cxm, yy, h * 0.5); g.fillStyle = 'rgba(255,240,190,0.5)'; g.beginPath(); g.arc(lx, ly, 6, 0, Math.PI * 2); g.fill();
      break;
    }
    case 'lifebook': { // 46차 생명책: 세 계단 흰 단 · 금 독서대 · 펼친 큰 책(빛나는 쪽) · 책장 넘기는 깃털 펜
      for (let k = 0; k < 3; k++) box(i - 0.3 + k * 0.25, j - 0.1 + k * 0.15, i1 + 0.3 - k * 0.25, j1 + 0.2 - k * 0.2, k * 5, k * 5 + 5, k % 2 ? '#f2eee4' : '#fbf8f0', '#e2dccc', '#d2cab8');
      faceL(i - 0.3, i1 + 0.3, 3, 4, '#c9a23e');
      B3(i + w / 2 - 0.2, j + 0.7, i + w / 2 + 0.2, j + 1.1, 15, h - 10, '#d8b44a'); // 독서대 기둥
      box(i + 0.6, j + 0.3, i1 - 0.6, j1 - 0.4, h - 10, h - 6, '#e0b84e', '#c89a3a', '#a8822e');
      // 펼친 책: 두 쪽 · 가운데 접힌 골 · 글줄
      box(i + 0.75, j + 0.4, i + w / 2 - 0.02, j1 - 0.5, h - 6, h - 3, '#fbf6e6', '#e8dcc0', '#d8ccb0');
      box(i + w / 2 + 0.02, j + 0.4, i1 - 0.75, j1 - 0.5, h - 6, h - 3, '#fbf6e6', '#e8dcc0', '#d8ccb0');
      for (let n = 0; n < 6; n++) for (const [a0, a1] of [[i + 0.9, i + w / 2 - 0.15], [i + w / 2 + 0.15, i1 - 0.9]]) poly([P(a0, j + 0.5 + n * 0.1, h - 2.9), P(a1, j + 0.5 + n * 0.1, h - 2.9), P(a1, j + 0.52 + n * 0.1, h - 2.9), P(a0, j + 0.52 + n * 0.1, h - 2.9)], n === 2 ? '#c9a23e' : '#8a8068');
      { const [cx, cy] = P(i + w / 2, j + 0.8, h); const gl = g.createRadialGradient(cx, cy - 8, 2, cx, cy - 8, 40); gl.addColorStop(0, 'rgba(255,244,200,0.55)'); gl.addColorStop(1, 'rgba(255,230,160,0)'); g.fillStyle = gl; g.beginPath(); g.arc(cx, cy - 8, 40, 0, Math.PI * 2); g.fill(); }
      { const [fx, fy] = P(i1 - 0.9, j + 0.5, h - 2); g.strokeStyle = '#f6f2ea'; g.lineWidth = 2; g.beginPath(); g.moveTo(fx, fy); g.quadraticCurveTo(fx + 6, fy - 10, fx + 4, fy - 20); g.stroke(); g.strokeStyle = '#c9a23e'; g.lineWidth = 1; g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx + 2, fy - 8); g.stroke(); } // 깃털 펜
      break;
    }
    case 'hscale': { // 46차 금 저울: 받침 · 기둥 · 가로대 · 두 접시(한쪽이 조금 기운다) · 맨 위 날개 장식
      const [cx, cy] = P(i + w / 2, j + 1, 0);
      if (f.v === 1) box(i + 0.6, j + 0.5, i1 - 0.6, j1 - 0.5, 0, 6, '#2e2624', '#201a18', '#181210'); // 84차 지옥 은행: 흑요석 받침 (영혼의 무게)
      else box(i + 0.6, j + 0.5, i1 - 0.6, j1 - 0.5, 0, 6, '#fbf8f0', '#e2dccc', '#d2cab8');
      faceL(i + 0.6, i1 - 0.6, 5, 6, '#c9a23e');
      g.fillStyle = '#c89a3a'; g.fillRect(Math.round(cx) - 2, Math.round(cy - h), 4, h - 6); g.fillStyle = '#f0d070'; g.fillRect(Math.round(cx) - 2, Math.round(cy - h), 1, h - 6);
      const tilt = 3, by = cy - h + 6;
      g.strokeStyle = '#e0b84e'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx - 30, by + tilt); g.lineTo(cx + 30, by - tilt); g.stroke();
      for (const [dx, dy] of [[-30, tilt], [30, -tilt]]) {
        g.strokeStyle = '#c9a23e'; g.lineWidth = 1; for (const sx of [-8, 0, 8]) { g.beginPath(); g.moveTo(cx + dx, by + dy); g.lineTo(cx + dx + sx, by + dy + 22); g.stroke(); }
        g.fillStyle = '#c89a3a'; g.beginPath(); g.ellipse(cx + dx, by + dy + 23, 10, 3.5, 0, 0, Math.PI); g.fill(); g.fillStyle = '#f0d070'; g.beginPath(); g.ellipse(cx + dx, by + dy + 22, 10, 2.6, 0, 0, Math.PI * 2); g.fill();
      }
      { const fx = cx - 30, fy = by + tilt + 19; g.fillStyle = '#fff8e8'; g.beginPath(); g.ellipse(fx, fy, 3, 2, -0.4, 0, Math.PI * 2); g.fill(); } // 한쪽 접시의 깃털 하나
      g.fillStyle = '#fbf8f0'; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(cx, by - 6); g.quadraticCurveTo(cx + sd * 10, by - 18, cx + sd * 16, by - 10); g.quadraticCurveTo(cx + sd * 8, by - 8, cx, by - 4); g.fill(); }
      g.fillStyle = '#e0b84e'; g.beginPath(); g.arc(cx, by - 6, 3, 0, Math.PI * 2); g.fill();
      break;
    }
    case 'lampstand': { // 금 촛대: 가는 기둥 · 세 갈래 · 불꽃
      const [cx, cy] = P(i + 0.5, j + 0.5, 0);
      g.fillStyle = '#b8862f'; g.fillRect(Math.round(cx) - 4, Math.round(cy) - 3, 8, 3); g.fillStyle = '#e0b84e'; g.fillRect(Math.round(cx) - 1, Math.round(cy - h), 2, h);
      g.strokeStyle = '#e0b84e'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx - 8, cy - h + 4); g.quadraticCurveTo(cx, cy - h + 14, cx + 8, cy - h + 4); g.stroke();
      for (const dx of [-8, 0, 8]) { const fy = cy - h + (dx ? 2 : -2); const gl = g.createRadialGradient(cx + dx, fy, 0.5, cx + dx, fy, 7); gl.addColorStop(0, 'rgba(255,230,150,0.9)'); gl.addColorStop(1, 'rgba(255,200,100,0)'); g.fillStyle = gl; g.beginPath(); g.arc(cx + dx, fy, 7, 0, Math.PI * 2); g.fill(); g.fillStyle = '#fff2b0'; g.fillRect(Math.round(cx + dx) - 1, Math.round(fy) - 3, 2, 3); }
      break;
    }
    case 'gkdesk': {
      // 31차 판관석: 검은 옻칠 · 금빛 테두리 · 앞에 늘어진 붉은 휘장(금빛 숫양 문장) · 위에 펼친 장부 · 붓 · 붉은 인장
      B3(i, j, i1, j1, 0, h - 4, '#1e1414');
      box(i - 0.08, j - 0.08, i1 + 0.08, j1 + 0.08, h - 4, h, '#3a2a22', '#2a1c18', '#22160f');
      faceL(i, i1, h - 6, h - 4, '#c9a23e'); faceL(i, i1, 2, 4, '#c9a23e'); faceR(j, j1, h - 6, h - 4, '#a8822e');
      faceL(i + 1.2, i1 - 1.2, 4, h - 7, '#7a1014'); faceL(i + 1.35, i1 - 1.35, 6, h - 9, '#8e1418');
      { const [cx, cy] = P(i + w / 2, j1, h / 2 + 1); g.fillStyle = '#c9a23e'; g.beginPath(); g.ellipse(cx, cy, 7, 6, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#e8dcc0'; g.fillRect(Math.round(cx) - 2, Math.round(cy) - 3, 4, 5); g.fillStyle = '#7a1014'; g.fillRect(Math.round(cx) - 1, Math.round(cy) - 2, 1, 1); g.fillRect(Math.round(cx) + 1, Math.round(cy) - 2, 1, 1); g.strokeStyle = '#e8c86a'; g.lineWidth = 1.5; g.beginPath(); g.arc(cx - 5, cy - 1, 3, Math.PI * 0.2, Math.PI * 1.7); g.stroke(); g.beginPath(); g.arc(cx + 5, cy - 1, 3, Math.PI * 1.3, Math.PI * 0.8, true); g.stroke(); }
      for (let n = 0; n < 6; n++) { const x = i + 0.35 + n * ((w - 0.7) / 5); const [tx, ty] = P(x, j1, 4); g.fillStyle = n % 2 ? '#c9a23e' : '#8a1418'; g.fillRect(Math.round(tx) - 1, Math.round(ty), 2, 4); }
      box(i + 1.6, j + 0.25, i + 3.2, j + 0.75, h, h + 2, '#efe6cc', '#cfc4a6', '#bfb496'); // 펼친 장부
      poly([P(i + 2.4, j + 0.25, h + 2.1), P(i + 2.43, j + 0.25, h + 2.1), P(i + 2.43, j + 0.75, h + 2.1), P(i + 2.4, j + 0.75, h + 2.1)], '#8a8068');
      for (let n = 0; n < 5; n++) poly([P(i + 1.7, j + 0.32 + n * 0.08, h + 2.2), P(i + 2.3, j + 0.32 + n * 0.08, h + 2.2), P(i + 2.3, j + 0.34 + n * 0.08, h + 2.2), P(i + 1.7, j + 0.34 + n * 0.08, h + 2.2)], '#3a3028');
      B3(i + 3.6, j + 0.35, i + 3.85, j + 0.6, h, h + 5, '#8a1418'); // 인장
      poly([P(i + 0.7, j + 0.4, h + 1), P(i + 1.3, j + 0.6, h + 1), P(i + 1.3, j + 0.64, h + 1), P(i + 0.7, j + 0.44, h + 1)], '#2a1a12'); // 붓
      break;
    }
    case 'xchdesk': {
      // 33차 환전 탁자: 검게 탄 나무 · 놋쇠 테 · 위에 놋쇠 저울 · 금화 더미 · 이승 지폐 뭉치 · 장부 · 붉은 등
      B3(i, j, i1, j1, 0, h - 3, '#2a1a14');
      box(i - 0.05, j - 0.05, i1 + 0.05, j1 + 0.05, h - 3, h, '#4a3022', '#3a2418', '#2a1a10');
      faceL(i, i1, h - 5, h - 3, '#b8902a'); faceR(j, j1, h - 5, h - 3, '#8a6a22');
      faceL(i + 0.3, i1 - 0.3, 3, h - 7, '#5a0e14');
      for (let n = 0; n < 5; n++) { const [cx, cy] = P(i + 0.5 + n * ((w - 1) / 4), j1, h / 2 - 2); g.fillStyle = '#c9a23e'; g.beginPath(); g.ellipse(cx, cy, 3, 3, 0, 0, Math.PI * 2); g.fill(); }
      { // 놋쇠 저울
        const [cx, cy] = P(i + 1.5, j + 0.5, h);
        g.fillStyle = '#8a6a22'; g.fillRect(Math.round(cx) - 1, Math.round(cy) - 22, 3, 22);
        g.fillStyle = '#d9b44a'; g.fillRect(Math.round(cx) - 14, Math.round(cy) - 22, 30, 2);
        g.strokeStyle = '#a8822e'; g.lineWidth = 1;
        for (const dx of [-13, 14]) { g.beginPath(); g.moveTo(cx + dx, cy - 21); g.lineTo(cx + dx - 4, cy - 10); g.moveTo(cx + dx, cy - 21); g.lineTo(cx + dx + 4, cy - 10); g.stroke(); g.fillStyle = '#c9a23e'; g.beginPath(); g.ellipse(cx + dx, cy - 9, 6, 2, 0, 0, Math.PI * 2); g.fill(); }
        g.fillStyle = '#e8dcc0'; g.fillRect(Math.round(cx) + 9, Math.round(cy) - 13, 9, 4); // 저울 한쪽엔 이승 지폐
        g.fillStyle = '#f2d27a'; g.beginPath(); g.ellipse(cx - 13, cy - 11, 3, 1.5, 0, 0, Math.PI * 2); g.fill(); // 다른 쪽엔 노전 한 닢 — 그래도 노전 쪽이 무겁다
      }
      for (const [a, b, n] of [[0.35, 0.3, 5], [0.6, 0.55, 3], [2.4, 0.35, 6]] as const) for (let k = 0; k < n; k++) { const [cx, cy] = P(i + a, j + b, h + k * 2); g.fillStyle = k % 2 ? '#a8822e' : '#e0b437'; g.beginPath(); g.ellipse(cx, cy, 4, 2, 0, 0, Math.PI * 2); g.fill(); }
      box(i + 2.1, j + 0.55, i + 2.8, j + 0.85, h, h + 3, '#d8ccb0', '#bfb498', '#a89c80'); // 지폐 뭉치
      poly([P(i + 2.2, j + 0.55, h + 3.1), P(i + 2.7, j + 0.55, h + 3.1), P(i + 2.7, j + 0.6, h + 3.1), P(i + 2.2, j + 0.6, h + 3.1)], '#8a3a2a');
      { const [lx, ly] = P(i + 0.3, j + 0.7, h); g.fillStyle = '#2a1a10'; g.fillRect(Math.round(lx) - 1, Math.round(ly) - 14, 2, 14); const gl = g.createRadialGradient(lx, ly - 17, 1, lx, ly - 17, 14); gl.addColorStop(0, 'rgba(255,80,50,0.7)'); gl.addColorStop(1, 'rgba(255,40,20,0)'); g.fillStyle = gl; g.beginPath(); g.ellipse(lx, ly - 17, 14, 12, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#c8281e'; g.fillRect(Math.round(lx) - 3, Math.round(ly) - 21, 6, 7); g.fillStyle = '#ff8a4a'; g.fillRect(Math.round(lx) - 1, Math.round(ly) - 19, 2, 3); } // 붉은 등
      break;
    }
    case 'gkdais': {
      // 32차 옥좌의 단: 흑요석 두 단 · 금빛 모서리 · 위에 붉은 깔개
      B3(i, j, i1, j1, 0, h / 2, '#1e1a24');
      faceL(i, i1, h / 2 - 2, h / 2, '#c9a23e'); faceR(j, j1, h / 2 - 2, h / 2, '#8a6a22');
      box(i, j, i1 - 0.35, j1 - 0.35, h / 2, h, '#2e2838', '#221d2a', '#18141e');
      poly([P(i, j1 - 0.35, h - 2), P(i1 - 0.35, j1 - 0.35, h - 2), P(i1 - 0.35, j1 - 0.35, h), P(i, j1 - 0.35, h)], '#d9b44a');
      poly([P(i1 - 0.35, j, h - 2), P(i1 - 0.35, j1 - 0.35, h - 2), P(i1 - 0.35, j1 - 0.35, h), P(i1 - 0.35, j, h)], '#a8822e');
      poly([P(i + 0.4, j + 0.4, h + 0.2), P(i1 - 0.8, j + 0.4, h + 0.2), P(i1 - 0.8, j1 - 0.8, h + 0.2), P(i + 0.4, j1 - 0.8, h + 0.2)], '#5a0e14');
      poly([P(i + 0.55, j + 0.55, h + 0.3), P(i1 - 0.95, j + 0.55, h + 0.3), P(i1 - 0.95, j1 - 0.95, h + 0.3), P(i + 0.55, j1 - 0.95, h + 0.3)], '#7a1418');
      break;
    }
    case 'gkbrazier': {
      // 청동 화로: 세 발 · 넓은 사발 · 붉은 불꽃과 빛무리
      for (const [a, b] of [[0.3, 0.35], [0.7, 0.35], [0.5, 0.7]] as const) B3(i + a - 0.05, j + b - 0.05, i + a + 0.05, j + b + 0.05, 0, h - 8, '#4a3220');
      { const [cx, cy] = P(i + 0.5, j + 0.5, h - 6);
        g.fillStyle = '#5a3a1a'; g.beginPath(); g.ellipse(cx, cy + 3, 15, 7, 0, 0, Math.PI); g.fill();
        g.fillStyle = '#8a6a2a'; g.beginPath(); g.ellipse(cx, cy, 15, 6, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#2a0e08'; g.beginPath(); g.ellipse(cx, cy, 12, 4.5, 0, 0, Math.PI * 2); g.fill();
        if (info.kind !== 'goatroom') break; /* 308차: 불꽃은 world 가 움직이는 것으로 */ const glow = g.createRadialGradient(cx, cy - 12, 2, cx, cy - 12, 28); glow.addColorStop(0, 'rgba(255,90,40,0.55)'); glow.addColorStop(1, 'rgba(255,40,20,0)');
        g.fillStyle = glow; g.beginPath(); g.ellipse(cx, cy - 12, 28, 24, 0, 0, Math.PI * 2); g.fill();
        for (const [dx, hh, col] of [[-6, 14, '#c8281e'], [5, 16, '#c8281e'], [-1, 22, '#ff4a2a'], [-3, 12, '#ff8a3a'], [3, 10, '#ffc04a']] as const) { g.fillStyle = col; g.beginPath(); g.moveTo(cx + dx - 4, cy); g.quadraticCurveTo(cx + dx - 3, cy - hh * 0.6, cx + dx, cy - hh); g.quadraticCurveTo(cx + dx + 3, cy - hh * 0.6, cx + dx + 4, cy); g.fill(); } }
      break;
    }
    case 'gkpillar': {
      // 검붉은 기둥 · 금빛 띠 셋 · 감아 내린 쇠사슬
      const x0 = i + 0.2, x2 = i1 - 0.2, y0 = j + 0.2, y2 = j1 - 0.2;
      box(x0, y0, x2, y2, 0, h, '#6a2a2c', '#521a1e', '#3a1014');
      // 금빛 띠 (옆면에만 — 위에서 보이는 판처럼 보이지 않게)
      for (const z of [6, h * 0.55, h - 12]) { poly([P(x0, y2, z), P(x2, y2, z), P(x2, y2, z + 4), P(x0, y2, z + 4)], '#c9a23e'); poly([P(x2, y0, z), P(x2, y2, z), P(x2, y2, z + 4), P(x2, y0, z + 4)], '#8a6a22'); }
      box(x0 - 0.06, y0 - 0.06, x2 + 0.06, y2 + 0.06, h, h + 5, '#d9b44a', '#a8822e', '#7a5a1e'); // 머리 받침
      for (let z = h - 16; z > 14; z -= 4) { const t = (z / 4) % 6, [cx, cy] = P(i + 0.2 + (t < 3 ? t : 6 - t) * 0.2, j1 - 0.15, z); g.fillStyle = (z / 4) % 2 ? '#4a4648' : '#6a6468'; g.fillRect(Math.round(cx) - 2, Math.round(cy) - 2, 4, 3); }
      break;
    }
    case 'pawnwall': {
      // 123차 반납 창구의 뒤판 (전당포 안쪽): 거무스름한 강철 판 · 선반 셋에 맡긴 물건(꼬리표 붙은 꾸러미 · 칼 · 방패 · 등불) · 양옆 판 · 붉은 지붕
      const jb = j + 0.42, top = h - 14;
      B3(i, j + 0.2, i1, jb, 0, top, '#4a4642');
      const onB = (x0: number, x2: number, z0: number, z1: number, col: string, a = 1) => poly([P(x0, jb + 0.005, z0), P(x2, jb + 0.005, z0), P(x2, jb + 0.005, z1), P(x0, jb + 0.005, z1)], col, a);
      for (let x = i + 0.5; x < i1; x += 0.5) onB(x, x + 0.012, 2, top - 2, '#3a3632'); // 판 이음매
      for (const z of [22, 44, 64, 84]) { box(i + 0.15, jb, i1 - 0.15, jb + 0.16, z - 2, z, '#7a5a3a', '#5a4028', '#4a3420'); } // 선반
      // 맡긴 물건: 꾸러미(꼬리표) · 세운 칼 · 둥근 방패 · 등불 · 가죽 자루
      const bundle = (x: number, z: number, col: string, n: number) => {
        box(x, jb + 0.01, x + 0.32, jb + 0.14, z, z + 9, mixHex(col, '#ffffff', 0.2), col, mixHex(col, '#000000', 0.25));
        const [tx, ty] = P(x + 0.26, jb + 0.15, z + 4); g.fillStyle = '#efe6cc'; g.fillRect(Math.round(tx), Math.round(ty), 4, 3); g.fillStyle = '#8a1418'; g.fillRect(Math.round(tx) + 1, Math.round(ty) + 1, 2, 1);
        if (n % 2) { g.strokeStyle = '#c9a23e'; g.lineWidth = 1; const [a0, b0] = P(x, jb + 0.15, z + 5), [a1, b1] = P(x + 0.32, jb + 0.15, z + 5); g.beginPath(); g.moveTo(a0, b0); g.lineTo(a1, b1); g.stroke(); }
      };
      bundle(i + 0.3, 22, '#6a4a32', 1); bundle(i + 0.75, 22, '#3a4a5a', 2); bundle(i + 2.7, 22, '#5a3a3a', 3); bundle(i + 3.2, 22, '#4a4a3a', 4);
      bundle(i + 0.35, 44, '#4a3a2a', 5); bundle(i + 2.9, 44, '#3a3a44', 6); bundle(i + 1.4, 64, '#5a4a32', 7); bundle(i + 2.5, 64, '#3a2a2a', 8); bundle(i + 0.5, 84, '#3a3a2a', 9); bundle(i + 1.1, 84, '#5a3a2a', 10); bundle(i + 3.0, 84, '#2a3a4a', 11);
      { // 세운 칼 둘 (가운데 아래 칸)
        for (const [x, ln] of [[i + 1.55, 30], [i + 1.8, 26]] as const) { const [bx, by] = P(x, jb + 0.08, 22); g.fillStyle = '#c8ccd2'; g.fillRect(Math.round(bx), Math.round(by) - ln, 2, ln - 5); g.fillStyle = '#5a3a22'; g.fillRect(Math.round(bx) - 2, Math.round(by) - 6, 6, 2); g.fillStyle = '#3a2618'; g.fillRect(Math.round(bx), Math.round(by) - 4, 2, 4); }
      }
      { // 둥근 방패
        const [cx, cy] = P(i + 1.9, jb + 0.1, 53); g.fillStyle = '#5a2a22'; g.beginPath(); g.ellipse(cx, cy, 7, 8, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#a8822e'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = '#a8822e'; g.fillRect(Math.round(cx) - 1, Math.round(cy) - 1, 3, 3);
      }
      { // 등불 (위 칸)
        const [lx, ly] = P(i + 0.6, jb + 0.08, 66); g.fillStyle = '#2a2420'; g.fillRect(Math.round(lx) - 3, Math.round(ly) - 10, 7, 10); g.fillStyle = '#ffb04a'; g.fillRect(Math.round(lx) - 2, Math.round(ly) - 8, 5, 6);
        const gl = g.createRadialGradient(lx, ly - 5, 1, lx, ly - 5, 14); gl.addColorStop(0, 'rgba(255,170,80,0.45)'); gl.addColorStop(1, 'rgba(255,140,60,0)'); g.fillStyle = gl; g.beginPath(); g.ellipse(lx, ly - 5, 14, 12, 0, 0, Math.PI * 2); g.fill();
      }
      B3(i, j + 0.2, i + 0.1, j1, 0, top, '#55504a'); B3(i1 - 0.1, j + 0.2, i1, j1, 0, top, '#55504a'); // 양옆 판
      box(i - 0.06, j + 0.14, i1 + 0.06, j1, top, h, '#6a1a1e', '#5a1418', '#46101a'); // 지붕 (붉은 칠)
      faceL(i - 0.06, i1 + 0.06, top + 2, top + 3, '#c9a23e');
      break;
    }
    case 'pawnfront': {
      // 123차 반납 창구의 앞: 나무 계산대(놋쇠 띠) · 그 위로 지붕까지 보안 철창 · 가운데 아래 반납 구멍(놋쇠 테) 과 쇠 쟁반 · 말하는 구멍 ·
      //   오른쪽 옆도 철창 · 붉은 지붕과 놋쇠 명판 · 오른쪽 위 모서리에 전당포의 세 금빛 공 · 계산대 위 호출 벨
      const top = h - 14, CT = 30, jg = j + 0.56;
      // 계산대 (앞면이 손님 쪽)
      box(i, jg, i1, j1 - 0.02, 0, CT, '#9a7650', '#6a4a30', '#523822');
      faceL(i, i1, CT - 4, CT - 2, '#c9a23e'); faceL(i, i1, 3, 4, '#3a2618');
      for (let n = 0; n < 4; n++) { const x0 = i + 0.15 + n; faceL(x0, x0 + 0.7, 7, CT - 8, '#5e4229'); faceL(x0 + 0.04, x0 + 0.66, 8, CT - 9, '#72522f'); } // 앞판 장식 칸
      faceR(jg, j1 - 0.02, 4, CT - 4, '#4a3220');
      // 철창 (계산대 뒤 모서리 jg 위)
      const bar = (x: number) => { poly([P(x, jg, CT), P(x + 0.035, jg, CT), P(x + 0.035, jg, top), P(x, jg, top)], '#2a2c30'); poly([P(x, jg, CT), P(x + 0.012, jg, CT), P(x + 0.012, jg, top), P(x, jg, top)], '#8a8e96'); };
      const slotX0 = i + 1.18, slotX2 = i + 1.82;
      for (let x = i + 0.08; x < i1 - 0.05; x += 0.17) bar(x);
      for (const z of [CT + 2, CT + 26, top - 3]) poly([P(i, jg, z), P(i1, jg, z), P(i1, jg, z + 2.5), P(i, jg, z + 2.5)], '#3a3c42');
      // 반납 구멍: 철창 아래 가운데 — 테 안은 어둡다
      poly([P(slotX0 - 0.06, jg + 0.004, CT), P(slotX2 + 0.06, jg + 0.004, CT), P(slotX2 + 0.06, jg + 0.004, CT + 10), P(slotX0 - 0.06, jg + 0.004, CT + 10)], '#c9a23e');
      poly([P(slotX0, jg + 0.006, CT), P(slotX2, jg + 0.006, CT), P(slotX2, jg + 0.006, CT + 7.5), P(slotX0, jg + 0.006, CT + 7.5)], '#0e0a08');
      box(slotX0 - 0.1, jg + 0.02, slotX2 + 0.1, jg + 0.36, CT, CT + 1.4, '#b8bec6', '#8a9098', '#727880'); // 쇠 쟁반
      poly([P(slotX0, jg + 0.06, CT + 1.5), P(slotX2, jg + 0.06, CT + 1.5), P(slotX2, jg + 0.32, CT + 1.5), P(slotX0, jg + 0.32, CT + 1.5)], '#9aa0a8');
      { // 말하는 구멍 (투명판의 둥근 구멍들)
        const [cx, cy] = P(i + 2.35, jg, CT + 28); // 여직원 얼굴 옆 (얼굴을 가리지 않게)
        g.fillStyle = 'rgba(200,220,230,0.22)'; g.beginPath(); g.ellipse(cx, cy, 9, 8, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#1a1c20'; for (const [dx, dy] of [[0, 0], [-3, -2], [3, -2], [-3, 2], [3, 2], [0, -4], [0, 4], [-5, 0], [5, 0]]) g.fillRect(Math.round(cx + dx), Math.round(cy + dy), 1, 1);
      }
      { // 호출 벨
        const [bx, by] = P(i + 3.1, jg + 0.25, CT); g.fillStyle = '#3a3c40'; g.fillRect(Math.round(bx) - 4, Math.round(by) - 1, 9, 2); g.fillStyle = '#d9b44a'; g.beginPath(); g.ellipse(bx + 0.5, by - 2, 4, 3, 0, Math.PI, 0); g.fill(); g.fillStyle = '#f2d27a'; g.fillRect(Math.round(bx), Math.round(by) - 6, 1, 2);
      }
      // 옆 판: 왼쪽은 강철, 오른쪽은 철창
      B3(i, j, i + 0.1, jg, CT, top, '#55504a');
      for (let y = j + 0.08; y < jg - 0.02; y += 0.17) { poly([P(i1, y, CT), P(i1, y + 0.035, CT), P(i1, y + 0.035, top), P(i1, y, top)], '#2a2c30'); poly([P(i1, y, CT), P(i1, y + 0.012, CT), P(i1, y + 0.012, top), P(i1, y, top)], '#8a8e96'); }
      box(i1 - 0.1, j, i1, jg, 0, CT, '#9a7650', '#6a4a30', '#523822');
      // 지붕 · 놋쇠 명판 (글 대신 저울 표지) · 붉은 등
      box(i - 0.06, j, i1 + 0.06, jg + 0.12, top, h, '#6a1a1e', '#5a1418', '#46101a');
      faceL(i - 0.06, i1 + 0.06, top + 2, top + 3, '#c9a23e');
      { const yy = jg + 0.12; poly([P(i + 1.1, yy + 0.003, top + 3), P(i + 2.9, yy + 0.003, top + 3), P(i + 2.9, yy + 0.003, h - 2), P(i + 1.1, yy + 0.003, h - 2)], '#c9a23e');
        poly([P(i + 1.18, yy + 0.005, top + 4), P(i + 2.82, yy + 0.005, top + 4), P(i + 2.82, yy + 0.005, h - 3), P(i + 1.18, yy + 0.005, h - 3)], '#3a1012');
        const [sx, sy] = P(i + 2, yy, top + 7.5); g.strokeStyle = '#e0b84e'; g.lineWidth = 1; g.beginPath(); g.moveTo(sx - 6, sy - 1); g.lineTo(sx + 6, sy - 1); g.moveTo(sx, sy - 4); g.lineTo(sx, sy + 3); g.stroke();
        g.fillStyle = '#e0b84e'; g.beginPath(); g.ellipse(sx - 5, sy + 1, 2.5, 1, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(sx + 5, sy + 1, 2.5, 1, 0, 0, Math.PI * 2); g.fill(); }
      { const [rx, ry] = P(i + 0.4, jg + 0.12, top + 7); const gl = g.createRadialGradient(rx, ry, 0.5, rx, ry, 9); gl.addColorStop(0, night ? 'rgba(255,60,40,0.9)' : 'rgba(255,80,60,0.7)'); gl.addColorStop(1, 'rgba(255,40,20,0)'); g.fillStyle = gl; g.beginPath(); g.ellipse(rx, ry, 9, 8, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#ff5a3a'; g.fillRect(Math.round(rx) - 1, Math.round(ry) - 1, 3, 3); }
      { // 전당포의 세 금빛 공 (오른쪽 앞 모서리 위 쇠 팔에 매달림)
        const [ax, ay] = P(i1 + 0.06, jg + 0.12, h); g.strokeStyle = '#2a2420'; g.lineWidth = 2; g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax + 9, ay - 6); g.stroke();
        const [hx, hy] = [ax + 9, ay - 6];
        for (const [dx, dy] of [[-4, 7], [4, 7], [0, 13]] as const) {
          g.strokeStyle = '#5a4a2a'; g.lineWidth = 1; g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + dx, hy + dy - 3); g.stroke();
          const gr = g.createRadialGradient(hx + dx - 1, hy + dy - 1, 0.5, hx + dx, hy + dy, 3.6); gr.addColorStop(0, '#fff0b0'); gr.addColorStop(0.45, '#e0b437'); gr.addColorStop(1, '#8a6a1e');
          g.fillStyle = gr; g.beginPath(); g.ellipse(hx + dx, hy + dy, 3.4, 3.4, 0, 0, Math.PI * 2); g.fill();
        }
      }
      break;
    }
    case 'cdesk': {
      // 상담 책상: 흰 상판, 회색 앞판, 모니터·서류 더미·명패 (가운데 창구는 장부와 깃펜)
      box(i + 0.05, j + 0.1, i1 - 0.05, j1 - 0.1, h - 3, h, '#f2f2ee', '#d8d8d4', '#c4c4c0');
      B3(i + 0.1, j + 0.15, i1 - 0.1, j1 - 0.15, 0, h - 3, '#7a8088');
      faceL(i + 0.2, i1 - 0.2, 6, h - 8, '#8a9098');
      if (f.v === 2) {
        box(i + 0.9, j + 0.25, i + 1.9, j + 0.75, h, h + 2, '#5a3a22', '#4a2e1a', '#3a2414'); // 펼친 낡은 장부
        box(i + 1.0, j + 0.3, i + 1.8, j + 0.7, h + 2, h + 3, '#efe6cc', '#d8ccaa', '#c8b898');
        { const [qx, qy] = P(i + 1.75, j + 0.4, h + 3); g.strokeStyle = '#e8e4dc'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(qx, qy); g.lineTo(qx + 6, qy - 12); g.stroke(); }
      } else {
        B3(i + 1.0, j + 0.35, i + 1.9, j + 0.5, h, h + 12, '#2a2e34'); faceL(i + 1.05, i + 1.85, h + 2, h + 11, night ? '#6ab8e8' : '#4a8ab8'); // 모니터
        for (let n = 0; n < 4; n++) box(i + 0.3, j + 0.3, i + 0.8, j + 0.7, h + n, h + n + 1, n % 2 ? '#f4f4f0' : '#e8e8e2', '#d8d8d2', '#c8c8c2');
      }
      B3(i + 2.2, j + 0.7, i + 2.7, j + 0.85, h, h + 4, '#c9a23e'); // 명패
      break;
    }
    case 'partition':
      if (f.v === 1) { B3(i, j + 0.4, i1, j + 0.6, 0, 8, info.kind === 'hpalace' ? '#e8e2d4' : '#9aa4ac'); poly([P(i, j + 0.6, 8), P(i1, j + 0.6, 8), P(i1, j + 0.6, h - 4), P(i, j + 0.6, h - 4)], '#d8eaf2', 0.5); B3(i, j + 0.4, i1, j + 0.6, h - 4, h, info.kind === 'hpalace' ? '#d8b44a' : '#9aa4ac'); break; } // 51차 i 방향 칸막이
      if (info.kind === 'hpalace') { B3(i + 0.4, j, i + 0.6, j1, 0, 8, '#e8e2d4'); poly([P(i + 0.6, j, 8), P(i + 0.6, j1, 8), P(i + 0.6, j1, h - 4), P(i + 0.6, j, h - 4)], '#d8eaf2', 0.5); B3(i + 0.4, j, i + 0.6, j1, h - 4, h, '#d8b44a'); break; }
      B3(i + 0.4, j, i + 0.6, j1, 0, h, '#9aa4ac'); poly([P(i + 0.6, j, 8), P(i + 0.6, j1, 8), P(i + 0.6, j1, h - 4), P(i + 0.6, j, h - 4)], '#cfe0ea', 0.55); break;
    case 'hsign': break; // 52차 후속: 국 이름 명판은 world가 plaqueArt로 3배 해상도로 따로 세운다 (여기서 1배 10px로 찍던 글씨는 휴대폰에서 뭉개졌다)
    case 'skyelev': {
      // 53차 승강기: 뒤 벽에 박힌 대리석 몸(앞으로 튀어나옴) · 문 둘(쑥 들어간 금빛 문짝 · 왼쪽 안쪽 벽이 보이는 깊이) · 금 문틀 · 층 바늘 · 부르는 단추 · 금 처마
      const yF = j + 0.45, DH = 66;
      const ops: [number, number][] = [[i + 0.9, i + 3.1], [i1 - 3.1, i1 - 0.9]];
      // 문짝 (안쪽 깊이 j + 0.18) — 두 짝 · 가운데 틈에서 새는 빛 · 결
      for (const [x0, x2] of ops) {
        const xm = (x0 + x2) / 2;
        for (const [a0, a1, col] of [[x0, xm, '#d9b860'], [xm, x2, '#cfae56']] as const) {
          poly([P(a0, j + 0.18, 0), P(a1, j + 0.18, 0), P(a1, j + 0.18, DH), P(a0, j + 0.18, DH)], col);
          for (let q = 1; q < 4; q++) { const xx = a0 + ((a1 - a0) * q) / 4; poly([P(xx, j + 0.18, 2), P(xx + 0.02, j + 0.18, 2), P(xx + 0.02, j + 0.18, DH - 2), P(xx, j + 0.18, DH - 2)], '#e8cc7a', 0.6); }
        }
        poly([P(xm - 0.015, j + 0.18, 0), P(xm + 0.015, j + 0.18, 0), P(xm + 0.015, j + 0.18, DH), P(xm - 0.015, j + 0.18, DH)], '#fff6cc');
        poly([P(x0 + 0.08, j + 0.18, DH - 20), P(x0 + 0.5, j + 0.18, DH - 4), P(x0 + 0.62, j + 0.18, DH - 4), P(x0 + 0.2, j + 0.18, DH - 20)], '#ffffff', 0.35); // 반짝임
        // 안쪽 왼벽 (깊이가 보인다) · 바닥 문턱
        poly([P(x0, j + 0.18, 0), P(x0, yF, 0), P(x0, yF, DH + 2), P(x0, j + 0.18, DH + 2)], '#cfc6b2');
        poly([P(x0, j + 0.18, 0), P(x2, j + 0.18, 0), P(x2, yF, 0), P(x0, yF, 0)], '#b8b0a0');
      }
      // 앞면 (문 자리를 비우고 기둥 셋 · 위 띠)
      const front = (x0: number, x2: number, z0: number, z1: number, col: string) => poly([P(x0, yF, z0), P(x2, yF, z0), P(x2, yF, z1), P(x0, yF, z1)], col);
      front(i, ops[0][0], 0, h, '#f6f1e6'); front(ops[0][1], ops[1][0], 0, h, '#f6f1e6'); front(ops[1][1], i1, 0, h, '#f6f1e6');
      front(i, i1, DH + 2, h, '#f6f1e6');
      poly([P(i1, j, 0), P(i1, yF, 0), P(i1, yF, h), P(i1, j, h)], '#ddd5c4'); // 오른쪽 옆면
      poly([P(i, j, h), P(i1, j, h), P(i1, yF, h), P(i, yF, h)], '#fffaf0'); // 윗면
      // 금 문틀 (앞으로 살짝 튀어나온 띠)
      for (const [x0, x2] of ops) {
        box(x0 - 0.12, yF, x0, yF + 0.05, 0, DH + 6, '#f2d27a', '#d9b04a', '#b8902e');
        box(x2, yF, x2 + 0.12, yF + 0.05, 0, DH + 6, '#f2d27a', '#d9b04a', '#b8902e');
        box(x0 - 0.12, yF, x2 + 0.12, yF + 0.05, DH + 2, DH + 8, '#f6dc8a', '#dcb452', '#bc9434');
        // 층 바늘 (반원 눈금판)
        const [cx, cy] = P((x0 + x2) / 2, yF, DH + 20);
        g.fillStyle = '#c9a23e'; g.beginPath(); g.ellipse(cx, cy, 13, 9, 0, Math.PI, 0); g.fill();
        g.fillStyle = '#fffbea'; g.beginPath(); g.ellipse(cx, cy, 11, 7.5, 0, Math.PI, 0); g.fill();
        g.strokeStyle = '#8a6a22'; g.lineWidth = 1; for (let q = 0; q <= 6; q++) { const a = Math.PI + (q / 6) * Math.PI; g.beginPath(); g.moveTo(cx + Math.cos(a) * 8.5, cy + Math.sin(a) * 5.8); g.lineTo(cx + Math.cos(a) * 10.5, cy + Math.sin(a) * 7.2); g.stroke(); }
        g.strokeStyle = '#b8282a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(-1.1) * 9, cy + Math.sin(-1.1) * 6); g.stroke();
      }
      // 부르는 단추 (두 문 사이 · 위아래 · 하나는 켜져 있다)
      { const xb = (ops[0][1] + ops[1][0]) / 2; box(xb - 0.12, yF, xb + 0.12, yF + 0.05, 30, 46, '#e8dcc0', '#d6c8a8', '#bcae8e'); const [bx1, by1] = P(xb + 0.02, yF + 0.05, 42), [bx2, by2] = P(xb + 0.02, yF + 0.05, 35); g.fillStyle = '#fff2a8'; g.beginPath(); g.arc(bx1, by1, 2.2, 0, Math.PI * 2); g.fill(); g.fillStyle = '#9a8a6a'; g.beginPath(); g.arc(bx2, by2, 2.2, 0, Math.PI * 2); g.fill(); }
      // 금 처마
      box(i - 0.05, j, i1 + 0.05, yF + 0.1, h - 6, h, '#f6dc8a', '#d9b04a', '#b8902e');
      box(i, yF, i1, yF + 0.04, 0, 6, '#d8d0c0', '#c8c0b0', '#b0a898');
      break;
    }
    case 'pwall': {
      // 53차 민원실 뒤 벽 (얇은 벽 — 앞면이 민원실을 본다): 대리석 허리판 · 금줄 · 번호 전광판 자리 · 금빛 시계 · 왼쪽 끝 기둥
      const y0 = j + 0.72;
      box(i, y0, i1, j1, 0, h, '#fffaf0', '#f6f1e6', '#ddd5c4');
      const onF = (x0: number, x2: number, z0: number, z1: number, col: string, a = 1) => poly([P(x0, j1, z0), P(x2, j1, z0), P(x2, j1, z1), P(x0, j1, z1)], col, a);
      onF(i, i1, 0, 8, '#c8bea8'); onF(i, i1, 8, 38, '#ece6da'); onF(i, i1, 38, 40, '#c9a23e'); onF(i, i1, 40, 41, '#f2dc98'); onF(i, i1, h - 6, h, '#c9a23e');
      for (let x = i + 1; x < i1; x += 1.5) onF(x, x + 0.03, 10, 36, '#d8d0c0');
      // 번호 전광판 (글자는 world가 붙인다)
      onF(11.4, 17.6, 60, 88, '#2a2620'); onF(11.5, 17.5, 61, 87, '#14120e'); onF(11.4, 17.6, 88, 90, '#c9a23e');
      // 금빛 시계
      { const [cx, cy] = P(23, j1, 72); g.fillStyle = '#c9a23e'; g.beginPath(); g.ellipse(cx, cy, 11, 12, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#fffbea'; g.beginPath(); g.ellipse(cx, cy, 9, 10, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#3a2a10'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx, cy - 7); g.moveTo(cx, cy); g.lineTo(cx + 5, cy + 2); g.stroke(); }
      // 왼쪽 끝 (복도와 만나는 곳) 기둥
      box(i, y0 - 0.1, i + 0.4, j1 + 0.08, 0, h + 4, '#fffaf0', '#f2ecdf', '#d8d0bf');
      box(i - 0.04, y0 - 0.14, i + 0.44, j1 + 0.12, h, h + 6, '#f6dc8a', '#d9b04a', '#b8902e');
      break;
    }
    case 'glasswall': {
      // 53차 복도 오른쪽 유리 난간: 낮은 대리석 턱 · 유리 (너머는 하늘) · 금 손잡이 · 기둥
      const x0 = i, x2 = i + 0.22;
      box(x0, j, x2, j1, 0, 14, '#fbf8f0', '#ece6da', '#d8d0c0');
      poly([P(x0 + 0.11, j, 14), P(x0 + 0.11, j1, 14), P(x0 + 0.11, j1, h - 2), P(x0 + 0.11, j, h - 2)], '#d6ecf6', 0.28);
      poly([P(x0 + 0.11, j + 0.2, 20), P(x0 + 0.11, j + 0.5, 20), P(x0 + 0.11, j + 0.9, h - 10), P(x0 + 0.11, j + 0.6, h - 10)], '#ffffff', 0.35);
      box(x0 + 0.06, j, x0 + 0.16, j + 0.06, 14, h - 2, '#f2d27a', '#d9b04a', '#b8902e');
      box(x0, j, x2, j1, h - 3, h, '#f6dc8a', '#d9b04a', '#b8902e');
      break;
    }
    case 'wcstall': {
      // 53차 화장실 칸: 안쪽 변기와 물통 → 왼쪽 칸막이(마지막 칸은 오른쪽도) → 앞 문 (닫힘 · 사용 중 등 / v%3 == 2면 반쯤 열림)
      const fv = f.v ?? 0, open = fv % 3 === 2, last = fv >= 10;
      B3(i + 0.3, j + 0.04, i1 - 0.3, j + 0.22, 14, 34, '#f4f6f8');
      B3(i + 0.36, j + 0.22, i1 - 0.36, j + 0.7, 0, 12, '#eef2f4');
      { const [bx, by] = P(i + 0.5, j + 0.48, 13); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(bx, by, 9, 5, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#cfe0e8'; g.beginPath(); g.ellipse(bx, by + 0.5, 6, 3, 0, 0, Math.PI * 2); g.fill(); }
      const part = (x: number) => box(x, j, x + 0.05, j1, 5, h, '#eef2f4', '#dfe6ea', '#c8d0d6');
      part(i); if (last) part(i1 - 0.05);
      box(i, j1 - 0.06, i1, j1, h - 3, h, '#c9a23e', '#b8902e', '#a07e26'); // 위 금줄
      const x0 = i + 0.07, x2 = i1 - 0.02;
      if (!open) {
        poly([P(x0, j1, 5), P(x2, j1, 5), P(x2, j1, h - 4), P(x0, j1, h - 4)], (Math.round(i) % 2) ? '#d6e2ea' : '#dce6ec');
        poly([P(x0 + 0.04, j1, 7), P(x2 - 0.04, j1, 7), P(x2 - 0.04, j1, h - 6), P(x0 + 0.04, j1, h - 6)], '#e6eef2');
        const [hx, hy] = P(x2 - 0.16, j1, h / 2); g.fillStyle = '#c9a23e'; g.fillRect(Math.round(hx) - 1, Math.round(hy) - 3, 2, 6);
        const [lx, ly] = P(x0 + 0.38, j1, h - 12); g.fillStyle = fv % 3 === 1 ? '#e85a5a' : '#5ac87a'; g.fillRect(Math.round(lx), Math.round(ly), 5, 2);
      } else {
        // 안으로 반쯤 열린 문 (경첩은 왼쪽)
        const a = 1.05, L = x2 - x0, xe = x0 + Math.cos(a) * L, ye = j1 - Math.sin(a) * L;
        poly([P(x0, j1, 5), P(xe, ye, 5), P(xe, ye, h - 4), P(x0, j1, h - 4)], '#cddae2');
        poly([P(x0, j1, 5), P(x0 + 0.05, j1, 5), P(x0 + 0.05, j1, h - 4), P(x0, j1, h - 4)], '#b8c4cc');
      }
      break;
    }
    case 'hsinks': {
      // 53차 세면대 (왼쪽 벽에 붙어 오른쪽을 본다): 대리석 몸 · 둥근 대야 셋 · 금 수도꼭지 · 벽의 금테 거울
      box(i + 0.1, j, i + 0.62, j1, 0, h - 4, '#e6e0d4', '#ddd6c8', '#cfc8b8');
      box(i + 0.06, j - 0.02, i + 0.66, j1 + 0.02, h - 4, h, '#fffcf6', '#ece6da', '#ddd6c8');
      for (let k = 0; k < d; k++) {
        const [bx, by] = P(i + 0.38, j + k + 0.5, h); g.fillStyle = '#e2e8ec'; g.beginPath(); g.ellipse(bx, by, 8, 4, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#c6d8e2'; g.beginPath(); g.ellipse(bx, by + 0.5, 5.5, 2.5, 0, 0, Math.PI * 2); g.fill();
        box(i + 0.1, j + k + 0.46, i + 0.2, j + k + 0.54, h, h + 7, '#f2d27a', '#d9b04a', '#b8902e');
        // 거울 (벽 i 면)
        poly([P(i, j + k + 0.12, h + 8), P(i, j + k + 0.88, h + 8), P(i, j + k + 0.88, h + 40), P(i, j + k + 0.12, h + 40)], '#c9a23e');
        poly([P(i, j + k + 0.16, h + 10), P(i, j + k + 0.84, h + 10), P(i, j + k + 0.84, h + 38), P(i, j + k + 0.16, h + 38)], '#cfe6f2');
        poly([P(i, j + k + 0.3, h + 14), P(i, j + k + 0.45, h + 14), P(i, j + k + 0.7, h + 34), P(i, j + k + 0.55, h + 34)], '#ffffff', 0.5);
      }
      break;
    }
    case 'mopcart': {
      // 53차 청소 수레: 회색 수레 · 노란 물통 · 걸레 자루 · '청소 중' 표지
      B3(i + 0.2, j + 0.25, i1 - 0.2, j1 - 0.25, 2, 10, '#8a9096');
      { const [bx, by] = P(i + 0.42, j + 0.5, 10); g.fillStyle = '#e8c23a'; g.fillRect(Math.round(bx) - 6, Math.round(by) - 9, 12, 9); g.fillStyle = '#9ad0e8'; g.beginPath(); g.ellipse(bx, by - 9, 6, 2.5, 0, 0, Math.PI * 2); g.fill(); }
      seg2(g, P(i + 0.42, j + 0.5, 12), P(i + 0.55, j + 0.42, h + 10), '#a8804c', 1.5);
      { const [sx, sy] = P(i1 - 0.25, j + 0.5, 0); g.fillStyle = '#f2c23a'; g.beginPath(); g.moveTo(sx - 5, sy); g.lineTo(sx, sy - 16); g.lineTo(sx + 5, sy); g.closePath(); g.fill(); g.fillStyle = '#2a2a2a'; g.fillRect(Math.round(sx) - 1, Math.round(sy) - 11, 2, 5); }
      break;
    }
    case 'shipmodel': {
      // 53차 환생국: 금 받침 위 작은 흰 우주선 모형
      B3(i + 0.25, j + 0.25, i1 - 0.25, j1 - 0.25, 0, 18, '#ece6da');
      const [sx, sy] = P(i + 0.5, j + 0.5, 18);
      g.fillStyle = '#c9a23e'; g.fillRect(Math.round(sx) - 1, Math.round(sy) - 6, 2, 6);
      g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(sx, sy - 22); g.quadraticCurveTo(sx + 6, sy - 14, sx + 5, sy - 6); g.lineTo(sx - 5, sy - 6); g.quadraticCurveTo(sx - 6, sy - 14, sx, sy - 22); g.fill();
      g.fillStyle = '#8ac8f2'; g.beginPath(); g.arc(sx, sy - 14, 2, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#e8c86a'; g.beginPath(); g.moveTo(sx - 5, sy - 8); g.lineTo(sx - 9, sy - 4); g.lineTo(sx - 4, sy - 6); g.fill(); g.beginPath(); g.moveTo(sx + 5, sy - 8); g.lineTo(sx + 9, sy - 4); g.lineTo(sx + 4, sy - 6); g.fill();
      break;
    }
    case 'rhscreens': {
      // 53차 하계국(156차에 현실지옥국에서 이름을 바꿈): 뒤 벽의 큰 화면 둘 — 왼쪽은 아래 세상 거리(파란 하늘 · 건물 · 차 불빛), 오른쪽은 지옥(검붉은 불길 · 망자 그림자)
      const yS = j + 0.08, scr = (x0: number, x2: number, z0: number, z1: number, col: string, a = 1) => poly([P(x0, yS, z0), P(x2, yS, z0), P(x2, yS, z1), P(x0, yS, z1)], col, a);
      B3(i + 0.2, j + 0.1, i1 - 0.2, j + 0.5, 0, 16, '#d8d0c0');
      for (const [x0, x2, hell] of [[i + 0.1, i + 2.4, false], [i + 2.6, i1 - 0.1, true]] as const) {
        scr(x0, x2, 18, h, '#2a2a2e'); scr(x0 + 0.06, x2 - 0.06, 20, h - 2, hell ? '#3a0e0a' : '#7ab8e8');
        if (!hell) { scr(x0 + 0.06, x2 - 0.06, 20, 30, '#4a5a6a'); for (let q = 0; q < 7; q++) { const xb = x0 + 0.12 + q * ((x2 - x0 - 0.24) / 7), hh = 32 + ((q * 13) % 5) * 5; scr(xb, xb + 0.22, 30, hh, ['#d8dce2', '#b8c0c8', '#c8ccd2'][q % 3]); } for (let q = 0; q < 6; q++) { const [cx, cy] = P(x0 + 0.2 + q * 0.33, yS, 24); g.fillStyle = q % 2 ? '#f2e27a' : '#e85a4a'; g.fillRect(Math.round(cx), Math.round(cy), 2, 1); } }
        else { for (let q = 0; q < 9; q++) { const xb = x0 + 0.1 + q * ((x2 - x0 - 0.2) / 9); const [fx, fy] = P(xb, yS, 22); g.fillStyle = q % 2 ? '#e8501e' : '#f2a03a'; g.beginPath(); g.moveTo(fx - 3, fy); g.quadraticCurveTo(fx - 1, fy - 14 - (q % 3) * 6, fx + 1, fy - 22 - (q % 4) * 4); g.quadraticCurveTo(fx + 3, fy - 10, fx + 4, fy); g.closePath(); g.fill(); } for (let q = 0; q < 3; q++) { const [px, py] = P(x0 + 0.5 + q * 0.6, yS, 22); g.fillStyle = '#140404'; g.fillRect(Math.round(px), Math.round(py) - 10, 3, 10); g.beginPath(); g.arc(px + 1.5, py - 12, 2, 0, Math.PI * 2); g.fill(); } }
        scr(x0, x2, h - 2, h, '#c9a23e');
      }
      break;
    }
    case 'cellbars': {
      // 53차 감옥 창살: 은빛 세로 막대 · 가로 띠 셋 (v 0 = i 방향 줄 · 1 = 문(자물쇠) · 2 = j 방향 칸막이)
      const bar = (a: Pt, b2: Pt) => { seg2(g, a, b2, '#6a6e76', 2.2); seg2(g, [a[0] - 0.6, a[1]], [b2[0] - 0.6, b2[1]], '#d0d4da', 0.8); };
      if (f.v === 2) {
        for (let y = j; y <= j1 + 0.001; y += 0.17) bar(P(i + 0.5, y, 0), P(i + 0.5, y, h));
        for (const zz of [6, 36, h - 4]) seg2(g, P(i + 0.5, j, zz), P(i + 0.5, j1, zz), '#8a8e96', 2.5);
      } else {
        for (let x = i; x <= i1 + 0.001; x += 0.17) bar(P(x, j + 0.5, 0), P(x, j + 0.5, h));
        for (const zz of [6, 36, h - 4]) seg2(g, P(i, j + 0.5, zz), P(i1, j + 0.5, zz), '#8a8e96', 2.5);
        if (f.v === 1) { box(i + 0.62, j + 0.46, i + 0.86, j + 0.6, 28, 42, '#a8acb2', '#8a8e96', '#6a6e76'); const [kx, ky] = P(i + 0.74, j + 0.6, 34); g.fillStyle = '#2a2a2e'; g.fillRect(Math.round(kx) - 1, Math.round(ky) - 2, 2, 4); }
      }
      break;
    }
    case 'bunk': {
      // 53차 감옥 침상: 돌 받침 · 얇은 매트 · 개킨 담요
      B3(i + 0.05, j + 0.1, i1 - 0.05, j1 - 0.1, 0, h - 4, '#b8b4ac');
      box(i + 0.1, j + 0.15, i1 - 0.1, j1 - 0.15, h - 4, h, '#ece8e0', '#d8d4cc', '#c4c0b8');
      B3(i1 - 0.6, j + 0.2, i1 - 0.15, j1 - 0.2, h, h + 4, '#8a9ab0');
      break;
    }
    case 'bucket': { const [bx, by] = P(i + 0.5, j + 0.5, 0); g.fillStyle = '#8a8e96'; g.fillRect(Math.round(bx) - 6, Math.round(by) - 12, 12, 12); g.fillStyle = '#5a5e66'; g.beginPath(); g.ellipse(bx, by - 12, 6, 2.5, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#6a6e76'; g.lineWidth = 1; g.beginPath(); g.arc(bx, by - 14, 6, Math.PI, 0); g.stroke(); break; }
    case 'scrawl': { // 54차 감옥 뒷벽의 분필 낙서: 날짜 세기 · 날개 · 하트 · 창살 밖의 해 · 바닥의 분필 토막
      const on = (u: number, z: number) => P(i + u, j + 0.04, z);
      const st = (pts: [number, number][], c: string, wd = 1.4) => { g.strokeStyle = c; g.lineWidth = wd; g.lineCap = 'round'; g.beginPath(); pts.forEach(([u, z], n) => { const [x, y] = on(u, z); if (n) g.lineTo(x, y); else g.moveTo(x, y); }); g.stroke(); };
      for (let q = 0; q < 4; q++) st([[0.12 + q * 0.07, 58], [0.14 + q * 0.07, 46]], 'rgba(242,238,230,0.85)');
      st([[0.08, 49], [0.4, 55]], 'rgba(242,238,230,0.85)');
      for (let q = 0; q < 3; q++) st([[0.5 + q * 0.07, 60], [0.52 + q * 0.07, 49]], 'rgba(242,238,230,0.7)');
      st([[0.2, 32], [0.32, 40], [0.44, 34], [0.4, 26], [0.32, 30], [0.24, 26], [0.2, 32]], 'rgba(242,168,184,0.9)'); // 하트
      st([[0.55, 30], [0.68, 40], [0.8, 34], [0.7, 30], [0.62, 22], [0.55, 30]], 'rgba(154,208,240,0.85)'); st([[0.68, 40], [0.7, 18]], 'rgba(154,208,240,0.85)'); // 날개
      st([[0.78, 62], [0.86, 66], [0.92, 60], [0.86, 55], [0.78, 62]], 'rgba(242,210,122,0.85)'); // 해
      { const [x, y] = P(i + 0.45, j + 0.6, 0); g.fillStyle = '#f2eee6'; g.fillRect(Math.round(x) - 3, Math.round(y) - 2, 6, 2); } // 분필 토막
      break;
    }
    case 'keyrack': {
      // 53차 간수의 열쇠장: 작은 나무 장 · 열쇠 꾸러미
      B3(i + 0.25, j + 0.3, i1 - 0.25, j1 - 0.3, 0, h, '#8a6a42');
      for (let q = 0; q < 4; q++) { const [kx, ky] = P(i1 - 0.25, j + 0.38 + q * 0.08, h - 8 - (q % 2) * 6); g.fillStyle = '#d9b04a'; g.fillRect(Math.round(kx), Math.round(ky), 2, 5); g.beginPath(); g.arc(kx + 1, ky, 1.6, 0, Math.PI * 2); g.fill(); }
      break;
    }
    case 'stalls': { // 51차 화장실 칸: 흰 칸막이 · 문마다 손잡이와 '사용 중' 등 (발밑은 틈)
      B3(i, j + 0.1, i1, j + 0.25, 0, h, '#e8eef2');
      for (let k = 0; k < w; k++) {
        const x0 = i + k + 0.06, x2 = i + k + 0.94;
        poly([P(x0, j1 - 0.05, 4), P(x2, j1 - 0.05, 4), P(x2, j1 - 0.05, h - 6), P(x0, j1 - 0.05, h - 6)], k % 2 ? '#d6e2ea' : '#dfe8ee');
        B3(i + k, j + 0.25, i + k + 0.06, j1, 0, h - 2, '#c4ced6');
        const [hx2, hy2] = P(x2 - 0.15, j1 - 0.05, h / 2); g.fillStyle = '#9aa4ac'; g.fillRect(Math.round(hx2) - 1, Math.round(hy2) - 2, 2, 4);
        const [lx, ly] = P(x0 + 0.4, j1 - 0.05, h - 12); g.fillStyle = (k * 7) % 3 ? '#5ac87a' : '#e85a5a'; g.fillRect(Math.round(lx), Math.round(ly), 4, 2);
      }
      B3(i1 - 0.06, j + 0.25, i1, j1, 0, h - 2, '#c4ced6');
      break;
    }
    case 'sinks': { // 51차 세면대: 흰 대리석 상판 · 둥근 대야 · 금 수도꼭지 · 뒤 벽의 거울
      B3(i, j + 0.15, i1, j1 - 0.1, 0, h - 4, '#d8d2c6');
      box(i - 0.02, j + 0.1, i1 + 0.02, j1 - 0.05, h - 4, h, '#fbf9f4', '#e6e0d4', '#d2ccbe');
      for (let k = 0; k < w; k++) { const [x, y] = P(i + k + 0.5, j + 0.55, h); g.fillStyle = '#e2e8ec'; g.beginPath(); g.ellipse(x, y, 9, 4, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#c8d8e0'; g.beginPath(); g.ellipse(x, y + 0.5, 6, 2.6, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#d8b44a'; g.fillRect(Math.round(x) - 1, Math.round(y) - 8, 2, 6); g.fillRect(Math.round(x) - 1, Math.round(y) - 8, 5, 2); }
      poly([P(i + 0.1, j + 0.12, h + 8), P(i1 - 0.1, j + 0.12, h + 8), P(i1 - 0.1, j + 0.12, h + 34), P(i + 0.1, j + 0.12, h + 34)], '#cfe6f2');
      poly([P(i + 0.3, j + 0.12, h + 14), P(i + 0.7, j + 0.12, h + 14), P(i + 0.9, j + 0.12, h + 30), P(i + 0.5, j + 0.12, h + 30)], '#ffffff', 0.5);
      break;
    }
    case 'buffet': { // 51차 구내식당 배식대: 스테인리스 몸 · 유리 가림막 · 김이 오르는 통 · 만나 빵 바구니 · 쟁반 더미
      B3(i, j + 0.1, i1, j1 - 0.1, 0, h - 4, '#b8c0c8');
      box(i - 0.03, j + 0.05, i1 + 0.03, j1 - 0.05, h - 4, h, '#e8ecef', '#c8d0d6', '#aab4bc');
      const foods = ['#f2e2b0', '#e8a04a', '#a8d08a', '#f4f2ea', '#d86a4a', '#c8a07a'];
      for (let k = 0; k < w; k++) {
        const [x, y] = P(i + k + 0.5, j + 0.5, h);
        g.fillStyle = '#8a929a'; g.fillRect(Math.round(x) - 9, Math.round(y) - 3, 18, 6); g.fillStyle = foods[k % foods.length]; g.fillRect(Math.round(x) - 8, Math.round(y) - 2, 16, 4);
        if (k % 2 === 0) { g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - 3, y - 5); g.quadraticCurveTo(x - 6, y - 12, x - 2, y - 18); g.moveTo(x + 3, y - 5); g.quadraticCurveTo(x + 6, y - 13, x + 2, y - 20); g.stroke(); }
      }
      poly([P(i, j1 - 0.12, h + 2), P(i1, j1 - 0.12, h + 2), P(i1, j1 - 0.12, h + 18), P(i, j1 - 0.12, h + 18)], '#d8eef6', 0.35);
      { const [x, y] = P(i1 - 0.4, j + 0.5, h); for (let q = 0; q < 6; q++) { g.fillStyle = q % 2 ? '#c8c0b0' : '#d8d0c0'; g.fillRect(Math.round(x) - 8, Math.round(y) - 2 - q * 2, 16, 2); } }
      break;
    }
    case 'rope': {
      // 줄 세우는 기둥: 은빛 기둥 사이 붉은 줄
      for (let n = 0; n <= d; n++) { const y = j + Math.min(d - 0.15, n) + 0.15; B3(i + 0.42, y - 0.06, i + 0.58, y + 0.06, 0, h + 6, '#b8bcc0'); B3(i + 0.38, y - 0.1, i + 0.62, y + 0.1, 0, 2, '#8a8e92'); }
      for (let n = 0; n < d; n++) { const ya = j + n + 0.15, yb = j + n + 1.15; const [ax, ay] = P(i + 0.5, ya, h + 4), [bx, by] = P(i + 0.5, Math.min(j1 - 0.15, yb), h + 4); g.strokeStyle = '#a8201a'; g.lineWidth = 2; g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo((ax + bx) / 2, (ay + by) / 2 + 4, bx, by); g.stroke(); }
      break;
    }
    case 'labconsole': { // 92차 회당 관제 책상: 검은 쇠 책상 · 비스듬한 화면 셋(초록 심박 줄 · 붉은 경고 하나) · 버튼 줄 · 뒤로 늘어진 선
      B3(i + 0.05, j + 0.25, i1 - 0.05, j1 - 0.05, 0, h - 8, '#2a2c30');
      box(i + 0.05, j + 0.2, i1 - 0.05, j1, h - 8, h - 6, '#4a4e54', '#3a3d42', '#2e3034');
      const n = Math.max(2, Math.round(w)), sw = (w - 0.3) / n;
      for (let k = 0; k < n; k++) {
        const a = i + 0.15 + k * sw, b = a + sw - 0.08;
        poly([P(a, j + 0.3, h - 6), P(b, j + 0.3, h - 6), P(b, j + 0.18, h + 14), P(a, j + 0.18, h + 14)], '#121416');
        poly([P(a + 0.04, j + 0.31, h - 4), P(b - 0.04, j + 0.31, h - 4), P(b - 0.04, j + 0.2, h + 12), P(a + 0.04, j + 0.2, h + 12)], k === (f.v ? 0 : n - 1) ? '#2a0c0c' : '#08221a');
        const col = k === (f.v ? 0 : n - 1) ? '#ff5a4a' : '#5af0a0';
        g.strokeStyle = col; g.lineWidth = 1; g.beginPath();
        for (let q = 0; q <= 12; q++) { const t = q / 12, x = a + 0.06 + t * (b - a - 0.12), spike = q === 5 ? 8 : q === 6 ? -4 : q === 7 ? 3 : 0; const [px, py] = P(x, j + 0.26, h + 3 + spike); q ? g.lineTo(px, py) : g.moveTo(px, py); }
        g.stroke();
      }
      for (let k = 0; k < Math.round(w * 4); k++) { const [bx, by] = P(i + 0.2 + k * 0.24, j1 - 0.12, h - 6); g.fillStyle = k % 5 === 2 ? '#ff6a4a' : k % 3 ? '#6ac8ff' : '#f2d27a'; g.fillRect(Math.round(bx), Math.round(by) - 1, 2, 1); }
      break;
    }
    case 'podpipes': { // 92차 바닥 배관: 회색 관 두 줄이 복제실 뒤를 지나 · 이음 고리 · 가는 진주빛 흐름
      for (const [yy, col] of [[j + 0.3, '#6a6e74'], [j + 0.65, '#5a5e64']] as const) {
        poly([P(i, yy, 0), P(i1, yy, 0), P(i1, yy, 5), P(i, yy, 5)], col);
        poly([P(i, yy - 0.12, 5), P(i1, yy - 0.12, 5), P(i1, yy, 5), P(i, yy, 5)], '#8a9096');
        for (let x = i + 0.6; x < i1; x += 1.5) box(x, yy - 0.16, x + 0.12, yy + 0.04, 0, 6, '#9aa0a6', '#6a6e74', '#4a4e54');
      }
      for (let x = i + 0.3; x < i1; x += 0.5) { const [px, py] = P(x, j + 0.24, 6); g.fillStyle = 'rgba(220,240,240,0.7)'; g.fillRect(Math.round(px), Math.round(py), 2, 1); }
      break;
    }
    case 'clonepod': case 'podshell': { // 92차 원통 복제실: 쇠 받침 · 진주빛 유리 원통 · 위 뚜껑과 관 · 안에서 만들어지는 몸(김 서림) — podshell은 뒤 껍데기만 (앞 유리문은 장면이 그린다)
      const cx = i + w / 2, cy = j + d / 2, r = Math.min(w, d) / 2 - 0.12, top = h - 10;
      const C = (t: number, z: number, rr = r): Pt => P(cx + Math.cos(t) * rr, cy + Math.sin(t) * rr, z);
      const ring = (z: number, rr: number) => Array.from({ length: 33 }, (_, q) => C((q / 32) * Math.PI * 2, z, rr));
      const arc = (z: number, a0: number, a1: number, rr = r) => Array.from({ length: 17 }, (_, q) => C(a0 + ((a1 - a0) * q) / 16, z, rr));
      const shell = f.kind === 'podshell';
      // 받침 (두 단 원판)
      poly([...arc(0, -Math.PI / 4, (3 * Math.PI) / 4, r + 0.12), ...arc(6, (3 * Math.PI) / 4, -Math.PI / 4, r + 0.12)], '#3a3c40');
      poly(ring(6, r + 0.12), '#5a5e64'); poly(ring(7, r + 0.02), '#7a8086');
      // 뒤 반쪽 벽 (안쪽 — 어둡고, 진주빛)
      const back = [...arc(7, (3 * Math.PI) / 4, (7 * Math.PI) / 4), ...arc(top, (7 * Math.PI) / 4, (3 * Math.PI) / 4)];
      poly(back, '#1e2a30');
      const gl = g.createLinearGradient(0, C(0, top)[1], 0, C(0, 7)[1]); gl.addColorStop(0, 'rgba(180,230,236,0.25)'); gl.addColorStop(1, 'rgba(220,250,250,0.55)');
      g.fillStyle = gl; g.beginPath(); back.forEach((q, n) => (n ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.fill();
      // 안쪽 세로 빛줄
      for (let a = Math.PI; a < (7 * Math.PI) / 4; a += 0.35) { const [x0, y0] = C(a, 10, r * 0.98), [, y1] = C(a, top - 4, r * 0.98); g.fillStyle = 'rgba(230,255,255,0.18)'; g.fillRect(Math.round(x0), Math.round(y1), 1, Math.round(y0 - y1)); }
      {
        // 안에서 만들어지는 몸 (김 서린 유리 너머 흐릿한 모습 · 칸마다 다르다: 0 거의 다 된 몸 · 1 빈 칸 · 2 반쯤 · 3 빛 덩어리)
        const [bx, by] = C(0, 8, 0);
        if (f.v === 0 || f.v === 2) {
          g.globalAlpha = f.v === 0 ? 0.5 : 0.28; g.fillStyle = '#c8d8dc';
          g.beginPath(); g.ellipse(bx, by - 46, 5, 6, 0, 0, Math.PI * 2); g.fill();
          g.beginPath(); g.moveTo(bx - 7, by - 38); g.lineTo(bx + 7, by - 38); g.lineTo(bx + 5, by - 14); g.lineTo(bx + 3, by - 2); g.lineTo(bx - 3, by - 2); g.lineTo(bx - 5, by - 14); g.closePath(); g.fill();
          if (f.v === 2) { g.fillStyle = '#8ad8e0'; for (let q = 0; q < 10; q++) g.fillRect(Math.round(bx - 6 + Math.random() * 12), Math.round(by - 50 + q * 5), 2, 2); }
          g.globalAlpha = 1;
        } else if (f.v === 3) {
          const og = g.createRadialGradient(bx, by - 30, 1, bx, by - 30, 14); og.addColorStop(0, 'rgba(255,250,230,0.9)'); og.addColorStop(1, 'rgba(200,240,240,0)'); g.fillStyle = og; g.fillRect(bx - 14, by - 44, 28, 28);
        }
      }
      if (!shell) {
        // 앞 유리 (김 서림 · 반사)
        const front = [...arc(7, -Math.PI / 4, (3 * Math.PI) / 4), ...arc(top, (3 * Math.PI) / 4, -Math.PI / 4)];
        g.fillStyle = 'rgba(210,236,240,0.34)'; g.beginPath(); front.forEach((q, n) => (n ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.fill();
        const fog = g.createLinearGradient(0, C(0, top)[1], 0, C(0, 7)[1]); fog.addColorStop(0, 'rgba(240,250,250,0.05)'); fog.addColorStop(0.7, 'rgba(240,250,250,0.25)'); fog.addColorStop(1, 'rgba(240,250,250,0.55)');
        g.fillStyle = fog; g.beginPath(); front.forEach((q, n) => (n ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.fill();
        for (const a of [0.1, 0.35]) { const [x0, y0] = C(a, 14), [, y1] = C(a, top - 6); g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillRect(Math.round(x0), Math.round(y1), 1, Math.round(y0 - y1)); }
        // 문 테 (닫힌 문 가장자리 금선)
        for (const a of [0.15, 1.25]) { const [x0, y0] = C(a, 8), [, y1] = C(a, top - 2); g.fillStyle = '#c9a23e'; g.fillRect(Math.round(x0), Math.round(y1), 1, Math.round(y0 - y1)); }
        // 상태 불빛 (초록 · 노랑)
        { const [lx, ly] = C(Math.PI / 4, top - 6, r + 0.02); g.fillStyle = f.v === 1 ? '#6a7074' : f.v === 0 ? '#5af0a0' : '#f2d24a'; g.fillRect(Math.round(lx) - 1, Math.round(ly), 3, 2); }
      }
      // 위 뚜껑 (두꺼운 쇠 고리 · 가운데 관 · 천장으로 오르는 굵은 관)
      poly([...arc(top, -Math.PI / 4, (3 * Math.PI) / 4, r + 0.1), ...arc(top + 8, (3 * Math.PI) / 4, -Math.PI / 4, r + 0.1)], '#4a4e54');
      poly(ring(top + 8, r + 0.1), '#6a6e74'); poly(ring(top + 8, r * 0.5), '#3a3c40');
      { const [tx2, ty2] = C(0, top + 8, 0); g.fillStyle = '#5a5e64'; g.fillRect(Math.round(tx2) - 4, Math.round(ty2) - 24, 8, 24); g.fillStyle = '#7a8086'; g.fillRect(Math.round(tx2) - 4, Math.round(ty2) - 24, 2, 24); g.fillStyle = '#3a3c40'; g.fillRect(Math.round(tx2) - 5, Math.round(ty2) - 14, 10, 3); }
      // 받침 앞의 진주빛 줄 (켜져 있다)
      { const ln = arc(6.5, -Math.PI / 4, (3 * Math.PI) / 4, r + 0.08); g.strokeStyle = shell ? 'rgba(240,220,150,0.9)' : 'rgba(170,240,240,0.8)'; g.lineWidth = 1.5; g.beginPath(); ln.forEach((q, n) => (n ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.stroke(); }
      break;
    }
    case 'cosmictile': { // 93차 샤워존: 우주 빛깔 타일 — 짙은 남보라 바탕 · 성운 · 별 · 은빛 줄눈 · 금 테두리
      const zone: Pt[] = [P(i, j, 0), P(i + w, j, 0), P(i + w, j + d, 0), P(i, j + d, 0)];
      g.save(); g.beginPath(); zone.forEach((q, n) => (n ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.clip();
      const xs = zone.map((q) => q[0]), ys = zone.map((q) => q[1]);
      const X0 = Math.min(...xs), X1 = Math.max(...xs), Y0 = Math.min(...ys), Y1 = Math.max(...ys);
      const bg = g.createLinearGradient(X0, Y0, X1, Y1); bg.addColorStop(0, '#120c2e'); bg.addColorStop(0.5, '#1c1444'); bg.addColorStop(1, '#0c1430'); g.fillStyle = bg; g.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
      let sd = 4101 + i * 31 + j; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
      for (const [cx2, cy2, rr, col] of [[0.3, 0.35, 0.5, '120,70,200'], [0.72, 0.62, 0.45, '40,150,190'], [0.5, 0.15, 0.3, '200,90,160']] as const) {
        const x = X0 + (X1 - X0) * cx2, y = Y0 + (Y1 - Y0) * cy2, R2 = (X1 - X0) * rr;
        const ng = g.createRadialGradient(x, y, 1, x, y, R2); ng.addColorStop(0, `rgba(${col},0.5)`); ng.addColorStop(1, `rgba(${col},0)`); g.fillStyle = ng; g.fillRect(x - R2, y - R2, R2 * 2, R2 * 2);
      }
      for (let q = 0; q < 70; q++) { const x = X0 + r() * (X1 - X0), y = Y0 + r() * (Y1 - Y0), big = r() < 0.12; g.fillStyle = big ? '#ffffff' : r() < 0.5 ? 'rgba(230,240,255,0.8)' : 'rgba(200,190,255,0.6)'; g.fillRect(Math.round(x), Math.round(y), big ? 2 : 1, 1); if (big) { g.fillStyle = 'rgba(255,255,255,0.45)'; g.fillRect(Math.round(x) - 1, Math.round(y), 4, 1); g.fillRect(Math.round(x) + 0.5, Math.round(y) - 1, 1, 3); } }
      g.restore();
      // 줄눈 (타일 경계: 은빛 가는 줄)
      g.strokeStyle = 'rgba(190,180,255,0.32)'; g.lineWidth = 1;
      for (let a = 1; a < w; a++) { const p0 = P(i + a, j, 0), p1 = P(i + a, j + d, 0); g.beginPath(); g.moveTo(p0[0], p0[1]); g.lineTo(p1[0], p1[1]); g.stroke(); }
      for (let b2 = 1; b2 < d; b2++) { const p0 = P(i, j + b2, 0), p1 = P(i + w, j + b2, 0); g.beginPath(); g.moveTo(p0[0], p0[1]); g.lineTo(p1[0], p1[1]); g.stroke(); }
      // 금 테두리 (두 겹)
      g.strokeStyle = '#c9a23e'; g.lineWidth = 1.6; g.beginPath(); zone.forEach((q, n) => (n ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.stroke();
      const inner: Pt[] = [P(i + 0.12, j + 0.12, 0), P(i + w - 0.12, j + 0.12, 0), P(i + w - 0.12, j + d - 0.12, 0), P(i + 0.12, j + d - 0.12, 0)];
      g.strokeStyle = 'rgba(232,212,140,0.55)'; g.lineWidth = 0.8; g.beginPath(); inner.forEach((q, n) => (n ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.stroke();
      break;
    }
    case 'ethtank': { // 92차 에틸라 탱크: 쇠 받침 위 둥근 유리 통 · 반쯤 찬 진주빛 가루 · 떠오르는 알갱이 · 쇠 띠 · 위의 관
      const cx = i + 0.5, cy = j + 0.5, r = 0.36;
      const C = (t: number, z: number, rr = r): Pt => P(cx + Math.cos(t) * rr, cy + Math.sin(t) * rr, z);
      const arc = (z: number, a0: number, a1: number, rr = r) => Array.from({ length: 13 }, (_, q) => C(a0 + ((a1 - a0) * q) / 12, z, rr));
      const ring = (z: number, rr = r) => Array.from({ length: 25 }, (_, q) => C((q / 24) * Math.PI * 2, z, rr));
      const F0 = -Math.PI / 4, F1 = (3 * Math.PI) / 4;
      poly([...arc(0, F0, F1, r + 0.06), ...arc(5, F1, F0, r + 0.06)], '#3a3c40'); poly(ring(5, r + 0.06), '#5a5e64');
      poly([...arc(5, F1, F0 + 2 * Math.PI), ...arc(h - 6, F0 + 2 * Math.PI, F1)], '#2a343a'); // 뒤 안쪽
      const lv = 5 + (h - 11) * (0.45 + ((f.v ?? 0) % 3) * 0.12);
      poly([...arc(5, F0, F1), ...arc(lv, F1, F0)], '#dcefee'); poly(ring(lv, r * 0.98), '#f4fbfa');
      for (let q = 0; q < 10; q++) { const [px, py] = C(Math.random() * Math.PI * 2, lv + 3 + Math.random() * (h - lv - 12), r * Math.random()); g.fillStyle = 'rgba(240,255,255,0.85)'; g.fillRect(Math.round(px), Math.round(py), 1, 1); }
      g.fillStyle = 'rgba(200,230,235,0.25)'; g.beginPath(); [...arc(5, F0, F1), ...arc(h - 6, F1, F0)].forEach((q, n) => (n ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.fill();
      { const [x0, y0] = C(0.2, 8), [, y1] = C(0.2, h - 9); g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(Math.round(x0), Math.round(y1), 1, Math.round(y0 - y1)); }
      for (const z of [Math.round(h * 0.33), Math.round(h * 0.66)]) poly([...arc(z - 1.5, F0, F1, r + 0.02), ...arc(z + 1.5, F1, F0, r + 0.02)], '#6a6e74');
      poly([...arc(h - 6, F0, F1, r + 0.05), ...arc(h, F1, F0, r + 0.05)], '#4a4e54'); poly(ring(h, r + 0.05), '#7a8086');
      { const [tx2, ty2] = C(0, h, 0); g.fillStyle = '#5a5e64'; g.fillRect(Math.round(tx2) - 2, Math.round(ty2) - 14, 4, 14); g.fillStyle = '#3a3c40'; g.fillRect(Math.round(tx2) - 3, Math.round(ty2) - 8, 6, 2); }
      break;
    }
    case 'ethcircle': { // 88차 에틸라 부활 원: 바닥에 새긴 둥근 돌 고리 둘 · 사이를 채운 진주빛 가루 · 고리의 금 상감 · 가루 빛이 은은하다
      const cx = i + w / 2, cy = j + d / 2, rx = w / 2 - 0.08, ry = d / 2 - 0.08;
      const ring = (k: number, z: number, col: string, a = 1) => { const pts: Pt[] = []; for (let n = 0; n < 40; n++) { const t = (n / 40) * Math.PI * 2; pts.push(P(cx + Math.cos(t) * rx * k, cy + Math.sin(t) * ry * k, z)); } poly(pts, col, a); };
      ring(1, 0, '#2a2422'); ring(0.94, 1, '#5a504a'); ring(0.86, 1, '#cdbf9e'); ring(0.8, 1, '#3a3230'); ring(0.74, 1, night ? '#9ec8cc' : '#c8e4e6'); ring(0.6, 1, night ? '#b8e2e6' : '#e4f4f4'); ring(0.42, 1, night ? '#c4b4ec' : '#d8ccf2', 0.85); ring(0.24, 1, '#f4feff', 0.9);
      for (let n = 0; n < 12; n++) { const t = (n / 12) * Math.PI * 2; const [sx, sy] = P(cx + Math.cos(t) * rx * 0.83, cy + Math.sin(t) * ry * 0.83, 1); g.fillStyle = '#d8b050'; g.fillRect(Math.round(sx) - 1, Math.round(sy), 2, 1); }
      for (let n = 0; n < 26; n++) { const t = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 0.7; const [sx, sy] = P(cx + Math.cos(t) * rx * r, cy + Math.sin(t) * ry * r, 1); g.fillStyle = n % 3 ? '#ffffff' : '#c4b4ec'; g.fillRect(Math.round(sx), Math.round(sy), 1, 1); }
      break;
    }
    case 'ethurn': { // 88차 에틸라 가루 단지: 검은 돌 받침 위 배 불룩한 청동 단지 · 열린 입에서 진주빛 가루가 빛난다 · 국자
      B3(i + 0.2, j + 0.2, i1 - 0.2, j1 - 0.2, 0, 6, '#2a2422');
      const [bx, by] = P(i + 0.5, j + 0.5, 6);
      g.fillStyle = '#4a3a26'; g.beginPath(); g.ellipse(bx, by - 9, 9, 10, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#6a5434'; g.beginPath(); g.ellipse(bx - 2, by - 11, 6, 7, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#c9a23e'; g.fillRect(Math.round(bx) - 9, Math.round(by) - 10, 18, 1.5);
      g.fillStyle = '#3a2c1c'; g.fillRect(Math.round(bx) - 5, Math.round(by) - 21, 10, 3);
      g.fillStyle = night ? '#b8e2e6' : '#e4f4f4'; g.beginPath(); g.ellipse(bx, by - 21, 5, 2, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ffffff'; g.fillRect(Math.round(bx) - 1, Math.round(by) - 22, 2, 1);
      g.globalAlpha = 0.18; g.fillStyle = '#c8f0f4'; g.beginPath(); g.ellipse(bx, by - 24, 10, 6, 0, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
      g.strokeStyle = '#8a7a5a'; g.lineWidth = 1; g.beginPath(); g.moveTo(bx + 2, by - 21); g.lineTo(bx + 8, by - 30); g.stroke();
      if (f.v === 1) { g.fillStyle = '#e4f4f4'; for (const [dx, dy] of [[-11, -2], [10, 1], [-6, 3]] as const) g.fillRect(Math.round(bx + dx), Math.round(by + dy), 1, 1); }
      break;
    }
    case 'ethshelf': { // 88차 왼쪽 벽 에틸라 단지 선반: 검은 나무 선반 세 단 · 크기가 다른 유리 · 돌 단지마다 진주빛 가루 · 이름표
      const L0 = i + 0.08, L1 = i + 0.42;
      box(L0, j + 0.05, L1, j1 - 0.05, 0, h, '#2a1e18', '#3a2a20', '#22160f');
      for (const z of [4, h * 0.36, h * 0.68]) {
        box(L0, j + 0.05, i + 0.5, j1 - 0.05, z, z + 2, '#5a4430', '#4a3626', '#3a2a1c');
        for (let n = 0; n < d * 3 - 1; n++) {
          const yy = j + 0.25 + n * 0.32, big = (n + Math.round(z)) % 3 === 0, ht = big ? 9 : 6;
          const [jx, jy] = P(i + 0.3, yy, z + 2);
          g.fillStyle = (n + (f.v ?? 0)) % 2 ? '#3a4a52' : '#4a3a2a'; g.fillRect(Math.round(jx) - 2, Math.round(jy) - ht, 4, ht);
          g.fillStyle = (n % 3) === 1 ? '#c4b4ec' : night ? '#b8e2e6' : '#dff2f4'; g.fillRect(Math.round(jx) - 2, Math.round(jy) - ht + 2, 4, Math.max(2, ht - 4));
          g.fillStyle = '#e8dcc0'; g.fillRect(Math.round(jx) - 1, Math.round(jy) - 3, 2, 1);
        }
      }
      break;
    }
    case 'offerbox': box(i + 0.25, j + 0.25, i1 - 0.25, j1 - 0.25, 0, h, '#5a3a22', '#4a2e1a', '#3a2414'); faceL(i + 0.35, i1 - 0.35, h - 6, h - 4, '#c9a23e'); { const [sx, sy] = P(i + 0.5, j + 0.5, h); g.fillStyle = '#0c0806'; g.fillRect(Math.round(sx) - 3, Math.round(sy) - 1, 6, 2); } break;
    case 'minbar': B3(i, j, i1, j1, 0, h, '#8a6a3a'); for (let n = 1; n < 4; n++) B3(i, j + (n - 1) * d / 4, i1, j + (n * d) / 4, 0, (h * n) / 4, '#a07a4a'); break;
    case 'vaultdoor': {
      // 84차 지옥 은행의 원형 금고문 (뒤 벽에 박힘): 검은 돌 틀 · 금 테 · 둥근 쇠문(고리 · 볼트 열여섯) · 붉게 새긴 봉인 고리 · 손잡이 바퀴 · 경첩
      const yy = j1 - 0.04, cx = i + w / 2, zc = h * 0.52, r = Math.min(h * 0.42, ((w - 0.6) * 35.8) / 2), T = 35.8;
      const ring = (rr: number) => { const pts: Pt[] = []; for (let k = 0; k < 40; k++) { const a = (k / 40) * Math.PI * 2; pts.push(P(cx + (Math.cos(a) * rr) / T, yy, zc + Math.sin(a) * rr)); } return pts; };
      poly([P(i + 0.1, yy, 0), P(i1 - 0.1, yy, 0), P(i1 - 0.1, yy, h), P(i + 0.1, yy, h)], '#241c1a');
      for (let z = 8; z < h; z += 12) poly([P(i + 0.1, yy, z), P(i1 - 0.1, yy, z), P(i1 - 0.1, yy, z + 0.8), P(i + 0.1, yy, z + 0.8)], '#16100e');
      poly([P(i + 0.1, yy, h - 3), P(i1 - 0.1, yy, h - 3), P(i1 - 0.1, yy, h), P(i + 0.1, yy, h)], '#b08a3a');
      poly(ring(r + 6), '#0e0a08'); poly(ring(r + 3), '#c9a23e'); poly(ring(r), '#5e5854'); poly(ring(r - 6), '#6e6864'); poly(ring(r - 8), '#4a4642'); poly(ring(r - 10), '#7a7470');
      for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2, [bx, by] = P(cx + (Math.cos(a) * (r - 3)) / T, yy, zc + Math.sin(a) * (r - 3)); g.fillStyle = '#d8b44a'; g.beginPath(); g.arc(bx, by, 1.6, 0, Math.PI * 2); g.fill(); }
      const rune = ring(r * 0.68); g.strokeStyle = night ? 'rgba(255,70,40,0.95)' : 'rgba(200,40,30,0.85)'; g.lineWidth = 1.4; g.beginPath(); rune.forEach(([ax, ay], k) => (k ? g.lineTo(ax, ay) : g.moveTo(ax, ay))); g.closePath(); g.stroke();
      for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2, [ax, ay] = P(cx + (Math.cos(a) * r * 0.6) / T, yy, zc + Math.sin(a) * r * 0.6), [bx2, by2] = P(cx + (Math.cos(a + 0.18) * r * 0.75) / T, yy, zc + Math.sin(a + 0.18) * r * 0.75); g.strokeStyle = 'rgba(220,60,40,0.8)'; g.lineWidth = 1; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx2, by2); g.stroke(); }
      { const [gx, gy] = P(cx, yy, zc); const gl = g.createRadialGradient(gx, gy, 2, gx, gy, r * 0.9); gl.addColorStop(0, 'rgba(255,80,40,0.16)'); gl.addColorStop(1, 'rgba(255,40,20,0)'); g.fillStyle = gl; g.beginPath(); g.arc(gx, gy, r * 0.9, 0, Math.PI * 2); g.fill(); }
      const hub = r * 0.2;
      for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + 0.3, [ax, ay] = P(cx + (Math.cos(a) * hub) / T, yy, zc + Math.sin(a) * hub), [bx2, by2] = P(cx + (Math.cos(a) * r * 0.46) / T, yy, zc + Math.sin(a) * r * 0.46); g.strokeStyle = '#2a2624'; g.lineWidth = 3.2; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx2, by2); g.stroke(); g.strokeStyle = '#c9a23e'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx2, by2); g.stroke(); g.fillStyle = '#e0c060'; g.beginPath(); g.arc(bx2, by2, 2.4, 0, Math.PI * 2); g.fill(); }
      poly(ring(hub), '#c9a23e'); poly(ring(hub * 0.55), '#3a3230');
      for (const dz of [-r * 0.55, r * 0.55]) poly([P(cx - r / T - 0.18, yy, zc + dz - 5), P(cx - r / T + 0.12, yy, zc + dz - 5), P(cx - r / T + 0.12, yy, zc + dz + 5), P(cx - r / T - 0.18, yy, zc + dz + 5)], '#2a2624');
      break;
    }
    case 'vaults': {
      // 84차 대여 금고 벽 (왼쪽 벽, +i 쪽을 본다): 검은 쇠 틀에 작은 쇠문 줄 — 놋쇠 번호판 · 열쇠 구멍
      const x = i1 - 0.12;
      B3(i + 0.05, j + 0.05, x, j1 - 0.05, 0, h, '#2a2624');
      for (let z = 5; z < h - 6; z += 10) for (let y = j + 0.15; y < j1 - 0.2; y += 0.48) {
        poly([P(x + 0.005, y, z), P(x + 0.005, y + 0.4, z), P(x + 0.005, y + 0.4, z + 8), P(x + 0.005, y, z + 8)], '#4e4844');
        poly([P(x + 0.01, y + 0.04, z + 6), P(x + 0.01, y + 0.2, z + 6), P(x + 0.01, y + 0.2, z + 7), P(x + 0.01, y + 0.04, z + 7)], '#b08a3a');
        const [kx, ky] = P(x + 0.01, y + 0.3, z + 3.5); g.fillStyle = '#120e0c'; g.fillRect(Math.round(kx), Math.round(ky) - 1, 1, 2);
      }
      poly([P(x, j + 0.05, h - 3), P(x, j1 - 0.05, h - 3), P(x, j1 - 0.05, h), P(x, j + 0.05, h)], '#b08a3a');
      break;
    }
    case 'notestack': {
      // 84차 지전 수레: 낮은 쇠 수레 위에 붉은 · 금빛 지전 다발을 쌓았다 (흰 띠로 묶음)
      B3(i + 0.1, j + 0.15, i1 - 0.1, j1 - 0.15, 3, 7, '#3a3230');
      for (const [a, b] of [[0.2, 0.25], [w - 0.2, 0.25], [0.2, 0.75], [w - 0.2, 0.75]] as const) { const [wx, wy] = P(i + a, j + b, 1.5); g.fillStyle = '#16100e'; g.beginPath(); g.arc(wx, wy, 1.8, 0, Math.PI * 2); g.fill(); }
      let n = 0;
      for (let z = 7; z < h; z += 4) for (let x = i + 0.2; x < i1 - 0.4; x += 0.42) {
        if (z > 11 && (n++ % 3) === 1) continue;
        const red = (Math.floor(x * 7 + z) % 3) !== 0;
        box(x, j + 0.3, x + 0.36, j + 0.7, z, z + 3.6, red ? '#d8604a' : '#e8c86a', red ? '#b8402a' : '#c9a23e', red ? '#8a2a1e' : '#a8822e');
        poly([P(x + 0.14, j + 0.7, z), P(x + 0.2, j + 0.7, z), P(x + 0.2, j + 0.7, z + 3.6), P(x + 0.14, j + 0.7, z + 3.6)], '#f4efe4');
      }
      break;
    }
    case 'adwall': {
      // 83차 LED 영상벽: 검은 틀에 네 칸 — 칸마다 다른 광고(바탕 · 굵은 띠 · 글자 줄 · 둥근 표). 밤엔 더 밝게
      const y = j1 - 0.62, n = 4, cw = (w - 0.24) / n;
      B3(i, j + 0.1, i1, y, 0, 6, '#1a1c20');
      poly([P(i, y, 6), P(i1, y, 6), P(i1, y, h), P(i, y, h)], '#0b0c0f');
      box(i, j + 0.1, i1, y, h, h + 2, '#30343b', '#1e2025', '#17191d');
      const pal = [['#2a1e6a', '#e83a8a'], ['#06566e', '#3ae8c8'], ['#6e3a08', '#f2c83a'], ['#24163a', '#b84ae8']];
      for (let k = 0; k < n; k++) {
        const x0 = i + 0.12 + k * cw + 0.03, xa = x0 + cw - 0.06, z0 = 11, z1 = h - 5, zz = (q: number) => z0 + (z1 - z0) * q;
        const [bg, hi] = pal[k];
        poly([P(x0, y + 0.01, z0), P(xa, y + 0.01, z0), P(xa, y + 0.01, z1), P(x0, y + 0.01, z1)], night ? mixHex(bg, '#ffffff', 0.12) : bg);
        poly([P(x0 + 0.12, y + 0.02, zz(0.56)), P(xa - 0.12, y + 0.02, zz(0.56)), P(xa - 0.12, y + 0.02, zz(0.72)), P(x0 + 0.12, y + 0.02, zz(0.72))], hi);
        poly([P(x0 + 0.12, y + 0.02, zz(0.4)), P(xa - 0.3, y + 0.02, zz(0.4)), P(xa - 0.3, y + 0.02, zz(0.45)), P(x0 + 0.12, y + 0.02, zz(0.45))], 'rgba(255,255,255,0.75)');
        poly([P(x0 + 0.12, y + 0.02, zz(0.28)), P(xa - 0.6, y + 0.02, zz(0.28)), P(xa - 0.6, y + 0.02, zz(0.33)), P(x0 + 0.12, y + 0.02, zz(0.33))], 'rgba(255,255,255,0.5)');
        const [cx, cy] = P(xa - 0.32, y + 0.02, zz(0.2)); g.fillStyle = hi; g.beginPath(); g.arc(cx, cy, 3.2, 0, Math.PI * 2); g.fill();
      }
      for (let k = 1; k < n; k++) { const x = i + 0.12 + k * cw; poly([P(x - 0.02, y + 0.015, 10), P(x + 0.02, y + 0.015, 10), P(x + 0.02, y + 0.015, h - 4), P(x - 0.02, y + 0.015, h - 4)], '#050607'); }
      if (night) poly([P(i + 0.2, j1 + 0.1, 0), P(i1 - 0.2, j1 + 0.1, 0), P(i1 - 0.2, j1 + 1.4, 0), P(i + 0.2, j1 + 1.4, 0)], 'rgba(160,120,255,0.10)');
      break;
    }
    case 'adframe': {
      // 83차 광고 견본 액자 둘 (왼쪽 벽, +i 쪽을 본다): 금빛 테 · 안에 견본 광고
      const x = i + 0.14, n = 2, ph = (d - 0.4) / n;
      for (let k = 0; k < n; k++) {
        const y0 = j + 0.2 + k * ph + 0.06, ya = y0 + ph - 0.12, z0 = h - 30, z1 = h - 6;
        poly([P(x, y0, z0), P(x, ya, z0), P(x, ya, z1), P(x, y0, z1)], '#c9a23e');
        poly([P(x + 0.01, y0 + 0.06, z0 + 2), P(x + 0.01, ya - 0.06, z0 + 2), P(x + 0.01, ya - 0.06, z1 - 2), P(x + 0.01, y0 + 0.06, z1 - 2)], k ? '#f2c53a' : '#1a2a4a');
        poly([P(x + 0.02, y0 + 0.2, z0 + 11), P(x + 0.02, ya - 0.2, z0 + 11), P(x + 0.02, ya - 0.2, z0 + 15), P(x + 0.02, y0 + 0.2, z0 + 15)], k ? '#17120a' : '#f2d27a');
        poly([P(x + 0.02, y0 + 0.3, z0 + 6), P(x + 0.02, ya - 0.4, z0 + 6), P(x + 0.02, ya - 0.4, z0 + 8), P(x + 0.02, y0 + 0.3, z0 + 8)], k ? 'rgba(23,18,10,0.6)' : 'rgba(255,255,255,0.6)');
      }
      break;
    }
    case 'qticket': {
      // 49차 번호표 기계: 흰 기둥 몸 · 붉은 숫자 창 · 종이 나오는 틈 · 위의 파란 손잡이 띠
      B3(i + 0.3, j + 0.3, i1 - 0.3, j1 - 0.3, 0, h, '#e8eaec');
      faceL(i + 0.36, i1 - 0.36, h - 12, h - 4, '#1a1214');
      faceL(i + 0.42, i1 - 0.42, h - 10, h - 6, night ? '#ff4a3a' : '#e8402a');
      faceL(i + 0.4, i1 - 0.4, h - 18, h - 16, '#3a3a3a');
      B3(i + 0.28, j + 0.28, i1 - 0.28, j1 - 0.28, h, h + 3, '#2a5a9a');
      break;
    }
    case 'storefront': { // 52차 몰 가게 앞면: 큰 유리 진열창 · 가게 색 띠 · 이름 간판 · 안쪽 진열대 그림자 · 열린 입구
      const shop = MALL_FLOORS[info.mallFloor ?? 0]?.shops[f.v ?? 0];
      const col = shop?.col ?? '#7a6a5a';
      const alongI = w >= d; // 뒤 벽(j=1)이면 i 방향, 왼쪽 벽(i=1)이면 j 방향
      if (alongI) {
        B3(i + 0.05, j + 0.1, i1 - 0.05, j1 - 0.6, 0, h, '#d8d2c8');
        poly([P(i + 0.2, j1 - 0.58, 4), P(i1 - 0.2, j1 - 0.58, 4), P(i1 - 0.2, j1 - 0.58, h - 18), P(i + 0.2, j1 - 0.58, h - 18)], 'rgba(190,220,235,0.55)');
        for (let x = i + 0.6; x < i1 - 0.4; x += 0.9) poly([P(x, j1 - 0.57, 8), P(x + 0.5, j1 - 0.57, 8), P(x + 0.5, j1 - 0.57, 26), P(x, j1 - 0.57, 26)], 'rgba(90,70,60,0.35)');
        poly([P(i, j1 - 0.56, h - 18), P(i1, j1 - 0.56, h - 18), P(i1, j1 - 0.56, h), P(i, j1 - 0.56, h)], col);
        poly([P(i + (i1 - i) / 2 - 0.7, j1 - 0.55, 0), P(i + (i1 - i) / 2 + 0.7, j1 - 0.55, 0), P(i + (i1 - i) / 2 + 0.7, j1 - 0.55, h - 22), P(i + (i1 - i) / 2 - 0.7, j1 - 0.55, h - 22)], 'rgba(255,248,230,0.75)');
      } else {
        B3(i + 0.1, j + 0.05, i1 - 0.6, j1 - 0.05, 0, h, '#cfc8bd');
        poly([P(i1 - 0.58, j + 0.2, 4), P(i1 - 0.58, j1 - 0.2, 4), P(i1 - 0.58, j1 - 0.2, h - 18), P(i1 - 0.58, j + 0.2, h - 18)], 'rgba(170,205,225,0.55)');
        for (let y = j + 0.6; y < j1 - 0.4; y += 0.9) poly([P(i1 - 0.57, y, 8), P(i1 - 0.57, y + 0.5, 8), P(i1 - 0.57, y + 0.5, 26), P(i1 - 0.57, y, 26)], 'rgba(90,70,60,0.35)');
        poly([P(i1 - 0.56, j, h - 18), P(i1 - 0.56, j1, h - 18), P(i1 - 0.56, j1, h), P(i1 - 0.56, j, h)], col);
        poly([P(i1 - 0.55, j + (j1 - j) / 2 - 0.7, 0), P(i1 - 0.55, j + (j1 - j) / 2 + 0.7, 0), P(i1 - 0.55, j + (j1 - j) / 2 + 0.7, h - 22), P(i1 - 0.55, j + (j1 - j) / 2 - 0.7, h - 22)], 'rgba(255,248,230,0.75)');
      }
      if (shop) {
        const nm = shop.name[info.loc ? (info.loc === 'ko' ? 0 : info.loc === 'th' ? 1 : 2) : lang() === 'ko' ? 0 : lang() === 'th' ? 1 : 2]; // 120차: 몰 가게 간판도 그 도시 말로
        const [cx, cy] = alongI ? P(i + (i1 - i) / 2, j1 - 0.55, h - 9) : P(i1 - 0.55, j + (j1 - j) / 2, h - 9);
        g.save(); g.translate(cx, cy); g.transform(1, alongI ? 0.5 : -0.5, 0, 1, 0, 0);
        g.fillStyle = '#ffffff'; g.font = 'bold 9px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(nm, 0, 0); g.restore();
      }
      break;
    }
    case 'escalator': { // 52차 몰 에스컬레이터: 위아래로 엇갈린 두 줄 · 유리 난간 · 위층으로 사라지는 계단 (누르면 층 고르기)
      B3(i + 0.1, j + 0.1, i1 - 0.1, j1 - 0.1, 0, 6, '#b8b2a8');
      for (let q = 0; q < 6; q++) { const z0 = 6 + q * 6; B3(i + 0.3, j + 0.3 + q * 0.38, i + 1.3, j + 0.68 + q * 0.38, z0, z0 + 3, q % 2 ? '#5a5a62' : '#6a6a72'); B3(i1 - 1.3, j1 - 0.68 - q * 0.38, i1 - 0.3, j1 - 0.3 - q * 0.38, z0, z0 + 3, q % 2 ? '#5a5a62' : '#6a6a72'); }
      for (const x of [i + 0.25, i + 1.35, i1 - 1.35, i1 - 0.25]) poly([P(x, j + 0.2, 6), P(x, j1 - 0.2, h), P(x, j1 - 0.2, h + 8), P(x, j + 0.2, 14)], 'rgba(200,225,240,0.45)');
      const [lx, ly] = P(i + (i1 - i) / 2, j + 0.4, h + 18);
      g.fillStyle = '#2a2a30'; g.fillRect(Math.round(lx) - 14, Math.round(ly) - 7, 28, 13); g.fillStyle = '#ffd86a'; g.font = 'bold 9px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(['B1', '1F', '2F'][f.v ?? 0] ?? '', lx, ly);
      break;
    }
    case 'poboxes': { // 52차 우체국 사서함 벽: 작은 놋쇠 문짝이 줄지어 (번호판)
      B3(i + 0.1, j + 0.05, i1 - 0.1, j1 - 0.05, 0, h, info.kind === 'post' && heavenRoom(info) ? '#efe6cf' : '#7a6a52');
      for (let z = 6; z < h - 4; z += 8) for (let y = j + 0.2; y < j1 - 0.2; y += 0.42) { poly([P(i1 - 0.09, y, z), P(i1 - 0.09, y + 0.34, z), P(i1 - 0.09, y + 0.34, z + 6), P(i1 - 0.09, y, z + 6)], '#c9a23e'); poly([P(i1 - 0.08, y + 0.12, z + 2), P(i1 - 0.08, y + 0.22, z + 2), P(i1 - 0.08, y + 0.22, z + 3), P(i1 - 0.08, y + 0.12, z + 3)], '#3a2a14'); }
      break;
    }
    case 'mailbox': { // 52차 우체통: 둥근 몸 · 둥근 지붕 · 투입구 (천국은 금빛)
      const gold = heavenRoom(info), body = gold ? '#e8c24e' : '#c8302a', dark = gold ? '#b8922e' : '#8a1e1a';
      B3(i + 0.3, j + 0.3, i1 - 0.3, j1 - 0.3, 0, h - 6, body);
      const [cx, cy] = P(i + 0.5, j + 0.5, h - 6);
      g.fillStyle = body; g.beginPath(); g.ellipse(cx, cy, 13, 7, 0, Math.PI, 0); g.fill(); g.fillStyle = dark; g.beginPath(); g.ellipse(cx, cy, 13, 4, 0, 0, Math.PI); g.fill();
      faceL(i + 0.38, i1 - 0.38, h - 14, h - 11, '#1e1414');
      faceL(i + 0.42, i1 - 0.42, h - 28, h - 20, '#f6f2ea');
      break;
    }
    case 'atm': B3(i + 0.15, j + 0.15, i1 - 0.15, j1 - 0.15, 0, h, '#5a6a7a'); faceL(i + 0.3, i1 - 0.3, h - 20, h - 8, night ? '#8adcff' : '#6ab8d8'); faceL(i + 0.3, i1 - 0.3, h - 28, h - 24, '#2a2a2a'); break;
    case 'salonchair': {
      B3(i + 0.25, j + 0.15, i1 - 0.25, j1 - 0.35, 0, h, '#2a2a2a'); if (f.v !== 9) B3(i + 0.25, j1 - 0.35, i1 - 0.25, j1 - 0.2, h - 6, h + 16, '#3a3a3a'); // 308차: 의자는 거울을 본다 (등받이는 이쪽)
      if (f.v === 9) {
        // 34차: 보자기를 두른 손님 (거울을 보고 앉아 등만 보인다) · 젖은 머리
        const [cx, cy] = P(i + 0.5, j + 0.5, h);
        g.fillStyle = '#4a6a8a'; g.beginPath(); g.moveTo(cx - 12, cy + 4); g.lineTo(cx + 12, cy + 4); g.lineTo(cx + 7, cy - 18); g.lineTo(cx - 7, cy - 18); g.closePath(); g.fill();
        g.fillStyle = '#5a7a9a'; g.fillRect(Math.round(cx) - 6, Math.round(cy) - 18, 12, 3);
        g.fillStyle = '#e8c8a8'; g.fillRect(Math.round(cx) - 2, Math.round(cy) - 21, 4, 3);
        g.fillStyle = '#2a2220'; g.beginPath(); g.ellipse(cx, cy - 26, 6, 6.5, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#4a3a34'; g.fillRect(Math.round(cx) - 3, Math.round(cy) - 31, 3, 2);
        B3(i + 0.25, j1 - 0.35, i1 - 0.25, j1 - 0.2, h - 6, h + 6, '#3a3a3a');
        for (let n = 0; n < 5; n++) { g.fillStyle = 'rgba(42,34,32,0.8)'; g.fillRect(Math.round(cx) - 9 + n * 4, Math.round(cy) + 2 + (n % 2), 2, 1); } // 바닥에 떨어진 머리카락
      }
      break;
    }
    case 'mat': box(i, j + 0.1, i1, j1 - 0.1, 0, h, '#e8dcc0', '#c8a878', '#a88858'); B3(i + 0.1, j + 0.25, i + 0.5, j1 - 0.25, h, h + 3, '#f2f2ec'); break;
    case 'washer': B3(i + 0.08, j + 0.08, i1 - 0.08, j1 - 0.08, 0, h, '#e8eef2'); { const [wx, wy] = P(i + 0.5, j1 - 0.08, h * 0.5); g.fillStyle = '#5a6a7a'; g.beginPath(); g.ellipse(wx, wy, 7, 7, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#a8c8e0'; g.beginPath(); g.ellipse(wx, wy, 5, 5, 0, 0, Math.PI * 2); g.fill(); } break;
    case 'island': {
      // 진열 탁자: 나무 상판 위에 개어 둔 물건·상자 무더기
      B3(i + 0.08, j + 0.12, i1 - 0.08, j1 - 0.12, 0, h - 3, '#b08a5e');
      box(i + 0.04, j + 0.08, i1 - 0.04, j1 - 0.08, h - 3, h, '#d8c8a8', '#b8a888', '#a09070');
      for (let x = i + 0.2; x < i1 - 0.25; x += 0.32) for (let n = 0; n < 2 + (Math.floor(x * 7) % 2); n++) B3(x, j + 0.3, x + 0.24, j + 0.7, h + n * 3, h + n * 3 + 3, pick(Math.floor(x * 11) + n));
      break;
    }
    case 'rack': {
      // 옷걸이: 쇠 기둥 두 개와 가로대, 걸린 옷들
      for (const y of [j + 0.15, j1 - 0.15]) B3(i + 0.45, y - 0.05, i + 0.55, y + 0.05, 0, h, '#8a8a8a');
      poly([P(i + 0.5, j + 0.15, h), P(i + 0.5, j1 - 0.15, h), P(i + 0.5, j1 - 0.15, h - 2), P(i + 0.5, j + 0.15, h - 2)], '#6a6a6a');
      for (let y = j + 0.25; y < j1 - 0.2; y += 0.16) poly([P(i + 0.5, y, h - 2), P(i + 0.5, y + 0.12, h - 2), P(i + 0.5, y + 0.12, h - 22), P(i + 0.5, y, h - 22)], pick(Math.floor(y * 13)));
      break;
    }
    case 'mirror': B3(i + 0.7, j + 0.1, i1 - 0.05, j1 - 0.1, 0, h, '#6a5a4a'); faceL(i + 0.72, i1 - 0.07, 4, h - 4, night ? '#7a8aa0' : '#c8dce8'); poly([P(i + 0.8, j1, 10), P(i + 0.86, j1, 10), P(i + 0.95, j1, h - 8), P(i + 0.89, j1, h - 8)], '#f2f8ff', 0.6); break;
    // ── 38차 철물점 ──
    case 'pegboard': {
      // 뒤 벽의 구멍판: 촘촘한 구멍, 걸린 공구(망치 · 스패너 · 톱 · 드라이버 · 펜치 · 줄자), 위의 주황 띠
      const y = j + 0.16;
      B3(i, j, i1, y, 4, h, '#b8946a');
      const fl = (x0: number, x2: number, z0: number, z1: number, col: string) => poly([P(x0, y, z0), P(x2, y, z0), P(x2, y, z1), P(x0, y, z1)], col);
      for (let z = 8; z < h - 7; z += 5) for (let x = i + 0.08; x < i1 - 0.05; x += 0.16) fl(x, x + 0.035, z, z + 1, '#6a5034');
      fl(i, i1, h - 5, h, '#d8641e');
      const kinds = ['hammer', 'wrench', 'saw', 'driver', 'pliers', 'tape'];
      let k = 0;
      for (let x = i + 0.14; x < i1 - 0.24; x += 0.34, k++) {
        const z = k % 2 ? 10 : 25;
        switch (kinds[k % kinds.length]) {
          case 'hammer': fl(x + 0.08, x + 0.12, z, z + 13, '#8a5a2a'); fl(x, x + 0.22, z + 11, z + 15, '#4a4e56'); break;
          case 'wrench': fl(x + 0.07, x + 0.11, z, z + 14, '#a8acb4'); fl(x + 0.03, x + 0.15, z + 12, z + 16, '#a8acb4'); fl(x + 0.07, x + 0.11, z + 14, z + 16, '#b8946a'); break;
          case 'saw': poly([P(x, y, z + 14), P(x + 0.26, y, z + 4), P(x + 0.26, y, z + 2), P(x, y, z + 7)], '#c8ccd2'); fl(x - 0.03, x + 0.05, z + 5, z + 15, '#c83a2a'); break;
          case 'driver': fl(x + 0.08, x + 0.11, z, z + 8, '#9aa0a8'); fl(x + 0.06, x + 0.13, z + 8, z + 15, k % 4 ? '#e8c02a' : '#c83a2a'); break;
          case 'pliers': fl(x + 0.05, x + 0.08, z, z + 12, '#3a6ac8'); fl(x + 0.12, x + 0.15, z, z + 12, '#3a6ac8'); fl(x + 0.06, x + 0.14, z + 11, z + 15, '#8a8e96'); break;
          case 'tape': fl(x + 0.02, x + 0.18, z + 3, z + 12, '#f2c42a'); fl(x + 0.07, x + 0.13, z + 6, z + 9, '#3a3a3a'); break;
        }
      }
      break;
    }
    case 'paintshelf': {
      // 페인트 깡통 선반: 철제 칸 셋 · 칸마다 색이 다른 깡통(흰 상표)
      const y = j + 0.75;
      B3(i, j, i1, j + 0.08, 0, h, '#6a6e74');
      B3(i, j, i + 0.05, y, 0, h, '#7a7e84');
      for (let z = 4; z < h - 8; z += 14) {
        box(i + 0.05, j + 0.08, i1 - 0.05, y, z, z + 1.5, '#9a9ea4', '#5a5e64', '#4a4e54');
        for (let x = i + 0.08, n = 0; x < i1 - 0.24; x += 0.24, n++) {
          const col = ['#ece8dc', '#c83a2a', '#2a6aa8', '#3a9a5a', '#e8c02a', '#e87a2a'][(n + z) % 6];
          box(x, y - 0.24, x + 0.2, y - 0.04, z + 1.5, z + 10, '#cfd2d6', col, mixHex(col, '#000000', 0.25));
          poly([P(x + 0.03, y - 0.04, z + 4), P(x + 0.17, y - 0.04, z + 4), P(x + 0.17, y - 0.04, z + 7), P(x + 0.03, y - 0.04, z + 7)], '#f4f2ea');
        }
      }
      B3(i1 - 0.05, j, i1, y, 0, h, '#7a7e84');
      break;
    }
    case 'lumber': {
      // 목재·파이프 거치대: 벽에 기대 선 각목과 합판 · 가로로 걸친 쇠파이프
      B3(i, j, i + 0.12, j1, 0, h, '#5a4a3a');
      for (let y = j + 0.08, n = 0; y < j1 - 0.12; y += 0.14, n++) {
        const col = ['#c8a070', '#b88a58', '#d8b888', '#a87a48'][n % 4];
        const top = h - 4 - ((n * 7) % 14);
        box(i + 0.14, y, i + 0.34, y + 0.11, 0, top, mixHex(col, '#ffffff', 0.15), col, mixHex(col, '#000000', 0.2));
      }
      for (const z of [12, 28]) box(i + 0.36, j + 0.05, i + 0.46, j1 - 0.05, z, z + 3, '#d0d4da', '#9aa0a8', '#7a8088');
      break;
    }
    case 'ladder': {
      // 알루미늄 A자 사다리 (꼭대기 주황 발판)
      const x0 = i + 0.25, x2 = i + 0.75;
      for (const yy of [j + 0.22, j1 - 0.22]) { B3(x0, yy - 0.03, x0 + 0.05, yy + 0.03, 0, h, '#c8ccd2'); B3(x2 - 0.05, yy - 0.03, x2, yy + 0.03, 0, h - 2, '#b0b4ba'); }
      for (let z = 9; z < h - 4; z += 9) box(x0, j + 0.2, x0 + 0.05, j1 - 0.2, z, z + 1.5, '#eef0f2', '#c8ccd2', '#a8acb2');
      B3(x0 - 0.02, j + 0.16, x2 + 0.02, j1 - 0.16, h, h + 2, '#e8642a');
      break;
    }
    case 'workbench': {
      // 수리 작업대: 두꺼운 나무 상판 · 쇠 다리 · 아래 칸의 빨간 공구함 · 바이스 · 그라인더 · 고치던 칼과 줄
      for (const [x, y] of [[i + 0.08, j + 0.1], [i1 - 0.14, j + 0.1], [i + 0.08, j1 - 0.16], [i1 - 0.14, j1 - 0.16]] as const) B3(x, y, x + 0.06, y + 0.06, 0, h - 3, '#4a4e56');
      box(i + 0.1, j + 0.12, i1 - 0.1, j1 - 0.12, 5, 7, '#8a7a5a', '#6a5a40', '#5a4a34');
      B3(i + 0.3, j + 0.25, i + 0.9, j1 - 0.25, 7, 14, '#c83a2a');
      box(i, j, i1, j1, h - 3, h, '#c8a070', '#a87a48', '#8a6238');
      B3(i1 - 0.42, j + 0.3, i1 - 0.1, j1 - 0.3, h, h + 6, '#3a5a8a'); B3(i1 - 0.47, j + 0.42, i1 - 0.42, j1 - 0.42, h + 1, h + 5, '#5a7aaa');
      B3(i + 0.1, j + 0.3, i + 0.45, j1 - 0.3, h, h + 6, '#5a5e66'); box(i + 0.15, j + 0.24, i + 0.4, j + 0.32, h + 2, h + 10, '#9aa0a8', '#7a8088', '#6a7078');
      poly([P(i + 0.85, j + 0.48, h + 0.5), P(i + 1.95, j + 0.4, h + 0.5), P(i + 2.0, j + 0.47, h + 0.5), P(i + 0.85, j + 0.6, h + 0.5)], '#dce0e6');
      poly([P(i + 0.58, j + 0.46, h + 0.5), P(i + 0.85, j + 0.48, h + 0.5), P(i + 0.85, j + 0.6, h + 0.5), P(i + 0.58, j + 0.58, h + 0.5)], '#3a2a1a');
      poly([P(i + 1.2, j + 0.72, h + 0.5), P(i + 1.7, j + 0.76, h + 0.5), P(i + 1.7, j + 0.81, h + 0.5), P(i + 1.2, j + 0.77, h + 0.5)], '#6a6e76');
      break;
    }
    case 'binshelf': {
      // 가운데 진열대: 나사·못·경첩을 담은 작은 플라스틱 통이 칸칸이 (위에 주황 가격표 띠)
      B3(i + 0.05, j + 0.35, i1 - 0.05, j1 - 0.35, 0, h, '#8a8e94');
      for (let z = 3; z < h - 4; z += 7) for (let x = i + 0.1, n = 0; x < i1 - 0.2; x += 0.2, n++) {
        const col = ['#2a6aa8', '#c83a2a', '#e8c02a', '#3a9a5a'][(n + z) % 4];
        box(x, j1 - 0.38, x + 0.17, j1 - 0.3, z, z + 5, mixHex(col, '#ffffff', 0.2), col, mixHex(col, '#000000', 0.25));
      }
      B3(i + 0.02, j + 0.33, i1 - 0.02, j1 - 0.33, h, h + 2, '#d8641e');
      break;
    }
    case 'ropespool': {
      // 밧줄·쇠사슬·호스 감개: 오른쪽 벽의 쇠막대에 큰 감개 셋
      B3(i + 0.42, j + 0.05, i + 0.5, j1 - 0.05, 0, h, '#5a5e66');
      const cols = ['#d8c08a', '#9aa0a8', '#2a8a4a'];
      for (let n = 0; n < 3; n++) {
        const y0 = j + 0.12 + (n * (d - 0.24)) / 3, y2 = y0 + (d - 0.24) / 3 - 0.06;
        box(i + 0.15, y0, i + 0.75, y2, h - 30, h - 8, mixHex(cols[n], '#ffffff', 0.2), cols[n], mixHex(cols[n], '#000000', 0.2));
        for (let z = h - 28; z < h - 9; z += 3) poly([P(i + 0.75, y0, z), P(i + 0.75, y2, z), P(i + 0.75, y2, z + 1), P(i + 0.75, y0, z + 1)], mixHex(cols[n], '#000000', 0.35));
      }
      break;
    }
    case 'brooms': {
      // 빗자루·대걸레를 꽂은 파란 통
      B3(i + 0.25, j + 0.25, i1 - 0.25, j1 - 0.25, 0, 10, '#2a6aa8');
      for (const [dx, dy, c2] of [[0.35, 0.4, '#c8a070'], [0.55, 0.35, '#e8c02a'], [0.45, 0.6, '#c83a2a']] as const) {
        B3(i + dx, j + dy, i + dx + 0.04, j + dy + 0.04, 8, h, '#8a6a4a');
        B3(i + dx - 0.07, j + dy - 0.07, i + dx + 0.11, j + dy + 0.11, h - 5, h + 3, c2);
      }
      break;
    }
    case 'toolchest': {
      // 바퀴 달린 빨간 공구함 (서랍 줄 · 은빛 손잡이)
      B3(i + 0.1, j + 0.15, i1 - 0.1, j1 - 0.15, 2, h, '#c8282a');
      for (let z = 6; z < h - 2; z += 5) { poly([P(i + 0.12, j1 - 0.15, z), P(i1 - 0.12, j1 - 0.15, z), P(i1 - 0.12, j1 - 0.15, z + 0.8), P(i + 0.12, j1 - 0.15, z + 0.8)], '#7a1418'); poly([P(i + 0.4, j1 - 0.15, z + 2), P(i1 - 0.4, j1 - 0.15, z + 2), P(i1 - 0.4, j1 - 0.15, z + 3), P(i + 0.4, j1 - 0.15, z + 3)], '#dce0e6'); }
      for (const x of [i + 0.15, i1 - 0.2]) B3(x, j1 - 0.22, x + 0.05, j1 - 0.16, 0, 2, '#2a2a2a');
      break;
    }
    case 'baskets': for (let n = 0; n < 3; n++) B3(i + 0.2, j + 0.2, i1 - 0.2, j1 - 0.2, n * 2.5, n * 2.5 + 3, n % 2 ? '#c83a2a' : '#d84a3a'); break;
    case 'snackrack': B3(i + 0.3, j + 0.3, i1 - 0.3, j1 - 0.3, 0, h, '#5a5a5a'); for (let z = 6; z < h - 2; z += 6) for (let x = i + 0.32; x < i1 - 0.35; x += 0.12) faceL(x, x + 0.09, z, z + 4, pick(Math.floor(x * 17 + z))); break;
    case 'freezer': { B3(i + 0.05, j + 0.15, i1 - 0.05, j1 - 0.15, 0, h, '#e8ecee'); box(i + 0.1, j + 0.2, i1 - 0.1, j1 - 0.2, h, h + 1, night ? '#b8d8e8' : '#d2eef8', '#a8c8d8', '#98b8c8'); for (let x = i + 0.25; x < i1 - 0.2; x += 0.3) B3(x, j + 0.35, x + 0.2, j + 0.65, h - 6, h - 2, pick(Math.floor(x * 5))); break; }
    case 'treadmill': {
      // 러닝머신: 검은 벨트 · 앞쪽 손잡이 기둥과 화면
      box(i + 0.05, j + 0.25, i1 - 0.05, j1 - 0.25, 0, 6, '#2a2a2e', '#1e1e22', '#141418');
      box(i + 0.15, j + 0.3, i1 - 0.35, j1 - 0.3, 6, 7, '#3a3a3e', '#2a2a2e', '#202024');
      for (const y of [j + 0.28, j1 - 0.32]) B3(i1 - 0.3, y, i1 - 0.22, y + 0.06, 6, h, '#9a9ea4');
      B3(i1 - 0.35, j + 0.25, i1 - 0.15, j1 - 0.25, h - 4, h, '#2a2a2e');
      faceL(i1 - 0.33, i1 - 0.17, h - 3, h - 1, night ? '#4af08a' : '#3ac07a');
      break;
    }
    case 'benchpress': {
      // 벤치 프레스: 패드 벤치 · 받침대 (261차: 바벨은 걸어 두지 않는다 — 단련하는 몸이 누워서 들고 있다 · 바닥엔 원판 두 장을 기대 놓았다)
      B3(i + 0.3, j + 0.35, i1 - 0.3, j1 - 0.35, 0, 8, '#4a4a4e'); box(i + 0.3, j + 0.35, i1 - 0.3, j1 - 0.35, 8, 11, '#c83a2a', '#a82a1e', '#8a2216');
      for (const y of [j + 0.12, j1 - 0.18]) { B3(i + 0.4, y, i + 0.46, y + 0.06, 0, h, '#9a9ea4'); const [hx, hy] = P(i + 0.43, y + 0.03, h - 3); g.fillStyle = '#5a5e64'; g.fillRect(Math.round(hx) - 2, Math.round(hy), 4, 2); } // 걸쇠
      for (const [x, y] of [[i + 0.12, j + 0.2], [i + 0.12, j1 - 0.22]] as const) { const [cx, cy] = P(x, y, 3.5); g.fillStyle = '#1e1e22'; g.beginPath(); g.ellipse(cx, cy, 2.2, 4.2, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#3a3a40'; g.fillRect(Math.round(cx) - 1, Math.round(cy) - 1, 1, 2); }
      break;
    }
    case 'squatrack': {
      // 스쿼트 랙: 네 기둥 쇠틀 · 걸린 바벨 · 옆 원판 걸이
      for (const [x, y] of [[i + 0.1, j + 0.1], [i1 - 0.2, j + 0.1], [i + 0.1, j1 - 0.2], [i1 - 0.2, j1 - 0.2]] as const) B3(x, y, x + 0.1, y + 0.1, 0, h, '#2a2a2e');
      box(i + 0.1, j + 0.1, i1 - 0.1, j + 0.2, h - 3, h, '#3a3a3e', '#2a2a2e', '#1e1e22'); box(i + 0.1, j1 - 0.2, i1 - 0.1, j1 - 0.1, h - 3, h, '#3a3a3e', '#2a2a2e', '#1e1e22');
      poly([P(i - 0.15, j + 0.9, h * 0.6), P(i1 + 0.15, j + 0.9, h * 0.6), P(i1 + 0.15, j + 0.9, h * 0.6 - 2), P(i - 0.15, j + 0.9, h * 0.6 - 2)], '#c8ccd2');
      for (const x of [i - 0.05, i1 + 0.05]) { const [cx, cy] = P(x, j + 0.9, h * 0.6 - 1); g.fillStyle = '#c83a2a'; g.beginPath(); g.ellipse(cx, cy, 7, 8, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#1e1e22'; g.beginPath(); g.ellipse(cx, cy, 2, 2, 0, 0, Math.PI * 2); g.fill(); }
      box(i + 0.4, j + 0.4, i + 0.6, j + 0.6, 0, 1, '#1e1e22', '#141418', '#0e0e10');
      break;
    }
    case 'dumbbells': {
      // 덤벨 걸이: 두 단 선반에 크기 순서대로
      B3(i + 0.05, j + 0.3, i1 - 0.05, j1 - 0.3, 0, h, '#3a3a3e');
      for (const z of [h * 0.45, h]) for (let x = i + 0.15; x < i1 - 0.2; x += 0.3) { const [cx, cy] = P(x + 0.12, j + 0.5, z + 2); const rr = 2 + ((x - i) / w) * 3; g.fillStyle = '#1e1e22'; g.fillRect(Math.round(cx) - 4, Math.round(cy - rr), 2, Math.round(rr * 2)); g.fillRect(Math.round(cx) + 3, Math.round(cy - rr), 2, Math.round(rr * 2)); g.fillStyle = '#9a9ea4'; g.fillRect(Math.round(cx) - 2, Math.round(cy) - 1, 5, 2); }
      break;
    }
    case 'ring': {
      // 259차 복싱 링: 파란 캔버스를 깐 낮은 단 · 네 모서리 기둥(빨강 · 흰 · 파랑 · 흰 코너) · 흰 로프 세 줄
      const z0 = Math.min(10, h);
      box(i + 0.04, j + 0.04, i1 - 0.04, j1 - 0.04, 0, z0, '#3a5a8a', '#2a3a5a', '#1e2a44');
      poly([P(i + 0.3, j + 0.3, z0 + 0.3), P(i1 - 0.3, j + 0.3, z0 + 0.3), P(i1 - 0.3, j1 - 0.3, z0 + 0.3), P(i + 0.3, j1 - 0.3, z0 + 0.3)], '#4a6ea8');
      { const [lx, ly] = P(i + w / 2, j + d / 2, z0 + 0.5); g.strokeStyle = 'rgba(230,236,244,0.55)'; g.lineWidth = 1; g.beginPath(); g.ellipse(lx, ly, w * 7, d * 3.5, 0, 0, Math.PI * 2); g.stroke(); } // 가운데 로고 테두리
      const pc: [number, number, string][] = [[i + 0.15, j + 0.15, '#c83a2a'], [i1 - 0.15, j + 0.15, '#eceef2'], [i1 - 0.15, j1 - 0.15, '#2a5ab8'], [i + 0.15, j1 - 0.15, '#eceef2']];
      const post = (x: number, y: number, c: string) => B3(x - 0.07, y - 0.07, x + 0.07, y + 0.07, z0, z0 + 30, c);
      post(pc[0][0], pc[0][1], pc[0][2]); post(pc[1][0], pc[1][1], pc[1][2]); post(pc[3][0], pc[3][1], pc[3][2]); // 뒤쪽 세 기둥 먼저
      g.strokeStyle = '#f4f4f0'; g.lineWidth = 1.6; g.lineCap = 'round';
      for (const zz of [z0 + 11, z0 + 19, z0 + 27]) {
        g.beginPath();
        for (let q = 0; q <= 4; q++) { const c = pc[q % 4], [x, y] = P(c[0], c[1], zz); if (q) g.lineTo(x, y); else g.moveTo(x, y); }
        g.stroke();
      }
      post(pc[2][0], pc[2][1], pc[2][2]); // 앞 기둥은 로프 위에
      break;
    }
    case 'punchbag': {
      // 샌드백: 천장에서 늘어진 쇠사슬과 붉은 가죽 자루
      const [cx, cy] = P(i + 0.5, j + 0.5, h);
      g.fillStyle = '#6a6a6a'; g.fillRect(Math.round(cx), Math.round(cy) - 6, 1, 14);
      g.fillStyle = f.v ? '#2a2a2e' : '#a82a1e'; g.fillRect(Math.round(cx) - 6, Math.round(cy) + 8, 12, 34);
      g.fillStyle = f.v ? '#3a3a3e' : '#c83a2a'; g.fillRect(Math.round(cx) - 6, Math.round(cy) + 8, 4, 34);
      g.fillStyle = '#1e1e22'; g.fillRect(Math.round(cx) - 6, Math.round(cy) + 12, 12, 2); g.fillRect(Math.round(cx) - 6, Math.round(cy) + 36, 12, 2);
      break;
    }
    case 'mat': poly([P(i + 0.05, j + 0.2, 1), P(i1 - 0.05, j + 0.2, 1), P(i1 - 0.05, j1 - 0.2, 1), P(i + 0.05, j1 - 0.2, 1)], f.v ? '#3a6a9a' : '#7a3a8a'); break;
    case 'display': B3(i + 0.1, j + 0.1, i1 - 0.1, j1 - 0.1, 0, h, '#c8b090'); for (let x = i + 0.25; x < i1 - 0.2; x += 0.35) B3(x, j + 0.3, x + 0.2, j + 0.6, h, h + 6, pick(Math.floor(x * 7))); break;
    // ── 25차: 방마다 더한 살림 ──
    case 'rug': {
      // 깔개: 테두리 · 안쪽 무늬 띠 (가구 밑에 깔린다)
      const RC = f.v === 9 ? ['#b8902e', '#fbf6ea', '#3a5a9a'] : [['#8a2a2a', '#c9a23e', '#a8483a'], ['#b84a5a', '#f2e0c8', '#3a7a5a'], ['#6a5a2a', '#d8c89a', '#8a7a3a'], ['#2a4a7a', '#c8b88a', '#3a5a8a']][(f.v ?? 0) % 4]; // 85차 v9: 천국 국 방 (금 테 · 상아 띠 · 짙은 하늘빛)
      poly([P(i + 0.08, j + 0.08, 0.5), P(i1 - 0.08, j + 0.08, 0.5), P(i1 - 0.08, j1 - 0.08, 0.5), P(i + 0.08, j1 - 0.08, 0.5)], RC[0]);
      poly([P(i + 0.2, j + 0.2, 0.6), P(i1 - 0.2, j + 0.2, 0.6), P(i1 - 0.2, j1 - 0.2, 0.6), P(i + 0.2, j1 - 0.2, 0.6)], RC[1]);
      poly([P(i + 0.3, j + 0.3, 0.7), P(i1 - 0.3, j + 0.3, 0.7), P(i1 - 0.3, j1 - 0.3, 0.7), P(i + 0.3, j1 - 0.3, 0.7)], RC[2]);
      for (let x = i + 0.5; x < i1 - 0.4; x += 0.5) for (let y = j + 0.5; y < j1 - 0.4; y += 0.5) poly([P(x, y - 0.1, 0.8), P(x + 0.1, y, 0.8), P(x, y + 0.1, 0.8), P(x - 0.1, y, 0.8)], RC[1]);
      break;
    }
    case 'crates': {
      // 나무 궤짝 두세 개 (술집은 초록 병 상자)
      const bottles = (f.v ?? 0) >= 3, wood2 = bottles ? '#3a5a3a' : '#a07a4a';
      B3(i + 0.08, j + 0.1, i + 0.6, j1 - 0.1, 0, 10, wood2); B3(i + 0.5, j + 0.2, i1 - 0.06, j1 - 0.15, 0, 9, mixHex(wood2, '#000000', 0.1));
      B3(i + 0.2, j + 0.25, i + 0.75, j1 - 0.2, 10, h, mixHex(wood2, '#ffffff', 0.08));
      if (bottles) for (let x = i + 0.28; x < i + 0.7; x += 0.12) B3(x, j + 0.35, x + 0.06, j + 0.45, h, h + 6, (Math.floor(x * 9) % 2) ? '#2a6a3a' : '#6a4a22');
      else { faceL(i + 0.1, i + 0.58, 4, 5, '#6a4a2a'); faceL(i + 0.22, i + 0.73, 14, 15, '#6a4a2a'); }
      break;
    }
    case 'bin': {
      B3(i + 0.32, j + 0.32, i1 - 0.32, j1 - 0.32, 0, h, f.v ? '#3a6a4a' : '#5a6a6e');
      box(i + 0.28, j + 0.28, i1 - 0.28, j1 - 0.28, h, h + 2, '#3a4446', '#2a3436', '#202a2c');
      break;
    }
    case 'cooler': {
      // 정수기: 흰 몸통, 위에 거꾸로 꽂힌 파란 물통, 꼭지 둘
      B3(i + 0.28, j + 0.28, i1 - 0.28, j1 - 0.28, 0, h - 12, '#e8ecee');
      faceL(i + 0.36, i + 0.46, h - 22, h - 19, '#c8302a'); faceL(i + 0.54, i + 0.64, h - 22, h - 19, '#2a6ac8');
      const [bx, by] = P(i + 0.5, j + 0.5, h - 4);
      g.fillStyle = '#7ab8e0'; g.beginPath(); g.ellipse(bx, by, 6, 8, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#a8d8f2'; g.fillRect(Math.round(bx) - 4, Math.round(by) - 5, 2, 9);
      break;
    }
    case 'fan': {
      // 선풍기: 둥근 받침 · 가는 기둥 · 철망 머리와 날개 (연한 하늘색)
      const [bx, by] = P(i + 0.5, j + 0.5, 0);
      g.fillStyle = '#d8e4ea'; g.beginPath(); g.ellipse(bx, by, 7, 3, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#b8c8d0'; g.fillRect(Math.round(bx) - 1, Math.round(by) - h + 8, 2, h - 8);
      const hx = bx, hy = by - h + 4;
      g.fillStyle = '#9ab8c8'; g.beginPath(); g.ellipse(hx, hy, 8, 9, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#cfe6f0'; for (let n = 0; n < 3; n++) { const a = n * 2.1 + (f.v ?? 0); g.beginPath(); g.ellipse(hx + Math.cos(a) * 3.5, hy + Math.sin(a) * 4, 3.5, 2, a, 0, Math.PI * 2); g.fill(); }
      g.strokeStyle = '#6a8a9a'; g.lineWidth = 1; g.beginPath(); g.ellipse(hx, hy, 8, 9, 0, 0, Math.PI * 2); g.stroke();
      g.fillStyle = '#4a6a7a'; g.fillRect(Math.round(hx) - 1, Math.round(hy) - 1, 3, 3);
      break;
    }
    // ── 35차 내 집 가구 ──
    case 'flattv': {
      // 벽걸이처럼 얇은 TV: 낮은 원목 받침장 위, 화면은 +i 쪽(소파 쪽)을 본다. v=2는 85인치 (화면이 받침장보다 넓다)
      const big = f.v === 2;
      B3(i + 0.1, j + 0.15, i1 - 0.35, j1 - 0.15, 0, 9, big ? '#2a2420' : '#8a6a4a');
      const [y0, y2, z0, z1] = tvScreen(f); // 90차: 화면을 크게 (광고가 나오는 화면 — 세상이 같은 자리에 붙인다)
      B3(i + 0.2, (y0 + y2) / 2 - 0.08, i + 0.3, (y0 + y2) / 2 + 0.08, 9, z0 + 2, '#1a1a1c');
      poly([P(i + 0.32, y0, z0), P(i + 0.32, y2, z0), P(i + 0.32, y2, z1), P(i + 0.32, y0, z1)], '#121214');
      poly([P(i + 0.33, y0 + 0.04, z0 + 1.5), P(i + 0.33, y2 - 0.04, z0 + 1.5), P(i + 0.33, y2 - 0.04, z1 - 1.5), P(i + 0.33, y0 + 0.04, z1 - 1.5)], night ? '#4a7ab8' : '#1e2a3a');
      if (night) poly([P(i + 0.34, y0 + 0.2, z0 + 4), P(i + 0.34, y0 + 0.6, z0 + 4), P(i + 0.34, y0 + 0.6, z1 - 5), P(i + 0.34, y0 + 0.2, z1 - 5)], '#9ac8f0');
      break;
    }
    case 'homesofa': {
      // 거실 소파: 등받이가 +i 쪽(벽 반대편 TV를 본다) — v=0 회색 천 · v=1 밤색 가죽(단추 박음)
      const col = f.v === 1 ? '#5a3424' : '#8a8e94', dk = f.v === 1 ? '#3e2218' : '#6a6e74';
      B3(i + 0.1, j + 0.05, i1 - 0.05, j1 - 0.05, 0, h - 4, dk);
      box(i + 0.1, j + 0.15, i1 - 0.3, j1 - 0.15, h - 4, h, col, mixHex(col, '#000000', 0.15), mixHex(col, '#000000', 0.3));
      B3(i1 - 0.3, j + 0.05, i1 - 0.05, j1 - 0.05, h - 4, h + 12, dk);
      for (const y of [j + 0.05, j1 - 0.22]) B3(i + 0.1, y, i1 - 0.3, y + 0.17, h - 4, h + 5, dk);
      if (f.v === 1) for (let y = j + 0.5; y < j1 - 0.3; y += 0.5) { const [bx, by] = P(i1 - 0.3, y, h + 7); g.fillStyle = '#2a1810'; g.fillRect(Math.round(bx), Math.round(by), 1, 1); }
      for (const y of [j + 0.4, j1 - 0.9]) B3(i1 - 0.55, y, i1 - 0.32, y + 0.5, h, h + 7, f.v === 1 ? '#c9a23e' : '#d8c8a8');
      for (let y = j + 0.25; y < j1 - 0.4; y += (d - 0.4) / 3) faceR(y, y + 0.02, h - 3, h, mixHex(col, '#000000', 0.35)); // 43차: 앉는 쿠션 이음
      break;
    }
    case 'arcadecab': {
      // 오락기: 검은 몸통 · 위에 번쩍이는 간판 · 앞으로 기운 화면 · 조이스틱과 버튼
      const hue = ['#e83a8a', '#3ac8e8', '#f2c83a', '#8a5ae8', '#3ae88a', '#f27a3a'][(f.v ?? 0) % 6];
      B3(i + 0.1, j + 0.15, i1 - 0.1, j1 - 0.1, 0, h, '#1e1a2a');
      B3(i + 0.08, j + 0.12, i1 - 0.08, j1 - 0.1, h - 8, h + 2, hue);
      faceL(i + 0.18, i1 - 0.18, h - 24, h - 10, night ? '#b8f0ff' : '#6ad8f0');
      faceL(i + 0.22, i1 - 0.22, h - 22, h - 12, ['#2a3a8a', '#8a2a5a', '#2a6a3a'][(f.v ?? 0) % 3]);
      B3(i + 0.12, j1 - 0.35, i1 - 0.12, j1 - 0.05, h - 32, h - 28, '#2a2438');
      { const [bx, by] = P(i + 0.35, j1 - 0.2, h - 27); g.fillStyle = '#e83a3a'; g.fillRect(Math.round(bx), Math.round(by) - 3, 2, 3); g.fillStyle = '#f2d23a'; g.fillRect(Math.round(bx) + 5, Math.round(by) - 1, 2, 2); g.fillStyle = '#3a8ae8'; g.fillRect(Math.round(bx) + 9, Math.round(by) + 1, 2, 2); }
      break;
    }
    case 'claw': {
      // 인형 뽑기: 유리 상자 안 알록달록한 인형 더미 · 위에 집게
      B3(i + 0.08, j + 0.08, i1 - 0.08, j1 - 0.08, 0, 16, f.v ? '#e85a8a' : '#3a8ae8');
      poly([P(i + 0.1, j1 - 0.1, 16), P(i1 - 0.1, j1 - 0.1, 16), P(i1 - 0.1, j1 - 0.1, h - 6), P(i + 0.1, j1 - 0.1, h - 6)], '#d8f0ff', 0.35);
      poly([P(i1 - 0.1, j + 0.1, 16), P(i1 - 0.1, j1 - 0.1, 16), P(i1 - 0.1, j1 - 0.1, h - 6), P(i1 - 0.1, j + 0.1, h - 6)], '#c8e8f8', 0.3);
      for (let n = 0; n < 7; n++) { const [px, py] = P(i + 0.25 + (n % 3) * 0.22, j + 0.3 + Math.floor(n / 3) * 0.2, 18 + (n % 2) * 3); g.fillStyle = ['#f2a8b8', '#f2d27a', '#a8e0a0', '#c8a8f2', '#ffffff'][n % 5]; g.fillRect(Math.round(px) - 2, Math.round(py) - 3, 5, 4); }
      { const [cx2, cy2] = P(i + 0.5, j + 0.5, h - 8); g.fillStyle = '#c8c8d0'; g.fillRect(Math.round(cx2), Math.round(cy2), 1, 8); g.fillRect(Math.round(cx2) - 2, Math.round(cy2) + 8, 5, 1); }
      B3(i + 0.06, j + 0.06, i1 - 0.06, j1 - 0.06, h - 6, h, f.v ? '#e85a8a' : '#3a8ae8');
      break;
    }
    case 'airhockey': {
      B3(i + 0.05, j + 0.1, i1 - 0.05, j1 - 0.1, 0, h - 3, '#2a2a3a');
      box(i + 0.05, j + 0.1, i1 - 0.05, j1 - 0.1, h - 3, h, '#e8f2f8', '#3a6ad8', '#2a5ac8');
      { const [mx, my] = P(i + w / 2, j + 0.5, h); g.fillStyle = '#e83a3a'; g.fillRect(Math.round(mx) - 1, Math.round(my) - 1, 3, 2); g.strokeStyle = '#e83a3a'; g.lineWidth = 0.8; g.beginPath(); g.ellipse(mx, my, 6, 3, 0, 0, Math.PI * 2); g.stroke(); }
      break;
    }
    case 'ddr': {
      // 리듬 발판: 화살표 넷이 번갈아 빛난다
      box(i + 0.05, j + 0.05, i1 - 0.05, j1 - 0.05, 0, h, '#2a2a34', '#1e1e28', '#16161e');
      const cols = ['#e83a8a', '#3ac8e8', '#f2c83a', '#3ae88a'];
      for (let n = 0; n < 4; n++) { const x = i + 0.3 + (n % 2) * 0.9, y = j + 0.3 + Math.floor(n / 2) * 0.9; poly([P(x, y, h + 0.3), P(x + 0.5, y, h + 0.3), P(x + 0.5, y + 0.5, h + 0.3), P(x, y + 0.5, h + 0.3)], cols[n]); }
      break;
    }
    case 'mtable': {
      // 대리석 식탁: 흰 대리석 상판(잿빛 결) · 검은 쇠다리 둘 · 꽃병
      for (const x of [i + 0.3, i1 - 0.35]) B3(x, j + 0.35, x + 0.06, j1 - 0.35, 0, h - 3, '#1e1e20');
      box(i + 0.05, j + 0.08, i1 - 0.05, j1 - 0.08, h - 3, h, '#f2f0ec', '#d8d4ce', '#c4c0ba');
      g.strokeStyle = 'rgba(120,120,130,0.45)'; g.lineWidth = 0.6; g.beginPath(); { const a = P(i + 0.3, j + 0.3, h), b2 = P(i + 1.2, j + 0.6, h), c2 = P(i1 - 0.3, j + 0.4, h); g.moveTo(a[0], a[1]); g.lineTo(b2[0], b2[1]); g.lineTo(c2[0], c2[1]); } g.stroke();
      B3(i + w / 2 - 0.08, j + 0.42, i + w / 2 + 0.08, j + 0.58, h, h + 9, '#3a6a8a');
      { const [fx, fy] = P(i + w / 2, j + 0.5, h + 11); g.fillStyle = '#e85a6a'; g.fillRect(Math.round(fx) - 2, Math.round(fy) - 2, 4, 3); g.fillStyle = '#f2c84a'; g.fillRect(Math.round(fx), Math.round(fy) - 3, 2, 2); }
      break;
    }
    case 'ctable': {
      // 유리 거실 탁자: 검은 쇠다리 · 맑은 유리 상판 · 책 한 권과 컵
      for (const [x, y] of [[i + 0.15, j + 0.15], [i1 - 0.2, j + 0.15], [i + 0.15, j1 - 0.2], [i1 - 0.2, j1 - 0.2]]) B3(x, y, x + 0.05, y + 0.05, 0, h - 1, '#2a2a2c');
      poly([P(i + 0.1, j + 0.1, h), P(i1 - 0.1, j + 0.1, h), P(i1 - 0.1, j1 - 0.1, h), P(i + 0.1, j1 - 0.1, h)], '#bcdce6', 0.55);
      B3(i + 0.3, j + 0.3, i + 0.6, j + 0.5, h, h + 2, '#a8382a');
      B3(i + 0.62, j + 0.6, i + 0.7, j + 0.68, h, h + 4, '#f2f0ea');
      break;
    }
    case 'kbed': {
      // 킹사이즈 호텔 침대: 높고 넓은 패브릭 머리판 · 흰 시트 · 회색 띠 이불 · 베개 넷
      B3(i + 0.05, j + 0.05, i1 - 0.05, j1 - 0.05, 0, h - 5, '#4a4642');
      box(i + 0.05, j + 0.1, i1 - 0.05, j1 - 0.05, h - 5, h, '#fbfaf6', '#e2e0da', '#cecbc4');
      B3(i - 0.02, j + 0.0, i1 + 0.02, j + 0.14, 0, h + 26, '#7a7066');
      for (let n = 0; n < 4; n++) { const x = i + 0.12 + n * (w - 0.24) / 4; B3(x, j + 0.2, x + (w - 0.3) / 4, j + 0.55, h, h + 5, n % 3 ? '#ffffff' : '#e8e2d6'); }
      poly([P(i + 0.05, j + 1.9, h + 0.5), P(i1 - 0.05, j + 1.9, h + 0.5), P(i1 - 0.05, j + 2.35, h + 0.5), P(i + 0.05, j + 2.35, h + 0.5)], '#6a6e78');
      faceL(i + 0.05, i1 - 0.05, h - 5, h, '#e2e0da');
      { const [lx2, ly2] = P(i1 - 0.15, j + 0.2, h + 26); g.fillStyle = night ? 'rgba(255,214,140,0.35)' : 'rgba(255,240,210,0.2)'; g.beginPath(); g.ellipse(lx2, ly2 + 4, 12, 8, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = night ? '#ffe2a8' : '#efe4cc'; g.fillRect(Math.round(lx2) - 3, Math.round(ly2), 6, 4); } // 43차: 머리판 위의 은은한 벽등
      break;
    }
    case 'tv': {
      // 브라운관 텔레비전: 낮은 받침장 위 볼록한 상자, 화면
      B3(i + 0.12, j + 0.15, i1 - 0.12, j1 - 0.15, 0, 8, '#6a4a32');
      B3(i + 0.2, j + 0.22, i1 - 0.2, j1 - 0.22, 8, h, '#4a3a2e');
      faceL(i + 0.24, i1 - 0.36, 10, h - 3, '#1a1a1c');
      faceL(i + 0.27, i1 - 0.39, 11.5, h - 4.5, night ? '#6a9ac8' : '#2a3a4a');
      faceL(i + 0.3, i + 0.42, h - 9, h - 6, night ? '#c8e4ff' : '#5a6a7a');
      for (const z of [h - 7, h - 13]) { const [kx, ky] = P(i1 - 0.29, j1 - 0.22, z); g.fillStyle = '#c9a23e'; g.fillRect(Math.round(kx) - 1, Math.round(ky) - 1, 2, 2); }
      { const [ax, ay] = P(i + 0.5, j + 0.5, h); g.strokeStyle = '#8a8a8a'; g.lineWidth = 1; g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax - 7, ay - 13); g.moveTo(ax, ay); g.lineTo(ax + 6, ay - 14); g.stroke(); g.fillStyle = '#2a2a2a'; g.fillRect(Math.round(ax) - 2, Math.round(ay) - 1, 4, 2); }
      break;
    }
    case 'wardrobe': {
      if (['myhome', 'hhome', 'condo', 'furnshop'].includes(info.kind)) {
        // 59차 요즘 집 붙박이 옷장: 밝은 오크 문 둘 · 가운데 틈 · 긴 막대 손잡이 · 아래 받침 · 위 몰딩 (검은 자개장은 옛집에만)
        const vert = d > w, Lc = vert ? d : w;
        const fq = (u0: number, u1: number, z0: number, z1: number, col: string, a = 1) => vert ? poly([P(i1 - 0.04, j + u0, z0), P(i1 - 0.04, j + u1, z0), P(i1 - 0.04, j + u1, z1), P(i1 - 0.04, j + u0, z1)], col, a) : poly([P(i + u0, j1 - 0.04, z0), P(i + u1, j1 - 0.04, z0), P(i + u1, j1 - 0.04, z1), P(i + u0, j1 - 0.04, z1)], col, a);
        B3(i + 0.04, j + 0.04, i1 - 0.04, j1 - 0.04, 0, h, '#d8c4a4');
        B3(i + 0.02, j + 0.02, i1 - 0.02, j1 - 0.02, h - 3, h, '#c8b090');
        fq(0.06, Lc - 0.06, 0, 3, '#a8906c');
        const half = Lc / 2;
        for (const [u0, u1] of [[0.08, half - 0.02], [half + 0.02, Lc - 0.08]]) { fq(u0, u1, 4, h - 5, '#e4d2b4'); fq(u0, u0 + 0.02, 4, h - 5, '#f2e6d0'); for (let gl = 0; gl < 3; gl++) fq(u0 + 0.1 + gl * 0.12, u0 + 0.12 + gl * 0.12, 8 + gl * 9, h - 12 - gl * 5, '#c8b494', 0.5); }
        fq(half - 0.02, half + 0.02, 4, h - 5, '#8a7454');
        fq(half - 0.1, half - 0.07, h * 0.38, h * 0.68, '#6a6a6a'); fq(half + 0.07, half + 0.1, h * 0.38, h * 0.68, '#6a6a6a');
        break;
      }
      // 자개 옷장: 검은 옻칠 문 둘, 자개 무늬 점, 놋쇠 고리
      B3(i + 0.04, j + 0.2, i1 - 0.04, j1 - 0.1, 0, h, '#2a1e1a');
      faceL(i + 0.08, i + w / 2 - 0.03, 4, h - 4, '#3a2a22'); faceL(i + w / 2 + 0.03, i1 - 0.08, 4, h - 4, '#3a2a22');
      for (let n = 0; n < 9; n++) { const [mx, my] = P(i + 0.2 + ((n * 37) % 80) / 100 * (w - 0.4), j1 - 0.1, 10 + ((n * 53) % 70) / 100 * (h - 20)); g.fillStyle = n % 3 ? '#9ad0c8' : '#e8d8f0'; g.fillRect(Math.round(mx), Math.round(my), 2, 1); }
      { // 43차: 자개 학 한 마리 (날개를 편 흰 선) · 매화 가지
        const [cx3, cy3] = P(i + w * 0.3, j1 - 0.1, h * 0.62); g.fillStyle = '#e8f2f0';
        g.fillRect(Math.round(cx3) - 3, Math.round(cy3), 7, 1); g.fillRect(Math.round(cx3) - 4, Math.round(cy3) - 1, 2, 1); g.fillRect(Math.round(cx3) + 3, Math.round(cy3) - 1, 2, 1); g.fillRect(Math.round(cx3), Math.round(cy3) + 1, 1, 3);
        const [bx2, by2] = P(i + w * 0.72, j1 - 0.1, h * 0.35); g.fillStyle = '#c8a8d8';
        for (let n = 0; n < 5; n++) g.fillRect(Math.round(bx2) + (n % 3) * 2 - 2, Math.round(by2) - n * 2, 1, 1);
      }
      for (const x of [i + w / 2 - 0.12, i + w / 2 + 0.08]) faceL(x, x + 0.05, h / 2 - 2, h / 2 + 2, '#c9a23e');
      for (const z of [8, h - 8]) { faceL(i + 0.1, i + 0.16, z, z + 3, '#b08a3a'); faceL(i1 - 0.16, i1 - 0.1, z, z + 3, '#b08a3a'); }
      break;
    }
    case 'futon': {
      // 개어 둔 이불 셋과 베개
      const cols = ['#c84a5a', '#3a7aa8', '#e8c86a'];
      for (let n = 0; n < 3; n++) {
        B3(i + 0.1 + n * 0.02, j + 0.12, i1 - 0.1 - n * 0.02, j1 - 0.12, n * 4, n * 4 + 4, cols[n]);
        // 43차: 이불마다 무늬 — 줄 · 작은 꽃 점
        for (let x = i + 0.2; x < i1 - 0.15; x += 0.25) faceL(x, x + 0.05, n * 4 + 1, n * 4 + 3, mixHex(cols[n], '#ffffff', 0.45));
      }
      B3(i + 0.25, j + 0.2, i1 - 0.25, j + 0.7, 12, 15, '#f2eee4');
      { const [px2, py2] = P(i + w / 2, j + 0.45, 15); g.fillStyle = '#c84a5a'; g.fillRect(Math.round(px2) - 1, Math.round(py2) - 1, 3, 2); g.fillStyle = '#3a8a4a'; g.fillRect(Math.round(px2) + 2, Math.round(py2), 2, 1); }
      break;
    }
    case 'lowtable': {
      // 앉은뱅이 밥상: 둥근 상판, 공기 둘, 반찬 접시 넷, 수저
      box(i + 0.05, j + 0.1, i1 - 0.05, j1 - 0.1, h - 3, h, '#a8743a', '#8a5a2a', '#6a4422');
      for (const x of [i + 0.15, i1 - 0.2]) B3(x, j + 0.2, x + 0.05, j + 0.25, 0, h - 3, '#5a3a1e');
      const dish = (x: number, y: number, rx: number, col: string) => { const [px, py] = P(x, y, h); g.fillStyle = '#f2f0e8'; g.beginPath(); g.ellipse(px, py, rx, rx / 2, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = col; g.beginPath(); g.ellipse(px, py - 0.5, rx - 1.5, (rx - 1.5) / 2, 0, 0, Math.PI * 2); g.fill(); };
      dish(i + 0.5, j + 0.5, 4, '#f8f8f2'); dish(i + 1.4, j + 0.5, 4, '#c8562a');
      { const [rx, ry] = P(i + 0.5, j + 0.5, h); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(rx, ry - 2, 2.5, 2, 0, 0, Math.PI * 2); g.fill(); } // 소복한 밥
      { const [sx2, sy2] = P(i + 0.75, j + 0.82, h); g.fillStyle = '#c8c8c0'; g.fillRect(Math.round(sx2), Math.round(sy2), 6, 1); g.fillRect(Math.round(sx2), Math.round(sy2) + 2, 7, 1); } // 수저
      dish(i + 0.9, j + 0.3, 3, '#3a8a3a'); dish(i + 1.0, j + 0.7, 3, '#c83a2a'); dish(i + 0.3, j + 0.75, 2.5, '#e8c86a'); dish(i + 1.7, j + 0.75, 2.5, '#6a4a2a');
      break;
    }
    // ───────── 56차 콘도 · 아파트 구조 ─────────
    case 'twall': {
      // 201차 얇은 칸막이: v 아래 두 비트 = 어느 선(0 왼 · 1 뒤 · 2 오른 · 3 앞), 그 위 두 비트 = 늘릴 끝(1 시작 · 2 끝) — 두께 0.12 (방 바깥벽 끝과 같다)
      const col = info.wall ?? '#eae6de', tr = info.trim ?? '#5a6a7a', T = 0.06, vv = f.v ?? 0, o = vv & 3, e = vv >> 2;
      const s0 = e & 1 ? T : 0, s1 = e & 2 ? T : 0;
      const [a0, b0, a2, b2] = o === 0 ? [i - T, j - s0, i + T, j1 + s1] : o === 2 ? [i1 - T, j - s0, i1 + T, j1 + s1] : o === 1 ? [i - s0, j - T, i1 + s1, j + T] : [i - s0, j1 - T, i1 + s1, j1 + T];
      box(a0, b0, a2, b2, 0, h, mixHex(col, '#ffffff', 0.25), mixHex(col, '#000000', 0.04), mixHex(col, '#000000', 0.16));
      box(a0 - 0.008, b0 - 0.008, a2 + 0.008, b2 + 0.008, 0, 4, mixHex(tr, '#ffffff', 0.2), tr, mixHex(tr, '#000000', 0.2));
      box(a0 - 0.012, b0 - 0.012, a2 + 0.012, b2 + 0.012, h - 2, h, mixHex(tr, '#ffffff', 0.3), mixHex(tr, '#ffffff', 0.1), tr);
      break;
    }
    case 'iwall': {
      // 방 안 벽 (허리 위까지 — 너머가 보이게 잘라 낸 높이): 벽 색 · 아래 걸레받이 · 위 몰딩
      const col = info.wall ?? '#eae6de', tr = info.trim ?? '#5a6a7a';
      const [a0, b0, a2, b2] = f.v === 1 ? [i, j + 0.4, i1, j + 0.6] : [i + 0.4, j, i + 0.6, j1];
      box(a0, b0, a2, b2, 0, h, mixHex(col, '#ffffff', 0.25), mixHex(col, '#000000', 0.04), mixHex(col, '#000000', 0.16));
      box(a0 - 0.01, b0 - 0.01, a2 + 0.01, b2 + 0.01, 0, 4, mixHex(tr, '#ffffff', 0.2), tr, mixHex(tr, '#000000', 0.2));
      box(a0 - 0.02, b0 - 0.02, a2 + 0.02, b2 + 0.02, h - 3, h, mixHex(tr, '#ffffff', 0.3), mixHex(tr, '#ffffff', 0.1), tr);
      break;
    }
    case 'gdoor': {
      // 테라스 유리 미닫이: 검은 알루미늄 틀 · 두 장 겹친 유리 · 손잡이 · 바닥 레일
      const y0 = j + 0.45, y2 = j + 0.55;
      B3(i, y0, i1, y2, 0, 3, '#3a3e44');
      for (let x = i; x <= i1 + 0.001; x += 1) B3(Math.min(x, i1 - 0.06), y0, Math.min(x + 0.06, i1), y2, 0, h, '#2e3238');
      B3(i, y0, i1, y2, h - 4, h, '#2e3238');
      poly([P(i, y2, 3), P(i1, y2, 3), P(i1, y2, h - 4), P(i, y2, h - 4)], night ? '#2a4058' : '#bfe0ee', night ? 0.55 : 0.38);
      for (let x = i + 0.3; x < i1; x += 1) poly([P(x, y2, 10), P(x + 0.2, y2, 10), P(x + 0.45, y2, h - 10), P(x + 0.25, y2, h - 10)], '#ffffff', night ? 0.12 : 0.4); // 비침
      for (let x = i + 0.85; x < i1; x += 1) { const [hx, hy] = P(x, y2, h / 2); g.fillStyle = '#9aa0a8'; g.fillRect(Math.round(hx), Math.round(hy) - 4, 1, 8); }
      break;
    }
    case 'tiles': {
      // 욕실 바닥: 회백 타일 바둑판 · 줄눈
      for (let y = j; y < j1; y += 0.5) for (let x = i; x < i1; x += 0.5) poly([P(x, y, 0.6), P(x + 0.5, y, 0.6), P(x + 0.5, y + 0.5, 0.6), P(x, y + 0.5, 0.6)], (Math.round(x * 2) + Math.round(y * 2)) % 2 ? '#dfe5e8' : '#cfd7dc');
      g.strokeStyle = 'rgba(120,132,140,0.35)'; g.lineWidth = 1;
      for (let y = j; y <= j1; y += 0.5) { const a = P(i, y, 0.7), b2 = P(i1, y, 0.7); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b2[0], b2[1]); g.stroke(); }
      for (let x = i; x <= i1; x += 0.5) { const a = P(x, j, 0.7), b2 = P(x, j1, 0.7); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b2[0], b2[1]); g.stroke(); }
      break;
    }
    case 'shower': {
      // 유리 샤워 부스: 낮은 받침 · 뒤 벽 타일 · 해바라기 샤워기 · 앞과 오른쪽 유리 · 크롬 틀
      B3(i + 0.04, j + 0.04, i1 - 0.04, j1 - 0.04, 0, 4, '#eef2f4');
      { const [dx, dy] = P(i + 0.5, j + d / 2, 4); g.fillStyle = '#9aa4aa'; g.beginPath(); g.ellipse(dx, dy, 3, 1.6, 0, 0, Math.PI * 2); g.fill(); }
      for (let z = 4; z < h - 2; z += 7) for (let y = j + 0.04; y < j1 - 0.05; y += 0.33) poly([P(i + 0.06, y, z), P(i + 0.06, y + 0.31, z), P(i + 0.06, y + 0.31, z + 6), P(i + 0.06, y, z + 6)], (Math.round(z / 7) + Math.round(y * 3)) % 2 ? '#d8e6ee' : '#cadce6');
      { const [sx, sy] = P(i + 0.12, j + 0.5, h - 8); g.fillStyle = '#b8c0c6'; g.fillRect(Math.round(sx), Math.round(sy), 7, 2); g.fillStyle = '#c8d0d6'; g.beginPath(); g.ellipse(sx + 8, sy + 2, 4, 2, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = 'rgba(200,230,250,0.5)'; for (let n = 0; n < 5; n++) g.fillRect(Math.round(sx + 5 + n * 1.5), Math.round(sy + 4), 1, 10 + (n % 2) * 4); }
      poly([P(i + 0.04, j1 - 0.04, 4), P(i1 - 0.04, j1 - 0.04, 4), P(i1 - 0.04, j1 - 0.04, h - 6), P(i + 0.04, j1 - 0.04, h - 6)], '#d6ecf6', 0.3);
      poly([P(i1 - 0.04, j + 0.04, 4), P(i1 - 0.04, j1 - 0.04, 4), P(i1 - 0.04, j1 - 0.04, h - 6), P(i1 - 0.04, j + 0.04, h - 6)], '#cfe6f2', 0.26);
      poly([P(i + 0.2, j1 - 0.04, 10), P(i + 0.35, j1 - 0.04, 10), P(i + 0.6, j1 - 0.04, h - 12), P(i + 0.45, j1 - 0.04, h - 12)], '#ffffff', 0.35);
      B3(i + 0.04, j1 - 0.06, i1 - 0.04, j1 - 0.02, h - 7, h - 5, '#c8d0d6'); B3(i1 - 0.06, j + 0.04, i1 - 0.02, j1 - 0.04, h - 7, h - 5, '#c8d0d6');
      B3(i1 - 0.06, j1 - 0.06, i1 - 0.02, j1 - 0.02, 4, h - 5, '#c8d0d6');
      break;
    }
    case 'vanity': {
      // 세면대: 나무 하부장 · 흰 상판과 둥근 볼 · 수전 · 벽의 거울(테두리 · 비침) · 칫솔 컵
      B3(i + 0.08, j + 0.06, i1 - 0.08, j + 0.62, 0, 22, '#7a5a3e');
      poly([P(i + 0.12, j + 0.62, 4), P(i + 0.48, j + 0.62, 4), P(i + 0.48, j + 0.62, 19), P(i + 0.12, j + 0.62, 19)], '#6a4c34'); poly([P(i + 0.52, j + 0.62, 4), P(i1 - 0.12, j + 0.62, 4), P(i1 - 0.12, j + 0.62, 19), P(i + 0.52, j + 0.62, 19)], '#6a4c34');
      B3(i + 0.05, j + 0.04, i1 - 0.05, j + 0.66, 22, 25, '#f4f2ec');
      { const [bx, by] = P(i + 0.5, j + 0.36, 25); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(bx, by, 9, 4.5, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#d6e0e6'; g.beginPath(); g.ellipse(bx, by + 0.5, 6.5, 3, 0, 0, Math.PI * 2); g.fill();
        const [fx, fy] = P(i + 0.5, j + 0.1, 25); g.fillStyle = '#c0c8ce'; g.fillRect(Math.round(fx) - 1, Math.round(fy) - 7, 2, 7); g.fillRect(Math.round(fx) - 1, Math.round(fy) - 7, 5, 2); }
      { const [cx2, cy2] = P(i + 0.82, j + 0.2, 25); g.fillStyle = '#7ab8c8'; g.fillRect(Math.round(cx2) - 2, Math.round(cy2) - 5, 4, 5); g.fillStyle = '#f2f2ee'; g.fillRect(Math.round(cx2) - 1, Math.round(cy2) - 9, 1, 5); g.fillStyle = '#e8605a'; g.fillRect(Math.round(cx2) + 1, Math.round(cy2) - 8, 1, 4); }
      poly([P(i + 0.1, j + 0.03, 32), P(i1 - 0.1, j + 0.03, 32), P(i1 - 0.1, j + 0.03, h - 2), P(i + 0.1, j + 0.03, h - 2)], '#b8a888');
      poly([P(i + 0.14, j + 0.035, 34), P(i1 - 0.14, j + 0.035, 34), P(i1 - 0.14, j + 0.035, h - 4), P(i + 0.14, j + 0.035, h - 4)], night ? '#4a5a68' : '#cfe2ec');
      poly([P(i + 0.25, j + 0.04, 38), P(i + 0.4, j + 0.04, 38), P(i + 0.6, j + 0.04, h - 8), P(i + 0.45, j + 0.04, h - 8)], '#ffffff', 0.4);
      break;
    }
    case 'toilet': {
      // 변기: 벽에 붙은 물통(누름단추) · 받침 · 뚜껑 연 둥근 볼
      B3(i + 0.28, j + 0.04, i1 - 0.28, j + 0.24, 10, h, '#f4f6f8');
      { const [kx, ky] = P(i + 0.5, j + 0.14, h); g.fillStyle = '#c0c8ce'; g.fillRect(Math.round(kx) - 2, Math.round(ky) - 1, 4, 2); }
      B3(i + 0.36, j + 0.24, i1 - 0.36, j + 0.62, 0, 10, '#eef2f4');
      { const [bx, by] = P(i + 0.5, j + 0.46, 11); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(bx, by, 9, 5.5, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#e2e8ec'; g.beginPath(); g.ellipse(bx, by, 7, 4, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#c8dce6'; g.beginPath(); g.ellipse(bx, by + 0.5, 4.5, 2.4, 0, 0, Math.PI * 2); g.fill(); }
      poly([P(i + 0.3, j + 0.24, 12), P(i1 - 0.3, j + 0.24, 12), P(i1 - 0.3, j + 0.26, 26), P(i + 0.3, j + 0.26, 26)], '#f8fafb'); // 세운 뚜껑
      { const [px2, py2] = P(i1 - 0.1, j + 0.3, 16); g.fillStyle = '#e8e4da'; g.fillRect(Math.round(px2) - 3, Math.round(py2) - 3, 6, 6); g.fillStyle = '#b8b0a0'; g.fillRect(Math.round(px2) - 1, Math.round(py2) - 1, 2, 2); } // 휴지
      break;
    }
    case 'towelrack': {
      // 수건걸이: 크롬 막대 둘에 걸친 수건 (벽 옆)
      B3(i + 0.1, j + 0.4, i + 0.16, j + 0.46, 0, h, '#c0c8ce'); B3(i1 - 0.16, j + 0.4, i1 - 0.1, j + 0.46, 0, h, '#c0c8ce');
      B3(i + 0.1, j + 0.4, i1 - 0.1, j + 0.46, h - 3, h, '#c8d0d6');
      B3(i + 0.18, j + 0.38, i1 - 0.18, j + 0.5, h - 18, h - 2, '#f2eee2'); B3(i + 0.3, j + 0.37, i1 - 0.3, j + 0.51, h - 14, h - 2, '#7ab0c8');
      break;
    }
    case 'deck': {
      // 테라스 나무 데크: 판자 줄(틈) · 가장자리 화분 띠 (v=1은 짙은 티크)
      if (f.v === 2) { for (let y = j; y < j1 - 0.001; y += 0.5) for (let x = i; x < i1 - 0.001; x += 0.5) poly([P(x, y, 0.6), P(x + 0.48, y, 0.6), P(x + 0.48, y + 0.48, 0.6), P(x, y + 0.48, 0.6)], Math.round((x - i) * 2 + (y - j) * 2) % 2 ? '#d6cebe' : '#cec6b4'); break; } // 188차 파리 돌 발코니 (석회암 판)
      const cA = f.v === 1 ? '#7a4e30' : '#a8784c', cB = f.v === 1 ? '#6a4228' : '#986c44';
      for (let x = i, n = 0; x < i1 - 0.001; x += 0.25, n++) poly([P(x, j, 0.6), P(x + 0.23, j, 0.6), P(x + 0.23, j1, 0.6), P(x, j1, 0.6)], n % 2 ? cA : cB);
      g.strokeStyle = 'rgba(40,24,12,0.25)'; g.lineWidth = 1;
      for (let y = j + 1; y < j1; y += 1) { const a = P(i, y, 0.7), b2 = P(i1, y, 0.7); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b2[0], b2[1]); g.stroke(); }
      break;
    }
    case 'lookout': {
      // 165차 난간 앞 '내려다보는 자리' (바닥에 납작): 닳은 발자국 둘이 난간 쪽(v%10: 1 앞 · 0 오른쪽)을 향하고, 그 앞에 난간을 가리키는 꺾쇠 화살
      //   v/10: 0 서울 전망대 흰 페인트 · 1 방콕 티크 데크에 박은 놋쇠 판 · 2 홍콩 낡은 옥상의 분필 자국
      const out = (f.v ?? 0) % 10 === 1, st = Math.floor((f.v ?? 0) / 10);
      const cx = i + 0.5, cy = j + 0.5, dx = out ? 0 : 1, dy = out ? 1 : 0, px = -dy, py = dx; // 난간 쪽 · 옆
      const at = (a: number, b2: number): [number, number] => [cx + dx * a + px * b2, cy + dy * a + py * b2];
      const Pz = (q: [number, number], z = 0.6) => P(q[0], q[1], z);
      if (st === 1) { // 놋쇠 판
        poly([P(i + 0.12, j + 0.12, 0.5), P(i1 - 0.12, j + 0.12, 0.5), P(i1 - 0.12, j1 - 0.12, 0.5), P(i + 0.12, j1 - 0.12, 0.5)], '#7a5e22');
        poly([P(i + 0.16, j + 0.16, 0.6), P(i1 - 0.16, j + 0.16, 0.6), P(i1 - 0.16, j1 - 0.16, 0.6), P(i + 0.16, j1 - 0.16, 0.6)], night ? '#8a7030' : '#c9a443');
        for (const [a, b2] of [[0.27, 0.27], [-0.27, 0.27], [0.27, -0.27], [-0.27, -0.27]] as const) { const [sx, sy] = Pz(at(a, b2), 0.7); g.fillStyle = '#5a4418'; g.fillRect(Math.round(sx), Math.round(sy), 1, 1); } // 나사
      }
      const ink = st === 1 ? '#4a3612' : st === 2 ? 'rgba(232,228,214,0.72)' : night ? 'rgba(236,238,240,0.7)' : 'rgba(250,250,246,0.92)';
      // 발자국: 발바닥(앞이 넓은 사다리꼴) · 뒤꿈치
      for (const k of [-1, 1]) {
        const o = k * 0.11, back = -0.2;
        poly([Pz(at(back + 0.1, o - 0.045)), Pz(at(back + 0.27, o - 0.055)), Pz(at(back + 0.27, o + 0.055)), Pz(at(back + 0.1, o + 0.045))], ink);
        poly([Pz(at(back, o - 0.035)), Pz(at(back + 0.07, o - 0.04)), Pz(at(back + 0.07, o + 0.04)), Pz(at(back, o + 0.035))], ink);
      }
      // 꺾쇠 화살 (난간 쪽)
      g.strokeStyle = ink; g.lineWidth = 1.4; g.lineCap = 'round';
      for (const a of [0.22, 0.33]) { const l = Pz(at(a - 0.07, -0.12)), m = Pz(at(a, 0)), r = Pz(at(a - 0.07, 0.12)); g.beginPath(); g.moveTo(l[0], l[1]); g.lineTo(m[0], m[1]); g.lineTo(r[0], r[1]); g.stroke(); }
      if (st === 2) { g.strokeStyle = 'rgba(232,228,214,0.35)'; g.lineWidth = 1; const q = Pz(at(-0.38, -0.3)), q2 = Pz(at(-0.38, 0.3)); g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(q2[0], q2[1]); g.stroke(); } // 분필로 그은 줄
      break;
    }
    case 'watertank': {
      // 158차 홍콩 옥상 물탱크: 녹슨 철골 받침 · 스테인리스(v=1 파란 플라스틱) 원통 · 뚜껑 · 사다리
      const tank = f.v === 1 ? '#2a6aa8' : f.v === 2 ? '#8e6a44' : '#b8bcc0', cx = (i + i1) / 2, cy = (j + j1) / 2, r = Math.min(w, d) * 0.42;
      for (const [a, bb] of [[i + 0.25, j + 0.25], [i1 - 0.32, j + 0.25], [i + 0.25, j1 - 0.32], [i1 - 0.32, j1 - 0.32]]) B3(a, bb, a + 0.07, bb + 0.07, 0, 14, '#6a4a32');
      B3(i + 0.2, j + 0.2, i1 - 0.2, j1 - 0.2, 13, 15, '#5a3e2a');
      const [bx, by] = P(cx, cy, 15), [tx, ty] = P(cx, cy, h - 4), rx = r * TW * 0.72, ry = r * TH * 0.72;
      const grd = g.createLinearGradient(bx - rx, 0, bx + rx, 0); grd.addColorStop(0, mixHex(tank, '#ffffff', 0.25)); grd.addColorStop(0.45, tank); grd.addColorStop(1, mixHex(tank, '#000000', 0.35));
      g.fillStyle = grd; g.fillRect(bx - rx, ty, rx * 2, by - ty);
      g.beginPath(); g.ellipse(bx, by, rx, ry, 0, 0, Math.PI); g.fill();
      g.fillStyle = mixHex(tank, '#ffffff', 0.1); g.beginPath(); g.ellipse(tx, ty, rx, ry, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = mixHex(tank, '#000000', 0.3); g.lineWidth = 1; for (const q of [0.3, 0.62]) { const yy = ty + (by - ty) * q; g.beginPath(); g.ellipse(bx, yy, rx, ry, 0, 0, Math.PI); g.stroke(); }
      g.fillStyle = mixHex(tank, '#000000', 0.2); g.beginPath(); g.ellipse(tx, ty - 2, rx * 0.35, ry * 0.35, 0, 0, Math.PI * 2); g.fill();
      if (f.v === 2) { // 187차 뉴욕 나무 물탱크: 세로 널 · 검은 쇠테 셋 · 원뿔 지붕
        g.fillStyle = 'rgba(40,24,12,0.28)'; for (let q = -0.8; q <= 0.81; q += 0.2) g.fillRect(Math.round(bx + rx * q), ty, 1, by - ty);
        g.strokeStyle = '#231c16'; g.lineWidth = 1.4; for (const q of [0.18, 0.5, 0.82]) { const yy = ty + (by - ty) * q; g.beginPath(); g.ellipse(bx, yy, rx, ry, 0, 0, Math.PI); g.stroke(); }
        g.fillStyle = '#4e4034'; g.beginPath(); g.moveTo(tx - rx * 1.06, ty); g.lineTo(tx + rx * 1.06, ty); g.lineTo(tx, ty - ry * 3.4); g.closePath(); g.fill();
        g.fillStyle = 'rgba(255,255,255,0.12)'; g.beginPath(); g.moveTo(tx - rx * 1.06, ty); g.lineTo(tx - rx * 0.1, ty); g.lineTo(tx, ty - ry * 3.4); g.closePath(); g.fill();
        g.fillStyle = '#2a221c'; g.fillRect(Math.round(tx) - 1, Math.round(ty - ry * 3.4) - 3, 2, 3);
      } else if (f.v !== 1) { g.fillStyle = 'rgba(120,70,30,0.35)'; g.fillRect(bx - rx * 0.6, ty + (by - ty) * 0.55, rx * 0.5, (by - ty) * 0.4); } // 녹물 자국
      g.strokeStyle = '#7a5a3a'; g.lineWidth = 1.2; { const [lx, ly] = P(cx + r * 0.9, cy + 0.1, 15); g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx, ty + 2); g.moveTo(lx + 3, ly + 1); g.lineTo(lx + 3, ty + 3); g.stroke(); for (let yy = ty + 6; yy < ly; yy += 5) { g.beginPath(); g.moveTo(lx, yy); g.lineTo(lx + 3, yy + 1); g.stroke(); } }
      break;
    }
    case 'neonframe': {
      // 158차 홍콩 옥상의 커다란 네온 간판 철골: 녹슨 격자 기둥 · 가로대 · 앞에 걸린 네온 글자 판 둘 (밤엔 번진다)
      const bar = '#5a4a3e';
      for (let x = i + 0.1; x <= i1 - 0.1 + 0.001; x += (w - 0.2) / 4) B3(x, j + 0.4, x + 0.07, j + 0.47, 0, h, bar);
      for (const zz of [30, 62, 94, h - 4]) B3(i + 0.1, j + 0.4, i1 - 0.1, j + 0.47, zz, zz + 3, bar);
      for (let x = i + 0.1; x < i1 - 0.2; x += (w - 0.2) / 4) { const a = P(x, j + 0.44, 30), b2 = P(x + (w - 0.2) / 4, j + 0.44, 62); g.strokeStyle = bar; g.lineWidth = 1; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b2[0], b2[1]); g.stroke(); }
      const panel = (x0: number, x2: number, z0: number, z1: number, col: string, chars: string) => {
        poly([P(x0, j + 0.36, z0), P(x2, j + 0.36, z0), P(x2, j + 0.36, z1), P(x0, j + 0.36, z1)], night ? '#120a10' : '#2a2026');
        const n = [...chars].length;
        for (let q = 0; q < n; q++) {
          const xm = x0 + ((x2 - x0) * (q + 0.5)) / n, [px, py] = P(xm, j + 0.36, (z0 + z1) / 2);
          g.save(); g.font = `900 ${Math.round((z1 - z0) * 0.7)}px "Noto Sans CJK TC", "Noto Sans TC", "PingFang TC", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
          if (night) { g.shadowColor = col; g.shadowBlur = 10; }
          g.fillStyle = night ? col : mixHex(col, '#5a5050', 0.55); g.fillText([...chars][q], px, py + 1); g.restore();
        }
      };
      panel(i + 0.2, i + w * 0.55, 66, 92, '#ff3a5a', '鴻運');
      panel(i + w * 0.45, i1 - 0.2, 34, 58, '#3ac8ff', '茶樓');
      break;
    }
    case 'coolingtower': {
      // 158차 서울 옥상 냉각탑: 회색 함 · 옆면 그릴 · 위의 둥근 팬 · 배관
      B3(i + 0.1, j + 0.1, i1 - 0.1, j1 - 0.1, 0, h - 6, '#a8acb0');
      g.strokeStyle = 'rgba(40,44,48,0.45)'; g.lineWidth = 1;
      for (let zz = 6; zz < h - 10; zz += 3) { const a = P(i + 0.1, j1 - 0.1, zz), b2 = P(i1 - 0.1, j1 - 0.1, zz); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b2[0], b2[1]); g.stroke(); const c2 = P(i1 - 0.1, j + 0.1, zz), d2 = P(i1 - 0.1, j1 - 0.1, zz); g.beginPath(); g.moveTo(c2[0], c2[1]); g.lineTo(d2[0], d2[1]); g.stroke(); }
      const [fx, fy] = P((i + i1) / 2, (j + j1) / 2, h - 6); g.fillStyle = '#6a6e72'; g.beginPath(); g.ellipse(fx, fy, w * TW * 0.3, d * TH * 0.3, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#2a2e32'; g.beginPath(); g.ellipse(fx, fy, w * TW * 0.25, d * TH * 0.25, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#8a8e92'; g.lineWidth = 1.5; for (let q = 0; q < 4; q++) { const a = (q / 4) * Math.PI; g.beginPath(); g.moveTo(fx - Math.cos(a) * w * TW * 0.24, fy - Math.sin(a) * d * TH * 0.24); g.lineTo(fx + Math.cos(a) * w * TW * 0.24, fy + Math.sin(a) * d * TH * 0.24); g.stroke(); }
      B3(i1 - 0.1, j + 0.4, i1 + 0.3, j + 0.55, 6, 10, '#7a7e82');
      break;
    }
    case 'avlight': {
      // 158차 붉은 항공 장애등: 가는 기둥 · 붉은 등 (밤이면 빛이 번진다)
      B3(i + 0.46, j + 0.46, i + 0.54, j + 0.54, 0, h - 6, '#c8302a');
      B3(i + 0.4, j + 0.4, i + 0.6, j + 0.6, h - 6, h - 2, '#ff4a3a');
      if (night) { const [lx, ly] = P(i + 0.5, j + 0.5, h - 4); const rg = g.createRadialGradient(lx, ly, 0, lx, ly, 16); rg.addColorStop(0, 'rgba(255,80,60,0.85)'); rg.addColorStop(1, 'rgba(255,40,30,0)'); g.fillStyle = rg; g.fillRect(lx - 16, ly - 16, 32, 32); }
      break;
    }
    case 'stairhut': {
      // 167차 옥상 계단실: 콘크리트 상자(2×2칸) · 처마 슬래브 · 오른쪽 면(나가는 칸 쪽)에 철문 · 문 위 초록 비상구 그림 · 벽등 · 앞면 환기 창살
      //   v 0 서울(밝은 회색 · 회청 철문 · 옥상 배기관) · 1 방콕(크림색 · 티크 문 · 화분) · 2 홍콩(얼룩진 낡은 콘크리트 · 녹슨 초록 철문 · 실외기 · 배관)
      const v = f.v ?? 0, wall = v === 1 ? '#e2d6be' : v === 2 ? '#a29e94' : '#c4c6c8', doorC = v === 1 ? '#7a4e30' : v === 2 ? '#3e5a48' : '#55606e';
      const top = 44, x0 = i + 0.04, y0 = j + 0.04, xr = i1 - 0.02, yf = j1 - 0.02;
      B3(x0, y0, xr, yf, 0, top, wall);
      if (v === 2) { // 빗물 얼룩 (오른쪽 · 앞면 세로 줄)
        for (let k = 0; k < 7; k++) { const y = j + 0.2 + k * 0.24, a = 0.12 + ((k * 37) % 5) * 0.03; poly([P(xr, y, top - 2), P(xr, y + 0.05, top - 2), P(xr, y + 0.05, top - 14 - ((k * 13) % 9)), P(xr, y, top - 12)], '#5a564c', a); }
        for (let k = 0; k < 6; k++) { const x = i + 0.25 + k * 0.28; poly([P(x, yf, top - 2), P(x + 0.05, yf, top - 2), P(x + 0.05, yf, top - 10 - ((k * 11) % 8)), P(x, yf, top - 9)], '#5a564c', 0.14); }
      }
      B3(i - 0.06, j - 0.06, i1 + 0.06, j1 + 0.06, top, top + 4, mixHex(wall, '#000000', 0.12)); // 처마 슬래브
      // 철문 (오른쪽 면 · 둘째 칸 = 나가는 칸 앞)
      const d0 = j + 1.16, d1 = j + 1.84, dz = 30;
      poly([P(xr, d0 - 0.05, 0), P(xr, d1 + 0.05, 0), P(xr, d1 + 0.05, dz + 2), P(xr, d0 - 0.05, dz + 2)], mixHex(wall, '#000000', 0.35)); // 문틀
      poly([P(xr + 0.005, d0, 0), P(xr + 0.005, d1, 0), P(xr + 0.005, d1, dz), P(xr + 0.005, d0, dz)], night ? mixHex(doorC, '#000000', 0.25) : doorC);
      poly([P(xr + 0.01, d0 + 0.06, dz * 0.55), P(xr + 0.01, d1 - 0.06, dz * 0.55), P(xr + 0.01, d1 - 0.06, dz * 0.55 + 1), P(xr + 0.01, d0 + 0.06, dz * 0.55 + 1)], mixHex(doorC, '#000000', 0.3)); // 문짝 가로 줄
      { const [hx, hy] = P(xr + 0.01, d0 + 0.12, dz * 0.47); g.fillStyle = v === 1 ? '#c9a443' : '#b8bcc2'; g.fillRect(Math.round(hx) - 1, Math.round(hy) - 1, 3, 2); } // 손잡이
      poly([P(xr, d0 - 0.06, 0), P(xr + 0.14, d0 - 0.06, 0), P(xr + 0.14, d1 + 0.06, 0), P(xr, d1 + 0.06, 0)], mixHex(wall, '#000000', 0.2)); // 문턱
      // 비상구 그림 (초록 바탕 · 흰 달리는 사람 · 글자 없음)
      const s0 = j + 1.28, s1 = j + 1.72, z0 = dz + 4, z1 = dz + 9;
      poly([P(xr + 0.01, s0, z0), P(xr + 0.01, s1, z0), P(xr + 0.01, s1, z1), P(xr + 0.01, s0, z1)], night ? '#3ad07a' : '#1f9a52');
      { const [ax, ay] = P(xr + 0.01, (s0 + s1) / 2, (z0 + z1) / 2); g.fillStyle = '#f4fff6'; g.fillRect(Math.round(ax) - 1, Math.round(ay) - 2, 2, 2); g.fillRect(Math.round(ax) - 2, Math.round(ay), 2, 1); g.fillRect(Math.round(ax), Math.round(ay) + 1, 2, 1); g.fillRect(Math.round(ax) + 2, Math.round(ay) - 1, 2, 1); }
      if (night) { const [gx2, gy2] = P(xr + 0.3, (s0 + s1) / 2, z0); const gr = g.createRadialGradient(gx2, gy2, 1, gx2, gy2, 26); gr.addColorStop(0, 'rgba(90,240,150,0.32)'); gr.addColorStop(1, 'rgba(90,240,150,0)'); g.fillStyle = gr; g.fillRect(gx2 - 26, gy2 - 26, 52, 52); }
      // 벽등 (문 위 왼쪽) — 밤엔 문 앞 바닥에 빛 웅덩이
      { const [lx, ly] = P(xr + 0.02, d0 - 0.22, dz + 6); g.fillStyle = '#2a2a2c'; g.fillRect(Math.round(lx) - 2, Math.round(ly) - 2, 4, 3); g.fillStyle = night ? '#fff1c8' : '#d8d4c8'; g.fillRect(Math.round(lx) - 1, Math.round(ly), 3, 2); }
      if (night) { const [px, py] = P(i1 + 0.55, j + 1.5, 0); const gr = g.createRadialGradient(px, py, 2, px, py, 30); gr.addColorStop(0, 'rgba(255,236,190,0.30)'); gr.addColorStop(1, 'rgba(255,236,190,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(px, py, 30, 14, 0, 0, Math.PI * 2); g.fill(); }
      // 앞면 환기 창살
      for (let k = 0; k < 4; k++) { const zz = 28 + k * 2.4; poly([P(i + 0.55, yf + 0.005, zz), P(i + 1.25, yf + 0.005, zz), P(i + 1.25, yf + 0.005, zz + 1.2), P(i + 0.55, yf + 0.005, zz + 1.2)], mixHex(wall, '#000000', 0.45)); }
      if (v === 0) { B3(i + 0.3, j + 0.3, i + 0.5, j + 0.5, top + 4, h, '#9aa0a6'); B3(i + 0.26, j + 0.26, i + 0.54, j + 0.54, h - 2, h, '#7a8086'); } // 배기관
      if (v === 2) { B3(i + 0.5, yf, i + 1.3, yf + 0.3, 18, 28, '#d8d6ce'); { const [fx, fy] = P(i + 0.9, yf + 0.3, 23); g.strokeStyle = '#8a8880'; g.lineWidth = 1; g.beginPath(); g.arc(fx, fy, 3, 0, Math.PI * 2); g.stroke(); } B3(xr, j + 0.2, xr + 0.05, j + 0.28, 0, top, '#6a6660'); } // 실외기 · 배관
      if (v === 1) { B3(xr + 0.06, j + 0.25, xr + 0.42, j + 0.61, 0, 9, '#9a5a3a'); for (const [a, b2] of [[0.1, 0.32], [0.3, 0.5], [0.2, 0.42]]) { const [lx2, ly2] = P(xr + 0.24 + a * 0.3, j + b2, 14 + a * 10); g.fillStyle = '#3a7a3e'; g.beginPath(); g.ellipse(lx2, ly2, 5, 3, 0.4, 0, Math.PI * 2); g.fill(); } } // 문 옆 화분
      break;
    }
    case 'piperail': {
      // 158차 홍콩 옥상의 낡은 쇠파이프 난간 (v=0 오른쪽 끝 · v=1 앞 끝): 기둥 · 위아래 파이프 · 녹
      const along = f.v === 1, col = '#7a5a3e';
      const [a0, b0, a2, b2] = along ? [i, j1 - 0.1, i1, j1 - 0.04] : [i1 - 0.1, j, i1 - 0.04, j1];
      B3(a0, b0, a2, b2, 0, 6, '#8a8680'); // 낮은 콘크리트 턱
      if (along) for (let x = i; x <= i1 + 0.001; x += 1) B3(Math.min(x, i1 - 0.05), b0, Math.min(x + 0.05, i1), b2, 6, h, col);
      else for (let y = j; y <= j1 + 0.001; y += 1) B3(a0, Math.min(y, j1 - 0.05), a2, Math.min(y + 0.05, j1), 6, h, col);
      for (const zz of [h * 0.55, h - 2]) B3(a0, b0, a2, b2, zz, zz + 2, mixHex(col, '#000000', 0.1));
      break;
    }
    case 'rail': {
      // 유리 난간: 기둥 · 강화유리 · 손스침 (v=0 오른쪽 끝 · v=1 앞 끝). 너머는 도시의 밤하늘/낮 하늘
      const along = f.v === 1;
      const [a0, b0, a2, b2] = along ? [i, j1 - 0.12, i1, j1 - 0.04] : [i1 - 0.12, j, i1 - 0.04, j1];
      B3(a0, b0, a2, b2, 0, 3, '#5a5e64');
      if (along) { poly([P(i, j1 - 0.08, 3), P(i1, j1 - 0.08, 3), P(i1, j1 - 0.08, h - 3), P(i, j1 - 0.08, h - 3)], '#cfe6f2', 0.32); for (let x = i; x <= i1 + 0.001; x += 1) B3(Math.min(x, i1 - 0.06), b0, Math.min(x + 0.06, i1), b2, 0, h, '#8a9098'); }
      else { poly([P(i1 - 0.08, j, 3), P(i1 - 0.08, j1, 3), P(i1 - 0.08, j1, h - 3), P(i1 - 0.08, j, h - 3)], '#cfe6f2', 0.3); for (let y = j; y <= j1 + 0.001; y += 1) B3(a0, Math.min(y, j1 - 0.06), a2, Math.min(y + 0.06, j1), 0, h, '#8a9098'); }
      B3(a0 - 0.02, b0 - 0.02, a2 + 0.02, b2 + 0.02, h - 3, h, '#a8aeb6');
      break;
    }
    case 'ironrail': {
      // 188차 오스만 무쇠 난간: 검은 받침 띠 · 가는 살 · 살 사이 둥근 고리 무늬 · 위 손스침 (v=0 오른쪽 끝 · v=1 앞 끝)
      const along = f.v === 1, ink = '#1e1c1a', span = along ? w : d;
      const [a0, b0, a2, b2] = along ? [i, j1 - 0.1, i1, j1 - 0.04] : [i1 - 0.1, j, i1 - 0.04, j1];
      B3(a0, b0, a2, b2, 0, 2, '#2a2826');
      g.strokeStyle = ink; g.lineWidth = 1;
      for (let u = 0; u <= 1.0001; u += 1 / (span * 6)) { const x = along ? i + u * w : i1 - 0.07, y = along ? j1 - 0.07 : j + u * d; const [px, py] = P(x, y, 2), [qx, qy] = P(x, y, h - 3); g.beginPath(); g.moveTo(px, py); g.lineTo(qx, qy); g.stroke(); }
      for (let u = 1 / (span * 3); u < 1; u += 1 / (span * 3)) { const x = along ? i + u * w : i1 - 0.07, y = along ? j1 - 0.07 : j + u * d; const [cx, cy] = P(x, y, h * 0.55); g.beginPath(); g.ellipse(cx, cy, 2.4, 3.2, 0, 0, Math.PI * 2); g.stroke(); }
      B3(a0 - 0.02, b0 - 0.02, a2 + 0.02, b2 + 0.02, h - 3, h - 1, '#2a2826');
      break;
    }
    case 'chimney': {
      // 188차 파리 지붕의 굴뚝 몸통: 회반죽 몸 · 벽돌 띠 · 위 판 · 줄지은 붉은 토관(mitron)
      const x0 = i + 0.1, y0 = j + 0.15, x2 = i1 - 0.1, y2 = j1 - 0.15;
      box(x0, y0, x2, y2, 0, h - 8, '#d8ccb6', '#c8bba4', '#b4a68e');
      for (const zz of [10, h - 18]) box(x0 - 0.01, y0 - 0.01, x2 + 0.01, y2 + 0.01, zz, zz + 3, '#a8603e', '#984f32', '#86452a');
      box(x0 - 0.05, y0 - 0.05, x2 + 0.05, y2 + 0.05, h - 8, h - 6, '#e4dccb', '#d0c6b2', '#bcb09a');
      const n = Math.max(2, Math.round(Math.max(w, d) * 2.5));
      for (let q = 0; q < n; q++) { const t = (q + 0.5) / n, cx = w >= d ? x0 + (x2 - x0) * t : (x0 + x2) / 2, cy = w >= d ? (y0 + y2) / 2 : y0 + (y2 - y0) * t; B3(cx - 0.07, cy - 0.07, cx + 0.07, cy + 0.07, h - 6, h, q % 2 ? '#c0623a' : '#b0552e'); const [tx, ty] = P(cx, cy, h); g.fillStyle = '#3a2418'; g.beginPath(); g.ellipse(tx, ty, 2.5, 1.3, 0, 0, Math.PI * 2); g.fill(); }
      break;
    }
    case 'lounger': {
      // 테라스 의자: v=0·1 등나무 선베드(흰 · 바다색 방석) · v=2 접이 나무 의자
      if ((f.v ?? 0) === 2) {
        B3(i + 0.2, j + 0.3, i1 - 0.2, j1 - 0.2, 6, 9, '#a87a4c');
        for (const [x, y] of [[i + 0.22, j + 0.32], [i1 - 0.28, j + 0.32], [i + 0.22, j1 - 0.28], [i1 - 0.28, j1 - 0.28]]) B3(x, y, x + 0.06, y + 0.06, 0, 6, '#7a5434');
        poly([P(i + 0.2, j + 0.3, 9), P(i1 - 0.2, j + 0.3, 9), P(i1 - 0.2, j + 0.22, 24), P(i + 0.2, j + 0.22, 24)], '#b8885a');
        break;
      }
      const cush = f.v === 1 ? '#5ab0b8' : '#f2ece0';
      B3(i + 0.15, j + 0.1, i1 - 0.15, j1 - 0.1, 3, 8, '#8a6a44');
      B3(i + 0.18, j + 0.5, i1 - 0.18, j1 - 0.14, 8, 11, cush);
      poly([P(i + 0.18, j + 0.5, 11), P(i1 - 0.18, j + 0.5, 11), P(i1 - 0.18, j + 0.14, h + 4), P(i + 0.18, j + 0.14, h + 4)], mixHex(cush, '#000000', 0.06));
      poly([P(i1 - 0.18, j + 0.5, 11), P(i1 - 0.18, j + 0.14, h + 4), P(i1 - 0.18, j + 0.14, h), P(i1 - 0.18, j + 0.5, 8)], '#7a5c3a');
      for (const [x, y] of [[i + 0.17, j + 0.12], [i1 - 0.23, j + 0.12], [i + 0.17, j1 - 0.18], [i1 - 0.23, j1 - 0.18]]) B3(x, y, x + 0.06, y + 0.06, 0, 3, '#6a5034');
      break;
    }
    case 'bistro': {
      // 둥근 바깥 탁자와 의자 둘 · 탁자 위 커피 잔
      for (const [x, y] of [[i + 0.05, j + 0.35], [i + 0.62, j + 0.7]]) { B3(x, y, x + 0.3, y + 0.28, 6, 8, '#4a4e54'); poly([P(x, y, 8), P(x + 0.3, y, 8), P(x + 0.3, y, 18), P(x, y, 18)], '#3e4248'); B3(x + 0.12, y + 0.1, x + 0.18, y + 0.16, 0, 6, '#3a3e44'); }
      B3(i + 0.47, j + 0.42, i + 0.53, j + 0.48, 0, h - 2, '#3a3e44');
      { const [tx, ty] = P(i + 0.5, j + 0.45, h); g.fillStyle = '#5a5e64'; g.beginPath(); g.ellipse(tx, ty + 1, 11, 6, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#e8e4dc'; g.beginPath(); g.ellipse(tx, ty, 11, 6, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(Math.round(tx) - 4, Math.round(ty) - 3, 3, 3); g.fillStyle = '#6a3a1a'; g.fillRect(Math.round(tx) - 4, Math.round(ty) - 3, 3, 1); }
      break;
    }
    case 'potpalm': {
      // 큰 화분의 야자: 흙빛 사각 화분 · 잎 여럿 (부채꼴로 늘어진다)
      B3(i + 0.22, j + 0.22, i1 - 0.22, j1 - 0.22, 0, 14, '#c8b8a0');
      const [cx2, cy2] = P(i + 0.5, j + 0.5, 14);
      for (let n = 0; n < 7; n++) {
        const a = -Math.PI / 2 + (n - 3) * 0.42, ln = 14 + (n % 3) * 3;
        g.strokeStyle = n % 2 ? '#3a7a3a' : '#4a9a48'; g.lineWidth = 3;
        g.beginPath(); g.moveTo(cx2, cy2 - 2); g.quadraticCurveTo(cx2 + Math.cos(a) * ln * 0.6, cy2 - h * 0.7 + Math.sin(a) * 4, cx2 + Math.cos(a) * ln, cy2 - h * 0.45 + Math.abs(Math.cos(a)) * 8); g.stroke();
      }
      g.strokeStyle = '#6a5034'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx2, cy2); g.lineTo(cx2, cy2 - h * 0.55); g.stroke();
      break;
    }
    case 'drawers': {
      // 59차 서랍장 (책장 · 진열장 자리를 대신한다): 받침 다리 · 나뭇결 몸통 · 서랍 네 단(둘씩) · 손잡이 · 위판 위에 작은 등 · 액자 · 화분
      // v: 0 원목(참나무) · 1 호두나무 · 2 흰 무광(콘도) · 3 옛집 누런 소나무
      const horiz = w >= d, Lc = horiz ? w : d;
      const wood = ['#b07a4a', '#6a4430', '#eeeae2', '#c89a5a'][f.v ?? 0] ?? '#b07a4a', dk = mixHex(wood, '#000000', 0.22), lt = mixHex(wood, '#ffffff', 0.14);
      const R = (u0: number, u1: number, s0: number, s1: number, z0: number, z1: number, col: string) => horiz ? B3(i + u0, j + s0, i + u1, j + s1, z0, z1, col) : B3(i + s0, j + u0, i + s1, j + u1, z0, z1, col);
      const sF = 0.9; // 앞면 (깊이 방향 0..1 중)
      const fq = (u0: number, u1: number, z0: number, z1: number, col: string, a = 1) => horiz ? poly([P(i + u0, j + sF * d, z0), P(i + u1, j + sF * d, z0), P(i + u1, j + sF * d, z1), P(i + u0, j + sF * d, z1)], col, a) : poly([P(i + sF * w, j + u0, z0), P(i + sF * w, j + u1, z0), P(i + sF * w, j + u1, z1), P(i + sF * w, j + u0, z1)], col, a);
      for (const u of [0.12, Lc - 0.2]) R(u, u + 0.08, 0.2, 0.82, 0, 4, dk); // 다리
      R(0.08, Lc - 0.08, 0.12 * (horiz ? d : w), sF * (horiz ? d : w), 4, h - 2, wood);
      R(0.04, Lc - 0.04, 0.08 * (horiz ? d : w), (sF + 0.04) * (horiz ? d : w), h - 2, h, f.v === 2 ? '#d8d2c8' : lt); // 위판
      const cols = Lc >= 2 ? 2 : 1, rows = 4, z0 = 6, zz = (h - 4 - z0) / rows, cw = (Lc - 0.24) / cols;
      for (let r = 0; r < rows; r++) for (let c2 = 0; c2 < cols; c2++) {
        const u0 = 0.12 + c2 * cw + 0.02, u1 = 0.12 + (c2 + 1) * cw - 0.02, za = z0 + r * zz + 0.8, zb = z0 + (r + 1) * zz - 0.8;
        fq(u0, u1, za, zb, mixHex(wood, '#ffffff', f.v === 2 ? 0.05 : 0.06));
        fq(u0, u1, zb - 0.8, zb, mixHex(wood, '#ffffff', 0.25)); // 서랍 윗날 빛
        if (f.v !== 2) for (let gl = 0; gl < 2; gl++) fq(u0 + 0.05 + gl * 0.31 * (u1 - u0), u0 + 0.2 + gl * 0.38 * (u1 - u0), za + 1.5 + gl * 1.5, za + 2 + gl * 1.5, dk, 0.35); // 나뭇결
        const um = (u0 + u1) / 2, zm = (za + zb) / 2;
        if (f.v === 2) fq(um - 0.16, um + 0.16, zm - 0.4, zm + 0.6, '#9a9690'); // 흰 서랍은 가는 막대 손잡이
        else { fq(um - 0.035, um + 0.035, zm - 1, zm + 1, f.v === 3 ? '#c9a23e' : '#d8b870'); fq(um - 0.015, um + 0.02, zm - 0.3, zm + 0.4, '#fff2c0'); }
      }
      // 위에 놓인 것들 (가게 진열 서랍장은 비워 둔다)
      if (info.kind !== 'furnshop') {
        const top = h;
        const T = (u: number, s2: number, zA: number): [number, number] => horiz ? P(i + u, j + s2 * d, zA) : P(i + s2 * w, j + u, zA);
        { // 작은 등
          const [lx, ly] = T(0.35, 0.5, top);
          g.fillStyle = '#c8b898'; g.fillRect(Math.round(lx) - 1, Math.round(ly) - 6, 2, 6);
          if (night) { g.fillStyle = 'rgba(255,214,140,0.28)'; g.beginPath(); g.ellipse(lx, ly - 9, 11, 7, 0, 0, Math.PI * 2); g.fill(); }
          g.fillStyle = night ? '#ffe2a8' : '#f2e8d2'; g.beginPath(); g.moveTo(lx - 3, ly - 12); g.lineTo(lx + 3, ly - 12); g.lineTo(lx + 5, ly - 6); g.lineTo(lx - 5, ly - 6); g.closePath(); g.fill();
        }
        if (Lc >= 2) { // 액자 (사진 속 하늘) · 책 두 권 · 작은 화분
          const [fx, fy] = T(Lc * 0.55, 0.35, top);
          g.fillStyle = '#4a3424'; g.fillRect(Math.round(fx) - 4, Math.round(fy) - 9, 8, 9); g.fillStyle = '#9fd0f2'; g.fillRect(Math.round(fx) - 3, Math.round(fy) - 8, 6, 6); g.fillStyle = '#ffffff'; g.fillRect(Math.round(fx) - 2, Math.round(fy) - 5, 3, 1); g.fillStyle = '#6a9a4a'; g.fillRect(Math.round(fx) - 3, Math.round(fy) - 3, 6, 1);
          const [bx, by] = T(Lc * 0.75, 0.55, top);
          g.fillStyle = '#8a3a3a'; g.fillRect(Math.round(bx) - 5, Math.round(by) - 2, 9, 2); g.fillStyle = '#3a5a7a'; g.fillRect(Math.round(bx) - 4, Math.round(by) - 4, 8, 2);
          const [px, py] = T(Lc - 0.25, 0.5, top);
          g.fillStyle = '#b8643a'; g.fillRect(Math.round(px) - 2, Math.round(py) - 4, 5, 4); g.fillStyle = '#4a8a4a'; g.fillRect(Math.round(px) - 3, Math.round(py) - 8, 2, 4); g.fillRect(Math.round(px), Math.round(py) - 9, 2, 5); g.fillStyle = '#6aaa5a'; g.fillRect(Math.round(px) + 2, Math.round(py) - 7, 2, 3);
        }
      }
      break;
    }
    case 'nightstand': {
      // 침대 옆 협탁과 작은 등 (밤에는 불빛)
      B3(i + 0.18, j + 0.15, i1 - 0.18, j + 0.75, 0, 12, '#6a4c34'); faceL(i + 0.22, i1 - 0.22, 5, 8, '#5a3e2a');
      const [lx, ly] = P(i + 0.5, j + 0.42, 12);
      g.fillStyle = '#c8b898'; g.fillRect(Math.round(lx) - 1, Math.round(ly) - 5, 2, 5);
      if (night) { g.fillStyle = 'rgba(255,214,140,0.3)'; g.beginPath(); g.ellipse(lx, ly - 7, 10, 7, 0, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = night ? '#ffe2a8' : '#efe4cc'; g.beginPath(); g.moveTo(lx - 3, ly - 10); g.lineTo(lx + 3, ly - 10); g.lineTo(lx + 5, ly - 5); g.lineTo(lx - 5, ly - 5); g.closePath(); g.fill();
      break;
    }
    case 'shoes': {
      // 문 앞에 벗어 둔 신발 두 켤레
      const sc = (f.v ?? 0) ? ['#2a2a2a', '#c8c8c0'] : ['#6a3a22', '#3a4a6a'];
      for (let n = 0; n < 2; n++) for (const dy of [0, 0.14]) poly([P(i + 0.2 + n * 0.35, j + 0.3 + dy, 0.8), P(i + 0.45 + n * 0.35, j + 0.3 + dy, 0.8), P(i + 0.45 + n * 0.35, j + 0.4 + dy, 0.8), P(i + 0.2 + n * 0.35, j + 0.4 + dy, 0.8)], sc[n]);
      break;
    }
    case 'umbrella': {
      // 우산꽂이: 쇠 통에 꽂힌 장우산 셋
      B3(i + 0.32, j + 0.32, i1 - 0.32, j1 - 0.32, 0, 10, '#4a4e54');
      for (const [dx, col] of [[-3, '#2a4a8a'], [0, '#c83a2a'], [3, '#2a2a2a']] as [number, string][]) { const [ux, uy] = P(i + 0.5, j + 0.5, 10); g.fillStyle = col; g.fillRect(Math.round(ux + dx) - 1, Math.round(uy) - 14, 3, 14); g.fillStyle = '#6a4a2a'; g.fillRect(Math.round(ux + dx), Math.round(uy) - 18, 1, 4); }
      break;
    }
    case 'lamp': {
      // 스탠드: 둥근 받침 · 가는 기둥 · 갓 (밤에는 불빛이 번진다)
      const [bx, by] = P(i + 0.5, j + 0.5, 0);
      g.fillStyle = '#3a2e26'; g.beginPath(); g.ellipse(bx, by, 5, 2, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#5a4a3a'; g.fillRect(Math.round(bx), Math.round(by) - h + 6, 1, h - 6);
      if (night) { g.fillStyle = 'rgba(255,214,140,0.28)'; g.beginPath(); g.ellipse(bx, by - h + 8, 16, 12, 0, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = night ? '#ffe0a0' : '#e8d8b8'; g.beginPath(); g.moveTo(bx - 4, by - h); g.lineTo(bx + 5, by - h); g.lineTo(bx + 8, by - h + 9); g.lineTo(bx - 7, by - h + 9); g.closePath(); g.fill();
      break;
    }
    case 'towels': {
      // 낮은 장 위에 말아 쌓은 수건 · 허브 찜질 공
      B3(i + 0.1, j + 0.2, i1 - 0.1, j1 - 0.2, 0, h - 6, '#7a5a3a');
      for (let r = 0; r < 2; r++) for (let n = 0; n < 3; n++) { const [tx, ty] = P(i + 0.3 + n * 0.2, j + 0.5, h - 4 + r * 4); g.fillStyle = r ? '#f2ece0' : '#e0c890'; g.beginPath(); g.ellipse(tx, ty, 3, 2.5, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#c8b898'; g.fillRect(Math.round(tx) - 1, Math.round(ty) - 1, 2, 2); }
      { const [hx, hy] = P(i1 - 0.25, j + 0.5, h - 6); g.fillStyle = '#8a9a5a'; g.beginPath(); g.ellipse(hx, hy - 3, 3, 3, 0, 0, Math.PI * 2); g.fill(); }
      break;
    }
    case 'plant': {
      B3(i + 0.3, j + 0.3, i1 - 0.3, j1 - 0.3, 0, 12, info.kind === 'myhome' || info.kind === 'furnshop' ? '#e8e4dc' : '#9a5a3a');
      if (info.kind === 'myhome' || info.kind === 'furnshop') {
        // 43차 몬스테라: 줄기마다 갈라진 큰 잎 (밝은 잎맥)
        const [bx3, by3] = P(i + 0.5, j + 0.5, 12);
        for (let n = 0; n < 6; n++) {
          const a = -Math.PI / 2 + (n - 2.5) * 0.45, L2 = 10 + (n % 3) * 4, ex = bx3 + Math.cos(a) * L2, ey = by3 + Math.sin(a) * L2 * 0.9 - 6;
          g.strokeStyle = '#3a6a2a'; g.lineWidth = 1; g.beginPath(); g.moveTo(bx3, by3); g.lineTo(ex, ey); g.stroke();
          g.fillStyle = n % 2 ? '#2e7a36' : '#3a8a3e'; g.beginPath(); g.ellipse(ex, ey, 6, 4, a, 0, Math.PI * 2); g.fill();
          g.fillStyle = '#1e5a26'; g.fillRect(Math.round(ex) - 1, Math.round(ey), 3, 1);
        }
        break;
      }
      for (let n = 0; n < 14; n++) { const [lx, ly] = P(i + 0.2 + ((n * 37) % 60) / 100, j + 0.2 + ((n * 53) % 60) / 100, 12 + ((n * 7) % (h - 8))); g.fillStyle = n % 2 ? '#3a7a32' : '#5a9a42'; g.fillRect(Math.round(lx) - 2, Math.round(ly) - 2, 5, 4); }
      break;
    }
    default: { const fc = { g, P, poly, box, B3, i, j, i1, j1, w, d, h, v: f.v ?? 0, night, info }; if (f.kind === 'strail' || f.kind === 'strailb') { drawRail(fc, f.kind === 'strailb'); break; } if (isHole(f)) { drawHole(f.kind, fc); break; } if (!drawFurn308(f.kind, fc) && !drawFurn318(f.kind, fc) && !drawFurn120(f.kind, fc) && !drawFurn164(f.kind, fc) && !drawFurn200(f.kind, fc) && !drawFurn277(f.kind, fc) && !drawFurn287(f.kind, fc) && !drawFurn288(f.kind, fc) && !drawFurn292(f.kind, fc) && !drawFurn294(f.kind, fc) && !ciDrawFurn(f.kind, fc)) B3(i, j, i1, j1, 0, h, info.trim); } // 120차 · 164차 · 200차 · 277차
  }
  const im = g.getImageData(0, 0, c.width, c.height);
  for (let k2 = 3; k2 < im.data.length; k2 += 4) im.data[k2] = im.data[k2] > 200 ? 255 : im.data[k2] < 30 ? 0 : im.data[k2];
  g.putImageData(im, 0, 0);
  { const hr = hiresWith(c, texts); if (hr) return { canvas: hr, x: minX, y: minY, k: 3 }; } // 175차: 글씨가 있는 가구는 3배 한 장 (도트는 그대로 키우고 글씨만 또렷하게)
  { // 343차: 물건 · 문 · 화면이 있는 앞면이 화면 앞쪽의 잘린 벽(오른쪽 아래 +i · 왼쪽 아래 +j)에 붙어 있으면, 방 안쪽을 보고 선 것으로 치고 등판만 보인다 — 벽을 향해 진열하던 것
    const B = FURN_BACK[f.kind], e = (info as { edge?: [number, number] }).edge;
    if (B && e) {
      const right = i1 >= e[0] - 1 && (B[2] === 'r' || (B[2] === 'long' && d > w) || (B[2] === 'long' && d === w && f.kind === 'shelf')), left = j1 >= e[1] - 1 && (B[2] === 'l' || (B[2] === 'long' && w > d)), s = B[1];
      const dk = mixHex(B[0], '#000000', 0.22), lt = mixHex(B[0], '#ffffff', 0.12);
      const face = (u0: number, u1: number, z0: number, z1: number, col: string) => right ? poly([P(i1 - s + 0.01, j + u0, z0), P(i1 - s + 0.01, j + u1, z0), P(i1 - s + 0.01, j + u1, z1), P(i1 - s + 0.01, j + u0, z1)], col) : poly([P(i + u0, j1 - s + 0.01, z0), P(i + u1, j1 - s + 0.01, z0), P(i + u1, j1 - s + 0.01, z1), P(i + u0, j1 - s + 0.01, z1)], col);
      if (right || left) { const L = right ? d : w, a = Math.min(s, 0.3), b = L - a, top = f.kind === 'cooler' ? h - 12 : h; face(a, b, 0, top, B[0]); face(a, b, 0, 3, dk); face(a, b, top - 2, top, lt); for (let u = a + 0.5; u < b - 0.2; u += 0.5) face(u, u + 0.03, 3, top - 2, dk); }
    }
  }
  return { canvas: c, x: minX, y: minY };
}

/** 방의 직원 모습: 업종마다 옷 색 (은행 남색 · 의원 흰색 · 사원 주황 · 술집 검정 …), 얼굴·머리는 건물마다 다르게 */
import { SKIN_COLORS, HAIR_COLORS, type Look } from './character.ts';
const STAFF: Record<string, [string, string]> = { adhall: ['#1c2638', '#262a32'], /* 83차 광고 창구: 남색 재킷 */
  bank: ['#24344e', '#1e2430'], clinic: ['#eef2f0', '#c8d4d8'], pharmacy: ['#eef2f0', '#3a4a5a'], temple: ['#e0862a', '#c9701e'],
  church: ['#2a2a2e', '#2a2a2e'], mosque: ['#e8e4da', '#e8e4da'], gurdwara: ['#e8a23a', '#2a3a6a'], mart: ['#2a6aa8', '#2a2a30'],
  food: ['#e8e2d6', '#3a2a22'], cafe: ['#4a3022', '#2a2a30'], bar: ['#1e1c22', '#1e1c22'], salon: ['#c96a8a', '#2a2a30'],
  massage: ['#6a3a5a', '#4a2a3a'], laundry: ['#3a6a9a', '#34455f'], lobby: ['#5a4630', '#2a2a30'], shop: ['#5a5a5a', '#34455f'],
  gym: ['#1e1e22', '#1e1e22'], boxing: ['#2a3a6a', '#1e1e22'], // 259차 복싱 코치: 남색 트레이닝복
};
/** 대부업자 베스크: 붉은 피부·대머리·아주 뚱뚱·금 장신구·장부 */
/** 지옥 로비의 환생관 파샤르 (컨셉 아트: 잿빛 머리, 검은 망토 코트에 은 장식, 낡은 장부와 깃펜) */
export const PASHAR_LOOK: Look = { sex: 'm', build: 0, skin: 0, hair: 1, hairColor: 0, top: 0, bottom: 0, outfit: 'pashar', cols: { 1: '#e8d6c8', 2: '#9a9aa2', 3: '#1c1c22', 4: '#22222a', 5: '#141418', 10: '#e8e0cc', 13: '#4a2e1e', 14: '#c8ccd4' } }; // 42차: 전용 3D 몸 (장부에 적는 고유 동작)
/** 천국의 환생관 루엔 (컨셉 아트: 길고 흰 머리, 흰 법의에 옅은 푸른 띠, 흰 날개, 등불) */
export const LUEN_LOOK: Look = { sex: 'f', build: 0, skin: 0, hair: 3, hairColor: 0, top: 0, bottom: 0, outfit: 'luen', cols: { 1: '#f2dccc', 2: '#eceaf4', 3: '#f8f6f2', 4: '#f2f0ea', 5: '#d8ccb0', 9: '#b8cce8', 12: '#fff2b0', 14: '#d8c890' } }; // 42차: 전용 3D 몸 (등불을 드는 고유 동작)
/** 24차: 환생관 할아버지 — 안경 쓴 아주 늙은 사람 (천국은 흰 옷, 지옥은 잿빛 외투). 그림은 관리자 'grandpa' 칸 */
export function grandpaLook(hell: boolean): Look {
  const skin = '#e6c9ae';
  // 42차: 전용 3D 몸 (조금 구부정한 등 · 빈 정수리 · 짧은 흰 수염 · 안경 고쳐 쓰는 고유 동작)
  return { sex: 'm', build: 0, skin: 0, hair: 1, hairColor: 0, top: 0, bottom: 0, outfit: 'grandpa', cols: hell
    ? { 1: skin, 10: skin, 2: '#e8e4dc', 3: '#3a3634', 4: '#2a2624', 5: '#141210', 14: '#8a8680' }
    : { 1: skin, 10: skin, 2: '#f2efe8', 3: '#f2ede2', 4: '#e8e2d4', 5: '#c8c0b0', 14: '#d8c890' } };
}
/** 123차 지옥 로비 반납 창구의 여직원: 로비 상담관들과 같은 제복(흰 셔츠 · 회색 조끼) · 틀어 올린 머리 */
export const PAWN_LOOK: Look = { sex: 'f', build: 0, skin: 0, hair: 3, hairColor: 0, top: 0, bottom: 0, outfit: 'casual', cols: { 1: '#e6c6a6', 10: '#e6c6a6', 2: '#2a1a16', 3: '#ecebe6', 9: '#ecebe6', 4: '#3a3e44', 5: '#1a1616' } };
/** 40차: 유내 미용실의 지금 원장 (마흔 줄의 여자, 짧은 단발 · 검은 미용 가운 · 앞치마) */
export const YSALON_LOOK: Look = { sex: 'f', build: 1, skin: 0, hair: 2, hairColor: 0, top: 0, bottom: 0, outfit: 'apron', cols: { 2: '#3a2620', 3: '#f1ebe2', 9: '#f1ebe2', 4: '#4b443f', 5: '#2a2422', 7: '#d9c19a' } }; // 308차: 베이지 앞치마
export function clerkLook(kind: string, seed: number): Look {
  if (kind === 'terrace') return LUEN_LOOK;
  if (kind === 'cloudisle') return YELLOW_WING_LOOK;
  if (kind === 'airport') return { sex: seed % 2 ? 'f' : 'm', build: 1, skin: 0, hair: seed % 2 ? 3 : 1, hairColor: 0, top: 0, bottom: 0, cols: { 3: '#2a4a7a', 4: '#1e2a3a', 9: '#2a4a7a' } } as Look; // 47차 항공사 직원 (남색 제복)
  if (kind === 'hpalace') return { sex: seed % 2 ? 'f' : 'm', build: 1, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'angelk', cols: { 2: '#f2e6c8', 3: '#fbf8f0', 4: '#efe8d8', 5: '#b89a6a', 14: '#e0b450', 12: '#7ad8ff' } } as Look; // 46차 본청 접수 천사
  if (kind === 'hchurch' || kind === 'htemple' || kind === 'hmosque') return { sex: kind === 'htemple' ? 'm' : seed % 2 ? 'f' : 'm', build: 1, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'angelk', cols: { 2: kind === 'hmosque' ? '#f2e6c8' : '#e8c870', 3: '#fbf8f0', 4: '#efe8d8', 5: '#b89a6a', 14: '#e0b450', 12: kind === 'htemple' ? '#f2a040' : '#7ad8ff' } } as Look; // 46차: 예배를 이끄는 천사 // 46차 구름 위 오두막: 데려다준 황색날개가 곁에
  if (kind === 'shore') return BULDA_LOOK;
  // 158차 옥상 전망대: 서울 안내원(하늘색 셔츠 · 남색 조끼) · 방콕 바텐더(검은 셔츠 · 조끼) · 홍콩 할머니(꽃무늬 블라우스 · 짧은 회색 머리)
  if (kind === 'citytop-seoul') return { sex: seed % 2 ? 'f' : 'm', build: 1, skin: 0, hair: seed % 2 ? 3 : 1, hairColor: 0, top: 0, bottom: 0, cols: { 1: SKIN_COLORS[0], 10: SKIN_COLORS[0], 2: HAIR_COLORS[0], 3: '#9cc4e4', 9: '#9cc4e4', 4: '#2a3040', 5: '#141212' } } as Look;
  if (kind === 'citytop-bkk') return { sex: seed % 2 ? 'm' : 'f', build: 1, skin: 1, hair: seed % 2 ? 1 : 3, hairColor: 0, top: 0, bottom: 0, cols: { 1: SKIN_COLORS[1], 10: SKIN_COLORS[1], 2: HAIR_COLORS[0], 3: '#18161a', 9: '#18161a', 4: '#18161a', 5: '#0e0c0c' } } as Look;
  if (kind === 'citytop-hk') return { sex: 'f', build: 0, skin: 0, hair: 2, hairColor: 0, top: 0, bottom: 0, cols: { 1: SKIN_COLORS[0], 10: SKIN_COLORS[0], 2: '#b4b0aa', 3: '#c86a7a', 9: '#c86a7a', 4: '#3a3a44', 5: '#2a2422' } } as Look;
  if (kind === 'loan') return BESK_LOOK;
  if (kind === 'pit') return { sex: 'f', build: 2, skin: 1, hair: 2, hairColor: 0, top: 0, bottom: 0, outfit: 'kwonsa', cols: { 1: '#d8b08c', 10: '#d8b08c', 2: '#16100e', 3: '#a8183e', 4: '#1a1216', 5: '#c9a23e', 9: '#f2e6c8', 12: '#e2c45a', 14: '#d9b44a' } } as Look; // 288차 링의 주인 쩨홍: 자홍 비단 웃옷 · 검은 치마 · 금붙이
  if (kind === 'minst') return { sex: 'm', build: 0, skin: seed % 2, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'mafia', cols: { 3: '#e8e2d2', 4: '#3a2a22', 5: '#1a1210', 10: '#d8c8a8', 12: '#c9a23e', 14: '#d9b44a', 15: '#2a1a12' } } as Look; // 287차 지하 도박장 지배인: 바랜 크림색 양복 · 금빛 넥타이
  if (kind === 'rebirth') return PASHAR_LOOK;
  if (kind === 'sales') return { sex: 'f', build: 1, skin: seed % 3 === 2 ? 1 : 0, hair: seed % 2 ? 3 : 2, hairColor: 0, top: 0, bottom: 0, outfit: 'casual', cols: { 1: '#e8c8aa', 10: '#e8c8aa', 2: '#2a1e1a', 3: '#1e2a44', 9: '#1e2a44', 4: '#1e2a44', 5: '#141212' } }; // 125차 분양 상담 실장 (남색 정장)
  if (kind === 'law') return { sex: seed % 2 ? 'f' : 'm', build: 1, skin: seed % 3 === 2 ? 1 : 0, hair: seed % 2 ? 3 : 0, hairColor: 0, top: 0, bottom: 0, outfit: 'mafia', cols: { 3: '#262e42', 4: '#20283a', 5: '#141212', 10: '#f2f0ea', 12: '#5a1a22', 14: '#6a1e28', 15: '#1e1c22' } }; // 125차 변호사 (남색 정장 · 흰 셔츠 · 포도주빛 넥타이)
  if (kind === 'mafia') return { sex: 'm', build: 2, skin: seed % 2, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'mafia', cols: { 3: '#f0ece4', 4: '#1a1a1e', 5: '#0e0c0c', 10: '#2a2a2e', 12: '#7a1a1a', 14: '#d9b44a', 15: '#08080a' } }; // 100차 간판 없는 사무실의 두목 (흰 양복 · 검은 셔츠 · 금 넥타이핀)
  if (kind === 'htax') return { sex: 'm', build: 0, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'casual', cols: { 1: '#a8a49c', 10: '#a8a49c', 2: '#3a4448', 3: '#2a3438', 4: '#1c2226', 9: '#2a3438', 5: '#101418' } }; // 212차 물세과 서기: 마른 잿빛 피부 · 물빛 도는 짙은 제복
  if (kind === 'hration') return { sex: 'f', build: 1, skin: 0, hair: 3, hairColor: 0, top: 0, bottom: 0, outfit: 'casual', cols: { 1: '#b8a494', 10: '#b8a494', 2: '#3a2a20', 3: '#6a4a2e', 4: '#2a201a', 9: '#6a4a2e', 5: '#140e0a' } }; // 212차 배급관: 그을린 손 · 밀가루 묻은 갈색 앞치마
  if (kind === 'hbank') return { sex: 'm', build: 0, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'casual', cols: { 1: '#9a948c', 10: '#9a948c', 2: '#2a2622', 3: '#1e1c1c', 4: '#1a1818', 9: '#1e1c1c', 5: '#0e0c0c' } }; // 잿빛 피부의 은행원
  if (kind === 'ysalon') return YSALON_LOOK; // 40차: 유내 미용실의 지금 원장 — 단발 파마 머리, 검은 가운
  if (kind === 'dtemple') return { sex: 'm', build: 2, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'raincoat', cols: { 1: '#6a5a5a', 10: '#6a5a5a', 8: '#1a0e10', 3: '#140c0e', 4: '#140c0e', 5: '#0a0608' } }; // 69차 두건 쓴 신전지기
  if (kind === 'atone') return { sex: 'm', build: 1, skin: 0, hair: 0, hairColor: 0, top: 0, bottom: 0, outfit: 'hpriest', cols: { 1: '#dcc4ae', 2: '#ece8e0', 3: '#3a0c12', 4: '#1e1416', 5: '#140c0c', 9: '#6a1820', 14: '#d8b050', 15: '#4a0e14' } }; // 88차 대사제: 흰 수염의 늙은 남자 · 검붉은 법의 · 금테 영대 · 높은 관
  const [top, bottom] = STAFF[kind] ?? STAFF.shop;
  const sex = seed % 2 ? 'f' : 'm';
  // 164차: 홍콩 사원지기는 잿빛 장삼 · 서울 법당 스님은 옅은 잿빛 승복 (방콕은 주황 가사 그대로)
  if (kind === 'templecn' || kind === 'templekr') { const kr = kind === 'templekr', sk = SKIN_COLORS[seed % 2]; return { sex: 'm', build: 1, skin: seed % 2, hair: 5, hairColor: 0, top: 0, bottom: 0, outfit: 'casual', cols: { 1: sk, 10: sk, 2: sk, 3: kr ? '#8e8c86' : '#5c5852', 9: kr ? '#8e8c86' : '#5c5852', 4: kr ? '#7e7c76' : '#4e4a46', 5: kr ? '#d8d2c4' : '#1e1a18' } }; } // 서울 스님은 흰 고무신
  const monk = kind === 'temple';
  return {
    sex: monk ? 'm' : sex, build: 1, skin: seed % 3, hair: monk ? 5 : (seed >> 1) % 6, hairColor: (seed >> 2) % 3, top: 0, bottom: 0, outfit: 'casual',
    cols: { 1: SKIN_COLORS[seed % 3], 2: monk ? SKIN_COLORS[seed % 3] : HAIR_COLORS[(seed >> 2) % 3], 3: top, 4: bottom, 5: '#2a2422', 9: top, 10: SKIN_COLORS[seed % 3] }, // 164차: 스님은 민머리 (머리칼을 살빛으로)
  };
}

// ───────── 52차 후속: 천국의 지붕 빌딩 국 이름 명판 ─────────
// 금빛 사슬 둘에 매달린 금테 판 · 상아빛 판(징벌국은 검붉은 판) · 위 가운데 작은 후광 장식 · 왼쪽 금빛 원 안의 국 표지 · 새긴 듯한 글씨.
// 방 그림에 1배로 찍지 않고 S배로 따로 그려 줄여 세운다 — 휴대폰(화면 2~3배)에서도 글씨가 또렷하다.
const HSIGN_NAMES: Record<string, string[]> = {
  ko: ['사무국 출장소', '징벌국 출장소', '신앙국 출장소', '통행국 출장소', '청원국 출장소', '화장실', '구내식당', '주민센터', '천사 휴게실', '환생국 출장소', '하계국 출장소'], // 159차: 1층은 처음 온 영혼만 보는 작은 출장소 (본청은 위층)
  th: ['สำนักเลขาธิการ (สาขา)', 'สำนักลงทัณฑ์ (สาขา)', 'สำนักศรัทธา (สาขา)', 'สำนักผ่านแดน (สาขา)', 'สำนักคำร้อง (สาขา)', 'ห้องน้ำ', 'โรงอาหาร', 'ศูนย์บริการชาวบ้าน', 'ห้องพักเทวดา', 'สำนักเกิดใหม่ (สาขา)', 'สำนักโลกเบื้องล่าง (สาขา)'],
  en: ['Secretariat Branch', 'Punishment Branch', 'Faith Branch', 'Passage Branch', 'Petitions Branch', 'Restrooms', 'Cafeteria', "Residents' Center", 'Angel Lounge', 'Rebirth Branch', 'Lower Realms Branch'],
};
function rrect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
/** 국 표지 (지름 14 원 안, 가운데가 0,0) */
function plaqueGlyph(g: CanvasRenderingContext2D, v: number, col: string) {
  g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 1.1; g.lineCap = 'round'; g.lineJoin = 'round';
  const line = (pts: [number, number][]) => { g.beginPath(); pts.forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
  switch (v) {
    case 0: g.strokeRect(-2.6, -3.4, 5.2, 6.8); for (const y of [-1.6, 0, 1.6]) line([[-1.4, y], [1.4, y]]); break; // 사무국: 서류
    case 1: { // 징벌국: 한쪽으로 기운 저울 (169차 — 아래를 향한 칼이 십자가처럼 보이던 것)
      line([[0, -3.6], [0, 3]]); line([[-1.8, 3.4], [1.8, 3.4]]); g.beginPath(); g.arc(0, -3.9, 0.55, 0, Math.PI * 2); g.fill();
      line([[-3.4, -1.9], [3.4, -2.9]]); // 기운 들보 (오른쪽이 높다 — 왼쪽 접시가 무겁다)
      line([[-3.4, -1.9], [-4.1, 0.9]]); line([[-3.4, -1.9], [-2.7, 0.9]]); line([[3.4, -2.9], [2.7, -0.1]]); line([[3.4, -2.9], [4.1, -0.1]]);
      g.beginPath(); g.moveTo(-4.4, 0.9); g.quadraticCurveTo(-3.4, 2.4, -2.4, 0.9); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(2.4, -0.1); g.quadraticCurveTo(3.4, 1.4, 4.4, -0.1); g.closePath(); g.fill();
      break;
    }
    case 2: g.fillRect(-1.3, -0.4, 2.6, 4.2); g.beginPath(); g.moveTo(0, -4.6); g.quadraticCurveTo(2, -1.8, 0, -1.1); g.quadraticCurveTo(-2, -1.8, 0, -4.6); g.fill(); break; // 신앙국: 촛불
    case 3: g.beginPath(); g.arc(-1.7, -1.7, 1.8, 0, Math.PI * 2); g.stroke(); line([[-0.4, -0.4], [3.1, 3.1]]); line([[1.7, 1.7], [2.8, 0.6]]); line([[2.5, 2.5], [3.5, 1.5]]); break; // 통행국: 열쇠
    case 4: g.strokeRect(-2.1, -3, 4.2, 6); g.beginPath(); g.ellipse(0, -3.1, 3.1, 0.9, 0, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.ellipse(0, 3.1, 3.1, 0.9, 0, 0, Math.PI * 2); g.stroke(); line([[-1, -0.8], [1, -0.8]]); line([[-1, 0.8], [1, 0.8]]); break; // 청원국: 두루마리
    case 5: g.beginPath(); g.moveTo(0, -4.2); g.bezierCurveTo(3.1, -0.4, 3.1, 3.6, 0, 3.6); g.bezierCurveTo(-3.1, 3.6, -3.1, -0.4, 0, -4.2); g.fill(); break; // 화장실: 물방울
    case 6: g.beginPath(); g.moveTo(-3.8, 0.2); g.lineTo(3.8, 0.2); g.quadraticCurveTo(3.3, 3.8, 0, 3.8); g.quadraticCurveTo(-3.3, 3.8, -3.8, 0.2); g.fill(); g.beginPath(); g.moveTo(-1, -0.8); g.quadraticCurveTo(-2.1, -2.4, -1, -4.1); g.moveTo(1.2, -0.8); g.quadraticCurveTo(0.1, -2.4, 1.2, -4.1); g.stroke(); break; // 구내식당: 그릇과 김
    case 7: g.strokeRect(-2.8, -3.6, 5.6, 7.2); g.font = '800 5.5px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('1', 0, 0.4); break; // 주민센터: 번호표
    case 9: g.beginPath(); g.moveTo(0, -4.4); g.quadraticCurveTo(2.6, -1.6, 2.2, 2.4); g.lineTo(-2.2, 2.4); g.quadraticCurveTo(-2.6, -1.6, 0, -4.4); g.fill(); g.beginPath(); g.moveTo(-1.2, 2.4); g.lineTo(0, 4.4); g.lineTo(1.2, 2.4); g.fill(); break; // 환생국: 우주선
    case 10: g.beginPath(); g.arc(0, 0, 3.6, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.moveTo(-3.6, 0); g.lineTo(3.6, 0); g.moveTo(0, -3.6); g.quadraticCurveTo(-2.2, 0, 0, 3.6); g.moveTo(0, -3.6); g.quadraticCurveTo(2.2, 0, 0, 3.6); g.stroke(); break; // 하계국: 둥근 세상
    default: g.beginPath(); g.moveTo(-3.6, 2.8); g.quadraticCurveTo(-3.8, -3.8, 3.6, -3.6); g.quadraticCurveTo(1.2, -1.6, 2.6, -0.6); g.quadraticCurveTo(0, 0.2, 1.6, 1.3); g.quadraticCurveTo(-1, 2.3, -3.6, 2.8); g.fill(); // 천사 휴게실: 날개
  }
}
export function plaqueArt(v: number, S = Math.max(3, TEXT_K), chains = true): { canvas: HTMLCanvasElement; ax: number; ay: number; S: number } {
  const lg = lang(), txt = (HSIGN_NAMES[lg] ?? HSIGN_NAMES.en)[v] ?? '';
  const font = lg === 'th' ? '700 12px "Noto Sans Thai", "Leelawadee UI", "Sarabun", system-ui, sans-serif' : '700 12.5px "Noto Serif KR", "Noto Serif CJK KR", "Nanum Myeongjo", "AppleMyungjo", "Batang", Georgia, serif';
  const m = document.createElement('canvas').getContext('2d')!; m.font = font;
  const tw = Math.ceil(m.measureText(txt).width);
  const H = 22, PW = 9 + 14 + 6 + tw + 12, top = 13, x0 = 5, y0 = top;
  const W = PW + 10, CH = top + H + 5;
  const c = document.createElement('canvas'); c.width = Math.ceil(W * S); c.height = Math.ceil(CH * S);
  const g = c.getContext('2d')!; g.scale(S, S);
  const dark = v === 1;
  // 사슬 둘
  if (chains) for (const cx of [x0 + 11, x0 + PW - 11]) for (let k = 0; k < 5; k++) { g.strokeStyle = k % 2 ? '#9a7a28' : '#ecc96a'; g.lineWidth = 0.9; g.beginPath(); g.ellipse(cx, 1.6 + k * 2.4, k % 2 ? 0.5 : 1.3, 1.4, 0, 0, Math.PI * 2); g.stroke(); }
  // 그림자 · 금테
  g.fillStyle = 'rgba(48,34,8,0.28)'; rrect(g, x0 + 1.6, y0 + 2.2, PW, H, 4); g.fill();
  const gold = g.createLinearGradient(0, y0, 0, y0 + H); gold.addColorStop(0, '#fff0b4'); gold.addColorStop(0.4, '#dcb24c'); gold.addColorStop(1, '#8a661c');
  g.fillStyle = gold; rrect(g, x0, y0, PW, H, 4); g.fill();
  // 위 가운데 후광 장식
  { const cx = x0 + PW / 2; g.fillStyle = gold; g.beginPath(); g.arc(cx, y0 + 0.6, 4.4, Math.PI, 0); g.fill(); g.strokeStyle = '#fff4c8'; g.lineWidth = 0.7; for (let k = 0; k < 5; k++) { const a = Math.PI + (k + 0.5) * (Math.PI / 5); g.beginPath(); g.moveTo(cx + Math.cos(a) * 2, y0 + 0.6 + Math.sin(a) * 2); g.lineTo(cx + Math.cos(a) * 3.8, y0 + 0.6 + Math.sin(a) * 3.8); g.stroke(); } }
  // 안쪽 판 · 가는 안쪽 금줄
  const pan = g.createLinearGradient(0, y0, 0, y0 + H);
  if (dark) { pan.addColorStop(0, '#8e2c32'); pan.addColorStop(1, '#4a1116'); } else { pan.addColorStop(0, '#fffdf7'); pan.addColorStop(1, '#ede0c2'); }
  g.fillStyle = pan; rrect(g, x0 + 2.2, y0 + 2.2, PW - 4.4, H - 4.4, 2.4); g.fill();
  g.strokeStyle = dark ? 'rgba(246,214,128,0.6)' : 'rgba(196,154,54,0.6)'; g.lineWidth = 0.6; rrect(g, x0 + 3.5, y0 + 3.5, PW - 7, H - 7, 1.6); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(x0 + 4, y0 + 2.6, PW - 8, 0.8);
  // 국 표지
  const ix = x0 + 9 + 7, iy = y0 + H / 2;
  const disc = g.createRadialGradient(ix - 2, iy - 2.5, 0.5, ix, iy, 7); disc.addColorStop(0, '#fff2bc'); disc.addColorStop(0.6, '#d9ae46'); disc.addColorStop(1, '#a07a24');
  g.fillStyle = disc; g.beginPath(); g.arc(ix, iy, 6.8, 0, Math.PI * 2); g.fill();
  g.save(); g.translate(ix, iy); plaqueGlyph(g, v, dark ? '#4a1116' : '#fffdf6'); g.restore();
  // 새긴 글씨
  g.font = font; g.textAlign = 'left'; g.textBaseline = 'middle';
  const tx = ix + 7 + 6, ty = iy + 0.6;
  g.fillStyle = dark ? 'rgba(0,0,0,0.5)' : 'rgba(255,255,255,0.95)'; g.fillText(txt, tx, ty + 0.8);
  g.fillStyle = dark ? '#f8dc86' : '#3a2a0e'; g.fillText(txt, tx, ty);
  return { canvas: c, ax: (x0 + PW / 2) / W, ay: (y0 + H / 2) / CH, S };
}
/** 53차: 국 이름 (기기 언어) */
export function deptName(v: number) { const lg = lang(); return (HSIGN_NAMES[lg] ?? HSIGN_NAMES.en)[v] ?? ''; }
/** 53차: 복도 벽의 작은 명판 — 금테 안에 국 표지만 (이름은 마우스를 대면 뜬다). S배로 그려 벽면에 비스듬히 붙인다 */
export function doorPlaqueArt(v: number, S = 3): { canvas: HTMLCanvasElement; S: number; w: number; h: number } {
  const W = 22, H = 18;
  const c = document.createElement('canvas'); c.width = W * S; c.height = H * S;
  const g = c.getContext('2d')!; g.scale(S, S);
  const dark = v === 1;
  g.fillStyle = 'rgba(48,34,8,0.25)'; rrect(g, 1.4, 1.8, W - 2, H - 2, 3); g.fill();
  const gold = g.createLinearGradient(0, 0, 0, H); gold.addColorStop(0, '#fff0b4'); gold.addColorStop(0.45, '#dcb24c'); gold.addColorStop(1, '#8a661c');
  g.fillStyle = gold; rrect(g, 0.5, 0.5, W - 2, H - 2, 3); g.fill();
  const pan = g.createLinearGradient(0, 0, 0, H); if (dark) { pan.addColorStop(0, '#8e2c32'); pan.addColorStop(1, '#4a1116'); } else { pan.addColorStop(0, '#fffdf7'); pan.addColorStop(1, '#ede0c2'); }
  g.fillStyle = pan; rrect(g, 2.4, 2.4, W - 5.8, H - 5.8, 2); g.fill();
  g.save(); g.translate((W - 1) / 2, (H - 1) / 2); g.scale(1.15, 1.15); plaqueGlyph(g, v, dark ? '#f8dc86' : '#8a661c'); g.restore();
  return { canvas: c, S, w: W, h: H };
}
