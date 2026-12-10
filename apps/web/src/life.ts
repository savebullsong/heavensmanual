/**
 * 158차 생애: 이 몸의 나이 · 생애 단계 · 정해진 죽음의 날 · 병의 전조(최대 체력이 날마다 오르내리며 줄어든다)
 * - 현실에서 다시 태어나면(성체로 부활) 20~29세. 게임 1년 = 현실 30일이라 현실 1년이면 열두 살을 먹는다
 * - 죽음의 날은 태어날 때 정해진다: 현실 1년 ~ 3년 사이 아무 날 (현실은 머무는 곳이 아니라 지나가는 곳 — 게임의 중심은 지옥)
 * - 병은 그날보다 앞서 찾아온다 (급한 병 10일 · 오래 앓는 병 30일 · 노환 45일). 어떤 날은 괜찮다가 어떤 날은 더 나쁘다
 */
import { GAME_YEAR_MS, gameClock } from './clock.ts';
import type { Illness } from './i156b.ts';

export type Stage = 'young' | 'prime' | 'old';
export interface LifePlan { age0: number; end: number; ill: Illness }
const DAY = 864e5;

/** 병의 갈래 (전조 증상 글 묶음) */
export type IllGroup = 'cardio' | 'lung' | 'gut' | 'blood' | 'renal' | 'old';
export const ILL_GROUP: Record<Illness, IllGroup> = {
  heart: 'cardio', heartfail: 'cardio', stroke: 'cardio', aneurysm: 'cardio',
  lung: 'lung', pneumonia: 'lung', tb: 'lung',
  stomach: 'gut', colon: 'gut', pancreas: 'gut', liver: 'gut', cirrhosis: 'gut', cholangio: 'gut',
  leukemia: 'blood', sepsis: 'blood', dengue: 'blood',
  kidney: 'renal', diabetes: 'renal',
  natural: 'old',
};
/** 전조가 시작되는 때 (죽음의 날보다 며칠 앞) */
export function prodromeDays(k: Illness) {
  if (k === 'natural') return 45;
  return ['heart', 'stroke', 'aneurysm', 'sepsis', 'dengue', 'pneumonia'].includes(k) ? 10 : 30;
}

/** 새 몸의 생애를 정한다 — pick = 그 몸의 나이로 병을 고른다 (노환은 쉰 살이 넘어 죽을 때만) */
export function planLife(bornAt: number, pick: (ageAtDeath: number) => Illness, rnd = Math.random): LifePlan {
  const age0 = 20 + Math.floor(rnd() * 10);
  const end = bornAt + (365 + rnd() * 730) * DAY;
  const ill = pick(age0 + Math.floor((end - bornAt) / GAME_YEAR_MS));
  return { age0, end, ill };
}
export function ageAt(plan: LifePlan, bornAt: number, now = Date.now()) { return plan.age0 + Math.max(0, Math.floor((now - bornAt) / GAME_YEAR_MS)); }
export function stageOf(age: number): Stage { return age < 35 ? 'young' : age < 50 ? 'prime' : 'old'; }

/** 날마다 바뀌는 작은 주사위 (같은 날이면 같은 값) */
function dayDice(day: number, seed: number) { const s = Math.sin(day * 12.9898 + seed * 78.233) * 43758.5453; return s - Math.floor(s); }
export interface Sick { frac: number; day: number; mood: 'good' | 'bad' | 'mid'; p: number }
/**
 * 지금 병세 — frac = 최대 체력에서 잠기는 몫 (0이면 아직 멀쩡). 게임 하루(현실 2시간)마다 다시 굴린다.
 * 흐름은 날이 갈수록 무거워지고(마지막 날 약 55%), 넷에 하나는 '괜찮은 날'(거의 돌아온다) · 일곱에 하나는 '나쁜 날'(더 깊이)
 */
export function sickNow(plan: LifePlan | undefined, now = Date.now()): Sick | null {
  if (!plan) return null;
  const P = prodromeDays(plan.ill) * DAY, onset = plan.end - P;
  if (now < onset) return null;
  const p = Math.min(1, (now - onset) / P), day = gameClock(now).dayIdx, u = dayDice(day, plan.age0 * 31 + plan.end % 997);
  const trend = 0.06 + 0.5 * Math.pow(p, 1.3);
  const mood: Sick['mood'] = u < 0.25 && p < 0.95 ? 'good' : u > 0.86 ? 'bad' : 'mid';
  const frac = mood === 'good' ? trend * 0.22 : mood === 'bad' ? Math.min(0.72, trend * 1.45) : trend * (0.7 + 0.45 * u);
  return { frac: Math.round(frac * 100) / 100, day, mood, p };
}
