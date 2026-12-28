// 331차 글 (한국어 · 태국어 · 영어): 지옥 16층 지워진 문패길 — 집들 · 문 두드리기 · 문짝게 · 집주인 막인 · 위층으로 오르는 전선 · 15층 절벽 끝의 고리
import type { Lang } from './i18n.ts';
import type { House16 } from './hell16.ts';

interface T331 {
  /** 문패가 지워진 집 · {name}의 집 · 모라의 집 · 집주인의 양옥 · 공동 수도 (이름 · 아래 줄) */
  empty: string; emptySub: string; homeOf: string; homeSub: string; mora: string; moraSub: string; makin: string; makinSub: string; tap: string; tapSub: string;
  /** 빈집: 두드린다 · 들어서며 (갈래마다 둘) */ knock: string[]; in: string[][];
  /** 장사꾼의 집에 들어서며 */ shopIn: Partial<Record<House16, string[]>>;
  /** 모라의 집 안: 쓰러진 사람들 */ moraIn: string[]; deadLook: string[]; deadName: string;
  noTime: string; tapLines: string[];
  /** 집주인의 문 */ ask: string; yes: string; no: string; roomIn: string[]; roomOut: string; roomEmpty: string;
  /** 막인: 계약집행악마를 부른다 · 달아나며 · (때린 사람에게) 계약이 지킨다 · 전선을 뽑아 든다 */ say: { makinCall: string[]; makinFlee: string[]; makinGuard: string[]; makinWhip: string[]; crabOpen: string[] };
  shout: { makin: string[]; doorcrab: string[] }; rage: { makin: string };
  /** 문을 두드렸더니 문짝게 */ crab: string;
  /** 위층 전선: 닫힘 · 내려왔다 · 오른다 / 15층 절벽 끝 */ wireName: string; wireSub: string; wireHigh: string[]; wireDown: string; wireGo: string; hookName: string; hookSub: string; hookShut: string[]; hookGo: string;
  sealed: string;
  /** 가운데 마당 */ plaza: string; plazaSub: string;
}
export const X331: Record<Lang, T331> = {
  ko: {
    empty: '문패가 지워진 집', emptySub: '두드리면 누가 나올까', homeOf: '{name}의 집', homeSub: '장사하는 집', mora: '모라의 집', moraSub: '찜통 냄새가 난다', makin: '집주인의 양옥', makinSub: '이 골목에서 문패가 멀쩡한 단 한 집', tap: '공동 수도', tapSub: '한 집에 한 통, 물값은 장부에',
    knock: ['(똑, 똑. 안에서 무언가 끌리는 소리가 나다 멎는다.)', '(문을 두드린다. 나무가 아니라 뼈를 두드리는 소리가 난다.)', '(똑똑. 옆집에서 대신 불이 꺼진다.)', '(두드리자 문이 저절로 한 뼘 열린다.)', '(문고리가 미지근하다. 방금까지 누가 쥐고 있던 것처럼.)', '(세 번 두드렸는데 네 번 울렸다.)'],
    in: [
      ['가구가 있던 자리마다 벽지 색이 다르다. 여기 살던 사람은 떠난 게 아니라 떼어진 것 같다.', '못만 남은 벽. 못마다 이름표가 붙어 있었던 자국이 있다.'],
      ['밥상이 차려져 있다. 국은 식었고 수저는 셋. 넷째 자리는 방석만 놓였다.', '밥그릇 뚜껑을 열어 본다. 비어 있다. 닦아 놓은 것처럼 깨끗하게.'],
      ['이부자리가 깔려 있다. 한쪽은 사람 모양으로 꺼진 채 아직 따뜻하다.', '베개 밑에 집문서를 넣고 자던 집이다. 베개는 갈라져 있고 문서는 없다.'],
      ['기둥에 아이 키를 잰 금이 있다. 마지막 금은 어른 가슴께에서 멈췄다.', '앉은뱅이책상 위 공책에 같은 주소가 백 번 적혀 있다. 잊지 않으려고 쓴 글씨다.'],
      ['상자마다 딱지가 붙었다. 이사 갈 곳을 적는 칸은 전부 비어 있다.', '묶다 만 이삿짐. 노끈 끝이 아직 흔들린다.'],
      ['불이 들어오지 않는다. 두꺼비집을 열어 보니 전선 대신 머리카락이 감겨 있다.', '켜지지 않는 텔레비전에 방이 비친다. 비친 방에는 사람이 있다.'],
    ],
    shopIn: {
      trader: ['물건마다 값표가 두 장씩 붙었다. 위의 것이 비싸다.', '이 집 주인은 신발을 벗지 말라고 한다. 도망갈 때 늦는다고.'], medic: ['약장 서랍마다 다른 사람의 이름이 적혀 있다. 약 이름은 없다.', '쓴 냄새. 벽에 걸린 면허증은 이름 칸이 긁혀 있다.'], arms: ['활시위를 튕기는 소리가 손님보다 먼저 인사한다.', '벽의 칼은 전부 문 쪽을 보고 걸려 있다.'], butcher: ['도마 자국이 마룻바닥까지 이어져 있다.', '갈고리가 여덟인데 걸린 것은 아홉이다.'], water: ['항아리마다 물 높이에 금을 그어 놓았다. 어제 금이 더 높다.', '이 집에서는 다들 목소리를 낮춘다. 물이 놀란다고.'], junk: ['쌓인 고철이 천장을 받치고 있다. 하나 빼면 집이 무너질 것 같다.', '넝마 사이에서 누가 숨을 쉰다. 주인이다.'], hotel: ['단칸방에 이부자리 둘. 간판에는 특실이라고 적혀 있다.', '열쇠는 셋인데 문은 하나뿐이다.'], smith: ['망치 소리에 벽시계가 같이 떤다. 시간은 여전히 가지 않는다.', '숯불 옆에 문패가 땔감으로 쌓여 있다.'],
    },
    moraIn: ['찜통에서 김이 오른다. 그 옆으로, 그 뒤로, 사람들이 누워 있다. 자는 사람은 저렇게 많은 신발을 벗어 두지 않는다.', '모두 배를 움켜쥔 채 쓰러졌다. 상 위의 접시는 하나같이 비었다. 맛은 있었던 모양이다.', '발 디딜 곳을 찾는다. 바닥이 아니라 사람 사이를.', '방 안쪽 벽에 문패 하나가 걸려 있다. 긁힌 자리를 누군가 손톱으로 다시 새겼다. 「梁」.'],
    deadName: '쓰러진 손님', deadLook: ['배를 움켜쥐고 쓰러져 있다. 입가에 만두피가 묻었다.', '손에 젓가락을 쥔 채 굳었다. 한 점 더 집으려던 손이다.', '눈을 뜨고 있다. 천장의 전구를 보고 있는데 불빛이 비치지 않는다.', '낮잠 자는 얼굴이다. 숨만 쉬지 않는다.', '주머니에 접은 종이가 있다. "공짜. 한 번뿐." 뒷면은 비었다.', '이 사람은 모자를 벗어 가슴에 얹었다. 누가 얹어 준 것 같다.'],
    noTime: '싸우는 중에는 문을 두드릴 틈이 없다.', tapLines: ['꼭지 셋 중 둘은 잠겼고 하나는 녹이 나온다.', '자물쇠에 「막인」이라고 새겨져 있다. 물에도 집주인이 있다.', '줄 선 양동이들. 사람은 없는데 새치기는 없다.', '물 한 방울이 떨어진다. 골목의 모든 창이 그쪽으로 고개를 돌린 것 같다.'],
    ask: '문패가 걸려 있다. 「막인」. 이 골목에서 유일하게 긁히지 않은 이름이다. 문 너머로 종이 세는 소리가 난다.\n들어가면 집주인과 마주친다.', yes: '문을 연다', no: '물러난다',
    roomIn: ['벽을 따라 문패가 천장까지 쌓였다. 난로에는 집문서가 땔감이다.', '붉은 소파, 붉은 벽지. 이 집만 바닥이 삐걱거리지 않는다.', '창밖에 골목 전체가 내려다보인다. 불 켜진 창이 몇인지 장부에 적혀 있다.'], roomOut: '골목으로 나왔다. 등 뒤에서 자물쇠가 세 번 돌아간다.', roomEmpty: '집주인은 외출 중이다. 난로만 혼자 탄다.',
    say: {
      makinCall: ['계약서에 손도장 찍었지? 읽지도 않고. 집행해!', '세입자가 주인집에 신발을 신고 들어와? 얘들아, 바닥 청소다!', '열세 부 다 꺼내! 원본으로!'], makinFlee: ['면담은 예약하고 와!', '아직 {n}부 남았다! 끝까지 읽어!', '내 소파에 피 묻히지 마!', '난 바빠! 집이 몇 채인 줄 알아?', '저쪽이야! 저 사람이 연체자야!'], makinGuard: ['칼끝이 종이에 막힌 듯 미끄러진다. 계약집행악마가 남아 있는 동안은 그를 제대로 벨 수 없다.', '때린 자리에 붉은 도장이 떠오르며 상처를 덮는다. 계약부터 찢어야 한다.'], makinWhip: ['계약서가 다 찢겼군. 그럼 전기세부터 받지.', '좋아. 이 골목 전기가 어디서 오는지 보여 주마.', '집주인이 직접 나서게 하다니. 보증금은 없다.'],
      crabOpen: ['(문이 눈을 뜬다. 두 짝 문이 집게처럼 벌어진다)', '(문고리가 이빨이 되고, 지붕이 등딱지처럼 들썩인다)'],
    },
    shout: { makin: ['(끊어 낸 전선을 머리 뒤로 젖혔다가 곧게 내리친다)', '(전선이 바닥을 쓸며 좌우로 되돌아온다)', '(전선을 머리 위로 돌린다 — 곁으로 파고들면 닿지 않는다)', '(젖은 바닥을 두드린다. 물기마다 불똥이 옮겨붙는다)'], doorcrab: ['(양쪽 문짝이 번갈아 닫히고, 가운데서 쾅)', '(옆걸음으로 골목을 가득 메우며 들이받는다)', '(문짝을 들어 올렸다가 발밑에 내리찍는다)'] },
    rage: { makin: '내 집이야! 다 내 집이라고!' },
    crab: '두드린 것은 문이 아니었다. 문짝게다.',
    wireName: '큰 전봇대', wireSub: '15층으로 오르는 전선', wireHigh: ['전선은 아직 높은 가로대에 감겨 있다. 이 골목의 주인이 쓰러져야 풀린다.', '전봇대에 손을 대 본다. 멀리 위에서 웅웅거린다. 전선이 내려오려면 집주인이 먼저 쓰러져야 한다.', '발 디딜 못은 어른 키 두 배 위부터 박혀 있다. 누군가 아래쪽 못만 뽑아 갔다.'], wireDown: '집주인이 쓰러졌다. 큰 전봇대에서 굵은 전선이 풀려 내려온다. 10분 뒤 다시 감긴다.', wireGo: '전선을 감아쥔다. 손바닥이 저릿하다.',
    hookName: '절벽 끝의 쇠고리', hookSub: '아래층의 전선이 걸리는 곳', hookShut: ['절벽 끝 쇠고리에 닳은 자국이 깊다. 전선은 지금 걸려 있지 않다. 아래층 집주인이 쓰러지면 걸린다.', '고리 너머는 칠흑이다. 한참 아래에 노란 창 몇 개가 떠 있다.', '귀를 대면 전기 우는 소리가 올라온다. 붙잡을 줄은 아직 없다. 직원들은 다른 문으로 내려간다던데.'], hookGo: '전선을 타고 미끄러진다. 노란 창들이 가까워진다.',
    sealed: '골목은 여기서 담으로 막혀 있다. 담 너머에서 삽질 소리가 난다. (17층 · 공사 중)', plaza: '16층 수돗가 마당', plazaSub: '물 뜨는 사람은 건드리지 않는다',
  },
  th: {
    empty: 'บ้านที่ป้ายชื่อถูกลบ', emptySub: 'เคาะแล้วใครจะออกมา', homeOf: 'บ้านของ{name}', homeSub: 'บ้านค้าขาย', mora: 'บ้านของโมรา', moraSub: 'กลิ่นซึ้งนึ่งลอยออกมา', makin: 'ตึกของเจ้าของบ้าน', makinSub: 'หลังเดียวในตรอกที่ป้ายชื่อยังดีอยู่', tap: 'ก๊อกน้ำส่วนรวม', tapSub: 'บ้านละหนึ่งถัง ค่าน้ำลงบัญชี',
    knock: ['(ก๊อก ก๊อก ข้างในมีเสียงลากของแล้วเงียบไป)', '(เคาะประตู เสียงเหมือนเคาะกระดูก ไม่ใช่ไม้)', '(ก๊อกๆ ไฟบ้านข้างๆ ดับแทน)', '(พอเคาะ ประตูก็แง้มออกเองหนึ่งคืบ)', '(ลูกบิดอุ่นๆ ราวกับเพิ่งมีคนกำอยู่)', '(เคาะสามครั้ง แต่ดังสี่ครั้ง)'],
    in: [
      ['ตรงที่เคยมีเฟอร์นิเจอร์ สีวอลเปเปอร์ต่างไป คนที่อยู่ที่นี่ไม่ได้ย้ายออก แต่เหมือนถูกแกะออก', 'ผนังเหลือแต่ตะปู ตะปูทุกตัวมีรอยเคยติดป้ายชื่อ'],
      ['สำรับจัดไว้แล้ว แกงเย็นชืด ช้อนมีสามคัน ที่ที่สี่มีแต่เบาะ', 'เปิดฝาชามข้าวดู ว่างเปล่า สะอาดเหมือนเพิ่งล้าง'],
      ['ที่นอนปูอยู่ ข้างหนึ่งยังยุบเป็นรูปคนและยังอุ่น', 'บ้านนี้เคยนอนเอาโฉนดไว้ใต้หมอน หมอนถูกกรีด โฉนดไม่อยู่แล้ว'],
      ['ที่เสามีขีดวัดความสูงเด็ก ขีดสุดท้ายหยุดอยู่แค่อกผู้ใหญ่', 'สมุดบนโต๊ะเตี้ยเขียนที่อยู่เดิมไว้ร้อยครั้ง เขียนเพื่อไม่ให้ลืม'],
      ['ลังทุกใบมีป้ายแปะ แต่ช่องที่อยู่ปลายทางว่างหมด', 'ของขนย้ายที่มัดค้างไว้ ปลายเชือกยังไหวอยู่'],
      ['ไฟไม่ติด เปิดตู้ไฟดู แทนสายไฟกลับมีเส้นผมพันอยู่', 'โทรทัศน์ที่เปิดไม่ติดสะท้อนภาพห้อง ในห้องที่สะท้อนมีคนอยู่'],
    ],
    shopIn: {
      trader: ['ของทุกชิ้นมีป้ายราคาสองใบ ใบบนแพงกว่า', 'เจ้าของบ้านบอกว่าไม่ต้องถอดรองเท้า เดี๋ยวหนีไม่ทัน'], medic: ['ลิ้นชักยาทุกช่องเขียนชื่อคน ไม่ใช่ชื่อยา', 'กลิ่นขม ใบอนุญาตบนผนังถูกขูดช่องชื่อ'], arms: ['เสียงดีดสายธนูทักทายก่อนเจ้าของ', 'มีดบนผนังทุกเล่มแขวนหันไปทางประตู'], butcher: ['รอยเขียงลามไปถึงพื้นไม้', 'ตะขอมีแปดอัน แต่ของที่แขวนมีเก้า'], water: ['โอ่งทุกใบมีขีดระดับน้ำ ขีดเมื่อวานสูงกว่า', 'ที่นี่ทุกคนพูดเบาๆ กลัวน้ำตกใจ'], junk: ['กองเศษเหล็กค้ำเพดานอยู่ ถ้าดึงออกชิ้นเดียวบ้านคงพัง', 'มีคนหายใจอยู่ในกองผ้าขี้ริ้ว เจ้าของนั่นเอง'], hotel: ['ห้องเดียวกับที่นอนสองชุด ป้ายเขียนว่าห้องพิเศษ', 'กุญแจมีสามดอก แต่ประตูมีบานเดียว'], smith: ['เสียงค้อนทำให้นาฬิกาสั่นตาม แต่เวลาก็ยังไม่เดิน', 'ข้างเตาถ่านมีป้ายชื่อกองเป็นฟืน'],
    },
    moraIn: ['ไอลอยจากซึ้งนึ่ง ข้างๆ และข้างหลังมีคนนอนอยู่ คนที่แค่หลับไม่ถอดรองเท้าไว้มากขนาดนี้', 'ทุกคนล้มลงทั้งที่กุมท้อง จานบนโต๊ะว่างทุกใบ คงจะอร่อย', 'มองหาที่วางเท้า ไม่ใช่บนพื้น แต่ระหว่างคน', 'ผนังด้านในแขวนป้ายชื่ออยู่หนึ่งแผ่น ตรงที่ถูกขูด มีใครใช้เล็บสลักคืน 「梁」'],
    deadName: 'แขกที่ล้มลง', deadLook: ['นอนกุมท้องอยู่ มุมปากติดแป้งเกี๊ยว', 'แข็งทื่อทั้งที่ยังถือตะเกียบ มือนั้นกำลังจะคีบอีกชิ้น', 'ลืมตามองหลอดไฟบนเพดาน แต่ในตาไม่มีแสงสะท้อน', 'หน้าเหมือนคนงีบกลางวัน เพียงแต่ไม่หายใจ', 'ในกระเป๋ามีกระดาษพับ "ฟรี ครั้งเดียวเท่านั้น" ด้านหลังว่างเปล่า', 'คนนี้ถอดหมวกวางไว้บนอก เหมือนมีใครวางให้'],
    noTime: 'กำลังสู้กันอยู่ ไม่มีจังหวะเคาะประตู', tapLines: ['ก๊อกสามหัว ล็อกไว้สอง อีกหัวมีแต่สนิม', 'แม่กุญแจสลักว่า 「มักอิน」 น้ำก็มีเจ้าของบ้าน', 'ถังเข้าแถวกันอยู่ ไม่มีคน แต่ก็ไม่มีใครแซงคิว', 'น้ำหยดลงหนึ่งหยด หน้าต่างทั้งตรอกเหมือนหันมามอง'],
    ask: 'มีป้ายชื่อแขวนอยู่ 「มักอิน」 ชื่อเดียวในตรอกที่ไม่ถูกขูด หลังประตูมีเสียงนับกระดาษ\nถ้าเข้าไปจะเจอเจ้าของบ้าน', yes: 'เปิดประตู', no: 'ถอยออกมา',
    roomIn: ['ป้ายชื่อกองตามผนังถึงเพดาน ในเตาผิงใช้โฉนดเป็นฟืน', 'โซฟาแดง ผนังแดง มีแต่บ้านนี้ที่พื้นไม่ลั่น', 'จากหน้าต่างมองเห็นทั้งตรอก ในบัญชีจดไว้ว่ามีหน้าต่างเปิดไฟกี่บาน'], roomOut: 'ออกมาที่ตรอกแล้ว ข้างหลังมีเสียงไขกุญแจสามรอบ', roomEmpty: 'เจ้าของบ้านไม่อยู่ มีแต่เตาผิงที่ไหม้อยู่ลำพัง',
    say: {
      makinCall: ['ประทับลายนิ้วมือในสัญญาแล้วใช่ไหม ทั้งที่ไม่ได้อ่าน บังคับตามสัญญา!', 'ผู้เช่าใส่รองเท้าเข้าบ้านเจ้าของเหรอ เด็กๆ ถูพื้น!', 'เอาออกมาให้ครบสิบสามฉบับ! ตัวจริง!'], makinFlee: ['จะพบฉันต้องนัดก่อน!', 'ยังเหลืออีก {n} ฉบับ! อ่านให้จบ!', 'อย่าให้เลือดเปื้อนโซฟาฉัน!', 'ฉันยุ่งนะ! รู้ไหมว่าฉันมีบ้านกี่หลัง', 'ทางนั้น! คนนั้นแหละค้างค่าเช่า!'], makinGuard: ['ปลายมีดลื่นไถลเหมือนโดนกระดาษกั้น ตราบใดที่มารบังคับสัญญายังเหลือ ฟันเขาไม่เข้า', 'ตรงที่โดนตีมีตราประทับแดงลอยขึ้นมาปิดแผล ต้องฉีกสัญญาก่อน'], makinWhip: ['สัญญาขาดหมดแล้วสินะ งั้นเก็บค่าไฟก่อนเลย', 'ได้ จะให้ดูว่าไฟในตรอกนี้มาจากไหน', 'ทำให้เจ้าของบ้านต้องลงมือเอง เงินมัดจำไม่คืน'],
      crabOpen: ['(ประตูลืมตา บานประตูสองข้างกางออกเหมือนก้าม)', '(ลูกบิดกลายเป็นฟัน หลังคายกขึ้นลงเหมือนกระดอง)'],
    },
    shout: { makin: ['(ง้างสายไฟที่กระชากมาไปด้านหลังแล้วฟาดลงตรงๆ)', '(สายไฟกวาดพื้นไปซ้ายแล้วตวัดกลับขวา)', '(เหวี่ยงสายไฟเหนือหัว — เข้าประชิดตัวจะไม่โดน)', '(ฟาดพื้นเปียก ประกายไฟลามไปทุกแอ่งน้ำ)'], doorcrab: ['(บานประตูสองข้างงับสลับกัน แล้วปิดกลางดังปัง)', '(เดินข้างพุ่งชนจนเต็มตรอก)', '(ยกบานประตูขึ้นแล้วกระแทกลงใต้เท้า)'] },
    rage: { makin: 'บ้านฉัน! ทั้งหมดนี่บ้านฉัน!' },
    crab: 'ที่เคาะไปไม่ใช่ประตู แต่เป็นปูบานประตู',
    wireName: 'เสาไฟต้นใหญ่', wireSub: 'สายไฟขึ้นไปชั้น 15', wireHigh: ['สายไฟยังพันอยู่บนคานสูง ต้องล้มเจ้าของตรอกนี้ก่อนถึงจะคลาย', 'แตะเสาไฟดู ข้างบนไกลๆ มีเสียงหึ่งๆ สายจะลงมาก็ต่อเมื่อเจ้าของบ้านล้มลง', 'ตะปูให้เหยียบเริ่มตอกตั้งแต่สูงสองช่วงตัว ใครบางคนถอนเฉพาะตัวล่างๆ ไป'], wireDown: 'เจ้าของบ้านล้มลงแล้ว สายไฟเส้นหนาคลายลงมาจากเสาไฟต้นใหญ่ อีก 10 นาทีจะม้วนกลับ', wireGo: 'กำสายไฟไว้แน่น ฝ่ามือชาวาบ',
    hookName: 'ห่วงเหล็กริมหน้าผา', hookSub: 'ที่เกี่ยวสายไฟจากชั้นล่าง', hookShut: ['ห่วงเหล็กริมหน้าผามีรอยสึกลึก ตอนนี้ยังไม่มีสายไฟเกี่ยวอยู่ ต้องรอให้เจ้าของบ้านชั้นล่างล้มลง', 'เลยห่วงไปมืดสนิท ไกลลงไปมีหน้าต่างสีเหลืองลอยอยู่สองสามบาน', 'แนบหูฟังมีเสียงไฟฟ้าครางขึ้นมา ยังไม่มีสายให้จับ ได้ยินว่าพนักงานลงไปทางประตูอื่น'], hookGo: 'ไถลลงไปตามสายไฟ หน้าต่างสีเหลืองใกล้เข้ามา',
    sealed: 'ตรอกมาสุดที่กำแพง หลังกำแพงมีเสียงขุดดิน (ชั้น 17 · กำลังก่อสร้าง)', plaza: 'ลานก๊อกน้ำ ชั้น 16', plazaSub: 'คนตักน้ำ ห้ามแตะต้อง',
  },
  en: {
    empty: 'House with an erased nameplate', emptySub: 'Knock and see who answers', homeOf: '{name}’s house', homeSub: 'A house that trades', mora: 'Mora’s house', moraSub: 'It smells of steamers', makin: 'The landlord’s house', makinSub: 'The only intact nameplate in the lane', tap: 'Shared tap', tapSub: 'One bucket a house, charged to the ledger',
    knock: ['(Knock, knock. Something drags inside, then stops.)', '(You knock. It sounds like bone, not wood.)', '(Knock knock. The light goes out next door instead.)', '(At your knock the door opens a hand’s width by itself.)', '(The handle is lukewarm, as if someone had just let go.)', '(You knocked three times. It rang four.)'],
    in: [
      ['The wallpaper is a different colour wherever furniture stood. Whoever lived here did not leave; they were peeled off.', 'Only nails are left on the wall. Each one shows where a name tag hung.'],
      ['The table is laid. The soup is cold, and there are three spoons. The fourth place has only a cushion.', 'You lift the lid of a rice bowl. Empty, and clean as if just washed.'],
      ['Bedding is spread out. One side still holds the shape of a person, and it is warm.', 'They slept with the deed under the pillow. The pillow is slit open. The deed is gone.'],
      ['A child’s height is marked on the post. The last line stops at an adult’s chest.', 'A notebook on the low desk has the same address written a hundred times, so as not to forget it.'],
      ['Every box has a label. The line for the new address is blank on all of them.', 'Half-tied belongings. The end of the twine is still swinging.'],
      ['The light won’t come on. In the fuse box, hair is wound where the wires should be.', 'The dead television reflects the room. In the reflection, someone is there.'],
    ],
    shopIn: {
      trader: ['Everything has two price tags. The one on top is higher.', 'The owner says to keep your shoes on. You’d be slow to run otherwise.'], medic: ['Each medicine drawer has a person’s name on it. None has the name of a drug.', 'A bitter smell. The licence on the wall has its name scratched out.'], arms: ['A plucked bowstring greets you before the owner does.', 'Every blade on the wall hangs facing the door.'], butcher: ['The cuts on the chopping block carry on into the floor.', 'Eight hooks. Nine things hanging.'], water: ['Each jar has a line marking its level. Yesterday’s line is higher.', 'Everyone lowers their voice here, so as not to startle the water.'], junk: ['The scrap is holding up the ceiling. Take one piece and the house might come down.', 'Someone is breathing among the rags. It’s the owner.'], hotel: ['One room, two sets of bedding. The sign says suite.', 'Three keys, one door.'], smith: ['The wall clock shivers with each hammer blow. It still doesn’t move.', 'Nameplates are stacked by the forge as firewood.'],
    },
    moraIn: ['Steam rises from the baskets. Beside them, behind them, people are lying down. Sleepers don’t leave this many shoes.', 'They all fell clutching their stomachs. Every plate is clean. It must have tasted good.', 'You look for somewhere to step. Not on the floor. Between the people.', 'One nameplate hangs on the inner wall. Where it was scraped, someone has carved it back with a fingernail. 「梁」.'],
    deadName: 'Fallen guest', deadLook: ['Curled around their stomach, a scrap of dumpling skin at the lip.', 'Stiff, still holding chopsticks. The hand was reaching for one more.', 'Eyes open toward the bulb on the ceiling. No light shows in them.', 'The face of someone napping. Only the breath is missing.', 'A folded paper in the pocket. "Free. Once only." The back is blank.', 'This one’s hat rests on the chest. Someone else seems to have put it there.'],
    noTime: 'No time to knock in the middle of a fight.', tapLines: ['Two of the three taps are locked. The third gives rust.', 'The padlock is engraved “Makin”. Even the water has a landlord.', 'Buckets stand in line. No people, and still no one cuts in.', 'One drop falls. It feels as if every window in the lane turned to look.'],
    ask: 'A nameplate hangs here: “Makin”. The only name in the lane that has not been scraped off. Behind the door, someone is counting paper.\nGo in and you will face the landlord.', yes: 'Open the door', no: 'Step back',
    roomIn: ['Nameplates are stacked to the ceiling along the walls. Deeds burn in the fireplace.', 'Red sofa, red wallpaper. This is the only house where the floor doesn’t creak.', 'The whole lane can be seen from the window. The ledger notes how many lights are on.'], roomOut: 'You are back in the lane. Behind you the lock turns three times.', roomEmpty: 'The landlord is out. Only the fire is home.',
    say: {
      makinCall: ['You put your thumb on the contract, didn’t you? Without reading it. Enforce!', 'A tenant walks into the owner’s house with shoes on? Boys, clean the floor!', 'Bring out all thirteen copies! The originals!'], makinFlee: ['Make an appointment!', '{n} copies left! Read to the end!', 'No blood on my sofa!', 'I’m busy! Do you know how many houses I own?', 'Over there! That one’s behind on the rent!'], makinGuard: ['Your edge slides off as if stopped by paper. While his contract enforcers stand, you can’t really cut him.', 'A red seal rises where you struck and closes the wound. The contracts must be torn up first.'], makinWhip: ['So the contracts are all torn. Then let’s start with the electricity bill.', 'Fine. I’ll show you where this lane gets its power.', 'Making the landlord come in person. You’ve lost your deposit.'],
      crabOpen: ['(The door opens its eyes. Both panels spread like claws)', '(The handle turns into teeth, and the roof heaves like a shell)'],
    },
    shout: { makin: ['(He draws the torn wire back over his shoulder and brings it straight down)', '(The wire sweeps the floor one way, then back)', '(He whirls the wire overhead — it can’t reach you up close)', '(He strikes the wet floor. Sparks jump to every puddle)'], doorcrab: ['(One panel slams, then the other, then both meet in the middle)', '(It charges sideways, filling the lane)', '(It lifts a door high and slams it down at your feet)'] },
    rage: { makin: 'My house! They’re all my houses!' },
    crab: 'That was not a door you knocked on. It was the door crab.',
    wireName: 'The great utility pole', wireSub: 'The wire up to floor 15', wireHigh: ['The wire is still coiled on the high crossbar. It comes loose only when the master of this lane falls.', 'You put a hand on the pole. Far above, it hums. The landlord has to fall before the wire comes down.', 'The climbing pegs start at twice your height. Someone pulled out just the lower ones.'], wireDown: 'The landlord has fallen. A thick wire uncoils from the great pole. It winds back up in 10 minutes.', wireGo: 'You wrap the wire around your hands. Your palms tingle.',
    hookName: 'Iron ring at the cliff’s edge', hookSub: 'Where the wire from below catches', hookShut: ['The iron ring at the edge is worn deep. No wire hangs from it now. It catches when the landlord below falls.', 'Past the ring it is pitch black. Far down, a few yellow windows float.', 'Listen close and electricity moans up at you. There’s no line to hold yet. The staff are said to go down by another door.'], hookGo: 'You slide down the wire. The yellow windows come closer.',
    sealed: 'The lane ends in a wall here. Someone is shovelling on the other side. (Floor 17 · under construction)', plaza: 'Tap yard, floor 16', plazaSub: 'No one touches those who draw water',
  },
};
