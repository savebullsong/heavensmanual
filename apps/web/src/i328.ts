// 328차 글: 떨어진 돈 줍기 · 화면의 돈 표시 · 지갑 셋(현실 · 지옥 · 천국) · 천국에서 버리기 · 한국의 조폭 · 윤회 시스템 접근 코드 · 템포의 영수증
import type { Lang } from './i18n.ts';

export type PurseK = 'real' | 'hell' | 'heaven';
export interface T328 {
  /** 아직 남의 몫인 더미를 밟았다 */ wait: string;
  /** 화면 설정: 돈 표시 */ setMoney: string;
  /** 지갑 셋의 이름 · 한 줄 · 살펴보기 */ purse: Record<PurseK, { name: string; desc: string; look: string[] }>;
  purseHint: string; purseAsk: string; purseGo: string; purseEmpty: string; purseDone: string; purseAll: string;
  /** 천국에서 버리려 할 때: 곁에 황색날개 · 노을 · 혼자 */ hvYw: string[]; hvNoeul: string[]; hvSelf: string[];
  /** 위조 초기화 */ codeDead: string; codeNone: string; codeAsk: string; codeGo: string; codeDone: string;
  /** 한국의 조폭 */ kr: { name: string; sub: string; look: string; lines: string[]; taunt: string[]; demand: string[]; giveUp: string[]; rally: string[]; crew: string; blade: string; bladeBark: string[] };
  /** 벙커: 나온 뒤 · 밖에서 눌렀다 · 관리자 순간이동 머리글 */ bunkerOut: string[]; bunkerIn: string[]; tpUp: string; tpDown: string;
  /** 템포: 부친 뒤 */ tpDo: string[]; tpSaid: string[]; tpSlip: string;
}
export const X328: Record<Lang, T328> = {
  ko: {
    wait: '아직 남의 몫 · {s}초',
    setMoney: '화면에 가진 돈 보이기',
    purse: {
      real: { name: '지갑', desc: '현실에서 들고 다니는 현금', look: ['모서리가 닳은 반지갑. 카드 칸에 오래된 영수증이 끼어 있다. 언제 산 건지는 글씨가 지워졌다.', '뒷주머니에 앉은 자국이 남은 지갑. 두꺼울 때보다 얇을 때 더 자주 열어 보게 된다.', '접힌 데가 해진 가죽 지갑. 사람 많은 데서는 앞주머니로 옮겨 둔다.'] },
      hell: { name: '지옥지갑', desc: '지옥에서 쓰는 노전', look: ['검붉은 가죽 주머니. 끈을 당기면 안쪽에서 누가 세는 소리가 난다.', '무엇의 가죽인지는 묻지 않는 게 좋다. 동전이 들어오면 조금 따뜻해진다.', '넣은 기억은 없는데 어느새 허리에 매여 있었다. 노전이 생기면 이것도 따라 생긴다.'] },
      heaven: { name: '천국지갑', desc: '천국에서 쓰는 돈', look: ['흰 천으로 된 납작한 지갑. 떨어뜨려도 소리가 나지 않는다.', '도착하던 날부터 안주머니에 들어 있었다. 이름은 새겨져 있는데 필체가 낯익다.', '열 때마다 깨끗하다. 채운 사람도 비운 사람도 없는 것처럼.'] },
    },
    purseHint: '돈을 꺼내 버리려면 🗑', purseAsk: '얼마를 버릴까요?', purseGo: '버린다', purseEmpty: '지갑이 비어 있다.', purseDone: '바닥에 {p} 내려놓았다.', purseAll: '모두',
    hvYw: ['앗, 거기 두시면 안 돼요! 버리실 건 쓰레기장으로 부탁드려요.', '여기 바닥은 누군가의 하늘이에요. 떨어지면 아래에 있는 분이 맞거든요. 쓰레기장으로 가 주세요.', '저기, 죄송하지만 이 구역은 버리는 곳이 아니에요. 쓰레기장 천사님이 받아 주실 거예요.', '들고 계시기 무거우시죠. 조금만 참고 쓰레기장까지만 부탁드려요.'],
    hvNoeul: ['주워. 아직 안 떨어졌으면 다행이고.', '천국 바닥에 뭘 버리려고. 쓰레기장 있잖아.', '그 손 그대로 들고 쓰레기장까지 걸어가. 내가 볼 거야.', '너 지옥에서도 그렇게 아무 데나 버렸지. 여기선 안 돼.'],
    hvSelf: ['…여긴 천국이다. 아무 데나 버리지 말자. 쓰레기장까지만 들고 가자.', '바닥이 너무 깨끗해서 손이 펴지지 않는다. 쓰레기장에 가서 버리자.', '여기서 놓으면 누군가의 머리 위로 떨어지겠지. 쓰레기장으로 가자.', '아무도 안 보는데 왜 눈치가 보일까. …쓰레기장이 어느 쪽이었더라.', '버리려던 손을 도로 넣었다. 이런 건 쓰레기장에서 하는 거다.'],
    codeDead: '영혼의 서류는 지옥이나 천국에서만 펼쳐진다.', codeNone: '아직 고쳐 쓴 줄이 없다. 지울 것도 없다.',
    codeAsk: '위조해 둔 {n}줄을 모두 지우고 처음부터 다시 고를까요? 코드 한 장이 타서 없어집니다.', codeGo: '코드를 입력한다', codeDone: '영혼의 이력서가 백지로 돌아갔다. {n}줄을 다시 고를 수 있다.',
    kr: {
      name: '조폭', sub: '폭력조직원 · 품에 회칼을 넣고 다닌다',
      look: '몸에 붙는 검은 양복, 단추 하나가 금방이라도 튈 것 같다. 안주머니 자리에 신문지로 만 길쭉한 것이 꽂혀 있다.',
      lines: ['뭘 봐.', '형님 지나가신다. 비켜라.', '이 골목 우리가 관리한다. 알고는 있어라.', '밥은 먹고 다니냐? 난 아직이다.', '여기서 장사하려면 인사를 해야지, 인사를.'],
      taunt: ['야, 이리 와 봐.', '너 어디 식구냐?', '우리 막내 건드린 게 너냐?', '한 번만 물을게. 누가 보냈어.', '눈 깔아. 두 번 말 안 한다.'],
      demand: ['자릿세. 이번 달 거.', '지갑 열어. 세지 말고 다 꺼내.', '계좌 말고 현금. 영수증 없다.', '형님 병원비가 모자란다. 보태라.', '좋게 말할 때 놓고 가라.'],
      giveUp: ['오늘은 형님 기일이라 봐준다.', '얼굴 외웠다. 가라.', '야, 접어. 짭새 온다.', '다음에 보면 인사부터 해라.'],
      rally: ['야! 애들 불러!', '형님, 여기 이 새끼입니다!', '골목 막아. 하나도 못 나가게.', '어디 우리 구역에서!', '연장 챙겨!'],
      crew: '조직원 · 회칼', blade: '칼잡이', bladeBark: ['신문지 풀어라. 이제 시작이다.', '회 뜨는 건 손목이다. 잘 봐라.', '배만 안 맞으면 산다. 배로 갈 거지만.', '뒤로 빠져. 좁은 데선 내가 낫다.'],
    },
    bunkerOut: ['바위 틈으로 기어 나왔다. 돌아보니 문이 어디였는지 모르겠다.', '흙냄새. 등 뒤에서 쇠가 잠기는 소리가 났다.', '직원들은 이런 데로 다니는구나. 아무도 못 찾을 만하다.', '덩굴을 걷고 나왔다. 들키지 않은 것 같다.'],
    bunkerIn: ['안쪽에서만 열리는 문이다.', '돌 틈에 쇠가 보인다. 밀어도 꿈쩍하지 않는다.', '손을 넣어 보니 찬바람이 올라온다. 이쪽에서는 못 들어간다.'],
    tpUp: '층계 대기소 · 위층 길', tpDown: '층계 대기소 · 아래층 길',
    tpDo: ['(템포가 봉투에 돈을 넣고 귀퉁이를 두 번 접는다. 시계들 가운데 하나가 멈추고, 그 시각이 우표 자리에 찍힌다.)', '(템포가 밀랍을 녹여 봉투를 붙인다. 벽의 우편함이 저 혼자 열렸다 닫힌다. 안쪽은 비어 있다.)', '(템포가 봉투를 발끝 높이의 홈에 밀어 넣는다. 아주 한참 뒤에, 아주 먼 데서 떨어지는 소리가 난다.)'],
    tpSaid: ['떠났어요. {city} 은행 앞으로 {a}. 받는 사람 칸에는 다음 생의 당신이라고 적었어요.', '접수됐어요. 다음 생에 {city} 은행에 들르시면 {a}가 먼저 와 있을 거예요.', '{city} 가는 자루에 넣었어요. {a}, 한 푼도 안 빠지게 두 번 셌어요.'],
    tpSlip: '부친 영수증 — {city} 은행 앞 {a} · 낸 돈 {p}닢 · 환생하면 통장으로 들어온다 · 다음 편지는 윤회력 {d}일 뒤',
  },
  th: {
    wait: 'ยังเป็นส่วนของคนอื่น · {s} วิ',
    setMoney: 'แสดงเงินที่มีบนหน้าจอ',
    purse: {
      real: { name: 'กระเป๋าสตางค์', desc: 'เงินสดที่พกในโลกจริง', look: ['กระเป๋าพับมุมสึก มีใบเสร็จเก่าเสียบอยู่ในช่องบัตร ตัวหนังสือเลือนจนไม่รู้ว่าซื้อเมื่อไหร่', 'กระเป๋าสตางค์ที่มีรอยนั่งทับ ตอนบางกลับเปิดดูบ่อยกว่าตอนหนา', 'กระเป๋าหนังรอยพับเปื่อย เวลาอยู่ในที่คนเยอะต้องย้ายมาไว้กระเป๋าหน้า'] },
      hell: { name: 'ถุงเงินนรก', desc: 'เงินโอบอลที่ใช้ในนรก', look: ['ถุงหนังสีแดงคล้ำ ดึงเชือกแล้วได้ยินเสียงใครสักคนนับเงินอยู่ข้างใน', 'อย่าถามเลยว่าหนังอะไร พอมีเหรียญเข้ามามันจะอุ่นขึ้นนิดหนึ่ง', 'จำไม่ได้ว่าเอามาผูกไว้ตอนไหน พอมีเงินโอบอล ถุงนี้ก็โผล่มาเอง'] },
      heaven: { name: 'กระเป๋าสวรรค์', desc: 'เงินที่ใช้บนสวรรค์', look: ['กระเป๋าผ้าขาวแบนๆ ทำตกก็ไม่มีเสียง', 'อยู่ในกระเป๋าเสื้อด้านในตั้งแต่วันแรกที่มาถึง มีชื่อปักไว้ ลายมือคุ้นตา', 'เปิดทีไรก็สะอาด เหมือนไม่เคยมีใครเติม และไม่เคยมีใครหยิบออก'] },
    },
    purseHint: 'จะหยิบเงินทิ้งให้กด 🗑', purseAsk: 'จะทิ้งเท่าไหร่', purseGo: 'ทิ้ง', purseEmpty: 'กระเป๋าว่างเปล่า', purseDone: 'วาง {p} ลงบนพื้นแล้ว', purseAll: 'ทั้งหมด',
    hvYw: ['อ๊ะ วางตรงนั้นไม่ได้นะคะ! ของที่จะทิ้งรบกวนไปที่ลานขยะค่ะ', 'พื้นตรงนี้คือท้องฟ้าของใครสักคนค่ะ ตกลงไปโดนคนข้างล่างนะคะ ไปที่ลานขยะเถอะค่ะ', 'ขอโทษนะคะ ตรงนี้ไม่ใช่ที่ทิ้งของ เทวดาลานขยะรับไว้ให้ค่ะ', 'ถือหนักใช่ไหมคะ อดทนอีกนิด ไปให้ถึงลานขยะนะคะ'],
    hvNoeul: ['เก็บขึ้นมา ถ้ายังไม่ตกก็ดีไป', 'จะทิ้งอะไรบนพื้นสวรรค์ ลานขยะก็มี', 'ถือไว้อย่างนั้นแล้วเดินไปลานขยะ ฉันดูอยู่', 'ตอนอยู่นรกก็ทิ้งไปทั่วสินะ ที่นี่ไม่ได้'],
    hvSelf: ['…นี่มันสวรรค์ อย่าทิ้งไปทั่วเลย ถือไปถึงลานขยะก็พอ', 'พื้นสะอาดจนแบมือไม่ออก ไปทิ้งที่ลานขยะดีกว่า', 'ปล่อยตรงนี้คงตกใส่หัวใครสักคน ไปลานขยะเถอะ', 'ไม่มีใครมองแต่ทำไมรู้สึกผิด …ลานขยะไปทางไหนนะ', 'ดึงมือกลับมา เรื่องแบบนี้ต้องไปทำที่ลานขยะ'],
    codeDead: 'เอกสารของวิญญาณเปิดได้เฉพาะในนรกหรือสวรรค์', codeNone: 'ยังไม่มีบรรทัดที่ปลอมไว้ ไม่มีอะไรให้ลบ',
    codeAsk: 'จะลบ {n} บรรทัดที่ปลอมไว้ทั้งหมดแล้วเลือกใหม่ตั้งแต่ต้นไหม รหัสหนึ่งใบจะไหม้หายไป', codeGo: 'ป้อนรหัส', codeDone: 'ประวัติวิญญาณกลับเป็นหน้าว่าง เลือกใหม่ได้ {n} บรรทัด',
    kr: {
      name: 'โจพก', sub: 'อันธพาลแก๊งเกาหลี · ซ่อนมีดแล่ปลาไว้ในเสื้อ',
      look: 'สูทดำรัดตัวจนกระดุมแทบกระเด็น ตรงกระเป๋าในมีของยาวๆ ห่อหนังสือพิมพ์เสียบอยู่',
      lines: ['มองอะไร', 'ลูกพี่จะผ่าน หลบไป', 'ซอยนี้พวกเราดูแล รู้ไว้ด้วย', 'กินข้าวหรือยัง ฉันยังเลย', 'จะขายของแถวนี้ก็ต้องรู้จักทักทายสิ'],
      taunt: ['เฮ้ย มานี่หน่อย', 'แกคนของใคร', 'แกใช่ไหมที่ไปยุ่งกับน้องเล็กของเรา', 'ถามครั้งเดียว ใครส่งมา', 'หลบตา ไม่พูดซ้ำ'],
      demand: ['ค่าที่ ของเดือนนี้', 'เปิดกระเป๋า ไม่ต้องนับ เอาออกมาให้หมด', 'ไม่เอาโอน เอาเงินสด ไม่มีใบเสร็จ', 'ค่ารักษาลูกพี่ยังขาด ช่วยหน่อย', 'พูดดีๆ อยู่ วางไว้แล้วไป'],
      giveUp: ['วันนี้วันครบรอบลูกพี่ จะปล่อยไป', 'จำหน้าไว้แล้ว ไปซะ', 'เฮ้ย เก็บ ตำรวจมา', 'เจอกันคราวหน้าไหว้ก่อนนะ'],
      rally: ['เฮ้ย! เรียกพวกมา!', 'ลูกพี่ ไอ้นี่แหละครับ!', 'ปิดซอย อย่าให้ออกไปสักคน', 'กล้าดียังไงในถิ่นเรา!', 'หยิบของมา!'],
      crew: 'ลูกน้อง · มีดแล่ปลา', blade: 'มือมีด', bladeBark: ['แกะหนังสือพิมพ์ออก เริ่มแล้ว', 'แล่ปลาอยู่ที่ข้อมือ ดูให้ดี', 'ไม่โดนท้องก็รอด แต่ฉันจะแทงท้อง', 'ถอยไป ที่แคบฉันถนัดกว่า'],
    },
    bunkerOut: ['คลานออกมาจากซอกหิน หันกลับไปก็ไม่รู้แล้วว่าประตูอยู่ตรงไหน', 'กลิ่นดิน ข้างหลังมีเสียงเหล็กล็อก', 'พนักงานเขาเดินทางแบบนี้เอง มิน่าไม่มีใครหาเจอ', 'แหวกเถาวัลย์ออกมา ดูเหมือนไม่มีใครเห็น'],
    bunkerIn: ['ประตูนี้เปิดได้จากข้างในเท่านั้น', 'เห็นเหล็กในซอกหิน ผลักก็ไม่ขยับ', 'สอดมือเข้าไปมีลมเย็นพัดขึ้นมา เข้าจากทางนี้ไม่ได้'],
    tpUp: 'จุดพักบันได · ทางขึ้น', tpDown: 'จุดพักบันได · ทางลง',
    tpDo: ['(เท็มโปใส่เงินลงซองแล้วพับมุมสองครั้ง นาฬิกาเรือนหนึ่งหยุด แล้วเวลานั้นก็ถูกประทับตรงที่ติดแสตมป์)', '(เท็มโปละลายครั่งปิดซอง ตู้ไปรษณีย์บนผนังเปิดแล้วปิดเอง ข้างในว่างเปล่า)', '(เท็มโปสอดซองลงร่องระดับปลายเท้า นานมากกว่าจะได้ยินเสียงตกจากที่ไกลมาก)'],
    tpSaid: ['ออกไปแล้วครับ ถึงธนาคาร{city} {a} ช่องผู้รับผมเขียนว่าคุณในชาติหน้า', 'รับเรื่องแล้วครับ ชาติหน้าแวะธนาคาร{city} {a} จะไปรออยู่ก่อน', 'ใส่ถุงที่ไป{city}แล้วครับ {a} นับสองรอบไม่ให้ขาดสักสตางค์'],
    tpSlip: 'ใบรับฝากส่ง — ถึงธนาคาร{city} {a} · จ่าย {p} โอบอล · เกิดใหม่แล้วเข้าบัญชี · ฉบับต่อไปอีก {d} วันปฏิทินวัฏสงสาร',
  },
  en: {
    wait: 'Still theirs · {s}s',
    setMoney: 'Show my money on screen',
    purse: {
      real: { name: 'Wallet', desc: 'Cash you carry in the living world', look: ['A bifold with worn corners. An old receipt is stuck in the card slot; the ink has faded past reading.', 'A wallet shaped by the back pocket. You open it more often when it is thin.', 'Leather gone soft at the fold. In a crowd you move it to the front pocket.'] },
      hell: { name: 'Hell purse', desc: 'Obols spent in Hell', look: ['A dark red leather pouch. Pull the cord and something inside starts counting.', 'Better not to ask whose hide it was. It warms a little when coins go in.', 'You never put it on. When the obols came, so did this.'] },
      heaven: { name: 'Heaven wallet', desc: 'Money spent in Heaven', look: ['A flat wallet of white cloth. It makes no sound when it falls.', 'It was in your inside pocket the day you arrived. Your name is stitched in, in a hand you almost know.', 'Clean every time you open it, as if no one ever filled it or emptied it.'] },
    },
    purseHint: 'Press 🗑 to take money out and drop it', purseAsk: 'How much will you drop?', purseGo: 'Drop it', purseEmpty: 'The wallet is empty.', purseDone: 'You set {p} down on the ground.', purseAll: 'All of it',
    hvYw: ['Oh, please don’t leave that there! Anything you’re throwing out goes to the dump.', 'This floor is somebody’s sky. It would land on whoever is underneath. The dump, please.', 'I’m sorry, this isn’t the place for that. The dump angel will take it.', 'It must be heavy. Just a little further, to the dump, please.'],
    hvNoeul: ['Pick it up. If it hasn’t landed yet, lucky you.', 'Littering in Heaven? We have a dump.', 'Keep that hand closed and walk to the dump. I’m watching.', 'You threw things everywhere in Hell too, didn’t you. Not here.'],
    hvSelf: ['…This is Heaven. Not just anywhere. Carry it to the dump.', 'The ground is so clean my hand won’t open. I’ll do it at the dump.', 'If I let go here it falls on someone’s head. To the dump, then.', 'No one is looking, so why do I feel watched? …Which way was the dump?', 'I put it back in my pocket. That’s what the dump is for.'],
    codeDead: 'A soul’s papers only open in Hell or Heaven.', codeNone: 'You haven’t forged a line yet. There is nothing to wipe.',
    codeAsk: 'Wipe all {n} forged lines and choose again from the start? One code burns up.', codeGo: 'Enter the code', codeDone: 'Your soul’s record is blank again. Choose {n} lines anew.',
    kr: {
      name: 'Jopok', sub: 'Korean gangster · keeps a sashimi knife inside his jacket',
      look: 'A black suit so tight one button is about to go. Something long, rolled in newspaper, sits where the inside pocket is.',
      lines: ['What are you looking at.', 'Boss coming through. Move.', 'We look after this alley. Just so you know.', 'Eaten yet? I haven’t.', 'You want to sell here, you say hello first.'],
      taunt: ['Hey. Come here.', 'Whose crew are you?', 'You the one who touched our youngest?', 'I’ll ask once. Who sent you.', 'Eyes down. I don’t repeat myself.'],
      demand: ['Rent for the spot. This month’s.', 'Open the wallet. Don’t count, just take it all out.', 'Cash, not transfer. No receipts.', 'Boss’s hospital bill came up short. Chip in.', 'I’m asking nicely. Leave it and go.'],
      giveUp: ['It’s the old boss’s memorial day. You get a pass.', 'I’ve got your face. Go.', 'Hey, wrap it up. Cops.', 'Next time, bow first.'],
      rally: ['Oi! Get the boys!', 'Boss, it’s this one!', 'Block the alley. Nobody leaves.', 'On our turf?', 'Get your tools!'],
      crew: 'Crew · Sashimi knife', blade: 'Knife man', bladeBark: ['Unroll the newspaper. We’re starting.', 'Slicing fish is all wrist. Watch.', 'Stay off the belly and you live. I’m going for the belly.', 'Back up. I’m better in tight spaces.'],
    },
    bunkerOut: ['You crawl out between the rocks. Looking back, you can’t tell where the door was.', 'The smell of earth. Behind you, iron locks itself.', 'So this is how the staff get around. No wonder nobody finds it.', 'You push the vines aside. No one seems to have noticed.'],
    bunkerIn: ['This one only opens from the inside.', 'There is iron behind the stones. It won’t budge.', 'Cold air rises over your hand. No way in from here.'],
    tpUp: 'Stair landing · way up', tpDown: 'Stair landing · way down',
    tpDo: ['(Tempo slips the money into an envelope and folds the corner twice. One of the clocks stops, and its hour is stamped where the postage goes.)', '(Tempo seals the envelope with melted wax. The mailbox on the wall opens and shuts by itself. There is nothing inside.)', '(Tempo slides the envelope into a slot at floor height. After a long while, from very far away, you hear it land.)'],
    tpSaid: ['It’s gone. {a}, care of the bank in {city}. Under recipient I wrote: you, next time.', 'Accepted. Stop by the bank in {city} in your next life and {a} will be there before you.', 'It’s in the {city} sack. {a}. I counted twice so not a coin is missing.'],
    tpSlip: 'Receipt — {a} to the bank in {city} · paid {p} obols · lands in your account when you are reborn · next letter in {d} days of the wheel',
  },
};
/** 지갑의 돈을 몇 줄로 — 세 자리 묶음 둘씩 (12,345,678 → '12,' · '345,678') · 앞의 화폐 표시는 첫 줄에 */
export function moneyLines(text: string): string[] {
  const m = /^(\D*)([\d,]+(?:\.\d+)?)(.*)$/.exec(text.trim());
  if (!m) return [text];
  const head = m[1].trim(), tail = m[3].trim(), g = m[2].split(',');
  if (g.length <= 2) return [head + m[2] + tail];
  const out: string[] = [];
  for (let k = g.length; k > 0; k -= 2) out.unshift(g.slice(Math.max(0, k - 2), k).join(','));
  for (let k = 0; k < out.length - 1; k++) out[k] += ',';
  out[0] = head + out[0]; out[out.length - 1] += tail;
  return out;
}
