/**
 * 280차 글자: 내 영혼 프로필(저장 단추 · 미리 보기 없이 닫으면 저장 · 정보 공개 · 말풍선 · 판매가판 세 칸) ·
 * 살펴보기(아래에서 올라오는 작은 창 — 이름 · 영격 · 결사 · 선업이나 악업 · 프로필 메시지 · SNS · 링크 · 판매가판 · 장비 · 소지품)
 */
import type { Lang } from './i18n.ts';

export interface T280 {
  /** 프로필 편집 */
  pubLbl: string; pubOpts: [string, string]; pubNote: string;
  bubLbl: string; bubNote: string;
  /** 284차 색 · 무늬 아래 한 줄 */
  looksNote: string;
  msgLbl: string; snsLbl: string; linkLbl: string; titleLbl: string; looksLbl: string;
  /** 칸 안의 보기 글 (이름은 위 작은 글씨에 한 번만) */
  phTitle: string; phMsg: string; phSns: string; phLink: string;
  autoSave: string; savedClose: string; linkBadKept: string;
  stallLbl: string; stallEmpty: string; stallPut: string; stallTake: string; stallNote: string;
  /** 살펴보기 */
  rank: string; good: string; evil: string; clean: string;
  privNote: string; offNote: string; loading: string;
  /** 292차 끝내 답이 없을 때 (살피는 중에 멈추지 않게) */
  noReply: string;
  btnSns: string; btnLink: string; btnStall: string; btnGear: string; btnBag: string; back: string;
  snsCopied: string; snsNoCopy: string;
  gearTitle: string; bagTitle: string; gearNone: string; bagNone: string; worldTag: { real: string; hell: string; heaven: string };
  fgTitle: string; fg: { feather: string; lift: string; rebirth: string; miracle: string; immig: string }; fgMerc: string;
  closeTip: string;
}

export const X280: Record<Lang, T280> = {
  ko: {
    pubLbl: '정보 공개', pubOpts: ['공개', '비공개'],
    pubNote: '공개로 설정하면 SNS, 링크, 장비, 소지품 등을 다른 유저가 볼 수 있습니다. 비공개로 둬도 판매가판은 공개됩니다.',
    bubLbl: '메시지 말풍선으로 켜기',
    bubNote: '프로필 메시지가 말풍선으로 표기됩니다. 전투 중인 대상에게는 보이지 않습니다. 내가 전투 중이거나 움직이면 상대에게 보이지 않습니다.',
    looksNote: '말풍선 꾸미기와 살펴보기에 적용됩니다.',
    msgLbl: '프로필 메시지', snsLbl: 'SNS', linkLbl: '링크', titleLbl: '칭호', looksLbl: '색 · 무늬',
    phTitle: '예: 수쿰빗의 늑대', phMsg: '살펴보는 영혼에게 보이는 한마디 (140자)', phSns: '예: @아이디 · 라인 아이디 (선택)', phLink: 'https://… (선택)',
    autoSave: '고친 것은 창을 닫으면 저장된다.',
    savedClose: '프로필을 저장했다.',
    linkBadKept: '링크는 http:// 나 https:// 로 시작해야 한다 — 링크만 빼고 저장했다.',
    stallLbl: '판매가판', stallEmpty: '빈 칸', stallPut: '올리기', stallTake: '거두기',
    stallNote: '칸마다 물건 하나 · 수량 · 값. 사는 사람은 내 살펴보기의 [판매가판]에서 산다.',
    rank: '영격 {n}', good: '선업 {n}', evil: '악업 {n}', clean: '업 없음',
    privNote: '정보를 공개하지 않은 영혼이다.', noReply: '지금은 대답이 없다 — 이름과 영격만 보인다.',
    offNote: '지금 이 세상에 없다 — 이름과 영격만 보인다.',
    loading: '살피는 중…',
    btnSns: 'SNS', btnLink: '링크', btnStall: '판매가판', btnGear: '장비 보기', btnBag: '소지품 보기', back: '뒤로',
    snsCopied: '복사했다 — {v}', snsNoCopy: '복사하지 못했다 — {v}',
    gearTitle: '{name}의 장비', bagTitle: '{name}의 소지품', gearNone: '걸친 것이 없다.', bagNone: '가진 것이 없다.',
    worldTag: { real: '현실에서', hell: '지옥에서', heaven: '천국에서' },
    fgTitle: '깃털 상품', fg: { feather: '우주새 깃털', lift: '엘리베이터 이용권', rebirth: '즉시 환생권', miracle: '부활의 기적', immig: '이민 패스트 트랙' },
    fgMerc: '권속',
    closeTip: '빈 곳을 누르면 닫힌다',
  },
  th: {
    pubLbl: 'เปิดเผยข้อมูล', pubOpts: ['เปิด', 'ปิด'],
    pubNote: 'ถ้าตั้งเป็นเปิดเผย ผู้เล่นคนอื่นจะเห็น SNS ลิงก์ อุปกรณ์ ข้าวของ และอื่น ๆ ได้ ถึงจะปิดไว้ แผงขายของก็ยังเปิดให้เห็น',
    bubLbl: 'เปิดเป็นบอลลูนข้อความ',
    bubNote: 'ข้อความโปรไฟล์จะแสดงเป็นบอลลูนคำพูด คนที่กำลังสู้อยู่จะไม่เห็น และถ้าเรากำลังสู้หรือกำลังเดิน อีกฝ่ายก็จะไม่เห็น',
    looksNote: 'ใช้กับการตกแต่งบอลลูนคำพูดและหน้าส่องดู',
    msgLbl: 'ข้อความโปรไฟล์', snsLbl: 'SNS', linkLbl: 'ลิงก์', titleLbl: 'ฉายา', looksLbl: 'สี · ลาย',
    phTitle: 'เช่น หมาป่าแห่งสุขุมวิท', phMsg: 'ข้อความสั้น ๆ ที่วิญญาณผู้ส่องดูจะเห็น (140 ตัวอักษร)', phSns: 'เช่น @ไอดี · ไลน์ไอดี (ไม่บังคับ)', phLink: 'https://… (ไม่บังคับ)',
    autoSave: 'สิ่งที่แก้จะบันทึกเมื่อปิดหน้าต่าง',
    savedClose: 'บันทึกโปรไฟล์แล้ว',
    linkBadKept: 'ลิงก์ต้องขึ้นต้นด้วย http:// หรือ https:// — บันทึกทุกอย่างยกเว้นลิงก์',
    stallLbl: 'แผงขายของ', stallEmpty: 'ช่องว่าง', stallPut: 'วางขาย', stallTake: 'เก็บคืน',
    stallNote: 'ช่องละหนึ่งอย่าง · จำนวน · ราคา คนซื้อจะซื้อจาก [แผงขายของ] ในหน้าส่องดูของเรา',
    rank: 'ระดับวิญญาณ {n}', good: 'กรรมดี {n}', evil: 'กรรมชั่ว {n}', clean: 'ไม่มีกรรมติดตัว',
    privNote: 'วิญญาณนี้ไม่เปิดเผยข้อมูล', noReply: 'ตอนนี้ไม่มีคำตอบ — เห็นแค่ชื่อกับระดับวิญญาณ',
    offNote: 'ตอนนี้ไม่ได้อยู่ในโลกนี้ — เห็นแค่ชื่อกับระดับวิญญาณ',
    loading: 'กำลังส่องดู…',
    btnSns: 'SNS', btnLink: 'ลิงก์', btnStall: 'แผงขายของ', btnGear: 'ดูอุปกรณ์', btnBag: 'ดูข้าวของ', back: 'ย้อนกลับ',
    snsCopied: 'คัดลอกแล้ว — {v}', snsNoCopy: 'คัดลอกไม่ได้ — {v}',
    gearTitle: 'อุปกรณ์ของ {name}', bagTitle: 'ข้าวของของ {name}', gearNone: 'ไม่ได้สวมอะไร', bagNone: 'ไม่มีของติดตัว',
    worldTag: { real: 'ในโลกจริง', hell: 'ในนรก', heaven: 'บนสวรรค์' },
    fgTitle: 'สินค้าขนนก', fg: { feather: 'ขนนกจักรวาล', lift: 'บัตรลิฟต์', rebirth: 'บัตรเกิดใหม่ทันที', miracle: 'ปาฏิหาริย์คืนชีพ', immig: 'ฟาสต์แทร็กย้ายถิ่น' },
    fgMerc: 'บริวาร',
    closeTip: 'แตะที่ว่างเพื่อปิด',
  },
  en: {
    pubLbl: 'Show my info', pubOpts: ['Public', 'Private'],
    pubNote: 'When public, other players can see your SNS, link, gear, belongings and more. Your display stand stays visible even when private.',
    bubLbl: 'Show message as a speech bubble',
    bubNote: 'Your profile message shows as a speech bubble. Players in combat do not see it, and it hides from others while you are fighting or moving.',
    looksNote: 'Applies to your speech bubble and your Inspect card.',
    msgLbl: 'Profile message', snsLbl: 'SNS', linkLbl: 'Link', titleLbl: 'Title', looksLbl: 'Color · pattern',
    phTitle: 'e.g. Wolf of Sukhumvit', phMsg: 'A line souls see when they inspect you (140 chars)', phSns: 'e.g. @handle · LINE ID (optional)', phLink: 'https://… (optional)',
    autoSave: 'Changes are saved when you close this window.',
    savedClose: 'Profile saved.',
    linkBadKept: 'A link must start with http:// or https:// — saved everything except the link.',
    stallLbl: 'Display stand', stallEmpty: 'Empty', stallPut: 'Put up', stallTake: 'Take back',
    stallNote: 'One item per slot · quantity · price. Buyers buy from [Display stand] when they inspect you.',
    rank: 'Soul rank {n}', good: 'Good {n}', evil: 'Evil {n}', clean: 'No karma',
    privNote: 'This soul keeps their info private.', noReply: 'No answer right now — only their name and rank show.',
    offNote: 'Not in this world right now — only name and soul rank.',
    loading: 'Looking…',
    btnSns: 'SNS', btnLink: 'Link', btnStall: 'Display stand', btnGear: 'Gear', btnBag: 'Belongings', back: 'Back',
    snsCopied: 'Copied — {v}', snsNoCopy: 'Could not copy — {v}',
    gearTitle: "{name}'s gear", bagTitle: "{name}'s belongings", gearNone: 'Wearing nothing.', bagNone: 'Carrying nothing.',
    worldTag: { real: 'in the living world', hell: 'in hell', heaven: 'in heaven' },
    fgTitle: 'Feather goods', fg: { feather: 'Cosmic Bird feathers', lift: 'Elevator passes', rebirth: 'Instant rebirth pass', miracle: 'Miracle of revival', immig: 'Immigration fast track' },
    fgMerc: 'Familiars',
    closeTip: 'Tap anywhere else to close',
  },
};
