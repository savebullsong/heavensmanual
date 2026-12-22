// 194차 글자: '아이'로 온 몸 — 가게 안에서 가끔 머리 위에 뜨는 속엣말 (처음은 늘 첫 줄)
import type { Lang } from './i18n.ts';

export interface T194 { child: string[] }

const ko: T194 = {
  child: [
    '아이의 몸이다.',
    '손이 작다. 주먹을 쥐어도 손바닥 안에 다 들어간다.',
    '계산대가 턱밑까지 온다.',
    '목소리가 높다. 내 목소리 같지 않다.',
    '세상이 한 뼘쯤 높아졌다.',
    '무릎에 딱지가 앉아 있다. 언제 넘어졌는지 모르겠다.',
    '신발 끈을 누가 묶어 줬을까. 두 번 감아 묶었다.',
    '어른들이 왜 다들 위에서 내려다보며 말하는지 알겠다.',
    '주머니에 사탕 껍질 하나. 이 몸의 것이었나 보다.',
    '걸음이 가볍다. 바닥이 나를 거의 느끼지 못한다.',
    '이 몸으로는 아무도 나를 무서워하지 않겠지.',
    '마네킹이 거인처럼 보인다.',
    '앞니 하나가 흔들린다.',
    '이 키로는 진열장 위 칸이 보이지 않는다.',
    '금방 배가 고파질 것 같은 몸이다.',
  ],
};
const th: T194 = {
  child: [
    'เป็นร่างของเด็ก',
    'มือเล็กนิดเดียว กำหมัดแล้วยังจมอยู่ในฝ่ามือ',
    'เคาน์เตอร์สูงถึงคาง',
    'เสียงแหลมสูง ไม่เหมือนเสียงตัวเองเลย',
    'โลกสูงขึ้นมาราวหนึ่งคืบ',
    'หัวเข่ามีสะเก็ดแผล จำไม่ได้ว่าล้มตอนไหน',
    'ใครผูกเชือกรองเท้าให้นะ ผูกปมสองชั้นเสียด้วย',
    'เข้าใจแล้วว่าทำไมผู้ใหญ่ชอบก้มลงมาพูด',
    'ในกระเป๋ามีกระดาษห่อลูกอมหนึ่งแผ่น คงเป็นของร่างนี้',
    'ก้าวเดินเบาหวิว พื้นแทบไม่รู้สึกถึงเรา',
    'ร่างแบบนี้คงไม่มีใครกลัว',
    'หุ่นโชว์ดูตัวใหญ่ราวยักษ์',
    'ฟันหน้าซี่หนึ่งโยก',
    'สูงแค่นี้มองไม่เห็นชั้นบนของตู้โชว์',
    'ร่างนี้คงหิวเร็ว',
  ],
};
const en: T194 = {
  child: [
    'A child\'s body.',
    'Small hands. A fist disappears inside the palm.',
    'The counter comes up to my chin.',
    'My voice is high. It doesn\'t sound like mine.',
    'The world has grown a hand\'s width taller.',
    'A scab on my knee. I don\'t remember falling.',
    'I wonder who tied my shoelaces. A double knot.',
    'Now I see why grown-ups always talk down from up there.',
    'A sweet wrapper in my pocket. This body\'s, I suppose.',
    'My steps are light. The floor barely notices me.',
    'Nobody will be afraid of me in this body.',
    'The mannequins look like giants.',
    'One of my front teeth is loose.',
    'At this height I can\'t see the top shelf.',
    'A body that will get hungry soon.',
  ],
};

export const X194: Record<Lang, T194> = { ko, th, en };
