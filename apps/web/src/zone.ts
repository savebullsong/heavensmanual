// 존(동네) 데이터 — OSM 변환기(v2)와 시험 구역 생성기가 같은 형식을 쓴다
export const TYPES = ['void', 'lot', 'park', 'water', 'walk', 'soi', 'road', 'median', 'cross', 'block', 'hill'] as const; // 35차 hill = 달동네 산비탈 (못 걷는다 · 축대)
export type TileType = (typeof TYPES)[number];
const TI = Object.fromEntries(TYPES.map((t, k) => [t, k])) as Record<TileType, number>;

// generic = 이름·간판 없는 건물 (정부시설은 모두 이것으로 바뀐다)
export type Category =
  | 'convenience' | 'pharmacy' | 'clinic' | 'restaurant' | 'bar' | 'cafe' | 'bank' | 'worship' | 'school'
  | 'hotel' | 'laundry' | 'shop' | 'office' | 'condo' | 'ujusae' | 'loan' | 'generic'
  | 'hbank' | 'atone' | 'rebirth' | 'hymnhall' // 145차 hymnhall = 13층 찬송의 대회당 (봉인된 계단 위 · 문을 열면 인시토르의 인스턴트) · 지옥: 지옥 은행 · 속죄의 회당 · (1층 불탄 도시 골목 끝) 환생 로비 입구
  | 'upgate' | 'staffdoor' // 93차 지옥: 위층으로 가는 거대한 문(층마다 모양이 다르다) · 아래층 계단 대기소의 직원 전용 문
  | 'terrace' // 천국: 구름 계단 위 환생의 테라스 (환생관 루엔)
  | 'goatroom' // 31차 지옥 142층: 염소대왕의 방 (떨어진 자가 맨 먼저 오는 곳)
  | 'home' // 24차 서울 달동네 골목 끝의 내 집 (유내)
  | 'palace' | 'attraction' // 35차 천국 1층: 천국 본청 · 놀이공원 탈것
  | 'hdept' | 'hprison' // 53차: 지붕 빌딩의 국 방 · 지하 감옥 (방 안의 방)
  | 'estate' // 35차 사서 들어가 사는 집: 방콕 아속의 콘도 · 서울 역삼의 아파트
  | 'skyfort' // 228차 천국 1층 천궁대 (궁수 천사들의 병영 · 안에 양궁장)
  | 'shipctr' | 'post' // 52차 천국 우주센터(안으로 들어가면 환생 로비) · 우체국(현실 · 천국 — 기원 편지의 답장)
  | 'dtemple' // 69차 지옥 12층: 지옥 군주의 신전 (안으로 들어간다)
  | 'billboard' // 83차 광고판 빌딩 (1층 광고 창구 · 거리 쪽 면의 전광판)
  | 'sanct' | 'cottage' | 'hhome' | 'thome' | 'rental' | 'centraum' | 'airport' | 'hbath' | 'hwc' | 'adstand'
  | 'foodtruck'; // 198차 뉴욕 푸드트럭 (찻길 가에 세운 차 — 장사꾼은 보도 쪽 창 앞) // 46차 천국: 성소(교회 · 불당 · 모스크) · 구름 위의 오두막 · 47차 오두막 안

export interface NyInfo { park: { i0: number; j0: number; i1: number; j1: number }; south: { i: number; j: number }; north: { i: number; j: number }; statue: [number, number] | null; books: [number, number, number, number] | null; /** 194차: 시위 없는 조용한 공원 (매디슨스퀘어) */ quiet?: 1; /** 194차: 쐐기 땅의 석조 마천루 (i0 · j0 · w · d) */ wedge?: [number, number, number, number] | null; /** 195차 공원 개 놀이터: 철책 테두리 네모(끝 칸 포함) · 문 칸 · 문 바깥 보도 칸 */ dogrun?: { i0: number; j0: number; i1: number; j1: number; gate: [number, number]; out: [number, number] } | null }
export interface Building {
  /** 331차 16층 집의 쓰임 (장사꾼 · 모라 · 집주인 — 없으면 빈집) */ h16?: string;
  /** 31차: 지옥 좌판에 자리 잡은 장사꾼 (좌판 모양이 장사마다 다르다) */
  vend?: HellVendor;
  i0: number; j0: number; w: number; d: number; // 바닥 사각형 (타일)
  /** 198차 푸드트럭: 종류(0 핫도그 · 1 버거 · 2 커피) · 장사꾼이 서는 보도 칸 · 차가 놓인 방향(i 또는 j로 길다) · 보도 쪽(손님 창이 난 면) */
  ft?: { kind: 0 | 1 | 2; serve: [number, number]; along: 'i' | 'j'; side: [number, number] };
  /** 198차 숙소 등급을 정해 둔 건물 (0 고급 호텔 · 1 중급 호텔 · 2 저렴한 숙소) — 지도에 그 등급이 없던 도시에 새로 연 곳 */
  lodge?: 0 | 1 | 2;
  /** 259차 단련장 갈래 — 복싱클럽 (헬스장 · 무술 도장은 대표 가게의 업종으로 안다) */
  train?: 'boxing';
  /** 200차 임대 매물(빈 1층 상가) — 계약 장부의 열쇠 '구역:i0,j0' */
  rent?: string;
  /** 200차 분양 사무소 CENTRAUM (그 도시) */
  centraum?: string;
  /** 195차: 사각형이 아닌 바닥 (타일 좌표 다각형, 볼록) — 있으면 막는 칸 · 그림 · 앞뒤 순서가 이 모양을 따른다 (매디슨스퀘어 쐐기 빌딩) */
  foot?: [number, number][];
  h: number; // 높이 px
  cat: Category;
  sign?: 'left' | 'right'; // 간판 면: left = +j 면, right = +i 면
  color: string;
  hut?: boolean; // (예전) 지옥 마을의 오두막
  hk?: HellBuildKind; // 지옥의 집·덩어리 종류
  estate?: 'bkk' | 'seoul' | 'hk' | 'nyc' | 'nycroom' | 'paris' | 'parisroom' | 'dubai' | 'baba' | 'dubairoom'; // 230차 두바이 // 188차 파리 오스만 아파트 · 지붕 밑 방 // 187차 뉴욕 콘도 · 스튜디오(룸) // 35차: 사는 집 매물의 도시 · 116차 홍콩
  yunae?: boolean; // 40차: 서울 달동네의 '유내 미용실' (지금은 다른 사람이 한다)
  /** 187차 뉴욕 건물 (붉은 벽돌 · 브라운스톤 · 비상계단 · 옥상 나무 물탱크 · 영어 차양 간판) · 헌책방 */
  ny?: 1; nybooks?: 1; /** 210차 가게 이름이 없던 뉴욕 가게에 지어 단 간판 */ nySign?: string;
  /** 311차 바바오요 건물 (파스텔 · 회랑 기둥 · 함석지붕) */ ec?: 1; /** 우주새가 독립 건물이 아니라 보통 빌딩 1층에 든 도시 (바바오요) */ inb?: 1;
  kr?: 1; // 57차: 서울 건물 (줄무늬 차양·쇠창살 없이 유리·석재 · 빌딩은 더 높게)
  /** 113차: 홍콩 건물 (번체 간판 · 높은 집 · 파란 물탱크 없음) */
  zh?: 1;
  /** 230차 두바이 건물: 1 유리 탑 · 모래빛 돌 · 2 팜 잎의 흰 빌라 */
  dx?: number;
  /** 114차: 지도 밖에 비친 건물 (서울 표시는 따르되 높이는 예전대로 — 서울 표시가 붙으며 두 배로 솟아 달동네를 덮던 것) */
  ghost?: 1;
  /** 114차: 달동네(산비탈) 곁 서울 건물 — 위층 상한 (유리 빌딩 대신 낮은 벽돌 빌라: 산비탈에서 4칸 안 둘 · 9칸 안 넷 · 14칸 안 여섯) */
  old?: number;
  /** 100차: 도시마다 하나 — 간판 없는 범죄조직 사무실 (들어갈 수 있다 · 안에선 마피아가 덤비지 않는다 · 현실 물건 밀수 포장). 문은 +j 면 */
  mafia?: boolean;
  forest?: 1; // 구역 끝 빌딩 숲
  /** 60차 3단계: 12층 악마 신전 사도 석상 번호 (0~11) */
  n?: number;
  /** 90차: 이 건물에 거는 광고 화면 (천국 · 지옥 등 손으로 정한 자리) — face L(+j) · R(+i), a 면을 따라 시작 칸, len 폭, z0 아래 높이(px) */
  mon?: { face: 'L' | 'R'; a: number; len: number; z0?: number; beam?: number };
  /** 158차: 도시마다 하나 — 옥상 전망대 (위에서 도심을 내려다본다 · 난간 앞 망원경은 추락 위험) */
  citytop?: 'seoul' | 'bkk' | 'hk' | 'nyc' | 'paris' | 'dubai' | 'baba';
  /** 160차 파리: 오스만 양식 건물 (크림색 석회석 · 쇠 발코니 · 아연 망사르드 지붕 · 프랑스어 간판) */
  fr?: 1;
  /** 164차 파리: 길모퉁이 앞 모서리를 둥글게 깎은 건물 (돔 얹은 둥근 모서리) */
  rnd?: 1;
  /** 164차 파리: 유리 외벽의 현대 건물 */
  glass?: 1;
  /** 174차 파리: 실제로 드나드는 문이 있는 면(L = j0+d 쪽 · R = i0+w 쪽)과 그 면의 몇째 칸 — 그림의 문 · 문 아이콘을 여기에 (예전엔 그림의 문이 무작위 칸이라 문 아이콘과 어긋났다) */
  frDoor?: ['L' | 'R', number] | null;
  /** 203차: 문 아이콘이 서는 칸(buildingFront)을 마주한 앞 면의 칸 — 1층 그림의 그 칸에 현관(로비)을 그린다 (null: 앞 두 면에 문이 없다) */
  door?: ['L' | 'R', number] | null;
  /** 204차: 뒤쪽(화면에 안 보이는) 면으로만 드나들던 건물을 보이는 곳으로 옮긴 문 앞 칸 (passDoors) — buildingFront 가 먼저 본다 */
  frontAt?: [number, number];
  /** 204차: 그 문이 앞을 막은 이웃 건물의 보이는 면에 났다 — 문 아이콘을 세울 자리 (면 위 한 점) */
  viaSpot?: [number, number];
  /** 204차: 이 건물 1층에 뒤 건물로 들어가는 통로 문을 더 그린다 (면 · 칸) */
  doorsX?: ['L' | 'R', number][];
  /** 204차: 내 보이는 면에 낸 문 (앞이 소품으로 막혀 몇 칸 너머가 문 앞인 건물) — doorBay 가 먼저 본다 */
  doorOwn?: ['L' | 'R', number];
  /** 205차 지도 고치기: 이웃 구역 건물이 구역 끝에 걸쳐 보인다 — 이 구역에선 문이 없다 (문은 이웃 구역에서 · 간판은 그대로) */
  noDoor?: 1;
  /** 205차 지도 고치기: 갇힌 건물에서 이 건물로 옮겨 온 가게의 예전 자리 (그 가게에서 일하던 사람의 일터를 옮겨 준다) */
  movedFrom?: [number, number];
}
/** 지옥: 초가집 · 감옥 · 뼈집 · 대형 짐승 시체 · 뼈 무더기 · 내장 더미 */
export type HellBuildKind = 'minepart' /* 342차 용암층 채굴장 */ | 'h16house' | 'h16wall' | 'h16crack' /* 334차 돌벽 문 */ | 'h16pole' | 'h16tap' | 'h16room' /* 331차 16층 지워진 문패길 */ | 'bunkerout' /* 328차 숨은 벙커 출구 */ | 'upwell' | 'thatch' | 'prison' | 'bonehouse' | 'carcass' | 'bonepile' | 'guts' | 'butcher' | 'stall' | 'burnt' | 'idol' | 'smithy' | 'maskhouse' | 'puppetshop' | 'mineshaft' | 'puppetidol' | 'mirrorhall' | 'cellblock' | 'chaingiant' | 'hunthut' | 'clockhouse' | 'kennel' | 'oldpost' | 'junkyard' | 'library' | 'flaghall' | 'demontemple' | 'judgeseat' | 'dragonbones' | 'edgeseat' | 'rothall' | 'bookstack' | 'palaceruin' | 'abyssshard' | 'sealstair' | 'navewall' | 'navepillar' | 'pew' | 'hymnorgan' | 'navedoor' | 'bakehouse' | 'ration' | 'ovenrow' | 'naveladder' | 'well14' | 'capsule' | 'bigwell' | 'drywell' | 'cistern' | 'watertax'; // 206차 15층: 네 우물 터의 큰 우물 · 들판의 마른 우물 · 깨진 물탱크 · 재정국 물세 출장소 // 145차 찬송의 대회당 안쪽 (무너진 벽 · 기둥 · 신도석 · 확성기 오르간 · 나가는 문) · // 34차 smithy = 4층 칼드렉의 대장간 · 43차 5층: 안과 밖이 다른 집 · 인형술사 마리의 공방
/** fence o: 0 = i 방향, 1 = j 방향, 2 = 모서리 기둥 */
export interface Prop { i: number; j: number; kind: 'tree' | 'lamp' | 'pillar' | 'cart' | 'fence' | 'pole' | 'spirit' | 'moto' | 'plant' | 'bin' | 'stools' | 'pushcart' | HellDecorKind | 'sunbed' | 'parasol' | 'giraffe' | 'elephant' | 'lion' | 'zebra' | 'flamingo' | 'panda' | 'fountain' | 'balloons' | 'icecream' | 'zoobar' | 'zoogate' | 'hcafe' | 'hcart' | 'swimmer' | 'ktree' | 'klamp' | 'kbusstop' | 'kmetro' | 'kplanter' | 'kbench' | 'kbollard' | 'dwall' | 'xbarrier' | 'xhedge' | 'xhedgek' | 'treefr' | 'lampfr' | 'morris' | 'kiosk' | 'cafetable' | 'carburnt' | 'scootpile' | 'barricade' | 'lampce' | 'benchfr' | 'vauban' | 'policevan' | 'carflip' | 'dumpfire' | 'rubble' | 'sandbag'; o?: number; /** 167차 불붙은 바리케이드 */ fire?: number }
/** 지옥 소품: 경계 바위·성벽, 뼈, 해골 더미, 꼬챙이, 가마솥, 철창, 마을 불빛, 고문 장면(움직임) */
export type HellDecorKind = 'h16jars' | 'h16line' | 'h16move' | 'h16briq' | 'h16lamp' | 'h16plates' | 'h16deeds' /* 331차 16층 */ | 'wall' | 'crag' | 'bones' | 'skulls' | 'stake' | 'cauldron' | 'pyre' | 'burntree' | 'burncorpse' | 'cage' | 'lantern' | 'bonfire' | 'torture' | 'htree' | 'rock' | 'crack' | 'dicetable' | 'campfire' | 'junk' | 'reeds' | 'mattress' | 'anvil' | 'forge' | 'tailorpost' | 'maskpost' | 'tent' | 'mirrorpost' | 'pgate' | 'bigmirror' | 'streetclock' | 'clocksculpt' | 'sunkoven' | 'crustrock' | 'cartwreck' | 'rollpin' | 'sackheap' | 'waterjar' | 'drip' | 'stele'; // 285차 환생돌파비 · 지옥정벌비 // 206차: 15층 갈쇠의 우물 밑바닥 — 가둔 물 항아리 · 물방울 떨어지는 종유석 // 150차: 14층 재 구덩이 바다의 잔해 // 95차: 9층 시계 조형물 // 46차: 서큐버스의 작은 천막 // 43차: 가면을 줄줄이 건 나무 기둥 (5층)
/** 차가 달리는 구간: j 행의 i0~i1, dir = +1 이면 +i 방향 */
export interface Lane { j: number; i0: number; i1: number; dir: 1 | -1 }
export interface Zone {
  id: string;
  W: number; H: number;
  /** 139차: 가는 나무 한 그루만 서 있어 막힌 칸 — 이런 칸 둘 사이(대각선)는 비집고 지나간다 (보이는 틈인데 못 지나가던 것) */
  thin?: Uint8Array;
  tiles: Uint8Array; // TYPES 인덱스, index = j * W + i
  buildings: Building[];
  props: Prop[];
  lanes: Lane[];
  door: { i: number; j: number };
  spawn: { i: number; j: number };
  attribution?: string;
  blocked: Uint8Array; // 1 = 걸을 수 없음
  /** 지옥 층 (현실 지도에는 없음) */
  hell?: HellInfo;
  /** 건물 안 (들어갈 때 만드는 작은 방) */
  interior?: InteriorInfo;
  /** 19차: 현실 구역에 우주새가 있는가 (아속 구역에만). 없으면 zone.door 는 처음 서는 자리일 뿐 */
  shop?: boolean;
  /** 19차: 구역 잇기 — 걷는 범위(i0..i1, j0..j1, 끝 제외)와 서쪽·동쪽 이웃 구역. 범위 밖 둘레는 보이기만 한다 */
  edges?: { w: string | null; e: string | null; c: number; i0: number; i1: number; j0: number; j1: number; /** 128차 북 · 남 이웃 (홍콩 코즈웨이베이 ↔ 부두) */ n?: string | null; s?: string | null };
  /** 전체 지도에서 이 구역 (0,0)의 자리 (구역 사이 좌표를 맞춘다) */
  origin?: { i: number; j: number };
  /** 24차: 도시 (서울이면 간판·차·시계·화폐가 서울식) · 내 집으로 가는 골목 들머리 · 내 집 문 앞 */
  city?: 'seoul' | 'hk' | 'paris' | 'nyc' | 'dubai' | 'baba';
  /** 230차 두바이: 해변 모래 칸 (바닥은 빈터 · 그림만 모래) · 수상택시 승강장 · 해변 망루 · 주차요원 자리 */
  sand?: Set<number>;
  dubai?: DubaiInfo;
  /** 311차 바바오요 */ baba?: BabaInfo;
  /** 187차 뉴욕 유니언스퀘어: 공원 테두리 · 남쪽 광장(시위) · 북쪽 광장 · 기마상 받침 · 헌책방 */
  ny?: NyInfo;
  /** 160차 파리 (시험 구역): 에투알 광장(가운데 · 보행 광장 반지름 · 찻길 반지름) · 개선문 발자리 · 그랑 팔레 자리 · 폭동 흔적 · 샹젤리제 찻길 줄 */
  paris?: { etoile: { i: number; j: number }; rp: number; rr: number; arc: { i0: number; j0: number; w: number; d: number }; gp: { i0: number; j0: number; i1: number; j1: number } | null; riot: [number, number, string][]; champs: [number, number]; /** 167차 봉쇄선의 진압 경찰 자리 [i, j, 보는 쪽] · 최루탄을 쏘는 봉쇄선 가운데 */ police?: [number, number, string][]; lines?: [number, number, string][] };
  /** 113차 홍콩: 전차 선로(그릴 선) · 전차가 달리는 두 길 · 캐널 로드 고가(기둥 줄 · 고가 밑 길 칸) · 고가 밑 타소인 자리 · 자딘스 크레센트 노점 칸 · 헤네시 로드 가운데 줄 · 고가 밑을 가로지르는 찻길 띠 */
  hk?: HkInfo;
  /** 128차 홍콩 코즈웨이베이 부두(피풍당): 공중 부두 머리 · 방파제 끝 등대 · 긴 방파제 i 범위 · 정오의 대포 · 켈렛 섬 · 동쪽 광장 */
  harbour?: HarbourInfo;
  /** 58차: 지하철역 (구역 좌표 · axis = 그 역의 큰길 방향, 출입구 번호) — decor가 출입구를, world가 이름을 놓는다 */
  stations?: { key: string; i: number; j: number; axis: 'i' | 'j'; exits: number[] }[];
  /** 35차: 구름 위에 따로 지은 천국 1층 (현실 지도를 덮지 않는다) */
  heavenGen?: boolean;
  homeAlley?: { i0: number; j0: number; i1: number; j1: number };
  home?: { i: number; j: number };
  /** 32차: 지도 밖(갈 수 없는 곳)까지 그린다 — 그리기 전용. 가장자리 m칸 안쪽을 거울삼아 바깥을 비춘다 (빈 땅은 지어낸 골목·건물로) */
  beyond?: Beyond;
}
export interface Beyond { m: number; lanes: Lane[]; /** 212차: 거울에 비추지 않는 건물(하나뿐인 곳)의 바닥 [i0, j0, w, d] — 지도 밖 거울에는 곁의 땅으로 (14층 우물 자리가 바다 건너에 검은 얼룩으로 남던 것) */ holes?: [number, number, number, number][] }
export interface HkInfo {
  tram: [number, number][][];
  routes: [number, number][][];
  flyI: number;
  fly: { rw0: number; p0: number; p1: number; re0: number; re1: number; sw: number; b0: number };
  pillars: [number, number][];
  ritual: { i: number; j: number } | null;
  stalls: { i: number; j: number }[];
  henJ: number;
  bands: [number, number][];
}
/** 방의 가구: 바닥 사각형(타일)과 높이(px), 무엇인지 */
export interface Furn { i: number; j: number; w: number; d: number; h: number; kind: string; v?: number }
export interface InteriorInfo {
  heaven?: boolean; // 52차: 천국 건물의 방 (우체국 — 대리석 · 금빛)
  mallFloor?: number; // 52차 엠쿼티어 · 엠포리움 안: 몇 층 (0 = 지하 푸드홀 · 1 · 2)
  kind: string; // temple · church · mosque · gurdwara · bank · clinic · pharmacy · mart · food · cafe · bar · salon · massage · laundry · lobby · shop
  rest: boolean; // 쉬는 곳 (싸움 불가 · 빠른 회복)
  /** 257차: 지옥 들판(유황새 마을 밖)의 건물 — 안에서도 싸울 수 있다 (결속끼리 · PK면 점원도) */
  hellFight?: boolean;
  /** 334차: 안에 악마 · 불법주거자가 있다 (지옥 들판의 싸움 규칙) */ mobs?: boolean;
  /** 200차 임대 상가 열쇠 ('구역:i0,j0') · 계약된 가게면 주인 기기 아이디 · 직원 모습 (주인이 고른) */
  rent?: string; rentOwner?: string | null; staffLook?: import('./character.ts').Look;
  name: string;
  floor: string; wall: string; trim: string;
  exit: { i: number; j: number }; // 나가는 문 (이 칸을 밟으면 거리로)
  exitW?: number; // 59차: 큰 실내는 나가는 문이 세 칸 (exit.i 가운데로 좌우 한 칸씩)
  clerk?: { i: number; j: number }; // 직원이 서는 곳
  counter?: { i: number; j: number }; // 직원에게 말을 거는 자리 (카운터 앞)
  furn: Furn[];
  duo?: boolean; // 301차 겨울밤 놀이터: 어린 유내와 시연 (나는 없는 자리)
  age?: 0 | 1 | 2 | 3; // 24차 내 집: 유내의 시절 (28차: 10대 · 20대 · 30대 후반) · 37차: 0~2는 회상, 3은 지금의 빈집
  from: { b: number; out: { i: number; j: number }; bd?: Building }; // 거리의 건물 번호와 나왔을 때 설 자리 (bd = 그 건물, 21차 직종 판단용)
  store?: string; cuisine?: string; // 가게 창 (mart · pharmacy · food · cafe) / bank
  seats: [number, number][]; // 손님이 서 있을 자리
  dept?: number; // 53차 천국의 지붕 빌딩의 국 방 (hdept): 몇 번 국
  doors?: { i: number; j: number; dept: number }[]; // 53차 지붕 빌딩 복도 왼쪽 벽의 문 (i, j = 문 앞에 서는 칸)
  wallI?: number; // 53차: 뒤(j=1) 벽이 어디까지 서는지 (빈 하늘 위로 벽이 떠 있지 않게)
  /** 277차 인스턴스의 한 층 (명월빌딩): 층 번호 · 오르는 계단 앞 칸 · 서윤 자리 · 아직 서 있는 원혼 */
  inst?: { id: string; floor: number; up?: { i: number; j: number }; npc?: { i: number; j: number }; /** 287차 사채 금고 앞 칸 */ vault?: { i: number; j: number }; /** 295차 밟는 자리(촛대 · 석판 …)와 그중 이미 켜진 것 */ marks?: { id: string; i: number; j: number; r?: number }[]; on?: string[]; mobs: { id: string; key: string; i: number; j: number }[] };
  /** 331차 16층의 집 안: 누구의 집 · 갈래 · 집 번호 */ h16?: { role: string; v: number; k: number };
  hellFloor?: number; // 88차: 지옥 몇 층의 방인지 (속죄의 회당 사제가 층마다 남 · 여 번갈아)
  style?: string; // 120차 업종별 실내 (watch · jewel · optic · tailor · boutique · gadget · travel / pizza · jp · kbbq)
  loc?: 'th' | 'ko' | 'zh'; // 120차 현실 도시의 실내: 벽에 쓴 글은 그 나라 말로만 (방콕 태국어 · 서울 한국어 · 홍콩 한자와 영어)
  localName?: string; localName2?: string; // 120차 그 나라 말 간판 이름 (홍콩은 둘째 줄 영어)
  /** 158차 도시마다 하나의 전망대(옥상): 어느 도시 · 발아래 거리(그릴 때 쓴다 — 거리 구역과 이 건물의 가운데 칸) */
  /** 187차 뉴욕 14번가 스튜디오 (가구 딸린 원룸 — 가구 설치 단추를 띄우지 않는다) */
  studio?: true;
  /** 188차 파리 오스만 아파트 (벽 몰딩 · 벽난로 · 키 큰 창) */
  haus?: true;
  /** 188차 파리 지붕 밑 방 (기운 천장 · 둥근 창 · 지붕 창) */
  attic?: true;
  roof?: 'seoul' | 'bkk' | 'hk'; /** 187차: 전망대의 도시 (말 · 간판) — 꾸밈(roof)과 다를 수 있다 (뉴욕 = 루프톱 바 꾸밈) */ roofCity?: 'seoul' | 'bkk' | 'hk' | 'nyc' | 'paris' | 'dubai' | 'baba'; below?: { z: Zone; ci: number; cj: number; bi0: number; bj0: number; bi1: number; bj1: number };
  booth?: { i: number; j: number; front: { i: number; j: number } }; // 123차 지옥 로비 입구 반납 창구: 여직원이 서는 곳(철창 안) · 반납 구멍 앞 칸
}
/** 94차 층 끝 지형: 위층으로 오르는 산(up) · 아래층으로 내려가는 낭떠러지(down) — 시야 끝까지 이어 보이지만 걸어 들어갈 수 없다.
 *  ci = 계단 가운데 줄(i) · at = up이면 산이 시작되는 줄(이 줄과 그 뒤 j가 산), down이면 낭떠러지 가장자리 줄 · rx = 옆으로 퍼진 칸 · rows = 깊이(줄)
 *  wob[i - (ci - rx)] = 가장자리 들쭉날쭉 (up은 뒤로 · down은 앞으로 물러난 칸 수) */
export interface VistaPlan { kind: 'up' | 'down'; ci: number; at: number; rx: number; rows: number; stair: boolean; city?: boolean; /** 95차: 나루터 층 — 먼 기슭까지 바다 줄 수 */ sea?: number; wob: number[] }
export interface HellInfo {
  floor: number;
  rest: { i: number; j: number; r: number }; // 휴식 마을 (울타리 안 ±r칸 정사각형: 유황새, 싸움 불가·괴물 못 들어옴)
  up: { i: number; j: number }; // 올라가는 계단 (층주를 쓰러뜨려야 열림) · 1층은 출구 = 파샤르
  down: { i: number; j: number }; // 내려가는 계단 (언제나 열림)
  boss: { i: number; j: number };
  pashar?: { i: number; j: number };
  talus?: { i: number; j: number }; // 2층 들판의 노름꾼 탈루스의 자리
  spawns: [number, number][]; // 괴물이 나오는 자리
  /** 위층으로 가는 길의 모양: 1층 불탄 도시의 골목(끝에 환생 로비) · 2층 늪을 걸어 건너는 여울 · 3층 나루터 */
  exit: 'alley' | 'ford' | 'ferry' | 'gate'; // 93차 gate: 층주가 쓰러지면 열리는 거대한 문 (4 · 5 · 6 · 8~13층)
  /** 93차: 아래층 계단 대기소의 경비병 자리 (말을 걸면 직원 전용 통로로 내려 보내 준다 — 공짜 · 돈 · 싸움) · 그 곁의 직원 전용 문 */
  staff?: { i: number; j: number; door: { i: number; j: number } };
  /** 328차: 위층 직원 통로로 내려오면 나오는 숨은 벙커 출구의 앞 칸 */
  staffOut?: { i: number; j: number };
  /** 94차 층 끝 지형 (위 · 아래) */
  vista?: { up?: VistaPlan; down?: VistaPlan };
  /** 마을 모양: 1층 둥근 성벽(가장 크다) · 2층 늪 위 널빤지 섬 · 3층 비좁은 네모 */
  shape: 'round' | 'blob' | 'square';
  /** 마을에 앉거나 누운 영혼들 (환생을 기다리며 지친 사람들) */
  souls: { i: number; j: number; pose: 'sit' | 'lie' | 'stand'; d: number; pray?: boolean }[];
  /** 장사꾼 자리: 고깃간 · 잡동사니 좌판 */
  vendors: { i: number; j: number; kind: HellVendor }[];
  /** 문지기(경비병) 둘이 서는 곳 — 위층 길 들머리 */
  posts: [number, number][];
  /** 44차 구역 (칸마다): 0 들판(마을 · 필드 보스) · 1 깊은 들판(센 괴물) · 2 층주의 터 · 3 광산(4층) */
  region?: Uint8Array;
  /** 44차 마을들 (첫째가 rest · 깊은 층엔 둘째 마을). 쓰러지면 가장 가까운 마을에서 일어난다 */
  villages?: { i: number; j: number; r: number }[];
  /** 44차 보호구역: 층계 대기소(위층 길 앞 · 아래층 계단 머리) · 광산 작업장 — 괴물이 못 들어오고 영혼끼리 싸울 수 없다 */
  safes?: { i: number; j: number; r: number; kind: 'stairUp' | 'stairDown' | 'mine' | 'mirror' | 'stoop' | 'crack' }[]; // 332차 stoop = 16층 모라의 문간
  /** 342차 4층 용암층 채굴장: 돌판을 깐 칸 · 아직 캐지 않은 굳은 용암(4×4칸 · 뒤집나) · 지키는 이와 재정국 서기의 자리 */
  mine?: { m: Uint8Array; /** 348차 용암 응고지(단): i0 · j0 · 너비 · 깊이 */ bench: [number, number, number, number]; /** 광차의 길: 칸 i · 처음 j · 끝 j */ rail: [number, number, number]; guards: [number, number, string][]; clerks: [number, number, string][]; hands: [number, number][]; /** 단 위의 인부 */ top: [number, number, string][]; /** 원석을 지고 오가는 길의 두 끝 */ carry: [[number, number], [number, number]] };
  /** 50차 위험한 길 (칸마다): 0 없음 · 1 화염길 · 2 용암길(식은 껍질) · 3 가시밭길 — 걸을 수 있지만 걸을수록 다친다 */
  hazard?: Uint8Array;
  /** 50차 물(용암 강 · 늪 · 핏물 · 쇳물 바다)에 들어갈 수 있다: 뭍에서 몇 칸째인지 (1 물가 · 2 이상 깊은 곳 = 죽음). 0 = 들어갈 수 없음 */
  deep?: Uint8Array;
  /** 59차 7층 사슬의 감옥해: 감옥문 (다리 한가운데 막힌 칸 · 양쪽 선 자리) — 클라비스의 열쇠 하나로 건너면 다시 잠긴다 */
  gates?: { i: number; j: number; o: 0 | 1; a: [number, number]; b: [number, number] }[];
  /** 59차 7층 바다 끝 사슬에 묶인 거인 · 6층 거울 속 인간이 서는 큰 거울 */
  giant?: { i: number; j: number };
  /** 60차 칠흑 구역 (8층부터): 1 = 빛이 하나도 없다 (반딧불이 등롱이 발밑을 밝힌다) */
  dark?: Uint8Array;
  /** 145차 찬송의 대회당 안쪽 (13층 인스턴트): 인시토르가 솟는 자리 · 이 줄(j)을 넘어 제단 쪽으로 가면 솟는다 · 나가는 문 앞 · 들어와 서는 자리 */
  /** 148차 시험: 사제의 부활 캡슐 앞 샤워 자리 (7층 층계 대기소) */
  capsules?: { i: number; j: number; big: boolean }[];
  /** 150차 14층: 층계 대기소 들머리에서 남쪽 바다로 뻗은 둑길 — 들머리 칸 · 둑길과 끝 디딤터를 감싼 네모 (들머리를 누르면 사다리까지 걸어가 오른다) */
  lad?: { mouth: { i: number; j: number }; i0: number; i1: number; j0: number; j1: number };
  /** 331차 16층 지워진 문패길 (hell16.ts) */
  town?: import('./hell16.ts').Town16;
  /** 206차 15층 갈라진 우물터: 오늘 마을이 선 우물(site) · 네 우물 터 · 층주의 우물 밑바닥(가운데 · 둘레는 마른 구덩이) · 뛰어내려 닿는 자리 · 이긴 뒤 내려오는 두레박줄 */
  well?: { site: number; sites: { i: number; j: number }[]; lair: { i: number; j: number; r: number }; land: { i: number; j: number }; rope: { i: number; j: number } };
  nave?: { ins: [number, number]; trig: number; exit: { i: number; j: number }; enter: { i: number; j: number }; /** 148차 제단 뒤 사다리 문 (14층으로 오르내린다) — 그 앞 칸 */ ladder: { i: number; j: number } };
}

/** 22차: 지옥 마을 장사꾼 — 고깃간 · 물장수 · 넝마 · 약장수 · 장사꾼 · 무기상 · 지옥호텔 지배인 · 서큐버스 (층마다 한 명씩) */
export type HellVendor = 'ferum' /* 342차 재정국 과장 칼드렉 */ | 'tailor' | 'capriest' | 'dumi' | 'parlo' | 'imado' | 'butcher' | 'water' | 'junk' | 'medic' | 'trader' | 'arms' | 'hotel' | 'succubus' | 'smith' | 'puppeteer' | 'clavis' | 'reflection' | 'luka' | 'tempo' | 'firefly' | 'mollo' | 'nameless' | 'regal' | 'starcounter' | 'scribe'; // 60차: 8층 루카 · 9층 템포 · 떠도는 반딧불이 · 59차: 7층 열쇠 노인 클라비스 · 6층 거울 속 인간 // 30차: 대장장이 · 43차: 5층 인형술사 마리

export function tileAt(z: Zone, i: number, j: number): TileType {
  if (i < 0 || j < 0 || i >= z.W || j >= z.H) return 'void';
  return TYPES[z.tiles[j * z.W + i]];
}

/** 32차: 거울 좌표 — [m, n-m) 범위를 벗어나면 그 끝을 거울 삼아 뒤집는다 (멀리 가면 다시 뒤집힌다) */
export function mirror(n: number, m: number, x: number): number {
  const lo = m, span = n - 2 * m;
  if (x >= lo && x < lo + span) return x;
  let t = (x - lo) % (2 * span);
  if (t < 0) t += 2 * span;
  return t < span ? lo + t : lo + 2 * span - 1 - t;
}
/** 32차: 지어낸 동네 — 12칸마다 두 칸 골목, 나머지는 건물 자리 */
export const FILL_CELL = 12;
export function fillTile(i: number, j: number): TileType {
  const a = ((i % FILL_CELL) + FILL_CELL) % FILL_CELL, b = ((j % FILL_CELL) + FILL_CELL) % FILL_CELL;
  return a < 2 || b < 2 ? 'soi' : 'block';
}
/** 그리기용 땅: 지도 안은 tileAt 그대로, 밖(과 비어 있는 땅)은 거울에 비친 땅 */
/** 212차: 지도 밖 칸이 비추는 지도 안의 칸 — 비추지 않은 건물(하나뿐인 곳)의 바닥은 둘레의 가장 가까운 땅으로 (14층 우물 자리가 바다 건너 검은 얼룩으로 남던 것) */
export function beyondSrc(z: Zone, i: number, j: number): [number, number] {
  const b = z.beyond!;
  let mi = mirror(z.W, b.m, i), mj = mirror(z.H, b.m, j);
  if ((mi !== i || mj !== j) && b.holes) {
    for (const [i0, j0, w, d] of b.holes) {
      if (mi < i0 || mi >= i0 + w || mj < j0 || mj >= j0 + d) continue;
      const c: [number, number, number][] = [[i0 - 1, mj, mi - i0 + 1], [i0 + w, mj, i0 + w - mi], [mi, j0 - 1, mj - j0 + 1], [mi, j0 + d, j0 + d - mj]];
      c.sort((x, y) => x[2] - y[2]);
      const ok = c.find(([a, e]) => a >= 0 && e >= 0 && a < z.W && e < z.H && TYPES[z.tiles[e * z.W + a]] !== 'block' && TYPES[z.tiles[e * z.W + a]] !== 'void');
      if (ok) { mi = ok[0]; mj = ok[1]; }
      break;
    }
  }
  return [mi, mj];
}
export function groundAt(z: Zone, i: number, j: number): TileType {
  const b = z.beyond;
  if (!b) return tileAt(z, i, j);
  const [mi, mj] = beyondSrc(z, i, j);
  const t = TYPES[z.tiles[mj * z.W + mi]];
  return t === 'void' ? fillTile(mi, mj) : t;
}

/** 195차: 점이 다각형 바닥 안인가 (짝홀 규칙) */
export function inFoot(f: [number, number][], x: number, y: number): boolean {
  let inn = false;
  for (let a = 0, b = f.length - 1; a < f.length; b = a++) {
    const [xa, ya] = f[a], [xb, yb] = f[b];
    if (ya > y !== yb > y && x < ((xb - xa) * (y - ya)) / (yb - ya) + xa) inn = !inn;
  }
  return inn;
}
/**
 * 197차: 우주새를 2×2에서 3×2(앞면이 긴 직사각형)로 — 오른쪽(+i) 한 줄이 비어 있으면 넓힌다 (문 칸 i0+1은 그대로).
 * 막혔으면(건물 · 찻길 · 물 · 소품) 그대로 둔다 — 어느 지도를 다시 만들어도 같은 규칙이라 지도 파일은 고치지 않는다
 */
export function widenShop(z: { W: number; H: number; tiles: Uint8Array; buildings: Building[]; props: Prop[] }): boolean {
  const b = z.buildings.find((x) => x.cat === 'ujusae');
  if (!b || b.w !== 2 || b.d !== 2) return false;
  const i = b.i0 + 2;
  if (i >= z.W) return false;
  for (let j = b.j0; j < b.j0 + b.d; j++) {
    if (j < 0 || j >= z.H) return false;
    const t = TYPES[z.tiles[j * z.W + i]];
    if (t !== 'lot' && t !== 'walk' && t !== 'park' && t !== 'block') return false;
    if (z.buildings.some((o) => o !== b && i >= o.i0 && i < o.i0 + o.w && j >= o.j0 && j < o.j0 + o.d)) return false;
    if (z.props.some((p) => p.i === i && p.j === j)) return false;
  }
  b.w = 3;
  return true;
}
export function finalize(z: Omit<Zone, 'blocked'>): Zone {
  if (!z.interior) widenShop(z as unknown as Parameters<typeof widenShop>[0]); // 197차 우주새 3×2
  const blocked = new Uint8Array(z.W * z.H);
  for (let k = 0; k < blocked.length; k++) {
    const t = TYPES[z.tiles[k]];
    // 빈 땅(주차장·공터·광장)은 걸을 수 있다. 건물·물·지도 바깥만 막는다
    blocked[k] = t === 'block' || t === 'void' || t === 'water' || t === 'hill' ? 1 : 0;
  }
  for (const p of z.props) if (p.kind !== 'tree' && p.kind !== 'bones' && p.kind !== 'crack' && p.kind !== 'reeds' && p.kind !== 'mattress' && (p.kind as string) !== 'zoogate' && (p.kind as string) !== 'padlight' && (p.kind as string) !== 'litter' && (p.kind as string) !== 'rubble' && (p.kind as string) !== 'dxumb' && p.kind !== 'drip') blocked[p.j * z.W + p.i] = 1; // 206차: 15층 종유석 물방울(바닥은 웅덩이뿐)도 // 나무·흩어진 뼈·땅의 자국은 밟고 지나간다 · 167차 파리 잔해(깨진 보도블록)도
  // 구역 둘레(이웃 거리가 보이기만 하는 곳)는 걸을 수 없다
  const e = z.edges;
  if (e) for (let j = 0; j < z.H; j++) for (let i = 0; i < z.W; i++) if (i < e.i0 || i >= e.i1 || j < e.j0 || j >= e.j1) blocked[j * z.W + i] = 1;
  // 건물 바닥은 막는다. 지도 변환에서 골목·보도가 건물 밑으로 그려진 곳이 많아 사람이 건물을 뚫고 다녔다
  // (큰길과 횡단보도만 남겨 길이 끊기지 않게 한다)
  for (const b of z.buildings)
    for (let j = b.j0; j < b.j0 + b.d; j++)
      for (let i = b.i0; i < b.i0 + b.w; i++) {
        if (i < 0 || j < 0 || i >= z.W || j >= z.H) continue;
        if (b.foot && !inFoot(b.foot, i + 0.5, j + 0.5)) continue; // 195차: 다각형 바닥은 그 안의 칸만
        const t = TYPES[z.tiles[j * z.W + i]];
        if (t !== 'road' && t !== 'cross' && t !== 'median') blocked[j * z.W + i] = 1;
      }
  // 139차: 나무 한 그루만 서 있는 칸 (땅은 걸을 수 있고 · 건물 · 다른 막는 것이 없다) — 대각선으로 비집고 지나갈 수 있는 칸
  const thin = new Uint8Array(z.W * z.H), hard = new Uint8Array(z.W * z.H);
  for (const p of z.props) {
    if (p.i < 0 || p.j < 0 || p.i >= z.W || p.j >= z.H) continue;
    const k = p.j * z.W + p.i;
    if (THIN_PROPS.has(p.kind as string)) thin[k] = 1; else if (blocked[k]) hard[k] = 1;
  }
  for (let k = 0; k < thin.length; k++) {
    if (!thin[k]) continue;
    const t = TYPES[z.tiles[k]], i = k % z.W, j = Math.floor(k / z.W);
    if (hard[k] || t === 'block' || t === 'void' || t === 'water' || t === 'hill' || (e && (i < e.i0 || i >= e.i1 || j < e.j0 || j >= e.j1)) || z.buildings.some((b) => i >= b.i0 && i < b.i0 + b.w && j >= b.j0 && j < b.j0 + b.d)) thin[k] = 0;
  }
  return { ...z, blocked, thin };
}
/** 139차: 칸 가운데만 막는 것 (지옥의 나무 · 불탄 나무 · 바위 · 꼬챙이) — 둘 사이 대각선 모서리는 비집고 지나간다 */
const THIN_PROPS = new Set(['htree', 'burntree', 'rock', 'stake']);
/** 139차 대각선 걸음의 모서리: 걸을 수 있거나 가는 나무 한 그루뿐인 칸이면 비집고 지나간다 */
function cornerOk(z: Zone, walkable: (z: Zone, i: number, j: number) => boolean, i: number, j: number) { return walkable(z, i, j) || !!z.thin?.[j * z.W + i]; }

/**
 * 128차 맵 전수조사: 건물 바닥 사이에 갇힌 틈(한두 칸 너비의 뒷마당 · 건물 사이 골)은 걸을 수 있는 칸이어도 들어갈 길이 없다.
 * 그런 칸이 가게 문 앞(buildingFront)으로 뽑히면 문이 '닿을 수 없는 곳'에 생기고, 거리의 사람이 그 안에 태어나면 갇힌다.
 * 가장 큰 덩어리(우주새 문 · 처음 서는 자리가 있는 곳)에 이어지지 않는 작은 덩어리(80칸 이하)는 막아 둔다.
 * 집 · 우체국 · 성소 같은 지정이 바뀌지 않게(산 집이 다른 건물로 옮겨 가지 않게) 지정을 모두 마친 뒤에 부른다
 */
export function sealPockets(z: Zone): Zone {
  const m = pocketMask(z);
  if (m) for (let k = 0; k < m.length; k++) if (m[k]) z.blocked[k] = 1;
  return z;
}
/** 갇힌 작은 틈(80칸 이하 · 큰 길 덩어리와 이어지지 않은 · 우주새 문 · 처음 서는 곳이 아닌) — sealPockets 가 막을 칸 (205차: passDoors 가 문 앞으로 고르지 않게 함께 쓴다) */
export function pocketMask(z: Zone): Uint8Array | null {
  const { W, H, blocked: B } = z, N = W * H, comp = new Int32Array(N).fill(-1), sizes: number[] = [];
  const st: number[] = [];
  for (let k0 = 0; k0 < N; k0++) {
    if (B[k0] || comp[k0] >= 0) continue;
    const id = sizes.length; let n = 0; comp[k0] = id; st.push(k0);
    while (st.length) {
      const k = st.pop()!, i = k % W, j = (k - i) / W; n++;
      for (const [a, c] of DIRS) {
        const ii = i + a, jj = j + c;
        if (ii < 0 || jj < 0 || ii >= W || jj >= H) continue;
        const kk = jj * W + ii;
        if (B[kk] || comp[kk] >= 0) continue;
        if (a && c && (B[j * W + ii] || B[jj * W + i])) continue; // 길 찾기와 같게: 모서리를 깎아 지나가지 않는다
        comp[kk] = id; st.push(kk);
      }
    }
    sizes.push(n);
  }
  if (sizes.length < 2) return null;
  const keep = new Set<number>([sizes.indexOf(Math.max(...sizes))]);
  for (const s0 of [z.door, z.spawn]) if (s0 && s0.i >= 0 && s0.j >= 0 && s0.i < W && s0.j < H && comp[s0.j * W + s0.i] >= 0) keep.add(comp[s0.j * W + s0.i]);
  const m = new Uint8Array(N);
  for (let k = 0; k < N; k++) if (comp[k] >= 0 && !keep.has(comp[k]) && sizes[comp[k]] <= 80) m[k] = 1;
  return m;
}

/** 114차: 달동네 곁 낮추기 — 산비탈(hill) 칸에서 잰 거리로 서울 건물의 위층 상한을 정한다 (구역 끝 빌딩 숲의 유리 탑이 집 문 앞을 덮던 것) */
function oldTown(tiles: Uint8Array, W: number, H: number, bs: Building[]) {
  const R = 14, dist = new Uint8Array(W * H).fill(255), q: number[] = [];
  for (let k = 0; k < tiles.length; k++) if (tiles[k] === TI.hill) { dist[k] = 0; q.push(k); }
  if (!q.length) return;
  for (let h = 0; h < q.length; h++) {
    const k = q[h], dd = dist[k];
    if (dd >= R) continue;
    const i = k % W;
    for (const n of [i > 0 ? k - 1 : -1, i < W - 1 ? k + 1 : -1, k - W, k + W]) if (n >= 0 && n < tiles.length && dist[n] > dd + 1) { dist[n] = dd + 1; q.push(n); }
  }
  for (const b of bs) {
    if (!b.kr) continue;
    let d = 255;
    for (let j = Math.max(0, b.j0); j < Math.min(H, b.j0 + b.d); j++) for (let i = Math.max(0, b.i0); i < Math.min(W, b.i0 + b.w); i++) d = Math.min(d, dist[j * W + i]);
    if (d <= 4) b.old = 2; else if (d <= 9) b.old = 4; else if (d <= R) b.old = 6;
  }
}

/** 230차 두바이 구역의 표시 — 승강장(i, j: 표지 · wi, wj: 배가 대는 물 칸 · si, sj: 기다리는 칸) */
export interface DubaiDock { id: string; i: number; j: number; wi: number; wj: number; si: number; sj: number }
export interface DubaiInfo { /** 318차 묶인 배 [i, j, 뱃머리, 종류, 빛깔] · 도는 배의 네모 물길 */ boats?: [number, number, number, string, number][]; cruise?: [number, number, number, number, string, number][]; docks: DubaiDock[]; beach?: { lifeguard: [number, number][]; shade: number }; valet?: { i: number; j: number; b: [number, number] } | null; trees?: number; frond?: number }
/** 311차 바바오요: 강가 어부 자리 · 버스 정류장 · 국밥/생선 파라솔 · 나루 · 목수 · 광장 */
export interface BabaInfo { fishers: [number, number][]; bus: [number, number][]; soup: [number, number, number][]; fish: [number, number, number][]; ferry: [number, number][]; carp: [number, number][]; plaza?: { i0: number; i1: number; j0: number; j1: number }; funeral?: number[]; mafia?: number[]; boats?: number; homes?: number }
export interface HarbourInfo { piers: { i: number; j: number }[]; light: { i: number; j: number }; breakwater: { i0: number; i1: number }; gun: { i: number; j: number }; island: { i: number; j: number }; plaza: { i: number; j: number } }
/** 변환기가 만든 JSON(v2)을 읽는다 */
/**
 * 198차 뉴욕 푸드트럭: 공원(광장) 둘레 찻길 가에 넷까지 — 차가 다니는 줄(lanes)이 아닌 찻길 칸 두 개에 길이 방향으로 세운다 (늘 같은 자리).
 * 보도 쪽이 화면에서 보이는 면(+i · +j)인 자리를 먼저 — 손님 창과 장사꾼이 보이게. 거리 서버도 같은 지도를 쓰니 막힌 칸이 같다
 */
export function placeFoodTrucks(tiles: Uint8Array, W: number, H: number, buildings: Building[], props: Prop[], lanes: Lane[], ny: NyInfo | undefined, edges: Zone['edges'] | undefined) {
  if ((!ny && !edges) || buildings.some((b) => b.cat === 'foodtruck')) return; // 같은 지도 자료를 다시 풀어도 한 번만 · 199차: 공원 없는 거리 구역(플랫아이언)은 걷는 범위 전체에서
  const T = (i: number, j: number) => (i < 0 || j < 0 || i >= W || j >= H ? 'void' : TYPES[tiles[j * W + i]]);
  const occ = new Set<number>();
  for (const b of buildings) for (let j = b.j0 - 1; j <= b.j0 + b.d; j++) for (let i = b.i0 - 1; i <= b.i0 + b.w; i++) occ.add(j * W + i);
  for (const p of props) occ.add(p.j * W + p.i);
  const lane = (i: number, j: number) => lanes.some((l) => l.j === j && i >= Math.min(l.i0, l.i1) - 1 && i <= Math.max(l.i0, l.i1) + 1);
  const inside = (i: number, j: number) => !edges || (i >= edges.i0 + 2 && i < edges.i1 - 2 && j >= edges.j0 + 2 && j < edges.j1 - 2);
  const h01 = (i: number, j: number) => { let h = Math.imul(i + 13, 374761393) ^ Math.imul(j + 7, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const P = ny?.park ?? { i0: edges!.i0 + 9, j0: edges!.j0 + 9, i1: edges!.i1 - 10, j1: edges!.j1 - 10 }, cands: { i: number; j: number; t: [number, number][]; along: 'i' | 'j'; side: [number, number]; vis: number; h: number }[] = [];
  for (let j = P.j0 - 7; j <= P.j1 + 7; j++) for (let i = P.i0 - 7; i <= P.i1 + 7; i++) {
    if (T(i, j) !== 'walk' || !inside(i, j)) continue;
    for (const [di, dj] of [[0, 1], [0, -1], [1, 0], [-1, 0]] as [number, number][]) {
      const ri = i + di, rj = j + dj, along: 'i' | 'j' = dj !== 0 ? 'i' : 'j';
      const t: [number, number][] = along === 'i' ? [[ri, rj], [ri + 1, rj]] : [[ri, rj], [ri, rj + 1]];
      if (!t.every(([a, b]) => T(a, b) === 'road' && !lane(a, b) && !occ.has(b * W + a) && inside(a, b))) continue;
      const side: [number, number] = [-di, -dj]; // 트럭에서 보도 쪽
      cands.push({ i, j, t, along, side, vis: side[0] > 0 || side[1] > 0 ? 0 : 1, h: h01(i, j) });
    }
  }
  cands.sort((a, b) => a.vis - b.vis || a.h - b.h);
  const got: { i: number; j: number }[] = [];
  for (const c of cands) {
    if (got.length >= 4) break;
    if (got.some((g) => Math.abs(g.i - c.i) + Math.abs(g.j - c.j) < 14)) continue;
    if (c.t.some(([a, b]) => occ.has(b * W + a))) continue;
    const i0 = Math.min(c.t[0][0], c.t[1][0]), j0 = Math.min(c.t[0][1], c.t[1][1]);
    buildings.push({ i0, j0, w: c.along === 'i' ? 2 : 1, d: c.along === 'j' ? 2 : 1, h: 46, cat: 'foodtruck', color: '#e8e4dc', ft: { kind: (Math.floor(c.h * 3) % 3) as 0 | 1 | 2, serve: [c.i, c.j], along: c.along, side: c.side } });
    for (const [a, b] of c.t) for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) occ.add((b + dj) * W + a + di);
    got.push({ i: c.i, j: c.j });
  }
}
/** 200차 임대 매물: 구역마다 몇 개 (큰 도시는 많게 · 작은 구역은 적게) — 지도 그림 · 렉과 상관없다 (건물 하나의 간판만 바뀐다) */
const RENT_N: Record<string, number> = {
  'bkk-nana': 3, 'bkk-soi8-17': 3, 'bkk-asok': 3, 'bkk-soi20-33': 3, 'bkk-phromphong': 3,
  'seoul-seocho': 3, 'seoul-gangnam': 3, 'seoul-yeoksam': 3, 'seoul-renaissance': 3,
  'hk-causeway': 3, 'paris-champs': 4, 'nyc-union': 3, 'nyc-flatiron': 3, 'nyc-madison': 2,
  'dubai-marina': 3, 'dubai-jbr': 3, 'dubai-palm': 2, // 230차
  'baba-centro': 3, // 311차
};
/** 200차 CENTRAUM 사무실이 있는 구역 → 도시 이름 */
const CENTRAUM_AT: Record<string, string> = { 'bkk-asok': 'BANGKOK', 'seoul-gangnam': 'SEOUL', 'hk-causeway': 'HONG KONG', 'paris-champs': 'PARIS', 'nyc-union': 'NEW YORK', 'dubai-marina': 'DUBAI', 'baba-centro': 'BABAHOYO' };
const RENT_SIGN: Record<string, string> = { bkk: 'ให้เช่า', seoul: '임대 매물', hk: '吉舖招租', paris: 'À LOUER', nyc: 'FOR LEASE', dubai: 'للإيجار', baba: 'SE ALQUILA' };
/** 흔한 업종(같은 구역에 셋 넘게) 가게 중에서 고른다 — 문 앞에 걸어 닿을 수 있고 · 서로 12칸 넘게 떨어지게 */
const RENT_KEEP = new Set(['lawyer', 'dojo', 'hairdresser', 'bar', 'nightclub', 'bank', 'pharmacy', 'chemist', 'clinic', 'hospital', 'doctors', 'dentist', 'hardware', 'post_office', 'place_of_worship', 'mall', 'department_store', 'furniture', 'hotel', 'motel', 'guest_house', 'hostel', 'apartment_hotel', 'cinema', 'theatre', 'police', 'school', 'ownedhome', 'residence', 'rental', 'centraum', 'convenience', 'supermarket']);
/** nMax: 시험 — 이 구역에 최대 몇 곳까지 둘 수 있나 (기본은 RENT_N) */
export function designateRentals(z: Zone, nMax?: number) {
  if (z.interior || z.hell || z.buildings.some((b) => b.rent || b.centraum)) return;
  const n = nMax ?? RENT_N[z.id] ?? 0, cityName = CENTRAUM_AT[z.id];
  if (!n && !cityName) return;
  type P = { t: string; n?: string; nko?: string; nth?: string; nen?: string };
  const poisOf = (b: Building) => ((b as { pois?: P[] }).pois ?? []);
  const count = new Map<string, number>();
  for (const b of z.buildings) { const t = poisOf(b)[0]?.t; if (t) count.set(t, (count.get(t) ?? 0) + 1); }
  const h01 = (a: number, c: number) => { let x = Math.imul(a + 7, 374761393) ^ Math.imul(c + 3, 668265263); x = Math.imul(x ^ (x >>> 13), 1274126177); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
  const CATS = new Set(['shop', 'restaurant', 'office', 'generic', 'condo']);
  const ok = (b: Building) => { const p = poisOf(b), x = b as { lmk?: string; yunae?: boolean; sales?: boolean; estate?: string; citytop?: string }; return p.length === 1 && !RENT_KEEP.has(p[0].t) && CATS.has(b.cat) && !x.lmk && !x.citytop && !x.yunae && !x.sales && !x.estate && !b.mafia && !b.hut && !b.lodge && b.w * b.d >= 12 && b.w * b.d <= 140; };
  // 201차: 문(간판 면)이 화면에서 보이는 건물로 — 앞쪽 두 면(왼쪽 = j 끝 · 오른쪽 = i 끝) 중 문 앞에 걸어 닿고, 그 앞을 높은 건물이 가리지 않는 면.
  // 구석에 문이 있고 앞 건물에 간판이 가리던 상가가 있었다. 건물 높이 지도로 '앞에 서서 간판을 덮는 칸'을 센다 (한 칸 앞으로 갈 때 화면은 16px 내려간다)
  // 그려지는 높이(px): 1층 100 + 위층 52씩 + 난간 20 (street.ts upperFloors · buildingTop 과 같은 셈 — 지도 자료의 h 는 그대로 px가 아니다)
  const drawnH = (b: Building) => { const x = b as { fr?: boolean }; if (x.fr) return b.w * b.d <= 2 ? 120 : 120 + 5 * 52 + 54; if (b.cat === 'ujusae') return 172; if (b.w * b.d <= 2) return 120; return 120 + 52 * Math.max(0, Math.min(10, Math.max(1, Math.round((b.h - 16) / 15)) - 1)); };
  const HG = new Float32Array(z.W * z.H);
  for (const b of z.buildings) { const h = drawnH(b); for (let j = Math.max(0, b.j0); j < Math.min(z.H, b.j0 + b.d); j++) for (let i = Math.max(0, b.i0); i < Math.min(z.W, b.i0 + b.w); i++) HG[j * z.W + i] = Math.max(HG[j * z.W + i], h); }
  const hidden = (b: Building, face: 'left' | 'right') => { // 간판 면에서 가려지는 몫 (0 ~ 1)
    const pts: [number, number][] = [];
    if (face === 'left') for (let t = 0.5; t < b.w; t += 1) pts.push([b.i0 + t, b.j0 + b.d]); else for (let t = 0.5; t < b.d; t += 1) pts.push([b.i0 + b.w, b.j0 + t]);
    let cov = 0;
    for (const [px, py] of pts) {
      let hit = false;
      for (let dq = 1; dq <= 22 && !hit; dq++) for (const ds of [-0.5, 0, 0.5]) { // 앞으로 dq 칸 · 화면 옆으로 반 칸씩
        const q = px + py + dq, sx = px - py + ds, a = Math.floor((q + sx) / 2), c = Math.floor((q - sx) / 2);
        if (a < 0 || c < 0 || a >= z.W || c >= z.H || (a >= b.i0 && a < b.i0 + b.w && c >= b.j0 && c < b.j0 + b.d)) continue;
        if (HG[c * z.W + a] > dq * 16 + 80) { hit = true; break; } // 간판(1층 위쪽 · 약 80px)을 덮을 만큼 높은가
      }
      if (hit) cov++;
    }
    return pts.length ? cov / pts.length : 1;
  };
  const faceOf = (b: Building) => { // 보이는 면 하나 고르기: 그 면 가운데 앞(바로 곁)에 걸어 닿아야 한다
    let best: { face: 'left' | 'right'; f: [number, number]; hid: number } | null = null;
    for (const face of ['left', 'right'] as const) {
      const s0 = b.sign; b.sign = face; const f = buildingFront(z, b); b.sign = s0;
      if (!f) continue;
      const onFace = face === 'left' ? f[1] >= b.j0 + b.d && f[0] >= b.i0 - 1 && f[0] <= b.i0 + b.w : f[0] >= b.i0 + b.w && f[1] >= b.j0 - 1 && f[1] <= b.j0 + b.d;
      if (!onFace) continue; // 뒤쪽 면으로 돌아 들어가는 문 — 보이지 않는다
      const hid = hidden(b, face) + (b.sign && b.sign !== face ? 0.05 : 0); // 원래 간판 면이면 조금 더 좋게
      if (!best || hid < best.hid) best = { face, f, hid };
    }
    return best;
  };
  const cands = z.buildings.map((b, k) => { const fc = ok(b) ? faceOf(b) : null; return { b, k, f: fc?.f ?? null, face: fc?.face ?? 'left', hid: fc?.hid ?? 1 }; })
    .filter((x) => x.f && (count.get(poisOf(x.b)[0].t) ?? 0) >= 3)
    .map((x) => ({ ...x, s: (count.get(poisOf(x.b)[0].t) ?? 0) + h01(x.b.i0, x.b.j0) * 2 - x.b.h / 120 - (x.hid > 0.34 ? 100 : x.hid * 6) })).sort((a, c) => c.s - a.s); // 가려진 면은 맨 뒤로
  const taken: [number, number][] = [];
  const far = (f: [number, number], d: number) => taken.every(([a, c]) => Math.hypot(a - f[0], c - f[1]) > d);
  const set = (b: Building, p: P, face: 'left' | 'right') => { (b as { pois?: P[] }).pois = [p]; b.sign = face; }; // 201차: 보이는 면에 간판 · 문
  if (cityName) { // 분양 사무소: 처음 서는 자리에서 가까운 넓은 가게 하나 (201차: 간판이 보이는 곳 중에서)
    const d0 = z.door, big = cands.filter((x) => x.b.w * x.b.d >= 30), seen = big.filter((x) => x.hid <= 0.34);
    const c = (seen.length ? seen : big).sort((a, c2) => Math.hypot(a.f![0] - d0.i, a.f![1] - d0.j) - Math.hypot(c2.f![0] - d0.i, c2.f![1] - d0.j))[0];
    if (c) { c.b.centraum = cityName; set(c.b, { t: 'centraum', n: `CENTRAUM ${cityName}` }, c.face); taken.push(c.f!); }
  }
  const city = z.city ?? 'bkk';
  let got = 0;
  for (const c of cands) {
    if (got >= n) break;
    if (c.b.centraum || !far(c.f!, 12)) continue;
    c.b.rent = `${z.id}:${c.b.i0},${c.b.j0}`;
    set(c.b, { t: 'rental', n: RENT_SIGN[city] ?? 'FOR LEASE', nko: '임대 매물', nth: 'ให้เช่า', nen: 'For lease' }, c.face);
    taken.push(c.f!); got++;
  }
}
/** 198차 숙소 등급 짐작 (이름 · 종류 · 크기 · 높이): 0 고급 · 1 중급 · 2 저렴 — 들어갈 수 있는지는 lodge.ts 의 lodgeTier 가 본다 */
export function lodgeGuess(b: Building, hostel = false): 0 | 1 | 2 {
  if (b.lodge !== undefined) return b.lodge;
  if (hostel) return 2;
  const ps = (b as { pois?: { t: string; n?: string; nen?: string }[] }).pois ?? [];
  const t0 = ps[0]?.t ?? '';
  const nm = `${ps[0]?.n ?? ''} ${ps[0]?.nen ?? ''}`.toLowerCase();
  if (t0 === 'guest_house' || t0 === 'motel' || t0 === 'hostel' || /\binn\b|motel|모텔|여관|guest ?house|hostel/.test(nm) || b.w * b.d < 20 || b.h < 100) return 2;
  if (b.h >= 300 || (b.h >= 200 && b.w * b.d >= 90)) return 0;
  return 1;
}
/** 198차 숙소: 지도 자료에 그 등급이 없는 도시엔 이름 없는 건물 하나를 그 등급 숙소로 연다 (이름은 지어낸 것 — 실제 상호 아님) */
const LODGE_ADD: Record<string, { tier: 0 | 1 | 2; t: string; n: string; nko: string; nth: string; nen?: string; min: number; max: number; swap?: boolean }[]> = {
  'hk-causeway': [
    { tier: 1, t: 'hotel', n: '海燈酒店 Harbour Lantern Hotel', nen: 'Harbour Lantern Hotel', nko: '하버 랜턴 호텔', nth: 'โรงแรมฮาร์เบอร์แลนเทิร์น', min: 30, max: 140 },
    { tier: 2, t: 'guest_house', n: '金哩賓館 Golden Mile Guesthouse', nen: 'Golden Mile Guesthouse', nko: '골든 마일 게스트하우스', nth: 'เกสต์เฮาส์โกลเดนไมล์', min: 10, max: 60 },
  ],
  'nyc-union': [
    { tier: 1, t: 'hotel', n: 'Hotel Tessaline', nko: '호텔 테살린', nth: 'โรงแรมเทสซาลีน', min: 30, max: 140 },
  ],
  'paris-champs': [
    // 파리 지도는 건물마다 1층 가게가 있다 — 흔한 업종(옷 · 화장품 · 안경 · 향수 · 구두) 하나뿐인 건물 하나를 호텔로 (오스만 건물의 호텔도 대개 1층이 로비)
    { tier: 0, t: 'hotel', n: 'Hôtel Lumière Étoile', nko: '오텔 뤼미에르 에투알', nth: 'โฮเต็ลลูมิแยร์เอตวล', min: 70, max: 400, swap: true },
    { tier: 1, t: 'hotel', n: 'Hôtel des Tilleuls', nko: '오텔 데 티욀', nth: 'โฮเต็ลเดทิเยิล', min: 30, max: 120, swap: true },
  ],
};
export function addLodges(z: Zone) {
  // 한 호텔이 건물 조각 여럿으로 된 곳(같은 이름): 조각마다 등급이 갈리지 않게 가장 큰 조각의 등급으로 (작은 조각이 '저렴한 숙소'로 잡히던 것)
  if (!z.interior) {
    const by = new Map<string, Building[]>();
    for (const b of z.buildings) { const p = (b as { pois?: { t: string; n?: string }[] }).pois?.[0]; if (!p?.n || !/hotel|motel|guest_house|hostel|apartment_hotel/.test(p.t)) continue; const g = by.get(p.n); if (g) g.push(b); else by.set(p.n, [b]); }
    for (const g of by.values()) {
      if (g.length < 2 || g.some((b) => b.lodge !== undefined)) continue;
      const big = g.reduce((a, b) => (b.w * b.d > a.w * a.d ? b : a));
      const t = lodgeGuess(big, (big as { pois?: { t: string }[] }).pois?.[0]?.t === 'hostel');
      for (const b of g) b.lodge = t;
    }
  }
  const add = LODGE_ADD[z.id];
  if (!add || z.interior || z.buildings.some((b) => b.lodge !== undefined)) return;
  const d0 = z.door, used = new Set<Building>();
  for (const L of add) {
    const SWAP = new Set(['clothes', 'cosmetics', 'optician', 'perfumery', 'shoes']);
    const cands = z.buildings.filter((b) => !used.has(b) && (!(b as { pois?: { t: string }[] }).pois?.length || (L.swap && (b as { pois?: { t: string }[] }).pois?.length === 1 && SWAP.has((b as { pois?: { t: string }[] }).pois?.[0]?.t ?? ''))) && !(b as { lmk?: string }).lmk && !b.citytop && !b.hut && !b.foot
      && (b.cat === 'condo' || b.cat === 'office' || b.cat === 'generic' || b.cat === 'shop') && b.w * b.d >= L.min && b.w * b.d <= L.max && b.h >= 60)
      .map((b) => ({ b, f: (() => { const s0 = b.sign; if (!s0) b.sign = 'left'; const f = buildingFront(z, b); b.sign = s0; return f; })() }))
      .filter((x) => !!x.f && Math.hypot(x.f[0] - d0.i, x.f[1] - d0.j) > 10)
      .sort((a, b) => Math.hypot(a.f![0] - d0.i, a.f![1] - d0.j) - Math.hypot(b.f![0] - d0.i, b.f![1] - d0.j));
    const c = cands[L.tier === 0 ? 0 : Math.min(cands.length - 1, 2)];
    if (!c) continue;
    used.add(c.b);
    c.b.sign ??= 'left';
    c.b.lodge = L.tier;
    (c.b as { pois?: { t: string; n?: string; nko?: string; nth?: string; nen?: string }[] }).pois = [{ t: L.t, n: L.n, nko: L.nko, nth: L.nth, ...(L.nen ? { nen: L.nen } : {}) }];
  }
}
export function decodeZone(json: {
  id: string; W: number; H: number; codes: string; types: string[]; tiles: string;
  buildings: Building[]; props: Prop[]; lanes: Lane[]; door: { i: number; j: number }; spawn: { i: number; j: number }; attribution?: string;
  shop?: boolean; edges?: Zone['edges']; origin?: Zone['origin']; city?: Zone['city']; homeAlley?: Zone['homeAlley']; home?: Zone['home']; stations?: Zone['stations']; hk?: HkInfo; harbour?: HarbourInfo; paris?: Zone['paris']; ny?: Zone['ny'];
  sand?: [number, number, number][]; dubai?: DubaiInfo; baba?: BabaInfo;
}): Zone {
  const map = new Uint8Array(128);
  for (let k = 0; k < json.codes.length; k++) map[json.codes.charCodeAt(k)] = TI[json.types[k] as TileType] ?? 0;
  const tiles = new Uint8Array(json.W * json.H);
  for (let k = 0; k < tiles.length; k++) tiles[k] = map[json.tiles.charCodeAt(k)];
  const lanes = widenMainWalks(tiles, json.W, json.H, json.lanes, json.buildings);
  treesOffWalls(tiles, json.W, json.H, json.buildings, json.props); // 228차: 건물 벽에 붙은 나무를 떼어 놓는다 (모든 도시)
  if (json.city === 'seoul') for (const b of json.buildings) if (!b.hut && b.cat !== 'home' && b.cat !== 'ujusae') b.kr = 1; // 57차
  if (json.city === 'seoul' && json.homeAlley) oldTown(tiles, json.W, json.H, json.buildings); // 114차 달동네 곁은 낮은 빌라
  if (json.city === 'hk') for (const b of json.buildings) b.zh = 1; // 113차
  if (json.city === 'nyc') for (const b of json.buildings) if (b.cat !== 'ujusae' && b.cat !== 'foodtruck') b.ny = 1; // 187차 뉴욕 건물
  if (json.city === 'nyc') placeFoodTrucks(tiles, json.W, json.H, json.buildings, json.props, lanes, json.ny, json.edges); // 198차
  if (json.city === 'paris') { for (const b of json.buildings) if (!(b as { lmk?: string }).lmk) b.fr = 1; parisCorners(json.buildings, json.W, json.H); } // 160차 오스만 양식 · 164차 둥근 모서리 · 유리 건물
  const fz = finalize({ id: json.id, W: json.W, H: json.H, tiles, buildings: json.buildings, props: json.props, lanes, door: json.door, spawn: json.spawn, attribution: json.attribution, shop: json.shop ?? true, edges: json.edges, origin: json.origin, city: json.city, homeAlley: json.homeAlley, home: json.home, stations: json.stations, hk: json.hk, harbour: json.harbour, paris: json.paris, ny: json.ny });
  if (json.dubai) { fz.dubai = json.dubai; const sd = new Set<number>(); for (const [j, a, b] of json.sand ?? []) for (let i = a; i <= b; i++) sd.add(j * json.W + i); fz.sand = sd; } // 230차 두바이
  if (json.baba) { fz.baba = json.baba; for (const [l, o] of [[json.baba.soup, 4], [json.baba.fish, 5]] as [[number, number, number][], number][]) for (const [i, j] of l) { const p = fz.props.find((q) => q.i === i && q.j === j && (q.kind as string) === 'ecumb'); if (p) p.o = o; } for (const b of fz.buildings) if (!(b as { lmk?: string }).lmk && b.cat !== 'ujusae' && !b.hut) b.ec = 1; } // 311차 바바오요: 파스텔 벽 · 1층 회랑 기둥 · 함석지붕
  addTrainHalls(fz); // 259차: 도시마다 단련장 (헬스장 · 복싱클럽 · 그 나라의 무술 도장)
  gymSigns(fz); // 228차: 간판 없던 헬스장 · 도장에 간판
  addLodges(fz); // 198차: 도시에 없던 숙소 등급을 연다 (홍콩 중급 · 저렴 · 파리 고급 · 중급)
  if (json.city || json.id.startsWith('bkk')) passDoors(fz); // 204차 뒤쪽 문을 보이는 곳으로 (파리는 그 안에서 parisDoors 도 · 174차)
  return fz;
}

/**
 * 259차 단련장: 지도(OSM)에 헬스장이 둘셋뿐이고 무술 도장 · 복싱클럽은 거의 없었다 — 도시마다 헬스장 · 복싱클럽 · 그 나라의 무술 도장을 하나씩은 연다.
 * 방콕 무에타이 · 서울 태권도 · 홍콩 영춘권 · 파리 사바트(프랑스식 발 권투). 뉴욕 · 두바이는 헬스장 · 복싱클럽만.
 * 이름은 지어낸 것 (실제 상호 아님). 빈 사무 · 상가 건물(대표 가게가 없는 · 파리는 흔한 업종 하나뿐인) 가운데 문 앞이 길에 닿는 곳을 고른다.
 * 이름에 'boxing'이 든 지도의 체육관(뉴욕)도 복싱클럽으로 친다.
 */
type HallAdd = { hall: 'gym' | 'boxing' | 'dojo'; n: string; nko: string; nth: string; nen?: string; min: number; max: number; swap?: boolean; far?: number };
const TRAIN_ADD: Record<string, HallAdd[]> = {
  'bkk-phromphong': [{ hall: 'dojo', n: 'ค่ายมวยศิษย์ช้างเผือก White Elephant Muay Thai Camp', nen: 'White Elephant Muay Thai Camp', nko: '흰코끼리 무에타이 캠프', nth: 'ค่ายมวยศิษย์ช้างเผือก', min: 24, max: 160 }],
  'bkk-soi20-33': [{ hall: 'dojo', n: 'ค่ายมวยเพชรนาคา Naga Muay Thai Gym', nen: 'Naga Muay Thai Gym', nko: '페치나가 무에타이 짐', nth: 'ค่ายมวยเพชรนาคา', min: 24, max: 160 }],
  'bkk-soi8-17': [{ hall: 'boxing', n: 'Iron Glove Boxing Club', nko: '아이언 글러브 복싱클럽', nth: 'ไอรอนโกลฟ บ็อกซิ่งคลับ', min: 20, max: 160 }],
  'seoul-yeoksam': [{ hall: 'dojo', n: '청룡 태권도장', nen: 'Blue Dragon Taekwondo', nko: '청룡 태권도장', nth: 'สำนักเทควันโดมังกรฟ้า', min: 20, max: 200 }],
  'seoul-seocho': [{ hall: 'boxing', n: '철주먹 복싱클럽', nen: 'Iron Fist Boxing Club', nko: '철주먹 복싱클럽', nth: 'ไอรอนฟิสต์ บ็อกซิ่งคลับ', min: 20, max: 200 }],
  'seoul-renaissance': [{ hall: 'dojo', n: '한빛 태권도장', nen: 'Hanbit Taekwondo', nko: '한빛 태권도장', nth: 'สำนักเทควันโดฮันบิต', min: 20, max: 200 }],
  'hk-causeway': [
    { hall: 'gym', n: '鐵港健身室 Iron Harbour Gym', nen: 'Iron Harbour Gym', nko: '아이언 하버 짐', nth: 'ยิมไอรอนฮาร์เบอร์', min: 20, max: 200 },
    { hall: 'dojo', n: '玉鶴詠春館 Jade Crane Wing Chun', nen: 'Jade Crane Wing Chun Kwoon', nko: '옥학 영춘권 무관', nth: 'สำนักหย่งชุนกระเรียนหยก', min: 16, max: 200 },
  ],
  'hk-harbour': [{ hall: 'boxing', n: '維港拳擊會 Harbourside Boxing Club', nen: 'Harbourside Boxing Club', nko: '하버사이드 복싱클럽', nth: 'ฮาร์เบอร์ไซด์ บ็อกซิ่งคลับ', min: 20, max: 200 }],
  'paris-champs': [
    { hall: 'gym', n: 'Salle Athéna', nko: '살 아테나 피트니스', nth: 'ฟิตเนสซาลอาเธนา', min: 20, max: 300, swap: true },
    { hall: 'boxing', n: 'Boxe Club du Faubourg', nko: '포부르 복싱클럽', nth: 'บ็อกซ์คลับดูโฟบูร์', min: 20, max: 300, swap: true },
    { hall: 'dojo', n: 'Savate Club des Lilas', nko: '릴라 사바트 클럽', nth: 'สโมสรซาวัตเดลิลา', min: 20, max: 300, swap: true },
  ],
  'dubai-marina': [{ hall: 'boxing', n: 'Dune Boxing Club', nko: '듄 복싱클럽', nth: 'ดูน บ็อกซิ่งคลับ', min: 20, max: 300 }],
  'baba-centro': [{ hall: 'gym', n: 'Gimnasio Brazo de Río', nko: '브라소 데 리오 헬스장', nth: 'ยิมบราโซ เด ริโอ', nen: 'Brazo de Río Gym', min: 16, max: 200 }, { hall: 'boxing', n: 'Club de Boxeo La Balsa', nko: '라 발사 복싱클럽', nth: 'ลา บัลซา บ็อกซิ่งคลับ', nen: 'La Balsa Boxing Club', min: 16, max: 200 }], // 311차
};
const HALL_POI: Record<HallAdd['hall'], string> = { gym: 'fitness_centre', boxing: 'fitness_centre', dojo: 'martial_arts' };
export function addTrainHalls(z: Zone) {
  if (z.interior) return;
  for (const b of z.buildings) { const p = (b as { pois?: { t: string; n?: string; nen?: string }[] }).pois?.[0]; if (p && GYM_KINDS.has(p.t) && /boxing|복싱|บ็อกซิ่ง|拳擊/i.test(`${p.n ?? ''} ${p.nen ?? ''}`)) b.train = 'boxing'; }
  const add = TRAIN_ADD[z.id];
  if (!add) return;
  const d0 = z.door, used = new Set<Building>();
  const SWAP = new Set(['clothes', 'cosmetics', 'optician', 'perfumery', 'shoes']);
  for (const H of add) {
    const cands = z.buildings.filter((b) => {
      const ps = (b as { pois?: { t: string }[] }).pois;
      if (used.has(b) || b.lodge !== undefined || b.rent || b.centraum || b.mafia || b.citytop || b.foot || (b as { lmk?: string }).lmk || b.hut || b.noDoor) return false;
      if (ps?.length && !(H.swap && ps.length === 1 && SWAP.has(ps[0].t))) return false;
      return (b.cat === 'condo' || b.cat === 'office' || b.cat === 'generic' || b.cat === 'shop') && b.w * b.d >= H.min && b.w * b.d <= H.max;
    })
      .map((b) => ({ b, f: (() => { const s0 = b.sign; if (!s0) b.sign = 'left'; const f = buildingFront(z, b); b.sign = s0; return f; })() }))
      .filter((x) => !!x.f && Math.hypot(x.f[0] - d0.i, x.f[1] - d0.j) > 12)
      .sort((a, b) => Math.hypot(a.f![0] - d0.i, a.f![1] - d0.j) - Math.hypot(b.f![0] - d0.i, b.f![1] - d0.j));
    const c = cands[Math.min(cands.length - 1, 1 + used.size * 2)]; // 우주새 곁에 몰리지 않게 둘째 · 넷째 …
    if (!c) continue;
    used.add(c.b);
    c.b.sign ??= 'left';
    (c.b as { pois?: { t: string; n?: string; nko?: string; nth?: string; nen?: string }[] }).pois = [{ t: HALL_POI[H.hall], n: H.n, nko: H.nko, nth: H.nth, ...(H.nen ? { nen: H.nen } : {}) }];
    if (H.hall === 'boxing') c.b.train = 'boxing';
  }
}
/** 228차 헬스장 · 도장의 간판: 45차부터 간판이 없어도 들어갈 수 있게 했지만, 간판을 달지 않아 어느 건물이 체육관인지 보이지 않았다 (방콕 · 서울 사무 빌딩 안의 헬스장).
 *  대표 가게가 체육관이고 간판이 없으면 길에 트인 면(남서 · 남동 중 더 트인 쪽)에 단다 — 뉴욕 nySigns 와 같은 셈 */
const GYM_KINDS = new Set(['fitness_centre', 'fitness_center', 'sports_centre', 'gym', 'dojo', 'martial_arts']);
function gymSigns(z: Zone) {
  const occ = new Set<number>(); for (const o of z.buildings) for (let j = o.j0; j < o.j0 + o.d; j++) for (let i = o.i0; i < o.i0 + o.w; i++) occ.add(i * 4096 + j);
  const sc = (i: number, j: number) => (occ.has(i * 4096 + j) ? 0 : walkable(z, i, j) ? 2 : 1);
  for (const b of z.buildings) {
    const p = (b as { pois?: { t: string }[] }).pois?.[0];
    if (!p || !GYM_KINDS.has(p.t) || b.sign || b.citytop || b.foot || b.mafia) continue;
    let l = 0, r = 0;
    for (let i = b.i0; i < b.i0 + b.w; i++) l += sc(i, b.j0 + b.d);
    for (let j = b.j0; j < b.j0 + b.d; j++) r += sc(b.i0 + b.w, j);
    if (!l && !r) continue;
    b.sign = l > r || (l === r && b.w >= b.d) ? 'left' : 'right';
  }
}

/** 228차 건물에 붙은 나무: 줄기가 건물 발자국에서 1.6칸 안이면 수관이 벽을 덮어 벽에 매달린 듯 보였다 (뉴욕 공원 곁 · 서울 · 홍콩 가로수).
 *  3칸 안의 빈 공원 · 보도 · 빈터 중 건물에서 1.6칸 넘게 떨어진 가장 가까운 칸으로 옮기고, 그런 칸이 없으면 뺀다 */
const TREE_KINDS = new Set(['tree', 'treefr']);
const TREE_GAP = 1.6;
function treesOffWalls(tiles: Uint8Array, W: number, H: number, bs: Building[], props: Prop[]) {
  const gap = (i: number, j: number) => { let d = 99; for (const b of bs) { const cx = i + 0.5, cy = j + 0.5; d = Math.min(d, Math.max(Math.max(b.i0 - cx, 0, cx - (b.i0 + b.w)), Math.max(b.j0 - cy, 0, cy - (b.j0 + b.d)))); if (d < TREE_GAP) break; } return d; };
  const ok = new Set([TI.park, TI.walk, TI.lot]);
  const taken = new Set(props.map((q) => q.j * W + q.i));
  for (let k = props.length - 1; k >= 0; k--) {
    const p = props[k];
    if (!TREE_KINDS.has(p.kind as string) || gap(p.i, p.j) >= TREE_GAP) continue;
    let best: [number, number] | null = null, bd = 99;
    for (let dj = -3; dj <= 3; dj++) for (let di = -3; di <= 3; di++) {
      const i = p.i + di, j = p.j + dj, d = Math.hypot(di, dj);
      if (d >= bd || i < 1 || j < 1 || i >= W - 1 || j >= H - 1 || !ok.has(tiles[j * W + i]) || taken.has(j * W + i) || gap(i, j) < TREE_GAP) continue;
      best = [i, j]; bd = d;
    }
    taken.delete(p.j * W + p.i);
    if (best) { p.i = best[0]; p.j = best[1]; taken.add(best[1] * W + best[0]); } else props.splice(k, 1);
  }
}

/** 203차: 문 앞 칸이 붙은 앞 면의 칸 (파리 parisDoors 와 같은 셈 — 바로 앞이 막혀 한 칸 더 나간 칸도) · 뒤쪽 두 면이면 null */
export function doorBay(z: Zone, b: Building): ['L' | 'R', number] | null {
  if (b.doorOwn) return b.doorOwn; // 204차
  if (b.viaSpot) return null; // 204차: 문은 앞 건물의 통로에
  const f = buildingFront(z, b);
  if (!f) return null;
  if ((f[1] === b.j0 + b.d || f[1] === b.j0 + b.d + 1) && f[0] >= b.i0 && f[0] < b.i0 + b.w) return ['L', f[0] - b.i0];
  if ((f[0] === b.i0 + b.w || f[0] === b.i0 + b.w + 1) && f[1] >= b.j0 && f[1] < b.j0 + b.d) return ['R', f[1] - b.j0];
  return null;
}
/** 204차: 뒤쪽 두 면(화면에 안 보이는 면)으로만 드나들던 이름 있는 건물의 문을 보이는 곳으로 옮긴다.
 *  1) 내 보이는 면 바로 앞이 소품(벤치 · 자판기 등)으로 막혔으면 그 한 칸 너머를 문 앞으로 — 문은 내 면에.
 *  2) 보이는 두 면이 앞 건물에 딱 붙었으면 앞 건물(그 앞 건물까지 3겹)의 보이는 면에 통로 문을 내고 그 앞 칸을 문 앞으로 — 도심의 안쪽 건물로 들어가는 통로처럼.
 *  가까운 칸(내 바닥에서 걸음 수) · 겹이 얕은 쪽 · 그 면 가운데 쪽을 고른다. 6칸보다 멀면 옮기지 않는다 (예전처럼 뒤쪽 문).
 *  다른 건물의 문 앞 칸과 겹치지 않게. 소품이 놓인 뒤 world 가 한 번 더 부른다 (그때 맞춰 다시 고른다). */
export function passDoors(z: Zone) {
  const W = z.W, H = z.H;
  for (const b of z.buildings) { delete b.frontAt; delete b.viaSpot; delete b.doorsX; delete b.doorOwn; delete b.door; } // b.door(그림의 현관 칸)도 새 문 앞으로 다시 (world 가 그릴 때 doorBay 로)
  if (z.city === 'paris') parisDoors(z);
  const owner = new Int32Array(W * H).fill(-1);
  z.buildings.forEach((b, k) => { if (b.foot) return; for (let j = Math.max(0, b.j0); j < Math.min(H, b.j0 + b.d); j++) for (let i = Math.max(0, b.i0); i < Math.min(W, b.i0 + b.w); i++) owner[j * W + i] = k; });
  const fronts = z.buildings.map((b) => buildingFront(z, b));
  const used = new Set<number>(); for (const f of fronts) if (f) used.add(f[1] * W + f[0]);
  const onFace = (b: Building, f: [number, number]) => ((f[1] === b.j0 + b.d || f[1] === b.j0 + b.d + 1) && f[0] >= b.i0 && f[0] < b.i0 + b.w) || ((f[0] === b.i0 + b.w || f[0] === b.i0 + b.w + 1) && f[1] >= b.j0 && f[1] < b.j0 + b.d);
  const named = (b: Building) => !!b.sign || !!b.citytop || !!(b as { pois?: unknown[] }).pois?.length;
  const hostOk = (b: Building) => !b.foot && b.cat !== 'ujusae' && !(b as { lmk?: string }).lmk && !b.hut && !b.noDoor; // 205차: 파리 유리 건물도 (통로 문을 그린다)
  const pocket = pocketMask(z); // 205차: 갇힌 틈(나중에 막힌다)은 문 앞으로 고르지 않는다
  const free = (i: number, j: number) => walkable(z, i, j) && !used.has(j * W + i) && !pocket?.[j * W + i];
  const propOnly = (i: number, j: number) => i >= 0 && j >= 0 && i < W && j < H && owner[j * W + i] < 0 && !['block', 'void', 'water', 'hill'].includes(tileAt(z, i, j)); // 건물 · 물 · 지도 밖이 아닌 칸 (막혔다면 소품)
  // 보이는 두 면의 칸: [면, 몇째 칸, 바로 앞 칸 i, j, 바깥쪽 한 걸음 di, dj]
  const faces = (b: Building) => { const r: ['L' | 'R', number, number, number, number, number][] = []; for (let i = b.i0; i < b.i0 + b.w; i++) r.push(['L', i - b.i0, i, b.j0 + b.d, 0, 1]); for (let j = b.j0; j < b.j0 + b.d; j++) r.push(['R', j - b.j0, b.i0 + b.w, j, 1, 0]); return r; };
  const spotOf = (h: Building, face: 'L' | 'R', bay: number): [number, number] => face === 'L' ? [h.i0 + bay + 0.5, h.j0 + h.d] : [h.i0 + h.w, h.j0 + bay + 0.5];
  const own: [Building, 'L' | 'R', number][] = [];
  z.buildings.forEach((a, ka) => {
    const f = fronts[ka];
    if (a.foot || a.cat === 'ujusae' || a.hut || a.noDoor || !named(a) || (a as { lmk?: string }).lmk) return;
    if (f && onFace(a, f)) return; // (문 앞 칸이 아예 없는 건물 — 사방이 막힌 — 도 통로를 찾는다 · 205차)
    const dist = (i: number, j: number) => Math.max(a.i0 - i, 0, i - (a.i0 + a.w - 1)) + Math.max(a.j0 - j, 0, j - (a.j0 + a.d - 1));
    let best: { s: number; host: number; face: 'L' | 'R'; bay: number; at: [number, number] } | null = null;
    const offer = (s: number, host: number, face: 'L' | 'R', bay: number, at: [number, number]) => { if (!best || s < best.s) best = { s, host, face, bay, at }; };
    // 1) 내 면 — 바로 앞이 소품으로 막혔으면 그 너머(3칸까지) 첫 빈 칸
    for (const [face, bay, i, j, di, dj] of faces(a)) {
      for (let t = 0; t < 3; t++) {
        const x = i + di * t, y = j + dj * t;
        if (!propOnly(x, y)) break;
        if (t > 0 && free(x, y)) { offer(t * 0.6 + Math.abs(bay - (face === 'L' ? a.w : a.d) / 2) * 0.05, ka, face, bay, [x, y]); break; }
        if (!z.blocked[y * W + x]) break; // (t = 0 칸이 비었으면 buildingFront 가 이미 골랐다)
      }
    }
    // 2) 앞을 막은 건물 → 그 앞 건물 (4겹까지) — 그 건물의 보이는 면에 통로 문
    let ring = new Set<number>([ka]); const seen = new Set<number>([ka]);
    for (let depth = 1; depth <= 4; depth++) {
      const next = new Set<number>();
      for (const kb of ring) for (const [, , i, j] of faces(z.buildings[kb])) { if (i >= W || j >= H) continue; const o = owner[j * W + i]; if (o >= 0 && !seen.has(o)) { seen.add(o); next.add(o); } }
      for (const kh of next) {
        const h = z.buildings[kh];
        if (!hostOk(h)) continue;
        for (const [face, bay, i, j] of faces(h)) {
          if (i >= W || j >= H || !free(i, j)) continue;
          const d = dist(i, j);
          if (d > 12) continue; // 205차: 파리 15칸 깊이 건물 너머까지
          offer(1 + d + depth * 0.6 + Math.abs(bay - (face === 'L' ? h.w : h.d) / 2) * 0.05, kh, face, bay, [i, j]);
        }
      }
      if (best || !next.size) break; // 가장 얕은 겹에서 찾았으면 거기서
      ring = next;
    }
    if (!best) return;
    const bb = best as { s: number; host: number; face: 'L' | 'R'; bay: number; at: [number, number] };
    used.add(bb.at[1] * W + bb.at[0]);
    a.frontAt = bb.at;
    const h = z.buildings[bb.host];
    a.viaSpot = spotOf(h, bb.face, bb.bay);
    if (bb.host !== ka) (h.doorsX ??= []).push([bb.face, bb.bay]);
    else { a.doorOwn = [bb.face, bb.bay]; own.push([a, bb.face, bb.bay]); }
  });
  if (z.city === 'paris') { parisDoors(z); for (const [a, face, bay] of own) a.frDoor = [face, bay]; } // 옮긴 문 앞으로 frDoor 를 다시 (이웃 면에 낸 통로면 null)
}
/** 174차 파리: 건물마다 실제 문 앞 칸(buildingFront)이 앞 두 면 가운데 어디에 붙어 있는지 — 그 칸에만 문을 그린다 (뒤쪽 면이면 그림의 문 없음) */
export function parisDoors(z: Zone) {
  for (const b of z.buildings) {
    if (!b.fr || !b.sign) continue;
    const f = buildingFront(z, b);
    if (!f) { b.frDoor = null; continue; }
    if (f[1] === b.j0 + b.d && f[0] >= b.i0 && f[0] < b.i0 + b.w) b.frDoor = ['L', f[0] - b.i0];
    else if (f[0] === b.i0 + b.w && f[1] >= b.j0 && f[1] < b.j0 + b.d) b.frDoor = ['R', f[1] - b.j0];
    // 174차: 바로 앞 칸이 막혀 한 칸 더 나가 드나드는 건물 — 문은 그 칸을 마주한 벽에
    else if (f[1] === b.j0 + b.d + 1 && f[0] >= b.i0 && f[0] < b.i0 + b.w) b.frDoor = ['L', f[0] - b.i0];
    else if (f[0] === b.i0 + b.w + 1 && f[1] >= b.j0 && f[1] < b.j0 + b.d) b.frDoor = ['R', f[1] - b.j0];
    else b.frDoor = null; // 뒷면(보이지 않는 두 면)으로만 드나드는 건물: 그릴 문이 없다 — 문 아이콘은 실제 앞 칸에 (doorFaceAt)
  }
}
/** 164차 파리: 길모퉁이(앞 모서리 · 앞 · 옆 칸이 모두 빈) 건물은 모서리를 둥글게 · 큰 가게 건물 몇과 몰은 유리 외벽 */
function parisCorners(bs: Building[], W: number, H: number) {
  const occ = new Uint8Array(W * H);
  for (const b of bs) for (let j = Math.max(0, b.j0); j < Math.min(H, b.j0 + b.d); j++) for (let i = Math.max(0, b.i0); i < Math.min(W, b.i0 + b.w); i++) occ[j * W + i] = 1;
  const free = (i: number, j: number) => i < 0 || j < 0 || i >= W || j >= H || !occ[j * W + i];
  for (const b of bs) {
    if (!b.fr) continue;
    const p = (b as { pois?: { t: string }[] }).pois?.[0], riot = (b as { riot?: number }).riot;
    if (!riot && (p?.t === 'mall' || (b.cat === 'shop' && b.w * b.d >= 40 && (b.i0 * 7 + b.j0 * 13) % 10 < 1))) { b.glass = 1; continue; }
    const i1 = b.i0 + b.w, j1 = b.j0 + b.d;
    if (b.w >= 3 && b.d >= 3 && free(i1, j1) && free(i1, j1 - 1) && free(i1 - 1, j1)) b.rnd = 1;
  }
}

/**
 * 22차: 대로 보도 넓히기 — 실제보다 좁아 차가 사람 바로 옆을 스쳤다.
 * 칸마다(세로 줄) 보도↔보도 사이의 찻길 띠(8~26칸)를 찾아 가장 바깥 차로 한 줄씩을 보도로 바꾸고,
 * 그 줄을 달리던 차로는 지운다 (남은 찻길 위로만 차가 다닌다)
 */
function widenMainWalks(tiles: Uint8Array, W: number, H: number, lanes: Lane[], buildings: Building[] = []): Lane[] {
  const R = TI.road, M = TI.median, C = TI.cross, WK = TI.walk, LOT = TI.lot;
  const isRoad = (v: number) => v === R || v === M || v === C;
  // 38차: 찻길 한가운데 섬처럼 떠 있는 작은 보도 조각(지도의 건널목 선이 계단처럼 남은 것)은 찻길로 — 서울 대로의 '깨진 그림'
  {
    const seen = new Uint8Array(W * H);
    for (let s0 = 0; s0 < W * H; s0++) {
      if (tiles[s0] !== WK || seen[s0]) continue;
      const comp: number[] = [s0]; seen[s0] = 1;
      let closed = true;
      for (let q = 0; q < comp.length; q++) {
        const k = comp[q], i = k % W, j = (k - i) / W;
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
          const ni = i + a, nj = j + b;
          if (ni < 0 || nj < 0 || ni >= W || nj >= H) { closed = false; continue; }
          const nk = nj * W + ni, v = tiles[nk];
          if (v === WK) { if (!seen[nk]) { seen[nk] = 1; comp.push(nk); } }
          else if (!isRoad(v)) closed = false;
        }
      }
      if (closed && comp.length <= 40) for (const k of comp) tiles[k] = R;
    }
  }
  for (let i = 0; i < W; i++) {
    let j = 0;
    while (j < H) {
      if (!isRoad(tiles[j * W + i])) { j++; continue; }
      const a = j;
      while (j < H && isRoad(tiles[j * W + i])) j++;
      const b = j - 1, len = b - a + 1;
      if (len < 8 || len > 26 || a < 1 || b >= H - 1) continue;
      if (tiles[(a - 1) * W + i] !== WK || tiles[(b + 1) * W + i] !== WK) continue;
      for (const r of [a, b]) if (tiles[r * W + i] === R || tiles[r * W + i] === C) tiles[r * W + i] = WK;
    }
  }
  // 38차: 세로·비스듬한 대로(아속 몬뜨리 · 강남대로)도 — 줄마다(가로) 찻길 띠의 가장 바깥 한 칸씩을 보도로
  for (let j = 0; j < H; j++) {
    let i = 0;
    while (i < W) {
      if (!isRoad(tiles[j * W + i])) { i++; continue; }
      const a = i;
      while (i < W && isRoad(tiles[j * W + i])) i++;
      const b = i - 1, len = b - a + 1;
      if (len < 8 || len > 26 || a < 1 || b >= W - 1) continue;
      if (tiles[j * W + a - 1] !== WK || tiles[j * W + b + 1] !== WK) continue;
      for (const c of [a, b]) if (tiles[j * W + c] === R || tiles[j * W + c] === C) tiles[j * W + c] = WK;
    }
  }
  // 38차: 연석 보도에서 건물 쪽 빈터(공터)로 두 칸까지 보도를 넓힌다 — 건물이 서 있는 칸은 건드리지 않는다
  const foot = new Uint8Array(W * H);
  for (const b of buildings) for (let j = Math.max(0, b.j0); j < Math.min(H, b.j0 + b.d); j++) for (let i = Math.max(0, b.i0); i < Math.min(W, b.i0 + b.w); i++) foot[j * W + i] = 1;
  const N4: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  let front: number[] = [];
  for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) {
    const k = j * W + i;
    if (tiles[k] === WK && N4.some(([a, b]) => isRoad(tiles[(j + b) * W + i + a]))) front.push(k);
  }
  for (let pass = 0; pass < 2; pass++) {
    const next: number[] = [];
    for (const k of front) {
      const i = k % W, j = (k - i) / W;
      for (const [a, b] of N4) {
        const ni = i + a, nj = j + b;
        if (ni < 1 || nj < 1 || ni >= W - 1 || nj >= H - 1) continue;
        const nk = nj * W + ni;
        if (tiles[nk] !== LOT || foot[nk]) continue;
        tiles[nk] = WK;
        next.push(nk);
      }
    }
    front = next;
  }
  // 차로: 아직 찻길인 구간만 남긴다 (6칸 이상)
  const out: Lane[] = [];
  for (const l of lanes) {
    let s = -1;
    for (let i = l.i0; i <= l.i1 + 1; i++) {
      const ok = i <= l.i1 && i >= 0 && i < W && isRoad(tiles[l.j * W + i]);
      if (ok && s < 0) s = i;
      if (!ok && s >= 0) { if (i - s >= 6) out.push({ ...l, i0: s, i1: i - 1 }); s = -1; }
    }
  }
  return out;
}

/** 수쿰빗 대로를 본뜬 시험 구역 (실제 지도를 불러오지 못할 때 쓴다) */
export function sukhumvitTestZone(): Zone {
  const W = 48, H = 40;
  const tiles = new Uint8Array(W * H).fill(TI.lot);
  const set = (i: number, j: number, t: TileType) => { if (i >= 0 && j >= 0 && i < W && j < H) tiles[j * W + i] = TI[t]; };
  for (let i = 0; i < W; i++) {
    set(i, 15, 'walk'); set(i, 16, 'walk');
    for (const j of [17, 18, 19, 21, 22, 23]) set(i, j, 'road');
    set(i, 20, 'median');
    set(i, 24, 'walk'); set(i, 25, 'walk');
  }
  for (const i of [20, 21]) for (let j = 17; j <= 23; j++) set(i, j, 'cross');
  for (let j = 0; j <= 14; j++) for (const i of [12, 13, 14]) set(i, j, 'soi');
  for (let j = 26; j < H; j++) for (const i of [30, 31, 32]) set(i, j, 'soi');
  const buildings: Building[] = [];
  const B = (i0: number, j0: number, w: number, d: number, h: number, cat: Category, color: string, sign?: 'left' | 'right') => {
    buildings.push({ i0, j0, w, d, h, cat, color, sign });
    for (let j = j0; j < j0 + d; j++) for (let i = i0; i < i0 + w; i++) set(i, j, 'block');
  };
  B(0, 10, 6, 5, 70, 'convenience', '#c9c3b5', 'left');
  B(6, 10, 6, 5, 96, 'pharmacy', '#b8c4c2', 'left');
  B(15, 13, 2, 2, 58, 'ujusae', '#4a3527', 'left');
  B(18, 10, 6, 5, 84, 'restaurant', '#c7a88a', 'left');
  B(24, 10, 6, 5, 112, 'cafe', '#9aa59a', 'left');
  B(30, 9, 8, 6, 190, 'office', '#8c97a6', 'left');
  B(38, 10, 6, 5, 70, 'convenience', '#c9c3b5', 'left');
  B(44, 10, 4, 5, 92, 'laundry', '#b5aab8', 'left');
  B(0, 3, 6, 6, 160, 'condo', '#a39e94');
  B(6, 2, 6, 7, 210, 'condo', '#9c958c');
  B(15, 2, 7, 8, 150, 'condo', '#a7a196');
  B(22, 2, 8, 7, 240, 'office', '#7f8a99');
  B(31, 1, 8, 7, 170, 'condo', '#a39e94');
  B(39, 2, 9, 7, 130, 'condo', '#aaa39a');
  B(0, 27, 7, 6, 90, 'condo', '#a8a196');
  B(8, 27, 6, 5, 76, 'restaurant', '#c3a487');
  B(15, 27, 6, 6, 120, 'office', '#8995a3');
  B(23, 27, 7, 5, 80, 'pharmacy', '#b8c4c2', 'right');
  B(23, 33, 7, 6, 140, 'condo', '#a49d92');
  B(33, 27, 6, 5, 66, 'cafe', '#9aa59a');
  B(40, 27, 8, 7, 180, 'condo', '#9e978d');
  const props: Prop[] = [];
  for (let i = 2; i < W; i += 8) props.push({ i, j: 20, kind: 'pillar' });
  for (let i = 3; i < W; i += 6) if (i !== 21) { props.push({ i, j: 16, kind: i % 12 === 3 ? 'lamp' : 'tree' }); props.push({ i: i + 2, j: 24, kind: i % 12 === 3 ? 'tree' : 'lamp' }); }
  props.push({ i: 11, j: 15, kind: 'cart' });
  // 태국은 좌측통행: 북쪽 차선이 +i, 남쪽 차선이 −i
  const lanes: Lane[] = [
    ...[17, 18, 19].map((j): Lane => ({ j, i0: 0, i1: W - 1, dir: 1 })),
    ...[21, 22, 23].map((j): Lane => ({ j, i0: 0, i1: W - 1, dir: -1 })),
  ];
  return finalize({ id: 'bkk-sukhumvit-test', W, H, tiles, buildings, props, lanes, door: { i: 16, j: 15 }, spawn: { i: 16, j: 15 } });
}

export function walkable(z: Zone, i: number, j: number): boolean { return walkableTile(z, i, j); }
function walkableTile(z: Zone, i: number, j: number): boolean {
  return i >= 0 && j >= 0 && i < z.W && j < z.H && !z.blocked[j * z.W + i];
}

/** 주변 반경 r 안의 걸을 수 있는 보도 타일 하나 */
export function randomWalkTileNear(z: Zone, i: number, j: number, r: number, prefer: TileType[] = ['walk', 'cross', 'park']): [number, number] | null {
  for (let n = 0; n < 60; n++) {
    const a = i + Math.round((Math.random() * 2 - 1) * r), b = j + Math.round((Math.random() * 2 - 1) * r);
    if (walkable(z, a, b) && prefer.includes(tileAt(z, a, b))) return [a, b];
  }
  return null;
}

const DIRS: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

/** 101차: 길 찾기 횟수 · 훑은 칸 (개발용 — 렉 원인 찾기) */
export const pathStats = { n: 0, cells: 0, fail: 0 };
/** 8방향 너비 우선 탐색 — 출발점과 목표를 감싼 상자 안에서만 찾는다 */
/**
 * 61차: 누른 자리(fx, fy — 칸 단위 실수)에 가장 가까이 '갈 수 있는' 칸까지의 길.
 * 누른 칸이 막혔거나 닿을 수 없는 곳이어도, 지금 선 자리보다 누른 곳에 더 가까워지는 칸으로만 간다 (뒤로 물러나지 않는다).
 * 지금 자리가 가장 가깝다면 null
 */
export function pathToward(z: Zone, si: number, sj: number, fx: number, fy: number, ok?: (i: number, j: number) => boolean, M = 14): [number, number][] | null {
  if (import.meta.env.DEV) pathStats.n++;
  const walkable = ok ? (_z: Zone, i: number, j: number) => ok(i, j) : walkableTile;
  const ti = Math.floor(fx), tj = Math.floor(fy);
  const x0 = Math.max(0, Math.min(si, ti) - M), y0 = Math.max(0, Math.min(sj, tj) - M);
  const x1 = Math.min(z.W - 1, Math.max(si, ti) + M), y1 = Math.min(z.H - 1, Math.max(sj, tj) + M);
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
  if (bw * bh > 200 * 200 || si < x0 || sj < y0 || si > x1 || sj > y1) return null;
  const prev = new Int32Array(bw * bh).fill(-2);
  const K = (i: number, j: number) => (j - y0) * bw + (i - x0);
  const q = new Int32Array(bw * bh);
  let head = 0, tail = 0;
  q[tail++] = K(si, sj); prev[K(si, sj)] = -1;
  const d2 = (i: number, j: number) => (i + 0.5 - fx) ** 2 + (j + 0.5 - fy) ** 2;
  let best = K(si, sj), bd = d2(si, sj) - 0.6; // 한 칸 남짓 더 가까워지지 않으면 움직이지 않는다
  while (head < tail) {
    const k = q[head++];
    if (import.meta.env.DEV) pathStats.cells++;
    const a = (k % bw) + x0, b = Math.floor(k / bw) + y0;
    const d = d2(a, b);
    if (d < bd) { bd = d; best = k; }
    for (const [da, db] of DIRS) {
      const na = a + da, nb = b + db;
      if (na < x0 || nb < y0 || na > x1 || nb > y1 || !walkable(z, na, nb)) continue;
      const nk = K(na, nb);
      if (prev[nk] !== -2) continue;
      if (da && db && (!cornerOk(z, walkable, a + da, b) || !cornerOk(z, walkable, a, b + db))) continue; // 139차: 나무 둘 사이 대각선 틈은 지나간다
      prev[nk] = k;
      q[tail++] = nk;
    }
  }
  if (best === K(si, sj)) return null;
  const path: [number, number][] = [];
  let c = best;
  while (prev[c] !== -1) { path.unshift([(c % bw) + x0, Math.floor(c / bw) + y0]); c = prev[c]; }
  return path;
}
/**
 * 61차 클릭 이동 공식: 누른 곳(fx, fy) 쪽으로 '직선으로' 간다.
 * 선을 따라 누른 곳에서부터 거꾸로 짚어 오며, 곧게 가는 거리의 1.45배(+2칸) 안에 닿는 가장 먼 칸까지 —
 * 가로등 · 화분 같은 작은 것은 살짝 돌아가고, 건물 · 벽처럼 크게 돌아야 하는 것 앞에서는 멈춘다 (뒤로 돌아 들어가지 않는다)
 */
export function pathStraight(z: Zone, si: number, sj: number, fx: number, fy: number, ok?: (i: number, j: number) => boolean, M = 10): [number, number][] | null {
  if (import.meta.env.DEV) pathStats.n++;
  const walkable = ok ? (_z: Zone, i: number, j: number) => ok(i, j) : walkableTile;
  const ti = Math.floor(fx), tj = Math.floor(fy);
  const x0 = Math.max(0, Math.min(si, ti) - M), y0 = Math.max(0, Math.min(sj, tj) - M);
  const x1 = Math.min(z.W - 1, Math.max(si, ti) + M), y1 = Math.min(z.H - 1, Math.max(sj, tj) + M);
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
  if (bw * bh > 200 * 200 || si < x0 || sj < y0 || si > x1 || sj > y1) return null;
  const prev = new Int32Array(bw * bh).fill(-2), dist = new Int32Array(bw * bh);
  const K = (i: number, j: number) => (j - y0) * bw + (i - x0);
  const q = new Int32Array(bw * bh);
  let head = 0, tail = 0;
  q[tail++] = K(si, sj); prev[K(si, sj)] = -1;
  while (head < tail) {
    const k = q[head++];
    if (import.meta.env.DEV) pathStats.cells++;
    const a = (k % bw) + x0, b = Math.floor(k / bw) + y0;
    for (const [da, db] of DIRS) {
      const na = a + da, nb = b + db;
      if (na < x0 || nb < y0 || na > x1 || nb > y1 || !walkable(z, na, nb)) continue;
      const nk = K(na, nb);
      if (prev[nk] !== -2) continue;
      if (da && db && (!cornerOk(z, walkable, a + da, b) || !cornerOk(z, walkable, a, b + db))) continue; // 139차: 나무 둘 사이 대각선 틈은 지나간다
      prev[nk] = k; dist[nk] = dist[k] + 1;
      q[tail++] = nk;
    }
  }
  const sx = si + 0.5, sy = sj + 0.5, L = Math.hypot(fx - sx, fy - sy);
  let best = -1;
  for (let d = L; d > 0.6; d -= 0.35) {
    const u = d / (L || 1), px = sx + (fx - sx) * u, py = sy + (fy - sy) * u;
    const a = Math.floor(px), b = Math.floor(py);
    if (a < x0 || b < y0 || a > x1 || b > y1) continue;
    const k = K(a, b);
    if (prev[k] === -2 || prev[k] === -1) continue;
    const cheb = Math.max(Math.abs(a - si), Math.abs(b - sj));
    if (dist[k] <= cheb * 1.45 + 2) { best = k; break; }
  }
  if (best < 0) return null;
  const path: [number, number][] = [];
  let c = best;
  while (prev[c] !== -1) { path.unshift([(c % bw) + x0, Math.floor(c / bw) + y0]); c = prev[c]; }
  return path;
}
export function findPath(z: Zone, si: number, sj: number, ti: number, tj: number, ok?: (i: number, j: number) => boolean, M = 14): [number, number][] | null {
  if (import.meta.env.DEV) pathStats.n++;
  const walkable = ok ? (_z: Zone, i: number, j: number) => ok(i, j) : walkableTile; // 50차: 지옥의 물 · 위험한 길을 피하거나 건너는 길 찾기
  if (!walkable(z, ti, tj)) return null;
  // 61차: M = 둘레 여유 칸. 내 캐릭터는 못 찾으면 더 넓게 한 번 더 찾는다 (블록을 크게 돌아가야 하는 가게 문)
  const x0 = Math.max(0, Math.min(si, ti) - M), y0 = Math.max(0, Math.min(sj, tj) - M);
  const x1 = Math.min(z.W - 1, Math.max(si, ti) + M), y1 = Math.min(z.H - 1, Math.max(sj, tj) + M);
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
  if (bw * bh > 200 * 200) return null;
  const prev = new Int32Array(bw * bh).fill(-2);
  const K = (i: number, j: number) => (j - y0) * bw + (i - x0);
  const q = new Int32Array(bw * bh);
  let head = 0, tail = 0;
  q[tail++] = K(si, sj);
  prev[K(si, sj)] = -1;
  while (head < tail) {
    const k = q[head++];
    if (import.meta.env.DEV) pathStats.cells++;
    const a = (k % bw) + x0, b = Math.floor(k / bw) + y0;
    if (a === ti && b === tj) {
      const path: [number, number][] = [];
      let c = k;
      while (prev[c] !== -1) { path.unshift([(c % bw) + x0, Math.floor(c / bw) + y0]); c = prev[c]; }
      return path;
    }
    for (const [da, db] of DIRS) {
      const na = a + da, nb = b + db;
      if (na < x0 || nb < y0 || na > x1 || nb > y1 || !walkable(z, na, nb)) continue;
      const nk = K(na, nb);
      if (prev[nk] !== -2) continue;
      if (da && db && (!cornerOk(z, walkable, a + da, b) || !cornerOk(z, walkable, a, b + db))) continue; // 139차: 나무 둘 사이 대각선 틈은 지나간다
      prev[nk] = k;
      q[tail++] = nk;
    }
  }
  return null;
}

/** 건물 앞 걸을 수 있는 칸 (간판 면 가운데 → 없으면 앞쪽 두 면 → 뒤쪽) — 가게 출입 · 89차 택시가 내려 주는 자리 */
export function buildingFront(z: Zone, b: Building): [number, number] | null {
  if (b.noDoor) return null; // 205차: 이웃 구역 건물 (문은 그 구역에)
  if (b.frontAt) return b.frontAt; // 204차: 보이는 곳으로 옮긴 문 (passDoors)
  const near = (spot: [number, number]) => [[0, 0], [0, 1], [1, 0], [-1, 0], [0, -1], [1, 1]].map(([a, c]) => [spot[0] + a, spot[1] + c] as [number, number]).find(([a, c]) => walkable(z, a, c)) ?? null;
  if (b.foot) { // 195차 다각형 바닥(쐐기 빌딩): 바닥과 맞닿은 걸을 수 있는 칸 중 화면 앞쪽 끝(뾰족한 코 앞)
    let best: [number, number] | null = null, bs = -1e9;
    for (let j = b.j0 - 1; j <= b.j0 + b.d; j++) for (let i = b.i0 - 1; i <= b.i0 + b.w; i++) {
      if (!walkable(z, i, j) || inFoot(b.foot, i + 0.5, j + 0.5)) continue;
      if (![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, c]) => inFoot(b.foot!, i + a + 0.5, j + c + 0.5))) continue;
      if (i + j > bs) { bs = i + j; best = [i, j]; }
    }
    if (best) return best;
  }
  if (b.mafia) return near([b.i0 + Math.floor(b.w / 2), b.j0 + b.d]); // 100차 간판 없는 사무실: 골목 쪽 철문
  if (b.sign) {
    const at = near(b.sign === 'right' ? [b.i0 + b.w, b.j0 + Math.floor(b.d / 2)] : [b.i0 + Math.floor(b.w / 2), b.j0 + b.d]);
    if (at) return at;
    // 128차: 간판 면 앞이 막혔으면(옆 건물 벽 · 담) 문이 아예 없던 것 — 역삼 · 선릉 우체국 같은 곳. 걸어 닿는 다른 둘레 칸을 문 앞으로
  }
  // 간판 없는 건물(사원 경내 등): 앞쪽 두 면 → 뒤쪽 두 면 순서로 걸을 수 있는 둘레 칸
  const ring: [number, number][] = [];
  for (let i = b.i0; i < b.i0 + b.w; i++) ring.push([i, b.j0 + b.d]);
  for (let j = b.j0; j < b.j0 + b.d; j++) ring.push([b.i0 + b.w, j]);
  for (let i = b.i0; i < b.i0 + b.w; i++) ring.push([i, b.j0 - 1]);
  for (let j = b.j0; j < b.j0 + b.d; j++) ring.push([b.i0 - 1, j]);
  const mid = (a: [number, number]) => Math.abs(a[0] - (b.i0 + b.w / 2)) + Math.abs(a[1] - (b.j0 + b.d / 2));
  const front = ring.slice(0, b.w + b.d).filter(([a, c]) => walkable(z, a, c)).sort((x, y) => mid(x) - mid(y));
  if (front.length) return front[0];
  return ring.find(([a, c]) => walkable(z, a, c)) ?? null;
}

/** 100차 도시마다 간판 없는 범죄조직 사무실 하나 (방콕 나나 북쪽 풀밭 뒷골목 · 서울 강남 우주새 뒷골목) — 바닥 사각형으로 찾는다. 성소 · 우체국 지정(designateWorship · designatePost)이 고르지 않는 건물 */
// 219차: 홍콩 코즈웨이베이 뒷골목 셔터 가게 · 뉴욕 레이디스 마일 회색 창고 · 파리(모든 건물에 간판이 있다 — 남쪽 뒷길의 작은 향수 가게 간판을 뗀다: 다섯째 1)
const MAFIA_OFFICES: Record<string, [number, number, number, number, number?]> = { 'bkk-nana': [111, 26, 4, 5], 'seoul-gangnam': [215, 247, 7, 7], 'hk-causeway': [31, 70, 3, 6], 'nyc-flatiron': [40, 31, 8, 3], 'paris-champs': [106, 97, 5, 5, 1], 'dubai-marina': [217, 14, 6, 6], 'baba-centro': [191, 61, 5, 3] }; // 231차: 두바이 마리나 북쪽 뒷길의 낮은 창고 (검은 장부회 — 모든 도시에 사무실)
/** 219차: 철문이 있는 구역 (관리자 순간이동 창) */
export const MAFIA_ZONES = Object.keys(MAFIA_OFFICES);
/** 318차 걸어서 이어진 구역들 (서 → 동 · 북 → 남) — 다른 구역에 있는 일의 길 안내가 먼저 건너갈 쪽 */
const ZONE_WE = [['bkk-nana', 'bkk-soi8-17', 'bkk-asok', 'bkk-soi20-33', 'bkk-phromphong'], ['seoul-seocho', 'seoul-gangnam', 'seoul-yeoksam', 'seoul-renaissance'], ['nyc-union', 'nyc-flatiron', 'nyc-madison']];
const ZONE_NS = [['hk-harbour', 'hk-causeway'], ['dubai-jbr', 'dubai-marina']];
/** from 에서 to 로 걸어가려면 이 구역의 어느 끝으로 나가야 하나 (걸어서 못 가면 null) */
export function zoneStep(from: string, to: string): 'w' | 'e' | 'n' | 's' | null {
  for (const l of ZONE_WE) { const a = l.indexOf(from), b = l.indexOf(to); if (a >= 0 && b >= 0 && a !== b) return b > a ? 'e' : 'w'; }
  for (const l of ZONE_NS) { const a = l.indexOf(from), b = l.indexOf(to); if (a >= 0 && b >= 0 && a !== b) return b > a ? 's' : 'n'; }
  return null;
}
export function designateMafia(z: { id: string; buildings: Building[] }) {
  const m = MAFIA_OFFICES[z.id];
  if (!m) return;
  const b = z.buildings.find((x) => x.i0 === m[0] && x.j0 === m[1] && x.w === m[2] && x.d === m[3]);
  if (b && m[4]) { delete b.sign; delete (b as { pois?: unknown }).pois; } // 간판을 뗀 가게
  if (b && !b.sign) b.mafia = true;
}
