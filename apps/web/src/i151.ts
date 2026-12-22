import type { Lang } from './i18n.ts';

/** 151차: 천국 구름섬의 작은 병원 '헤럴드 의원' — 대머리 의사 헤럴드 · 성전환 시술 (천국은 남녀의 구별이 흐리다 — 겉모습은 바꿀 수 있다) */
export interface Tx151 {
  heraldName: string;
  heraldHello: string[];
  /** {p} 값 */
  heraldOptSwap: string;
  heraldOptAsk: string;
  heraldBye: string;
  /** {a} 지금 모습 · {b} 바뀔 모습 */
  heraldConfirm: string;
  heraldYes: string;
  heraldNo: string;
  heraldDoing: string;
  heraldDone: string[];
  heraldLater: string;
  heraldLore: string[];
  sexM: string;
  sexF: string;
}

export const X151: Record<Lang, Tx151> = {
  ko: {
    heraldName: '헤럴드',
    heraldHello: ['어서 오세요. 머리카락은 못 돌려드립니다. 그것 말고는 대부분 됩니다.', '천국에 아픈 사람은 없어요. 그래서 저는 주로 다른 걸 고칩니다.', '앉으세요. 의자가 구름이라 조금 꺼집니다.'],
    heraldOptSwap: '성전환 시술 받기 ({p})',
    heraldOptAsk: '천국의 성별에 대해 묻는다',
    heraldBye: '그만두기',
    heraldConfirm: '지금 모습은 {a}예요. {b}의 모습으로 바꿀까요? 기억은 그대로 남습니다 — 그건 제 일이 아니라서요.',
    heraldYes: '바꿔 주세요',
    heraldNo: '조금 더 생각해 볼게요',
    heraldDoing: '눈을 감으세요. 셋까지 세면 끝납니다. …하나. 둘.',
    heraldDone: ['셋. 끝났습니다. 거울은 저쪽에 있어요.', '셋. 잘 맞네요. 처음부터 이쪽이었던 것처럼.'],
    heraldLater: '천천히 생각하세요. 여기선 시간이 넉넉합니다.',
    heraldLore: ['천국 사람에게는 성별이 없어요. 겉모습은 영혼이 입고 온 옷 같은 거죠.', '그래서 바꾸는 것도 어렵지 않습니다. 옷을 갈아입는 것보다 조금 더 걸릴 뿐.', '다만 기억은 못 바꿔요. 남자로, 여자로 살았던 기억은 꽤 단단하거든요.', '…제 머리요? 그건 천국에서도 안 됩니다.'],
    sexM: '남자', sexF: '여자',
  },
  th: {
    heraldName: 'เฮรัลด์',
    heraldHello: ['เชิญครับ เส้นผมคืนให้ไม่ได้นะครับ นอกนั้นทำได้เกือบหมด', 'ในสวรรค์ไม่มีใครป่วยครับ ผมเลยรักษาอย่างอื่นเป็นส่วนใหญ่', 'นั่งก่อนครับ เก้าอี้เป็นเมฆ จะยุบลงนิดหน่อย'],
    heraldOptSwap: 'รับการแปลงเพศ ({p})',
    heraldOptAsk: 'ถามเรื่องเพศในสวรรค์',
    heraldBye: 'ไว้ก่อน',
    heraldConfirm: 'ตอนนี้คุณดูเป็น{a} จะเปลี่ยนเป็นรูปร่างของ{b}ไหมครับ ความทรงจำยังอยู่เหมือนเดิม อันนั้นไม่ใช่งานของผม',
    heraldYes: 'เปลี่ยนเลย',
    heraldNo: 'ขอคิดดูอีกหน่อย',
    heraldDoing: 'หลับตาครับ นับถึงสามก็เสร็จ …หนึ่ง สอง',
    heraldDone: ['สาม เสร็จแล้วครับ กระจกอยู่ทางโน้น', 'สาม เข้ากันดีนะครับ เหมือนเป็นแบบนี้มาตั้งแต่แรก'],
    heraldLater: 'ค่อยๆ คิดครับ ที่นี่มีเวลาเหลือเฟือ',
    heraldLore: ['คนในสวรรค์ไม่มีเพศครับ รูปร่างภายนอกก็เหมือนเสื้อผ้าที่วิญญาณสวมมา', 'เปลี่ยนก็เลยไม่ยาก ใช้เวลานานกว่าเปลี่ยนเสื้อนิดเดียว', 'แต่ผมเปลี่ยนความทรงจำไม่ได้ครับ ความทรงจำที่เคยใช้ชีวิตเป็นผู้ชายหรือผู้หญิงนั้นฝังลึกทีเดียว', '…ผมของผมเหรอครับ เรื่องนั้นขนาดสวรรค์ก็ช่วยไม่ได้'],
    sexM: 'ผู้ชาย', sexF: 'ผู้หญิง',
  },
  en: {
    heraldName: 'Herald',
    heraldHello: ['Welcome. I can’t give you back your hair. Most other things, I can.', 'Nobody gets sick in heaven. So I mostly fix other things.', 'Have a seat. The chair is a cloud, so it sinks a little.'],
    heraldOptSwap: 'Gender reassignment ({p})',
    heraldOptAsk: 'Ask about gender in Heaven',
    heraldBye: 'Not now',
    heraldConfirm: 'Right now you look like {a}. Shall I make you look like {b}? Your memories stay — those aren’t my department.',
    heraldYes: 'Please do',
    heraldNo: 'Let me think a little more',
    heraldDoing: 'Close your eyes. It’s done by the count of three. …One. Two.',
    heraldDone: ['Three. Done. The mirror is over there.', 'Three. It suits you. As if it had always been this way.'],
    heraldLater: 'Take your time. There is plenty of it up here.',
    heraldLore: ['People in Heaven have no gender. Your appearance is like the clothes your soul was wearing when it arrived.', 'So changing it isn’t hard. It takes a little longer than changing clothes, that’s all.', 'But I can’t change your memories. What it felt like to live as a man or a woman stays with you.', '…My hair? Not even Heaven can help with that.'],
    sexM: 'a man', sexF: 'a woman',
  },
};
