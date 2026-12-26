/**
 * 299차 퇴직금 — 한곳에서 그 나라의 법이 정한 만큼 일하고 그만두거나 해고당하면 사장에게 한 번 요구할 수 있다.
 * - 근속은 윤회력으로 센다 (윤회력 하루 = 현실 두 시간). 나라마다 필요한 근속 · 계산이 다르다 — 실제 법 그대로 (190차 원칙: 불공평해도 그대로 보여 준다)
 *     방콕   노동자보호법 118조: 120일부터 30일치 · 1년 90일치 · 3년 180 · 6년 240 · 10년 300 · 20년 400
 *     서울   근로자퇴직급여 보장법: 1년부터, 1년에 30일치
 *     홍콩   고용조례 遣散費: 24개월부터, 1년에 월급의 3분의 2 (20일치)
 *     파리   노동법전 L1234-9: 8개월부터, 1년에 월급의 4분의 1 (10년 넘는 몫은 3분의 1)
 *     두바이 노동법 51조: 1년부터, 1년에 21일치 (5년 넘는 몫은 30일치 · 2년치 임금까지)
 *     바바오요 노동법 185조: 1년부터, 꽉 채운 1년마다 월급의 25% (사장이 이유 없이 내보낼 때의 석 달치 보상(188조)은 넣지 않았다 — 게임의 해고는 안 나와서 잘린 것)
 *     뉴욕   법에 없다 — 1년 일했으면 말은 꺼내 볼 수 있다 (관행으로 1년에 1주치 · 줄 확률도 낮다)
 * - 하루치 = 시급 × 8. 드문드문 나왔으면 그만큼 깎인다 (윤회력 사흘에 한 번 꼴로 하루를 채웠으면 온전히)
 * - 줄 확률 50% (뉴욕 20%). 주더라도 곱게 주지 않는다 — 순순히 주는 사장은 열에 하나가 안 된다
 * - 거절하면 사장 머리 위에 칼 — 칠지, 그냥 나갈지 그 자리에서 한 번뿐. 사장을 쓰러뜨리면 가게 안 모두에게 칼이 뜬다:
 *     본 사람을 모두 쓰러뜨리면 악업만 오르고 대식자는 오지 않는다 · 하나라도 남겨 두면 대식자가 온다
 */
import type { Lang } from './i18n.ts';

export interface SevLaw { min: number; days: (t: number) => number; p: number; law: boolean }
const yr = (t: number) => t / 365;
export const SEV_LAW: Record<string, SevLaw> = {
  bkk: { min: 120, days: (t) => (t < 365 ? 30 : t < 1095 ? 90 : t < 2190 ? 180 : t < 3650 ? 240 : t < 7300 ? 300 : 400), p: 0.5, law: true },
  seoul: { min: 365, days: (t) => 30 * yr(t), p: 0.5, law: true },
  hk: { min: 730, days: (t) => 20 * yr(t), p: 0.5, law: true },
  paris: { min: 243, days: (t) => 7.5 * Math.min(10, yr(t)) + 10 * Math.max(0, yr(t) - 10), p: 0.5, law: true },
  dubai: { min: 365, days: (t) => Math.min(730, 21 * Math.min(5, yr(t)) + 30 * Math.max(0, yr(t) - 5)), p: 0.5, law: true },
  baba: { min: 365, days: (t) => 7.5 * Math.floor(yr(t)), p: 0.5, law: true }, // 311차 에콰도르 노동법 185조(desahucio): 꽉 채운 1년마다 월급의 25% — 315차: 1년이 안 되는 몫은 세지 않는다
  nyc: { min: 365, days: (t) => 7 * yr(t), p: 0.2, law: false },
};
export const sevLaw = (city: string) => SEV_LAW[city] ?? SEV_LAW.bkk;
/** 순순히 주는 사장 (주는 사장 가운데) */
export const SEV_KIND = 0.08;
/** 퇴직금 (바트 — 시급도 바트). tenure = 윤회력 근속 일 · shifts = 채운 근무 수 */
export function sevPay(city: string, wage: number, tenure: number, shifts: number): number {
  const L = sevLaw(city);
  if (tenure < L.min) return 0;
  const attend = Math.min(1, Math.max(0.15, shifts / (tenure / 3)));
  return Math.round(wage * 8 * L.days(tenure) * attend);
}

interface M299 {
  quitOpt: string; tenure: string; tenureOk: string; tenureNo: string; tenureNyc: string;
  ask: string; leave: string; say: string[];
  yes: string[]; kind: string[]; no: string[]; noQuit: string[]; noFired: string[]; noNyc: string[]; early: string[];
  paid: string; mark: string; taunt: string[]; fight: string[]; riot: string; crew: string[]; crewRun: string[]; silent: string; told: string; toldOut: string; pleaOpt: string; crewSub: string; crewName: string;
}
export const X299: Record<Lang, M299> = {
  ko: {
    quitOpt: '일 그만두기', tenure: '여기서 일한 지 {d}일.', tenureOk: '퇴직금을 요구할 수 있다. 법대로면 {n}쯤이다.', tenureNo: '이 나라에서는 {m}일부터 퇴직금을 요구할 수 있다.', tenureNyc: '이 도시에는 퇴직금 법이 없다. 그래도 말은 꺼내 볼 수 있다. 관행대로면 {n}쯤이다.',
    ask: '퇴직금을 달라고 한다', leave: '그냥 나간다',
    say: ['“퇴직금 주셔야죠.”', '“일한 만큼은 받아야겠습니다.”', '“법에 나와 있던데요. 퇴직금.”'],
    yes: ['그래, 가져가라. 어차피 다음 달엔 우리 둘 다 여기 없을지도 모르지.', '계산기 두드려 봤어? 나보다 정확하네. 일은 그렇게 안 하더니.', '이거 받고 어디 가서 우리 가게 얘기 하지 마라. 좋은 얘기도 하지 마.', '봉투에 넣어 주길 바라는 건 아니지? 손 내밀어.', '줄게. 준다고. 그 눈으로 쳐다보지 마. 밥맛 떨어져.', '너한테 주는 게 아니야. 법한테 주는 거지. 착각하지 마.', '동전도 섞었다. 세어 보고 가. 나중에 딴소리 말고.', '내가 너 뽑은 날 점쟁이가 그러더라. 돈 나갈 사람이라고. 용하네.', '이 돈이면 새 냉장고를 샀을 텐데. 냉장고는 적어도 말대꾸는 안 하지.', '받아. 그리고 우리 길에서 만나면 서로 모르는 거다.', '퇴직금이라는 말, 네 입에서 나오니까 되게 비싸게 들린다. 옜다.', '세상 참 좋아졌다. 접시 닦던 애가 법 얘기를 하고.'],
    kind: ['그동안 고생했다. 계산은 어젯밤에 해 놨어. 한 푼도 안 뺐다.', '안 그래도 주려고 했다. 네가 먼저 말하게 해서 미안하다.', '여기. 그리고 배고프면 들러. 일하러 말고, 밥 먹으러.'],
    no: ['퇴직금? 여기가 관공서야? 문은 저쪽이다.', '네가 먹은 점심값부터 계산해 볼까? 네가 나한테 줘야 할걸.', '줄 돈은 있는데, 너한테 줄 돈은 없네.', '계약서 읽어 봤어? 아, 없지. 그럼 약속도 없는 거야.', '신고해. 접수 번호 받는 데만 석 달 걸린다. 그때까지 굶어 봐.', '일한 만큼 줬잖아. 그걸 월급이라고 부르는 거야.', '너 말고도 할 사람 줄 서 있어. 그 사람들은 그런 단어를 몰라.', '가족 같은 사이에 돈 얘기를 하네. 서운하다, 진짜.', '이 가게가 돈이 있어 보여? 내 차는 보지 마. 리스야.', '좋은 경험 했잖아. 경험은 돈 주고도 못 사. 그러니까 내가 받아야지.', '웃기는 놈이네. 얘들아, 얘 좀 봐라. 퇴직금 달란다.', '없어. 있어도 없어.'],
    noQuit: ['제 발로 나가면서 돈까지 달라고? 욕심이 귀엽다.', '그만두는 건 너야. 내가 왜 내 지갑을 그만두게 해?', '나간다는 사람한테 주는 건 선물이지. 오늘 네 생일이야?'],
    noFired: ['잘린 놈이 무슨 퇴직금이야. 잘린 걸 고맙게 생각해.', '안 나와서 자른 거잖아. 안 나온 값을 달라는 거야?', '너 자르느라 내가 받은 스트레스는 누가 갚아 주는데?'],
    noNyc: ['여긴 뉴욕이야. 그런 법은 유럽 가서 찾아.', '임의 고용. 들어 봤지? 아무 때나 자르고, 아무것도 안 준다는 뜻이야.'],
    early: ['얼마나 일했다고 퇴직금이야. {m}일은 채우고 와서 말해.', '날짜 셀 줄 몰라? {m}일이야. 넌 {d}일이고.'],
    paid: '퇴직금 {n}을 받았다', mark: '사장이 퇴직금을 주지 않는다 — 기회는 지금 한 번뿐이다',
    taunt: ['칠 거면 치고, 아니면 나가. 장사해야 돼.', '왜, 억울해? 억울한 사람은 많아.', '문 저쪽이라고 했다.', '퇴직금은 하늘나라 가서 받아.', '아직도 서 있어? 서 있는 값은 안 받을게.', '주먹 쥔 거 봤다. 쥐기만 하고 가던데, 다들.'],
    fight: ['그래, 퇴직금은 이걸로 주마.', '잘됐다. 의료비는 네 거다.', '드디어 일 같은 일을 하네.', '손댄 건 너야. 다들 봤지?'],
    riot: '가게 안의 모두가 보았다 — 남겨 두면 대식자를 부를 것이다', crew: ['사장님!', '저 사람 미쳤어!', '문 막아! 못 나가게 해!', '누가 좀 불러! 빨리!', '내가 봤어. 얼굴도 봤어.', '이 손님 돈도 안 내고 저러네!', '너 이제 끝났다.'], crewRun: ['살려 주세요, 저는 밥만 먹으러 왔어요.', '아무것도 못 봤어요. 정말이에요.', '오지 마! 전화했어! 벌써 했다고!', '애가 있어요. 제발요.', '저는 여기 직원도 아니에요!'],
    silent: '본 사람이 아무도 남지 않았다. 가게가 조용하다.', told: '누군가 전화를 걸었다 — 대식자가 온다', toldOut: '살아남은 사람이 대식자를 불렀다', pleaOpt: '퇴직금을 달라고 한다', crewSub: '모든 것을 보았다', crewName: '본 사람',
  },
  th: {
    quitOpt: 'ลาออก', tenure: 'ทำงานที่นี่มา {d} วัน', tenureOk: 'เรียกเงินชดเชยได้ ตามกฎหมายราว ๆ {n}', tenureNo: 'ประเทศนี้ต้องทำครบ {m} วันถึงจะเรียกเงินชดเชยได้', tenureNyc: 'เมืองนี้ไม่มีกฎหมายเงินชดเชย แต่ลองเอ่ยปากดูได้ ตามธรรมเนียมราว ๆ {n}',
    ask: 'ขอเงินชดเชย', leave: 'เดินออกไปเฉย ๆ',
    say: ['“เงินชดเชยล่ะครับ”', '“ทำไปเท่าไร ก็ควรได้เท่านั้น”', '“กฎหมายเขียนไว้นะ เงินชดเชยน่ะ”'],
    yes: ['เอ้า เอาไป เดือนหน้าเราสองคนอาจไม่ได้อยู่ตรงนี้แล้วก็ได้', 'กดเครื่องคิดเลขมาแล้วสิ แม่นกว่าฉันอีก ตอนทำงานไม่เห็นเป็นแบบนี้', 'รับแล้วอย่าไปพูดถึงร้านนี้ที่ไหน เรื่องดีก็ไม่ต้องพูด', 'ไม่ได้หวังให้ใส่ซองหรอกนะ ยื่นมือมา', 'ให้ ให้แล้ว อย่ามองด้วยสายตาแบบนั้น กินข้าวไม่ลง', 'ไม่ได้ให้แก ให้กฎหมาย อย่าเข้าใจผิด', 'มีเหรียญปนด้วย นับให้ครบก่อนไป อย่ามาบ่นทีหลัง', 'วันที่รับแกเข้าทำงาน หมอดูบอกว่าเป็นคนที่จะทำให้เสียเงิน แม่นจริง', 'เงินก้อนนี้ซื้อตู้เย็นใหม่ได้เลย ตู้เย็นอย่างน้อยก็ไม่เถียง', 'รับไป แล้วถ้าเจอกันกลางถนน เราไม่รู้จักกัน', 'คำว่าเงินชดเชยพอออกจากปากแกแล้วฟังดูแพงจัง เอ้า', 'โลกเจริญขึ้นเยอะ เด็กล้างจานพูดเรื่องกฎหมายได้แล้ว'],
    kind: ['ที่ผ่านมาเหนื่อยหน่อยนะ คิดไว้ให้ตั้งแต่เมื่อคืนแล้ว ไม่ได้หักสักบาท', 'ตั้งใจจะให้อยู่แล้ว ขอโทษที่ต้องให้พูดก่อน', 'นี่ แล้วถ้าหิวก็แวะมา ไม่ต้องมาทำงาน มากินข้าว'],
    no: ['เงินชดเชยเหรอ ที่นี่ไม่ใช่ราชการ ประตูอยู่ทางโน้น', 'งั้นมาคิดค่าข้าวเที่ยงที่แกกินก่อนไหม แกน่าจะต้องจ่ายฉันนะ', 'เงินน่ะมี แต่เงินให้แกไม่มี', 'อ่านสัญญาหรือยัง อ๋อ ไม่มีสัญญา งั้นก็ไม่มีคำสัญญา', 'ไปฟ้องสิ แค่รับบัตรคิวก็สามเดือนแล้ว อดข้าวรอไปก่อน', 'ทำเท่าไรก็จ่ายไปเท่านั้นแล้ว เขาเรียกว่าเงินเดือน', 'คนอยากทำแทนแกต่อแถวอยู่ พวกนั้นไม่รู้จักคำนี้', 'อยู่กันเหมือนครอบครัว ยังจะพูดเรื่องเงิน น้อยใจนะเนี่ย', 'ร้านนี้ดูมีเงินเหรอ อย่าไปมองรถฉัน นั่นผ่อนอยู่', 'ได้ประสบการณ์ดี ๆ ไปแล้วไง ประสบการณ์หาซื้อไม่ได้ ฉันสิต้องเก็บเงิน', 'ตลกดี พวกเรามาดูนี่ มันขอเงินชดเชย', 'ไม่มี ถึงมีก็ไม่มี'],
    noQuit: ['เดินออกเองแล้วยังจะเอาเงินอีก โลภน่ารักดี', 'คนลาออกคือแก ทำไมกระเป๋าเงินฉันต้องลาออกตามด้วย', 'ให้เงินคนที่จะไป เขาเรียกของขวัญ วันนี้วันเกิดเหรอ'],
    noFired: ['โดนไล่ออกแล้วจะเอาเงินชดเชยอะไร ขอบคุณที่แค่ไล่ออกเถอะ', 'ไล่ออกเพราะไม่มาทำงานไง จะเก็บค่าที่ไม่มาด้วยเหรอ', 'แล้วความเครียดที่ฉันต้องไล่แกออก ใครจะชดใช้'],
    noNyc: ['ที่นี่นิวยอร์ก กฎหมายแบบนั้นไปหาที่ยุโรป', 'จ้างตามใจ เคยได้ยินไหม แปลว่าไล่เมื่อไรก็ได้ แล้วไม่ต้องให้อะไรเลย'],
    early: ['ทำมาแค่ไหนกันเชียว ครบ {m} วันก่อนค่อยมาพูด', 'นับวันไม่เป็นเหรอ {m} วัน แกเพิ่ง {d} วัน'],
    paid: 'ได้รับเงินชดเชย {n}', mark: 'เจ้าของร้านไม่ยอมจ่ายเงินชดเชย — มีโอกาสแค่ตอนนี้ครั้งเดียว',
    taunt: ['จะต่อยก็ต่อย ไม่ต่อยก็ออกไป ฉันต้องขายของ', 'อะไร แค้นเหรอ คนแค้นมีเยอะแยะ', 'บอกแล้วว่าประตูอยู่ทางโน้น', 'เงินชดเชยไปรับบนสวรรค์นะ', 'ยังยืนอยู่อีก ค่ายืนไม่คิดให้ก็แล้วกัน', 'เห็นกำหมัดอยู่นะ ใคร ๆ ก็แค่กำแล้วก็ไป'],
    fight: ['ได้ เงินชดเชยจ่ายด้วยอันนี้ละกัน', 'ดีเลย ค่าหมอแกออกเองนะ', 'ในที่สุดก็ทำอะไรที่ดูเหมือนทำงาน', 'แกลงมือก่อนนะ ทุกคนเห็นใช่ไหม'],
    riot: 'ทุกคนในร้านเห็นหมดแล้ว — ถ้าปล่อยไว้จะมีคนเรียกผู้กลืนกิน', crew: ['เถ้าแก่!', 'คนนั้นบ้าไปแล้ว!', 'ปิดประตู! อย่าให้มันออกไป!', 'ใครก็ได้เรียกหน่อย! เร็ว!', 'ฉันเห็นนะ เห็นหน้าด้วย', 'ลูกค้าคนนี้ไม่จ่ายเงินแล้วยังทำแบบนี้อีก!', 'แกจบแล้ว'], crewRun: ['ช่วยด้วย ฉันแค่มากินข้าว', 'ไม่เห็นอะไรเลย จริง ๆ นะ', 'อย่าเข้ามา! โทรไปแล้ว! โทรไปแล้วจริง ๆ!', 'ฉันมีลูกนะ ขอร้องล่ะ', 'ฉันไม่ใช่พนักงานที่นี่ด้วยซ้ำ!'],
    silent: 'ไม่เหลือใครที่เห็นเหตุการณ์ ร้านเงียบสนิท', told: 'มีคนโทรออกไป — ผู้กลืนกินกำลังมา', toldOut: 'คนที่รอดเรียกผู้กลืนกินมาแล้ว', pleaOpt: 'ขอเงินชดเชย', crewSub: 'เห็นทุกอย่าง', crewName: 'ผู้เห็นเหตุการณ์',
  },
  en: {
    quitOpt: 'Quit this job', tenure: 'You have worked here {d} days.', tenureOk: 'You can ask for severance. By law it comes to about {n}.', tenureNo: 'In this country you can ask for severance from day {m}.', tenureNyc: 'This city has no severance law. You can still bring it up. By custom it would be about {n}.',
    ask: 'Ask for severance pay', leave: 'Just leave',
    say: ['“About my severance.”', '“I want what I worked for.”', '“It is in the law, you know. Severance.”'],
    yes: ['Fine, take it. Next month neither of us may be here anyway.', 'You used a calculator? More accurate than mine. You never worked like that.', "Take it and don't talk about this place anywhere. Not even the good parts.", "You weren't expecting an envelope, were you? Hold out your hand.", "I'll pay. I said I'll pay. Stop looking at me like that, I'm losing my appetite.", "I'm not giving this to you. I'm giving it to the law. Don't get confused.", "There are coins in there. Count it now, not later.", 'The day I hired you a fortune teller said you would cost me money. She was good.', "This would have bought a new fridge. A fridge at least doesn't talk back.", "Take it. And if we meet on the street, we've never met.", 'The word severance sounds expensive in your mouth. Here.', 'What a world. The dishwasher is quoting law at me.'],
    kind: ["You worked hard. I did the sums last night. I didn't take a cent off.", "I was going to give it to you. I'm sorry you had to ask first.", 'Here. And drop by when you are hungry. Not to work. To eat.'],
    no: ['Severance? Is this a government office? The door is that way.', 'Shall we add up the lunches you ate? I think you owe me.', "I have money. I don't have money for you.", "Did you read the contract? Oh, there isn't one. Then there's no promise either.", 'Go ahead, file a complaint. Three months just for a ticket number. Try not eating until then.', "I paid you for what you worked. That's called wages.", "There's a line of people who want your job. They don't know that word.", "We're like family and you talk about money. That hurts, really.", "Does this place look rich? Don't look at my car. It's leased.", "You got good experience. You can't buy that. So really, you should pay me.", 'This one is funny. Hey, everyone, look. Wants severance.', "Don't have it. If I had it, I still wouldn't have it."],
    noQuit: ['You walk out on your own and want money too? Cute.', "You're the one quitting. Why should my wallet quit with you?", "Paying someone who leaves is called a gift. Is it your birthday?"],
    noFired: ['Fired people get severance now? Be grateful I only fired you.', "I fired you because you didn't show up. You want to be paid for that?", 'And who pays me for the stress of firing you?'],
    noNyc: ['This is New York. Go find that law in Europe.', 'At-will employment. Heard of it? It means any time, for any reason, with nothing.'],
    early: ["You've barely started. Come back after {m} days.", "Can't you count? It's {m} days. You have {d}."],
    paid: 'You received {n} in severance', mark: 'The boss refuses to pay severance — you get this one chance',
    taunt: ["Hit me or get out. I've got a business to run.", 'What, it feels unfair? Lots of people feel that.', 'I said the door is that way.', 'Collect your severance in heaven.', "Still standing there? I won't charge you for standing.", 'I saw that fist. They all make a fist and then they leave.'],
    fight: ["Fine. Here's your severance.", 'Good. The hospital bill is yours.', 'Finally, something that looks like work.', 'You touched me first. Everyone saw that, right?'],
    riot: 'Everyone in the shop saw it — leave them and they will call an Eater', crew: ['Boss!', "That one's lost it!", "Block the door! Don't let them out!", 'Somebody call! Hurry!', 'I saw it. I saw the face too.', "This customer hasn't even paid!", "You're finished."], crewRun: ['Please, I only came to eat.', "I didn't see anything. Honestly.", 'Stay back! I called! I already called!', 'I have a kid. Please.', "I don't even work here!"],
    silent: 'Nobody who saw it is left. The shop is quiet.', told: 'Someone made a call — an Eater is coming', toldOut: 'A survivor called an Eater', pleaOpt: 'Ask for severance pay', crewSub: 'Saw everything', crewName: 'Witness',
  },
};
