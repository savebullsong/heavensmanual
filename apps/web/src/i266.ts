/**
 * 266차 — 닳은 장비를 늘 보이게: 체력 막대 밑 작은 칩 (낀 장비 가운데 10% 이하로 닳은 것)
 */
import type { Lang } from './i18n.ts';

export interface Tx266 {
  /** {p} 남은 % */
  chip: string;
  /** 칩을 눌렀을 때 / 위에 얹었을 때 — {item} */
  tip: string;
  /** 267차: 소지품 단추가 붉을 때 위에 얹으면 */
  bagTip: string;
}

export const X266: Record<Lang, Tx266> = {
  ko: { chip: '내구 {p}%', tip: '{item} — 곧 박살난다. 대장장이에게 고쳐야 한다.', bagTip: '소지품 — 많이 닳은 장비가 있다' },
  th: { chip: 'ความทน {p}%', tip: '{item} — ใกล้พังแล้ว ต้องให้ช่างตีเหล็กซ่อม', bagTip: 'กระเป๋า — มีอุปกรณ์ที่สึกหรอมาก' },
  en: { chip: 'Durability {p}%', tip: '{item} — about to shatter. Have a smith repair it.', bagTip: 'Bag — some of your gear is badly worn' },
};
