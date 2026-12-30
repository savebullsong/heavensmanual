/**
 * 343차: 이름이 붙은 가게마다 '들어갈 문이 정말 있나'를 본다 — 들어갈 수 없는 곳 · 문 앞 칸이 없는 곳 · 문이 큰길에서 닿지 않는 곳 · 문이 건물의 뒤쪽 면(화면에 안 보이는 쪽)에만 있는 곳.
 *   npx tsx tools/zone-fix/doors343.mts [--kind clothes] [구역…]
 */
import { readFileSync, readdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { decodeZone, buildingFront, tileAt, sealPockets, passDoors, walkable, type Zone, type Building } from '../../apps/web/src/zone.ts';
import { interactive, buildingName } from '../../apps/web/src/names.ts';
import { canEnter, openDoors, streetSeller } from '../../apps/web/src/interior.ts';
import { designateHomes } from '../../apps/web/src/home.ts';
const DIR = resolve(dirname(fileURLToPath(import.meta.url)), '../../apps/web/public/zones');
const args = process.argv.slice(2), ki = args.indexOf('--kind'), kind = ki >= 0 ? args[ki + 1] : null, only = args.filter((a, n) => !a.startsWith('--') && (ki < 0 || n !== ki + 1));
type B = Building & { pois?: { t: string; n?: string }[]; noDoor?: number };
for (const f of readdirSync(DIR).filter((x) => x.endsWith('.json')).sort()) {
  const raw = JSON.parse(readFileSync(`${DIR}/${f}`, 'utf8')); if (!raw.buildings || (only.length && !only.some((o) => String(raw.id).startsWith(o)))) continue;
  const z: Zone = decodeZone(raw); designateHomes(z); sealPockets(z); const opened = openDoors(z, (i, k) => walkable(z, i, k)); passDoors(z);
  const seen = new Uint8Array(z.W * z.H), q: number[] = []; for (let n = 0; n < z.W * z.H; n++) { const t = tileAt(z, n % z.W, (n / z.W) | 0); if ((t === 'road' || t === 'cross') && walkable(z, n % z.W, (n / z.W) | 0)) { seen[n] = 1; q.push(n); } }
  for (let h = 0; h < q.length; h++) { const i = q[h] % z.W, j = (q[h] / z.W) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = i + a, y = j + b, m = y * z.W + x; if (walkable(z, x, y) && !seen[m]) { seen[m] = 1; q.push(m); } } }
  const out: string[] = []; let n = 0;
  z.buildings.forEach((b0, k) => { const b = b0 as B, clothes = streetSeller(b) === 'clothes' || (b.pois ?? []).some((p) => ['clothes', 'fashion', 'boutique', 'tailor', 'shoes', 'bag'].includes(p.t));
    if (kind === 'clothes' ? !clothes : !interactive(b)) return; n++;
    const fr = buildingFront(z, b), why = [!canEnter(b) && '들어갈 수 없음', b.noDoor && 'noDoor', !fr && '문 앞 칸 없음', fr && !seen[fr[1] * z.W + fr[0]] && '큰길에서 닿지 않음', fr && !(fr[0] >= b.i0 + b.w || fr[1] >= b.j0 + b.d) && !b.foot && '문이 뒤쪽 면'].filter(Boolean);
    if (why.length || kind) out.push(`   #${k} ${buildingName(b, 'ko')} [${b.cat}] ${(b.pois ?? []).map((p) => p.t).join(',')} sign=${b.sign ?? '-'} (${b.i0},${b.j0} ${b.w}x${b.d}) 문=${fr ?? '-'} ${why.join(' · ')}`);
  });
  if (out.length) console.log(`${raw.id}: 이름 있는 곳 ${n} · 새로 단 문 ${opened} · 들어갈 수 없는 곳 ${out.length}\n${out.join('\n')}`);
}
