// 128차 글자: 홍콩 코즈웨이베이 부두(다라 · 괴이한 싱시 · 로팅) · 천국 섬 끝의 왕자와 제비 · 오두막 쌍둥이의 혼잣말 · 마스크 팔이 소녀의 새 대화
import type { Lang } from './i18n.ts';

interface Tx128 {
  /** 부두에 들어설 때 장소 이름 아래 한 줄 */
  /** 코즈웨이베이에서 부두로 올라가기 전 묻는 창에 덧붙이는 한 줄 (센 적이 많은 곳) */
  daraName: string;
  daraSub: string;
  daraLook: string;
  /** 다라에게 말을 걸면 (처음엔 첫 줄 · 그 뒤로는 무작위) */
  daraLines: string[];
  princeName: string;
  princeSub: string;
  princeLook: string;
  /** 말을 걸면 두 줄 */
  princeLines: string[];
  swallowName: string;
  /** 쌍둥이 혼잣말 — [누구, 말] (boy 업이 · girl 난이 번갈아) */
  twinMono: ['boy' | 'girl', string][];
  /** 마스크 팔이 소녀: 묻는 말 둘 · 대답 · 그냥 갈 때 · 드물게 먼저 하는 말 */
  maskWhyQ: string;
  maskWhyA: string;
  maskDeathQ: string;
  maskDeathA: string;
  maskByeLines: string[];
  maskRare: string[];
  /** 괴이한 싱시 — 거리의 적 글 (gangText: singsi · singsiSub · …Look · …Lines · …Taunt · …Demand · …GiveUp) */
  singsi: string;
  singsiSub: string;
  singsiLook: string;
  singsiLines: string[];
  singsiTaunt: string[];
  singsiDemand: string[];
  singsiGiveUp: string[];
  /** 151차 무협소설 중독자 — 홍콩 부두의 거리의 적 (무에타이 파이터 자리) · 장우산이 검이다 */
  wuxia: string;
  wuxiaSub: string;
  wuxiaLook: string;
  wuxiaLines: string[];
  wuxiaTaunt: string[];
  wuxiaDemand: string[];
  wuxiaGiveUp: string[];
  /** 로팅이 바다에서 올라올 때 알림 */
  lotingRise: string;
}

export const X128: Record<Lang, Tx128> = {
  ko: {
    daraName: '다라',
    daraSub: '방파제에서 바다를 보는 여자',
    daraLook: '방파제 끝에 서서 바다만 본다. 소금기에 바랜 옷자락이 바람에 붙었다 떨어진다.',
    daraLines: [
      '남편은 물고기를 잡으러 떠났어요. 돌아오지 않아요. 저는 매일 부두에서 남편을 기다려요.',
      '저는 남편을 천 년 이상 기다리고 있어요.',
      '남편은 사람을 낚으러 떠났어요. 예수님처럼요.',
      '남편은 머나먼 세계로 떠난다고 했어요. 캐리비안 해적처럼요.',
      '남편은 데비 존스의 저승 같은 곳에 있다고 들었어요. 한심해요.',
    ],
    princeName: '왕자',
    princeSub: '섬 끝에 걸터앉은 금빛 왕자 · 곁에 제비 한 마리',
    princeLook: '금박이 군데군데 벗겨진 옷을 입고 섬 끝에 걸터앉아 있다. 두 다리가 허공에서 흔들린다. 어깨 곁에 제비가 앉아 있다.',
    princeLines: ['천국에서 내가 되살아난 걸까.', '원래의 나는 죽고 천국으로 카피된 걸까.'],
    swallowName: '제비',
    twinMono: [
      ['boy', '난 착한 일을 한 적이 없는데 왜 천국에 왔을까.'],
      ['girl', '우리 엄마가 착해서 천국에 온 거야.'],
      ['boy', '엄마가 누군데.'],
      ['girl', '우리 엄마천사는 노을 님이잖아.'],
      ['boy', '엄마도 아니고 천사도 아닐 거야.'],
      ['girl', '그렇긴 해.'],
    ],
    maskWhyQ: '지옥에 왜 왔어?',
    maskWhyA: '저는 살아서 행복해 보이는 집에 불을 질렀어요.',
    maskDeathQ: '너는 어떻게 죽었니?',
    maskDeathA: '저는 살아서 불행해 보이는 여자에게 불을 질렀어요.',
    maskByeLines: ['감기 조심하세요.', '화산재 조심하세요.', '안 사도 돼요. 저는 환생하고 싶지 않아요.'],
    maskRare: ['저는 죽어서 천국으로 가고 싶었어요. 근데 다시 현실로 왔어요.', '천국도 지옥도 존재하지 않아요. 그렇게 생각하지 않나요?'],
    singsi: '괴이한 싱시',
    singsiSub: '부두를 떠도는 사자탈',
    singsiLook: '사자탈을 쓴 춤꾼. 북소리도 없는데 발을 구른다. 탈 안이 너무 조용하다.',
    singsiLines: ['(사자탈이 고개를 갸웃한다. 눈꺼풀이 저 혼자 깜빡인다.)', '(징이 울린다. 아무도 치지 않았다.)', '(사자가 입을 딱딱 부딪친다.)'],
    singsiTaunt: ['둥— 둥— 창!', '(사자탈이 고개를 홱 돌려 당신을 본다.)', '(사자가 낮게 엎드려 다리를 구른다.)', '리시(利是)… 리시…'],
    singsiDemand: ['(사자가 입을 쩍 벌린다) 빨간 봉투… 내놔…', '푸른 잎과 빨간 봉투를 바쳐라.', '(탈 안에서 여러 사람의 목소리가 겹쳐 들린다.)'],
    singsiGiveUp: ['(북소리가 물가 쪽으로 멀어진다.)', '(사자탈이 춤을 추며 돌아선다.)'],
    wuxia: '무협소설 중독자', wuxiaSub: '자칭 강호의 협객 · 우산이 검이다',
    wuxiaLook: '접힌 장우산을 검처럼 허리에 찼다. 흰 러닝셔츠 위에 단추 없는 쿵후 저고리, 뒷주머니엔 귀퉁이가 닳은 무협지 세 권. 눈빛만은 진지하다.',
    wuxiaLines: ['오늘도 강호는 흉흉하구나.', '이 부두가 바로 무림의 끝자락이지.', '스승님은 책 속에 계신다. 3권 214쪽.', '내공은 밀크티로 채운다.'],
    wuxiaTaunt: ['거기 서라, 마두!', '우산검법 제일초 — 비 오는 날의 일격!', '미니버스 급정거 보법!', '딤섬 세 판 장풍!', '네놈의 사부는 누구냐!'],
    wuxiaDemand: ['협객에게 노잣돈은 예의다.', '강호의 규칙이다. 반은 내놓아라.'],
    wuxiaGiveUp: ['오늘은 내공이 모자라구나… 다음 권에서 보자.', '(우산을 펼쳐 쓰고 빗속으로 사라진다.)'],
    lotingRise: '부두 쪽 물이 크게 갈라진다 — 비늘 덮인 무언가가 올라왔다.',
  },
  th: {
    daraName: 'ดารา',
    daraSub: 'ผู้หญิงที่มองทะเลอยู่บนเขื่อนกันคลื่น',
    daraLook: 'ยืนอยู่ปลายเขื่อนกันคลื่น มองแต่ทะเล ชายเสื้อที่ซีดเพราะไอเกลือแนบตัวแล้วปลิวไปตามลม',
    daraLines: [
      'สามีฉันออกไปจับปลา แล้วก็ไม่กลับมา ฉันรอเขาที่ท่าเรือทุกวัน',
      'ฉันรอสามีมาเกินพันปีแล้ว',
      'สามีฉันออกไปจับคนแทนจับปลา เหมือนพระเยซู',
      'สามีบอกว่าจะไปโลกที่ห่างไกล เหมือนโจรสลัดแคริบเบียน',
      'ได้ยินมาว่าสามีอยู่ในที่คล้าย ๆ ปรโลกของเดวี่ โจนส์ค่ะ น่าสมเพชจริง ๆ',
    ],
    princeName: 'เจ้าชาย',
    princeSub: 'เจ้าชายสีทองนั่งห้อยขาที่ขอบเกาะ · มีนกนางแอ่นอยู่ข้าง ๆ',
    princeLook: 'สวมเสื้อที่ทองคำเปลวหลุดลอกเป็นหย่อม ๆ นั่งห้อยขาที่ขอบเกาะ ขาสองข้างแกว่งอยู่กลางอากาศ มีนกนางแอ่นเกาะอยู่ข้างไหล่',
    princeLines: ['ฉันฟื้นขึ้นมาในสวรรค์งั้นเหรอ', 'หรือตัวฉันจริง ๆ ตายไปแล้ว แล้วถูกก๊อปปี้ขึ้นมาบนสวรรค์'],
    swallowName: 'นกนางแอ่น',
    twinMono: [
      ['boy', 'ผมไม่เคยทำความดีเลย ทำไมถึงได้มาสวรรค์นะ'],
      ['girl', 'เพราะแม่เราใจดี เราเลยได้มาสวรรค์'],
      ['boy', 'แม่เราคือใคร'],
      ['girl', 'นางฟ้าแม่ของเราก็ท่านโนอึลไง'],
      ['boy', 'คงไม่ใช่ทั้งแม่และไม่ใช่นางฟ้าหรอก'],
      ['girl', 'ก็จริงแหละ'],
    ],
    maskWhyQ: 'ทำไมถึงมาตกนรก',
    maskWhyA: 'ตอนยังมีชีวิต ฉันจุดไฟเผาบ้านที่ดูมีความสุข',
    maskDeathQ: 'เธอตายยังไง',
    maskDeathA: 'ตอนยังมีชีวิต ฉันจุดไฟเผาผู้หญิงที่ดูไม่มีความสุข',
    maskByeLines: ['ระวังเป็นหวัดนะคะ', 'ระวังเถ้าภูเขาไฟนะคะ', 'ไม่ซื้อก็ได้ค่ะ ฉันไม่อยากเกิดใหม่หรอก'],
    maskRare: ['ฉันหวังว่าพอตายแล้วจะได้ไปสวรรค์ แต่กลับมาอยู่ในโลกจริงอีกค่ะ', 'สวรรค์ก็ไม่มี นรกก็ไม่มี คุณไม่คิดอย่างนั้นเหรอ'],
    singsi: 'ซิงซีประหลาด',
    singsiSub: 'หัวสิงโตที่เร่ร่อนอยู่ที่ท่าเรือ',
    singsiLook: 'นักเชิดสิงโตในหัวสิงโต ไม่มีเสียงกลองแต่ก็กระทืบเท้า ข้างในหัวเงียบเกินไป',
    singsiLines: ['(หัวสิงโตเอียงคอ เปลือกตากะพริบเอง)', '(ฆ้องดังขึ้น ทั้งที่ไม่มีใครตี)', '(สิงโตขบปากดังกึก ๆ)'],
    singsiTaunt: ['ตุ้ง— ตุ้ง— ฉ่าง!', '(หัวสิงโตหันขวับมามองคุณ)', '(สิงโตหมอบต่ำแล้วกระทืบเท้า)', 'หลี่ซี… หลี่ซี…'],
    singsiDemand: ['(สิงโตอ้าปากกว้าง) ซองแดง… เอามา…', 'ถวายใบผักเขียวกับซองแดงมา', '(ในหัวสิงโตมีเสียงหลายคนซ้อนกัน)'],
    singsiGiveUp: ['(เสียงกลองห่างออกไปทางริมน้ำ)', '(หัวสิงโตเชิดแล้วหันหลังกลับ)'],
    wuxia: 'คนติดนิยายกำลังภายใน', wuxiaSub: 'จอมยุทธ์ที่ตั้งตัวเอง · ร่มคือกระบี่',
    wuxiaLook: 'เหน็บร่มคันยาวที่หุบไว้ที่เอวเหมือนกระบี่ สวมเสื้อกังฟูไม่มีกระดุมทับเสื้อกล้ามขาว กระเป๋าหลังมีนิยายกำลังภายในมุมยับสามเล่ม แต่สายตาจริงจังมาก',
    wuxiaLines: ['วันนี้ยุทธภพก็ยังวุ่นวาย', 'ท่าเรือนี้แหละคือสุดขอบยุทธภพ', 'อาจารย์ของข้าอยู่ในหนังสือ เล่มสามหน้า 214', 'พลังภายในเติมด้วยชานม'],
    wuxiaTaunt: ['หยุดเดี๋ยวนี้ มารร้าย!', 'วิชากระบี่ร่ม กระบวนท่าที่หนึ่ง — ฟาดในวันฝนตก!', 'ท่าเท้ามินิบัสเบรกกะทันหัน!', 'ฝ่ามือติ่มซำสามเข่ง!', 'อาจารย์ของเจ้าคือใคร!'],
    wuxiaDemand: ['ค่าเดินทางให้จอมยุทธ์ถือเป็นมารยาท', 'กฎของยุทธภพ แบ่งมาครึ่งหนึ่ง'],
    wuxiaGiveUp: ['วันนี้พลังภายในไม่พอ… เจอกันเล่มหน้า', '(กางร่มแล้วหายไปในสายฝน)'],
    lotingRise: 'น้ำทางท่าเรือแยกออกกว้าง — มีบางอย่างที่มีเกล็ดขึ้นมา',
  },
  en: {
    daraName: 'Dara',
    daraSub: 'A woman watching the sea from the breakwater',
    daraLook: 'She stands at the end of the breakwater and only watches the sea. Her salt-faded hem clings and lifts in the wind.',
    daraLines: [
      'My husband went out to catch fish. He never came back. I wait for him at the pier every day.',
      'I have been waiting for my husband for more than a thousand years.',
      'My husband went off to fish for people. Like Jesus.',
      'My husband said he was leaving for a faraway world. Like the pirates of the Caribbean.',
      'I heard my husband’s somewhere like Davy Jones’s Locker. How pathetic.',
    ],
    princeName: 'The Prince',
    princeSub: 'A golden prince sitting on the island’s edge · a swallow at his side',
    princeLook: 'His clothes have lost their gold leaf in patches. He sits on the island’s edge, legs swinging over nothing. A swallow perches by his shoulder.',
    princeLines: ['Was I brought back to life in Heaven?', 'Or did the original me die and a copy end up in Heaven?'],
    swallowName: 'Swallow',
    twinMono: [
      ['boy', 'I never did anything good. Why did I end up in Heaven?'],
      ['girl', 'Because our mom is good, that’s why we’re here.'],
      ['boy', 'Who’s our mom, then?'],
      ['girl', 'Our mom-angel is Lady Noeul, silly.'],
      ['boy', 'She’s probably not our mom. Or an angel.'],
      ['girl', 'Fair enough.'],
    ],
    maskWhyQ: 'Why are you in Hell?',
    maskWhyA: 'When I was alive, I set fire to a house that looked happy.',
    maskDeathQ: 'How did you die?',
    maskDeathA: 'When I was alive, I set fire to a woman who looked unhappy.',
    maskByeLines: ['Don’t catch a cold.', 'Watch out for the volcanic ash.', 'You don’t have to buy. I don’t want to be reborn anyway.'],
    maskRare: ['I hoped I’d go to Heaven when I died. But I ended up back in the living world.', 'There’s no Heaven and no Hell. Don’t you think so?'],
    singsi: 'Uncanny Sing Si',
    singsiSub: 'A lion head roaming the pier',
    singsiLook: 'A dancer in a lion head. It stamps its feet with no drum playing. It is far too quiet inside the head.',
    singsiLines: ['(The lion head tilts. Its eyelids blink on their own.)', '(A gong sounds. Nobody struck it.)', '(The lion clacks its jaws.)'],
    singsiTaunt: ['Dong— dong— CHANG!', '(The lion head snaps round to look at you.)', '(The lion crouches low and stamps.)', 'Lai see… lai see…'],
    singsiDemand: ['(The lion gapes wide) Red envelope… give it…', 'Offer the green leaves and the red envelope.', '(Several voices overlap inside the lion mask.)'],
    singsiGiveUp: ['(The drumbeat fades toward the water.)', '(The lion dances and turns away.)'],
    wuxia: 'Wuxia-novel addict', wuxiaSub: 'Self-styled knight-errant · the umbrella is his sword',
    wuxiaLook: 'A long folded umbrella hangs at his hip like a sword. A buttonless kung fu jacket over a white vest, three dog-eared wuxia paperbacks in his back pocket. His eyes, at least, are dead serious.',
    wuxiaLines: ['The martial world is restless today.', 'This pier is the very edge of the jianghu.', 'My master lives in a book. Volume three, page 214.', 'I refill my inner energy with milk tea.'],
    wuxiaTaunt: ['Halt, fiend!', 'Umbrella Sword, first form — Strike of the Rainy Day!', 'Minibus Emergency-Brake Footwork!', 'Three-Basket Dim Sum Palm!', 'Who is your master?!'],
    wuxiaDemand: ['A coin for a knight-errant’s road is only polite.', 'Rule of the jianghu. Hand over half.'],
    wuxiaGiveUp: ['My inner energy runs low today… see you next volume.', '(He opens the umbrella and vanishes into the rain.)'],
    lotingRise: 'The water by the pier splits wide — something scaled has climbed out.',
  },
};
