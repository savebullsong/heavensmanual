/**
 * 89차 /leave — 서비스 탈퇴. 아이디 · 비밀번호를 한 번 더 넣고, 한 번 더 묻고, 모든 정보를 지운다 (hm_account_delete).
 * 이 기기에 남은 게임 기록(브라우저 저장소)도 함께 지운다. 끝나면 깃털이 내리는 하늘 아래 작별 인사.
 * 계정 없이 이 기기에서만 놀았다면 '이 기기 기록만 지우기'.
 */
import './about.css';
import { ABOUT, pageLang, LANG_NAMES, wireGameLink, fromGameParam, type PageLang } from './abouttext.ts';
import { startSky } from './heavensky.ts';
import { featherSvg } from './feather.ts';
import { DOC_TITLE } from './legaltext.ts';
import { SB_URL, SB_ANON } from './sbpublic.ts';
import { googleLink, googleCall } from './google339.ts'; // 339차 구글로 가입한 계정은 비밀번호가 없다

const T: Record<PageLang, Record<string, string | string[]>> = {
  ko: {
    title: '서비스 탈퇴',
    lead: '떠나기 전에 한 번만 확인해 주세요.',
    points: ['영혼(계정)과 게임 기록, 소지품 · 돈 · 은행, 쪽지 · 편지 · 광고, 길드 기록까지 모든 정보가 바로 지워집니다.', '지운 정보는 되돌릴 수 없습니다. 같은 아이디로 다시 가입해도 이어지지 않습니다.', '이끌던 길드는 다음 길드원에게 넘어갑니다.'],
    id: '아이디', pw: '비밀번호', go: '탈퇴하기',
    ask: '정말 떠나시겠어요? 모든 정보가 지워집니다.', yes: '네, 모두 지우고 떠납니다', no: '돌아가기',
    working: '지우는 중…',
    bad: '아이디나 비밀번호가 맞지 않습니다.', wait: '여러 번 틀려 잠시 막혔습니다. 10분 뒤에 다시 해 주세요.',
    fail: '지금은 처리할 수 없습니다. 잠시 뒤 다시 해 주시거나 abyss@heavensmanual.com으로 알려 주세요.',
    forgot: '비밀번호가 생각나지 않으면 게임의 \'이미 살고 있어요\' 창에서 이메일로 다시 정할 수 있습니다.',
    guest: '계정 없이 이 기기에서만 즐기셨나요?', guestGo: '이 기기의 기록만 지우기', guestAsk: '이 기기에 남은 게임 기록을 모두 지울까요?',
    byeTitle: '안녕히 가세요',
    bye: ['그동안 이 세계를 함께 걸어 주셔서 고맙습니다.', '모든 기록은 깨끗이 지워졌습니다.', '이 세계의 일은 이 세계에 두고, 즐겁고 행복하게 사세요.'],
    byeGuest: ['이 기기에 남아 있던 기록을 지웠습니다.', '그동안 함께해 주셔서 고맙습니다.', '즐겁고 행복하게 사세요.'],
    gBtn: '구글 계정으로 확인', gBlocked: '구글 창이 막혔습니다. 팝업을 허용하고 다시 눌러 주세요.',
    google: '구글로 가입했다면 비밀번호 없이, 구글로 한 번 확인하고 탈퇴할 수 있습니다.', gWho: '지울 아이디', gNone: '이 구글 계정에 이어진 아이디가 없습니다.', gBad: '구글 확인이 맞지 않거나 시간이 지났습니다. 구글로 다시 확인해 주세요.',
    home: '웹사이트로',
  },
  th: {
    title: 'ยกเลิกบัญชี',
    lead: 'ก่อนจากไป โปรดตรวจสอบอีกครั้ง',
    points: ['วิญญาณ (บัญชี) บันทึกเกม ไอเทม เงิน ธนาคาร ข้อความ จดหมาย โฆษณา และข้อมูลกิลด์ จะถูกลบทั้งหมดทันที', 'ข้อมูลที่ลบแล้วกู้คืนไม่ได้ แม้สมัครใหม่ด้วยไอดีเดิมก็จะไม่ต่อเนื่อง', 'กิลด์ที่ท่านเป็นหัวหน้าจะส่งต่อให้สมาชิกคนถัดไป'],
    id: 'ไอดี', pw: 'รหัสผ่าน', go: 'ยกเลิกบัญชี',
    ask: 'จะจากไปจริง ๆ หรือ ข้อมูลทั้งหมดจะถูกลบ', yes: 'ใช่ ลบทั้งหมดแล้วจากไป', no: 'ย้อนกลับ',
    working: 'กำลังลบ…',
    bad: 'ไอดีหรือรหัสผ่านไม่ถูกต้อง', wait: 'ใส่ผิดหลายครั้ง ถูกระงับชั่วคราว โปรดลองใหม่ใน 10 นาที',
    fail: 'ขณะนี้ดำเนินการไม่ได้ โปรดลองใหม่ภายหลัง หรือแจ้งที่ abyss@heavensmanual.com',
    forgot: 'หากจำรหัสผ่านไม่ได้ ตั้งใหม่ด้วยอีเมลได้ที่หน้าต่าง \'ฉันอยู่ที่นี่แล้ว\' ในเกม',
    guest: 'เล่นในอุปกรณ์นี้โดยไม่มีบัญชีใช่ไหม', guestGo: 'ลบเฉพาะบันทึกในอุปกรณ์นี้', guestAsk: 'จะลบบันทึกเกมทั้งหมดในอุปกรณ์นี้ไหม',
    byeTitle: 'ลาก่อน',
    bye: ['ขอบคุณที่เดินทางในโลกนี้ด้วยกัน', 'บันทึกทั้งหมดถูกลบเรียบร้อยแล้ว', 'ทิ้งเรื่องของโลกนี้ไว้ที่โลกนี้ แล้วใช้ชีวิตอย่างสนุกและมีความสุขนะ'],
    byeGuest: ['ลบบันทึกที่เหลืออยู่ในอุปกรณ์นี้แล้ว', 'ขอบคุณที่อยู่ด้วยกันมา', 'ใช้ชีวิตอย่างสนุกและมีความสุขนะ'],
    gBtn: 'ยืนยันด้วยบัญชี Google', gBlocked: 'หน้าต่าง Google ถูกบล็อก โปรดอนุญาตป๊อปอัปแล้วกดอีกครั้ง',
    google: 'ถ้าสมัครด้วย Google ไม่ต้องใช้รหัสผ่าน ยืนยันกับ Google หนึ่งครั้งก็ยกเลิกบัญชีได้', gWho: 'ไอดีที่จะลบ', gNone: 'ไม่มีไอดีที่ผูกกับบัญชี Google นี้', gBad: 'การยืนยันกับ Google ไม่ถูกต้องหรือหมดเวลาแล้ว โปรดยืนยันกับ Google อีกครั้ง',
    home: 'ไปที่เว็บไซต์',
  },
  en: {
    title: 'Delete account',
    lead: 'Please check once more before you go.',
    points: ['Your soul (account), game records, items, money, bank, messages, letters, ads and guild records will all be deleted at once.', 'Deleted information cannot be restored. Signing up again with the same ID will not bring it back.', 'A guild you lead will pass to the next member.'],
    id: 'ID', pw: 'Password', go: 'Delete account',
    ask: 'Are you sure you want to leave? Everything will be deleted.', yes: 'Yes, delete everything and leave', no: 'Go back',
    working: 'Deleting…',
    bad: 'The ID or password is not correct.', wait: 'Too many wrong tries. Please try again in 10 minutes.',
    fail: 'This cannot be done right now. Please try again later or write to abyss@heavensmanual.com.',
    forgot: 'If you forgot your password, you can reset it by email from the "I already live here" window in the game.',
    guest: 'Played only on this device without an account?', guestGo: 'Clear this device only', guestAsk: 'Clear all game records kept on this device?',
    byeTitle: 'Farewell',
    bye: ['Thank you for walking this world with us.', 'Every record has been wiped clean.', 'Leave this world’s matters in this world, and live a joyful, happy life.'],
    byeGuest: ['The records left on this device have been cleared.', 'Thank you for being with us.', 'Live a joyful, happy life.'],
    gBtn: 'Confirm with Google', gBlocked: 'The Google window was blocked. Allow pop-ups and press again.',
    google: 'If you signed up with Google, you can confirm once with Google and leave without a password.', gWho: 'ID to delete', gNone: 'No ID is linked to this Google account.', gBad: 'Google could not confirm this, or it took too long. Please confirm with Google again.',
    home: 'To the website',
  },
};

let lang: PageLang = pageLang();
const fromGame = fromGameParam();
const HALO = '<svg class="ab-halo" viewBox="0 0 220 44" aria-hidden="true"><defs><linearGradient id="lvHaloG" x1="0" x2="1"><stop offset="0" stop-color="#b8862e" stop-opacity="0"/><stop offset=".2" stop-color="#f6dc96"/><stop offset=".5" stop-color="#fff6d8"/><stop offset=".8" stop-color="#f6dc96"/><stop offset="1" stop-color="#b8862e" stop-opacity="0"/></linearGradient></defs><ellipse cx="110" cy="22" rx="96" ry="13" fill="none" stroke="url(#lvHaloG)" stroke-width="2.2" pathLength="100"/></svg>';
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

document.body.classList.add('lg', 'lv');
document.body.innerHTML = `
  <canvas class="ab-sky" aria-hidden="true"></canvas>
  <div class="ab-feathers ab-back" aria-hidden="true"></div>
  <nav class="ab-langs" aria-label="Language"></nav>
  <main class="lg-page">
    <header class="lg-head">${HALO}<a class="lg-logo" href="./about">Heaven’s Manual</a><h1></h1></header>
    <article class="lg-panel lv-panel"></article>
    <footer class="lg-foot"></footer>
  </main>`;
startSky(document.querySelector('.ab-sky') as HTMLCanvasElement, { animate: true });

/** 이 기기에 있는 계정 (게임이 남긴 것) */
function deviceAccount(): { username?: string } | null {
  try { return JSON.parse(localStorage.getItem('heavensmanual.account') ?? 'null') as { username?: string } | null; } catch { return null; }
}
/** 이 기기의 게임 기록을 지운다 (저장 · 계정 · 설정 · 기록) */
function clearDevice() {
  try {
    for (const k of Object.keys(localStorage)) if (k.startsWith('heavensmanual') || k.startsWith('hm.') || k.startsWith('hm-')) localStorage.removeItem(k);
    sessionStorage.clear();
  } catch { /* 무시 */ }
}

type Step = 'form' | 'ask' | 'gask' | 'bye' | 'byeGuest';
let step: Step = 'form';
let msg = '';
let idVal = deviceAccount()?.username ?? '';
let pwVal = '';
let busy = false;
let gcred = '', gid = ''; // 339차: 구글이 준 확인표 · 그 구글에 이어진 아이디

function feathers() {
  const back = document.querySelector('.ab-back') as HTMLElement;
  if (back.childElementCount) return;
  for (let q = 0; q < 12; q++) {
    const f = document.createElement('i');
    const s = 0.5 + Math.random() * 0.8, d = 12 + Math.random() * 6;
    f.innerHTML = `<span>${featherSvg(q % 3 ? 'white' : 'gold', Math.random() < 0.35)}</span>`;
    f.style.left = `${(3 + Math.random() * 92).toFixed(1)}%`;
    f.style.setProperty('--s', s.toFixed(2)); f.style.setProperty('--d', `${d.toFixed(1)}s`); f.style.setProperty('--dl', `${(-Math.random() * d).toFixed(2)}s`);
    f.style.setProperty('--sd', `${(1.8 + Math.random() * 1.6).toFixed(2)}s`); f.style.setProperty('--td', `${(2.8 + Math.random() * 2.6).toFixed(2)}s`);
    f.style.setProperty('--sw', `${18 + Math.random() * 30}px`); f.style.setProperty('--r0', `${(-40 + Math.random() * 80).toFixed(0)}deg`);
    back.appendChild(f);
  }
  document.body.classList.add('ab-sky-on');
}

async function remove() {
  busy = true; msg = ''; render();
  try {
    const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 12000);
    const r = await fetch(`${SB_URL}/rest/v1/rpc/hm_account_delete`, { method: 'POST', headers: { apikey: SB_ANON, authorization: `Bearer ${SB_ANON}`, 'content-type': 'application/json' }, body: JSON.stringify({ p_username: idVal.trim(), p_password: pwVal }), signal: ctl.signal });
    clearTimeout(to);
    const d = r.ok ? ((await r.json()) as { ok?: boolean; error?: string }) : null;
    if (d?.ok) { clearDevice(); step = 'bye'; pwVal = ''; feathers(); }
    else { step = 'form'; msg = d?.error === 'bad' ? (T[lang].bad as string) : d?.error === 'wait' ? (T[lang].wait as string) : (T[lang].fail as string); }
  } catch { step = 'form'; msg = T[lang].fail as string; }
  busy = false; render();
}

/** 339차: 구글로 확인 → 어느 아이디인지 먼저 보여 주고 → 한 번 더 묻고 지운다 */
async function byGoogle(cred: string, sure: boolean) {
  if (busy) return;
  busy = true; msg = ''; render();
  const r = await googleCall('leave', cred, sure ? { sure: true } : {});
  busy = false;
  if (r.ok && sure) { clearDevice(); step = 'bye'; gcred = ''; pwVal = ''; feathers(); }
  else if (r.ok) { gcred = cred; gid = r.username ?? ''; step = 'gask'; }
  else { step = 'form'; gcred = ''; msg = (r.error === 'none' ? T[lang].gNone : r.error === 'bad' || r.error === 'expired' ? T[lang].gBad : T[lang].fail) as string; }
  render();
}

function render() {
  const L = T[lang], A = ABOUT[lang], s = (k: string) => L[k] as string;
  document.documentElement.lang = lang;
  document.title = `${s('title')} · Heaven’s Manual`;
  (document.querySelector('.lg-logo') as HTMLAnchorElement).href = `./about?lang=${lang}`;
  document.querySelector('.lg-head h1')!.textContent = step === 'bye' || step === 'byeGuest' ? s('byeTitle') : s('title');
  const panel = document.querySelector('.lv-panel') as HTMLElement;
  panel.innerHTML = '';
  if (step === 'bye' || step === 'byeGuest') {
    const box = el('div', 'lv-bye');
    for (const line of (step === 'bye' ? L.bye : L.byeGuest) as string[]) box.appendChild(el('p', '', line));
    panel.appendChild(box);
  } else if (step === 'gask') {
    const form = el('div', 'lv-form');
    const who = el('p', 'lv-who'); who.append(el('span', '', s('gWho')), el('b', '', gid)); form.appendChild(who);
    const ask = el('div', 'lv-ask'); ask.appendChild(el('p', '', s('ask')));
    const row = el('div', 'lv-row');
    const no = el('button', 'lv-no', s('no')) as HTMLButtonElement; no.type = 'button'; no.disabled = busy; no.onclick = () => { step = 'form'; gcred = ''; render(); };
    const yes = el('button', 'lv-yes', busy ? s('working') : s('yes')) as HTMLButtonElement; yes.type = 'button'; yes.disabled = busy; yes.onclick = () => void byGoogle(gcred, true);
    row.append(no, yes); ask.appendChild(row); form.appendChild(ask); panel.appendChild(form);
  } else {
    panel.appendChild(el('p', 'lv-lead', s('lead')));
    const ul = el('ul'); for (const pnt of L.points as string[]) ul.appendChild(el('li', '', pnt)); panel.appendChild(ul);
    const form = el('form', 'lv-form'); form.noValidate = true;
    const field = (label: string, type: string, val: string, ac: string, on: (v: string) => void) => {
      const lab = el('label'); lab.appendChild(el('span', '', label));
      const inp = el('input') as HTMLInputElement; inp.type = type; inp.value = val; inp.setAttribute('autocomplete', ac); inp.required = true; inp.disabled = busy || step === 'ask';
      inp.oninput = () => on(inp.value);
      lab.appendChild(inp); form.appendChild(lab); return inp;
    };
    field(s('id'), 'text', idVal, 'username', (v) => { idVal = v; });
    const pw = field(s('pw'), 'password', pwVal, 'current-password', (v) => { pwVal = v; });
    if (msg) form.appendChild(el('p', 'lv-msg', msg));
    if (step === 'form') {
      const go = el('button', 'lv-go', busy ? s('working') : s('go')) as HTMLButtonElement; go.type = 'submit'; go.disabled = busy;
      form.appendChild(go);
      form.onsubmit = (e) => { e.preventDefault(); if (busy) return; if (!idVal.trim() || !pwVal) { msg = s('bad'); render(); return; } msg = ''; step = 'ask'; render(); };
    } else {
      const ask = el('div', 'lv-ask'); ask.appendChild(el('p', '', s('ask')));
      const row = el('div', 'lv-row');
      const no = el('button', 'lv-no', s('no')) as HTMLButtonElement; no.type = 'button'; no.disabled = busy; no.onclick = () => { step = 'form'; render(); };
      const yes = el('button', 'lv-yes', busy ? s('working') : s('yes')) as HTMLButtonElement; yes.type = 'button'; yes.disabled = busy; yes.onclick = () => void remove();
      row.append(no, yes); ask.appendChild(row); form.appendChild(ask);
      form.onsubmit = (e) => e.preventDefault();
    }
    panel.appendChild(form);
    panel.appendChild(el('p', 'lv-note', s('forgot')));
    if (step === 'form' && !busy) {
      const g = el('div', 'lv-google'); g.hidden = true; g.appendChild(el('span', '', s('google')));
      g.appendChild(googleLink(s('gBtn'), (c) => void byGoogle(c, false), (why) => { if (why !== 'closed') { msg = s(why === 'blocked' ? 'gBlocked' : 'fail'); render(); } }, () => g.remove())); g.hidden = false; panel.appendChild(g);
    }
    // 계정 없이 이 기기에서만 — 기기 기록만 지우기
    if (!deviceAccount() && step === 'form') {
      const g = el('div', 'lv-guest'); g.appendChild(el('span', '', s('guest')));
      const b = el('button', 'lv-guest-go', s('guestGo')) as HTMLButtonElement; b.type = 'button';
      b.onclick = () => { if (!confirm(s('guestAsk'))) return; clearDevice(); step = 'byeGuest'; feathers(); render(); };
      g.appendChild(b); panel.appendChild(g);
    }
    if (step === 'form' && !idVal) setTimeout(() => (panel.querySelector('input') as HTMLInputElement | null)?.focus(), 50);
    else if (step === 'form' && idVal && !pwVal) setTimeout(() => pw.focus(), 50);
  }
  // 아래
  const foot = document.querySelector('.lg-foot') as HTMLElement; foot.innerHTML = '';
  const q = `?lang=${lang}${fromGame ? '&from=game' : ''}`;
  if (step === 'bye' || step === 'byeGuest') {
    const h = el('a', 'ab-btn', s('home')) as HTMLAnchorElement; h.href = `./about?lang=${lang}`; foot.appendChild(h);
  } else {
    const back = el('a', 'ab-btn') as HTMLAnchorElement; foot.appendChild(back);
    const note = el('p', 'ab-close-note'); note.hidden = true; foot.appendChild(note);
    wireGameLink(back, A, fromGame, note);
    for (const d of ['terms', 'privacy'] as const) { const a = el('a', '', DOC_TITLE[d][lang]) as HTMLAnchorElement; a.href = `./${d}${q}`; foot.appendChild(a); }
  }
  foot.appendChild(el('p', 'ab-copy', `© ${new Date().getFullYear()} Heaven’s Manual`));
  // 언어
  const nav = document.querySelector('.ab-langs') as HTMLElement; nav.innerHTML = '';
  for (const [id, name] of LANG_NAMES) {
    const b = el('button', id === lang ? 'on' : '', name) as HTMLButtonElement; b.type = 'button'; b.lang = id; b.setAttribute('aria-pressed', String(id === lang));
    b.onclick = () => { if (id === lang) return; lang = id; msg = ''; const u = new URL(location.href); u.searchParams.set('lang', id); history.replaceState(null, '', u); render(); };
    nav.appendChild(b);
  }
}
render();
addEventListener('scroll', () => { document.body.classList.toggle('ab-scrolled', scrollY > 90); }, { passive: true });
