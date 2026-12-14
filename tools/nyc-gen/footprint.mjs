// 195차: OSM 건물 윤곽(way id)을 변환기(tools/osm-convert/convert.mjs)와 같은 회전 · 칸 크기로 옮겨, 잘라낸 구역의 타일 좌표로 찍는다
// 쓰임: node tools/nyc-gen/footprint.mjs <지도.osm> <way id> <정렬 길 이름> <잘라낸 i0> <잘라낸 j0> [칸 m = 3]
// 예: node tools/nyc-gen/footprint.mjs /tmp/nyc2/madison.osm 264768896 "Park Avenue South" 148 234
import fs from 'node:fs';
const [, , file, wayId, ALIGN, ci0, cj0, tm = '3'] = process.argv;
if (!file || !wayId || !ALIGN) { console.error('쓰임: footprint.mjs <osm> <way id> <정렬 길 이름> <i0> <j0> [칸 m]'); process.exit(1); }
const TILE_M = +tm, I0 = +ci0 || 0, J0 = +cj0 || 0;
const xml = fs.readFileSync(file, 'utf8');
const attrs = (s) => Object.fromEntries([...s.matchAll(/(\w+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
const nodes = new Map();
for (const m of xml.matchAll(/<node\b([^>]*?)\/?>/g)) { const a = attrs(m[1]); nodes.set(a.id, { lat: +a.lat, lon: +a.lon }); }
const ways = [];
for (const m of xml.matchAll(/<way\b([^>]*)>([\s\S]*?)<\/way>/g)) { const a = attrs(m[1]); ways.push({ id: a.id, refs: [...m[2].matchAll(/<nd ref="(\d+)"/g)].map((x) => nodes.get(x[1])).filter(Boolean), tags: Object.fromEntries([...m[2].matchAll(/<tag k="([^"]*)" v="([^"]*)"/g)].map((x) => [x[1], x[2]])) }); }
const B = attrs(xml.match(/<bounds\b([^>]*)\/>/)[1]);
const lat0 = (+B.minlat + +B.maxlat) / 2, lon0 = (+B.minlon + +B.maxlon) / 2, cosLat = Math.cos((lat0 * Math.PI) / 180);
const proj = (lat, lon) => [(lon - lon0) * cosLat * 111320, (lat0 - lat) * 110540];
let C = 0, S = 0;
for (const w of ways) { if (!w.tags.highway || !((w.tags.name || '').includes(ALIGN) || (w.tags['name:en'] || '').includes(ALIGN))) continue;
  for (let k = 0; k + 1 < w.refs.length; k++) { const [ax, ay] = proj(w.refs[k].lat, w.refs[k].lon), [bx, by] = proj(w.refs[k + 1].lat, w.refs[k + 1].lon); const L = Math.hypot(bx - ax, by - ay), th = Math.atan2(by - ay, bx - ax); C += L * Math.cos(2 * th); S += L * Math.sin(2 * th); } }
const theta = C || S ? Math.atan2(S, C) / 2 : 0, ca = Math.cos(-theta), sa = Math.sin(-theta);
const P = (n) => { const [x, y] = proj(n.lat, n.lon); return [x * ca - y * sa, x * sa + y * ca]; };
const corners = [[+B.minlat, +B.minlon], [+B.minlat, +B.maxlon], [+B.maxlat, +B.maxlon], [+B.maxlat, +B.minlon]].map(([la, lo]) => P({ lat: la, lon: lo }));
const minX = Math.min(...corners.map((p) => p[0])), minY = Math.min(...corners.map((p) => p[1]));
const w = ways.find((x) => x.id === wayId);
if (!w) { console.error('그런 way가 없다'); process.exit(1); }
console.log(JSON.stringify(w.refs.map((n) => { const [x, y] = P(n); return [+((x - minX) / TILE_M - I0).toFixed(1), +((y - minY) / TILE_M - J0).toFixed(1)]; })));
