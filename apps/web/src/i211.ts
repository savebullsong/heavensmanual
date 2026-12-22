// 211차 글자: 피로 방지 물건을 먹거나 마실 때의 한 마디 (갈래마다 여러 줄) · 병원의 각성제
type Lang = 'ko' | 'th' | 'en';
type Kind = 'cup' | 'tea' | 'can' | 'pill' | 'hcup' | 'hcan' | 'hpill';

export const X211: Record<Lang, {
  /** 먹은 뒤 한 마디 — 뒤에 '각성 {m}분'이 붙는다 */
  awake: Record<Kind, string[]>;
  /** 각성이 붙는 꼬리 */
  awakeTail: string;
  /** 병원 · 의원: 각성제 처방 */
  clinicStim: string;
  clinicStimDone: string;
}> = {
  ko: {
    awake: {
      cup: ['쓴맛이 혀끝을 지나 눈꺼풀까지 올라온다.', '한 모금에 머릿속 안개가 반쯤 걷힌다.', '향만 맡아도 등이 펴진다.', '심장이 반 박자 빨라졌다. 할 수 있을 것 같다.', '잔을 내려놓자 세상이 조금 또렷해졌다.', '뜨거운 게 목을 타고 내려가 졸음을 밀어낸다.'],
      tea: ['달고 진한 차가 졸음을 살살 달랜다.', '찻잎의 쌉쌀함이 뒷목을 깨운다.', '한 잔에 어깨가 조금 가벼워진다.', '단맛 뒤에 남는 떫은맛이 정신을 붙잡는다.'],
      can: ['치익 — 캔을 따는 소리에 먼저 잠이 깬다.', '단맛과 탄산이 머리를 한 대 친다.', '손끝이 찌릿하다. 오늘은 버틸 수 있다.', '심장이 쿵쾅댄다. 몸은 지쳤는데 눈은 말똥하다.', '마지막 한 방울까지 털어 넣었다. 조금만 더.'],
      pill: ['알약이 목에 걸렸다가 넘어간다. 잠시 뒤, 눈이 크게 뜨인다.', '물도 없이 삼켰다. 쓴맛이 오래 남는다.', '머리가 차갑게 맑아진다. 이게 좋은 건지는 모르겠다.', '졸음이 문밖으로 밀려났다. 아직 문 앞에 서 있긴 하다.', '손이 조금 떨린다. 그래도 눈은 감기지 않는다.'],
      hcup: ['유황 냄새가 코를 찌른다. 그런데 정신은 번쩍 든다.', '혀가 데었다. 덕분에 잠이 달아났다.', '재 맛이 나는 쓴 커피. 지옥에서도 이것만은 정직하다.', '한 모금 넘기자 뜨거운 것이 발끝까지 퍼진다.', '황혼이 내린 잔이라 그런지, 등 뒤가 조금 따뜻하다.'],
      hcan: ['캔 안에서 무언가 끓는 소리가 난다. 마시자 눈앞이 붉게 번쩍인다.', '피 맛이 살짝 난다. 기분 탓이라고 믿기로 했다.', '탄산이 아니라 불씨가 터지는 것 같다. 잠이 다 타 버렸다.', '물장수가 웃던 이유를 알 것 같다. 심장이 북처럼 운다.', '목이 화끈하다. 이 층에서 버틸 힘이 조금 생겼다.'],
      hpill: ['검은 알약이 혀 위에서 녹으며 꿈의 맛을 지운다.', '삼키자마자 감긴 눈을 누가 억지로 벌리는 느낌이다.', '꿈을 꾸지 못하게 하는 약이라고 했다. 그게 벌인지 선물인지 모르겠다.', '머릿속에서 종이 울린다. 잠들 수 없을 것이다, 한동안은.', '약장수가 한 알만 먹으라고 했다. 이유를 알 것 같다.'],
    },
    awakeTail: '각성 {m}분',
    clinicStim: '각성제 처방 ({p})',
    clinicStimDone: '각성제를 받았다. 가방에 넣었다.',
  },
  th: {
    awake: {
      cup: ['ความขมไหลจากปลายลิ้นขึ้นไปถึงเปลือกตา', 'จิบเดียว หมอกในหัวจางไปครึ่งหนึ่ง', 'แค่ได้กลิ่นก็หลังตรงแล้ว', 'หัวใจเต้นเร็วขึ้นครึ่งจังหวะ น่าจะไหวอยู่', 'วางแก้วลง โลกดูชัดขึ้นนิดหนึ่ง', 'ความร้อนไหลลงคอ ผลักความง่วงออกไป'],
      tea: ['ชาหวานเข้มค่อย ๆ กล่อมความง่วง', 'ความฝาดของใบชาปลุกต้นคอ', 'แก้วเดียว บ่าเบาลงนิดหนึ่ง', 'รสฝาดที่ค้างหลังความหวานช่วยดึงสติไว้'],
      can: ['ฟู่ — เสียงเปิดกระป๋องปลุกก่อนเลย', 'ความหวานกับความซ่ากระแทกขึ้นหัวเต็ม ๆ', 'ปลายนิ้วชา ๆ วันนี้ยังไหว', 'หัวใจเต้นตึกตัก ตัวล้าแต่ตาแข็ง', 'เทหยดสุดท้ายลงคอ อีกนิดเดียว'],
      pill: ['เม็ดยาติดคอแล้วก็ไหลลงไป ครู่ต่อมา ตาเบิกกว้าง', 'กลืนโดยไม่มีน้ำ ความขมค้างอยู่นาน', 'หัวโล่งเย็นเฉียบ ไม่แน่ใจว่าดีหรือเปล่า', 'ความง่วงถูกผลักออกนอกประตู แต่ยังยืนอยู่หน้าประตู', 'มือสั่นนิดหน่อย แต่ตาไม่ยอมปิด'],
      hcup: ['กลิ่นกำมะถันแสบจมูก แต่สติกลับมาทันที', 'ลิ้นพอง เลยหายง่วงเสียเลย', 'กาแฟขมรสขี้เถ้า ในนรกมีแค่นี้แหละที่ซื่อตรง', 'กลืนลงไปแล้วความร้อนแผ่ไปถึงปลายเท้า', 'คงเพราะเป็นแก้วที่ฮวังฮนชงให้ หลังเลยอุ่นขึ้นนิดหนึ่ง'],
      hcan: ['ในกระป๋องมีเสียงอะไรเดือด ดื่มแล้วตาวาบเป็นสีแดง', 'มีรสเลือดนิด ๆ ขอเชื่อว่าคิดไปเอง', 'ไม่ใช่ฟองซ่า แต่เหมือนประกายไฟแตก ความง่วงไหม้หมดแล้ว', 'เข้าใจแล้วว่าทำไมคนขายน้ำถึงยิ้ม หัวใจเต้นดังราวกับเสียงกลอง', 'คอร้อนผ่าว มีแรงทนชั้นนี้ขึ้นมาอีกหน่อย'],
      hpill: ['เม็ดยาดำละลายบนลิ้น ลบรสของความฝัน', 'กลืนปุ๊บ เหมือนมีใครง้างเปลือกตาที่ปิดอยู่', 'เขาว่าเป็นยาที่ห้ามฝัน ไม่รู้ว่าเป็นโทษหรือของขวัญ', 'ในหัวมีเสียงระฆัง คงหลับไม่ได้ไปอีกพักใหญ่', 'คนขายยาบอกให้กินเม็ดเดียว ตอนนี้รู้แล้วว่าทำไม'],
    },
    awakeTail: 'ตื่นตัว {m} นาที',
    clinicStim: 'รับใบสั่งยาเม็ดคาเฟอีน ({p})',
    clinicStimDone: 'ได้รับยาเม็ดคาเฟอีนแล้ว ใส่กระเป๋าไว้',
  },
  en: {
    awake: {
      cup: ['The bitterness climbs from the tongue to the eyelids.', 'One sip and half the fog in your head lifts.', 'Just the smell straightens your back.', 'Your heart beats half a beat faster. You feel like you can do this.', 'You set the cup down and the world is a little sharper.', 'Something hot slides down and shoves the sleep aside.'],
      tea: ['Sweet, strong tea coaxes the drowsiness away.', 'The tannic bite wakes the back of your neck.', 'One cup, and your shoulders feel a bit lighter.', 'The sweetness fades, but the sharp aftertaste keeps you awake.'],
      can: ['Pssht — the can wakes you before the drink does.', 'Sugar and fizz knock you on the head.', 'Your fingertips tingle. You’ll make it through today.', 'Your heart pounds. You’re exhausted but wide awake.', 'You tip the very last drop into your mouth. Just a little longer.'],
      pill: ['The pill sticks, then goes down. A moment later your eyes snap open.', 'Swallowed dry. The bitterness lingers.', 'Your head goes cold and clear. Not sure that’s a good thing.', 'Sleep has been pushed out the door. It’s still standing on the step.', 'Your hands shake a little. Your eyes won’t close, though.'],
      hcup: ['Sulfur stings the nose. But your mind jolts awake.', 'You burned your tongue. That woke you right up.', 'Bitter coffee that tastes of ash. In Hell, at least this is honest.', 'One swallow and the heat spreads to your toes.', 'Maybe because Hwanghon poured it, your back feels a little warm.'],
      hcan: ['Something boils inside the can. You drink, and your vision flashes red.', 'A faint taste of blood. You decide it’s your imagination.', 'Not fizz — embers bursting. Your sleep has burned away.', 'Now you know why the water seller smiled. Your heart beats like a drum.', 'Your throat burns. You’ve got a little more in you for this floor.'],
      hpill: ['The black pill melts on your tongue and wipes away the taste of dreams.', 'The moment you swallow, it feels like someone pries your shut eyes open.', 'They said it keeps you from dreaming. Punishment or gift, you can’t tell.', 'A bell rings in your head. You won’t sleep, not for a while.', 'The pill seller said one only. Now you know why.'],
    },
    awakeTail: 'Alert {m} min',
    clinicStim: 'Get a prescription for stimulant pills ({p})',
    clinicStimDone: 'You got the stimulant pills. They’re in your bag.',
  },
};
