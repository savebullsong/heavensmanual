// 125차 글자: 법률사무소 (도시마다 하나) · 우주새 볏짚에 누우면 미스 황이 한 마디, 앵무새는 말없이 · 분양 사무소 상담 (계좌 이체만)
import type { Lang } from './i18n.ts';

type City = 'bkk' | 'seoul' | 'hk';
export interface SalesTx {
  office: string; title: string; hello: string[]; again: string; ask: string;
  mAbout: string; mUnit: string; mPay: string; mBuy: string; mShort: string; mBye: string;
  about: Record<City, string[]>; unit: Record<City, string[]>; unitShort: Record<City, string>;
  pay: string[]; payBal: string; payOk: string; payShort: string;
  confirm: string; cYes: string; cNo: string; cNoLine: string;
  done: string[]; bye: string[];
}
export const X125: Record<Lang, { lawLines: string[]; strawHwang: string[]; parrotDots: string; sales: SalesTx }> = {
  ko: {
    lawLines: [
      '상담은 예약제입니다. 오늘 일정은 이미 꽉 찼어요.',
      '계약서는 끝까지 읽으세요. 작은 글씨에 사람 인생이 걸립니다.',
      '죽은 뒤의 일은 저희가 변호해 드릴 수 없습니다. 거기엔 거기 법이 따로 있거든요.',
      '합의하실 거면 서두르세요. 시간이 갈수록 값이 오릅니다.',
      '증거 없는 억울함은 법정에서 한숨일 뿐이에요.',
      '수임료는 선불입니다. 결과는 장담 못 드리고요.',
    ],
    strawHwang: [
      '집에 가서 자세요.',
      '여기서 누우시면 안 돼요.',
      '경찰 부를 거예요.',
      '샤워는 하고 자는 거예요?',
      '여기는 노숙자 쉼터가 아니에요.',
    ],
    parrotDots: '...',
    sales: {
      office: 'CENTRAUM 분양사무실 · {name}',
      title: 'CENTRAUM 분양 실장',
      hello: [
        '어서 오세요. CENTRAUM 분양사무실입니다. {name}은 저희가 짓고, 저희가 팔고, 저희가 끝까지 관리해요. 제가 오늘 상담을 맡은 실장이고요.',
        '편하게 앉으세요. 시원한 물 한 잔 드릴까요? 천천히 보시고, 궁금하신 건 무엇이든 물어봐 주세요.',
      ],
      again: '다시 오셨네요. 더 궁금하신 게 있으세요?',
      ask: '무엇부터 안내해 드릴까요?',
      mAbout: '단지에 대해 듣는다', mUnit: '남은 호실을 묻는다', mPay: '값과 결제 방법을 묻는다',
      mBuy: '계약한다 ({p})', mShort: '계약한다 — 계좌 잔액이 {n} 모자란다', mBye: '다음에 오겠다',
      about: {
        bkk: ['더 아속 레지던스는 아속 사거리에서 걸어서 3분이에요. 지상철과 지하철이 한 역에서 만나서 출퇴근도, 공항 가시는 길도 편하세요.', '꼭대기 층에는 인피니티 수영장과 피트니스가 있고, 로비는 24시간 경비에 카드키 출입이라 늦게 들어오셔도 안심하셔도 됩니다.'],
        seoul: ['역삼 센트럴 하이츠는 테헤란로 한가운데, 역삼역에서 걸어서 4분이에요. 강남역도 선릉역도 한 정거장이라 어디로 출근하셔도 가깝습니다.', '지하 주차는 세대당 한 대 반이고, 커뮤니티 층에 피트니스와 독서실이 있어요. 관리실은 스물네 시간 열려 있습니다.'],
        hk: ['코즈웨이 하버 코트는 코즈웨이베이역에서 걸어서 4분, 빅토리아 공원이 바로 길 건너예요.', '로비에는 스물네 시간 컨시어지가 계시고, 옥상 정원에서 항구가 한눈에 내려다보여요.'],
      },
      unit: {
        bkk: ['지금 남은 건 딱 한 호실이에요. 32층 남동향, 침실 하나에 거실이 딸린 45제곱미터입니다.', '통창으로 아침 해가 바로 들고, 밤에는 수쿰빗 불빛이 발아래로 깔려요. 안은 비워 두었으니 원하시는 대로 채우시면 됩니다.'],
        seoul: ['남은 건 한 세대예요. 24층 남향, 방 셋에 욕실 둘인 84제곱미터 구조입니다.', '거실 창으로 테헤란로가 한눈에 내려다보이고, 겨울에도 해가 깊이 들어와서 난방비가 덜 나와요. 입주 청소는 저희가 끝내 두었습니다.'],
        hk: ['남은 건 38층 하버뷰 한 호실이에요. 40제곱미터 원룸형인데, 홍콩에서는 넉넉한 편이에요.', '창가에 서시면 바다 건너 불빛이 정면으로 보여요. 밤마다 하는 빛 공연도 소파에 앉아서 보실 수 있고요.'],
      },
      unitShort: { bkk: '32층 남동향 호실', seoul: '24층 남향 세대', hk: '38층 하버뷰 호실' },
      pay: [
        '분양가는 {p}이에요. 할인이나 나눠 내기는 없고, 계약하시는 날 한 번에 치르시는 조건입니다.',
        '결제는 현금이나 지갑으로는 받지 않고, 고객님 은행 계좌에서 한 번에 이체되는 방식으로만 진행해요.',
      ],
      payBal: '지금 고객님 계좌 잔액은 {b}입니다.',
      payOk: '잔액이 충분하세요. 계약하시면 {p}이 이체되고, 계좌에는 {r}이 남습니다.',
      payShort: '죄송하지만 지금 잔액으로는 {n}이 모자라서 오늘은 계약을 도와드릴 수가 없어요. 지갑에 있는 돈은 은행 창구에서 계좌로 넣으실 수 있으니, 잔액이 채워지면 언제든 다시 들러 주세요.',
      confirm: '계약 내용 다시 확인해 드릴게요. {name} {unit}, 분양가 {p}. 고객님 계좌에서 {p}이 이체되고 나면 되돌릴 수 없습니다. 진행할까요?',
      cYes: '이체하고 계약한다', cNo: '조금 더 생각해 본다',
      cNoLine: '그럼요, 큰 결정이시니까요. 마음 정하시면 언제든 말씀해 주세요.',
      done: [
        '이체 확인됐습니다. 고객님 계좌 잔액은 이제 {r}이에요.',
        '열쇠 두 개와 출입 카드 드릴게요. 관리비는 저희가 알아서 처리하니 신경 쓰지 않으셔도 됩니다.',
        '축하드려요. 이제 여기가 댁이에요. 올라가시는 길까지 제가 모셔다 드릴게요.',
      ],
      bye: ['천천히 생각해 보세요. 명함 드릴게요, 궁금하신 건 언제든 연락 주시고요.', '와 주셔서 감사합니다. 나가시는 길에 생수 하나 챙겨 가세요.', '구경은 언제든 환영이에요. 또 들러 주세요.'],
    },
  },
  th: {
    lawLines: [
      'ปรึกษาต้องนัดล่วงหน้านะครับ วันนี้คิวเต็มแล้ว',
      'อ่านสัญญาให้จบนะครับ ชีวิตคนแขวนอยู่ที่ตัวหนังสือเล็ก ๆ',
      'เรื่องหลังความตายเราว่าความให้ไม่ได้ครับ ที่นั่นเขามีกฎหมายของเขาเอง',
      'ถ้าจะไกล่เกลี่ยก็รีบหน่อยครับ ยิ่งช้ายิ่งแพง',
      'ความอยุติธรรมที่ไม่มีหลักฐาน ในศาลก็เป็นแค่เสียงถอนหายใจ',
      'ค่าว่าความจ่ายล่วงหน้าครับ ส่วนผลลัพธ์เรารับประกันไม่ได้',
    ],
    strawHwang: [
      'กลับไปนอนที่บ้านเถอะค่ะ',
      'ตรงนี้นอนไม่ได้นะคะ',
      'จะเรียกตำรวจแล้วนะคะ',
      'อาบน้ำมาหรือยังคะ ถึงได้มานอนตรงนี้',
      'ที่นี่ไม่ใช่ศูนย์พักพิงคนไร้บ้านนะคะ',
    ],
    parrotDots: '...',
    sales: {
      office: 'สำนักงานขาย CENTRAUM · {name}',
      title: 'ผู้จัดการขาย CENTRAUM',
      hello: [
        'สำนักงานขาย CENTRAUM ยินดีต้อนรับค่ะ {name} เราเป็นคนสร้าง คนขาย แล้วก็ดูแลให้จนถึงที่สุดค่ะ วันนี้ดิฉันเป็นผู้จัดการที่ดูแลคุณนะคะ',
        'เชิญนั่งตามสบายเลยค่ะ รับน้ำเย็นสักแก้วไหมคะ ดูได้ตามสบาย สงสัยอะไรถามได้ทุกเรื่องเลยค่ะ',
      ],
      again: 'กลับมาอีกแล้วนะคะ มีอะไรอยากรู้เพิ่มไหมคะ',
      ask: 'ให้แนะนำเรื่องไหนก่อนดีคะ',
      mAbout: 'ฟังเรื่องโครงการ', mUnit: 'ถามถึงห้องที่เหลือ', mPay: 'ถามราคาและวิธีชำระ',
      mBuy: 'ทำสัญญา ({p})', mShort: 'ทำสัญญา — ยอดเงินในบัญชีขาดอีก {n}', mBye: 'ไว้คราวหน้า',
      about: {
        bkk: ['ดิ อโศก เรสซิเดนซ์ เดินจากแยกอโศกแค่สามนาทีค่ะ รถไฟฟ้าบนดินกับใต้ดินมาเจอกันที่สถานีเดียว ไปทำงานหรือไปสนามบินก็สะดวกค่ะ', 'ชั้นบนสุดมีสระอินฟินิตี้กับฟิตเนส ล็อบบี้มีรปภ. 24 ชั่วโมงและเข้าออกด้วยคีย์การ์ด กลับดึกแค่ไหนก็อุ่นใจได้ค่ะ'],
        seoul: ['ยอกซัม เซ็นทรัล ไฮทส์ อยู่กลางถนนเตหะราน เดินจากสถานียอกซัมสี่นาทีค่ะ สถานีคังนัมกับซอนลึงก็ห่างไปแค่สถานีเดียว ไปทำงานที่ไหนก็ใกล้ค่ะ', 'ที่จอดรถใต้ดินห้องละหนึ่งคันครึ่ง ชั้นส่วนกลางมีฟิตเนสกับห้องอ่านหนังสือ สำนักงานนิติบุคคลเปิด 24 ชั่วโมงค่ะ'],
        hk: ['คอสเวย์ ฮาร์เบอร์ คอร์ท เดินจากสถานีคอสเวย์เบย์สี่นาที สวนวิกตอเรียอยู่ฝั่งตรงข้ามพอดีค่ะ', 'ล็อบบี้มีคอนเซียร์จ 24 ชั่วโมง และจากสวนบนดาดฟ้ามองเห็นอ่าวได้ทั้งหมดเลยค่ะ'],
      },
      unit: {
        bkk: ['ตอนนี้เหลืออยู่ห้องเดียวค่ะ ชั้น 32 หันทิศตะวันออกเฉียงใต้ หนึ่งห้องนอนกับห้องนั่งเล่น 45 ตารางเมตร', 'แดดเช้าส่องเข้ากระจกบานใหญ่ตรง ๆ ตอนกลางคืนไฟสุขุมวิทอยู่ใต้เท้าเลยค่ะ ข้างในเราเว้นว่างไว้ ตกแต่งได้ตามใจเลยค่ะ'],
        seoul: ['เหลืออยู่ยูนิตเดียวค่ะ ชั้น 24 หันทิศใต้ สามห้องนอนสองห้องน้ำ 84 ตารางเมตร', 'จากหน้าต่างห้องนั่งเล่นมองเห็นถนนเตหะรานทั้งสาย หน้าหนาวแดดก็ส่องเข้าลึก ค่าฮีตเตอร์เลยน้อยลงค่ะ ทำความสะอาดก่อนเข้าอยู่เรียบร้อยแล้วค่ะ'],
        hk: ['เหลือห้องวิวอ่าวชั้น 38 ห้องเดียวค่ะ แบบสตูดิโอ 40 ตารางเมตร ถือว่ากว้างสำหรับฮ่องกงนะคะ', 'ยืนที่ริมหน้าต่างจะเห็นแสงไฟฝั่งตรงข้ามอ่าวเต็มตา โชว์แสงสีทุกคืนก็นั่งดูจากโซฟาได้เลยค่ะ'],
      },
      unitShort: { bkk: 'ห้องชั้น 32 ทิศตะวันออกเฉียงใต้', seoul: 'ยูนิตชั้น 24 ทิศใต้', hk: 'ห้องวิวอ่าวชั้น 38' },
      pay: [
        'ราคาขาย {p} ค่ะ ไม่มีส่วนลดและไม่มีผ่อน ชำระครั้งเดียวในวันทำสัญญาค่ะ',
        'เราไม่รับเงินสดหรือเงินในกระเป๋า ชำระได้ทางเดียวคือโอนจากบัญชีธนาคารของคุณครั้งเดียวทั้งจำนวนค่ะ',
      ],
      payBal: 'ตอนนี้ยอดเงินในบัญชีของคุณคือ {b} ค่ะ',
      payOk: 'ยอดเงินพอค่ะ ถ้าทำสัญญา ระบบจะโอน {p} และในบัญชีจะเหลือ {r} ค่ะ',
      payShort: 'ขอโทษด้วยนะคะ ยอดเงินตอนนี้ยังขาดอีก {n} วันนี้เลยยังทำสัญญาให้ไม่ได้ค่ะ เงินในกระเป๋านำไปฝากเข้าบัญชีได้ที่เคาน์เตอร์ธนาคาร พอยอดครบเมื่อไหร่แวะมาได้เลยนะคะ',
      confirm: 'ขอทวนรายละเอียดสัญญาอีกครั้งนะคะ {name} {unit} ราคาขาย {p} เมื่อโอน {p} ออกจากบัญชีของคุณแล้วจะยกเลิกไม่ได้ ดำเนินการเลยไหมคะ',
      cYes: 'โอนเงินและทำสัญญา', cNo: 'ขอคิดอีกสักหน่อย',
      cNoLine: 'ได้เลยค่ะ เรื่องใหญ่ทั้งนั้น ตัดสินใจได้เมื่อไหร่บอกได้ตลอดนะคะ',
      done: [
        'ได้รับยอดโอนเรียบร้อยค่ะ ตอนนี้ในบัญชีของคุณเหลือ {r} ค่ะ',
        'นี่กุญแจสองดอกกับบัตรผ่านเข้าออกค่ะ ค่าส่วนกลางทางเราจัดการให้ ไม่ต้องห่วงเลยค่ะ',
        'ยินดีด้วยนะคะ ต่อจากนี้ที่นี่คือบ้านของคุณแล้ว เดี๋ยวดิฉันพาขึ้นไปส่งค่ะ',
      ],
      bye: ['ค่อย ๆ คิดนะคะ นี่นามบัตรค่ะ สงสัยอะไรติดต่อได้ตลอด', 'ขอบคุณที่แวะมานะคะ ขาออกหยิบน้ำดื่มไปด้วยสักขวดนะคะ', 'มาดูได้ทุกเมื่อเลยค่ะ แวะมาอีกนะคะ'],
    },
  },
  en: {
    lawLines: [
      'Consultations are by appointment. Today is fully booked.',
      'Read the contract to the end. Lives hang on the fine print.',
      'We cannot represent you after death. They have their own law over there.',
      'If you mean to settle, settle soon. The price only goes up.',
      'A grievance without evidence is just a sigh in court.',
      'Our fee is paid up front. The outcome, we cannot promise.',
    ],
    strawHwang: [
      'Go home and sleep.',
      "You can't lie down here.",
      "I'm calling the police.",
      'Did you even shower before lying down?',
      "This isn't a homeless shelter.",
    ],
    parrotDots: '...',
    sales: {
      office: 'CENTRAUM Sales Office · {name}',
      title: 'CENTRAUM sales manager',
      hello: [
        'Welcome to the CENTRAUM sales office. {name} is ours: we built it, we sell it, and we look after it. I’m the manager taking care of you today.',
        'Please, have a seat. Can I get you a glass of cold water? Take your time, and ask me anything at all.',
      ],
      again: 'Welcome back. Is there anything else you would like to know?',
      ask: 'Where shall I begin?',
      mAbout: 'Hear about the residence', mUnit: 'Ask about the unit left', mPay: 'Ask about price and payment',
      mBuy: 'Sign the contract ({p})', mShort: 'Sign the contract — account short by {n}', mBye: 'Come back another time',
      about: {
        bkk: ['The Asok Residence is a three-minute walk from Asok junction. The skytrain and the subway meet at one station, making it easy to get to work or to the airport.', 'The top floor has an infinity pool and a gym, and the lobby has round-the-clock security with key-card entry, so you can come home as late as you like.'],
        seoul: ['Yeoksam Central Heights sits right in the middle of Teheran-ro, four minutes on foot from Yeoksam Station. Gangnam and Seolleung are each just one stop away, so the commute is short wherever you work.', 'Underground parking is one and a half spaces per home, the community floor has a gym and a reading room, and the management office never closes.'],
        hk: ['Causeway Harbour Court is four minutes on foot from Causeway Bay Station, with Victoria Park just across the road.', 'There is a concierge in the lobby day and night, and the roof garden looks out over the whole harbour.'],
      },
      unit: {
        bkk: ['There is exactly one unit left: 32nd floor, facing south-east, one bedroom with a living room, 45 square metres.', 'Morning sun comes straight through the floor-to-ceiling windows, and at night Sukhumvit glitters below your feet. We have left it empty for you to furnish as you like.'],
        seoul: ['One home left: 24th floor, south-facing, three bedrooms and two bathrooms, 84 square metres.', 'The living-room window looks down the length of Teheran-ro, and the winter sun reaches deep inside, so heating costs less. Move-in cleaning is already done.'],
        hk: ['One unit left, on the 38th floor with a harbour view. A 40-square-metre studio, which is generous for Hong Kong.', 'Stand by the window and the lights across the water are right in front of you. You can watch the nightly light show from the sofa.'],
      },
      unitShort: { bkk: '32nd-floor south-east unit', seoul: '24th-floor south-facing home', hk: '38th-floor harbour-view unit' },
      pay: [
        'The price is {p}. There are no discounts and no instalments; it is paid in full on the day you sign.',
        'We do not take cash or anything from your wallet. Payment is a single transfer from your bank account, and nothing else.',
      ],
      payBal: 'Your account balance right now is {b}.',
      payOk: 'That covers it. If you sign, {p} will be transferred and {r} will remain in your account.',
      payShort: 'I am sorry, but your balance is {n} short, so I cannot complete a contract today. Cash in your wallet can be deposited into your account at any bank counter. Do come back once the balance is there.',
      confirm: 'Let me read the contract back to you. {name}, {unit}, price {p}. Once {p} leaves your account, it cannot be undone. Shall we go ahead?',
      cYes: 'Transfer and sign', cNo: 'Let me think a little more',
      cNoLine: 'Of course, it is a big decision. Just let me know whenever you are ready.',
      done: [
        'The transfer has gone through. Your account balance is now {r}.',
        'Here are two keys and your access card. We take care of the maintenance fees, so you need not worry about them.',
        'Congratulations. This is your home now. Let me walk you up.',
      ],
      bye: ['Take your time. Here is my card; call me with any question at all.', 'Thank you for coming in. Do take a bottle of water on your way out.', 'You are always welcome to look around. Please come again.'],
    },
  },
};
