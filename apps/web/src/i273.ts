/**
 * 273차 — 지옥 마을의 중립 영혼 · 장사꾼이 맞으면 일어나 맞선다 (마을 둘레를 넘어서는 쫓지 않고, 놓치면 제자리로 돌아가 앉는다)
 */
import type { Lang } from './i18n.ts';

export interface Tx273 {
  /** 앉아 있던 영혼이 맞고 일어설 때 */
  hnFight: string[];
  /** 장사꾼이 맞고 좌판에서 나올 때 */
  hnVendor: string[];
  /** 상대를 놓치고 제자리로 돌아갈 때 */
  hnBack: string[];
}

export const X273: Record<Lang, Tx273> = {
  ko: {
    hnFight: [
      '앉아 있는 사람을 치다니. 일어나 주지.',
      '여기서까지 이러기냐.',
      '쉬는 자리야. 손 치워.',
      '지옥에서 제일 싼 게 시비지. 좋아, 사 주마.',
      '몇백 년을 앉아 있었는데, 오늘은 일어나야겠군.',
      '불을 붙여? 나도 한때는 사람이었어.',
      '경비병 부를 것도 없지. 내가 갚는다.',
      '그래, 한판 붙자. 어차피 시간은 많아.',
    ],
    hnVendor: ['가게 앞에서 행패야?', '물건값 대신 주먹을 받아 가겠다는 거지.', '좌판 엎을 생각이면 각오해.'],
    hnBack: ['…가 버렸군. 다시 앉아야지.', '흥, 다음엔 안 봐준다.', '불이나 더 쬐자.'],
  },
  th: {
    hnFight: [
      'ตีคนที่นั่งอยู่เฉย ๆ เรอะ ได้ ข้าจะลุกให้',
      'มาก่อเรื่องถึงที่นี่เลยเรอะ',
      'ที่นี่เขาไว้พัก เอามือออกไป',
      'ในนรก ของที่ถูกที่สุดคือการหาเรื่อง ได้ ข้าซื้อเอง',
      'นั่งมาตั้งหลายร้อยปี วันนี้คงต้องลุกสักที',
      'จุดไฟใส่ข้าเรอะ ข้าก็เคยเป็นคนนะ',
      'ไม่ต้องเรียกยามหรอก ข้าเอาคืนเอง',
      'เอาสิ มาสักยก ยังไงเวลาก็เหลือเฟือ',
    ],
    hnVendor: ['มาอาละวาดหน้าร้านข้าเรอะ', 'จะรับกำปั้นแทนค่าของใช่ไหม', 'ถ้าคิดจะคว่ำแผงข้า ก็เตรียมตัวไว้'],
    hnBack: ['…ไปแล้วเรอะ นั่งต่อดีกว่า', 'ฮึ คราวหน้าไม่ปล่อยแล้ว', 'ไปผิงไฟต่อดีกว่า'],
  },
  en: {
    hnFight: [
      "Hitting a man who's sitting down? Fine. I'll get up.",
      'Even here? Really?',
      'This is where we rest. Hands off.',
      "Picking fights is the cheapest thing down here. Fine, I'm buying.",
      'Sat here a few hundred years. Guess today I stand.',
      'You set me on fire? I used to be a person too.',
      "No need for the guards. I'll pay you back myself.",
      "All right, let's go. I've got nothing but time.",
    ],
    hnVendor: ['Making trouble in front of my stall?', "So you'll take your change in fists.", 'Knock over my stall and see what happens.'],
    hnBack: ['…Gone. Back to sitting, then.', "Hmph. Next time I won't let it go.", 'Back to the fire.'],
  },
};
