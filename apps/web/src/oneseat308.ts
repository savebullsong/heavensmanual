/**
 * 308차 한 기기에 한 접속 (관리자 제외).
 *  ① 같은 브라우저: 자리 자물쇠(Web Locks) 하나를 게임이 도는 동안 쥔다 — 다른 창 · 탭 · 설치한 앱이 들어오면 먼저 창이 멈춘다.
 *  ② 자물쇠가 없는 옛 브라우저: 기기 번호(이 브라우저에 적어 둔 무작위 글자)를 서버에 함께 보내, 같은 기기의 다른 계정이 들어오면 서버가 먼저 연결을 닫는다.
 * 막을 수 없는 것: 다른 브라우저 · 비공개 창 · 다른 기기 (서버는 그것이 같은 컴퓨터인지 알 길이 없다 — 같은 집의 두 사람과 구별되지 않는다).
 */
const LOCK = 'hm-seat', WHO = 'hm.seat', DEV = 'hm.dev', ADM = 'hm.seatadm';
const get = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const put = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* 무시 */ } };
/** 이 브라우저의 기기 번호 (사람을 알아볼 수 있는 것은 담지 않는다) */
export function deviceId(): string {
  let v = get(DEV);
  if (!v || !/^[a-z0-9]{16}$/.test(v)) { v = Array.from({ length: 16 }, () => Math.floor(Math.random() * 36).toString(36)).join(''); put(DEV, v); }
  return v;
}
/** 관리자가 로그인한 적 있는 브라우저 — 여러 창으로 살펴보고 시험할 수 있게 놓아 둔다 (서른 날) */
export const seatFree = () => Date.now() - Number(get(ADM) ?? 0) < 30 * 864e5;
export const markAdminSeat = () => put(ADM, String(Date.now()));

let lost: (() => void) | null = null;
function hold(steal: boolean): Promise<boolean> {
  return new Promise((res) => {
    navigator.locks.request(LOCK, steal ? { steal: true } : { ifAvailable: true }, (lock) => {
      if (!lock) { res(false); return undefined; }
      res(true); return new Promise<void>(() => undefined); // 창이 닫힐 때까지
    }).catch(() => { res(true); lost?.(); }); // 다른 창이 가져갔다
  });
}
/** 자리를 잡는다 — 누가 앉아 있고 다른 사람이면 ask()로 묻는다 (true = 여기서) · 자리를 빼앗기면 gone() */
export async function takeSeat(who: string, admin: boolean, ask: () => Promise<boolean>, gone: () => void): Promise<boolean> {
  if (admin) { markAdminSeat(); return true; }
  if (seatFree() || !('locks' in navigator)) return true;
  if (!(await hold(false))) {
    if (get(WHO) !== who && !(await ask())) return false;
    if (!(await hold(true))) return true;
  }
  lost = gone; put(WHO, who);
  return true;
}
