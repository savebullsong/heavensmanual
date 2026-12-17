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
  fgTalk: Record<'feather' | 'lift' | 'gate' | 'ration' | 'acubus' | 'magwi' | 'rebirth' | 'miracle' | 'immig', [string, string]>;
  /** 클라비스 직접 입력 */
  clavisCustom: string; clavisAsk: string; clavisMax: string; clavisBad: string; clavisOk: string;
}

export const X185: Record<Lang, T185> = {
  ko: {
    callFight: '싸우는 중에는 권속을 부를 수 없다.',
    callFamFight: '{name}이(가) 싸우는 중이라 다른 권속을 부를 수 없다.',
    callWait: '다른 권속은 {s}초 뒤에 부를 수 있다.',
    fgTalk: {
      feather: ['우주새 깃털이에요. 이 가게의 깃털 상품은 전부 이걸로 값을 치러요. 우주새의 장부에 그대로 적혀요.', '우주새 깃털. 여기 깃털 상품은 전부 이걸로만 셈해. 우주새 장부에 고스란히 적히지.'],
      lift: ['지옥에서 쓰면 관리자 엘리베이터가 곁에 내려앉아요. 가 본 층이면 어디로든, 한 장에 한 번이에요. 열 장 묶음이에요.', '지옥에서 쓰면 관리자 엘리베이터가 곁에 내려와. 가 본 층이면 어디든, 한 장에 한 번. 열 장 묶음이야.'],
      gate: ['관문 서큐버스예요. 지옥에서만 부를 수 있고 30일 계약이에요. 긴 창을 쥐고, 주인 힘의 7~8할로 곁에서 싸워요.', '관문 서큐버스. 지옥에서만 불러. 30일 계약이고, 긴 창을 쥐고 네 힘의 7~8할로 곁에서 싸워.'],
      ration: ['배급 서큐버스예요. 지옥에서만 부를 수 있고 30일 계약이에요. 채찍을 쓰고, 주인 힘의 7~8할로 곁에서 싸워요.', '배급 서큐버스. 지옥에서만 불러. 30일 계약이고, 채찍을 휘두르며 네 힘의 7~8할로 곁에서 싸워.'],
      magwi: ['마귀예요. 천궁대에서 밀려난 궁수 천사고요, 지옥에서만 부를 수 있고 30일 계약이에요. 활로 떨어져서 쏘고, 주인 공격 · 방어의 8할이에요. 화살은 가방 것을 같이 써요 — 비싼 것부터.', '마귀. 활 쏘는 천사. 지옥에서만, 30일. 멀리서 쏘고 네 힘의 8할. 화살은 네 가방 것 — 비싼 것부터 쓴다.'],
      acubus: ['아큐버스예요. 지옥에서만 부를 수 있고 30일 계약이에요. 장검을 들고, 주인 힘의 7~8할로 곁에서 싸워요.', '아큐버스. 지옥에서만 불러. 30일 계약이고, 장검을 들고 네 힘의 7~8할로 곁에서 싸워.'],
      rebirth: ['천국이나 지옥에서 환생 로비를 거치지 않고 곧바로 다시 태어나게 해 줘요.', '천국이든 지옥이든, 환생 로비 줄을 건너뛰고 곧장 다시 태어나.'],
      miracle: ['쓰러진 다른 분이나 권속 · 인형 · 길들인 짐승을 쓰는 분 곁에서 일으켜요. 자기 자신에게는 못 써요. 현실과 지옥에서요.', '쓰러진 남이나 권속 · 인형 · 길들인 짐승을 쓰는 네 곁에서 일으켜. 너 자신한텐 안 먹혀. 현실이랑 지옥에서만.'],
      immig: ['이민 패스트 트랙이에요. 몇 장 사 두셨다가 가방에서 쓰시면 돼요. 쓸 때 옮겨 갈 도시와 국적, 가져갈 예금을 고르시고요 — 예금은 수수료 없이 옮겨 드리고, 공항에선 전용 심사대로 바로 나가세요. 참, 국적이 어디든 어느 도시에서나 사실 수 있어요. 국적은 일당 · 이자 · 입국 수수료에만 붙어요.', '이민 패스트 트랙. 몇 장 사 두고 가방에서 써. 쓸 때 갈 도시 · 국적 · 들고 갈 예금을 골라. 예금은 수수료 없이 옮겨 주고, 공항에선 전용 심사대로 바로 빠져. 국적이 어디든 어느 도시에서든 살 수 있어.'],
    },
    clavisCustom: '감옥문 열쇠 · 개수 직접 입력', clavisAsk: '열쇠 몇 개를 살까. (1 ~ {max}개)', clavisMax: '최대 {max}개', clavisBad: '1개에서 {max}개 사이로 적어야 한다.', clavisOk: '사기',
  },
  th: {
    callFight: 'เรียกบริวารระหว่างการต่อสู้ไม่ได้',
    callFamFight: '{name} กำลังต่อสู้อยู่ จึงเรียกบริวารตนอื่นไม่ได้',
    callWait: 'เรียกบริวารตนอื่นได้อีกใน {s} วินาที',
    fgTalk: {
      feather: ['นี่คือขนนกจักรวาลค่ะ สินค้าขนนกในร้านนี้จ่ายด้วยสิ่งนี้ทั้งหมด และจะถูกจดลงในสมุดบัญชีของนกจักรวาลค่ะ', 'ขนนกจักรวาล สินค้าขนนกที่นี่คิดด้วยสิ่งนี้อย่างเดียว จดลงสมุดบัญชีนกจักรวาลครบทุกเส้น'],
      lift: ['ใช้ในนรกแล้วลิฟต์ของผู้คุมจะลงมาข้างตัวค่ะ ไปชั้นไหนก็ได้ที่เคยไป ใบละหนึ่งครั้ง ขายเป็นชุดสิบใบค่ะ', 'ใช้ในนรกแล้วลิฟต์ผู้คุมจะลงมาข้างตัว ชั้นไหนที่เคยไปก็ได้ ใบละครั้ง ชุดละสิบใบ'],
      gate: ['ซัคคิวบัสประตูด่านค่ะ เรียกได้ในนรกเท่านั้น สัญญา 30 วัน ถือหอกยาว สู้ข้างกายด้วยพลัง 70–80% ของเจ้านายค่ะ', 'ซัคคิวบัสประตูด่าน เรียกได้แค่ในนรก สัญญา 30 วัน ถือหอกยาว สู้ข้างตัวด้วยพลัง 70–80% ของเจ้า'],
      ration: ['ซัคคิวบัสปันส่วนค่ะ เรียกได้ในนรกเท่านั้น สัญญา 30 วัน ใช้แส้ สู้ข้างกายด้วยพลัง 70–80% ของเจ้านายค่ะ', 'ซัคคิวบัสปันส่วน เรียกได้แค่ในนรก สัญญา 30 วัน หวดแส้ สู้ข้างตัวด้วยพลัง 70–80% ของเจ้า'],
      magwi: ['มากวีค่ะ เทวดานักธนูที่ถูกเขี่ยออกจากกองธนูสวรรค์ เรียกได้ในนรกเท่านั้น สัญญา 30 วัน ยิงธนูจากระยะไกลด้วยพลังโจมตีและป้องกัน 80% ของเจ้านาย ใช้ลูกธนูในกระเป๋าร่วมกัน — แพงก่อน', 'มากวี เทวดายิงธนู นรกเท่านั้น 30 วัน ยิงไกล แรง 80% ของเจ้า ลูกธนูจากกระเป๋าเจ้า — แพงก่อน'],
      acubus: ['อคิวบัสค่ะ เรียกได้ในนรกเท่านั้น สัญญา 30 วัน ถือดาบยาว สู้ข้างกายด้วยพลัง 70–80% ของเจ้านายค่ะ', 'อคิวบัส เรียกได้แค่ในนรก สัญญา 30 วัน ถือดาบยาว สู้ข้างตัวด้วยพลัง 70–80% ของเจ้า'],
      rebirth: ['ทำให้เกิดใหม่ได้ทันทีจากสวรรค์หรือนรก โดยไม่ต้องผ่านล็อบบี้เกิดใหม่ค่ะ', 'จะสวรรค์หรือนรกก็ตาม ข้ามคิวล็อบบี้เกิดใหม่แล้วเกิดใหม่ทันที'],
      miracle: ['ปลุกผู้อื่น ภูตรับใช้ หุ่นเชิด หรือสัตว์ที่เลี้ยงไว้ที่ล้มอยู่ให้ลุกขึ้นข้างกายผู้ใช้ค่ะ ใช้กับตัวเองไม่ได้ ใช้ได้ในโลกจริงและนรกค่ะ', 'ปลุกคนอื่น ภูตรับใช้ หุ่นเชิด หรือสัตว์เลี้ยงที่ล้มให้ลุกข้างตัวเจ้า ใช้กับตัวเองไม่ได้ ได้แค่โลกจริงกับนรก'],
      immig: ['ฟาสต์แทร็กย้ายถิ่นค่ะ ซื้อเก็บไว้หลายใบได้ แล้วใช้จากกระเป๋า ตอนใช้ให้เลือกเมืองที่จะย้ายไป สัญชาติ และเงินฝากที่จะเอาไปด้วย เงินฝากโอนให้ไม่เสียค่าธรรมเนียม ที่สนามบินออกทางช่องตรวจพิเศษได้เลย อ้อ ถือสัญชาติอะไรก็อยู่เมืองไหนก็ได้นะคะ สัญชาติมีผลแค่ค่าแรง ดอกเบี้ย และค่าธรรมเนียมเข้าเมืองค่ะ', 'ฟาสต์แทร็กย้ายถิ่น ซื้อเก็บไว้แล้วใช้จากกระเป๋า ตอนใช้เลือกเมือง สัญชาติ เงินฝากที่จะเอาไป เงินฝากโอนให้ฟรี ที่สนามบินเดินออกช่องพิเศษได้เลย สัญชาติไหนก็อยู่ได้ทุกเมือง'],
    },
    clavisCustom: 'กุญแจประตูคุก · ใส่จำนวนเอง', clavisAsk: 'จะซื้อกุญแจกี่ดอก (1 ~ {max} ดอก)', clavisMax: 'สูงสุด {max} ดอก', clavisBad: 'ต้องใส่ระหว่าง 1 ถึง {max} ดอก', clavisOk: 'ซื้อ',
  },
  en: {
    callFight: 'You can’t call a familiar in the middle of a fight.',
    callFamFight: '{name} is fighting — you can’t call another familiar now.',
    callWait: 'You can call another familiar in {s} s.',
    fgTalk: {
      feather: ['This is a Cosmic Bird feather. Every feather item in this shop is paid for with these — it goes straight into the Cosmic Bird’s ledger.', 'A Cosmic Bird feather. Feather goods here are counted in these and nothing else. The Cosmic Bird’s ledger keeps every one.'],
      lift: ['Use it in Hell and the warden’s elevator settles down beside you. Any floor you’ve been to, one trip per pass. They come in tens.', 'Use it in Hell and the warden’s lift drops down beside you. Any floor you’ve seen, one ride a pass. Ten to a bundle.'],
      gate: ['The Gate Succubus. She can only be called in Hell, on a 30-day contract. She carries a long spear and fights at your side with 70–80% of your strength.', 'Gate Succubus. Hell only. Thirty days. Long spear, fights beside you at seventy, eighty percent of what you’ve got.'],
      ration: ['The Ration Succubus. She can only be called in Hell, on a 30-day contract. She wields a whip and fights at your side with 70–80% of your strength.', 'Ration Succubus. Hell only. Thirty days. Cracks a whip and fights beside you at seventy, eighty percent of what you’ve got.'],
      magwi: ['Magwi — an archer angel pushed out of the Sky Archers. Hell only, 30-day contract. She shoots from a distance at 80% of your attack and defense, sharing the arrows in your bag — priciest first.', 'Magwi. Archer angel. Hell only, thirty days. Shoots from afar at eight-tenths of your strength. Uses your arrows — priciest first.'],
      acubus: ['The Accubus. She can only be called in Hell, on a 30-day contract. She bears a longsword and fights at your side with 70–80% of your strength.', 'Accubus. Hell only. Thirty days. Longsword, fights beside you at seventy, eighty percent of what you’ve got.'],
      rebirth: ['It lets you be reborn at once from Heaven or Hell, without going through the rebirth lobby.', 'Heaven or Hell, you skip the rebirth lobby queue and come straight back.'],
      miracle: ['It raises another fallen person, a familiar, a puppet or a tamed beast at the user’s side. It can’t be used on yourself — Earth and Hell only.', 'Raises someone else, a familiar, a puppet or a tamed beast right beside you. Not on yourself. Earth and Hell only.'],
      immig: ['The immigration fast track. Buy a few and use one from your bag. When you do, pick the city you’re moving to, your nationality and the savings you’ll bring — the savings move with no fee, and at the airport you walk straight through the dedicated desk. And whatever your nationality, you can live in any city. Nationality only touches your wage, interest and entry fees.', 'Immigration fast track. Stock up, use one from the bag. Pick the city, your nationality, the savings you’re taking — moved free, and you skip the queue at the airport. Any nationality can live in any city.'],
    },
    clavisCustom: 'Prison-gate keys · enter amount', clavisAsk: 'How many keys? (1 – {max})', clavisMax: 'Max {max}', clavisBad: 'Enter between 1 and {max} keys.', clavisOk: 'Buy',
  },
};
