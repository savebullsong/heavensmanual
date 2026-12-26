// 203차 글 (한국어 · 태국어 · 영어): 이민 패스트 트랙(깃털 상품 · 가방에서 쓰기) · 공항 택시 기사 이야기 · 비행 지도
import type { Lang } from './i18n.ts';
import { X311 } from './i311.ts'; // 311차 바바오요
import { X230 } from './i230.ts'; // 230차 두바이 공항 택시 이야기

type City = 'bkk' | 'seoul' | 'hk' | 'paris' | 'nyc' | 'dubai' | 'baba';
interface T203 {
  /** 이민 패스트 트랙 창 (가방에서 쓸 때) */
  im: {
    line: string; cityH: string; natH: string; bankH: string; stay: string;
    natLocal: string; natForeign: string; natVat: string; natSame: string; anyCity: string;
    have: string; go: string; goInstant: string; nothing: string;
    doneNat: string; doneStay: string; doneMoved: string;
    oldDb: string; realOnly: string; bagHint: string;
  };
  /** 공항 택시 승강장의 기사 이야기 (공항에서 시내로 — 창밖 풍경을 가리키지 않는다) */
  cabAirport: Record<City, string[]>;
  cabAirportAny: string[];
  /** 비행 지도 */
  map: { title: string; left: string; dist: string; arrive: string; hm: string };
  cityName: Record<City, string>;
}

export const X203: Record<Lang, T203> = {
  ko: {
    im: {
      line: '옮겨 갈 도시 · 국적 · 가져갈 예금을 고르세요. 예금은 수수료 없이 옮기고, 입국 수수료도 들어 있습니다.',
      cityH: '옮겨 갈 도시', natH: '국적', bankH: '옮길 예금', stay: '{city} · 그대로',
      natLocal: '{city}에서는 내국인 — 일당 · 예금 이자 그대로, 입국 수수료 없음.',
      natForeign: '{city}에서는 외국인 — 일당의 10%는 취업 허가 수수료, 예금 이자는 절반.',
      natVat: ' 떠날 때 그 도시에서 산 물건의 부가세 {vat}%를 돌려받습니다.',
      natSame: '지금 국적 그대로',
      anyCity: '국적과 상관없이 어느 도시에서든 살 수 있습니다. 국적은 일당 · 예금 이자 · 입국 수수료에만 붙습니다.',
      have: '이민 패스트 트랙 {n}장', go: '패스트 트랙 쓰기 (1장)', goInstant: '이민 가기 · 깃털 {n}',
      nothing: '도시 · 국적 · 예금 가운데 하나는 바꿔야 합니다.',
      doneNat: '국적이 {n}(으)로 바뀌었습니다.', doneStay: '수속을 마쳤습니다. {city}에 그대로 삽니다.', doneMoved: ' 옮긴 예금 {n}.',
      oldDb: '장부를 고치는 중이라, 이번엔 사서 바로 쓰는 것으로 할게요.',
      realOnly: '이민 패스트 트랙은 현실에서만 쓸 수 있다.', bagHint: '가방의 깃털 칸에서 쓸 수 있다.',
    },
    cabAirport: {
      bkk: [
        '공항 고속도로는 지금이 제일 빨라요. 퇴근 시간에 걸리면 한 시간은 그냥 서 있어요.',
        '에어컨 세게 틀어 드릴게요. 처음 내리시면 공기가 젖은 수건 같죠?',
        '톨게이트 요금은 따로 받아요. 처음 오신 분들은 다들 놀라세요.',
        '시내 들어가면 오토바이가 양옆으로 지나가요. 내리실 때 문 열기 전에 뒤를 꼭 보세요.',
        '첫날은 노점 음식 조금만 드세요. 맛있다고 막 드시면 이틀째에 후회해요.',
        '비 오는 철이면 이 길이 금방 강이 돼요. 오늘은 운이 좋으시네요.',
        '수쿰빗은 골목 번호만 기억하시면 돼요. 소이 몇이냐, 그게 주소예요.',
      ],
      seoul: [
        '시내까지 바다 위로 길게 뻗은 다리를 건너요. 바람 센 날엔 차가 살짝 흔들려요.',
        '교통카드 하나 사 두세요. 막히는 시간엔 지하철이 택시보다 훨씬 빨라요.',
        '서울은 밤에도 안 자요. 새벽 두 시에 국밥집이 꽉 차 있어요.',
        '급한 건 편의점에서 다 해결돼요. 골목마다 하나씩 있어요.',
        '한강 건널 땐 오른쪽을 보세요. 다리마다 불빛 색이 달라요.',
        '짐이 많으시면 택시가 낫죠. 리무진 버스는 정류장 찾다가 지쳐요.',
        '이 길은 막히면 답이 없는데, 오늘은 시원하게 뚫렸네요.',
      ],
      hk: [
        '공항이 바다를 메운 섬 위에 있어요. 다리 몇 개를 건너야 시내예요.',
        '빨간 택시는 시내, 초록은 신계, 파란 건 란타우예요. 잘 타셨어요.',
        '충전식 교통카드 하나 사 두세요. 편의점 · 전차 · 페리까지 그거 하나면 돼요.',
        '해저 터널 통행료는 미터기에 안 찍혀요. 내리실 때 따로 받을게요.',
        '여름엔 태풍 신호 숫자를 잘 보세요. 8이 뜨면 가게들이 다 문을 닫아요.',
        '에스컬레이터에선 왼쪽을 비워 두세요. 여기 사람들 걸음이 정말 빨라요.',
        '코즈웨이베이는 사람이 많아요. 지갑은 앞주머니에 넣으세요.',
      ],
      paris: [
        '시내까지 사십 분쯤이요. 순환도로가 막히면 한 시간. 파리는 늘 막혀요.',
        '공항에서 시내까진 정해진 요금이에요. 기사들은 그것 때문에 할 말이 많죠.',
        '도착하시면 빵집부터 가 보세요. 아침 일곱 시 바게트는 다른 음식이에요.',
        '지하철에선 가방을 앞으로 메세요. 관광객 얼굴은 금방 티가 나요.',
        '파업하는 날엔 저희도 몰라요. 오늘은 다행히 조용하네요.',
        '가게에 들어가면 “봉주르”부터 하세요. 그 한마디에 주인 얼굴이 달라져요.',
        '저녁은 여덟 시가 넘어야 시작해요. 일곱 시에 식당 가시면 혼자 드세요.',
      ],
      nyc: [
        '맨해튼까지 한 시간쯤이요. 다리로 갈까 터널로 갈까 — 오늘은 터널이 낫겠네요.',
        '공항에서 시내까진 정액이에요. 통행료랑 팁은 따로고요. 팁은 20%가 보통이에요.',
        '노란 택시만 타세요. 공항 안에서 먼저 말 거는 기사는 따라가지 마시고요.',
        '시내에선 경적 소리에 놀라지 마세요. 여기선 그게 인사예요.',
        '지하철은 밤새 다녀요. 새벽엔 사람 많은 칸으로 타세요.',
        '이 도시는 걸으면서 커피 마시는 곳이에요. 앉아서 마시면 관광객이죠.',
        '강바람이 불면 확 추워져요. 겉옷 하나 꺼내 두세요.',
      ],
      dubai: X230.ko.cabAirport, baba: X311.ko.cabAirport,
    },
    cabAirportAny: [
      '비행이 길었죠? 눈 좀 붙이세요. 도착하면 깨워 드릴게요.',
      '짐은 트렁크에 다 실었어요. 귀중품만 무릎에 두세요.',
      '어디서 오셨어요? 아, 거기도 요즘 덥다던데요.',
    ],
    map: { title: '{a} → {b}', left: '남은 비행 {t}', dist: '{km} km', arrive: '곧 착륙합니다', hm: '{h}시간 {m}분' },
    cityName: { bkk: '방콕', seoul: '서울', hk: '홍콩', paris: '파리', nyc: '뉴욕', dubai: '두바이', baba: X311.ko.cityShort },
  },
  th: {
    im: {
      line: 'เลือกเมืองที่จะย้ายไป สัญชาติ และเงินฝากที่จะเอาไปด้วย เงินฝากโอนให้โดยไม่เสียค่าธรรมเนียม และรวมค่าธรรมเนียมเข้าเมืองแล้ว',
      cityH: 'เมืองที่จะย้ายไป', natH: 'สัญชาติ', bankH: 'เงินฝากที่จะโอน', stay: '{city} · อยู่ที่เดิม',
      natLocal: 'ใน{city}เป็นคนในประเทศ — ได้ค่าแรงและดอกเบี้ยเต็ม ไม่เสียค่าธรรมเนียมเข้าเมือง',
      natForeign: 'ใน{city}เป็นชาวต่างชาติ — หักค่าใบอนุญาตทำงาน 10% จากค่าแรง ดอกเบี้ยเงินฝากได้ครึ่งเดียว',
      natVat: ' ตอนออกจากเมืองจะได้ภาษีมูลค่าเพิ่ม {vat}% ของมูลค่าสินค้าที่ซื้อในเมืองนั้นคืน',
      natSame: 'สัญชาติเดิม',
      anyCity: 'ถือสัญชาติอะไรก็อยู่เมืองไหนก็ได้ สัญชาติมีผลแค่ค่าแรง ดอกเบี้ยเงินฝาก และค่าธรรมเนียมเข้าเมือง',
      have: 'ฟาสต์แทร็กย้ายถิ่น {n} ใบ', go: 'ใช้ฟาสต์แทร็ก (1 ใบ)', goInstant: 'ย้ายถิ่น · ขนนก {n}',
      nothing: 'ต้องเปลี่ยนอย่างน้อยหนึ่งอย่าง: เมือง สัญชาติ หรือเงินฝาก',
      doneNat: 'เปลี่ยนสัญชาติเป็น{n}แล้ว', doneStay: 'ทำเรื่องเสร็จแล้ว ยังอยู่ที่{city}เหมือนเดิม', doneMoved: ' โอนเงินฝาก {n}',
      oldDb: 'สมุดบัญชีกำลังปรับปรุงอยู่ ครั้งนี้ซื้อแล้วใช้เลยนะคะ',
      realOnly: 'ใช้ฟาสต์แทร็กย้ายถิ่นได้ในโลกจริงเท่านั้น', bagHint: 'ใช้ได้จากช่องขนนกในกระเป๋า',
    },
    cabAirport: {
      bkk: [
        'ทางด่วนสนามบินตอนนี้โล่งที่สุดครับ ถ้าเจอชั่วโมงเลิกงานนี่รถติดแทบไม่ขยับเป็นชั่วโมงเลยครับ',
        'เปิดแอร์แรง ๆ ให้นะครับ ลงเครื่องครั้งแรกอากาศเหมือนผ้าเปียกใช่ไหม',
        'ค่าทางด่วนจ่ายแยกนะครับ คนมาครั้งแรกตกใจกันทุกคน',
        'เข้าเมืองแล้วมอเตอร์ไซค์ผ่านซ้ายขวาเลย ก่อนเปิดประตูลงดูข้างหลังก่อนนะครับ',
        'วันแรกกินของริมทางนิดเดียวพอ อร่อยจนกินเยอะ วันที่สองจะเสียใจ',
        'หน้าฝนถนนเส้นนี้กลายเป็นแม่น้ำได้เลย วันนี้โชคดีนะครับ',
        'สุขุมวิทจำแค่เลขซอยก็พอ ซอยเท่าไหร่ นั่นแหละที่อยู่',
      ],
      seoul: [
        'เข้าเมืองต้องข้ามสะพานยาวกลางทะเล วันลมแรงรถจะโยกนิด ๆ',
        'ซื้อบัตรโดยสารไว้ใบหนึ่งนะครับ ช่วงรถติดรถไฟใต้ดินเร็วกว่าแท็กซี่เยอะ',
        'โซลไม่เคยหลับ ตีสองร้านซุปข้าวยังแน่นเลย',
        'ของด่วนหาได้ที่ร้านสะดวกซื้อหมด มีทุกซอย',
        'ข้ามแม่น้ำฮันแล้วมองทางขวานะครับ สะพานแต่ละอันไฟสีไม่เหมือนกัน',
        'ของเยอะนั่งแท็กซี่ดีกว่า รถบัสลิมูซีนหาป้ายจนเหนื่อย',
        'ถนนเส้นนี้ถ้าติดแล้วไม่มีทางไป แต่วันนี้โล่งเลยครับ',
      ],
      hk: [
        'สนามบินอยู่บนเกาะถมทะเลครับ ต้องข้ามสะพานหลายสะพานกว่าจะถึงเมือง',
        'แท็กซี่แดงวิ่งในเมือง เขียวนิวเทร์ริทอรีส์ ฟ้าลันเตา ขึ้นถูกคันแล้วครับ',
        'ซื้อบัตรเติมเงินไว้ใบหนึ่ง ร้านสะดวกซื้อ รถราง เรือเฟอร์รี่ ใช้ใบเดียวได้หมด',
        'ค่าอุโมงค์ใต้ทะเลไม่ขึ้นในมิเตอร์ ตอนลงเก็บแยกนะครับ',
        'หน้าร้อนดูเลขสัญญาณไต้ฝุ่นดี ๆ ขึ้นเลขแปดเมื่อไหร่ร้านปิดหมด',
        'บนบันไดเลื่อนเว้นฝั่งซ้ายไว้นะครับ คนที่นี่เดินเร็วมาก',
        'คอสเวย์เบย์คนเยอะ ใส่กระเป๋าสตางค์ไว้กระเป๋าหน้านะครับ',
      ],
      paris: [
        'เข้าเมืองสี่สิบนาทีครับ ถ้าวงแหวนติดก็ชั่วโมงหนึ่ง ปารีสติดตลอด',
        'จากสนามบินเข้าเมืองเป็นราคาเหมา คนขับเลยมีเรื่องบ่นกันเยอะ',
        'พอถึงแล้วลองแวะร้านขนมปังก่อนเลยครับ บาแก็ตตอนเจ็ดโมงเช้านี่อร่อยคนละเรื่องเลย',
        'ในรถไฟใต้ดินสะพายกระเป๋าไว้ข้างหน้านะครับ หน้านักท่องเที่ยวดูออกง่าย',
        'วันไหนนัดหยุดงานพวกเราก็ไม่รู้ วันนี้โชคดีเงียบดี',
        'เข้าร้านพูด “บงชูร์” ก่อนนะครับ คำเดียวหน้าเจ้าของร้านเปลี่ยนเลย',
        'มื้อเย็นเริ่มหลังสองทุ่ม ไปร้านตอนหนึ่งทุ่มก็กินคนเดียวครับ',
      ],
      nyc: [
        'ถึงแมนฮัตตันประมาณชั่วโมงหนึ่ง ไปสะพานหรืออุโมงค์ดี วันนี้อุโมงค์น่าจะดีกว่า',
        'จากสนามบินเข้าเมืองราคาเหมา ค่าทางด่วนกับทิปแยกนะครับ ทิปปกติ 20%',
        'ขึ้นแต่แท็กซี่สีเหลืองนะครับ คนขับที่มาทักในสนามบินก่อนอย่าตามไป',
        'ในเมืองอย่าตกใจเสียงแตร ที่นี่นั่นคือการทักทาย',
        'รถไฟใต้ดินวิ่งทั้งคืน ตอนดึกขึ้นตู้ที่คนเยอะนะครับ',
        'เมืองนี้คนดื่มกาแฟไปเดินไป นั่งดื่มก็คือนักท่องเที่ยว',
        'ลมจากแม่น้ำพัดมาเมื่อไหร่หนาวทันที หยิบเสื้อคลุมออกมาไว้ตัวหนึ่งนะครับ',
      ],
      dubai: X230.th.cabAirport, baba: X311.th.cabAirport,
    },
    cabAirportAny: [
      'บินมานานเหนื่อยไหมครับ งีบได้เลย ถึงแล้วจะปลุก',
      'กระเป๋าขึ้นท้ายรถหมดแล้ว ของมีค่าวางไว้บนตักนะครับ',
      'มาจากไหนครับ อ๋อ ได้ยินว่าที่นั่นช่วงนี้ร้อนเหมือนกัน',
    ],
    map: { title: '{a} → {b}', left: 'เหลือเวลาบิน {t}', dist: '{km} กม.', arrive: 'กำลังจะลงจอด', hm: '{h} ชม. {m} นาที' },
    cityName: { bkk: 'กรุงเทพฯ', seoul: 'โซล', hk: 'ฮ่องกง', paris: 'ปารีส', nyc: 'นิวยอร์ก', dubai: 'ดูไบ', baba: X311.th.cityShort },
  },
  en: {
    im: {
      line: 'Choose the city you’re moving to, your nationality and the savings you’ll bring. Savings move with no fee, and the entry fee is included.',
      cityH: 'Move to', natH: 'Nationality', bankH: 'Savings to move', stay: '{city} · stay',
      natLocal: 'A citizen in {city} — full wage and interest, no entry fee.',
      natForeign: 'A foreigner in {city} — 10% of your wage goes to the work-permit fee, and savings earn half the interest.',
      natVat: ' When you leave, you get back the {vat}% VAT on things you bought there.',
      natSame: 'Keep current nationality',
      anyCity: 'You can live in any city whatever your nationality. Nationality only affects your wage, savings interest and entry fees.',
      have: '{n} immigration fast track(s)', go: 'Use fast track (1)', goInstant: 'Emigrate · {n} feathers',
      nothing: 'Change at least one thing: the city, your nationality or your savings.',
      doneNat: 'Your nationality is now {n}.', doneStay: 'Paperwork done. You stay in {city}.', doneMoved: ' Savings moved: {n}.',
      oldDb: 'The ledger is being updated, so this time it’s bought and used straight away.',
      realOnly: 'The immigration fast track only works in the real world.', bagHint: 'Use it from the feather tab of your bag.',
    },
    cabAirport: {
      bkk: [
        'The airport expressway is fastest right now. Hit rush hour and you’ll sit still for an hour.',
        'I’ll turn the air-con up. First time off the plane, the air feels like a wet towel, right?',
        'Tolls are paid separately. Everyone’s surprised the first time.',
        'In town, motorbikes pass on both sides. Look behind you before you open the door.',
        'Go easy on the street food the first day. Eat too much because it’s good and you’ll regret it on day two.',
        'In the rainy season this road turns into a river fast. You’re lucky today.',
        'On Sukhumvit just remember the soi number. Which soi — that’s your address.',
      ],
      seoul: [
        'We cross a long bridge over the sea to get into town. On windy days the car sways a little.',
        'Get a transit card. At rush hour the subway beats a taxi by miles.',
        'Seoul never sleeps. At two in the morning the soup houses are packed.',
        'Anything urgent, the convenience store has it. There’s one in every alley.',
        'Look right when we cross the Han. Every bridge lights up a different colour.',
        'With this much luggage a taxi’s better. You’d wear yourself out finding the limousine bus stop.',
        'When this road jams there’s no way out — but today it’s wide open.',
      ],
      hk: [
        'The airport sits on reclaimed land. We cross a few bridges before we reach town.',
        'Red taxis run in town, green in the New Territories, blue on Lantau. You got the right one.',
        'Pick up a stored-value travel card. Shops, trams, ferries — one card does it all.',
        'The harbour tunnel toll doesn’t show on the meter. I’ll add it when you get out.',
        'In summer, watch the typhoon signal number. When an 8 goes up, every shop closes.',
        'Keep left clear on the escalators. People here walk fast.',
        'Causeway Bay gets crowded. Keep your wallet in your front pocket.',
      ],
      paris: [
        'About forty minutes into town. An hour if the ring road jams — and Paris always jams.',
        'Airport to town is a flat fare. Drivers have plenty to say about that.',
        'Make a bakery your first stop. A baguette at seven in the morning is something else.',
        'Wear your bag in front on the metro. Tourists’ faces give them away.',
        'Strike days, even we don’t know. Luckily it’s quiet today.',
        'Say “bonjour” first when you walk into a shop. That one word changes the owner’s expression.',
        'Dinner starts after eight. Go to a restaurant at seven and you’ll eat alone.',
      ],
      nyc: [
        'About an hour to Manhattan. Bridge or tunnel? Today the tunnel’s better.',
        'Airport to the city is a flat fare. Tolls and tip on top — twenty percent is normal.',
        'Only take the yellow cabs. Don’t follow drivers who come up to you inside the terminal.',
        'Don’t jump at the horns in the city. Here that’s how people say hello.',
        'The subway runs all night. Late at night, pick a car with people in it.',
        'This is a city where you drink your coffee walking. Sit down with it and you’re a tourist.',
        'When the wind comes off the river it gets cold fast. Keep a jacket handy.',
      ],
      dubai: X230.en.cabAirport, baba: X311.en.cabAirport,
    },
    cabAirportAny: [
      'Long flight? Get some sleep. I’ll wake you when we’re there.',
      'Your bags are all in the trunk. Keep your valuables on your lap.',
      'Where are you coming from? Oh, I hear it’s been hot there too.',
    ],
    map: { title: '{a} → {b}', left: '{t} to go', dist: '{km} km', arrive: 'Landing soon', hm: '{h}h {m}m' },
    cityName: { bkk: 'Bangkok', seoul: 'Seoul', hk: 'Hong Kong', paris: 'Paris', nyc: 'New York', dubai: 'Dubai', baba: X311.en.cityShort },
  },
};
