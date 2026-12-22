/**
 * 254차 문구 — 위조: 영격 100마다 열리는 줄 아홉 · 영격 1000 '우주의 쓰레기' · 불붙은 화살(사람끼리) ·
 * 현실 결제는 지갑이 기본 (큰돈만 통장 · 마피아는 현금만)
 */
import type { Lang } from './i18n.ts';
import { forgeMsV, type ForgeMs } from './i217.ts';

export interface Tx254 {
  /** 영격 100마다 열리는 줄 — desc(단계) · lore 한 줄 (새로 열린 카드에만) */
  ms: Record<ForgeMs, { name: string; desc: (n: number) => string; lore: string }>;
  /** 새로 열린 줄 카드의 꼬리표 */ fresh: string;
  /** 고를 칸은 남았는데 열린 줄을 다 고쳤다 (256차: 다음 줄이 언제 · 무엇인지는 미리 말하지 않는다) */ poolDone: string;
  /** 영격 1000 — 더 고칠 칸이 없다 */ top: string;
  /** 영격이 올라 새 줄이 열렸다 — {name} */ opened: string;
  /** 256차: 새 줄이 하나라도 열린 뒤의 도움말 (그 전엔 예전 'I → II → III' — 앞으로 열릴 줄은 미리 말하지 않는다) */ hintMs: string;
  /** 우주의 쓰레기: 상태 이상이 붙지 않았다 */ shrug: string[];
  /** 우주의 쓰레기: 불길 · 용암 위에서 처음 (덜 탄다) */ junkLava: string[];
  /** 사람끼리: 불화살에 맞아 몸에 불이 붙었다 */ burning: string;
  // ── 현실 결제: 지갑 먼저 ──
  /** 큰돈(10만 밧 넘게)이라 지갑으로 모자란 몫을 은행 계좌에서 — {n} 계좌에서 낸 몫 */ walletShort: string;
  /** 마피아: 통장 돈은 받지 않는다 (지갑이 모자라고 통장엔 있을 때) */ mafiaCash: string[];
  /** 입국 수수료는 현금만 — {a} */ visaCash: string;
  /** 사무실의 회비는 현금만 — {amt} */ duesCash: string;
}

const pct = (v: number) => { const x = Math.round(v * 1000) / 10; return Number.isInteger(x) ? String(x) : x.toFixed(1); };
const pp = (v: number) => { const x = Math.round(v * 10) / 10; return Number.isInteger(x) ? String(x) : x.toFixed(1); };
const V = (k: ForgeMs, n: number) => forgeMsV(k, n);

const ko: Tx254 = {
  ms: {
    quick: { name: '빠른 결재', desc: (n) => `공격 속도 +${pct(V('quick', n))}%`, lore: '도장이 마르기도 전에 다음 서류가 올라온다.' },
    stamp: { name: '두 번 찍은 도장', desc: (n) => `치명타 확률 +${pp(V('stamp', n))}%p`, lore: '같은 자리에 두 번 찍은 도장은 더 깊이 박힌다.' },
    stride: { name: '발 빠른 사환', desc: (n) => `이동 속도 +${pct(V('stride', n))}%`, lore: '사환은 복도를 걷지 않는다. 미끄러진다.' },
    folder: { name: '두꺼운 서류철', desc: (n) => `물리 피해 −${pct(V('folder', n))}%`, lore: '서류철이 이만큼 두꺼우면 주먹도 한 번 쉬어 간다.' },
    proof: { name: '방탄 서류', desc: (n) => `총 · 폭발 피해 −${pct(V('proof', n))}%`, lore: '총알은 서류를 뚫지 못한다. 적어도 이 서류는.' },
    seal: { name: '권속의 연서명', desc: (n) => `권속의 피해 +${pct(V('seal', n))}%`, lore: '권속의 이름 옆에 내 도장을 하나 더 찍었다.' },
    mend: { name: '덧붙인 진단서', desc: (n) => `받는 회복 +${pct(V('mend', n))}%`, lore: '진단서에 한 줄을 덧붙이면 상처가 그 줄을 따라 아문다.' },
    blot: { name: '번진 잉크', desc: (n) => `둔화 · 불붙음 같은 상태 이상의 시간 −${pct(V('blot', n))}%`, lore: '잉크가 번져서, 무엇이 언제까지인지 아무도 읽지 못한다.' },
    spine: { name: '부풀린 신체검사', desc: (n) => `최대 체력 +${pct(V('spine', n))}%`, lore: '신체검사표의 숫자를 조금 부풀렸다. 몸이 그 숫자를 따라 자란다.' },
    junk: { name: '우주의 쓰레기 증명서', desc: () => '불 · 빛 피해 −90% (불길 · 용암 위에서도) · 상태 이상이 열에 여섯은 붙지 않는다', lore: '어느 서랍에도 맞지 않는 서류. 불도 빛도 이 영혼의 이름을 찾지 못한다.' },
  },
  fresh: '새로 열림',
  poolDone: '열린 줄은 다 고쳐 썼다. 남은 칸은 새 줄이 열릴 때까지 기다린다.',
  top: '영격 1000 — 이 서류에는 더 고칠 칸이 없다.',
  opened: '영혼의 이력서에 새 줄이 생겼다 — {name}. 영혼 창의 위조.',
  hintMs: '같은 줄을 다시 고르면 더 깊게 고친다 — 처음 열두 줄은 III까지, 새로 생긴 줄은 XX까지 (깊을수록 조금씩 덜 오른다).',
  shrug: ['안 붙는다', '튕겨 나갔다', '서류에 없는 일', '먹히지 않는다'],
  junkLava: [
    '용암이 발바닥을 핥지만 깊이 물지 못한다. 이 영혼은 어느 불에도 잘 맞지 않는다.',
    '불길이 이름을 묻는다. 대답할 서류가 없어, 열에 하나만 태운다.',
    '발밑이 끓는데 미지근하다. 우주는 쓰레기를 잘 태우지 않는다.',
    '불이 손을 뻗었다가 반쯤 거둔다. 장부에 적힌 이름이 흐릿하다.',
  ],
  burning: '몸에 불이 붙었다',
  walletShort: '큰돈이라 지갑으로 모자란 {n}은 은행 계좌에서 나갔다',
  mafiaCash: ['통장? 여기서 그런 거 안 받아. 현금으로 가져와.', '계좌이체는 흔적이 남아. 지폐 들고 다시 와.', '은행 돈은 은행에 두고, 여기엔 현금을 가져와야지.', '우리 장부엔 계좌번호 적는 칸이 없어. 현금만.'],
  visaCash: '입국 수수료 {a}는 현금으로만 받습니다. 지갑에 마련해 오세요.',
  duesCash: '사무실에서는 현금만 받는다 — 지갑에 {amt}가 있어야 한다. 계좌에서 보내려면 전화로.',
};

const th: Tx254 = {
  ms: {
    quick: { name: 'อนุมัติด่วน', desc: (n) => `ความเร็วโจมตี +${pct(V('quick', n))}%`, lore: 'หมึกตราประทับยังไม่ทันแห้ง แฟ้มถัดไปก็มาถึงแล้ว' },
    stamp: { name: 'ตราประทับซ้ำ', desc: (n) => `โอกาสโจมตีคริติคอล +${pp(V('stamp', n))}%p`, lore: 'ตราที่ประทับซ้ำที่เดิมย่อมฝังลึกกว่า' },
    stride: { name: 'เด็กเดินเอกสารฝีเท้าไว', desc: (n) => `ความเร็วเคลื่อนที่ +${pct(V('stride', n))}%`, lore: 'เด็กเดินเอกสารไม่ได้เดินไปตามทางเดิน เขาไถลไป' },
    folder: { name: 'แฟ้มหนา', desc: (n) => `ความเสียหายกายภาพ −${pct(V('folder', n))}%`, lore: 'แฟ้มหนาขนาดนี้ หมัดยังต้องพักสักจังหวะ' },
    proof: { name: 'เอกสารกันกระสุน', desc: (n) => `ความเสียหายจากปืน · ระเบิด −${pct(V('proof', n))}%`, lore: 'กระสุนเจาะเอกสารไม่ได้ อย่างน้อยก็ฉบับนี้' },
    seal: { name: 'ลายเซ็นร่วมของบริวาร', desc: (n) => `ความเสียหายของบริวาร +${pct(V('seal', n))}%`, lore: 'ประทับตราของเราเพิ่มอีกดวงข้างชื่อบริวาร' },
    mend: { name: 'ใบรับรองแพทย์แนบท้าย', desc: (n) => `การฟื้นฟูที่ได้รับ +${pct(V('mend', n))}%`, lore: 'เติมอีกบรรทัดในใบรับรองแพทย์ แผลก็สมานตามบรรทัดนั้น' },
    blot: { name: 'หมึกเลอะ', desc: (n) => `เวลาสถานะผิดปกติ (ช้าลง · ติดไฟ) −${pct(V('blot', n))}%`, lore: 'หมึกซึมจนไม่มีใครอ่านออกว่าอะไรถึงเมื่อไร' },
    spine: { name: 'ผลตรวจร่างกายเกินจริง', desc: (n) => `พลังชีวิตสูงสุด +${pct(V('spine', n))}%`, lore: 'ปรับตัวเลขในใบตรวจร่างกายให้สูงขึ้นนิดหน่อย ร่างกายก็โตตามตัวเลขนั้น' },
    junk: { name: 'ใบรับรองขยะแห่งจักรวาล', desc: () => 'ความเสียหายไฟ · แสง −90% (บนเปลวไฟ · ลาวาด้วย) · สถานะผิดปกติ 6 ใน 10 ครั้งไม่ติด', lore: 'เอกสารที่ไม่เข้าลิ้นชักไหนเลย ไฟและแสงหาชื่อวิญญาณนี้ไม่เจอ' },
  },
  fresh: 'เปิดใหม่',
  poolDone: 'แก้บรรทัดที่เปิดแล้วครบหมดแล้ว ช่องที่เหลือรอจนกว่าบรรทัดใหม่จะเปิด',
  top: 'ระดับวิญญาณ 1000 — เอกสารนี้ไม่มีช่องให้แก้อีกแล้ว',
  opened: 'ประวัติวิญญาณมีบรรทัดใหม่ — {name} · ปลอมแปลงในหน้าต่างวิญญาณ',
  hintMs: 'เลือกบรรทัดเดิมซ้ำจะแก้ลึกขึ้น — สิบสองบรรทัดแรกถึงขั้น III บรรทัดที่เกิดใหม่ถึงขั้น XX (ยิ่งลึกยิ่งเพิ่มน้อยลง)',
  shrug: ['ไม่ติด', 'กระเด็นออก', 'ไม่มีในเอกสาร', 'ไม่ได้ผล'],
  junkLava: [
    'ลาวาเลียฝ่าเท้าแต่กัดไม่ลึก วิญญาณนี้แทบไม่เป็นอะไรเลยไม่ว่าจะโดนไฟชนิดไหน',
    'เปลวไฟถามชื่อ ไม่มีเอกสารให้ตอบ เลยเผาได้แค่หนึ่งในสิบ',
    'ใต้เท้าเดือดแต่แค่อุ่น ๆ จักรวาลไม่ค่อยเผาขยะ',
    'ไฟยื่นมือมาแล้วชักกลับครึ่งหนึ่ง ชื่อในบัญชีเลือนจนอ่านไม่ออก',
  ],
  burning: 'ไฟลุกติดตัว',
  walletShort: 'เงินก้อนใหญ่ ส่วนที่กระเป๋าสตางค์ไม่พอ {n} หักจากบัญชีธนาคาร',
  mafiaCash: ['บัญชีธนาคาร? ที่นี่ไม่รับหรอก เอาเงินสดมา', 'โอนเงินมันทิ้งร่องรอย ถือธนบัตรแล้วค่อยมาใหม่', 'เงินในธนาคารก็เก็บไว้ในธนาคาร ที่นี่ต้องเงินสด', 'สมุดบัญชีของเราไม่มีช่องให้เขียนเลขบัญชี เงินสดเท่านั้น'],
  visaCash: 'ค่าธรรมเนียมเข้าเมือง {a} รับเฉพาะเงินสด เตรียมใส่กระเป๋ามาก่อนนะ',
  duesCash: 'ที่สำนักงานรับแต่เงินสด — ต้องมี {amt} ในกระเป๋า ถ้าจะโอนจากบัญชีให้จ่ายทางโทรศัพท์',
};

const en: Tx254 = {
  ms: {
    quick: { name: 'Rush Approval', desc: (n) => `Attack speed +${pct(V('quick', n))}%`, lore: 'The next file lands before the stamp has dried.' },
    stamp: { name: 'Double Stamp', desc: (n) => `Critical hit chance +${pp(V('stamp', n))}%p`, lore: 'A stamp pressed twice in the same place sinks deeper.' },
    stride: { name: 'Errand Runner', desc: (n) => `Move speed +${pct(V('stride', n))}%`, lore: 'An errand runner doesn\'t walk the corridor. He glides.' },
    folder: { name: 'Thick Folder', desc: (n) => `Physical damage −${pct(V('folder', n))}%`, lore: 'With a folder this thick, even a fist has to pause.' },
    proof: { name: 'Bulletproof Paperwork', desc: (n) => `Gun and explosion damage −${pct(V('proof', n))}%`, lore: 'Bullets don\'t go through paperwork. Not this paperwork.' },
    seal: { name: 'Familiar\'s Countersign', desc: (n) => `Familiar damage +${pct(V('seal', n))}%`, lore: 'One more stamp of mine beside my familiar\'s name.' },
    mend: { name: 'Attached Sick Note', desc: (n) => `Healing received +${pct(V('mend', n))}%`, lore: 'Add a line to the sick note and the wound closes along it.' },
    blot: { name: 'Blotted Ink', desc: (n) => `Status effect duration (slow, burning) −${pct(V('blot', n))}%`, lore: 'The ink has run. No one can tell how long anything lasts.' },
    spine: { name: 'Padded Physical', desc: (n) => `Max HP +${pct(V('spine', n))}%`, lore: 'The numbers on the physical were padded a little. The body grows to match.' },
    junk: { name: 'Cosmic Garbage Certificate', desc: () => 'Fire and light damage −90% (including flames and lava underfoot) · resist status effects 6 times out of 10', lore: 'A file that fits no drawer. Neither fire nor light can find this soul\'s name.' },
  },
  fresh: 'New',
  poolDone: 'You’ve rewritten all available lines. Wait for a new line to unlock before using the remaining slots.',
  top: 'Soul rank 1000 — there is nothing left on this record to forge.',
  opened: 'A new line has appeared on your soul’s record — {name}. Open Forgery in the Soul panel.',
  hintMs: 'Pick the same line again to forge it deeper — the first twelve lines go to III, the new lines go to XX (each tier adds a little less).',
  shrug: ['Didn\'t stick', 'Shrugged off', 'Not in the file', 'No effect'],
  junkLava: [
    'Lava licks your soles but can’t bite deep. No flame can quite get a hold on this soul.',
    'The flames ask for a name. With no paperwork to answer, they burn only one part in ten.',
    'It boils underfoot and is only lukewarm. The universe doesn\'t like to burn its junk.',
    'The fire reaches out, then half pulls back. The name in the ledger is too faint to read.',
  ],
  burning: 'You\'re on fire',
  walletShort: 'A large sum — the {n} your wallet was short came from your bank account',
  mafiaCash: ['A bank account? We don\'t take that here. Bring cash.', 'Transfers leave a trail. Come back with notes.', 'Leave bank money in the bank. Here, it\'s cash.', 'Our ledger has no column for account numbers. Cash only.'],
  visaCash: 'The {a} entry fee is cash only. Bring it in your wallet.',
  duesCash: 'The office takes cash only — you need {amt} in your wallet. To pay from your account, use your phone.',
};

export const X254: Record<Lang, Tx254> = { ko, th, en };
