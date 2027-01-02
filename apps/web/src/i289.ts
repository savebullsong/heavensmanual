/**
 * 289차 — 깃털 상품: 가방의 테카 외골격 · 30일권 · 가방에서 연장하기 · 상점의 중복 구매 알림
 *   · 가방의 깃털 칸에 입고 있는 외골격(남은 날 · 연장하기)과 가방의 30일권(쓰기 · 선물 · 판매 · 버리기)
 *   · 상점: 이미 가진 깃털 상품을 다시 고르면 먼저 알린다 — 그래도 살 수 있다 (다른 사람에게 선물하거나 팔 수 있게)
 */
import type { Lang } from './i18n.ts';

export interface Tx289 {
  /** 상점 주인의 중복 알림 [미스 황 · 여우, 황혼] — 352차: 황혼도 늘 쓰던 말씨(~요)로 — {item} {have} */
  dupWarn: [string, string];
  dupGo: string; dupNo: string;
  /** 가진 것 */
  haveSheets: string; haveN: string; haveMerc: string; haveWorn: string; havePass: string;
  passName: string; passDesc: string; wornName: string;
  worn: string; expired: string;
  extAsk: string; extPass: string; extFeather: string; extNo: string;
  extDone: string; passUsed: string;
  boughtWorn: [string, string]; boughtBag: [string, string]; boughtOld: [string, string];
  noPassDb: string; noDropWorn: string;
}
const KO: Tx289 = {
  dupWarn: [
    '잠깐만요. {item}, 이미 가지고 계세요 ({have}). 기간 연장은 가방에서 하실 수 있어요. 그래도 사시면 하나가 더 생기고, 다른 분께 선물하시거나 파실 수 있어요.',
    '잠깐만요. {item}, 이미 가지고 계시네요 ({have}). 기간은 가방에서 늘리시면 돼요. 그래도 사시면 한 장이 더 생겨요. 남에게 주셔도, 파셔도 돼요.',
  ],
  dupGo: '그래도 산다', dupNo: '그만둔다',
  haveSheets: '{n}장', haveN: '{n}개', haveMerc: '같은 권속 계약 {n}개', haveWorn: '입고 있음 · {d}일 남음', havePass: '30일권 {n}장',
  passName: '테카 외골격 30일권', wornName: '테카 외골격',
  passDesc: '쓰면 테카 외골격을 30일 입는다 (입고 있으면 남은 날에 30일이 더해진다). 다른 사람에게 거래 창으로 주거나 팔 수 있다.',
  worn: '입고 있음', expired: '기간 만료', noDropWorn: '입고 있는 외골격은 버릴 수 없다 — 기간이 끝나면 저절로 벗겨진다.',
  extAsk: '테카 외골격을 30일 늘릴까. (지금 {d})',
  extPass: '30일권 한 장으로 (남은 {n}장)', extFeather: '깃털 {p}개로', extNo: '그만두기',
  extDone: '테카 외골격 — 30일 늘었다 · {d}일 남음', passUsed: '30일권을 썼다 — 테카 외골격 {d}일 남음',
  boughtWorn: ['바로 입혀 드렸어요. 오늘부터 {d}일, 무게는 외골격이 받아 줘요.', '바로 입혀 드렸어요. {d}일 동안 짐은 외골격이 져요.'],
  boughtBag: ['30일권 {n}장은 가방에 넣어 드렸어요. 가방에서 기간을 늘리시거나, 다른 분께 선물하시거나 파실 수 있어요.', '30일권 {n}장은 가방에 넣었어요. 직접 쓰셔도 되고, 남에게 주거나 파셔도 돼요.'],
  boughtOld: ['남은 기간에 30일을 더해 드렸어요 — {d}일 남았어요.', '남은 날에 30일을 붙였어요. 이제 {d}일이에요.'],
  noPassDb: '장부가 아직 30일권을 몰라요 — 지금은 사면 기간이 바로 늘어나요.',
};
const TH: Tx289 = {
  dupWarn: [
    'เดี๋ยวก่อนค่ะ — {item} คุณมีอยู่แล้วนะคะ ({have}) ต่ออายุได้ในกระเป๋าค่ะ ถ้ายังซื้ออีก จะได้เพิ่มมาอีกชิ้น เอาไปให้หรือขายให้คนอื่นได้ค่ะ',
    'เดี๋ยวก่อนค่ะ {item} มีอยู่แล้วนะคะ ({have}) ต่ออายุได้ในกระเป๋าค่ะ ถ้ายังจะซื้อก็ได้เพิ่มอีกใบ จะให้คนอื่นหรือขายก็ได้ค่ะ',
  ],
  dupGo: 'ซื้ออยู่ดี', dupNo: 'ไม่ซื้อแล้ว',
  haveSheets: '{n} ใบ', haveN: '{n} ชิ้น', haveMerc: 'สัญญาบริวารชนิดเดียวกัน {n} ฉบับ', haveWorn: 'สวมอยู่ · เหลือ {d} วัน', havePass: 'บัตร 30 วัน {n} ใบ',
  passName: 'บัตร 30 วัน โครงเสริมเทกา', wornName: 'โครงเสริมเทกา',
  passDesc: 'ใช้แล้วจะได้สวมโครงเสริมเทกา 30 วัน (ถ้าสวมอยู่จะบวกเพิ่มอีก 30 วัน) ให้หรือขายให้คนอื่นผ่านหน้าต่างแลกเปลี่ยนได้',
  worn: 'สวมอยู่', expired: 'หมดอายุ', noDropWorn: 'โครงเสริมที่สวมอยู่ทิ้งไม่ได้ — หมดอายุแล้วจะหลุดออกเอง',
  extAsk: 'จะต่อโครงเสริมเทกาอีก 30 วันไหม (ตอนนี้ {d})',
  extPass: 'ใช้บัตร 30 วัน 1 ใบ (เหลือ {n} ใบ)', extFeather: 'ใช้ขนนก {p} เส้น', extNo: 'ไม่ต่อ',
  extDone: 'โครงเสริมเทกา — ต่ออีก 30 วัน · เหลือ {d} วัน', passUsed: 'ใช้บัตร 30 วันแล้ว — โครงเสริมเทกาเหลือ {d} วัน',
  boughtWorn: ['ใส่ให้เรียบร้อยแล้วค่ะ ตั้งแต่วันนี้ {d} วัน น้ำหนักให้โครงเสริมรับไว้ค่ะ', 'ใส่ให้แล้วค่ะ {d} วันนี้ โครงเสริมจะแบกน้ำหนักให้เอง'],
  boughtBag: ['บัตร 30 วัน {n} ใบใส่กระเป๋าให้แล้วค่ะ ต่ออายุในกระเป๋า หรือเอาไปให้หรือขายให้คนอื่นก็ได้ค่ะ', 'บัตร 30 วัน {n} ใบใส่กระเป๋าแล้วค่ะ จะใช้เอง จะให้ หรือจะขายก็ได้ค่ะ'],
  boughtOld: ['บวกเพิ่มให้อีก 30 วันแล้วค่ะ — เหลือ {d} วัน', 'บวกให้อีก 30 วันแล้วค่ะ ตอนนี้เหลือ {d} วัน'],
  noPassDb: 'สมุดบัญชียังไม่รู้จักบัตร 30 วัน — ตอนนี้ซื้อแล้ววันจะเพิ่มทันทีค่ะ',
};
const EN: Tx289 = {
  dupWarn: [
    'One moment — you already have {item} ({have}). You can extend it from your bag. If you still buy, you get one more — to give or sell to someone else.',
    'One moment. You already have {item} ({have}). You can add days from your bag. If you still want it, you will have one more to use, give or sell.',
  ],
  dupGo: 'Buy anyway', dupNo: 'Never mind',
  haveSheets: '{n}', haveN: '{n}', haveMerc: '{n} contract(s) of the same familiar', haveWorn: 'wearing · {d} days left', havePass: '{n} 30-day pass(es)',
  passName: 'Teka exoskeleton 30-day pass', wornName: 'Teka exoskeleton',
  passDesc: 'Use it to wear the Teka exoskeleton for 30 days (if you already wear one, 30 days are added). You can give or sell it to someone through the trade window.',
  worn: 'Wearing', expired: 'Expired', noDropWorn: 'You can’t throw away the exoskeleton you’re wearing — it comes off on its own when it expires.',
  extAsk: 'Extend the Teka exoskeleton by 30 days? (Now: {d})',
  extPass: 'With one 30-day pass ({n} left)', extFeather: 'With {p} feathers', extNo: 'Never mind',
  extDone: 'Teka exoskeleton — 30 more days · {d} days left', passUsed: 'Used a 30-day pass — Teka exoskeleton {d} days left',
  boughtWorn: ['It’s on you now. For the next {d} days, the exoskeleton takes the weight.', 'It is on you now. For {d} days the frame carries your load.'],
  boughtBag: ['I put {n} 30-day pass(es) in your bag. Extend from the bag, or give or sell them to someone else.', '{n} 30-day pass(es), in your bag. Use them, give them or sell them, as you like.'],
  boughtOld: ['I added 30 days to what you had — {d} days left.', 'I have added 30 days. That makes {d}.'],
  noPassDb: 'The ledger doesn’t know 30-day passes yet — for now, buying adds the days right away.',
};
export const X289: Record<Lang, Tx289> = { ko: KO, th: TH, en: EN };
