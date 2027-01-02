// 352차 글자: 채널(서버가 여닫는다 · 줄 서기) · 수입의 세금 · 더위/추위/불 저항 · 가상 유저
import type { Lang } from './i18n.ts';

interface Chan352 {
  ask: string; only: string; line: string; here: string; full: string; waiting: string; stay: string; stopWait: string;
  opened: string; queued: string; calledBusy: string; gone: string; stopped: string; tip: string;
}
export const C352: Record<Lang, Chan352> = {
  ko: {
    ask: '같은 채널에 있는 사람끼리만 보이고, 괴물도 채널마다 따로 나옵니다. 한 채널이 차기 전에 다음 채널이 저절로 열립니다.',
    only: '이 구역은 지금 CH1 하나뿐입니다. 사람이 {n}명 모이면 CH2가 저절로 열립니다.',
    line: 'CH{n} · {p}/{c}명', here: ' (지금)', full: ' · 꽉 참, 자리가 나면 옮기기', waiting: ' · 기다리는 중', stay: '그대로 있기', stopWait: '그만 기다리기',
    opened: '새 채널이 열렸습니다: CH{n}. 자리가 넉넉합니다.',
    queued: 'CH{n}에 자리가 나면 알아서 옮겨 드립니다.',
    calledBusy: 'CH{n}에 자리가 났지만 지금은 옮길 수 없습니다. 손이 비면 다시 부르겠습니다.',
    gone: '기다리던 채널(CH{n})이 닫혔거나 차례가 지나갔습니다.', stopped: '더는 기다리지 않습니다.', tip: '채널 고르기',
  },
  th: {
    ask: 'จะเห็นเฉพาะคนในแชนแนลเดียวกัน และมอนสเตอร์ก็แยกกันในแต่ละแชนแนล ก่อนที่แชนแนลจะเต็ม แชนแนลถัดไปจะเปิดเอง',
    only: 'ตอนนี้โซนนี้มีแค่ CH1 เมื่อมีคนครบ {n} คน CH2 จะเปิดเอง',
    line: 'CH{n} · {p}/{c} คน', here: ' (ตอนนี้)', full: ' · เต็ม ย้ายให้เมื่อมีที่ว่าง', waiting: ' · กำลังรอ', stay: 'อยู่ที่เดิม', stopWait: 'เลิกรอ',
    opened: 'CH{n} เปิดใหม่แล้ว ยังมีที่ว่างอีกมาก',
    queued: 'เมื่อ CH{n} มีที่ว่าง จะย้ายให้เอง',
    calledBusy: 'CH{n} มีที่ว่างแล้ว แต่ตอนนี้ย้ายไม่ได้ พอมือว่างจะเรียกอีกครั้ง',
    gone: 'CH{n} ที่รออยู่ปิดไปแล้ว หรือเลยคิวแล้ว', stopped: 'เลิกรอแล้ว', tip: 'เลือกแชนแนล',
  },
  en: {
    ask: 'You only see people in the same channel, and each channel has its own monsters. The next channel opens by itself before one fills up.',
    only: 'This area has only CH1 right now. CH2 opens by itself once {n} people are here.',
    line: 'CH{n} · {p}/{c}', here: ' (here)', full: ' · full, move me when a place opens', waiting: ' · waiting', stay: 'Stay', stopWait: 'Stop waiting',
    opened: 'CH{n} has just opened. Plenty of room there.',
    queued: 'You will be moved when CH{n} has a place.',
    calledBusy: 'CH{n} has a place, but you cannot move right now. You will be called again.',
    gone: 'CH{n} has closed, or your turn has passed.', stopped: 'No longer waiting.', tip: 'Choose a channel',
  },
};

interface Virt352 { tab: string; note: string; many: string; people: string; where: string; here: string; all: string; hop: string; hopNo: string; hopSec: string; start: string; stop: string; outside: string; name: string; s1: string; s2: string; s3: string }
/** 관리자 순간이동 창의 '채널 시험' */
export const V352: Record<Lang, Virt352> = {
  ko: { tab: '채널 시험', note: '이 브라우저가 가상 유저를 들여보냅니다. 진짜 손님의 화면에도 보이니 한가할 때 쓰세요. 5분이 지나거나 게임을 나가면 모두 떠납니다.', many: '몇 명', people: '{n}명', where: '어디에', here: '지금 이 구역', all: '모든 구역', hop: '채널 바꾸기', hopNo: '안 바꾼다', hopSec: '{n}초마다', start: '들여보내기', stop: '모두 내보내기', outside: '건물 밖에서 시작하세요.', name: '가상 {n}', s1: '들어와 있음 {on} / {want} · 들어온 횟수 {j}', s2: '채널 이동 {m} · 꽉 차서 줄 섬 {w} · 자리가 나서 불림 {c}', s3: '들어가지 못함 {f} · 끊김 {l}' },
  th: { tab: 'ทดสอบแชนแนล', note: 'เบราว์เซอร์นี้จะส่งผู้เล่นจำลองเข้าไป ผู้เล่นจริงก็มองเห็นด้วย จึงควรใช้ตอนคนน้อย ครบห้านาทีหรือออกจากเกมแล้วทุกคนจะออกเอง', many: 'กี่คน', people: '{n} คน', where: 'ที่ไหน', here: 'โซนนี้', all: 'ทุกโซน', hop: 'เปลี่ยนแชนแนล', hopNo: 'ไม่เปลี่ยน', hopSec: 'ทุก {n} วินาที', start: 'ส่งเข้าไป', stop: 'เอาออกทั้งหมด', outside: 'เริ่มจากนอกอาคาร', name: 'จำลอง {n}', s1: 'อยู่ในเกม {on} / {want} · เข้ามา {j} ครั้ง', s2: 'ย้ายแชนแนล {m} · เต็มจึงต่อคิว {w} · ถูกเรียกเมื่อมีที่ว่าง {c}', s3: 'เข้าไม่ได้ {f} · หลุด {l}' },
  en: { tab: 'Channel test', note: 'This browser sends in virtual players. Real players can see them too, so use it at a quiet time. They all leave after five minutes, or when you leave the game.', many: 'How many', people: '{n}', where: 'Where', here: 'This area', all: 'Every area', hop: 'Change channel', hopNo: 'Never', hopSec: 'Every {n} s', start: 'Send them in', stop: 'Send them away', outside: 'Start from outside a building.', name: 'Virtual {n}', s1: 'Inside {on} / {want} · entered {j} times', s2: 'Channel moves {m} · queued for a full one {w} · called in {c}', s3: 'Could not enter {f} · dropped {l}' },
};

/** 안전구역 · 화살 */
export const S352: Record<Lang, { shelter: string; ammoApart: string }> = {
  ko: { shelter: '안전구역 밖으로 나가서 공격한다', ammoApart: '화살과 탄은 ‘전체’에 들어가지 않습니다. 팔려면 따로 고르세요.' },
  th: { shelter: 'ต้องออกนอกเขตปลอดภัยก่อนถึงจะโจมตี', ammoApart: 'ลูกธนูกับกระสุนไม่รวมอยู่ใน "ทั้งหมด" ถ้าจะขายต้องเลือกเอง' },
  en: { shelter: 'You step outside the safe area to attack', ammoApart: 'Arrows and ammunition are not part of "All". Pick them yourself to sell them.' },
};

/** 불 저항 (악마) */
export const R352: Record<Lang, { fireRes: string; fireResN: string }> = {
  ko: { fireRes: '불 저항', fireResN: '불 저항 {n}%' },
  th: { fireRes: 'ต้านไฟ', fireResN: 'ต้านไฟ {n}%' },
  en: { fireRes: 'Resists fire', fireResN: 'Fire resist {n}%' },
};

/** 수입의 세금 (paytax352.ts) — 뗀 것의 이름은 나라마다 다르다 */
type PayCity = 'seoul' | 'bkk' | 'hk' | 'paris' | 'nyc' | 'dubai' | 'baba';
interface Pay352 {
  cut: string; cutFee: string; feeOnly: string; gigCut: string; net: string; slip: string; slipOf: string; gross: string; fee: string; got: string; hist: string; credit: string; rule: string;
  name: Record<'pen' | 'hlt' | 'emp' | 'ss' | 'mpf' | 'inc' | 'day' | 'fl', string>; ss: Partial<Record<PayCity, string>>; inc: Partial<Record<PayCity, string>>;
}
export const P352: Record<Lang, Pay352> = {
  ko: {
    cut: ' (세금 · 보험료 {t} 뺌)', cutFee: ' (세금 · 보험료 {t}, 취업 허가 수수료 {f} 뺌)', feeOnly: ' (취업 허가 수수료 {f} 뺌)', gigCut: ' · 원천징수 {r} {t} 뺌',
    net: '8시간을 채우면 세금을 떼고 {a} ~ {b}쯤 손에 쥡니다.', slip: '최근 급여 명세', slipOf: '{name} · {d}', gross: '받기로 한 돈', fee: '취업 허가 수수료', got: '실제로 받은 돈', hist: '급여 · 의뢰에서 미리 뗀 세금',
    credit: '지난달 급여 · 의뢰에서 미리 낸 {x}만큼 잔고에 붙는 세금을 뺐습니다.',
    rule: '일자리와 경호회사 의뢰로 번 돈은 받는 순간 그 나라의 세금과 보험료를 먼저 뗍니다. 외국인의 취업 허가 수수료와 합쳐 25%를 넘지 않습니다. 이렇게 미리 낸 만큼은 다음 달 잔고에 붙는 세금에서 빼 줍니다. 거리에서 주운 돈에는 붙지 않습니다.',
    name: { pen: '국민연금', hlt: '건강보험 · 장기요양', emp: '고용보험', ss: '사회보험', mpf: '강제퇴직적립금(MPF)', inc: '소득세', day: '일용근로 소득세', fl: '원천징수세' },
    ss: { bkk: '사회보장기금', paris: '사회보장분담금', nyc: '사회보장 · 메디케어 · 가족휴가', baba: '사회보험(IESS)' }, inc: { seoul: '소득세(지방세 포함)', paris: '소득세 원천징수', nyc: '연방 · 뉴욕주 · 뉴욕시 소득세' },
  },
  th: {
    cut: ' (หักภาษีและเงินสมทบ {t})', cutFee: ' (หักภาษีและเงินสมทบ {t} ค่าใบอนุญาตทำงาน {f})', feeOnly: ' (หักค่าใบอนุญาตทำงาน {f})', gigCut: ' · หัก ณ ที่จ่าย {r} {t}',
    net: 'ทำครบ 8 ชั่วโมง หักภาษีแล้วได้ราว {a} ~ {b}', slip: 'สลิปเงินเดือนล่าสุด', slipOf: '{name} · {d}', gross: 'ค่าจ้างตามตกลง', fee: 'ค่าใบอนุญาตทำงาน', got: 'ได้รับจริง', hist: 'ภาษีที่หักจากค่าจ้างและงานจ้าง',
    credit: 'หักภาษีบนยอดเงินฝากออก {x} เพราะจ่ายล่วงหน้าจากค่าจ้างเดือนก่อนแล้ว',
    rule: 'เงินจากงานประจำและงานของบริษัทรักษาความปลอดภัยจะถูกหักภาษีและเงินสมทบของประเทศนั้นทันทีที่ได้รับ รวมกับค่าใบอนุญาตทำงานของชาวต่างชาติแล้วไม่เกิน 25% ส่วนที่จ่ายล่วงหน้านี้จะถูกหักออกจากภาษีบนยอดเงินฝากของเดือนถัดไป เงินที่เก็บได้ตามถนนไม่เสียภาษี',
    name: { pen: 'เงินบำนาญแห่งชาติ', hlt: 'ประกันสุขภาพและดูแลระยะยาว', emp: 'ประกันการจ้างงาน', ss: 'ประกันสังคม', mpf: 'กองทุนสำรองเลี้ยงชีพภาคบังคับ (MPF)', inc: 'ภาษีเงินได้', day: 'ภาษีเงินได้ลูกจ้างรายวัน', fl: 'ภาษีหัก ณ ที่จ่าย' },
    ss: { bkk: 'กองทุนประกันสังคม', paris: 'เงินสมทบประกันสังคม', nyc: 'ประกันสังคม · เมดิแคร์ · ลาดูแลครอบครัว', baba: 'ประกันสังคม (IESS)' }, inc: { seoul: 'ภาษีเงินได้ (รวมภาษีท้องถิ่น)', paris: 'ภาษีเงินได้หัก ณ ที่จ่าย', nyc: 'ภาษีเงินได้รัฐบาลกลาง · รัฐ · เมืองนิวยอร์ก' },
  },
  en: {
    cut: ' ({t} taken for tax and insurance)', cutFee: ' ({t} taken for tax and insurance, {f} for the work permit)', feeOnly: ' ({f} taken for the work permit)', gigCut: ' · {r} withheld, {t}',
    net: 'A full 8 hours leaves you about {a} ~ {b} after tax.', slip: 'Latest pay slip', slipOf: '{name} · {d}', gross: 'Agreed pay', fee: 'Work permit fee', got: 'What you received', hist: 'Tax withheld from wages and contracts',
    credit: '{x} already paid from last month’s wages and contracts was taken off the tax on your balance.',
    rule: 'Money from a job or a security contract has that country’s tax and insurance taken out the moment you are paid. Together with a foreigner’s work permit fee it never passes 25%. What you pay this way is taken off next month’s tax on your balance. Money found on the street is not taxed.',
    name: { pen: 'National pension', hlt: 'Health and long-term care', emp: 'Employment insurance', ss: 'Social insurance', mpf: 'Mandatory Provident Fund (MPF)', inc: 'Income tax', day: 'Day-labour income tax', fl: 'Withholding tax' },
    ss: { bkk: 'Social Security Fund', paris: 'Social contributions', nyc: 'Social Security · Medicare · family leave', baba: 'Social insurance (IESS)' }, inc: { seoul: 'Income tax (with local tax)', paris: 'Income tax at source', nyc: 'Federal · state · city income tax' },
  },
};
