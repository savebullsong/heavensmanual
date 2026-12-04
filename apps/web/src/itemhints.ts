/**
 * 99차 살펴보기로 보는 물건의 힌트 — 숨은 효과(망토 · 담요의 회복 · 걸음 · 눈치 · 불길, 화살의 꿰뚫기 · 불 · 붙잡기 · 거머리)는
 * 숫자로 적지 않는다. 돋보기를 들고 물건을 누르면 너무 곧바르지 않은 한두 마디로만 짐작하게 한다.
 */
import type { Lang } from './i18n.ts';
import type { ItemDef } from './items.ts';

type L3 = Record<Lang, string>;
const H: Record<string, L3> = {
  // 107차 우주새 깃털
  ujufeather: { ko: '빛에 비추면 깃털 너머로 별이 비친다. 무게가 없는데, 어쩐지 함부로 내려놓을 수가 없다.', th: 'พอส่องกับแสง ดวงดาวก็ลอดผ่านขนนกออกมา ไม่มีน้ำหนักเลย แต่กลับวางลงไม่ได้ง่าย ๆ', en: 'Hold it to the light and stars show through it. It weighs nothing, yet somehow you can’t bring yourself to put it down.' },
  // 등 칸 (망토 · 담요 · 숄)
  blanket: { ko: '덮고 앉아 있으면 숨이 금방 고르게 돌아올 것 같다. 좀약 냄새가 난다.', th: 'ห่มนั่งพักแล้วลมหายใจน่าจะกลับมาเป็นปกติเร็วขึ้น มีกลิ่นลูกเหม็นติดอยู่', en: 'Sit wrapped in it and your breathing might settle quicker. It smells of mothballs.' },
  poncho: { ko: '펄럭이는 자락이 등을 떠미는 것 같다. 발걸음이 조금 가벼워질 듯하다.', th: 'ชายผ้าที่ปลิวไสวเหมือนผลักหลังไปข้างหน้า ก้าวเดินน่าจะเบาขึ้นนิดหน่อย', en: 'The flapping hem seems to push at your back. Your steps might feel a little lighter.' },
  wrapcoat: { ko: '짙은 천이 그림자에 섞인다. 누가 나를 알아보는 데 한 박자 늦을 것 같다.', th: 'ผ้าสีเข้มกลืนไปกับเงา ใครจะจำเราได้คงช้าไปจังหวะหนึ่ง', en: 'The dark cloth melts into shadow. Anyone looking for you might be a beat late.' },
  hshroud: { ko: '이미 한 번 타 본 천이다. 불길도 이 천은 두 번 물지 않을 것 같다.', th: 'ผ้าผืนนี้เคยไหม้มาแล้วครั้งหนึ่ง ไฟคงไม่กัดมันซ้ำสอง', en: 'This cloth has burned once already. Flames may not bite it twice.' },
  hpelt: { ko: '짐승의 온기가 아직 남아 있다. 두르고 쉬면 상처가 빨리 아물 것 같다.', th: 'ยังมีไออุ่นของสัตว์หลงเหลือ ห่มพักแล้วแผลน่าจะหายเร็ว', en: "The beast's warmth still lingers. Rest under it and wounds might close faster." },
  hfeather: { ko: '걸음이 빨라지는 것 같고, 악마가 늦게 눈치 채는 것 같다.', th: 'ก้าวเดินเหมือนจะเร็วขึ้น และปีศาจเหมือนจะรู้ตัวช้าลง', en: 'Your steps seem quicker, and demons seem slower to notice you.' },
  hvshawl: { ko: '구름처럼 가볍다. 두르고 쉬면 몸이 금방 데워질 것 같다.', th: 'เบาเหมือนเมฆ ห่มไว้ตอนพักร่างกายน่าจะอุ่นขึ้นเร็ว', en: 'Light as cloud. Wrapped in it while resting, you might warm up faster.' },
  starcloak: { ko: '안감에서 별이 천천히 돈다. 쉬는 동안 그 별들이 몸을 채워 줄 것 같다.', th: 'ดวงดาวหมุนช้า ๆ อยู่ในซับใน ตอนพักดาวพวกนั้นคงเติมเต็มร่างกาย', en: 'Stars turn slowly in the lining. While you rest, they might fill you back up.' },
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
  drain: { ko: '맞힌 만큼 기운이 돌아올 것 같다.', th: 'ยิงโดนเท่าไรพลังน่าจะกลับมาเท่านั้น', en: 'What they take might flow back to you.' },
};
const PLAIN_ARROW: L3 = { ko: '평범한 화살이다. 특별한 기운은 느껴지지 않는다.', th: 'ลูกธนูธรรมดา ไม่รู้สึกถึงพลังอะไรเป็นพิเศษ', en: 'Ordinary arrows. Nothing special about them.' };
const PLAIN: Record<'weapon' | 'armor' | 'goods', L3> = {
  weapon: { ko: '쥐어 보니 무게가 정직하다. 숨긴 것은 없어 보인다.', th: 'จับดูแล้วน้ำหนักซื่อตรง ดูไม่มีอะไรซ่อนอยู่', en: 'It sits honestly in the hand. Nothing seems hidden.' },
  armor: { ko: '몸을 지켜 줄 만큼은 단단해 보인다. 그 이상은 없는 것 같다.', th: 'ดูแข็งแรงพอจะปกป้องร่างกาย นอกนั้นดูไม่มีอะไร', en: 'Sturdy enough to guard you. Nothing more, it seems.' },
  goods: { ko: '눈에 띄는 것은 없다. 보이는 그대로의 물건 같다.', th: 'ไม่เห็นอะไรพิเศษ ดูเป็นของธรรมดาอย่างที่เห็น', en: 'Nothing stands out. It seems to be just what it looks like.' },
};

/** 살펴보기 힌트 (강화한 물건은 바탕 물건의 힌트) */
export function itemHint(it: ItemDef, l: Lang): string {
  const k = (it.base ?? it.key).replace(/^hv:/, '');
  if (H[k]) return H[k][l];
  if (it.cape) { const fx = (['swift', 'quiet', 'regen', 'hazard'] as const).filter((f) => it.cape![f]); if (fx.length) return fx.map((f) => CAPE[f][l]).join(' '); }
  if (it.note === 'arrows') return it.arrowFx ? ARROW[it.arrowFx][l] : PLAIN_ARROW[l];
  return PLAIN[it.cat === 'weapon' ? 'weapon' : it.cat === 'armor' ? 'armor' : 'goods'][l];
}
