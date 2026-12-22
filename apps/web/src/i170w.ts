// 170차 후속 일자리 규칙: 합격 뒤 근무 안내 문자 · 문자로 휴가 알리기(사장의 답장은 좋게도 나쁘게도) ·
//   오래 안 나오면 해고(238차: 마지막 근무 뒤 윤회력 12일부터 하루마다 10% · 휴가를 알렸으면 5%) · 다른 나라로 떠나도 해고는 아니다 · 죽으면 퇴사 — 남은 급여는 그 나라 은행 통장으로
import type { Lang } from './i18n.ts';

export interface T170w {
  /** 합격 문자 바로 뒤 근무 안내 ({shop}) */
  rules: string[];
  /** 문자 대화 안의 단추 · 이미 알렸을 때 */
  leaveBtn: string; leaveSent: string;
  /** 내가 보내는 휴가 문자 */
  leaveOut: string[];
  /** 사장의 답장 — 좋게 · 나쁘게 */
  leaveYes: string[]; leaveNo: string[];
  /** 퇴사 · 해고 문자 ({shop}) — 남은 급여가 있으면 뒤에 pay ({n}) */
  moved: string; fired: string; firedLeave: string; death: string; pay: string;
}

export const X170w: Record<Lang, T170w> = {
  ko: {
    rules: [
      '[{shop}] 근무는 하루 8시간까지 가능합니다. 쉬는 날은 미리 문자로 알려 주세요. 연락 없이 오래 안 나오시면 다른 분을 구합니다.',
      '[{shop}] 하루 8시간까지 일할 수 있어요. 휴가는 꼭 미리 문자 주세요. 말없이 며칠씩 빠지면 곤란합니다.',
      '{shop} 사장입니다. 하루 여덟 시간까지 됩니다. 못 나오는 날은 미리 문자로 알려 줘요. 연락 없이 안 나오면 자리 없습니다.',
    ],
    leaveBtn: '휴가 알리기', leaveSent: '휴가를 알렸다 · 다시 출근하면 새로 알릴 수 있다',
    leaveOut: ['사장님, 며칠 쉬겠습니다. 미리 말씀드려요.', '사장님, 사정이 생겨서 며칠 못 나갑니다. 죄송합니다.', '휴가 좀 쓰겠습니다. 다녀와서 바로 출근할게요.'],
    leaveYes: ['알겠어요. 푹 쉬고 와요.', '미리 말해 줘서 고마워요. 자리 비워 둘게요.', '오케이. 다녀와서 연락 줘요.', '쉬어요. 대신 오면 바로 일해야 돼요.'],
    leaveNo: ['지금 사람 없는 거 알죠? …알았어요. 빨리 와요.', '또요? 이번만이에요.', '휴가는 무슨. 오래 안 나오면 자리 없어요.', '길게 쉬면 곤란해요. 그렇게 알아요.'],
    moved: '[{shop}] 출근하지 않아 퇴사 처리되었습니다.',
    fired: '[{shop}] 연락 없이 오래 나오지 않아 해고되었습니다.',
    firedLeave: '[{shop}] 휴가가 너무 길어 다른 분을 구했습니다. 해고 처리합니다.',
    death: '[{shop}] 소식 들었습니다. 명복을 빕니다. 퇴사 처리했습니다.',
    pay: ' 남은 급여는 계좌로 이체합니다 ({n}).',
  },
  th: {
    rules: [
      '[{shop}] ทำงานได้วันละไม่เกิน 8 ชั่วโมง วันไหนจะหยุดกรุณาส่งข้อความแจ้งล่วงหน้า ถ้าหายไปนานโดยไม่บอก เราจะหาคนใหม่',
      '[{shop}] ทำงานได้วันละไม่เกิน 8 ชั่วโมง จะลาหยุดต้องส่งข้อความบอกก่อนนะ หายไปหลายวันเงียบ ๆ ไม่ได้',
      'เจ้าของ {shop} เอง ทำงานได้วันละไม่เกินแปดชั่วโมง วันไหนมาไม่ได้ส่งข้อความบอกก่อน ถ้าไม่มาเฉย ๆ ก็ไม่มีที่ให้',
    ],
    leaveBtn: 'แจ้งลาหยุด', leaveSent: 'แจ้งลาแล้ว · กลับมาทำงานแล้วจึงแจ้งใหม่ได้',
    leaveOut: ['พี่ครับ ขอหยุดสักสองสามวันนะครับ แจ้งไว้ก่อน', 'ขอโทษครับ มีธุระ มาทำงานไม่ได้หลายวัน', 'ขอลาพักหน่อยนะครับ กลับมาแล้วจะเข้างานเลย'],
    leaveYes: ['ได้ ไปพักให้เต็มที่', 'ขอบใจที่บอกก่อนนะ จะเก็บที่ไว้ให้', 'โอเค กลับมาแล้วทักมา', 'พักเถอะ แต่กลับมาต้องทำงานเลยนะ'],
    leaveNo: ['รู้ใช่ไหมว่าตอนนี้คนไม่พอ …ก็ได้ รีบกลับมา', 'อีกแล้วเหรอ ครั้งนี้ครั้งเดียวนะ', 'ลาอะไรกัน หายไปนานก็ไม่มีที่แล้ว', 'หยุดนานไม่ได้นะ รู้ไว้ด้วย'],
    moved: '[{shop}] คุณไม่มาทำงาน จึงพ้นสภาพพนักงานแล้ว',
    fired: '[{shop}] คุณขาดงานนานโดยไม่แจ้ง จึงถูกเลิกจ้าง',
    firedLeave: '[{shop}] ลานานเกินไป เราได้คนใหม่แล้ว จึงขอเลิกจ้าง',
    death: '[{shop}] เราทราบข่าวแล้ว ขอแสดงความเสียใจด้วย ทางร้านได้ดำเนินการให้คุณพ้นสภาพพนักงานแล้ว',
    pay: ' ค่าแรงที่ค้างจะโอนเข้าบัญชี ({n})',
  },
  en: {
    rules: [
      "[{shop}] You can work up to 8 hours a day. Please text us ahead of any days off. If you vanish for long without a word, we'll hire someone else.",
      '[{shop}] Up to 8 hours a day. For time off, text me first. Disappearing for days without notice is a problem.',
      "{shop} owner here. Eight hours a day max. Can't come in? Text me beforehand. No-shows lose the spot.",
    ],
    leaveBtn: 'Give notice of time off', leaveSent: "Time off reported · you can give notice again once you’re back at work",
    leaveOut: ["Hi boss, I'll be off for a few days. Letting you know ahead.", "Sorry boss, something came up. I can't come in for a few days.", "I'd like to take some time off. I'll be back at work right after."],
    leaveYes: ['Sure. Get some rest.', "Thanks for telling me first. I'll keep your spot.", 'Okay. Text me when you are back.', 'Take it. But you work the moment you are back.'],
    leaveNo: ["You know we're short-staffed? …Fine. Come back quick.", 'Again? Just this once.', 'Time off? Stay away too long and the spot is gone.', "Long breaks don't work for me. Just so you know."],
    moved: "[{shop}] You didn't come in, so your employment has ended.",
    fired: '[{shop}] You were absent too long without notice. You are dismissed.',
    firedLeave: "[{shop}] Your time off ran too long and we've hired someone else. You are dismissed.",
    death: '[{shop}] We heard the news. Our condolences. We’ve processed your departure.',
    pay: ' Your remaining wages will be transferred to your bank account ({n}).',
  },
};
