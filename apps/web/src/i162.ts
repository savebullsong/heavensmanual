/**
 * 162차 파리 사람들 — 개선문 곁의 이산로지와 세 아내(172차) · 거리 동쪽 끝의 승려 · 불탄 거리를 지키는 여기사 · 복면 쓴 사람들 ·
 * 생방송을 준비하는 기자 · 초상화 화가 · 그랑팔레 앞 촬영 · 깨진 진열창 앞의 가게 주인 · 건물에 걸린 여행 광고 천
 */
import type { Lang } from './i18n.ts';
import { X167 } from './i167.ts';

export type FrRole = 'knight' | 'rioter' | 'isan' | 'lady' | 'monk' | 'reporter' | 'cameraman' | 'painter' | 'sitter' | 'model' | 'photog' | 'owner' | 'cop'; // 167차 cop = 봉쇄선의 진압 경찰

/** 172차 아내들의 한 마디: [말하는 아내 0 · 1 · 2, 듣는 이(아내 번호 · h = 남편), 말] */
export type X162Line = [number, number | 'h', string];

export interface T162 {
  name: Record<FrRole, string>;
  sub: Record<Exclude<FrRole, 'owner'>, string>;
  look: Record<FrRole, string>;
  /** 말을 걸었을 때 (여기사는 말 대신 몸짓 한 줄) */
  knightTalk: string;
  isan: string[];
  /** 172차: 이산로지의 아내가 나에게 (말을 걸었을 때) */
  lady: string[];
  /** 172차: 세 아내가 서로 · 남편(h)에게 하는 짧은 이야기 토막 */
  wives: X162Line[][];
  monk: string[];
  /** 프랑스 국적이 아닌 사람이 다가오면 */
  rude: string[];
  /** 프랑스 사람에게는 인터뷰를 청한다 */
  ask: string[];
  cam: string[];
  painter: string[];
  sitter: string[];
  model: string[];
  photog: string[];
  owner: string[];
  /** 뛰어다니며 외치는 말 (프랑스 말 그대로) */
  shout: string[];
  shove: string[];
}

const NAME_KO: Record<FrRole, string> = { cop: X167.ko.copName, knight: '여기사', rioter: '복면 쓴 사람', isan: '이산로지', lady: '부인', monk: '승려', reporter: '방송 기자', cameraman: '촬영 기자', painter: '초상화 화가', sitter: '초상화 손님', model: '모델', photog: '사진가', owner: '가게 주인' };
const NAME_TH: Record<FrRole, string> = { cop: X167.th.copName, knight: 'อัศวินหญิง', rioter: 'คนสวมผ้าปิดหน้า', isan: 'อีซานโรจี', lady: 'คุณนาย', monk: 'พระ', reporter: 'นักข่าวโทรทัศน์', cameraman: 'ช่างกล้อง', painter: 'จิตรกรวาดภาพเหมือน', sitter: 'ลูกค้าภาพเหมือน', model: 'นางแบบ', photog: 'ช่างภาพ', owner: 'เจ้าของร้าน' };
const NAME_EN: Record<FrRole, string> = { cop: X167.en.copName, knight: 'Lady knight', rioter: 'Masked figure', isan: 'Isanroji', lady: 'Madame', monk: 'Monk', reporter: 'TV reporter', cameraman: 'Camera operator', painter: 'Portrait painter', sitter: 'Sitter', model: 'Model', photog: 'Photographer', owner: 'Shop owner' };

const SHOUT = ['Allez, allez !', 'Par ici !', 'Vite, vite !', 'Ça brûle !', 'On bouge !'];

export const X162: Record<Lang, T162> = {
  ko: {
    name: NAME_KO,
    sub: { cop: X167.ko.copSub, knight: '불탄 거리를 지키는 판금 갑옷', rioter: '불탄 거리를 뛰어다닌다', isan: '개선문 곁의 노신사', lady: '이산로지의 아내', monk: '붉은 가사의 순례자', reporter: '생방송 준비 중', cameraman: '생방송 준비 중', painter: '거리의 이젤', sitter: '그려지는 중', model: '그랑팔레 앞 촬영', photog: '그랑팔레 앞 촬영' },
    look: {
      cop: X167.ko.copLook,
      knight: '판금 갑옷에 그을음이 앉았다. 손에 든 것은 곧은 양날 검. 투구 틈으로 숨소리만 새어 나온다.',
      rioter: '검은 천으로 코와 입을 가렸다. 눈만 바쁘게 움직인다.',
      isan: '갈색 정장에 검은 조끼. 길게 기른 은발을 뒤로 넘겼다. 웃을 때마다 눈가 주름이 깊어진다.',
      lady: '이산로지의 아내. 남편이 말할 때마다 다른 두 아내와 눈짓을 주고받는다.',
      monk: '붉은 가사에 노란 속옷. 머리를 깨끗이 밀었다. 손에 쥔 염주가 천천히 돈다.',
      reporter: '마이크를 쥐고 원고를 중얼거린다. 등 뒤로 연기가 잘 보이는 자리를 골랐다.',
      cameraman: '어깨에 얹은 카메라가 무거워 보인다. 렌즈 덮개를 몇 번이나 열었다 닫는다.',
      painter: '물감 묻은 손가락. 이젤 위엔 반쯤 그린 얼굴이 있다.',
      sitter: '꼼짝 않고 앉아 있다. 눈동자만 이젤 쪽을 힐끔거린다.',
      model: '검은 옷에 크림색 코트. 셔터 소리마다 각도를 조금씩 바꾼다.',
      photog: '한쪽 무릎을 굽히고 렌즈를 올려 찍는다.',
      owner: '깨진 진열창 앞에 쪼그려 앉아 있다. 손에 쥔 열쇠 꾸러미가 소리 없이 흔들린다.',
    },
    knightTalk: '투구가 잠깐 당신 쪽으로 돈다. 아무 말도 하지 않는다.',
    isan: [
      '모두는 자유를 찾아 이곳에 왔어요.',
      '그들이 살던 곳은 자유가 없고 독재가 있었어요. 그러나 이곳에는 자유가 있나요? 그동안 너무 큰 번영이 있었어요.',
      '그들은 이제 이곳을 부술 자유가 있어요. (혼자 웃음)',
      '그들은 가난했지만 이곳에서도 가난한 건 부당해요.',
      '그들의 시스템은 실패했지만 여기서도 실패할까요? 실패는 정치의 문제예요. 우리가 성공했나요? 성공했기에 불타고 있어요.',
      '우리는 자유가 너무 넘쳐나요. 때로는 복종이 필요할 수도 있어요.',
      '어떻게든 될 거야.',
    ],
    lady: ["남편 이야기는 늘 웃음으로 끝나요. 끝까지 들어 본 사람은 없지만요.", "저희는 듣는 쪽이에요. 대답은 남편이 혼자 다 하니까.", "불이 꺼지면 다들 잊을 거예요. 남편만 빼고요. 내일도 여기 서서 오늘 이야기를 하겠죠.", "아내가 셋이라 놀랐어요? 이 거리엔 그보다 놀랄 일이 많아요.", "오늘도 해가 질 때까지 여기 있을 거예요. 저희 넷 다."],
    wives: [
      [[1, 0, "언니, 저 연기 좀 봐요. 오늘은 바람까지 자유롭네요."], [0, 1, "바람은 원래 자유로웠어. 사람이 그걸 부러워하기 시작했을 뿐이지."]],
      [[2, "h", "여보, 자유가 넘친다면서 왜 우리한테는 한 번도 복종하라고 안 해요?"], [0, 2, "묻지 마. 대답이 해 질 때까지 길어져."]],
      [[0, "h", "당신 말대로라면, 우리는 너무 잘살아서 불타는 거예요?"], [1, 0, "잘사는 집이 잘 타요. 마른 장작이 많으니까."]],
      [[1, 2, "고향에선 창문을 꼭 닫고 살았지."], [2, 1, "여기서도 닫아요. 이유만 바뀌었죠. 그땐 엿듣는 귀가 무서웠고, 지금은 연기가 무섭고."]],
      [[2, 0, "언니는 여기 온 걸 후회해요?"], [0, 2, "후회는 국경에 두고 왔어. 짐이 너무 무거웠거든."]],
      [[0, 1, "저기 불탄 차, 어제까진 누가 아끼던 차였을 거야."], [1, 0, "오늘은 누가 미워하던 차고요. 차는 그대로인데 이름만 바뀌었네."]],
      [[1, "h", "여보, '어떻게든 될 거야'는 이제 그만해요. 그 말로 여기까지 왔잖아요."], [2, 1, "그러니까 맞는 말이죠. 여기까지 왔으니까."]],
      [[2, 0, "가난한 사람이 부자 나라에 오면 덜 가난해져요?"], [0, 2, "아니. 가난이 더 잘 보이게 되지. 불빛이 밝으니까."]],
      [[0, "h", "당신 웃음소리가 오늘따라 커요. 사람들이 쳐다봐요."], [1, 0, "괜찮아요, 언니. 오늘은 다들 불 구경하느라 바빠요."]],
      [[1, 2, "자유를 찾아왔다는 사람들이 왜 다 같은 말만 외칠까."], [2, 1, "혼자 외치면 무섭잖아요. 같이 외치면 그게 자유 같고."]],
      [[2, "h", "여보, 성공해서 불탄다면 우리 집은 언제 타요?"], [0, 2, "걱정 마. 우리는 아직 그만큼 성공하지 못했어."]],
      [[0, 1, "정치가 실패라면, 우리 셋이 한 지붕 밑에 사는 건 뭐라고 불러야 할까."], [1, 0, "외교요."], [2, 1, "(쿡쿡 웃는다) 조약은 매일 다시 쓰고요."]],
    ],
    monk: [
      '신념이 강한 자들은 다른 사람의 신념을 허락하지 않습니다.',
      '그 신념으로만 이루어진 세상이 있어요.',
      '한 가지 신념만 지배하던 세상은 저항을 맞습니다. 부작용이 생깁니다.',
      '그곳을 떠난 사람은 다시 한 가지 신념이 지배하는 세상을 상상해봅니다. 고향으로 다시 돌아가고 싶지는 않습니다.',
      '신념이 다른 신념의 파괴라면 그것이 공존하는 방법이 있습니까?',
    ],
    rude: ['비켜요, 비켜! 곧 생방송이에요.', '관광은 저쪽에서 하세요. 여긴 방송 자리예요.', '카메라 앞에 서지 마요. 지금 연결 들어간다고요!', '(손을 내젓는다) 지금은 안 돼요. 저리 가요.'],
    ask: ['아, 이 나라 분이세요? 한 말씀만요. 이 거리를 보면 어떤 생각이 드세요?', '잠깐 인터뷰 괜찮으세요? 얼굴은 안 나가게 할게요.'],
    cam: ['연기가 렌즈에 붙어. 또 닦아야겠네.', '셋, 둘… 아니, 아직이래.'],
    painter: ['앉아 보세요. 십 분이면 돼요. 이런 날은 얼굴이 더 정직하게 나와요.', '연기 때문에 다들 눈을 찡그려요. 그래도 저는 웃는 얼굴로 그려 드리죠.', '이 길에서 사십 년을 그렸어요. 바뀐 건 손님 얼굴뿐이에요.', '오늘은 붓보다 숯이 잘 맞네요. 거리가 온통 숯빛이라.'],
    sitter: ['움직이면 안 된대요. 말도 하지 말래요.', '(입술만 달싹인다) 끝나면 얘기해요.'],
    model: ['촬영 중이에요. 끝나고요.', '불빛이 오늘은 공짜 조명이래요.'],
    photog: ['턱 조금만 내려요. 그렇지. 연기는 뒤로 두고.', '좋아, 그대로! 한 장 더.', '빛이 이상하게 좋아. 다 타고 있어서 그런가.'],
    owner: ['셔터를 세 번 갈았어요. 올해만요.', '아버지 때부터 이 자리였어요. 유리는 다시 끼우면 되는데….', '불 끄러 온 사람보다 사진 찍으러 온 사람이 더 많았어요.', '내일도 문은 열 거예요. 닫으면 정말 끝난 것 같아서.'],
    shout: SHOUT,
    shove: ['Dégage ! (꺼져!)', 'Casse-toi ! (저리 가!)'],
  },
  th: {
    name: NAME_TH,
    sub: { cop: X167.th.copSub, knight: 'เกราะเหล็กผู้เฝ้าถนนที่ไหม้เกรียม', rioter: 'วิ่งไปมาบนถนนที่ไหม้เกรียม', isan: 'สุภาพบุรุษชราข้างประตูชัย', lady: 'ภรรยาของอีซานโรจี', monk: 'ผู้จาริกในจีวรแดง', reporter: 'เตรียมออกอากาศสด', cameraman: 'เตรียมออกอากาศสด', painter: 'ขาตั้งภาพริมถนน', sitter: 'กำลังถูกวาด', model: 'ถ่ายแบบหน้ากร็องปาเล', photog: 'ถ่ายแบบหน้ากร็องปาเล' },
    look: {
      cop: X167.th.copLook,
      knight: 'เขม่าเกาะเต็มเกราะเหล็ก ในมือคือดาบตรงสองคม มีเพียงเสียงหายใจลอดออกมาจากช่องหมวกเกราะ',
      rioter: 'ผ้าดำปิดจมูกและปาก มีแค่ดวงตาที่กลอกไปมาอย่างรวดเร็ว',
      isan: 'สูทสีน้ำตาลทับเสื้อกั๊กสีดำ ผมสีเงินยาวหวีเสยไปข้างหลัง ทุกครั้งที่หัวเราะ รอยตีนกาก็ลึกขึ้น',
      lady: 'ภรรยาของอีซานโรจี ทุกครั้งที่สามีพูด เธอสบตากับภรรยาอีกสองคน',
      monk: 'จีวรสีแดงเลือดหมูทับเสื้อสีเหลือง ศีรษะโกนเกลี้ยง ลูกประคำในมือหมุนช้าๆ',
      reporter: 'กำไมค์ไว้ พึมพำบทพูด เลือกจุดที่เห็นควันชัดที่สุดข้างหลัง',
      cameraman: 'กล้องบนบ่าดูหนัก เขาเปิดปิดฝาเลนส์อยู่หลายครั้ง',
      painter: 'นิ้วเปื้อนสี บนขาตั้งมีใบหน้าที่วาดไว้ครึ่งหนึ่ง',
      sitter: 'นั่งนิ่งไม่ขยับ มีแค่ลูกตาที่เหลือบมองขาตั้งภาพ',
      model: 'ชุดดำ เสื้อโค้ตสีครีม เปลี่ยนมุมเล็กน้อยทุกครั้งที่ชัตเตอร์ดัง',
      photog: 'ย่อเข่าข้างหนึ่ง ถ่ายเงยขึ้น',
      owner: 'นั่งยองๆ หน้ากระจกโชว์ที่แตก พวงกุญแจในมือแกว่งอย่างเงียบงัน',
    },
    knightTalk: 'หมวกเกราะหันมาทางคุณครู่หนึ่ง เธอไม่พูดอะไรเลย',
    isan: [
      'ทุกคนมาที่นี่เพื่อตามหาเสรีภาพ',
      'ที่ที่พวกเขาเคยอยู่ไม่มีเสรีภาพ มีแต่เผด็จการ แต่ที่นี่มีเสรีภาพจริงหรือ ที่ผ่านมาเรามั่งคั่งมากเกินไป',
      'ตอนนี้พวกเขามีเสรีภาพที่จะทำลายที่นี่แล้ว (หัวเราะอยู่คนเดียว)',
      'พวกเขาเคยยากจน แต่การที่ยังจนอยู่ที่นี่ก็ไม่ยุติธรรม',
      'ระบบของพวกเขาล้มเหลว แล้วที่นี่จะล้มเหลวด้วยไหม ความล้มเหลวเป็นเรื่องของการเมือง เราประสบความสำเร็จหรือ เพราะสำเร็จนี่แหละถึงได้ลุกเป็นไฟ',
      'เรามีเสรีภาพล้นเหลือเกินไป บางครั้งอาจต้องการการเชื่อฟังบ้าง',
      'ยังไงก็คงไปรอด',
    ],
    lady: ["เรื่องของสามีจบด้วยเสียงหัวเราะเสมอ แต่ไม่เคยมีใครฟังจนจบหรอก", "พวกเราเป็นฝ่ายฟัง คำตอบน่ะ สามีตอบเองหมด", "พอไฟดับ ทุกคนก็จะลืม ยกเว้นสามีฉัน พรุ่งนี้เขาก็จะมายืนเล่าเรื่องวันนี้อีก", "ตกใจหรือที่เขามีภรรยาสามคน บนถนนเส้นนี้มีเรื่องน่าตกใจกว่านั้นเยอะ", "วันนี้ก็จะอยู่ตรงนี้จนตะวันตกดิน ทั้งสี่คนนั่นแหละ"],
    wives: [
      [[1, 0, "พี่ ดูควันนั่นสิ วันนี้แม้แต่ลมก็เป็นอิสระ"], [0, 1, "ลมเป็นอิสระมาแต่ไหนแต่ไรแล้ว แค่คนเพิ่งเริ่มอิจฉามันเท่านั้น"]],
      [[2, "h", "ที่รัก บอกว่าเสรีภาพล้นเหลือ แล้วทำไมไม่เคยสั่งให้พวกเราเชื่อฟังสักครั้ง"], [0, 2, "อย่าถามเลย คำตอบจะยาวไปจนตะวันตกดิน"]],
      [[0, "h", "ถ้าเป็นอย่างที่คุณว่า พวกเราลุกเป็นไฟเพราะอยู่ดีกินดีเกินไปหรือ"], [1, 0, "บ้านที่มั่งมีติดไฟง่าย ฟืนแห้งเยอะนี่"]],
      [[1, 2, "ที่บ้านเกิด เราปิดหน้าต่างแน่นตลอด"], [2, 1, "ที่นี่ก็ปิดเหมือนกันค่ะ แค่เหตุผลเปลี่ยนไป เมื่อก่อนกลัวคนแอบฟัง ตอนนี้กลัวควัน"]],
      [[2, 0, "พี่เสียใจไหมที่มาที่นี่"], [0, 2, "ความเสียใจพี่ทิ้งไว้ที่ชายแดนแล้ว มันหนักเกินจะแบกมา"]],
      [[0, 1, "รถที่ไหม้อยู่นั่น เมื่อวานคงเป็นรถที่ใครสักคนหวงมาก"], [1, 0, "วันนี้ก็เป็นรถที่ใครสักคนเกลียด รถคันเดิม แค่ชื่อเปลี่ยนไป"]],
      [[1, "h", "ที่รัก เลิกพูดว่า 'ยังไงก็คงไปรอด' ได้แล้ว เรามาถึงนี่ก็เพราะคำนั้น"], [2, 1, "ก็แปลว่ามันถูกไงคะ เรามาถึงนี่แล้ว"]],
      [[2, 0, "คนจนมาอยู่ประเทศรวย แล้วจะจนน้อยลงไหม"], [0, 2, "ไม่หรอก ความจนจะเห็นชัดขึ้นต่างหาก เพราะแสงไฟมันสว่าง"]],
      [[0, "h", "วันนี้คุณหัวเราะเสียงดังจริง คนหันมามองกันหมดแล้ว"], [1, 0, "ไม่เป็นไรหรอกพี่ วันนี้ทุกคนมัวแต่ดูไฟกันอยู่"]],
      [[1, 2, "คนที่บอกว่ามาตามหาเสรีภาพ ทำไมถึงตะโกนคำเดียวกันหมด"], [2, 1, "ตะโกนคนเดียวมันน่ากลัวนี่ ตะโกนด้วยกันถึงจะรู้สึกเหมือนเสรีภาพ"]],
      [[2, "h", "ที่รัก ถ้าสำเร็จแล้วต้องลุกเป็นไฟ บ้านเราจะไหม้เมื่อไหร่"], [0, 2, "ไม่ต้องห่วง เรายังไม่ได้สำเร็จขนาดนั้น"]],
      [[0, 1, "ถ้าการเมืองคือความล้มเหลว แล้วเราสามคนอยู่ใต้หลังคาเดียวกันนี่ จะเรียกว่าอะไรดี"], [1, 0, "การทูตไงคะ"], [2, 1, "(หัวเราะคิกคัก) แถมต้องเขียนสนธิสัญญาใหม่ทุกวันค่ะ"]],
    ],
    monk: [
      'ผู้ที่ยึดมั่นในความเชื่ออย่างแรงกล้า ย่อมไม่ยอมให้ผู้อื่นมีความเชื่อของตน',
      'มีโลกที่สร้างขึ้นจากความเชื่อนั้นเพียงอย่างเดียว',
      'โลกที่ถูกปกครองด้วยความเชื่อเพียงหนึ่งเดียวย่อมพบการต่อต้าน และผลข้างเคียงก็ตามมา',
      'ผู้ที่จากที่นั่นมา กลับจินตนาการถึงโลกที่ความเชื่อเดียวปกครองอีกครั้ง แต่ก็ไม่อยากกลับบ้านเกิด',
      'หากความเชื่อหนึ่งคือการทำลายอีกความเชื่อหนึ่ง จะมีหนทางให้อยู่ร่วมกันได้หรือ',
    ],
    rude: ['หลบไป หลบไป! จะออกอากาศสดแล้ว', 'ไปเที่ยวทางโน้นเถอะ ตรงนี้ที่ถ่ายทำ', 'อย่ายืนหน้ากล้อง! กำลังจะตัดเข้าสดแล้ว', '(โบกมือไล่) ไม่ใช่ตอนนี้ ไปให้พ้น'],
    ask: ['อ้าว คุณเป็นคนที่นี่หรือ ขอสักคำนะ มองถนนเส้นนี้แล้วรู้สึกยังไง', 'ขอสัมภาษณ์สักครู่ได้ไหม เราจะไม่ให้เห็นหน้า'],
    cam: ['ควันเกาะเลนส์อีกแล้ว ต้องเช็ดอีก', 'สาม สอง… ไม่ใช่ เขาว่ายังไม่ได้'],
    painter: ['นั่งสิ สิบนาทีก็เสร็จ วันแบบนี้ใบหน้าจะออกมาซื่อตรงกว่าเดิม', 'ควันทำให้ทุกคนหรี่ตา แต่ฉันจะวาดให้คุณยิ้มอยู่ดี', 'ฉันวาดบนถนนเส้นนี้มาสี่สิบปี ที่เปลี่ยนไปมีแค่หน้าลูกค้า', 'วันนี้ถ่านเข้ากว่าพู่กัน ทั้งถนนเป็นสีถ่านไปหมด'],
    sitter: ['เขาห้ามขยับ ห้ามพูดด้วย', '(ขยับแค่ริมฝีปาก) เสร็จแล้วค่อยคุยนะ'],
    model: ['กำลังถ่ายอยู่ ไว้ทีหลังนะ', 'เขาบอกว่าวันนี้ไฟเป็นแสงฟรี'],
    photog: ['ก้มคางลงนิดนึง นั่นแหละ ให้ควันอยู่ข้างหลัง', 'ดี นิ่งไว้! อีกรูป', 'แสงดีอย่างประหลาด คงเพราะอะไรๆ กำลังไหม้อยู่'],
    owner: ['เปลี่ยนประตูเหล็กม้วนไปสามรอบแล้ว แค่ปีนี้', 'ร้านอยู่ตรงนี้มาตั้งแต่สมัยพ่อ กระจกน่ะใส่ใหม่ได้ แต่…', 'คนที่มาถ่ายรูปมีมากกว่าคนมาดับไฟ', 'พรุ่งนี้ก็จะเปิดร้าน ถ้าปิด มันจะรู้สึกว่าจบจริงๆ'],
    shout: SHOUT,
    shove: ['Dégage ! (ไปให้พ้น!)', 'Casse-toi ! (ไปไกลๆ!)'],
  },
  en: {
    name: NAME_EN,
    sub: { cop: X167.en.copSub, knight: 'Plate armor guarding the burnt street', rioter: 'Running through the burnt street', isan: 'Old gentleman by the Arch', lady: "Isanroji's wife", monk: 'Pilgrim in a maroon robe', reporter: 'Prepping a live shot', cameraman: 'Prepping a live shot', painter: 'Easel on the avenue', sitter: 'Being drawn', model: 'Shoot at the Grand Palais', photog: 'Shoot at the Grand Palais' },
    look: {
      cop: X167.en.copLook,
      knight: 'Soot has settled on her plate armor. In her hand, a straight double-edged sword. Only the sound of breathing escapes through the slit in her helm.',
      rioter: 'Black cloth over nose and mouth. Only the eyes move, fast.',
      isan: 'A brown suit over a black waistcoat. Long silver hair swept back. The lines by his eyes deepen whenever he laughs.',
      lady: "One of Isanroji's wives. Each time he speaks, she trades a glance with the other two.",
      monk: 'A maroon robe over a saffron shirt. Head shaved clean. The beads in his hand turn slowly.',
      reporter: 'Gripping the mic, mouthing her script. She chose the spot where the smoke shows best behind her.',
      cameraman: 'The camera on his shoulder looks heavy. He keeps opening and closing the lens cap.',
      painter: 'Paint on the fingers. On the easel, a face half finished.',
      sitter: 'Sitting perfectly still. Only the eyes flick toward the easel.',
      model: 'Black clothes, a cream coat. With every shutter click she shifts her angle a little.',
      photog: 'Down on one knee, shooting upward.',
      owner: 'Crouched before the shattered window. The keys in his hand sway without a sound.',
    },
    knightTalk: 'Her helm turns toward you for a moment. She says nothing.',
    isan: [
      'Everyone came here looking for freedom.',
      "Where they lived, there was no freedom, only dictatorship. But is there freedom here? We've had too much prosperity for too long.",
      'Now they have the freedom to break this place. (laughs to himself)',
      'They were poor. Being poor here too is unjust.',
      "Their system failed — will it fail here as well? Failure is a matter of politics. Did we succeed? It's burning because we succeeded.",
      'We have more freedom than we know what to do with. Perhaps we need a little obedience sometimes.',
      "It'll work out, somehow.",
    ],
    lady: ["My husband's stories always end in a laugh. Nobody's ever heard one to the end, though.", "We do the listening. He does all the answering himself.", "When the fires go out, everyone will forget. Everyone but my husband. Tomorrow he'll stand here telling today's story.", "Surprised he has three wives? This street has stranger things than that.", "We'll be here until sundown again. All four of us."],
    wives: [
      [[1, 0, "Look at that smoke. Even the wind is free today."], [0, 1, "The wind was always free. People only just started envying it."]],
      [[2, "h", "Darling, you say freedom is overflowing, so why have you never once told us to obey?"], [0, 2, "Don't ask. The answer runs until sundown."]],
      [[0, "h", "By your logic, we're burning because we live too well?"], [1, 0, "Rich houses burn well. Plenty of dry wood."]],
      [[1, 2, "Back home we kept the windows shut."], [2, 1, "We keep them shut here too. Only the reason has changed. Back then we were afraid of eavesdroppers. Now it’s the smoke."]],
      [[2, 0, "Do you regret coming here?"], [0, 2, "I left my regrets at the border. They were too heavy to carry."]],
      [[0, 1, "That burnt car. Yesterday someone must have loved it."], [1, 0, "Today someone hated it. Same car. Only the name changed."]],
      [[1, "h", "Darling, enough with 'It'll work out, somehow.' That's how we ended up here."], [2, 1, "Which makes it true. We did end up here."]],
      [[2, 0, "If a poor person comes to a rich country, are they less poor?"], [0, 2, "No. The poverty just shows more. The lights are brighter."]],
      [[0, "h", "You're laughing loud today. People are staring."], [1, 0, "It's fine. Today everyone's busy watching the fire."]],
      [[1, 2, "Why do the people who came looking for freedom all shout the same words?"], [2, 1, "Shouting alone is frightening. Shouting together feels like freedom."]],
      [[2, "h", "Darling, if success makes things burn, when does our house go up?"], [0, 2, "Don't worry. We haven't succeeded that much yet."]],
      [[0, 1, "If politics is failure, what do we call the three of us under one roof?"], [1, 0, "Diplomacy."], [2, 1, "(giggles) And we rewrite the treaty every day."]],
    ],
    monk: [
      'Those with strong convictions do not permit the convictions of others.',
      'There’s a world built entirely on that one belief.',
      'A world ruled by a single conviction meets resistance. Side effects follow.',
      'One who left that place imagines, once again, a world ruled by a single conviction. Yet he does not wish to return home.',
      'If one conviction is the destruction of another, is there any way for them to coexist?',
    ],
    rude: ["Move, move! We're live any second.", "Sightseeing's that way. This spot is for the broadcast.", "Don't stand in front of the camera — we're going live!", '(waves you off) Not now. Go away.'],
    ask: ["Oh, you're from here? Just a word — what goes through your mind, looking at this street?", "Have a moment for an interview? We'll keep your face off camera."],
    cam: ["Smoke's sticking to the lens. Wiping it again.", 'Three, two… no, not yet, they say.'],
    painter: ['Have a seat. Ten minutes. On days like this, faces come out more honest.', "The smoke makes everyone squint. I'll still draw you smiling.", "Forty years I've painted on this street. Only the faces have changed.", 'Charcoal suits today better than the brush. The whole street is charcoal.'],
    sitter: ["I'm not supposed to move. Or talk.", '(barely moving the lips) Later, okay?'],
    model: ["We're shooting. After, please.", 'He says the fire is free lighting today.'],
    photog: ["Chin down a touch. That's it. Keep the smoke behind you.", 'Good, hold it! One more.', "The light's strangely good. Maybe because everything's burning."],
    owner: ["I've replaced the shutter three times. This year alone.", "It's been here since my father's time. Glass you can always put back…", 'More people came to take pictures than to put out the fire.', "I'll open tomorrow too. If I close, it'll feel truly over."],
    shout: SHOUT,
    shove: ['Dégage ! (Get lost!)', 'Casse-toi ! (Beat it!)'],
  },
};
