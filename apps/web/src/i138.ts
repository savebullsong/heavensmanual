// 138차 글자: 천국에서 눈뜰 때 황색날개의 첫 대화 · 그 뒤 만날 때마다의 한마디 · 예배에 데리러 오는 이(노을 · 황색날개)
import type { Lang } from './i18n.ts';

type Sanct = 'church' | 'temple' | 'mosque';

interface Tx138 {
  /** 첫 대화 — 죽어서 천국에 올 때마다 (사용자가 쓴 대본, 138차) */
  arrive: {
    /** 지난 생에도 천국에서 만났던 영혼 — 황색날개만 알아본다 (지문) */
    again: string;
    wake: string;
    /** {name} 이름 · {g} 지난 생의 선업 */
    score: string;
    /** 이름이 없는 손님 */
    scoreAnon: string;
    intro: string;
    plan: string;
    ask: string;
    yes: string;
    no: string;
    yesReply: string;
    /** 지문 */
    yesSmile: string;
    noReply: string;
    phone: string;
    /** 대화 뒤 알림 */
    phoneToast: string;
    house: string;
    where: string;
    /** {name} · {t} 예배 시각 */
    bye: string;
    byeAnon: string;
  };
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
    arrive: {
      again: '(황색날개가 한참 당신 얼굴을 들여다본다. 무언가 말하려다 그만둔다.)',
      wake: '정신이 드세요? 기분은 좀 어떠세요?',
      score: '{name}님. 전생에 선업 {g}점으로 천국에 오시게 됐어요.',
      scoreAnon: '전생에 선업 {g}점으로 천국에 오시게 됐어요.',
      intro: '저는 담당 부모천사인 황색날개라고 해요. 당분간 모든 일정과 일상에서 저와 많은 시간 동행하시게 될 거예요.',
      plan: '천국의 규율을 충분히 익히고, 지리도 파악하고, 여러 형제자매님들과 친구도 되고… 그러는 거예요. 그리고 가장 중요한 건, 하느님과 좀 더 가까워지는 길을 배울 거예요.',
      ask: '저와 함께하실 건가요?',
      yes: '네',
      no: '아니요',
      yesReply: '감사합니다.',
      yesSmile: '(황색날개가 친절하게 웃는다.)',
      noReply: "천국에서 '싫어요'는 별로 없어요. 차차 배우시는 게 좋아요.",
      phone: '여기, 휴대전화를 지급해 드릴게요. 제 번호도 넣어 두었으니 필요할 때 연락하세요.',
      phoneToast: '휴대전화에 황색날개의 번호가 저장됐다.',
      house: '집에서 쉬고 싶을 때는 제게 말씀해 주세요. 모든 천국인에게는 주택이 지급돼요.',
      where: '어디에 제일 먼저 가 보고 싶으세요? 모든 게 유료지만 은행에서 돈을 빼면 되고, 출금 제한은 없어요.',
      bye: '{name}님, 행복한 천국 생활 누리세요. 단, 종교행사에는 반드시 시간에 맞춰서 참석하셔야 돼요. 매일 {t}예요.',
      byeAnon: '행복한 천국 생활 누리세요. 단, 종교행사에는 반드시 시간에 맞춰서 참석하셔야 돼요. 매일 {t}예요.',
    },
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
        '오늘 종교행사 아직이죠? {t}예요. 종이 두 번 울리면 하던 거 내려놓으세요.',
        '저녁은 드셨어요? 배고프면 오 분이 오십 분 같아요.',
        '이따 노을 님이 오셔도 놀라지 마세요. 칼은… 그냥 들고만 계신 거예요.',
        '오늘은 어디로 가게 될까요. 대성당이면 좋겠어요. 거긴 의자가 푹신해요.',
      ],
      post: [
        '오늘 행사 잘 다녀오셨어요. 이제 하고 싶은 거 하세요. 내일 {t}까지는요.',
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
    arrive: {
      again: '(ปีกเหลืองจ้องหน้าคุณอยู่นาน ทำท่าจะพูดอะไรบางอย่าง แล้วก็เงียบไป)',
      wake: 'รู้สึกตัวแล้วเหรอคะ? เป็นยังไงบ้างคะ?',
      score: 'คุณ {name} คะ ชาติก่อนคุณทำกรรมดีไว้ {g} แต้ม เลยได้ขึ้นมาสวรรค์ค่ะ',
      scoreAnon: 'ชาติก่อนคุณทำกรรมดีไว้ {g} แต้ม เลยได้ขึ้นมาสวรรค์ค่ะ',
      intro: 'ฉันชื่อปีกเหลือง เป็นเทวดาผู้ปกครองที่ดูแลคุณค่ะ ช่วงนี้คุณจะได้อยู่กับฉันบ่อยเลย ทั้งเรื่องนัดหมายและชีวิตประจำวันค่ะ',
      plan: 'เราจะเรียนรู้กฎของสวรรค์ให้ดี จำทางให้ได้ ผูกมิตรกับพี่น้องหลาย ๆ คน… ประมาณนั้นค่ะ และที่สำคัญที่สุด คือเรียนรู้หนทางที่จะใกล้ชิดพระเจ้ามากขึ้นค่ะ',
      ask: 'จะไปด้วยกันกับฉันไหมคะ?',
      yes: 'ไป',
      no: 'ไม่ไป',
      yesReply: 'ขอบคุณค่ะ',
      yesSmile: '(ปีกเหลืองยิ้มอย่างใจดี)',
      noReply: "บนสวรรค์ไม่ค่อยมีคำว่า 'ไม่' หรอกค่ะ ค่อย ๆ เรียนรู้ไปจะดีกว่านะคะ",
      phone: 'นี่ค่ะ โทรศัพท์มือถือที่สวรรค์มอบให้ ฉันใส่เบอร์ของฉันไว้แล้ว มีอะไรก็ติดต่อมานะคะ',
      phoneToast: 'เบอร์ของปีกเหลืองถูกบันทึกไว้ในโทรศัพท์แล้ว',
      house: 'ถ้าอยากกลับไปพักที่บ้าน บอกฉันได้เลยนะคะ ชาวสวรรค์ทุกคนได้รับบ้านค่ะ',
      where: 'อยากไปที่ไหนก่อนดีคะ? ที่นี่ทุกอย่างต้องจ่ายเงิน แต่ถอนจากธนาคารได้เลย ไม่มีวงเงินจำกัดค่ะ',
      bye: 'คุณ {name} คะ ขอให้มีความสุขกับชีวิตบนสวรรค์นะคะ แต่พิธีทางศาสนาต้องไปให้ตรงเวลาเสมอนะคะ มีทุกวันตอน {t} ค่ะ',
      byeAnon: 'ขอให้มีความสุขกับชีวิตบนสวรรค์นะคะ แต่พิธีทางศาสนาต้องไปให้ตรงเวลาเสมอนะคะ มีทุกวันตอน {t} ค่ะ',
    },
    talk: {
      base: [
        'ปีกดูหนักเหรอคะ? สีเหลืองก็เป็นแบบนี้แหละค่ะ',
        'ฉันปิดร้านไว้แล้วค่ะ ที่นี่ร้านค้าเดินได้',
        'ข้างล่างมีคนตามหาคุณอยู่นะคะ จำได้ไหม?',
        'วันนี้เมฆดีนะคะ วันแบบนี้เท้าไม่ค่อยจม',
        'ฉันเคยนับว่าดูแลวิญญาณมากี่ดวงแล้ว นับไปนับมาก็เลิกค่ะ แต่จำหน้าได้ทุกคนนะ',
        'เป็นเทวดาผู้ปกครองมาห้าร้อยปีแล้ว ยังทำไม่ค่อยเก่งเลยค่ะ เพราะวิญญาณแต่ละดวงก็เป็นครั้งแรกทั้งนั้น',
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
        'วันนี้ยังไม่ได้ไปพิธีใช่ไหมคะ? {t} นะคะ ระฆังดังสองครั้งเมื่อไหร่ ให้วางทุกอย่างไว้ก่อน',
        'ทานข้าวเย็นหรือยังคะ? ถ้าหิว ห้านาทีจะยาวเหมือนห้าสิบนาทีเลย',
        'เดี๋ยวท่านโนอึลมา อย่าตกใจนะคะ ดาบน่ะ… ท่านแค่ถือไว้เฉย ๆ',
        'วันนี้จะได้ไปที่ไหนนะ อยากให้เป็นมหาวิหาร เก้าอี้ที่นั่นนุ่มค่ะ',
      ],
      post: [
        'วันนี้ไปพิธีมาเรียบร้อยแล้ว ทีนี้อยากทำอะไรก็ทำเลยค่ะ จนถึง {t} พรุ่งนี้นะ',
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
      ['ถึงเวลาพิธีแล้ว', 'กำลังจะไปไหน? อย่าให้มือฉันต้องเอื้อมไปที่ฝักดาบ'],
      ['ถึงเวลา', 'ชื่อเจ้ายังว่างอยู่ในบัญชี ข้ามาเติมให้'],
      ['ลุกขึ้น ถึงเวลาพิธี', 'ปีกเหลืองปล่อยเจ้าตามใจเกินไป วันนี้ข้าพาไปเอง'],
    ],
    svcTodayYw: { church: 'วันนี้ที่มหาวิหารเมฆค่ะ', temple: 'วันนี้ที่วิหารดอกบัวค่ะ', mosque: 'วันนี้ที่มัสยิดรุ่งอรุณค่ะ' },
    svcTodayNoeul: { church: 'วันนี้ที่มหาวิหารเมฆ ตามมา', temple: 'วันนี้ที่วิหารดอกบัว ตามมา', mosque: 'วันนี้ที่มัสยิดรุ่งอรุณ ตามมา' },
    svcSoon1Yw: 'ระฆังครั้งที่สอง อีกไม่นานปีกเหลืองจะมารับ',
    rule1: 'หนึ่ง ต้องไปพิธีทางศาสนาเสมอค่ะ ทุกวันตอน {t} พอระฆังดังสองครั้ง ท่านโนอึลหรือฉันจะไปรับ จะเป็นศาสนสถานไหนก็แล้วแต่วันค่ะ',
    giftGreet: 'ของที่ฉันให้ไม่ต้องจ่ายค่ะ ต้องการอะไรคะ?',
  },
  en: {
    arrive: {
      again: '(Yellow Wing studies your face for a long moment. She almost says something, then lets it go.)',
      wake: 'Are you with me? How are you feeling?',
      score: '{name}. You earned {g} points of good in your past life — that is what brought you to heaven.',
      scoreAnon: 'You earned {g} points of good in your past life — that is what brought you to heaven.',
      intro: "I'm Yellow Wing, your parent angel. For a while, you'll be spending a lot of time with me — your schedule, your days, all of it.",
      plan: "You'll learn heaven's rules properly, find your way around, make friends with many brothers and sisters… that sort of thing. And most important of all, you'll learn the way to draw a little closer to God.",
      ask: 'Will you come along with me?',
      yes: 'Yes',
      no: 'No',
      yesReply: 'Thank you.',
      yesSmile: '(Yellow Wing smiles kindly.)',
      noReply: "There isn't much 'no' in heaven. It's better to learn that little by little.",
      phone: "Here — a phone, issued to you. My number's already in it. Call me whenever you need.",
      phoneToast: "Yellow Wing's number is saved in your phone.",
      house: 'When you want to rest at home, just tell me. Every citizen of heaven is given a house.',
      where: "Where would you like to go first? Everything here costs money, but you can simply take it out of the bank — there's no withdrawal limit.",
      bye: '{name}, enjoy a happy life in heaven. Only — you must attend the religious service on time. It is every day at {t}.',
      byeAnon: 'Enjoy a happy life in heaven. Only — you must attend the religious service on time. It is every day at {t}.',
    },
    talk: {
      base: [
        'Do my wings look heavy? Yellow ones always do.',
        "I've left the shop. Up here, shops walk around.",
        'Someone down below was looking for you. Do you remember?',
        'The clouds are good today. On days like this your feet sink less.',
        'I tried to count how many souls I have looked after. I gave up. I remember every face, though.',
        "Five hundred years as a parent angel, and I'm still clumsy at it. Every soul is a first time.",
        "The Accubus following you again? They're not bad. Just… too affectionate.",
        "Have you met the twins next door? They're Lady Noeul's. If they lock you out, just push the door twice more.",
        "Don't visit old Luen too often. Everyone who does comes back wanting to be born again.",
        'Heaven makes rubbish too. Who clears it up… please don\'t ask.',
        "My rank? The very bottom. That's why my wings are this colour.",
        "Everyone up here is smiling, aren't they? They've practised for a long time.",
        "Now and then I hear that someone who looks just like me runs a shop down below. I've never seen her. Really.",
        "Have you seen the taxi angels' wings? They rank far above me. Be polite when you talk to them.",
        'Some of the animals in the zoo came from below. Stay away from the bars.',
        'Be only moderately kind to me. It is easier for both of us.',
        'When the wind blows this way you can hear singing. They must be practising on the Hill of Sanctuaries.',
        'Just looking up at the big building in the middle makes my neck ache.',
        'Ask me anything, any time. I can only answer as far as I know.',
        "Don't hold back on spending. The bank doesn't get angry up here.",
      ],
      pre: [
        "You haven't been to today's service yet, have you? It's at {t}. When the bell rings twice, put down whatever you're doing.",
        'Have you eaten? Five minutes feel like fifty on an empty stomach.',
        "Don't be startled if Lady Noeul comes later. The sword… she's only holding it.",
        "I wonder where we'll go today. I hope it's the cathedral. The chairs there are soft.",
      ],
      post: [
        'You went to the service today — well done. Do whatever you like now. Until {t} tomorrow, anyway.',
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
        "By any chance… no, never mind. You just don't feel like someone I'm meeting for the first time.",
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
      ["It's time for the service.", "Going somewhere? Don't make my hand reach for the scabbard."],
      ['It is time.', 'Your name is still blank on the list. I came to fill it in.'],
      ['On your feet. The service.', 'Yellow Wing lets you run too loose. Today I take you myself.'],
    ],
    svcTodayYw: { church: "Today it's the Cloud Cathedral.", temple: "Today it's the Lotus Hall.", mosque: "Today it's the Mosque of Dawn." },
    svcTodayNoeul: { church: 'The Cloud Cathedral, today. Follow me.', temple: 'The Lotus Hall, today. Follow me.', mosque: 'The Mosque of Dawn, today. Follow me.' },
    svcSoon1Yw: 'The second bell. Yellow Wing is coming for you.',
    rule1: 'One. The religious service is mandatory. Every day at {t}, when the bell rings twice, Lady Noeul or I will come for you. Which sanctuary — that is decided on the day.',
    giftGreet: 'What I give you is free. What do you need?',
  },
};
