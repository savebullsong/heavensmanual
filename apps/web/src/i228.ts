// 228차 글자: 건물 관리 늘 · 해방 결사(옛 길드) · 해방 결속 · 단속 · 천궁대 · 마귀 · 양궁 '천사 지키기' · 택시 천사 · 더스팅
import type { Lang } from './i18n.ts';

export interface T228 {
  bldNoneAll: string; bldHellView: string;
  /** 영격 창: 육격 막대의 이름 */
  realExp: string;
  /** 임대 상점: 직원이 있을 때의 인건비 안내 · 직원 없는 가게에 든 손님 · 신고 아이콘의 풀이 */
  staffWage: string; noStaffShut: string; reportTip: string;
  /** 관리자 순간이동: 마피아 사무실 */
  tpMafia: string;
  /** 더스팅이 잠든다 · 깨어난다 (물건 이름 없이) — {w}: 천국에서는 · 현실에서는 */
  dustOff: string; dustOn: string; dustHeaven: string; dustReal: string;
  /** 택시 천사 목록: 갈래 · 값 */
  /** 천궁대 · 마귀 */
  magwiName: string; magwiTitle: string; magwiLook: string; archerTitle: string; archerLook: string; archerLines: string[];
  magwiHi: string[]; magwiTalk: string[]; magwiOpts: [string, string, string]; magwiGameIntro: string[]; magwiAfter: string[]; magwiBest: string[];
  /** 자리를 비운 사이의 일 */
  awayWorkGo: string; awayWorkDone: string; awayWorkTired: string; hm: string; hOnly: string; mOnly: string;
  /** 더스팅 내구 1% 바닥 · 오버더스팅 영구 내구 */
  enhFloor: string; enhWarnLast: string; enhFailLast: string; overWarn: string; overLoss: string; overGone: string;
  /** 미리 마셨다 · 먹었다 (잠긴 칸이 없을 때) */
  aheadD: string; aheadH: string; aheadFullD: string; aheadFullH: string;
  /** 마귀 권속: 화살이 떨어졌다 */
  magwiDry: string[];
  /** 해방 결속 탭 */
  libTab: string; libDesc: string; libCount: string; libWarn: string; libMe: string; libEmpty: string; libJoin: string; libOff: string; libJoined: string; libLeft: string; libFull: string; libNoSoc: string; libBondOff: string;
  /** 결사원끼리는 일반 결속 불가 */
  bondNoComrade: string;
  /** 해방 결사 단속: 수배 까닭 · 감찰국 직원 이름표 · 말 */
  wantedCell: string; inspTitle: string; raidInsp: string[]; raidLegion: string[]; raidFlee: string[]; raidGone: string;
  htStop: string; htArmy: string; htTown: string; htSanct: string; htFun: string; htSpot: string; htView: string; htFree: string;
}

export const X228: Record<Lang, T228> = {
  ko: {
    bldNoneAll: '아직 가진 건물이 없다. 구름 위 오두막 · 현실의 집 · 상가를 갖게 되면 여기서 관리한다.',
    bldHellView: '지옥에서는 보기만 할 수 있다 — 가구 배치 · 간판 · 연장은 지상에서.',
    realExp: '현실 경험치',
    staffWage: '직원이 있어야 가게가 팝니다. 직원 인건비는 계약에 내신 우주새 깃털 중 일부에서 나갑니다.',
    noStaffShut: '계산대가 비어 있다 — 직원이 없는 가게는 아무것도 팔지 않는다.',
    reportTip: '신고',
    tpMafia: '마피아 사무실',
    dustOff: '{w} 에틸라 더스팅이 작동하지 않는다. 가진 것의 빛들이 숨을 멎었다.', dustOn: '지옥의 공기에 에틸라 더스팅이 다시 숨을 쉰다.', dustHeaven: '천국에서는', dustReal: '현실에서는',
    magwiName: '마귀', magwiTitle: '천궁대 양궁장 관리병',
    magwiLook: '천궁대 소속 병사. 활을 들고 있지만 쏘는 모습을 본 사람은 드물다. 날개 끝 깃털이 몇 개 빠져 있다.',
    archerTitle: '천궁대 궁수', archerLook: '시위를 당긴 채 숨을 고르는 궁수 천사. 과녁의 금 고리만 본다.',
    archerLines: ['조용히. 지금 숨 고르는 중이야.', '바람이 없으니 핑계도 없지.', '금 고리 세 번 연속이면 오늘은 끝.', '팔꿈치 높이 봐. 내가 아니라 과녁을.', '천궁대에 들어오면 손끝이 먼저 늙어.', '마귀? 그 애는 양궁장 담당이야. 말 걸어 봐, 심심해할 거야.', '오늘 밤 경계 근무 순번이 나야. 잠은 다음 생에.', '지옥 놈들은 정면으로 안 와. 늘 비스듬히 와.', '활은 무기가 아니야. 약속이지. 쏘면 끝까지 간다는.'],
    magwiHi: ['…아, 손님이네. 양궁장 맞아요. 저는 마귀. 여기 지키는 사람.', '어서 와요. 오늘 처음 온 사람이에요. 아니, 이번 주에.', '천궁대 양궁장이에요. 쏘는 건 손님이 하고, 줍는 건 제가 해요.', '아, 또 무시하러 온 거 아니죠? …농담이에요. 반은.'],
    magwiTalk: ['저 원래는 전투조였어요. 시험에서 세 번 떨어지고 여기로 왔어요. 다들 잘됐다고 했어요. 저만 빼고.', '동기들은 이번 달에 지옥 경계로 파견 갔어요. 저는 과녁 줄 세우고요. 줄은 잘 세워요, 진짜로.', '상관님이 제 이름을 한 번도 제대로 불러 준 적이 없어요. 늘 \'거기 양궁장\'.', '천국은 다 행복하다고 하잖아요. 그건 위층 얘기예요. 1층 군부대는 그냥… 근무예요.', '이직 생각해요. 우체국에서 편지 분류하는 천사 뽑는대요. 활 대신 도장 들면 되잖아요.', '제가 쏘면 바람이 꼭 반대로 불어요. 천국인데 바람이 왜 불어요? 저 쏠 때만.', '날개 깃털 빠진 거 보이죠? 스트레스래요. 천사도 털 빠져요.', '다들 제가 못 쏘는 줄 알아요. 맞아요. 근데 과녁 보는 눈은 제일 좋아요. 그건 아무도 안 물어봐요.', '여기 기록판 1등 이름은 다 손님들이에요. 천궁대 이름은 하나도 없어요. 웃기죠.', '언젠가 전투조로 돌아갈 거예요. 아마. 아마도요.', '지옥 악마들 그림, 제가 직접 그렸어요. 과녁용으로. 그림은 칭찬받았어요. 그림만.'],
    magwiOpts: ['대화하기', '게임 참가 — 천사 지키기', '나가기'],
    magwiGameIntro: ['천사 지키기예요. 뒤에 천사 셋이 서 있어요. 손님은 움직이면 안 돼요.', '쏠 방향을 누르면 화살이 나가요. 악마를 누르는 게 아니라 방향이에요.', '악마가 뒷줄까지 오면 천사가 한 명씩 사라져요. 셋 다 사라지면 끝.', '가로질러 지나가는 놈은 천사를 안 쳐요. 맞히면 점수가 더 커요. 날개 달린 지원군은 쏘지 말고 들여보내요 — 천사가 하나 돌아와요.'],
    magwiAfter: ['…잘 쐈어요. 저보다는요. 그건 기준이 낮은 거지만.', '수고했어요. 화살은 제가 주울게요. 늘 그렇듯.', '기록판에 이름 올라갔는지 봐요. 저는 안 볼게요.', '다시 해요? 저는 여기 있어요. 어디 안 가요. 갈 데가 없어요.'],
    magwiBest: ['기록판 맨 위네요. …축하해요. 진심이에요.', '와. 그 점수면 전투조 들어가요. 저 대신 가 줄래요?'],
    awayWorkGo: '자리를 비운 사이에도 {t} 일했다 — 받을 돈 {n}.', awayWorkDone: '자리를 비운 사이 {t} 더 일해 8시간을 채웠다. 그 뒤로 {r} 꾸벅 졸며 쉬었다.', awayWorkTired: '자리를 비운 사이 {t} 일하다 지쳐 손을 놓았다. 그 뒤로 {r} 꾸벅 졸며 쉬었다.', hm: '{h}시간 {m}분', hOnly: '{h}시간', mOnly: '{m}분',
    enhFloor: '{item}의 내구가 1%뿐이다. 가루를 더 견디지 못한다 — 대장장이에게 먼저 수리하자.', enhWarnLast: '남은 내구 {d}% — 실패하면 내구 1%만 남을 수 있고, 그러면 수리하기 전까지 더스팅할 수 없다.', enhFailLast: '가루가 흩어지고 {item}이(가) 간신히 버텼다 — 내구 1%. 수리하기 전엔 더스팅할 수 없다.', overWarn: '오버더스팅 — 실패하면 절반의 확률로 최대 내구가 1% 준다. 한계 없이 줄고, 0%가 되면 박살난다.', overLoss: '최대 내구 1% 감소(최대 {p}%) — 대장장이의 합련으로 되돌린다.', overGone: '가루가 터지듯 흩어지고, 닳고 닳은 {item}이(가) 끝내 버티지 못했다. 박살났다.',
    aheadD: '미리 마셔 두었다 — 다음 끼니 때까지 목마름 칸이 차오르지 않는다.', aheadH: '미리 먹어 두었다 — 다음 끼니 때까지 굶주림 칸이 차오르지 않는다.', aheadFullD: '이미 넉넉히 마셔 두었다. 목이 더 마르지 않는다.', aheadFullH: '이미 넉넉히 먹어 두었다. 배가 더 부르지는 않다.',
    magwiDry: ['화살이 없어요. 가방에 화살 좀 넣어 주세요.', '…시위만 당기고 있어요. 쏠 게 없어요.', '빈 화살통이에요. 이번엔 진짜 제 탓 아니에요.'],
    libTab: '해방 결속',
    libDesc: '해방 결속을 선택한 해방 결사원들은 결속 계약과 같이 지옥에서 전리품과 위치 등 많은 것을 공유한다. 최대 12명까지 결속할 수 있으며, 12명이 차지 않으면 남은 자리에 권속도 함께한다. 인스턴스 지역에 함께 입장한다. 단, 5인 이상의 결속이 발각되면 불순세력으로 규정되어 감찰국과 군단병에게 해체될 것이다. 해방 결속은 부활 장소를 공유할 수 있으며, 범위는 지정한 장소에서 3층 이내다.',
    libCount: '해방 결속 {n}/{m}명', libWarn: '같은 층 들판에 다섯 이상 모이면 불순세력 — 감찰국이 지켜본다', libMe: '나', libEmpty: '아직 해방 결속한 결사원이 없다.',
    libJoin: '결속하기', libOff: '결속해제', libJoined: '해방 결속에 이름을 올렸다.', libLeft: '해방 결속을 풀었다.',
    libFull: '해방 결속은 열두 명까지다.', libNoSoc: '해방 결사에 들어야 해방 결속을 할 수 있다.', libBondOff: '해방 결속을 맺어 다른 결속 계약이 해지됐다.',
    wantedCell: '같은 층 들판에 결사원과 권속이 다섯 이상 모였다 — 불순세력으로 수배됐다. 다음에 죽을 때까지 지옥의 경비병과 군단병이 덮친다.',
    inspTitle: '감찰국 단속반',
    raidInsp: ['불순세력 확인. 넷을 넘겼군.', '감찰국이다. 그 자리에서 흩어져.', '다섯 이상 모이면 계약 위반이야. 몰랐다고는 못 하지.', '이름 적는다. 하나, 둘, 셋, 넷, 다섯…', '해방? 웃기지 마. 장부에 올라갈 뿐이야.', '결사 따위로 지옥이 바뀔 것 같나.', '층 반대편에 있어도 소용없어. 장부에선 같은 줄이야.', '권속도 머릿수다. 세어 봤다.', '군단, 앞으로. 나는 기록만 한다.'],
    raidLegion: ['군단 출동. 무리부터 흩어 놓는다.', '감찰국 명령이다. 모인 놈들을 쳐라!', '넷을 넘긴 놈들이 여기 있다!', '불순세력 해체 작전 개시.', '창병 앞으로! 궁병은 뒤를 막아라!', '정찰병이 찾았다. 이놈이 그 결사다.', '멀리 있다고 빠질 줄 알았나. 하나씩 찾아간다.'],
    raidFlee: ['보고하러 간다. 다들 이름 외워 둬라.', '본청에 올린다! 길 비켜!', '이 장부만 넘기면 끝이야.'],
    raidGone: '감찰국 단속반이 모두 쓰러졌다 — 보고는 올라가지 않았다.',
    bondNoComrade: '같은 해방 결사원끼리는 결속 계약을 맺을 수 없다 — 해방 결사 창의 해방 결속을 쓴다.',
    htStop: '정류장', htArmy: '군부대', htTown: '거리', htSanct: '성소', htFun: '놀이공원', htSpot: '명소', htView: '구름섬 전망대', htFree: '무료',
  },
  th: {
    bldNoneAll: 'ยังไม่มีอาคาร เมื่อมีกระท่อมบนเมฆ บ้านในโลกจริง หรือร้านเช่า จะจัดการได้ที่นี่',
    bldHellView: 'ในนรกดูได้อย่างเดียว — จัดเฟอร์นิเจอร์ ป้าย และต่อสัญญาได้บนโลก',
    realExp: 'ค่าประสบการณ์โลกจริง',
    staffWage: 'ร้านจะขายได้ก็ต่อเมื่อมีพนักงาน ค่าจ้างพนักงานหักจากส่วนหนึ่งของขนนกจักรวาลที่จ่ายตอนทำสัญญา',
    noStaffShut: 'เคาน์เตอร์ว่าง — ร้านที่ไม่มีพนักงานไม่ขายอะไรเลย',
    reportTip: 'รายงาน',
    tpMafia: 'สำนักงานมาเฟีย',
    dustOff: '{w}ดัสติ้งเอทิลาไม่ทำงาน แสงของสิ่งที่ถืออยู่หยุดหายใจ', dustOn: 'ในอากาศนรก ดัสติ้งเอทิลากลับมาหายใจอีกครั้ง', dustHeaven: 'บนสวรรค์', dustReal: 'ในโลกจริง',
    magwiName: 'มากวี', magwiTitle: 'ผู้ดูแลสนามยิงธนู กองธนูสวรรค์',
    magwiLook: 'ทหารสังกัดกองธนูสวรรค์ ถือธนูอยู่แต่แทบไม่มีใครเคยเห็นเธอยิง ขนปลายปีกหลุดไปหลายเส้น',
    archerTitle: 'นักธนูกองธนูสวรรค์', archerLook: 'เทวดานักธนูที่ง้างสายค้างไว้และกำลังผ่อนลมหายใจ มองแต่วงทองของเป้า',
    archerLines: ['เงียบหน่อย กำลังผ่อนลมหายใจ', 'ไม่มีลม ก็ไม่มีข้ออ้าง', 'วงทองสามครั้งติดวันนี้ก็พอ', 'ดูระดับข้อศอก ดูเป้า ไม่ใช่ดูฉัน', 'เข้ากองธนูสวรรค์แล้วปลายนิ้วแก่ก่อนเพื่อน', 'มากวี? เขาดูแลสนามยิง ลองคุยดู เขาคงเหงา', 'คืนนี้ฉันเข้าเวรยาม นอนไว้ชาติหน้า', 'พวกนรกไม่เคยมาตรง ๆ มาเฉียงเสมอ', 'ธนูไม่ใช่อาวุธ เป็นคำสัญญา ยิงแล้วต้องไปให้สุด'],
    magwiHi: ['…อ้าว มีแขก สนามยิงธนูค่ะ ฉันชื่อมากวี เป็นคนเฝ้าที่นี่', 'เชิญค่ะ คุณเป็นคนแรกของวันนี้ ไม่สิ ของสัปดาห์นี้', 'สนามยิงธนูกองธนูสวรรค์ค่ะ คุณยิง ฉันเก็บลูก', 'ไม่ได้มาดูถูกกันอีกใช่ไหม …ล้อเล่นค่ะ ครึ่งหนึ่ง'],
    magwiTalk: ['เดิมฉันอยู่หน่วยรบ สอบตกสามครั้งเลยถูกส่งมาที่นี่ ใคร ๆ ก็ว่าดีแล้ว ยกเว้นฉัน', 'เพื่อนรุ่นเดียวกับฉันถูกส่งไปประจำชายแดนนรกเดือนนี้ค่ะ ส่วนฉันก็เรียงเป้าให้เป็นแถว เรื่องเรียงแถวฉันเก่งนะคะ จริง ๆ', 'ผู้บังคับบัญชาไม่เคยเรียกชื่อฉันถูกเลยค่ะ เรียกแต่ \'เฮ้ย เจ้าที่สนามยิงธนูน่ะ\'', 'ใคร ๆ ว่าสวรรค์มีแต่ความสุข นั่นเรื่องชั้นบน ค่ายทหารชั้นหนึ่งก็แค่… งาน', 'คิดจะย้ายงานค่ะ ไปรษณีย์รับเทวดาคัดแยกจดหมาย ถือตราประทับแทนธนูก็ได้นี่', 'พอฉันยิง ลมพัดสวนทุกที สวรรค์ทำไมมีลม มีแต่ตอนฉันยิง', 'เห็นขนปีกหลุดไหม เขาว่าเครียด เทวดาก็ขนร่วงค่ะ', 'ใคร ๆ ก็คิดว่าฉันยิงไม่เก่ง ก็จริงค่ะ แต่เรื่องดูเป้านี่ฉันตาดีที่สุดเลยนะคะ ไม่มีใครถามถึงเรื่องนั้นเลย', 'ชื่อที่หนึ่งบนกระดานเป็นแขกทั้งนั้น ไม่มีชื่อกองธนูสวรรค์เลยสักชื่อ ตลกดี', 'สักวันจะกลับหน่วยรบ อาจจะนะ อาจจะ', 'รูปปีศาจนรกพวกนั้นฉันวาดเองไว้เป็นเป้า ได้รับคำชม เฉพาะรูป'],
    magwiOpts: ['คุย', 'เล่นเกม — ปกป้องเทวดา', 'ออก'],
    magwiGameIntro: ['ปกป้องเทวดาค่ะ ข้างหลังมีเทวดาสามองค์ คุณขยับไม่ได้', 'แตะทิศที่จะยิงแล้วลูกธนูจะออกไป ไม่ต้องแตะตัวปีศาจ แตะทิศทาง', 'ถ้าปีศาจถึงแถวหลัง เทวดาจะหายไปทีละองค์ หายครบสามก็จบ', 'ตัวที่วิ่งตัดผ่านไม่ทำร้ายเทวดา ยิงโดนได้คะแนนมากกว่า กองหนุนมีปีกอย่ายิง ปล่อยเข้ามา เทวดาจะกลับมาหนึ่งองค์'],
    magwiAfter: ['…ยิงดีค่ะ ดีกว่าฉันนะ ถึงมาตรฐานจะต่ำก็เถอะ', 'เหนื่อยหน่อยนะคะ ลูกธนูเดี๋ยวฉันเก็บ เหมือนทุกที', 'ไปดูว่าชื่อขึ้นกระดานไหม ฉันจะไม่ดู', 'เล่นอีกไหม ฉันอยู่ตรงนี้ ไม่ไปไหน ไม่มีที่ไป'],
    magwiBest: ['ขึ้นอันดับหนึ่งแล้ว …ยินดีด้วยค่ะ จริงใจนะ', 'ว้าว คะแนนขนาดนี้เข้าหน่วยรบได้เลย ไปแทนฉันไหม'],
    awayWorkGo: 'ระหว่างที่ไม่อยู่ก็ยังทำงานไป {t} — ค่าแรงค้างรับ {n}', awayWorkDone: 'ระหว่างที่ไม่อยู่ทำงานเพิ่มอีก {t} จนครบ 8 ชั่วโมง แล้วนั่งสัปหงกพักอีก {r}', awayWorkTired: 'ระหว่างที่ไม่อยู่ทำงานไป {t} จนเหนื่อยต้องวางมือ แล้วนั่งสัปหงกพักอีก {r}', hm: '{h} ชม. {m} นาที', hOnly: '{h} ชม.', mOnly: '{m} นาที',
    enhFloor: 'ความทนทานของ {item} เหลือแค่ 1% ทนผงต่อไม่ไหวแล้ว — ซ่อมกับช่างตีเหล็กก่อน', enhWarnLast: 'ความทนทานเหลือ {d}% — ถ้าล้มเหลวอาจเหลือ 1% และจะดัสติ้งไม่ได้จนกว่าจะซ่อม', enhFailLast: 'ผงกระจายหายไป {item} ประคองตัวไว้ได้ — ความทนทาน 1% ดัสติ้งไม่ได้จนกว่าจะซ่อม', overWarn: 'โอเวอร์ดัสติ้ง — ถ้าล้มเหลว มีโอกาสครึ่งหนึ่งที่ความทนทานสูงสุดลด 1% ลดได้ไม่จำกัด และถึง 0% จะแตกละเอียด', overLoss: 'ความทนทานสูงสุดลด 1% (สูงสุด {p}%) — ช่างตีเหล็กหลอมรวมคืนได้', overGone: 'ผงแตกกระจาย {item} ที่สึกหรอจนถึงที่สุดทนไม่ไหวอีกต่อไป แตกละเอียดแล้ว',
    aheadD: 'ดื่มไว้ล่วงหน้าแล้ว — ช่องความกระหายจะไม่เพิ่มจนถึงมื้อถัดไป', aheadH: 'กินไว้ล่วงหน้าแล้ว — ช่องความหิวจะไม่เพิ่มจนถึงมื้อถัดไป', aheadFullD: 'ดื่มไว้พอแล้ว ไม่กระหายไปกว่านี้', aheadFullH: 'กินไว้พอแล้ว ไม่อิ่มไปกว่านี้',
    magwiDry: ['ลูกธนูหมดแล้ว ใส่ลูกธนูในกระเป๋าหน่อย', '…ง้างสายเปล่า ไม่มีอะไรให้ยิง', 'กระบอกธนูว่าง คราวนี้ไม่ใช่ความผิดฉันจริง ๆ'],
    libTab: 'พันธะปลดแอก',
    libDesc: 'สมาชิกสมาคมปลดแอกที่เข้าร่วมพันธะปลดแอกจะแบ่งของที่ได้มา เห็นตำแหน่งของกันและกัน และใช้สิทธิ์อื่น ๆ ร่วมกันในนรกเหมือนสัญญาพันธะทั่วไป เข้าร่วมได้สูงสุด 12 คน ถ้าไม่ครบ 12 คน บริวารจะเข้าร่วมในช่องที่ว่าง ทุกคนเข้าพื้นที่อินสแตนซ์พร้อมกัน หากพบว่ารวมกลุ่มกันตั้งแต่ 5 คนขึ้นไป จะถือเป็นกลุ่มก่อความไม่สงบ สำนักตรวจการและทหารกองพลจะเข้าสลายกลุ่ม สมาชิกใช้จุดคืนชีพร่วมกันได้ในระยะ 3 ชั้นจากจุดที่กำหนด',
    libCount: 'พันธะปลดแอก {n}/{m} คน', libWarn: 'รวมกันห้าคนขึ้นไปในทุ่งชั้นเดียวกันคือกลุ่มก่อความไม่สงบ — สำนักตรวจการจับตา', libMe: 'ฉัน', libEmpty: 'ยังไม่มีสมาชิกที่เข้าพันธะปลดแอก',
    libJoin: 'เข้าพันธะ', libOff: 'ยกเลิกพันธะ', libJoined: 'ลงชื่อในพันธะปลดแอกแล้ว', libLeft: 'ยกเลิกพันธะปลดแอกแล้ว',
    libFull: 'พันธะปลดแอกได้ถึง 12 คน', libNoSoc: 'ต้องอยู่ในสมาคมปลดแอกก่อนจึงเข้าพันธะได้', libBondOff: 'เข้าพันธะปลดแอกแล้ว สัญญาพันธะอื่นถูกยกเลิก',
    wantedCell: 'สมาชิกสมาคมและบริวารรวมกันตั้งแต่ห้าคนขึ้นไปในทุ่งชั้นเดียวกัน — ถูกออกหมายจับฐานรวมกลุ่มก่อความไม่สงบ ผู้คุมและทหารกองพลในนรกจะไล่ล่าจนกว่าจะตายครั้งถัดไป',
    inspTitle: 'หน่วยปราบปรามของสำนักตรวจการ',
    raidInsp: ['ยืนยันกลุ่มก่อความไม่สงบ เกินสี่คนแล้ว', 'สำนักตรวจการ แยกย้ายเดี๋ยวนี้', 'รวมกันห้าคนขึ้นไปผิดสัญญา จะบอกว่าไม่รู้ไม่ได้', 'จดชื่อแล้ว หนึ่ง สอง สาม สี่ ห้า…', 'ปลดแอก? อย่าให้ขำ แค่ได้ขึ้นบัญชี', 'คิดว่าสมาคมจะเปลี่ยนนรกได้เหรอ', 'อยู่อีกฟากของชั้นก็ไม่รอด ในบัญชีอยู่บรรทัดเดียวกัน', 'บริวารก็นับเป็นหัว นับแล้ว', 'กองพล เดินหน้า ข้าแค่จดบันทึก'],
    raidLegion: ['กองพลออกปฏิบัติการ สลายกลุ่มก่อน', 'คำสั่งสำนักตรวจการ ตีพวกที่รวมตัว!', 'พวกที่เกินสี่อยู่ตรงนี้!', 'เริ่มปฏิบัติการสลายกลุ่มก่อความไม่สงบ', 'ทหารหอกออกหน้า! พลธนูคุมด้านหลัง!', 'หน่วยสอดแนมเจอแล้ว เจ้านี่แหละพวกสมาคมนั้น', 'คิดว่าอยู่ไกลแล้วจะรอดเหรอ ตามไปทีละคน'],
    raidFlee: ['ไปรายงานละ จำชื่อไว้ให้ดี', 'จะส่งขึ้นสำนักใหญ่! หลีกทาง!', 'ส่งบัญชีนี้เสร็จก็จบ'],
    raidGone: 'หน่วยปราบปรามของสำนักตรวจการล้มหมดแล้ว — รายงานไม่ได้ส่งขึ้นไป',
    bondNoComrade: 'สมาชิกสมาคมปลดแอกเดียวกันทำสัญญาพันธะกันไม่ได้ — ใช้พันธะปลดแอกในหน้าสมาคม',
    htStop: 'ป้ายจอด', htArmy: 'ค่ายทหาร', htTown: 'ย่านเมือง', htSanct: 'ศาสนสถาน', htFun: 'สวนสนุก', htSpot: 'จุดชมวิว', htView: 'จุดชมวิวเกาะเมฆ', htFree: 'ฟรี',
  },
  en: {
    bldNoneAll: 'You own no buildings yet. Once you have a hut above the clouds, a home in the real world or a shop, you manage them here.',
    bldHellView: 'In Hell you can only look — furniture, signs and extensions are done above.',
    realExp: 'Real-world EXP',
    staffWage: 'A shop can only sell goods when it’s staffed. Part of the Cosmic Bird feathers you pay in rent goes toward staff wages.',
    noStaffShut: 'The counter is empty — a shop without staff sells nothing.',
    reportTip: 'Report',
    tpMafia: 'Mafia office',
    dustOff: '{w}, Ethyla dusting does not work. The lights on what you carry have stopped breathing.', dustOn: 'In the air of hell, the Ethyla dusting breathes again.', dustHeaven: 'In heaven', dustReal: 'In the living world',
    magwiName: 'Magwi', magwiTitle: 'Range keeper, Sky Archers',
    magwiLook: 'A soldier of the Sky Archers. She carries a bow, but few have ever seen her shoot. A few feathers are missing from her wingtips.',
    archerTitle: 'Sky Archer', archerLook: 'An angel archer holding the draw, steadying her breath. She sees only the gold ring.',
    archerLines: ['Quiet. I’m steadying my breath.', 'No wind, no excuses.', 'Three golds in a row and I\'m done for the day.', 'Watch the elbow. The target, not me.', 'Join the Sky Archers and your fingertips age first.', 'Magwi? She runs the range. Go talk to her, she\'ll be bored.', 'I\'ve got the night watch. Sleep is for the next life.', 'Hell\'s lot never come straight. Always at an angle.', 'A bow isn\'t a weapon. It\'s a promise. Once it flies, it goes all the way.'],
    magwiHi: ['…Oh, a visitor. Yes, this is the range. I\'m Magwi. I keep it.', 'Welcome. You\'re the first today. No — this week.', 'Sky Archers\' range. You shoot, I pick up.', 'You\'re not here to look down on me too, right? …Joking. Half.'],
    magwiTalk: ['I was in the combat squad. Failed the test three times and ended up here. Everyone said it worked out. Everyone but me.', 'The others in my class got posted to the border of Hell this month. Me? I line up targets. I’m good at lining things up. Really.', 'My commander has never once said my name right. It\'s always \'you, range\'.', 'They say heaven is all happiness. That\'s upstairs. The barracks on the first floor are just… duty.', 'I\'m thinking of quitting. The post office is hiring angels to sort letters. A stamp instead of a bow. Why not.', 'Whenever I shoot, the wind blows the wrong way. Why is there wind in heaven? Only when I shoot.', 'See the missing feathers on my wings? Stress, they say. Even angels shed.', 'Everyone thinks I can\'t shoot. True. But I read a target better than anyone. Nobody ever asks about that.', 'Every name at the top of the board is a visitor. Not one Sky Archer. Funny, right?', 'One day I\'ll go back to the combat squad. Maybe. Probably maybe.', 'I painted those hell demons myself. For targets. They praised the paintings. Only the paintings.'],
    magwiOpts: ['Talk', 'Play — Guard the Angels', 'Leave'],
    magwiGameIntro: ['Guard the Angels. Three angels stand behind you. You can\'t move.', 'Tap the direction you want to shoot. Not the demon — the direction.', 'If a demon reaches the back line, an angel disappears. Lose all three and it\'s over.', 'The ones crossing the field won\'t hurt the angels — hit them for more points. Winged reinforcements: don\'t shoot, let them in and an angel comes back.'],
    magwiAfter: ['…Nice shooting. Better than me. Which isn\'t saying much.', 'Good work. I\'ll get the arrows. As always.', 'Go see if your name made the board. I won\'t look.', 'Again? I\'m here. Not going anywhere. Nowhere to go.'],
    magwiBest: ['Top of the board. …Congratulations. I mean it.', 'Wow. With that score you\'d make the combat squad. Want to go instead of me?'],
    awayWorkGo: 'You kept working while away — {t}. Wages owed: {n}.', awayWorkDone: 'While away you worked another {t} and finished the 8-hour shift, then dozed off for {r}.', awayWorkTired: 'While away you worked {t} until you were too tired to go on, then dozed off for {r}.', hm: '{h}h {m}m', hOnly: '{h}h', mOnly: '{m}m',
    enhFloor: '{item} is down to 1% durability. It can’t take any more powder — get it repaired by a smith first.', enhWarnLast: 'Only {d}% durability left — if this fails, it may drop to 1%, and then you can’t dust it again until it’s repaired.', enhFailLast: 'The powder scattered and {item} barely held — 1% durability. No more dusting until it’s repaired.', overWarn: 'Overdusting — each failure has a 50% chance to cut max durability by 1%. There’s no floor: at 0% it shatters.', overLoss: 'Max durability −1% (now {p}%) — a smith’s Fusion restores it.', overGone: 'The powder burst apart, and {item}, worn to nothing, finally gave way. Shattered.',
    aheadD: 'You drank ahead — the thirst gauge won\'t fill until the next meal.', aheadH: 'You ate ahead — the hunger gauge won\'t fill until the next meal.', aheadFullD: 'You’ve already had plenty to drink. You won’t get any thirstier.', aheadFullH: 'You’ve already eaten plenty. Eating more won’t make you any fuller.',
    magwiDry: ['Out of arrows. Put some in your bag, please.', '…I\'m drawing an empty string. Nothing to shoot.', 'Empty quiver. Not my fault this time, really.'],
    libTab: 'Liberation Bond',
    libDesc: 'Liberation Society members who join a Liberation Bond share loot, locations and more in Hell, just as in a regular bond pact. Up to 12 members can join. Familiars fill any slots left when there are fewer than 12 members. The group enters instances together. If a group of five or more is spotted, the Inspectorate and the legionaries will declare it subversive and disband it. Members can share a respawn point within a range of three floors.',
    libCount: 'Liberation Bond {n}/{m}', libWarn: 'Five or more in one floor\'s fields is subversive — the Inspectorate is watching', libMe: 'me', libEmpty: 'No comrade has joined the Liberation Bond yet.',
    libJoin: 'Join the bond', libOff: 'Leave the bond', libJoined: 'Your name is on the Liberation Bond.', libLeft: 'You left the Liberation Bond.',
    libFull: 'The Liberation Bond holds twelve at most.', libNoSoc: 'Join a Liberation Society first.', libBondOff: 'You joined the Liberation Bond — your other bond pact has ended.',
    wantedCell: 'Five or more comrades and familiars gathered in the fields of one floor — you are wanted as a subversive faction. Hell\'s guards and legionaries will come for you until you next die.',
    inspTitle: 'Inspectorate squad',
    raidInsp: ['Subversive faction confirmed. More than four.', 'Inspectorate. Break it up, now.', 'Five or more is a breach of contract. You can\'t say you didn\'t know.', 'Taking names. One, two, three, four, five…', 'Liberation? Don\'t make me laugh. You\'re just going in the ledger.', 'You think a society will change hell?', 'Being across the floor won\'t help. In the ledger you\'re on the same line.', 'Familiars count as heads. I counted.', 'Legion, forward. I only keep the record.'],
    raidLegion: ['Legion deployed. Break up the crowd first.', 'Inspectorate orders. Hit the ones gathered here!', 'The ones over four are here!', 'Operation: dissolve the subversives.', 'Spears forward! Archers, hold the rear!', 'The scouts found one. This is that society.', 'Thought distance would save you? We\'ll find you one by one.'],
    raidFlee: ['Off to report. Remember those names.', 'Sending it up to headquarters! Out of my way!', 'Hand in this ledger and it\'s over.'],
    raidGone: 'The Inspectorate squad is down — no report went up.',
    bondNoComrade: 'Comrades of the same Liberation Society cannot make a bond pact — use the Liberation Bond in the society window.',
    htStop: 'Stop', htArmy: 'Barracks', htTown: 'Town', htSanct: 'Sanctum', htFun: 'Park ride', htSpot: 'Sight', htView: 'Cloud-isle lookout', htFree: 'Free',
  },
};
