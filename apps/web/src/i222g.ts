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
  /** 초대 */
  invite: string; inviteAsk: string; inviteYes: string; inviteNo: string;
  inviteSent: string; inviteDeclined: string; inviteHas: string; inviteDone: string; inviteJoined: string; inviteFail: string; inviteFull: string;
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
    invite: '길드로 부르기',
    inviteAsk: '{name}이(가) 〈{g}〉 길드로 부른다. 들어갈까?',
    inviteYes: '들어간다',
    inviteNo: '사양한다',
    inviteSent: '{name}에게 길드로 들어오라고 했다.',
    inviteDeclined: '{name}이(가) 사양했다.',
    inviteHas: '{name}은(는) 이미 다른 길드에 있다.',
    inviteDone: '{name}이(가) 길드에 들어왔다.',
    inviteJoined: '〈{g}〉 길드에 들어갔다.',
    inviteFail: '길드에 들이지 못했다 — {why}',
    inviteFull: '길드가 꽉 찼다 (열두 명).',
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
    invite: 'ชวนเข้ากิลด์',
    inviteAsk: '{name} ชวนเข้ากิลด์ 〈{g}〉 จะเข้าไหม?',
    inviteYes: 'เข้า',
    inviteNo: 'ไม่ล่ะ',
    inviteSent: 'ชวน {name} เข้ากิลด์แล้ว',
    inviteDeclined: '{name} ปฏิเสธ',
    inviteHas: '{name} อยู่กิลด์อื่นแล้ว',
    inviteDone: '{name} เข้ากิลด์แล้ว',
    inviteJoined: 'เข้ากิลด์ 〈{g}〉 แล้ว',
    inviteFail: 'รับเข้ากิลด์ไม่ได้ — {why}',
    inviteFull: 'กิลด์เต็มแล้ว (สิบสองคน)',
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
    invite: 'Invite to guild',
    inviteAsk: '{name} invites you to the guild 〈{g}〉. Join?',
    inviteYes: 'Join',
    inviteNo: 'Decline',
    inviteSent: 'You asked {name} to join your guild.',
    inviteDeclined: '{name} declined.',
    inviteHas: '{name} already belongs to a guild.',
    inviteDone: '{name} joined the guild.',
    inviteJoined: 'You joined 〈{g}〉.',
    inviteFail: 'Could not take them in — {why}',
    inviteFull: 'The guild is full (twelve).',
    unread: 'New guild chat',
    setVib: 'Vibration',
    runHurt: ['Ugh… not yet!', "I'm not going down!", 'Bleeding… still going!', 'Get back, get back!', 'Just one hit…!', 'The village, just the village…', "My arm… I can't lift it…", 'If I stop here, it is over!', 'Someone… anyone!', 'I can still walk…'],
  },
};
