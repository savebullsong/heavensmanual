// 138차 글자: 천국에서 눈뜰 때 황색날개의 첫 대화 · 그 뒤 만날 때마다의 한마디 · 예배에 데리러 오는 이(노을 · 황색날개)
import type { Lang } from './i18n.ts';

type Sanct = 'church' | 'temple' | 'mosque';

interface Tx138 {
  // 첫 대화(arrive)는 251차에 i251 hv 로 옮겼다 — 오두막 침대에서 깨어나는 순서
  /** 그 뒤 말을 걸 때의 첫마디 — 늘 · 예배 전 · 예배 뒤 · 밤 · 아직 낯선 때 · 다정했던 뒤 · 다시 온 영혼 ({t} 예배 시각) */
  talk: { base: string[]; pre: string[]; post: string[]; night: string[]; fresh: string[]; fond: string[]; again: string[] };
  /** 예배 — 황색날개가 데리러 올 때 (한 묶음씩, {today} 오늘의 성소) */
  svcYw: string[][];
  /** 예배 — 노을이 데리러 올 때 */
  svcNoeul: string[][];
  svcTodayYw: Record<Sanct, string>;
  svcTodayNoeul: Record<Sanct, string>;
  /** 두 번째 종 (황색날개가 오는 날) */
  svcSoon1Yw: string;
  /** 천국의 규칙 첫째 (바뀐 예배 방식) — {t} */
  rule1: string;
  /** 황색날개의 선물 — 천국은 모두 유료라 '여기선 다 공짜'가 맞지 않았다 */
  giftGreet: string;
}

export const X138: Record<Lang, Tx138> = {
  ko: {
    talk: {
      base: [
        '날개가 무거워 보여요? 노란 건 원래 그래요.',
        '가게는 비워 두었어요. 여기선 가게가 걸어 다녀요.',
        '아래에서 누가 당신을 찾던데요. 기억나세요?',
        '오늘은 구름 상태가 좋아요. 이런 날은 발이 덜 빠져요.',
        '제가 맡았던 영혼이 몇이었는지 세다가 그만뒀어요. 얼굴은 다 기억해요.',
        '오백 년째 부모천사예요. 아직도 서툴러요. 영혼마다 처음이라서요.',
        '아큐버스가 또 따라다니죠? 나쁜 애들은 아니에요. 그냥… 너무 다정해요.',
        '옆집 쌍둥이 보셨어요? 노을 님이 맡은 애들이에요. 문을 잠그면 그냥 두 번 더 밀어 보세요.',
        '루엔 할아버지 쪽엔 너무 자주 가지 마세요. 거기 다녀오면 다들 다시 태어나고 싶어 하거든요.',
        '천국에도 쓰레기는 나와요. 누가 치우는지는… 묻지 말아 주세요.',
        '품계요? 제일 아래예요. 그래서 날개도 이 색이에요.',
        '여기 사람들은 다 웃고 있죠. 오래 연습해서 그래요.',
        '아래 세상에 저랑 똑같이 생긴 사람이 가게를 한다는 얘기를 가끔 들어요. 저는 본 적 없어요. 정말로요.',
        '택시 천사들 날개 보셨어요? 저보다 한참 위세요. 말 걸 땐 공손하게요.',
        '동물원에는 아래에서 온 것들도 있어요. 철창 가까이는 가지 마세요.',
        '저한테는 적당히만 잘해 주세요. 그게 서로 편해요.',
        '바람이 이쪽으로 불면 노래가 들려요. 성소 언덕에서 연습하나 봐요.',
        '가운데 큰 빌딩은 올려다보기만 해도 목이 아파요.',
        '물어볼 게 있으면 아무 때나요. 대답은 제가 아는 데까지만이요.',
        '돈 아끼지 마세요. 여기선 은행이 화를 안 내요.',
      ],
      pre: [
        '예배일이 코앞이에요 — {t}. 종이 울리면 하던 거 내려놓으세요.', // 154차: 12일마다
        '저녁은 드셨어요? 배고프면 오 분이 오십 분 같아요.',
        '이따 노을 님이 오셔도 놀라지 마세요. 칼은… 그냥 들고만 계신 거예요.',
        '오늘은 어디로 가게 될까요. 대성당이면 좋겠어요. 거긴 의자가 푹신해요.',
      ],
      post: [
        '이번 행사 잘 다녀오셨어요. 이제 하고 싶은 거 하세요. 다음 예배일까지는요.',
        '오래 앉아 있느라 다리 저리죠? 좀 걸으면 풀려요.',
        '노을 님이 오늘은 아무 말씀 안 하셨대요. 그게 칭찬이에요.',
        '행사 끝나면 구름이 좀 단단해지는 것 같지 않아요? 기분 탓일까요.',
      ],
      night: [
        '늦었어요. 오두막에 데려다 드릴까요? 말씀만 하세요.',
        '천사도 졸려요. 비밀이에요.',
        '밤엔 별이 가까워요. 손 뻗지는 마세요. 생각보다 뜨거워요.',
      ],
      fresh: [
        '아직 낯설죠? 처음엔 다 그래요. 저도 그랬어요.',
        '길을 모르겠으면 물어보세요. 은행이든 우체국이든 다 알려 드릴게요.',
        '첫 행사 다녀오시면 조금 떨어져서 다닐게요. 그 전엔 곁에 있어야 해요.',
        '휴대전화 잘 있죠? 제 번호는 목록 아래쪽에 있어요.',
      ],
      fond: [
        '지난번에 해 주신 말, 아직 기억해요. 노을 님한텐 비밀이에요.',
        '선물은 고마웠어요. 근데 이제 그만이요. 저 날개 잃기 싫어요.',
        '어디선가 칼 뽑는 소리 못 들으셨어요? …못 들으셨으면 다행이고요.',
      ],
      again: [
        '혹시… 아니에요. 처음 뵙는 분 같지 않아서요.',
        '웃는 버릇이 어디서 본 것 같아요. 오백 년이면 그럴 수도 있죠.',
        '이번 생은 어땠어요? 아, 기억 안 나시죠. 괜찮아요.',
      ],
    },
    svcYw: [
      ['종소리 들으셨죠? 종교행사 시간이에요.', '{today} 손 잡으세요. 금방이에요.'],
      ['여기 계셨네요. 한참 찾았어요.', '노을 님보다 제가 먼저 와서 다행이에요. {today}'],
      ['시간 됐어요. 하던 건 이따 해도 돼요. 구름은 어디 안 가요.', '{today}'],
    ],
    svcNoeul: [
      ['예배 시간이다.', '어디 가려던 참이었지? 칼집으로 손이 가게 하지 마.'],
      ['시간이다.', '명단에 네 이름이 아직 비어 있다. 채우러 왔다.'],
      ['일어서라. 행사다.', '황색날개가 너를 너무 풀어 둔다. 오늘은 내가 데려간다.'],
    ],
    svcTodayYw: { church: '오늘은 구름 대성당이에요.', temple: '오늘은 연화 불당이에요.', mosque: '오늘은 새벽빛 모스크예요.' },
    svcTodayNoeul: { church: '오늘은 구름 대성당이다. 따라와.', temple: '오늘은 연화 불당이다. 따라와.', mosque: '오늘은 새벽빛 모스크다. 따라와.' },
    svcSoon1Yw: '두 번째 종. 곧 황색날개가 데리러 온다.',
    rule1: '하나. 종교행사는 반드시 가요. 매일 {t}, 종이 두 번 울리면 노을 님이나 제가 모시러 가요. 어느 성소일지는 그날 정해져요.',
    giftGreet: '제가 드리는 건 공짜예요. 무엇이 필요하세요?',
  },
  th: {
    talk: {
      base: [
        'ปีกดูหนักเหรอคะ? สีเหลืองก็เป็นแบบนี้แหละค่ะ',
        'ฉันปล่อยร้านไว้ว่าง ๆ ค่ะ ที่นี่ร้านค้าเดินได้',
        'ข้างล่างมีคนตามหาคุณอยู่นะคะ จำได้ไหม?',
        'วันนี้เมฆดีนะคะ วันแบบนี้เท้าไม่ค่อยจม',
        'ฉันเคยนับว่าดูแลวิญญาณมากี่ดวงแล้ว นับไปนับมาก็เลิกค่ะ แต่จำหน้าได้ทุกคนนะ',
        'เป็นเทวดาผู้ปกครองมาห้าร้อยปีแล้ว ฉันก็ยังไม่ค่อยเก่งเลยค่ะ เพราะทุกครั้งที่ดูแลวิญญาณดวงใหม่ ก็เหมือนเริ่มต้นเป็นครั้งแรก',
        'แอคคิวบัสตามมาอีกแล้วใช่ไหมคะ? ไม่ใช่เด็กไม่ดีหรอกค่ะ แค่… ใจดีเกินไปหน่อย',
        'เห็นฝาแฝดบ้านข้าง ๆ หรือยังคะ? ท่านโนอึลดูแลอยู่ ถ้าโดนล็อกประตู ลองดันอีกสองทีก็พอค่ะ',
        'อย่าไปทางคุณปู่ลูเอนบ่อยนักนะคะ ใครไปมาก็อยากเกิดใหม่กันทั้งนั้น',
        'สวรรค์ก็มีขยะนะคะ ใครเป็นคนเก็บ… อย่าถามเลยค่ะ',
        'ยศเหรอคะ? ต่ำสุดเลยค่ะ ปีกถึงได้เป็นสีนี้',
        'คนที่นี่ยิ้มกันทุกคนใช่ไหมคะ ฝึกกันมานานน่ะค่ะ',
        'บางทีก็ได้ยินว่าข้างล่างมีคนหน้าเหมือนฉันเปิดร้านอยู่ ฉันไม่เคยเห็นหรอกค่ะ จริง ๆ นะ',
        'เห็นปีกเทวดาแท็กซี่หรือยังคะ? ยศสูงกว่าฉันเยอะเลย คุยด้วยก็สุภาพหน่อยนะคะ',
        'ในสวนสัตว์มีพวกที่มาจากข้างล่างด้วยค่ะ อย่าเข้าใกล้กรงนะคะ',
        'ดีกับฉันพอประมาณก็พอค่ะ แบบนั้นสบายใจกันทั้งสองฝ่าย',
        'ถ้าลมพัดมาทางนี้จะได้ยินเสียงเพลง คงซ้อมกันอยู่ที่เนินศาสนสถานค่ะ',
        'ตึกใหญ่ตรงกลางนั่น แค่เงยหน้ามองก็เมื่อยคอแล้วค่ะ',
        'มีอะไรถามได้ตลอดนะคะ ตอบได้เท่าที่ฉันรู้ค่ะ',
        'ไม่ต้องประหยัดเงินนะคะ ที่นี่ธนาคารไม่โกรธ',
      ],
      pre: [
        'ใกล้วันนมัสการแล้วนะคะ — {t} ระฆังดังเมื่อไหร่ วางทุกอย่างลงก่อนนะคะ',
        'ทานข้าวเย็นหรือยังคะ? ถ้าหิว ห้านาทีจะยาวเหมือนห้าสิบนาทีเลย',
        'เดี๋ยวท่านโนอึลมา อย่าตกใจนะคะ ดาบน่ะ… ท่านแค่ถือไว้เฉย ๆ',
        'วันนี้จะได้ไปที่ไหนนะ อยากให้เป็นมหาวิหาร เก้าอี้ที่นั่นนุ่มค่ะ',
      ],
      post: [
        'รอบนี้ไปพิธีมาเรียบร้อยแล้ว ทีนี้อยากทำอะไรก็ทำเลยค่ะ จนถึงวันนมัสการครั้งหน้า',
        'นั่งนานจนขาชาใช่ไหมคะ? เดินสักหน่อยก็หายค่ะ',
        'ได้ยินว่าวันนี้ท่านโนอึลไม่พูดอะไรเลย นั่นแหละคำชมค่ะ',
        'หลังพิธีเมฆดูแน่นขึ้นไหมคะ? หรือคิดไปเองนะ',
      ],
      night: [
        'ดึกแล้วค่ะ ให้พาไปส่งที่กระท่อมไหมคะ? บอกได้เลย',
        'เทวดาก็ง่วงเป็นนะคะ เป็นความลับค่ะ',
        'กลางคืนดาวอยู่ใกล้ อย่าเอื้อมมือไปนะคะ ร้อนกว่าที่คิด',
      ],
      fresh: [
        'ยังไม่ชินใช่ไหมคะ? แรก ๆ ก็เป็นแบบนี้ทุกคน ฉันก็เคย',
        'ถ้าไม่รู้ทางก็ถามนะคะ ธนาคารหรือไปรษณีย์ ฉันบอกได้หมด',
        'ไปพิธีครั้งแรกเสร็จแล้ว ฉันจะเดินห่างออกมาหน่อยค่ะ ก่อนหน้านั้นต้องอยู่ใกล้ ๆ',
        'โทรศัพท์ยังอยู่ดีไหมคะ? เบอร์ฉันอยู่ท้าย ๆ รายชื่อค่ะ',
      ],
      fond: [
        'คำที่คุณพูดคราวก่อน ฉันยังจำได้นะคะ เป็นความลับจากท่านโนอึลค่ะ',
        'ขอบคุณสำหรับของขวัญค่ะ แต่พอแล้วนะคะ ฉันไม่อยากเสียปีก',
        'ไม่ได้ยินเสียงชักดาบจากที่ไหนสักแห่งเหรอคะ? …ถ้าไม่ได้ยินก็ดีแล้วค่ะ',
      ],
      again: [
        'หรือว่า… ไม่มีอะไรค่ะ แค่รู้สึกว่าไม่เหมือนเพิ่งเจอกันครั้งแรก',
        'ท่าทางเวลายิ้มเหมือนเคยเห็นที่ไหน ห้าร้อยปีก็อาจเป็นไปได้ค่ะ',
        'ชาตินี้เป็นยังไงบ้างคะ? อ้อ จำไม่ได้สินะ ไม่เป็นไรค่ะ',
      ],
    },
    svcYw: [
      ['ได้ยินเสียงระฆังใช่ไหมคะ? ถึงเวลาพิธีแล้วค่ะ', '{today} จับมือฉันไว้นะคะ แป๊บเดียวถึง'],
      ['อยู่นี่เอง หาตั้งนานแน่ะค่ะ', 'ดีจังที่ฉันมาถึงก่อนท่านโนอึล {today}'],
      ['ถึงเวลาแล้วค่ะ ที่ทำอยู่ไว้ทำทีหลังก็ได้ เมฆไม่หนีไปไหนหรอก', '{today}'],
    ],
    svcNoeul: [
      ['ถึงเวลาพิธีแล้ว', 'เจ้าคิดจะไปไหน? อย่าให้ข้าต้องเอื้อมมือไปจับฝักดาบ'],
      ['ถึงเวลา', 'ช่องชื่อเจ้าในบัญชียังว่างอยู่ ข้ามาเติมให้'],
      ['ลุกขึ้น ถึงเวลาพิธี', 'ปีกเหลืองปล่อยเจ้าตามใจเกินไป วันนี้ข้าพาไปเอง'],
    ],
    svcTodayYw: { church: 'วันนี้ที่มหาวิหารเมฆค่ะ', temple: 'วันนี้ที่วิหารดอกบัวค่ะ', mosque: 'วันนี้ที่มัสยิดรุ่งอรุณค่ะ' },
    svcTodayNoeul: { church: 'วันนี้ที่มหาวิหารเมฆ ตามมา', temple: 'วันนี้ที่วิหารดอกบัว ตามมา', mosque: 'วันนี้ที่มัสยิดรุ่งอรุณ ตามมา' },
    svcSoon1Yw: 'ระฆังครั้งที่สอง อีกไม่นานปีกเหลืองจะมารับ',
    rule1: 'หนึ่ง ต้องไปพิธีทางศาสนาเสมอค่ะ ทุกวันตอน {t} พอระฆังดังสองครั้ง ท่านโนอึลหรือฉันจะไปรับ จะเป็นศาสนสถานไหนก็แล้วแต่วันค่ะ',
    giftGreet: 'ของที่ฉันให้ไม่ต้องจ่ายค่ะ ต้องการอะไรคะ?',
  },
  en: {
    talk: {
      base: [
        'Do my wings look heavy? Yellow ones always do.',
        "I’ve left the shop empty. Up here, shops walk around.",
        'Someone down below was looking for you. Do you remember?',
        'The clouds are good today. On days like this your feet sink less.',
        'I tried to count how many souls I have looked after. I gave up. I remember every face, though.',
        "Five hundred years as a parent angel, and I'm still learning. With each soul, it’s my first time all over again.",
        "The Accubus following you again? They're not bad. Just… too affectionate.",
        "Have you met the twins next door? Lady Noeul looks after them. If they lock you out, just push the door twice more.",
        "Don't visit old Luen too often. Everyone who does comes back wanting to be born again.",
        'Heaven makes rubbish too. Who clears it up… please don\'t ask.',
        "My rank? The very bottom. That's why my wings are this colour.",
        "Everyone up here is smiling, aren't they? They've practised for a long time.",
        "Now and then I hear that someone who looks just like me runs a shop down below. I've never seen her. Really.",
        "Have you seen the taxi angels' wings? They rank far above me. Be polite when you talk to them.",
        'Some of the animals in the zoo came from below. Stay away from the bars.',
        'Please don’t be too kind to me. It’s easier for both of us that way.',
        'When the wind blows this way you can hear singing. They must be practising on the Hill of Sanctuaries.',
        'Just looking up at the big building in the middle makes my neck ache.',
        'Ask me anything, any time. I can only answer as far as I know.',
        "Don't hold back on spending. The bank doesn't get angry up here.",
      ],
      pre: [
        "The service day is close — {t}. When the bell rings, put down whatever you're doing.",
        'Have you eaten? Five minutes feel like fifty on an empty stomach.',
        "Don't be startled if Lady Noeul comes later. The sword… she's only holding it.",
        "I wonder where we'll go today. I hope it's the cathedral. The chairs there are soft.",
      ],
      post: [
        'You went to the service — well done. Do whatever you like now. Until the next service day, anyway.',
        'Legs gone numb from sitting? A little walking will sort that out.',
        "I hear Lady Noeul didn't say a word today. That's praise, from her.",
        "Don't the clouds feel a little firmer after the service? Maybe it's just me.",
      ],
      night: [
        "It's late. Shall I take you to your cottage? Just say the word.",
        'Angels get sleepy too. That is a secret.',
        "The stars come close at night. Don't reach for them. They're hotter than you'd think.",
      ],
      fresh: [
        "Still strange, isn't it? Everyone feels that way at first. I did too.",
        "If you don't know the way, ask me. The bank, the post office — I'll tell you everything.",
        "Once you've been to your first service, I'll keep a little more distance. Until then, I have to stay close.",
        "Still got your phone? My number's near the bottom of the list.",
      ],
      fond: [
        "I still remember what you said to me last time. Don't tell Lady Noeul.",
        "Thank you for the present. But that's enough now. I don't want to lose my wings.",
        "Did you hear a sword being drawn somewhere? …If you didn't, all the better.",
      ],
      again: [
        "By any chance… no, never mind. I just feel like we’ve met before.",
        "The way you smile — I've seen it somewhere. In five hundred years, that's possible.",
        "How was this life? Oh — you don't remember. That's all right.",
      ],
    },
    svcYw: [
      ["You heard the bell? It's time for the service.", '{today} Take my hand. It won\'t take long.'],
      ["There you are. I've been looking for you.", "I'm glad I got here before Lady Noeul. {today}"],
      ["It's time. Whatever you're doing can wait. The clouds aren't going anywhere.", '{today}'],
    ],
    svcNoeul: [
      ["It's time for the service.", "Where do you think you’re going? Don’t make me reach for my scabbard."],
      ['It is time.', 'The space for your name on the list is still blank. I’ve come to fill it in.'],
      ['On your feet. The service.', 'Yellow Wing lets you run too loose. Today I take you myself.'],
    ],
    svcTodayYw: { church: "Today it's the Cloud Cathedral.", temple: "Today it's the Lotus Hall.", mosque: "Today it's the Mosque of Dawn." },
    svcTodayNoeul: { church: 'The Cloud Cathedral, today. Follow me.', temple: 'The Lotus Hall, today. Follow me.', mosque: 'The Mosque of Dawn, today. Follow me.' },
    svcSoon1Yw: 'The second bell. Yellow Wing is coming for you.',
    rule1: 'One. The religious service is mandatory. Every day at {t}, when the bell rings twice, Lady Noeul or I will come for you. Which sanctuary — that is decided on the day.',
    giftGreet: 'What I give you is free. What do you need?',
  },
};
