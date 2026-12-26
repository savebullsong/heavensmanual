// 319차 글 ① — 레벨업 회복 · 닳은 장비의 혼잣말
import type { Lang } from './i18n.ts';

export interface T319A {
  cured: string[];
  /** 할 일의 경험치 · 영격 막대의 도움말 */
  expBoth: string; expSoul: string; soulTip: string;
  /** 무기만 위기 (쏘는 무기는 bow · gun) */
  wpn: string[]; bow: string[]; gun: string[]; fist: string[];
  /** 갑옷만 · 무기와 갑옷이 함께 위기 */
  arm: string[]; both: string[];
}
export const X319A: Record<Lang, T319A> = {
  ko: {
    expBoth: '육격과 영격 경험치 +{p}%', expSoul: '영격 경험치 +{p}%', soulTip: '영혼의 격입니다. 천국 · 지옥의 영격과 같고, 현실의 할 일을 끝낼 때도 오릅니다.',
    cured: ['레벨이 오르며 몸이 새로 채워진다. 상처도 열도 피로도 남지 않았다.', '묵은 상처가 닫히고 숨이 가벼워졌다.', '아팠던 자리를 더듬어 보니 말끔하다.', '방금 자고 일어난 몸 같다. 아픈 데가 없다.'],
    wpn: ['무기가 부서질 것 같다.', '무기가 버티지 못하고 있어.', '날이 다 나갔다. 베는 게 아니라 때리고 있어.', '손잡이까지 금이 갔다.', '한 번만 더 막으면 두 동강이다.', '휘두를 때마다 쇳소리가 갈라진다.', '이가 빠진 자리에 손가락이 들어간다.', '조금만 버텨 줘. 조금만 더.', '이 무기, 다음 놈까지 갈까.', '쇳가루가 손등에 떨어진다.', '자루가 헐거워. 휘두르다 날아가겠어.', '대장간이 어느 쪽이었지.', '무기를 아껴야 한다. 큰 놈한테만 쓰자.', '이걸 놓치면 맨손이다.', '날이 휘었다. 자꾸 빗나가는 게 내 탓이 아니었네.', '부러지는 소리가 먼저 들릴 것 같아.'],
    bow: ['시위가 올이 풀렸다.', '당길 때마다 활대가 운다.', '활대에 금이 갔다. 끝까지 못 당기겠어.', '시위가 끊어지면 내 뺨부터 맞겠지.', '화살은 남았는데 활이 먼저 죽겠다.', '사수한테 보여야 해. 이대로는 몇 발 못 쏜다.', '활이 한쪽으로 뒤틀렸다.', '조준한 데로 안 가. 활이 지쳤어.'],
    gun: ['총열이 덜덜 떤다.', '방아쇠가 자꾸 걸린다.', '노리쇠가 끝까지 안 물린다.', '다음 발이 앞으로 나갈지 뒤로 나갈지 모르겠다.', '총에서 탄내보다 쇳내가 더 난다.', '손볼 때를 한참 넘겼어.'],
    fist: ['주먹 덮개가 터졌다. 맨뼈가 닿는다.', '손마디 쇠가 다 우그러졌어.', '이 장갑, 몇 대 못 버틴다.'],
    arm: ['장비에 구멍이 날 것 같다.', '장비를 수리하지 않으면 박살날 거야.', '가슴팍이 벌어졌다. 바람이 든다.', '끈이 하나 남았다.', '이 틈으로 한 대만 들어오면 끝이야.', '걸을 때마다 조각이 떨어진다.', '맞은 데 또 맞으면 뚫린다.', '갑옷이 아니라 누더기를 걸치고 있네.', '방패가 막는 건지 내가 막는 건지.', '투구가 헛돈다. 고정쇠가 나갔어.', '고칠 돈이 얼마나 있더라.', '등 쪽이 서늘하다. 언제 찢어졌지.', '한 겹 남았다. 그 밑은 나야.', '오늘은 맞지 말자. 이 꼴로는 안 돼.'],
    both: ['장비에 구멍이 날 것 같다.', '장비를 수리하지 않으면 박살날 거야.', '무기도 갑옷도 한계다.', '성한 게 하나도 없어. 나까지 포함해서.', '이제 물러날 때다. 몸에 걸친 게 다 죽어 간다.', '부러지는 게 먼저일까, 뚫리는 게 먼저일까.', '손에 든 것도 입은 것도 넝마야.', '대장간까지만 가자. 거기까지만.', '돌아갈 길을 세어 두자. 이걸로는 오래 못 싸워.', '여기서 더 욕심내면 맨몸으로 걸어 나간다.', '덜그럭거린다. 온몸이 고철이야.', '하나만 더 잡고… 아니다, 고치고 오자.'],
  },
  th: {
    expBoth: 'ค่าประสบการณ์ร่างกายและวิญญาณ +{p}%', expSoul: 'ค่าประสบการณ์วิญญาณ +{p}%', soulTip: 'ระดับของวิญญาณ เป็นค่าเดียวกับในสวรรค์และนรก ทำงานในโลกจริงสำเร็จก็เพิ่มได้',
    cured: ['เลเวลขึ้น ร่างกายเหมือนถูกเติมใหม่ แผล ไข้ ความล้า หายไปหมด', 'แผลเก่าปิดสนิท หายใจก็เบาขึ้น', 'ลองคลำตรงที่เคยเจ็บ ไม่เหลืออะไรแล้ว', 'เหมือนเพิ่งตื่นนอนเต็มอิ่ม ไม่ปวดตรงไหนเลย'],
    wpn: ['อาวุธจะพังอยู่แล้ว', 'อาวุธมันจะไม่ไหวแล้ว', 'คมหมดเกลี้ยง นี่ไม่ได้ฟัน แค่ทุบ', 'ร้าวลามมาถึงด้ามแล้ว', 'รับอีกทีเดียวหักสองท่อนแน่', 'เหวี่ยงทีไร เสียงเหล็กแตกพร่าทุกที', 'รอยบิ่นใหญ่จนสอดนิ้วได้', 'ทนอีกนิดนะ อีกนิดเดียว', 'อาวุธนี่จะไปถึงตัวหน้าไหม', 'ผงเหล็กร่วงใส่หลังมือ', 'ด้ามหลวม เหวี่ยงแรงๆ มีหลุดมือแน่', 'โรงตีเหล็กอยู่ทางไหนนะ', 'ต้องออมอาวุธไว้ใช้กับตัวใหญ่', 'ถ้าอันนี้พัง ก็เหลือแต่มือเปล่า', 'ใบมันงอ ที่ฟันพลาดนี่ไม่ใช่ความผิดเรานี่', 'คงได้ยินเสียงหักก่อนรู้ตัว'],
    bow: ['สายธนูเริ่มลุ่ยแล้ว', 'ง้างทีไรคันธนูร้องทุกที', 'คันธนูร้าว ง้างสุดไม่ได้แล้ว', 'ถ้าสายขาด คงฟาดแก้มเราก่อน', 'ลูกธนูยังมี แต่ธนูจะตายก่อน', 'ต้องเอาไปให้พลธนูดู แบบนี้ยิงได้อีกไม่กี่ดอก', 'คันธนูบิดไปข้างหนึ่ง', 'เล็งตรงนี้แต่ไปตรงนั้น ธนูมันล้าแล้ว'],
    gun: ['ลำกล้องสั่นกึกๆ', 'ไกปืนติดบ่อยขึ้นทุกที', 'ลูกเลื่อนเข้าไม่สุด', 'นัดต่อไปไม่รู้จะออกหน้าหรือออกหลัง', 'กลิ่นเหล็กแรงกว่ากลิ่นดินปืนอีก', 'เลยเวลาซ่อมมานานแล้ว'],
    fist: ['สนับมือแตก กระดูกโดนเต็มๆ', 'เหล็กตรงข้อนิ้วบุบหมดแล้ว', 'ถุงมือนี่ทนได้อีกไม่กี่หมัด'],
    arm: ['ชุดเกราะจะทะลุอยู่แล้ว', 'ถ้าไม่ซ่อมของ มันแหลกแน่', 'ตรงอกแง้มออก ลมเข้า', 'เหลือสายรัดเส้นเดียว', 'โดนลอดช่องนี้ทีเดียวจบ', 'เดินทีไรชิ้นส่วนร่วงทุกที', 'โดนซ้ำที่เดิมอีกทีทะลุแน่', 'นี่ไม่ใช่เกราะแล้ว ผ้าขี้ริ้ว', 'โล่กันให้เรา หรือเรากันให้โล่กันแน่', 'หมวกหมุนได้ ตัวล็อกหลุดไปแล้ว', 'มีเงินซ่อมเหลือเท่าไรนะ', 'หลังเย็นวาบ ขาดตั้งแต่เมื่อไร', 'เหลือชั้นเดียว ใต้นั้นคือตัวเรา', 'วันนี้อย่าโดนเลยนะ สภาพนี้ไม่ไหว'],
    both: ['ชุดเกราะจะทะลุอยู่แล้ว', 'ถ้าไม่ซ่อมของ มันแหลกแน่', 'ทั้งอาวุธทั้งเกราะ สุดทางแล้ว', 'ไม่มีอะไรดีสักชิ้น รวมตัวเราด้วย', 'ได้เวลาถอย ของบนตัวจะตายกันหมด', 'อะไรจะไปก่อน หักหรือทะลุ', 'ของในมือกับของบนตัว เป็นเศษผ้าทั้งคู่', 'ไปให้ถึงโรงตีเหล็กก็พอ แค่นั้น', 'นับทางกลับไว้ดีกว่า สู้แบบนี้ได้อีกไม่นาน', 'โลภกว่านี้ได้เดินออกไปตัวเปล่าแน่', 'ดังกุกกักทั้งตัว เหมือนเศษเหล็กเดินได้', 'อีกตัวเดียว… ไม่เอาดีกว่า ไปซ่อมก่อน'],
  },
  en: {
    expBoth: 'Body and soul experience +{p}%', expSoul: 'Soul experience +{p}%', soulTip: 'The rank of your soul. It is the same rank as in Heaven and Hell, and finishing tasks in the living world raises it too.',
    cured: ['The new level fills you up again. No wounds, no fever, no tiredness left.', 'Old cuts close and breathing gets easy.', 'You feel for the sore spots. They are gone.', 'You feel like you just woke from a long sleep. Nothing hurts.'],
    wpn: ['This weapon is about to break.', "My weapon can't take much more.", "The edge is gone. I'm not cutting, I'm clubbing.", 'The crack has reached the grip.', 'One more block and it snaps in two.', 'It rings wrong every time I swing.', 'I can fit a finger in that notch.', 'Hold on. Just a little longer.', 'Will this last until the next one?', 'Iron dust keeps falling on my hand.', "The grip is loose. It'll fly off mid-swing.", 'Which way was the smithy?', 'Better save it for the big ones.', "If I lose this, it's bare hands.", "The blade's bent. So the misses weren't my fault.", "I'll probably hear it break before I feel it."],
    bow: ['The bowstring is fraying.', 'The bow groans every time I draw.', "There's a crack in the limb. I can't draw it all the way.", 'When that string goes, it gets my cheek first.', 'Plenty of arrows. The bow will die before they do.', 'The archer should see this. It has a few shots left.', 'The bow has twisted to one side.', "It doesn't go where I aim. The bow is tired."],
    gun: ['The barrel is rattling.', 'The trigger keeps sticking.', "The bolt won't close all the way.", 'No idea if the next shot goes forwards or backwards.', 'It smells more of iron than of powder.', "It's long overdue for repair."],
    fist: ["The knuckle guard has split. That's bone on bone.", 'The iron on my knuckles is crushed flat.', 'These gloves have a few punches left.'],
    arm: ['My gear is about to have a hole in it.', "If I don't get this repaired, it'll shatter.", 'The chest has come open. I can feel the wind.', 'One strap left.', "One hit through that gap and I'm done.", 'Pieces drop off when I walk.', 'Hit the same spot again and it goes through.', "This isn't armour any more. It's rags.", 'Is the shield covering me, or am I covering the shield?', 'The helmet spins. The clasp is gone.', 'How much do I have for repairs?', 'My back feels cold. When did that tear?', "One layer left. Under that, it's me.", "Let's not get hit today. Not like this."],
    both: ['My gear is about to have a hole in it.', "If I don't get this repaired, it'll shatter.", 'Weapon and armour, both at the end.', 'Nothing here is in one piece. Me included.', 'Time to pull back. Everything on me is dying.', 'Which goes first, the snap or the hole?', "What I hold and what I wear, it's all scrap.", 'Just as far as the smithy. Just that far.', "Count the way back. I can't fight long like this.", 'Get greedy now and I walk out with nothing on.', "I rattle when I move. I'm a walking scrap heap.", "One more and then… no. Repairs first."],
  },
};
