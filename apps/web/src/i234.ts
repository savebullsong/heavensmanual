/**
 * 234차: 속죄의 규칙 · 기도와 경전 5분 · 무급 봉사 8시간 · 도시의 정의 · 장부회의 선택 · 해외 배송 거래처와 화물
 *
 * 속죄의 규칙 (rules atoneApply): 선행은 먼저 이번 생의 악행을 지우고, 없으면 선행으로 쌓인다. 이름의 붉은 빛 = 이번 생의 악행.
 * 기부는 한도 없이 그 도시의 기부 값마다 0.1 · 지옥은 노전 1,000닢마다 0.1. 돈을 쏟아부으면 면죄부가 된다.
 * 도시의 정의: 붉은 이름(10 이상)을 알아본 그 나라의 수호자가 찾아온다 — 방콕 끄라비끄라봉 무사 · 서울 암행어사와 역졸 · 홍콩 떠돌이 협객 ·
 *   파리 거리의 기사(샹젤리제 여기사도) · 두바이 베두인 수호자 · 뉴욕은 예전 그대로 자경단원.
 * 장부회: 범죄의 순간마다 고른다 — 조직원이라고 악행이 저절로 붙지 않는다. 조직원이 마피아에게 맞으면 가끔 장부회 식구가 달려온다.
 * 실존 인물 · 실제 조직 · 상표는 쓰지 않는다.
 */
import type { Lang } from './i18n.ts';

export type JusCity = 'bkk' | 'seoul' | 'hk' | 'paris' | 'dubai';
/** 해외 배송 화물 — 무엇이 들었는지는 모른다. 겉모습 · 무게 · 소리 · 냄새만 (값이 조금씩 다르다) */
export const BL_CARGO_MUL = [1, 0.92, 1.18, 1.3, 1.12, 1.08, 1.05, 1.1, 1.15] as const;
/** 해외 배송을 받는 이: 거래처 가게(간판만 가게) · 길에 선 조직원 */
export const BL_RECV_SHOP = 0.5;
/** 받는 이가 가게면: 평온 · 가짜 (가게 안의 배신) */
export const BL_SHOP_BETRAY = 0.25;
/** 겁주기가 먹히는 몫 (계급마다 +5%) · 겁만 준 지령의 보수 · 귀띔으로 문을 닫게 한 습격의 보수 */
export const BL_SCARE_P = 0.55, BL_SCARE_PAY = 0.6, BL_WARN_PAY = 0.5;
/** 값을 치르고 산 몫 · 내 돈으로 채운 상납금 (지령 값의 몫) */
export const BL_BUY_COST = 0.35, BL_OWN_COST = 0.4;
/** 장부회 식구가 달려올 몫 · 다시 오기까지 (현실 분) */
export const BL_ALLY_P = 0.4, BL_ALLY_GAP_MIN = 4;
/** 정의의 수호자: 붉은 이름이면 몇 분마다 한 번 (단계마다 오는 몫) */
export const JUS_GAP_MIN: [number, number] = [4, 8];
export const JUS_P = [0, 0.3, 0.55, 0.8, 1];

export interface T234 {
  toastErase: string; helpCount: string;
  redRow: string; redVal: string; redTip: string; tierName: string[];
  giftNote: string; giftEvil: string; giftCarry: string; giftCarryToast: string; giftClean: string;
  atoneNote: string; atoneEvil: string;
  // ── 기도 · 경전 ──
  prayBtn: string; readBtn: string; devoWaitBtn: string; devoWait: string;
  prayTitle: string; readTitle: string; prayStage: string[]; readPage: string; minute: string;
  devoStop: string; devoStopped: string; devoLeft: string; devoBusy: string;
  devoEnd: { all: string[]; pray: string[]; read: string[] };
  // ── 봉사 ──
  serveBtn: string; hserveBtn: string; serveYes: string; serveLine: string; serveBegin: string; serveFin: string;
  serveAwayGo: string; serveAwayDone: string; serveAwayTired: string;
  // ── 도시의 정의 ──
  jus: Record<JusCity, { tag: string; aide?: string; come: string[]; fight: string[]; gone: string[] }>;
  jusToast: string; knightSees: string[];
  // ── 장부회 식구 ──
  allyTag: string; allyCome: string[]; allyDone: string[]; allyToast: string;
  // ── 범죄의 순간 ──
  markMeet: string; markForce: string; markScare: string; markPass: string;
  scareOk: string[]; scareFail: string[]; scareSms: string[];
  stealGo: string; stealBuy: string; stealBought: string; stealBoughtToast: string;
  raidAsk: string; raidGo: string; raidWarn: string; raidLeave: string; warnLines: string[]; warnSms: string[];
  collectOwn: string; collectOwnLines: string[];
  // ── 해외 배송 ──
  cargo: { name: string; hint: string }[];
  cargoTook: string;
  shopSms: string[]; shopTag: string; shopHandoff: string[]; shopBetrayOpen: string[]; shopBetrayCry: string[]; shopRealSms: string[];
  /** 특별관리 — 장부의 암시 (조직원은 지옥을 입에 올리지 않는다) */
  odd: string[];
  /** 결속 · 해방 결속: 나눔 거리(화면 곁) 안에 있다 */
  bondNear: string; bondSameZone: string;
  /** 소지품 잠금 (길게 눌러) · 회당 헌금 입력 · 수량 직접 입력 */
  lockOn: string; lockOff: string; lockDrop: string; lockTag: string; atoneGo: string; atoneUnit: string; qtyType: string;
}

export const X234: Record<Lang, T234> = {
  ko: {
    toastErase: '악행 −{n}', helpCount: '돕기 {k}/{n}',
    redRow: '이름의 빛', redVal: '{tier} · 쓰러질 때 장비 떨굼 {p}%',
    redTip: '이번 생의 악행이 이름에 붉게 배어 있습니다. 다른 사람 눈에는 이름이 이만큼 붉게 보이고, 쓰러질 때 장비를 떨굴 확률도 따라 오릅니다. 10을 넘으면 도시의 정의를 지키는 이들이 알아봅니다.\n기부 · 기도 · 경전 · 봉사 같은 선행은 먼저 이번 생의 악행을 지웁니다.',
    tierName: ['노을빛', '눈에 띄게 붉음', '짙게 붉음', '핏빛'],
    giftNote: '이 도시에서는 {u}마다 0.1 — 이번 생의 악행이 남아 있으면 먼저 지우고, 없으면 선행으로 쌓인다. 한도는 없다.',
    giftEvil: '이번 생의 악행 {n} · 다 지우려면 {m}',
    giftCarry: '모인 기부 {c} · 다음 0.1까지 {r}',
    giftCarryToast: '기부가 모였다 · 다음 0.1까지 {r}',
    giftClean: '이번 생의 악행은 없다 · 기부는 선행으로 쌓인다',
    atoneNote: '노전 1,000닢마다 0.1 — 이번 생의 악행부터 지운다.',
    atoneEvil: '이번 생의 악행 {n} · 다 지우려면 {m}닢',
    prayBtn: '기도한다 · 5분', readBtn: '경전을 읽는다 · 5분', devoWaitBtn: '{what} · {d}일 뒤',
    devoWait: '다음 {what}까지 게임 시간으로 {d}일 남았다.',
    prayTitle: '기도', readTitle: '경전 읽기',
    prayStage: ['무릎을 꿇고 숨을 고른다', '지나온 날을 하나씩 떠올린다', '용서를 구한다', '남을 위해 빈다', '고개를 깊이 숙인다'],
    readPage: '{n}페이지를 읽는 중', minute: '{m}분',
    devoStop: '그만두기', devoStopped: '{what}을(를) 그만두었다.', devoLeft: '자리를 떠나 {what}이(가) 끊겼다.', devoBusy: '이미 {what} 중이다.',
    devoEnd: {
      all: [
        '마음이 경건해진다.', '모든 돈을 기부하고 싶어졌다.', '착하게 살고 싶어졌다.', '누군가에게 먼저 사과하고 싶어졌다.',
        '오늘은 아무도 때리지 않기로 했다.', '어깨에 얹혀 있던 무언가가 조금 가벼워졌다.', '창밖의 소음이 한동안 들리지 않았다.',
        '이유 없이 눈가가 뜨거워진다.', '어머니 얼굴이 떠올랐다. 누구의 어머니였는지는 모르겠다.', '길에서 마주칠 사람들에게 친절하고 싶어졌다.',
        '주머니 속 동전을 누군가의 손에 쥐여 주고 싶어졌다.', '지은 일들의 이름을 하나씩 소리 없이 불러 보았다.', '오래 미뤄 둔 약속이 생각났다.',
        '마음 한구석에 조용한 등불이 켜졌다.', '세상이 조금 덜 미워졌다.', '다음 생에도 이 마음이 남아 있기를 바랐다.',
      ],
      pray: ['기도가 끝났는데도 한동안 손을 풀지 못했다.', '누군가 등 뒤에서 함께 빌어 주는 것 같았다.', '빌고 싶은 것이 생각보다 적었다.'],
      read: ['마지막 장의 한 줄이 오래 머릿속에 남는다.', '책을 덮어도 글자들이 눈꺼풀 안쪽에 남아 있다.', '처음 읽는 글인데, 어디선가 들어 본 것 같았다.'],
    },
    serveBtn: '봉사한다 · 8시간 (무급)', hserveBtn: '회당 일을 거든다 · 8시간 (무급)', serveYes: '거든다 · 8시간',
    serveLine: '{place} 봉사 · {h}/8시간 · 무급',
    serveBegin: '봉사를 시작했다. 여덟 시간 동안 돈은 받지 않는다. 자리를 비워도 일은 이어진다.',
    serveFin: '봉사 여덟 시간을 마쳤다.',
    serveAwayGo: '자리를 비운 동안에도 {t} 봉사했다.',
    serveAwayDone: '자리를 비운 동안 봉사 여덟 시간을 채웠다. 그 뒤로 {r} 꾸벅 졸며 쉬었다.',
    serveAwayTired: '자리를 비운 동안 {t} 봉사하다 지쳐 손을 놓았다. 그 뒤로 {r} 쉬었다.',
    jus: {
      bkk: {
        tag: '끄라비끄라봉 무사',
        come: ['붉은 이름이로군. 스승께서 가르치셨지 — 칼은 약한 이를 위해 드는 거라고.', '와이크루는 끝났다. 이제 네 차례다.', '이 골목 사람들이 네 이름을 무서워한다. 오늘 그걸 끝내지.', '머리띠를 묶었다. 물러서지 않겠다는 뜻이다.'],
        fight: ['칼끝을 봐라!', '발이 무겁군.', '한 번 더!', '무릎을 꿇으면 멈추지.'],
        gone: ['오늘은 여기까지. 이름을 씻고 다시 만나자.', '스승께 보고하러 간다.'],
      },
      seoul: {
        tag: '암행어사', aide: '역졸',
        come: ['암행어사 출두요!', '마패를 보아라. 네 죄를 아느냐!', '역졸들은 저 붉은 이름을 포박하라!', '해진 도포 속에도 나라의 법은 있다.'],
        fight: ['게 섰거라!', '육모방망이 맛을 보아라!', '어디로 달아나느냐!', '오라를 받아라!'],
        gone: ['오늘은 물러가나, 장부에 네 이름은 적어 둔다.', '역졸들, 돌아가자.'],
      },
      hk: {
        tag: '떠돌이 협객',
        come: ['강호에도 도리가 있다. 네 이름엔 그게 없군.', '붉은 이름이 골목을 더럽히는구나.', '칼은 남을 지키라고 배우는 것이다.', '찻값은 내가 낸다. 대신 한 판 붙자.'],
        fight: ['보법이 엉망이군.', '버드나무 잎처럼 — 가볍게.', '아직 멀었다.', '그 칼은 누구를 위해 쥐었나?'],
        gone: ['오늘은 칼을 거둔다. 도리를 배우거든 다시 보자.', '강물은 흘러간다. 나도 간다.'],
      },
      paris: {
        tag: '거리의 기사',
        come: ['붉은 이름의 자여, 검을 뽑아라.', '이 거리는 아직 기사를 잊지 않았다.', '약한 이를 지키겠다고 맹세했다. 너로부터.', '투구를 쓰면 얼굴은 필요 없지. 네 이름만 보면 된다.'],
        fight: ['방패 뒤로 숨지 마라!', '맹세는 무겁다. 이 검처럼.', '아직이다!', '물러서라, 죄인이여.'],
        gone: ['오늘은 검을 거둔다. 그 이름을 씻고 오라.', '맹세를 지켰다. 이만.'],
      },
      dubai: {
        tag: '베두인 수호자',
        come: ['사막은 붉은 이름을 기억한다.', '손님을 해치는 자는 우리의 손님이 아니다.', '모래바람이 네 이름을 불어 왔다.', '할아버지의 칸자르다. 오늘 처음으로 뽑는다.'],
        fight: ['모래 위에서 버텨 봐라!', '발이 꼬이는군.', '아직 해가 높다!', '무릎을 꿇으면 물을 주지.'],
        gone: ['오늘은 여기까지다. 사막은 오래 기다린다.', '낙타가 기다린다. 나는 간다.'],
      },
    },
    jusToast: '{who}이(가) 붉은 이름을 알아봤다.',
    knightSees: ['붉은 이름! 거기 서라!', '그 이름의 빛, 멀리서도 보인다.', '맹세에 따라 — 너를 막는다.'],
    allyTag: '검은 장부회',
    allyCome: ['장부에 적힌 식구는 우리가 챙긴다.', '어디서 감히 우리 식구를.', '보스가 보내셨어. 뒤로 빠져.', '이 골목은 장부가 정리한다.'],
    allyDone: ['정리 끝. 다음부턴 우리한테 먼저 연락해.', '다친 데 없지? 보스한테는 말 안 할게.', '빚 하나 생긴 거야. 장부에 적어 둔다.', '조용히 지나가. 우린 원래 없던 사람들이야.'],
    allyToast: '검은 장부회 식구들이 달려왔다.',
    markMeet: '{who} — 지령의 표적이다. 어떻게 할까?', markForce: '덮친다 (먼저 치면 악행)', markScare: '말로 겁을 준다', markPass: '지나친다',
    scareOk: ['(표적의 얼굴이 하얗게 질린다.) …알았어. 알았다고. 보스한테 그렇게 전해 줘.', '(표적이 지갑을 꺼내다 떨어뜨린다.) 다, 다음 주까지. 약속할게.', '그래, 그래. 내가 잘못했어. 조용히 사라질게.'],
    scareFail: ['장부회 심부름꾼이 말로 하겠다고? 웃기는군!', '겁줄 거면 주먹부터 쥐고 와!', '나 같은 놈이 그 말에 넘어갈 것 같아?'],
    scareSms: ['겁만 줬다며? 피 안 묻은 일은 값도 반쯤이다. {pay} 넣었다.', '말로 끝냈다고. 깔끔하긴 한데 보스는 손맛을 좋아해. {pay}.'],
    stealGo: '몰래 훔친다 (악행)', stealBuy: '장부회 몫을 값을 치르고 산다 · {p}', stealBought: '「{shop}」에서 값을 치른 꾸러미', stealBoughtToast: '값을 치르고 꾸러미를 챙겼다. 장부회에는 털었다고 하면 된다.',
    raidAsk: '「{shop}」 — 지령의 가게다. 어떻게 할까?', raidGo: '습격한다 (악행)', raidWarn: '주인에게 귀띔해 문을 닫게 한다', raidLeave: '그냥 둔다',
    warnLines: ['(주인이 숨을 멈춘다.) …오늘이요? 알겠어요. 지금 바로 닫을게요.', '왜 저한테 미리 말해 주는 거예요? …고마워요. 손님들도 내보낼게요.', '(셔터 내려가는 소리가 골목에 길게 울린다.)'],
    warnSms: ['가게가 일찍 닫았더군. 조용히 끝냈나 보지? 피 안 본 값은 반이다. {pay}.', '문이 닫혔으면 된 거지. 다음엔 좀 시끄럽게 해. {pay}.'],
    collectOwn: '내 돈으로 대신 채운다 · {p}',
    collectOwnLines: ['(주인이 봉투와 당신 얼굴을 번갈아 본다.) …이걸 왜 당신이?', '…이번 달은 넘길 수 있겠네요. 이 은혜는 안 잊을게요.', '(봉투를 내밀자, 주인이 고개를 깊이 숙인다.)'],
    cargo: [
      { name: '서류 가방', hint: '자물쇠가 두 개다. 흔들면 종이가 스치는 소리가 난다.' },
      { name: '검은 봉투', hint: '두툼하다. 손끝으로 누르면 모서리가 각져 있다.' },
      { name: '길쭉한 나무 상자', hint: '길고 무겁다. 틈에서 기름 냄새가 배어 나온다.' },
      { name: '째깍거리는 상자', hint: '귀를 대면 아주 작게 째깍거린다. 흔들고 싶지 않다.' },
      { name: '아이스박스', hint: '차갑다. 안에서 얼음이 서걱거린다.' },
      { name: '작은 금고', hint: '손바닥만 한데 벽돌처럼 무겁다.' },
      { name: '둘둘 만 그림 통', hint: '가볍다. 오래된 물감 냄새가 난다.' },
      { name: '약병 상자', hint: '유리끼리 부딪는 소리가 난다. "흔들지 말 것"이라는 쪽지가 붙어 있다.' },
      { name: '꽁꽁 싼 인형', hint: '아이 장난감 같은데 눈이 하나 없다. 이상하게 무겁다.' },
    ],
    cargoTook: '{cargo}을(를) 받았다. {hint}',
    shopSms: ['물건 왔다고 들었다. {area}의 「{shop}」. 카운터에 기념품을 맡겨 둔 사람이라고 해.', '{dest}에 온 걸 환영한다. 「{shop}」({area}) 주인이 받는다. 간판은 신경 쓰지 마.', '받는 곳은 {area}의 「{shop}」. 손님인 척 들어가서 주인한테만 보여 줘.'],
    shopTag: '거래처',
    shopHandoff: ['(주인이 계산대 밑으로 손을 넣어 무언가를 확인한다.) …맡겨 둔 기념품이요? 이쪽으로.', '(상자를 받아 뒷방 문 안으로 밀어 넣는다.) 오시느라 고생했어요. 아무것도 못 본 거예요.', '간판만 가게예요. 이 장사는 원래 그래요.'],
    shopBetrayOpen: ['(주인이 계산대 밑으로 손을 넣는다. 꺼낸 것은 장부가 아니다.)', '…미안해요. 상자만 두고 가요.'],
    shopBetrayCry: ['문 잠가!', '뒷방에서 나와!', '장부회도 별거 없네.'],
    shopRealSms: ['그 가게는 넘어갔다. 우리 쪽 말이 샜어. 진짜는 길에 세워 둔다 — 거리로 나가면 다시 알려 주지.', '거래처가 등을 돌렸다고? 정리했으면 됐다. 거리로 나가. 진짜 받을 사람을 붙여 주마.'],
    odd: [
      '(언더보스가 네 이름이 적힌 장을 넘긴다. 같은 이름 위에 도장이 몇 겹이나 찍혀 있다.)',
      '위에서 너는 따로 챙기라더군. 이유는 나도 몰라. 묻지도 않을 거고.',
      '네 서류는 좀 이상해. 태어난 날이 여러 개야. …뭐, 장부가 알아서 하겠지.',
    ],
    bondNear: '결속 거리 유지 중', bondSameZone: '{zone} · 같은 거리',
    lockOn: '{item} — 잠갔다. 팔기 · 거래 · 맡기기 목록에 뜨지 않는다.', lockOff: '{item} — 잠금을 풀었다.', lockDrop: '잠긴 물건은 버릴 수 없다. 길게 눌러 잠금을 푼다.', lockTag: '잠김',
    atoneGo: '{n}닢 바치기', atoneUnit: '1,000닢씩', qtyType: '눌러서 수량 입력',
  },
  th: {
    toastErase: 'ความชั่ว −{n}', helpCount: 'ช่วยเหลือ {k}/{n}',
    redRow: 'สีของชื่อ', redVal: '{tier} · โอกาสทำอุปกรณ์หล่นเมื่อล้ม {p}%',
    redTip: 'ความชั่วในชาตินี้ซึมเป็นสีแดงอยู่บนชื่อ คนอื่นจะเห็นชื่อของคุณแดงเท่านี้ และโอกาสทำอุปกรณ์หล่นเมื่อล้มก็สูงขึ้นตาม เกิน 10 เมื่อไร ผู้พิทักษ์ความยุติธรรมของเมืองจะจำได้\nความดีอย่างการบริจาค · สวดมนต์ · อ่านคัมภีร์ · อาสาช่วยงาน จะลบความชั่วในชาตินี้ก่อน',
    tierName: ['สีแสงสนธยา', 'แดงจนสังเกตได้', 'แดงเข้ม', 'สีเลือด'],
    giftNote: 'ในเมืองนี้ทุก {u} ได้ 0.1 — ถ้ายังมีความชั่วในชาตินี้จะลบก่อน ถ้าไม่มีจะสะสมเป็นความดี ไม่มีขีดจำกัด',
    giftEvil: 'ความชั่วในชาตินี้ {n} · ลบให้หมดต้องใช้ {m}',
    giftCarry: 'เงินบริจาคที่สะสม {c} · อีก {r} ถึง 0.1 ถัดไป',
    giftCarryToast: 'เงินบริจาคสะสมแล้ว · อีก {r} ถึง 0.1 ถัดไป',
    giftClean: 'ชาตินี้ไม่มีความชั่ว · การบริจาคจะสะสมเป็นความดี',
    atoneNote: 'ทุก 1,000 เหรียญได้ 0.1 — ลบความชั่วในชาตินี้ก่อน',
    atoneEvil: 'ความชั่วในชาตินี้ {n} · ลบให้หมดต้องใช้ {m} เหรียญ',
    prayBtn: 'สวดมนต์ · 5 นาที', readBtn: 'อ่านคัมภีร์ · 5 นาที', devoWaitBtn: '{what} · อีก {d} วัน',
    devoWait: 'อีก {d} วันตามเวลาในเกมจึงจะ{what}ได้อีก',
    prayTitle: 'สวดมนต์', readTitle: 'อ่านคัมภีร์',
    prayStage: ['คุกเข่าแล้วผ่อนลมหายใจ', 'นึกถึงวันที่ผ่านมาทีละวัน', 'ขอการอภัย', 'อธิษฐานเพื่อผู้อื่น', 'ก้มศีรษะลงลึก'],
    readPage: 'กำลังอ่านหน้า {n}', minute: '{m} นาที',
    devoStop: 'หยุด', devoStopped: 'หยุด{what}แล้ว', devoLeft: 'ออกจากที่นั่ง {what}จึงขาดตอน', devoBusy: 'กำลัง{what}อยู่แล้ว',
    devoEnd: {
      all: [
        'ใจสงบและเลื่อมใส', 'อยากบริจาคเงินทั้งหมดที่มี', 'อยากเป็นคนดี', 'อยากเป็นฝ่ายขอโทษใครสักคนก่อน',
        'วันนี้ตัดสินใจว่าจะไม่ทำร้ายใคร', 'บางอย่างที่แบกไว้บนบ่าเบาลงเล็กน้อย', 'เสียงอึกทึกนอกหน้าต่างเงียบไปพักหนึ่ง',
        'ขอบตาร้อนผ่าวโดยไม่มีเหตุผล', 'นึกถึงหน้าแม่ แต่ไม่รู้ว่าเป็นแม่ของใคร', 'อยากใจดีกับคนที่จะเจอระหว่างทาง',
        'อยากวางเหรียญในกระเป๋าใส่มือใครสักคน', 'เรียกชื่อสิ่งที่เคยทำทีละอย่างอย่างเงียบ ๆ', 'นึกถึงคำสัญญาที่ผัดไว้นาน',
        'ตะเกียงดวงเล็กจุดขึ้นอย่างเงียบ ๆ ในมุมหนึ่งของใจ', 'เกลียดโลกน้อยลงนิดหนึ่ง', 'หวังว่าใจแบบนี้จะยังอยู่ในชาติหน้า',
      ],
      pray: ['สวดจบแล้วแต่ยังคลายมือไม่ได้อยู่พักหนึ่ง', 'รู้สึกเหมือนมีใครอธิษฐานอยู่ข้างหลังด้วย', 'สิ่งที่อยากขอมีน้อยกว่าที่คิด'],
      read: ['บรรทัดหนึ่งในหน้าสุดท้ายค้างอยู่ในหัวนาน', 'ปิดหนังสือแล้วตัวอักษรยังติดอยู่หลังเปลือกตา', 'เป็นข้อความที่เพิ่งอ่านครั้งแรก แต่เหมือนเคยได้ยินที่ไหน'],
    },
    serveBtn: 'อาสาช่วยงาน · 8 ชั่วโมง (ไม่มีค่าจ้าง)', hserveBtn: 'ช่วยงานในโถง · 8 ชั่วโมง (ไม่มีค่าจ้าง)', serveYes: 'ช่วย · 8 ชั่วโมง',
    serveLine: 'อาสาที่ {place} · {h}/8 ชม. · ไม่มีค่าจ้าง',
    serveBegin: 'เริ่มอาสาช่วยงานแล้ว แปดชั่วโมงนี้ไม่ได้รับเงิน ถึงจะไม่อยู่ งานก็ยังดำเนินต่อ',
    serveFin: 'อาสาช่วยงานครบแปดชั่วโมงแล้ว',
    serveAwayGo: 'ระหว่างที่ไม่อยู่ก็ยังอาสาช่วยงานไป {t}',
    serveAwayDone: 'ระหว่างที่ไม่อยู่ อาสาช่วยงานครบแปดชั่วโมง หลังจากนั้นงีบพักไป {r}',
    serveAwayTired: 'ระหว่างที่ไม่อยู่ ช่วยงานไป {t} แล้วหมดแรงจนต้องวางมือ หลังจากนั้นพักไป {r}',
    jus: {
      bkk: {
        tag: 'นักรบกระบี่กระบอง',
        come: ['ชื่อแดงสินะ อาจารย์สอนไว้ว่า ดาบมีไว้เพื่อปกป้องคนอ่อนแอ', 'ไหว้ครูจบแล้ว ถึงตาเจ้า', 'คนในซอยนี้กลัวชื่อของเจ้า วันนี้จะจบเรื่องนั้นเสีย', 'ผูกมงคลแล้ว หมายความว่าจะไม่ถอย'],
        fight: ['ดูปลายดาบ!', 'เท้าหนักนะ', 'อีกครั้ง!', 'คุกเข่าเมื่อไรจะหยุด'],
        gone: ['วันนี้พอแค่นี้ ไปล้างชื่อแล้วค่อยเจอกันใหม่', 'จะไปรายงานอาจารย์'],
      },
      seoul: {
        tag: 'ราชทูตลับ', aide: 'ผู้ช่วยราชทูต',
        come: ['ราชทูตลับมาถึงแล้ว!', 'ดูป้ายม้านี่ รู้ความผิดของตัวเองไหม!', 'ผู้ช่วย จับตัวชื่อแดงนั่นไว้!', 'แม้ในเสื้อคลุมขาด ๆ ก็ยังมีกฎหมายของแผ่นดิน'],
        fight: ['หยุดอยู่ตรงนั้น!', 'ลองกระบองหกเหลี่ยมดูสิ!', 'จะหนีไปไหน!', 'ยอมให้มัดเสีย!'],
        gone: ['วันนี้ถอยไปก่อน แต่ชื่อเจ้าจดไว้ในบัญชีแล้ว', 'ผู้ช่วย กลับกันเถอะ'],
      },
      hk: {
        tag: 'จอมยุทธ์พเนจร',
        come: ['ยุทธภพก็มีคุณธรรม ชื่อเจ้าไม่มีสิ่งนั้น', 'ชื่อแดงทำให้ตรอกนี้สกปรก', 'ดาบเรียนไว้เพื่อปกป้องผู้อื่น', 'ค่าน้ำชาข้าจ่ายเอง แลกกันสักกระบวน'],
        fight: ['ท่าเท้าเละเทะ', 'เบาเหมือนใบหลิว', 'ยังห่างไกล', 'ถือดาบนั้นเพื่อใคร?'],
        gone: ['วันนี้เก็บดาบ เรียนรู้คุณธรรมแล้วค่อยพบกันใหม่', 'สายน้ำไหลไป ข้าก็ไปเช่นกัน'],
      },
      paris: {
        tag: 'อัศวินแห่งท้องถนน',
        come: ['ผู้มีชื่อแดง ชักดาบออกมา', 'ถนนสายนี้ยังไม่ลืมอัศวิน', 'ข้าสาบานว่าจะปกป้องผู้อ่อนแอ จากเจ้า', 'สวมหมวกเกราะแล้วไม่ต้องเห็นหน้า เห็นชื่อเจ้าก็พอ'],
        fight: ['อย่าหลบหลังโล่!', 'คำสาบานหนักเหมือนดาบเล่มนี้', 'ยังไม่จบ!', 'ถอยไป คนบาป'],
        gone: ['วันนี้เก็บดาบ ไปล้างชื่อนั้นแล้วค่อยมา', 'รักษาคำสาบานแล้ว ลาก่อน'],
      },
      dubai: {
        tag: 'ผู้พิทักษ์เบดูอิน',
        come: ['ทะเลทรายจดจำชื่อแดง', 'ผู้ที่ทำร้ายแขก ไม่ใช่แขกของเรา', 'ลมทรายพัดชื่อเจ้ามาถึงที่นี่', 'คันจาร์ของปู่ วันนี้ชักออกเป็นครั้งแรก'],
        fight: ['ลองยืนบนทรายดูสิ!', 'เท้าพันกันแล้ว', 'ตะวันยังสูง!', 'คุกเข่าเมื่อไรจะให้น้ำ'],
        gone: ['วันนี้พอแค่นี้ ทะเลทรายรอได้นาน', 'อูฐรออยู่ ข้าไปละ'],
      },
    },
    jusToast: '{who}จำชื่อแดงของคุณได้',
    knightSees: ['ชื่อแดง! หยุดอยู่ตรงนั้น!', 'สีของชื่อนั้น มองเห็นได้แต่ไกล', 'ตามคำสาบาน — ข้าจะขวางเจ้า'],
    allyTag: 'สมาคมบัญชีดำ',
    allyCome: ['คนในบัญชีเราดูแลเอง', 'กล้าดียังไงมาแตะคนของเรา', 'บอสส่งมา ถอยไปข้างหลัง', 'ซอยนี้บัญชีจะจัดการเอง'],
    allyDone: ['เรียบร้อย คราวหน้าติดต่อเราก่อน', 'ไม่บาดเจ็บใช่ไหม เดี๋ยวไม่บอกบอส', 'ติดหนี้กันหนึ่งครั้งนะ จะจดไว้ในบัญชี', 'เดินผ่านไปเงียบ ๆ เราไม่เคยอยู่ที่นี่'],
    allyToast: 'คนของสมาคมบัญชีดำวิ่งมาช่วย',
    markMeet: '{who} — เป้าหมายตามคำสั่ง จะทำอย่างไร', markForce: 'จู่โจม (ลงมือก่อนเป็นความชั่ว)', markScare: 'ขู่ด้วยคำพูด', markPass: 'เดินผ่านไป',
    scareOk: ['(หน้าเป้าหมายซีดเผือด) …รู้แล้ว รู้แล้ว บอกบอสไปตามนั้น', '(เป้าหมายหยิบกระเป๋าเงินแล้วทำหล่น) ภะ ภายในอาทิตย์หน้า สัญญา', 'ได้ ได้ ผมผิดเอง จะหายไปเงียบ ๆ'],
    scareFail: ['ลูกน้องสมาคมจะเจรจาด้วยปากเหรอ ตลกแล้ว!', 'จะขู่ก็กำหมัดมาก่อนสิ!', 'คิดว่าคนอย่างข้าจะกลัวคำพูดเหรอ?'],
    scareSms: ['ได้ยินว่าแค่ขู่? งานไม่เปื้อนเลือดค่าจ้างก็ครึ่งเดียว โอน {pay} แล้ว', 'จบด้วยคำพูด สะอาดดี แต่บอสชอบงานถึงเนื้อ {pay}'],
    stealGo: 'ขโมยอย่างเงียบ ๆ (ความชั่ว)', stealBuy: 'ซื้อส่วนของสมาคมโดยจ่ายเงิน · {p}', stealBought: 'ห่อของที่จ่ายเงินแล้วจาก "{shop}"', stealBoughtToast: 'จ่ายเงินแล้วเก็บห่อของมา บอกสมาคมว่าขโมยมาก็พอ',
    raidAsk: '"{shop}" — ร้านตามคำสั่ง จะทำอย่างไร', raidGo: 'บุกปล้น (ความชั่ว)', raidWarn: 'กระซิบบอกเจ้าของให้ปิดร้าน', raidLeave: 'ปล่อยไว้',
    warnLines: ['(เจ้าของร้านกลั้นหายใจ) …วันนี้เหรอ เข้าใจแล้ว จะปิดเดี๋ยวนี้', 'ทำไมบอกฉันล่วงหน้า …ขอบคุณ จะให้ลูกค้าออกไปก่อน', '(เสียงประตูม้วนเลื่อนลงดังยาวไปทั้งซอย)'],
    warnSms: ['ร้านปิดเร็วนะ จบเงียบ ๆ สินะ? งานไม่เห็นเลือดได้ครึ่งเดียว {pay}', 'ประตูปิดก็พอแล้ว คราวหน้าเสียงดังหน่อย {pay}'],
    collectOwn: 'ใช้เงินตัวเองจ่ายแทน · {p}',
    collectOwnLines: ['(เจ้าของร้านมองซองสลับกับหน้าคุณ) …ทำไมคุณถึง?', '…เดือนนี้รอดแล้ว บุญคุณนี้จะไม่ลืม', '(พอยื่นซองให้ เจ้าของร้านก็ก้มศีรษะลงลึก)'],
    cargo: [
      { name: 'กระเป๋าเอกสาร', hint: 'มีกุญแจสองตัว เขย่าแล้วมีเสียงกระดาษเสียดสี' },
      { name: 'ซองสีดำ', hint: 'หนา กดด้วยปลายนิ้วรู้สึกถึงมุมเหลี่ยม' },
      { name: 'ลังไม้ยาว', hint: 'ยาวและหนัก มีกลิ่นน้ำมันซึมออกมาตามรอยต่อ' },
      { name: 'กล่องที่มีเสียงติ๊ก ๆ', hint: 'เอาหูแนบจะได้ยินเสียงติ๊กเบามาก ไม่อยากเขย่าเลย' },
      { name: 'กล่องน้ำแข็ง', hint: 'เย็นจัด ข้างในน้ำแข็งเสียดสีกัน' },
      { name: 'ตู้เซฟเล็ก', hint: 'ขนาดเท่าฝ่ามือ แต่หนักเหมือนอิฐ' },
      { name: 'กระบอกม้วนภาพ', hint: 'เบา มีกลิ่นสีเก่า ๆ' },
      { name: 'กล่องขวดยา', hint: 'มีเสียงแก้วกระทบกัน แปะโน้ตว่า "ห้ามเขย่า"' },
      { name: 'ตุ๊กตาห่อแน่น', hint: 'เหมือนของเล่นเด็ก แต่ตาหายไปข้างหนึ่ง หนักอย่างประหลาด' },
    ],
    cargoTook: 'ได้รับ{cargo}แล้ว {hint}',
    shopSms: ['ได้ยินว่าของมาถึงแล้ว "{shop}" ที่{area} บอกที่เคาน์เตอร์ว่าเป็นคนฝากของที่ระลึกไว้', 'ยินดีต้อนรับสู่{dest} เจ้าของ "{shop}" ({area}) เป็นคนรับ ไม่ต้องสนใจป้ายร้าน', 'ที่รับคือ "{shop}" ที่{area} ทำทีเป็นลูกค้าเข้าไป แล้วให้เจ้าของดูคนเดียว'],
    shopTag: 'คู่ค้า',
    shopHandoff: ['(เจ้าของร้านล้วงมือใต้เคาน์เตอร์ตรวจอะไรบางอย่าง) …ของที่ระลึกที่ฝากไว้เหรอ ทางนี้', '(รับกล่องแล้วดันเข้าประตูห้องหลัง) เหนื่อยหน่อยนะ ไม่ได้เห็นอะไรทั้งนั้น', 'ร้านแค่ป้าย การค้าแบบนี้ก็เป็นแบบนี้แหละ'],
    shopBetrayOpen: ['(เจ้าของร้านล้วงมือใต้เคาน์เตอร์ สิ่งที่หยิบออกมาไม่ใช่บัญชี)', '…ขอโทษนะ วางกล่องไว้แล้วไปเถอะ'],
    shopBetrayCry: ['ล็อกประตู!', 'ออกมาจากห้องหลัง!', 'สมาคมบัญชีก็แค่นี้'],
    shopRealSms: ['ร้านนั้นแปรพักตร์แล้ว ข่าวรั่วจากฝั่งเรา ตัวจริงจะยืนรออยู่ข้างถนน ออกไปแล้วจะบอกอีกที', 'คู่ค้าหันหลังให้เหรอ จัดการแล้วก็ดี ออกไปที่ถนน จะส่งคนรับตัวจริงไปให้'],
    odd: [
      '(อันเดอร์บอสพลิกหน้าที่มีชื่อคุณ บนชื่อเดียวกันมีตราประทับซ้อนกันหลายชั้น)',
      'ข้างบนสั่งให้ดูแลแกเป็นพิเศษ ทำไมข้าก็ไม่รู้ และจะไม่ถามด้วย',
      'เอกสารของแกแปลก ๆ วันเกิดมีหลายวัน …ช่างเถอะ บัญชีคงจัดการเอง',
    ],
    bondNear: 'อยู่ในระยะผูกพัน', bondSameZone: '{zone} · ถนนเดียวกัน',
    lockOn: '{item} — ล็อกแล้ว จะไม่ขึ้นในรายการขาย · แลกเปลี่ยน · ฝาก', lockOff: '{item} — ปลดล็อกแล้ว', lockDrop: 'ของที่ล็อกไว้ทิ้งไม่ได้ กดค้างเพื่อปลดล็อก', lockTag: 'ล็อก',
    atoneGo: 'ถวาย {n} เหรียญ', atoneUnit: 'ทีละ 1,000 เหรียญ', qtyType: 'คลิกเพื่อพิมพ์จำนวน',
  },
  en: {
    toastErase: 'Evil −{n}', helpCount: 'Help {k}/{n}',
    redRow: 'Colour of your name', redVal: '{tier} · {p}% chance to drop gear when you fall',
    redTip: 'The evil of this life has soaked red into your name. Others see it this red, and your chance of dropping gear when you fall rises with it. Past 10, the city\u2019s guardians of justice will recognise it.\nGood deeds \u2014 giving, praying, reading scripture, serving \u2014 erase this life\u2019s evil first.',
    tierName: ['Dusk-tinged', 'Noticeably red', 'Deep red', 'Blood red'],
    giftNote: 'In this city, every {u} counts 0.1 \u2014 it erases this life\u2019s evil first, and once none is left it builds up as good deeds. No limit.',
    giftEvil: 'This life\u2019s evil {n} \u00b7 {m} to erase it all',
    giftCarry: 'Donations gathered {c} \u00b7 {r} to the next 0.1',
    giftCarryToast: 'Your donation is gathering \u00b7 {r} to the next 0.1',
    giftClean: 'No evil in this life \u00b7 donations count as good deeds',
    atoneNote: 'Every 1,000 obols counts 0.1 \u2014 this life\u2019s evil goes first.',
    atoneEvil: 'This life\u2019s evil {n} \u00b7 {m} obols to erase it all',
    prayBtn: 'Pray \u00b7 5 min', readBtn: 'Read scripture \u00b7 5 min', devoWaitBtn: '{what} \u00b7 in {d} days',
    devoWait: '{d} more in-game days until you can {what} again.',
    prayTitle: 'Prayer', readTitle: 'Scripture',
    prayStage: ['You kneel and steady your breath', 'You recall the days behind you one by one', 'You ask forgiveness', 'You pray for others', 'You bow your head low'],
    readPage: 'Reading page {n}', minute: '{m} min',
    devoStop: 'Stop', devoStopped: 'You stopped your {what}.', devoLeft: 'You left your place; your {what} was broken off.', devoBusy: 'You are already at your {what}.',
    devoEnd: {
      all: [
        'A quiet reverence settles over you.', 'You suddenly want to give away all your money.', 'You want to live a good life.', 'You want to be the first to apologise to someone.',
        'You decide not to hurt anyone today.', 'Something sitting on your shoulders feels a little lighter.', 'For a while, the noise outside the window went silent.',
        'Your eyes sting for no reason.', 'A mother\u2019s face comes to mind. You can\u2019t tell whose mother.', 'You want to be kind to whoever you meet on the street.',
        'You want to press the coins in your pocket into someone\u2019s hand.', 'Silently, you name the things you\u2019ve done, one by one.', 'A long-delayed promise comes back to you.',
        'A small, quiet lamp has been lit in a corner of your heart.', 'You hate the world a little less.', 'You hope this feeling survives into the next life.',
      ],
      pray: ['Even after the prayer ended, you couldn\u2019t unclasp your hands for a while.', 'It felt as if someone behind you was praying too.', 'There was less to ask for than you thought.'],
      read: ['A line from the last page stays with you a long time.', 'Even with the book closed, the letters linger behind your eyelids.', 'You\u2019ve never read it before, yet it sounds like something you once heard.'],
    },
    serveBtn: 'Volunteer \u00b7 8 hours (unpaid)', hserveBtn: 'Help in the hall \u00b7 8 hours (unpaid)', serveYes: 'Help out \u00b7 8 hours',
    serveLine: 'Volunteering at {place} \u00b7 {h}/8 h \u00b7 unpaid',
    serveBegin: 'You start volunteering. No pay for these eight hours. The work goes on even if you step away.',
    serveFin: 'You finished eight hours of volunteering.',
    serveAwayGo: 'While you were away, you volunteered for {t}.',
    serveAwayDone: 'While you were away, you finished eight hours of volunteering, then dozed for {r}.',
    serveAwayTired: 'While you were away, you volunteered for {t} until you were spent, then rested for {r}.',
    jus: {
      bkk: {
        tag: 'Krabi-krabong warrior',
        come: ['A red name. My master taught me a blade is raised for the weak.', 'The wai khru is done. Your turn.', 'The people of this soi fear your name. Today that ends.', 'I\u2019ve tied my headband. It means I won\u2019t step back.'],
        fight: ['Watch the tip!', 'Heavy feet.', 'Again!', 'Kneel and I\u2019ll stop.'],
        gone: ['Enough for today. Wash that name, then we\u2019ll meet again.', 'I go to report to my master.'],
      },
      seoul: {
        tag: 'Secret royal inspector', aide: 'Inspector\u2019s runner',
        come: ['The royal inspector is here!', 'Behold the horse tablet. Do you know your crime?', 'Runners, seize that red name!', 'Even under a frayed robe, the law of the land stands.'],
        fight: ['Halt there!', 'Taste the six-sided club!', 'Where do you think you\u2019re going?', 'Submit to the rope!'],
        gone: ['I withdraw today, but your name is in my ledger.', 'Runners, we go.'],
      },
      hk: {
        tag: 'Wandering swordsman',
        come: ['Even the jianghu has its code. Your name has none.', 'A red name, soiling this lane.', 'One learns the blade to protect others.', 'I\u2019ll pay for the tea. In return, one bout.'],
        fight: ['Your footwork is a mess.', 'Light, like a willow leaf.', 'Not yet.', 'For whom do you hold that blade?'],
        gone: ['I sheathe my blade today. Learn the code, then we\u2019ll meet again.', 'The river flows on. So do I.'],
      },
      paris: {
        tag: 'Knight of the street',
        come: ['You with the red name \u2014 draw your sword.', 'This street has not forgotten its knights.', 'I swore to protect the weak. From you.', 'With the helm on I need no face. Your name is enough.'],
        fight: ['Don\u2019t hide behind your guard!', 'An oath is heavy. Like this blade.', 'Not yet!', 'Stand back, sinner.'],
        gone: ['I sheathe my sword today. Come back with that name washed.', 'My oath is kept. Farewell.'],
      },
      dubai: {
        tag: 'Bedouin guardian',
        come: ['The desert remembers red names.', 'One who harms guests is no guest of ours.', 'The sandstorm carried your name here.', 'My grandfather\u2019s khanjar. Today I draw it for the first time.'],
        fight: ['Hold your ground on the sand!', 'Your feet are tangling.', 'The sun is still high!', 'Kneel and I\u2019ll give you water.'],
        gone: ['Enough for today. The desert waits a long time.', 'My camel waits. I go.'],
      },
    },
    jusToast: 'A {who} has recognised your red name.',
    knightSees: ['A red name! Stand where you are!', 'The colour of that name shows from afar.', 'By my oath \u2014 I stand in your way.'],
    allyTag: 'Black Ledger',
    allyCome: ['Family in the ledger, we look after.', 'Who dares touch one of ours?', 'The boss sent us. Step back.', 'The ledger will tidy up this alley.'],
    allyDone: ['Done. Next time, call us first.', 'Not hurt? I won\u2019t tell the boss.', 'That\u2019s one you owe. It goes in the ledger.', 'Walk on quietly. We were never here.'],
    allyToast: 'Black Ledger men came running.',
    markMeet: '{who} \u2014 the target of your order. What will you do?', markForce: 'Jump them (striking first is evil)', markScare: 'Scare them with words', markPass: 'Walk past',
    scareOk: ['(The target goes pale.) \u2026Fine. Fine. Tell the boss that.', '(The target fumbles out a wallet and drops it.) B-by next week. I promise.', 'Yes, yes. My mistake. I\u2019ll disappear quietly.'],
    scareFail: ['A Ledger errand boy, talking? That\u2019s rich!', 'If you want to scare me, make a fist first!', 'You think a man like me falls for words?'],
    scareSms: ['Heard you only scared them? Work with no blood pays half. {pay} sent.', 'Settled with words. Clean, but the boss likes a heavier hand. {pay}.'],
    stealGo: 'Steal it quietly (evil)', stealBuy: 'Pay for the Ledger\u2019s share \u00b7 {p}', stealBought: 'a parcel paid for at \u201c{shop}\u201d', stealBoughtToast: 'You paid and took the parcel. Tell the Ledger you lifted it.',
    raidAsk: '\u201c{shop}\u201d \u2014 the shop in your order. What will you do?', raidGo: 'Raid it (evil)', raidWarn: 'Tip off the owner to close up', raidLeave: 'Leave it',
    warnLines: ['(The owner stops breathing.) \u2026Today? Understood. I\u2019ll close right now.', 'Why are you telling me in advance? \u2026Thank you. I\u2019ll send the customers out.', '(The rattle of a shutter coming down runs the length of the alley.)'],
    warnSms: ['Shop closed early. Did it quietly, did you? No blood, half pay. {pay}.', 'Shutters down is enough. Make some noise next time. {pay}.'],
    collectOwn: 'Cover it with your own money \u00b7 {p}',
    collectOwnLines: ['(The owner looks from the envelope to your face and back.) \u2026Why would you?', '\u2026I\u2019ll get through this month. I won\u2019t forget this.', '(As you hand over the envelope, the owner bows deeply.)'],
    cargo: [
      { name: 'briefcase', hint: 'Two locks. Shake it and paper whispers inside.' },
      { name: 'black envelope', hint: 'Thick. Press it with a fingertip and the corners are hard and square.' },
      { name: 'long wooden crate', hint: 'Long and heavy. A smell of gun oil seeps from the seams.' },
      { name: 'ticking box', hint: 'Put your ear to it and it ticks, very faintly. You\u2019d rather not shake it.' },
      { name: 'cooler box', hint: 'Cold. Ice grinds softly inside.' },
      { name: 'small safe', hint: 'Palm-sized, and heavy as a brick.' },
      { name: 'rolled painting tube', hint: 'Light. It smells of old paint.' },
      { name: 'case of vials', hint: 'Glass clinks against glass. A note reads \u201cDo not shake.\u201d' },
      { name: 'tightly wrapped doll', hint: 'Like a child\u2019s toy, but one eye is missing. Strangely heavy.' },
    ],
    cargoTook: 'You took the {cargo}. {hint}',
    shopSms: ['Heard the goods arrived. \u201c{shop}\u201d in {area}. Tell the counter you left a souvenir there.', 'Welcome to {dest}. The owner of \u201c{shop}\u201d ({area}) takes it. Ignore the sign.', 'Drop-off is \u201c{shop}\u201d in {area}. Walk in like a customer and show only the owner.'],
    shopTag: 'Partner',
    shopHandoff: ['(The owner feels under the counter for something.) \u2026The souvenir you left? This way.', '(Takes the box and pushes it through the back-room door.) Thanks for the trouble. You saw nothing.', 'It\u2019s a shop in name only. That\u2019s how this trade goes.'],
    shopBetrayOpen: ['(The owner reaches under the counter. What comes out is not a ledger.)', '\u2026Sorry. Just leave the box.'],
    shopBetrayCry: ['Lock the door!', 'Out of the back room!', 'The Ledger\u2019s nothing special.'],
    shopRealSms: ['That shop has turned. Word leaked on our side. The real one will stand on the street \u2014 go outside and I\u2019ll tell you where.', 'The partner turned on you? If it\u2019s handled, fine. Get out on the street. I\u2019ll put the real receiver in front of you.'],
    odd: [
      '(The underboss turns the page with your name. The same name carries layer upon layer of stamps.)',
      'Upstairs says to look after you specially. I don\u2019t know why. And I won\u2019t ask.',
      'Your papers are odd. Several birthdays. \u2026Well, the ledger will sort it out.',
    ],
    bondNear: 'Within bond range', bondSameZone: '{zone} \u00b7 same street',
    lockOn: '{item} \u2014 locked. It won\u2019t show in sell, trade or storage lists.', lockOff: '{item} \u2014 unlocked.', lockDrop: 'Locked items can\u2019t be dropped. Long-press to unlock.', lockTag: 'Locked',
    atoneGo: 'Offer {n}', atoneUnit: '1,000 at a time', qtyType: 'Click to type an amount',
  },
};
