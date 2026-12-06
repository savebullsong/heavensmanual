// 124차 글: 천국 종교시설 천사 이름 · 영격 근무지 · 서울 파업 시위대 · 소이 카우보이 호객원 · 홍콩 경마 신문 아저씨들 · 특성 '의사'
// 다른 사전은 건드리지 않는다 (lobby123.ts 와 같은 꼴)
import type { Lang } from './i18n.ts';

export const X124: Record<Lang, {
  angel: { mosque: string; temple: string; church: string; gurdwara: string };
  workRow: string; jobless: string; hellWork: string;
  strikeName: string; strikeLook: string; strikeLines: string[]; strikeChants: string[]; strikeAll: string;
  cowboyLook: string; cowboyCalls: string[]; cowboyLines: string[];
  racingName: string; racingLook: string; racingLines: string[]; racingMutter: string[];
  sureHire: string; bossSolo: string; smsNoReply: string; smsBack: string;
}> = {
  ko: {
    angel: { mosque: '예배천사', temple: '법회천사', church: '예식천사', gurdwara: '기도천사' },
    workRow: '근무지', jobless: '무직', hellWork: '지옥',
    strikeName: '파업 노동자',
    strikeLook: '빨간 조끼에 머리띠를 질끈 동였다. 목이 다 쉬었다.',
    strikeLines: [
      '지나가는 시민 여러분, 저희는 정당한 임금을 원합니다.',
      '주주한테 줄 돈은 있는데 우리 월급 올려 줄 돈은 없답니다.',
      '회장님은 해외 출장 중이시래요. 늘 그렇듯이.',
      '서명 한 번만 해 주세요. 오래 안 걸려요.',
      '(목캔디를 깨문다) 오늘로 열이틀째예요.',
      '배당은 사상 최대, 임금은 삼 년째 동결. 이게 말이 됩니까?',
    ],
    strikeChants: ['임금 인상하라!', '주주환원 중단하라!', '회장은 퇴임하라!', '노동자도 사람이다!', '단결!'],
    strikeAll: '투쟁!',
    cowboyLook: '반짝이는 미니 원피스에 굽 높은 구두. 손에 해피아워 가격표를 들고 있다.',
    cowboyCalls: ['헬로, 핸섬! 들어와요!', '해피아워! 맥주 한 병 99바트!', '오빠, 잠깐만 앉았다 가요!', '안에 시원해요! 에어컨 빵빵!', '웰컴! 쇼 곧 시작해요!', '구경만 해도 돼요. 진짜로요.'],
    cowboyLines: ['우리 가게가 제일 시원해요. 맥주도 제일 차갑고요.', '해피아워 아홉 시까지예요. 지금 들어오면 이득!', '처음 왔어요? 소이 카우보이는 우리 가게부터예요.'],
    racingName: '경마 신문 아저씨',
    racingLook: '귀에 빨간 펜을 꽂았다. 접은 경마 신문 위에 동그라미가 가득하다.',
    racingLines: [
      '3번 말이 이긴다니까. 기수가 바뀌었어.',
      '오늘 밤은 해피밸리야. 수요일이잖아.',
      '(신문을 탁 접는다) 어제 놓친 게 2번이었어. 2번.',
      '젊은이, 말 볼 줄 알아? 다리를 봐야 돼, 다리를.',
      '사틴은 주말이고, 오늘은 해피밸리. 그것도 몰라?',
    ],
    racingMutter: ['3번… 아니야, 7번.', '배당이 왜 이래.', '이번엔 된다.', '(빨간 펜으로 동그라미를 친다)', '기수가 문제야, 기수가.'],
    sureHire: '바로 합격',
    smsNoReply: '답장할 수 없는 번호입니다.', smsBack: '대화 목록',
    bossSolo: '혼자서는 이 보스를 쓰러뜨릴 수 없다. 다른 영혼과 함께 쳐야 제대로 들어간다.',
  },
  th: {
    angel: { mosque: 'เทวดาละหมาด', temple: 'เทวดาฟังธรรม', church: 'เทวดาพิธีนมัสการ', gurdwara: 'เทวดาภาวนา' },
    workRow: 'ที่ทำงาน', jobless: 'ว่างงาน', hellWork: 'นรก',
    strikeName: 'คนงานที่นัดหยุดงาน',
    strikeLook: 'เสื้อกั๊กสีแดง คาดผ้าคาดหัวแน่น เสียงแหบหมดแล้ว',
    strikeLines: [
      'พี่น้องประชาชนที่ผ่านไปมา เราต้องการค่าแรงที่เป็นธรรม',
      'มีเงินจ่ายผู้ถือหุ้น แต่ไม่มีเงินขึ้นเงินเดือนให้เรา',
      'ท่านประธานไปต่างประเทศครับ เหมือนทุกครั้ง',
      'ช่วยลงชื่อหน่อยครับ ไม่นานหรอก',
      '(เคี้ยวลูกอมแก้เจ็บคอ) วันนี้วันที่สิบสองแล้ว',
      'ปันผลสูงสุดเป็นประวัติการณ์ ค่าแรงตรึงมาสามปี แบบนี้มันใช่เหรอ',
    ],
    strikeChants: ['ขึ้นค่าแรง!', 'หยุดจ่ายคืนผู้ถือหุ้น!', 'ประธานลาออกไป!', 'คนงานก็คือคน!', 'สามัคคี!'],
    strikeAll: 'สู้!',
    cowboyLook: 'มินิเดรสวิบวับกับรองเท้าส้นสูง ถือป้ายราคาแฮปปี้อาวร์',
    cowboyCalls: ['ฮัลโหล หล่อ! เข้ามาก่อน!', 'แฮปปี้อาวร์! เบียร์ขวดละ 99 บาท!', 'นั่งก่อนแป๊บเดียวค่ะ!', 'ข้างในเย็นนะ! แอร์ฉ่ำ!', 'เวลคัม! โชว์ใกล้เริ่มแล้ว!', 'ดูเฉยๆ ก็ได้ค่ะ จริงๆ'],
    cowboyLines: ['ร้านเราเย็นที่สุด เบียร์ก็เย็นที่สุด', 'แฮปปี้อาวร์ถึงสามทุ่มนะ เข้าตอนนี้คุ้ม!', 'มาครั้งแรกเหรอ ซอยคาวบอยต้องเริ่มที่ร้านเรา'],
    racingName: 'ลุงอ่านหนังสือพิมพ์ม้าแข่ง',
    racingLook: 'เหน็บปากกาแดงไว้ที่หู หนังสือพิมพ์ม้าแข่งที่พับไว้มีวงกลมเต็มไปหมด',
    racingLines: [
      'บอกแล้วว่าม้าเบอร์ 3 ชนะ เปลี่ยนจ๊อกกี้แล้ว',
      'คืนนี้แฮปปี้แวลลีย์ วันพุธไง',
      '(พับหนังสือพิมพ์ดังปึก) เมื่อวานพลาดเบอร์ 2 เบอร์ 2 เลยนะ',
      'ไอ้หนู ดูม้าเป็นไหม ต้องดูขา ขาน่ะ',
      'ซาถิ่นวันเสาร์อาทิตย์ วันนี้แฮปปี้แวลลีย์ ไม่รู้เหรอ',
    ],
    racingMutter: ['เบอร์ 3… ไม่สิ เบอร์ 7', 'ราคาจ่ายทำไมเป็นงี้', 'รอบนี้ได้แน่', '(วงกลมด้วยปากกาแดง)', 'จ๊อกกี้น่ะปัญหา จ๊อกกี้'],
    sureHire: 'รับทันที',
    smsNoReply: 'หมายเลขนี้ไม่รับข้อความตอบกลับ', smsBack: 'รายการแชต',
    bossSolo: 'ลำพังคนเดียวล้มบอสตัวนี้ไม่ได้ ต้องสู้พร้อมวิญญาณอื่นจึงจะเข้าเต็มแรง',
  },
  en: {
    angel: { mosque: 'Prayer angel', temple: 'Dharma angel', church: 'Service angel', gurdwara: 'Devotion angel' },
    workRow: 'Workplace', jobless: 'Unemployed', hellWork: 'Hell',
    strikeName: 'Striking worker',
    strikeLook: 'A red vest and a headband tied tight. Voice worn hoarse.',
    strikeLines: [
      'Citizens passing by — all we want is a fair wage.',
      'There is money for the shareholders, but none for our pay.',
      'The chairman is on a business trip abroad, apparently. As always.',
      'Just one signature, please. It only takes a second.',
      '(Crunches a throat lozenge) Today is day twelve.',
      'Record dividends, wages frozen three years running. Does that make sense?',
    ],
    strikeChants: ['Raise our wages!', 'Stop the shareholder payouts!', 'Chairman, step down!', 'Workers are people too!', 'Solidarity!'],
    strikeAll: 'Fight!',
    cowboyLook: 'A sparkly mini dress and high heels. A happy-hour price card in hand.',
    cowboyCalls: ['Hello, handsome! Come inside!', 'Happy hour! Beer 99 baht!', 'Sit down, just one minute!', 'Cold inside! Air-con!', 'Welcome! Show starts soon!', 'Just look, no problem. Really.'],
    cowboyLines: ['Our bar is the coolest. Coldest beer too.', 'Happy hour until nine. Come in now, good price!', 'First time? Soi Cowboy starts at our bar.'],
    racingName: 'Racing-paper uncle',
    racingLook: 'A red pen tucked behind the ear. The folded racing paper is covered in circles.',
    racingLines: [
      'Number 3 wins, I tell you. They changed the jockey.',
      "Tonight it's Happy Valley. It's Wednesday.",
      '(Slaps the paper shut) The one I missed yesterday was number 2. Number 2!',
      'Young one, can you read a horse? Watch the legs. The legs.',
      "Sha Tin is the weekend, tonight is Happy Valley. Didn't you know?",
    ],
    racingMutter: ['Number 3… no, 7.', 'What are these odds.', 'This time for sure.', '(Circles something in red pen)', "It's the jockey. Always the jockey."],
    sureHire: 'hired on the spot',
    smsNoReply: 'This number cannot receive replies.', smsBack: 'Conversations',
    bossSolo: 'You cannot bring this boss down alone. Your blows only land properly with other souls fighting beside you.',
  },
};

/** 천국 종교시설 앞 천사의 이름 (시설 종류로) — 모르는 곳이면 null */
export function faithAngel(rk: string | null | undefined, l: Lang): string | null {
  const a = X124[l].angel;
  return rk === 'mosque' || rk === 'hmosque' ? a.mosque : rk === 'temple' || rk === 'htemple' ? a.temple : rk === 'church' || rk === 'hchurch' ? a.church : rk === 'gurdwara' ? a.gurdwara : null;
}
