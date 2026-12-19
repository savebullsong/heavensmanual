/**
 * 246차 문구 — 가게 이름이던 NPC 이름 · 옆 창구 · 천상은행 찾기 · 은하약국 · 노을 반말 · 깃털 결제 준비 · 불다 랩 · 질문지 …
 */
import type { Lang } from './i18n.ts';

export interface T246 {
  /** 가게 이름이 이름표로 뜨던 점원: '{n} 직원' */
  staffOf: string;
  /** 은행 · 환생 로비의 옆 창구 직원에게 말을 걸면 (말풍선) */
  sideDesk: string[];
  sideDeskHell: string[];
  lobbyOffTitle: string;
  // 천상은행
  hbankStaff: string; hbankHi: string; hbankRoom: string; hbankNote: string; hbankTooMuch: string[];
  // 우주새 깃털
  featherSoon: string;
  /** 불다: 두 번째 곡 (사용자 원문) · 그 뒤 거절 */
  buldaRapWind: string[]; buldaNoMore: string;
  /** 천국 피트니스 (영격 경험치) */
  trainOnGymSoul: string; trainDoneSoul: string;
  /** 은하 약국 장난 약을 썼을 때 (열쇠 = 물건) · 재채기 */
  pharmUse: Record<'hpainfeel' | 'hcosband' | 'hcoldget' | 'hplaykit', string[]>; sneeze: string[];
}

const ko: T246 = {
  buldaRapWind: ['…한 곡 더? 좋아. 이건 아껴 둔 거다.', '꽃에 마음 두면 지는 날이 두렵고\n달에 마음 두면 구름마저 미웁고\n사랑에 머무르면 이별이 나를 묶고\n미움에 머무르면 원수가 나를 품고', '천국에 속하면 지옥을 두려워해\n진리에 속하면 거짓과 싸워야 해\n어디에도 속하지 마, 바람이 그러하듯\n세상을 다 지나도 제 몸에 담지 않듯'],
  buldaNoMore: '무료 공연은 여기까지.',
  trainOnGymSoul: '운동 중 · {m}분 · 영격 경험치 +{e}', trainDoneSoul: '땀을 닦았다. 몸은 없어도 영혼이 기억한다 — 영격 경험치 +{e}',
  pharmUse: {
    hpainfeel: ['욱신. …아, 이게 아픔이었지. 오랜만이라 반갑기까지 하다.', '어금니 쪽이 지끈거린다. 살아 있을 땐 이게 일상이었는데.', '무릎이 쑤신다. 천국에서 맛보는 비 오는 날의 무릎.'],
    hcosband: ['이마에 붕대를 멋지게 감았다. 다친 데는 없다. 분위기만 다쳤다.', '팔에 붕대를 칭칭. 누가 물으면 전쟁에서 왔다고 하자.', '눈 한쪽을 가렸다. 걷기 불편한 것까지 고증이다.'],
    hcoldget: ['코끝이 간질간질하다. 천국에서 감기라니, 묘하게 살아 있는 기분.', '목이 칼칼해진다. 따뜻한 차가 마시고 싶어진다. 그게 이 약의 목적이다.', '으슬으슬. 이불 속에 들어가고 싶어지는 약이다.'],
    hplaykit: ['장난감 청진기로 내 심장 소리를 들어 본다. 아직 뛰는 척은 한다.', '반창고 스티커를 볼에 붙였다. 아무 데도 안 아프지만 기분은 치료됐다.', '체온계 장난감이 37도를 가리킨다. 늘 37도다. 장난감이니까.'],
  },
  sneeze: ['에취!', '에… 에취!', '(훌쩍)'],
  staffOf: '{n} 직원',
  sideDesk: ['옆 창구를 이용하세요.', '여기는 다른 업무 창구예요. 가운데로 가 주세요.', '죄송합니다. 이 창구는 지금 마감 정리 중이에요.', '번호표는 가운데 창구에서 불러요.', '저는 서류만 받아요. 옆 창구로 가세요.'],
  sideDeskHell: ['옆 창구로 가. 여긴 네 차례가 아니야.', '이 창구는 다른 층 영혼 전용이다. 가운데로.', '서류 없으면 말도 걸지 마. …가운데 창구.', '줄은 저쪽이다. 새치기는 기록에 남아.', '내 창구는 오늘 백 년째 마감 중이야.'],
  lobbyOffTitle: '상담관',
  hbankStaff: '{n} 직원',
  hbankHi: '어서 오세요. 천상은행입니다. 얼마가 필요하신가요? 휴대전화에 필요하신만큼 금액을 충전해드려요.',
  hbankRoom: '더 꺼낼 수 있는 돈',
  hbankNote: '천국에선 잔고를 묻지 않아요. 다만 지갑 칸에 들어갈 만큼만 충전해 드려요.',
  hbankTooMuch: ['가진 돈부터 다 쓰세요. 이미 많이 출금하셨어요.', '천국의 지붕 빌딩이라도 사시게요?', '마음대로 돈을 쓰라니까 정말 끝도 없네요. 적당히 인출하세요.'],
  featherSoon: '서비스 결제 준비 중입니다. 당장 이용을 원하시면 아래 이메일로 연락주세요.',
};

const th: T246 = {
  buldaRapWind: ['…อีกเพลง? ได้ เพลงนี้เก็บไว้นานแล้ว', 'ใจผูกดอกไม้ ก็กลัววันมันร่วง\nใจผูกดวงจันทร์ เมฆยังน่าชังทั้งปวง\nหยุดอยู่กับรัก ลาจากก็ผูกมัด\nหยุดอยู่กับชัง ศัตรูก็กอดรัด', 'อยู่ฝ่ายสวรรค์ ก็กลัวนรกตลอด\nอยู่ฝ่ายสัจธรรม ต้องรบกับคำหลอก\nอย่าเป็นของใคร อย่างที่ลมเป็น\nผ่านทั้งโลกไป ไม่เก็บใส่ตัวเลย'],
  buldaNoMore: 'การแสดงฟรีมีแค่นี้',
  trainOnGymSoul: 'กำลังออกกำลัง · {m} นาที · ค่าประสบการณ์วิญญาณ +{e}', trainDoneSoul: 'เช็ดเหงื่อ แม้ไม่มีร่าง วิญญาณก็จำได้ — ค่าประสบการณ์วิญญาณ +{e}',
  pharmUse: {
    hpainfeel: ['ตุบ ๆ …อ้อ นี่แหละความเจ็บ ไม่ได้รู้สึกนานจนแทบดีใจ', 'ฟันกรามปวดตุบ ๆ ตอนยังมีชีวิตเรื่องนี้เป็นเรื่องปกติ', 'เข่าปวดเหมือนวันฝนตก รสชาติของโลกเก่าบนสวรรค์'],
    hcosband: ['พันผ้าพันแผลที่หน้าผากอย่างเท่ ไม่มีแผลสักนิด เจ็บแค่บรรยากาศ', 'พันแขนเป็นชั้น ๆ ถ้ามีใครถาม บอกว่ากลับจากสงคราม', 'ปิดตาไว้ข้างหนึ่ง เดินลำบากก็ถือว่าสมจริง'],
    hcoldget: ['จมูกคัน ๆ เป็นหวัดบนสวรรค์ รู้สึกเหมือนยังมีชีวิตแปลก ๆ', 'คอเริ่มระคาย อยากดื่มชาอุ่น ๆ นั่นแหละจุดประสงค์ของยานี้', 'หนาวสะท้าน เป็นยาที่ทำให้อยากมุดผ้าห่ม'],
    hplaykit: ['ลองฟังเสียงหัวใจตัวเองด้วยหูฟังของเล่น มันยังทำทีเป็นเต้นอยู่', 'แปะสติกเกอร์พลาสเตอร์ที่แก้ม ไม่เจ็บตรงไหน แต่ใจหายแล้ว', 'ปรอทของเล่นชี้ 37 องศา ชี้ 37 เสมอ เพราะเป็นของเล่น'],
  },
  sneeze: ['ฮัดชิ้ว!', 'ฮะ… ฮัดชิ้ว!', '(สูดจมูก)'],
  staffOf: 'พนักงาน{n}',
  sideDesk: ['เชิญใช้ช่องข้าง ๆ ค่ะ', 'ช่องนี้รับงานอื่นค่ะ เชิญช่องกลาง', 'ขออภัย ช่องนี้กำลังปิดยอดอยู่ค่ะ', 'บัตรคิวเรียกที่ช่องกลางค่ะ', 'ฉันรับแต่เอกสารค่ะ เชิญช่องข้าง ๆ'],
  sideDeskHell: ['ไปช่องข้าง ๆ ยังไม่ถึงคิวแก', 'ช่องนี้สำหรับวิญญาณชั้นอื่น ไปตรงกลาง', 'ไม่มีเอกสารก็อย่าทัก …ช่องกลาง', 'แถวอยู่ทางนั้น แซงคิวจะถูกบันทึก', 'ช่องฉันปิดมาร้อยปีแล้ววันนี้'],
  lobbyOffTitle: 'เจ้าหน้าที่ให้คำปรึกษา',
  hbankStaff: 'พนักงาน{n}',
  hbankHi: 'ยินดีต้อนรับสู่ธนาคารสวรรค์ค่ะ ต้องการเท่าไรคะ เราเติมเงินเข้าโทรศัพท์ให้ได้ตามที่ต้องการค่ะ',
  hbankRoom: 'ถอนเพิ่มได้อีก',
  hbankNote: 'บนสวรรค์เราไม่ถามยอดคงเหลือค่ะ แต่เติมให้ได้เท่าที่ช่องกระเป๋าเงินรับไหว',
  hbankTooMuch: ['ใช้เงินที่มีให้หมดก่อนค่ะ ถอนไปเยอะแล้วนะคะ', 'จะซื้อตึกหลังคาสวรรค์เลยหรือคะ', 'บอกให้ใช้ตามใจ ก็ใช้ไม่มีที่สิ้นสุดเลยนะคะ ถอนพอประมาณค่ะ'],
  featherSoon: 'กำลังเตรียมระบบชำระเงิน หากต้องการใช้ทันที โปรดติดต่ออีเมลด้านล่าง',
};

const en: T246 = {
  buldaRapWind: ['…One more? Fine. I’ve been saving this one.', 'Set your heart on a flower, you dread the day it falls\nSet your heart on the moon, even clouds start to gall\nLinger in love and the parting ties you down\nLinger in hate and your enemy holds you close', 'Belong to heaven and you live in fear of hell\nBelong to the truth and you fight every lie they tell\nBelong to nothing, the way the wind goes\nCrossing the whole world, keeping none of it close'],
  buldaNoMore: 'The free show ends here.',
  trainOnGymSoul: 'Working out · {m} min · Soul EXP +{e}', trainDoneSoul: 'You wipe off the sweat. No body, but the soul remembers — Soul EXP +{e}',
  pharmUse: {
    hpainfeel: ['Throb. …Ah, so this was pain. It’s been so long it’s almost welcome.', 'A molar starts to ache. Back when you were alive, this was every day.', 'Your knee aches like a rainy day. A taste of the old world, in heaven.'],
    hcosband: ['You wrap a bandage around your forehead with flair. Nothing is hurt. Only the mood.', 'You wind bandages up your arm. If anyone asks, you just got back from a war.', 'You cover one eye. Walking badly is part of the accuracy.'],
    hcoldget: ['Your nose tickles. A cold in heaven — oddly, it feels like being alive.', 'Your throat turns scratchy. You want warm tea now. That’s the point of the pill.', 'A shiver runs through you. A pill that makes you want to crawl under a blanket.'],
    hplaykit: ['You listen to your heart with a toy stethoscope. It still pretends to beat.', 'You stick a bandage sticker on your cheek. Nothing hurts, but you feel treated.', 'The toy thermometer reads 37°. It always reads 37°. It’s a toy.'],
  },
  sneeze: ['Achoo!', 'Ah… achoo!', '(sniffle)'],
  staffOf: '{n} staff',
  sideDesk: ['Please use the next counter.', 'This desk handles something else. Center counter, please.', 'Sorry, this counter is closing out right now.', 'Numbers are called at the center counter.', 'I only take paperwork. Next counter, please.'],
  sideDeskHell: ['Next counter. It isn’t your turn here.', 'This desk is for souls from other floors. Center.', 'No papers, no talking. …Center counter.', 'The line is over there. Cutting goes on your record.', 'My counter has been closing for a hundred years today.'],
  lobbyOffTitle: 'Counselor',
  hbankStaff: '{n} staff',
  hbankHi: 'Welcome to the Bank of Heaven. How much do you need? We’ll top up your phone with as much as you like.',
  hbankRoom: 'Still withdrawable',
  hbankNote: 'We never ask your balance in heaven. We only top up as much as your wallet can hold.',
  hbankTooMuch: ['Spend what you have first. You’ve already withdrawn plenty.', 'Planning to buy the Roof Building of Heaven?', 'Told to spend freely, and there’s no end to it. Withdraw in moderation.'],
  featherSoon: 'Payments are being prepared. If you’d like to use it right away, please contact us at the email below.',
};

export const X246: Record<Lang, T246> = { ko, th, en };
