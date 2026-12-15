// 212차 글자: 무방비(자리 비움 · 졸음 · 노숙하며 잠듦)로 맞은 치명타의 한 마디 · 자리를 비운 사이 맞은 것
type Lang = 'ko' | 'th' | 'en';

export const X212: Record<Lang, {
  /** 졸다(서서 꾸벅 · 주저앉아 · 앉은 채) 급소를 맞았다 — 내 머리 위에 잠깐 */
  drowsyCrit: string[];
  /** 노숙하며 자다가 급소를 맞았다 */
  sleepCrit: string[];
  /** 돌아왔을 때: 자리를 비운 사이 맞은 수 */
  awayHurt: ((n: number) => string)[];
  /** 그중 치명타 (뒤에 붙는다) */
  awayCrit: ((c: number) => string)[];
}> = {
  ko: {
    drowsyCrit: [
      '졸다가 급소를 내줬다!',
      '눈을 뜨기도 전에 맞았다!',
      '꿈속까지 파고드는 한 방!',
      '잠결에 무방비로 맞았다!',
      '고개를 떨군 사이 정통으로!',
      '꾸벅하던 차에 제대로 걸렸다!',
      '잠이 확 깬다. 너무 늦게.',
      '침 흘리다 크게 한 대 맞았다!',
      '반쯤 감긴 눈으로는 피할 수 없다!',
      '졸음값을 비싸게 치렀다!',
    ],
    sleepCrit: [
      '자다가 걷어차였다!',
      '덮고 있던 것째로 짓밟혔다!',
      '잠든 몸에 정통으로 들어왔다!',
      '길바닥 잠의 값이다!',
      '꿈이 산산조각 났다!',
      '눈뜨자마자 별이 보인다!',
    ],
    awayHurt: [
      (n) => `자리를 비운 사이 ${n}번 맞았다.`,
      (n) => `창을 내려 둔 동안 누군가 ${n}번 손을 댔다.`,
      (n) => `없는 사이 몸이 ${n}번 얻어맞았다.`,
      (n) => `돌아와 보니 멍이 ${n}군데 늘었다.`,
    ],
    awayCrit: [
      (c) => ` 그중 ${c}번은 무방비로 급소에 들어왔다.`,
      (c) => ` ${c}번은 정통으로 들어왔다.`,
      (c) => ` 그중 ${c}번은 치명타였다.`,
    ],
  },
  th: {
    drowsyCrit: [
      'เผลอหลับ โดนจุดตายเข้าเต็ม ๆ!',
      'ยังไม่ทันลืมตาก็โดนแล้ว!',
      'หมัดเดียวทะลุเข้าไปถึงในฝัน!',
      'โดนตอนงัวเงีย ไม่ทันตั้งตัว!',
      'คอพับอยู่ เลยโดนเข้าจัง ๆ!',
      'กำลังสัปหงก เลยโดนเต็มแรง!',
      'ตาสว่างทันที แต่ช้าไปแล้ว',
      'น้ำลายยืดอยู่ดี ๆ ก็โดนหนัก!',
      'ตาปรือขนาดนี้ หลบไม่ทันหรอก!',
      'ง่วงครั้งนี้ต้องจ่ายแพง!',
    ],
    sleepCrit: [
      'นอนอยู่ดี ๆ โดนเตะเข้าให้!',
      'โดนเหยียบทั้งผ้าห่ม!',
      'ร่างที่หลับอยู่โดนเข้าเต็ม ๆ!',
      'นี่คือราคาของการนอนข้างถนน!',
      'ความฝันแตกกระจาย!',
      'ลืมตาปุ๊บ เห็นดาวเลย!',
    ],
    awayHurt: [
      (n) => `ระหว่างที่ไม่อยู่ โดนตีไป ${n} ครั้ง`,
      (n) => `ตอนพับหน้าจอไว้ มีใครบางคนลงมือ ${n} ครั้ง`,
      (n) => `ไม่อยู่แป๊บเดียว ร่างโดนซัดไป ${n} ครั้ง`,
      (n) => `กลับมาอีกที รอยช้ำเพิ่มขึ้น ${n} แห่ง`,
    ],
    awayCrit: [
      (c) => ` ในนั้น ${c} ครั้งเข้าจุดตายเพราะไม่ได้ระวังตัว`,
      (c) => ` ${c} ครั้งเข้าเต็ม ๆ`,
      (c) => ` ในนั้น ${c} ครั้งเป็นคริติคอล`,
    ],
  },
  en: {
    drowsyCrit: [
      'Caught napping, right in the weak spot!',
      'Hit before your eyes even opened!',
      'That one reached all the way into the dream!',
      'Struck half-asleep, wide open!',
      'Head nodding, and it landed clean!',
      'Mid-nod, and it caught you square!',
      'Wide awake now. Too late.',
      'Drooling one second, reeling the next!',
      "You can't dodge with your eyes half shut!",
      'That nap cost you dearly.',
    ],
    sleepCrit: [
      'Kicked awake where you lay!',
      'Trampled, blanket and all!',
      'It landed square on a sleeping body!',
      'The price of sleeping on the street!',
      'The dream shatters!',
      'You open your eyes to stars!',
    ],
    awayHurt: [
      (n) => (n === 1 ? 'While you were away, something hit you once.' : `While you were away, you were hit ${n} times.`),
      (n) => (n === 1 ? 'With the window down, someone struck you once.' : `With the window down, someone struck you ${n} times.`),
      (n) => (n === 1 ? 'You stepped away; your body took a blow.' : `You stepped away; your body took ${n} blows.`),
      (n) => (n === 1 ? 'You come back to a fresh bruise.' : `You come back to ${n} fresh bruises.`),
    ],
    awayCrit: [
      (c) => (c === 1 ? ' One found a weak spot. You were defenseless.' : ` ${c} of them found a weak spot. You were defenseless.`),
      (c) => (c === 1 ? ' One landed clean.' : ` ${c} landed clean.`),
      (c) => (c === 1 ? ' One was a critical hit.' : ` ${c} were critical hits.`),
    ],
  },
};
