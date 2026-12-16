// 213차: 층주가 돌아오는 시각 · 14층 배급 창을 파티와 나누기
import type { Lang } from './i18n.ts';

export interface T213 {
  /** 층주가 없는 층주의 터에 들어설 때 (tm = 돌아오는 정각 HH:MM · m = 남은 분) */
  bossBackAt: ((tm: string, m: number) => string)[];
  /** 같은 방의 파티원이 14층 배급 창에 반쪽빵을 돌려주었다 (n = 그 사람 이름) */
  rationParty: ((n: string) => string)[];
  /** 배급 창에서 돌려준 사람에게 — 곁의 파티원에게도 열린다 */
  rationPartyNote: string[];
  /** 앱이 얼어 있던 동안을 셈하는 짧은 사이 (화면을 살짝 덮는다) */
  catchUp: string[];
  /** 위층 계단 대기소 안에서 목격자를 기다리는 지친 영혼의 혼잣말 */
  soulWait: string[];
}

export const X213: Record<Lang, T213> = {
  ko: {
    bossBackAt: [
      (tm, m) => `층주는 ${tm} 정각에 승강기를 타고 돌아온다. ${m}분 남았다.`,
      (tm, m) => `벽에 붙은 출근표에 적힌 시각은 ${tm}. 앞으로 ${m}분.`,
      (tm, m) => `승강기 문 위 바늘이 ${tm}에 맞춰져 있다. ${m}분 뒤면 문이 열린다.`,
      (tm, m) => `다음 출근은 ${tm}. ${m}분은 숨을 돌려도 되겠다.`,
      (tm, m) => `바닥에 굴러다니는 근무표 쪼가리: "${tm} 복귀". ${m}분 남았다.`,
    ],
    rationParty: [
      (n) => `${n} 님이 배급 창에 반쪽빵을 돌려주었다. 파티에게도 사다리가 내려온다.`,
      (n) => `${n} 님 덕에 배급관이 사다리 줄을 풀었다. 지금이다.`,
      (n) => `${n} 님이 빵 서른 개를 창구에 밀어 넣었다. 하늘에서 사다리가 덜컹 내려온다.`,
    ],
    rationPartyNote: [
      '곁에 있는 파티원에게도 사다리가 내려간다.',
      '배급관이 장부에 파티 이름까지 적는다. 같이 오르라는 뜻이다.',
    ],
    catchUp: ['자리를 비운 사이에 벌어진 일을 따라잡는 중…', '눈을 비비는 사이, 그동안의 일이 한꺼번에 밀려온다…', '없는 동안 흘러간 시간을 되감는 중…'],
    soulWait: [
      '밖에 뭐가 잔뜩 서 있어. 숨소리가 들려.',
      '누가 먼저 나가면… 그다음에 갈게.',
      '아래층 문이 다시 닫히기 전에 여기까지는 왔는데.',
      '울타리 밖으로 한 발만 나가면 끝이야. 알아.',
      '누구라도 좋으니 지켜봐 줘. 아무도 모르게 사라지긴 싫어.',
      '저것들, 우리가 나오기만 기다리고 있어.',
      '여기 있으면 안 맞아. 여기 있으면 굶을 뿐이지.',
      '올라오기만 하면 끝날 줄 알았어.',
      '발이 안 떨어져. 조금만 더 있다가.',
      '누가 오는 소리 들리면 그때 같이 뛰자.',
    ],
  },
  th: {
    bossBackAt: [
      (tm, m) => `เจ้าชั้นจะขึ้นลิฟต์กลับมาตอน ${tm} ตรง เหลืออีก ${m} นาที`,
      (tm, m) => `ใบลงเวลาบนผนังเขียนไว้ว่า ${tm} อีก ${m} นาที`,
      (tm, m) => `เข็มเหนือประตูลิฟต์ชี้ไว้ที่ ${tm} อีก ${m} นาทีประตูจะเปิด`,
      (tm, m) => `เข้างานรอบหน้า ${tm} ยังพักหายใจได้อีก ${m} นาที`,
      (tm, m) => `เศษตารางเวรบนพื้นเขียนว่า "กลับ ${tm}" เหลืออีก ${m} นาที`,
    ],
    rationParty: [
      (n) => `${n} คืนขนมปังครึ่งก้อนให้ช่องแจกแล้ว บันไดลงมาให้ทั้งปาร์ตี้`,
      (n) => `เพราะ ${n} เจ้าหน้าที่แจกเสบียงจึงปลดเชือกบันได ไปตอนนี้เลย`,
      (n) => `${n} ดันขนมปังสามสิบก้อนเข้าช่อง บันไดหล่นลงมาจากฟ้าดังโครม`,
    ],
    rationPartyNote: [
      'เพื่อนร่วมปาร์ตี้ที่อยู่ใกล้ ๆ ก็ได้บันไดเหมือนกัน',
      'เจ้าหน้าที่จดชื่อปาร์ตี้ลงสมุดด้วย ให้ขึ้นไปพร้อมกัน',
    ],
    catchUp: ['กำลังตามเรื่องที่เกิดขึ้นตอนไม่อยู่…', 'ขยี้ตาไม่ทันไร เรื่องทั้งหมดก็ถาโถมเข้ามา…', 'กำลังย้อนเวลาที่ผ่านไปตอนไม่อยู่…'],
    soulWait: [
      'ข้างนอกมีอะไรยืนอยู่เต็มไปหมด ได้ยินเสียงหายใจด้วย',
      'ถ้ามีใครออกไปก่อน… เดี๋ยวฉันตามไป',
      'มาถึงตรงนี้ได้ก่อนประตูชั้นล่างจะปิดอีกรอบ',
      'ก้าวออกนอกรั้วไปก้าวเดียวก็จบแล้ว รู้อยู่',
      'ใครก็ได้ช่วยมองไว้หน่อย ไม่อยากหายไปโดยไม่มีใครรู้',
      'พวกนั้นรอให้เราออกไปอยู่',
      'อยู่ตรงนี้ไม่โดนตี แค่หิวตายเท่านั้นเอง',
      'นึกว่าขึ้นมาได้แล้วจะจบ',
      'ขามันไม่ยอมขยับ ขออีกแป๊บ',
      'ถ้าได้ยินเสียงใครมา ค่อยวิ่งไปพร้อมกัน',
    ],
  },
  en: {
    bossBackAt: [
      (tm, m) => `The floor lord rides the lift back at ${tm} sharp. ${m} min left.`,
      (tm, m) => `The time card on the wall says ${tm}. ${m} min to go.`,
      (tm, m) => `The needle over the lift door points at ${tm}. The door opens in ${m} min.`,
      (tm, m) => `Next shift starts at ${tm}. You have ${m} min to breathe.`,
      (tm, m) => `A scrap of duty roster on the floor: "back ${tm}". ${m} min left.`,
    ],
    rationParty: [
      (n) => `${n} handed the half loaves back at the ration window. The ladder comes down for the party too.`,
      (n) => `Thanks to ${n}, the ration clerk let the ladder rope go. Now is the time.`,
      (n) => `${n} pushed thirty loaves through the window. A ladder clatters down from the sky.`,
    ],
    rationPartyNote: [
      'The ladder comes down for party members nearby as well.',
      'The clerk writes your party into the ledger. Climb together.',
    ],
    catchUp: ['Catching up on what happened while you were away…', 'You rub your eyes and it all comes at once…', 'Rewinding the time you were gone…'],
    soulWait: [
      'There are a lot of them out there. I can hear them breathing.',
      'If someone goes first… I will follow.',
      'We made it this far before the gate below shut again.',
      'One step past the fence and it is over. I know.',
      'Someone, anyone, just watch. I do not want to vanish with nobody knowing.',
      'They are waiting for us to come out.',
      'In here nothing hits you. In here you just starve.',
      'I thought climbing up would be the end of it.',
      'My feet will not move. Just a little longer.',
      'When we hear someone coming, we run together.',
    ],
  },
};
