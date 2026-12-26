/** 318차 글: 두바이 — 의뢰 길 안내(다음에 갈 곳) · 모스크 사람들 · 종교시설에 온 사람들의 이름과 말 */
import type { Lang } from './i18n.ts';

export interface Folk318 { n: string; l: string[] }
export interface X318T {
  /** 길 안내: 간판 없는 사무실로 (넘겨받을 물건 · 넘길 물건) */ toPick: string; toHand: string;
  /** 같은 도시의 다른 구역으로 ({area}) */ toZone: string; toBoat: string; zoneToast: string; boatToast: string; boatHere: string;
  men: Folk318[]; women: Folk318[]; ustaza: Folk318; ustazaHi: string[]; keeper: Folk318;
  /** 남자가 여성 기도실로 · 여자가 남성 기도실로 들어섰다 */ wrongM: string[]; wrongF: string[]; helloF: string[]; helloM: string[];
  lookMan: string; lookWoman: string; /** 두바이 거리의 지역 사람 [남, 여] */ local: [string, string];
  church: Folk318[]; temple: Folk318[]; gurdwara: Folk318[];
}
export const X318: Record<Lang, X318T> = {
  ko: {
    toPick: '물건을 받으러 · 간판 없는 사무실', toHand: '챙긴 것을 넘기러 · 간판 없는 사무실', toZone: '{area} 쪽', toBoat: '수상택시 승강장 · {area}',
    zoneToast: '{area}에 있다. 이어진 길 쪽을 짚었다.', boatToast: '{area}에 있다. 걸어서는 못 간다. 수상택시 승강장을 짚었다.', boatHere: '의뢰 장소는 {area}. 여기 승강장에서 수상택시를 타면 된다.',
    men: [
      { n: '예배 온 택시 기사', l: ['미터기 끄고 왔어요. 여기 있는 동안은 아무도 나를 못 부르죠.', '하루에 열네 시간을 앉아 있어요. 엎드리면 허리가 먼저 고맙다고 합니다.', '차는 저 앞에 비상등 켜고 세웠어요. 다들 그래요.'] },
      { n: '현장에서 온 인부', l: ['저 탑 사십 층에서 내려왔어요. 올라갈 땐 승강기, 마음이 내려올 땐 여기.', '작업복 갈아입고 오느라 좀 늦었습니다. 시멘트 묻히고 엎드릴 순 없잖아요.', '고향에선 아들이 같은 시각에 옆 사람하고 줄을 서요. 그 생각하면서 섭니다.'] },
      { n: '은행 다니는 청년', l: ['회의 사이에 이십 분 비었습니다. 여기가 제일 조용해요.', '넥타이는 주머니에 넣었어요. 여기선 다 같은 줄이니까.', '승진 얘기는 안 했습니다. 고맙다는 말만 했어요. 진짜로요. 거의요.'] },
      { n: '은퇴한 진주잡이', l: ['유리 탑이 서기 전에는 여기가 다 물이고 모래였지. 나는 물 밑을 더 잘 알아.', '숨을 삼 분 참았어. 지금은 계단에서 숨이 차. 세월은 물보다 깊더군.', '진주는 못 찾는 날이 더 많았어. 그래도 매일 내려갔지. 여기 오는 것도 비슷해.'] },
      { n: '향신료 가게 주인', l: ['손에서 카다멈 냄새 나죠? 씻어도 안 빠져요. 옆 사람은 좋대요.', '손님이 값을 깎아 달래서 깎아 줬더니 여기서 또 만났네요. 서로 웃었어요.', '사프란은 저울로 팔고, 마음은 저울 없이 놓고 갑니다.'] },
      { n: '배달을 마친 청년', l: ['헬멧 자국 보이죠? 여기선 이마에 카펫 자국으로 바꿔 가요.', '마지막 배달이 이 옆집이었어요. 이건 그냥 가면 안 되는 거죠.', '문 앞에 신발이 백 켤레인데, 신기하게 제 것만 금방 찾아요. 제일 낡았거든요.'] },
      { n: '아버지를 모시고 온 아들', l: ['아버지가 무릎이 안 좋으셔서 의자를 갖다 드렸어요. 앉아서 하셔도 된대요.', '어릴 땐 제가 아버지 옷자락을 잡고 섰는데, 요즘은 아버지가 제 팔을 잡으세요.', '끝나면 카락 한 잔 사 드려야 해요. 사실 그게 목적이신 것 같아요.'] },
      { n: '여행 온 교사', l: ['우리 동네 모스크는 가게 이 층이에요. 이렇게 큰 데는 처음입니다.', '학생들한테 보여 주려고 바닥 무늬를 그려 갑니다. 사진 말고요. 그려야 보여요.', '말은 하나도 안 통하는데 언제 일어서고 언제 앉는지는 다 알겠어요. 신기하죠.'] },
    ],
    women: [
      { n: '밤 근무를 마친 간호사', l: ['퇴근길이에요. 병실에서 못 한 말을 여기 내려놓고 가요.', '밤새 뛰어다녔더니 앉아만 있어도 고맙네요.', '이쪽 방이 바람이 더 잘 들어요. 남자들은 모르는 비밀이에요.'] },
      { n: '초등학교 선생님', l: ['조용한 데가 여기뿐이라서요. 서른두 명이랑 하루를 보내면 이해하실 거예요.', '아이들이 자꾸 물어요. 왜 신발을 벗느냐고. 저는 집에 들어가는 거니까, 하고 말해요.', '창살 그림자 보세요. 시간마다 바닥에 다른 무늬가 져요.'] },
      { n: '아이 셋을 둔 어머니', l: ['막내는 카펫 무늬 세느라 바빠요. 덕분에 저도 오 분 벌었죠.', '셋을 씻기고 입히고 오면, 도착한 것만으로 반은 했다 싶어요.', '사탕 하나 드릴까요? 가방에 이것밖에 없네요. 애들 달래는 거예요.'] },
      { n: '여행 온 대학원생', l: ['입구에서 덧옷이랑 스카프를 빌려줬어요. 처음 온 사람도 어색하지 않게요.', '논문이 막혀서 왔는데, 논문 생각을 안 한 건 오늘 처음이에요.', '건물이 숨 쉬는 것 같지 않아요? 창살 사이로 바람이 다녀서 그렇대요.'] },
      { n: '향수 가게 점원', l: ['저 때문에 이 줄만 우드 향이 난대요. 미안해야 하나 고마워해야 하나.', '손님한테 하루 종일 향을 맡게 하다 보면, 아무 냄새 없는 데가 그리워요. 여기 카펫 냄새 빼고요.', '엄마가 매일 앉으시던 자리예요. 저는 그 옆에 앉아요.'] },
      { n: '이웃에 사는 할머니', l: ['젊은 사람이 왔네. 이리 와 앉아. 벽 쪽이 등이 편해.', '여기 처음 지을 때 벽돌값 보탰어. 저 기둥 어디쯤이 내 거야. 어딘지는 까먹었지만.', '무릎이 아파서 의자에 앉아. 마음은 아직 바닥까지 내려가.'] },
    ],
    ustaza: { n: '여성부 선생', l: ['이 방은 여자들 방이에요. 편히 있다 가세요.', '저녁에는 아이들한테 글을 가르쳐요. 다들 자기 이름부터 쓰고 싶어 해요.', '문은 동쪽에 따로 있어요. 푸른 차양 밑이요.', '빌려 쓰는 덧옷은 옷걸이에 걸어 두시면 돼요.'] },
    ustazaHi: ['평안하세요. 이쪽은 여성 기도실이에요. 무엇을 도와드릴까요?', '먼 길 오셨네요. 우선 앉으세요. 서두를 것 없어요.', '처음이세요? 천천히 둘러보세요. 모르는 건 저한테 물으시고요.', '오늘 자리가 많이 비었어요. 마음에 드는 데 앉으세요.'],
    keeper: { n: '신발장 지기', l: ['신발은 여기요. 번호표는 없지만 제가 다 외웁니다.', '구멍 난 양말도 괜찮아요. 하루에 스무 켤레는 봅니다.', '물은 저쪽이에요. 손, 입, 얼굴, 팔, 발. 천천히 하세요. 미끄럽습니다.', '남자분은 왼쪽, 여자분은 창살 너머 오른쪽입니다. 여자분들은 동쪽 문으로 바로 오셔도 돼요.', '여름에는 들어오는 사람마다 첫마디가 똑같아요. "아, 시원하다."'] },
    wrongM: ['형제님, 거기는 여성 기도실이에요. 이쪽으로 오세요.', '그쪽은 여자분들 자리입니다. 창살 이쪽이 우리 자리예요.', '아이고, 그쪽 아닙니다. 돌아 나오세요. 다들 한 번은 헷갈려요.'],
    wrongF: ['자매님, 여성 기도실은 창살 너머 저쪽이에요.', '여자분들 방은 오른쪽입니다. 바람도 그쪽이 더 좋아요.', '이쪽은 남자들 줄이라서요. 창살을 돌아가시면 선생님이 계세요.'],
    helloF: ['어서 오세요. 여자분은 오른쪽, 창살 너머예요.', '덧옷이 필요하시면 저쪽 옷걸이에서 고르세요. 여성 기도실은 오른쪽입니다.'],
    helloM: ['어서 오세요. 신발은 여기, 손발 씻는 데는 저쪽이에요.', '평안하세요. 남자분은 왼쪽 큰 방으로 가시면 됩니다.'],
    lookMan: '기도를 마쳤거나 기다리는 중이다. 서두르는 기색이 없다.', lookWoman: '창살 그림자가 어깨에 내려앉았다. 조용히 앉아 있다.', local: ['칸두라 차림의 남자', '아바야 차림의 여자'],
    church: [{ n: '예배 온 사람', l: ['앞자리는 늘 비어 있죠. 다들 뒤에서부터 앉아요.', '졸면 옆 사람이 팔꿈치로 알려 줘요. 고마운 이웃이죠.', '끝나고 국수 준대요. 솔직히 그것도 이유예요.'] }, { n: '성가대 연습하러 온 사람', l: ['높은 음은 제가 안 내요. 입만 벌려요. 비밀입니다.', '어제 목을 너무 썼나 봐요. 오늘은 마음으로 부르려고요.', '오르간이 한 박자 늦는데, 다들 그 박자에 익숙해졌어요.'] }, { n: '혼자 앉은 사람', l: ['빌러 온 건 아니고요. 그냥 앉아 있으러 왔어요.', '여기선 전화가 와도 안 받아도 되잖아요.', '초를 하나 켰어요. 누구 건지는 말 안 할래요.'] }],
    temple: [{ n: '향을 올리러 온 사람', l: ['향이 다 탈 때까지만 있다 가려고요.', '소원은 하나만 빌기로 했는데, 적다 보니 세 줄이네요.', '연기가 똑바로 올라가면 괜찮은 날이래요. 오늘은 좀 꼬불거리네요.'] }, { n: '마당을 쓸고 온 사람', l: ['쓸면 또 떨어져요. 그래서 내일도 오는 거죠.', '낙엽은 치우는 게 아니라 만나는 거래요. 스님이 그러셨어요.', '빗자루 들면 잡생각이 줄어요. 무릎 아픈 생각은 늘고요.'] }, { n: '시험을 앞둔 사람', l: ['공부는 안 하고 여기 왔다고 하면 엄마가 뭐라 하실 텐데.', '붙게 해 달라고는 안 했어요. 아는 것만 나오게 해 달라고 했어요.', '떨려서요. 여기선 심장 소리가 덜 들려요.'] }],
    gurdwara: [{ n: '밥 짓는 자원봉사자', l: ['오늘은 콩을 이백 명분 삶았어요. 손목이 제 것이 아니에요.', '누구든 같은 바닥에 앉아 먹어요. 사장님도요.', '설거지가 제일 인기 있는 봉사예요. 물이 시원하거든요.'] }, { n: '순례 온 사람', l: ['기차로 이틀 걸렸어요. 밥 한 그릇에 다 풀렸네요.', '머리를 덮는 건 어렵지 않은데, 마음을 덮은 걸 벗기가 어렵네요.', '여긴 밤에도 불이 켜져 있어요. 그게 좋아요.'] }],
  },
  th: {
    toPick: 'ไปรับของ · ออฟฟิศไม่มีป้าย', toHand: 'ไปส่งของที่ได้มา · ออฟฟิศไม่มีป้าย', toZone: 'ทางไป{area}', toBoat: 'ท่าแท็กซี่น้ำ · {area}',
    zoneToast: 'อยู่ที่{area} ชี้ทางที่เชื่อมไปให้แล้ว', boatToast: 'อยู่ที่{area} เดินไปไม่ได้ ชี้ท่าแท็กซี่น้ำให้แล้ว', boatHere: 'งานอยู่ที่{area} ขึ้นแท็กซี่น้ำที่ท่านี้ได้เลย',
    men: [
      { n: 'คนขับแท็กซี่ที่มาละหมาด', l: ['ปิดมิเตอร์มาแล้ว ช่วงอยู่ในนี้ไม่มีใครเรียกผมได้', 'นั่งวันละสิบสี่ชั่วโมง พอก้มลง หลังเป็นฝ่ายขอบคุณก่อนเลย', 'รถจอดเปิดไฟฉุกเฉินไว้หน้านั้น ใครๆ ก็ทำแบบนี้'] },
      { n: 'คนงานจากไซต์ก่อสร้าง', l: ['ลงมาจากชั้นสี่สิบของตึกนั้น ขาขึ้นใช้ลิฟต์ ส่วนใจลงมาพักที่นี่', 'มาช้าหน่อยเพราะแวะเปลี่ยนชุด จะก้มลงทั้งที่ยังเปื้อนปูนได้ยังไง', 'ที่บ้านเกิดลูกชายยืนเข้าแถวเวลาเดียวกัน ผมคิดถึงเขาตอนยืน'] },
      { n: 'หนุ่มพนักงานธนาคาร', l: ['ว่างยี่สิบนาทีระหว่างประชุม ที่นี่เงียบที่สุดแล้ว', 'เนกไทอยู่ในกระเป๋า ในนี้ทุกคนอยู่แถวเดียวกัน', 'ไม่ได้ขอเรื่องเลื่อนตำแหน่งนะ แค่ขอบคุณ จริงๆ เกือบทั้งหมด'] },
      { n: 'อดีตนักงมหอยมุก', l: ['ก่อนมีตึกกระจก แถวนี้เป็นน้ำกับทรายหมด ฉันรู้จักใต้น้ำดีกว่าบนบก', 'เคยกลั้นหายใจได้สามนาที ตอนนี้ขึ้นบันไดก็หอบ เวลาลึกกว่าน้ำเสียอีก', 'วันที่ไม่เจอมุกมีมากกว่า แต่ก็ลงทุกวัน มาที่นี่ก็คล้ายๆ กัน'] },
      { n: 'เจ้าของร้านเครื่องเทศ', l: ['ได้กลิ่นกระวานจากมือไหม ล้างยังไงก็ไม่ออก คนข้างๆ บอกว่าหอมดี', 'ลูกค้าต่อราคา ผมก็ลดให้ แล้วมาเจอกันในนี้อีก หัวเราะกันใหญ่', 'หญ้าฝรั่นขายด้วยตาชั่ง ส่วนใจ วางไว้ที่นี่ไม่ต้องชั่ง'] },
      { n: 'หนุ่มส่งของที่เพิ่งเลิกงาน', l: ['เห็นรอยหมวกกันน็อกไหม มาที่นี่แลกเป็นรอยพรมบนหน้าผากแทน', 'งานสุดท้ายอยู่บ้านข้างๆ นี่เอง แบบนี้จะเดินผ่านไปเฉยๆ ได้ยังไง', 'หน้าประตูมีรองเท้าเป็นร้อยคู่ แต่ผมหาของตัวเองเจอเร็วมาก เพราะเก่าที่สุด'] },
      { n: 'ลูกชายที่พาพ่อมา', l: ['เข่าพ่อไม่ค่อยดี ผมเลยไปเอาเก้าอี้มาให้ นั่งทำก็ได้ครับ', 'ตอนเด็กผมจับชายเสื้อพ่อ เดี๋ยวนี้พ่อจับแขนผม', 'เสร็จแล้วต้องเลี้ยงชาการัคพ่อ จริงๆ พ่อคงมาเพราะอันนี้แหละ'] },
      { n: 'ครูที่มาเที่ยว', l: ['มัสยิดแถวบ้านผมอยู่ชั้นสองของร้านค้า ใหญ่ขนาดนี้เพิ่งเคยเห็น', 'จะวาดลายพื้นไปให้นักเรียนดู ไม่ถ่ายรูปนะ ต้องวาดถึงจะเห็น', 'ภาษาไม่รู้เรื่องสักคำ แต่รู้หมดว่าเมื่อไรยืนเมื่อไรนั่ง แปลกดีเนอะ'] },
    ],
    women: [
      { n: 'พยาบาลที่เพิ่งออกเวรดึก', l: ['แวะก่อนกลับบ้านค่ะ คำที่พูดในห้องคนไข้ไม่ได้ ฉันเอามาวางไว้ที่นี่', 'วิ่งมาทั้งคืน แค่ได้นั่งก็ขอบคุณแล้ว', 'ห้องฝั่งนี้ลมดีกว่านะ เป็นความลับที่ผู้ชายไม่รู้'] },
      { n: 'ครูประถม', l: ['ที่เงียบๆ มีแค่ที่นี่ค่ะ ลองอยู่กับเด็กสามสิบสองคนทั้งวันแล้วจะเข้าใจ', 'เด็กชอบถามว่าทำไมต้องถอดรองเท้า ฉันตอบว่าก็เข้าบ้านไง', 'ดูเงาซี่ลูกกรงสิคะ แต่ละชั่วโมงลายบนพื้นไม่เหมือนกันเลย'] },
      { n: 'แม่ลูกสาม', l: ['คนเล็กกำลังนับลายพรมอยู่ ฉันเลยได้พักห้านาที', 'กว่าจะอาบน้ำแต่งตัวให้ครบสามคน แค่มาถึงก็เหมือนทำสำเร็จไปครึ่งหนึ่งแล้ว', 'เอาลูกอมสักเม็ดไหมคะ ในกระเป๋ามีแค่นี้แหละ ไว้หลอกล่อเด็กๆ'] },
      { n: 'นักศึกษาปริญญาโทที่มาเที่ยว', l: ['ที่ทางเข้าเขาให้ยืมเสื้อคลุมกับผ้าคลุมผม คนมาครั้งแรกก็ไม่เคอะเขิน', 'วิทยานิพนธ์ตันเลยมาที่นี่ วันนี้เป็นวันแรกที่ลืมมันได้', 'รู้สึกเหมือนอาคารหายใจได้ไหมคะ เขาว่าเพราะลมเดินผ่านช่องไม้'] },
      { n: 'พนักงานร้านน้ำหอม', l: ['เขาว่าแถวนี้หอมกลิ่นอู๊ดเพราะฉัน ไม่รู้ควรขอโทษหรือดีใจ', 'ให้ลูกค้าดมกลิ่นทั้งวัน ก็อยากอยู่ที่ที่ไม่มีกลิ่นบ้าง ยกเว้นกลิ่นพรมที่นี่', 'ตรงนี้แม่นั่งทุกวัน ฉันเลยนั่งข้างๆ'] },
      { n: 'คุณยายแถวนี้', l: ['คนหนุ่มคนสาวมาแล้ว มานั่งนี่ พิงผนังแล้วสบายหลัง', 'ตอนสร้างที่นี่ยายช่วยค่าอิฐ เสาสักต้นเป็นของยาย แต่ลืมแล้วว่าต้นไหน', 'เข่าเจ็บเลยนั่งเก้าอี้ แต่ใจยังก้มลงถึงพื้นอยู่'] },
    ],
    ustaza: { n: 'ครูฝ่ายสตรี', l: ['ห้องนี้เป็นห้องของผู้หญิงค่ะ อยู่ตามสบายนะ', 'ตอนเย็นฉันสอนหนังสือเด็กๆ ทุกคนอยากเขียนชื่อตัวเองก่อน', 'ประตูแยกอยู่ฝั่งตะวันออกค่ะ ใต้กันสาดสีฟ้า', 'เสื้อคลุมที่ยืม แขวนไว้ที่ราวได้เลยค่ะ'] },
    ustazaHi: ['ขอความสงบสุขจงมีแด่คุณ ทางนี้เป็นห้องละหมาดหญิงค่ะ ให้ช่วยอะไรดี', 'เดินทางมาไกลเลยนะคะ นั่งก่อนค่ะ ไม่ต้องรีบ', 'มาครั้งแรกหรือคะ เดินดูตามสบาย สงสัยอะไรถามฉันได้', 'วันนี้ที่ว่างเยอะค่ะ เลือกนั่งตรงที่ชอบได้เลย'],
    keeper: { n: 'คนเฝ้าชั้นรองเท้า', l: ['รองเท้าวางตรงนี้ครับ ไม่มีเบอร์ แต่ผมจำได้หมด', 'ถุงเท้าขาดก็ไม่เป็นไร วันหนึ่งเห็นยี่สิบคู่ได้', 'น้ำอยู่ทางโน้น มือ ปาก หน้า แขน เท้า ค่อยๆ ทำนะ พื้นลื่น', 'ผู้ชายไปทางซ้าย ผู้หญิงไปทางขวาหลังฉากไม้ครับ จะเข้าประตูตะวันออกตรงๆ ก็ได้', 'หน้าร้อนทุกคนที่เข้ามาพูดคำแรกเหมือนกันหมด "โอ้โห เย็น"'] },
    wrongM: ['พี่ครับ ตรงนั้นห้องละหมาดหญิง มาทางนี้ครับ', 'ฝั่งนั้นของผู้หญิงครับ ฝั่งเราอยู่ด้านนี้ของฉากไม้', 'โอ๊ะ ไม่ใช่ทางนั้น วนออกมาครับ ใครๆ ก็เคยหลงสักครั้ง'],
    wrongF: ['ห้องละหมาดหญิงอยู่อีกฝั่งของฉากไม้ค่ะ', 'ห้องผู้หญิงอยู่ทางขวาครับ ลมดีกว่าด้วย', 'ฝั่งนี้เป็นแถวผู้ชายครับ อ้อมฉากไม้ไปจะเจอครู'],
    helloF: ['ยินดีต้อนรับครับ ผู้หญิงเชิญทางขวา หลังฉากไม้', 'ถ้าต้องการเสื้อคลุม เลือกจากราวทางโน้นได้เลย ห้องละหมาดหญิงอยู่ทางขวาครับ'],
    helloM: ['ยินดีต้อนรับครับ รองเท้าตรงนี้ ที่ล้างมือล้างเท้าทางโน้น', 'ขอความสงบสุขจงมีแด่คุณ ผู้ชายเชิญห้องใหญ่ทางซ้ายครับ'],
    lookMan: 'ละหมาดเสร็จแล้วหรือกำลังรออยู่ ดูไม่รีบร้อน', lookWoman: 'เงาซี่ไม้ทาบลงบนไหล่ นั่งอยู่เงียบๆ', local: ['ชายในชุดคันดูรา', 'หญิงในชุดอาบายา'],
    church: [{ n: 'คนที่มานมัสการ', l: ['แถวหน้าว่างตลอด ทุกคนเริ่มนั่งจากข้างหลัง', 'ถ้าหลับ คนข้างๆ จะเอาศอกสะกิด เพื่อนบ้านที่ดีจริงๆ', 'เสร็จแล้วมีก๋วยเตี๋ยวแจก พูดตรงๆ นั่นก็เหตุผลหนึ่ง'] }, { n: 'คนที่มาซ้อมร้องประสานเสียง', l: ['เสียงสูงฉันไม่ร้องนะ แค่อ้าปาก เป็นความลับ', 'เมื่อวานใช้เสียงเยอะไป วันนี้จะร้องในใจ', 'ออร์แกนช้าไปหนึ่งจังหวะ แต่ทุกคนชินกับจังหวะนั้นแล้ว'] }, { n: 'คนที่นั่งอยู่คนเดียว', l: ['ไม่ได้มาขออะไร แค่มานั่ง', 'อยู่ที่นี่ ใครโทรมาก็ไม่ต้องรับ', 'จุดเทียนไว้เล่มหนึ่ง ให้ใครน่ะ ขอไม่บอก'] }],
    temple: [{ n: 'คนที่มาจุดธูป', l: ['จะอยู่จนธูปหมดดอกแล้วค่อยไป', 'ตั้งใจจะขอแค่ข้อเดียว เขียนไปเขียนมากลายเป็นสามบรรทัด', 'เขาว่าถ้าควันลอยตรงวันนั้นจะดี วันนี้ม้วนไปม้วนมาแฮะ'] }, { n: 'คนที่เพิ่งกวาดลานวัด', l: ['กวาดแล้วก็ร่วงอีก พรุ่งนี้เลยต้องมาอีกไง', 'หลวงพ่อบอกว่าใบไม้ไม่ได้มีไว้เก็บ มีไว้ให้เจอกัน', 'พอจับไม้กวาด เรื่องฟุ้งซ่านก็น้อยลง เรื่องปวดเข่ามากขึ้น'] }, { n: 'คนที่ใกล้จะสอบ', l: ['ถ้าแม่รู้ว่ามาที่นี่แทนอ่านหนังสือ คงโดนบ่น', 'ไม่ได้ขอให้สอบผ่าน ขอแค่ให้ออกข้อที่รู้', 'ตื่นเต้นน่ะ อยู่ที่นี่ได้ยินเสียงหัวใจเบาลง'] }],
    gurdwara: [{ n: 'อาสาสมัครหุงข้าว', l: ['วันนี้ต้มถั่วสำหรับสองร้อยคน ข้อมือเหมือนไม่ใช่ของตัวเอง', 'ทุกคนนั่งกินบนพื้นเดียวกัน เจ้านายก็ด้วย', 'งานล้างจานคนแย่งกันทำมากสุด เพราะน้ำเย็นดี'] }, { n: 'คนที่มาแสวงบุญ', l: ['นั่งรถไฟมาสองวัน ข้าวชามเดียวหายเหนื่อยเลย', 'คลุมผมน่ะไม่ยาก ถอดสิ่งที่คลุมใจออกนี่สิยาก', 'ที่นี่เปิดไฟทั้งคืน ชอบตรงนี้แหละ'] }],
  },
  en: {
    toPick: 'Pick up the goods · Unmarked office', toHand: 'Hand over what you got · Unmarked office', toZone: 'Way to {area}', toBoat: 'Water taxi dock · {area}',
    zoneToast: "It's in {area}. I've marked the road that leads there.", boatToast: "It's in {area}. You can't walk it, so I've marked the water taxi dock.", boatHere: 'The job is in {area}. You can take the water taxi from this dock.',
    men: [
      { n: 'Taxi driver at prayer', l: ["Meter's off. While I'm in here nobody can hail me.", 'I sit fourteen hours a day. When I bow, my back says thank you first.', "The car's out front with its hazards on. Everyone does it."] },
      { n: 'Builder from the site', l: ['I came down from the fortieth floor of that tower. The lift takes me up. This place brings me down.', "Sorry I'm late, I had to change. You can't bow down covered in cement.", 'Back home my son stands in line at this same hour. I think of that while I stand.'] },
      { n: 'Young man from the bank', l: ['Twenty minutes between meetings. This is the quietest place I know.', "My tie's in my pocket. In here we're all in the same row.", "I didn't ask for the promotion. I only said thanks. Honestly. Mostly."] },
      { n: 'Retired pearl diver', l: ['Before the glass towers this was all water and sand. I know the seabed better than the streets.', 'I could hold my breath for three minutes. Now the stairs wind me. Years run deeper than water.', 'Most days there was no pearl. I went down every day anyway. Coming here is a bit like that.'] },
      { n: 'Spice shop owner', l: ["Smell the cardamom on my hands? It never washes off. The man next to me says he likes it.", 'A customer haggled me down this morning, and then we met again in here. We both laughed.', 'Saffron I sell by the gram. What I leave here, nobody weighs.'] },
      { n: 'Courier off his shift', l: ['See the helmet mark? In here I trade it for a carpet mark on my forehead.', "My last drop was next door. You can't just ride past after that.", 'A hundred pairs of shoes by the door and I find mine at once. They are the oldest.'] },
      { n: 'Son with his father', l: ["His knees are bad, so I brought him a chair. It's fine to do it sitting.", 'I used to hold on to his sleeve. These days he holds my arm.', "After this I owe him a karak tea. I suspect that's why he comes."] },
      { n: 'Teacher on holiday', l: ['Our mosque at home is above a shop. I have never seen one this big.', "I'm drawing the floor pattern for my students. Not a photo. You have to draw it to see it.", "I don't speak a word of the language, yet I know when to stand and when to sit. Funny, isn't it?"] },
    ],
    women: [
      { n: 'Nurse off the night shift', l: ["I'm on my way home. What I can't say on the ward, I put down here.", "I've been running all night. Just sitting is enough.", "This side gets the better breeze. The men don't know that."] },
      { n: 'Primary school teacher', l: ["It's the only quiet place. Spend a day with thirty-two children and you'll see.", 'They keep asking why we take our shoes off. I say: because we are coming home.', 'Look at the shadow of the lattice. It lays a different pattern on the floor every hour.'] },
      { n: 'Mother of three', l: ['The little one is busy counting the carpet pattern. That buys me five minutes.', 'By the time all three are washed and dressed, getting here feels like half the work.', "Would you like a sweet? It's all I have in this bag. For bribing the children."] },
      { n: 'Visiting grad student', l: ['They lent me a robe and a scarf at the door, so even a first-timer feels at ease.', "I came because my thesis is stuck. It's the first day I haven't thought about it.", "Doesn't the building seem to breathe? They say it's the air moving through the lattice."] },
      { n: 'Perfume shop clerk', l: ["They say this row smells of oud because of me. I'm not sure if I should apologise.", 'I hand people scents all day, so I miss places that smell of nothing. Except this carpet.', 'My mother sat here every day. I sit next to her spot.'] },
      { n: 'Grandmother from next door', l: ['A young one. Come, sit here. The wall is kind to your back.', "I gave money for the bricks when they built this. One of those pillars is mine. I forget which.", 'My knees want a chair. My heart still goes all the way to the floor.'] },
    ],
    ustaza: { n: "Teacher of the women's hall", l: ["This is the women's hall. Stay as long as you like.", 'In the evening I teach the children to write. They all want to start with their own name.', 'There is a separate door on the east side, under the blue awning.', 'If you borrowed a robe, just leave it on the rail.'] },
    ustazaHi: ["Peace be upon you. This is the women's hall. How can I help?", "You've come a long way. Sit first. There's no hurry.", 'Your first time? Look around as you please, and ask me anything.', 'Plenty of room today. Sit wherever you like.'],
    keeper: { n: 'Keeper of the shoes', l: ['Shoes go here. No numbers, but I remember them all.', 'A hole in your sock is fine. I see twenty pairs a day.', "Water's over there. Hands, mouth, face, arms, feet. Take your time, it's slippery.", 'Men to the left, women to the right behind the lattice. Ladies can use the east door too.', 'In summer everyone says the same first words. "Ah, it\'s cool in here."'] },
    wrongM: ["Brother, that's the women's hall. This way, please.", "That side is for the ladies. Ours is on this side of the lattice.", 'Oh, not that way. Come back round. Everyone gets it wrong once.'],
    wrongF: ["Sister, the women's hall is on the other side of the lattice.", "The women's room is on the right. The breeze is better there, too.", "These are the men's rows. Go round the lattice and the teacher will meet you."],
    helloF: ['Welcome. Women go to the right, behind the lattice.', "If you need a robe, pick one from the rail over there. The women's hall is on the right."],
    helloM: ['Welcome. Shoes here, washing over there.', 'Peace be upon you. Men go to the big hall on the left.'],
    lookMan: 'He has finished praying, or is waiting to. He is in no hurry.', lookWoman: 'The shadow of the lattice rests on her shoulders. She sits quietly.', local: ['Man in a kandura', 'Woman in an abaya'],
    church: [{ n: 'Churchgoer', l: ['The front row is always empty. Everyone fills up from the back.', "If you nod off, the person next to you uses an elbow. That's a good neighbour.", "There's noodles afterwards. To be honest, that's part of it."] }, { n: 'Choir member at practice', l: ["I don't sing the high notes. I just open my mouth. Keep it quiet.", 'I overdid it yesterday. Today I sing on the inside.', "The organ runs a beat late. By now we've all got used to it."] }, { n: 'Someone sitting alone', l: ["I didn't come to ask for anything. I came to sit.", "In here I don't have to answer the phone.", "I lit a candle. I'd rather not say for whom."] }],
    temple: [{ n: 'Someone offering incense', l: ["I'll stay until the stick burns down.", 'I meant to make one wish. It came out three lines long.', "They say it's a good day if the smoke goes straight up. Today it's a bit curly."] }, { n: 'Someone who swept the yard', l: ["You sweep and more comes down. That's why I'm back tomorrow.", "The monk says leaves aren't there to be cleared. They're there to be met.", 'With a broom in hand I think less. Except about my knees.'] }, { n: 'Someone with an exam coming', l: ["If my mother knew I came here instead of studying...", "I didn't ask to pass. I asked for the questions I know.", "I'm nervous. In here my heart isn't so loud."] }],
    gurdwara: [{ n: 'Volunteer cook', l: ["I boiled beans for two hundred today. These wrists aren't mine any more.", 'Everyone eats on the same floor. Bosses too.', 'Washing up is the most popular job. The water is nice and cool.'] }, { n: 'Pilgrim', l: ['Two days by train. One bowl of food and I feel new.', "Covering my hair is easy. Uncovering my heart isn't.", 'The lights stay on all night here. I like that.'] }],
  },
};
