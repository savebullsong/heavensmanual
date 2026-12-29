/**
 * 88차 이용약관 · 개인정보처리방침 기본 글 (한국어 · 태국어 · 영어) + 회사 정보 칸.
 * 관리자 페이지에서 회사 정보를 채우거나 글을 통째로 바꿀 수 있다 (game_config 'legal'). 비워 두면 이 기본 글.
 * 글 형식: '## ' 제목 · '- ' 항목 · 빈 줄 = 문단 나눔. {company} 같은 칸은 회사 정보로 채운다.
 * 법률 전문가의 검토를 대신하지 않는다 — 실제 회사 정보와 운영 방식에 맞춰 한 번 확인받는 것이 좋다.
 */
import type { PageLang } from './abouttext.ts';

export interface Company {
  /** 상호 (회사 이름) */ name?: string;
  /** 대표자 */ ceo?: string;
  /** 사업자(법인) 등록번호 */ regNo?: string;
  /** 주소 */ address?: string;
  /** 문의 메일 */ email?: string;
  /** 전화 (선택) */ phone?: string;
  /** 개인정보 보호책임자 (비우면 대표자) */ officer?: string;
  /** 준거법 나라 */ law?: 'TH' | 'KR';
}
export interface LegalCfg {
  company?: Company;
  /** 시행일 YYYY-MM-DD */ effective?: string;
  terms?: Partial<Record<PageLang, string>>;
  privacy?: Partial<Record<PageLang, string>>;
}
export type LegalDoc = 'terms' | 'privacy';
export const CONTACT_DEFAULT = 'abyss@heavensmanual.com';
export const EFFECTIVE_DEFAULT = '2026-12-01';
/** 339차: 개인정보처리방침만 바뀌었다 (구글로 로그인) */
export const effectiveOf = (doc: LegalDoc) => (doc === 'privacy' ? '2026-12-30' : EFFECTIVE_DEFAULT);

const FALLBACK: Record<PageLang, { company: string; officer: string; law: Record<'TH' | 'KR', string> }> = {
  ko: { company: 'Heaven’s Manual 운영자', officer: '개인정보 담당자', law: { TH: '태국', KR: '대한민국' } },
  th: { company: 'ผู้ให้บริการ Heaven’s Manual', officer: 'เจ้าหน้าที่ดูแลข้อมูลส่วนบุคคล', law: { TH: 'ราชอาณาจักรไทย', KR: 'สาธารณรัฐเกาหลี' } },
  en: { company: 'the operator of Heaven’s Manual', officer: 'the privacy officer', law: { TH: 'the Kingdom of Thailand', KR: 'the Republic of Korea' } },
};
/** 회사 정보 아래 칸 이름 */
export const COMPANY_LABELS: Record<PageLang, Record<'title' | 'name' | 'ceo' | 'regNo' | 'address' | 'email' | 'phone' | 'officer' | 'effective', string>> = {
  ko: { title: '사업자 정보', name: '상호', ceo: '대표', regNo: '등록번호', address: '주소', email: '문의', phone: '전화', officer: '개인정보 보호책임자', effective: '시행일' },
  th: { title: 'ข้อมูลผู้ประกอบการ', name: 'ชื่อกิจการ', ceo: 'ผู้แทน', regNo: 'เลขทะเบียน', address: 'ที่อยู่', email: 'ติดต่อ', phone: 'โทรศัพท์', officer: 'ผู้รับผิดชอบด้านการคุ้มครองข้อมูลส่วนบุคคล', effective: 'มีผลตั้งแต่' },
  en: { title: 'Business information', name: 'Company', ceo: 'Representative', regNo: 'Registration no.', address: 'Address', email: 'Contact', phone: 'Phone', officer: 'Privacy officer', effective: 'Effective' },
};
export const DOC_TITLE: Record<LegalDoc, Record<PageLang, string>> = {
  terms: { ko: '이용약관', th: 'ข้อกำหนดการใช้งาน', en: 'Terms of Service' },
  privacy: { ko: '개인정보처리방침', th: 'นโยบายความเป็นส่วนตัว', en: 'Privacy Policy' },
};

/** 날짜를 그 나라 말로 (2026-12-01 → 2026년 12월 1일 · 1 ธันวาคม 2569 · 1 December 2026) */
export function fmtDate(iso: string, l: PageLang) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return iso;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  try { return new Intl.DateTimeFormat(l === 'ko' ? 'ko-KR' : l === 'th' ? 'th-TH' : 'en-GB', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }).format(d); } catch { return iso; }
}

/** 글 속 {칸}을 회사 정보로 채운다 (비어 있으면 그 나라 말의 기본값) */
export function fillLegal(text: string, cfg: LegalCfg, l: PageLang) {
  const c = cfg.company ?? {};
  const f = FALLBACK[l];
  const v: Record<string, string> = {
    company: c.name?.trim() || f.company,
    ceo: c.ceo?.trim() || '',
    regNo: c.regNo?.trim() || '',
    address: c.address?.trim() || '',
    email: c.email?.trim() || CONTACT_DEFAULT,
    phone: c.phone?.trim() || '',
    officer: c.officer?.trim() || c.ceo?.trim() || f.officer,
    law: f.law[c.law === 'KR' ? 'KR' : 'TH'],
    effective: fmtDate(cfg.effective?.trim() || EFFECTIVE_DEFAULT, l),
  };
  return text.replace(/\{(\w+)\}/g, (all, k: string) => (k in v ? v[k] : all));
}

export function legalText(doc: LegalDoc, cfg: LegalCfg, l: PageLang) {
  const own = cfg[doc]?.[l]?.trim();
  return fillLegal(own || DEFAULTS[doc][l], { ...cfg, effective: cfg.effective?.trim() || effectiveOf(doc) }, l);
}

export const DEFAULTS: Record<LegalDoc, Record<PageLang, string>> = {
  terms: {
    ko: `이 약관은 {company}(이하 "회사")가 제공하는 Heaven’s Manual과 관련 서비스(이하 "서비스")를 이용하는 조건과 절차, 회사와 이용자의 권리 · 의무를 정합니다.

## 제1조 약관의 효력과 변경
- 이 약관은 서비스 화면에 게시하여 효력이 생깁니다.
- 회사는 관련 법령에 어긋나지 않는 범위에서 약관을 바꿀 수 있으며, 시행 7일 전(이용자에게 불리한 변경은 30일 전)부터 서비스 안에 알립니다.
- 바뀐 약관이 시행된 뒤에도 서비스를 계속 이용하면 바뀐 약관에 동의한 것으로 봅니다. 동의하지 않으면 이용을 멈추고 탈퇴할 수 있습니다.

## 제2조 계정
- 이용자는 사실에 맞는 정보로 가입해야 하며, 아이디와 비밀번호를 관리할 책임은 이용자에게 있습니다.
- 계정은 다른 사람에게 양도 · 대여 · 판매할 수 없습니다.
- 미성년자는 부모 등 법정대리인의 동의를 받아 이용해야 하며, 만 14세 미만은 법정대리인의 동의 없이 가입할 수 없습니다.

## 제3조 서비스의 제공과 변경
- 서비스는 기본적으로 무료입니다. 유료 기능을 도입할 때에는 그 조건을 따로 알리고 동의를 받습니다.
- 게임 속 세계, 규칙, 물건, 능력치, 확률, 가격 등은 균형과 운영을 위해 미리 알리지 않고 바뀔 수 있습니다.
- 회사는 점검, 장애, 운영상 · 기술상 필요에 따라 서비스의 전부 또는 일부를 잠시 멈추거나 바꿀 수 있습니다.

## 제4조 게임 데이터
- 게임 속 돈, 물건, 캐릭터, 기록 등 모든 게임 데이터는 회사가 이용자에게 서비스 안에서 쓸 수 있도록 허락한 것이며, 그 권리는 회사에 있습니다.
- 게임 데이터는 현실의 돈이나 재산적 가치를 갖지 않으며, 현금이나 다른 재화로 바꾸거나 서비스 밖에서 거래할 수 없습니다.
- 게임 규칙(죽음, 분실, 파손 등), 이용자의 잘못, 다른 사람의 행위로 잃은 데이터는 되돌리거나 보상하지 않습니다. 회사 시스템의 명백한 오류로 생긴 일은 회사가 확인하여 바로잡을 수 있습니다.

## 제5조 이용자가 지켜야 할 것
다음 행위를 해서는 안 됩니다.
- 다른 사람의 계정이나 정보를 쓰는 행위
- 버그나 오류를 알고도 이용하는 행위 (발견하면 알려 주세요)
- 자동 실행 프로그램, 매크로, 변조 프로그램을 쓰거나 서버를 공격 · 분석 · 방해하는 행위
- 게임 데이터를 현실의 돈이나 재화와 거래하는 행위
- 다른 이용자를 괴롭히거나, 혐오 · 음란 · 불법 내용을 게시하는 행위
- 회사나 운영자를 사칭하거나 법령에 어긋나는 행위

## 제6조 게시물과 광고
- 이용자가 서비스 안에 쓴 이름, 대화, 편지, 프로필, 광고 등의 내용과 그로 인해 생긴 거래의 책임은 쓴 이용자에게 있습니다.
- 회사는 법령이나 이 약관에 어긋나는 게시물을 알리지 않고 가리거나 지울 수 있습니다.
- 회사는 서비스 운영과 개선에 필요한 범위에서 이용자의 게시물을 무상으로 이용할 수 있습니다.
- 서비스에 실린 광고나 연결된 바깥 사이트, 상품, 거래에 대해 회사는 책임지지 않습니다.

## 제7조 이용 제한
- 이 약관을 어기면 회사는 경고, 일시 정지, 영구 정지, 데이터 초기화 등으로 이용을 제한할 수 있습니다.
- 이용 제한에 이의가 있으면 {email}로 알려 주세요.

## 제8조 지식재산권
- 서비스의 그림, 글, 음악, 프로그램 등 모든 콘텐츠의 권리는 회사 또는 정당한 권리자에게 있습니다.
- 허락 없이 복제, 배포, 판매하거나 다른 서비스에 쓸 수 없습니다.

## 제9조 책임의 한계
- 서비스는 있는 그대로 제공됩니다. 회사는 서비스가 끊김 없이, 오류 없이 돌아가는 것을 보증하지 않습니다.
- 천재지변, 통신 장애, 이용자의 기기 문제, 다른 사람의 불법 행위처럼 회사의 고의나 중대한 과실이 없는 일로 생긴 손해에 대해 회사는 책임지지 않습니다.
- 무료 서비스와 관련한 회사의 책임은 법령이 허용하는 범위에서 제한됩니다.

## 제10조 서비스의 종료
회사는 서비스를 끝낼 때 30일 전부터 서비스 안에 알립니다. 무료 서비스이므로 게임 데이터에 대한 보상은 하지 않습니다.

## 제11조 준거법과 분쟁
- 회사와 이용자는 분쟁이 생기면 먼저 대화로 풀도록 노력합니다.
- 이 약관은 {law} 법에 따르며, 분쟁은 회사 소재지를 관할하는 법원에서 다룹니다.
- 다만 이용자가 사는 나라의 법이 소비자에게 보장하는 권리는 이 약관으로 제한되지 않습니다.

## 부칙
이 약관은 {effective}부터 시행합니다.`,

    th: `ข้อกำหนดนี้กำหนดเงื่อนไขและขั้นตอนการใช้ Heaven’s Manual และบริการที่เกี่ยวข้อง (ต่อไปเรียกว่า "บริการ") ซึ่งให้บริการโดย {company} (ต่อไปเรียกว่า "บริษัท") รวมถึงสิทธิและหน้าที่ของบริษัทและผู้ใช้

## ข้อ 1 ผลบังคับและการแก้ไข
- ข้อกำหนดนี้มีผลเมื่อประกาศไว้ในหน้าบริการ
- บริษัทอาจแก้ไขข้อกำหนดได้ภายในขอบเขตที่กฎหมายอนุญาต และจะแจ้งในบริการล่วงหน้า 7 วันก่อนมีผล (30 วัน หากเป็นการเปลี่ยนแปลงที่ทำให้ผู้ใช้เสียประโยชน์)
- หากยังใช้บริการต่อหลังข้อกำหนดใหม่มีผล ถือว่ายอมรับข้อกำหนดใหม่ หากไม่ยอมรับ สามารถหยุดใช้และลบบัญชีได้

## ข้อ 2 บัญชี
- ผู้ใช้ต้องสมัครด้วยข้อมูลที่ถูกต้อง และมีหน้าที่ดูแลไอดีและรหัสผ่านของตนเอง
- ห้ามโอน ให้ยืม ให้เช่า หรือขายบัญชีให้ผู้อื่น
- ผู้เยาว์ต้องได้รับความยินยอมจากผู้ปกครองหรือผู้แทนโดยชอบธรรมก่อนใช้บริการ และผู้ที่มีอายุต่ำกว่า 14 ปีจะสมัครสมาชิกไม่ได้หากไม่ได้รับความยินยอมจากผู้แทนโดยชอบธรรม

## ข้อ 3 การให้บริการและการเปลี่ยนแปลง
- บริการโดยพื้นฐานไม่มีค่าใช้จ่าย หากมีฟังก์ชันที่ต้องชำระเงิน บริษัทจะแจ้งเงื่อนไขแยกต่างหากและขอความยินยอมก่อน
- โลกในเกม กติกา ไอเทม ค่าความสามารถ อัตราความน่าจะเป็น และราคา อาจเปลี่ยนแปลงได้โดยไม่แจ้งล่วงหน้า เพื่อความสมดุลและการดำเนินงาน
- บริษัทอาจหยุดหรือเปลี่ยนแปลงบริการทั้งหมดหรือบางส่วนชั่วคราว เพื่อการบำรุงรักษา เหตุขัดข้อง หรือความจำเป็นด้านการดำเนินงานหรือด้านเทคนิค

## ข้อ 4 ข้อมูลในเกม
- เงิน ไอเทม ตัวละคร บันทึก และข้อมูลในเกมทั้งหมด เป็นสิ่งที่บริษัทอนุญาตให้ผู้ใช้ใช้ภายในบริการเท่านั้น และสิทธิเป็นของบริษัท
- ข้อมูลในเกมไม่มีมูลค่าเป็นเงินหรือทรัพย์สินในโลกจริง และไม่สามารถแลกเป็นเงินสด สิ่งของอื่น หรือซื้อขายนอกบริการได้
- ข้อมูลที่สูญหายตามกติกาของเกม (ความตาย การสูญหาย การชำรุด ฯลฯ) ความผิดพลาดของผู้ใช้ หรือการกระทำของผู้อื่น จะไม่ได้รับการกู้คืนหรือชดเชย หากเกิดจากข้อผิดพลาดของระบบบริษัทอย่างชัดแจ้ง บริษัทอาจตรวจสอบและแก้ไขให้

## ข้อ 5 สิ่งที่ผู้ใช้ต้องปฏิบัติ
ห้ามกระทำการดังต่อไปนี้
- ใช้บัญชีหรือข้อมูลของผู้อื่น
- ใช้ประโยชน์จากบั๊กหรือข้อผิดพลาดโดยรู้ตัว (หากพบ โปรดแจ้งเรา)
- ใช้โปรแกรมอัตโนมัติ มาโคร หรือโปรแกรมดัดแปลง หรือโจมตี วิเคราะห์ หรือรบกวนเซิร์ฟเวอร์
- ซื้อขายข้อมูลในเกมกับเงินหรือสิ่งของในโลกจริง
- คุกคามผู้ใช้อื่น หรือโพสต์เนื้อหาที่สร้างความเกลียดชัง ลามกอนาจาร หรือผิดกฎหมาย
- แอบอ้างเป็นบริษัทหรือผู้ดูแล หรือกระทำการที่ผิดกฎหมาย

## ข้อ 6 โพสต์และโฆษณา
- ผู้ใช้เป็นผู้รับผิดชอบต่อชื่อ บทสนทนา จดหมาย โปรไฟล์ โฆษณา และเนื้อหาอื่นที่ตนเขียนในบริการ รวมถึงธุรกรรมที่เกิดขึ้นจากเนื้อหานั้น
- บริษัทอาจซ่อนหรือลบโพสต์ที่ขัดต่อกฎหมายหรือข้อกำหนดนี้ได้โดยไม่ต้องแจ้งล่วงหน้า
- บริษัทอาจใช้โพสต์ของผู้ใช้โดยไม่มีค่าตอบแทน ภายในขอบเขตที่จำเป็นต่อการดำเนินงานและการพัฒนาบริการ
- บริษัทไม่รับผิดชอบต่อโฆษณา เว็บไซต์ภายนอก สินค้า หรือธุรกรรมที่เชื่อมโยงจากบริการ

## ข้อ 7 การจำกัดการใช้งาน
- หากฝ่าฝืนข้อกำหนดนี้ บริษัทอาจจำกัดการใช้งานด้วยการตักเตือน ระงับชั่วคราว ระงับถาวร หรือรีเซ็ตข้อมูล
- หากไม่เห็นด้วยกับการจำกัดการใช้งาน โปรดแจ้งที่ {email}

## ข้อ 8 ทรัพย์สินทางปัญญา
- สิทธิในเนื้อหาทั้งหมดของบริการ เช่น ภาพ ข้อความ เพลง และโปรแกรม เป็นของบริษัทหรือผู้ทรงสิทธิโดยชอบ
- ห้ามทำซ้ำ เผยแพร่ ขาย หรือนำไปใช้ในบริการอื่นโดยไม่ได้รับอนุญาต

## ข้อ 9 ข้อจำกัดความรับผิด
- บริการให้ไว้ตามสภาพที่เป็นอยู่ บริษัทไม่รับประกันว่าบริการจะทำงานต่อเนื่องหรือปราศจากข้อผิดพลาด
- บริษัทไม่รับผิดชอบต่อความเสียหายที่เกิดจากเหตุซึ่งไม่ใช่ความจงใจหรือความประมาทเลินเล่ออย่างร้ายแรงของบริษัท เช่น ภัยธรรมชาติ ปัญหาการสื่อสาร ปัญหาอุปกรณ์ของผู้ใช้ หรือการกระทำผิดกฎหมายของผู้อื่น
- ความรับผิดของบริษัทเกี่ยวกับบริการที่ไม่มีค่าใช้จ่ายจำกัดอยู่ภายในขอบเขตที่กฎหมายอนุญาต

## ข้อ 10 การยุติบริการ
บริษัทจะแจ้งในบริการล่วงหน้า 30 วันก่อนยุติบริการ เนื่องจากเป็นบริการที่ไม่มีค่าใช้จ่าย จะไม่มีการชดเชยข้อมูลในเกม

## ข้อ 11 กฎหมายที่ใช้บังคับและข้อพิพาท
- บริษัทและผู้ใช้จะพยายามแก้ไขข้อพิพาทด้วยการพูดคุยก่อน
- ข้อกำหนดนี้อยู่ภายใต้กฎหมายของ{law} และข้อพิพาทอยู่ในเขตอำนาจของศาลที่มีเขตอำนาจเหนือท้องที่ที่บริษัทตั้งอยู่
- ทั้งนี้ ไม่จำกัดสิทธิที่กฎหมายในประเทศของผู้ใช้คุ้มครองผู้บริโภคไว้

## บทเฉพาะกาล
ข้อกำหนดนี้มีผลตั้งแต่วันที่ {effective}`,

    en: `These terms set out the conditions and procedures for using Heaven’s Manual and its related services (the "Service") provided by {company} (the "Company"), and the rights and duties of the Company and its users.

## 1. Effect and changes
- These terms take effect when posted in the Service.
- The Company may change these terms within the limits of the law, and will announce changes in the Service 7 days before they take effect (30 days for changes unfavourable to users).
- Continuing to use the Service after a change takes effect means you accept the new terms. If you do not accept them, you may stop using the Service and delete your account.

## 2. Accounts
- You must sign up with accurate information, and you are responsible for keeping your ID and password safe.
- Accounts may not be transferred, lent or sold to anyone else.
- Minors must have the consent of a parent or other legal representative to use the Service. Children under 14 may not register without the consent of their legal representative.

## 3. Providing and changing the Service
- The basic Service is free. If the Company introduces paid features, it will announce their terms separately and obtain your consent.
- The game world, rules, items, stats, odds and prices may change without notice for balance and operation.
- The Company may temporarily suspend or change all or part of the Service for maintenance, in the event of a disruption, or for operational or technical reasons.

## 4. Game data
- In-game money, items, characters, records and all other game data are licensed to you for use within the Service only; the rights belong to the Company.
- Game data has no real-world monetary or property value and cannot be exchanged for cash or other goods, or traded outside the Service.
- Data lost through the game’s rules (death, loss, breakage and so on), your own mistakes or other people’s actions will not be restored or compensated. Where loss is clearly caused by an error in the Company’s systems, the Company may review and correct it.

## 5. Your obligations
You must not:
- use another person’s account or information;
- knowingly exploit bugs or errors (please report them);
- use automated programs, macros or modified software, or attack, analyze or disrupt the servers;
- trade game data for real money or goods;
- harass other users, or post hateful, obscene or illegal content;
- impersonate the Company or its staff, or break the law.

## 6. Posts and advertising
- You are responsible for the names, chats, letters, profiles, ads and other content you post in the Service, and for any dealings that arise from them.
- The Company may hide or remove content that breaks the law or these terms without notice.
- The Company may use your posts free of charge to the extent needed to run and improve the Service.
- The Company is not responsible for advertisements, linked outside sites, products or transactions.

## 7. Restrictions
- If you break these terms, the Company may restrict your use with a warning, a temporary or permanent suspension, or a data reset.
- If you disagree with a restriction, write to {email}.

## 8. Intellectual property
- All content of the Service, including art, text, music and software, belongs to the Company or its rightful owners.
- You may not copy, distribute, sell or use it in other services without permission.

## 9. Limitation of liability
- The Service is provided as is. The Company does not guarantee that it will run without interruption or errors.
- The Company is not liable for damage not caused by its intent or gross negligence, such as natural disasters, network failures, problems with your device or unlawful acts of others.
- The Company’s liability in connection with this free Service is limited to the extent permitted by law.

## 10. Ending the Service
The Company will provide notice within the Service 30 days before discontinuing it. Because the Service is free, users will not receive compensation for game data.

## 11. Governing law and disputes
- The Company and users will first try to resolve any dispute through discussion.
- These terms are governed by the laws of {law}, and disputes fall under the courts having jurisdiction over the Company’s location.
- This does not limit any rights that the consumer laws of your country of residence guarantee you.

## Effective date
These terms take effect on {effective}.`,
  },

  privacy: {
    ko: `{company}(이하 "회사")는 Heaven’s Manual(이하 "서비스")을 이용하는 분의 개인정보를 소중히 다루며, 태국 개인정보보호법(PDPA)과 대한민국 개인정보 보호법 등 적용되는 법령을 지킵니다.

## 1. 수집하는 정보
- 회원가입: 아이디, 비밀번호(일방향 암호화하여 저장하며 회사도 원문을 알 수 없습니다), 게임 속 이름
- 구글로 로그인할 때: 구글이 알려 주는 계정 고유번호와 이메일 주소. 구글 비밀번호는 회사에 전달되지 않으며, 이름과 사진은 저장하지 않습니다.
- 선택: 이메일 주소(인증과 비밀번호 다시 정하기), 프로필에 직접 적은 소개 · 연락처 · 링크
- 이용 중 생기는 정보: 게임 진행 기록(캐릭터, 소지품, 위치, 거래), 게임 안에서 쓴 대화 · 편지 · 광고, 비회원 기기 번호(무작위로 만든 번호)
- 서버 기록: 접속 일시, IP 주소, 브라우저 · 기기 정보가 자동으로 남을 수 있습니다.
회사는 주민등록번호 등 고유식별정보, 결제 정보, 민감정보를 수집하지 않습니다.

## 2. 이용 목적
- 계정 관리와 본인 확인
- 게임 저장, 여러 사람이 함께하는 실시간 서비스 제공
- 부정 이용 방지와 보안
- 편지(문의)에 대한 답변과 공지
- 서비스 개선을 위한 통계 (개인을 알아볼 수 없는 형태)

## 3. 보관 기간과 파기
- 탈퇴하면 계정과 게임 기록, 쪽지 · 편지 · 광고 등 이용자의 정보를 바로 모두 파기합니다.
- 법령이 정한 보관 의무가 있는 정보가 생기면 그 기간 동안만 따로 보관합니다.

## 4. 제3자 제공
회사는 이용자의 동의 없이 개인정보를 제3자에게 제공하지 않습니다. 법령에 근거가 있거나 수사기관이 법에 정한 절차에 따라 요청한 경우는 예외입니다.

## 5. 처리 위탁과 국외 이전
서비스 운영을 위해 아래 업체에 처리를 맡기며, 이 과정에서 개인정보가 국외 서버에 저장 · 전송됩니다.
- Supabase, Inc. — 데이터베이스 · 실시간 접속 — 싱가포르 서버 — 계정 정보와 게임 기록
- Vercel Inc. — 웹사이트 호스팅 · 서버 기능 — 미국 등 Vercel 서버 — 접속 기록
- Resend, Inc. — 인증 · 비밀번호 메일 발송 — 미국 — 이메일 주소, 아이디, 게임 속 이름
구글로 로그인을 고르면 로그인 확인은 Google LLC(미국)가 자신의 개인정보처리방침에 따라 직접 처리하며, 회사는 게임 정보를 구글에 보내지 않습니다.
전송 시기와 방법은 서비스를 이용할 때 암호화된 네트워크로 수시로 전송되며, 탈퇴하거나 위탁이 끝날 때까지 보관됩니다. 국외 이전을 원하지 않으면 가입하지 않거나 탈퇴할 수 있으나, 이 경우 회원 기능을 쓸 수 없습니다.

## 6. 이용자의 권리
- 언제든 자신의 개인정보를 열람 · 정정 · 삭제하거나 처리 정지, 동의 철회를 요청할 수 있습니다.
- 이름 · 이메일 · 프로필은 게임 설정의 '내 영혼'에서 직접 고칠 수 있습니다.
- 탈퇴는 웹사이트의 '서비스 탈퇴'(heavensmanual.com/leave)에서 아이디와 비밀번호를 넣거나, 구글로 확인하면 바로 처리됩니다. 그 밖의 요청은 {email}로 보내 주시면 본인 확인 뒤 지체 없이 처리합니다.
- 미성년자는 부모 등 법정대리인의 동의를 받아 이용해야 하며, 만 14세 미만 아동의 정보가 동의 없이 수집된 것을 알게 되면 바로 삭제합니다.

## 7. 쿠키와 기기 저장소
서비스는 광고 · 추적용 쿠키를 쓰지 않습니다. 설정과 게임 진행은 기기의 브라우저 저장소에 보관되며, 브라우저 설정에서 지울 수 있습니다.

## 8. 안전하게 지키기 위한 조치
- 비밀번호 일방향 암호화, 전송 구간 암호화(HTTPS)
- 데이터베이스에 직접 접근하지 못하게 막고, 정해진 기능으로만 다루게 함
- 관리 권한을 최소한의 사람에게만 부여

## 9. 개인정보 보호책임자
- 책임자: {officer}
- 연락처: {email}
개인정보 침해에 대한 신고나 상담은 이용자가 사는 나라의 감독기관(대한민국: 개인정보침해신고센터 국번 없이 118, 태국: 개인정보보호위원회 PDPC)에도 할 수 있습니다.

## 10. 방침의 변경
이 방침이 바뀌면 서비스 안에 알립니다. 이 방침은 {effective}부터 시행합니다.`,

    th: `{company} (ต่อไปเรียกว่า "บริษัท") ให้ความสำคัญกับข้อมูลส่วนบุคคลของผู้ใช้ Heaven’s Manual (ต่อไปเรียกว่า "บริการ") และปฏิบัติตามกฎหมายที่เกี่ยวข้อง รวมถึงพระราชบัญญัติคุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 (PDPA) และกฎหมายคุ้มครองข้อมูลส่วนบุคคลของสาธารณรัฐเกาหลี

## 1. ข้อมูลที่เก็บรวบรวม
- การสมัครสมาชิก: ไอดี รหัสผ่าน (จัดเก็บแบบเข้ารหัสทางเดียว บริษัทเองก็ไม่สามารถทราบรหัสผ่านจริงได้) และชื่อในเกม
- เมื่อลงชื่อเข้าใช้ด้วย Google: หมายเลขเฉพาะของบัญชีและที่อยู่อีเมลที่ Google แจ้งให้ทราบ รหัสผ่าน Google จะไม่ถูกส่งมาที่บริษัท และบริษัทไม่จัดเก็บชื่อหรือรูปภาพ
- ข้อมูลที่ให้โดยสมัครใจ: อีเมล (สำหรับยืนยันตัวตนและตั้งรหัสผ่านใหม่) และคำแนะนำตัว ช่องทางติดต่อ หรือลิงก์ที่เขียนไว้ในโปรไฟล์
- ข้อมูลที่เกิดขึ้นระหว่างใช้งาน: บันทึกความคืบหน้าในเกม (ตัวละคร ไอเทม ตำแหน่ง การซื้อขาย) บทสนทนา จดหมาย และโฆษณาที่เขียนในเกม และหมายเลขอุปกรณ์ของผู้ที่ไม่ได้เป็นสมาชิก (ตัวเลขที่สร้างแบบสุ่ม)
- บันทึกของเซิร์ฟเวอร์: วันเวลาที่เข้าใช้ ที่อยู่ IP และข้อมูลเบราว์เซอร์และอุปกรณ์ อาจถูกบันทึกโดยอัตโนมัติ
บริษัทไม่เก็บข้อมูลรหัสประจำตัวเฉพาะบุคคล เช่น เลขประจำตัวประชาชน ข้อมูลการชำระเงิน หรือข้อมูลส่วนบุคคลที่มีความอ่อนไหว

## 2. วัตถุประสงค์ในการใช้
- จัดการบัญชีและยืนยันตัวตน
- บันทึกเกมและให้บริการแบบเรียลไทม์ที่เล่นร่วมกันหลายคน
- ป้องกันการใช้งานโดยมิชอบและรักษาความปลอดภัย
- ตอบจดหมาย (คำถาม) และแจ้งข่าวสาร
- สถิติเพื่อพัฒนาบริการ (ในรูปแบบที่ไม่สามารถระบุตัวบุคคลได้)

## 3. ระยะเวลาการเก็บรักษาและการทำลาย
- เมื่อยกเลิกบัญชี บริษัทจะทำลายบัญชี บันทึกเกม ข้อความ จดหมาย โฆษณา และข้อมูลอื่นของผู้ใช้ทั้งหมดทันที
- หากมีข้อมูลที่กฎหมายกำหนดให้เก็บรักษา จะเก็บแยกไว้เฉพาะในระยะเวลานั้น

## 4. การเปิดเผยแก่บุคคลภายนอก
บริษัทไม่เปิดเผยข้อมูลส่วนบุคคลแก่บุคคลภายนอกโดยไม่ได้รับความยินยอม เว้นแต่มีกฎหมายรองรับ หรือหน่วยงานสืบสวนสอบสวนร้องขอตามขั้นตอนที่กฎหมายกำหนด

## 5. ผู้ประมวลผลข้อมูลและการโอนข้อมูลไปต่างประเทศ
เพื่อดำเนินบริการ บริษัทมอบหมายให้ผู้ให้บริการต่อไปนี้ประมวลผลข้อมูล ซึ่งทำให้ข้อมูลส่วนบุคคลถูกจัดเก็บและส่งไปยังเซิร์ฟเวอร์ในต่างประเทศ
- Supabase, Inc. — ฐานข้อมูลและการเชื่อมต่อแบบเรียลไทม์ — เซิร์ฟเวอร์ในสิงคโปร์ — ข้อมูลบัญชีและบันทึกในเกม
- Vercel Inc. — โฮสติ้งเว็บไซต์และฟังก์ชันเซิร์ฟเวอร์ — เซิร์ฟเวอร์ของ Vercel ในสหรัฐอเมริกาและประเทศอื่น — บันทึกการเข้าใช้
- Resend, Inc. — ส่งอีเมลยืนยันและอีเมลเกี่ยวกับรหัสผ่าน — สหรัฐอเมริกา — อีเมล ไอดี และชื่อในเกม
หากเลือกลงชื่อเข้าใช้ด้วย Google ทาง Google LLC (สหรัฐอเมริกา) จะเป็นผู้ยืนยันตัวตนโดยตรงตามนโยบายความเป็นส่วนตัวของ Google และบริษัทไม่ส่งข้อมูลในเกมให้ Google
ข้อมูลถูกส่งผ่านเครือข่ายที่เข้ารหัสเป็นระยะระหว่างการใช้บริการ และเก็บไว้จนกว่าจะลบบัญชีหรือสิ้นสุดการมอบหมาย หากไม่ต้องการให้โอนข้อมูลไปต่างประเทศ สามารถไม่สมัครหรือลบบัญชีได้ แต่จะไม่สามารถใช้ฟังก์ชันสำหรับสมาชิก

## 6. สิทธิของผู้ใช้
- ผู้ใช้สามารถขอเข้าถึง แก้ไข ลบ ระงับการประมวลผล หรือถอนความยินยอมเกี่ยวกับข้อมูลส่วนบุคคลของตนได้ทุกเมื่อ
- ชื่อ อีเมล และโปรไฟล์ แก้ไขได้เองที่ 'วิญญาณของฉัน' ในการตั้งค่าเกม
- ยกเลิกบัญชีได้ทันทีที่ 'ยกเลิกบัญชี' บนเว็บไซต์ (heavensmanual.com/leave) โดยใส่ไอดีและรหัสผ่าน หรือยืนยันกับ Google คำขออื่น ๆ โปรดส่งมาที่ {email} บริษัทจะดำเนินการโดยไม่ชักช้าหลังยืนยันตัวตน
- ผู้เยาว์ต้องได้รับความยินยอมจากผู้ปกครองหรือผู้แทนโดยชอบธรรมก่อนใช้บริการ หากพบว่ามีการเก็บข้อมูลของเด็กอายุต่ำกว่า 14 ปีโดยไม่ได้รับความยินยอม บริษัทจะลบทันที

## 7. คุกกี้และพื้นที่จัดเก็บในอุปกรณ์
บริการไม่ใช้คุกกี้เพื่อโฆษณาหรือติดตาม การตั้งค่าและความคืบหน้าในเกมจะเก็บไว้ในพื้นที่จัดเก็บของเบราว์เซอร์ในอุปกรณ์ และสามารถลบได้จากการตั้งค่าเบราว์เซอร์

## 8. มาตรการรักษาความปลอดภัย
- เข้ารหัสรหัสผ่านแบบทางเดียว และเข้ารหัสการส่งข้อมูล (HTTPS)
- ป้องกันการเข้าถึงฐานข้อมูลโดยตรง และให้จัดการข้อมูลผ่านฟังก์ชันที่กำหนดเท่านั้น
- ให้สิทธิ์ผู้ดูแลแก่บุคคลเท่าที่จำเป็นเท่านั้น

## 9. ผู้รับผิดชอบด้านการคุ้มครองข้อมูลส่วนบุคคล
- ผู้รับผิดชอบ: {officer}
- ติดต่อ: {email}
ผู้ใช้สามารถร้องเรียนหรือขอคำปรึกษาเกี่ยวกับการละเมิดข้อมูลส่วนบุคคลต่อหน่วยงานกำกับดูแลในประเทศของตน (ประเทศไทย: สำนักงานคณะกรรมการคุ้มครองข้อมูลส่วนบุคคล PDPC, สาธารณรัฐเกาหลี: ศูนย์รับแจ้งการละเมิดข้อมูลส่วนบุคคล โทร 118 โดยไม่ต้องกดรหัสพื้นที่)

## 10. การเปลี่ยนแปลงนโยบาย
หากนโยบายนี้มีการเปลี่ยนแปลง บริษัทจะแจ้งในบริการ นโยบายนี้มีผลตั้งแต่วันที่ {effective}`,

    en: `{company} (the "Company") takes care of the personal data of people who use Heaven’s Manual (the "Service"), and follows the applicable laws, including Thailand’s Personal Data Protection Act (PDPA) and the Personal Information Protection Act of the Republic of Korea.

## 1. What we collect
- Sign-up: ID, password (stored with one-way encryption — even the Company cannot read it) and in-game name
- When you sign in with Google: the unique account number and email address that Google gives us. Your Google password is never passed to the Company, and we do not store your name or photo.
- Optional: email address (for verification and password reset), and the intro, contact or link you write in your profile
- Created while you play: game progress (characters, items, location, trades), chats, letters and ads you write in the game, and a device number for guests (a randomly generated number)
- Server logs: the date and time of access, IP address, browser and device information may be logged automatically.
The Company does not collect unique identification information such as national ID numbers, payment information or sensitive personal data.

## 2. Why we use it
- To manage accounts and confirm identity
- To save games and run the real-time, shared world
- To prevent abuse and keep the Service secure
- To reply to letters (enquiries) and send notices
- For statistics to improve the Service (in a form that does not identify you)

## 3. How long we keep it
- When you delete your account, the Company immediately destroys all your data, including your account, game records, messages, letters and ads.
- If a law requires certain data to be kept, it is kept separately and only for that period.

## 4. Sharing with third parties
The Company does not disclose your personal data to third parties without your consent, except where there is a legal basis for doing so or an investigative agency requests it in accordance with procedures prescribed by law.

## 5. Processors and transfers abroad
To run the Service, the Company uses the providers below, so personal data is stored on and sent to servers outside your country.
- Supabase, Inc. — database and real-time connections — servers in Singapore — account data and game records
- Vercel Inc. — website hosting and server functions — Vercel servers in the United States and elsewhere — access logs
- Resend, Inc. — sending verification and password emails — United States — email address, ID and in-game name
If you choose to sign in with Google, Google LLC (United States) carries out the sign-in check itself under its own privacy policy. The Company does not send your game data to Google.
Data is transmitted over encrypted connections as needed while you use the Service and retained until you delete your account or the processing arrangement ends. If you do not want your data transferred abroad, you may choose not to register or may delete your account. In either case, you will not be able to use members-only features.

## 6. Your rights
- You may ask at any time to access, correct or delete your personal data, to stop its processing or to withdraw consent.
- You can edit your name, email and profile yourself in "My soul" in the game settings.
- You can delete your account at once on the website's "Delete account" page (heavensmanual.com/leave) by entering your ID and password or by confirming with Google. For any other request, write to {email}; we will act on it without delay after confirming it is you.
- Minors must have the consent of a parent or other legal representative to use the Service. If we learn that we collected personal data from a child under 14 without consent, we delete that data immediately.

## 7. Cookies and device storage
The Service does not use advertising or tracking cookies. Settings and game progress are kept in your browser’s storage on your device, and you can clear them in your browser settings.

## 8. How we keep it safe
- One-way encryption of passwords and encrypted connections (HTTPS)
- No direct access to the database; data is handled only through set functions
- Admin rights given to as few people as possible

## 9. Privacy officer
- Officer: {officer}
- Contact: {email}
You may also report a privacy breach or seek advice from the regulator in your country of residence (Republic of Korea: Personal Information Infringement Report Center, dial 118 without an area code, Thailand: Personal Data Protection Committee, PDPC).

## 10. Changes
If this policy changes, the Company will announce it in the Service. This policy takes effect on {effective}.`,
  },
};
