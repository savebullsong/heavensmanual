/** 284차: 상대 유저 메뉴 — 이미 결속한 사람 · 같은 해방 결사원(해방 결속) */
import type { Lang } from './i18n.ts';

export const X284: Record<Lang, { bonded: string; bondedToast: string; libBonded: string; libBondedToast: string }> = {
  ko: { bonded: '결속 중', bondedToast: '이미 결속한 사이다.', libBonded: '해방 결속 중', libBondedToast: '같은 해방 결사 — 해방 결속으로 묶여 있다.' },
  th: { bonded: 'ผูกพันอยู่', bondedToast: 'ผูกพันกันอยู่แล้ว', libBonded: 'อยู่ในพันธะปลดแอก', libBondedToast: 'สมาคมปลดแอกเดียวกัน — ผูกด้วยพันธะปลดแอกอยู่แล้ว' },
  en: { bonded: 'Bonded', bondedToast: 'You are already bonded.', libBonded: 'In Liberation Bond', libBondedToast: 'Same liberation society — already tied by the Liberation Bond.' },
};
