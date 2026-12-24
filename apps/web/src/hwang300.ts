/**
 * 300차 미스 황에게 묻기 — 천국에서 다시 태어나 본 사람이 12번째 환생부터 물을 수 있는 말.
 * - 환생 12번마다 새 물음 하나 (12 · 24 · … · 132 → 열하나). 한 생에 하나씩 · 묻지 않고 지나간 것은 다음 생에 이어서 나온다
 * - 144번째 환생부터는 열하나에 둘을 더한 열셋 가운데 아무거나 (한 생에 하나)
 */
import type { Lang } from './i18n.ts';

export type HwQa = [ask: string, answer: string];
export const HW_STEP = 12, HW_SEQ = 11, HW_FREE = 144;
export interface Hw300 { /** 차례로 물은 수 */ n: number; /** 마지막으로 물은 생 */ life?: number; /** 144번 뒤 마지막에 나온 것 */ last?: number }
/** 이번 생에 물을 수 있는 물음 (없으면 null). born = 천국에서 다시 태어난 적이 있나 · rnd = 0~1 */
export function hwPick(lives: number, born: boolean, s: Hw300 | undefined, rnd: number): number | null {
  if (!born || lives < HW_STEP || s?.life === lives) return null;
  const n = s?.n ?? 0;
  if (n < HW_SEQ) return n < Math.floor(lives / HW_STEP) ? n : null;
  if (lives < HW_FREE) return null;
  let k = Math.floor(rnd * (HW_SEQ + 2)); if (k === s?.last) k = (k + 1) % (HW_SEQ + 2);
  return k;
}
export const X300: Record<Lang, { qa: HwQa[] }> = {
  ko: { qa: [
    ['당신은 천사 아닌가요?', '아니요.'],
    ['당신은 천사처럼 예쁜 것 같아요.', '고마워요.'],
    ['당신은 천사가 분명해요.', '네. 고마워요.'],
    ['연락처 좀 주실래요?', '전화판매 연락처에 고객님은 포함돼 있어요.'],
    ['당신을 어디서 봤던 것 같아요.', '당신은 기억을 잃고 자주 오니까요.'],
    ['당신의 날개는 어디 갔어요?', '나는 조류가 아니에요.'],
    ['금발 염색이 멋지네요.', '내 원래 머리카락 색이에요.'],
    ['어떻게 해야 그만 태어날 수 있지요?', '안 태어나면 되잖아요.'],
    ['어떻게 해야 안 태어날 수 있어요?', '그런 고민을 해결한 사람들은 오래전에 아이를 안 만들었을 거예요.'],
    ['저는 진지해요. 나는 매우 위대한 사람 같아요. 그렇지 않으면 이럴 순 없어.', '과대망상이에요. 우주 쓰레기 님.'],
    ['잘 지냈어요? 나는 또 태어났어요.', '반가워요. 좀 다른 곳에서 태어났으면 좋았을 텐데…'],
    ['당신을 건든 건 내 실수예요.', '괜찮아요. 처음도 아니니까. 이놈의 인기란…'],
    ['저를 용서해 줄래요?', '어떤 죄는 상대가 죽어도 용서가 안 돼요. 근데 상대가 죽으면 죄를 청구할 수가 없잖아요. 그러니까 지옥으로 가세요.'],
  ] },
  th: { qa: [
    ['คุณเป็นนางฟ้าใช่ไหม', 'เปล่าค่ะ'],
    ['คุณสวยเหมือนนางฟ้าเลย', 'ขอบคุณค่ะ'],
    ['คุณต้องเป็นนางฟ้าแน่ ๆ', 'ค่ะ ขอบคุณค่ะ'],
    ['ขอเบอร์ติดต่อได้ไหม', 'เบอร์คุณลูกค้าอยู่ในรายชื่อขายของทางโทรศัพท์แล้วค่ะ'],
    ['เหมือนเคยเจอคุณที่ไหนมาก่อน', 'ก็คุณความจำเสื่อมแล้วมาบ่อย ๆ นี่คะ'],
    ['ปีกของคุณหายไปไหน', 'ฉันไม่ใช่สัตว์ปีกค่ะ'],
    ['ย้อมผมทองสวยจัง', 'สีผมจริงของฉันค่ะ'],
    ['ต้องทำยังไงถึงจะเลิกเกิดได้', 'ก็อย่าเกิดสิคะ'],
    ['แล้วทำยังไงถึงจะไม่ต้องเกิด', 'คนที่แก้ปัญหานั้นได้ เขาคงไม่มีลูกกันไปตั้งนานแล้วค่ะ'],
    ['ผมจริงจังนะ ผมว่าผมเป็นคนยิ่งใหญ่มาก ไม่งั้นจะเป็นแบบนี้ได้ยังไง', 'หลงผิดคิดว่าตัวเองใหญ่โตค่ะ คุณขยะอวกาศ'],
    ['สบายดีไหม ผมเกิดมาอีกแล้ว', 'ยินดีที่ได้เจอค่ะ ถ้าไปเกิดที่อื่นได้ก็คงดี…'],
    ['ที่ไปยุ่งกับคุณเป็นความผิดของผมเอง', 'ไม่เป็นไรค่ะ ไม่ใช่ครั้งแรกอยู่แล้ว เฮ้อ คนมันฮอต…'],
    ['ยกโทษให้ผมได้ไหม', 'บาปบางอย่าง ต่อให้อีกฝ่ายตายไปแล้วก็ยังยกโทษให้ไม่ได้ค่ะ แต่พอเขาตาย ก็ไม่มีใครมาเรียกร้องแล้วใช่ไหมคะ เพราะฉะนั้นไปนรกเถอะค่ะ'],
  ] },
  en: { qa: [
    ["Aren't you an angel?", 'No.'],
    ["You're as pretty as an angel.", 'Thank you.'],
    ['You must be an angel.', 'Yes. Thank you.'],
    ['Could I have your number?', 'You are already on our telemarketing list.'],
    ["I feel like I've seen you somewhere.", 'You lose your memory and come here a lot.'],
    ['Where did your wings go?', "I'm not poultry."],
    ['Nice blonde dye.', "That's my natural hair colour."],
    ['How do I stop being born?', "Just don't be born."],
    ['How do I manage not to be born?', 'The people who solved that one stopped having children long ago.'],
    ["I'm serious. I think I'm a very great person. It couldn't be like this otherwise.", "That's delusions of grandeur, Mr. Space Trash."],
    ['How have you been? I was born again.', 'Good to see you. It would have been nice if you were born somewhere else, though…'],
    ['Bothering you was my mistake.', "It's fine. It isn't the first time. The price of being popular…"],
    ['Will you forgive me?', "Some sins can't be forgiven even after the other person dies. But once they're dead, nobody is left to press the claim. So please go to hell."],
  ] },
};
