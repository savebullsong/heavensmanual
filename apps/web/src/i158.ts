/**
 * 158차: 윤회력 · 생애 단계 · 병의 전조(증상 독백) · 떨어져 다친 몸(부상) · 도시마다 하나의 전망대(도심 내려다보기 · 미끄러짐)
 */
import type { Lang } from './i18n.ts';
import { X311 } from './i311.ts'; // 311차 바바오요
import type { Illness } from './i156b.ts';
import type { IllGroup, Stage } from './life.ts';
import { X230 } from './i230.ts'; // 230차 두바이 전망대 글

export type RoofCity = 'seoul' | 'bkk' | 'hk' | 'nyc' | 'paris' | 'dubai' | 'baba'; // 230차 두바이 마리나 스카이 라운지 // 188차 파리 지붕 테라스 // 187차 뉴욕 옥상 바
/** 158차 전망대 간판: 그 나라 말로만 (107차 · 120차 규칙) — 방콕은 태국어 위 · 영어 아래, 홍콩은 한자 위 · 영어 아래 */
export const ROOF_SIGN: Record<RoofCity, [string, string?]> = { seoul: ['하늘마루 전망대'], bkk: ['สกายการ์เดน รูฟท็อปบาร์', 'SKY GARDEN ROOFTOP BAR'], hk: ['天台', 'CAUSEWAY BAY ROOFTOP'], nyc: ['UNION SQUARE ROOFTOP'], paris: ['Le Toit du Rond-Point'], dubai: ['MARINA SKY LOUNGE', 'مارينا سكاي لاونج'], baba: ['MIRADOR RÍO MANSO', undefined] };
export interface T158 {
  calTip: string;
  stage: Record<Stage, string>;
  ageTag: string; diedTag: string; ageTip: string;
  // 병의 전조
  ailSick: string; ailSickDesc: string; lockSick: string; lockInj: string;
  sym: string[]; symLate: string[]; symGroup: Record<IllGroup, string[]>; symGood: string[]; symBad: string[];
  // 부상 · 병원
  ailInj: string; ailInjDesc: string; treatInj: string; treatInjDone: string; injToast: string;
  illName: Record<Illness, string>;
  checkBad: string[]; checkOk: string; consultHint: string;
  // 전망대
  roofName: Record<RoofCity, string>; roofSub: Record<RoofCity, string>; roofIn: Record<RoofCity, string>;
  roofTalk: Record<RoofCity, string[]>; roofDrink: string; roofDrank: string[]; roofListen: string; roofBye: string;
  edge: string[];
  diceTitle: string; diceSafe: string; diceSlip: string; slipFall: string; slipLive: string[]; slipDead: string;
  viewTitle: string; viewLooking: string; viewSome: string; viewNobody: string; viewBoss: string; viewYou: string; viewHint: string; viewClose: string;
}

const ko: T158 = {
  calTip: '윤회력 {y}년 {mo}월 {d}일 {t}\n현실 2시간이 하루, 현실 30일이 한 해. 일요일은 예배일 (금빛 날짜)',
  stage: { young: '청년', prime: '장년', old: '노년' },
  ageTag: '{s} · {n}세', diedTag: '향년 {n}세', ageTip: '이 몸의 나이 — 게임의 1년은 현실 30일',
  ailSick: '쇠약', ailSickDesc: '이유를 알 수 없다. 날마다 오르내린다 · 최대 체력 −{p}%', lockSick: '쇠약 {p}%', lockInj: '부상 {p}%',
  sym: [
    '호흡이 거칠다.', '자고 일어나도 피곤하다.', '계단 몇 개에 숨이 찬다.', '식은땀이 등줄기를 타고 내려간다.', '밥맛이 없다. 숟가락이 무겁다.',
    '거울 속 얼굴이 낯설게 핼쑥하다.', '한낮인데도 손끝이 차갑다.', '머리가 멍하다. 방금 무얼 하려 했더라.', '몸살 같은데, 몸살이 아니다.', '어지럽다. 잠깐 벽을 짚었다.',
    '밤새 뒤척였다. 꿈도 기억나지 않는다.', '고장 난 기계처럼 몸이 삐걱거린다.', '조금만 걸어도 다리가 후들거린다.', '이유 없이 서럽다.', '옷이 헐렁해졌다. 살이 빠졌나.',
    '오늘따라 햇빛이 무겁다.', '눈 밑이 거뭇하다.', '몸이 내 것이 아닌 것 같다.', '괜찮아질 거라고, 혼잣말을 했다.', '잠깐 앉았는데 일어나기가 싫다.',
    '몸무게는 줄었는데 몸은 더 무겁다.', '자꾸 하품이 난다. 졸린 것도 아닌데.',
  ],
  symLate: ['남은 날을 세어 보게 된다.', '보고 싶은 얼굴이 하나둘 떠오른다.', '이번 생에 못 한 일이 많다.', '바람 냄새가 유난히 선명하다. 마지막인 것처럼.', '몸이 자꾸 어딘가로 가라앉는다.', '두렵지 않다고 하면, 거짓말이다.'],
  symGroup: {
    cardio: ['가슴이 아프다.', '누가 손바닥으로 가슴을 누르는 것 같다.', '왼팔이 저리다.', '심장이 한 박자씩 건너뛴다.', '발목이 퉁퉁 부었다.', '누우면 숨이 더 차다.'],
    lung: ['기침이 멎지 않는다.', '가래에 붉은 실이 섞여 있다.', '숨을 깊이 쉬면 옆구리가 결린다.', '가슴 안에서 쌕쌕, 휘파람 소리가 난다.', '밤마다 열이 오른다.', '목소리가 쉬었다.'],
    gut: ['배가 아프다.', '무엇을 먹어도 명치가 쓰리다.', '한 숟가락만 먹었는데 속이 더부룩하다.', '오른쪽 갈비뼈 아래가 묵직하다.', '살갗이 조금 누레진 것 같다.', '등 한가운데가 깊게 아프다.'],
    blood: ['부딪친 적도 없는데 멍이 든다.', '잇몸에서 피가 났다.', '열이 오르락내리락한다.', '뼈마디가 쑤신다.', '작은 상처가 낫지 않는다.', '이불을 덮어도 오한이 든다.'],
    renal: ['몸이 붓는다. 반지가 빠지지 않는다.', '아무리 마셔도 목이 마르다.', '소변 색이 짙다.', '발끝이 저리다. 감각이 무디다.', '입에서 쇠 맛이 난다.', '허리 뒤쪽이 묵직하다.'],
    old: ['귀가 먹먹하다.', '무릎이 시리다.', '이름이 잘 떠오르지 않는다.', '낮잠이 길어졌다.', '하루가 점점 짧아진다.', '손이 조금씩 떨린다.'],
  },
  symGood: ['오늘은 좀 낫다.', '몸이 가볍다. 며칠 만인지.', '아침이 상쾌하다. 괜찮아진 걸까.', '오늘은 밥이 맛있다.', '숨이 편하다. 오랜만에.', '이대로 나으면 좋겠다.'],
  symBad: ['오늘은 일어나기도 힘들다.', '몸이 천근만근이다.', '어제보다 더 나쁘다.', '누가 몸속 불을 하나씩 끄는 것 같다.', '한 걸음이 한 시간 같다.', '숨 쉬는 것조차 일이다.'],
  // 170차 후속: 부상은 다친 까닭을 적지 않는 두루 쓰는 말 ('부상 40%' · 몸이 다쳤다. 병원 치료가 필요하다.) — 떨어짐 말고 다른 부상도 같은 줄
  ailInj: '부상 {p}%', ailInjDesc: '몸이 다쳤다. 병원 치료가 필요하다.', treatInj: '골절 · 타박상 치료 (깁스) {p}', treatInjDone: '깁스를 했다. 이제 몸이 제대로 아물 것이다.',
  injToast: '떨어진 몸 — 병원에서 치료하기 전엔 체력이 절반 넘게 차지 않는다.',
  illName: {
    heart: '관상동맥 질환', heartfail: '심부전', stroke: '뇌혈관 질환', aneurysm: '뇌동맥류', lung: '폐암', stomach: '위암', liver: '간암', pancreas: '췌장암', colon: '대장암',
    leukemia: '백혈병', pneumonia: '중증 폐렴', kidney: '말기 신부전', dengue: '중증 뎅기열', natural: '노쇠 — 기력이 다해 가는 몸', sepsis: '패혈증', cirrhosis: '간경화',
    diabetes: '당뇨 합병증', tb: '결핵', cholangio: '담관암',
  },
  checkBad: ['검사 결과가… 좋지 않습니다.', '{ill}입니다. 이미 많이 진행됐어요.', '할 수 있는 건 하겠습니다. 다만, 남은 시간을 소중히 쓰세요.'],
  checkOk: '특별한 이상은 없네요. 무리하지만 마세요.',
  consultHint: '혹시… 큰 병원에서 정밀 검사를 한번 받아 보세요.',
  roofName: { seoul: '하늘마루 전망대', bkk: '스카이 가든 루프톱 바', hk: '코즈웨이베이 옥상 (天台)', nyc: '유니언스퀘어 루프톱', paris: '롱푸앙 지붕 테라스' , dubai: X230.ko.roof.name, baba: X311.ko.roof.name },
  roofSub: { seoul: '전망대 안내원', bkk: '바텐더', hk: '빨래 너는 할머니', nyc: '바텐더', paris: '바텐더' , dubai: X230.ko.roof.sub, baba: X311.ko.roof.sub },
  roofIn: { seoul: '바람이 다르다. 도시가 발아래 펼쳐진다.', bkk: '뜨거운 바람. 발아래로 수쿰빗이 흐른다.', hk: '네온 철골 너머로 전차 종소리가 올라온다.', nyc: '찬 바람 너머로 광장의 구호가 희미하게 올라온다. 옥상마다 나무 물탱크가 서 있다.', paris: '함석 지붕 사이로 굴뚝 토관이 줄지어 섰다. 저 멀리 개선문이 보인다.' , dubai: X230.ko.roof.inn, baba: X311.ko.roof.inn },
  roofTalk: {
    seoul: ['하늘마루 전망대에 오신 걸 환영합니다. 난간 앞 발자국 표시에 서면 바로 밑이 보여요.', '난간에 기대지는 마세요. 작년에도… 아니, 아무것도 아니에요.', '밤에는 큰길이 불빛 강처럼 흘러요.', '헬기장은 표시만 있어요. 진짜 헬기는 안 와요.'],
    bkk: ['สวัสดีครับ. 노을 질 때가 제일 예쁩니다.', '난간 쪽 자리는 사진 찍기 좋죠. 대신 마시고 나서는 가지 마세요.', '여기서 보면 고가 열차가 장난감 같아요.', '취한 손님이 난간 너머로 몸을 내밀 때가 제일 무서워요.'],
    hk: ['젊은이, 여긴 내 빨래터야. 구경은 공짜고.', '난간이 낡았어. 기대지 마.', '전차 종소리가 여기까지 올라와. 땡땡.', '옛날엔 옥상마다 판잣집이 있었지. 다 사람 살던 데야.'],
    nyc: ['어서 와요. 여기선 광장이 무대처럼 보여요. 오늘은 무슨 시위인지 맞혀 볼래요?', '난간 앞 발자국 표시에 서면 바로 밑이 보여요. 대신 한 잔 마신 뒤엔 가지 마세요.', '저기 저 물탱크들, 아직도 다 써요. 백 년 된 것도 있대요.', '밤엔 맨홀마다 김이 올라와요. 저 밑에 하얀 게 산다는 얘기, 들어 봤어요?', '눈 오는 날 여기서 보면, 이 도시도 잠깐은 조용해요.'],
    paris: ['봉주르. 여기 굴뚝들 좀 보세요 — 토관 하나가 방 하나예요. 예전엔 다 불을 땠죠.', '난간 앞 발자국 표시에 서면 대로가 바로 밑이에요. 샴페인 마신 뒤엔 가지 마시고요.', '저 함석 지붕들, 백오십 년 동안 비를 막았어요. 여름엔 프라이팬처럼 달아오르지만.', '밤엔 저기 탑이 정각마다 반짝여요. 오 분 동안요.', '지붕 위가 파리의 두 번째 거리예요. 고양이랑 굴뚝 청소부만 아는.'],
    dubai: X230.ko.roof.lines, baba: X311.ko.roof.lines, // 230차
  },
  roofDrink: '칵테일 한 잔 ({p})', roofDrank: ['차가운 잔이 손바닥에 닿는다. 도시가 조금 덜 무겁다.', '라임 향이 코끝을 스친다. 이 높이에서 마시니 다르다.'], roofListen: '이야기 듣기', roofBye: '괜찮아요',
  edge: ['난간이 허리께밖에 오지 않는다.', '바람이 세다. 발밑을 조심해야 한다.', '아래를 보면 다리가 풀린다.', '여기서 떨어지면…', '난간 너머로 몸을 내밀면 위험하다.'],
  diceTitle: '발밑', diceSafe: '버텼다', diceSlip: '미끄러졌다!', slipFall: '발이 미끄러졌다—',
  slipLive: ['…살았다. 온몸이 부서질 듯 아프다.', '병원에 가야 한다.'], slipDead: '바닥이 너무 빨리 다가왔다.',
  viewTitle: '도심 내려다보기', viewLooking: '내려다보는 중…', viewSome: '지금 이 구역에 {n}명', viewNobody: '지금은 아무도 보이지 않는다', viewBoss: '우두머리', viewYou: '이 건물', viewHint: '끌어서 둘러보기', viewClose: '닫기',
};

const th: T158 = {
  calTip: 'ปฏิทินเวียนเกิด ปีที่ {y} เดือน {mo} วันที่ {d} {t}\n2 ชั่วโมงจริงเท่ากับหนึ่งวัน 30 วันจริงเท่ากับหนึ่งปี วันอาทิตย์เป็นวันนมัสการ (วันที่สีทอง)',
  stage: { young: 'วัยหนุ่มสาว', prime: 'วัยกลางคน', old: 'วัยชรา' },
  ageTag: '{s} · {n} ปี', diedTag: 'สิริอายุ {n} ปี', ageTip: 'อายุของร่างนี้ — หนึ่งปีในเกมคือ 30 วันจริง',
  ailSick: 'อ่อนเพลีย', ailSickDesc: 'ไม่รู้สาเหตุ ขึ้น ๆ ลง ๆ ทุกวัน · พลังชีวิตสูงสุด −{p}%', lockSick: 'อ่อนเพลีย {p}%', lockInj: 'บาดเจ็บ {p}%',
  sym: [
    'หายใจติดขัด', 'ตื่นมาก็ยังเหนื่อย', 'ขึ้นบันไดไม่กี่ขั้นก็หอบ', 'เหงื่อเย็นไหลลงกลางหลัง', 'ไม่อยากกินข้าว ช้อนหนักไปหมด',
    'หน้าในกระจกซูบจนแปลกตา', 'กลางวันแสก ๆ แต่ปลายนิ้วยังเย็น', 'หัวตื้อ ๆ เมื่อกี้จะทำอะไรนะ', 'ปวดเมื่อยเหมือนจะเป็นไข้ แต่ก็ไม่ใช่', 'เวียนหัว ต้องเอามือยันกำแพงไว้ครู่หนึ่ง',
    'พลิกตัวทั้งคืน จำความฝันไม่ได้เลย', 'ร่างกายลั่นเอี๊ยดอ๊าดเหมือนเครื่องจักรเสีย', 'เดินนิดเดียวขาก็สั่น', 'เศร้าขึ้นมาเฉย ๆ', 'เสื้อหลวมลง ผอมลงหรือเปล่านะ',
    'วันนี้แดดหนักอึ้งเป็นพิเศษ', 'ใต้ตาคล้ำ', 'รู้สึกเหมือนร่างนี้ไม่ใช่ของเรา', 'บอกตัวเองว่าเดี๋ยวก็ดีขึ้น', 'นั่งพักแป๊บเดียวก็ไม่อยากลุก',
    'น้ำหนักลดแต่ตัวกลับหนักขึ้น', 'หาวไม่หยุด ทั้งที่ไม่ได้ง่วง',
  ],
  symLate: ['เริ่มนับวันที่เหลือ', 'ใบหน้าที่อยากเจอผุดขึ้นมาทีละคน', 'ชาตินี้ยังมีเรื่องที่ไม่ได้ทำอีกมาก', 'กลิ่นลมชัดเป็นพิเศษ เหมือนเป็นครั้งสุดท้าย', 'ร่างกายจมลงไปที่ไหนสักแห่งเรื่อย ๆ', 'ถ้าบอกว่าไม่กลัว ก็คงโกหก'],
  symGroup: {
    cardio: ['เจ็บหน้าอก', 'เหมือนมีคนเอามือกดหน้าอกไว้', 'แขนซ้ายชา', 'หัวใจเต้นข้ามจังหวะ', 'ข้อเท้าบวมเป่ง', 'นอนลงแล้วยิ่งหอบ'],
    lung: ['ไอไม่หยุด', 'มีเส้นสีแดงปนอยู่ในเสมหะ', 'หายใจลึก ๆ แล้วเจ็บสีข้าง', 'ในอกมีเสียงหวีดวี้ด', 'ไข้ขึ้นทุกคืน', 'เสียงแหบ'],
    gut: ['ปวดท้อง', 'กินอะไรก็แสบลิ้นปี่', 'กินไปช้อนเดียวก็จุกแน่น', 'ใต้ชายโครงขวาหน่วง ๆ', 'ผิวเหมือนจะเหลืองขึ้นนิดหน่อย', 'ปวดลึก ๆ กลางหลัง'],
    blood: ['มีรอยช้ำทั้งที่ไม่ได้ชนอะไร', 'เลือดออกตามไรฟัน', 'ไข้ขึ้น ๆ ลง ๆ', 'ปวดตามข้อ', 'แผลเล็ก ๆ ไม่ยอมหาย', 'ห่มผ้าแล้วยังหนาวสั่น'],
    renal: ['ตัวบวม แหวนถอดไม่ออก', 'ดื่มเท่าไหร่ก็ยังคอแห้ง', 'ปัสสาวะสีเข้ม', 'ปลายเท้าชา รับความรู้สึกได้น้อยลง', 'ในปากมีรสเหล็ก', 'บั้นเอวด้านหลังหน่วง ๆ'],
    old: ['หูอื้อ', 'เข่าเสียว', 'นึกชื่อคนไม่ค่อยออก', 'งีบกลางวันนานขึ้น', 'วันหนึ่งสั้นลงเรื่อย ๆ', 'มือสั่นทีละนิด'],
  },
  symGood: ['วันนี้ค่อยยังชั่ว', 'ตัวเบา ไม่ได้รู้สึกแบบนี้มาหลายวัน', 'เช้านี้สดชื่น หายแล้วหรือเปล่านะ', 'วันนี้กินข้าวอร่อย', 'หายใจโล่ง นานแล้วที่ไม่ได้เป็นแบบนี้', 'ขอให้หายไปเลยแบบนี้'],
  symBad: ['วันนี้แค่ลุกขึ้นยังลำบาก', 'ตัวหนักเป็นพันชั่ง', 'แย่กว่าเมื่อวาน', 'เหมือนมีคนค่อย ๆ ดับไฟในตัวทีละดวง', 'ก้าวเดียวนานเหมือนชั่วโมง', 'แค่หายใจก็เหนื่อยแล้ว'],
  ailInj: 'บาดเจ็บ {p}%', ailInjDesc: 'ร่างกายบาดเจ็บ ต้องรักษาที่โรงพยาบาล', treatInj: 'รักษากระดูกหัก · ฟกช้ำ (ใส่เฝือก) {p}', treatInjDone: 'ใส่เฝือกแล้ว ทีนี้ร่างกายจะหายดีจริง ๆ',
  injToast: 'บาดเจ็บจากการตกที่สูง — พลังชีวิตจะฟื้นได้ไม่เกินครึ่งจนกว่าจะรับการรักษาที่โรงพยาบาล',
  illName: {
    heart: 'โรคหลอดเลือดหัวใจ', heartfail: 'ภาวะหัวใจล้มเหลว', stroke: 'โรคหลอดเลือดสมอง', aneurysm: 'หลอดเลือดสมองโป่งพอง', lung: 'มะเร็งปอด', stomach: 'มะเร็งกระเพาะอาหาร', liver: 'มะเร็งตับ', pancreas: 'มะเร็งตับอ่อน', colon: 'มะเร็งลำไส้ใหญ่',
    leukemia: 'มะเร็งเม็ดเลือดขาว', pneumonia: 'ปอดอักเสบรุนแรง', kidney: 'ไตวายระยะสุดท้าย', dengue: 'ไข้เลือดออกรุนแรง', natural: 'ความชรา — ร่างที่เรี่ยวแรงใกล้หมด', sepsis: 'ภาวะติดเชื้อในกระแสเลือด', cirrhosis: 'โรคตับแข็ง',
    diabetes: 'โรคแทรกซ้อนจากเบาหวาน', tb: 'วัณโรค', cholangio: 'มะเร็งท่อน้ำดี',
  },
  checkBad: ['ผลตรวจ… ไม่ค่อยดีครับ', 'คุณเป็น{ill}ครับ อาการลุกลามไปมากแล้ว', 'เราจะทำเท่าที่ทำได้ แต่ขอให้ใช้เวลาที่เหลืออย่างมีค่านะครับ'],
  checkOk: 'ไม่มีอะไรผิดปกติครับ อย่าหักโหมก็พอ',
  consultHint: 'ลอง… ไปตรวจละเอียดที่โรงพยาบาลใหญ่ดูนะครับ',
  roofName: { seoul: 'หอชมวิวฮานึลมารู', bkk: 'สกายการ์เดน รูฟท็อปบาร์', hk: 'ดาดฟ้าคอสเวย์เบย์ (天台)' , nyc: 'ดาดฟ้ายูเนียนสแควร์', paris: 'ดาดฟ้าเทอเรซรงปวง' , dubai: X230.th.roof.name, baba: X311.th.roof.name },
  roofSub: { seoul: 'พนักงานหอชมวิว', bkk: 'บาร์เทนเดอร์', hk: 'คุณยายตากผ้า', nyc: 'บาร์เทนเดอร์', paris: 'บาร์เทนเดอร์' , dubai: X230.th.roof.sub, baba: X311.th.roof.sub },
  roofIn: { seoul: 'ลมต่างจากข้างล่าง เมืองแผ่อยู่ใต้เท้า', bkk: 'ลมร้อนพัดมา สุขุมวิทไหลอยู่ใต้เท้า', hk: 'เสียงกระดิ่งรถรางลอยขึ้นมาข้ามโครงนีออน', nyc: 'เสียงตะโกนจากลานลอยมาจาง ๆ กับลมหนาว หลังคาทุกหลังมีถังน้ำไม้ตั้งอยู่', paris: 'ท่อปล่องไฟดินเผาเรียงรายระหว่างหลังคาสังกะสี ไกลออกไปเห็นประตูชัย' , dubai: X230.th.roof.inn, baba: X311.th.roof.inn },
  roofTalk: {
    seoul: ['ยินดีต้อนรับสู่หอชมวิวฮานึลมารูค่ะ ยืนตรงรอยเท้าหน้าราวกั้นจะเห็นข้างล่างพอดีค่ะ', 'อย่าพิงราวนะคะ ปีที่แล้วก็… เปล่าค่ะ ไม่มีอะไร', 'ตอนกลางคืนถนนใหญ่ไหลเป็นแม่น้ำแสงไฟ', 'ลานเฮลิคอปเตอร์มีแค่เครื่องหมายค่ะ ไม่มีเฮลิคอปเตอร์มาจริง'],
    bkk: ['สวัสดีครับ ตอนพระอาทิตย์ตกสวยที่สุด', 'ที่นั่งริมราวถ่ายรูปสวยครับ แต่ดื่มแล้วอย่าไปนะ', 'มองจากตรงนี้ รถไฟลอยฟ้าเหมือนของเล่น', 'ที่น่ากลัวที่สุดคือแขกเมาชะโงกตัวออกไปนอกราวกั้น'],
    hk: ['พ่อหนุ่ม ตรงนี้ลานตากผ้าของยาย ดูฟรี', 'ราวมันเก่าแล้ว อย่าพิง', 'เสียงกระดิ่งรถรางขึ้นมาถึงนี่ ติ๊ง ๆ', 'สมัยก่อนบนดาดฟ้าทุกตึกมีเพิงไม้ คนอยู่กันทั้งนั้น'],
    nyc: ['ยินดีต้อนรับ จากตรงนี้ลานข้างล่างดูเหมือนเวที วันนี้ลองทายไหมว่าประท้วงเรื่องอะไร', 'ยืนบนรอยเท้าหน้าราวจะเห็นข้างล่างพอดี แต่ดื่มแล้วอย่าไปนะ', 'ถังน้ำพวกนั้นยังใช้อยู่ทุกใบ บางใบอายุร้อยปี', 'กลางคืนไอน้ำพุ่งจากทุกท่อ เคยได้ยินไหมว่าข้างล่างมีตัวขาว ๆ อยู่', 'วันหิมะตก มองจากตรงนี้ เมืองนี้ก็เงียบได้สักพัก'],
    paris: ['บงชูร์ ดูปล่องไฟพวกนี้สิ ท่อดินเผาหนึ่งท่อคือหนึ่งห้อง สมัยก่อนจุดไฟกันทุกห้อง', 'ยืนบนรอยเท้าหน้าราวจะเห็นถนนใหญ่อยู่ใต้เท้าพอดี แต่ดื่มแชมเปญแล้วอย่าไปนะ', 'หลังคาสังกะสีพวกนั้นกันฝนมาร้อยห้าสิบปี หน้าร้อนร้อนอย่างกับกระทะ', 'กลางคืนหอคอยตรงโน้นจะกะพริบทุกต้นชั่วโมง ห้านาที', 'บนหลังคาคือถนนสายที่สองของปารีส มีแต่แมวกับช่างล้างปล่องไฟที่รู้'],
    dubai: X230.th.roof.lines, baba: X311.th.roof.lines, // 230차
  },
  roofDrink: 'ค็อกเทลหนึ่งแก้ว ({p})', roofDrank: ['แก้วเย็นแตะฝ่ามือ เมืองดูหนักน้อยลงนิดหนึ่ง', 'กลิ่นมะนาวแตะปลายจมูก ดื่มบนความสูงนี้รสชาติต่างไป'], roofListen: 'ฟังเรื่องเล่า', roofBye: 'ไม่เป็นไร',
  edge: ['ราวกั้นสูงแค่เอว', 'ลมแรง ต้องระวังเท้า', 'มองลงไปแล้วขาอ่อน', 'ถ้าตกจากตรงนี้…', 'ชะโงกตัวพ้นราวไปอันตราย'],
  diceTitle: 'ใต้เท้า', diceSafe: 'ทรงตัวไว้ได้', diceSlip: 'ลื่น!', slipFall: 'เท้าลื่น—',
  slipLive: ['…รอดมาได้ ปวดไปทั้งตัวเหมือนจะแหลก', 'ต้องไปโรงพยาบาล'], slipDead: 'พื้นเข้ามาใกล้เร็วเกินไป',
  viewTitle: 'มองเมืองจากที่สูง', viewLooking: 'กำลังมองลงไป…', viewSome: 'ตอนนี้ในย่านนี้มี {n} คน', viewNobody: 'ตอนนี้ไม่เห็นใครเลย', viewBoss: 'ตัวหัวหน้า', viewYou: 'ตึกนี้', viewHint: 'ลากเพื่อมองรอบ ๆ', viewClose: 'ปิด',
};

const en: T158 = {
  calTip: 'Samsara Calendar, Year {y}, Month {mo}, Day {d} {t}\n2 real hours make a day, 30 real days make a year. Sunday is the day of service (golden date)',
  stage: { young: 'Youth', prime: 'Prime', old: 'Old age' },
  ageTag: '{s} · Age {n}', diedTag: 'Died at {n}', ageTip: 'The age of this body — a game year is 30 real days',
  ailSick: 'Frailty', ailSickDesc: 'No known cause. Rises and falls by the day · Max HP −{p}%', lockSick: 'frailty {p}%', lockInj: 'injury {p}%',
  sym: [
    'Your breathing is rough.', 'You wake up tired anyway.', 'A few stairs and you are out of breath.', 'Cold sweat runs down your spine.', 'No appetite. The spoon feels heavy.',
    'The face in the mirror looks strangely gaunt.', 'Broad daylight, and your fingertips are cold.', 'Your head is foggy. What were you about to do?', 'It feels like the aches that come with a fever, but it’s something else.', 'Dizzy. You lean on the wall for a moment.',
    'You tossed and turned all night. No dreams you remember.', 'Your body creaks like a broken machine.', 'A short walk and your legs shake.', 'You feel sad for no reason.', 'Your clothes hang loose. Have you lost weight?',
    'The sunlight feels heavy today.', 'Dark circles under your eyes.', 'This body doesn\'t feel like yours.', 'It\'ll get better, you tell yourself.', 'You sat down for a moment and don\'t want to get up.',
    'You weigh less, yet your body feels heavier.', 'You keep yawning, though you aren\'t sleepy.',
  ],
  symLate: ['You find yourself counting the days left.', 'Faces you miss come to mind one by one.', 'So much left undone in this life.', 'The smell of the wind is unusually vivid. As if for the last time.', 'Your body keeps sinking somewhere.', 'Saying you aren\'t afraid would be a lie.'],
  symGroup: {
    cardio: ['Your chest hurts.', 'It feels like a palm pressing on your chest.', 'Your left arm is numb.', 'Your heart skips a beat now and then.', 'Your ankles have swollen up.', 'Lying down makes it harder to breathe.'],
    lung: ['The cough won\'t stop.', 'Red threads in what you cough up.', 'A deep breath stabs your side.', 'A whistling wheeze inside your chest.', 'Fever every night.', 'Your voice has gone hoarse.'],
    gut: ['Your stomach hurts.', 'Whatever you eat, the pit of your stomach burns.', 'One spoonful and you feel bloated.', 'A dull weight under your right ribs.', 'Your skin looks a little yellow.', 'A deep ache in the middle of your back.'],
    blood: ['Bruises appear though you hit nothing.', 'Your gums bled.', 'The fever comes and goes.', 'Your joints ache.', 'Small cuts won\'t heal.', 'Chills even under the blanket.'],
    renal: ['You\'re swelling. Your ring won\'t come off.', 'However much you drink, you\'re thirsty.', 'Your urine is dark.', 'Your toes tingle. You can barely feel them.', 'A metal taste in your mouth.', 'A heavy ache in your lower back.'],
    old: ['Your ears feel muffled.', 'Your knees ache in the cold.', 'Names don\'t come to you easily.', 'Your naps are getting longer.', 'The days keep getting shorter.', 'Your hands tremble a little.'],
  },
  symGood: ['A little better today.', 'Your body feels light. First time in days.', 'A fresh morning. Maybe it\'s passed?', 'Food tastes good today.', 'Breathing is easy. It\'s been a while.', 'If only it would heal like this.'],
  symBad: ['Even getting up is hard today.', 'Your body weighs a ton.', 'Worse than yesterday.', 'As if someone is putting out the lights inside you one by one.', 'Every step feels like an hour.', 'Even breathing is work.'],
  ailInj: 'Injury {p}%', ailInjDesc: 'Your body is hurt. You need hospital care.', treatInj: 'Fracture & bruise care (cast) {p}', treatInjDone: 'You got a cast. Now the body can heal properly.',
  injToast: 'Injured in a fall — your HP won’t recover beyond half until you get treatment at a hospital.',
  illName: {
    heart: 'coronary artery disease', heartfail: 'heart failure', stroke: 'cerebrovascular disease', aneurysm: 'a brain aneurysm', lung: 'lung cancer', stomach: 'stomach cancer', liver: 'liver cancer', pancreas: 'pancreatic cancer', colon: 'colon cancer',
    leukemia: 'leukemia', pneumonia: 'severe pneumonia', kidney: 'end-stage kidney failure', dengue: 'severe dengue', natural: 'frailty — a body running out of strength', sepsis: 'sepsis', cirrhosis: 'cirrhosis',
    diabetes: 'diabetic complications', tb: 'tuberculosis', cholangio: 'bile duct cancer',
  },
  checkBad: ['The results… aren\'t good.', 'It’s {ill}. It’s already at an advanced stage.', 'We\'ll do what we can. But please, spend the time you have well.'],
  checkOk: 'Nothing unusual. Just don\'t overdo it.',
  consultHint: 'Maybe… get a thorough checkup at a big hospital.',
  roofName: { seoul: 'Haneulmaru Observatory', bkk: 'Sky Garden Rooftop Bar', hk: 'Causeway Bay Rooftop (天台)', nyc: 'Union Square Rooftop', paris: 'Rond-Point Roof Terrace' , dubai: X230.en.roof.name, baba: X311.en.roof.name },
  roofSub: { seoul: 'Observatory guide', bkk: 'Bartender', hk: 'Grandma hanging laundry', nyc: 'Bartender', paris: 'Bartender' , dubai: X230.en.roof.sub, baba: X311.en.roof.sub },
  roofIn: { seoul: 'The wind is different up here. The city spreads below your feet.', bkk: 'A hot wind. Sukhumvit flows beneath your feet.', hk: 'Tram bells rise past the neon frames.', nyc: 'Faint chants rise from the square on the cold wind. Every roof has its wooden water tank.', paris: 'Rows of clay chimney pots stand between the zinc roofs. The Arc de Triomphe sits in the distance.' , dubai: X230.en.roof.inn, baba: X311.en.roof.inn },
  roofTalk: {
    seoul: ['Welcome to Haneulmaru Observatory. Stand on the footprints by the railing to see straight down.', 'Please don\'t lean on the railing. Last year… never mind.', 'At night the big road flows like a river of light.', 'The helipad is just paint. No helicopter ever comes.'],
    bkk: ['Sawasdee krub. Sunset is the best time up here.', 'The seats by the railing are great for taking photos. Just don’t go there after drinking.', 'From here the skytrain looks like a toy.', 'Scariest thing is a drunk guest leaning out over the railing.'],
    hk: ['Young one, this is my laundry spot. Looking is free.', 'The railing\'s old. Don\'t lean on it.', 'The tram bells reach all the way up here. Ding ding.', 'There used to be a wooden shack on every rooftop. People lived in every one of them.'],
    nyc: ['Welcome. From up here the square looks like a stage. Want to guess today\'s protest?', 'Stand on the footprints by the railing and you can see straight down. Just not after a drink.', 'Those water tanks are all still in use. Some are a hundred years old.', 'At night every manhole steams. Ever hear there\'s something white living down there?', 'On a snowy day, from up here, even this city goes quiet for a while.'],
    paris: ['Bonjour. Look at these chimneys — one clay pot per room. Every room had a fire once.', 'Stand on the footprints by the railing and the avenue is right below you. Not after the champagne, though.', 'Those zinc roofs have kept the rain out for a hundred and fifty years. In summer they cook like a frying pan.', 'At night the tower over there sparkles on the hour. Five minutes.', 'The rooftops are Paris’s second street. Only the cats and the chimney sweeps know it.'],
    dubai: X230.en.roof.lines, baba: X311.en.roof.lines, // 230차
  },
  roofDrink: 'A cocktail ({p})', roofDrank: ['The cold glass touches your palm. The city feels a little lighter.', 'A hint of lime. Drinking at this height tastes different.'], roofListen: 'Chat', roofBye: 'No thanks',
  edge: ['The railing only comes up to your waist.', 'The wind is strong. Watch your feet.', 'Looking down makes your legs go weak.', 'If you fell from here…', 'Leaning over the railing is dangerous.'],
  diceTitle: 'Footing', diceSafe: 'Steady', diceSlip: 'You slipped!', slipFall: 'Your foot slipped—',
  slipLive: ['…Alive. Every bone feels broken.', 'You need a hospital.'], slipDead: 'The ground came up too fast.',
  viewTitle: 'Looking down on the city', viewLooking: 'Looking down…', viewSome: '{n} people in this district now', viewNobody: 'Nobody in sight right now', viewBoss: 'Local terror', viewYou: 'This building', viewHint: 'Drag to look around', viewClose: 'Close',
};

export const X158: Record<Lang, T158> = { ko, th, en };
