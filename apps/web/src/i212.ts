// 212차 글자: 무방비(자리 비움 · 졸음 · 노숙하며 잠듦)로 맞은 치명타의 한 마디 · 자리를 비운 사이 맞은 것
type Lang = 'ko' | 'th' | 'en';

export const X212: Record<Lang, {
  /** 졸다(서서 꾸벅 · 주저앉아 · 앉은 채) 급소를 맞았다 — 내 머리 위에 잠깐 */
  drowsyCrit: string[];
  /** 노숙하며 자다가 급소를 맞았다 */
  sleepCrit: string[];
  /** 돌아왔을 때: 자리를 비운 사이 맞은 수 */
  awayHurt: ((n: number) => string)[];
  /** 그중 치명타 (뒤에 붙는다) */
  awayCrit: ((c: number) => string)[];
  /** 자리를 비운 사이 소매치기에게 털린 돈 (m = 돈 글자) */
  awayPicked: ((m: string) => string)[];
  /** 위층 문으로 뛰어가는 지친 영혼의 외침 (예전 다섯 줄에 더한다) */
  flockCry: string[];
  /** 212차 위층: 계단 대기소에서 뛰쳐나가는 지친 영혼 */
  runCry: string[];
  /** 악마에게 붙잡혀 쓰러질 때 */
  runDie: string[];
  /** 영혼을 쓰러뜨린 악마의 한마디 (드물게) */
  waveTaunt: string[];
  /** 212차 실내: 14층 배급 창 안의 배급관 · 기다리는 영혼들의 이름표 */
  rationClerk: string; taxWaiter: string; rationWaiter: string;
  /** 13층 찬송의 대회당 문지기 */
  naveUsher: string;
  /** 기다리는 영혼에게 말을 걸면 */
  mutter: Record<'taxwait' | 'rationwait', string[]>;
  /** 그레테 (지옥 142층 염소대왕의 시녀) — 늘린 인사 · 이야기 · 작별 · 계란 */
  greteGreet: string[]; greteStory: string[]; greteFarewell: string[];
  gretePitchEgg: string[]; greteEggNo: string[]; greteSoldEgg: string[]; greteSoldEggMany: string[];
  /** 천국 섬의 암탉 모이가 계란을 먹을 때 · 구경꾼(황색날개 · 업 · 난이) · 1분 안에 또 떨군 계란 */
  henEats: string[]; ywEgg: string[]; upEgg: string[]; nanEgg: string[]; henFull: string[];
  /** 212차 회복 물건이 유난히 잘 · 덜 들었을 때 (머리 위) */
  healGood: string[]; healWeak: string[];
}> = {
  ko: {
    drowsyCrit: [
      '졸다가 급소를 내줬다!',
      '눈을 뜨기도 전에 맞았다!',
      '꿈속까지 파고드는 한 방!',
      '잠결에 무방비로 맞았다!',
      '고개를 떨군 사이 정통으로!',
      '꾸벅하던 차에 제대로 걸렸다!',
      '잠이 확 깬다. 너무 늦게.',
      '침 흘리다 크게 한 대 맞았다!',
      '반쯤 감긴 눈으로는 피할 수 없다!',
      '졸음값을 비싸게 치렀다!',
    ],
    sleepCrit: [
      '자다가 걷어차였다!',
      '덮고 있던 것째로 짓밟혔다!',
      '잠든 몸에 정통으로 들어왔다!',
      '길바닥 잠의 값이다!',
      '꿈이 산산조각 났다!',
      '눈뜨자마자 별이 보인다!',
    ],
    awayHurt: [
      (n) => `자리를 비운 사이 ${n}번 맞았다.`,
      (n) => `창을 내려 둔 동안 누군가 ${n}번 손을 댔다.`,
      (n) => `없는 사이 몸이 ${n}번 얻어맞았다.`,
      (n) => `돌아와 보니 멍이 ${n}군데 늘었다.`,
    ],
    awayCrit: [
      (c) => ` 그중 ${c}번은 무방비로 급소에 들어왔다.`,
      (c) => ` ${c}번은 정통으로 들어왔다.`,
      (c) => ` 그중 ${c}번은 치명타였다.`,
    ],
    awayPicked: [
      (m) => `자리를 비운 사이 소매치기가 지갑에서 ${m}을 빼 갔다.`,
      (m) => `주머니가 가벼워졌다. 없는 사이 ${m}이 사라졌다.`,
      (m) => `누군가 스치고 지나갔다. 지갑에서 ${m}이 비었다.`,
    ],
    flockCry: ['문이 열렸다! 뛰어!', '이번엔 나도 간다!', '뒤돌아보지 마!', '위층엔 물이 있대!', '열 몇 해 만이냐…', '비켜, 비켜!', '누가 쓰러뜨렸지? 고맙다!', '닫히기 전에!', '나 먼저야!', '저 계단만 넘으면…'],
    runCry: ['위층이다! 이제 살았다!', '여기서부터는 내 발로 간다!', '마을까지만 가면 돼!', '물 냄새가 나!', '나는 안 멈춰!', '저기 불빛이다!', '한 번만 더 달리면…', '누가 날 기다리고 있을지도 몰라!', '이번 층은 다를 거야!', '뒤처지면 끝이야, 뛰어!'],
    runDie: ['안 돼, 여기서…', '한 층만… 더…', '왜 하필 문 앞에서…', '아직 마을도 못 봤는데…', '살려… 줘…', '이렇게 금방…', '괜히 올라왔어…', '다음엔… 기다릴게…', '발이… 안 움직여…', '빛이… 멀어진다…'],
    naveUsher: '대회당 문지기',
    healGood: ['몸에 쫙 퍼진다!', '이번 건 잘 들었다!', '기운이 확 돈다!', '평소보다 훨씬 낫다!', '속까지 따뜻해진다!'],
    healWeak: ['별로 안 든다…', '맛만 봤다…', '오늘은 약발이 없다…', '조금 나아진 것 같기도…', '이게 다야?'],
    greteGreet: ['(속삭임) 발소리 줄여요. 대왕님 귀는 잠들어도 깨어 있어요.', '(아주 작게) 오늘은 사슬이 조금 헐거워요. 기분 탓이겠죠.', '(속삭임) 또 왔네요. …사실 기다렸어요. 말하지 마요.', '(속삭임) 손에 그을음 묻었죠? 저도 그래요. 굴뚝 청소 당번이었거든요.', '(아주 작게) 대왕님이 방금 제 이름을 잊으셨어요. 오늘은 운이 좋은 날이에요.', '(속삭임) 계란 냄새 나죠? 대왕님 아침상 치운 지 얼마 안 됐어요.'],
    greteStory: ['어릴 적엔 달걀로 점을 쳤어요. 물에 흰자를 떨구면 앞날이 보였죠. 제 앞날은 늘 뿌옇게 퍼졌어요. 이제 알겠네요, 왜 그랬는지.', "제 고양이 이름은 '아니'였어요. 누가 부르면 늘 '아니'라고 대답하는 셈이었죠. 재판 때 그게 꽤 불리했어요.", '대왕님은 일요일마다 제게 노래를 시키세요. 찬송가만 빼고요. 저는 찬송가밖에 몰라요. 그래서 일요일마다 혼나요.', '장작더미 위에서 마지막으로 본 건 하늘이 아니었어요. 구경 온 이웃들 얼굴이었죠. 빵 굽던 아주머니도 있었어요. 그 빵 맛은 아직 기억나요.', '사슬 고리 하나에 하루씩 새겨요. 손톱으로요. 고리가 모자라서 요즘은 그 위에 겹쳐 새겨요.', '여기 오는 사람들은 다 대왕님만 봐요. 저를 보는 사람은 처음이에요. …그게 얼마나 이상한 기분인지 몰라요.'],
    greteFarewell: ['(속삭임) 계란 껍질은 버리지 말고 가져가요. 여기 흔적 남기면 안 돼요.', '가요. 대왕님 하품이 끝났어요.', '(아주 작게) 다음엔 파란색 얘기를 해 줘요. 그건 아직 기억하고 싶어요.', '조심해요. 위층은 여기보다 착한 척을 더 잘해요.', '(속삭임) …고마워요. 들어 준 거요.'],
    gretePitchEgg: ['대왕님 아침상에서 몰래 빼 온 거예요. 몇 개 가져갈래요? 많을수록 대왕님 상이 가벼워져요.', '삶은 지 반나절 됐어요. 여기선 뭐든 반나절이면 오래된 거예요. …몇 개요?', '껍질에 금 간 건 덤이에요. 대왕님이 손톱으로 톡톡 두드려 보신 자국이에요.'],
    greteEggNo: ['(속삭임) 괜찮아요. 계란은 도망 안 가요. 저처럼요.', '다음에요. 대왕님은 계란 개수를 안 세세요. 제 숨만 세시죠.'],
    greteSoldEgg: ['몇 개나요? …위에 계신 분들 드리려는 거죠. 그 사람들도 배고플 때가 있어요?', '(속삭임) 닭한테 주면 안 돼요. 제가 그 말 했다고는 하지 마요.', '계란은 동그래서 좋아요. 사슬처럼 끝이 없잖아요. …좋은 뜻이 아니네요.', '따뜻할 때 드세요. 여기 따뜻한 건 금방 식어요. 저처럼요.', '껍질은 위로 던지지 마요. 위에서 떨어지는 건 다 대왕님 머리로 가요.'],
    greteSoldEggMany: ['{n}개요? 대왕님 상이 텅 비겠네요. …좋아요. 아주 좋아요.', '(속삭임) {n}개면 앞치마가 다 비어요. 내일 아침엔 제가 대신 혼날게요.', '{n}개나요. 위에 닭이라도 키우세요? …아, 묻지 않을게요.'],
    henEats: ['모이가 계란을 통째로 삼켰다.', '모이가 껍질까지 꼼꼼히 쪼아 먹는다…', '모이의 눈이 번뜩인다. 계란이 사라졌다.', '톡, 톡, 톡… 모이가 계란을 먹어 치웠다.', '모이가 계란을 물고 고개를 하늘로 젖혔다.'],
    ywEgg: ['모이 체중 관리 중이었는데요.', '그거 지옥 물건이죠? 냄새로 알아요.', '방금 일은 못 본 걸로 하겠습니다. 장부에도 안 적을게요.', '루시한테 미리 사과해 두세요.', '천국 닭이 육식을 하면 어느 국에 신고해야 하죠?', '아, 또요? 이번 주에만 몇 번째예요.', '모이가 저렇게 빨리 뛰는 거 처음 봐요.', '…계란 하나 남으면 저도 하나 주시고요.'],
    upEgg: ['와, 모이 눈 봐. 완전 딴 닭이야.', '루시 도망가! 오른쪽! 아니 왼쪽!', '내 일기장에 오늘 날짜 크게 쓸 거야.', '이거 노을 언니한테 이른다?', '모이가 이기면 내가 이긴 걸로 해 줘.', '계란 하나에 저렇게 세진다고? 나도 먹어 볼래.', '천국 동물 싸움 1회전 시작!', '난이야, 내기할래? 나는 모이.'],
    nanEgg: ['모이야, 껍질은 뱉어!', '루시 불쌍해… 근데 계속 보고 싶어.', '오빠, 모이 이기면 내 과자 줄게.', '이건 비밀로 하자. 노을 언니가 알면 큰일 나.', '모이 볏이 빨개졌어! 화났나 봐!', '나도 계란 줘 볼래! …아니, 무서워.', '루시, 구름 뒤로 숨어!', '모이는 착한 닭이었는데…'],
    henFull: ['모이가 계란을 힐끗 보고 고개를 돌린다. 아직 배부르다.', '모이가 계란 곁을 맴돌기만 한다. 한 개면 충분하다는 얼굴이다.', '모이가 계란을 발로 툭 밀어 놓는다. 이따 먹을 모양이다.'],
    rationClerk: '배급관', taxWaiter: '물값을 치르러 온 영혼', rationWaiter: '배급을 기다리는 영혼',
    mutter: {
      taxwait: ['한 바가지에 노전 몇 닢이래. 우물은 저기 있는데.', '장부에 이름이 적혀야 물을 준대요.', '어제는 빈 통으로 돌아갔어요.', '물은 공짜여야 하지 않나요… 아, 여긴 지옥이지.', '서기 양반 표정 봐. 오늘도 깎아 줄 생각이 없네.', '목이 말라서 줄 서는 것도 힘들어요.', '번호표를 뽑았는데 번호가 지워져 있어요.', '물소리꾼 찬샘이 물 찬 우물을 안다던데.'],
      rationwait: ['반쪽빵 서른 개를 돌려주면 문이 열린다던데요.', '빵 냄새만 맡아도 배가 부르는 척해요.', '굴뚝 연기가 오늘따라 짙네요.', '배급관은 웃지 않아요. 한 번도.', '빵을 훔친 악마들이 들판에 있대요.', '저는 열한 개 모았어요. 아직 멀었죠.', '줄이 줄지를 않아요.', '여기 오면 손이 따뜻해져요. 그게 다예요.'],
    },
    waveTaunt: ['문 열리는 소리 났다. 저녁거리 왔네.', '하나 더.', '서두르면 먼저 죽지.', '올라오면 살 줄 알았냐?', '줄 서. 다 차례가 있다.', '계단 냄새가 아직 묻어 있군.', '다음.', '아래층 놈들은 늘 이렇게 뛴다.'],
  },
  th: {
    drowsyCrit: [
      'เผลอหลับ โดนจุดตายเข้าเต็ม ๆ!',
      'ยังไม่ทันลืมตาก็โดนแล้ว!',
      'หมัดเดียวทะลุเข้าไปถึงในฝัน!',
      'โดนตอนงัวเงีย ไม่ทันตั้งตัว!',
      'คอพับอยู่ เลยโดนเข้าจัง ๆ!',
      'กำลังสัปหงก เลยโดนเต็มแรง!',
      'ตาสว่างทันที แต่ช้าไปแล้ว',
      'น้ำลายยืดอยู่ดี ๆ ก็โดนหนัก!',
      'ตาปรือขนาดนี้ หลบไม่ทันหรอก!',
      'ง่วงครั้งนี้ต้องจ่ายแพง!',
    ],
    sleepCrit: [
      'นอนอยู่ดี ๆ โดนเตะเข้าให้!',
      'โดนเหยียบทั้งผ้าห่ม!',
      'ร่างที่หลับอยู่โดนเข้าเต็ม ๆ!',
      'นี่คือราคาของการนอนข้างถนน!',
      'ความฝันแตกกระจาย!',
      'ลืมตาปุ๊บ เห็นดาวเลย!',
    ],
    awayHurt: [
      (n) => `ระหว่างที่ไม่อยู่ โดนตีไป ${n} ครั้ง`,
      (n) => `ตอนพับหน้าจอไว้ มีใครบางคนลงมือ ${n} ครั้ง`,
      (n) => `ไม่อยู่แป๊บเดียว ร่างโดนซัดไป ${n} ครั้ง`,
      (n) => `กลับมาอีกที รอยช้ำเพิ่มขึ้น ${n} แห่ง`,
    ],
    awayCrit: [
      (c) => ` ในนั้น ${c} ครั้งเข้าจุดตายเพราะไม่ได้ระวังตัว`,
      (c) => ` ${c} ครั้งเข้าเต็ม ๆ`,
      (c) => ` ในนั้น ${c} ครั้งเป็นคริติคอล`,
    ],
    awayPicked: [
      (m) => `ระหว่างที่ไม่อยู่ มีคนล้วงกระเป๋าเอาไป ${m}`,
      (m) => `กระเป๋าเบาลง ตอนไม่อยู่ ${m} หายไป`,
      (m) => `มีใครเดินเฉียดผ่านไป เงินในกระเป๋าหายไป ${m}`,
    ],
    flockCry: ['ประตูเปิดแล้ว! วิ่ง!', 'รอบนี้ข้าไปด้วย!', 'อย่าหันหลังกลับ!', 'ได้ยินว่าชั้นบนมีน้ำ!', 'สิบกว่าปีแล้วนะเนี่ย…', 'หลบไป หลบไป!', 'ใครล้มมันได้? ขอบใจ!', 'ก่อนประตูจะปิด!', 'ข้าก่อน!', 'ข้ามบันไดนั่นไปได้ก็…'],
    runCry: ['ชั้นบนแล้ว! รอดแล้ว!', 'จากนี้ข้าเดินเองได้!', 'ไปให้ถึงหมู่บ้านก็พอ!', 'ได้กลิ่นน้ำ!', 'ข้าไม่หยุดหรอก!', 'มีแสงไฟอยู่ตรงนั้น!', 'วิ่งอีกนิดเดียว…', 'อาจมีใครรอข้าอยู่ก็ได้!', 'ชั้นนี้ต้องไม่เหมือนเดิม!', 'ช้าไม่ได้ วิ่ง!'],
    runDie: ['ไม่นะ ตรงนี้เหรอ…', 'อีกชั้นเดียว… อีก…', 'ทำไมต้องหน้าประตู…', 'ยังไม่ทันเห็นหมู่บ้านเลย…', 'ช่วย… ด้วย…', 'เร็วขนาดนี้เลยเหรอ…', 'ไม่น่าขึ้นมาเลย…', 'คราวหน้า… จะรอ…', 'ขา… ไม่ขยับ…', 'แสง… ไกลออกไป…'],
    naveUsher: 'ผู้เฝ้าประตูหอใหญ่',
    healGood: ['ซึมไปทั่วตัวเลย!', 'อันนี้ได้ผลดีมาก!', 'มีแรงขึ้นมาทันที!', 'ดีกว่าปกติเยอะ!', 'อุ่นไปถึงข้างใน!'],
    healWeak: ['ไม่ค่อยได้ผล…', 'ได้แค่ชิมรส…', 'วันนี้ยาไม่ขึ้น…', 'ดูเหมือนจะดีขึ้นนิดหน่อย…', 'แค่นี้เหรอ?'],
    greteGreet: ['(กระซิบ) เบาเสียงฝีเท้าหน่อย หูของราชาตื่นอยู่แม้ตอนหลับ', '(เบามาก) วันนี้โซ่หลวมขึ้นนิดหน่อย คงคิดไปเอง', '(กระซิบ) มาอีกแล้ว …จริงๆ ก็รออยู่ อย่าบอกใครนะ', '(กระซิบ) มือเปื้อนเขม่าใช่ไหม ฉันก็เหมือนกัน เวรทำความสะอาดปล่องไฟน่ะ', '(เบามาก) ราชาเพิ่งลืมชื่อฉันไปเมื่อกี้ วันนี้โชคดี', '(กระซิบ) ได้กลิ่นไข่ใช่ไหม เพิ่งเก็บโต๊ะอาหารเช้าของราชาไปเอง'],
    greteStory: ['ตอนเด็กฉันทำนายด้วยไข่ หยดไข่ขาวลงน้ำแล้วจะเห็นอนาคต อนาคตของฉันฟุ้งเป็นหมอกทุกที ตอนนี้รู้แล้วว่าทำไม', "แมวของฉันชื่อ 'ไม่' ใครเรียกก็เหมือนมันตอบว่า 'ไม่' ตลอด ตอนขึ้นศาลเรื่องนั้นทำให้ฉันเสียเปรียบพอดู", 'ทุกวันอาทิตย์ราชาให้ฉันร้องเพลง ยกเว้นเพลงสวด ฉันรู้แต่เพลงสวด เลยโดนดุทุกวันอาทิตย์', 'สิ่งสุดท้ายที่ฉันเห็นบนกองฟืนไม่ใช่ท้องฟ้า แต่เป็นหน้าเพื่อนบ้านที่มาดู ป้าที่อบขนมปังก็อยู่ด้วย ฉันยังจำรสขนมปังนั้นได้', 'ฉันสลักห่วงโซ่หนึ่งห่วงต่อหนึ่งวัน ด้วยเล็บ ห่วงไม่พอ ช่วงนี้เลยสลักซ้อนทับ', 'คนที่มาที่นี่มองแต่ราชา คุณเป็นคนแรกที่มองฉัน …ไม่รู้หรอกว่ามันรู้สึกแปลกแค่ไหน'],
    greteFarewell: ['(กระซิบ) เปลือกไข่อย่าทิ้งไว้ เอาไปด้วย ห้ามทิ้งร่องรอยไว้ที่นี่', 'ไปเถอะ ราชาหาวเสร็จแล้ว', '(เบามาก) คราวหน้าเล่าเรื่องสีฟ้าให้ฟังหน่อย อันนั้นยังอยากจำไว้', 'ระวังนะ ชั้นบนเก่งเรื่องแกล้งทำเป็นคนดีกว่าที่นี่', '(กระซิบ) …ขอบคุณนะ ที่ฟัง'],
    gretePitchEgg: ['แอบหยิบมาจากโต๊ะอาหารเช้าของราชา จะเอาไปกี่ฟอง ยิ่งเยอะโต๊ะราชายิ่งเบา', 'ต้มไว้ครึ่งวันแล้ว ที่นี่อะไรครึ่งวันก็ถือว่าเก่า …กี่ฟองดี', 'ฟองที่เปลือกร้าวแถมให้ เป็นรอยที่ราชาเอาเล็บเคาะดู'],
    greteEggNo: ['(กระซิบ) ไม่เป็นไร ไข่ไม่หนีไปไหน เหมือนฉันนั่นแหละ', 'คราวหน้านะ ราชาไม่นับไข่หรอก นับแต่ลมหายใจของฉัน'],
    greteSoldEgg: ['กี่ฟองนะ …จะเอาไปให้คนข้างบนใช่ไหม พวกนั้นก็หิวเป็นด้วยเหรอ', '(กระซิบ) อย่าเอาให้ไก่นะ อย่าบอกว่าฉันพูด', 'ไข่กลมดี ไม่มีที่สิ้นสุดเหมือนโซ่ …ฟังแล้วไม่ใช่ความหมายดีเลย', 'กินตอนยังอุ่นนะ ของอุ่นที่นี่เย็นเร็ว เหมือนฉัน', 'อย่าโยนเปลือกขึ้นไปข้างบน อะไรที่ตกลงมาจะไปโดนหัวราชาหมด'],
    greteSoldEggMany: ['{n} ฟองเหรอ โต๊ะราชาโล่งแน่ …ดี ดีมาก', '(กระซิบ) {n} ฟองผ้ากันเปื้อนฉันว่างเลย พรุ่งนี้เช้าฉันโดนดุแทนเอง', 'ตั้ง {n} ฟอง ข้างบนเลี้ยงไก่ด้วยเหรอ …อ้อ ไม่ถามดีกว่า'],
    henEats: ['ม่อยกลืนไข่ทั้งฟอง', 'ม่อยจิกกินถึงเปลือกอย่างละเอียด…', 'ตาม่อยวาบขึ้น ไข่หายไปแล้ว', 'ก๊อก ก๊อก ก๊อก… ม่อยกินไข่เกลี้ยง', 'ม่อยคาบไข่แล้วเงยหน้าขึ้นฟ้า'],
    ywEgg: ['ม่อยกำลังคุมน้ำหนักอยู่นะ', 'นั่นของจากนรกใช่ไหม ดมกลิ่นก็รู้', 'เรื่องเมื่อกี้ถือว่าไม่เห็นนะคะ ไม่จดลงบัญชีด้วย', 'ขอโทษลูซี่ไว้ก่อนเลยนะ', 'ไก่สวรรค์กินเนื้อ ต้องแจ้งกรมไหนคะ', 'อ้าว อีกแล้วเหรอ สัปดาห์นี้กี่ครั้งแล้ว', 'เพิ่งเคยเห็นม่อยวิ่งเร็วขนาดนี้', '…ถ้าเหลือสักฟอง ขอฉันด้วยนะ'],
    upEgg: ['ว้าว ดูตาม่อยสิ เป็นไก่อีกตัวเลย', 'ลูซี่หนีเร็ว! ขวา! ไม่ ซ้าย!', 'วันนี้จะเขียนวันที่ตัวใหญ่ๆ ในสมุดบันทึก', 'จะฟ้องพี่โนอึลนะ', 'ถ้าม่อยชนะ ให้ถือว่าฉันชนะด้วย', 'ไข่ฟองเดียวแข็งแรงขนาดนี้เลย? ขอลองกินบ้าง', 'ศึกสัตว์สวรรค์ ยกที่หนึ่ง เริ่ม!', 'นานี พนันกันไหม ฉันเอาม่อย'],
    nanEgg: ['ม่อย คายเปลือกออกมา!', 'สงสารลูซี่… แต่ก็อยากดูต่อ', 'พี่ ถ้าม่อยชนะ ให้ขนมฉันเลย', 'เก็บเป็นความลับนะ ถ้าพี่โนอึลรู้เรื่องใหญ่', 'หงอนม่อยแดงแล้ว! โกรธแน่ๆ!', 'ขอให้ไข่บ้าง! …ไม่ดีกว่า กลัว', 'ลูซี่ หลบหลังเมฆ!', 'ม่อยเคยเป็นไก่ดีนะ…'],
    henFull: ['ม่อยเหลือบมองไข่แล้วหันหน้าหนี ยังอิ่ม่อยู่', 'ม่อยแค่วนอยู่รอบไข่ หน้าบอกว่าฟองเดียวพอแล้ว', 'ม่อยเอาเท้าเขี่ยไข่ไปข้างๆ คงจะกินทีหลัง'],
    rationClerk: 'เจ้าหน้าที่แจกจ่าย', taxWaiter: 'วิญญาณที่มาจ่ายค่าน้ำ', rationWaiter: 'วิญญาณที่รอรับแจก',
    mutter: {
      taxwait: ['ตักหนึ่งกระบวยกี่เหรียญนะ ทั้งที่บ่ออยู่ตรงนั้นเอง', 'ต้องมีชื่อในบัญชีก่อนถึงจะได้น้ำ', 'เมื่อวานกลับไปถังเปล่า', 'น้ำควรจะฟรีไม่ใช่เหรอ… อ้อ ที่นี่นรกนี่', 'ดูหน้าเสมียนสิ วันนี้ก็ไม่ลดให้อีกแล้ว', 'คอแห้งจนยืนต่อคิวแทบไม่ไหว', 'ดึงบัตรคิวมาแล้วแต่ตัวเลขถูกลบไป', 'ได้ยินว่าชานแซมผู้ฟังเสียงน้ำรู้ว่าบ่อไหนมีน้ำ'],
      rationwait: ['ได้ยินว่าคืนขนมปังครึ่งก้อนสามสิบชิ้นแล้วประตูจะเปิด', 'แค่ได้กลิ่นขนมปังก็ทำเป็นอิ่มแล้ว', 'ควันปล่องวันนี้หนาเป็นพิเศษ', 'เจ้าหน้าที่ไม่เคยยิ้มเลยสักครั้ง', 'ได้ยินว่าปีศาจที่ขโมยขนมปังอยู่ในทุ่ง', 'ข้าเก็บได้สิบเอ็ดชิ้น ยังอีกไกล', 'แถวไม่ขยับเลย', 'มาที่นี่แล้วมืออุ่นขึ้น แค่นั้นแหละ'],
    },
    waveTaunt: ['ได้ยินเสียงประตูเปิด อาหารเย็นมาแล้ว', 'อีกตัว', 'รีบก็ตายก่อน', 'คิดว่าขึ้นมาแล้วจะรอดเหรอ?', 'เข้าแถว ทุกคนมีคิว', 'ยังมีกลิ่นบันไดติดตัวอยู่เลย', 'ต่อไป', 'พวกชั้นล่างวิ่งแบบนี้ทุกที'],
  },
  en: {
    drowsyCrit: [
      'Caught napping, right in the weak spot!',
      'Hit before your eyes even opened!',
      'That one reached all the way into the dream!',
      'Struck half-asleep, wide open!',
      'Head nodding, and it landed clean!',
      'Mid-nod, and it caught you square!',
      'Wide awake now. Too late.',
      'Drooling one second, reeling the next!',
      "You can't dodge with your eyes half shut!",
      'That nap cost you dearly.',
    ],
    sleepCrit: [
      'Kicked awake where you lay!',
      'Trampled, blanket and all!',
      'It landed square on a sleeping body!',
      'The price of sleeping on the street!',
      'The dream shatters!',
      'You open your eyes to stars!',
    ],
    awayHurt: [
      (n) => (n === 1 ? 'While you were away, something hit you once.' : `While you were away, you were hit ${n} times.`),
      (n) => (n === 1 ? 'With the window down, someone struck you once.' : `With the window down, someone struck you ${n} times.`),
      (n) => (n === 1 ? 'You stepped away; your body took a blow.' : `You stepped away; your body took ${n} blows.`),
      (n) => (n === 1 ? 'You come back to a fresh bruise.' : `You come back to ${n} fresh bruises.`),
    ],
    awayCrit: [
      (c) => (c === 1 ? ' One found a weak spot. You were defenseless.' : ` ${c} of them found a weak spot. You were defenseless.`),
      (c) => (c === 1 ? ' One landed clean.' : ` ${c} landed clean.`),
      (c) => (c === 1 ? ' One was a critical hit.' : ` ${c} were critical hits.`),
    ],
    awayPicked: [
      (m) => `While you were away, a pickpocket lifted ${m} from your wallet.`,
      (m) => `Your pocket feels lighter. ${m} went missing while you were gone.`,
      (m) => `Someone brushed past. Your wallet is ${m} short.`,
    ],
    flockCry: ['The gate is open! Run!', "This time I'm going too!", "Don't look back!", "They say there's water up there!", 'How many years has it been…', 'Move, move!', 'Who brought it down? Bless you!', 'Before it shuts!', 'Me first!', 'Just past those stairs…'],
    runCry: ["We're up! We made it!", 'From here I walk on my own!', 'Just reach the village!', 'I can smell water!', "I'm not stopping!", "There's a light over there!", 'Just one more run…', 'Maybe someone is waiting for me!', 'This floor will be different!', "Fall behind and you're done, run!"],
    runDie: ['No, not here…', 'One more floor… just one…', 'Right at the gate…', "Didn't even see the village…", 'Help… me…', 'So soon…', 'Should have stayed below…', "Next time… I'll wait…", "My legs… won't move…", 'The light… is fading…'],
    naveUsher: 'Hall doorkeeper',
    healGood: ['It spreads right through you!', 'That one really worked!', 'A rush of strength!', 'Much better than usual!', 'Warm all the way down!'],
    healWeak: ['Barely did anything…', 'Just a taste…', 'Not much kick today…', 'Maybe a little better…', 'That\'s it?'],
    greteGreet: ['(whispering) Quiet your steps. The King\'s ears stay awake even when he sleeps.', '(very softly) The chain is a little loose today. Probably my imagination.', '(whispering) You came again. …I was waiting, honestly. Don\'t tell anyone.', '(whispering) Soot on your hands? Mine too. I had chimney duty.', '(very softly) The King just forgot my name. It\'s a lucky day.', '(whispering) Smell the eggs? I only just cleared the King\'s breakfast.'],
    greteStory: ['As a child I read fortunes in eggs. Drop the white in water and you see the future. Mine always spread into fog. Now I know why.', "My cat was called 'No'. Whenever anyone called, it was as if it answered 'No'. At my trial, that did not help.", 'Every Sunday the King makes me sing. Anything but hymns. Hymns are all I know. So every Sunday I am punished.', 'The last thing I saw from the pyre was not the sky. It was the neighbours who came to watch. The baker woman was there too. I still remember her bread.', 'I scratch one day into each link of the chain. With my nails. I ran out of links, so now I scratch over the old ones.', 'Everyone who comes here looks at the King. You are the first who looks at me. …You have no idea how strange that feels.'],
    greteFarewell: ['(whispering) Take the eggshells with you. We can\'t leave traces here.', 'Go. The King\'s yawn is over.', '(very softly) Next time, tell me about blue. That one I still want to remember.', 'Be careful. The floors above are better at pretending to be kind.', '(whispering) …Thank you. For listening.'],
    gretePitchEgg: ['I slipped these off the King\'s breakfast table. How many will you take? The more you take, the lighter his table.', 'Boiled half a day ago. Down here, half a day is old. …How many?', 'The cracked ones are a bonus. That\'s where the King tapped them with his nail.'],
    greteEggNo: ['(whispering) It\'s fine. Eggs don\'t run away. Like me.', 'Next time, then. The King never counts eggs. Only my breaths.'],
    greteSoldEgg: ['How many was that? …For the ones up above, aren\'t they. Do they get hungry too?', '(whispering) Don\'t feed them to a hen. And don\'t say I told you.', 'Eggs are nice and round. Endless, like a chain. …That doesn\'t sound nice at all.', 'Eat them while they\'re warm. Warm things cool fast down here. Like me.', 'Don\'t throw the shells upward. Everything that falls lands on the King\'s head.'],
    greteSoldEggMany: ['{n} of them? The King\'s table will be bare. …Good. Very good.', '(whispering) {n} empties my apron. Tomorrow morning I\'ll take the blame for you.', '{n}! Are you raising hens up there? …No. I won\'t ask.'],
    henEats: ['Moi swallows the egg whole.', 'Moi pecks it clean, shell and all…', 'Moi\'s eyes flash. The egg is gone.', 'Tap, tap, tap… Moi finishes the egg.', 'Moi grabs the egg and throws her head back to the sky.'],
    ywEgg: ['Moi was on a diet, you know.', 'That\'s from hell, isn\'t it? I can smell it.', 'I\'ll pretend I didn\'t see that. It won\'t go in the ledger.', 'You might want to apologise to Lucy in advance.', 'If a heavenly hen eats meat, which department do I report it to?', 'Oh, again? How many times is that this week?', 'I\'ve never seen Moi run that fast.', '…If there\'s an egg left over, I\'ll take one too.'],
    upEgg: ['Whoa, look at Moi\'s eyes. Totally different chicken.', 'Run, Lucy! Right! No, left!', 'I\'m writing today\'s date in big letters in my diary.', 'I\'m telling Noeul, you know.', 'If Moi wins, it counts as my win.', 'One egg makes her that strong? I want to try one.', 'Heavenly animal fight, round one, start!', 'Nani, wanna bet? I\'m on Moi.'],
    nanEgg: ['Moi, spit out the shell!', 'Poor Lucy… but I want to keep watching.', 'If Moi wins, you can have my snack.', 'Let\'s keep this a secret. Noeul would be so mad.', 'Moi\'s comb went red! She\'s angry!', 'I want to give her an egg too! …No, scary.', 'Lucy, hide behind the cloud!', 'Moi used to be a good hen…'],
    henFull: ['Moi glances at the egg and turns away. Still full.', 'Moi only circles the egg. One was enough, her face says.', 'Moi nudges the egg aside with her foot. Saving it for later.'],
    rationClerk: 'Ration officer', taxWaiter: 'Soul here to pay for water', rationWaiter: 'Soul waiting for rations',
    mutter: {
      taxwait: ["A few coins a ladle, they say. And the well is right there.", 'Your name has to be in the ledger before they give you water.', 'Yesterday I went home with an empty bucket.', 'Water should be free… oh, right. This is hell.', "Look at the clerk's face. No discount today either.", "I'm so thirsty I can barely stand in line.", 'I took a ticket, but the number was scratched off.', "They say Chansaem the Water-Listener knows which well has water."],
      rationwait: ['They say thirty half-loaves returned opens the gate.', 'Just the smell of bread and I pretend to be full.', 'The chimney smoke is thick today.', 'The ration officer never smiles. Not once.', 'They say the demons who stole the bread are out in the fields.', "I've saved eleven. Still a long way.", 'The line never moves.', 'My hands get warm in here. That is all.'],
    },
    waveTaunt: ['Heard the gate. Supper is here.', 'One more.', 'Hurry and you die first.', 'Thought climbing up would save you?', 'Line up. Everyone gets a turn.', 'Still smells of the stairs.', 'Next.', 'The ones from below always run like that.'],
  },
};
