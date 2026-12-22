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
  /** 천국에서 한 번 다시 태어난 뒤 늘어나는 질문 (주인공은 반말) — [질문, 대답] */
  ywQA: [string, string][]; yunaeQA: [string, string][]; askEnd: string; yunaeAsk: string;
  /** 통행국 출장소: 2~12층 · 구원자 */
  passFloorQ: string; passFloor2: string; passFloorN: string; passFloor11: string; passSavior: [string, string]; passFloor12: string; passBye: string;
  /** 불다 질문지 */
  buldaQ: { live: [string, string]; inyeon: [string, string]; erase: [string, string]; miss: [string, string]; read: [string, string[]] };
  /** 불다: 두 번째 곡 (사용자 원문) · 그 뒤 거절 */
  buldaRapWind: string[]; buldaNoMore: string;
  /** 천국 피트니스 (영격 경험치) */
  trainOnGymSoul: string; trainDoneSoul: string;
  /** 은하 약국 장난 약을 썼을 때 (열쇠 = 물건) · 재채기 */
  pharmUse: Record<'hpainfeel' | 'hcosband' | 'hcoldget' | 'hplaykit', string[]>; sneeze: string[];
}

const ko: T246 = {
  ywQA: [
    ['천국의 지붕 2층은 어떻게 가는 거야?', '1층에서 500년간 천국의 생활을 배우세요. 501년째가 되면 부모천사에게서 독립하고 2층에 거주하게 돼요. 하지만 3층부터는요. 선업이 높지 않으면 갈 수 없어요.'],
    ['선업은 어떻게 올리는데?', '선업은 현실에서만 올리실 수 있어요. 사람들을 구원하고 회개하게 하셔야 돼요. 근데 다시 현실에 가지 않을 거잖아요. 그냥 1~2층에서 사시면 돼요.'],
    ['고층에 살면 재밌어?', "아니요. 그냥 '내가 7층 사는 사람이야.' 이렇게 말하고 다니면 거주민들의 존경은 받을 수 있지요. 과시하는 거예요."],
  ],
  yunaeQA: [
    ['나도 천사가 될 수 있어?', '구원자가 돼라.'],
    ['어떻게 하면 되는데?', '지옥을 정벌하면 되지 않을까? 나는 그렇게 생각해. 인류를 구원해 봤자 악마들이 있으면 소용이 없어. 지옥의 주인과 타천사와 악마들을 제거하면 모두가 선해질 거야.'],
    ['너의 지옥 방문은 안전한 거니?', '발설하면 널 베고 지옥에 보내겠다.'],
  ],
  askEnd: '그만 물을게',
  yunaeAsk: '물어볼 게 있어',
  passFloorQ: '{n}층에 가고 싶어요',
  passFloor2: '2층은 1층에서 500년을 지낸 영혼이 부모천사에게서 독립해 사는 층이에요. 선업이 {g}을 넘으면 기다리지 않고 바로 올라갈 수도 있어요 — 아래 세상 돈으로 백만 달러쯤 기부한 정도예요. 지금 당신의 선업은 {mine}이에요.',
  passFloorN: '{n}층은 선업 {g} 이상인 분들의 층이에요. 지금 당신의 선업은 {mine}. 선업은 현실에서만 쌓여요. 천국에서는 아무리 기다려도 올라가지 않아요.',
  passFloor11: '다시 태어나셔서 구원자가 되셔야 돼요.',
  passSavior: ['구원자가 어떻게 되나요?', '인류사에 역사적인 인물이 되세요. 여러 나라와 민족을 아우르는 영향력을 만드셔야 합니다. 그러면 죽어서 천국에 거주하는 중에도 선업이 쌓여요. 물론 당신에겐 가망이 없어 보여요. 왜 천국에 왔는지도 모르겠네요. 나가주실래요?'],
  passFloor12: "12층은 환생을 준비하는 거주민들의 공간입니다. 환생 준비자들의 가족도 일시적으로 같이 거주가 가능해요. 근데 당신이 환생을 선택하면 '회유나 준비 기간 없이 즉시 환생.' 이라고 적혀 있어요. 바로 환생 로비로 가시게 돼요. 천국에선 당신을 지상으로 내보내고 싶어 해요. 빨리 현실로 나가주시겠어요? 지옥에 가시는 것도 좋아요.",
  passBye: '알겠어요',
  buldaQ: {
    live: ['여기서 살 수 있나요?', '모든 인연을 지워. 모든 선업과 악업도 지워서 0으로 맞춰라.'],
    inyeon: ['인연이란 뭔가요.', '태아가 아무런 죄를 짓지 않았어도 부모가 아이를 죽이면서 생성되는 서로 얽매인 실. 인연이란 그런 거지.'],
    erase: ['인연을 어떻게 지울 수 있나요?', '환생하면 결국 인연업보와 생이 얽히게 된다. 인연을 만나라. 그리고 업을 청산하라.'],
    miss: ['보고 싶은 사람이 있어요.', '사람이 맞아?'],
    read: ['마음을 읽나요?', ['너무 깊은 집착이니 청산할 수 없는 상태다.', '보고 싶다고? 그런 마음이 소중하다면 가까이 있는 사람에게 더 잘해라. 만날 수 없는 이들을 그리워하느라 시간 낭비하지 마라.', '가까이 있는 사람조차 만나기 힘들다.']],
  },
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
  featherSoon: '서비스 결제 준비 중입니다. 당장 이용을 원하시면 아래 이메일로 연락 주세요.',
};

const th: T246 = {
  ywQA: [
    ['ชั้นสองของตึกหลังคาสวรรค์ไปยังไง', 'เรียนรู้ชีวิตบนสวรรค์ที่ชั้นหนึ่งห้าร้อยปีค่ะ ปีที่ห้าร้อยเอ็ดจะแยกจากเทวดาผู้ปกครองไปอยู่ชั้นสอง แต่ตั้งแต่ชั้นสามขึ้นไป ถ้าความดีไม่สูงก็ไปไม่ได้ค่ะ'],
    ['แล้วความดีเพิ่มยังไง', 'สะสมความดีเพิ่มได้เฉพาะในโลกจริงค่ะ ต้องช่วยให้ผู้คนรอดและกลับใจ แต่คุณคงไม่กลับไปโลกจริงอีกแล้วใช่ไหมคะ อยู่แค่ชั้นหนึ่งกับชั้นสองก็พอค่ะ'],
    ['อยู่ชั้นสูงสนุกไหม', "ไม่ค่ะ แค่เดินบอกคนอื่นว่า 'ฉันอยู่ชั้นเจ็ดนะ' ก็ได้รับความเคารพจากผู้อยู่อาศัย เอาไว้อวดน่ะค่ะ"],
  ],
  yunaeQA: [
    ['ฉันเป็นเทวดาได้ไหม', 'จงเป็นผู้ไถ่'],
    ['ต้องทำยังไง', 'ลองปราบนรกให้ได้ก็น่าจะพอนะ ฉันคิดอย่างนั้น ต่อให้ไถ่มนุษย์ทั้งโลก ถ้ายังมีปีศาจก็ไร้ความหมาย กำจัดเจ้าแห่งนรก เทวดาตกสวรรค์ และปีศาจเสีย ทุกคนก็จะดีขึ้นเอง'],
    ['การไปนรกของเธอปลอดภัยหรือเปล่า', 'ถ้าเอาไปพูด ฉันจะฟันเธอแล้วส่งลงนรก'],
  ],
  askEnd: 'พอแค่นี้',
  yunaeAsk: 'มีเรื่องจะถาม',
  passFloorQ: 'อยากไปชั้น {n}',
  passFloor2: 'เมื่ออยู่ชั้นหนึ่งครบห้าร้อยปีแล้ว วิญญาณจะแยกจากเทวดาผู้ปกครองมาอยู่ชั้นสองค่ะ ถ้ามีความดีเกิน {g} ก็ขึ้นมาได้เลยโดยไม่ต้องรอ — เทียบได้กับการบริจาคราวหนึ่งล้านดอลลาร์ในโลกเบื้องล่าง ตอนนี้คุณมีความดี {mine} ค่ะ',
  passFloorN: 'ชั้น {n} เป็นชั้นของผู้ที่มีความดีตั้งแต่ {g} ขึ้นไปค่ะ ตอนนี้คุณมีความดี {mine} สะสมความดีได้เฉพาะในโลกจริง อยู่บนสวรรค์ต่อให้รอนานแค่ไหนก็ไม่เพิ่มค่ะ',
  passFloor11: 'ต้องเกิดใหม่แล้วเป็นผู้ไถ่ค่ะ',
  passSavior: ['จะเป็นผู้ไถ่ได้ยังไง', 'คุณต้องเป็นบุคคลสำคัญในประวัติศาสตร์มนุษยชาติ มีอิทธิพลต่อผู้คนหลายชาติหลายชนเผ่าค่ะ แบบนั้นแม้ตายมาอยู่บนสวรรค์แล้วก็ยังสะสมความดีได้ แต่ดูท่าคุณคงไม่มีหวังนะคะ ฉันยังไม่รู้เลยว่าคุณขึ้นสวรรค์มาได้ยังไง ช่วยออกไปได้ไหมคะ'],
  passFloor12: "ชั้นสิบสองเป็นที่ของผู้อยู่อาศัยที่เตรียมเกิดใหม่ ครอบครัวของผู้เตรียมเกิดใหม่พักชั่วคราวได้ แต่ถ้าคุณเลือกเกิดใหม่ ในเอกสารเขียนว่า 'เกิดใหม่ทันทีโดยไม่มีการเกลี้ยกล่อมหรือช่วงเตรียมตัว' คุณจะไปล็อบบี้เกิดใหม่ทันที สวรรค์อยากส่งคุณลงไปข้างล่าง ช่วยรีบออกไปโลกจริงได้ไหมคะ ไปนรกก็ดีนะคะ",
  passBye: 'เข้าใจแล้ว',
  buldaQ: {
    live: ['อยู่ที่นี่ได้ไหม', 'ลบสายสัมพันธ์ทั้งหมด ลบทั้งความดีและความชั่วให้เหลือศูนย์'],
    inyeon: ['กรรมสัมพันธ์คืออะไร', 'เมื่อพ่อแม่ฆ่าลูกในครรภ์ ทั้งที่เด็กยังไม่ได้ทำผิดอะไรเลย ก็เกิดเส้นด้ายที่ผูกพวกเขาไว้ด้วยกัน กรรมสัมพันธ์ก็เป็นอย่างนั้น'],
    erase: ['จะลบกรรมสัมพันธ์ได้ยังไง', 'เมื่อเกิดใหม่ ชีวิตก็จะพัวพันกับสายสัมพันธ์และผลกรรมอยู่ดี จงไปพบผู้ที่ผูกพันกัน แล้วชำระกรรมให้หมด'],
    miss: ['มีคนที่อยากเจอ', 'เป็นคนแน่หรือ'],
    read: ['อ่านใจได้หรือ', ['เป็นความยึดติดที่ลึกเกินไป ชำระไม่ได้แล้ว', 'อยากเจอหรือ ถ้าใจแบบนั้นมีค่า ก็ดีกับคนที่อยู่ใกล้ให้มากขึ้น อย่าเสียเวลาคิดถึงคนที่พบไม่ได้', 'แม้คนที่อยู่ใกล้ ก็ยังพบกันยาก']],
  },
  buldaRapWind: ['…อีกเพลง? ได้ เพลงนี้เก็บไว้นานแล้ว', 'ใจผูกดอกไม้ ก็กลัววันมันร่วง\nใจผูกดวงจันทร์ เมฆยังน่าชังทั้งปวง\nหยุดอยู่กับรัก ลาจากก็ผูกมัด\nหยุดอยู่กับชัง ศัตรูก็กอดรัด', 'อยู่ฝ่ายสวรรค์ ก็กลัวนรกตลอด\nอยู่ฝ่ายสัจธรรม ต้องรบกับคำหลอก\nอย่าเป็นของใคร อย่างที่ลมเป็น\nผ่านทั้งโลกไป ไม่เก็บใส่ตัวเลย'],
  buldaNoMore: 'การแสดงฟรีมีแค่นี้',
  trainOnGymSoul: 'กำลังออกกำลัง · {m} นาที · ค่าประสบการณ์วิญญาณ +{e}', trainDoneSoul: 'เช็ดเหงื่อ แม้ไม่มีร่าง วิญญาณก็จำได้ — ค่าประสบการณ์วิญญาณ +{e}',
  pharmUse: {
    hpainfeel: ['ตุบ ๆ …อ้อ นี่แหละความเจ็บ ไม่ได้รู้สึกนานจนแทบดีใจ', 'ฟันกรามปวดตุบ ๆ ตอนยังมีชีวิตเรื่องนี้เป็นเรื่องปกติ', 'เข่าปวดเหมือนวันฝนตก รสชาติของโลกเก่าบนสวรรค์'],
    hcosband: ['พันผ้าพันแผลที่หน้าผากอย่างเท่ ไม่ได้เจ็บตรงไหน แค่ได้บรรยากาศคนเจ็บ', 'พันแขนเป็นชั้น ๆ ถ้ามีใครถาม บอกว่ากลับจากสงคราม', 'ปิดตาไว้ข้างหนึ่ง เดินลำบากก็ถือว่าสมจริง'],
    hcoldget: ['จมูกคัน ๆ เป็นหวัดบนสวรรค์ รู้สึกเหมือนยังมีชีวิตแปลก ๆ', 'คอเริ่มระคาย อยากดื่มชาอุ่น ๆ นั่นแหละจุดประสงค์ของยานี้', 'หนาวสะท้าน เป็นยาที่ทำให้อยากมุดผ้าห่ม'],
    hplaykit: ['ลองฟังเสียงหัวใจตัวเองด้วยหูฟังแพทย์ของเล่น มันยังทำทีเป็นเต้นอยู่', 'แปะสติกเกอร์รูปพลาสเตอร์ที่แก้ม ไม่ได้เจ็บตรงไหน แต่อารมณ์ดีขึ้นแล้ว', 'ปรอทของเล่นชี้ 37 องศา ชี้ 37 เสมอ เพราะเป็นของเล่น'],
  },
  sneeze: ['ฮัดชิ้ว!', 'ฮะ… ฮัดชิ้ว!', '(สูดจมูก)'],
  staffOf: 'พนักงาน{n}',
  sideDesk: ['เชิญใช้ช่องข้าง ๆ ค่ะ', 'ช่องนี้รับงานอื่นค่ะ เชิญช่องกลาง', 'ขออภัย ช่องนี้กำลังปิดยอดอยู่ค่ะ', 'ช่องกลางจะเป็นคนเรียกหมายเลขคิวค่ะ', 'ฉันรับแต่เอกสารค่ะ เชิญช่องข้าง ๆ'],
  sideDeskHell: ['ไปช่องข้าง ๆ ยังไม่ถึงคิวแก', 'ช่องนี้สำหรับวิญญาณชั้นอื่น ไปตรงกลาง', 'ไม่มีเอกสารก็อย่าทัก …ช่องกลาง', 'แถวอยู่ทางนั้น แซงคิวจะถูกบันทึก', 'วันนี้ก็ครบร้อยปีแล้วที่ช่องข้าอยู่ระหว่างปิดทำการ'],
  lobbyOffTitle: 'เจ้าหน้าที่ให้คำปรึกษา',
  hbankStaff: 'พนักงาน{n}',
  hbankHi: 'ยินดีต้อนรับสู่ธนาคารสวรรค์ค่ะ ต้องการเท่าไรคะ เราเติมเงินเข้าโทรศัพท์ให้ได้ตามที่ต้องการค่ะ',
  hbankRoom: 'ถอนเพิ่มได้อีก',
  hbankNote: 'บนสวรรค์เราไม่ถามยอดคงเหลือค่ะ แต่เติมให้ได้เท่าที่ช่องกระเป๋าเงินรับไหว',
  hbankTooMuch: ['ใช้เงินที่มีให้หมดก่อนค่ะ ถอนไปเยอะแล้วนะคะ', 'จะซื้อตึกหลังคาสวรรค์เลยหรือคะ', 'บอกให้ใช้ตามใจ ก็ใช้ไม่มีที่สิ้นสุดเลยนะคะ ถอนพอประมาณค่ะ'],
  featherSoon: 'กำลังเตรียมระบบชำระเงิน หากต้องการใช้ทันที โปรดติดต่ออีเมลด้านล่าง',
};

const en: T246 = {
  ywQA: [
    ['How do I get to the second floor of the Roof Building?', 'Spend five hundred years on the first floor learning heaven’s ways. In the five hundred and first year you leave your parent angel and live on the second floor. But from the third floor up — you can’t go unless your good karma is high.'],
    ['How do I earn more good karma?', 'Good karma only grows in the living world. You have to save people and bring them to repentance. But you’re not going back there, are you? Just live on the first or second floor.'],
    ['Is it fun living up high?', "No. You just walk around saying 'I live on the seventh floor,' and the residents respect you. It’s for showing off."],
  ],
  yunaeQA: [
    ['Can I become an angel too?', 'Become a savior.'],
    ['How do I do that?', 'Conquer hell, maybe? That’s what I think. Save all of humanity and it’s useless while demons remain. Remove the lord of hell, the fallen angels and the demons, and everyone will turn good.'],
    ['Are your visits to hell safe?', 'Speak of it and I’ll cut you down and send you to hell.'],
  ],
  askEnd: 'That’s all',
  yunaeAsk: 'I want to ask you something',
  passFloorQ: 'I want to go to floor {n}',
  passFloor2: 'The second floor is where souls live after five hundred years on the first, once they leave their parent angel. With good karma over {g} you could go up right away without waiting — about a million dollars donated in the world below. Your good karma right now is {mine}.',
  passFloorN: 'Floor {n} is for those with at least {g} good karma. You currently have {mine}. You can only earn good karma in the living world. No matter how long you wait in heaven, it won’t increase.',
  passFloor11: 'You would have to be reborn and become a savior.',
  passSavior: ['How does one become a savior?', 'Make your mark on human history. Your influence has to reach across nations and peoples. Then you’ll keep earning good karma even after death, while you’re living in heaven. Of course, I don’t see much hope for you. I’m not even sure how you got into heaven. Would you mind leaving?'],
  passFloor12: "The twelfth floor is for residents preparing for rebirth. Their families may stay with them for a while. But if you choose rebirth, it says here: 'Immediate rebirth — no persuasion, no preparation period.' You’d go straight to the rebirth lobby. Heaven would like to send you down. Would you hurry back to the living world? Hell would be fine too.",
  passBye: 'I see',
  buldaQ: {
    live: ['Can I live here?', 'Erase every bond. Wipe out all your good karma and Evil, too. Bring them both down to zero.'],
    inyeon: ['What is a bond?', 'When parents kill their unborn child, innocent as it is, a thread forms that binds them to one another. That’s what a bond is.'],
    erase: ['How can I erase a bond?', 'Once you’re reborn, your life will be tangled up in old ties and karmic debts again. Find the ones you’re bound to. Then settle those debts.'],
    miss: ['There’s someone I want to see.', 'Are you sure it’s a person?'],
    read: ['Can you read minds?', ['An attachment too deep. It can’t be settled.', 'You want to see them? If that feeling is precious, be kinder to the people near you. Don’t waste your time longing for those you can’t meet.', 'Even the people near you are hard enough to meet.']],
  },
  buldaRapWind: ['…One more? Fine. I’ve been saving this one.', 'Set your heart on a flower, you dread the day it falls\nSet your heart on the moon, even clouds start to gall\nLinger in love and the parting ties you down\nLinger in hate and your enemy holds you close', 'Belong to heaven and you live in fear of hell\nBelong to the truth and you fight every lie they tell\nBelong to nothing, the way the wind goes\nCrossing the whole world, keeping none of it close'],
  buldaNoMore: 'The free show ends here.',
  trainOnGymSoul: 'Working out · {m} min · Soul EXP +{e}', trainDoneSoul: 'You wipe off the sweat. No body, but the soul remembers — Soul EXP +{e}',
  pharmUse: {
    hpainfeel: ['Throb. …Ah, so this was pain. It’s been so long it’s almost welcome.', 'A molar starts to ache. Back when you were alive, this was every day.', 'Your knee aches like a rainy day. A taste of the old world, in heaven.'],
    hcosband: ['You wrap a bandage around your forehead with flair. Nothing is hurt. Only the mood.', 'You wind bandages up your arm. If anyone asks, you just got back from a war.', 'You cover one eye. Even the trouble you have walking adds to the realism.'],
    hcoldget: ['Your nose tickles. A cold in heaven — oddly, it feels like being alive.', 'Your throat turns scratchy. You want warm tea now. That’s the point of the pill.', 'A shiver runs through you. A pill that makes you want to crawl under a blanket.'],
    hplaykit: ['You listen to your heart with a toy stethoscope. It still pretends to beat.', 'You put a bandage sticker on your cheek. Nothing hurt, but somehow you feel better.', 'The toy thermometer reads 37°. It always reads 37°. It’s a toy.'],
  },
  sneeze: ['Achoo!', 'Ah… achoo!', '(sniffle)'],
  staffOf: '{n} staff',
  sideDesk: ['Please use the next counter.', 'This desk handles something else. Center counter, please.', 'Sorry, this counter is closing out right now.', 'Numbers are called at the center counter.', 'I only take paperwork. Next counter, please.'],
  sideDeskHell: ['Next counter. It isn’t your turn here.', 'This desk is for souls from other floors. Center.', 'No papers, no talking. …Center counter.', 'The line’s over there. Cutting in line goes on your record.', 'As of today, I’ve been closing this counter for a hundred years.'],
  lobbyOffTitle: 'Counselor',
  hbankStaff: '{n} staff',
  hbankHi: 'Welcome to the Bank of Heaven. How much do you need? We’ll top up your phone with as much as you like.',
  hbankRoom: 'Still withdrawable',
  hbankNote: 'We never ask your balance in heaven. We only top up as much as your wallet can hold.',
  hbankTooMuch: ['Spend what you have first. You’ve already withdrawn plenty.', 'Planning to buy the Roof Building of Heaven?', 'Told to spend freely, and there’s no end to it. Withdraw in moderation.'],
  featherSoon: 'We’re setting up payments for this service. If you’d like to use it right away, please contact us at the email address below.',
};

export const X246: Record<Lang, T246> = { ko, th, en };
