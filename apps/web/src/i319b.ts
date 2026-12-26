// 319차 글 ③ — 재단사(지옥) · 사수의 활 수리 · 세탁소와 옷가게의 옷 수선 · 철물점
import type { Lang } from './i18n.ts';

export interface T319B {
  /** 누가 무엇을 고치나 — 수리 목록의 첫 줄 */
  line: { smith: string[]; tailor: string[]; archer: string[]; tools: string[]; cloth: string[] };
  /** 닳은 것이 있는데 여기서는 못 고치는 것 → 어디로 가야 하나 */
  go: { soft: string; bow: string; metal: string; softReal: string; metalReal: string };
  tailorHello: string[]; tailorMake: string; laundryOpt: string; mendTitle: string; hwangCloth: string;
}
export const X319B: Record<Lang, T319B> = {
  ko: {
    line: {
      smith: ['망치질 한 번마다 불티가 튄다. 쇠로 된 것만 고친다. 값은 닳은 층의 시세로 받는다.', '대장장이는 쇠만 만진다. 가죽을 내밀면 고개를 젓는다.'],
      tailor: ['굵은 바늘이 가죽을 뚫는 소리. 망토와 천, 가죽을 고친다. 값은 닳은 층의 시세로 받는다.', '재단사가 터진 솔기를 손끝으로 더듬는다. 꿰맨 자리는 원래보다 질기다.', '실을 이로 끊는다. "벗어. 입은 채로는 못 꿰매."'],
      archer: ['사수가 활을 받아 한쪽 눈을 감고 활대를 훑는다. 시위와 활대를 고친다.', '"소리부터 들어 보자." 시위를 한 번 튕기고는 고개를 끄덕인다.'],
      tools: ['철물점 주인이 돋보기를 끼고 날을 본다. 쇠붙이와 딱딱한 보호구만, 닳은 만큼만 받는다.', '연장통을 연다. "쇠는 내가 보고, 옷은 옷집이 보고."'],
      cloth: ['솔기를 뒤집어 보더니 고개를 끄덕인다. 외투와 옷, 가죽을 닳은 만큼만 받고 고친다.', '실패를 색깔별로 꺼내 옷감에 대 본다. 티 안 나게 해 준다고 한다.'],
    },
    go: { soft: '망토와 천, 가죽은 옆의 재단사가 고친다.', bow: '활은 사수에게 가져가자.', metal: '쇠로 된 것은 대장장이가 고친다.', softReal: '외투와 옷은 세탁소나 옷가게, 백화점 옷 매장에서 고친다.', metalReal: '무기와 딱딱한 보호구는 철물점에서 고친다.' },
    tailorHello: ['가죽은 산 놈 것이 좋아. 죽은 놈 가죽은 말을 안 들어.', '치수는 안 재. 눈으로 봤어. 어깨가 한쪽 처졌네.', '새것 줄까, 네 것 꿰맬까.', '구멍이 이 모양이면 창이네. 이빨이면 이렇게 안 나.'],
    tailorMake: '재료를 가져오면 지어 준다. 품삯은 따로다.', laundryOpt: '옷 수선을 맡긴다', mendTitle: '옷 수선',
    hwangCloth: '겉옷이 많이 해졌네요. 세탁소나 옷가게에 맡기시면 꿰매 드려요. 철물점에 가져가시면 웃으실 거예요.',
  },
  th: {
    line: {
      smith: ['ตีค้อนทีไรประกายไฟกระเด็น ซ่อมเฉพาะของที่เป็นเหล็ก คิดตามราคาของชั้นที่ของสึก', 'ช่างตีเหล็กจับแต่เหล็ก ยื่นหนังให้ก็ส่ายหน้า'],
      tailor: ['เสียงเข็มใหญ่ทะลุหนัง รับซ่อมผ้าคลุม ผ้า และหนัง คิดตามราคาของชั้นที่ของสึก', 'ช่างตัดเสื้อลูบตะเข็บที่ปริด้วยปลายนิ้ว ตรงที่เย็บแล้วเหนียวกว่าของเดิม', 'เธอกัดด้ายขาด "ถอดมา ใส่อยู่เย็บไม่ได้"'],
      archer: ['พลธนูรับธนูไป หลับตาข้างหนึ่งไล่ดูคัน ซ่อมทั้งสายและคันธนู', '"ขอฟังเสียงก่อน" ดีดสายทีหนึ่งแล้วพยักหน้า'],
      tools: ['เจ้าของร้านฮาร์ดแวร์ใส่แว่นขยายดูคม รับแต่ของเหล็กกับเครื่องป้องกันแข็งๆ คิดเงินเท่าที่สึก', 'เขาเปิดกล่องเครื่องมือ "เหล็กผมดูให้ เสื้อผ้าไปร้านเสื้อผ้า"'],
      cloth: ['พลิกดูตะเข็บแล้วพยักหน้า ซ่อมเสื้อคลุม เสื้อผ้า และหนัง คิดเงินเท่าที่สึก', 'หยิบหลอดด้ายทีละสีมาเทียบเนื้อผ้า บอกว่าจะเย็บให้ไม่เห็นรอย'],
    },
    go: { soft: 'ผ้าคลุม ผ้า และหนัง ช่างตัดเสื้อข้างๆ เป็นคนซ่อม', bow: 'ธนูเอาไปให้พลธนู', metal: 'ของที่เป็นเหล็ก ช่างตีเหล็กเป็นคนซ่อม', softReal: 'เสื้อผ้ากับโค้ทซ่อมที่ร้านซักรีด ร้านเสื้อผ้า หรือแผนกเสื้อผ้าในห้าง', metalReal: 'อาวุธกับเครื่องป้องกันแข็งๆ ซ่อมที่ร้านฮาร์ดแวร์' },
    tailorHello: ['หนังต้องมาจากตัวเป็นๆ หนังตัวตายมันดื้อ', 'ไม่ต้องวัดตัว ดูด้วยตาแล้ว ไหล่ตกข้างหนึ่งนะ', 'จะเอาของใหม่ หรือให้เย็บของเก่า', 'รูทรงนี้โดนหอก ถ้าโดนกัดจะไม่เป็นแบบนี้'],
    tailorMake: 'เอาวัสดุมาแล้วจะตัดให้ ค่าแรงคิดต่างหาก', laundryOpt: 'ฝากซ่อมเสื้อผ้า', mendTitle: 'ซ่อมเสื้อผ้า',
    hwangCloth: 'เสื้อคลุมขาดเยอะแล้วนะคะ เอาไปร้านซักรีดหรือร้านเสื้อผ้าเขาเย็บให้ได้ค่ะ ถ้าเอาไปร้านฮาร์ดแวร์เขาคงหัวเราะ',
  },
  en: {
    line: {
      smith: ['Sparks fly with every blow. Only iron gets mended here, priced by the floor where it wore down.', 'The smith touches iron and nothing else. Hold out leather and he shakes his head.'],
      tailor: ['A thick needle punches through hide. Cloaks, cloth and leather are mended here, priced by the floor where they wore down.', 'The tailor runs a fingertip along the split seam. A mended spot is tougher than it was before.', '"Take it off," she says, biting the thread. "I can\'t sew it on you."'],
      archer: ['The archer takes the bow, shuts one eye and looks down the limb. Strings and limbs are mended here.', '"Let me hear it first." One pluck of the string, then a nod.'],
      tools: ['The hardware man squints at the edge through a loupe. Metal and hard protection only, and he charges for the wear.', 'He opens the toolbox. "Iron is my job. Clothes go to the clothes shop."'],
      cloth: ['They turn the seam inside out and nod. Coats, clothes and leather, charged only for the wear.', 'Spools come out one colour at a time and get held against the fabric. You won\'t see the stitches, they say.'],
    },
    go: { soft: 'Cloaks, cloth and leather are mended by the tailor next door.', bow: 'Take the bow to the archer.', metal: 'Iron things are mended by the smith.', softReal: 'Coats and clothes are mended at a laundry, a clothes shop or a department store.', metalReal: 'Weapons and hard protection are mended at a hardware store.' },
    tailorHello: ['Hide should come off something living. Dead hide never listens.', "I don't measure. I've looked. One shoulder hangs lower.", 'Something new, or shall I stitch what you have?', 'A hole this shape was a spear. Teeth leave a different one.'],
    tailorMake: 'Bring the materials and it gets made. The labour is extra.', laundryOpt: 'Have clothes mended', mendTitle: 'Clothes repair',
    hwangCloth: 'Your coat is badly worn. A laundry or a clothes shop will stitch it up for you. Take it to the hardware store and they will laugh.',
  },
};
