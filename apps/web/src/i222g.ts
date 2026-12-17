// 222차 길드: 소지품 왼쪽 길드 단추 · 길드 대화(구역과 상관없이) · 지금 접속 알림 · 마주친 사람을 길드로 부르기
import type { Lang } from './i18n.ts';

export interface T222G {
  btn: string;
  /** 길드 창 탭: 대화 */
  tabChat: string;
  chatPh: string; chatSend: string; chatEmpty: string; chatOff: string; chatSlow: string;
  /** 대화 탭 머리: 지금 접속한 길드원 */
  liveN: string; liveNone: string;
  /** 길드원이 들어왔다 */
  join: string; joinAt: string;
  /** 아래 소식 줄의 앞머리 */
  tag: string;
  /** 222차 후속 탭: 길드원 · 초대(길드장) · 길드 찾기 */
  tabMembers: string; tabInvite: string; tabFind: string;
  /** 길드원 탭: 내 이름을 눌러 탈퇴 */
  leaveMine: string; leaveHint: string; onlineN: string;
  /** 초대 탭 (아이디나 이름) */
  invPh: string; invBtn: string; invSent: string; invErr: Record<string, string>; invList: string; invNone: string; invCancel: string; invNote: string;
  /** 받은 초대 */
  gotInv: string; gotInvBy: string; invYes: string; invNo: string; invJoined: string; invNew: string;
  /** 길드 찾기: 무작위 */
  random: string; randomNote: string;
  /** 12층 레갈: 길드 찾기 */
  regalFind: string;
  /** 다른 길드원이 보낸 말이 쌓였다 (단추 점) */
  unread: string;
  /** 222차 위층으로 뛰쳐나간 지친 영혼이 맞고도 아직 서 있을 때 (2~3대 만에 쓰러진다) */
  runHurt: string[];
  /** 화면 설정: 진동 */
  setVib: string;
}

export const X222G: Record<Lang, T222G> = {
  ko: {
    btn: '길드',
    tabChat: '대화',
    chatPh: '길드원에게 할 말',
    chatSend: '보내기',
    chatEmpty: '아직 오간 말이 없다. 층이 달라도 길드원 모두에게 닿는다.',
    chatOff: '길드 방에 아직 닿지 못했다. 잠시 뒤 다시 보내 보자.',
    chatSlow: '숨 좀 고르고 말하자.',
    liveN: '지금 접속한 길드원 {n}명',
    liveNone: '지금 접속한 길드원이 없다',
    join: '길드원 {name} 접속',
    joinAt: '길드원 {name} 접속 · {w}',
    tag: '[길드] ',
    tabMembers: '길드원', tabInvite: '초대', tabFind: '길드 찾기',
    leaveMine: '탈퇴', leaveHint: '내 이름을 누르면 탈퇴할 수 있다.', onlineN: '지금 접속 {n}명',
    invPh: '아이디나 이름', invBtn: '초대', invSent: '{name}에게 초대를 보냈다. 7일 안에 답이 온다.',
    invErr: { nouser: '그런 사람을 찾지 못했다.', ambig: '같은 이름이 여럿이다 — 아이디로 적어 보자.', self: '나 자신은 부를 수 없다.', already: '이미 다른 길드에 있는 사람이다.', full: '길드가 꽉 찼다 (열두 명).', many: '보낸 초대가 너무 많다 (열둘까지).', leader: '길드장만 초대할 수 있다.', off: '초대가 아직 열리지 않았다. 잠시 뒤 다시.', net: '연결이 끊겼다. 잠시 뒤 다시.', bad: '뭔가 잘못됐다.' },
    invList: '보낸 초대 {n}', invNone: '보낸 초대가 없다.', invCancel: '거두기', invNote: '초대는 7일 동안 남는다. 받은 사람은 길드 단추나 12층 레갈에게서 답한다.',
    gotInv: '받은 초대', gotInvBy: '{by}의 초대 · {n}/12명', invYes: '가입한다', invNo: '사양', invJoined: '〈{g}〉 길드에 가입했다.', invNew: '〈{g}〉 길드에서 초대가 왔다 — 길드 단추에서 답할 수 있다.',
    random: '무작위', randomNote: '자리가 남은 길드를 아무렇게나 여덟.',
    regalFind: '길드를 찾고 싶다',
    unread: '새 길드 대화',
    setVib: '진동',
    runHurt: ['윽… 아직이야!', '안 넘어져, 안 넘어진다고!', '피가… 그래도 간다!', '저리 가, 저리 가!', '한 대쯤이야…!', '마을, 마을만…', '팔이… 팔이 안 올라가…', '여기서 멈추면 끝이야!', '누가 좀… 아무나!', '아직 걸을 수 있어…'],
  },
  th: {
    btn: 'กิลด์',
    tabChat: 'แชต',
    chatPh: 'พูดกับคนในกิลด์',
    chatSend: 'ส่ง',
    chatEmpty: 'ยังไม่มีใครพูด ต่างชั้นกันก็ได้ยินทั้งกิลด์',
    chatOff: 'ยังเชื่อมห้องกิลด์ไม่ได้ ลองส่งใหม่อีกสักครู่',
    chatSlow: 'พักหายใจก่อนค่อยพูด',
    liveN: 'คนในกิลด์ที่ออนไลน์ {n} คน',
    liveNone: 'ตอนนี้ไม่มีใครในกิลด์ออนไลน์',
    join: '{name} คนในกิลด์เข้ามาแล้ว',
    joinAt: '{name} คนในกิลด์เข้ามาแล้ว · {w}',
    tag: '[กิลด์] ',
    tabMembers: 'สมาชิก', tabInvite: 'ชวน', tabFind: 'หากิลด์',
    leaveMine: 'ออก', leaveHint: 'แตะชื่อตัวเองเพื่อออกจากกิลด์', onlineN: 'ออนไลน์ {n} คน',
    invPh: 'ไอดีหรือชื่อ', invBtn: 'ชวน', invSent: 'ส่งคำชวนถึง {name} แล้ว ตอบได้ภายใน 7 วัน',
    invErr: { nouser: 'หาคนนี้ไม่เจอ', ambig: 'มีชื่อนี้หลายคน ลองใช้ไอดี', self: 'ชวนตัวเองไม่ได้', already: 'คนนี้อยู่กิลด์อื่นแล้ว', full: 'กิลด์เต็มแล้ว (สิบสองคน)', many: 'ส่งคำชวนมากเกินไป (สูงสุดสิบสอง)', leader: 'หัวหน้ากิลด์เท่านั้นที่ชวนได้', off: 'ยังชวนไม่ได้ ลองใหม่อีกสักครู่', net: 'การเชื่อมต่อขาด ลองใหม่อีกสักครู่', bad: 'มีบางอย่างผิดพลาด' },
    invList: 'คำชวนที่ส่ง {n}', invNone: 'ยังไม่ได้ส่งคำชวน', invCancel: 'ถอน', invNote: 'คำชวนอยู่ได้ 7 วัน ผู้รับตอบได้ที่ปุ่มกิลด์หรือเรกัลชั้น 12',
    gotInv: 'คำชวนที่ได้รับ', gotInvBy: 'ชวนโดย {by} · {n}/12 คน', invYes: 'เข้าร่วม', invNo: 'ไม่ล่ะ', invJoined: 'เข้าร่วมกิลด์ 〈{g}〉 แล้ว', invNew: 'กิลด์ 〈{g}〉 ส่งคำชวนมา ตอบได้ที่ปุ่มกิลด์',
    random: 'สุ่ม', randomNote: 'สุ่มกิลด์ที่ยังมีที่ว่างแปดกิลด์',
    regalFind: 'อยากหากิลด์',
    unread: 'แชตกิลด์ใหม่',
    setVib: 'การสั่น',
    runHurt: ['อึก… ยังไม่จบ!', 'ข้าไม่ล้มหรอก!', 'เลือด… แต่ก็ต้องไป!', 'ถอยไป ถอยไป!', 'แค่นี้เอง…!', 'หมู่บ้าน ขอแค่หมู่บ้าน…', 'แขน… ยกไม่ขึ้น…', 'หยุดตรงนี้ก็จบกัน!', 'ใครก็ได้… ช่วยที!', 'ยังเดินไหว…'],
  },
  en: {
    btn: 'Guild',
    tabChat: 'Chat',
    chatPh: 'Say something to your guild',
    chatSend: 'Send',
    chatEmpty: 'Nothing said yet. Every member hears it, whatever floor they are on.',
    chatOff: 'Not connected to the guild room yet. Try again in a moment.',
    chatSlow: 'Catch your breath first.',
    liveN: '{n} guildmates online',
    liveNone: 'No guildmates online right now',
    join: 'Guildmate {name} is online',
    joinAt: 'Guildmate {name} is online · {w}',
    tag: '[Guild] ',
    tabMembers: 'Members', tabInvite: 'Invite', tabFind: 'Find',
    leaveMine: 'Leave', leaveHint: 'Tap your own name to leave the guild.', onlineN: '{n} online',
    invPh: 'ID or name', invBtn: 'Invite', invSent: 'Invitation sent to {name}. They have 7 days to answer.',
    invErr: { nouser: 'No one by that name.', ambig: 'Several people share that name — try their ID.', self: "You can't invite yourself.", already: 'They already belong to a guild.', full: 'The guild is full (twelve).', many: 'Too many invitations out (twelve at most).', leader: 'Only the guild leader can invite.', off: 'Invitations are not open yet. Try again shortly.', net: 'Connection lost. Try again shortly.', bad: 'Something went wrong.' },
    invList: 'Invitations sent {n}', invNone: 'No invitations sent.', invCancel: 'Withdraw', invNote: 'Invitations last 7 days. They answer from the guild button or Regal on floor 12.',
    gotInv: 'Invitations', gotInvBy: 'from {by} · {n}/12', invYes: 'Join', invNo: 'Decline', invJoined: 'You joined 〈{g}〉.', invNew: '〈{g}〉 invited you — answer from the guild button.',
    random: 'Random', randomNote: 'Eight guilds with room, picked at random.',
    regalFind: 'I want to find a guild',
    unread: 'New guild chat',
    setVib: 'Vibration',
    runHurt: ['Ugh… not yet!', "I'm not going down!", 'Bleeding… still going!', 'Get back, get back!', 'Just one hit…!', 'The village, just the village…', "My arm… I can't lift it…", 'If I stop here, it is over!', 'Someone… anyone!', 'I can still walk…'],
  },
};
