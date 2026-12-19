/**
 * 237차 자동 회복과 체력의 끝: 목마름 · 굶주림 · 피로 · 부상 · 병으로 체력의 끝(천장)이 내려앉으면,
 * 자동 회복은 그 끝까지만 채우고 쉰다 (끝에 닿은 채로 회복품을 계속 먹어 치우던 것).
 * 단, 빠른 칸의 것이 그 끝을 들어 올리는 것(목마를 때 물 · 배고플 때 음식 · 다쳤을 때 붕대 · 앓을 때 약)이면 계속 쓴다.
 */
import type { Lang } from './i18n.ts';

export type CapWhy = 'thirst' | 'hunger' | 'fat' | 'inj' | 'sick';
export interface T237 { capped: string; why: Record<CapWhy, string> }

export const X237: Record<Lang, T237> = {
  ko: {
    capped: '체력이 {n}%에서 더 오르지 않는다 ({why}) — 자동 회복은 거기까지만',
    why: { thirst: '목이 마르다 · 물을 마셔야', hunger: '배가 고프다 · 먹어야', fat: '지쳤다 · 쉬어야', inj: '다쳤다 · 상처를 돌봐야', sick: '앓고 있다 · 약이 필요하다' },
  },
  th: {
    capped: 'พลังชีวิตขึ้นไม่เกิน {n}% ({why}) — ฟื้นฟูอัตโนมัติแค่ถึงตรงนั้น',
    why: { thirst: 'คอแห้ง · ต้องดื่มน้ำ', hunger: 'หิว · ต้องกิน', fat: 'เหนื่อย · ต้องพัก', inj: 'บาดเจ็บ · ต้องทำแผล', sick: 'ป่วย · ต้องกินยา' },
  },
  en: {
    capped: 'HP won’t rise past {n}% ({why}) — auto-heal stops there',
    why: { thirst: 'thirsty · drink water', hunger: 'hungry · eat something', fat: 'exhausted · rest', inj: 'injured · tend the wound', sick: 'sick · take medicine' },
  },
};
