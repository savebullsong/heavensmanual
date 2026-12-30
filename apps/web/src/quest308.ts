/**
 * 308차 할 일 열두 가지 — 사용자가 직접 쓴 시나리오를 그대로 옮긴다 (대사 · 순서 · 보상). 하지 않아도 된다.
 *
 *  book   잃어버린 예약장부   (유내 미용실 → 천국 오두막의 염소)            한 번만
 *  paper  내일 신문           (미래에서 온 남자 → 그 도시의 상점)
 *  collar 애완동물 목걸이     (8층 루카 → 지옥 1층의 날개 달린 짐승)         한 번만
 *  key    맞지 않는 열쇠      (7층 클라비스 → 어느 층이든 직원용 건물)
 *  noname 내 이름이 아니었다  (11층 무명의 기록관 · 지옥 열두 번 → 환생 144번) 생을 넘어 이어진다 · 한 번만
 *  kwonsa 한 권사의 성공 가도 (서울 옛 동네 → 가게 사장 일곱 → 전화)
 *  bread  훔친 빵             (14층 두미 → 싸우는 영혼 열둘)
 *  debt   빚을 받아라         (회당 헌금 100만 닢 → 오르멧 → 12층 하르덴)
 *  report 감시 보고서         (천국 열두 번 → 노을에게 전화)               한 번만
 *  egg    계란을 얻자         (천국 세 번 → 놀이공원의 업이와 난이 → 섬의 암탉 모이)
 *  pill   버릴 수 없는 것     (15층 황혼을 열두 번 → 천국의 쓰레기장)
 *  zero   번호표 0번          (천국 두 번 → 지붕 빌딩의 민원인)             한 번만
 *  busenv 차장의 부탁        (312차 바바오요 버스차장 → 버스 세 대 → 수금원 → 채워 넣거나 / 그게 전부라고)
 *  sacks  떠내려간 자루      (312차 수상가옥 목수 → 강변의 물결 넷 → 알리거나 / 열어 보거나)
 *  shoe   짝 잃은 신발        (319차 두바이 신발장 지기 → 남의 신발을 신은 인부 → 새 신발값 / 빼앗는다 / 돌려보내고 7일 뒤 답장)
 *  pearl  마지막 진주         (319차 진주잡이의 아들 → 늙은 아버지 → 수상택시 선장 → 먼 바다의 섬 → 유리병)
 *  letter 다음 생에          (332차 9층 템포 → 천국 사무국 · 황색날개 · 노을 → 하루 뒤 전화 → 템포 → 16층 모라)  생을 넘어 이어진다 · 한 번만
 *  faith  천국을 믿을 건가요?  (337차 거리의 여성전도사 → 종교시설의 종교지도자 → 문 앞의 전도사 → 멈춘 화면 · 뒷이야기: 서울 집의 교실 회상, 16층 계단 앞)  한 번만
 *  chop   두 개의 나무 젓가락 끝 맞추기 (337차 영격 50 · 빈 유내 미용실의 가위 → 천국의 노을 → 다시 태어난 뒤 미용실의 회상)  생을 넘어 이어진다 · 한 번만
 *  dica   성실한 어부의 통조림 (311차 바바오요 강변 → 다른 나라의 식당 → 버리거나 / 알리거나 → 검은 장부회)
 */
import type { Lang } from './i18n.ts';
import { X311 } from './i311.ts'; // 311차 바바오요의 할 일
import { X312 } from './i312.ts'; // 312차 버스차장 · 수상가옥 목수
import { X342G } from './i342g.ts'; // 342차 천국의 마늘밥
import { X332 } from './i332.ts'; // 332차 템포의 편지
import { X337 } from './i337.ts'; // 337차 여성전도사 · 피 묻은 가위
import { X319Q } from './i319q.ts'; // 319차 두바이의 신발 · 진주

export const QIDS = ['book', 'paper', 'collar', 'key', 'noname', 'kwonsa', 'bread', 'debt', 'report', 'egg', 'pill', 'zero', 'dica', 'busenv', 'sacks', 'shoe', 'pearl', 'letter', 'faith', 'chop', 'garlic'] as const; // 311차 성실한 어부
export type QId = typeof QIDS[number];
export type QWorld = 'real' | 'hell' | 'heaven';
/** 진행 중인 할 일 하나 — s 단계 · d 그 일만의 값 */
export interface QEntry { at: number; s: number; d?: Record<string, number | string | number[] | string[]> }
export interface Q308 {
  on?: Partial<Record<QId, QEntry>>;
  /** 끝낸 때 (이번 생) · 평생 한 번뿐인 것 */
  done?: Partial<Record<QId, number>>; ever?: Partial<Record<QId, number>>;
  /** 만남 수 · 자잘한 표시 (생마다 지운다) */
  n?: Record<string, number>;
  /** 332차: 다시 태어나도 남는 표시 (모라가 쓰러진 때 · 템포에게 어떻게 말했나 …) */ k?: Record<string, number>;
}
/** 다시 태어나도 남는 일 · 평생 한 번뿐인 일 */
export const Q_KEEP = new Set<QId>(['noname', 'letter', 'chop', 'garlic']); // 332차 다음 생에: 천국과 지옥을 오가야 한다
export const Q_ONCE = new Set<QId>(['book', 'collar', 'noname', 'report', 'zero', 'letter', 'faith', 'chop', 'garlic']);
/** 레벨에 견준 경험치 (다음 레벨까지 필요한 양의 몫) */
export const Q_EXP = { garlic: 0.33 /* 342차 */, key: 0.05 /* 342차 */, book: 0.1, collar: 0, noname: 0.3, lion: 0.15, bread: 0.09, debt: 0.1, reportYes: 0.2, reportNo: 0.1, egg: 0.1, pill: 0.12, zero: 0.15, dicaDrop: 0.1, dicaTell: 0.01, busenv: 0.01, sackTell: 0.03, sackOpen: 0.05, shoe: 0.05, pearl: 0.2, letter: 0.25, faith: 0.5, chop: 0.25 } as const;

/** 미래에서 온 남자: 현실 시간 두 시간(윤회력 하루)마다 한 도시의 한 구역에서만 — 모두에게 같다 */
export const FUT_SLOT = 2 * 3600e3;
export function futureSpot(zones: readonly string[], now = Date.now()): string {
  const s = Math.floor(now / FUT_SLOT); let h = Math.imul(s ^ 0x5bd1e995, 0x9e3779b1) >>> 0; h ^= h >>> 15; h = Math.imul(h, 0x85ebca6b) >>> 0; h ^= h >>> 13;
  return zones[(h >>> 0) % Math.max(1, zones.length)];
}

export interface QText {
  /** 할 일의 이름 · 단계마다 적힌 것 · 어느 세계의 일인가 */
  title: Record<QId, string>; step: Record<QId, string[]>;
  exp: string;
  item: Record<string, string>; note: Record<string, string>;
  // 1 예약장부
  custName: string; custSay: string[]; apronQ: string; apron: [who: 0 | 1, line: string][]; apronFind: string; apronMock: string;
  goatEat: string; goatTake: string; goatLeave: string; goatGot: string; page: string; pageDone: string;
  // 2 내일 신문
  futName: string; futLook: string; fut: [string, string][]; futLast: string; futYes: string; futSure: string;
  papGive: string; papOk: [string, string]; papLate: [string, string]; papRead: string; papAsk: string; papAskYes: string; papAskNo: string; futNo: string; futNoQ: string; papPay: string;
  // 3 목걸이
  lukaLost: string; lukaWhat: string; lukaDesc: string; lukaYes: string; lukaNo: string; lukaGive: string; lukaWait: string; lukaBack: string[]; lukaBtn: string; petName: string; petLook: string; petAsk: string; petCatch: string; petLeave: string; petGot: string; petFled: string; liftName: string; liftNo: string; liftHere: string; liftCome: string;
  // 4 열쇠
  keyQ: string; keyGive: string[]; keyYes: string; keyNo: string; keyWait: string; keyUse: string; keyTurn: string; keyChase: string[]; keyDebt: string; keyPay: string; keyRefuse: string; keyBlock: string; keyPaid: string; keyPoor: string;
  // 5 이름
  nameQ: string; name1: string[]; name2: string; nameWait: string; nameMe: string; nameEnd: string;
  // 6 한 권사
  kwAsk: string[]; kwYes: string; kwNo: string; kwOk: string; kwRefuse: string; kwBusy: string; evBtn: string; evSay: string[]; evOk: string[]; evNo: string[]; evCount: string; evAll: string; evAgain: string;
  kwCall: string; kwThanks: string; kwTake: string; kwTakeHit: string; kwGot: string; kwBless: string; kwPray: string; kwLaugh: string[]; lion: string; lionSay: string[]; kwFlee: string; kwCurse: string; kwAfter: string[]; kwDone: string[]; giftBtn: string; giftNoeul: Record<'qchoco' | 'qcandy', string>; giftYw: Record<'qchoco' | 'qcandy', string>;
  // 7 빵
  dumiAsk: string; dumiYes: string; dumiNo: string; dumiGive: string; breadGive: string; breadEat: string[]; breadN: string; breadAgain: string; dumiBtn: string; dumiMore: string; dumiEnd: string;
  // 8 빚
  omHi: string[]; omOrder: string; omYes: string; omNo: string; omTake: string; omThreat: string; pasBlock: string[]; pasTell: string; pasTold: string; hdBtn: string; hd1: string; hdMe: string; hd2: string; hdPower: string; hdLaw: string; hdGive: string; hdCall: string; hdJudge: string; omBack: string; omReturn: string; omLie: string; omThanks: string; omLied: string; omCutNote: string; omHelp: string;
  // 9 보고서
  noeulHi: string[]; rep: string[]; yes: string; no: string; repYes: string; repNo: string; repMoney: string; repNotes: string;
  // 10 계란
  twinAsk: string[]; eggYes: string; eggNo: string; eggCatch: string; eggGot: string; eggHold: string; eggWait: string; eggBack: string[]; eggWhine: string[]; twinWhine: string[]; stall: string;
  // 11 알약
  duskPill: string[]; pillTake: string; pillGot: string; pillAsk: string; pillEat: string; pillKeep: string; dumpAsk: string; dumpYes: string; dumpNo: string; dumpDrop: string; pillGone: string; sickName: string; sickDesc: string; waterOpen: string;
  // 12 번호표
  zName: string; zSigh: string; z: [who: 0 | 1, line: string][]; zPick: string; zOffer: string; zGive: string; zThanks: string; zTurn: [who: 0 | 1, line: string][]; zClerk: string; zNoTicket: string;
}

const ko: QText = {
  title: { garlic: X342G.ko.title, faith: X337.ko.faith.title, chop: X337.ko.chop.title, letter: X332.ko.title, shoe: X319Q.ko.title.shoe, pearl: X319Q.ko.title.pearl, busenv: X312.ko.env.title, sacks: X312.ko.sack.title, dica: X311.ko.dica.title, book: '잃어버린 예약장부', paper: '내일 신문', collar: '애완동물 목걸이', key: '맞지 않는 열쇠', noname: '이름을 찾자', kwonsa: '한 권사의 성공 가도', bread: '훔친 빵', debt: '빚을 받아라', report: '감시 보고서', egg: '계란을 얻자', pill: '버릴 수 없는 것', zero: '번호표 0번' },
  step: { garlic: X342G.ko.step, faith: X337.ko.faith.step, chop: X337.ko.chop.step, letter: X332.ko.step, shoe: X319Q.ko.step.shoe, pearl: X319Q.ko.step.pearl, busenv: X312.ko.env.step, sacks: X312.ko.sack.step, dica: X311.ko.dica.step,
    book: ['미용사가 예약장부를 찾고 있다. 오래전에 내 이름을 적었던 것 같다. 장부는 이 세상에 없는지도 모른다.', '찢어진 예약장부를 얻었다. 소지품에서 읽어 볼 수 있다.'],
    paper: ['미래에서 온 남자의 신문봉투를 「{name}」에 전한다. 내일이 가기 전까지. 열어 보지는 말 것. ({zone})'],
    collar: ['루카가 짐승을 찾는다. 날개가 달렸고 꼬리가 길다. 지옥 1층 들판에서 본 사람이 있다고 한다.', '짐승을 찾았다. 8층의 루카에게 데려다준다.'],
    key: ['클라비스가 맞는 문을 모르는 열쇠를 주었다. 지옥 어딘가에 맞는 문이 있다. 가까이 가면 열쇠가 먼저 알아볼 것 같다.', '열쇠를 썼다. 7층의 클라비스가 기다린다.'],
    noname: ['11층의 기록관은 내 이름이 적혀 있지 않다고 했다. 이름을 찾아 돌아간다. 얼마나 오래 걸릴지는 모른다.'],
    kwonsa: ['한 권사에게 신도 일곱을 찾아 준다. 가게를 운영하는 사장이어야 한다. ({n}/7)', '전도 완료. 한 권사에게 전화한다.'],
    bread: ['싸우는 영혼 열둘에게 반쪽 빵을 나눠 준다. 이 층에 모자라면 다른 층에도 있다. ({n}/12)', '빵을 다 나눴다. 14층의 두미에게 돌아간다.'],
    debt: ['오르멧의 지시. 12층의 법관 하르덴에게서 빚 100억 노전을 받아 온다.', '100억 노전이 든 자루. 어느 층이든 마을에 들어서면 오르멧이 온다.'],
    report: [''],
    egg: ['업이와 난이의 계란이 떨어졌다. 구름 위 오두막의 암탉 모이가 품고 있을지도 모른다.', '계란 두 개를 얻었다. 놀이공원 앞의 쌍둥이에게 돌아간다.'],
    pill: ['황혼이 하얀 알약을 맡겼다. 버릴 수도 팔 수도 없다. 소지품에 있다.'],
    zero: ['민원인의 번호표는 0번이다. 번호표 기계에서 새 번호표를 뽑아 준다.', '새 번호표를 뽑았다. 민원인에게 준다.'],
  },
  exp: '경험치 {p}%를 얻었다.',
  item: { ...X319Q.ko.item, qcard: X337.ko.faith.item, qsciss: X337.ko.chop.item, qletter: X332.ko.item, qbulg: X311.ko.bullet.gold, qbuls: X311.ko.bullet.silver, qdica: X311.ko.dica.item, qbusenv: X312.ko.env.item, qtsack: X312.ko.sack.item, qpage: '찢어진 예약장부', qpaper: '신문봉투', qcollar: '애완동물 목걸이', qpet: '날개 달린 짐승', qlift1: '지옥엘리베이터 1층 이동권', qkey: '맞지 않는 열쇠', qchoco: '초코파이', qcandy: '사탕봉지', qhalf: '반쪽 빵', qsack: '노전 100억 자루', qegg: '모이의 계란', qpill: '하얀 알약', qwater: '18.9kg 생수통' },
  note: { ...X319Q.ko.note, qcard: X337.ko.faith.note, qsciss: X337.ko.chop.note, qletter: X332.ko.note, qbulg: X311.ko.bullet.noteGold, qbuls: X311.ko.bullet.noteSilver, qdica: X311.ko.dica.note, qbusenv: X312.ko.env.note, qtsack: X312.ko.sack.note, qpage: '염소 침이 묻었다. 글자는 남아 있다.', qpaper: '봉해져 있다. 내일 날짜가 찍혔다.', qcollar: '작다. 방울이 하나 떨어졌다.', qpet: '품에서 꼬리가 삐져나온다. 자는 척한다.', qlift1: '한 번 쓴다. 다시 태어나면 사라진다.', qkey: '맞는 문을 모르는 열쇠.', qchoco: '팔 수도 버릴 수도 없다. 받는 사람이 있을지 모른다.', qcandy: '팔 수도 버릴 수도 없다. 받는 사람이 있을지 모른다.', qhalf: '두미가 맡긴 빵. 싸우는 영혼에게.', qsack: '진짜 돈인지 세어 볼 수가 없다.', qegg: '따뜻하다.', qpill: '아무 냄새도 나지 않는다.', qwater: '열면 생수 90개가 된다.' },
  custName: '거울 앞의 손님', custSay: ['움직이면 안 돼요. 귀가 걱정돼서요.', '끝만 다듬어 달라고 했는데 원장님 표정이 진지해요.', '여기 원래 다른 분이 하지 않았어요? 저도 가물가물해요.', '거울로 보니까 뒤에 서 계신 게 다 보여요.'],
  apronQ: '앞치마',
  apron: [[0, '아주머니 앞치마. 어디서 봤던 것 같아요.'], [1, '이거요? 이전에 오신 적 있어요?'], [0, '확실하지 않아요.'], [1, '오늘은요? 예약하셨어요?'], [0, '오래전에 했던 것 같은데, 안 왔던 것 같아요.'], [1, '노쇼예요? 예약장부가 어디 갔더라?']],
  apronFind: '예약장부가 어디 갔지?', apronMock: '이발은 안 하고 왔다 갔다만 하세요?',
  goatEat: '염소가 무언가 먹고 있다.', goatTake: '빼앗기', goatLeave: '놔두기', goatGot: '염소의 입에서 종이를 빼앗았다. 찢어진 예약장부다.',
  page: '날짜는 적혀 있지 않다. 오후 2시다. 예약자 명은 병신.', pageDone: '기억이 완료됐다.',
  futName: '미래에서 온 남자', futLook: '코트에서 아직 오지 않은 계절의 냄새가 난다.',
  fut: [['하겠습니다.', '당신은 이 신문봉투를 배달할 건가요?'], ['네.', '당신은 이 신문봉투를 열지 않아야 합니다.'], ['네.', '내 구독자에게 배송.']],
  futYes: '하겠습니다.', futSure: '네.', futLast: '네',
  papGive: '신문봉투를 건넨다', papOk: ['눈을 부릅뜨고 신문을 읽는다.', '…내일 비가 오는군. 셔터를 일찍 내려야겠어.'], papLate: ['날짜가 이미 지났잖아요?', '화를 내며 신문을 구긴다.'], papPay: '신문값 {p}. 거스름돈은 없었다.',
  papAsk: '봉투를 열어 볼까?', papAskYes: '열어 본다', papAskNo: '그대로 둔다', papRead: '당신은 신문을 배달하지 않고 읽을 거예요. 그럴 줄 알고 바꿔치기했습니다.',
  futNo: '아니요.', futNoQ: '당신은 미래에서 왔나요?',
  lukaLost: '짐승 하나가 없어졌어. 우리 문은 잠겨 있었는데. …이 목걸이만 남았어.', lukaWhat: '어떤 동물인가요?', lukaDesc: '날개가 달렸고 꼬리가 길어. 겁이 많아. 찾아 주면 사례할게.', lukaYes: '찾아볼게요', lukaNo: '지금은 어려워요', lukaGive: '이걸 가져가. 냄새를 알아볼 거야. 위로 도망쳤을 거야. 겁먹은 짐승은 늘 위로 가.', lukaWait: '사람한테는 안 부탁해. …너한테는 한 거고.', lukaBtn: '짐승을 돌려준다', lukaBack: ['…왔구나. 어디 갔었어. 어디 갔었어.', '사람은 배신하지만 짐승은 길을 잃을 뿐이야. 고마워. 이건 내가 안 쓰는 거야.'],
  petName: '날개 달린 짐승', petLook: '강아지처럼 생겼는데 날개가 있고 꼬리가 제 몸보다 길다. 눈이 마주치면 앉는다.', petAsk: '짐승이 목걸이 냄새를 맡더니 가만히 앉았다.', petCatch: '포획한다', petLeave: '놔둔다', petGot: '짐승을 품에 넣었다. 심장이 아주 빨리 뛴다.', petFled: '짐승이 놀라 달아났다.',
  liftName: '지옥엘리베이터 1층 이동권', liftNo: '지금은 쓸 수 없다.', liftHere: '이미 1층이다.', liftCome: '이동권을 찢었다. 위에서 쇠줄 소리가 내려온다.',
  keyQ: '맞지 않는 열쇠', keyGive: ['그 말을 꺼내는 사람은 오랜만이네. 있지. 평생 깎은 열쇠 중에 딱 하나.', '맞는 문이 없어. 섬의 문은 다 넣어 봤어. 어딘가엔 있겠지. 열쇠는 문보다 먼저 생기지 않거든. 찾아봐.'], keyYes: '찾아볼게요', keyNo: '됐어요', keyWait: '아직 못 찾았지? 급할 것 없어. 문은 도망가지 않아. 열쇠가 도망가지.', keyUse: '맞지 않는 열쇠를 넣어 본다', keyTurn: '열쇠가 돌아갔다. 직원용 문이 열리고, 열쇠는 자물쇠 안에서 부러졌다.', keyChase: ['누가 직원 문을 열었어!', '그 열쇠, 어디서 났지?', '내려간다고 못 잡을 줄 알았나.'],
  keyDebt: '열쇠를 썼군. 소리로 알아. 찾아 달라고 했지 쓰라고는 안 했어. 70,000닢이야.', keyPay: '70,000닢을 낸다', keyRefuse: '못 낸다', keyBlock: '그럼 거래는 끝이야. 낼 때까지 아무것도 안 팔아.', keyPaid: '셈이 맞았어. …그래서, 어느 문이었어? 아니, 말하지 마. 모르는 게 하나쯤은 있어야지.', keyPoor: '세어 봐. 모자라.',
  nameQ: '이름', name1: ['네 자리를 찾고 있다. …없다.', '장부에 줄은 있다. 너의 죽음도, 층도, 날짜도 있다. 이름이 적혀 있지 않다.', '기록하려면 이름이 있어야 한다. 가져오너라. 나는 여기 있다. 나는 늘 여기 있다.'], nameWait: '아직 비어 있다. 네 이름을 가져오너라.', name2: '이름을 찾았는가.', nameMe: '이름이 너무 많아서 어느 것이 진짜 이름인지 모르겠어요.', nameEnd: '너는 나와 같구나. 이름이 없다.',
  kwAsk: ['또 만났네요. 이것도 다 뜻이 있어요. 가만 보니 말을 참 잘하게 생겼어.', '교회 신도 일곱 명만 찾아 줘요. 아무나는 안 되고, 가게를 운영하는 사장이어야 해요. 큰 보상을 할게요. 크신 분이 보고 계시니까.'], kwYes: '해 볼게요', kwNo: '사양할게요', kwOk: '역시. 자, 내 번호. 일곱 명 채우면 전화해요. 여섯은 안 돼요.', kwRefuse: '…괜찮아요. 문은 늘 열려 있어요. 닫히는 날도 있지만.', kwBusy: '일곱 명이에요. 세고 있어요. 나 말고도 세는 분이 계시고.',
  evBtn: '전도하기', evSay: ['사장님, 혹시 일요일에 시간 있으세요?', '장사가 잘되는 건 누가 도와서라고 생각하세요?', '커피도 주고 의자도 푹신해요. 한번 와 보세요.', '사장님은 이미 믿고 계세요. 뭘 믿는지만 정하시면 돼요.'],
  evOk: ['일요일이면… 어차피 손님도 없어. 갈게.', '밥 줘? 주면 간다.', '아내가 가라고 했던 데가 거긴가. 알았어.', '요즘 잠이 안 와서. 뭐라도 믿어 보지 뭐.', '십일조 말고 십오조는 안 받지? 그럼 됐어.'],
  evNo: ['난 매출만 믿어.', '저번에 온 사람도 그랬어. 정수기 팔더라.', '우리 집은 대대로 안 믿어. 그게 우리 집 종교야.', '손님 아니면 나가 줘.', '신이 있으면 월세가 이러겠어?'],
  evCount: '전도 {n}/7', evAll: '전도 완료. 한 권사에게 전화하면 된다.', evAgain: '이 사장에게는 이미 말해 봤다.',
  kwCall: '잠시 기다리세요. 그쪽으로 가겠습니다.', kwThanks: '수고했어요. 정말 일곱이네. 하늘에 쌓이는 거예요, 이런 건. 자, 큰 보상.', kwTake: '보상을 받는다', kwTakeHit: '보상을 받지만 공격한다', kwGot: '초코파이 1개와 사탕봉지 1개를 받았다.', kwBless: '달지요? 은혜는 원래 달아요. 이 썩을 만큼만.',
  kwPray: '주여! 이 손을 보소서! 보고만 계시지 마시고!', kwLaugh: ['이것이 신의 힘이다! 깔깔깔!', '봤어? 봤어? 내 뒤에 누가 있는지!', '무릎부터 꿇어! 그다음은 천천히 생각해!'], lion: '믿음의 사자', lionSay: ['믿음이 부족하다.', '무릎.', '회개는 망치 다음에.', '헌금함은 비어 있었다.', '우리는 부르면 온다.'], kwFlee: '복수할 거야! 새벽마다 네 이름을 부를 거야!', kwCurse: '호호호. 지옥에나 떨어져라. 문 앞까지 기도해 줄게.',
  kwAfter: ['지옥에 떨어질 얼굴이네.', '타락한 영혼. 냄새로 알아.', '배교자. 초코파이 값은 하늘에서 받을 거야.', '네 자리는 이미 아래에 예약됐어. 창가는 아니고.', '말 걸지 마. 옮아.'],
  kwDone: ['일곱 명 다 잘 나와요. 한 명은 졸지만.', '또 만났네요. 이것도 다 뜻이 있어요.'],
  giftBtn: '{item} 선물하기', giftNoeul: { qchoco: '…초코파이. 규정상 뇌물은 폐기다. (한 입 베어 문다) 폐기 중이다.', qcandy: '사탕 봉지째로? 나를 몇 살로 보는 거지. …두고 가.' }, giftYw: { qchoco: '저 주시는 거예요? 정말요? 반 나눠 먹어요. 아니, 이건 제가 다 먹을게요!', qcandy: '우와, 딸기맛만 먼저 빼 둘게요. 쌍둥이한테는 비밀이에요!' },
  dumiAsk: '빵꼬다리 말고 부탁 하나 하자. 이 골목 화덕에서 절반이 사라졌어. 내가 훔쳤지. 이제 돌려주려고. 싸우는 영혼 열둘한테 반쪽씩만 나눠 줘. 내가 주면 안 받아.', dumiYes: '나눠 줄게요', dumiNo: '직접 하세요', dumiGive: '열두 개야. 세지 않아도 돼. 이번엔 안 빼돌렸어.', breadGive: '반쪽 빵을 건넨다', breadEat: ['…빵이다. 진짜 빵이야.', '칼 좀 들어 줘. 두 손으로 먹을래.', '반쪽이네. 반쪽이면 됐어.', '씹는 법을 잊은 줄 알았는데.', '누가 보냈어? …아니, 됐다. 식기 전에.', '울면서 먹으면 짜. 짠 게 맞아.', '나중에 갚을게. 나중이 있으면.', '냄새만 맡고 있을게. 조금만 더.'], breadN: '반쪽 빵 {n}/12', breadAgain: '이 영혼은 이미 받았다.', dumiBtn: '빵을 다 나눠 줬다', dumiMore: '아직 남았지? 열둘이야. 모자라면 다른 층에도 굶는 놈은 많아.', dumiEnd: '굶주림보다 비참한 고통은 없어.',
  omHi: ['헌금 장부에 자네 이름이 굵게 적혔더군. 덕분에 지옥재정이 좋아지고 있다.', '칭찬이다. 드물게 하는 것이니 들어 두게.'], omOrder: '그러니 하나 더 하지. 12층의 법관 하르덴에게서 빚 100억 노전을 받아 오게.', omYes: '받아 오겠습니다', omNo: '거절합니다', omTake: '이자는 묻지 말게. 원금만으로 충분히 길다.', omThreat: '그런가. 그럼 자네는 영원히 환생하지 못한다. 값을 안 치르고 나가는 문은 이 아래에 없다.',
  pasBlock: ['환생 절차를 진행할 수 없습니다. 오르멧 님이 서류를 쥐고 계십니다.', '저는 이유를 묻지 않습니다. 그분은 값을 물으시고, 저는 도장을 찍습니다. 지금은 찍을 수 없습니다.'], pasTell: '오르멧의 지시를 따르겠다고 전해 달라', pasTold: '전했습니다. 서류가 돌아왔습니다. 12층의 하르덴 님께 가십시오. 환생은 그대로 진행하실 수 있습니다.',
  hdBtn: '빚 100억 노전을 상환하라', hd1: '나는 은행에서 빌렸다. 왜 너에게 갚아야 하지?', hdMe: '오르멧의 지시입니다.', hd2: '법은 은행에 갚으라 한다. 권력은 너에게 갚으라 한다. 어느 것을 따라야 하는가.', hdPower: '권력', hdLaw: '법', hdGive: '…그렇군. 법관이 이런 대답을 듣는 날도 있다. 가져가라. 100억 노전이다. 나는 판결문을 쓰겠다. 내 것부터.', hdCall: '(수화기를 든다) 감찰국. 오르멧을 기소하라. …그래. 그 오르멧이다.', hdJudge: '내가 군단장을 심판할 것이다.',
  omBack: '무겁지 않던가. 이리 주게.', omReturn: '돌려준다', omLie: '못 받았다고 거짓말한다', omThanks: '세지 않겠다. 자네가 세었을 테니. 심부름값이다.', omLied: '…그 자루는 내가 꿰맨 것이다.', omCutNote: '오르멧의 칼이 세 번 지나갔다.', omHelp: '기소장은 잘 받았다, 하르덴. 답은 칼로 하지.',
  noeulHi: ['…전화를 다 하는군. 마침 잘됐어. 요즘 황색날개의 행동이 마음에 들지 않는다.', '몇 가지 조사할 게 있다. 예, 아니오로만 답해.'],
  rep: ['황색날개는 다른 인간과 매우 친하게 지내는가?', '황색날개는 아무에게나 인사하고 수다를 떨며 다니는가?', '황색날개는 성적 정체성을 가진 듯이 행동하는가?', '황색날개는 사실 지옥의 군주를 섬기는가?', '황색날개는 지옥의 스파이인가?', '황색날개를 지옥에 팔아버릴까?'],
  yes: '예', no: '아니오', repYes: '협조에 감사한다. 솔직한 인간이군. 섭섭하지 않게 보냈다.', repNo: '협조에 감사한다. …의리가 있군. 값은 그만큼이다.', repMoney: '{city} 계좌에 입금 — {p}', repNotes: '지옥 계좌에 입금 — {n}닢',
  twinAsk: ['업이: 오믈렛 팔아요! 봉사예요! 공짜는 아니에요!', '난이: 근데 계란이 없어. 아까 떨어졌어. 업이가 떨어뜨렸어.', '업이: 모이가 품고 있을 거야. 집에 있는 암탉 모이! 얻어다 줘!'], eggYes: '얻어 올게', eggNo: '지금은 바빠', eggCatch: '암탉을 안아 올린다', eggGot: '품에 숨겨진 계란 2개를 얻었다. 모이는 모르는 척한다.', eggHold: '모이가 손등을 쪼았다.', eggWait: '난이: 계란은? 손님 울어. 업이가 울렸어.', eggBack: ['업이: 두 개다! 하나는 연습용!', '난이: 연습은 어제도 했잖아. 백 년 했잖아.'], eggWhine: ['업이: 아 지겨워. 저어도 저어도 노래. 다 노래.', '난이: 팔 아파. 팔이 없어졌으면 좋겠어. 그럼 안 저어도 되잖아.', '업이: 환생하고 싶다. 환생하면 숙제만 하면 되잖아.', '난이: 이번엔 내가 먼저 태어날래. 네가 자꾸 발로 찼어.'], twinWhine: ['업이: 지겨워.', '난이: 힘들어.', '업이: 환생하고 싶다.', '난이: 오믈렛 냄새가 꿈에도 나.', '업이: 봉사 점수 몇 점 남았어?', '난이: 천국인데 왜 일해?'], stall: '업이와 난이의 오믈렛',
  duskPill: ['또 오셨네요. 열두 번째예요. 세고 있었어요.', '버릴 수가 없는 물건이에요. 나 대신 버려 주실래요?'], pillTake: '받는다', pillGot: '하얀 알약을 받았다.', pillAsk: '하얀 알약이다. 버려지지도, 팔리지도 않는다.', pillEat: '먹는다', pillKeep: '먹지 않는다',
  sickName: '질병', sickDesc: '버리지 못한 것이 몸 안에 남았다. 해열 탕약을 마시거나 윤회력 하루가 지나면 낫는다.', dumpAsk: '버릴 게 있나요?', dumpYes: '네', dumpNo: '아니오', dumpDrop: '가방에서 알약이 빛났다. 더미 위에 놓자 소리 없이 꺼졌다.', pillGone: '알약은 사라졌다.', waterOpen: '생수통을 열었다. 생수 90개가 됐다.',
  zName: '슬픈 민원인', zSigh: '하아…', z: [[1, '500년째 찾아오고 있어요. 그런데 아직 민원 천사와 대화를 못 했어요.'], [0, '왜 항의하지 않으세요?'], [1, '모두가 차례를 기다리라고 말해요.'], [0, '번호표를 보여 주세요.'], [1, '0번이에요.'], [0, '번호표를 어디서 얻으셨어요?'], [1, '예전에 노을 님이 주셨어요. 특별한 번호라고 하셨어요.']], zPick: '번호표 기계가 저기 있다. 새로 뽑아 주자.', zOffer: '제 번호표를 드릴게요.', zGive: '번호표를 준다', zThanks: '…숫자가 있네요. 0이 아닌 숫자요. 감사합니다. 감사합니다.', zTurn: [[0, '저는 여기서 1000년을 있었어요. 2층으로 날아갈 거예요.'], [1, '통행국으로 가세요.'], [0, '감사합니다.']], zClerk: '민원 천사', zNoTicket: '아직 0번이에요. 괜찮아요. 익숙해요.',
};
const th: QText = {
  title: { garlic: X342G.th.title, faith: X337.th.faith.title, chop: X337.th.chop.title, letter: X332.th.title, shoe: X319Q.th.title.shoe, pearl: X319Q.th.title.pearl, busenv: X312.th.env.title, sacks: X312.th.sack.title, dica: X311.th.dica.title, book: 'สมุดจองที่หายไป', paper: 'หนังสือพิมพ์พรุ่งนี้', collar: 'ปลอกคอสัตว์เลี้ยง', key: 'กุญแจที่ไม่เข้ากับอะไร', noname: 'ตามหาชื่อ', kwonsa: 'เส้นทางรุ่งโรจน์ของผู้อาวุโสฮัน', bread: 'ขนมปังที่ถูกขโมย', debt: 'ไปทวงหนี้', report: 'รายงานการสอดส่อง', egg: 'หาไข่', pill: 'ของที่ทิ้งไม่ได้', zero: 'บัตรคิวเลข 0' },
  step: { garlic: X342G.th.step, faith: X337.th.faith.step, chop: X337.th.chop.step, letter: X332.th.step, shoe: X319Q.th.step.shoe, pearl: X319Q.th.step.pearl, busenv: X312.th.env.step, sacks: X312.th.sack.step, dica: X311.th.dica.step,
    book: ['ช่างทำผมกำลังหาสมุดจอง เหมือนนานมาแล้วฉันเคยลงชื่อไว้ สมุดเล่มนั้นอาจไม่ได้อยู่ในโลกนี้', 'ได้สมุดจองที่ขาดมาแล้ว เปิดอ่านได้จากสัมภาระ'],
    paper: ['เอาซองหนังสือพิมพ์ของชายที่มาจากอนาคตไปให้ “{name}” ก่อนพรุ่งนี้จะผ่านไป ห้ามเปิดดู ({zone})'],
    collar: ['ลูก้าตามหาสัตว์ตัวหนึ่ง มีปีกและหางยาว มีคนเห็นที่ทุ่งนรกชั้น 1', 'เจอสัตว์แล้ว พากลับไปหาลูก้าที่ชั้น 8'],
    key: ['คลาวิสให้กุญแจที่ไม่รู้ว่าเข้ากับประตูไหน มีประตูที่เข้ากันอยู่ที่ไหนสักแห่งในนรก ถ้าเข้าไปใกล้ กุญแจคงรู้ก่อนเรา', 'ใช้กุญแจไปแล้ว คลาวิสที่ชั้น 7 กำลังรอ'],
    noname: ['ผู้บันทึกที่ชั้น 11 บอกว่าไม่มีชื่อฉันเขียนไว้ ต้องหาชื่อแล้วกลับไป ไม่รู้ว่าจะนานแค่ไหน'],
    kwonsa: ['หาสมาชิกโบสถ์เจ็ดคนให้ผู้อาวุโสฮัน ต้องเป็นเจ้าของร้าน ({n}/7)', 'ชวนครบแล้ว โทรหาผู้อาวุโสฮัน'],
    bread: ['แบ่งขนมปังครึ่งก้อนให้วิญญาณนักสู้สิบสองคน ถ้าชั้นนี้ไม่พอ ชั้นอื่นก็มี ({n}/12)', 'แจกขนมปังหมดแล้ว กลับไปหาดูมีที่ชั้น 14'],
    debt: ['คำสั่งของออร์เมต ไปรับหนี้หนึ่งหมื่นล้านโอบอลจากตุลาการฮาร์เดนที่ชั้น 12', 'ถุงใส่หนึ่งหมื่นล้านโอบอล พอเข้าหมู่บ้าน ออร์เมตจะมา'],
    report: [''],
    egg: ['ไข่ของออบีกับนานีหมดแล้ว แม่ไก่โมอีที่กระท่อมเหนือเมฆอาจกกไว้อยู่', 'ได้ไข่สองฟองแล้ว กลับไปหาฝาแฝดหน้าสวนสนุก'],
    pill: ['ฮวังฮนฝากยาเม็ดสีขาวไว้ ทิ้งก็ไม่ได้ ขายก็ไม่ได้ อยู่ในสัมภาระ'],
    zero: ['บัตรคิวของผู้มาติดต่อเป็นเลข 0 ไปกดบัตรใบใหม่จากเครื่องให้เขา', 'กดบัตรใบใหม่แล้ว เอาไปให้ผู้มาติดต่อ'],
  },
  exp: 'ได้ค่าประสบการณ์ {p}%',
  item: { ...X319Q.th.item, qcard: X337.th.faith.item, qsciss: X337.th.chop.item, qletter: X332.th.item, qbulg: X311.th.bullet.gold, qbuls: X311.th.bullet.silver, qdica: X311.th.dica.item, qbusenv: X312.th.env.item, qtsack: X312.th.sack.item, qpage: 'สมุดจองที่ขาด', qpaper: 'ซองหนังสือพิมพ์', qcollar: 'ปลอกคอสัตว์เลี้ยง', qpet: 'สัตว์มีปีก', qlift1: 'ตั๋วลิฟต์นรกไปชั้น 1', qkey: 'กุญแจที่ไม่เข้ากับอะไร', qchoco: 'ช็อกโกพาย', qcandy: 'ถุงลูกอม', qhalf: 'ขนมปังครึ่งก้อน', qsack: 'ถุงหนึ่งหมื่นล้านโอบอล', qegg: 'ไข่ของโมอี', qpill: 'ยาเม็ดสีขาว', qwater: 'ถังน้ำดื่ม 18.9 กก.' },
  note: { ...X319Q.th.note, qcard: X337.th.faith.note, qsciss: X337.th.chop.note, qletter: X332.th.note, qbulg: X311.th.bullet.noteGold, qbuls: X311.th.bullet.noteSilver, qdica: X311.th.dica.note, qbusenv: X312.th.env.note, qtsack: X312.th.sack.note, qpage: 'เปื้อนน้ำลายแพะ แต่ตัวหนังสือยังอยู่', qpaper: 'ปิดผนึกไว้ ประทับวันที่ของพรุ่งนี้', qcollar: 'เล็ก กระดิ่งหลุดไปหนึ่งลูก', qpet: 'หางโผล่ออกมาจากอ้อมแขน แกล้งหลับอยู่', qlift1: 'ใช้ได้ครั้งเดียว เกิดใหม่แล้วจะหายไป', qkey: 'กุญแจที่ไม่รู้ว่าเข้ากับประตูไหน', qchoco: 'ขายไม่ได้ ทิ้งไม่ได้ อาจมีคนรับไว้', qcandy: 'ขายไม่ได้ ทิ้งไม่ได้ อาจมีคนรับไว้', qhalf: 'ขนมปังที่ดูมีฝากไว้ ให้วิญญาณนักสู้', qsack: 'นับไม่ไหวว่าเป็นเงินจริงหรือเปล่า', qegg: 'ยังอุ่นอยู่', qpill: 'ไม่มีกลิ่นอะไรเลย', qwater: 'เปิดแล้วจะได้น้ำดื่ม 90 ขวด' },
  custName: 'ลูกค้าหน้ากระจก', custSay: ['ขยับไม่ได้ค่ะ เป็นห่วงหู', 'บอกว่าเล็มปลายนิดเดียว แต่หน้าช่างจริงจังมาก', 'เมื่อก่อนคนทำไม่ใช่คนนี้หรือเปล่าคะ ฉันก็จำไม่ค่อยได้', 'เห็นในกระจกหมดนะคะว่ายืนอยู่ข้างหลัง'],
  apronQ: 'ผ้ากันเปื้อน',
  apron: [[0, 'ผ้ากันเปื้อนของคุณป้า เหมือนเคยเห็นที่ไหน'], [1, 'อันนี้เหรอ เคยมาที่นี่มาก่อนหรือเปล่าคะ'], [0, 'ไม่แน่ใจครับ'], [1, 'แล้ววันนี้ล่ะ จองไว้ไหม'], [0, 'เหมือนจะจองไว้นานมากแล้ว แต่คงไม่ได้มา'], [1, 'จองแล้วไม่มาเหรอ สมุดจองไปไหนแล้วนะ']],
  apronFind: 'สมุดจองหายไปไหนนะ', apronMock: 'ไม่ตัดผม แต่เดินเข้าเดินออกอย่างเดียวเลยเหรอคะ',
  goatEat: 'แพะกำลังกินอะไรบางอย่าง', goatTake: 'แย่งมา', goatLeave: 'ปล่อยไว้', goatGot: 'แย่งกระดาษจากปากแพะมาได้ เป็นสมุดจองที่ขาด',
  page: 'ไม่ได้เขียนวันที่ไว้ บ่ายสองโมง ชื่อผู้จอง: ไอ้งั่ง', pageDone: 'ความทรงจำครบถ้วนแล้ว',
  futName: 'ชายที่มาจากอนาคต', futLook: 'เสื้อโค้ตมีกลิ่นของฤดูกาลที่ยังมาไม่ถึง',
  fut: [['ครับ ผมจะทำ', 'คุณจะช่วยส่งซองหนังสือพิมพ์นี้ไหม'], ['ครับ', 'คุณต้องไม่เปิดซองนี้'], ['ครับ', 'ส่งให้สมาชิกของผม']],
  futYes: 'ครับ ผมจะทำ', futSure: 'ครับ', futLast: 'ครับ',
  papGive: 'ยื่นซองหนังสือพิมพ์ให้', papOk: ['เบิกตากว้างอ่านหนังสือพิมพ์', '…พรุ่งนี้ฝนตกสินะ ต้องปิดร้านเร็วหน่อย'], papLate: ['วันที่มันผ่านไปแล้วนี่', 'ขยำหนังสือพิมพ์ด้วยความโมโห'], papPay: 'ได้ค่าหนังสือพิมพ์ {p}',
  papAsk: 'จะเปิดซองดูไหม', papAskYes: 'เปิดดู', papAskNo: 'เก็บไว้อย่างเดิม', papRead: 'คุณจะไม่ส่งหนังสือพิมพ์ แต่จะอ่านมัน ผมรู้อยู่แล้วเลยสลับไว้ให้',
  futNo: 'ไม่ครับ', futNoQ: 'คุณมาจากอนาคตหรือเปล่า',
  lukaLost: 'สัตว์หายไปตัวหนึ่ง ทั้งที่กรงล็อกอยู่ …เหลือแค่ปลอกคอนี่', lukaWhat: 'เป็นสัตว์แบบไหน', lukaDesc: 'มีปีก หางยาว ขี้กลัว ถ้าหาเจอฉันมีของตอบแทน', lukaYes: 'จะลองหาดู', lukaNo: 'ตอนนี้ยังไม่ได้', lukaGive: 'เอานี่ไป มันจำกลิ่นได้ คงหนีขึ้นข้างบน สัตว์ที่กลัวจะขึ้นข้างบนเสมอ', lukaWait: 'ฉันไม่ขอร้องคนหรอก …แต่กับนายฉันขอแล้ว', lukaBtn: 'คืนสัตว์ให้', lukaBack: ['…มาแล้วเหรอ ไปไหนมา ไปไหนมา', 'คนทรยศ แต่สัตว์แค่หลงทาง ขอบใจนะ อันนี้ฉันไม่ได้ใช้'],
  petName: 'สัตว์มีปีก', petLook: 'หน้าตาเหมือนลูกหมา แต่มีปีก หางยาวกว่าตัว พอสบตาก็นั่งลง', petAsk: 'มันดมกลิ่นปลอกคอแล้วนั่งนิ่ง', petCatch: 'จับไว้', petLeave: 'ปล่อยไป', petGot: 'อุ้มมันไว้ในอ้อมแขน หัวใจเต้นเร็วมาก', petFled: 'มันตกใจแล้ววิ่งหนีไป',
  liftName: 'ตั๋วลิฟต์นรกไปชั้น 1', liftNo: 'ตอนนี้ใช้ไม่ได้', liftHere: 'อยู่ชั้น 1 แล้ว', liftCome: 'ฉีกตั๋วแล้ว เสียงสลิงเลื่อนลงมาจากข้างบน',
  keyQ: 'กุญแจที่ไม่เข้ากับอะไร', keyGive: ['ไม่ได้ยินใครพูดเรื่องนี้มานานแล้ว มีสิ กุญแจที่ฉันเจียรมาทั้งชีวิต มีอยู่ดอกเดียว', 'ไม่มีประตูที่เข้ากัน ลองกับทุกประตูบนเกาะแล้ว ที่ไหนสักแห่งคงมี กุญแจไม่เกิดก่อนประตูหรอก ไปหาดูสิ'], keyYes: 'จะลองหาดู', keyNo: 'ไม่เป็นไร', keyWait: 'ยังหาไม่เจอล่ะสิ ไม่ต้องรีบ ประตูไม่หนีไปไหน กุญแจต่างหากที่หนี', keyUse: 'ลองไขด้วยกุญแจที่ไม่เข้ากับอะไร', keyTurn: 'กุญแจหมุนแล้ว ประตูพนักงานเปิดออก ส่วนกุญแจหักคาแม่กุญแจ', keyChase: ['ใครเปิดประตูพนักงาน!', 'กุญแจนั่นได้มาจากไหน', 'คิดว่าลงมาแล้วจะจับไม่ได้เหรอ'],
  keyDebt: 'ใช้กุญแจไปแล้วสินะ ฟังเสียงก็รู้ ฉันบอกให้หา ไม่ได้บอกให้ใช้ 70,000 เหรียญ', keyPay: 'จ่าย 70,000 เหรียญ', keyRefuse: 'ไม่จ่าย', keyBlock: 'งั้นเลิกค้าขายกัน จนกว่าจะจ่าย ฉันไม่ขายอะไรให้ทั้งนั้น', keyPaid: 'ครบถ้วน …แล้วมันประตูไหนล่ะ ไม่ อย่าบอก คนเราต้องมีเรื่องที่ไม่รู้บ้าง', keyPoor: 'นับดูสิ ไม่พอ',
  nameQ: 'ชื่อ', name1: ['กำลังหาที่ของเจ้า …ไม่มี', 'ในบัญชีมีบรรทัดของเจ้า มีความตาย มีชั้น มีวันที่ แต่ไม่ได้เขียนชื่อไว้', 'จะบันทึกต้องมีชื่อ จงนำมา ข้าอยู่ที่นี่ ข้าอยู่ที่นี่เสมอ'], nameWait: 'ยังว่างอยู่ จงนำชื่อของเจ้ามา', name2: 'หาชื่อเจอแล้วหรือ', nameMe: 'มีชื่อมากเกินไป จนไม่รู้ว่าชื่อไหนคือชื่อจริง', nameEnd: 'เจ้าก็เหมือนข้า ไม่มีชื่อ',
  kwAsk: ['เจอกันอีกแล้ว เรื่องนี้ก็มีความหมายนะ ดู ๆ แล้วหน้าตาพูดเก่งทีเดียว', 'ช่วยหาสมาชิกโบสถ์ให้สักเจ็ดคนสิ ใครก็ได้ไม่ได้นะ ต้องเป็นเจ้าของร้าน จะตอบแทนอย่างงาม เพราะท่านผู้ยิ่งใหญ่กำลังมองอยู่'], kwYes: 'จะลองดู', kwNo: 'ขอผ่าน', kwOk: 'ว่าแล้วเชียว นี่เบอร์ฉัน ครบเจ็ดคนแล้วโทรมา หกคนไม่เอานะ', kwRefuse: '…ไม่เป็นไร ประตูเปิดอยู่เสมอ มีบางวันที่ปิดเหมือนกัน', kwBusy: 'เจ็ดคนนะ ฉันนับอยู่ แล้วก็มีอีกท่านหนึ่งที่นับอยู่ด้วย',
  evBtn: 'ชวนเข้าโบสถ์', evSay: ['เถ้าแก่ วันอาทิตย์ว่างไหมครับ', 'ค้าขายดีแบบนี้ คิดว่าใครช่วยอยู่ครับ', 'มีกาแฟให้ เก้าอี้ก็นุ่ม ลองมาดูสักครั้งสิครับ', 'เถ้าแก่เชื่ออยู่แล้วล่ะ เหลือแค่เลือกว่าเชื่ออะไร'],
  evOk: ['วันอาทิตย์เหรอ… ลูกค้าก็ไม่มีอยู่แล้ว ไปก็ได้', 'มีข้าวให้กินไหม ถ้ามีก็ไป', 'ที่เมียบอกให้ไปคือที่นั่นหรือเปล่า เออ ๆ', 'ช่วงนี้นอนไม่หลับ ลองเชื่ออะไรดูสักอย่างก็ดี', 'เก็บแค่สิบเปอร์เซ็นต์ใช่ไหม ไม่ใช่สิบห้านะ งั้นก็ได้'],
  evNo: ['ฉันเชื่อแต่ยอดขาย', 'คนก่อนก็พูดแบบนี้ สุดท้ายมาขายเครื่องกรองน้ำ', 'บ้านฉันไม่เชื่ออะไรมาหลายรุ่น นั่นแหละศาสนาของบ้านฉัน', 'ถ้าไม่ใช่ลูกค้าก็เชิญ', 'ถ้าพระเจ้ามีจริง ค่าเช่าจะเป็นแบบนี้เหรอ'],
  evCount: 'ชวนแล้ว {n}/7', evAll: 'ชวนครบแล้ว โทรหาผู้อาวุโสฮันได้เลย', evAgain: 'เคยคุยกับเจ้าของร้านนี้แล้ว',
  kwCall: 'กรุณารอสักครู่ ฉันจะไปหาเดี๋ยวนี้', kwThanks: 'เหนื่อยหน่อยนะ เจ็ดคนจริง ๆ ด้วย เรื่องแบบนี้สะสมไว้บนฟ้านะ เอ้า รางวัลใหญ่', kwTake: 'รับรางวัล', kwTakeHit: 'รับรางวัลแล้วทำร้าย', kwGot: 'ได้ช็อกโกพาย 1 ชิ้นกับถุงลูกอม 1 ถุง', kwBless: 'หวานใช่ไหม พระคุณก็หวานแบบนี้แหละ หวานจนฟันผุ',
  kwPray: 'พระองค์เจ้าข้า! ทอดพระเนตรมือนี้เถิด! อย่าแค่ทอดพระเนตรเฉย ๆ สิ!', kwLaugh: ['นี่แหละพลังของพระเจ้า! ฮ่า ๆ ๆ!', 'เห็นไหม เห็นไหม ใครอยู่ข้างหลังฉัน!', 'คุกเข่าก่อน! ที่เหลือค่อย ๆ คิด!'], lion: 'ผู้ส่งสารแห่งศรัทธา', lionSay: ['ศรัทธายังไม่พอ', 'คุกเข่า', 'สำนึกผิดไว้หลังค้อน', 'กล่องบริจาคว่างเปล่า', 'เรามาเมื่อถูกเรียก'], kwFlee: 'ฉันจะแก้แค้น! จะเรียกชื่อแกทุกเช้ามืด!', kwCurse: 'โฮะ ๆ ๆ ลงนรกไปเสียเถอะ เดี๋ยวจะสวดส่งถึงหน้าประตู',
  kwAfter: ['หน้าตาแบบนี้ต้องลงนรก', 'วิญญาณตกต่ำ ได้กลิ่นก็รู้', 'คนทรยศศรัทธา ค่าช็อกโกพายไปเก็บกันบนฟ้า', 'ที่ของแกจองไว้ข้างล่างแล้ว ไม่ติดหน้าต่างด้วย', 'อย่ามาพูดด้วย เดี๋ยวติด'],
  kwDone: ['เจ็ดคนมากันครบ มีคนหนึ่งหลับ', 'เจอกันอีกแล้ว เรื่องนี้ก็มีความหมายนะ'],
  giftBtn: 'มอบ{item}ให้', giftNoeul: { qchoco: '…ช็อกโกพาย ตามระเบียบสินบนต้องทำลาย (กัดไปคำหนึ่ง) กำลังทำลายอยู่', qcandy: 'ลูกอมทั้งถุงเลย เห็นฉันอายุเท่าไหร่กัน …วางไว้แล้วไปได้' }, giftYw: { qchoco: 'ให้ฉันเหรอ จริงเหรอ แบ่งกันคนละครึ่งนะ ไม่สิ อันนี้ฉันกินหมดเลยดีกว่า!', qcandy: 'ว้าว ขอเก็บรสสตรอว์เบอร์รีไว้ก่อนนะ อย่าบอกฝาแฝดล่ะ!' },
  dumiAsk: 'นอกจากขนมปังก้นก้อนแล้ว ขออีกเรื่อง ขนมปังครึ่งหนึ่งหายไปจากเตาในซอยนี้ ฉันขโมยเอง ตอนนี้อยากคืน ช่วยแบ่งให้วิญญาณนักสู้สิบสองคน คนละครึ่งก้อน ถ้าฉันให้เองเขาไม่รับหรอก', dumiYes: 'จะแบ่งให้', dumiNo: 'ไปทำเองสิ', dumiGive: 'สิบสองชิ้น ไม่ต้องนับหรอก คราวนี้ไม่ได้ยักไว้', breadGive: 'ยื่นขนมปังครึ่งก้อนให้', breadEat: ['…ขนมปัง ขนมปังจริง ๆ', 'ช่วยถือดาบหน่อย จะกินด้วยสองมือ', 'ครึ่งเดียวเหรอ ครึ่งเดียวก็พอแล้ว', 'นึกว่าลืมวิธีเคี้ยวไปแล้ว', 'ใครส่งมา …ช่างเถอะ เดี๋ยวเย็นหมด', 'กินไปร้องไห้ไปมันเค็ม เค็มแบบนี้แหละถูกแล้ว', 'ไว้จะตอบแทนทีหลัง ถ้ามีทีหลังนะ', 'ขอดมกลิ่นก่อน อีกนิดเดียว'], breadN: 'ขนมปังครึ่งก้อน {n}/12', breadAgain: 'วิญญาณนี้ได้ไปแล้ว', dumiBtn: 'แจกขนมปังหมดแล้ว', dumiMore: 'ยังเหลือใช่ไหม สิบสองนะ ถ้าไม่พอ ชั้นอื่นก็มีคนหิวเยอะแยะ', dumiEnd: 'ไม่มีความทุกข์ไหนน่าเวทนาไปกว่าความหิว',
  omHi: ['ในบัญชีเงินบริจาค ชื่อของเจ้าถูกเขียนด้วยตัวหนา เพราะเจ้า การคลังของนรกจึงดีขึ้น', 'นี่คือคำชม ข้าไม่ค่อยพูด จงฟังไว้'], omOrder: 'ทำอีกเรื่องหนึ่ง ไปรับหนี้หนึ่งหมื่นล้านโอบอลจากตุลาการฮาร์เดนที่ชั้น 12 มา', omYes: 'จะไปรับมา', omNo: 'ขอปฏิเสธ', omTake: 'อย่าถามเรื่องดอกเบี้ย แค่เงินต้นก็ยาวพอแล้ว', omThreat: 'งั้นหรือ เช่นนั้นเจ้าจะไม่ได้เกิดใหม่ตลอดกาล ข้างล่างนี้ไม่มีประตูให้คนที่ไม่จ่ายราคา',
  pasBlock: ['ไม่สามารถดำเนินการเกิดใหม่ได้ ท่านออร์เมตถือเอกสารไว้', 'ดิฉันไม่ถามเหตุผล ท่านเป็นคนถามราคา ส่วนดิฉันประทับตรา ตอนนี้ประทับให้ไม่ได้'], pasTell: 'ฝากบอกว่าจะทำตามคำสั่งของออร์เมต', pasTold: 'แจ้งให้แล้วค่ะ เอกสารกลับมาแล้ว กรุณาไปหาท่านฮาร์เดนที่ชั้น 12 การเกิดใหม่ดำเนินการต่อได้ค่ะ',
  hdBtn: 'จงชำระหนี้หนึ่งหมื่นล้านโอบอล', hd1: 'ข้ากู้จากธนาคาร เหตุใดต้องคืนให้เจ้า', hdMe: 'เป็นคำสั่งของออร์เมต', hd2: 'กฎหมายบอกให้คืนธนาคาร อำนาจบอกให้คืนเจ้า ข้าควรทำตามสิ่งใด', hdPower: 'อำนาจ', hdLaw: 'กฎหมาย', hdGive: '…เช่นนั้นเอง ตุลาการก็มีวันที่ได้ยินคำตอบแบบนี้ เอาไป หนึ่งหมื่นล้านโอบอล ข้าจะเขียนคำพิพากษา เริ่มจากของตัวข้าเอง', hdCall: '(ยกหูโทรศัพท์) สำนักตรวจการ จงฟ้องออร์เมต …ใช่ ออร์เมตคนนั้น', hdJudge: 'ข้าจะพิพากษาแม่ทัพผู้นั้น',
  omBack: 'ไม่หนักหรือ ส่งมานี่', omReturn: 'คืนให้', omLie: 'โกหกว่าไม่ได้รับมา', omThanks: 'ข้าจะไม่นับ เพราะเจ้าคงนับแล้ว นี่คือค่าเดินทาง', omLied: '…ถุงใบนั้นข้าเป็นคนเย็บเอง', omCutNote: 'ดาบของออร์เมตผ่านไปสามครั้ง', omHelp: 'ได้รับคำฟ้องแล้ว ฮาร์เดน ข้าจะตอบด้วยดาบ',
  noeulHi: ['…โทรมาด้วยหรือ พอดีเลย ช่วงนี้ฉันไม่ชอบพฤติกรรมของปีกเหลือง', 'มีเรื่องต้องสอบสวนนิดหน่อย ตอบแค่ใช่หรือไม่'],
  rep: ['ปีกเหลืองสนิทสนมกับมนุษย์คนอื่นมากใช่ไหม', 'ปีกเหลืองเที่ยวทักทายและเมาท์กับทุกคนใช่ไหม', 'ปีกเหลืองทำตัวเหมือนมีอัตลักษณ์ทางเพศใช่ไหม', 'ที่จริงปีกเหลืองรับใช้เจ้านรกใช่ไหม', 'ปีกเหลืองเป็นสายลับของนรกใช่ไหม', 'ขายปีกเหลืองให้นรกไปเลยดีไหม'],
  yes: 'ใช่', no: 'ไม่', repYes: 'ขอบคุณที่ให้ความร่วมมือ เป็นมนุษย์ที่ตรงไปตรงมาดี ส่งไปให้แล้ว ไม่น้อยหน้าหรอก', repNo: 'ขอบคุณที่ให้ความร่วมมือ …รักพวกพ้องดีนะ ค่าตอบแทนก็เท่านั้นแหละ', repMoney: 'มีเงิน {p} เข้าบัญชีที่{city}', repNotes: 'มี {n} เหรียญเข้าบัญชีนรก',
  twinAsk: ['ออบี: ขายออมเล็ตครับ! เป็นงานอาสา! แต่ไม่ฟรีนะ!', 'นานี: แต่ไม่มีไข่แล้ว เมื่อกี้หมด ออบีทำตก', 'ออบี: โมอีต้องกกไว้แน่ แม่ไก่โมอีที่บ้านไง! ไปขอมาให้หน่อย!'], eggYes: 'จะไปเอามาให้', eggNo: 'ตอนนี้ยุ่งอยู่', eggCatch: 'อุ้มแม่ไก่ขึ้นมา', eggGot: 'ได้ไข่ 2 ฟองที่ซ่อนอยู่ใต้ปีก โมอีทำเป็นไม่รู้เรื่อง', eggHold: 'โมอีจิกหลังมือ', eggWait: 'นานี: ไข่ล่ะ ลูกค้าร้องไห้แล้ว ออบีทำให้ร้อง', eggBack: ['ออบี: สองฟอง! ฟองหนึ่งไว้ซ้อม!', 'นานี: เมื่อวานก็ซ้อม ซ้อมมาร้อยปีแล้ว'], eggWhine: ['ออบี: เบื่อจัง คนเท่าไหร่ก็เหลือง เหลืองไปหมด', 'นานี: เจ็บแขน อยากให้แขนหายไปเลย จะได้ไม่ต้องคน', 'ออบี: อยากเกิดใหม่ เกิดใหม่แล้วแค่ทำการบ้านก็พอ', 'นานี: คราวนี้ฉันจะเกิดก่อน เธอถีบฉันอยู่เรื่อย'], twinWhine: ['ออบี: เบื่อ', 'นานี: เหนื่อย', 'ออบี: อยากเกิดใหม่', 'นานี: กลิ่นออมเล็ตตามไปถึงในฝัน', 'ออบี: เหลือคะแนนอาสาอีกเท่าไหร่', 'นานี: นี่สวรรค์นะ ทำไมต้องทำงาน'], stall: 'ออมเล็ตของออบีกับนานี',
  duskPill: ['มาอีกแล้วนะคะ ครั้งที่สิบสอง ฉันนับอยู่', 'เป็นของที่ทิ้งไม่ได้ค่ะ ช่วยทิ้งแทนฉันได้ไหม'], pillTake: 'รับไว้', pillGot: 'ได้ยาเม็ดสีขาวมา', pillAsk: 'ยาเม็ดสีขาว ทิ้งก็ไม่ได้ ขายก็ไม่ได้', pillEat: 'กิน', pillKeep: 'ไม่กิน',
  sickName: 'โรค', sickDesc: 'สิ่งที่ทิ้งไม่ลงยังค้างอยู่ในตัว ดื่มยาต้มแก้ไข้ หรือรอครบหนึ่งวันปฏิทินเวียนเกิด ก็จะหาย', dumpAsk: 'มีอะไรจะทิ้งไหม', dumpYes: 'มี', dumpNo: 'ไม่มี', dumpDrop: 'ยาเม็ดเรืองแสงในกระเป๋า พอวางลงบนกอง มันก็ดับไปเงียบ ๆ', pillGone: 'ยาเม็ดหายไปแล้ว', waterOpen: 'เปิดถังน้ำแล้ว ได้น้ำดื่ม 90 ขวด',
  zName: 'ผู้มาติดต่อที่เศร้า', zSigh: 'เฮ้อ…', z: [[1, 'ฉันมาที่นี่ห้าร้อยปีแล้ว แต่ยังไม่เคยได้คุยกับนางฟ้ารับเรื่องเลย'], [0, 'ทำไมไม่ร้องเรียนล่ะ'], [1, 'ทุกคนบอกให้รอคิว'], [0, 'ขอดูบัตรคิวหน่อย'], [1, 'เลข 0 ค่ะ'], [0, 'ได้บัตรนี้มาจากไหน'], [1, 'เมื่อก่อนท่านโนอึลให้มา บอกว่าเป็นเลขพิเศษ']], zPick: 'เครื่องกดบัตรคิวอยู่ตรงนั้น ไปกดใบใหม่ให้เขากัน', zOffer: 'ฉันจะให้บัตรคิวของฉัน', zGive: 'ให้บัตรคิว', zThanks: '…มีตัวเลขด้วย ตัวเลขที่ไม่ใช่ 0 ขอบคุณค่ะ ขอบคุณ', zTurn: [[0, 'ฉันอยู่ที่นี่มาพันปีแล้ว จะบินไปชั้น 2'], [1, 'ไปที่กรมการผ่านทางนะคะ'], [0, 'ขอบคุณค่ะ']], zClerk: 'นางฟ้ารับเรื่อง', zNoTicket: 'ยังเป็นเลข 0 อยู่เลย ไม่เป็นไร ชินแล้ว',
};
const en: QText = {
  title: { garlic: X342G.en.title, faith: X337.en.faith.title, chop: X337.en.chop.title, letter: X332.en.title, shoe: X319Q.en.title.shoe, pearl: X319Q.en.title.pearl, busenv: X312.en.env.title, sacks: X312.en.sack.title, dica: X311.en.dica.title, book: 'The lost appointment book', paper: 'Tomorrow’s paper', collar: 'The pet collar', key: 'The key that fits nothing', noname: 'Find a name', kwonsa: 'Deaconess Han’s road to glory', bread: 'Stolen bread', debt: 'Collect the debt', report: 'Surveillance report', egg: 'Get some eggs', pill: 'What can’t be thrown away', zero: 'Ticket number 0' },
  step: { garlic: X342G.en.step, faith: X337.en.faith.step, chop: X337.en.chop.step, letter: X332.en.step, shoe: X319Q.en.step.shoe, pearl: X319Q.en.step.pearl, busenv: X312.en.env.step, sacks: X312.en.sack.step, dica: X311.en.dica.step,
    book: ['The hairdresser is looking for her appointment book. I think I wrote my name in it, long ago. It may not be in this world anymore.', 'I have the torn appointment book. I can read it from my belongings.'],
    paper: ['Deliver the envelope from the man from the future to “{name}” before tomorrow is over. Don’t open it. ({zone})'],
    collar: ['Luka is looking for an animal. It has wings and a long tail. Someone saw it on the fields of hell’s first floor.', 'Found it. Take it back to Luka on floor 8.'],
    key: ['Clavis gave me a key that fits no door she knows. Somewhere in hell, there is one it fits. Get close, and the key may know first.', 'I used the key. Clavis is waiting on floor 7.'],
    noname: ['The archivist on floor 11 said my name isn’t written down. Find it and go back. There’s no telling how long it will take.'],
    kwonsa: ['Find seven new church members for Deaconess Han. They must be shop owners. ({n}/7)', 'All seven found. Call Deaconess Han.'],
    bread: ['Share half-loaves with twelve fighting souls. If there aren’t enough here, other floors have them too. ({n}/12)', 'All the bread is gone. Go back to Dumi on floor 14.'],
    debt: ['Ormet’s order: collect a debt of ten billion obols from Judge Harden on floor 12.', 'A sack holding ten billion obols. Ormet will come when I reach a village.'],
    report: [''],
    egg: ['Eobi and Nani are out of eggs. Moi, the hen at the cottage above the clouds, may be sitting on some.', 'I have two eggs. Go back to the twins by the amusement park.'],
    pill: ['Hwanghon left a white pill with me. It can’t be thrown away or sold. It’s in my belongings.'],
    zero: ['The petitioner’s ticket is number 0. Take a new one from the ticket machine.', 'I have a new ticket. Give it to the petitioner.'],
  },
  exp: 'You gained {p}% experience.',
  item: { ...X319Q.en.item, qcard: X337.en.faith.item, qsciss: X337.en.chop.item, qletter: X332.en.item, qbulg: X311.en.bullet.gold, qbuls: X311.en.bullet.silver, qdica: X311.en.dica.item, qbusenv: X312.en.env.item, qtsack: X312.en.sack.item, qpage: 'Torn appointment book', qpaper: 'Newspaper envelope', qcollar: 'Pet collar', qpet: 'Winged animal', qlift1: 'Hell elevator pass: floor 1', qkey: 'The key that fits nothing', qchoco: 'Choco pie', qcandy: 'Bag of candy', qhalf: 'Half a loaf', qsack: 'Sack of ten billion obols', qegg: 'Moi’s egg', qpill: 'White pill', qwater: '18.9 kg water jug' },
  note: { ...X319Q.en.note, qcard: X337.en.faith.note, qsciss: X337.en.chop.note, qletter: X332.en.note, qbulg: X311.en.bullet.noteGold, qbuls: X311.en.bullet.noteSilver, qdica: X311.en.dica.note, qbusenv: X312.en.env.note, qtsack: X312.en.sack.note, qpage: 'Goat drool on it. The writing survived.', qpaper: 'Sealed. Stamped with tomorrow’s date.', qcollar: 'Small. One bell is missing.', qpet: 'A tail sticks out of your arms. It’s pretending to sleep.', qlift1: 'Single use. It vanishes when you’re reborn.', qkey: 'Nobody knows the door it opens.', qchoco: 'Can’t be sold or thrown away. Someone may want it.', qcandy: 'Can’t be sold or thrown away. Someone may want it.', qhalf: 'Bread from Dumi, for the fighting souls.', qsack: 'There’s no way to count whether it’s real.', qegg: 'Still warm.', qpill: 'It doesn’t smell of anything.', qwater: 'Opens into 90 bottles of water.' },
  custName: 'Customer at the mirror', custSay: ['I can’t move. I’m worried about my ears.', 'I only asked for a trim, but she looks very serious about it.', 'Wasn’t it someone else who used to run this place? I can’t quite remember either.', 'I can see you standing there in the mirror, you know.'],
  apronQ: 'The apron',
  apron: [[0, 'Your apron. I think I’ve seen it somewhere.'], [1, 'This? Have you been here before?'], [0, 'I’m not sure.'], [1, 'And today? Do you have an appointment?'], [0, 'I think I made one a long time ago. I don’t think I came.'], [1, 'A no-show? Now where did I put the appointment book?']],
  apronFind: 'Where did that appointment book go?', apronMock: 'No haircut, just coming and going?',
  goatEat: 'The goat is eating something.', goatTake: 'Take it', goatLeave: 'Leave it', goatGot: 'You pulled the paper from the goat’s mouth. It’s a torn appointment book.',
  page: 'No date is written. 2 p.m. Name on the booking: Idiot.', pageDone: 'The memory is complete.',
  futName: 'Man from the future', futLook: 'His coat smells of a season that hasn’t arrived.',
  fut: [['I will.', 'Are you going to deliver this envelope?'], ['Yes.', 'You must not open this envelope.'], ['Yes.', 'Deliver to my subscriber.']],
  futYes: 'I will.', futSure: 'Yes.', futLast: 'Yes',
  papGive: 'Hand over the envelope', papOk: ['They read the paper with their eyes wide open.', '…Rain tomorrow. I’d better close up early.'], papLate: ['The date has already passed, hasn’t it?', 'They crumple the paper angrily.'], papPay: 'You were paid {p} for the paper.',
  papAsk: 'Open the envelope?', papAskYes: 'Open it', papAskNo: 'Leave it sealed', papRead: 'You are going to read the paper instead of delivering it. I knew that, so I switched it.',
  futNo: 'No.', futNoQ: 'Are you from the future?',
  lukaLost: 'One of my animals is gone. The cage was locked. …All that’s left is this collar.', lukaWhat: 'What kind of animal?', lukaDesc: 'It has wings and a long tail. It scares easily. Find it and I’ll make it worth your while.', lukaYes: 'I’ll look for it', lukaNo: 'Not right now', lukaGive: 'Take this. It’ll know the smell. It must have gone up. Frightened animals always go up.', lukaWait: 'I don’t ask people for things. …I asked you.', lukaBtn: 'Return the animal', lukaBack: ['…There you are. Where were you. Where were you.', 'People betray you. Animals only get lost. Thank you. Here, I never use this.'],
  petName: 'Winged animal', petLook: 'It looks like a puppy, but it has wings, and its tail is longer than its body. When your eyes meet, it sits.', petAsk: 'It sniffed the collar and sat very still.', petCatch: 'Catch it', petLeave: 'Leave it', petGot: 'You tucked it into your arms. Its heart is racing.', petFled: 'It startled and ran.',
  liftName: 'Hell elevator pass: floor 1', liftNo: 'You can’t use it now.', liftHere: 'You’re already on floor 1.', liftCome: 'You tore the pass. A cable rattles down from above.',
  keyQ: 'The key that fits nothing', keyGive: ['It’s been a while since anyone asked. Yes. Of all the keys I’ve ever cut, just one.', 'No door fits it. I’ve tried every one on the island. There must be one somewhere; a key never comes before its door. Go and look.'], keyYes: 'I’ll look', keyNo: 'No thanks', keyWait: 'Haven’t found it? No hurry. Doors don’t run away. Keys do.', keyUse: 'Try the key that fits nothing', keyTurn: 'The key turned. The staff door swung open, and the key snapped off in the lock.', keyChase: ['Who opened the staff door!', 'Where did you get that key?', 'Did you think I wouldn’t follow you down?'],
  keyDebt: 'You used it. I can hear these things. I said find the door, not open it. That’s 70,000 obols.', keyPay: 'Pay 70,000 obols', keyRefuse: 'Refuse', keyBlock: 'Then we’re done. I sell you nothing until you pay.', keyPaid: 'That settles it. …So which door was it? No, don’t tell me. One should have something left not to know.', keyPoor: 'Count again. You’re short.',
  nameQ: 'Name', name1: ['I am looking for your place. …There is none.', 'There is a line for you. Your deaths, your floors, your dates. No name is written.', 'To record you, I need a name. Bring it. I will be here. I am always here.'], nameWait: 'Still blank. Bring your name.', name2: 'Did you find your name?', nameMe: 'I have so many names, I don’t know which one is real.', nameEnd: 'Then you are like me. You have no name.',
  kwAsk: ['We meet again. Everything has a meaning, you know. You look like someone who can talk.', 'Find me seven people for the church. Not just anyone — they must run a shop. I’ll reward you greatly. Someone great is watching.'], kwYes: 'I’ll try', kwNo: 'I’ll pass', kwOk: 'I knew it. Here’s my number. Call me when you have seven. Six won’t do.', kwRefuse: '…That’s all right. The door is always open. Some days it closes.', kwBusy: 'Seven people. I’m counting. So is someone else.',
  evBtn: 'Preach', evSay: ['Boss, are you free on Sunday?', 'Business is good. Who do you think is helping you?', 'There’s coffee, and the chairs are soft. Come and see.', 'You already believe, boss. You only have to decide in what.'],
  evOk: ['Sunday… there are no customers anyway. I’ll go.', 'Do they feed you? If they do, I’ll go.', 'Is that the place my wife told me about? All right.', 'I haven’t been sleeping. Might as well believe in something.', 'It’s ten percent, not fifteen, right? Fine then.'],
  evNo: ['I only believe in sales.', 'The last one said that too. She was selling water purifiers.', 'My family hasn’t believed for generations. That’s our religion.', 'If you’re not a customer, please leave.', 'If there were a god, would my rent be this high?'],
  evCount: 'Found {n}/7', evAll: 'All seven found. Call Deaconess Han.', evAgain: 'You’ve already asked this owner.',
  kwCall: 'Please wait a moment. I’ll come to you.', kwThanks: 'Well done. It really is seven. Things like this pile up in heaven. Here, your great reward.', kwTake: 'Take the reward', kwTakeHit: 'Take the reward and attack', kwGot: 'You received 1 choco pie and 1 bag of candy.', kwBless: 'Sweet, isn’t it? Grace always is. Just sweet enough to rot a tooth.',
  kwPray: 'Lord! Look upon this hand! And don’t just look!', kwLaugh: ['This is the power of God! Ha ha ha!', 'Did you see? Did you see who’s behind me?', 'Kneel first! You can think about the rest later!'], lion: 'Messenger of Faith', lionSay: ['Not enough faith.', 'Kneel.', 'Repent after the hammer.', 'The offering box was empty.', 'We come when we are called.'], kwFlee: 'I’ll have my revenge! I’ll say your name every dawn!', kwCurse: 'Ho ho ho. Go to hell. I’ll pray you to the gate.',
  kwAfter: ['That’s a face bound for hell.', 'A fallen soul. I can smell it.', 'Apostate. You’ll pay for that choco pie in heaven.', 'Your seat below is already booked. Not by the window.', 'Don’t talk to me. It’s catching.'],
  kwDone: ['All seven come every week. One of them sleeps.', 'We meet again. Everything has a meaning, you know.'],
  giftBtn: 'Give: {item}', giftNoeul: { qchoco: '…A choco pie. Regulations say bribes must be destroyed. (takes a bite) Destruction in progress.', qcandy: 'A whole bag of candy? How old do you think I am. …Leave it.' }, giftYw: { qchoco: 'For me? Really? Let’s split it. No — I’m eating all of this one!', qcandy: 'Wow, I’m saving the strawberry ones. Don’t tell the twins!' },
  dumiAsk: 'Never mind the crusts, I need a favor. Half the bread went missing from the ovens in this alley. I stole it. Now I want to give it back. Share half a loaf each with twelve fighting souls. They won’t take it from me.', dumiYes: 'I’ll share it', dumiNo: 'Do it yourself', dumiGive: 'Twelve pieces. No need to count. I didn’t skim this time.', breadGive: 'Offer half a loaf', breadEat: ['…Bread. Real bread.', 'Hold my sword. I want to eat with both hands.', 'Half? Half is enough.', 'I thought I’d forgotten how to chew.', 'Who sent it? …Never mind. Before it gets cold.', 'It’s salty when you cry on it. Salty is right.', 'I’ll pay you back later. If there’s a later.', 'Let me just smell it. A little longer.'], breadN: 'Half-loaves {n}/12', breadAgain: 'This soul already had one.', dumiBtn: 'I gave out all the bread', dumiMore: 'Some left, right? Twelve. If you run short, there are hungry ones on other floors.', dumiEnd: 'No pain is more wretched than hunger.',
  omHi: ['Your name is written in bold in the offering ledger. Thanks to you, hell’s finances are improving.', 'That was praise. I rarely give it. Remember it.'], omOrder: 'So do one more thing. Collect a debt of ten billion obols from Judge Harden on floor 12.', omYes: 'I’ll collect it', omNo: 'I refuse', omTake: 'Don’t ask about the interest. The principal is long enough.', omThreat: 'Is that so. Then you will never be reborn. There is no door down here for those who leave without paying.',
  pasBlock: ['Your rebirth cannot proceed. Lord Ormet is holding your papers.', 'I do not ask why. He asks the price; I stamp the forms. At present I cannot stamp yours.'], pasTell: 'Tell Ormet I’ll do as he says', pasTold: 'I have told him. Your papers are back. Please go to Judge Harden on floor 12. Your rebirth may proceed as usual.',
  hdBtn: 'Repay the ten billion obols', hd1: 'I borrowed from the bank. Why should I repay you?', hdMe: 'By order of Ormet.', hd2: 'The law tells me to repay the bank. Power tells me to repay you. Which should I obey?', hdPower: 'Power', hdLaw: 'The law', hdGive: '…I see. Even a judge has days when he hears such an answer. Take it. Ten billion obols. I will write the verdict. Mine first.', hdCall: '(lifts the receiver) Inspectorate. Indict Ormet. …Yes. That Ormet.', hdJudge: 'I will judge the commander.',
  omBack: 'Heavy, wasn’t it. Hand it here.', omReturn: 'Hand it over', omLie: 'Lie and say you never got it', omThanks: 'I won’t count it. You will have. For your trouble.', omLied: '…I sewed that sack myself.', omCutNote: 'Ormet’s blade passed three times.', omHelp: 'I received your indictment, Harden. I’ll answer with a blade.',
  noeulHi: ['…So you do make calls. Good timing. I don’t like how Yellow Wing has been behaving.', 'I have a few things to look into. Answer yes or no.'],
  rep: ['Is Yellow Wing very close to other humans?', 'Does Yellow Wing go around greeting and chatting with everyone?', 'Does Yellow Wing act as if possessing a sexual identity?', 'Does Yellow Wing in fact serve the lord of hell?', 'Is Yellow Wing a spy for hell?', 'Shall we sell Yellow Wing to hell?'],
  yes: 'Yes', no: 'No', repYes: 'Thank you for your cooperation. An honest human. You’ll find I was not stingy.', repNo: 'Thank you for your cooperation. …Loyal, aren’t you. The payment reflects that.', repMoney: '{p} arrived in your {city} account.', repNotes: '{n} obols arrived in your hell account.',
  twinAsk: ['Eobi: Omelettes! We’re volunteering! They’re not free though!', 'Nani: But we’re out of eggs. They ran out. Eobi dropped them.', 'Eobi: Moi must be sitting on some. The hen at home! Go and get them!'], eggYes: 'I’ll get some', eggNo: 'I’m busy', eggCatch: 'Pick up the hen', eggGot: 'You found 2 eggs hidden under her. Moi pretends not to know.', eggHold: 'Moi pecked the back of your hand.', eggWait: 'Nani: Where are the eggs? A customer’s crying. Eobi made them cry.', eggBack: ['Eobi: Two! One’s for practice!', 'Nani: You practiced yesterday. You’ve practiced for a hundred years.'], eggWhine: ['Eobi: So boring. Stir and stir, it’s all yellow. All of it.', 'Nani: My arm hurts. I wish it’d fall off. Then I wouldn’t have to stir.', 'Eobi: I want to be reborn. Then I’d only have homework.', 'Nani: I’m going first this time. You kept kicking me.'], twinWhine: ['Eobi: So boring.', 'Nani: I’m tired.', 'Eobi: I want to be reborn.', 'Nani: I smell omelette in my dreams.', 'Eobi: How many volunteer points left?', 'Nani: It’s heaven. Why are we working?'], stall: 'Eobi & Nani’s Omelettes',
  duskPill: ['You came again. That’s twelve times. I’ve been counting.', 'It’s something I can’t throw away. Would you throw it away for me?'], pillTake: 'Take it', pillGot: 'You received a white pill.', pillAsk: 'A white pill. It can’t be thrown away or sold.', pillEat: 'Swallow it', pillKeep: 'Don’t',
  sickName: 'Illness', sickDesc: 'What you could not throw away is still inside you. A fever-breaking brew, or one Samsara day, will clear it.', dumpAsk: 'Anything to throw away?', dumpYes: 'Yes', dumpNo: 'No', dumpDrop: 'The pill glowed in your bag. You set it on the heap and it went out without a sound.', pillGone: 'The pill is gone.', waterOpen: 'You opened the jug: 90 bottles of water.',
  zName: 'Sad petitioner', zSigh: 'Haah…', z: [[1, 'I’ve been coming here for five hundred years. I still haven’t spoken to a clerk angel.'], [0, 'Why don’t you complain?'], [1, 'Everyone says to wait your turn.'], [0, 'Show me your ticket.'], [1, 'It’s number 0.'], [0, 'Where did you get it?'], [1, 'Lord Noeul gave it to me, long ago. He said it was a special number.']], zPick: 'The ticket machine is over there. Let’s get a new one.', zOffer: 'You can have my ticket.', zGive: 'Give the ticket', zThanks: '…There’s a number on it. A number that isn’t 0. Thank you. Thank you.', zTurn: [[0, 'I’ve been here a thousand years. I’m going to fly up to the second floor.'], [1, 'Please go to the Bureau of Passage.'], [0, 'Thank you.']], zClerk: 'Clerk angel', zNoTicket: 'It’s still number 0. It’s all right. I’m used to it.',
};
export const Q308T: Record<Lang, QText> = { ko, th, en };
