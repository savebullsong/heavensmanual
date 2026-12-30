/**
 * 173차 우주새 깃털 — 깃털 장부 · 깃털 상품 · 깃털 권속 · 부활의 기적 · 즉시 환생권 · 지옥 엘리베이터 이용권
 *
 * 깃털은 계정마다 서버 장부(tools/sql/r173_feather.sql)에 적힌다. 가방 물건이 아니라서 거래 · 떨굼 · 저장본 고치기로 늘지 않는다.
 * 값은 서버가 정한다 (hm_feather_me 의 price). 여기 F_PRICE 는 서버에 닿기 전 · 시험용 장부의 값.
 * 시험(개발 화면 ?fmock): 이 기기의 localStorage 장부 — 관리자처럼 깃털을 무료로 받는다.
 */
import type { Lang } from './i18n.ts';
import { lang } from './i18n.ts';
import * as net from './net.ts';

export type FGood = 'feather' | 'lift' | 'exo' | 'gate' | 'ration' | 'acubus' | 'magwi' | 'rebirth' | 'miracle' | 'immig' | 'code'; // 279차 exo: 테카 외골격 · 328차 code: 윤회 시스템 접근 코드
export type MercKind = 'gate' | 'ration' | 'acubus' | 'magwi'; // 228차 마귀: 원거리 (활)
export const MERC_KINDS: MercKind[] = ['gate', 'ration', 'acubus', 'magwi'];
export const FGOODS: FGood[] = ['feather', 'lift', 'exo', 'gate', 'ration', 'acubus', 'magwi', 'rebirth', 'miracle', 'immig', 'code']; // 203차 이민 패스트 트랙 (현실 가게에서만 보인다)
export const isMerc = (g: string): g is MercKind => g === 'gate' || g === 'ration' || g === 'acubus' || g === 'magwi';
/** 181차 권속 계약 번호: 'gate~a1b2c3' (예전 계약은 'gate' 그대로) — 같은 권속도 여러 계약 */
export const isCid = (s: string): boolean => /^(gate|ration|acubus|magwi)(~[a-z0-9]{1,12})?$/.test(s);
export const kindOf = (cid: string): MercKind => (cid.split('~')[0] as MercKind);

/** 181차: 계약마다 굴린 체력 몫(hp 0.6~1.4) · 숨은 성능(pw 0.70~0.80 — 보여 주지 않는다) */
export interface FMerc { name: string; until: number; kind: MercKind; hp: number; pw: number }
export interface FState {
  ok: boolean; error?: string;
  n: number; lift: number; miracle: number; rebirth: number;
  /** 203차 이민 패스트 트랙 (장) */
  immig: number;
  /** 328차 윤회 시스템 접근 코드 (장부 r328 뒤) */ code: number;
  /** 279차 테카 외골격이 끝나는 때 (ms · 없으면 null — 장부 r279_exo 전엔 오지 않는다) */
  exo?: number | null;
  /** 289차 테카 외골격 30일권 (가방 · 장) — 장부 r289_exo_pass 전엔 오지 않는다 (undefined) */
  exoN?: number;
  /** 181차 계약 번호 → 계약 */
  mercs: Record<string, FMerc>;
  admin: boolean; sale: boolean; now: number;
  price: { exo?: number; lift: number; liftN: number; gate: number; ration: number; acubus: number; magwi: number; rebirth: number; miracle: number; immig: number; code?: number; days: number };
  dup?: boolean; have?: number; need?: number; found?: number | null;
  /** 181차 방금 산 계약의 번호 */
  cid?: string;
}
export const F_PRICE: FState['price'] = { exo: 20, lift: 20, liftN: 10, gate: 50, ration: 70, acubus: 90, magwi: 100, // 228차 값 내림 · 마귀
  rebirth: 100, miracle: 5, immig: 50, code: 10, days: 30 };
/** 권속의 몫: 내 공격 · 방어의 7할 (177차: 체력은 따로 — mercHpOf) · 181차: 계약마다 7~8할 (FMerc.pw) — 이것은 모를 때의 값 */
export const MERC_SHARE = 0.75;
export const MERC_PW: [number, number] = [0.7, 0.8];
/** 217차: 권속의 공격 · 방어는 주인과 같게 — 계약의 숨은 몫(7~8할)에 이만큼 더해 0.95~1.05 (서버 power.ts MERC_SHARE 1.1 안) · 체력은 342차부터 따로 (mercHpOf) */
export const FAM_BOOST = 0.25;
export const famPw = (pw: number) => pw + FAM_BOOST;
/**
 * 177차 권속의 체력: 계약 때 굴린 몫(MERC_VIG 안 · 계약마다 다르다) × (영격 기준 + 내 공격력 · 방어력이 더하는 몫)
 * 영격이 하나 오를 때마다 MERC_HP_RANK · 공격(한 대의 셈 per = 무기 공격×3 + 힘)마다 MERC_HP_ATK · 방어마다 MERC_HP_DEF
 */
export const MERC_VIG: [number, number] = [0.6, 1.4]; // 181차: 계약마다 서버가 굴리는 몫 (장부의 hp)
/**
 * 342차 권속의 체력 — 사람처럼 태어난다: 계약할 때 1레벨 체력이 900 ~ 1,500 사이에서 정해지고(장부의 몫 0.6 ~ 1.4),
 *   영격마다 사람과 똑같이 +8, 주인의 생명력은 절반만 물려받는다. 보통의 권속 = 주인과 비슷 · 못 타고나면 주인보다 약하다.
 *   (예전: 주인의 1.6배 아래로 내려가지 않아 권속이 늘 주인보다 셌다 — 영격 50이면 2,360 ~ 3,600 → 1,570 ~ 2,170)
 */
export const FAM_BORN: [number, number] = [900, 1500];
export const famBorn = (hpv: number) => Math.round(FAM_BORN[0] + Math.max(0, Math.min(1, (hpv - MERC_VIG[0]) / (MERC_VIG[1] - MERC_VIG[0]))) * (FAM_BORN[1] - FAM_BORN[0]));
export const FAM_VIT = 0.5;
export function mercHpOf(vig: number, rank: number, vit: number): number { return Math.round(famBorn(vig) + Math.max(0, rank - 1) * 8 + Math.max(0, vit) * 20 * FAM_VIT); }
/** 계약마다 정해지는 몫 — 이 기기에서 산 계약은 굴려 적어 두고, 모르는 계약(다른 기기)은 이름에서 늘 같은 값으로 */
export function vigOfName(kind: string, name: string): number {
  let h = 2166136261;
  for (const ch of kind + ':' + name) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  return MERC_VIG[0] + ((h % 1000) / 999) * (MERC_VIG[1] - MERC_VIG[0]);
}
/** 부활 뒤 무적 · 살아난 사람이 공격하지 못하는 시간(초) */
export const RISE_GUARD = 3;

// ───────── 글 ─────────
export interface MercLines { kind: string; sub: string; look: string; hi: string[]; go: string[]; low: string[]; pot: string[]; down: string[]; up: string[]; talk: string[]; bye: string[]; idle: string[]; names: string[] }
export interface T173 {
  tab: string; bagTab: string; mine: string; loading: string;
  name: Record<FGood, string>; desc: Record<FGood, string>;
  price: string; soon: string; adminFree: string; adminQty: string; adminGot: string;
  shopLine: { real: string; hell: string; heaven: string };
  login: string; off: string; netErr: string; noFeather: string; boughtGood: string; boughtLift: string; boughtMerc: string; renewMerc: string;
  qtyTitle: string; qtyHave: string; qtyAfter: string; qtyBuy: string; qtyBack: string;
  nameAsk: string; nameNote: string; namePh: string; nameBad: string; nameGo: string;
  bagNone: string; secMerc: string; secPass: string; daysLeft: string; mercOut: string; mercRest: string; mercDown: string; mercCall: string; mercSend: string; mercGone: string; mercOne: string; mercExpired: string;
  use: string; have: string; owned: string;
  hellOnly: string; afterOnly: string; notNow: string; inFight: string; crusade: string; noInside: string; stillDead: string;
  liftAsk: string; liftFloor: string; liftStay: string; liftNone: string; liftUsed: string; liftArrive: string; liftCome: string;
  rebirthHell: string[]; rebirthHeaven: string[]; rebirthAsk: string; rebirthGo: string; rebirthStay: string; rebirthBye: { hell: string; heaven: string }; rebirthName: { hell: string; heaven: string };
  mirAsk: string; mirMerc: string; mirNone: string; mirRemote: string; mirYes: string; mirNo: string; mirWait: string; mirDeclined: string; mirTimeout: string; mirGone: string; mirRise: string; mirRiseBy: string; mirUsed: string; mirSelf: string; mirCancel: string; mirFailed: string;
  noAtk: string; guardOn: string;
  merc: Record<MercKind, MercLines>;
  mercTalk: string; mercSendAsk: string; mercBack: string; mercLater: string;
  found: string; foundLimit: string;
  /** 상점 주인의 말 (현실 · 천국은 존댓말 · 지옥 황혼은 반말) — 창의 제목과 겹치지 않게 */
  say: { name: [string, string]; renew: [string, string]; qty: [string, string] }; sheets: string; liftOne: string;
  soonLine: string; mercFell: string; noneHave: string; deposit: string; mirRising: string; mercWhere: string; hp: string;
  /** 광고빌딩(DOOH) 깃털 입찰 */
  ad: { info2: string; info3: string; payCash: string; payFeather: string; slotsF: string; fullF: string; pushF: string; fullC: string; slotsC: string; needF: string; needC: string; waitNote: string; have: string; total: string; after: string; price: string; done: string; doneWait: string; rule: string; needMinBoth: string; msgO24: string; msgF24: string; msgFout: string; msgFgone: string; stWait: string; stDoom: string; stBack: string; fullAll: string };
}

const M = (o: MercLines) => o;

export const X173: Record<Lang, T173> = {
  ko: {
    tab: '깃털 상품', bagTab: '깃털', mine: '우주새 깃털 {n}개', loading: '우주새가 장부를 펼치는 중…',
    name: { feather: '우주새 깃털', exo: '테카 외골격 (30일)', lift: '지옥 엘리베이터 이용권 10장', gate: '관문 서큐버스 권속', ration: '배급 서큐버스 권속', acubus: '아큐버스 권속', magwi: '마귀 권속', rebirth: '즉시 환생권', miracle: '부활의 기적', immig: '이민 패스트 트랙', code: '윤회 시스템 접근 코드' },
    desc: {
      feather: '우주새가 장부에 한 올씩 적어 두는 깃털. 깃털 상품은 이 깃털로만 살 수 있다.',
      lift: '지옥에서 쓰면 관리자 엘리베이터가 곁으로 내려온다. 한 번 가 본 층이라면 어디든, 한 장에 한 번 갈 수 있다.',
      gate: '지옥에서만 부를 수 있는 30일 계약. 긴 창을 들고 곁에서 함께 싸우며, 힘은 나와 거의 같다. 체력은 계약마다 조금씩 다르지만 늘 나보다 넉넉하고, 내 영격 · 공격 · 방어를 따라 함께 강해진다.',
      ration: '지옥에서만 부를 수 있는 30일 계약. 채찍을 휘두르며 곁에서 함께 싸우고, 힘은 나와 거의 같다. 체력은 계약마다 조금씩 다르지만 늘 나보다 넉넉하고, 내 영격 · 공격 · 방어를 따라 함께 강해진다.',
      acubus: '지옥에서만 부를 수 있는 30일 계약. 장검을 들고 곁에서 함께 싸우며, 힘은 나와 거의 같다. 체력은 계약마다 조금씩 다르지만 늘 나보다 넉넉하고, 내 영격 · 공격 · 방어를 따라 함께 강해진다.',
      magwi: '지옥에서만 부를 수 있는 30일 계약. 조금 떨어진 자리에서 활을 쏘며, 공격과 방어는 나와 같다 (보스급에는 화살이 덜 박힌다). 화살은 내 가방의 것을 비싼 것부터 함께 쓰고, 적이 다가오면 물러서며 쏜다.',
      rebirth: '천국이나 지옥에서 환생 로비를 거치지 않고, 그 자리에서 바로 다시 태어난다.',
      miracle: '쓰러진 다른 사람이나 권속 · 인형 · 길들인 짐승을 쓰는 사람 곁에서 다시 일으킨다. 나 자신에게는 쓸 수 없다. 현실과 지옥에서 쓴다.',
      exo: '천국의 외골격 강화 프레임. 몸에 붙이면 무게 한도가 50kg 늘어난다 — 현실 · 지옥 · 천국 어디서나. 산 날부터 30일. 연장은 가방에서 — 입고 있을 때 또 사면 30일권이 가방에 들어간다 (선물 · 판매).',
      immig: '현실에서만, 가방에서 쓴다. 옮겨 갈 도시와 국적, 가져갈 예금을 고르면 예금은 수수료 없이 그 도시 통장으로 옮겨지고 전용 심사대로 바로 떠난다 (입국 수수료 포함). 국적과 상관없이 어느 도시에서든 살 수 있고, 쓰지 않은 것은 거래 창에서 다른 사람에게 넘길 수 있다.',
      code: '가방에서 쓴다. 영혼의 이력서에 고쳐 쓴 위조를 모두 지우고, 지운 줄 수만큼 처음부터 다시 고른다. 나오는 후보는 그대로다. 쓰지 않은 것은 사람끼리 거래할 수 있다.',
    },
    price: '깃털 {n}', soon: '준비 중', adminFree: '관리자 · 무료로 받기', adminQty: '깃털 {n}개 받기', adminGot: '깃털 {n}개를 받았다. (시험용)',
    shopLine: {
      real: '깃털 상품은 우주새가 직접 장부에 적어요. 돈으로는 못 사고 깃털로만요.',
      hell: '깃털 장부는 위에서나 아래서나 같은 장부예요. 우주새는 하나뿐이니까요.',
      heaven: '천국에서도 깃털은 깃털이에요. 우주새의 장부는 하나뿐이에요.',
    },
    login: '깃털은 계정의 장부에 적힌다. 로그인한 뒤에 쓸 수 있다.',
    off: '깃털 장부가 아직 열리지 않았다. (준비 중)',
    netErr: '우주새의 장부에 닿지 않는다. 잠시 뒤에 다시.',
    noFeather: '깃털이 모자라다. ({have} / {need})',
    boughtGood: '{item}을(를) 받았다. 가방의 깃털 칸에 있다.',
    boughtLift: '이용권 {n}장을 받았다. 가방의 깃털 칸에서 쓴다.',
    boughtMerc: '{name} — 30일 계약을 맺었다. 지옥에서 가방의 깃털 칸으로 부른다.',
    renewMerc: '{name} — 계약이 30일 늘었다. (남은 {d}일)',
    qtyTitle: '몇 개 살까요', qtyHave: '내 깃털 {n}', qtyAfter: '산 뒤 {n}', qtyBuy: '깃털 {p}로 사기', qtyBack: '뒤로',
    nameAsk: '이름을 지어 주세요', nameNote: '1~12자 · 꺾쇠 · 중괄호는 쓸 수 없다.', namePh: '이름', nameBad: '이름은 1~12자 · 꺾쇠 · 중괄호는 쓸 수 없다.', nameGo: '깃털 {p}개로 계약하기',
    bagNone: '아직 깃털 상품이 없다. 우주새 · 유황새 · 천국의 가게에서 깃털로 산다.',
    secMerc: '권속 계약', secPass: '이용권', daysLeft: '{d}일 남음', mercOut: '곁에 있다', mercRest: '쉬는 중', mercDown: '쓰러져 있다',
    mercCall: '부르기', mercSend: '돌려보내기', mercGone: '{name}이(가) 깃털 사이로 흩어져 돌아갔다.', mercOne: '권속은 한 번에 하나만 곁에 둔다. 지금 곁의 권속({name})은 돌려보낸다.', mercExpired: '{name}의 계약이 끝났다. 깃털이 흩어지며 사라진다.',
    use: '쓰기', have: '{n}개', owned: '가진 것 {n}',
    hellOnly: '지옥에서만 쓸 수 있다.', afterOnly: '천국이나 지옥에서만 쓸 수 있다.', notNow: '지금은 쓸 수 없다.', inFight: '싸우는 중에는 쓸 수 없다.', crusade: '노을과 내려온 정벌 중에는 쓸 수 없다.', noInside: '건물 안에서는 쓸 수 없다.', stillDead: '쓰러져 있다. 먼저 일어서야 한다.',
    liftAsk: '몇 층으로 갈까. 내가 가본 층의 버튼만 보인다.', liftFloor: '{n}층 · {name}', liftStay: '타지 않는다', liftNone: '아직 다른 층에 가 본 적이 없다.', liftUsed: '이용권 한 장을 넣었다. 문이 닫힌다. (남은 {n}장)', liftArrive: '띵 — {n}층.', liftCome: '머리 위에서 쇳소리가 난다. 관리자 엘리베이터가 내려앉는다.',
    rebirthHell: ['즉시 환생권이네요. 로비 줄은 건너뛰어도 돼요.', '다음 생은 여기서 정해요. 우주새의 문은 어디에나 있으니까요.'],
    rebirthHeaven: ['즉시 환생권이군요. 우주선 줄은 서지 않으셔도 돼요.', '다음 생은 여기서 정해요. 우주새의 문은 어디에나 있어요.'],
    rebirthAsk: '지금 바로 다시 태어날래요?', rebirthGo: '다시 태어난다', rebirthStay: '조금 더 있는다',
    rebirthBye: { hell: '이용권은 거둬 갈게요. 다음 생엔 덜 내려와요.', heaven: '이용권은 거둬 갈게요. 다음 생에서 또 봬요.' },
    rebirthName: { hell: '황혼', heaven: '황색날개' },
    mirAsk: '부활의 기적을 쓸 쓰러진 몸을 누른다. (다른 곳을 누르면 그만둔다)', mirMerc: '{name}에게 쓰기', mirNone: '곁에 쓰러진 몸이 없다.',
    mirRemote: "'{n}'님이 사용한 부활의 기적을 수용하시겠습니까?", mirYes: '예', mirNo: '아니오',
    mirWait: '{n}님의 대답을 기다린다…', mirDeclined: '{n}님이 받아들이지 않았다.', mirTimeout: '대답이 없다. 깃털은 그대로다.', mirGone: '그 몸은 이미 떠났다.',
    mirRise: '빛이 내려앉는다. 다시 일어섰다.', mirRiseBy: '{n}님의 부활의 기적으로 다시 일어섰다.', mirUsed: '부활의 기적을 썼다. (남은 {n}개)', mirSelf: '부활의 기적 쓰기 ({n})', mirCancel: '그만두기', mirFailed: '깃털을 떼지 못했다. 기적은 일어나지 않았다.',
    noAtk: '아직 손에 힘이 들어가지 않는다.', guardOn: '빛이 몸을 감싼다',
    merc: {
      gate: M({ kind: '관문 서큐버스', sub: '깃털로 맺은 계약 · 관문 서큐버스', look: '깃털로 맺은 계약의 서큐버스. 검은 레이스와 바닥까지 끌리는 진홍 치마, 손에는 관문을 지키던 긴 창.',
        hi: ['관문은 잠깐 다른 애한테 맡겼어. 깃털 값만큼은 지켜 줄게.', '창끝이 녹슬기 전에 불러 줘서 다행이야.', '앞에 서. 아니, 내 뒤에.'],
        go: ['비켜. 통행세는 내가 받아.', '저건 내 거야.', '한 걸음만 더 와 봐.', '찌를게.'],
        low: ['…조금 깊이 들어왔네.', '창이 무거워졌어. 잠깐만.'],
        pot: ['네 가방에서 하나 꺼냈어. 장부엔 안 적을게.', '빌린 거야. 갚을 생각은 없지만.'],
        down: ['관문을… 비워 두면 안 되는데.', '먼저 누울게. 금방 일어날 거야.'],
        up: ['다시 섰어. 이번엔 안 넘어져.', '관문은 안 닫혔어. 나도.'],
        talk: ['층마다 관문이 있다는 거 알지. 그 관문을 지키던 손이 지금 네 쪽으로 창을 들고 있어.', '깃털 한 줌에 나를 빌리다니, 우주새도 참 셈이 밝아.', '네가 잠든 밤에도 나는 서 있었어. 관문 서큐버스는 원래 잘 안 자.', '계약이 끝나면 난 다시 관문으로 가. 그때 지나가면 통행세는 깎아 줄게.', '지옥에서 등을 맡길 데가 있다는 건, 생각보다 큰일이야.'],
        bye: ['부르면 와. 관문에서 여기까진 금방이야.', '등은 조심해. 내가 없을 땐.'],
        idle: ['여긴 관문보다 시끄럽네.', '네 발소리, 이제 외웠어.', '창날에 비친 네 얼굴이 피곤해 보여.'],
        names: ['이그리', '카샤', '벨라', '노아르', '세린', '바르샤', '모레나', '키리에', '단테아', '레비', '오르카', '실바', '네메아', '하샤', '브리셀', '카르멘', '야스미', '도로테', '이벳', '루시엔', '마그다', '베스퍼', '아그네'] }),
      ration: M({ kind: '배급 서큐버스', sub: '깃털로 맺은 계약 · 배급 서큐버스', look: '깃털로 맺은 계약의 서큐버스. 코르셋 아래 짧게 퍼진 검은 레이스 미니스커트, 손에는 가죽 채찍.',
        hi: ['줄은 안 서도 돼. 오늘은 내가 앞장설게.', '깃털 한 줌에 끌려 나왔어. 싸게 팔린 셈이지.', '배고픈 얼굴이네. 괴물한테 나눠 줄 건 채찍뿐이야.'],
        go: ['줄 서.', '배급 시간이야.', '반쪽만 줄게. 아픈 쪽으로.', '도망가면 두 배.'],
        low: ['배고파… 아니, 아파.', '이 정도는 줄 서다가도 맞아.'],
        pot: ['네 가방에서 하나. 반쪽은 남겨 뒀어.', '빵인 줄 알았는데 물약이네. 괜찮아.'],
        down: ['남은 반쪽은… 네가 먹어.', '배급은… 잠깐 쉬어.'],
        up: ['다시 배급 시작.', '줄 맨 앞으로 돌아왔어.'],
        talk: ['13층 아래에선 빵 반쪽이 하루야. 깃털 백 개면 며칠인지 셈해 본 적 있어?', '위층 애들은 내가 사람을 굶기는 줄 알아. 난 줄을 안 세울 뿐이야.', '채찍은 원래 줄 정리용이었어. 지금은 쓰임이 좀 넓어졌지.', '계약서엔 30일이라고 적혀 있더라. 그 뒤엔 다시 화덕 앞에 서 있겠지.', '너랑 다니면 배가 덜 고파. 이상하지.'],
        bye: ['다음 배급 땐 줄 맨 앞에서 기다릴게.', '가. 빵 냄새는 내가 지울게.'],
        idle: ['화덕 냄새가 그립네. 아주 조금.', '네 걸음은 배급 줄보다 빨라.', '심심하면 채찍 소리라도 들려줄까.'],
        names: ['라셀', '미오', '도나', '헤스', '루비', '브리오슈', '마들렌', '포리', '소렐', '파니', '올리브', '카라멜', '페넬', '시나', '바게', '밀라', '레아', '토스카', '누가', '피타', '젤리', '크럼'] }),
      acubus: M({ kind: '아큐버스', sub: '깃털로 맺은 계약 · 천국에서 끌려온 아큐버스', look: '천국과 지옥의 거래에 넘겨져 지옥으로 끌려온 아큐버스. 흰 드레스와 금실, 머리 위의 고리, 손에는 처음 쥐어 본 장검.',
        hi: ['불렀어요? …네, 여기 있어요.', '여긴 덥네요. 그래도 당신 곁이라 괜찮아요.', '처음 쥐어 본 칼인데, 이젠 손에 익었어요.', '날개에 아직 천국 냄새가 남아 있어요. 곧 없어지겠죠.'],
        go: ['제 뒤에 있어요.', '다치게 두지 않을게요.', '이건 사랑이 아니라 칼이에요.', '천국에선 이런 거 안 배웠는데요.'],
        low: ['날개 끝이 그을렸어요…', '조금만, 조금만 버틸게요.'],
        pot: ['당신 가방에서 하나 빌렸어요. 미안해요.', '쓴맛이네요. 천국 물은 달았는데요.'],
        down: ['천국이… 너무 멀어요.', '먼저 눈 감을게요. 깨워 줄 거죠.'],
        up: ['다시 왔어요. 아직 할 말이 남아서요.', '깨워 줘서 고마워요. 정말로요.'],
        talk: ['천국과 지옥 사이에도 장부가 있대요. 맞춰 넣을 숫자가 하나 모자랐나 봐요. 그 숫자가 저였어요.', '천국이 저를 내줬어요. 대신 무엇을 받았는지는 아무도 말해 주지 않았어요.', '끌려 내려올 때 구름이 찢어지는 소리를 들었어요. 그 소리가 아직 귀에 남아 있어요.', '저는 팔렸어요. 값이 얼마였는지는 몰라요. 알고 싶지도 않고요.', '위에서는 그걸 \'거래\'라고 불렀어요. 저한테는 그냥 끌려가는 일이었어요.', '천국 명부에서 제 이름은 지워졌을 거예요. 여기 명부엔 물건처럼 적혀 있겠죠.', '고리는 아직 머리 위에 떠 있어요. 천국이 저를 버린 걸 고리는 아직 모르나 봐요.', '처음엔 누가 데리러 올 줄 알았어요. 아무도 안 왔어요. 그래서 이젠 기다리지 않아요.', '칼을 쥐면 손이 떨려요. 그래도 당신이 다치는 걸 보는 것보단 나아요.', '여기 악마들도 한때는 누군가였대요. 그래서 저는 조금 천천히 베요.'],
        bye: ['부르면 올게요. 이젠 그게 제 일이니까요.', '조심히 가요. 정말 조심히요.'],
        idle: ['여긴 별이 안 보여요.', '당신 그림자가 길어졌어요. 좀 쉬어요.', '날개에 재가 앉았어요. 털어 줄래요?', '위를 올려다보는 버릇이 아직 안 없어졌어요.'],
        names: ['세라', '엘린', '하루', '아델', '미레', '루미엘', '셀레네', '아리아', '오델', '시온', '노엘', '클라라', '유리엘', '비비안', '에스텔', '리안', '솔레', '아마야', '이네스', '페리', '하늘', '새벽'] }),
      magwi: M({ kind: '마귀', sub: '깃털로 맺은 계약 · 천궁대에서 밀려난 궁수 천사', look: '천궁대 전투조 시험에 세 번 떨어진 궁수 천사. 상아빛 은 갑옷에 금테, 흐트러진 짙은 갈색 올림머리, 머리 위의 고리. 활은 누구보다 오래 들고 다녔다.',
        hi: ['불렀어요? …네, 화살은 있어요. 당신 가방에.', '지옥이네요. 바람이 한쪽으로만 불어서 오히려 쏘기 편해요.', '천궁대는 저 없어도 잘 돌아가요. 그래서 왔어요.', '오늘은 맞힐 거예요. 아마.'],
        go: ['거리 벌릴게요. 붙으면 못 쏴요.', '겨눴어요. …쐈어요.', '앞은 맡길게요. 저는 뒤에서요.', '빗나가도 한 번 더 쏘면 돼요. 늘 그래 왔어요.'],
        low: ['날개에 불똥이 앉았어요…', '시위가 미끄러워요. 피 때문에요.'],
        pot: ['가방에서 하나 빌렸어요. 화살 다음으로 소중한 거요.', '쓰네요. 양궁장 물은 미지근했는데.'],
        down: ['결국 또… 기록판 맨 아래네요.', '먼저 쉴게요. 깨워 주면 이번엔 맞힐게요.'],
        up: ['다시 왔어요. 시위부터 다시 걸게요.', '깨워 줬네요. 저를요. 고마워요.'],
        talk: ['천궁대 기록판에 제 이름은 한 번도 없었어요. 여기선 기록판이 없어서 좋아요.', '화살은 비싼 것부터 써요. 제 실력을 화살이 메워 줘야 하니까요.', '전투조 동기들은 지금쯤 지옥 경계에 있대요. 저는 지옥 한가운데 있고요. 누가 더 앞이에요?', '상관님은 저를 \'거기 양궁장\'이라고 불렀어요. 당신은 이름을 불러 줘서 좋아요.', '천국을 떠날 땐 아무도 배웅 안 왔어요. 우체국 천사가 편지 하나 줬어요. 빈 봉투였어요.', '쏘다가 멈추면 사람들이 웃었어요. 여기선 멈추면 죽죠. 차라리 그게 공평해요.', '이직하려고 했는데, 결국 이게 이직이네요. 지옥 파견직.'],
        bye: ['부르면 올게요. 화살 넉넉히 챙겨 두세요.', '조심히 가요. 뒤는 제가 못 봐 드리니까요.'],
        idle: ['여긴 과녁이 많네요. 움직이는 거라 문제지만.', '화살 몇 대 남았는지 세고 있어요. 습관이에요.', '날개 깃털이 또 빠졌어요. 지옥 공기 탓으로 할게요.', '시위를 오래 당기고 있으면 생각이 조용해져요.'],
        names: ['마귀', '아리엘', '세피라', '루네', '에스텔', '노라', '미카', '셀린', '오로라', '하니엘', '이리스', '레나', '솔라', '피오나', '엘라', '다니', '카야', '리브', '시엘', '모아'] }),
    },
    mercTalk: '이야기하기', mercSendAsk: '돌려보내기', mercBack: '그대로 둔다', mercLater: '…',
    say: { name: ['계약서에 이름 칸이 비어 있어요. 불러 줄 이름을 적어 주세요.', '계약서 이름 칸이 비었네요. 불러 줄 이름을 적어요.'], renew: ['다시 계약하면 남은 {d}일에 30일이 더해져요. 이름도 지금 고칠 수 있어요.', '다시 계약하면 남은 {d}일에 30일이 더 붙어요. 이름도 지금 고칠 수 있어요.'], qty: ['우주새가 장부에서 깃털을 바로 덜어 가요.', '깃털은 우주새가 장부에서 바로 덜어 가요.'] }, sheets: '{n}장', liftOne: '지옥 엘리베이터 이용권',
    soonLine: '우주새 깃털은 아직 팔지 않아요. 준비 중이에요.', mercFell: '{name}이(가) 쓰러져 있다. 윤회력으로 여섯 시간이 지나야 스스로 일어서고, 그 전에는 부활의 기적으로만 일으킨다.', noneHave: '{item}을(를) 소지하고 있지 않다.', deposit: '가방의 우주새 깃털 ×{n} — 장부에 넣기', mirRising: '빛이 내려오기를 기다린다…', mercWhere: '지옥에서 부르면 곁에 선다.', hp: '체력 {p}%',
    ad: {
      info2: '현실 화폐(은행)와 우주새 깃털로 낼 수 있어요. 최소 입찰가는 하루 {min} · 깃털 {fmin}개, 최대 기간은 3일이에요.',
      info3: '운영 광고가 먼저, 그다음 깃털 광고, 그다음 현금 광고예요. 현금 광고 다섯 자리는 깃털로도 빼앗지 못해요. 자리가 차 있으면 더 높게 부른 광고가 24시간 안에 들어가고, 밀려난 광고는 24시간 더 나간 뒤 남은 몫을 돌려받아요.',
      payCash: '현금 (은행)', payFeather: '우주새 깃털',
      slotsF: '깃털 자리 {n}/{cap} 남음', fullF: '깃털 자리가 모두 찼어요 · 가장 낮은 입찰 깃털 {low}', pushF: '현금 광고 한 자리를 밀어내요 · 24시간 안에 시작',
      fullC: '현금 자리가 모두 찼어요 · 가장 낮은 입찰 {low}', slotsC: '현금 자리 {n}/{cap} 남음',
      needF: '지금 들어가려면 하루 깃털 {min}개 이상', needC: '지금 들어가려면 하루 {min} 이상',
      waitNote: '밀려나는 광고가 24시간 더 나간 뒤 시작해요 (늦어도 {a})',
      have: '내 깃털 {n}', total: '결제 깃털 {t}', after: '결제 뒤 {n}', price: '깃털 {n}',
      done: '결제했어요. {a}부터 {b}까지 10분마다 15초씩 송출돼요.', doneWait: '자리를 잡았어요. {a}부터 {b}까지 나가요. (밀려나는 광고가 그때까지 나가요)',
      rule: '10분마다 15초씩 하루 144회 · 자리는 운영 광고를 포함해 40개 · 운영 > 깃털 > 현금(보호 5자리). 밀려난 광고는 24시간 더 나간 뒤 남은 몫을 돌려받아요. 불법 · 혐오 · 성인 · 사기 광고는 예고 없이 내립니다.',
      needMinBoth: '광고를 내려면 은행에 {min} 이상 또는 우주새 깃털 {fmin}개 이상이 있어야 해요. 지금은 은행 {b} · 깃털 {f}개예요.',
      msgO24: '상위 입찰자로 인해 광고가 {t}에 내려갑니다. 그때 남은 몫 {a}은 은행으로 돌려드려요.',
      msgF24: '상위 입찰자로 인해 광고가 {t}에 내려갑니다. 그때 남은 깃털 {a}개를 돌려드려요.',
      msgFout: '상위 입찰자로 인해 광고가 정지되고 깃털 {a}개를 돌려드렸어요.', msgFgone: '운영 기준에 따라 광고가 정지되고 깃털 {a}개를 돌려드렸어요.',
      stWait: '대기 · {a}부터', stDoom: '밀려남 · {a}에 내려감', stBack: '돌려받음 깃털 {a}', fullAll: '지금은 운영 광고로 40자리가 모두 찼어요. 나중에 다시 와 주세요.',
    },
    found: '우주새 깃털 한 장이 장부에 적혔다.', foundLimit: '깃털이 손끝에서 별빛으로 흩어졌다. (깃털 장부에는 30일에 한 장까지)',
  },
  th: {
    tab: 'สินค้าขนนก', bagTab: 'ขนนก', mine: 'ขนนกจักรวาล {n} เส้น', loading: 'นกจักรวาลกำลังเปิดสมุดบัญชี…',
    name: { feather: 'ขนนกจักรวาล', exo: 'โครงเสริมเทกา (30 วัน)', lift: 'บัตรลิฟต์นรก 10 ใบ', gate: 'บริวารซัคคิวบัสประตูด่าน', ration: 'บริวารซัคคิวบัสแจกปันส่วน', acubus: 'บริวารแอคคิวบัส', magwi: 'บริวารมากวี', rebirth: 'บัตรเกิดใหม่ทันที', miracle: 'ปาฏิหาริย์คืนชีพ', immig: 'ฟาสต์แทร็กย้ายถิ่น', code: 'รหัสเข้าถึงระบบเวียนว่าย' },
    desc: {
      feather: 'ขนนกที่นกจักรวาลจดไว้ในสมุดบัญชีทีละเส้น สินค้าขนนกซื้อได้ด้วยขนนกนี้เท่านั้น',
      lift: 'ใช้ในนรกแล้วลิฟต์ของผู้คุมจะลงมาข้างตัว ชั้นไหนที่เคยไปแล้วก็ไปได้ ใบละหนึ่งเที่ยว',
      gate: 'สัญญา 30 วันที่เรียกได้เฉพาะในนรก ถือหอกยาวสู้อยู่ข้างกายด้วยพลังพอ ๆ กับเรา พลังชีวิตต่างกันไปตามแต่ละสัญญาแต่มากกว่าเราเสมอ และแข็งแกร่งขึ้นตามระดับวิญญาณ พลังโจมตี และพลังป้องกันของเรา',
      ration: 'สัญญา 30 วันที่เรียกได้เฉพาะในนรก หวดแส้สู้อยู่ข้างกายด้วยพลังพอ ๆ กับเรา พลังชีวิตต่างกันไปตามแต่ละสัญญาแต่มากกว่าเราเสมอ และแข็งแกร่งขึ้นตามระดับวิญญาณ พลังโจมตี และพลังป้องกันของเรา',
      acubus: 'สัญญา 30 วันที่เรียกได้เฉพาะในนรก ถือดาบยาวสู้อยู่ข้างกายด้วยพลังพอ ๆ กับเรา พลังชีวิตต่างกันไปตามแต่ละสัญญาแต่มากกว่าเราเสมอ และแข็งแกร่งขึ้นตามระดับวิญญาณ พลังโจมตี และพลังป้องกันของเรา',
      magwi: 'สัญญา 30 วันที่เรียกได้เฉพาะในนรก ยิงธนูจากระยะห่างด้วยพลังโจมตีและป้องกันเท่ากับเรา (ลูกธนูได้ผลน้อยลงเมื่อเจอบอส) ใช้ลูกธนูในกระเป๋าของเราร่วมกันโดยเริ่มจากลูกที่แพงก่อน และถอยพลางยิงเมื่อศัตรูเข้าประชิด',
      rebirth: 'เกิดใหม่ได้ทันทีตรงนั้นทั้งในสวรรค์และนรก โดยไม่ต้องผ่านล็อบบี้เกิดใหม่',
      miracle: 'ปลุกผู้อื่น บริวาร หุ่นเชิด หรือสัตว์ที่เลี้ยงไว้ที่ล้มอยู่ให้ลุกขึ้นข้างกายผู้ใช้ ใช้กับตัวเองไม่ได้ ใช้ได้ในโลกจริงและนรก',
      exo: 'โครงเสริมโครงกระดูกภายนอกจากสวรรค์ ติดตัวแล้วรับน้ำหนักได้เพิ่ม 50kg — ทั้งโลกจริง นรก และสวรรค์ ใช้ได้ 30 วันนับจากวันที่ซื้อ ต่ออายุได้ในกระเป๋า — ถ้าสวมอยู่แล้วซื้ออีก จะได้บัตร 30 วันใส่กระเป๋า (ให้ · ขายได้)',
      immig: 'ใช้ได้ในโลกจริงเท่านั้น · ใช้จากกระเป๋า เลือกเมืองที่จะย้ายไป สัญชาติ และเงินฝากที่จะโอน เงินฝากโอนเข้าบัญชีเมืองนั้นโดยไม่เสียค่าธรรมเนียม แล้วออกเดินทางผ่านช่องตรวจพิเศษทันที (รวมค่าธรรมเนียมเข้าประเทศ) อยู่เมืองไหนก็ได้ไม่ว่าจะถือสัญชาติอะไร ใบที่ยังไม่ใช้ส่งต่อให้คนอื่นได้ทางหน้าต่างแลกเปลี่ยน',
      code: 'ใช้จากกระเป๋า ลบรายการปลอมแปลงทั้งหมดในประวัติวิญญาณ แล้วเลือกใหม่ตั้งแต่ต้นเท่าจำนวนที่ลบ ตัวเลือกที่ขึ้นยังเป็นชุดเดิม ที่ยังไม่ใช้แลกเปลี่ยนกันได้',
    },
    price: 'ขนนก {n}', soon: 'เร็วๆ นี้', adminFree: 'ผู้ดูแล · รับฟรี', adminQty: 'รับขนนก {n} เส้น', adminGot: 'ได้รับขนนก {n} เส้น (ทดสอบ)',
    shopLine: {
      real: 'สินค้าขนนก นกจักรวาลจดลงบัญชีเองค่ะ ซื้อด้วยเงินไม่ได้ ต้องใช้ขนนกเท่านั้น',
      hell: 'สมุดบัญชีขนนกข้างบนข้างล่างก็เล่มเดียวกันค่ะ นกจักรวาลมีตัวเดียว',
      heaven: 'บนสวรรค์ขนนกก็ยังเป็นขนนกค่ะ สมุดบัญชีของนกจักรวาลมีเล่มเดียว',
    },
    login: 'ขนนกจดไว้ในบัญชีของแอคเคานต์ ต้องเข้าสู่ระบบก่อนจึงใช้ได้',
    off: 'สมุดบัญชีขนนกยังไม่เปิด (เร็วๆ นี้)',
    netErr: 'ติดต่อสมุดบัญชีของนกจักรวาลไม่ได้ ลองใหม่อีกครู่',
    noFeather: 'ขนนกไม่พอ ({have} / {need})',
    boughtGood: 'ได้รับ {item} แล้ว อยู่ในช่องขนนกของกระเป๋า',
    boughtLift: 'ได้รับบัตร {n} ใบ ใช้จากช่องขนนกของกระเป๋า',
    boughtMerc: '{name} — ทำสัญญา 30 วันแล้ว เรียกได้จากช่องขนนกของกระเป๋าเมื่ออยู่ในนรก',
    renewMerc: '{name} — สัญญายาวขึ้นอีก 30 วัน (เหลือ {d} วัน)',
    qtyTitle: 'จะซื้อกี่ชิ้น', qtyHave: 'ขนนกของเรา {n}', qtyAfter: 'หลังซื้อ {n}', qtyBuy: 'ซื้อด้วยขนนก {p}', qtyBack: 'กลับ',
    nameAsk: 'ตั้งชื่อให้หน่อย', nameNote: '1–12 ตัวอักษร · ห้ามใช้วงเล็บแหลมหรือปีกกา', namePh: 'ชื่อ', nameBad: 'ชื่อ 1–12 ตัวอักษร ห้ามใช้วงเล็บแหลมหรือปีกกา', nameGo: 'ทำสัญญาด้วยขนนก {p}',
    bagNone: 'ยังไม่มีสินค้าขนนก ซื้อได้ด้วยขนนกที่ร้านนกจักรวาล ร้านนกกำมะถัน และร้านบนสวรรค์',
    secMerc: 'สัญญาบริวาร', secPass: 'บัตร', daysLeft: 'เหลือ {d} วัน', mercOut: 'อยู่ข้างกาย', mercRest: 'กำลังพัก', mercDown: 'ล้มอยู่',
    mercCall: 'เรียก', mercSend: 'ส่งกลับ', mercGone: '{name} สลายไปในเส้นขนนกแล้วกลับไป', mercOne: 'มีบริวารข้างกายได้ทีละหนึ่ง จะส่งตัวที่อยู่ตอนนี้ ({name}) กลับไป', mercExpired: 'สัญญาของ {name} หมดแล้ว ขนนกกระจายหายไป',
    use: 'ใช้', have: '{n} ชิ้น', owned: 'มีอยู่ {n}',
    hellOnly: 'ใช้ได้ในนรกเท่านั้น', afterOnly: 'ใช้ได้บนสวรรค์หรือในนรกเท่านั้น', notNow: 'ตอนนี้ใช้ไม่ได้', inFight: 'ใช้ระหว่างต่อสู้ไม่ได้', crusade: 'ใช้ไม่ได้ระหว่างลงมาปราบศัตรูกับโนอึล', noInside: 'ใช้ในอาคารไม่ได้', stillDead: 'ยังล้มอยู่ ต้องลุกขึ้นก่อน',
    liftAsk: 'จะไปชั้นไหนดี ปุ่มที่มองเห็นมีแค่ชั้นที่เราเคยไป', liftFloor: 'ชั้น {n} · {name}', liftStay: 'ไม่ขึ้น', liftNone: 'ยังไม่เคยไปชั้นอื่นเลย', liftUsed: 'ใส่บัตรหนึ่งใบแล้ว ประตูกำลังปิด (เหลือ {n} ใบ)', liftArrive: 'ติ๊ง — ชั้น {n}', liftCome: 'มีเสียงเหล็กดังเหนือหัว ลิฟต์ของผู้คุมกำลังลงมา',
    rebirthHell: ['บัตรเกิดใหม่ทันทีนี่คะ ไม่ต้องต่อแถวที่ล็อบบี้ค่ะ', 'ชีวิตหน้าตัดสินใจกันตรงนี้เลยค่ะ ประตูของนกจักรวาลมีอยู่ทุกที่'],
    rebirthHeaven: ['บัตรเกิดใหม่ทันทีนะคะ ไม่ต้องต่อแถวขึ้นยานค่ะ', 'ชีวิตหน้าตัดสินใจกันตรงนี้เลยค่ะ ประตูของนกจักรวาลมีอยู่ทุกที่'],
    rebirthAsk: 'จะเกิดใหม่ตอนนี้เลยไหมคะ', rebirthGo: 'เกิดใหม่', rebirthStay: 'อยู่ต่ออีกหน่อย',
    rebirthBye: { hell: 'ขอเก็บบัตรนะคะ ชาติหน้าลงมาให้น้อยกว่านี้หน่อยค่ะ', heaven: 'ขอเก็บบัตรนะคะ แล้วเจอกันชาติหน้าค่ะ' },
    rebirthName: { hell: 'ฮวังฮน', heaven: 'ปีกเหลือง' },
    mirAsk: 'แตะร่างที่ล้มอยู่เพื่อใช้ปาฏิหาริย์คืนชีพ (แตะที่อื่นเพื่อยกเลิก)', mirMerc: 'ใช้กับ {name}', mirNone: 'ไม่มีร่างที่ล้มอยู่ใกล้ๆ',
    mirRemote: "จะรับปาฏิหาริย์คืนชีพที่ '{n}' ใช้ให้หรือไม่", mirYes: 'รับ', mirNo: 'ไม่รับ',
    mirWait: 'รอคำตอบจาก {n}…', mirDeclined: '{n} ไม่รับ', mirTimeout: 'ไม่มีคำตอบ ขนนกยังอยู่ครบ', mirGone: 'ร่างนั้นจากไปแล้ว',
    mirRise: 'แสงลงมาโอบร่าง ลุกขึ้นได้อีกครั้ง', mirRiseBy: 'ลุกขึ้นได้อีกครั้งด้วยปาฏิหาริย์คืนชีพของ {n}', mirUsed: 'ใช้ปาฏิหาริย์คืนชีพแล้ว (เหลือ {n})', mirSelf: 'ใช้ปาฏิหาริย์คืนชีพ ({n})', mirCancel: 'ยกเลิก', mirFailed: 'หักขนนกไม่สำเร็จ ปาฏิหาริย์ไม่เกิดขึ้น',
    noAtk: 'มือยังไม่มีแรง', guardOn: 'แสงห่อหุ้มร่าง',
    merc: {
      gate: M({ kind: 'ซัคคิวบัสประตูด่าน', sub: 'สัญญาขนนก · ซัคคิวบัสประตูด่าน', look: 'ซัคคิวบัสที่ทำสัญญาด้วยขนนก ลูกไม้สีดำ กระโปรงแดงเข้มยาวลากพื้น ถือหอกยาวที่เคยใช้เฝ้าประตูด่าน',
        hi: ['ประตูด่านฝากคนอื่นไว้แป๊บนึง จะคุ้มครองให้คุ้มค่าขนนก', 'ดีแล้วที่เรียกก่อนปลายหอกจะขึ้นสนิม', 'ยืนข้างหน้าสิ ไม่สิ ข้างหลังข้า'],
        go: ['หลบไป ค่าผ่านทางข้าเก็บเอง', 'ตัวนั้นของข้า', 'ลองเข้ามาอีกก้าวสิ', 'จะแทงแล้วนะ'],
        low: ['…เข้ามาลึกไปหน่อย', 'หอกหนักขึ้นแล้ว รอเดี๋ยว'],
        pot: ['หยิบจากกระเป๋าเจ้ามาหนึ่ง ไม่ลงบัญชีหรอก', 'ยืมนะ ไม่คิดจะคืนก็เถอะ'],
        down: ['ประตูด่าน… ปล่อยว่างไม่ได้นะ', 'ขอนอนก่อน เดี๋ยวก็ลุก'],
        up: ['ยืนได้อีกแล้ว คราวนี้ไม่ล้ม', 'ประตูด่านยังไม่ปิด ข้าก็เหมือนกัน'],
        talk: ['รู้ใช่ไหมว่าทุกชั้นมีประตูด่าน มือที่เคยเฝ้าประตูนั้นตอนนี้ถือหอกหันไปทางเดียวกับเจ้า', 'ยืมตัวข้าด้วยขนนกกำมือเดียว นกจักรวาลนี่คิดเลขเก่งจริง', 'คืนที่เจ้าหลับข้าก็ยังยืนอยู่ ซัคคิวบัสประตูด่านไม่ค่อยนอนหรอก', 'หมดสัญญาแล้วข้าก็กลับไปประตูด่าน ถ้าผ่านมาจะลดค่าผ่านทางให้', 'มีคนคอยระวังหลังให้ในนรกนี่สำคัญกว่าที่เจ้าคิดนะ'],
        bye: ['เรียกเมื่อไหร่ก็มา จากประตูด่านถึงนี่ไม่ไกล', 'ระวังหลังด้วย ตอนที่ข้าไม่อยู่'],
        idle: ['ที่นี่เสียงดังกว่าประตูด่านอีก', 'เสียงฝีเท้าเจ้า ข้าจำได้แล้ว', 'หน้าเจ้าที่สะท้อนบนใบหอกดูเหนื่อยนะ'],
        names: ['อิกรี', 'คาชา', 'เบลลา', 'นัวร์', 'เซริน', 'บาร์ชา', 'โมเรนา', 'คิรีเอ', 'ดันเทีย', 'เลวี', 'ออร์กา', 'ซิลวา', 'เนเมีย', 'ฮาชา', 'บริเซล', 'คาร์เมน', 'ยาสมี', 'โดโรเท', 'อีเว็ต', 'ลูเซียน', 'มักดา', 'เวสเปอร์', 'อักเน'] }),
      ration: M({ kind: 'ซัคคิวบัสแจกปันส่วน', sub: 'สัญญาขนนก · ซัคคิวบัสแจกปันส่วน', look: 'ซัคคิวบัสที่ทำสัญญาด้วยขนนก มินิสเกิร์ตลูกไม้สีดำบานสั้นใต้คอร์เซ็ต ถือแส้หนังในมือ',
        hi: ['ไม่ต้องต่อแถว วันนี้ข้านำเอง', 'โดนขนนกกำมือเดียวลากออกมา ขายถูกไปหน่อยนะ', 'หน้าตาหิวนะ ของที่จะแจกให้ปีศาจมีแค่แส้'],
        go: ['ต่อแถว', 'ได้เวลาแจกแล้ว', 'ให้ครึ่งเดียว ข้างที่เจ็บ', 'หนีก็ได้สองเท่า'],
        low: ['หิว… ไม่สิ เจ็บ', 'แค่นี้ต่อแถวก็โดนแล้ว'],
        pot: ['หยิบจากกระเป๋าเจ้ามาหนึ่ง เหลือไว้อีกครึ่ง', 'นึกว่าขนมปัง ที่แท้ยา ไม่เป็นไร'],
        down: ['ครึ่งที่เหลือ… เจ้ากินเถอะ', 'การแจก… พักก่อน'],
        up: ['เริ่มแจกใหม่', 'กลับมาหัวแถวแล้ว'],
        talk: ['ใต้ชั้น 13 ขนมปังครึ่งก้อนคือหนึ่งวัน ขนนกร้อยเส้นเท่ากับกี่วัน เคยลองนับไหม', 'พวกชั้นบนคิดว่าข้าปล่อยให้คนอด ข้าแค่ไม่ให้ใครต่อแถว', 'เมื่อก่อนข้าใช้แส้นี่คุมแถว เดี๋ยวนี้เอาไปทำอย่างอื่นได้อีกนิดหน่อย', 'สัญญาเขียนว่า 30 วัน หลังจากนั้นข้าก็กลับไปยืนหน้าเตาอบ', 'เดินกับเจ้าแล้วหิวน้อยลง แปลกดี'],
        bye: ['แจกรอบหน้าข้าจะรอที่หัวแถว', 'ไปเถอะ ข้าจะกลบกลิ่นขนมปังเอง'],
        idle: ['คิดถึงกลิ่นเตาอบนิดหน่อย', 'เจ้าเดินเร็วกว่าแถวแจกอีก', 'เบื่อไหม ให้ฟังเสียงแส้สักทีไหม'],
        names: ['ราเซล', 'มิโอ', 'ดอนนา', 'เฮส', 'รูบี', 'บริยอช', 'มาเดอลีน', 'โพรี', 'โซเรล', 'ฟานี', 'โอลีฟ', 'คาราเมล', 'เฟเนล', 'ซีนา', 'บาแก็ต', 'มิลา', 'เลอา', 'ทอสกา', 'นูกัต', 'พีตา', 'เจลลี', 'ครัมบ์'] }),
      acubus: M({ kind: 'แอคคิวบัส', sub: 'สัญญาขนนก · แอคคิวบัสที่ถูกลากมาจากสวรรค์', look: 'แอคคิวบัสที่ถูกส่งตัวในการค้าระหว่างสวรรค์กับนรกแล้วถูกลากลงมา ชุดขาวปักด้ายทอง วงแหวนเหนือศีรษะ ถือดาบยาวที่เพิ่งได้จับเป็นครั้งแรก',
        hi: ['เรียกเหรอคะ …ค่ะ อยู่นี่แล้ว', 'ที่นี่ร้อนนะคะ แต่อยู่ข้างคุณก็ไม่เป็นไร', 'ดาบที่เพิ่งได้จับครั้งแรก ตอนนี้ชินมือแล้วค่ะ', 'ปีกยังมีกลิ่นสวรรค์ติดอยู่ เดี๋ยวก็คงหายไป'],
        go: ['อยู่ข้างหลังฉันนะคะ', 'จะไม่ให้คุณเจ็บค่ะ', 'นี่ไม่ใช่ความรัก นี่คือดาบ', 'บนสวรรค์ไม่ได้สอนเรื่องแบบนี้เลย'],
        low: ['ปลายปีกไหม้แล้ว…', 'อีกนิด จะทนอีกนิดค่ะ'],
        pot: ['ยืมจากกระเป๋าคุณมาหนึ่งค่ะ ขอโทษนะคะ', 'ขมจังเลยค่ะ น้ำบนสวรรค์หวานแท้ ๆ'],
        down: ['สวรรค์… ไกลเหลือเกิน', 'ขอหลับตาก่อนนะคะ ปลุกด้วยนะ'],
        up: ['กลับมาแล้วค่ะ ยังมีเรื่องจะพูดอีก', 'ขอบคุณที่ปลุกค่ะ จริงๆ นะ'],
        talk: ['เขาว่าระหว่างสวรรค์กับนรกก็มีสมุดบัญชี ตัวเลขที่ต้องใส่ให้ลงตัวคงขาดไปหนึ่ง ตัวเลขนั้นคือฉันค่ะ', 'สวรรค์ส่งตัวฉันไป ได้อะไรตอบแทนมาไม่มีใครบอกฉันเลย', 'ตอนถูกลากลงมา ฉันได้ยินเสียงเมฆฉีกขาด เสียงนั้นยังติดหูอยู่เลย', 'ฉันถูกขายค่ะ ราคาเท่าไหร่ไม่รู้ และไม่อยากรู้ด้วย', 'ข้างบนเขาเรียกมันว่า "ข้อตกลง" แต่สำหรับฉัน ฉันแค่ถูกลากตัวไปค่ะ', 'ชื่อฉันคงถูกลบออกจากทะเบียนสวรรค์แล้ว ทะเบียนที่นี่คงจดฉันไว้เหมือนสิ่งของ', 'วงแหวนยังลอยอยู่เหนือหัว สงสัยมันยังไม่รู้ว่าสวรรค์ทิ้งฉันแล้ว', 'แรกๆ ฉันคิดว่าจะมีใครมารับ ไม่มีใครมาเลย ตอนนี้ฉันเลยไม่รอแล้ว', 'จับดาบแล้วมือสั่นค่ะ แต่ยังดีกว่าต้องเห็นคุณเจ็บ', 'เขาว่าปีศาจที่นี่ก็เคยเป็นใครสักคน ฉันเลยฟันช้าลงหน่อยค่ะ'],
        bye: ['เรียกเมื่อไหร่ก็จะมาค่ะ ตอนนี้นั่นคืองานของฉัน', 'ไปดีๆ นะคะ ระวังตัวจริงๆ นะ'],
        idle: ['ที่นี่มองไม่เห็นดาวเลย', 'เงาคุณยาวขึ้นแล้ว พักบ้างนะคะ', 'เถ้ามาเกาะปีกแล้ว ช่วยปัดให้หน่อยได้ไหม', 'ฉันยังติดนิสัยแหงนมองขึ้นข้างบนอยู่เลย'],
        names: ['เซรา', 'เอลิน', 'ฮารุ', 'อาเดล', 'มิเร', 'ลูมิเอล', 'เซเลเน', 'อาเรีย', 'โอเดล', 'ซีออน', 'โนเอล', 'คลารา', 'ยูริเอล', 'วิเวียน', 'เอสเตล', 'เลียน', 'โซเล', 'อามายา', 'อิเนส', 'เพรี', 'ฟ้า', 'รุ่ง'] }),
      magwi: M({ kind: 'มากวี', sub: 'สัญญาขนนก · เทวดานักธนูที่ถูกเขี่ยออกจากกองธนูสวรรค์', look: 'เทวดานักธนูที่สอบหน่วยรบกองธนูสวรรค์ตกสามครั้ง เกราะเงินสีงาช้างขลิบทอง ผมมวยสีน้ำตาลเข้มยุ่ง ๆ และวงแหวนเหนือศีรษะ ถือธนูมานานกว่าใคร',
        hi: ['เรียกฉันเหรอคะ …ค่ะ มีลูกธนูอยู่ ในกระเป๋าคุณไงคะ', 'นรกสินะคะ ลมพัดไปทางเดียวแบบนี้กลับยิงง่ายขึ้นอีก', 'ถึงไม่มีฉัน กองธนูสวรรค์ก็ยังไปได้ดีค่ะ ฉันเลยมาที่นี่', 'วันนี้ฉันจะยิงให้โดนค่ะ คงจะนะคะ'],
        go: ['ขอถอยห่างหน่อยนะคะ ถ้าอยู่ชิดกันฉันยิงไม่ได้', 'เล็งแล้วค่ะ …ยิงแล้วค่ะ', 'ข้างหน้าฝากด้วยนะคะ ฉันจะอยู่ข้างหลัง', 'พลาดก็ยิงอีกทีได้ค่ะ ฉันทำแบบนี้มาตลอด'],
        low: ['สะเก็ดไฟเกาะปีก…', 'สายธนูลื่นค่ะ เพราะเลือดน่ะค่ะ'],
        pot: ['ยืมจากกระเป๋าหนึ่งขวด สำคัญรองจากลูกธนู', 'ขมจังเลยค่ะ น้ำที่สนามยิงธนูแค่อุ่น ๆ เอง'],
        down: ['สุดท้ายก็… อยู่ท้ายกระดานอีกแล้วสินะคะ', 'ขอพักก่อนนะคะ ถ้าปลุกฉันขึ้นมา คราวนี้จะยิงให้โดนค่ะ'],
        up: ['กลับมาแล้วค่ะ ขอขึ้นสายธนูใหม่ก่อนนะคะ', 'ปลุกฉันด้วย ฉันเนี่ยนะ ขอบคุณค่ะ'],
        talk: ['ชื่อฉันไม่เคยขึ้นกระดานของกองธนูสวรรค์เลยค่ะ ดีจังที่ที่นี่ไม่มีกระดาน', 'ฉันใช้ลูกธนูแพง ๆ ก่อนค่ะ ต้องให้ลูกธนูช่วยชดเชยฝีมือของฉันนี่คะ', 'ได้ข่าวว่าเพื่อนร่วมรุ่นในหน่วยรบไปอยู่ที่ชายแดนนรกกันแล้วค่ะ ส่วนฉันอยู่กลางนรกเลย ใครอยู่ไกลกว่ากันคะ', 'ผู้บังคับบัญชาเคยเรียกฉันว่า \'เฮ้ คนจากสนามยิงธนูน่ะ\' ฉันดีใจนะคะที่คุณเรียกฉันด้วยชื่อ', 'ตอนออกจากสวรรค์ไม่มีใครมาส่งเลยค่ะ เทวดาไปรษณีย์ยื่นจดหมายให้ฉันฉบับหนึ่ง เป็นซองเปล่าค่ะ', 'เมื่อก่อนพอฉันชะงักตอนยิง คนก็หัวเราะกันค่ะ ที่นี่ถ้าชะงักก็ตาย แบบนี้ยังยุติธรรมกว่าอีก', 'ฉันคิดจะเปลี่ยนงานอยู่พอดี สุดท้ายก็ได้เปลี่ยนจริง ๆ ค่ะ เป็นพนักงานชั่วคราวที่ถูกส่งมานรก'],
        bye: ['เรียกเมื่อไหร่ฉันก็จะมาค่ะ เตรียมลูกธนูไว้เยอะ ๆ นะคะ', 'ระวังตัวด้วยนะคะ ฉันคอยระวังหลังให้คุณไม่ได้แล้ว'],
        idle: ['ที่นี่มีเป้าเยอะดีนะคะ เสียแต่ว่าเป้าขยับได้', 'กำลังนับลูกธนูที่เหลืออยู่ค่ะ ติดเป็นนิสัยแล้ว', 'ขนปีกร่วงอีกแล้วค่ะ คงต้องโทษอากาศในนรกแล้วล่ะ', 'พอง้างสายธนูค้างไว้นาน ๆ ในหัวก็สงบลงค่ะ'],
        names: ['มากวี', 'แอเรียล', 'เซฟิรา', 'ลูเน', 'เอสเทล', 'นอรา', 'มิกา', 'เซลีน', 'ออโรรา', 'ฮานีเอล', 'ไอริส', 'เลนา', 'โซลา', 'ฟิโอนา', 'เอลลา', 'ดานี', 'คายา', 'ลีฟ', 'ซีเอล', 'โมอา'] }),
    },
    mercTalk: 'คุยด้วย', mercSendAsk: 'ส่งกลับ', mercBack: 'ปล่อยไว้', mercLater: '…',
    say: { name: ['ช่องชื่อในสัญญายังว่างอยู่ค่ะ เขียนชื่อที่จะใช้เรียกได้เลย', 'ช่องชื่อในสัญญายังว่างค่ะ เขียนชื่อที่จะใช้เรียกมาเลย'], renew: ['ต่อสัญญาแล้วจะได้เพิ่ม 30 วันจากที่เหลือ {d} วันค่ะ จะเปลี่ยนชื่อตอนนี้ก็ได้', 'ต่อสัญญาแล้วจะบวกอีก 30 วันจาก {d} วันที่เหลือค่ะ จะเปลี่ยนชื่อก็เปลี่ยนตอนนี้ได้'], qty: ['นกจักรวาลจะหักขนนกจากบัญชีทันทีค่ะ', 'ขนนก นกจักรวาลหักจากบัญชีให้ทันทีค่ะ'] }, sheets: '{n} ใบ', liftOne: 'บัตรลิฟต์นรก',
    soonLine: 'ขนนกจักรวาลยังไม่เปิดขายค่ะ กำลังเตรียมอยู่', mercFell: '{name} ยังล้มอยู่ ต้องผ่านไปหกชั่วโมง (ตามปฏิทินเวียนเกิด) ถึงจะลุกเอง ก่อนหน้านั้นใช้ได้แค่ปาฏิหาริย์คืนชีพ', noneHave: 'ไม่ได้พก {item} อยู่', deposit: 'ขนนกจักรวาลในกระเป๋า ×{n} — ใส่บัญชี', mirRising: 'รอแสงลงมา…', mercWhere: 'เรียกในนรกแล้วจะมายืนข้างกาย', hp: 'พลังชีวิต {p}%',
    ad: {
      info2: 'จ่ายได้ทั้งเงินจริง (ธนาคาร) และขนนกจักรวาล ราคาประมูลขั้นต่ำวันละ {min} · ขนนก {fmin} เส้น ลงได้นานสุด 3 วัน',
      info3: 'โฆษณาของทีมงานมาก่อน ตามด้วยโฆษณาขนนก แล้วจึงโฆษณาเงินสด ช่องเงินสดห้าช่องขนนกแย่งไม่ได้ ถ้าช่องเต็ม โฆษณาที่ประมูลสูงกว่าจะได้ขึ้นภายใน 24 ชั่วโมง ส่วนโฆษณาที่ถูกแซงจะขึ้นต่ออีก 24 ชั่วโมงแล้วได้ส่วนที่เหลือคืน',
      payCash: 'เงินสด (ธนาคาร)', payFeather: 'ขนนกจักรวาล',
      slotsF: 'ช่องขนนกเหลือ {n}/{cap}', fullF: 'ช่องขนนกเต็มแล้ว · ราคาต่ำสุด ขนนก {low}', pushF: 'จะดันโฆษณาเงินสดออกหนึ่งช่อง · เริ่มภายใน 24 ชั่วโมง',
      fullC: 'ช่องเงินสดเต็มแล้ว · ราคาต่ำสุด {low}', slotsC: 'ช่องเงินสดเหลือ {n}/{cap}',
      needF: 'ถ้าจะขึ้นตอนนี้ต้องวันละขนนก {min} เส้นขึ้นไป', needC: 'ถ้าจะขึ้นตอนนี้ต้องวันละ {min} ขึ้นไป',
      waitNote: 'เริ่มหลังโฆษณาที่ถูกแซงขึ้นต่ออีก 24 ชั่วโมง (อย่างช้า {a})',
      have: 'ขนนกของเรา {n}', total: 'จ่ายขนนก {t}', after: 'หลังจ่าย {n}', price: 'ขนนก {n}',
      done: 'จ่ายแล้ว ตั้งแต่ {a} ถึง {b} ขึ้นทุก 10 นาที ครั้งละ 15 วินาที', doneWait: 'จองช่องแล้ว ขึ้นตั้งแต่ {a} ถึง {b} (โฆษณาที่ถูกแซงจะขึ้นจนถึงตอนนั้น)',
      rule: 'ทุก 10 นาที ครั้งละ 15 วินาที วันละ 144 ครั้ง · รวมโฆษณาทีมงาน 40 ช่อง · ทีมงาน > ขนนก > เงินสด (กันไว้ 5 ช่อง) โฆษณาที่ถูกแซงจะขึ้นต่ออีก 24 ชั่วโมง แล้วผู้ลงโฆษณาจะได้รับส่วนที่เหลือคืน โฆษณาผิดกฎหมาย ลามก หลอกลวง หรือสร้างความเกลียดชังจะถูกนำลงโดยไม่แจ้งล่วงหน้า',
      needMinBoth: 'ต้องมีเงินในธนาคาร {min} ขึ้นไป หรือขนนกจักรวาล {fmin} เส้นขึ้นไปจึงลงโฆษณาได้ ตอนนี้ธนาคาร {b} · ขนนก {f} เส้น',
      msgO24: 'เพราะมีผู้ประมูลสูงกว่า โฆษณาจะลงจากจอเวลา {t} แล้วจะคืนส่วนที่เหลือ {a} เข้าธนาคาร',
      msgF24: 'เพราะมีผู้ประมูลสูงกว่า โฆษณาจะลงจากจอเวลา {t} แล้วจะคืนขนนกที่เหลือ {a} เส้น',
      msgFout: 'เพราะมีผู้ประมูลสูงกว่า โฆษณาถูกหยุดและคืนขนนก {a} เส้นแล้ว', msgFgone: 'โฆษณาถูกหยุดตามเกณฑ์และคืนขนนก {a} เส้นแล้ว',
      stWait: 'รอ · เริ่ม {a}', stDoom: 'ถูกแซง · ลงเวลา {a}', stBack: 'ได้คืนขนนก {a}', fullAll: 'ตอนนี้โฆษณาทีมงานเต็มทั้ง 40 ช่อง แวะมาใหม่ทีหลังนะคะ',
    },
    found: 'ขนนกจักรวาลหนึ่งเส้นถูกจดลงบัญชีแล้ว', foundLimit: 'ขนนกสลายเป็นแสงดาวที่ปลายนิ้ว (บัญชีขนนกรับได้ไม่เกินหนึ่งเส้นใน 30 วัน)',
  },
  en: {
    tab: 'Feather goods', bagTab: 'Feathers', mine: '{n} Cosmic Bird feathers', loading: 'The Cosmic Bird is opening its ledger…',
    name: { feather: 'Cosmic Bird feather', exo: 'Teka exoskeleton (30 days)', lift: 'Hell elevator pass ×10', gate: 'Gate Succubus familiar', ration: 'Ration Succubus familiar', acubus: 'Accubus familiar', magwi: 'Magwi familiar', rebirth: 'Instant rebirth pass', miracle: 'Miracle of Resurrection', immig: 'Immigration fast track', code: 'Samsara system access code' },
    desc: {
      feather: 'A feather the Cosmic Bird writes into its ledger, one by one. Feather goods can only be bought with these.',
      lift: 'Use it in Hell and the warden’s elevator comes down beside you. It takes you to any floor you’ve visited — one ride per pass.',
      gate: 'A 30-day contract. You can only call her in Hell. She fights by your side with a long spear and has nearly as much strength as you. Her HP varies slightly from contract to contract but is always higher than yours. She grows stronger as your soul rank, attack and defense increase.',
      ration: 'A 30-day contract. You can only call her in Hell. She fights by your side with a whip and has nearly as much strength as you. Her HP varies slightly from contract to contract but is always higher than yours. She grows stronger as your soul rank, attack and defense increase.',
      acubus: 'A 30-day contract. You can only call her in Hell. She fights by your side with a longsword and has nearly as much strength as you. Her HP varies slightly from contract to contract but is always higher than yours. She grows stronger as your soul rank, attack and defense increase.',
      magwi: 'A 30-day contract. You can only call her in Hell. She shoots from a little way off with the same attack and defense as you (arrows are less effective against bosses), shares the arrows in your bag — priciest first — and backs away while shooting when enemies close in.',
      rebirth: 'Be reborn right where you are, in Heaven or in Hell, without passing through the rebirth lobby.',
      miracle: 'Raises another fallen player, a familiar, a puppet or a tamed beast back up beside the user. It can’t be used on yourself. Works in the real world and in Hell.',
      exo: 'A frame-reinforced exoskeleton from heaven. Strapped on, it raises your carry limit by 50kg — in the living world, hell and heaven alike. Lasts 30 days from purchase. Extend it from your bag; buying again while you wear one puts a 30-day pass in your bag (to give or sell).',
      immig: 'Earth only · used from your bag. Pick the city to move to, your nationality and the savings to bring — savings move to that city’s bank with no fee and you leave at once through the dedicated desk (entry fee included). You can live in any city whatever your nationality. Unused ones can be handed to others in the trade window.',
      code: 'Used from your bag. Wipes every forged line from your soul’s record and lets you choose again from the start, as many lines as you had. The choices offered stay the same. Unused codes can be traded.',
    },
    price: '{n} feathers', soon: 'Coming soon', adminFree: 'Admin · take for free', adminQty: 'Take {n} feathers', adminGot: 'Received {n} feathers. (test)',
    shopLine: {
      real: 'The Cosmic Bird writes feather goods into its own ledger. Money won’t buy them — only feathers.',
      hell: 'The feather ledger is the same one up there and down here. There’s only one Cosmic Bird.',
      heaven: 'Feathers are feathers in Heaven too. The Cosmic Bird keeps a single ledger.',
    },
    login: 'Feathers are written into your account’s ledger. Log in to use them.',
    off: 'The feather ledger isn’t open yet. (coming soon)',
    netErr: 'Can’t reach the Cosmic Bird’s ledger. Try again in a moment.',
    noFeather: 'Not enough feathers. ({have} / {need})',
    boughtGood: 'Got {item}. It’s in the feather tab of your bag.',
    boughtLift: 'Got {n} passes. Use them from the feather tab of your bag.',
    boughtMerc: '{name} — 30-day contract signed. Call her from the feather tab of your bag while in Hell.',
    renewMerc: '{name} — contract extended by 30 days. ({d} days left)',
    qtyTitle: 'How many?', qtyHave: 'Your feathers {n}', qtyAfter: 'After purchase {n}', qtyBuy: 'Buy for {p} feathers', qtyBack: 'Back',
    nameAsk: 'Give her a name', nameNote: '1–12 characters · no angle brackets or braces.', namePh: 'Name', nameBad: 'Names are 1–12 characters, without angle brackets or braces.', nameGo: 'Sign for {p} feathers',
    bagNone: 'No feather goods yet. Buy them with feathers at the Cosmic Bird, the Sulphur Bird or the shop in Heaven.',
    secMerc: 'Familiar contracts', secPass: 'Passes', daysLeft: '{d} days left', mercOut: 'At your side', mercRest: 'Resting', mercDown: 'Fallen',
    mercCall: 'Call', mercSend: 'Send back', mercGone: '{name} scattered into feathers and went back.', mercOne: 'Only one familiar at a time. Your current one ({name}) will be sent back.', mercExpired: '{name}’s contract has ended. She vanishes in a scatter of feathers.',
    use: 'Use', have: '×{n}', owned: 'You have {n}',
    hellOnly: 'Can only be used in Hell.', afterOnly: 'Can only be used in Heaven or Hell.', notNow: 'Can’t use that right now.', inFight: 'Can’t use that mid-fight.', crusade: 'Can’t use that during a crusade with Noeul.', noInside: 'Can’t use that indoors.', stillDead: 'You’re down. Get up first.',
    liftAsk: 'Which floor? Only the buttons for floors I’ve been to are showing.', liftFloor: 'Floor {n} · {name}', liftStay: 'Don’t get in', liftNone: 'You haven’t been to any other floor yet.', liftUsed: 'You feed in one pass. The doors close. ({n} left)', liftArrive: 'Ding — floor {n}.', liftCome: 'Iron groans overhead. The wardens’ elevator settles down.',
    rebirthHell: ['An instant rebirth pass. You can skip the lobby queue.', 'Decide your next life right here. The Cosmic Bird has a door everywhere.'],
    rebirthHeaven: ['An instant rebirth pass. No need to queue for the ship.', 'Decide your next life right here. The Cosmic Bird has a door everywhere.'],
    rebirthAsk: 'Be reborn right now?', rebirthGo: 'Be reborn', rebirthStay: 'Stay a little longer',
    rebirthBye: { hell: 'I’ll take the pass. Fall less far next life.', heaven: 'I’ll take the pass. See you in the next life.' },
    rebirthName: { hell: 'Hwanghon', heaven: 'Yellow Wing' },
    mirAsk: 'Tap a fallen body to use the Miracle of Resurrection. (Tap elsewhere to cancel.)', mirMerc: 'Use on {name}', mirNone: 'No fallen body nearby.',
    mirRemote: "Accept the Miracle of Resurrection used by '{n}'?", mirYes: 'Yes', mirNo: 'No',
    mirWait: 'Waiting for {n}…', mirDeclined: '{n} declined.', mirTimeout: 'No answer. Your feathers are untouched.', mirGone: 'That body has already moved on.',
    mirRise: 'Light settles over you. You stand again.', mirRiseBy: 'You stand again, raised by {n}’s Miracle of Resurrection.', mirUsed: 'Miracle of Resurrection used. ({n} left)', mirSelf: 'Use Miracle of Resurrection ({n})', mirCancel: 'Cancel', mirFailed: 'Couldn’t take the feathers. No miracle happened.',
    noAtk: 'Your hands have no strength yet.', guardOn: 'Light wraps around you',
    merc: {
      gate: M({ kind: 'Gate Succubus', sub: 'Feather contract · Gate Succubus', look: 'A succubus bound by a feather contract. Black lace, a crimson skirt trailing the ground, and the long spear that once guarded the gate.',
        hi: ['I left the gate to someone else for a while. I’ll guard you for what the feathers are worth.', 'Good thing you called before my spearhead rusted.', 'Stand in front. No — behind me.'],
        go: ['Move. I collect the toll.', 'That one’s mine.', 'Come one step closer.', 'I’ll run you through.'],
        low: ['…I went in a little deep.', 'The spear got heavy. Give me a moment.'],
        pot: ['Took one from your bag. I won’t put it in the ledger.', 'Borrowed. Not that I plan to pay it back.'],
        down: ['The gate… can’t be left empty…', 'I’ll lie down first. I’ll be up soon.'],
        up: ['On my feet again. I won’t fall this time.', 'The gate isn’t closed. Neither am I.'],
        talk: ['Every floor has a gate, you know. The hands that guarded them now hold a spear facing the same way as you.', 'Renting me for a handful of feathers. The Cosmic Bird knows its sums.', 'I was standing even on the nights you slept. Gate succubi don’t sleep much.', 'When the contract ends I go back to the gate. Pass by then and I’ll lower your toll.', 'Having someone watch your back in Hell means more than you’d think.'],
        bye: ['Call and I’ll come. The gate isn’t far.', 'Watch your back while I’m gone.'],
        idle: ['It’s louder here than at the gate.', 'I know your footsteps by heart now.', 'You look tired in the reflection on my spear blade.'],
        names: ['Igri', 'Kasha', 'Bella', 'Noir', 'Serin', 'Barsha', 'Morena', 'Kyrie', 'Dantea', 'Levi', 'Orca', 'Silva', 'Nemea', 'Hasha', 'Brisel', 'Carmen', 'Yasmi', 'Dorothe', 'Yvette', 'Lucien', 'Magda', 'Vesper', 'Agne'] }),
      ration: M({ kind: 'Ration Succubus', sub: 'Feather contract · Ration Succubus', look: 'A succubus bound by a feather contract. A short flared black lace miniskirt under a corset, a leather whip in hand.',
        hi: ['No need to queue. I’ll lead today.', 'Dragged out by a handful of feathers. I came cheap.', 'You look hungry. All I’m handing the monsters is the whip.'],
        go: ['Get in line.', 'Ration time.', 'Half for you. The painful half.', 'Run and it’s double.'],
        low: ['Hungry… no, hurt.', 'I take worse than this standing in line.'],
        pot: ['One from your bag. I left you the other half.', 'Thought it was bread. It’s a potion. Fine.'],
        down: ['The other half… you eat it.', 'Rations… on break.'],
        up: ['Rations resume.', 'Back at the front of the line.'],
        talk: ['Below the 13th floor, half a loaf is a day. Ever counted how many days a hundred feathers make?', 'Upstairs they think I starve people. I just don’t make them queue.', 'I used to keep the line in order with this whip. I’ve found a few more uses for it since.', 'The contract says thirty days. After that I’ll be standing at the oven again.', 'I’m less hungry walking with you. Strange.'],
        bye: ['Next ration, I’ll wait at the front of the line.', 'Go. I’ll get rid of the smell of bread.'],
        idle: ['I miss the smell of the oven. A little.', 'You walk faster than the ration line.', 'Bored? Want to hear the whip crack?'],
        names: ['Rachel', 'Mio', 'Donna', 'Hess', 'Ruby', 'Brioche', 'Madeleine', 'Pori', 'Sorrel', 'Fanny', 'Olive', 'Caramel', 'Fennel', 'Sina', 'Baguette', 'Mila', 'Lea', 'Tosca', 'Nougat', 'Pita', 'Jelly', 'Crumb'] }),
      acubus: M({ kind: 'Accubus', sub: 'Feather contract · an accubus dragged down from Heaven', look: 'An accubus handed over in a deal between Heaven and Hell and dragged down below. White dress and gold thread, a halo over her head, a longsword she is holding for the first time.',
        hi: ['You called? …Yes, I’m here.', 'It’s hot here. But it’s fine, since I’m beside you.', 'This was the first sword I ever held. Now it feels natural in my hand.', 'My wings still smell of Heaven. It will fade soon.'],
        go: ['Stay behind me.', 'I won’t let you get hurt.', 'This isn’t love. It’s a sword.', 'They never taught us this in Heaven.'],
        low: ['The tips of my wings are singed…', 'Just a little longer. I’ll hold on.'],
        pot: ['I borrowed one from your bag. Sorry.', 'Bitter. The water in Heaven was sweet.'],
        down: ['Heaven… is so far…', 'I’ll close my eyes first. You’ll wake me, won’t you?'],
        up: ['I’m back. I still have things to say.', 'Thank you for waking me. Truly.'],
        talk: ['They say Heaven and Hell keep a ledger between them. One number was missing to make it balance. That number was me.', 'Heaven gave me away. Nobody ever told me what it got in return.', 'When they dragged me down I heard the clouds tear. I can still hear it.', 'I was sold. I don’t know the price. I don’t want to.', 'Up there they called it a “deal”. For me it was just being dragged away.', 'My name must be struck from Heaven’s roll by now. Down here I’m probably listed like goods.', 'The halo still floats over my head. It doesn’t seem to know Heaven threw me away.', 'At first I thought someone would come for me. No one came. So I stopped waiting.', 'My hands shake when I hold the sword. Still better than watching you get hurt.', 'They say the demons here were someone once. So I cut a little slower.'],
        bye: ['Call and I’ll come. That’s my work now.', 'Go carefully. Really carefully.'],
        idle: ['You can’t see the stars here.', 'Your shadow’s grown long. Rest a little.', 'Ash has settled on my wings. Brush it off for me?', 'I still catch myself looking up.'],
        names: ['Sera', 'Elin', 'Haru', 'Adele', 'Mire', 'Lumiel', 'Selene', 'Aria', 'Odel', 'Sion', 'Noel', 'Clara', 'Uriel', 'Vivian', 'Estelle', 'Lian', 'Sole', 'Amaya', 'Ines', 'Peri', 'Sky', 'Dawn'] }),
      magwi: M({ kind: 'Magwi', sub: 'Feather contract · an archer angel pushed out of the Sky Archers', look: 'An archer angel who failed the Sky Archers\' combat test three times. Ivory-silver armor with gold trim, a messy dark-brown bun, a ring above her head. She has carried a bow longer than anyone.',
        hi: ['You called? …Yes, I have arrows. In your bag.', 'Hell, then. The wind only blows one way — easier to shoot, honestly.', 'The Sky Archers get along fine without me. So here I am.', 'I\'ll hit today. Probably.'],
        go: ['Keeping my distance. I can\'t shoot up close.', 'Aimed. …Shot.', 'You take the front. I\'ll be behind.', 'If I miss, I shoot again. Always have.'],
        low: ['Embers on my wings…', 'The string\'s slippery. Blood.'],
        pot: ['Borrowed one from your bag. Second only to arrows.', 'Bitter. The water at the range was just lukewarm.'],
        down: ['Bottom of the board again…', 'I\'ll rest for now. Wake me up and I\'ll hit my mark this time.'],
        up: ['I\'m back. Let me restring first.', 'You woke me. Me. Thank you.'],
        talk: ['My name was never on the Sky Archers\' board. No board down here. I like that.', 'I use the priciest arrows first. They have to make up for my aim.', 'I hear the others from my combat class are on the border of Hell by now. I\'m right in the middle of Hell. Who\'s farther ahead?', 'My commander used to call me \'Hey, you from the archery range\'. I like that you use my name.', 'Nobody saw me off when I left heaven. A post-office angel gave me a letter. Empty envelope.', 'When I froze mid-shot, people laughed. Down here, freeze and you die. That\'s fairer.', 'I wanted a new job. I guess I got one. A temp assignment in Hell.'],
        bye: ['I\'ll come when called. Keep plenty of arrows.', 'Go carefully. I can\'t watch your back now.'],
        idle: ['Lots of targets here. Problem is they move.', 'Counting the arrows left. Habit.', 'Lost another feather. I\'ll blame hell\'s air.', 'Hold the draw long enough and your thoughts go quiet.'],
        names: ['Magwi', 'Ariel', 'Sephira', 'Rune', 'Estelle', 'Nora', 'Mika', 'Celine', 'Aurora', 'Haniel', 'Iris', 'Lena', 'Sola', 'Fiona', 'Ella', 'Dani', 'Kaya', 'Liv', 'Ciel', 'Moa'] }),
    },
    mercTalk: 'Talk', mercSendAsk: 'Send back', mercBack: 'Leave her', mercLater: '…',
    say: { name: ['The name line on the contract is still blank. Write the name you’ll call her by.', 'Name line’s blank. Write what you’ll call her.'], renew: ['Signing again adds 30 days to the {d} left. You can change her name now too.', 'Sign again and it’s 30 more days on top of {d}. Change the name now if you want.'], qty: ['The Cosmic Bird takes the feathers straight from your ledger.', 'The Cosmic Bird takes them straight from your ledger.'] }, sheets: '×{n}', liftOne: 'Hell elevator pass',
    soonLine: 'Cosmic Bird feathers aren’t on sale yet. Coming soon.', mercFell: '{name} is down. She gets up on her own after six Samsara hours — before that, only a Miracle of Resurrection will raise her.', noneHave: 'You aren’t carrying {item}.', deposit: 'Cosmic Bird feather ×{n} in your bag — put it in the ledger', mirRising: 'Waiting for the light to come down…', mercWhere: 'Call her in Hell and she stands at your side.', hp: 'HP {p}%',
    ad: {
      info2: 'You can pay in real money (bank) or Cosmic Bird feathers. The minimum bid is {min} or {fmin} feathers a day, for up to 3 days.',
      info3: 'House ads come first, then feather ads, then cash ads. Five cash slots can’t be taken by feathers. When slots are full, a higher bid gets in within 24 hours, and the previous ad runs for another 24 hours before its owner gets a refund for the time left.',
      payCash: 'Cash (bank)', payFeather: 'Cosmic Bird feathers',
      slotsF: 'Feather slots {n}/{cap} free', fullF: 'Feather slots full · lowest bid {low} feathers', pushF: 'Bumps one cash ad · starts within 24 hours',
      fullC: 'Cash slots full · lowest bid {low}', slotsC: 'Cash slots {n}/{cap} free',
      needF: 'To get in now: {min}+ feathers a day', needC: 'To get in now: {min}+ a day',
      waitNote: 'Starts after the outbid ad runs 24 more hours (at the latest {a})',
      have: 'Your feathers {n}', total: 'Pay {t} feathers', after: 'After payment {n}', price: '{n} feathers',
      done: 'Payment received. Your ad will run for 15 seconds every 10 minutes from {a} to {b}.', doneWait: 'Slot secured. Runs from {a} to {b}. (The outbid ad runs until then.)',
      rule: '15 seconds every 10 minutes, 144 times a day · 40 slots including house ads · house > feathers > cash (5 reserved). Outbid ads run for another 24 hours, then advertisers get a refund for the time left. Illegal, hateful, adult or scam ads are removed without notice.',
      needMinBoth: 'To place an ad you need {min} in the bank or {fmin} Cosmic Bird feathers. You have {b} in the bank and {f} feathers.',
      msgO24: 'You’ve been outbid. Your ad comes down at {t}, and the unused {a} goes back to your bank then.',
      msgF24: 'You’ve been outbid. Your ad comes down at {t}, and the unused {a} feathers come back to you then.',
      msgFout: 'You’ve been outbid. Your ad was stopped and {a} feathers returned.', msgFgone: 'Your ad was stopped under our guidelines and {a} feathers returned.',
      stWait: 'Waiting · from {a}', stDoom: 'Outbid · ends {a}', stBack: '{a} feathers returned', fullAll: 'All 40 slots are taken by house ads right now. Please come back later.',
    },
    found: 'One Cosmic Bird feather has been written into your ledger.', foundLimit: 'The feather crumbles into starlight at your fingertips. (The ledger takes one found feather per 30 days.)',
  },
};
export const t173 = (): T173 => X173[lang()];

// ───────── 장부 (서버 · 시험용) ─────────
const MOCK = (() => { try { return import.meta.env.DEV && new URLSearchParams(location.search).has('fmock'); } catch { return false; } })();
const MOCK_KEY = 'hm.fmock.v1';
interface MockBook { n: number; lift: number; miracle: number; rebirth: number; immig?: number; code?: number; exo?: number; exoN?: number; mercs: Record<string, Partial<FMerc> & { name: string; until: number }>; found?: number; nonces: string[] }
function mockLoad(): MockBook { try { const v = JSON.parse(localStorage.getItem(MOCK_KEY) ?? 'null'); if (v && typeof v.n === 'number') return { nonces: [], ...v }; } catch { /* 새로 */ } return { n: 0, lift: 0, miracle: 0, rebirth: 0, mercs: {}, nonces: [] }; }
const mockCid = (k: MercKind) => `${k}~${Math.random().toString(36).slice(2, 8).padEnd(6, '0')}`;
const mockRoll = (k: MercKind, name: string, until: number) => ({ kind: k, name, until, hp: +(MERC_VIG[0] + Math.random() * (MERC_VIG[1] - MERC_VIG[0])).toFixed(3), pw: +(MERC_PW[0] + Math.random() * (MERC_PW[1] - MERC_PW[0])).toFixed(3) });
function mockSave(b: MockBook) { try { localStorage.setItem(MOCK_KEY, JSON.stringify({ ...b, nonces: b.nonces.slice(-50) })); } catch { /* 무시 */ } }
function mockState(b: MockBook): FState & Record<string, unknown> {
  const now = Date.now(), mercs: FState['mercs'] = {};
  for (const [k, m] of Object.entries(b.mercs)) if (m && isCid(k) && m.until > now - 14 * 86400e3) mercs[k] = { name: m.name, until: m.until, kind: m.kind ?? kindOf(k), hp: m.hp ?? 1, pw: m.pw ?? MERC_SHARE }; // 174차: 끝난 계약도 준다 (r181: 끝난 지 2주까지)
  return { ok: true, n: b.n, lift: b.lift, miracle: b.miracle, rebirth: b.rebirth, immig: b.immig ?? 0, code: b.code ?? 0, exo: b.exo ?? null, exoN: b.exoN ?? 0, mercs, admin: true, sale: false, now, price: F_PRICE, found: b.found ?? null } as FState & Record<string, unknown>;
}
function mockCall(fn: net.FeatherFn, a: Record<string, unknown>): Record<string, unknown> {
  const b = mockLoad();
  const nonce = typeof a.p_nonce === 'string' ? a.p_nonce : '';
  if (nonce && b.nonces.includes(nonce)) return { ...mockState(b), dup: true };
  if (nonce) b.nonces.push(nonce);
  const what = String(a.p_what ?? ''), q = Math.floor(Number(a.p_qty ?? 1)) || 1;
  if (fn === 'hm_feather_buy') {
    if (what === 'feather') { b.n += Math.max(1, Math.min(1000, q)); mockSave(b); return mockState(b); }
    const cost = (F_PRICE as Record<string, number>)[what];
    if (!cost) return { ok: false, error: 'bad' };
    const n = isMerc(what) ? 1 : q;
    if (b.n < cost * n) return { ok: false, error: 'feather', have: b.n, need: cost * n };
    b.n -= cost * n;
    if (what === 'exo') { if ((b.exo ?? 0) <= Date.now()) { b.exo = Date.now() + 30 * 86400e3; b.exoN = (b.exoN ?? 0) + n - 1; } else b.exoN = (b.exoN ?? 0) + n; } // 289차: 입고 있지 않으면 한 장은 바로 · 나머지는 가방의 30일권
    else if (what === 'lift') b.lift += 10 * n; else if (what === 'miracle') b.miracle += n; else if (what === 'rebirth') b.rebirth += n; else if (what === 'immig') b.immig = (b.immig ?? 0) + n; else if (what === 'code') b.code = (b.code ?? 0) + n;
    else if (isMerc(what)) { // 181차: 살 때마다 새 계약 (번호 · 체력 몫 · 숨은 성능을 새로)
      const nm = String(a.p_name ?? '').trim(); if (!nm || [...nm].length > 12 || /[<>{}\\]/.test(nm)) { b.n += cost; return { ok: false, error: 'name' }; }
      if (Object.values(b.mercs).filter((m) => m.until > Date.now()).length >= 30) { b.n += cost; return { ok: false, error: 'many' }; }
      const cid = mockCid(what); b.mercs[cid] = mockRoll(what, nm, Date.now() + 30 * 86400e3);
      mockSave(b); return { ...mockState(b), cid };
    }
    mockSave(b); return mockState(b);
  }
  if (fn === 'hm_merc_extend') {
    const cid = String(a.p_cid ?? ''), m = b.mercs[cid]; if (!m) return { ok: false, error: 'none' };
    const cost = (F_PRICE as Record<string, number>)[m.kind ?? kindOf(cid)] ?? 0;
    if (b.n < cost) return { ok: false, error: 'feather', have: b.n, need: cost };
    b.n -= cost; m.until = Math.max(m.until, Date.now()) + 30 * 86400e3; mockSave(b); return mockState(b);
  }
  if (fn === 'hm_exo_extend') { const cost = F_PRICE.exo ?? 20; if (b.n < cost) return { ok: false, error: 'feather', have: b.n, need: cost }; b.n -= cost; b.exo = Math.max(b.exo ?? 0, Date.now()) + 30 * 86400e3; mockSave(b); return mockState(b); } // 289차
  if (fn === 'hm_merc_rename') {
    const cid = String(a.p_cid ?? ''), m = b.mercs[cid], nm = String(a.p_name ?? '').trim();
    if (!nm || [...nm].length > 12 || /[<>{}\\]/.test(nm)) return { ok: false, error: 'name' };
    if (!m || m.until <= Date.now()) return { ok: false, error: 'none' };
    m.name = nm; mockSave(b); return mockState(b);
  }
  if (fn === 'hm_feather_discard') { // 181차 버리기 (우주새 깃털 자체는 못 버린다)
    if (what === 'lift' || what === 'miracle' || what === 'rebirth') { const n = Math.min(q, b[what]); if (n < 1) return { ok: false, error: 'none' }; b[what] -= n; }
    else if (what === 'code') { const n = Math.min(q, b.code ?? 0); if (n < 1) return { ok: false, error: 'none' }; b.code = (b.code ?? 0) - n; }
    else if (what === 'immig') { const n = Math.min(q, b.immig ?? 0); if (n < 1) return { ok: false, error: 'none' }; b.immig = (b.immig ?? 0) - n; }
    else if (what === 'exo') { const n = Math.min(q, b.exoN ?? 0); if (n < 1) return { ok: false, error: 'none' }; b.exoN = (b.exoN ?? 0) - n; } // 289차
    else if (isCid(what) && b.mercs[what]) delete b.mercs[what];
    else return { ok: false, error: 'bad' };
    mockSave(b); return mockState(b);
  }
  if (fn === 'hm_feather_use') {
    if (what === 'code') { if ((b.code ?? 0) <= 0) return { ok: false, error: 'none' }; b.code = (b.code ?? 0) - 1; mockSave(b); return mockState(b); }
    if (what === 'immig') { if ((b.immig ?? 0) <= 0) return { ok: false, error: 'none' }; b.immig = (b.immig ?? 0) - 1; mockSave(b); return mockState(b); }
    if (what === 'exo') { if ((b.exoN ?? 0) <= 0) return { ok: false, error: 'none' }; b.exoN = (b.exoN ?? 0) - 1; b.exo = Math.max(b.exo ?? 0, Date.now()) + 30 * 86400e3; mockSave(b); return mockState(b); } // 289차
    if (what !== 'lift' && what !== 'miracle' && what !== 'rebirth') return { ok: false, error: 'bad' };
    if (b[what] <= 0) return { ok: false, error: 'none' };
    b[what]--; mockSave(b); return mockState(b);
  }
  if (fn === 'hm_feather_trade' || fn === 'hm_feather_trade_state') return mockTrade(fn, b, a); // 177차
  if (fn === 'hm_feather_found') {
    if (b.found && b.found > Date.now() - 30 * 86400e3) return { ...mockState(b), ok: false, error: 'limit' };
    b.n++; b.found = Date.now(); mockSave(b); return mockState(b);
  }
  return mockState(b);
}

/** 177차 시험용 거래: 같은 기기의 두 창(?loopnet)이 한 장부를 함께 쓰니, 먼저 온 쪽은 '기다림' · 뒤에 온 쪽이 '끝' (몫을 주고받는 셈만) */
function mockTrade(fn: net.FeatherFn, b: ReturnType<typeof mockLoad>, a: Record<string, unknown>): Record<string, unknown> {
  const KEY = 'hm.fmock.trade.v1', sig = String(a.p_sig ?? '');
  let book: Record<string, { give: Record<string, number>; done?: boolean }> = {};
  try { book = JSON.parse(localStorage.getItem(KEY) ?? '{}') ?? {}; } catch { book = {}; }
  const put = () => { try { localStorage.setItem(KEY, JSON.stringify(book)); } catch { /* 무시 */ } };
  if (fn === 'hm_feather_trade_state') return { ...mockState(b), done: !!book[sig]?.done };
  const give = (a.p_give ?? {}) as Record<string, number>;
  for (const k of ['lift', 'miracle', 'rebirth', 'immig', 'code'] as const) if ((Number(give[k]) || 0) > (b[k] ?? 0)) return { ok: false, error: 'item' }; // 204차 immig
  if ((Number(give.exo) || 0) > (b.exoN ?? 0)) return { ok: false, error: 'item' }; // 289차 외골격 30일권
  for (const k of Object.keys(give)) if (isCid(k) && (Number(give[k]) || 0) > 0 && !((b.mercs[k]?.until ?? 0) > Date.now())) return { ok: false, error: 'merc' };
  const o = book[sig];
  if (o?.done) return { ok: false, error: 'done' };
  if (!o) { book[sig] = { give }; put(); return { ok: true, wait: true }; }
  o.done = true; put();
  return { ...mockState(b), done: true };
}

let cache: FState | null = null;
let cacheAt = 0;
const subs = new Set<(s: FState | null) => void>();
/** 장부가 바뀌면 (가방 · 상점 창이 다시 그린다) */
export function onFeather(f: (s: FState | null) => void): () => void { subs.add(f); return () => subs.delete(f); }
function norm(d: Record<string, unknown>): FState {
  const num = (v: unknown) => Math.max(0, Math.floor(Number(v) || 0));
  const mercs: FState['mercs'] = {};
  const mm = (d.mercs && typeof d.mercs === 'object' ? d.mercs : {}) as Record<string, { name?: unknown; until?: unknown; kind?: unknown; hp?: unknown; pw?: unknown }>;
  for (const [k, m] of Object.entries(mm)) { // 181차: 계약 번호마다 (같은 권속도 여럿)
    if (!isCid(k) || !m || typeof m.name !== 'string' || !(Number(m.until) > 0)) continue;
    const kind = typeof m.kind === 'string' && isMerc(m.kind) ? m.kind : kindOf(k);
    const hp = Number(m.hp), pw = Number(m.pw);
    mercs[k] = { name: m.name.slice(0, 24), until: Number(m.until), kind, hp: hp >= MERC_VIG[0] && hp <= MERC_VIG[1] ? hp : 1, pw: pw >= MERC_PW[0] && pw <= MERC_PW[1] ? pw : MERC_SHARE };
  }
  const pr = (d.price && typeof d.price === 'object' ? d.price : {}) as Record<string, unknown>;
  const price = { ...F_PRICE }; if (!(Number(pr.code) > 0)) delete price.code; /* 328차: 장부가 값을 알려 줘야 판다 */ for (const k of Object.keys(F_PRICE) as (keyof typeof F_PRICE)[]) if (Number(pr[k]) > 0) price[k] = Number(pr[k]);
  return { ok: d.ok !== false, error: typeof d.error === 'string' ? d.error : undefined, n: num(d.n), lift: num(d.lift), miracle: num(d.miracle), rebirth: num(d.rebirth), immig: num(d.immig), code: num(d.code), exo: d.exo === null || d.exo === undefined ? (d.exo === null ? null : undefined) : Number(d.exo) || null, exoN: d.exoN === undefined ? undefined : num(d.exoN), mercs, admin: !!d.admin, sale: !!d.sale, now: Number(d.now) || Date.now(), price, dup: !!d.dup, have: d.have === undefined ? undefined : num(d.have), need: d.need === undefined ? undefined : num(d.need), found: d.found === null || d.found === undefined ? null : Number(d.found), cid: typeof d.cid === 'string' && isCid(d.cid) ? d.cid : undefined };
}
async function call(fn: net.FeatherFn, args: Record<string, unknown> = {}): Promise<FState> {
  const d = MOCK ? mockCall(fn, args) : await net.featherRpc(fn, args);
  const s = norm(d);
  // 실패여도 장부 값이 함께 오면(n이 있으면) 그것으로 · 아니면 예전 것을 둔다
  if ('n' in d) { cache = { ...s, ok: true, error: undefined }; cacheAt = Date.now(); for (const f of subs) f(cache); }
  return s;
}
export const fMock = () => MOCK;
export function fCache(): FState | null { return cache; }
/** 내 장부 (maxAge ms 안에 읽었으면 그대로) */
export async function fMe(maxAge = 0): Promise<FState> {
  if (cache && Date.now() - cacheAt < maxAge) return cache;
  return call('hm_feather_me');
}
let nseq = 0;
const nonce = () => `${Date.now().toString(36)}${(nseq++).toString(36)}${Math.random().toString(36).slice(2, 6)}`;
export function fBuy(what: FGood, qty = 1, name?: string): Promise<FState> { return call('hm_feather_buy', { p_what: what, p_qty: qty, p_name: name ?? null, p_nonce: nonce() }); }
export function fUse(what: 'lift' | 'miracle' | 'rebirth' | 'immig' | 'exo' | 'code'): Promise<FState> { return call('hm_feather_use', { p_what: what, p_nonce: nonce() }); }
export function fFound(where: string): Promise<FState> { return call('hm_feather_found', { p_where: where.slice(0, 24) }); }
/** 181차 권속 계약: 연장하기(30일 · 그 권속의 값) · 새 이름짓기 · 깃털 상품 버리기 (우주새 깃털 자체는 못 버린다) */
/** 289차 테카 외골격: 가방에서 깃털로 바로 30일 (장부 r289 전엔 'off') */
export function fExoExtend(): Promise<FState> { return call('hm_exo_extend', { p_nonce: nonce() }); }
export function fExtend(cid: string): Promise<FState> { return call('hm_merc_extend', { p_cid: cid, p_nonce: nonce() }); }
export function fRename(cid: string, name: string): Promise<FState> { return call('hm_merc_rename', { p_cid: cid, p_name: name }); }
export function fDiscard(what: string, qty = 1): Promise<FState> { return call('hm_feather_discard', { p_what: what, p_qty: qty, p_nonce: nonce() }); }
/** 181차 거래 창: 상대가 올린 계약 한 장 (종류 · 이름 · 끝나는 때 — 숨은 성능은 오지 않는다) */
export async function fPeek(peer: string, cid: string): Promise<{ kind: MercKind; name: string; until: number } | null> {
  if (MOCK) { const m = mockLoad().mercs[cid]; return m ? { kind: m.kind ?? kindOf(cid), name: m.name, until: m.until } : { kind: kindOf(cid), name: '?', until: Date.now() + 86400e3 }; }
  const d = await net.featherRpc('hm_merc_peek', { p_peer: peer, p_cid: cid });
  return d.ok && typeof d.name === 'string' ? { kind: isMerc(String(d.kind)) ? (String(d.kind) as MercKind) : kindOf(cid), name: d.name.slice(0, 24), until: Number(d.until) || 0 } : null;
}
/** 177차 깃털 상품 거래: 이 거래에서 내가 줄 몫 · 받을 몫 (lift · miracle · rebirth) — 먼저 부른 쪽은 wait, 뒤에 부른 쪽이 두 장부를 함께 옮긴다 */
export type FgBundle = Record<string, number>; // 179차: 권속 계약(1)도 · 181차: 계약 번호(cid)마다 1
export async function fTrade(peer: string, sig: string, give: FgBundle, get: FgBundle): Promise<'wait' | 'done' | 'none' | string> {
  const d = MOCK ? mockCall('hm_feather_trade', { p_peer: peer, p_sig: sig, p_give: give, p_get: get }) : await net.featherRpc('hm_feather_trade', { p_peer: peer, p_sig: sig, p_give: give, p_get: get });
  if ('n' in d) { cache = { ...norm(d), ok: true, error: undefined }; cacheAt = Date.now(); for (const f of subs) f(cache); }
  if (d.ok === false) return String(d.error ?? 'net');
  return d.done ? 'done' : d.none ? 'none' : 'wait';
}
export async function fTradeDone(peer: string, sig: string): Promise<boolean> {
  const d = MOCK ? mockCall('hm_feather_trade_state', { p_peer: peer, p_sig: sig }) : await net.featherRpc('hm_feather_trade_state', { p_peer: peer, p_sig: sig });
  if ('n' in d) { cache = { ...norm(d), ok: true, error: undefined }; cacheAt = Date.now(); for (const f of subs) f(cache); }
  return !!d.done;
}
/** 남은 날 (올림) */
export const daysLeft = (until: number, now = Date.now()) => Math.max(0, Math.ceil((until - now) / 86400e3));
/** 이름 고르기: 1~12자 · 꺾쇠 · 중괄호 · 역슬래시 · 제어 문자 없음 */
export function nameOk(raw: string): string | null {
  const v = raw.replace(/\s+/g, ' ').trim();
  if (!v || [...v].length > 12 || /[<>{}\\\u0000-\u001f]/.test(v)) return null;
  return v;
}

// ───────── 그림 (96×96 · 상점 줄 · 가방 칸) ─────────
type G = CanvasRenderingContext2D;
const ICONS = new Map<string, HTMLCanvasElement>();
function canvas96(): [HTMLCanvasElement, G] { const c = document.createElement('canvas'); c.width = c.height = 96; c.dataset.hd = '1'; return [c, c.getContext('2d')!]; }
function glow(g: G, x: number, y: number, r: number, col: string) { const rg = g.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, col); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.fillRect(x - r, y - r, r * 2, r * 2); }
function star(g: G, x: number, y: number, r: number, a: number) {
  g.fillStyle = `rgba(255,255,255,${a})`;
  g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r * 0.22, y - r * 0.22); g.lineTo(x + r, y); g.lineTo(x + r * 0.22, y + r * 0.22); g.lineTo(x, y + r); g.lineTo(x - r * 0.22, y + r * 0.22); g.lineTo(x - r, y); g.lineTo(x - r * 0.22, y - r * 0.22); g.closePath(); g.fill();
}
/** 박쥐 날개 (왼쪽으로 펼친) — 막 · 뼈 */
function batWing(g: G, x: number, y: number, s: number, mem: string, bone: string) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = mem;
  g.beginPath(); g.moveTo(0, 0); g.lineTo(-34, -18); g.quadraticCurveTo(-30, -6, -38, 2); g.quadraticCurveTo(-28, 2, -30, 12); g.quadraticCurveTo(-20, 8, -18, 18); g.quadraticCurveTo(-10, 10, 0, 12); g.closePath(); g.fill();
  g.strokeStyle = bone; g.lineWidth = 2.2; g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, 2); g.lineTo(-34, -18); g.moveTo(-14, -6); g.lineTo(-38, 2); g.moveTo(-12, -2); g.lineTo(-30, 12); g.moveTo(-8, 2); g.lineTo(-18, 18); g.stroke();
  g.fillStyle = bone; g.beginPath(); g.moveTo(-34, -18); g.lineTo(-37, -23); g.lineTo(-31, -19); g.closePath(); g.fill();
  g.restore();
}
/** 흰 깃털 날개 (왼쪽으로) */
function featherWing(g: G, x: number, y: number, s: number) {
  g.save(); g.translate(x, y); g.scale(s, s);
  for (let k = 5; k >= 0; k--) {
    const a = -0.95 + k * 0.32, L = 30 - k * 2.6;
    g.save(); g.rotate(a);
    const gr = g.createLinearGradient(0, 0, -L, 0); gr.addColorStop(0, '#fffdf6'); gr.addColorStop(1, k % 2 ? '#e8e2d2' : '#f4efe2');
    g.fillStyle = gr; g.strokeStyle = 'rgba(150,130,96,.55)'; g.lineWidth = 0.8;
    g.beginPath(); g.moveTo(0, -3); g.quadraticCurveTo(-L * 0.6, -6.5, -L, -1); g.quadraticCurveTo(-L * 0.6, 4.5, 0, 3); g.closePath(); g.fill(); g.stroke();
    g.restore();
  }
  g.restore();
}
function ticket(g: G, x: number, y: number, w: number, h: number, a: string, b: string, edge: string) {
  const gr = g.createLinearGradient(x, y, x + w, y + h); gr.addColorStop(0, a); gr.addColorStop(1, b);
  g.fillStyle = gr; g.strokeStyle = edge; g.lineWidth = 2;
  const r = 6, n = 7;
  g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
  for (let k = 0; k < n; k++) { const yy = y + r + ((h - 2 * r) * (k + 0.5)) / n; g.lineTo(x + w, yy - 2.4); g.arc(x + w, yy, 2.4, -Math.PI / 2, Math.PI / 2, true); }
  g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h); g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r); g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath(); g.fill(); g.stroke();
}
function drawIcon(k: FGood | 'exopass'): HTMLCanvasElement {
  const [c, g] = canvas96();
  g.lineJoin = 'round'; g.lineCap = 'round';
  if (k === 'exopass') { // 289차 테카 외골격 30일권: 진줏빛 표 한 장 · 금박 테 · 가운데 작은 척추와 어깨 띠 · 오른쪽 금빛 '30' · 비스듬히 · 옅은 후광 (외골격 그림과 다르게 — 표)
    glow(g, 48, 50, 40, 'rgba(255,236,190,.32)');
    g.save(); g.translate(48, 52); g.rotate(0.16);
    g.fillStyle = 'rgba(20,14,6,.32)'; g.fillRect(-34, -18, 72, 44);
    ticket(g, -38, -24, 72, 44, '#fbf8ee', '#d8cfb8', '#7a6430');
    g.strokeStyle = '#c9a23e'; g.lineWidth = 1.4; g.strokeRect(-33, -19, 62, 34);
    // 작은 외골격: 어깨 띠 · 척추 마디 · 갈비 고리 둘
    g.strokeStyle = '#2e2a24'; g.lineWidth = 4.6; g.beginPath(); g.moveTo(-26, -9); g.lineTo(-6, -9); g.stroke(); g.strokeStyle = '#efe9da'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-26, -9); g.lineTo(-6, -9); g.stroke();
    for (let q = 0; q < 5; q++) { g.fillStyle = '#2e2a24'; g.fillRect(-18.5, -8 + q * 4.6, 5, 4); g.fillStyle = q % 2 ? '#f6d27a' : '#fbf8ee'; g.fillRect(-17.6, -7.2 + q * 4.6, 3.2, 2.6); }
    for (let q = 0; q < 2; q++) { g.strokeStyle = '#2e2a24'; g.lineWidth = 3.6; g.beginPath(); g.ellipse(-16, -1 + q * 6, 8 - q, 3, 0, Math.PI * 0.05, Math.PI * 0.95); g.stroke(); g.strokeStyle = '#ddd7c8'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(-16, -1 + q * 6, 8 - q, 3, 0, Math.PI * 0.05, Math.PI * 0.95); g.stroke(); }
    for (const x of [-26, -6]) { g.fillStyle = '#4a3810'; g.beginPath(); g.arc(x, -9, 3, 0, Math.PI * 2); g.fill(); g.fillStyle = '#f2c85a'; g.beginPath(); g.arc(x, -9, 1.8, 0, Math.PI * 2); g.fill(); }
    // 30
    const tg = g.createLinearGradient(2, -12, 28, 12); tg.addColorStop(0, '#f6d27a'); tg.addColorStop(1, '#a8741e');
    g.fillStyle = '#3a2a0e'; g.font = '900 21px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('30', 16.6, 1.6);
    g.fillStyle = tg; g.fillText('30', 15.6, 0.6);
    g.strokeStyle = 'rgba(122,100,48,.6)'; g.setLineDash([2, 3]); g.lineWidth = 1.1; g.beginPath(); g.moveTo(1, -19); g.lineTo(1, 15); g.stroke(); g.setLineDash([]);
    g.restore();
    star(g, 18, 20, 5, 0.9); star(g, 80, 76, 3.6, 0.75);
  } else if (k === 'lift') {
    g.save(); g.translate(48, 50); g.rotate(-0.18); g.translate(-48, -50);
    g.fillStyle = 'rgba(20,10,6,.35)'; g.fillRect(16, 26, 70, 46);
    ticket(g, 12, 22, 70, 46, '#e9c46a', '#a8741e', '#5a3a10');
    // 승강기 문 (놋쇠 틀 · 붉은 안)
    g.fillStyle = '#2a1410'; g.fillRect(22, 30, 26, 32);
    g.fillStyle = '#c9a23e'; g.fillRect(22, 30, 26, 3); g.fillRect(22, 30, 3, 32); g.fillRect(45, 30, 3, 32);
    const lg = g.createLinearGradient(25, 33, 45, 62); lg.addColorStop(0, '#ff9a4a'); lg.addColorStop(1, '#7a1a0a'); g.fillStyle = lg; g.fillRect(25, 33, 20, 29);
    g.fillStyle = '#9a7a34'; g.fillRect(25, 33, 8, 29); g.fillRect(37, 33, 8, 29);
    g.fillStyle = '#ff3a1a'; g.beginPath(); g.moveTo(31, 24.5); g.lineTo(39, 24.5); g.lineTo(35, 28.5); g.closePath(); g.fill();
    g.fillStyle = '#3a2208'; g.font = '900 19px system-ui, sans-serif'; g.textAlign = 'center'; g.fillText('×10', 65, 52);
    g.strokeStyle = 'rgba(90,58,16,.55)'; g.setLineDash([2, 3]); g.lineWidth = 1.2; g.beginPath(); g.moveTo(53, 26); g.lineTo(53, 64); g.stroke(); g.setLineDash([]);
    g.restore();
    glow(g, 74, 22, 12, 'rgba(255,220,140,.55)'); star(g, 74, 22, 6, 0.95);
  } else if (k === 'rebirth') {
    glow(g, 48, 50, 40, 'rgba(255,214,120,.42)');
    g.save(); g.translate(48, 52); g.rotate(0.12);
    ticket(g, -34, -22, 68, 44, '#fff4cf', '#e8c36a', '#8a6420');
    // 알 하나 — 금이 가며 빛이 샌다
    const eg = g.createRadialGradient(-6, -6, 2, 0, 0, 20); eg.addColorStop(0, '#ffffff'); eg.addColorStop(1, '#f0d48a');
    g.fillStyle = eg; g.strokeStyle = '#8a6420'; g.lineWidth = 1.6;
    g.beginPath(); g.ellipse(0, 1, 12, 15, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.strokeStyle = '#fff9e0'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-10, -3); g.lineTo(-5, 1); g.lineTo(-1, -4); g.lineTo(3, 1); g.lineTo(8, -4); g.lineTo(11, -1); g.stroke();
    g.strokeStyle = '#c08a2a'; g.lineWidth = 1; g.beginPath(); g.moveTo(-10, -3); g.lineTo(-5, 1); g.lineTo(-1, -4); g.lineTo(3, 1); g.lineTo(8, -4); g.lineTo(11, -1); g.stroke();
    g.restore();
    for (const [x, y, r] of [[20, 20, 5], [78, 28, 4], [72, 80, 3.4]] as const) star(g, x, y, r, 0.9);
  } else if (k === 'exo') { // 279차 테카 외골격: 진줏빛 척추 · 어깨 띠 · 갈비 고리 · 금빛 관절의 다리 버팀대 · 금빛 등판 · 옅은 후광 (작은 칸에서도 읽히게 굵게)
    glow(g, 48, 44, 44, 'rgba(255,236,190,.38)');
    g.strokeStyle = 'rgba(255,230,160,.75)'; g.lineWidth = 3; g.beginPath(); g.ellipse(48, 12, 17, 5, 0, 0, Math.PI * 2); g.stroke(); // 후광
    const pearl = g.createLinearGradient(26, 18, 70, 92); pearl.addColorStop(0, '#fffdf6'); pearl.addColorStop(0.55, '#ddd7c8'); pearl.addColorStop(1, '#a29c8e');
    const bar = (x0: number, y0: number, x1: number, y1: number, w: number) => { g.strokeStyle = '#2e2a24'; g.lineWidth = w + 3.4; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = pearl; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
    const joint = (x: number, y: number, r: number) => { g.fillStyle = '#4a3810'; g.beginPath(); g.arc(x, y, r + 1.6, 0, Math.PI * 2); g.fill(); const jg = g.createRadialGradient(x - r / 3, y - r / 3, 0.6, x, y, r); jg.addColorStop(0, '#fff4c0'); jg.addColorStop(1, '#c48a1e'); g.fillStyle = jg; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
    { const bp = g.createLinearGradient(36, 26, 60, 66); bp.addColorStop(0, '#f6d27a'); bp.addColorStop(1, '#a8741e'); g.fillStyle = '#3a2a0e'; g.beginPath(); g.roundRect(34.5, 25.5, 27, 42, 7); g.fill(); g.fillStyle = bp; g.beginPath(); g.roundRect(36.5, 27.5, 23, 38, 6); g.fill(); } // 금빛 등판
    bar(24, 30, 72, 30, 8); // 어깨 띠
    bar(24, 30, 16, 56, 6); bar(72, 30, 80, 56, 6); // 팔 버팀대
    for (let q = 0; q < 3; q++) { const y = 40 + q * 9; g.strokeStyle = '#2e2a24'; g.lineWidth = 7.4; g.beginPath(); g.ellipse(48, y, 19 - q * 2, 6.5, 0, Math.PI * 0.06, Math.PI * 0.94); g.stroke(); g.strokeStyle = pearl; g.lineWidth = 4; g.stroke(); } // 갈비 고리
    for (let q = 0; q < 6; q++) { const y = 27 + q * 7.4; g.fillStyle = '#2e2a24'; g.fillRect(42.5, y - 1, 11, 7); g.fillStyle = q % 2 ? '#ebe5d6' : '#fbf8ee'; g.fillRect(44, y, 8, 5); } // 척추 마디
    bar(48, 72, 34, 74, 6.5); bar(48, 72, 62, 74, 6.5); // 골반
    bar(34, 74, 30, 84, 6); bar(62, 74, 66, 84, 6); bar(30, 84, 33, 93, 5.5); bar(66, 84, 63, 93, 5.5); // 다리
    for (const [x, y, r] of [[24, 30, 5.2], [72, 30, 5.2], [16, 56, 4.2], [80, 56, 4.2], [34, 74, 4.4], [62, 74, 4.4], [30, 84, 4], [66, 84, 4]] as [number, number, number][]) joint(x, y, r);
    star(g, 15, 16, 5, 0.9); star(g, 84, 74, 4, 0.75);
  } else if (k === 'code') { // 328차 윤회 시스템 접근 코드: 검은 천공 테이프 고리 · 초록 자막 · 가운데 돌아가는 바퀴 (윤회)
    glow(g, 48, 48, 42, 'rgba(90,255,170,.22)');
    g.save(); g.translate(48, 48);
    g.strokeStyle = '#0c1a16'; g.lineWidth = 17; g.beginPath(); g.arc(0, 0, 29, 0, Math.PI * 2); g.stroke();
    const tp = g.createLinearGradient(-36, -36, 36, 36); tp.addColorStop(0, '#2c4a40'); tp.addColorStop(0.5, '#16282a'); tp.addColorStop(1, '#0c1618');
    g.strokeStyle = tp; g.lineWidth = 14; g.beginPath(); g.arc(0, 0, 29, 0, Math.PI * 2); g.stroke();
    for (let q = 0; q < 40; q++) { const a = (q / 40) * Math.PI * 2, on = (q * 7 + 3) % 5; for (let r = 0; r < 3; r++) { const lit = ((on >> r) & 1) === 1, rr = 24.5 + r * 4.5; g.fillStyle = lit ? 'rgba(140,255,196,.95)' : 'rgba(6,12,12,.9)'; g.beginPath(); g.arc(Math.cos(a) * rr, Math.sin(a) * rr, lit ? 1.35 : 1.05, 0, Math.PI * 2); g.fill(); } }
    g.fillStyle = '#0a1210'; g.beginPath(); g.arc(0, 0, 18, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#d9b45a'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 14, 0, Math.PI * 2); g.stroke();
    for (let q = 0; q < 6; q++) { const a = (q / 6) * Math.PI * 2 + 0.26; g.beginPath(); g.moveTo(Math.cos(a) * 4, Math.sin(a) * 4); g.lineTo(Math.cos(a + 0.35) * 14, Math.sin(a + 0.35) * 14); g.stroke(); }
    g.fillStyle = '#eaffe9'; g.beginPath(); g.arc(0, 0, 3.4, 0, Math.PI * 2); g.fill();
    g.restore(); star(g, 76, 20, 6, 0.85); star(g, 20, 74, 4, 0.7);
  } else if (k === 'immig') { // 203차 이민 패스트 트랙: 남색 여권 · 금박 문장 · 비스듬히 찍힌 붉은 도장 · 위로 날아오르는 비행기
    glow(g, 50, 50, 40, 'rgba(150,190,255,.28)');
    g.save(); g.translate(46, 52); g.rotate(-0.14);
    g.fillStyle = 'rgba(10,14,30,.35)'; g.fillRect(-22, -28, 48, 62);
    const pg = g.createLinearGradient(-24, -30, 24, 30); pg.addColorStop(0, '#2a3f78'); pg.addColorStop(1, '#141f44');
    g.fillStyle = pg; g.strokeStyle = '#0a1028'; g.lineWidth = 1.4;
    g.beginPath(); g.roundRect(-24, -30, 46, 60, 4); g.fill(); g.stroke();
    g.fillStyle = '#e8e2cf'; g.fillRect(19, -27, 3, 54); // 속지 가장자리
    g.strokeStyle = '#d9b45a'; g.lineWidth = 1.6; g.beginPath(); g.arc(-1, -4, 10, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.moveTo(-1, -14); g.lineTo(-1, 6); g.moveTo(-11, -4); g.lineTo(9, -4); g.stroke();
    g.beginPath(); g.ellipse(-1, -4, 4.5, 10, 0, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#d9b45a'; g.fillRect(-13, 14, 24, 2.4); g.fillRect(-9, 19, 16, 1.8);
    g.restore();
    g.save(); g.translate(64, 66); g.rotate(0.32); // 도장
    g.strokeStyle = 'rgba(214,40,52,.92)'; g.lineWidth = 2.2; g.beginPath(); g.ellipse(0, 0, 15, 10, 0, 0, Math.PI * 2); g.stroke();
    g.lineWidth = 1; g.beginPath(); g.ellipse(0, 0, 11.5, 7, 0, 0, Math.PI * 2); g.stroke();
    g.fillStyle = 'rgba(214,40,52,.92)'; g.font = '900 8px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FAST', 0, 0.5);
    g.restore();
    g.save(); g.translate(72, 22); g.rotate(-0.6); // 비행기
    g.fillStyle = '#ffffff'; g.strokeStyle = '#2a3f78'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(-12, 0); g.lineTo(10, -1.6); g.quadraticCurveTo(14, 0, 10, 1.6); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(0, -1); g.lineTo(-5, -10); g.lineTo(-1.5, -10); g.lineTo(5, -1); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(0, 1); g.lineTo(-5, 10); g.lineTo(-1.5, 10); g.lineTo(5, 1); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-10, -0.5); g.lineTo(-13, -5); g.lineTo(-11, -5); g.lineTo(-7, -0.5); g.closePath(); g.fill(); g.stroke();
    g.restore();
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.2; g.setLineDash([2, 3]); g.beginPath(); g.moveTo(40, 40); g.quadraticCurveTo(52, 30, 64, 28); g.stroke(); g.setLineDash([]);
  } else if (k === 'miracle') {
    glow(g, 48, 48, 44, 'rgba(255,236,170,.55)');
    g.strokeStyle = 'rgba(255,230,150,.75)'; g.lineWidth = 1.4;
    for (let q = 0; q < 12; q++) { const a = (q / 12) * Math.PI * 2; g.beginPath(); g.moveTo(48 + Math.cos(a) * 22, 48 + Math.sin(a) * 22); g.lineTo(48 + Math.cos(a) * (q % 2 ? 36 : 42), 48 + Math.sin(a) * (q % 2 ? 36 : 42)); g.stroke(); }
    // 금빛 깃털 (곧게 서서 빛을 낸다)
    g.save(); g.translate(48, 50); g.rotate(-0.35);
    const fg = g.createLinearGradient(0, -34, 0, 30); fg.addColorStop(0, '#fffbe6'); fg.addColorStop(0.5, '#ffd86a'); fg.addColorStop(1, '#d89a20');
    g.fillStyle = fg; g.strokeStyle = 'rgba(150,96,10,.7)'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(0, -34); g.bezierCurveTo(13, -22, 12, 8, 2, 22); g.lineTo(-2, 22); g.bezierCurveTo(-13, 6, -12, -22, 0, -34); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(160,104,10,.45)'; g.lineWidth = 0.8;
    for (let q = -28; q < 18; q += 4) { g.beginPath(); g.moveTo(0, q); g.lineTo(9, q - 5); g.moveTo(0, q); g.lineTo(-9, q - 5); g.stroke(); }
    g.strokeStyle = '#fff6d0'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, -32); g.lineTo(0, 30); g.stroke();
    g.restore();
    star(g, 74, 22, 6.5, 0.95); star(g, 24, 70, 4, 0.8);
  } else if (isMerc(k)) {
    const P = { gate: { bg: ['#3a0e1a', '#12080c'], mem: '#5a1424', bone: '#1a1218', ring: '#c8c4cc' }, ration: { bg: ['#2a0c14', '#0e080a'], mem: '#5a1422', bone: '#140a0e', ring: '#8a8490' }, acubus: { bg: ['#f4efe2', '#c8b88a'], mem: '', bone: '', ring: '#ffd65a' }, magwi: { bg: ['#e8eef8', '#9aa8c8'], mem: '', bone: '', ring: '#e8c860' } }[k];
    // 둥근 문장 바탕
    const bg = g.createRadialGradient(44, 40, 6, 48, 48, 44); bg.addColorStop(0, P.bg[0]); bg.addColorStop(1, P.bg[1]);
    g.fillStyle = bg; g.beginPath(); g.arc(48, 48, 40, 0, Math.PI * 2); g.fill();
    g.strokeStyle = P.ring; g.lineWidth = 2.4; g.beginPath(); g.arc(48, 48, 40, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = k === 'acubus' || k === 'magwi' ? 'rgba(160,120,40,.5)' : 'rgba(255,255,255,.12)'; g.lineWidth = 1; g.beginPath(); g.arc(48, 48, 35, 0, Math.PI * 2); g.stroke();
    if (k === 'acubus' || k === 'magwi') { featherWing(g, 46, 50, 1.05); g.save(); g.scale(-1, 1); featherWing(g, -50, 50, 1.05); g.restore(); }
    else { batWing(g, 46, 48, 0.95, P.mem, P.bone); g.save(); g.scale(-1, 1); batWing(g, -50, 48, 0.95, P.mem, P.bone); g.restore(); }
    // 무기 (가운데를 가로지르는)
    g.save(); g.translate(48, 50);
    if (k === 'gate') { // 창: 검은 자루 · 은빛 날 · 붉은 술
      g.rotate(-0.78);
      g.strokeStyle = '#2a1a12'; g.lineWidth = 4.2; g.beginPath(); g.moveTo(0, 40); g.lineTo(0, -22); g.stroke();
      g.strokeStyle = '#8a6a3a'; g.lineWidth = 1.2; for (let q = 6; q < 34; q += 7) { g.beginPath(); g.moveTo(-2, q); g.lineTo(2, q + 2.5); g.stroke(); }
      const bl = g.createLinearGradient(-6, -40, 6, -40); bl.addColorStop(0, '#9aa0aa'); bl.addColorStop(0.5, '#f4f6fa'); bl.addColorStop(1, '#8a909a');
      g.fillStyle = bl; g.beginPath(); g.moveTo(0, -44); g.lineTo(6, -26); g.lineTo(0, -20); g.lineTo(-6, -26); g.closePath(); g.fill();
      g.fillStyle = '#c81e2e'; g.beginPath(); g.moveTo(-3, -20); g.quadraticCurveTo(-9, -10, -5, -4); g.lineTo(5, -4); g.quadraticCurveTo(9, -10, 3, -20); g.closePath(); g.fill();
    } else if (k === 'ration') { // 채찍: 감긴 고리 · 손잡이
      g.rotate(-0.2);
      g.strokeStyle = '#1a0e0c'; g.lineWidth = 5; g.beginPath(); g.moveTo(-16, 26); g.lineTo(-6, 14); g.stroke();
      g.strokeStyle = '#d8a04a'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-15, 22); g.lineTo(-11, 18); g.stroke();
      g.strokeStyle = '#5a2a1e'; g.lineWidth = 3; g.beginPath(); g.moveTo(-6, 14);
      g.bezierCurveTo(14, 6, 20, -12, 4, -14); g.bezierCurveTo(-12, -16, -14, 0, 0, 2); g.bezierCurveTo(10, 4, 14, -6, 6, -8); g.stroke();
      g.strokeStyle = '#8a4a34'; g.lineWidth = 1; g.beginPath(); g.moveTo(6, -8); g.quadraticCurveTo(22, -20, 30, -30); g.stroke();
      g.fillStyle = '#ff4a3a'; g.beginPath(); g.arc(30, -30, 2.2, 0, Math.PI * 2); g.fill();
    } else if (k === 'magwi') { // 228차 활: 상아빛 긴 활 · 금 끝 · 시위 · 걸린 화살 (흰 깃)
      g.rotate(0.5);
      g.strokeStyle = '#e8dcc0'; g.lineWidth = 4; g.beginPath(); g.moveTo(-4, -40); g.quadraticCurveTo(-26, 0, -4, 40); g.stroke();
      g.strokeStyle = '#c8a26a'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-5, -38); g.quadraticCurveTo(-24, 0, -5, 38); g.stroke();
      g.fillStyle = '#ffd65a'; for (const y of [-41, 41]) { g.beginPath(); g.arc(-4, y, 2.4, 0, Math.PI * 2); g.fill(); }
      g.strokeStyle = 'rgba(250,250,250,.9)'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(-4, -40); g.lineTo(8, 0); g.lineTo(-4, 40); g.stroke();
      g.strokeStyle = '#8a6a3e'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(8, 0); g.lineTo(-34, 0); g.stroke();
      g.fillStyle = '#e8eef6'; g.beginPath(); g.moveTo(-34, 0); g.lineTo(-27, -3.4); g.lineTo(-27, 3.4); g.closePath(); g.fill();
      g.fillStyle = '#f6f4ee'; g.fillRect(4, -3, 6, 2); g.fillRect(4, 1, 6, 2);
    } else { // 장검: 금빛 날밑 · 흰 날
      g.rotate(0.78);
      const bl = g.createLinearGradient(-5, 0, 5, 0); bl.addColorStop(0, '#c8ccd8'); bl.addColorStop(0.5, '#ffffff'); bl.addColorStop(1, '#aab0c0');
      g.fillStyle = bl; g.beginPath(); g.moveTo(0, -44); g.lineTo(4.5, -36); g.lineTo(4.5, 14); g.lineTo(-4.5, 14); g.lineTo(-4.5, -36); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(120,126,150,.6)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(0, -40); g.lineTo(0, 12); g.stroke();
      g.fillStyle = '#e0b450'; g.fillRect(-13, 14, 26, 4.5); g.fillStyle = '#7a5a2a'; g.fillRect(-2.6, 18, 5.2, 14); g.fillStyle = '#ffd65a'; g.beginPath(); g.arc(0, 34, 3.6, 0, Math.PI * 2); g.fill();
    }
    g.restore();
    if (k === 'acubus' || k === 'magwi') { g.strokeStyle = '#ffd65a'; g.lineWidth = 2.6; g.beginPath(); g.ellipse(48, 14, 13, 4.2, 0, 0, Math.PI * 2); g.stroke(); glow(g, 48, 14, 16, 'rgba(255,220,110,.4)'); }
    else { g.fillStyle = P.ring; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(48 + sx * 9, 16); g.quadraticCurveTo(48 + sx * 16, 10, 48 + sx * 13, 3); g.quadraticCurveTo(48 + sx * 12, 11, 48 + sx * 6, 15); g.closePath(); g.fill(); } }
  }
  return c;
}
/** 깃털 상품 그림 (feather 는 main 이 우주새 깃털 물건 그림을 쓴다) */
export function fgIcon(k: FGood | 'exopass'): HTMLCanvasElement {
  let c = ICONS.get(k);
  if (!c) { c = drawIcon(k); ICONS.set(k, c); }
  const out = document.createElement('canvas'); out.width = out.height = 96; out.dataset.hd = '1'; out.getContext('2d')!.drawImage(c, 0, 0);
  return out;
}

/** 173차 권속이 손에 든 무기 (세로 64×96 · 손잡이가 아래 가운데 — 닻 0.5, 0.86) */
const ARMS = new Map<MercKind, HTMLCanvasElement>();
export function mercArmCanvas(k: MercKind): HTMLCanvasElement {
  const got = ARMS.get(k); if (got) return got;
  const c = document.createElement('canvas'); c.width = 64; c.height = 96;
  const g = c.getContext('2d')!;
  g.lineCap = 'round'; g.lineJoin = 'round';
  const X = 32, H = 83; // 손 자리
  if (k === 'gate') { // 긴 창: 검은 자루 · 은빛 날 · 붉은 술
    g.strokeStyle = '#140c0a'; g.lineWidth = 5; g.beginPath(); g.moveTo(X, 94); g.lineTo(X, 18); g.stroke();
    g.strokeStyle = '#3a2418'; g.lineWidth = 3; g.beginPath(); g.moveTo(X, 94); g.lineTo(X, 18); g.stroke();
    g.strokeStyle = '#8a6a3a'; g.lineWidth = 1; for (let y = 64; y < 92; y += 5) { g.beginPath(); g.moveTo(X - 1.6, y); g.lineTo(X + 1.6, y + 2); g.stroke(); }
    const bl = g.createLinearGradient(X - 6, 0, X + 6, 0); bl.addColorStop(0, '#7a808a'); bl.addColorStop(0.5, '#f6f8fc'); bl.addColorStop(1, '#6a707a');
    g.fillStyle = bl; g.strokeStyle = '#2a2a30'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(X, 1); g.lineTo(X + 5.5, 14); g.lineTo(X + 2, 22); g.lineTo(X - 2, 22); g.lineTo(X - 5.5, 14); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#c81e2e'; g.beginPath(); g.moveTo(X - 2.4, 22); g.quadraticCurveTo(X - 7, 30, X - 4, 36); g.lineTo(X + 4, 36); g.quadraticCurveTo(X + 7, 30, X + 2.4, 22); g.closePath(); g.fill();
    g.fillStyle = '#8a0e1a'; g.fillRect(X - 3, 21, 6, 3);
  } else if (k === 'ration') { // 채찍: 짧은 손잡이 · 감아 든 고리 · 늘어진 끝
    g.strokeStyle = '#120a08'; g.lineWidth = 6; g.beginPath(); g.moveTo(X, H + 10); g.lineTo(X, H - 10); g.stroke();
    g.strokeStyle = '#c89040'; g.lineWidth = 1.2; for (let y = H - 8; y < H + 9; y += 4) { g.beginPath(); g.moveTo(X - 3, y); g.lineTo(X + 3, y + 1.6); g.stroke(); }
    g.strokeStyle = '#4a1e16'; g.lineWidth = 3.2;
    g.beginPath(); g.moveTo(X, H - 10); g.bezierCurveTo(X + 16, H - 22, X + 18, H - 44, X + 2, H - 46); g.bezierCurveTo(X - 14, H - 48, X - 16, H - 28, X - 2, H - 26); g.bezierCurveTo(X + 10, H - 24, X + 12, H - 38, X + 4, H - 40); g.stroke();
    g.strokeStyle = '#7a3a2a'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(X + 4, H - 40); g.quadraticCurveTo(X - 8, H - 30, X - 10, H - 6); g.stroke();
    g.fillStyle = '#ff4a3a'; g.beginPath(); g.arc(X - 10, H - 5, 1.8, 0, Math.PI * 2); g.fill();
  } else { // 장검: 흰 날 · 금빛 날밑 · 붉은 손잡이 끈
    const bl = g.createLinearGradient(X - 5, 0, X + 5, 0); bl.addColorStop(0, '#b8bccc'); bl.addColorStop(0.5, '#ffffff'); bl.addColorStop(1, '#a0a6b8');
    g.fillStyle = bl; g.strokeStyle = '#3a3e4a'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(X, 6); g.lineTo(X + 4.5, 16); g.lineTo(X + 4.5, H - 16); g.lineTo(X - 4.5, H - 16); g.lineTo(X - 4.5, 16); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(120,126,150,.7)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(X, 12); g.lineTo(X, H - 18); g.stroke();
    g.fillStyle = '#e0b450'; g.strokeStyle = '#7a5a1a'; g.beginPath(); g.rect(X - 12, H - 16, 24, 4); g.fill(); g.stroke();
    g.fillStyle = '#7a2a2a'; g.fillRect(X - 2.4, H - 12, 4.8, 14);
    g.fillStyle = '#ffd65a'; g.beginPath(); g.arc(X, H + 4, 3.4, 0, Math.PI * 2); g.fill();
  }
  ARMS.set(k, c);
  return c;
}
