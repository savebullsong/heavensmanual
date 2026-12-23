// 281차 지옥호텔 — 매트리스 손님 (와서 눕고 · 자다가 · 일어나 떠난다) · 객실 매진
import type { Lang } from './i18n.ts';

export interface T281 {
  /** 잠든 손님 이름표 */
  guest: string;
  /** 매진 — 지배인 (한 번에 하나) */
  full: string[];
  /** 매진인데 내가 지쳐 보일 때 덧붙이는 말 */
  fullTired: string[];
  /** 매진 — 다른 데를 넌지시 */
  fullHint: string[];
  /** 매진일 때 고르는 말 */
  fullOk: string;
  /** 손님이 매트리스에 닿아 누우며 */
  arrive: string[];
  /** 손님이 일어나며 */
  rise: string[];
  /** 잠든 손님에게 말을 걸면 — 잠꼬대 */
  sleepTalk: string[];
  /** 맞거나 떠밀려 깼을 때 */
  woke: string[];
  /** 지배인: 자리가 났다 */
  mgrNext: string[];
  /** 지배인: 손님이 왔다 */
  mgrIn: string[];
}

export const X281: Record<Lang, T281> = {
  ko: {
    guest: '지옥호텔 손님',
    full: [
      '객실 매진입니다. 셋 다 누워 계십니다. 셋 다 코를 고시고요.',
      '죄송합니다, 만실입니다. 지옥호텔이 만실이라니 — 저도 처음엔 믿지 않았습니다.',
      '매트리스는 셋, 손님도 셋. 산수는 지옥에서도 바뀌지 않더군요.',
      '빈 자리가 없습니다. 깨워서 내보낼 수도 없고요. 숙박비는 선불이었으니까요.',
      '오늘은 다 찼습니다. 바닥에 누우시는 건 말리지 않겠습니다만, 그건 숙박이 아니라 노숙이죠.',
      '만실입니다. 저쪽 분은 이백 년째 같은 꿈을 꾸고 계신다고 하더군요. 금방 일어나실 겁니다. 아마도.',
      '자리가 나면 제가 먼저 알아보겠습니다. 저는 늘 여기 서 있으니까요.',
      '꽉 찼습니다. 지옥에도 성수기가 있습니다 — 매일이요.',
    ],
    fullTired: [
      '눈 밑이 꺼지셨군요. 조금만 기다리시면 하나 비긴 할 겁니다.',
      '서 계신 게 용하십니다. 곧 누군가 일어나겠지요.',
      '그 얼굴로 오래 버티시면 매트리스보다 먼저 땅바닥이 손님을 받겠습니다.',
    ],
    fullHint: [
      '급하시면 서큐버스 천막도 있습니다. 값은 다르지만, 거기도 잠은 잡니다.',
      '조금 걷다 오시지요. 손님들은 대개 오래 누워 있지 못합니다. 등이 축축해서요.',
      '여기서 기다리셔도 좋습니다. 기다리는 건 무료입니다.',
      '다음 손님이 일어나면 바로 털어 드리겠습니다. 짚 말고 매트리스를요.',
    ],
    fullOk: '다음에 오겠다',
    arrive: [
      '…비었네. 다행이다.',
      '아이고, 허리야.',
      '눕기만 하면 된다. 생각은 내일 하자.',
      '축축한 건 모르는 척하자.',
      '여기서 자면 덜 꿈꾼다더라.',
      '깨우지 마. 누구든.',
      '노전 값은 했으면 좋겠다…',
      '하늘이 보이는 방이라더니. 정말 하늘만 보이네.',
      '조금만. 아주 조금만.',
      '옆 사람, 코 골면 차 버릴 거야.',
    ],
    rise: [
      '…벌써? 여긴 아침도 없는데.',
      '등이 다 젖었다.',
      '잘 잤다. 지옥치고는.',
      '꿈에서 집에 갔었는데.',
      '다시 들판으로구나.',
      '매트리스가 나보다 더 지쳐 보이네.',
      '누가 내 신발 가져갔어? …아, 원래 없었지.',
      '한 번만 더 눕고 싶다.',
      '좋아. 오늘도 버텨 보자.',
      '숙박비가 아깝지 않은 잠이었다. 거짓말이다.',
    ],
    sleepTalk: [
      '음… 엄마, 오 분만…',
      '…아니야, 그 돈은 내가 갚으려고 했어…',
      '(코 고는 소리가 길게 이어진다.)',
      '…불 꺼. 불 좀 꺼 줘…',
      '…여기 아니야. 여기 아니라고…',
      '(돌아눕더니 매트리스를 끌어안는다.)',
      '…다음 생엔… 고양이…',
      '…지배인, 이불 하나만 더…',
      '(잠꼬대로 숫자를 센다. 백까지 가지 못하고 멈춘다.)',
      '…나 아직 안 죽었어… 안 죽었다니까…',
      '…괜찮아. 이번엔 괜찮아…',
      '(눈을 감은 채 손을 휘휘 젓는다. 파리를 쫓는 꿈인가 보다.)',
    ],
    woke: [
      '뭐야! 사람 자는데!',
      '아, 꿈이었으면 좋았을걸.',
      '지옥에서 잠도 못 자게 해?',
      '숙박비 돌려받아야겠어.',
      '…다시 누울 거야. 건드리지 마.',
      '누구야, 지금 친 거.',
    ],
    mgrNext: [
      '한 자리 났습니다! 다음 손님!',
      '방 하나 비었습니다. 따뜻할 때 누우시지요.',
      '체크아웃 감사합니다. 짚은 털고 가시고요.',
      '자리 났습니다. 먼저 오시는 분 몫입니다.',
      '다녀가십시오. 또 오시게 될 겁니다. 다들 그러시니까.',
    ],
    mgrIn: [
      '어서 오십시오. 숙박비는 선불입니다.',
      '편히 쉬십시오. 베개는 뒤집어 쓰시는 게 낫습니다.',
      '하늘이 보이는 방으로 모시겠습니다. 다 그렇지만요.',
      '좋은 밤 되십시오. 여기선 늘 밤이지만요.',
      '깨워 드릴까요? 아니요, 그런 서비스는 없습니다.',
    ],
  },
  th: {
    guest: 'แขกโรงแรมนรก',
    full: [
      'ห้องเต็มครับ ทั้งสามท่านนอนอยู่ และกรนทั้งสามท่าน',
      'ขออภัย เต็มแล้วครับ โรงแรมนรกเต็ม — ตอนแรกผมเองก็ไม่เชื่อ',
      'ฟูกสามผืน แขกสามท่าน เลขคณิตไม่เปลี่ยนแม้แต่ในนรก',
      'ไม่มีที่ว่างครับ จะปลุกไล่ก็ไม่ได้ เขาจ่ายค่าที่พักล่วงหน้าแล้ว',
      'วันนี้เต็มแล้วครับ จะนอนพื้นก็ไม่ห้าม แต่นั่นไม่ใช่การเข้าพัก นั่นคือนอนข้างถนน',
      'เต็มครับ ท่านทางโน้นว่ากันว่าฝันเรื่องเดิมมาสองร้อยปีแล้ว เดี๋ยวก็ตื่น มั้งครับ',
      'ถ้ามีที่ว่าง ผมจะเห็นก่อนใคร ผมยืนอยู่ตรงนี้ตลอดอยู่แล้ว',
      'เต็มหมดครับ นรกก็มีฤดูท่องเที่ยว — ทุกวัน',
    ],
    fullTired: [
      'ใต้ตาคล้ำเชียวครับ รออีกนิด เดี๋ยวก็มีที่ว่าง',
      'ยืนไหวก็เก่งแล้วครับ เดี๋ยวก็มีคนลุก',
      'หน้าตาแบบนั้นถ้าฝืนนาน พื้นดินจะรับท่านก่อนฟูกนะครับ',
    ],
    fullHint: [
      'ถ้ารีบ มีเต็นท์ของซัคคิวบัสครับ ราคาไม่เท่ากัน แต่ที่นั่นก็ได้นอนเหมือนกัน',
      'ไปเดินเล่นสักพักก่อนครับ แขกส่วนใหญ่นอนได้ไม่นาน หลังมันชื้น',
      'รอตรงนี้ก็ได้ครับ การรอไม่เสียเงิน',
      'แขกคนต่อไปลุกเมื่อไร ผมจะปัดให้ทันที ปัดฟูกนะครับ ไม่ใช่ฟาง',
    ],
    fullOk: 'ไว้มาใหม่',
    arrive: [
      '…ว่างพอดี โล่งอก',
      'โอ๊ย หลังจะหัก',
      'ขอแค่ได้นอน เรื่องคิดไว้พรุ่งนี้',
      'ทำเป็นไม่รู้ว่ามันชื้นละกัน',
      'ได้ยินว่านอนที่นี่แล้วฝันน้อยลง',
      'อย่าปลุก ใครก็ห้าม',
      'ขอให้คุ้มค่าเงินหน่อยเถอะ…',
      'ห้องเห็นท้องฟ้าจริง ๆ เห็นแต่ท้องฟ้า',
      'นิดเดียว นิดเดียวจริง ๆ',
      'คนข้าง ๆ ถ้ากรนจะถีบ',
    ],
    rise: [
      '…เช้าแล้วเหรอ ที่นี่ไม่มีเช้านี่นา',
      'หลังเปียกหมดเลย',
      'หลับสบาย สำหรับนรกนะ',
      'ในฝันได้กลับบ้านด้วย',
      'กลับไปทุ่งอีกแล้วสินะ',
      'ฟูกดูเหนื่อยกว่าฉันอีก',
      'ใครเอารองเท้าฉันไป …อ้อ ไม่เคยมีนี่',
      'อยากนอนอีกสักรอบ',
      'เอาละ วันนี้ก็สู้ต่อ',
      'นอนคุ้มค่าที่พักสุด ๆ โกหกน่ะ',
    ],
    sleepTalk: [
      'อืม… แม่ ขออีกห้านาที…',
      '…ไม่ใช่นะ เงินนั่นฉันตั้งใจจะคืน…',
      '(เสียงกรนลากยาว)',
      '…ปิดไฟ ปิดไฟให้หน่อย…',
      '…ไม่ใช่ที่นี่ ไม่ใช่ที่นี่…',
      '(พลิกตัวแล้วกอดฟูกไว้แน่น)',
      '…ชาติหน้า… ขอเป็นแมว…',
      '…ผู้จัดการ ขอผ้าห่มอีกผืน…',
      '(ละเมอนับเลข นับไม่ถึงร้อยก็เงียบไป)',
      '…ฉันยังไม่ตาย… บอกว่ายังไม่ตาย…',
      '…ไม่เป็นไร รอบนี้ไม่เป็นไร…',
      '(หลับตาแต่โบกมือไปมา คงฝันว่าไล่แมลงวัน)',
    ],
    woke: [
      'อะไรเนี่ย คนกำลังหลับ!',
      'อา อยากให้เป็นแค่ฝัน',
      'ในนรกนอนก็ไม่ได้เหรอ',
      'ต้องขอค่าที่พักคืนแล้ว',
      '…จะนอนต่อ อย่ามายุ่ง',
      'ใครตีเมื่อกี้',
    ],
    mgrNext: [
      'มีที่ว่างหนึ่งที่ครับ! แขกท่านต่อไป!',
      'ว่างหนึ่งห้องครับ นอนตอนยังอุ่นอยู่เลย',
      'ขอบคุณที่ใช้บริการครับ ปัดฟางออกด้วยนะ',
      'มีที่ว่างครับ ใครมาก่อนได้ก่อน',
      'เชิญครับ แล้วท่านจะกลับมาอีก ทุกคนก็เป็นอย่างนั้น',
    ],
    mgrIn: [
      'ยินดีต้อนรับครับ ค่าที่พักจ่ายล่วงหน้า',
      'พักผ่อนตามสบายครับ หมอนพลิกด้านก่อนใช้จะดีกว่า',
      'เชิญห้องเห็นท้องฟ้าครับ ทุกห้องก็แบบนี้แหละ',
      'ราตรีสวัสดิ์ครับ ที่นี่กลางคืนตลอดก็เถอะ',
      'ให้ปลุกไหมครับ ไม่ครับ เราไม่มีบริการนั้น',
    ],
  },
  en: {
    guest: 'Hell Hotel guest',
    full: [
      'We’re fully booked. All three are lying down. All three are snoring.',
      'Sorry, no vacancy. The Hell Hotel, full — I didn’t believe it either at first.',
      'Three mattresses, three guests. Arithmetic doesn’t change, even down here.',
      'No beds free. I can’t wake them and throw them out, either. They paid up front.',
      'Full tonight. I won’t stop you lying on the ground, but that isn’t a stay. That’s sleeping rough.',
      'No vacancy. The gentleman over there has been having the same dream for two hundred years. He’ll be up soon. Probably.',
      'When a bed frees up, I’ll be the first to know. I’m always standing right here.',
      'All full. Hell has a high season too — every day.',
    ],
    fullTired: [
      'Your eyes have sunk in. Wait a little and one will come free.',
      'It’s a wonder you’re still standing. Someone will get up soon.',
      'Hold out much longer with that face and the ground will take you before any mattress does.',
    ],
    fullHint: [
      'If you’re in a hurry, there’s the succubus tent. Different price, but people sleep there too.',
      'Take a little walk. Guests rarely lie here for long. Their backs get damp.',
      'You’re welcome to wait here. Waiting is free.',
      'The moment the next guest gets up, I’ll shake it out for you. The mattress, not the straw.',
    ],
    fullOk: 'I’ll come back',
    arrive: [
      '…It’s free. Thank god.',
      'Oof, my back.',
      'Just lie down. Think tomorrow.',
      'Let’s pretend it isn’t damp.',
      'They say you dream less if you sleep here.',
      'Don’t wake me. Nobody.',
      'Hope it’s worth the notes…',
      'A room with a view of the sky. Only the sky.',
      'Just a little while. Just a little.',
      'If the next one snores, I’m kicking him.',
    ],
    rise: [
      '…Already? There’s no morning down here.',
      'My back’s soaked.',
      'Slept well. For hell.',
      'I went home in my dream.',
      'Back to the fields, then.',
      'The mattress looks more tired than I do.',
      'Who took my shoes? …Oh. Never had any.',
      'I want to lie down one more time.',
      'Right. Let’s get through today too.',
      'Worth every note. That’s a lie.',
    ],
    sleepTalk: [
      'Mm… Mum, five more minutes…',
      '…No, I was going to pay that money back…',
      '(A long, rattling snore.)',
      '…Turn it off. Turn the fire off…',
      '…Not here. It’s not here…',
      '(Rolls over and hugs the mattress.)',
      '…Next life… a cat…',
      '…Manager, one more blanket…',
      '(Counts in their sleep. Stops before a hundred.)',
      '…I’m not dead yet… I said I’m not dead…',
      '…It’s all right. This time it’s all right…',
      '(Eyes shut, waving a hand about. Must be dreaming of flies.)',
    ],
    woke: [
      'Hey! People are sleeping!',
      'Ugh. I wish that had been a dream.',
      'Can’t even sleep in hell?',
      'I want my money back.',
      '…I’m lying back down. Don’t touch me.',
      'Who hit me just now?',
    ],
    mgrNext: [
      'A bed’s free! Next guest!',
      'One room open. Lie down while it’s still warm.',
      'Thank you for checking out. Shake the straw off, please.',
      'Bed free. First come, first served.',
      'Safe travels. You’ll be back. Everyone is.',
    ],
    mgrIn: [
      'Welcome. Payment is up front.',
      'Rest easy. You’ll want to flip the pillow first.',
      'I’ll show you to a room with a view of the sky. They all are.',
      'Good night. It’s always night here, but still.',
      'Wake-up call? No, we don’t offer that.',
    ],
  },
};
export const t281 = (l: Lang) => X281[l];
