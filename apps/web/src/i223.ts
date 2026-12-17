// 223차 글자: 판매가판 · 권속에게 판매 맡기기 · 상가 판매 의뢰 · 미스 황의 도시 안내 · 택시의 계약된 상가
import type { Lang } from './i18n.ts';
import type { MercKind } from './feather173.ts';

export interface T223 {
  // ── 판매가판 (프로필 · 말풍선) ──
  profStall: string; profStallMake: string; profStallTake: string; profOneOf: string; profStallLock: string;
  pickTitle: string; pickNone: string; qty: string; qtyPh: string; qtyBad: string; price: string; pricePh: string; go: string; total: string;
  bubble: string; live: string; back: string; backVault: string;
  buyTitle: string; buyLeft: string; buyBtn: string; buyQty: string; buyOk: string; buyOkVault: string; poor: string; mine: string; looking: string; none: string;
  smsFrom: string; sold: string; soldOut: string;
  off: string;
  err: Record<string, string>;
  // ── 권속 판매 ──
  mercSell: string; mercSellNo: string; mercSellHere: Record<MercKind, string>; unsafeField: string; unsafeVillage: string; safeHere: string;
  mercGone: string; selling: string; mercBusy: string;
  stallSub: string; stallLook: string;
  ownerOpts: [string, string]; ownerHi: Record<MercKind, string[]>; buyerHi: Record<MercKind, string[]>; takeBack: Record<MercKind, string>;
  mercSold: string; mercEnd: Record<'sold' | 'field' | 'barrier' | 'time', string>;
  // ── 상가 판매 의뢰 ──
  consBtn: string; consTitle: string; fee: string; feeNote: string; consNote: string; consSent: string; consNeedStaff: string;
  smsCons: string; smsConsBtn: string; inboxTitle: string; inboxNone: string; accept: string; decline: string; accepted: string; declined: string; mineTitle: string; mineAsk: string; mineOn: string; withdraw: string; withdrawn: string;
  consOk: string; consNo: Record<'no' | 'time' | 'off', string>; consSale: string; consSaleOwner: string; consTag: string;
  // ── 미스 황의 도시 안내 ──
  guideAsk: string; guideTitle: string; secNear: string; secMajor: string; secRent: string; guideGo: string; guideTaxi: string; guideHere: string; guideNone: string; guideSet: string; guideFar: string;
  // ── 택시 ──
  cabRent: string;
  cities: Record<'bkk' | 'seoul' | 'hk' | 'paris' | 'nyc', string>;
}

export const X223: Record<Lang, T223> = {
  ko: {
    profStall: '판매가판', profStallMake: '판매가판 내놓기 (소지품에서)', profStallTake: '거두기',
    profOneOf: 'SNS · 링크 · 게임 상품 가운데 하나만 걸 수 있다.', profStallLock: '판매가판을 걸어 둔 동안은 SNS · 링크를 비워 둔다.',
    pickTitle: '팔 물건 — 소지품', pickNone: '소지품에 팔 수 있는 물건이 없다.', qty: '수량', qtyPh: '1~{max}', qtyBad: '수량은 1~{max} 사이로.', price: '개당 값', pricePh: '얼마에 팔까', go: '내놓기', total: '다 팔면 {n}',
    bubble: '🏷 {item} ×{q} · {p}', live: '판매가판을 걸었다. 머리 위 말풍선을 누르면 누구든 살 수 있다.', back: '판매가판을 거뒀다 — {item} ×{q}는 소지품으로.', backVault: '판매가판을 거뒀다 — {item} ×{q}는 보관 우리로 (다른 세계의 물건).',
    buyTitle: '{seller}의 판매가판', buyLeft: '남은 {q}개', buyBtn: '사기', buyQty: '몇 개 살까? (남은 {left}개 · 개당 {p})', buyOk: '{item} ×{q}를 샀다 — 소지품으로.', buyOkVault: '{item} ×{q}를 샀다 — 보관 우리로.', poor: '돈이 모자란다.', mine: '내 판매가판이다.', looking: '판매가판을 보는 중…', none: '그새 다 팔렸거나 거둬 갔다.',
    smsFrom: '판매가판', sold: '{buyer}님이 {item} ×{q}를 샀다. {n}을(를) 받았다. (남은 {left}개)', soldOut: '{item}이(가) 다 팔려 판매가판을 내렸다.',
    off: '장터가 아직 열리지 않았다 (준비 중).',
    err: { have: '이미 걸어 둔 것이 있다.', profile: 'SNS · 링크를 비워야 판매가판을 걸 수 있다.', self: '내 물건이다.', stock: '남은 수량은 {left}개다.', gone: '그새 다 팔렸거나 거둬 갔다.', login: '로그인해야 한다.', net: '연결이 불안하다. 잠시 뒤 다시.', bad: '값이나 수량이 맞지 않다.', dup: '이미 처리했다.', many: '답을 기다리는 의뢰는 세 건까지다.', busy: '이 가게에 쌓인 의뢰가 너무 많다.', owner: '내 가게가 아니다.', none: '찾을 수 없다.', off: '장터가 아직 열리지 않았다 (준비 중).' },
    mercSell: '판매를 맡긴다', mercSellNo: '건물 안 · 천국에선 판매를 맡길 수 없다.',
    mercSellHere: { gate: '팔 물건을 주세요. 여기 서서 — 아니, 앉아서 — 지키며 팔겠습니다.', ration: '흥, 장사라. 값만 정해 둬. 졸면서 팔아도 내가 너보다 잘 팔걸.', acubus: '맡겨 주세요. 주인님이 떠나 계셔도 이 자리에서 손님을 기다릴게요.' },
    unsafeField: '여긴 안전하지 않다. 들판에선 한 시간에 15%쯤 습격당한다 — 그러면 남은 물건의 반을 잃고 판매가 끝난다. 그래도 맡길까?',
    unsafeVillage: '마을이라도 결계가 풀리는 틈엔 안전을 장담 못 한다 (한 시간에 3%쯤 — 습격당하면 남은 물건의 반을 잃는다). 그래도 맡길까?',
    safeHere: '여긴 안전하다. 72시간 동안 팔고, 남은 건 우편으로 돌아온다.',
    mercGone: '권속이 곁에 없다.', selling: '{name}이(가) 그 자리에서 판다 — 내가 떠나 있어도. 말을 걸면 거둘 수 있다.', mercBusy: '{name}은(는) 지금 판매 중이다 — 그 자리로 가서 거둬야 부를 수 있다.',
    stallSub: '판매 중 · 꾸벅꾸벅', stallLook: '판매를 맡은 권속이다. 졸면서도 손님 발소리는 알아듣는 눈치다.',
    ownerOpts: ['판매를 그만두고 데려간다', '그대로 둔다'],
    ownerHi: { gate: ['아, 주인님. 아직 지키고 있습니다.', '손님이 몇 다녀갔습니다. 장부는 서버가 적고요.'], ration: ['뭐야, 벌써 데리러 왔어? 아직 다 못 팔았는데.', '졸긴 했어도 손님은 놓치지 않았어.'], acubus: ['오셨어요. 자리를 잘 지키고 있었어요.', '날개를 접고 기다렸어요. 데려가실 거예요?'] },
    buyerHi: { gate: ['…손님이십니까. 값은 말풍선에 적힌 그대로입니다.', '깨어 있습니다. 하나 드릴까요.', '주인님 물건입니다. 정직하게 팝니다.'], ration: ['음… 뭐야, 사러 왔어? 깎아 달라는 말은 하지 마.', '하암— 값은 적힌 대로. 졸리니까 빨리.', '살 거면 사고, 아니면 깨우지 마.'], acubus: ['어서 오세요. 천천히 보세요.', '주인님이 정한 값이에요. 좋은 물건이에요.', '깨어 있어요. 무엇을 드릴까요?'] },
    takeBack: { gate: '알겠습니다. 남은 물건을 챙겨 돌아가겠습니다.', ration: '드디어! 다리 저렸어.', acubus: '네, 남은 건 주인님께 돌려 드릴게요.' },
    mercSold: '{name}: {buyer}님이 {item} ×{q}를 샀어요. {n}을(를) 받았어요. (남은 {left}개)',
    mercEnd: { sold: '{name}: 다 팔았어요. 이제 곁으로 돌아갈게요.', field: '{name}이(가) 들판에서 습격당했다 — {item} {lost}개를 잃고 {back}개만 돌려받았다.', barrier: '결계가 풀린 틈에 {name}이(가) 습격당했다 — {item} {lost}개를 잃고 {back}개만 돌려받았다.', time: '{name}: 72시간이 지나 판매를 끝냈어요. 남은 {back}개는 돌려 드릴게요.' },
    consBtn: '판매를 의뢰한다', consTitle: '판매 의뢰 — {shop}', fee: '수수료 (판 값의 %)', feeNote: '가게 몫 {fee}% · 내 몫 {mine}%', consNote: '주인이 수락하면 이 가게가 진열해 대신 판다 (가게의 진열 한도 일곱 줄까지). 팔리면 수수료를 뺀 값이 내게. 사흘 안에 답이 없으면 물건은 보관 우리로 돌아온다.', consSent: '의뢰를 넣었다 — 주인에게 문자가 갔다.', consNeedStaff: '직원이 없는 가게엔 의뢰할 수 없다.',
    smsCons: '판매 의뢰: {from}님이 {item} ×{q} (개당 {p}) · 수수료 {fee}%로 맡기고 싶어 합니다. ({shop})', smsConsBtn: '판매 의뢰 보기', inboxTitle: '판매 의뢰', inboxNone: '들어온 의뢰가 없다.', accept: '수락', decline: '거절', accepted: '수락했다 — 진열에 올렸다.', declined: '거절했다 — 물건은 돌려보냈다.', mineTitle: '내가 맡긴 것', mineAsk: '답을 기다리는 중', mineOn: '진열 중', withdraw: '거두기', withdrawn: '의뢰를 거뒀다 — 물건은 소지품으로.',
    consOk: '{shop}이(가) {item} ×{q} 판매 의뢰를 수락했다. 팔리면 수수료 {fee}%를 뺀 값이 들어온다.',
    consNo: { no: '{shop}이(가) {item} 판매 의뢰를 거절했다. 물건은 보관 우리로 돌아왔다.', time: '사흘 동안 답이 없어 {item} 판매 의뢰를 거뒀다. 물건은 보관 우리로.', off: '{shop}이(가) 맡긴 {item}을(를) 진열에서 내렸다. 남은 것은 보관 우리로.' },
    consSale: '{shop}에 맡긴 {item} ×{q}가 팔렸다. 수수료 {fee}%를 떼고 {n}을(를) 받았다.', consSaleOwner: '{shop}: 맡아 둔 {item} ×{q}가 팔려 수수료 {n}을(를) 받았다.', consTag: '맡은 상품 · {name}',
    guideAsk: '이 도시를 안내받는다', guideTitle: '{city} — 미스 황의 안내', secNear: '이 근처 (걸어서)', secMajor: '주요 시설', secRent: '계약된 상가', guideGo: '길 안내', guideTaxi: '택시로', guideHere: '우주새', guideNone: '알려 줄 곳이 아직 없다.', guideSet: '{name} 쪽으로 화살표를 띄워 둘게요. 나가면 보여요.', guideFar: '다른 동네라 택시가 빨라요',
    cabRent: '상가',
    cities: { bkk: '방콕', seoul: '서울', hk: '홍콩', paris: '파리', nyc: '뉴욕' },
  },
  th: {
    profStall: 'แผงขายของ', profStallMake: 'ตั้งแผงขายของ (จากกระเป๋า)', profStallTake: 'เก็บแผง',
    profOneOf: 'ใส่ได้อย่างเดียว: SNS · ลิงก์ · สินค้าในเกม', profStallLock: 'ระหว่างตั้งแผง ช่อง SNS · ลิงก์ต้องว่าง',
    pickTitle: 'ของที่จะขาย — กระเป๋า', pickNone: 'ไม่มีของที่ขายได้ในกระเป๋า', qty: 'จำนวน', qtyPh: '1~{max}', qtyBad: 'จำนวนต้องอยู่ระหว่าง 1~{max}', price: 'ราคาต่อชิ้น', pricePh: 'จะขายเท่าไร', go: 'ตั้งขาย', total: 'ขายหมดได้ {n}',
    bubble: '🏷 {item} ×{q} · {p}', live: 'ตั้งแผงแล้ว ใครแตะลูกโป่งเหนือหัวก็ซื้อได้', back: 'เก็บแผงแล้ว — {item} ×{q} กลับเข้ากระเป๋า', backVault: 'เก็บแผงแล้ว — {item} ×{q} ไปที่กรงเก็บของ (ของอีกโลก)',
    buyTitle: 'แผงของ {seller}', buyLeft: 'เหลือ {q} ชิ้น', buyBtn: 'ซื้อ', buyQty: 'ซื้อกี่ชิ้น? (เหลือ {left} · ชิ้นละ {p})', buyOk: 'ซื้อ {item} ×{q} แล้ว — เข้ากระเป๋า', buyOkVault: 'ซื้อ {item} ×{q} แล้ว — ไปที่กรงเก็บของ', poor: 'เงินไม่พอ', mine: 'แผงของฉันเอง', looking: 'กำลังดูแผง…', none: 'ขายหมดหรือเก็บไปแล้ว',
    smsFrom: 'แผงขายของ', sold: '{buyer} ซื้อ {item} ×{q} ได้รับ {n} (เหลือ {left})', soldOut: '{item} ขายหมด เก็บแผงแล้ว',
    off: 'ตลาดยังไม่เปิด (กำลังเตรียม)',
    err: { have: 'ตั้งไว้อยู่แล้ว', profile: 'ต้องลบ SNS · ลิงก์ก่อนตั้งแผง', self: 'ของฉันเอง', stock: 'เหลือ {left} ชิ้น', gone: 'ขายหมดหรือเก็บไปแล้ว', login: 'ต้องเข้าสู่ระบบ', net: 'การเชื่อมต่อไม่ดี ลองใหม่', bad: 'ราคาหรือจำนวนไม่ถูกต้อง', dup: 'ทำไปแล้ว', many: 'ฝากขายที่รอคำตอบได้ไม่เกินสาม', busy: 'ร้านนี้มีคำขอฝากขายค้างมากเกินไป', owner: 'ไม่ใช่ร้านของฉัน', none: 'หาไม่เจอ', off: 'ตลาดยังไม่เปิด (กำลังเตรียม)' },
    mercSell: 'ฝากให้ขาย', mercSellNo: 'ฝากขายในอาคารหรือบนสวรรค์ไม่ได้',
    mercSellHere: { gate: 'ส่งของมาเถิด ข้าจะเฝ้าและขายตรงนี้', ration: 'หึ ค้าขายรึ ตั้งราคามาก็พอ หลับไปขายไปก็ขายเก่งกว่าเจ้า', acubus: 'ฝากไว้เถอะค่ะ แม้นายจะไม่อยู่ ข้าจะรอลูกค้าที่นี่' },
    unsafeField: 'ที่นี่ไม่ปลอดภัย ในทุ่งมีโอกาสโดนโจมตีราว 15% ต่อชั่วโมง — เสียของที่เหลือครึ่งหนึ่งและการขายจบลง ยังจะฝากไหม?',
    unsafeVillage: 'แม้เป็นหมู่บ้าน ช่วงที่ม่านเวทพังก็รับประกันไม่ได้ (ราว 3% ต่อชั่วโมง — โดนโจมตีจะเสียของครึ่งหนึ่ง) ยังจะฝากไหม?',
    safeHere: 'ที่นี่ปลอดภัย ขายได้ 72 ชั่วโมง ของที่เหลือส่งคืนทางไปรษณีย์',
    mercGone: 'ไม่มีบริวารอยู่ข้างกาย', selling: '{name} ขายอยู่ตรงนั้น — แม้ฉันจะไม่อยู่ คุยด้วยเพื่อเก็บแผงได้', mercBusy: '{name} กำลังขายอยู่ — ต้องไปเก็บแผงก่อนจึงจะเรียกได้',
    stallSub: 'กำลังขาย · สัปหงก', stallLook: 'บริวารที่รับฝากขาย หลับอยู่แต่ได้ยินเสียงฝีเท้าลูกค้า',
    ownerOpts: ['เลิกขายแล้วพากลับ', 'ปล่อยไว้'],
    ownerHi: { gate: ['อ้อ นายท่าน ข้ายังเฝ้าอยู่', 'มีลูกค้าแวะมาหลายคน บัญชีเซิร์ฟเวอร์จดไว้'], ration: ['อะไร มารับแล้วเหรอ ยังขายไม่หมดเลย', 'ถึงจะสัปหงกแต่ก็ไม่พลาดลูกค้าหรอก'], acubus: ['มาแล้วหรือคะ ข้าเฝ้าที่นี่อย่างดี', 'หุบปีกรออยู่ค่ะ จะพากลับไหมคะ'] },
    buyerHi: { gate: ['…ลูกค้าหรือ ราคาตามที่เขียนในลูกโป่ง', 'ตื่นอยู่ เอาสักชิ้นไหม', 'ของนายท่าน ขายอย่างซื่อตรง'], ration: ['อืม… มาซื้อรึ อย่ามาต่อราคานะ', 'หาว— ราคาตามที่เขียน ง่วงแล้ว เร็วๆ', 'จะซื้อก็ซื้อ ไม่ก็อย่าปลุก'], acubus: ['ยินดีต้อนรับค่ะ ดูช้าๆ ได้', 'ราคาที่นายตั้งไว้ค่ะ ของดีนะคะ', 'ตื่นอยู่ค่ะ จะรับอะไรดี'] },
    takeBack: { gate: 'รับทราบ จะเก็บของที่เหลือกลับไป', ration: 'ในที่สุด! ขาชาหมดแล้ว', acubus: 'ค่ะ ของที่เหลือจะคืนให้นายท่าน' },
    mercSold: '{name}: {buyer} ซื้อ {item} ×{q} ได้รับ {n} (เหลือ {left})',
    mercEnd: { sold: '{name}: ขายหมดแล้ว จะกลับไปข้างกาย', field: '{name} โดนโจมตีในทุ่ง — เสีย {item} {lost} ชิ้น ได้คืน {back} ชิ้น', barrier: '{name} โดนโจมตีตอนม่านเวทพัง — เสีย {item} {lost} ชิ้น ได้คืน {back} ชิ้น', time: '{name}: ครบ 72 ชั่วโมง เลิกขายแล้ว ของที่เหลือ {back} ชิ้นจะคืนให้' },
    consBtn: 'ขอฝากขาย', consTitle: 'ฝากขาย — {shop}', fee: 'ค่าธรรมเนียม (% ของราคาขาย)', feeNote: 'ส่วนร้าน {fee}% · ส่วนฉัน {mine}%', consNote: 'ถ้าเจ้าของรับ ร้านนี้จะวางขายแทน (ไม่เกินเจ็ดแถวของร้าน) ขายได้แล้วรับเงินหักค่าธรรมเนียม ไม่ตอบภายในสามวัน ของกลับกรงเก็บของ', consSent: 'ส่งคำขอแล้ว — ส่งข้อความถึงเจ้าของแล้ว', consNeedStaff: 'ร้านที่ไม่มีพนักงานฝากขายไม่ได้',
    smsCons: 'ฝากขาย: {from} อยากฝาก {item} ×{q} (ชิ้นละ {p}) · ค่าธรรมเนียม {fee}% ({shop})', smsConsBtn: 'ดูคำขอฝากขาย', inboxTitle: 'คำขอฝากขาย', inboxNone: 'ไม่มีคำขอ', accept: 'รับ', decline: 'ปฏิเสธ', accepted: 'รับแล้ว — วางขายแล้ว', declined: 'ปฏิเสธแล้ว — ส่งของคืน', mineTitle: 'ที่ฉันฝากไว้', mineAsk: 'รอคำตอบ', mineOn: 'วางขายอยู่', withdraw: 'ถอน', withdrawn: 'ถอนคำขอแล้ว — ของกลับเข้ากระเป๋า',
    consOk: '{shop} รับฝากขาย {item} ×{q} แล้ว ขายได้จะได้รับเงินหักค่าธรรมเนียม {fee}%',
    consNo: { no: '{shop} ปฏิเสธการฝากขาย {item} ของกลับกรงเก็บของแล้ว', time: 'ไม่มีคำตอบสามวัน ถอนคำขอ {item} ของไปกรงเก็บของ', off: '{shop} เอา {item} ที่ฝากออกจากชั้นแล้ว ที่เหลือไปกรงเก็บของ' },
    consSale: '{item} ×{q} ที่ฝากไว้ที่ {shop} ขายได้ หักค่าธรรมเนียม {fee}% ได้รับ {n}', consSaleOwner: '{shop}: {item} ×{q} ที่รับฝากขายได้ ได้ค่าธรรมเนียม {n}', consTag: 'สินค้าฝากขาย · {name}',
    guideAsk: 'ขอให้แนะนำเมืองนี้', guideTitle: '{city} — คำแนะนำของมิสฮวัง', secNear: 'ใกล้ๆ (เดินไป)', secMajor: 'สถานที่สำคัญ', secRent: 'ร้านที่เช่าแล้ว', guideGo: 'นำทาง', guideTaxi: 'นั่งแท็กซี่', guideHere: 'อูจูแซ', guideNone: 'ยังไม่มีที่จะแนะนำ', guideSet: 'จะขึ้นลูกศรชี้ไปทาง {name} ให้ ออกไปจะเห็น', guideFar: 'อยู่คนละย่าน นั่งแท็กซี่เร็วกว่า',
    cabRent: 'ร้านเช่า',
    cities: { bkk: 'กรุงเทพฯ', seoul: 'โซล', hk: 'ฮ่องกง', paris: 'ปารีส', nyc: 'นิวยอร์ก' },
  },
  en: {
    profStall: 'Sale board', profStallMake: 'Put up a sale board (from your bag)', profStallTake: 'Take down',
    profOneOf: 'Only one of social · link · game item can be shown.', profStallLock: 'While the sale board is up, social and link stay empty.',
    pickTitle: 'Item to sell — bag', pickNone: 'Nothing in your bag can be sold.', qty: 'Quantity', qtyPh: '1–{max}', qtyBad: 'Quantity must be 1–{max}.', price: 'Price each', pricePh: 'How much', go: 'Put up', total: 'Sell out for {n}',
    bubble: '🏷 {item} ×{q} · {p}', live: 'Sale board is up. Anyone who taps the bubble over your head can buy.', back: 'Sale board taken down — {item} ×{q} back in your bag.', backVault: 'Sale board taken down — {item} ×{q} went to the storage cage (other-world item).',
    buyTitle: "{seller}'s sale board", buyLeft: '{q} left', buyBtn: 'Buy', buyQty: 'How many? ({left} left · {p} each)', buyOk: 'Bought {item} ×{q} — in your bag.', buyOkVault: 'Bought {item} ×{q} — in the storage cage.', poor: 'Not enough money.', mine: 'This is your own board.', looking: 'Looking at the board…', none: 'Sold out or taken down.',
    smsFrom: 'Sale board', sold: '{buyer} bought {item} ×{q}. You got {n}. ({left} left)', soldOut: '{item} sold out — board taken down.',
    off: 'The market is not open yet (coming soon).',
    err: { have: 'You already have one up.', profile: 'Clear social and link to put up a sale board.', self: 'That is your own.', stock: 'Only {left} left.', gone: 'Sold out or taken down.', login: 'You need to log in.', net: 'Connection is shaky. Try again.', bad: 'Price or quantity is off.', dup: 'Already done.', many: 'Three pending consignments at most.', busy: 'This shop has too many pending requests.', owner: 'Not your shop.', none: 'Not found.', off: 'The market is not open yet (coming soon).' },
    mercSell: 'Let them sell for you', mercSellNo: 'You cannot leave them selling inside a building or in Heaven.',
    mercSellHere: { gate: 'Give me the goods. I will guard and sell them right here.', ration: 'Hmph, trade. Just set the price. I sell better asleep than you do awake.', acubus: 'Leave it with me. Even while you are away, I will wait for customers here.' },
    unsafeField: 'This spot is not safe. In the fields there is about a 15% chance an hour of an attack — half the goods lost and the sale ends. Leave them anyway?',
    unsafeVillage: 'Even a village is not guaranteed when the barrier breaks (about 3% an hour — an attack costs half the goods). Leave them anyway?',
    safeHere: 'This spot is safe. They sell for 72 hours; leftovers come back by mail.',
    mercGone: 'Your familiar is not with you.', selling: '{name} is selling right there — even while you are away. Talk to them to take it back.', mercBusy: '{name} is busy selling — go take the stall down to call them.',
    stallSub: 'Selling · nodding off', stallLook: 'A familiar minding a stall. Asleep, yet somehow alert to footsteps.',
    ownerOpts: ['Stop selling and take them back', 'Leave them be'],
    ownerHi: { gate: ['Ah, master. Still on watch.', 'A few customers came by. The server keeps the ledger.'], ration: ['What, here already? I have not sold it all.', 'I dozed, but I did not miss a customer.'], acubus: ['You came. I kept the spot well.', 'I waited with my wings folded. Taking me back?'] },
    buyerHi: { gate: ['…A customer? The price is as written.', 'I am awake. One for you?', 'My master\'s goods. Sold honestly.'], ration: ['Mm… buying? Do not haggle.', 'Yawn— price as written. Quickly, I am sleepy.', 'Buy or let me sleep.'], acubus: ['Welcome. Take your time.', 'My master set the price. Good goods.', 'I am awake. What can I get you?'] },
    takeBack: { gate: 'Understood. I will pack the rest and come back.', ration: 'Finally! My legs went numb.', acubus: 'Yes, I will return what is left to you.' },
    mercSold: '{name}: {buyer} bought {item} ×{q}. Got {n}. ({left} left)',
    mercEnd: { sold: '{name}: Sold out. Coming back to your side.', field: '{name} was attacked in the fields — lost {lost} {item}, {back} returned.', barrier: '{name} was attacked when the barrier broke — lost {lost} {item}, {back} returned.', time: '{name}: 72 hours are up. Returning the {back} left.' },
    consBtn: 'Ask them to sell for me', consTitle: 'Consign — {shop}', fee: 'Commission (% of sale)', feeNote: 'Shop {fee}% · You {mine}%', consNote: 'If the owner accepts, this shop lists and sells it for you (within its seven display rows). When it sells, you get the price minus commission. No answer in three days and the goods return to your storage cage.', consSent: 'Request sent — the owner got a text.', consNeedStaff: 'Shops without staff cannot take consignments.',
    smsCons: 'Consignment: {from} wants to leave {item} ×{q} ({p} each) · {fee}% commission. ({shop})', smsConsBtn: 'View consignments', inboxTitle: 'Consignments', inboxNone: 'No requests.', accept: 'Accept', decline: 'Decline', accepted: 'Accepted — listed.', declined: 'Declined — goods sent back.', mineTitle: 'My consignments', mineAsk: 'Waiting', mineOn: 'Listed', withdraw: 'Withdraw', withdrawn: 'Request withdrawn — goods back in your bag.',
    consOk: '{shop} accepted your {item} ×{q}. When it sells you get the price minus {fee}%.',
    consNo: { no: '{shop} declined your {item}. The goods are back in your storage cage.', time: 'No answer in three days — {item} request withdrawn, goods to your storage cage.', off: '{shop} took your {item} off display. What was left went to your storage cage.' },
    consSale: 'Your {item} ×{q} sold at {shop}. After {fee}% commission you got {n}.', consSaleOwner: '{shop}: consigned {item} ×{q} sold — {n} commission.', consTag: 'Consigned · {name}',
    guideAsk: 'Ask her to show you the city', guideTitle: "{city} — Miss Hwang's guide", secNear: 'Nearby (on foot)', secMajor: 'Major places', secRent: 'Leased shops', guideGo: 'Guide me', guideTaxi: 'By taxi', guideHere: 'Ujusae', guideNone: 'Nothing to show yet.', guideSet: 'I will put an arrow toward {name}. You will see it outside.', guideFar: 'Another district — a taxi is faster',
    cabRent: 'Shop',
    cities: { bkk: 'Bangkok', seoul: 'Seoul', hk: 'Hong Kong', paris: 'Paris', nyc: 'New York' },
  },
};
