/**
 * 283차 테메나크(TEMENARK) 요원 — 가입 · 임무(수배범 체포 · 구역 순찰) · 계급 · 탈퇴.
 * 검은 장부회와 함께 할 수 없다 (장부회에 이름이 있으면 받지 않고, 요원 배지를 단 사람은 장부회가 받지 않는다).
 */
import type { Lang } from './i18n.ts';

export interface T283 {
  ranks: string[];
  optJoin: string; optJob: string; optReport: string; optLeave: string;
  /** 접수대 — 요원에게 */
  memberHi: string[];
  joinAsk: string[];
  joinNoLedger: string[];
  joinNoRecord: string[];
  joinRite: string[];
  joinSign: string; joinStop: string; joinStopLine: string;
  joinDone: string[];
  /** 임무 고르기 */
  jobIntro: string[];
  jobBounty: string; jobPatrol: string; jobNone: string;
  jobHave: string;
  jobTaken: string[];
  /** {who} 수배범 · {area} 구역 · {pay} 보수 · {due} 기한 */
  bountyLine: string; patrolLine: string;
  tier: string[];
  dueLeft: string;
  recap: string;
  /** 표지 */
  markTag: string; patrolTag: string;
  /** 수배범과 마주쳤다 */
  meet: string[];
  meetArrest: string; meetForce: string; meetPass: string;
  arrestOk: string[]; arrestFail: string[];
  /** 쓰러뜨리기 직전 — 수배범이 빈다 */
  pleaArrest: string; pleaFinish: string;
  /** 순찰 */
  patrolCome: string[];
  patrolClear: string;
  /** 끝 */
  okToast: string; okSms: string[]; arrestSms: string[]; heavySms: string[];
  failSms: string[];
  promote: string;
  from: string;
  /** 탈퇴 */
  leaveAsk: string[]; leaveYes: string; leaveNo: string; leaveDone: string[]; leaveBack: string[];
  /** 장부회 사무실이 요원을 받지 않는다 */
  ledgerNoBadge: string[];
}

export const X283: Record<Lang, T283> = {
  ko: {
    ranks: ['수습 요원', '요원', '선임 요원', '팀장', '실장'],
    optJoin: '요원으로 일하고 싶다', optJob: '임무 받기', optReport: '지금 맡은 임무', optLeave: '배지를 반납한다',
    memberHi: ['요원님, 오셨습니까. 오늘도 무사히 돌아오셨네요.', '배지 닦고 오셨죠? 우리 얼굴입니다.', '임무 게시판이 또 꽉 찼습니다. 세상이 이렇게 바쁩니다.', '다치신 데는 없죠? 보험 서류는 저도 쓰기 싫거든요.'],
    joinAsk: ['요원 지원이요? 좋습니다. 대신 조회부터 하겠습니다.', '전과, 빚, 그리고 어울리는 사람들. 세 가지만 봅니다.'],
    joinNoLedger: ['…검은 장부에 이름이 올라 있으시네요.', '저쪽 사람은 이쪽 배지를 달 수 없습니다. 저쪽에서 먼저 이름을 지우고 오세요. 무사히 지울 수 있다면요.'],
    joinNoRecord: ['이번 생 기록이 꽤 시끄럽네요.', '테메나크는 의뢰인의 등을 맡기는 곳입니다. 등 뒤에서 칼을 쓸 사람은 받지 않습니다. 조금 더 조용히 사신 뒤에 오세요.'],
    joinRite: ['조회 끝. 깨끗하진 않아도, 받아 줄 만합니다.', '규칙은 셋입니다. 의뢰인을 버리지 않는다. 항복한 사람은 쏘지 않는다. 장부회와는 거래하지 않는다.', '서명하시면 수습 요원입니다. 보수는 통장으로, 사고는 본인 책임으로.'],
    joinSign: '서명한다', joinStop: '조금 더 생각해 보겠다', joinStopLine: '천천히 하세요. 배지는 도망가지 않습니다. 사람은 도망가지만요.',
    joinDone: ['환영합니다, 수습 요원님.', '임무는 이 접수대에서 받으시면 됩니다. 첫 임무는 가벼운 걸로 드리죠.'],
    jobIntro: ['지금 이 구역에 걸린 건 두 가지입니다.', '게시판에서 이 구역 것만 뽑았습니다.', '오늘 의뢰는 이렇습니다. 고르세요.'],
    jobBounty: '수배범 체포', jobPatrol: '구역 순찰', jobNone: '이 구역엔 지금 걸린 임무가 없습니다. 다른 구역에서 다시 오세요.',
    jobHave: '이미 맡은 임무가 있습니다. 그것부터 끝내시죠.',
    jobTaken: ['접수했습니다. 위치는 지도에 표시해 드렸어요.', '좋습니다. 무리하지 마시고, 의뢰인보다 먼저 죽지 마세요.', '기록했습니다. 돌아오실 때 얼굴이 그대로이길 빕니다.'],
    bountyLine: '수배범 {who} · {area} · {tier} · 보수 {pay} · 기한 {due}',
    patrolLine: '{area} 순찰 — 무장한 무리가 돈다는 신고 · 보수 {pay} · 기한 {due}',
    tier: ['좀도둑', '전과자', '무장 수배범', '조직 간부'],
    dueLeft: '{h}시간 {m}분 남음',
    recap: '지금 임무: {what} · {left}',
    markTag: '수배범', patrolTag: '순찰 지점',
    meet: ['테메나크입니다. {who}, 수배 중이신 거 아시죠?', '{who}. 손 보이는 데 두세요. 조용히 끝내죠.', '찾았네요, {who}. 오늘은 걸어서 가실지 실려서 가실지만 고르시면 됩니다.'],
    meetArrest: '순순히 따라오게 한다', meetForce: '제압한다', meetPass: '지금은 두고 본다',
    arrestOk: ['…알았어, 알았다고. 수갑은 느슨하게 해 줘.', '(한참 노려보다 두 손을 내민다.)', '변호사 불러 줘. 아니, 됐어. 어차피 다음 생이야.'],
    arrestFail: ['따라오라고? 웃기지 마.', '(대답 대신 주머니에서 칼을 꺼낸다.)', '테메나크? 그 개목걸이 오늘 끊어 주지.'],
    pleaArrest: '체포한다', pleaFinish: '끝까지 제압한다',
    patrolCome: ['…저 앞에 무리가 있다. 이쪽을 봤다.', '골목 끝에서 무장한 그림자들이 다가온다.', '신고 그대로다. 놈들이 먼저 알아봤다.'],
    patrolClear: '순찰 구역 정리 끝 — 접수대에 보고됐다.',
    okToast: '임무 완료 — {pay} 입금 ({bank})',
    okSms: ['수고하셨습니다. 보수 {pay} 입금했습니다.', '깔끔했습니다. {pay} 보냈어요. 다음 것도 부탁드립니다.', '의뢰인이 고맙다고 전해 달랍니다. 보수 {pay}.'],
    arrestSms: ['피 한 방울 없이 끝내셨네요. 체포 수당까지 {pay} 넣었습니다.', '산 채로 넘기셨군요. 이런 게 우리 일입니다. {pay}.'],
    heavySms: ['끝내긴 했는데, 보고서가 좀 길어지겠네요. {pay}.', '과잉 진압 소리는 안 나오게 써 두겠습니다. {pay}.'],
    failSms: ['기한이 지났습니다. 이번 건은 다른 팀으로 넘겼어요.', '임무 시간 초과. 괜찮습니다, 다들 한 번씩은 놓칩니다. 두 번은 안 되고요.'],
    promote: '진급을 축하합니다. 오늘부터 {rank}입니다.',
    from: '테메나크 상황실',
    leaveAsk: ['배지를 반납하시겠다고요?', '나가는 건 막지 않습니다. 장부회처럼 쫓아가지도 않고요. 다만 다시 들어오려면 조회부터 다시입니다.'],
    leaveYes: '반납한다', leaveNo: '아니다, 계속 일하겠다',
    leaveDone: ['(배지를 서랍에 넣는다.) 수고 많으셨습니다.', '몸 조심하세요. 이제 등 지켜 줄 사람은 없으니까요.'],
    leaveBack: ['그럴 줄 알았습니다. 커피라도 한 잔 드릴까요?', '좋습니다. 게시판은 늘 열려 있어요.'],
    ledgerNoBadge: ['테메나크 배지? 여기서 그걸 달고 서 있다니 배짱은 좋군.', '개목걸이를 벗고 오면 그때 이야기하지. 살아서 벗을 수 있다면.'],
  },
  th: {
    ranks: ['เจ้าหน้าที่ฝึกหัด', 'เจ้าหน้าที่', 'เจ้าหน้าที่อาวุโส', 'หัวหน้าทีม', 'ผู้อำนวยการฝ่าย'],
    optJoin: 'อยากทำงานเป็นเจ้าหน้าที่', optJob: 'รับภารกิจ', optReport: 'ภารกิจที่รับอยู่', optLeave: 'คืนตรา',
    memberHi: ['มาแล้วหรือครับ คุณเจ้าหน้าที่ วันนี้ก็กลับมาครบสามสิบสองเหมือนเดิม', 'ขัดตรามาแล้วใช่ไหมครับ นั่นคือหน้าตาของเรา', 'กระดานภารกิจเต็มอีกแล้ว โลกมันยุ่งขนาดนี้แหละครับ', 'ไม่บาดเจ็บตรงไหนใช่ไหม ผมเองก็ไม่อยากกรอกเอกสารประกันเหมือนกัน'],
    joinAsk: ['สมัครเป็นเจ้าหน้าที่เหรอครับ ได้ครับ แต่ขอตรวจประวัติก่อน', 'ดูแค่สามอย่าง ประวัติอาชญากรรม หนี้ และคนที่คบหา'],
    joinNoLedger: ['…ชื่อคุณอยู่ในบัญชีดำนะครับ', 'คนฝั่งนั้นติดตราฝั่งนี้ไม่ได้ ไปลบชื่อทางโน้นก่อนแล้วค่อยมา ถ้าลบได้แบบไม่เป็นอะไรนะ'],
    joinNoRecord: ['ประวัติชาตินี้ของคุณเสียงดังอยู่นะครับ', 'TEMENARK คือที่ที่ลูกค้าฝากหลังไว้ เราไม่รับคนที่จะใช้มีดจากด้านหลัง ใช้ชีวิตให้เงียบกว่านี้อีกหน่อยแล้วค่อยมา'],
    joinRite: ['ตรวจเสร็จแล้ว ไม่สะอาดนัก แต่พอรับได้', 'กฎมีสามข้อ ไม่ทิ้งลูกค้า ไม่ยิงคนที่ยอมแพ้ และไม่ทำธุรกรรมกับบัญชีดำ', 'เซ็นแล้วคุณคือเจ้าหน้าที่ฝึกหัด ค่าตอบแทนเข้าบัญชี อุบัติเหตุรับผิดชอบเอง'],
    joinSign: 'เซ็น', joinStop: 'ขอคิดดูอีกหน่อย', joinStopLine: 'ค่อย ๆ คิดครับ ตราไม่หนีไปไหน คนต่างหากที่หนี',
    joinDone: ['ยินดีต้อนรับครับ คุณเจ้าหน้าที่ฝึกหัด', 'รับภารกิจได้ที่เคาน์เตอร์นี้ งานแรกขอให้เบา ๆ ก่อนครับ'],
    jobIntro: ['ตอนนี้ในเขตนี้มีอยู่สองงานครับ', 'คัดจากกระดานมาเฉพาะของเขตนี้แล้ว', 'งานวันนี้เป็นแบบนี้ เลือกได้เลยครับ'],
    jobBounty: 'จับผู้ต้องหา', jobPatrol: 'ลาดตระเวนเขต', jobNone: 'ตอนนี้เขตนี้ไม่มีภารกิจครับ ลองไปเขตอื่นแล้วค่อยกลับมา',
    jobHave: 'คุณมีภารกิจค้างอยู่แล้ว ทำอันนั้นให้เสร็จก่อนครับ',
    jobTaken: ['รับเรื่องแล้วครับ ปักหมุดตำแหน่งบนแผนที่ให้แล้ว', 'ดีครับ อย่าฝืน และอย่าตายก่อนลูกค้า', 'บันทึกแล้วครับ ขอให้กลับมาหน้าตาเหมือนเดิม'],
    bountyLine: 'ผู้ต้องหา {who} · {area} · {tier} · ค่าตอบแทน {pay} · ภายใน {due}',
    patrolLine: 'ลาดตระเวน {area} — มีแจ้งว่ากลุ่มติดอาวุธเดินวนอยู่ · ค่าตอบแทน {pay} · ภายใน {due}',
    tier: ['ขโมยกระจอก', 'คนมีประวัติ', 'ผู้ต้องหาติดอาวุธ', 'ระดับหัวหน้าแก๊ง'],
    dueLeft: 'เหลือ {h} ชม. {m} นาที',
    recap: 'ภารกิจตอนนี้: {what} · {left}',
    markTag: 'ผู้ต้องหา', patrolTag: 'จุดลาดตระเวน',
    meet: ['TEMENARK ครับ {who} รู้ใช่ไหมว่าโดนหมายจับอยู่', '{who} เอามือไว้ให้เห็น จบกันเงียบ ๆ ดีกว่า', 'เจอตัวแล้ว {who} วันนี้เลือกแค่ว่าจะเดินไปเองหรือให้หามไป'],
    meetArrest: 'ให้ยอมตามมาดี ๆ', meetForce: 'ควบคุมตัว', meetPass: 'ปล่อยไว้ก่อน',
    arrestOk: ['…ก็ได้ ๆ ใส่กุญแจมือหลวม ๆ หน่อยนะ', '(จ้องอยู่นานแล้วยื่นมือทั้งสองมา)', 'เรียกทนายให้ที ไม่สิ ช่างมัน ยังไงก็ชาติหน้า'],
    arrestFail: ['ให้ตามไปเหรอ ตลกแล้ว', '(แทนคำตอบ ชักมีดออกจากกระเป๋า)', 'TEMENARK เหรอ วันนี้จะตัดปลอกคอหมาให้เอง'],
    pleaArrest: 'จับกุม', pleaFinish: 'ควบคุมจนจบ',
    patrolCome: ['…ข้างหน้ามีกลุ่มคน มันหันมาทางนี้แล้ว', 'เงาติดอาวุธเดินเข้ามาจากสุดซอย', 'ตรงตามที่แจ้งไว้ พวกมันเห็นเราก่อน'],
    patrolClear: 'เคลียร์เขตลาดตระเวนแล้ว — รายงานถึงเคาน์เตอร์แล้ว',
    okToast: 'ภารกิจสำเร็จ — โอน {pay} ({bank})',
    okSms: ['ขอบคุณครับ โอนค่าตอบแทน {pay} แล้ว', 'เรียบร้อยดีครับ ส่ง {pay} ไปแล้ว งานหน้าฝากด้วย', 'ลูกค้าฝากขอบคุณมาครับ ค่าตอบแทน {pay}'],
    arrestSms: ['จบได้โดยไม่เสียเลือดสักหยด รวมค่าจับกุมเป็น {pay} ครับ', 'ส่งตัวทั้งที่ยังมีชีวิต นี่แหละงานของเรา {pay}'],
    heavySms: ['จบก็จริง แต่รายงานคงยาวหน่อย {pay}', 'จะเขียนไม่ให้มีเสียงว่าใช้กำลังเกินเหตุครับ {pay}'],
    failSms: ['เลยกำหนดแล้วครับ งานนี้ส่งต่อให้ทีมอื่น', 'หมดเวลาภารกิจ ไม่เป็นไรครับ ใคร ๆ ก็พลาดได้ครั้งหนึ่ง สองครั้งไม่ได้นะ'],
    promote: 'ยินดีด้วยกับการเลื่อนขั้นครับ ตั้งแต่วันนี้คุณคือ {rank}',
    from: 'ศูนย์ปฏิบัติการ TEMENARK',
    leaveAsk: ['จะคืนตราเหรอครับ', 'เราไม่ห้ามคนออก และไม่ตามล่าแบบบัญชีดำด้วย แต่ถ้าจะกลับมา ต้องตรวจประวัติใหม่'],
    leaveYes: 'คืนตรา', leaveNo: 'ไม่ล่ะ ทำงานต่อ',
    leaveDone: ['(เก็บตราใส่ลิ้นชัก) ขอบคุณที่ทำงานหนักมาครับ', 'ดูแลตัวเองนะครับ ต่อจากนี้ไม่มีใครเฝ้าหลังให้แล้ว'],
    leaveBack: ['คิดไว้แล้วเชียว รับกาแฟสักแก้วไหมครับ', 'ดีครับ กระดานเปิดอยู่เสมอ'],
    ledgerNoBadge: ['ตรา TEMENARK เหรอ ใส่มายืนตรงนี้ใจกล้าดีนี่', 'ถอดปลอกคอหมาก่อนแล้วค่อยคุยกัน ถ้ายังถอดได้ตอนมีชีวิตอยู่นะ'],
  },
  en: {
    ranks: ['Trainee Agent', 'Agent', 'Senior Agent', 'Team Lead', 'Director'],
    optJoin: 'I want to work as an agent', optJob: 'Take a mission', optReport: 'My current mission', optLeave: 'Hand back the badge',
    memberHi: ['Agent. Back in one piece again, I see.', 'Polished the badge? It is our face, after all.', 'The mission board is full again. That is how busy the world is.', 'No injuries? I hate filling in the insurance forms too.'],
    joinAsk: ['Applying as an agent? Good. Background check first.', 'Three things: record, debts, and the company you keep.'],
    joinNoLedger: ['…Your name is in the Black Ledger.', 'Their people cannot wear our badge. Strike your name off over there first. If you can do it and walk away.'],
    joinNoRecord: ['Your record this life is rather loud.', 'TEMENARK is where clients leave their backs in our hands. We do not hire people who use knives from behind. Live a little quieter, then come back.'],
    joinRite: ['Check complete. Not clean, but acceptable.', 'Three rules. Never abandon a client. Never shoot someone who has surrendered. Never deal with the Ledger.', 'Sign and you are a trainee. Pay goes to your account. Accidents are your own.'],
    joinSign: 'Sign', joinStop: 'Let me think about it', joinStopLine: 'Take your time. The badge will not run away. People do.',
    joinDone: ['Welcome, Trainee Agent.', 'Missions are handed out at this desk. We will start you on something light.'],
    jobIntro: ['Two jobs are posted for this district right now.', 'I pulled only this district from the board.', 'Here is today\u2019s work. Pick one.'],
    jobBounty: 'Arrest a fugitive', jobPatrol: 'District patrol', jobNone: 'Nothing posted for this district right now. Try another district and come back.',
    jobHave: 'You already have a mission. Finish that one first.',
    jobTaken: ['Logged. The location is marked on your map.', 'Good. Do not push it, and do not die before the client does.', 'Recorded. I hope your face comes back the same shape.'],
    bountyLine: 'Fugitive {who} \u00b7 {area} \u00b7 {tier} \u00b7 pay {pay} \u00b7 due {due}',
    patrolLine: 'Patrol {area} \u2014 reports of an armed crew on the move \u00b7 pay {pay} \u00b7 due {due}',
    tier: ['petty thief', 'repeat offender', 'armed fugitive', 'gang lieutenant'],
    dueLeft: '{h}h {m}m left',
    recap: 'Current mission: {what} \u00b7 {left}',
    markTag: 'Fugitive', patrolTag: 'Patrol point',
    meet: ['TEMENARK. {who}, you know you are wanted, yes?', '{who}. Hands where I can see them. Let\u2019s keep this quiet.', 'Found you, {who}. Today you only get to choose: walk, or be carried.'],
    meetArrest: 'Talk them into coming quietly', meetForce: 'Take them down', meetPass: 'Leave it for now',
    arrestOk: ['\u2026Fine. Fine. Keep the cuffs loose.', '(Glares for a long moment, then holds out both hands.)', 'Get me a lawyer. No, forget it. It is all next life anyway.'],
    arrestFail: ['Come with you? Don\u2019t make me laugh.', '(Answers by pulling a knife from a pocket.)', 'TEMENARK? I\u2019ll snap that dog collar today.'],
    pleaArrest: 'Arrest them', pleaFinish: 'Finish it',
    patrolCome: ['\u2026A crew up ahead. They have seen us.', 'Armed shadows coming in from the end of the alley.', 'Just like the report said. They spotted us first.'],
    patrolClear: 'Patrol area cleared \u2014 reported to the desk.',
    okToast: 'Mission complete \u2014 {pay} deposited ({bank})',
    okSms: ['Good work. {pay} has been deposited.', 'Clean job. {pay} sent. We are counting on you for the next.', 'The client asked us to pass on their thanks. Pay: {pay}.'],
    arrestSms: ['Not a drop of blood. Arrest bonus included \u2014 {pay}.', 'Handed over alive. That is the job. {pay}.'],
    heavySms: ['It is done, but the report will be a long one. {pay}.', 'I will write it so nobody says excessive force. {pay}.'],
    failSms: ['Deadline passed. This one has gone to another team.', 'Mission timed out. It happens to everyone once. Not twice.'],
    promote: 'Congratulations on the promotion. From today you are {rank}.',
    from: 'TEMENARK Operations',
    leaveAsk: ['You want to hand back the badge?', 'We do not stop people leaving, and we do not hunt them like the Ledger does. But coming back means a fresh background check.'],
    leaveYes: 'Hand it back', leaveNo: 'No, I will keep working',
    leaveDone: ['(Drops the badge into a drawer.) Thank you for your service.', 'Take care. Nobody is watching your back now.'],
    leaveBack: ['Thought so. Coffee?', 'Good. The board is always open.'],
    ledgerNoBadge: ['A TEMENARK badge? Standing here wearing that takes nerve.', 'Take the dog collar off first, then we talk. If you can take it off alive.'],
  },
};
