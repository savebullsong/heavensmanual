/**
 * 248차 문구 — 우주새 · 유황새에서 무게가 풀린다 · 경호 회사 테메나크(Temenark · 248차 이름은 테메나크) 사무실 · 하루 단위 무기한 계약
 */
import type { Lang } from './i18n.ts';

export interface T248 {
  /** 가게에 들어서면 무게로 느려진 몸이 풀린다 */
  lighter: string;
  /** 사무실 사물함 앞에 선 요원의 이름표 · 혼잣말 */
  agentTag: string; officeBark: string[];
}

const ko: T248 = {
  lighter: '몸이 가벼워졌다.',
  agentTag: '테메나크 요원',
  officeBark: [
    '어젯밤 손님은 골목 세 개를 뛰었어. 나도 같이 뛰었지.', '사물함 열쇠 또 어디 뒀더라.', '먼저 치면 안 돼. 그게 우리 규칙이야.',
    '일당은 박해도 밥은 잘 나와.', '어제 맡은 분은 하루 종일 은행만 다니더라.', '카메라 3번 화면, 아까부터 같은 사람이 서 있어.',
    '넥타이는 끝까지 매는 거다. 잡히면 풀리는 걸로.', '경호는 싸우는 게 아니라 데려다주는 거야.', '총 든 놈 앞에선 손님부터 낮춰.',
    '오늘은 두 분이 동시에 오셨으면 좋겠다. 혼자 서 있으면 졸려.',
  ],
};
const en: T248 = {
  lighter: 'Your body feels light.',
  agentTag: 'Temenark agent',
  officeBark: [
    'Last night’s client ran three alleys. I ran them too.', 'Where did I leave my locker key again.', 'Never strike first. That’s our rule.',
    'The pay’s thin, but the meals are good.', 'Yesterday’s client went from bank to bank all day.', 'Camera three — same guy’s been standing there for ages.',
    'The tie stays on to the end. Clip-on, in case someone grabs it.', 'Protection isn’t fighting. It’s getting someone home.', 'When a gun comes out, get the client down first.',
    'I hope two clients walk in at once today. Standing alone makes me sleepy.',
  ],
};
const th: T248 = {
  lighter: 'ร่างกายเบาขึ้นแล้ว',
  agentTag: 'เจ้าหน้าที่เทเมนาร์ก',
  officeBark: [
    'ลูกค้าเมื่อคืนวิ่งไปสามซอย ฉันก็วิ่งตาม', 'กุญแจล็อกเกอร์วางไว้ไหนอีกแล้วนะ', 'ห้ามลงมือก่อน นั่นคือกฎของเรา',
    'ค่าจ้างน้อยแต่ข้าวอร่อย', 'ลูกค้าเมื่อวานพาฉันตระเวนไปแต่ธนาคารทั้งวัน', 'จอที่สาม คนเดิมยืนอยู่ตั้งนานแล้ว',
    'ผูกเนกไทไว้จนจบงาน เลือกแบบที่โดนกระชากแล้วหลุดได้', 'หน้าที่ของบอดี้การ์ดคือพาลูกค้าไปถึงที่หมาย ไม่ใช่สู้กับคนอื่น', 'เจอปืนเมื่อไหร่ ให้ลูกค้าก้มก่อน',
    'อยากให้วันนี้ลูกค้ามาพร้อมกันสองคน ยืนคนเดียวแล้วง่วง',
  ],
};

export const X248: Record<Lang, T248> = { ko, th, en };
