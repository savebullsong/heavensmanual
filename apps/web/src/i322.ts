// 322차 글 — 새 전투 공식 (영혼 창의 두 줄 · 알림) · 장신구 (장식용 · 살펴보기 힌트)
import type { Lang } from './i18n.ts';

export interface T322 {
  /** 영혼 창: 방어력 곁의 작은 글 · '피격확률' 줄 (323차: 층 · 장소 표시 없이 어디서나 같은 값) */
  drSmall: string; hitRow: string; guardTip: string; guardTipReal: string; hitTip: string; hitTipReal: string;
  /** 익사자의 로켓이 눈을 떴다 */
  lastOn: string;
  /** 예전부터 하던 사람에게 한 번 */
  notes: string[];
  /** 장식용 장신구에 뿌린 가루를 돌려받았다 */
  refund: string;
}
export const X322: Record<Lang, T322> = {
  ko: {
    drSmall: '피해 −{n}%', hitRow: '피격확률',
    guardTip: '맨몸 10 + 방어구(투구부터 망토까지) + 영격의 절반. 높을수록 덜 맞고, 맞아도 덜 아프다. 장신구는 들어가지 않는다.',
    guardTipReal: '맨몸 10 + 방어구(투구부터 망토까지) + 육격의 절반. 높을수록 덜 맞고, 맞아도 덜 아프다. 장신구는 들어가지 않는다.',
    hitTip: '방어력에 민첩의 절반을 더해, 내 영격에 어울리는 악마의 명중과 견준 값. 더 깊은 층의 악마는 이보다 자주 맞히고 얕은 층의 악마는 덜 맞힌다. 아무리 단단해도 5% 아래로는 내려가지 않는다.',
    hitTipReal: '방어력에 민첩의 절반을 더해, 거리에서 시비를 거는 사람의 명중과 견준 값. 아무리 단단해도 5% 아래로는 내려가지 않는다.',
    lastOn: '로켓이 숨을 문다',
    notes: ['갑옷이 하는 일이 하나 늘었다. 방어력이 높으면 덜 맞고, 맞아도 덜 아프다.', '반지와 목걸이와 귀걸이는 더 이상 몸을 막아 주지 않는다. 대신 물건마다 하는 일이 하나씩 있다. 아무 일도 하지 않는 것은 장식용이다.', '손목 자리가 장갑에서 떨어져 나왔다. 이제 둘을 함께 낀다.'],
    refund: '장식용 장신구에 뿌렸던 가루가 도로 걷혔다. 순수한 에틸라 파우더 {n}개.',
  },
  th: {
    drSmall: 'ความเสียหาย −{n}%', hitRow: 'โอกาสโดนโจมตี',
    guardTip: 'ตัวเปล่า 10 + ชุดเกราะ (ตั้งแต่หมวกถึงผ้าคลุม) + ครึ่งหนึ่งของระดับวิญญาณ ยิ่งสูงยิ่งโดนน้อย และโดนแล้วก็เจ็บน้อยลง เครื่องประดับไม่นับ',
    guardTipReal: 'ตัวเปล่า 10 + ชุดเกราะ (ตั้งแต่หมวกถึงผ้าคลุม) + ครึ่งหนึ่งของระดับร่างกาย ยิ่งสูงยิ่งโดนน้อย และโดนแล้วก็เจ็บน้อยลง เครื่องประดับไม่นับ',
    hitTip: 'พลังป้องกันบวกครึ่งหนึ่งของความคล่องแคล่ว เทียบกับความแม่นของปีศาจที่สมน้ำสมเนื้อกับระดับวิญญาณของคุณ ปีศาจชั้นลึกกว่านี้จะโดนตัวบ่อยกว่า ชั้นตื้นกว่าจะโดนน้อยกว่า แข็งแกร่งแค่ไหนก็ไม่ต่ำกว่า 5%',
    hitTipReal: 'พลังป้องกันบวกครึ่งหนึ่งของความคล่องแคล่ว เทียบกับความแม่นของคนที่มาหาเรื่องบนถนน แข็งแกร่งแค่ไหนก็ไม่ต่ำกว่า 5%',
    lastOn: 'ล็อกเก็ตกลั้นลมหายใจไว้ให้',
    notes: ['เกราะทำหน้าที่เพิ่มอีกอย่าง พลังป้องกันสูงแล้วโดนน้อยลง และถึงโดนก็เจ็บน้อยลง', 'แหวน สร้อยคอ และต่างหูไม่ช่วยกันตัวอีกแล้ว แต่ละชิ้นมีหน้าที่ของมันเองหนึ่งอย่าง ชิ้นที่ไม่ทำอะไรเลยมีไว้สวยอย่างเดียว', 'ช่องข้อมือแยกออกจากถุงมือแล้ว ต่อไปนี้สวมพร้อมกันได้'],
    refund: 'ผงที่เคยโรยบนเครื่องประดับที่มีไว้สวยอย่างเดียว ถูกเก็บคืนมาแล้ว ผงเอทิลาบริสุทธิ์ {n} ชิ้น',
  },
  en: {
    drSmall: 'damage −{n}%', hitRow: 'Chance to be hit',
    guardTip: 'Bare body 10 + armour (helmet to cape) + half your soul rank. The higher it is, the less you are hit, and the less each hit hurts. Accessories do not count.',
    guardTipReal: 'Bare body 10 + armour (helmet to cape) + half your body level. The higher it is, the less you are hit, and the less each hit hurts. Accessories do not count.',
    hitTip: 'Your defense plus half your agility, set against a demon suited to your soul rank. Demons on deeper floors land more often than this, those on shallower floors less. However solid you are, it never drops below 5%.',
    hitTipReal: 'Your defense plus half your agility, set against someone picking a fight on the street. However solid you are, it never drops below 5%.',
    lastOn: 'The locket holds your breath',
    notes: ['Armour does one more thing now. With high defense you are hit less often, and each hit hurts less.', 'Rings, necklaces and earrings no longer shield the body. Each has one thing it does. The ones that do nothing are ornaments.', 'The wrist has come away from the gloves. You can wear both now.'],
    refund: 'The powder you put on ornaments has been gathered back up. Pure Ethyla powder ×{n}.',
  },
};

/** 장신구 살펴보기 — 하는 일은 넌지시 (수치는 물건 줄에). 장식용은 앞에 '장식용'이 붙는다 (itemhints.ts) */
export const ACC_HINT: Record<string, Record<Lang, string>> = {
  ashstud: { ko: '재를 뭉쳐 구운 구슬. 꺼져 가는 것 앞에 서면 구슬이 미지근해진다.', th: 'ลูกปัดปั้นจากเถ้าแล้วเผา พออยู่ต่อหน้าสิ่งที่ใกล้มอดดับ มันจะอุ่นขึ้นมา', en: 'A bead of packed, fired ash. It turns lukewarm in front of anything going out.' },
  bogspoon: { ko: '빈 식탁 밑에서 나온 숟가락. 이걸 걸고 삼키면 약이 바닥까지 내려가는 느낌이 든다.', th: 'ช้อนที่เจอใต้โต๊ะว่าง คล้องไว้แล้วกลืนยาลงไป รู้สึกเหมือนมันลงไปถึงก้นท้อง', en: 'A spoon from under an empty table. Wear it, and what you swallow seems to reach the very bottom.' },
  pawnring: { ko: '꼬리표가 아직 매달려 있다. 고치는 값을 부르려던 입이 꼬리표를 보고 한 번 멈춘다.', th: 'ป้ายราคายังห้อยอยู่ คนซ่อมกำลังจะบอกราคา เห็นป้ายแล้วก็ชะงักไปครั้งหนึ่ง', en: 'The tag is still on it. A mender about to name a price sees it and pauses.' },
  slagstud: { ko: '쇳물 한 방울이 귓불에서 식었다. 맞은 자리가 조금 늦게 뜨거워진다.', th: 'น้ำเหล็กหยดเดียวที่เย็นลงบนติ่งหู โดนตีแล้วกว่าจะร้อนก็ช้าไปนิด', en: 'One drop of molten iron, cooled on the lobe. The spot where you are struck burns a little late.' },
  whisperstud: { ko: '귀에 대면 누가 쉿, 하고 말한다. 내 발소리가 멀어진다.', th: 'แนบหูแล้วมีคนกระซิบว่า ชู่ว เสียงฝีเท้าของตัวเองห่างออกไป', en: 'Held to the ear, someone says hush. Your own footsteps grow distant.' },
  jailbangle: { ko: '반쪽만 끊긴 쇠고랑. 문을 지키는 것들이 이 소리를 들으면 주먹이 조금 무뎌진다.', th: 'ตรวนที่ขาดไปครึ่งเดียว พวกที่เฝ้าประตูได้ยินเสียงนี้แล้วหมัดจะทื่อลงนิดหน่อย', en: 'A shackle broken on one side only. The keepers of doors hear it, and their fists dull a little.' },
  twinring: { ko: '거울 속의 반지가 조금 늦게 움직인다. 한 쌍을 다 끼면 둘이 가끔 박자를 맞춘다.', th: 'แหวนในกระจกขยับช้ากว่านิดหนึ่ง สวมครบคู่แล้วบางครั้งมันจะขยับพร้อมกัน', en: 'The ring in the mirror moves a beat late. Wear the pair, and now and then they fall into step.' },
  drownlocket: { ko: '뚜껑이 물에 불어 열리지 않는다. 숨이 넘어갈 때쯤 안에서 누가 대신 숨을 참는다.', th: 'ฝาบวมน้ำจนเปิดไม่ออก ยามจะสิ้นลม มีใครข้างในกลั้นหายใจแทน', en: 'The lid is swollen shut with water. When your breath runs out, someone inside holds theirs for you.' },
  fenrzafang: { ko: '아직도 약한 쪽으로 기운다. 비틀거리는 상대 앞에서 끈이 팽팽해진다.', th: 'ยังเอนไปหาฝั่งที่อ่อนแอเสมอ พออีกฝ่ายเริ่มโซเซ เชือกจะตึงขึ้น', en: 'It still leans toward the weaker side. The cord goes taut in front of anything that staggers.' },
  stoppedwatch: { ko: '맞은 순간에 시계가 멈춘다. 아픔은 나중에 조금씩 온다.', th: 'นาฬิกาหยุดในจังหวะที่โดนตี ความเจ็บค่อย ๆ ตามมาทีหลัง', en: 'The watch stops at the moment of the blow. The pain comes later, a little at a time.' },
  moldring: { ko: '안쪽에 두 사람의 이름이 있었던 자국. 곁에 누가 있으면 곰팡이가 마른다.', th: 'ด้านในมีรอยที่เคยเป็นชื่อคนสองคน ถ้ามีใครอยู่ข้าง ๆ ราจะแห้ง', en: 'Inside, the trace of two names. The mould dries when someone is beside you.' },
  erasedtag: { ko: '이름 자리가 비어 있다. 부르려던 것들이 한 박자 망설인다.', th: 'ช่องชื่อว่างเปล่า สิ่งที่กำลังจะเรียกชื่อก็ลังเลไปจังหวะหนึ่ง', en: 'The space for a name is blank. Things about to call you hesitate for a beat.' },
  nationseal: { ko: '없어진 나라의 도장. 대장장이도 재단사도 이 문장을 보면 셈을 깎는다. 세금을 떼인 쪽의 얼굴이다.', th: 'ตราของประเทศที่หายไป ช่างเหล็กก็ดี ช่างตัดเสื้อก็ดี เห็นตรานี้แล้วลดราคาให้ ด้วยสีหน้าของคนที่เคยถูกเก็บภาษี', en: 'The seal of a country that is gone. Smith or tailor, they knock something off when they see it, with the face of someone once taxed.' },
  fallenstar: { ko: '모서리가 닿으면 무엇이든 조금 파인다. 갑옷도 그렇다.', th: 'ขอบของมันแตะอะไรก็บุ๋มลงไปนิดหนึ่ง เกราะก็เช่นกัน', en: 'Its edge leaves a small dent in whatever it touches. Armour too.' },
  dripring: { ko: '손가락 하나만 늘 젖어 있다. 목이 덜 타고, 마신 것이 멀리 간다.', th: 'นิ้วเดียวที่เปียกอยู่ตลอด คอแห้งช้าลง และสิ่งที่ดื่มเข้าไปไปได้ไกลกว่าเดิม', en: 'One finger is always wet. The throat dries slower, and what you drink goes further.' },
  thronetear: { ko: '빈 옥좌에서 떨어진 것. 왕이라 불리는 것들이 이걸 보면 손에 힘을 조금 뺀다.', th: 'ร่วงมาจากบัลลังก์ว่าง พวกที่ถูกเรียกว่าราชาเห็นมันแล้วจะผ่อนมือลงนิดหนึ่ง', en: 'Fallen from an empty throne. Things that are called king ease their grip a little at the sight of it.' },
  starlessring: { ko: '알 속에 별이 하나도 없다. 제대로 들어간 한 대가 유난히 깊다.', th: 'ในหัวแหวนไม่มีดาวสักดวง หมัดที่เข้าเต็ม ๆ จะลึกเป็นพิเศษ', en: 'Not one star in the stone. A blow that lands true goes strangely deep.' },
  amulet: { ko: '수없이 만져 글자가 닳았다. 걸고 다닌 사람은 큰 병 없이 늙었다고 한다.', th: 'ถูกลูบจนตัวอักษรเลือน ว่ากันว่าคนที่คล้องมันแก่ตัวลงโดยไม่เจ็บหนัก', en: 'Its letters are worn from touching. Whoever wore it is said to have grown old without a serious illness.' },
  // ── 장식용
  goldring: { ko: '진열장 불빛 아래에서 제일 잘 어울렸다.', th: 'ดูดีที่สุดตอนอยู่ใต้แสงไฟในตู้โชว์', en: 'It looked its best under the display lights.' },
  platinumband: { ko: '차갑고 무겁고 조용하다.', th: 'เย็น หนัก และเงียบ', en: 'Cold, heavy, quiet.' },
  diamondring: { ko: '창가로 가면 벽에 작은 무지개가 생긴다.', th: 'เดินไปใกล้หน้าต่าง บนผนังจะมีรุ้งเล็ก ๆ', en: 'By a window it throws a small rainbow on the wall.' },
  dxgoldring: { ko: '덩굴무늬가 끝없이 돈다. 시작한 데를 찾다 보면 한참이 간다.', th: 'ลายเถาวัลย์วนไม่รู้จบ หาจุดเริ่มต้นไปมา เวลาก็ผ่านไปนาน', en: 'The vine pattern runs on without end. Looking for where it starts takes a while.' },
  goldnecklace: { ko: '맞춤한 길이다. 셔츠 단추를 하나 더 풀게 된다.', th: 'ยาวกำลังดี จนอยากปลดกระดุมเสื้ออีกเม็ด', en: 'Just the right length. You find yourself undoing one more button.' },
  pearlnecklace: { ko: '걸수록 빛이 난다는 말이 있다. 넣어 두면 늙는다.', th: 'ว่ากันว่ายิ่งใส่ยิ่งเงา เก็บไว้เฉย ๆ มันจะแก่', en: 'They say pearls shine the more they are worn, and age in the drawer.' },
  dxgoldchain: { ko: '무게로 산 물건이다. 저울 눈금이 아직 기억난다.', th: 'ของที่ซื้อตามน้ำหนัก ยังจำเข็มตาชั่งได้อยู่', en: 'Bought by weight. You still remember where the needle stopped.' },
  dxgoldcoin: { ko: '쓰지 못하는 돈이 가장 반짝인다.', th: 'เงินที่ใช้ไม่ได้มักแวววาวที่สุด', en: 'Money you cannot spend shines the brightest.' },
  goldchain: { ko: '뜯긴 고리가 그대로다. 걸 수는 있지만 팔 생각이 먼저 든다.', th: 'ข้อที่ถูกกระชากขาดยังอยู่อย่างนั้น คล้องได้ แต่คิดจะขายก่อน', en: 'The torn link is still torn. You could wear it, but selling comes to mind first.' },
  goldhoops: { ko: '고개를 돌릴 때마다 귓가에서 작게 부딪는다.', th: 'หันหน้าทีไร ก็กระทบกันเบา ๆ ข้างหู', en: 'They knock softly by your ear each time you turn your head.' },
  diamondstuds: { ko: '작아서 아무도 말하지 않는데, 다들 본다.', th: 'เล็กจนไม่มีใครพูดถึง แต่ทุกคนมอง', en: 'Too small for anyone to mention. Everyone looks.' },
  dxgoldhoops: { ko: '초승달 두 개가 양쪽에서 기울어 있다.', th: 'จันทร์เสี้ยวสองดวงเอียงอยู่คนละข้าง', en: 'Two new moons, tilted one on each side.' },
  starveil: { ko: '두르면 목 언저리에 별이 천천히 돈다. 따뜻하지도 차갑지도 않다.', th: 'พันแล้วดาวจะหมุนช้า ๆ รอบคอ ไม่อุ่นและไม่เย็น', en: 'Stars turn slowly around your neck. It is neither warm nor cold.' },
  starmote: { ko: '떨어지고 남은 빛 한 톨. 어두운 데서 귀가 먼저 보인다.', th: 'แสงเม็ดเดียวที่เหลือจากการร่วงหล่น ในที่มืดคนจะเห็นหูก่อน', en: 'One grain of light left from the fall. In the dark, people see your ear first.' },
};
