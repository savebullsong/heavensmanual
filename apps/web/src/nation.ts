/**
 * 98차 국적 = 이 게임의 클래스. 마법사 · 요정 대신, 다시 태어나는 '나'를 정한다 (겉모습은 그대로).
 * 모국 혜택형: 능력치는 모두 같다. 모국 도시에서는 내국인 — 일당 · 예금 이자를 다 받고 입국은 공짜.
 * 모국이 아닌 도시에서는 외국인 — 일당에서 취업 허가 수수료 10% · 예금 이자 절반(비거주자 통장) · 입국 수수료,
 * 그 대신 그 도시를 떠날 때 공항에서 그 도시에서 산 물건의 부가세를 돌려받는다 (방콕 7% · 서울 10%).
 * 아직 모국 도시가 게임에 없는 나라(일본 · 미국 …)는 서울 · 방콕 어디서든 외국인으로 산다 — 도시가 늘면 그 나라의 모국이 된다.
 * 113차 홍콩은 들르는 도시 — 누구의 모국도 아니다 (모두 외국인: 입국 수수료는 내고, 부가세가 없어 돌려받을 것도 없다).
 * 164차 파리: 프랑스의 모국 (부가세 20% — 외국인은 떠날 때 돌려받는다).
 * 187차 뉴욕: 미국의 모국 (판매세 8.875%는 관광객에게 돌려주지 않는다 — 돌려받을 것 없음).
 * 230차 두바이: 아랍에미리트의 모국 (부가세 5% — 관광객은 떠날 때 그 87%를 돌려받는다 · REFUND_SHARE).
 */
import type { Lang } from './i18n.ts';

export type City = 'bkk' | 'seoul' | 'hk' | 'paris' | 'nyc' | 'dubai' | 'baba';
/** 177차: 게임에 있는 도시 — 처음 태어날 곳 · 환생할 곳의 후보가 모두 여기서 나온다. 새 도시를 만들면 여기에 넣는다 (이름은 i18n regions) */
export const CITIES: City[] = ['bkk', 'seoul', 'hk', 'paris', 'nyc', 'dubai', 'baba']; // 311차 바바오요 · // 187차 뉴욕 · 230차 두바이
export interface Nation { id: string; home?: City; name: Record<Lang, string> }

export const NATIONS: Nation[] = [
  { id: 'kr', home: 'seoul', name: { ko: '대한민국', th: 'เกาหลีใต้', en: 'South Korea' } },
  { id: 'th', home: 'bkk', name: { ko: '태국', th: 'ไทย', en: 'Thailand' } },
  { id: 'jp', name: { ko: '일본', th: 'ญี่ปุ่น', en: 'Japan' } },
  { id: 'cn', name: { ko: '중국', th: 'จีน', en: 'China' } },
  { id: 'tw', name: { ko: '대만', th: 'ไต้หวัน', en: 'Taiwan' } },
  { id: 'vn', name: { ko: '베트남', th: 'เวียดนาม', en: 'Vietnam' } },
  { id: 'mm', name: { ko: '미얀마', th: 'เมียนมา', en: 'Myanmar' } },
  { id: 'la', name: { ko: '라오스', th: 'ลาว', en: 'Laos' } },
  { id: 'kh', name: { ko: '캄보디아', th: 'กัมพูชา', en: 'Cambodia' } },
  { id: 'my', name: { ko: '말레이시아', th: 'มาเลเซีย', en: 'Malaysia' } },
  { id: 'ph', name: { ko: '필리핀', th: 'ฟิลิปปินส์', en: 'Philippines' } },
  { id: 'id', name: { ko: '인도네시아', th: 'อินโดนีเซีย', en: 'Indonesia' } },
  { id: 'in', name: { ko: '인도', th: 'อินเดีย', en: 'India' } },
  { id: 'us', home: 'nyc', name: { ko: '미국', th: 'สหรัฐอเมริกา', en: 'United States' } }, // 187차 모국 = 뉴욕
  { id: 'gb', name: { ko: '영국', th: 'สหราชอาณาจักร', en: 'United Kingdom' } },
  { id: 'fr', home: 'paris', name: { ko: '프랑스', th: 'ฝรั่งเศส', en: 'France' } }, // 164차 모국 = 파리
  { id: 'de', name: { ko: '독일', th: 'เยอรมนี', en: 'Germany' } },
  { id: 'ru', name: { ko: '러시아', th: 'รัสเซีย', en: 'Russia' } },
  { id: 'au', name: { ko: '호주', th: 'ออสเตรเลีย', en: 'Australia' } },
  { id: 'ae', home: 'dubai', name: { ko: '아랍에미리트', th: 'สหรัฐอาหรับเอมิเรตส์', en: 'United Arab Emirates' } }, // 230차 모국 = 두바이
  { id: 'ec', home: 'baba', name: { ko: '에콰도르', th: 'เอกวาดอร์', en: 'Ecuador' } }, // 311차 모국 = 바바오요
];

/** 외국인 일당 = 일당 × 0.9 (취업 허가 수수료 10%) */
export const FOREIGN_WAGE = 0.9;
/** 외국인 예금 이자 = 금리 × 0.5 (비거주자 통장) */
export const FOREIGN_INTEREST = 0.5;
/** 외국인 입국 수수료 (바트 셈 — 서울이면 원으로 보인다) */
export const VISA_FEE = 500;
/** 떠날 때 돌려받는 부가세 (그 도시에서 산 물건 값의 몫) — 113차 홍콩은 부가세가 없다 (돌려받을 것도 없다) */
export const VAT_RATE: Record<City, number> = { bkk: 0.07, seoul: 0.1, hk: 0, paris: 0.2, nyc: 0, dubai: 0.05, baba: 0.15 };
/** 230차: 돌려받는 몫 — 아랍에미리트는 낸 부가세의 87% (환급 대행 수수료 13%) */
export const REFUND_SHARE: Partial<Record<City, number>> = { dubai: 0.87 }; // 164차 파리 20% · 187차 뉴욕은 판매세를 돌려주지 않는다

export const nationById = (id: string | undefined) => NATIONS.find((n) => n.id === id);
export const nationName = (id: string | undefined, l: Lang) => nationById(id)?.name[l] ?? '';
/** 이 나라 사람이 이 도시에서 외국인인가 (국적이 없으면 — 예전 저장 — 내국인으로 본다) */
export const isForeignIn = (id: string | undefined, city: string | undefined) => !!id && !!city && nationById(id)?.home !== city;

/** 기기 언어로 처음 보여 줄 국적 (기기 언어가 먼저 — 언제나 기본) */
export function deviceNation(): string {
  const list = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language]) as string[];
  for (const raw of list) {
    const l = (raw ?? '').toLowerCase();
    const reg = l.split('-')[1] ?? '';
    const base = l.slice(0, 2);
    if (base === 'en') { if (reg === 'gb') return 'gb'; if (reg === 'au') return 'au'; if (reg === 'in') return 'in'; if (reg === 'ph') return 'ph'; if (reg === 'my') return 'my'; return 'us'; }
    if (base === 'zh') return reg === 'tw' || l.includes('hant') ? 'tw' : 'cn';
    const m: Record<string, string> = { ko: 'kr', th: 'th', ja: 'jp', vi: 'vn', my: 'mm', lo: 'la', km: 'kh', ms: 'my', fil: 'ph', tl: 'ph', id: 'id', hi: 'in', fr: 'fr', de: 'de', ru: 'ru', ar: 'ae' }; // 230차 아랍어 기기 → 아랍에미리트
    if (m[base]) return m[base];
    if (l.startsWith('fil')) return 'ph';
  }
  return 'us';
}
/** 177차: 그 도시를 모국으로 둔 나라 (없으면 태국 — 예전의 기본) */
export const homeNationOf = (city: string | undefined): string => NATIONS.find((n) => n.home === city)?.id ?? 'th';
