// 272차: 장비 기록 — 더스팅(강화) · 박살 · 내구 문턱 · 수리 · 합련 · 한 시간치 닳음을 서버에 조용히 남긴다.
// 화면에는 아무것도 없다. 문제가 생겼을 때 관리자가 SQL로만 본다 (gear_log 표 · 게임 키로는 읽을 수 없다).
// 로그인한 삶만 남긴다 (손님은 서버에 누구인지가 없다). 계정마다 이 기기에 줄을 세워 두었다가 1분마다 50줄씩 올린다 —
// 서버에 함수가 아직 없거나(DB 적용 전) 끊겼으면 줄을 그대로 두고 나중에 다시 (이 기기에 최대 600줄).
import * as net from './net.ts';

export type GearKind = 'enh' | 'break' | 'low' | 'fix' | 'hap' | 'wear';
export interface GearRow { t: number; k: GearKind; i: string; d?: Record<string, number | string> }

const MAX = 600, BATCH = 50;
const qkey = (u: string) => `heavensmanual.glog.${u}`;
function load(u: string): GearRow[] {
  try { const v = JSON.parse(localStorage.getItem(qkey(u)) ?? '[]'); return Array.isArray(v) ? v.slice(-MAX) : []; } catch { return []; }
}
function keep(u: string, q: GearRow[]) {
  try { if (q.length) localStorage.setItem(qkey(u), JSON.stringify(q)); else localStorage.removeItem(qkey(u)); } catch { /* 저장소가 가득 — 이번 줄은 버린다 */ }
}

/** 한 줄 남긴다 — 로그인하지 않았으면 아무것도 하지 않는다 */
export function glog(k: GearKind, item: string, d?: Record<string, number | string>) {
  const u = net.account()?.username;
  if (!u) return;
  const q = load(u);
  q.push(d ? { t: Date.now(), k, i: item.slice(0, 80), d } : { t: Date.now(), k, i: item.slice(0, 80) });
  if (q.length > MAX) q.splice(0, q.length - MAX);
  keep(u, q);
  if (q.length >= 20) void glogFlush();
}

let busy = false, waitTill = 0;
/** 이 기기에 쌓인 줄을 올린다 (50줄씩) — 실패하면 그대로 두고 기다린다 */
export async function glogFlush(): Promise<'ok' | 'empty' | 'wait' | 'fail'> {
  const u = net.account()?.username;
  if (!u) return 'empty';
  if (busy || Date.now() < waitTill) return 'wait';
  const q = load(u);
  if (!q.length) return 'empty';
  busy = true;
  try {
    const batch = q.slice(0, BATCH);
    const r = await net.pushGearLog(batch);
    if (r === 'ok' || r === 'bad') { // 'bad': 서버가 이 묶음을 받지 않는다 — 다시 보내도 같으니 버린다 (줄이 막히지 않게)
      const now = load(u); // 올리는 사이 새로 붙은 줄은 남긴다
      now.splice(0, Math.min(batch.length, now.length));
      keep(u, now);
      return 'ok';
    }
    waitTill = Date.now() + (r === 'nofn' ? 30 * 60_000 : 5 * 60_000); // DB 적용 전이면 30분 · 그 밖의 실패는 5분 뒤
    return 'fail';
  } finally { busy = false; }
}

/** 시험 · 순찰 봇용: 이 기기에 남은 줄 수 */
export function glogPending(): number { const u = net.account()?.username; return u ? load(u).length : 0; }

// 한 시간치 닳음 — 장비마다 닳은 칸 수와 그 가운데 탭이 숨은 사이 · 자리 비운 동안을 셈하는 사이에 닳은 칸
type Acc = { n: number; h: number; c: number; m: number; d: number };
let acc: Record<string, Acc> = {}, accFrom = 0;
export function wearTick(item: string, hidden: boolean, catching: boolean, now: number, max: number) {
  if (!net.account()) return;
  if (!accFrom) accFrom = Date.now();
  const a = (acc[item] ??= { n: 0, h: 0, c: 0, m: max, d: now });
  a.n++; if (hidden) a.h++; if (catching) a.c++; a.d = now; a.m = max;
  if (Date.now() - accFrom >= 60 * 60_000) wearFlush();
}
/** 모아 둔 닳음을 줄로 바꾼다 (한 시간마다 · 페이지를 떠날 때) */
export function wearFlush() {
  if (!accFrom) return;
  const mins = Math.max(1, Math.round((Date.now() - accFrom) / 60_000));
  for (const [i, a] of Object.entries(acc)) glog('wear', i, { n: a.n, h: a.h, c: a.c, d: a.d, m: a.m, min: mins });
  acc = {}; accFrom = 0;
}

setInterval(() => { void glogFlush(); }, 60_000);
setInterval(() => { if (accFrom && Date.now() - accFrom >= 60 * 60_000) wearFlush(); }, 5 * 60_000);
addEventListener('pagehide', () => wearFlush());
