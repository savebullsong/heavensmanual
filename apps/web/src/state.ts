// 이 브라우저에만 남는 가벼운 저장 (서버 저장은 1단계-B에서)
import type { Look, Arrival } from './character.ts';
import type { Lang } from './i18n.ts';

/** 283차 · 293차 테메나크 임무 하나 — 수배범 체포 · 구역 순찰(지점 wave/waves) · 매장 경비(b 가게 · startAt) · 요인 경호(b 만나는 곳 → b2 · picked · amb) · 실종자 수색(t 자리 · g 안내 · v 누구 · held) */
export interface TmOrderSave {
  id: string; kind: 'bounty' | 'patrol' | 'guard' | 'vip' | 'search' | 'raid'; city: string; zid: string; at: number; until: number; pay: number;
  /** 294차 거점 단속: 장부회 거점 종류 · 287차 인스턴스 장부(간판 번호 · 쓰러뜨린 놈 · 끝) */
  mk?: 'rival' | 'casino' | 'loan'; mi?: { f: number; killed?: Record<string, number>; done?: 1; burn?: 1 };
  tier?: number; r?: number; t?: { i: number; j: number }; spawned?: boolean;
  wave?: number; waves?: number;
  b?: number; bn?: string; startAt?: number; gw?: number;
  b2?: number; bn2?: string; picked?: boolean; amb?: number; v?: number;
  g?: { i: number; j: number }; held?: boolean; seen?: boolean;
}
export interface Save {
  look?: Look; // 이번 생의 몸 (문을 나서며 정한다)
  arrival?: { kind: Arrival; look: Look }; // 우주새에 처음 나타난 모습 (무작위)
  region?: string;
  /** 98차 국적 (이번 생 — 환생할 때 다시 정한다). 모국 도시에서는 내국인, 그 밖에서는 외국인 */
  nation?: string;
  /** 98차 외국인이 그 도시에서 산 물건 값 (떠날 때 공항에서 부가세를 돌려받는다) — 도시 → 바트 셈 */
  vat?: Record<string, number>;
  /** 98차 국적을 처음 알린 적이 있다 (예전 저장) */
  natNoticed?: boolean;
  visits: number;
  lang?: Lang;
  // 이번 생 (죽으면 사라진다)
  wallet?: number;
  /** 45차: 지금 세계가 아닌 쪽의 지갑 (현실 · 천국) */
  wallets?: { real?: number; heaven?: number };
  /** 45차: 노을과 지옥 정벌 중 (천국에서 떠나 고른 층에서 싸운다 · 한 번 쓰러지면 끝) */
  /** 61차 후속 캐시백: 우주새(현실) · 유황새(지옥)에서 쓴 돈 누적 (현실은 밧 단위) · 아직 말하지 않은 돌려준 돈 */
  cb?: { real: number; hell: number; owedReal?: number; owedHell?: number };
  /** 61차 후속: 마지막으로 정벌을 떠난 시각 (현실 시간 한 시간에 한 번) */
  crusadeLast?: number;
  /** 145차: 인시토르를 이긴 사람은 이레 동안 13 · 14층을 오간다 — 끝나는 시각 (ms) */
  insitorPass?: number;
  /** 147차 눈물 젖은 빵: 마지막으로 먹은 날(UTC 일수) · 신앙 +1이 끝나는 때 (ms) */
  tearDay?: number; tearUntil?: number;
  crusade?: { floor: number; at: number; got: Record<string, number>; kills: number; /** 떠나기 전 지옥 진행 (돌아오면 되돌린다) */ snap: unknown; exp0: number; rank0: number; /** 61차 후속: 노을의 남은 체력 */ nhp?: number };
  /** 은행 통장: 죽어도 남는다 (영혼이 아니라 계정·기기에 붙음) · 156차(3): 지금 있는 나라(bankAt) 은행의 통장 */
  bank?: number;
  /** 156차(3): 다른 나라 은행에 맡긴 돈 (바트 단위) — 그 나라 은행에서만 찾는다 · bank 가 어느 나라 통장인지 */
  banks?: Partial<Record<BankCity, number>>;
  bankAt?: BankCity;
  /** 190차: 파리 · 뉴욕 은행이 생긴 뒤 한 번 옮겼다 · 옮긴 통장을 알릴 문자 (보내면 지운다) */
  bankMig190?: 1; bankMigNote?: { from: BankCity; to: BankCity; bal: number };
  /** 191차 해외 송금: 보내는 중인 돈(바트 · 도착하면 받는 나라 통장으로) · 한도 셈용 기록(1년) */
  remits?: { from: BankCity; to: BankCity; amt: number; at: number; due: number; fast?: 1; ref: string }[];
  remitLog?: { at: number; from: BankCity; b: number }[];
  /** 191차 파리 리브레 A(비과세 저축통장): 잔고 · 올해 쌓인 이자 · 지금 보름 번호 · 이 보름의 가장 낮은 잔고 (모두 바트) */
  livret?: { bal: number; acc: number; q: number; qmin: number; /** 192차: 마지막으로 알린 금리 (바뀌면 문자) */ r?: number };
  /** 156차(3) 윤회: 몇 번째 생 · 이 몸이 태어난 때(ms) · 병을 마지막으로 셈한 때 · 현실에서 죽어 상속 정산을 기다린다 · 막 다시 태어났다(독백 · 정산 문자) */
  /** 181차 지옥에 떨어진 횟수 */
  hellTrip?: number;
  /** 181차 마지막 피로 한 줌을 받은 게임 날 (게임 하루 = 현실 2시간에 한 번) */
  lastBitDay?: number;
  lives?: number; bornAt?: number; illChk?: number; estateDue?: boolean;
  /** 158차 생애: 이 몸의 처음 나이 · 정해진 죽음의 날 · 그 병 (태어날 때 정한다) */
  life?: { age0: number; end: number; ill: import('./i156b.ts').Illness };
  /** 158차 떨어져 다친 몸: 최대 체력에서 잠기는 몫 (병원에서 치료하면 0) */
  inj?: number;
  /** 217차 육격: 이 몸의 격 (현실에서만 힘을 쓴다 · 새 몸은 1) · 경험치 · 오늘(현실 날) 갈래마다 받은 육격 경험치 */
  body?: { lv: number; exp: number; day?: string; got?: Partial<Record<'fight' | 'labor' | 'gym' | 'give' | 'home' | 'run' | 'train', number>>; /** 261차 그날 낸 기부 값의 수 (기부의 육격이 줄어든다) */ giveN?: number; /** 253차: day는 윤회력 날('g' + 날 번호) · 단련(운동 · 달리기)은 train 하나로 */ /** 238차 타고난 힘 · 민첩 · 생명력 (1~12) + 찍은 것 */ st?: { str: number; agi: number; vit: number }; /** 238차 찍은 몸의 포인트 */ sp?: number; /** 238차 신앙의 몫 (서울 물가 바트 — 12에 250만) */ fx?: number; /** 238차 옮김 표시 */ b238?: 1; /** 291차 육격 개편 옮김 표시 */ b291?: 1 };
  /** 238차 감기 · 더위먹음 · 과로 (나으면 스탯이 돌아온다) */
  sick238?: { k: 'cold' | 'heat' | 'over'; at: number; until: number };
  /** 238차: 해고된 일자리 (그 가게에 가서 사장에게 사정하면 주사위로 다시 받아 준다 · 윤회력 36일이 지나면 잊는다) · 마지막으로 사정한 때 */
  /** 238차 지옥 기여도: 이번 여정에 악업이 0인 채 속죄의 회당에 바친 노전 (파샤르의 환매 누진 기준을 넓힌다 · 다시 태어나면 0) */
  contrib238?: number;
  /** 238차: '지옥에서는 안전지대에서만 종료가 가능하다'를 알린 윤회력 날 */
  safeQuit238?: number;
  fired238?: { job: NonNullable<Save['job']>; at: number; tried?: number; /** 299차: 퇴직금을 이미 요구했다 */ sev?: boolean };
  /** 238차 쉬지 않고 이어 일한 근무 수 · 더운 곳에 쌓인 더위(초) */
  overShifts?: number; heatLoad?: number;
  /** 238차 바뀐 것 알림 (0이면 알릴 차례) */
  w238?: number;
  /** 291차 육격 개편 알림 (0 = 아직 · 1 = 알림) */
  w291?: number;
  /** 322차 새 전투 공식 · 장신구: 옮긴 저장본 · 알림(0 아직 · 1 했다) */
  /** 329차: 물방울 섬에 한 번 다녀왔다 (다시 갈 수 있다) */ isleSeen?: 1;
  acc322?: 1; w322?: number; /** 342차 바뀐 것 알림 (0 = 아직 · 1 = 했다) */ w342?: number; w343?: number;
  /** 324차 자동 회복 [켬 1 · 끔 0, 선 %] — 예전엔 기기에만 남아, 다른 기기로 들어오면 꺼진 채였다. 한 번도 고르지 않았으면 없다 */
  heal?: [0 | 1, number];
  /** 325차 내부 기록 — 왜 쓰러졌는지 (bbox325.ts) */
  bbox?: import('./bbox325.ts').BBox[];
  /** 217차 위조 (Forgery): 고친 줄(단계 1~3) · 쓴 차례 수 · 세 후보를 정하는 씨앗 */
  forge?: { has: Partial<Record<import('./i217.ts').ForgeKey, number>>; spent: number; seed: number };
  /** 217차 기록: 환생 돌파(걸어 오른 가장 긴 길) · 지옥 정벌(가장 깊이) · 지금 지옥행의 걸어 오르기(가장 깊었던 층) */
  recs?: { climb?: { a: number; b: number; n: number }; crusade?: number; trip?: { deep: number; aid?: boolean } }; // 226차 aid = 결속의 부활로 층을 건넌 길 (기록하지 않는다)
  /** 217차 도감: 괴물마다 쓰러뜨린 수 (내가 한 대라도 친 것) */
  dex?: Record<string, number>;
  /** 217차 쉬어 간 몸: 남은 덤 경험치 · 마지막으로 접속해 있던 때 */
  rest?: number; seenAt?: number;
  /** 217차 위조 '마지막 숨': 쓴 게임 날 · 그날 쓴 수 */
  breath?: { d: number; n: number };
  /** 231차 검은 장부회 (환생해도 남는다) */
  bl?: import('./ledger231.ts').BlState;
  /** 277차 인스턴스 장부 (명월빌딩 …): 찾은 때 · 쓰러뜨린 원혼 · 나간 때 · 오늘 끝냈나 */
  inst?: Record<string, import('./inst277.ts').InstSave>;
  /** 231차 장부에서 이름을 지웠다 — 현실에서 죽을 때까지 쫓긴다 (다음에 찾아오는 때) */
  blHunt?: { next: number };
  /** 285차 장부에서 이름을 지운 때 (윤회력 하루 뒤 다시 들 수 있다 — 현실에서 죽어 추적이 끝나도 남는다) */
  blLeftAt?: number;
  /** 285차 테메나크 배지를 반납한 때 (윤회력 하루 뒤 다시 들 수 있다) */
  tmLeftAt?: number;
  /** 285차 환생돌파비 — 이번 지옥 여정 (들어온 층 · 가장 깊은 층 · 지옥에 접속해 있던 시간 ms · 결속의 부활로 건넌 길 · 환생 로비 앞에 닿은 기록) */
  journey?: { deep: number; t: number; aid?: 1; done?: { n: number; ms: number } };
  climbBest?: { n: number; ms: number };
  /** 285차 지옥정벌비 — 이번 정벌 (출발한 층 · 시간 · 비석마다 새긴 기록) · 비석마다 최고 기록 */
  descent?: { from: number; t: number; aid?: 1; marks?: Record<number, { n: number; ms: number }> };
  descentBest?: Record<number, { n: number; ms: number }>;
  /** 285차 별을 세는 자가 열둘마다 준 몫 (받은 번수) */
  starPaid?: number;
  /** 283차 테메나크 요원 (검은 장부회와 함께 할 수 없다) — 계급 · 해낸 수 · 놓친 수 · 지금 임무 */
  tm?: { rank: number; ok: number; fail: number; joined: number; order?: TmOrderSave;
    /** 293차 상황실의 임무 목록 (문자 · 접수대가 같은 목록) — on = 접속해 있던 초 · sms = 문자로 보냈나 */
    board?: { id: string; at: number; city: string; zid: string; list: TmOrderSave[]; on: number; sms?: boolean };
    /** 293차 다음 문자 목록을 보낼 때 */
    next?: number };
  /** 293차 의뢰는 윤회력 이틀에 하나 (장부회 · 테메나크 같이) — 이때까지 새 의뢰를 받지 못한다 */
  jobGate?: number;
  /** 217차: 바뀐 것을 알렸다 (0 = 알릴 차례) */
  w217?: 0 | 1;
  /** 218차: 지옥의 탄 주머니를 가방의 낱발로 옮겼다 · 바뀐 것을 알렸다 (0 = 알릴 차례) */
  g218?: 1; w218?: 0 | 1;
  /** 219차 전화 특가: 미스 황(현실) · 황혼(지옥)이 전화로 알린 물건을 두 시간 판다 — w 세계 · k 물건 · mul 값의 배수 · until 끝나는 시각 */
  callDeal?: { w: 'real' | 'hell'; k: string; mul: number; until: number };
  /** 219차: 특가 전화까지 거리에서 보낸 초 */
  dealS?: number;
  /** 228차 후속: 특가 전화를 건 날 (현실 · 지옥 따로 — 하루에 한 번까지) */
  /** 229차 결속의 부활 장소 (pid = 결속 번호 · 해방 결속은 'lib:결사번호') — 마지막에 정한 것 */
  bondRs?: { pid: string; by: string; name: string; z: string; f: number; kind: 'a' | 'c'; k: number; i: number; j: number; at: number };
  dealDay?: { real?: string; hell?: string };
  /** 216차 열병: 걸린 때 (3분 동안 체력이 천천히 깎이고, 그 뒤엔 나을 때까지 피로가 1.5배) · 중독: 오염된 물을 마신 때 (1분) */
  ill216?: { at: number }; poison?: { at: number };
  /** 216차 되사기: 지옥 상인에게 판 물건 — 게임 하루 뒤 그 층 잡상인에게 (판 값의 두 배) */
  buyback?: { k: string; n: number; p: number; f: number; at: number }[];
  /** 161차 옥상에서 떨어지는 중: 미끄러진 순간에 살고 죽음을 정해 적어 둔다 (떨어지는 동안 창을 닫아도 다시 열면 그대로 치른다) */
  roofFall?: { dead: 0 | 1; t: number };
  /** 158차 마지막으로 죽은 나이 (사후의 영혼 창에 '향년') */
  diedAge?: number;
  rebornNote?: { rows: { city: BankCity; gross: number; levy: number; nat: number; net: number }[]; side?: 'heaven' | 'hell'; /** 257차 '하늘의 공증서' — 윤회세 0% */ free?: boolean };
  /** 156차(4) 매달 세금 내역 (최근 36건) — 달(348차: 윤회력의 통산 달 번호 gm · 예전 줄은 현실 달 ym) · 통장 나라 · 합계 · 항목별 */
  taxLog?: { ym?: string; gm?: number; city: BankCity; total: number; items: [string, number][]; /** 157차: 투자금을 찾을 때 낸 세금 */ inv?: 1; /** 352차: 급여 · 의뢰에서 미리 뗀 세금 (한 달에 한 줄) */ pay?: 1 }[];
  /** 352차 마지막 급여 명세 (바트) */ payslip?: { at: number; city: string; name: string; g: number; net: number; fee: number; it: [string, number][] };
  /** 이자와 세금을 마지막으로 셈한 윤회력의 달 (통산 번호 — clock.ts monthNo · 348차: 예전엔 현실 달 bankMon '2026-11') · 한 해(윤회력 · 현실 30일) 투자 상품 (만기 시각 ms) */
  bankGm?: number; bankMon?: string;
  invest?: { amt: number; at: number; due: number; kind?: 'safe' | 'mid' | 'risky'; /** 156차(3): 넣은 나라 */ rg?: BankCity; /** 157차: 넣어 둔 채 죽어 다시 태어났다 — 찾을 때 윤회 상속세(어디서 다시 태어났는지) · 나라 상속세를 뗀다 */ est?: 'heaven' | 'hell' }[];
  bag?: Record<string, number>;
  equip?: Partial<Record<Slot, string>>;
  /** 마지막으로 있던 곳: 다시 열면 그 자리에서 (가게 안에서 일하던 중이면 계속 일한다) */
  pos?: { w: 'real' | 'ghost' | 'hell' | 'heaven' | 'border'; z: string; i: number; j: number; f?: number; k?: number; work?: boolean };
  /** 빠른 칸에 끼운 소비품 (누르면 바로 먹기) */
  quick?: string;
  /** 62차: 오프닝을 본 적이 있다 (처음 온 사람에게 한 번) */
  openingSeen?: boolean;
  /** 69차: 12층 신전 길 안내를 한 번 보였다 */
  templeTold?: boolean;
  /** 62차: 이번 몸의 타고난 체력 (901~999, 새 생마다 다시 뽑는다) */
  bornHp?: number;
  /** 122차 환생 특성 (traits.ts) — 다음 환생까지 남는다 · 파샤르에게 산 다음 생의 특성 · 하루 셈(투자 · 빚 · 자선)을 마친 날짜 */
  trait?: string; traitBuy?: string; traitDay?: string;
  /** 61차 후속: 소비품 탭의 순서 (내가 정한 대로 · 없는 것은 뒤에) */
  useOrder?: string[];
  /** 232차 가방에서 나눈 묶음 — 'i:열쇠'(소비템) · 'a:열쇠'(화살 · 탄) 마다 따로 둔 묶음 수들 (합계는 그대로 · 쓰면 원래 묶음부터 준다) */
  stacks?: Record<string, number[]>;
  /** 76차: 장비 탭 여분 칸의 순서 (칸 id) · 착용 중 칸의 순서 (부위) — 꾹 눌러 끌어 옮긴다 */
  gearOrder?: string[];
  wornOrder?: string[];
  /** 78차 장비 활용: 기능 순서 · 즐겨찾기 (즐겨찾기는 소비품 빠른 칸 위에 단추로) */
  /** 79차: 심연으로 보내는 편지를 쓴 날 (로컬 날짜) · 우주새·유황새 주인이 방금 한 첫 마디 · 가게에 마지막으로 들른 때 */
  letterDay?: string;
  lastHello?: string;
  shopSeenAt?: { real?: number; hell?: number };
  gearFnOrder?: string[];
  gearFnFav?: string[];
  /** 78차: 지옥에서 신앙이 마지막으로 붙들어 준 때 */
  hellSaveAt?: number;
  ammo?: number;
  /** 화살 (활) */
  arrows?: number;
  arrowKey?: string; // 24차: 시위에 건 화살 종류 (마지막에 산 화살)
  /** 44차 화살통: 시위에 걸지 않은 다른 화살 종류 (종류 → 개수) */
  quiver?: Record<string, number>;
  hp?: number;
  /** 207차: 마지막으로 무언가 마신 때 (15층 갈증 금) */
  drankAt?: number;
  /** 이번 생의 선업·악업 (천국·지옥 심판은 이번 생으로) */
  deeds?: { good: number; evil: number };
  /** 모든 생에 걸쳐 쌓인 선업·악업 (영혼의 기록) */
  deedsAll?: { good: number; evil: number };
  /** 234차 기부: 0.1이 되기 전에 모아 둔 몫 (바트) · 돕기 · 남을 치던 유저 처치를 센 수 (다섯 번에 0.1) */
  giftCarry?: number; helpN?: number;
  /** 234차 잠근 물건 (길게 눌러) — 팔기 · 거래 · 맡기기 목록에 뜨지 않고 버릴 수 없다 */
  locks?: Record<string, 1>;
  /** 247차 잠금: 물건마다 잠근 개수 (같은 반지 둘 중 하나만) · 착용 칸마다 잠금 — locks(물건 통째)는 처음 읽을 때 이리로 옮긴다 */
  lockN?: Record<string, number>;
  /** 잠근 착용 칸 → 그때 그 칸에 있던 물건 (283차: 칸이 아니라 물건을 따라간다 — 예전 값 1은 그 칸의 지금 물건으로 옮긴다) */
  lockSlot?: Record<string, 1 | string>;
  /** 234차 기도 · 경전 읽기를 마친 때 (게임 12일에 한 번 · 현실만) */
  devo?: { pray?: number; read?: number };
  /** 234차 봉사: 무급 8시간 (현실 종교시설 · 지옥 속죄의 회당) — 어디서(구역 · 건물) · 이번 몫의 초 · 맡은 일 · 하는 중인가 · 자리를 비운 때 */
  serve?: { z: string; k: number; name: string; deed: 'serve' | 'hellServe'; kind: string; task: number; sec: number; last: number; on?: boolean; away?: number; awaySec?: number };
  // 영혼 (환생해도 남는다)
  soul?: { rank: number; exp: number; stats?: { str: number; agi: number; vit: number; fai: number }; /** 217차: 새 레벨 곡선으로 옮겼다 */ c217?: 1 };
  // 비회원: 처음 거리로 나선 뒤 지난 시간(초)과 미스 황의 전화
  streetSecs?: number;
  called?: boolean;
  /** 48차: 미가입으로 하루 넘게 비웠다 돌아온 횟수 · 마지막 연락(전화·천국에서 말 걸기) 뒤 거리에서 보낸 초 */
  comeback?: number;
  contactSecs?: number;
  // 2단계: 지금 있는 세계와 지옥에서의 걸음
  realm?: 'real' | 'ghost' | 'hell' | 'heaven' | 'border'; // ghost = 예전 저장 (24차부터 border로 옮긴다)
  /** 24차 경계의 해변: 언제 왔는지 (깨달음 없는 자는 잠깐만) · 불다를 만났는지 */
  border?: { since: number; met?: boolean; still?: boolean; told?: boolean }; // 43차: still = 뱃속에서 죽어 왔다 · told = 불다가 그네 이야기를 했다
  /** 24차: 서울 달동네 골목에서 '내 집이 여기 있다…'를 이미 보았는가 (한 번만) */
  homeSeen?: boolean;
  /** 43차: 집에 들어간 서울 날짜 (하루에 한 번만) */
  homeDay?: string; /** 343차: 서울 집에 마지막으로 들어선 때 (윤회력 열이틀에 한 번) */ homeAt?: number;
  /** 43차: 다시 태어난 뒤 집의 회상이 잦은 남은 횟수 · 골목에서 낯익음을 느낄 차례 */
  bond?: number; bondAlley?: boolean;
  /** 40차 유내 미용실: 원장에게 유내를 물은 횟수 · 들어가 본 적 있는가 */
  ysAsk?: number; ysSeen?: boolean;
  adminTrip?: 'real' | 'ghost' | 'heaven' | 'hell'; // 관리자가 시찰(지옥 층 이동·천국)을 떠나기 전의 세계 (돌아갈 곳)
  /** 천국: 환생할 때 받을 선업 보너스 (영혼 경험치) */
  heaven?: { /** 138차: 죽어서 막 깨어났다 — 황색날개의 첫 대화를 아직 다 듣지 않았다 */ greet?: boolean; /** 138차: 그때의 선업 (첫 대화에서 말한다) */ arrGood?: number; /** 138차: 지난 생에도 천국에서 황색날개를 만났다 */ again?: boolean; /** 138차: 오늘 예배에 누가 데리러 오고 어느 성소인가 (하루에 한 번 정한다) */ svcPlan?: { day: string; who: 'yw' | 'noeul'; kind: 'church' | 'temple' | 'mosque' }; /** 139차: 천국 음식 · 술로 쌓인 임시 체력 (1,000까지) */ joy?: number; /** 139차 번지 점프: 이때까지는 또 뛰려 하면 막는다 · 그날 건져 올린 이 */ bungeeBan?: number; bungeeWho?: 'yw' | 'noeul'; met?: boolean; admin?: boolean; adapted?: boolean; ywLost?: boolean; rites?: number; noeulMet?: boolean; acc?: 'lover' | 'friend' | 'family' | 'alone'; svcDay?: string; /** 154차: 예배일에 접속해 있었는데 아직 드리지 않은 12일 묶음 (지나면 천국에서 한 소리) */ svcOwe?: number; homeSeen?: boolean; praise?: number; gifts?: number; dates?: { day: string; keys: string[]; n: number }; /** 251차 천국에 닿는 순서: 1 오두막 침대에서 깨어남 · 2 밖(섬)에서 들을 말 · 3 '천국 구경 가기'를 기다림 */ arr?: 1 | 2 | 3 }; // 35차 acc = 아큐버스와 정한 사이 // 21차: 행사에 다녀와 익숙해졌나 · 안내천사를 따돌렸나 · 다녀온 행사 수
  /** 52차 천국 1층 주민센터 번호표 (n = 내 번호 · from = 뽑을 때 창구 번호 · at = 불리는 때, 실제 시간 5분 뒤) · 구내식당 배급 받은 때 */
  hticket?: { n: number; from: number; at: number; called?: boolean };
  /** 53차 천국의 폭력: 이번 기회에서 몇 번 쳤나 · 마지막 기회를 받았나 · 지하 감옥(풀려나는 때) · 환생 로비로 쫓겨났나 · 황색날개가 징벌로 자리를 비우는 때 · 돌아와 징벌 얘기를 할 차례 */
  pastItems?: string[]; pastFoundDay?: string; // 54차 지난 생의 물건 (쓰레기장)
  hfurnPos?: Record<string, [number, number]>; // 54차 오두막 가구를 옮긴 자리 (자리 종류 → 칸 밀기)
  /** 59차 가구 설치: 놓은 가구 → 첫 칸 자리 (여기 없는 가구는 대기) — 오두막 · 내 집 */
  hplace?: Record<string, [number, number]>;
  /** 251차: 오두막의 1인용 간이 침대를 받았다 (한 번만 — 팔거나 철거하면 다시 주지 않는다) */
  hutCot?: boolean;
  fplace?: Record<string, [number, number]>;
  twinHid?: { key: string; n: number; told?: boolean }; twinLock?: number; twinLockDay?: string; // 54차 쌍둥이 장난
  callDeclined?: number; // 54차 미스 황 · 황혼 전화를 거절한 횟수
  repairDue?: number; repairDone?: boolean; hutWater?: boolean; // 54차 수리 천사
  /** 60차 루카의 주문서로 길들인 짐승 (괴물 열쇠 · 떠나는 때) — 지옥 안에서 구역을 옮겨도 따라온다 */
  /** 60차 길들인 짐승 · 139차: 시간 제한 없이 쓰러질 때까지 (frac = 체력 몫 · until은 예전 저장) */
  pet?: { key: string; until?: number; frac?: number };
  /** 139차 마리오네트: 쓰러질 때까지 곁에 (다시 접속해도 · 환생하면 사라진다) */
  marion?: { key: string; frac: number };
  /** 173차 깃털 용병: 지금 곁에 부른 것 (지옥에서만 보인다 · 계약은 서버 장부) */
  /** 181차 곁의 권속 계약 번호 ('gate' · 'gate~a1b2c3') */
  mercOut?: string;
  /** 223차 판매를 맡긴 권속 (계약 번호 · 가판 번호 · 구역 · 이름) — 거둬야 다시 부른다 */
  mercSell?: { k: string; id: number; zone: string; name: string };
  /** 185차: 마지막으로 권속을 부른 때 · 그 계약 (다른 권속은 30초 뒤에) */
  mercCallAt?: number; mercCallK?: string;
  /** 173차 용병마다 체력 몫 · 쓰러졌나 · 마지막으로 잰 때 (돌려보냈다 다시 불러도 다친 그대로 — 쉬면 1분에 1할씩 찬다) */
  mercHp?: Record<string, { frac: number; dead?: boolean; at?: number }>;
  /** 60차 9층 템포의 소포: 다음 생의 나에게 하루 한 번 노잣돈 (pending = 부쳤지만 아직 다음 생이 오지 않음 · box = 다음 생 우체국에 도착) */
  tempo?: { pending: number; box: number; day?: string; /** 238차 현금 편지: 마지막으로 부친 때 · 다음 생에 받을 도시와 달러 */ at?: number; letters?: { city: BankCity; usd: number }[] };
  /** 60차 3단계 11층 무명의 기록관: 싸우다 죽은 일(d) · 필드 보스(fb) · 층주(fl)를 쓰러뜨린 일 — 생을 건너도 남는다 · 열둘마다 보상(claimed = 받은 횟수) */
  records?: { d: number; fb: number; fl: number; claimed: number; log: { k: 'd' | 'fb' | 'fl'; at: number; w?: string }[] };
  /** 60차 3단계 13층 별을 세는 자에게 받은 칭호 (필드 보스 열쇠) · 받은 장식 */
  titles?: string[]; starGot?: string[];
  hstrike?: { n: number; last?: boolean; wanted?: number; prison?: number; prisonAt?: number; scrawled?: string; exiled?: boolean; ywAway?: number; ywTell?: boolean };
  hmealAt?: number;
  /** 52차 먹이 주기: 그날 준 횟수 (선업은 하루 세 번까지) */
  feedDay?: string; feedN?: number;
  /** 52차 휴대전화: 오늘 전화를 받아 준 사람 · 인물들이 보낸 문자 · 다음 문자가 올 때 · 유내를 만났나 */
  phone?: { /** 342차 사람마다 오늘 건 전화 (마지막 때 · 십 분 안에 이어 건 수 · 못 받은 뒤 문자를 보냈나) · 지금 세계에서 받은 휴대전화의 생김새 */ calls?: Record<string, { at: number; k: number; sms?: number }>; body?: { r: string; k: string; c: string }; /** 334차 배터리 0~1 (없으면 가득) · 방전되어 꺼졌다 · 꺼진 동안 온 문자 수 */ bat?: number; batOff?: boolean; batMiss?: number; day?: string; answered?: Record<string, number>; texts?: { from: string; body: string; at: number; seen?: boolean; /** 170차 후속: 내가 보낸 문자 (휴가 알리기) */ out?: boolean; /** 236차 검은 장부회 일감 목록(목록 id) · 회비 요구(요구한 때) — 문자 안의 단추 */ blo?: string; bld?: number; /** 293차 테메나크 임무 목록(목록 id) */ tmo?: string }[]; nextText?: number; yunae?: boolean; /** 156차(3): 다시 태어나 잊은 번호 — 염소대왕(지옥에 가면) · 노을 · 황색날개(천국에 가면) 다시 생긴다 */ forgot?: { gk?: boolean; hv?: boolean }; /** 61차 후속: 그레테를 만나면 전화번호가 생긴다 */ grete?: boolean; /** 308차: 한 권사가 준 번호 */ kwonsa?: boolean;
    /** 275차 메모 탭: 아는 사람(초상 칸 → 이름 · 처음 만난 곳 · 때 · 본 적) · 적어 둔 것(이야기가 남기는 쪽지). 다시 태어나면 지워진다 */
    memo?: { people?: Record<string, { n: string; p: string; at: number; seen?: boolean }>; notes?: { id: string; title: string; body: string; at: number; seen?: boolean }[] };
    /** 275차 부재중 전화 (거절한 전화 · 연락처 이름 · 때 · 본 적) — 전화 탭에 붉게 · 소지품 단추에 점 */
    missed?: { who: string; at: number; seen?: boolean }[] };
  /** 19차 지옥면죄부: 앞으로 짓는 악업에서 지워 줄 남은 점수 (한 장 = 30, 최대 10장 = 300) */
  absolve?: number;
  /** 33차: 염소대왕의 방 환전상 — 이번 지옥길(gk = 상담 번호)에 바꾼 이승 돈과 그때 통장 */
  xch?: { gk: number; base: number; used: number };
  /** 238차 이중환율제: 지난 30일 동안 바꾼 누적액 (in: 현실 → 지옥 달러 · out: 지옥 → 현실 노전 · send: 성소 송금 달러) */
  xch238?: { in?: { at: number; v: number }[]; out?: { at: number; v: number }[]; send?: { at: number; v: number }[] };
  /** 33차: 대장간 틀에 끼워 둔 템브라 파편 수 (13이면 템브라 하나) */
  tasm?: number;
  /** 88차: 템브라 → 에틸라 옮김 끝 (틀의 파편을 돌려주고 가루를 그램으로) */
  ethMig?: number;
  /** 89차: 우리에 맡긴 물건 알림을 처음 들었나 (현실 미스 황 · 지옥 황혼) — 그 뒤로는 열에 하나 */
  cageHintSeen?: { real?: number; hell?: number };
  /** 88차: 처음 온 손님이 미스 황과 말을 나눴다 (그 전에는 가게 밖으로 못 나간다) */
  hwangFirstDone?: boolean;
  /** 34차 관리자 경제 통계: 날짜별(YYYY-MM-DD) 들어온 돈·나간 돈 (현실 e·s, 지옥 he·hs, 갈래별) · 논 시간(초) — 최근 14일 */
  eco?: Record<string, { e: Record<string, number>; s: Record<string, number>; he: Record<string, number>; hs: Record<string, number>; t: number }>;
  /** 34차 앵무새 먹이: 준 횟수 (108·144번째에 짧은 장면, 144 다음은 다시 1부터) · 34차 칼드렉의 완성 템브라: 마지막으로 산 날 */
  parrotFed?: number;
  /** 43차: 앵무새에게 마지막으로 먹이를 준 때 (30분 동안 비싼 물건 수수료 2% 덜) */
  parrotAt?: number;
  ferumDay?: number;
  ferumN?: number; // 91차: 그날 칼드렉에게 산 원석 수 (하루 열 개) — 341차부터 쓰지 않는다 (개수 제한이 없어졌다)
  ferumMet?: boolean;
  /** 342차 은행에서 주운 지갑 (문 앞에서 주인이 기다린다) · 몇 번 당했나 */
  omw?: { n: number; look: Look }; omwN?: number;
  /** 342차 뇌물로 층주를 부른 횟수 (한 시간 안에 또 부르면 두 배) */
  bossCall?: { n: number; until: number };
  /** 34차 보관 우리: 늘린 칸 수 (기본 칸 + 늘린 칸) */
  cageExtra?: Partial<Record<'real' | 'hell', number>>;
  /** 262차 한 우리의 칸 수 (현실 · 지옥 함께 · 처음 20칸 · 한 칸씩 늘린다) — 없으면 예전 두 우리의 칸을 합쳐 옮긴다 */
  cage262?: number;
  /** 262차 경호원 · 조직원 계약을 마지막으로 셈한 때 (벽시계 — 접속하지 않은 동안도 윤회력 하루씩 흐른다) */
  escAt?: number;
  /** 20차 훔치기: 처음 한 번은 가장 싼 무기를 반드시 훔친다 (그 뒤로는 값에 따라) */
  stoleOnce?: boolean;
  /** 20차: 우주새에서 훔친 일 — 다음에 들르면 미스 황(황혼)이 차갑게 맞는다 */
  grudge?: boolean;
  /** 19차 켈베로스 호출: 지옥 로비에서 사 온 횟수 (현실에서 부르면 10분 동안 함께 싸운다) */
  kerberos?: number;
  /** 지옥: 지금 층, 이번 지옥행에서 쓰러뜨린 층주, 노전(영혼에 붙어 다음 지옥행에도 남는다) */
  hell?: {
    floor: number; cleared: number[]; notes: number; met?: boolean;
    /** 49차: 층마다 쓰러진 층주가 엘리베이터로 돌아오는 시각(ms) */
    bossBack?: Record<number, number>;
    /** 208차: 층마다 위층 문이 닫히는 때 (층주를 쓰러뜨린 뒤 5분 · 15층 우물 10분 · 14층 배급 창도 5분) */
    gateUntil?: Record<number, number>;
    /** 220차 밀수품: 감찰국 수배 (다음에 죽을 때까지 · 잡히지 않고 환생하면 풀린다) · 다 못 낸 벌금 (은행에 넣을 때마다 절반씩) · 층주 근무 중에 직원 둘을 치운 층 (그 층의 내려가는 길이 열린다) */
    wanted?: { at: number; why: string }; fineDebt?: number; staffClr?: { f: number; until: number };
    /** 지옥 은행에 맡긴 노전 (쓰러져도 남는다) */
    bank?: number;
    /** 50차: 보관료를 마지막으로 뗀 때(ms) · 지난번 들른 뒤로 빠진 보관료 · 오르멧에게 베여 빠진 몫 (다음에 은행에 가면 보인다) */
    bankAt?: number; /** 342차 날마다 떼는 보관 수수료를 센 때 */ bankD?: number; feeSeen?: number; oremetCut?: number; feeFree?: number; // 52차 보관료 면제 증서가 덮는 때까지
    /** 123차 지옥 로비 입구 반납 창구에 맡긴 것 (장비 찾기로 그대로 돌려받는다 · 환생하면 우리로) */
    booth?: { bag: Record<string, number>; equip: Partial<Record<Slot, string>>; ammo?: number; arrows?: number; rifle?: number; quiver?: Record<string, number> };
    /** 속죄의 회당에 층마다 바친 노전 (다 차면 위층으로) */
    atone?: Record<number, number>;
    /** 235차: 0.1이 되기 전에 모아 둔 헌금 (죄의 무게로 값이 바뀌니 층의 헌금과 따로 센다) */
    atoneCarry?: number;
    /** 102차 이번 지옥길에서 쓰러진 횟수(스스로 목숨을 끊은 것은 빼고) · 층주의 문으로 처음 올라간 층 — 환생 환전의 몫 */
    died?: number; upFrom?: number[];
    /** 103차 13층 → 14층 계단 앞의 인시토르: met = 처음 장면을 봤다 · won = 쓰러뜨렸다(또는 14층에서 올라왔다 — 다시 나오지 않는다) */
    insitor?: 'met' | 'won';
    /** 145차 인시토르의 대답 셋을 이번 지옥길에서 들었다 (다음부터는 '또 깼구나' 한마디) */
    insitorAns?: boolean;
    /** 이번 지옥행에서 통행세를 낸 층 (다시 지나갈 때는 받지 않는다) */
    paid?: number[];
    /** 2층 층주 구르마에게 준 먹이 수 (100이면 잠든다) */
    fed?: number;
    /** 94차: 구르마가 배불러 잠든 동안 (이 시각까지 여울을 건널 수 있다 · 깨면 다시 굶주린다) */
    gurmaNap?: number;
    /** 206차 15층: 물소리꾼 찬샘에게 찬샘물을 산 게임 날 (하루 한 병) */
    chanDay?: number;
    /** 25차: 이 영혼이 가 본 가장 깊은 층 (계단으로는 여기까지만 내려간다 · 다음 생에도 남는다) */
    deepest?: number;
    /** 43차: 5층 인형술사 마리를 만났다 */
    mariMet?: boolean;
    /** 316차 5층 문지기에게 덤볐다 — 이때(다음 층주가 서는 정각)까지 적 · 둘 다 쓰러뜨렸으면 이때까지 그냥 지나간다 */
    gateFoe?: number; gateBeat?: number;
    /** 43차: 5층 상승 시련(맨얼굴)을 통과했다 */
    bared?: boolean;
    /** 45차: 층마다 쓰러진 횟수 (열 번이면 악업이 씻겨 위층에서 깨어난다) */
    deaths?: Record<number, number>;
    /** 45차: 죽음으로 씻겨 올라온 가장 얕은 층 · 그때의 업이 가리키던 층 (이보다 깊은 악업을 새로 지으면 다시 가라앉는다) */
    washed?: number; washFrom?: number;
  };
  /** 26차: 환생 상담에서 미리 정한 다음 생 — 처음 모습의 운, 고른 몸, 도시, 선업으로 산 물건 */
  nextLife?: { kind: import('./character.ts').Arrival; look: import('./character.ts').Look; region: string; bag: Record<string, number>; /** 37차 선업의 값 (바트 셈) */ cash?: number; /** 98차 국적 · 처음 옷 (상의 · 하의 물건 키) */ nation?: string; wear?: { top?: string; legs?: string }; /** 122차 다음 생의 특성 */ trait?: string; /** 257차 환생 쇼핑 (선업으로 산 것 · 수) */ perks?: Record<string, number>; /** 257차 천사 비서의 모습 */ angelSx?: 'm' | 'f'; /** 257차 처음 신앙 눈금 */ fai?: number; /** 257차 천국에서 빚은 몸 (스탯 6 이상 · 체력 950 이상) */ hv?: boolean; /** 257차 기부 캐시백 (바트) */ cb?: number };
  /** 257차 천국에서 다시 태어나다 사산되어 경계로 — 경계에서 다시 태어날 때 천국의 계획(특성 · 쇼핑 · 신앙 · 몸 · 돈)을 그대로 */
  hvKeep?: NonNullable<Save['nextLife']>;
  /** 257차 이번 생에 기부한 돈 (바트 셈 — 다음 환생 때 10% 캐시백) */
  give257?: number;
  /** 257차 이번 생에 지니고 태어난 것 (생 번호가 맞을 때만) */
  perk257?: { life: number; keys: string[]; miracle?: number; hotelUntil?: number; healthyUntil?: number; hotelSaid?: boolean };
  /** 257차 천사 비서 (생 번호가 맞을 때만 · 쓰러지면 at까지 하늘에) */
  angel257?: { life: number; sx: 'm' | 'f'; id: number; hp: number; at?: number; /** 쓰러졌다 돌아오는 중 */ back?: boolean };
  /** 26차: 방금 환생해 몸이 미리 정해진 채 우주새에 왔다 (나갈 때 '나는 누구였지.'만) */
  freshLife?: boolean;
  /** 27차: 저격총탄 */
  rifle?: number;
  /** 26차: 초심자 야구 배트를 이미 받았다 (단 한 번) */
  batGiven?: boolean;
  /** 25차: 화살·탄약을 빼 두었다 (활·총이 쏘지 않는다) */
  unloaded?: boolean;
  /** 25차 화염방사기: 그날(UTC 날짜) 쓴 연료 초 (하루 300초) */
  flamer?: { d: string; used: number };
  /** 베스크에게 진 빚 (노전). 0이 되면 미납귀가 돌아간다 */
  debt?: number;
  /** 44차: 최근에 빌린 것 (1분 안이면 원금만 돌려주고 없던 일로) */
  loans?: { n: number; at: number }[];
  /** 44차: 쌓인 빚을 한 번 지웠다 */
  debtReset44?: boolean;
  /** 세계마다 우주새에 봉인된 물건 — 그 세계의 우주새에서 되찾는다 */
  vault?: Partial<Record<'real' | 'hell', Stash>>;
  /** 55차: 지옥에서 떨군 채 아무도 줍지 않은 물건 — 황혼이 거둬 두었다 (수수료를 내고 찾는다) */
  hlost?: Record<string, number>;
  /** 55차: 천국에 몇 번째 와 있는가 · 스탯을 다시 빚은 천국행 번호 (천국행 한 번에 한 번) */
  heavenTrip?: number; statResetTrip?: number;
  /** 55차 현실 PK: 오늘 해친 사람 수 · 대식자에게 쫓기는 중 · 선한 자의 보호 */
  pk?: { day: string; n: number; ids: string[] }; resAt?: number;
  /** 55차 상점 '대화하기': '당신은 누구예요?'를 물은 횟수 (세계마다 답이 이어진다) */
  chatWho?: Partial<Record<'real' | 'hell' | 'heaven', number>>;
  /** 56차 입고 있는 옷 가게 옷 (윗옷 · 바지) — 76차부터는 상의 · 하의 칸에 끼운다 (예전 저장만 옮긴다) */
  worn?: Partial<Record<'top' | 'bottom', string>>;
  /** 30차 내구도: 쓰고 있는 장비(열쇠)마다 남은 내구도 — 없으면 새것 */
  dura?: Record<string, number>;
  /** 114차: 지난 수리 뒤 이 장비가 닳은 가장 깊은 지옥 층 (수리비 상한을 정한다) */
  duraFloor?: Record<string, number>;
  /** 174차: 헤비 더스팅 이상 무기가 강화에 실패해 영구히 줄어든 최대 내구 (%p · 물건 키마다) — 대장장이의 합련(동일 장비)으로 되돌린다 */
  duraLoss?: Record<string, number>;
  /** 308차 마지막 수리 (때 · 개수 · 값 · 지옥 층) */
  lastFix?: { at: number; n: number; cost: number; f?: number };
  /** 174차 깃털 용병의 태도 (용병마다) */
  /** 183차 권속 줍기 · 278차: 처음엔 켜져 있다 (정하지 않은 계약 = 켜짐 · 끈 것만 false) */
  mercLoot?: Record<string, boolean>;
  /** 280차 내 영혼 프로필: 정보 공개(살펴보는 이에게 메시지 · SNS · 링크 · 판매가판 · 장비 · 소지품) · 말풍선(프로필 메시지만 머리 위에) */
  prof?: { pub?: boolean; bub?: boolean };
  /** 279차 테카 외골격이 끝나는 때 (깃털 장부의 것을 기기에도 적어 둔다 — 장부를 받기 전에도 무게가 맞게) */
  exoUntil?: number;
  mercStance?: Record<string, 'mad' | 'atk' | 'def' | 'meek' | 'follow'>; // 183차: 'follow'(옛 따라만 다니기)는 맞는 성향으로 읽는다
  /** 174차: 마지막으로 본 용병 계약 (계약이 끝난 뒤에도 상점 · 소지품에 '기간 만료'로 남기려고) */
  mercSeen?: Record<string, { name: string; until: number; /** 255차: 장부를 읽기 전(다시 들어온 직후)에도 곁의 권속을 바로 세우려고 */ kind?: import('./feather173.ts').FMerc['kind']; hp?: number; pw?: number }>;
  /** 177차 계약하고 아직 처음 부르지 않은 권속 (첫 소환에 흐느낀다) · 계약 때 굴린 체력 몫 (0.86~1.14 · 연장해도 그대로) */
  mercFirst?: Record<string, number>;
  /** 181차부터 쓰지 않는다 (체력 몫은 서버가 계약마다) */
  mercVig?: Record<string, number>;
  /** 179차 권속이 물약을 마시기 시작하는 체력 몫 (0 = 마시지 않음 · 없으면 0.6) */
  mercPot?: Record<string, number>;
  /** 114차 기부: 기금마다 낸 돈(속 단위 바트) · 영수증 번호 */
  gifts?: Record<string, number>;
  giftN?: number;
  /** 35차: 내구도 셈이 바뀐 판 (2 = 더 오래 가는 셈, 무기는 바닥나면 박살) */
  duraV?: number;
  /** 319차 집 구조: 집 열쇠('hut' · 도시 집) → 0~3 · 진행 중인 공사 */
  lay?: Record<string, number>; reno?: Record<string, { to: number; at: number; until: number; cost: number }>;
  /** 319차: 레벨이 올라 정해진 죽음의 전조가 걷힌 때까지 (ms) */
  sickFree?: number;
  /** 36차: 바뀐 조작 안내를 보였다 */
  ctlHint?: number;
  /** 35차 내 집 (방콕 콘도 · 서울 아파트) — 통장처럼 다음 생에도 남는다 */
  homes?: { bkk?: boolean; seoul?: boolean; hk?: boolean; /** 187차 뉴욕 콘도 · 14번가 스튜디오(룸) */ nyc?: boolean; nycroom?: boolean; /** 230차 두바이 마리나 탑 · JBR 스튜디오(룸) */ dubai?: boolean; dubairoom?: boolean; /** 311차 바바오요 */ baba?: boolean; /** 188차 파리 오스만 아파트 · 지붕 밑 방 */ paris?: boolean; parisroom?: boolean };
  /** 116차 일자리: 일터(구역 · 건물 자리) · 시급(바트 셈) · 하루 몫의 체력 소모 · 피로 · 받을 돈 · 오늘 일한 초 · 연달아 일하기 */
  /** 308차 평생의 셈: 사람(과 그 영혼)을 쓰러뜨린 수 · 조장 · 죽은 수 · 마지막 일곱 번의 까닭 (군단병은 dex · 기사는 records.fb · 대장은 records.fl) */
  tally?: { hum: number; el: number; /** 343차 군단병 */ mob?: number; /** 앞의 것은 어림한 수 */ mobEst?: 1; die: number; last: { at: number; k: 'death'; why?: string; who?: string; pk?: 1; at2?: string; aw?: 1 }[] };
  /** 308차 할 일(퀘스트): 진행 중 · 끝낸 것 · 만남 수 (quest308.ts) */
  q308?: import('./quest308.ts').Q308;
  /** 312차 남의 더미(3초 규칙) 안내를 보았다 */
  lootHint?: 1;
  /** 308차 이미 한 번이라도 알게 된 것 (메모의 사람 p: · 쪽지 n:) — 다시 태어나 다시 적힐 때는 새 소식으로 알리지 않는다 */
  known308?: Record<string, 1>;
  /** 308차 마지막으로 일한 곳 (사후세계의 휴대전화에 '전생직업'으로 · 다시 태어나면 지워진다) */
  lastJob?: { name: string; kind: string; role?: string; city: string; at: number };
  job?: { z: string; i0: number; j0: number; k: number; name: string; kind: string; /** 342차 이 시급을 정할 때의 최저임금 배수 */ mw?: number; /** 308차 맡은 자리 (roles308) */ role?: string; wage: number; drain: number; fat: number; owed: number; sec: number; last: number; ot?: boolean; city: string;
    /** 170차 후속: 마지막 출근(last)부터 이만큼(ms · 현실 3~7일) 안 나오면 해고될 수 있다 · 휴가를 알린 때와 사장의 답(좋게/나쁘게) · 급여가 들어갈 통장(나라) */
    grace?: number; leave?: { at: number; ok: boolean }; bk?: BankCity;
    /** 238차: 해고 규칙이 윤회력 12일 · 10% 주사위로 바뀐 뒤의 값인가 */
    g238?: 1;
    /** 228차 후속: 일하던 중에 자리를 비운 때 · 그때까지 일한 초 (돌아오면 그사이를 셈한다) */
    away?: number; awaySec?: number;
    /** 299차 퇴직금: 여기서 일하기 시작한 때 · 하루(8시간)를 채운 수 */ since?: number; shifts?: number };
  /** 116차: 하루 일을 마친 뒤 다시 일할 수 있는 시각 · 그만둔 가게(다시 받지 않는 때까지) · 이번 공고에 떨어진 가게(공고 시각) */
  jobOff?: number; jobBan?: Record<string, number>; jobTry?: Record<string, number>;
  /** 116차 피로 누적 구간(일) · 굶주림 구간 (0~1, 체력 막대의 위쪽 몫) · 마지막으로 먹은 뒤 접속한 초 */
  fatigue?: number; hunger?: number; mealT?: number;
  /** 334차: 16층 돌벽 속의 유황새를 한 번 열어 봤다 */ crack16?: boolean;
  /** 334차 모라의 딤섬 게임: 받은 판 (번호 · 꽝 차례 · 꽝의 갈래 · 사람들 · 먹은 것) · 마지막으로 먹은 때 */ dimg?: { g: string; n: number; bad: number; kind: 1 | 2; who: string[]; ate: number[]; at: number }; dimgAt?: number;
  /** 334차 소금 매실: 이때까지 갈증 금이 더디게 번진다 */ plumUntil?: number;
  /** 332차: 내가 쓰러진 자리에 온사가 차려 둔 상 (층 · 자리 · 때) */ onsaMeal?: { f: number; x: number; y: number; at: number };
  /** 214차 서큐버스 곁에서 쉰 횟수 (생을 넘어 · 444번마다 서큐버스의 레오타드) */
  succRest?: number;
  /** 300차 미스 황에게 묻기: 차례로 물은 수 · 마지막으로 물은 생 */
  sick302?: import('./sick302.ts').Sick302; // 302차 첫 생의 병든 사람
  name305?: boolean; // 305차 실제 가게 이름이 적힌 의뢰 목록을 거뒀다
  pay303?: boolean; // 303차 의뢰 값을 낮춘 뒤 예전 목록을 거뒀다
  duo301?: boolean; // 301차 겨울밤 놀이터(유내 · 시연)를 보았다
  hw300?: import('./hwang300.ts').Hw300;
  /** 298차 불타는 도시의 환영이 아직 오지 않았다 — 어디서 다시 태어났나 (거리로 걸어 나오면 치르고 지운다) */
  vis298?: { from: 'first' | 'heaven' | 'hell' };
  /** 297차 와이크루: 스승의 가호가 끝나는 때 (다시 올릴 수 있는 때도 이것으로 셈) */
  wai?: number;
  /** 153차 탈수 구간 (0~1 · 끼니마다 물 하나가 없으면) · 마지막으로 마신 뒤 접속한 초 · 기온 안내를 한 번 보였다 */
  thirst?: number; drinkT?: number; tempHint?: number;
  /** 156차: 미리 먹어 둔 끼니 (음식 · 마실 것 — 개수, 한 끼만큼까지) · 끼니 시계는 mealT 하나 (drinkT는 옛 저장의 것) */
  fedAhead?: { h?: number; d?: number };
  /** 153차: 바뀐 끼니(1시간마다 음식 1 · 물 1)를 한 번 알렸다 (예전 알림을 본 사람에게도) */
  mealNote?: number;
  /** 154차 각성: 이 현실 시각까지 피로가 절반만 쌓인다 (커피 · 에너지 드링크 · 각성제) · 예배를 빠진 12일 묶음 (다음에 천국에서 한 소리 듣는다) */
  fatSlow?: number;
  /** 116차: 일자리 · 굶주림 안내를 한 번 보였다 */
  jobHint?: number;
  /** 35차 가구점에서 산 가구 (가진 집에 저절로 놓인다) */
  furn?: string[];
  /** 47차: 천국 가구점에서 산 가구 (구름 위 내 오두막) */
  hfurn?: string[];
  /** 200차 상가 가구 (같은 것을 여러 개 · 계약한 상가에 놓는다 — 놓인 자리는 서버의 상가 장부) */
  sfurn?: string[];
  /** 200차 거주지 이름 (건물 관리에서 바꾼다 — 입장 표지에 보인다): 'hut' = 구름 위 오두막 · 그 밖은 도시 집 열쇠 */
  homeNames?: Record<string, string>;
  /** 200차 집을 산 값 (바트 셈 — 시세와 견준다) */
  homePaid?: Record<string, number>;
  /** 200차 구름 위 오두막에 들어가 본 적 있다 (건물 관리 단추가 생긴다) */
  hutIn?: boolean;
  /** 200차 CENTRAUM 문자로 계약 만료를 알린 날 (상가 열쇠 → 남은 날) */
  rentWarn?: Record<string, number>;
  /** 47차: 산 비행기 표 (가는 도시) */
  ticket?: 'bkk' | 'seoul' | 'hk' | 'paris' | 'nyc' | 'dubai' | 'baba';
  /** 246차 입국 거부: 도시마다 입국 금지가 풀리는 시각 (윤회력 12일 = 현실 24시간) */
  entryBan?: Record<string, number>;
  /** 247차 경호원 · 빌린 조직원 (그 도시 안에서만 따라다닌다) · hp는 남은 몫 0~1 */
  /** 251차 전투 로그 (최근 24시간만 남긴다): PK 쓰러뜨림 · 쓰러짐(이름) · 주운 노전 · 현금 · 물건 (노전 · 물건은 10분씩 묶는다) */
  clog?: { at: number; k: 'kill' | 'down' | 'notes' | 'cash' | 'item' | 'death' | /** 326차 권속이 쓰러졌다 (who 이름 · why 까닭의 열쇠 · n 그동안 마신 회복품) */ 'fam'; n?: number; who?: string; /** 307차 쓰러진 기록: 까닭 (DeathWhy · 'oremet' · 'hz') · 사람이었나 · 곳 · 자리를 비운 사이 */ why?: string; pk?: 1; at2?: string; aw?: 1; /** 324차 돌아와 셈한 때 (쓰러진 때와 벌어졌으면) · 자동 회복을 꺼 둔 채 남아 있던 회복품과 그 수 */ rt?: number; hk?: string; hn?: number; /** 325차 쏠 것이 떨어져 맨손이었다 (1 화살 · 2 탄) · 빠른 칸의 회복품이 떨어졌다 */ dr?: 1 | 2; np?: 1 }[];
  /** 253차 현실 피로도: 윤회력 날 번호 · 그날 일한 시간 · 봉사한 시간 (현실 초 — 8시간 = SHIFT_SEC) */
  fat253?: { d: number; job: number; serve: number };
  escorts?: { id: number; /** 253차: 경호원 셋(비무장 guard · 호신 gdef · 총기 ggun) · 조직원 둘(bat · gun) */ k: 'guard' | 'gdef' | 'ggun' | 'bat' | 'gun'; city: string; hp: number; /** 253차 쓰러진 이 대신 오는 사람이 닿는 때 · 교대해 온 사람 */ at?: number; sub?: boolean; /** 248차 하루 일당 (바트) · 오늘 몫으로 남은 현실 시간(ms, 현실 세계에 있는 동안만 준다) */ fee?: number; left?: number; /** 247차 옛 계약 (끝나는 때) */ until?: number; /** 251차 콜사인 번호 · 미리 치른 날(오늘 포함) · 자동 연장 */ cs?: number; days?: number; auto?: boolean; /** 259차 함께 비행기를 타고 나라 밖에 나와 있다 (계약이 끝나면 돌아갈 표 값을 통장에서) */ abroad?: boolean }[];
  /** 259차 나라 밖에서 끝난 경호 · 조직원 계약의 돌아갈 표 값 — 통장이 비어 못 낸 몫 (그 사람들이 때때로 와서 지갑에서 가져간다) */
  escDebt?: { amt: number; maf: boolean; next: number };
  /** 247차 마피아 장부 밖 송금 (열이틀에 한 번) */
  mafRemitAt?: number;
  /** 118차: 들고 있는 표가 비즈니스석인가 */
  ticketBiz?: boolean;
  /** 118차 비즈니스석에서 푹 자고 내린 힘: 남은 덤 체력 · 끝나는 시각 (맞거나 일하면 이것부터 닳는다) */
  flyBuff?: { hp: number; until: number };
  /** 113차 홍콩 타소인: 이때까지 소인(소매치기 · 빚 수금원)이 새로 붙지 않는다 (ms) */
  hkWard?: number;
  /** 31차 필드 보스: 나와 있는 자리·체력(alive) · 다시 나올 수 있는 때(due) · 지옥은 그날(day)에 쓰러졌는지(dead) */
  fb?: Record<string, { alive?: { zone: string; i: number; j: number; hp: number; /** 125차 적어 둘 때의 최대 체력 */ mx?: number }; due?: number; day?: string; dead?: boolean }>;
  /** 130차 채널 잠금: 층주(boss:층) · 필드 보스(fb:열쇠)의 몫을 받은 판 — 풀리는 때까지 다른 판(채널)에서 같은 보스를 잡아도 보상이 없다 */
  bossLock?: Record<string, { until: number; kid: string }>;
  /** 131차: 마지막으로 앱을 내린(끈) 때 — 안전한 곳이 아니었나 · 싸우는 중이었나 (다음 접속 때 로고 뒤 알림) */
  lastExit?: { at: number; unsafe: boolean; combat: boolean };
  /** 252차 아직 닫지 않은 자리 비움 보고 (닫기 전에 또 비우면 더한다 · times = 더한 번 수) */
  /** 304차: 이미 셈한 자리 비움 장부의 번호 (서버가 같은 것을 다시 건네도 두 번 셈하지 않는다) */
  aqDone?: string[];
  awayPend?: { /** 307차 몰려온 떼 · 오르멧 */ surge?: number; ormet?: number; n: number; stolen: number; users: Record<string, number>; exp: number; notes: number; cash: number; items: number; died?: boolean; cause?: { k: 'pk' | 'mob' | 'hz'; n?: string }; times: number };
  /** 31차: 염소대왕을 만난 횟수 (영혼) · 마지막으로 머문 때 · 이 기기에서 한 시간(초) */
  gk?: number;
  /** 31차: 142층 염소대왕의 방에서 상담을 기다리는 중 (창을 닫았다 열어도 그 방에서) */
  /** 315차: 현실에서 죽어 죽음 창이 떠 있다 (undo = 부활의 기적으로 일어설 때 되돌릴 가방 · 돈) — 저승에 닿거나 일어서면 지운다 */
  dead315?: { cause: 'car' | 'beaten' | 'hell' | 'suicide' | 'oremet' | 'starve'; why?: string; undo?: string };
  /** 314차: 지옥에서 쓰러져 죽음 창이 떠 있다 — 깨어날 층 · 길 (리스폰하거나 부활하면 지운다) */
  fallen?: { f: number; how: 'drop' | 'wash' | 'resume' };
  gkWait?: { reason: 'death' | 'chose' | 'returned'; want: number; done?: boolean };
  seen?: number;
  played?: number;
  /** 하루에 한도가 있는 선업 (기도 3 · 읽기 1 · 기부 20) */
  daily?: { d: string; pray: number; read: number; donate: number; /** 45차: 오늘 운동한 분 (헬스장 · 도장) */ train?: number; /** 54차 도장 대련에서 이겼다 */ sparWon?: boolean; /** 59차 6층 거울 속 인간과 오늘 싸웠다 */ refl?: boolean; };
}
export interface Stash { bag: Record<string, number>; ammo: number; /** 45차: 쓰러져 떨군 채 우리로 온 것 (되찾을 때 원가의 절반) */ lost?: Record<string, number> }
export type Slot = 'weapon' | 'offhand' | 'head' | 'top' | 'body' | 'hands' | 'wrist' /* 322차 */ | 'legs' | 'shins' | 'feet' | 'back' | 'ring' | 'ring2' | 'neck' | 'ear'; // 76차: 상의 · 반지 두 개 // 50차: 등(망토·외투·판초·담요) · 장신구 셋 (몸에 그리지 않는다)
// v2: 작은 캐릭터와 '처음 모습' 시나리오로 바뀌어 예전 저장은 새로 시작한다
const KEY = 'heavensmanual.save.v2';
/** 156차(3): 은행이 있는 나라 (도시) */
export type BankCity = 'bkk' | 'seoul' | 'hk' | 'paris' | 'nyc' | 'dubai' | 'baba'; // 230차 두바이(디르함) 은행 // 190차 파리(유로) · 뉴욕(달러) 은행
/** 190차: 사는 도시의 은행 — 서울 · 홍콩 · 파리 · 뉴욕은 그 도시, 그 밖(방콕 · 지옥 · 천국에서 돌아온 직후 등)은 방콕 (at 은 예전 호출과 맞추려 남겨 둔다) */
export const bankCityOf = (region: string | undefined, _at?: BankCity): BankCity => (region === 'seoul' || region === 'hk' || region === 'paris' || region === 'nyc' || region === 'dubai' || region === 'baba' ? region : 'bkk');
/** 156차(3): 사는 나라(region)가 바뀌었으면 통장을 바꿔 든다 — bank 는 늘 지금 나라 은행의 통장 (예전 저장은 지금 나라의 통장이 된다) */
export function syncBank(s: Save) {
  // 190차: 파리 · 뉴욕에 은행이 생겼다 — 업데이트 뒤 처음 한 번(부팅 때), 파리 · 뉴욕에 머물며 들고 온 통장을 쓰던 영혼은
  // 그 통장을 그 도시 은행으로 옮겨 준다 (예전처럼 그 자리에서 찾을 수 있게 — 다른 나라 통장으로 밀려나 발이 묶이지 않게). 일하던 가게의 급여 통장도 함께
  if (!s.bankMig190) {
    s.bankMig190 = 1;
    const reg = s.region;
    if ((reg === 'paris' || reg === 'nyc') && s.bankAt && s.bankAt !== reg && !s.estateDue) { // 죽어서 정산을 기다리는 영혼은 옮기지 않는다 (들고 온 나라 상속세 그대로 — 소급해 무거워지지 않게)
      const from = s.bankAt, bal = s.bank ?? 0;
      s.bankAt = reg;
      if (s.job && s.job.city === reg && (s.job.bk ?? from) === from) s.job.bk = reg;
      if (bal >= 1) s.bankMigNote = { from, to: reg, bal };
    }
  }
  const r = bankCityOf(s.region, s.bankAt), at = s.bankAt ?? r;
  if (at !== r) {
    const b = (s.banks ??= {});
    if ((s.bank ?? 0) > 0) b[at] = (b[at] ?? 0) + (s.bank ?? 0);
    s.bank = b[r] ?? 0;
    delete b[r];
  }
  s.bankAt = r;
}

export function load(): Save {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { visits: 0, ...JSON.parse(raw) };
  } catch {
    /* 저장소를 쓸 수 없는 환경 */
  }
  return { visits: 0 };
}

/** 101차 후속: 같은 브라우저에 게임 창이 새로 열리면 먼저 열린 창은 저장을 멈춘다 (옛 기억으로 새 진행을 덮지 않게) */
let saveFrozen = false;
export function freezeSaves() { saveFrozen = true; }
export function save(s: Save) {
  syncBank(s); // 156차(3): 나라를 옮겼으면 통장도 그 나라 것으로
  if (saveFrozen) return;
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* 무시 */
  }
}
