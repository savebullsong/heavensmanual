// 141차: 12층 법관 문지방 하르덴 · 하르덴의 망토 · 염소대왕(대법관)의 첫 만남 · 다시 만날 때
import type { Lang } from './i18n.ts';

export interface Tx141 {
  hardenName: string;
  /** 대화창 위 작은 글 */
  hardenSub: string;
  /** 네 번 말을 걸면 차례로 — 넷째 말 뒤에 덤빈다 */
  hardenTalk: [string, string, string, string];
  /** 고문터를 거닐며 혼잣말 */
  hardenMutter: string[];
  /** 일어설 때 (말풍선) · 알림 */
  hardenRise: string[];
  hardenRiseNote: string;
  /** 살펴보기 */
  hardenLook: string;
  /** 쓰러뜨렸다 · 망토가 떨어졌다 */
  hardenDown: string;
  cloakDrop: string;
  /** 하르덴의 망토로 문을 지난다 */
  cloakPass: string;
  /** 염소대왕 첫 만남: 업의 수치를 말한 뒤 (그레테 · 명부국) */
  gkPetty: string[];
  /** 염소대왕을 다시 만날 때 (한 벌을 고른다) */
  gkAgainSets: string[][];
}

export const X141: Record<Lang, Tx141> = {
  ko: {
    hardenName: '문지방 하르덴',
    hardenSub: '1~12층의 법관 · 형벌을 지켜보는 중',
    hardenTalk: [
      '형벌 중이다. 지나가라.',
      '이들이 왜 고문당하는 줄 아나? 걸어서 나갈 수 없거나, 걸어서 나가기 싫어하는 자들이다.',
      '혹은 횡령한 자들, 속이고, 훔치고, 뒤에서 죽이고, 겁탈하고, 무례하고…',
      '너처럼 윤회의 문서를 위조한 자들.',
    ],
    hardenMutter: ['다음.', '소리를 줄여라. 판결문이 안 들린다.', '(장부에 금을 긋는다.)', '아직 멀었다.', '(코를 킁킁거린다.)', '그 매는 아끼지 마라.'],
    hardenRise: ['문지방을 넘은 건 너다.', '형벌을 늘린다.', '전원, 저놈부터.'],
    hardenRiseNote: '하르덴이 법복 자락을 걷고 일어선다. 고문하던 악마들이 일제히 고개를 돌린다.',
    hardenLook: '개의 귀와 작은 검은 뿔, 법복 등 뒤로 늘어진 검은 꼬리. 금빛 눈의 젊은 법관이다. 법복 깃에는 금실로 가시덩굴을 수놓았다. 형벌이 끝나기 전에는 눈을 감지 않는다고 한다.',
    hardenDown: '문지방 하르덴이 쓰러졌다. 고문터가 처음으로 조용하다.',
    cloakDrop: '하르덴의 망토가 떨어졌다!',
    cloakPass: '망토 자락이 문지방을 쓸자, 아무도 막아서지 않는다.',
    gkPetty: [
      '너는 악업이 잡범 수준인데 왜 142층까지 온 거야? 그레테, 명부국에 문의해 봐.',
      '(그레테가 수화기를 들었다가, 한참 만에 내려놓는다.)',
      '부서가 다르니까 나를 무시하는 건가.',
    ],
    gkAgainSets: [
      ['너는 왜 또 온 거야?', '너, 누군가와 결탁해서 공문서 위조하니?'],
      ['또 왔네?', '명부국 놈들은 내가 공격하지 못할 거라고 생각하는 건가?'],
      ['반가워.', '정말 142층에서 시작하게 해 줄까?'],
      ['또 너냐.', '얼굴은 몰라도 냄새는 기억한다.'],
      ['그레테, 이 영혼 서류 또 명부국 도장이야?', '…도장은 진짜군. 그래서 더 수상해.'],
      ['잡범이 142층 문을 두 번 두드리는 건 처음 본다.', '누가 네 이름을 자꾸 내 책상 위에 올려놓는 거지?'],
      ['(서류 귀퉁이를 손톱으로 두드린다.)', '이번엔 몇 층에서 미끄러졌다고 적혀 있을까.'],
      ['너 하나 때문에 열두 법관 회의가 또 열리겠군.', '대법관이 매번 잡범 상담이나 하고 있다고.'],
      ['어서 와. 이제 의자라도 하나 내줘야 하나.', '농담이다. 서 있어라.'],
    ],
  },
  th: {
    hardenName: 'ฮาร์เดนแห่งธรณีประตู',
    hardenSub: 'ตุลาการชั้น 1~12 · กำลังเฝ้าดูการลงทัณฑ์',
    hardenTalk: [
      'กำลังลงทัณฑ์ ผ่านไป',
      'รู้ไหมว่าทำไมพวกนี้ถึงถูกทรมาน? เพราะเดินออกไปเองไม่ได้ หรือไม่อยากเดินออกไปเอง',
      'หรือพวกที่ยักยอก หลอกลวง ขโมย ลอบฆ่าจากด้านหลัง ข่มขืน และไร้มารยาท…',
      'พวกที่ปลอมเอกสารการเวียนว่ายตายเกิดแบบเจ้า',
    ],
    hardenMutter: ['คนต่อไป', 'เบาเสียงลง ไม่ได้ยินคำพิพากษา', '(ขีดเส้นลงสมุดบัญชี)', 'ยังอีกไกล', '(สูดดมฟุดฟิด)', 'อย่าออมมือกับไม้เรียวนั้น'],
    hardenRise: ['คนที่ข้ามธรณีประตูคือเจ้า', 'เพิ่มโทษ', 'ทุกคน จัดการมันก่อน'],
    hardenRiseNote: 'ฮาร์เดนรวบชายเสื้อตุลาการแล้วลุกขึ้น ปีศาจที่กำลังทรมานนักโทษหันมาพร้อมกัน',
    hardenLook: 'ตุลาการหนุ่มตาสีทอง มีหูสุนัข เขาสีดำเล็ก ๆ และหางสีดำห้อยลงด้านหลังเสื้อคลุม ปกเสื้อตุลาการสีดำปักเถาหนามด้วยด้ายทอง ว่ากันว่าจะไม่หลับตาจนกว่าการลงทัณฑ์จะจบ',
    hardenDown: 'ฮาร์เดนแห่งธรณีประตูล้มลงแล้ว ลานทรมานเงียบเป็นครั้งแรก',
    cloakDrop: 'ผ้าคลุมของฮาร์เดนหล่นลงมา!',
    cloakPass: 'ชายผ้าคลุมกวาดผ่านธรณีประตู ไม่มีใครขวางเลย',
    gkPetty: [
      'ความชั่วของเจ้าแค่ระดับอาชญากรกระจอก แล้วมาถึงชั้น 142 ทำไม? เกรเท ไปสอบถามสำนักทะเบียนวิญญาณดู',
      '(เกรเทยกหูโทรศัพท์ขึ้น แล้ววางลงหลังจากผ่านไปนาน)',
      'คนละแผนกเลยเมินข้าหรือไง',
    ],
    gkAgainSets: [
      ['มาอีกแล้วทำไม?', 'เจ้าร่วมมือกับใครปลอมเอกสารราชการหรือเปล่า?'],
      ['มาอีกแล้วเหรอ?', 'พวกสำนักทะเบียนวิญญาณคิดว่าข้าทำอะไรพวกมันไม่ได้หรือไง?'],
      ['ยินดีที่ได้เจอ', 'จะให้เริ่มที่ชั้น 142 จริง ๆ เลยไหม?'],
      ['เจ้าอีกแล้วเหรอ', 'จำหน้าไม่ได้ แต่จำกลิ่นได้'],
      ['เกรเท เอกสารวิญญาณนี้ตราสำนักทะเบียนอีกแล้วเหรอ?', '…ตราของจริงด้วย ยิ่งน่าสงสัย'],
      ['เพิ่งเคยเห็นอาชญากรกระจอกเคาะประตูชั้น 142 สองครั้ง', 'ใครกันที่เอาชื่อเจ้ามาวางบนโต๊ะข้าอยู่เรื่อย?'],
      ['(เอาเล็บเคาะมุมเอกสาร)', 'คราวนี้จะเขียนว่าลื่นตกมาจากชั้นไหน'],
      ['เพราะเจ้าคนเดียว ต้องเปิดประชุมสิบสองตุลาการอีกแล้ว', 'ข้าเป็นถึงประธานตุลาการ กลับต้องมานั่งให้คำปรึกษาพวกอาชญากรกระจอกอยู่เรื่อย'],
      ['มาแล้วเหรอ คงต้องหาเก้าอี้ให้สักตัวแล้วมั้ง', 'ล้อเล่น ยืนไป'],
    ],
  },
  en: {
    hardenName: 'Harden of the Threshold',
    hardenSub: 'Judge of floors 1–12 · watching the sentences carried out',
    hardenTalk: [
      'A sentence is being served. Move along.',
      'Do you know why they are being tortured? They are the ones who cannot walk out — or would rather not.',
      'Or the embezzlers. The liars, the thieves, the ones who kill from behind, the rapists, the rude…',
      'And forgers of the papers of rebirth. Like you.',
    ],
    hardenMutter: ['Next.', 'Keep it down. I can’t hear the verdict.', '(Strikes a line through the ledger.)', 'Not nearly done.', '(Sniffs the air.)', 'Don’t spare that rod.'],
    hardenRise: ['You are the one who crossed the threshold.', 'The sentence is extended.', 'All of you. That one first.'],
    hardenRiseNote: 'Harden gathers his robe and rises. Every torturer turns its head at once.',
    hardenLook: 'A young judge with golden eyes, a dog’s ears, small black horns, and a black tail hanging down the back of his robe. Thorned vines in gold thread run along the collar of his black robe. They say he never closes his eyes until a sentence ends.',
    hardenDown: 'Harden of the Threshold has fallen. For the first time, the torture ground is quiet.',
    cloakDrop: 'Harden’s cloak dropped!',
    cloakPass: 'The hem of the cloak sweeps the threshold, and no one stands in your way.',
    gkPetty: [
      'You’ve barely got as much Evil as a petty crook. How did you get all the way to floor 142? Grete, check with the Registry.',
      '(Grete picks up the receiver, and after a long while, puts it down.)',
      'Ignoring me because it’s a different department, are they.',
    ],
    gkAgainSets: [
      ['Why are you here again?', 'Are you forging official papers with someone?'],
      ['Back again?', 'Do the Registry lot think I can’t touch them?'],
      ['Good to see you.', 'Shall I really let you start on the 142nd floor?'],
      ['You again.', 'I don’t remember the face, but I remember the smell.'],
      ['Grete, is this soul’s file stamped by the Registry again?', '…The stamp is real. That makes it even more suspicious.'],
      ['Never seen a petty crook knock on the door to floor 142 twice before.', 'Who keeps putting your name on my desk?'],
      ['(Taps the corner of the file with a claw.)', 'Which floor will it say you slipped from this time.'],
      ['The Twelve Judges will have to convene again, all because of you.', 'Here I am, the Chief Justice, stuck counselling petty crooks every time.'],
      ['Welcome. Should I set out a chair for you now?', 'A joke. Stand.'],
    ],
  },
};
