// 142차: 에틸라 강화가 실패할 때마다 내구도가 13%씩 깎인다 — 0%가 되면 무기는 박살나고, 방어구 · 장신구는 고치기 전까지 쓸 수 없다
import type { Lang } from './i18n.ts';

export interface Tx142 {
  /** 강화 줄 오른쪽 아랫줄의 남은 내구 (143차 후속: 한 줄로 붙이면 오른쪽 칸이 길어져 이름이 줄마다 다르게 접혔다) */
  enhDura: string;
  /** 실패 알림 (내구가 남았을 때) */
  enhFailDura: string;
  /** 실패로 무기가 박살났을 때 */
  enhFailShatter: string;
  /** 실패로 방어구 · 장신구가 부서졌을 때 */
  enhFailBroken: string;
  /** 뿌리기 전에 묻는 창: 이번 실패로 0%가 될 때 */
  enhWarnShatter: string;
  enhWarnBreak: string;
  /** 이미 부서진 것을 골랐을 때 */
  enhBroken: string;
  /** 강화 창 아래 규칙 줄에 덧붙인다 */
  enhRuleDura: string;
}

export const X142: Record<Lang, Tx142> = {
  ko: {
    enhDura: '내구 {d}%',
    enhFailDura: '가루가 반짝이다 흩어졌다. {item}의 내구도가 {c}% 깎였다 — 남은 내구 {d}%.',
    enhFailShatter: '가루가 터지듯 흩어지고 {item}이(가) 버티지 못했다. 박살났다.',
    enhFailBroken: '가루가 흩어지며 {item}이(가) 부서졌다. 고치기 전엔 쓸 수 없다.',
    enhWarnShatter: '남은 내구 {d}% — 실패하면 박살난다. 먼저 수리하자.',
    enhWarnBreak: '남은 내구 {d}% — 실패하면 부서져서 고치기 전까지 쓸 수 없다.',
    enhBroken: '{item}은(는) 부서져 있다. 먼저 고쳐야 가루가 붙는다.',
    enhRuleDura: '실패할 때마다 내구도가 1~13% 깎인다. 마지막 실패는 내구 1%를 남기고, 1%가 되면 수리하기 전까지 더스팅할 수 없다.',
  },
  th: {
    enhDura: 'ทนทาน {d}%',
    enhFailDura: 'ผงระยิบระยับแล้วกระจายหายไป ความทนทานของ {item} ลดลง {c}% — เหลือ {d}%',
    enhFailShatter: 'ผงแตกกระจาย {item} ทนไม่ไหว แตกละเอียดแล้ว',
    enhFailBroken: 'ผงกระจายหายไป {item} พังแล้ว ใช้ไม่ได้จนกว่าจะซ่อม',
    enhWarnShatter: 'ความทนทานเหลือ {d}% — ถ้าล้มเหลวจะแตกละเอียด ซ่อมก่อนดีกว่า',
    enhWarnBreak: 'ความทนทานเหลือ {d}% — ถ้าล้มเหลวจะพังและใช้ไม่ได้จนกว่าจะซ่อม',
    enhBroken: '{item} พังอยู่ ต้องซ่อมก่อนผงถึงจะติด',
    enhRuleDura: 'ล้มเหลวแต่ละครั้ง ความทนทานลด 1–13% ครั้งสุดท้ายจะเหลือไว้ 1% และเมื่อเหลือ 1% จะดัสติ้งไม่ได้จนกว่าจะซ่อม',
  },
  en: {
    enhDura: 'Dur. {d}%',
    enhFailDura: 'The powder glittered and scattered. {item} lost {c}% durability — {d}% left.',
    enhFailShatter: 'The powder burst apart and {item} gave way. Shattered.',
    enhFailBroken: 'The powder scattered and {item} broke. Useless until repaired.',
    enhWarnShatter: 'Only {d}% durability left — if this fails, it shatters. Repair first.',
    enhWarnBreak: 'Only {d}% durability left — if this fails, it breaks and is useless until repaired.',
    enhBroken: '{item} is broken. Repair it first — the powder won’t take.',
    enhRuleDura: 'Every failure costs 1–13% durability. The last failure leaves 1%, and at 1% you can’t dust again until it’s repaired.',
  },
};
