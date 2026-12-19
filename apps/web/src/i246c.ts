/**
 * 246차 문구 (셋째 묶음) — 천궁대 양궁장 표지 · 목욕탕 손님 · 입국 거부 · 경호원 · 마피아 · 지옥 포털 · 영화관 …
 */
import type { Lang } from './i18n.ts';

export interface T246C {
  /** 천궁대 안 양궁장 위에 뜨는 표지 */
  archSign: string;
  /** 목욕탕을 거니는 수영복 차림 손님 */
  bathGuest: string;
  /** 내 광고: 다음 송출까지 */
  adNext: string; adOnAir: string;
  /** 염소대왕 출퇴근 승강기 */
  gkElevIn: string; gkElevOut: string;
  /** 입국 거부 (도착 공항에서 10번에 한 번꼴) */
  denyName: string; denyOpen: string[]; denyReason: [string[], string[], string[], string[]]; denyBan: string; denyFlight: string; denyToast: string;
  /** 금지 중인 도시로 떠나려 하면 (출발 심사대) · 항공권 목록 표시 */
  banNoGo: string; banTag: string;
}

const ko: T246C = {
  archSign: '🎯 양궁장 · 천사 지키기',
  bathGuest: '목욕 나온 영혼',
  adNext: '다음 송출 {m}분 {s}초 뒤 · 모든 전광판에 10분마다 15초씩',
  adOnAir: '지금 모든 전광판에 송출 중',
  gkElevIn: '띵— 승강기 문이 열리고 염소대왕이 걸어 나온다. 출근이다.',
  gkElevOut: '띵— 염소대왕이 승강기에 오른다. 퇴근이다.',
  denyName: '출입국 관리 직원',
  denyOpen: ['잠시만요. 여권 다시 보여 주시겠어요? …저쪽으로 같이 가시죠.', '손님, 이쪽으로 오세요. 확인할 게 있습니다.', '여권은 저희가 잠깐 보관하겠습니다. 따라오세요.'],
  denyReason: [
    ['입국을 허가할 수 없습니다.', '…사유요? 그냥입니다. 설명할 의무는 없습니다.'],
    ['입국을 허가할 수 없습니다.', '솔직히 말씀드리면, 위험해 보이십니다. 눈빛이요.'],
    ['입국을 허가할 수 없습니다.', '체류 계획이 불분명합니다. 불법 체류하실 것 같아서요.'],
    ['입국을 허가할 수 없습니다.', '최근 방문 기록이 너무 많습니다. 여기 사세요? 아니잖아요.'],
  ],
  denyBan: '다음 편으로 출발하신 공항으로 돌려보냅니다. 앞으로 윤회력 12일 동안 {city} 입국이 금지됩니다.',
  denyFlight: '송환 비행기 — 창가 자리. 옆자리 승무원이 여권을 쥐고 있다.',
  denyToast: '{city} 입국 거부 — 윤회력 12일 입국 금지',
  banNoGo: '{city} 입국 금지 기록이 있습니다. 윤회력 {n}일 뒤에 다시 오세요.',
  banTag: '입국 금지 · 윤회력 {n}일',
};
const th: T246C = {
  archSign: '🎯 สนามยิงธนู · ปกป้องทูตสวรรค์',
  bathGuest: 'วิญญาณมาอาบน้ำ',
  adNext: 'ออกอากาศครั้งถัดไปอีก {m} นาที {s} วินาที · ทุกจอ 15 วินาทีทุก 10 นาที',
  adOnAir: 'กำลังออกอากาศบนทุกจออยู่ตอนนี้',
  gkElevIn: 'ติ๊ง— ประตูลิฟต์เปิด ราชาแพะก้าวออกมา ได้เวลาเข้างานแล้ว',
  gkElevOut: 'ติ๊ง— ราชาแพะก้าวเข้าลิฟต์ ได้เวลาเลิกงานแล้ว',
  denyName: 'เจ้าหน้าที่ตรวจคนเข้าเมือง',
  denyOpen: ['สักครู่ครับ ขอดูพาสปอร์ตอีกครั้ง …เชิญทางนี้ด้วยกันครับ', 'คุณครับ มาทางนี้หน่อย มีเรื่องต้องตรวจสอบ', 'ขอเก็บพาสปอร์ตไว้ก่อนนะครับ ตามมาครับ'],
  denyReason: [
    ['ไม่สามารถอนุญาตให้เข้าประเทศได้ครับ', '…เหตุผลเหรอครับ ก็แค่นั้นแหละ เราไม่มีหน้าที่ต้องอธิบาย'],
    ['ไม่สามารถอนุญาตให้เข้าประเทศได้ครับ', 'พูดตรงๆ คุณดูอันตรายครับ แววตาน่ะ'],
    ['ไม่สามารถอนุญาตให้เข้าประเทศได้ครับ', 'แผนการพำนักไม่ชัดเจน ดูเหมือนจะอยู่เกินกำหนดแบบผิดกฎหมาย'],
    ['ไม่สามารถอนุญาตให้เข้าประเทศได้ครับ', 'ช่วงนี้มาบ่อยเกินไปครับ คุณอาศัยอยู่ที่นี่เหรอ ไม่ใช่นี่'],
  ],
  denyBan: 'จะส่งคุณกลับสนามบินต้นทางด้วยเที่ยวบินถัดไป และห้ามเข้า{city}เป็นเวลา 12 วันสังสารวัฏ',
  denyFlight: 'เที่ยวบินส่งกลับ — ที่นั่งริมหน้าต่าง พนักงานข้างๆ ถือพาสปอร์ตของคุณไว้',
  denyToast: 'ถูกปฏิเสธเข้า{city} — ห้ามเข้า 12 วันสังสารวัฏ',
  banNoGo: 'มีประวัติห้ามเข้า{city} กลับมาอีกครั้งใน {n} วันสังสารวัฏ',
  banTag: 'ห้ามเข้า · {n} วันสังสารวัฏ',
};
const en: T246C = {
  archSign: '🎯 Archery Range · Guard the Angels',
  bathGuest: 'Bathhouse guest',
  adNext: 'Next airing in {m}m {s}s · 15 s on every screen, every 10 minutes',
  adOnAir: 'On air on every screen right now',
  gkElevIn: 'Ding — the lift doors open and the Goat King steps out. Clocking in.',
  gkElevOut: 'Ding — the Goat King steps into the lift. Clocking out.',
  denyName: 'Immigration officer',
  denyOpen: ['One moment. Passport again, please? …Come with us.', 'Sir, this way please. We need to check something.', 'We’ll hold on to your passport for now. Follow me.'],
  denyReason: [
    ['We can’t grant you entry.', '…The reason? There isn’t one. We’re not obliged to explain.'],
    ['We can’t grant you entry.', 'Frankly, you look dangerous. It’s the eyes.'],
    ['We can’t grant you entry.', 'Your plans are unclear. It looks like you intend to overstay.'],
    ['We can’t grant you entry.', 'Too many recent visits. You don’t live here. Do you?'],
  ],
  denyBan: 'You’ll be sent back to your departure airport on the next flight. Entry to {city} is barred for 12 Samsara days.',
  denyFlight: 'Deportation flight — window seat. The crew member beside you is holding your passport.',
  denyToast: 'Refused entry to {city} — barred for 12 Samsara days',
  banNoGo: 'You have an entry ban for {city}. Come back in {n} Samsara days.',
  banTag: 'Entry banned · {n} Samsara days',
};

export const X246C: Record<Lang, T246C> = { ko, th, en };
