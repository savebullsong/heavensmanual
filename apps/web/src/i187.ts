/**
 * 187차: 뉴욕 유니언스퀘어 — 도시 이름 · 공항 · 택시 · 시위(주제가 30분마다 바뀐다) · 지역 중립 NPC 일곱 · 거리의 적 다섯 · 하수구 흰 악어(필드 보스) · 집과 룸.
 * 실존 인물(정치인) 이름 · 상표 · 실제 가게 이름은 쓰지 않는다. 팻말과 구호는 거리의 말(영어) 그대로, 말을 걸면 내 언어로 사연을 들려준다.
 */
import type { Lang } from './i18n.ts';

export type NyRole = 'antiwar' | 'antigov' | 'eco' | 'animal' | 'migrant' | 'anticap' | 'anarch' | 'protester' | 'speaker';
export type NyGang = 'agitator' | 'zealot' | 'vigil' | 'crew' | 'psycho';
export const NY_GANGS: NyGang[] = ['agitator', 'zealot', 'vigil', 'crew', 'psycho'];
export type ProtestKey = 'raids' | 'war' | 'climate' | 'rich' | 'queer' | 'resort' | 'life';
export const PROTESTS: ProtestKey[] = ['raids', 'war', 'climate', 'rich', 'queer', 'resort', 'life'];
/** 시위 주제가 바뀌는 간격 — 모두에게 같은 시각 (기기 시계) */
export const PROTEST_SLOT_MS = 30 * 60_000;
const h32 = (n: number) => { let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); return ((h ^ (h >>> 16)) >>> 0); };
/** 일곱 칸 묶음마다 일곱 주제를 한 번씩 섞은 차례 (묶음의 첫 주제가 앞 묶음의 마지막과 같으면 첫째와 둘째를 바꾼다) */
function protestBlock(b: number): number[] {
  const a = PROTESTS.map((_, k) => k);
  for (let k = a.length - 1; k > 0; k--) { const r = h32(b * 131 + k * 7 + 1) % (k + 1); [a[k], a[r]] = [a[r], a[k]]; }
  return a;
}
/** 지금 광장의 시위: 30분마다 바뀐다 — 세 시간 반 동안 일곱 주제가 한 번씩, 같은 주제가 두 번 잇따르지 않는다 */
export function protestAt(now = Date.now()): { key: ProtestKey; slot: number; left: number } {
  const slot = Math.floor(now / PROTEST_SLOT_MS), n = PROTESTS.length, b = Math.floor(slot / n), cur = protestBlock(b);
  if (cur[0] === protestBlock(b - 1)[n - 1]) [cur[0], cur[1]] = [cur[1], cur[0]];
  return { key: PROTESTS[cur[slot - b * n]], slot, left: (slot + 1) * PROTEST_SLOT_MS - now };
}
/** 이 사람의 대의 — 그 시위가 열리면 광장으로 간다 */
export const NY_CAUSE: Partial<Record<NyRole, ProtestKey[]>> = { antiwar: ['war', 'life'], antigov: ['raids', 'resort', 'rich'], eco: ['climate'], migrant: ['raids'], anticap: ['rich', 'resort'], anarch: ['raids', 'war', 'rich', 'resort', 'queer'] };
/** 팻말 (거리의 영어 그대로 — 그림 글자) */
export const PROTEST_SIGNS: Record<ProtestKey, string[]> = {
  raids: ['STOP THE RAIDS', 'NO HUMAN IS ILLEGAL', 'FAMILIES BELONG TOGETHER', 'WE ARE ALL IMMIGRANTS', 'SANCTUARY CITY', 'NOT IN OUR NAME'],
  war: ['STOP THE WAR', 'CEASEFIRE NOW', 'BOOKS NOT BOMBS', 'PEACE IS POSSIBLE', 'NO MORE WAR', 'FUND LIFE NOT WAR'],
  climate: ['KEEP THE CLIMATE LAW', 'NO ROLLBACKS', 'FAITH FOR THE PLANET', 'CUT FOSSIL FUELS', 'GOVERNOR, KEEP YOUR WORD', 'THERE IS NO PLANET B'],
  rich: ['TAX THE RICH', 'NO BILLIONAIRES', 'WE ARE THE 99%', 'RENT IS TOO DAMN HIGH', 'EAT THE RICH', 'HOUSING IS A RIGHT'],
  queer: ['QUEER LIBERATION', 'LOVE IS LOVE', 'TRANS RIGHTS ARE HUMAN RIGHTS', 'WE’RE HERE, WE’RE QUEER', 'NO PRIDE IN PROFIT', 'SAFE STREETS FOR ALL'],
  resort: ['NO MEGA RESORT', 'HOMES NOT CASINOS', 'NOT FOR SALE', 'PARKS NOT PENTHOUSES', 'OUR BLOCK, OUR SAY', 'STOP THE TOWER'],
  life: ['LIFE IS NOT A GAME', 'STOP THE VIOLENCE', 'NO HATE', 'STOP THE KILLING', 'ONE LIFE. PROTECT IT.', 'SAY THEIR NAMES'],
};
/** 구호 (말풍선 — 거리의 영어) */
export const PROTEST_CHANTS: Record<ProtestKey, string[]> = {
  raids: ['Say it loud, say it clear — immigrants are welcome here!', 'No raids! No fear!', 'Hands off our neighbors!', 'Families stay together!', 'Here to stay!'],
  war: ['What do we want? Ceasefire! When do we want it? NOW!', 'Money for schools, not for war!', 'No more war!', 'Peace now!', 'Not one more bomb!'],
  climate: ['Keep the law! Keep the law!', 'No rollbacks!', 'Hey hey, ho ho, fossil fuels have got to go!', 'The seas are rising, so are we!', 'Faith without works is dead!'],
  rich: ['Tax the rich!', 'Whose city? OUR city!', 'Housing is a human right!', 'We are the ninety-nine!', 'Billionaires — pay your share!'],
  queer: ['We’re here! We’re queer!', 'Liberation, not corporations!', 'Love wins!', 'Trans lives matter!', 'Out of the closets, into the streets!'],
  resort: ['Homes, not casinos!', 'Not for sale!', 'Whose block? OUR block!', 'Parks, not penthouses!', 'Stop the tower!'],
  life: ['Life is not a game!', 'Stop the violence!', 'No hate, no fear!', 'Not one more!', 'Every life counts!'],
};
/** 구호를 외치는 사람 수 (낮 · 밤) — 행진(queer)은 공원 둘레를 돈다 */
export const PROTEST_CROWD = { day: 12, night: 7 };

export interface NyStrings {
  airport: string; ticketCity: string; cityShort: string; zone: string; lifeWhere: string;
  flightLine: string; landed: string; cabRumor: string[];
  apSign: string; immigSign: string; taxiSign: string;
  names: Record<NyRole | NyGang | 'gator', string>;
  look: Record<NyRole, string>;
  talk: Record<Exclude<NyRole, 'protester' | 'speaker'>, string[]>;
  /** 내 대의의 시위가 열렸을 때 (광장에서) */
  marching: Record<Exclude<NyRole, 'protester' | 'speaker' | 'animal'>, string[]>;
  /** 하수구 악어가 거리에 있을 때 */
  gatorTalk: Partial<Record<NyRole, string>>;
  theme: Record<ProtestKey, { name: string; talk: string[]; look: string }>;
  /** 광장에 들어서면 한 번: 오늘의 시위 */
  protestNow: string;
  gatorRise: string; gatorAway: string;
  studioNoPlan: string;
  /** 거리의 적 대사 (gangText 키: agitatorTaunt …) */
  gang: Record<string, string[] | string>;
  sales: { about: Record<'nyc' | 'nycroom', string[]>; unit: Record<'nyc' | 'nycroom', string[]>; unitShort: Record<'nyc' | 'nycroom', string> };
  jobTag: string;
  /** 188차 거리 수레 상인 (핫도그 · 꿀땅콩) */
  cart: { name: string; sub: string; look: string; lines: string[] };
}

export const X187: Record<Lang, NyStrings> = {
  ko: {
    airport: '뉴욕 국제공항', ticketCity: '뉴욕', cityShort: '뉴욕', zone: '뉴욕 · 유니언스퀘어', lifeWhere: '뉴욕',
    flightLine: '구름 아래로 강 두 줄이 섬 하나를 끌어안고 있다. 섬은 빈틈없이 빌딩으로 덮여 있다.',
    landed: '뉴욕에 내렸다. 차가운 바람에 핫도그 굽는 냄새와 사이렌 소리가 섞여 온다.',
    cabRumor: [
      '유니언스퀘어요? 오늘은 또 무슨 시위인지 몰라요. 30분마다 팻말이 바뀌거든요.',
      '파크 애비뉴는 신호가 길어요. 걸어가는 게 더 빠를 때도 있죠.',
      '맨홀에서 김 나는 거 보셨죠? 그 밑에 뭐가 사는지는 묻지 마세요.',
      '이 도시는 1분이라도 늦으면 화를 내요. 근데 다들 늦어요.',
      '광장 남쪽 끝에서 체스 두는 사람들, 돈 걸면 절대 이기지 마세요. 아니, 못 이기실 거예요.',
      '팁은 20%가 기본이에요. 15%면 기사가 한숨 쉬어요.',
      '겨울엔 눈이 와도 사람들이 안 멈춰요. 커피 들고 그냥 걸어요.',
      '밤에 공원 가로질러 가지 마세요. 혼자 떠드는 사람은 대개 괜찮은데, 조용히 다가오는 사람은 아니에요.',
      '뉴욕 옥상엔 아직도 나무로 짠 둥근 물탱크가 서 있어요. 백 년 된 방식인데, 그 물로 씻고 마셔요.', // 203차: 가리키지 않고 무엇인지 알게
    ],
    apSign: '뉴욕 국제공항', immigSign: '출국 심사', taxiSign: '택시 TAXI',
    names: {
      antiwar: '반전운동가', antigov: '반정부 시위대', eco: '환경운동가', animal: '동물권 운동가', migrant: '이민자 인권운동가', anticap: '반자본주의자', anarch: '무정부주의자',
      protester: '시위대', speaker: '연설자',
      agitator: '폭동 선동꾼', zealot: '광신도', vigil: '자경단원', crew: '거리 갱단원', psycho: '묻지마 폭행범', gator: '하수구 흰 악어',
    },
    look: {
      antiwar: '평화 상징을 그린 손깃발을 어깨에 걸쳤다. 오래 서 있던 사람의 굳은 무릎.',
      antigov: '셋이 같은 표어를 등에 붙였다. 목이 쉬었는데 아직도 외칠 기운이 남았다.',
      eco: '재활용 골판지 팻말 · 텀블러 · 진흙 묻은 운동화. 가방에서 씨앗 봉투가 삐져나와 있다.',
      animal: '“동물은 우리 것이 아니다”라고 적힌 작은 팻말. 주머니마다 전단이 꽂혀 있다.',
      migrant: '클립보드에 서명지와 무료 법률 상담 안내문. 세 나라 말로 인사한다.',
      anticap: '손으로 짠 털모자 · 헌 군용 재킷. 들고 있는 책은 밑줄투성이다.',
      anarch: '온통 검은 옷 · 반쯤 내린 두건 · 검은 깃발. 눈빛은 의외로 차분하다.',
      protester: '팻말을 높이 든 사람. 오늘 처음 나온 얼굴 같기도 하고, 매주 나오는 얼굴 같기도 하다.',
      speaker: '우유 상자 위에 올라 확성기를 든 사람. 목소리가 광장 끝까지 닿는다.',
    },
    talk: {
      antiwar: [
        '전쟁은 늘 먼 데서 일어나요. 그래서 다들 자기 일이 아니라고 생각하죠.',
        '내 아버지도 군인이었어요. 돌아와서 한 번도 그 얘기를 안 했어요. 그 침묵이 제가 여기 서 있는 이유예요.',
        '평화가 순진하다고요? 폭탄이 해결한 문제가 있으면 하나만 말해 줘요.',
        '사람이 죽는 숫자를 뉴스로만 보면, 숫자가 돼요. 이름을 부르면 다시 사람이 되고요.',
        '여기 이 광장, 백 년도 넘게 사람들이 모여서 소리치던 곳이에요. 우리는 그냥 순서가 된 거죠.',
        '당신 손이 좀 거칠어 보이네요. 싸움을 많이 해 본 손이에요. …그만둬도 돼요. 정말로.',
      ],
      antigov: [
        '정부가 바뀌어도 우리는 여기 있어요. 누가 앉든, 의자가 문제거든요.',
        '세금은 꼬박꼬박 걷어 가면서 묻는 말엔 대답을 안 해요. 그러니 큰소리로 물어야죠.',
        '우리 셋이 한 팀이에요. 하나는 외치고, 하나는 물 챙기고, 하나는 경찰 번호 적어요.',
        '“그래 봐야 안 바뀐다”는 말, 그게 제일 듣기 좋은 사람들이 누군지 생각해 봐요.',
        '평화 시위예요. 저쪽에서 병 던지려는 사람 있으면 우리가 먼저 말려요. 그런 놈들은 우리 편이 아니에요.',
      ],
      eco: [
        '바다가 매년 몇 밀리씩 올라와요. 이 섬은 그걸 못 본 척하기 딱 좋은 높이고요.',
        '여름엔 지하철역이 사우나예요. 그게 매년 조금씩 더 뜨거워져요.',
        '약속한 법을 슬쩍 늦추자는 얘기가 나와요. 늦추는 동안에도 굴뚝은 안 쉬어요.',
        '교회랑 사원이랑 시나고그 사람들이 같이 나왔어요. 하늘은 하나라면서요.',
        '텀블러 좀 쓰세요. 아, 이미 쓰시네요? 그럼 칭찬할게요.',
        '광장의 나무들은 다 번호가 있어요. 한 그루 한 그루 누가 돌보는지 적혀 있죠.',
      ],
      animal: [
        '공원 비둘기한테 빵 주지 마세요. 배는 부른데 병들어요.',
        '센트럴파크 마차 말들, 한여름에도 아스팔트 위에 서 있어요. 그게 낭만이래요.',
        '동물도 아파요. 소리를 못 내는 것뿐이에요.',
        '하수구에 하얀 악어가 산다는 얘기, 다들 농담인 줄 알죠. 근데 그 악어가 스스로 거기 들어갔을까요?',
        '새끼 악어를 기념품으로 사 와서, 커지니까 변기에 버렸대요. 그게 사람이 한 일이에요.',
        '고기 드시는 건 말리지 않을게요. 다만 한 번쯤 어디서 왔는지 생각해 줘요.',
      ],
      migrant: [
        '여기 사람 중에 처음부터 여기 있던 사람이 누가 있어요? 다들 누군가의 배를 타고 왔죠.',
        '새벽에 단속이 오면 아이들이 학교에 못 가요. 엄마가 안 돌아올까 봐서요.',
        '무료 법률 상담 있어요. 서류가 없어도 권리는 있어요. 그건 꼭 알아 두세요.',
        '이 도시 식당 주방 열 곳 중 여덟 곳은 이민자가 불을 지켜요. 그 사람들이 없으면 내일 아침밥도 없어요.',
        '어디서 왔어요? …아, 거기요. 거기 사람들 여기 많아요. 외롭진 않을 거예요.',
        '“합법적으로 오면 되잖아”라고들 해요. 그 줄이 몇 년인지 알아보면 말이 달라져요.',
      ],
      anticap: [
        '이 광장 둘레 땅값을 알아요? 숨 쉬는 공기 빼고 다 값이 붙어 있어요.',
        '억만장자 한 명이 일 년에 버는 돈이면, 이 공원에서 자는 사람 전부에게 방을 줄 수 있어요.',
        '일을 세 개 하는데 월세가 안 돼요. 그게 게으른 거예요?',
        '자본주의가 다 나쁘다는 게 아니에요. 고삐 없는 말은 결국 사람을 밟아요.',
        '저 유리 빌딩, 반은 비어 있어요. 투자용이래요. 집이 투자예요, 여기선.',
      ],
      anarch: [
        '주인 없는 세상을 생각해 봐요. 무섭죠? 근데 지금도 주인이 우릴 지켜 주진 않아요.',
        '검은 옷 입었다고 다 깨부수는 사람은 아니에요. 저쪽에서 병 들고 설치는 놈은 우리랑 상관없어요.',
        '규칙이 싫은 게 아니에요. 위에서 내려오는 규칙이 싫은 거지.',
        '이 깃발은 나라가 없어요. 그래서 누구한테도 경례 안 해요.',
        '당신은 누구 명령을 듣고 살아요? …자기 자신이라고요? 그럼 우리 편이네.',
        '서로 돕는 게 무정부예요. 혼돈이 아니라. 사전이 틀렸어요.',
      ],
    },
    marching: {
      antiwar: ['지금이에요. 같이 외쳐요 — 전쟁을 멈춰라!', '오늘은 사람이 많네요. 이런 날은 목이 쉬어도 안 아파요.', '아까 연설한 분, 아들을 전쟁에서 잃었대요. 그래서 목소리가 그렇게 떨렸나 봐요.', '평화는 조용한 게 아니에요. 오늘처럼 시끄러워야 와요.' ],
      antigov: ['오늘은 우리 차례예요. 목소리 아끼지 마요!', '저 위에서 듣고 있을까요? 들을 때까지 외치는 거죠.', '높은 사람들은 창문 닫고 회의한대요. 그럼 우린 창문을 두드려야죠.', '세금 내는 사람이 질문하는 게 죄예요?' ],
      eco: ['법을 지켜라! …미안, 너무 크게 소리쳤죠. 그래도 크게 해야 들려요.', '오늘은 교회 합창단까지 왔어요. 하늘도 듣겠죠.', '오늘 온 신부님은 기후법을 “이웃 사랑법”이라고 부르더라고요.', '석탄 한 삽 덜 때는 게 기도 한 번보다 낫대요. 랍비님 말이에요.' ],
      migrant: ['손 잡아 줄래요? 오늘은 한 줄이라도 더 길어야 해요.', '여기 서 있는 사람 모두 누군가의 이웃이에요.', '우리 엄마도 이 광장에서 첫 일자리를 구했어요. 접시 닦는 일이었죠.', '여기 팻말, 세 나라 말로 썼어요. 다 알아듣게.' ],
      anticap: ['부자에게 세금을! …아, 당신 지갑은 안 건드려요. 그 정도는 아니잖아요.', '오늘 여기 선 사람들, 다 월세 걱정하는 사람들이에요.', '저 꼭대기 펜트하우스, 주인이 일 년에 두 번 온대요. 나머지는 빈 방이에요.', '시급 17달러로 이 동네 월세 내 보세요. 계산이 안 돼요.' ],
      anarch: ['깃발 잡아 줄래요? 오늘은 누가 들어도 괜찮아요.', '오늘은 다른 사람들 시위예요. 우린 뒤에서 막아 주는 거고요.', '경찰 줄 앞에는 우리가 설게요. 아이들은 뒤로.', '깃발이 검은 건 어느 나라 색도 아니라서예요.' ],
    },
    gatorTalk: {
      animal: '그 악어 죽이지 마세요! …물리면요? 음, 그럼 도망쳐요. 둘 다 사는 길이 있잖아요.',
      eco: '하수도가 따뜻해서 살아남았대요. 우리가 버린 열이 그 악어를 키운 거예요.',
      anarch: '악어도 이 도시에 세 안 내고 살잖아요. 존경스럽네.',
      antiwar: '저 크고 하얀 거 봤어요? 저런 걸 보고도 서로 싸울 생각이 나요?',
    },
    theme: {
      raids: { name: '이민 단속 반대', look: '팻말 사이로 아이들 사진이 붙은 현수막. 세 나라 말로 쓴 구호.', talk: [
        '새벽에 문을 두드리는 소리가 무서워요. 그게 우리 동네 얘기예요.', '서류가 없다고 사람이 아닌 건 아니잖아요.', '옆집 아저씨가 끌려갔어요. 그 집 개가 아직도 문 앞에서 기다려요.', '아이가 학교에서 돌아왔는데 집에 아무도 없었대요. 이번 달에만 세 번째예요.', '우린 숨지 않아요. 여기 이렇게 서 있잖아요.' ] },
      war: { name: '전쟁 중단', look: '평화 상징 깃발과 하얀 천. 누군가 이름 목록을 소리 내어 읽는다.', talk: [
        '총알 한 발 값이면 아이 하나 하루 밥값이에요.', '전쟁을 멈추는 데 영웅은 필요 없어요. 결정만 필요하죠.', '먼 나라 일이라고요? 거기도 이런 광장이 있었어요.', '이름을 읽는 데만 한 시간이 걸려요. 그래도 끝까지 읽을 거예요.', '무기 회사 주가가 오르는 날, 우린 여기 서 있어요.' ] },
      climate: { name: '기후법 완화 반대 — 화석연료를 줄여라', look: '환경 단체와 교회 · 사원 · 시나고그 사람들이 함께 섰다. 주지사에게 약속을 지키라는 팻말.', talk: [
        '주지사가 기후법을 늦추겠대요. 지구는 안 늦춰 줘요.', '목사님이랑 랍비랑 이맘이 같은 팻말을 들었어요. 이런 날은 드물어요.', '화석연료를 줄이자는 거지, 불을 끄자는 게 아니에요.', '작년 여름에 지하철역이 물에 잠겼어요. 미래 얘기가 아니라 작년 얘기예요.', '약속은 법으로 했어요. 법은 지키라고 있는 거잖아요.' ] },
      rich: { name: '부의 불평등 반대 · 억만장자 반대', look: '종이로 만든 금관을 쓴 사람이 일부러 거드름을 피운다. 다들 웃으면서 야유한다.', talk: [
        '한 사람이 섬 하나를 살 수 있는 세상이에요. 우린 방 하나도 못 사는데.', '부자를 미워하는 게 아니에요. 규칙이 한쪽만 봐주는 게 싫은 거죠.', '월세 내고 나면 남는 게 이 팻말뿐이에요.', '억만장자가 한 명 늘 때마다 이 광장에서 자는 사람도 한 명 늘어요. 세어 봤어요.', '혁명을 바라는 게 아니에요. 공정한 세율이요. 소박하죠?' ] },
      queer: { name: '퀴어 해방 행진', look: '무지개 깃발을 든 행렬이 공원 둘레를 돈다. 북소리 · 반짝이 · 웃음.', talk: [
        '기업 로고 없는 행진이에요. 우리 몸은 광고판이 아니니까.', '여기선 누구 손을 잡고 걸어도 돼요. 오늘만큼은.', '같이 걸어요! 걷기만 해도 돼요. 그게 시작이에요.', '처음 이 행진에 왔을 땐 얼굴을 가렸어요. 지금은 반짝이를 발라요.', '우리 할머니도 오늘 왔어요. 무지개 목도리를 떠 주셨어요.' ] },
      resort: { name: '대형 리조트 개발 반대', look: '“팔지 않는다”라고 쓴 현수막. 동네 지도를 든 노인과 아이들.', talk: [
        '카지노 리조트가 들어오면 월세가 두 배가 돼요. 우린 밀려나고요.', '이 동네 빵집이 50년 됐어요. 리조트가 그 50년을 사 갈 수 있대요?', '공원은 팔 물건이 아니에요.', '리조트 측은 일자리를 준대요. 청소 일자리요. 우리 집을 허문 자리에서.', '이 공원 벤치에서 우리 부모님이 처음 만났어요. 그것도 팔 건가요?' ] },
      life: { name: '생명은 게임이 아니다 — 폭력 · 혐오 · 살인 반대', look: '촛불과 꽃, 이름이 적힌 종이들. 누군가 조용히 노래한다.', talk: [
        '생명은 게임이 아니에요. 다시 시작하는 버튼 같은 건 없어요.', '어떤 사람은 죽어도 다시 태어난다고 믿죠. 그래서 그렇게 쉽게 사람을 해치나 봐요.', '이름을 불러 주세요. 숫자로 남기 싫었던 사람들이에요.', '여기 놓인 꽃 하나하나가 누군가의 생일이었어요.', '화가 나도 주먹 대신 촛불이에요. 그게 우리가 이기는 방법이에요.' ] },
    },
    protestNow: '유니언스퀘어 남쪽 광장 — 오늘의 시위: {name}',
    gatorRise: '맨홀 뚜껑이 들썩인다 — 하수구에서 하얗게 바랜 악어가 기어 나왔다.',
    gatorAway: '흰 악어가 맨홀 속으로 미끄러져 사라졌다. 김만 피어오른다.',
    studioNoPlan: '가구가 딸린 원룸이라 더 놓을 자리가 없다.',
    gang: {
      agitatorSub: '시위에 섞여 불을 지르자고 부추긴다', zealotSub: '세상의 끝을 외치는 사람 · 가까이 가면 덤빈다', vigilSub: '나쁜 짓을 한 사람만 노린다', crewSub: '구역을 지키는 무리 · 떼로 덤빈다', psychoSub: '이유 없이 아무나 친다',
      agitatorLook: '검은 후드에 두건으로 코까지 가렸다. 주머니가 불룩하다 — 병인지 돌인지.', zealotLook: '때 묻은 흰 가운 · 목에 건 판자에 “끝이 왔다”. 눈동자가 한곳에 머물지 않는다.', vigilLook: '짙은 항공 점퍼 · 검은 모자 · 손엔 배트. 동네를 지킨다는 눈빛이지만, 판사는 자기다.', crewLook: '같은 색 두건 · 손가락마다 반지. 서로 눈짓만으로 길을 막는다.', psychoLook: '초점 없는 눈 · 계절에 안 맞는 옷. 혼잣말이 끊겼다 이어진다.',
      agitatorLines: ['평화 시위? 그게 뭘 바꿨는데!', '오늘 밤 유리창 몇 개만 깨지면 뉴스에 나온다고.', '저 경찰 줄 보여? 저기가 오늘 밤 무대야.', '조용히 들고만 있으면 아무도 안 봐. 불을 질러야 보지.', '난 어느 편도 아니야. 시끄러운 편이지.' ], zealotLines: ['아래층에서 손들이 올라온다! 보이지 않나!', '나는 셀 수 없이 다시 태어났다. 너도 그렇지?', '광장의 비둘기들이 다 알고 있다. 다 세고 있다.', '종이 울리면 늦은 거다! 이미 울렸다!', '너의 다음 생은 몇 번째냐? 세어 보았느냐?' ], vigilLines: ['경찰이 못 하니까 우리가 하는 거야.', '착한 사람은 안 건드려. 너는 어때?', '이 블록 소매치기는 다 얼굴 알아. 다음은 누구일까.', '우린 돈 안 받아. 대신 봐주지도 않지.', '밤에 공원 가로지르지 마. 우리 말고 딴 놈들이 있거든.' ], crewLines: ['여긴 우리 블록이야.', '사진 찍지 마. 진짜로.', '저 모퉁이 델리 사장은 우리한테 커피를 공짜로 줘. 왜일까?', '형님이 그러는데, 이 광장엔 주인이 둘이래. 시장이랑 우리.', '눈 깔아. 그게 이 동네 인사야.' ], psychoLines: ['…', '그만 쳐다봐. 그만. 그만.', '소리가 너무 커. 다들 왜 이렇게 커.', '지하철이 나한테 말을 걸어. 너도 들려?', '추워. 아니, 더워. 아니…' ],
      agitatorTaunt: ['어이, 거기! 너도 저것들 편이야?', '다 불태워 버려야 바뀐다니까!', '구경만 할 거면 꺼져!', '오늘 밤은 길거리가 우리 거다!', '카메라 켜! 이게 역사야!', '경찰 오면 흩어졌다가 다시 모여, 알지?' ],
      agitatorDemand: ['돌 하나라도 던져 봐, 겁쟁이야!', '네 지갑으로 화염병 값이나 내!', '기름 살 돈 있지? 다 알아.', '그 가방 이리 줘. 대의를 위해서야.' ],
      agitatorGiveUp: ['흥, 쫄보 같으니.', '다음 시위 때 보자고.', '어차피 넌 뉴스에도 안 나올 거야.', '불꽃은 내일도 있어.' ],
      zealotTaunt: ['회개하라! 마지막 때가 왔다!', '나는 아래층을 보았다! 불과 재의 층을!', '너, 너는 냄새가 난다 — 지옥의 냄새가!', '하늘의 장부에 네 이름은 없다!', '네 그림자가 너보다 먼저 떨어질 것이다!', '불의 층이 네 이름을 부른다!' ],
      zealotDemand: ['무릎 꿇어라! 지금!', '정화가 필요하다 — 내 손으로!', '네 죄를 내려놓아라! 지갑부터!', '헌금하라! 마지막 기회다!' ],
      zealotGiveUp: ['…주께서 너를 다른 날로 미루셨다.', '도망쳐라, 어차피 아래층에서 만난다.', '…종소리가 멀어진다. 오늘은 아니다.', '기도하라. 네가 아니라, 내가.' ],
      vigilTaunt: ['너지? 다 봤어. 네가 한 짓.', '이 동네는 우리가 지킨다.', '경찰은 안 와. 그러니까 우리가 온 거야.', '나쁜 짓 한 놈은 냄새가 나거든.', '도망쳐 봐. 이 동네 골목은 우리가 더 잘 알아.', '오늘 밤 순찰 명단에 네 얼굴이 있어.' ],
      vigilDemand: ['손 들어. 정의 집행이다.', '도망칠 생각 마. 이 블록은 우리 거다.', '훔친 거 다 꺼내 놔. 주머니까지.', '무릎 꿇어. 경찰 올 때까지.' ],
      vigilGiveUp: ['다음엔 안 놓친다.', '…블록 끝까지 쫓을 순 없지.', '오늘은 봐준다. 장부엔 적어 둔다.', '이 블록을 떠나. 그거면 됐어.' ],
      crewTaunt: ['여기 누구 구역인지 알고 왔냐?', '야, 신발 좋네.', '형님들한테 인사 안 하냐?', '어이, 관광객. 길 잃었어?', '휴대폰 좋은 거 쓰네. 잠깐 빌려 볼까?', '여기 지나가려면 우리 허락이 필요해.' ],
      crewDemand: ['지갑 내놔. 조용히.', '통행료다. 현금으로.', '시계도 풀어. 천천히.', '오늘은 반값에 봐준다. 반만 내.' ],
      crewGiveUp: ['운 좋은 줄 알아.', '다음엔 우리 구역 밖으로 돌아가라.', '형님들 오기 전에 꺼져.', '오늘은 기분이 좋아서 봐준다.' ],
      psychoTaunt: ['…', '왜 쳐다봐?', '히히… 히히히…', '너. 너. 너.', '왜 웃어? 웃지 마.', '가까이 와. 아니, 오지 마.' ],
      psychoDemand: ['!!!', '그냥… 그냥!', '내 거야! 내 거라고!', '돌려줘! 돌려줘!' ],
      psychoGiveUp: ['…', '어디 갔어…?', '조용해졌다. 이제 조용해.', '…누구였지?' ],
    },
    sales: {
      unitShort: { nyc: '27층 공원 쪽 세대', nycroom: '6층 스튜디오' },
      about: {
        nyc: ['유니언 파크 레지던스예요. 공원이 내려다보이는 콘도죠.', '도어맨이 스물네 시간 있고요, 옥상엔 정원이 있어요.', '이 동네에서 이만한 집은 일 년에 몇 채 안 나와요.'],
        nycroom: ['14번가 스튜디오예요. 오래된 벽돌 건물이지만 안은 새로 고쳤어요.', '방 하나에 부엌 · 침대 자리 · 욕실이 다 들어 있어요. 맨해튼에선 방 한 칸도 사고팔거든요.', '작다고요? 여기선 이게 “아늑하다”예요. 값은 안 아늑하지만요.'],
      },
      unit: {
        nyc: ['침실 둘 · 욕실 · 넓은 부엌 · 공원 쪽 테라스가 있어요.', '창가에 서면 광장 시위가 다 내려다보여요. 조용한 날은 드물어요.'],
        nycroom: ['스튜디오 한 칸이에요. 작은 부엌 · 침대 · 욕실, 붙박이 가구까지 딸려 있어요.', '가구는 다 갖춰져 있어서 따로 놓을 자리는 없어요. 몸만 들어오시면 돼요.'],
      },
    },
    jobTag: 'NOW HIRING',
    cart: { name: '수레 상인', sub: '핫도그 · 꿀땅콩 수레', look: '은빛 수레 위 노랑 파랑 파라솔. 핫도그 굽는 연기에 꿀땅콩 볶는 단내가 섞인다.', lines: ['핫도그! 따뜻한 핫도그!', '양파 올려 줄까요? 머스터드는 공짜예요.', '이 추위엔 핫도그가 최고죠.', '땅콩 볶는 냄새 맡고 왔죠? 다들 그래요.', '시위대가 오면 장사가 잘돼요. 외치면 배고프거든.'] },
  },
  th: {
    airport: 'ท่าอากาศยานนานาชาตินิวยอร์ก', ticketCity: 'นิวยอร์ก', cityShort: 'นิวยอร์ก', zone: 'นิวยอร์ก · ยูเนียนสแควร์', lifeWhere: 'นิวยอร์ก',
    flightLine: 'ใต้เมฆ แม่น้ำสองสายโอบเกาะไว้เกาะหนึ่ง เกาะนั้นถูกตึกปกคลุมจนไม่เหลือช่องว่าง',
    landed: 'ถึงนิวยอร์กแล้ว ลมเย็นพัดกลิ่นฮอทด็อกย่างปนเสียงไซเรนมา',
    cabRumor: [
      'ยูเนียนสแควร์เหรอ วันนี้ไม่รู้ประท้วงเรื่องอะไรอีก ป้ายเปลี่ยนทุกครึ่งชั่วโมง',
      'พาร์กอเวนิวไฟแดงนาน บางทีเดินไปยังเร็วกว่า',
      'เห็นไอน้ำพุ่งจากท่อระบายน้ำไหม อย่าถามนะว่าข้างล่างมีอะไรอยู่',
      'เมืองนี้โมโหถ้าสายแม้แต่นาทีเดียว แต่ทุกคนก็สายกันหมด',
      'คนที่เล่นหมากรุกตรงปลายลานด้านใต้ ถ้าเดิมพันกันอย่าชนะเขานะ ไม่สิ คุณชนะไม่ได้หรอก',
      'ทิปพื้นฐานคือ 20% ถ้าให้ 15% คนขับจะถอนหายใจ',
      'หน้าหนาวหิมะตก คนก็ไม่หยุดนะ ถือกาแฟเดินต่อไปเฉยเลย',
      'กลางคืนอย่าเดินตัดสวน คนที่พูดคนเดียวส่วนใหญ่ไม่เป็นไร แต่คนที่เดินเข้ามาเงียบ ๆ น่ะไม่ใช่',
      'บนดาดฟ้าในนิวยอร์กยังมีถังน้ำไม้ทรงกลมตั้งอยู่นะครับ วิธีเก่าร้อยปี แต่ยังใช้น้ำนั้นอาบและดื่มกันอยู่',
    ],
    apSign: 'ท่าอากาศยานนานาชาตินิวยอร์ก', immigSign: 'ตรวจคนเข้าเมืองขาออก', taxiSign: 'แท็กซี่ TAXI',
    names: {
      antiwar: 'นักรณรงค์ต่อต้านสงคราม', antigov: 'ผู้ประท้วงต่อต้านรัฐบาล', eco: 'นักอนุรักษ์สิ่งแวดล้อม', animal: 'นักเคลื่อนไหวสิทธิสัตว์', migrant: 'นักสิทธิผู้อพยพ', anticap: 'ผู้ต่อต้านทุนนิยม', anarch: 'นักอนาธิปไตย',
      protester: 'ผู้ชุมนุม', speaker: 'ผู้ปราศรัย',
      agitator: 'นักยุยงจลาจล', zealot: 'คนคลั่งลัทธิ', vigil: 'ศาลเตี้ยข้างถนน', crew: 'สมาชิกแก๊งข้างถนน', psycho: 'คนร้ายทำร้ายไม่เลือกหน้า', gator: 'จระเข้เผือกแห่งท่อระบายน้ำ',
    },
    look: {
      antiwar: 'พาดธงมือที่วาดสัญลักษณ์สันติภาพไว้บนไหล่ เข่าแข็งเหมือนคนยืนมานาน',
      antigov: 'สามคนติดคำขวัญเดียวกันไว้ที่หลัง เสียงแหบแล้วแต่ยังมีแรงตะโกน',
      eco: 'ป้ายกระดาษลังรีไซเคิล · กระบอกน้ำ · รองเท้าผ้าใบเปื้อนโคลน มีซองเมล็ดพันธุ์โผล่จากกระเป๋า',
      animal: 'ป้ายเล็กเขียนว่า “สัตว์ไม่ใช่ของเรา” มีใบปลิวเสียบอยู่ทุกกระเป๋า',
      migrant: 'คลิปบอร์ดมีใบลงชื่อกับใบแจ้งปรึกษากฎหมายฟรี ทักทายได้สามภาษา',
      anticap: 'หมวกไหมพรมถักมือ · แจ็กเก็ตทหารเก่า หนังสือในมือขีดเส้นใต้เต็มไปหมด',
      anarch: 'ชุดดำทั้งตัว · ฮู้ดดึงลงครึ่งหนึ่ง · ธงดำ แต่แววตาสงบกว่าที่คิด',
      protester: 'คนที่ชูป้ายสูง ดูเหมือนหน้าใหม่ที่เพิ่งมาวันนี้ หรืออาจมาทุกสัปดาห์ก็ได้',
      speaker: 'คนที่ยืนบนลังนมถือโทรโข่ง เสียงดังไปถึงสุดลาน',
    },
    talk: {
      antiwar: [
        'สงครามมักเกิดที่ไกล ๆ ทุกคนเลยคิดว่าไม่ใช่เรื่องของตัวเอง',
        'พ่อฉันก็เคยเป็นทหาร กลับมาแล้วไม่เคยพูดถึงมันเลยสักครั้ง ความเงียบนั้นคือเหตุผลที่ฉันยืนอยู่ตรงนี้',
        'สันติภาพไร้เดียงสาเหรอ ลองบอกมาสักเรื่องสิว่าระเบิดแก้ปัญหาอะไรได้',
        'ถ้าดูยอดคนตายแค่ในข่าว มันก็เป็นแค่ตัวเลข พอเรียกชื่อ เขาก็กลับมาเป็นคนอีกครั้ง',
        'ลานนี้เป็นที่ที่คนมารวมตัวตะโกนมากว่าร้อยปีแล้ว เราก็แค่ถึงคิวของเรา',
        'มือคุณดูหยาบนะ มือของคนที่สู้มามาก …เลิกก็ได้นะ จริง ๆ',
      ],
      antigov: [
        'รัฐบาลเปลี่ยน เราก็ยังอยู่ตรงนี้ ใครนั่งก็ช่าง ปัญหาอยู่ที่เก้าอี้',
        'เก็บภาษีไม่เคยขาด แต่ถามอะไรไม่เคยตอบ ก็ต้องถามให้ดังขึ้น',
        'เราสามคนเป็นทีมเดียวกัน คนหนึ่งตะโกน คนหนึ่งดูแลน้ำ อีกคนจดหมายเลขประจำตัวตำรวจ',
        '“ทำไปก็ไม่เปลี่ยนหรอก” ลองคิดดูว่าใครชอบฟังคำนี้ที่สุด',
        'นี่คือการชุมนุมโดยสงบ ถ้ามีใครจะขว้างขวด เราห้ามก่อนเลย พวกนั้นไม่ใช่พวกเรา',
      ],
      eco: [
        'ทะเลสูงขึ้นทุกปีทีละไม่กี่มิลลิเมตร เกาะนี้สูงพอดีที่จะทำเป็นมองไม่เห็น',
        'หน้าร้อนสถานีรถไฟใต้ดินกลายเป็นซาวน่า และร้อนขึ้นทุกปี',
        'มีข่าวว่าจะเลื่อนกฎหมายที่สัญญาไว้ ระหว่างที่เลื่อน ปล่องควันก็ไม่ได้พักนะ',
        'คนจากโบสถ์ วัด และธรรมศาลายิวมายืนด้วยกัน เขาว่าฟ้ามีอันเดียว',
        'ใช้แก้วส่วนตัวหน่อยสิ อ้าว ใช้อยู่แล้วเหรอ งั้นชมเลย',
        'ต้นไม้ในลานนี้มีเลขทุกต้น เขียนไว้ว่าใครดูแลต้นไหน',
      ],
      animal: [
        'อย่าให้ขนมปังนกพิราบในสวนนะ อิ่มก็จริงแต่ป่วย',
        'ม้าลากรถในเซ็นทรัลพาร์กยืนบนยางมะตอยแม้กลางฤดูร้อน เขาว่ามันโรแมนติก',
        'สัตว์ก็เจ็บเป็น แค่ส่งเสียงไม่ได้เท่านั้น',
        'เรื่องจระเข้เผือกในท่อระบายน้ำ ทุกคนคิดว่าเป็นมุก แต่มันลงไปอยู่ตรงนั้นเองเหรอ',
        'ซื้อลูกจระเข้มาเป็นของฝาก พอโตก็ทิ้งลงชักโครก นั่นคือสิ่งที่คนทำ',
        'ฉันไม่ห้ามคุณกินเนื้อหรอก แค่ขอให้คิดสักครั้งว่ามันมาจากไหน',
      ],
      migrant: [
        'คนที่นี่ใครบ้างที่อยู่ตรงนี้มาตั้งแต่แรก ทุกคนมากับเรือของใครสักคนทั้งนั้น',
        'ถ้าเจ้าหน้าที่มาตอนเช้ามืด เด็ก ๆ ก็ไม่กล้าไปโรงเรียน กลัวแม่จะไม่กลับมา',
        'มีบริการปรึกษากฎหมายฟรีนะคะ ถึงไม่มีเอกสาร คุณก็ยังมีสิทธิ อย่าลืมข้อนี้นะคะ',
        'ครัวร้านอาหารในเมืองนี้ สิบร้านมีแปดร้านที่ผู้อพยพเฝ้าเตาอยู่ ไม่มีพวกเขาพรุ่งนี้ก็ไม่มีอาหารเช้า',
        'มาจากไหนเหรอ …อ๋อ ที่นั่น คนจากที่นั่นมีเยอะ ไม่เหงาหรอก',
        'คนชอบพูดว่า “ก็มาให้ถูกกฎหมายสิ” ลองไปดูว่าคิวนั้นยาวกี่ปี แล้วจะพูดไม่เหมือนเดิม',
      ],
      anticap: [
        'รู้ราคาที่ดินรอบลานนี้ไหม ทุกอย่างมีราคา ยกเว้นอากาศที่หายใจ',
        'เงินที่มหาเศรษฐีคนเดียวหาได้ในหนึ่งปี พอจะหาห้องให้ทุกคนที่นอนในสวนนี้',
        'ทำงานสามที่ยังจ่ายค่าเช่าไม่ไหว แบบนี้เรียกว่าขี้เกียจเหรอ',
        'ไม่ได้บอกว่าทุนนิยมเลวทั้งหมด ม้าที่ไม่มีบังเหียน สุดท้ายก็เหยียบคน',
        'ตึกกระจกนั่นว่างครึ่งหนึ่ง เขาว่าซื้อไว้ลงทุน ที่นี่บ้านคือการลงทุน',
      ],
      anarch: [
        'ลองนึกถึงโลกที่ไม่มีเจ้านายสิ น่ากลัวใช่ไหม แต่ตอนนี้เจ้านายก็ไม่ได้ปกป้องเรา',
        'ใส่ชุดดำไม่ได้แปลว่าจะทุบทุกอย่าง ไอ้คนถือขวดอาละวาดตรงนั้นไม่เกี่ยวกับเรา',
        'ไม่ได้เกลียดกฎ เกลียดกฎที่ลงมาจากข้างบนต่างหาก',
        'ธงนี้ไม่มีชาติ เลยไม่ต้องคำนับใคร',
        'คุณฟังคำสั่งใครอยู่ …ตัวเองเหรอ งั้นก็พวกเดียวกัน',
        'อนาธิปไตยคือการช่วยเหลือกัน ไม่ใช่ความวุ่นวาย พจนานุกรมผิด',
      ],
    },
    marching: {
      antiwar: ['ตอนนี้แหละ ตะโกนด้วยกัน — หยุดสงคราม!', 'วันนี้คนเยอะ วันแบบนี้เสียงแหบก็ไม่เจ็บ', 'คนที่ปราศรัยเมื่อกี้เสียลูกชายในสงคราม เสียงเขาถึงสั่นแบบนั้น', 'สันติภาพไม่ได้เงียบ มันจะมาก็ต่อเมื่อดังแบบวันนี้' ],
      antigov: ['วันนี้ถึงตาเราแล้ว ส่งเสียงให้เต็มที่เลย!', 'ข้างบนจะได้ยินไหม ก็ตะโกนจนกว่าจะได้ยิน', 'พวกผู้ใหญ่ประชุมกันแบบปิดหน้าต่าง งั้นเราก็ต้องเคาะหน้าต่าง', 'คนจ่ายภาษีถามคำถาม มันผิดตรงไหน' ],
      eco: ['ปฏิบัติตามกฎหมาย! …ขอโทษ ตะโกนดังไปหน่อย แต่ต้องดังถึงจะได้ยิน', 'วันนี้คณะนักร้องโบสถ์ก็มา ฟ้าคงได้ยิน', 'บาทหลวงที่มาวันนี้เรียกกฎหมายภูมิอากาศว่า “กฎหมายรักเพื่อนบ้าน”', 'แรบไบบอกว่าเผาถ่านหินน้อยลงหนึ่งพลั่ว ดีกว่าสวดเพิ่มอีกหนึ่งบท' ],
      migrant: ['จับมือกันไหม วันนี้แถวต้องยาวขึ้นอีกสักแถว', 'ทุกคนที่ยืนตรงนี้คือเพื่อนบ้านของใครสักคน', 'แม่ฉันก็ได้งานแรกแถวลานนี้ งานล้างจาน', 'ป้ายพวกนี้เขียนสามภาษา ให้ทุกคนเข้าใจ' ],
      anticap: ['เก็บภาษีคนรวย! …ไม่แตะกระเป๋าคุณหรอก คุณยังไม่ถึงขั้นนั้น', 'คนที่ยืนอยู่ตรงนี้วันนี้ ล้วนกังวลเรื่องค่าเช่า', 'เพนต์เฮาส์บนยอดตึกนั่น เจ้าของมาปีละสองครั้ง ที่เหลือห้องว่าง', 'ลองจ่ายค่าเช่าแถวนี้ด้วยค่าแรงชั่วโมงละ 17 ดอลลาร์ดูสิ คิดยังไงก็ไม่พอ' ],
      anarch: ['ช่วยถือธงหน่อยไหม วันนี้ใครถือก็ได้', 'วันนี้เป็นการชุมนุมของคนอื่น เราแค่คอยกันอยู่ข้างหลัง', 'แถวหน้าที่หันหน้าเข้าหาตำรวจ เราจะยืนเอง เด็ก ๆ ไปอยู่ข้างหลัง', 'ธงเป็นสีดำเพราะมันไม่ใช่สีของประเทศไหนเลย' ],
    },
    gatorTalk: {
      animal: 'อย่าฆ่าจระเข้ตัวนั้นนะ! …ถ้าโดนกัดเหรอ ก็หนีสิ มีทางที่ทั้งสองฝ่ายรอดอยู่แล้ว',
      eco: 'เขาว่ามันรอดเพราะท่อระบายน้ำอุ่น ความร้อนที่เราทิ้งเลี้ยงมันจนโต',
      anarch: 'จระเข้อยู่เมืองนี้โดยไม่ต้องจ่ายค่าเช่าด้วยนะ น่านับถือจริง ๆ',
      antiwar: 'เห็นตัวขาวใหญ่นั่นไหม เห็นแบบนั้นแล้วยังคิดจะสู้กันเองอีกเหรอ',
    },
    theme: {
      raids: { name: 'ต่อต้านการกวาดล้างผู้อพยพ', look: 'ป้ายผ้ามีรูปเด็ก ๆ แทรกอยู่ระหว่างป้าย คำขวัญเขียนสามภาษา', talk: [
        'เสียงเคาะประตูตอนเช้ามืดน่ากลัว นั่นคือเรื่องในละแวกบ้านเรา', 'ไม่มีเอกสารก็ไม่ได้แปลว่าไม่ใช่คน', 'ลุงข้างบ้านถูกพาตัวไป หมาบ้านนั้นยังนั่งรออยู่หน้าประตู', 'เด็กกลับจากโรงเรียนแล้วไม่มีใครอยู่บ้าน เดือนนี้เป็นครั้งที่สามแล้ว', 'เราไม่หลบซ่อน เรายืนอยู่ตรงนี้นี่ไง' ] },
      war: { name: 'หยุดสงคราม', look: 'ธงสันติภาพกับผ้าขาว มีคนอ่านรายชื่อออกเสียง', talk: [
        'ราคากระสุนนัดเดียวเท่ากับค่าข้าวเด็กหนึ่งคนหนึ่งวัน', 'การหยุดสงครามไม่ต้องการวีรบุรุษ ต้องการแค่การตัดสินใจ', 'เรื่องของประเทศไกล ๆ เหรอ ที่นั่นก็เคยมีลานแบบนี้', 'แค่อ่านรายชื่อก็ใช้เวลาเป็นชั่วโมง แต่เราจะอ่านให้จบ', 'วันที่หุ้นบริษัทอาวุธขึ้น เรายืนอยู่ตรงนี้' ] },
      climate: { name: 'ค้านการผ่อนกฎหมายภูมิอากาศ — ลดเชื้อเพลิงฟอสซิล', look: 'กลุ่มสิ่งแวดล้อมยืนร่วมกับคนจากโบสถ์ มัสยิด และธรรมศาลายิว ป้ายเรียกร้องให้ผู้ว่าการรัฐรักษาสัญญา', talk: [
        'ผู้ว่าฯ จะเลื่อนกฎหมายภูมิอากาศ แต่โลกไม่เลื่อนให้', 'ศิษยาภิบาล แรบไบ และอิหม่ามถือป้ายเดียวกัน วันแบบนี้หายาก', 'เราแค่อยากลดเชื้อเพลิงฟอสซิล ไม่ได้จะดับไฟทั้งเมือง', 'หน้าร้อนปีที่แล้วสถานีรถไฟใต้ดินน้ำท่วม นั่นไม่ใช่อนาคต มันคือปีที่แล้ว', 'สัญญาไว้เป็นกฎหมาย กฎหมายมีไว้ให้ทำตาม' ] },
      rich: { name: 'ต่อต้านความเหลื่อมล้ำด้านความมั่งคั่ง · ต่อต้านมหาเศรษฐี', look: 'คนสวมมงกุฎกระดาษสีทองแกล้งเดินวางมาด ทุกคนหัวเราะพลางโห่ใส่', talk: [
        'โลกที่คนคนเดียวซื้อเกาะได้ทั้งเกาะ แต่เราซื้อห้องเดียวไม่ได้', 'ไม่ได้เกลียดคนรวย เกลียดกฎที่เข้าข้างฝ่ายเดียว', 'จ่ายค่าเช่าแล้วเหลือแค่ป้ายนี้', 'มหาเศรษฐีเพิ่มหนึ่งคน คนที่นอนในลานนี้ก็เพิ่มหนึ่งคน ฉันนับแล้ว', 'เราไม่ได้อยากได้การปฏิวัติ แค่อัตราภาษีที่ยุติธรรม เรียบง่ายใช่ไหม' ] },
      queer: { name: 'ขบวนเดินปลดปล่อยเควียร์', look: 'ขบวนถือธงสีรุ้งเดินรอบสวน เสียงกลอง · กากเพชร · เสียงหัวเราะ', talk: [
        'ขบวนนี้ไม่มีโลโก้บริษัท ร่างกายเราไม่ใช่ป้ายโฆษณา', 'ที่นี่จะจูงมือใครเดินก็ได้ อย่างน้อยก็วันนี้', 'เดินด้วยกันสิ แค่เดินก็พอ นั่นคือจุดเริ่มต้น', 'ครั้งแรกที่มาเดินขบวนนี้ ฉันปิดหน้า ตอนนี้ฉันทากากเพชร', 'ยายฉันก็มาวันนี้ ถักผ้าพันคอสีรุ้งให้ด้วย' ] },
      resort: { name: 'ต่อต้านโครงการรีสอร์ตยักษ์', look: 'ป้ายผ้าเขียนว่า “ไม่ขาย” คนแก่และเด็ก ๆ ถือแผนที่ละแวกบ้าน', talk: [
        'ถ้ารีสอร์ตคาสิโนมา ค่าเช่าจะขึ้นสองเท่า แล้วเราก็ถูกไล่ไป', 'ร้านขนมปังแถวนี้อายุห้าสิบปี รีสอร์ตจะซื้อห้าสิบปีนั้นได้เหรอ', 'สวนสาธารณะไม่ใช่ของขาย', 'ฝั่งรีสอร์ตบอกจะให้งาน งานทำความสะอาด บนที่ที่รื้อบ้านเราไป', 'พ่อแม่ฉันเจอกันครั้งแรกที่ม้านั่งในสวนนี้ จะขายด้วยไหม' ] },
      life: { name: 'ชีวิตไม่ใช่เกม — ต่อต้านความรุนแรง · ความเกลียดชัง · การฆาตกรรม', look: 'เทียน ดอกไม้ และกระดาษเขียนชื่อ มีคนร้องเพลงเบา ๆ', talk: [
        'ชีวิตไม่ใช่เกม ไม่มีปุ่มเริ่มใหม่', 'บางคนเชื่อว่าตายแล้วก็เกิดใหม่ เลยทำร้ายคนอื่นได้ง่าย ๆ ละมั้ง', 'ช่วยเรียกชื่อพวกเขาหน่อย พวกเขาไม่อยากเหลือแค่ตัวเลข', 'ดอกไม้แต่ละดอกที่วางไว้ตรงนี้ เคยเป็นวันเกิดของใครสักคน', 'แม้เวลาโกรธ เราก็ชูเทียนแทนการชูกำปั้น นั่นคือวิธีที่เราชนะ' ] },
    },
    protestNow: 'ลานด้านใต้ยูเนียนสแควร์ — การชุมนุมวันนี้: {name}',
    gatorRise: 'ฝาท่อระบายน้ำขยับ — จระเข้สีซีดขาวคลานออกมาจากท่อ',
    gatorAway: 'จระเข้ขาวลื่นหายลงไปในท่อ เหลือแต่ไอน้ำลอยขึ้นมา',
    studioNoPlan: 'ห้องสตูดิโอนี้มีเฟอร์นิเจอร์ครบแล้ว ไม่มีที่วางเพิ่ม',
    gang: {
      agitatorSub: 'แฝงตัวในม็อบ ยุให้เผา', zealotSub: 'ตะโกนเรื่องวันสิ้นโลก · เข้าใกล้แล้วจะทำร้าย', vigilSub: 'เล็งแต่คนที่ทำชั่ว', crewSub: 'แก๊งคุมเขต · รุมกันเข้ามา', psychoSub: 'ทำร้ายใครก็ได้โดยไม่มีเหตุผล',
      agitatorLook: 'ฮู้ดดำ ผ้าปิดถึงจมูก กระเป๋าตุง — ขวดหรือหินก็ไม่รู้', zealotLook: 'เสื้อคลุมขาวมอซอ ห้อยแผ่นไม้เขียนว่า “วาระสุดท้ายมาแล้ว” สายตาไม่หยุดนิ่ง', vigilLook: 'แจ็กเก็ตทหารอากาศสีเข้ม · หมวกดำ · ถือไม้เบสบอล สายตาเหมือนผู้พิทักษ์ แต่ตัดสินเอง', crewLook: 'ผ้าโพกหัวสีเดียวกัน สวมแหวนทุกนิ้ว แค่สบตาส่งสัญญาณกันก็เข้ามาขวางทาง', psychoLook: 'สายตาเลื่อนลอย ใส่เสื้อผ้าไม่เข้ากับฤดู พูดคนเดียวขาด ๆ หาย ๆ',
      agitatorLines: ['ประท้วงสงบเหรอ มันเปลี่ยนอะไรได้!', 'คืนนี้แค่กระจกแตกสักไม่กี่บาน ก็ได้ออกข่าวแล้ว', 'เห็นแถวตำรวจนั่นไหม คืนนี้ตรงนั้นแหละคือเวที', 'ถือป้ายเงียบ ๆ ไม่มีใครมองหรอก ต้องจุดไฟถึงจะมอง', 'ฉันไม่ได้อยู่ฝ่ายไหน ฉันอยู่ฝ่ายที่เสียงดัง' ], zealotLines: ['มือจากชั้นล่างกำลังโผล่ขึ้นมา! มองไม่เห็นเหรอ!', 'ข้าเกิดใหม่มานับครั้งไม่ถ้วน เจ้าก็เหมือนกันใช่ไหม', 'นกพิราบในลานรู้หมดแล้ว มันกำลังนับ', 'ถ้าระฆังดังก็สายไปแล้ว! มันดังไปแล้ว!', 'ชาติหน้าของเจ้าเป็นชาติที่เท่าไร? นับหรือยัง?' ], vigilLines: ['ตำรวจทำไม่ได้ เราก็ทำเอง', 'คนดีเราไม่ยุ่ง แล้วแกล่ะ', 'ขโมยล้วงกระเป๋าแถวนี้ ฉันจำหน้าได้หมด คนต่อไปจะเป็นใครนะ', 'เราไม่รับเงิน แต่ก็ไม่ปล่อยใครง่าย ๆ', 'กลางคืนอย่าเดินตัดสวน มีพวกอื่นที่ไม่ใช่เรา' ], crewLines: ['ที่นี่บล็อกของเรา', 'อย่าถ่ายรูป จริงจังนะ', 'เจ้าของร้านเดลีหัวมุมให้กาแฟเราฟรี รู้ไหมทำไม', 'พี่ใหญ่บอกว่าลานนี้มีเจ้าของสองคน นายกเทศมนตรีกับพวกเรา', 'หลบตาซะ นั่นคือการทักทายของแถวนี้' ], psychoLines: ['…', 'เลิกมอง เลิก เลิก', 'เสียงดังเกินไป ทำไมทุกคนเสียงดังขนาดนี้', 'รถไฟใต้ดินคุยกับฉัน แกได้ยินไหม', 'หนาว ไม่สิ ร้อน ไม่สิ…' ],
      agitatorTaunt: ['เฮ้ย ตรงนั้น! แกเป็นพวกเดียวกับพวกนั้นเหรอ', 'ต้องเผาให้หมดถึงจะเปลี่ยน!', 'ถ้าจะแค่ดูก็ไปไกล ๆ!', 'คืนนี้ถนนเป็นของเรา!', 'เปิดกล้อง! นี่คือประวัติศาสตร์!', 'ตำรวจมาก็แยกย้าย แล้วค่อยรวมใหม่ รู้ใช่ไหม' ],
      agitatorDemand: ['ขว้างหินสักก้อนสิ ไอ้ขี้ขลาด!', 'เอาเงินในกระเป๋าแกมาซื้อขวดเพลิงซะ!', 'มีเงินซื้อน้ำมันใช่ไหม รู้หมดแหละ', 'ส่งกระเป๋านั่นมา เพื่ออุดมการณ์' ],
      agitatorGiveUp: ['หึ ขี้ขลาด', 'เจอกันม็อบหน้า', 'ยังไงแกก็ไม่ได้ออกข่าวหรอก', 'ไฟยังมีพรุ่งนี้' ],
      zealotTaunt: ['จงกลับใจ! วาระสุดท้ายมาถึงแล้ว!', 'ข้าเห็นชั้นล่างแล้ว! ชั้นแห่งไฟและเถ้า!', 'เจ้า เจ้ามีกลิ่น — กลิ่นนรก!', 'ไม่มีชื่อเจ้าในบัญชีสวรรค์!', 'เงาของเจ้าจะร่วงลงไปก่อนตัวเจ้า!', 'ชั้นแห่งไฟกำลังเรียกชื่อเจ้า!' ],
      zealotDemand: ['คุกเข่าลง! เดี๋ยวนี้!', 'ต้องชำระล้าง — ด้วยมือข้า!', 'วางบาปของเจ้าลง! เริ่มจากกระเป๋าเงิน!', 'จงถวาย! นี่คือโอกาสสุดท้าย!' ],
      zealotGiveUp: ['…พระผู้เป็นเจ้าทรงเลื่อนเรื่องของเจ้าไปวันอื่นแล้ว', 'หนีไปเถอะ ยังไงก็เจอกันที่ชั้นล่าง', '…เสียงระฆังไกลออกไป ไม่ใช่วันนี้', 'จงภาวนา ไม่ใช่เจ้า แต่ข้า' ],
      vigilTaunt: ['แกใช่ไหม เห็นหมดแล้ว สิ่งที่แกทำ', 'ย่านนี้เราดูแลเอง', 'ตำรวจไม่มาหรอก เราเลยมาแทน', 'คนทำชั่วมันมีกลิ่น', 'ลองหนีดูสิ ตรอกแถวนี้เรารู้ดีกว่า', 'คืนนี้หน้าแกอยู่ในรายชื่อตรวจตรา' ],
      vigilDemand: ['ยกมือขึ้น ลงโทษตามความยุติธรรม', 'อย่าคิดหนี บล็อกนี้ของเรา', 'เอาของที่ขโมยมาออกมาให้หมด กระเป๋ากางเกงด้วย', 'คุกเข่าลง จนกว่าตำรวจจะมา' ],
      vigilGiveUp: ['คราวหน้าไม่รอด', '…ตามไปสุดบล็อกไม่ได้', 'วันนี้ปล่อยไป แต่จดไว้ในบัญชีแล้ว', 'ออกไปจากบล็อกนี้ แค่นั้นพอ' ],
      crewTaunt: ['รู้ไหมว่ามาเขตใคร', 'เฮ้ รองเท้าสวยนี่', 'ไม่ทักทายพี่ ๆ หน่อยเหรอ', 'นักท่องเที่ยว หลงทางเหรอ', 'มือถือดีนี่ ขอยืมหน่อยได้ไหม', 'จะผ่านตรงนี้ต้องขออนุญาตเราก่อน' ],
      crewDemand: ['ส่งกระเป๋าตังค์มา เงียบ ๆ', 'ค่าผ่านทาง เงินสด', 'ถอดนาฬิกาด้วย ช้า ๆ', 'วันนี้ลดครึ่งราคา จ่ายแค่ครึ่ง' ],
      crewGiveUp: ['โชคดีไปนะ', 'คราวหน้าเดินอ้อมเขตเรา', 'ไปซะก่อนพี่ใหญ่จะมา', 'วันนี้อารมณ์ดี ปล่อยไป' ],
      psychoTaunt: ['…', 'มองอะไร', 'ฮิฮิ… ฮิฮิฮิ…', 'แก แก แก', 'ยิ้มทำไม อย่ายิ้ม', 'เข้ามาใกล้ ๆ สิ ไม่ อย่ามา' ],
      psychoDemand: ['!!!', 'ก็แค่… ก็แค่!', 'ของฉัน! ของฉัน!', 'คืนมา! คืนมา!' ],
      psychoGiveUp: ['…', 'ไปไหนแล้ว…', 'เงียบแล้ว ตอนนี้เงียบแล้ว', '…ใครนะ?' ],
    },
    sales: {
      unitShort: { nyc: 'ยูนิตชั้น 27 ฝั่งสวน', nycroom: 'สตูดิโอชั้น 6' },
      about: {
        nyc: ['ที่นี่คือยูเนียนพาร์ก เรสซิเดนซ์ คอนโดที่มองเห็นสวนค่ะ', 'มีพนักงานเฝ้าประตูยี่สิบสี่ชั่วโมง และมีสวนบนดาดฟ้า', 'บ้านระดับนี้ในย่านนี้ ปีหนึ่งออกมาไม่กี่ห้องเองค่ะ'],
        nycroom: ['สตูดิโอถนนที่ 14 ค่ะ ตึกอิฐเก่าแต่ข้างในรีโนเวตใหม่', 'ห้องเดียวมีครัว ที่นอน ห้องน้ำครบ ที่แมนฮัตตันห้องเดียวก็ซื้อขายกันค่ะ', 'เล็กเหรอคะ ที่นี่เรียกว่า “อบอุ่น” ค่ะ ราคาไม่อบอุ่นเท่าไหร่'],
      },
      unit: {
        nyc: ['สองห้องนอน · ห้องน้ำ · ครัวกว้าง · ระเบียงฝั่งสวน', 'ยืนที่หน้าต่างจะเห็นการชุมนุมในลานทั้งหมด วันเงียบ ๆ หายากค่ะ'],
        nycroom: ['สตูดิโอหนึ่งห้อง ครัวเล็ก · เตียง · ห้องน้ำ พร้อมเฟอร์นิเจอร์บิลต์อิน', 'เฟอร์นิเจอร์ครบแล้วจึงไม่มีที่วางเพิ่ม ย้ายเข้ามาแค่ตัวก็พอค่ะ'],
      },
    },
    jobTag: 'NOW HIRING',
    cart: { name: 'พ่อค้ารถเข็น', sub: 'รถเข็นฮอทด็อก · ถั่วลิสงคั่วน้ำผึ้ง', look: 'ร่มสีเหลืองน้ำเงินบนรถเข็นสีเงิน ควันย่างฮอทด็อกปนกลิ่นหวานของถั่วลิสงคั่วน้ำผึ้ง', lines: ['ฮอทด็อก! ฮอทด็อกร้อน ๆ!', 'ใส่หอมใหญ่ไหม มัสตาร์ดฟรี', 'หนาว ๆ แบบนี้ต้องฮอทด็อก', 'ได้กลิ่นถั่วลิสงคั่วเลยมาใช่ไหม ใคร ๆ ก็เป็นแบบนั้น', 'ม็อบมาทีไรขายดี ตะโกนแล้วหิว'] },
  },
  en: {
    airport: 'New York International Airport', ticketCity: 'New York', cityShort: 'New York', zone: 'New York · Union Square', lifeWhere: 'New York',
    flightLine: 'Below the clouds, two rivers hold an island between them. The island is covered in buildings to the last inch.',
    landed: 'You land in New York. The cold wind carries the smell of grilled hot dogs and the sound of sirens.',
    cabRumor: [
      'Union Square? No idea what the protest is today. The signs change every half hour.',
      'The lights take forever to change on Park Avenue. Sometimes it’s faster to walk.',
      'See the steam coming out of the manholes? Don’t ask what lives down there.',
      'This city gets mad if you’re one minute late. And everybody’s late.',
      'The chess guys at the south end of the square — if there’s money on it, don’t beat them. No, you won’t beat them.',
      'The standard tip is 20%. Give 15% and the driver sighs.',
      'In winter it snows and nobody stops. They just walk with their coffee.',
      'Don’t cut through the park at night. The ones talking to themselves are usually fine. The quiet ones walking toward you aren’t.',
      'New York roofs still have round wooden water tanks on them. A hundred-year-old system, and people still wash and drink from them.',
    ],
    apSign: 'New York International Airport', immigSign: 'Departures — Passport Control', taxiSign: 'TAXI',
    names: {
      antiwar: 'Anti-war activist', antigov: 'Anti-government protester', eco: 'Environmental activist', animal: 'Animal rights activist', migrant: 'Immigrant rights advocate', anticap: 'Anti-capitalist', anarch: 'Anarchist',
      protester: 'Protester', speaker: 'Speaker',
      agitator: 'Riot instigator', zealot: 'Fanatic', vigil: 'Vigilante', crew: 'Street gang member', psycho: 'Random attacker', gator: 'White sewer gator',
    },
    look: {
      antiwar: 'A hand flag painted with a peace sign over one shoulder. The stiff knees of someone who has stood a long time.',
      antigov: 'Three of them with the same slogan taped to their backs. Hoarse, and still ready to shout.',
      eco: 'Recycled cardboard sign, a tumbler, muddy sneakers. A seed packet pokes out of the bag.',
      animal: 'A small sign: “Animals are not ours.” Flyers in every pocket.',
      migrant: 'A clipboard with petitions and a free legal clinic flyer. Says hello in three languages.',
      anticap: 'Hand-knit beanie, an old army jacket. The book in hand is underlined to death.',
      anarch: 'All black, hood half down, a black flag. The eyes are calmer than you’d expect.',
      protester: 'Sign held high. Could be a first-timer, could be here every week.',
      speaker: 'Up on a milk crate with a megaphone. The voice reaches the far end of the square.',
    },
    talk: {
      antiwar: [
        'Wars always happen far away. So everyone thinks it isn’t their business.',
        'My father was a soldier. He came back and never once talked about it. That silence is why I’m standing here.',
        'Peace is naive? Name one problem a bomb actually solved.',
        'If you only see the death toll on the news, they become numbers. Say their names and they’re people again.',
        'People have gathered and shouted in this square for over a hundred years. It’s just our turn.',
        'Your hands look rough. Hands that have fought a lot. …You can stop, you know. Really.',
      ],
      antigov: [
        'Governments change, we’re still here. Doesn’t matter who sits down — it’s the chair that’s the problem.',
        'They collect our taxes like clockwork but never answer our questions. So we ask louder.',
        'The three of us are a team. One shouts, one carries the water, one writes down badge numbers.',
        '“It won’t change anything.” Think about who loves hearing that the most.',
        'This is a peaceful protest. If someone over there is about to throw a bottle, we’re the first to stop them. Those people aren’t with us.',
      ],
      eco: [
        'The sea rises a few millimeters every year. This island is just high enough for us to pretend we haven’t noticed.',
        'The subway stations are a sauna in summer. A little hotter every year.',
        'There’s talk of quietly delaying the law they promised. The smokestacks don’t take a break while they delay.',
        'Church, mosque and synagogue folks came out together. One sky, they say.',
        'Bring your own cup. Oh, you already do? Then, good for you.',
        'Every tree in this square has a number. Somebody’s written down who looks after each one.',
      ],
      animal: [
        'Don’t feed bread to the park pigeons. Full bellies, sick birds.',
        'The carriage horses in Central Park stand on hot asphalt in midsummer. They call it romantic.',
        'Animals feel pain. They just can’t say so.',
        'Everyone thinks the white alligator in the sewers is a joke. But did it climb down there by itself?',
        'People bought baby gators as souvenirs and flushed them when they grew. That’s what people did.',
        'I won’t stop you eating meat. Just think, once, about where it came from.',
      ],
      migrant: [
        'Who here was here from the start? Everybody came on somebody’s boat.',
        'When the raids come at dawn, the kids don’t go to school. They’re scared Mom won’t come home.',
        'Free legal advice is available. You have rights even if you don’t have papers. Please remember that.',
        'Immigrants work the stoves in eight out of ten restaurant kitchens in this city. Without them, there’d be no breakfast tomorrow.',
        'Where are you from? …Oh, there. Lots of your people here. You won’t be lonely.',
        '“Just come legally,” they say. Find out how many years you’d have to wait in line and you’ll change your tune.',
      ],
      anticap: [
        'Know what the land around this square costs? Everything has a price tag except the air.',
        'What one billionaire earns in a year could pay for a room for everyone who sleeps in this park.',
        'I work three jobs and still can’t make rent. Does that make me lazy?',
        'I’m not saying all of capitalism is evil. A horse with no reins eventually tramples people.',
        'That glass tower is half empty. “Investment units.” Homes are investments here.',
      ],
      anarch: [
        'Imagine a world with no masters. Scary? The masters aren’t protecting us now either.',
        'Black clothes don’t mean we smash everything. That guy over there waving a bottle has nothing to do with us.',
        'I don’t hate rules. I hate rules handed down from above.',
        'This flag has no country. So it salutes no one.',
        'Whose orders do you live by? …Your own? Then you’re one of us.',
        'Anarchy is mutual aid. Not chaos. The dictionary got it wrong.',
      ],
    },
    marching: {
      antiwar: ['Now. Shout with me — stop the war!', 'Big crowd today. On days like this, my throat doesn’t hurt even when I’m hoarse.', 'I hear the speaker earlier lost a son in the war. That must be why their voice was shaking so much.', 'Peace isn’t quiet. It only comes when it’s this loud.' ],
      antigov: ['It’s our turn today. Let’s hear those voices!', 'Are they listening up there? We shout until they do.', 'They hold their meetings with the windows shut. So we knock on the windows.', 'Since when is it a crime for a taxpayer to ask a question?' ],
      eco: ['Obey the law! …Sorry, was that too loud? They only hear us when we shout.', 'Even a church choir came today. The sky will hear it.', 'The priest who came today calls the climate law the “love your neighbor law.”', 'The rabbi says one less shovel of coal beats one more prayer.' ],
      migrant: ['Hold hands with me? The line needs to be one person longer today.', 'Everyone standing here is somebody’s neighbor.', 'My mom got her first job right here in this square too. Washing dishes.', 'These signs are in three languages. So everyone understands.' ],
      anticap: ['Tax the rich! …Not your wallet. You’re not there yet.', 'Everyone standing here today is worried about rent.', 'That penthouse up top? The owner comes twice a year. The rest of the time it’s empty.', 'Try paying rent here on seventeen dollars an hour. The math doesn’t work.' ],
      anarch: ['Hold the flag for me? Anyone can carry it today.', 'Today it’s someone else’s protest. We just guard the back.', 'We’ll take the front, facing the police. Kids to the back.', 'The flag is black because it’s no country’s color.' ],
    },
    gatorTalk: {
      animal: 'Don’t kill that gator! …If it bites? Then run. There’s a way where both of you live.',
      eco: 'They say it survived because the sewers are warm. Our wasted heat raised that gator.',
      anarch: 'That gator lives in this city rent-free. Respect.',
      antiwar: 'Did you see that big white thing? You see that and still want to fight each other?',
    },
    theme: {
      raids: { name: 'Stop the immigration raids', look: 'A banner with children’s photos between the signs. Slogans in three languages.', talk: [
        'A knock on the door before dawn is terrifying. That’s our neighborhood.', 'You’re still a person even if you don’t have papers.', 'The man next door was taken. His dog still waits by the door.', 'A kid came home from school and nobody was there. Third time this month.', 'We’re not hiding. We’re standing right here.' ] },
      war: { name: 'Stop the war', look: 'Peace flags and white cloth. Someone reads a list of names out loud.', talk: [
        'The price of one bullet is a child’s food for a day.', 'Stopping a war doesn’t need heroes. Just a decision.', 'A faraway country? They had squares like this too.', 'Reading the names takes an hour. We’ll read every one.', 'On the days arms stocks go up, we stand here.' ] },
      climate: { name: 'Don’t weaken the climate law — cut fossil fuels', look: 'Climate groups stand with church, mosque and synagogue folks. Signs tell the governor to keep the promise.', talk: [
        'The governor wants to slow down the climate law. The planet won’t slow down for us.', 'A pastor, a rabbi and an imam holding the same sign. You don’t see that every day.', 'We’re asking to cut fossil fuels, not to turn off the city.', 'Last summer the subway stations flooded. That’s not the future. That was last year.', 'The promise was written into law. Laws are there to be kept.' ] },
      rich: { name: 'Against wealth inequality · against billionaires', look: 'Someone in a paper gold crown struts on purpose. Everyone laughs and boos.', talk: [
        'A world where one man can buy an island, and we can’t buy one room.', 'I don’t hate rich people. I hate rules that favor one side.', 'After rent, this sign is all I have left.', 'Every time there’s one more billionaire, there’s one more person sleeping in this square. I’ve counted.', 'We don’t want a revolution. Just a fair tax rate. Modest, right?' ] },
      queer: { name: 'Queer Liberation March', look: 'A rainbow-flag procession circles the park. Drums, glitter, laughter.', talk: [
        'No corporate logos in this march. Our bodies aren’t billboards.', 'Here you can hold anyone’s hand. Today, at least.', 'Walk with us! Just walking is enough. That’s how it starts.', 'The first time I came to this march I covered my face. Now I wear glitter.', 'My grandma came today. She knitted me a rainbow scarf.' ] },
      resort: { name: 'No mega-resort development', look: 'A banner: “NOT FOR SALE.” Old folks and kids holding maps of the block.', talk: [
        'If the casino resort comes, rents double and we get pushed out.', 'The bakery here is fifty years old. Can a resort buy fifty years?', 'A park isn’t something you sell.', 'The resort says it’ll bring jobs. Cleaning jobs. On the spot where they tore our homes down.', 'My parents first met on a bench in this park. Is that for sale too?' ] },
      life: { name: 'Life is not a game — against violence, hate and murder', look: 'Candles and flowers and names on paper. Someone sings quietly.', talk: [
        'Life isn’t a game. There’s no restart button.', 'Some people think they’ll just be born again. Maybe that’s why they hurt others so easily.', 'Say their names. They didn’t want to end up as numbers.', 'Every flower here was somebody’s birthday once.', 'Even when we’re angry, we raise candles instead of fists. That’s how we win.' ] },
    },
    protestNow: 'Union Square, south plaza — today’s protest: {name}',
    gatorRise: 'A manhole cover rattles — a bleached-white alligator crawls out of the sewer.',
    gatorAway: 'The white gator slides back down the manhole. Only steam rises.',
    studioNoPlan: 'It’s a furnished studio — there’s no room to put anything else.',
    gang: {
      agitatorSub: 'Blends into protests and urges others to start fires', zealotSub: 'Shouts about the end · attacks if you get close', vigilSub: 'Only goes after people who did wrong', crewSub: 'A crew holding its corner · attacks in a pack', psychoSub: 'Hits anyone, for no reason',
      agitatorLook: 'Black hoodie, bandana up to the nose. Pockets bulging — bottles or rocks.', zealotLook: 'A grubby white robe and a board around the neck: “THE END IS HERE.” The eyes never settle.', vigilLook: 'Dark bomber jacket, black cap, a bat in hand. His eyes say he’s here to protect the neighborhood, but he’s appointed himself judge.', crewLook: 'Matching bandanas, a ring on every finger. They exchange a glance and block the way.', psychoLook: 'Unfocused eyes, clothes wrong for the season. Muttering that stops and starts.',
      agitatorLines: ['Peaceful protest? What did that ever change!', 'Smash a few windows tonight and we’re on the news.', 'See that police line? That’s tonight’s stage.', 'Hold a sign quietly and nobody looks. Light a fire and they all look.', 'I’m not on anyone’s side. I’m on the loud side.' ], zealotLines: ['The hands are coming up from below! Can’t you see them!', 'I have been born again more times than I can count. You too, right?', 'The pigeons in this square know. They are counting.', 'When the bell rings it is too late! It has already rung!', 'Which life is your next one? Have you counted?' ], vigilLines: ['The cops can’t do it, so we do.', 'We don’t touch good people. What about you?', 'I know every pickpocket on this block by face. Wonder who’s next.', 'We don’t take money. We don’t let things slide either.', 'Don’t cut through the park at night. There are others out there besides us.' ], crewLines: ['This is our block.', 'No photos. For real.', 'The deli guy on the corner gives us coffee for free. Wonder why.', 'The boss says this square has two owners. The mayor and us.', 'Eyes down. That’s how we say hello around here.' ], psychoLines: ['…', 'Stop looking. Stop. Stop.', 'It’s too loud. Why is everyone so loud.', 'The subway talks to me. Do you hear it?', 'Cold. No, hot. No…' ],
      agitatorTaunt: ['Hey, you! You with them?', 'Burn it all down, that’s how things change!', 'If you’re just gonna watch, get lost!', 'Tonight the streets are ours!', 'Cameras on! This is history!', 'Cops come, we scatter, then we regroup. Got it?' ],
      agitatorDemand: ['Throw one rock, coward!', 'You’re footing the bill for the firebombs!', 'You’ve got gas money. I can tell.', 'Hand over the bag. It’s for the cause.' ],
      agitatorGiveUp: ['Pfft. Chicken.', 'See you at the next one.', 'You’d never make the news anyway.', 'There’s fire tomorrow too.' ],
      zealotTaunt: ['Repent! The end is here!', 'I have SEEN the floors below! Fire and ash!', 'You — you smell of it — of Hell!', 'Your name is not in the book above!', 'Your shadow will fall before you do!', 'The floor of fire is calling your name!' ],
      zealotDemand: ['On your knees! NOW!', 'You need cleansing — by my hand!', 'Lay down your sins! Starting with your wallet!', 'Make an offering! This is your last chance!' ],
      zealotGiveUp: ['…The Lord has put you off for another day.', 'Run. We’ll meet downstairs anyway.', '…The bell grows faint. Not today.', 'Pray. Not you. Me.' ],
      vigilTaunt: ['It was you. I saw what you did.', 'We look after this block.', 'The cops aren’t coming. That’s why we did.', 'Bad people have a smell.', 'Go ahead, run. We know these alleys better than you.', 'Your face is on tonight’s patrol list.' ],
      vigilDemand: ['Hands up. Justice is served.', 'Don’t even think about running. This block is ours.', 'Hand over everything you stole. Empty your pockets too.', 'On your knees. Until the cops show.' ],
      vigilGiveUp: ['Next time you won’t get away.', '…Can’t chase you all the way to the end of the block.', 'You get a pass today. It’s in the book, though.', 'Leave this block. That’s enough.' ],
      crewTaunt: ['You know whose corner this is?', 'Yo, nice shoes.', 'Not gonna say hi to the big guys?', 'Hey, tourist. Lost?', 'Nice phone. Mind if we borrow it?', 'You need our say-so to walk through here.' ],
      crewDemand: ['Wallet. Quietly.', 'Toll. Cash.', 'Watch too. Slowly.', 'Half price today. Just pay half.' ],
      crewGiveUp: ['Lucky day.', 'Next time walk around our block.', 'Get lost before the bosses show up.', 'I’m in a good mood. You’re lucky.' ],
      psychoTaunt: ['…', 'What you looking at?', 'Heh… heh heh…', 'You. You. You.', 'Why are you smiling? Don’t smile.', 'Come closer. No. Don’t.' ],
      psychoDemand: ['!!!', 'Just— just—!', 'Mine! It’s mine!', 'Give it back! Give it back!' ],
      psychoGiveUp: ['…', 'Where’d you go…?', 'Quiet now. It’s quiet now.', '…Who was that?' ],
    },
    sales: {
      unitShort: { nyc: '27th-floor park-side home', nycroom: '6th-floor studio' },
      about: {
        nyc: ['This is Union Park Residences — a condo overlooking the park.', 'A doorman around the clock, and a garden on the roof.', 'Homes like this in this neighborhood come up only a few times a year.'],
        nycroom: ['These are the 14th Street Studios. An old brick building, renovated inside.', 'One room with a kitchen, a bed nook and a bathroom. In Manhattan, people buy and sell a single room.', 'Small? Here we call it “cozy.” The price isn’t cozy.'],
      },
      unit: {
        nyc: ['Two bedrooms, a bath, a big kitchen and a terrace facing the park.', 'From the window you can watch every protest in the square. Quiet days are rare.'],
        nycroom: ['One studio: a small kitchen, a bed, a bathroom, built-in furniture included.', 'It comes fully furnished, so there’s no room for more. Just bring yourself.'],
      },
    },
    jobTag: 'NOW HIRING',
    cart: { name: 'Cart vendor', sub: 'Hot dog · honey-roasted peanut cart', look: 'A yellow-and-blue umbrella over a silver cart. Smoke from the hot dog grill mingles with the sweet smell of honey-roasted peanuts.', lines: ['Hot dogs! Hot dogs here!', 'Onions? Mustard’s free.', 'Cold like this, you need a hot dog.', 'The smell of roasting peanuts brought you here, right? Happens to everyone.', 'Protests are good for business. Shouting makes people hungry.'] },
  },
};
