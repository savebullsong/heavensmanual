// 324차 전투 로그의 '쓰러진 기록' — 한 번 쓰러진 것은 한 줄로
import type { Save } from './state.ts';

export type ClogE = NonNullable<Save['clog']>[number];
const NEAR = 90_000, AWAY_MAX = 8.5 * 3600e3;
/**
 * 쓰러진 기록(death)에, 이 기록이 생기기 전의 것을 PK 기록(down) · 지난 기록(records의 'd')에서 때만 가져와 더한다.
 * 자리를 비운 사이 쓰러지면 death는 서버에서 쓰러진 때, 나머지 둘은 돌아와 셈한 때로 적혀 십몇 분 · 몇 시간이 벌어진다 —
 * 예전엔 90초 안의 것만 같은 일로 보아 한 번 쓰러진 것이 두 줄로 보였다. 이제 셈한 때(rt)도 견주고,
 * rt가 없는 예전 줄은 '자리를 비운 사이'의 것마다 그 뒤 첫 기록 하나를 같은 일로 본다.
 */
export function deathRows(l: readonly ClogE[], log: readonly { k: string; at: number; w?: string }[], from: number, floorText: (n: string) => string): ClogE[] {
  const deaths = l.filter((e) => e.k === 'death');
  /** 이미 있는 줄과 같은 일이 아닌 것만 — 한 줄은 하나와만 짝이 된다 */
  const fresh = <T extends { at: number }>(xs: T[], same: (d: ClogE, x: T) => boolean): T[] => {
    const used = new Set<ClogE>(), left: T[] = [];
    for (const x of [...xs].sort((a, b) => a.at - b.at)) {
      const d = deaths.find((e) => !used.has(e) && (Math.abs(e.at - x.at) < NEAR || (e.rt !== undefined && Math.abs(e.rt - x.at) < NEAR)));
      if (d) used.add(d); else left.push(x);
    }
    return left.filter((x) => {
      const d = deaths.filter((e) => !used.has(e) && e.aw && e.rt === undefined && e.at < x.at && x.at - e.at < AWAY_MAX && same(e, x)).sort((a, b) => b.at - a.at)[0];
      if (d) used.add(d);
      return !d;
    });
  };
  for (const e of fresh(l.filter((x) => x.k === 'down'), (d) => !!d.pk)) deaths.push({ at: e.at, k: 'death', why: 'pk', pk: 1, who: e.who });
  const fl = (s?: string) => /\d+/.exec(s ?? '')?.[0];
  for (const r of fresh(log.filter((x) => x.k === 'd' && x.at > from), (d, x) => !x.w || !/^h\d+$/.test(x.w) || !fl(d.at2) || fl(d.at2) === x.w.slice(1)))
    deaths.push({ at: r.at, k: 'death', why: 'old', at2: r.w && /^h\d+$/.test(r.w) ? floorText(r.w.slice(1)) : undefined });
  return deaths.sort((p, q) => q.at - p.at);
}
