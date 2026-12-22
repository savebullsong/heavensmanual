// 170차 후속: 일을 중간에 멈추면 사장이 한마디 — 받을 돈은 장부에 남는다 (8시간을 채우거나 · 2시간 넘게 쉬고 다시 나오거나 · 퇴사하면 받는다)
import type { Lang } from './i18n.ts';

export interface T170j {
  /** 받을 돈이 있을 때 사장의 말 ({n} = 받을 돈) */
  stopLines: string[];
  /** 들어오자마자 멈췄다 (받을 돈 없음) */
  stopNone: string[];
  /** 사장의 말 뒤 알림 한 줄 — 언제 받는가 (금액은 사장이 이미 말했으니 적지 않는다) */
  stopNote: string;
}

export const X170j: Record<Lang, T170j> = {
  ko: {
    stopLines: [
      '벌써 가? 오늘 일한 {n}은 장부에 달아 둘게. 여덟 시간 다 채우면 한꺼번에 줄게.',
      '{n}, 적어 놨어. 하루를 다 채우면 그때 같이 받아 가.',
      '중간에 빠지면 돈은 하루 끝나고야. {n}, 안 떼먹으니까 걱정 말고.',
      '오늘은 여기까지? {n}은 마저 채우면 줄게. 그만둘 거면 나한테 말하고 가.',
    ],
    stopNone: ['들어오자마자 나가? 한 것도 없으니 줄 것도 없지.', '손도 안 대고 가네. 다음엔 좀 붙어 있어.'],
    stopNote: '받을 돈은 그대로 남아 있습니다 · 8시간을 채우거나, 2시간 넘게 쉬었다가 다시 출근하면 받습니다 (퇴사하면 바로 정산)',
  },
  th: {
    stopLines: [
      'จะไปแล้วเหรอ ค่าแรงวันนี้ {n} ฉันจดบัญชีไว้แล้ว ทำครบแปดชั่วโมงเมื่อไหร่ค่อยรับทีเดียว',
      '{n} จดไว้แล้วนะ ทำให้ครบวันแล้วค่อยมารับพร้อมกัน',
      'ออกกลางคันก็ต้องรอจบวันถึงจะได้เงิน {n} ไม่โกงหรอก ไม่ต้องห่วง',
      'วันนี้พอแค่นี้เหรอ {n} ทำต่อให้ครบแล้วจะจ่าย ถ้าจะลาออกก็มาบอกฉันก่อน',
    ],
    stopNone: ['เพิ่งเข้ามาก็จะออกแล้ว ยังไม่ได้ทำอะไรเลย ก็ไม่มีอะไรต้องจ่าย', 'ยังไม่ทันจับงานเลย คราวหน้าอยู่ให้นานกว่านี้หน่อย'],
    stopNote: 'ค่าแรงที่ค้างยังอยู่ครบ · ได้รับเมื่อทำครบ 8 ชั่วโมง หรือพักเกิน 2 ชั่วโมงแล้วกลับมาทำงานอีกครั้ง (ลาออกแล้วได้ทันที)',
  },
  en: {
    stopLines: [
      "Leaving already? I'll put today's {n} on the books. Finish the full eight hours and you get it all at once.",
      '{n}, written down. Finish the day and collect it then.',
      "Walk out mid-shift and you get paid when the day's done. {n}. I won't stiff you, relax.",
      "That's it for today? Finish the rest and the {n} is yours. If you're quitting, tell me first.",
    ],
    stopNone: ["In and out already? You did nothing, so there's nothing to pay.", "Didn't even lift a finger. Stick around longer next time."],
    stopNote: 'Your unpaid wages stay on the books · paid when you finish 8 hours, or when you come back to work after resting for more than 2 hours (quitting settles it right away)',
  },
};
