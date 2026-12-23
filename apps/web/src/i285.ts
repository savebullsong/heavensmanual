/**
 * 285차: 거울 앞(악마가 들어오지 않는 자리) · 장부회 · 테메나크 다시 들기(탈퇴 뒤 윤회력 하루) · 별을 세는 자(층주 · 필드보스 열둘마다 미정제 에틸라 100g, 칭호는 없앴다)
 * · 환생돌파비(1층 환생 로비 입구 왼쪽) · 지옥정벌비(13 · 25 · 37 … 층) · 관리자 순간이동(층주 앞 · 현실 인스턴스)
 */
import type { Lang } from './i18n.ts';

export interface T285 {
  mirrorArea: string; mirrorSub: string;
  reflStrong: string;
  /** 장부회 사무실 — 탈퇴 뒤 하루가 지나 다시 왔다 */
  ledgerBack: string[]; ledgerBackJoin: string; ledgerBackNo: string; ledgerBackBye: string[]; ledgerBackDone: string[]; ledgerTooSoon: string[];
  /** 테메나크 접수대 — 반납 뒤 */
  tmBack: string[]; tmTooSoon: string[]; tmBackDone: string[];
  /** 별을 세는 자 */
  starCountQ: string; starNone: string; starCount: string; starPay: string; starNext: string; starFirst: string;
  /** 비석 */
  steleClimb: string; steleDescent: string;
  climbLocked: string; climbNow: string; climbNotYet: string; climbAid: string; climbBest: string; climbNoBest: string; climbCarved: string;
  descentNow: string; descentNone: string; descentBest: string; descentNoBest: string; descentCarved: string; descentAid: string;
  far: string;
  /** 시간 */
  hms: string; ms: string; sec: string;
  /** 관리자 */
  tpBoss: string; tpInst: string;
}

export const X285: Record<Lang, T285> = {
  ko: {
    mirrorArea: '거울 앞', mirrorSub: '악마도 비켜 가는 자리',
    reflStrong: '거울 속 내가 나보다 한 걸음 앞서 있다.',
    ledgerBack: ['…얼굴을 또 보네. 우리 애들 묻은 흙이 아직 안 말랐는데.', '마음이 변했나? 장부는 지운 이름을 잊지 않아. 다시 쓰는 것도 못 할 건 없지만.'],
    ledgerBackJoin: '다시 이름을 올린다', ledgerBackNo: '아니다, 지나가는 길이다',
    ledgerBackBye: ['지나가는 길이라… 그럼 문 닫히기 전에 나가. 오늘은 봐준다.', '그래, 가 봐. 다만 밖에서 우리 애들을 만나면 그건 내 알 바 아니다.', '말만 많군. 나가. 다음에 올 땐 마음을 정하고 와.'],
    ledgerBackDone: ['좋아. 장부에 다시 적었다. 이번엔 잉크가 진하다.', '한 번 나간 놈은 두 번 나가기 어렵다. 그걸 기억해.'],
    ledgerTooSoon: ['하루도 안 돼서 돌아와? 피 냄새가 아직 그대로야.', '잠이라도 한숨 자고 와. 그때도 마음이 그대로면 얘기하지.'],
    tmBack: ['다시 오셨네요. 마음이 바뀌셨나요?', '배지는 서랍에 그대로 있습니다. 먼지만 조금 앉았어요.'],
    tmTooSoon: ['반납하신 지 하루도 안 됐습니다. 배지도 아직 서랍에서 식지 않았어요.', '하루만 더 생각해 보고 오세요. 그래도 같은 마음이면 그때 받겠습니다.'],
    tmBackDone: ['다시 오신 걸 환영합니다. 계급은 처음부터지만, 손은 기억하실 겁니다.'],
    starCountQ: '별을 세어 달라', starFirst: '왔구나. 네 손에서 꺼진 별을 세어 주마. 층주든 들판의 큰 것이든, 별은 별이다.',
    starNone: '아직 네 손에서 꺼진 큰 별이 없다. 층주나 들판의 큰 것을 쓰러뜨리고 오너라.',
    starCount: '(주판알이 차르륵 옮겨진다) 층주 {fl}, 들판의 큰 것 {fb}. 모두 {n}개의 별이 네 손에서 꺼졌다.',
    starPay: '열둘을 셀 때마다 주기로 했지. 별빛 섞인 흙이다 — 미정제 에틸라 파우더 {g}g.',
    starNext: '다음 열둘까지 {n}개 남았다. 서두르지 마라. 별은 도망가지 않는다.',
    steleClimb: '환생돌파비', steleDescent: '지옥정벌비 · {f}층',
    climbLocked: '(비석은 매끈하다. 아쉬갈이 버티는 동안은 아무것도 새겨지지 않는다.)',
    climbNow: '이번 여정 — {n}개 층 돌파 · {t}',
    climbNotYet: '이번 여정 — 아직 환생 로비 앞에 닿지 않았다.',
    climbAid: '(결속의 부활에 기대 건넌 길이 섞여 있어 최고 기록에는 오르지 않는다. 엘리베이터 · 순간이동은 그 자리에서 다시 센다.)',
    climbBest: '최고 기록 — {n}개 층 · {t}', climbNoBest: '최고 기록 — 아직 아무도 새기지 않았다.',
    climbCarved: '환생돌파비에 이번 여정이 새겨졌다 — {n}개 층 · {t}',
    descentNow: '이번 정벌 — {n}개 층을 내려옴 · {t}', descentNone: '이번 정벌 — 이 비석까지 걸어 내려온 길이 아직 없다. (1층에서 출발할수록 긴 기록이 된다.)',
    descentBest: '최고 기록 — {n}개 층 · {t}', descentNoBest: '최고 기록 — 아직 아무도 새기지 않았다.',
    descentCarved: '지옥정벌비({f}층)에 새겨졌다 — {n}개 층 · {t}',
    descentAid: '(결속의 부활에 기대 건넌 길이 섞여 있어 최고 기록에는 오르지 않는다. 엘리베이터 · 순간이동은 그 자리에서 다시 센다.)',
    far: '가까이 가야 글씨가 읽힌다.',
    hms: '{h}시간 {m}분 {s}초', ms: '{m}분 {s}초', sec: '{s}초',
    tpBoss: '층주 앞', tpInst: '인스턴스 · {name}',
  },
  th: {
    mirrorArea: 'หน้ากระจก', mirrorSub: 'ที่ที่แม้แต่ปีศาจยังหลีกทาง',
    reflStrong: 'ตัวเราในกระจกนำหน้าเราไปหนึ่งก้าว',
    ledgerBack: ['…เจอหน้ากันอีกแล้ว ดินที่กลบลูกน้องข้ายังไม่ทันแห้งเลย', 'เปลี่ยนใจแล้วเหรอ บัญชีไม่ลืมชื่อที่ถูกลบหรอก จะเขียนใหม่ก็ไม่ใช่ว่าทำไม่ได้'],
    ledgerBackJoin: 'ลงชื่ออีกครั้ง', ledgerBackNo: 'ไม่ แค่ผ่านมา',
    ledgerBackBye: ['แค่ผ่านมางั้นเหรอ… งั้นออกไปก่อนประตูจะปิด วันนี้จะปล่อยไป', 'ได้ ไปเถอะ แต่ถ้าข้างนอกเจอลูกน้องฉันเข้า นั่นไม่ใช่เรื่องของฉัน', 'พูดมากจริง ออกไป ครั้งหน้าตัดสินใจให้ได้ก่อนค่อยมา'],
    ledgerBackDone: ['ดี เขียนลงบัญชีอีกครั้งแล้ว รอบนี้หมึกเข้มกว่าเดิม', 'คนที่ออกไปครั้งหนึ่งจะออกครั้งที่สองยาก จำไว้'],
    ledgerTooSoon: ['ยังไม่ถึงวันก็กลับมาแล้วเหรอ กลิ่นเลือดยังอยู่เลย', 'ไปนอนสักงีบก่อน ถ้าตื่นมายังคิดแบบเดิมค่อยคุยกัน'],
    tmBack: ['กลับมาอีกแล้วนะครับ เปลี่ยนใจแล้วเหรอ', 'ตรายังอยู่ในลิ้นชักครับ แค่มีฝุ่นจับนิดหน่อย'],
    tmTooSoon: ['คืนตรายังไม่ถึงวันเลยครับ ตรายังไม่ทันเย็นในลิ้นชัก', 'ลองคิดอีกสักวันแล้วค่อยมา ถ้ายังคิดเหมือนเดิมค่อยรับครับ'],
    tmBackDone: ['ยินดีต้อนรับกลับครับ ยศเริ่มนับใหม่ แต่มือคงยังจำได้'],
    starCountQ: 'ขอให้นับดาว', starFirst: 'มาแล้วรึ ข้าจะนับดาวที่ดับลงในมือเจ้าให้ จะเป็นเจ้าแห่งชั้นหรือตัวใหญ่ในทุ่ง ดาวก็คือดาว',
    starNone: 'ยังไม่มีดาวดวงใหญ่ดับในมือเจ้า ไปล้มเจ้าแห่งชั้นหรือตัวใหญ่ในทุ่งมาก่อน',
    starCount: '(ลูกคิดถูกเลื่อนดังกรึก) เจ้าแห่งชั้น {fl} ตัวใหญ่ในทุ่ง {fb} รวม {n} ดวงที่ดับในมือเจ้า',
    starPay: 'ข้าบอกแล้วว่าจะให้ทุกครั้งที่นับครบสิบสอง ดินปนแสงดาว — ผงเอทิลาดิบ {g}g',
    starNext: 'อีก {n} ดวงจะครบสิบสองรอบหน้า อย่ารีบ ดาวไม่หนีไปไหน',
    steleClimb: 'ศิลาฝ่าภพ', steleDescent: 'ศิลาปราบนรก · ชั้น {f}',
    climbLocked: '(ศิลาเรียบลื่น ตราบใดที่อัชกัลยังยืนอยู่ จะไม่มีอะไรถูกสลักไว้)',
    climbNow: 'การเดินทางครั้งนี้ — ฝ่า {n} ชั้น · {t}',
    climbNotYet: 'การเดินทางครั้งนี้ — ยังไปไม่ถึงหน้าล็อบบี้การเกิดใหม่',
    climbAid: '(มีช่วงที่ข้ามมาด้วยการฟื้นคืนชีพของการผูกพัน จึงไม่ขึ้นเป็นสถิติสูงสุด ส่วนลิฟต์ · การเทเลพอร์ตจะเริ่มนับใหม่ตรงนั้น)',
    climbBest: 'สถิติสูงสุด — {n} ชั้น · {t}', climbNoBest: 'สถิติสูงสุด — ยังไม่มีใครสลักไว้',
    climbCarved: 'การเดินทางครั้งนี้ถูกสลักบนศิลาฝ่าภพแล้ว — {n} ชั้น · {t}',
    descentNow: 'การปราบครั้งนี้ — ลงมา {n} ชั้น · {t}', descentNone: 'การปราบครั้งนี้ — ยังไม่มีเส้นทางที่เดินลงมาถึงศิลานี้ (ยิ่งเริ่มจากชั้น 1 สถิติก็ยิ่งยาว)',
    descentBest: 'สถิติสูงสุด — {n} ชั้น · {t}', descentNoBest: 'สถิติสูงสุด — ยังไม่มีใครสลักไว้',
    descentCarved: 'ถูกสลักบนศิลาปราบนรก (ชั้น {f}) แล้ว — {n} ชั้น · {t}',
    descentAid: '(มีช่วงที่ข้ามมาด้วยการฟื้นคืนชีพของการผูกพัน จึงไม่ขึ้นเป็นสถิติสูงสุด ส่วนลิฟต์ · การเทเลพอร์ตจะเริ่มนับใหม่ตรงนั้น)',
    far: 'ต้องเข้าไปใกล้ถึงจะอ่านตัวอักษรได้',
    hms: '{h} ชม. {m} นาที {s} วินาที', ms: '{m} นาที {s} วินาที', sec: '{s} วินาที',
    tpBoss: 'หน้าเจ้าแห่งชั้น', tpInst: 'อินสแตนซ์ · {name}',
  },
  en: {
    mirrorArea: 'Before the Mirror', mirrorSub: 'A place even demons step around',
    reflStrong: 'The me in the mirror is one step ahead of me.',
    ledgerBack: ['\u2026Your face again. The dirt on my boys has not even dried.', 'Changed your mind? The Ledger never forgets a name it struck out. Writing it back is not impossible, though.'],
    ledgerBackJoin: 'Put my name back in', ledgerBackNo: 'No, just passing',
    ledgerBackBye: ['Just passing\u2026 then get out before the door shuts. I\u2019ll let it slide today.', 'Fine, go. But if my boys find you outside, that\u2019s not my business.', 'All talk. Out. Next time, come with your mind made up.'],
    ledgerBackDone: ['Fine. You are back in the Ledger. The ink is darker this time.', 'Someone who walked out once finds it hard to walk out twice. Remember that.'],
    ledgerTooSoon: ['Back before a day is out? The smell of blood is still here.', 'Go sleep on it. If you still feel the same after, we will talk.'],
    tmBack: ['Back again. Had a change of heart?', 'Your badge is still in the drawer. Just a little dust on it.'],
    tmTooSoon: ['It has not been a day since you handed it back. The badge has not even cooled in the drawer.', 'Think it over for one more day. If you still feel the same, we will take you.'],
    tmBackDone: ['Welcome back. Rank starts from the bottom again, but your hands will remember.'],
    starCountQ: 'Ask him to count your stars', starFirst: 'You came. I will count the stars that went out in your hands. Floor lords or the big ones of the fields \u2014 a star is a star.',
    starNone: 'No great star has gone out in your hands yet. Bring down a floor lord or a big one of the fields first.',
    starCount: '(The abacus beads clatter across) Floor lords {fl}, big ones of the fields {fb}. {n} stars in all went out in your hands.',
    starPay: 'I said I would give something for every twelve I count. Earth mixed with starlight \u2014 {g}g of unrefined Ethyla powder.',
    starNext: '{n} more until the next twelve. Do not rush. Stars do not run away.',
    steleClimb: 'Rebirth Breakthrough Stele', steleDescent: 'Hell Conquest Stele \u00b7 Floor {f}',
    climbLocked: '(The stone is smooth. Nothing is carved while Ashgal still stands.)',
    climbNow: 'This journey \u2014 {n} floors broken \u00b7 {t}',
    climbNotYet: 'This journey \u2014 you have not yet reached the Rebirth Lobby.',
    climbAid: '(Part of this path crossed on a bond revival, so it won\u2019t count for the best record. Elevators and teleports restart the count where you land.)',
    climbBest: 'Best record \u2014 {n} floors \u00b7 {t}', climbNoBest: 'Best record \u2014 no one has carved one yet.',
    climbCarved: 'This journey is carved into the Rebirth Breakthrough Stele \u2014 {n} floors \u00b7 {t}',
    descentNow: 'This conquest \u2014 {n} floors descended \u00b7 {t}', descentNone: 'This conquest \u2014 no path has walked down to this stone yet. (The closer to Floor 1 you start, the longer the record.)',
    descentBest: 'Best record \u2014 {n} floors \u00b7 {t}', descentNoBest: 'Best record \u2014 no one has carved one yet.',
    descentCarved: 'Carved into the Hell Conquest Stele (Floor {f}) \u2014 {n} floors \u00b7 {t}',
    descentAid: '(Part of this path crossed on a bond revival, so it won\u2019t count for the best record. Elevators and teleports restart the count where you land.)',
    far: 'You need to get closer to read the carving.',
    hms: '{h}h {m}m {s}s', ms: '{m}m {s}s', sec: '{s}s',
    tpBoss: 'Before the floor lords', tpInst: 'Instance \u00b7 {name}',
  },
};
