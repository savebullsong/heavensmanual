/**
 * 260차 문구 — 단련장 사람들의 이름(호칭 + 이름) · 맡은 일 · 인사말
 *   헬스장 트레이너 · 복싱 코치 · 무에타이 크루 · 태권도 사범 · 영춘권 사부 · 사바트 교관
 *   이름은 도시마다 그 땅에 흔한 이름에서, 성별에 맞게, 건물마다 늘 같은 사람으로 (실존 인물 · 실제 가게 이름 아님)
 */
import type { Lang } from './i18n.ts';
import { BB_NAMES } from './i311.ts'; // 311차 바바오요
import type { DojoStyle } from './body259.ts';

/** 단련장 갈래 — 헬스장 · 복싱클럽 · 도장(도시마다 무술이 다르다) */
export type TrainerKind = 'gym' | 'boxing' | DojoStyle;
type NameCity = 'bkk' | 'seoul' | 'hk' | 'paris' | 'nyc' | 'dubai' | 'baba';

export interface Tx260 {
  /** 호칭 붙이기 — {n} 자리에 이름 (한국어: '박 사범' · 태국어: 'ซาบอมพัค' · 영어: 'Master Park') */
  title: Record<TrainerKind, string>;
  /** 이름표 아래 줄 — 맡은 일 · 이력 (이름의 호칭과 겹치지 않게) */
  sub: Record<TrainerKind, string[]>;
  /** 말을 걸면 메뉴 위에 — 그 무술다운 한마디 */
  hi: Record<TrainerKind, string[]>;
  /** 도시의 이름들 — 세 언어가 같은 순서 (서울 · 홍콩은 성으로 부른다) */
  names: Record<NameCity, { m: string[]; f: string[] }>;
}

export const X260: Record<Lang, Tx260> = {
  ko: {
    title: { gym: '{n} 트레이너', boxing: '{n} 코치', muay: '크루 {n}', tkd: '{n} 사범', wingchun: '{n} 사부', savate: '{n} 교관' },
    sub: {
      gym: ['근력 · 체력 담당', '자세 교정 담당', '감량 프로그램 담당', '재활 운동 담당'],
      boxing: ['전직 프로 복서', '아마추어 대표 출신', '링 위에서 20년', '미트 잡는 손이 빠르다'],
      muay: ['무에타이 사범', '무에타이 사범 · 은퇴한 선수', '무에타이 캠프 관장'],
      tkd: ['태권도 4단', '태권도 5단', '태권도 6단 · 관장', '태권도 4단 · 품새 담당'],
      wingchun: ['영춘권 전수자', '영춘권 · 목인장 담당', '영춘권 무관 주인'],
      savate: ['사바트(프랑스 킥복싱)', '사바트 · 은장갑', '사바트 클럽 주인'],
    },
    hi: {
      gym: [
        '오늘 하체 하는 날이에요. 도망 못 가요.',
        '물 먼저 드시고 시작하죠.',
        '자세 무너지면 무게 내립니다. 그게 여기 규칙이에요.',
        '어제 근육통 있었죠? 좋은 신호예요.',
        '숨 참지 마세요. 내쉬면서 올리는 거예요.',
        '스트레칭 건너뛰면 내일 계단에서 후회합니다.',
        '거울 보지 말고 발바닥을 느껴 보세요.',
      ],
      boxing: [
        '턱 당기고. 손은 얼굴 앞.',
        '줄넘기 세 라운드부터. 불평은 그다음에 들어 줄게.',
        '맞는 것도 연습이야. 눈 감지 마.',
        '원투, 원투. 발 멈추면 끝이다.',
        '글러브 끈 다시 묶어. 느슨하면 손목 나간다.',
        '오늘은 내가 미트 잡는다. 세게 쳐도 돼.',
        '링은 정직해. 연습한 만큼만 돌려준다.',
      ],
      muay: [
        '링에 오르기 전엔 와이크루부터. 인사 없이 싸우는 사람은 없다.',
        '무릎은 거짓말을 안 해. 천천히, 정확하게.',
        '정강이가 단단해질 때까지는 아파야 한다.',
        '숨 쉬어. 땀은 몸이 하는 말이야.',
        '클린치 들어오면 팔꿈치부터 생각해.',
        '오늘 줄넘기 천 번. 숫자는 내가 센다.',
        '(샌드백을 한 번 차 보이자 천장의 먼지가 내려앉는다)',
      ],
      tkd: [
        '차렷, 경례. 시작하겠습니다.',
        '발차기는 허리에서 나옵니다. 다리는 따라올 뿐이에요.',
        '기합 소리가 작아요. 다시.',
        '품새는 몸으로 쓰는 글씨예요. 또박또박.',
        '띠 다시 매세요. 매듭이 마음가짐입니다.',
        '앞차기 백 번. 숫자는 같이 셉니다.',
        '넘어지는 법부터 배워야 오래 합니다.',
      ],
      wingchun: [
        '중심선을 지켜라. 그게 전부다.',
        '힘을 빼라. 단단한 것부터 부러진다.',
        '목인장은 대답하지 않는다. 그래서 정직하지.',
        '손보다 마음이 먼저 나가야 한다.',
        '차 한 잔 하고 시작하지. 급할 것 없다.',
        '팔이 아니라 팔꿈치가 길을 연다.',
        '(찻잔을 내려놓는 손이 한 번도 흔들리지 않는다)',
      ],
      savate: [
        '봉주르. 신발 끈부터 확인하세요. 여기선 신발이 무기예요.',
        '발끝이 아니라 신발 앞코로 찹니다.',
        '우아하게, 그러나 빠르게. 그게 사바트예요.',
        '주먹과 발이 한 문장처럼 이어져야 해요.',
        '균형 잃으면 지는 거예요. 한 발로 서 보세요.',
        '땀 흘린 다음엔 크루아상 하나쯤은 괜찮아요.',
      ],
    },
    names: {
      bkk: { m: ['솜삭', '차이', '분', '퐁', '탄', '에크'], f: ['깨우', '렉', '폰', '앰', '누안', '집'] },
      seoul: { m: ['박', '김', '최', '정', '윤', '한', '서', '강'], f: ['박', '김', '최', '정', '윤', '한', '서', '강'] },
      hk: { m: ['웡', '람', '찬', '렁', '호', '쳉'], f: ['웡', '람', '찬', '렁', '호', '쳉'] },
      paris: { m: ['레오', '마르크', '앙투안', '니콜라', '위고'], f: ['클레르', '소피', '카미유', '엘로디', '마농'] },
      nyc: { m: ['마이크', '리코', '샘', '제이', '마커스'], f: ['타샤', '데이나', '니키', '로즈', '케이'] },
      dubai: { m: ['오마르', '카림', '유수프', '라미', '파리스'], f: ['레일라', '사라', '누르', '하나', '야스민'] }, baba: BB_NAMES.ko,
    },
  },
  th: {
    title: { gym: 'เทรนเนอร์{n}', boxing: 'โค้ช{n}', muay: 'ครู{n}', tkd: 'ซาบอม{n}', wingchun: 'ซือฟุ{n}', savate: 'โค้ช{n}' },
    sub: {
      gym: ['ดูแลกล้ามเนื้อและความฟิต', 'ดูแลการจัดท่าทาง', 'ดูแลโปรแกรมลดน้ำหนัก', 'ดูแลการออกกำลังฟื้นฟู'],
      boxing: ['อดีตนักมวยอาชีพ', 'อดีตนักมวยสากลสมัครเล่นทีมชาติ', 'อยู่บนเวทีมา 20 ปี', 'มือจับเป้าล่อไวมาก'],
      muay: ['ผู้ฝึกสอนมวยไทย', 'ผู้ฝึกสอนมวยไทย · อดีตนักชก', 'หัวหน้าค่ายมวยไทย'],
      tkd: ['เทควันโด ดั้งที่ 4', 'เทควันโด ดั้งที่ 5', 'เทควันโด ดั้งที่ 6 · เจ้าของสำนัก', 'เทควันโด ดั้งที่ 4 · ดูแลพุมเซ'],
      wingchun: ['ผู้สืบทอดหย่งชุน', 'หย่งชุน · ดูแลหุ่นไม้', 'เจ้าของสำนักหย่งชุน'],
      savate: ['ซาวัต (คิกบ็อกซิ่งฝรั่งเศส)', 'ซาวัต · นวมเงิน', 'เจ้าของสโมสรซาวัต'],
    },
    hi: {
      gym: [
        'วันนี้วันเล่นขานะ หนีไม่ได้แล้ว',
        'ดื่มน้ำก่อน แล้วค่อยเริ่ม',
        'ถ้าท่าผิด เราจะลดน้ำหนักที่ยกทันที นี่คือกฎของที่นี่',
        'เมื่อวานปวดกล้ามใช่ไหม สัญญาณดีนะ',
        'อย่ากลั้นหายใจ หายใจออกตอนยก',
        'ข้ามการยืดเส้น พรุ่งนี้จะเสียใจตอนขึ้นบันได',
        'อย่ามองกระจก ลองจับความรู้สึกที่ฝ่าเท้าดูนะ',
      ],
      boxing: [
        'เก็บคาง ยกมือขึ้นการ์ดบังหน้า',
        'กระโดดเชือกสามยกก่อน จะบ่นค่อยบ่นทีหลัง',
        'โดนต่อยก็คือการซ้อม อย่าหลับตา',
        'หนึ่งสอง หนึ่งสอง เท้าหยุดเมื่อไรจบ',
        'ผูกเชือกนวมใหม่ หลวมแล้วข้อมือพัง',
        'วันนี้ฉันจับเป้าเอง ต่อยแรงได้เลย',
        'เวทีซื่อตรง ซ้อมมาเท่าไรก็ได้คืนเท่านั้น',
      ],
      muay: [
        'ก่อนขึ้นเวทีต้องไหว้ครูก่อน ไม่มีใครชกโดยไม่ไหว้',
        'เข่าไม่เคยโกหก ช้า ๆ แต่แม่น',
        'หน้าแข้งจะแข็งได้ ต้องเจ็บก่อน',
        'หายใจไว้ เหงื่อคือเสียงของร่างกาย',
        'ถ้าโดนปล้ำ ให้คิดถึงศอกก่อน',
        'วันนี้กระโดดเชือกพันครั้ง ฉันนับเอง',
        '(เตะกระสอบให้ดูทีเดียว ฝุ่นบนเพดานร่วงลงมา)',
      ],
      tkd: [
        'ตรง ทำความเคารพ เริ่มได้',
        'ลูกเตะมาจากเอว ขาแค่ตามมา',
        'เสียงคีอัปเบาไป อีกครั้ง',
        'พุมเซคือการเขียนด้วยร่างกาย ทีละตัวให้ชัด',
        'ผูกสายคาดใหม่ ปมคือใจของเรา',
        'เตะหน้าร้อยครั้ง นับไปด้วยกัน',
        'ต้องหัดล้มให้เป็นก่อน ถึงจะเล่นได้นาน',
      ],
      wingchun: [
        'รักษาเส้นกลางไว้ นั่นคือทั้งหมด',
        'ผ่อนแรง ของแข็งหักก่อนเสมอ',
        'หุ่นไม้ไม่เคยตอบ มันจึงซื่อตรง',
        'ใจต้องออกไปก่อนมือ',
        'ดื่มชาสักถ้วยก่อนเริ่ม ไม่ต้องรีบ',
        'ไม่ใช่แขน แต่ศอกที่เปิดทาง',
        '(มือที่วางถ้วยชาไม่สั่นเลยสักครั้ง)',
      ],
      savate: [
        'บงชูร์ ตรวจเชือกรองเท้าก่อน ที่นี่รองเท้าคืออาวุธ',
        'ไม่ได้เตะด้วยปลายเท้า แต่เตะด้วยหัวรองเท้า',
        'สง่า แต่เร็ว นั่นคือซาวัต',
        'หมัดกับเท้าต้องต่อกันเหมือนประโยคเดียว',
        'เสียหลักเมื่อไรก็แพ้ ลองยืนขาเดียวดู',
        'เหงื่อออกแล้ว ครัวซองต์สักชิ้นก็ไม่เป็นไร',
      ],
    },
    names: {
      bkk: { m: ['สมศักดิ์', 'ชาย', 'บุญ', 'ป๋อง', 'ตั้น', 'เอก'], f: ['แก้ว', 'เล็ก', 'พร', 'แอม', 'นวล', 'จิ๊บ'] },
      seoul: { m: ['พัค', 'คิม', 'ชเว', 'ช็อง', 'ยุน', 'ฮัน', 'ซอ', 'คัง'], f: ['พัค', 'คิม', 'ชเว', 'ช็อง', 'ยุน', 'ฮัน', 'ซอ', 'คัง'] },
      hk: { m: ['หว่อง', 'หลำ', 'ชาน', 'เหลียง', 'โฮ', 'เจิ้ง'], f: ['หว่อง', 'หลำ', 'ชาน', 'เหลียง', 'โฮ', 'เจิ้ง'] },
      paris: { m: ['เลโอ', 'มาร์ก', 'อองตวน', 'นิโกลา', 'อูโก'], f: ['แคลร์', 'โซฟี', 'กามีย์', 'เอโลดี', 'มานง'] },
      nyc: { m: ['ไมค์', 'ริโก', 'แซม', 'เจย์', 'มาร์คัส'], f: ['ทาชา', 'เดนา', 'นิกกี้', 'โรส', 'เคย์'] },
      dubai: { m: ['โอมาร์', 'คาริม', 'ยูซุฟ', 'รามี', 'ฟาริส'], f: ['ไลลา', 'ซารา', 'นูร์', 'ฮานา', 'ยัสมิน'] }, baba: BB_NAMES.th,
    },
  },
  en: {
    title: { gym: 'Trainer {n}', boxing: 'Coach {n}', muay: 'Kru {n}', tkd: 'Master {n}', wingchun: 'Sifu {n}', savate: 'Coach {n}' },
    sub: {
      gym: ['Strength & conditioning', 'Posture coach', 'Weight-loss programs', 'Rehab training'],
      boxing: ['Former pro boxer', 'Former amateur national team member', 'Twenty years in the ring', 'Fast hands on the mitts'],
      muay: ['Muay Thai instructor', 'Muay Thai instructor · retired fighter', 'Head of the Muay Thai camp'],
      tkd: ['Taekwondo 4th dan', 'Taekwondo 5th dan', 'Taekwondo 6th dan · head of school', 'Taekwondo 4th dan · forms coach'],
      wingchun: ['Wing Chun lineage holder', 'Wing Chun · wooden dummy instructor', 'Head of the Wing Chun school'],
      savate: ['Savate (French kickboxing)', 'Savate · silver glove', 'Owner of the savate club'],
    },
    hi: {
      gym: [
        'Leg day today. No escaping it.',
        'Water first, then we start.',
        'Form breaks, the weight comes down. House rule.',
        'Sore from yesterday? Good sign.',
        'Don\'t hold your breath. Breathe out on the lift.',
        'Skip the stretch and the stairs will punish you tomorrow.',
        'Stop watching the mirror. Feel the soles of your feet.',
      ],
      boxing: [
        'Chin down. Hands up by your face.',
        'Three rounds of jump rope first. Then I’ll hear your complaints.',
        'Taking hits is practice too. Don\'t close your eyes.',
        'One-two, one-two. Feet stop, you\'re done.',
        'Retie those gloves. Loose laces wreck wrists.',
        'I\'ll hold the mitts today. Hit as hard as you like.',
        'The ring is honest. It gives back what you put in.',
      ],
      muay: [
        'Wai Kru before you step in the ring. Nobody fights without paying respect.',
        'Knees don\'t lie. Slow, and precise.',
        'Your shins have to hurt before they harden.',
        'Breathe. Sweat is your body talking.',
        'When they clinch, think elbows first.',
        'A thousand skips today. I\'ll do the counting.',
        '(One kick to the heavy bag and dust drifts down from the ceiling)',
      ],
      tkd: [
        'Attention. Bow. We begin.',
        'The kick comes from the hips. The leg just follows.',
        'Your kihap is too quiet. Again.',
        'Forms are handwriting with the body. Neat strokes.',
        'Retie your belt. The knot is your attitude.',
        'A hundred front kicks. We count together.',
        'Learn to fall first. That\'s how you last.',
      ],
      wingchun: [
        'Guard the centerline. That is everything.',
        'Relax. What’s rigid breaks first.',
        'The wooden dummy never answers. That\'s why it\'s honest.',
        'The mind goes out before the hand.',
        'Tea first. There\'s no hurry.',
        'Not the arm — the elbow opens the way.',
        '(The hand setting down the teacup never trembles)',
      ],
      savate: [
        'Bonjour. Check your laces. Here, the shoe is the weapon.',
        'You don\'t kick with your toes. You kick with the toe of the shoe.',
        'Elegant, but fast. That\'s savate.',
        'Fist and foot should run together like one sentence.',
        'Lose your balance, lose the bout. Try standing on one leg.',
        'After a good sweat, one croissant is allowed.',
      ],
    },
    names: {
      bkk: { m: ['Somsak', 'Chai', 'Boon', 'Pong', 'Tan', 'Ek'], f: ['Kaew', 'Lek', 'Porn', 'Am', 'Nuan', 'Jib'] },
      seoul: { m: ['Park', 'Kim', 'Choi', 'Jeong', 'Yoon', 'Han', 'Seo', 'Kang'], f: ['Park', 'Kim', 'Choi', 'Jeong', 'Yoon', 'Han', 'Seo', 'Kang'] },
      hk: { m: ['Wong', 'Lam', 'Chan', 'Leung', 'Ho', 'Cheng'], f: ['Wong', 'Lam', 'Chan', 'Leung', 'Ho', 'Cheng'] },
      paris: { m: ['Léo', 'Marc', 'Antoine', 'Nicolas', 'Hugo'], f: ['Claire', 'Sophie', 'Camille', 'Élodie', 'Manon'] },
      nyc: { m: ['Mike', 'Rico', 'Sam', 'Jay', 'Marcus'], f: ['Tasha', 'Dana', 'Nikki', 'Rose', 'Kay'] },
      dubai: { m: ['Omar', 'Karim', 'Yusuf', 'Rami', 'Faris'], f: ['Layla', 'Sara', 'Noor', 'Hana', 'Yasmin'] }, baba: BB_NAMES.en,
    },
  },
};

function hash(s: string): number { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

/** 260차: 단련장 사람 — 건물마다 늘 같은 사람 (이름 · 맡은 일). 인사말은 말을 걸 때마다 하나 */
export function trainerOf(kind: TrainerKind, city: string | undefined, building: string, sex: 'm' | 'f' | undefined, l: Lang): { name: string; sub: string; hi: string[] } {
  const X = X260[l], c = (city && city in X.names ? city : 'bkk') as NameCity, h = hash(`${building}|${kind}`);
  const pool = X.names[c][sex === 'f' ? 'f' : 'm'];
  const n = pool[h % pool.length], subs = X.sub[kind];
  return { name: X.title[kind].replace('{n}', n), sub: subs[(h >>> 8) % subs.length], hi: X.hi[kind] };
}
