/**
 * 294차 문구 — 테메나크 '거점 단속': 장부회 조직의 거점 세 종류(조직 사무실 급습 · 불법 도박장 단속 · 사채 사무실 압수수색)를
 *   287차 장부회 인스턴스(같은 건물 · 같은 층)로 들어간다. 이번엔 털거나 빼앗는 쪽이 아니라 닫는 쪽이다.
 */
import type { Lang } from './i18n.ts';
import type { MiKind, MiFoeKey } from './mafinst.ts';

export interface T294 {
  /** 단속 종류 (목록 · 메모) */
  raid: Record<MiKind, string>;
  /** 목록 한 줄 ({what} 종류 · {shop} 간판 · {area} 구역 · {pay} · {due}) */
  raidLine: string;
  /** 들어서기 전에 ({shop}) */
  enterAsk: Record<MiKind, string>;
  /** 상황실이 맡은 걸 받는다 */
  ack: Record<MiKind, string[]>;
  /** 안의 놈들 — 테메나크를 알아본다 (장부회를 부르던 말 대신) */
  spot: string[]; bark: Partial<Record<MiFoeKey, string[]>>;
  /** 조직 사무실 급습: 두 층이 조용해지면 */
  rivalDone: string[]; rivalToast: string;
  /** 불법 도박장 단속: 지배인 */
  mgrTalk: string[]; mgrSeize: string; mgrLater: string; mgrDone: string[]; casinoToast: string;
  /** 사채 사무실 압수수색: 금고 */
  vaultCash: string; vaultQ: string; vaultAll: string; vaultPocket: string; allLines: string[]; pocketLines: string[]; loanToast: string; loanPocketToast: string;
}

export const X294: Record<Lang, T294> = {
  ko: {
    raid: { rival: '조직 사무실 급습', casino: '불법 도박장 단속', loan: '사채 사무실 압수수색' },
    raidLine: '{what} — {shop} · {area} · 보수 {pay} · 기한 {due}',
    enterAsk: {
      rival: '{shop}에 들어갈까? 장부회 조직이 통째로 모여 있다. 상황실은 "두 층 모두"라고 했다.',
      casino: '{shop}에 들어갈까? 간판은 당구장이다. 지하로 내려가 지배인에게서 판 장부를 받아 내야 한다.',
      loan: '{shop}에 들어갈까? 2층 금고실에 채무 장부가 있다. 경찰이 오기 전에 압수해 둬야 한다.',
    },
    ack: {
      rival: ['접수. 두 층 모두 정리하셔야 경찰이 들어갑니다. 무리하지 마세요.', '확인했습니다. 두목은 2층 제일 안쪽 책상이라는 제보입니다.'],
      casino: ['접수. 지배인은 살려서 장부를 받아 오세요. 죽은 사람은 진술을 못 합니다.', '확인. 지하 문지기들이 먼저 막을 겁니다.'],
      loan: ['접수. 금고는 앞이 다 조용해야 열립니다. 장부가 핵심입니다.', '확인했습니다. 금고 속 현금은 전부 증거물입니다. 전부요.'],
    },
    spot: ['테메나크다!', '경비업체 개들이 왜 여기 있어!', '장부 태워! 빨리!', '뒷문 막아!', '경찰은 아니지? 그럼 상관없어!'],
    bark: {
      grunt: ['배지 하나 달고 남의 사무실에 들어와?', '테메나크 월급으로 목숨값이 나오나?', '형님들 부르기 전에 꺼져.', '(칼을 고쳐 쥔다)'],
      boss: ['경비 회사가 이제 경찰 흉내까지 내나.', '여기까지 온 건 칭찬해 주지. 거기까지다.', '네 상황실에 전해. 이 구역 장부는 안 닫힌다고.', '나를 눕혀도 장부회는 그대로야.'],
    },
    rivalDone: ['…사무실이 조용해졌다. 책상 서랍마다 같은 장부의 사본이 들어 있다.', '상황실에 넘기면 나머지는 경찰이 맡는다. 오늘 이 구역의 장부 하나가 닫혔다.'],
    rivalToast: '조직 사무실 급습 — 임무 완료',
    mgrTalk: ['(계산기를 내려놓는다) …테메나크? 차라리 경찰보다는 낫겠지.', '이 판은 위에서 돌리는 거야. 나는 돈만 세는 사람이고.', '장부는 금고 옆 서랍에 있어. 가져가. 대신 진술서에 내 이름은 작게 써 줘.'],
    mgrSeize: '판 장부를 압수한다', mgrLater: '조금 있다가',
    mgrDone: ['(지배인이 장부 묶음을 넘기고 두 손을 머리 위에 올린다.)', '…오늘로 이 판도 끝이네. 하우스가 지는 날도 있구나.'],
    casinoToast: '불법 도박장 단속 — 임무 완료',
    vaultCash: '금고 속 현금 — {p}. 전부 증거물이다.',
    vaultQ: '채무 장부와 현금 다발. 아무도 세어 보지 않았다.',
    vaultAll: '전부 증거로 넘긴다', vaultPocket: '몇 다발 챙긴다 (아무도 모른다)',
    allLines: ['(현금과 장부를 증거 봉투에 나눠 담고 봉인한다.)', '상황실에 사진을 보낸다. 이름들은 이제 빚 대신 진술서에 적힐 것이다.'],
    pocketLines: ['(다발 몇 개가 안주머니로 미끄러져 들어간다. 봉투가 조금 가벼워졌다.)', '…아무도 세어 보지 않았다. 아무도 모를 것이다. 나만 빼고.'],
    loanToast: '사채 사무실 압수수색 — 임무 완료', loanPocketToast: '압수수색 — 임무 완료 · 몇 다발은 주머니로 (악업)',
  },
  th: {
    raid: { rival: 'บุกจู่โจมออฟฟิศแก๊ง', casino: 'กวาดล้างบ่อนเถื่อน', loan: 'ตรวจค้นยึดออฟฟิศเงินกู้นอกระบบ' },
    raidLine: '{what} — {shop} · {area} · ค่าตอบแทน {pay} · ภายใน {due}',
    enterAsk: {
      rival: 'จะเข้า {shop} ไหม แก๊งของสมาคมบัญชีดำรวมตัวกันอยู่ทั้งหมด ศูนย์บอกว่า "ทั้งสองชั้น"',
      casino: 'จะเข้า {shop} ไหม ป้ายคือร้านสนุกเกอร์ ต้องลงไปชั้นใต้ดินแล้วเอาบัญชีบ่อนจากผู้จัดการ',
      loan: 'จะเข้า {shop} ไหม บัญชีหนี้อยู่ในห้องตู้เซฟชั้น 2 ต้องยึดไว้ก่อนตำรวจมา',
    },
    ack: {
      rival: ['รับเรื่องครับ ต้องเคลียร์ทั้งสองชั้น ตำรวจถึงจะเข้าได้ อย่าฝืนนะครับ', 'รับทราบ มีแจ้งว่าหัวหน้าอยู่โต๊ะในสุดชั้น 2'],
      casino: ['รับเรื่องครับ ผู้จัดการต้องรอดเพื่อเอาบัญชี คนตายให้การไม่ได้', 'รับทราบ คนเฝ้าประตูชั้นใต้ดินจะขวางก่อน'],
      loan: ['รับเรื่องครับ ตู้เซฟเปิดได้เมื่อข้างหน้าเงียบหมด บัญชีคือหัวใจ', 'รับทราบ เงินสดในตู้เป็นของกลางทั้งหมดนะครับ ทั้งหมด'],
    },
    spot: ['TEMENARK!', 'หมาบริษัท รปภ. มาทำอะไรที่นี่!', 'เผาบัญชี! เร็ว!', 'ปิดประตูหลัง!', 'ไม่ใช่ตำรวจใช่ไหม งั้นไม่เป็นไร!'],
    bark: {
      grunt: ['ติดตราอันเดียวแล้วเข้าออฟฟิศคนอื่นเหรอ', 'เงินเดือน TEMENARK พอค่าชีวิตไหม', 'ไสหัวไปก่อนพี่ ๆ มา', '(กระชับมีดในมือ)'],
      boss: ['บริษัท รปภ. ตอนนี้เล่นเป็นตำรวจแล้วเหรอ', 'มาถึงนี่ได้ก็ชมอยู่ แต่จบแค่นี้', 'บอกศูนย์ของแกด้วย บัญชีเขตนี้ไม่มีวันปิด', 'ล้มข้าได้ สมาคมก็ยังอยู่'],
    },
    rivalDone: ['…ออฟฟิศเงียบลงแล้ว ในลิ้นชักทุกตัวมีสำเนาบัญชีเล่มเดียวกัน', 'ส่งให้ศูนย์แล้วที่เหลือตำรวจรับไป วันนี้บัญชีหนึ่งเล่มของเขตนี้ถูกปิดลง'],
    rivalToast: 'บุกจู่โจมออฟฟิศแก๊ง — ภารกิจสำเร็จ',
    mgrTalk: ['(วางเครื่องคิดเลข) …TEMENARK เหรอ ยังดีกว่าตำรวจละมั้ง', 'บ่อนนี้คนข้างบนเป็นคนเดิน ผมแค่นับเงิน', 'บัญชีอยู่ในลิ้นชักข้างตู้เซฟ เอาไปเลย แต่ในคำให้การเขียนชื่อผมตัวเล็ก ๆ นะ'],
    mgrSeize: 'ยึดบัญชีบ่อน', mgrLater: 'เดี๋ยวก่อน',
    mgrDone: ['(ผู้จัดการยื่นบัญชีให้แล้วยกสองมือขึ้นเหนือหัว)', '…วันนี้บ่อนนี้ก็จบ เจ้ามือก็แพ้เป็นเหมือนกันนะ'],
    casinoToast: 'กวาดล้างบ่อนเถื่อน — ภารกิจสำเร็จ',
    vaultCash: 'เงินสดในตู้เซฟ — {p} ทั้งหมดเป็นของกลาง',
    vaultQ: 'บัญชีหนี้กับเงินสดเป็นปึก ๆ ยังไม่มีใครนับ',
    vaultAll: 'ส่งเป็นของกลางทั้งหมด', vaultPocket: 'เก็บไว้เองสักสองสามปึก (ไม่มีใครรู้)',
    allLines: ['(แบ่งเงินสดกับบัญชีใส่ซองของกลางแล้วปิดผนึก)', 'ส่งรูปให้ศูนย์ ชื่อเหล่านั้นจะถูกเขียนลงคำให้การแทนบัญชีหนี้'],
    pocketLines: ['(สองสามปึกลื่นเข้ากระเป๋าเสื้อด้านใน ซองเบาลงนิดหน่อย)', '…ไม่มีใครนับ ไม่มีใครรู้ ยกเว้นตัวเอง'],
    loanToast: 'ตรวจค้นยึดออฟฟิศเงินกู้ — ภารกิจสำเร็จ', loanPocketToast: 'ตรวจค้นยึด — ภารกิจสำเร็จ · บางปึกเข้ากระเป๋า (บาป)',
  },
  en: {
    raid: { rival: 'Gang office raid', casino: 'Illegal casino bust', loan: 'Loan office seizure' },
    raidLine: '{what} — {shop} · {area} · pay {pay} · due {due}',
    enterAsk: {
      rival: 'Go into {shop}? The whole Ledger crew is inside. Control said "both floors."',
      casino: 'Go into {shop}? The sign says billiards. Get downstairs and take the house books from the manager.',
      loan: 'Go into {shop}? The debt ledgers are in the second-floor safe room. Seize them before the police arrive.',
    },
    ack: {
      rival: ['Logged. Both floors have to be clear before the police go in. Don\'t push it.', 'Confirmed. Tip says the boss sits at the far desk on the second floor.'],
      casino: ['Logged. Keep the manager alive and get the books. Dead men give no statements.', 'Confirmed. The basement doormen will block you first.'],
      loan: ['Logged. The safe only opens once the front is quiet. The ledgers are the point.', 'Confirmed. Every note of cash in that safe is evidence. Every note.'],
    },
    spot: ['TEMENARK!', 'Why are security-company dogs in here!', 'Burn the books! Now!', 'Block the back door!', 'Not cops? Then it doesn\'t matter!'],
    bark: {
      grunt: ['One badge and you walk into someone\'s office?', 'Does TEMENARK pay enough to cover your life?', 'Get out before I call the brothers.', '(Shifts the grip on his knife)'],
      boss: ['Now the security company plays police?', 'Getting this far deserves praise. This is where it ends.', 'Tell your control room this area\'s books never close.', 'Drop me and the Ledger stays the same.'],
    },
    rivalDone: ['…The office is quiet. Every desk drawer holds a copy of the same ledger.', 'Hand it to control and the police take the rest. One ledger in this area closed today.'],
    rivalToast: 'Gang office raid — mission complete',
    mgrTalk: ['(Puts the calculator down) …TEMENARK? Better than the cops, I guess.', 'People upstairs run this table. I just count the money.', 'The books are in the drawer by the safe. Take them. Just write my name small in the statement.'],
    mgrSeize: 'Seize the house books', mgrLater: 'In a moment',
    mgrDone: ['(The manager hands over the books and puts both hands on his head.)', '…So this table ends today too. Turns out the house can lose.'],
    casinoToast: 'Illegal casino bust — mission complete',
    vaultCash: 'Cash in the safe — {p}. All of it is evidence.',
    vaultQ: 'Debt ledgers and bundles of cash. Nobody has counted it yet.',
    vaultAll: 'Hand it all over as evidence', vaultPocket: 'Keep a few bundles (nobody will know)',
    allLines: ['(You split cash and ledgers into evidence bags and seal them.)', 'You send photos to control. Those names will go into statements now, not debts.'],
    pocketLines: ['(A few bundles slide into your inside pocket. The bag gets a little lighter.)', '…Nobody counted. Nobody will know. Except you.'],
    loanToast: 'Loan office seizure — mission complete', loanPocketToast: 'Seizure — mission complete · a few bundles went to your pocket (evil)',
  },
};
