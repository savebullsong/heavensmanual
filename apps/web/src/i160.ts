/**
 * 160차: 악마에게 헛방 · 천국 → 지옥 송금 창 · 천국 오락실 미니게임 · 지옥 부활지
 */
import type { Lang } from './i18n.ts';

export interface T160 {
  miss: string;
  /** 송금 창 */
  rmBalHeaven: string; rmBalTemple: string; rmAmt: string; rmUnit: string; rmMax: string; rmRate: string; rmSend: string; rmFee: string; rmFeeDisc: string;
  rmTotal: string; rmAfter: string; rmShort: string; rmNeedAmt: string; rmNeedTo: string; rmGets: string;
  /** 오락실 */
  arc: import('./arcade.ts').ArcadeText;
  /** 관리자 이동: 파리 시험 구역 */
  parisTest: string;
}

const ko: T160 = {
  parisTest: '파리 · 샹젤리제 (시험)',
  miss: '헛방',
  rmBalHeaven: '현실 계좌 잔액', rmBalTemple: '지갑 + 통장', rmAmt: '보낼 노전', rmUnit: '닢', rmMax: '최대', rmRate: '환율 · 1닢 = {r}',
  rmSend: '보내는 돈', rmFee: '수수료', rmFeeDisc: '선업 할인 {d}%', rmTotal: '계좌에서 나가는 돈', rmAfter: '보낸 뒤 잔액',
  rmShort: '잔액이 모자랍니다', rmNeedAmt: '보낼 노전을 적으세요', rmNeedTo: '받을 사람을 적으세요', rmGets: '받는 사람은 {n}닢을 받습니다',
  arc: { title: ['격투 게임', '인형 뽑기', '리듬 게임'], how: ['막대가 가운데 금빛 칸에 들 때 누르세요 (화면 · 스페이스). 먼저 세 대!', '집게가 인형 위에 올 때 누르세요. 한가운데를 잡아야 합니다.', '음표가 금빛 선에 닿을 때 그 줄을 누르세요 (A · S · D). 열여덟 중 열셋!'], start: '시작', win: 'YOU WIN', lose: 'YOU LOSE', you: '나', cpu: 'CPU', hit: '명중!', miss: '헛손질', slip: '미끄러졌다…', perfect: 'PERFECT', good: 'GOOD', tap: '눌러서 집게를 내린다' },
};
const th: T160 = {
  parisTest: 'ปารีส · ช็องเซลีเซ (ทดสอบ)',
  miss: 'พลาด',
  rmBalHeaven: 'ยอดเงินในบัญชีโลกจริง', rmBalTemple: 'กระเป๋า + บัญชี', rmAmt: 'โอบอลที่จะส่ง', rmUnit: 'โอบอล', rmMax: 'สูงสุด', rmRate: 'อัตรา · 1 โอบอล = {r}',
  rmSend: 'เงินที่ส่ง', rmFee: 'ค่าธรรมเนียม', rmFeeDisc: 'ส่วนลดจากความดี {d}%', rmTotal: 'เงินที่ออกจากบัญชี', rmAfter: 'ยอดคงเหลือหลังส่ง',
  rmShort: 'ยอดเงินไม่พอ', rmNeedAmt: 'ใส่จำนวนโอบอลที่จะส่ง', rmNeedTo: 'ใส่ชื่อผู้รับ', rmGets: 'ผู้รับจะได้ {n} โอบอล',
  arc: { title: ['เกมต่อสู้', 'ตู้คีบตุ๊กตา', 'เกมจังหวะ'], how: ['กดตอนแถบอยู่ในช่องสีทองตรงกลาง (แตะจอ · สเปซบาร์) ใครตีโดนครบสามก่อนชนะ!', 'กดตอนที่คีบอยู่เหนือตุ๊กตา ต้องคีบให้ตรงกลางพอดี', 'กดเลนนั้นตอนโน้ตถึงเส้นทอง (A · S · D) ให้โดน 13 จาก 18!'], start: 'เริ่ม', win: 'YOU WIN', lose: 'YOU LOSE', you: 'ฉัน', cpu: 'CPU', hit: 'โดน!', miss: 'พลาด', slip: 'หลุดมือ…', perfect: 'PERFECT', good: 'GOOD', tap: 'แตะเพื่อเลื่อนที่คีบลง' },
};
const en: T160 = {
  parisTest: 'Paris · Champs-Élysées (test)',
  miss: 'Miss',
  rmBalHeaven: 'Earthly account balance', rmBalTemple: 'Wallet + account', rmAmt: 'Obols to send', rmUnit: 'obols', rmMax: 'Max', rmRate: 'Rate · 1 obol = {r}',
  rmSend: 'Amount sent', rmFee: 'Fee', rmFeeDisc: 'good karma discount {d}%', rmTotal: 'Taken from your account', rmAfter: 'Balance after',
  rmShort: 'Insufficient funds', rmNeedAmt: 'Enter the obols to send', rmNeedTo: 'Enter a recipient', rmGets: 'The recipient gets {n} obols',
  arc: { title: ['Fighting game', 'Claw machine', 'Rhythm game'], how: ['Press when the bar is in the gold zone (tap · Space). First to three hits!', 'Press when the claw is above a plush. Grab it dead centre.', 'Press a lane as its note reaches the gold line (A · S · D). Hit 13 of 18!'], start: 'Start', win: 'YOU WIN', lose: 'YOU LOSE', you: 'YOU', cpu: 'CPU', hit: 'HIT!', miss: 'Whiff', slip: 'It slipped…', perfect: 'PERFECT', good: 'GOOD', tap: 'Tap to drop the claw' },
};

export const X160: Record<Lang, T160> = { ko, th, en };
