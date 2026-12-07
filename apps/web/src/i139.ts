// 139차 글자: 마리오네트 · 길들인 짐승(시간 제한 없음) · 천국 번지 점프 · 천국 음식과 술
import type { Lang } from './i18n.ts';

interface Tx139 {
  /** 길들인 짐승 · 마리오네트 이름 밑 한 줄 (남은 시간을 지웠다) */
  petSub: string;
  marionSub: string;
  /** {m} 짐승 이름 */
  tameOk: string;
  /** 천국 하늘(구름 끝 너머)을 눌렀을 때 */
  skyAsk: string;
  skyJump: string;
  skyStay: string;
  /** 떨어지는 나를 안고 올라왔다 (지문) */
  catchYw: string;
  catchNoeul: string;
  /** {name} — 이름이 없으면 Anon */
  scoldYw: string;
  scoldYwAnon: string;
  scoldNoeul: string;
  /** 하루 안에 또 뛰어내리려 하면 */
  stopYw: string;
  stopYwAnon: string;
  stopNoeul: string;
  /** 천국 음식 — 먹고 난 한 줄 ({food}) · 예전 '맛뿐이다'는 임시 체력이 생기면서 맞지 않게 됐다 */
  ate: string;
  /** 너무 큰 행복 (내 머리 위 한마디) */
  joy: string[];
  /** 천국의 술 — 가게 앞 천사 · 수레가 함께 권하는 것 */
  drinks: string[];
  /** 술을 마신 뒤 ({food}) */
  drank: string;
  /** 취한 동안 내 머리 위 */
  tipsy: string[];
  /** 술 냄새를 맡고 몰려든 이들 */
  tipsyCome: string[];
  /** 취기가 가실 때 */
  sober: string;
  /** 임시 체력 칸 설명 (HUD 금빛 숫자에 마우스) */
  joyTip: string;
}

export const X139: Record<Lang, Tx139> = {
  ko: {
    petSub: '곁을 지키는 짐승',
    marionSub: '나 대신 맞아 주는 인형',
    tameOk: '{m}이(가) 고개를 숙였다. 이제 곁에서 함께 싸운다.',
    skyAsk: '(구름 끝 너머로 아득한 하늘이 펼쳐져 있다. 바람이 아래에서 불어 올라온다.)',
    skyJump: '번지 점프',
    skyStay: '그만두기',
    catchYw: '-황색날개가 추락하는 나를 안고 천국의 지상으로 올라왔다-',
    catchNoeul: '-노을이 추락하는 나를 안고 천국의 지상으로 올라왔다-',
    scoldYw: '{name}님. 왜 자살을 하려고 하세요? 천국에서 자살은 없어요. 이러시면 저는 큰 징계를 받아요. 장난치시면 안 돼요.',
    scoldYwAnon: '왜 자살을 하려고 하세요? 천국에서 자살은 없어요. 이러시면 저는 큰 징계를 받아요. 장난치시면 안 돼요.',
    scoldNoeul: '미쳤군? 죽고 싶어? 이미 죽었는데 죽어서 뭐하려고? 지옥으로 영영 보내줄까?',
    stopYw: '{name}님. 장난은 그만하세요.',
    stopYwAnon: '장난은 그만하세요.',
    stopNoeul: '정지. 또 뛰어내리면 베겠다.',
    ate: '{food}. 한 입에 온몸이 환해진다. 배는 그대로인데 마음이 넘친다.',
    joy: ['…맛있어서 눈물이 난다.', '이게… 행복이라는 건가?!', '입안에서 종이 울린다.', '방금 날개가 돋을 뻔했다.', '세상에. 세상에. 세상에.', '(혀끝에서 무지개가 터졌다)', '웃음이 멈추지 않는다.', '한 입 더… 아니, 열 입 더.', '심장이 구름처럼 부푼다.', '(저도 모르게 발끝으로 선다)'],
    drinks: ['넥타르 한 잔', '구름 막걸리', '은하 샴페인'],
    drank: '{food}. 목을 타고 내려가는 건 술인지 햇빛인지. 볼이 달아오른다.',
    tipsy: ['딸꾹.', '구름이 두 개로 보인다…', '다들 왜 이렇게 예뻐…?', '(볼이 발그레하다)', '하늘이 빙글빙글 돈다.', '딸꾹. 미안. 딸꾹.'],
    tipsyCome: ['어머, 좋은 냄새.', '혼자 마셨어? 섭섭하게.', '한 잔 더 하러 갈래?', '얼굴 빨개졌다! 귀여워.', '오늘 밤은 집에 안 보내 줄 거야.'],
    sober: '취기가 가셨다. 몰려들었던 이들이 하나둘 흩어진다.',
    joyTip: '천국에서 먹고 마셔 쌓인 임시 체력 · 맞으면 먼저 닳는다',
  },
  th: {
    petSub: 'สัตว์ที่คอยอยู่ข้างกาย',
    marionSub: 'หุ่นที่รับแทนฉัน',
    tameOk: '{m} ก้มหัวลงแล้ว จากนี้จะสู้อยู่ข้าง ๆ',
    skyAsk: '(ท้องฟ้ากว้างไกลแผ่ออกไปพ้นขอบเมฆ ลมพัดขึ้นมาจากเบื้องล่าง)',
    skyJump: 'บันจี้จัมป์',
    skyStay: 'ไม่ล่ะ',
    catchYw: '-ปีกเหลืองโอบรับฉันที่กำลังร่วงหล่น แล้วพากลับขึ้นมาบนผืนดินสวรรค์-',
    catchNoeul: '-โนอึลโอบรับฉันที่กำลังร่วงหล่น แล้วพากลับขึ้นมาบนผืนดินสวรรค์-',
    scoldYw: 'คุณ {name} คะ ทำไมถึงจะฆ่าตัวตายล่ะคะ บนสวรรค์ไม่มีการฆ่าตัวตายนะคะ ถ้าทำแบบนี้ฉันจะโดนลงโทษหนักเลย อย่าเล่นแบบนี้นะคะ',
    scoldYwAnon: 'ทำไมถึงจะฆ่าตัวตายล่ะคะ บนสวรรค์ไม่มีการฆ่าตัวตายนะคะ ถ้าทำแบบนี้ฉันจะโดนลงโทษหนักเลย อย่าเล่นแบบนี้นะคะ',
    scoldNoeul: 'บ้าไปแล้วหรือ? อยากตายนักหรือ? ตายไปแล้วยังจะตายอีกเพื่ออะไร? อยากให้ข้าส่งเจ้าลงนรกไปตลอดกาลไหม?',
    stopYw: 'คุณ {name} คะ เลิกเล่นได้แล้วค่ะ',
    stopYwAnon: 'เลิกเล่นได้แล้วค่ะ',
    stopNoeul: 'หยุด กระโดดอีกครั้ง ข้าฟันแน่',
    ate: '{food} กินคำเดียวทั้งตัวก็สว่างไสว ท้องยังเหมือนเดิม แต่หัวใจล้นปรี่',
    joy: ['…อร่อยจนน้ำตาไหล', 'นี่หรือ… ความสุข?!', 'มีระฆังดังในปาก', 'เมื่อกี้ปีกเกือบงอกออกมาแล้ว', 'โอ้โห โอ้โห โอ้โห', '(สายรุ้งระเบิดที่ปลายลิ้น)', 'หยุดหัวเราะไม่ได้เลย', 'อีกคำ… ไม่สิ อีกสิบคำ', 'หัวใจพองโตเหมือนก้อนเมฆ', '(เขย่งปลายเท้าโดยไม่รู้ตัว)'],
    drinks: ['น้ำทิพย์หนึ่งแก้ว', 'มักกอลลีเมฆ', 'แชมเปญทางช้างเผือก'],
    drank: '{food} สิ่งที่ไหลลงคอนี่เหล้าหรือแสงแดดกันแน่ แก้มร้อนผ่าวขึ้นมา',
    tipsy: ['อึก', 'เห็นเมฆเป็นสองก้อน…', 'ทำไมทุกคนสวยจัง…?', '(แก้มแดงระเรื่อ)', 'ฟ้าหมุนติ้ว ๆ', 'อึก ขอโทษ อึก'],
    tipsyCome: ['ว้าย กลิ่นหอมจัง', 'ดื่มคนเดียวเหรอ? น้อยใจนะ', 'ไปดื่มอีกแก้วกันไหม?', 'หน้าแดงแล้ว! น่ารักจัง', 'คืนนี้ไม่ปล่อยกลับบ้านหรอกนะ'],
    sober: 'สร่างเมาแล้ว คนที่รุมล้อมก็ค่อย ๆ แยกย้ายกันไป',
    joyTip: 'พลังชีวิตชั่วคราวที่สะสมจากการกินดื่มบนสวรรค์ · ถูกตีจะลดก่อน',
  },
  en: {
    petSub: 'A beast that guards your side',
    marionSub: 'A doll that takes the blows for you',
    tameOk: '{m} lowers its head. From now on it fights at your side.',
    skyAsk: '(Beyond the edge of the clouds, the sky opens out forever. Wind rises up from below.)',
    skyJump: 'Bungee jump',
    skyStay: 'Step back',
    catchYw: '-Yellow Wing caught me as I fell and carried me back up to the ground of heaven-',
    catchNoeul: '-Noeul caught me as I fell and carried me back up to the ground of heaven-',
    scoldYw: "{name}. Why are you trying to kill yourself? There's no suicide in heaven. If you do this, I'll be severely disciplined. Please don't play around like this.",
    scoldYwAnon: "Why are you trying to kill yourself? There's no suicide in heaven. If you do this, I'll be severely disciplined. Please don't play around like this.",
    scoldNoeul: "Have you lost your mind? You want to die? You're already dead — what would dying again get you? Shall I send you to hell for good?",
    stopYw: '{name}. Please stop playing around.',
    stopYwAnon: 'Please stop playing around.',
    stopNoeul: "Halt. Jump again and I'll cut you down.",
    ate: '{food}. One bite and your whole body lights up. Your stomach is the same, but your heart overflows.',
    joy: ['…so good it brings tears.', 'Is this… what happiness is?!', 'A bell is ringing in my mouth.', 'I almost sprouted wings just now.', 'Oh my. Oh my. Oh my.', '(A rainbow bursts on the tip of the tongue)', "I can't stop smiling.", 'One more bite… no, ten more.', 'My heart is swelling like a cloud.', '(Rising onto tiptoes without meaning to)'],
    drinks: ['A cup of nectar', 'Cloud makgeolli', 'Galaxy champagne'],
    drank: "{food}. Is that wine going down your throat, or sunlight? Your cheeks start to burn.",
    tipsy: ['Hic.', 'I see two of every cloud…', 'Why is everyone so pretty…?', '(Cheeks flushed pink)', 'The sky is spinning.', 'Hic. Sorry. Hic.'],
    tipsyCome: ['Ooh, you smell nice.', 'Drinking alone? How mean.', 'Want to go have another?', "You've gone red! Cute.", "I'm not letting you go home tonight."],
    sober: 'The tipsiness fades. The crowd around you drifts away one by one.',
    joyTip: 'Temporary HP built up by eating and drinking in heaven · it goes first when you are hit',
  },
};
