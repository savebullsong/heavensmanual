/** 317차 글: 위험한 땅(가시밭 · 화염길 · 용암길 · 물가)에서 손을 놓고 있다가 저절로 빠져나올 때의 혼잣말 */
import type { Lang } from './i18n.ts';

export interface X317T { fire: string[]; lava: string[]; thorn: string[]; hot: string[]; cold: string[] }
export const X317: Record<Lang, X317T> = {
  ko: {
    fire: [
      '앗, 뜨거워! 밑창이 녹는다.', '너무 뜨겁다. 여기 더 있다간 구이가 되겠어.', '못 견디겠다. 일단 나가자.', '고기 익는 냄새가 나는데… 나였네.', '누가 불 좀 꺼 줘. 아, 여긴 지옥이지.',
      '멋있게 버텨 보려고 했는데 안 되겠다.', '뜨거운 건 국물로 충분해.', '머리카락 탄다, 머리카락!', '딴생각하다 통구이 될 뻔했네.', '불구경은 멀리서 하는 거랬지.', '옷자락에 붙었다. 털어, 털어!', '땀이 나자마자 말라 버려.',
      '눈썹 아직 붙어 있나?', '여기 서 있던 내가 바보지.',
    ],
    lava: [
      '이건 뜨거운 정도가 아니야!', '발이 녹는다. 발가락부터 세어 보자.', '땅이 나를 삼키려고 해.', '조금만 더 있었으면 발목이 없어졌겠다.', '굳은 데만 밟으라고 누가 말 좀 해 주지.', '용암은 멀리서 볼 때나 예쁘지.', '살이 아니라 뼈가 뜨거워.',
      '이래서 다들 돌아서 다니는구나.', '숨만 쉬어도 목구멍이 덴다. 나가자.', '용암이랑 오기 싸움을 왜 했지.', '뛰어! 생각은 나가서 하고.', '신발이 바닥에 눌어붙었어.', '못 버텨, 못 버텨, 못 버텨!', '방금 땅이 끓었다. 분명히 봤어.',
    ],
    thorn: [
      '아야, 따가워. 누가 여기다 이런 걸 심었어.', '다리가 온통 긁혔네.', '가시가 양말 속까지 들어왔어.', '이건 따끔한 게 아니라 뜯기는 거잖아.', '더는 못 참겠다. 비켜서자.', '이 덤불, 나를 놔줄 생각이 없네.', '신발에 피가 고인다. 찝찝해.',
      '움직이면 따갑고, 서 있으면 더 따갑고.', '싸우느라 몰랐는데, 여기 가시밭이었어?', '장미면 향기라도 나지.', '바지 또 찢어졌다.', '가만히 있었더니 덤불이 나를 울타리로 아네.', '하나 빼면 두 개가 박혀.', '여기서 졸면 못 일어난다. 나가자.',
    ],
    hot: [
      '물이 끓는다! 발부터 빼자.', '온천인 줄 알았지. 절대 아니야.', '김이 아니라 내 살이 익는 연기였어.', '이 물에 달걀 넣으면 바로 익겠다.', '발목까지 벌겋게 데었어.', '못 견디겠다. 물가에서 떨어지자.', '앗 뜨거! 물이 왜 이래.', '찬물인 줄 알고 가만히 있었네.',
    ],
    cold: [
      '발이 시리다 못해 아무 느낌이 없어.', '물이 나를 끌어당긴다. 나가자.', '여기 더 있으면 발부터 없어지겠어.', '물색이 영 마음에 안 들어.', '방금 뭐가 발목을 만졌는데?', '신발 속에서 뭐가 헤엄친다.', '차가워! 이런 물엔 손도 씻기 싫다.', '한 발만 더 갔으면 그대로 잠겼다.', '이가 딱딱 부딪친다. 뭍으로 가자.',
    ],
  },
  th: {
    fire: [
      'โอ๊ย ร้อน! พื้นรองเท้าละลายแล้ว', 'ร้อนเกินไป อยู่ต่ออีกหน่อยได้เป็นของย่างแน่', 'ทนไม่ไหวแล้ว ออกก่อนดีกว่า', 'ได้กลิ่นเนื้อย่าง... อ้าว ตัวเราเอง', 'ใครช่วยดับไฟที อ้อ ลืมไป ที่นี่นรก',
      'กะจะทนให้ดูเท่สักหน่อย ไม่ไหวแฮะ', 'ของร้อนๆ ขอแค่น้ำแกงก็พอ', 'ผมไหม้แล้ว ผม!', 'มัวแต่เหม่อ เกือบสุกทั้งตัว', 'เขาถึงบอกว่าดูไฟให้ดูอยู่ไกลๆ', 'ไฟติดชายเสื้อ ปัดเร็ว ปัด!', 'เหงื่อออกปุ๊บก็แห้งปั๊บ',
      'คิ้วยังอยู่ครบไหมเนี่ย', 'ยืนอยู่ตรงนี้ได้ยังไง โง่จริงเรา',
    ],
    lava: [
      'แบบนี้ไม่ใช่แค่ร้อนแล้ว!', 'เท้าละลาย ขอนับนิ้วเท้าก่อน', 'พื้นมันจะกลืนเราแล้ว', 'ช้ากว่านี้อีกนิด ข้อเท้าคงไม่เหลือ', 'น่าจะมีใครบอกกันบ้างว่าให้เหยียบตรงที่แข็งแล้ว', 'ลาวาสวยก็ตอนมองจากไกลๆ นี่แหละ', 'ไม่ใช่เนื้อที่ร้อน กระดูกต่างหาก',
      'มิน่า ใครๆ ถึงเดินอ้อมกัน', 'แค่หายใจคอก็พองแล้ว ออกเถอะ', 'จะไปดื้อแข่งกับลาวาทำไมนะ', 'วิ่ง! ไว้ค่อยคิดทีหลัง', 'รองเท้าติดพื้นไปแล้ว', 'ไม่ไหว ไม่ไหว ไม่ไหว!', 'เมื่อกี้พื้นเดือด เห็นกับตาเลย',
    ],
    thorn: [
      'โอ๊ย เจ็บ ใครมาปลูกของแบบนี้ไว้ตรงนี้', 'ขามีแต่รอยขีดข่วน', 'หนามเข้าไปถึงในถุงเท้าแล้ว', 'แบบนี้ไม่ได้เรียกแสบ เรียกโดนฉีก', 'ทนไม่ไหวแล้ว หลบก่อน', 'พุ่มนี้ไม่คิดจะปล่อยเราเลย', 'เลือดขังในรองเท้า เหนอะหนะชะมัด',
      'ขยับก็เจ็บ ยืนเฉยๆ ยิ่งเจ็บ', 'มัวแต่สู้ ไม่รู้เลยว่าเป็นดงหนาม', 'ถ้าเป็นกุหลาบยังพอได้กลิ่นหอม', 'กางเกงขาดอีกแล้ว', 'ยืนนิ่งไปหน่อย พุ่มไม้นึกว่าเราเป็นรั้ว', 'ดึงออกหนึ่ง ปักเข้าอีกสอง', 'ถ้าหลับตรงนี้คงไม่ได้ตื่น ไปเถอะ',
    ],
    hot: [
      'น้ำเดือด! เอาเท้าขึ้นก่อน', 'นึกว่าบ่อน้ำพุร้อน ไม่ใช่เลยสักนิด', 'ที่เห็นไม่ใช่ไอน้ำ ควันจากเนื้อเราเอง', 'น้ำนี้ใส่ไข่ลงไปสุกทันที', 'แดงพองถึงข้อเท้าเลย', 'ทนไม่ไหว ถอยห่างจากริมน้ำดีกว่า', 'โอ๊ย ร้อน! น้ำอะไรเนี่ย', 'นึกว่าน้ำเย็น เลยยืนเฉยอยู่ได้',
    ],
    cold: [
      'เย็นจนเท้าไม่รู้สึกอะไรแล้ว', 'น้ำมันดึงเราลงไป ออกเถอะ', 'อยู่ต่ออีกหน่อยเท้าคงหายไปก่อน', 'สีน้ำแบบนี้ไม่น่าไว้ใจเลย', 'เมื่อกี้มีอะไรจับข้อเท้า?', 'มีอะไรว่ายอยู่ในรองเท้า', 'เย็นเฉียบ! น้ำแบบนี้ล้างมือยังไม่อยากล้าง', 'อีกก้าวเดียวก็จมแล้ว', 'ฟันกระทบกันกึกๆ ขึ้นฝั่งเถอะ',
    ],
  },
  en: {
    fire: [
      'Ow, hot! My soles are melting.', "Too hot. Any longer and I'm a roast.", "I can't take it. Out first, think later.", "Something smells grilled... oh. It's me.", 'Somebody put this out. Right, this is hell.',
      "I meant to tough it out. It isn't working.", 'I like my heat in soup, thanks.', 'My hair! My hair is burning!', 'Daydreamed my way into a barbecue.', 'They do say to watch a fire from far away.', 'It caught my sleeve. Shake it off!', 'My sweat dries before it drips.',
      'Do I still have eyebrows?', 'Why was I just standing here?',
    ],
    lava: [
      'This is way past hot!', 'My feet are melting. Let me count my toes.', 'The ground is trying to swallow me.', 'A moment longer and I would have no ankles.', 'Someone could have said to step on the hard parts.', 'Lava is only pretty from a distance.', "It's not my skin that burns, it's the bone.",
      'So this is why everyone walks around it.', 'Even breathing burns my throat. Out.', 'Why did I try to outlast lava?', 'Run! I can think once I am out.', 'My shoes are stuck to the ground.', 'No, no, no, no, no!', 'The ground just boiled. I saw it.',
    ],
    thorn: [
      'Ouch. Who planted this here?', 'My legs are scratched all over.', "There's a thorn inside my sock.", "This isn't a prick, it's a bite.", "That's enough. I'm stepping out.", 'This bush has no plans to let me go.', "There's blood in my shoe. Lovely.",
      'It hurts to move and hurts more to stand.', "I was so busy fighting. These were thorns?", 'Roses would at least smell nice.', 'There go my trousers again.', 'Stood still so long the bush took me for a fence.', 'Pull one out, two more go in.', "If I doze off here I won't wake up. Move.",
    ],
    hot: [
      "It's boiling! Feet out, now.", 'I took it for a hot spring. It is not.', "That wasn't steam. That was me cooking.", 'You could boil an egg in this.', "I'm scalded up to the ankles.", "Can't stand it. Away from the shore.", "Ow! What's wrong with this water?", 'I stood here thinking it was cold.',
    ],
    cold: [
      "I can't feel my feet at all.", "The water is pulling at me. I'm out.", 'Any longer and my feet will be the first to go.', "I don't like the colour of this water.", 'Did something just touch my ankle?', 'Something is swimming in my shoe.', "Freezing! I wouldn't wash my hands in this.", 'One more step and I would have gone under.', 'My teeth are chattering. Back to land.',
    ],
  },
};
