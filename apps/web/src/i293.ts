/**
 * 293차 문구 — 의뢰는 윤회력 이틀에 하나 (장부회 · 테메나크 같이) · 테메나크 상황실의 문자 임무 목록 · 임무 다섯 가지
 *   (수배범 체포 · 구역 순찰(지점 여럿 · 두목) · 매장 경비 · 요인 경호 · 실종자 수색) · 메모의 '다음 의뢰까지'.
 */
import type { Lang } from './i18n.ts';

export type TmKind = 'bounty' | 'patrol' | 'guard' | 'vip' | 'search' | 'raid'; // 294차 거점 단속 (인스턴스)

export interface T293 {
  /** 다음 의뢰까지 ({t} 남은 윤회력 시간) — 장부회 보스 · 테메나크 접수대 · 메모 */
  gateBl: string[]; gateTm: string[]; memoNext: string;
  /** 임무 이름 (메모 · 목록) */
  kind: Record<TmKind, string>;
  /** 상황실 문자 목록 */
  listIntro: string[]; listTail: string; listToast: string; take: string;
  reply: string[]; ack: Record<TmKind, string[]>; expire: string[];
  /** 접수대: 상황실 목록이 문자로 가 있다 */
  deskSame: string;
  /** 목록 한 줄 ({area} 구역 · {pay} 보수 · {due} 기한 · {n} 지점 수 · {shop} 가게 · {min} 분 · {who} 사람 · {from} · {to}) */
  patrolLine: string; guardLine: string; vipLine: string; searchLine: string;
  /** 순찰 */
  patrolNext: string; leadName: string; patrolBark: string[]; leadBark: string[];
  /** 매장 경비 */
  guardStart: string; guardWave: string[]; guardFar: string; guardFail: string; guardTimer: string; guardDone: string;
  robberBark: string[]; ownerThanks: string[];
  /** 요인 경호 — 의뢰인 */
  clients: string[]; clientTag: string; vipPick: string[]; vipGo: string; vipWait: string[]; vipAmbush: string[]; vipHurt: string[];
  vipDown: string; vipLost: string; vipDone: string[]; ambBark: string[]; vipNoFight: string[];
  /** 실종자 수색 */
  lost: string[]; searchTag: string; searchHint: string; searchFound: string; lostTalk: string[][]; searchDone: string;
  searchHeld: string; heldBark: string[];
}

export const X293: Record<Lang, T293> = {
  ko: {
    gateBl: ['좀 쉬어. 다음 일은 {t} 뒤에 준다. 너무 자주 움직이면 눈에 띄어.', '방금 한 건 끝낸 놈한테 또 맡기진 않아. {t} 뒤에 연락하지.'],
    gateTm: ['다음 임무는 {t} 뒤에 배정됩니다. 요원 순번이 한 바퀴 돌아야 해서요.', '방금 한 건 끝내셨잖아요. 쉬는 것도 일입니다. {t} 뒤에 연락드리죠.'],
    memoNext: '다음 의뢰까지 {t}',
    kind: { bounty: '수배범 체포', patrol: '구역 순찰', guard: '매장 경비', vip: '요인 경호', search: '실종자 수색', raid: '거점 단속' },
    listIntro: ['테메나크 상황실입니다. 지금 배정할 수 있는 임무입니다.', '상황실입니다. 오늘 게시판에서 이 구역 것만 추렸습니다.', '요원님, 새 임무가 들어왔습니다. 하나 골라 주세요.'],
    listTail: '번호로 답장 주세요. 사무실 접수대에서도 같은 목록으로 고르실 수 있습니다.',
    listToast: '새 임무 {n}건',
    take: '{n} 맡기',
    reply: ['{n}번 맡겠습니다.', '{n}번으로 하죠. 지금 갑니다.', '{n}번, 접수 부탁합니다.'],
    ack: {
      bounty: ['접수했습니다. 수배범 위치는 지도에 찍어 드렸어요. 먼저 말로 해 보세요.', '확인. 산 채로 넘기시면 체포 수당이 붙습니다.'],
      patrol: ['접수. 첫 지점을 찍어 드렸습니다. 한 곳에서 끝나지 않을 수도 있어요.', '확인했습니다. 무리가 흩어지면 다음 지점을 바로 보내 드리죠.'],
      guard: ['접수. 가게 주인이 기다리고 있습니다. 자리를 비우시면 안 됩니다.', '확인. 강도 예고 전화가 진짜인지는 가 보시면 압니다.'],
      vip: ['접수. 의뢰인은 약속 장소 문 앞에 계실 겁니다. 의뢰인 몸이 먼저입니다.', '확인했습니다. 걸음이 느린 분이니 너무 앞서 가지 마세요.'],
      search: ['접수. 마지막으로 본 곳 근처를 찍어 드렸습니다. 정확한 자리는 모릅니다.', '확인. 가족들이 많이 놀라 있습니다. 찾으면 바로 연락 주세요.'],
      raid: ['접수. 건물 위치 보냈습니다. 혼자 들어가시는 겁니다. 각오하세요.'],
    },
    expire: ['이번 목록은 다른 요원들에게 넘겼습니다. 다음 건도 보내 드리죠.', '답이 없으셔서 이번 건들은 돌렸습니다. 괜찮습니다, 다음에 또 연락드려요.'],
    deskSame: '상황실에서 보낸 목록 그대로입니다.',
    patrolLine: '{area} 순찰 — 무장한 무리 신고 · 지점 {n}곳 · 보수 {pay} · 기한 {due}',
    guardLine: '{shop} 매장 경비 — 강도 예고 전화 · {min}분 · 보수 {pay} · 기한 {due}',
    vipLine: '요인 경호 — {who} · {from} → {to} · 보수 {pay} · 기한 {due}',
    searchLine: '실종자 수색 — {who} · {area} · 보수 {pay} · 기한 {due}',
    patrolNext: '남은 놈들이 다른 골목으로 빠졌다 — 다음 지점 ({n}/{m})',
    leadName: '무리 두목',
    patrolBark: ['테메나크 개가 여기까지 냄새를 맡았네.', '배지 떼고 가면 살려는 준다.', '혼자야. 둘러싸.', '우리 골목에 순찰 같은 건 필요 없어.', '저 배지, 오늘 내 술값 하자.'],
    leadBark: ['내 애들을 건드렸다고?', '이 골목 주인은 나야. 배지는 기념품으로 받아 두지.', '순찰이 끝나는 건 네가 쓰러질 때야.'],
    guardStart: '{shop} 앞 — 경비를 시작한다. {min}분만 버티면 된다.',
    guardWave: ['…오토바이 소리. 복면 쓴 놈들이 내린다.', '골목에서 뛰어나오는 그림자들 — 가게 쪽이다.', '또 온다. 이번엔 더 많다.'],
    guardFar: '가게에서 너무 멀어졌다 — 돌아가야 한다',
    guardFail: '자리를 비운 사이 가게가 털렸다.',
    guardTimer: '매장 경비 · {t}',
    guardDone: '경비 끝 — 가게 주인이 문밖까지 나와 고개를 숙인다.',
    robberBark: ['비켜, 경비 따위.', '금고만 털면 끝이야.', '저놈부터 눕혀!', '셔터 내리기 전에 끝내!'],
    ownerThanks: ['살았습니다. 정말… 고맙습니다.', '내일도 와 주시면 좋겠네요. 아니, 매일요.', '보험 회사보다 그쪽이 낫네요.'],
    clients: ['증언을 앞둔 회계사', '협박 편지를 받은 식당 주인', '빚 장부를 넘긴 브로커', '이혼 소송 중인 사업가'],
    clientTag: '의뢰인',
    vipPick: ['테메나크죠? 생각보다 젊으시네요.', '오늘 하루만 제 등을 맡아 주세요. 걸음은 제가 맞추겠습니다.', '차는 위험하대서요. 걸어서 갑시다. 천천히요.'],
    vipGo: '{to}까지 의뢰인을 데려다준다 — 의뢰인은 내 뒤를 따라온다.',
    vipWait: ['저기요, 같이 가요!', '너무 빨라요!', '저 두고 가시면 안 돼요!'],
    vipAmbush: ['차에서 내리는 놈들 — 의뢰인을 노린다!', '골목에서 뛰어나온다. 의뢰인 앞을 막아라!'],
    vipHurt: ['으악! 막아요, 막아!', '저, 저는 싸울 줄 몰라요!', '보험 들어 놓을걸…'],
    vipDown: '의뢰인이 쓰러졌다 — 임무 실패.',
    vipLost: '의뢰인을 두고 떠났다 — 임무 실패.',
    vipDone: ['도착했네요. 덕분에 살았습니다.', '수고하셨어요. 회사에 좋은 평 남기겠습니다.', '오늘 일은 잊지 않을게요. 정말로요.'],
    ambBark: ['그 사람 내놔.', '증언대에 서게 둘 순 없지.', '경호원은 비켜. 너랑은 상관없는 일이야.'],
    vipNoFight: ['저를 치시면 어떡해요!', '경호원이 왜 저를…'],
    lost: ['길을 잃은 노인', '연락이 끊긴 여행객', '총각 파티 다음 날 사라진 신랑'],
    searchTag: '수색 구역',
    searchHint: '이 근처 어딘가다 — 골목을 둘러보며 찾자.',
    searchFound: '찾았다 — 말을 걸어 보자.',
    lostTalk: [
      ['…여기가 어디유? 우리 집이 이 근처였는데.', '(주머니에서 꼬깃한 사진 한 장을 꺼내 보인다. 젊은 날의 부부다.)', '아이고, 데리러 왔구먼. 고마워요, 고마워.'],
      ['휴대폰이 꺼졌어요. 호텔 이름도 기억이 안 나고…', '이틀이나 지났다고요? 가족들이 걱정했겠네요.', '정말 고마워요. 이 도시가 이렇게 넓은 줄 몰랐어요.'],
      ['…결혼식이 오늘이라고요? 지금 몇 시예요?!', '(머리를 감싸 쥔다.) 신부한테는 비밀로 해 주세요. 제발.', '고마워요. 축가는 못 불러 드려도 청첩장은 보낼게요.'],
    ],
    searchDone: '보호자에게 넘겼다 — 상황실에 보고됐다.',
    searchHeld: '…누군가 그 사람을 붙잡고 지갑을 뒤지고 있다.',
    heldBark: ['뭘 봐? 우리 친구야.', '지갑만 받고 보내 줄 거였어.', '배지? 하필 오늘.'],
  },
  th: {
    gateBl: ['พักก่อน งานต่อไปจะให้อีก {t} เคลื่อนไหวบ่อยเกินไปมันสะดุดตา', 'เพิ่งจบงานไป ยังไม่ให้งานใหม่หรอก อีก {t} จะติดต่อไป'],
    gateTm: ['ภารกิจต่อไปจะจัดให้อีก {t} ครับ ต้องรอให้คิวเจ้าหน้าที่หมุนครบรอบก่อน', 'คุณเพิ่งปิดงานไปนะครับ การพักก็เป็นงานอย่างหนึ่ง อีก {t} จะติดต่อไป'],
    memoNext: 'อีก {t} ถึงงานถัดไป',
    kind: { bounty: 'จับผู้ต้องหา', patrol: 'ลาดตระเวนเขต', guard: 'รักษาความปลอดภัยร้าน', vip: 'คุ้มกันบุคคลสำคัญ', search: 'ค้นหาคนหาย', raid: 'กวาดล้างแหล่งซ่องสุม' },
    listIntro: ['ศูนย์ปฏิบัติการ TEMENARK ครับ นี่คือภารกิจที่จัดให้ได้ตอนนี้', 'ศูนย์ปฏิบัติการครับ คัดจากกระดานวันนี้มาเฉพาะเขตนี้', 'คุณเจ้าหน้าที่ มีภารกิจใหม่เข้ามาครับ เลือกได้หนึ่งงาน'],
    listTail: 'ตอบกลับเป็นหมายเลขได้เลยครับ หรือเลือกจากรายการเดียวกันที่เคาน์เตอร์สำนักงานก็ได้',
    listToast: 'ภารกิจใหม่ {n} งาน',
    take: 'รับ {n}',
    reply: ['รับงานที่ {n} ครับ', 'เอางานที่ {n} กำลังไป', 'งานที่ {n} รับเรื่องด้วยครับ'],
    ack: {
      bounty: ['รับเรื่องแล้วครับ ปักหมุดตำแหน่งผู้ต้องหาให้แล้ว ลองคุยก่อนนะครับ', 'รับทราบ ถ้าส่งตัวทั้งที่ยังมีชีวิตจะมีค่าจับกุมเพิ่ม'],
      patrol: ['รับเรื่องครับ ปักหมุดจุดแรกให้แล้ว อาจไม่จบที่เดียว', 'รับทราบ ถ้ากลุ่มมันแตกไป จะส่งจุดต่อไปให้ทันที'],
      guard: ['รับเรื่องครับ เจ้าของร้านรออยู่ ห้ามทิ้งที่นะครับ', 'รับทราบ โทรขู่ปล้นจริงหรือไม่ ไปถึงก็รู้'],
      vip: ['รับเรื่องครับ ลูกค้ารออยู่หน้าประตูที่นัด ตัวลูกค้าต้องมาก่อน', 'รับทราบ ลูกค้าเดินช้า อย่าเดินนำไปไกลนะครับ'],
      search: ['รับเรื่องครับ ปักหมุดแถวที่เห็นครั้งสุดท้ายแล้ว จุดที่แน่ชัดเราไม่รู้', 'รับทราบ ครอบครัวตกใจกันมาก เจอแล้วแจ้งทันทีนะครับ'],
      raid: ['รับเรื่องครับ ส่งตำแหน่งตึกให้แล้ว เข้าไปคนเดียวนะครับ เตรียมใจไว้'],
    },
    expire: ['รายการนี้ส่งต่อให้เจ้าหน้าที่คนอื่นแล้วครับ รอบหน้าจะส่งไปอีก', 'ไม่มีคำตอบ เลยหมุนงานรอบนี้ออกไปแล้วครับ ไม่เป็นไร ไว้ติดต่อใหม่'],
    deskSame: 'เป็นรายการเดียวกับที่ศูนย์ปฏิบัติการส่งไปครับ',
    patrolLine: 'ลาดตระเวน {area} — มีแจ้งกลุ่มติดอาวุธ · {n} จุด · ค่าตอบแทน {pay} · ภายใน {due}',
    guardLine: 'เฝ้าร้าน {shop} — มีโทรขู่ปล้น · {min} นาที · ค่าตอบแทน {pay} · ภายใน {due}',
    vipLine: 'คุ้มกันบุคคลสำคัญ — {who} · {from} → {to} · ค่าตอบแทน {pay} · ภายใน {due}',
    searchLine: 'ค้นหาคนหาย — {who} · {area} · ค่าตอบแทน {pay} · ภายใน {due}',
    patrolNext: 'ที่เหลือแตกไปซอยอื่นแล้ว — จุดต่อไป ({n}/{m})',
    leadName: 'หัวโจกแก๊ง',
    patrolBark: ['หมา TEMENARK ดมกลิ่นมาถึงนี่เลยเหรอ', 'ถอดตราแล้วไป จะไว้ชีวิต', 'มันมาคนเดียว ล้อมไว้', 'ซอยเราไม่ต้องการคนลาดตระเวน', 'ตรานั่นแหละ ค่าเหล้าคืนนี้'],
    leadBark: ['แตะลูกน้องข้าเหรอ', 'ซอยนี้ข้าเป็นเจ้าของ ตราจะเก็บไว้เป็นที่ระลึก', 'ลาดตระเวนจะจบก็ตอนแกล้มลง'],
    guardStart: 'หน้าร้าน {shop} — เริ่มเฝ้า อดทนแค่ {min} นาที',
    guardWave: ['…เสียงมอเตอร์ไซค์ พวกสวมหน้ากากลงจากรถ', 'เงาวิ่งออกมาจากซอย — มุ่งไปที่ร้าน', 'มาอีกแล้ว รอบนี้มากกว่าเดิม'],
    guardFar: 'ห่างจากร้านเกินไปแล้ว — ต้องกลับไป',
    guardFail: 'ระหว่างที่ไม่อยู่ ร้านโดนปล้นไปแล้ว',
    guardTimer: 'เฝ้าร้าน · {t}',
    guardDone: 'จบการเฝ้า — เจ้าของร้านออกมาก้มหัวขอบคุณถึงหน้าประตู',
    robberBark: ['หลบไป แค่ยาม', 'แค่งัดตู้เซฟก็จบ', 'จัดการมันก่อน!', 'รีบก่อนเขาดึงประตูเหล็กลง!'],
    ownerThanks: ['รอดแล้ว… ขอบคุณจริง ๆ ครับ', 'พรุ่งนี้มาอีกได้ไหม ไม่สิ มาทุกวันเลย', 'ดีกว่าบริษัทประกันอีกครับ'],
    clients: ['นักบัญชีที่กำลังจะขึ้นให้การ', 'เจ้าของร้านอาหารที่ได้จดหมายขู่', 'นายหน้าที่ส่งบัญชีหนี้ให้ตำรวจ', 'นักธุรกิจที่กำลังฟ้องหย่า'],
    clientTag: 'ลูกค้า',
    vipPick: ['TEMENARK ใช่ไหมครับ หนุ่มกว่าที่คิดนะ', 'วันนี้วันเดียว ฝากหลังด้วยนะครับ ผมจะเดินตามจังหวะคุณ', 'เขาว่านั่งรถอันตราย เดินไปกันเถอะ ช้า ๆ นะ'],
    vipGo: 'พาลูกค้าไปถึง {to} — ลูกค้าจะเดินตามหลังมา',
    vipWait: ['เดี๋ยวก่อน ไปด้วยกันสิ!', 'เร็วเกินไปแล้ว!', 'อย่าทิ้งผมไว้นะ!'],
    vipAmbush: ['พวกที่ลงจากรถ — เล็งลูกค้าอยู่!', 'วิ่งออกมาจากซอย ขวางหน้าลูกค้าไว้!'],
    vipHurt: ['โอ๊ย! กันไว้สิ!', 'ผม ผมสู้ไม่เป็นนะ!', 'น่าจะทำประกันไว้…'],
    vipDown: 'ลูกค้าล้มลงแล้ว — ภารกิจล้มเหลว',
    vipLost: 'ทิ้งลูกค้าไว้แล้วไป — ภารกิจล้มเหลว',
    vipDone: ['ถึงแล้ว รอดเพราะคุณเลย', 'ขอบคุณครับ จะรีวิวดี ๆ ให้บริษัท', 'วันนี้จะไม่ลืมเลย จริง ๆ นะ'],
    ambBark: ['ส่งตัวมันมา', 'ปล่อยให้ขึ้นให้การไม่ได้หรอก', 'บอดี้การ์ดหลบไป ไม่เกี่ยวกับแก'],
    vipNoFight: ['ตีผมทำไมครับ!', 'บอดี้การ์ดทำไมมาตีผม…'],
    lost: ['คนชราที่หลงทาง', 'นักท่องเที่ยวที่ขาดการติดต่อ', 'เจ้าบ่าวที่หายไปหลังปาร์ตี้สละโสด'],
    searchTag: 'เขตค้นหา',
    searchHint: 'อยู่แถวนี้แหละ — เดินดูตามซอยแล้วหาเอา',
    searchFound: 'เจอแล้ว — ลองเข้าไปคุย',
    lostTalk: [
      ['…ที่นี่ที่ไหนเนี่ย บ้านเราอยู่แถวนี้แท้ ๆ', '(หยิบรูปเก่ายับ ๆ ออกจากกระเป๋า เป็นรูปคู่สามีภรรยาตอนหนุ่มสาว)', 'โอ้ มารับแล้วหรือ ขอบใจนะ ขอบใจ'],
      ['มือถือแบตหมด ชื่อโรงแรมก็จำไม่ได้…', 'สองวันแล้วเหรอ ครอบครัวคงห่วงแย่', 'ขอบคุณมากเลย ไม่นึกว่าเมืองนี้จะกว้างขนาดนี้'],
      ['…งานแต่งวันนี้เหรอ ตอนนี้กี่โมงแล้ว?!', '(กุมหัว) อย่าบอกเจ้าสาวนะ ขอร้อง', 'ขอบคุณครับ ร้องเพลงในงานให้ไม่ได้ แต่จะส่งการ์ดไปให้'],
    ],
    searchDone: 'ส่งตัวให้ผู้ปกครองแล้ว — รายงานถึงศูนย์แล้ว',
    searchHeld: '…มีคนจับตัวเขาไว้ กำลังค้นกระเป๋าสตางค์',
    heldBark: ['มองอะไร เพื่อนเราเอง', 'แค่เอากระเป๋าตังค์แล้วจะปล่อยไป', 'ตราเหรอ ทำไมต้องวันนี้'],
  },
  en: {
    gateBl: ['Take a breather. Next job comes in {t}. Move too often and people notice.', 'I don\'t hand a fresh job to someone who just finished one. I\'ll call in {t}.'],
    gateTm: ['Your next assignment opens in {t}. The agent rotation has to come round first.', 'You just closed one. Resting is part of the job. We\'ll call you in {t}.'],
    memoNext: 'Next job in {t}',
    kind: { bounty: 'Fugitive arrest', patrol: 'Area patrol', guard: 'Store guard', vip: 'VIP escort', search: 'Missing person', raid: 'Hideout raid' },
    listIntro: ['TEMENARK control room. Here is what we can assign right now.', 'Control room. Pulled today\'s board for this area only.', 'Agent, new assignments just came in. Pick one.'],
    listTail: 'Reply with a number. The front desk at the office has the same list too.',
    listToast: '{n} new assignments',
    take: 'Take {n}',
    reply: ['I\'ll take number {n}.', 'Number {n}. On my way.', 'Number {n}, please log it.'],
    ack: {
      bounty: ['Logged. The fugitive\'s location is on your map. Try talking first.', 'Confirmed. Bring them in alive and there\'s an arrest bonus.'],
      patrol: ['Logged. First point is on your map. It may not end at one spot.', 'Confirmed. If they scatter, we\'ll send the next point right away.'],
      guard: ['Logged. The owner is waiting. Don\'t leave your post.', 'Confirmed. Whether the robbery call is real, you\'ll find out there.'],
      vip: ['Logged. The client will be at the door of the meeting point. Client first, always.', 'Confirmed. They walk slowly — don\'t get too far ahead.'],
      search: ['Logged. Marked where they were last seen. We don\'t know the exact spot.', 'Confirmed. The family is badly shaken. Call us the moment you find them.'],
      raid: ['Logged. Building location sent. You go in alone. Be ready.'],
    },
    expire: ['We passed this list on to other agents. We\'ll send the next one.', 'No reply, so we rotated these out. No problem — we\'ll be in touch.'],
    deskSame: 'Same list the control room sent you.',
    patrolLine: '{area} patrol — armed group reported · {n} points · pay {pay} · due {due}',
    guardLine: '{shop} store guard — robbery threat called in · {min} min · pay {pay} · due {due}',
    vipLine: 'VIP escort — {who} · {from} → {to} · pay {pay} · due {due}',
    searchLine: 'Missing person — {who} · {area} · pay {pay} · due {due}',
    patrolNext: 'The rest slipped into another alley — next point ({n}/{m})',
    leadName: 'Crew boss',
    patrolBark: ['A TEMENARK dog sniffed its way all the way here.', 'Take the badge off and walk, and you live.', 'He\'s alone. Surround him.', 'Our alley doesn\'t need a patrol.', 'That badge pays for tonight\'s drinks.'],
    leadBark: ['You touched my boys?', 'I own this alley. I\'ll keep the badge as a souvenir.', 'The patrol ends when you hit the ground.'],
    guardStart: 'In front of {shop} — guard duty starts. Just hold for {min} minutes.',
    guardWave: ['…Motorbikes. Masked men climbing off.', 'Shadows running out of the alley — toward the shop.', 'Here they come again. More this time.'],
    guardFar: 'Too far from the shop — get back',
    guardFail: 'While you were away, the shop got robbed.',
    guardTimer: 'Store guard · {t}',
    guardDone: 'Guard duty done — the owner steps out the door and bows.',
    robberBark: ['Move, rent-a-cop.', 'Just crack the safe and we\'re done.', 'Drop him first!', 'Finish before they pull the shutter!'],
    ownerThanks: ['We made it. Truly… thank you.', 'Could you come tomorrow too? No — every day.', 'You beat the insurance company.'],
    clients: ['an accountant about to testify', 'a restaurant owner who got a threat letter', 'a broker who handed over a debt ledger', 'a businessman in a messy divorce'],
    clientTag: 'Client',
    vipPick: ['TEMENARK? You\'re younger than I expected.', 'Just watch my back for today. I\'ll keep your pace.', 'They said a car is risky. Let\'s walk. Slowly.'],
    vipGo: 'Bring the client to {to} — they follow behind you.',
    vipWait: ['Wait, let\'s go together!', 'You\'re too fast!', 'Don\'t leave me behind!'],
    vipAmbush: ['Men climbing out of that car — they\'re after the client!', 'Running out of the alley. Get in front of the client!'],
    vipHurt: ['Argh! Block them!', 'I-I don\'t know how to fight!', 'Should\'ve bought insurance…'],
    vipDown: 'The client went down — mission failed.',
    vipLost: 'You left the client behind — mission failed.',
    vipDone: ['We\'re here. I owe you my life.', 'Thank you. I\'ll leave your company a good review.', 'I won\'t forget today. Really.'],
    ambBark: ['Hand them over.', 'Can\'t let them reach the witness stand.', 'Step aside, bodyguard. This isn\'t your business.'],
    vipNoFight: ['Why would you hit me?!', 'My own bodyguard…'],
    lost: ['a lost elderly man', 'a traveller who went silent', 'a groom who vanished after the bachelor party'],
    searchTag: 'Search area',
    searchHint: 'Somewhere around here — check the alleys.',
    searchFound: 'Found them — go talk.',
    lostTalk: [
      ['…Where is this? My house was right around here.', '(He takes a creased photo from his pocket. A young couple, long ago.)', 'Oh, you\'ve come to take me home. Thank you, thank you.'],
      ['My phone died. I can\'t even remember the hotel\'s name…', 'Two days? My family must be worried sick.', 'Thank you so much. I had no idea this city was so big.'],
      ['…The wedding is today? What time is it?!', '(He clutches his head.) Please don\'t tell the bride. Please.', 'Thank you. I can\'t sing at it, but I\'ll send you an invitation.'],
    ],
    searchDone: 'Handed over to the family — reported to control.',
    searchHeld: '…Someone has hold of them and is going through their wallet.',
    heldBark: ['What are you looking at? He\'s our friend.', 'We were just taking the wallet, then letting him go.', 'A badge? Today of all days.'],
  },
};
