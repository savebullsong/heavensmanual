// 우주새 상품: 소비품 · 무기 · 방어구 (브랜드 실명 없음, 가격은 바트)
import { GLOVE_TX, type GloveKind } from './glove346.ts';
import { food342 } from './foodicon342.ts'; // 342차
import { X334 } from './i334.ts'; // 334차 딤섬 게임의 이름
import { isAcc, accLine } from './acc322.ts'; // 322차 장신구
import { enhDef } from '../../../packages/shared/src/rules.ts';
import { Q308T } from './quest308.ts'; // 308차 할 일의 물건 한마디
import { X319Q } from './i319q.ts';
import { resLine, resOf } from './resist.ts'; // 330차 저항
import { weaponArt } from './weaponart.ts';
import { t, type Lang } from './i18n.ts';
import { X297, WAI_ATK } from './muay297.ts'; // 297차 무에타이 장비
import { ROUND_DMG, THROW_DMG, THROW_RAD } from '../../../packages/shared/src/rules.ts';

export type ItemCat = 'goods' | 'weapon' | 'armor';
export interface ItemDef {
  /** 346차 두 손에 끼는 무기: muay 밧줄 권갑(주먹 · 발차기) · box 권투 글러브(주먹만) — 셈은 glove346.ts · edge = 날붙이 약점도 본다 */ glove?: GloveKind; edge?: boolean;
  key: string;
  cat: ItemCat;
  price: number;
  heal?: number; // 체력 회복
  atk?: number; // 공격력
  def?: number; // 방어력
  /** 297차 무에타이 장비: 맨손일 때만 더해지는 공격력 (몽콘 · 쁘라찌앗) */
  fist?: number; /** 맨손일 때만 더해지는 치명타율(%) */ fistCrit?: number;
  /** 48차: 한 묶음에 든 화살 수 (화살은 생계형 — 큰 묶음으로 싸게) */
  qty?: number;
  note?: 'rope' | 'needsAmmo' | 'ammo' | 'needsArrows' | 'arrows' | 'fuel' | 'needsRifle' | 'rifleammo' | 'needsShell';
  /** 44차 화살 종류의 효과: pierce 꿰뚫기(층주·필드 보스·경비병에게 1.3배) · fire 불붙이기(3초 동안 타오른다) · slow 붙잡기(느려진다) · drain 거머리(준 피해의 2할을 되찾는다) */
  arrowFx?: 'pierce' | 'fire' | 'slow' | 'drain' | 'zap' /* 346차 구리선 화살: 전기 약점 · 351차 곁의 적에게 튄다 */;
  /** 26차: 쏘는 거리(칸, 없으면 5) · 쏘는 간격 배수 (저격총) */
  range?: number; rate?: number;
  /** 25차: 세계를 건너가도 봉인되지 않고 몸에 남는다 (마스크 팔이 소녀의 검은 마스크) */
  cross?: boolean;
  /** 107차 지니는 물건 (우주새 깃털): 버릴 수 없고 상점에 팔리지 않으며 쓰러져도 잃지 않는다 — 다른 영혼과 거래는 된다 */
  keep?: boolean;
  /** 308차 할 일(퀘스트)의 물건: 팔 · 버릴 · 맡길 · 거래할 수 없고 세계를 건너도 남는다 — 다시 태어나면 사라진다 (keep · cross 와 함께) */
  quest?: boolean;
  /** 25차: 쓴 세계(현실·지옥)에서 훔치기 확률이 오른다 (0.02 = 2%) */
  steal?: number;
  /** 54차 짐꾼 가방 · 리어카: 가지고 있으면 무게 한도가 는다 (리어카는 걸음이 조금 느려진다)
   *  279차: 가방은 여럿 지녀도 가장 큰 하나만 · 수레(cart)는 가방과 따로 하나 */
  carry?: number; slow?: number; cart?: boolean;
  name: Record<Lang, string>;
  store?: 'hvgrocer' /* 342차 천국의 식료품점 */ | 'jewel' | 'nation' | 'dumi' | 'clothes' | 'puppet' | 'antique' | 'maskgirl' | 'mart' | 'pharmacy' | 'food' | 'cafe' | 'talus' | 'hmeat' | 'tools' | 'dept' | 'hjunk' | 'htailor' | 'drop' | 'hwater' | 'chansaem' | 'hmed' | 'harms' | 'heaven' | 'yw' | 'craft' | 'grete' | 'clavis' | 'luka' | 'firefly' | 'star' | 'peddler' | 'gift' | 'smuggler' | 'dxgold' | 'dxperfume' | 'pgbag' | 'mafbag'; // 279차 pgbag: 경호 회사 테메나크의 전투 가방 · mafbag: 마피아 사무실의 가방 // 214차 gift: 어디서도 팔지 않고 사건으로만 받는다 (서큐버스의 레오타드) // 88차 peddler: 3층 잡상인만 (마늘 · 양파) // 59차: 그레테(염소대왕의 사냥총) · 클라비스(감옥문 열쇠) // 22차: 지옥 물장수 · 약장수 · 무기상 // drop = 어디서도 팔지 않는다 (괴물이 떨어뜨릴 뿐) // 우주새가 아니라 거리 가게(철물점·백화점) · 지옥 탈루스·고깃간·넝마장수에서 파는 것
  now?: boolean; // 가게에서 바로 먹는다 (가방에 넣지 않음)
  hell?: boolean; // 지옥의 우주새(황혼)에서만, 노전으로 판다
  /** 45차 천국의 물건: 천국(과 노을과의 지옥 정벌)에서만 쓴다 · 현실·지옥에서 팔리지 않는다 · 환생하면 사라진다 */
  heaven?: boolean;
  /** 45차: 무기의 쇠 빛 ('#쇠빛' 또는 '#쇠빛#나무빛') — 천국 무기는 흰 금빛 */
  wtint?: string;
  sprite?: string; // 몸에 그릴 때 쓰는 그림 (지옥 무기·방어구는 현실 그림을 빌려 쓴다)
  icon?: string; // 아이콘 그림 (없으면 key)
  two?: boolean; // 양손 무기: 두 손으로 내려찍는다 (느리지만 묵직하다)
  ranged?: boolean; // 멀리서 쏜다 (권총·활) — 민첩이 공격력에 더해진다
  /** 30차: 가방에서 '읽기' — diary = 가장 가까운 우주새로 (현실은 그 도시의 우주새 · 지옥은 그 층의 유황새) */
  /** 56차 옷 가게의 옷: 입으면 윗옷(구역 3) · 바지(구역 4) 색이 바뀐다 (방어력 없음 · 벗은 옷은 소지품으로) */
  clothes?: { part: 'top' | 'bottom'; col: string; /** 214차 한 벌로 다리까지 (레오타드의 스타킹) — 하의를 입으면 하의가 덮는다 */ legs?: string };
  /** 214차 여성 캐릭터만 입는다 */
  femOnly?: boolean;
  /** 214차 입으면 몸이 이 차림 (레오타드 몸 — 공단 윗몸 · 비치는 스타킹) */
  wearAs?: 'leotard';
  /** 214차 장비 활용: 입고 있으면 춤을 출 수 있다 */
  dance?: boolean;
  /** 104차 처음 차림 한 벌(환자복 · 앵무새 옷 · 우비): 상의 칸에 입으면 몸 전체가 그 차림 — 벗으면 평상복 */
  costume?: 'patient' | 'parrot' | 'raincoat';
  /** 98차 처음 옷 (새 생을 시작할 때 고르는 상의 · 하의) */
  starter?: boolean;
  use?: 'cloud' | 'tear' | 'diary' | 'marionette' | 'wear' | 'tame' | 'letter' | 'ethyla' | 'birdfeed' | 'throw' | 'scent' | 'hpharm' | 'dimsum'; // 332차 dimsum: 모라의 딤섬 (무엇이 들었는지 몰라 자동 회복 · 권속이 쓰지 않는다) // 246차 hpharm: 천국 은하 약국의 장난 약 // 230차 scent: 두바이 향 (쓰면 피로가 조금 풀린다) // 127차 birdfeed: 앵무새 먹이 (174차: 사람이 먹으면 값만큼 체력이 차고 머리 위로 하트) // 88차 ethyla: 순수한 에틸라 파우더 — 장비를 골라 뿌린다
  /** 88차: 근접 무기에 불이 붙어 있다 — 맞은 상대가 3초 동안 탄다 (노을의 냄비) */
  burn?: boolean;
  /** 342차: 전기가 흐르는 근접 무기 — 맞은 상대가 이 확률로 감전되어 2.5초 느려진다 */
  zap?: number;
  /** 88차: 세는 단위 (g = 그램 — 미정제 에틸라 파우더) */
  unit?: 'g'; // 79차 letter: 심연으로 보내는 편지 (체력 전부 · 하루 한 번) // 60차 tame: 길들이기 주문서 // 43차: 마리오네트 — 줄을 당기면 3분 동안 곁에서 함께 싸운다 (한 번에 하나)
  /** 100차 밀수품: 어느 세계에서 왔나 ('sm:키' — 현실 · 지옥 어디서든 쓴다, 천국에선 못 쓴다) */
  smug?: 'hell' | 'real';
  /** 30차 템브라 강화: '+n' 단계와 바탕 물건 (강화한 것은 'hsword+4' 같은 열쇠로 따로 쌓인다) */
  enh?: number; base?: string;
  /** 216차 생존 능력 (입고 있으면): 열기 피해 −N · 15층 갈증 금이 번지는 시간 +N · 열병 · 중독에 걸릴 확률 −N · 달릴 때 체력 소모 −N */
  heatRes?: number; thirstSlow?: number; sickRes?: number; runEff?: number;
  /** 330차 저항 (0~1 — resist.ts): burn 광열 · heat 내서 · cold 내한 · sick 질병 · inj 부상 · poison 독 · elec 전기(금속이 아닌 방어구의 2%와 따로) */
  res?: Partial<Record<'burn' | 'elec' | 'heat' | 'cold' | 'sick' | 'inj' | 'poison', number>>;
  /** 216차 치료: 부상을 N만큼 덜어 준다 (일반 음식으로는 낫지 않는다) · 열병 · 중독을 낫게 한다 · 오염된 물 (마시면 중독) */
  injHeal?: number; cure?: 'ill' | 'poison'; foul?: boolean;
  dr?: number; // 피해 감소 (17차: 방어력은 회피만 올린다. 피해를 줄이는 건 이 값이 있는 물건뿐)
  floor?: number; // 20차: 지옥 그 층의 괴물만 떨어뜨리는 고유 물건 (가게에서 팔지 않는다)
  /** 31차: 유황새(황혼)가 이 층들에서만 판다 (없으면 모든 층 — 기본적이거나 약한 공통 장비). 그 층 괴물도 가끔 떨어뜨린다 */
  sale?: number[];
  /** 35차: 내구도가 바닥나 박살난 무기 — 고칠 수 없고 싸게 팔기만 한다 */
  wreck?: boolean;
  reach?: number; // 35차: 채찍·창 — 근접 무기지만 이만큼 떨어져서 때린다 (칸)
  /** 40차: 긴 겉옷의 천 색 (같은 그림을 물건마다 다른 색으로) */
  tint?: string;
  /** 44차: 투구의 쇠 빛 (같은 모양 투구끼리도 다르게 — 늪 청동 · 그을린 검은 쇠) */
  metal?: string;
  /** 50차: 등에 두르는 것(망토·외투·판초·담요)과 장신구(반지·목걸이·귀걸이) — 몸에 그리지 않는 칸 */
  wear?: 'back' | 'ring' | 'neck' | 'ear' | 'wrist'; // 322차 손목: 장갑과 나눴다
  /** 50차 등 칸의 특수 기능: regen 싸우지 않을 때 체력이 더 빨리 · swift 걸음이 빠르다 · hazard 불길·용암·가시 피해가 줄어든다 · quiet 괴물이 늦게 알아챈다 (값은 비율) */
  cape?: { regen?: number; swift?: number; hazard?: number; quiet?: number; /** 141차 하르덴의 망토: 이 층까지는 층주를 쓰러뜨리지 않고도 · 경비병에게 말하지 않고도 오르내린다 */ gate?: number };
  bloodFloor?: number; // 22차: 물장수가 파는 '그 층 악마의 피' (그 층에서만 판다)
  /** 79차: 끼면 공격 간격이 이만큼 짧아진다 (0.02 = 공격 속도 2% ↑) */
  haste?: number;
  /** 79차: 강화 한 단계마다 방어력 대신 이만큼 쓰고 있을 때 가방 무게가 준다 (깃털 모자 −5) */
  enhW?: number;
  /** 79차: 하나만 지닐 수 있다 (사지도 · 받지도 · 거래하지도 못한다) */
  one?: boolean;
  /** 79차: 유황새 그 층 가게에서만 (괴물은 떨어뜨리지 않는다) */
  shopOnly?: boolean;
  /** 79차: 무게를 따로 정한 물건 */
  kg?: number;
  /** 127차: 이 도시의 우주새만 판다 (앵무새 먹이) */
  city?: 'bkk' | 'seoul' | 'hk' | 'paris' | 'nyc' | 'dubai' | 'baba';
  /** 146차: 지니면(장비하면) 치명타 확률이 이만큼 (퍼센트 포인트 — 1 = +1%) */
  crit?: number;
  /** 218차 총: 지옥에서 쏘는 유황 낙인 탄의 갈래(p 권총 · r 소총 · s 산탄) · 이 총이 받는 가장 높은 탄 단계 · 한 발 배수 · f 불(신호탄총) */
  gun?: { c: 'p' | 'r' | 's' | 'm'; t: number; m: number; f?: 'fire' }; // 219차 m: 화승총 납탄 (옛 총만의 탄)
  /** 218차 유황 낙인 탄 한 발 (가방에 낱발로 · 총에 저절로 들어간다): 갈래 · 단계 · holy 흐릿한 악마에게 1.5배 */
  rnd?: { c: 'p' | 'r' | 's' | 'm'; t: number; holy?: boolean };
  /** 218차 던지는 것 (지옥에서 · 장비 활용 · G): 불 · 파편 · 섬광 */
  thr?: 'fire' | 'frag' | 'flash';
  /** 218차 한 줌: 가방에 들어가면 낱개 n개로 풀린다 (성수탄 한 줌 → 성수탄 12발) */
  pack?: { k: string; n: number };
  /** 146차 쌍검: 두 손에 한 자루씩 — 방패를 들 수 없고, 번갈아 휘둘러 공격 간격이 0.78배 */
  dual?: boolean;
}

/**
 * 125차 방어력 사다리: 같은 칸(머리 · 몸 · 손 · 다리 · 정강이 · 발 · 방패 · 등 · 목 · 귀 · 반지 · 속옷) · 같은 세계 안에서 값 순서로 한 단계 위는 방어 +1.
 * 맨 아래 물건의 값은 그대로 두고 그 위로 하나씩 (중간을 건너뛰지 않는다 — 층 · 물건을 더할 때 그 사이에 +1로 끼우면 된다).
 * 따로 두는 것: 특별한 힘이 주인인 물건(깃털 모자 · 멈춘 손목 시계 · 식탁보 치마 · 검은 마스크) · 별 세는 이의 선물(별밤 망토 · 별 부스러기 귀걸이 · 은하 목도리) ·
 * 현실의 겉옷(등 칸 · 0~2로 이미 고르다)과 치마. 현실 몸 칸은 보호구 줄(보호 재킷 → 특수부대 방호복)과 옷 줄(우비 → 가죽 롱코트)을 따로 센다
 */
/** 332차 모라의 딤섬: 셋 중 무엇인지는 아무도 모른다 */
export const DIMSUM_TX: Record<Lang, string> = { ko: '먹어 봐야 안다', th: 'ต้องกินดูถึงจะรู้', en: 'You find out by eating it' };
export const ITEMS: ItemDef[] = [
  // 56차 현실 옷 가게: 티셔츠 · 셔츠 · 바지 (입으면 몸에 보인다 · 방어력 없음)
  { key: 'tee_white', cat: 'goods', price: 199, clothes: { part: 'top', col: '#eeeae2' }, icon: 'tee', tint: '#eeeae2', store: 'clothes', name: { ko: '흰 면 티셔츠', th: 'เสื้อยืดคอตตอนสีขาว', en: 'White cotton T-shirt' } },
  { key: 'tee_black', cat: 'goods', price: 199, clothes: { part: 'top', col: '#1e1e22' }, icon: 'tee', tint: '#1e1e22', store: 'clothes', name: { ko: '검은 면 티셔츠', th: 'เสื้อยืดคอตตอนสีดำ', en: 'Black cotton T-shirt' } },
  { key: 'tee_red', cat: 'goods', price: 249, clothes: { part: 'top', col: '#b82a2a' }, icon: 'tee', tint: '#b82a2a', store: 'clothes', name: { ko: '빨간 티셔츠', th: 'เสื้อยืดสีแดง', en: 'Red T-shirt' } },
  { key: 'tee_navy', cat: 'goods', price: 249, clothes: { part: 'top', col: '#26345a' }, icon: 'tee', tint: '#26345a', store: 'clothes', name: { ko: '남색 티셔츠', th: 'เสื้อยืดสีกรมท่า', en: 'Navy T-shirt' } },
  { key: 'tee_mustard', cat: 'goods', price: 290, clothes: { part: 'top', col: '#c89a2a' }, icon: 'tee', tint: '#c89a2a', store: 'clothes', name: { ko: '겨자색 티셔츠', th: 'เสื้อยืดสีมัสตาร์ด', en: 'Mustard T-shirt' } },
  { key: 'tee_mint', cat: 'goods', price: 290, clothes: { part: 'top', col: '#8ad0b8' }, icon: 'tee', tint: '#8ad0b8', store: 'clothes', name: { ko: '민트 티셔츠', th: 'เสื้อยืดสีมิ้นต์', en: 'Mint T-shirt' } },
  { key: 'aloha', cat: 'goods', price: 590, clothes: { part: 'top', col: '#2a8a7a' }, icon: 'shirt', tint: '#2a8a7a', store: 'clothes', name: { ko: '꽃무늬 셔츠', th: 'เสื้อเชิ้ตลายดอก', en: 'Floral shirt' } },
  // 76차 상의 칸: 옷 가게 옷은 모두 상의 · 하의 칸에 낀다. 방어력이 조금 있는 상의 (리니지의 티셔츠 칸처럼 갑옷 밑에 입는다)
  { key: 'stabshirt', cat: 'armor', price: 6900, def: 2, store: 'dept', clothes: { part: 'top', col: '#2e3036' }, icon: 'tee', tint: '#2e3036', res: { inj: 0.12 }, name: { ko: '방검 이너 셔츠', th: 'เสื้อซับในกันแทง', en: 'Stab-proof undershirt' } },
  { key: 'jeans', cat: 'goods', price: 890, clothes: { part: 'bottom', col: '#36507a' }, icon: 'trousers', tint: '#36507a', store: 'clothes', name: { ko: '청바지', th: 'กางเกงยีนส์', en: 'Jeans' } },
  { key: 'slacks', cat: 'goods', price: 990, clothes: { part: 'bottom', col: '#1c1c20' }, icon: 'trousers', tint: '#1c1c20', store: 'clothes', name: { ko: '검은 슬랙스', th: 'กางเกงสแล็กสีดำ', en: 'Black slacks' } },
  { key: 'chinos', cat: 'goods', price: 790, clothes: { part: 'bottom', col: '#b8a07a' }, icon: 'trousers', tint: '#b8a07a', store: 'clothes', name: { ko: '베이지 면바지', th: 'กางเกงชิโน่สีเบจ', en: 'Beige chinos' } },
  { key: 'cargo', cat: 'goods', price: 690, clothes: { part: 'bottom', col: '#5a5a3a' }, icon: 'trousers', tint: '#5a5a3a', store: 'clothes', name: { ko: '카키 카고 바지', th: 'กางเกงคาร์โก้สีกากี', en: 'Khaki cargo pants' } },
  // 98차 처음 옷: 새 생을 시작할 때(게임 시작 · 환생) 고르는 상의 · 하의 — 방어력 0 · 어디서도 팔지 않는다 · 되팔면 ฿10
  // 104차 처음 차림 한 벌 — 상의 칸 하나로 (예전엔 몸에 붙은 차림이라 벗을 수도 팔 수도 없고, 상의 · 하의를 입고 벗을 때 엉켰다)
  { key: 'cos_patient', cat: 'goods', price: 20, store: 'drop', costume: 'patient', clothes: { part: 'top', col: '#d6d2c8' }, icon: 'gown', tint: '#c9d8de', name: { ko: '환자복', th: 'ชุดผู้ป่วย', en: 'Hospital gown' } },
  { key: 'cos_parrot', cat: 'goods', price: 120, store: 'drop', costume: 'parrot', clothes: { part: 'top', col: '#3aa84a' }, icon: 'parrotsuit', tint: '#3aa84a', name: { ko: '앵무새 옷', th: 'ชุดนกแก้ว', en: 'Parrot suit' } },
  { key: 'cos_raincoat', cat: 'goods', price: 40, store: 'drop', costume: 'raincoat', clothes: { part: 'top', col: '#e8c83a' }, icon: 'raincoatI', tint: '#e8c83a', name: { ko: '우비', th: 'เสื้อกันฝน', en: 'Raincoat' } },
  { key: 'st_tee_gray', cat: 'goods', price: 25, starter: true, store: 'drop', clothes: { part: 'top', col: '#8a8a8f' }, icon: 'tee', tint: '#8a8a8f', name: { ko: '회색 티셔츠', th: 'เสื้อยืดสีเทา', en: 'Gray T-shirt' } },
  { key: 'st_tee_cream', cat: 'goods', price: 25, starter: true, store: 'drop', clothes: { part: 'top', col: '#e4d6b8' }, icon: 'tee', tint: '#e4d6b8', name: { ko: '크림색 티셔츠', th: 'เสื้อยืดสีครีม', en: 'Cream T-shirt' } },
  { key: 'st_tee_olive', cat: 'goods', price: 25, starter: true, store: 'drop', clothes: { part: 'top', col: '#5c6a3c' }, icon: 'tee', tint: '#5c6a3c', name: { ko: '올리브색 티셔츠', th: 'เสื้อยืดสีเขียวมะกอก', en: 'Olive T-shirt' } },
  { key: 'st_shirt_white', cat: 'goods', price: 25, starter: true, store: 'drop', clothes: { part: 'top', col: '#f2f0ea' }, icon: 'oxford', tint: '#f2f0ea', name: { ko: '흰 셔츠', th: 'เสื้อเชิ้ตสีขาว', en: 'White shirt' } },
  { key: 'st_shirt_sky', cat: 'goods', price: 25, starter: true, store: 'drop', clothes: { part: 'top', col: '#8eb2d6' }, icon: 'oxford', tint: '#8eb2d6', name: { ko: '하늘색 셔츠', th: 'เสื้อเชิ้ตสีฟ้า', en: 'Sky-blue shirt' } },
  { key: 'st_blouse_rose', cat: 'goods', price: 25, starter: true, store: 'drop', clothes: { part: 'top', col: '#e2a6b4' }, icon: 'blouse', tint: '#e2a6b4', name: { ko: '분홍 블라우스', th: 'เสื้อเบลาส์สีชมพู', en: 'Pink blouse' } },
  { key: 'st_jeans_light', cat: 'goods', price: 25, starter: true, store: 'drop', clothes: { part: 'bottom', col: '#6f8db6' }, icon: 'trousers', tint: '#6f8db6', name: { ko: '연청바지', th: 'กางเกงยีนส์สีอ่อน', en: 'Light-wash jeans' } },
  { key: 'st_jeans_dark', cat: 'goods', price: 25, starter: true, store: 'drop', clothes: { part: 'bottom', col: '#24345a' }, icon: 'trousers', tint: '#24345a', name: { ko: '진청바지', th: 'กางเกงยีนส์สีเข้ม', en: 'Dark-wash jeans' } },
  { key: 'st_slacks_gray', cat: 'goods', price: 25, starter: true, store: 'drop', clothes: { part: 'bottom', col: '#55565d' }, icon: 'trousers', tint: '#55565d', name: { ko: '회색 슬랙스', th: 'กางเกงสแล็กสีเทา', en: 'Gray slacks' } },
  { key: 'st_pants_brown', cat: 'goods', price: 25, starter: true, store: 'drop', clothes: { part: 'bottom', col: '#6c4c32' }, icon: 'trousers', tint: '#6c4c32', name: { ko: '갈색 면바지', th: 'กางเกงผ้าฝ้ายสีน้ำตาล', en: 'Brown cotton trousers' } },
  // 치마는 몸에 치마 층을 입힌다 (79차 식탁보 치마의 몸 그림을 무늬 없이 한 빛으로 — 본색#줄 빛#허리 · 매듭 빛)
  { key: 'st_skirt_black', cat: 'armor', price: 25, def: 0, kg: 0.3, starter: true, store: 'drop', sprite: 'skirt', icon: 'skirt', tint: '#29272d', metal: '#29272d#1c1b1f', name: { ko: '검은 치마', th: 'กระโปรงสีดำ', en: 'Black skirt' } },
  { key: 'st_skirt_navy', cat: 'armor', price: 25, def: 0, kg: 0.3, starter: true, store: 'drop', sprite: 'skirt', icon: 'skirt', tint: '#2b3a62', metal: '#2b3a62#1e2846', name: { ko: '남색 치마', th: 'กระโปรงสีกรมท่า', en: 'Navy skirt' } },
  { key: 'st_skirt_denim', cat: 'armor', price: 25, def: 0, kg: 0.3, starter: true, store: 'drop', sprite: 'skirt', icon: 'skirt', tint: '#5874a0', metal: '#5874a0#3a5278', name: { ko: '청치마', th: 'กระโปรงยีนส์', en: 'Denim skirt' } },

  // 소비품
  { key: 'chips', cat: 'goods', price: 30, heal: 25, name: { ko: '감자칩', th: 'มันฝรั่งทอด', en: 'Potato chips' } },
  { key: 'bulgogichips', cat: 'goods', price: 3, heal: 35, store: 'talus', name: { ko: '불고기맛 과자', th: 'ขนมรสบุลโกกิ', en: 'Bulgogi-flavored snack' } }, // 탈루스가 노전 3닢에 판다
  { key: 'choco', cat: 'goods', price: 35, heal: 30, name: { ko: '초콜릿', th: 'ช็อกโกแลต', en: 'Chocolate' } },
  { key: 'cola', cat: 'goods', price: 17, heal: 15, name: { ko: '콜라', th: 'โคล่า', en: 'Cola' } },
  { key: 'water', cat: 'goods', price: 10, heal: 10, name: { ko: '물', th: 'น้ำเปล่า', en: 'Water' } },
  { key: 'rope', cat: 'goods', price: 120, note: 'rope', name: { ko: '밧줄', th: 'เชือก', en: 'Rope' } },
  { key: 'diary', cat: 'goods', price: 500, use: 'diary', name: { ko: '일기장', th: 'สมุดบันทึก', en: 'Diary' } }, // 30차: 읽으면 가까운 우주새로
  // 127차 앵무새 먹이: 우주새가 도시마다 하나씩 판다 — 방콕 해바라기씨 과자 ฿5 · 서울 고구마 ₩1,500 · 홍콩 완두콩 봉지 HK$6 (값은 바트 기준, 보일 때 그 도시 돈)
  //   앵무새에게 주면 예전 먹이 주기와 같다 (먹인 횟수 · 30분 수수료 할인 · 108 / 144번째 환영). 사람이 먹으면 머리 위로 하트만 뜬다
  //   174차: 사람이 먹어도 값만큼 체력이 찬다 (하트는 그대로 뜬다) · 파리 우주새는 사과를 판다 (사과는 하트 없이 체력만 — 앵무새도 받아먹는다)
  { key: 'pfeed_seeds', cat: 'goods', price: 5, heal: 5, use: 'birdfeed', city: 'bkk', kg: 0.05, name: { ko: '해바라기씨 과자', th: 'ขนมเมล็ดทานตะวัน', en: 'Sunflower seed snack' } },
  { key: 'pfeed_potato', cat: 'goods', price: 37.5, heal: 38, use: 'birdfeed', city: 'seoul', kg: 0.2, name: { ko: '고구마', th: 'มันเทศ', en: 'Sweet potato' } },
  { key: 'pfeed_peas', cat: 'goods', price: 27.3, heal: 27, use: 'birdfeed', city: 'hk', kg: 0.05, name: { ko: '완두콩 봉지', th: 'ถั่วลันเตาหนึ่งถุง', en: 'Bag of peas' } },
  { key: 'apple', cat: 'goods', price: 46, heal: 46, city: 'paris', kg: 0.2, name: { ko: '사과', th: 'แอปเปิล', en: 'Apple' } }, // 174차 파리 우주새 €1.20
  // 187차 뉴욕: 노점 손수레의 꿀땅콩 봉지($4 — 우주새도 판다 · 앵무새가 받아먹는다) · 베이글 · 핫도그
  { key: 'pfeed_nuts', cat: 'goods', price: 140, heal: 140, use: 'birdfeed', city: 'nyc', kg: 0.1, name: { ko: '꿀땅콩 봉지', th: 'ถั่วลิสงเคลือบน้ำผึ้งหนึ่งถุง', en: 'Bag of honey-coated peanuts' } },
  { key: 'bagel', cat: 'goods', price: 157.5, heal: 157, city: 'nyc', kg: 0.15, name: { ko: '크림치즈 베이글', th: 'เบเกิลครีมชีส', en: 'Bagel with cream cheese' } },
  { key: 'hotdog', cat: 'goods', price: 140, heal: 140, city: 'nyc', kg: 0.15, name: { ko: '노점 핫도그', th: 'ฮอทด็อกรถเข็น', en: 'Street-cart hot dog' } },
  // 230차 두바이: 대추야자 한 봉지(우주새 · 앵무새가 받아먹는다 · AED 12) · 루까이맛(대추 시럽을 끼얹은 튀김 경단 · AED 15)
  { key: 'pfeed_dates', cat: 'goods', price: 111, heal: 111, use: 'birdfeed', city: 'dubai', kg: 0.25, name: { ko: '대추야자 한 봉지', th: 'อินทผลัมหนึ่งถุง', en: 'Bag of dates' } },
  { key: 'luqaimat', cat: 'goods', price: 139, heal: 139, city: 'dubai', kg: 0.15, name: { ko: '루까이맛', th: 'ลูไกมัต', en: 'Luqaimat' } },
  // 230차 두바이 음식점 · 카페 (그 자리에서 먹는다 — 값은 DX_MENUS가 디르함으로)
  // 311차 바바오요: 강 도시의 끼니 (바나나 칩 · 엠파나다는 들고 다닌다 · 나머지는 그 자리에서)
  { key: 'pfeed_chifles', cat: 'goods', price: 88, heal: 88, use: 'birdfeed', city: 'baba', kg: 0.08, name: { ko: '치플레스(바나나 칩)', th: 'ชิเฟลส กล้วยฉาบ', en: 'Chifles (plantain chips)' } },
  { key: 'empverde', cat: 'goods', price: 95, heal: 95, city: 'baba', kg: 0.12, name: { ko: '초록 플랜틴 엠파나다', th: 'เอมปานาดากล้วยดิบ', en: 'Green plantain empanada' } },
  { key: 'encebollado', cat: 'goods', price: 105, heal: 210, store: 'food', now: true, name: { ko: '엔세보야도', th: 'เอนเซโบยาโด', en: 'Encebollado' } },
  { key: 'caldobagre', cat: 'goods', price: 90, heal: 190, store: 'food', now: true, name: { ko: '바그레 생선국', th: 'ซุปปลาบาเกร', en: 'Bagre fish soup' } },
  { key: 'bocachico', cat: 'goods', price: 140, heal: 240, store: 'food', now: true, name: { ko: '보카치코 숯불구이', th: 'ปลาโบกาชิโกย่างถ่าน', en: 'Char-grilled bocachico' } },
  { key: 'dicafrita', cat: 'goods', price: 88, heal: 140, store: 'food', now: true, name: { ko: '디카 튀김', th: 'ปลาดิกาทอด', en: 'Fried dica' } },
  { key: 'bolon', cat: 'goods', price: 70, heal: 150, store: 'food', now: true, name: { ko: '볼론 데 베르데', th: 'โบลอน เด แบร์เด', en: 'Bolón de verde' } },
  { key: 'salchipapa', cat: 'goods', price: 70, heal: 150, store: 'food', now: true, name: { ko: '살치파파', th: 'ซัลชีปาปา', en: 'Salchipapa' } },
  { key: 'aguacoco', cat: 'goods', price: 35, heal: 70, store: 'food', now: true, name: { ko: '코코넛 물', th: 'น้ำมะพร้าว', en: 'Coconut water' } },
  { key: 'shawarma', cat: 'goods', price: 75, heal: 160, store: 'food', now: true, name: { ko: '치킨 샤와르마', th: 'ชวาร์มาไก่', en: 'Chicken shawarma' } },
  { key: 'mandi', cat: 'goods', price: 230, heal: 260, store: 'food', now: true, name: { ko: '치킨 만디', th: 'ข้าวมันดีไก่', en: 'Chicken mandi' } },
  { key: 'machboos', cat: 'goods', price: 260, heal: 270, store: 'food', now: true, name: { ko: '생선 마치부스', th: 'ข้าวมัจบูสปลา', en: 'Fish machboos' } },
  { key: 'karak', cat: 'goods', price: 20, heal: 25, store: 'cafe', now: true, name: { ko: '카락 차이', th: 'ชาการัค', en: 'Karak chai' } },
  { key: 'gahwa', cat: 'goods', price: 90, heal: 40, store: 'cafe', now: true, name: { ko: '아랍 커피와 대추야자', th: 'กาแฟอาหรับกับอินทผลัม', en: 'Arabic coffee with dates' } },
  // 230차 두바이 향수 상인 (쓰면 향이 몸에 배어 피로가 조금 풀린다 · 값은 디르함으로 딱 떨어지게)
  { key: 'dxoud', cat: 'goods', price: 6_020, use: 'scent', store: 'dxperfume', kg: 0.05, name: { ko: '우드 오일 한 톨라', th: 'น้ำมันอู๊ดหนึ่งโตลา', en: 'Oud oil, one tola' } },
  { key: 'dxattar', cat: 'goods', price: 1_670, use: 'scent', store: 'dxperfume', kg: 0.03, name: { ko: '타이프 장미 아따르', th: 'อัตตาร์กุหลาบไตฟ์', en: 'Taif rose attar' } },
  { key: 'dxbakhoor', cat: 'goods', price: 880, use: 'scent', store: 'dxperfume', kg: 0.2, name: { ko: '바쿠르 향나무 상자', th: 'กล่องไม้หอมบาคูร์', en: 'Box of bakhoor' } },
  { key: 'dxmusk', cat: 'goods', price: 1_110, use: 'scent', store: 'dxperfume', kg: 0.04, name: { ko: '흰 머스크 오일', th: 'น้ำมันมัสก์ขาว', en: 'White musk oil' } },
  { key: 'bandage', cat: 'goods', price: 45, heal: 120, injHeal: 0.1, name: { ko: '붕대', th: 'ผ้าพันแผล', en: 'Bandage' } },
  // 무기 — 26차: 공격력은 좁은 폭(3~12)에 모으고(나중에 강화로 키운다), 값은 현실 값을 따른다. 파는 곳은 겹치지 않게 나눈다
  //  우주새: 식칼 · 단검 · 한손검 · 장검 · 대검 · 츠바이핸더 · 장인 장검 · 활 · 권총 · 저격총 셋
  //  잡화점·철물점(tools): 망치 · 낫 · 쇠파이프 · 쇠지렛대 · 삽 · 손도끼 · 파이프 렌치 · 마체테 · 볼트 커터 · 오함마 · 소방도끼
  //  백화점·쇼핑몰(dept): 나무·금속 야구방망이 / 편의점(mart): 장우산 / 기념품·골동품(antique): 글라디우스 · 해적검 · 세이버 · 레이피어 · 일본도 셋
  { key: 'knife', cat: 'weapon', price: 350, atk: 4, name: { ko: '식칼', th: 'มีดทำครัว', en: 'Kitchen knife' } },
  { key: 'umbrella', cat: 'weapon', price: 200, atk: 3, store: 'mart', name: { ko: '장우산', th: 'ร่มยาว', en: 'Long umbrella' } },
  { key: 'pipe', cat: 'weapon', price: 250, atk: 5, store: 'tools', name: { ko: '쇠파이프', th: 'ท่อเหล็ก', en: 'Steel pipe' } },
  { key: 'hammer', cat: 'weapon', price: 300, atk: 5, store: 'tools', name: { ko: '장도리', th: 'ค้อนหงอน', en: 'Claw hammer' } },
  { key: 'sickle', cat: 'weapon', price: 350, atk: 5, store: 'tools', name: { ko: '낫', th: 'เคียว', en: 'Sickle' } },
  { key: 'crowbar', cat: 'weapon', price: 500, atk: 5, store: 'tools', name: { ko: '쇠지렛대', th: 'ชะแลง', en: 'Crowbar' } },
  { key: 'shovel', cat: 'weapon', price: 500, atk: 5, store: 'tools', name: { ko: '삽', th: 'พลั่ว', en: 'Shovel' } },
  { key: 'hatchet', cat: 'weapon', price: 600, atk: 6, store: 'tools', name: { ko: '손도끼', th: 'ขวานมือ', en: 'Hatchet' } },
  { key: 'wrench', cat: 'weapon', price: 750, atk: 6, store: 'tools', name: { ko: '파이프 렌치', th: 'ประแจจับท่อ', en: 'Pipe wrench' } },
  { key: 'machete', cat: 'weapon', price: 900, atk: 6, store: 'tools', name: { ko: '마체테', th: 'มีดพร้า', en: 'Machete' } },
  { key: 'bat', cat: 'weapon', price: 800, atk: 6, store: 'dept', name: { ko: '나무 야구방망이', th: 'ไม้เบสบอลทำจากไม้', en: 'Wooden baseball bat' } },
  // 346차 권갑 · 글러브 (현실: 체육관 · 복싱장 · 도장에서 / 지옥: 8층 무에타이 영혼 · 층을 떠도는 복싱하는 영혼 / 비싼 것은 드랍)
  { key: 'ropewraps', cat: 'weapon', price: 2200, atk: 3, kg: 0.3, store: 'drop', glove: 'muay', sprite: 'ropewrap', icon: 'ropewrap', tint: '#d8c39a#efe2c2#8a7048', name: { ko: '무에타이 밧줄 권갑', th: 'คาดเชือก', en: 'Muay Thai rope wraps' } },
  { key: 'boxgloves', cat: 'weapon', price: 2600, atk: 3, kg: 0.6, store: 'drop', glove: 'box', sprite: 'boxmitt', icon: 'boxmitt', tint: '#b8262a#ece8de#7a1418', name: { ko: '권투 글러브', th: 'นวมชกมวย', en: 'Boxing gloves' } },
  { key: 'metalbat', cat: 'weapon', price: 1500, atk: 7, store: 'dept', name: { ko: '금속 야구방망이', th: 'ไม้เบสบอลโลหะ', en: 'Metal baseball bat' } },
  { key: 'dagger', cat: 'weapon', price: 2500, atk: 6, name: { ko: '단검', th: 'มีดสั้น', en: 'Dagger' } },
  { key: 'arming', cat: 'weapon', price: 6000, atk: 7, name: { ko: '한손검', th: 'ดาบมือเดียว', en: 'Arming sword' } }, // 20차: 방패와 함께
  { key: 'gladius', cat: 'weapon', price: 7000, atk: 7, store: 'antique', sprite: 'arming', icon: 'arming', name: { ko: '로마식 단검', th: 'ดาบกลาดิอุส', en: 'Gladius' } },
  { key: 'cutlass', cat: 'weapon', price: 8000, atk: 7, store: 'antique', sprite: 'saber', icon: 'saber', name: { ko: '해적검', th: 'ดาบโจรสลัด', en: 'Cutlass' } },
  { key: 'saber', cat: 'weapon', price: 10000, atk: 8, store: 'antique', name: { ko: '세이버', th: 'ดาบเซเบอร์', en: 'Saber' } },
  { key: 'rapier', cat: 'weapon', price: 15000, atk: 8, store: 'antique', name: { ko: '레이피어', th: 'ดาบเรเปียร์', en: 'Rapier' } },
  { key: 'sword', cat: 'weapon', price: 18000, atk: 8, name: { ko: '중세 장검', th: 'ดาบยาวยุคกลาง', en: 'Medieval longsword' } },
  { key: 'katana', cat: 'weapon', price: 20000, atk: 9, store: 'antique', name: { ko: '일본도 복제품', th: 'ดาบคาตานะจำลอง', en: 'Katana replica' } },
  { key: 'masterwork', cat: 'weapon', price: 100000, atk: 10, sprite: 'sword', icon: 'sword', name: { ko: '장인 제작 장검', th: 'ดาบยาวช่างฝีมือ', en: 'Masterwork longsword' } },
  { key: 'shinsakuto', cat: 'weapon', price: 200000, atk: 10, store: 'antique', sprite: 'katana', icon: 'katana', name: { ko: '장인 제작 일본도', th: 'ดาบญี่ปุ่นช่างฝีมือ', en: 'Shinsakutō' } },
  { key: 'nihonto', cat: 'weapon', price: 500000, atk: 10, store: 'antique', sprite: 'katana', icon: 'katana', name: { ko: '역사적 진품 일본도', th: 'ดาบญี่ปุ่นโบราณของแท้', en: 'Antique nihontō' } },
  // 양손 무기 (16차): 느리지만 묵직하다 (한 번에 1.35배, 1.6배 느리게)
  { key: 'boltcutter', cat: 'weapon', price: 1200, atk: 7, store: 'tools', two: true, name: { ko: '대형 볼트 커터', th: 'กรรไกรตัดเหล็กขนาดใหญ่', en: 'Large bolt cutters' } },
  { key: 'sledge', cat: 'weapon', price: 1500, atk: 8, store: 'tools', two: true, name: { ko: '오함마', th: 'ค้อนปอนด์', en: 'Sledgehammer' } },
  { key: 'fireaxe', cat: 'weapon', price: 2500, atk: 8, store: 'tools', two: true, name: { ko: '소방 도끼', th: 'ขวานดับเพลิง', en: 'Fire axe' } },
  { key: 'greatsword', cat: 'weapon', price: 30000, atk: 9, two: true, name: { ko: '대검', th: 'ดาบใหญ่', en: 'Greatsword' } },
  { key: 'zweihander', cat: 'weapon', price: 45000, atk: 9, two: true, sprite: 'greatsword', icon: 'greatsword', name: { ko: '츠바이핸더', th: 'ดาบสองมือซไวฮันเดอร์', en: 'Zweihänder' } },
  // 총 (우주새만): 권총 · 저격총 셋 — 공격력은 크게 다르지 않고, 저격총은 멀리서(8칸) 천천히 쏜다
  { key: 'pistol', cat: 'weapon', price: 68000, atk: 9, ranged: true, gun: { c: 'p', t: 1, m: 1 }, note: 'needsAmmo', name: { ko: '권총', th: 'ปืนพก', en: 'Pistol' } },
  { key: 'ammo', cat: 'weapon', price: 2400, note: 'ammo', name: { ko: '권총탄 12발', th: 'กระสุนปืนพก 12 นัด', en: 'Pistol rounds ×12' } },
  // 35차 현실 최고급 장비: 현실엔 강화가 없다 — 대신 값이 뛸수록 단계별로 강하다 (지옥 강화 +10을 덮을 만큼)
  { key: 'whip', cat: 'weapon', price: 3200, atk: 4, reach: 2.4, store: 'antique', name: { ko: '가죽 채찍', th: 'แส้หนัง', en: 'Leather bullwhip' } },
  { key: 'spear', cat: 'weapon', price: 28000, atk: 8, reach: 2.1, store: 'antique', name: { ko: '장창 복제품', th: 'หอกยาวจำลอง', en: 'Long spear replica' } },
  { key: 'damascus', cat: 'weapon', price: 120000, atk: 11, sprite: 'dagger', icon: 'dagger', store: 'dept', name: { ko: '다마스커스 단검', th: 'มีดดามัสกัส', en: 'Damascus dagger' } },
  { key: 'tomahawk', cat: 'weapon', price: 280000, atk: 12, sprite: 'hatchet', icon: 'hatchet', store: 'dept', name: { ko: '티타늄 전술 도끼', th: 'ขวานยุทธวิธีไทเทเนียม', en: 'Titanium tactical axe' } },
  { key: 'meisterblade', cat: 'weapon', price: 900000, atk: 13, sprite: 'katana', icon: 'katana', store: 'antique', name: { ko: '명장의 진검', th: 'ดาบจริงของปรมาจารย์', en: "Master smith's blade" } },
  { key: 'treasureblade', cat: 'weapon', price: 2500000, atk: 14, sprite: 'sword', icon: 'sword', store: 'antique', name: { ko: '국보급 고대검', th: 'ดาบโบราณระดับสมบัติชาติ', en: 'Ancient sword of national treasure quality' } },
  { key: 'meteorblade', cat: 'weapon', price: 6000000, atk: 16, sprite: 'sword', icon: 'sword', store: 'antique', name: { ko: '운석철 장검', th: 'ดาบยาวเหล็กอุกกาบาต', en: 'Meteoric-iron longsword' } },
  { key: 'legendblade', cat: 'weapon', price: 15000000, atk: 18, sprite: 'katana', icon: 'katana', store: 'antique', name: { ko: '전설의 명검', th: 'ดาบในตำนาน', en: 'Legendary blade' } },
  { key: 'skycleaver', cat: 'weapon', price: 40000000, atk: 20, sprite: 'greatsword', icon: 'greatsword', store: 'antique', name: { ko: '천하제일검', th: 'ดาบอันดับหนึ่งใต้หล้า', en: 'Peerless greatsword' } },
  { key: 'amrifle', cat: 'weapon', price: 2200000, atk: 14, ranged: true, gun: { c: 'r', t: 2, m: 3.6 }, note: 'needsRifle', range: 9.5, rate: 2.1, sprite: 'rifle', icon: 'rifle', name: { ko: '대물 저격총', th: 'ปืนซุ่มยิงต่อต้านยุทโธปกรณ์', en: 'Anti-materiel rifle' } },
  { key: 'sorifle', cat: 'weapon', price: 9000000, atk: 17, ranged: true, gun: { c: 'r', t: 2, m: 3.8 }, note: 'needsRifle', range: 10, rate: 1.8, sprite: 'rifle', icon: 'rifle', name: { ko: '특수작전 저격총', th: 'ปืนซุ่มยิงหน่วยรบพิเศษ', en: 'Special-ops sniper rifle' } },
  { key: 'rifle', cat: 'weapon', price: 100000, atk: 10, ranged: true, gun: { c: 'r', t: 1, m: 3 }, note: 'needsRifle', range: 8, rate: 1.9, name: { ko: '저격총', th: 'ปืนไรเฟิลซุ่มยิง', en: 'Sniper rifle' } },
  { key: 'milrifle', cat: 'weapon', price: 450000, atk: 11, ranged: true, gun: { c: 'r', t: 1, m: 3.2 }, note: 'needsRifle', range: 8.5, rate: 1.8, sprite: 'rifle', icon: 'rifle', name: { ko: '군용 저격총', th: 'ปืนซุ่มยิงทางทหาร', en: 'Military sniper rifle' } },
  { key: 'toprifle', cat: 'weapon', price: 800000, atk: 12, ranged: true, gun: { c: 'r', t: 2, m: 3.4 }, note: 'needsRifle', range: 9, rate: 1.7, sprite: 'rifle', icon: 'rifle', name: { ko: '최상급 저격총', th: 'ปืนซุ่มยิงชั้นยอด', en: 'Elite sniper rifle' } },
  { key: 'rifleammo', cat: 'weapon', price: 3000, note: 'rifleammo', name: { ko: '저격총탄 10발', th: 'กระสุนปืนซุ่มยิง 10 นัด', en: 'Sniper rifle rounds ×10' } },
  // 17차 활: 소리 없이 멀리서. 활과 화살이 공격력을 반씩 (민첩이 더해진다)
  // 59차 초보용 활: 아주 싸고 약하다 (사거리는 사냥 활과 같다) — 활을 처음 쥐는 영혼용
  { key: 'trainbow', cat: 'weapon', price: 290, atk: 1, ranged: true, note: 'needsArrows', sprite: 'bow', icon: 'bow', tint: '#c8aa62', name: { ko: '대나무 활', th: 'ธนูไม้ไผ่', en: 'Bamboo bow' } },
  { key: 'bow', cat: 'weapon', price: 2600, atk: 3, ranged: true, note: 'needsArrows', name: { ko: '사냥 활', th: 'ธนูล่าสัตว์', en: 'Hunting bow' } },
  { key: 'arrows', cat: 'weapon', price: 150, qty: 100, atk: 3, note: 'arrows', name: { ko: '화살 100대', th: 'ลูกธนู 100 ดอก', en: 'Arrows ×100' } },
  // 44차 화살 종류 (현실): 철갑 화살 · 불화살
  { key: 'steelarrows', cat: 'weapon', price: 600, qty: 100, atk: 6, note: 'arrows', arrowFx: 'pierce', icon: 'arrows', tint: '#9aa4b0', name: { ko: '철갑 화살 100대', th: 'ลูกธนูหัวเหล็ก 100 ดอก', en: 'Steel arrows ×100' } },
  { key: 'firearrows', cat: 'weapon', price: 1200, qty: 100, atk: 4, note: 'arrows', arrowFx: 'fire', icon: 'arrows', tint: '#ff6a1a', name: { ko: '불화살 100대', th: 'ลูกธนูไฟ 100 ดอก', en: 'Fire arrows ×100' } },
  // 방어구
  { key: 'helmet', cat: 'armor', price: 690, def: 3, name: { ko: '헬멧', th: 'หมวกกันน็อก', en: 'Helmet' } },
  { key: 'shield', cat: 'armor', price: 3800, def: 4, name: { ko: '원형 방패', th: 'โล่กลม', en: 'Round shield' } }, // 20차: 왼팔에 (권총·활·양손 무기와는 못 든다)
  { key: 'jacket', cat: 'armor', price: 1290, def: 4, res: { inj: 0.05 }, name: { ko: '보호 재킷', th: 'แจ็กเก็ตกันกระแทก', en: 'Protective jacket' } },
  { key: 'vest', cat: 'armor', price: 4900, def: 5, name: { ko: '방호 조끼', th: 'เสื้อเกราะ', en: 'Protective vest' } },
  // 35차 현실 최고급 방어구 (값이 뛸수록 단단하다)
  { key: 'tachelmet', cat: 'armor', price: 45000, def: 4, sprite: 'helmet', icon: 'helmet', name: { ko: '전술 헬멧', th: 'หมวกยุทธวิธี', en: 'Tactical helmet' } },
  { key: 'ballhelmet', cat: 'armor', price: 220000, def: 5, sprite: 'helmet', icon: 'helmet', name: { ko: '방탄 헬멧 IV', th: 'หมวกกันกระสุน IV', en: 'Ballistic helmet IV' } },
  { key: 'tacgloves', cat: 'armor', price: 18000, def: 2, sprite: 'gloves', icon: 'gloves', res: { inj: 0.05 }, name: { ko: '방검 전술 장갑', th: 'ถุงมือยุทธวิธีกันมีด', en: 'Cut-proof tactical gloves' } },
  { key: 'tacpants', cat: 'armor', price: 60000, def: 2, sprite: 'workpants', icon: 'workpants', res: { inj: 0.06 }, name: { ko: '방호 전투바지', th: 'กางเกงรบกันกระแทก', en: 'Armored combat pants' } },
  { key: 'tacboots', cat: 'armor', price: 32000, def: 4, sprite: 'boots', icon: 'boots', name: { ko: '전술 부츠', th: 'รองเท้าบูตยุทธวิธี', en: 'Tactical boots' } },
  { key: 'vest3a', cat: 'armor', price: 85000, def: 8, sprite: 'vest', icon: 'vest', name: { ko: '방탄조끼 IIIA', th: 'เสื้อเกราะกันกระสุน IIIA', en: 'Body armor IIIA' } },
  { key: 'vest4', cat: 'armor', price: 380000, def: 10, sprite: 'vest', icon: 'vest', name: { ko: '세라믹 방탄복 IV', th: 'เสื้อเกราะกันกระสุนเซรามิก IV', en: 'Ceramic plate armor IV' } },
  { key: 'armorsuit', cat: 'armor', price: 2800000, def: 11, sprite: 'combatcoat', icon: 'combatcoat', tint: '#2b2e31', name: { ko: '특수부대 방호복', th: 'ชุดเกราะหน่วยรบพิเศษ', en: 'Special-forces armor suit' } },
  // 40차: 긴 겉옷 — 무릎·허벅지까지 덮어 바지는 가려지고 겉옷이 곧 차림이 된다
  { key: 'trenchcoat', cat: 'armor', price: 2900, def: 3, store: 'dept', sprite: 'trench', icon: 'trench', tint: '#8a6a44', name: { ko: '낙타색 롱 코트', th: 'โค้ตยาวสีคาเมล', en: 'Camel long coat' } },
  // 52차: 긴 겉옷 더 — 의사 가운(백화점) · 노란 우비 코트(철물점)
  { key: 'labcoat', cat: 'armor', price: 1800, def: 2, store: 'dept', sprite: 'trench', icon: 'trench', tint: '#f2f4f6', res: { sick: 0.08 }, name: { ko: '의사 가운', th: 'เสื้อกาวน์หมอ', en: "Doctor's coat" } },
  { key: 'raincoatlong', cat: 'armor', price: 390, def: 1, store: 'tools', sprite: 'trench', icon: 'trench', tint: '#e8c23a', name: { ko: '노란 우비 코트', th: 'เสื้อกันฝนยาวสีเหลือง', en: 'Yellow raincoat' } },
  { key: 'leathercoat', cat: 'armor', price: 18000, def: 4, store: 'dept', sprite: 'trench', icon: 'trench', tint: '#2a2624', name: { ko: '검은 가죽 롱코트', th: 'โค้ทหนังยาวสีดำ', en: 'Black leather long coat' } },
  { key: 'firecoat', cat: 'armor', price: 9500, def: 7, store: 'tools', sprite: 'firesuit', icon: 'firesuit', tint: '#b8954a', res: { burn: 0.2, heat: 0.15 }, name: { ko: '방화복 상의', th: 'เสื้อดับเพลิง', en: 'Firefighter turnout coat' } },
  { key: 'combatcoat', cat: 'armor', price: 150000, def: 9, sprite: 'combatcoat', icon: 'combatcoat', tint: '#4e5638', name: { ko: '방탄 전투복', th: 'ชุดรบกันกระสุน', en: 'Armored combat uniform' } },
  { key: 'riotshield', cat: 'armor', price: 380_000, def: 5, sprite: 'shield', icon: 'shield', name: { ko: '진압 방패', th: 'โล่ปราบจลาจล', en: 'Riot shield' } },
  { key: 'gloves', cat: 'armor', price: 120, def: 1, name: { ko: '작업 장갑', th: 'ถุงมือช่าง', en: 'Work gloves' } },
  // 80차: 상의 · 하의(바지)는 갑옷이 없을 때 보이는 기본 옷 — 방어 0~2가 기본, 특별한 것만 3~4. 줄어든 몫은 신발(+1) · 사슬 장갑(+1)으로 메웠다
  { key: 'workpants', cat: 'armor', price: 450, def: 1, name: { ko: '작업 바지', th: 'กางเกงช่าง', en: 'Work trousers' } },
  { key: 'shinguard', cat: 'armor', price: 390, def: 2, res: { inj: 0.05 }, name: { ko: '정강이 보호대', th: 'สนับแข้ง', en: 'Shin guards' } },
  { key: 'boots', cat: 'armor', price: 990, def: 3, name: { ko: '안전화', th: 'รองเท้าเซฟตี้', en: 'Safety boots' } },
  // 거리 가게 (방콕 실제 가격대)
  { key: 'noodle', cat: 'goods', price: 15, heal: 35, store: 'mart', name: { ko: '컵라면', th: 'บะหมี่ถ้วย', en: 'Cup noodles' } },
  { key: 'ricebox', cat: 'goods', price: 39, heal: 70, store: 'mart', name: { ko: '편의점 도시락', th: 'ข้าวกล่องร้านสะดวกซื้อ', en: 'Boxed rice meal' } },
  { key: 'plaster', cat: 'goods', price: 25, heal: 30, store: 'mart', name: { ko: '반창고', th: 'พลาสเตอร์ยา', en: 'Plasters' } },
  { key: 'painkiller', cat: 'goods', price: 30, heal: 60, store: 'pharmacy', name: { ko: '진통제', th: 'ยาแก้ปวด', en: 'Painkillers' } },
  { key: 'saline', cat: 'goods', price: 20, heal: 25, store: 'pharmacy', name: { ko: '전해질 음료', th: 'เครื่องดื่มเกลือแร่', en: 'Electrolyte drink' } },
  { key: 'firstaid', cat: 'goods', price: 250, heal: 300, injHeal: 0.2, store: 'pharmacy', name: { ko: '구급상자', th: 'ชุดปฐมพยาบาล', en: 'First-aid kit' } },
  { key: 'padthai', cat: 'goods', price: 60, heal: 150, store: 'food', now: true, name: { ko: '팟타이', th: 'ผัดไทย', en: 'Pad thai' } },
  { key: 'khaoman', cat: 'goods', price: 50, heal: 130, store: 'food', now: true, name: { ko: '카오만까이', th: 'ข้าวมันไก่', en: 'Khao man gai' } },
  { key: 'noodlesoup', cat: 'goods', price: 50, heal: 120, store: 'food', now: true, name: { ko: '국수', th: 'ก๋วยเตี๋ยว', en: 'Noodle soup' } },
  { key: 'coffee', cat: 'goods', price: 65, heal: 35, store: 'cafe', now: true, name: { ko: '커피', th: 'กาแฟ', en: 'Coffee' } },
  // 154차 각성: 마시면(먹으면) 피로가 절반만 쌓인다 — 커피 · 에너지 드링크 10분 · 각성제 20분 (main FAT_SLOW)
  { key: 'energydrink', cat: 'goods', price: 15, heal: 20, store: 'mart', name: { ko: '에너지 드링크', th: 'เครื่องดื่มชูกำลัง', en: 'Energy drink' } },
  { key: 'coldmed', cat: 'goods', price: 35, heal: 20, cure: 'ill', store: 'pharmacy', icon: 'painkiller', name: { ko: '감기약', th: 'ยาแก้หวัด', en: 'Cold & fever tablets' } }, // 216차 열병을 낫게 한다
  { key: 'stimpill', cat: 'goods', price: 60, heal: 10, store: 'pharmacy', name: { ko: '각성제', th: 'ยาเม็ดคาเฟอีน', en: 'Stimulant pills' } },
  // 246차 천국 은하 약국: 아플 일이 없는 곳의 약은 거꾸로 — 아픔 · 감기 · 다침을 '느껴 보는' 장난감 (각성제만 그대로)
  { key: 'hpainfeel', cat: 'goods', price: 30, heaven: true, use: 'hpharm', icon: 'painkiller', name: { ko: '진통 느끼는 약', th: 'ยาที่ทำให้รู้สึกปวด', en: 'Pain-inducing pills' } },
  { key: 'hcosband', cat: 'goods', price: 45, heaven: true, use: 'hpharm', icon: 'bandage', name: { ko: '코스플레이용 붕대', th: 'ผ้าพันแผลคอสเพลย์', en: 'Cosplay bandage' } },
  { key: 'hcoldget', cat: 'goods', price: 35, heaven: true, use: 'hpharm', icon: 'painkiller', name: { ko: '감기 걸리는 약', th: 'ยาทำให้เป็นหวัด', en: 'Catch-a-cold tablets' } },
  { key: 'hplaykit', cat: 'goods', price: 250, heaven: true, use: 'hpharm', icon: 'firstaid', name: { ko: '구급놀이용 상자', th: 'กล่องเล่นปฐมพยาบาล', en: 'Toy first-aid kit' } },
  // 211차: 카페의 커피 세 가지 (에스프레소 · 아메리카노 · 라테) — 마시면 한동안 피로가 절반만 쌓인다 (AWAKE_MIN)
  { key: 'espresso', cat: 'goods', price: 55, heal: 30, store: 'cafe', now: true, name: { ko: '에스프레소', th: 'เอสเปรสโซ', en: 'Espresso' } },
  { key: 'americano', cat: 'goods', price: 65, heal: 35, store: 'cafe', now: true, name: { ko: '아메리카노', th: 'อเมริกาโน่', en: 'Americano' } },
  { key: 'latte', cat: 'goods', price: 75, heal: 40, store: 'cafe', now: true, name: { ko: '카페라테', th: 'ลาเต้', en: 'Caffè latte' } },
  { key: 'thaitea', cat: 'goods', price: 45, heal: 30, store: 'cafe', now: true, name: { ko: '타이 밀크티', th: 'ชาไทย', en: 'Thai milk tea' } },
  { key: 'cake', cat: 'goods', price: 80, heal: 60, store: 'cafe', now: true, name: { ko: '케이크', th: 'เค้ก', en: 'Cake' } },
  // 지옥 (유황새 · 노전) — 단검·둔기·장병기·검 네 갈래
  { key: 'hdagger', cat: 'weapon', price: 30, atk: 5, hell: true, sprite: 'dagger', name: { ko: '녹슨 망자의 단검', th: 'มีดสั้นขึ้นสนิมของผู้ตาย', en: 'Rusted dead man’s dagger' } },
  { key: 'hhammer', cat: 'weapon', price: 70, atk: 6, hell: true, sprite: 'hammer', name: { ko: '뼈 망치', th: 'ค้อนกระดูก', en: 'Bone hammer' } },
  { key: 'hspear', cat: 'weapon', price: 110, atk: 6, hell: true, sprite: 'spear', reach: 2.1, name: { ko: '쇠사슬 창', th: 'หอกโซ่', en: 'Chain spear' } },
  // 60차 후속: 지옥 초보 활 — 뼈활(2,000닢)이 비싸 처음엔 고를 수 없던 것. 황혼의 가게 · 지옥 무기 노점 (사거리는 다른 활과 같다)
  { key: 'hashbow', cat: 'weapon', price: 120, atk: 1, ranged: true, note: 'needsArrows', hell: true, sprite: 'bow', icon: 'bow', tint: '#7a6e62', name: { ko: '잿나무 활', th: 'ธนูไม้เถ้า', en: 'Ashwood bow' } },
  // 35차 지옥 채찍·장창: 멀리서부터 때리는 근접 무기
  { key: 'hwhip', cat: 'weapon', price: 1500, atk: 7, hell: true, sprite: 'whip', reach: 2.4, sale: [2, 3, 4], name: { ko: '가시 채찍', th: 'แส้หนาม', en: 'Thorn whip' } },
  { key: 'hropewraps', cat: 'weapon', price: 9_000, atk: 4, kg: 0.3, hell: true, store: 'drop', glove: 'muay', sprite: 'ropewrap', icon: 'ropewrap', tint: '#8a7a5c#a89878#4a3c28', name: { ko: '해진 밧줄 권갑', th: 'คาดเชือกขาดรุ่ย', en: 'Frayed rope wraps' } },
  { key: 'hboxgloves', cat: 'weapon', price: 9_500, atk: 4, kg: 0.6, hell: true, store: 'drop', glove: 'box', sprite: 'boxmitt', icon: 'boxmitt', tint: '#5a2a2a#a89c8a#2e1414', name: { ko: '솔기 터진 권투 글러브', th: 'นวมตะเข็บปริ', en: 'Split-seam boxing gloves' } },
  { key: 'saltwraps', cat: 'weapon', price: 1_900_000, atk: 8, kg: 0.4, crit: 3, hell: true, floor: 10, store: 'drop', glove: 'muay', sprite: 'ropewrap', icon: 'ropewrap', tint: '#c8ccd0#f2f4f4#6a7480', name: { ko: '소금 밴 밧줄 권갑', th: 'คาดเชือกคราบเกลือ', en: 'Salt-stained rope wraps' } },
  { key: 'tencount', cat: 'weapon', price: 2_000_000, atk: 8, kg: 0.6, crit: 5, hell: true, floor: 11, store: 'drop', glove: 'box', sprite: 'boxmitt', icon: 'boxmitt', tint: '#1c1c22#c9a23e#0c0c10', name: { ko: '열을 센 글러브', th: 'นวมนับสิบ', en: 'Ten-count gloves' } },
  { key: 'ethylagloves', cat: 'weapon', price: 3_400_000, atk: 9, kg: 0.7, crit: 4, edge: true, hell: true, floor: 13, store: 'drop', glove: 'box', sprite: 'boxmitt', icon: 'boxmitt', tint: '#4a2a6a#c8b0ff#241238', name: { ko: '에틸라 복싱 글러브', th: 'นวมเอทิลา', en: 'Ethyla boxing gloves' } },
  { key: 'bloodwraps', cat: 'weapon', price: 3_200_000, atk: 9, kg: 0.4, crit: 5, hell: true, floor: 16, store: 'drop', glove: 'muay', sprite: 'ropewrap', icon: 'ropewrap', tint: '#5a1c1a#8a3a30#2a0c0c', name: { ko: '마른 피 밧줄 권갑', th: 'คาดเชือกเลือดแห้ง', en: 'Dried-blood rope wraps' } },
  { key: 'hlance', cat: 'weapon', price: 7500, atk: 9, hell: true, sprite: 'spear', reach: 2.2, sale: [3, 4], name: { ko: '흑철 장창', th: 'หอกยาวเหล็กดำ', en: 'Black-iron lance' } },
  { key: 'hsword', cat: 'weapon', price: 1800, atk: 7, sale: [2, 3], hell: true, sprite: 'sword', name: { ko: '흑철 검', th: 'ดาบเหล็กดำ', en: 'Black-iron sword' } },
  { key: 'hmaul', cat: 'weapon', price: 4000, atk: 8, sale: [2], hell: true, two: true, sprite: 'maul', name: { ko: '가시 철퇴', th: 'กระบองหนาม', en: 'Spiked maul' } },
  { key: 'hgreatsword', cat: 'weapon', price: 6500, atk: 9, sale: [3, 4], hell: true, two: true, sprite: 'greatsword', name: { ko: '흑철 대검', th: 'ดาบใหญ่เหล็กดำ', en: 'Black-iron greatsword' } },
  { key: 'hblade', cat: 'weapon', price: 1200, atk: 7, sale: [1], hell: true, sprite: 'arming', icon: 'arming', name: { ko: '망자의 한손검', th: 'ดาบมือเดียวของผู้ตาย', en: "Dead man's arming sword" } },
  { key: 'hshield', cat: 'armor', price: 6000, def: 5, hell: true, sprite: 'shield', icon: 'shield', name: { ko: '쇠테 망자 방패', th: 'โล่ขอบเหล็กของผู้ตาย', en: "Dead man's iron-rim shield" } },
  { key: 'hhelm', cat: 'armor', price: 45, def: 3, hell: true, sprite: 'hornhelm', icon: 'hornhelm', tint: '#d8ccb0', name: { ko: '그을린 투구', th: 'หมวกเกราะไหม้เกรียม', en: 'Scorched helm' } },
  { key: 'hvest', cat: 'armor', price: 1500, def: 6, sale: [1, 2], hell: true, sprite: 'vest', icon: 'vest', name: { ko: '망자의 가죽 조끼', th: 'เสื้อกั๊กหนังของผู้ตาย', en: 'Dead man’s leather vest' } },
  { key: 'hjeoksam', cat: 'armor', price: 60, def: 1, hell: true, clothes: { part: 'top', col: '#8e8064' }, icon: 'shirt', tint: '#8e8064', name: { ko: '망자의 삼베 적삼', th: 'เสื้อป่านของผู้ตาย', en: 'Dead man’s hemp shirt' } }, // 76차 상의 (모든 층)
  { key: 'hchainshirt', cat: 'armor', price: 2600, def: 2, hell: true, sale: [4, 5, 6, 7, 8], clothes: { part: 'top', col: '#5e6066' }, icon: 'tee', tint: '#5e6066', name: { ko: '녹슨 사슬 속셔츠', th: 'เสื้อเกราะโซ่ขึ้นสนิมชั้นใน', en: 'Rusted chain undershirt' } },
  { key: 'hgloves', cat: 'armor', price: 20, def: 2, hell: true, sprite: 'gloves', icon: 'gloves', name: { ko: '사슬 장갑', th: 'ถุงมือโซ่', en: 'Chain gloves' } },
  { key: 'hpants', cat: 'armor', price: 40, def: 1, hell: true, sprite: 'workpants', icon: 'workpants', name: { ko: '꿰맨 망자 바지', th: 'กางเกงปะของผู้ตาย', en: 'Stitched dead-man trousers' } }, // 31차: 지옥에도 바지 (모든 층)
  { key: 'hshin', cat: 'armor', price: 35, def: 2, hell: true, sprite: 'shinguard', icon: 'shinguard', res: { inj: 0.05 }, name: { ko: '뼈 정강이받이', th: 'สนับแข้งกระดูก', en: 'Bone greaves' } },
  { key: 'hboots', cat: 'armor', price: 60, def: 3, hell: true, sprite: 'boots', icon: 'boots', name: { ko: '숯 장화', th: 'รองเท้าบูตถ่าน', en: 'Charcoal boots' } },
  { key: 'lethe', cat: 'goods', price: 3, heal: 60, hell: true, icon: 'water', name: { ko: '망각의 물', th: 'น้ำแห่งการลืมเลือน', en: 'Water of oblivion' } },
  { key: 'ashcake', cat: 'goods', price: 6, heal: 130, hell: true, icon: 'cake', name: { ko: '재떡', th: 'ขนมเถ้า', en: 'Ash cake' } },
  // 88차 3층 잡상인이 파는 마늘 · 양파 (같은 층 유황새 구석에 흡혈귀가 산다 — 효과는 그냥 먹을 것)
  { key: 'hgarlic', cat: 'goods', price: 14, heal: 290, hell: true, store: 'peddler', name: { ko: '마늘 한 통', th: 'กระเทียมหนึ่งหัว', en: 'Garlic bulb' } }, // 123차 회복 55 → 290 (같은 값의 뼈국 · 피 열매보다 한참 모자라 살 까닭이 없었다)
  { key: 'honion', cat: 'goods', price: 11, heal: 230, hell: true, store: 'peddler', name: { ko: '양파', th: 'หัวหอม', en: 'Onion' } },
  { key: 'hbandage', cat: 'goods', price: 8, heal: 150, hell: true, icon: 'bandage', name: { ko: '검은 붕대', th: 'ผ้าพันแผลสีดำ', en: 'Black bandage' } },
  // 30차 템브라 → 88차 에틸라: 지옥 땅에 고운 가루로 흩어진 물질. 파편(괴물이 아주 드물게) · 원석(칼드렉이 판다 · 341차부터 개수 제한 없음 · 층주와 필드 보스가 드물게) ·
  //   미정제 파우더(몰로가 장비를 뜯어 그램으로) → 대장장이가 정제(원석 1 · 파편 13 · 미정제 100g) → 순수한 에틸라 파우더를 장비에 뿌린다 (+n · 죽어도 영혼에 묶여 돌아온다)
  //   열쇠는 옛 저장과 맞추려고 그대로 둔다: tshard = 에틸라 파편 · tembra = 에틸라 원석 · tpowder = 미정제 에틸라 파우더(그램)
  { key: 'tshard', cat: 'goods', price: 4050, // 44차: 팔 때 480닢 (열세 개면 6,240) · 253차: 칼드렉의 원석이 150,000닢으로 오른 만큼(×3.375) — 팔 때 1,620닢 (열세 개면 21,060 · 합치는 값 15,000)
    hell: true, store: 'drop', name: { ko: '에틸라 파편', th: 'เศษเอทิลา', en: 'Ethyla shard' } },
  { key: 'tembra', cat: 'goods', price: 25000, // 44차: 칼드렉이 44,444닢에 팔고, 팔 때는 10,000닢 · 253차 칼드렉 150,000닢
    hell: true, store: 'drop', name: { ko: '에틸라 원석', th: 'แร่เอทิลา', en: 'Ethyla ore' } },
  { key: 'epure', cat: 'goods', price: 30000, hell: true, store: 'drop', use: 'ethyla', name: { ko: '순수한 에틸라 파우더', th: 'ผงเอทิลาบริสุทธิ์', en: 'Pure Ethyla powder' } },
  // 31차 필드 보스의 희귀 전리품 (설정집) — 지금은 귀한 재료로 비싸게 팔 수 있다 (제작은 나중에 대장간에서)
  { key: 'ashhide', cat: 'goods', price: 900, hell: true, store: 'drop', name: { ko: '재등의 가죽', th: 'หนังหลังเถ้า', en: 'Ashback hide' } },
  // 43차 5층 가면의 도시: 고유 물건 (그 층 괴물만) · 레이피어 '맨얼굴' (5층 무기상도 판다) · 필드 보스 마네트의 실
  { key: 'maskcandy', cat: 'goods', price: 30, heal: 620, hell: true, floor: 5, store: 'drop', icon: 'choco', name: { ko: '웃는 가면 사탕', th: 'ลูกอมหน้ากากยิ้ม', en: 'Smiling-mask candy' } },
  { key: 'porcelainmask', cat: 'armor', price: 66000, def: 10, hell: true, floor: 5, store: 'drop', sprite: 'mask', icon: 'blackmask', tint: '#efe8dc', name: { ko: '도자기 가면', th: 'หน้ากากกระเบื้อง', en: 'Porcelain mask' } },
  // 44차: 멋있는 투구 — 2층 늪뼈 뿔투구 · 3층 봉랍 기사 투구 (그 층 가게) · 5층 고유 방어구 도자기 얼굴 투구 (5층 가게에서만)
  { key: 'boghornhelm', cat: 'armor', price: 1800, def: 5, hell: true, sale: [2], sprite: 'hornhelm', icon: 'hornhelm', tint: '#a8b890', metal: '#5e6c4c', name: { ko: '늪뼈 뿔투구', th: 'หมวกเขากระดูกบึง', en: 'Bog-bone horned helm' } },
  { key: 'waxknighthelm', cat: 'armor', price: 5500, def: 7, hell: true, sale: [3], sprite: 'greathelm', icon: 'greathelm', tint: '#8a1a1a', metal: '#34302e', name: { ko: '봉랍 기사 투구', th: 'หมวกอัศวินตราครั่ง', en: 'Waxseal knight helm' } },
  { key: 'maskhelm', cat: 'armor', price: 16_000, def: 9, hell: true, floor: 5, sale: [5], sprite: 'maskhelm', icon: 'maskhelm', tint: '#f2eee6', name: { ko: '도자기 얼굴 투구', th: 'หมวกหน้ากระเบื้อง', en: 'Porcelain-face helm' } },
  // 45차 천국의 장비: 노을의 무기고 (천국 돈) — 천국과 노을과의 지옥 정벌에서만 든다. 흰 금빛 쇠
  // 88차 노을: 천국으로 가는 빠른 냄비 — 공격력 5 · 불타는 냄비 (맞은 상대에게 불이 옮겨 붙어 3초 동안 탄다)
  { key: 'hvpot', cat: 'weapon', price: 3500, atk: 5, burn: true, heaven: true, store: 'heaven', sprite: 'pot', wtint: '#e8e2d6#c9a23e', name: { ko: '천국으로 가는 빠른 냄비', th: 'หม้อทางลัดสู่สวรรค์', en: 'Quick Pot to Heaven' } },
  { key: 'hvdagger', cat: 'weapon', price: 2000, atk: 7, heaven: true, store: 'heaven', sprite: 'dagger', icon: 'dagger', tint: '#f0e2b0', wtint: '#f4ecd2#d8b050', name: { ko: '순례자의 단검', th: 'มีดสั้นผู้แสวงบุญ', en: "Pilgrim's dagger" } },
  { key: 'hvsword', cat: 'weapon', price: 8000, atk: 10, heaven: true, store: 'heaven', sprite: 'sword', icon: 'sword', tint: '#f0e2b0', wtint: '#f4ecd2#d8b050', name: { ko: '새벽빛 장검', th: 'ดาบยาวแสงรุ่งอรุณ', en: 'Dawnlight longsword' } },
  { key: 'hvspear', cat: 'weapon', price: 12000, atk: 11, reach: 2.1, heaven: true, store: 'heaven', sprite: 'spear', icon: 'spear', tint: '#f0e2b0', wtint: '#f4ecd2#d8b050', name: { ko: '파수천사의 창', th: 'หอกทูตผู้เฝ้ายาม', en: "Sentinel angel’s spear" } },
  { key: 'hvgreat', cat: 'weapon', price: 20000, atk: 14, two: true, heaven: true, store: 'heaven', sprite: 'greatsword', icon: 'greatsword', tint: '#f0e2b0', wtint: '#f4ecd2#d8b050', name: { ko: '심판의 대검', th: 'ดาบใหญ่แห่งการพิพากษา', en: 'Greatsword of judgment' } },
  { key: 'hvplate', cat: 'armor', price: 15000, def: 3, heaven: true, store: 'heaven', sprite: 'platecoat', icon: 'platecoat', tint: '#ece6d6', metal: '#e8d8a0', name: { ko: '순백 판금 겉옷', th: 'เสื้อเกราะแผ่นสีขาวบริสุทธิ์', en: 'Pure-white platecoat' } },
  { key: 'hvhelm', cat: 'armor', price: 6000, def: 4, heaven: true, store: 'heaven', sprite: 'greathelm', icon: 'greathelm', tint: '#e8c050', metal: '#ece6d6', name: { ko: '새벽빛 투구', th: 'หมวกแสงรุ่งอรุณ', en: 'Dawnlight helm' } },
  { key: 'hvshield', cat: 'armor', price: 9000, def: 4, heaven: true, store: 'heaven', sprite: 'shield', icon: 'shield', tint: '#ece6d6', metal: '#d8b050', name: { ko: '날개 문장 방패', th: 'โล่ตราปีก', en: 'Shield with a winged crest' } },
  // 48차 필드 보스 재료로 대장간에서 만드는 지옥 장비 (어디서도 팔지 않는다) — 1~5층 보스 재료
  { key: 'ashhidecoat', cat: 'armor', price: 12_000, def: 11, hell: true, store: 'craft', sprite: 'jacket', icon: 'jacket', tint: '#7a746c', res: { burn: 0.08 }, name: { ko: '재등 가죽 갑옷', th: 'เสื้อเกราะหนังหลังเถ้า', en: 'Ashback hide armor' } },
  { key: 'gulongloves', cat: 'armor', price: 8000, def: 3, hell: true, store: 'craft', sprite: 'gloves', icon: 'gloves', tint: '#8aa04a', res: { poison: 0.15 }, name: { ko: '위석 장갑', th: 'ถุงมือนิ่วในกระเพาะ', en: 'Gastrolith gloves' } },
  { key: 'sealmask', cat: 'armor', price: 14_000, def: 8, hell: true, store: 'craft', sprite: 'mask', icon: 'blackmask', tint: '#8a1a14', name: { ko: '봉랍 가면', th: 'หน้ากากครั่ง', en: 'Wax-seal mask' } },
  { key: 'heartblade', cat: 'weapon', price: 60_000, atk: 14, two: true, hell: true, store: 'craft', sprite: 'greatsword', tint: '#2a1e1a', wtint: '#3a2a22#ff7a2a', name: { ko: '심장석 대검', th: 'ดาบใหญ่หินหัวใจ', en: 'Heartstone greatsword' } },
  { key: 'threadmail', cat: 'armor', price: 40_000, def: 14, hell: true, store: 'craft', sprite: 'jacket', icon: 'jacket', tint: '#efe8dc', name: { ko: '실 엮은 갑옷', th: 'เกราะถักด้าย', en: 'Woven-thread mail' } },
  // 48차 6~13층 필드 보스의 전리품 (층이 열리면 나온다 — 설정집)
  { key: 'twinshard', cat: 'goods', price: 1400, hell: true, store: 'drop', name: { ko: '쌍생자의 파편', th: 'เศษของคู่แฝด', en: 'Twin shard' } },
  { key: 'sunkgreaves', cat: 'armor', price: 210_000, def: 4, hell: true, store: 'drop', sprite: 'shinguard', icon: 'shinguard', tint: '#2e3a3a', name: { ko: '침몰의 각반', th: 'สนับแข้งจมน้ำ', en: 'Sunken greaves' } },
  // 124차: 6층 각반 · 10층 · 12층 신발 (드랍으로만)
  { key: 'mirrorgreaves', cat: 'armor', price: 180_000, def: 3, hell: true, floor: 6, store: 'drop', sprite: 'shinguard', icon: 'shinguard', tint: '#b8c4d8', name: { ko: '거울 파편 각반', th: 'สนับแข้งเศษกระจก', en: 'Mirror-shard greaves' } },
  { key: 'banquetboots', cat: 'armor', price: 390_000, def: 6, hell: true, floor: 10, store: 'drop', sprite: 'boots', icon: 'boots', tint: '#3a2e24', name: { ko: '썩은 연회 구두', th: 'รองเท้างานเลี้ยงผุ', en: 'Rotting banquet shoes' } },
  { key: 'gildedboots', cat: 'armor', price: 570_000, def: 7, hell: true, floor: 12, store: 'drop', sprite: 'boots', icon: 'boots', tint: '#8a6a2a', name: { ko: '도금 근위 장화', th: 'รองเท้าบูตชุบทองขององครักษ์', en: 'Gilded guard boots' } },
  { key: 'blackantler', cat: 'goods', price: 1600, hell: true, store: 'drop', name: { ko: '검은 뿔', th: 'เขาดำ', en: 'Black antler' } },
  { key: 'stilledhand', cat: 'goods', price: 1800, hell: true, store: 'drop', name: { ko: '정지된 초침', th: 'เข็มวินาทีที่หยุดนิ่ง', en: 'Stilled second hand' } },
  { key: 'rotcore', cat: 'goods', price: 1900, hell: true, store: 'drop', name: { ko: '부식의 핵', th: 'แกนผุกร่อน', en: 'Rot core' } },
  { key: 'blankcloak', cat: 'armor', price: 360_000, def: 16, hell: true, store: 'drop', sprite: 'trench', icon: 'trench', tint: '#f4f2ea', name: { ko: '백지의 망토', th: 'เสื้อคลุมกระดาษเปล่า', en: 'Blank-page cloak' } },
  { key: 'crownlessshield', cat: 'armor', price: 450_000, def: 6, hell: true, store: 'drop', sprite: 'shield', icon: 'shield', tint: '#3a3a3e', metal: '#8a8a90', name: { ko: '무관의 방패', th: 'โล่ไร้มงกุฎ', en: 'Crownless shield' } },
  { key: 'abysscore', cat: 'goods', price: 3000, hell: true, store: 'drop', name: { ko: '심연의 핵', th: 'แกนแห่งห้วงลึก', en: 'Abyss core' } },
  // 48차 6~13층 재료로 만드는 것 (층이 열리면)
  { key: 'antlerbow', cat: 'weapon', price: 90_000, atk: 7, ranged: true, note: 'needsArrows', hell: true, store: 'craft', sprite: 'bow', icon: 'bow', tint: '#1e1a18', name: { ko: '검은 뿔 활', th: 'ธนูเขาดำ', en: 'Black-antler bow' } },
  { key: 'rotdagger', cat: 'weapon', price: 110_000, atk: 13, hell: true, store: 'craft', sprite: 'dagger', icon: 'dagger', tint: '#5a6a2a', wtint: '#6a7a3a#b8e04a', name: { ko: '부식의 단검', th: 'มีดสั้นผุกร่อน', en: 'Rot dagger' } },
  { key: 'abyssblade', cat: 'weapon', price: 900_000, atk: 19, two: true, hell: true, store: 'craft', sprite: 'greatsword', tint: '#0e0c12', wtint: '#141018#7a4aff', name: { ko: '심연의 대검', th: 'ดาบใหญ่ห้วงลึก', en: 'Abyss greatsword' } },
  // 59차 그레테 (염소대왕의 시녀): 대왕의 사냥총은 단 하나 · 은 탄환은 앞치마 주머니에서
  { key: 'gkrifle', cat: 'weapon', price: 666_000, atk: 16, ranged: true, gun: { c: 'r', t: 2, m: 3.5 }, note: 'needsRifle', range: 10, rate: 1.75, hell: true, store: 'grete', sprite: 'rifle', icon: 'rifle', wtint: '#2a1c14#c8a050', name: { ko: '염소대왕의 사냥총', th: 'ปืนล่าสัตว์ของราชาแพะ', en: "The Goat King's hunting rifle" } },
  { key: 'gkshells', cat: 'goods', price: 2_600, rnd: { c: 'r', t: 1, holy: true }, kg: 0.06, hell: true, store: 'grete', icon: 'brandr', tint: '#d8dde2', name: { ko: '은 탄환', th: 'กระสุนเงิน', en: 'Silver round' } }, // 218차: 낱발 · 흐릿한 악마에게 1.5배 · 219차: 낙인 소총탄 단계 (옛 T0는 24로 쓸모가 없었다) · 120 → 2,600
  // 198차 그레테의 삶은 계란: 지옥에서 사지만 현실 · 천국에서도 먹는다 (천국에서는 맛이 없다)
  { key: 'boiledegg', cat: 'goods', price: 30, heal: 300, hell: true, cross: true, store: 'grete', icon: 'boiledegg', kg: 0.06, name: { ko: '삶은 계란', th: 'ไข่ต้ม', en: 'Boiled egg' } },
  // 59차 7층 사슬의 감옥해: 클라비스의 감옥문 열쇠 (문 하나에 하나 · 자물쇠가 먹는다) · 괴물이 떨군 잠긴 쇠상자 (클라비스가 열어 준다)
  { key: 'prisonkey', cat: 'goods', price: 240, hell: true, store: 'clavis', icon: 'key', name: { ko: '감옥문 열쇠', th: 'กุญแจประตูคุก', en: 'Prison-gate key' } },
  { key: 'lockbox', cat: 'goods', price: 900, hell: true, floor: 7, store: 'drop', icon: 'lockbox', name: { ko: '잠긴 쇠상자', th: 'หีบเหล็กที่ถูกล็อก', en: 'Locked iron box' } },
  // 59차 6층 거울 미궁: 그 층 가게(은박 레이피어 · 거울 투구) · 그 층 괴물만(거울의 눈물 · 파편 사슬갑옷 · 쌍둥이 거울 반지)
  { key: 'mirrorrapier', cat: 'weapon', price: 260_000, atk: 13, hell: true, sale: [6], sprite: 'rapier', icon: 'rapier', wtint: '#e8eef8#9ab0d0', name: { ko: '은박 레이피어', th: 'เรเปียร์เคลือบเงิน', en: 'Silver-leaf rapier' } },
  { key: 'glasshelm', cat: 'armor', price: 180_000, def: 11, hell: true, sale: [6], sprite: 'greathelm', icon: 'greathelm', tint: '#d8e4f0', metal: '#a8b8d0', name: { ko: '거울 투구', th: 'หมวกเกราะกระจก', en: 'Mirror helm' } },
  { key: 'mirrortear', cat: 'goods', price: 60, heal: 900, hell: true, floor: 6, store: 'drop', icon: 'glass', name: { ko: '거울의 눈물', th: 'น้ำตาของกระจก', en: 'Mirror tear' } },
  { key: 'shardmail', cat: 'armor', price: 960_000, def: 17, hell: true, floor: 6, store: 'drop', sprite: 'hauberk', icon: 'hauberk', tint: '#c8d4e8', name: { ko: '파편 사슬갑옷', th: 'เสื้อเกราะโซ่เศษกระจก', en: 'Shard hauberk' } },
  // 322차: 얕은 층의 장신구 다섯 · 7층 손목 하나 — 깊은 층 것과 하는 일이 같아도 수치가 다르다 (acc322.ts)
  { key: 'ashstud', cat: 'armor', price: 9_000, wear: 'ear', hell: true, floor: 1, store: 'drop', icon: 'earring', tint: '#8a8078', name: { ko: '재 구슬 귀걸이', th: 'ต่างหูลูกปัดเถ้า', en: 'Ash-bead earring' } },
  { key: 'bogspoon', cat: 'armor', price: 12_000, wear: 'neck', hell: true, floor: 2, store: 'drop', icon: 'amulet', tint: '#7a8a5a', name: { ko: '휜 숟가락 목걸이', th: 'สร้อยช้อนงอ', en: 'Bent-spoon necklace' } },
  { key: 'pawnring', cat: 'armor', price: 16_000, wear: 'ring', hell: true, floor: 3, store: 'drop', icon: 'ring', tint: '#c8a878', name: { ko: '전당포 꼬리표 반지', th: 'แหวนป้ายโรงจำนำ', en: 'Pawn-tag ring' } },
  { key: 'slagstud', cat: 'armor', price: 24_000, wear: 'ear', hell: true, floor: 4, store: 'drop', icon: 'earring', tint: '#d86a3a', name: { ko: '식은 쇳물 귀걸이', th: 'ต่างหูน้ำเหล็กเย็น', en: 'Cooled-slag earring' } },
  { key: 'whisperstud', cat: 'armor', price: 60_000, wear: 'ear', hell: true, floor: 5, store: 'drop', icon: 'earring', tint: '#b8a8c8', name: { ko: '속삭임 귀걸이', th: 'ต่างหูเสียงกระซิบ', en: 'Whisper earring' } },
  { key: 'jailbangle', cat: 'armor', price: 320_000, wear: 'wrist', kg: 0.3, hell: true, floor: 7, store: 'drop', icon: 'bangle', name: { ko: '끊긴 쇠고랑 팔찌', th: 'กำไลโซ่ตรวนขาด', en: 'Broken-shackle bangle' } },
  { key: 'twinring', cat: 'armor', price: 270_000, wear: 'ring', hell: true, floor: 6, store: 'drop', icon: 'ring', tint: '#c8d8f0', name: { ko: '쌍둥이 거울 반지', th: 'แหวนกระจกฝาแฝด', en: 'Twin-mirror ring' } },
  // 59차 7층 고유 물건: 어디서도 팔지 않는다 — 그 층 괴물이 아주 드물게
  { key: 'wardenflail', cat: 'weapon', price: 1_140_000, atk: 15, two: true, hell: true, floor: 7, store: 'drop', sprite: 'maul', icon: 'maul', wtint: '#2a2e32#7ad0d0', name: { ko: '간수장의 사슬 철퇴', th: 'กระบองโซ่ของหัวหน้าผู้คุม', en: "Head warden's chain flail" } },
  { key: 'jailcoat', cat: 'armor', price: 1_260_000, def: 18, hell: true, floor: 7, store: 'drop', sprite: 'trench', icon: 'trench', tint: '#1e2226', name: { ko: '검은 간수의 외투', th: 'เสื้อคลุมผู้คุมดำ', en: "Black jailer's coat" } },
  { key: 'tearbread', cat: 'goods', price: 70, heal: 1000, hell: true, floor: 7, store: 'drop', icon: 'cake', name: { ko: '눈물에 절인 빵', th: 'ขนมปังแช่น้ำตา', en: 'Tear-soaked bread' } },
  // 60차 8층 검은 사냥숲: 그 층 가게(사냥꾼의 창 하나만) · 나머지는 그 층 괴물이 아주 드물게
  { key: 'hunterspear', cat: 'weapon', price: 300_000, atk: 14, hell: true, sale: [8], sprite: 'spear', icon: 'spear', reach: 2.2, wtint: '#2a2218#c8bca0', name: { ko: '사냥꾼의 뿔창', th: 'หอกเขาของนักล่า', en: "Hunter's antler spear" } },
  // 79차 유황새 층 특별 물건: 층마다 그 층 유황새에서만 파는 것 하나씩 (괴물은 떨어뜨리지 않는다 · 14층은 나중에)
  { key: 'h7chainwhip', cat: 'weapon', price: 280_000, atk: 13, reach: 2.6, kg: 3.2, hell: true, sale: [7], shopOnly: true, sprite: 'chainwhip', wtint: '#9c8e82', name: { ko: '족쇄 채찍', th: 'แส้โซ่ตรวน', en: 'Shackle-chain whip' } }, // 80차: 사슬 티셔츠 대신 — 감옥해 죄수의 족쇄 사슬을 끊어 엮은 채찍 (채찍 가운데 가장 길다)
  { key: 'h9watch', cat: 'armor', price: 1_500_000, wear: 'wrist', kg: 0.1, hell: true, sale: [9], shopOnly: true, sprite: 'wristwatch', icon: 'wristwatch', name: { ko: '멈춘 손목시계', th: 'นาฬิกาข้อมือที่หยุดเดิน', en: 'Stopped wristwatch' } },
  { key: 'h10skirt', cat: 'armor', price: 30_000, def: 1, kg: 0.8, hell: true, sale: [10], shopOnly: true, sprite: 'skirt', icon: 'tableskirt', tint: '#e6dcc4', metal: '#9a2a30', name: { ko: '식탁보 치마', th: 'กระโปรงผ้าปูโต๊ะ', en: 'Tablecloth skirt' } },
  { key: 'h11feathercap', cat: 'armor', price: 1_200_000, def: 0, enhW: -5, kg: 0, hell: true, sale: [11], shopOnly: true, sprite: 'feathercap', icon: 'feathercap', tint: '#2a2a36', metal: '#e8e4d8', name: { ko: '깃털 모자', th: 'หมวกขนนก', en: 'Feathered cap' } },
  { key: 'h12crown', cat: 'armor', price: 5_144_415, def: 12, kg: 1.5, hell: true, sale: [12], shopOnly: true, sprite: 'crown', icon: 'crown', tint: '#6a0c1c', name: { ko: '잃어버린 왕관', th: 'มงกุฎที่สาบสูญ', en: 'Lost crown' } },
  // 334차 규칙: 황혼이 있는 층마다 그 층에서만 파는 새 물건은 딱 하나 (7~13층은 79차부터 · 15층 떠도는 황혼 · 16층 돌벽 속의 유황새)
  { key: 'saltplum', cat: 'goods', price: 180, heal: 1500, hell: true, sale: [15], shopOnly: true, icon: 'saltplum', name: { ko: '소금 매실', th: 'บ๊วยดองเค็ม', en: 'Salted plum' } },
  { key: 'peeplens', cat: 'goods', price: 48_000, one: true, kg: 0.05, hell: true, sale: [16], shopOnly: true, icon: 'peeplens', name: { ko: '문구멍 렌즈', th: 'เลนส์ส่องตาแมว', en: 'Peephole lens' } },
  { key: 'h13letter', cat: 'goods', price: 150_000, heal: 99_999, use: 'letter', one: true, kg: 0.02, hell: true, sale: [13], shopOnly: true, icon: 'abyssletter', name: { ko: '심연으로 보내는 편지', th: 'จดหมายถึงห้วงลึก', en: 'Letter to the Abyss' } },
  { key: 'wolfcloak', cat: 'armor', price: 780_000, def: 4, wear: 'back', hell: true, floor: 8, store: 'drop', icon: 'cape', tint: '#1a1a20', cape: { quiet: 0.35 }, res: { cold: 0.2 }, name: { ko: '그림자 늑대 가죽', th: 'หนังหมาป่าเงา', en: 'Shadow-wolf pelt' } },
  // 141차 12층 법관 문지방 하르덴이 아주 드물게 떨구는 망토 — 1~12층을 층주 · 경비병 없이 마음대로 드나든다 (값은 숨은 기능의 값)
  { key: 'hardencloak', cat: 'armor', price: 6_400_000, def: 6, wear: 'back', hell: true, floor: 12, store: 'drop', icon: 'cape', tint: '#121016', cape: { gate: 12, quiet: 0.15 }, name: { ko: '하르덴의 망토', th: 'ผ้าคลุมของฮาร์เดน', en: 'Harden’s cloak' } },
  { key: 'headlessplate', cat: 'armor', price: 1_380_000, def: 19, hell: true, floor: 8, store: 'drop', sprite: 'platecoat', icon: 'platecoat', tint: '#2a2a2e', name: { ko: '목 없는 기사의 흉갑', th: 'เกราะอกอัศวินไร้หัว', en: "Headless knight's breastplate" } },
  { key: 'rootstew', cat: 'goods', price: 80, heal: 1100, hell: true, floor: 8, store: 'drop', icon: 'cake', name: { ko: '검은 뿌리 스튜', th: 'สตูว์รากดำ', en: 'Black-root stew' } },
  { key: 'fenrzafang', cat: 'armor', price: 450_000, wear: 'neck', hell: true, floor: 8, store: 'drop', icon: 'amulet', tint: '#e8e0d0', name: { ko: '펜르자의 송곳니', th: 'เขี้ยวของเฟนร์ซา', en: "Fenrza's fang" } },
  // 60차 9층 멈춘 시간의 도시: 어디서도 팔지 않는다 — 그 층 괴물만
  { key: 'pendulumaxe', cat: 'weapon', price: 1_560_000, atk: 17, two: true, hell: true, floor: 9, store: 'drop', sprite: 'fireaxe', icon: 'fireaxe', wtint: '#6a6a70#c9a23e', name: { ko: '추시계 도끼', th: 'ขวานลูกตุ้มนาฬิกา', en: 'Pendulum axe' } },
  { key: 'gearmail', cat: 'armor', price: 1_440_000, def: 20, hell: true, floor: 9, store: 'drop', sprite: 'hauberk', icon: 'hauberk', tint: '#a8904a', name: { ko: '톱니 사슬갑옷', th: 'เสื้อเกราะโซ่ฟันเฟือง', en: 'Gear hauberk' } },
  { key: 'stoppedwatch', cat: 'armor', price: 540_000, wear: 'neck', hell: true, floor: 9, store: 'drop', icon: 'amulet', tint: '#c9a23e', name: { ko: '멈춘 회중시계', th: 'นาฬิกาพกที่หยุดเดิน', en: 'Stopped pocket watch' } },
  { key: 'frozenbread', cat: 'goods', price: 90, heal: 1200, hell: true, floor: 9, store: 'drop', icon: 'cake', name: { ko: '굳은 시간의 빵', th: 'ขนมปังเวลาหยุดนิ่ง', en: 'Stilled-time bread' } },
  // 60차 3단계 10~13층 고유 물건: 어디서도 팔지 않는다 — 그 층 괴물이 아주 드물게 · 12층 필드 보스 귀걸이 · 13층 필드 보스 반지 (매우매우 드물게)
  { key: 'stalecake', cat: 'goods', price: 100, heal: 1300, hell: true, floor: 10, store: 'drop', icon: 'cake', name: { ko: '날짜 지난 연회 케이크', th: 'เค้กงานเลี้ยงหมดอายุ', en: 'Expired banquet cake' } },
  { key: 'feastcleaver', cat: 'weapon', price: 1_680_000, atk: 18, hell: true, floor: 10, store: 'drop', sprite: 'cleaver', icon: 'hatchet', wtint: '#5a4a2a#c8b060', name: { ko: '연회장 고기 식칼', th: 'มีดสับเนื้องานเลี้ยง', en: 'Banquet carving cleaver' } },
  { key: 'butlercoat', cat: 'armor', price: 1_560_000, def: 21, hell: true, floor: 10, store: 'drop', sprite: 'trench', icon: 'trench', tint: '#14120e', name: { ko: '검은 시종의 연미복', th: 'เสื้อหางนกนางแอ่นของมหาดเล็กชุดดำ', en: "Black servant's tailcoat" } },
  { key: 'moldring', cat: 'armor', price: 600_000, wear: 'ring', hell: true, floor: 10, store: 'drop', icon: 'ring', tint: '#8aa04a', name: { ko: '곰팡이 핀 결혼반지', th: 'แหวนแต่งงานขึ้นรา', en: 'Mouldy wedding ring' } },
  { key: 'inkbread', cat: 'goods', price: 110, heal: 1400, hell: true, floor: 11, store: 'drop', icon: 'cake', name: { ko: '잉크 스민 빵', th: 'ขนมปังชุ่มหมึก', en: 'Ink-soaked bread' } },
  { key: 'quillspear', cat: 'weapon', price: 1_800_000, atk: 19, hell: true, floor: 11, store: 'drop', sprite: 'spear', icon: 'spear', reach: 2.2, wtint: '#1a1a24#e8e0cc', name: { ko: '깃펜 창', th: 'หอกปากกาขนนก', en: 'Quill spear' } },
  { key: 'parchmentrobe', cat: 'armor', price: 1_680_000, def: 22, hell: true, floor: 11, store: 'drop', sprite: 'trench', icon: 'trench', tint: '#d8ccb0', name: { ko: '양피지 겉옷', th: 'เสื้อคลุมแผ่นหนังแกะ', en: 'Parchment robe' } },
  { key: 'erasedtag', cat: 'armor', price: 660_000, wear: 'neck', hell: true, floor: 11, store: 'drop', icon: 'amulet', tint: '#f4f0e6', name: { ko: '이름이 지워진 명찰', th: 'ป้ายชื่อที่ถูกลบชื่อ', en: 'Name tag, name erased' } },
  { key: 'inkshirt', cat: 'armor', price: 720_000, def: 3, hell: true, floor: 11, store: 'drop', clothes: { part: 'top', col: '#3c4670' }, icon: 'shirt', tint: '#3c4670', name: { ko: '먹물 스민 필경사 적삼', th: 'เสื้อของอาลักษณ์ที่ชุ่มหมึก', en: "Scribe's ink-soaked shirt" } }, // 122차 11층 상의 (드랍으로만)
  { key: 'royalcrumb', cat: 'goods', price: 120, heal: 1500, hell: true, floor: 12, store: 'drop', icon: 'cake', name: { ko: '왕의 식탁 부스러기', th: 'เศษอาหารจากโต๊ะของกษัตริย์', en: "Crumbs from the king's table" } },
  { key: 'usurperblade', cat: 'weapon', price: 2_040_000, atk: 20, two: true, hell: true, floor: 12, store: 'drop', sprite: 'greatsword', icon: 'greatsword', wtint: '#c8a040#2a1a1a', name: { ko: '찬탈자의 대검', th: 'ดาบใหญ่ของผู้ชิงบัลลังก์', en: "Usurper's greatsword" } },
  { key: 'gildedplate', cat: 'armor', price: 1_860_000, def: 23, hell: true, floor: 12, store: 'drop', sprite: 'platecoat', icon: 'platecoat', tint: '#a8883a', name: { ko: '벗겨진 도금 흉갑', th: 'เกราะอกชุบทองที่ลอก', en: 'Peeling gilt breastplate' } },
  { key: 'nationseal', cat: 'armor', price: 720_000, wear: 'ring', hell: true, floor: 12, store: 'drop', icon: 'ring', tint: '#a82030', name: { ko: '없는 나라의 인장 반지', th: 'แหวนตราของประเทศที่ไม่มีอยู่', en: 'Signet of a nation that is gone' } },
  { key: 'starcrust', cat: 'goods', price: 130, heal: 1600, hell: true, floor: 13, store: 'drop', icon: 'cake', name: { ko: '식은 별 껍질', th: 'เปลือกดาวที่เย็นแล้ว', en: 'Cooled star crust' } },
  { key: 'voidsaber', cat: 'weapon', price: 2_280_000, atk: 22, hell: true, floor: 13, store: 'drop', sprite: 'saber', icon: 'saber', wtint: '#0e0c14#7a4aff', name: { ko: '빛을 먹는 군도', th: 'ดาบโค้งกินแสง', en: 'Light-eating saber' } },
  { key: 'abyssmail', cat: 'armor', price: 2_100_000, def: 24, hell: true, floor: 13, store: 'drop', sprite: 'hauberk', icon: 'hauberk', tint: '#1a1626', name: { ko: '심연 사슬갑옷', th: 'เสื้อเกราะโซ่ห้วงลึก', en: 'Abyss hauberk' } },
  // 146차 14층 반쪽빵 골목의 고유 물건 — 반달 쌍검(두 손 · 빠르게) · 그을린 반달 펜던트(치명타 +1% · 방어 +1, 방어 사다리 밖: 특별한 힘이 주인)
  { key: 'twinmoon', cat: 'weapon', price: 2_520_000, atk: 19, dual: true, hell: true, floor: 14, store: 'drop', sprite: 'twinmoon', icon: 'twinmoon', wtint: '#d8cfc0#3a2414', name: { ko: '반달 쌍검', th: 'ดาบคู่จันทร์ครึ่งเสี้ยว', en: 'Half-moon twin blades' } },
  { key: 'halfmoonpendant', cat: 'armor', price: 840_000, wear: 'neck', hell: true, floor: 14, store: 'drop', icon: 'amulet', tint: '#c89a5a', name: { ko: '그을린 반달 펜던트', th: 'จี้ครึ่งจันทร์ไหม้เกรียม', en: 'Scorched half-moon pendant' } },
  // 147차 14층 빵꼬다리 장수 두미: 구름맛 빵(2층 구르마를 30초 재운다 — 그 30초만 여울이 열린다 · 208차: 10초 → 30초) · 눈물 젖은 빵(하나만 · 하루 한 번 · 흑백 교회에서 조용히 먹는다 · 3시간 동안 신앙 +1)
  { key: 'cloudbread', cat: 'goods', price: 2400, hell: true, store: 'dumi', use: 'cloud', icon: 'cake', kg: 0.1, name: { ko: '구름맛 빵', th: 'ขนมปังรสเมฆ', en: 'Cloud-flavoured bread' } },
  /* 330차: 7층의 '눈물에 절인 빵'과 열쇠가 같아 사도 다른 빵이 들어오고 흑백 교회가 열리지 않던 것 — 열쇠를 나눴다 */ { key: 'tearloaf', cat: 'goods', price: 10000, hell: true, store: 'dumi', use: 'tear', one: true, icon: 'cake', kg: 0.2, name: { ko: '눈물 젖은 빵', th: 'ขนมปังชุ่มน้ำตา', en: 'Tear-soaked bread' } },
  { key: 'halfloaf', cat: 'goods', price: 30, hell: true, floor: 14, store: 'drop', icon: 'cake', kg: 0.1, name: { ko: '빼돌린 반쪽빵', th: 'ขนมปังครึ่งก้อนที่ถูกยักยอก', en: 'Pilfered half-loaf' } }, // 147차: 배급 창에 돌려주면 문이 열린다 (먹을 수 없다)
  { key: 'burntcrust', cat: 'goods', price: 140, heal: 1700, hell: true, floor: 14, store: 'drop', icon: 'cake', name: { ko: '탄 빵 껍질', th: 'เปลือกขนมปังไหม้', en: 'Burnt bread crust' } },
  // 206차 15층 갈라진 우물터: 물은 찬샘만 판다 (하루 한 병) · 우물 바닥물은 두레박메기의 물통이 터질 때 수십 개 · 들판 악마가 아주 드물게
  { key: 'dregwater', cat: 'goods', price: 160, heal: 1150, hell: true, floor: 15, store: 'drop', icon: 'water', name: { ko: '우물 바닥물', th: 'น้ำก้นบ่อ', en: 'Well-bottom water' } },
  { key: 'chansaemwater', cat: 'goods', price: 2400, heal: 3200, hell: true, floor: 15, store: 'chansaem', icon: 'water', name: { ko: '찬샘물', th: 'น้ำจากตาน้ำเย็น', en: 'Cold-spring water' } },
  { key: 'dewshirt', cat: 'armor', price: 900_000, def: 3, hell: true, floor: 15, store: 'drop', clothes: { part: 'top', col: '#9ab4b6' }, icon: 'tee', tint: '#9ab4b6', heatRes: 0.3, thirstSlow: 0.2, name: { ko: '응로복', th: 'เสื้อน้ำค้างเกาะ', en: 'Dewbound shirt' } }, // 216차 15층 드문 상의 (凝露服 · 이슬이 맺힌 듯 엷은 회청빛)
  { key: 'reedmail', cat: 'armor', price: 1_950_000, def: 21, kg: 4.2, hell: true, floor: 15, store: 'drop', sprite: 'jacket', icon: 'jacket', tint: '#8c9a58', res: { heat: 0.35 }, name: { ko: '물 먹인 갈대 갑옷', th: 'เกราะต้นอ้อชุ่มน้ำ', en: 'Soaked-reed armour' } }, // 352차 15층 드랍: 더위 저항 갑옷 (방어력은 13층 심연 사슬갑옷 24보다 낮다)
  { key: 'foulwater', cat: 'goods', price: 40, heal: 300, hell: true, floor: 15, store: 'drop', icon: 'water', tint: '#8a9a5a', foul: true, name: { ko: '오염된 물', th: 'น้ำปนเปื้อน', en: 'Fouled water' } }, // 216차 15층: 갈증은 풀리지만 1분 동안 중독
  // 332차 모라의 공짜 딤섬 세 가지 (가게 · 노점에는 없다 — 사람끼리만, 같은 것을 가진 사람과는 거래되지 않는다) · 온사의 보리죽
  // 334차 모라의 딤섬 게임: 열둘까지 — 어느 것이 꽝인지는 판(state.dimg)만 안다. 이름 · 그림 · 살펴본 글은 모두 같다
  ...Array.from({ length: 12 }, (_, k): ItemDef => ({ key: `dimg${k + 1}`, cat: 'goods', price: 10, heal: 1, hell: true, use: 'dimsum', store: 'gift', icon: 'dimsum4', name: { ko: X334.ko.dimName, th: X334.th.dimName, en: X334.en.dimName } })),
  { key: 'moradim1', cat: 'goods', price: 10, heal: 1, hell: true, use: 'dimsum', store: 'gift', icon: 'dimsum1', name: { ko: '모라의 새우 딤섬', th: 'ติ่มซำกุ้งของโมรา', en: 'Mora’s shrimp dim sum' } },
  { key: 'moradim2', cat: 'goods', price: 10, heal: 1, hell: true, use: 'dimsum', store: 'gift', icon: 'dimsum2', name: { ko: '모라의 돼지 딤섬', th: 'ติ่มซำหมูของโมรา', en: 'Mora’s pork dim sum' } },
  { key: 'moradim3', cat: 'goods', price: 10, heal: 1, hell: true, use: 'dimsum', store: 'gift', icon: 'dimsum3', name: { ko: '모라의 부추 딤섬', th: 'ติ่มซำกุยช่ายของโมรา', en: 'Mora’s chive dim sum' } },
  { key: 'onsaporridge', cat: 'goods', price: 60, heal: 1700, hell: true, store: 'gift', icon: 'porridge', name: { ko: '온사의 보리죽', th: 'โจ๊กข้าวบาร์เลย์ของออนซา', en: 'Onsa’s barley porridge' } },
  // 331차 16층 지워진 문패길: 저항 · 특수 효과가 붙은 것은 방어력이 그때까지의 가장 좋은 것보다 낮다 (방패 6 · 장갑 4 가 가장 높다)
  { key: 'coldbun', cat: 'goods', price: 180, heal: 2000, hell: true, floor: 16, store: 'drop', icon: 'cake', name: { ko: '식은 이사떡', th: 'ขนมขึ้นบ้านใหม่เย็นชืด', en: 'Cold moving-day rice cake' } },
  { key: 'fleecetee', cat: 'armor', price: 950_000, def: 3, hell: true, floor: 16, store: 'drop', clothes: { part: 'top', col: '#a4643c' }, icon: 'tee', tint: '#a4643c', res: { cold: 0.3 }, name: { ko: '냉골살이 기모 티셔츠', th: 'เสื้อยืดบุขนของคนห้องหนาว', en: 'Cold-room fleece tee' } }, // 352차 16층 드랍: 추위 저항
  { key: 'scratchplate', cat: 'goods', price: 260, hell: true, floor: 16, store: 'drop', icon: 'note', kg: 0.3, name: { ko: '이름이 긁힌 문패', th: 'ป้ายชื่อที่ถูกขูด', en: 'Scratched nameplate' } },
  { key: 'plateshield', cat: 'armor', price: 1_050_000, def: 4, hell: true, floor: 16, store: 'drop', sprite: 'shield', icon: 'shield', tint: '#8a6a44', metal: '#c8b890', res: { burn: 0.15 }, name: { ko: '문패 방패', th: 'โล่ป้ายชื่อ', en: 'Nameplate shield' } },
  { key: 'rubberglove', cat: 'armor', price: 1_000_000, def: 2, hell: true, floor: 16, store: 'drop', sprite: 'gloves', icon: 'gloves', tint: '#d8a02a', haste: 0.04, name: { ko: '전기기사의 고무장갑', th: 'ถุงมือยางช่างไฟ', en: 'Lineman’s rubber gloves' } },
  { key: 'wirelash', cat: 'weapon', price: 2_900_000, atk: 15, reach: 2.8, kg: 2.4, hell: true, floor: 16, store: 'drop', sprite: 'whip', icon: 'whip', wtint: '#2a262c#d8a02a', name: { ko: '전선 채찍', th: 'แส้สายไฟ', en: 'Wire whip' } },
  // 342차: 16층 층주 막인이 떨구는 계량기 셋과 전선 채찍으로 재단사가 짓는다 — 맞은 상대가 감전되어 2.5초 굼떠진다 (다섯에 하나꼴)
  { key: 'makinmeter', cat: 'goods', price: 9000, hell: true, store: 'drop', kg: 0.8, name: { ko: '막인의 계량기', th: 'มิเตอร์ไฟของมักอิน', en: "Makin's meter" } },
  { key: 'voltlash', cat: 'weapon', price: 6_400_000, atk: 17, reach: 2.9, kg: 2.6, hell: true, store: 'drop', zap: 0.2, sprite: 'whip', icon: 'whip', wtint: '#1c2a38#7ad8ff', name: { ko: '전기 채찍', th: 'แส้ไฟฟ้า', en: 'Volt whip' } },
  { key: 'saltcrust', cat: 'goods', price: 150, heal: 1800, hell: true, floor: 15, store: 'drop', icon: 'cake', name: { ko: '소금 앉은 마른 떡', th: 'ขนมแห้งเกาะเกลือ', en: 'Salt-crusted dry cake' } },
  { key: 'sawpail', cat: 'weapon', price: 2_700_000, atk: 20, two: true, hell: true, floor: 15, store: 'drop', sprite: 'maul', icon: 'maul', wtint: '#4a3a2a#c8d8e0', name: { ko: '톱니 두레', th: 'ถังตักฟันเลื่อย', en: 'Saw-toothed pail' } },
  { key: 'dripring', cat: 'armor', price: 900_000, wear: 'ring', hell: true, floor: 15, store: 'drop', icon: 'ring', tint: '#9ad8e8', name: { ko: '마르지 않는 이슬 반지', th: 'แหวนน้ำค้างไม่เหือด', en: 'Ring of the never-drying dew' } },
  { key: 'fallenstar', cat: 'armor', price: 780_000, wear: 'neck', hell: true, floor: 13, store: 'drop', icon: 'amulet', tint: '#c8d0ff', name: { ko: '떨어진 별 조각', th: 'เศษดาวที่ร่วงหล่น', en: 'Shard of a fallen star' } },
  // 214차 서큐버스의 레오타드: 서큐버스 곁에서 444번 쉬면 선물로 (어느 층의 서큐버스든 · 444번마다, 지니고 있지 않으면) — 여성만 · 몸에 붙는 진홍 공단 레오타드와 비치는 검은 스타킹 · 춤
  { key: 'succleotard', cat: 'armor', price: 4_440, def: 6, kg: 0.3, hell: true, store: 'gift', keep: true, femOnly: true, dance: true, one: true, wearAs: 'leotard', clothes: { part: 'top', col: '#5e0a1c', legs: '#141018' }, icon: 'leotard', tint: '#5e0a1c', name: { ko: '서큐버스의 레오타드', th: 'ชุดลีโอตาร์ดของซัคคิวบัส', en: "Succubus's Leotard" } },
  { key: 'starsilk', cat: 'armor', price: 900_000, def: 4, hell: true, floor: 13, store: 'drop', clothes: { part: 'top', col: '#6b4fb0' }, icon: 'tee', tint: '#6b4fb0', name: { ko: '꺼진 별빛 비단 속셔츠', th: 'เสื้อซับในผ้าไหมแสงดาวที่ดับไป', en: 'Dead-starlight silk undershirt' } }, // 122차 13층 상의 (드랍으로만)
  { key: 'thronetear', cat: 'armor', price: 2_700_000, wear: 'ear', hell: true, store: 'drop', icon: 'earring', tint: '#c8a040', name: { ko: '빈 왕좌의 귀걸이', th: 'ต่างหูแห่งบัลลังก์ว่าง', en: 'Earring of the Empty Throne' } },
  { key: 'starlessring', cat: 'armor', price: 3_600_000, wear: 'ring', hell: true, store: 'drop', icon: 'ring', tint: '#3a2a6a', name: { ko: '별 없는 반지', th: 'แหวนไร้ดาว', en: 'Starless ring' } },
  // 60차 3단계 10층 몰로가 장비를 뜯어 주는 가루 (열두 줌이면 템브라 파편 하나) · 13층 별을 세는 자의 장식 (돈으로는 못 산다)
  { key: 'tpowder', cat: 'goods', price: 150, hell: true, store: 'drop', icon: 'tpowder', unit: 'g', name: { ko: '미정제 에틸라 파우더', th: 'ผงเอทิลาดิบ', en: 'Unrefined Ethyla powder' } }, // 88차: 1그램이 하나 (100g = 순수한 가루 하나 = 파편 열세 개 값)
  { key: 'starmote', cat: 'armor', price: 1, wear: 'ear', hell: true, cross: true, store: 'star', icon: 'earring', tint: '#e8f0ff', name: { ko: '별 부스러기 귀걸이', th: 'ต่างหูเศษดาว', en: 'Stardust earring' } },
  { key: 'starcloak', cat: 'armor', price: 1, def: 2, wear: 'back', hell: true, cross: true, store: 'star', icon: 'cape', tint: '#141a3a', cape: { regen: 0.3 }, name: { ko: '별밤 망토', th: 'ผ้าคลุมคืนดาว', en: 'Starry-night cloak' } },
  { key: 'starveil', cat: 'armor', price: 1, wear: 'neck', hell: true, cross: true, store: 'star', icon: 'amulet', tint: '#b8c8ff', name: { ko: '은하 목도리', th: 'ผ้าพันคอทางช้างเผือก', en: 'Milky Way scarf' } },
  // 107차 우주새 깃털: 13층 계단 앞 인시토르가 백만에 하나 떨군다 (0.0001%). 무게 없음 · 버릴 수 없음 · 거래는 됨 · 세계를 건너도, 새 생에도 남는다
  { key: 'ujufeather', cat: 'goods', price: 0, kg: 0, cross: true, keep: true, store: 'drop', icon: 'ujufeather', name: { ko: '우주새 깃털', th: 'ขนของนกจักรวาล', en: 'Cosmic Bird feather' } },
  // 308차 할 일(퀘스트)의 물건 — 이름은 quest308.ts 의 item 과 같다
  { key: 'qpage', cat: 'goods', price: 0, kg: 0.1, cross: true, keep: true, quest: true, store: 'drop', icon: 'qpage', name: { ko: '찢어진 예약장부', th: 'สมุดจองที่ขาด', en: 'Torn appointment book' } },
  { key: 'qletter', cat: 'goods', price: 0, kg: 0.05, cross: true, keep: true, quest: true, store: 'drop', icon: 'qpage', name: { ko: '템포의 편지', th: 'จดหมายของเทมโป', en: 'Tempo’s letter' } }, // 332차 할 일 19
  { key: 'qcard', cat: 'goods', price: 0, kg: 0, cross: true, keep: true, quest: true, store: 'drop', icon: 'qcard', name: { ko: '천국보장보험 명함', th: 'นามบัตรประกันรับรองสวรรค์', en: 'Heaven Guarantee Insurance card' } }, // 337차 천국을 믿을 건가요?
  { key: 'qsciss', cat: 'goods', price: 0, kg: 0.2, cross: true, keep: true, quest: true, store: 'drop', icon: 'qsciss', name: { ko: '피 묻은 가위', th: 'กรรไกรเปื้อนเลือด', en: 'Bloody scissors' } }, // 337차 두 개의 나무 젓가락 끝 맞추기
  { key: 'qpaper', cat: 'goods', price: 0, kg: 0.2, cross: true, keep: true, quest: true, store: 'drop', icon: 'qpaper', name: { ko: '신문봉투', th: 'ซองหนังสือพิมพ์', en: 'Newspaper envelope' } },
  { key: 'qcollar', cat: 'goods', price: 0, kg: 0.1, cross: true, keep: true, quest: true, store: 'drop', icon: 'qcollar', name: { ko: '애완동물 목걸이', th: 'ปลอกคอสัตว์เลี้ยง', en: 'Pet collar' } },
  { key: 'qpet', cat: 'goods', price: 0, kg: 0, cross: true, keep: true, quest: true, store: 'drop', icon: 'qpet', name: { ko: '날개 달린 짐승', th: 'สัตว์มีปีก', en: 'Winged animal' } },
  { key: 'qlift1', cat: 'goods', price: 0, kg: 0, cross: true, keep: true, quest: true, store: 'drop', icon: 'qlift1', name: { ko: '지옥엘리베이터 1층 이동권', th: 'ตั๋วลิฟต์นรกไปชั้น 1', en: 'Hell elevator pass: floor 1' } },
  { key: 'qkey', cat: 'goods', price: 0, kg: 0.1, cross: true, keep: true, quest: true, store: 'drop', icon: 'qkey', name: { ko: '맞지 않는 열쇠', th: 'กุญแจที่ไม่เข้ากับอะไร', en: 'The key that fits nothing' } },
  { key: 'qchoco', cat: 'goods', price: 0, kg: 0, cross: true, keep: true, quest: true, store: 'drop', icon: 'qchoco', name: { ko: '초코파이', th: 'ช็อกโกพาย', en: 'Choco pie' } },
  { key: 'qbulg', cat: 'goods', price: 0, kg: 0, cross: true, keep: true, quest: true, store: 'drop', icon: 'qbulg', name: { ko: '금빛 총알', th: 'กระสุนสีทอง', en: 'Golden bullet' } }, // 311차 카차리의 여인 — 천국의 노을 · 황색날개에게 선물할 수 있다
  { key: 'qbuls', cat: 'goods', price: 0, kg: 0, cross: true, keep: true, quest: true, store: 'drop', icon: 'qbuls', name: { ko: '은빛 총알', th: 'กระสุนสีเงิน', en: 'Silver bullet' } },
  { key: 'qdica', cat: 'goods', price: 0, kg: 0.2, keep: true, quest: true, store: 'drop', icon: 'qdica', name: { ko: '디카 토마토소스 통조림', th: 'ปลาดิกาในซอสมะเขือเทศกระป๋อง', en: 'Canned dica in tomato sauce' } }, // 311차 성실한 어부
  { key: 'qbusenv', cat: 'goods', price: 0, kg: 0, keep: true, quest: true, store: 'drop', icon: 'qbusenv', name: { ko: '차장의 봉투', th: 'ซองของกระเป๋ารถ', en: 'Conductor\'s envelope' } }, // 312차 차장의 부탁
  { key: 'qtsack', cat: 'goods', price: 0, kg: 0.5, keep: true, quest: true, store: 'drop', icon: 'qtsack', name: { ko: '젖은 공구 자루', th: 'กระสอบเครื่องมือเปียก', en: 'Wet tool sack' } }, // 312차 떠내려간 자루
  { key: 'qshoe', cat: 'goods', price: 0, kg: 0.8, keep: true, quest: true, store: 'drop', icon: 'qshoe', name: { ko: X319Q.ko.item.qshoe, th: X319Q.th.item.qshoe, en: X319Q.en.item.qshoe } }, // 319차 두바이의 할 일
  { key: 'qpair', cat: 'goods', price: 0, kg: 0.8, keep: true, quest: true, store: 'drop', icon: 'qpair', name: { ko: X319Q.ko.item.qpair, th: X319Q.th.item.qpair, en: X319Q.en.item.qpair } }, // 319차 두바이의 할 일
  { key: 'qjar', cat: 'goods', price: 0, kg: 1.2, keep: true, quest: true, store: 'drop', icon: 'qjar', name: { ko: X319Q.ko.item.qjar, th: X319Q.th.item.qjar, en: X319Q.en.item.qjar } }, // 319차 두바이의 할 일
  { key: 'qcandy', cat: 'goods', price: 0, kg: 0, cross: true, keep: true, quest: true, store: 'drop', icon: 'qcandy', name: { ko: '사탕봉지', th: 'ถุงลูกอม', en: 'Bag of candy' } },
  { key: 'qhalf', cat: 'goods', price: 0, kg: 0.1, cross: true, keep: true, quest: true, store: 'drop', icon: 'qhalf', name: { ko: '반쪽 빵', th: 'ขนมปังครึ่งก้อน', en: 'Half a loaf' } },
  { key: 'qsack', cat: 'goods', price: 0, kg: 0, cross: true, keep: true, quest: true, store: 'drop', icon: 'qsack', name: { ko: '노전 100억 자루', th: 'ถุงหนึ่งหมื่นล้านโอบอล', en: 'Sack of ten billion obols' } },
  // 342차 천국의 구름 식료품점 (모두 공짜 · 한 가지에 셋까지) · 할 일 22 온사의 마늘밥
  { key: 'hvokmi', cat: 'goods', price: 0, kg: 0.3, heal: 60, heaven: true, store: 'hvgrocer', name: { ko: '옥미', th: 'ข้าวหยก', en: 'Jade rice' } },
  { key: 'hvgarlic', cat: 'goods', price: 0, kg: 0.3, heal: 60, heaven: true, store: 'hvgrocer', name: { ko: '은마늘', th: 'กระเทียมเงิน', en: 'Silver garlic' } },
  { key: 'hvcabbage', cat: 'goods', price: 0, kg: 0.3, heal: 60, heaven: true, store: 'hvgrocer', name: { ko: '구름 배추', th: 'ผักกาดเมฆ', en: 'Cloud cabbage' } },
  { key: 'hvtofu', cat: 'goods', price: 0, kg: 0.3, heal: 60, heaven: true, store: 'hvgrocer', name: { ko: '새벽 두부', th: 'เต้าหู้รุ่งสาง', en: 'Daybreak tofu' } },
  { key: 'hvsalt', cat: 'goods', price: 0, kg: 0.3, heal: 60, heaven: true, store: 'hvgrocer', name: { ko: '별소금', th: 'เกลือดาว', en: 'Star salt' } },
  { key: 'hvfloategg', cat: 'goods', price: 0, kg: 0.3, heal: 60, heaven: true, store: 'hvgrocer', name: { ko: '뜨는 달걀', th: 'ไข่ลอย', en: 'Floating egg' } },
  { key: 'hvtomato', cat: 'goods', price: 0, kg: 0.3, heal: 60, heaven: true, store: 'hvgrocer', name: { ko: '저녁놀 토마토', th: 'มะเขือเทศยามเย็น', en: 'Sundown tomato' } },
  { key: 'hvpea', cat: 'goods', price: 0, kg: 0.3, heal: 60, heaven: true, store: 'hvgrocer', name: { ko: '종소리 완두', th: 'ถั่วเสียงระฆัง', en: 'Chime peas' } },
  { key: 'hvscallion', cat: 'goods', price: 0, kg: 0.3, heal: 60, heaven: true, store: 'hvgrocer', name: { ko: '깃털 파', th: 'ต้นหอมขนนก', en: 'Feather scallion' } },
  { key: 'hvtrout', cat: 'goods', price: 0, kg: 0.3, heal: 60, heaven: true, store: 'hvgrocer', name: { ko: '무지개 송어', th: 'ปลาเทราต์สายรุ้ง', en: 'Rainbow trout' } },
  { key: 'hvlemon', cat: 'goods', price: 0, kg: 0.3, heal: 60, heaven: true, store: 'hvgrocer', name: { ko: '후광 레몬', th: 'เลมอนรัศมี', en: 'Halo lemon' } },
  { key: 'hvshroom', cat: 'goods', price: 0, kg: 0.3, heal: 60, heaven: true, store: 'hvgrocer', name: { ko: '인사하는 버섯', th: 'เห็ดทักทาย', en: 'Greeting mushroom' } },
  { key: 'hvchili', cat: 'goods', price: 0, kg: 0.3, heal: 60, heaven: true, store: 'hvgrocer', name: { ko: '천둥 고추', th: 'พริกฟ้าร้อง', en: 'Thunder chilli' } },
  { key: 'hvapple', cat: 'goods', price: 0, kg: 0.3, heal: 60, heaven: true, store: 'hvgrocer', name: { ko: '첫 사과', th: 'แอปเปิลลูกแรก', en: 'First apple' } },
  { key: 'hvflour', cat: 'goods', price: 0, kg: 0.3, heal: 60, heaven: true, store: 'hvgrocer', name: { ko: '아침 밀가루', th: 'แป้งยามเช้า', en: 'Morning flour' } },
  { key: 'hvpumpkin', cat: 'goods', price: 0, kg: 0.3, heal: 60, heaven: true, store: 'hvgrocer', name: { ko: '등불 호박', th: 'ฟักทองตะเกียง', en: 'Lantern pumpkin' } },
  { key: 'qgrice', cat: 'goods', price: 0, kg: 0.4, cross: true, keep: true, quest: true, store: 'drop', name: { ko: '온사의 마늘밥', th: 'ข้าวกระเทียมของออนซา', en: 'Onsa\'s garlic rice' } },
  { key: 'qegg', cat: 'goods', price: 0, kg: 0.1, cross: true, keep: true, quest: true, store: 'drop', icon: 'qegg', name: { ko: '모이의 계란', th: 'ไข่ของโมอี', en: 'Moi’s egg' } },
  { key: 'qpill', cat: 'goods', price: 0, kg: 0, cross: true, keep: true, quest: true, store: 'drop', icon: 'qpill', name: { ko: '하얀 알약', th: 'ยาเม็ดสีขาว', en: 'White pill' } },
  { key: 'qwater', cat: 'goods', price: 0, kg: 18.9, cross: true, keep: true, quest: true, store: 'drop', icon: 'qwater', name: { ko: '18.9kg 생수통', th: 'ถังน้ำดื่ม 18.9 กก.', en: '18.9 kg water jug' } },
  { key: 'jugwater', cat: 'goods', price: 4, heal: 130, kg: 0.15, cross: true, store: 'drop', icon: 'water', name: { ko: '생수', th: 'น้ำดื่ม', en: 'Drinking water' } }, // 310차 생수통의 물: 천국에서 온 물이라 어느 세계에서나 마신다 (현실의 '물'은 지옥에서 못 마셨다)
  // 60차 떠도는 반딧불이의 등롱 (어둠 속을 비춘다 · 8층부터 칠흑 같은 곳이 있다) · 8층 루카의 길들이기 주문서
  { key: 'fflantern', cat: 'goods', price: 24_000, hell: true, store: 'firefly', icon: 'lantern', name: { ko: '반딧불이 등롱', th: 'โคมหิ่งห้อย', en: 'Firefly lantern' } },
  { key: 'tamescroll', cat: 'goods', price: 2_400, hell: true, store: 'luka', use: 'tame', icon: 'scroll', name: { ko: '길들이기 주문서', th: 'ม้วนคาถาฝึกสัตว์', en: 'Taming scroll' } },
  { key: 'drownlocket', cat: 'armor', price: 330_000, wear: 'neck', hell: true, floor: 7, store: 'drop', icon: 'amulet', tint: '#5a8a8a', name: { ko: '익사자의 로켓', th: 'ล็อกเก็ตของผู้จมน้ำ', en: "Drowned man's locket" } },
  // 59차 현실의 드랍 전용: 가게에서 팔지 않는다 · 거리의 적이 아주 드물게 떨군다
  // ───── 172차 현실 장신구: 보석 가게 · 백화점에서 판다 — 아주 비싸고 방어는 1뿐 (지니는 값 · 되팔 값이 이유) ─────
  { key: 'goldring', cat: 'armor', price: 48_000, wear: 'ring', store: 'jewel', icon: 'ring', tint: '#e2b43a', name: { ko: '18K 금반지', th: 'แหวนทอง 18K', en: '18K gold ring' } },
  { key: 'platinumband', cat: 'armor', price: 96_000, wear: 'ring', store: 'jewel', icon: 'ring', tint: '#d6dbe2', name: { ko: '백금 반지', th: 'แหวนแพลทินัม', en: 'Platinum band' } },
  { key: 'diamondring', cat: 'armor', price: 680_000, wear: 'ring', store: 'jewel', icon: 'ring', tint: '#eaf4ff', name: { ko: '1캐럿 다이아몬드 반지', th: 'แหวนเพชร 1 กะรัต', en: '1-carat diamond ring' } },
  { key: 'goldnecklace', cat: 'armor', price: 72_000, wear: 'neck', store: 'jewel', icon: 'amulet', tint: '#e8c040', name: { ko: '18K 금목걸이', th: 'สร้อยคอทองคำ 18K', en: '18K gold necklace' } },
  { key: 'goldwatch', cat: 'armor', price: 190_000, wear: 'wrist', kg: 0.2, store: 'drop', sprite: 'wristwatch', icon: 'wristwatch', tint: '#e2b84a', name: { ko: '금시계', th: 'นาฬิกาทองคำ', en: 'Gold wristwatch' } }, // 329차 물방울 섬의 별장 주인
  { key: 'pearlnecklace', cat: 'armor', price: 145_000, wear: 'neck', store: 'jewel', icon: 'amulet', tint: '#f4efe4', name: { ko: '진주 목걸이', th: 'สร้อยคอไข่มุก', en: 'Pearl necklace' } },
  { key: 'goldhoops', cat: 'armor', price: 34_000, wear: 'ear', store: 'jewel', icon: 'earring', tint: '#e2b43a', name: { ko: '금 링 귀걸이', th: 'ต่างหูห่วงทอง', en: 'Gold hoop earrings' } },
  { key: 'diamondstuds', cat: 'armor', price: 210_000, wear: 'ear', store: 'jewel', icon: 'earring', tint: '#eef6ff', name: { ko: '다이아몬드 귀걸이', th: 'ต่างหูเพชร', en: 'Diamond stud earrings' } },
  // 172차: 나라마다 그 나라다운 무기 · 방어구 하나를 거리 가게에서 판다 (store 'nation' · city — 어느 가게인지는 NATION_SHOP)
  //   프랑스(파리 옷 가게): 왕실 총사의 푸른 망토(카자크) 복각품 · 태국(방콕 기념품 · 골동품 가게): 크라비 · 한국(서울 기념품 가게): 환도 · 홍콩(거리 행상): 류엽도
  { key: 'krabi', cat: 'weapon', price: 12_000, atk: 8, store: 'nation', city: 'bkk', sprite: 'saber', icon: 'saber', wtint: '#dfe4ea#b8862e', name: { ko: '크라비 복각품', th: 'กระบี่จำลอง', en: 'Krabi replica' } },
  { key: 'hwando', cat: 'weapon', price: 12_000, atk: 8, store: 'nation', city: 'seoul', sprite: 'katana', icon: 'katana', wtint: '#d8dde3#2a1a14', name: { ko: '환도 복각품', th: 'ดาบฮวันโดจำลอง', en: 'Hwando replica' } },
  { key: 'liuyedao', cat: 'weapon', price: 12_000, atk: 8, store: 'nation', city: 'hk', sprite: 'saber', icon: 'saber', wtint: '#e2e6ea#a82424', name: { ko: '류엽도 복각품', th: 'ดาบใบหลิวจำลอง', en: 'Willow-leaf saber replica' } },
  { key: 'bowie', cat: 'weapon', price: 12_000, atk: 8, store: 'nation', city: 'nyc', sprite: 'dagger', icon: 'dagger', wtint: '#e2e6ea#5c3a22', name: { ko: '보위 나이프 복각품', th: 'มีดโบวีจำลอง', en: 'Bowie knife replica' } }, // 187차 뉴욕 철물점 (개척 시대의 큰 사냥칼)
  { key: 'montuvio', cat: 'weapon', price: 6_300, atk: 8, store: 'nation', city: 'baba', sprite: 'machete', icon: 'machete', wtint: '#dfe4e8#7a4a24', name: { ko: '몬투비오 마체테 복각품', th: 'มีดพร้ามอนตูเบียจำลอง', en: 'Montuvio machete replica' } }, // 311차 바바오요 철물점 (목동의 검술에 쓰던 긴 마체테)
  { key: 'khanjar', cat: 'weapon', price: 11_100, atk: 8, store: 'nation', city: 'dubai', sprite: 'dagger', icon: 'dagger', tint: '#e8dcc0', wtint: '#e8e4da#c8a040', name: { ko: '칸자르 복각품', th: 'มีดคันจาร์จำลอง', en: 'Khanjar replica' } }, // 230차 두바이 금 장신구 상인 (굽은 날 · 은줄 감은 칼집 — 장식용 복각)
  // 230차 두바이 금 장신구 상인: 그날 금 시세(22K 그램당 AED 413 언저리) + 세공비 — 무게대로
  { key: 'dxgoldchain', cat: 'armor', price: 86_000, wear: 'neck', store: 'dxgold', icon: 'amulet', tint: '#f0b828', name: { ko: '22K 금 사슬 목걸이 (20g)', th: 'สร้อยคอทอง 22K (20 กรัม)', en: '22K gold chain (20 g)' } },
  { key: 'dxgoldcoin', cat: 'armor', price: 35_600, wear: 'neck', store: 'dxgold', icon: 'amulet', tint: '#ffd040', name: { ko: '24K 금화 펜던트 (8g)', th: 'จี้เหรียญทอง 24K (8 กรัม)', en: '24K gold coin pendant (8 g)' } },
  { key: 'dxgoldring', cat: 'armor', price: 26_400, wear: 'ring', store: 'dxgold', icon: 'ring', tint: '#e8a820', name: { ko: '21K 아라베스크 금반지 (6g)', th: 'แหวนทองลายอาหรับ 21K (6 กรัม)', en: '21K arabesque gold ring (6 g)' } },
  { key: 'dxgoldhoops', cat: 'armor', price: 22_200, wear: 'ear', store: 'dxgold', icon: 'earring', tint: '#f0b828', name: { ko: '22K 초승달 금 귀걸이 (5g)', th: 'ต่างหูทองเสี้ยวจันทร์ 22K (5 กรัม)', en: '22K crescent gold earrings (5 g)' } },
  { key: 'casaque', cat: 'armor', price: 15_000, def: 2, wear: 'back', store: 'nation', city: 'paris', sprite: 'trench', icon: 'cape', tint: '#24408e', cape: { swift: 0.04 }, name: { ko: '총사의 푸른 망토', th: 'ผ้าคลุมสีน้ำเงินของทหารเสือ', en: "Musketeer's blue casaque" } },
  // 297차 무에타이 장비: 방콕 얼음 밑 링에서 이긴 사람에게만 (muay297.ts) — 맨손일 때 힘을 쓴다
  { key: 'mongkol', cat: 'armor', price: 36_000, def: 1, fist: 5, fistCrit: 2, kg: 0.1, store: 'drop', sprite: 'mongkol', icon: 'mongkol', tint: '#b8242c', metal: '#f0c63c', name: { ko: '스승의 몽콘', th: 'มงคลของครู', en: "Teacher's mongkol" } },
  { key: 'prajioud', cat: 'armor', price: 28_000, wear: 'wrist', fist: 4, kg: 0.1, store: 'drop', sprite: 'prajioud', icon: 'prajioud', tint: '#b8242c', metal: '#f0c63c', name: { ko: '쁘라찌앗', th: 'ประเจียด', en: 'Prajioud armbands' } },
  { key: 'goldchain', cat: 'armor', price: 10500, wear: 'neck', store: 'drop', icon: 'amulet', tint: '#e0b437', name: { ko: '끊어진 금목걸이', th: 'สร้อยทองขาด', en: 'Snapped gold chain' } },
  { key: 'amulet', cat: 'armor', price: 18000, wear: 'neck', store: 'drop', icon: 'amulet', tint: '#c8a060', name: { ko: '낡은 부적 목걸이', th: 'สร้อยพระเครื่องเก่า', en: 'Worn amulet necklace' } },
  { key: 'hoekal', cat: 'weapon', price: 3_200, atk: 6, store: 'drop', sprite: 'knife', icon: 'hoekal', wtint: '#eef4f8#d8b888', name: { ko: '회칼', th: 'มีดแล่ปลา', en: 'Sashimi knife' } }, // 328차 서울의 조폭이 떨군다 (총 대신)
  { key: 'signetring', cat: 'armor', price: 36000, wear: 'ring', store: 'drop', icon: 'ring', tint: '#d8b048', name: { ko: '두목의 인장 반지', th: 'แหวนตราของหัวหน้าแก๊ง', en: "Boss's signet ring" } },
  { key: 'kevlar', cat: 'armor', price: 27000, def: 6, store: 'drop', sprite: 'vest', icon: 'vest', tint: '#22262a', name: { ko: '낡은 방탄조끼', th: 'เสื้อเกราะกันกระสุนเก่า', en: 'Worn bulletproof vest' } },
  { key: 'goldbat', cat: 'weapon', price: 15000, atk: 7, store: 'drop', sprite: 'bat', icon: 'bat', wtint: '#e0b437#8a6a1a', name: { ko: '금칠한 야구방망이', th: 'ไม้เบสบอลพ่นทอง', en: 'Gold-painted bat' } },
  { key: 'lottobundle', cat: 'goods', price: 80, store: 'drop', name: { ko: '꽝 복권 다발', th: 'ลอตเตอรี่ไม่ถูกรางวัลปึกหนึ่ง', en: 'Bundle of losing lottery tickets' } },
  // 48차 황색날개의 가게 (천국 돈 · 천국에서만 쓰고 입는다) — 칼은 팔지 않는다. 먹을 것 · 바를 것 · 흰 옷
  { key: 'manna', cat: 'goods', price: 40, heal: 90, heaven: true, store: 'yw', icon: 'croissant', name: { ko: '만나', th: 'มานา', en: 'Manna' } },
  // 88차 천국의 에틸라 상품: 지옥 땅의 가루를 걸러 담았다는 비싼 물 · 사탕 (영혼이 단단해진다고들 믿는다 — 효과는 그냥 마실 것 · 먹을 것)
  { key: 'ethwater', cat: 'goods', price: 900, heal: 130, heaven: true, store: 'yw', name: { ko: '에틸라 생수', th: 'น้ำแร่เอทิลา', en: 'Ethyla spring water' } },
  { key: 'ethcandy', cat: 'goods', price: 420, heal: 70, heaven: true, store: 'yw', name: { ko: '에틸라 사탕', th: 'ลูกอมเอทิลา', en: 'Ethyla drop' } },
  { key: 'milkhoney', cat: 'goods', price: 30, heal: 60, heaven: true, store: 'yw', icon: 'lassi', name: { ko: '젖과 꿀', th: 'นมกับน้ำผึ้ง', en: 'Milk and honey' } },
  // 139차 천국의 술: 마시면 볼이 달아오르고 한동안 구애하는 이 · 아큐버스가 멀리서도 알아보고 몰려든다 (임시 체력 +1은 다른 천국 음식과 같다)
  { key: 'hnectar', cat: 'goods', price: 120, heal: 60, heaven: true, store: 'yw', icon: 'hnectar', name: { ko: '넥타르', th: 'น้ำทิพย์', en: 'Nectar' } },
  { key: 'cloudcake', cat: 'goods', price: 90, heal: 140, heaven: true, store: 'yw', icon: 'cake', name: { ko: '구름 케이크', th: 'เค้กก้อนเมฆ', en: 'Cloud cake' } },
  { key: 'featherbalm', cat: 'goods', price: 150, heal: 220, heaven: true, store: 'yw', icon: 'bandage', tint: '#f6f0dc', name: { ko: '깃털 연고', th: 'ขี้ผึ้งขนนก', en: 'Feather balm' } },
  { key: 'lifefruit', cat: 'goods', price: 300, heal: 420, heaven: true, store: 'yw', icon: 'donut', name: { ko: '생명나무 열매', th: 'ผลจากต้นไม้แห่งชีวิต', en: 'Fruit of the tree of life' } },
  { key: 'hvrobe', cat: 'armor', price: 1200, def: 2, heaven: true, store: 'yw', sprite: 'trench', icon: 'trench', tint: '#f4f0e6', name: { ko: '흰 세마포 겉옷', th: 'เสื้อคลุมผ้าลินินสีขาว', en: 'White linen robe' } },
  { key: 'hvjeoksam', cat: 'armor', price: 500, def: 1, heaven: true, store: 'yw', clothes: { part: 'top', col: '#f1ede2' }, icon: 'shirt', tint: '#f1ede2', name: { ko: '흰 모시 적삼', th: 'เสื้อป่านรามีสีขาว', en: 'White ramie shirt' } }, // 76차 상의
  // 50차 등 칸: 방어력 0~2 · 특수 기능 하나 · 몸에 그리지 않는다
  { key: 'porterbag', cat: 'goods', price: 12_000, store: 'tools', carry: 8, icon: 'porterbag', name: { ko: '짐꾼 가방', th: 'เป้คนแบกของ', en: "Porter's pack" } }, // 54차 무게 한도 +20 → 279차: 가방은 모두 비싸게 · 일하는 가방 +8 (백화점 2~10 · 전투 가방 10~20 사이에 맞춤)
  { key: 'handcart', cat: 'goods', price: 6800, store: 'tools', carry: 60, slow: 0.1, cart: true, icon: 'handcart', name: { ko: '리어카', th: 'รถเข็นของ', en: 'Handcart' } }, // 54차 무게 한도 +60 · 걸음 −10%
  { key: 'hporterbag', cat: 'goods', price: 8000, hell: true, store: 'hjunk', carry: 10, icon: 'porterbag', tint: '#5a3a2a', name: { ko: '넝마 짐 보따리', th: 'ห่อสัมภาระผ้าขี้ริ้ว', en: 'Rag bundle pack' } }, // 54차 지옥 넝마장수 · 91차: 90닢에 +20은 사기템 → 8,000닢 · +10
  { key: 'hragsack', cat: 'goods', kg: 1.2, price: 26_000, hell: true, store: 'hjunk', carry: 15, icon: 'duffel', tint: '#4a3626', name: { ko: '넝마장수의 큰 자루', th: 'กระสอบใหญ่ของคนขายผ้าขี้ริ้ว', en: "Rag dealer's big sack" } }, // 279차: 13~24층 넝마장수만 (보따리는 12층까지)
  // ── 279차 현실 가방: 백화점 (2~10kg · 모두 비싸다 · 명품은 지어낸 이름) ──
  { key: 'bgtote', cat: 'goods', store: 'dept', kg: 0.5, price: 6900, carry: 2, icon: 'tote', tint: '#d8cdb4', name: { ko: '캔버스 토트백', th: 'กระเป๋าโท้ตผ้าแคนวาส', en: 'Canvas tote' } },
  { key: 'bgmessenger', cat: 'goods', store: 'dept', kg: 1.0, price: 24_000, carry: 3, icon: 'shoulder', tint: '#6a4a32', name: { ko: '가죽 메신저백', th: 'กระเป๋าหนังสะพายข้าง', en: 'Leather messenger bag' } },
  { key: 'bgcitypack', cat: 'goods', store: 'dept', kg: 1.2, price: 36_000, carry: 5, icon: 'porterbag', tint: '#2c3038', name: { ko: '시티 백팩', th: 'เป้ซิตี้', en: 'City backpack' } },
  { key: 'bgduffel', cat: 'goods', store: 'dept', kg: 1.4, price: 58_000, carry: 7, icon: 'duffel', tint: '#34485c', name: { ko: '여행용 더플백', th: 'กระเป๋าดัฟเฟิลเดินทาง', en: 'Travel duffel' } },
  { key: 'bgweekender', cat: 'goods', store: 'dept', kg: 1.8, price: 92_000, carry: 9, icon: 'boston', tint: '#8a5a34', name: { ko: '가죽 위켄더백', th: 'กระเป๋าวีคเอนเดอร์หนัง', en: 'Leather weekender' } },
  { key: 'lxorsaine', cat: 'goods', store: 'dept', kg: 0.8, price: 168_000, carry: 4, icon: 'tote', tint: '#6a4a2a', name: { ko: '오르센 모노그램 토트', th: 'โท้ตโมโนแกรมออร์แซน', en: 'Orsaine monogram tote' } },
  { key: 'lxcalvessa', cat: 'goods', store: 'dept', kg: 0.7, price: 285_000, carry: 2, icon: 'shoulder', tint: '#1c1c20', name: { ko: '칼베사 퀼팅 체인백', th: 'กระเป๋าโซ่ควิลต์คาลเวสซา', en: 'Calvessa quilted chain bag' } },
  { key: 'lxlireal', cat: 'goods', store: 'dept', kg: 1.6, price: 420_000, carry: 6, icon: 'boston', tint: '#3a2a24', name: { ko: '메종 리레알 크로코 보스턴', th: 'บอสตันลายจระเข้เมซง ลิเรอาล', en: 'Maison Liréal croc Boston' } },
  { key: 'lxseverand', cat: 'goods', store: 'dept', kg: 3.2, price: 690_000, carry: 10, icon: 'boston', tint: '#a8743a', name: { ko: '세브랑 하드 트렁크백', th: 'กระเป๋าทรังก์แข็งเซเวอรองด์', en: 'Severand hard trunk bag' } },
  // ── 279차 전투 가방 (10~20kg · 비싸다): 경호 회사 테메나크 · 마피아 사무실 ──
  { key: 'tmsling', cat: 'goods', kg: 0.9, price: 96_000, store: 'pgbag', carry: 10, icon: 'tacpack', tint: '#3a3e34', name: { ko: '테메나크 전술 슬링백', th: 'สลิงแบ็กยุทธวิธีเทเมนาร์ก', en: 'Temenark tactical sling' } },
  { key: 'tmassault', cat: 'goods', kg: 1.8, price: 168_000, store: 'pgbag', carry: 14, icon: 'tacpack', tint: '#4e5638', name: { ko: '테메나크 어설트 팩', th: 'แอสซอลต์แพ็กเทเมนาร์ก', en: 'Temenark assault pack' } },
  { key: 'tmrecon', cat: 'goods', kg: 2.6, price: 265_000, store: 'pgbag', carry: 18, icon: 'tacpack', tint: '#5a5040', name: { ko: '테메나크 장거리 정찰 배낭', th: 'เป้ลาดตระเวนระยะไกลเทเมนาร์ก', en: 'Temenark long-range recon pack' } },
  { key: 'mfbriefcase', cat: 'goods', kg: 2.4, price: 138_000, store: 'mafbag', carry: 10, icon: 'briefcase', tint: '#2a2624', name: { ko: '철판 덧댄 서류 가방', th: 'กระเป๋าเอกสารบุแผ่นเหล็ก', en: 'Steel-lined briefcase' } },
  { key: 'mfduffel', cat: 'goods', kg: 1.6, price: 220_000, store: 'mafbag', carry: 15, icon: 'duffel', tint: '#1e1e22', name: { ko: '돈다발 더플백', th: 'กระเป๋าดัฟเฟิลใส่ปึกเงิน', en: 'Cash-stack duffel' } },
  { key: 'mfsmugpack', cat: 'goods', kg: 2.2, price: 360_000, store: 'mafbag', carry: 20, icon: 'porterbag', tint: '#2e2a26', name: { ko: '이중 바닥 밀수 배낭', th: 'เป้ลักลอบก้นสองชั้น', en: 'False-bottom smuggler pack' } },
  { key: 'blanket', cat: 'armor', price: 3900, def: 0, wear: 'back', icon: 'blanket', tint: '#8a5a4a', cape: { regen: 0.25 }, res: { cold: 0.12 }, name: { ko: '담요', th: 'ผ้าห่ม', en: 'Blanket' } }, // 116차: 우주새(와 철물점)에서 — 노숙할 때 덮는다
  { key: 'newscape', cat: 'armor', price: 60, def: 0, wear: 'back', icon: 'blanket', tint: '#cfc8b4', name: { ko: '신문지 망토', th: 'เสื้อคลุมหนังสือพิมพ์', en: 'Newspaper cape' } }, // 116차 우주새: 가장 싼 노숙
  // 116차 옷 가게 · 백화점의 외투 (등 칸 · 방어력 · 덮고 노숙할 수 있다)
  { key: 'trenchbeige', cat: 'armor', price: 2490, def: 1, wear: 'back', store: 'clothes', icon: 'trench', tint: '#b89a6a', name: { ko: '베이지 트렌치코트', th: 'เทรนช์โค้ตสีเบจ', en: 'Beige trench coat' } },
  { key: 'woolcoat', cat: 'armor', price: 3290, def: 1, wear: 'back', store: 'clothes', icon: 'trench', tint: '#6a6a70', res: { cold: 0.15 }, name: { ko: '회색 울 코트', th: 'โค้ตขนสัตว์สีเทา', en: 'Grey wool coat' } },
  { key: 'navylong', cat: 'armor', price: 4590, def: 2, wear: 'back', store: 'clothes', icon: 'trench', tint: '#26304a', res: { cold: 0.12 }, name: { ko: '남색 롱코트', th: 'โค้ตยาวสีกรมท่า', en: 'Navy long coat' } },
  { key: 'longpadding', cat: 'armor', price: 69000, def: 2, wear: 'back', store: 'dept', icon: 'trench', tint: '#1c1c22', cape: { regen: 0.15 }, res: { cold: 0.25 }, name: { ko: '검은 롱패딩', th: 'เสื้อขนเป็ดตัวยาวสีดำ', en: 'Black long puffer' } },
  { key: 'camelcoat', cat: 'armor', price: 129_000, def: 2, wear: 'back', store: 'dept', icon: 'trench', tint: '#b8864a', cape: { quiet: 0.1 }, res: { cold: 0.18 }, name: { ko: '카멜 캐시미어 롱코트', th: 'โค้ตแคชเมียร์ยาวสีคาเมล', en: 'Camel cashmere long coat' } },
  { key: 'poncho', cat: 'armor', price: 6500, def: 1, wear: 'back', store: 'tools', icon: 'cape', tint: '#3c6a8a', cape: { swift: 0.05 }, name: { ko: '비옷 판초', th: 'เสื้อปอนโช่กันฝน', en: 'Rain poncho' } },
  { key: 'wrapcoat', cat: 'armor', price: 42000, def: 2, wear: 'back', store: 'dept', icon: 'cape', tint: '#2a2c34', cape: { quiet: 0.2 }, name: { ko: '어깨에 걸친 외투', th: 'เสื้อคลุมพาดไหล่', en: 'Shoulder-draped overcoat' } },
  { key: 'hshroud', cat: 'armor', price: 6000, def: 1, wear: 'back', hell: true, store: 'htailor', icon: 'cape', tint: '#6a645c', cape: { hazard: 0.5 }, name: { ko: '재 묻은 수의', th: 'ผ้าห่อศพเปื้อนเถ้า', en: 'Ash-stained shroud' } },
  { key: 'hpelt', cat: 'armor', price: 18000, def: 2, wear: 'back', hell: true, store: 'htailor', icon: 'blanket', tint: '#4a3a26', cape: { regen: 0.35 }, res: { cold: 0.2 }, name: { ko: '늪짐승 가죽 담요', th: 'ผ้าห่มหนังสัตว์บึง', en: 'Bog-beast hide blanket' } },
  { key: 'hfeather', cat: 'armor', price: 52000, def: 3, wear: 'back', hell: true, store: 'htailor', sale: [3, 4, 5], icon: 'cape', tint: '#16141a', cape: { swift: 0.07, quiet: 0.15 }, name: { ko: '검은 깃 망토', th: 'เสื้อคลุมขนนกดำ', en: 'Black-feather cloak' } },
  { key: 'hvshawl', cat: 'armor', price: 6000, def: 1, wear: 'back', heaven: true, store: 'yw', icon: 'cape', tint: '#efe6cc', cape: { regen: 0.3 }, res: { cold: 0.12 }, name: { ko: '흰 양털 숄', th: 'ผ้าคลุมไหล่ขนแกะขาว', en: 'White fleece shawl' } },
  { key: 'hvgloves', cat: 'armor', price: 300, def: 1, heaven: true, store: 'yw', sprite: 'gloves', icon: 'gloves', tint: '#f8f4ea', name: { ko: '비단 장갑', th: 'ถุงมือไหม', en: 'Silk gloves' } },
  { key: 'hvsandals', cat: 'armor', price: 400, def: 1, heaven: true, store: 'yw', sprite: 'boots', icon: 'boots', tint: '#e8c870', name: { ko: '금실 샌들', th: 'รองเท้าสานด้ายทอง', en: 'Gold-thread sandals' } },
  { key: 'bareface', cat: 'weapon', price: 38_000, atk: 11, hell: true, floor: 5, sale: [5], sprite: 'rapier', icon: 'rapier', name: { ko: '맨얼굴', th: 'ใบหน้าเปลือย', en: 'Bare Face' } },
  { key: 'manettethread', cat: 'goods', price: 1100, hell: true, store: 'drop', name: { ko: '마네트의 실', th: 'ด้ายของมาเนตต์', en: "Manette's thread" } },
  // 43차 5층 인형술사 마리의 마리오네트: 줄을 당기면 곁에서 3분 동안 함께 싸운다 (한 번에 하나 · 지옥에서만)
  { key: 'marionette1', cat: 'goods', price: 600, hell: true, store: 'puppet', use: 'marionette', name: { ko: '나무 병정 마리오네트', th: 'หุ่นเชิดทหารไม้', en: 'Wooden soldier marionette' } },
  { key: 'marionette2', cat: 'goods', price: 1800, hell: true, store: 'puppet', use: 'marionette', name: { ko: '가면 무희 마리오네트', th: 'หุ่นเชิดนางรำสวมหน้ากาก', en: 'Masked dancer marionette' } },
  { key: 'marionette3', cat: 'goods', price: 4800, hell: true, store: 'puppet', use: 'marionette', name: { ko: '검은 실 기사 마리오네트', th: 'หุ่นเชิดอัศวินด้ายดำ', en: 'Black-thread knight marionette' } },
  { key: 'gulonstone', cat: 'goods', price: 1000, hell: true, store: 'drop', name: { ko: '굴론의 위석', th: 'นิ่วในกระเพาะกูลอน', en: "Gulon's gastrolith" } },
  { key: 'redseal', cat: 'goods', price: 1100, hell: true, store: 'drop', name: { ko: '붉은 봉랍', th: 'ครั่งแดง', en: 'Red sealing wax' } },
  { key: 'heartstone', cat: 'goods', price: 1300, hell: true, store: 'drop', name: { ko: '페론의 심장석', th: 'หินหัวใจเฟอร์รอน', en: "Ferron's heartstone" } },
  { key: 'hdiary', cat: 'goods', price: 40, use: 'diary', hell: true, icon: 'diary', name: { ko: '그을린 일기장', th: 'สมุดบันทึกไหม้เกรียม', en: 'Scorched diary' } }, // 30차: 읽으면 그 층의 유황새로
  { key: 'bloodfruit', cat: 'goods', price: 12, heal: 260, hell: true, icon: 'choco', name: { ko: '피 열매', th: 'ผลไม้เลือด', en: 'Blood fruit' } },
  // 지옥 마을 고깃간 (노전) — 무엇의 고기인지는 묻지 않는 게 좋다
  // 20차: 층마다 고유한 물건 — 그 층의 괴물만 떨어뜨린다 (1층 화산재 · 2층 늪과 이끼 · 3층 핏빛 시장)
  { key: 'cinderbread', cat: 'goods', price: 9, heal: 180, hell: true, floor: 1, store: 'drop', icon: 'cake', name: { ko: '화산재 구운 빵', th: 'ขนมปังอบเถ้าภูเขาไฟ', en: 'Cinder-baked bread' } },
  // ── 31차: 층마다 다른 지옥 장비 — 그 층 괴물의 뼈·이빨·껍질로 만든 것 (유황새가 그 층에서만 팔고, 그 층 괴물도 가끔 떨어뜨린다)
  // 1층 재의 문턱: 재충 집게 · 망령 손톱 · 뼈지기 곤봉 · 재 껍질
  { key: 'mitepincer', cat: 'weapon', price: 35, atk: 5, hell: true, sale: [1], sprite: 'dagger', icon: 'dagger', name: { ko: '재충 집게 단검', th: 'มีดสั้นก้ามหนอนเถ้า', en: 'Ash-mite pincer dagger' } },
  { key: 'wraithclaw', cat: 'weapon', price: 90, atk: 6, hell: true, sale: [1], sprite: 'knife', icon: 'knife', name: { ko: '망령 손톱', th: 'กรงเล็บวิญญาณ', en: 'Wraith claw' } },
  { key: 'wardenclub', cat: 'weapon', price: 1200, atk: 7, hell: true, sale: [1], sprite: 'bat', icon: 'bat', name: { ko: '뼈지기 곤봉', th: 'กระบองผู้เฝ้ากระดูก', en: "Bone Keeper’s club" } },
  { key: 'ashpants', cat: 'armor', price: 600, def: 2, hell: true, sale: [1], sprite: 'workpants', icon: 'workpants', name: { ko: '재 가죽 바지', th: 'กางเกงหนังเถ้า', en: 'Ash-hide trousers' } },
  { key: 'ashshell', cat: 'armor', price: 1000, def: 5, hell: true, sale: [1], sprite: 'vest', icon: 'vest', res: { burn: 0.05 }, name: { ko: '재 껍질 조끼', th: 'เสื้อเปลือกเถ้า', en: 'Ash-shell vest' } },
  // 2층 굶주림의 늪: 늪충 송곳니 · 탐식귀 어금니 · 진흙거인 갈비 · 늪가죽
  { key: 'wormfang', cat: 'weapon', price: 70, atk: 6, hell: true, sale: [2], sprite: 'dagger', icon: 'dagger', name: { ko: '늪충 송곳니', th: 'เขี้ยวหนอนบึง', en: 'Mud-worm fang' } },
  { key: 'molarmace', cat: 'weapon', price: 3500, atk: 8, hell: true, sale: [2], sprite: 'hammer', icon: 'hammer', name: { ko: '탐식귀 어금니 철퇴', th: 'กระบองฟันกรามผีตะกละ', en: 'Glutton molar mace' } },
  { key: 'ribblade', cat: 'weapon', price: 4500, atk: 8, two: true, hell: true, sale: [2], sprite: 'greatsword', icon: 'greatsword', name: { ko: '진흙거인 갈비 대검', th: 'ดาบใหญ่ซี่โครงยักษ์โคลน', en: 'Mud giant’s rib greatsword' } },
  { key: 'bogpants', cat: 'armor', price: 700, def: 3, hell: true, sale: [2], sprite: 'workpants', icon: 'workpants', name: { ko: '늪가죽 바지', th: 'กางเกงหนังบึง', en: 'Bog-hide trousers' } },
  { key: 'bogboots', cat: 'armor', price: 600, def: 4, hell: true, sale: [2], sprite: 'boots', icon: 'boots', name: { ko: '늪가죽 장화', th: 'รองเท้าหนังบึง', en: 'Bog-hide boots' } },
  // 3층 피의 시장: 계약충 침 · 가면도적 단도 · 세라네 이빨 검 · 봉랍 조끼
  { key: 'pactsting', cat: 'weapon', price: 900, atk: 6, hell: true, sale: [3], sprite: 'knife', icon: 'knife', name: { ko: '피벌레 침', th: 'เหล็กในหนอนเลือด', en: 'Blood-worm stinger' } },
  { key: 'thiefstiletto', cat: 'weapon', price: 4800, atk: 8, hell: true, sale: [3], sprite: 'rapier', icon: 'rapier', name: { ko: '가면도적의 단도', th: 'กริชโจรหน้ากาก', en: "Masked thief's stiletto" } },
  { key: 'serafang', cat: 'weapon', price: 8000, atk: 9, hell: true, sale: [3], sprite: 'saber', icon: 'saber', name: { ko: '세라네 이빨 검', th: 'ดาบฟันเซราเน', en: 'Serane-tooth saber' } },
  { key: 'waxpants', cat: 'armor', price: 2500, def: 4, hell: true, sale: [3], sprite: 'workpants', icon: 'workpants', name: { ko: '봉랍 무늬 바지', th: 'กางเกงลายครั่ง', en: 'Trousers with a wax-seal pattern' } },
  { key: 'sealvest', cat: 'armor', price: 4500, def: 7, hell: true, sale: [3], sprite: 'vest', icon: 'vest', name: { ko: '봉랍 가죽 조끼', th: 'เสื้อกั๊กหนังประทับครั่ง', en: 'Sealing-wax vest' } },
  // 4층 비명의 용광로: 불씨귀 뿔 · 사슬 해골 갈고리 · 망치병 쇠망치 · 철갑 투구
  { key: 'imphorn', cat: 'weapon', price: 1400, atk: 7, hell: true, sale: [4], sprite: 'dagger', icon: 'dagger', name: { ko: '불씨귀 뿔 단검', th: 'มีดสั้นเขาผีลูกไฟ', en: 'Cinder-imp horn dagger' } },
  { key: 'chainhook', cat: 'weapon', price: 4200, atk: 8, hell: true, sale: [4], sprite: 'hook', icon: 'hook', name: { ko: '사슬 해골 갈고리', th: 'ตะขอของโครงกระดูกโซ่', en: 'Chain skeleton’s hook' } },
  { key: 'warhammer', cat: 'weapon', price: 8500, atk: 9, two: true, hell: true, sale: [4], sprite: 'sledge', icon: 'sledge', name: { ko: '망치병의 쇠망치', th: 'ค้อนเหล็กทหารค้อน', en: "Hammerman's war hammer" } },
  { key: 'slagpants', cat: 'armor', price: 3800, def: 5, hell: true, sale: [4], sprite: 'workpants', icon: 'workpants', res: { burn: 0.05 }, name: { ko: '쇳물 가죽 바지', th: 'กางเกงหนังน้ำเหล็ก', en: 'Slag-leather trousers' } },
  { key: 'ironhelm', cat: 'armor', price: 3500, def: 6, hell: true, sale: [4], sprite: 'greathelm', icon: 'greathelm', tint: '#c83a1e', name: { ko: '철갑 투구', th: 'หมวกเกราะเหล็ก', en: 'Ironclad helm' } },
  { key: 'ashmask', cat: 'armor', price: 210, def: 4, hell: true, floor: 1, store: 'drop', sprite: 'skullhelm', icon: 'skullhelm', tint: '#bcb4a4', name: { ko: '재 해골 투구', th: 'หมวกกะโหลกเถ้า', en: 'Ash skull helm' } },
  { key: 'cinderaxe', cat: 'weapon', price: 12600, atk: 8, two: true, hell: true, floor: 1, store: 'drop', sprite: 'fireaxe', icon: 'fireaxe', name: { ko: '불씨 도끼', th: 'ขวานถ่านเพลิง', en: 'Ember axe' } },
  { key: 'bogroot', cat: 'goods', price: 14, heal: 260, hell: true, floor: 2, store: 'drop', icon: 'water', name: { ko: '늪 뿌리즙', th: 'น้ำรากหนองบึง', en: 'Bog-root sap' } },
  { key: 'mossboots', cat: 'armor', price: 2700, def: 5, hell: true, floor: 2, store: 'drop', sprite: 'boots', icon: 'boots', res: { poison: 0.06 }, name: { ko: '이끼 장화', th: 'รองเท้าบูทตะไคร่', en: 'Moss boots' } },
  { key: 'leechhook', cat: 'weapon', price: 12000, atk: 8, hell: true, floor: 2, store: 'drop', sprite: 'hook', icon: 'hook', name: { ko: '거머리 갈고리', th: 'ตะขอปลิง', en: 'Leech hook' } },
  { key: 'lanternwine', cat: 'goods', price: 20, heal: 400, hell: true, floor: 3, store: 'drop', icon: 'choco', name: { ko: '홍등 술', th: 'สุราโคมแดง', en: 'Red-lantern wine' } },
  { key: 'bloodvest', cat: 'armor', price: 18000, def: 9, hell: true, floor: 3, store: 'drop', sprite: 'vest', icon: 'vest', name: { ko: '핏빛 가죽 조끼', th: 'เสื้อกั๊กหนังสีเลือด', en: 'Blood-leather vest' } },
  { key: 'scalecleaver', cat: 'weapon', price: 13500, atk: 8, hell: true, floor: 3, store: 'drop', sprite: 'cleaver', icon: 'hatchet', name: { ko: '저울추 고기칼', th: 'มีดสับตุ้มตาชั่ง', en: 'Scale-weight cleaver' } },
  // 24차 4층 용광로 고유 물건
  { key: 'slagbread', cat: 'goods', price: 26, heal: 520, hell: true, floor: 4, store: 'drop', icon: 'cake', name: { ko: '모루에 구운 쇠빵', th: 'ขนมปังเหล็กอบบนทั่ง', en: 'Anvil-baked ironbread' } },
  { key: 'forgegloves', cat: 'armor', price: 27000, def: 4, hell: true, floor: 4, store: 'drop', sprite: 'gloves', icon: 'gloves', name: { ko: '대장장이 쇠장갑', th: 'ถุงมือเหล็กช่างตีเหล็ก', en: "Smith's iron gauntlets" } },
  { key: 'slagmaul', cat: 'weapon', price: 27000, atk: 9, two: true, hell: true, floor: 4, store: 'drop', sprite: 'sledge', icon: 'sledge', name: { ko: '쇳물 오함마', th: 'ค้อนปอนด์น้ำเหล็ก', en: 'Slag sledge' } },
  { key: 'ironblade', cat: 'weapon', price: 96000, atk: 10, two: true, hell: true, floor: 4, store: 'drop', sprite: 'greatsword', icon: 'greatsword', name: { ko: '철갑마의 대검', th: 'ดาบใหญ่ของอัศวินเกราะเหล็ก', en: "Ironclad's greatsword" } }, // 25차: 철갑마가 드물게 떨어뜨린다
  // 22차 지옥 휴게소: 물장수 · 약장수 · 무기상(원거리)
  { key: 'hmurky', cat: 'goods', price: 2, heal: 40, hell: true, store: 'hwater', icon: 'water', name: { ko: '탁한 물', th: 'น้ำขุ่น', en: 'Murky water' } },
  { key: 'hboiled', cat: 'goods', price: 6, heal: 130, hell: true, store: 'hwater', icon: 'water', name: { ko: '끓인 강물', th: 'น้ำแม่น้ำต้มสุก', en: 'Boiled river water' } }, // 78차: 같은 값이면 같은 회복 (망각의 물 · 재떡과 맞춤)
  { key: 'hsalve', cat: 'goods', price: 12, heal: 180, injHeal: 0.15, hell: true, store: 'hmed', icon: 'bandage', name: { ko: '유황 연고', th: 'ขี้ผึ้งกำมะถัน', en: 'Sulfur salve' } },
  { key: 'hstitch', cat: 'goods', price: 28, heal: 360, injHeal: 0.35, hell: true, store: 'hmed', icon: 'bandage', name: { ko: '망자의 실 꿰매기', th: 'ด้ายเย็บของผู้ตาย', en: 'Dead man’s stitches' } },
  { key: 'hfeverbrew', cat: 'goods', price: 90, heal: 60, cure: 'ill', hell: true, store: 'hmed', icon: 'painkiller', name: { ko: '해열 탕약', th: 'ยาต้มแก้ไข้', en: 'Fever-breaking brew' } }, // 216차 열병을 낫게 한다
  { key: 'hantidote', cat: 'goods', price: 120, heal: 40, cure: 'poison', hell: true, store: 'hmed', icon: 'painkiller', name: { ko: '뱀이빨 해독제', th: 'ยาแก้พิษเขี้ยวงู', en: 'Snake-fang antidote' } }, // 216차 중독을 푼다
  { key: 'hbitter', cat: 'goods', price: 60, heal: 700, hell: true, store: 'hmed', icon: 'painkiller', name: { ko: '쓴 약 한 병', th: 'ยาขมหนึ่งขวด', en: 'Vial of bitter cure' } },
  // 211차 지옥의 피로 방지 (마을이 있는 층의 장사꾼만): 지옥 커피 — 유황새의 황혼 · 지옥 에너지 드링크 — 물장수 · 수면방해제 — 약장수
  { key: 'hcoffee', cat: 'goods', price: 20, heal: 80, hell: true, name: { ko: '지옥 커피', th: 'กาแฟนรก', en: 'Hell coffee' } },
  { key: 'henergy', cat: 'goods', price: 25, heal: 60, hell: true, store: 'hwater', name: { ko: '지옥 에너지 드링크', th: 'เครื่องดื่มชูกำลังนรก', en: 'Hell energy drink' } },
  { key: 'hnosleep', cat: 'goods', price: 70, heal: 20, hell: true, store: 'hmed', name: { ko: '수면방해제', th: 'ยากันหลับ', en: 'Sleep-breaker pills' } },
  { key: 'hbonebow', cat: 'weapon', price: 2000, atk: 3, ranged: true, note: 'needsArrows', hell: true, store: 'harms', sprite: 'bow', icon: 'bow', name: { ko: '뼈활', th: 'ธนูกระดูก', en: 'Bone bow' } },
  { key: 'hlongbow', cat: 'weapon', price: 5000, atk: 4, ranged: true, note: 'needsArrows', hell: true, store: 'harms', sprite: 'bow', icon: 'bow', name: { ko: '힘줄 장궁', th: 'ธนูยาวเอ็น', en: 'Sinew longbow' } },
  { key: 'hmatchlock', cat: 'weapon', price: 46_000, atk: 9, ranged: true, gun: { c: 'm', t: 0, m: 1 }, note: 'needsAmmo', range: 6, rate: 3.2, kg: 4.2, hell: true, store: 'harms', sprite: 'matchlock', icon: 'pistol', name: { ko: '유황 화승총', th: 'ปืนคาบชุดกำมะถัน', en: 'Sulfur matchlock' } },
  { key: 'harrows', cat: 'weapon', price: 45, qty: 100, atk: 3, note: 'arrows', hell: true, store: 'harms', icon: 'arrows', name: { ko: '흑요석 화살 100대', th: 'ลูกธนูหินออบซิเดียน 100 ดอก', en: 'Obsidian arrows ×100' } },
  // 44차 화살 종류 (지옥 무기상): 뼈 화살(꿰뚫기) · 유황 불화살(불) · 봉랍 화살(붙잡기) · 거머리 화살(되찾기)
  { key: 'boneharrows', cat: 'weapon', price: 100, qty: 100, atk: 5, note: 'arrows', arrowFx: 'pierce', hell: true, store: 'harms', icon: 'arrows', tint: '#e8dcc0', name: { ko: '뼈 화살 100대', th: 'ลูกธนูกระดูก 100 ดอก', en: 'Bone arrows ×100' } },
  { key: 'coilarrows', cat: 'weapon', price: 190, qty: 100, atk: 3, note: 'arrows', arrowFx: 'zap', hell: true, store: 'harms', icon: 'arrows', tint: '#5ab8e8', name: { ko: '구리선 화살 100대', th: 'ลูกธนูลวดทองแดง 100 ดอก', en: '100 copper-wire arrows' } },
  { key: 'brimarrows', cat: 'weapon', price: 175, qty: 100, atk: 4, note: 'arrows', arrowFx: 'fire', hell: true, store: 'harms', icon: 'arrows', tint: '#ffb020', name: { ko: '유황 불화살 100대', th: 'ลูกธนูไฟกำมะถัน 100 ดอก', en: 'Brimstone arrows ×100' } },
  { key: 'sealarrows', cat: 'weapon', price: 150, qty: 100, atk: 3, note: 'arrows', arrowFx: 'slow', hell: true, store: 'harms', icon: 'arrows', tint: '#c8281e', name: { ko: '봉랍 화살 100대', th: 'ลูกธนูตราครั่ง 100 ดอก', en: 'Waxseal arrows ×100' } },
  { key: 'leecharrows', cat: 'weapon', price: 225, qty: 100, atk: 3, note: 'arrows', arrowFx: 'drain', hell: true, store: 'harms', icon: 'arrows', tint: '#6a8a3a', name: { ko: '거머리 화살 100대', th: 'ลูกธนูปลิง 100 ดอก', en: 'Leech arrows ×100' } },
  { key: 'hshot', cat: 'goods', price: 150, rnd: { c: 'm', t: 0 }, kg: 0.03, hell: true, store: 'harms', icon: 'brandp', tint: '#8a7a52', name: { ko: '유황 탄환', th: 'กระสุนกำมะถัน', en: 'Sulfur shot' } }, // 218차: 낱발 · 219차: 화승총만의 납탄 (수백 년 전 총 — 느리고 가끔 불발) · 13 → 150
  // ── 218차 총기 경제: 1층 밀수꾼 파를로(T1) · 15층 이마도(T2) · 드랍만(엘리트 0.3% · 층주 4%) ──
  { key: 'rustrevolver', cat: 'weapon', price: 68_000, atk: 8, ranged: true, gun: { c: 'p', t: 1, m: 1 }, note: 'needsAmmo', range: 7, kg: 1.2, hell: true, store: 'smuggler', sprite: 'pistol', icon: 'revolver', wtint: '#6a5446#4a2a1a', name: { ko: '녹슨 리볼버', th: 'ลูกโม่สนิมเขรอะ', en: 'Rusty revolver' } },
  { key: 'huntshotgun', cat: 'weapon', price: 66_000, atk: 10, ranged: true, gun: { c: 's', t: 1, m: 0.45 }, note: 'needsShell', range: 5.5, rate: 2.1, kg: 3.2, hell: true, store: 'smuggler', sprite: 'rifle', icon: 'shotgun', wtint: '#3c3c40#8a5a30', name: { ko: '사냥용 산탄총', th: 'ปืนลูกซองล่าสัตว์', en: 'Hunting shotgun' } },
  { key: 'pipegun', cat: 'weapon', price: 18_000, atk: 6, ranged: true, gun: { c: 'p', t: 1, m: 0.8 }, note: 'needsAmmo', range: 6, rate: 2, kg: 1.4, hell: true, store: 'drop', sprite: 'pistol', icon: 'pipegun', wtint: '#7a7064#5a3a22', name: { ko: '수제 파이프총', th: 'ปืนท่อประกอบเอง', en: 'Homemade pipe gun' } },
  { key: 'flaregun', cat: 'weapon', price: 22_000, atk: 5, ranged: true, gun: { c: 'p', t: 1, m: 0.7, f: 'fire' }, note: 'needsAmmo', range: 8, rate: 2.2, kg: 1, hell: true, store: 'drop', sprite: 'pistol', icon: 'flaregun', wtint: '#d8561e#2a2020', name: { ko: '신호탄총', th: 'ปืนพลุสัญญาณ', en: 'Flare gun' } },
  { key: 'semi9', cat: 'weapon', price: 150_000, atk: 10, ranged: true, gun: { c: 'p', t: 2, m: 1.3 }, note: 'needsAmmo', range: 8, rate: 1.25, kg: 1, hell: true, store: 'smuggler', sprite: 'pistol', icon: 'semi9', wtint: '#2c2e33#16161a', name: { ko: '9mm 반자동 권총', th: 'ปืนพกกึ่งอัตโนมัติ 9 มม.', en: '9mm semi-auto pistol' } },
  { key: 'pumpshot', cat: 'weapon', price: 210_000, atk: 12, ranged: true, gun: { c: 's', t: 2, m: 0.5 }, note: 'needsShell', range: 5.5, rate: 1.8, kg: 3.4, hell: true, store: 'smuggler', sprite: 'rifle', icon: 'shotgun', tint: '#22242a', wtint: '#26282c#2a2a30', name: { ko: '펌프 산탄총', th: 'ปืนลูกซองแบบปั๊ม', en: 'Pump shotgun' } },
  { key: 'b1p', cat: 'goods', price: 670, rnd: { c: 'p', t: 1 }, kg: 0.02, hell: true, store: 'smuggler', icon: 'brandp', name: { ko: '낙인 권총탄', th: 'กระสุนปืนพกตีตรา', en: 'Branded pistol round' } },
  { key: 'b1s', cat: 'goods', price: 1_070, rnd: { c: 's', t: 1 }, kg: 0.04, hell: true, store: 'smuggler', icon: 'brands', name: { ko: '낙인 산탄', th: 'กระสุนลูกซองตีตรา', en: 'Branded shell' } },
  { key: 'b1r', cat: 'goods', price: 2_000, rnd: { c: 'r', t: 1 }, kg: 0.05, hell: true, store: 'smuggler', icon: 'brandr', name: { ko: '낙인 소총탄', th: 'กระสุนไรเฟิลตีตรา', en: 'Branded rifle round' } },
  { key: 'b2p', cat: 'goods', price: 960, rnd: { c: 'p', t: 2 }, kg: 0.02, hell: true, store: 'smuggler', icon: 'brandp', tint: '#ffd27a', name: { ko: '겹낙인 권총탄', th: 'กระสุนปืนพกตีตราสองชั้น', en: 'Double-branded pistol round' } },
  { key: 'b2s', cat: 'goods', price: 1_540, rnd: { c: 's', t: 2 }, kg: 0.04, hell: true, store: 'smuggler', icon: 'brands', tint: '#ffd27a', name: { ko: '겹낙인 산탄', th: 'กระสุนลูกซองตีตราสองชั้น', en: 'Double-branded shell' } },
  { key: 'b2r', cat: 'goods', price: 2_900, rnd: { c: 'r', t: 2 }, kg: 0.05, hell: true, store: 'smuggler', icon: 'brandr', tint: '#ffd27a', name: { ko: '겹낙인 소총탄', th: 'กระสุนไรเฟิลตีตราสองชั้น', en: 'Double-branded rifle round' } },
  { key: 'holyround', cat: 'goods', price: 1_400, rnd: { c: 'p', t: 2, holy: true }, kg: 0.02, hell: true, store: 'drop', icon: 'holyround', name: { ko: '성수탄', th: 'กระสุนน้ำมนต์', en: 'Holy-water round' } },
  { key: 'holybox', cat: 'goods', price: 16_800, pack: { k: 'holyround', n: 12 }, kg: 0.24, hell: true, store: 'drop', icon: 'holyround', tint: '#bfe6ff', name: { ko: '성수탄 한 줌 (12발)', th: 'กระสุนน้ำมนต์หนึ่งกำ (12 นัด)', en: 'Handful of holy-water rounds (×12)' } },
  { key: 'molotov', cat: 'goods', price: 63_000, use: 'throw', thr: 'fire', kg: 0.6, hell: true, store: 'smuggler', icon: 'molotov', name: { ko: '화염병', th: 'ระเบิดขวด', en: 'Molotov cocktail' } },
  { key: 'frag', cat: 'goods', price: 96_000, use: 'throw', thr: 'frag', kg: 0.45, hell: true, store: 'smuggler', icon: 'grenade', name: { ko: '파편 수류탄', th: 'ระเบิดมือสะเก็ด', en: 'Fragmentation grenade' } },
  { key: 'flashbang', cat: 'goods', price: 14_000, use: 'throw', thr: 'flash', kg: 0.35, hell: true, store: 'drop', icon: 'flashbang', name: { ko: '섬광탄', th: 'ระเบิดแสง', en: 'Flashbang' } },
  { key: 'hjerky', cat: 'goods', price: 3, heal: 60, hell: true, store: 'hmeat', icon: 'chips', name: { ko: '말린 고기', th: 'เนื้อแห้ง', en: 'Dried meat' } }, // 78차: 같은 값이면 같은 회복 (망각의 물 · 재떡과 맞춤)
  { key: 'hskewer', cat: 'goods', price: 5, heal: 100, hell: true, store: 'hmeat', icon: 'ricebox', name: { ko: '고기 꼬치', th: 'เนื้อเสียบไม้', en: 'Meat skewer' } },
  { key: 'hstew', cat: 'goods', price: 10, heal: 220, hell: true, store: 'hmeat', icon: 'noodle', name: { ko: '뼈국', th: 'ซุปกระดูก', en: 'Bone broth' } },
  // 17차: 마을 장사꾼만 파는 무기 (유황새와 겹치지 않는다) — 고깃간 고기 칼 · 넝마장수의 주워 온 것들
  { key: 'hcleaver', cat: 'weapon', price: 90, atk: 6, hell: true, store: 'hmeat', sprite: 'cleaver', icon: 'hatchet', name: { ko: '푸줏간 고기 칼', th: 'มีดสับเนื้อ', en: 'Butcher’s cleaver' } },
  { key: 'hfemur', cat: 'weapon', price: 40, atk: 5, hell: true, store: 'hjunk', sprite: 'femur', icon: 'bat', name: { ko: '넓적다리뼈 몽둥이', th: 'กระบองกระดูกต้นขา', en: 'Thighbone club' } },
  { key: 'hpick', cat: 'weapon', price: 140, atk: 7, hell: true, store: 'hjunk', sprite: 'pickaxe', icon: 'pickaxe', name: { ko: '망자의 곡괭이', th: 'อีเต้อของผู้ตาย', en: 'Dead man’s pickaxe' } },
  { key: 'hhook', cat: 'weapon', price: 1500, atk: 7, hell: true, store: 'hjunk', sprite: 'hook', icon: 'hook', name: { ko: '빚 갈고리', th: 'ขอเกี่ยวทวงหนี้', en: 'Debt hook' } },
  // 음식점마다 실제 업종(지도의 cuisine)에 맞는 메뉴
  ...([
    ['pizza', 120, 140, '피자 한 조각', 'พิซซ่าหนึ่งชิ้น', 'Pizza slice'], ['pasta', 220, 190, '파스타', 'พาสต้า', 'Pasta'],
    ['burger', 180, 170, '햄버거', 'แฮมเบอร์เกอร์', 'Burger'], ['fries', 80, 70, '감자튀김', 'เฟรนช์ฟรายส์', 'Fries'],
    ['steak', 390, 260, '스테이크', 'สเต๊ก', 'Steak'], ['pancake', 150, 120, '팬케이크', 'แพนเค้ก', 'Pancakes'],
    ['eggtoast', 140, 130, '달걀 토스트', 'ไข่กับขนมปังปิ้ง', 'Eggs on toast'], ['sandwich', 120, 120, '샌드위치', 'แซนด์วิช', 'Sandwich'],
    ['ramen', 250, 200, '라멘', 'ราเมน', 'Ramen'], ['sushi', 300, 180, '초밥', 'ซูชิ', 'Sushi'], ['matcha', 90, 40, '말차', 'มัทฉะ', 'Matcha'],
    ['bibimbap', 220, 200, '비빔밥', 'บิบิมบับ', 'Bibimbap'], ['kimchistew', 200, 190, '김치찌개', 'ซุปกิมจิ', 'Kimchi stew'], ['tteok', 150, 140, '떡볶이', 'ต็อกบกกี', 'Tteokbokki'],
    ['curry', 220, 200, '카레와 난', 'แกงกับแป้งนาน', 'Curry & naan'], ['biryani', 250, 210, '비리야니', 'ข้าวหมกบริยานี', 'Biryani'], ['lassi', 90, 50, '라씨', 'ลัสซี่', 'Lassi'],
    ['friedrice', 70, 140, '볶음밥', 'ข้าวผัด', 'Fried rice'], ['dimsum', 150, 130, '딤섬', 'ติ่มซำ', 'Dim sum'],
    ['pho', 150, 160, '쌀국수(퍼)', 'เฝอ', 'Pho'], ['banhmi', 120, 120, '반미', 'บั๋นหมี่', 'Bánh mì'],
    ['taco', 150, 140, '타코', 'ทาโก้', 'Tacos'], ['burrito', 220, 190, '부리토', 'เบอร์ริโต', 'Burrito'],
    ['kebab', 150, 160, '케밥', 'เคบับ', 'Kebab'], ['hummus', 180, 140, '후무스와 빵', 'ฮัมมัสกับขนมปัง', 'Hummus & bread'],
    ['friedchicken', 120, 160, '프라이드치킨', 'ไก่ทอด', 'Fried chicken'], ['tomyum', 150, 170, '똠얌꿍', 'ต้มยำกุ้ง', 'Tom yum goong'],
    ['grilledfish', 250, 200, '생선구이', 'ปลาเผา', 'Grilled fish'], ['somtam', 50, 100, '쏨땀', 'ส้มตำ', 'Papaya salad'], ['bamee', 50, 120, '바미 (달걀국수)', 'บะหมี่ (เส้นไข่)', 'Ba mee (egg noodles)'],
  ] as [string, number, number, string, string, string][]).map(([key, price, heal, ko, th, en]): ItemDef => ({ key, cat: 'goods', price, heal, store: 'food', now: true, name: { ko, th, en } })),
  // 32차: 서울(강남) 가게 — 분식집 · 밥집 · 중국집 · 고깃집 · 치킨집 · 편의점 (값은 원화를 바트로: ₩40 = ฿1)
  ...([
    ['gimbap', 88, '김밥', 'คิมบับ', 'Gimbap', 'gimbap'], ['ramyeon', 113, '라면', 'รามยอน', 'Ramyeon', 'ramyeon'], ['jjajang', 175, '짜장면', 'จาจังมยอน', 'Jjajangmyeon', 'jjajang'], // 88차: 저마다 제 그림
    ['gukbap', 250, '돼지국밥', 'ข้าวต้มซุปหมู', 'Pork rice soup', 'gukbap'], ['samgyeop', 400, '삼겹살', 'ซัมกยอบซัล', 'Samgyeopsal', 'samgyeop'], ['naengmyeon', 275, '냉면', 'บะหมี่เย็น', 'Cold noodles', 'naengmyeon'],
    ['jjamppong', 200, '짬뽕', 'จัมปง', 'Jjamppong', 'jjamppong'], ['sundae', 125, '순대', 'ซุนแด', 'Sundae (Korean blood sausage)', 'sundae'],
  ] as [string, number, string, string, string, string][]).map(([key, price, ko, th, en, icon]): ItemDef => ({ key, cat: 'goods', price, heal: 1, store: 'food', now: true, icon, name: { ko, th, en } })),
  { key: 'samgak', cat: 'goods', price: 38, heal: 1, store: 'mart', name: { ko: '삼각김밥', th: 'ข้าวปั้นสามเหลี่ยม', en: 'Triangle gimbap' } },
  // 113차 홍콩 (값은 홍콩 달러를 바트로: HK$1 ≈ ฿4.5) — 국숫집 · 바비큐 집 · 차찬텡 · 빵집 · 길거리 · 편의점
  ...([
    ['wonton', 205, '완탕면', 'บะหมี่เกี๊ยว', 'Wonton noodles', 'food'], ['charsiu', 236, '차슈 덮밥', 'ข้าวหมูแดงฮ่องกง', 'Char siu rice', 'food'],
    ['cartnoodle', 218, '수레 국수 (차자이민)', 'ก๋วยเตี๋ยวรถเข็น', 'Cart noodles', 'food'], ['congee', 173, '피단 죽', 'โจ๊กไข่เยี่ยวม้า', 'Century egg congee', 'food'],
    ['fishball', 68, '카레 어묵 꼬치', 'ลูกชิ้นปลาเสียบไม้ราดแกงกะหรี่', 'Curry fish ball skewer', 'food'], ['eggwaffle', 127, '계란 와플 (가이단자이)', 'วาฟเฟิลไข่ฮ่องกง', 'Egg waffle', 'food'],
    ['polobun', 73, '버터 파인애플번', 'ขนมปังสับปะรดเนย', 'Pineapple bun with butter', 'food'],
    ['hkmilktea', 100, '홍콩 밀크티', 'ชานมฮ่องกง', 'Hong Kong milk tea', 'cafe'], ['lemontea', 100, '레몬 아이스티', 'ชามะนาวเย็น', 'Iced lemon tea', 'cafe'],
    ['eggtart', 45, '에그타르트', 'ทาร์ตไข่', 'Egg tart', 'cafe'],
  ] as [string, number, string, string, string, 'food' | 'cafe'][]).map(([key, price, ko, th, en, store]): ItemDef => ({ key, cat: 'goods', price, heal: 1, store, now: true, icon: key, name: { ko, th, en } })),
  { key: 'bananamilk', cat: 'goods', price: 43, heal: 1, store: 'mart', name: { ko: '바나나우유', th: 'นมกล้วย', en: 'Banana milk' } },
  // 164차 파리 (값은 유로를 바트로: €1 ≈ ฿38.5) — 브라스리 · 비스트로 · 카페 · 불랑제리 · 크레프 가게
  ...([
    ['croquemonsieur', 460, '크로크무슈', 'ครอกมงซิเออร์', 'Croque monsieur', 'food'], ['onionsoup', 425, '양파 수프', 'ซุปหัวหอมฝรั่งเศส', 'French onion soup', 'food'],
    ['steakfrites', 925, '스테이크 프리트', 'สเต๊กกับเฟรนช์ฟรายส์', 'Steak frites', 'food'], ['quiche', 345, '키슈 로렌', 'คีชลอร์เรน', 'Quiche lorraine', 'food'],
    ['jambonbeurre', 210, '잠봉뵈르', 'แซนด์วิชแฮมเนยบาแกต', 'Jambon-beurre', 'food'],
    ['painchoc', 60, '팽 오 쇼콜라', 'แป็งโอช็อกโกลา', 'Pain au chocolat', 'cafe'], ['crepe', 270, '크레프', 'เครป', 'Crêpe', 'cafe'],
    ['macaron', 85, '마카롱', 'มาการง', 'Macaron', 'cafe'], ['cafecreme', 175, '카페 크렘', 'กาแฟครีม', 'Café crème', 'cafe'],
  ] as [string, number, string, string, string, 'food' | 'cafe'][]).map(([key, price, ko, th, en, store]): ItemDef => ({ key, cat: 'goods', price, heal: 1, store, now: true, icon: key, name: { ko, th, en } })),
  ...([
    ['croissant', 90, 60, '크루아상', 'ครัวซองต์', 'Croissant'], ['donut', 45, 45, '도넛', 'โดนัท', 'Donut'],
    ['icecream', 80, 50, '아이스크림', 'ไอศกรีม', 'Ice cream'], ['bubbletea', 60, 40, '버블티', 'ชานมไข่มุก', 'Bubble tea'],
  ] as [string, number, number, string, string, string][]).map(([key, price, heal, ko, th, en]): ItemDef => ({ key, cat: 'goods', price, heal, store: 'cafe', now: true, name: { ko, th, en } })),
  // 25차 지옥 1층 마스크 팔이 소녀의 바구니: 검은 마스크(헬멧 자리 · 현실로도 가져간다 · 훔치기 +2%) · 화염방사기(하루 5분)
  // 40차: 지옥의 큰 갑옷 — 층마다 천 색이 다르다
  { key: 'ashhauberk', cat: 'armor', price: 5000, def: 8, hell: true, sale: [1], sprite: 'hauberk', icon: 'hauberk', tint: '#5a5550', name: { ko: '재 긴 사슬갑옷', th: 'เสื้อเกราะโซ่ยาวเถ้า', en: 'Ash chain hauberk' } },
  { key: 'boghauberk', cat: 'armor', price: 7500, def: 10, hell: true, sale: [2], sprite: 'hauberk', icon: 'hauberk', tint: '#3e4a2e', name: { ko: '늪 이끼 긴 사슬갑옷', th: 'เสื้อเกราะโซ่ยาวตะไคร่บึง', en: 'Bog-moss chain hauberk' } },
  { key: 'sealplate', cat: 'armor', price: 18_000, def: 12, hell: true, sale: [3], sprite: 'platecoat', icon: 'platecoat', tint: '#6a1414', name: { ko: '봉랍 판금 장의', th: 'ชุดเกราะแผ่นครั่งประทับ', en: 'Sealing-wax plate robe' } },
  { key: 'slagplate', cat: 'armor', price: 32_000, def: 13, hell: true, sale: [4], sprite: 'platecoat', icon: 'platecoat', tint: '#3a2a22', res: { burn: 0.1 }, name: { ko: '쇳물 판금 갑주', th: 'ชุดเกราะแผ่นน้ำเหล็ก', en: 'Slag plate armor' } },
  { key: 'thornplate', cat: 'armor', price: 144_000, def: 15, hell: true, floor: 4, store: 'drop', sprite: 'platecoat', icon: 'platecoat', tint: '#1e1a1a', name: { ko: '가시 기사의 장갑', th: 'เกราะอัศวินหนาม', en: "Thorn knight's plate" } },
  { key: 'blackmask', cat: 'armor', price: 18450, def: 1, hell: true, store: 'maskgirl', sprite: 'mask', icon: 'blackmask', cross: true, steal: 0.02, sickRes: 0.25, name: { ko: '검은 마스크', th: 'หน้ากากผ้าสีดำ', en: 'Black mask' } },
  { key: 'flamer', cat: 'weapon', price: 99999, atk: 22, ranged: true, note: 'fuel', hell: true, store: 'maskgirl', name: { ko: '화염방사기', th: 'เครื่องพ่นไฟ', en: 'Flamethrower' } },
];
/**
 * 103차 무기 공격력의 폭을 좁힌다 — 층이 깊어져도 옛 무기가 버려지지 않게 (강화한 단검이 13층에서도 쓸모 있게).
 * 9까지는 그대로, 그 위는 넘는 몫의 절반만 (10 → 10 · 13 → 11 · 16 → 13 · 18 → 14 · 20 → 15 · 22 → 16). 화살은 따로 (활과 반씩 나눈다) · 104차 화염방사기는 22 그대로 (연료가 하루치뿐이라)
 */
for (const it of ITEMS) if (it.cat === 'weapon' && it.note !== 'arrows' && it.note !== 'fuel' && (it.atk ?? 0) > 9) it.atk = Math.round(9 + ((it.atk ?? 0) - 9) * 0.5);

// 26차 경제: 현실 음식·약의 회복량은 값의 제곱근에 비례 (싼 것일수록 바트당 값어치가 크다 — 싸우고 사 먹고 다시 싸우게)
//  끼니(가게 음식·컵라면·도시락) 24×√값 · 과자·음료·카페 13×√값 · 약 32×√값  →  컵라면 ฿15 = 93 · 팟타이 ฿60 = 186 · 붕대 ฿45 = 215 · 구급상자 ฿250 = 506
{
  const MED = new Set(['plaster', 'painkiller', 'bandage', 'firstaid']);
  const SNACK = new Set(['water', 'cola', 'chips', 'choco', 'saline', 'energydrink', 'stimpill', 'espresso']); // 154차: 각성 물건은 회복이 적다
  for (const it of ITEMS) if (it.cat === 'goods' && it.heal && !it.hell && !it.store?.startsWith('talus')) {
    const f = MED.has(it.key) ? 32 : SNACK.has(it.key) || it.store === 'cafe' ? 13 : 24;
    it.heal = Math.round(f * Math.sqrt(it.price));
  }
}
/**
 * 154차 · 211차 각성: 먹거나 마시면 이 분(현실 분) 동안 피로가 절반만 쌓인다 — 겹쳐 마시면 이어 붙는다.
 * 현실: 카페 커피 셋 · 커피 · 카페 크렘 · 에너지 드링크 · 각성제(약국 · 병원) · 차는 조금 · 지옥: 지옥 커피 · 지옥 에너지 드링크 · 수면방해제
 */
export const AWAKE_MIN: Record<string, number> = { coffee: 10, espresso: 12, americano: 10, latte: 8, cafecreme: 8, hkmilktea: 6, thaitea: 5, matcha: 5, energydrink: 10, stimpill: 20, hcoffee: 10, henergy: 10, hnosleep: 20 };
/** 각성 물건의 갈래 (먹을 때 한 마디 · 살펴보기 힌트) */
export function awakeKind(key: string): 'cup' | 'tea' | 'can' | 'pill' | 'hcup' | 'hcan' | 'hpill' | null {
  if (!AWAKE_MIN[key]) return null;
  if (key === 'hcoffee') return 'hcup';
  if (key === 'henergy') return 'hcan';
  if (key === 'hnosleep') return 'hpill';
  if (key === 'energydrink') return 'can';
  if (key === 'stimpill') return 'pill';
  if (key === 'hkmilktea' || key === 'thaitea' || key === 'matcha') return 'tea';
  return 'cup';
}
// 회복은 말로, 무기·방어구는 숫자로 (17차: 공격력·방어력 표시)
/** 거리 가게 진열 (우주새 물건도 가게 가격으로 판다) */
/** 음식점·카페 메뉴: 지도의 cuisine(없으면 이름)으로 고른다. 모르면 태국 음식 / 커피 */
const M = (...xs: [string, number][]) => xs.map(([key, price]) => ({ key, price }));
/** 113차 홍콩 달러 (฿1 ≈ HK$0.22) — 메뉴 값(H$)을 만들 때 쓰므로 메뉴보다 먼저 */
export const HKD_RATE = 0.22;
/** 164차 유로 (฿1 ≈ €0.026 · €1 ≈ ฿38.5) */
export const EUR_RATE = 0.026;
/** 43차 천국 영어 · 187차 뉴욕 달러 ($1 = ฿35) — 메뉴 값(U$)을 만들 때 쓰므로 메뉴보다 먼저 */
export const USD_RATE = 1 / 35;
/** 230차 아랍에미리트 디르함 (AED 1 ≈ ฿9.26 — 2026년 12월) — 메뉴 값(A$)을 만들 때 쓰므로 메뉴보다 먼저 */
export const AED_RATE = 0.108;
export const MENUS: Record<string, { key: string; price: number }[]> = {
  thai: M(['padthai', 60], ['khaoman', 50], ['somtam', 50], ['tomyum', 150], ['thaitea', 40], ['water', 10]),
  noodle: M(['noodlesoup', 50], ['bamee', 50], ['khaoman', 50], ['water', 10]),
  seafood: M(['tomyum', 150], ['grilledfish', 250], ['somtam', 50], ['water', 10]),
  italian: M(['pizza', 120], ['pasta', 220], ['cola', 35], ['water', 15]),
  burger: M(['burger', 180], ['fries', 80], ['cola', 35], ['water', 15]),
  steak: M(['steak', 390], ['fries', 80], ['cola', 35], ['water', 15]),
  brunch: M(['pancake', 150], ['eggtoast', 140], ['coffee', 80], ['water', 15]),
  sandwich: M(['sandwich', 120], ['coffee', 70], ['water', 15]),
  japanese: M(['ramen', 250], ['sushi', 300], ['matcha', 90], ['water', 15]),
  korean: M(['bibimbap', 220], ['kimchistew', 200], ['tteok', 150], ['water', 15]),
  indian: M(['curry', 220], ['biryani', 250], ['lassi', 90], ['water', 15]),
  chinese: M(['friedrice', 70], ['dimsum', 150], ['water', 10]),
  vietnamese: M(['pho', 150], ['banhmi', 120], ['water', 15]),
  mexican: M(['taco', 150], ['burrito', 220], ['cola', 35], ['water', 15]),
  middle_eastern: M(['kebab', 150], ['hummus', 180], ['water', 15]),
  chicken: M(['friedchicken', 120], ['fries', 80], ['cola', 35]),
  coffee: M(['espresso', 55], ['americano', 65], ['latte', 75], ['thaitea', 45], ['cake', 80], ['water', 10]), // 211차: 카페는 커피 세 가지
  bakery: M(['croissant', 90], ['cake', 80], ['coffee', 65]),
  donut: M(['donut', 45], ['coffee', 65]),
  icecream: M(['icecream', 80], ['water', 10]),
  tea: M(['bubbletea', 60], ['thaitea', 45], ['matcha', 90]),
};
/** 32차: 서울 가게 메뉴 (태국 음식 대신). 업종(cuisine)이 없으면 가게 이름으로 분식 · 밥집 · 중국집 · 고깃집 · 치킨집 중 하나 */
// 33차: 값은 원으로 딱 떨어지게 (฿ × 40 = ₩ — 김밥 ₩3,500 = ฿87.5)
const W$ = (won: number) => won / 40;
const KR_MENUS: Record<string, { key: string; price: number }[]> = {
  bunsik: M(['gimbap', W$(3500)], ['tteok', W$(4500)], ['ramyeon', W$(4500)], ['sundae', W$(5000)], ['water', W$(1000)]),
  rice: M(['kimchistew', W$(9000)], ['bibimbap', W$(9000)], ['gukbap', W$(10000)], ['water', W$(1000)]),
  chinese: M(['jjajang', W$(7000)], ['jjamppong', W$(8000)], ['friedrice', W$(8000)], ['dimsum', W$(7000)], ['water', W$(1000)]),
  bbq: M(['samgyeop', W$(16000)], ['naengmyeon', W$(11000)], ['kimchistew', W$(8000)], ['cola', W$(2000)]),
  chicken: M(['friedchicken', W$(20000)], ['fries', W$(4000)], ['cola', W$(2000)]),
  cafe: M(['espresso', W$(4000)], ['americano', W$(4500)], ['latte', W$(5000)], ['cake', W$(6500)], ['croissant', W$(4000)], ['water', W$(1000)]),
  mart: M(['water', W$(1000)], ['cola', W$(2000)], ['energydrink', W$(1500)], ['noodle', W$(1500)], ['samgak', W$(1500)], ['bananamilk', W$(1700)], ['ricebox', W$(5000)], ['chips', W$(2000)], ['choco', W$(2000)], ['plaster', W$(3000)], ['umbrella', W$(10000)]),
  pharmacy: M(['painkiller', W$(3000)], ['bandage', W$(4500)], ['saline', W$(2000)], ['stimpill', W$(6000)], ['firstaid', W$(25000)], ['water', W$(1000)]),
};
const KR_PICK: Record<string, string> = { korean: '', chinese: 'chinese', chicken: 'chicken', barbecue: 'bbq', bbq: 'bbq', noodle: 'bunsik', fast_food: 'bunsik' };
/** 113차 홍콩 가게 메뉴 (값은 홍콩 달러로 딱 떨어지게) — 차찬텡 · 국숫집 · 바비큐(燒味) · 딤섬 · 빵집 · 카페 · 편의점 · 약방 · 길거리 · 자딘스 크레센트 노점 */
const H$ = (hkd: number) => hkd / HKD_RATE;
const HK_MENUS: Record<string, { key: string; price: number }[]> = {
  chachaan: M(['hkmilktea', H$(22)], ['lemontea', H$(22)], ['polobun', H$(16)], ['charsiu', H$(52)]),
  noodle: M(['wonton', H$(45)], ['cartnoodle', H$(48)], ['congee', H$(38)], ['hkmilktea', H$(22)]),
  roast: M(['charsiu', H$(52)], ['wonton', H$(45)], ['lemontea', H$(22)], ['water', H$(8)]),
  dimsum: M(['dimsum', H$(32)], ['congee', H$(38)], ['hkmilktea', H$(22)]),
  bakery: M(['eggtart', H$(10)], ['polobun', H$(16)], ['hkmilktea', H$(22)]),
  cafe: M(['espresso', H$(30)], ['americano', H$(36)], ['latte', H$(40)], ['hkmilktea', H$(26)], ['eggtart', H$(12)], ['water', H$(8)]),
  mart: M(['water', H$(8)], ['lemontea', H$(9)], ['cola', H$(9)], ['energydrink', H$(12)], ['noodle', H$(10)], ['fishball', H$(15)], ['chips', H$(12)], ['choco', H$(10)], ['plaster', H$(20)], ['umbrella', H$(59)]),
  pharmacy: M(['painkiller', H$(25)], ['bandage', H$(32)], ['saline', H$(12)], ['stimpill', H$(40)], ['firstaid', H$(180)], ['water', H$(8)]),
  street: M(['fishball', H$(15)], ['eggwaffle', H$(28)], ['lemontea', H$(10)], ['energydrink', H$(12)]),
  hawker: M(['umbrella', H$(40)], ['poncho', H$(25)], ['tee_white', H$(39)], ['tee_black', H$(39)]),
};
/** 164차 파리 가게 메뉴 (값은 유로로 딱 떨어지게) — 브라스리 · 비스트로 · 식탁(테이블) · 카페 · 불랑제리 · 크레프리 · 마트 · 약국.
 *  파리 식당 이름은 모두 지어낸 프랑스 이름이라 지도의 업종(가끔 'japanese'가 붙은)보다 이름으로 고른다 */
const E$ = (eur: number) => eur / EUR_RATE;
const PARIS_MENUS: Record<string, { key: string; price: number }[]> = {
  brasserie: M(['croquemonsieur', E$(12)], ['onionsoup', E$(11)], ['steakfrites', E$(24)], ['quiche', E$(10)], ['cafecreme', E$(4.5)]),
  bistro: M(['steakfrites', E$(22)], ['onionsoup', E$(10)], ['quiche', E$(9)], ['cafecreme', E$(4)]),
  table: M(['steakfrites', E$(26)], ['croquemonsieur', E$(13)], ['onionsoup', E$(12)], ['macaron', E$(3)]),
  cafe: M(['espresso', E$(2.2)], ['cafecreme', E$(4.5)], ['americano', E$(3.5)], ['croissant', E$(2.2)], ['painchoc', E$(2.5)], ['crepe', E$(7)], ['water', E$(3)]),
  bakery: M(['croissant', E$(1.3)], ['painchoc', E$(1.5)], ['jambonbeurre', E$(5.5)], ['quiche', E$(4.5)], ['macaron', E$(2.2)]),
  creperie: M(['crepe', E$(7.5)], ['cafecreme', E$(4)], ['cola', E$(4)]),
  mart: M(['water', E$(1)], ['cola', E$(2)], ['energydrink', E$(2.5)], ['jambonbeurre', E$(4.5)], ['noodle', E$(2.5)], ['chips', E$(2.5)], ['choco', E$(2)], ['plaster', E$(4)], ['umbrella', E$(12)]),
  pharmacy: M(['painkiller', E$(4)], ['bandage', E$(5.5)], ['saline', E$(3)], ['stimpill', E$(8)], ['firstaid', E$(25)], ['water', E$(1.5)]),
};
/** 그 밖의 가게(옷 · 공구 · 백화점 · 골동품)는 방콕 값을 파리 물가로 (×1.6 · €10 넘으면 1유로 단위 · €100 넘으면 5유로 단위) */
const parisPrice = (menu: { key: string; price: number }[], mul = 1.6) => menu.map((m) => { const e = m.price * EUR_RATE * mul, r = e >= 100 ? Math.round(e / 5) * 5 : e >= 10 ? Math.round(e) : Math.max(1, Math.round(e * 2) / 2); return { key: m.key, price: E$(r) }; });
function parisMenu(kind: string, _cuisine: string | undefined, seed: string): { key: string; price: number }[] {
  const nm = seed.toLowerCase();
  if (kind === 'mart' || kind === 'pharmacy') return PARIS_MENUS[kind];
  if (kind === 'cafe') return /boulang|pain|pâtiss|patiss/.test(nm) || _cuisine === 'bakery' ? PARIS_MENUS.bakery : /crêpe|crepe/.test(nm) ? PARIS_MENUS.creperie : PARIS_MENUS.cafe;
  if (kind === 'food') {
    if (/brasserie/.test(nm)) return PARIS_MENUS.brasserie;
    if (/bistro/.test(nm)) return PARIS_MENUS.bistro;
    if (/crêpe|crepe/.test(nm)) return PARIS_MENUS.creperie;
    let h = 0; for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return PARIS_MENUS[['brasserie', 'bistro', 'table'][h % 3]];
  }
  if (kind === 'clothes') return [...parisPrice(STORES.clothes), ...nationGear('paris')]; // 172차: 프랑스다운 것 하나 — 총사의 푸른 망토 €390
  return parisPrice(STORES[kind as keyof typeof STORES] ?? STORES.mart);
}
/** 187차 뉴욕 가게 메뉴 (값은 달러로 딱 떨어지게 — $1 = ฿35) — 다이너 · 피자 조각집 · 델리(보데가) · 스테이크하우스 · 카페 · 빵집 · 약국 · 마트 */
const U$ = (usd: number) => usd / USD_RATE;
const NY_MENUS: Record<string, { key: string; price: number }[]> = {
  diner: M(['burger', U$(17)], ['fries', U$(7)], ['pancake', U$(14)], ['eggtoast', U$(13)], ['coffee', U$(3.5)], ['cola', U$(3.5)]),
  pizza: M(['pizza', U$(4)], ['cola', U$(3)], ['water', U$(2.5)]),
  deli: M(['bagel', U$(4.5)], ['sandwich', U$(11)], ['hotdog', U$(4)], ['coffee', U$(2.5)], ['water', U$(2)]),
  steak: M(['steak', U$(58)], ['fries', U$(9)], ['cola', U$(4)], ['water', U$(3)]),
  cafe: M(['espresso', U$(3.5)], ['americano', U$(5)], ['latte', U$(6)], ['bagel', U$(5)], ['cake', U$(7)], ['croissant', U$(4.5)], ['water', U$(3)]),
  bakery: M(['bagel', U$(3.5)], ['croissant', U$(4.5)], ['cake', U$(6)], ['coffee', U$(3.5)]),
  mart: M(['water', U$(2.5)], ['cola', U$(3)], ['energydrink', U$(4)], ['bagel', U$(3.5)], ['noodle', U$(3)], ['chips', U$(3)], ['choco', U$(2.5)], ['pfeed_nuts', U$(4)], ['plaster', U$(6)], ['umbrella', U$(15)]),
  pharmacy: M(['painkiller', U$(9)], ['bandage', U$(8)], ['saline', U$(4)], ['stimpill', U$(12)], ['firstaid', U$(32)], ['water', U$(2.5)]),
  cart: M(['hotdog', U$(4)], ['bagel', U$(3.5)], ['cola', U$(3)], ['energydrink', U$(4)], ['water', U$(2)]), // 188차 거리 수레 (핫도그 · 베이글 · 음료)
  truck1: M(['burger', U$(12)], ['fries', U$(5)], ['cola', U$(3)], ['water', U$(2)]), // 198차 버거 트럭
  truck2: M(['americano', U$(3.5)], ['latte', U$(5)], ['espresso', U$(3)], ['bagel', U$(3.5)], ['cake', U$(5)], ['croissant', U$(4)], ['water', U$(2)]), // 198차 커피 트럭 · 211차 커피 세 가지
};
/** 그 밖의 가게 · 나라 음식은 방콕 값을 뉴욕 물가로 (×1.8 · $10 넘으면 1달러 단위 · $100 넘으면 5달러 단위 · 그 밑은 50센트) */
const nycPrice = (menu: { key: string; price: number }[], mul = 1.8) => menu.map((m) => { const e = m.price * USD_RATE * mul, r = e >= 100 ? Math.round(e / 5) * 5 : e >= 10 ? Math.round(e) : Math.max(1, Math.round(e * 2) / 2); return { key: m.key, price: r / USD_RATE }; });
function nycMenu(kind: string, cuisine: string | undefined, seed: string): { key: string; price: number }[] {
  const nm = seed.toLowerCase();
  if (kind === 'mart' || kind === 'pharmacy') return NY_MENUS[kind];
  if (kind === 'cafe') return /bake|bread|bagel/.test(nm) || cuisine === 'bakery' ? NY_MENUS.bakery : NY_MENUS.cafe;
  if (kind === 'food') {
    if (cuisine === 'nycart') return NY_MENUS.cart; // 188차 거리 수레
    if (cuisine === 'nytruck0') return NY_MENUS.cart; // 198차 핫도그 트럭
    if (cuisine === 'nytruck1') return NY_MENUS.truck1;
    if (cuisine === 'nytruck2') return NY_MENUS.truck2;
    if (/slice|pizza/.test(nm) || cuisine === 'pizza') return NY_MENUS.pizza;
    if (/deli|bagel|halal|bodega/.test(nm) || cuisine === 'sandwich' || cuisine === 'bagel') return NY_MENUS.deli;
    if (/steak/.test(nm) || cuisine === 'steak_house') return NY_MENUS.steak;
    if (/diner|grill|burger|kitchen/.test(nm) || cuisine === 'burger' || cuisine === 'american') return NY_MENUS.diner;
    if (cuisine && MENUS[cuisine] && cuisine !== 'thai') return nycPrice(MENUS[cuisine]);
    let h = 0; for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return NY_MENUS[['diner', 'pizza', 'deli', 'diner'][h % 4]];
  }
  return withNation(nycPrice(STORES[kind as keyof typeof STORES] ?? STORES.mart), kind, 'nyc'); // 187차: 철물점에 보위 나이프 복각품
}
/** 230차 두바이 가게 메뉴 (값은 디르함으로 딱 떨어지게 — AED 1 ≈ ฿9.26): 만디 집 · 샤와르마 가게 · 레바논 식당 · 해산물 · 카락 집 · 카페 · 마트 · 약국.
 *  마리나 · JBR은 관광지 값 — 동네 카페테리아의 카락 AED 2와 해변 카페의 AED 12가 같은 거리에 있다 */
const A$ = (aed: number) => aed / AED_RATE;
const DX_MENUS: Record<string, { key: string; price: number }[]> = {
  mandi: M(['mandi', A$(38)], ['shawarma', A$(14)], ['hummus', A$(22)], ['karak', A$(3)], ['water', A$(3)]),
  shawarma: M(['shawarma', A$(12)], ['fries', A$(9)], ['karak', A$(2)], ['cola', A$(4)], ['water', A$(2)]),
  lebanese: M(['hummus', A$(26)], ['kebab', A$(55)], ['shawarma', A$(22)], ['cola', A$(9)], ['water', A$(6)]),
  seafood: M(['machboos', A$(65)], ['grilledfish', A$(95)], ['hummus', A$(24)], ['water', A$(6)]),
  grill: M(['kebab', A$(58)], ['steak', A$(145)], ['fries', A$(18)], ['cola', A$(12)], ['water', A$(8)]),
  karak: M(['karak', A$(3)], ['luqaimat', A$(12)], ['shawarma', A$(10)], ['water', A$(2)]),
  cafe: M(['karak', A$(12)], ['gahwa', A$(18)], ['espresso', A$(16)], ['latte', A$(24)], ['cake', A$(28)], ['luqaimat', A$(22)], ['water', A$(6)]),
  mart: M(['water', A$(2)], ['cola', A$(4)], ['energydrink', A$(9)], ['chips', A$(5)], ['choco', A$(6)], ['noodle', A$(5)], ['pfeed_dates', A$(12)], ['plaster', A$(14)], ['umbrella', A$(35)]),
  pharmacy: M(['painkiller', A$(18)], ['bandage', A$(15)], ['saline', A$(8)], ['stimpill', A$(30)], ['firstaid', A$(75)], ['water', A$(3)]),
  dxgold: ITEMS.filter((x) => x.store === 'dxgold').map((x) => ({ key: x.key, price: x.price })),
  dxperfume: M(['dxoud', A$(650)], ['dxattar', A$(180)], ['dxmusk', A$(120)], ['dxbakhoor', A$(95)]),
};
/** 그 밖의 가게 · 나라 음식은 방콕 값을 두바이 물가로 (×1.6 · AED 10 넘으면 1디르함 · AED 100 넘으면 5디르함 · 그 밑은 50필스) */
const dubaiPrice = (menu: { key: string; price: number }[], mul = 1.6) => menu.map((m) => { const e = m.price * AED_RATE * mul, r = e >= 100 ? Math.round(e / 5) * 5 : e >= 10 ? Math.round(e) : Math.max(1, Math.round(e * 2) / 2); return { key: m.key, price: r / AED_RATE }; });
function dubaiMenu(kind: string, cuisine: string | undefined, seed: string): { key: string; price: number }[] {
  const nm = seed.toLowerCase();
  if (kind === 'mart' || kind === 'pharmacy' || kind === 'dxgold' || kind === 'dxperfume') return withNation(DX_MENUS[kind], kind, 'dubai');
  if (kind === 'cafe') return /karak|chapati/.test(nm) ? DX_MENUS.karak : cuisine === 'bakery' ? dubaiPrice(STORES.cafe) : DX_MENUS.cafe;
  if (kind === 'food') {
    if (/karak|chapati|manakish/.test(nm)) return DX_MENUS.karak;
    if (/shawarma|falafel/.test(nm)) return DX_MENUS.shawarma;
    if (/mandi|bait|dar /.test(nm)) return DX_MENUS.mandi;
    if (/lebanese|manakish/.test(nm) || cuisine === 'middle_eastern') return DX_MENUS.lebanese;
    if (/seafood|fish/.test(nm) || cuisine === 'seafood') return DX_MENUS.seafood;
    if (/grill|steak|burger/.test(nm) || cuisine === 'steak' || cuisine === 'burger') return DX_MENUS.grill;
    if (cuisine && MENUS[cuisine] && cuisine !== 'thai') return dubaiPrice(MENUS[cuisine]);
    let h = 0; for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return DX_MENUS[['mandi', 'shawarma', 'lebanese', 'seafood', 'grill'][h % 5]];
  }
  return withNation(dubaiPrice(STORES[kind as keyof typeof STORES] ?? STORES.mart), kind, 'dubai');
}
/** 311차 바바오요 가게 메뉴 (달러 그대로 — 동네 값: 엔세보야도 한 그릇 $3 · 볼론 $2 · 물 50센트) */
const BABA_MENUS: Record<string, { key: string; price: number }[]> = {
  soup: M(['caldobagre', U$(2.5)], ['encebollado', U$(3)], ['empverde', U$(1)], ['pfeed_chifles', U$(0.5)], ['cola', U$(0.75)], ['water', U$(0.5)]),
  fish: M(['bocachico', U$(4)], ['dicafrita', U$(2.5)], ['caldobagre', U$(2.5)], ['water', U$(0.5)]),
  enceb: M(['encebollado', U$(3)], ['caldobagre', U$(2.75)], ['pfeed_chifles', U$(0.5)], ['cola', U$(0.75)], ['water', U$(0.5)]),
  bolon: M(['bolon', U$(2)], ['empverde', U$(1)], ['coffee', U$(0.75)], ['aguacoco', U$(1)], ['water', U$(0.5)]),
  salchi: M(['salchipapa', U$(2)], ['fries', U$(1.5)], ['burger', U$(3)], ['cola', U$(0.75)], ['water', U$(0.5)]),
  comedor: M(['bocachico', U$(4.5)], ['caldobagre', U$(2.5)], ['dicafrita', U$(2.75)], ['aguacoco', U$(1)], ['cola', U$(1)], ['water', U$(0.5)]),
  asadero: M(['steak', U$(7)], ['bocachico', U$(4.5)], ['fries', U$(1.5)], ['cola', U$(1)], ['water', U$(0.5)]),
  marisco: M(['grilledfish', U$(8)], ['encebollado', U$(3.5)], ['dicafrita', U$(3)], ['cola', U$(1)], ['water', U$(0.5)]),
  cafe: M(['coffee', U$(1)], ['latte', U$(2)], ['bolon', U$(2.25)], ['cake', U$(2)], ['aguacoco', U$(1)], ['water', U$(0.5)]),
  bakery: M(['empverde', U$(0.75)], ['croissant', U$(0.75)], ['cake', U$(1.75)], ['coffee', U$(0.75)]),
  mart: M(['water', U$(0.5)], ['cola', U$(0.75)], ['energydrink', U$(1.5)], ['pfeed_chifles', U$(0.5)], ['chips', U$(0.75)], ['choco', U$(1)], ['noodle', U$(0.75)], ['plaster', U$(1.5)], ['umbrella', U$(5)]),
  pharmacy: M(['painkiller', U$(3)], ['bandage', U$(2.5)], ['saline', U$(1.25)], ['stimpill', U$(4)], ['firstaid', U$(12)], ['water', U$(0.5)]),
};
/** 그 밖의 가게는 방콕 값을 이 도시 물가로 (×0.9 · 25센트 단위 · $20 넘으면 1달러 단위) */
const babaPrice = (menu: { key: string; price: number }[], mul = 0.9) => menu.map((m) => { const e = m.price * USD_RATE * mul, r = e >= 20 ? Math.round(e) : Math.max(1, Math.round(e * 4)) / 4; return { key: m.key, price: r / USD_RATE }; });
function babaMenu(kind: string, cuisine: string | undefined, seed: string): { key: string; price: number }[] {
  const nm = seed.toLowerCase();
  if (kind === 'mart' || kind === 'pharmacy') return BABA_MENUS[kind];
  if (kind === 'cafe') return cuisine === 'bakery' || /panader|bakery/.test(nm) ? BABA_MENUS.bakery : BABA_MENUS.cafe;
  if (kind === 'food') {
    if (cuisine === 'bbsoup') return BABA_MENUS.soup; if (cuisine === 'bbfish') return BABA_MENUS.fish;
    if (/encebollad/.test(nm)) return BABA_MENUS.enceb; if (/bol[oó]n|empanad/.test(nm)) return BABA_MENUS.bolon; if (/salchipap/.test(nm)) return BABA_MENUS.salchi;
    if (/asader/.test(nm)) return BABA_MENUS.asadero; if (/marisquer/.test(nm)) return BABA_MENUS.marisco;
    let h = 0; for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return BABA_MENUS[['comedor', 'enceb', 'comedor', 'bolon'][h % 4]];
  }
  return withNation(babaPrice(STORES[kind as keyof typeof STORES] ?? STORES.mart), kind, 'baba');
}
/**
 * 188차: 우주새의 소비품(물 · 콜라 · 과자 · 밧줄 · 일기장 · 붕대)도 그 도시 물가로 — 뉴욕 · 파리 · 홍콩 · 189차 서울.
 * 그 도시 편의점 · 약국에 같은 물건이 있으면 그 값, 없으면 방콕 값을 그 도시 물가로 (그 도시 가게 셈과 같게). 그 도시만의 물건(사과 · 베이글 …)은 처음 값 그대로.
 * 방콕 · 지옥 · 천국 · 무기 · 방어구는 그대로
 */
export function ujuPrice(it: { key: string; cat: string; price: number; city?: string; hell?: boolean; heaven?: boolean }, city: string | undefined): number {
  if (it.cat !== 'goods' || it.city || it.hell || it.heaven || it.price <= 0) return it.price;
  const local = (menus: { key: string; price: number }[][]) => { for (const m of menus) { const f = m.find((x) => x.key === it.key); if (f) return f.price; } return undefined; };
  if (city === 'nyc') return local([NY_MENUS.mart, NY_MENUS.pharmacy]) ?? nycPrice([it])[0].price;
  if (city === 'baba') return local([BABA_MENUS.mart, BABA_MENUS.pharmacy]) ?? babaPrice([it])[0].price; // 311차
  if (city === 'dubai') return local([DX_MENUS.mart, DX_MENUS.pharmacy]) ?? dubaiPrice([it])[0].price; // 230차
  if (city === 'paris') return local([PARIS_MENUS.mart, PARIS_MENUS.pharmacy]) ?? parisPrice([it])[0].price;
  if (city === 'hk') return local([HK_MENUS.mart, HK_MENUS.pharmacy]) ?? hkPrice([it])[0].price;
  if (city === 'seoul') { const w = it.price * WON_RATE * 1.6; return local([KR_MENUS.mart, KR_MENUS.pharmacy]) ?? W$(w >= 10_000 ? Math.round(w / 1000) * 1000 : Math.max(100, Math.round(w / 100) * 100)); } // 189차 서울 (편의점 값 · 그 밖은 ×1.6을 원으로 딱 떨어지게)
  return it.price;
}
/** 172차 나라마다 하나: 어느 도시의 어느 가게에서 파나 · 값(그 도시 돈으로 딱 떨어지게) */
const NATION_SHOP: Record<'bkk' | 'seoul' | 'hk' | 'paris' | 'nyc' | 'dubai' | 'baba', { kind: string; price: (base: number) => number }> = {
  bkk: { kind: 'antique', price: () => 12_000 }, // ฿12,000
  seoul: { kind: 'antique', price: () => 480_000 / WON_RATE }, // ₩480,000
  hk: { kind: 'hawker', price: () => H$(2_600) }, // HK$2,600
  paris: { kind: 'clothes', price: () => E$(390) }, // €390
  nyc: { kind: 'tools', price: () => U$(450) }, // 187차 $450 (철물점)
  dubai: { kind: 'dxgold', price: () => A$(1_200) }, baba: { kind: 'tools', price: () => U$(180) }, // 230차 AED 1,200 (금 장신구 상인 — 은줄 감은 장식 칼)
};
function nationGear(city: 'bkk' | 'seoul' | 'hk' | 'paris' | 'nyc' | 'dubai' | 'baba') { return ITEMS.filter((x) => x.store === 'nation' && x.city === city).map((x) => ({ key: x.key, price: NATION_SHOP[city].price(x.price) })); }
/** 그 도시의 그 가게가 나라 장비를 파나 (menuFor 끝에 덧붙인다) */
function withNation(menu: { key: string; price: number }[], kind: string, city: boolean | string) {
  const c = city === true || city === 'seoul' ? 'seoul' : city === 'hk' ? 'hk' : city === 'paris' ? 'paris' : city === 'nyc' ? 'nyc' : city === 'dubai' ? 'dubai' : city === 'baba' ? 'baba' : 'bkk';
  return NATION_SHOP[c].kind === kind ? [...menu, ...nationGear(c)] : menu;
}
/** 홍콩 식당: 지도의 업종이 나라 음식(일식 · 한식 · 인도 …)이면 그 메뉴, 중식 · 국수 · 모름이면 가게 이름으로 국숫집 · 바비큐 · 딤섬 · 차찬텡 */
/** 방콕 값으로 적힌 나라 음식 메뉴를 홍콩 물가로 (×1.6 · 홍콩 달러 한 자리로 딱 떨어지게 — 라멘 HK$88 · 물 HK$5) */
const hkPrice = (menu: { key: string; price: number }[]) => menu.map((m) => ({ key: m.key, price: H$(Math.max(3, Math.round(m.price * HKD_RATE * 1.6))) }));
function hkFood(cuisine: string | undefined, seed: string) {
  if (cuisine && MENUS[cuisine] && !['chinese', 'noodle', 'seafood'].includes(cuisine)) return hkPrice(MENUS[cuisine]);
  if (/麵|粉|米線|noodle|粥|congee/i.test(seed)) return HK_MENUS.noodle;
  if (/燒|roast|bbq/i.test(seed)) return HK_MENUS.roast;
  if (/點心|dim ?sum/i.test(seed)) return HK_MENUS.dimsum;
  if (/冰室|茶餐廳|士多|cafe|café/i.test(seed)) return HK_MENUS.chachaan;
  let h = 0; for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return HK_MENUS[['chachaan', 'noodle', 'roast', 'dimsum'][h % 4]];
}
export function menuFor(kind: 'mart' | 'pharmacy' | 'food' | 'cafe' | 'tools' | 'dept' | 'antique' | 'clothes' | 'jewel' | 'hawker' | 'hkstreet' | 'dxgold' | 'dxperfume', cuisine?: string, city: boolean | string = false, seed = '') {
  const seoul = city === true || city === 'seoul';
  if (kind === 'hawker') return withNation(HK_MENUS.hawker, 'hawker', 'hk'); // 172차 홍콩: 거리 행상이 류엽도 복각품도
  if (kind === 'hkstreet') return HK_MENUS.street;
  if (city === 'paris') return parisMenu(kind, cuisine, seed); // 164차
  if (city === 'nyc') return nycMenu(kind, cuisine, seed); // 187차
  if (city === 'baba') return babaMenu(kind, cuisine, seed); // 311차
  if (city === 'dubai' || kind === 'dxgold' || kind === 'dxperfume') return dubaiMenu(kind, cuisine, seed); // 230차
  if (city === 'hk') {
    if (kind === 'mart' || kind === 'pharmacy') return HK_MENUS[kind];
    if (kind === 'food') return hkFood(cuisine, seed);
    if (kind === 'cafe') return cuisine === 'bakery' ? HK_MENUS.bakery : cuisine === 'tea' ? hkPrice(MENUS.tea) : HK_MENUS.cafe;
  }
  if (seoul && (kind === 'mart' || kind === 'pharmacy' || kind === 'cafe')) return KR_MENUS[kind];
  if (seoul && kind === 'food') {
    const k = KR_PICK[cuisine ?? ''];
    if (k) return KR_MENUS[k];
    if (cuisine && MENUS[cuisine] && cuisine !== 'thai' && cuisine !== 'korean' && !['noodle', 'seafood'].includes(cuisine)) return MENUS[cuisine];
    let h = 0; for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return KR_MENUS[['bunsik', 'rice', 'chinese', 'bbq', 'chicken'][h % 5]];
  }
  if (kind === 'food') return MENUS[cuisine ?? ''] ?? MENUS.thai;
  if (kind === 'cafe') return MENUS[cuisine ?? ''] ?? MENUS.coffee;
  return withNation(STORES[kind], kind, city); // 172차: 방콕 · 서울 기념품 · 골동품 가게는 그 나라 칼 하나 더
}

/** 246차 천국 은하 약국 진열 (값은 천국 물가가 곱해진다) */
export const HEAVEN_PHARM: { key: string; price: number }[] = [{ key: 'hpainfeel', price: 30 }, { key: 'hcosband', price: 45 }, { key: 'hcoldget', price: 35 }, { key: 'stimpill', price: 60 }, { key: 'hplaykit', price: 250 }];
/** 279차 백화점 가방 매장 (2~10kg) — 가방은 여럿 지녀도 가장 큰 하나만 */
export const DEPT_BAGS = ['bgtote', 'bgmessenger', 'bgcitypack', 'bgduffel', 'bgweekender', 'lxorsaine', 'lxcalvessa', 'lxlireal', 'lxseverand'];
export const STORES: Record<'mart' | 'pharmacy' | 'food' | 'cafe' | 'tools' | 'dept' | 'antique' | 'clothes' | 'jewel', { key: string; price: number }[]> = {
  clothes: ITEMS.filter((x) => x.store === 'clothes').map((x) => ({ key: x.key, price: x.price })), // 56차 옷 가게
  mart: [{ key: 'water', price: 10 }, { key: 'cola', price: 17 }, { key: 'energydrink', price: 15 }, { key: 'noodle', price: 15 }, { key: 'ricebox', price: 39 }, { key: 'chips', price: 30 }, { key: 'choco', price: 35 }, { key: 'plaster', price: 25 }, { key: 'umbrella', price: 200 }],
  pharmacy: [{ key: 'painkiller', price: 30 }, { key: 'bandage', price: 45 }, { key: 'coldmed', price: 35 }, { key: 'saline', price: 20 }, { key: 'stimpill', price: 60 }, { key: 'firstaid', price: 250 }, { key: 'water', price: 10 }],
  food: [{ key: 'padthai', price: 60 }, { key: 'khaoman', price: 50 }, { key: 'noodlesoup', price: 50 }, { key: 'water', price: 10 }],
  cafe: [{ key: 'espresso', price: 55 }, { key: 'americano', price: 65 }, { key: 'latte', price: 75 }, { key: 'thaitea', price: 45 }, { key: 'cake', price: 80 }, { key: 'water', price: 10 }],
  // 17차: 우주새와 다른 무기를 파는 거리 상인
  // 26차: 현실 값 · 겹치지 않게 (식칼은 우주새)
  tools: ['pipe', 'hammer', 'sickle', 'crowbar', 'shovel', 'hatchet', 'wrench', 'machete', 'boltcutter', 'sledge', 'fireaxe', 'blanket', 'poncho', 'raincoatlong'].map((key) => ({ key, price: ITEMS.find((x) => x.key === key)!.price })).concat([{ key: 'water', price: 10 }]), // 잡화점·철물점·수리점: 공구와 농기구
  dept: [{ key: 'bat', price: 800 }, { key: 'metalbat', price: 1500 }, ...['tee_white', 'tee_black', 'jeans', 'slacks'].map((key) => ({ key, price: ITEMS.find((x) => x.key === key)!.price })), /* 56차: 백화점에도 옷 */ ...['damascus', 'tomahawk', 'wrapcoat', 'longpadding', 'camelcoat', 'labcoat'].map((key) => ({ key, price: ITEMS.find((x) => x.key === key)!.price })), /* 172차: 보석 매장 (보석 가게가 없는 서울에서도) */ ...ITEMS.filter((x) => x.store === 'jewel').map((x) => ({ key: x.key, price: x.price })), /* 279차: 가방 매장 (명품 포함) */ ...DEPT_BAGS.map((key) => ({ key, price: ITEMS.find((x) => x.key === key)!.price })), { key: 'cola', price: 20 }, { key: 'chips', price: 35 }], // 백화점·쇼핑몰: 운동용품 · 35차 고급 아웃도어 칼·도끼
  jewel: ITEMS.filter((x) => x.store === 'jewel').map((x) => ({ key: x.key, price: x.price })), // 172차 보석 가게: 현실 장신구 (예전엔 진열장의 칼을 팔았다 — 칼은 기념품 · 골동품 · 전당포에)
  antique: ['whip', 'gladius', 'cutlass', 'saber', 'rapier', 'katana', 'spear', 'shinsakuto', 'nihonto', 'meisterblade', 'treasureblade', 'meteorblade', 'legendblade', 'skycleaver'].map((key) => ({ key, price: ITEMS.find((x) => x.key === key)!.price })), // 기념품·골동품 가게: 진열장의 칼
};

const EFFECT: Record<Lang, { heal: string[]; atkN: string; defN: string; rope: string; needsAmmo: string; ammo: string; two: string; ranged: string; needsArrows: string; arrows: string; fuel: string; cross: string; steal: string; needsRifle: string; rifleammo: string; needsShell: string }> = {
  ko: { heal: ['조금 회복', '회복', '많이 회복', '크게 회복'], atkN: '공격력 {n}', defN: '방어력 {n}', rope: '추락을 한 번 막아 줌', needsAmmo: '탄약 필요', ammo: '권총에 넣는 탄약', two: '양손 · 느리지만 묵직하게 내려찍음', ranged: '원거리 · 힘 대신 민첩이 피해를 올림', needsArrows: '화살 필요', arrows: '활에 메기는 화살', fuel: '세 칸 앞까지 불길 · 연료는 하루 5분', cross: '현실로도 가져간다', steal: '현실·지옥에서 훔치기 +{n}%', needsShell: '산탄 필요 · 지옥에서만 · 붙어서 쏠수록 많이 박힌다', needsRifle: '저격총탄 필요 · 8칸 밖에서 천천히', rifleammo: '저격총에 넣는 탄약' },
  th: { heal: ['ฟื้นฟูเล็กน้อย', 'ฟื้นฟู', 'ฟื้นฟูมาก', 'ฟื้นฟูมหาศาล'], atkN: 'พลังโจมตี {n}', defN: 'พลังป้องกัน {n}', rope: 'กันตกจากที่สูงได้หนึ่งครั้ง', needsAmmo: 'ต้องใช้กระสุน', ammo: 'กระสุนสำหรับปืนพก', two: 'สองมือ · ช้าแต่ฟาดลงหนักหน่วง', ranged: 'ระยะไกล · ความเสียหายเพิ่มตามความว่องไว (แทนพละกำลัง)', needsArrows: 'ต้องใช้ลูกธนู', arrows: 'ลูกธนูสำหรับธนู', fuel: 'พ่นไฟไกลสามช่อง · เชื้อเพลิงวันละ 5 นาที', cross: 'พากลับไปโลกจริงได้', steal: 'ขโมยในโลกจริง·นรก +{n}%', needsShell: 'ต้องใช้กระสุนลูกซอง · ใช้ได้แค่ในนรก · ยิ่งใกล้ยิ่งโดนเยอะ', needsRifle: 'ต้องใช้กระสุนไรเฟิล · ยิงช้าจากระยะ 8 ช่อง', rifleammo: 'กระสุนสำหรับปืนไรเฟิล' },
  en: { heal: ['Heals a little', 'Heals', 'Heals a lot', 'Heals greatly'], atkN: 'Attack {n}', defN: 'Defense {n}', rope: 'Saves you from one fall', needsAmmo: 'Needs ammo', ammo: 'Rounds for the pistol', two: 'Two-handed · slow, crushing overhead blows', ranged: 'Ranged · damage grows with Agility instead of Strength', needsArrows: 'Needs arrows', arrows: 'Arrows for the bow', fuel: 'Flames three tiles out · 5 minutes of fuel a day', cross: 'Comes with you to the real world', steal: 'Stealing +{n}% in reality and hell', needsShell: 'Needs shells · hell only · the closer, the more pellets hit', needsRifle: 'Needs rifle rounds · slow shots from 8 tiles', rifleammo: 'Rounds for the sniper rifle' },
};

/**
 * 330차 장비의 짧은 효과 (장신구 말고 — 장신구는 accLine): 싸움에 관계된 것만 · 숫자는 강화까지. 없으면 빈 글.
 * 싸움과 상관없는 것(걸음 · 쉬는 회복 · 문 통과 · 짐)은 적지 않고 살펴보기에 맡긴다
 */
export function gearFx(it: ItemDef, l: Lang, sleep = false): string {
  if (isAcc(it)) return '';
  const T = GEARFX[l], n = (v: number) => String(Math.round(v * 1000) / 10), out: string[] = [], lv = sleep ? 0 : it.enh ?? 0;
  if (it.haste) out.push(T.haste.replace('{n}', n(it.haste * (1 + 0.25 * lv))));
  if (it.dr) out.push(T.dr.replace('{n}', String(it.dr)));
  if (it.burn || it.gun?.f === 'fire') out.push(T.burn);
  if (it.reach && !it.ranged) out.push(T.reach.replace('{n}', String(it.reach)));
  if (it.steal) out.push(T.steal.replace('{n}', n(it.steal)));
  if (it.cape?.quiet) out.push(T.quiet.replace('{n}', n(it.cape.quiet)));
  if (it.cape?.hazard) out.push(T.hazard.replace('{n}', n(it.cape.hazard)));
  if (it.arrowFx) out.push(T.arrow[it.arrowFx] ?? '');
  const r = resLine(resOf(it, sleep), l); if (r) out.push(r);
  return out.filter(Boolean).join(' · ');
}
const GEARFX: Record<Lang, { haste: string; dr: string; burn: string; reach: string; steal: string; quiet: string; hazard: string; arrow: Record<string, string> }> = {
  ko: { haste: '공격속도 +{n}%', dr: '받는 피해 −{n}', burn: '맞은 적이 3초 동안 탄다', reach: '{n}칸 밖에서 닿는다', steal: '훔치기 +{n}%', quiet: '악마가 {n}% 늦게 알아챈다', hazard: '불길 · 용암 · 가시 피해 −{n}%', arrow: { pierce: '층주 · 기사 악마 · 경비병에게 1.3배', fire: '3초 동안 탄다', slow: '2.5초 동안 느려진다', drain: '준 피해의 20%를 되찾는다', zap: '싸우던 적 하나에게 전기가 튄다 (피해의 20%) · 전기에 약한 몸에서는 둘' } },
  th: { haste: 'ความเร็วโจมตี +{n}%', dr: 'รับความเสียหาย −{n}', burn: 'ศัตรูที่โดนติดไฟ 3 วินาที', reach: 'เอื้อมถึง {n} ช่อง', steal: 'ลักขโมย +{n}%', quiet: 'ปีศาจรู้ตัวช้าลง {n}%', hazard: 'ความเสียหายจากไฟ · ลาวา · หนาม −{n}%', arrow: { pierce: '1.3 เท่ากับเจ้าชั้น · อัศวินปีศาจ · ยาม', fire: 'ติดไฟ 3 วินาที', slow: 'ช้าลง 2.5 วินาที', drain: 'ดูดคืน 20% ของความเสียหาย', zap: 'ไฟฟ้ากระโดดไปหาศัตรูที่กำลังสู้อยู่ 1 ตัว (20% ของความเสียหาย) · ถ้าตัวที่โดนแพ้ไฟฟ้า กระโดด 2 ตัว' } },
  en: { haste: 'Attack speed +{n}%', dr: 'Damage taken −{n}', burn: 'Sets the target alight for 3 s', reach: 'Reaches {n} tiles', steal: 'Stealing +{n}%', quiet: 'Demons notice you {n}% later', hazard: 'Fire · lava · thorn damage −{n}%', arrow: { pierce: '×1.3 vs floor lords · demon knights · guards', fire: 'Burns for 3 s', slow: 'Slows for 2.5 s', drain: 'Regain 20% of damage dealt', zap: 'Arcs to 1 more fighting enemy (20% of damage) · 2 if the one hit is weak to electricity' } },
};
export function effectText(it: ItemDef, l: Lang, skipStats = false): string {
  const E = EFFECT[l];
  const parts: string[] = [];
  if (it.use === 'letter') parts.push(({ ko: '체력이 모두 찬다 · 하루에 한 번', th: 'ฟื้นพลังจนเต็ม · วันละครั้ง', en: 'Restores all HP · once a day' } as Record<Lang, string>)[l]); // 79차
  else if (it.use === 'dimsum') parts.push(DIMSUM_TX[l]); // 332차
  else if (it.heal) parts.push(E.heal[it.heal <= 30 ? 0 : it.heal <= 80 ? 1 : it.heal <= 160 ? 2 : 3]);
  if (it.atk && !skipStats) parts.push(E.atkN.replace('{n}', String(it.atk)));
  if (it.def && !skipStats) parts.push(E.defN.replace('{n}', String(it.def)));
  if (isAcc(it)) parts.push(accLine(it, l)); // 322차
  if (it.two || /^(spear|greatsword)$/.test(it.sprite ?? it.key)) parts.push(E.two); // 309차: 창 · 천하제일검도 양손
  if (it.glove) { const G = GLOVE_TX[l]; parts.push(G[it.glove]); if (it.edge) parts.push(G.edge); } // 346차
  if (it.reach && !it.ranged) parts.push(({ ko: '닿는 거리 {n}칸 · 맞으면 잠깐 묶인다', th: 'ระยะเอื้อม {n} ช่อง · โดนแล้วถูกรัดไว้ครู่หนึ่ง', en: 'Reach {n} tiles · a hit binds briefly' } as Record<Lang, string>)[l].replace('{n}', String(it.reach))); // 80차: 채찍 · 창이 멀리서 닿는 것을 처음으로 적었다
  if (it.ranged && !it.gun && it.key !== 'pistol' && it.note !== 'fuel' && it.note !== 'needsRifle') parts.push(E.ranged); // 218차: 총은 영격 · 민첩과 상관없다 (지옥)
  if (it.note) parts.push(E[it.note]);
  { // 218차 총 · 탄 · 던지는 것
    const C = { p: { ko: '권총탄', th: 'กระสุนปืนพก', en: 'pistol rounds' }, r: { ko: '소총탄', th: 'กระสุนไรเฟิล', en: 'rifle rounds' }, s: { ko: '산탄', th: 'กระสุนลูกซอง', en: 'shells' }, m: { ko: '납탄', th: 'ลูกตะกั่ว', en: 'lead balls' } } as const;
    const TIER = { ko: ['낙인 없는', '낙인', '겹낙인'], th: ['ไม่ตีตรา', 'ตีตรา', 'ตีตราสองชั้น'], en: ['unbranded', 'branded', 'double-branded'] } as const;
    if (it.gun) { // 219차: 배수 대신 한 발의 피해를 바로 (그 총이 받는 가장 센 탄으로)
      const g = it.gun, shot = Math.round(ROUND_DMG[g.t] * g.m).toLocaleString(), s = g.c === 's';
      parts.push(g.c === 'm'
        ? ({ ko: `지옥에서는 ${C.m.ko}만 · 한 발 ${shot} · 느리고 가끔 불발`, th: `ในนรกใช้แค่${C.m.th} · นัดละ ${shot} · ช้าและบางทีด้าน`, en: `In hell: ${C.m.en} only · ${shot} a shot · slow, sometimes misfires` } as Record<Lang, string>)[l]
        : ({ ko: `지옥에서는 ${TIER.ko[g.t]} ${C[g.c].ko}까지 · 한 발 ${shot}${s ? ' × 여덟 알' : ''}`, th: `ในนรกใช้${C[g.c].th}ได้ถึงขั้น${TIER.th[g.t]} · นัดละ ${shot}${s ? ' × 8 เม็ด' : ''}`, en: `In hell: up to ${TIER.en[g.t]} ${C[g.c].en} · ${shot} a shot${s ? ' × 8 pellets' : ''}` } as Record<Lang, string>)[l]);
    }
    if (it.gun?.f === 'fire') parts.push(({ ko: '맞은 악마가 3초 동안 탄다', th: 'ปีศาจที่โดนไหม้ 3 วินาที', en: 'Sets the demon alight for 3s' } as Record<Lang, string>)[l]);
    if (it.rnd) parts.push(({ ko: `지옥의 총에 저절로 들어간다 · 한 발 피해 ${ROUND_DMG[it.rnd.t].toLocaleString()} (악마의 방어 · 회피를 무시)`, th: `ใส่ปืนในนรกเอง · ความเสียหายนัดละ ${ROUND_DMG[it.rnd.t].toLocaleString()} (ไม่สนเกราะ · การหลบของปีศาจ)`, en: `Loads itself into hell's guns · ${ROUND_DMG[it.rnd.t].toLocaleString()} per round (ignores demon armor and evasion)` } as Record<Lang, string>)[l]);
    if (it.rnd?.holy) parts.push(({ ko: '흐릿한 악마(망령 · 가면 · 형체 없는 것)에게 1.5배', th: 'แรงขึ้น 1.5 เท่ากับปีศาจเลือนราง (วิญญาณ หน้ากาก และพวกไร้รูปร่าง)', en: '×1.5 against wispy demons (wraiths, masks, the shapeless)' } as Record<Lang, string>)[l]);
    if (it.pack) parts.push(({ ko: '가방에 넣으면 {n}발로 풀린다', th: 'ใส่กระเป๋าแล้วแตกเป็น {n} นัด', en: 'Breaks into {n} rounds in your bag' } as Record<Lang, string>)[l].replace('{n}', String(it.pack.n)));
    if (it.thr) parts.push(it.thr === 'flash'
      ? ({ ko: `지옥에서 던진다 · 반경 ${THROW_RAD.flash}칸 악마의 눈을 4초 멀게 한다`, th: `ขว้างในนรก · ปีศาจในรัศมี ${THROW_RAD.flash} ช่องตาบอด 4 วินาที`, en: `Thrown in hell · blinds demons within ${THROW_RAD.flash} tiles for 4s` } as Record<Lang, string>)[l]
      : ({ ko: `지옥에서 던진다 · 반경 ${THROW_RAD[it.thr]}칸 모두에게 ${THROW_DMG[it.thr].toLocaleString()}${it.thr === 'fire' ? ' · 불이 붙는다' : ''}`, th: `ขว้างในนรก · ทุกตัวในรัศมี ${THROW_RAD[it.thr]} ช่องโดน ${THROW_DMG[it.thr].toLocaleString()}${it.thr === 'fire' ? ' · ติดไฟ' : ''}`, en: `Thrown in hell · ${THROW_DMG[it.thr].toLocaleString()} to everything within ${THROW_RAD[it.thr]} tiles${it.thr === 'fire' ? ' · sets them alight' : ''}` } as Record<Lang, string>)[l]);
    if ((it.gun || it.rnd || it.thr) && !lawfulGun(it)) parts.push(({ ko: '지옥 상인은 산 값의 15%만 쳐준다', th: 'พ่อค้านรกรับซื้อแค่ 15% ของราคาซื้อ', en: 'Hell merchants pay only 15% of the price' } as Record<Lang, string>)[l]);
  }
  if (it.arrowFx) parts.push(({ pierce: { ko: '꿰뚫기: 층주 · 기사 악마 · 경비병에게 1.3배', th: 'ทะลวง: แรงขึ้น 1.3 เท่ากับเจ้าชั้น อัศวินปีศาจ และยาม', en: 'Pierce: ×1.3 vs floor lords, demon knights, guards' },
    fire: { ko: '불붙이기: 3초 동안 타오른다', th: 'ติดไฟ: ไหม้ 3 วินาที', en: 'Ignite: burns for 3s' },
    slow: { ko: '붙잡기: 2.5초 동안 느려진다', th: 'ตรึง: ช้าลง 2.5 วินาที', en: 'Bind: slows for 2.5s' },
    zap: { ko: '감전: 맞힌 몸에서 3칸 안의 싸우던 적 하나에게 전기가 튄다 (준 피해의 20%) · 전기에 약한 몸에서는 둘에게 · 전기 약점에 통한다 · 층주에게는 튀지 않는다', th: 'ช็อต: ไฟฟ้ากระโดดจากตัวที่โดนไปหาศัตรูที่กำลังสู้อยู่ในระยะ 3 ช่อง 1 ตัว (20% ของความเสียหายที่ทำได้) · ถ้าตัวที่โดนแพ้ไฟฟ้า กระโดด 2 ตัว · ได้ผลกับตัวที่แพ้ไฟฟ้า · ไม่กระโดดไปหาเจ้าชั้น', en: 'Shock: arcs from the one you hit to 1 enemy already fighting within 3 tiles (20% of the damage dealt) · to 2 if the one hit is weak to electricity · counts against that weakness · never arcs to a floor lord' },
    drain: { ko: '거머리: 준 피해의 2할을 되찾는다', th: 'ปลิง: ดูดคืน 20% ของความเสียหาย', en: 'Leech: regain 20% of damage dealt' } } as Record<string, Record<Lang, string>>)[it.arrowFx][l]); // 44차
  if (it.steal) parts.push(E.steal.replace('{n}', String(Math.round(it.steal * 100))));
  if (it.quest) return Q308T[l].note[it.key] ?? ''; // 308차 할 일의 물건: 한마디만
  if (it.keep) parts.push(({ ko: '버릴 수 없다 · 상점에서 사지 않는다 · 거래할 수 있다', th: 'ทิ้งไม่ได้ · ร้านไม่รับซื้อ · แลกเปลี่ยนได้', en: 'Can’t be discarded · No shop will buy it · Tradeable' } as Record<Lang, string>)[l]); // 107차
  if (it.cross) parts.push(E.cross);
  if (it.smug) parts.push(({ ko: '밀수품 · 현실과 지옥 어디서든 쓴다 · 세계를 건너도 남는다 · 천국에선 못 쓴다', th: 'ของเถื่อน · ใช้ได้ทั้งโลกจริงและนรก · ข้ามโลกก็ยังติดตัว · ใช้บนสวรรค์ไม่ได้', en: 'Contraband · usable in both the real world and Hell · stays with you across worlds · useless in Heaven' } as Record<Lang, string>)[l]);
  // 99차: 등 칸의 숨은 효과(회복 · 걸음 · 불길 · 눈치)는 적지 않는다 — 살펴보기 힌트(itemhints.ts)로만
  if (it.femOnly) parts.push(({ ko: '여성만 입을 수 있다 · 입고 있으면 장비 활용에서 춤을 춘다', th: 'ผู้หญิงเท่านั้นที่ใส่ได้ · ใส่แล้วเต้นได้จากเมนูใช้อุปกรณ์', en: 'Women only · while worn, dance from Gear actions' } as Record<Lang, string>)[l]); // 214차
  if (it.clothes?.legs) parts.push(({ ko: '한 벌 · 다리는 비치는 검은 스타킹 (하의를 입으면 가려진다)', th: 'ชุดเดียว · ขาเป็นถุงน่องดำแบบซีทรู (ใส่กางเกงแล้วจะถูกบัง)', en: 'One piece · sheer black stockings (hidden under bottoms)' } as Record<Lang, string>)[l]);
  else if (it.costume) parts.push(({ ko: '한 벌 · 입으면 차림이 바뀌고, 벗으면 평상복', th: 'ชุดเดียวทั้งตัว · ใส่แล้วเปลี่ยนทั้งชุด ถอดแล้วเป็นชุดลำลอง', en: 'One piece · wear it to change your whole outfit; take it off for casual clothes' } as Record<Lang, string>)[l]);
  else if (it.clothes) parts.push(({ ko: it.clothes.part === 'top' ? '입으면 윗옷이 바뀐다' : '입으면 바지가 바뀐다', th: it.clothes.part === 'top' ? 'ใส่แล้วเปลี่ยนเสื้อ' : 'ใส่แล้วเปลี่ยนกางเกง', en: it.clothes.part === 'top' ? 'Changes your top when worn' : 'Changes your trousers when worn' } as Record<Lang, string>)[l]);
  if (it.carry) parts.push(({ ko: '가지고 있으면 무게 한도 +{n}kg', th: 'มีติดตัวแล้วรับน้ำหนักได้ +{n}kg', en: 'Carry limit +{n}kg while you have it' } as Record<Lang, string>)[l].replace('{n}', String(it.carry))); // 54차 · 279차: '가방은 가장 큰 하나만'은 줄마다 쓰지 않고 가방 가게 아래 · 무게 줄에 한 번
  if (it.slow) parts.push(({ ko: '걸음이 {n}% 느려진다', th: 'เดินช้าลง {n}%', en: 'Walk {n}% slower' } as Record<Lang, string>)[l].replace('{n}', String(Math.round(it.slow * 100))));
  // 216차 생존 능력 · 치료
  { const pc = (v: number) => String(Math.round(v * 100));
    { const rl = resLine(resOf(it), l); if (rl) parts.push(rl); } // 330차 저항
    if (it.thirstSlow) parts.push(({ ko: '15층 갈증 금이 {n}% 더디게 번진다', th: 'รอยแตกกระหายน้ำชั้น 15 ลามช้าลง {n}%', en: 'Floor 15 thirst cracks spread {n}% slower' } as Record<Lang, string>)[l].replace('{n}', pc(it.thirstSlow)));
    if (it.key === 'saltplum') parts.push(({ ko: '먹으면 10분 동안 15층 갈증 금이 40% 더디게 번진다', th: 'กินแล้วรอยแตกกระหายน้ำชั้น 15 ลามช้าลง 40% นาน 10 นาที', en: 'Floor 15 thirst cracks spread 40% slower for 10 min after eating' } as Record<Lang, string>)[l]); // 334차
    if (it.key === 'peeplens') parts.push(({ ko: '가방에 있으면 16층 빈집의 문을 열기 전에 안을 들여다본다', th: 'มีในกระเป๋าแล้วส่องดูข้างในบ้านร้างชั้น 16 ก่อนเปิดประตูได้', en: 'While in your bag, look inside floor 16’s empty houses before opening the door' } as Record<Lang, string>)[l]);
    if (it.runEff) parts.push(({ ko: '달릴 때 체력 소모 −{n}%', th: 'วิ่งแล้วเสียพลังน้อยลง −{n}%', en: 'Running drains {n}% less HP' } as Record<Lang, string>)[l].replace('{n}', pc(it.runEff)));
    if (it.injHeal) parts.push(({ ko: '부상 −{n}%', th: 'บาดเจ็บ −{n}%', en: 'Injury −{n}%' } as Record<Lang, string>)[l].replace('{n}', pc(it.injHeal)));
    if (it.cure === 'ill') parts.push(({ ko: '열병을 낫게 한다', th: 'รักษาไข้', en: 'Cures fever' } as Record<Lang, string>)[l]);
    if (it.cure === 'poison') parts.push(({ ko: '중독을 푼다', th: 'ถอนพิษ', en: 'Cures poison' } as Record<Lang, string>)[l]);
    if (it.foul) parts.push(({ ko: '갈증은 풀리지만 1분 동안 중독된다', th: 'ดับกระหายได้ แต่ติดพิษ 1 นาที', en: 'Quenches thirst, but poisons you for 1 min' } as Record<Lang, string>)[l]); }
  if (it.fist) { const M = X297[l]; parts.push(M.fist.replace('{n}', String(it.fist)) + ` (${GLOVE_TX[l].fist})` + (it.fistCrit ? M.crit.replace('{n}', String(it.fistCrit)) : ''), it.sprite === 'mongkol' ? M.setOne : M.setTwo); if (it.sprite === 'mongkol') parts.push(M.waiTip.replace('{n}', String(WAI_ATK))); } // 297차 무에타이 장비
  if (it.haste) parts.push(({ ko: '공격속도 +{n}%', th: 'ความเร็วโจมตี +{n}%', en: 'Attack speed +{n}%' } as Record<Lang, string>)[l].replace('{n}', String(Math.round(it.haste * 100)))); // 79차
  if (it.enhW) parts.push((it.enh ? ({ ko: '쓰고 있으면 가방 무게 −{n}', th: 'สวมอยู่แล้วกระเป๋าเบาลง −{n}', en: 'While worn, bag weight −{n}' } as Record<Lang, string>)[l].replace('{n}', String(-it.enhW * it.enh)) : ({ ko: '무게 0 · 강화할 때마다 쓰고 있으면 가방 무게 −{n}', th: 'น้ำหนัก 0 · ตีบวกแต่ละขั้น สวมแล้วกระเป๋าเบาลง −{n}', en: 'Weightless · each upgrade lightens your bag by {n} while worn' } as Record<Lang, string>)[l].replace('{n}', String(-it.enhW))));
  if (it.sprite === 'skirt') parts.push(({ ko: '입으면 치마가 보인다 (긴 겉옷을 걸치면 가려진다)', th: 'ใส่แล้วเห็นกระโปรง (เสื้อคลุมยาวจะบังไว้)', en: 'Shows as a skirt (hidden under long coats)' } as Record<Lang, string>)[l]);
  if (it.one) parts.push(({ ko: '하나만 지닐 수 있다', th: 'พกได้เพียงชิ้นเดียว', en: 'You can carry only one' } as Record<Lang, string>)[l]);
  if (it.shopOnly && it.sale?.[0] === 15) parts.push(({ ko: '지옥 15층을 떠도는 황혼에게서만', th: 'ซื้อได้เฉพาะจากฮวังฮนที่ร่อนเร่ในนรกชั้น 15', en: 'Only from Hwanghon, who wanders Hell F15' } as Record<Lang, string>)[l]);
  else if (it.shopOnly && it.sale?.length === 1) parts.push(({ ko: '지옥 {n}층 유황새에서만', th: 'ขายเฉพาะนกกำมะถันชั้น {n}', en: 'Only at the Hell F{n} Sulphur Bird' } as Record<Lang, string>)[l].replace('{n}', String(it.sale[0])));
  if (it.floor) parts.push(({ ko: '지옥 {n}층 고유', th: 'เฉพาะนรกชั้น {n}', en: 'Hell F{n} only' } as Record<Lang, string>)[l].replace('{n}', String(it.floor)));
  return parts.join(' · ');
}

/** 24차: 서울에서는 원화로 보인다 (속은 바트 그대로, ฿1 ≈ ₩40)
 *  43차: 천국 돈은 쓰는 사람의 언어를 따른다 — 한국어 ₩ · 태국어 ฿ · 영어 $ (฿35 ≈ $1) */
export type Currency = 'baht' | 'won' | 'usd' | 'hkd' | 'eur' | 'aed';
let CUR: Currency = 'baht';
export function setCurrency(c: Currency) { CUR = c; }
export function setWon(on: boolean) { CUR = on ? 'won' : 'baht'; }
export const WON_RATE = 40;
/** 32차: 지금 보이는 돈의 단위 (입력칸도 그 단위) */
export function wonRate() { return CUR === 'won' ? WON_RATE : CUR === 'usd' ? USD_RATE : CUR === 'hkd' ? HKD_RATE : CUR === 'eur' ? EUR_RATE : CUR === 'aed' ? AED_RATE : 1; }
/** 230차 디르함: AED 100 넘으면 정수 · 그 밑은 필스까지 (딱 떨어지면 소수 없이 — AED 12 · AED 12.50) */
const aed = (n: number) => { const d = n * AED_RATE; if (d >= 100) return `AED ${Math.round(d).toLocaleString('en-US')}`; const c = Math.round(d * 100) / 100; return `AED ${Math.abs(c - Math.round(c)) < 0.005 ? String(Math.round(c)) : c.toFixed(2)}`; };
const hkd = (n: number) => { const d = n * HKD_RATE; return d >= 100 ? `HK$${Math.round(d).toLocaleString('en-US')}` : `HK$${Math.round(d * 10) / 10}`; };
/** 164차 유로: €100 넘으면 정수 · 그 밑은 센트까지 (€3.50) */
const eur = (n: number) => { const d = n * EUR_RATE; return d >= 100 ? `€${Math.round(d).toLocaleString('en-US')}` : `€${(Math.round(d * 100) / 100).toFixed(2)}`; };
function fmtCur(n: number): string {
  if (CUR === 'won') return `₩${Math.round(n * WON_RATE).toLocaleString('en-US')}`;
  if (CUR === 'usd') { const d = n * USD_RATE; return d >= 100 ? `$${Math.round(d).toLocaleString('en-US')}` : `$${d.toFixed(2)}`; }
  if (CUR === 'hkd') return hkd(n);
  if (CUR === 'eur') return eur(n);
  if (CUR === 'aed') return aed(n);
  return `฿${Math.round(n).toLocaleString('en-US')}`;
}
/** 32차: 서울(과 43차 천국)에서는 글 속의 바트 금액(฿1,234)을 보이는 단위로 (알림 · 대화 · 은행 · 메뉴 글이 모두 이것을 거친다) */
export function wonify(text: string): string {
  if (CUR === 'baht' || !text.includes('฿')) return text;
  return text.replace(/฿([\d,]+(?:\.\d+)?)/g, (_, num: string) => fmtCur(parseFloat(num.replace(/,/g, ''))));
}
/** 33차: 지역을 정해 이승 돈을 적는다 (지옥·천국에서도 서울 사람이면 ₩) */
/** 113차: 도시로 적는다 (true · 'seoul' = 원 · 'hk' = 홍콩 달러 · 그 밖은 바트) */
export function cashText(n: number, city: boolean | string | undefined): string {
  if (city === true || city === 'seoul') return `₩${Math.round(n * WON_RATE).toLocaleString('en-US')}`;
  if (city === 'hk') return hkd(n);
  if (city === 'paris') return eur(n);
  if (city === 'nyc' || city === 'baba') { const d = n * USD_RATE; return d >= 100 ? `$${Math.round(d).toLocaleString('en-US')}` : `$${d.toFixed(2)}`; } // 187차
  if (city === 'dubai') return aed(n); // 230차
  return `฿${Math.round(n).toLocaleString('en-US')}`;
}
export function moneyText(n: number): string { return fmtCur(n); }
export function priceText(n: number, hell = false): string {
  return hell ? t().obolFmt.replace('{n}', n.toLocaleString('en-US')) : moneyText(n);
}

/** 물건 아이콘 — 지옥 물건은 현실 그림을 빌려 그을리고 붉게 물들인다 */
/** 30차: 물건 찾기 — 강화한 장비('hsword+4')는 바탕 물건에서 이름·공격력·방어력만 바꿔 만든다 */
const derived = new Map<string, ItemDef>();
const WRECK_NAME: Record<Lang, string> = { ko: '박살난 {item}', th: '{item} (แตกหัก)', en: 'Shattered {item}' };
/** 45차: 천국에서 산 물건('hv:키') — 생김새·힘은 그대로, 천국의 것이 된다 */
const HV_NAME: Record<Lang, string> = { ko: '천국의 {item}', th: '{item} จากสวรรค์', en: 'Heavenly {item}' };
/** 100차 밀수품 이름 */
const SMUG_NAME: Record<Lang, string> = { ko: '밀수품 {item}', th: '{item} (ของเถื่อน)', en: 'Smuggled {item}' };
/** 방어구 그림 → 끼는 칸 (105차: main에서 옮겨 와 관리자 드랍 표의 유형 묶음에도 쓴다) */
export const ARMOR_SLOT: Record<string, 'head' | 'body' | 'hands' | 'legs' | 'shins' | 'feet' | 'offhand'> = { helmet: 'head', mask: 'head', greathelm: 'head', hornhelm: 'head', skullhelm: 'head', maskhelm: 'head', // 44차 투구 넷
  mongkol: 'head', // 297차 무에타이 장비 (쁘라찌앗은 322차 손목 칸)
  crown: 'head', feathercap: 'head', skirt: 'legs', // 79차 유황새 층 특별 물건
  jacket: 'body', vest: 'body', trench: 'body', firesuit: 'body', combatcoat: 'body', hauberk: 'body', platecoat: 'body', gloves: 'hands', workpants: 'legs', shinguard: 'shins', boots: 'feet', shield: 'offhand' };
/**
 * 105차 관리자 드랍 표의 유형 묶음 — 소모품 · 반지 · 귀걸이 · 목걸이 · 무기(한손검 → … → 총) · 화살·탄약 · 방어구(머리 → 발 · 방패 · 등) · 옷 · 쓰는 물건 · 재료·잡화
 * [순서, 이름] — 같은 묶음 안에서는 값이 싼 것부터
 */
const WEAPON_GROUP: Record<string, [number, string]> = {
  sword: [10, '한손검'], arming: [10, '한손검'], saber: [10, '한손검'], rapier: [10, '한손검'], cleaver: [10, '한손검'],
  dagger: [11, '단검'], knife: [11, '단검'],
  hammer: [12, '한손 둔기 · 갈고리'], bat: [12, '한손 둔기 · 갈고리'], femur: [12, '한손 둔기 · 갈고리'], pickaxe: [12, '한손 둔기 · 갈고리'], hook: [12, '한손 둔기 · 갈고리'],
  greatsword: [13, '양손검'],
  maul: [14, '양손 둔기 · 도끼'], sledge: [14, '양손 둔기 · 도끼'], fireaxe: [14, '양손 둔기 · 도끼'], boltcutter: [14, '양손 둔기 · 도끼'],
  boxmitt: [12.5, '권갑 · 글러브'], ropewrap: [12.5, '권갑 · 글러브'], // 346차
  spear: [15, '창'], whip: [16, '채찍'], chainwhip: [16, '채찍'], bow: [17, '활'],
};
const ARMOR_GROUP: Record<string, [number, string]> = { head: [30, '투구 · 머리'], body: [31, '갑옷'], hands: [32, '장갑 · 손'], legs: [33, '다리'], shins: [34, '정강이'], feet: [35, '신발'], offhand: [36, '방패'] };
export function itemGroup(it: ItemDef): [number, string] {
  if (it.note === 'arrows' || it.note === 'ammo' || it.note === 'rifleammo' || it.key === 'gkshells') return [20, '화살 · 탄약'];
  if (it.use && it.use !== 'ethyla' && it.use !== 'birdfeed' && it.use !== 'dimsum') return [50, '쓰는 물건'];
  if (it.heal) return [0, '소모품'];
  if (it.wear === 'ring') return [1, '반지'];
  if (it.wear === 'ear') return [2, '귀걸이'];
  if (it.wear === 'neck') return [3, '목걸이'];
  if (it.wear === 'wrist') return [4, '손목'];
  if (it.wear === 'back') return [37, '등 · 망토'];
  if (it.clothes) return [40, '옷'];
  if (it.cat === 'weapon') return WEAPON_GROUP[it.sprite ?? it.key] ?? (it.ranged ? [18, '총 · 화염방사기'] : [19, '다른 무기']);
  if (it.cat === 'armor') return ARMOR_GROUP[ARMOR_SLOT[it.sprite ?? it.key] ?? ''] ?? [38, '다른 방어구'];
  return [60, '재료 · 잡화'];
}
/** 105차: 유형 묶음 → 값 싼 것 → 이름 */
export function byItemGroup(a: ItemDef, b: ItemDef) { const [ga] = itemGroup(a), [gb] = itemGroup(b); return ga - gb || a.price - b.price || a.name.ko.localeCompare(b.name.ko, 'ko'); }
export function itemByKey(k: string): ItemDef {
  const hit = ITEMS.find((x) => x.key === k);
  if (hit) return hit;
  // 35차: 박살난 무기('wreck:katana') — 바탕 무기의 그림을 금 가게 그리고, 값은 바탕의 15% (되팔면 6%)
  if (k.startsWith('wreck:')) {
    const got = derived.get(k);
    if (got) return got;
    const b = itemByKey(k.slice(6));
    if (!b) return undefined as unknown as ItemDef;
    const nm = (l: Lang) => WRECK_NAME[l].replace('{item}', b.name[l]);
    const d: ItemDef = { key: k, cat: 'goods', price: Math.max(1, Math.round(b.price * 0.15)), hell: b.hell, store: b.store === 'talus' ? 'talus' : undefined, icon: b.icon ?? b.sprite ?? b.base ?? b.key, wreck: true, name: { ko: nm('ko'), th: nm('th'), en: nm('en') } };
    derived.set(k, d);
    return d;
  }
  // 100차 밀수품('sm:키'): 파를로(지옥 1층) · 도시의 간판 없는 사무실이 밀수 포장한 물건 — 생김새 · 힘은 그대로, 현실과 지옥 어디서든 쓰고 판다.
  //   세계를 건너도 몸에 남는다(봉인 · 새 생에도). 천국에서는 절대 쓰지 못하고 ₩1에 팔린다. 되팔 값은 main smugSell
  if (k.startsWith('sm:')) {
    const got = derived.get(k);
    if (got) return got;
    const b = itemByKey(k.slice(3));
    if (!b || b.smug) return undefined as unknown as ItemDef;
    const nm = (l: Lang) => SMUG_NAME[l].replace('{item}', b.name[l]);
    const d: ItemDef = { ...b, key: k, base: b.base ?? b.key, smug: b.hell ? 'hell' : 'real', store: undefined, icon: b.icon ?? b.sprite ?? b.base ?? b.key, sprite: b.sprite ?? b.base ?? b.key, name: { ko: nm('ko'), th: nm('th'), en: nm('en') } };
    derived.set(k, d);
    return d;
  }
  if (k.startsWith('hv:')) {
    const got = derived.get(k);
    if (got) return got;
    const b = itemByKey(k.slice(3));
    if (!b) return undefined as unknown as ItemDef;
    const nm = (l: Lang) => HV_NAME[l].replace('{item}', b.name[l]);
    const d: ItemDef = { ...b, key: k, heaven: true, hell: false, store: undefined, icon: b.icon ?? b.sprite ?? b.key, sprite: b.sprite ?? b.key, name: { ko: nm('ko'), th: nm('th'), en: nm('en') } };
    derived.set(k, d);
    return d;
  }
  const m = /^(.+)\+(\d+)$/.exec(k);
  if (!m) return undefined as unknown as ItemDef;
  const got = derived.get(k);
  if (got) return got;
  const b = ITEMS.find((x) => x.key === m[1]);
  if (!b) return undefined as unknown as ItemDef;
  const n = +m[2];
  const nm = (l: Lang) => `+${n} ${b.name[l]}`;
  const d: ItemDef = { ...b, key: k, base: b.key, enh: n, icon: b.icon ?? b.key, sprite: b.sprite ?? b.key, atk: b.cat === 'weapon' ? (b.atk ?? 0) + n : b.atk, def: isAcc(b) ? undefined : b.cat === 'armor' && !b.enhW ? enhDef(b.def ?? 0, n) : b.def, /* 322차: 방어구 한 단계 = 1이나 바탕의 8% */ name: { ko: nm('ko'), th: nm('th'), en: nm('en') } };
  derived.set(k, d);
  return d;
}
// ───────────────────────── 88차: 같은 바탕 그림을 쓰는 물건 구별 ─────────────────────────
// 같은 틀(조끼 · 바지 · 빵 · 물병 · 단검 …)을 쓰는 물건마다 재질 색(밝기는 그대로 두고 빛깔만 바꾼다)과 작은 표식 하나를 더한다.
// rc: 바꿀 빛깔 · s: 세기(0~1) · hue: 이 빛깔 범위의 화소만 바꾼다 [가운데 각도, 폭] · mark: 표식 · mc: 표식 색
type Mark = 'studs' | 'speckle' | 'drip' | 'crack' | 'seal' | 'gem' | 'star' | 'frost' | 'tuft' | 'stitch' | 'band' | 'chip' | 'glow' | 'steam';
interface Variant { rc?: string; s?: number; hue?: [number, number]; mark?: Mark; mc?: string }
const VARIANT: Record<string, Variant> = {
  // 현실 장비 — 급이 오를수록 다른 재질
  goldbat: { rc: '#d9a836', s: 0.9, mark: 'star', mc: '#fff2b0' },
  gladius: { rc: '#c8a068', s: 0.5, mark: 'gem', mc: '#c83a2a' },
  nihonto: { rc: '#b89a70', s: 0.55, mark: 'speckle', mc: '#5a4a30' },
  meisterblade: { rc: '#a8c4e8', s: 0.35, mark: 'glow', mc: '#9ad0ff' },
  zweihander: { rc: '#c8ccd6', s: 0.45, mark: 'gem', mc: '#2a6ac8' },
  tachelmet: { rc: '#5a6a44', s: 0.85, mark: 'band', mc: '#26281e' },
  ballhelmet: { rc: '#34383e', s: 0.9, mark: 'studs', mc: '#c8ccd2' },
  riotshield: { rc: '#a8c8e0', s: 0.75, mark: 'band', mc: '#eef4fa' },
  vest3a: { rc: '#26365a', s: 0.85, mark: 'stitch', mc: '#8aa4c8' },
  vest4: { rc: '#4a5a36', s: 0.85, mark: 'band', mc: '#d4ccbc' },
  kevlar: { rc: '#7a6a48', s: 0.85, mark: 'speckle', mc: '#3a3022' },
  tacgloves: { rc: '#363a36', s: 0.85, mark: 'studs', mc: '#9a9e9a' },
  tacpants: { rc: '#4a5a36', s: 0.85, mark: 'stitch', mc: '#262c1e' },
  tacboots: { rc: '#7a6444', s: 0.8, mark: 'band', mc: '#2a241a' },
  // 지옥 장비
  molarmace: { rc: '#e4dcc4', s: 0.7, mark: 'studs', mc: '#fbf6ea' },
  crownlessshield: { rc: '#3a3a46', s: 0.95, mark: 'crack', mc: '#c8c0b0' },
  ashshell: { rc: '#b0aca4', s: 0.95, mark: 'speckle', mc: '#24201c' },
  sealvest: { rc: '#6a4a2a', s: 0.6, mark: 'seal', mc: '#a8201a' },
  bloodvest: { rc: '#7a1a1a', s: 0.85, mark: 'drip', mc: '#d02a2c' },
  gulongloves: { rc: '#8aa84a', s: 0.9, mark: 'speckle', mc: '#e4f4aa' },
  forgegloves: { rc: '#46464c', s: 0.75, mark: 'crack', mc: '#ff8a2a' },
  ashpants: { rc: '#b0aca4', s: 0.95, mark: 'speckle', mc: '#24201c' },
  bogpants: { rc: '#4e6a2a', s: 0.95, mark: 'drip', mc: '#1e2a10' },
  waxpants: { rc: '#7a2a22', s: 0.65, mark: 'seal', mc: '#d0342c' },
  slagpants: { rc: '#3a3634', s: 0.85, mark: 'crack', mc: '#ff7a1a' },
  sunkgreaves: { rc: '#2e5a62', s: 0.95, mark: 'drip', mc: '#9ad0d0' },
  mirrorgreaves: { rc: '#b8c8e0', s: 0.95, mark: 'chip', mc: '#f4f8ff' }, // 124차
  banquetboots: { rc: '#4a3a2e', s: 0.9, mark: 'tuft', mc: '#8a9a3a' },
  gildedboots: { rc: '#b8902e', s: 0.9, mark: 'gem', mc: '#f0d878' },
  bogboots: { rc: '#4e6a2a', s: 0.95, mark: 'drip', mc: '#1e2a10' },
  mossboots: { rc: '#5a7a3a', s: 0.65, mark: 'tuft', mc: '#8ac04a' },
  porcelainmask: { rc: '#efe8dc', s: 0.9, mark: 'crack', mc: '#7a7064' },
  sealmask: { rc: '#8a1a14', s: 0.85, mark: 'seal', mc: '#d8b040' },
  ashhidecoat: { rc: '#7a746c', s: 0.85, mark: 'speckle', mc: '#36322e' },
  threadmail: { rc: '#e8e0d2', s: 0.8, mark: 'stitch', mc: '#5a5048' },
  heartblade: { rc: '#6a2a1a', s: 0.5, mark: 'glow', mc: '#ff7a2a' },
  abyssblade: { rc: '#2a1a3e', s: 0.7, mark: 'glow', mc: '#8a5aff' },
  usurperblade: { rc: '#c8a040', s: 0.6, mark: 'gem', mc: '#c8202a' },
  ironblade: { rc: '#5a5e66', s: 0.7, mark: 'studs', mc: '#a8aeb6' },
  mirrorrapier: { rc: '#e8eef8', s: 0.6, mark: 'star', mc: '#ffffff' },
  hunterspear: { rc: '#6a5436', s: 0.5, mark: 'band', mc: '#d8ccb0' },
  quillspear: { rc: '#22222e', s: 0.6, mark: 'star', mc: '#f4ecd8' },
  mitepincer: { rc: '#8a7a6a', s: 0.6, mark: 'chip' },
  wormfang: { rc: '#dcd4b4', s: 0.6, mark: 'drip', mc: '#6a7a3a' },
  imphorn: { rc: '#6a2a1a', s: 0.7, mark: 'glow', mc: '#ff6a2a' },
  wraithclaw: { rc: '#c8d0e4', s: 0.55, mark: 'glow', mc: '#a8c8ff' },
  pactsting: { rc: '#4a2a4a', s: 0.65, mark: 'drip', mc: '#a83aa8' },
  chainhook: { rc: '#d8d0bc', s: 0.75, mark: 'glow', mc: '#c8d8ff' },
  scalecleaver: { rc: '#a89060', s: 0.55, mark: 'band', mc: '#ecdca4' },
  // 지옥의 물 — 병은 두고 물빛만
  lethe: { rc: '#eef2f6', s: 1, hue: [205, 40], mark: 'star', mc: '#ffffff' },
  bogroot: { rc: '#5a6a2a', s: 1, hue: [205, 40], mark: 'speckle', mc: '#2a3a12' },
  hmurky: { rc: '#7a6a4a', s: 1, hue: [205, 40], mark: 'speckle', mc: '#4a3a22' },
  hboiled: { rc: '#c8704a', s: 0.9, hue: [205, 40], mark: 'steam', mc: '#f4f0e8' },
  // 지옥의 빵 열 가지
  ashcake: { rc: '#9a9690', s: 0.95, mark: 'speckle', mc: '#1c1a18' },
  tearloaf: { rc: '#8aa0c8', s: 0.95, mark: 'drip', mc: '#dfe8ff' },
  tearbread: { rc: '#a8c8f0', s: 0.95, mark: 'drip', mc: '#2a6ad0' },
  rootstew: { rc: '#6a3a1a', s: 0.95, mark: 'tuft', mc: '#c8a060' },
  frozenbread: { rc: '#c8e8ff', s: 1, mark: 'frost', mc: '#ffffff' },
  stalecake: { rc: '#f0b8c8', s: 0.85, mark: 'speckle', mc: '#5aa03a' },
  inkbread: { rc: '#1a1a2a', s: 0.95, mark: 'drip', mc: '#4a4ad0' },
  royalcrumb: { rc: '#f0c040', s: 0.95, mark: 'gem', mc: '#d0203a' },
  starcrust: { rc: '#1e2a6a', s: 0.95, mark: 'star', mc: '#fff0a0' },
  cinderbread: { rc: '#3a3430', s: 0.95, mark: 'crack', mc: '#ff7a2a' },
  slagbread: { rc: '#7a7a86', s: 0.95, mark: 'studs', mc: '#ffa050' },
  // 지옥 약 · 단것
  hsalve: { rc: '#e8c838', s: 0.95, mark: 'band', mc: '#7a5a10' },
  hstitch: { rc: '#d8ccc4', s: 0.8, mark: 'stitch', mc: '#2a1414' },
  maskcandy: { rc: '#e8c8d8', s: 0.75, mark: 'star', mc: '#ffffff' },
  bloodfruit: { rc: '#8a1a2a', s: 0.9, mark: 'drip', mc: '#d0283a' },
  lanternwine: { rc: '#c84a2a', s: 0.8, mark: 'glow', mc: '#ffb060' },
};
/** 표식이 늘 같은 자리에 같은 모양으로 (물건 열쇠로 정해지는 난수) */
function seeded(key: string) { let h = 2166136261; for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; }
function hexRgb(h: string): [number, number, number] { const n = parseInt(h.slice(1, 7), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function rgbHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}
function hslRgb(h: number, s: number, l: number): [number, number, number] {
  const f = (n: number) => { const k = (n + h / 30) % 12, a = s * Math.min(l, 1 - l); return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); };
  return [f(0), f(8), f(4)];
}
function applyVariant(c: HTMLCanvasElement, v: Variant, key: string, hd: boolean, phase: 'color' | 'mark') {
  const g = c.getContext('2d')!;
  const W = c.width, K = W / 32;
  if (phase === 'color' && v.rc) {
    const im = g.getImageData(0, 0, W, W), d = im.data;
    const [th, ts, tl] = rgbHsl(...hexRgb(v.rc));
    const st = v.s ?? 0.8;
    for (let p = 0; p < d.length; p += 4) {
      if (d[p + 3] < 8) continue;
      const r = d[p], gg = d[p + 1], b = d[p + 2];
      if (r + gg + b < 60 && r === gg && gg === b) continue; // 외곽선(거의 검정)은 그대로
      const [h, sat, l] = rgbHsl(r, gg, b);
      if (v.hue) { const dh = Math.abs(((h - v.hue[0] + 540) % 360) - 180); if (sat < 0.15 || dh > v.hue[1]) continue; }
      // 밝기는 원래 그림을 따르되 바꿀 빛깔의 밝기 쪽으로 조금 당긴다 (그늘 · 빛이 살아 있게)
      const nl = Math.max(0, Math.min(1, l * 0.7 + tl * 0.3 + (l - 0.5) * 0.25));
      const [nr, ng, nb] = hslRgb(th, ts, nl);
      d[p] = Math.round(r + (nr - r) * st); d[p + 1] = Math.round(gg + (ng - gg) * st); d[p + 2] = Math.round(b + (nb - b) * st);
    }
    g.putImageData(im, 0, 0);
  }
  if (phase === 'color' || !v.mark) return;
  const rnd = seeded(key);
  const mc = v.mc ?? '#ffffff';
  g.save();
  g.scale(K, K);
  const atop = () => { g.globalCompositeOperation = 'source-atop'; };
  const over = () => { g.globalCompositeOperation = 'source-over'; };
  g.fillStyle = mc; g.strokeStyle = mc;
  switch (v.mark) {
    case 'studs': atop(); for (let k = 0; k < 5; k++) { const x = 9 + k * 3.6, y = 23 - k * 3.6; g.fillRect(x, y, 1.6, 1.6); } break;
    case 'speckle': atop(); for (let k = 0; k < 16; k++) g.fillRect(Math.floor(4 + rnd() * 24), Math.floor(5 + rnd() * 23), 1, 1); break;
    case 'drip': atop(); for (let k = 0; k < 3; k++) { const x = 9 + k * 6 + Math.floor(rnd() * 3), h = 6 + Math.floor(rnd() * 9); g.fillRect(x, 4, 1.4, h); g.fillRect(x - 0.3, 4 + h, 2, 1.6); } break;
    case 'crack': {
      atop(); g.lineWidth = 1.1; g.shadowColor = mc; g.shadowBlur = 2 * K;
      g.beginPath(); g.moveTo(8, 9); g.lineTo(13, 14); g.lineTo(11, 18); g.lineTo(17, 22); g.lineTo(15, 27); g.moveTo(20, 8); g.lineTo(22, 13); g.lineTo(26, 15); g.stroke();
      break;
    }
    case 'seal': { over(); g.beginPath(); g.arc(24, 24, 4, 0, Math.PI * 2); g.fill(); g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.arc(24.6, 24.6, 2.4, 0, Math.PI * 2); g.fill(); g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillRect(22, 22, 1.4, 1.2); break; }
    case 'gem': { atop(); g.beginPath(); g.moveTo(16, 12); g.lineTo(19, 16); g.lineTo(16, 20); g.lineTo(13, 16); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillRect(15, 13.5, 1.2, 1.4); break; }
    case 'star': { over(); g.shadowColor = mc; g.shadowBlur = 2 * K; g.beginPath(); g.moveTo(26, 22); g.lineTo(26.8, 25.2); g.lineTo(30, 26); g.lineTo(26.8, 26.8); g.lineTo(26, 30); g.lineTo(25.2, 26.8); g.lineTo(22, 26); g.lineTo(25.2, 25.2); g.closePath(); g.fill(); break; }
    case 'frost': atop(); for (let k = 0; k < 12; k++) g.fillRect(Math.floor(5 + rnd() * 22), Math.floor(4 + rnd() * 9), 1, 1); g.globalAlpha = 0.35; g.fillRect(0, 0, 32, 9); break;
    case 'tuft': atop(); for (const x of [7, 12, 18, 24]) { g.fillRect(x, 22, 1, 6); g.fillRect(x + 1, 24, 1, 4); g.fillRect(x - 1, 25, 1, 3); } break;
    case 'stitch': atop(); for (let y = 6; y < 28; y += 3) g.fillRect(15.5, y, 1, 1.6); for (let y = 8; y < 26; y += 3) g.fillRect(9, y, 1, 1.4); break;
    case 'band': atop(); g.fillRect(0, 15, 32, 2.6); g.globalAlpha = 0.5; g.fillStyle = '#000'; g.fillRect(0, 17.6, 32, 0.8); break;
    case 'chip': g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(24, 2); g.lineTo(31, 2); g.lineTo(31, 10); g.lineTo(27, 7); g.closePath(); g.fill(); g.beginPath(); g.moveTo(2, 22); g.lineTo(5, 25); g.lineTo(2, 28); g.closePath(); g.fill(); break;
    case 'glow': {
      const cp = document.createElement('canvas'); cp.width = cp.height = W; cp.getContext('2d')!.drawImage(c, 0, 0);
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = 'destination-over'; g.shadowColor = mc; g.shadowBlur = (hd ? 5 : 2.5) * K;
      g.drawImage(cp, 0, 0); g.drawImage(cp, 0, 0);
      break;
    }
    case 'steam': over(); g.globalAlpha = 0.9; for (const x of [6, 26]) for (let y = 1; y < 9; y++) g.fillRect(x + (y % 3 === 0 ? 1 : y % 3 === 1 ? 0 : -1), y, 1, 1); break;
  }
  g.restore();
}

/**
 * 107차 우주새 깃털 — 96×96 부드러운 그림. 깃대를 따라 남보라 → 청록 → 분홍으로 흐르는 우주빛, 깃가지 사이로 비치는 별,
 * 가장자리는 투명하게 풀린다 (가방 · 바닥 어디서나 같은 그림을 다시 쓴다)
 */
let FEATHER: HTMLCanvasElement | null = null;
function cosmicFeather(): HTMLCanvasElement {
  const copy = (src: HTMLCanvasElement) => { const c2 = document.createElement('canvas'); c2.width = c2.height = 96; c2.getContext('2d')!.drawImage(src, 0, 0); c2.dataset.hd = '1'; return c2; };
  if (FEATHER) return copy(FEATHER);
  const c = document.createElement('canvas'); c.width = c.height = 96;
  const g = c.getContext('2d')!;
  // 깃대: 왼쪽 아래(깃촉) → 오른쪽 위(깃끝)로 부드럽게 휘는 곡선
  const shaft = (t: number): [number, number] => [16 + 64 * t + Math.sin(t * Math.PI) * 4, 84 - 74 * t - Math.sin(t * Math.PI) * 8];
  const norm = (t: number): [number, number] => { const a = shaft(Math.max(0, t - 0.005)), b = shaft(Math.min(1, t + 0.005)); const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L, dx / L]; };
  const T0 = 0.2; // 깃 판이 시작되는 곳 (그 아래는 맨 깃대 · 솜털)
  // 깃 판 너비: 둥근 끝 · 앞날(위쪽)은 좁고 뒷날(아래쪽)은 넓다
  const half = (t: number, side: 1 | -1) => { if (t <= T0) return 0; const u = (t - T0) / (1 - T0); const w = Math.pow(Math.sin(Math.PI * Math.min(1, u * 0.92 + 0.04)), 0.62) * (1 - 0.25 * u); return w * (side > 0 ? 9.5 : 14); };
  const edge = (t: number, side: 1 | -1): [number, number] => { const [x, y] = shaft(t), [nx, ny] = norm(t), w = half(t, side); return [x + nx * w * side, y + ny * w * side]; };
  const vane = () => {
    g.beginPath();
    const N = 90;
    for (let k = 0; k <= N; k++) { const t = T0 + (1 - T0) * (k / N), [x, y] = edge(t, 1); if (k === 0) g.moveTo(x, y); else g.lineTo(x, y); }
    for (let k = N; k >= 0; k--) { const t = T0 + (1 - T0) * (k / N), [x, y] = edge(t, -1); g.lineTo(x, y); }
    g.closePath();
  };
  // 깃 판 (반투명 · 깃대를 따라 남보라 → 청록 → 분홍)
  const grad = g.createLinearGradient(20, 80, 80, 10);
  grad.addColorStop(0, 'rgba(80,50,190,0.30)');
  grad.addColorStop(0.3, 'rgba(96,70,225,0.55)');
  grad.addColorStop(0.55, 'rgba(70,175,235,0.55)');
  grad.addColorStop(0.8, 'rgba(205,115,235,0.55)');
  grad.addColorStop(1, 'rgba(255,200,245,0.5)');
  g.save();
  vane(); g.fillStyle = grad; g.fill(); g.clip();
  // 안쪽 성운 (빛이 고였다 풀리는 곳)
  for (const [x, y, r, col] of [[38, 56, 15, 'rgba(130,90,255,0.38)'], [56, 36, 14, 'rgba(90,225,255,0.30)'], [70, 20, 11, 'rgba(255,150,225,0.34)']] as const) {
    const rg = g.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, col); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // 깃가지: 깃대에서 깃끝 쪽으로 비스듬히 휘어 나가는 가는 결
  g.lineWidth = 0.6;
  for (let k = 0; k < 64; k++) {
    const t = T0 + 0.01 + (0.97 - T0) * (k / 64), [x, y] = shaft(t), [nx, ny] = norm(t);
    const [ax, ay] = shaft(Math.min(1, t + 0.07)), tx = ax - x, ty = ay - y;
    for (const side of [1, -1] as const) {
      const w = half(t, side) * 1.15;
      g.strokeStyle = `rgba(235,240,255,${k % 4 === 0 ? 0.26 : 0.11})`;
      g.beginPath(); g.moveTo(x, y);
      g.quadraticCurveTo(x + nx * w * side * 0.5 + tx * 0.2, y + ny * w * side * 0.5 + ty * 0.2, x + nx * w * side + tx * 0.75, y + ny * w * side + ty * 0.75);
      g.stroke();
    }
  }
  // 별
  let sd = 11; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  for (let k = 0; k < 34; k++) { const x = 20 + rnd() * 64, y = 6 + rnd() * 70, a = 0.3 + rnd() * 0.6; g.fillStyle = `rgba(255,255,255,${a})`; g.fillRect(Math.round(x), Math.round(y), rnd() < 0.2 ? 2 : 1, 1); }
  g.restore();
  // 갈라진 틈 둘 (뒷날 쪽 · 깃가지 결을 따라 좁아지는 쐐기)
  g.save(); g.globalCompositeOperation = 'destination-out';
  for (const t0 of [0.47, 0.69]) {
    const [x, y] = shaft(t0), [nx, ny] = norm(t0), w = half(t0, -1), [ax, ay] = shaft(t0 + 0.07), tx = ax - x, ty = ay - y;
    const ox = x - nx * w * 1.1 + tx * 0.75, oy = y - ny * w * 1.1 + ty * 0.75, ix = x - nx * w * 0.35 + tx * 0.2, iy = y - ny * w * 0.35 + ty * 0.2;
    g.beginPath(); g.moveTo(ix, iy); g.lineTo(ox - tx * 0.12, oy - ty * 0.12); g.lineTo(ox + tx * 0.12, oy + ty * 0.12); g.closePath(); g.fill();
  }
  g.restore();
  // 가장자리: 옅은 빛 테
  g.save(); vane(); g.shadowColor = 'rgba(175,155,255,0.95)'; g.shadowBlur = 5; g.strokeStyle = 'rgba(228,220,255,0.5)'; g.lineWidth = 0.9; g.stroke(); g.restore();
  // 솜털: 깃촉 위 깃 판이 시작하기 전, 가늘게 말려 흩어지는 빛살
  g.save(); g.lineCap = 'round';
  for (let k = 0; k < 14; k++) {
    const t = 0.1 + (k / 14) * (T0 - 0.06), [x, y] = shaft(t), [nx, ny] = norm(t), side = k % 2 ? 1 : -1, L = 6 + (k % 5) * 1.6;
    g.strokeStyle = `rgba(${200 + (k % 3) * 18},${190 + (k % 4) * 12},255,${0.28 + (k % 3) * 0.08})`; g.lineWidth = 0.7;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + nx * L * 0.6 * side + 2, y + ny * L * 0.6 * side - 1, x + nx * L * side + 3.5, y + ny * L * side - 3); g.stroke();
  }
  g.restore();
  // 깃대: 촉은 진주빛, 끝으로 갈수록 가늘고 투명
  g.save(); g.lineCap = 'round';
  for (let k = 0; k < 90; k++) {
    const t = k / 90, [x, y] = shaft(t), [x2, y2] = shaft(t + 1 / 90);
    g.strokeStyle = `rgba(${245 - t * 35},${240 - t * 25},255,${0.95 - t * 0.6})`; g.lineWidth = 2.4 - t * 1.8;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke();
  }
  g.restore();
  // 반짝임 (네 갈래 별)
  const spark = (x: number, y: number, r: number, a: number) => {
    g.fillStyle = `rgba(255,255,255,${a})`;
    g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r * 0.2, y - r * 0.2); g.lineTo(x + r, y); g.lineTo(x + r * 0.2, y + r * 0.2); g.lineTo(x, y + r); g.lineTo(x - r * 0.2, y + r * 0.2); g.lineTo(x - r, y); g.lineTo(x - r * 0.2, y - r * 0.2); g.closePath(); g.fill();
  };
  g.save(); g.shadowColor = 'rgba(205,185,255,1)'; g.shadowBlur = 6;
  spark(76, 14, 6.5, 0.95); spark(40, 50, 3.4, 0.8); spark(61, 37, 2.4, 0.7);
  g.restore();
  FEATHER = c;
  return copy(c);
}
export function iconFor(it: ItemDef): HTMLCanvasElement {
  const key = it.icon ?? it.sprite ?? it.key;
  // 45차 후속: 무기는 고급 그림(96×96, 부드럽게 줄여 보인다). 화살 · 탄약 묶음은 예전 점 그림
  if (key === 'ujufeather') return cosmicFeather(); // 107차: 우주빛 투명 깃털 (96칸 · 반투명이라 점 그림 틀을 거치지 않는다)
  const hd = it.cat === 'weapon' && it.note !== 'arrows' && it.note !== 'ammo' && it.note !== 'rifleammo' ? weaponArt(key, it) ?? (it.sprite ? weaponArt(it.sprite, it) : null) : null;
  const c = hd ?? itemIcon(key, it.tint);
  const K = c.width / 32; // 아래 장식은 32칸 좌표로 그린다
  const vk = it.base ?? it.key, vr = VARIANT[vk];
  if (vr) applyVariant(c, vr, vk, !!hd, 'color'); // 빛깔은 지옥 물들임 전에, 표식은 맨 나중에 (또렷하게)
  if (it.heaven) { // 45차 천국의 물건: 위쪽에 작은 빛 고리와 반짝임 (현실·지옥 물건과 한눈에 갈리게)
    const g0 = c.getContext('2d')!;
    g0.save(); g0.scale(K, K);
    if (hd) { // 고급 그림: 부드러운 금빛 고리와 네 갈래 반짝임
      g0.shadowColor = 'rgba(255,230,150,0.9)'; g0.shadowBlur = 3;
      g0.strokeStyle = '#f6dc78'; g0.lineWidth = 0.9;
      g0.beginPath(); g0.ellipse(26, 4.6, 3.8, 1.4, 0, 0, Math.PI * 2); g0.stroke();
      g0.fillStyle = '#fff8dc';
      g0.beginPath(); g0.moveTo(4.5, 2); g0.lineTo(5.1, 4.4); g0.lineTo(7.5, 5); g0.lineTo(5.1, 5.6); g0.lineTo(4.5, 8); g0.lineTo(3.9, 5.6); g0.lineTo(1.5, 5); g0.lineTo(3.9, 4.4); g0.closePath(); g0.fill();
    } else {
      g0.strokeStyle = '#f2d66a'; g0.lineWidth = 1.2;
      g0.beginPath(); g0.ellipse(25, 5, 5, 2, 0, 0, Math.PI * 2); g0.stroke();
      g0.fillStyle = '#fff6d0'; g0.fillRect(4, 3, 1, 3); g0.fillRect(3, 4, 3, 1);
    }
    g0.restore();
  }
  if (it.wreck) {
    // 35차 박살난 무기: 빛이 빠지고, 가운데가 깨져 갈라진 금 · 떨어져 나간 조각
    const g0 = c.getContext('2d')!;
    g0.save(); g0.scale(K, K);
    g0.globalCompositeOperation = 'source-atop';
    g0.fillStyle = 'rgba(40,36,34,0.5)'; g0.fillRect(0, 0, 32, 32);
    g0.globalCompositeOperation = 'destination-out';
    g0.beginPath(); g0.moveTo(13, 0); g0.lineTo(18, 9); g0.lineTo(14, 15); g0.lineTo(20, 22); g0.lineTo(16, 32); g0.lineTo(19, 32); g0.lineTo(23, 22); g0.lineTo(17, 15); g0.lineTo(21, 9); g0.lineTo(16, 0); g0.closePath(); g0.fill();
    g0.globalCompositeOperation = 'source-over';
    g0.strokeStyle = '#e8e0d0'; g0.lineWidth = 1;
    g0.beginPath(); g0.moveTo(9, 6); g0.lineTo(12, 11); g0.lineTo(10, 15); g0.moveTo(24, 18); g0.lineTo(27, 23); g0.stroke();
    g0.fillStyle = '#b8b0a4'; g0.fillRect(24, 27, 2, 2); g0.fillRect(6, 25, 2, 1); g0.fillRect(27, 4, 1, 2);
    g0.restore();
  }
  // 45차 후속: 그림 왼쪽 위의 '+N'은 뺐다 — 이름에 이미 '+N'이 붙어 있다 (같은 것을 두 번 보이지 않게)
  if (it.hell && !hd) { // 고급 무기 그림은 지옥 물건도 제 색(검은 쇠 · 달아오른 날)으로 그린다
    const g = c.getContext('2d')!;
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = 'rgba(70,8,4,0.32)'; // 88차: 0.42 → 0.32 (같은 틀 물건들의 재질 색이 묻히지 않게)
    g.fillRect(0, 0, 32, 32);
    g.fillStyle = 'rgba(255,90,30,0.16)';
    g.fillRect(0, 22, 32, 10);
    g.globalCompositeOperation = 'source-over';
  }
  if (vr) applyVariant(c, vr, vk, !!hd, 'mark');
  if (it.smug) { // 100차 밀수품: 오른쪽 아래 귀퉁이에 노끈으로 묶은 갈색 포장지 꼬리표
    const g0 = c.getContext('2d')!;
    g0.save(); g0.scale(K, K);
    g0.fillStyle = 'rgba(0,0,0,0.35)'; g0.fillRect(21, 22, 10, 9);
    g0.fillStyle = '#a8804a'; g0.fillRect(20, 21, 10, 9);
    g0.fillStyle = '#c49a5e'; g0.fillRect(20, 21, 10, 2);
    g0.fillStyle = '#7a5a30'; g0.fillRect(20, 29, 10, 1);
    g0.fillStyle = '#e8dcc0'; g0.fillRect(24, 21, 1, 9); g0.fillRect(20, 25, 10, 1); // 노끈 열십자
    g0.fillStyle = '#5a1a14'; g0.fillRect(22, 27, 1, 1); g0.fillRect(27, 23, 1, 1); // 도장 자국
    g0.restore();
  }
  return c;
}

// ───────────────────────── 32×32 아이콘 ─────────────────────────
/** 색을 밝게(+)·어둡게(-) */
function shade(hex: string, k: number): string {
  const n = parseInt(hex.slice(1), 16), f = (v: number) => Math.round(Math.max(0, Math.min(255, k < 0 ? v * (1 + k) : v + (255 - v) * k)));
  return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, '0')).join('');
}
const OUTLINE = [20, 14, 10];

export function itemIcon(key: string, tint?: string): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const g = c.getContext('2d')!;
  const R = (x: number, y: number, w: number, h: number, col: string) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const E = (cx: number, cy: number, rx: number, ry: number, col: string) => {
    g.fillStyle = col;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1) g.fillRect(x, y, 1, 1);
  };
  // 굵기 있는 대각선 (왼쪽 아래 → 오른쪽 위)
  const Ln = (x0: number, y0: number, x1: number, y1: number, w: number, col: string) => {
    g.fillStyle = col;
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let k = 0; k <= n; k++) {
      const x = x0 + ((x1 - x0) * k) / n, y = y0 + ((y1 - y0) * k) / n;
      g.fillRect(Math.round(x - w / 2), Math.round(y - w / 2), w, w);
    }
  };
  const P = (pts: [number, number][], col: string) => {
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (const p of pts.slice(1)) g.lineTo(p[0], p[1]);
    g.closePath();
    g.fill();
  };

  if (food342(key, { R, E, Ln, P })) { /* 342차 천국의 식재료 */ } else switch (key) {
    // ── 308차 할 일의 물건 ──
    case 'dimsum4': { // 334차 나눔 딤섬: 찜통 하나에 만두 하나
      const E = (x: number, y: number, rx: number, ry: number, c: string) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
      E(16, 21, 13, 7.4, '#6a4a26'); g.fillStyle = '#c89e60'; g.fillRect(3, 14, 26, 7); g.fillStyle = '#8a6636'; g.fillRect(3, 17, 26, 1); E(16, 14, 13, 7, '#d8b878'); E(16, 14, 11, 5.6, '#a88048'); E(16, 14.6, 8, 4.4, 'rgba(60,40,20,0.4)');
      E(16, 11.6, 7.6, 6, '#efe6d6'); E(14.6, 10, 4.6, 3.4, '#fffaf0'); E(16, 6.4, 2, 1.4, '#e0d2ba'); g.strokeStyle = 'rgba(150,120,90,0.75)'; g.lineWidth = 0.8; for (const d of [-6, -4, -2, 0, 2, 4, 6]) { g.beginPath(); g.moveTo(16 + d * 0.25, 6.8); g.quadraticCurveTo(16 + d * 0.8, 8.6, 16 + d, 12); g.stroke(); }
      g.strokeStyle = 'rgba(255,255,255,0.65)'; g.lineWidth = 1; for (const x of [10, 22]) { g.beginPath(); g.moveTo(x, 6); g.quadraticCurveTo(x + 2, 4, x, 2); g.stroke(); } break; }
    case 'saltplum': { // 334차 소금 매실: 붉은 종이 위에 소금 앉은 쪼글한 매실 셋
      const E = (x: number, y: number, rx: number, ry: number, c: string) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
      g.fillStyle = '#7a2418'; g.beginPath(); g.moveTo(3, 20); g.lineTo(16, 12); g.lineTo(29, 20); g.lineTo(16, 29); g.fill(); g.fillStyle = '#b8402a'; g.beginPath(); g.moveTo(4, 19); g.lineTo(16, 12); g.lineTo(28, 19); g.lineTo(16, 27); g.fill();
      for (const [x, y, c] of [[11, 17, '#8a3a3e'], [21, 17, '#9a4a3e'], [16, 21, '#a8523e']] as const) { E(x, y + 1.4, 5, 3.4, 'rgba(30,8,6,0.45)'); E(x, y, 5, 4.4, c); E(x - 1.4, y - 1.4, 2, 1.4, 'rgba(255,220,200,0.5)'); g.strokeStyle = 'rgba(60,16,18,0.7)'; g.lineWidth = 0.8; for (const d of [-2, 0.6, 2.8]) { g.beginPath(); g.moveTo(x + d, y - 3.4); g.quadraticCurveTo(x + d * 0.5, y, x + d * 1.1, y + 3.2); g.stroke(); } for (const [a, b] of [[-3, -1], [1, -2.4], [2.6, 1], [-1, 2], [0.4, 0.4]] as const) { g.fillStyle = '#fff8ee'; g.fillRect(x + a, y + b, 1, 1); } } break; }
    case 'peeplens': { // 334차 문구멍 렌즈: 놋쇠 통 · 볼록한 유리 속의 붉은 눈
      const E = (x: number, y: number, rx: number, ry: number, c: string) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
      g.save(); g.translate(16, 16); g.rotate(-0.5); g.fillStyle = '#5a3e16'; g.fillRect(-1, -7, 14, 14); g.fillStyle = '#c8963a'; g.fillRect(-1, -6.4, 13, 11); g.fillStyle = '#f0cc78'; g.fillRect(-1, -5, 13, 2.4); for (const x of [3, 6, 9]) { g.fillStyle = '#7a5620'; g.fillRect(x, -6.4, 1, 12.6); } g.restore();
      E(11, 18, 10, 10.4, '#4a3212'); E(11, 18, 9, 9.4, '#e0b04a'); E(11, 18, 7, 7.4, '#1a1418'); E(11, 18, 6.2, 6.6, '#3a4a5a'); E(11, 19, 4.4, 3, '#e8d8c8'); E(11, 19, 2, 2.4, '#c82a1a'); E(11, 19, 0.9, 1.6, '#140606'); E(8.6, 14.6, 2.4, 1.5, 'rgba(255,255,255,0.75)'); break; }
    case 'dimsum1': case 'dimsum2': case 'dimsum3': { // 332차 모라의 딤섬: 대나무 찜통에 담긴 셋 (새우 분홍 · 돼지 노랑 · 부추 초록)
      const E = (x: number, y: number, rx: number, ry: number, c: string) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); }, k = key === 'dimsum1' ? ['#f4e6dc', '#e89a88'] : key === 'dimsum2' ? ['#f0d08a', '#d8843a'] : ['#cfe0b8', '#5a8a3a'];
      E(16, 21, 13, 7.4, '#6a4a26'); g.fillStyle = '#c89e60'; g.fillRect(3, 14, 26, 7); g.fillStyle = '#8a6636'; g.fillRect(3, 17, 26, 1); E(16, 14, 13, 7, '#d8b878'); E(16, 14, 11, 5.6, '#a88048');
      for (const [x, y] of [[11, 13], [21, 13], [16, 16]] as const) { E(x, y, 4.6, 3.8, k[0]); E(x, y + 0.6, 2.6, 2, k[1]); g.strokeStyle = 'rgba(120,90,60,0.6)'; g.lineWidth = 0.7; for (const d of [-2, 0, 2]) { g.beginPath(); g.moveTo(x + d, y - 3.2); g.lineTo(x + d * 0.4, y - 1); g.stroke(); } } break; }
    case 'porridge': { // 332차 온사의 보리죽: 이 빠진 질그릇
      const E = (x: number, y: number, rx: number, ry: number, c: string) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
      E(16, 26, 8, 2.6, '#2a201a'); g.fillStyle = '#5a4436'; g.beginPath(); g.moveTo(4, 14); g.quadraticCurveTo(6, 26, 16, 26); g.quadraticCurveTo(26, 26, 28, 14); g.fill(); g.fillStyle = '#7a5e4a'; g.beginPath(); g.moveTo(4, 14); g.quadraticCurveTo(6, 24, 12, 25); g.lineTo(9, 14); g.fill(); E(16, 14, 12, 5, '#8a6c56'); E(16, 14, 10.4, 4, '#e0d2b0'); for (const [x, y] of [[11, 13], [15, 15], [20, 13], [18, 16], [13, 16]] as const) E(x, y, 1.3, 0.8, '#b89a62'); g.fillStyle = '#c8a878'; g.save(); g.translate(22, 9); g.rotate(0.7); g.fillRect(-1, -7, 2, 13); g.restore(); break; }
    case 'qpage': // 찢어진 예약장부: 누런 줄 친 종이 · 한쪽이 뜯겨 나갔다 · 염소 이빨 자국
      P([[7, 4], [23, 3], [24, 9], [21, 11], [25, 15], [22, 18], [25, 22], [21, 25], [22, 28], [6, 29]], '#e9ddbb'); P([[7, 4], [23, 3], [23, 6], [7, 7]], '#c9503c');
      for (let y = 11; y < 27; y += 3) R(9, y, 11, 1, '#a9b6c4'); R(12, 7, 1, 21, '#d99a8a');
      R(14, 13, 5, 1, '#2c2a34'); R(14, 14, 1, 1, '#2c2a34'); R(17, 14, 2, 1, '#2c2a34'); E(20, 24, 2.4, 1.6, '#cfe0d2'); R(21, 9, 2, 1, '#fff8e2');
      break;
    case 'qcard': // 337차 천국보장보험 명함: 구름 테두리의 흰 명함 · 금박 문 · 모서리가 접혔다
      P([[3, 11], [27, 5], [30, 20], [6, 27]], '#8a8272'); P([[3, 10], [27, 4], [30, 19], [6, 26]], '#fbf7ea'); P([[27, 4], [30, 19], [24, 15]], '#e2dac6'); Ln(5, 12, 26, 6.6, 1, '#d8b04a'); Ln(8, 24, 28, 18.6, 1, '#d8b04a');
      P([[8, 20], [8, 14], [10, 12], [12, 13], [12.6, 19]], '#d8b04a'); P([[9, 19.4], [9.2, 14.6], [10.2, 13.6], [11.2, 14.2], [11.6, 18.8]], '#fff6d2'); Ln(15, 12.6, 25, 10, 2, '#3a4a6a'); Ln(15.4, 15.6, 23, 13.6, 1, '#9aa4b4'); Ln(15.8, 18, 21, 16.7, 1, '#9aa4b4'); R(24, 14, 2, 1, '#c83a3a');
      break;
    case 'qsciss': { // 337차 피 묻은 가위: 벌어진 두 날 · 검은 손잡이 둘 · 날 끝에서 흐른 피
      Ln(9, 21, 25, 4, 4, '#4e555e'); Ln(9, 21, 25, 4, 2, '#cfd6dd'); Ln(23, 21, 7, 4, 4, '#4e555e'); Ln(23, 21, 7, 4, 2, '#e6ebef'); Ln(8, 5, 14, 11.6, 1, '#ffffff');
      for (const x of [8, 24]) { E(x, 25, 5, 5.2, '#17151a'); E(x, 25, 3.8, 4, '#2e2a32'); } g.globalCompositeOperation = 'destination-out'; for (const x of [8, 24]) E(x, 25, 2.2, 2.5, '#000'); g.globalCompositeOperation = 'source-over'; E(16, 13.6, 1.9, 1.9, '#3a4048'); E(15.6, 13.2, 0.8, 0.8, '#f2f5f7');
      Ln(20, 10.4, 25, 4.6, 3, '#8a0e12'); Ln(21, 8.8, 25, 4.4, 1, '#e0343a'); R(22, 9, 1, 5, '#a81418'); E(22.5, 15, 1.4, 1.8, '#a81418'); R(18, 12, 1, 4, '#8a0e12'); E(8, 6, 1.4, 1.6, '#a81418'); R(8, 7, 1, 3, '#a81418');
      break; }
    case 'qpaper': // 신문봉투: 누런 봉투 밖으로 비죽 나온 신문 · 붉은 봉인
      P([[8, 3], [24, 3], [24, 12], [8, 12]], '#e6e3da'); R(10, 5, 12, 2, '#2c2a2c'); R(10, 8, 5, 1, '#8c8a86'); R(17, 8, 5, 1, '#8c8a86'); R(10, 10, 5, 1, '#8c8a86');
      P([[4, 11], [28, 11], [28, 28], [4, 28]], '#c79a5c'); P([[4, 11], [28, 11], [16, 21]], '#dcb274'); Ln(4, 11, 16, 21, 1, '#9a7238'); Ln(28, 11, 16, 21, 1, '#9a7238');
      E(16, 20, 3.2, 3, '#a81c1c'); E(15.4, 19.4, 1.3, 1.1, '#e05a4a');
      break;
    case 'qcollar': // 애완동물 목걸이: 붉은 가죽 고리 · 놋쇠 버클 · 방울 하나
      E(16, 14, 11, 8, '#8a1f24'); E(16, 14, 11, 7, '#b8323a'); g.globalCompositeOperation = 'destination-out'; E(16, 13, 8, 4.6, '#000'); g.globalCompositeOperation = 'source-over';
      R(7, 18, 2, 2, '#f0d890'); R(23, 18, 2, 2, '#f0d890'); R(11, 20, 1, 1, '#f0d890'); R(20, 20, 1, 1, '#f0d890');
      R(15, 21, 2, 2, '#9a7a2a'); E(16, 25.5, 3.4, 3.2, '#e0b43a'); E(15, 24.6, 1.3, 1.1, '#fff0b0'); R(13, 26, 6, 1, '#7a5a18'); R(15, 27, 2, 1, '#3a2a0c');
      break;
    case 'qpet': // 340차 품에 안긴 날개 달린 강아지: 크림색 얼굴 · 밤색 귀와 한쪽 눈 둘레 · 흰 콧등과 가슴 · 등 뒤로 솟은 흰 날개(깃 끝은 연한 금빛) · 밤색 붓털 꼬리
      for (const m of [1, -1]) { const X = (x: number) => (m > 0 ? x : 32 - x); // 어깨에서 옆으로 펼친 날개 (깃 셋)
        P([[X(12), 26], [X(1), 13], [X(0), 17], [X(1), 21], [X(3), 24], [X(6), 27]], '#cdbb8c'); P([[X(12), 25], [X(2), 14], [X(1), 17], [X(3), 20], [X(6), 24]], '#fdfaf2');
        Ln(X(2), 17, X(9), 24, 1, '#d6cdb8'); Ln(X(3), 21, X(8), 25, 1, '#d6cdb8'); }
      Ln(21, 29, 26, 30, 2, '#e0bf8a'); E(27.4, 29.4, 2, 1.6, '#a5663a'); E(16, 25.4, 8.4, 5.6, '#d6b27c'); E(16, 24.8, 8, 5.2, '#ecd0a0'); E(16, 26, 4.6, 4.2, '#fff9ee'); E(11.6, 29, 2.6, 1.7, '#fff9ee'); E(20.4, 29, 2.6, 1.7, '#fff9ee');
      E(16, 15.6, 8.6, 7.6, '#d6b27c'); E(16, 15, 8.2, 7.2, '#ecd0a0'); E(20, 14.4, 3.6, 3.8, '#a5663a'); E(16, 11.6, 1.9, 4, '#fff9ee'); E(16, 18.8, 4.4, 3.2, '#fff9ee');
      E(7.6, 15.4, 2.5, 5, '#7c4826'); E(8, 15, 2.1, 4.5, '#a5663a'); E(24.4, 15.4, 2.5, 5, '#7c4826'); E(24, 15, 2.1, 4.5, '#a5663a');
      E(12.6, 15, 1.5, 1.8, '#1c1210'); E(19.4, 15, 1.5, 1.8, '#1c1210'); R(12, 14, 1, 1, '#ffffff'); R(19, 14, 1, 1, '#ffffff'); E(16, 17.6, 1.5, 1.1, '#2a1a16'); R(15, 20, 2, 1, '#e88a8a');
      break;
    case 'qlift1': // 1층 이동권: 검붉은 표 · 절취선 · 굵은 1
      P([[3, 9], [29, 6], [30, 22], [4, 25]], '#7a1a18'); P([[4, 10], [29, 7], [29, 9], [4, 12]], '#b83a2a'); P([[5, 13], [21, 11], [22, 21], [6, 23]], '#e6cfa0');
      R(12, 13, 3, 8, '#5a1210'); R(11, 14, 1, 2, '#5a1210'); R(10, 20, 7, 2, '#5a1210'); for (let y = 9; y < 23; y += 3) R(24, y, 1, 2, '#e6cfa0'); R(26, 13, 2, 1, '#e6cfa0'); R(26, 16, 2, 1, '#e6cfa0');
      break;
    case 'makinmeter': // 342차 전기 계량기: 회색 쇠 상자 · 둥근 유리 · 붉은 바늘 · 끊긴 전선 두 가닥
      Ln(9, 27, 6, 31, 2, '#1c1c20'); Ln(22, 27, 26, 31, 2, '#1c1c20'); R(5, 30, 2, 2, '#d8a02a'); R(26, 30, 2, 2, '#d8a02a');
      R(6, 4, 20, 24, '#3a3e44'); R(7, 5, 18, 22, '#7a8088'); R(7, 5, 18, 2, '#a4aab2'); R(7, 25, 18, 2, '#565c64');
      E(16, 13.5, 7.4, 7.4, '#24282c'); E(16, 13.5, 6.4, 6.4, '#e8e2cc'); for (const [x, y] of [[11, 11], [13, 9], [16, 8], [19, 9], [21, 11]]) R(x, y, 1, 1, '#3a3630');
      Ln(16, 14, 20, 10, 1, '#c8281c'); E(16, 14.4, 1.3, 1.3, '#3a3630'); R(11, 17, 10, 2, '#1c1e22'); R(12, 17, 1, 2, '#e8e2cc'); R(15, 17, 1, 2, '#e8e2cc'); R(18, 17, 1, 2, '#c8281c'); E(13.5, 10.5, 1.6, 1, 'rgba(255,255,255,.6)');
      R(9, 22, 3, 3, '#c9a23e'); R(20, 22, 3, 3, '#c9a23e'); R(13, 23, 6, 1, '#3a3e44');
      break;
    case 'qkey': // 맞지 않는 열쇠: 푸르게 녹슨 긴 열쇠 · 이가 엉뚱하다
      E(9, 9, 6.4, 6.4, '#4c6a5e'); E(9, 9, 5, 5, '#7a9a84'); g.globalCompositeOperation = 'destination-out'; E(9, 9, 2.6, 2.6, '#000'); g.globalCompositeOperation = 'source-over';
      Ln(13, 13, 27, 27, 3, '#4c6a5e'); Ln(13, 13, 26, 26, 1, '#9cbaa2'); Ln(22, 23, 18, 27, 2, '#4c6a5e'); Ln(25, 26, 22, 30, 2, '#4c6a5e'); R(19, 25, 1, 1, '#c07a3a'); R(6, 5, 2, 1, '#c4dcc4');
      break;
    case 'pfeed_chifles': { // 311차 바나나 칩: 투명 봉지 속 얇고 길쭉한 노란 칩 · 붉은 종이 묶음
      P([[8, 7], [24, 7], [27, 28], [5, 28]], 'rgba(244,240,224,0.5)'); R(8, 5, 16, 4, '#c4402e'); R(8, 5, 16, 1, '#e8705a');
      for (const [x, y, a] of [[10, 14, 0], [16, 12, 1], [21, 15, 0], [12, 19, 1], [19, 20, 0], [9, 24, 1], [15, 25, 0], [22, 24, 1]] as const) { if (a) { E(x, y, 4, 1.8, '#c89a2a'); E(x, y - 0.6, 3.4, 1.2, '#f2d45e'); } else { E(x, y, 1.9, 3.8, '#c89a2a'); E(x - 0.4, y, 1.2, 3.2, '#f2d45e'); } }
      break;
    }
    case 'empverde': { // 311차 초록 플랜틴 엠파나다: 반달 꼴 · 꼬집어 붙인 테 · 새어 나온 치즈
      E(16, 20, 13, 9, '#7a5a1c'); E(16, 19, 12.4, 8.6, '#c8983a'); E(15, 17, 9, 5, '#e2bc62'); R(3, 20, 26, 9, 'rgba(0,0,0,0)'); g.globalCompositeOperation = 'destination-out'; R(2, 21, 28, 10, '#000'); g.globalCompositeOperation = 'source-over'; R(4, 20, 24, 2, '#8a6420'); for (let k = 0; k < 8; k++) E(5 + k * 3.2, 20.4, 1.7, 1.7, '#d8ac4c'); R(20, 21, 4, 3, '#fff2c8'); R(21, 24, 2, 2, '#fff2c8');
      break;
    }
    case 'encebollado': case 'caldobagre': { // 311차 생선국: 우묵한 그릇 · 붉은(맑은) 국물 · 생선 토막 · 절인 보라 양파 · 고수
      const br = key === 'encebollado' ? ['#b85a24', '#d8823a'] : ['#c8a850', '#e8d088'];
      E(16, 23, 13, 6, '#8a8278'); E(16, 21, 13.4, 7, '#f4f2ea'); E(16, 18, 12.4, 5, '#d8d2c4'); E(16, 18, 11.2, 4.2, br[0]); E(15, 17.4, 9, 3, br[1]);
      P([[9, 17], [14, 14], [17, 17], [12, 20]], '#f2e6d0'); P([[17, 18], [22, 15], [24, 18], [19, 20]], '#e8d8bc'); R(12, 16, 3, 1, '#d8c4a0');
      for (const [x, y] of [[13, 13], [17, 13], [20, 16]] as const) { E(x, y, 3, 1.4, '#a84a8a'); E(x, y, 1.8, 0.7, br[1]); } for (const [x, y] of [[11, 19], [16, 16], [22, 19], [18, 20]] as const) R(x, y, 2, 1, '#4a9a3a');
      break;
    }
    case 'bocachico': case 'dicafrita': { // 311차 강 생선: 접시 위 통째 — 숯불 줄(구이) · 잔칼집(튀김) · 라임
      const fr = key === 'dicafrita'; E(16, 21, 14, 7, '#c8c2b4'); E(16, 20, 14, 7, '#f4f2ea'); E(16, 20, 11, 5, '#e2dccc');
      E(14, 18, 10, 4.6, fr ? '#9a5a1c' : '#7a5a38'); E(13, 17, 8.6, 3.4, fr ? '#d89438' : '#b08a58'); P([[22, 18], [29, 13], [27, 18], [29, 23]], fr ? '#c07a28' : '#8a6a44'); R(6, 16, 2, 2, '#f4f2ea'); R(6, 16, 1, 1, '#1a1a1a');
      for (let k = 0; k < (fr ? 6 : 3); k++) Ln(9 + k * (fr ? 2 : 4), 15, 11 + k * (fr ? 2 : 4), 21, 1, fr ? '#7a3e10' : '#3a2412'); E(25, 24, 3, 2.4, '#4a9a3a'); E(25, 24, 2, 1.5, '#c8e88a');
      break;
    }
    case 'bolon': { // 311차 볼론: 으깬 플랜틴 덩이 · 박힌 치즈와 돼지고기 · 달걀 프라이
      E(16, 24, 14, 5, '#d8d2c4'); E(16, 23, 13.6, 4.6, '#f4f2ea'); E(13, 16, 9, 8.6, '#8a6420'); E(12.4, 15, 8.2, 7.6, '#c89a3c'); E(10.6, 12.6, 4.6, 3.6, '#e8c468');
      for (const [x, y, c2] of [[9, 17, '#fff2c8'], [14, 12, '#a84a2a'], [16, 18, '#fff2c8'], [12, 20, '#a84a2a'], [7, 13, '#fff2c8']] as const) R(x, y, 2, 2, c2); E(24, 21, 5.4, 3.6, '#ffffff'); E(24, 20, 2.4, 2, '#f2a82a'); R(23, 19, 1, 1, '#ffe08a');
      break;
    }
    case 'salchipapa': { // 311차 살치파파: 종이 그릇 · 감자튀김 · 소시지 · 두 가지 소스
      for (const [x, y, h] of [[8, 8, 12], [11, 5, 14], [14, 7, 12], [18, 5, 14], [21, 8, 12], [24, 7, 12]] as const) { R(x, y, 3, h, '#c88a1e'); R(x, y, 2, h, '#f2c84a'); } for (const [x, y] of [[10, 13], [17, 11], [22, 14]] as const) { E(x, y, 3.4, 2.4, '#8a2a1c'); E(x - 0.4, y - 0.6, 2.6, 1.6, '#c4503a'); }
      P([[4, 16], [28, 16], [24, 29], [8, 29]], '#c4402e'); P([[4, 16], [28, 16], [27, 19], [5, 19]], '#f4f2ea'); for (let k = 0; k < 3; k++) R(9 + k * 5, 20, 2, 8, '#e8705a'); Ln(8, 14, 24, 10, 1, '#e8433a'); Ln(9, 11, 23, 15, 1, '#fff2c8');
      break;
    }
    case 'aguacoco': { // 311차 코코넛 물: 윗동을 친 초록 코코넛 · 빨대
      E(16, 19, 11.4, 10.6, '#2f6a2a'); E(15, 18, 10.6, 9.6, '#4f9a3c'); E(11, 15, 3.6, 4.6, '#8ac868'); E(16, 10.6, 6.6, 2.8, '#c8b88a'); E(16, 10.4, 5.4, 2, '#f8f4e6'); E(16, 10.6, 3.4, 1.2, '#d8e4ea'); Ln(17, 10, 23, 1, 2, '#e8433a'); Ln(17, 10, 23, 1, 1, '#ffffff');
      break;
    }
    case 'qbulg': case 'qbuls': { // 311차 금빛 · 은빛 총알: 세운 탄 한 발 — 탄피 · 탄두 · 밑동 · 번쩍임
      const c4 = key === 'qbulg' ? ['#7a5410', '#c8922a', '#f2cc58', '#fff2b8'] : ['#5a646e', '#9aa6b0', '#d4dde4', '#ffffff'];
      E(16, 29, 8, 2, 'rgba(0,0,0,0.25)'); P([[11, 13], [16, 2], [21, 13]], c4[1]); E(16, 9, 4.4, 6.4, c4[1]); E(14.6, 8.4, 2, 5, c4[2]); R(10, 13, 12, 14, c4[1]); R(10, 13, 4, 14, c4[2]); R(11, 13, 1, 14, c4[3]); R(19, 13, 3, 14, c4[0]); R(10, 13, 12, 1, c4[0]); R(9, 25, 14, 3, c4[0]); R(9, 25, 14, 1, c4[2]);
      R(24, 5, 1, 5, c4[3]); R(22, 7, 5, 1, c4[3]); R(6, 17, 1, 3, c4[3]); R(5, 18, 3, 1, c4[3]);
      break;
    }
    case 'qdica': { // 311차 디카 통조림: 납작한 깡통 · 손글씨 이름표 · 물고기 그림 · 따개 고리
      E(16, 25, 13, 4.6, '#5a6066'); R(3, 13, 26, 12, '#b8c0c6'); R(3, 13, 4, 12, '#e2e8ec'); R(25, 13, 4, 12, '#8a9298'); E(16, 12.6, 13, 4.6, '#8a9298'); E(16, 12, 12.6, 4.2, '#dfe5e9'); E(16, 12, 10, 3, '#c4ccd2');
      R(3, 15, 26, 9, '#c4402e'); R(3, 15, 26, 1, '#f2ead8'); R(3, 23, 26, 1, '#f2ead8'); R(6, 16, 20, 7, '#f6f0e0'); E(12, 19.4, 4, 2, '#5a7a86'); P([[15, 19], [18, 17], [18, 22]], '#5a7a86'); R(9, 19, 1, 1, '#ffffff'); R(20, 18, 4, 1, '#3a2a1e'); R(20, 20, 3, 1, '#3a2a1e'); E(19, 11.6, 3.2, 1.3, '#7a828a'); E(19, 11.6, 1.8, 0.6, '#dfe5e9');
      break;
    }
    case 'qbusenv': { // 312차 차장의 봉투: 손때 묻은 누런 봉투 · 연필로 적은 번호 셋 · 삐져나온 지폐
      R(5, 27, 23, 2, 'rgba(0,0,0,0.25)'); P([[9, 9], [21, 6], [22, 12], [10, 14]], '#8fae7c'); P([[10, 10], [20, 7.5], [20.6, 10], [10.6, 12]], '#c8dab0'); R(4, 11, 24, 16, '#a8823e'); R(4, 11, 24, 15, '#dcb86c'); P([[4, 11], [16, 20], [28, 11]], '#c89e50'); P([[5, 11], [16, 18.6], [27, 11]], '#ecd08c');
      R(7, 21, 4, 1, '#4a3a26'); R(14, 23, 4, 1, '#4a3a26'); R(21, 21, 4, 1, '#4a3a26'); R(6, 23, 3, 1, '#8a6a3a'); R(22, 24, 3, 1, '#8a6a3a'); E(24, 15, 2.2, 1.6, 'rgba(120,80,40,0.35)');
      break;
    }
    case 'qshoe': case 'qpair': { // 319차: 낡은 안전화 한 켤레 (시멘트 가루 · 벌어진 밑창) / 새 검은 가죽 구두
      const old = key === 'qshoe'; E(16, 27.4, 13, 2.4, 'rgba(20,16,12,0.32)');
      for (const [dx, dy] of [[6, -5], [0, 0]] as const) {
        P([[4 + dx, 14 + dy], [11 + dx, 13 + dy], [12.6 + dx, 18 + dy], [20 + dx, 20.4 + dy], [22.4 + dx, 23.4 + dy], [22 + dx, 26 + dy], [4 + dx, 26 + dy]], old ? '#4a3626' : '#14120f');
        P([[5 + dx, 15 + dy], [10.4 + dx, 14 + dy], [12 + dx, 19 + dy], [19 + dx, 21.2 + dy], [21 + dx, 23.6 + dy], [5 + dx, 23.6 + dy]], old ? '#7a5a3c' : '#2a2622');
        R(4 + dx, 25 + dy, 18.4, 2.2, old ? '#c8b48c' : '#0a0908'); E(7.6 + dx, 14 + dy, 3.4, 1.2, old ? '#2a1c12' : '#5a4a3a');
        if (old) { for (const q of [0, 1, 2]) Ln(11 + dx + q * 1.6, 17.4 + dy + q * 1.1, 13.6 + dx + q * 1.6, 16 + dy + q * 1.1, 0.9, '#e8dcc0'); for (const [a, b] of [[7, 21], [12, 22.4], [17, 23], [9, 18.6], [15, 24]] as const) R(a + dx, b + dy, 1.4, 1, '#c9ccc8'); Ln(17 + dx, 25 + dy, 22 + dx, 26.4 + dy, 1, '#1a120c'); }
        else { Ln(7 + dx, 17 + dy, 9.6 + dx, 21 + dy, 1, '#8a8278'); Ln(15 + dx, 21.4 + dy, 19 + dx, 22.6 + dy, 1.1, '#a49c90'); }
      }
      break;
    }
    case 'qjar': { // 319차 입구가 넓은 유리병: 밀랍으로 막은 뚜껑 · 겹겹의 바랜 사진
      E(16, 29, 9, 1.8, 'rgba(20,30,40,0.3)'); P([[8, 11], [24, 11], [25.4, 15], [25.4, 26], [23, 29], [9, 29], [6.6, 26], [6.6, 15]], 'rgba(176,214,220,0.62)');
      for (const [x, y, w, h, c] of [[9, 17, 8, 10, '#e8dcc0'], [14, 15, 8.4, 11, '#f4ead2'], [11, 19, 9, 8.6, '#dccaa4']] as const) { R(x, y, w, h, c); R(x + 1, y + 1, w - 2, h - 3.4, '#8a745a'); E(x + w / 2, y + 3.4, 1.7, 1.9, '#e2c4a2'); R(x + w / 2 - 2.4, y + 5, 4.8, h - 7.6, '#5a7480'); }
      Ln(8.4, 14, 8.4, 26, 1.3, 'rgba(255,255,255,0.75)'); Ln(23.6, 15, 23.6, 25, 0.8, 'rgba(255,255,255,0.4)'); R(7.4, 5.6, 17.2, 5.4, '#8a5a2c'); R(7.4, 5.6, 17.2, 1.8, '#b8803e'); P([[7, 10.4], [25, 10.4], [24.2, 12.6], [21, 11.8], [19, 14], [16, 11.8], [12, 13.2], [9, 11.8]], '#c8902e');
      break;
    }
    case 'qtsack': { // 312차 젖은 공구 자루: 물이 떨어지는 마대 · 두 번 감은 노끈 · 삐져나온 톱자루
      E(16, 28, 11, 2.6, 'rgba(40,60,70,0.4)'); Ln(20, 9, 26, 2, 3, '#7a4a26'); Ln(20, 9, 25, 3, 1, '#b07a44'); E(16, 20, 11, 8.6, '#4a3e2c'); E(15.4, 19.4, 10.4, 8, '#746246'); E(12, 17, 5, 4, '#8e7a58'); P([[11, 12], [21, 12], [24, 5], [18, 8], [14, 4], [8, 6]], '#746246'); R(10, 11, 12, 1, '#d8c08a'); R(10, 13, 12, 1, '#c2a870');
      Ln(12, 17, 14, 26, 1, '#5a4c36'); Ln(20, 16, 18, 26, 1, '#5a4c36'); R(8, 22, 1, 3, '#a8c4d0'); R(22, 24, 1, 3, '#a8c4d0'); R(15, 27, 1, 2, '#a8c4d0');
      break;
    }
    case 'qchoco': // 초코파이: 둥근 초콜릿 과자 · 한입 자리의 마시멜로
      E(16, 21, 12, 6, '#2e1810'); E(16, 17, 12, 7, '#4a2818'); E(15, 15, 9, 4.4, '#6a3c26'); E(12, 13.6, 3, 1.4, '#94603e'); g.globalCompositeOperation = 'destination-out'; E(27, 14, 4.6, 5, '#000'); g.globalCompositeOperation = 'source-over';
      R(21, 18, 5, 2, '#f8f0e0'); R(22, 17, 3, 1, '#d8a860'); R(22, 20, 4, 1, '#d8a860'); R(6, 26, 1, 1, '#4a2818'); R(27, 26, 2, 1, '#4a2818');
      break;
    case 'qcandy': // 사탕봉지: 속이 비치는 봉지 · 알록달록한 사탕 · 묶은 리본
      P([[10, 10], [22, 10], [27, 28], [5, 28]], '#dbe8ee'); P([[9, 3], [23, 3], [20, 9], [12, 9]], '#eaf4f8'); R(11, 9, 10, 2, '#d8485a'); E(9, 10, 2.4, 1.8, '#d8485a'); E(23, 10, 2.4, 1.8, '#d8485a');
      for (const [x, y, col] of [[10, 24, '#e84a5a'], [15, 25, '#f2c43a'], [21, 24, '#5ab86a'], [12, 19, '#5a9ae0'], [18, 19, '#ee8ab8'], [15, 15, '#f28a3a'], [22, 20, '#9a6ad8']] as const) { E(x, y, 2.6, 2.4, col); R(x - 1, y - 1, 1, 1, '#ffffff'); }
      break;
    case 'qhalf': // 반쪽 빵: 뜯어 낸 자리의 흰 속살
      E(14, 19, 11, 8, '#8a5426'); E(14, 17, 10.6, 7.4, '#c08040'); E(12, 14, 7, 3.2, '#dca25e'); Ln(8, 14, 11, 19, 1, '#8a5426'); Ln(13, 12, 15, 17, 1, '#8a5426');
      P([[19, 9], [25, 12], [23, 16], [26, 19], [23, 22], [25, 26], [18, 26]], '#f2e2c0'); R(21, 14, 1, 1, '#cfae7a'); R(22, 19, 1, 2, '#cfae7a'); R(20, 23, 2, 1, '#cfae7a'); R(27, 27, 2, 1, '#e2c892'); R(29, 23, 1, 1, '#e2c892');
      break;
    case 'qsack': // 노전 100억 자루: 터질 듯한 자루 · 삐져나온 돈다발 · 붉은 끈
      E(16, 21, 12, 9, '#6a5236'); E(16, 20, 11.4, 8.4, '#957248'); E(12, 17, 5, 3.6, '#b48e5c'); P([[11, 12], [21, 12], [24, 4], [8, 4]], '#957248'); R(10, 11, 12, 2, '#a82420');
      P([[10, 6], [15, 2], [17, 8]], '#d8c890'); P([[17, 7], [22, 2], [23, 7]], '#e6d8a4'); R(12, 5, 2, 1, '#7a4a30'); R(20, 4, 2, 1, '#7a4a30'); R(13, 19, 7, 1, '#3a2614'); R(13, 22, 7, 1, '#3a2614'); R(16, 17, 1, 8, '#3a2614');
      break;
    case 'qegg': // 모이의 계란 두 알: 지푸라기 위
      for (let k = 0; k < 9; k++) Ln(4 + k * 2.6, 27 - (k % 3), 9 + k * 2.4, 24 + (k % 4), 1, k % 2 ? '#d8b04a' : '#a87a26');
      E(11, 18, 5.6, 7.2, '#e6c09a'); E(10, 16, 2.6, 3.4, '#fbe6cc'); E(21, 19, 5.6, 7, '#f0d2b0'); E(20, 17, 2.6, 3.2, '#fff4e2'); R(13, 21, 1, 1, '#b88a62'); R(23, 23, 1, 1, '#b88a62');
      break;
    case 'qpill': // 하얀 알약: 가운데 금이 그어진 둥근 알 하나 · 흐린 빛
      g.globalAlpha = 0.25; E(16, 16, 13, 13, '#f4f8ff'); g.globalAlpha = 1; E(16, 18, 8.4, 6.6, '#aeb6c2'); E(16, 16, 8.4, 6.6, '#eef1f6'); E(14, 14, 4, 2.4, '#ffffff'); R(10, 16, 12, 1, '#b4bcc8'); R(10, 17, 12, 1, '#ffffff');
      break;
    case 'qwater': // 18.9kg 생수통: 푸른 큰 통 · 골이 진 몸 · 파란 마개
      R(12, 2, 8, 3, '#2a5ab0'); R(13, 5, 6, 3, '#a8d4f0'); P([[13, 8], [19, 8], [26, 12], [26, 29], [6, 29], [6, 12]], '#7ab8e4'); P([[8, 13], [12, 10], [12, 28], [8, 28]], '#c4e6fa'); R(6, 16, 20, 1, '#4a86c0'); R(6, 21, 20, 1, '#4a86c0'); R(6, 26, 20, 1, '#4a86c0'); R(23, 12, 2, 16, '#5a98d0');
      E(19, 19, 1.2, 1.2, '#e6f6ff'); E(17, 24, 0.9, 0.9, '#e6f6ff');
      break;
    // ── 88차: 같은 그림을 빌려 쓰던 물건들에 제 그림 (모든 물건이 한눈에 다르게) ──
    case 'jjajang': // 짜장면: 흰 그릇 · 노란 면 · 검은 춘장 · 오이채
      E(16, 20, 13, 7, '#efe9dc'); E(16, 19, 10, 5, '#f2d88a');
      for (let k = 0; k < 5; k++) R(9 + k * 3, 16, 1, 5, '#fbf0c0');
      E(17, 18, 7, 3.5, '#2e1e12'); E(17, 17.5, 5, 2.2, '#4a3020'); R(14, 17, 1, 1, '#7a5432'); R(19, 18, 1, 1, '#7a5432');
      R(12, 15, 4, 1, '#7ac05a'); R(18, 14, 4, 1, '#5aa04a'); R(16, 15, 2, 1, '#8ad06a');
      break;
    case 'jjamppong': // 짬뽕: 검은 그릇 · 새빨간 국물 · 홍합 · 오징어 고리
      E(16, 20, 13, 7, '#2a2422'); E(16, 19, 10, 5, '#b82418'); E(16, 18.5, 8, 3.5, '#d83a22');
      for (const [x, y] of [[11, 18], [21, 19]] as const) { E(x, y, 2.6, 1.6, '#1a1a22'); E(x, y, 1.3, 0.8, '#e8a05a'); }
      R(15, 16, 3, 1, '#f4f0e6'); R(15, 18, 3, 1, '#f4f0e6'); R(15, 16, 1, 3, '#f4f0e6'); R(17, 16, 1, 3, '#f4f0e6');
      R(13, 21, 1, 1, '#6a0c0c'); R(19, 16, 1, 1, '#6a0c0c'); R(18, 21, 2, 1, '#5aa04a');
      break;
    case 'ramyeon': // 라면: 손잡이 달린 노란 양은 냄비 · 빨간 국물 · 꼬불 면 · 달걀
      R(2, 15, 4, 2, '#a8781e'); R(26, 15, 4, 2, '#a8781e');
      P([[5, 13], [27, 13], [25, 27], [7, 27]], '#d9a83a'); R(8, 16, 1, 9, '#f0cc6a'); R(23, 15, 2, 11, '#b8862e');
      R(10, 21, 2, 1, '#b8862e'); R(18, 24, 3, 1, '#b8862e');
      E(16, 14, 10, 2.6, '#c83a1e'); for (let k = 0; k < 5; k++) R(9 + k * 3, 13 + (k % 2), 2, 1, '#f6e6a0');
      E(19, 13.6, 2.2, 1.2, '#fbfaf4'); E(19, 13.6, 1, 0.6, '#f2b22a'); R(5, 12, 22, 1, '#f0cc6a');
      break;
    case 'gukbap': // 돼지국밥: 검은 뚝배기 · 뽀얀 국물 · 돼지고기 · 파 · 김
      E(16, 22, 12, 6, '#2a201c'); R(4, 14, 24, 8, '#2a201c'); R(4, 14, 24, 1, '#4a3a32');
      E(16, 14, 12, 4, '#3a2c26'); E(16, 14, 10, 3, '#efe6d4');
      R(10, 13, 4, 2, '#d8b0a0'); R(17, 14, 4, 2, '#d8b0a0'); R(14, 12, 2, 1, '#5aa04a'); R(21, 13, 2, 1, '#5aa04a'); R(12, 15, 1, 1, '#5aa04a');
      R(12, 6, 1, 4, '#e8e4dc'); R(19, 5, 1, 4, '#e8e4dc'); R(13, 5, 1, 1, '#e8e4dc'); R(20, 4, 1, 1, '#e8e4dc');
      break;
    case 'naengmyeon': // 냉면: 스테인리스 그릇 · 맑은 육수 · 메밀면 · 삶은 달걀 반 · 얼음
      E(16, 20, 13, 7, '#8a929a'); E(16, 19, 11, 5.5, '#dde3e8'); E(16, 19, 9, 4.5, '#c4d6d0');
      for (let k = 0; k < 6; k++) R(9 + k * 2, 17 + (k % 2), 1, 4, '#6a4a3a');
      E(16, 16, 3, 2, '#fbfaf4'); E(16, 16, 1.4, 1, '#f2c22a');
      R(11, 15, 3, 1, '#6ab04a'); R(20, 16, 3, 1, '#f4ecc8'); R(21, 19, 2, 2, '#f4fafd'); R(10, 20, 2, 2, '#f4fafd');
      break;
    case 'samgyeop': // 삼겹살: 둥근 불판 · 비계 층이 진 세 줄 · 상추 · 마늘
      E(16, 20, 14, 8, '#26262a'); E(16, 19, 12, 6, '#3a3a40');
      for (let y = 15; y < 24; y += 2) R(6, y, 20, 1, '#4a4a52');
      for (let k = 0; k < 3; k++) { const x = 8 + k * 5; P([[x, 14], [x + 4, 14], [x + 3, 24], [x - 1, 24]], '#e8a08a'); R(x + 1, 14, 1, 10, '#fbeee4'); R(x, 18, 4, 1, '#8a4a2a'); R(x, 21, 3, 1, '#8a4a2a'); }
      E(25, 16, 4, 3, '#5aa04a'); E(25, 16, 2, 1.5, '#8ad06a'); E(24, 22, 1.6, 1.1, '#f4f0e0');
      break;
    case 'sundae': // 순대: 흰 접시 · 검붉은 순대 토막 · 간 · 소금
      E(16, 20, 14, 8, '#efe9dc'); E(16, 19, 11, 6, '#f8f4ea');
      for (const [x, y] of [[10, 18], [15, 16], [20, 18], [15, 21]] as const) { E(x, y, 3.2, 2.6, '#3a2026'); E(x, y, 2.2, 1.7, '#5a3a42'); R(x - 1, y, 1, 1, '#c8b8a8'); R(x + 1, y - 1, 1, 1, '#8a6a6a'); }
      R(22, 21, 4, 2, '#6a2a22'); E(8, 22, 2, 1.5, '#d8d0c4'); R(8, 21, 1, 1, '#fbfaf8');
      break;
    case 'gimbap': // 김밥: 접시 위 동그란 토막 넷 (김 · 밥 · 단무지 · 당근 · 시금치 · 햄)
      E(16, 21, 14, 7, '#efe9dc');
      for (let k = 0; k < 4; k++) { const x = 8 + k * 5.4, y = 18 - (k % 2); E(x, y, 2.9, 2.9, '#1c2a1c'); E(x, y, 2.1, 2.1, '#f6f2ea'); R(Math.round(x) - 1, y - 1, 1, 1, '#f2c22a'); R(Math.round(x), y - 1, 1, 1, '#e8743a'); R(Math.round(x) - 1, y, 1, 1, '#5aa04a'); R(Math.round(x), y, 1, 1, '#c8403a'); }
      break;
    case 'samgak': // 삼각김밥: 흰 세모 · 아래 김 · 가운데 빨간 뜯는 띠
      P([[16, 4], [29, 27], [3, 27]], '#f6f2ea'); R(9, 20, 14, 7, '#1c2a1c'); R(6, 25, 20, 2, '#1c2a1c');
      R(15, 7, 2, 20, '#d8352a'); R(15, 7, 2, 1, '#f08a6a'); R(10, 12, 1, 6, '#ffffff');
      break;
    case 'bananamilk': // 바나나우유: 박공 지붕 모양 노란 우유갑 · 바나나 그림
      P([[9, 9], [16, 3], [23, 9]], '#e0c462'); R(15, 2, 2, 2, '#c8ac50');
      R(9, 9, 14, 20, '#f6e08a'); R(9, 9, 3, 20, '#fbeeb0'); R(20, 9, 3, 20, '#d8c060');
      R(10, 12, 12, 3, '#5a8ac8'); R(10, 12, 12, 1, '#8ab0e0');
      P([[11, 21], [14, 24], [19, 24], [22, 19], [19, 22], [14, 22]], '#f2c22a'); R(21, 18, 1, 2, '#6a4a1a'); R(13, 22, 4, 1, '#fbe07a');
      break;
    // ── 113차 홍콩 음식 ──
    case 'wonton': // 완탕면: 파란 무늬 흰 그릇 · 맑은 국물 · 가는 노란 면 · 새우 비치는 완탕 셋 · 부추
      E(16, 20, 13, 7, '#f2eee4'); for (let k = 0; k < 6; k++) R(6 + k * 4, 24, 2, 1, '#3a6ab0');
      E(16, 18.5, 10.5, 4.8, '#e8c878'); E(16, 18, 9, 4, '#f0d48a');
      for (let k = 0; k < 6; k++) R(8 + k * 3, 16 + (k % 2), 1, 5, '#f8e8a0');
      for (const [x, y] of [[11, 17], [16, 19], [21, 17]] as const) { E(x, y, 3, 2.3, '#f6f0e4'); E(x, y - 0.4, 1.6, 1, '#f2a090'); R(x - 2, y + 1, 1, 1, '#e0d6c4'); }
      R(13, 15, 3, 1, '#4a9a3a'); R(19, 15, 2, 1, '#5aaa4a'); R(17, 21, 2, 1, '#4a9a3a');
      break;
    case 'charsiu': // 차슈 덮밥: 흰 접시 · 밥 · 가장자리가 그을린 붉은 차슈 다섯 · 윤기 · 데친 초이삼
      E(16, 21, 14, 7, '#efe9dc'); E(15, 19, 10, 5, '#f8f6f0');
      for (let k = 0; k < 5; k++) { const x = 7 + k * 3.6; P([[x, 15], [x + 4, 14], [x + 5, 19], [x + 1, 20]], '#b8302a'); R(Math.round(x) + 1, 15, 3, 1, '#5a1010'); R(Math.round(x) + 2, 17, 1, 1, '#e8705a'); }
      R(10, 16, 1, 1, '#ffd0a0'); R(18, 15, 1, 1, '#ffd0a0');
      P([[21, 21], [28, 19], [28, 22], [22, 24]], '#3a8a2a'); R(24, 20, 3, 1, '#6ac04a');
      break;
    case 'cartnoodle': // 수레 국수: 멜라민 그릇 · 갈색 국물 · 어묵 공 · 무 · 돼지 껍데기 · 굵은 면
      E(16, 20, 13, 7, '#d8e4ea'); E(16, 19, 10.5, 5, '#8a5a30'); E(16, 18.5, 9, 4, '#a06a3a');
      for (let k = 0; k < 4; k++) R(8 + k * 4, 17, 2, 4, '#f2d890');
      E(11, 17, 2, 2, '#f2e2c0'); E(20, 19, 2, 2, '#f2e2c0'); R(14, 15, 4, 3, '#e8d8b8'); R(14, 15, 4, 1, '#f8eed8');
      P([[18, 15], [23, 15], [22, 17], [18, 17]], '#c88a5a'); R(19, 16, 3, 1, '#e8b080');
      R(12, 21, 2, 1, '#5aa04a');
      break;
    // ── 164차 파리 ──
    case 'croquemonsieur': // 크로크무슈: 흰 접시 · 노릇한 식빵 두 장 사이 분홍 햄 · 위에 녹아 그을린 치즈
      E(16, 23, 14, 5, '#f2eee6'); E(16, 22.5, 11, 3.5, '#e4ded2');
      P([[6, 19], [22, 15], [27, 19], [11, 23]], '#c8862a'); P([[6, 17], [22, 13], [27, 17], [11, 21]], '#e88a8a'); P([[6, 15], [22, 11], [27, 15], [11, 19]], '#d89a44');
      P([[7, 14], [22, 10], [26, 13.5], [11, 18]], '#f2c860');
      for (const [x, y] of [[10, 15], [14, 14], [18, 13], [21, 12], [15, 16], [20, 14]] as const) R(x, y, 2, 1, '#b8782a');
      R(9, 18, 2, 1, '#f6e8a0');
      break;
    case 'onionsoup': // 양파 수프: 갈색 질그릇 · 그 위를 덮고 흘러내린 노릇한 치즈 · 그을린 점 · 빵 조각 끝
      E(16, 22, 12, 6, '#5a3a24'); R(4, 17, 24, 5, '#6a4630'); E(16, 17, 12, 4, '#7a5438');
      E(16, 15.5, 11, 4, '#e8b048'); E(15, 14.8, 8, 2.6, '#f4d070');
      for (const x of [6, 12, 21, 25]) R(x, 17, 2, 3 + (x % 3), '#e8b048');
      for (const [x, y] of [[11, 14], [16, 13], [20, 15], [14, 16]] as const) R(x, y, 2, 1, '#a8682a');
      R(19, 12, 4, 2, '#c88a3a');
      break;
    case 'steakfrites': // 스테이크 프리트: 접시 · 그릴 자국 난 스테이크 · 허브 버터 · 노란 감자튀김 다발
      E(16, 21, 14, 6, '#f2eee6'); E(16, 20.5, 11, 4, '#e4ded2');
      E(12, 19, 8, 4.5, '#6a3420'); E(12, 18.2, 7, 3.4, '#8a4428'); for (let k = 0; k < 3; k++) R(7 + k * 3.4, 16 + k * 0.4, 4, 1, '#4a2014');
      E(12, 17, 2, 1.2, '#f2e070'); R(11, 16, 1, 1, '#5aa04a');
      for (let k = 0; k < 7; k++) R(19 + (k % 4) * 2, 13 + (k % 3), 1.5, 7 - (k % 3), k % 2 ? '#f2c840' : '#e8b030');
      break;
    case 'quiche': // 키슈 로렌: 세모 조각 · 주름진 껍질 · 노란 속 · 베이컨 점
      P([[4, 22], [26, 14], [28, 24], [8, 26]], '#c8862a'); P([[6, 21], [25, 14.5], [26.5, 22], [9, 24]], '#f2d870');
      P([[4, 22], [26, 14], [26, 12.5], [4, 20.5]], '#d89a44');
      for (const [x, y] of [[11, 21], [16, 19], [21, 18], [14, 22], [20, 21]] as const) R(x, y, 2, 1, '#c86a5a');
      R(8, 22, 4, 1, '#fbe890');
      break;
    case 'jambonbeurre': // 잠봉뵈르: 비스듬한 바게트 · 칼집 · 사이로 보이는 분홍 햄과 노란 버터
      Ln(4, 24, 27, 9, 7, '#c8862a'); Ln(5, 22, 26, 8, 4, '#e0a450');
      for (let k = 0; k < 4; k++) Ln(8 + k * 5, 19 - k * 3.2, 10 + k * 5, 17 - k * 3.2, 1, '#9a5a1e');
      Ln(6, 26, 26, 13, 2, '#e88a9a'); Ln(7, 27, 25, 15, 1, '#f6e290');
      break;
    case 'painchoc': // 팽 오 쇼콜라: 겹겹이 구운 네모 빵 · 양 끝으로 비죽 나온 초콜릿 두 줄
      P([[5, 14], [25, 11], [28, 19], [8, 23]], '#c8782a'); P([[6, 13], [24, 10.5], [26, 16], [7, 19]], '#e0a048');
      for (let k = 0; k < 3; k++) Ln(7 + k * 1, 15 + k * 2, 25 + k * 0.6, 12 + k * 2, 1, '#b8682a');
      R(3, 16, 3, 2, '#4a2a18'); R(3, 19, 3, 2, '#4a2a18'); R(27, 13, 3, 2, '#4a2a18'); R(27, 16, 3, 2, '#4a2a18');
      R(10, 12, 6, 1, '#f2c870');
      break;
    case 'crepe': // 크레프: 종이에 싼 세모 크레프 · 갈색 점 · 초콜릿 줄
      P([[6, 6], [26, 10], [14, 28]], '#f2e2b0'); P([[8, 8], [24, 11], [14, 25]], '#e8c47a');
      for (const [x, y] of [[12, 11], [18, 13], [15, 17], [11, 15], [19, 10]] as const) R(x, y, 2, 1, '#b8823a');
      Ln(9, 10, 22, 13, 1, '#4a2a18'); Ln(11, 13, 20, 16, 1, '#4a2a18');
      P([[10, 20], [20, 22], [14, 28]], '#f6f2ea'); R(13, 22, 3, 1, '#c8c2b6');
      break;
    case 'macaron': // 마카롱: 분홍 · 연두 · 보라 셋을 쌓은 모양 (껍질 둘 사이 크림)
      for (const [y, c1, c2] of [[22, '#e8a0b4', '#f6d6de'], [15, '#a8d080', '#e8f2d8'], [8, '#b8a0d8', '#ece2f6']] as const) {
        E(16, y + 2, 9, 3, c1); R(7, y - 0.5, 18, 2, c2); E(16, y - 1, 9, 3, c1); E(14, y - 2, 4, 1, '#ffffff');
      }
      break;
    case 'cafecreme': // 카페 크렘: 받침 위 흰 잔 · 크림빛 커피 · 거품 하트
      E(16, 25, 13, 4, '#f2eee4'); E(16, 24.5, 10, 3, '#e2ddd0');
      P([[8, 13], [24, 13], [22, 24], [10, 24]], '#f6f2ea'); R(8, 13, 3, 11, '#ffffff'); R(21, 14, 2, 10, '#dcd6ca');
      E(16, 13, 8, 2.4, '#c89a62'); E(16, 12.8, 5, 1.4, '#f2e2c4'); R(15, 12, 2, 1, '#c89a62');
      R(24, 16, 3, 1, '#f6f2ea'); R(26, 16, 1, 5, '#f6f2ea'); R(24, 20, 3, 1, '#f6f2ea');
      break;
    case 'congee': // 피단 죽: 흰 그릇 · 뽀얀 죽 · 검푸른 피단 조각 · 생강채 · 파
      E(16, 20, 13, 7, '#f2eee4'); E(16, 18.5, 10.5, 5, '#f6f2e6'); E(16, 18, 8, 3.5, '#fbf8f0');
      for (const [x, y] of [[12, 17], [18, 18], [15, 20]] as const) { P([[x, y], [x + 3, y - 1], [x + 3, y + 1]], '#2a3a32'); R(x + 1, y, 1, 1, '#6a7a4a'); }
      R(20, 16, 3, 1, '#f2d060'); R(10, 19, 2, 1, '#f2d060'); R(14, 15, 2, 1, '#5aa04a'); R(19, 20, 1, 1, '#5aa04a');
      break;
    case 'hkmilktea': // 홍콩 밀크티: 두꺼운 흰 찻잔과 받침 · 진한 밀크티 색
      E(16, 25, 12, 4, '#f2eee4'); E(16, 24.5, 10, 3, '#e2ddd0');
      P([[8, 12], [24, 12], [22, 24], [10, 24]], '#f6f2ea'); R(8, 12, 3, 12, '#ffffff'); R(21, 13, 2, 11, '#dcd6ca');
      E(16, 12, 8, 2.2, '#b07a48'); E(15, 11.6, 4, 0.9, '#c89460');
      R(24, 15, 3, 1, '#f6f2ea'); R(26, 15, 1, 5, '#f6f2ea'); R(24, 19, 3, 1, '#f6f2ea');
      break;
    case 'lemontea': // 레몬 아이스티: 키 큰 유리잔 · 호박색 차 · 레몬 조각 · 얼음 · 빨대
      P([[10, 6], [22, 6], [21, 28], [11, 28]], '#e8f0f4'); P([[11, 10], [21, 10], [20.5, 27], [11.5, 27]], '#c8782a');
      R(12, 10, 2, 17, '#e0a050'); R(13, 12, 4, 3, '#f2e8d8'); R(16, 18, 3, 3, '#f2e8d8');
      E(16, 14, 4, 2, '#f2e040'); E(16, 14, 2.6, 1.2, '#fbf6c0'); E(14, 22, 3, 1.5, '#f2e040');
      R(19, 2, 1, 12, '#e8402a'); R(19, 2, 3, 1, '#e8402a');
      break;
    case 'eggtart': // 에그타르트: 주름진 금빛 껍질 · 반짝이는 노른자 빛 커스터드
      E(16, 19, 12, 7, '#c88a3a'); for (let k = 0; k < 10; k++) R(5 + k * 2.4, 21 + (k % 2), 1, 2, '#a86a28');
      E(16, 17.5, 10, 5.4, '#e0a850'); E(16, 17, 8, 4, '#f6d040'); E(14, 16, 3, 1.4, '#fbe890'); R(19, 18, 2, 1, '#e8b020');
      break;
    case 'polobun': // 버터 파인애플번: 갈라진 금빛 윗면 · 사이에 낀 버터 한 장
      E(16, 19, 12, 8, '#c8862a'); E(16, 17, 11, 6.5, '#e8b050');
      for (let k = 0; k < 4; k++) { R(8 + k * 4, 13 + (k % 2), 1, 7, '#c8862a'); R(7, 14 + k * 2.4, 18, 1, '#c8862a'); }
      R(9, 21, 15, 3, '#f8e890'); R(9, 21, 15, 1, '#fff6c0');
      break;
    case 'fishball': // 카레 어묵 꼬치: 대나무 꼬치에 주황빛 어묵 공 다섯 · 카레 자국
      R(4, 26, 25, 1, '#c8a060'); P([[3, 27], [6, 25], [6, 27]], '#b08848');
      for (let k = 0; k < 5; k++) { const x = 8 + k * 4.4, y = 24 - k * 3.6; E(x, y, 3, 3, '#e8a040'); E(x - 1, y - 1, 1.2, 1, '#f8d080'); R(Math.round(x) + 1, Math.round(y) + 1, 1, 1, '#b86a1a'); }
      break;
    case 'eggwaffle': // 계란 와플: 동그란 거품이 줄지은 금빛 판을 종이에 말아 쥔 모양
      P([[8, 28], [24, 28], [20, 18], [12, 18]], '#f2ece0'); R(12, 24, 9, 1, '#d8d0c0');
      for (let r = 0; r < 3; r++) for (let c = 0; c < 4 - (r === 2 ? 1 : 0); c++) { const x = 10 + c * 4 + (r % 2) * 2, y = 6 + r * 4; E(x, y, 2.2, 2.2, '#e8b040'); R(x - 1, y - 1, 1, 1, '#fbe090'); }
      P([[8, 18], [24, 18], [23, 15], [9, 15]], '#d8982a');
      break;
    case 'lottobundle': // 꽝 복권 다발: 부채처럼 겹친 복권 석 장 · 가운데 고무줄 · 빨간 ×
      P([[4, 12], [24, 8], [26, 16], [6, 20]], '#e8dcc0'); P([[6, 15], [27, 12], [28, 20], [7, 23]], '#f0d8e2'); P([[5, 18], [27, 17], [27, 26], [5, 27]], '#f6f2e6');
      for (let i = 0; i < 5; i++) { R(8 + i * 3, 20, 1, 1, '#8a7a6a'); R(8 + i * 3, 23, 1, 1, '#8a7a6a'); }
      Ln(19, 19, 23, 24, 1, '#c8302a'); Ln(19, 24, 23, 19, 1, '#c8302a');
      P([[12, 9], [15, 8], [15, 27], [12, 27]], '#b8742a'); R(12, 13, 3, 1, '#d8944a');
      break;
    case 'twinshard': // 쌍생자의 파편: 거울처럼 마주 선 두 수정 조각 · 금실 하나로 이어짐
      P([[7, 27], [10, 5], [14, 25]], '#c4bcec'); P([[10, 5], [14, 25], [12, 27]], '#8a80c8'); R(9, 10, 1, 11, '#f4f2ff');
      P([[25, 27], [22, 5], [18, 25]], '#c4bcec'); P([[22, 5], [18, 25], [20, 27]], '#8a80c8'); R(22, 10, 1, 11, '#f4f2ff');
      R(13, 15, 6, 1, '#e8c860'); R(15, 14, 2, 3, '#fff4c8');
      break;
    case 'blackantler': // 검은 뿔: 갈래진 검은 사슴뿔 · 밑동 고리
      Ln(8, 28, 14, 14, 3, '#1c1a1e'); Ln(14, 14, 12, 3, 2, '#1c1a1e'); Ln(14, 15, 23, 7, 2, '#1c1a1e'); Ln(18, 11, 27, 12, 2, '#1c1a1e'); Ln(12, 9, 6, 5, 2, '#1c1a1e');
      Ln(9, 26, 13, 16, 1, '#4e4a54'); Ln(15, 14, 21, 9, 1, '#4e4a54'); E(8, 27, 3.4, 2.2, '#3a3236'); R(6, 26, 2, 1, '#5a5058');
      break;
    case 'stilledhand': // 정지된 초침: 금빛 초침 · 검은 균형추 · 빨간 끝 · 서리 낀 자국
      Ln(5, 27, 25, 6, 2, '#c8b07a'); Ln(6, 26, 25, 6, 1, '#f4e6c0'); E(10, 22, 3.2, 3.2, '#2e2626'); E(10, 22, 1.5, 1.5, '#d8b860');
      P([[23, 6], [28, 3], [26, 9]], '#c8302a'); R(4, 27, 3, 2, '#c8b07a');
      for (const [x, y] of [[17, 13], [20, 11], [15, 17]] as const) R(x, y, 1, 1, '#e4f2ff');
      break;
    case 'rotcore': // 부식의 핵: 썩어 들어가는 누런 구슬 · 검푸른 반점 · 떠도는 포자
      E(16, 17, 9, 9, '#4e4220'); E(15, 16, 7.5, 7.5, '#7a6a2a'); E(13, 13, 3, 2.4, '#a8984a');
      E(19, 20, 2.2, 1.6, '#2e3a16'); E(11, 19, 1.6, 1.6, '#2e3a16'); E(18, 12, 1.2, 1, '#2e3a16'); R(17, 25, 1, 4, '#5a6a22');
      for (const [x, y] of [[5, 8], [26, 9], [27, 22], [4, 22], [23, 4]] as const) R(x, y, 1, 1, '#b8d070');
      break;
    case 'abysscore': // 심연의 핵: 빛을 삼키는 검은 구슬 · 보랏빛 테 · 가운데 작은 별
      E(16, 16, 10.5, 10.5, '#4a2a8a'); E(16, 16, 9, 9, '#0e0a18'); E(16, 16, 5.5, 5.5, '#1e1430'); E(16, 16, 2.2, 2.2, '#9a6aff'); R(16, 13, 1, 7, '#c8a8ff'); R(13, 16, 7, 1, '#c8a8ff');
      E(12, 11, 2.2, 1.2, '#3e3260');
      for (const [x, y] of [[3, 6], [28, 26], [27, 4], [4, 27]] as const) R(x, y, 1, 1, '#9a6aff');
      break;
    case 'energydrink': // 154차 에너지 드링크: 가는 캔 · 검정 바탕에 번개
      R(11, 3, 10, 2, '#c8c8c0'); R(10, 5, 12, 23, '#1e2a3a'); R(10, 5, 3, 23, '#2e4058'); R(19, 5, 3, 23, '#121a26');
      P([[17, 8], [12, 17], [16, 17], [14, 25], [20, 14], [16, 14]], '#f2d23a'); R(11, 27, 10, 2, '#8a8a84');
      break;
    case 'stimpill': // 154차 각성제: 주황 띠 상자 · 노란 알약 줄
      R(5, 9, 22, 15, '#e8e4dc'); R(5, 9, 22, 4, '#e0782a'); R(5, 9, 22, 1, '#f4a45a');
      for (let x = 0; x < 4; x++) E(9 + x * 5, 18, 2, 2, '#f2d23a');
      R(5, 23, 22, 1, '#9a948a');
      break;
    case 'cola':
      R(10, 5, 12, 2, '#b9b9b4'); R(9, 7, 14, 21, '#8e1f1c'); R(9, 7, 3, 21, '#b8322c'); R(20, 7, 3, 21, '#5e1412');
      R(9, 13, 14, 6, '#2a1210'); R(12, 15, 8, 2, '#d8d2c4'); R(10, 27, 12, 2, '#9a9a94'); R(13, 4, 6, 1, '#d6d6d0');
      break;
    case 'chips': case 'bulgogichips': { // 88차: 불고기맛은 검붉은 봉지에 양념 고기 · 깨
      const bb = key === 'bulgogichips';
      P([[8, 6], [24, 6], [25, 27], [7, 27]], bb ? '#7a241a' : '#d99a2b');
      for (let x = 8; x < 25; x += 2) { R(x, 4, 1, 3, '#c9c4b4'); R(x, 27, 1, 3, '#c9c4b4'); }
      R(8, 5, 17, 2, '#e8e2d0'); R(7, 26, 18, 2, '#e8e2d0'); R(9, 8, 3, 18, bb ? '#9a3424' : '#f2c25a');
      if (bb) { E(16, 19, 6, 3.5, '#5a2e1a'); R(12, 18, 8, 1, '#8a4a2a'); R(13, 20, 6, 1, '#3e1e10'); R(14, 17, 1, 1, '#f4ecd0'); R(19, 20, 1, 1, '#f4ecd0'); R(12, 20, 1, 1, '#f4ecd0'); R(18, 15, 3, 1, '#5aa04a'); R(10, 10, 12, 3, '#f2c22a'); }
      else { E(16, 18, 5, 4, '#f6dd8a'); E(16, 18, 3, 2, '#e9c463'); R(10, 10, 12, 3, '#8a2e1e'); }
      break;
    }
    case 'pfeed_seeds': { // 127차 해바라기씨 과자: 붉은 베개 봉지 · 위 아래 톱니 · 노란 해바라기 한 송이 · 흰 띠 위 줄무늬 씨앗 셋
      P([[7, 6], [25, 6], [26, 27], [6, 27]], '#c8302a');
      for (let x = 7; x < 26; x += 2) { R(x, 4, 1, 3, '#a8221e'); R(x, 27, 1, 3, '#a8221e'); }
      R(7, 5, 19, 2, '#e85a44'); R(6, 26, 20, 2, '#8a1a16');
      for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2; E(16 + Math.cos(a) * 4.6, 12.5 + Math.sin(a) * 4.6, 2.1, 2.1, k % 2 ? '#ffd83a' : '#f6b41a'); }
      E(16, 12.5, 3.2, 3.2, '#4a2a12'); E(16, 12.5, 2, 2, '#6a4020'); R(15, 11, 1, 1, '#2e1a0c'); R(17, 13, 1, 1, '#2e1a0c'); R(16, 12, 1, 1, '#8a5a2a');
      R(6, 20, 20, 5, '#f4efe2'); R(6, 20, 20, 1, '#ffffff');
      for (const [x, y] of [[9, 21], [14, 22], [19, 21]] as const) { R(x, y, 3, 2, '#1e1a18'); R(x + 1, y, 1, 2, '#efe8d8'); }
      R(8, 8, 2, 10, '#e05a48');
      break;
    }
    case 'pfeed_potato': { // 127차 고구마: 비스듬한 자줏빛 덩이 · 끝의 실뿌리 · 한쪽이 갈라져 노란 속살
      for (let k = 0; k <= 16; k++) { const q = k / 16, x = 6 + q * 20, y = 24 - q * 15, r = 2.2 + Math.sin(q * Math.PI) * 4.6; E(x, y, r, r * 0.92, '#8a2c48'); }
      for (let k = 2; k <= 14; k++) { const q = k / 16, x = 6 + q * 20, y = 24 - q * 15, r = Math.sin(q * Math.PI) * 2.4; E(x - 1.2, y - 1.4, r, r * 0.6, '#a8486a'); }
      R(26, 7, 2, 1, '#6a1e34'); R(28, 6, 2, 1, '#8a5a3a'); R(30, 5, 1, 1, '#8a5a3a'); R(4, 25, 2, 1, '#6a1e34'); R(2, 26, 2, 1, '#8a5a3a');
      E(17, 14, 4, 2.6, '#f2c84a'); E(17, 14, 2.6, 1.5, '#f8dc78'); R(15, 13, 1, 1, '#fff0b0');
      R(10, 20, 2, 1, '#5e1a30'); R(21, 11, 1, 1, '#5e1a30'); R(13, 17, 1, 1, '#5e1a30');
      g.fillStyle = 'rgba(255,255,255,0.28)'; for (const [x, y] of [[14, 6], [15, 5], [14, 4], [19, 5], [20, 4], [19, 3]] as const) g.fillRect(x, y, 1, 1); // 가는 김 두 줄기
      break;
    }
    case 'apple': { // 174차 파리 우주새 사과: 둥근 붉은 몸 · 위의 오목한 꼭지 자리 · 갈색 꼭지 · 초록 잎 하나 · 왼쪽 위 윤
      E(15, 18, 10, 9.4, '#9e1622'); E(14.4, 17.4, 9.2, 8.6, '#c8202c'); E(12.6, 16, 6.4, 6, '#e0343a');
      E(19.6, 20.6, 4.6, 4.2, '#a8182a'); R(22, 18, 1, 5, '#8a1220');
      E(15.4, 9.6, 3.2, 1.6, '#7a0e1a'); E(15.4, 10.2, 2.2, 1, '#5e0a14'); // 꼭지 자리
      R(15, 4, 2, 6, '#5a3a1e'); R(16, 4, 1, 4, '#7a5430'); // 꼭지
      P([[17, 7], [21, 3], [26, 3], [24, 7], [19, 8]], '#3a8a2a'); Ln(17, 7, 24, 4, 1, '#5ab03a'); // 잎
      E(10.4, 13.6, 2, 2.8, '#f4848a'); R(9, 12, 2, 2, '#ffd0d0'); // 윤
      R(12, 26, 6, 1, '#7a0e1a');
      break;
    }
    case 'pfeed_nuts': { // 187차 뉴욕 노점 꿀땅콩: 하얀 종이 고깔 · 위로 소복한 윤기 나는 갈색 땅콩 · 붉은 줄 무늬
      P([[8, 12], [24, 12], [17, 30], [15, 30]], '#f2ede2'); P([[8, 12], [12, 12], [16, 29], [15, 30]], '#ffffff'); P([[20, 12], [24, 12], [17, 30]], '#d8d0c0');
      Ln(10, 16, 22, 16, 1, '#c8302a'); Ln(11.5, 20, 20.5, 20, 1, '#c8302a'); Ln(13, 24, 19, 24, 1, '#c8302a');
      for (const [x, y] of [[11, 10], [15, 9], [19.5, 10], [13, 7], [17.5, 6.5], [21.5, 8], [9.5, 8.5], [15.5, 4.5]] as const) { E(x, y, 2.6, 1.9, '#8a4e1e'); E(x - 0.5, y - 0.5, 1.8, 1.2, '#c0782e'); R(Math.round(x - 1), Math.round(y - 1.2), 1, 1, '#f4d08a'); }
      break;
    }
    case 'pfeed_dates': { // 230차 대추야자 봉지: 투명 봉지 속 윤기 나는 짙은 갈색 대추 · 금빛 띠지
      P([[7, 8], [25, 8], [27, 28], [5, 28]], 'rgba(236,232,220,0.55)'); R(7, 8, 18, 2, '#e8dcc0'); R(9, 6, 14, 2, '#d8c8a0');
      for (const [x, y] of [[10, 14], [16, 13], [22, 15], [12, 20], [19, 20], [9, 25], [15, 25], [22, 25]] as const) { E(x, y, 3.2, 2.2, '#4a2412'); E(x - 0.6, y - 0.6, 2, 1.2, '#7a3c1e'); R(x - 1, y - 1, 1, 1, '#c07a4a'); }
      R(5, 17, 22, 3, '#c8a040'); R(5, 17, 22, 1, '#e8c860'); R(13, 17, 6, 3, '#7a1a1a');
      break;
    }
    case 'luqaimat': { // 230차 루까이맛: 동그란 금빛 튀김 경단 · 대추 시럽 줄 · 참깨
      E(16, 22, 13, 5, '#e8e0d0'); E(16, 21, 11, 4, '#f6f2ea');
      for (const [x, y] of [[10, 18], [16, 17], [22, 18], [13, 13], [19, 13], [16, 9]] as const) { E(x, y, 3.6, 3.4, '#b8701e'); E(x - 0.8, y - 0.8, 2.4, 2.2, '#e0a040'); R(x - 2, y - 2, 1, 1, '#ffe0a0'); }
      for (let k = 0; k < 9; k++) R(8 + k * 2, 10 + ((k * 7) % 9), 2, 1, '#5a2410');
      for (const [x, y] of [[11, 17], [17, 12], [21, 17], [15, 8]] as const) R(x, y, 1, 1, '#fff6e0');
      break;
    }
    case 'shawarma': { // 230차 샤와르마: 은박지 · 말아 싼 얇은 빵 · 튀어나온 닭고기 · 피클
      P([[6, 26], [20, 6], [27, 11], [13, 30]], '#d8dade'); P([[6, 26], [20, 6], [22, 8], [9, 28]], '#f2f4f6');
      P([[9, 20], [21, 5], [26, 9], [15, 24]], '#f0dca8'); P([[10, 19], [21, 6], [23, 7], [12, 20]], '#fff0c8');
      E(23, 6, 3.4, 2.6, '#b8742e'); E(22.4, 5.4, 2.2, 1.4, '#d89a4a'); R(20, 4, 2, 2, '#7ab04a'); R(25, 7, 2, 1, '#e8e0c0');
      Ln(8, 24, 18, 12, 1, '#c8ccd2');
      break;
    }
    case 'mandi': case 'machboos': { // 230차 만디(노란 밥 · 구운 닭다리) · 마치부스(붉은 향신 밥 · 구운 생선)
      E(16, 21, 14, 7, '#c8c2b4'); E(16, 20, 12.5, 6, '#ece6d8');
      const rice = key === 'mandi' ? ['#e8b84a', '#f4d27a'] : ['#c8642a', '#e08a44'];
      E(16, 19, 10, 4.6, rice[0]); for (let k = 0; k < 14; k++) R(8 + ((k * 5) % 16), 16 + ((k * 3) % 6), 2, 1, rice[1]);
      if (key === 'mandi') { E(16, 15, 5.5, 3.6, '#8a4a1e'); E(15, 14, 4, 2.4, '#b86a2e'); R(20, 15, 4, 2, '#f2ead8'); R(23, 14, 2, 4, '#f2ead8'); }
      else { P([[8, 15], [21, 12], [25, 15], [21, 18]], '#9a6a3a'); P([[21, 15], [26, 12], [26, 18]], '#7a4a2a'); R(10, 14, 9, 1, '#c89a5a'); R(11, 15, 1, 1, '#1a1a1a'); }
      R(5, 14, 2, 2, '#4a9a3a'); R(25, 22, 3, 2, '#d83a2a');
      break;
    }
    case 'karak': { // 230차 카락 차이: 작은 종이컵 · 진한 우유빛 갈색 차 · 김
      P([[10, 12], [22, 12], [20, 28], [12, 28]], '#f6f2ea'); P([[10, 12], [13, 12], [14, 28], [12, 28]], '#ffffff'); P([[19, 12], [22, 12], [20, 28], [18, 28]], '#ddd6c8');
      R(10, 11, 12, 2, '#e8e0d0'); E(16, 12.5, 5.6, 1.4, '#b8784a'); E(15, 12.3, 3, 0.8, '#d8a070');
      R(11, 18, 10, 4, '#b83a2a'); R(12, 19, 8, 1, '#e8c860');
      for (const [x, y] of [[13, 8], [16, 6], [19, 8], [15, 3]] as const) R(x, y, 1, 2, 'rgba(255,255,255,0.7)');
      break;
    }
    case 'gahwa': { // 230차 아랍 커피: 놋쇠 달라(부리 주전자) · 손잡이 없는 작은 잔(핀잔) · 대추야자 셋
      P([[5, 10], [9, 9], [11, 20], [3, 20]], '#c8a040'); P([[4, 20], [10, 20], [12, 26], [2, 26]], '#a8822a'); R(5, 7, 4, 3, '#e8c860'); R(6, 5, 2, 2, '#c8a040');
      Ln(10, 12, 15, 6, 2, '#c8a040'); R(14, 5, 2, 1, '#e8c860'); Ln(3, 13, 1, 18, 1, '#8a6a2a');
      P([[17, 18], [25, 18], [24, 24], [18, 24]], '#f4f0e8'); R(17, 18, 8, 1, '#c8a040'); E(21, 19, 3.4, 0.9, '#c89a4a');
      for (const [x, y] of [[19, 28], [24, 27], [28, 29]] as const) { E(x, y, 2.6, 1.6, '#4a2412'); R(x - 1, y - 1, 1, 1, '#9a5a32'); }
      break;
    }
    case 'dxoud': case 'dxattar': case 'dxmusk': { // 230차 향유: 금빛 마개의 각진 유리병 (우드 호박빛 · 장미 붉은빛 · 머스크 흰빛)
      const liq = key === 'dxoud' ? ['#7a3a10', '#b86a2a'] : key === 'dxattar' ? ['#a81e3a', '#e04a64'] : ['#e8e4dc', '#ffffff'];
      P([[10, 13], [22, 13], [24, 28], [8, 28]], 'rgba(220,236,240,0.5)'); P([[11, 16], [21, 16], [22, 27], [10, 27]], liq[0]); P([[11, 16], [14, 16], [13, 27], [10, 27]], liq[1]);
      R(13, 8, 6, 5, '#c8a040'); R(13, 8, 2, 5, '#e8c860'); E(16, 6, 3.4, 2.6, '#c8a040'); E(15, 5, 1.6, 1.2, '#ffe28a');
      R(8, 28, 16, 1, '#8a6a2a'); for (let k = 0; k < 4; k++) R(12 + k * 2, 21, 1, 1, '#ffd878');
      break;
    }
    case 'dxbakhoor': { // 230차 바쿠르: 열린 나무 상자 · 검붉은 향나무 조각 · 피어오르는 연기
      P([[4, 16], [28, 16], [26, 28], [6, 28]], '#6a3a1e'); P([[4, 16], [28, 16], [28, 18], [4, 18]], '#9a5a2e'); R(6, 26, 20, 2, '#4a2412');
      for (const [x, y, w] of [[8, 13, 5], [14, 12, 6], [21, 13, 5], [11, 15, 4], [18, 15, 5]] as const) { R(x, y, w, 3, '#3a140e'); R(x, y, w, 1, '#7a3a24'); }
      for (const [x, y] of [[12, 9], [14, 6], [17, 8], [19, 4], [16, 2]] as const) R(x, y, 2, 2, 'rgba(230,226,220,0.65)');
      R(12, 20, 8, 4, '#c8a040'); R(13, 21, 6, 2, '#e8c860');
      break;
    }
    case 'bagel': { // 187차 베이글: 반으로 가른 윗면 · 깨 · 흘러나온 크림치즈
      E(16, 18, 12, 9, '#8a5424'); E(16, 17, 11, 8, '#c68840'); E(16, 16.5, 9.5, 6.6, '#dca45a');
      E(16, 16.5, 3.6, 2.6, '#6a3a16'); E(16, 16.5, 2.6, 1.8, '#3a2010');
      for (const [x, y] of [[9, 14], [12, 11.5], [20, 11.5], [23, 14], [10, 19.5], [22, 19.5], [14, 22], [18.5, 22]] as const) R(x, y, 1, 1, '#f6ecd2');
      P([[6, 19], [10, 21], [14, 24], [19, 24], [24, 21], [26, 19], [25, 23], [20, 27], [12, 27], [7, 23]], '#f6f2ea'); R(9, 22, 3, 1, '#ffffff');
      break;
    }
    case 'hotdog': { // 187차 노점 핫도그: 갈라진 빵 · 붉은 소시지 · 노란 겨자 물결 · 종이 받침
      P([[3, 22], [29, 13], [30, 17], [5, 27]], '#e8e2d4'); P([[3, 22], [29, 13], [29, 14], [4, 24]], '#ffffff');
      P([[4, 20], [27, 11], [29, 15], [6, 24]], '#d89a4a'); P([[5, 19], [26, 10], [27, 12], [6, 21]], '#eab868');
      P([[3, 20], [28, 11], [29, 13], [4, 22]], '#a8302a'); Ln(5, 20, 27, 12, 1, '#d8564a');
      for (let k = 0; k < 11; k++) { const x = 5 + k * 2.1, y = 19.6 - k * 0.78 + (k % 2 ? -0.8 : 0.6); R(Math.round(x), Math.round(y), 2, 1, '#f0c818'); }
      break;
    }
    case 'pfeed_peas': { // 127차 완두콩 봉지: 초록 지퍼 봉지 · 투명 창으로 보이는 둥근 콩
      P([[7, 7], [25, 7], [26, 28], [6, 28]], '#2f7a34');
      R(7, 5, 19, 3, '#1f5a24'); R(7, 6, 19, 1, '#5aaa4a'); // 지퍼
      R(8, 10, 2, 15, '#4a9a44');
      R(11, 11, 12, 13, '#f2f6e6'); R(11, 11, 12, 1, '#ffffff'); R(22, 11, 1, 13, '#c8d8b8');
      for (const [x, y] of [[13.5, 14], [18, 13.5], [21, 16.5], [15, 18.5], [19.5, 20], [13, 22]] as const) { E(x, y, 2.3, 2.3, '#4a8a22'); E(x - 0.3, y - 0.3, 1.7, 1.7, '#86c83a'); R(Math.round(x - 1), Math.round(y - 1.4), 1, 1, '#d4f08a'); }
      R(10, 25, 14, 2, '#f0d050'); R(12, 25, 4, 1, '#c03020'); // 이름표 띠
      break;
    }
    case 'choco':
      P([[5, 20], [20, 5], [27, 12], [12, 27]], '#4a2a18');
      for (let k = 0; k < 3; k++) for (let m = 0; m < 2; m++) Ln(9 + k * 5 + m * 3, 21 - k * 5 + m * 3, 11 + k * 5 + m * 3, 19 - k * 5 + m * 3, 1, '#6e4128');
      P([[12, 27], [27, 12], [29, 15], [15, 30]], '#7a1e2a'); P([[20, 18], [24, 14], [26, 16], [22, 20]], '#c9a23e');
      break;
    case 'water':
      R(13, 3, 6, 3, '#2f6fb8'); R(12, 6, 8, 2, '#9fc6e4'); P([[11, 8], [21, 8], [23, 12], [23, 28], [9, 28], [9, 12]], '#b9dcef');
      R(9, 15, 14, 7, '#e8f2f6'); R(11, 17, 10, 3, '#3f8fd0'); R(10, 9, 2, 18, '#e6f4fb'); R(20, 12, 2, 15, '#8fbcd6');
      break;
    case 'ashhide':
      P([[5, 9], [14, 5], [26, 7], [28, 18], [22, 27], [9, 26], [4, 18]], '#5a5450'); P([[8, 11], [15, 8], [24, 10], [25, 18], [20, 24], [10, 23], [7, 17]], '#7a7268');
      for (let k = 0; k < 6; k++) R(9 + k * 3, 12 + (k % 3) * 3, 2, 2, '#3a3430'); R(14, 15, 5, 3, '#ff8a3a');
      break;
    case 'doll': case 'marionette1': case 'marionette2': case 'marionette3': { // 43차 마리오네트: 십자 손잡이에 실로 매달린 작은 목각 인형 — 88차: 셋을 저마다 (병정 · 가면 무희 · 검은 실 기사)
      const m = key === 'marionette1' ? 1 : key === 'marionette2' ? 2 : key === 'marionette3' ? 3 : 0;
      const coat = m === 1 ? '#2a4a8a' : m === 2 ? '#d8508a' : m === 3 ? '#2a2a34' : '#a82a3a';
      const limb = m === 3 ? '#4a4a56' : m === 2 ? '#e8c8b0' : '#b88a5a';
      R(7, 4, 18, 2, '#5a3a22'); R(15, 2, 2, 7, '#5a3a22');
      for (const x of [8, 16, 24]) R(x, 6, 1, 7, m === 3 ? '#4a4a58' : '#e8e2d6');
      E(16, 15, 4, 4, m === 3 ? '#9aa2ac' : '#f2eee6');
      if (m === 3) { R(13, 14, 7, 1, '#1a1a22'); R(16, 11, 1, 3, '#c8ccd4'); } // 기사: 투구 눈구멍 · 깃
      else { R(14, 14, 1, 1, '#141014'); R(17, 14, 1, 1, '#141014'); R(13, 16, 1, 1, '#e88a8a'); R(18, 16, 1, 1, '#e88a8a'); }
      if (m === 2) { R(12, 13, 9, 2, '#1a1418'); R(14, 13, 1, 1, '#f2eee6'); R(18, 13, 1, 1, '#f2eee6'); } // 무희: 검은 눈가면
      if (m === 1) { R(13, 9, 7, 3, '#c8302a'); R(13, 9, 7, 1, '#e8c060'); } // 병정: 빨간 모자 · 금테
      R(13, 19, 7, 7, coat); R(9, 13, 4, 2, limb); R(20, 13, 4, 2, limb); R(9, 13, 2, 8, limb); R(22, 13, 2, 8, limb);
      if (m === 1) { R(15, 20, 1, 5, '#e8c060'); R(17, 20, 1, 5, '#e8c060'); } // 병정: 금단추 두 줄
      if (m === 2) P([[11, 25], [22, 25], [24, 29], [9, 29]], '#f08ab0'); // 무희: 펼친 치마
      if (m === 3) { R(12, 19, 9, 2, '#6a6e78'); R(16, 21, 1, 5, '#c8ccd4'); } // 기사: 어깨 갑 · 가슴 선
      R(14, 26, 2, 4, limb); R(18, 26, 2, 4, limb);
      break;
    }
    case 'manettethread': // 43차 마네트의 실: 검은 실타래와 끝에 매달린 도자기 조각
      E(14, 15, 8, 7, '#1a1418'); for (let k = 0; k < 5; k++) R(7 + k * 3, 10 + (k % 2) * 3, 1, 10, '#3a3440');
      Ln(20, 18, 27, 26, 1, '#1a1418'); E(27, 27, 3, 3, '#f2eee6'); R(26, 26, 1, 1, '#141014');
      break;
    case 'gulonstone':
      E(16, 17, 11, 10, '#3a4226'); E(15, 16, 9, 8, '#6a7a3a'); E(13, 13, 3, 2, '#c8e05a'); R(18, 19, 4, 1, '#2a3018'); R(10, 20, 3, 1, '#2a3018');
      break;
    case 'redseal':
      E(16, 17, 11, 9, '#5a0e0c'); E(16, 16, 9, 7, '#a8201a'); E(16, 16, 5, 4, '#7a1410'); R(14, 14, 4, 1, '#e0b437'); R(15, 17, 2, 2, '#e0b437');
      break;
    case 'heartstone':
      P([[16, 3], [26, 13], [22, 28], [10, 28], [6, 13]], '#2a1a14'); P([[16, 6], [23, 13], [20, 25], [12, 25], [9, 13]], '#c8401a'); E(16, 16, 4, 5, '#ffb04a'); E(16, 15, 2, 2, '#fff0b0');
      break;
    case 'ring': // 59차 반지 (tint = 알 빛)
      g.lineWidth = 3.4; g.strokeStyle = '#c9a23e'; g.beginPath(); g.ellipse(16, 20, 8, 7, 0, 0, Math.PI * 2); g.stroke();
      g.lineWidth = 1.2; g.strokeStyle = '#f2d27a'; g.beginPath(); g.ellipse(15, 19, 7, 6, 0, Math.PI * 1.1, Math.PI * 1.7); g.stroke();
      P([[16, 5], [21, 9], [16, 14], [11, 9]], tint ?? '#c8d8f0'); P([[16, 6], [19, 9], [16, 12]], '#ffffff');
      break;
    case 'amulet': // 59차 목걸이 · 부적 · 로켓
      g.lineWidth = 1.6; g.strokeStyle = '#a8a090'; g.beginPath(); g.moveTo(5, 3); g.quadraticCurveTo(16, 22, 27, 3); g.stroke();
      E(16, 21, 6.5, 7.5, '#3a2a1a'); E(16, 21, 5.4, 6.4, tint ?? '#c8a060'); E(16, 20, 3, 3.6, '#f2e6c0'); R(15, 18, 2, 4, '#5a3a1a');
      break;
    case 'key': // 59차 감옥문 열쇠
      E(9, 10, 6.5, 6.5, '#4a4440'); E(9, 10, 4.4, 4.4, '#8a8278'); E(9, 10, 2.2, 2.2, '#1a1614');
      Ln(13, 14, 26, 27, 3.4, '#8a8278'); Ln(13, 14, 26, 27, 1, '#c8c0b0'); R(20, 22, 4, 3, '#8a8278'); R(23, 25, 4, 3, '#8a8278');
      break;
    case 'lantern': // 60차 반딧불이 등롱 (마디진 껍질 틀 안에 연둣빛)
      Ln(16, 2, 16, 7, 1.4, '#6a5a3a'); E(16, 3, 3, 2, 'rgba(0,0,0,0)');
      R(10, 7, 12, 3, '#3a3020'); R(9, 25, 14, 3, '#3a3020');
      E(16, 17, 7, 8, '#2a2418'); E(16, 17, 5.6, 6.6, '#a8e04a'); E(16, 16, 3.4, 4.2, '#e8ff9a'); E(15, 15, 1.4, 1.8, '#ffffff');
      for (const x of [10, 16, 22]) Ln(x, 9, x, 25, 1.2, '#3a3020');
      break;
    case 'scroll': // 60차 길들이기 주문서 (말린 가죽 두루마리 · 짐승 발톱 도장)
      R(7, 8, 18, 16, '#c8b48a'); R(7, 8, 18, 2, '#e0cea4');
      E(7, 16, 3, 8, '#8a7450'); E(25, 16, 3, 8, '#8a7450'); E(25, 16, 1.4, 6, '#5a4a30');
      for (let k = 0; k < 4; k++) R(10, 12 + k * 3, 10 - (k % 2) * 3, 1, '#5a4a30');
      for (let k = 0; k < 3; k++) Ln(14 + k * 3, 17, 13 + k * 3.5, 22, 1.4, '#8a2a24');
      break;
    case 'lockbox': // 59차 잠긴 쇠상자
      R(4, 11, 24, 16, '#2a2622'); R(5, 12, 22, 14, '#5a5048'); R(4, 9, 24, 4, '#3a3430'); R(5, 10, 22, 2, '#7a7068');
      for (const x of [7, 24]) R(x, 9, 2, 18, '#2a2622');
      R(13, 15, 6, 7, '#c9a23e'); E(16, 17.5, 1.3, 1.3, '#1a1410'); R(15.5, 18, 1, 2.5, '#1a1410');
      break;
    case 'glass': // 59차 거울의 눈물 (은빛 물방울 병)
      P([[16, 4], [24, 18], [22, 26], [16, 29], [10, 26], [8, 18]], '#5a6a80'); P([[16, 7], [22, 18], [20, 25], [16, 27], [12, 25], [10, 18]], '#c8d8f0');
      P([[13, 13], [15, 11], [14, 20], [12, 19]], '#ffffff'); E(18, 21, 2, 2.4, '#e8f0ff');
      break;
    case 'tpowder': // 88차 미정제 에틸라 파우더: 잿빛이 섞인 탁한 가루 무더기 · 군데군데 푸른 알갱이와 검은 찌꺼기
      E(16, 24, 12, 4.5, '#1e1c1a'); E(16, 22, 10.5, 5.5, '#4e4a46'); E(16, 20, 8, 5, '#6e6862'); E(15, 18, 5, 3.4, '#8a847c'); E(14, 16.5, 2.4, 1.6, '#a8a29a');
      for (const [x, y] of [[11, 21], [19, 19], [15, 23], [21, 22], [13, 18]]) R(x, y, 1.4, 1.4, '#6ab8b8');
      for (const [x, y] of [[17, 21], [12, 23], [20, 24]]) R(x, y, 1.4, 1.4, '#2a2420');
      for (const [x, y] of [[7, 13], [25, 12], [22, 7]]) R(x, y, 1.2, 1.2, '#9ad8d4');
      break;
    case 'bangle': // 322차 끊긴 쇠고랑 팔찌: 두꺼운 쇠고리 · 잠금쇠 · 끊긴 사슬 두 마디
      g.lineWidth = 5; g.strokeStyle = '#2a2826'; g.beginPath(); g.ellipse(15, 14, 10, 9, 0, 0, Math.PI * 2); g.stroke();
      g.lineWidth = 3.4; g.strokeStyle = '#7a7670'; g.beginPath(); g.ellipse(15, 14, 10, 9, 0, 0, Math.PI * 2); g.stroke();
      g.lineWidth = 1.2; g.strokeStyle = '#c8c4bc'; g.beginPath(); g.ellipse(15, 13.4, 10, 9, 0, Math.PI * 1.1, Math.PI * 1.75); g.stroke();
      R(11, 20, 8, 6, '#3a3632'); R(12, 21, 6, 4, '#8a8278'); R(14, 22, 2, 2, '#1a1614');
      g.lineWidth = 2; g.strokeStyle = '#9a948a'; g.beginPath(); g.ellipse(21, 26, 3, 2.2, 0.5, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.ellipse(26, 28, 3, 2.2, 0.2, Math.PI * 0.2, Math.PI * 1.5); g.stroke();
      break;
    case 'earring': // 60차 3단계 귀걸이 (tint = 늘어진 알 빛)
      g.lineWidth = 2; g.strokeStyle = '#c9a23e'; g.beginPath(); g.ellipse(16, 8, 4, 4, 0, Math.PI * 0.9, Math.PI * 2.1); g.stroke();
      Ln(16, 12, 16, 16, 1.4, '#c9a23e');
      P([[16, 15], [22, 22], [16, 30], [10, 22]], '#2a2030'); P([[16, 16.5], [20.5, 22], [16, 28.5], [11.5, 22]], tint ?? '#e8f0ff'); P([[16, 17], [19, 22], [16, 21]], '#ffffff');
      break;
    case 'tshard': // 88차 에틸라 파편: 깨진 결정 조각 — 푸른 몸에 보랏빛 날, 신기루 같은 흰 빛 한 줄
      P([[15, 3], [24, 13], [19, 29], [9, 21], [10, 9]], '#18222c'); P([[15, 5.5], [22, 13], [18, 26.5], [11, 20], [12, 10]], '#3e7a8a');
      P([[15, 5.5], [22, 13], [16.5, 15]], '#7ac8d0'); P([[11, 20], [16.5, 15], [18, 26.5]], '#7a6aac');
      Ln(15.5, 7, 17, 24, 1, '#c8f4f4'); R(13, 11, 2, 2, '#f4feff'); R(20, 16, 1.2, 1.2, '#e8d8ff');
      break;
    case 'tembra': // 88차 에틸라 원석: 용암이 식은 자리의 거친 검은 돌 · 오팔처럼 비치는 결과 박힌 알갱이
      P([[6, 15], [11, 6], [21, 4], [28, 12], [27, 24], [19, 30], [8, 27]], '#141210'); P([[8, 15], [12, 8], [21, 6], [26, 12], [25, 23], [18, 28], [9, 25]], '#3a3430');
      P([[12, 8], [21, 6], [19, 12], [13, 13]], '#4e4640'); P([[9, 25], [18, 28], [17, 22]], '#2a2420');
      Ln(11, 16, 17, 13, 1.6, '#5ab8b4'); Ln(17, 13, 23, 18, 1.4, '#8a78d0'); Ln(14, 21, 20, 24, 1.2, '#7ad8d0');
      E(18, 18, 2.6, 2.2, '#9ae0dc'); E(18, 18, 1.4, 1.1, '#e8fbff'); R(11, 12, 1.4, 1.4, '#c8b0f0'); R(22, 10, 1.2, 1.2, '#e8fbff');
      break;
    case 'epure': // 88차 순수한 에틸라 파우더: 코르크로 막은 작은 유리병 · 진주빛 가루(위는 푸르고 아래는 보랏빛) · 둘레에 반짝임
      R(13, 3, 6, 4, '#7a5a3a'); R(13, 3, 6, 1.2, '#a07a4e'); R(12, 7, 8, 2, '#c8d8dc');
      P([[12, 9], [20, 9], [25, 17], [25, 27], [22, 30], [10, 30], [7, 27], [7, 17]], '#5a7a84'); P([[12.6, 10], [19.4, 10], [24, 17.4], [24, 26.6], [21.4, 29], [10.6, 29], [8, 26.6], [8, 17.4]], '#dff2f4');
      P([[8, 19], [24, 19], [24, 26.6], [21.4, 29], [10.6, 29], [8, 26.6]], '#b8e6ec'); P([[8, 24], [24, 24], [24, 26.6], [21.4, 29], [10.6, 29], [8, 26.6]], '#c4b4ec');
      E(13, 21, 2, 1.2, '#ffffff'); R(10, 12, 1.4, 6, '#ffffff'); R(18, 26, 1.2, 1.2, '#f4ecff');
      for (const [x, y, r] of [[4, 8, 1.4], [27, 6, 1.2], [28, 21, 1], [3, 20, 1]] as const) { R(x - r, y, r * 2 + 1, 1, '#e8fbff'); R(x, y - r, 1, r * 2 + 1, '#e8fbff'); }
      break;
    case 'diary':
      R(7, 5, 18, 23, '#5a2a24'); R(8, 6, 16, 21, '#7a3a30'); R(7, 5, 3, 23, '#3a1a16'); R(24, 7, 2, 20, '#e8dcc4');
      R(12, 10, 9, 1, '#c8a060'); R(12, 13, 7, 1, '#c8a060'); E(16, 20, 3, 3, '#c8a060'); E(16, 20, 1.5, 1.5, '#7a3a30');
      R(19, 27, 2, 4, '#c8a040');
      break;
    case 'rope':
      E(16, 17, 12, 10, '#b08a52'); E(16, 17, 9, 7, '#8a6838'); E(16, 17, 6, 4.5, '#c49a5e'); E(16, 17, 3, 2, '#2b2014');
      for (let a = 0; a < 18; a++) { const t = (a / 18) * Math.PI * 2; R(Math.round(16 + Math.cos(t) * 10.5), Math.round(17 + Math.sin(t) * 8.5), 1, 1, '#e0c08a'); }
      Ln(24, 24, 29, 30, 3, '#b08a52');
      break;
    case 'bandage':
      E(13, 16, 9, 9, '#ece8de'); E(13, 16, 5, 5, '#d6d0c2'); E(13, 16, 2, 2, '#a89f8c');
      P([[19, 22], [28, 18], [30, 23], [21, 27]], '#ece8de'); R(22, 22, 6, 1, '#cfc8b8');
      R(6, 12, 2, 8, '#fbfaf4');
      break;
    case 'knife':
      P([[4, 27], [19, 12], [22, 15], [8, 28]], '#dfe4ea'); Ln(5, 27, 19, 13, 1, '#f6f9fc'); Ln(9, 28, 21, 16, 1, '#9aa3ad');
      Ln(21, 12, 28, 5, 4, '#3a2418'); R(22, 10, 2, 2, '#c9c4b8'); R(25, 7, 2, 2, '#c9c4b8');
      break;
    // ── 26차: 현실 무기 아이콘 ──
    case 'metalbat':
      Ln(4, 28, 10, 22, 3, '#2a2a2c'); Ln(10, 22, 26, 6, 6, '#a9b2bb'); Ln(11, 20, 25, 6, 2, '#dfe6ec');
      R(2, 28, 4, 3, '#1a1a1c'); R(25, 4, 4, 4, '#3a3a3e');
      break;
    case 'umbrella':
      Ln(8, 26, 26, 8, 4, '#1e1e22'); Ln(10, 24, 24, 10, 1, '#4a4a52'); Ln(25, 7, 29, 3, 1, '#a9b2bb');
      for (let k = 0; k < 7; k++) { const a = Math.PI * (0.5 + k / 6), x = Math.round(7 + Math.cos(a) * 3), y = Math.round(27 + Math.sin(a) * 3); R(x, y, 2, 2, '#8a6238'); }
      break;
    case 'sickle':
      Ln(5, 29, 14, 18, 3, '#8a6238');
      for (let k = 0; k < 14; k++) { const a = Math.PI * (1.15 + k / 13 * 1.0), x = Math.round(19 + Math.cos(a) * 9), y = Math.round(12 + Math.sin(a) * 9); R(x, y, 2, 2, k > 10 ? '#dfe6ec' : '#a9b2bb'); }
      break;
    case 'crowbar':
      Ln(5, 29, 23, 7, 3, '#b8302a'); Ln(23, 7, 27, 5, 3, '#b8302a'); R(27, 3, 3, 3, '#a9b2bb'); R(3, 28, 3, 3, '#a9b2bb');
      break;
    case 'wrench':
      Ln(5, 29, 18, 14, 4, '#b8302a'); P([[16, 16], [24, 8], [29, 12], [25, 15], [27, 17], [22, 21]], '#a9b2bb'); R(24, 10, 3, 2, '#5a6068');
      break;
    case 'machete':
      Ln(4, 29, 9, 24, 3, '#1e1e22'); P([[9, 23], [26, 4], [30, 6], [29, 10], [12, 26]], '#b8c0c8'); Ln(10, 23, 27, 5, 1, '#eef2f6');
      break;
    case 'saber':
      Ln(5, 28, 9, 24, 3, '#2a1a10'); for (let k = 0; k < 6; k++) R(4 + k, 21 + Math.round(Math.abs(k - 2.5)), 2, 2, '#c9a23e');
      for (let k = 0; k < 18; k++) { const x = 10 + k, y = Math.round(22 - k * 1.05 + (k * k) / 40); R(x, y, 2, 2, k > 14 ? '#eef2f6' : '#b8c0c8'); }
      break;
    case 'rapier':
      Ln(4, 29, 8, 25, 2, '#2a1a10'); R(6, 21, 6, 6, '#c9a23e'); R(8, 23, 2, 2, '#2a1a10'); Ln(10, 22, 30, 2, 1, '#dfe6ec');
      break;
    case 'katana':
      Ln(3, 29, 9, 23, 3, '#1e1a24'); for (const k of [0, 2, 4]) R(4 + k, 26 - k, 2, 1, '#e8e2d0'); R(9, 21, 4, 4, '#c9a23e');
      for (let k = 0; k < 18; k++) { const x = 12 + k, y = Math.round(20 - k * 0.98 + (k * k) / 70); R(x, y, 2, 2, k > 15 ? '#ffffff' : '#c8d0d8'); }
      break;
    case 'boltcutter':
      Ln(3, 26, 14, 16, 3, '#b8302a'); Ln(6, 29, 16, 19, 3, '#b8302a'); Ln(14, 16, 24, 8, 2, '#7a828a'); Ln(16, 19, 25, 10, 2, '#7a828a'); P([[23, 7], [29, 3], [27, 10]], '#a9b2bb'); R(15, 16, 3, 3, '#2a2a2c');
      break;
    case 'rifle':
      P([[2, 18], [10, 16], [12, 20], [3, 23]], '#8a6238'); R(10, 15, 10, 4, '#25272b'); R(20, 16, 11, 2, '#1e1e22'); R(11, 11, 9, 3, '#1a1a1e'); R(10, 10, 2, 5, '#3a3a3e'); R(19, 10, 2, 5, '#3a3a3e'); R(14, 19, 3, 5, '#25272b');
      break;
    case 'rifleammo':
      R(4, 14, 24, 14, '#4a5a3a'); R(4, 14, 24, 2, '#6a7a52');
      for (let k = 0; k < 5; k++) { R(6 + k * 5, 3, 3, 12, '#c9963a'); R(6 + k * 5, 1, 3, 3, '#b0703a'); R(6 + k * 5, 4, 1, 10, '#e8c26a'); }
      break;
    case 'bat':
      Ln(4, 28, 10, 22, 3, '#8a6238'); Ln(10, 22, 26, 6, 6, '#c49a5e'); Ln(11, 20, 25, 6, 2, '#e0bd84');
      R(2, 28, 4, 3, '#5a3d22'); Ln(5, 27, 8, 24, 1, '#2a1a10');
      break;
    case 'hammer':
      Ln(6, 28, 19, 13, 4, '#7a5232'); Ln(7, 26, 18, 14, 1, '#a07448');
      P([[14, 10], [22, 4], [27, 9], [23, 13]], '#5d6470'); P([[22, 4], [25, 2], [30, 6], [27, 9]], '#7c8492');
      P([[14, 10], [10, 9], [8, 12], [12, 13]], '#4a505a'); Ln(9, 11, 12, 11, 1, '#2e323a');
      break;
    case 'pipe':
      Ln(4, 28, 27, 5, 6, '#6e747c'); Ln(4, 26, 26, 4, 2, '#a9afb6'); Ln(6, 29, 28, 7, 1, '#454a50');
      E(27, 5, 3, 3, '#3a3e44'); E(27, 5, 1.5, 1.5, '#1e2125');
      break;
    case 'hatchet':
      Ln(7, 29, 19, 9, 3, '#8a6238'); Ln(8, 28, 18, 11, 1, '#b08a52');
      P([[15, 7], [23, 3], [28, 10], [24, 17], [18, 13]], '#7c8492'); P([[24, 17], [28, 10], [29, 15], [26, 19]], '#c9ced6');
      R(16, 9, 4, 4, '#4a505a');
      break;
    case 'shovel':
      Ln(3, 29, 18, 14, 2, '#8a6238'); E(4, 28, 3, 3, '#5a3d22'); E(4, 28, 1.5, 1.5, '#14100c');
      P([[17, 12], [24, 5], [30, 8], [29, 15], [21, 19]], '#7c8492'); P([[24, 5], [30, 8], [29, 11], [25, 9]], '#a9afb6');
      Ln(17, 15, 20, 12, 2, '#4a505a');
      break;
    case 'dagger':
      P([[13, 19], [24, 6], [27, 5], [26, 8], [15, 21]], '#dfe4ea'); Ln(14, 19, 25, 6, 1, '#f6f9fc');
      Ln(9, 15, 17, 23, 2, '#a07c3a'); Ln(6, 27, 12, 21, 3, '#3a2418'); E(5, 28, 2, 2, '#a07c3a');
      break;
    case 'sword':
      P([[9, 21], [27, 3], [30, 2], [29, 5], [11, 23]], '#dfe4ea'); Ln(10, 21, 28, 3, 1, '#f6f9fc');
      Ln(5, 17, 15, 27, 2, '#8a6a2a'); Ln(3, 29, 9, 23, 3, '#3a2418'); E(3, 29, 2, 2, '#8a6a2a');
      break;
    case 'arming':
      P([[11, 20], [26, 5], [29, 4], [28, 7], [13, 22]], '#dfe4ea'); Ln(12, 20, 27, 5, 1, '#f6f9fc');
      Ln(6, 15, 17, 26, 2, '#9a9ea4'); Ln(4, 28, 10, 22, 3, '#3a2418'); E(3, 29, 2.5, 2.5, '#9a9ea4');
      break;
    case 'shield':
      E(16, 16, 13, 13, '#7c8492'); E(16, 16, 11, 11, '#7a4a2a');
      R(5, 11, 22, 1, '#4a2c18'); R(5, 20, 22, 1, '#4a2c18');
      E(16, 16, 4, 4, '#a8aeb6'); E(15, 15, 1.5, 1.5, '#e8ecf0');
      break;
    case 'sledge':
      Ln(3, 30, 22, 11, 3, '#8a6238'); Ln(4, 28, 21, 11, 1, '#b08a52');
      P([[16, 9], [24, 1], [31, 8], [23, 16]], '#4a505a'); P([[24, 1], [27, 1], [31, 5], [31, 8]], '#7c8492'); Ln(17, 9, 23, 15, 1, '#2e323a');
      break;
    case 'fireaxe':
      Ln(3, 30, 22, 11, 3, '#8a6238'); Ln(4, 28, 21, 11, 1, '#b08a52');
      P([[18, 9], [25, 2], [31, 9], [27, 15], [22, 13]], '#b8282a'); P([[27, 15], [31, 9], [31, 13], [29, 16]], '#d9dde2');
      P([[18, 9], [14, 6], [12, 8], [16, 12]], '#b8282a');
      break;
    case 'greatsword':
      P([[8, 20], [26, 2], [31, 1], [30, 6], [12, 24]], '#3a3e46'); Ln(9, 20, 27, 2, 1, '#8a929e'); Ln(11, 21, 28, 4, 1, '#1e2228');
      Ln(4, 15, 17, 28, 2, '#5a5e66'); Ln(1, 31, 9, 23, 3, '#2a1c14'); E(2, 30, 2, 2, '#5a5e66');
      break;
    case 'maul':
      Ln(3, 30, 20, 13, 3, '#2e2a28'); Ln(4, 28, 19, 13, 1, '#5a5652');
      E(23, 9, 7, 7, '#4a505a'); E(21, 7, 3, 3, '#7c8492');
      for (const [x, y] of [[23, 0], [31, 9], [23, 18], [15, 9], [29, 3], [29, 15], [17, 3]] as [number, number][]) R(x - 1, y, 2, 2, '#9aa3ad');
      break;
    // ── 218차 총기 경제: 총 · 낙인 탄 · 던지는 것 ──
    case 'revolver': { // 녹슨 리볼버: 둥근 실린더 · 긴 총열 · 녹 얼룩 · 나무 손잡이
      R(4, 10, 22, 3, '#4a3c34'); R(4, 10, 22, 1, '#6e5a4a'); R(26, 9, 2, 2, '#4a3c34');
      E(13, 14, 4, 3.4, '#3e3029'); for (const x of [10, 13, 16]) R(x, 13, 2, 2, '#1e1814'); R(11, 12, 5, 1, '#7a6250');
      P([[9, 16], [17, 16], [15, 20], [14, 27], [7, 27], [8, 20]], '#6a3a20'); R(9, 21, 4, 1, '#8a5030'); R(9, 24, 4, 1, '#8a5030');
      P([[15, 17], [19, 17], [19, 21], [15, 20]], '#2a221e'); R(20, 11, 2, 1, '#9a4e2a'); R(6, 11, 3, 1, '#9a4e2a'); R(23, 12, 2, 1, '#8a4424');
      break;
    }
    case 'pipegun': // 수제 파이프총: 배관 토막 · 철사로 감은 손잡이
      R(3, 11, 25, 4, '#6e665c'); R(3, 11, 25, 1, '#9a9184'); E(4, 13, 1.5, 2, '#2a2622'); R(27, 10, 2, 6, '#5a524a');
      P([[12, 15], [18, 15], [16, 28], [10, 28]], '#5a3a22'); for (let y = 17; y < 27; y += 2) R(10, y, 7, 1, '#a8a49a');
      R(18, 15, 3, 4, '#3a342e'); R(6, 9, 3, 2, '#5a524a');
      break;
    case 'flaregun': // 신호탄총: 주황 몸통 · 굵은 총구
      P([[5, 9], [26, 9], [27, 16], [14, 16], [13, 27], [6, 27], [8, 16], [5, 16]], '#d8561e');
      R(5, 9, 21, 2, '#f08a40'); E(26, 12.5, 3, 3.5, '#b8441a'); E(26, 12.5, 1.6, 2, '#2a1a14'); R(7, 19, 5, 7, '#2a2020'); P([[14, 16], [18, 16], [18, 21], [14, 20]], '#1a1414');
      break;
    case 'semi9': // 9mm 반자동: 각진 슬라이드 · 톱니 · 짧은 몸
      R(5, 9, 22, 5, '#2c2e33'); R(5, 9, 22, 1, '#50545c'); for (let x = 7; x < 13; x += 2) R(x, 10, 1, 3, '#16171a'); R(24, 13, 3, 1, '#1a1b1e');
      P([[8, 14], [20, 14], [19, 17], [15, 17], [14, 27], [7, 27]], '#1e2024'); R(9, 18, 4, 8, '#2e3036'); P([[15, 17], [19, 17], [18, 21], [15, 21]], '#101114');
      break;
    case 'shotgun': { // 산탄총: 두 총열 · 나무 개머리 · 펌프 손잡이 (tint면 펌프)
      const pump = !!tint;
      P([[2, 19], [9, 16], [11, 21], [3, 24]], pump ? '#2a2a2e' : '#8a5a30'); R(9, 14, 8, 5, pump ? '#26282c' : '#3c3c40');
      R(17, 13, 14, 2, '#1e1e22'); R(17, 15, 14, 2, '#2c2c30'); R(17, 13, 14, 1, '#4a4a50');
      R(20, 17, 7, 3, pump ? '#3a3a42' : '#6a4426'); if (pump) for (let x = 21; x < 27; x += 2) R(x, 17, 1, 3, '#1a1a1e');
      R(12, 19, 3, 4, '#1e1e22');
      break;
    }
    case 'brandp': case 'brands': case 'brandr': case 'holyround': { // 낙인 탄: 탄피 셋 · 붉은 유황 낙인 (겹낙인은 금빛 테)
      const tall = key === 'brandr' ? 14 : key === 'brands' ? 11 : 10, wide = key === 'brands' ? 5 : 4;
      const hull = key === 'brands' ? '#a8281e' : key === 'holyround' ? '#c8d4dc' : '#c9963a', tip = key === 'brands' ? '#c9963a' : key === 'holyround' ? '#7ab8e0' : '#b0703a';
      for (let k = 0; k < 3; k++) { const x = 6 + k * (wide + 3), y = 28 - tall - (k === 1 ? 2 : 0); R(x, y, wide, tall, hull); R(x, y - 3, wide, 3, tip); R(x, y, 1, tall, 'rgba(255,255,255,0.35)'); R(x, y + tall - 3, wide, 2, '#6a4a22'); }
      E(25, 8, 5, 5, tint ?? '#3a0e0a'); E(25, 8, 3.6, 3.6, key === 'holyround' ? '#dff4ff' : '#ff6a2a'); R(23, 7, 5, 2, key === 'holyround' ? '#7ab8e0' : '#3a0e0a'); R(24, 6, 2, 5, key === 'holyround' ? '#7ab8e0' : '#3a0e0a');
      break;
    }
    case 'molotov': // 화염병: 갈색 병 · 헝겊 심지 · 불꽃
      P([[11, 12], [19, 12], [21, 16], [21, 29], [9, 29], [9, 16]], '#5a3a1a'); R(10, 18, 3, 9, '#8a5a2a'); R(12, 8, 6, 5, '#4a2e14');
      R(11, 22, 10, 6, 'rgba(200,120,40,0.45)'); P([[13, 8], [17, 8], [19, 3], [15, 5], [13, 1], [12, 5]], '#e8d8b0');
      E(16, 3, 3, 3, '#ff8a2a'); E(16, 2.5, 1.6, 2, '#ffe07a');
      break;
    case 'grenade': // 파편 수류탄: 홈 파인 몸 · 안전손잡이 · 고리
      E(15, 19, 8, 9, '#3e4a32'); for (let y = 12; y < 27; y += 3) R(8, y, 15, 1, '#2a3222'); for (let x = 10; x < 22; x += 3) R(x, 11, 1, 16, '#2a3222');
      E(13, 16, 2.5, 3, '#5e6c4a'); R(12, 6, 7, 5, '#6a6e72'); P([[19, 7], [27, 10], [26, 13], [19, 10]], '#8a8e92'); E(9, 7, 3, 3, '#8a8e92'); E(9, 7, 1.6, 1.6, '#1a1a1a');
      break;
    case 'flashbang': // 섬광탄: 흰 원통 · 구멍 줄 · 은빛 뚜껑
      R(9, 9, 14, 19, '#d8dcdf'); R(9, 9, 3, 19, '#f2f4f5'); for (let y = 12; y < 26; y += 4) for (let x = 12; x < 22; x += 3) R(x, y, 2, 2, '#5a6068');
      R(10, 5, 12, 4, '#9aa2aa'); P([[21, 6], [28, 9], [27, 12], [21, 9]], '#b8c0c8'); E(15, 18, 13, 13, 'rgba(255,255,220,0.12)');
      break;
    case 'pistol':
      P([[4, 9], [28, 9], [28, 15], [13, 15], [12, 26], [5, 26], [7, 15], [4, 15]], '#25272b');
      R(4, 9, 24, 2, '#4a4e55'); R(6, 18, 5, 7, '#3a2f28'); P([[13, 15], [17, 15], [17, 20], [13, 19]], '#1a1b1e');
      R(14, 16, 2, 2, '#4a4e55'); R(26, 8, 2, 1, '#4a4e55'); R(9, 12, 12, 1, '#3a3d42');
      break;
    case 'blackmask': // 25차: 코와 입을 덮는 검은 천 마스크, 귀걸이 끈 둘
      for (const sx of [-1, 1]) for (let k = 0; k < 12; k++) { const a = Math.PI * (0.5 + (k / 11) * 1.0) * sx, x = Math.round(16 + sx * 11 + Math.cos(a) * 3 * sx), y = Math.round(15 + Math.sin(a) * 5); R(x, y, 1, 1, '#3a3836'); }
      P([[5, 10], [16, 7], [27, 10], [26, 20], [16, 26], [6, 20]], '#1c1b1a');
      P([[16, 7], [27, 10], [26, 20], [16, 26]], '#262422');
      Ln(16, 8, 16, 25, 1, '#363330'); R(8, 12, 16, 1, '#302e2c'); R(8, 19, 16, 1, '#302e2c');
      break;
    case 'flamer': // 25차: 국방색 연료통 둘 + 호스 + 긴 분사관
      R(3, 6, 6, 20, '#4e5a2e'); R(9, 8, 6, 18, '#5c6a36'); R(3, 6, 6, 2, '#6e7c44'); R(4, 3, 4, 3, '#3a4222'); R(10, 5, 4, 3, '#3a4222');
      R(3, 14, 12, 2, '#6a6a4a');
      Ln(9, 27, 16, 22, 2, '#2a2a2c');
      R(14, 15, 15, 4, '#8a9098'); R(14, 15, 15, 1, '#b8bec6'); R(27, 14, 4, 6, '#4a4e55'); R(17, 19, 3, 6, '#2a6a6a');
      R(30, 16, 2, 2, '#ffb040');
      break;
    case 'bow':
      for (let k = 0; k < 26; k++) { const a = (k / 25 - 0.5) * 2.2, x = Math.round(9 + Math.cos(a) * 14 - 6), y = Math.round(16 + Math.sin(a) * 14); R(x, y, 2, 2, '#8a6238'); R(x, y, 1, 1, '#b08a52'); }
      Ln(5, 2, 5, 29, 1, '#e8e2d0'); R(6, 14, 3, 4, '#3a2a1e');
      Ln(4, 16, 28, 16, 1, '#9a7a4a'); P([[28, 14], [31, 16], [28, 18]], '#c9ced6'); P([[3, 13], [6, 16], [3, 19]], '#c8382a');
      break;
    case 'arrows':
      for (let k = 0; k < 4; k++) { const y = 8 + k * 5; Ln(4, y + 6, 26, y, 1, '#9a7a4a'); P([[26, y - 2], [30, y - 1], [27, y + 2]], tint ?? '#c9ced6'); P([[3, y + 4], [6, y + 5], [4, y + 8]], '#c8382a'); }
      R(9, 22, 13, 8, '#6a4a2a'); R(9, 22, 13, 2, '#8a6238');
      break;
    case 'pickaxe':
      Ln(6, 29, 20, 9, 3, '#6a4a2e'); Ln(7, 28, 19, 11, 1, '#8a6238');
      P([[8, 6], [16, 4], [24, 6], [31, 12], [24, 9], [16, 8], [9, 9]], '#6a6e74'); P([[24, 6], [31, 12], [29, 12]], '#a8aeb6');
      break;
    case 'hook':
      Ln(4, 30, 18, 12, 2, '#3a3430');
      for (let k = 0; k < 14; k++) { const a = Math.PI * (0.9 + k / 13 * 1.3), x = Math.round(22 + Math.cos(a) * 6), y = Math.round(10 + Math.sin(a) * 6); R(x, y, 2, 2, '#7c8492'); }
      P([[27, 13], [30, 9], [28, 15]], '#c9ced6');
      break;
    case 'ammo':
      R(5, 16, 22, 12, '#4a5a3a'); R(5, 16, 22, 2, '#6a7a52'); R(7, 20, 18, 3, '#d8d2c4');
      for (let k = 0; k < 4; k++) { R(7 + k * 5, 6, 3, 10, '#c9963a'); R(7 + k * 5, 4, 3, 3, '#b0703a'); R(7 + k * 5, 6, 1, 10, '#e8c26a'); }
      break;
    case 'greathelm': { // 44차 통투구: 납작한 윗면 · 십자 눈 틈 · 깃털 장식
      const C = tint ?? '#c83a1e';
      R(8, 9, 16, 19, '#5c636c'); R(8, 9, 3, 19, '#7c848e'); R(8, 7, 16, 3, '#4a5058');
      R(10, 16, 12, 2, '#14161a'); R(15, 12, 2, 11, '#14161a');
      for (let k = 0; k < 3; k++) { R(11 + k * 2, 21, 1, 1, '#14161a'); R(19 + k * 2 - 2, 21, 1, 1, '#14161a'); }
      P([[14, 7], [18, 1], [26, 3], [24, 7], [18, 8]], C); P([[18, 1], [22, 1], [26, 3]], shade(C, 0.3));
      break;
    }
    case 'hornhelm': { // 44차 뿔투구: 둥근 머리덮개 · 코가리개 · 양옆으로 휜 뿔
      const C = tint ?? '#d8ccb0';
      E(16, 18, 9, 8, '#5c636c'); E(14, 15, 4, 3, '#8a929c'); R(7, 19, 18, 2, '#2e323a'); R(15, 19, 2, 8, '#5c636c');
      P([[8, 17], [3, 12], [2, 4], [5, 9], [9, 14]], C); P([[24, 17], [29, 12], [30, 4], [27, 9], [23, 14]], C);
      P([[2, 4], [4, 5], [5, 9]], shade(C, -0.25)); P([[30, 4], [28, 5], [27, 9]], shade(C, -0.25));
      break;
    }
    case 'skullhelm': { // 44차 해골 투구: 짐승 해골 · 깊은 눈구멍 · 윗니 · 작은 뿔
      const C = tint ?? '#d8ccb0';
      E(16, 15, 10, 9, C); E(16, 21, 6, 4, C); E(12, 15, 3, 3, '#14100e'); E(20, 15, 3, 3, '#14100e'); R(15, 19, 2, 2, '#14100e');
      for (let k = 0; k < 5; k++) R(12 + k * 2, 24, 1, 3, '#f2ead8');
      P([[9, 9], [6, 2], [10, 7]], '#2a2420'); P([[23, 9], [26, 2], [22, 7]], '#2a2420'); E(13, 11, 3, 2, shade(C, 0.25));
      break;
    }
    case 'maskhelm': { // 44차 5층 도자기 얼굴 투구: 쇠 머리덮개 · 흰 얼굴판 · 칼날 볏 셋
      const C = tint ?? '#f2eee6';
      E(16, 16, 11, 11, '#5c636c'); E(16, 18, 8, 9, C); E(14, 15, 3, 1.2, '#14100e'); E(19, 15, 3, 1.2, '#14100e'); R(14, 22, 5, 1, '#14100e'); R(16, 9, 1, 18, shade(C, -0.25));
      P([[11, 6], [9, 1], [13, 5]], '#8a929c'); P([[15, 5], [16, 0], [17, 5]], '#8a929c'); P([[21, 6], [23, 1], [19, 5]], '#8a929c');
      break;
    }
    case 'helmet':
      E(16, 16, 12, 11, '#2b2f36');
      g.clearRect(0, 22, 32, 10); R(5, 20, 22, 4, '#2b2f36');
      P([[9, 14], [26, 13], [26, 20], [11, 20]], '#5c7f9a'); R(12, 15, 10, 1, '#a9c7da');
      R(8, 6, 6, 2, '#4a505a'); R(4, 24, 24, 2, '#1a1c20');
      break;
    case 'jacket':
      P([[10, 5], [22, 5], [29, 12], [26, 15], [24, 13], [24, 28], [8, 28], [8, 13], [6, 15], [3, 12]], '#4a5236');
      R(15, 6, 2, 22, '#2e3322'); R(16, 6, 1, 22, '#b9b49a'); R(10, 5, 4, 3, '#3a4028'); R(18, 5, 4, 3, '#3a4028');
      for (let y = 10; y < 28; y += 5) { R(8, y, 7, 1, '#3a4028'); R(17, y, 7, 1, '#3a4028'); }
      break;
    // 50차 등 칸: 어깨에 두르는 망토 (천 색 = tint) · 접어 갠 담요
    case 'cape': {
      const C = tint ?? '#3c6a8a', D = shade(C, -0.34), H = shade(C, 0.22);
      P([[12, 3], [20, 3], [22, 6], [28, 28], [22, 30], [16, 29], [10, 30], [4, 28], [10, 6]], C);
      P([[12, 3], [16, 7], [20, 3], [19, 9], [13, 9]], D); E(16, 8, 2, 2, '#c9a23e');
      for (const x of [9, 14, 19, 24]) R(x, 14, 1, 14, D);
      P([[11, 6], [13, 7], [8, 27], [5, 27]], H);
      break;
    }
    // 279차 가방 그림: 토트 · 숄더(체인) · 보스턴 · 더플 · 전술 배낭 · 서류 가방 (색 = tint)
    case 'tote': {
      const C = tint ?? '#d8cdb4', D = shade(C, -0.3), H = shade(C, 0.2);
      R(10, 4, 2, 9, D); R(20, 4, 2, 9, D); R(10, 4, 12, 2, D);
      P([[6, 12], [26, 12], [28, 29], [4, 29]], C);
      R(6, 12, 20, 2, H); R(4, 27, 24, 2, D);
      for (let y = 16; y < 26; y += 4) for (let x = 9 + ((y / 4) % 2) * 2; x < 24; x += 4) R(x, y, 1, 1, H);
      break;
    }
    case 'shoulder': {
      const C = tint ?? '#6a4a32', D = shade(C, -0.32), H = shade(C, 0.24);
      for (let k = 0; k <= 8; k++) { const a = Math.PI * (1 + k / 8); R(Math.round(16 + Math.cos(a) * 9), Math.round(13 + Math.sin(a) * 9), 2, 2, '#c9a23e'); }
      R(5, 13, 22, 15, C);
      for (let k = 0; k < 4; k++) { R(7 + k * 5, 14, 1, 13, D); }
      P([[5, 13], [27, 13], [27, 20], [16, 23], [5, 20]], D); R(5, 13, 22, 1, H); R(14, 19, 4, 3, '#e0b437');
      break;
    }
    case 'boston': {
      const C = tint ?? '#8a5a34', D = shade(C, -0.34), H = shade(C, 0.2);
      R(11, 5, 2, 8, D); R(19, 5, 2, 8, D); R(11, 5, 10, 2, D);
      E(16, 20, 13, 8, C); R(3, 20, 26, 8, C); R(3, 26, 26, 2, D); R(6, 14, 20, 1, H); R(4, 19, 24, 1, D); R(15, 18, 3, 3, '#c9a23e');
      break;
    }
    case 'duffel': {
      const C = tint ?? '#34485c', D = shade(C, -0.34), H = shade(C, 0.22);
      E(6, 19, 4, 8, D); R(6, 11, 20, 16, C); E(26, 19, 4, 8, C); E(26, 19, 2, 5, D);
      R(6, 11, 20, 2, H); R(9, 7, 2, 6, D); R(21, 7, 2, 6, D); R(9, 6, 14, 2, D); R(6, 18, 20, 1, D); R(14, 17, 4, 3, '#c9a23e');
      break;
    }
    case 'tacpack': {
      const C = tint ?? '#4e5638', D = shade(C, -0.36), H = shade(C, 0.2);
      R(7, 5, 18, 24, C); R(7, 5, 18, 3, D); R(9, 12, 14, 10, D);
      for (let y = 13; y < 22; y += 3) R(9, y, 14, 1, H);
      R(5, 9, 2, 16, D); R(25, 9, 2, 16, D); R(12, 24, 8, 4, D); R(15, 3, 2, 3, '#2a2a2a');
      break;
    }
    case 'briefcase': {
      const C = tint ?? '#2a2624', D = shade(C, -0.3), H = shade(C, 0.35);
      R(12, 6, 8, 2, '#6a6a70'); R(12, 6, 2, 5, '#6a6a70'); R(18, 6, 2, 5, '#6a6a70');
      R(4, 10, 24, 17, C); R(4, 10, 24, 2, H); R(4, 17, 24, 1, D); R(8, 16, 3, 3, '#b8bcc4'); R(21, 16, 3, 3, '#b8bcc4'); R(4, 25, 24, 2, D);
      break;
    }
    case 'porterbag': { // 54차 짐꾼 가방: 불룩한 캔버스 배낭 · 멜빵 · 묶은 줄
      const C = tint ?? '#8a6a3a', D = shade(C, -0.35), H = shade(C, 0.22);
      E(16, 18, 10, 11, C); R(8, 20, 16, 9, D); R(9, 10, 14, 2, H); R(10, 7, 12, 4, D);
      R(11, 14, 2, 14, D); R(19, 14, 2, 14, D); R(7, 22, 18, 2, '#3a2a1a'); R(14, 23, 4, 3, '#c9a23e');
      break;
    }
    case 'handcart': { // 54차 리어카: 짐칸 · 손잡이 · 큰 바퀴 둘
      R(4, 12, 22, 9, '#6a7a8a'); R(4, 12, 22, 2, '#8a9aaa'); R(4, 19, 22, 2, '#4a5a6a'); R(25, 10, 6, 2, '#3a3a40'); R(29, 8, 2, 4, '#3a3a40');
      E(9, 24, 5, 5, '#2a2a2e'); E(9, 24, 2, 2, '#b8bcc4'); E(21, 24, 5, 5, '#2a2a2e'); E(21, 24, 2, 2, '#b8bcc4');
      R(6, 9, 4, 3, '#c89a5a'); R(12, 8, 6, 4, '#8a6a3a'); R(19, 9, 5, 3, '#a8a49c');
      break;
    }
    case 'blanket': {
      const C = tint ?? '#8a5a4a', D = shade(C, -0.32), H = shade(C, 0.2);
      R(4, 9, 24, 7, C); R(4, 16, 24, 6, D); R(5, 22, 22, 5, C); R(4, 9, 24, 1, H); R(5, 22, 22, 1, H);
      for (let x = 6; x < 27; x += 4) { R(x, 12, 2, 1, H); R(x + 2, 24, 2, 1, D); }
      for (let x = 5; x < 27; x += 2) R(x, 27, 1, 2, D);
      break;
    }
    // 40차: 긴 겉옷 (천 색 = tint)
    case 'trench': {
      const C = tint ?? '#8a6a44', D = shade(C, -0.32);
      P([[11, 2], [21, 2], [27, 8], [29, 20], [26, 21], [25, 11], [25, 31], [7, 31], [7, 11], [6, 21], [3, 20], [5, 8]], C);
      P([[11, 2], [16, 10], [13, 14], [10, 6]], D); P([[21, 2], [16, 10], [19, 14], [22, 6]], D);
      R(7, 16, 18, 3, D); R(15, 16, 3, 3, '#c9b48a'); R(16, 19, 1, 12, D);
      R(13, 11, 1, 1, '#2a2420'); R(19, 11, 1, 1, '#2a2420'); R(13, 13, 1, 1, '#2a2420'); R(19, 13, 1, 1, '#2a2420');
      break;
    }
    case 'firesuit': {
      const C = tint ?? '#b8954a', D = shade(C, -0.3);
      P([[10, 3], [22, 3], [28, 9], [29, 22], [25, 22], [24, 12], [24, 28], [8, 28], [8, 12], [7, 22], [3, 22], [4, 9]], C);
      R(8, 13, 16, 2, '#e8ecef'); R(8, 23, 16, 2, '#e8ecef'); R(3, 18, 4, 2, '#e8ecef'); R(25, 18, 4, 2, '#e8ecef');
      R(15, 3, 3, 25, D); R(12, 2, 9, 3, D);
      break;
    }
    case 'combatcoat': {
      const C = tint ?? '#4e5638', D = shade(C, -0.38);
      P([[10, 3], [22, 3], [28, 9], [29, 21], [25, 21], [24, 12], [24, 28], [8, 28], [8, 12], [7, 21], [3, 21], [4, 9]], C);
      E(7, 8, 4, 3, D); E(25, 8, 4, 3, D);
      R(9, 9, 14, 11, D); R(10, 14, 3, 5, C); R(14, 14, 3, 5, C); R(19, 14, 3, 5, C); R(8, 20, 16, 2, D);
      break;
    }
    case 'hauberk': {
      const C = tint ?? '#5a1a16';
      P([[10, 3], [22, 3], [28, 9], [29, 20], [25, 20], [24, 11], [25, 30], [7, 30], [8, 11], [7, 20], [3, 20], [4, 9]], '#8a929c');
      for (let y = 5; y < 30; y += 2) for (let x = 6 + (y % 4 ? 1 : 0); x < 27; x += 2) R(x, y, 1, 1, '#5e666f');
      P([[12, 5], [20, 5], [21, 30], [11, 30]], C); R(11, 16, 10, 2, '#2a2420'); R(15, 16, 2, 2, '#c9a23e');
      break;
    }
    case 'platecoat': {
      const C = tint ?? '#3a2a5a', D = shade(C, -0.3);
      P([[9, 18], [23, 18], [27, 31], [5, 31]], C); R(15, 20, 2, 11, D);
      E(16, 11, 8, 8, '#9aa3ad'); R(8, 3, 16, 5, '#7c8590'); E(6, 8, 4, 4, '#b8c0c8'); E(26, 8, 4, 4, '#b8c0c8');
      for (let k = 0; k < 5; k++) R(8 + k * 3, 18, 3, 7, k % 2 ? '#7c8590' : '#a9b2bb');
      R(16, 6, 1, 12, '#4a5058');
      break;
    }
    case 'vest':
      P([[9, 4], [13, 4], [16, 8], [19, 4], [23, 4], [26, 10], [26, 28], [6, 28], [6, 10]], '#3a3f46');
      R(9, 12, 6, 9, '#4f5660'); R(17, 12, 6, 9, '#4f5660'); R(6, 23, 20, 3, '#2a2e33');
      R(8, 24, 2, 1, '#9aa3ad'); R(22, 24, 2, 1, '#9aa3ad');
      break;
    case 'gloves':
      P([[4, 22], [4, 12], [6, 9], [8, 12], [9, 8], [11, 11], [12, 8], [14, 12], [15, 16], [16, 22]], '#d1a83a');
      P([[16, 24], [16, 13], [18, 10], [20, 13], [21, 9], [23, 12], [24, 9], [26, 13], [27, 17], [28, 24]], '#e0b84a');
      R(4, 22, 12, 5, '#8a6a2a'); R(16, 24, 12, 5, '#9a7a32');
      break;
    case 'boxmitt': { // 346차 권투 글러브: 끈으로 묶어 걸어 둔 한 켤레
      const T = (tint ?? '#b8262a#ece8de#7a1418').split(/(?=#)/), C = T[0], W = T[1] ?? '#ece8de', D = T[2] ?? shade(C, -0.35);
      R(10, 2, 1, 5, W); R(21, 3, 1, 5, W); R(11, 2, 10, 1, W);
      R(6, 6, 9, 6, W); R(7, 8, 7, 1, D); E(10, 18, 7, 8, C); E(9, 15, 3, 3, shade(C, 0.22)); E(16, 16, 3, 4, D); R(5, 24, 10, 1, D);
      R(17, 9, 9, 6, W); R(18, 11, 7, 1, D); E(21, 21, 7, 8, shade(C, -0.08)); E(20, 18, 3, 3, shade(C, 0.18)); E(27, 19, 3, 4, D); R(16, 27, 10, 1, D);
      break;
    }
    case 'ropewrap': { // 346차 밧줄 권갑: 주먹에 감은 삼끈 두 벌 · 너클의 매듭
      const T = (tint ?? '#d8c39a#efe2c2#8a7048').split(/(?=#)/), C = T[0], H = T[1] ?? shade(C, 0.2), D = T[2] ?? shade(C, -0.35);
      for (const [ox, oy, k] of [[3, 3, 0], [16, 6, 1]] as const) {
        P([[ox + 2, oy + 8], [ox + 10, oy + 8], [ox + 11, oy + 23], [ox + 1, oy + 23]], C);
        E(ox + 6, oy + 5, 6, 5, k ? shade(C, -0.06) : C);
        for (let q = 0; q < 5; q++) { R(ox + 1, oy + 9 + q * 3, 10, 1, D); R(ox + 2, oy + 10 + q * 3, 8, 1, H); }
        for (let q = 0; q < 3; q++) E(ox + 3 + q * 3, oy + 2, 1.6, 1.6, H);
        P([[ox + 2, oy + 6], [ox + 10, oy + 3], [ox + 10, oy + 4.4], [ox + 2, oy + 7.4]], D);
      }
      R(13, 25, 1, 4, H); R(14, 28, 3, 1, H);
      break;
    }
    case 'workpants':
      P([[8, 3], [24, 3], [26, 29], [19, 29], [16, 12], [13, 29], [6, 29]], '#2f3c55');
      R(8, 3, 16, 3, '#25304a'); R(15, 4, 2, 6, '#1c2438'); R(7, 18, 6, 5, '#46557a'); R(19, 18, 6, 5, '#46557a');
      R(10, 7, 4, 3, '#25304a');
      break;
    case 'shinguard':
      P([[6, 4], [13, 4], [14, 26], [10, 29], [5, 26]], '#24262a'); P([[18, 4], [25, 4], [26, 26], [22, 29], [17, 26]], '#24262a');
      R(7, 8, 5, 14, '#5c626b'); R(19, 8, 5, 14, '#5c626b'); R(6, 10, 8, 1, '#8a6a2a'); R(18, 10, 8, 1, '#8a6a2a');
      R(6, 20, 8, 1, '#8a6a2a'); R(18, 20, 8, 1, '#8a6a2a');
      break;
    case 'noodle':
      P([[8, 9], [24, 9], [22, 28], [10, 28]], '#efe9dc'); R(8, 8, 16, 3, '#c94a3a'); R(10, 16, 12, 5, '#d99a2b'); R(9, 27, 14, 2, '#cfc8b8');
      break;
    case 'ricebox':
      P([[4, 14], [16, 8], [28, 14], [16, 20]], '#3a3330'); P([[4, 14], [16, 20], [16, 26], [4, 20]], '#2a2420'); P([[16, 20], [28, 14], [28, 20], [16, 26]], '#1f1a17');
      P([[7, 14], [16, 10], [21, 12], [12, 16]], '#f4f0e6'); P([[13, 16], [22, 12], [25, 14], [16, 18]], '#c9783a'); E(20, 15, 2, 1, '#5a9a4a');
      break;
    case 'plaster':
      P([[4, 20], [20, 4], [28, 12], [12, 28]], '#d9a87a'); P([[11, 13], [13, 11], [21, 19], [19, 21]], '#f2ead8');
      for (let k = 0; k < 4; k++) R(6 + k * 4, 18 - k * 4, 1, 1, '#b8865a');
      break;
    case 'painkiller':
      R(6, 8, 20, 16, '#cfd6dc'); R(6, 8, 20, 2, '#eef2f5');
      for (let y = 0; y < 2; y++) for (let x = 0; x < 3; x++) E(11 + x * 5, 14 + y * 6, 2, 2, '#f8f8f4');
      R(6, 22, 20, 2, '#8a96a0');
      break;
    case 'saline':
      P([[9, 6], [23, 6], [25, 28], [7, 28]], '#f2a24a'); R(10, 12, 12, 8, '#fff4e0'); R(13, 14, 6, 2, '#2f6fb8');
      break;
    case 'firstaid':
      R(5, 10, 22, 16, '#e8e2d6'); R(5, 10, 22, 2, '#fbfaf4'); R(13, 6, 6, 4, '#8a8478'); R(14, 13, 4, 10, '#c9302a'); R(11, 16, 10, 4, '#c9302a');
      break;
    case 'padthai': case 'khaoman': case 'noodlesoup': {
      E(16, 20, 13, 7, '#efe9dc'); E(16, 19, 10, 5, key === 'noodlesoup' ? '#b8662e' : '#f6f0e2');
      if (key === 'padthai') { E(16, 18, 8, 4, '#d9a04a'); R(12, 16, 3, 1, '#c94a3a'); R(18, 19, 3, 1, '#5a9a4a'); E(22, 17, 2, 1, '#e8d64a'); }
      if (key === 'khaoman') { E(13, 18, 5, 3, '#fbf8f0'); P([[16, 15], [24, 15], [24, 21], [16, 21]], '#e9c49a'); R(17, 16, 6, 1, '#d9a87a'); }
      if (key === 'noodlesoup') { for (let k = 0; k < 4; k++) R(10 + k * 3, 17, 1, 4, '#f2e2b0'); R(18, 16, 3, 2, '#5a9a4a'); }
      break;
    }
    case 'espresso': // 211차 에스프레소: 받침 위 작고 두툼한 흰 잔 · 진한 갈색 위 황금빛 크레마
      E(16, 25, 11, 3.5, '#f2eee4'); E(16, 24.5, 8.5, 2.6, '#e2ddd0');
      P([[10, 15], [22, 15], [21, 24], [11, 24]], '#f6f2ea'); R(10, 15, 2, 9, '#ffffff'); R(20, 16, 2, 8, '#dcd6ca');
      E(16, 15, 6, 1.8, '#3a1e10'); E(16, 14.8, 4.5, 1.2, '#c8823a'); R(14, 14, 2, 1, '#e8b066');
      R(22, 17, 3, 1, '#f6f2ea'); R(24, 17, 1, 4, '#f6f2ea'); R(22, 20, 3, 1, '#f6f2ea');
      R(13, 8, 1, 3, '#d8d2c6'); R(17, 6, 1, 4, '#d8d2c6'); R(15, 10, 1, 2, '#d8d2c6');
      break;
    case 'americano': // 211차 아메리카노: 종이 컵 · 검은 뚜껑 · 갈색 컵 홀더 · 김
      P([[9, 9], [23, 9], [21, 29], [11, 29]], '#f4f0e6'); R(8, 7, 16, 3, '#1e1a18'); R(10, 5, 12, 2, '#2e2a28'); R(19, 6, 2, 1, '#4a4642');
      P([[10, 15], [22, 15], [21.4, 22], [10.6, 22]], '#8a5a32'); R(11, 17, 10, 1, '#6a4224'); R(11, 20, 10, 1, '#6a4224');
      R(12, 1, 1, 3, '#d8d2c6'); R(15, 0, 1, 4, '#d8d2c6'); R(18, 1, 1, 3, '#d8d2c6');
      break;
    case 'latte': // 211차 카페라테: 유리잔 · 우유 층 · 커피 층 · 위에 흰 거품과 잎 무늬
      P([[10, 6], [22, 6], [21, 29], [11, 29]], '#e8eef0'); P([[10.8, 8], [21.2, 8], [20.4, 28], [11.6, 28]], '#f2ece0');
      P([[11.2, 15], [20.8, 15], [20.4, 22], [11.6, 22]], '#c8945a'); P([[11.6, 22], [20.4, 22], [20.2, 28], [11.8, 28]], '#a86a3a');
      E(16, 9, 4.8, 1.6, '#fbf8f0'); R(15, 8, 2, 2, '#c8945a'); R(14, 9, 1, 1, '#c8945a'); R(17, 9, 1, 1, '#c8945a');
      R(11, 8, 1, 20, '#ffffff');
      break;
    case 'hcoffee': // 211차 지옥 커피: 금 간 검은 돌잔 · 붉게 끓는 커피 · 유황 김
      E(16, 26, 11, 3, '#2a1a16');
      P([[8, 12], [24, 12], [22, 26], [10, 26]], '#2e2624'); R(8, 12, 2, 14, '#4a3e3a'); Ln(13, 25, 15, 16, 1, '#6a5a54'); Ln(19, 24, 20, 18, 1, '#6a5a54');
      E(16, 12, 8, 2.4, '#5a1a0e'); E(16, 11.8, 5, 1.4, '#c8402a'); R(15, 11, 2, 1, '#ffb04a');
      R(24, 15, 3, 2, '#2e2624'); R(26, 15, 2, 6, '#2e2624'); R(24, 20, 3, 2, '#2e2624');
      R(12, 4, 1, 4, '#e8d84a'); R(16, 2, 1, 5, '#f2e070'); R(19, 5, 1, 3, '#e8d84a');
      break;
    case 'henergy': // 211차 지옥 에너지 드링크: 뼈빛 캔 · 붉은 띠 · 검은 뿔 문양
      R(11, 3, 10, 2, '#8a7a6a'); R(10, 5, 12, 23, '#e8dcc0'); R(10, 5, 3, 23, '#f6eed8'); R(19, 5, 3, 23, '#b8a888');
      R(10, 12, 12, 9, '#9a1a12'); P([[12, 20], [14, 13], [16, 17], [18, 13], [20, 20], [16, 18]], '#1a0e0c'); R(15, 15, 2, 1, '#ff8a3a');
      R(11, 27, 10, 2, '#6a5a4a');
      break;
    case 'hnosleep': // 211차 수면방해제: 검은 유리병 · 감긴 눈에 그은 붉은 줄 표 · 핏빛 알약 셋
      R(12, 4, 8, 3, '#6a1a14'); R(11, 7, 10, 2, '#2a2224');
      P([[9, 9], [23, 9], [24, 28], [8, 28]], '#1e1a1e'); R(9, 9, 2, 19, '#3a343a');
      R(10, 14, 12, 8, '#e8dcc8'); Ln(12, 18, 20, 18, 1, '#2a2224'); R(12, 17, 1, 1, '#2a2224'); R(19, 17, 1, 1, '#2a2224'); Ln(11, 21, 21, 15, 1, '#c8281e');
      for (const [x, y] of [[4, 26], [27, 24], [26, 29]] as const) E(x, y, 1.6, 1.2, '#b82a1e');
      break;
    case 'coffee': case 'thaitea':
      P([[9, 7], [23, 7], [21, 28], [11, 28]], key === 'coffee' ? '#7a4a2a' : '#e8873a'); R(8, 5, 16, 3, '#f4f0e6'); R(15, 1, 2, 5, '#c94a3a');
      R(11, 18, 10, 4, '#f4f0e6');
      break;
    case 'ethwater': // 88차 에틸라 생수: 각진 유리병 · 금빛 뚜껑 · 물 속에 떠도는 진주빛 알갱이 · 하늘색 띠 상표
      R(13, 3, 6, 4, '#c9a23e'); R(13, 3, 6, 1, '#f0d878'); R(12, 7, 8, 2, '#d8e8ec');
      P([[11, 9], [21, 9], [23, 12], [23, 28], [21, 30], [11, 30], [9, 28], [9, 12]], '#7a98a4'); P([[11.6, 10], [20.4, 10], [22, 12.6], [22, 27.6], [20.4, 29], [11.6, 29], [10, 27.6], [10, 12.6]], '#d6eef2');
      R(10, 17, 12, 6, '#9ad0e0'); R(10, 17, 12, 1, '#ffffff'); R(13, 19, 6, 2, '#ffffff');
      for (const [x, y] of [[13, 13], [18, 25], [15, 27], [20, 14]]) R(x, y, 1, 1, '#c4b4ec');
      R(11, 11, 1, 6, '#ffffff');
      break;
    case 'ethcandy': // 88차 에틸라 사탕: 양 끝을 비튼 반투명 포장 · 안의 진주빛 알사탕
      P([[4, 12], [10, 15], [10, 18], [4, 21]], '#d8e8f0'); P([[28, 12], [22, 15], [22, 18], [28, 21]], '#d8e8f0');
      E(16, 16.5, 7, 6, '#9ac8d4'); E(16, 16.5, 6, 5, '#e4f6f8'); E(14, 14.5, 2.4, 1.6, '#ffffff'); E(18, 18.5, 2.2, 1.8, '#c4b4ec');
      break;
    case 'hgarlic': // 88차 마늘 한 통: 희고 통통한 쪽이 모인 덩이 · 보랏빛 줄 · 말린 뿌리와 꼭지
      E(16, 20, 10, 8, '#8a8478'); E(16, 19, 9.2, 7.4, '#efeae0'); E(11.5, 19.5, 3.4, 6, '#f8f4ec'); E(20.5, 19.5, 3.4, 6, '#e4ded2');
      Ln(13, 13, 14, 26, 1, '#c8bcd8'); Ln(19, 13, 18, 26, 1, '#c8bcd8'); Ln(16, 12, 16, 27, 1, '#d8d0c4');
      P([[14, 12], [18, 12], [17, 6], [15, 6]], '#d8d0b8'); R(15, 4, 2, 3, '#b8ae94');
      for (const x of [12, 14, 16, 18, 20]) R(x, 27, 1, 2, '#a89c84');
      break;
    case 'honion': // 88차 양파: 붉은 갈색 겉껍질 · 결 · 위로 뻗은 마른 꼭지 · 아래 잔뿌리
      E(16, 19, 10, 9.5, '#5a2a1a'); E(16, 18.5, 9.2, 8.8, '#a8502a'); E(13, 16, 4, 5, '#c8703a'); E(12, 15, 1.6, 2, '#e8a070');
      Ln(16, 10, 16, 27, 1, '#7a3a20'); Ln(11, 12, 10, 25, 1, '#8a4224'); Ln(21, 12, 22, 25, 1, '#8a4224');
      P([[14.5, 10], [17.5, 10], [17, 4], [15, 4]], '#c8a060'); R(15.5, 3, 1, 2, '#8a6a3a');
      for (const x of [13, 15, 17, 19]) Ln(x, 27, x + (x < 16 ? -1 : 1), 30, 1, '#c8b890');
      break;
    case 'boiledegg': // 198차 삶은 계란: 껍질째 하나 (금 간 자리) · 반으로 가른 하나 (노른자)
      E(12.5, 25, 8, 2.2, 'rgba(0,0,0,0.22)'); E(23, 26.5, 7, 2, 'rgba(0,0,0,0.22)');
      E(12, 16, 7.2, 9.2, '#b8a890'); E(12, 15.6, 6.6, 8.6, '#efe4d0'); E(10, 12.5, 2.4, 3.6, '#fbf6ec'); E(14.5, 19.5, 3, 3.4, '#e2d4bc');
      Ln(8, 15, 11, 17, 1, '#a89878'); Ln(11, 17, 13, 15, 1, '#a89878'); Ln(13, 15, 16, 18, 1, '#a89878');
      E(23, 23, 6.6, 4.6, '#d8d0c4'); E(23, 22.5, 6, 4, '#fbf9f2'); E(23, 22.6, 3, 2.3, '#e8a628'); E(22.3, 22, 1.2, 0.9, '#f8d070');
      break;
    case 'cake':
      P([[4, 20], [16, 12], [28, 20], [16, 26]], '#f4e6d0'); P([[4, 20], [16, 26], [16, 29], [4, 23]], '#d9a87a'); P([[16, 26], [28, 20], [28, 23], [16, 29]], '#c9905a');
      E(16, 16, 2, 2, '#c9302a');
      break;
    // ── 음식점 메뉴 (접시·그릇·컵 틀에 색만 바꾼다)
    case 'pizza':
      P([[6, 9], [27, 9], [16, 29]], '#e8b85a'); R(6, 7, 21, 3, '#c9883a'); E(12, 13, 2, 2, '#b8302a'); E(19, 14, 2, 2, '#b8302a'); E(16, 20, 2, 2, '#b8302a'); R(14, 11, 2, 1, '#4a8a3a');
      break;
    case 'burger':
      E(16, 11, 11, 6, '#d99a4a'); R(5, 14, 22, 3, '#5a9a3a'); R(5, 17, 22, 4, '#6a3a22'); R(6, 21, 20, 2, '#e8c84a'); E(16, 25, 11, 3, '#c9883a'); R(10, 8, 1, 1, '#f6e6b0'); R(17, 7, 1, 1, '#f6e6b0');
      break;
    case 'fries':
      for (let k = 0; k < 6; k++) R(9 + k * 2.5, 5 + (k % 3) * 2, 2, 12, '#f2cf5a');
      P([[7, 14], [25, 14], [23, 29], [9, 29]], '#c9302a'); R(12, 19, 8, 4, '#f4f0e6');
      break;
    case 'sandwich': case 'banhmi':
      if (key === 'banhmi') { E(16, 17, 13, 6, '#d9a04a'); R(5, 16, 22, 2, '#5a9a3a'); R(6, 18, 20, 1, '#c94a3a'); }
      else { P([[4, 22], [16, 8], [28, 22]], '#ecd9a8'); R(6, 20, 20, 2, '#5a9a3a'); R(6, 22, 20, 2, '#e8a0a0'); P([[4, 24], [28, 24], [28, 27], [4, 27]], '#ecd9a8'); }
      break;
    case 'taco': case 'burrito': case 'kebab':
      if (key === 'taco') { E(16, 20, 12, 9, '#e8c070'); E(16, 22, 9, 6, '#7a3a22'); R(9, 15, 14, 2, '#5a9a3a'); R(11, 14, 3, 1, '#c94a3a'); R(18, 14, 3, 1, '#f4e06a'); R(4, 22, 24, 7, 'rgba(0,0,0,0)'); }
      else { Ln(8, 26, 24, 8, 9, key === 'kebab' ? '#e8d6a8' : '#e8d2a0'); Ln(22, 10, 26, 6, 5, key === 'kebab' ? '#a0522a' : '#7a5a2a'); R(20, 9, 3, 2, '#5a9a3a'); }
      break;
    case 'sushi':
      for (const [x, y] of [[9, 17], [17, 13], [23, 19]] as [number, number][]) { E(x, y + 3, 5, 3, '#f4f0e6'); E(x, y, 5, 3, '#e8744a'); R(x - 1, y - 1, 2, 5, '#1c2a1c'); }
      break;
    case 'croissant':
      E(16, 18, 12, 7, '#d99a3a'); for (let k = -2; k <= 2; k++) R(16 + k * 4, 12, 1, 12, '#b8742a'); E(16, 16, 9, 4, '#e8b45a');
      break;
    case 'donut':
      E(16, 17, 12, 10, '#d9a050'); E(16, 15, 11, 8, '#e88aa8'); E(16, 16, 4, 3, 'rgba(0,0,0,0)'); g.clearRect(13, 14, 7, 5);
      for (const [x, y] of [[10, 12], [20, 11], [22, 18], [9, 19]] as [number, number][]) R(x, y, 2, 1, '#f4f0a0');
      break;
    case 'icecream':
      P([[10, 16], [22, 16], [16, 30]], '#d9a05a'); E(16, 12, 7, 6, '#f4e6e0'); E(12, 15, 4, 3, '#f4e6e0'); E(20, 15, 4, 3, '#f4e6e0'); E(16, 8, 3, 2, '#e88aa8');
      break;
    case 'hnectar': // 139차 천국의 술: 금테 두른 잔 · 분홍빛 금빛 술 · 잔 위로 반짝이
      E(16, 28, 7, 2, '#d8b45a'); R(15, 19, 2, 9, '#e8c86a'); P([[7, 6], [25, 6], [22, 16], [16, 19], [10, 16]], '#f4eee6');
      P([[9, 9], [23, 9], [21, 15], [16, 17], [11, 15]], '#f2a8c0'); R(9, 9, 14, 2, '#ffd8e4'); R(7, 5, 18, 2, '#e0b44a');
      R(25, 2, 1, 3, '#fff4c0'); R(24, 3, 3, 1, '#fff4c0'); R(5, 10, 1, 1, '#fffbe0');
      break;
    case 'lassi': case 'matcha': case 'bubbletea':
      P([[9, 7], [23, 7], [21, 28], [11, 28]], key === 'lassi' ? '#f6eed8' : key === 'matcha' ? '#8ab85a' : '#c9a07a'); R(8, 5, 16, 3, '#f4f0e6');
      if (key === 'bubbletea') { for (const [x, y] of [[13, 25], [17, 24], [19, 26], [15, 22]] as [number, number][]) E(x, y, 1.5, 1.5, '#2a1a12'); R(15, 1, 2, 5, '#e88aa8'); }
      break;
    case 'steak': case 'grilledfish': case 'eggtoast': case 'pancake': case 'hummus': case 'curry': case 'dimsum': case 'friedchicken': {
      E(16, 20, 14, 8, '#efe9dc'); E(16, 19, 11, 6, '#f8f4ea');
      if (key === 'steak') { E(15, 18, 8, 4, '#7a3a22'); R(10, 17, 9, 1, '#5a2a18'); R(22, 17, 3, 2, '#5a9a3a'); }
      if (key === 'grilledfish') { E(15, 18, 9, 3, '#a87a4a'); P([[23, 18], [28, 15], [28, 21]], '#a87a4a'); R(9, 17, 1, 1, '#1c1410'); }
      if (key === 'eggtoast') { R(8, 15, 9, 7, '#d9a04a'); E(21, 18, 5, 3.5, '#fbfaf4'); E(21, 18, 2, 2, '#f2c22a'); }
      if (key === 'pancake') { E(16, 19, 9, 3, '#d99a4a'); E(16, 17, 9, 3, '#e8b45a'); E(16, 15, 9, 3, '#e8b45a'); R(14, 12, 4, 2, '#fbf0c0'); }
      if (key === 'hummus') { E(13, 18, 6, 4, '#e8d6a0'); E(13, 18, 2, 1, '#c9a03a'); E(22, 17, 5, 3, '#e8c88a'); }
      if (key === 'curry') { E(12, 19, 6, 4, '#c97a2a'); E(21, 17, 6, 3, '#f0dca8'); R(18, 16, 1, 1, '#b8883a'); R(23, 17, 1, 1, '#b8883a'); }
      if (key === 'dimsum') { for (const [x, y] of [[11, 18], [17, 16], [21, 20]] as [number, number][]) { E(x, y, 4, 3, '#f4eedc'); R(x, y - 3, 1, 2, '#e0d6c0'); } }
      if (key === 'friedchicken') { E(13, 18, 5, 4, '#c97a2a'); E(20, 17, 5, 4, '#b8682a'); R(23, 13, 2, 4, '#f4eedc'); }
      break;
    }
    case 'pasta': case 'ramen': case 'pho': case 'bamee': case 'tomyum': case 'kimchistew': case 'tteok': case 'bibimbap': case 'biryani': case 'friedrice': case 'somtam': {
      const broth: Record<string, string> = { pasta: '#f2d88a', ramen: '#d9a86a', pho: '#e8d2a0', bamee: '#e8c070', tomyum: '#e8743a', kimchistew: '#c9402a', tteok: '#d9402a', bibimbap: '#f4f0e6', biryani: '#e8b85a', friedrice: '#e8c070', somtam: '#d9e2a0' };
      E(16, 20, 13, 7, key === 'bibimbap' || key === 'kimchistew' ? '#3a2a22' : '#efe9dc'); E(16, 19, 10, 5, broth[key]);
      if (key === 'pasta' || key === 'ramen' || key === 'pho' || key === 'bamee') for (let k = 0; k < 4; k++) R(10 + k * 3, 17, 1, 4, '#fbf0c0');
      if (key === 'pasta') E(16, 18, 4, 2, '#c94a3a');
      if (key === 'ramen') { E(20, 17, 2.5, 2, '#fbfaf4'); E(20, 17, 1, 1, '#f2b22a'); R(11, 16, 3, 2, '#5a9a4a'); }
      if (key === 'pho') { R(18, 16, 4, 2, '#8a4a3a'); R(11, 16, 3, 1, '#5a9a4a'); }
      if (key === 'tomyum') { E(13, 18, 2, 1.5, '#f2a07a'); E(19, 19, 2, 1.5, '#f2a07a'); R(16, 16, 3, 1, '#5a9a4a'); }
      if (key === 'kimchistew') { R(12, 17, 3, 2, '#f4f0e6'); R(18, 18, 3, 2, '#f4f0e6'); }
      if (key === 'tteok') for (let k = 0; k < 4; k++) R(10 + k * 3, 17 + (k % 2), 2, 3, '#f4e6d8');
      if (key === 'bibimbap') { R(10, 16, 4, 3, '#5a9a3a'); R(14, 18, 4, 2, '#e8743a'); R(18, 16, 4, 3, '#7a3a22'); E(16, 18, 2, 1.5, '#f2c22a'); }
      if (key === 'biryani' || key === 'friedrice') { for (let k = 0; k < 6; k++) R(9 + k * 3, 17 + (k % 2), 1, 1, key === 'biryani' ? '#c9702a' : '#5a9a4a'); }
      if (key === 'somtam') { for (let k = 0; k < 5; k++) R(10 + k * 3, 17, 2, 1, '#f2a03a'); E(20, 19, 1.5, 1.5, '#c9302a'); }
      break;
    }
    case 'steal': {
      // 훔치기 단추: 도둑 복면 (눈가리개 + 휘날리는 끈)
      const M = '#26212b';
      Ln(3, 18, 0, 22, 2, M); Ln(29, 18, 31, 23, 2, M);
      E(10, 16, 8.5, 6, M); E(22, 16, 8.5, 6, M); R(12, 12, 8, 7, M);
      E(10, 13, 6, 1.6, '#4c4558'); E(22, 13, 6, 1.6, '#4c4558');
      g.globalCompositeOperation = 'destination-out';
      P([[13, 23], [19, 23], [16, 19]], '#000');
      g.globalCompositeOperation = 'source-over';
      E(10, 16.5, 3.4, 2.3, '#efe6d2'); E(22, 16.5, 3.4, 2.3, '#efe6d2');
      R(10, 16, 2, 2, '#1a1418'); R(21, 16, 2, 2, '#1a1418');
      break;
    }
    // 214차 서큐버스의 레오타드: 어깨를 드러낸 진홍 공단 — 하트 모양으로 파인 가슴선 · 높이 파인 다리선 · 레이스 단 · 공단 목띠와 금구슬 · 비치는 검은 스타킹 한 자락
    case 'leotard': {
      const C = tint ?? '#5e0a1c', D = shade(C, -0.42), DD = shade(C, -0.62), H = shade(C, 0.36), HH = shade(C, 0.66);
      // 비치는 검은 스타킹 두 다리 (허리까지 — 레오타드 옆으로 높이 드러난다) · 무릎께에 살빛이 비친다 · 굽 높은 검은 구두
      const S = '#0e0a0e', SH = '#3a2a32', SL = '#a07a80';
      P([[10.2, 15], [14.6, 17], [14, 23], [13.4, 30], [11.6, 30], [11, 23]], S); P([[17.4, 17], [21.8, 15], [21, 23], [20.4, 30], [18.6, 30], [18, 23]], S);
      R(12, 18, 1, 11, SH); R(19, 18, 1, 11, SH); R(12, 21, 1, 2, SL); R(19, 21, 1, 2, SL);
      R(10, 30, 4, 2, '#050305'); R(18, 30, 4, 2, '#050305'); R(13, 31, 1, 1, '#050305'); R(21, 31, 1, 1, '#050305');
      // 공단 레오타드: 어깨를 드러낸 하트 가슴선 · 잘록한 허리 · 높이 파인 다리선
      P([[10, 7.4], [11.4, 5.8], [13.4, 5.6], [16, 7.8], [18.6, 5.6], [20.6, 5.8], [22, 7.4], [21.4, 10], [19.4, 13], [22.4, 16], [17, 21], [15, 21], [9.6, 16], [12.6, 13], [10.6, 10]], C);
      P([[22, 7.4], [21.4, 10], [19.4, 13], [22.4, 16], [17, 21], [16.4, 21], [20.6, 16], [18.2, 13], [20, 10], [20.6, 6.4]], D); // 오른쪽 그늘
      Ln(12, 8, 14, 14, 1, H); R(12, 8, 1, 1, HH); R(13, 16, 1, 1, H); // 공단의 윤
      for (const [x, y] of [[11, 16], [12, 17], [13, 18], [14, 19], [21, 16], [20, 17], [19, 18], [18, 19]] as const) R(x, y, 1, 1, shade(C, 0.5)); // 다리선 레이스 단
      Ln(11, 6, 13, 6, 1, DD); Ln(14, 6.4, 16, 8, 1, DD); Ln(16, 8, 18, 6.4, 1, DD); Ln(19, 6, 21, 6, 1, DD);
      // 공단 목띠 · 금구슬
      E(16, 2.8, 3.6, 1.3, C); R(14, 2, 4, 1, DD); E(16, 4.4, 1, 1, '#efc63a');
      break;
    }
    // 76차 상의 · 하의 칸의 옷 (천 색 = tint): 티셔츠 · 깃 셔츠 · 바지
    case 'tee': {
      const C = tint ?? '#d8d4ca', D = shade(C, -0.3), H = shade(C, 0.18);
      P([[9, 5], [13, 4], [19, 4], [23, 5], [30, 11], [26, 16], [23, 13], [23, 28], [9, 28], [9, 13], [6, 16], [2, 11]], C);
      P([[23, 5], [30, 11], [26, 16], [23, 13]], D); R(9, 13, 1, 15, D); R(22, 13, 1, 15, D);
      E(16, 5, 3.6, 2.2, shade(C, -0.5)); R(13, 4, 6, 1, H);
      R(9, 26, 14, 2, D); R(11, 8, 3, 12, H);
      break;
    }
    case 'shirt': {
      const C = tint ?? '#c8c0b0', D = shade(C, -0.3), H = shade(C, 0.22);
      P([[9, 5], [13, 4], [19, 4], [23, 5], [30, 12], [27, 17], [23, 14], [23, 28], [9, 28], [9, 14], [5, 17], [2, 12]], C);
      P([[23, 5], [30, 12], [27, 17], [23, 14]], D); R(9, 14, 1, 14, D);
      P([[13, 4], [16, 9], [11, 9]], H); P([[19, 4], [21, 9], [16, 9]], H);
      R(16, 9, 1, 19, D); for (let y = 12; y < 27; y += 4) R(17, y, 1, 1, shade(C, 0.5));
      for (const [x, y] of [[12, 13], [20, 17], [12, 22], [19, 24], [26, 12]] as const) { R(x, y, 2, 2, H); R(x + 1, y + 1, 1, 1, shade(C, 0.45)); }
      break;
    }
    case 'trousers': {
      const C = tint ?? '#3a4a6a', D = shade(C, -0.32), H = shade(C, 0.2);
      P([[8, 3], [24, 3], [26, 29], [19, 29], [16, 12], [13, 29], [6, 29]], C);
      R(8, 3, 16, 3, D); R(15, 4, 2, 6, D); R(10, 9, 1, 18, H); R(21, 9, 1, 18, D);
      R(6, 27, 7, 2, D); R(19, 27, 7, 2, D);
      break;
    }
    // 98차 처음 옷: 무늬 없는 깃 셔츠 · 블라우스 · 한 빛 치마
    case 'oxford': {
      const C = tint ?? '#f0eee8', D = shade(C, -0.28), H = shade(C, 0.2);
      P([[9, 5], [13, 4], [19, 4], [23, 5], [30, 12], [27, 17], [23, 14], [23, 28], [9, 28], [9, 14], [5, 17], [2, 12]], C);
      P([[23, 5], [30, 12], [27, 17], [23, 14]], D); R(9, 14, 1, 14, D);
      P([[13, 4], [16, 9], [11, 9]], H); P([[19, 4], [21, 9], [16, 9]], H);
      R(16, 9, 1, 19, D); for (let y = 12; y < 27; y += 4) R(17, y, 1, 1, shade(C, -0.45));
      R(11, 16, 4, 3, D); R(11, 16, 4, 1, shade(C, -0.4)); // 가슴 주머니
      R(2, 11, 3, 1, D); R(27, 11, 3, 1, D); R(9, 26, 14, 2, D);
      break;
    }
    case 'blouse': {
      const C = tint ?? '#e2a6b4', D = shade(C, -0.3), H = shade(C, 0.25);
      P([[10, 6], [13, 4], [19, 4], [22, 6], [27, 10], [29, 16], [25, 17], [22, 13], [23, 28], [9, 28], [10, 13], [7, 17], [3, 16], [5, 10]], C);
      E(6.5, 13, 3.6, 3.4, C); E(25.5, 13, 3.6, 3.4, C); E(25.5, 14, 2.2, 2.2, D); // 부푼 소매
      P([[22, 6], [27, 10], [29, 16], [25, 17], [22, 13]], D);
      for (let x = 11; x <= 21; x += 2) E(x, 6, 1.4, 1.2, H); // 주름 깃
      R(16, 8, 1, 18, D); for (let y = 10; y < 26; y += 4) R(15, y, 2, 1, H);
      R(9, 24, 14, 1, D); for (let x = 9; x < 23; x += 2) R(x, 27, 1, 1, D); // 페플럼 주름
      break;
    }
    // 104차 처음 차림 한 벌: 환자복(끈 묶는 긴 가운) · 앵무새 옷(부리 달린 모자 · 날개 소매) · 우비(모자 달린 노란 비옷)
    case 'gown': {
      const C = tint ?? '#c9d8de', D = shade(C, -0.28), H = shade(C, 0.2);
      P([[10, 4], [22, 4], [29, 12], [26, 16], [23, 13], [24, 30], [8, 30], [9, 13], [6, 16], [3, 12]], C);
      P([[22, 4], [29, 12], [26, 16], [23, 13], [24, 30], [19, 30]], D);
      E(16, 5, 3.4, 1.8, shade(C, -0.45));
      for (let y = 9; y < 28; y += 5) for (let x = 11; x < 21; x += 5) { R(x, y, 2, 1, shade(C, -0.18)); R(x + 2, y + 2, 1, 2, shade(C, -0.18)); } // 작은 마름모 무늬
      R(11, 15, 3, 1, H); Ln(13, 16, 11, 21, 1, D); Ln(14, 16, 16, 20, 1, D); // 옆구리 끈
      R(8, 28, 16, 2, D);
      break;
    }
    case 'parrotsuit': {
      const G = tint ?? '#3aa84a', GD = shade(G, -0.3), Y = '#f2cc3a', Rd = '#e0402e', B = '#3a7ad8';
      P([[8, 10], [24, 10], [27, 29], [5, 29]], G); P([[19, 10], [24, 10], [27, 29], [21, 29]], GD); // 몸통
      P([[8, 12], [2, 22], [5, 25], [9, 18]], Rd); P([[24, 12], [30, 22], [27, 25], [23, 18]], B); // 날개 소매
      for (const [x, y] of [[4, 21], [28, 21]] as const) R(x, y, 1, 3, Y);
      E(16, 7, 7, 5.5, G); E(16, 9, 4.6, 3.2, '#f4ecd8'); // 모자 · 얼굴 구멍
      P([[20, 6], [26, 8], [21, 10]], Y); P([[21, 9], [25, 9], [21, 10]], '#c89a2a'); // 부리
      R(12, 2, 2, 3, Rd); R(15, 1, 2, 4, Y); R(18, 2, 2, 3, B); // 볏
      R(13, 14, 6, 12, shade(Y, 0.1)); for (let y = 16; y < 26; y += 3) R(13, y, 6, 1, shade(Y, -0.15)); // 배
      break;
    }
    case 'raincoatI': {
      const C = tint ?? '#e8c83a', D = shade(C, -0.3), H = shade(C, 0.25);
      E(16, 7, 6, 5, C); E(16, 8, 3.6, 3, shade(C, -0.55)); // 모자
      P([[10, 10], [22, 10], [29, 17], [26, 21], [23, 17], [25, 30], [7, 30], [9, 17], [6, 21], [3, 17]], C);
      P([[22, 10], [29, 17], [26, 21], [23, 17], [25, 30], [19, 30]], D);
      R(16, 12, 1, 18, D); for (let y = 14; y < 28; y += 4) R(14, y, 2, 2, shade(C, -0.45)); // 똑딱단추
      R(10, 13, 2, 14, H); R(7, 28, 18, 2, D);
      break;
    }
    case 'skirt': {
      const C = tint ?? '#29272d', D = shade(C, -0.32), H = shade(C, 0.22);
      P([[11, 6], [21, 6], [27, 27], [5, 27]], C);
      P([[19, 6], [21, 6], [27, 27], [22, 27]], D);
      for (const x of [9, 13, 17, 21]) Ln(Math.round(16 + (x - 16) * 0.45), 9, x, 26, 1, D); // 주름
      Ln(12, 9, 8, 25, 1, H);
      R(10, 4, 12, 3, shade(C, -0.45)); R(15, 4, 2, 3, shade(C, 0.35)); // 허리띠 · 단추
      R(5, 26, 22, 2, D);
      break;
    }
    // 79차 유황새 층 특별 물건
    case 'wristwatch': { // 9층 멈춘 손목 시계: 가죽 줄 · 금빛 테 · 금 간 유리 · 멈춘 바늘
      R(13, 1, 6, 9, '#3a2a1e'); R(13, 22, 6, 9, '#3a2a1e'); R(14, 2, 1, 7, '#5a4430'); R(14, 23, 1, 7, '#5a4430');
      for (let y = 3; y < 9; y += 2) R(15, y, 2, 1, '#241a12');
      R(14, 25, 4, 1, '#b89a5a');
      E(16, 16, 8, 8, '#8a7448'); E(16, 16, 7, 7, '#c8a868'); E(16, 16, 5.6, 5.6, '#efe6d0');
      R(16, 11, 1, 2, '#3a3028'); R(20, 16, 2, 1, '#3a3028'); R(16, 20, 1, 2, '#3a3028'); R(11, 16, 2, 1, '#3a3028');
      Ln(16, 16, 16, 12, 1, '#1a1410'); Ln(16, 16, 19, 18, 1, '#1a1410');
      R(24, 15, 2, 3, '#c8a868');
      Ln(12, 13, 20, 20, 1, '#b8ad98');
      break;
    }
    case 'tableskirt': { // 10층 식탁보 치마: 바둑판 줄무늬 · 허리 매듭 · 레이스 단 · 포도주 얼룩
      const C = tint ?? '#e6dcc4', K = '#9a2a30';
      P([[11, 4], [21, 4], [28, 26], [4, 26]], C);
      P([[19, 4], [21, 4], [28, 26], [24, 26]], '#c8bca4');
      for (const x of [6, 11, 16, 21, 26]) Ln(Math.round(16 + (x - 16) * 0.35), 5, x, 25, 1, K);
      for (const y of [10, 16, 22]) { const hw = Math.round(5 + (y - 4) * 0.5); R(16 - hw, y, hw * 2, 1, K); }
      R(10, 3, 12, 3, '#3a2a24'); R(20, 5, 2, 6, '#3a2a24');
      for (let x = 4; x < 28; x += 3) E(x + 1, 27, 1.6, 1.6, '#f4ecd8');
      E(13, 19, 2, 1.4, '#6a2a2a');
      break;
    }
    case 'feathercap': { // 11층 깃털 모자: 먹빛 베레 · 검은 띠 · 오른쪽에 꽂은 흰 깃
      const C = tint ?? '#2a2a36', F = '#ece8dc';
      E(15, 20, 12, 6, C); E(13, 18, 8, 3.4, shade(C, 0.3)); R(4, 22, 23, 3, shade(C, -0.45)); R(14, 13, 3, 2, shade(C, -0.2));
      Ln(21, 21, 24, 12, 3, F); Ln(24, 12, 27, 5, 3, F); Ln(27, 5, 29, 2, 2, F);
      Ln(21, 21, 24, 12, 1, '#2a2622'); Ln(24, 12, 28, 3, 1, '#2a2622');
      R(26, 8, 2, 1, '#c8c2b4'); R(23, 15, 2, 1, '#c8c2b4');
      break;
    }
    case 'mongkol': { // 297차 스승의 몽콘: 붉은 실과 금실을 꼰 둥근 머리띠 · 뒤로 뻗은 두 가닥 꼬리와 금빛 술
      const C = tint ?? '#b8242c', G = '#f0c63c', D = shade(C, -0.4), GD = '#a87a18';
      const ring = (k: number): [number, number] => { const a = (k / 22) * Math.PI * 2; return [14 + Math.cos(a) * 10, 18.5 + Math.sin(a) * 7]; };
      Ln(22, 13, 28, 7, 2, D); Ln(22, 14, 30, 11, 2, C); // 꼬리 둘
      P([[27, 7], [30, 3], [31, 7], [28, 9]], G); P([[29, 10], [31, 12], [31, 17], [28, 13]], G); Ln(29, 5, 30, 8, 1, GD); Ln(30, 12, 30, 16, 1, GD); // 술
      for (let k = 0; k < 22; k++) { const [x, y] = ring(k), back = y < 17; E(x, y, back ? 2 : 2.7, back ? 1.8 : 2.4, k % 4 === 0 ? (back ? GD : G) : back ? D : C); }
      for (let k = 1; k < 11; k++) { const [x, y] = ring(k); if (k % 4) Ln(x - 1, y - 1.6, x + 1, y + 1, 1, shade(C, 0.35)); } // 꼰 결
      E(22, 14, 2.4, 2.2, G); E(21.5, 13.4, 1, 0.9, '#fff2b0'); // 매듭
      break;
    }
    case 'prajioud': { // 297차 쁘라찌앗: 꼬아 만든 팔 띠 한 쌍 · 금실 가운데 줄 · 늘어진 끝
      const C = tint ?? '#b8242c', G = '#f0c63c', D = shade(C, -0.4);
      for (const [cx, cy] of [[10, 11], [20, 20]] as const) {
        E(cx, cy, 7.4, 5.2, D); E(cx, cy + 1, 7.4, 5, C); E(cx, cy - 0.4, 5.2, 3, '#241416'); // 고리 (안쪽은 어둡다)
        for (let k = 0; k < 9; k++) { const a = 0.2 + (k / 8) * (Math.PI - 0.4), x = cx + Math.cos(a) * 6.4, y = cy + 1.2 + Math.sin(a) * 4; E(x, y, 1.1, 0.9, k % 2 ? G : shade(C, 0.3)); }
        E(cx + 6.6, cy + 2, 2, 1.9, G); Ln(cx + 7, cy + 3, cx + 9, cy + 9, 2, C); Ln(cx + 6, cy + 3, cx + 5, cy + 9, 2, D); // 매듭과 늘어진 끝
        R(cx + 8, cy + 8, 2, 2, G); R(cx + 4, cy + 8, 2, 2, G);
      }
      break;
    }
    case 'crown': { // 12층 잃어버린 왕관: 금관 · 붉은 천 · 보석 · 끝 하나가 꺾였다
      const Gd = '#e8b830', GD = '#a87818', GH = '#fff0a0';
      E(16, 17, 9, 5, tint ?? '#6a0c1c');
      P([[6, 24], [26, 24], [27, 12], [22, 18], [19, 8], [16, 16], [13, 8], [10, 18], [5, 12]], Gd);
      P([[19, 8], [16, 16], [22, 18]], GD); P([[27, 12], [22, 18], [26, 24]], GD);
      R(5, 22, 23, 4, GD); R(5, 22, 23, 1, GH);
      E(16, 23.5, 2, 1.6, '#c01830'); E(10, 23.5, 1.4, 1.2, '#2050c0'); E(22, 23.5, 1.4, 1.2, '#c01830');
      for (const [x, y] of [[5, 11], [13, 7], [19, 7]] as const) E(x + 0.5, y + 0.5, 1.6, 1.6, GH);
      Ln(27, 12, 30, 14, 1, GD); R(29, 14, 2, 2, GH);
      break;
    }
    case 'abyssletter': { // 13층 심연으로 보내는 편지: 봉투 · 보랏빛 봉랍 · 모서리부터 어둠에 먹힌다
      P([[3, 9], [29, 9], [29, 25], [3, 25]], '#e4dcc8'); P([[3, 9], [16, 19], [29, 9]], '#cfc6b0');
      Ln(3, 25, 13, 17, 1, '#b8ad98'); Ln(29, 25, 19, 17, 1, '#b8ad98');
      E(16, 18, 3.4, 3.4, '#3a1a6a'); E(16, 18, 2.2, 2.2, '#7a4aff'); R(15, 17, 2, 2, '#c8b0ff');
      R(3, 9, 26, 1, '#f4ecdc');
      P([[21, 25], [29, 25], [29, 19]], '#1a1024');
      for (const [x, y] of [[25, 5], [27, 3], [6, 28], [24, 28]] as const) R(x, y, 1, 1, '#7a4aff');
      break;
    }
    case 'boots':
      P([[6, 6], [16, 6], [17, 19], [28, 21], [29, 27], [5, 27]], '#5a3a22'); R(5, 27, 25, 3, '#1c1410');
      E(25, 23, 4, 3, '#7c8492'); R(7, 6, 9, 2, '#3a2416');
      for (let y = 10; y < 18; y += 3) R(11, y, 4, 1, '#c9b48a');
      break;
  }
  // 반투명 가장자리를 정리하고 1px 외곽선을 두른다
  const im = g.getImageData(0, 0, 32, 32);
  const d = im.data;
  for (let k = 3; k < d.length; k += 4) d[k] = d[k] > 110 ? 255 : 0;
  const solid = (x: number, y: number) => x >= 0 && y >= 0 && x < 32 && y < 32 && d[(y * 32 + x) * 4 + 3] > 0;
  const edge: number[] = [];
  for (let y = 0; y < 32; y++)
    for (let x = 0; x < 32; x++)
      if (!solid(x, y) && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) edge.push(y * 32 + x);
  for (const p of edge) { d[p * 4] = OUTLINE[0]; d[p * 4 + 1] = OUTLINE[1]; d[p * 4 + 2] = OUTLINE[2]; d[p * 4 + 3] = 255; }
  g.putImageData(im, 0, 0);
  return c;
}
/** 먹을 수 있는 지옥 물건 (2층 층주 구르마가 받아먹는다). 붕대는 먹지 않는다 */
export const HELL_FOOD = ['lethe', 'ashcake', 'bloodfruit', 'bulgogichips', 'hjerky', 'hskewer', 'hstew'];
/** 93차: 구르마는 먹을 수 있는 것이면 다 받아먹는다 (예전엔 위 일곱 가지만 — 마늘 · 양파 · 괴물이 떨군 빵 · 현실 음식은 안 먹어 '줘도 안 먹는' 일이 생겼다). 약 · 붕대 · 편지는 빼고 */
const NOT_FOOD = new Set(['bandage', 'hbandage', 'plaster', 'painkiller', 'firstaid', 'saline', 'featherbalm', 'h13letter', 'stimpill', 'hnosleep']);
/** 94차 방어구 재질: 천 · 가죽 · 사슬 · 판금 — 무게가 확연히 다르다 (장신구는 null) */
export type ArmorMat = 'cloth' | 'leather' | 'chain' | 'plate';
const MAT_KEY: Record<string, ArmorMat> = {
  // 천: 옷 · 가운 · 외투 · 망토 · 장갑 · 치마 · 모자
  dewshirt: 'cloth', fleecetee: 'cloth', reedmail: 'leather' /* 352차: 마른 풀 줄기 — 쇠가 아니다 */, stabshirt: 'cloth', trenchcoat: 'cloth', labcoat: 'cloth', raincoatlong: 'cloth', hjeoksam: 'cloth', hpants: 'cloth', workpants: 'cloth', gloves: 'cloth', blankcloak: 'cloth', butlercoat: 'cloth', parchmentrobe: 'cloth', inkshirt: 'cloth', starsilk: 'cloth', jailcoat: 'cloth', threadmail: 'cloth',
  h10skirt: 'cloth', h11feathercap: 'cloth', hvrobe: 'cloth', hvjeoksam: 'cloth', blanket: 'cloth', poncho: 'cloth', wrapcoat: 'cloth', hshroud: 'cloth', hfeather: 'cloth', hvshawl: 'cloth', hvgloves: 'cloth', hvsandals: 'cloth', starcloak: 'cloth', blackmask: 'cloth', tacpants: 'cloth',
  // 가죽: 가죽옷 · 조끼 · 장화 · 짐승 가죽 · 뼈와 도자기 가면처럼 가벼운 굳은 것
  jacket: 'leather', leathercoat: 'leather', hvest: 'leather', ashhidecoat: 'leather', sealvest: 'leather', bloodvest: 'leather', ashshell: 'leather', ashpants: 'leather', bogpants: 'leather', bogboots: 'leather', banquetboots: 'leather', waxpants: 'leather', slagpants: 'leather', mossboots: 'leather', hboots: 'leather', boots: 'leather', tacboots: 'leather', tacgloves: 'leather',
  hpelt: 'leather', wolfcloak: 'leather', gulongloves: 'leather', kevlar: 'leather', vest: 'leather', vest3a: 'leather', firecoat: 'leather', hshin: 'leather', shinguard: 'leather', helmet: 'leather', tachelmet: 'leather', ashmask: 'leather', boghornhelm: 'leather', porcelainmask: 'leather', sealmask: 'leather', shield: 'leather',
  // 사슬: 사슬 옷 · 방탄복 · 쇠 얼굴 투구
  hchainshirt: 'chain', hgloves: 'chain', ashhauberk: 'chain', boghauberk: 'chain', shardmail: 'chain', gearmail: 'chain', abyssmail: 'chain', combatcoat: 'chain', armorsuit: 'chain', ballhelmet: 'chain', maskhelm: 'chain',
  // 판금: 판금 갑옷 · 쇠 투구 · 쇠 방패 · 쇠 장갑과 각반
  hvplate: 'plate', sealplate: 'plate', slagplate: 'plate', thornplate: 'plate', headlessplate: 'plate', gildedplate: 'plate', mirrorgreaves: 'plate', gildedboots: 'plate', waxknighthelm: 'plate', ironhelm: 'plate', glasshelm: 'plate', hvhelm: 'plate', hhelm: 'plate', forgegloves: 'plate', sunkgreaves: 'plate', vest4: 'plate',
  hshield: 'plate', hvshield: 'plate', crownlessshield: 'plate', riotshield: 'plate', h12crown: 'plate',
};
/** 326차: 강화('+6') · 밀수('sm:') · 천국('hv:') 표를 뗀 바탕 이름 — 재질 · 고치는 사람은 강화해도 바뀌지 않는다 (예전엔 '+6'이 붙은 이름을 표에서 못 찾아 쇠장갑 · 왕관 · 각반이 가죽이 되고, 대장장이의 수리 목록에서 사라졌다) */
export const rootKey = (it: ItemDef) => it.key.replace(/^(?:hv:|sm:)+/, '').replace(/\+\d+$/, '');
export function armorMat(it: ItemDef | undefined): ArmorMat | null {
  if (!it || it.cat !== 'armor') return null;
  const mk = MAT_KEY[rootKey(it)];
  if (mk) return mk;
  if (isAcc(it)) return null;
  const sp = it.sprite ?? it.key;
  if (/plate|greathelm/.test(sp)) return 'plate';
  if (/hauberk|combatcoat/.test(sp)) return 'chain';
  if (/trench|skirt|feathercap|mongkol|prajioud/.test(sp)) return 'cloth';
  if (it.clothes) return 'cloth';
  return 'leather';
}
/** 319차: 딱딱한 보호구 (재질 셈은 '가죽'이지만 바늘로는 못 꿰매는 것) — 대장장이 · 철물점의 몫 */
const HARD_GEAR = new Set(['kevlar', 'vest', 'vest3a', 'helmet', 'tachelmet', 'shinguard', 'hshin', 'shield', 'ashmask', 'boghornhelm', 'porcelainmask', 'sealmask', 'h9watch', 'ashshell']);
export type Mend = 'metal' | 'soft' | 'bow';
/** 319차 누가 고치나: 쇠(무기 · 판금 · 사슬 · 장신구 · 딱딱한 보호구) · 무른 것(망토 · 천 · 가죽 옷) · 지옥의 활 */
/** 343차: 화승총과 그 납탄은 무기상이 내놓고 파는 물건이다 — 밀수품이 아니다 (수배 · 소란 · 무게 · 15% 매입에서 뺀다) */
export const lawfulGun = (it: ItemDef) => it.gun?.c === 'm' || it.rnd?.c === 'm';
export function mendOf(it: ItemDef): Mend {
  if (it.cat === 'weapon') return it.ranged && (!it.gun || lawfulGun(it)) && it.hell ? 'bow' : 'metal'; // 343차: 화승총은 판 사람(무기상)이 고친다
  const m = armorMat(it);
  if (it.wear === 'back' || m === 'cloth' || rootKey(it) === 'starveil' || (it.clothes && m !== 'chain' && m !== 'plate')) return 'soft'; // 속에 입어도 사슬은 쇠붙이다
  return m === 'leather' && !HARD_GEAR.has(rootKey(it)) ? 'soft' : 'metal';
}
export function isGurmaFood(k: string): boolean {
  if (HELL_FOOD.includes(k)) return true;
  const it = ITEMS.find((x) => x.key === k);
  return !!it && it.cat === 'goods' && (it.heal ?? 0) > 0 && !it.use && !NOT_FOOD.has(k) && it.icon !== 'bandage';
}
/** 지옥 괴물이 드물게 떨어뜨리는 물건: 층이 깊을수록 좋은 것이 섞인다 [물건, 무게] */
/** 20차: 모든 층의 괴물이 떨어뜨리는 공통 물건 */
/** 59차 현실의 드랍 전용 물건 (가게에서 팔지 않는다): 거리의 적을 쓰러뜨리면 아주 드물게 — 마피아는 인장 반지 · 방탄조끼가 잘 나온다 */
export const REAL_RARE_RATE = 0.006;
export const realRareTable = (mafia: boolean): [string, number][] => [['lottobundle', 30], ['goldchain', 20], ['amulet', 14], ['goldbat', 12], ['kevlar', mafia ? 18 : 8], ['signetring', mafia ? 16 : 3]];
/** 122차: 관리자가 도시마다 고친 비중 (0이면 빼고, 없던 물건은 더한다) */
export function rollRealRare(mafia: boolean, rnd = Math.random, over?: Record<string, number>): string {
  let t = realRareTable(mafia);
  if (over && Object.keys(over).length) {
    const m = new Map(t);
    for (const [k, w] of Object.entries(over)) { if (!(w > 0)) m.delete(k); else if (ITEMS.some((x) => x.key === k)) m.set(k, w); }
    if (m.size) t = [...m.entries()];
  }
  let s = t.reduce((a, [, w]) => a + w, 0) * rnd();
  for (const [k, w] of t) { if ((s -= w) <= 0) return k; }
  return t[0][0];
}
export const COMMON_LOOT: [string, number][] = [['hbandage', 20], ['lethe', 16], ['hgloves', 6], ['hdagger', 5], ['hhelm', 5], ['hshin', 5], ['hboots', 5], ['hpants', 4], ['hhammer', 4], ['hspear', 3], ['hvest', 2], ['hsword', 2], ['hmaul', 1.5], ['hgreatsword', 1]];
/** 층마다 고유한 물건 (그 층 괴물만) — 공통 물건과 섞어 뽑는다 */
export const FLOOR_LOOT: Record<number, [string, number][]> = {
  1: [['ashcake', 18], ['cinderbread', 14], ['ashmask', 4], ['cinderaxe', 1.5], ['ashstud', 0.9]], // 322차 장신구
  2: [['bogroot', 16], ['mossboots', 4], ['leechhook', 2], ['bogspoon', 0.8]],
  3: [['bloodfruit', 18], ['lanternwine', 12], ['bloodvest', 3], ['scalecleaver', 2], ['pawnring', 0.8]],
  4: [['slagbread', 18], ['forgegloves', 4], ['slagmaul', 2.4], ['ironblade', 1.2], ['slagstud', 0.7]], // 25차: 4층 고유 물건이 빠져 있던 것을 채움
  5: [['maskcandy', 18], ['porcelainmask', 4], ['bareface', 1.4], ['whisperstud', 0.7]], // 43차 5층 가면의 도시
  6: [['mirrortear', 16], ['shardmail', 1.2], ['twinring', 0.8], ['mirrorrapier', 0.8], ['mirrorgreaves', 1.0]], // 59차 6층 거울 미궁 · 124차 각반
  7: [['tearbread', 8], ['lockbox', 3], ['jailcoat', 0.35], ['wardenflail', 0.3], ['drownlocket', 0.25], ['jailbangle', 0.25]], // 59차 7층: 고유 물건은 아주 드물게 (팔지 않는다)
  8: [['rootstew', 8], ['blackantler', 2], ['wolfcloak', 0.35], ['headlessplate', 0.3], ['fenrzafang', 0.22]], // 60차 8층: 사냥꾼의 뿔창 하나만 가게에서 · 나머지는 아주 드물게
  9: [['frozenbread', 8], ['stilledhand', 2], ['gearmail', 0.3], ['pendulumaxe', 0.28], ['stoppedwatch', 0.22]], // 60차 9층: 모두 드랍으로만
  10: [['stalecake', 8], ['rotcore', 1.2], ['butlercoat', 0.28], ['feastcleaver', 0.26], ['moldring', 0.2], ['banquetboots', 0.28], ['saltwraps', 0.2]], // 124차 신발 // 60차 3단계 10~13층: 모두 드랍으로만 (아주 드물게)
  11: [['inkbread', 8], ['parchmentrobe', 0.27], ['quillspear', 0.25], ['erasedtag', 0.2], ['inkshirt', 0.32], ['tencount', 0.2]], // 122차 상의
  12: [['royalcrumb', 8], ['gildedplate', 0.26], ['usurperblade', 0.24], ['nationseal', 0.18], ['gildedboots', 0.26]], // 124차 신발
  13: [['starcrust', 8], ['abysscore', 0.8], ['abyssmail', 0.24], ['voidsaber', 0.22], ['fallenstar', 0.16], ['starsilk', 0.28], ['ethylagloves', 0.2]],
  14: [['burntcrust', 8], ['halfloaf', 7], ['twinmoon', 0.2], ['halfmoonpendant', 0.16]],
  16: [['coldbun', 7], ['scratchplate', 5], ['foulwater', 1.6], ['plateshield', 0.18], ['rubberglove', 0.16], ['fleecetee', 0.18], ['wirelash', 0.07], ['bloodwraps', 0.07]], // 331차 지워진 문패길
  15: [['saltcrust', 8], ['dregwater', 1.2], ['foulwater', 1.6], ['sawpail', 0.2], ['dripring', 0.15], ['dewshirt', 0.18], ['reedmail', 0.2]], // 216차 오염된 물 · 응로복 // 206차 15층: 물은 아주 드물게 // 147차 14층 반쪽빵 골목 (반쪽빵은 괴물이 따로 떨군다) // 122차 상의
};
/** 25차: 깊을수록 무기·방어구가 잘 나온다 (층마다 장비 무게 +35%) */
/** 253차: 비싼 물건(사는 값 120,000닢 이상 — 되팔면 3만 닢 넘게)은 무게를 0.35배로 — 6층부터 물건 드랍 수입의 거의 전부가 이 몇 가지에서 나왔다.
 *  기본 드랍율 3% → 2%와 함께: 비싼 것은 예전보다 네 배쯤 드물게 (13층 1,600마리에 하나 → 7,000마리에 하나) · 한 마리 물건값은 4분의 1쯤 */
const LOOT_PRICEY = 120_000, LOOT_PRICEY_W = 0.35;
const gearW = (k: string, w: number, f: number) => { const it = ITEMS.find((x) => x.key === k); const g = it && (it.atk || it.def || isAcc(it)) ? w * (1 + 0.35 * (f - 1)) : w; return it && it.price >= LOOT_PRICEY ? g * LOOT_PRICEY_W : g; };
/** 31차: 그 층에서 파는 층 장비도 그 층 괴물이 가끔 떨어뜨린다 · 다른 층 전용 장비(예전 공통이던 흑철 검 등)는 그 층에서만 */
const saleLoot = (f: number): [string, number][] => ITEMS.filter((x) => x.hell && x.sale?.includes(f) && !x.shopOnly && (x.cat === 'weapon' || x.cat === 'armor')).map((x) => [x.key, 2]);
const commonFor = (f: number) => COMMON_LOOT.filter(([k]) => { const it = ITEMS.find((x) => x.key === k); return !it?.sale || it.sale.includes(f); });
export const HELL_LOOT: Record<number, [string, number][]> = Object.fromEntries(Object.keys(FLOOR_LOOT).map(Number) /* 352차: 층을 손으로 적어 두어 16층이 빠져 있었다 — 16층의 물건이 331차부터 하나도 떨어지지 않았다 */.map((f) => [f, [...FLOOR_LOOT[f], ...saleLoot(f), ...commonFor(f)].map(([k, w]) => [k, gearW(k, w, f)] as [string, number])]));
export function rollLoot(floor: number, rnd = Math.random, over?: Record<string, number>): string {
  let t = HELL_LOOT[floor] ?? COMMON_LOOT;
  // 50차: 관리자가 고친 무게 (0이면 빼고, 없던 물건은 더한다)
  if (over && Object.keys(over).length) {
    const m = new Map(t);
    for (const [k, w] of Object.entries(over)) { if (!(w > 0)) m.delete(k); else if (ITEMS.some((x) => x.key === k)) m.set(k, w); }
    if (m.size) t = [...m.entries()];
  }
  let s = t.reduce((a, [, w]) => a + w, 0) * rnd();
  for (const [k, w] of t) { if ((s -= w) <= 0) return k; }
  return t[0][0];
}
