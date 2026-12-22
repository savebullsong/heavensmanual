/**
 * 250차 문구 — 떨군 물건이 어디로 갔는지 (황혼 · 보관 우리 · 누가 주워 감 · 재가 되어 흩어짐) · 황혼이 먼저 꺼내 준다 · 택시 목적지(경호 회사)
 */
import type { Lang } from './i18n.ts';

export interface T250 {
  /** 황혼에게 말을 걸면 거둬 둔 물건이 있다고 먼저 말한다 ({n} 개수) */
  hwHasLost: string[];
  /** 미스 황: 떨군 물건이 보관 우리에 있다고 먼저 말한다 ({n}) · 우리 열기 */
  mhHasLost: string[]; mhOpenCage: string;
  /** 거절하거나 돈이 모자라 못 찾았을 때 — 다음엔 어디서 (황혼: 대화하기 · 미스 황: 보관 우리) */
  hwLaterHint: string[]; mhLaterHint: string[];
  /** 보관 우리 · 지옥 탭: 황혼이 거둬 둔 물건 */
  cageHlostHead: string; cageHlostBtn: string; cageHlostAway: string;
  /** 쓰러진 자리의 물건이 어디로 갔나 — 10분이 지나 · 그 층을 떠나 · 실내라 곧장 ({item}) */
  lostHwExpire: string; lostHwLeft: string; lostHwNow: string;
  lostVaultExpire: string; lostVaultLeft: string; lostVaultNow: string;
  /** 남이 먼저 주웠다 ({item} · {n} 노전) */
  lostTaken: string; notesTaken: string;
  /** 떨군 노전이 10분 동안 아무도 줍지 않아 흩어졌다 ({n}) */
  notesGone: string;
  /** 택시 행선지 종류 */
  cabPguard: string;
  /** 남의 경호원 이름표 ({o} 주인 · {tag} 프라임가드 요원 · 조직원) */
  rescOwner: string;
}

const ko: T250 = {
  hwHasLost: [
    '잃어버린 물건 {n}개, 아무도 안 주워서 제가 거둬 뒀어요. 지금 찾아갈래요?',
    '바닥에 굴러다니던 거 {n}개, 제가 맡아 두고 있어요. 가져가실래요?',
    '잊으셨을까 봐요. 잃어버린 물건 {n}개가 아직 저한테 있어요.',
  ],
  mhHasLost: [
    '손님이 길에서 잃어버린 물건 {n}개, 저희 보관 우리로 들어와 있어요. 지금 꺼내 드릴까요?',
    '떨어트리신 물건 {n}개가 우리 안에 있어요. 앵무새한테 수수료만 주시면 돼요.',
    '아, 맞다. 길에서 주인 없이 굴러다니던 손님 물건 {n}개, 우리에 넣어 뒀어요.',
  ],
  mhOpenCage: '보관 우리 열기',
  hwLaterHint: [
    '급할 거 없어요. 다음에 오시면 \'대화하기\'에서 \'잃어버린 물건 찾기\'를 고르세요. 그대로 있을 거예요.',
    '그럼 두고 갈게요. 찾고 싶을 땐 \'대화하기\'로 저를 부르세요. 썩진 않아요.',
  ],
  mhLaterHint: [
    '괜찮아요. 우리 옆 앵무새한테 말 거시면 언제든 꺼내 드려요.',
    '나중에 오셔도 돼요. 보관 우리는 앵무새가 열어요. 물건은 그대로 있을 거예요.',
  ],
  cageHlostHead: '황혼이 거둬 둔 물건 — 떨어트린 채 아무도 줍지 않은 것',
  cageHlostBtn: '황혼에게 찾기',
  cageHlostAway: '유황새의 황혼에게서만 찾을 수 있다.',
  lostHwExpire: '쓰러진 자리의 {item} — 10분 동안 아무도 줍지 않아 유황새의 황혼이 거둬 갔다.',
  lostHwLeft: '쓰러진 자리의 {item} — 그 층을 떠나 유황새의 황혼이 거둬 갔다.',
  lostHwNow: '{item} — 실내라 바닥에 남지 않고 곧장 유황새의 황혼에게 갔다.',
  lostVaultExpire: '쓰러진 자리의 {item} — 10분 동안 아무도 줍지 않아 우주새 보관 우리로 갔다.',
  lostVaultLeft: '쓰러진 자리의 {item} — 그 거리를 떠나 우주새 보관 우리로 갔다.',
  lostVaultNow: '{item} — 실내라 바닥에 남지 않고 곧장 우주새 보관 우리로 갔다.',
  lostTaken: '쓰러진 자리의 {item} — 누군가 먼저 주워 갔다.',
  notesTaken: '쓰러진 자리의 노전 {n}닢 — 누군가 먼저 주워 갔다.',
  notesGone: '쓰러진 자리의 노전 {n}닢 — 10분 동안 아무도 줍지 않아 재가 되어 흩어졌다.',
  cabPguard: '경호 회사',
  rescOwner: '{o}의 {tag}',
};

const en: T250 = {
  hwHasLost: [
    'You dropped {n} things and nobody picked them up, so I took them in. Want them back now?',
    'I’m keeping {n} things that were rolling around on the ground. Will you take them?',
    'In case you forgot — I still have {n} of the things you dropped.',
  ],
  mhHasLost: [
    '{n} things you dropped on the street ended up in our storage cage. Shall I take them out now?',
    '{n} of your dropped things are in the cage. Just pay the parrot its fee.',
    'Oh, right — {n} of your things were lying ownerless in the street. I put them in the cage.',
  ],
  mhOpenCage: 'Open the storage cage',
  hwLaterHint: [
    'No rush. Next time, choose “Find what I lost” under “Talk”. They’ll still be here.',
    'Then I’ll keep them. When you want them, call me with “Talk”. They won’t rot.',
  ],
  mhLaterHint: [
    'That’s fine. Talk to the parrot by the cage and it’ll open any time.',
    'Come back whenever. The parrot opens the cage — your things will still be there.',
  ],
  cageHlostHead: 'Taken in by Hwanghon — dropped and never picked up',
  cageHlostBtn: 'Ask Hwanghon',
  cageHlostAway: 'Only Hwanghon at the Sulphur Bird can give these back.',
  lostHwExpire: 'Nobody picked up the {item} you dropped when you fell. After 10 minutes, Hwanghon at the Sulphur Bird collected it.',
  lostHwLeft: 'When you left the floor, Hwanghon at the Sulphur Bird collected the {item} you dropped when you fell.',
  lostHwNow: 'You dropped {item} indoors. It went straight to Hwanghon at the Sulphur Bird instead of staying on the ground.',
  lostVaultExpire: 'Nobody picked up the {item} you dropped when you fell. After 10 minutes, it went to the storage cage at the Cosmic Bird.',
  lostVaultLeft: 'When you left the street, the {item} you dropped when you fell went to the storage cage at the Cosmic Bird.',
  lostVaultNow: 'You dropped {item} indoors. It went straight to the storage cage at the Cosmic Bird instead of staying on the ground.',
  lostTaken: 'Someone got there before you and picked up the {item} you dropped when you fell.',
  notesTaken: 'Someone beat you to the {n} obols you dropped when you fell.',
  notesGone: 'No one picked up the {n} obols you dropped when you fell. After 10 minutes, they turned to ash and scattered.',
  cabPguard: 'Security firm',
  rescOwner: '{o}’s {tag}',
};

const th: T250 = {
  hwHasLost: [
    'ของที่คุณทำหาย {n} ชิ้น ไม่มีใครเก็บ ฉันเลยเก็บไว้ให้ค่ะ จะรับคืนตอนนี้เลยไหมคะ',
    'ของที่ตกอยู่บนพื้น {n} ชิ้น ฉันเก็บไว้ให้ค่ะ จะรับคืนเลยไหมคะ',
    'เผื่อคุณลืมนะคะ ของที่ทำหาย {n} ชิ้นยังอยู่กับฉันค่ะ',
  ],
  mhHasLost: [
    'ของที่คุณทำหล่นบนถนน {n} ชิ้น เข้ามาอยู่ในกรงเก็บของที่ร้านแล้วค่ะ จะให้หยิบออกให้เลยไหมคะ',
    'ของที่ทำหล่น {n} ชิ้นอยู่ในกรงค่ะ แค่จ่ายค่าธรรมเนียมให้นกแก้วก็พอ',
    'อ้อ จริงสิ ของของคุณ {n} ชิ้นที่กลิ้งอยู่บนถนนไม่มีเจ้าของ ฉันเอาใส่กรงไว้แล้วค่ะ',
  ],
  mhOpenCage: 'เปิดกรงเก็บของ',
  hwLaterHint: [
    'ไม่ต้องรีบ คราวหน้าเลือก “ตามหาของที่ทำตก” ในเมนู “คุยกัน” นะ ของจะอยู่ที่เดิม',
    'งั้นฉันเก็บไว้ก่อน อยากได้คืนเมื่อไหร่ก็เรียกฉันผ่าน “คุยกัน” ไม่เน่าหรอก',
  ],
  mhLaterHint: [
    'ไม่เป็นไรค่ะ คุยกับนกแก้วข้างกรงเมื่อไหร่ก็เปิดให้ได้',
    'มาทีหลังก็ได้ค่ะ นกแก้วเป็นคนเปิดกรง ของจะอยู่ที่เดิม',
  ],
  cageHlostHead: 'ของที่ฮวังฮนเก็บไว้ — ทำหล่นแล้วไม่มีใครเก็บ',
  cageHlostBtn: 'ขอคืนจากฮวังฮน',
  cageHlostAway: 'ขอคืนได้จากฮวังฮนที่ร้านนกกำมะถันเท่านั้น',
  lostHwExpire: '{item} ตรงที่ล้ม — 10 นาทีไม่มีใครเก็บ ฮวังฮนที่ร้านนกกำมะถันเลยเก็บไปแล้ว',
  lostHwLeft: '{item} ตรงที่ล้ม — ออกจากชั้นนั้นแล้ว ฮวังฮนที่ร้านนกกำมะถันเลยเก็บไปแล้ว',
  lostHwNow: '{item} — ในอาคารวางทิ้งบนพื้นไม่ได้ เลยไปอยู่กับฮวังฮนที่ร้านนกกำมะถันทันที',
  lostVaultExpire: '{item} ตรงที่ล้ม — 10 นาทีไม่มีใครเก็บ เลยไปอยู่ในกรงเก็บของที่ร้านนกจักรวาล',
  lostVaultLeft: '{item} ตรงที่ล้ม — ออกจากถนนนั้นแล้ว เลยไปอยู่ในกรงเก็บของที่ร้านนกจักรวาล',
  lostVaultNow: '{item} — ในอาคารวางทิ้งบนพื้นไม่ได้ เลยไปอยู่ในกรงเก็บของที่ร้านนกจักรวาลทันที',
  lostTaken: '{item} ตรงที่ล้ม — มีคนเก็บไปก่อนแล้ว',
  notesTaken: 'โอบอล {n} ตรงที่ล้ม — มีคนเก็บไปก่อนแล้ว',
  notesGone: 'โอบอล {n} ตรงที่ล้ม — 10 นาทีไม่มีใครเก็บ เลยกลายเป็นเถ้าปลิวหายไป',
  cabPguard: 'บริษัทรักษาความปลอดภัย',
  rescOwner: '{tag}ของ {o}',
};

export const X250: Record<Lang, T250> = { ko, th, en };
