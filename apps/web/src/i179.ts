/**
 * 179차: 권속 — 주인이 물러서면 따라 물러서는 말 · 물약을 마시기 시작하는 선(대화에서 정한다) · 주인이 쉴 때 지키기 / 서서 졸기 / 뻔뻔하게 누워 자기
 */
import type { Lang } from './i18n.ts';
import type { MercKind } from './feather173.ts';

export interface T179 {
  back: Record<MercKind, string[]>;
  /** 대화 '회복' — 선 고르기 (주인의 자동 회복처럼 6할까지) */
  potAsk: string;
  potOff: string;
  potAt: string;
  potSub: string;
  potSet: Record<MercKind, [string, string]>;
  /** 주인이 쉴 때: 지킨다 · 누워 잔다 (서서 조는 것은 말없이 z) */
  guard: Record<MercKind, string[]>;
  lie: Record<MercKind, string[]>;
  /** 권속 계약 거래: 거래 창의 이름 · 거래 뒤 알림 */
  contract: string;
  contractGone: string;
  contractGot: string;
}

export const X179: Record<Lang, T179> = {
  ko: {
    back: {
      gate: ['물러서자.', '따라갈게.', '등 뒤는 내가 볼게.'],
      ration: ['빠지자. 줄 바꿔.', '알았어, 따라가.', '배급은 여기까지.'],
      acubus: ['같이 가요!', '물러설게요.', '뒤는 제가 볼게요.'],
    },
    potAsk: '회복',
    potOff: '회복하지 않음',
    potAt: '체력 {p}% 아래에서',
    potSub: '싸울 때 체력이 이 선 아래로 떨어지면 가방의 회복품을 쓴다. 즐겨찾기(★) 먼저, 없으면 가장 싼 것. 싸움 밖에선 저절로 차니 4할 아래에서만. 선은 주인처럼 6할까지.',
    potSet: {
      gate: ['알았어. 그때 챙길게.', '네 회복품엔 손 안 댈게.'],
      ration: ['그만큼 남으면 하나 꺼낼게.', '회복품은 네 거야. 안 건드려.'],
      acubus: ['그때 챙길게요.', '회복품은 아껴 둘게요.'],
    },
    guard: {
      gate: ['자. 내가 서 있을게.', '관문지기는 원래 잘 안 자.'],
      ration: ['눈 붙여. 둘레는 내가 볼게.', '쉬어. 오늘 배급은 끝났어.'],
      acubus: ['쉬세요. 제가 지킬게요.', '눈 감아도 돼요. 여기 있을게요.'],
    },
    lie: {
      gate: ['…관문도 가끔은 닫혀.', '오 분만.'],
      ration: ['배고프면 깨워.', '줄 서는 꿈이나 꿀래.'],
      acubus: ['천국에선 구름 위에서 잤는데…', '조금만… 조금만요.'],
    },
    contract: '{kind} 계약 · {name} (남은 {d}일)',
    contractGone: '{name}의 계약을 넘겼다.',
    contractGot: '{name}의 계약을 받았다. 권속 칸에서 부를 수 있다.',
  },
  th: {
    back: {
      gate: ['ถอยกัน', 'จะตามไป', 'ข้างหลังข้าดูให้'],
      ration: ['ถอยเถอะ เปลี่ยนแถว', 'รู้แล้ว ตามไป', 'แจกปันส่วนพอแค่นี้'],
      acubus: ['ไปด้วยกันค่ะ!', 'ฉันถอยนะคะ', 'ข้างหลังฉันดูให้ค่ะ'],
    },
    potAsk: 'ฟื้นฟู',
    potOff: 'ไม่ฟื้นฟู',
    potAt: 'เมื่อพลังชีวิตต่ำกว่า {p}%',
    potSub: 'ระหว่างสู้ ถ้าพลังชีวิตต่ำกว่าเส้นนี้จะใช้ของฟื้นฟูในกระเป๋า ใช้รายการโปรด (★) ก่อน ไม่มีก็ใช้ของที่ถูกที่สุด นอกการต่อสู้จะฟื้นเอง เลยใช้เฉพาะเมื่อต่ำกว่า 40% ตั้งได้สูงสุด 60% เท่ากับเจ้านาย',
    potSet: {
      gate: ['รู้แล้ว จะใช้ตอนนั้น', 'จะไม่แตะของฟื้นฟูของเจ้า'],
      ration: ['เหลือเท่านั้นเมื่อไหร่จะหยิบมาชิ้นนึง', 'ของฟื้นฟูเป็นของเจ้า ไม่แตะหรอก'],
      acubus: ['จะใช้ตอนนั้นค่ะ', 'จะเก็บของฟื้นฟูไว้ค่ะ'],
    },
    guard: {
      gate: ['นอนเถอะ ข้ายืนเฝ้าเอง', 'คนเฝ้าประตูปกติไม่ค่อยนอนหรอก'],
      ration: ['หลับตาเถอะ รอบ ๆ ข้าดูให้', 'พักเถอะ วันนี้แจกปันส่วนจบแล้ว'],
      acubus: ['พักเถอะค่ะ ฉันจะเฝ้าเอง', 'หลับตาได้ค่ะ ฉันอยู่ตรงนี้'],
    },
    lie: {
      gate: ['…ประตูด่านก็ปิดบ้างเหมือนกัน', 'ห้านาที'],
      ration: ['หิวแล้วปลุกด้วย', 'ขอฝันว่าได้ต่อแถวหน่อย'],
      acubus: ['บนสวรรค์ฉันเคยนอนบนเมฆ…', 'แป๊บเดียว… แป๊บเดียวค่ะ'],
    },
    contract: 'สัญญา{kind} · {name} (เหลือ {d} วัน)',
    contractGone: 'ส่งต่อสัญญาของ {name} แล้ว',
    contractGot: 'ได้รับสัญญาของ {name} เรียกได้จากช่องภูตรับใช้',
  },
  en: {
    back: {
      gate: ['Fall back.', 'I’m with you.', 'I’ll watch your back.'],
      ration: ['Out of line. Let’s go.', 'Fine, I’m following.', 'Rations are over.'],
      acubus: ['Let’s go together!', 'I’ll fall back.', 'I’ll watch behind us.'],
    },
    potAsk: 'Recovery',
    potOff: 'Never',
    potAt: 'Below {p}% health',
    potSub: 'In a fight, she uses a recovery item from your bag when her health drops below this line — your ★ favorite first, otherwise the cheapest. Out of a fight she heals on her own, so only below 40%. Up to 60%, same as yours.',
    potSet: {
      gate: ['Got it. I’ll patch up then.', 'I won’t touch your supplies.'],
      ration: ['When I’m that low, I’ll grab one.', 'The supplies are yours. Hands off.'],
      acubus: ['I’ll patch up then.', 'I’ll save the supplies.'],
    },
    guard: {
      gate: ['Sleep. I’ll stand.', 'Gatekeepers don’t sleep much anyway.'],
      ration: ['Close your eyes. I’ll watch around.', 'Rest. Rations are done for today.'],
      acubus: ['Rest. I’ll keep watch.', 'You can close your eyes. I’m here.'],
    },
    lie: {
      gate: ['…even the gate closes sometimes.', 'Five minutes.'],
      ration: ['Wake me if you’re hungry.', 'I’ll dream about queues.'],
      acubus: ['In Heaven I slept on clouds…', 'Just a little… just a little.'],
    },
    contract: '{kind} contract · {name} ({d} days left)',
    contractGone: 'You handed over {name}’s contract.',
    contractGot: 'You received {name}’s contract. Call her from the familiar list.',
  },
};
