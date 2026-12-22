// 219차: 상태 이상 한 줄 표기 · 전화 상품 · 관리자 순간이동 · 밀수품 더스팅 · 조준해서 던지기 · 구식 화승총
import type { Lang } from './i18n.ts';

export interface T219 {
  /** 상태 이상: '이름 : 짧은 한 줄' (푸는 법은 적지 않는다) */
  ail: {
    hunger: string; dehyd: string; fatigue: string; heat: string; heatX: string; heatXName: string; cold: string; coldX: string; coldXName: string;
    sick: string; inj: string; fever: string; feverLate: string; poison: string;
  };
  /** 전화로 알린 물건이 진열대에 (남은 시간) · 상점 목록의 표 */
  callTag: string; callLeft: string;
  /** 전화 특가 [물건 · 값 배수 · 전화로 하는 말] — 미스 황(현실) · 황혼(지옥). 우주새 · 유황새 선반에 늘 있는 물건은 넣지 않는다 */
  dealReal: [string, number, string][]; dealHell: [string, number, string][];
  /** 특가가 남은 채 가게에 전화를 걸면 */
  dealStillReal: string; dealStillHell: string;
  /** 관리자 순간이동 */
  tpTitle: string; tpReal: string; tpHeaven: string; tpHell: string; tpHere: string; tpNone: string; tpFloor: string; tpShop: string; tpNpc: string; tpFind: string; tpBtn: string;
  /** 밀수품 더스팅: 지옥 밖에서 잠든다 · 다시 지옥에서 깨어난다 */
  dustSleep: string; dustWake: string; dustPack: string; dustZz: string;
  /** 장비 줄의 총: 공격력 대신 한 발의 피해 */
  gunRow: string; gunRowS: string;
  /** 실내 전체 보기에서 돌아오는 단추 */
  roomBack: string;
  /** 간판 없는 사무실의 우두머리 (홍콩 · 파리 · 뉴욕) */
  mafiaBoss: { hk: string; paris: string; nyc: string };
  /** 조준: 던질 곳을 누른다 · 너무 멀다 · 그만둔다 */
  aimMouse: string; aimTouch: string; aimCancel: string;
  /** 구식 화승총이 불발 */
  matchMisfire: string[];
  /** 대장간: 총은 고치지 못한다 */
  smithNoGun: string;
  /** 밀수꾼들의 같은 선택지 */
  optShop: string;
  /** 팔기 창: 전체 · 팔기 · 여럿을 팔았다 · 수량 */
  sellAll: string; sellGo: string; sellCount: string; soldMany: string;
  /** 220차 사기 창 (깃털 상품은 하나씩) */
  buyGo: string; boughtMany: string; buyShort: string; qtyUp: string; qtyDown: string;
}

export const X219: Record<Lang, T219> = {
  ko: {
    ail: {
      hunger: '배가 고프다.', dehyd: '목이 마르다.', fatigue: '몸이 무겁다.',
      heat: '물이 필요하다.', heatX: '물이 많이 필요하다.', heatXName: '극한 더위',
      cold: '몸이 떨린다.', coldX: '떨림이 멎지 않는다.', coldXName: '극한 추위',
      sick: '이유 모를 병이다.', inj: '몸이 다쳤다.', fever: '몸이 불덩이다.', feverLate: '열은 내렸지만 몸이 무겁다.', poison: '속이 뒤틀린다.',
    },
    callTag: '전화 특가', callLeft: '{t} 남음',
    dealReal: [
      ['firstaid', 0.85, '구급상자가 몇 개 들어왔어요. 약국보다 조금 싸게 둘게요. 두 시간만요.'],
      ['painkiller', 1, '진통제 들어왔어요. 약국 문 닫는 시간이라 몇 통 받아 뒀어요. 두 시간쯤 계산대 옆에 둘게요.'],
      ['coldmed', 1, '감기약 받아 뒀어요. 요즘 기침하는 손님이 많아서요. 두 시간 지나면 약국에 돌려보내요.'],
      ['plaster', 0.8, '반창고 한 상자가 들어왔어요. 붕대까진 필요 없는 날 쓰세요. 두 시간만 조금 싸게요.'],
      ['saline', 1, '전해질 음료요. 오늘 덥잖아요. 미지근해지기 전에, 두 시간 안에 와요.'],
      ['stimpill', 1, '각성제요. 크게 말하지 마세요. 두 시간만 계산대 밑에 둘게요.'],
      ['energydrink', 0.5, '에너지 드링크가 한 박스 잘못 들어왔어요. 반값에 빼요. 두 시간이면 다 나갈걸요.'],
      ['americano', 0.8, '옆 카페 사장님이 원두를 너무 많이 볶았대요. 아메리카노를 저희가 대신 팔아요. 두 시간만.'],
      ['latte', 1, '라테 기계를 빌려 왔어요. 시험 삼아 두 시간만 팔아 볼게요. 우유 거품은… 연습 중이에요.'],
      ['cake', 0.5, '케이크가 남았어요. 생일 손님이 안 왔거든요. 반값이에요. 오늘 안에 먹어야 해요.'],
      ['ricebox', 0.7, '도시락이 몇 개 남았어요. 유통기한이 오늘 밤이라 싸게 넘겨요. 두 시간 안에 오면요.'],
      ['espresso', 1, '에스프레소 잔을 새로 샀어요. 쓸 데가 없어서… 두 시간만 팔아 보려고요. 진하게요.'],
    ],
    dealHell: [
      ['hsalve', 0.8, '연고 들어왔어요. 의무관 것보다 묽긴 한데 값도 묽어요. 두 시간만이에요.'],
      ['hstitch', 1, '꿰맬 실이 들어왔어요. 바늘은 같이 줘요. 마취는 안 줘요. 두 시간 둘게요.'],
      ['hantidote', 1, '해독제 몇 병이요. 독 쓰는 것들이 사는 층에 내려갈 거면 지금 와요. 두 시간 뒤엔 의무관한테 돌려줘요.'],
      ['hfeverbrew', 0.85, '열 내리는 탕약이 한 솥 남았어요. 식으면 못 써요. 두 시간이에요.'],
      ['hbitter', 1, '쓴 물약 들어왔어요. 많이는 없어요. 쓰러질 사람만 사요. 두 시간.'],
      ['henergy', 0.5, '검은 기운 음료가 한 짐 잘못 들어왔어요. 반값에 털어요. 두 시간이면 동나요.'],
      ['hnosleep', 1, '잠 쫓는 약 들어왔어요. 여기선 잠도 빚이에요. 두 시간만 팔게요.'],
      ['hstew', 1, '정육 골목에서 고깃국을 큰 솥으로 끓였대요. 몇 그릇 받아 왔어요. 식기 전에, 두 시간 안에 와요.'],
      ['hskewer', 0.5, '꼬치가 남았어요. 뭘 꿴 건지는 묻지 마요. 반값이에요. 두 시간.'],
      ['hjerky', 1, '육포 한 자루 받아 뒀어요. 오래 걷는 사람한텐 이게 제일이에요. 두 시간 둘게요.'],
    ],
    dealStillReal: '아까 말한 {item}, 아직 있어요. {t} 남았어요.',
    dealStillHell: '아까 말한 {item}요. {t} 남았어요. 그 뒤엔 돌려보내요.',

    tpTitle: '관리자 순간이동', tpReal: '현실 도시', tpHeaven: '천국', tpHell: '지옥 층', tpHere: '지금 구역', tpNone: '이 구역에는 갈 곳이 없다.', tpFloor: '{n}층', tpShop: '건물', tpNpc: '사람', tpFind: '이름으로 찾기', tpBtn: '이동',
    dustSleep: '{item}의 에틸라 더스팅이 지옥 밖에서 잠든다. 지옥으로 다시 가져가면 깨어난다.',
    dustWake: '{item}의 에틸라 더스팅이 다시 깨어났다.', dustZz: '잠듦', roomBack: '돌아가기', mafiaBoss: { hk: '얀 사장', paris: '르그랑 씨', nyc: '실베스트로 실장' }, gunRow: '한 발 {n}', gunRowS: '한 발 {n} × 여덟 알',
    dustPack: '더스팅한 장비는 지옥 밖(현실 · 천국)에서 더스팅 효과가 잠든다. 다시 지옥으로 가져오면 살아난다.',
    aimMouse: '던질 곳을 누른다 · 오른쪽 단추나 Esc는 그만두기', aimTouch: '던질 곳을 누른다 · 원 안을 한 번 더 누르면 던진다', aimCancel: '던지기를 그만뒀다.',
    matchMisfire: ['불씨가 꺼졌다. 화약만 피식 탄다.', '심지가 젖었다. 한 박자 늦게 연기만 난다.', '방아쇠가 헛돈다. 수백 년 묵은 총이다.'],
    smithNoGun: '총은 망치로 고치는 물건이 아니다. 밀수꾼에게 새로 사라.',
    optShop: '물건을 본다',
    sellAll: '전체', sellGo: '선택한 것 팔기', buyGo: '선택한 것 사기', boughtMany: '{k}가지, 모두 {n}개. 봉투에 담아 드릴게요.', buyShort: '돈이 {p} 모자라요.', sellCount: '총 {n}개 물품', soldMany: '{k}가지, 모두 {n}개. {p}에 사들일게요.', qtyUp: '하나 더', qtyDown: '하나 덜',
  },
  th: {
    ail: {
      hunger: 'หิว', dehyd: 'คอแห้ง', fatigue: 'ร่างกายหนัก',
      heat: 'ต้องการน้ำ', heatX: 'ต้องการน้ำมาก', heatXName: 'ร้อนสุดขีด',
      cold: 'ตัวสั่น', coldX: 'สั่นไม่หยุด', coldXName: 'หนาวสุดขีด',
      sick: 'ป่วยโดยไม่รู้สาเหตุ', inj: 'ร่างกายบาดเจ็บ', fever: 'ตัวร้อนเป็นไฟ', feverLate: 'ไข้ลดแล้วแต่ตัวยังหนัก', poison: 'ท้องปั่นป่วน',
    },
    callTag: 'ราคาพิเศษทางโทรศัพท์', callLeft: 'เหลือ {t}',
    dealReal: [
      ['firstaid', 0.85, 'ชุดปฐมพยาบาลเข้ามาหลายกล่องค่ะ ถูกกว่าร้านยานิดหน่อย แค่สองชั่วโมงนะคะ'],
      ['painkiller', 1, 'ยาแก้ปวดเข้ามาแล้วค่ะ ร้านยาใกล้ปิดเลยรับไว้สองสามกระปุก จะวางไว้ข้างเคาน์เตอร์สักสองชั่วโมง'],
      ['coldmed', 1, 'รับยาแก้หวัดไว้แล้วค่ะ ช่วงนี้ลูกค้าไอกันเยอะ ผ่านสองชั่วโมงจะส่งคืนร้านยา'],
      ['plaster', 0.8, 'พลาสเตอร์ปิดแผลเข้ามากล่องหนึ่งค่ะ ไว้ใช้วันที่ยังไม่ถึงขั้นผ้าพันแผล ถูกลงนิดหน่อยแค่สองชั่วโมง'],
      ['saline', 1, 'เครื่องดื่มเกลือแร่ค่ะ วันนี้ร้อนนะ มาก่อนมันจะอุ่น ภายในสองชั่วโมง'],
      ['stimpill', 1, 'ยากระตุ้นค่ะ อย่าพูดเสียงดังนะ จะเก็บไว้ใต้เคาน์เตอร์แค่สองชั่วโมง'],
      ['energydrink', 0.5, 'มีคนส่งเครื่องดื่มชูกำลังมาผิดที่หนึ่งลังค่ะ ขายครึ่งราคา อีกสองชั่วโมงก็คงหมด'],
      ['americano', 0.8, 'เจ้าของคาเฟ่ข้าง ๆ คั่วเมล็ดเยอะเกินค่ะ เราเลยช่วยขายอเมริกาโน่แทน แค่สองชั่วโมง'],
      ['latte', 1, 'ยืมเครื่องทำลาเต้มาค่ะ ลองขายดูแค่สองชั่วโมง ฟองนม… ยังฝึกอยู่'],
      ['cake', 0.5, 'มีเค้กเหลือค่ะ พอดีเจ้าของวันเกิดไม่ได้มา ขายครึ่งราคา ต้องกินให้หมดวันนี้นะคะ'],
      ['ricebox', 0.7, 'ข้าวกล่องเหลืออยู่ไม่กี่กล่องค่ะ หมดอายุคืนนี้ เลยปล่อยถูก ๆ ถ้ามาภายในสองชั่วโมง'],
      ['espresso', 1, 'ซื้อแก้วเอสเพรสโซใหม่มาค่ะ ไม่รู้จะใช้ทำอะไร… เลยลองขายดูสองชั่วโมง เข้ม ๆ'],
    ],
    dealHell: [
      ['hsalve', 0.8, 'ขี้ผึ้งเข้ามาแล้วค่ะ เหลวกว่าของหมอทัพ แต่ราคาก็เหลวตาม แค่สองชั่วโมง'],
      ['hstitch', 1, 'ด้ายเย็บแผลเข้ามาแล้วค่ะ ให้เข็มไปด้วย ยาชาไม่ให้นะ วางไว้สองชั่วโมง'],
      ['hantidote', 1, 'ยาถอนพิษไม่กี่ขวดค่ะ ถ้าจะลงไปชั้นที่พวกใช้พิษอยู่ก็มาตอนนี้ อีกสองชั่วโมงจะส่งคืนหมอทัพแล้วนะคะ'],
      ['hfeverbrew', 0.85, 'ยาต้มลดไข้เหลือหม้อหนึ่งค่ะ เย็นแล้วใช้ไม่ได้ สองชั่วโมงนะ'],
      ['hbitter', 1, 'ยาขมเข้ามาแล้วค่ะ มีไม่มาก คนที่ใกล้จะล้มเท่านั้นถึงค่อยซื้อนะคะ สองชั่วโมง'],
      ['henergy', 0.5, 'มีคนส่งเครื่องดื่มพลังดำมาผิดที่ทั้งล็อตเลยค่ะ เลยขายล้างสต็อกครึ่งราคา สองชั่วโมงก็คงหมด'],
      ['hnosleep', 1, 'ยาไล่ง่วงเข้ามาแล้วค่ะ ที่นี่การนอนก็เป็นหนี้ ขายแค่สองชั่วโมง'],
      ['hstew', 1, 'ที่ตรอกขายเนื้อเขาต้มซุปเนื้อหม้อใหญ่ค่ะ ฉันแบ่งมาได้ไม่กี่ชาม แวะมาภายในสองชั่วโมง ก่อนซุปจะเย็นนะคะ'],
      ['hskewer', 0.5, 'ยังมีของปิ้งเสียบไม้เหลือค่ะ อย่าถามว่าเสียบอะไร ครึ่งราคา สองชั่วโมง'],
      ['hjerky', 1, 'รับเนื้อแห้งไว้กระสอบหนึ่งค่ะ คนเดินไกลต้องอันนี้ วางไว้สองชั่วโมง'],
    ],
    dealStillReal: '{item} ที่บอกเมื่อกี้ยังอยู่นะคะ เหลือ {t}',
    dealStillHell: '{item} ที่บอกไว้น่ะค่ะ เหลือ {t} หลังจากนั้นจะส่งคืน',

    tpTitle: 'วาร์ปของผู้ดูแล', tpReal: 'เมืองในโลกจริง', tpHeaven: 'สวรรค์', tpHell: 'ชั้นนรก', tpHere: 'เขตนี้', tpNone: 'เขตนี้ไม่มีที่ให้ไป', tpFloor: 'ชั้น {n}', tpShop: 'อาคาร', tpNpc: 'คน', tpFind: 'ค้นด้วยชื่อ', tpBtn: 'วาร์ป',
    dustSleep: 'ดัสติ้งเอทิลาบน {item} จะหลับใหลเมื่ออยู่นอกนรก เมื่อนำกลับเข้านรกก็จะตื่นขึ้น',
    dustWake: 'ดัสติ้งเอทิลาของ{item}ตื่นขึ้นอีกครั้ง', dustZz: 'หลับ', roomBack: 'กลับ', mafiaBoss: { hk: 'เถ้าแก่ยัน', paris: 'มุสซิเยอร์เลอกร็อง', nyc: 'ผู้จัดการซิลเวสโตร' }, gunRow: 'นัดละ {n}', gunRowS: 'นัดละ {n} × 8 เม็ด',
    dustPack: 'เอฟเฟกต์ดัสติ้งของอุปกรณ์จะหยุดทำงานเมื่ออยู่นอกนรก (โลกจริง · สวรรค์) เมื่อนำกลับเข้านรก เอฟเฟกต์จะทำงานอีกครั้ง',
    aimMouse: 'คลิกจุดที่จะขว้าง · คลิกขวาหรือ Esc เพื่อยกเลิก', aimTouch: 'แตะจุดที่จะขว้าง · แตะในวงอีกครั้งเพื่อขว้าง', aimCancel: 'เลิกขว้างแล้ว',
    matchMisfire: ['ไฟชนวนดับ ดินปืนแค่ฟู่', 'สายชนวนชื้น ช้าไปจังหวะเดียวได้แค่ควัน', 'เหนี่ยวไกแล้วไม่ทำงาน ปืนกระบอกนี้อายุหลายร้อยปีแล้ว'],
    smithNoGun: 'ปืนไม่ใช่ของที่ซ่อมด้วยค้อน ไปซื้อใหม่จากพ่อค้าของเถื่อน',
    optShop: 'ดูของ',
    sellAll: 'ทั้งหมด', sellGo: 'ขายที่เลือก', buyGo: 'ซื้อที่เลือก', boughtMany: '{k} อย่าง รวม {n} ชิ้น ใส่ถุงให้นะคะ', buyShort: 'เงินขาดอีก {p} ค่ะ', sellCount: 'รวม {n} ชิ้น', soldMany: '{k} อย่าง รวม {n} ชิ้น รับซื้อที่ {p} นะคะ', qtyUp: 'เพิ่มหนึ่ง', qtyDown: 'ลดหนึ่ง',
  },
  en: {
    ail: {
      hunger: 'Hungry.', dehyd: 'Thirsty.', fatigue: 'Your body is heavy.',
      heat: 'You need water.', heatX: 'You need a lot of water.', heatXName: 'Extreme heat',
      cold: 'Shivering.', coldX: 'The shivering won\'t stop.', coldXName: 'Extreme cold',
      sick: 'You’re sick, but you don’t know why.', inj: 'You’re injured.', fever: 'Burning with fever.', feverLate: 'The fever broke, but you feel heavy.', poison: 'Your gut is twisting.',
    },
    callTag: 'Phone special', callLeft: '{t} left',
    dealReal: [
      ['firstaid', 0.85, 'A few first-aid kits came in. A little cheaper than the pharmacy. Two hours only.'],
      ['painkiller', 1, "Painkillers came in. The pharmacy was closing, so I took a few boxes. They'll sit by the till for about two hours."],
      ['coldmed', 1, "I've got cold medicine in. Lots of customers coughing lately. After two hours it goes back to the pharmacy."],
      ['plaster', 0.8, "A box of plasters came in. For the days you don't need a bandage. A bit cheaper, two hours."],
      ['saline', 1, "Electrolyte drinks. It's hot today. Come before they go lukewarm — within two hours."],
      ['stimpill', 1, "Stimulants. Don't say it too loud. Two hours under the counter, that's all."],
      ['energydrink', 0.5, "A case of energy drinks came in by mistake. Half price. They'll be gone in two hours."],
      ['americano', 0.8, 'The café next door roasted too many beans. We are selling their americanos for them. Two hours.'],
      ['latte', 1, "I borrowed a latte machine. Trying it for two hours. The milk foam is… a work in progress."],
      ['cake', 0.5, "I’ve got cake left over. The birthday guest never showed up. Half price, but you’ll need to eat it today."],
      ['ricebox', 0.7, 'A few lunch boxes left. They expire tonight, so they go cheap — if you come within two hours.'],
      ['espresso', 1, 'I bought new espresso cups. Had nothing to put in them… so, espresso for two hours. Strong.'],
    ],
    dealHell: [
      ['hsalve', 0.8, "Salve came in. Thinner than the medic's, but so's the price. Two hours only."],
      ['hstitch', 1, "We’ve got sutures in. Needle included. Anesthetic isn’t. I’ll hold them for two hours."],
      ['hantidote', 1, "A few bottles of antidote. If you're going down where the poisoners live, come now. In two hours it goes back to the medic."],
      ['hfeverbrew', 0.85, "There's a pot of fever brew left. It's useless once it cools. Two hours."],
      ['hbitter', 1, 'Bitter draught came in. Not much of it. Only buy if you are about to drop. Two hours.'],
      ['henergy', 0.5, 'We got a shipment of dark energy drinks by mistake. Half price to clear them out. They’ll be gone in two hours.'],
      ['hnosleep', 1, 'Wake-pills came in. Down here sleep is a debt too. Two hours only.'],
      ['hstew', 1, "They made a huge pot of meat soup over in the butchers’ alley. I got a few bowls. Come by within two hours, before it gets cold."],
      ['hskewer', 0.5, "Skewers left over. Don't ask what's on them. Half price. Two hours."],
      ['hjerky', 1, "I've got a sack of jerky. Best thing for long walks. I'll keep it out two hours."],
    ],
    dealStillReal: 'The {item} I mentioned — still here. {t} left.',
    dealStillHell: 'The {item} I told you about. {t} left. Then it goes back.',

    tpTitle: 'Admin teleport', tpReal: 'Living-world cities', tpHeaven: 'Heaven', tpHell: 'Hell floors', tpHere: 'This zone', tpNone: 'Nowhere to go in this zone.', tpFloor: 'Floor {n}', tpShop: 'Buildings', tpNpc: 'People', tpFind: 'Find by name', tpBtn: 'Warp',
    dustSleep: 'The Ethyla dusting on {item} sleeps outside hell. Bring it back to hell and it wakes.',
    dustWake: 'The Ethyla dusting on {item} has woken again.', dustZz: 'dormant', roomBack: 'Back', mafiaBoss: { hk: 'Boss Yan', paris: 'Monsieur Legrand', nyc: 'Manager Silvestro' }, gunRow: '{n} a shot', gunRowS: '{n} a shot × 8 pellets',
    dustPack: 'Dusting effects go dormant outside hell (living world · heaven). Bring the gear back to hell and the effects return.',
    aimMouse: 'Click where to throw · right-click or Esc to cancel', aimTouch: 'Tap where to throw · tap inside the ring again to throw', aimCancel: 'Throw cancelled.',
    matchMisfire: ['The spark dies out. The powder just sputters.', 'Damp fuse. A beat late, just smoke.', 'The trigger gives without catching. This gun is centuries old.'],
    smithNoGun: 'Guns aren\'t mended with a hammer. Buy a new one from a smuggler.',
    optShop: 'See the goods',
    sellAll: 'All', sellGo: 'Sell selected', buyGo: 'Buy selected', boughtMany: "{k} kinds, {n} in all. I'll bag them for you.", buyShort: "You're {p} short.", sellCount: '{n} items in all', soldMany: "{k} kinds, {n} in all. I'll take them for {p}.", qtyUp: 'One more', qtyDown: 'One fewer',
  },
};
