// 210차 글자: 도시마다 다른 행인의 말 · 혼잣말 · 살펴보기 (그 나라 말 말풍선이 섞인다) · 뉴욕 무장 갱단원 · 15층 낭떠러지
import type { City } from './nation.ts';
import { BB_NATIVE, BB_STREET } from './i311.ts'; // 311차 바바오요

type Lang = 'ko' | 'th' | 'en';
/** 행인 · 시민(회사원 · 학생 …)을 살펴볼 때의 한 줄 — 도시마다 차림이 다르다 */
export interface CityLook {
  passer: string[]; tourist: string[];
  office: string; student: string; auntie: string; elder: string; worker: string; bouncer: string; rider: string; vendor: string;
}
export interface CityText {
  /** 말을 걸었을 때 */
  talk: string[];
  /** 지나가며 혼잣말 (말풍선) */
  mutter: string[];
  /** 관광객의 말 (말 걸기 · 혼잣말 모두) */
  tour: string[];
  look: CityLook;
}

/**
 * 그 도시 사람들이 제 나라 말로 하는 혼잣말 — 화면 글자가 무엇이든 그대로 보인다 (방콕은 태국어 · 서울은 한국어 · 홍콩은 광둥어 · 파리는 프랑스어 · 뉴욕은 영어).
 * 번역하지 않는다: 낯선 도시의 소리 그대로
 */
export const NATIVE: Record<City, string[]> = {
  bkk: ['ร้อนจังเลยวันนี้', 'กินข้าวยัง', 'รถติดอีกแล้ว', 'ไม่เป็นไร ๆ', 'เดี๋ยวฝนก็ตก', 'ไปไหนมาจ๊ะ', 'แพงจัง ลดได้ไหม', 'ใจเย็น ๆ นะ', 'อร่อยมากเลย', 'เหนื่อยจัง อยากกลับบ้าน'],
  seoul: ['아 진짜 배고파', '오늘 회식 각이다', '막차 몇 시였지', '헐, 대박', '아이고 허리야', '커피 한 잔 해야겠다', '월요일 너무 싫다', '택시 왜 이렇게 안 잡혀', '오늘도 수고했다, 나', '아 맞다, 택배'],
  hk: ['好熱呀', '食咗飯未呀', '唔該借借', '今日好忙呀', '又落雨喇', '幾多錢呀？', '早晨', '搞掂未呀', '好攰呀', '飲茶先啦'],
  paris: ['Oh là là…', 'Encore une grève ?', 'Il fait beau aujourd’hui', 'Pardon, pardon', 'Bon, j’y vais', 'C’est pas possible…', 'Un petit café ?', 'Le métro est bondé', 'Bof.', 'Allez, courage'],
  dubai: ['الجو حار وايد اليوم', 'شلونك؟', 'يلا نروح', 'إن شاء الله', 'ما عليه', 'زحمة وايد', 'وين السيارة؟', 'خلاص، يلا', 'الحمد لله', 'كم السعر؟'], baba: BB_NATIVE, // 230차 걸프 아랍어
  nyc: ['Excuse me, coming through.', 'Is the train even running?', 'Rent is insane.', 'Nice day, huh?', 'Grab a slice?', 'Watch it, buddy.', 'Can’t find a cab anywhere.', 'This city never sleeps.', 'Ugh, Mondays.', 'Have a good one.'],
};

export const X210_CITY: Record<Lang, Record<City, CityText>> = {
  ko: {
    bkk: {
      talk: ['더운데 어디 가세요?', 'BTS 역이 어느 쪽이더라… 아속 쪽이었나.', '요즘 이 소이는 밤에 다니지 마세요.', '저 가게 국수 맛있어요. 줄 서는 데는 다 이유가 있죠.', '…네? 저요?', '스콜 오겠네. 하늘 색이 바뀌었어요.', '툭툭 탈 거면 값부터 정하고 타세요.', '편의점 에어컨 쐬러 가는 길이에요.', '수쿰빗은 걷는 게 차보다 빨라요.', '마이 뻰 라이. 괜찮아요, 다 괜찮아요.'],
      mutter: ['오늘도 34도래.', '찹쌀밥 하나 사 갈까…', '오토바이 택시 부를까 말까.', '아, 우산 두고 왔다.', '월급날까지 며칠이더라.', '저녁은 쏨땀이다.', '에어컨 바람 아래 서 있고 싶다.', '소이 안쪽은 좀 시원하려나.', '얼음 커피 하나 더.', '오늘은 사원에 들러야지.'],
      tour: ['실례지만… 사원은 몇 시에 닫아요?', '툭툭이 300바트래요. 비싼 거죠?', '이거 맵지 않죠? 정말 안 맵죠?', '야시장은 저쪽 맞아요?', '코끼리 바지 하나 더 살까 봐요.', '에어컨 있는 카페 아세요?', '망고 찹쌀밥 처음 먹어 봐요!', '길에서 사진 찍어도 돼요?'],
      look: {
        passer: ['땀에 젖은 셔츠를 펄럭이며 걷는다. 손에는 얼음 든 비닐봉지 음료.', '휴대폰을 보며 걷다가 오토바이를 아슬아슬하게 피한다.', '양산을 쓰고 그늘만 골라 디딘다.', '슬리퍼 차림으로 노점 앞을 기웃거린다.', '목에 작은 부적 목걸이를 걸었다.'],
        tourist: ['배낭에 코끼리 바지. 지도를 거꾸로 들고 있다.', '선크림을 잔뜩 발랐는데도 이마가 벌겋게 탔다.'],
        office: '흰 셔츠에 검은 바지, 사원증 목걸이. 손에 든 얼음 커피가 녹아 간다.',
        student: '흰 교복 셔츠. 친구들과 꼬치 한 봉지를 나눠 먹는다.',
        auntie: '헐렁한 꽃무늬 원피스에 장바구니. 흥정할 준비가 끝난 얼굴이다.',
        elder: '밝은 셔츠에 챙 넓은 모자. 사원 쪽으로 천천히 걷는다.',
        worker: '먼지 앉은 작업복에 수건을 목에 둘렀다. 안전모 아래로 땀이 흐른다.',
        bouncer: '목이 굵다. 바 입구 쪽을 힐끗거리며 팔짱을 꼈다.',
        rider: '번호가 찍힌 주황 조끼. 헬멧을 팔에 걸고 손님을 기다린다.',
        vendor: '기름 묻은 앞치마에 농 모자. 숯불 앞에서 부채질을 멈추지 않는다.',
      },
    },
    seoul: {
      talk: ['2호선 타려면 어느 출구로 가야 해요?', '저 지금 좀 바빠서요… 죄송해요.', '이 근처 국밥집 진짜 괜찮아요. 해장엔 거기예요.', '…저 부르신 거예요?', '오늘 미세먼지 나쁨이래요. 마스크 챙기세요.', '강남역은 쭉 가다가 사거리에서 오른쪽이요.', '회식만 아니면 일찍 들어가는 건데.', '공유 자전거 빌릴까 고민 중이에요.', '버스 놓쳤어요. 다음 거 12분 뒤래요.', '여기는 원래 늘 공사 중이에요. 평생.'],
      mutter: ['아, 점심 뭐 먹지.', '오늘 야근 확정이다.', '부장님 전화 또 왔네.', '카드값 나가는 날은 왜 이렇게 빨리 오지.', '아메리카노 한 잔 더.', '주말엔 무조건 잔다.', '택배 왔으려나.', '날씨 왜 이래, 진짜.', '퇴근까지 세 시간…', '오늘 치킨 시킬까.'],
      tour: ['실례지만, 궁궐 가는 버스 어디서 타요?', '한복 빌리는 데 아세요?', '이 떡볶이 너무 매워요…', '지하철 환승이 미로 같아요.', '편의점 라면 먹어 보고 싶었어요!', '이 골목 사진 찍어도 돼요?', '교통카드 어디서 충전해요?', '야경 보려면 어디로 가요?'],
      look: {
        passer: ['무선 이어폰을 꽂고 빠르게 걷는다. 신호가 바뀌기 전에 건너려는 걸음이다.', '테이크아웃 커피를 들고 휴대폰 지도를 들여다본다.', '등에 멘 백팩이 묵직하다. 노트북이 들었겠지.', '가방에 작은 인형 키링이 네댓 개 달렸다.', '마스크를 턱에 걸친 채 통화 중이다.'],
        tourist: ['빌린 한복을 입고 사진 찍을 자리를 찾는다.', '쇼핑백을 양손 가득 들고 지하철 출구를 헤맨다.'],
        office: '짙은 정장에 사원증 목걸이. 엘리베이터 기다릴 시간까지 셈하는 얼굴이다.',
        student: '남색 교복 재킷에 학원 가방. 컵떡볶이를 든 손이 바쁘다.',
        auntie: '선캡에 꽃무늬 조끼. 장바구니 카트를 덜덜 끈다.',
        elder: '원색 등산복에 등산모. 지팡이 대신 등산 스틱을 짚었다.',
        worker: '형광 조끼에 안전모. 공사장 펜스 앞에서 장갑을 턴다.',
        bouncer: '검은 정장에 무전기 이어폰. 클럽 줄을 손짓 하나로 정리한다.',
        rider: '밝은색 재킷에 헬멧. 휴대폰 거치대에 배달 지도가 떠 있다.',
        vendor: '포장마차 앞치마. 어묵 국물 국자를 내려놓지 않는다.',
      },
    },
    hk: {
      talk: ['지하철역은 저 육교 건너서예요.', '실례지만 바빠요. 다음에요.', '저 찻집 밀크티는 꼭 마셔 보세요.', '…나 말이에요? 바쁜데.', '트램 타 봤어요? 2층 맨 앞자리가 명당이에요.', '태풍 신호 올라가면 가게가 다 닫아요.', '딤섬은 아침 일찍 가야 자리가 있어요.', '코즈웨이베이는 주말에 사람이 두 배예요.', '여기 월세 들으면 놀라실 거예요.', '에스컬레이터는 오른쪽에 서세요.'],
      mutter: ['또 비 오네.', '점심은 완탕면이다.', '이 동네에 내 집은 언제 생기나.', '페리 타고 바람이나 쐬고 싶다.', '야근 수당은 언제 나오려나.', '밀크티 덜 달게 해 달랄걸.', '습해서 머리가 다 붙네.', '이번 주말엔 마작 안 한다. 진짜로.', '트램 또 꽉 찼네.', '저녁엔 국수 한 그릇.'],
      tour: ['실례지만, 피크 트램은 어디서 타요?', '딤섬 맛집 아세요?', '트램 요금은 내릴 때 내요?', '야경 쇼는 몇 시예요?', '이 간판들 진짜 영화 같아요.', '페리 선착장 가는 길 아세요?', '밀크티 어디가 맛있어요?', '여기 계단 너무 많아요…'],
      look: {
        passer: ['양손에 쇼핑백. 좁은 인도에서도 속도를 줄이지 않는다.', '접이식 우산을 늘 쥐고 다닌다. 비는 언제든 온다.', '휴대폰 두 대를 번갈아 본다.', '사람 틈을 물고기처럼 빠져나간다.', '목에 건 옥 펜던트가 햇빛에 반짝인다.'],
        tourist: ['카메라를 목에 걸고 간판 숲을 올려다본다.', '딤섬집 대기표를 쥐고 자꾸 시계를 본다.'],
        office: '얇은 셔츠에 느슨한 넥타이. 점심 줄 서기라면 누구에게도 안 진다.',
        student: '흰 교복에 단정한 머리. 문제집을 펼친 채 걷는다.',
        auntie: '꽃무늬 셔츠에 시장 비닐봉지 가득. 생선 값을 깎고 온 얼굴이다.',
        elder: '아침 체조를 마친 듯한 헐렁한 바지. 새장을 들고 산책한다.',
        worker: '대나무 비계를 타던 손이다. 안전띠가 허리에 감겨 있다.',
        bouncer: '검은 셔츠 소매를 걷어 올렸다. 노래방 입구를 막고 섰다.',
        rider: '배달 가방을 등에 졌다. 언덕길에서도 숨이 차지 않는다.',
        vendor: '김이 오르는 찜통 옆. 앞치마에 동전 주머니가 달렸다.',
      },
    },
    paris: {
      talk: ['봉주르. 아, 길 찾으세요?', '메트로가 또 파업이래요.', '저 빵집 바게트는 아침에 사야 해요.', '…저한테 말을 거신 건가요?', '센강 따라 걸으면 금방이에요.', '실례지만 지금은 좀 바빠요.', '카페 테라스는 자리 잡기 전쟁이에요.', '여기선 "봉주르"가 먼저예요. 그게 예의죠.', '오늘 비 온대요. 그래도 다들 우산 안 써요.', '미술관 줄은 이른 아침에 짧아요.'],
      mutter: ['크루아상 하나 더 살걸.', '또 지하철이 멈췄네.', '오늘 저녁 와인은 뭘로 하지.', '월요일 아침은 늘 길어.', '센강 바람이 차네.', '집세가 또 올랐어.', '해 드는 테라스 자리 없나.', '이 동네 주인은 비둘기야.', '점심은 길게, 일은 짧게.', '바캉스까지 몇 주 남았지.'],
      tour: ['실례지만, 탑은 어느 쪽이에요?', '미술관 줄이 너무 길어요…', '크루아상 맛집 아세요?', '메트로 표는 어디서 사요?', '센강 유람선은 어디서 타요?', '이 카페 테라스, 앉아도 돼요?', '봉주르! …제가 맞게 말했죠?', '골목이 다 그림 같아요.'],
      look: {
        passer: ['긴 코트에 스카프를 두 번 감았다. 바게트가 가방 밖으로 삐져나왔다.', '종이책을 읽으며 걷는다. 부딪히기 직전에야 고개를 든다.', '자전거를 끌고 빨간불에 그냥 건넌다.', '작은 개를 데리고 산책 중이다. 개가 주인보다 당당하다.', '테라스 빈자리를 매의 눈으로 찾는다.'],
        tourist: ['미술관 지도를 펼친 채 길 한가운데 섰다.', '셀카봉을 들고 탑이 보이는 각도를 찾는다.'],
        office: '몸에 꼭 맞는 짙은 정장. 담배 한 대 피울 시간만큼만 서 있다.',
        student: '천 가방에 책이 가득. 커피 한 잔으로 오후를 버틸 얼굴이다.',
        auntie: '장바구니 카트에 대파와 꽃 한 다발. 시장 상인과 이름을 부르는 사이다.',
        elder: '트위드 재킷에 베레모. 벤치에 앉아 신문을 반으로 접는다.',
        worker: '파란 작업복에 페인트 자국. 사다리를 어깨에 멨다.',
        bouncer: '검은 코트에 무표정. 클럽 문 앞에서 고개만 젓는다.',
        rider: '배달 가방을 멘 자전거 기사. 자갈길에서도 속도를 줄이지 않는다.',
        vendor: '크레프 철판 앞. 반죽을 펴는 손목이 기계처럼 정확하다.',
      },
    },
    nyc: {
      talk: ['지하철이요? 저 계단으로 내려가요. 급행인지 꼭 보고 타요.', '미안해요, 지금 바빠서요.', '피자 한 조각은 저 모퉁이가 제일 나아요.', '…나한테 하는 말이야?', '공원을 가로질러 가면 빨라요.', '여기 월세 얘기는 꺼내지도 마세요.', '택시는 손을 높이 드세요. 더 높이요.', '관광객이세요? 가방은 앞으로 메세요.', '저 사이렌요? 여기선 배경음악이에요.', '좋은 하루 보내요. 진심으로요.'],
      mutter: ['커피값이 또 올랐네.', '열차 지연이래. 또.', '저녁은 핫도그로 때우자.', '이 도시는 쉬는 날이 없어.', '월세 내면 남는 게 없다.', '택시가 하나도 안 잡히네.', '오늘 공원에 다람쥐 많다.', '내일은 일찍 일어나야지. 아마도.', '베이글 하나만 더.', '저 건물 또 올라가네.'],
      tour: ['실례지만, 전망대는 어느 쪽이에요?', '지하철 업타운이 어느 방향이에요?', '피자 한 조각에 이 가격이에요?', '여기서 그 광장까지 걸어갈 수 있어요?', '공원에서 체스 하는 분들 사진 찍어도 될까요?', '택시가 안 서요…', '브루클린 다리는 어떻게 가요?', '건물들이 너무 높아서 목이 아파요.'],
      look: {
        passer: ['한 손엔 커피, 한 손엔 휴대폰. 걷는 속도가 말하는 속도의 두 배다.', '헤드폰을 쓰고 리듬을 타며 걷는다.', '정장에 운동화. 구두는 가방 안에 들었다.', '신호 따위 보지 않고 건넌다.', '피자 상자를 들고 서두른다. 아직 따뜻해 보인다.'],
        tourist: ['고층 빌딩을 올려다보다 사람들과 자꾸 부딪힌다.', '지하철 노선도를 펼치고 업타운인지 다운타운인지 고민한다.'],
        office: '구겨진 셔츠에 운동화. 계단을 뛰어 내려온 얼굴이다.',
        student: '대학 후드티에 백팩. 커피컵에 이름이 틀리게 적혀 있다.',
        auntie: '장바구니 카트를 끌고 버스 정류장으로. 운전기사와 아는 사이다.',
        elder: '야구 모자에 바람막이. 공원 체스판 쪽으로 걸어간다.',
        worker: '형광 조끼에 안전모. 맨홀 옆으로 김이 오른다.',
        bouncer: '검은 점퍼에 팔짱. 줄 선 사람들의 신분증을 훑는다.',
        rider: '전기 자전거 배달 기사. 보온 가방이 등 뒤에서 덜컹인다.',
        vendor: '푸드 카트 옆. 냅킨 뭉치를 집어 주는 손이 빠르다.',
      },
    },
    dubai: { // 230차 두바이 (마리나 · JBR · 팜)
      talk: ['여기서 태어난 사람은 열에 하나예요. 나머지는 다 어디선가 왔죠.', '한여름엔 낮에 밖에 안 나가요. 몰에서 걷고, 몰에서 먹고, 몰에서 운동해요.', '마리나는 저녁이 진짜예요. 해 지면 다들 밖으로 나와요.', '전철이 택시보다 시원해요. 금색 칸은 비싸니까 타지 마세요.', '공공장소에서 너무 붙어 다니면 눈총 받아요. 여기 사람들은 점잖아요.', '모스크 앞 냉수기 물은 공짜예요. 그냥 드세요.', '사막 사파리 가 보세요. 모래 언덕에서 차가 미끄러지는 게 롤러코스터예요.', '금요일 점심은 다들 늦게 먹어요. 기도 끝나고요.', '월세는 일 년 치를 수표로 미리 내요. 그게 제일 무서워요.', '날씨 얘긴 하지 마세요. 덥다, 아주 덥다, 너무 덥다 — 그 셋뿐이에요.', '해변에선 수영복 괜찮아요. 몰에 들어갈 땐 어깨랑 무릎은 가려 주세요.'],
      mutter: ['에어컨 바람에 감기 걸리겠네.', '주차 자리가 또 없어…', '배달은 왜 이렇게 안 와.', '오늘 52도래, 52도.', '월급 들어오면 금이나 좀 사 둘까.', '저 탑은 언제 다 짓나.', '모래바람 오기 전에 빨래 걷어야 하는데.', '아, 휴대폰이 뜨거워서 꺼졌어.', '샤와르마 하나만 먹고 가자.', '비자 갱신에 또 무슨 서류가 필요하대.', '바다나 좀 보고 가야지.'],
      tour: ['사진 한 장만 찍어 주실래요? 뒤에 탑이 다 나오게요.', '여기 진짜 덥네요. 목욕탕 같아요.', '금시장이 이쪽인가요? 아, 거긴 데이라구나.', '그 섬이 야자수 모양이라던데, 여기선 안 보이네요.', '부가세 환급은 공항 어디서 받아요?', '이 수상택시 타면 팜까지 가요?'],
      look: {
        passer: ['반팔에 선글라스, 손에는 얼음 커피. 그늘만 골라 걷는다.', '흰 칸두라 자락이 바람에 날린다. 휴대폰을 귀에 대고 아랍어로 빠르게 말한다.', '검은 아바야 소매 끝에 금실 수가 놓였다. 향이 먼저 지나간다.'],
        tourist: ['모자 아래로 빨갛게 탄 코. 지도 앱을 들고 해를 등진 쪽으로만 걷는다.', '쇼핑백 네 개를 한 손에 쥐었다. 다른 손엔 대추야자 상자.'],
        office: '얇은 정장 재킷을 팔에 걸쳤다. 사원증 끈이 목에 땀으로 붙었다.',
        student: '교복 위에 얇은 카디건. 에어컨 센 교실에서 막 나온 얼굴이다.',
        auntie: '알록달록한 히잡에 장바구니. 대추야자 값을 휴대폰으로 견준다.',
        elder: '흰 칸두라에 지팡이. 염주를 한 알씩 넘기며 바다 쪽을 본다.',
        worker: '주황 조끼에 챙 넓은 모자, 목에 젖은 수건. 점심 그늘을 찾는 중이다.',
        bouncer: '검은 정장에 이어피스. 문 앞에서 사람의 신발부터 본다.',
        rider: '배달 오토바이 뒤 상자에 얼음 봉지가 비친다. 헬멧 속이 사우나다.',
        vendor: '카락 차이를 나르는 쟁반. 작은 종이컵 열두 개가 한 번도 흔들리지 않는다.',
      },
    }, baba: BB_STREET.ko,
  },
  th: {
    bkk: {
      talk: ['ร้อนแบบนี้จะไปไหนเหรอ', 'สถานี BTS ไปทางไหนนะ… ทางอโศกหรือเปล่า', 'ช่วงนี้อย่าเดินซอยนี้ตอนกลางคืนนะ', 'ร้านก๋วยเตี๋ยวนั้นอร่อย คนต่อคิวก็มีเหตุผล', '…หา? ฉันเหรอ', 'ฝนกำลังจะเทแล้ว สีท้องฟ้าเปลี่ยนไปแล้ว', 'จะนั่งตุ๊กตุ๊กให้ตกลงราคาก่อนนะ', 'กำลังไปตากแอร์ในร้านสะดวกซื้อ', 'สุขุมวิทเดินเร็วกว่ารถอีก', 'ไม่เป็นไร ทุกอย่างไม่เป็นไร'],
      mutter: ['วันนี้ก็ 34 องศาอีกแล้ว', 'ซื้อข้าวเหนียวสักห่อดีไหม…', 'เรียกวินดีไหมนะ', 'ลืมร่มอีกแล้ว', 'อีกกี่วันเงินเดือนออก', 'เย็นนี้กินส้มตำ', 'อยากยืนใต้แอร์', 'ในซอยจะเย็นกว่าไหมนะ', 'กาแฟเย็นอีกแก้ว', 'วันนี้แวะวัดดีกว่า'],
      tour: ['ขอโทษนะ วัดปิดกี่โมง', 'ตุ๊กตุ๊กบอก 300 บาท แพงไหม', 'อันนี้ไม่เผ็ดใช่ไหม ไม่เผ็ดจริง ๆ นะ', 'ตลาดกลางคืนไปทางนั้นใช่ไหม', 'ซื้อกางเกงช้างอีกตัวดีกว่า', 'รู้จักคาเฟ่ที่มีแอร์ไหม', 'เพิ่งเคยกินข้าวเหนียวมะม่วงครั้งแรก!', 'ถ่ายรูปบนถนนได้ไหม'],
      look: {
        passer: ['เดินพลางพัดเสื้อที่ชุ่มเหงื่อ มือถือถุงน้ำใส่น้ำแข็ง', 'ก้มดูมือถือ หลบมอเตอร์ไซค์ได้หวุดหวิด', 'กางร่มกันแดด เลือกเหยียบแต่ที่ร่ม', 'ใส่รองเท้าแตะ ชะเง้อดูแผงลอย', 'ห้อยพระเล็ก ๆ ที่คอ'],
        tourist: ['สะพายเป้ใส่กางเกงช้าง ถือแผนที่กลับหัว', 'ทาครีมกันแดดเต็มที่แต่หน้าผากก็ยังแดงไหม้'],
        office: 'เสื้อขาวกางเกงดำ ห้อยบัตรพนักงาน กาแฟเย็นในมือกำลังละลาย',
        student: 'เสื้อนักเรียนสีขาว แบ่งลูกชิ้นถุงเดียวกับเพื่อน',
        auntie: 'ชุดลายดอกหลวม ๆ ถือตะกร้า หน้าพร้อมต่อราคาเต็มที่',
        elder: 'เสื้อสีสด หมวกปีกกว้าง เดินช้า ๆ ไปทางวัด',
        worker: 'ชุดทำงานฝุ่นจับ ผ้าขนหนูพาดคอ เหงื่อไหลใต้หมวกนิรภัย',
        bouncer: 'คอหนา กอดอกชำเลืองไปทางหน้าบาร์',
        rider: 'เสื้อกั๊กสีส้มมีเบอร์ คล้องหมวกกันน็อกรอผู้โดยสาร',
        vendor: 'ผ้ากันเปื้อนเปื้อนน้ำมัน หมวกงอบ พัดเตาถ่านไม่หยุด',
      },
    },
    seoul: {
      talk: ['จะขึ้นรถไฟใต้ดินสาย 2 ต้องไปทางออกไหนคะ', 'ขอโทษนะ ตอนนี้รีบอยู่', 'ร้านซุปข้าวแถวนี้ดีมาก แก้แฮงก์ต้องที่นั่น', '…เรียกฉันเหรอ', 'วันนี้ฝุ่นละอองแย่ พกหน้ากากด้วยนะ', 'สถานีคังนัมเดินตรงไปแล้วเลี้ยวขวาที่สี่แยก', 'ถ้าไม่มีกินเลี้ยงบริษัทก็กลับบ้านเร็วแล้ว', 'กำลังคิดว่าจะเช่าจักรยานสาธารณะดีไหม', 'ตกรถเมล์ คันต่อไปอีก 12 นาที', 'แถวนี้ก่อสร้างตลอด ทั้งชีวิต'],
      mutter: ['เที่ยงนี้กินอะไรดี', 'คืนนี้ต้องทำโอทีแน่ ๆ', 'หัวหน้าโทรมาอีกแล้ว', 'ทำไมถึงวันจ่ายบัตรเครดิตเร็วจัง', 'อเมริกาโน่อีกแก้ว', 'เสาร์อาทิตย์นอนอย่างเดียว', 'พัสดุมาหรือยังนะ', 'อากาศเป็นอะไรเนี่ย', 'อีกสามชั่วโมงเลิกงาน…', 'คืนนี้สั่งไก่ทอดดีไหม'],
      tour: ['ขอโทษนะ รถเมล์ไปพระราชวังขึ้นที่ไหน', 'รู้จักร้านเช่าฮันบกไหม', 'ต๊อกบกกีเผ็ดมาก…', 'เปลี่ยนสายรถไฟใต้ดินเหมือนเขาวงกต', 'อยากกินรามยอนร้านสะดวกซื้อมานานแล้ว!', 'ถ่ายรูปซอยนี้ได้ไหม', 'เติมบัตรโดยสารที่ไหน', 'จะดูวิวกลางคืนต้องไปไหน'],
      look: {
        passer: ['ใส่หูฟังไร้สาย เดินเร็วเหมือนจะข้ามให้ทันก่อนไฟเปลี่ยน', 'ถือกาแฟใส่แก้ว ก้มดูแผนที่ในมือถือ', 'เป้หนักอึ้ง คงมีโน้ตบุ๊ก', 'กระเป๋าห้อยพวงกุญแจตุ๊กตาสี่ห้าตัว', 'หน้ากากเกี่ยวคาง คุยโทรศัพท์อยู่'],
        tourist: ['ใส่ฮันบกที่เช่ามา หามุมถ่ายรูป', 'หิ้วถุงช้อปปิ้งเต็มสองมือ หลงทางออกรถไฟใต้ดิน'],
        office: 'สูทสีเข้ม ห้อยบัตรพนักงาน หน้าตาคำนวณแม้กระทั่งเวลารอลิฟต์',
        student: 'เสื้อแจ็กเก็ตนักเรียนสีกรม กระเป๋าโรงเรียนกวดวิชา มือถือต๊อกบกกีเป็นแก้ว',
        auntie: 'หมวกกันแดด เสื้อกั๊กลายดอก ลากรถเข็นจ่ายตลาด',
        elder: 'ชุดปีนเขาสีสด หมวกเดินป่า ใช้ไม้เท้าเดินป่าแทนไม้เท้า',
        worker: 'เสื้อกั๊กสะท้อนแสง หมวกนิรภัย ปัดถุงมือหน้ารั้วไซต์งาน',
        bouncer: 'สูทดำ หูฟังวิทยุ จัดแถวหน้าคลับด้วยการโบกมือแค่ครั้งเดียว',
        rider: 'แจ็กเก็ตสีสดกับหมวกกันน็อก หน้าจอมือถือบนแท่นยึดแสดงแผนที่ส่งของ',
        vendor: 'ผ้ากันเปื้อนรถเข็นริมทาง ไม่ยอมวางทัพพีน้ำซุปลูกชิ้นปลา',
      },
    },
    hk: {
      talk: ['สถานีรถไฟใต้ดินอยู่ข้ามสะพานลอยนั่น', 'ขอโทษ รีบอยู่ ไว้คราวหน้า', 'ชานมร้านนั้นต้องลองให้ได้', '…หมายถึงฉันเหรอ กำลังรีบอยู่นะ', 'เคยนั่งรถรางไหม แถวหน้าชั้นสองคือที่ดีที่สุด', 'ถ้าสัญญาณพายุขึ้น ร้านปิดหมด', 'ติ่มซำต้องไปแต่เช้าถึงจะมีที่', 'คอสเวย์เบย์วันหยุดคนเยอะเป็นสองเท่า', 'ได้ยินค่าเช่าแถวนี้แล้วจะตกใจ', 'บนบันไดเลื่อนยืนชิดขวานะ'],
      mutter: ['ฝนตกอีกแล้ว', 'เที่ยงนี้บะหมี่เกี๊ยว', 'เมื่อไหร่จะมีบ้านของตัวเองแถวนี้', 'อยากนั่งเรือข้ามฟากรับลม', 'ค่าโอทีจะออกเมื่อไหร่', 'น่าจะสั่งชานมหวานน้อย', 'ชื้นจนผมติดกันหมด', 'สุดสัปดาห์นี้ไม่เล่นไพ่นกกระจอก จริง ๆ', 'รถรางเต็มอีกแล้ว', 'เย็นนี้บะหมี่สักชาม'],
      tour: ['ขอโทษนะ รถรางขึ้นเขาขึ้นที่ไหน', 'รู้จักร้านติ่มซำอร่อยไหม', 'ค่ารถรางจ่ายตอนลงใช่ไหม', 'โชว์แสงสีกลางคืนกี่โมง', 'ป้ายพวกนี้เหมือนในหนังเลย', 'ไปท่าเรือเฟอร์รีทางไหน', 'ชานมร้านไหนอร่อย', 'บันไดเยอะมาก…'],
      look: {
        passer: ['ถือถุงช้อปปิ้งสองมือ ทางเท้าแคบก็ไม่ลดความเร็ว', 'ถือร่มพับติดมือตลอด ฝนมาได้ทุกเมื่อ', 'สลับดูมือถือสองเครื่อง', 'แหวกคนผ่านไปเหมือนปลา', 'จี้หยกที่คอวาวต้องแดด'],
        tourist: ['ห้อยกล้อง แหงนมองป่าป้ายร้าน', 'กำบัตรคิวร้านติ่มซำ ดูนาฬิกาไม่หยุด'],
        office: 'เสื้อเชิ้ตบาง เนกไทหลวม เรื่องต่อคิวมื้อเที่ยงไม่แพ้ใคร',
        student: 'ชุดนักเรียนสีขาว ผมเรียบร้อย เดินไปเปิดหนังสือแบบฝึกหัดไป',
        auntie: 'เสื้อลายดอก ถุงตลาดเต็มมือ หน้าเหมือนเพิ่งต่อราคาปลามา',
        elder: 'กางเกงหลวมเหมือนเพิ่งรำมวยจีนเสร็จ ถือกรงนกเดินเล่น',
        worker: 'มือที่เคยปีนนั่งร้านไม้ไผ่ เข็มขัดนิรภัยพันเอว',
        bouncer: 'พับแขนเสื้อดำขึ้น ยืนขวางหน้าคาราโอเกะ',
        rider: 'สะพายกระเป๋าส่งอาหาร ขึ้นเนินก็ไม่หอบ',
        vendor: 'ข้างซึ้งนึ่งควันโขมง ผ้ากันเปื้อนมีกระเป๋าใส่เหรียญ',
      },
    },
    paris: {
      talk: ['บงชูร์ อ้อ หาทางอยู่เหรอ', 'รถไฟใต้ดินนัดหยุดงานอีกแล้ว', 'บาแก็ตร้านนั้นต้องซื้อตอนเช้า', '…คุยกับฉันอยู่หรือเปล่า', 'เดินเลียบแม่น้ำแซนไปเดี๋ยวก็ถึง', 'ขอโทษนะ ตอนนี้ยุ่งอยู่', 'ที่นั่งหน้าคาเฟ่ตรงระเบียงนี่ต้องแย่งกันสุด ๆ', 'ที่นี่ต้องพูด "บงชูร์" ก่อน นั่นคือมารยาท', 'วันนี้ฝนจะตก แต่ไม่มีใครกางร่ม', 'ไปพิพิธภัณฑ์แต่เช้าตรู่คิวจะสั้นนะ'],
      mutter: ['น่าจะซื้อครัวซองต์อีกชิ้น', 'รถไฟใต้ดินหยุดอีกแล้ว', 'เย็นนี้ไวน์อะไรดี', 'เช้าวันจันทร์ยาวเสมอ', 'ลมแม่น้ำแซนหนาวจัง', 'ค่าเช่าขึ้นอีกแล้ว', 'มีเทอร์เรซที่แดดส่องไหม', 'เจ้าของย่านนี้คือนกพิราบ', 'มื้อเที่ยงยาว งานสั้น', 'อีกกี่สัปดาห์จะได้ไปพักร้อน'],
      tour: ['ขอโทษนะ หอคอยไปทางไหน', 'คิวพิพิธภัณฑ์ยาวมาก…', 'รู้จักร้านครัวซองต์อร่อยไหม', 'ซื้อตั๋วเมโทรที่ไหน', 'ล่องเรือแม่น้ำแซนขึ้นที่ไหน', 'นั่งเทอร์เรซคาเฟ่นี้ได้ไหม', 'บงชูร์! …พูดถูกไหม', 'ทุกซอยเหมือนภาพวาด'],
      look: {
        passer: ['เสื้อโค้ตยาว พันผ้าพันคอสองรอบ บาแก็ตโผล่จากกระเป๋า', 'อ่านหนังสือเล่มขณะเดิน เงยหน้าก่อนชนนิดเดียว', 'จูงจักรยานข้ามไฟแดงหน้าตาเฉย', 'พาหมาตัวเล็กเดินเล่น หมาดูมั่นใจกว่าเจ้าของ', 'จ้องหาที่ว่างในเทอร์เรซด้วยสายตาเหยี่ยว'],
        tourist: ['กางแผนที่พิพิธภัณฑ์ยืนกลางทาง', 'ถือไม้เซลฟี่หามุมที่เห็นหอคอย'],
        office: 'สูทสีเข้มพอดีตัว ยืนนานแค่สูบบุหรี่หนึ่งมวน',
        student: 'กระเป๋าผ้าเต็มไปด้วยหนังสือ หน้าตาจะอยู่ทั้งบ่ายด้วยกาแฟแก้วเดียว',
        auntie: 'รถเข็นจ่ายตลาดมีต้นหอมกับดอกไม้หนึ่งช่อ เรียกแม่ค้าด้วยชื่อ',
        elder: 'แจ็กเก็ตทวีด หมวกเบเร่ต์ นั่งพับครึ่งหนังสือพิมพ์บนม้านั่ง',
        worker: 'ชุดทำงานสีน้ำเงินเปื้อนสี แบกบันไดบนบ่า',
        bouncer: 'โค้ตดำ หน้านิ่ง ส่ายหัวอย่างเดียวหน้าประตูคลับ',
        rider: 'ไรเดอร์จักรยานสะพายกระเป๋าส่งอาหาร ถนนหินก็ไม่ลดความเร็ว',
        vendor: 'หน้ากระทะเครป ข้อมือละเลงแป้งแม่นเหมือนเครื่องจักร',
      },
    },
    nyc: {
      talk: ['รถไฟใต้ดินเหรอ ลงบันไดนั้น ดูให้ดีว่าขบวนด่วนหรือเปล่า', 'ขอโทษ รีบอยู่', 'พิซซ่าชิ้นเดียวร้านหัวมุมนั้นดีสุด', '…พูดกับฉันเหรอ', 'ตัดผ่านสวนไปเร็วกว่า', 'อย่าพูดเรื่องค่าเช่าแถวนี้เลย', 'เรียกแท็กซี่ต้องยกมือสูง ๆ สูงกว่านั้น', 'นักท่องเที่ยวเหรอ สะพายกระเป๋าไว้ข้างหน้านะ', 'เสียงไซเรนน่ะเหรอ ที่นี่มันคือเพลงประกอบ', 'ขอให้วันนี้ดีนะ จริง ๆ'],
      mutter: ['กาแฟขึ้นราคาอีกแล้ว', 'รถไฟดีเลย์ อีกแล้ว', 'เย็นนี้ฮอตดอกพอ', 'เมืองนี้ไม่มีวันหยุด', 'จ่ายค่าเช่าแล้วไม่เหลืออะไร', 'เรียกแท็กซี่ไม่ได้สักคัน', 'วันนี้กระรอกในสวนเยอะ', 'พรุ่งนี้ต้องตื่นเช้า… มั้ง', 'เบเกิลอีกชิ้น', 'ตึกนั้นสูงขึ้นอีกแล้ว'],
      tour: ['ขอโทษนะ จุดชมวิวไปทางไหน', 'รถไฟอัปทาวน์ไปทางไหน', 'พิซซ่าชิ้นเดียวราคานี้เลยเหรอ', 'เดินจากนี่ไปจัตุรัสนั้นได้ไหม', 'ถ่ายรูปคนเล่นหมากรุกในสวนได้ไหม', 'แท็กซี่ไม่จอดเลย…', 'ไปสะพานบรูคลินยังไง', 'ตึกสูงจนปวดคอ'],
      look: {
        passer: ['มือหนึ่งกาแฟ อีกมือมือถือ เดินเร็วกว่าพูดสองเท่า', 'ใส่หูฟังเดินโยกตามจังหวะ', 'ใส่สูทกับรองเท้าผ้าใบ รองเท้าหนังอยู่ในกระเป๋า', 'ข้ามถนนโดยไม่ดูไฟ', 'ถือกล่องพิซซ่าเดินรีบ ยังดูอุ่นอยู่'],
        tourist: ['แหงนดูตึกสูงจนชนคนไปเรื่อย', 'กางแผนที่รถไฟใต้ดิน ลังเลว่าไปอัปทาวน์หรือดาวน์ทาวน์'],
        office: 'เสื้อเชิ้ตยับกับรองเท้าผ้าใบ หน้าเหมือนวิ่งลงบันไดมา',
        student: 'ฮู้ดมหาวิทยาลัยกับเป้ ชื่อบนแก้วกาแฟเขียนผิด',
        auntie: 'ลากรถเข็นจ่ายตลาดไปป้ายรถเมล์ รู้จักคนขับ',
        elder: 'หมวกแก๊ป เสื้อกันลม เดินไปทางโต๊ะหมากรุกในสวน',
        worker: 'เสื้อกั๊กสะท้อนแสง หมวกนิรภัย ไอน้ำพุ่งข้างฝาท่อ',
        bouncer: 'แจ็กเก็ตดำกอดอก ไล่ดูบัตรคนต่อแถว',
        rider: 'ไรเดอร์จักรยานไฟฟ้า กระเป๋าเก็บความร้อนกระเด้งอยู่ข้างหลัง',
        vendor: 'ข้างรถเข็นอาหาร หยิบกระดาษเช็ดปากให้เร็วมาก',
      },
    },
    dubai: {
      talk: ['คนที่เกิดที่นี่มีแค่หนึ่งในสิบ ที่เหลือมาจากที่อื่นทั้งนั้น', 'หน้าร้อนกลางวันไม่มีใครออกข้างนอก เดินในห้าง กินในห้าง ออกกำลังในห้าง', 'มารีนาต้องมาตอนเย็นค่ะ พอพระอาทิตย์ตกทุกคนก็ออกมากัน', 'รถไฟฟ้าเย็นกว่าแท็กซี่ ตู้สีทองแพง อย่าขึ้น', 'ถ้าแนบชิดกันเกินไปในที่สาธารณะจะโดนคนมองแรงนะ คนที่นี่ค่อนข้างสำรวม', 'น้ำจากตู้น้ำเย็นหน้ามัสยิดฟรี ดื่มได้เลย', 'ลองไปซาฟารีทะเลทรายสิ รถไถลบนเนินทรายเหมือนรถไฟเหาะ', 'วันศุกร์ทุกคนกินข้าวเที่ยงช้า หลังละหมาด', 'ค่าเช่าจ่ายล่วงหน้าทั้งปีด้วยเช็ค นั่นน่ากลัวที่สุด', 'อย่าคุยเรื่องอากาศเลย ร้อน ร้อนมาก ร้อนเกินไป มีแค่นั้น', 'ที่หาดใส่ชุดว่ายน้ำได้ เข้าห้างปิดไหล่กับเข่าหน่อย'],
      mutter: ['ลมแอร์แรงจะเป็นหวัดแล้ว', 'ที่จอดรถเต็มอีกแล้ว…', 'เดลิเวอรีทำไมมาช้าจัง', 'วันนี้ 52 องศา 52 เลยนะ', 'เงินเดือนออกแล้วซื้อทองเก็บดีไหม', 'ตึกนั่นจะสร้างเสร็จเมื่อไหร่', 'ต้องเก็บผ้าก่อนพายุทรายมา', 'มือถือร้อนจนดับไปเลย', 'กินชวาร์มาสักอันก่อนไป', 'ต่อวีซ่าต้องใช้เอกสารอะไรอีกเนี่ย', 'แวะดูทะเลหน่อยดีกว่า'],
      tour: ['ช่วยถ่ายรูปให้หน่อยได้ไหม ให้เห็นตึกข้างหลังทั้งตึกเลยนะ', 'ที่นี่ร้อนจริง ๆ เหมือนห้องซาวน่า', 'ตลาดทองไปทางนี้ไหม อ้อ อยู่เดียรานี่เอง', 'ว่ากันว่าเกาะเป็นรูปต้นปาล์ม ตรงนี้มองไม่เห็นเลย', 'ขอคืนภาษีที่สนามบินตรงไหน', 'นั่งแท็กซี่น้ำนี่ไปถึงปาล์มไหม'],
      look: {
        passer: ['เสื้อแขนสั้นกับแว่นกันแดด ถือกาแฟเย็น เดินเลือกแต่ที่ร่ม', 'ชายกันดูราสีขาวปลิวลม แนบมือถือที่หูพูดภาษาอาหรับเร็ว ๆ', 'ปลายแขนอาบายาสีดำปักดิ้นทอง กลิ่นหอมผ่านไปก่อน'],
        tourist: ['จมูกไหม้แดดแดงใต้หมวก ถือแอปแผนที่เดินหันหลังให้แดด', 'ถุงช้อปปิ้งสี่ใบในมือเดียว อีกมือถือกล่องอินทผลัม'],
        office: 'พาดแจ็กเก็ตบาง ๆ ไว้ที่แขน สายบัตรพนักงานติดเหงื่อที่คอ',
        student: 'คาร์ดิแกนบางทับชุดนักเรียน หน้าเหมือนเพิ่งออกจากห้องแอร์เย็นจัด',
        auntie: 'ฮิญาบสีสดกับตะกร้า เทียบราคาอินทผลัมในมือถือ',
        elder: 'กันดูราขาวกับไม้เท้า นับลูกประคำทีละเม็ดพลางมองไปทางทะเล',
        worker: 'เสื้อกั๊กส้ม หมวกปีกกว้าง ผ้าเปียกพันคอ กำลังหาที่ร่มกินข้าวเที่ยง',
        bouncer: 'สูทดำกับหูฟัง ยืนหน้าประตูดูรองเท้าคนก่อน',
        rider: 'กล่องท้ายมอเตอร์ไซค์ส่งของเห็นถุงน้ำแข็งอยู่ข้างใน ในหมวกกันน็อกเป็นซาวน่า',
        vendor: 'ถาดชาการัค แก้วกระดาษใบเล็กสิบสองใบไม่เคยกระเพื่อม',
      },
    }, baba: BB_STREET.th,
  },
  en: {
    bkk: {
      talk: ['Hot, isn’t it? Where are you headed?', 'Which way was the BTS station… Asok side, maybe?', 'Lately it’s best to stay off this soi at night.', 'The noodles there are good. People queue for a reason.', '…Huh? Me?', 'A downpour’s coming. The sky changed color.', 'If you take a tuk-tuk, settle the price first.', 'Just heading to the corner store for the air-con.', 'On Sukhumvit, walking beats driving.', 'Mai pen rai. It’s fine, it’s all fine.'],
      mutter: ['34 degrees again today.', 'Should I grab some sticky rice…', 'Call a moto taxi or not?', 'Ugh, forgot my umbrella.', 'How many days till payday?', 'Som tam for dinner.', 'I just want to stand under an AC vent.', 'Is it cooler deeper in the soi?', 'One more iced coffee.', 'I’ll stop by the temple today.'],
      tour: ['Excuse me… what time does the temple close?', 'The tuk-tuk driver said 300 baht. That’s a lot, right?', 'This isn’t spicy, right? Really not spicy?', 'Is the night market that way?', 'Maybe one more pair of elephant pants.', 'Know a café with air-con?', 'My first mango sticky rice!', 'Can I take photos on the street?'],
      look: {
        passer: ['Walking along, fanning a sweat-soaked shirt. An iced drink in a plastic bag in one hand.', 'Eyes on the phone, dodging a motorbike by an inch.', 'Under a parasol, stepping only in the shade.', 'In flip-flops, peering at the food stalls.', 'A small amulet hangs at the neck.'],
        tourist: ['Backpack and elephant pants. Holding the map upside down.', 'Slathered in sunscreen, forehead burnt red anyway.'],
        office: 'White shirt, black trousers, a lanyard badge. The iced coffee is melting.',
        student: 'White school shirt. Sharing one bag of skewers with friends.',
        auntie: 'A loose floral dress and a basket. A face ready to haggle.',
        elder: 'A bright shirt and a wide-brimmed hat. Walking slowly toward the temple.',
        worker: 'Dusty work clothes, a towel round the neck. Sweat runs under the hard hat.',
        bouncer: 'Thick neck. Arms folded, glancing at the bar entrance.',
        rider: 'An orange numbered vest. Helmet hooked on an arm, waiting for a fare.',
        vendor: 'A greasy apron and a farmer’s hat. Never stops fanning the charcoal.',
      },
    },
    seoul: {
      talk: ['Which exit for Line 2?', 'Sorry, I’m in a bit of a rush…', 'The gukbap place nearby is great. Best hangover cure.', '…Were you calling me?', 'Fine dust is bad today. Bring a mask.', 'Gangnam Station? Straight on, then right at the crossing.', 'If it weren’t for the team dinner, I’d go home early.', 'Thinking about renting a share bike.', 'Missed the bus. Next one’s in 12 minutes.', 'This street is always under construction. Forever.'],
      mutter: ['What should I eat for lunch.', 'Overtime tonight, for sure.', 'The boss is calling again.', 'Why does my credit card bill come due so soon?', 'One more americano.', 'This weekend I’m sleeping. Period.', 'Did my parcel arrive?', 'What is with this weather.', 'Three hours till I’m off…', 'Order fried chicken tonight?'],
      tour: ['Excuse me, where’s the bus to the palace?', 'Know where to rent a hanbok?', 'This tteokbokki is so spicy…', 'Subway transfers are a maze.', 'I’ve wanted convenience-store ramyeon forever!', 'Can I take a photo of this alley?', 'Where do I top up a transit card?', 'Where should I go for the night view?'],
      look: {
        passer: ['Wireless earbuds in, walking fast to beat the light.', 'Takeout coffee in hand, staring at a phone map.', 'A heavy backpack. A laptop, surely.', 'Four or five tiny plush keyrings on the bag.', 'Mask pulled down to the chin, on a call.'],
        tourist: ['In a rented hanbok, hunting for a photo spot.', 'Shopping bags in both hands, lost between subway exits.'],
        office: 'A dark suit and a lanyard. Even counts the minutes waiting for the lift.',
        student: 'A navy school blazer and a cram-school bag. Busy with a cup of tteokbokki.',
        auntie: 'A sun visor and a floral vest, rattling a shopping cart along.',
        elder: 'Bright hiking gear and a hiking cap. Trekking poles instead of a cane.',
        worker: 'Hi-vis vest and hard hat, dusting off gloves by the site fence.',
        bouncer: 'Black suit, radio earpiece. Sorts the club line with one gesture.',
        rider: 'A bright jacket and helmet. A delivery map is open on the mounted phone.',
        vendor: 'A street vendor’s apron. Never lets go of the ladle for the fish cake broth.',
      },
    },
    hk: {
      talk: ['The MTR is across that footbridge.', 'Sorry, busy. Next time.', 'Try the milk tea at that café. Really.', '…Me? I’m in a hurry.', 'Ridden the tram? Top deck, front seat is the best spot.', 'When the typhoon signal goes up, everything closes.', 'Go early for dim sum or you won’t get a seat.', 'Causeway Bay gets twice as crowded on weekends.', 'You’d faint if you heard the rent here.', 'Stand on the right on escalators.'],
      mutter: ['Raining again.', 'Wonton noodles for lunch.', 'Will I ever own a flat around here.', 'I want a ferry ride and some sea breeze.', 'When does overtime pay come in.', 'Should’ve asked for less sugar in the milk tea.', 'So humid my hair’s glued down.', 'No mahjong this weekend. Really.', 'Tram’s packed again.', 'A bowl of noodles tonight.'],
      tour: ['Excuse me, where’s the Peak tram?', 'Know a good dim sum place?', 'Do you pay the tram when you get off?', 'What time is the light show?', 'These signs look like a movie.', 'Which way to the ferry pier?', 'Where can I get good milk tea?', 'So many stairs here…'],
      look: {
        passer: ['Shopping bags in both hands; doesn’t slow down even on a narrow pavement.', 'Always holding a folding umbrella. Rain can come anytime.', 'Checking two phones in turn.', 'Slips through the crowd like a fish.', 'A jade pendant catches the sun.'],
        tourist: ['Camera round the neck, gazing up at the forest of signs.', 'Clutching a dim sum queue ticket, checking the time again and again.'],
        office: 'A thin shirt and a loose tie. Undefeated at lunch queues.',
        student: 'White uniform, neat hair. Walking with a workbook open.',
        auntie: 'A floral shirt, hands full of market bags. Just haggled over fish.',
        elder: 'Loose trousers as if fresh from morning exercise. Out for a stroll, birdcage in hand.',
        worker: 'Hands that climb bamboo scaffolds. A safety harness round the waist.',
        bouncer: 'Black shirt sleeves rolled up. Blocking a karaoke entrance.',
        rider: 'A delivery bag on the back. Not even winded on the hills.',
        vendor: 'Beside steaming baskets. A coin pouch on the apron.',
      },
    },
    paris: {
      talk: ['Bonjour. Oh, lost?', 'The métro’s on strike again.', 'Buy that bakery’s baguette in the morning.', '…Were you speaking to me?', 'Follow the Seine and you’re there in no time.', 'Sorry, I’m busy right now.', 'You have to fight for a seat on the café terrace.', 'Here you say “bonjour” first. That’s manners.', 'Rain today, they say. Nobody uses umbrellas anyway.', 'The museum line is shortest early in the morning.'],
      mutter: ['Should’ve bought another croissant.', 'The métro stopped again.', 'Which wine tonight.', 'Monday mornings are always long.', 'The wind off the Seine is cold.', 'Rent went up again.', 'Any terrace seat in the sun?', 'The pigeons own this neighborhood.', 'Long lunch, short work.', 'How many weeks till vacances.'],
      tour: ['Excuse me, which way is the tower?', 'The museum line is so long…', 'Know a good croissant place?', 'Where do I buy métro tickets?', 'Where do the Seine boats leave from?', 'Can I sit on this café terrace?', 'Bonjour! …Did I say it right?', 'Every alley looks like a painting.'],
      look: {
        passer: ['A long coat, scarf wound twice. A baguette sticks out of the bag.', 'Reading a paperback while walking; looks up just before a collision.', 'Walking a bike straight across on red.', 'Out with a small dog. The dog looks more confident than the owner.', 'Scanning café terraces for a free seat like a hawk.'],
        tourist: ['Museum map open, standing in the middle of the street.', 'Selfie stick up, hunting for an angle with the tower in it.'],
        office: 'A sharp dark suit. Stands still only as long as one cigarette.',
        student: 'A canvas tote full of books. Will survive the afternoon on one coffee.',
        auntie: 'A shopping trolley full of green onions and a bunch of flowers. On first-name terms with the market vendors.',
        elder: 'Tweed jacket and beret. Folding a newspaper in half on a bench.',
        worker: 'Blue overalls with paint stains. A ladder on the shoulder.',
        bouncer: 'Black coat, no expression. Only shakes his head at the club door.',
        rider: 'A bike courier with a delivery bag. Doesn’t slow down on cobbles.',
        vendor: 'At the crêpe griddle. Wrists spread the batter like a machine.',
      },
    },
    nyc: {
      talk: ['The subway? Down those stairs. Check if it’s the express.', 'Sorry, I’m busy.', 'For a slice, that corner place is the best.', '…You talking to me?', 'Cut through the park, it’s faster.', 'Don’t even start on rent around here.', 'For a cab, raise your hand high. Higher.', 'Tourist? Wear your bag in front.', 'That siren? Here it’s background music.', 'Have a good day. I mean it.'],
      mutter: ['Coffee went up again.', 'Train delays. Again.', 'Hot dog for dinner it is.', 'This city never takes a day off.', 'After rent there’s nothing left.', 'Not one cab.', 'Lots of squirrels in the park today.', 'Gotta get up early tomorrow. Probably.', 'One more bagel.', 'That building’s going up again.'],
      tour: ['Excuse me, which way to the observation deck?', 'Which way is the uptown train?', 'This much for one slice?', 'Can I walk from here to that square?', 'May I take a photo of the chess players in the park?', 'Cabs won’t stop…', 'How do I get to the Brooklyn Bridge?', 'The buildings are so tall my neck hurts.'],
      look: {
        passer: ['Coffee in one hand, phone in the other. Walks twice as fast as they talk.', 'Headphones on, walking to the beat.', 'A suit and sneakers. The dress shoes are in the bag.', 'Crosses without looking at the signal.', 'Hurrying with a pizza box. Still looks warm.'],
        tourist: ['Keeps bumping into people while staring up at the towers.', 'Subway map open, torn between uptown and downtown.'],
        office: 'A creased shirt and sneakers. The face of someone who ran down the stairs.',
        student: 'A college hoodie and backpack. The name on the coffee cup is spelled wrong.',
        auntie: 'Pulling a shopping cart to the bus stop. Knows the driver.',
        elder: 'Ball cap and windbreaker, heading for the chess tables in the park.',
        worker: 'Hi-vis vest and hard hat. Steam rises beside the manhole.',
        bouncer: 'Black puffer, arms folded. Scanning IDs down the line.',
        rider: 'An e-bike delivery rider. The insulated bag bounces on the back.',
        vendor: 'By the food cart. Quick hands with the napkins.',
      },
    },
    dubai: {
      talk: ['Only one in ten people here was born here. Everyone else came from somewhere.', 'In high summer nobody goes out in the day. We walk in the mall, eat in the mall, work out in the mall.', 'The Marina comes alive in the evening. Once the sun sets, everyone comes out.', 'The metro is cooler than a taxi. Don\'t ride the gold carriage, it costs more.', 'Get too close in public and people will stare. Folks here are reserved.', 'The water from the cooler outside the mosque is free. Help yourself.', 'Try a desert safari. The car sliding down the dunes is a roller coaster.', 'On Fridays everyone has a late lunch. After prayers.', 'Rent is paid a year ahead in cheques. That\'s the scariest part.', 'Don\'t talk about the weather. Hot, very hot, too hot — that\'s it.', 'Swimwear is fine on the beach. Cover shoulders and knees when you go into the mall.'],
      mutter: ['This AC is going to give me a cold.', 'No parking again...', 'Why is the delivery taking so long.', 'Fifty-two degrees today. Fifty-two.', 'Maybe I\'ll buy some gold when the salary comes in.', 'When are they going to finish that tower.', 'Have to get the washing in before the sandstorm.', 'Ugh, the phone got so hot it shut off.', 'Just one shawarma and then go.', 'What other paperwork do they need to renew my visa?', 'Let me go look at the sea for a bit.'],
      tour: ['Could you take a photo of me? Please get the whole tower in the background.', 'It\'s really hot here. Like a bathhouse.', 'Is the gold souk this way? Oh, it\'s in Deira.', 'They said the island is shaped like a palm tree. You can\'t see it from here.', 'Where at the airport do you get the VAT back?', 'Does this water taxi go to the Palm?'],
      look: {
        passer: ['Short sleeves, sunglasses, an iced coffee in hand. Sticks to the shade.', 'The hem of a white kandura lifts in the wind. Phone to the ear, rapid Arabic.', 'Gold thread embroidered at the cuffs of a black abaya. The perfume goes past first.'],
        tourist: ['A sunburnt red nose under the hat. Map app open, walking only with the sun at the back.', 'Four shopping bags in one hand, a box of dates in the other.'],
        office: 'A thin suit jacket over one arm. The lanyard is stuck to the neck with sweat.',
        student: 'A thin cardigan over the school uniform. The face of someone just out of a freezing classroom.',
        auntie: 'A bright hijab and a shopping basket. Comparing date prices on her phone.',
        elder: 'A white kandura and a cane. Counting prayer beads one by one, looking out to sea.',
        worker: 'Orange vest, wide hat, a wet towel round the neck. Looking for shade to eat lunch.',
        bouncer: 'Black suit and an earpiece. At the door he looks at people\'s shoes first.',
        rider: 'A bag of ice shows through the box on the back of the delivery bike. Inside the helmet is a sauna.',
        vendor: 'A tray of karak chai. Twelve little paper cups and not one ever wobbles.',
      },
    }, baba: BB_STREET.en,
  },
};

export const X210: Record<Lang, {
  /** 15층 땅 바깥의 검은 낭떠러지: 걸어가 멈출 때 · (쓰지 않음) */
  brinkVoid: [string, string];
  /** 뉴욕 무장 갱단원 (권총) */
  nyGunName: string; nyGunLook: string; nyGunLines: string[];
}> = {
  ko: {
    brinkVoid: ['깊은 어둠이다. 아무것도 보이지 않는다.', '바람이 아래에서 올라온다. 한 발만 더 내디디면…'],
    nyGunName: '무장 갱단원',
    nyGunLook: '허리춤에 권총을 찔러 넣었다. 손이 자꾸 그쪽으로 간다.',
    nyGunLines: ['손 보이게 해. 천천히.', '여기서 뛰면 등에 구멍 난다.', '지갑. 지금.', '영웅 놀이 하지 마라.', '오늘 운 나쁜 날인 줄 알아.'],
  },
  th: {
    brinkVoid: ['ความมืดลึก มองไม่เห็นอะไรเลย', 'ลมพัดขึ้นมาจากข้างล่าง อีกก้าวเดียว…'],
    nyGunName: 'สมาชิกแก๊งพกปืน',
    nyGunLook: 'เหน็บปืนพกไว้ที่เอว มือคอยเลื่อนไปทางนั้นตลอด',
    nyGunLines: ['ยกมือให้เห็น ช้า ๆ', 'วิ่งตรงนี้ หลังเป็นรูแน่', 'กระเป๋าตังค์ เดี๋ยวนี้', 'อย่ามาทำเป็นฮีโร่', 'ถือว่าวันนี้ดวงซวยละกัน'],
  },
  en: {
    brinkVoid: ['Deep darkness. Nothing can be seen.', 'Wind rises from below. One more step…'],
    nyGunName: 'Armed gangster',
    nyGunLook: 'A pistol tucked in the waistband. The hand keeps drifting toward it.',
    nyGunLines: ['Hands where I can see them. Slow.', 'Run and you get a hole in your back.', 'Wallet. Now.', 'Don’t play hero.', 'Bad day to be you.'],
  },
};
