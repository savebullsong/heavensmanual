// 319차 글 ④ — 두바이의 할 일 둘: 짝 잃은 신발(신발장 지기) · 마지막 진주(은퇴한 진주잡이와 아들) — 사용자가 쓴 순서와 대사 그대로, 빈 곳만 채웠다
import type { Lang } from './i18n.ts';
import type { CiTx } from './cityinst.ts';

export interface T319Q {
  /** 338차 내가 보낸 문자의 표시 */ sent: string;
  title: { shoe: string; pearl: string }; step: { shoe: string[]; pearl: string[] };
  item: { qshoe: string; qpair: string; qjar: string }; note: { qshoe: string; qpair: string; qjar: string };
  shoe: {
    wait: string[]; next: string; promised: string; ask: string[]; yes: string; no: string; give: string; later: string;
    lookBtn: string; clue: [string, string, string]; clueSum: string;
    mis: string; street: string; me: string;
    /** 아닌 사람들의 대답 */ worker: string[]; acman: string[]; courier: string[]; tour: string[]; far: string;
    found: string[]; torn: string[]; optPay: string; optOff: string; optBye: string; poor: string;
    payLine: string; payThanks: string[]; hot: string[]; optTake: string; optSend: string; takeLine: string[]; sendLine: string[];
    /** 338차: 문자는 신발장 지기와 주고받는다 — 내가 약속을 전하고(sms) · 지기가 답하고(smsBack) · 이레 뒤 오지 않았다고 알려 온다(sms7) */ tellMe: string; tellOff: string; told: string;
    sms: string; smsBack: string; sms7: string; /** 알림 한 줄 */ sms7s: string; promisedIn: string; backGood: string[]; backTook: string[]; paid: string; wearing: string;
  };
  pearl: {
    son: string[]; yes: string; no: string; sonGo: string; sonLater: string; sonWait: string[];
    dad: string[]; dadMore: string; dadWait: string[];
    boatOpt: string; boatAsk: string; shapes: [string, string, string]; boatWrong: string; boatYes: string[]; boatGo: string; boatNo: string; boatPoor: string; boatRide: string[]; boatBack: string; boatName: string;
    glow: string; dig: string; digNo: string; stop: string[]; fight: string; explain: string; myStory: string[]; noHear: string[]; downAll: string; again: string; found: string[]; back: string; leaveAsk: string; leaveYes: string; leaveNo: string; capWait: string[]; capGo: string;
    /** [말하는 이(0 아들 · 1 아버지 · 2 장면), 말] */
    end: [0 | 1 | 2, string][]; endBubble: string; give: string; dadName: string; sonName: string;
  };
  isle: CiTx;
}
const KO: T319Q = {
  sent: '보냄',
  title: { shoe: '짝 잃은 신발', pearl: '마지막 진주' },
  step: {
    shoe: ['남은 신발을 살펴보고, 양쪽 신발이 다른 사람을 {zone} 거리에서 찾는다. 그는 온 거리를 돌아다닌다. 사람들에게 물으면 본 쪽을 알려 주고, 바닥에는 그의 오른발 자국만 하얗게 남는다.', '되찾은 신발을 모스크의 신발장 지기에게 돌려준다.', '그가 신발을 모스크에 맡기겠다고 약속했다. 그 말은 신발장 지기에게 문자로 전했다. 신발장 지기의 연락을 기다린다.'],
    pearl: ['모스크의 의자에 앉은 늙은 아버지에게 섬 이야기를 듣는다.', '두바이의 수상택시 선장에게 먼 바다로 나갈 수 있는지 물어본다. 섬의 모양을 기억해 두자.', '먼 바다의 섬에서 빛나는 곳을 찾는다. 배는 수상택시 선장이 낸다.', '유리병을 모스크의 아버지와 아들에게 가져간다.'],
  },
  item: { qshoe: '짝짝이로 남은 신발', qpair: '바뀌었던 구두 한 짝', qjar: '사진이 든 유리병' },
  note: { qshoe: '한 짝은 검은 구두, 한 짝은 작업화다. 누군가 한 짝을 바꿔 신고 갔다.', qpair: '신발장 지기가 기다리고 있다.', qjar: '입구가 넓은 유리병. 안에 사진이 가득하다. 열어 볼 사람은 따로 있다.' },
  shoe: {
    wait: ['기도가 끝나고 다들 나갈 때가 제일 바빠. 그때마다 꼭 한 켤레가 안 맞아.', '지금은 다 제자리야. 기도 시간 끝나고 와 봐. 신발장은 그때 말을 하거든.'], next: '다음 기도는 {h}쯤 끝나. 그때 와 봐.', promised: '문자 봤네. 맡기러 온다고 했다지? 그래. 신발장 한 칸은 비워 뒀네. 오면 내가 알려 주지.', promisedIn: '맡기러 온다고 약속했다고? 그래. 신발장 한 칸은 비워 둠세. 오면 내가 문자하지.',
    ask: ['또 이러네. 누가 남의 신발을 한 짝 신고 갔어.', '남은 게 이 짝짝이야. 한 짝은 반질반질, 한 짝은 시멘트투성이. 신고 간 사람은 제 신발이 바뀐 줄도 모를 거야.', '맨발로 기다리던 손님은 내 슬리퍼를 신겨 보냈어. 자네가 좀 찾아 줄 수 있나? 수고비로 {p} 주지.'],
    yes: '찾아보겠다', no: '지금은 바쁘다', give: '고맙네. 신발은 주인 얘기를 다 해 줘. 잘 살펴보게.', later: '그래. 신발은 어디 안 가. 사람이 가지.',
    lookBtn: '신발을 살펴본다', clue: ['오른짝은 검은 구두, 왼짝은 작업화다. 작업화 밑창 홈에 회색 가루가 껴 있다. 문질러 보니 시멘트다.', '작업화 뒤꿈치가 바깥쪽만 닳았다. 하루 종일 서 있거나 무거운 것을 드는 사람이다.', '안쪽에 접힌 영수증이 있다. 물 두 병, 납작빵 하나, 안전화 끈. 가게 자리는 {zone}.'], clueSum: '시멘트를 만지는 사람이다. 지금 {zone} 어딘가를 짝짝이로 걷고 있다. 왼발은 구두, 오른발은 작업화로.',
    mis: '두 짝이 서로 다르다. 왼쪽은 반질반질한 검은 구두, 오른쪽은 시멘트가 하얗게 굳은 작업화다. 바지도 시멘트투성이다.', street: '이 신발, 혹시 당신 겁니까?', me: '발밑을 한번 보시겠어요?',
    worker: ['제 거요? 아니에요. 제 건 앞코에 제가 이름을 썼어요.', '저는 오늘 모스크 못 갔어요. 콘크리트가 굳는 날이라.', '그 치수면 우리 조에 한 사람 있는데. 이 근처 어디 있을 거예요.'],
    acman: ['난 샌들이야. 실외기 옆에서 그런 거 신으면 익어.', '아니, 난 작업화라 끈이 없어.'],
    courier: ['제 건 페달 자국이 있어요. 이건 걸어 다니는 사람 신발이네요.', '저 지금 피자 식어요. 아무튼 제 거 아니에요.'],
    tour: ['어머, 저는 이 운동화 하나로 일주일째예요.', '아니요. 근데 그거 진짜 가죽이에요?', '우리는 아직 모스크에 못 가 봤어요. 어디로 가면 돼요?'],
    far: '영수증의 가게는 여기가 아니라 {zone}에 있다.',
    found: ['네? 제 신발이요? 신고 있는데… 어.', '어? 왼쪽은 제 거 아니네요. 어쩐지 오늘 왼발만 하나도 안 아프더라니.'],
    torn: ['그 작업화는 제 거 맞아요. 두 짝 다 밑창이 벌어져서 오늘까지만 신으려고 했어요. 그걸 신고 다시 일하러는 못 가요. 땅이 지금 쉰 도예요.'],
    optPay: '새 신발을 살 돈을 준다 · {p}', optOff: '신발을 당장 벗으라고 한다', optBye: '조금 있다가 다시 온다', poor: '지갑에 그만한 돈이 없다.',
    payLine: '이걸로 새것을 사세요. 그 구두는 제가 돌려주고 올게요.', payThanks: ['정말요? 저 오늘 이름이 뭐예요, 하고 물어봐 준 사람도 없었는데.', '여기요. 깨끗이 닦았어요. 주인한테 미안하다고 전해 주세요. 하루 잘 신었다고도요.'],
    hot: ['여기서요? 맨발로 저기 숙소까지 이십 분이에요.', '집에 가서 갈아 신고, 제가 나중에 모스크에 맡길게요. 진짜예요. 저 그런 사람 아니에요.'], optTake: '빼앗는다', optSend: '돌려보낸다',
    takeLine: ['(그가 말없이 신발을 벗는다. 양말에 구멍이 났다. 한쪽 발을 다른 발등에 올려 본다.)', '…네. 가져가세요.'], sendLine: ['고맙습니다. 숙소에서 갈아 신고 꼭 갖다 놓을게요. 약속해요.', '(그가 몇 걸음 가다가 뒤돌아 손을 든다.)'],
    tellMe: '약속은 받았다. 신발장 지기에게 문자로 알려 두자.', tellOff: '약속은 받았다. 신발장 지기에게 알려야 하는데 휴대전화가 꺼져 있다. 켜지면 바로 보내자.', told: '📱 신발장 지기에게 문자를 보냈다',
    sms: '어르신, 신발을 바꿔 신고 간 분을 찾았습니다. 작업화가 다 벌어져서 맨발로 돌려보낼 수가 없었어요. 숙소에서 갈아 신고 모스크에 직접 맡기겠다고 약속했습니다. 신발장 한 칸만 비워 두고 기다려 주세요.',
    smsBack: '찾았구먼. 고생했네. 한 칸 비워 두고 기다리지. 그 사람이 오면 내가 문자함세.',
    sms7s: '그 사람은 오지 않았네.', sms7: '그 사람은 오지 않았네. 이레 동안 한 칸을 비워 뒀는데. 어제 숙소 버스를 모는 사람이 그러더군. 현장이 끝나서 그 조가 통째로 다른 나라로 갔다고. 오려고는 했을 거야. 숙소 버스는 모스크 앞에 안 서거든. 주인한테는 내 슬리퍼를 그냥 신으라고 했네. 자네는 할 만큼 했어.',
    backGood: ['오, 이거야. 닦기까지 했네.', '새 신발값을 자네가 냈다고? 그 사람한테 신발은 하루 일당이야. 자네가 하루를 준 거네.', '여기 수고비. 안 받으면 내가 밤에 못 자.'], backTook: ['오, 이거야. 찾았구먼.', '그 사람은 뭘 신고 갔나? …그래. 안 물어봄세.', '약속한 수고비네.'], paid: '신발장 지기가 수고비를 주었다 — {p}', wearing: '아직인가? 천천히 하게. 신발은 발이 달렸어도 혼자 안 걸어.',
  },
  pearl: {
    dadName: '은퇴한 진주잡이', sonName: '아버지를 모시고 온 아들',
    son: ['저희 아버지예요. 요즘 부쩍 젊을 때 숨겨 둔 진주 이야기를 하세요.', '진주를 가득 묻어 놨대요. 어느 섬에요. 그런데 어딘지가 기억이 안 나신대요.', '처음엔 웃었는데, 어제는 새벽에 일어나서 신발을 신고 계시더라고요. 캐러 가야 한다고.', '저는 이 의자 곁을 못 떠나요. 혹시 아버지 이야기를 한번 들어 봐 주실래요?'],
    yes: '들어 보겠다', no: '다음에 듣겠다', sonGo: '고맙습니다. 바로 옆에 계세요. 귀가 어두우시니 천천히 말해 주세요.', sonLater: '괜찮아요. 저희는 늘 이 자리예요.',
    sonWait: ['아버지가 섬 모양 하나는 또렷이 기억하세요. 이상하죠.', '진주가 없어도 괜찮아요. 아버지가 안심하시기만 하면요.'],
    dad: ['진주? 그래. 먼 바다였다.', '이 앞의 섬들은 다 모래를 부어 만든 거야. 내가 젊을 땐 없었어. 그 섬은 진짜 섬이다.', '배로 한나절. 뭍이 안 보이고도 한참을 더 갔지. 물이 초록에서 검정으로 바뀌는 데였어.', '모양은 기억나. 물방울이 옆으로 누운 것 같았다. 한쪽은 둥글고, 한쪽은 뾰족해. 뾰족한 쪽으로 해가 졌어.', '바위도 나무도 없는 데다 묻었다. 표시는 안 했어. 표시하면 남이 보잖아. 밤에 가면 보일 거다. 내 진주는 빛나니까.'],
    dadMore: '물방울이다. 옆으로 누운 물방울.', dadWait: ['물방울 모양이야. 뾰족한 쪽으로 해가 졌고.', '선장들은 알 거다. 나보다 젊은 놈들이지만 바다는 안 늙었어.'],
    boatOpt: '먼 바다의 섬에 가고 싶다', boatAsk: '먼 바다? 이 배는 마리나만 도는 배요. 그래도 사촌 배가 하나 있지. 어떤 섬인데? 모양이라도 알아야 찾지.', shapes: ['옆으로 누운 물방울 모양', '말굽 모양', '초승달 모양'],
    boatWrong: '그런 섬은 없소. 내가 이 바다를 서른 해 돌았어. 다시 듣고 오시오.',
    boatYes: ['물방울… 아, 알지. 여기서 육십오 킬로미터 밖이오. 옛날 진주 배들이 물 받으러 들르던 데야. 무인도지. 무인도였지.', '하루 배를 통째로 쓰는 값에 먼 바다 기름값까지, {p}. 깎지는 마시오. 돌아올 기름도 들어 있으니까.'],
    boatGo: '배를 낸다 · {p}', boatNo: '생각해 보겠다', boatPoor: '이 배는 외상으로 안 떠. 돈이 되면 오시오.', boatName: '수상택시 선장',
    boatRide: ['탑들이 손가락만 해졌다', '뭍이 보이지 않는다', '물빛이 초록에서 검정으로 바뀐다', '뾰족한 섬 하나가 떠오른다'], boatBack: '섬이 물방울만 해졌다가 사라진다',
    glow: '모래 밑이 희미하게 빛난다. 바로 뒤에는 하얀 별장이 서 있다.', dig: '땅을 판다', digNo: '그만둔다',
    stop: ['거기, 손 멈춰. 여기는 개인 소유 섬이다.', '배에서 내릴 때부터 보고 있었어. 삽질할 생각이면 다른 해변으로 가.'], fight: '싸운다', explain: '사연을 설명한다',
    myStory: ['한 노인이 젊을 때 여기 진주를 묻었다고 합니다. 별장이 서기 한참 전에요. 그것만 꺼내고 가겠습니다.'], noHear: ['진주? 진주라고 했어, 방금?', '그럼 그건 땅 주인 거지. 그리고 넌 도둑이고.', '(무전기) 전원 나와. 안뜰 말고 해변으로.'],
    downAll: '파도 소리만 남았다. 이제 다시 팔 수 있다.', again: '다시 땅을 판다',
    found: ['손끝에 단단한 것이 닿는다. 나무 상자가 아니다. 유리다.', '입구가 넓은 유리병이다. 뚜껑은 밀랍으로 막혀 있다.', '안에는 사진들이 가득 들어 있다. 진주는 한 알도 없다.'], back: '배로 돌아가자.',
    leaveAsk: '볼일은 끝났소? 지금 나가면 다시 오는 값은 또 받아야 하오.', leaveYes: '두바이로 돌아간다', leaveNo: '조금만 더 기다려 달라',
    capWait: ['저 별장, 삼 년 전엔 없었소. 섬이 언제부터 팔리는 물건이 됐나.', '해 지기 전엔 떠야 하오. 이 바다는 밤에 성격이 바뀌어.'], capGo: '줄을 푼다. 난간을 잡으시오.',
    give: '유리병을 건넨다',
    end: [[2, '(유리병을 건넨다. 아버지의 손이 뚜껑의 밀랍을 더듬는다.)'], [0, '이것이 뭐지요? 이것이 진주인가요?'], [1, 'لولوة다. 너의 어머니 이름이지.'], [0, '어머니 이름은 알고 있어요. 근데 진주를 묻었다고 했잖아요.'], [1, '너의 어머니가 죽었을 때 나도 섬에 가서 진주를 묻었다.'], [2, '(아들이 유리병을 열고 사진들을 훑어본다. 배 위에서 웃는 여자. 젖은 머리를 짜는 여자. 갓난아이를 안은 여자.)'], [2, '(아들은 눈물을 흘린다.)']],
    endBubble: '첫 부인이 나도 그립네. 곧 천국에서 봅시다.',
  },
  isle: {
    bldg: '먼 바다', plate: '', floors: ['물방울 섬'], find: [''], findToast: '', locked: '', enterAsk: '',
    floorIn: [['바람 소리뿐이다. 휴대전화 신호가 한 칸에서 깜빡인다.', '모래에 발자국이 하나도 없다. 내 것이 처음이다. 아니, 저기 잔디가 깎여 있다.', '무인도라더니 에어컨 소리가 난다.']],
    title: { isleg: '별장 경호원', isleb: '별장 경호원', islep: '별장 경호원', islec: '경호팀장' },
    bark: { isleg: ['여긴 손님용 해변도 아니야!', '삽 내려놔!', '주인님은 관광객 안 좋아하셔.'], isleb: ['모래에 피 묻으면 내가 치워야 돼!', '배 타고 가. 헤엄쳐서 가든가.', '파낸 건 두고 가!'], islep: ['움직이지 마!', '경고는 방금 했어.', '신고해 봐. 배로 네 시간이야.'], islec: ['진주면 우리 거다!', '이 섬엔 법이 하나야. 나야.', '파도가 다 지워 줄 거다.'] },
    hurt: ['윽!', '모래! 눈에 모래!', '팀장님!', '이 월급에 이건 아니지!'], spot: ['저기다!', '해변에 침입자!', '삽 들었어!', '잡아!'],
    bossDown: '경호팀장이 모래에 누웠다', resetNote: '', floorClear: '',
  },
};
const TH: T319Q = {
  sent: 'ส่งแล้ว',
  title: { shoe: 'รองเท้าที่ไม่ใช่คู่ของใคร', pearl: 'ไข่มุกเม็ดสุดท้าย' },
  step: {
    shoe: ['ดูรองเท้าที่เหลือ แล้วตามหาคนที่ใส่รองเท้าคนละข้างบนถนนใน{zone} เขาเดินไปทั่ว ลองถามผู้คนดูจะรู้ว่าเห็นทางไหน และบนพื้นจะมีรอยเท้าขวาสีขาวเพียงข้างเดียว', 'เอารองเท้าที่ได้คืนไปให้คนเฝ้าชั้นรองเท้าที่มัสยิด', 'เขาสัญญาว่าจะเอารองเท้าไปฝากที่มัสยิดเอง ส่งข้อความบอกคนเฝ้าชั้นรองเท้าไปแล้ว รอข่าวจากคนเฝ้าตู้'],
    pearl: ['ฟังเรื่องเกาะจากพ่อเฒ่าที่นั่งเก้าอี้ในมัสยิด', 'ถามกัปตันแท็กซี่น้ำในดูไบว่าออกทะเลไกลได้ไหม จำรูปทรงของเกาะไว้ให้ดี', 'หาจุดที่เรืองแสงบนเกาะกลางทะเลไกล กัปตันแท็กซี่น้ำเป็นคนออกเรือ', 'เอาขวดแก้วไปให้พ่อกับลูกชายที่มัสยิด'],
  },
  item: { qshoe: 'รองเท้าคนละข้างที่เหลืออยู่', qpair: 'รองเท้าหนังข้างที่สลับไป', qjar: 'ขวดแก้วใส่รูปถ่าย' },
  note: { qshoe: 'ข้างหนึ่งรองเท้าหนัง ข้างหนึ่งรองเท้าเซฟตี้ มีคนใส่สลับไปข้างหนึ่ง', qpair: 'คนเฝ้าชั้นรองเท้ารออยู่', qjar: 'ขวดแก้วปากกว้าง ข้างในมีรูปถ่ายเต็มไปหมด คนที่ควรเปิดคือคนอื่น' },
  shoe: {
    wait: ['ตอนละหมาดเสร็จแล้วทุกคนออกไปนี่ยุ่งที่สุด ทุกครั้งต้องมีคู่หนึ่งที่ไม่ตรง', 'ตอนนี้อยู่ครบที่ มาใหม่หลังเวลาละหมาดนะ ตู้รองเท้าจะพูดตอนนั้นแหละ'], next: 'ละหมาดรอบหน้าเสร็จราว {h} มาตอนนั้นนะ', promised: 'เห็นข้อความแล้ว เขาว่าจะเอามาฝากใช่ไหม ได้ เว้นช่องไว้ให้ช่องหนึ่งแล้ว ถ้ามาเดี๋ยวฉันบอก', promisedIn: 'เขาสัญญาว่าจะเอามาฝากเหรอ ได้ เดี๋ยวฉันเว้นช่องไว้ให้ช่องหนึ่ง ถ้ามาจะส่งข้อความบอก',
    ask: ['เอาอีกแล้ว มีคนใส่รองเท้าคนอื่นไปข้างหนึ่ง', 'ที่เหลืออยู่ก็เลยคนละข้างแบบนี้ ข้างหนึ่งเงาวับ อีกข้างเปื้อนปูน คนที่ใส่ไปคงยังไม่รู้ด้วยซ้ำว่าสลับ', 'เจ้าของที่ยืนเท้าเปล่ารออยู่ ฉันให้ใส่แตะของฉันกลับไปแล้ว ช่วยตามหาหน่อยได้ไหม ค่าเหนื่อย {p}'],
    yes: 'จะลองหาดู', no: 'ตอนนี้ไม่ว่าง', give: 'ขอบใจ รองเท้ามันเล่าเรื่องเจ้าของหมดนั่นแหละ ดูให้ดี', later: 'ไม่เป็นไร รองเท้าไม่ไปไหน คนต่างหากที่ไป',
    lookBtn: 'ดูรองเท้า', clue: ['ข้างขวาเป็นรองเท้าหนังดำ ข้างซ้ายเป็นรองเท้าเซฟตี้ ร่องพื้นรองเท้าเซฟตี้มีผงสีเทาติดอยู่ ลองถูดู เป็นปูนซีเมนต์', 'ส้นรองเท้าเซฟตี้สึกแค่ด้านนอก เป็นคนที่ยืนทั้งวันหรือยกของหนัก', 'ข้างในมีใบเสร็จพับไว้ น้ำสองขวด ขนมปังแผ่นหนึ่ง เชือกรองเท้านิรภัย ร้านอยู่ที่{zone}'], clueSum: 'คนที่จับปูน ตอนนี้กำลังเดินใส่รองเท้าคนละข้างอยู่แถว{zone} ซ้ายรองเท้าหนัง ขวาเซฟตี้',
    mis: 'รองเท้าคนละข้าง ซ้ายเป็นรองเท้าหนังดำเงาวับ ขวาเป็นรองเท้าเซฟตี้ที่ปูนแห้งเกาะจนขาว กางเกงก็เต็มไปด้วยปูน', street: 'รองเท้าคู่นี้ของคุณหรือเปล่า', me: 'ลองก้มดูเท้าหน่อยไหม',
    worker: ['ของผมเหรอ ไม่ใช่ครับ ของผมเขียนชื่อไว้ที่หัวรองเท้า', 'วันนี้ผมไม่ได้ไปมัสยิดครับ เป็นวันเทปูน', 'เบอร์นี้มีคนในทีมผมใส่อยู่คนหนึ่ง น่าจะอยู่แถวนี้แหละ'],
    acman: ['ผมใส่แตะ ใส่แบบนั้นข้างคอมแอร์เท้าสุกพอดี', 'ไม่ใช่ครับ รองเท้าผมไม่มีเชือก'],
    courier: ['ของผมมีรอยแป้นมอเตอร์ไซค์ คู่นี้ของคนเดินครับ', 'พิซซ่าผมกำลังจะเย็น เอาเป็นว่าไม่ใช่ของผมครับ'],
    tour: ['ตายจริง ฉันใส่ผ้าใบคู่นี้มาทั้งอาทิตย์แล้ว', 'ไม่ใช่ค่ะ แต่อันนั้นหนังแท้ไหมคะ', 'พวกเรายังไม่ได้ไปมัสยิดเลย ไปทางไหนเหรอ'],
    far: 'ร้านในใบเสร็จไม่ได้อยู่ที่นี่ อยู่ที่{zone}',
    found: ['ครับ? รองเท้าผมเหรอ ก็ใส่อยู่นี่… อ้าว', 'เอ๊ะ ข้างซ้ายไม่ใช่ของผมนี่ มิน่าวันนี้เท้าซ้ายไม่เจ็บอยู่ข้างเดียว'],
    torn: ['รองเท้าเซฟตี้ข้างนั้นของผมจริงครับ พื้นมันอ้าทั้งสองข้าง กะจะใส่ถึงแค่วันนี้ ใส่แบบนั้นกลับไปทำงานไม่ได้หรอก พื้นตอนนี้ห้าสิบองศา'],
    optPay: 'ให้เงินซื้อรองเท้าใหม่ · {p}', optOff: 'บอกให้ถอดเดี๋ยวนี้', optBye: 'เดี๋ยวกลับมาใหม่', poor: 'ในกระเป๋ามีเงินไม่พอ',
    payLine: 'เอาไปซื้อคู่ใหม่นะ รองเท้าหนังข้างนั้นเดี๋ยวฉันเอาไปคืนให้', payThanks: ['จริงเหรอครับ วันนี้ยังไม่มีใครถามแม้แต่ชื่อผมเลย', 'นี่ครับ เช็ดให้สะอาดแล้ว ฝากขอโทษเจ้าของด้วย แล้วก็บอกว่าใส่สบายมากทั้งวัน'],
    hot: ['ตรงนี้เหรอครับ เดินเท้าเปล่าไปที่พักยี่สิบนาทีเลยนะ', 'ขอกลับไปเปลี่ยนก่อน แล้วผมจะเอาไปฝากที่มัสยิดเอง จริง ๆ ครับ ผมไม่ใช่คนแบบนั้น'], optTake: 'ยึดมา', optSend: 'ปล่อยเขาไป',
    takeLine: ['(เขาถอดรองเท้าโดยไม่พูดอะไร ถุงเท้าเป็นรู ลองเอาเท้าข้างหนึ่งวางบนหลังเท้าอีกข้าง)', '…ครับ เอาไปเถอะ'], sendLine: ['ขอบคุณครับ เปลี่ยนรองเท้าที่หอพักแล้วจะเอาไปวางไว้แน่นอน ผมสัญญา', '(เขาเดินไปไม่กี่ก้าวแล้วหันมายกมือ)'],
    tellMe: 'ได้คำสัญญามาแล้ว ส่งข้อความบอกคนเฝ้าชั้นรองเท้าไว้ก่อนดีกว่า', tellOff: 'ได้คำสัญญามาแล้ว ต้องบอกคนเฝ้าชั้นรองเท้า แต่โทรศัพท์แบตหมด เปิดเครื่องได้เมื่อไรค่อยส่ง', told: '📱 ส่งข้อความหาคนเฝ้าชั้นรองเท้าแล้ว',
    sms: 'ลุงครับ เจอคนที่ใส่รองเท้าสลับไปแล้ว รองเท้าทำงานของเขาพื้นอ้าหมด เลยปล่อยให้เดินเท้าเปล่ากลับไม่ได้ เขาสัญญาว่าจะเปลี่ยนที่หอพักแล้วเอาไปฝากที่มัสยิดเอง ช่วยเว้นช่องไว้สักช่องแล้วรอเขาหน่อยนะ',
    smsBack: 'เจอแล้วเหรอ ขอบใจมาก จะเว้นช่องไว้รอนะ ถ้าเขามาเดี๋ยวฉันส่งข้อความบอก',
    sms7s: 'เขาไม่ได้มานะ', sms7: 'เขาไม่ได้มานะ ฉันเว้นช่องไว้ให้ตั้งเจ็ดวัน เมื่อวานคนขับรถหอพักเล่าว่างานที่ไซต์จบแล้ว ทีมนั้นย้ายไปอีกประเทศกันทั้งทีม เขาคงตั้งใจจะมาแหละ แต่รถหอพักไม่จอดหน้ามัสยิด ฉันบอกเจ้าของให้ใส่แตะของฉันต่อไปเลย เธอทำดีที่สุดแล้ว',
    backGood: ['โอ้ นี่แหละ เช็ดมาให้ด้วย', 'เธอออกค่ารองเท้าใหม่ให้เขาเหรอ สำหรับเขา รองเท้าคู่หนึ่งคือค่าแรงทั้งวัน เธอให้เขาไปหนึ่งวันนะ', 'นี่ค่าเหนื่อย ถ้าไม่รับ ฉันนอนไม่หลับ'], backTook: ['โอ้ นี่แหละ หาเจอจนได้', 'แล้วเขาใส่อะไรกลับไป …ช่างเถอะ ไม่ถามดีกว่า', 'ค่าเหนื่อยตามที่ตกลงไว้'], paid: 'คนเฝ้าชั้นรองเท้าให้ค่าเหนื่อย {p}', wearing: 'ยังเหรอ ค่อย ๆ หาไป รองเท้ามีไว้ใส่เท้า แต่มันเดินเองไม่ได้',
  },
  pearl: {
    dadName: 'อดีตนักงมหอยมุก', sonName: 'ลูกชายที่พาพ่อมา',
    son: ['นี่พ่อผมครับ พักนี้พูดแต่เรื่องไข่มุกที่ซ่อนไว้ตอนหนุ่ม ๆ', 'บอกว่าฝังไข่มุกไว้เต็มเลย บนเกาะหนึ่ง แต่จำไม่ได้ว่าอยู่ตรงไหน', 'ตอนแรกผมก็หัวเราะ แต่เมื่อวานพ่อตื่นมาใส่รองเท้าตั้งแต่ตีสี่ บอกว่าต้องไปขุด', 'ผมทิ้งเก้าอี้ตัวนี้ไปไหนไม่ได้ ช่วยฟังเรื่องของพ่อหน่อยได้ไหมครับ'],
    yes: 'จะลองฟังดู', no: 'ไว้คราวหน้า', sonGo: 'ขอบคุณครับ พ่อนั่งอยู่ข้าง ๆ นี่เอง หูไม่ค่อยดี ช่วยพูดช้า ๆ นะครับ', sonLater: 'ไม่เป็นไรครับ เราอยู่ตรงนี้เสมอ',
    sonWait: ['พ่อจำรูปทรงเกาะได้ชัดมากเลยครับ แปลกดี', 'ไม่มีไข่มุกก็ไม่เป็นไรครับ ขอแค่พ่อสบายใจ'],
    dad: ['ไข่มุกเหรอ ใช่ อยู่กลางทะเลไกล', 'เกาะแถวหน้านี้น่ะถมทรายขึ้นมาทั้งนั้น ตอนข้าหนุ่ม ๆ ไม่มี เกาะนั้นเป็นเกาะจริง', 'นั่งเรือครึ่งวัน ฝั่งหายไปแล้วยังต้องไปต่ออีกนาน ตรงที่น้ำเปลี่ยนจากเขียวเป็นดำ', 'รูปทรงข้าจำได้ เหมือนหยดน้ำนอนตะแคง ข้างหนึ่งกลม ข้างหนึ่งแหลม พระอาทิตย์ตกทางข้างแหลม', 'ข้าฝังไว้ตรงที่ไม่มีหินไม่มีต้นไม้ ไม่ได้ทำเครื่องหมาย ทำไว้คนอื่นก็เห็นสิ ไปตอนมืดแล้วจะเห็นเอง ไข่มุกของข้ามันเรืองแสง'],
    dadMore: 'หยดน้ำ หยดน้ำนอนตะแคง', dadWait: ['รูปหยดน้ำ พระอาทิตย์ตกทางข้างแหลม', 'พวกกัปตันเรือน่าจะรู้ อายุน้อยกว่าข้า แต่ทะเลมันไม่แก่'],
    boatOpt: 'อยากไปเกาะกลางทะเลไกล', boatAsk: 'ทะเลไกลเหรอ เรือลำนี้วิ่งแค่ในมารีนา แต่ลูกพี่ลูกน้องฉันมีเรืออยู่ลำ เกาะไหนล่ะ บอกรูปทรงมาก็ยังดี ไม่งั้นหาไม่เจอ', shapes: ['รูปหยดน้ำนอนตะแคง', 'รูปเกือกม้า', 'รูปพระจันทร์เสี้ยว'],
    boatWrong: 'เกาะแบบนั้นไม่มี ฉันวิ่งทะเลนี้มาสามสิบปี ไปฟังมาใหม่นะ',
    boatYes: ['หยดน้ำ… อ้อ รู้จัก ห่างจากนี่หกสิบห้ากิโล เมื่อก่อนเรือไข่มุกแวะตักน้ำกันที่นั่น เกาะร้าง เคยร้างน่ะนะ', 'เหมาเรือทั้งวันบวกค่าน้ำมันออกทะเลไกล {p} อย่าต่อเลย รวมน้ำมันขากลับไว้แล้ว'],
    boatGo: 'ออกเรือ · {p}', boatNo: 'ขอคิดดูก่อน', boatPoor: 'เรือลำนี้ไม่ออกแบบเงินเชื่อ มีเงินแล้วค่อยมา', boatName: 'กัปตันแท็กซี่น้ำ',
    boatRide: ['ตึกสูงเหลือเท่านิ้วมือ', 'มองไม่เห็นฝั่งแล้ว', 'น้ำเปลี่ยนจากเขียวเป็นดำ', 'เกาะปลายแหลมโผล่ขึ้นมา'], boatBack: 'เกาะเล็กลงเท่าหยดน้ำแล้วหายไป',
    glow: 'ใต้ทรายมีแสงเรือง ๆ ข้างหลังตรงนั้นมีวิลลาสีขาวตั้งอยู่', dig: 'ขุดดิน', digNo: 'ไม่เอาดีกว่า',
    stop: ['ตรงนั้น หยุดมือ เกาะนี้เป็นของส่วนตัว', 'มองอยู่ตั้งแต่ลงจากเรือแล้ว ถ้าจะขุดก็ไปหาดอื่น'], fight: 'สู้', explain: 'เล่าเรื่องให้ฟัง',
    myStory: ['มีชายชราคนหนึ่งฝังไข่มุกไว้ตรงนี้ตั้งแต่หนุ่ม ก่อนจะมีวิลลานานมาก ขอแค่เอาของนั้นแล้วจะไป'], noHear: ['ไข่มุก? เมื่อกี้พูดว่าไข่มุกใช่ไหม', 'งั้นก็เป็นของเจ้าของที่สิ ส่วนแกเป็นขโมย', '(วิทยุ) ออกมาให้หมด ไม่ใช่สวน ที่หาด'],
    downAll: 'เหลือแต่เสียงคลื่น ขุดต่อได้แล้ว', again: 'ขุดต่อ',
    found: ['ปลายนิ้วแตะของแข็ง ไม่ใช่หีบไม้ เป็นแก้ว', 'ขวดแก้วปากกว้าง ฝาปิดด้วยขี้ผึ้ง', 'ข้างในมีรูปถ่ายอัดแน่น ไม่มีไข่มุกสักเม็ด'], back: 'กลับไปที่เรือกันเถอะ',
    leaveAsk: 'เสร็จธุระแล้วเหรอ ถ้าออกตอนนี้ จะกลับมาอีกต้องคิดเงินใหม่นะ', leaveYes: 'กลับดูไบ', leaveNo: 'รออีกหน่อย',
    capWait: ['วิลลานั่น สามปีก่อนยังไม่มี เกาะกลายเป็นของขายตั้งแต่เมื่อไรนะ', 'ต้องออกก่อนพระอาทิตย์ตก ทะเลนี้ตกกลางคืนนิสัยเปลี่ยน'], capGo: 'ปลดเชือกแล้ว จับราวไว้',
    give: 'ยื่นขวดแก้วให้',
    end: [[2, '(ยื่นขวดแก้วให้ มือของพ่อลูบคลำขี้ผึ้งที่ฝา)'], [0, 'นี่อะไรครับ นี่คือไข่มุกเหรอ'], [1, 'لولوة ไงล่ะ ชื่อแม่ของแก'], [0, 'ชื่อแม่ผมรู้ครับ แต่พ่อบอกว่าฝังไข่มุกไว้นี่'], [1, 'ตอนแม่ของแกตาย พ่อก็ไปที่เกาะแล้วฝังไข่มุกไว้เหมือนกัน'], [2, '(ลูกชายเปิดขวดแล้วค่อย ๆ ดูรูปทีละใบ ผู้หญิงหัวเราะอยู่บนเรือ ผู้หญิงบิดผมเปียก ผู้หญิงอุ้มเด็กแรกเกิด)'], [2, '(ลูกชายน้ำตาไหล)']],
    endBubble: 'เมียคนแรกของข้า ข้าก็คิดถึง เดี๋ยวเจอกันบนสวรรค์นะ',
  },
  isle: {
    bldg: 'ทะเลไกล', plate: '', floors: ['เกาะหยดน้ำ'], find: [''], findToast: '', locked: '', enterAsk: '',
    floorIn: [['มีแต่เสียงลม สัญญาณโทรศัพท์เหลือขีดเดียว', 'บนทรายไม่มีรอยเท้าสักรอย ของเราเป็นรอยแรก เดี๋ยวนะ ตรงนั้นหญ้าตัดเรียบ', 'ไหนว่าเกาะร้าง ทำไมได้ยินเสียงแอร์']],
    title: { isleg: 'บอดี้การ์ดวิลลา', isleb: 'บอดี้การ์ดวิลลา', islep: 'บอดี้การ์ดวิลลา', islec: 'หัวหน้าบอดี้การ์ด' },
    bark: { isleg: ['นี่ไม่ใช่หาดสำหรับแขก!', 'วางพลั่วลง!', 'เจ้านายไม่ชอบนักท่องเที่ยว'], isleb: ['เลือดเปื้อนทรายแล้วฉันต้องมานั่งเก็บนะ!', 'ขึ้นเรือไป หรือจะว่ายไปก็ได้', 'ขุดได้อะไรก็วางไว้!'], islep: ['อย่าขยับ!', 'เตือนไปแล้วเมื่อกี้', 'จะแจ้งก็แจ้งไป กว่าเรือจะมาถึงก็สี่ชั่วโมง'], islec: ['ถ้าเป็นไข่มุกก็ของเรา!', 'เกาะนี้มีกฎเดียว คือฉัน', 'เดี๋ยวคลื่นก็ลบให้หมด'] },
    hurt: ['อึก!', 'ทราย! ทรายเข้าตา!', 'หัวหน้า!', 'เงินเดือนแค่นี้ ไม่คุ้มเลย!'], spot: ['อยู่นั่น!', 'มีคนบุกหาด!', 'มันถือพลั่ว!', 'จับไว้!'],
    bossDown: 'หัวหน้าบอดี้การ์ดนอนอยู่บนทราย', resetNote: '', floorClear: '',
  },
};
const EN: T319Q = {
  sent: 'Sent',
  title: { shoe: 'The wrong pair', pearl: 'The last pearl' },
  step: {
    shoe: ['Look the leftover shoes over, then find the man in odd shoes on the streets of {zone}. He wanders everywhere. Ask people and they’ll point the way, and only his right foot leaves white prints.', 'Take the recovered shoes back to the keeper of the shoes at the mosque.', 'He promised to leave the shoes at the mosque himself. You texted that to the keeper of the shoes. Wait to hear from the keeper.'],
    pearl: ['Hear about the island from the old father on the chair in the mosque.', 'Ask a water taxi captain in Dubai if he can go far out to sea. Remember the shape of the island.', 'Find the glowing spot on the island far out at sea. The water taxi captain has the boat.', 'Take the glass jar to the father and son at the mosque.'],
  },
  item: { qshoe: 'The leftover odd shoes', qpair: 'The swapped dress shoe', qjar: 'Glass jar of photographs' },
  note: { qshoe: 'One dress shoe, one work boot. Someone walked off with one of each.', qpair: 'The keeper of the shoes is waiting.', qjar: 'A wide-mouthed glass jar, packed with photographs. Someone else should be the one to open it.' },
  shoe: {
    wait: ["The busy time is when prayers end and everyone leaves. There's always one pair that doesn't match.", 'Everything is in its place now. Come after prayer time. That is when the shoe rack talks.'], next: 'The next prayer ends around {h}. Come then.', promised: "Got your text. He says he'll bring them, does he? All right. I've left one shelf empty. I'll let you know when he comes.", promisedIn: "He promised to bring them? All right. I'll keep one shelf empty. I'll text you when he comes.",
    ask: ['Here we go again. Somebody left with one of another man’s shoes.', 'So these odd ones are what’s left. One polished, one caked in cement. Whoever it was won’t even know they got swapped.', 'I sent the barefoot fellow home in my slippers. Could you look for the other one? There is {p} in it for your trouble.'],
    yes: "I'll look for him", no: "I'm busy now", give: 'Thank you. Shoes tell you everything about a man. Look closely.', later: "Fine. Shoes don't go anywhere. People do.",
    lookBtn: 'Look the shoes over', clue: ['The right one is a black dress shoe, the left one a work boot. Grey powder is packed into the boot’s tread. You rub it. Cement.', 'The boot’s heel is worn on the outside only. Someone who stands all day, or carries heavy things.', "There's a folded receipt inside. Two waters, one flatbread, laces for safety boots. A shop in {zone}."], clueSum: 'Someone who works with cement. He’s walking around {zone} right now in odd shoes, a dress shoe on the left and a boot on the right.',
    mis: 'His shoes don’t match. A polished black dress shoe on the left, a work boot white with dried cement on the right. His trousers are covered in cement too.', street: 'Are these shoes yours, by any chance?', me: 'Would you look down at your feet?',
    worker: ['Mine? No. I wrote my name on the toe of mine.', "I couldn't get to the mosque today. It was a pouring day. Concrete, I mean.", 'Someone on my crew takes that size. He should be around here somewhere.'],
    acman: ['I wear sandals. Wear those next to an outdoor unit and your feet cook.', 'No, mine are work boots. No laces.'],
    courier: ["Mine have a pedal mark. Those belong to someone who walks.", "My pizza's getting cold. Anyway, not mine."],
    tour: ["Oh, I've been in these same trainers all week.", 'No. Is that real leather, though?', "We haven't been to the mosque yet. Which way is it?"],
    far: "The shop on the receipt isn't here. It's in {zone}.",
    found: ["Sorry? My shoes? I'm wearing them... oh.", "Huh. The left one isn't mine. No wonder only my left foot doesn't hurt today."],
    torn: ["That boot's mine, yes. The soles are coming off both of them, so today was going to be their last day. I can't go back to work in them. The ground is fifty degrees right now."],
    optPay: 'Give him money for new shoes · {p}', optOff: 'Tell him to take them off, now', optBye: 'Come back in a bit', poor: "There isn't that much in your wallet.",
    payLine: "Buy a new pair with this. I'll take that dress shoe back for you.", payThanks: ["Really? Nobody's even asked me my name today.", "Here. I wiped them clean. Tell the owner I'm sorry. And tell him they were good shoes to spend a day in."],
    hot: ["Right here? It's twenty minutes to the dormitory, barefoot.", "Let me go home and change, and I'll leave them at the mosque later. I mean it. I'm not that sort of man."], optTake: 'Take them off him', optSend: 'Let him go',
    takeLine: ['(He takes the shoes off without a word. There is a hole in his sock. He tries resting one foot on top of the other.)', '...All right. Take them.'], sendLine: ["Thank you. I'll change at the dormitory and bring them, I promise.", '(A few steps on, he turns and lifts a hand.)'],
    tellMe: 'I have his word. Better text the keeper of the shoes.', tellOff: "I have his word. The keeper should know, but my phone is dead. I'll send it as soon as it's on.", told: '📱 Texted the keeper of the shoes',
    sms: "Sir, I found the man who walked off in the wrong shoe. His work boots are split open and I couldn't send him home barefoot. He promised to change at the dormitory and bring the shoes to the mosque himself. Please keep one shelf empty and wait for him.",
    smsBack: "You found him. Good work. I'll keep a shelf empty and wait. I'll text you when he comes.",
    sms7s: 'He never came.', sms7: "He never came. I kept the shelf empty for seven days. Yesterday the man who drives the dormitory bus told me the site is finished and the whole crew went to another country. I think he meant to come. The bus doesn't stop at the mosque. I told the owner to keep my slippers. You did what you could.",
    backGood: ["Ah, that's them. Wiped clean, even.", "You paid for his new pair? For a man like that a pair of shoes is a day's wages. You gave him a day.", "Here, for your trouble. If you don't take it I won't sleep tonight."], backTook: ["Ah, that's them. You found him.", 'And what did he walk home in? ...No. I will not ask.', 'Here is what I promised.'], paid: 'The keeper paid you {p} for your trouble.', wearing: "Not yet? Take your time. Shoes are made for feet, but they don't walk by themselves.",
  },
  pearl: {
    dadName: 'Retired pearl diver', sonName: 'Son with his father',
    son: ["That's my father. Lately all he talks about is the pearls he hid when he was young.", 'He says he buried a whole pile of them on some island. Only he cannot remember where.', 'I laughed at first. Then yesterday I found him up before dawn with his shoes on. He said he had to go and dig.', "I can't leave this chair. Would you listen to him for me?"],
    yes: "I'll listen", no: 'Another time', sonGo: "Thank you. He's right here. His hearing is poor, so go slowly.", sonLater: "That's all right. We're always in this spot.",
    sonWait: ['The one thing he remembers clearly is the shape of the island. Strange, isn\'t it?', "It's fine if there are no pearls. I only want him to be at ease."],
    dad: ['Pearls? Yes. It was far out at sea.', 'The islands out front here are all poured sand. They were not there when I was young. That one is a real island.', 'Half a day by boat. Long after you lose the land you keep going. It was where the water turns from green to black.', 'I remember the shape. Like a drop of water lying on its side. One end round, one end pointed. The sun went down at the pointed end.', "I buried them where there was no rock and no tree. I left no mark. A mark is for other people to find. Go when it's dim and you'll see. My pearl shines."],
    dadMore: 'A drop. A drop of water on its side.', dadWait: ['Shaped like a drop. The sun set at the pointed end.', 'The captains will know. They are younger than me, but the sea has not aged.'],
    boatOpt: 'I want to go to an island far out', boatAsk: "Far out? This one only goes round the marina. My cousin has a proper boat, though. Which island? Give me a shape at least, or I'll never find it.", shapes: ['A water drop on its side', 'A horseshoe', 'A crescent moon'],
    boatWrong: "There's no such island. Thirty years I've been on this sea. Go and ask again.",
    boatYes: ['A drop... ah, I know it. Sixty-five kilometres out. The pearl boats used to stop there for water. Nobody lives there. Nobody did.', "The whole boat for a day, plus fuel for the open sea: {p}. Don't haggle. The fuel home is in that."],
    boatGo: 'Set out · {p}', boatNo: "I'll think about it", boatPoor: "This boat doesn't sail on credit. Come when you have it.", boatName: 'Water taxi captain',
    boatRide: ['The towers are the size of fingers', 'The land is gone', 'The water turns from green to black', 'An island with a pointed end comes up'], boatBack: 'The island shrinks to a drop and is gone',
    glow: 'Something glows faintly under the sand. Right behind it stands a white villa.', dig: 'Dig', digNo: 'Leave it',
    stop: ['You there. Hands off. This island is private property.', "We've been watching since you got off the boat. If you want to dig, find another beach."], fight: 'Fight', explain: 'Explain why you came',
    myStory: ["An old man buried a pearl here when he was young, long before the villa. I only want to take that and go."], noHear: ['Pearl? Did you just say pearl?', "Then it belongs to the owner of the land. And you're a thief.", '(Radio) Everybody out. Not the courtyard, the beach.'],
    downAll: 'Only the waves are left. You can dig now.', again: 'Dig again',
    found: ["Your fingers touch something hard. Not a wooden chest. Glass.", 'A wide-mouthed glass jar, the lid sealed with wax.', "It's packed with photographs. There isn't a single pearl."], back: 'Back to the boat.',
    leaveAsk: "All done? If we leave now, coming back costs the same again.", leaveYes: 'Go back to Dubai', leaveNo: 'Wait a little longer',
    capWait: ["That villa wasn't here three years ago. Since when is an island something you sell?", 'We sail before sunset. This sea has a different temper at night.'], capGo: 'Lines off. Hold the rail.',
    give: 'Hand over the jar',
    end: [[2, "(You hand over the jar. The father's fingers feel for the wax on the lid.)"], [0, 'What is this? Is this the pearl?'], [1, "It is لولوة. Your mother's name."], [0, "I know my mother's name. But you said you buried a pearl."], [1, 'When your mother died, I too went to the island and buried a pearl.'], [2, '(The son opens the jar and goes through the photographs. A woman laughing on a boat. A woman wringing out her wet hair. A woman holding a newborn.)'], [2, '(The son is crying.)']],
    endBubble: 'My first wife. I miss her too. See you in Heaven soon.',
  },
  isle: {
    bldg: 'Far sea', plate: '', floors: ['Waterdrop Island'], find: [''], findToast: '', locked: '', enterAsk: '',
    floorIn: [['Nothing but wind. The phone is down to one bar.', "Not one footprint in the sand. Mine are the first. No, wait. The grass over there has been cut.", 'An uninhabited island, he said. Then why can I hear air conditioning?']],
    title: { isleg: 'Villa guard', isleb: 'Villa guard', islep: 'Villa guard', islec: 'Head of security' },
    bark: { isleg: ["This isn't even the guest beach!", 'Drop the shovel!', "The boss doesn't like tourists."], isleb: ["Get blood on this sand and I'm the one who rakes it!", 'Get on your boat. Or swim.', 'Whatever you dug up stays here!'], islep: ["Don't move!", 'That was your warning.', 'Call who you like. The boat takes four hours.'], islec: ["If it's a pearl, it's ours!", "There's one law on this island. Me.", 'The tide will clean it all up.'] },
    hurt: ['Ugh!', 'Sand! Sand in my eyes!', 'Boss!', "They don't pay me enough for this!"], spot: ['There!', 'Trespasser on the beach!', "He's got a shovel!", 'Get him!'],
    bossDown: 'The head of security is lying in the sand', resetNote: '', floorClear: '',
  },
};
export const X319Q: Record<Lang, T319Q> = { ko: KO, th: TH, en: EN };
