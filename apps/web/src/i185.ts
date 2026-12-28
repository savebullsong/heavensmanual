/**
 * 185차: 권속 부르기 제한(싸우는 중 · 30초) · 깃털 상품 설명 · 클라비스 직접 입력
 */
import type { Lang } from './i18n.ts';

export interface T185 {
  /** 싸우는 중에는 권속을 부를 수 없다 */
  callFight: string; callFamFight: string;
  /** 다른 권속은 앞 권속을 부른 지 30초 뒤 */
  callWait: string;
  /** 깃털 상품을 고르면 가게 주인이 설명한다 [현실 미스 황 · 지옥 황혼] */
  fgTalk: Record<'feather' | 'lift' | 'exo' | 'gate' | 'ration' | 'acubus' | 'magwi' | 'rebirth' | 'miracle' | 'immig' | 'code', [string, string]>;
  /** 클라비스 직접 입력 */
  clavisCustom: string; clavisAsk: string; clavisMax: string; clavisBad: string; clavisOk: string;
}

export const X185: Record<Lang, T185> = {
  ko: {
    callFight: '싸우는 중에는 권속을 부를 수 없다.',
    callFamFight: '{name}이(가) 싸우는 중이라 다른 권속을 부를 수 없다.',
    callWait: '다른 권속은 {s}초 뒤에 부를 수 있다.',
    fgTalk: { // 231차: 더 부드럽고 자연스럽게 · 황혼도 늘 쓰던 말씨(~요)로 · 권속 힘은 217차대로 '거의 같은 힘'
      feather: ['우주새 깃털이에요. 이 선반의 깃털 상품은 모두 깃털로만 값을 받아요. 사시면 우주새 장부에 바로 적어 둘게요.', '우주새 깃털이에요. 여기 깃털 상품은 노전 말고 이걸로만 셈해요. 장부는 위에서나 아래서나 하나라, 한 번 적어 두면 어디서든 그대로예요.'],
      lift: ['지옥에서 쓰시면 관리자 엘리베이터가 곁으로 내려와요. 한 번 가 보신 층이라면 어디든 데려다줘요. 한 장에 한 번, 열 장씩 묶어서 드려요.', '지옥에서 쓰면 관리자 엘리베이터가 바로 곁에 내려앉아요. 가 본 층이면 어디든 가요. 한 장에 한 번, 열 장씩 묶어 팔아요. 계단보다는 덜 무섭죠.'],
      gate: ['관문 서큐버스예요. 지옥에서만 부를 수 있고, 계약은 30일이에요. 긴 창을 들고 곁에서 함께 싸워 줘요. 힘은 손님과 거의 같고, 체력은 계약마다 조금씩 달라도 늘 손님보다 넉넉해요.', '관문 서큐버스예요. 관문을 지키던 긴 창을 아직 못 놓았죠. 지옥에서만 부를 수 있고, 30일 계약이에요. 당신과 거의 같은 힘으로 곁을 지켜요.'],
      ration: ['배급 서큐버스예요. 지옥에서만 부를 수 있고, 계약은 30일이에요. 채찍을 쓰는데, 곁에서 손님과 거의 같은 힘으로 싸워 줘요. 체력은 계약마다 조금씩 달라요.', '배급 서큐버스예요. 배급 줄을 채찍 하나로 세우던 아이죠. 지옥에서만, 30일 계약이에요. 당신과 거의 같은 힘으로 곁에서 싸워요.'],
      acubus: ['아큐버스예요. 천국에서 지옥으로 넘겨진 아이라 조금 조용해요. 지옥에서만 부를 수 있고, 계약은 30일이에요. 장검을 들고 손님과 거의 같은 힘으로 곁에서 싸워 줘요.', '아큐버스예요. 위에서 거래로 넘어온 아이예요. 머리 위 고리는 아직 안 꺼졌고요. 지옥에서만, 30일 계약이에요. 장검을 들고 당신과 거의 같은 힘으로 싸워요.'],
      magwi: ['마귀예요. 천궁대에서 밀려난 궁수 천사예요. 지옥에서만 부를 수 있고, 계약은 30일이에요. 조금 떨어진 자리에서 활을 쏘는데, 공격과 방어는 손님과 같아요. 화살은 손님 가방 것을 같이 써요. 비싼 화살부터요.', '마귀예요. 천궁대 시험에 세 번 떨어진 궁수 천사죠. 지옥에서만, 30일 계약이에요. 떨어져서 쏘고, 공격과 방어는 당신과 같아요. 화살은 당신 가방에서 꺼내 써요. 비싼 것부터요. 적이 붙으면 물러서면서 쏘고요.'],
      rebirth: ['즉시 환생권이에요. 천국이나 지옥에서 환생 로비를 거치지 않고, 그 자리에서 바로 다시 태어나실 수 있어요.', '즉시 환생권이에요. 환생 로비 줄은 길어요. 이걸 쓰면 그 줄을 건너뛰고 곧장 다시 태어나요. 천국에서도 지옥에서도요.'],
      miracle: ['부활의 기적이에요. 쓰러진 다른 분이나 권속, 인형, 길들인 짐승을 곁에서 다시 일으켜 드려요. 자기 자신에게는 쓸 수 없어요. 현실과 지옥에서 쓰실 수 있어요.', '부활의 기적이에요. 쓰러진 동료나 권속, 인형, 길들인 짐승을 곁에서 일으켜요. 자기 자신한테는 안 돼요. 그건 기적이 아니라 욕심이거든요. 현실이랑 지옥에서 써요.'],
      exo: ['테카 외골격이에요. 천국 쪽에서 들여온 강화 프레임인데, 등에 붙이면 들 수 있는 무게가 50kg 늘어요. 이승이든 아래든 위든 어디서나요. 30일 쓰시고, 늘리실 땐 가방에서 하시면 돼요. 입고 계실 때 또 사시면 30일권이 가방에 들어가요 — 선물하셔도, 파셔도 돼요.', '테카 외골격이에요. 위에서 내려온 물건이라 여기선 귀해요. 등에 매면 짐을 50kg 더 지실 수 있어요 — 이 아래에서도, 올라가서도요. 30일짜리고, 연장은 가방에서 해요. 입고 있을 때 또 사면 30일권으로 가방에 들어가요 — 남한테 줘도, 팔아도 되고요.'],
      immig: ['이민 패스트 트랙이에요. 몇 장 사 두셨다가 가방에서 쓰시면 돼요. 쓰실 때 옮겨 갈 도시와 국적, 가져가실 예금을 고르시면, 예금은 수수료 없이 옮겨 드리고 공항에서는 전용 심사대로 바로 나가실 수 있어요. 참, 국적이 어디든 어느 도시에서나 사실 수 있어요. 국적은 일당과 이자, 입국 수수료에만 영향을 줘요.', '이민 패스트 트랙이에요. 몇 장 사 두고 가방에서 쓰면 돼요. 쓸 때 갈 도시랑 국적, 들고 갈 예금을 고르고요. 예금은 수수료 없이 옮겨 주고, 공항에선 전용 심사대로 바로 빠져나가요. 국적이 어디든 어느 도시에서나 살 수 있어요.'],
      code: ['윤회 시스템 접근 코드예요. 어디서 흘러나온 번호인지는 저도 몰라요. 가방에서 쓰시면 위조해 두신 줄이 전부 지워지고, 지워진 만큼 처음부터 다시 고르실 수 있어요. 번호는 한 번 쓰면 타 버려요.', '지옥 서류함을 딱 한 번 여는 번호예요. 고쳐 쓴 줄을 전부 지우고 처음부터 다시 고르세요. 누가 물으면 어디서 샀는지는 잊어버리시고요. 저도 잊을 거예요.'],
    },
    clavisCustom: '감옥문 열쇠 · 개수 직접 입력', clavisAsk: '열쇠 몇 개를 살까. (1 ~ {max}개)', clavisMax: '최대 {max}개', clavisBad: '1개에서 {max}개 사이로 적어야 한다.', clavisOk: '사기',
  },
  th: {
    callFight: 'เรียกบริวารระหว่างการต่อสู้ไม่ได้',
    callFamFight: '{name} กำลังต่อสู้อยู่ จึงเรียกบริวารตนอื่นไม่ได้',
    callWait: 'เรียกบริวารตนอื่นได้อีกใน {s} วินาที',
    fgTalk: { // 231차: 더 부드럽고 자연스럽게 · 황혼도 늘 쓰던 말씨(~요)로 · 권속 힘은 217차대로 '거의 같은 힘'
      feather: ['นี่คือขนนกจักรวาลค่ะ สินค้าขนนกบนชั้นนี้รับเฉพาะขนนกเท่านั้น ซื้อแล้วจะจดลงสมุดบัญชีของนกจักรวาลให้ทันทีนะคะ', 'ขนนกจักรวาลค่ะ สินค้าขนนกที่นี่ไม่รับโอบอล รับแค่ขนนก สมุดบัญชีมีเล่มเดียวทั้งข้างบนและข้างล่าง จดไว้แล้วก็อยู่อย่างนั้นทุกที่ค่ะ'],
      lift: ['ใช้ในนรกแล้วลิฟต์ของผู้คุมจะลงมาข้าง ๆ เลยค่ะ ชั้นไหนที่เคยไปแล้วก็ไปได้หมด ใบละหนึ่งเที่ยว ขายเป็นชุดละสิบใบนะคะ', 'ใช้ในนรกแล้วลิฟต์ผู้คุมจะลงมาข้างตัวค่ะ ชั้นไหนที่เคยไปก็ไปได้ ใบละเที่ยว ชุดละสิบใบ น่ากลัวน้อยกว่าบันไดเยอะค่ะ'],
      gate: ['ซัคคิวบัสประตูด่านค่ะ เรียกได้เฉพาะในนรก สัญญา 30 วัน ถือหอกยาวสู้อยู่ข้าง ๆ ด้วยพลังพอ ๆ กับคุณ พลังชีวิตต่างกันไปตามแต่ละสัญญา แต่มากกว่าคุณเสมอค่ะ', 'ซัคคิวบัสประตูด่านค่ะ ยังไม่ยอมวางหอกยาวที่เคยใช้เฝ้าด่าน เรียกได้แค่ในนรก สัญญา 30 วัน คอยคุ้มกันข้างตัวด้วยพลังพอ ๆ กับคุณค่ะ'],
      ration: ['ซัคคิวบัสแจกปันส่วนค่ะ เรียกได้เฉพาะในนรก สัญญา 30 วัน ใช้แส้ สู้อยู่ข้าง ๆ ด้วยพลังพอ ๆ กับคุณ พลังชีวิตต่างกันไปตามแต่ละสัญญาค่ะ', 'ซัคคิวบัสแจกปันส่วนค่ะ คนที่เคยจัดแถวรับปันส่วนด้วยแส้เส้นเดียว เรียกได้แค่ในนรก สัญญา 30 วัน สู้ข้างตัวด้วยพลังพอ ๆ กับคุณค่ะ'],
      acubus: ['แอคคิวบัสค่ะ ถูกส่งตัวจากสวรรค์ลงมานรก เลยเงียบ ๆ ไปหน่อย เรียกได้เฉพาะในนรก สัญญา 30 วัน ถือดาบยาวสู้อยู่ข้าง ๆ ด้วยพลังพอ ๆ กับคุณค่ะ', 'แอคคิวบัสค่ะ ถูกแลกตัวลงมาจากข้างบน วงแหวนบนหัวยังไม่ดับเลย เรียกได้แค่ในนรก สัญญา 30 วัน ถือดาบยาวสู้ด้วยพลังพอ ๆ กับคุณค่ะ'],
      magwi: ['มากวีค่ะ เทวดานักธนูที่ถูกเขี่ยออกจากกองธนูสวรรค์ เรียกได้เฉพาะในนรก สัญญา 30 วัน ยิงธนูจากระยะห่าง พลังโจมตีและป้องกันเท่ากับคุณ ใช้ลูกธนูในกระเป๋าของคุณร่วมกัน เริ่มจากลูกที่แพงที่สุดค่ะ', 'มากวีค่ะ เทวดานักธนูที่สอบกองธนูสวรรค์ตกสามครั้ง เรียกได้แค่ในนรก สัญญา 30 วัน ยิงจากระยะไกล พลังโจมตีและป้องกันเท่ากับคุณ หยิบลูกธนูจากกระเป๋าคุณ แพงก่อน ศัตรูเข้าประชิดก็ถอยไปยิงไปค่ะ'],
      rebirth: ['บัตรเกิดใหม่ทันทีค่ะ อยู่สวรรค์หรือนรกก็เกิดใหม่ได้ตรงนั้นเลย ไม่ต้องผ่านล็อบบี้เกิดใหม่นะคะ', 'บัตรเกิดใหม่ทันทีค่ะ คิวที่ล็อบบี้เกิดใหม่ยาวมาก ใช้ใบนี้แล้วข้ามคิวไปเกิดใหม่ได้เลย ทั้งในสวรรค์และในนรกค่ะ'],
      miracle: ['ปาฏิหาริย์คืนชีพค่ะ ปลุกคนอื่น บริวาร หุ่นเชิด หรือสัตว์ที่เลี้ยงไว้ที่ล้มอยู่ให้ลุกขึ้นอยู่ข้าง ๆ ใช้กับตัวเองไม่ได้ ใช้ได้ในโลกจริงและนรกค่ะ', 'ปาฏิหาริย์คืนชีพค่ะ ปลุกเพื่อน บริวาร หุ่นเชิด หรือสัตว์ที่เลี้ยงไว้ที่ล้มอยู่ให้ลุกขึ้นข้าง ๆ ใช้กับตัวเองไม่ได้ เพราะแบบนั้นไม่ใช่ปาฏิหาริย์ แต่เป็นความโลภค่ะ ใช้ได้ในโลกจริงกับนรก'],
      exo: ['โครงเสริมเทกาค่ะ เป็นโครงเสริมจากฝั่งสวรรค์ ติดไว้ที่หลังแล้วแบกของได้เพิ่ม 50kg ใช้ได้ทุกที่ ทั้งโลกนี้ ข้างล่าง และข้างบนเลยค่ะ ใช้ได้ 30 วัน จะต่ออายุก็ทำในกระเป๋าได้ค่ะ ถ้าสวมอยู่แล้วซื้ออีก จะได้บัตร 30 วันใส่กระเป๋า เอาไปให้หรือขายก็ได้ค่ะ', 'โครงเสริมเทกาค่ะ ของที่ลงมาจากข้างบน ที่นี่หายากนะคะ ติดหลังแล้วแบกเพิ่มได้ 50kg ทั้งข้างล่างนี่และตอนขึ้นไป ใบละ 30 วัน ต่ออายุในกระเป๋านะคะ ถ้าสวมอยู่แล้วซื้ออีก จะเป็นบัตร 30 วันในกระเป๋า ให้หรือขายต่อได้ค่ะ'],
      immig: ['ฟาสต์แทร็กย้ายถิ่นค่ะ ซื้อเก็บไว้หลายใบแล้วใช้จากกระเป๋าได้เลย ตอนใช้ให้เลือกเมืองที่จะย้ายไป สัญชาติ และเงินฝากที่จะนำไปด้วย เงินฝากโอนให้โดยไม่เสียค่าธรรมเนียม แล้วที่สนามบินก็ออกทางช่องตรวจพิเศษได้ทันที อ้อ ถือสัญชาติไหนก็อยู่เมืองไหนก็ได้นะคะ สัญชาติมีผลแค่กับค่าแรงรายวัน ดอกเบี้ย และค่าธรรมเนียมเข้าประเทศค่ะ', 'ฟาสต์แทร็กย้ายถิ่นค่ะ ซื้อเก็บไว้แล้วใช้จากกระเป๋า ตอนใช้ก็เลือกเมือง สัญชาติ และเงินฝากที่จะเอาไป เงินฝากโอนให้ไม่เสียค่าธรรมเนียม ที่สนามบินออกทางช่องตรวจพิเศษได้เลย ถือสัญชาติไหนก็อยู่เมืองไหนก็ได้ค่ะ'],
      code: ['รหัสเข้าถึงระบบเวียนว่ายค่ะ หลุดมาจากไหนฉันก็ไม่ทราบ ใช้จากกระเป๋าแล้วรายการที่ปลอมไว้จะถูกลบทั้งหมด แล้วเลือกใหม่ได้เท่าที่ลบไป ใช้ครั้งเดียวรหัสก็ไหม้หมดค่ะ', 'เลขที่เปิดตู้เอกสารนรกได้ครั้งเดียวค่ะ ลบบรรทัดที่แก้ไว้ให้หมดแล้วเลือกใหม่ตั้งแต่ต้น ใครถามว่าซื้อจากไหนก็ลืมไปซะ ฉันก็จะลืมเหมือนกัน'],
    },
    clavisCustom: 'กุญแจประตูคุก · ใส่จำนวนเอง', clavisAsk: 'จะซื้อกุญแจกี่ดอก (1 ~ {max} ดอก)', clavisMax: 'สูงสุด {max} ดอก', clavisBad: 'ต้องใส่ระหว่าง 1 ถึง {max} ดอก', clavisOk: 'ซื้อ',
  },
  en: {
    callFight: 'You can’t call a familiar in the middle of a fight.',
    callFamFight: '{name} is fighting — you can’t call another familiar now.',
    callWait: 'You can call another familiar in {s} s.',
    fgTalk: { // 231차: 더 부드럽고 자연스럽게 · 황혼도 늘 쓰던 말씨(~요)로 · 권속 힘은 217차대로 '거의 같은 힘'
      feather: ['This is a Cosmic Bird feather. Everything on the feather shelf is paid for in feathers only — I’ll write it into the Cosmic Bird’s ledger the moment you buy.', 'It’s a Cosmic Bird feather. We only take these for feather goods here, so you can’t pay in obols. We use the same ledger up there and down here. Once we enter something, it stays on the books wherever you go.'],
      lift: ['Use it in Hell and the warden’s elevator comes down right beside you. It’ll take you to any floor you’ve been to — one ride per pass, and they come in packs of ten.', 'Use it in Hell and the warden’s elevator settles in beside you. Any floor you’ve already seen, one ride a pass, ten to a pack. Less frightening than the stairs.'],
      gate: ['The Gate Succubus. She can only be called in Hell, on a 30-day contract. She fights at your side with a long spear, with nearly as much strength as you. Her HP varies a little with each contract, but it’s always more than yours.', 'The Gate Succubus. She still hasn’t let go of the long spear she used to guard the gate with. Hell only, a 30-day contract. She’ll stay close and fight with nearly as much strength as you.'],
      ration: ['The Ration Succubus. She can only be called in Hell, on a 30-day contract. She uses a whip and fights beside you, with nearly as much strength as you. Her HP varies a little with each contract.', 'The Ration Succubus. She used to keep the ration line straight with nothing but a whip. Hell only, a 30-day contract. She fights at your side with nearly as much strength as you.'],
      acubus: ['The Accubus. She was handed over from heaven to hell, so she’s a little quiet. She can only be called in Hell, on a 30-day contract, and fights beside you with a longsword, about as strong as you are.', 'This is the Accubus. She came down from up above as part of a deal. The halo over her head is still glowing. You can only call her in Hell, on a 30-day contract. She fights with a longsword and is almost as strong as you are.'],
      magwi: ['Magwi — an archer angel pushed out of the Sky Archers. She can only be called in Hell, on a 30-day contract. She shoots from a little way off with the same attack and defense as you, and shares the arrows in your bag — the expensive ones first.', 'Magwi. She’s an archer angel who failed the entrance exam for the Sky Archers three times. Hell only, 30 days. She shoots from a distance with your attack and defense, takes arrows from your bag — most expensive first — and backs away while shooting if anything gets close.'],
      rebirth: ['An instant rebirth pass. In heaven or in hell, you can be reborn right where you stand, without going through the rebirth lobby.', 'An instant rebirth pass. The line at the rebirth lobby is long. Use this and you skip it and go straight to your next life — from heaven or from hell.'],
      miracle: ['The Miracle of Resurrection. It raises someone else who has fallen — or a familiar, a puppet, a tamed beast — back up beside you. It can’t be used on yourself. It works in the real world and in Hell.', 'The Miracle of Resurrection. It lifts a fallen friend, familiar, puppet or tamed beast back to their feet beside you. Not on yourself — that wouldn’t be a miracle, just greed. The real world and Hell only.'],
      exo: ['It’s the Teka exoskeleton — a reinforced frame brought in from heaven’s side. Strap it to your back and you can carry 50kg more, up here, down below or above. It lasts 30 days — extend it from your bag. Buy another while you’re wearing one and a 30-day pass goes into your bag, to give or sell.', 'The Teka exoskeleton. It came down from above, so it’s rare here. Strap it on and you can bear 50kg more — down here and after you climb back up. Thirty days each; extend it in your bag. Buy again while you wear one and you get a 30-day pass in your bag — give it away or sell it.'],
      immig: ['The Immigration Fast Track. Buy a few and use them from your bag. When you do, choose the city, the nationality and the savings you’ll take along — the savings move with no fee, and at the airport you walk straight through the dedicated lane. Oh, and whatever your nationality, you can live in any city. Nationality only affects day wages, interest and entry fees.', 'The Immigration Fast Track. Buy some, use them from your bag. Pick the city, the nationality and the savings to bring — the savings move without a fee, and at the airport you slip through the dedicated lane. Any nationality can live in any city.'],
      code: ['A Samsara system access code. I couldn’t tell you where it leaked from. Use it from your bag and every line you forged is wiped, then you choose again from the start, as many as you had. The number burns up after one use.', 'This opens Hell’s filing cabinet exactly once. Wipe every line you’ve rewritten and choose again from the top. If anyone asks where you got it, you’ve forgotten. So have I.'],
    },
    clavisCustom: 'Prison-gate keys · enter amount', clavisAsk: 'How many keys? (1 – {max})', clavisMax: 'Max {max}', clavisBad: 'Enter between 1 and {max} keys.', clavisOk: 'Buy',
  },
};
