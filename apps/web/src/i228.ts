// 228차 글자: 건물 관리 늘 · 해방 결사(옛 길드) · 해방 결속 · 단속 · 천궁대 · 마귀 · 양궁 '천사 지키기' · 택시 천사 · 더스팅
import type { Lang } from './i18n.ts';

export interface T228 {
  bldNoneAll: string; bldHellView: string;
  /** 영격 창: 육격 막대의 이름 */
  realExp: string;
  /** 임대 상점: 직원이 있을 때의 인건비 안내 · 직원 없는 가게에 든 손님 · 신고 아이콘의 풀이 */
  staffWage: string; noStaffShut: string; reportTip: string;
  /** 관리자 순간이동: 마피아 사무실 */
  tpMafia: string;
  /** 더스팅이 잠든다 · 깨어난다 (물건 이름 없이) — {w}: 천국에서는 · 현실에서는 */
  dustOff: string; dustOn: string; dustHeaven: string; dustReal: string;
}

export const X228: Record<Lang, T228> = {
  ko: {
    bldNoneAll: '아직 가진 건물이 없다. 구름 위 오두막 · 현실의 집 · 상가를 갖게 되면 여기서 관리한다.',
    bldHellView: '지옥에서는 보기만 할 수 있다 — 가구 배치 · 간판 · 연장은 지상에서.',
    realExp: '현실 경험치',
    staffWage: '직원이 있어야 가게가 팝니다. 직원 인건비는 계약에 내신 우주새 깃털 중 일부에서 나갑니다.',
    noStaffShut: '계산대가 비어 있다 — 직원이 없는 가게는 아무것도 팔지 않는다.',
    reportTip: '신고',
    tpMafia: '마피아 사무실',
    dustOff: '{w} 에틸라 더스팅이 작동하지 않는다. 가진 것의 빛들이 숨을 멎었다.', dustOn: '지옥의 공기에 에틸라 더스팅이 다시 숨을 쉰다.', dustHeaven: '천국에서는', dustReal: '현실에서는',
  },
  th: {
    bldNoneAll: 'ยังไม่มีอาคาร เมื่อมีกระท่อมบนเมฆ บ้านในโลกจริง หรือร้านเช่า จะจัดการได้ที่นี่',
    bldHellView: 'ในนรกดูได้อย่างเดียว — จัดเฟอร์นิเจอร์ ป้าย และต่อสัญญาได้บนโลก',
    realExp: 'ค่าประสบการณ์โลกจริง',
    staffWage: 'ร้านจะขายได้ก็ต่อเมื่อมีพนักงาน ค่าจ้างพนักงานหักจากส่วนหนึ่งของขนนกอูจูแซที่จ่ายค่าเช่า',
    noStaffShut: 'เคาน์เตอร์ว่าง — ร้านที่ไม่มีพนักงานไม่ขายอะไรเลย',
    reportTip: 'รายงาน',
    tpMafia: 'สำนักงานมาเฟีย',
    dustOff: '{w}ดัสติ้งเอทิลาไม่ทำงาน แสงของสิ่งที่ถืออยู่หยุดหายใจ', dustOn: 'ในอากาศนรก ดัสติ้งเอทิลากลับมาหายใจอีกครั้ง', dustHeaven: 'บนสวรรค์', dustReal: 'ในโลกจริง',
  },
  en: {
    bldNoneAll: 'You own no buildings yet. Once you have a hut above the clouds, a home in the real world or a shop, you manage them here.',
    bldHellView: 'In Hell you can only look — furniture, signs and extensions are done above.',
    realExp: 'Real-world EXP',
    staffWage: 'A shop sells only while it has staff. Staff wages come out of part of the Ujusae feathers you pay for the lease.',
    noStaffShut: 'The counter is empty — a shop without staff sells nothing.',
    reportTip: 'Report',
    tpMafia: 'Mafia office',
    dustOff: '{w}, Ethyla dusting does not work. The lights on what you carry have stopped breathing.', dustOn: 'In the air of hell, the Ethyla dusting breathes again.', dustHeaven: 'In heaven', dustReal: 'In the living world',
  },
};
