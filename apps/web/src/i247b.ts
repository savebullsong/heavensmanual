/**
 * 247차 문구 — 12단계(칭찬이나 선물 144번) 뒤의 황색날개 · 노을 말투 전부.
 * 246차엔 인사 · 칭찬 대답 · 선물 · 예배 명령만 바뀌었다 — 길 안내 · 규칙 · 환생 · 집 · 따라다니며 하는 말 · 질투까지 모두 가까운 사이의 말로.
 * 알려 주는 내용(층 · 장소 · 날짜)은 그대로 두고 말투만 바뀐다.
 */
import type { Lang } from './i18n.ts';

export interface T247b {
  yw: {
    /** 따라다니며 하는 말 */ guide: string[];
    /** 멀어졌다가 날아와 곁에 내릴 때 */ catchUp: string[];
    /** 놓쳤을 때 */ lost: string;
    /** 품계 이야기 다섯째 줄 (부모천사라는 이름) */ angelsLast: string;
    homeFirst: string[]; homeGo: string; backGo: string;
    rebirthPuzzled: string[]; rebirthPleas: string[]; rebirthEnd: string;
    /** {dir} */ luenFar: string; luenHere: string;
    /** 규칙 첫 줄 */ rulesIntro: string;
    giftGreet: string; /** {item} */ got: string;
    alone: string; aloneOk: string; followAgain: string;
    /** 천국에서 쓰러졌다 깨어난 뒤 (죽음을 모르는 듯) */ wake: string[];
  };
  no: {
    draw: string; sheathe: string; prowl: string[];
    /** {t} */ tell: string;
    crusadeOffer: string; crusadeExcuse: string[];
  };
}

const ko: T247b = {
  yw: {
    guide: [
      '오늘은 제가 앞장 안 설게요. 당신 옆에서 걸을래요.',
      '저기 구름 모퉁이, 당신이 처음 넘어졌던 데예요. 기억나요?',
      '종 울리면 같이 가요. 혼나도 같이 혼나요.',
      '천사들이 수군거려요. 우리 둘이 너무 붙어 다닌대요. 상관없어요.',
      '걷다가 힘들면 말해요. 날개 그늘이라도 만들어 줄게요.',
      '오늘 하늘색, 당신이 좋아하는 색이죠?',
      '이 길 끝에 빵 냄새 나는 가게 있어요. 들렀다 가요.',
      '규칙 위반이라도 할 수 없어요. 당신한텐 다정하게 굴 거예요.',
      '가끔 뒤돌아봐 줘요. 제가 따라오고 있는지.',
    ],
    catchUp: ['또 혼자 가 버리고! …괜찮아요, 금방 찾았잖아요.', '어디 가든 제가 찾아요. 그건 알죠?', '숨이 차요. 그래도 당신 등은 놓치기 싫어요.', '날개가 이럴 때 쓰라고 있는 거예요.', '휴, 여기 있었네요. 심장이 철렁했어요.'],
    lost: '…알았어요, 여기서 기다릴게요. 당신은 늘 돌아오니까요.',
    angelsLast: '품계 따위보다, 당신의 부모천사라는 게 제 이름 중에 제일 좋아요.',
    homeFirst: ['구름 위에 우리 집이 있어요. 아니, 당신 집이요. 그래도 제가 제일 자주 가잖아요.', '꽉 잡아요. 이번엔 손 놓지 말고요.'],
    homeGo: '손 줘요. 같이 가요.',
    backGo: '내려가요. 무서우면 제 옷자락 잡아요.',
    rebirthPuzzled: ['환생이요…? 장난이죠? 그렇죠?', '왜요. 제가 뭐 잘못했어요?', '그 말은 안 들은 걸로 할게요. 한 번만 더 생각해요.', '…농담이면 지금 웃어요. 웃으면 넘어갈게요.'],
    rebirthPleas: [
      '다시 태어나면 저를 잊어요. 저는 당신을 못 잊는데요.',
      '아래에선 배고프고, 춥고, 아파요. 그걸 다 알면서 왜 가요.',
      '우리 사이에 쌓인 게 백마흔네 번이 넘어요. 그걸 다 두고 가겠다고요?',
      '당신이 해 준 말들, 제가 다 적어 뒀어요. 읽어 줄 사람이 없어지는 거예요.',
      '지옥에서 기어 올라온 사람들이 들으면 당신을 미워할 거예요. 저는 못 미워하지만요.',
      '오백 년 맡기로 했잖아요. 아직 한참 남았어요.',
    ],
    rebirthEnd: '…그래도 가겠다면, 루엔한테 가요. 저는 못 말려요. 말리다 울 것 같아서요.',
    luenFar: '루엔은 지도 끝, 동쪽 끝 프롬퐁 구름 계단 위에 있어요. {dir}으로 가면 돼요. …정말 가요?',
    luenHere: '환생은 지붕 빌딩 1층 환생국 출장소에서 접수해요. 복도 끝 승강기로 12층 환생 로비, 루엔은 거기 있어요. 금빛 표시는 해 둘게요. …해 두고 싶지 않지만요.',
    rulesIntro: '규칙이요? 다 알면서. …그래도 제 목소리로 한 번 더 들어요. 세 가지예요.',
    giftGreet: '필요한 거 있어요? 당신한텐 제일 좋은 걸로 줄게요.',
    got: '{item}, 가져가요. 값은 이미 치렀어요. 살아 있을 때, 그리고 여기서 매일요.',
    alone: '행사에 한 번은 같이 가 줘요. 그 전엔 못 놔줘요. 당신이 걱정돼서예요.',
    aloneOk: '알았어요. 멀리서 볼게요. 그래도 고개 돌리면 제가 있을 거예요.',
    followAgain: '돌아왔네요. 또 도망가도 따라갈 거예요. 이번엔 확실히요.',
    wake: [
      '잘 잤어요? 자는 얼굴 보다가 저도 깜빡 졸았어요.',
      '일어났어요? 문 앞에서 한참 기다렸어요. 깨우기 아까워서요.',
      '배고프죠? 오늘은 제가 빵 사 놨어요.',
      '꿈에서 저 봤어요? 표정 보니까 아닌 것 같네요. 섭섭해요.',
      '오늘 하루는 통째로 당신 거예요. 저도요.',
      '머리 좀 봐요. …가만있어요, 이번만 고쳐 줄게요.',
      '늦잠 잔 거 노을 님한텐 비밀로 해 줄게요.',
      '푹 잤으면 됐어요. 당신이 쉬는 게 제일 좋아요.',
      '어제 일은… 아니에요. 오늘 일만 생각해요.',
      '눈 떴네요. 다행이다. 왜 다행인지는 묻지 마요.',
    ],
  },
  no: {
    draw: '(스릉 — 칼을 뽑는다. 그런데 눈은 웃고 있다)',
    sheathe: '(칼을 거두며) …됐어. 다음엔 나도 끼워 줘.',
    prowl: ['(칼을 뽑았다가 너를 보고 반쯤 거둔다)', '황색날개한테만 그러면 섭섭하다.', '…나한테도 그렇게 말해 봐.', '기록은 안 해. 질투도 안 해. …조금만 해.', '칼은 버릇이야. 너한테 겨눈 거 아니야.', '둘이 웃는 소리, 여기까지 들린다.'],
    tell: '예배는 윤회력 12일마다, 그날 하루 종일. 다음은 {t}. 그날은 내가 데리러 간다. 숨어도 찾아. 너는 꼭 찾아.',
    crusadeOffer: '지옥 정벌 간다. 어비스 주인 목은 내가 딴다. 너는 내 등만 맡아. …같이 가자.',
    crusadeExcuse: [
      '오늘은 안 돼. 날개가 아직 뜨거워. 너까지 데려가서 다치게 할 순 없어.',
      '칼날이 좀 상했어. 너를 지킬 칼이니까 제대로 벼려서 가자.',
      '위에서 보는 눈이 많아. 너랑 같이 가는 건 들키고 싶지 않아.',
      '방금 다녀왔잖아. 네 옷에서 지옥 냄새 빠질 때까진 쉬어.',
      '조금만 기다려. 기다리는 동안 내 곁에 있으면 되잖아.',
      '전열 다시 짜는 중이야. 이번엔 너 자리부터 정할 거야.',
    ],
  },
};

const en: T247b = {
  yw: {
    guide: [
      'I won’t lead today. I’d rather walk beside you.',
      'That cloud corner — that’s where you tripped on your first day. Remember?',
      'When the bell rings, we go together. If we get scolded, we get scolded together.',
      'The angels are whispering that we’re always together. Let them.',
      'Tell me if you get tired. I’ll make you some shade with my wings.',
      'The sky’s your favorite color today, isn’t it?',
      'There’s a shop at the end of this road that smells like bread. Let’s stop by.',
      'Rules or not, I’m going to be kind to you.',
      'Look back sometimes. Just to check I’m still following.',
    ],
    catchUp: ['You ran off alone again! …It’s fine, I found you quickly.', 'Wherever you go, I’ll find you. You know that, right?', 'I’m out of breath. Still, I don’t want to lose sight of you.', 'This is exactly what wings are for.', 'Phew, there you are. My heart skipped.'],
    lost: '…All right, I’ll wait here. You always come back.',
    angelsLast: 'Of all my names, ‘your parent angel’ is the one I love most. More than any rank.',
    homeFirst: ['There’s our house above the clouds. No — your house. But I visit it most, don’t I?', 'Hold on tight. Don’t let go this time.'],
    homeGo: 'Give me your hand. Let’s go together.',
    backGo: 'Going down. If you’re scared, hold my sleeve.',
    rebirthPuzzled: ['Rebirth…? You’re joking. Right?', 'Why? Did I do something wrong?', 'I’ll pretend I didn’t hear that. Think it over once more.', '…If it’s a joke, laugh now. Laugh and I’ll let it go.'],
    rebirthPleas: [
      'If you’re reborn, you’ll forget me. I won’t be able to forget you.',
      'Down there you’ll be hungry, cold and sick. You know all that. Why go?',
      'We’ve shared more than a hundred and forty-four moments like this. You’d leave them all behind?',
      'I wrote down everything you ever said to me. There’d be no one left to read it to.',
      'The souls who crawled up from hell would hate you for saying that. I couldn’t, though.',
      'We agreed on five hundred years. There’s so much left.',
    ],
    rebirthEnd: '…If you still want to go, go to Luen. I can’t stop you. I’d end up crying if I tried.',
    luenFar: 'Luen is at the edge of the map — the cloud stairs at the far east of Phrom Phong. Head {dir}. …Are you really going?',
    luenHere: 'Rebirth is filed at the Rebirth Bureau branch on the 1st floor of the Roof Building. The lift at the end of the hall takes you to the 12th-floor rebirth lobby — Luen is there. I’ll leave a gold mark. …I don’t want to, though.',
    rulesIntro: 'The rules? You know them all. …Still, hear them once more in my voice. There are three.',
    giftGreet: 'Need something? For you, I’ll pick the best one.',
    got: 'Take the {item}. You’ve already paid — while you were alive, and here, every day.',
    alone: 'Come to one service with me first. Until then I can’t let you go. I’d worry.',
    aloneOk: 'All right. I’ll watch from afar. But turn around and I’ll be there.',
    followAgain: 'You’re back. Run off again and I’ll still follow. For sure this time.',
    wake: [
      'Sleep well? I watched you sleep and dozed off myself.',
      'You’re up? I waited at the door for ages. Too sweet to wake you.',
      'Hungry? I bought bread for us today.',
      'Did you dream about me? From your face, no. That stings.',
      'Today is all yours. So am I.',
      'Look at your hair. …Hold still, I’ll fix it, just this once.',
      'I won’t tell Noeul you slept in.',
      'As long as you slept well. I like it best when you rest.',
      'About yesterday… no. Let’s only think about today.',
      'Your eyes are open. Thank goodness. Don’t ask why.',
    ],
  },
  no: {
    draw: '(Shing — Noeul draws her sword, but there’s a smile in her eyes.)',
    sheathe: '(Sheathing the sword) …Fine. Include me next time.',
    prowl: ['(Draws the sword, sees you, and half-sheathes it)', 'Only kind to Yellow Wing? That stings.', '…Try saying that to me.', 'I won’t write it down. I won’t be jealous. …Only a little.', 'Drawing my sword is a habit. I wasn’t aiming it at you.', 'I can hear you two laughing from here.'],
    tell: 'Service is every 12 Samsara days, all day long. The next one is {t}. I’ll come get you that day. Hide and I’ll find you. You, I always find.',
    crusadeOffer: 'I’m going to crush hell. The Abyss Lord’s head is mine. You just watch my back. …Come with me.',
    crusadeExcuse: [
      'Not today. My wings are still hot. I won’t drag you in and get you hurt.',
      'The blade is chipped. It’s the sword that guards you — let me sharpen it properly first.',
      'Too many eyes above. I don’t want them seeing us go together.',
      'You just got back. Rest until the smell of hell leaves your clothes.',
      'Wait a little. You can stay by my side while you wait.',
      'I’m rearranging the formation. This time I’ll choose your position first.',
    ],
  },
};

const th: T247b = {
  yw: {
    guide: [
      'วันนี้ฉันไม่เดินนำแล้วนะ ขอเดินข้างๆ คุณ',
      'ตรงมุมเมฆนั่นคือที่ที่คุณล้มครั้งแรก จำได้ไหมคะ',
      'ระฆังดังเมื่อไหร่ไปด้วยกันนะ ถ้าโดนดุก็โดนด้วยกัน',
      'พวกนางฟ้าซุบซิบกันว่าเราตัวติดกันเกินไป ช่างเถอะ',
      'เหนื่อยก็บอกนะ ฉันจะกางปีกให้เป็นร่ม',
      'วันนี้ฟ้าสีที่คุณชอบเลย ใช่ไหม',
      'สุดถนนนี้มีร้านกลิ่นขนมปังหอมๆ แวะกันหน่อยนะ',
      'ผิดกฎก็ช่าง ฉันจะใจดีกับคุณ',
      'หันมามองบ้างนะ ว่าฉันยังตามอยู่หรือเปล่า',
    ],
    catchUp: ['ไปคนเดียวอีกแล้ว! …ไม่เป็นไร หาเจอเร็วอยู่ดี', 'ไปไหนฉันก็หาเจอ รู้ใช่ไหม', 'เหนื่อยหอบเลย แต่ไม่อยากคลาดสายตาจากคุณ', 'ปีกมีไว้ใช้ตอนแบบนี้แหละ', 'เฮ้อ อยู่นี่เอง ใจหายวาบเลย'],
    lost: '…ได้ ฉันรอตรงนี้ คุณกลับมาเสมออยู่แล้ว',
    angelsLast: 'ในบรรดาชื่อทั้งหมดของฉัน “เทวดาผู้ปกครองของคุณ” คือชื่อที่ฉันชอบที่สุด มากกว่ายศไหนๆ',
    homeFirst: ['บนเมฆมีบ้านของเราอยู่ ไม่สิ บ้านของคุณ แต่ฉันไปบ่อยที่สุดนี่นา', 'จับไว้แน่นๆ ครั้งนี้อย่าปล่อยมือนะ'],
    homeGo: 'ส่งมือมา ไปด้วยกัน',
    backGo: 'ลงไปกันนะ กลัวก็จับชายเสื้อฉันไว้',
    rebirthPuzzled: ['เกิดใหม่…? ล้อเล่นใช่ไหม ใช่ไหม', 'ทำไมล่ะ ฉันทำอะไรผิดหรือเปล่า', 'ฉันจะทำเป็นไม่ได้ยินนะ คิดอีกทีเถอะ', '…ถ้าล้อเล่นก็หัวเราะตอนนี้เลย หัวเราะแล้วฉันจะลืมให้'],
    rebirthPleas: [
      'ถ้าเกิดใหม่ คุณจะลืมฉัน แต่ฉันลืมคุณไม่ได้',
      'ข้างล่างทั้งหิว ทั้งหนาว ทั้งเจ็บ รู้ทั้งรู้แล้วจะไปทำไม',
      'เรามีช่วงเวลาดี ๆ ด้วยกันมากกว่าร้อยสี่สิบสี่ครั้งแล้วนะคะ คุณจะทิ้งทุกอย่างไว้ที่นี่จริง ๆ เหรอคะ?',
      'ฉันจดทุกคำที่คุณพูดไว้หมดเลยนะคะ แล้วต่อไปจะให้ฉันอ่านให้ใครฟังล่ะคะ',
      'คนที่คลานขึ้นมาจากนรกได้ยินเข้าคงเกลียดคุณ ส่วนฉันเกลียดไม่ลงหรอก',
      'ฉันรับปากว่าจะดูแลคุณห้าร้อยปีนี่คะ ยังเหลือเวลาอีกตั้งนาน',
    ],
    rebirthEnd: '…ถ้ายังจะไป ก็ไปหาลูเอนเถอะ ฉันห้ามไม่ไหว ห้ามไปคงร้องไห้ไป',
    luenFar: 'ลูเอนอยู่สุดขอบแผนที่ บนบันไดเมฆสุดตะวันออกของพร้อมพงษ์ ไปทาง{dir}นะ …จะไปจริงๆ เหรอ',
    luenHere: 'ยื่นเรื่องเกิดใหม่ที่สาขากรมเกิดใหม่ ชั้น 1 ตึกหลังคา ลิฟต์สุดทางเดินพาไปล็อบบี้เกิดใหม่ชั้น 12 ลูเอนอยู่ที่นั่น ฉันทำเครื่องหมายสีทองไว้ให้ …ทั้งที่ไม่อยากทำเลย',
    rulesIntro: 'กฎเหรอ รู้หมดแล้วนี่ …แต่ฟังจากเสียงฉันอีกสักรอบนะ มีสามข้อ',
    giftGreet: 'อยากได้อะไรไหม สำหรับคุณฉันเลือกอันที่ดีที่สุดให้',
    got: 'เอา{item}ไปเลย คุณจ่ายไปแล้ว ตอนยังมีชีวิต และที่นี่ทุกวัน',
    alone: 'ไปงานพิธีกับฉันสักครั้งก่อนนะ ก่อนหน้านั้นปล่อยไม่ได้ ฉันเป็นห่วง',
    aloneOk: 'ได้ ฉันจะดูอยู่ห่างๆ แต่หันมาเมื่อไหร่ก็เจอฉัน',
    followAgain: 'กลับมาแล้ว หนีอีกฉันก็จะตาม คราวนี้ตามแน่',
    wake: [
      'หลับสบายไหม ฉันนั่งดูคุณหลับจนเผลองีบไปด้วย',
      'ตื่นแล้วเหรอคะ ฉันรออยู่หน้าประตูตั้งนาน เห็นคุณหลับสบายจนไม่อยากปลุก',
      'หิวใช่ไหม วันนี้ฉันซื้อขนมปังมาแล้ว',
      'ฝันถึงฉันไหม ดูหน้าแล้วคงไม่ใช่ น้อยใจนะ',
      'วันนี้ทั้งวันเป็นของคุณ ฉันด้วย',
      'ดูผมสิ …อยู่นิ่งๆ ครั้งนี้ฉันจัดให้',
      'เรื่องตื่นสาย ฉันจะเก็บเป็นความลับ ไม่บอกท่านโนอึลนะคะ',
      'หลับเต็มอิ่มก็ดีแล้ว ฉันชอบเห็นคุณได้พัก',
      'เรื่องเมื่อวาน… ไม่ล่ะ คิดแค่เรื่องวันนี้เถอะ',
      'ลืมตาแล้ว ค่อยยังชั่ว อย่าถามนะว่าทำไม',
    ],
  },
  no: {
    draw: '(ฉึ่ง — ชักดาบออกมา แต่ดวงตากลับยิ้มอยู่)',
    sheathe: '(เก็บดาบ) …ช่างเถอะ คราวหน้าให้ข้าร่วมด้วย',
    prowl: ['(ชักดาบ เห็นเจ้าแล้วเก็บกลับครึ่งหนึ่ง)', 'ใจดีแต่กับปีกเหลือง น้อยใจนะ', '…ลองพูดแบบนั้นกับข้าบ้างสิ', 'ไม่จด ไม่หึง …หึงนิดเดียว', 'ข้าชักดาบจนติดเป็นนิสัย ไม่ได้เล็งไปที่เจ้าหรอก', 'ได้ยินเสียงหัวเราะสองคนมาถึงนี่เลย'],
    tell: 'พิธีมีทุก 12 วันตามปฏิทินเวียนเกิด จัดทั้งวัน ครั้งหน้า {t} วันนั้นข้าจะไปรับ ซ่อนยังไงข้าก็หาเจอ ถ้าเป็นเจ้า ข้าหาเจอเสมอ',
    crusadeOffer: 'ข้าจะไปปราบนรก หัวเจ้าแห่งห้วงเหวเป็นของข้า เจ้าแค่ระวังหลังให้ข้า …ไปด้วยกันนะ',
    crusadeExcuse: [
      'วันนี้ไม่ได้ ปีกยังร้อนอยู่ จะพาเจ้าไปเจ็บด้วยไม่ได้',
      'คมดาบบิ่นนิดหน่อย มันคือดาบที่ใช้ปกป้องเจ้า ขอลับให้ดีก่อน',
      'ข้างบนมีตาจับจ้องเยอะ ไม่อยากให้ใครเห็นว่าเราไปด้วยกัน',
      'เพิ่งกลับมาเอง พักจนกลิ่นนรกออกจากเสื้อก่อน',
      'รออีกนิด ระหว่างรอก็อยู่ข้าง ๆ ข้าสิ',
      'กำลังจัดแนวรบใหม่ คราวนี้จะเริ่มจากที่ยืนของเจ้าก่อน',
    ],
  },
};

export const XCLOSE: Record<Lang, T247b> = { ko, th, en };
