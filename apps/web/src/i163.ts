/**
 * 163차: 천국에서 졸 때의 속엣말 · 주민센터 민원(새 질문 · 민원인 혼잣말) · 헤럴드 의원 성형 · 방콕의 구관조
 */
import type { Lang } from './i18n.ts';

export interface T163 {
  /** 천국에서 주저앉아 · 앉아서 졸 때 머리 위 한 줄 (피로가 없는 곳 — 회복 수치 없이) */
  heavenNap: string[];
  /** 주민센터 창구: 첫마디 ({n} = 번호) */
  palaceAsk: string;
  /** 기존 여섯 질문 뒤에 붙는 질문과 답 (같은 순서) */
  palaceQ2: string[];
  palaceA2: string[];
  /** 민원인 혼잣말 (기존 줄 뒤에 더한다) */
  petition2: string[];
  /** 헤럴드 성형 */
  surgOpt: string; surgTitle: string; surgConfirm: string; surgCancel: string; surgSame: string; surgDoing: string; surgDone: string[]; surgPoor: string;
  /** 구관조 */
  mynaName: string; mynaSub: string; mynaLook: string; mynaLines: string[]; mynaRoof: string;
}

export const X163: Record<Lang, T163> = {
  ko: {
    heavenNap: ['구름 위라 그런지 꿈도 가볍다.', '새근새근… 여긴 피곤할 일이 없는데도.', '천사들이 발끝으로 지나간다.', '(꾸벅) 하프 소리가 자장가 같다.', '영혼도 가끔은 눈을 감는다.'],
    palaceAsk: '{n}번 민원인이시죠. 무슨 일 때문에 오셨어요? 한 가지 민원만 말씀하실 수 있어요.',
    palaceQ2: ['환생하고 싶어요.', '하느님을 만나고 싶어요.', '외모나 성별이 마음에 안 들어요.', '옆집 천사가 밤마다 하프를 켜요.', '날개는 언제 나와요?', '지상에 두고 온 돈은 어떻게 해요?', '지옥에 간 가족을 면회하고 싶어요.', '제 장례식에 몇 명 왔는지 알 수 있어요?'],
    palaceA2: ['환생국으로 가세요.', '하느님을 함부로 거론하면 징벌국에서 잡아갑니다. 입 조심하세요.', '의사 헤럴드에게 가세요. 길을 안내해 드릴게요.', '소음 민원은 청원국 소관이에요. 청원국으로 가세요.', '날개는 지급품이 아니에요. 다음 분.', '이승의 것은 이승에 두고 오셨잖아요. 상속은 이승 관청에 물어보세요.', '통행국에서 허가증부터 받아 오세요. 아마 반려될 거예요.', '개인정보라 알려 드릴 수 없어요. 본인 것이라도요.'],
    petition2: ['전생 기록 정정하러 왔어요. 저 그렇게 나쁜 사람 아니었어요.', "날개 신청서를 냈는데 '심사 중'이래. 백 년째.", '구름 집 평수가 등기랑 달라요. 반 평이 비어요.', "기도 응답이 반송됐대요. '주소 불명'으로.", "생명책에 이름이 오타로 올라가 있대요. 제가 '김철쑤'래요.", '할머니 찾으러 왔는데 할머니도 번호표 뽑고 계시네.', '(앞사람 번호표를 슬쩍 넘겨다본다.)', '영원히 산다더니, 영원히 기다리는 거였어.', '창구 천사 미소가 아까부터 한 번도 안 바뀌었어.', '지상에 두고 온 고양이 면회 신청은 어디서 해요?', '이 의자 천국 거 맞아? 허리가 아파.', '징벌국 민원은 여기서 안 받는대. 근데 징벌국이 나를 찾는대.', '내 번호 불렀어? 졸다가 놓친 것 같아.', '줄 서는 것도 선업으로 쳐 주면 좋겠다.'],
    surgOpt: '성형 시술 받기 ({p})',
    surgTitle: '헤럴드의 성형',
    surgConfirm: '이대로 해 주세요',
    surgCancel: '그만두기',
    surgSame: '하나도 안 바뀌었는데요. 돈은 안 받을게요.',
    surgDoing: '(헤럴드가 장갑을 끼고 눈썹을 한 번 올린다.) 눈 감으세요. 영혼은 마취가 필요 없어요.',
    surgDone: ['다 됐어요. 거울 보세요. 기억은 그대로니까 너무 놀라지 말고요.', '끝. 겉모습은 겉일 뿐이에요. 그래도 잘 어울리네요.'],
    surgPoor: '돈이 모자라요. 천국도 시술은 공짜가 아니에요.',
    mynaName: '구관조', mynaSub: '누군가 놓아준 새', mynaLook: '윤기 나는 검은 깃에 주황 부리, 눈 뒤로 노란 살갗. 날개 끝에 흰 띠가 있다. 사람 말을 흉내 낸다.', mynaRoof: '(지붕 끝에서 고개를 갸웃한다.)',
    mynaLines: [],
  },
  th: {
    heavenNap: ['อยู่บนเมฆ แม้แต่ความฝันก็เบา', 'คร่อก… ที่นี่ไม่มีอะไรให้เหนื่อยแท้ ๆ', 'เทวดาเดินย่องผ่านไป', '(สัปหงก) เสียงพิณเหมือนเพลงกล่อม', 'วิญญาณเองก็หลับตาบ้างบางครา'],
    palaceAsk: 'ผู้ยื่นเรื่องหมายเลข {n} ใช่ไหมคะ มาเรื่องอะไรคะ ยื่นได้เรื่องเดียวนะคะ',
    palaceQ2: ['อยากไปเกิดใหม่', 'อยากพบพระเจ้า', 'ไม่ชอบหน้าตาหรือเพศของตัวเอง', 'เทวดาบ้านข้าง ๆ ดีดพิณทุกคืน', 'เมื่อไหร่จะได้ปีก', 'เงินที่ทิ้งไว้บนโลกทำยังไง', 'อยากเยี่ยมญาติที่ตกนรก', 'รู้ได้ไหมว่ามีคนไปงานศพฉันกี่คน'],
    palaceA2: ['เชิญที่สำนักเกิดใหม่ค่ะ', 'พูดถึงพระเจ้าพร่ำเพรื่อ สำนักลงทัณฑ์จะมาจับนะคะ ระวังปากด้วย', 'ไปหาหมอเฮรัลด์ค่ะ เดี๋ยวบอกทางให้', 'เรื่องเสียงดังเป็นของสำนักคำร้องค่ะ เชิญที่สำนักคำร้อง', 'ปีกไม่ใช่ของแจกค่ะ คนต่อไป', 'ของทางโลกก็ทิ้งไว้ทางโลกแล้วนี่คะ เรื่องมรดกถามหน่วยงานบนโลกค่ะ', 'ไปขอใบอนุญาตที่สำนักผ่านทางก่อนค่ะ คงถูกตีกลับแหละ', 'เป็นข้อมูลส่วนบุคคล บอกไม่ได้ค่ะ แม้จะเป็นของตัวเองก็ตาม'],
    petition2: ['มาขอแก้ประวัติชาติก่อน ฉันไม่ได้แย่ขนาดนั้นนะ', "ยื่นขอปีกไปแล้ว เขาบอก 'อยู่ระหว่างพิจารณา' ร้อยปีแล้ว", 'พื้นที่บ้านเมฆของฉันไม่ตรงกับที่ระบุในโฉนดค่ะ ขาดไปครึ่งพย็อง', "คำตอบของคำอธิษฐานถูกตีกลับค่ะ เขาบอกว่า 'ไม่ทราบที่อยู่'", "ชื่อในสมุดชีวิตพิมพ์ผิด กลายเป็น 'สมชยา'", 'มาตามหายาย ยายก็นั่งถือบัตรคิวอยู่เหมือนกัน', '(แอบชะโงกดูบัตรคิวของคนข้างหน้า)', 'บอกว่าชีวิตนิรันดร์ ที่แท้คือรอนิรันดร์', 'รอยยิ้มของเทวดาที่ช่องไม่ขยับเลยสักนิด', 'ขอเยี่ยมแมวที่ทิ้งไว้บนโลกต้องไปช่องไหน', 'เก้าอี้นี่ของสวรรค์จริงเหรอ ปวดหลัง', 'ที่นี่ไม่รับเรื่องสำนักลงทัณฑ์ แต่สำนักลงทัณฑ์กำลังตามหาฉัน', 'เรียกเบอร์ฉันไปหรือยัง สงสัยเผลอหลับจนพลาดคิว', 'ถ้าต่อคิวแล้วได้ความดีด้วยก็คงดี'],
    surgOpt: 'ทำศัลยกรรม ({p})',
    surgTitle: 'ศัลยกรรมของเฮรัลด์',
    surgConfirm: 'เอาแบบนี้เลย',
    surgCancel: 'ไม่ทำแล้ว',
    surgSame: 'ไม่มีอะไรเปลี่ยนเลยนะ ไม่คิดเงินครับ',
    surgDoing: '(เฮรัลด์สวมถุงมือแล้วเลิกคิ้วขึ้นข้างหนึ่ง) หลับตาครับ วิญญาณไม่ต้องใช้ยาสลบ',
    surgDone: ['เสร็จแล้วครับ ลองส่องกระจกดูสิครับ ความทรงจำยังอยู่ครบ ไม่ต้องตกใจไปนะครับ', 'เสร็จแล้วครับ รูปลักษณ์ก็เป็นแค่เปลือกนอก แต่ก็เหมาะกับคุณดีนะครับ'],
    surgPoor: 'เงินไม่พอครับ สวรรค์ก็ไม่ได้ทำศัลยกรรมฟรี',
    mynaName: 'นกขุนทอง', mynaSub: 'นกที่ใครสักคนปล่อยไว้', mynaLook: 'ขนดำเป็นเงา จะงอยปากสีส้ม หนังสีเหลืองหลังตา ปลายปีกมีแถบขาว เลียนเสียงคนได้', mynaRoof: '(เอียงคออยู่ที่ขอบหลังคา)',
    mynaLines: [],
  },
  en: {
    heavenNap: ['On a cloud, even dreams are light.', 'Zzz… nothing here to tire you, and yet.', 'Angels tiptoe past.', '(nods off) The harp sounds like a lullaby.', 'Even a soul closes its eyes now and then.'],
    palaceAsk: "Petitioner No. {n}, right? What brings you here? You may raise one matter only.",
    palaceQ2: ['I want to be reborn.', 'I want to meet God.', "I don't like my looks or my sex.", 'The angel next door plays the harp every night.', 'When do I get my wings?', 'What about the money I left on earth?', 'I want to visit family who went to hell.', 'Can I find out how many came to my funeral?'],
    palaceA2: ['Go to the Rebirth Bureau.', "Name God carelessly and the Punishment Bureau will take you away. Watch your mouth.", "Go see Dr. Herald. I'll show you the way.", 'Noise complaints belong to the Petitions Bureau. Go there.', "Wings aren't standard issue. Next.", 'You left your earthly possessions behind when you died. Ask the authorities down there about inheritance.', 'Get a permit from the Passage Bureau first. It will probably be rejected.', "That's personal information. I can't tell you, even if it's yours."],
    petition2: ["I'm here to correct my past-life record. I wasn't that bad.", "I applied for wings. 'Under review.' For a hundred years.", 'My cloud house is smaller than the deed says. It’s half a pyeong short.', "The answer to my prayer was returned. 'Address unknown.'", "My name's misspelled in the Book of Life. Apparently I'm 'Jhon'.", 'Came to find my grandma. She has a queue ticket too.', '(Peeks at the ticket of the person in front.)', 'They said eternal life. They meant eternal waiting.', "The counter angel's smile hasn't moved once.", 'Where do I apply to visit the cat I left on earth?', 'Is this chair really from heaven? My back hurts.', "They won't take Punishment Bureau complaints here. But the Punishment Bureau is looking for me.", 'Did they call my number? I think I dozed off and missed it.', 'I wish waiting in line earned good karma.'],
    surgOpt: 'Cosmetic surgery ({p})',
    surgTitle: "Herald's surgery",
    surgConfirm: 'Do it like this',
    surgCancel: 'Never mind',
    surgSame: "Nothing's changed. No charge.",
    surgDoing: "(Herald pulls on his gloves and raises one eyebrow.) Close your eyes. Souls don't need anesthesia.",
    surgDone: ["Done. Have a look in the mirror. Your memories are all still there, so don't panic.", "All done. Looks are only skin deep, but this does suit you."],
    surgPoor: "You're short. Even in heaven, surgery isn't free.",
    mynaName: 'Hill myna', mynaSub: 'A bird someone set free', mynaLook: 'Glossy black feathers, an orange bill, yellow skin behind the eye, a white bar on the wing. It copies human speech.', mynaRoof: '(Cocks its head at the edge of the roof.)',
    mynaLines: [],
  },
};

/** 구관조의 말은 어느 나라 말을 쓰든 영어로 (주인이 가르친 말) — 짧은 말 · 태국 소개 */
export const MYNA_LINES = [
  'Hello!', 'Hello, hello!', 'Thailand is hot.', 'So hot. So hot.', 'Bangkok condo!', 'Condo, condo, sea view!', 'My owner abandoned me.',
  'No money.', 'Cheap cheap! Cheap cheap!', 'I want to go to Pattaya.', 'I love Thailand.', 'Sawasdee krub!', 'Same same but different.',
  'Mai pen rai.', 'Tuk-tuk? Tuk-tuk?', 'Seven-Eleven!', 'Pad Thai, no spicy.', 'Rainy season, every day five o’clock.',
  'Songkran! Water! Water!', 'BTS is cold. Very cold.', 'Mango sticky rice!', 'Where is my owner?',
];
