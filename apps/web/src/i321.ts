// 321차 글 — 14층 빵꼬다리 장수 두미 (살펴보기 · 말 걸기)
import type { Lang } from './i18n.ts';

export interface T321 { dumiLook: string; dumiShop: string; dumiBye: string }
export const X321: Record<Lang, T321> = {
  ko: {
    dumiLook: '머리카락까지 밀가루가 내려앉은 깡마른 남자. 내미는 빵은 죄다 꼬다리뿐이다. 온전한 빵이 있느냐고 물으면 말없이 화덕 쪽을 돌아본다. 팔뚝에 반달 모양으로 덴 자국이 있다.',
    dumiShop: '빵을 본다.', dumiBye: '그냥 간다.',
  },
  th: {
    dumiLook: 'ชายผอมกะหร่อง แป้งเกาะขาวไปถึงเส้นผม ขนมปังที่ยื่นให้มีแต่ส่วนปลายทั้งนั้น พอถามว่ามีเต็มก้อนไหม เขาก็หันไปมองเตาอบเงียบ ๆ ที่ท่อนแขนมีรอยไหม้รูปพระจันทร์ครึ่งซีก',
    dumiShop: 'ขอดูขนมปังหน่อย', dumiBye: 'ไปก่อนละ',
  },
  en: {
    dumiLook: 'A bone-thin man with flour settled even in his hair. Every piece of bread he holds out is a crust. Ask if he has a whole loaf and he only glances back at the ovens. His forearms carry burns shaped like half-moons.',
    dumiShop: 'Show me the bread.', dumiBye: 'I\'ll be going.',
  },
};
