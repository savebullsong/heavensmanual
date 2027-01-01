// 325차 내부 기록 (블랙박스) — 왜 쓰러졌는지 나중에 가릴 수 있게. 저장본(state.bbox)에 남고, 관리자는 전투 로그 아래에서 읽는다.
//   자리를 비운 몸: 서버(rooms/blackbox.ts)가 적어 장부에 실어 보낸다 · 접속 중에 쓰러진 것: 기기가 마지막 마흔 번의 오르내림을 적는다.
import { MONSTERS } from './hell.ts';

export interface BBox {
  v: 1; n: string; t0: number; /** 350차 맡았던 서버 과정 */ sv?: string; how: string; key: string; ch?: number; at?: [number, number];
  in: { hp: number; mhp: number; ev?: number; dp?: number; dr?: number; cr?: number; ah?: number[]; rg?: number[]; hit?: number; wp?: string; /** 남은 화살 · 탄 (쏘는 무기일 때) */ am?: number; fam?: { hp: number; ev?: number; dp?: number; st?: number } };
  miss?: string[]; by?: Record<string, [number, number, number, number]>; s?: number[][]; hit?: [number, string, number, number][]; ev?: [number, string, (number | string)?][];
  end?: { t: number; why: string; hp: number; dmg: number; used: number; fam: number; rg: number; kills: number; by?: string };
  /** 접속 중: 쓰러지기 몇 초 전 · 무엇이 · 얼마나(−깎임 +참) · 남은 체력 */ live?: [number, string, number, number][];
  /** 돌아온 기기의 셈: 시작 체력 · 끝 체력 · 쓴 회복품 · 쓰러졌나 · 기기의 판 */ dev?: { a: number; z: number; used: number; died: 0 | 1; ver: string };
}
const KEEP_FELL = 4, KEEP_BACK = 1;
/** 새 기록을 더한다 — 쓰러진 것 넷 · 무사히 돌아온 것 하나까지 */
export function bboxAdd(l: BBox[] | undefined, add: BBox[]): BBox[] {
  const all = [...(l ?? []), ...add.filter((b) => b && b.v === 1 && typeof b.t0 === 'number')], fell = (b: BBox) => b.how === 'live' || b.end?.why === 'fell';
  const uniq = [...new Map(all.map((b) => [b.n, b])).values()];
  const fam = (b: BBox) => b.how === 'fam'; // 326차: 권속의 것은 따로 셋까지 (내가 쓰러진 기록을 밀어내지 않게)
  return [...uniq.filter(fam).slice(-3), ...uniq.filter((b) => !fam(b)).filter(fell).slice(-KEEP_FELL), ...uniq.filter((b) => !fell(b)).slice(-KEEP_BACK).map((b) => ({ ...b, hit: b.hit?.slice(-8) }))].sort((a, b) => a.t0 - b.t0);
}
const HOW: Record<string, string> = { hide: '화면을 내렸다', drop: '연결이 끊겼다', adopt: '서버가 바뀌며 이어받았다', live: '접속 중', fam: '권속이 쓰러졌다' };
const WHY: Record<string, string> = { fell: '쓰러졌다', back: '무사히 돌아왔다', out: '여덟 시간이 지났다', down: '서버를 내렸다' };
const EV: Record<string, string> = { fam: '권속이 쓰러졌다', sg: '떼가 몰려왔다', lull: '둘레가 고요해졌다', fb: '보스 기술에 닿았다', dry: '회복품이 떨어졌다', ammo: '쏠 것이 떨어져 맨손으로 싸운다 — 쏜 수', old: '회피 값이 오지 않아 지난 값을 썼다', adopt: '새 서버가 이어받았다' };
const who = (k: string) => (k.startsWith('@') ? `사람 ${k.slice(1)}` : MONSTERS[k as keyof typeof MONSTERS]?.name?.ko ?? k);
const clock = (t: number) => (t >= 3600 ? `${Math.floor(t / 3600)}시간 ${Math.floor((t % 3600) / 60)}분` : t >= 60 ? `${Math.floor(t / 60)}분 ${t % 60}초` : `${t}초`);
/** 사람이 읽는 글로 */
export function bboxText(b: BBox): string {
  const L: string[] = [], I = b.in, st = ['순한', '방어', '공격', '미친'];
  L.push(`[${new Date(b.t0).toLocaleString('ko-KR')}] ${b.key} · ${HOW[b.how] ?? b.how}${b.at ? ` · 자리 ${b.at.join(', ')}` : ''}${b.sv ? ` · 서버 ${b.sv}` : ''}`);
  L.push(`알던 것: 체력 ${I.hp}/${I.mhp} · 회피 ${I.ev ?? '모름'} · 피해 감소 ${I.dp !== undefined ? `${Math.round(I.dp * 1000) / 10}%` : '모름'} · 자동 회복 ${I.ah ? `${I.ah[0]}% · 한 번에 ${I.ah[1]} · ${I.ah[2]}개` : '모름 · 꺼짐'} · 자연 회복 ${I.rg ? `1초 ${I.rg[0]}` : '모름'}${I.wp ? ` · ${I.wp}` : ''}${I.am !== undefined ? ` · 쏠 것 ${I.am}` : ''}`);
  if (I.fam) L.push(`권속: 체력 ${I.fam.hp} · 회피 ${I.fam.ev ?? '모름'} · 성향 ${st[I.fam.st ?? 2] ?? '-'}`); else if (b.how !== 'live') L.push('권속: 없음');
  if (b.miss?.length) L.push(`!! 빠진 값: ${b.miss.join(' · ')}`);
  if (b.end) L.push(`끝: ${clock(b.end.t)} 뒤 ${WHY[b.end.why] ?? b.end.why}${b.end.by ? ` (${who(b.end.by)})` : ''} · 남은 체력 ${b.end.hp} · 맞은 합 ${b.end.dmg} · 회복품 ${b.end.used}개(권속 ${b.end.fam}) · 저절로 ${b.end.rg} · 잡은 수 ${b.end.kills}`);
  if (b.dev) L.push(`돌아온 기기의 셈: ${b.dev.a} → ${b.dev.z} · 회복품 ${b.dev.used}개 · ${b.dev.died ? '쓰러짐' : '살아 있음'} · 판 ${b.dev.ver}`);
  if (b.end?.why === 'fell' && b.dev && !b.dev.died && b.dev.z > b.in.mhp * 0.2) L.push('!! 서버는 쓰러졌다고, 기기는 살아 있다고 셈했다');
  const by = Object.entries(b.by ?? {}).sort((x, y) => y[1][2] - x[1][2]);
  if (by.length) L.push('친 것: ' + by.map(([k, e]) => `${who(k)} ${e[0]}번 휘둘러 ${e[1]}번 맞음 · 합 ${e[2]} · 최대 ${e[3]}`).join(' / '));
  if (b.ev?.length) L.push('일: ' + b.ev.map((e) => `${clock(e[0])} ${EV[e[1]] ?? e[1]}${e[2] !== undefined ? ` ${typeof e[2] === 'string' ? who(e[2]) : e[2]}` : ''}`).join(' / '));
  if (b.s?.length) L.push('5분마다 (분: 체력% · 맞은 합 · 약 · 저절로 · 잡음 · 권속%): ' + b.s.map((x) => `${x[0]}: ${x[1]}% ${x[2]} ${x[3]} ${x[4]} ${x[5]} ${x[6]}%`).join(' | '));
  if (b.hit?.length) L.push('마지막에 맞은 것: ' + b.hit.map((h) => `${clock(h[0])} ${who(h[1])} −${h[2]} → ${h[3]}`).join(' / '));
  if (b.live?.length) L.push('쓰러지기 전: ' + b.live.map((h) => `−${h[0]}초 ${h[1]} ${h[2] > 0 ? '+' : '−'}${Math.abs(h[2])} → ${h[3]}`).join(' / '));
  return L.join('\n');
}
