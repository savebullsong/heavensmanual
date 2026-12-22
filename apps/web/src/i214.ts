// 214차: 서큐버스의 레오타드 (444번째 휴식의 선물) · 춤
import type { Lang } from './i18n.ts';

export interface T214 {
  /** 여자 몸이 아니면 입지 못한다 (토스트) */
  femOnly: string[];
  /** 장비 활용 칸의 이름 */
  dance: string; danceStop: string;
  /** 여기서는 · 싸우는 중에는 출 수 없다 */
  danceHere: string; danceFight: string;
  /** 춤을 시작할 때 내 머리 위 */
  danceSelf: string[];
  /** 지옥의 영혼 · 마을 사람이 구경하며 */
  danceSeen: string[];
  /** 경비병이 구경하며 */
  danceGuard: string[];
  /** 서큐버스가 구경하며 (자기 옷이다) */
  danceSucc: string[];
  /** 현실의 행인이 구경하며 */
  danceReal: string[];
  /** 서큐버스 휴식 100 · 222 · 333 · 400번째에 (n = 몇 번째) */
  leoTease: ((n: number) => string)[];
  /** 440번째부터 443번째까지 (left = 남은 번) */
  leoNear: ((left: number) => string)[];
  /** 444번째: 선물을 건네며 (여자 몸) — 한 묶음씩 */
  leoGift: string[][];
  /** 444번째: 남자 몸으로 왔을 때 */
  leoGiftM: string[][];
  /** 888번째처럼 다시 444번을 채웠는데 이미 지니고 있으면 */
  leoAgain: string[];
  /** 받았다 ({item}) */
  leoGot: string;
}

export const X214: Record<Lang, T214> = {
  ko: {
    femOnly: [
      '이 옷은 여자 몸에만 맞는다.',
      '가슴선부터 몸에 맞지 않는다. 여자 몸이 아니면 입을 수 없다.',
      '공단이 미끄러져 흘러내린다. 이 몸으로는 못 입는다.',
      '서큐버스가 여자 몸에 맞춰 꿰맨 옷이다. 입을 수 없다.',
    ],
    dance: '춤추기', danceStop: '춤 멈추기',
    danceHere: '여기서는 춤출 수 없다.', danceFight: '싸우는 중에는 춤출 수 없다.',
    danceSelf: [
      '♪ 음… 음음…',
      '여기가 무대지 뭐.',
      '하나, 둘, 셋… 넷.',
      '언니가 가르쳐 준 대로.',
      '지옥에도 박자는 있어.',
      '♪ 라, 라라—',
      '보는 사람 있으면 더 좋고.',
      '숨 한 번 고르고… 시작.',
      '구두굽 소리 좋다.',
      '오늘 하루는 여기서 털어 버리자.',
      '♪ 흐음, 흠—',
      '발끝이 먼저 기억하네.',
    ],
    danceSeen: [
      '저 옷… 서큐버스 집 옷 아니야?',
      '지옥에서 춤추는 사람은 처음 봐.',
      '박자가 어디서 들리는 거지? 나만 안 들려?',
      '저렇게 돌면 어지럽지도 않나.',
      '하… 나도 저렇게 가볍던 때가 있었는데.',
      '구두 소리가 뼈까지 울리네.',
      '여기 사람들 눈이 다 저리로 가.',
      '배급 줄 서다 말고 이게 무슨 구경이야.',
      '춤값은 노전으로 내야 하나?',
      '살아 있을 때 저렇게 춰 봤으면 덜 억울했을 텐데.',
      '어머, 하트가 떠다녀.',
      '눈을 못 떼겠네. 나 지금 홀린 건가.',
      '박수라도 쳐 줘야 하나…',
      '저 스타킹, 불빛에 살이 비치네.',
    ],
    danceGuard: [
      '거기, 길 막지 마라. …한 곡만이다.',
      '근무 중엔 안 본다. 안 보고 있다.',
      '규정에 춤 금지는 없지. 아직은.',
      '발 구르는 소리에 초소가 울린다.',
      '흠. 박자는 맞네.',
      '보고서에 뭐라고 적나. "이상 없음, 춤추는 자 하나."',
      '다 추면 곧장 흩어져라.',
      '서큐버스 옷이군. 그 집 단골이었나.',
      '구경꾼 모이기 전에 끝내라.',
      '…창 자루로 박자 맞추는 거 아니다. 손이 저린 거다.',
    ],
    danceSucc: [
      '내 옷이 제 주인을 찾았네.',
      '골반을 조금 더. 그렇지.',
      '444번이나 다녀간 보람이 있네.',
      '그 공단은 돌 때 제일 예뻐.',
      '스타킹 올 나가지 않게 조심해.',
      '박자 놓쳤어. 다시, 하나 둘.',
      '보는 내가 다 숨이 차네.',
      '그렇게 추면 아래층 언니들이 질투해.',
      '손끝까지. 손끝까지가 춤이야.',
      '좋아. 오늘 쉬는 값은 그걸로 받을게. …농담이야.',
    ],
    danceReal: [
      '와, 길거리 공연인가?',
      '저 옷 뭐야, 촬영 중이에요?',
      '폰 꺼내, 폰.',
      '이 시간에 저 차림으로…',
      '박자 좋다. 음악은 어디서 나와?',
      '팁 통은 어디 있어요?',
      '구두굽 높은 거 봐.',
      '저 사람 아까부터 계속 돌고 있어.',
      '나도 저렇게 막 출 수 있으면 좋겠다.',
      '애들 보는 데서… 아니, 근데 잘 추네.',
    ],
    leoTease: [
      (n) => `벌써 ${n}번째야. 이쯤 되면 단골이 아니라 식구지.`,
      (n) => `${n}번. 아래위층 언니들이 네 얘기를 해. 지친 얼굴로 꼬박꼬박 온다고.`,
      (n) => `${n}번째 쉬러 왔네. 숫자를 세는 건 너만이 아니야.`,
      (n) => `세어 봤어? ${n}번이야. …나도 세는 버릇이 있거든.`,
      (n) => `${n}번이면 몸이 이 방을 기억해. 계단 내려오는 발소리만 들어도 알아.`,
      (n) => `${n}번. 여기서 잠든 시간만 모아도 한 철은 되겠다.`,
    ],
    leoNear: [
      (left) => `${left}번만 더 와. 줄 게 있어.`,
      (left) => `앞으로 ${left}번. 그때까지 아무 데서나 쓰러지지 마.`,
      (left) => `${left}번 남았어. 뭘 주냐고? 와 보면 알아.`,
    ],
    leoGift: [
      ['444번. 지옥에서 4는 좋은 숫자가 아니라지만, 세 번 겹치면 이야기가 달라.', '이거, 내가 처음 이 일을 시작할 때 입던 거야. 이제 나한텐 안 맞아.', '입고 춤춰 봐. 지친 사람들 눈이 잠깐은 쉬어 갈 거야.'],
      ['네가 444번째로 잠든 동안, 이걸 손봐 뒀어.', '공단은 진홍, 스타킹은 연기처럼 얇게. 내 취향 알지?', '장비 쓰는 칸에 춤이 하나 생길 거야. 꺼내 봐.'],
      ['손 내밀어 봐. 아니, 돈 말고.', '444번이나 내 곁에서 숨을 고른 사람한테만 주는 거야.', '입으면 발이 먼저 박자를 기억할 거야.'],
      ['오늘은 쉬는 값 안 받을게. …거짓말이야, 받았어. 대신 이거.', '서큐버스의 레오타드. 이름은 촌스러워도 몸에 감기면 달라.', '춤추다 넘어지지만 마. 굽이 높으니까.'],
    ],
    leoGiftM: [
      ['444번. 약속은 약속이니까.', '너한테 맞는 옷은 아니야. 입어 봤자 공단만 흘러내릴걸.', '네 곁의 여자한테 건네줘. 버릴 순 없어도 건넬 순 있으니까.'],
      ['이건 여자 몸에만 맞게 꿰맨 거야.', '그래도 444번을 채운 사람을 빈손으로 보낼 순 없지.', '누구에게 줄지는 네가 골라.'],
    ],
    leoAgain: [
      '또 444번이네. 그 옷은 잘 있지? 하나면 충분해.',
      '네 가방에 내 옷이 이미 있잖아. 욕심은.',
      '그 옷은 한 사람에게 한 벌씩만 꿰매. 다음 444번엔… 글쎄.',
    ],
    leoGot: '{item}을(를) 받았다.',
  },
  th: {
    femOnly: [
      'ชุดนี้ใส่ได้เฉพาะร่างผู้หญิง',
      'แค่ช่วงอกก็ไม่เข้ากับร่างแล้ว ถ้าไม่ใช่ร่างผู้หญิงก็ใส่ไม่ได้',
      'ผ้าซาตินลื่นไหลหลุดลงมา ร่างนี้ใส่ไม่ได้',
      'ซัคคิวบัสเย็บชุดนี้ให้พอดีกับร่างผู้หญิง ใส่ไม่ได้',
    ],
    dance: 'เต้นรำ', danceStop: 'หยุดเต้น',
    danceHere: 'เต้นตรงนี้ไม่ได้', danceFight: 'กำลังต่อสู้อยู่ เต้นไม่ได้',
    danceSelf: [
      '♪ อืม… อืมม…',
      'ตรงนี้แหละเวที',
      'หนึ่ง สอง สาม… สี่',
      'ตามที่พี่สาวสอนไว้',
      'นรกก็มีจังหวะนะ',
      '♪ ลา ลาลา—',
      'มีคนดูก็ยิ่งดี',
      'ตั้งลมหายใจให้ดี… เริ่ม',
      'เสียงส้นรองเท้าเพราะดี',
      'วันนี้ปัดทิ้งทุกอย่างไว้ตรงนี้',
      '♪ ฮืม ฮึม—',
      'ปลายเท้าจำได้ก่อนเลย',
    ],
    danceSeen: [
      'ชุดนั้น… ชุดจากบ้านซัคคิวบัสไม่ใช่เหรอ',
      'เพิ่งเคยเห็นคนเต้นในนรก',
      'จังหวะนั่นมาจากไหน ฉันไม่ได้ยินอยู่คนเดียวเหรอ',
      'หมุนขนาดนั้นไม่เวียนหัวเหรอ',
      'เฮ้อ… ฉันก็เคยตัวเบาแบบนั้น',
      'เสียงรองเท้าสะเทือนถึงกระดูก',
      'สายตาทุกคนแถวนี้หันไปทางนั้นหมด',
      'ต่อแถวรับปันส่วนอยู่ดีๆ ได้ดูอะไรเนี่ย',
      'ค่าดูเต้นต้องจ่ายเป็นโอบอลไหม',
      'ตอนยังมีชีวิตถ้าได้เต้นแบบนั้นคงเสียดายน้อยกว่านี้',
      'อุ๊ย มีหัวใจลอยอยู่',
      'ละสายตาไม่ได้เลย โดนมนต์เข้าแล้วมั้ง',
      'ต้องปรบมือให้ไหมเนี่ย…',
      'ถุงน่องนั่น ต้องแสงแล้วเห็นผิวรำไร',
    ],
    danceGuard: [
      'ตรงนั้น อย่าขวางทาง …เพลงเดียวพอ',
      'เวลาเข้าเวรไม่ดู ไม่ได้ดูอยู่',
      'ระเบียบไม่ได้ห้ามเต้น ยังไม่ห้าม',
      'เสียงกระทืบเท้าจนป้อมยามสั่น',
      'หืม จังหวะก็ได้อยู่',
      'จะเขียนรายงานว่าไง "ไม่มีเหตุผิดปกติ มีคนเต้นหนึ่งคน"',
      'เต้นเสร็จแล้วแยกย้ายทันที',
      'ชุดซัคคิวบัสนี่ เป็นขาประจำบ้านนั้นเหรอ',
      'จบก่อนคนมามุงนะ',
      '…ไม่ได้เคาะด้ามหอกตามจังหวะ มือมันชาเฉยๆ',
    ],
    danceSucc: [
      'ชุดของฉันเจอเจ้าของแล้ว',
      'สะโพกอีกนิด นั่นแหละ',
      'มาตั้ง 444 ครั้งไม่เสียเปล่าจริงๆ',
      'ซาตินนั่นสวยที่สุดตอนหมุน',
      'ระวังถุงน่องขาดนะ',
      'หลุดจังหวะแล้ว ใหม่ หนึ่ง สอง',
      'คนดูยังเหนื่อยแทนเลย',
      'เต้นแบบนั้น พี่สาวชั้นล่างอิจฉาแน่',
      'ถึงปลายนิ้ว ปลายนิ้วก็คือการเต้น',
      'ดีมาก ค่าพักวันนี้รับเป็นการเต้นแล้วกัน …ล้อเล่น',
    ],
    danceReal: [
      'ว้าว การแสดงริมถนนเหรอ',
      'ชุดอะไรน่ะ ถ่ายทำอะไรอยู่เหรอคะ',
      'หยิบมือถือ มือถือ',
      'ป่านนี้แล้วยังแต่งแบบนั้น…',
      'จังหวะดี เพลงมาจากไหน',
      'กล่องทิปอยู่ไหนคะ',
      'ดูส้นรองเท้าสูงนั่นสิ',
      'คนนั้นหมุนมาตั้งแต่เมื่อกี้แล้ว',
      'อยากเต้นได้เต็มที่แบบนั้นบ้างจัง',
      'ต่อหน้าเด็กๆ… เอ่อ แต่ก็เต้นเก่งนะ',
    ],
    leoTease: [
      (n) => `ครั้งที่ ${n} แล้วนะ ถึงขั้นนี้ไม่ใช่ขาประจำแล้ว เป็นคนในบ้าน`,
      (n) => `${n} ครั้ง พี่สาวชั้นบนชั้นล่างพูดถึงเธอกันใหญ่ ว่ามาสม่ำเสมอด้วยหน้าเหนื่อยๆ`,
      (n) => `มาพักเป็นครั้งที่ ${n} คนที่นับไม่ได้มีแค่เธอนะ`,
      (n) => `นับไว้หรือเปล่า ${n} ครั้งแล้ว …ฉันก็ชอบนับเหมือนกัน`,
      (n) => `${n} ครั้งแล้วร่างกายจำห้องนี้ได้ แค่ได้ยินเสียงเท้าลงบันไดก็รู้`,
      (n) => `${n} ครั้ง เวลาที่หลับอยู่ตรงนี้รวมกันได้เป็นฤดูหนึ่งแล้ว`,
    ],
    leoNear: [
      (left) => `มาอีกแค่ ${left} ครั้ง มีของจะให้`,
      (left) => `อีก ${left} ครั้ง จนกว่าจะถึงตอนนั้นอย่าล้มที่ไหนล่ะ`,
      (left) => `เหลืออีก ${left} ครั้ง ให้อะไรน่ะเหรอ มาแล้วจะรู้`,
    ],
    leoGift: [
      ['444 ครั้ง ในนรกเลขสี่ไม่ใช่เลขดี แต่ถ้าซ้อนกันสามตัวก็อีกเรื่อง', 'ชุดนี้ฉันใส่ตอนเริ่มทำงานนี้ใหม่ๆ ตอนนี้ฉันใส่ไม่ได้แล้ว', 'ใส่แล้วเต้นดูสิ ตาของคนเหนื่อยๆ จะได้พักสักครู่'],
      ['ระหว่างที่เธอหลับเป็นครั้งที่ 444 ฉันซ่อมชุดนี้ไว้ให้', 'ซาตินสีแดงเข้ม ถุงน่องบางเหมือนควัน รู้ใจฉันใช่ไหม', 'ในช่องใช้อุปกรณ์จะมีท่าเต้นเพิ่มขึ้นมา ลองใช้ดูสิ'],
      ['ยื่นมือมาสิ ไม่ใช่เงินนะ', 'ให้เฉพาะคนที่มาพักหายใจข้างฉันถึง 444 ครั้ง', 'ใส่แล้วเท้าจะจำจังหวะได้ก่อน'],
      ['วันนี้ไม่เก็บค่าพักนะ …โกหก เก็บไปแล้ว แต่เอานี่ไปแทน', 'ชุดลีโอตาร์ดของซัคคิวบัส ชื่อเชยหน่อยแต่พอรัดรูปแล้วไม่เหมือนกัน', 'เต้นแล้วอย่าล้มล่ะ ส้นสูงนะ'],
    ],
    leoGiftM: [
      ['444 ครั้ง สัญญาก็คือสัญญา', 'ไม่ใช่ชุดที่เธอใส่ได้ ใส่ไปซาตินก็ไหลหลุดลงมาเปล่าๆ', 'ส่งต่อให้ผู้หญิงข้างตัวเธอเถอะ ทิ้งไม่ได้ แต่ส่งต่อได้'],
      ['ชุดนี้เย็บให้พอดีกับร่างผู้หญิงเท่านั้น', 'แต่คนที่มาครบ 444 ครั้ง จะให้กลับมือเปล่าก็ไม่ได้', 'จะให้ใครก็เลือกเองนะ'],
    ],
    leoAgain: [
      '444 ครั้งอีกแล้ว ชุดนั้นยังอยู่ดีใช่ไหม ชุดเดียวก็พอ',
      'ในกระเป๋าเธอมีชุดของฉันอยู่แล้วนี่ โลภจริง',
      'ชุดนั้นฉันเย็บให้คนละชุดเท่านั้น 444 ครั้งหน้า… ไม่รู้สิ',
    ],
    leoGot: 'ได้รับ {item}',
  },
  en: {
    femOnly: [
      'This only fits a woman’s body.',
      'It doesn’t even sit right at the chest. Only a woman can wear this.',
      'The satin slides right off. Not in this body.',
      'The succubus sewed this for a woman’s frame. You can’t wear it.',
    ],
    dance: 'Dance', danceStop: 'Stop dancing',
    danceHere: 'You can’t dance here.', danceFight: 'You can’t dance in the middle of a fight.',
    danceSelf: [
      '♪ Mm… mm-mm…',
      'Any floor is a stage.',
      'One, two, three… four.',
      'Just like she taught me.',
      'Even hell keeps time.',
      '♪ La, la-la—',
      'Better with an audience.',
      'One breath… and go.',
      'I love the sound of these heels.',
      'Shake the whole day off, right here.',
      '♪ Hmm, hm—',
      'My toes remember first.',
    ],
    danceSeen: [
      'That outfit… isn’t that from the succubus’s place?',
      'Never seen anyone dance in hell before.',
      'Where’s that beat coming from? Am I the only one who can’t hear it?',
      'How does she spin like that and not get dizzy?',
      'Hah… I used to be that light on my feet.',
      'Those heels ring right down to the bone.',
      'Every eye around here just went that way.',
      'I came for rations and got a show.',
      'Do we pay for the dance in obols?',
      'If I’d danced like that while I was alive, I’d have fewer regrets.',
      'Oh — there are hearts floating.',
      'Can’t look away. Am I being charmed?',
      'Should I… clap?',
      'You can see skin through those stockings in this light.',
    ],
    danceGuard: [
      'You there, don’t block the road. …One song.',
      'I don’t watch on duty. I’m not watching.',
      'No rule against dancing. Not yet.',
      'The stomping’s rattling the guard post.',
      'Hm. On the beat, at least.',
      'What do I write in the report? “All quiet. One dancer.”',
      'When you’re done, move along.',
      'Succubus clothes. A regular at that house, are you?',
      'Wrap it up before a crowd forms.',
      '…I’m not tapping my spear to it. My hand’s numb.',
    ],
    danceSucc: [
      'My outfit found its owner.',
      'A little more hip. There.',
      'Four hundred forty-four visits, and worth it.',
      'That satin looks best mid-spin.',
      'Mind you don’t ladder those stockings.',
      'You lost the beat. Again — one, two.',
      'I’m out of breath just watching.',
      'Dance like that and the girls downstairs will be jealous.',
      'All the way to your fingertips. That’s the dance.',
      'Fine. I’ll take tonight’s rest fee in dancing. …Joking.',
    ],
    danceReal: [
      'Whoa, street performance?',
      'What’s with the outfit — are you filming something?',
      'Get your phone out, quick.',
      'At this hour, dressed like that…',
      'Good rhythm. Where’s the music coming from?',
      'Where’s the tip jar?',
      'Look at those heels.',
      'She’s been spinning this whole time.',
      'Wish I could just let loose like that.',
      'In front of the kids… well, she’s good, though.',
    ],
    leoTease: [
      (n) => `That’s ${n} times now. At this point you’re not a regular, you’re family.`,
      (n) => `${n}. The girls upstairs and down talk about you — always turning up worn out, right on time.`,
      (n) => `Rest number ${n}. You’re not the only one counting.`,
      (n) => `Have you been counting? It’s ${n}. …I have the habit too.`,
      (n) => `After ${n} times your body knows this room. I can tell your footsteps on the stairs.`,
      (n) => `${n}. All the hours you’ve slept here would add up to a season.`,
    ],
    leoNear: [
      (left) => `Come ${left} more time${left > 1 ? 's' : ''}. I have something for you.`,
      (left) => `${left} more. Don’t go collapsing anywhere until then.`,
      (left) => `${left} left. What is it? You’ll see.`,
    ],
    leoGift: [
      ['Four hundred forty-four. Four is a bad number in hell, they say — but stack it three times and it’s another story.', 'I wore this when I first started this work. It doesn’t fit me anymore.', 'Put it on and dance. Tired eyes deserve a moment’s rest.'],
      ['While you slept for the 444th time, I mended this.', 'Crimson satin, stockings sheer as smoke. You know my taste.', 'A dance will turn up in your Gear actions. Try it.'],
      ['Hold out your hand. No — not money.', 'This is only for someone who’s caught their breath beside me 444 times.', 'Wear it and your feet will find the beat before you do.'],
      ['No rest fee tonight. …A lie, I already took it. Take this instead.', 'The Succubus’s Leotard. Silly name, but it’s different once it’s on you.', 'Just don’t fall mid-dance. Those heels are high.'],
    ],
    leoGiftM: [
      ['Four hundred forty-four. A promise is a promise.', 'It won’t fit you — the satin would just slide right off.', 'Give it to the woman beside you. It can’t be thrown away, but it can be handed on.'],
      ['This was sewn for a woman’s body only.', 'Still, I won’t send someone who made it to 444 away empty-handed.', 'Who you give it to is your choice.'],
    ],
    leoAgain: [
      'Another 444. Still taking care of that outfit? One is enough.',
      'There’s already one of mine in your bag. Greedy.',
      'I sew that only once per person. The next 444… we’ll see.',
    ],
    leoGot: 'Received {item}.',
  },
};
