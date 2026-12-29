/**
 * 339차 구글로 로그인 — 구글 창을 띄워 받은 표를 /api/google 로 보낸다 (검증은 서버가 한다).
 * 340차: 구글이 그리는 흰 단추 대신 아이콘과 글자만 (사용자). 못 받으면 자리째 거둔다 — 아이디 · 비밀번호 길은 늘 그대로다.
 */
/** 공개된 값 (api/google.ts와 같아야 한다) */
export const GOOGLE_CLIENT = '328429082111-jeth90ghapvjecqtnnaj13driorutddv.apps.googleusercontent.com';
interface TokenR { access_token?: string; error?: string }
interface TokenClient { requestAccessToken(o?: Record<string, unknown>): void }
type W = Window & { google?: { accounts?: { oauth2?: { initTokenClient(o: Record<string, unknown>): TokenClient } } } };
const gis = () => (window as W).google?.accounts?.oauth2;

/** 앱 안에 든 브라우저 (구글이 로그인을 막는다): 카카오톡 · 라인 · 페이스북 · 인스타그램 · 네이버 … */
export function inApp(ua = navigator.userAgent): 'kakao' | 'line' | 'android' | 'ios' | null {
  if (/KAKAOTALK/i.test(ua)) return 'kakao';
  if (/\bLine\//i.test(ua)) return 'line';
  if (/FBAN|FBAV|FB_IAB|Instagram|NAVER\(inapp|DaumApps|TikTok|musical_ly|BytedanceWebview|Twitter for|Snapchat|WhatsApp|Telegram|MicroMessenger/i.test(ua) || /; wv\)/.test(ua)) return /android/i.test(ua) ? 'android' : 'ios';
  return null;
}
/** 바깥 브라우저로 여는 주소 (없으면 null — 직접 열어야 한다) */
export function outsideUrl(kind: ReturnType<typeof inApp>): string | null {
  const here = location.origin + '/';
  if (kind === 'kakao') return 'kakaotalk://web/openExternal?url=' + encodeURIComponent(here);
  if (kind === 'line') return here + '?openExternalBrowser=1';
  if (kind === 'android') return `intent://${location.host}/#Intent;scheme=https;package=com.android.chrome;end`;
  return null;
}

let loading: Promise<boolean> | null = null;
function load(): Promise<boolean> {
  if (gis()) return Promise.resolve(true);
  return (loading ??= new Promise<boolean>((done) => {
    const s = document.createElement('script');
    const end = (ok: boolean) => { clearTimeout(to); if (!ok) { loading = null; s.remove(); } done(ok); };
    const to = window.setTimeout(() => end(!!gis()), 9000);
    s.src = 'https://accounts.google.com/gsi/client'; s.async = true;
    s.onload = () => end(!!gis()); s.onerror = () => end(false);
    document.head.appendChild(s);
  }));
}
let client: TokenClient | null = null, on: ((access: string) => void) | null = null, off: ((why: 'closed' | 'blocked' | 'net') => void) | null = null;
/** 구글 창을 띄울 준비 (못 받으면 false — 단추를 거둔다). 창은 누른 그 순간에 떠야 막히지 않으니 미리 받아 둔다 */
export async function googleReady(): Promise<boolean> {
  if (inApp() || !(await load())) return false;
  try {
    client ??= gis()!.initTokenClient({
      client_id: GOOGLE_CLIENT, scope: 'openid email', include_granted_scopes: false, prompt: 'select_account',
      callback: (r: TokenR) => { if (r?.access_token) on?.(r.access_token); else off?.(r?.error === 'access_denied' ? 'closed' : 'net'); },
      error_callback: (e: { type?: string }) => off?.(e?.type === 'popup_closed' ? 'closed' : e?.type === 'popup_failed_to_open' ? 'blocked' : 'net'),
    });
    return true;
  } catch { return false; }
}
/**
 * 340차: 구글 아이콘(구글이 공개한 꾸러미 @firebase-oss/ui-react, Apache-2.0의 것 — public/google-g.svg)과 글자뿐인 단추. 바탕도 테두리도 없다.
 * 준비가 될 때까지 흐리게 · 못 받으면 스스로 사라지고 gone()
 */
export function googleLink(text: string, got: (access: string) => void, fail: (why: 'closed' | 'blocked' | 'net') => void, gone?: () => void): HTMLButtonElement {
  const b = document.createElement('button'), i = document.createElement('img'), s = document.createElement('span');
  b.type = 'button'; b.className = 'glink'; b.disabled = true; i.src = './google-g.svg'; i.alt = ''; i.width = i.height = 18; s.textContent = text; b.append(i, s);
  b.onclick = () => { if (!client) return; on = got; off = fail; try { client.requestAccessToken(); } catch { fail('net'); } };
  void googleReady().then((ok) => { if (ok) b.disabled = false; else { b.remove(); gone?.(); } });
  return b;
}

export interface GoogleR { token?: string; username?: string; save?: unknown; fresh?: boolean; email?: string; same?: string[]; ok?: boolean; google?: string | null; error?: string }
export async function googleCall(action: 'login' | 'join' | 'claim' | 'link' | 'leave', access: string, more: Record<string, unknown> = {}): Promise<GoogleR> {
  try {
    const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 15000);
    const r = await fetch('/api/google', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...more, action, access }), signal: ctl.signal });
    clearTimeout(to);
    const d = (await r.json()) as GoogleR;
    return d && typeof d === 'object' ? d : { error: 'net' };
  } catch { return { error: 'net' }; }
}
