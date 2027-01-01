/**
 * 99차 살펴보기로 보는 물건의 힌트 — 숨은 효과(망토 · 담요의 회복 · 걸음 · 눈치 · 불길, 화살의 꿰뚫기 · 불 · 붙잡기 · 거머리)는
 * 숫자로 적지 않는다. 돋보기를 들고 물건을 누르면 너무 곧바르지 않은 한두 마디로만 짐작하게 한다.
 */
import { ACC_HINT } from './i322.ts';
import { HINT330 } from './i330h.ts';
import { X334 } from './i334.ts';
import { isDeco } from './acc322.ts';
import type { Lang } from './i18n.ts';
import { awakeKind, type ItemDef } from './items.ts';

type L3 = Record<Lang, string>;
const H: Record<string, L3> = {
  // 146차 14층 반쪽빵 골목
  halfloaf: { ko: '반달 모양으로 잘린 빵. 먹을 수 없을 만큼 딱딱하다. 누군가의 몫이었다.', th: 'ขนมปังที่ถูกตัดเป็นรูปครึ่งจันทร์ แข็งจนกินไม่ได้ เคยเป็นส่วนของใครบางคน', en: 'Bread cut into a half-moon. Too hard to eat. It was somebody\'s share.' },
  twinmoon: { ko: '반달처럼 휜 칼 두 자루. 한 손에 하나씩 쥐면 방패 잡을 손이 남지 않는다. 대신 칼이 쉴 틈이 없을 것 같다.', th: 'ดาบโค้งเหมือนจันทร์ครึ่งเสี้ยวสองเล่ม ถือมือละเล่มก็ไม่เหลือมือถือโล่ แต่ดาบน่าจะไม่มีช่วงพักเลย', en: 'Two blades curved like half-moons. One in each hand leaves none for a shield — but the steel will hardly get a moment\'s rest.' },
  halfmoonpendant: { ko: '화덕에 찍힌 반달 자국을 그대로 떠낸 펜던트. 걸고 있으면 빈틈이 반쯤 보일 것 같다.', th: 'จี้ที่ถอดแบบรอยครึ่งจันทร์บนเตาอบ สวมไว้แล้วเหมือนจะมองเห็นช่องโหว่ได้ครึ่งหนึ่ง', en: 'A pendant cast straight from the half-moon scorch on an oven. Wearing it, you half-see the gaps in a guard.' },
  // 297차 무에타이 장비
  mongkol: { ko: '스승이 제자의 이마에 얹어 주는 머리띠. 실을 꼬는 동안 외운 말이 매듭마다 하나씩 들어 있다고 한다. 바닥에 내려놓지 말 것. 빈손일 때 가장 무겁다.', th: 'สายคาดศีรษะที่ครูสวมให้ศิษย์ ว่ากันว่าทุกปมมีคำที่ท่องไว้ตอนถักซ่อนอยู่ปมละคำ อย่าวางลงกับพื้น ยามมือเปล่ามันจะหนักที่สุด', en: 'A headband a teacher sets on a student. They say each knot holds one word spoken while it was braided. Never put it on the floor. It weighs the most when your hands are empty.' },
  prajioud: { ko: '두 팔에 감는 천. 싸우는 동안 곁에 없는 사람을 대신한다. 매듭을 조이면 주먹이 한 박자 먼저 나간다.', th: 'ผ้าที่พันต้นแขนสองข้าง แทนคนที่ไม่ได้อยู่ข้าง ๆ ตอนสู้ พอรัดปมให้แน่น หมัดจะออกเร็วขึ้นครึ่งจังหวะ', en: 'Cloth tied around both arms, standing in for someone who cannot be there. Pull the knot tight and your fists leave half a beat sooner.' },
  // 107차 우주새 깃털
  ujufeather: { ko: '빛에 비추면 깃털 너머로 별이 비친다. 무게가 없는데, 어쩐지 함부로 내려놓을 수가 없다.', th: 'พอส่องกับแสง ดวงดาวก็ลอดผ่านขนนกออกมา ไม่มีน้ำหนักเลย แต่กลับวางลงไม่ได้ง่าย ๆ', en: 'Hold it to the light and stars show through it. It weighs nothing, yet somehow you can’t bring yourself to put it down.' },
  // 212차: 꽝 복권 다발 — 거리의 적이 지니고 다니던 것 (팔 데는 있다)
  lottobundle: { ko: '고무줄로 묶인 꽝 복권 석 장. 누군가 끝까지 믿었던 숫자들이다. 쓸 데는 없지만, 이런 것도 사 가는 상인은 있다.', th: 'ลอตเตอรี่ไม่ถูกรางวัลสามใบมัดหนังยางไว้ เป็นตัวเลขที่ใครบางคนเชื่อจนวินาทีสุดท้าย ใช้ทำอะไรไม่ได้ แต่ก็ยังมีพ่อค้ารับซื้อ', en: 'Three losing tickets held with a rubber band. Numbers someone believed in to the end. Useless, but some merchant will still buy them.' },
  // 123차: 9층 멈춘 손목 시계 · 두목의 인장 반지
  h9watch: { ko: '바늘은 멈췄는데 손목에서 초침 소리가 난다. 차고 있으면 손이 조금 빨리 나갈 것 같다.', th: 'เข็มหยุดเดินแล้ว แต่ยังได้ยินเสียงเข็มวินาทีที่ข้อมือ สวมไว้แล้วมือน่าจะออกเร็วขึ้นนิดหน่อย', en: 'The hands have stopped, yet something ticks at your wrist. Wear it and your hands might strike a little quicker.' },
  signetring: { ko: '두목의 인장이 거꾸로 새겨져 있다. 끼고 있으면 손끝이 대담해질 것 같다.', th: 'ตราของหัวหน้าสลักกลับด้านไว้ สวมแล้วปลายนิ้วน่าจะกล้าขึ้น', en: "The boss's seal, carved in reverse. Wear it and your fingertips grow bolder." },
  // 등 칸 (망토 · 담요 · 숄)
  blanket: { ko: '덮고 앉아 있으면 숨이 금방 고르게 돌아올 것 같다. 좀약 냄새가 난다.', th: 'ห่มนั่งพักแล้วลมหายใจน่าจะกลับมาเป็นปกติเร็วขึ้น มีกลิ่นลูกเหม็นติดอยู่', en: 'Sit wrapped in it and your breathing might settle quicker. It smells of mothballs.' },
  poncho: { ko: '펄럭이는 자락이 등을 떠미는 것 같다. 발걸음이 조금 가벼워질 듯하다.', th: 'ชายผ้าที่ปลิวไสวเหมือนผลักหลังไปข้างหน้า ก้าวเดินน่าจะเบาขึ้นนิดหน่อย', en: 'The flapping hem seems to push at your back. Your steps might feel a little lighter.' },
  wrapcoat: { ko: '짙은 천이 그림자에 섞인다. 누가 나를 알아보는 데 한 박자 늦을 것 같다.', th: 'ผ้าสีเข้มกลืนไปกับเงา ใครจะจำเราได้คงช้าไปจังหวะหนึ่ง', en: 'The dark cloth melts into shadow. Anyone looking for you might be a beat late.' },
  hshroud: { ko: '이미 한 번 타 본 천이다. 불길도 이 천은 두 번 물지 않을 것 같다.', th: 'ผ้าผืนนี้เคยไหม้มาแล้วครั้งหนึ่ง ไฟคงไม่กัดมันซ้ำสอง', en: 'This cloth has burned once already. Flames may not bite it twice.' },
  hpelt: { ko: '짐승의 온기가 아직 남아 있다. 두르고 쉬면 상처가 빨리 아물 것 같다.', th: 'ยังมีไออุ่นของสัตว์หลงเหลือ ห่มพักแล้วแผลน่าจะหายเร็ว', en: "The beast's warmth still lingers. Rest under it and wounds might close faster." },
  hfeather: { ko: '걸음이 빨라지는 것 같고, 악마가 늦게 눈치 채는 것 같다.', th: 'ก้าวเดินเหมือนจะเร็วขึ้น และปีศาจเหมือนจะรู้ตัวช้าลง', en: 'Your steps seem quicker, and demons seem slower to notice you.' },
  hvshawl: { ko: '구름처럼 가볍다. 두르고 쉬면 몸이 금방 데워질 것 같다.', th: 'เบาเหมือนเมฆ ห่มไว้ตอนพักร่างกายน่าจะอุ่นขึ้นเร็ว', en: 'Light as cloud. Wrapped in it while resting, you might warm up faster.' },
  starcloak: { ko: '안감에서 별이 천천히 돈다. 쉬는 동안 그 별들이 몸을 채워 줄 것 같다.', th: 'ดวงดาวหมุนช้า ๆ อยู่ในซับใน ตอนพักดาวพวกนั้นคงเติมเต็มร่างกาย', en: 'Stars turn slowly in the lining. While you rest, they might fill you back up.' },
  hardencloak: { ko: '문지방을 지키던 자의 옷. 두르면 열두 번째 문까지는 아무도 나를 붙잡지 않을 것 같다.', th: 'เสื้อผ้าของผู้เฝ้าธรณีประตู สวมแล้วคงไม่มีใครรั้งเราไว้ได้จนถึงประตูที่สิบสอง', en: 'Worn by the one who kept the threshold. Wrapped in it, it feels as if no one will stop you — up to the twelfth door.' },
  wolfcloak: { ko: '늑대가 숨을 죽이던 법을 가죽이 아직 기억한다. 악마들이 한참 늦게 알아챌 것 같다.', th: 'หนังยังจำวิธีที่หมาป่ากลั้นหายใจได้ ปีศาจน่าจะรู้ตัวช้าไปมาก', en: 'The hide still remembers how the wolf held its breath. Demons might notice you far too late.' },
  // 화살
  steelarrows: { ko: '촉이 무겁고 단단하다. 두꺼운 껍데기도 뚫고 들어갈 것 같다.', th: 'หัวลูกธนูหนักและแข็ง น่าจะทะลวงเปลือกหนา ๆ ได้', en: "Heavy, hard heads. They look like they'd punch through a thick shell." },
  boneharrows: { ko: '누군가의 뼈를 깎은 촉. 단단한 것일수록 더 깊이 박힐 것 같다.', th: 'หัวลูกธนูทำจากกระดูกของใครสักคน ยิ่งของแข็งยิ่งน่าจะปักลึก', en: "Heads carved from someone's bone. The harder the target, the deeper they might sink." },
  firearrows: { ko: '깃 아래 기름 먹인 천이 감겨 있다. 맞으면 한동안 타오를 것 같다.', th: 'ใต้ขนหางพันผ้าชุบน้ำมันไว้ โดนแล้วน่าจะลุกไหม้ไปสักพัก', en: 'Oiled cloth wrapped below the fletching. Whatever they hit might burn for a while.' },
  brimarrows: { ko: '유황 냄새가 코를 찌른다. 박힌 자리가 오래 탈 것 같다.', th: 'กลิ่นกำมะถันฉุนจมูก ตรงที่ปักน่าจะไหม้นาน', en: 'The sulphur stings your nose. Where they land might smoulder a long time.' },
  sealarrows: { ko: '촉에 붉은 봉랍이 엉겨 있다. 맞으면 발이 끈적하게 붙잡힐 것 같다.', th: 'หัวลูกธนูเปื้อนครั่งสีแดง โดนแล้วเท้าน่าจะถูกตรึงเหนียว ๆ', en: 'Red sealing wax clots the heads. A hit might leave the feet stuck.' },
  leecharrows: { ko: '촉이 미지근하게 꿈틀거린다. 맞힌 만큼 기운이 내게 돌아올 것 같다.', th: 'หัวลูกธนูอุ่น ๆ และขยับได้ โดนเท่าไรพลังน่าจะไหลกลับมาหาเราเท่านั้น', en: 'The heads are lukewarm and twitch. What they take might flow back to you.' },
};
// 이름이 따로 없는 물건 — 숨은 효과의 갈래로 (새 망토 · 화살이 생겨도 무언가는 보인다)
const CAPE: Record<string, L3> = {
  regen: { ko: '두르고 쉬면 몸이 빨리 추슬러질 것 같다.', th: 'ห่มพักแล้วร่างกายน่าจะฟื้นเร็ว', en: 'Rest wrapped in it and you might recover faster.' },
  swift: { ko: '걸음이 조금 가벼워지는 것 같다.', th: 'ก้าวเดินเหมือนจะเบาขึ้นหน่อย', en: 'Your steps seem a little lighter.' },
  hazard: { ko: '불길 곁에서도 살갗이 덜 따가울 것 같다.', th: 'อยู่ใกล้ไฟผิวน่าจะแสบน้อยลง', en: 'Near flames, your skin might sting less.' },
  quiet: { ko: '악마가 늦게 눈치 채는 것 같다.', th: 'ปีศาจเหมือนจะรู้ตัวช้าลง', en: 'Demons seem slower to notice you.' },
};
const ARROW: Record<string, L3> = {
  pierce: { ko: '촉이 유난히 단단하다. 껍데기 두른 것도 뚫을 것 같다.', th: 'หัวลูกธนูแข็งเป็นพิเศษ น่าจะทะลวงของที่มีเปลือกได้', en: 'Unusually hard heads. They might punch through armor-shelled things.' },
  fire: { ko: '맞으면 한동안 타오를 것 같다.', th: 'โดนแล้วน่าจะลุกไหม้ไปสักพัก', en: 'Whatever they hit might burn for a while.' },
  slow: { ko: '맞으면 발이 붙잡힐 것 같다.', th: 'โดนแล้วเท้าน่าจะถูกตรึงไว้', en: 'A hit might leave the feet stuck.' },
  zap: { ko: '맞은 것 곁에 몰려 있던 것에게도 무언가 튈 것 같다.', th: 'ตัวที่ยืนเบียดอยู่ข้างๆ ตัวที่โดน น่าจะโดนลูกหลงไปด้วย', en: 'Whatever crowds around the one it hits might catch a share.' },
  drain: { ko: '맞힌 만큼 기운이 돌아올 것 같다.', th: 'ยิงโดนเท่าไรพลังน่าจะกลับมาเท่านั้น', en: 'What they take might flow back to you.' },
};
const PLAIN_ARROW: L3 = { ko: '평범한 화살이다. 특별한 기운은 느껴지지 않는다.', th: 'ลูกธนูธรรมดา ไม่รู้สึกถึงพลังอะไรเป็นพิเศษ', en: 'Ordinary arrows. Nothing special about them.' };
const PLAIN: Record<'weapon' | 'armor' | 'goods', L3> = {
  weapon: { ko: '쥐어 보니 무게가 정직하다. 숨긴 것은 없어 보인다.', th: 'จับดูแล้วน้ำหนักซื่อตรง ดูไม่มีอะไรซ่อนอยู่', en: 'It sits honestly in the hand. Nothing seems hidden.' },
  armor: { ko: '몸을 지켜 줄 만큼은 단단해 보인다. 그 이상은 없는 것 같다.', th: 'ดูแข็งแรงพอจะปกป้องร่างกาย นอกนั้นดูไม่มีอะไร', en: 'Sturdy enough to guard you. Nothing more, it seems.' },
  goods: { ko: '눈에 띄는 것은 없다. 보이는 그대로의 물건 같다.', th: 'ไม่เห็นอะไรพิเศษ ดูเป็นของธรรมดาอย่างที่เห็น', en: 'Nothing stands out. It seems to be just what it looks like.' },
};

/** 123차 세계를 건너는 물건 (별을 세는 자의 선물 · 검은 마스크) */
const CROSS: L3 = {
  ko: '어느 세계로 건너가도 몸에서 떨어지지 않을 것 같다. 그 밖의 힘은 보이지 않는다.',
  th: 'ดูเหมือนจะติดตัวไปไม่ว่าจะข้ามไปโลกไหน นอกจากนั้นไม่เห็นพลังอื่นใด',
  en: 'It looks like it would stay with you whichever world you cross into. No other power shows.',
};
/** 123차 종합 점검: 숨은 기능이 있는데 '그 이상은 없는 것 같다'로 나오던 물건들 — 기능마다 한 마디 (숫자는 적지 않는다) */
const FX: Record<'haste' | 'steal' | 'carry' | 'slow' | 'burn' | 'zap' | 'dr' | 'enhW' | 'reach' | 'range' | 'one' | 'smug' | 'costume', L3> = {
  haste: { ko: '차고 있으면 손이 조금 빨리 나갈 것 같다.', th: 'สวมไว้แล้วมือน่าจะออกเร็วขึ้นนิดหน่อย', en: 'Wear it and your hands might strike a little quicker.' },
  steal: { ko: '끼고 있으면 손끝이 대담해질 것 같다. 남의 물건에 손대기 좋은 날이 늘 듯하다.', th: 'สวมไว้แล้วปลายนิ้วน่าจะกล้าขึ้น วันที่เหมาะจะหยิบของคนอื่นน่าจะมีมากขึ้น', en: 'Wear it and your fingertips grow bolder. Good days for taking what is not yours may come more often.' },
  carry: { ko: '짐을 훨씬 많이 질 수 있을 것 같다.', th: 'น่าจะแบกของได้มากขึ้นอีกเยอะ', en: 'You could probably carry a good deal more.' },
  slow: { ko: '대신 끌고 다니면 걸음이 조금 무거워질 듯하다.', th: 'แต่ถ้าลากไปด้วย ก้าวเดินน่าจะหนักขึ้นหน่อย', en: 'Hauling it around might weigh your steps down a little.' },
  zap: { ko: '끝에서 푸른 불꽃이 튄다. 맞은 것은 잠깐 굳어 굼떠질 것 같다.', th: 'ปลายแส้มีประกายไฟสีฟ้าแลบออกมา ตัวที่โดนน่าจะชาแล้วขยับช้าลงไปครู่หนึ่ง', en: 'Blue sparks jump from the tip. Whatever it hits might seize up and move slowly for a moment.' },
  burn: { ko: '날에 불이 붙어 있다. 맞은 것은 한동안 탈 것 같다.', th: 'คมมีไฟลุกอยู่ สิ่งที่โดนน่าจะไหม้ไปสักพัก', en: 'Flame clings to it. Whatever it hits might burn for a while.' },
  dr: { ko: '맞아도 덜 아플 것 같다. 충격을 받아 내게 생겼다.', th: 'โดนแล้วน่าจะเจ็บน้อยลง ทำมาให้รับแรงกระแทก', en: 'Blows might hurt less. It is built to soak up the impact.' },
  enhW: { ko: '깃털처럼 가볍다. 다지면 다질수록 짐이 오히려 가벼워질 것 같다.', th: 'เบาเหมือนขนนก ยิ่งตีให้แกร่ง สัมภาระน่าจะยิ่งเบาลง', en: 'Light as a feather. The more it is hardened, the lighter your load might get.' },
  reach: { ko: '자루가 길다. 한두 걸음 떨어져서도 닿을 것 같다.', th: 'ด้ามยาว น่าจะเอื้อมถึงแม้ยืนห่างไปก้าวสองก้าว', en: 'A long reach. It might land from a step or two away.' },
  range: { ko: '아주 멀리까지 닿을 것 같다. 대신 한 발 쏘고 나면 숨을 고르게 생겼다.', th: 'น่าจะยิงได้ไกลมาก แต่ยิงนัดหนึ่งแล้วต้องพักหายใจ', en: 'It might reach very far. But after each shot it looks like you will need a breath.' },
  one: { ko: '세상에 하나뿐인 물건 같다. 둘을 지닐 수는 없을 것 같다.', th: 'ดูเหมือนเป็นของชิ้นเดียวในโลก คงมีสองชิ้นไม่ได้', en: 'It seems one of a kind. You could not hold two.' },
  smug: { ko: '다른 세계에서 몰래 건너온 물건이다. 현실이든 지옥이든 쓸 수 있지만, 천국에서는 안 될 것 같다.', th: 'ของที่ลักลอบข้ามมาจากอีกโลก ใช้ได้ทั้งโลกจริงและนรก แต่ในสวรรค์คงใช้ไม่ได้', en: 'Smuggled over from another world. It works on Earth or in Hell, but likely not in Heaven.' },
  costume: { ko: '입으면 차림 전체가 바뀐다. 몸을 지켜 주지는 않을 것 같다.', th: 'สวมแล้วการแต่งกายจะเปลี่ยนทั้งชุด แต่คงไม่ได้ช่วยป้องกันร่างกาย', en: 'Putting it on changes your whole look. It will not protect you.' },
};
export const USE: Record<NonNullable<ItemDef['use']>, L3> = {
  dimsum: { ko: '모라가 찐 것. 셋 중 무엇인지는 먹어 봐야 안다. 한 사람이 하나만 가질 수 있다.', th: 'โมรานึ่งเอง จะเป็นอันไหนในสามอย่างต้องกินดูถึงรู้ คนหนึ่งมีได้ชิ้นเดียว', en: 'Steamed by Mora. You only find out which of the three it is by eating it. One person can hold only one.' }, // 332차
    hpharm: { ko: '천국의 약이다. 아픈 데를 낫게 하는 게 아니라, 아팠던 기분을 잠깐 빌려준다.', th: 'ยาของสวรรค์ ไม่ได้รักษาอาการเจ็บ แต่ให้ยืมความรู้สึกตอนเคยเจ็บอยู่ครู่หนึ่ง', en: 'A heavenly medicine. It doesn’t cure what hurts — it lends you the feeling of having hurt, for a moment.' }, // 246차
  scent: { ko: '몸에 바르거나 연기를 쐬는 향이다. 숨이 고르게 쉬어지고 피로가 조금 풀릴 것 같다.', th: 'เป็นน้ำหอมสำหรับทาตัวหรืออบควัน น่าจะช่วยให้หายใจสม่ำเสมอและหายเหนื่อยลงบ้าง', en: 'A scent to dab on or to smoke your clothes in. It might even your breathing and ease a little fatigue.' }, // 230차 두바이 향
  throw: { ko: '핀을 뽑고 세 걸음 앞으로 던지면 되는 물건이다. 가까이 붙은 무리에게 던져야 값을 한다.', th: 'ดึงสลักแล้วขว้างไปข้างหน้าสามก้าวก็พอ ต้องขว้างใส่ฝูงที่เกาะกันอยู่ถึงจะคุ้ม', en: 'Pull the pin and throw it three steps ahead. Worth it only when they bunch up.' }, // 218차
  cloud: { ko: '포실포실 구름 냄새가 난다. 2층의 그 덩치라면 한입에 곯아떨어질 것 같다 — 아주 잠깐.', th: 'มีกลิ่นเมฆฟู ๆ ตัวโตชั้นสองคงหลับปุ๋ยในคำเดียว — แค่ครู่เดียว', en: 'It smells fluffy, like a cloud. That lump on the second floor would drop off in one bite — for a moment.' },
  tear: { ko: '눅눅하고 짜다. 아무도 없는 곳에서 먹어야 할 것 같다. 하루에 한 번이면 족하다.', th: 'ชื้นและเค็ม ดูเหมือนต้องกินในที่ที่ไม่มีใคร วันละครั้งก็พอแล้ว', en: 'Soggy and salty. It feels like something to eat where no one can see. Once a day is enough.' },
  diary: { ko: '펼쳐 읽으면 가장 가까운 우주새로 데려다줄 것 같다.', th: 'เปิดอ่านแล้วน่าจะพาไปยังร้านนกจักรวาลที่ใกล้ที่สุด', en: 'Read it and it might carry you to the nearest Cosmic Bird.' },
  marionette: { ko: '줄을 당기면 곁에서 함께 싸워 줄 것 같다. 실이 끊기기 전까지는.', th: 'ดึงเชือกแล้วน่าจะมาสู้อยู่ข้าง ๆ จนกว่าด้ายจะขาด', en: 'Pull the strings and it might fight at your side — until the thread snaps.' }, // 139차: 시간 제한이 없어졌다
  wear: { ko: '몸에 걸치는 물건이다.', th: 'เป็นของสำหรับสวมใส่', en: 'Something to wear.' },
  tame: { ko: '주문을 읽으면 사나운 것 하나쯤은 길들일 수 있을 것 같다.', th: 'อ่านคาถาแล้วน่าจะทำให้สัตว์ดุร้ายเชื่องได้สักตัว', en: 'Read the spell and you might tame one wild thing.' },
  letter: { ko: '봉투가 이상하게 무겁다. 보내려면 내 쪽에서 무언가를 크게 내줘야 할 것 같다. 하루에 한 번이 고작이겠다.', th: 'ซองหนักอย่างประหลาด ถ้าจะส่งคงต้องเสียอะไรไปมากโข วันละครั้งก็คงมากแล้ว', en: 'The envelope is strangely heavy. Sending it would cost you dearly — once a day at most.' },
  birdfeed: { ko: '우주새 앵무새가 좋아하는 먹이다. 사람이 먹으면 기분만 조금 좋아진다.', th: 'อาหารที่นกแก้วของร้านนกจักรวาลชอบ คนกินแล้วก็แค่อารมณ์ดีขึ้นนิดหน่อย', en: 'Food the Cosmic Bird parrot loves. A person who eats it only feels a little happier.' },
  ethyla: { ko: '장비를 더스팅하면 무언가 달라질 것 같다. 맨손으로 만지면 안 될 것 같은 빛이다.', th: 'ดัสติ้งอุปกรณ์แล้วน่าจะมีอะไรเปลี่ยนไป แสงแบบนี้ไม่น่าเอามือเปล่าแตะ', en: 'Dust gear with it and something might change. Not a glow you should touch bare-handed.' },
};
/** 211차 피로 방지 물건: 한동안 몸이 덜 지친다는 것을 넌지시 */
const AWAKE_HINT: Record<'cup' | 'tea' | 'can' | 'pill' | 'hcup' | 'hcan' | 'hpill', L3> = {
  cup: { ko: '한 잔이면 한동안 눈꺼풀이 가벼울 것 같다.', th: 'แก้วเดียวน่าจะทำให้เปลือกตาเบาไปพักหนึ่ง', en: 'One cup and your eyelids might stay light for a while.' },
  tea: { ko: '진하게 우렸다. 졸음을 조금은 밀어낼 것 같다.', th: 'ชงเข้มข้น น่าจะไล่ความง่วงได้นิดหน่อย', en: 'Steeped strong. It might push the drowsiness back a little.' },
  can: { ko: '캔에 번개가 그려져 있다. 지친 몸을 한동안 속일 수 있을 것 같다.', th: 'กระป๋องมีรูปสายฟ้า น่าจะหลอกร่างกายที่ล้าได้สักพัก', en: 'A lightning bolt on the can. It could fool a tired body for a while.' },
  pill: { ko: '작은 알약인데 효과는 오래갈 것 같다. 자주 먹을 건 못 된다.', th: 'เม็ดเล็ก แต่ดูออกฤทธิ์นาน ไม่ใช่ของที่ควรกินบ่อย', en: 'Tiny pills, but they look long-lasting. Not something to take often.' },
  hcup: { ko: '유황 김이 오른다. 마시면 한동안 졸 틈이 없을 것 같다.', th: 'ไอกำมะถันลอยขึ้น ดื่มแล้วคงไม่มีเวลาง่วงไปพักหนึ่ง', en: 'Sulfur steam rises. Drink it and there may be no room to doze for a while.' },
  hcan: { ko: '캔 속에서 무언가 끓는다. 지친 다리를 한동안 붙잡아 줄 것 같다.', th: 'มีอะไรเดือดอยู่ในกระป๋อง น่าจะประคองขาที่ล้าได้สักพัก', en: 'Something boils inside. It might hold up tired legs for a while.' },
  hpill: { ko: '꿈을 지우는 약이라고 한다. 한 알이면 오래 깨어 있을 것 같다.', th: 'ว่ากันว่าเป็นยาลบความฝัน เม็ดเดียวน่าจะตื่นได้นาน', en: 'They say it erases dreams. One pill and you might stay awake a long time.' },
};
/** 322차 장식용 표기 */
const DECO_TAG: L3 = { ko: '장식용.', th: 'มีไว้สวยอย่างเดียว ไม่มีผลในการต่อสู้', en: 'Ornament.' };
/** 살펴보기 힌트 (강화한 물건은 바탕 물건의 힌트) */
export function itemHint(it: ItemDef, l: Lang): string {
  const k = (it.base ?? it.key).replace(/^(?:hv:|sm:)+/, '');
  if (ACC_HINT[k]) return (isDeco(it) ? DECO_TAG[l] + ' ' : '') + ACC_HINT[k][l]; // 322차: 장식용은 장식용이라고
  if (H[k]) return H[k][l];
  if (/^dimg\d+$/.test(k)) return X334[l].dimLook; // 334차 나눔 딤섬: 열둘 모두 같은 글 (꽝을 알아볼 수 없게)
  if (HINT330[k]) return HINT330[k][l] + (it.use && it.use !== 'wear' && USE[it.use] ? ' ' + USE[it.use][l] : '') + (it.cross ? ' ' + CROSS[l] : ''); // 330차: 물건마다 하나씩 (세계를 건너는 물건은 그 까닭까지)
  if (isDeco(it)) return DECO_TAG[l];
  { const ak = awakeKind(k); if (ak) return AWAKE_HINT[ak][l]; } // 211차: 피로 방지 (숫자는 먹을 때만)
  if (it.cape) { const fx = (['swift', 'quiet', 'regen', 'hazard'] as const).filter((f) => it.cape![f]); if (fx.length) return fx.map((f) => CAPE[f][l]).join(' '); }
  if (it.note === 'arrows') return it.arrowFx ? ARROW[it.arrowFx][l] : PLAIN_ARROW[l];
  // 123차 종합 점검: 숨은 기능을 하나씩 (여럿이면 이어서)
  const parts: string[] = [];
  if (it.use && USE[it.use]) parts.push(USE[it.use][l]);
  if (it.costume) parts.push(FX.costume[l]);
  if (it.burn) parts.push(FX.burn[l]);
  if (it.zap) parts.push(FX.zap[l]);
  if (it.reach) parts.push(FX.reach[l]);
  if (it.range && it.range > 6) parts.push(FX.range[l]);
  if (it.haste) parts.push(FX.haste[l]);
  if (it.steal) parts.push(FX.steal[l]);
  if (it.dr) parts.push(FX.dr[l]);
  if (it.enhW) parts.push(FX.enhW[l]);
  if (it.carry) parts.push(FX.carry[l]);
  if (it.slow) parts.push(FX.slow[l]);
  if (it.one && !it.use) parts.push(FX.one[l]);
  if (it.smug) parts.push(FX.smug[l]);
  if (it.cross) parts.push(CROSS[l]); // 123차: 보랏빛 줄의 물건 — 세계를 건너도 몸에 남는다 (색이 다른 까닭을 살펴보기로)
  if (parts.length) return parts.join(' ');
  return PLAIN[it.cat === 'weapon' ? 'weapon' : it.cat === 'armor' ? 'armor' : 'goods'][l];
}
