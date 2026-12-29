/**
 * 339차 구글로 로그인 — 구글의 공식 단추를 받아 끼우고, 받은 확인표를 /api/google 로 보낸다 (검증은 서버가 한다).
 * 단추는 구글이 그린다 (모양을 흉내 내지 않는다). 못 받으면 자리째 거둔다 — 아이디 · 비밀번호 길은 늘 그대로다.
 */
/** 공개된 값 (api/google.ts와 같아야 한다) */
export const GOOGLE_CLIENT = '328429082111-jeth90ghapvjecqtnnaj13driorutddv.apps.googleusercontent.com';
interface Gis {
  initialize(o: Record<string, unknown>): void;
  renderButton(el: HTMLElement, o: Record<string, unknown>): void;
}
type W = Window & { google?: { accounts?: { id?: Gis } } };
const gis = () => (window as W).google?.accounts?.id;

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
let cb: ((credential: string) => void) | null = null, inited = false;
/** 구글 단추를 host 안에 끼운다. 못 받으면 false. 확인을 마치면 on(확인표) — 마지막에 끼운 단추의 것만 부른다 */
export async function googleButton(host: HTMLElement, locale: string, width: number, on: (credential: string) => void, text: 'signin_with' | 'continue_with' = 'signin_with'): Promise<boolean> {
  if (inApp() || !(await load())) return false;
  const g = gis();
  if (!g || !host.isConnected) return false;
  try {
    if (!inited) {
      inited = true;
      g.initialize({ client_id: GOOGLE_CLIENT, callback: (r: { credential?: string }) => { if (r?.credential) cb?.(r.credential); }, auto_select: false, ux_mode: 'popup', context: 'signin' });
    }
    cb = on;
    host.textContent = '';
    g.renderButton(host, { type: 'standard', theme: 'outline', size: 'large', text, shape: 'rectangular', logo_alignment: 'left', locale, width: Math.round(Math.max(180, Math.min(width, 260))) });
    return true;
  } catch { return false; }
}

export interface GoogleR { token?: string; username?: string; save?: unknown; fresh?: boolean; email?: string; same?: string[]; ok?: boolean; google?: string | null; error?: string }
export async function googleCall(action: 'login' | 'join' | 'claim' | 'link' | 'leave', credential: string, more: Record<string, unknown> = {}): Promise<GoogleR> {
  try {
    const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 15000);
    const r = await fetch('/api/google', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...more, action, credential }), signal: ctl.signal });
    clearTimeout(to);
    const d = (await r.json()) as GoogleR;
    return d && typeof d === 'object' ? d : { error: 'net' };
  } catch { return { error: 'net' }; }
}
