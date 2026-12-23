/**
 * 236차 검은 장부회 — 일감은 문자 한 통에 여럿 (고르는 일) · 흘려보내면 불평 · 쉬는 동안의 회비 · 안 내면 수금원이 지갑을 턴다.
 *
 * 일감 목록: 보스가 일감 둘~넷을 한 통에 적어 보낸다. 문자 안의 '맡기' 단추로 하나를 고르면 내 답장이 가고, 보스가 짧게 받는다.
 *   목록은 접속해 있는 동안(현실 세계에서 · 화면을 보는 동안)만 시간이 간다 — 다 가도록 고르지 않으면 '흘려보낸' 것.
 * 흘려보내면: 첫 번 · 두 번은 불평 문자 · 세 번째는 회비(쉬는 값) — 문자 안의 단추로 보낸다(은행 → 지갑 순).
 *   회비도 접속한 채 미루면 수금원 둘이 찾아와 지갑에서 늦은 값까지(두 배) 가져간다. 버티면 싸움 — 이기면 회비가 오르고 다음엔 셋이 온다.
 * 해외 배송: 표값을 그대로 얹어 주던 것(늘 남는 장사)을 → 왕복 표값에 흔들리는 배수 + 조금. 대개 조금 남고, 다섯에 하나쯤은 밑지는 멍청한 선택 (BL_AB_X).
 */
import type { Lang } from './i18n.ts';
import type { BlKind } from './ledger231.ts';
import { GAME_DAY_MS } from './ledger231.ts';
import { XMI } from './mafinst.ts'; // 287차

/** 목록 하나에 일감 몇 개 — 둘(25%) · 셋(55%) · 넷(20%) */
export const BL_LIST_P = [0.25, 0.55, 0.2];
/** 접속해 있는 동안 목록이 살아 있는 시간 (초) · 절반쯤에 한 번 재촉 */
export const BL_LIST_ON_SEC = 25 * 60;
/** 오래 접속하지 않아 묵은 목록은 셈하지 않고 조용히 거둔다 (현실 12시간) */
export const BL_LIST_STALE_MS = 12 * 3600e3;
/** 다음 목록: 고르면 게임 하루(현실 두 시간) 뒤 · 흘려보내면 현실 40분 뒤 (재촉하듯) */
export const BL_LIST_EVERY_MS = GAME_DAY_MS;
export const BL_LIST_RETRY_MS = 40 * 60e3;
/** 연달아 몇 번 흘려보내면 회비 */
export const BL_IGN_DUES = 3;
/** 회비 = 그 도시 · 내 계급의 수금 보수 × 0.6 (방콕 조직원 ฿1,500) */
export const BL_DUES_MUL = 0.6;
/** 회비를 미뤄도 되는 시간 (접속해 있는 동안 · 초) — 지나면 수금원 */
export const BL_DUES_ON_SEC = 30 * 60;
/** 수금원이 가져가는 몫: 회비 × 2 (늦은 값) · 버텨서 수금원을 눕히면 회비 × 1.5, 10분 뒤 셋이 온다 */
export const BL_DUES_TAKE = 2, BL_DUES_BEAT = 1.5, BL_DUES_BACK_SEC = 10 * 60;
/** 빈 지갑이면 한 대 (최대 체력의 몫 — 죽이지는 않는다) */
export const BL_DUES_SLAP = 0.22;
/**
 * 해외 배송 보수: 왕복 표값 × [0.55 ~ 1.45] (두 번 굴린 평균 — 가운데가 잦다) + 3,000 × 화물 · 계급 · √그 도시 물가.
 * 셈해 보면(조직원): 왕복하면 평균 3,000~9,000바트쯤 남고, 다섯에 하나쯤은 밑진다 — 가까운 길(방콕↔홍콩 · 서울↔홍콩)은 거의 남고,
 * 먼 길(방콕→파리 · 뉴욕)은 셋에 하나 넘게 밑지는 내기. 그쪽에서 다음 일감을 이어 받으면 돌아오는 표값을 아낀다. 계급이 오르면 덜 밑진다.
 */
export const BL_AB_X: [number, number] = [0.55, 1.45];
export const BL_AB_BASE = 3_000;
export const BL_NUM = ['①', '②', '③', '④'];

export interface T236 {
  listIntro: string[]; listToast: string;
  take: string; reply: string[];
  ack: Record<BlKind, string[]>;
  nudge: string[]; ign1: string[]; ign2: string[];
  duesAsk: string[]; duesRemind: string[]; duesBtn: string; duesPaid: string[]; duesPaidToast: string; duesPoor: string;
  duesTag: string; duesMeet: string[]; duesGive: string; duesResist: string; duesTook: string; duesTookPart: string; duesEmpty: string; duesBye: string[]; duesFight: string[];
  duesToast: string; duesBeat: string; duesOffice: string; seeText: string;
  officeDues: string; statusList: string; statusDues: string;
}

const KO: T236 = {
  listIntro: ['일감이다. 하나 골라.', '오늘 장부에 적힌 일. 마음에 드는 걸로.', '손이 비었으면 하나 집어.', '일이 들어왔다. 골라서 답해.', '네 몫으로 몇 개 빼 뒀다. 하나만.'],
  listToast: '일감 {n}건 — 문자에서 고른다',
  take: '{n} 맡기',
  reply: ['{n}번 할게요.', '{n}번. 제가 맡겠습니다.', '{n}번으로 하죠.', '{n}번 갑니다.', '{n}번. 바로 움직일게요.'],
  ack: {
    ...XMI.ko.ack,
    hit: ['좋아. 소리 나게 하지 마.', '그놈 얼굴 기억해 둬. 오늘이 지나면 잊고.', '눕히면 문자해.', '혼자 가든 말든 네 배짱이다.'],
    steal: ['손 깨끗이. 카메라 조심하고.', '하나면 돼. 욕심내지 마.', '들고 나오면 곧장 사무실로.'],
    raid: ['문 닫기 전에 끝내.', '경비가 붙었다. 혼자 가는 건 네 배짱이고.', '시끄러워도 좋다. 오늘은.'],
    collect: ['봉투째 가져와. 세지 말고.', '주인이 울면 웃어 줘.', '사무실 금고가 기다린다.'],
    courier: ['가방은 가볍다. 입만 무겁게.', '열면 끝이야. 알지?', '사무실에서 받아 가.'],
    abroad: ['표는 네가 알아서. 비싸게 사면 네 손해다.', '공항에선 아무것도 모르는 얼굴.', '도착하면 그쪽에서 연락 간다.'],
  },
  nudge: ['문자 안 보냐?', '골랐냐? 답이 없네.', '일감 식는다.', '장부는 기다리는 걸 싫어해.', '바쁜 척하지 마. 다 보인다.', '읽었으면 답해.'],
  ign1: ['됐다. 다른 놈한테 넘겼다.', '답이 없길래 지웠다. 다음엔 골라.', '일감은 기다려 주지 않는다.', '바빴나 보지. 다음 건 놓치지 마.'],
  ign2: ['또 무시하네. 장부에 적어 둔다.', '두 번째다. 네 이름 옆에 점 하나 찍었다.', '쉬는 것도 좋지. 공짜는 아니야.', '사무실에서 네 얘기가 나오더라. 좋은 얘기는 아니었다.'],
  duesAsk: ['일을 안 하면 회비라도 내야지. {amt}. 늦으면 받으러 간다.', '쉬고 있다며? 쉬는 놈도 회비는 낸다. {amt}.', '장부에 이름만 걸어 두는 값이다. {amt}. 안 보내면 사람이 간다.'],
  duesRemind: ['회비 아직이다.', '입금 하나가 그렇게 어렵나?', '받으러 가는 놈들은 친절하지 않아.', '{amt}. 잊은 거 아니지?'],
  duesBtn: '입금하기 · {amt}',
  duesPaid: ['받았다. 쉬는 건 좋은데 너무 오래 쉬진 마.', '회비 확인. 장부에 이름 남겨 둔다.', '됐다. 일감 다시 보낸다.'],
  duesPaidToast: '회비 {amt} 입금',
  duesPoor: '회비를 보낼 돈이 모자란다 ({amt})',
  duesTag: '장부회 수금원',
  duesMeet: ['회비 받으러 왔다.', '문자를 안 보더라. 그래서 걸어왔지.', '쉬는 값, 오늘 받아 간다.', '보스가 안부 전하래. 지갑 꺼내.'],
  duesGive: '지갑을 내민다',
  duesResist: '버틴다',
  duesTook: '{amt} 챙긴다. 늦은 값까지.',
  duesTookPart: '이것뿐이야? {amt}. 모자란 건 오늘 운으로 치지.',
  duesEmpty: '빈 지갑이네. 그럼 이걸로 받지.',
  duesBye: ['다음엔 문자로 보내. 걷는 거 귀찮다.', '장부는 잊지 않는다. 회비도.', '일감 다시 갈 거다. 이번엔 골라.'],
  duesFight: ['그래? 그럼 몸으로.', '버틴다고? 좋아.', '보스한테 할 말이 생겼네.'],
  duesToast: '수금원이 지갑에서 {amt} 가져갔다',
  duesBeat: '수금원을 눕혔다고? 회비가 올랐다. {amt}. 다음엔 더 간다.',
  duesOffice: '회비부터 내. 일감은 그다음이다.',
  seeText: '문자 봐. 일감 보냈다.',
  officeDues: '회비 내기 · {amt}',
  statusList: '일감 {n}건 · 문자에서 고르기',
  statusDues: '회비 {amt} 미납',
};

const TH: T236 = {
  listIntro: ['มีงาน เลือกมาหนึ่ง', 'งานที่จดในบัญชีวันนี้ เอาที่ถูกใจ', 'ถ้ามือว่างก็หยิบไปหนึ่ง', 'งานเข้ามาแล้ว เลือกแล้วตอบกลับ', 'กันไว้ให้แกสองสามงาน เอาแค่หนึ่ง'],
  listToast: 'งาน {n} ชิ้น — เลือกในข้อความ',
  take: 'รับ {n}',
  reply: ['ข้อ {n} รับเอง', 'งานหมายเลข {n} ขอรับผิดชอบเอง', 'ข้อ {n} จัดให้', 'ข้อ {n} ไปเลย', 'ข้อ {n} จะออกเดี๋ยวนี้'], // ไม่ใส่สรรพนาม (ตัวละครเป็นได้ทั้งชายหญิง)
  ack: {
    ...XMI.th.ack,
    hit: ['ดี อย่าให้มีเสียง', 'จำหน้ามันไว้ พ้นวันนี้ก็ลืมซะ', 'ล้มได้แล้วส่งข้อความมา', 'จะไปคนเดียวหรือไม่ก็แล้วแต่ใจแก'],
    steal: ['มือสะอาด ระวังกล้องด้วย', 'ชิ้นเดียวพอ อย่าโลภ', 'ได้ของแล้วตรงไปสำนักงาน'],
    raid: ['จบก่อนร้านปิด', 'มีการ์ด จะไปคนเดียวก็แล้วแต่ใจแก', 'วันนี้เสียงดังได้'],
    collect: ['เอามาทั้งซอง ไม่ต้องนับ', 'ถ้าเจ้าของร้องไห้ก็ยิ้มให้', 'ตู้เซฟที่สำนักงานรออยู่'],
    courier: ['กระเป๋าเบา ๆ แต่ปากต้องปิดให้สนิท', 'เปิดเมื่อไหร่จบ รู้ใช่ไหม', 'ไปรับที่สำนักงาน'],
    abroad: ['ตั๋วจัดการเอง ซื้อแพงก็แกขาดทุนเอง', 'ที่สนามบินทำหน้าไม่รู้อะไร', 'ถึงแล้วทางนั้นจะติดต่อ'],
  },
  nudge: ['ไม่อ่านข้อความเหรอ', 'เลือกหรือยัง เงียบเลย', 'งานจะเย็นแล้ว', 'บัญชีไม่ชอบการรอ', 'อย่าทำเป็นยุ่ง เห็นหมด', 'อ่านแล้วก็ตอบ'],
  ign1: ['ช่างมัน ยกให้คนอื่นแล้ว', 'ไม่ตอบเลยลบทิ้ง คราวหน้าเลือกด้วย', 'งานไม่รอใคร', 'คงยุ่งสินะ คราวหน้าอย่าพลาด'],
  ign2: ['เมินอีกแล้ว จดลงบัญชีไว้', 'ครั้งที่สองแล้วนะ ทำจุดไว้ข้างชื่อแกจุดหนึ่ง', 'พักก็ดี แต่ไม่ฟรีนะ', 'ที่สำนักงานพูดถึงแก ไม่ใช่เรื่องดี'],
  duesAsk: ['ไม่ทำงานก็จ่ายค่าสมาชิกมา {amt} ช้าเมื่อไหร่จะไปเก็บเอง', 'ว่าพักอยู่เหรอ คนพักก็จ่ายค่าสมาชิก {amt}', 'ค่าแขวนชื่อไว้ในบัญชี {amt} ไม่ส่งจะมีคนไปหา'],
  duesRemind: ['ค่าสมาชิกยังไม่มา', 'โอนเงินมันยากนักเหรอ', 'คนที่ไปเก็บไม่ใจดีนะ', '{amt} ไม่ได้ลืมใช่ไหม'],
  duesBtn: 'โอนเงิน · {amt}',
  duesPaid: ['ได้แล้ว พักได้ แต่อย่านานเกิน', 'ค่าสมาชิกเรียบร้อย ชื่อยังอยู่ในบัญชี', 'โอเค จะส่งงานไปอีก'],
  duesPaidToast: 'โอนค่าสมาชิก {amt}',
  duesPoor: 'เงินไม่พอส่งค่าสมาชิก ({amt})',
  duesTag: 'คนเก็บเงินของสมาคมบัญชีดำ',
  duesMeet: ['มาเก็บค่าสมาชิก', 'ไม่อ่านข้อความ เลยเดินมาเอง', 'ค่าพัก วันนี้มาเก็บ', 'บอสฝากความคิดถึง หยิบกระเป๋าตังค์ออกมา'],
  duesGive: 'ยื่นกระเป๋าเงินให้',
  duesResist: 'ไม่ยอม',
  duesTook: 'เอาไป {amt} รวมค่าปรับที่จ่ายช้าแล้ว',
  duesTookPart: 'มีแค่นี้เหรอ {amt} ที่ขาดถือว่าวันนี้โชคดี',
  duesEmpty: 'กระเป๋าว่าง งั้นเก็บเป็นอย่างนี้แทน',
  duesBye: ['คราวหน้าส่งมาทางข้อความ ขี้เกียจเดิน', 'บัญชีไม่ลืม ค่าสมาชิกก็ด้วย', 'จะส่งงานไปอีก คราวนี้เลือกด้วย'],
  duesFight: ['งั้นเหรอ งั้นใช้ตัวจ่าย', 'จะไม่ยอมเหรอ ได้', 'มีเรื่องไปเล่าให้บอสฟังแล้ว'],
  duesToast: 'คนเก็บเงินเอา {amt} ไปจากกระเป๋าเงิน',
  duesBeat: 'ล้มคนเก็บเงินเหรอ ค่าสมาชิกขึ้นแล้ว {amt} คราวหน้าไปเยอะกว่านี้',
  duesOffice: 'จ่ายค่าสมาชิกก่อน งานค่อยว่ากัน',
  seeText: 'ดูข้อความ ส่งงานไปแล้ว',
  officeDues: 'จ่ายค่าสมาชิก · {amt}',
  statusList: 'งาน {n} ชิ้น · เลือกในข้อความ',
  statusDues: 'ค้างค่าสมาชิก {amt}',
};

const EN: T236 = {
  listIntro: ['Work. Pick one.', 'Today’s lines in the ledger. Take what you like.', 'If your hands are free, grab one.', 'Jobs came in. Pick and reply.', 'Set a few aside for you. Just one.'],
  listToast: '{n} jobs — pick one in your texts',
  take: 'Take {n}',
  reply: ['I’ll do {n}.', '{n}. I’ll take it.', 'Let’s go with {n}.', '{n}. On my way.', '{n}. Moving now.'],
  ack: {
    ...XMI.en.ack,
    hit: ['Good. Keep it quiet.', 'Remember his face. Forget it after today.', 'Text me when he’s down.', 'Going alone is your call.'],
    steal: ['Clean hands. Watch the cameras.', 'One thing is enough. Don’t get greedy.', 'Once you have it, straight to the office.'],
    raid: ['Finish before they close.', 'There are guards. Going alone is your call.', 'Loud is fine. Today.'],
    collect: ['Bring the whole envelope. Don’t count it.', 'If the owner cries, smile.', 'The office safe is waiting.'],
    courier: ['The bag’s light. Keep your lips sealed.', 'Open it and you’re done. You know that.', 'Pick it up at the office.'],
    abroad: ['Ticket’s on you. Pay too much and that’s your loss.', 'At the airport you know nothing.', 'They’ll reach you when you land.'],
  },
  nudge: ['Not reading your texts?', 'Picked yet? No answer.', 'The work’s getting cold.', 'The ledger hates waiting.', 'Don’t act busy. We can see.', 'If you read it, answer it.'],
  ign1: ['Forget it. Gave it to someone else.', 'No answer, so it’s gone. Pick next time.', 'Work doesn’t wait.', 'Busy, I guess. Don’t miss the next one.'],
  ign2: ['Ignoring us again. Noted in the ledger.', 'Second time. There’s a dot next to your name now.', 'Resting is fine. It isn’t free.', 'Your name came up at the office. Not in a good way.'],
  duesAsk: ['If you won’t work, pay your dues. {amt}. Late, and we come for it.', 'Resting, are you? Resting men pay dues too. {amt}.', 'That’s what it costs to keep your name in the ledger. {amt}. Don’t send it and someone visits.'],
  duesRemind: ['Dues still not in.', 'Is one transfer that hard?', 'The ones who collect aren’t friendly.', '{amt}. You didn’t forget, right?'],
  duesBtn: 'Pay · {amt}',
  duesPaid: ['Got it. Rest, but not too long.', 'Dues received. Your name stays in the ledger.', 'Fine. Work’s coming again.'],
  duesPaidToast: 'Dues sent · {amt}',
  duesPoor: 'Not enough money for the dues ({amt})',
  duesTag: 'Ledger collector',
  duesMeet: ['Here for the dues.', 'You don’t read your texts. So we walked.', 'Today we collect the price of resting.', 'The boss says hello. Wallet out.'],
  duesGive: 'Hand over the wallet',
  duesResist: 'Refuse',
  duesTook: 'Taking {amt}. Late fee included.',
  duesTookPart: 'That’s it? {amt}. I’ll let the rest slide. Your lucky day.',
  duesEmpty: 'Empty wallet. Then we’ll take it like this.',
  duesBye: ['Send it by text next time. Walking’s a pain.', 'The ledger never forgets. Especially your dues.', 'Work’s coming again. Pick this time.'],
  duesFight: ['Oh yeah? Then we’ll take it out of your hide.', 'Refusing? Fine.', 'Now I have something to tell the boss.'],
  duesToast: 'The collector took {amt} from your wallet',
  duesBeat: 'You put the collectors down? Dues just went up. {amt}. More of us next time.',
  duesOffice: 'Dues first. Work after.',
  seeText: 'Check your texts. Work’s been sent.',
  officeDues: 'Pay dues · {amt}',
  statusList: '{n} jobs · pick in your texts',
  statusDues: 'Dues unpaid · {amt}',
};

export const X236: Record<Lang, T236> = { ko: KO, th: TH, en: EN };
