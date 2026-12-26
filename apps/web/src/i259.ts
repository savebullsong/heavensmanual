/**
 * 259차 문구 — 사람끼리 피함 · 내 일터 · 단련장(헬스장 · 복싱 · 무술 도장) · 육격 개편 · (아래로 이어짐)
 */
import type { Lang } from './i18n.ts';
import type { DojoStyle } from './body259.ts';

export interface Tx259 {
  /** 내가 친 사람이 피했다 · 막았다 (그 사람 머리 위에 잠깐) */
  dodge: string[];
  /** 길 위 내 일터 표지 · 택시 행선지 이름 */
  workTag: string;
  /** 단련장 이름 (택시 · 운동 줄) */
  hall: { gym: string; boxing: string };
  dojoKind: Record<DojoStyle, string>;
  /** {h} 단련장 · {p} 한 시간 값 · {e} 1분의 육격 */
  trainBtn: string;
  /** {h} 단련장 — 운동 칩 ({m} 분 · {e} 얻은 육격) */
  trainOn: string;
  /** 지쳐서 받아 주지 않는다 ({p} 피로 %) */
  trainTooTired: string[];
  /** 하다가 지쳐서 멈췄다 */
  trainSpent: string[];
  /** 싸움에 이기고 몸이 상했다 */
  fightHurt: string[];
  /** 육격 창 — 오늘 몸에 쌓인 것 */
  gainTitle: string; fatNow: string; giveRow: string;
  /** 설정 › 전투 — 전투 로그 줄의 설명 · 단추 */
  clogNote: string; clogOpen: string;
  /** 이름 없는 점원의 감사 (값을 치른 뒤 · 업종마다) */
  thanks: Record<'mart' | 'pharmacy' | 'food' | 'cafe' | 'bar' | 'hardware' | 'retail' | 'salon' | 'massage' | 'laundry' | 'clinic' | 'cinema' | 'gym' | 'dojo' | 'lodge' | 'guard' | 'mafia', string[]>;
  /** 팁 */
  tipBtn: string; tipTitle: string; tipSub: Record<'bkk' | 'nyc' | 'dubai' | 'baba' | 'hk', string>; tipNoCash: string; /** {p} */ tipToast: string; tipThanks: string[]; tipThanksEsc: string[];
  /** 경호원 · 조직원과 함께 비행기 — {n} 사람 수 · {p} 합계 · {e} 한 사람 */
  escFlyPgName: string; escFlyMafName: string; escFlyPgAsk: string[]; escFlyMafAsk: string[];
  /** {p} */ escFlyYes: string; escFlyNo: string; escFlyWait: string; escFlyCashOnly: string; escFlyPoor: string;
  escFlyPgOk: string[]; escFlyMafOk: string[]; escFlyPgBye: string[]; escFlyMafBye: string[];
  /** {n} {p} */ escFlyPaid: string;
  /** 나라 밖에서 계약이 끝났다 — {tag} · {p} 통장에서 뺀 것 · {o} 못 낸 것 */
  escHomeShort: string; escHomePaid: string;
  /** 못 낸 표 값을 받으러 온 사람 */
  debtPgTag: string; debtMafTag: string;
  debtPgTake: string[]; debtMafTake: string[]; debtPgDone: string[]; debtMafDone: string[]; debtPgEmpty: string[]; debtMafEmpty: string[];
  /** {p} 가져간 것 · {o} 남은 것 */ debtToast: string; debtToastDone: string; debtToastEmpty: string;
  /** 구르마 (259차 리모델) */
  fordNeedGurma: string; gurmaFull: string[]; gurmaNoEat: string; gurmaChoke: string[]; cloudChoke: string;
  /** 길목의 두 층주: 기술의 외침(기술 차례대로) · 성낼 때 · 곁에 다가서면 */
  shout: { ashgal: string[]; gurma: string[] }; rage: { ashgal: string; gurma: string }; sitIdle: { ashgal: string[]; gurma: string[] };
}

export const X259: Record<Lang, Tx259> = {
  ko: {
    dodge: ['빗나감', '피했다', '흘려 냈다', '막혔다', '헛손질'],
    workTag: '내 일터',
    hall: { gym: '헬스장', boxing: '복싱클럽' },
    dojoKind: { muay: '무에타이 캠프', tkd: '태권도장', wingchun: '영춘권 무관', savate: '사바트 클럽' },
    trainBtn: '{h}에서 한 시간 · {p} · 1분에 육격 {e} (몹시 지친다)',
    trainOn: '{h} · {m}분 · 육격 +{e}',
    trainTooTired: [
      '코치가 고개를 젓는다. "그 얼굴로는 다쳐요. 오늘은 들어가 쉬어요." (피로 {p}%)',
      '"숨부터 고르고 와요. 지금 몸으론 한 세트도 못 버텨요." (피로 {p}%)',
      '접수대에서 회원증을 도로 밀어 준다. "피곤한 날 무리하면 내일이 없어요." (피로 {p}%)',
    ],
    trainSpent: [
      '팔이 더는 올라가지 않는다. 오늘은 여기까지 — 자고 나야 다시 할 수 있다.',
      '다리가 후들거려 바닥에 주저앉았다. 몸이 그만하라고 소리친다.',
      '눈앞이 하얘졌다. 물 한 모금 마시고 오늘은 접는다.',
    ],
    fightHurt: [
      '주먹이 얼얼하다. 이긴 싸움도 몸에는 흔적을 남긴다.',
      '넘어지면서 손목을 접질렸다. 욱신거린다.',
      '갈비뼈 쪽이 결린다. 아까 한 대 제대로 들어온 모양이다.',
      '입안이 찢어졌다. 피 맛이 난다.',
      '무릎이 까졌다. 바지에 피가 배어 나온다.',
    ],
    gainTitle: '오늘 몸에 쌓인 것',
    fatNow: '지금의 피로',
    giveRow: '기부',
    clogNote: '최근 24시간 — 쓰러뜨린 영혼 · 쓰러진 일 · 얻은 노전 · 주운 물건',
    clogOpen: '열기',
    thanks: {
      mart: ['봉투 필요하세요? 아, 넣어 드릴게요. 감사합니다!', '감사합니다~ 또 오세요!', '영수증은 버려 드릴까요? 고맙습니다!', '새벽에도 열려 있어요. 감사합니다!', '삼각김밥은 데우면 더 맛있어요. 고맙습니다!', '거스름돈 확인하세요. 감사합니다~', '(바코드를 찍고 고개를 꾸벅) 고맙습니다.'],
      pharmacy: ['식후 30분이에요. 감사합니다, 몸조리 잘하세요.', '안 나으면 꼭 병원 가 보세요. 고맙습니다.', '물 많이 드시고요. 감사합니다.', '빨리 나으세요. 감사합니다.', '졸릴 수 있으니 운전은 조심하세요. 고맙습니다.', '(약봉지에 볼펜으로 표시를 해 준다) 감사합니다, 이대로 드세요.'],
      food: ['맛있게 드세요! 감사합니다!', '양 많이 드렸어요. 맛있게 드세요~', '모자라면 더 말씀하세요. 감사합니다!', '오늘 국물 잘 우러났어요. 고맙습니다!', '(앞치마에 손을 닦으며) 많이 드세요!', '단골 되시면 서비스 드릴게요. 감사합니다~', '뜨거우니까 조심하시고요. 맛있게 드세요!'],
      cafe: ['맛있게 드세요. 감사합니다!', '오늘 원두 산미가 좋아요. 고맙습니다~', '빨대는 저쪽에 있어요. 감사합니다!', '진동벨 울리면 오세요. 고맙습니다.', '좋은 하루 되세요!', '(컵 홀더에 작은 웃는 얼굴을 그려 준다) 감사합니다~', '얼음 넉넉히 넣었어요. 고맙습니다!'],
      bar: ['천천히 드세요. 감사합니다.', '한 잔 더 필요하면 손만 드세요.', '오늘 밤은 좀 조용하네요. 고마워요.', '(잔을 밀어 주며 고개를 까딱) 즐겨요.', '취하면 택시 불러 드릴게요. 고마워요.', '이 잔은 얼음이 천천히 녹아요. 감사합니다.'],
      hardware: ['잘 쓰세요. 감사합니다!', '날이 무뎌지면 가져오세요. 갈아 드릴게요.', '튼튼한 걸로 고르셨네요. 고맙습니다.', '다치지 않게 조심하시고요. 감사합니다!', '(기름 묻은 장갑을 벗고 손을 흔든다) 또 오세요.', '포장은 신문지로 해 드렸어요. 고맙습니다.'],
      retail: ['감사합니다! 잘 어울리실 거예요.', '교환은 일주일 안에 가능해요. 감사합니다~', '좋은 걸로 고르셨어요. 고맙습니다!', '쇼핑백 두 겹으로 넣어 드렸어요. 감사합니다.', '또 들러 주세요. 감사합니다!', '(포장 리본을 한 번 더 묶어 준다) 고맙습니다~', '오늘 들어온 거라 금방 나가요. 잘 사셨어요!'],
      salon: ['훨씬 가벼워 보이세요. 감사합니다!', '이틀은 머리 감지 마세요. 고맙습니다~', '다음엔 뿌리 염색 같이 해요. 감사합니다!', '(거울을 들어 뒷머리를 보여 준다) 마음에 드세요? 감사합니다.', '드라이는 바람 세게 하지 마시고요. 고맙습니다!'],
      massage: ['어깨가 많이 뭉치셨어요. 감사합니다~', '오늘은 물 많이 드세요. 고맙습니다.', '또 오세요, 시원하게 풀어 드릴게요.', '(두 손을 모아 인사한다) 감사합니다.', '등을 너무 웅크리고 다니셔서 그래요. 고맙습니다~', '자고 나면 더 개운할 거예요. 감사합니다.'],
      laundry: ['내일 오후에 찾으러 오세요. 감사합니다!', '얼룩은 최대한 빼 볼게요. 고맙습니다.', '다림질까지 해 둘게요. 감사합니다~', '주머니에 동전 있었어요. 여기요. 고맙습니다!', '(번호표를 건넨다) 잃어버리지 마세요. 감사합니다.'],
      clinic: ['처방대로 꼭 드세요. 감사합니다.', '무리하지 마시고요. 고맙습니다.', '사흘 뒤에도 그러면 다시 오세요. 감사합니다.', '수납 끝났습니다. 몸조리 잘하세요.', '(접수대에서 고개를 숙인다) 쾌차하세요.'],
      cinema: ['상영관은 오른쪽 끝이에요. 즐거운 관람 되세요!', '팝콘은 갓 튀겼어요. 감사합니다!', '휴대폰은 꺼 주세요. 고맙습니다~', '자리는 가운데 줄이 제일 좋아요. 감사합니다.', '(표 귀퉁이를 찢어 건넨다) 즐겁게 보세요.'],
      gym: ['오늘도 파이팅! 감사합니다.', '물 꼭 챙겨 마시고 하세요. 고마워요!', '무리하면 다쳐요. 스트레칭부터요!', '(수건을 던져 준다) 땀 닦으면서 하세요.', '꾸준한 사람이 이겨요. 감사합니다!', '자세 잡아 드릴까요? 고마워요~'],
      dojo: ['예를 갖추고 들어가세요. 감사합니다.', '오늘은 기본기부터 다시 갑니다. 고맙습니다.', '(합장하며 고개를 숙인다) 땀 흘린 만큼 몸이 기억해요.', '맨발로 들어가세요. 감사합니다.', '숨부터 고르고 시작해요. 고마워요.'],
      lodge: ['편히 쉬세요. 감사합니다.', '조식은 아침 일곱 시부터예요. 고맙습니다!', '수건은 더 필요하면 말씀하세요. 감사합니다.', '(열쇠를 건네며) 좋은 꿈 꾸세요.', '체크아웃은 정오까지예요. 감사합니다.', '창문 쪽 방으로 드렸어요. 고맙습니다~'],
      guard: ['계약 감사합니다. 안전하게 모시겠습니다.', '오늘부터 저희가 그림자가 되겠습니다.', '연락 체계 확인했습니다. 감사합니다.', '(무전기를 두드리며) 배치 완료. 감사합니다.', '위험하다 싶으면 먼저 비키세요. 막는 건 저희 일입니다.'],
      mafia: ['좋아. 우리 애들 잘 써.', '돈 받았으면 일은 한다. 걱정 마.', '(담배를 비벼 끄며) 고맙다. 오래 보자.', '사고 치면 우리 이름 대지 마.'],
    },
    tipBtn: '팁 주기',
    tipTitle: '팁 — 고마운 마음만큼',
    tipSub: { bkk: '방콕은 잔돈 팁이 흔하다 — 서비스가 좋았다면', nyc: '뉴욕은 팁이 일당의 큰 몫이다', dubai: '두바이는 봉사료가 없으면 10~15%쯤', baba: '바바오요는 팁을 잘 안 준다 — 잔돈을 두고 오면 뛰어나와 고맙다고 한다', hk: '홍콩은 미용실 · 스파에서만 팁을 건넨다' },
    tipNoCash: '지갑에 그만한 현금이 없다.',
    tipToast: '팁 {p} — 작은 베풂이 기부로 쌓였다',
    tipThanks: ['어머, 이렇게까지! 감사합니다!', '(두 손으로 받으며) 정말 고맙습니다.', '오늘 첫 팁이에요. 복 받으실 거예요!', '덕분에 오늘 저녁은 따뜻하게 먹겠어요.', '이러시면 다음에 더 잘해 드려야죠. 고마워요!', '(지폐를 앞치마 주머니에 넣고 활짝 웃는다) 고맙습니다!', '와, 감사해요. 기억할게요.'],
    tipThanksEsc: ['(짧게 고개를 숙인다) 감사합니다. 더 바짝 붙겠습니다.', '팁까지요? 이번 일은 목숨 걸고 하죠.', '고맙습니다. 동료들 커피 사겠습니다.', '(주머니에 넣으며) 오늘 밤은 한잠도 안 자고 지키죠.', '말 안 해도 압니다. 잘 모시겠습니다.'],
    escFlyPgName: '경호 팀장',
    escFlyMafName: '조직의 고참',
    escFlyPgAsk: ['해외 동행입니다. 저희 {n}명 항공권은 고객님 부담 — 한 사람에 {e}, 합쳐서 {p}입니다.', '비행기 같이 탑니다. 규정상 경호원 표는 계약자가 냅니다. {n}명, 합계 {p}.'],
    escFlyMafAsk: ['우리 애들도 데려가게? 표는 네가 끊어. {n}명이니까 {p}.', '바다 건너도 따라가 주지. 대신 비행기 값은 사람 수대로 — {p}.'],
    escFlyYes: '함께 간다 · {p}',
    escFlyNo: '여기서 계약을 끝낸다',
    escFlyWait: '생각해 본다 (비행기를 타지 않는다)',
    escFlyCashOnly: '“우린 현찰만 받아. 통장 돈은 안 돼.”',
    escFlyPoor: '“푯값이 모자랍니다. 지갑을 채우고 오세요.”',
    escFlyPgOk: ['탑승구까지 앞뒤로 붙겠습니다.', '기내에서도 통로 쪽 자리에 앉겠습니다.', '도착하면 현지 연락망부터 잡겠습니다.'],
    escFlyMafOk: ['좋아, 거기서도 네 뒤는 우리가 본다.', '현지 애들한테 미리 연락해 두지.', '비행기 밥은 맛없어도 참아 주지.'],
    escFlyPgBye: ['계약은 여기까지입니다. 안전한 여행 되십시오.', '수고하셨습니다. 다음에 또 불러 주십시오.'],
    escFlyMafBye: ['알았어. 돌아오면 다시 불러.', '혼자 가겠다고? 몸조심해라.'],
    escFlyPaid: '경호 · 조직원 {n}명의 항공권 {p} — 함께 탑승한다',
    escHomeShort: '{tag}의 계약이 나라 밖에서 끝났다 — 돌아갈 항공권 값을 통장에서 {p} 뺐지만 {o}이 모자란다. 그 사람들이 받으러 올 것이다.',
    escHomePaid: '{tag}의 계약이 나라 밖에서 끝났다 — 돌아갈 항공권 값 {p}이 통장에서 빠져나갔다.',
    debtPgTag: '경호 회사 정산 담당',
    debtMafTag: '돈 받으러 온 조직원',
    debtPgTake: ['돌아간 직원들 항공권 정산하러 왔습니다. 지갑에서 받아 가겠습니다.', '계약서 조항대로입니다. 귀국 항공료, 오늘 일부 받겠습니다.', '연락을 안 받으셔서 직접 왔습니다. 정산하겠습니다.'],
    debtMafTake: ['우리 애들 비행기 값. 잊은 거 아니지?', '통장이 비었다며? 그럼 지갑이지.', '(지갑을 빼 들며) 이자는 안 받는다. 착하지?'],
    debtPgDone: ['정산 끝났습니다. 다음에 또 이용해 주십시오.', '항공료 완납 확인했습니다. 감사합니다.'],
    debtMafDone: ['됐다. 이제 깨끗하다.', '셈 끝. 다음엔 푯값부터 챙겨.'],
    debtPgEmpty: ['지갑이 비었군요. 다음에 다시 오겠습니다.', '오늘은 빈손이네요. 잔액은 장부에 남겨 두겠습니다.'],
    debtMafEmpty: ['빈 지갑이네. 다음에 또 온다.', '(혀를 찬다) 다음에 올 땐 채워 놔.'],
    debtToast: '돌아간 경호 · 조직원의 항공권 값으로 지갑에서 {p}을 가져갔다 — 남은 몫 {o}',
    debtToastDone: '항공권 값 {p}을 다 치렀다 — 빚이 끝났다',
    debtToastEmpty: '지갑이 비어 빈손으로 돌아갔다 — 남은 몫 {o} (때가 되면 또 온다)',
    fordNeedGurma: '여울은 길목을 지키는 구르마를 쓰러뜨려야 건널 수 있다. 돈도 먹을 것도 통하지 않는다.',
    gurmaFull: ['…꺽. 배 터진다. 치워.', '더는… 안 들어가. 늪까지 다 삼켰어.', '(고개를 홱 돌린다) 냄새도 싫어.', '먹을 건 됐고… 너를 깔고 앉을 거다.', '(배를 두드리며 트림) …지나갈 생각이면 나를 넘어.'],
    gurmaNoEat: '더는 먹지 않는다',
    gurmaChoke: ['(억지로 삼킨 빵이 목에 걸려 꺽꺽거린다)', '컥… 이게… 뭐… 구름…?', '(눈을 뒤집고 배를 움켜쥔다)'],
    cloudChoke: '구르마가 구름맛 빵을 억지로 삼키고 체했다 — 30초 동안 회복하지 못하고 힘이 반으로 빠진다. 지금 몰아쳐라.',
    shout: {
      ashgal: ['(용암 손톱이 미친 듯이 허공을 가른다)', '(두 주먹을 높이 들어 길목을 따라 땅을 내리찍는다)', '(녹은 팔을 가로로 휘둘러 길을 막는다)', '(발밑에서 잿불이 고리로 번진다)', '(불사슬 두 가닥이 몸을 휘감아 끌어당긴다)', '(땅이 갈라지며 불기둥이 줄지어 솟는다)', '나와라, 문턱의 망자들.'],
      gurma: ['(몸 밖으로 늘어진 팔이 갈고리 손톱으로 크게 할퀸다)', '(볼을 부풀리더니 늪이 된 침을 뱉는다)', '(부푼 몸이 땅으로 털썩 내려앉으며 둘레 땅이 울린다)', '퉤! (늪 침이 날아든다)'],
    },
    rage: { ashgal: '누구도 다시 태어나지 못한다. 이 문은 내가 막는다!', gurma: '배부른 나를 깨워? …너도 삼켜 주마!' },
    sitIdle: {
      ashgal: ['돌아가라. 여기서부턴 환생의 길이다.', '(어깨의 가시 사이로 불씨가 튄다)', '네 업이 아직 무겁다.', '(녹은 손톱 끝에서 용암이 뚝뚝 떨어진다)', '지나가고 싶으면 나를 쓰러뜨려라.', '(가슴의 금 사이로 용암이 숨처럼 밝아졌다 어두워진다)'],
      gurma: ['(트림) …늪까지 다 먹었다.', '배불러… 움직이기 싫다… 그러니 못 지나간다.', '(코를 고는 듯 숨을 몰아쉰다)', '(톱니 이빨 사이로 붉은 침이 길게 늘어진다)', '위로 가는 길? 내 배 속에 있다.', '…가까이 오면 한입이다.', '(귀밑까지 찢어진 입이 히죽 웃는다)'],
    },
  },
  th: {
    dodge: ['พลาด', 'หลบได้', 'ปัดออก', 'ถูกกัน', 'ชกลม'],
    workTag: 'ที่ทำงานของฉัน',
    hall: { gym: 'ฟิตเนส', boxing: 'สโมสรมวยสากล' },
    dojoKind: { muay: 'ค่ายมวยไทย', tkd: 'สำนักเทควันโด', wingchun: 'สำนักหย่งชุน', savate: 'สโมสรซาวัต' },
    trainBtn: 'ฝึกที่ {h} หนึ่งชั่วโมง · {p} · ได้ค่าประสบการณ์ร่างกายนาทีละ {e} (เหนื่อยมาก)',
    trainOn: '{h} · {m} นาที · ค่าประสบการณ์ร่างกาย +{e}',
    trainTooTired: [
      'โค้ชส่ายหน้า "หน้าแบบนี้ฝึกแล้วเจ็บเปล่า ๆ วันนี้กลับไปพักเถอะ" (เหนื่อย {p}%)',
      '"ไปหายใจให้ทั่วท้องก่อน สภาพนี้ไม่ไหวสักเซ็ต" (เหนื่อย {p}%)',
      'พนักงานเลื่อนบัตรสมาชิกคืนมา "วันที่ล้า ๆ อย่าฝืน เดี๋ยวพรุ่งนี้ลุกไม่ขึ้น" (เหนื่อย {p}%)',
    ],
    trainSpent: [
      'แขนยกไม่ขึ้นแล้ว วันนี้พอแค่นี้ ต้องนอนก่อนถึงจะฝึกต่อได้',
      'ขาสั่นจนต้องทรุดนั่งกับพื้น ร่างกายร้องบอกให้หยุด',
      'ตาพร่าขาวไปหมด จิบน้ำสักอึกแล้วเลิกสำหรับวันนี้',
    ],
    fightHurt: [
      'กำปั้นชาไปหมด ชนะก็จริงแต่ร่างกายจำได้',
      'ล้มแล้วข้อมือพลิก ปวดตุบ ๆ',
      'ชายโครงเจ็บแปลบ ๆ ท่าจะโดนเต็ม ๆ ไปหนึ่งที',
      'ปากแตก รสเลือดติดลิ้น',
      'เข่าถลอก เลือดซึมออกมาที่กางเกง',
    ],
    gainTitle: 'สิ่งที่ร่างกายได้วันนี้',
    fatNow: 'ความเหนื่อยตอนนี้',
    giveRow: 'บริจาค',
    clogNote: '24 ชั่วโมงล่าสุด — วิญญาณที่เอาชนะได้ · จำนวนครั้งที่ล้มลง · โอบอลที่ได้ · ของที่เก็บได้',
    clogOpen: 'เปิด',
    thanks: {
      mart: ['รับถุงไหมคะ ใส่ให้นะคะ ขอบคุณค่ะ!', 'ขอบคุณค่ะ แวะมาใหม่นะคะ', 'ใบเสร็จทิ้งให้เลยไหมคะ ขอบคุณค่ะ', 'ช่วงเช้ามืดก็เปิดนะคะ ขอบคุณค่ะ!', 'ข้าวปั้นสามเหลี่ยมอุ่นแล้วอร่อยกว่าค่ะ ขอบคุณค่ะ', 'เช็กเงินทอนด้วยนะคะ ขอบคุณค่ะ', '(ยิงบาร์โค้ดแล้วก้มหัวนิด ๆ) ขอบคุณครับ'],
      pharmacy: ['หลังอาหาร 30 นาทีนะคะ ขอบคุณค่ะ ดูแลตัวเองด้วย', 'ถ้ายังไม่ดีขึ้น อย่าลืมไปโรงพยาบาลนะคะ ขอบคุณค่ะ', 'ดื่มน้ำเยอะ ๆ นะคะ ขอบคุณค่ะ', 'หายไว ๆ นะคะ ขอบคุณค่ะ', 'ยานี้อาจทำให้ง่วง ขับรถระวังด้วยนะคะ ขอบคุณค่ะ', '(ขีดปากกาบนซองยาให้) ขอบคุณค่ะ ทานตามนี้นะคะ'],
      food: ['ทานให้อร่อยนะคะ ขอบคุณค่ะ!', 'ให้เยอะเลยนะ ทานให้อร่อย~', 'ไม่พอบอกได้นะคะ ขอบคุณค่ะ!', 'วันนี้น้ำซุปกลมกล่อมเลย ขอบคุณครับ!', '(เช็ดมือกับผ้ากันเปื้อน) กินเยอะ ๆ นะ!', 'มาบ่อย ๆ เดี๋ยวแถมให้ ขอบคุณค่ะ~', 'ร้อนนะคะ ระวังด้วย ทานให้อร่อย!'],
      cafe: ['ดื่มให้อร่อยนะคะ ขอบคุณค่ะ!', 'เมล็ดวันนี้เปรี้ยวกำลังดีเลยค่ะ ขอบคุณค่ะ~', 'หลอดอยู่ทางโน้นนะคะ ขอบคุณค่ะ!', 'ออดสั่นแล้วมารับนะคะ ขอบคุณค่ะ', 'ขอให้เป็นวันที่ดีนะคะ!', '(วาดหน้ายิ้มเล็ก ๆ บนปลอกแก้ว) ขอบคุณค่ะ~', 'ใส่น้ำแข็งให้เยอะเลยค่ะ ขอบคุณค่ะ!'],
      bar: ['ค่อย ๆ ดื่มนะครับ ขอบคุณครับ', 'ถ้าต้องการอีกแก้ว แค่ยกมือก็พอครับ', 'คืนนี้ค่อนข้างเงียบนะครับ ขอบคุณครับ', '(เลื่อนแก้วมาให้แล้วพยักหน้า) ดื่มให้สนุกนะครับ', 'ถ้าเมาเดี๋ยวผมเรียกแท็กซี่ให้นะครับ ขอบคุณครับ', 'แก้วนี้น้ำแข็งละลายช้า ขอบคุณครับ'],
      hardware: ['ใช้ให้ดีนะครับ ขอบคุณครับ!', 'คมทื่อเมื่อไหร่เอามาลับได้ครับ', 'เลือกตัวทนเลยนะครับ ขอบคุณครับ', 'ระวังโดนบาดนะครับ ขอบคุณ!', '(ถอดถุงมือเปื้อนน้ำมันแล้วโบกมือ) แวะมาอีกนะครับ', 'ห่อด้วยหนังสือพิมพ์ให้แล้วครับ ขอบคุณครับ'],
      retail: ['ขอบคุณค่ะ! ต้องเข้ากับคุณแน่ ๆ', 'เปลี่ยนได้ภายในเจ็ดวันนะคะ ขอบคุณค่ะ~', 'เลือกของดีเลยค่ะ ขอบคุณค่ะ!', 'ใส่ถุงสองชั้นให้แล้วนะคะ ขอบคุณค่ะ', 'แวะมาใหม่นะคะ ขอบคุณค่ะ!', '(ผูกโบห่อของให้อีกรอบ) ขอบคุณค่ะ~', 'ของเพิ่งเข้าวันนี้ หมดไวแน่ ซื้อถูกจังหวะเลยค่ะ!'],
      salon: ['ดูเบาขึ้นเยอะเลยค่ะ ขอบคุณค่ะ!', 'สองวันนี้อย่าเพิ่งสระนะคะ ขอบคุณค่ะ~', 'คราวหน้าย้อมโคนไปด้วยกันนะคะ ขอบคุณค่ะ!', '(ยกกระจกให้ดูด้านหลัง) ถูกใจไหมคะ ขอบคุณค่ะ', 'เป่าผมอย่าใช้ลมแรงนะคะ ขอบคุณค่ะ!'],
      massage: ['ไหล่ตึงมากเลยค่ะ ขอบคุณค่ะ~', 'วันนี้ดื่มน้ำเยอะ ๆ นะคะ ขอบคุณค่ะ', 'มาอีกนะคะ จะคลายให้สบายเลย', '(พนมมือไหว้) ขอบคุณค่ะ', 'เดินห่อตัวมากไปเลยตึงค่ะ ขอบคุณค่ะ~', 'นอนตื่นมาจะสดชื่นกว่านี้ค่ะ ขอบคุณค่ะ'],
      laundry: ['มารับพรุ่งนี้บ่ายนะคะ ขอบคุณค่ะ!', 'คราบจะเอาออกให้เต็มที่ค่ะ ขอบคุณค่ะ', 'รีดให้ด้วยเลยนะคะ ขอบคุณค่ะ~', 'มีเหรียญอยู่ในกระเป๋าเสื้อค่ะ นี่ค่ะ ขอบคุณค่ะ!', '(ยื่นบัตรคิวให้) อย่าทำหายนะคะ ขอบคุณค่ะ'],
      clinic: ['ทานยาตามที่สั่งนะคะ ขอบคุณค่ะ', 'อย่าหักโหมนะคะ ขอบคุณค่ะ', 'อีกสามวันยังไม่ดีขึ้นมาใหม่นะคะ ขอบคุณค่ะ', 'ชำระเงินเรียบร้อยค่ะ ดูแลตัวเองนะคะ', '(ก้มหัวที่เคาน์เตอร์) หายไว ๆ นะคะ'],
      cinema: ['โรงอยู่สุดทางขวานะคะ ชมให้สนุกค่ะ!', 'ป๊อปคอร์นเพิ่งคั่วเลยค่ะ ขอบคุณค่ะ!', 'ปิดมือถือด้วยนะคะ ขอบคุณค่ะ~', 'แถวกลางดีที่สุดเลยค่ะ ขอบคุณค่ะ', '(ฉีกมุมตั๋วให้) ดูให้สนุกนะคะ'],
      gym: ['วันนี้ก็สู้ ๆ นะ! ขอบคุณ', 'อย่าลืมดื่มน้ำด้วยนะครับ ขอบคุณครับ!', 'ฝืนเกินเดี๋ยวเจ็บ ยืดเส้นก่อน!', '(โยนผ้าขนหนูให้) เช็ดเหงื่อไปด้วยนะ', 'คนที่ทำสม่ำเสมอชนะเสมอ ขอบคุณ!', 'ให้ช่วยจัดท่าไหมครับ ขอบคุณครับ~'],
      dojo: ['เข้าไปด้วยความเคารพนะ ขอบคุณ', 'วันนี้กลับไปเริ่มพื้นฐานใหม่ ขอบคุณ', '(พนมมือก้มหัว) เหงื่อออกเท่าไหร่ ร่างกายจำเท่านั้น', 'ถอดรองเท้าเข้าไปนะ ขอบคุณ', 'พักหายใจให้หายเหนื่อยก่อนค่อยเริ่มนะครับ ขอบคุณครับ'],
      lodge: ['พักผ่อนให้สบายนะคะ ขอบคุณค่ะ', 'อาหารเช้าเริ่มเจ็ดโมงค่ะ ขอบคุณค่ะ!', 'อยากได้ผ้าขนหนูเพิ่มบอกได้นะคะ ขอบคุณค่ะ', '(ยื่นกุญแจให้) ฝันดีนะคะ', 'เช็กเอาต์ไม่เกินเที่ยงนะคะ ขอบคุณค่ะ', 'ให้ห้องติดหน้าต่างแล้วนะคะ ขอบคุณค่ะ~'],
      guard: ['ขอบคุณที่ใช้บริการ เราจะคุ้มครองอย่างปลอดภัย', 'ตั้งแต่วันนี้ เราจะเป็นเงาของคุณ', 'ตรวจช่องทางติดต่อแล้ว ขอบคุณครับ', '(เคาะวิทยุสื่อสาร) ประจำตำแหน่งแล้ว ขอบคุณครับ', 'เจออันตรายหลบก่อนนะครับ คอยปกป้องคุณเป็นหน้าที่ของเรา'],
      mafia: ['ดี ใช้ลูกน้องเราให้คุ้ม', 'รับเงินแล้วงานก็ต้องเดิน ไม่ต้องห่วง', '(ขยี้บุหรี่ดับ) ขอบใจ อยู่กันไปนาน ๆ', 'ถ้าก่อเรื่องอย่าเอ่ยชื่อพวกเรา'],
    },
    tipBtn: 'ให้ทิป',
    tipTitle: 'ทิป — ตามน้ำใจ',
    tipSub: { bkk: 'กรุงเทพฯ ให้ทิปเศษเหรียญกันทั่วไป — ถ้าบริการดี', nyc: 'ที่นิวยอร์ก ทิปเป็นรายได้ส่วนใหญ่ในแต่ละวัน', dubai: 'ดูไบ ถ้าไม่มีค่าบริการ ให้ราว 10–15%', baba: 'บาบาโฮโยไม่ค่อยให้ทิป ถ้าทิ้งเศษเหรียญไว้ เขาจะวิ่งตามออกมาขอบคุณ', hk: 'ฮ่องกง ให้ทิปแค่ร้านทำผมกับสปา' },
    tipNoCash: 'ในกระเป๋าไม่มีเงินสดพอ',
    tipToast: 'ให้ทิป {p} — น้ำใจเล็ก ๆ นับเป็นการบริจาค',
    tipThanks: ['ตายแล้ว ใจดีจัง ขอบคุณค่ะ!', '(รับด้วยสองมือ) ขอบคุณจริง ๆ ค่ะ', 'ทิปแรกของวันเลย ขอให้โชคดีนะคะ!', 'คืนนี้ฉันได้กินข้าวอุ่น ๆ ก็เพราะคุณเลยค่ะ', 'แบบนี้คราวหน้าต้องดูแลให้ดีกว่าเดิมแล้ว ขอบคุณค่ะ!', '(เก็บแบงก์ใส่กระเป๋าผ้ากันเปื้อนแล้วยิ้มกว้าง) ขอบคุณค่ะ!', 'ว้าว ขอบคุณค่ะ จะจำไว้นะคะ'],
    tipThanksEsc: ['(ก้มหัวสั้น ๆ) ขอบคุณครับ จะประกบให้แน่นกว่าเดิม', 'ให้ทิปด้วยเหรอครับ งานนี้ยอมตายแทนเลย', 'ขอบคุณครับ จะซื้อกาแฟให้เพื่อน ๆ', '(เก็บใส่กระเป๋า) คืนนี้จะเฝ้าให้ทั้งคืน ไม่หลับเลยสักงีบครับ', 'ไม่ต้องพูดก็รู้ครับ จะดูแลอย่างดี'],
    escFlyPgName: 'หัวหน้าทีมคุ้มกัน',
    escFlyMafName: 'รุ่นพี่ในแก๊ง',
    escFlyPgAsk: ['เดินทางต่างประเทศนะครับ ตั๋วของพวกเรา {n} คน ทางลูกค้าต้องเป็นผู้ชำระ — คนละ {e} รวม {p}', 'ขึ้นเครื่องไปด้วยกันครับ ตามระเบียบตั๋วบอดี้การ์ดผู้ว่าจ้างจ่าย {n} คน รวม {p}'],
    escFlyMafAsk: ['จะพาลูกน้องเราไปด้วยเหรอ ตั๋วแกออกเอง {n} คน {p}', 'ข้ามทะเลก็ตามไปได้ แต่ค่าเครื่องบินตามหัว — {p}'],
    escFlyYes: 'ไปด้วยกัน · {p}',
    escFlyNo: 'จบสัญญาที่นี่',
    escFlyWait: 'ขอคิดดูก่อน (ไม่ขึ้นเครื่อง)',
    escFlyCashOnly: '“พวกเรารับแต่เงินสด เงินในบัญชีไม่เอา”',
    escFlyPoor: '“เงินไม่พอค่าตั๋วครับ เตรียมเงินสดให้พอแล้วค่อยกลับมานะครับ”',
    escFlyPgOk: ['จะประกบหน้าหลังไปจนถึงประตูขึ้นเครื่องครับ', 'บนเครื่องจะนั่งริมทางเดินครับ', 'ถึงแล้วจะตั้งเครือข่ายติดต่อในพื้นที่ก่อนเลยครับ'],
    escFlyMafOk: ['ได้ ไปถึงที่นั่นพวกเราก็คอยระวังหลังให้แก', 'เดี๋ยวโทรบอกพวกในพื้นที่ไว้ก่อน', 'ข้าวบนเครื่องไม่อร่อยก็จะทนให้'],
    escFlyPgBye: ['สัญญาจบตรงนี้ครับ ขอให้เดินทางปลอดภัย', 'ขอบคุณครับ คราวหน้าเรียกใช้อีกนะครับ'],
    escFlyMafBye: ['เออ กลับมาแล้วค่อยเรียก', 'จะไปคนเดียวเหรอ ระวังตัวล่ะ'],
    escFlyPaid: 'ตั๋วของบอดี้การ์ด · ลูกน้อง {n} คน {p} — ขึ้นเครื่องไปด้วยกัน',
    escHomeShort: 'สัญญาของ{tag}จบลงในต่างแดน — หักค่าตั๋วกลับจากบัญชีได้ {p} แต่ยังขาด {o} พวกเขาจะมาทวง',
    escHomePaid: 'สัญญาของ{tag}จบลงในต่างแดน — ค่าตั๋วกลับ {p} ถูกหักจากบัญชีแล้ว',
    debtPgTag: 'ฝ่ายเคลียร์บัญชีบริษัทคุ้มกัน',
    debtMafTag: 'ลูกน้องที่มาทวงเงิน',
    debtPgTake: ['มาเคลียร์ค่าตั๋วของพนักงานที่บินกลับครับ ขอเก็บจากกระเป๋าเลยนะครับ', 'ตามสัญญาข้อนี้ครับ ค่าตั๋วขากลับ วันนี้ขอเก็บบางส่วน', 'ติดต่อไม่ได้เลยมาเองครับ ขอเคลียร์นะครับ'],
    debtMafTake: ['ค่าเครื่องบินลูกน้องเรา ไม่ได้ลืมใช่ไหม', 'บัญชีว่างใช่ไหม งั้นก็กระเป๋าตังค์', '(ดึงกระเป๋าตังค์ออกมา) ไม่คิดดอกนะ ใจดีไหมล่ะ'],
    debtPgDone: ['เคลียร์เรียบร้อยครับ คราวหน้าใช้บริการอีกนะครับ', 'ยืนยันชำระค่าตั๋วครบแล้วครับ ขอบคุณครับ'],
    debtMafDone: ['พอแล้ว ตอนนี้สะอาดแล้ว', 'จบบัญชี คราวหน้าเตรียมค่าตั๋วก่อน'],
    debtPgEmpty: ['กระเป๋าว่างนะครับ คราวหน้าจะมาใหม่', 'วันนี้มือเปล่า ยอดคงเหลือจะลงบัญชีไว้ครับ'],
    debtMafEmpty: ['กระเป๋าแบน เดี๋ยวมาใหม่', '(จิ๊ปาก) คราวหน้าเติมไว้ด้วย'],
    debtToast: 'หักเงิน {p} จากกระเป๋าเป็นค่าตั๋วของบอดี้การ์ด · ลูกน้องที่บินกลับ — ยังค้าง {o}',
    debtToastDone: 'จ่ายค่าตั๋ว {p} ครบแล้ว — หนี้จบแล้ว',
    debtToastEmpty: 'กระเป๋าว่าง เขาจึงกลับไปมือเปล่า — ยังค้าง {o} (ถึงเวลาจะมาอีก)',
    fordNeedGurma: 'ข้ามน้ำตื้นได้ก็ต่อเมื่อล้มกูร์มาที่เฝ้าทางอยู่ เงินหรืออาหารก็ใช้ไม่ได้',
    gurmaFull: ['…เอิ้ก ท้องจะแตกแล้ว เอาไปไกล ๆ', 'กินไม่ลงแล้ว… กลืนทั้งบึงไปแล้ว', '(สะบัดหน้าหนี) แค่กลิ่นก็เอียน', 'อาหารพอแล้ว… จะนั่งทับแกแทน', '(ตบพุงแล้วเรอ) …จะผ่านก็ข้ามศพข้าไป'],
    gurmaNoEat: 'ไม่กินอะไรอีกแล้ว',
    gurmaChoke: ['(ขนมปังที่ฝืนกลืนติดคอ สำลักโครกคราก)', 'แค่ก… นี่มัน… เมฆ…?', '(ตาเหลือก มือกุมพุง)'],
    cloudChoke: 'กูร์มาฝืนกลืนขนมปังรสเมฆจนจุก — 30 วินาทีฟื้นตัวไม่ได้และพลังลดลงครึ่งหนึ่ง รุมเลย',
    shout: {
      ashgal: ['(กรงเล็บลาวาฟาดฟันอากาศอย่างบ้าคลั่ง)', '(ยกกำปั้นทั้งสองขึ้นสูงแล้วทุบพื้นลงตามทางผ่าน)', '(เหวี่ยงแขนที่หลอมละลายขวางทางไว้)', '(ไฟถ่านลามเป็นวงใต้เท้า)', '(โซ่ไฟสองเส้นรัดตัวกระชากเข้ามา)', '(ดินแยกแล้วเสาเพลิงพุ่งเป็นแถว)', 'จงออกมา เหล่าผู้ตายแห่งธรณีประตู'],
      gurma: ['(แขนยาวที่ห้อยออกนอกตัวตะปบกว้างด้วยกรงเล็บ)', '(พองแก้มแล้วถ่มน้ำลายที่กลายเป็นบึง)', '(ร่างที่บวมเป่งทิ้งตัวลงกับพื้น พื้นรอบตัวสั่นสะเทือน)', 'ถุย! (น้ำลายบึงพุ่งมา)'],
    },
    rage: { ashgal: 'ไม่มีใครได้เกิดใหม่ ประตูนี้ข้าเฝ้าเอง!', gurma: 'กล้าปลุกข้าที่อิ่มอยู่เหรอ …จะกลืนแกด้วย!' },
    sitIdle: {
      ashgal: ['กลับไป ต่อจากนี้คือทางเกิดใหม่', '(ประกายไฟกระเด็นออกจากซอกหนามบนบ่า)', 'กรรมของแกยังหนักอยู่', '(ลาวาหยดติ๋งๆ จากปลายเล็บที่หลอมละลาย)', 'อยากผ่านก็ล้มข้าให้ได้', '(ลาวาในรอยแตกบนอกสว่างแล้วมืดลงเหมือนลมหายใจ)'],
      gurma: ['(เรอ) …กินทั้งบึงแล้ว', 'อิ่ม… ไม่อยากขยับ… เพราะงั้นแกผ่านไปไม่ได้', '(หายใจฟืดฟาดเหมือนกรน)', '(น้ำลายแดงย้อยยาวลอดซี่ฟันแหลม)', 'ทางขึ้นข้างบนเหรอ อยู่ในท้องข้านี่', '…เข้ามาใกล้ก็แค่คำเดียว', '(ปากที่ฉีกถึงใบหูแสยะยิ้ม)'],
    },
  },
  en: {
    dodge: ['Miss', 'Dodged', 'Deflected', 'Blocked', 'Whiff'],
    workTag: 'My workplace',
    hall: { gym: 'Gym', boxing: 'Boxing club' },
    dojoKind: { muay: 'Muay Thai camp', tkd: 'Taekwondo dojang', wingchun: 'Wing Chun kwoon', savate: 'Savate club' },
    trainBtn: 'One hour at {h} · {p} · {e} Body EXP per minute (very tiring)',
    trainOn: '{h} · {m} min · Body EXP +{e}',
    trainTooTired: [
      'The coach shakes his head. "You look exhausted. You’ll only hurt yourself. Go home and rest for today." (Fatigue {p}%)',
      '"Catch your breath first. You won’t last a single set like this." (Fatigue {p}%)',
      'The front desk slides your card back. "Push it on a tired day and there’s no tomorrow." (Fatigue {p}%)',
    ],
    trainSpent: [
      'Your arms won’t go up anymore. That’s it for today — you need sleep before you can go again.',
      'Your legs shake and you sink to the floor. Your body is screaming at you to stop.',
      'Your vision goes white. One sip of water and you call it a day.',
    ],
    fightHurt: [
      'Your knuckles sting. Even a fight you win leaves a mark.',
      'You rolled your wrist going down. It aches.',
      'Your ribs twinge. One of those punches landed clean.',
      'The inside of your mouth is cut. You taste blood.',
      'You skinned your knee. Blood is seeping through your trousers.',
    ],
    gainTitle: 'What your body built today',
    fatNow: 'Fatigue now',
    giveRow: 'Donations',
    clogNote: 'Last 24 hours — souls defeated · times you fell · obols earned · items picked up',
    clogOpen: 'Open',
    thanks: {
      mart: ['Need a bag? There you go. Thanks!', 'Thank you — come again!', 'Shall I bin the receipt? Thanks!', 'We’re open all night. Thank you!', 'Rice balls are better warmed up. Thanks!', 'Check your change. Thank you~', '(Beeps the barcode and gives a little nod) Thanks.'],
      pharmacy: ['Thirty minutes after meals. Thank you — take care of yourself.', 'If it doesn’t clear up, do see a doctor. Thanks.', 'Drink plenty of water. Thank you.', 'Get well soon. Thanks.', 'It may make you drowsy — careful driving. Thank you.', '(Marks the packet with a pen) Thanks, take them like this.'],
      food: ['Enjoy your meal! Thank you!', 'I gave you a big portion. Enjoy~', 'Shout if you want more. Thanks!', 'The broth came out just right today. Thank you!', '(Wipes hands on the apron) Eat up!', 'Become a regular and I’ll throw in extras. Thanks~', 'It’s hot, careful. Enjoy!'],
      cafe: ['Enjoy! Thank you!', 'Today’s beans have a lovely brightness. Thanks~', 'Straws are over there. Thank you!', 'Come up when the buzzer goes. Thanks.', 'Have a good day!', '(Draws a tiny smiley on the sleeve) Thank you~', 'I put in plenty of ice. Thanks!'],
      bar: ['Take your time. Thanks.', 'Another one? Just raise a hand.', 'Quiet night tonight. Cheers.', '(Slides the glass over with a nod) Enjoy.', 'If you get wobbly, I’ll call you a cab. Thanks.', 'The ice in this one melts slow. Thank you.'],
      hardware: ['Use it well. Thanks!', 'Bring it back when it dulls — I’ll sharpen it.', 'You picked the sturdy one. Thank you.', 'Mind your fingers. Thanks!', '(Peels off an oily glove and waves) Come again.', 'Wrapped it in newspaper for you. Thanks.'],
      retail: ['Thank you! It’ll suit you.', 'Exchanges within seven days. Thanks~', 'Good choice. Thank you!', 'I double-bagged it. Thank you.', 'Drop by again. Thanks!', '(Ties the ribbon one more time) Thank you~', 'That only came in today — it won’t last. Nice timing!'],
      salon: ['You look so much lighter. Thank you!', 'Don’t wash your hair for two days. Thanks~', 'Next time let’s do the roots too. Thank you!', '(Holds up a mirror to show the back) Happy? Thank you.', 'Don’t blast it with a hot dryer. Thanks!'],
      massage: ['Your shoulders were in knots. Thank you~', 'Drink lots of water today. Thanks.', 'Come again — I’ll loosen you right up.', '(Presses palms together in a wai) Thank you.', 'You walk too hunched, that’s why. Thanks~', 'You’ll feel even better after a night’s sleep. Thank you.'],
      laundry: ['Pick it up tomorrow afternoon. Thank you!', 'I’ll get that stain out as best I can. Thanks.', 'I’ll iron it too. Thank you~', 'There was a coin in the pocket — here. Thanks!', '(Hands over a ticket) Don’t lose it. Thank you.'],
      clinic: ['Take it exactly as prescribed. Thank you.', 'Don’t overdo it. Thanks.', 'If it’s the same in three days, come back. Thank you.', 'You’re all paid up. Look after yourself.', '(Bows at the desk) Get well soon.'],
      cinema: ['Screen’s at the far right. Enjoy the film!', 'The popcorn’s fresh. Thank you!', 'Phones off, please. Thanks~', 'The middle rows are the best. Thank you.', '(Tears the stub and hands it over) Enjoy.'],
      gym: ['Go get it today! Thanks.', 'Keep drinking water as you go. Thanks!', 'Push too hard and you’ll get hurt — stretch first!', '(Tosses you a towel) Wipe as you go.', 'The steady ones always win. Thanks!', 'Want me to check your form? Thanks~'],
      dojo: ['Enter with respect. Thank you.', 'Back to the basics today. Thank you.', '(Bows with palms together) The body remembers every drop of sweat.', 'Barefoot inside, please. Thanks.', 'Settle your breath before you start. Thanks.'],
      lodge: ['Rest well. Thank you.', 'Breakfast is from seven. Thanks!', 'Just ask if you need more towels. Thank you.', '(Hands over the key) Sweet dreams.', 'Check-out by noon. Thank you.', 'I’ve given you a room with a window. Thank you~'],
      guard: ['Thank you for the contract. We’ll keep you safe.', 'From today, we’re your shadow.', 'Comms confirmed. Thank you.', '(Taps the radio) Team in position. Thank you.', 'If it looks bad, step back first. Blocking is our job.'],
      mafia: ['Good. Put my boys to work.', 'Money paid, job done. Don’t worry.', '(Grinds out a cigarette) Thanks. Let’s keep this going.', 'If you start trouble, don’t drop our name.'],
    },
    tipBtn: 'Tip',
    tipTitle: 'Tip — whatever feels right',
    tipSub: { bkk: 'Small tips are common in Bangkok — if the service was good', nyc: 'In New York, tips are a big part of a worker’s pay', dubai: 'In Dubai, about 10–15% when no service charge is added', baba: 'Tipping is rare in Babahoyo. Leave your change and they\'ll run out to thank you', hk: 'In Hong Kong, tips go to salons and spas only' },
    tipNoCash: 'You don’t have that much cash in your wallet.',
    tipToast: 'Tipped {p} — a small kindness, counted as a donation',
    tipThanks: ['Oh, you didn’t have to! Thank you!', '(Takes it with both hands) Thank you, truly.', 'My first tip today. Bless you!', 'Thanks to you, I’ll eat something warm tonight.', 'Now I’ll have to do even better next time. Thanks!', '(Tucks the note into the apron pocket with a big smile) Thank you!', 'Wow, thank you. I’ll remember you.'],
    tipThanksEsc: ['(A short bow) Thank you. I’ll stick even closer.', 'A tip too? I’d take a bullet for this job now.', 'Thanks. Coffee for the team is on me.', '(Pockets it) I won’t sleep a wink tonight — I’ll keep watch.', 'No need to say it. I’ll look after you.'],
    escFlyPgName: 'Protection team lead',
    escFlyMafName: 'Veteran crew member',
    escFlyPgAsk: ['We’re travelling abroad. Our {n} tickets are on the client — {e} each, {p} in total.', 'We fly with you. By the rules, the client buys the guards’ tickets. {n} of us, {p} in all.'],
    escFlyMafAsk: ['Taking my boys along? You buy the tickets. {n} of them — {p}.', 'We’ll follow you over the sea. Plane fare by head count, though — {p}.'],
    escFlyYes: 'Go together · {p}',
    escFlyNo: 'End the contract here',
    escFlyWait: 'Think it over (don’t board)',
    escFlyCashOnly: '“Cash only. We don’t take bank transfers.”',
    escFlyPoor: '“Not enough for the tickets. Fill your wallet first.”',
    escFlyPgOk: ['We’ll cover you front and back all the way to the gate.', 'We’ll take the aisle seats on board.', 'On arrival we’ll set up local comms first.'],
    escFlyMafOk: ['Fine. We’ll watch your back over there too.', 'I’ll ring the local boys ahead of time.', 'Even if the plane food’s bad, we’ll live.'],
    escFlyPgBye: ['The contract ends here. Have a safe trip.', 'Thank you. Call on us again.'],
    escFlyMafBye: ['Right. Call us when you’re back.', 'Going alone? Watch yourself.'],
    escFlyPaid: 'Tickets for {n} guards / crew — {p}. They board with you',
    escHomeShort: '{tag}’s contract ended abroad — {p} of the fare home came out of your account, but {o} is still owed. They’ll come to collect.',
    escHomePaid: '{tag}’s contract ended abroad — the fare home, {p}, came out of your account.',
    debtPgTag: 'Security firm billing officer',
    debtMafTag: 'Crew collecting a debt',
    debtPgTake: ['I’m here to settle the tickets for the staff who flew home. I’ll take it from your wallet.', 'Under the terms of your contract, I’m here to collect part of the return airfare today.', 'You weren’t answering, so I came in person. Let’s settle.'],
    debtMafTake: ['My boys’ plane fare. You didn’t forget, right?', 'Account’s empty, huh? Then it’s the wallet.', '(Pulls out your wallet) No interest. Aren’t I nice?'],
    debtPgDone: ['All settled. Please use us again.', 'Airfare paid in full. Thank you.'],
    debtMafDone: ['Done. You’re clean now.', 'Square. Next time, sort the fare first.'],
    debtPgEmpty: ['Your wallet’s empty. I’ll come back another time.', 'Empty-handed today. The balance stays on the books.'],
    debtMafEmpty: ['Empty wallet. We’ll be back.', '(Clicks tongue) Fill it up before we come again.'],
    debtToast: 'They took {p} from your wallet for the fares of the guards / crew who flew home — {o} left',
    debtToastDone: 'You paid the remaining {p} in airfare — your debt is cleared',
    debtToastEmpty: 'Your wallet was empty, so they left with nothing — {o} still owed (they’ll come again)',
    fordNeedGurma: 'The ford can only be crossed once Gurma, who guards the crossing, is brought down. Neither money nor food will move him.',
    gurmaFull: ['…Urp. I’ll burst. Take it away.', 'No more… room. I swallowed the whole swamp.', '(Jerks his head away) Even the smell is too much.', 'Enough food… I’ll sit on you instead.', '(Pats belly, belches) …Want to pass? Get over me.'],
    gurmaNoEat: 'Won’t eat anymore',
    gurmaChoke: ['(The bread he forced down sticks in his throat — he gags and wheezes)', 'Hkk… what… cloud…?', '(His eyes roll back as he clutches his belly)'],
    cloudChoke: 'Gurma forced down the cloud-flavoured bread and choked on it — for 30 seconds he can’t regenerate and his strength is halved. Hit him now.',
    shout: {
      ashgal: ['(Lava claws slash wildly through the air)', '(Raises both fists high and smashes the ground along the passage)', '(A molten arm sweeps across to bar the way)', '(Embers spread in a ring around his feet)', '(Two fiery chains wrap and drag you in)', '(The ground splits and pillars of fire rise in a row)', 'Rise, dead of the threshold.'],
      gurma: ['(Arms trailing from his body rake wide with hooked claws)', '(Puffs his cheeks and spits saliva that turns to swamp)', '(His swollen body slams down and the ground around shakes)', 'Ptoo! (A gob of swamp flies at you)'],
    },
    rage: { ashgal: 'No one is reborn. This gate is mine to hold!', gurma: 'You woke me when I’m full? …I’ll swallow you too!' },
    sitIdle: {
      ashgal: ['Turn back. Beyond here lies the road to rebirth.', '(Sparks spit from between the spikes on his shoulders)', 'Your karma is still heavy.', '(Lava drips from the tips of his molten claws)', 'If you want through, bring me down.', '(The lava in the cracks of his chest brightens and dims like breath)'],
      gurma: ['(Belch) …Ate the whole swamp.', 'So full… don’t want to move… so you can’t pass.', '(Breathes heavily, almost snoring)', '(A long strand of red drool hangs between his jagged teeth)', 'The way up? It’s in my belly.', '…Come close and you’re one bite.', '(A mouth torn to the ears grins)'],
    },
  },
};
