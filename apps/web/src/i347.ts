/** 347차의 글 — 할 일이 끝났을 때의 화면 · 환생 로비에서 자릿수가 넘치는 카르마 장부 */
import type { Lang } from './i18n.ts';
export interface T347 {
  done: string; expBoth: string; expSoul: string;
  /** 장부가 고장 났을 때 창 모서리에 뜨는 딱지 */ err: string[];
  /** 장부가 돌아온 뒤 환생관이 하는 말 (루엔 친절한 존댓말 · 파샤르 냉정한 존댓말 · 할아버지 무관심) */ luen: string[]; pashar: string[]; grandpa: string[];
}
export const X347: Record<Lang, T347> = {
  ko: {
    done: '할 일이 끝났다.', expBoth: '육격 · 영격 경험치 +{p}%', expSoul: '영격 경험치 +{p}%',
    err: ['장부 오류', '자릿수 초과', '칸이 모자람', '셀 수 없음'],
    luen: ['어머, 장부가 또 숫자를 쏟았네요. 놀라지 마세요. 영혼님 것은 제가 따로 적어 두었어요.', '방금 그 숫자는 안 보셔도 돼요. 지난달에는 0이 복도까지 굴러 나갔거든요.', '모든 여정을 한 줄에 더하려니 칸이 모자란가 봐요. 지금은 괜찮아요.', '종이가 놀란 거예요. 숨 한 번 쉬고 나면 제자리로 돌아와요.'],
    pashar: ['보지 마십시오. 장부의 문제이지 당신의 문제가 아닙니다.', '자릿수 초과입니다. 기록국에 보고했습니다. 이번이 사천 번째입니다.', '숫자는 돌아왔습니다. 당신이 지은 것도 그대로입니다.', '다른 사람의 업이 섞여 들어왔습니다. 방금 본 것은 잊으십시오.'],
    grandpa: ['그거? 놔두면 돌아와.', '나도 한때는 세어 봤지. 관뒀어.', '숫자가 길면 뭐 하나. 나가는 문은 하나인데.'],
  },
  th: {
    done: 'สิ่งที่ต้องทำเสร็จสิ้นแล้ว', expBoth: 'ค่าประสบการณ์ร่างกายและวิญญาณ +{p}%', expSoul: 'ค่าประสบการณ์วิญญาณ +{p}%',
    err: ['สมุดบัญชีขัดข้อง', 'เลขเกินหลัก', 'ช่องไม่พอ', 'นับไม่ได้'],
    luen: ['ตายจริง สมุดบัญชีทำตัวเลขหกอีกแล้วค่ะ ไม่ต้องตกใจนะคะ ของคุณดิฉันจดแยกไว้แล้ว', 'ตัวเลขเมื่อกี้ไม่ต้องสนใจก็ได้ค่ะ เดือนก่อนเลขศูนย์กลิ้งออกไปถึงทางเดินเลย', 'คงเพราะต้องรวมทุกการเดินทางไว้ในบรรทัดเดียว ช่องเลยไม่พอ ตอนนี้เรียบร้อยแล้วค่ะ', 'กระดาษมันตกใจน่ะค่ะ หายใจสักครั้งเดี๋ยวก็กลับเข้าที่'],
    pashar: ['อย่ามองครับ เป็นปัญหาของสมุดบัญชี ไม่ใช่ของคุณ', 'เลขเกินหลัก ผมรายงานสำนักทะเบียนแล้ว ครั้งนี้เป็นครั้งที่สี่พัน', 'ตัวเลขกลับมาแล้ว สิ่งที่คุณเคยทำไว้ก็ยังอยู่เท่าเดิม', 'กรรมของคนอื่นปนเข้ามา สิ่งที่เพิ่งเห็นขอให้ลืมเสีย'],
    grandpa: ['อันนั้นน่ะเหรอ ปล่อยไว้เดี๋ยวก็กลับมาเอง', 'เมื่อก่อนข้าก็เคยนั่งนับ เลิกแล้ว', 'เลขยาวแล้วไง ประตูทางออกมีบานเดียว'],
  },
  en: {
    done: 'The task is done.', expBoth: 'Body and soul experience +{p}%', expSoul: 'Soul experience +{p}%',
    err: ['LEDGER ERROR', 'TOO MANY DIGITS', 'OUT OF COLUMNS', 'UNCOUNTABLE'],
    luen: ['Oh dear, the ledger has spilled its numbers again. Please don’t worry. I keep yours written down separately.', 'You needn’t mind that number. Last month the zeros rolled all the way out into the corridor.', 'It has to add every journey on a single line, so it must have run out of columns. It’s all right now.', 'The paper was only startled. Take a breath and everything goes back to its place.'],
    pashar: ['Do not look. The fault is the ledger’s, not yours.', 'Too many digits. I have reported it to the Records Office. This makes four thousand times.', 'The numbers are back. So is everything you have done.', 'Someone else’s karma got mixed in. Forget what you just saw.'],
    grandpa: ['That? Leave it. It comes back.', 'I used to count them once. I gave it up.', 'What good is a long number? There’s only the one door out.'],
  },
};
