/**
 * 308차 글자: 공속 · 휴대전화(직업 · 할 일 · 다른 세계로는 걸리지 않는 전화) · 무명의 기록관이 읽어 주는 내 기록 · 수리 기록 · 같은 기기 겹쳐 접속.
 * 할 일(퀘스트) 열두 가지의 대사는 quest308.ts 에 따로 둔다.
 */
import type { Lang } from './i18n.ts';

export interface T308 {
  /** 공속: 이름 · 초당 {n}번 · 설명 · 무기 {n} · 레벨 · 강화 · 장비 · 위조 · 다음 문턱 · 한계 */
  spdRow: string; spdPer: string; spdTip: string; spdBase: string; spdLv: string; spdEnh: string; spdAcc: string; spdForge: string; spdNext: string; spdMax: string;
  /** 새 문자 표시 (소지품 오른쪽 작은 봉투) */
  smsBadge: string;
  /** 마지막 수리: {t} 전 · {f}층 · {n}개 · {p} */
  lastFix: string; lastFixReal: string;
  /** 구인: {role} 자리는 {t} 특성이 있어야 · 합격 문자의 끝줄 · 자리 이름을 모를 때(예전 일자리) */
  needTrait: string; roleGiven: string; roleAny: string;
  /** 다른 세계로 거는 전화 · 연락처 아래 작은 세계 이름 */
  noCall: Record<'real' | 'hell' | 'heaven', string>; world: Record<'real' | 'hell' | 'heaven', string>;
  /** 직업: 지금 · 전생 · 전생 설명 · 전생에 일한 적 없음 */
  jobOn: string; jobPast: string; jobPastNote: string; jobPastNone: string;
  /** 할 일: {n}개 · 없음 · 끝낸 일 {n}개 · 그만두기 · 물음 · 예 · 아니요 · 그만뒀다 */
  todoN: string; todoNone: string; todoDone: string; todoDrop: string; todoDropAsk: string; todoDropYes: string; todoDropNo: string; todoDropped: string;
  /** 새 할 일이 적혔다 · 끝냈다 */
  todoNew: string; todoEnd: string;
  /** 할 일의 물건을 누르면 · 할 말이 있는 가게에서 '그냥 볼일' */
  qUse: string; shopJust: string;
  /** 무명의 기록관이 읽어 주는 내 쪽 */
  recTitle: string; recSay: string[]; recAfter: string[]; recHum: string; recHumNote: string; recDie: string; recDemon: string; recMob: string; recEl: string; recFb: string; recFl: string; recLast: string; recNone: string; recClose: string;
  /** 같은 기기 겹쳐 접속 */
  dupTitle: string; dupBody: string; dupHere: string; dupWait: string;
}

export const X308: Record<Lang, T308> = {
  ko: {
    spdRow: '공격속도', spdPer: ' 초당 {n}번',
    spdTip: '한손 단검을 맨몸으로 휘두를 때가 1.00입니다. 숫자가 클수록 빨리 칩니다.',
    spdBase: '무기 {n}', spdLv: '레벨 {p}', spdEnh: '강화 {p}', spdAcc: '장비 {p}', spdForge: '위조 {p}',
    spdNext: '무기를 +{n}까지 올리면 강화 몫이 {p}로 뛴다', spdMax: '아무리 빨라도 {n}까지',
    smsBadge: '새 문자',
    lastFix: '마지막 수리 — {t} 전, 지옥 {f}층에서 {n}개 ({p})', lastFixReal: '마지막 수리 — {t} 전, {n}개 ({p})',
    needTrait: '{role}: 「{t}」 특성이 있어야 지원할 수 있다.', roleGiven: '맡을 일은 {role}입니다.', roleAny: '직원',
    noCall: { real: '현실세계로 전화할 수 없다.', hell: '지옥으로 전화할 수 없다.', heaven: '천국으로 전화할 수 없다.' }, world: { real: '현실세계', hell: '지옥', heaven: '천국' },
    jobOn: '{name} {role}', jobPast: '전생직업 · {name} {role}', jobPastNote: '전생에 마지막으로 일한 곳이다. 남은 급여는 은행으로 갔고, 앞치마는 거기 두고 왔다.', jobPastNone: '전생에 일한 기억이 없다.',
    todoN: '할 일이 {n}개 있다. 하지 않아도 된다.', todoNone: '할 일이 없다. 그것도 괜찮다.', todoDone: '끝낸 일 {n}개', todoDrop: '그만두기', todoDropAsk: '이 일을 그만둘까? 하지 않아도 되는 일이었다.', todoDropYes: '그만둔다', todoDropNo: '그대로 둔다', todoDropped: '할 일 하나를 지웠다.',
    todoNew: '할 일이 적혔다 — {t}', todoEnd: '끝났다 — {t}',
    qUse: '살펴보기', shopJust: '다른 볼일이 있다',
    recTitle: '너의 쪽', recSay: ['(종이를 넘긴다) 처음부터 적었다. 빼먹은 것은 없다.', '네 쪽은 두껍다. 펼쳐 줄 테니 울지는 마라. 종이가 젖는다.', '(바스락) 여기다. 눈으로 읽어라. 소리 내어 읽으면 깨어나는 것이 있다.'], recAfter: ['읽었으면 덮어라. 다음 줄은 네가 쓴다.', '고쳐 달라는 말은 듣지 않는다. 나는 적기만 한다.', '줄이 는다고 자랑할 것은 아니다. 줄어든 적은 없다.'],
    recHum: '사람과 사람의 영혼을 쓰러뜨린 횟수', recHumNote: '모든 생을 더했다. 앞 장은 잉크가 번져 이 쪽부터 센다. 악마는 넣지 않는다. 그것은 지옥의 연극이고, 막이 내리면 다시 일어난다.', recDie: '내가 죽은 횟수', recDemon: '지금까지 쓰러뜨린 악마', recMob: '군단병', recEl: '조장', recFb: '기사', recFl: '대장', recLast: '마지막 일곱 번의 죽음', recNone: '아직 적힌 죽음이 없다.', recClose: '덮는다',
    dupTitle: '이 기기에서 이미 접속 중입니다', dupBody: '한 기기에서는 한 곳에서만 접속할 수 있습니다. 여기서 접속하면 다른 창은 멈춥니다.', dupHere: '여기서 접속하기', dupWait: '다른 창에서 접속해 이 창은 멈췄습니다.',
  },
  th: {
    spdRow: 'ความเร็วโจมตี', spdPer: ' {n} ครั้ง/วิ',
    spdTip: 'เหวี่ยงมีดมือเดียวแบบไม่มีอะไรเสริมคือ 1.00 ตัวเลขยิ่งมากยิ่งตีเร็ว',
    spdBase: 'อาวุธ {n}', spdLv: 'เลเวล {p}', spdEnh: 'ตีบวก {p}', spdAcc: 'อุปกรณ์ {p}', spdForge: 'ปลอมแปลง {p}',
    spdNext: 'ตีอาวุธถึง +{n} แล้วส่วนตีบวกจะกระโดดเป็น {p}', spdMax: 'เร็วแค่ไหนก็ไม่เกิน {n}',
    smsBadge: 'ข้อความใหม่',
    lastFix: 'ซ่อมล่าสุด — {t}ที่แล้ว นรกชั้น {f} จำนวน {n} ชิ้น ({p})', lastFixReal: 'ซ่อมล่าสุด — {t}ที่แล้ว จำนวน {n} ชิ้น ({p})',
    needTrait: '{role}: ต้องมีคุณลักษณะ “{t}” จึงสมัครได้', roleGiven: 'ตำแหน่งของคุณคือ {role}', roleAny: 'พนักงาน',
    noCall: { real: 'โทรไปโลกมนุษย์ไม่ได้', hell: 'โทรไปนรกไม่ได้', heaven: 'โทรไปสวรรค์ไม่ได้' }, world: { real: 'โลกมนุษย์', hell: 'นรก', heaven: 'สวรรค์' },
    jobOn: '{role} · {name}', jobPast: 'อาชีพชาติก่อน · {role} {name}', jobPastNote: 'ที่สุดท้ายที่ทำงานในชาติก่อน ค่าแรงที่เหลือเข้าธนาคารแล้ว ส่วนผ้ากันเปื้อนทิ้งไว้ที่นั่น', jobPastNone: 'จำไม่ได้ว่าชาติก่อนเคยทำงาน',
    todoN: 'มีสิ่งที่ต้องทำ {n} อย่าง ไม่ทำก็ได้', todoNone: 'ไม่มีอะไรต้องทำ แบบนั้นก็ดีแล้ว', todoDone: 'ทำเสร็จแล้ว {n} อย่าง', todoDrop: 'เลิกทำ', todoDropAsk: 'จะเลิกทำเรื่องนี้ไหม เดิมทีไม่ทำก็ได้อยู่แล้ว', todoDropYes: 'เลิก', todoDropNo: 'เก็บไว้', todoDropped: 'ลบสิ่งที่ต้องทำไปหนึ่งอย่าง',
    todoNew: 'จดสิ่งที่ต้องทำไว้แล้ว — {t}', todoEnd: 'เสร็จแล้ว — {t}',
    qUse: 'ดูของ', shopJust: 'มีธุระอื่น',
    recTitle: 'หน้าของเจ้า', recSay: ['(พลิกกระดาษ) ข้าจดมาตั้งแต่ต้น ไม่ตกหล่นสักบรรทัด', 'หน้าของเจ้าหนา ข้าจะเปิดให้ แต่อย่าร้องไห้ กระดาษจะเปียก', '(กรอบแกรบ) ตรงนี้ อ่านด้วยตา ถ้าอ่านออกเสียง จะมีบางอย่างตื่นขึ้น'], recAfter: ['อ่านแล้วก็ปิดเสีย บรรทัดต่อไปเจ้าเป็นคนเขียน', 'ขอให้แก้ก็ไม่ฟัง ข้ามีหน้าที่จดอย่างเดียว', 'บรรทัดเพิ่มขึ้นไม่ใช่เรื่องน่าอวด มันไม่เคยลดลงเลย'],
    recHum: 'จำนวนครั้งที่ล้มมนุษย์และวิญญาณมนุษย์', recHumNote: 'รวมทุกชาติ หน้าก่อนหมึกเลอะ จึงนับจากหน้านี้ ไม่รวมปีศาจ นั่นคือละครของนรก ม่านปิดแล้วก็ลุกขึ้นมาใหม่', recDie: 'จำนวนครั้งที่ฉันตาย', recDemon: 'ปีศาจที่ล้มมาทั้งหมด', recMob: 'ทหารกองทัพ', recEl: 'หัวหน้าหมู่', recFb: 'อัศวิน', recFl: 'แม่ทัพ', recLast: 'ความตายเจ็ดครั้งล่าสุด', recNone: 'ยังไม่มีความตายที่จดไว้', recClose: 'ปิดหน้า',
    dupTitle: 'เครื่องนี้กำลังเล่นอยู่แล้ว', dupBody: 'หนึ่งเครื่องเล่นได้ทีละหน้าต่างเท่านั้น ถ้าเล่นที่นี่ หน้าต่างอื่นจะหยุด', dupHere: 'เล่นที่นี่', dupWait: 'มีการเข้าเล่นจากหน้าต่างอื่น หน้าต่างนี้จึงหยุดไว้',
  },
  en: {
    spdRow: 'Attack speed', spdPer: ' {n}/s',
    spdTip: 'Swinging a plain one-handed dagger is 1.00. The higher the number, the faster you strike.',
    spdBase: 'Weapon {n}', spdLv: 'Level {p}', spdEnh: 'Dusting {p}', spdAcc: 'Gear {p}', spdForge: 'Forgery {p}',
    spdNext: 'Raise the weapon to +{n} and the dusting share jumps to {p}', spdMax: 'Never faster than {n}',
    smsBadge: 'New message',
    lastFix: 'Last repair — {t} ago, {n} pieces on hell floor {f} ({p})', lastFixReal: 'Last repair — {t} ago, {n} pieces ({p})',
    needTrait: '{role}: you need the “{t}” trait to apply.', roleGiven: 'Your position: {role}.', roleAny: 'staff',
    noCall: { real: 'You can’t call the living world.', hell: 'You can’t call hell.', heaven: 'You can’t call heaven.' }, world: { real: 'Living world', hell: 'Hell', heaven: 'Heaven' },
    jobOn: '{role} · {name}', jobPast: 'Past-life job · {role}, {name}', jobPastNote: 'The last place you worked in your past life. The unpaid wages went to the bank; the apron stayed there.', jobPastNone: 'You don’t remember working in your past life.',
    todoN: 'Things to do: {n}. You don’t have to do them.', todoNone: 'Nothing to do. That’s fine too.', todoDone: 'Finished: {n}', todoDrop: 'Give it up', todoDropAsk: 'Give this up? You never had to do it.', todoDropYes: 'Give up', todoDropNo: 'Keep it', todoDropped: 'One thing fewer to do.',
    todoNew: 'Noted — {t}', todoEnd: 'Done — {t}',
    qUse: 'Look at it', shopJust: 'I’m here for something else',
    recTitle: 'Your page', recSay: ['(turns the paper) I wrote it from the start. Nothing is missing.', 'Your page is a thick one. I’ll open it, but don’t cry. Paper gets wet.', '(rustle) Here. Read it with your eyes. Things wake up when it’s read aloud.'], recAfter: ['Close it when you’re done. The next line is yours to write.', 'I don’t take corrections. I only write.', 'More lines are nothing to boast about. They have never once gone down.'],
    recHum: 'People and human souls you struck down', recHumNote: 'All lives added together. The earlier pages are smeared, so the count starts on this one. Demons are not included. That is hell’s theatre; when the curtain falls they get up again.', recDie: 'Times you died', recDemon: 'Demons you have brought down', recMob: 'Legionnaires', recEl: 'Squad leaders', recFb: 'Knights', recFl: 'Captains', recLast: 'Your last seven deaths', recNone: 'No death has been written yet.', recClose: 'Close the page',
    dupTitle: 'Already playing on this device', dupBody: 'Only one window can play at a time on one device. If you play here, the other window stops.', dupHere: 'Play here', dupWait: 'The game was opened in another window, so this one has stopped.',
  },
};
