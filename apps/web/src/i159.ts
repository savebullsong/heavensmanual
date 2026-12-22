/**
 * 159차: 거리의 노인이 아주 가끔 혼자 쓰러진다 — 사망 전조의 한 마디(말풍선) → 잠깐 숨을 고르다 → 쓰러진다 → 곁의 행인이 놀라 부른다 → 조용히 사라진다.
 * {sp} = 먼저 간 짝을 부르는 말 (할아버지는 '여보', 할머니는 '영감') · {g} = 할아버지 · 할머니
 */
import type { Lang } from './i18n.ts';

export interface T159 {
  elderSay: string[];
  elderGasp: string[];
  bystander: string[];
  g: { m: string; f: string };
  sp: { m: string; f: string };
  /** 쓰러진 노인을 살펴보면 */
  goneLook: string;
}

const ko: T159 = {
  elderSay: [
    '아이고… 가슴이 왜 이렇게 조여 오나…',
    '숨이… 숨이 잘 안 쉬어지네…',
    '어지럽구먼. 하늘이 빙빙 도네…',
    '왼팔이 저리다… 이상하네…',
    '잠깐만… 잠깐만 쉬었다 가자…',
    '오늘따라 다리에 힘이 하나도 없네…',
    '머리가… 깨질 것 같아…',
    '{sp}… 마중 나왔구려…',
  ],
  elderGasp: ['허억…', '물… 물 좀…', '…'],
  bystander: ['{g}! 괜찮으세요?', '{g}! 눈 좀 떠 보세요!', '저기… 숨을 안 쉬시는 것 같은데…'],
  g: { m: '할아버지', f: '할머니' },
  sp: { m: '여보', f: '영감' },
  goneLook: '길 위에 누운 채 움직이지 않는다. 숨이 멎었다.',
};

const th: T159 = {
  elderSay: [
    'โอ๊ย… ทำไมแน่นหน้าอกอย่างนี้…',
    'หายใจ… หายใจไม่ค่อยออก…',
    'เวียนหัว ฟ้ามันหมุนไปหมด…',
    'แขนซ้ายชา… แปลกจัง…',
    'ขอพัก… ขอพักแป๊บนึงก่อน…',
    'วันนี้ขาไม่มีแรงเลย…',
    'หัว… หัวจะแตกแล้ว…',
    '{sp}… มารับฉันแล้วเหรอ…',
  ],
  elderGasp: ['อึก…', 'น้ำ… ขอน้ำหน่อย…', '…'],
  bystander: ['{g}! เป็นอะไรรึเปล่าครับ?', '{g}! ลืมตาหน่อย!', 'เอ่อ… เหมือนจะไม่หายใจแล้ว…'],
  g: { m: 'คุณตา', f: 'คุณยาย' },
  sp: { m: 'ที่รัก', f: 'ตา' },
  goneLook: 'นอนนิ่งอยู่บนทาง ไม่หายใจแล้ว',
};

const en: T159 = {
  elderSay: [
    'Oh… why is my chest so tight…',
    "Can't… can't catch my breath…",
    'So dizzy. The sky is spinning…',
    'My left arm is numb… strange…',
    'Just a moment… let me rest a moment…',
    'No strength in my legs today…',
    'My head… it’s splitting…',
    '{sp}… you came to meet me…',
  ],
  elderGasp: ['Hhh…', 'Water… some water…', '…'],
  bystander: ['{g}! Are you all right?', '{g}, open your eyes!', "Wait… I don't think they're breathing…"],
  g: { m: 'Sir', f: "Ma'am" },
  sp: { m: 'My dear', f: 'My dear husband' },
  goneLook: 'Lying still on the street. No longer breathing.',
};

export const X159: Record<Lang, T159> = { ko, th, en };
