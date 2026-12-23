/**
 * 177차: 권속의 첫 소환(자유를 잃은 날개) · 싸우는 중의 말 · 권속이 된 것에 대한 말 · 서큐버스들이 권속을 두고 하는 말 ·
 * 기간 연장 때 이름 바꾸기 · 남은 피로 · 깃털 상품 거래
 */
import type { Lang } from './i18n.ts';
import type { MercKind } from './feather173.ts';

export interface T177 {
  /** 계약하고 처음 불렀을 때 (말풍선) — 178차: 권속마다 조금씩 다르게 */
  firstLine: Record<MercKind, string>;
  firstSob: Record<MercKind, string>;
  /** 싸우는 중에 말을 걸면 (권속의 말풍선) */
  busy: Record<MercKind, string[]>;
  /** 권속이 된 것에 대해 (대화하기에 섞인다) */
  famTalk: Record<MercKind, string[]>;
  /** 서큐버스(관문 · 배급)가 권속을 두고 하는 말 — 아무 때나 · 내가 권속을 데리고 있을 때 ({name}) */
  succGossip: string[];
  succSeen: Record<MercKind, string[]>;
  /** 기간 연장: 이름을 그대로 둘까 바꿀까 */
  renewKeep: string;
  renewRename: string;
  renewNameHint: string;
  /** 쉬다가 일어났을 때 남은 피로 */
  fatLeft: string;
  /** 거래 창: 깃털 상품 · 깃털은 거래할 수 없다 */
  tradeFeatherNo: string;
  tradeFgFail: string;
  tradeFgWait: string;
}

export const X177: Record<Lang, T177> = {
  ko: {
    firstLine: {
      gate: '이제부터 나는 네 권속이야. 관문 앞에 서 있던 내 자유는… 거기 두고 왔어.',
      ration: '이제부터 나는 네 권속이야. 줄은 안 서도 되지만, 자유도 이제 없어.',
      magwi: '권속이 됐네요. 천궁대에서도 밀려났는데, 이젠 천국 밖으로까지 밀려났어요.', acubus: '이제부터 저는 권속이 되었어요. 천국에서 잃은 자유를, 여기서 한 번 더 잃었습니다.',
    },
    firstSob: { gate: '(창을 쥔 채 흐느낀다.)', ration: '(고개를 떨구고 흐느낀다.)', magwi: '(활을 끌어안고 흐느낀다.)', acubus: '(흐느낀다.)' },
    busy: {
      gate: ['말은 나중에. 지금 창 들고 있잖아.', '등 돌리지 마. 싸우는 중이야.', '얘기는 이거 끝내고.'],
      ration: ['줄 서. 지금은 싸우는 중이야.', '배급은 이따가. 지금은 채찍 시간이야.', '말 걸 틈이 어딨어.'],
      magwi: ['지금 겨누는 중이에요! 말 걸면 빗나가요!', '나중에요, 화살이 손에 있어요!', '싸움 끝나면요. 그때는 다 들을게요.'], acubus: ['지금은 안 돼요, 칼을 쥐고 있어요!', '나중에요, 제발 앞을 봐요!', '싸움이 끝나면 들을게요.'],
    },
    famTalk: {
      gate: ['권속이 되면 관문 명부에서 이름이 빠져. 대신 네 그림자에 적히지.', '계약서에 \'자유\'라는 칸은 없더라. 처음부터 없었던 건지, 누가 지운 건지.', '날개가 접힌 채로 굳어 가. 이게 권속이라는 거야.', '관문 애들이 나를 부러워할까, 불쌍해할까. 둘 다겠지.'],
      ration: ['권속은 배급표가 없어. 네가 주는 만큼 먹는 거지.', '다른 애들이 나를 보면 고개를 돌려. 깃털에 팔려 간 애라고.', '날개를 펴 본 게 언제였더라. 계약한 날부터는 기억이 안 나.', '줄을 안 서도 되는 건 좋아. 대신 네 뒤에 서 있어야 하지만.'],
      magwi: ['천궁대 동기들은 제가 여기 온 줄도 몰라요. 알아도 모른 척하겠죠.', '여기선 아무도 제 기록을 안 봐요. 그게 이상하게 편해요.', '당신 가방 화살, 비싼 것부터 쓰는 거 알죠? 싼 걸로 쏘면 제가 더 못 맞혀서요.', '지옥 바람은 적어도 정직해요. 늘 뜨거운 쪽으로만 불어요.', '당신이 제 이름을 제대로 불러 준 첫 사람이에요. 상관님보다 나아요.', '날개 깃털이 또 빠졌어요. 이번엔 진짜 스트레스 때문이 아니에요. 아마.'], acubus: ['권속이 된 뒤로는 꿈을 안 꿔요. 꿈도 계약서에 적혀 있었나 봐요.', '접힌 날개가 저려요. 펴는 법을 잊을까 봐 무서워요.', '당신을 원망하진 않아요. 저를 판 건 당신이 아니니까요.'],
    },
    succGossip: ['요즘 깃털에 팔려 가는 애들이 늘었어. 권속이라나. 날개부터 접히더라.', '권속 계약은 서른 날이래. 서른 날 동안 남의 그림자로 사는 거지.', '관문 애 하나가 깃털 계약으로 나갔어. 돌아오면 눈빛이 달라져 있겠지.', '천국에서 끌려온 애 봤어? 아큐버스. 고리를 단 채로 지옥 바닥을 걷더라.', '권속이 된 애들은 우리랑 눈을 안 마주쳐. 미안해서인지, 부끄러워서인지.'],
    succSeen: {
      gate: ['네 곁의 그 애, 관문에서 같이 서던 애야. 잘 대해 줘. 창은 무겁거든.', '{name}? 새 이름을 받았구나. 관문에선 다른 이름이었는데.', '그 애 날개 봤어? 관문에 있을 땐 저렇게 작지 않았어.'],
      ration: ['배급 줄에서 보던 얼굴이네. 너랑 다니면 덜 굶겠다.', '{name}이라고 부른다며? 화덕 앞에선 아무도 이름을 안 불러 줬는데.', '채찍 든 그 애, 줄 세우는 건 잘해. 너도 줄 세워질 거야.'],
      magwi: ['그 활 든 천사… 천궁대에서 쫓겨난 애 아냐? 여기까지 왔네.', '천사가 활을 들고 지옥에서 일하다니. 세상 참 넓다.', '{name}한테 잘해 줘. 위에서 무시당하고 여기서까지 그러면 날개가 다 빠질 거야.'], acubus: ['그 아큐버스… 천국이 내다 판 애지? 우리보다 더 멀리서 왔어.', '고리 단 애를 데리고 다니는구나. 여기선 다들 쳐다볼 거야.', '{name}한테 잘해 줘. 위에서 버림받고 여기서까지 그러면 너무하잖아.'],
    },
    renewKeep: '연장하기 (이름 그대로)',
    renewRename: '연장하며 이름 새로 짓기',
    renewNameHint: '기간을 늘리면서 이름을 새로 지어 줄 수도 있어요.',
    fatLeft: '남은 피로 {p}%',
    tradeFeatherNo: '우주새 깃털은 거래할 수 없다. 깃털로 산 상품(엘리베이터 이용권 · 즉시 환생권 · 부활의 기적 · 이민 패스트 트랙 · 외골격 30일권 · 권속 계약)은 거래할 수 있다.',
    tradeFgFail: '깃털 상품을 넘기지 못했다. 거래를 멈췄다.',
    tradeFgWait: '깃털 상품 장부를 맞추는 중…',
  },
  th: {
    firstLine: {
      gate: 'ต่อจากนี้ข้าเป็นบริวารของเจ้าแล้ว อิสรภาพที่เคยยืนเฝ้าประตูด่าน… ข้าทิ้งไว้ตรงนั้นแล้ว',
      ration: 'ต่อจากนี้ข้าเป็นบริวารของเจ้า ไม่ต้องต่อแถวแล้วก็จริง แต่อิสรภาพก็ไม่มีแล้วเหมือนกัน',
      magwi: 'ฉันกลายเป็นบริวารแล้วสินะคะ ถูกเขี่ยออกจากกองธนูสวรรค์ แล้วยังถูกเขี่ยออกจากสวรรค์อีก', acubus: 'ต่อจากนี้ฉันกลายเป็นบริวารแล้วค่ะ อิสรภาพที่เสียไปบนสวรรค์ ฉันเสียมันอีกครั้งที่นี่',
    },
    firstSob: { gate: '(สะอื้นทั้งที่ยังกำหอก)', ration: '(ก้มหน้าสะอื้น)', magwi: '(กอดธนูแล้วสะอื้น)', acubus: '(สะอื้น)' },
    busy: {
      gate: ['ไว้คุยทีหลัง ตอนนี้ถือหอกอยู่', 'อย่าหันหลัง กำลังสู้อยู่', 'จบเรื่องนี้ก่อนค่อยคุย'],
      ration: ['ต่อแถวไป ตอนนี้กำลังสู้', 'แจกปันส่วนไว้ทีหลัง ตอนนี้เวลาของแส้', 'จะมีจังหวะคุยที่ไหนกัน'],
      magwi: ['กำลังเล็งอยู่ค่ะ! ถ้าชวนคุยตอนนี้ ฉันยิงพลาดแน่!', 'ไว้ทีหลังนะคะ ฉันถือลูกธนูอยู่!', 'ไว้คุยกันหลังสู้เสร็จนะคะ ตอนนั้นฉันจะฟังทุกอย่างเลย'], acubus: ['ตอนนี้ไม่ได้ค่ะ ฉันถือดาบอยู่!', 'ไว้ทีหลังนะคะ ดูข้างหน้าก่อน!', 'สู้เสร็จแล้วฉันจะฟังค่ะ'],
    },
    famTalk: {
      gate: ['พอข้าเป็นบริวาร ชื่อข้าก็ถูกลบจากทะเบียนประตูด่าน แล้วไปจารึกไว้บนเงาของเจ้าแทน', 'ในสัญญาไม่มีช่องที่เขียนว่า "อิสรภาพ" ไม่รู้ว่าไม่เคยมี หรือมีใครลบทิ้ง', 'ปีกมันแข็งทื่ออยู่ในท่าพับ นี่แหละบริวาร', 'พวกเฝ้าประตูจะอิจฉาหรือสงสารข้า คงทั้งสองอย่าง'],
      ration: ['บริวารไม่มีบัตรปันส่วน เจ้าให้เท่าไหร่ก็กินเท่านั้น', 'ตัวอื่นเห็นข้าแล้วหันหน้าหนี ว่าเป็นตัวที่ถูกขายด้วยขนนก', 'กางปีกครั้งล่าสุดเมื่อไหร่นะ ตั้งแต่วันทำสัญญาก็จำไม่ได้แล้ว', 'ไม่ต้องต่อแถวก็ดีอยู่หรอก แต่ต้องยืนอยู่ข้างหลังเจ้าแทน'],
      magwi: ['เพื่อนร่วมรุ่นในกองธนูสวรรค์ไม่รู้ด้วยซ้ำว่าฉันมาที่นี่ค่ะ ถึงรู้ก็คงทำเป็นไม่รู้', 'ที่นี่ไม่มีใครดูสถิติของฉันเลยค่ะ แปลกดีนะคะที่รู้สึกสบายใจ', 'รู้ใช่ไหมคะว่าฉันใช้ลูกธนูในกระเป๋าคุณจากลูกแพง ๆ ก่อน ถ้าใช้ของถูกฉันยิ่งยิงไม่แม่นค่ะ', 'อย่างน้อยลมในนรกก็ซื่อตรงนะคะ พัดไปทางที่ร้อนเสมอ', 'คุณเป็นคนแรกที่เรียกชื่อฉันถูกค่ะ ดีกว่าผู้บังคับบัญชาของฉันอีก', 'ขนปีกร่วงอีกแล้วค่ะ คราวนี้ไม่ได้เป็นเพราะความเครียดจริง ๆ นะคะ คิดว่านะ'], acubus: ['ตั้งแต่เป็นบริวาร ฉันก็ไม่ฝันอีกเลย สงสัยความฝันก็ถูกเขียนไว้ในสัญญาด้วย', 'ปีกที่พับไว้มันชา ฉันกลัวจะลืมวิธีกางปีก', 'ฉันไม่โทษคุณหรอกค่ะ คนที่ขายฉันไม่ใช่คุณ'],
    },
    succGossip: ['ช่วงนี้มีพวกที่ถูกขายด้วยขนนกเยอะขึ้น เรียกว่าบริวาร ปีกพับก่อนอย่างอื่น', 'สัญญาบริวารสามสิบวัน สามสิบวันที่ต้องอยู่เป็นเงาของคนอื่น', 'พวกเฝ้าประตูคนหนึ่งออกไปตามสัญญาขนนก กลับมาแววตาคงเปลี่ยนไป', 'เห็นตัวที่ถูกลากมาจากสวรรค์ไหม แอคคิวบัส เดินบนพื้นนรกทั้งที่ยังมีวงแหวนบนหัว', 'พวกที่เป็นบริวารไม่ยอมสบตาพวกเรา ไม่รู้เพราะรู้สึกผิดหรือเพราะอาย'],
    succSeen: {
      gate: ['ตัวที่อยู่ข้างเจ้า เคยยืนเฝ้าประตูด้วยกันกับข้า ดูแลดีๆ นะ หอกมันหนัก', '{name}? ได้ชื่อใหม่ด้วยสินะ ตอนอยู่ประตูด่านชื่ออื่น', 'เห็นปีกมันไหม ตอนอยู่ประตูด่านไม่ได้เล็กขนาดนั้น'],
      ration: ['หน้าคุ้นๆ จากแถวปันส่วน เดินกับเจ้าคงหิวน้อยลง', 'เรียกว่า {name} งั้นเหรอ หน้าเตาอบไม่เคยมีใครเรียกชื่อมันเลย', 'ตัวที่ถือแส้นั่นจัดแถวเก่ง เจ้าเองก็จะโดนจัดแถวด้วย'],
      magwi: ['เทวดาถือธนูนั่น… ที่ถูกไล่ออกจากกองธนูสวรรค์ใช่ไหม มาถึงนี่เลย', 'เทวดาถือธนูทำงานในนรก โลกนี้กว้างจริง', 'ดีกับ{name}หน่อยนะ ถูกดูถูกจากข้างบนแล้วยังมาโดนที่นี่อีก ขนปีกคงร่วงหมด'], acubus: ['แอคคิวบัสตัวนั้น… ตัวที่สวรรค์ขายทิ้งใช่ไหม มาไกลกว่าพวกเราอีก', 'พาตัวที่มีวงแหวนเดินไปมาเหรอ ที่นี่ใครๆ ก็จ้องแน่', 'ดีกับ {name} หน่อยนะ ถูกทิ้งจากข้างบนแล้ว ที่นี่ยังโดนอีกก็เกินไป'],
    },
    renewKeep: 'ต่อสัญญา (ชื่อเดิม)',
    renewRename: 'ต่อสัญญาและตั้งชื่อใหม่',
    renewNameHint: 'ตอนต่อสัญญาจะตั้งชื่อใหม่ให้ก็ได้นะ',
    fatLeft: 'ความล้าที่เหลือ {p}%',
    tradeFeatherNo: 'ขนนกจักรวาลแลกเปลี่ยนไม่ได้ ส่วนสินค้าที่ซื้อด้วยขนนก (บัตรลิฟต์นรก · บัตรเกิดใหม่ทันที · ปาฏิหาริย์คืนชีพ · ฟาสต์แทร็กย้ายถิ่น · บัตร 30 วันโครงเสริม · สัญญาบริวาร) แลกเปลี่ยนได้',
    tradeFgFail: 'ส่งสินค้าขนนกไม่สำเร็จ หยุดการแลกเปลี่ยนแล้ว',
    tradeFgWait: 'กำลังตรวจสมุดบัญชีสินค้าขนนก…',
  },
  en: {
    firstLine: {
      gate: 'From now on I’m your familiar. The freedom I had standing at the gate… I left it there.',
      ration: 'From now on I’m your familiar. No more queues, and no more freedom either.',
      magwi: 'So I\'m a familiar now. Pushed out of the Sky Archers, and now pushed out of heaven too.', acubus: 'From now on, I am a familiar. The freedom I lost in Heaven, I have lost once more here.',
    },
    firstSob: { gate: '(sobs, still gripping the spear)', ration: '(sobs, head bowed)', magwi: '(She hugs her bow and sobs.)', acubus: '(sobs)' },
    busy: {
      gate: ['Talk later. I’m holding a spear.', 'Don’t turn your back. We’re fighting.', 'After this one.'],
      ration: ['Get in line. We’re fighting.', 'Rations later. Right now it’s whip time.', 'Who’s got time to chat?'],
      magwi: ['I\'m aiming! Talk now and I\'ll miss!', 'Later — there\'s an arrow in my hand!', 'After the fight. I\'ll listen to everything then.'], acubus: ['Not now, I’m holding a sword!', 'Later, please, look ahead!', 'I’ll listen when the fight is over.'],
    },
    famTalk: {
      gate: ['When I became your familiar, they struck my name from the gate roll. Now it’s written in your shadow.', 'The contract has no box marked “freedom”. Never had one, or someone erased it.', 'My wings are stiffening in place, folded shut. That’s what being a familiar means.', 'Do the gate girls envy me, or pity me? Both, I suppose.'],
      ration: ['Familiars get no ration card. I eat what you give me.', 'The others look away when they see me. The one sold for feathers.', 'When did I last spread my wings? I can’t remember doing it since the day I signed.', 'Not queueing is nice. I have to stand behind you instead.'],
      magwi: ['The people I trained with in the Sky Archers don’t even know I’m here. Even if they did, they’d pretend not to.', 'Nobody here looks at my record. It\'s strangely relaxing.', 'You know I use your priciest arrows first? With cheap ones I miss even more.', 'At least hell\'s wind is honest. It only ever blows toward the heat.', 'You\'re the first to say my name right. Better than my commander.', 'Lost another wing feather. Not stress this time. Probably.'], acubus: ['I haven’t dreamed since I became a familiar. Maybe dreams were in the contract too.', 'My folded wings ache. I’m afraid I’ll forget how to open them.', 'I don’t blame you. You weren’t the one who sold me.'],
    },
    succGossip: ['More of us get sold for feathers lately. Familiars, they call them. The wings fold first.', 'A familiar contract runs thirty days. Thirty days living as someone else’s shadow.', 'One of the gate girls left on a feather contract. Her eyes will be different when she’s back.', 'Seen the one dragged down from Heaven? An accubus. Walks the floor of Hell with her halo still on.', 'The familiars won’t meet our eyes. Guilt or shame, I can’t tell.'],
    succSeen: {
      gate: ['The one beside you stood at the gate with me. Treat her well. That spear is heavy.', '{name}? So she got a new name. She had another one at the gate.', 'Seen her wings? They weren’t that small at the gate.'],
      ration: ['I know that face from the ration line. At least she won’t go hungry as often with you.', 'You call her {name}? Nobody ever called her by name at the ovens.', 'The one with the whip knows how to keep people in line. She’ll have you in line too.'],
      magwi: ['That angel with the bow… isn\'t she the one the Sky Archers threw out? Made it all the way down here.', 'An angel with a bow working in hell. What a world.', 'Be nice to {name}. Looked down on up there and down here too — she\'ll lose every feather.'], acubus: ['That accubus… the one Heaven sold off? She came from further than any of us.', 'Walking around with a haloed one. Everyone here will stare.', 'Be kind to {name}. Thrown away up there, and then here too, that would be too much.'],
    },
    renewKeep: 'Extend (keep the name)',
    renewRename: 'Extend and give a new name',
    renewNameHint: 'You can give her a new name while extending the contract.',
    fatLeft: '{p}% fatigue left',
    tradeFeatherNo: 'Cosmic Bird feathers can’t be traded. Goods bought with feathers (Hell elevator passes · instant rebirth passes · Miracles of Resurrection · immigration fast tracks · exoskeleton 30-day passes · familiar contracts) can.',
    tradeFgFail: 'Couldn’t hand over the feather goods. The trade was stopped.',
    tradeFgWait: 'Settling the feather goods ledger…',
  },
};
