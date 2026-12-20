/**
 * 251차 문구 — 육격이 오늘 더 늘지 않는 까닭(갈래마다) · 자리를 비운 동안의 보고 · 전투 로그(최근 24시간) · 프라임가드 경호원 고르기
 */
import type { Lang } from './i18n.ts';
import type { BodySrc } from './i217.ts';

export interface T251 {
  /** 오늘 그 갈래로는 몸이 더 단련되지 않는다 (육격 경험치의 하루 상한) */
  bodyCapBy: Record<BodySrc, string>;
  /** 자리를 비운 동안 — 돌아오면 한 장으로 */
  awTitle: string;
  awHits: string; awBy: string; awExp: string; awNotes: string; awItems: string; awStolen: string; awQuiet: string;
  awDied: string; awDiedPk: string; awDiedMob: string; awDiedHz: string; awDiedUnknown: string; awClose: string;
  /** 전투 로그 */
  clBtn: string; clTitle: string; clSpan: string; clPkKill: string; clPkDown: string; clNotes: string; clItems: string; clNone: string; clRowKill: string; clRowDown: string; clPkHead: string;
  /** 현실에서는 결속을 맺지 않는다 */
  bondNoReal: string;
  /** 계약 기간 */
  pgEnded: string; pgAutoTag: string; // 253차: 요원 고르기 · 성향 · 기간 단추는 걷었다 (메뉴 — i253.ts)
  /** 251차 천국에 닿는 순서: 오두막 침대에서 황색날개가 깨운다(그림) → 왜 왔는지 → 밖으로 → 섬에서 '천국 구경 가기' 하나뿐 (예배는 노을과 말을 나눈 뒤부터) */
  hv: {
    again: string; wake: string[]; score: string; scoreAnon: string; intro: string; why: string[]; hut: string; out: string;
    isle: string[]; phoneToast: string; ready: string; tourBtn: string; readyAgain: string[]; tourGo: string; tourLand: string; cotGift: string;
  };
}

const ko: T251 = {
  bodyCapBy: {
    fight: '오늘은 싸움으로 몸이 더 단련되지 않는다. 내일 다시.',
    labor: '오늘은 일로 몸이 더 단련되지 않는다. 내일 다시.',
    gym: '오늘은 운동으로 몸이 더 단련되지 않는다. 내일 다시.',
    give: '오늘은 베풂으로 몸이 더 단련되지 않는다. 내일 다시.',
    home: '오늘은 집에서 쉬는 것으로 몸이 더 단련되지 않는다.',
    run: '오늘은 달리기로 몸이 더 단련되지 않는다. 내일 다시.',
  },
  awTitle: '자리를 비운 동안',
  awHits: '공격받은 횟수 {n}번',
  awBy: '{name}에게 {n}번 맞았다',
  awExp: '경험치 +{n}',
  awNotes: '노전 +{n}',
  awItems: '주운 물건 {n}개',
  awStolen: '털린 돈 {m}',
  awQuiet: '아무 일도 없었다.',
  awDied: '쓰러졌다 — {cause}',
  awDiedPk: '{name}의 손에',
  awDiedMob: '{name}에게',
  awDiedHz: '위험한 땅을 견디지 못했다',
  awDiedUnknown: '끝내 버티지 못했다',
  awClose: '닫기',
  clBtn: '전투 로그',
  clTitle: '전투 로그',
  clSpan: '최근 24시간 · {from} 이후',
  clPkHead: 'PK 기록',
  clPkKill: '쓰러뜨린 영혼 {n}',
  clPkDown: '쓰러진 횟수 {n}',
  clRowKill: '쓰러뜨렸다 — {name}',
  clRowDown: '쓰러졌다 — {name}',
  clNotes: '얻은 노전 {n}',
  clItems: '주운 물건 {n}개',
  clNone: '최근 24시간 동안 PK 기록이 없다.',
  bondNoReal: '현실에서는 결속을 맺을 수 없다. 결속은 지옥과 천국의 것이다.',
  pgEnded: '{tag} 계약이 끝나 자리를 떴다.',
  pgAutoTag: '자동 연장',
  hv: {
    again: "(황색날개가 당신 얼굴을 한참 들여다본다. 무언가 말하려다 그만둔다.)",
    wake: ["일어나세요. 이제 눈 떠도 괜찮아요.", "정신이 드세요? 기분은 좀 어떠세요?"],
    score: "{name}님, 지난 생에 쌓으신 선업이 {g}점이에요. 그래서 천국으로 오시게 됐어요.",
    scoreAnon: "지난 생에 쌓으신 선업이 {g}점이에요. 그래서 천국으로 오시게 됐어요.",
    intro: "저는 황색날개예요. 당신을 맡은 부모천사고요. 한동안은 하루하루를 저와 같이 보내시게 될 거예요.",
    why: ["놀라지 마세요. 이승에서의 숨은 다했어요.", "사람이 숨을 거두면 그동안 지은 선업과 악업을 저울에 올려요. 당신은 선업 쪽이 더 무거웠어요. 그래서 아래가 아니라 위로 올라오신 거예요.", "여기서 살아갈지, 다시 태어날지는 천천히 정하셔도 돼요. 아무도 재촉하지 않아요."],
    hut: "여기는 당신 오두막이에요. 천국에 온 영혼은 누구나 집을 한 채씩 받아요. 침대가 좀 좁죠? 가구는 차차 바꾸시면 돼요.",
    out: "밖으로 나와 보세요. 문 앞에서 기다릴게요.",
    isle: ["여기가 당신이 살 구름 섬이에요. 오두막 하나, 이웃집 하나, 그리고 하늘이요.", "천국의 규율을 익히고, 길도 알아 두고, 형제자매님들과 친구도 되고… 그렇게 지내시면 돼요. 그리고 제일 중요한 건, 하느님께 조금씩 가까워지는 길을 배우는 거예요.", "참, 휴대전화를 드릴게요. 제 번호를 넣어 두었으니까 필요할 때 언제든 연락하세요.", "천국에선 모든 게 유료예요. 그래도 걱정은 마세요. 은행에 가면 돈을 찾을 수 있고, 출금 한도도 없어요.", "예배는 정해진 날이 따로 있어요. 그건 노을이라는 천사가 알려 줄 거예요. 칼을 차고 다니지만, 보기만큼 무서운 분은 아니에요."],
    phoneToast: "휴대전화에 황색날개의 번호가 저장됐다.",
    ready: "이제 아래로 내려가서 천국을 구경시켜 드릴게요. 준비가 되면 말씀해 주세요.",
    tourBtn: "천국 구경 가기",
    readyAgain: ["준비되셨어요?", "천천히 하세요. 구름은 어디 안 가요.", "섬은 다 둘러보셨어요?"],
    tourGo: "제 손 꼭 잡으세요. 날개가 조금 흔들려요.",
    tourLand: "여기가 천국 1층이에요. 다들 친절하니까 천천히 걸어 보세요. 저는 곁에 있을게요.",
    cotGift: "오두막에 1인용 간이 침대가 놓였다. 건물 관리에서 옮기거나, 가구점에서 팔 수 있다.",
  },
};

const en: T251 = {
  bodyCapBy: {
    fight: 'Fighting won’t build your body any further today. Try again tomorrow.',
    labor: 'Work won’t build your body any further today. Try again tomorrow.',
    gym: 'Training won’t build your body any further today. Try again tomorrow.',
    give: 'Giving won’t build your body any further today. Try again tomorrow.',
    home: 'Resting at home won’t build your body any further today.',
    run: 'Running won’t build your body any further today. Try again tomorrow.',
  },
  awTitle: 'While you were away',
  awHits: 'Attacked {n} times',
  awBy: 'Hit {n} times by {name}',
  awExp: 'EXP +{n}',
  awNotes: 'Obols +{n}',
  awItems: '{n} items picked up',
  awStolen: 'Lost to thieves {m}',
  awQuiet: 'Nothing happened.',
  awDied: 'You fell — {cause}',
  awDiedPk: 'at the hands of {name}',
  awDiedMob: 'to {name}',
  awDiedHz: 'the dangerous ground was too much',
  awDiedUnknown: 'you could not hold on',
  awClose: 'Close',
  clBtn: 'Combat log',
  clTitle: 'Combat log',
  clSpan: 'Last 24 hours · since {from}',
  clPkHead: 'PK record',
  clPkKill: 'Souls downed {n}',
  clPkDown: 'Times downed {n}',
  clRowKill: 'Downed — {name}',
  clRowDown: 'Fell to — {name}',
  clNotes: 'Obols earned {n}',
  clItems: 'Items picked up {n}',
  clNone: 'No PK in the last 24 hours.',
  bondNoReal: 'Bonds can’t be made in the living world. They belong to hell and heaven.',
  pgEnded: 'The {tag} contract ended and they left.',
  pgAutoTag: 'auto-renew',
  hv: {
    again: "(Yellow Wing studies your face for a long moment. She starts to say something, then lets it go.)",
    wake: ["Wake up. It's all right to open your eyes now.", "Are you with me? How are you feeling?"],
    score: "{name}, the good you did in your last life came to {g}. That is why you were brought to Heaven.",
    scoreAnon: "The good you did in your last life came to {g}. That is why you were brought to Heaven.",
    intro: "I'm Yellow Wing, the guardian angel looking after you. For a while, you'll spend your days with me.",
    why: ["Don't be frightened. Your breath in the world below has run out.", "When someone draws their last breath, their good and evil deeds go on the scales. Yours tipped toward the good. So you came up, not down.", "Whether you stay here or are born again, you can decide slowly. No one will rush you."],
    hut: "This is your hut. Every soul who comes to Heaven is given a home. The bed's a bit narrow, isn't it? You can change the furniture in your own time.",
    out: "Come outside when you're ready. I'll wait by the door.",
    isle: ["This is the cloud island where you'll live. One hut, one neighbor, and the sky.", "You'll learn Heaven's rules, find your way around, make friends with the brothers and sisters here... And most of all, you'll learn the way to come a little closer to God.", "Oh, and here's a phone. I've saved my number in it, so call me whenever you need me.", "Everything in Heaven costs money. Don't worry, though. The bank will give you cash, and there's no withdrawal limit.", "Worship has its own days. An angel named Noeul will tell you about that. She wears a sword, but she isn't as frightening as she looks."],
    phoneToast: "Yellow Wing's number was saved to your phone.",
    ready: "Now let me take you down and show you around Heaven. Tell me when you're ready.",
    tourBtn: "Go see Heaven",
    readyAgain: ["Ready?", "Take your time. The clouds aren't going anywhere.", "Have you looked around the island?"],
    tourGo: "Hold my hand tight. My wings wobble a little.",
    tourLand: "This is Heaven's first floor. Everyone here is kind, so take a slow walk. I'll be right beside you.",
    cotGift: "A single cot bed was set up in your hut. You can move it in Building management, or sell it at the furniture store.",
  },
};

const th: T251 = {
  bodyCapBy: {
    fight: 'วันนี้การต่อสู้ไม่ทำให้ร่างกายแกร่งขึ้นอีกแล้ว พรุ่งนี้ค่อยว่ากัน',
    labor: 'วันนี้การทำงานไม่ทำให้ร่างกายแกร่งขึ้นอีกแล้ว พรุ่งนี้ค่อยว่ากัน',
    gym: 'วันนี้การออกกำลังไม่ทำให้ร่างกายแกร่งขึ้นอีกแล้ว พรุ่งนี้ค่อยว่ากัน',
    give: 'วันนี้การให้ไม่ทำให้ร่างกายแกร่งขึ้นอีกแล้ว พรุ่งนี้ค่อยว่ากัน',
    home: 'วันนี้การพักที่บ้านไม่ทำให้ร่างกายแกร่งขึ้นอีกแล้ว',
    run: 'วันนี้การวิ่งไม่ทำให้ร่างกายแกร่งขึ้นอีกแล้ว พรุ่งนี้ค่อยว่ากัน',
  },
  awTitle: 'ระหว่างที่ไม่อยู่',
  awHits: 'ถูกโจมตี {n} ครั้ง',
  awBy: 'โดน {name} ตี {n} ครั้ง',
  awExp: 'ค่าประสบการณ์ +{n}',
  awNotes: 'โอบอล +{n}',
  awItems: 'เก็บของได้ {n} ชิ้น',
  awStolen: 'ถูกขโมย {m}',
  awQuiet: 'ไม่มีอะไรเกิดขึ้น',
  awDied: 'ล้มลง — {cause}',
  awDiedPk: 'ด้วยมือของ {name}',
  awDiedMob: 'โดย {name}',
  awDiedHz: 'ทนพื้นอันตรายไม่ไหว',
  awDiedUnknown: 'ทนไม่ไหวในที่สุด',
  awClose: 'ปิด',
  clBtn: 'บันทึกการต่อสู้',
  clTitle: 'บันทึกการต่อสู้',
  clSpan: '24 ชั่วโมงล่าสุด · ตั้งแต่ {from}',
  clPkHead: 'บันทึก PK',
  clPkKill: 'ล้มวิญญาณได้ {n}',
  clPkDown: 'ถูกล้ม {n} ครั้ง',
  clRowKill: 'ล้มได้ — {name}',
  clRowDown: 'ถูกล้ม — {name}',
  clNotes: 'โอบอลที่ได้ {n}',
  clItems: 'ของที่เก็บได้ {n} ชิ้น',
  clNone: '24 ชั่วโมงล่าสุดไม่มีบันทึก PK',
  bondNoReal: 'ในโลกจริงสร้างพันธะไม่ได้ พันธะเป็นของนรกและสวรรค์',
  pgEnded: 'สัญญา{tag}หมดแล้ว เลยออกไป',
  pgAutoTag: 'ต่ออัตโนมัติ',
  hv: {
    again: "(ปีกเหลืองจ้องหน้าคุณอยู่นาน ทำท่าจะพูดอะไรบางอย่าง แล้วก็เงียบไป)",
    wake: ["ตื่นเถอะค่ะ ลืมตาได้แล้วนะคะ", "รู้สึกตัวแล้วใช่ไหมคะ? รู้สึกยังไงบ้างคะ?"],
    score: "คุณ {name} คะ ชาติก่อนคุณทำกรรมดีไว้ {g} แต้ม คุณจึงได้ขึ้นมาสวรรค์ค่ะ",
    scoreAnon: "ชาติก่อนคุณทำกรรมดีไว้ {g} แต้ม คุณจึงได้ขึ้นมาสวรรค์ค่ะ",
    intro: "ฉันชื่อปีกเหลือง เป็นเทวดาผู้ปกครองที่ดูแลคุณค่ะ ช่วงนี้คุณจะได้ใช้ชีวิตแต่ละวันไปกับฉันนะคะ",
    why: ["อย่าตกใจนะคะ ลมหายใจของคุณในโลกมนุษย์หมดลงแล้ว", "เมื่อคนเราสิ้นลม กรรมดีและกรรมชั่วที่ทำไว้จะถูกวางลงบนตาชั่ง ฝั่งกรรมดีของคุณหนักกว่า คุณจึงได้ขึ้นมาข้างบน ไม่ใช่ลงไปข้างล่าง", "จะอยู่ที่นี่หรือไปเกิดใหม่ ค่อย ๆ ตัดสินใจก็ได้ค่ะ ไม่มีใครเร่งคุณหรอก"],
    hut: "ที่นี่คือกระท่อมของคุณค่ะ วิญญาณทุกดวงที่มาสวรรค์จะได้รับบ้านหนึ่งหลัง เตียงแคบไปหน่อยใช่ไหมคะ ค่อย ๆ เปลี่ยนเฟอร์นิเจอร์ทีหลังได้ค่ะ",
    out: "ออกมาข้างนอกสิคะ ฉันจะรออยู่หน้าประตู",
    isle: ["นี่คือเกาะเมฆที่คุณจะอยู่ค่ะ มีกระท่อมหนึ่งหลัง เพื่อนบ้านหนึ่งหลัง แล้วก็ท้องฟ้า", "คุณจะได้เรียนรู้กฎของสวรรค์ จำทางไปไหนมาไหน ผูกมิตรกับพี่น้องที่นี่… แค่นั้นเองค่ะ และที่สำคัญที่สุด คือการเรียนรู้หนทางที่จะใกล้ชิดพระเจ้ามากขึ้นทีละนิด", "อ้อ นี่โทรศัพท์มือถือค่ะ ฉันใส่เบอร์ของฉันไว้แล้ว มีอะไรโทรหาได้ตลอดนะคะ", "บนสวรรค์ทุกอย่างต้องจ่ายเงินค่ะ แต่ไม่ต้องห่วง ไปที่ธนาคารก็ถอนเงินได้ และไม่มีวงเงินจำกัดด้วย", "พิธีทางศาสนามีวันของมันค่ะ เรื่องนั้นเทวดาชื่อโนอึลจะบอกคุณเอง เธอพกดาบก็จริง แต่ไม่ได้น่ากลัวอย่างที่เห็นหรอกค่ะ"],
    phoneToast: "เบอร์ของปีกเหลืองถูกบันทึกไว้ในโทรศัพท์แล้ว",
    ready: "เดี๋ยวฉันจะพาลงไปเที่ยวชมสวรรค์นะคะ พร้อมเมื่อไหร่ก็บอกได้เลยค่ะ",
    tourBtn: "ไปเที่ยวชมสวรรค์",
    readyAgain: ["พร้อมแล้วเหรอคะ?", "ค่อย ๆ ก็ได้ค่ะ เมฆไม่หนีไปไหนหรอก", "ดูรอบเกาะครบแล้วหรือยังคะ?"],
    tourGo: "จับมือฉันไว้แน่น ๆ นะคะ ปีกจะโยกนิดหน่อย",
    tourLand: "ที่นี่คือสวรรค์ชั้น 1 ค่ะ ทุกคนใจดี ค่อย ๆ เดินชมไปนะคะ ฉันจะอยู่ข้าง ๆ คุณเอง",
    cotGift: "มีเตียงเดี่ยวราคาประหยัดวางไว้ในกระท่อมแล้ว ย้ายได้ในเมนูจัดการอาคาร หรือขายที่ร้านเฟอร์นิเจอร์ก็ได้",
  },
};

export const X251: Record<Lang, T251> = { ko, th, en };
