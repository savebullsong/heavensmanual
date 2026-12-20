/**
 * 247차 문구 — 천국에서 쓰러진 뒤 깨어남 · 대사제 지옥 기여도 · 관리자 칭찬/선물 횟수 · 권속 화살 …
 */
import type { Lang } from './i18n.ts';

export interface T247 {
  /** 천국에서 쓰러진 뒤, 오두막 앞에서 기다리던 황색날개 (죽음을 모르는 듯) */
  ywWake: string[];
  /** 관리자에게만: 칭찬 · 선물 횟수 */
  bondAdmin: string;
  /** 소지품 아래: 원거리 권속이 쓰는 화살 */
  mercArrows: string;
  /** 대사제: 지옥 기여도 (기여도가 생기면 단추가 나타난다) */
  contribBtn: string; contribTalk: string[];
}

const ko: T247 = {
  ywWake: [
    '잘 잤어요?', '잠을 많이 자네요.', '배고프세요?', '어머, 이제 일어났어요? 해가 벌써 저만큼 갔어요.', '꿈꿨어요? 표정이 어딘가 멀리 다녀온 사람 같아요.',
    '베개 자국이 볼에 그대로 있어요.', '아침은 걸렀죠? 구름빵 하나 사 줄까요?', '천국에서 늦잠은 죄가 아니에요. 그래도 좀 많이 자긴 했어요.',
    '문 두드려도 대답이 없길래 그냥 기다렸어요.', '머리가 까치집이에요. 아, 고쳐 주진 않을 거예요.', '오늘은 어디 갈 거예요? 저 오늘 하루 비어 있어요.',
    '어제 일은 기억나요? …아니, 그냥 물어본 거예요.', '기지개 한 번 켜요. 날개가 없어도 시원해요.', '푹 잤으면 됐어요. 그거면 된 거예요.',
  ],
  bondAdmin: '관리자 · 칭찬 {p}/144 · 선물 {g}/144',
  mercArrows: '권속 화살 {n}',
  contribBtn: '지옥 기여도',
  contribTalk: [
    '이번 여정에 그대가 쌓은 지옥 기여도는 {c}닢이오. 악업을 다 씻은 몸으로 회당에 바친 노전만 여기에 적히지.',
    '기여도만큼 파샤르의 환전 창구가 그대에게 너그러워지오. 노전을 현실 돈으로 바꿀 때 세금이 무거워지기 시작하는 선이 {k}닢까지 넓어졌소.',
    '다만 기여도는 이번 여정의 것이오. 다시 태어나면 장부는 0에서 다시 시작하지.',
    '지옥도 장부를 씁니다. 다만 우리는 지운 줄을 지우지 않고 남겨 두오. 그대가 무엇을 바쳤는지 잊지 않으려고.',
  ],
};
const th: T247 = {
  ywWake: [
    'หลับสบายไหม', 'นอนเยอะจังเลยนะ', 'หิวไหม', 'อ้าว ตื่นแล้วเหรอ ตะวันไปไกลแล้วนะ', 'ฝันอะไรมาเหรอ หน้าเหมือนคนเพิ่งกลับจากที่ไกลๆ',
    'รอยหมอนยังติดแก้มอยู่เลย', 'ข้ามมื้อเช้าใช่ไหม ซื้อขนมปังเมฆให้สักก้อนไหม', 'บนสวรรค์ตื่นสายไม่ใช่บาป แต่ก็นอนนานไปหน่อยนะ',
    'เคาะประตูแล้วไม่มีใครตอบ เลยรออยู่ตรงนี้', 'ผมยุ่งเป็นรังนกเลย อ้อ ไม่ช่วยจัดให้หรอกนะ', 'วันนี้จะไปไหน วันนี้ฉันว่างทั้งวัน',
    'จำเรื่องเมื่อวานได้ไหม …เปล่า แค่ถามดูเฉยๆ', 'บิดขี้เกียจสักทีสิ ไม่มีปีกก็สดชื่นได้', 'หลับสบายก็พอแล้ว แค่นั้นก็พอ',
  ],
  bondAdmin: 'แอดมิน · ชม {p}/144 · ของขวัญ {g}/144',
  mercArrows: 'ลูกธนูของบริวาร {n}',
  contribBtn: 'คะแนนอุทิศแด่นรก',
  contribTalk: [
    'คะแนนอุทิศแด่นรกที่ท่านสะสมในการเดินทางครั้งนี้คือ {c} เหรียญ จะบันทึกเฉพาะเหรียญที่ถวายต่อหอไถ่บาปหลังชำระบาปจนหมดแล้วเท่านั้น',
    'ยิ่งอุทิศมาก ช่องแลกเงินของปาชาร์ก็ยิ่งผ่อนปรน เส้นที่ภาษีเริ่มหนักเมื่อแลกเหรียญเป็นเงินโลกจริงขยายไปถึง {k} เหรียญแล้ว',
    'แต่คะแนนนี้เป็นของการเดินทางครั้งนี้เท่านั้น เกิดใหม่เมื่อไร บัญชีก็เริ่มที่ศูนย์',
    'นรกก็มีบัญชีเหมือนกัน เพียงแต่เราไม่ลบบรรทัดที่ขีดฆ่า เก็บไว้เพื่อจะไม่ลืมว่าท่านถวายอะไรไป',
  ],
};
const en: T247 = {
  ywWake: [
    'Sleep well?', 'You sleep a lot, you know.', 'Hungry?', 'Oh, you’re up? The sun’s already way over there.', 'Were you dreaming? You look like someone back from somewhere far.',
    'There’s still a pillow crease on your cheek.', 'Skipped breakfast, didn’t you? Want a cloud bun?', 'Sleeping in isn’t a sin in Heaven. Still, that was a lot of sleep.',
    'I knocked and nobody answered, so I just waited.', 'Your hair’s a bird’s nest. No, I’m not fixing it.', 'Where are we going today? I’m free all day.',
    'Do you remember yesterday? …No reason. Just asking.', 'Have a good stretch. It feels nice even without wings.', 'If you slept well, that’s enough. That’s all that matters.',
  ],
  bondAdmin: 'Admin · Praise {p}/144 · Gifts {g}/144',
  mercArrows: 'Familiar arrows {n}',
  contribBtn: 'Hell contribution',
  contribTalk: [
    'Your Hell contribution this journey stands at {c} notes. Only notes offered to the Hall after your sins were fully washed are written here.',
    'The more you give, the gentler Pashar’s exchange counter becomes. The line where tax turns heavy when you change notes into real money now reaches {k} notes.',
    'But the contribution belongs to this journey alone. Be reborn, and the ledger starts again at zero.',
    'Hell keeps ledgers too. We just never erase a struck-out line — so we won’t forget what you gave.',
  ],
};

export const X247: Record<Lang, T247> = { ko, th, en };
