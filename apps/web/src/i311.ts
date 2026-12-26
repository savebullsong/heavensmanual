/**
 * 311차: 바바오요 (에콰도르 로스리오스 · 구도심) — 도시 이름 · 공항 · 택시 · 지역 사람 여섯 · 거리의 적 넷 · 카차리의 여인 · 성실한 어부 ·
 * 나룻배와 버스 · 분양 · 은행 / 15층 마을이 옮겨 가는 시각과 텅 빈 마을.
 * 카차리의 여인은 바바오요 곁 카차리 언덕의 옛이야기에서 왔다. 두 사람의 대사는 사용자가 쓴 그대로.
 * 실존 인물 · 상표 · 실제 가게 · 실제 조직 이름은 쓰지 않는다.
 */
import type { Lang } from './i18n.ts';

export type BbRole = 'busman' | 'fisher' | 'soup' | 'fishman' | 'ferry' | 'carp';
export type BbGang = 'machetero' | 'cobrador' | 'bodega' | 'jefe';
export const BB_GANGS: BbGang[] = ['machetero', 'cobrador', 'bodega', 'jefe'];
/** 이름이 따로 있는 둘: 카차리의 여인 · 성실한 어부 */
export type BbStar = 'dama' | 'dica';
/** 거리에서 섞여 나오는 스페인어 (번역은 붙이지 않는다) */
export const BB_NATIVE = ['¡Qué calor, ñaño!', '¿A cuánto está?', 'Ahorita vengo.', 'Siga, siga, sin compromiso.', '¡Habla, serio!', 'Ya mismo llueve.', 'No sea malito…', '¡Chuta!', 'Dios le pague.', '¿Mande?'];

export interface BbStrings {
  cityShort: string; region: string; zone: string;
  airport: string; flightLine: string; landed: string; cabRumor: string[]; cabAirport: string[];
  names: Record<BbRole | BbGang | BbStar, string>; sub: Record<BbRole | BbStar, string>; look: Record<BbRole | BbStar, string>;
  lines: Record<BbRole, string[]>; mutter: Record<BbRole, string[]>;
  gang: Record<string, string | string[]>;
  hello: string[]; mafiaBoss: string; jobTag: string;
  soupShop: string; fishShop: string;
  ride: { ferry: string; ferryAsk: string; bus: string; busAsk: string; opt: string; poor: string; bye: string; ferryGo: string; busGo: string; arrived: string; stops: { ferry: string[]; bus: string[] } };
  sales: { unitShort: { baba: string }; about: { baba: string[] }; unit: { baba: string[] } };
  roof: { name: string; sub: string; inn: string; lines: string[] };
  bank: { name: string; natTax: string; natNone: string; taxSender: string; int: string; inc: string; hlt: string; pen: string; ss: string; mpf: string; teller: string[]; heir: string };
  dama: { ask: string; opts: [string, string, string]; gold: string; silver: string; me: string; gone: string; again: string; mutter: string[]; gotGold: string; gotSilver: string; meet: string; death: string };
  bullet: { gold: string; silver: string; noteGold: string; noteSilver: string; noeul: { gold: string[]; silver: string[] }; yw: { gold: string[]; silver: string[] } };
  dica: {
    title: string; step: string[]; item: string; note: string;
    ask: string[]; yes: string; no: string; ok: string; refuse: string; got: string; wait: string[]; btn: string;
    give: string; taste: string; worst: string; fall: string; crowd: string[]; chase: string; closed: string; closedSign: string; owner: string; same: string; home: string;
    after: string; drop: string; tell: string; dropped: string; sms: string; smsBack: string; mafiaGive: string; mafia: string[]; mafiaPay: string; done: string[];
  };
  well: { next: string; soon10: string; emptyOut: string[]; emptyIn: string; emptyShout: string; sign: string };
}

const ko: BbStrings = {
  cityShort: '바바오요', region: '바바오요 · 구도심', zone: '바바오요 · 구도심',
  airport: '과야킬 국제공항',
  flightLine: '초록 논이 거울 조각처럼 번쩍인다. 갈색 강 둘이 몸을 꼬다가 하나로 합쳐지고, 그 모서리에 양철 지붕의 도시가 웅크리고 있다.',
  landed: '과야킬에 내렸다. 젖은 수건 같은 공기가 얼굴에 붙는다. 바바오요까지는 논 사이로 한 시간을 더 달려야 한다.',
  cabRumor: [
    '창문 올리세요. 에어컨 때문이 아니라요.',
    '해 지면 저도 큰길만 다녀요. 골목 요금은 두 배인데, 그 돈 받고도 안 가요.',
    '오토바이에 둘이 타고 천천히 가면 고개 숙이세요. 뒷사람 손이 안 보이면 더요.',
    '카차리 언덕 얘기 들었어요? 여자가 서 있대요. 총을 고르라고 한다나. 우리 장인어른은 그 뒤로 담배를 끊었어요.',
    '우기엔 강이 1층까지 들어와요. 그래서 다들 2층에 살아요. 냉장고는 벽돌 위에 올려놓고.',
    '장례식장이 제일 잘돼요. 큰길 산타마리아요. 불이 꺼진 걸 본 적이 없어요.',
    '가게 셔터에 숫자가 적혀 있으면 이번 달 낸 집이에요. 안 적혀 있으면… 뭐, 곧 적히죠.',
    '생선국은 공원 앞에서 드세요. 해장엔 그만한 게 없어요. 어젯밤 일도 잊게 돼요.',
  ],
  cabAirport: [
    '바바오요요? 요금은 그대로인데… 해 지기 전에 들어가야 해요. 지금 출발하죠.',
    '이 길은 안 서요. 누가 손을 흔들어도, 바퀴가 터져도.',
    '양쪽이 다 논이에요. 우기엔 어디가 강이고 어디가 논인지 저도 몰라요.',
    '바나나 트럭 뒤에 붙어 가면 안전해요. 트럭은 회사에서 돈을 냈거든요.',
    '손님은 뭐 하러 가세요? 아뇨, 말하지 마세요. 모르는 게 나아요.',
    '저기 보이는 낮은 언덕이 카차리예요. 이 평평한 땅에 저거 하나 솟았죠.',
  ],
  names: {
    busman: '버스차장', fisher: '어부', soup: '생선국 장수', fishman: '민물고기 장수', ferry: '뱃사공', carp: '수상가옥 목수',
    machetero: '칼잡이', cobrador: '수금원', bodega: '창고지기', jefe: '지부장', dama: '카차리의 여인', dica: '성실한 어부',
  },
  sub: {
    busman: '문에 매달려 행선지를 외친다', fisher: '새벽 그물 · 낮잠 · 다시 그물', soup: '새벽 네 시부터 끓인 냄비', fishman: '보카치코 · 디카 · 바그레', ferry: '강 이쪽저쪽 50센트', carp: '물 위의 집을 고친다',
    dama: '', dica: '직접 만든 소스 통조림',
  },
  look: {
    busman: '버스 앞문에 한 발만 걸치고 몸은 바깥에 있다. 손가락 사이마다 접은 1달러 지폐가 끼워져 있다.',
    fisher: '밀짚모자 챙이 물때로 물결졌다. 그물코를 꿰는 손끝이 눈보다 빠르다.',
    soup: '허리에 두른 앞치마에 양파 냄새가 뱄다. 국자로 냄비를 한 번 저을 때마다 김이 얼굴을 가린다.',
    fishman: '스티로폼 상자마다 은빛 비늘이 가지런하다. 파리채와 저울을 번갈아 든다.',
    ferry: '노 한 자루로 버틴 어깨다. 물결을 보는 눈이 신호등을 보는 사람 같다.',
    carp: '귀 뒤에 연필, 허리에 망치. 발사나무 통나무를 두드려 보고 소리로 나이를 맞힌다.',
    dama: '맨발인데 발에 흙이 묻지 않았다. 상아빛 치마 밑단의 금실이 바람 없이 흔들린다. 눈을 마주치면 먼저 피할 수가 없다.',
    dica: '그물을 다 기웠는데도 자리를 뜨지 않는다. 발치의 깡통에 손으로 쓴 상표가 붙어 있다. 글씨가 반듯하다.',
  },
  lines: {
    busman: [
      '과야킬, 과야킬, 과야킬! 자리 있어요, 자리!', '잔돈 없으면 다음 정류장까지 외상이에요. 다음 정류장에서 내리면 도둑이고요.', '이 노선은 기사가 세 번 바뀌었어요. 올해만.',
      '뒷문으로 타지 마세요. 뒷문으로 타는 사람은 요금을 내려고 타는 게 아니거든요.', '우리도 매주 봉투를 내요. 버스 한 대에 얼마, 정류장 하나에 얼마.', '노래는 기사님이 골라요. 저는 볼륨만 담당해요.', '빨간 신호에 안 선다고 욕하지 마세요. 밤에는 서는 게 더 위험해요.',
    ],
    fisher: [
      '디카는 뼈가 많아. 그래서 칼집을 촘촘히 내야 해. 우리 할머니는 손톱으로 간격을 쟀지.', '물이 탁해지면 비가 온 거야. 여긴 아니고, 저 위쪽 산에.', '예전엔 그물 한 번에 자식 셋을 먹였어. 지금은 그물 세 번에 나 하나 먹여.',
      '밤엔 안 나가. 물고기 때문이 아니라, 물에 다른 게 떠다녀서.', '강 셋이 여기서 만나. 이름은 하나만 남지.', '보카치코는 진흙 맛이 나야 진짜야. 안 나면 양식이고.', '부레옥잠이 떠내려오면 상류에 물이 불었다는 편지야.',
    ],
    soup: [
      '알바코라 아니에요. 바그레예요. 강에서 났으니 강 맛이 나죠.', '유카는 으깨지 말고 그냥 드세요. 씹을 게 있어야 살아 있는 것 같잖아요.', '양파절임은 마음껏 얹으세요. 눈물 나는 건 양파 탓으로 하시고요.',
      '새벽 손님은 두 부류예요. 밤새 일한 사람, 밤새 못 잔 사람.', '한 그릇에 2달러 50. 십 년째 안 올렸어요. 대신 그릇이 조금 작아졌죠.', '치플레 넣어 드려요? 바삭할 때 부숴 넣으세요. 삼십 초만 늦어도 종이예요.', '이 냄비는 어머니 거예요. 홍수 때 제일 먼저 2층에 올린 게 이거였어요.',
    ],
    fishman: [
      '눈을 보세요, 눈! 맑으면 오늘 거, 흐리면 어제 거, 없으면… 그건 고양이 거.', '보카치코 다섯 마리에 5달러. 묶음으로 가져가세요.', '소금 발라 말린 건 석 달 가요. 우리 결혼보다 오래가는 집도 봤어요.',
      '비늘은 제가 쳐 드려요. 내장은 저기 개가 치우고요.', '디카는 싸요. 싼 데엔 이유가 있죠. 가시요, 가시.', '강이 준 거예요. 저는 그냥 얼음값만 받는 거고.', '얼음 공장이 이번 달에 두 번 섰어요. 봉투가 늦었거든요.',
    ],
    ferry: [
      '다리로 가면 공짜죠. 배로 가면 50센트고. 대신 배에선 아무도 뒤를 안 밟아요.', '가운데 앉으세요. 강은 욕심쟁이라 기울면 바로 손을 내밀어요.', '엔진은 비싸고 노는 조용해요. 조용한 게 나아요, 요즘은.',
      '저 건너가 바레이로예요. 우리 집이 물 위에 있어요. 이사할 땐 줄만 풀면 돼요.', '비 올 때 타면 우산은 드려요. 구멍은 셋이고요.', '물 가운데서 이상한 자루를 보면 못 본 척하세요. 저도 그래요.',
    ],
    carp: [
      '통나무 여섯이면 부엌, 열이면 방 하나, 열여섯이면 식구가 늘어도 돼.', '발사나무는 가벼워서 떠. 사람 마음도 좀 그랬으면 좋겠네.', '못은 안 써. 물 위에선 못이 먼저 녹슬어. 노끈이 오래가.',
      '이 집은 1년에 두 번 이사해요. 물이 오르면 이만큼, 내리면 저만큼.', '마루가 삐걱거리면 고치지 말라는 집도 있어. 누가 밤에 올라오면 알아야 한대.', '연필은 귀에 꽂는 게 아니야. 귀가 연필을 잡고 있는 거지.',
    ],
  },
  mutter: {
    busman: ['과야킬, 과야킬…', '한 자리 남았는데.', '기사님, 저 앞에 천천히.', '봉투가 금요일이었나.', '잔돈, 잔돈…'],
    fisher: ['물이 무겁네.', '코가 또 터졌어.', '바람이 바뀌었는데.', '오늘은 디카뿐이군.', '저 구름은 거짓말이야.'],
    soup: ['고수가 모자라네.', '국물 더 부어야겠다.', '유카 다 익었나.', '그릇, 그릇이 어디 갔지.', '불 좀 줄이고…'],
    fishman: ['얼음이 녹아, 얼음이.', '저리 가, 이 고양이.', '다섯에 5달러, 다섯에…', '저울이 거짓말하나.', '디카를 누가 사 가려나.'],
    ferry: ['건너실 분!', '물결이 좀 있네.', '저건 통나무야. 통나무겠지.', '50센트요, 50센트.', '노가 닳았군.'],
    carp: ['이 통나무는 스무 살.', '한 뼘 모자라네.', '끈을 다시 감아야겠어.', '물이 손가락 둘만큼 올랐다.', '연필이 어디… 아.'],
  },
  gang: {
    macheteroSub: '사탕수수밭에서 쓰던 날 · 오늘은 다른 걸 벤다',
    macheteroLook: '얼굴에 두른 수건 위로 눈만 보인다. 마체테 날은 이가 빠졌는데 갈아 둔 쪽만 하얗다.',
    macheteroLines: ['이 골목은 우리가 잘라 놓은 거야.', '날은 물에 씻으면 돼. 강이 가깝잖아.', '사탕수수나 사람이나 마디를 노려야지.', '형님이 이번 주엔 조용히 하랬는데.', '손목은 도장이야. 찍고 가.'],
    macheteroTaunt: ['거기 서. 뛰면 더 아파.', '모르는 얼굴이네. 모르는 얼굴은 비싸.', '누구 구역인지 알고 걷냐?', '가방 무거워 보인다. 끈만 잘라 줄게.', '칼 소리 들었지? 이제 네 차례야.'],
    macheteroDemand: ['통행세. 현금. 지금.', '지갑 바닥에. 손은 머리에.', '신발도 벗어. 좋은 거네.', '있는 거 다 내놔. 세지 말고.'],
    macheteroGiveUp: ['군인 차다. 흩어져.', '오늘은 날이 무뎌서 봐준다.', '얼굴 기억했다.', '강까지는 안 쫓아가.'],
    cobradorSub: '매주 금요일 · 셔터를 두 번 두드린다',
    cobradorLook: '다림질한 셔츠에 장부 한 권. 허리춤이 불룩한데 장부 때문은 아니다. 말투가 은행원보다 공손하다.',
    cobradorLines: ['“백신”은 맞으셨습니까? 가게를 지켜 주는 백신이요.', '영수증은 안 드립니다. 셔터에 번호를 적어 드리죠.', '늦으면 이자가 붙습니다. 이자는 돈이 아니고요.', '좋은 동네입니다. 계속 좋았으면 좋겠군요.', '저는 전달만 합니다. 전달하는 사람을 미워하지 마십시오.'],
    cobradorTaunt: ['실례합니다. 이번 주 것을 아직 안 주셨더군요.', '처음 뵙는 분이네요. 그럼 가입비부터.', '걸음을 멈추시는 편이 쌉니다.', '성함이? 아, 됐습니다. 장부엔 숫자만 적으니까요.', '총은 말이 막혔을 때만 씁니다. 자, 말씀해 보세요.'],
    cobradorDemand: ['봉투가 없으시면 지갑째로 받겠습니다.', '20달러요. 오늘은 20달러입니다.', '휴대폰 비밀번호도 함께 부탁드립니다.', '가족분께 전화드릴까요, 아니면 지금 주시겠습니까.'],
    cobradorGiveUp: ['다음 금요일에 뵙겠습니다.', '미수로 적어 두겠습니다.', '오늘은 수금할 집이 많아서요.', '사람을 보내겠습니다. 저보다 덜 공손한 사람을요.'],
    bodegaSub: '자물쇠 셋 · 산탄총 하나',
    bodegaLook: '열쇠 꾸러미가 허벅지까지 늘어졌다. 바나나 상자 냄새에 화약 냄새가 섞여 있다. 산탄총을 지팡이처럼 짚고 섰다.',
    bodegaLines: ['바나나야. 전부 바나나. 열어 보지 마.', '상자가 스물둘이어야 하는데 스물하나네.', '트럭이 늦으면 내가 혼나. 내가 혼나면 너도 혼나.', '이 총은 창고 거야. 나도 창고 거고.', '밤엔 쥐가 많아. 두 발로 걷는 쥐.'],
    bodegaTaunt: ['여긴 막다른 길이야. 네 길도.', '뭘 봤어? 못 봤지? 그런데 왜 뛰어.', '창고 근처엔 왜 왔어.', '한 발이면 벽까지 청소돼.', '번호판은 봤나? 봤구나.'],
    bodegaDemand: ['본 거 값 내. 싸게 해 줄게.', '가방 열어. 우리 상자인지 보자.', '신분증 두고 가. 찾으러 갈 데가 있어야지.', '현금으로 스물하나째 상자 채워.'],
    bodegaGiveUp: ['트럭 왔다. 꺼져.', '문 잠글 시간이야.', '탄이 아까워.', '쥐새끼 하나쯤은 놔주지.'],
    jefeSub: '강 이쪽은 전부 · 강 저쪽은 협상 중',
    jefeLook: '흰 구아야베라에 금줄 하나. 웃는 얼굴인데 뒤에 선 사람들이 아무도 웃지 않는다. 짧은 총을 서류 가방처럼 들었다.',
    jefeLines: ['이 도시는 강이 셋이라 좋아. 버릴 데가 셋이잖아.', '시장보다 내가 전화를 빨리 받지.', '아이들 축구화는 내가 사 줬어. 그걸로 뛰는 건 걔들 몫이고.', '조용한 게 평화야. 다들 조용하지?', '국경까지 여섯 시간. 돈은 여섯 초.'],
    jefeTaunt: ['내 구역에서 나한테 인사를 안 했네.', '용감한 건 아니고, 처음 온 거겠지.', '이 총은 말이 빨라. 나보다.', '네 이름은 필요 없어. 장례식장에서 적을 거야.', '살려 달라고 하지 마. 지겨워.'],
    jefeDemand: ['네 전 재산. 그러면 오늘은 산 걸로 해 줄게.', '무릎. 그다음 지갑.', '계좌도. 천천히 불러.', '내가 두 번 말하게 하지 마.'],
    jefeGiveUp: ['재미없군. 애들 불러.', '전화 왔다. 운이 좋네.', '강이 마르기 전에 또 보자.', '산타마리아에 자리 하나 잡아 두지.'],
  },
  hello: ['바바오요요? 강이 셋이나 모이는 데잖아요. 가방은 앞으로 메고 다니세요.', '그 동네는 새벽 생선국이 유명해요. 새벽까지 무사하면요.', '말레콘에서 해 지는 거 보셨어요? 해 지고 나서는 보지 마시고요.', '요즘 바바오요 손님은 물건보다 붕대를 많이 사 가세요.'],
  mafiaBoss: '연락책 이라이다',
  jobTag: 'SE BUSCA PERSONAL · 바로 일하실 분',
  soupShop: '생선국 냄비', fishShop: '민물고기 상자',
  ride: {
    ferry: '나룻배', ferryAsk: '어디로 저어 드릴까요? {p}예요.', bus: '시내버스', busAsk: '어디까지 가요? {p}! 빨리빨리!', opt: '{to}까지 ({p})', poor: '돈이 모자라시네요. 강은 외상이 안 돼요.', bye: '다음에 탈게요',
    ferryGo: '노가 물을 가른다. 양철 지붕들이 천천히 뒤로 물러난다.', busGo: '차장이 문을 두 번 두드린다. 버스가 서기도 전에 다시 달린다.', arrived: '{to}에 내렸다.',
    stops: { ferry: ['낡은 계단 나루', '우주새 앞 나루', '야자수 나루'], bus: ['장례식장 앞', '대성당 뒤', '시장 끝 사거리'] },
  },
  sales: {
    unitShort: { baba: '강가 이층집' },
    about: { baba: ['레시덴시알 라 리베라. 강에서 두 블록, 물은 1층까지만 들어옵니다. 매년은 아니고요.', '1층은 비워 두시는 게 관례예요. 가게로 쓰셔도 되고, 강에게 양보하셔도 되고.', '침실 둘에 욕실 하나, 부엌, 그리고 해먹 고리 넷. 해먹 고리가 제일 중요합니다.'] },
    unit: { baba: ['방 둘 · 욕실 · 부엌 · 거실. 방범창은 처음부터 달려 있습니다.', '천장 선풍기 셋 포함. 에어컨은 전기가 들어오는 날에 쓰시면 됩니다.', '등기는 깨끗합니다. 이 동네에서 깨끗한 건 등기뿐이죠.'] },
  },
  roof: {
    name: '리오 만소 호텔 옥상', sub: '강 셋이 만나는 곳을 내려다본다', inn: '난간 너머로 갈색 강과 양철 지붕이 끝까지 펼쳐진다.',
    lines: ['저쪽이 산파블로, 이쪽이 카타라마. 합쳐지면 바바오요예요. 이름을 먼저 잃는 쪽이 어디인지는 아무도 안 물어요.', '난간이 낮아요. 1982년 기준이라서요. 그때 사람들은 키가 작았거나 겁이 없었겠죠.', '밤엔 불빛을 세어 보세요. 불 꺼진 집이 이사 간 집이에요. 돌아온 집은 아직 없고요.', '비가 오는 게 보이죠? 저 논 끝에 회색 커튼이요. 십오 분 뒤면 여기예요.', '오토바이 소리가 끊기면 난간에서 떨어지세요. 아래를 보는 사람은 아래에서도 보이거든요.'],
  },
  bank: {
    name: '반코 라 코렌타다', natTax: '에콰도르 상속세', natNone: '에콰도르 상속세 면제($78,527 이하)', taxSender: '에콰도르 국세청',
    int: '이자 원천징수세', inc: '소득세', hlt: '건강보험료', pen: '연금', ss: '사회보장 분담금', mpf: '퇴직적립금',
    teller: ['번호표 뽑으시고, 헬멧은 벗어 주세요. 규칙이에요.', '달러를 쓰니까 환전은 필요 없어요. 25년째 남의 돈으로 살죠.', '큰돈 찾으시면 문 앞까지는 저희가 봐 드려요. 문 앞까지만요.'],
    heir: '에콰도르는 상속 재산 78,527달러까지 세금이 없고, 그 위로 5%에서 35%까지 올라갑니다.',
  },
  dama: {
    ask: '금 권총, 은 권총, 나 중에 무엇을 갖고 싶나요.', opts: ['금 권총', '은 권총', '당신'],
    gold: '폭력을 가져가세요.', silver: '더 이상 폭력은 싫어요.', me: '나는 상품이 아니에요.', gone: '기회는 떠났어요.', again: '…또 왔네요.',
    mutter: ['언덕이 부르면 대답하지 마세요.', '강물은 총성을 기억해요.', '다들 무언가를 골랐지요.', '…맨발이 편해요. 땅이 하는 말을 들을 수 있으니까.', '금은 무겁고, 은은 차갑고.'],
    gotGold: '금빛 총알을 얻었다', gotSilver: '은빛 총알을 얻었다', meet: '맨발의 여인이 이쪽을 본다. 거리의 소리가 한 겹 멀어진다.', death: '당신은 카차리의 여인에게 같은 권총을 두 번 골랐습니다.',
  },
  bullet: {
    gold: '금빛 총알', silver: '은빛 총알',
    noteGold: '아직 따뜻하다. 내 몸에서 나온 것 같기도 하고, 처음부터 내 것이었던 것 같기도 하다. 천국까지 가져갈 수 있다.',
    noteSilver: '차갑다. 귀에 대면 강물 소리가 난다. 천국까지 가져갈 수 있다.',
    noeul: {
      gold: ['…이것에 맞고도 손에 쥐고 왔군.', '금은 천국에서도 흔하다. 하지만 버린 폭력은 드물지. 받아 두겠다.'],
      silver: ['더는 싫다고 말한 여인을 만났나. 나도 그 말을 오래 기다렸다.', '이건 칼 곁에 두겠다. 칼을 뽑기 전에 한 번 보게.'],
    },
    yw: {
      gold: ['우와, 반짝거려요! 구슬인가요? …총알이요? 총, 총알이요?!', '안쪽에 이름을 새겨서 목걸이로 할래요. 나쁜 걸 예쁜 걸로 바꾸는 거, 천사가 하는 일이잖아요!'],
      silver: ['차가워요… 귀에 대니까 강물 소리가 나요!', '이거 저 주시는 거예요? 창가에 둘게요. 달이 뜨면 물결처럼 비칠 것 같아요.'],
    },
  },
  dica: {
    title: '성실한 어부의 통조림',
    step: ['디카 토마토소스 통조림을 다른 나라의 식당에 가져가 평가를 받는다. 어느 식당이든 좋다.', '식당 주인이 쓰러졌다. 대식자에게서 벗어난 뒤 남은 통조림을 어떻게 할지 정한다.', '어부의 답장: 식당이 아니라 검은 장부회에 가져가 보라고 한다. 어느 도시의 사무실이든 좋다.'],
    item: '디카 토마토소스 통조림', note: '상표를 손으로 썼다. “DICA — 정성을 다했습니다.” 먹으라고 만든 것이니 먹어도 될 텐데, 왠지 손이 가지 않는다.',
    ask: ['저기, 잠깐 시간 있으세요? 이상한 사람은 아니고요. 어부예요.', '디카라는 물고기를 아세요? 가시가 많아서 아무도 안 사 가요. 그래서 제가 토마토소스에 푹 졸여 봤어요. 삼 년 걸렸어요.', '이걸 수출하고 싶어요. 그런데 이 동네 사람들은 착해서 다 맛있다고만 해요. 다른 나라 식당에 가져가서, 솔직한 평가를 받아다 주실래요?'],
    yes: '맡아 볼게요', no: '바빠서요', ok: '정말요? 두 개 드릴게요! 하나는 맛보시라고, 하나는… 혹시 모르니까요. 어느 나라든 식당이면 돼요.', refuse: '아, 네. 바쁘시죠. 괜찮아요. 저는 늘 여기 있어요.',
    got: '디카 토마토소스 통조림 2개를 받았다', wait: ['다른 나라 식당 주인은 뭐라고 하던가요? 아, 아직이시구나.', '천천히 하세요. 통조림은 안 상해요. 아마도요.', '저는 상표 글씨를 다시 쓰고 있어요. 수출하려면 반듯해야 하니까.'], btn: '통조림 평가받기',
    give: '바바오요의 어부가 만든 소스인데, 솔직한 평가를 부탁드려요.', taste: '(주인이 깡통을 딴다. 숟가락이 들어갔다 나온다. 주방의 소리가 멎는다.)', worst: '최악이다.', fall: '(주인이 숟가락을 쥔 채 그대로 쓰러진다.)',
    crowd: ['앰뷸런스! 앰뷸런스 불러요!', '저 사람이 뭘 먹였어!', '숨은 쉬어요? 누가 좀 봐요!', '문 막아! 신고해!'],
    chase: '대식자들이 오고 있다 — 여기서 나가야 한다', closed: '문이 잠겨 있다. 유리에 종이가 붙어 있다. “사장님 회복 중. 언제 열지 모릅니다.”', closedSign: '영업 중지', owner: '식당 주인', same: '같은 나라에서는 다들 안다. 다른 나라의 식당에 가져가야 한다.', home: '이 도시 사람들은 착해서 맛있다고만 한다. 다른 나라로 가야 한다.',
    after: '숨을 돌렸다. 가방 속에 통조림이 하나 남았다.', drop: '남은 통조림을 버리자', tell: '일단 결과를 알려주자', dropped: '통조림을 버렸다. 뚜껑의 글씨가 끝까지 반듯했다.',
    sms: '식당 사장님이 한 숟갈 드시고 쓰러지셨어요. “최악이다”라고 하셨고요.',
    smsBack: '그렇군요… 솔직히 말씀해 주셔서 고맙습니다. 제가 손님을 잘못 골랐나 봐요. 식당이 아니라 마피아들에게 가 보세요. 검은 장부회요. 그분들은 뭐든 끝까지 드신대요.',
    mafiaGive: '이 통조림을 한번 드셔 보시죠.', mafia: ['…뭐야 이건. (한 숟갈) …….', '(두 숟갈. 세 숟갈. 깡통 바닥을 긁는 소리.)', '매우 훌륭하군. 이런 걸 만드는 사람이 아직 살아 있었나. 물건 보는 눈이 있는 친구야.', '수고비다. 1만 달러. 어부한테는 우리가 직접 연락하지. 정중하게.'],
    mafiaPay: '수고비 {p}를 받았다', done: ['연락이 왔어요! 전량 사 가신대요! 그런데 계약서에 만드는 법을 묻지 말라고 적혀 있네요. 제가 만드는데요?', '덕분에 배를 새로 칠했어요. 이름은 “정성”이에요.', '삼 년 걸린 게 헛되지 않았어요. 고맙습니다.'],
  },
  well: {
    next: '마을은 지금 {dir} 우물 · {t}에 옮겨 간다 ({m} 뒤)', soon10: '우물 바닥이 웅웅거린다 — 10분 뒤 마을이 옮겨 간다',
    emptyOut: ['문을 열고 나왔다. 마을이 없다.', '…등 뒤의 문도 사라졌다. 발밑엔 울타리가 서 있던 자국만 남았다.', '방금까지 두드리던 망치 소리가 없다. 바람만 분다.', '모닥불 자리가 아직 따뜻하다. 불 피우던 사람들은 없다.', '나만 두고 갔다.', '우물 테두리에 손을 얹었다. 물소리가 다른 곳에서 난다.'],
    emptyIn: '벽이 떨리고 문틈으로 모래가 샌다. 바깥에서 마을이 떠나는 소리가 난다.', emptyShout: '마을이 나를 두고 옮겨 갔다 — {dir} 우물', sign: '우물이 숨을 쉰다. 들리나. {t}에 마을이 움직인다. {m} 남았다.',
  },
};

const en: BbStrings = {
  cityShort: 'Babahoyo', region: 'Babahoyo · Old Town', zone: 'Babahoyo · Old Town',
  airport: 'Guayaquil International Airport',
  flightLine: 'Green rice paddies flash like shards of mirror. Two brown rivers twist around each other and become one, and at the corner crouches a town of tin roofs.',
  landed: 'You land in Guayaquil. Air like a wet towel sticks to your face. Babahoyo is another hour through the paddies.',
  cabRumor: [
    'Windows up. Not for the air conditioning.',
    'After sundown I only drive the main road. Back streets pay double, and I still won\'t go.',
    'Two people on a motorbike, going slow? Keep your head down. More so if you can\'t see the passenger\'s hands.',
    'Heard about Cacharí hill? They say a woman stands there and tells you to choose a gun. My father-in-law quit smoking after that.',
    'In the rains the river comes into the ground floor. That\'s why everyone lives upstairs, with the fridge up on bricks.',
    'The funeral home does the best business in town. Santa María, on the main road. I\'ve never seen its lights off.',
    'If there\'s a number on the shutter, that shop paid this month. If there isn\'t... well, there will be.',
    'Get your fish soup by the park. Nothing better for a hangover. You\'ll even forget what happened last night.',
  ],
  cabAirport: [
    'Babahoyo? Same fare, but we need to be in before dark. Let\'s leave now.',
    'I don\'t stop on this road. Not for a wave, not for a flat tyre.',
    'It\'s paddies on both sides. In the rains even I can\'t tell which part is river.',
    'Safest thing is to sit behind a banana truck. The company\'s already paid for the truck.',
    'What are you going there for? No, don\'t tell me. Better not to know.',
    'See that low hill? That\'s Cacharí. All this flat land, and just that one bump.',
  ],
  names: {
    busman: 'Bus conductor', fisher: 'Fisherman', soup: 'Fish soup seller', fishman: 'River fish seller', ferry: 'Boatman', carp: 'Floating-house carpenter',
    machetero: 'Machetero', cobrador: 'Collector', bodega: 'Warehouse keeper', jefe: 'Branch boss', dama: 'The Lady of Cacharí', dica: 'Earnest fisherman',
  },
  sub: {
    busman: 'Hangs off the door shouting stops', fisher: 'Nets at dawn · a nap · nets again', soup: 'On the boil since four in the morning', fishman: 'Bocachico · dica · bagre', ferry: 'Either bank, fifty cents', carp: 'Mends houses that float',
    dama: '', dica: 'Makes his own canned sauce',
  },
  look: {
    busman: 'One foot on the step, the rest of him outside the bus. A folded dollar bill between every pair of fingers.',
    fisher: 'The brim of his straw hat is rippled with waterlines. His fingertips thread the net faster than his eyes can follow.',
    soup: 'Her apron smells of onions. Each time she stirs the pot, steam hides her face.',
    fishman: 'Silver scales in tidy rows in every foam box. He swaps between a fly swatter and a scale.',
    ferry: 'Shoulders built by a single oar. He watches the current the way others watch traffic lights.',
    carp: 'A pencil behind his ear, a hammer at his hip. He knocks on a balsa log and guesses its age by the sound.',
    dama: 'She is barefoot, but there is no dirt on her feet. The gold thread at the hem of her ivory skirt stirs without wind. Once she meets your eyes, you can\'t be the first to look away.',
    dica: 'He has finished mending the net but he doesn\'t leave. The can at his feet has a handwritten label. The letters are very neat.',
  },
  lines: {
    busman: [
      'Guayaquil, Guayaquil, Guayaquil! Seats, we\'ve got seats!', 'No change? Then it\'s credit until the next stop. Get off at the next stop and it\'s theft.', 'This route has had three drivers. This year.',
      'Don\'t get on at the back. People who get on at the back aren\'t there to pay.', 'We hand over an envelope every week too. So much per bus, so much per stop.', 'The driver picks the songs. I\'m only in charge of the volume.', 'Don\'t curse us for running red lights. At night, stopping is the dangerous part.',
    ],
    fisher: [
      'Dica is all bones. You have to score it fine. My grandmother measured the gaps with her fingernail.', 'When the water turns cloudy, it has rained. Not here. Up in the hills.', 'One cast used to feed three children. Now three casts feed me.',
      'I don\'t go out at night. Not because of the fish. Other things float by.', 'Three rivers meet here. Only one keeps its name.', 'Bocachico should taste of mud. If it doesn\'t, it came from a farm.', 'When the water hyacinth drifts down, that\'s a letter from upstream. The river is rising.',
    ],
    soup: [
      'Not albacore, bagre. It comes from the river, so it tastes of the river.', 'Don\'t mash the cassava. You need something to chew to feel alive.', 'Take all the pickled onion you like. If you cry, blame the onion.',
      'Two kinds of customers at dawn. Those who worked all night, and those who couldn\'t sleep.', 'Two fifty a bowl. Same price for ten years. The bowl got a little smaller.', 'Plantain chips? Crush them in while they\'re crisp. Thirty seconds late and it\'s paper.', 'This was my mother\'s pot. In the flood it was the first thing we carried upstairs.',
    ],
    fishman: [
      'Look at the eyes! Clear means today, cloudy means yesterday, and none at all... that one\'s the cat\'s.', 'Five bocachico for five dollars. Take the bunch.', 'Salted and dried, it keeps three months. I\'ve seen marriages that didn\'t.',
      'I\'ll do the scales. That dog does the guts.', 'Dica is cheap. There\'s a reason. Bones, my friend, bones.', 'The river gave it to us. I only charge for the ice.', 'The ice plant stopped twice this month. Their envelope was late.',
    ],
    ferry: [
      'The bridge is free. My boat is fifty cents. But on a boat nobody follows you.', 'Sit in the middle. The river is greedy. Lean over and it reaches for you.', 'Engines cost money and oars are quiet. Quiet is better these days.',
      'That\'s Barreiro over there. My house is on the water. To move, I just untie the rope.', 'If it rains I\'ll lend you an umbrella. It has three holes.', 'If you see an odd sack in midstream, pretend you didn\'t. I do.',
    ],
    carp: [
      'Six logs make a kitchen, ten make a room, sixteen and you can have more children.', 'Balsa floats because it\'s light. I wish hearts were a bit like that.', 'I don\'t use nails. On water the nails rust first. Rope lasts.',
      'This house moves twice a year. Up this far when the river rises, down that far when it falls.', 'Some people tell me not to fix a creaky floor. They want to know when someone climbs aboard at night.', 'You don\'t put a pencil behind your ear. Your ear holds the pencil.',
    ],
  },
  mutter: {
    busman: ['Guayaquil, Guayaquil...', 'One seat left.', 'Driver, slow down up there.', 'Was the envelope due Friday?', 'Change, change...'],
    fisher: ['The water\'s heavy.', 'Another torn mesh.', 'The wind has turned.', 'Only dica today.', 'That cloud is lying.'],
    soup: ['Running low on coriander.', 'Needs more broth.', 'Is the cassava done?', 'Bowls, where are the bowls.', 'Turn the fire down a bit...'],
    fishman: ['The ice is melting, the ice.', 'Shoo, you cat.', 'Five for five, five for...', 'Is this scale lying?', 'Who\'s going to buy the dica?'],
    ferry: ['Anyone crossing!', 'A bit of chop today.', 'That\'s a log. It must be a log.', 'Fifty cents, fifty cents.', 'The oar\'s wearing thin.'],
    carp: ['This log is twenty years old.', 'A hand short.', 'I\'ll have to lash it again.', 'The water is up two fingers.', 'Where\'s my pencil... ah.'],
  },
  gang: {
    macheteroSub: 'A blade from the cane fields · cutting something else today',
    macheteroLook: 'Only his eyes show above the towel round his face. The machete is chipped, but the ground edge shines white.',
    macheteroLines: ['We cut this alley out ourselves.', 'You just rinse the blade. The river\'s close.', 'Cane or people, you go for the joints.', 'Boss said keep it quiet this week.', 'A wrist is a stamp. Leave yours.'],
    macheteroTaunt: ['Stop there. Running makes it hurt more.', 'Never seen that face. New faces cost more.', 'You know whose block this is?', 'Bag looks heavy. I\'ll just cut the strap.', 'Hear that blade? Your turn now.'],
    macheteroDemand: ['Toll. Cash. Now.', 'Wallet on the ground. Hands on your head.', 'Shoes too. Nice ones.', 'Everything you\'ve got. Don\'t count it.'],
    macheteroGiveUp: ['Army truck. Scatter.', 'Blade\'s dull today. Lucky you.', 'I\'ll remember your face.', 'I\'m not chasing you to the river.'],
    cobradorSub: 'Every Friday · knocks twice on the shutter',
    cobradorLook: 'An ironed shirt and a ledger. There is a bulge at his waist, and it isn\'t the ledger. He speaks more politely than a banker.',
    cobradorLines: ['Have you had your “vaccine”? The one that keeps a shop healthy.', 'We don\'t give receipts. We write the number on your shutter.', 'Late payments gather interest. The interest isn\'t money.', 'It\'s a good neighbourhood. I hope it stays that way.', 'I only deliver messages. Please don\'t hate the messenger.'],
    cobradorTaunt: ['Excuse me. You haven\'t paid for this week.', 'I don\'t believe we\'ve met. Then we start with the joining fee.', 'It is cheaper to stop walking.', 'Your name? Ah, never mind. The ledger only takes numbers.', 'I use the gun only when words run out. So, do speak.'],
    cobradorDemand: ['If there\'s no envelope, I\'ll take the whole wallet.', 'Twenty dollars. Today it is twenty dollars.', 'And your phone passcode, if you please.', 'Shall I call your family, or will you pay now?'],
    cobradorGiveUp: ['I will see you next Friday.', 'I\'ll mark it as outstanding.', 'I have many doors to knock on today.', 'I\'ll send someone. Someone less polite than me.'],
    bodegaSub: 'Three padlocks · one shotgun',
    bodegaLook: 'The keys hang down to his thigh. He smells of banana crates and gunpowder, and leans on the shotgun like a cane.',
    bodegaLines: ['It\'s bananas. All bananas. Don\'t open it.', 'Should be twenty-two crates. I count twenty-one.', 'If the truck\'s late, I get in trouble. If I get in trouble, so do you.', 'This gun belongs to the warehouse. So do I.', 'Lots of rats at night. The two-legged kind.'],
    bodegaTaunt: ['Dead end. For you too.', 'What did you see? Nothing? Then why run?', 'What are you doing near the warehouse?', 'One shot cleans you and the wall.', 'You read the number plate? You did.'],
    bodegaDemand: ['Pay for what you saw. I\'ll make it cheap.', 'Open the bag. Let\'s see if it\'s ours.', 'Leave your ID. We need to know where to find you.', 'Fill the twenty-second crate. With cash.'],
    bodegaGiveUp: ['Truck\'s here. Get lost.', 'Time to lock up.', 'Not worth the shell.', 'One rat won\'t matter.'],
    jefeSub: 'All of this bank · the other bank is under negotiation',
    jefeLook: 'A white guayabera and one gold chain. He is smiling, and nobody behind him is. He carries the short gun like a briefcase.',
    jefeLines: ['I like this town. Three rivers. Three places to throw things away.', 'I pick up the phone faster than the mayor.', 'I bought those kids their football boots. Running in them is their business.', 'Quiet is peace. Everyone\'s quiet, aren\'t they?', 'Six hours to the border. Six seconds for the money.'],
    jefeTaunt: ['You walked through my block and didn\'t say hello.', 'You\'re not brave. You\'re new.', 'This gun talks fast. Faster than me.', 'I don\'t need your name. The funeral home will write it down.', 'Don\'t beg. It bores me.'],
    jefeDemand: ['Everything you own. Then we\'ll say you lived today.', 'Knees. Then the wallet.', 'The bank account too. Read it out slowly.', 'Don\'t make me say it twice.'],
    jefeGiveUp: ['Boring. Call the boys.', 'Phone\'s ringing. Lucky you.', 'See you again before the river dries.', 'I\'ll book you a spot at Santa María.'],
  },
  hello: ['Babahoyo? Where the three rivers meet. Wear your bag in front.', 'That town is famous for fish soup at dawn. If you make it to dawn.', 'Seen the sunset from the malecón? Just don\'t stay to see what comes after.', 'Customers from Babahoyo buy more bandages than goods lately.'],
  mafiaBoss: 'Iraida, the go-between',
  jobTag: 'SE BUSCA PERSONAL · Start today',
  soupShop: 'Fish soup pot', fishShop: 'River fish crates',
  ride: {
    ferry: 'Rowing boat', ferryAsk: 'Where shall I row you? {p}.', bus: 'City bus', busAsk: 'Where to? {p}! Quick, quick!', opt: 'To {to} ({p})', poor: 'You\'re short. The river gives no credit.', bye: 'Next time',
    ferryGo: 'The oar cuts the water. Tin roofs slide slowly backwards.', busGo: 'The conductor bangs the door twice. The bus is moving again before it ever stopped.', arrived: 'You get off at {to}.',
    stops: { ferry: ['the old steps', 'the Cosmic Bird landing', 'the palm landing'], bus: ['the funeral home', 'behind the cathedral', 'the far end of the market'] },
  },
  sales: {
    unitShort: { baba: 'Two-storey house by the river' },
    about: { baba: ['Residencial La Ribera. Two blocks from the river, and the water only reaches the ground floor. Not every year.', 'People usually leave the ground floor empty. Use it as a shop, or let the river have it.', 'Two bedrooms, a bathroom, a kitchen, and four hammock hooks. The hooks matter most.'] },
    unit: { baba: ['Two bedrooms · bathroom · kitchen · living room. The window bars come with it.', 'Three ceiling fans included. Use the air conditioner on days when there is power.', 'The deed is clean. It\'s about the only clean thing around here.'] },
  },
  roof: {
    name: 'Hotel Río Manso rooftop', sub: 'Looks down on where three rivers meet', inn: 'Beyond the railing, brown water and tin roofs run to the horizon.',
    lines: ['That one is the San Pablo, this one the Catarama. Together they\'re the Babahoyo. Nobody asks which one lost its name first.', 'The railing is low. It meets the 1982 code. People were shorter then, or braver.', 'At night, count the lights. The dark houses are the ones who left. None have come back yet.', 'See the rain coming? That grey curtain past the paddies. It\'ll be here in fifteen minutes.', 'When the motorbikes go quiet, step back from the railing. Whoever looks down can be seen from below.'],
  },
  bank: {
    name: 'Banco La Correntada', natTax: 'Ecuador inheritance tax', natNone: 'Ecuador inheritance tax exempt (up to $78,527)', taxSender: 'Ecuador Tax Service',
    int: 'Withholding tax on interest', inc: 'Income tax', hlt: 'Health insurance premium', pen: 'Pension', ss: 'Social security contribution', mpf: 'Retirement savings',
    teller: ['Take a number and take off your helmet, please. House rules.', 'We use dollars, so there\'s nothing to exchange. Twenty-five years living on someone else\'s money.', 'For large withdrawals we watch over you as far as the door. Only as far as the door.'],
    heir: 'Ecuador charges nothing on inheritances up to $78,527. Above that, the rate climbs from 5% to 35%.',
  },
  dama: {
    ask: 'A golden pistol, a silver pistol, or me. Which would you like to have?', opts: ['The golden pistol', 'The silver pistol', 'You'],
    gold: 'Take the violence with you.', silver: 'I don\'t want any more violence.', me: 'I am not merchandise.', gone: 'The chance has left.', again: '...You came back.',
    mutter: ['If the hill calls, don\'t answer.', 'The river remembers every gunshot.', 'Everyone chose something.', '...Barefoot is better. You can hear what the ground says.', 'Gold is heavy. Silver is cold.'],
    gotGold: 'You got a golden bullet', gotSilver: 'You got a silver bullet', meet: 'A barefoot woman looks your way. The noise of the street moves one layer further off.', death: 'You chose the same pistol from the Lady of Cacharí twice.',
  },
  bullet: {
    gold: 'Golden bullet', silver: 'Silver bullet',
    noteGold: 'Still warm. It might have come out of your body, or it might have been yours from the start. It can be carried to heaven.',
    noteSilver: 'Cold. Hold it to your ear and you hear a river. It can be carried to heaven.',
    noeul: {
      gold: ['...You were shot with this, and still you carried it here.', 'Gold is common in heaven. Violence laid down is not. I will keep it.'],
      silver: ['So you met the woman who said she wanted no more. I have waited a long time to hear those words.', 'I will leave it beside my sword. Something to look at before I draw.'],
    },
    yw: {
      gold: ['Wow, it sparkles! Is it a bead? ...A bullet? A b-bullet?!', 'I\'ll have a name carved inside and wear it as a necklace. Turning bad things into pretty things is what angels do!'],
      silver: ['It\'s cold... and when I put it to my ear I can hear a river!', 'Is this for me? I\'ll put it by the window. I bet it ripples when the moon comes up.'],
    },
  },
  dica: {
    title: 'The earnest fisherman\'s cans',
    step: ['Take the canned dica in tomato sauce to a restaurant in another country and get an opinion. Any restaurant will do.', 'The owner collapsed. Get clear of the Great Eaters, then decide what to do with the last can.', 'The fisherman wrote back: not a restaurant, take it to the Black Ledger. Any city\'s office will do.'],
    item: 'Canned dica in tomato sauce', note: 'The label is handwritten: “DICA — made with care.” It was made to be eaten, and yet your hand won\'t go near it.',
    ask: ['Um, do you have a minute? I\'m not a strange person. I\'m a fisherman.', 'Do you know a fish called dica? It has so many bones that nobody buys it. So I stewed it down in tomato sauce. It took me three years.', 'I want to export it. But people here are kind, they all just say it\'s good. Would you take it to a restaurant in another country and bring me back an honest opinion?'],
    yes: 'I\'ll do it', no: 'I\'m busy', ok: 'Really? I\'ll give you two! One to taste, and one... just in case. Any country, as long as it\'s a restaurant.', refuse: 'Ah, right. You\'re busy. It\'s fine. I\'m always here.',
    got: 'You got 2 cans of dica in tomato sauce', wait: ['What did the restaurant abroad say? Oh, not yet.', 'Take your time. Cans don\'t go bad. Probably.', 'I\'m rewriting the labels. Exports have to look neat.'], btn: 'Get the can reviewed',
    give: 'A fisherman in Babahoyo made this sauce. He\'d like your honest opinion.', taste: '(The owner opens the can. The spoon goes in and comes out. The kitchen goes quiet.)', worst: 'This is the worst.', fall: '(The owner drops to the floor, still holding the spoon.)',
    crowd: ['Ambulance! Call an ambulance!', 'What did that person feed them?!', 'Are they breathing? Somebody check!', 'Block the door! Report it!'],
    chase: 'The Great Eaters are coming. Get out of here', closed: 'The door is locked. A note is taped to the glass: “Owner recovering. We don\'t know when we\'ll reopen.”', closedSign: 'Closed', owner: 'Restaurant owner', same: 'Everyone in this country knows it already. Take it to a restaurant abroad.', home: 'People in this town are kind and only say it\'s good. Take it to another country.',
    after: 'You catch your breath. There is one can left in your bag.', drop: 'Throw the last can away', tell: 'Tell him the result first', dropped: 'You threw the can away. The writing on the lid was neat to the last letter.',
    sms: 'The owner took one spoonful and collapsed. The words were: “This is the worst.”',
    smsBack: 'I see... Thank you for being honest. I think I chose the wrong customers. Not restaurants. Try the mafia. The Black Ledger. They say those people finish whatever they start.',
    mafiaGive: 'Would you try this can?', mafia: ['...What is this. (One spoonful.) .......', '(Two. Three. The sound of a spoon scraping the bottom.)', 'Truly excellent. The one who makes this is still alive? You have an eye for goods, friend.', 'For your trouble. Ten thousand dollars. We\'ll contact the fisherman ourselves. Politely.'],
    mafiaPay: 'You received {p} for your trouble', done: ['They got in touch! They\'re buying everything! But the contract says not to ask how it\'s made. I\'m the one who makes it?', 'Thanks to you I repainted my boat. I named her “With Care”.', 'Those three years weren\'t wasted. Thank you.'],
  },
  well: {
    next: 'The village is at the {dir} well · it moves at {t} (in {m})', soon10: 'The bottom of the well is humming. The village moves in 10 minutes',
    emptyOut: ['You open the door and step out. There is no village.', '...The door behind you is gone too. Only the marks of the fence are left at your feet.', 'The hammering from a moment ago has stopped. Only wind.', 'The campfire spot is still warm. The people who lit it are not here.', 'They left without me.', 'You rest a hand on the rim of the well. The sound of water comes from somewhere else.'],
    emptyIn: 'The walls tremble and sand leaks in round the door. Outside, the village is leaving.', emptyShout: 'The village moved without you. It went to the {dir} well', sign: 'The well is breathing. Do you hear it? The village moves at {t}. {m} left.',
  },
};

const th: BbStrings = {
  cityShort: 'บาบาโฮโย', region: 'บาบาโฮโย · ย่านเมืองเก่า', zone: 'บาบาโฮโย · ย่านเมืองเก่า',
  airport: 'สนามบินนานาชาติกัวยากิล',
  flightLine: 'นาข้าวสีเขียววับเหมือนเศษกระจก แม่น้ำสีน้ำตาลสองสายบิดพันกันแล้วรวมเป็นสายเดียว ตรงมุมนั้นมีเมืองหลังคาสังกะสีหมอบอยู่',
  landed: 'ลงที่กัวยากิล อากาศเหมือนผ้าขนหนูเปียกแปะหน้า กว่าจะถึงบาบาโฮโยต้องวิ่งผ่านนาข้าวอีกหนึ่งชั่วโมง',
  cabRumor: [
    'ปิดกระจกด้วยครับ ไม่ใช่เพราะแอร์หรอก',
    'พอมืดแล้วผมวิ่งแต่ถนนใหญ่ เข้าซอยได้ค่าโดยสารสองเท่า แต่ก็ไม่ไปอยู่ดี',
    'ถ้ามอเตอร์ไซค์ซ้อนสองขี่ช้า ๆ ให้ก้มหัวไว้ ยิ่งมองไม่เห็นมือคนซ้อนยิ่งต้องก้ม',
    'เคยได้ยินเรื่องเนินกาชารีไหม เขาว่ามีผู้หญิงยืนอยู่ บอกให้เลือกปืน พ่อตาผมเจอแล้วเลิกบุหรี่เลย',
    'หน้าฝนแม่น้ำเข้ามาถึงชั้นหนึ่ง คนเลยอยู่ชั้นสองกันหมด ตู้เย็นก็ยกวางบนอิฐ',
    'ที่ขายดีที่สุดคือร้านจัดงานศพ ซานตามาเรียบนถนนใหญ่ ไม่เคยเห็นปิดไฟเลย',
    'ถ้าประตูร้านมีเลขเขียนอยู่ แปลว่าเดือนนี้จ่ายแล้ว ถ้ายังไม่มี… เดี๋ยวก็มี',
    'ซุปปลาต้องกินหน้าสวน แก้เมาค้างดีที่สุด ลืมเรื่องเมื่อคืนไปเลย',
  ],
  cabAirport: [
    'บาบาโฮโยเหรอ ราคาเท่าเดิม แต่ต้องเข้าเมืองก่อนมืด ออกตอนนี้เลยดีกว่า',
    'ถนนเส้นนี้ผมไม่จอด ใครโบกก็ไม่จอด ยางแตกก็ไม่จอด',
    'สองข้างทางเป็นนาหมด หน้าฝนผมเองยังแยกไม่ออกว่าตรงไหนแม่น้ำ',
    'ขับตามรถบรรทุกกล้วยปลอดภัยที่สุด บริษัทเขาจ่ายค่าผ่านทางให้รถแล้ว',
    'จะไปทำอะไรเหรอ ไม่ ๆ อย่าบอก ไม่รู้ดีกว่า',
    'เนินเตี้ย ๆ นั่นคือกาชารี ที่ราบทั้งแถบมีนูนขึ้นมาแค่ลูกเดียว',
  ],
  names: {
    busman: 'กระเป๋ารถเมล์', fisher: 'ชาวประมง', soup: 'คนขายซุปปลา', fishman: 'คนขายปลาน้ำจืด', ferry: 'คนพายเรือ', carp: 'ช่างไม้เรือนแพ',
    machetero: 'มือมีดพร้า', cobrador: 'คนเก็บเงิน', bodega: 'คนเฝ้าโกดัง', jefe: 'หัวหน้าสาขา', dama: 'หญิงแห่งกาชารี', dica: 'ชาวประมงผู้ตั้งใจ',
  },
  sub: {
    busman: 'ห้อยประตูรถตะโกนปลายทาง', fisher: 'ทอดแหเช้ามืด · งีบ · ทอดแหอีก', soup: 'หม้อที่ต้มมาตั้งแต่ตีสี่', fishman: 'โบกาชิโก · ดิกา · บาเกร', ferry: 'ข้ามฝั่งห้าสิบเซ็นต์', carp: 'ซ่อมบ้านที่ลอยน้ำ',
    dama: '', dica: 'ซอสกระป๋องทำเอง',
  },
  look: {
    busman: 'วางเท้าข้างเดียวที่บันได ตัวที่เหลืออยู่นอกรถ ซอกนิ้วทุกซอกหนีบแบงก์หนึ่งดอลลาร์พับไว้',
    fisher: 'ปีกหมวกฟางเป็นคลื่นเพราะคราบน้ำ ปลายนิ้วที่ร้อยตาข่ายเร็วกว่าสายตา',
    soup: 'ผ้ากันเปื้อนมีกลิ่นหอมแดง ทุกครั้งที่คนหม้อ ไอน้ำก็บังหน้า',
    fishman: 'ในกล่องโฟมทุกใบเรียงเกล็ดสีเงินเป็นระเบียบ มือสลับถือไม้ตีแมลงวันกับตาชั่ง',
    ferry: 'ไหล่ที่เกิดจากพายเล่มเดียว มองกระแสน้ำเหมือนคนอื่นมองไฟจราจร',
    carp: 'ดินสอทัดหู ค้อนห้อยเอว เคาะซุงบัลซาแล้วทายอายุจากเสียง',
    dama: 'เธอเท้าเปล่าแต่ไม่มีดินติดเลย ดิ้นทองที่ชายกระโปรงสีงาช้างไหวทั้งที่ไม่มีลม พอสบตาแล้ว เราหลบก่อนไม่ได้',
    dica: 'ปะแหเสร็จแล้วแต่ยังไม่ลุกไปไหน กระป๋องข้างเท้าติดฉลากเขียนมือ ตัวหนังสือเรียบร้อยมาก',
  },
  lines: {
    busman: [
      'กัวยากิล กัวยากิล กัวยากิล! มีที่นั่ง มีที่!', 'ไม่มีเศษก็ติดไว้ถึงป้ายหน้า แต่ถ้าลงป้ายหน้าเรียกว่าขโมย', 'สายนี้เปลี่ยนคนขับมาสามคนแล้ว แค่ปีนี้',
      'อย่าขึ้นประตูหลัง คนที่ขึ้นประตูหลังไม่ได้ขึ้นมาจ่ายค่ารถ', 'พวกเราก็ส่งซองทุกอาทิตย์ รถคันละเท่านี้ ป้ายละเท่านี้', 'เพลงคนขับเลือก ผมดูแลแค่เสียงดังเบา', 'อย่าด่าที่ไม่จอดไฟแดง กลางคืนจอดอันตรายกว่า',
    ],
    fisher: [
      'ปลาดิกาก้างเยอะ ต้องบั้งให้ถี่ ยายผมใช้เล็บวัดระยะ', 'น้ำขุ่นแปลว่าฝนตกแล้ว ไม่ใช่ที่นี่ บนเขาโน่น', 'เมื่อก่อนทอดแหทีเดียวเลี้ยงลูกได้สามคน ตอนนี้ทอดสามทีเลี้ยงผมได้คนเดียว',
      'กลางคืนไม่ออก ไม่ใช่เพราะปลา เพราะมีอย่างอื่นลอยมา', 'แม่น้ำสามสายมาเจอกันที่นี่ แต่เหลือชื่อเดียว', 'โบกาชิโกต้องมีกลิ่นโคลนถึงจะของจริง ถ้าไม่มีก็ปลาเลี้ยง', 'ผักตบลอยมาแปลว่าต้นน้ำส่งจดหมายมา น้ำกำลังขึ้น',
    ],
    soup: [
      'ไม่ใช่ปลาทูน่าขาวนะ ปลาบาเกร มาจากแม่น้ำก็ต้องมีรสแม่น้ำ', 'มันสำปะหลังอย่าบดนะ ต้องมีอะไรให้เคี้ยวถึงจะรู้สึกว่ามีชีวิต', 'หอมดองตักได้ตามใจ น้ำตาไหลก็โทษหอมไป',
      'ลูกค้าเช้ามืดมีสองพวก พวกทำงานทั้งคืน กับพวกนอนไม่หลับทั้งคืน', 'ชามละสองเหรียญห้าสิบ ไม่ขึ้นมาสิบปี แค่ชามเล็กลงนิดหนึ่ง', 'ใส่กล้วยฉาบไหม บี้ใส่ตอนยังกรอบ ช้าสามสิบวิก็เป็นกระดาษ', 'หม้อนี้ของแม่ ตอนน้ำท่วมเป็นของชิ้นแรกที่ยกขึ้นชั้นสอง',
    ],
    fishman: [
      'ดูตาสิ ตา! ใสคือของวันนี้ ขุ่นคือของเมื่อวาน ไม่มีตา… อันนั้นของแมว', 'โบกาชิโกห้าตัวห้าเหรียญ เอาไปทั้งพวงเลย', 'ทาเกลือตากแห้งอยู่ได้สามเดือน บางคู่แต่งงานยังไม่นานเท่านี้',
      'เกล็ดผมขอดให้ ส่วนไส้หมาตัวนั้นจัดการ', 'ดิกาถูก ถูกก็มีเหตุผล ก้างไง ก้าง', 'แม่น้ำให้มา ผมคิดแค่ค่าน้ำแข็ง', 'เดือนนี้โรงน้ำแข็งหยุดสองครั้ง ซองไปช้า',
    ],
    ferry: [
      'เดินข้ามสะพานฟรี ลงเรือห้าสิบเซ็นต์ แต่บนเรือไม่มีใครเดินตาม', 'นั่งตรงกลางนะ แม่น้ำมันโลภ เอียงเมื่อไรมันยื่นมือมาทันที', 'เครื่องยนต์แพง พายเงียบ สมัยนี้เงียบดีกว่า',
      'ฝั่งโน้นคือบาร์เรย์โร บ้านผมอยู่บนน้ำ จะย้ายบ้านก็แค่แก้เชือก', 'ถ้าฝนตกมีร่มให้ มีรูสามรู', 'ถ้าเห็นกระสอบแปลก ๆ กลางน้ำ ให้ทำเป็นไม่เห็น ผมก็ทำแบบนั้น',
    ],
    carp: [
      'ซุงหกท่อนได้ครัว สิบท่อนได้ห้อง สิบหกท่อนมีลูกเพิ่มได้', 'บัลซาลอยเพราะมันเบา ใจคนเบาแบบนี้บ้างก็ดี', 'ไม่ใช้ตะปู อยู่บนน้ำตะปูขึ้นสนิมก่อน เชือกทนกว่า',
      'บ้านหลังนี้ย้ายปีละสองครั้ง น้ำขึ้นก็มาตรงนี้ น้ำลงก็ไปตรงโน้น', 'บางบ้านสั่งว่าพื้นเอี๊ยดไม่ต้องซ่อม เขาอยากรู้ว่ามีใครขึ้นมากลางคืน', 'ดินสอไม่ได้ทัดหูนะ หูต่างหากที่จับดินสอไว้',
    ],
  },
  mutter: {
    busman: ['กัวยากิล กัวยากิล…', 'เหลืออีกที่เดียว', 'พี่คนขับ ข้างหน้าช้า ๆ', 'ซองต้องส่งวันศุกร์หรือเปล่านะ', 'เศษตังค์ เศษตังค์…'],
    fisher: ['น้ำหนักอึ้งเลยวันนี้', 'ตาแหขาดอีกแล้ว', 'ลมเปลี่ยนทิศ', 'วันนี้มีแต่ดิกา', 'เมฆก้อนนั้นโกหก'],
    soup: ['ผักชีจะหมดแล้ว', 'ต้องเติมน้ำซุปอีก', 'มันสุกหรือยัง', 'ชาม ชามไปไหนหมด', 'เบาไฟหน่อย…'],
    fishman: ['น้ำแข็งละลาย น้ำแข็ง', 'ไปโน่นเลย เจ้าแมว', 'ห้าตัวห้าเหรียญ ห้าตัว…', 'ตาชั่งโกหกหรือเปล่า', 'ใครจะซื้อดิกากันนะ'],
    ferry: ['ข้ามฟากไหมครับ!', 'น้ำมีคลื่นนิดหน่อย', 'นั่นซุง น่าจะซุงแหละ', 'ห้าสิบเซ็นต์ ห้าสิบเซ็นต์', 'พายสึกแล้ว'],
    carp: ['ซุงท่อนนี้ยี่สิบปี', 'ขาดไปคืบหนึ่ง', 'ต้องมัดเชือกใหม่', 'น้ำขึ้นมาสองนิ้ว', 'ดินสออยู่ไหน… อ้อ'],
  },
  gang: {
    macheteroSub: 'มีดจากไร่อ้อย · วันนี้ฟันอย่างอื่น',
    macheteroLook: 'เห็นแค่ตาเหนือผ้าที่พันหน้า คมมีดพร้าบิ่น แต่ด้านที่ลับไว้ขาววับ',
    macheteroLines: ['ซอยนี้พวกข้าฟันทางไว้เอง', 'มีดล้างน้ำก็หาย แม่น้ำอยู่ใกล้แค่นี้', 'อ้อยหรือคน ก็ต้องเล็งที่ข้อ', 'ลูกพี่สั่งว่าอาทิตย์นี้ให้เงียบ ๆ', 'ข้อมือก็เหมือนตราประทับ ประทับแล้วค่อยไป'],
    macheteroTaunt: ['หยุดตรงนั้น วิ่งแล้วเจ็บกว่า', 'หน้าไม่คุ้น หน้าใหม่ราคาแพง', 'รู้ไหมว่าเดินอยู่ถิ่นใคร', 'กระเป๋าดูหนักนะ เดี๋ยวตัดสายให้', 'ได้ยินเสียงมีดไหม ตาแกแล้ว'],
    macheteroDemand: ['ค่าผ่านทาง เงินสด เดี๋ยวนี้', 'วางกระเป๋าตังค์ลงพื้น มือไว้บนหัว', 'รองเท้าด้วย คู่นี้สวย', 'มีเท่าไรเอามาให้หมด ไม่ต้องนับ'],
    macheteroGiveUp: ['รถทหารมา แยกย้าย', 'วันนี้มีดทื่อ ถือว่าโชคดี', 'จำหน้าไว้แล้ว', 'ข้าไม่ตามไปถึงแม่น้ำหรอก'],
    cobradorSub: 'ทุกวันศุกร์ · เคาะประตูเหล็กสองที',
    cobradorLook: 'เสื้อเชิ้ตรีดเรียบกับสมุดบัญชีหนึ่งเล่ม เอวตุงแต่ไม่ใช่เพราะสมุด พูดจาสุภาพกว่าพนักงานธนาคาร',
    cobradorLines: ['ฉีด “วัคซีน” หรือยังครับ วัคซีนที่คุ้มครองร้านน่ะครับ', 'ใบเสร็จไม่มีครับ เราจะเขียนเลขไว้ที่ประตูให้', 'จ่ายช้ามีดอกเบี้ย และดอกเบี้ยไม่ใช่เงินครับ', 'ย่านนี้ดีนะครับ อยากให้ดีแบบนี้ต่อไป', 'ผมแค่ส่งข่าว อย่าเกลียดคนส่งข่าวเลยครับ'],
    cobradorTaunt: ['ขอโทษครับ ของอาทิตย์นี้ยังไม่ได้ให้นะครับ', 'เพิ่งเคยเจอกัน งั้นเริ่มจากค่าสมัครก่อน', 'หยุดเดินจะถูกกว่าครับ', 'ชื่ออะไรครับ อ้อ ไม่เป็นไร ในบัญชีเขียนแต่ตัวเลข', 'ปืนใช้ตอนหมดคำพูดเท่านั้น เชิญพูดครับ'],
    cobradorDemand: ['ถ้าไม่มีซอง ขอรับทั้งกระเป๋าเลยครับ', 'ยี่สิบเหรียญครับ วันนี้ยี่สิบเหรียญ', 'รบกวนรหัสมือถือด้วยครับ', 'ให้โทรหาครอบครัว หรือจะจ่ายเลยครับ'],
    cobradorGiveUp: ['ศุกร์หน้าพบกันครับ', 'ผมจะลงว่าค้างชำระ', 'วันนี้มีอีกหลายบ้านต้องไปครับ', 'เดี๋ยวส่งคนมา คนที่สุภาพน้อยกว่าผม'],
    bodegaSub: 'แม่กุญแจสามตัว · ลูกซองหนึ่งกระบอก',
    bodegaLook: 'พวงกุญแจห้อยถึงต้นขา กลิ่นลังกล้วยปนกลิ่นดินปืน ยืนยันลูกซองเหมือนไม้เท้า',
    bodegaLines: ['กล้วย กล้วยทั้งนั้น อย่าเปิด', 'ต้องมียี่สิบสองลัง นับได้ยี่สิบเอ็ด', 'รถมาช้าข้าโดนด่า ข้าโดนด่าแกก็โดนด้วย', 'ปืนนี้ของโกดัง ข้าก็ของโกดัง', 'กลางคืนหนูเยอะ หนูที่เดินสองขา'],
    bodegaTaunt: ['ตรงนี้ทางตัน ทางของแกก็ด้วย', 'เห็นอะไร ไม่เห็นใช่ไหม แล้ววิ่งทำไม', 'มาทำอะไรแถวโกดัง', 'นัดเดียวสะอาดไปถึงกำแพง', 'เห็นป้ายทะเบียนไหม เห็นสินะ'],
    bodegaDemand: ['จ่ายค่าที่เห็นมา คิดให้ถูก ๆ', 'เปิดกระเป๋า ดูซิว่าของเราหรือเปล่า', 'ทิ้งบัตรประชาชนไว้ จะได้รู้ว่าต้องไปหาที่ไหน', 'เอาเงินสดมาเติมลังที่ยี่สิบสอง'],
    bodegaGiveUp: ['รถมาแล้ว ไปให้พ้น', 'ได้เวลาปิดประตู', 'เสียดายลูกปืน', 'หนูตัวเดียวปล่อยไปก็ได้'],
    jefeSub: 'ฝั่งนี้ทั้งหมด · ฝั่งโน้นกำลังเจรจา',
    jefeLook: 'กัวยาเบราขาวกับสร้อยทองหนึ่งเส้น เขายิ้ม แต่คนข้างหลังไม่มีใครยิ้ม ถือปืนสั้นเหมือนถือกระเป๋าเอกสาร',
    jefeLines: ['เมืองนี้ดี มีแม่น้ำสามสาย มีที่ทิ้งสามที่', 'ฉันรับโทรศัพท์เร็วกว่านายกเทศมนตรี', 'รองเท้าบอลเด็ก ๆ ฉันซื้อให้ ส่วนจะวิ่งไปไหนเรื่องของพวกมัน', 'ความเงียบคือสันติภาพ ทุกคนเงียบดีใช่ไหม', 'ถึงชายแดนหกชั่วโมง เงินหกวินาที'],
    jefeTaunt: ['เดินในถิ่นฉันแต่ไม่ทักฉัน', 'ไม่ใช่กล้าหรอก เพิ่งมาครั้งแรกสินะ', 'ปืนกระบอกนี้พูดเร็ว เร็วกว่าฉัน', 'ชื่อแกไม่ต้องบอก เดี๋ยวร้านจัดงานศพเขียนให้', 'อย่าขอชีวิต น่าเบื่อ'],
    jefeDemand: ['ทั้งหมดที่มี แล้ววันนี้จะถือว่าแกรอด', 'คุกเข่า แล้วก็กระเป๋าตังค์', 'บัญชีธนาคารด้วย บอกช้า ๆ', 'อย่าให้ฉันพูดสองครั้ง'],
    jefeGiveUp: ['น่าเบื่อ เรียกเด็ก ๆ กลับ', 'มีสายเข้า โชคดีไป', 'ไว้เจอกันก่อนแม่น้ำแห้ง', 'เดี๋ยวจองที่ซานตามาเรียไว้ให้'],
  },
  hello: ['บาบาโฮโยเหรอคะ ที่แม่น้ำสามสายมาเจอกันนี่นา สะพายกระเป๋าไว้ข้างหน้านะคะ', 'ที่นั่นขึ้นชื่อเรื่องซุปปลาตอนเช้ามืดค่ะ ถ้าอยู่รอดถึงเช้ามืดนะคะ', 'ได้ดูพระอาทิตย์ตกที่ริมน้ำหรือยังคะ แต่อย่าอยู่ดูหลังพระอาทิตย์ตกนะคะ', 'ช่วงนี้ลูกค้าจากบาบาโฮโยซื้อผ้าพันแผลมากกว่าของอย่างอื่นอีกค่ะ'],
  mafiaBoss: 'อิราอิดา คนประสานงาน',
  jobTag: 'SE BUSCA PERSONAL · เริ่มงานวันนี้',
  soupShop: 'หม้อซุปปลา', fishShop: 'ลังปลาน้ำจืด',
  ride: {
    ferry: 'เรือพาย', ferryAsk: 'จะให้พายไปไหนครับ {p}', bus: 'รถเมล์ในเมือง', busAsk: 'ไปลงไหน {p}! เร็ว ๆ!', opt: 'ไป{to} ({p})', poor: 'เงินไม่พอครับ แม่น้ำไม่รับเชื่อ', bye: 'ไว้คราวหน้า',
    ferryGo: 'พายแหวกน้ำ หลังคาสังกะสีค่อย ๆ ถอยไปข้างหลัง', busGo: 'กระเป๋ารถทุบประตูสองที รถยังไม่ทันจอดก็ออกอีกแล้ว', arrived: 'ลงที่{to}แล้ว',
    stops: { ferry: ['ท่าบันไดเก่า', 'ท่าหน้านกจักรวาล', 'ท่าต้นปาล์ม'], bus: ['หน้าร้านจัดงานศพ', 'หลังมหาวิหาร', 'สี่แยกท้ายตลาด'] },
  },
  sales: {
    unitShort: { baba: 'บ้านสองชั้นริมน้ำ' },
    about: { baba: ['เรซิเดนเซียล ลา ริเบรา ห่างแม่น้ำสองช่วงตึก น้ำเข้าแค่ชั้นหนึ่งค่ะ ไม่ใช่ทุกปีนะคะ', 'ปกติชั้นหนึ่งเขาปล่อยว่างกัน จะทำร้านก็ได้ จะยกให้แม่น้ำก็ได้', 'สองห้องนอน หนึ่งห้องน้ำ ครัว และห่วงแขวนเปลสี่ห่วง ห่วงเปลสำคัญที่สุดค่ะ'] },
    unit: { baba: ['สองห้องนอน · ห้องน้ำ · ครัว · ห้องนั่งเล่น เหล็กดัดติดมาให้แล้ว', 'แถมพัดลมเพดานสามตัว ส่วนแอร์ใช้ได้ในวันที่ไฟมา', 'โฉนดสะอาดค่ะ แถวนี้ของสะอาดก็มีแค่โฉนด'] },
  },
  roof: {
    name: 'ดาดฟ้าโรงแรมริโอ มันโซ', sub: 'มองลงไปเห็นจุดที่แม่น้ำสามสายมาพบกัน', inn: 'พ้นราวกั้นไปคือแม่น้ำสีน้ำตาลกับหลังคาสังกะสีสุดลูกหูลูกตา',
    lines: ['ฝั่งโน้นซานปาโบล ฝั่งนี้กาตารามา รวมกันแล้วเรียกบาบาโฮโย ไม่มีใครถามว่าสายไหนเสียชื่อก่อน', 'ราวกั้นเตี้ยนะ ทำตามมาตรฐานปี 1982 คนสมัยนั้นคงตัวเตี้ย หรือไม่ก็ใจกล้า', 'กลางคืนลองนับไฟดู บ้านที่มืดคือบ้านที่ย้ายออก ที่กลับมายังไม่มี', 'เห็นฝนไหม ม่านเทา ๆ ปลายนานั่น อีกสิบห้านาทีก็ถึงนี่', 'ถ้าเสียงมอเตอร์ไซค์เงียบ ให้ถอยจากราว คนที่มองลงไป คนข้างล่างก็มองเห็นเหมือนกัน'],
  },
  bank: {
    name: 'บังโก ลา กอร์เรนตาดา', natTax: 'ภาษีมรดกเอกวาดอร์', natNone: 'ยกเว้นภาษีมรดกเอกวาดอร์ (ไม่เกิน $78,527)', taxSender: 'กรมสรรพากรเอกวาดอร์',
    int: 'ภาษีหัก ณ ที่จ่ายของดอกเบี้ย', inc: 'ภาษีเงินได้', hlt: 'เบี้ยประกันสุขภาพ', pen: 'บำนาญ', ss: 'เงินสมทบประกันสังคม', mpf: 'เงินออมเกษียณ',
    teller: ['กดบัตรคิวแล้วถอดหมวกกันน็อกด้วยนะคะ เป็นกฎค่ะ', 'เราใช้ดอลลาร์ ไม่ต้องแลกเงินค่ะ ใช้เงินคนอื่นมายี่สิบห้าปีแล้ว', 'ถอนก้อนใหญ่เราดูแลให้ถึงหน้าประตูค่ะ แค่ถึงหน้าประตูนะคะ'],
    heir: 'เอกวาดอร์ไม่เก็บภาษีมรดกจนถึง 78,527 ดอลลาร์ เกินกว่านั้นไต่จาก 5% ถึง 35%',
  },
  dama: {
    ask: 'ปืนทอง ปืนเงิน หรือฉัน คุณอยากได้อะไร', opts: ['ปืนทอง', 'ปืนเงิน', 'คุณ'],
    gold: 'เอาความรุนแรงไปสิ', silver: 'ไม่เอาความรุนแรงอีกแล้ว', me: 'ฉันไม่ใช่สินค้า', gone: 'โอกาสจากไปแล้ว', again: '…กลับมาอีกแล้วสินะ',
    mutter: ['ถ้าเนินเขาเรียก อย่าขานรับ', 'แม่น้ำจำเสียงปืนได้', 'ทุกคนเลือกอะไรสักอย่าง', '…เท้าเปล่าดีกว่า จะได้ยินว่าแผ่นดินพูดอะไร', 'ทองหนัก เงินเย็น'],
    gotGold: 'ได้กระสุนสีทอง', gotSilver: 'ได้กระสุนสีเงิน', meet: 'หญิงเท้าเปล่ามองมาทางนี้ เสียงถนนถอยห่างออกไปหนึ่งชั้น', death: 'คุณเลือกปืนกระบอกเดิมจากหญิงแห่งกาชารีสองครั้ง',
  },
  bullet: {
    gold: 'กระสุนสีทอง', silver: 'กระสุนสีเงิน',
    noteGold: 'ยังอุ่นอยู่ เหมือนออกมาจากตัวเรา หรือเหมือนเป็นของเรามาตั้งแต่แรก นำไปถึงสวรรค์ได้',
    noteSilver: 'เย็น แนบหูแล้วได้ยินเสียงแม่น้ำ นำไปถึงสวรรค์ได้',
    noeul: {
      gold: ['…โดนสิ่งนี้ยิงแล้วยังกำมาถึงที่นี่', 'ทองบนสวรรค์มีมากมาย แต่ความรุนแรงที่ถูกวางลงนั้นหายาก ข้าจะรับไว้'],
      silver: ['พบหญิงที่บอกว่าไม่เอาอีกแล้วหรือ ข้าก็รอคำนั้นมานาน', 'ข้าจะวางไว้ข้างดาบ จะได้มองมันก่อนชักดาบ'],
    },
    yw: {
      gold: ['ว้าว วิบวับ! ลูกปัดเหรอคะ …กระสุน? กระ กระสุนเหรอคะ?!', 'จะสลักชื่อข้างในแล้วทำเป็นสร้อยค่ะ เปลี่ยนของไม่ดีให้สวย นั่นแหละงานของนางฟ้า!'],
      silver: ['เย็นจัง… แนบหูแล้วได้ยินเสียงแม่น้ำด้วยค่ะ!', 'ให้หนูเหรอคะ จะวางไว้ริมหน้าต่างนะคะ พอพระจันทร์ขึ้นคงสะท้อนเหมือนระลอกน้ำ'],
    },
  },
  dica: {
    title: 'ปลากระป๋องของชาวประมงผู้ตั้งใจ',
    step: ['นำปลาดิกาในซอสมะเขือเทศไปให้ร้านอาหารในประเทศอื่นชิมแล้วขอความเห็น ร้านไหนก็ได้', 'เจ้าของร้านล้มลงแล้ว หนีผู้เขมือบให้พ้น แล้วค่อยตัดสินใจว่าจะทำอย่างไรกับกระป๋องที่เหลือ', 'ชาวประมงตอบมาว่า ไม่ใช่ร้านอาหาร ให้เอาไปที่สมาคมบัญชีดำ สำนักงานเมืองไหนก็ได้'],
    item: 'ปลาดิกาในซอสมะเขือเทศกระป๋อง', note: 'ฉลากเขียนมือว่า “DICA — ทำด้วยใจ” ทำมาให้กินก็น่าจะกินได้ แต่มือกลับไม่ยอมเอื้อมไป',
    ask: ['เอ่อ พอมีเวลาไหมครับ ไม่ใช่คนแปลกหน้าอันตรายนะครับ เป็นชาวประมง', 'รู้จักปลาดิกาไหมครับ ก้างเยอะจนไม่มีใครซื้อ ผมเลยเอามาเคี่ยวในซอสมะเขือเทศ ใช้เวลาสามปี', 'ผมอยากส่งออก แต่คนแถวนี้ใจดี บอกแต่ว่าอร่อย ช่วยเอาไปให้ร้านอาหารประเทศอื่นชิม แล้วเอาความเห็นตรง ๆ กลับมาบอกได้ไหมครับ'],
    yes: 'จะลองดูให้', no: 'ไม่ว่าง', ok: 'จริงเหรอครับ ให้สองกระป๋องเลย! กระป๋องหนึ่งให้ชิม อีกกระป๋อง… เผื่อไว้ครับ ประเทศไหนก็ได้ ขอให้เป็นร้านอาหาร', refuse: 'อ๋อ ครับ คงยุ่งอยู่ ไม่เป็นไรครับ ผมอยู่ตรงนี้ตลอด',
    got: 'ได้ปลาดิกาในซอสมะเขือเทศ 2 กระป๋อง', wait: ['ร้านที่ต่างประเทศว่ายังไงบ้างครับ อ๋อ ยังเหรอ', 'ไม่ต้องรีบครับ ปลากระป๋องไม่เสีย มั้งครับ', 'ผมกำลังเขียนฉลากใหม่ ของส่งออกต้องเรียบร้อย'], btn: 'ขอความเห็นเรื่องปลากระป๋อง',
    give: 'ชาวประมงที่บาบาโฮโยทำซอสนี้ครับ ขอความเห็นตรง ๆ หน่อย', taste: '(เจ้าของร้านเปิดกระป๋อง ช้อนจมลงไปแล้วยกขึ้น เสียงในครัวเงียบลง)', worst: 'แย่ที่สุด', fall: '(เจ้าของร้านล้มลงทั้งที่ยังกำช้อนอยู่)',
    crowd: ['รถพยาบาล! เรียกรถพยาบาลที!', 'คนนั้นเอาอะไรให้กินน่ะ!', 'ยังหายใจไหม ใครก็ได้ดูที!', 'ปิดประตู! แจ้งความ!'],
    chase: 'ผู้เขมือบกำลังมา ต้องออกจากที่นี่', closed: 'ประตูล็อก มีกระดาษแปะที่กระจก “เจ้าของร้านพักฟื้น ยังไม่รู้ว่าจะเปิดเมื่อไร”', closedSign: 'ปิดร้าน', owner: 'เจ้าของร้านอาหาร', same: 'ในประเทศนี้รู้กันหมดแล้ว ต้องเอาไปร้านในประเทศอื่น', home: 'คนเมืองนี้ใจดี บอกแต่ว่าอร่อย ต้องเอาไปประเทศอื่น',
    after: 'พอหายใจทัน ในกระเป๋ายังเหลืออีกหนึ่งกระป๋อง', drop: 'ทิ้งกระป๋องที่เหลือ', tell: 'บอกผลให้เขารู้ก่อน', dropped: 'ทิ้งกระป๋องไปแล้ว ตัวหนังสือบนฝายังเรียบร้อยจนตัวสุดท้าย',
    sms: 'เจ้าของร้านกินไปช้อนเดียวแล้วล้มลงครับ เขาพูดว่า “แย่ที่สุด”',
    smsBack: 'อย่างนั้นเหรอครับ… ขอบคุณที่บอกตรง ๆ ผมคงเลือกลูกค้าผิด ไม่ใช่ร้านอาหาร ลองไปหาพวกมาเฟียดูครับ สมาคมบัญชีดำน่ะครับ เขาว่าคนพวกนั้นกินอะไรก็กินจนหมด',
    mafiaGive: 'ลองชิมกระป๋องนี้ดูไหมครับ', mafia: ['…นี่มันอะไร (หนึ่งช้อน) …….', '(สองช้อน สามช้อน เสียงช้อนขูดก้นกระป๋อง)', 'ยอดเยี่ยมมาก คนทำของแบบนี้ยังมีชีวิตอยู่เหรอ ตาถึงนี่หว่าเพื่อน', 'ค่าเหนื่อย หนึ่งหมื่นดอลลาร์ ส่วนชาวประมงเดี๋ยวเราติดต่อเอง อย่างสุภาพ'],
    mafiaPay: 'ได้ค่าเหนื่อย {p}', done: ['เขาติดต่อมาแล้วครับ! ซื้อทั้งหมดเลย! แต่ในสัญญาเขียนว่าห้ามถามวิธีทำ ผมเป็นคนทำนะครับ?', 'ได้ทาสีเรือใหม่เพราะคุณเลยครับ ตั้งชื่อว่า “ทำด้วยใจ”', 'สามปีไม่เสียเปล่า ขอบคุณครับ'],
  },
  well: {
    next: 'ตอนนี้หมู่บ้านอยู่บ่อทาง{dir} · ย้ายเวลา {t} (อีก {m})', soon10: 'ก้นบ่อครางหึ่ง ๆ อีก 10 นาทีหมู่บ้านจะย้าย',
    emptyOut: ['เปิดประตูออกมา ไม่มีหมู่บ้านแล้ว', '…ประตูข้างหลังก็หายไปด้วย ใต้เท้าเหลือแค่รอยรั้ว', 'เสียงค้อนเมื่อครู่เงียบไปแล้ว มีแต่ลม', 'กองไฟยังอุ่นอยู่ แต่คนก่อไฟไม่อยู่แล้ว', 'เขาทิ้งเราไว้', 'วางมือบนขอบบ่อ เสียงน้ำดังมาจากที่อื่น'],
    emptyIn: 'ผนังสั่น ทรายรั่วเข้ามาทางร่องประตู ข้างนอกหมู่บ้านกำลังจากไป', emptyShout: 'หมู่บ้านย้ายไปโดยไม่รอเรา ไปที่บ่อทาง{dir}แล้ว', sign: 'บ่อกำลังหายใจ ได้ยินไหม หมู่บ้านจะขยับตอน {t} เหลืออีก {m}',
  },
};

export const X311: Record<Lang, BbStrings> = { ko, th, en };

/** 행인의 말 · 혼잣말 · 관광객 · 살펴보기 (i210 LOCAL 과 같은 꼴) */
export const BB_STREET: Record<Lang, { talk: string[]; mutter: string[]; tour: string[]; look: { passer: string[]; tourist: string[]; office: string; student: string; auntie: string; elder: string; worker: string; bouncer: string; rider: string; vendor: string } }> = {
  ko: {
    talk: ['해 지기 전에 볼일 다 보세요. 진짜로요.', '생선국은 공원 앞이 원조예요. 원조가 여섯 집이라 그렇지.', '우기에 다시 오세요. 이 길로 배가 다녀요.', '강가 벤치는 낮에만 앉아요. 밤엔 자리 주인이 있어요.', '셔터 내린 가게 보이죠? 망한 게 아니라 이사 간 거예요. 밤사이에.', '여기 쌀은 전국 절반이 먹어요. 우리는 싸라기를 먹고요.', '삼륜차는 1달러예요. 1달러 50 달라고 하면 관광객인 줄 안 거예요.', '카차리 언덕엔 해 지고 올라가지 마세요. 내려온 사람이 말이 없어져요.', '딸은 과야킬에서 공부해요. 돌아오지 말라고 했어요.', '축구 하는 날은 조용해요. 다들 그 구십 분만큼은 약속을 지켜요.'],
    mutter: ['덥다, 더워. 물속에 있는 것 같네.', '전기가 또 나갔나…', '오늘이 금요일이던가. 봉투…', '저 오토바이, 아까도 봤는데.', '우산을 가져올걸.', '쌀값은 내리고 비료값은 오르고.', '해 떨어지기 전에 가야 해.', '셔터 소리 나면 들어가자.', '유카 두 단, 양파 하나, 고수…', '전화를 안 받네. 왜 안 받지.'],
    tour: ['여기 공항에서 한 시간이라더니 두 시간 걸렸어요.', '대성당 앞 분수에서 사진 한 장만 찍어 주실래요?', '강가가 예쁘네요. 그런데 왜 이렇게 사람이 없죠?', '호텔에서 밤엔 나가지 말래요. 농담이겠죠?', '이 생선국 진짜 맛있어요. 한 그릇 더 먹을까 봐요.', '택시 기사님이 창문을 못 내리게 해요.'],
    look: {
      passer: ['얇은 셔츠 등이 땀으로 들러붙었다. 골목 어귀마다 고개를 먼저 내밀어 본다.', '장바구니를 앞으로 안았다. 오토바이 소리가 나면 걸음을 멈춘다.', '밀짚모자를 부채 삼아 흔든다. 그늘에서 그늘로만 건너간다.'],
      tourist: ['배낭을 앞으로 멨다. 지도 앱을 보다가 얼른 주머니에 넣는다.', '새로 산 밀짚모자에 가격표가 그대로다.'],
      office: '와이셔츠 소매를 두 번 접었다. 서류 봉투를 옷 안쪽에 넣고 걷는다.', student: '흰 교복 셔츠에 가방은 앞으로. 셋이 꼭 붙어서 걷는다.', auntie: '플랜틴 한 송이를 어깨에 얹었다. 흥정이 끝나기 전에 이미 웃고 있다.', elder: '구아야베라 단추를 끝까지 채웠다. 지팡이로 보도블록 빈자리를 짚어 준다.',
      worker: '장화에 논흙이 말라붙었다. 손톱 밑은 며칠 씻어도 검다.', bouncer: '문 앞에 플라스틱 의자를 놓고 앉았다. 무릎 위 수건 밑에 뭔가 있다.', rider: '헬멧을 팔꿈치에 걸었다. 헬멧을 쓰면 오해를 받는 도시다.', vendor: '파라솔 그늘이 옮겨 갈 때마다 좌판도 한 뼘씩 옮긴다.',
    },
  },
  en: {
    talk: ['Finish your errands before sundown. I mean it.', 'The original fish soup is by the park. There are six originals.', 'Come back in the rains. Boats use this street.', 'The riverside benches are for daytime. At night they belong to someone.', 'See the closed shutters? They didn\'t go bust. They moved. Overnight.', 'Half the country eats our rice. We eat the broken grains.', 'A tricycle taxi is one dollar. If he says one fifty, he thinks you\'re a tourist.', 'Don\'t climb Cacharí hill after dark. People come down with nothing to say.', 'My daughter studies in Guayaquil. I told her not to come back.', 'Match days are quiet. For those ninety minutes everybody keeps the promise.'],
    mutter: ['Hot. It\'s like walking under water.', 'Is the power out again...', 'Is it Friday? The envelope...', 'That motorbike. I saw it a minute ago.', 'Should have brought the umbrella.', 'Rice goes down, fertiliser goes up.', 'Have to be home before the sun drops.', 'When the shutters rattle, I\'m going in.', 'Two bunches of cassava, one onion, coriander...', 'Not picking up. Why aren\'t they picking up.'],
    tour: ['They said an hour from the airport. It took two.', 'Could you take a photo of me by the cathedral fountain?', 'The riverside is lovely. Why is it so empty?', 'The hotel told us not to go out at night. They\'re joking, right?', 'This fish soup is so good. I might have another bowl.', 'The taxi driver won\'t let me open the window.'],
    look: {
      passer: ['A thin shirt stuck to the back with sweat. Looks round every corner before turning it.', 'Holds the shopping bag in front. Stops walking whenever a motorbike sounds.', 'Fans with a straw hat. Crosses only from shade to shade.'],
      tourist: ['Backpack worn on the front. Checks the map app, then quickly pockets the phone.', 'A brand-new straw hat with the price tag still on.'],
      office: 'Shirt sleeves folded twice. Carries the document envelope inside the shirt.', student: 'White school shirt, bag in front. Three of them walk pressed together.', auntie: 'A stem of plantains on her shoulder. She is smiling before the haggling is over.', elder: 'Guayabera buttoned to the top. He taps the missing paving stones with his cane to warn you.',
      worker: 'Paddy mud dried on the boots. The fingernails stay black for days.', bouncer: 'Sits by the door on a plastic chair. There is something under the towel on his lap.', rider: 'Helmet hung on the elbow. In this town a helmet on the head gets you misunderstood.', vendor: 'When the shade of the parasol moves, the stall moves a hand\'s width too.',
    },
  },
  th: {
    talk: ['มีธุระอะไรรีบทำก่อนมืดนะ พูดจริง', 'ซุปปลาเจ้าแรกอยู่หน้าสวน แต่เจ้าแรกมีหกร้าน', 'ลองมาหน้าฝนสิ ถนนเส้นนี้เรือวิ่ง', 'ม้านั่งริมน้ำนั่งได้แค่กลางวัน กลางคืนมีเจ้าของ', 'เห็นร้านที่ปิดประตูเหล็กไหม ไม่ได้เจ๊ง ย้ายหนีไปในคืนเดียว', 'คนครึ่งประเทศกินข้าวจากที่นี่ ส่วนพวกเรากินข้าวหัก', 'รถสามล้อหนึ่งเหรียญ ถ้าเขาบอกเหรียญห้าสิบ แปลว่าเขานึกว่าเป็นนักท่องเที่ยว', 'มืดแล้วอย่าขึ้นเนินกาชารี คนที่ลงมาจะไม่ค่อยพูดอีกเลย', 'ลูกสาวเรียนอยู่กัวยากิล บอกไว้ว่าไม่ต้องกลับมา', 'วันมีบอลจะเงียบ เก้าสิบนาทีนั้นทุกคนรักษาสัญญา'],
    mutter: ['ร้อน เหมือนเดินอยู่ในน้ำ', 'ไฟดับอีกแล้วเหรอ…', 'วันนี้วันศุกร์หรือเปล่า ซอง…', 'มอเตอร์ไซค์คันนั้น เมื่อกี้ก็เห็น', 'น่าจะเอาร่มมา', 'ข้าวถูกลง ปุ๋ยแพงขึ้น', 'ต้องกลับก่อนตะวันตก', 'ได้ยินเสียงประตูเหล็กเมื่อไรก็เข้าบ้าน', 'มันสองกำ หอมหัวหนึ่ง ผักชี…', 'ไม่รับสาย ทำไมไม่รับนะ'],
    tour: ['บอกว่าหนึ่งชั่วโมงจากสนามบิน ใช้ไปสองชั่วโมง', 'ช่วยถ่ายรูปตรงน้ำพุหน้ามหาวิหารให้หน่อยได้ไหม', 'ริมน้ำสวยจัง แต่ทำไมไม่มีคนเลย', 'โรงแรมบอกว่ากลางคืนอย่าออกไป ล้อเล่นใช่ไหม', 'ซุปปลานี่อร่อยมาก ขออีกชามดีไหม', 'คนขับแท็กซี่ไม่ยอมให้เปิดกระจก'],
    look: {
      passer: ['เสื้อบางเปียกเหงื่อติดหลัง ก่อนเลี้ยวทุกหัวมุมจะชะโงกหน้าดูก่อน', 'กอดถุงกับข้าวไว้ข้างหน้า ได้ยินเสียงมอเตอร์ไซค์ก็หยุดเดิน', 'เอาหมวกฟางพัดตัวเอง เดินข้ามจากร่มหนึ่งไปอีกร่มหนึ่ง'],
      tourist: ['สะพายเป้ไว้ข้างหน้า ดูแผนที่แล้วรีบเก็บมือถือเข้ากระเป๋า', 'หมวกฟางใบใหม่ยังติดป้ายราคาอยู่'],
      office: 'พับแขนเสื้อสองทบ ซ่อนซองเอกสารไว้ในเสื้อ', student: 'เสื้อนักเรียนขาว กระเป๋าอยู่ข้างหน้า เดินเบียดกันสามคน', auntie: 'แบกกล้วยทั้งเครือบนบ่า ยังต่อราคาไม่จบก็ยิ้มแล้ว', elder: 'กลัดกระดุมกัวยาเบราถึงเม็ดบน ใช้ไม้เท้าเคาะบอกว่าทางเท้าตรงไหนหาย',
      worker: 'รองเท้าบูตมีโคลนนาแห้งกรัง ใต้เล็บดำแม้ล้างมาหลายวัน', bouncer: 'นั่งเก้าอี้พลาสติกหน้าประตู ใต้ผ้าบนตักมีอะไรบางอย่าง', rider: 'หมวกกันน็อกคล้องไว้ที่ศอก เมืองนี้ใส่หมวกแล้วคนเข้าใจผิด', vendor: 'ร่มเงาขยับทีไร แผงก็ขยับตามทีละคืบ',
    },
  },
};
export const BB_NAMES: Record<Lang, { m: string[]; f: string[] }> = {
  ko: { m: ['호세', '루이스', '마누엘', '앙헬', '셀소'], f: ['로사', '카르멘', '과달루페', '빅토리아', '마리벨'] },
  th: { m: ['โฮเซ', 'ลุยส์', 'มานูเอล', 'อังเฆล', 'เซลโซ'], f: ['โรซา', 'การ์เมน', 'กวาดาลูเป', 'บิกโตเรีย', 'มาริเบล'] },
  en: { m: ['José', 'Luis', 'Manuel', 'Ángel', 'Celso'], f: ['Rosa', 'Carmen', 'Guadalupe', 'Victoria', 'Maribel'] },
};
