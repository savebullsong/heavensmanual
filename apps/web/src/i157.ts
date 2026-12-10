/**
 * 157차: 벼랑 끝 · 물가 · 공사 중인 맨홀에서 거듭 누르면 몸을 던진다 (추락사 · 익사) · 투자금을 찾을 때의 세금 · 전생 투자 정산
 * 같은 곳을 세 번 누르면 들어간다 — 첫 번째는 곁에 멈춰 서서 한 생각, 두 번째는 다시 묻는 생각, 세 번째에 몸을 던진다.
 */
import type { Lang } from './i18n.ts';

export interface T157 {
  /** [첫 번째, 두 번째] 생각 */
  brinkWater: [string, string];
  brinkHole: [string, string];
  brinkAbyss: [string, string];
  /** 투자금 정산의 둘째 줄: 세금을 떼고 통장에 들어간 돈 */
  invTaxLine: string;
  /** 세금이 붙을 때의 첫 줄 ('통장에 넣어 두었습니다'를 빼고 — 들어간 돈은 둘째 줄에) */
  invResult: string;
  invCg: string;
  invEst: string;
  /** 세금 납부 내역의 '(투자)' 꼬리표 */
  taxHistInv: string;
}

const ko: T157 = {
  brinkWater: ['물이 깊다. 들어가면 다시는 못 나온다.', '…정말 들어갈 생각인가.'],
  brinkHole: ['공사 중인 맨홀이다. 아래가 까마득하다.', '…한 걸음이면 끝이다.'],
  brinkAbyss: ['발밑에 바닥이 없다. 더 가면 별처럼 떨어진다.', '…한 걸음만 더 가면 나도 별이 된다.'],
  invTaxLine: '세금 {t} 공제 → 통장 입금 {n} ({list}).',
  invResult: '투자 결과: {a} → {b} ({p}).',
  invCg: '투자 수익세 {n}',
  invEst: '전생에 넣은 돈 — 윤회 상속세 {p}% {l} · {nat} {m}',
  taxHistInv: '투자',
};

const th: T157 = {
  brinkWater: ['น้ำลึก ถ้าลงไปแล้วจะไม่ได้ขึ้นมาอีก', '…จะลงไปจริง ๆ เหรอ'],
  brinkHole: ['ท่อระบายน้ำที่กำลังซ่อม ข้างล่างลึกสุดตา', '…ก้าวเดียวก็จบ'],
  brinkAbyss: ['ใต้เท้าไม่มีพื้น ถ้าไปต่อจะร่วงลงไปเหมือนดวงดาว', '…อีกก้าวเดียว ฉันก็จะกลายเป็นดาว'],
  invTaxLine: 'หักภาษี {t} → เข้าบัญชี {n} ({list})',
  invResult: 'ผลการลงทุน: {a} → {b} ({p})',
  invCg: 'ภาษีกำไรจากการลงทุน {n}',
  invEst: 'เงินที่ลงไว้ชาติก่อน — ภาษีมรดกสังสารวัฏ {p}% {l} · {nat} {m}',
  taxHistInv: 'ลงทุน',
};

const en: T157 = {
  brinkWater: ['The water is deep. Go in and you won\'t come back out.', '…Are you really going in?'],
  brinkHole: ['A manhole under repair. The drop is endless.', '…One step and it\'s over.'],
  brinkAbyss: ['There is no ground under your feet. Go further and you fall like a star.', '…One more step and I become a star too.'],
  invTaxLine: 'Tax {t} deducted → {n} deposited ({list}).',
  invResult: 'Investment result: {a} → {b} ({p}).',
  invCg: 'investment gains tax {n}',
  invEst: 'money from a past life — rebirth estate levy {p}% {l} · {nat} {m}',
  taxHistInv: 'investment',
};

export const X157: Record<Lang, T157> = { ko, th, en };
