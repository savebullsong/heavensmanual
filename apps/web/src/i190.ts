// 190차 글자: 파리(유로) · 뉴욕(달러) 은행 — 금리 나라 이름 · 통장을 옮겨 준 문자 · 은행 창구 한마디
import type { Lang } from './i18n.ts';

export interface T190 {
  /** 은행 금리 줄의 나라 ('{c} 기준금리') */
  rateC: { fr: string; us: string; ae: string; ec: string };
  /** 업데이트 뒤 처음 한 번: 들고 온 통장을 이 도시 은행으로 옮겼다 ({from} 옛 은행 · {bal} 잔고 · {r} 연 금리) */
  migSms: { paris: string[]; nyc: string[] };
  /** 이관 문자 끝에 늘 붙는 상속세 안내 (다시 태어날 때의 그 나라 상속세) */
  migTail: { paris: string; nyc: string };
  /** 은행 창구에 들어설 때 그 도시 은행원 한마디 (bankLine 앞에 붙는다) */
  teller: { paris: string[]; nyc: string[]; dubai: string[] };
  /** 191차 해외 송금 */
  rm: {
    tab: string; from: string; to: string; here: string; web: string; amt: string; norm: string; fast: string;
    sendFee: string; foreignFee: string; fastFee: string; margin: string; debit: string; recv: string; rate: string;
    cap: { seoul: string; bkk: string; hk: string; paris: string; nyc: string; dubai: string; baba: string };
    go: string; pending: string; none: string; eta: string; etaNow: string; note: string;
    same: string; short: string; tiny: string; capPer: string; capDay: string; capYear: string; done: string;
    arrive: string[];
  };
  /** 191차 파리 리브레 A (비과세 저축통장) */
  lv: {
    tab: string; desc: string; bal: string; acc: string; room: string; put: string; take: string; amt: string;
    over: string; noCash: string; noBal: string; putDone: string; takeDone: string; sms: string[]; abroad: string;
    /** 192차 다음 금리 변경 · 금리가 바뀐 날의 문자 */ next: string; /** 195차 공식 발표 전 전망 */ nextEst: string; rateSms: string[];
  };
}

const ko: T190 = {
  rateC: { fr: '유로존', us: '미국', ae: '아랍에미리트', ec: '에콰도르' },
  migSms: {
    paris: [
      '[무에트 은행] 샹젤리제 지점이 문을 열었습니다. 들고 다니시던 {from} 통장은 오늘부로 이곳 계좌로 옮겨 드렸습니다 — 잔고 {bal}. 이자는 유로존 기준금리(연 {r}%)로, 세금은 프랑스 법을 따릅니다. 창구에서 커피 한 잔 대접하겠습니다.',
      '[무에트 은행] 오래 기다리셨습니다. {from} 통장을 파리 계좌로 이관했습니다 — 잔고 {bal}. 앞으로는 유로로 맡기고 찾으시면 됩니다. 이자 연 {r}%, 세금은 매달 1일 프랑스 국세청이 떼어 갑니다.',
    ],
    nyc: [
      '[프렌더개스트 저축은행] Welcome to New York. 유니언스퀘어 지점이 문을 열어, 들고 오신 {from} 통장을 이곳 계좌로 옮겨 드렸습니다 — 잔고 {bal}. 이자는 미국 기준금리(연 {r}%), 세금은 연방 · 뉴욕주 · 뉴욕시 몫이 따로 붙습니다.',
      '[프렌더개스트 저축은행] 계좌 이관 완료 — {from} → 뉴욕, 잔고 {bal}. 이제 달러로 맡기고 찾으세요. 연 {r}%. 4월 15일만 기억하시면 됩니다(농담입니다, 세금은 매달 1일 저희가 알아서 뗍니다).',
    ],
  },
  migTail: {
    paris: ' 덧붙여, 다시 태어날 때 떼는 상속세도 이제 프랑스 법을 따릅니다 — 남남 상속이라 €1,594를 넘는 몫의 60%. 큰돈은 고국 은행에 두셔도 괜찮습니다.',
    nyc: ' 다시 태어날 때의 상속세는 뉴욕주 면제 한도($7,350,000) 아래라면 붙지 않습니다.',
  },
  teller: {
    paris: [
      'Bonjour. 번호표는 저기, 서두르실 것 없습니다 — 파리에서 은행 일은 원래 천천히 합니다.',
      '유로로 맡기시겠어요, 찾으시겠어요? 점심시간(12시~14시)이 아니라 다행이네요.',
      '프랑스는 세금이 높다고들 하죠. 대신 거리의 가로수도, 센 강의 다리도 그 돈으로 서 있답니다.',
      '창구 뒤 액자는 1900년 만국박람회 때 사진이에요. 이 건물은 그보다 몇 해 젊습니다.',
      '통장에 돈이 붙어 있으면 매달 1일에 사회보장세가 먼저 다녀갑니다. 미리 말씀드려야 마음이 편하죠.',
    ],
    nyc: [
      'Next! — 아, 실례했습니다. 여기선 다들 바빠서 말이 먼저 튀어나와요. 무엇을 도와드릴까요?',
      '달러로 맡기시면 미국 기준금리를 그대로 드립니다. 연준이 올리면 저희도 올립니다 — 정직하게.',
      '세금은 세 번 붙습니다. 연방, 주, 시. 뉴욕에 사는 값이죠.',
      '현금을 그렇게 들고 다니시면 14번가에서 금방 가벼워집니다. 맡기세요.',
      '잔돈은 팁으로 두셔도 됩니다 — 농담입니다. 은행은 팁을 받지 않습니다. 아직은요.',
    ],
    dubai: [
      '어서 오세요. 이 은행은 소득세 걱정이 없는 곳이에요. 이자에서도 떼는 게 없고요.',
      '디르함은 달러에 묶여 있어요. 그래서 금리도 달러를 따라 움직입니다 — 지금은 연 4.15% 아래로 드려요.',
      '고향에 송금하실 거면 월급날은 피하세요. 환전소 줄이 몰 끝까지 서요.',
      '금요일 오전엔 지점이 짧게 열어요. 기도 시간 전에 오세요.',
      '현금으로 금을 사실 거면 영수증 꼭 받으세요. 공항에서 부가세가 돌아와요.',
    ],
  },
  rm: {
    tab: '송금', from: '보내는 통장', to: '받는 통장', here: '이 창구', web: '인터넷뱅킹', amt: '보낼 금액', norm: '일반 · 영업일 4일', fast: '급송 · 2시간',
    sendFee: '송금 수수료', foreignFee: '해외 은행 수수료 (중계 · 수취)', fastFee: '급송 수수료', margin: '환전 마진 {p}%', debit: '통장에서 빠질 돈', recv: '받는 통장에 들어갈 돈', rate: '적용 환율',
    cap: { seoul: '한국 외환 규정: 증빙 없이 건당 $5,000 · 해마다 $50,000까지', bkk: '태국: 하루 ฿2,000,000까지', hk: '홍콩: 하루 HK$1,500,000까지', paris: '', nyc: '', dubai: '', baba: '' },
    go: '보내기', pending: '보내는 중', none: '보내는 중인 돈이 없습니다.', eta: '{t} 도착 예정', etaNow: '곧 도착',
    note: '전신송금(SWIFT) — 수수료는 보내는 쪽이 모두 냅니다(OUR). 일반 송금은 은행 영업일로 4일 걸립니다 (예배일에는 은행도 쉽니다). 받은 돈은 그 나라 은행에서만 찾을 수 있고, 다른 나라 통장은 인터넷뱅킹으로 보낼 수 있습니다.',
    same: '보내는 통장과 받는 통장이 같습니다.', short: '통장 잔고가 모자랍니다 — 수수료까지 {n} 필요합니다.', tiny: '수수료를 빼면 보낼 돈이 남지 않습니다.',
    capPer: '건당 한도를 넘습니다 ({n}까지).', capDay: '오늘 한도를 넘습니다 (남은 한도 {n}).', capYear: '올해 한도를 넘습니다 (남은 한도 {n}).', done: '{to} 통장으로 {n} 송금 접수 — {eta}',
    arrive: [
      '[{bank}] 해외 송금 입금 {n} — 보낸 곳 {from}. 수수료는 보낸 쪽에서 모두 냈습니다(OUR). 전신 번호 {ref}.',
      '[{bank}] {from}에서 보낸 {n} — 방금 통장에 들어왔습니다. 전신 번호 {ref}.',
      '[{bank}] 입금 알림: 해외 송금 {n} ({from}). 환전은 보낸 은행 환율로 끝났습니다. 참조 {ref}.',
    ],
  },
  lv: {
    tab: '리브레 A', amt: '금액',
    desc: '나라가 금리를 정하는 프랑스의 비과세 저축통장입니다. 연 {r}% · 이자에도 잔고에도 세금이 없습니다. 넣는 돈은 {cap}까지. 이자는 보름(1일 · 16일) 단위로 셈해 윤회력의 해가 끝날 때 한 번 붙습니다 — 넣은 돈은 다음 보름부터 이자가 붙고, 뺀 돈은 그 보름 이자가 없습니다.',
    bal: '리브레 A 잔고', acc: '올해 쌓인 이자 (해가 끝날 때 붙음)', room: '더 넣을 수 있는 돈', put: '넣기', take: '빼기',
    over: '넣는 돈은 {cap}까지입니다 (남은 한도 {n}).', noCash: '지갑의 돈이 모자랍니다.', noBal: '리브레 A 잔고가 모자랍니다.',
    putDone: '리브레 A에 {n} 넣었습니다.', takeDone: '리브레 A에서 {n} 뺐습니다.',
    sms: [
      '[무에트 은행] 리브레 A 이자 {n} — 한 해 치가 붙었습니다. 세금은 한 푼도 떼지 않았습니다.',
      '[무에트 은행] 리브레 A 이자 {n} 입금 — 비과세. 잔고 {b}. Bonne année !',
    ],
    abroad: '파리 리브레 A {n}',
    next: '현실 날짜로 {d}부터 연 {r}%로 바뀝니다.',
    nextEst: '현실 날짜로 {d}부터 연 {r}% 안팎이 될 전망입니다. 공식 발표 전이라 달라질 수 있습니다.',
    rateSms: [
      '[무에트 은행] 오늘부터 리브레 A 금리가 연 {a}%에서 {b}%로 바뀌었습니다. 물가와 단기 금리를 따라 반년마다 다시 정해집니다.',
      '[무에트 은행] 리브레 A 금리 변경 안내: 연 {a}% → {b}%. 이자는 지금까지 그대로 셈하고, 오늘부터 새 금리로 쌓입니다.',
    ],
  },
};

const th: T190 = {
  rateC: { fr: 'ยูโรโซน', us: 'สหรัฐฯ', ae: 'สหรัฐอาหรับเอมิเรตส์', ec: 'เอกวาดอร์' },
  migSms: {
    paris: [
      '[ธนาคารมูแอ็ต] สาขาฌ็องเซลีเซเปิดแล้ว บัญชี{from}ที่คุณถือมาได้ย้ายมาเป็นบัญชีที่นี่ตั้งแต่วันนี้ — ยอดคงเหลือ {bal} ดอกเบี้ยตามอัตรานโยบายยูโรโซน (ปีละ {r}%) ภาษีเป็นไปตามกฎหมายฝรั่งเศส แวะมาดื่มกาแฟที่เคาน์เตอร์ได้นะคะ',
      '[ธนาคารมูแอ็ต] ขอบคุณที่รอค่ะ ย้ายบัญชี{from}มาเป็นบัญชีปารีสเรียบร้อย — ยอด {bal} ต่อจากนี้ฝากถอนเป็นยูโรได้เลย ดอกเบี้ยปีละ {r}% ภาษีหักทุกวันที่ 1 โดยกรมสรรพากรฝรั่งเศส',
    ],
    nyc: [
      '[ธนาคารออมทรัพย์เพรนเดอร์แกสต์] Welcome to New York. สาขายูเนียนสแควร์เปิดแล้ว ย้ายบัญชี{from}ที่คุณถือมาเป็นบัญชีที่นี่ให้แล้ว — ยอด {bal} ดอกเบี้ยตามอัตรานโยบายสหรัฐฯ (ปีละ {r}%) ภาษีแยกเป็นของรัฐบาลกลาง รัฐนิวยอร์ก และนครนิวยอร์ก',
      '[ธนาคารออมทรัพย์เพรนเดอร์แกสต์] ย้ายบัญชีเสร็จแล้ว — {from} → นิวยอร์ก ยอด {bal} ต่อจากนี้ฝากถอนเป็นดอลลาร์ ปีละ {r}% จำแค่วันที่ 15 เมษายนก็พอ (ล้อเล่นค่ะ ภาษีเราหักให้ทุกวันที่ 1)',
    ],
  },
  migTail: {
    paris: ' อนึ่ง ภาษีมรดกตอนเกิดใหม่ก็เป็นไปตามกฎหมายฝรั่งเศสแล้ว — เป็นการรับมรดกระหว่างคนนอกครอบครัว จึงเก็บ 60% ของส่วนที่เกิน €1,594 เงินก้อนใหญ่จะฝากไว้ที่ธนาคารบ้านเกิดก็ได้นะคะ',
    nyc: ' ภาษีมรดกตอนเกิดใหม่จะไม่เก็บ หากต่ำกว่าวงเงินยกเว้นของรัฐนิวยอร์ก ($7,350,000)',
  },
  teller: {
    paris: [
      'Bonjour ค่ะ บัตรคิวอยู่ตรงนั้น ไม่ต้องรีบนะคะ งานธนาคารที่ปารีสทำกันช้า ๆ อยู่แล้ว',
      'จะฝากหรือถอนเป็นยูโรคะ? โชคดีที่ไม่ใช่เวลาพักเที่ยง (12–14 น.)',
      'ใคร ๆ ก็ว่าภาษีฝรั่งเศสสูง แต่ต้นไม้ริมถนนกับสะพานแม่น้ำแซนก็ตั้งอยู่ได้ด้วยเงินนั้นแหละค่ะ',
      'รูปในกรอบหลังเคาน์เตอร์ถ่ายตอนงานเอกซ์โปปี 1900 ค่ะ ตึกนี้อายุน้อยกว่านั้นไม่กี่ปี',
      'ถ้ามีเงินในบัญชี ทุกวันที่ 1 เงินสมทบสังคมจะมาก่อนเสมอ บอกไว้ก่อนจะได้สบายใจค่ะ',
    ],
    nyc: [
      'Next! — อ้อ ขอโทษครับ ที่นี่ทุกคนรีบ เลยหลุดปากไปก่อน ให้ช่วยอะไรดีครับ',
      'ฝากเป็นดอลลาร์ได้ดอกเบี้ยตามอัตรานโยบายสหรัฐฯ เลยครับ เฟดขึ้น เราก็ขึ้น — ตรงไปตรงมา',
      'ภาษีมาสามชั้นครับ รัฐบาลกลาง รัฐ แล้วก็นคร ค่าอยู่นิวยอร์กครับ',
      'พกเงินสดเยอะขนาดนั้น เดินถนน 14 แป๊บเดียวก็เบาตัวครับ ฝากไว้ดีกว่า',
      'เศษเงินทิ้งไว้เป็นทิปก็ได้ — ล้อเล่นครับ ธนาคารไม่รับทิป ยังไม่รับ',
    ],
    dubai: [
      'ยินดีต้อนรับค่ะ ธนาคารนี้ไม่ต้องห่วงภาษีเงินได้ ดอกเบี้ยก็ไม่หักอะไร',
      'ดิรฮัมผูกกับดอลลาร์ ดอกเบี้ยเลยตามดอลลาร์ไป ตอนนี้ให้ต่ำกว่า 4.15% ต่อปี',
      'ถ้าจะโอนกลับบ้านเลี่ยงวันเงินเดือนออกนะคะ คิวร้านแลกเงินยาวถึงท้ายห้าง',
      'เช้าวันศุกร์สาขาเปิดสั้น ๆ มาก่อนเวลาละหมาดนะคะ',
      'ถ้าจะซื้อทองด้วยเงินสดอย่าลืมขอใบเสร็จ ไปขอคืนภาษีที่สนามบินได้',
    ],
  },
  rm: {
    tab: 'โอนเงิน', from: 'บัญชีต้นทาง', to: 'บัญชีปลายทาง', here: 'เคาน์เตอร์นี้', web: 'อินเทอร์เน็ตแบงก์กิ้ง', amt: 'จำนวนที่จะโอน', norm: 'ปกติ · 4 วันทำการ', fast: 'ด่วน · 2 ชั่วโมง',
    sendFee: 'ค่าธรรมเนียมโอน', foreignFee: 'ค่าธรรมเนียมธนาคารต่างประเทศ (ตัวกลาง · ผู้รับ)', fastFee: 'ค่าบริการด่วน', margin: 'ส่วนต่างอัตราแลกเปลี่ยน {p}%', debit: 'เงินที่จะหักจากบัญชี', recv: 'เงินที่เข้าบัญชีปลายทาง', rate: 'อัตราที่ใช้',
    cap: { seoul: 'กฎการแลกเปลี่ยนเงินตราต่างประเทศของเกาหลี: ไม่มีเอกสารประกอบ ครั้งละไม่เกิน $5,000 · ปีละ $50,000', bkk: 'ไทย: วันละไม่เกิน ฿2,000,000', hk: 'ฮ่องกง: วันละไม่เกิน HK$1,500,000', paris: '', nyc: '', dubai: '', baba: '' },
    go: 'โอน', pending: 'กำลังโอน', none: 'ไม่มีเงินที่กำลังโอน', eta: 'ถึงประมาณ {t}', etaNow: 'ใกล้ถึงแล้ว',
    note: 'โอนแบบ SWIFT — ผู้โอนจ่ายค่าธรรมเนียมทั้งหมด (OUR) การโอนปกติใช้เวลา 4 วันทำการ (วันนมัสการธนาคารก็หยุด) เงินที่ได้รับถอนได้ที่ธนาคารของประเทศนั้นเท่านั้น บัญชีต่างประเทศโอนผ่านอินเทอร์เน็ตแบงก์กิ้งได้',
    same: 'บัญชีต้นทางกับปลายทางเป็นบัญชีเดียวกัน', short: 'ยอดในบัญชีไม่พอ — รวมค่าธรรมเนียมต้องใช้ {n}', tiny: 'หักค่าธรรมเนียมแล้วไม่เหลือเงินโอน',
    capPer: 'เกินวงเงินต่อครั้ง (ไม่เกิน {n})', capDay: 'เกินวงเงินวันนี้ (เหลือ {n})', capYear: 'เกินวงเงินปีนี้ (เหลือ {n})', done: 'รับเรื่องโอน {n} ไปบัญชี{to} — {eta}',
    arrive: [
      '[{bank}] เงินโอนจากต่างประเทศเข้า {n} — จาก{from} ผู้โอนจ่ายค่าธรรมเนียมทั้งหมด (OUR) เลขอ้างอิง {ref}',
      '[{bank}] เงิน {n} ที่โอนจาก{from} เข้าบัญชีแล้ว เลขอ้างอิง {ref}',
      '[{bank}] แจ้งเงินเข้า: โอนต่างประเทศ {n} ({from}) แลกเงินตามอัตราของธนาคารต้นทางแล้ว อ้างอิง {ref}',
    ],
  },
  lv: {
    tab: 'Livret A', amt: 'จำนวน',
    desc: 'บัญชีออมทรัพย์ปลอดภาษีของฝรั่งเศสที่รัฐเป็นผู้กำหนดดอกเบี้ย ปีละ {r}% · ไม่มีภาษีทั้งดอกเบี้ยและยอดเงิน ฝากได้ไม่เกิน {cap} ดอกเบี้ยคิดทีละครึ่งเดือน (วันที่ 1 · 16) และเข้าบัญชีครั้งเดียวเมื่อสิ้นปีตามปฏิทินเวียนเกิด — เงินที่ฝากเริ่มได้ดอกเบี้ยในครึ่งเดือนถัดไป เงินที่ถอนจะไม่ได้ดอกเบี้ยของครึ่งเดือนนั้น',
    bal: 'ยอด Livret A', acc: 'ดอกเบี้ยสะสมปีนี้ (เข้าเมื่อสิ้นปี)', room: 'ฝากเพิ่มได้อีก', put: 'ฝาก', take: 'ถอน',
    over: 'ฝากได้ไม่เกิน {cap} (เหลือ {n})', noCash: 'เงินในกระเป๋าไม่พอ', noBal: 'ยอด Livret A ไม่พอ',
    putDone: 'ฝาก {n} เข้า Livret A แล้ว', takeDone: 'ถอน {n} จาก Livret A แล้ว',
    sms: [
      '[ธนาคารมูแอ็ต] ดอกเบี้ย Livret A ทั้งปี {n} เข้าบัญชีแล้ว ไม่หักภาษีแม้แต่สตางค์เดียว',
      '[ธนาคารมูแอ็ต] ดอกเบี้ย Livret A {n} เข้าแล้ว — ปลอดภาษี ยอด {b} Bonne année !',
    ],
    abroad: 'Livret A ที่ปารีส {n}',
    next: 'ตั้งแต่ {d} (วันที่ในโลกจริง) เปลี่ยนเป็นปีละ {r}%',
    nextEst: 'คาดว่าตั้งแต่ {d} (วันที่ในโลกจริง) จะอยู่ราวปีละ {r}% ยังไม่ประกาศอย่างเป็นทางการ อาจเปลี่ยนได้',
    rateSms: [
      '[ธนาคารมูแอ็ต] ตั้งแต่วันนี้ ดอกเบี้ย Livret A เปลี่ยนจากปีละ {a}% เป็น {b}% กำหนดใหม่ทุกครึ่งปีตามเงินเฟ้อและดอกเบี้ยระยะสั้น',
      '[ธนาคารมูแอ็ต] แจ้งเปลี่ยนดอกเบี้ย Livret A: ปีละ {a}% → {b}% ดอกเบี้ยที่ผ่านมาคิดตามเดิม ตั้งแต่วันนี้สะสมด้วยอัตราใหม่',
    ],
  },
};

const en: T190 = {
  rateC: { fr: 'Eurozone', us: 'US', ae: 'UAE', ec: 'Ecuador' },
  migSms: {
    paris: [
      '[Banque de la Mouette] Our Champs-Élysées branch is open. As of today the {from} account you carried here has been moved to an account with us — balance {bal}. Interest follows the Eurozone policy rate ({r}% a year); taxes follow French law. Coffee is on us at the counter.',
      '[Banque de la Mouette] Thank you for waiting. Your {from} account has been transferred to Paris — balance {bal}. Deposit and withdraw in euros from now on. {r}% a year; the French tax office takes its share on the 1st of each month.',
    ],
    nyc: [
      '[Prendergast Savings Bank] Welcome to New York. Our Union Square branch is open and the {from} account you brought has been moved here — balance {bal}. Interest follows the US policy rate ({r}% a year); federal, state and city taxes are charged separately.',
      '[Prendergast Savings Bank] Account transfer complete — {from} → New York, balance {bal}. Dollars from now on. {r}% a year. Just remember April 15th (kidding — we take the taxes on the 1st of every month).',
    ],
  },
  migTail: {
    paris: ' Note that the inheritance tax taken when you are reborn now follows French law too — as an heir outside the family, 60% of anything over €1,594. You may prefer to keep large sums in your home bank.',
    nyc: ' No estate tax is taken at rebirth below New York\'s exemption ($7,350,000).',
  },
  teller: {
    paris: [
      'Bonjour. Tickets are over there — no need to hurry. Banking in Paris is meant to be slow.',
      'Depositing or withdrawing euros? Lucky you came outside the lunch break (12 to 2).',
      'People say French taxes are high. They also keep the plane trees and the Seine bridges standing.',
      'The photo behind the counter is from the 1900 World Expo. This building is a few years younger.',
      'If there is money in the account, social levies come first on the 1st of every month. Better you hear it now.',
    ],
    nyc: [
      'Next! — oh, sorry. Everyone is in a hurry here; it slips out first. What can I do for you?',
      'Deposit dollars and you’ll earn the US policy rate, exactly. When the Fed raises rates, so do we — fair and square.',
      'Taxes come three times here: federal, state, city. The price of living in New York.',
      'Carry that much cash down 14th Street and you will be lighter by the corner. Leave it with us.',
      'You can leave the change as a tip — kidding. Banks do not take tips. Not yet.',
    ],
    dubai: [
      'Welcome. No income tax to worry about at this bank. Nothing taken from interest either.',
      'The dirham is pegged to the dollar, so our rates follow the dollar — just under 4.15% a year right now.',
      'If you\'re sending money home, avoid payday. The exchange queue runs to the end of the mall.',
      'On Friday mornings the branch opens only briefly. Come before prayer time.',
      'If you\'re buying gold with cash, keep the receipt. You get the VAT back at the airport.',
    ],
  },
  rm: {
    tab: 'Wire', from: 'From account', to: 'To account', here: 'this counter', web: 'online banking', amt: 'Amount to send', norm: 'Standard · 4 business days', fast: 'Urgent · 2 hours',
    sendFee: 'Wire fee', foreignFee: 'Foreign bank charges (intermediary · receiving)', fastFee: 'Urgent fee', margin: 'FX margin {p}%', debit: 'Debited from the account', recv: 'Credited to the other account', rate: 'Rate applied',
    cap: { seoul: 'Korean FX rules: without documents, $5,000 per transfer · $50,000 a year', bkk: 'Thailand: up to ฿2,000,000 a day', hk: 'Hong Kong: up to HK$1,500,000 a day', paris: '', nyc: '', dubai: '', baba: '' },
    go: 'Send', pending: 'In transit', none: 'Nothing in transit.', eta: 'arrives {t}', etaNow: 'arriving shortly',
    note: 'SWIFT wire — the sender pays all charges (OUR). A standard wire takes 4 business days (banks close on worship day too). Money received can be withdrawn only at a bank in the destination country. You can send money from overseas accounts using online banking.',
    same: 'The sending and receiving accounts are the same.', short: 'Not enough in the account — {n} needed including fees.', tiny: 'Nothing is left to send after fees.',
    capPer: 'Over the per-transfer limit (up to {n}).', capDay: 'Over today\'s limit ({n} left).', capYear: 'Over this year\'s limit ({n} left).', done: 'Wire of {n} to your {to} account accepted — {eta}',
    arrive: [
      '[{bank}] Incoming wire {n} — from {from}. All charges paid by the sender (OUR). Ref {ref}.',
      '[{bank}] {n} sent from {from} has just landed in your account. Ref {ref}.',
      '[{bank}] Credit alert: international wire {n} ({from}). Converted at the sending bank\'s rate. Ref {ref}.',
    ],
  },
  lv: {
    tab: 'Livret A', amt: 'Amount',
    desc: 'France’s tax-free savings account. The state sets the rate at {r}% a year · no tax on interest or the balance. Deposit limit: {cap}. Interest is calculated twice monthly (1st · 16th) and credited once when the Samsara year ends — deposits start earning interest next period, and withdrawals earn none for the period in which they’re made.',
    bal: 'Livret A balance', acc: 'Interest earned this year (paid at year’s end)', room: 'Room left to deposit', put: 'Deposit', take: 'Withdraw',
    over: 'Deposits are capped at {cap} ({n} left).', noCash: 'Not enough cash in your wallet.', noBal: 'Not enough in the Livret A.',
    putDone: 'Deposited {n} into the Livret A.', takeDone: 'Withdrew {n} from the Livret A.',
    sms: [
      '[Banque de la Mouette] A full year of Livret A interest, {n}, has been credited. Not a cent of tax taken.',
      '[Banque de la Mouette] Livret A interest {n} paid in — tax-free. Balance {b}. Bonne année !',
    ],
    abroad: 'Paris Livret A {n}',
    next: 'Changes to {r}% a year from {d} (real-world date).',
    nextEst: 'Expected to be around {r}% a year from {d} (real-world date) — not officially announced yet, so it may change.',
    rateSms: [
      '[Banque de la Mouette] From today the Livret A rate moves from {a}% to {b}% a year. It is reset every six months to follow inflation and short-term rates.',
      '[Banque de la Mouette] Livret A rate change: {a}% → {b}% a year. Interest so far is counted at the old rate; from today it builds at the new one.',
    ],
  },
};

export const X190: Record<Lang, T190> = { ko, th, en };
