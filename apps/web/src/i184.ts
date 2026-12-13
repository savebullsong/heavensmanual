/**
 * 184차: 다른 곳에서 접속 중일 때 다른 아이디로 들어가기 · 탈루스 홀짝 금액과 '목숨 걸기' · 파우더 더스팅 연출
 */
import type { Lang } from './i18n.ts';

export interface T184 {
  /** 다른 곳에서 접속 중 화면의 둘째 단추 */
  otherLogin: string; otherLoginSub: string;
  /** 탈루스 홀짝: 직접 입력 */
  oeCustom: string; oeCustomAsk: string; oeCustomMax: string; oeCustomBad: string; numOk: string;
  /** 목숨 걸기 */
  lifeBtn: string;
  lifeAsk: string; lifeAll: string; lifeStop: string; lifeNone: string;
  lifePick: string; lifeOdd: string; lifeEven: string;
  lifeRoll: string;
  lifeWin: string[];
  lifeLose: string[];
  lifeDeath: string;
  lifeKarma: string;
  /** 더스팅 연출 중 한 줄 */
  dustWorking: string;
  noneHeld: string;
}

export const X184: Record<Lang, T184> = {
  ko: {
    otherLogin: '다른 아이디로 로그인',
    otherLoginSub: '이 계정에서 나가고 처음 화면에서 다른 아이디로 들어갑니다. 이 계정의 삶은 서버에 그대로 남아요.',
    oeCustom: '직접 입력', oeCustomAsk: '몇 닢을 걸까. (1 ~ {max}닢)', oeCustomMax: '최대 {max}닢', oeCustomBad: '1닢에서 {max}닢 사이로 적어야 한다.', numOk: '걸기',
    lifeBtn: '목숨 걸기',
    lifeAsk: '(탈루스가 산탄총을 무릎에 올려놓는다.) 가방에 든 노전 {n}닢 전부. 맞히면 두 배, 틀리면… 이걸로 셈하지.',
    lifeAll: '노전 {n}닢 전부 건다', lifeStop: '그만둔다', lifeNone: '걸 노전이 한 닢도 없잖아. 목숨만 걸겠다고? 그건 안 받아.',
    lifePick: '홀이냐, 짝이냐. 한 번만 묻는다.', lifeOdd: '홀에 건다', lifeEven: '짝에 건다',
    lifeRoll: '(주사위 두 개가 컵 안에서 오래 구른다. 탈루스의 손가락이 방아쇠에 걸려 있다.)',
    lifeWin: ['…{r}. 네가 맞혔다. {n}닢. 가져가. 다음엔 운이 없을 거다.', '{r}. 살았네. 두 배다. 총은 내려놓지 않을 거야.'],
    lifeLose: ['{r}. 틀렸어.', '…{r}. 미안하게 됐다.'],
    lifeDeath: '도박은 죽음으로 걷는 길이다.',
    lifeKarma: '목숨을 판돈으로 건 업 — 악행 비율이 {p}%p 올랐다.',
    dustWorking: '파우더를 뿌리는 중…',
    noneHeld: '소지하고 있지 않다.',
  },
  th: {
    otherLogin: 'เข้าสู่ระบบด้วยไอดีอื่น',
    otherLoginSub: 'ออกจากบัญชีนี้แล้วเข้าด้วยไอดีอื่นจากหน้าแรก ชีวิตของบัญชีนี้ยังอยู่บนเซิร์ฟเวอร์เหมือนเดิม',
    oeCustom: 'ใส่เอง', oeCustomAsk: 'จะวางกี่เหรียญ (1 ~ {max} เหรียญ)', oeCustomMax: 'สูงสุด {max} เหรียญ', oeCustomBad: 'ต้องใส่ระหว่าง 1 ถึง {max} เหรียญ', numOk: 'วาง',
    lifeBtn: 'เดิมพันชีวิต',
    lifeAsk: '(ทาลุสวางปืนลูกซองไว้บนเข่า) เหรียญนรกในกระเป๋า {n} เหรียญทั้งหมด ทายถูกได้สองเท่า ทายผิด… ใช้นี่คิดบัญชี',
    lifeAll: 'วางทั้งหมด {n} เหรียญ', lifeStop: 'ไม่เอาแล้ว', lifeNone: 'ไม่มีเหรียญสักเหรียญ จะวางแค่ชีวิตเหรอ ไม่รับหรอก',
    lifePick: 'คี่หรือคู่ ถามครั้งเดียว', lifeOdd: 'วางคี่', lifeEven: 'วางคู่',
    lifeRoll: '(ลูกเต๋าสองลูกกลิ้งในถ้วยอยู่นาน นิ้วของทาลุสคล้องอยู่ที่ไก)',
    lifeWin: ['…{r} เจ้าทายถูก {n} เหรียญ เอาไป คราวหน้าโชคจะไม่ดีแบบนี้', '{r} รอดไป สองเท่า แต่ข้าจะไม่วางปืนหรอก'],
    lifeLose: ['{r} ผิดแล้ว', '…{r} เสียใจด้วย'],
    lifeDeath: 'การพนันคือทางเดินสู่ความตาย',
    lifeKarma: 'กรรมที่เอาชีวิตเป็นเดิมพัน — สัดส่วนบาปเพิ่มขึ้น {p} จุดเปอร์เซ็นต์',
    dustWorking: 'กำลังโรยผง…',
    noneHeld: 'ไม่ได้พกติดตัวอยู่',
  },
  en: {
    otherLogin: 'Log in with another ID',
    otherLoginSub: 'Leave this account and log in with another ID from the start screen. This account’s life stays on the server.',
    oeCustom: 'Enter amount', oeCustomAsk: 'How many coins? (1 – {max})', oeCustomMax: 'Max {max}', oeCustomBad: 'Enter between 1 and {max} coins.', numOk: 'Bet',
    lifeBtn: 'Bet your life',
    lifeAsk: '(Talus lays the shotgun across his knees.) All {n} coins in your bag. Guess right and it’s double. Guess wrong and… this settles the bill.',
    lifeAll: 'Bet all {n} coins', lifeStop: 'Walk away', lifeNone: 'You haven’t a single coin. Betting just your life? Not taking that.',
    lifePick: 'Odd or even. I ask once.', lifeOdd: 'Bet on odd', lifeEven: 'Bet on even',
    lifeRoll: '(Two dice roll a long time in the cup. Talus’s finger rests on the trigger.)',
    lifeWin: ['…{r}. You got it. {n} coins. Take them. Your luck won’t hold next time.', '{r}. You live. Double. I’m not putting the gun down.'],
    lifeLose: ['{r}. Wrong.', '…{r}. Sorry about this.'],
    lifeDeath: 'Gambling is the road that walks to death.',
    lifeKarma: 'You staked your life — your share of evil deeds rose by {p} percentage points.',
    dustWorking: 'Dusting the powder…',
    noneHeld: 'You aren’t carrying that.',
  },
};
