// 207차: 대화 중에 맞으면 대화가 끊긴다 · 15층 갈증 금 (마지막으로 마신 뒤 시간이 갈수록 화면 가장자리부터 마른 흙처럼 갈라진다)
import type { Lang } from './i18n.ts';

export interface T207 {
  /** 대화하다 맞았다 */
  talkCut: string[];
  /** 갈증 금이 번질 때 (1단계 · 2단계 · 끝까지) */
  thirst: [string[], string[], string[]];
  /** 물을 마셔 금이 잦아들 때 */
  recede: string[];
}

export const X207: Record<Lang, T207> = {
  ko: {
    talkCut: [
      '얻어맞는 와중에 대화가 끊겼다.',
      '등 뒤에서 날아든 공격에 말이 끊겼다.',
      '맞고 있다. 이야기는 나중에.',
      '대화할 때가 아니다 — 공격받고 있다.',
      '말을 잇기도 전에 주먹이 먼저 날아왔다.',
    ],
    thirst: [
      [
        '혀가 입천장에 달라붙는다.',
        '침이 끈끈해졌다. 물 생각뿐이다.',
        '입술에 하얗게 소금기가 앉았다.',
        '목구멍에서 모래 긁히는 소리가 난다.',
        '마지막으로 마신 게 언제였더라.',
        '눈가가 따끔거린다. 눈물도 아끼는 몸이 됐다.',
      ],
      [
        '시야 가장자리가 마른 흙처럼 갈라진다.',
        '머리가 지끈거린다. 발밑의 금이 나를 따라온다.',
        '삼킬 침도 남지 않았다.',
        '물소리가 들린 것 같다가 이내 사라진다.',
        '갈라진 땅이 눈 속까지 기어 들어온다.',
        '입안이 바스락거린다. 숨에서 먼지 맛이 난다.',
      ],
      [
        '세상이 갈라진다. 물을 찾아야 한다.',
        '이 층의 주인이 왜 물을 가뒀는지 알 것 같다.',
        '한 모금이면 된다. 딱 한 모금.',
        '눈을 감아도 갈라진 금이 보인다.',
        '물소리꾼 찬샘을 찾아야 한다. 우물마다 귀를 대고 다니는 노인을.',
        '마른 땅이 나를 마신다.',
      ],
    ],
    recede: [
      '목을 타고 물이 내려간다. 갈라진 금이 잦아든다.',
      '한 모금에 세상이 다시 붙는다.',
      '갈라졌던 시야가 천천히 메워진다.',
      '물맛이 이렇게 달았던가.',
      '마른 흙에 비가 스미듯, 금이 지워진다.',
    ],
  },
  th: {
    talkCut: [
      'บทสนทนาขาดตอน เพราะกำลังถูกทุบอยู่',
      'การโจมตีจากด้านหลังตัดคำพูดขาดกลางคัน',
      'กำลังโดนตี ไว้ค่อยคุยทีหลัง',
      'ไม่ใช่เวลาคุย — กำลังถูกโจมตี',
      'ยังพูดไม่ทันจบ หมัดก็มาถึงก่อน',
    ],
    thirst: [
      [
        'ลิ้นติดเพดานปาก',
        'น้ำลายเหนียวหนืด คิดถึงแต่น้ำ',
        'ริมฝีปากมีคราบเกลือขาว ๆ เกาะ',
        'ในลำคอมีเสียงเหมือนทรายครูด',
        'ดื่มน้ำครั้งสุดท้ายเมื่อไหร่นะ',
        'ขอบตาแสบ ร่างกายเริ่มหวงแม้แต่น้ำตา',
      ],
      [
        'ขอบสายตาแตกระแหงเหมือนดินแห้ง',
        'หัวตุบ ๆ รอยแยกใต้เท้าตามมาติด ๆ',
        'ไม่เหลือแม้น้ำลายจะกลืน',
        'เหมือนได้ยินเสียงน้ำ แล้วก็เงียบหายไป',
        'ผืนดินแตกระแหงคืบคลานเข้ามาถึงในตา',
        'ในปากกรอบแกรบ ลมหายใจมีรสฝุ่น',
      ],
      [
        'โลกกำลังแตกออก ต้องหาน้ำให้ได้',
        'เริ่มเข้าใจแล้วว่าทำไมเจ้าของชั้นนี้ถึงกักน้ำไว้',
        'แค่อึกเดียวก็พอ อึกเดียวจริง ๆ',
        'หลับตาก็ยังเห็นรอยแยก',
        'ต้องตามหาชานแซม ผู้ฟังเสียงน้ำ — ชายชราที่เอาหูแนบบ่อทุกบ่อ',
        'ผืนดินแห้งกำลังดื่มฉัน',
      ],
    ],
    recede: [
      'น้ำไหลลงคอ รอยแยกค่อย ๆ จางลง',
      'อึกเดียว โลกก็กลับมาติดกันอีกครั้ง',
      'สายตาที่เคยแตกระแหงค่อย ๆ ถูกเติมเต็ม',
      'น้ำเคยหวานขนาดนี้เลยหรือ',
      'รอยแยกเลือนหายไป เหมือนฝนซึมลงดินแห้ง',
    ],
  },
  en: {
    talkCut: [
      'The talk breaks off — you are being hit.',
      'A blow from behind cuts your words short.',
      'You are under attack. Talk later.',
      'No time for talk — something is hitting you.',
      'A fist arrives before your next word does.',
    ],
    thirst: [
      [
        'Your tongue sticks to the roof of your mouth.',
        'Your spit has turned thick. All you can think of is water.',
        'Salt has dried white on your lips.',
        'Your throat rasps like sand.',
        'When did you last drink?',
        'Your eyes sting. Your body is saving even its tears.',
      ],
      [
        'The edges of your sight crack like dry mud.',
        'Your head throbs. The cracks underfoot follow you.',
        'There is no spit left to swallow.',
        'You think you hear water — then it is gone.',
        'The split earth is crawling into your eyes.',
        'Your mouth crackles. Your breath tastes of dust.',
      ],
      [
        'The world is splitting apart. Find water.',
        'You begin to understand why the lord of this floor locked the water away.',
        'One sip would do. Just one.',
        'Even with your eyes shut, you see the cracks.',
        'Find Chansaem the water-listener — the old man who puts his ear to every well.',
        'The dry ground is drinking you.',
      ],
    ],
    recede: [
      'Water runs down your throat. The cracks settle.',
      'One sip, and the world holds together again.',
      'The split edges of your sight slowly fill in.',
      'Was water always this sweet?',
      'The cracks fade like rain soaking into dry earth.',
    ],
  },
};
