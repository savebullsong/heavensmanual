/** 316차 글: 5층 민낯의 문지기 — 대답 대신 덤빈다 */
import type { Lang } from './i18n.ts';

export interface X316T {
  /** 고를 말 (사용자가 정한 말) */ attack: string;
  /** 문지기의 대답 */ answer: string;
  /** {t} = 다음 층주가 서는 때 (HH:MM) */ rule: string; foe: string;
  win: string; calm: string;
  start: string[]; see: string[];
}
export const X316: Record<Lang, X316T> = {
  ko: {
    attack: '뭐라는 거야? 짜증나게? 공격한다.',
    answer: '지금 그 얼굴이 제일 솔직하군요. 그럼 창으로 답하겠습니다.',
    rule: '문지기 둘을 모두 쓰러뜨리면 올라간다. 지면 {t}까지 적으로 남는다.',
    foe: '문지기들이 창을 거두지 않는다. 둘 다 쓰러뜨려야 지나간다. ({t}까지)',
    win: '문지기 둘이 쓰러졌다. 길이 비었다.',
    calm: '새 층주가 섰다. 문지기들이 창을 거두었다.',
    start: ['그 말, 창끝에 대고 다시 해 봐라.', '얼굴은 봤다. 이제 등을 볼 차례다.', '우린 둘이다. 억울해하지 마라.', '짜증은 우리도 난다. 하루 종일 서 있거든.'],
    see: ['아까 그 얼굴이다.', '또 왔군. 끈기 하나는 맨얼굴이야.', '짜증난다던 그자다!', '창 내려놓을 틈을 안 주네.', '오늘은 못 올라간다.'],
  },
  th: {
    attack: 'พูดอะไรของแก น่ารำคาญ โจมตีเลย',
    answer: 'หน้าตอนนี้แหละจริงใจที่สุด งั้นขอตอบด้วยหอก',
    rule: 'ล้มผู้เฝ้าประตูทั้งสองคน แล้วจะขึ้นไปได้ ถ้าแพ้ พวกเขาจะเป็นศัตรูจนถึง {t}',
    foe: 'ผู้เฝ้าประตูไม่ยอมลดหอก ต้องล้มทั้งสองคนถึงจะผ่านได้ (จนถึง {t})',
    win: 'ผู้เฝ้าประตูทั้งสองล้มแล้ว ทางโล่ง',
    calm: 'เจ้าชั้นคนใหม่มาแล้ว ผู้เฝ้าประตูลดหอกลง',
    start: ['พูดคำนั้นอีกทีสิ ต่อหน้าปลายหอกนี่', 'หน้าเห็นแล้ว ต่อไปจะได้เห็นหลัง', 'เรามีสองคน อย่ามาบ่นว่าไม่ยุติธรรม', 'พวกเราก็รำคาญเหมือนกัน ยืนมาทั้งวันแล้ว'],
    see: ['หน้าเมื่อกี้นี่', 'มาอีกแล้ว เรื่องความอึดนี่ไม่ต้องใส่หน้ากากเลย', 'คนที่บอกว่ารำคาญไง!', 'ไม่ให้วางหอกพักเลยนะ', 'วันนี้ขึ้นไม่ได้'],
  },
  en: {
    attack: "What are you on about? You're annoying me. I attack.",
    answer: 'That is the most honest face you have shown. Then I will answer with a spear.',
    rule: 'Bring down both gatekeepers and you go up. Lose, and they stay hostile until {t}.',
    foe: 'The gatekeepers will not lower their spears. Bring down both to pass. (until {t})',
    win: 'Both gatekeepers are down. The way is clear.',
    calm: 'A new floor lord stands. The gatekeepers lower their spears.',
    start: ['Say that again, to the tip of this spear.', "I've seen your face. Now I'll see your back.", "There are two of us. Don't call it unfair.", "We're annoyed too. We've been standing here all day."],
    see: ["That's the face from before.", 'Back again. Your stubbornness wears no mask.', "It's the one who got annoyed!", 'Not even time to put the spear down.', "You're not going up today."],
  },
};
