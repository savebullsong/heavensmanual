/**
 * 307차 글자: 몰려오는 악마 떼(주사위) · 잠든 사람에게 묻는 오르멧 · 자리를 비운 동안의 보고.
 * 오르멧은 '값 묻는 자' — 무엇을 거두든 값을 묻고 장부에 적는 사도다. 짧고 차갑게, 반말로.
 */
import type { Lang } from './i18n.ts';

export interface T307 {
  /** 떼가 온다 · 우두머리가 이끄는 큰 떼 · 이상한 고요 */
  come: string[]; big: string[]; lull: string[];
  /** 오르멧: 묻는다 (첫 줄이 늘 먼저, 가끔 다른 말) · 깨어 있었다 · 그냥 지나친다 · 베고 나서 · 권속을 묶고 */
  ask: string[]; wake: string[]; spare: string[]; cut: string[]; bind: string[];
  /** 깨어서 답한 사람에게 뜨는 한 줄 · 베인 사람에게 */
  wakeNote: string[]; cutNote: string[];
  /** 묶인 권속의 말 · 풀려난 뒤 */
  bound: string[]; freed: string[];
  /** 자리를 비운 동안: 떼 {n}번 · 오르멧에게 {n}번 */
  awSurge: string; awOrmet: string;
  /** 전투 로그의 쓰러진 기록: 제목({n}번) · 없음 · 악마 · 사람 · 오르멧 · 위험한 땅 · 모름 · 이 기록이 생기기 전 · 자리를 비운 사이 */
  clDeathHead: string; clDeathNone: string; clBy: string; clByPk: string; clOrmet: string; clHz: string; clUnknown: string; clOld: string; clAway: string;
}

export const X307: Record<Lang, T307> = {
  ko: {
    come: [
      '발밑의 돌멩이가 잘게 튄다. 한두 놈이 아니다.',
      '한쪽 어둠이 통째로 움직인다.',
      '먼 데서 나던 발소리가 하나로 합쳐졌다.',
      '냄새를 맡은 놈이 다른 놈들을 데려왔다.',
      '쇠 끄는 소리가 이쪽으로 방향을 바꿨다.',
      '누군가 내 자리를 일러바친 모양이다.',
      '짐승 떼처럼 몰려온다. 줄도 서지 않고.',
      '여기서 너무 오래 죽였다. 셈하러 온다.',
      '숨소리가 겹친다. 셋, 넷… 세다 말았다.',
    ],
    big: [
      '떼 한가운데에 유난히 큰 그림자가 있다.',
      '앞장선 놈이 뒤를 돌아보자 전부 멈춰 섰다. 그리고 같이 뛴다.',
      '저놈이 고개를 끄덕일 때마다 땅이 한 번씩 운다.',
      '이번에는 이끄는 놈이 있다.',
    ],
    lull: [
      '이상하게 조용하다.',
      '아무것도 오지 않는다. 그게 더 싫다.',
      '들판이 숨을 참는다.',
      '방금까지 들리던 발소리가 한꺼번에 끊겼다.',
      '쉬어도 된다는 뜻은 아닐 것이다.',
      '벌레 소리도 없다. 여기에 벌레가 있었다는 걸 이제 알았다.',
    ],
    ask: ['자는가?', '자는가?', '자는가?', '…자는가?', '눈을 감았군. 자는가?', '대답이 없으면 적겠다. 자는가?'],
    wake: ['깨어 있었군.', '눈은 떴군. 적을 것이 없다.', '됐다. 하던 일을 해라.', '대답이 늦다. 다음엔 묻지 않는다.', '그 눈으로 계속 봐라.', '깨어 있는 자의 값은 묻지 않는다.', '좋다. 한 줄 비워 두지.'],
    spare: ['…깊이도 자는군.', '꿈값이 더 비싸겠군. 두고 가지.', '이 얼굴은 어제도 적었다.', '코를 고는 자는 처음 본다.', '잠은 징발 품목이 아니다. 오늘은.', '장부가 찼다. 운이 좋군.'],
    cut: ['절반만 받겠다.', '잠값이다.', '나머지 절반은 네 것이다. 아직은.', '값은 치렀다. 계속 자라.', '깨어나면 몸이 먼저 알 것이다.', '적었다.', '싸게 받은 줄 알아라.', '묻는 말에는 대답을 해야지.'],
    bind: ['네 값은 묻지 않았다.', '주인 대신 치르겠다는 건가.', '세 번 숨 쉴 동안만 앉아 있어라.', '충성은 적어 두지.', '그 이빨은 다음에 쓰라.'],
    wakeNote: ['검은 날개가 천천히 접힌다. 그가 눈길을 거둔다.', '그의 붓끝이 장부 위에서 멈췄다가 떨어진다.', '칼자루를 쥐었던 손이 풀린다.'],
    cutNote: ['오르멧이 체력의 절반을 거두어 갔다.', '한 칼이었다. 절반이 사라졌다.', '아프기 전에 이미 반이 비어 있었다.'],
    bound: ['큭… 사슬이…', '움직이지 않아. 손가락 하나도.', '놔라…!', '끊기질 않아, 이거.', '저 자식, 얼굴은 외웠다.', '주인을 건드리고 어딜 가…'],
    freed: ['…사라졌어.', '다음엔 먼저 문다.', '괜찮아? 반밖에 안 남았잖아.', '손목에 사슬 자국이 남았어.', '분하다. 닿지도 못했어.'],
    awSurge: '악마 떼가 {n}번 몰려왔다', awOrmet: '오르멧이 {n}번 물었다. 대답하지 못했다',
    clDeathHead: '쓰러진 기록 {n}', clDeathNone: '최근 24시간 동안 쓰러지지 않았다.', clBy: '{name}에게 쓰러졌다', clByPk: '{name}의 손에 쓰러졌다', clOrmet: '오르멧에게 덤볐다가 세 번 베였다', clHz: '위험한 땅을 견디지 못했다', clUnknown: '무엇이 쓰러뜨렸는지 보지 못했다', clOld: '까닭이 적혀 있지 않다', clAway: '자리를 비운 사이',
  },
  th: {
    come: [
      'ก้อนหินใต้เท้าสั่นกระดอน ไม่ได้มาแค่ตัวสองตัว',
      'ความมืดฟากหนึ่งขยับมาทั้งแถบ',
      'เสียงฝีเท้าไกล ๆ รวมกันเป็นเสียงเดียว',
      'ตัวที่ได้กลิ่นพาพวกมาด้วย',
      'เสียงลากเหล็กเปลี่ยนทิศมาทางนี้',
      'ดูเหมือนมีใครไปฟ้องว่าฉันอยู่ตรงนี้',
      'กรูกันมาเหมือนฝูงสัตว์ ไม่มีเข้าแถว',
      'ฆ่าอยู่ตรงนี้นานเกินไป พวกมันมาคิดบัญชีแล้ว',
      'เสียงหายใจซ้อนกัน สาม สี่… เลิกนับแล้ว',
    ],
    big: [
      'กลางฝูงมีเงาหนึ่งใหญ่ผิดปกติ',
      'ตัวหน้าหันกลับไปมอง ทั้งฝูงหยุดนิ่ง แล้ววิ่งมาพร้อมกัน',
      'ทุกครั้งที่มันพยักหน้า พื้นก็ครางหนึ่งที',
      'คราวนี้มีตัวนำ',
    ],
    lull: [
      'เงียบผิดปกติ',
      'ไม่มีอะไรมาเลย แบบนี้ยิ่งไม่ชอบ',
      'ทั้งทุ่งกำลังกลั้นหายใจ',
      'เสียงฝีเท้าเมื่อครู่ขาดหายไปพร้อมกัน',
      'คงไม่ได้แปลว่าพักได้',
      'แม้แต่เสียงแมลงก็ไม่มี เพิ่งรู้ว่าที่นี่เคยมีแมลง',
    ],
    ask: ['หลับอยู่หรือ', 'หลับอยู่หรือ', 'หลับอยู่หรือ', '…หลับอยู่หรือ', 'หลับตาแล้วสินะ หลับอยู่หรือ', 'ไม่ตอบข้าจะจด หลับอยู่หรือ'],
    wake: ['ตื่นอยู่สินะ', 'ลืมตาแล้ว ไม่มีอะไรต้องจด', 'พอแล้ว ทำของเจ้าต่อไป', 'ตอบช้า คราวหน้าข้าจะไม่ถาม', 'ใช้ตาคู่นั้นมองต่อไป', 'คนที่ตื่นอยู่ ข้าไม่ถามราคา', 'ดี ข้าจะเว้นไว้หนึ่งบรรทัด'],
    spare: ['…หลับลึกจริง', 'ค่าความฝันคงแพงกว่า ข้าจะทิ้งไว้', 'หน้านี้เมื่อวานก็จดแล้ว', 'เพิ่งเคยเห็นคนกรนที่นี่', 'การนอนไม่ใช่ของที่ต้องยึด อย่างน้อยก็วันนี้', 'สมุดเต็มแล้ว เจ้าโชคดี'],
    cut: ['ข้ารับแค่ครึ่งเดียว', 'นี่คือค่านอน', 'อีกครึ่งเป็นของเจ้า ตอนนี้ยังเป็นอยู่', 'จ่ายแล้ว นอนต่อเถอะ', 'ตื่นมาร่างกายจะรู้ก่อน', 'จดแล้ว', 'จงรู้ว่าข้าคิดถูก', 'ถูกถามก็ต้องตอบ'],
    bind: ['ข้าไม่ได้ถามราคาของเจ้า', 'จะจ่ายแทนนายหรือ', 'นั่งนิ่งแค่สามลมหายใจ', 'ความภักดี ข้าจะจดไว้', 'เก็บเขี้ยวไว้ใช้คราวหน้า'],
    wakeNote: ['ปีกดำค่อย ๆ หุบลง เขาละสายตาไป', 'ปลายพู่กันหยุดเหนือสมุด แล้วยกออก', 'มือที่กำด้ามดาบคลายออก'],
    cutNote: ['ออร์เมตเก็บพลังชีวิตไปครึ่งหนึ่ง', 'ดาบเดียว หายไปครึ่ง', 'ยังไม่ทันเจ็บ ครึ่งหนึ่งก็ว่างเปล่าแล้ว'],
    bound: ['อึก… โซ่…', 'ขยับไม่ได้ แม้แต่นิ้วเดียว', 'ปล่อย…!', 'มันไม่ขาด โซ่นี่', 'จำหน้าไว้แล้ว ไอ้หมอนั่น', 'แตะนายแล้วจะไปไหน…'],
    freed: ['…หายไปแล้ว', 'คราวหน้าจะกัดก่อน', 'ไหวไหม เหลือแค่ครึ่งเองนะ', 'ข้อมือยังมีรอยโซ่อยู่เลย', 'เจ็บใจ แตะยังไม่ถึงเลย'],
    awSurge: 'ฝูงปีศาจกรูเข้ามา {n} ครั้ง', awOrmet: 'ออร์เมตถาม {n} ครั้ง แต่ไม่ได้ตอบ',
    clDeathHead: 'บันทึกการล้ม {n}', clDeathNone: '24 ชั่วโมงที่ผ่านมายังไม่เคยล้ม', clBy: 'ล้มด้วยฝีมือ {name}', clByPk: 'ถูก {name} สังหาร', clOrmet: 'ท้าสู้ออร์เมตแล้วถูกฟันสามครั้ง', clHz: 'ทนพื้นที่อันตรายไม่ไหว', clUnknown: 'ไม่ทันเห็นว่าอะไรทำให้ล้ม', clOld: 'ไม่มีบันทึกสาเหตุ', clAway: 'ระหว่างที่ไม่อยู่',
  },
  en: {
    come: [
      'Pebbles jump at my feet. That is more than one or two.',
      'A whole side of the dark is moving.',
      'Far-off footsteps have become a single sound.',
      'Something caught the scent and brought the others.',
      'The dragging of iron has turned this way.',
      'Someone must have told them where I stand.',
      'They come like cattle, no order to it.',
      'I have killed here too long. They are coming to settle up.',
      'The breathing overlaps. Three, four… I stopped counting.',
    ],
    big: [
      'There is one shadow in the pack far bigger than the rest.',
      'The one in front looks back, and they all stop. Then they run together.',
      'Each time that one nods, the ground groans once.',
      'This time something is leading them.',
    ],
    lull: [
      'It is strangely quiet.',
      'Nothing comes. I like that less.',
      'The field is holding its breath.',
      'All the footsteps stopped at once.',
      'I doubt this means I can rest.',
      'Not even insects. I only now notice there used to be some.',
    ],
    ask: ['Asleep?', 'Asleep?', 'Asleep?', '…Asleep?', 'Your eyes are shut. Asleep?', 'No answer and I write it down. Asleep?'],
    wake: ['Awake, then.', 'Eyes open. Nothing to write.', 'Enough. Carry on.', 'Slow to answer. Next time I will not ask.', 'Keep looking with those eyes.', 'I ask no price of the waking.', 'Good. I will leave a line blank.'],
    spare: ['…Sound asleep.', 'The dream is worth more. I will leave it.', 'I wrote this face down yesterday.', 'First time I have heard snoring here.', 'Sleep is not on the list. Not today.', 'The page is full. Lucky you.'],
    cut: ['I take only half.', 'The price of sleep.', 'The other half is yours. For now.', 'Paid. Sleep on.', 'Your body will know before you do.', 'Written.', 'Consider it cheap.', 'When asked, answer.'],
    bind: ['I did not ask your price.', 'You would pay for your master?', 'Sit still for three breaths.', 'I will note the loyalty.', 'Save those teeth for later.'],
    wakeNote: ['The black wings fold slowly. He looks away.', 'The nib stops above the ledger, then lifts.', 'His grip on the hilt loosens.'],
    cutNote: ['Ormet took half of your life.', 'One stroke. Half is gone.', 'Half was already empty before it hurt.'],
    bound: ['Ugh… the chain…', 'I can’t move. Not a finger.', 'Let go…!', 'It won’t break, this thing.', 'I’ve memorised that face.', 'You touch my master and walk off…'],
    freed: ['…He’s gone.', 'Next time I bite first.', 'You all right? That’s only half left.', 'The chain left marks on my wrist.', 'I never even reached him.'],
    awSurge: 'Demons came in a pack {n} times', awOrmet: 'Ormet asked {n} times. You gave no answer',
    clDeathHead: 'Deaths {n}', clDeathNone: 'You have not fallen in the last 24 hours.', clBy: 'Killed by {name}', clByPk: 'Killed by player {name}', clOrmet: 'Struck at Ormet and was cut three times', clHz: 'Could not survive the dangerous ground', clUnknown: 'Never saw what did it', clOld: 'No cause was recorded', clAway: 'while you were away',
  },
};
