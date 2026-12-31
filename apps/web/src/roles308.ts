/**
 * 308차 구인 광고의 자리(직무) — 같은 가게라도 시간마다 찾는 사람이 다르다.
 * 병원은 의사 · 간호사 · 원무 · 청소, 식당은 서빙 · 계산 · 주방보조 · 요리사 … 자리마다 시급 · 몸이 닳는 정도 · 쌓이는 피로가 다르다.
 * need: 그 특성이 있어야만 지원할 수 있다 (면허가 있는 자리) · like: 그 특성이면 붙기 쉽다 (여섯에 하나)
 * at: 이 갈래의 가게에서만 (없으면 그 업종 어디서나) · not: 이 갈래에서는 뺀다
 */
import type { Lang } from './i18n.ts';
import type { JobKind } from './jobs.ts';

export interface Role {
  id: string;
  /** 시급 배수 (업종의 시급 폭에 곱한다) */ pay: number;
  /** 몸이 닳는 정도 · 피로 배수 */ load: number; fat: number;
  /** 뽑힐 무게 */ w: number;
  need?: string[]; like?: string[]; at?: string[]; not?: string[];
  name: Record<Lang, string>; desc: Record<Lang, string>;
}
type A = [id: string, pay: number, load: number, fat: number, w: number, ko: string, th: string, en: string, dko: string, dth: string, den: string, x?: Pick<Role, 'need' | 'like' | 'at' | 'not'>];
const R = (a: A): Role => ({ id: a[0], pay: a[1], load: a[2], fat: a[3], w: a[4], name: { ko: a[5], th: a[6], en: a[7] }, desc: { ko: a[8], th: a[9], en: a[10] }, ...(a[11] ?? {}) });

const CLEAN = (id: string, w = 2, ko = '청소직', th = 'พนักงานทำความสะอาด', en = 'Cleaner', dko = '문 열기 전 한 번, 닫은 뒤 한 번. 바닥은 거짓말을 하지 않는다.', dth = 'ก่อนเปิดหนึ่งรอบ หลังปิดหนึ่งรอบ พื้นไม่เคยโกหก', den = 'Once before opening, once after closing. Floors never lie.'): Role => R([id, 0.8, 1.15, 1.2, w, ko, th, en, dko, dth, den]);

export const ROLES: Record<JobKind, Role[]> = {
  clinic: [
    R(['doctor', 3.6, 1, 1.1, 3, '의사', 'แพทย์', 'Doctor', '진료실 하나를 맡는다. 면허증 원본을 지참할 것. 하루에 환자 마흔 명, 웃는 얼굴은 선택.', 'ประจำห้องตรวจหนึ่งห้อง นำใบประกอบวิชาชีพตัวจริงมาด้วย คนไข้วันละสี่สิบคน รอยยิ้มแล้วแต่สะดวก', 'One consulting room is yours. Bring your original license. Forty patients a day; smiling is optional.', { need: ['doctor'], at: ['hospital', 'clinic', 'doctors'] }]),
    R(['dentist', 3.6, 1, 1, 3, '치과의사', 'ทันตแพทย์', 'Dentist', '충치와 신경치료. 환자가 손을 들면 멈추는 척이라도 할 것.', 'อุดฟันและรักษาราก ถ้าคนไข้ยกมือ อย่างน้อยก็ทำท่าหยุดหน่อย', 'Fillings and root canals. When a patient raises a hand, at least pretend to stop.', { need: ['doctor'], at: ['dentist'] }]),
    R(['vet', 3.2, 1, 1.1, 3, '수의사', 'สัตวแพทย์', 'Veterinarian', '환자는 물고, 보호자는 운다. 둘 다 진정시킬 줄 알아야 한다.', 'คนไข้กัด เจ้าของร้องไห้ ต้องปลอบได้ทั้งคู่', 'The patients bite and the owners cry. You must be able to calm both.', { need: ['doctor'], at: ['veterinary'] }]),
    R(['pharmacist', 3, 0.8, 0.8, 3, '약사', 'เภสัชกร', 'Pharmacist', '처방전 글씨를 읽을 수 있는 사람. 의사 면허도 받는다.', 'คนที่อ่านลายมือในใบสั่งยาออก รับใบอนุญาตแพทย์ด้วย', 'Someone who can read prescription handwriting. A medical license will do.', { need: ['doctor'], at: ['pharmacy', 'chemist'] }]),
    R(['nurse', 1.6, 1.15, 1.25, 4, '간호사', 'พยาบาล', 'Nurse', '주사, 붕대, 야간 호출. 뛰는 신발을 신고 올 것.', 'ฉีดยา พันแผล เรียกเวรดึก ใส่รองเท้าที่วิ่งได้มาด้วย', 'Injections, bandages, night calls. Wear shoes you can run in.', { need: ['nurse', 'doctor'], at: ['hospital', 'clinic', 'doctors', 'dentist', 'veterinary'] }]),
    R(['reception', 1.05, 0.8, 0.8, 4, '접수 · 사무직', 'ธุรการหน้าเคาน์เตอร์', 'Front desk', '번호표를 부르고 서류를 받는다. 이름을 세 번 불러도 오지 않으면 다음 사람.', 'เรียกบัตรคิวและรับเอกสาร เรียกชื่อสามครั้งแล้วไม่มาก็คนถัดไป', 'Call the numbers, take the forms. If someone doesn’t come after three calls, move on.', { like: ['excel'], not: ['pharmacy', 'chemist', 'optician'] }]),
    R(['drugsale', 1, 0.8, 0.8, 4, '매장 판매원', 'พนักงานขายหน้าร้าน', 'Shop assistant', '파스와 비타민은 앞, 비싼 것은 눈높이. 아프냐고 묻지 말고 어디가 아프냐고 물을 것.', 'แผ่นแปะกับวิตามินไว้ด้านหน้า ของแพงไว้ระดับสายตา อย่าถามว่าป่วยไหม ให้ถามว่าเจ็บตรงไหน', 'Patches and vitamins up front, the pricey stuff at eye level. Don’t ask if it hurts; ask where.', { at: ['pharmacy', 'chemist', 'optician'] }]),
    R(['clean', 0.85, 1.15, 1.2, 3, '청소직', 'พนักงานทำความสะอาด', 'Cleaner', '소독약 냄새에 익숙한 사람. 쓰레기통은 색깔별로 다르다. 노란 통은 장갑 없이 만지지 말 것.', 'คนที่ชินกับกลิ่นยาฆ่าเชื้อ ถังขยะแต่ละสีไม่เหมือนกัน ถังสีเหลืองห้ามจับมือเปล่า', 'You should be used to the smell of disinfectant. The bins are color-coded; never touch the yellow one bare-handed.']),
  ],
  food: [
    R(['chef', 1.9, 1.25, 1.4, 3, '요리사', 'พ่อครัว', 'Cook', '불 앞에 서는 자리. 칼은 자기 것을 가져와도 된다. 손님이 접시를 비우면 그게 월급의 반.', 'ตำแหน่งหน้าเตา เอามีดของตัวเองมาได้ ถ้าลูกค้ากินหมดจาน นั่นคือครึ่งหนึ่งของเงินเดือน', 'You stand at the fire. Bring your own knives if you like. An empty plate is half your wages.', { like: ['sashimi'] }]),
    R(['kitchen', 1.05, 1.15, 1.2, 5, '주방보조', 'ผู้ช่วยครัว', 'Kitchen hand', '양파 두 자루부터 시작한다. 우는 것은 양파 때문이라고 해 두자.', 'เริ่มจากหอมหัวใหญ่สองกระสอบ ถ้าร้องไห้ก็บอกว่าเพราะหอมแล้วกัน', 'It starts with two sacks of onions. If you cry, blame the onions.']),
    R(['server', 1, 1, 1, 6, '서빙직원', 'พนักงานเสิร์ฟ', 'Server', '접시 넷을 한 손에. 뜨겁다는 말은 손님에게만 한다.', 'ถือสี่จานด้วยมือเดียว คำว่าร้อนไว้พูดกับลูกค้าเท่านั้น', 'Four plates in one hand. “It’s hot” is only for customers.', { like: ['parttime'] }]),
    R(['cashier', 0.95, 0.75, 0.75, 4, '계산원', 'แคชเชียร์', 'Cashier', '마감 때 십 원까지 맞아야 집에 간다.', 'ตอนปิดร้านเงินต้องตรงทุกสตางค์ถึงได้กลับบ้าน', 'You go home when the till matches to the last coin.', { like: ['excel', 'parttime'] }]),
    R(['dish', 0.85, 1.1, 1.15, 4, '설거지', 'ล้างจาน', 'Dishwasher', '뜨거운 물과 끝나지 않는 접시. 말 거는 사람은 없다. 그게 좋은 사람도 있다.', 'น้ำร้อนกับจานที่ไม่มีวันหมด ไม่มีใครคุยด้วย บางคนชอบแบบนั้น', 'Hot water and plates without end. Nobody talks to you. Some people like that.']),
    R(['rider', 1.2, 1.2, 1.3, 3, '배달원', 'พนักงานส่งอาหาร', 'Delivery rider', '국물은 흘리지 않는다. 길은 외운다. 비 오는 날은 조금 더 준다고 했다. 말로만.', 'น้ำซุปห้ามหก ทางต้องจำ วันฝนตกบอกว่าจะเพิ่มให้ แค่บอก', 'Never spill the soup. Learn the streets. They said rainy days pay more. They said.', { like: ['cabbie', 'sprinter'] }]),
  ],
  cafe: [
    R(['barista', 1.2, 0.95, 1, 5, '바리스타', 'บาริสตา', 'Barista', '우유 거품으로 그림을 그린다. 나뭇잎까지는 필수, 백조는 수당 없음.', 'วาดรูปด้วยฟองนม ใบไม้คือบังคับ หงส์ไม่มีเงินเพิ่ม', 'Draw in milk foam. The leaf is required; the swan earns nothing extra.']),
    R(['baker', 1.55, 1.2, 1.3, 4, '제빵사', 'คนทำขนมปัง', 'Baker', '새벽 네 시 출근. 도시가 자는 동안 도시의 아침을 굽는다.', 'เข้างานตีสี่ อบมื้อเช้าของเมืองขณะที่เมืองยังหลับ', 'Start at four in the morning. You bake the city’s breakfast while the city sleeps.', { at: ['bakery'] }]),
    R(['cashier', 0.95, 0.75, 0.75, 5, '계산원', 'แคชเชียร์', 'Cashier', '이름을 물어 컵에 적는다. 철자는 틀려도 된다. 틀리는 편이 낫다.', 'ถามชื่อแล้วเขียนบนแก้ว สะกดผิดได้ ผิดยิ่งดี', 'Ask the name, write it on the cup. Misspelling is fine. Preferred, even.', { like: ['parttime'] }]),
    R(['scoop', 1, 1.05, 1.05, 4, '아이스크림 담당', 'คนตักไอศกรีม', 'Scooper', '손목이 튼튼한 사람. 세 숟갈째 맛보는 손님에게는 웃으며 계산대를 가리킬 것.', 'คนข้อมือแข็งแรง ลูกค้าที่ขอชิมคำที่สามให้ยิ้มแล้วชี้ไปที่แคชเชียร์', 'Strong wrists wanted. On the third free sample, smile and point at the till.', { at: ['ice_cream'] }]),
    R(['dish', 0.85, 1, 1.05, 3, '컵 닦기 · 정리', 'ล้างแก้ว · เก็บโต๊ะ', 'Busser', '두고 간 우산과 이어폰은 카운터 아래 상자에. 두고 간 사람은 내보내기.', 'ร่มกับหูฟังที่ลืมไว้ใส่กล่องใต้เคาน์เตอร์ ส่วนคนที่ลืมกลับบ้านก็เชิญออก', 'Forgotten umbrellas and earphones go in the box under the counter. Forgotten people go outside.']),
  ],
  bar: [
    R(['bartender', 1.4, 1, 1.1, 4, '바텐더', 'บาร์เทนเดอร์', 'Bartender', '술보다 이야기를 더 많이 받는다. 둘 다 흘리지 말 것.', 'รับเรื่องเล่ามากกว่ารับออเดอร์เหล้า ห้ามทำหกทั้งคู่', 'You’ll take more stories than orders. Spill neither.', { like: ['poledancer'] }]),
    R(['server', 1, 1.05, 1.1, 5, '홀 서빙', 'พนักงานเสิร์ฟ', 'Floor server', '쟁반을 들고 춤추는 사람들 사이를 지난다. 춤은 추지 않는다.', 'ถือถาดเดินผ่านคนที่กำลังเต้น แต่ห้ามเต้น', 'Carry a tray through people dancing. Don’t dance.']),
    R(['bouncer', 1.5, 1.3, 1.2, 3, '문지기', 'การ์ดหน้าร้าน', 'Doorman', '들여보낼 사람과 돌려보낼 사람을 얼굴로 가린다. 주먹은 마지막에.', 'ดูหน้าแล้วรู้ว่าใครเข้าได้ใครต้องกลับ หมัดไว้ใช้ท้ายสุด', 'Tell from a face who comes in and who goes home. Fists last.', { like: ['fighter', 'mafia', 'soldier', 'kendo'] }]),
    R(['snack', 1.1, 1.1, 1.15, 4, '안주 담당', 'ครัวกับแกล้ม', 'Snack cook', '새벽 두 시에 가장 바쁘다. 튀김기 앞은 한겨울에도 여름이다.', 'ยุ่งที่สุดตอนตีสอง หน้าหม้อทอดเป็นหน้าร้อนแม้กลางฤดูหนาว', 'Busiest at two in the morning. It’s always summer in front of the fryer.']),
    CLEAN('clean', 2, '마감 청소', 'ทำความสะอาดหลังปิด', 'Closing cleaner', '깨진 잔, 짝 잃은 귀걸이, 누군가의 전화번호. 마지막 것은 버린다.', 'แก้วแตก ต่างหูข้างเดียว เบอร์โทรของใครสักคน อย่างสุดท้ายทิ้งไปเลย', 'Broken glasses, a single earring, somebody’s phone number. Throw out the last one.'),
  ],
  hotel: [
    R(['front', 1.25, 0.8, 0.9, 4, '프런트 직원', 'พนักงานต้อนรับ', 'Front desk clerk', '방 열쇠와 미소. 예약이 사라진 손님 앞에서도 미소.', 'กุญแจห้องกับรอยยิ้ม แม้ต่อหน้าแขกที่การจองหายไปก็ยังต้องยิ้ม', 'Room keys and a smile. The smile stays even when the booking has vanished.', { like: ['interpreter', 'excel'] }]),
    R(['room', 0.95, 1.2, 1.25, 5, '객실 청소', 'แม่บ้านห้องพัก', 'Room attendant', '침대 하나에 칠 분. 팁은 베개 밑에 있을 때도 있고, 편지일 때도 있다.', 'เตียงละเจ็ดนาที ทิปบางทีอยู่ใต้หมอน บางทีเป็นจดหมาย', 'Seven minutes a bed. Sometimes there’s a tip under the pillow. Sometimes it’s a letter.']),
    R(['bell', 1, 1.2, 1.15, 4, '벨보이', 'พนักงานยกกระเป๋า', 'Bellhop', '가방은 무겁고 손님은 가볍게 말한다.', 'กระเป๋าหนัก แต่แขกพูดเบา ๆ ว่านิดเดียว', 'The bags are heavy. The guests say they’re light.']),
    R(['night', 1.2, 0.8, 1.3, 3, '야간 근무', 'พนักงานกะดึก', 'Night clerk', '새벽 세 시의 로비를 지킨다. 아무도 오지 않는 것이 일이다.', 'เฝ้าล็อบบี้ตอนตีสาม งานคือการที่ไม่มีใครมา', 'Guard the lobby at three in the morning. The job is that nobody comes.', { like: ['soldier'] }]),
    R(['breakfast', 1.3, 1.1, 1.2, 3, '조식 조리', 'ครัวอาหารเช้า', 'Breakfast cook', '달걀 이백 개를 네 가지로. 껍질은 하나도 들어가지 않게.', 'ไข่สองร้อยฟองทำสี่แบบ ห้ามมีเปลือกแม้แต่ชิ้นเดียว', 'Two hundred eggs, four ways. Not one bit of shell.']),
  ],
  office: [
    R(['teller', 1.05, 0.8, 0.9, 5, '창구 직원', 'พนักงานหน้าเคาน์เตอร์', 'Teller', '남의 돈을 세는 일. 하루 종일 세도 내 것은 늘지 않는다.', 'งานนับเงินคนอื่น นับทั้งวันของตัวเองก็ไม่เพิ่ม', 'Counting other people’s money. Count all day; yours won’t grow.', { like: ['excel'], at: ['bank', 'bureau_de_change', 'insurance'] }]),
    R(['account', 1.5, 0.8, 1, 4, '회계 담당', 'พนักงานบัญชี', 'Accountant', '표 계산이 되는 사람. 숫자가 맞을 때까지 불은 꺼지지 않는다.', 'คนที่ใช้ตารางคำนวณเป็น ไฟไม่ดับจนกว่าตัวเลขจะตรง', 'Someone who can handle a spreadsheet. The lights stay on until the numbers agree.', { need: ['excel', 'elite'] }]),
    R(['clerk', 1, 0.8, 0.9, 6, '사무 보조', 'ผู้ช่วยธุรการ', 'Office assistant', '복사, 전화, 커피. 셋 중에 전공은 커피.', 'ถ่ายเอกสาร รับโทรศัพท์ ชงกาแฟ วิชาเอกคือกาแฟ', 'Copies, calls, coffee. You major in coffee.', { like: ['excel'] }]),
    R(['call', 0.95, 0.85, 1.1, 4, '전화 상담원', 'พนักงานรับสาย', 'Call agent', '화난 목소리를 하루 예순 통. 끊은 뒤에 한숨 쉬는 것은 자유.', 'เสียงโกรธวันละหกสิบสาย วางแล้วจะถอนหายใจก็ตามสบาย', 'Sixty angry voices a day. Sighing after you hang up is allowed.', { like: ['pacifist', 'interpreter'] }]),
    R(['guard', 1.05, 1.05, 1.1, 3, '경비원', 'ยาม', 'Security guard', '서 있는 일. 여덟 시간 동안 아무 일도 일어나지 않게 서 있는 일.', 'งานยืน ยืนแปดชั่วโมงเพื่อไม่ให้เกิดอะไรขึ้น', 'Standing. Standing for eight hours so that nothing happens.', { like: ['soldier', 'fighter', 'kendo'] }]),
    CLEAN('clean', 2, '사무실 청소', 'ทำความสะอาดสำนักงาน', 'Office cleaner', '모두 퇴근한 뒤에 출근한다. 책상 위의 가족사진은 건드리지 않는다.', 'เข้างานหลังทุกคนกลับ รูปครอบครัวบนโต๊ะห้ามแตะ', 'You arrive when everyone leaves. Don’t touch the family photos on the desks.'),
  ],
  massage: [
    R(['therapist', 1.25, 1.2, 1.25, 6, '마사지사', 'หมอนวด', 'Massage therapist', '엄지로 남의 하루를 푼다. 자기 어깨는 스스로.', 'ใช้นิ้วโป้งคลายวันทั้งวันของคนอื่น ไหล่ตัวเองก็จัดการเอง', 'Undo someone else’s day with your thumbs. Your own shoulders are your problem.']),
    R(['foot', 1.1, 1.1, 1.15, 4, '발 마사지', 'นวดเท้า', 'Foot massage', '발은 얼굴보다 솔직하다. 간지럼 타는 손님은 두 배로 조심할 것.', 'เท้าซื่อสัตย์กว่าใบหน้า ลูกค้าที่จั๊กจี้ต้องระวังเป็นสองเท่า', 'Feet are more honest than faces. Be twice as careful with ticklish customers.']),
    R(['reception', 0.9, 0.75, 0.8, 4, '카운터', 'แคชเชียร์หน้าร้าน', 'Reception', '예약을 받고 차를 낸다. 목소리는 낮게, 음악보다 낮게.', 'รับจองและเสิร์ฟชา เสียงเบา ๆ เบากว่าเพลง', 'Take bookings, serve tea. Keep your voice low — lower than the music.', { like: ['interpreter'] }]),
    R(['towel', 0.8, 1.15, 1.2, 3, '수건 · 세탁', 'ซักผ้าขนหนู', 'Towels & laundry', '하루 삼백 장. 접는 각이 틀리면 다시 삼백 장.', 'วันละสามร้อยผืน พับมุมไม่ตรงก็พับใหม่อีกสามร้อย', 'Three hundred a day. Fold the corners wrong and it’s three hundred more.']),
  ],
  repair: [
    R(['mech', 1.4, 1.2, 1.2, 5, '정비사', 'ช่าง', 'Mechanic', '소리만 듣고 고장을 맞히는 사람. 손톱 밑은 포기할 것.', 'คนที่ฟังเสียงก็รู้ว่าเสียตรงไหน เรื่องซอกเล็บทำใจไว้เลย', 'Someone who can name the fault by ear. Give up on clean fingernails.', { like: ['builder'] }]),
    R(['help', 0.9, 1.15, 1.2, 5, '정비 보조', 'ผู้ช่วยช่าง', 'Workshop hand', '십 미리 가져와. 아니, 그 옆의 것. 그 일을 하루 종일.', 'เอาเบอร์สิบมา ไม่ใช่ อันข้าง ๆ แบบนั้นทั้งวัน', '“Pass the ten-mil. No, the one next to it.” All day.']),
    R(['stock', 0.85, 1.1, 1, 4, '부품 창고', 'คลังอะไหล่', 'Parts storeroom', '나사 사천 종류의 자리를 외운다. 하나가 비면 사장이 먼저 안다.', 'จำที่อยู่ของน็อตสี่พันแบบ หายไปตัวเดียวเถ้าแก่รู้ก่อน', 'Learn where four thousand kinds of screws live. If one goes missing, the boss knows first.']),
    R(['desk', 0.95, 0.8, 0.8, 3, '접수', 'รับงานหน้าร้าน', 'Service desk', '얼마냐고 묻는 사람에게 봐야 안다고 답하는 자리.', 'ตำแหน่งที่ตอบคนถามราคาว่าต้องดูก่อน', 'People ask how much. You say, “We’ll have to take a look.”']),
  ],
  laundry: [
    R(['iron', 1.15, 1.15, 1.2, 5, '다림질', 'รีดผ้า', 'Presser', '김 속에서 남의 주름을 편다.', 'รีดรอยยับของคนอื่นกลางไอน้ำ', 'You press out other people’s creases in a cloud of steam.']),
    R(['counter', 0.95, 0.8, 0.8, 5, '접수', 'รับผ้าหน้าร้าน', 'Counter', '주머니를 반드시 뒤진다. 영수증, 동전, 가끔 반지.', 'ต้องล้วงกระเป๋าทุกครั้ง ใบเสร็จ เหรียญ บางทีก็แหวน', 'Always check the pockets. Receipts, coins, sometimes a ring.']),
    R(['deliver', 1.05, 1.1, 1.15, 3, '배달', 'ส่งผ้า', 'Delivery', '다린 옷을 구김 없이 들고 다섯 층. 승강기는 고장이다.', 'ถือผ้ารีดแล้วขึ้นห้าชั้นไม่ให้ยับ ลิฟต์เสีย', 'Carry pressed clothes up five floors without a crease. The lift is broken.', { like: ['sprinter', 'cabbie'] }]),
  ],
  tailor: [
    R(['cutter', 1.7, 0.95, 1, 3, '재단사', 'ช่างตัดเสื้อ', 'Cutter', '한 번 자르면 되돌릴 수 없는 일. 재는 것은 두 번, 자르는 것은 한 번.', 'งานที่ตัดแล้วเอาคืนไม่ได้ วัดสองครั้ง ตัดครั้งเดียว', 'Work you can’t take back. Measure twice, cut once.']),
    R(['mend', 1.15, 0.95, 1, 5, '수선', 'ซ่อมเสื้อผ้า', 'Alterations', '늘어난 허리는 말없이 늘려 준다. 이유는 묻지 않는다.', 'เอวที่ขยายก็ขยายให้เงียบ ๆ ไม่ถามเหตุผล', 'When a waist has grown, let it out quietly. Don’t ask why.']),
    R(['counter', 0.9, 0.75, 0.8, 4, '접수', 'รับงานหน้าร้าน', 'Counter', '언제 되냐는 물음에 늘 내일이라고 답하지 않는 사람.', 'คนที่ไม่ตอบว่าพรุ่งนี้ทุกครั้งที่ถูกถามว่าเมื่อไหร่เสร็จ', 'Someone who doesn’t say “tomorrow” every time they’re asked.']),
  ],
  beauty: [
    R(['stylist', 1.7, 1, 1.1, 4, '미용사', 'ช่างทำผม', 'Stylist', '사진과 똑같이 해 달라는 손님에게 사진 속 사람이 아니라고 말하지 않는 기술.', 'ศิลปะในการไม่บอกลูกค้าว่าเขาไม่ใช่คนในรูปที่เอามาให้ดู', 'The art of not telling a customer they aren’t the person in the photo.', { at: ['hairdresser'] }]),
    R(['shampoo', 0.95, 1.05, 1.1, 5, '샴푸 · 보조', 'สระผม · ผู้ช่วย', 'Shampoo assistant', '물 온도는 손목으로 잰다. 가려운 데 없냐고 꼭 물을 것.', 'วัดอุณหภูมิน้ำด้วยข้อมือ ต้องถามเสมอว่าคันตรงไหนไหม', 'Test the water on your wrist. Always ask if anywhere itches.', { at: ['hairdresser'] }]),
    R(['nail', 1.35, 0.85, 1, 4, '네일 담당', 'ช่างทำเล็บ', 'Nail artist', '손톱 열 개에 두 시간. 이야기는 덤.', 'สิบเล็บสองชั่วโมง เรื่องคุยแถมให้', 'Ten nails, two hours. The conversation is free.', { not: ['hairdresser'] }]),
    R(['sales', 1.05, 0.8, 0.85, 4, '판매원', 'พนักงานขาย', 'Sales assistant', '거울 앞에서 한 톤 밝은 것을 권한다. 언제나 한 톤 밝은 것.', 'แนะนำเฉดที่สว่างขึ้นหนึ่งระดับหน้ากระจกเสมอ', 'At the mirror, suggest one shade lighter. Always one shade lighter.', { not: ['hairdresser'] }]),
    R(['reception', 0.9, 0.75, 0.8, 3, '예약 담당', 'รับจองคิว', 'Bookings', '예약장부는 목숨처럼. 오지 않은 이름에는 줄을 긋는다.', 'สมุดจองสำคัญเท่าชีวิต ชื่อที่ไม่มาให้ขีดฆ่า', 'Guard the appointment book with your life. Cross out the names that never came.']),
  ],
  dept: [
    R(['sales', 1.05, 0.9, 1, 6, '매장 판매원', 'พนักงานขาย', 'Sales assistant', '입어 보시라고 말하는 일. 사지 않아도 웃는 일.', 'งานชวนให้ลองใส่ และยิ้มแม้เขาไม่ซื้อ', 'Say “try it on.” Smile even if they don’t buy.', { like: ['parttime'] }]),
    R(['cashier', 0.95, 0.75, 0.8, 4, '계산원', 'แคชเชียร์', 'Cashier', '포장지는 세 번 접는다. 가격표는 꼭 뗀다. 선물이라면 더욱.', 'กระดาษห่อพับสามทบ ป้ายราคาต้องแกะ ยิ่งเป็นของขวัญยิ่งต้องแกะ', 'Fold the paper three times. Remove the price tag. Especially if it’s a gift.', { like: ['excel'] }]),
    R(['stock', 0.9, 1.2, 1.15, 4, '창고 정리', 'จัดคลังสินค้า', 'Stockroom', '손님이 볼 수 없는 절반의 매장. 거기에도 순서가 있다.', 'อีกครึ่งของร้านที่ลูกค้าไม่เห็น ที่นั่นก็มีลำดับของมัน', 'The half of the shop customers never see. It has an order of its own.', { like: ['builder'] }]),
    R(['guard', 1.15, 1, 1.05, 3, '보안요원', 'รปภ.', 'Security', '두꺼운 외투를 입은 한여름 손님을 눈여겨본다.', 'จับตาลูกค้าที่ใส่เสื้อโค้ตหนากลางหน้าร้อน', 'Keep an eye on the customer in a heavy coat in midsummer.', { like: ['soldier', 'fighter', 'klepto'] }]),
    R(['manager', 1.8, 0.8, 1.1, 2, '층 관리자', 'ผู้จัดการชั้น', 'Floor manager', '한 층의 불만이 모두 이 책상으로 온다.', 'ข้อร้องเรียนทั้งชั้นมาที่โต๊ะนี้', 'Every complaint on the floor ends up at this desk.', { need: ['elite', 'excel'], at: ['mall', 'department_store', 'furniture'] }]),
  ],
  gym: [
    R(['trainer', 1.6, 1.3, 1.3, 4, '트레이너', 'เทรนเนอร์', 'Trainer', '하나만 더, 라고 말하고 세 개를 더 시키는 사람.', 'คนที่บอกว่าอีกครั้งเดียว แล้วให้ทำอีกสามครั้ง', 'Someone who says “one more” and means three.', { like: ['fighter', 'kendo', 'soldier', 'sprinter'] }]),
    R(['desk', 0.95, 0.75, 0.8, 5, '안내 데스크', 'เคาน์เตอร์ต้อนรับ', 'Front desk', '일월에 등록한 사람의 얼굴을 이월에도 기억할 것.', 'จำหน้าคนที่สมัครเดือนมกราให้ได้ถึงเดือนกุมภา', 'Remember in February the faces that signed up in January.']),
    CLEAN('clean', 4, '기구 · 바닥 청소', 'เช็ดเครื่อง · ถูพื้น', 'Equipment cleaner', '땀은 주인이 없다. 닦는 사람만 있다.', 'เหงื่อไม่มีเจ้าของ มีแต่คนเช็ด', 'Sweat has no owner. Only someone who wipes it up.'),
  ],
  cinema: [
    R(['ticket', 1, 0.75, 0.8, 5, '매표', 'ขายตั๋ว', 'Box office', '가운데 자리는 없다고 하루에 백 번 말한다.', 'พูดวันละร้อยครั้งว่าที่นั่งตรงกลางเต็มแล้ว', 'Say “no seats left in the middle” a hundred times a day.', { like: ['parttime'] }]),
    R(['snack', 0.95, 0.95, 1, 5, '매점', 'ขายป๊อปคอร์น', 'Concessions', '옥수수 냄새가 머리카락에 밴다. 개가 좋아한다.', 'กลิ่นข้าวโพดติดผม หมาชอบ', 'The smell of popcorn gets into your hair. Dogs like it.']),
    R(['project', 1.5, 0.75, 0.9, 2, '영사 기사', 'ช่างฉาย', 'Projectionist', '같은 영화를 마흔 번 본다. 마흔한 번째에 처음 우는 사람도 있다.', 'ดูหนังเรื่องเดิมสี่สิบรอบ บางคนเพิ่งร้องไห้รอบที่สี่สิบเอ็ด', 'You’ll watch the same film forty times. Some people first cry on the forty-first.', { like: ['excel'] }]),
    CLEAN('clean', 3, '상영관 청소', 'ทำความสะอาดโรง', 'Usher & cleaner', '불이 켜지면 칠 분. 울고 있는 손님은 마지막에 깨운다.', 'ไฟสว่างแล้วมีเวลาเจ็ดนาที ลูกค้าที่ยังร้องไห้ให้ปลุกคนสุดท้าย', 'Seven minutes once the lights come up. Leave the crying customer for last.'),
  ],
  shop: [
    R(['cashier', 1, 0.8, 0.85, 6, '계산원', 'แคชเชียร์', 'Cashier', '봉투 필요하세요. 이 말을 꿈에서도 한다.', 'รับถุงไหมคะ พูดแม้ในฝัน', '“Need a bag?” You’ll say it in your dreams.', { like: ['parttime'] }]),
    R(['stock', 0.95, 1.1, 1.05, 5, '진열 담당', 'จัดเรียงสินค้า', 'Shelf stocker', '날짜가 가까운 것은 앞으로. 사람도 그렇다.', 'ของใกล้หมดอายุไว้ข้างหน้า คนก็เหมือนกัน', 'What expires soonest goes to the front. Same with people.']),
    R(['night', 1.3, 0.85, 1.35, 4, '야간 근무', 'กะดึก', 'Night shift', '새벽 손님은 셋이다. 취한 사람, 못 자는 사람, 이미 죽은 것 같은 사람.', 'ลูกค้าตอนดึกมีสามแบบ คนเมา คนนอนไม่หลับ และคนที่ดูเหมือนตายไปแล้ว', 'Night customers come in three kinds: drunk, sleepless, and seemingly already dead.', { like: ['parttime'] }]),
    R(['store', 0.9, 1.2, 1.15, 3, '창고 정리', 'จัดคลัง', 'Stockroom', '허리보다 무릎으로 들 것. 허리는 하나뿐이다.', 'ยกด้วยเข่า อย่าใช้หลัง หลังมีแค่อันเดียว', 'Lift with your knees, not your back. You only have the one.', { like: ['builder'] }]),
  ],
  airport: [
    R(['ground', 1, 1, 1, 5, '지상직', 'พนักงานภาคพื้น', 'Ground staff', '지연을 알리는 목소리. 비행기는 늦어도 목소리는 늦지 않는다.', 'เสียงแจ้งความล่าช้า เครื่องบินช้าได้ แต่เสียงช้าไม่ได้', 'You are the voice that announces delays. Planes may be late; the voice never is.', { like: ['excel', 'interpreter'] }]),
    R(['interp', 1.45, 0.8, 0.9, 3, '통역 안내', 'ล่ามประจำสนามบิน', 'Interpreter desk', '길 잃은 사람에게는 모든 말이 외국어다.', 'สำหรับคนหลงทาง ทุกภาษาคือภาษาต่างประเทศ', 'To someone who is lost, every language is foreign.', { need: ['interpreter'] }]),
    R(['bags', 0.75, 1.3, 1.3, 4, '수하물 작업', 'ขนกระเป๋า', 'Baggage handler', '깨지는 물건이라고 적힌 가방부터 조심한다. 나머지는 조금만 조심한다.', 'กระเป๋าที่เขียนว่าแตกง่ายระวังก่อน ที่เหลือระวังนิดหน่อย', 'Be careful with the bags marked fragile. Be a little careful with the rest.', { like: ['builder', 'soldier'] }]),
    CLEAN('clean', 3, '환경미화', 'ทำความสะอาดอาคารผู้โดยสาร', 'Terminal cleaner', '떠나는 사람의 발자국과 돌아온 사람의 발자국을 같은 걸레로 닦는다.', 'เช็ดรอยเท้าคนที่จากไปกับคนที่กลับมาด้วยไม้ถูอันเดียวกัน', 'You mop the footprints of those leaving and those returning with the same mop.'),
  ],
};
/** 그 가게가 이 시각 찾는 자리 — 모두에게 같다 (공고의 주사위 h) */
export function roleFor(kind: JobKind, poi: string, h: number): Role {
  const pool = ROLES[kind].filter((r) => (!r.at || r.at.includes(poi)) && !r.not?.includes(poi)), sum = pool.reduce((a, r) => a + r.w, 0);
  let x = (h >>> 0) % Math.max(1, sum);
  for (const r of pool) { if (x < r.w) return r; x -= r.w; }
  return pool[pool.length - 1] ?? ROLES[kind][0];
}
export const roleOf = (kind: string, id?: string): Role | null => (ROLES as Record<string, Role[]>)[kind]?.find((r) => r.id === id) ?? null;
export const roleOk = (r: Role, tk?: string) => !r.need || (!!tk && r.need.includes(tk));
/** 347차: 잘 맞는 특성이면 여섯에 하나 (예전 둘에 하나의 3분의 1) */
const LIKE_P = 1 / 6;
/** 붙을 확률: 면허가 있는 자리는 그 면허면 바로 (특성의 약속) · 잘 맞는 특성은 LIKE_P · 그 밖은 원래 주사위 */
export const roleP = (r: Role | null, tk: string | undefined, base: number) => (!r || base <= 0 ? base : r.need && roleOk(r, tk) ? 1 : r.like && tk && r.like.includes(tk) ? Math.max(base, LIKE_P) : base);
