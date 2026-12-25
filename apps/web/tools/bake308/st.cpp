// 308차 12층 신전의 석상 굽기: SDF → 2배 밀도 도트 (돌빛 단계 + 디더 + 외곽선). 사용: ./st <번호 0~11 | 12=군주> <out.raw> → 폭 높이 발x 발y 를 찍는다
#include <cstdio>
#include <cstdlib>
#include <cmath>
#include <vector>
#include <algorithm>
#include <cstring>
using namespace std;
typedef double D;
struct V { D x, y, z; };
static V v(D x, D y, D z) { return {x, y, z}; }
static V operator+(V a, V b) { return {a.x + b.x, a.y + b.y, a.z + b.z}; }
static V operator-(V a, V b) { return {a.x - b.x, a.y - b.y, a.z - b.z}; }
static V operator*(V a, D k) { return {a.x * k, a.y * k, a.z * k}; }
static D dot(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static V cross(V a, V b) { return {a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x}; }
static D len(V a) { return sqrt(dot(a, a)); }
static V nrm(V a) { D l = len(a); return l > 1e-9 ? a * (1 / l) : a; }
static D cl(D x, D a, D b) { return x < a ? a : x > b ? b : x; }
static V mixv(V a, V b, D t) { return a * (1 - t) + b * t; }
enum { STONE, DARK, MEMB, METAL, EMB, GOLD, SCALE, BONE };
struct Pr { int t; V a, b, c; D r, r2; int m; int g; D k; V bc; D br; D n, amp; D yaw; };
static vector<Pr> P;
static int G = 0; static D GK = 0;
static void bound(Pr &p) {
  if (p.t == 0) { p.bc = (p.a + p.b) * 0.5; p.br = len(p.b - p.a) * 0.5 + max(p.r, p.r2) * (1 + p.amp) + 1; }
  else if (p.t == 1) { p.bc = p.a; p.br = max(p.b.x, max(p.b.y, p.b.z)) + 1; }
  else if (p.t == 2) { p.bc = p.a; p.br = len(p.b) + p.r + 1; }
  else { p.bc = (p.a + p.b + p.c) * (1 / 3.0); p.br = max(len(p.a - p.bc), max(len(p.b - p.bc), len(p.c - p.bc))) + p.r + 1; }
}
static void add(Pr p) { p.g = G; p.k = GK; bound(p); P.push_back(p); }
static void cone(V a, D ra, V b, D rb, int m = STONE, D n = 0, D amp = 0) { Pr p{}; p.t = 0; p.a = a; p.b = b; p.r = ra; p.r2 = rb; p.m = m; p.n = n; p.amp = amp; add(p); }
static void ell(V c, V r, int m = STONE, D yaw = 0) { Pr p{}; p.t = 1; p.a = c; p.b = r; p.m = m; p.yaw = yaw; add(p); }
static void box(V c, V h, D rd, int m = STONE, D yaw = 0) { Pr p{}; p.t = 2; p.a = c; p.b = h; p.r = rd; p.m = m; p.yaw = yaw; add(p); }
static void tri(V a, V b, V c, D th, int m = MEMB) { Pr p{}; p.t = 3; p.a = a; p.b = b; p.c = c; p.r = th; p.m = m; add(p); }
static void grp(D k) { G++; GK = k; }
static D sdRC(V p, V a, V b, D r1, D r2) { // iq round cone
  V ba = b - a; D l2 = dot(ba, ba), rr = r1 - r2, a2 = l2 - rr * rr, il2 = 1 / max(l2, 1e-9); V pa = p - a; D y = dot(pa, ba), z = y - l2; V q = pa * l2 - ba * y; D x2 = dot(q, q), y2 = y * y * l2, z2 = z * z * l2; D k = (rr > 0 ? 1 : rr < 0 ? -1 : 0) * rr * rr * x2;
  if ((z > 0 ? 1 : -1) * a2 * z2 > k) return sqrt(x2 + z2) * il2 - r2; if ((y > 0 ? 1 : -1) * a2 * y2 < k) return sqrt(x2 + y2) * il2 - r1; return (sqrt(x2 * max(a2, 0.0) * il2) + y * rr) * il2 - r1; }
static D d2(V a) { return dot(a, a); }
static D sg(D x) { return x > 0 ? 1 : x < 0 ? -1 : 0; }
static D sdTri(V p, V a, V b, V c) { V ba = b - a, pa = p - a, cb = c - b, pb = p - b, ac = a - c, pc = p - c, n = cross(ba, ac);
  return sqrt((sg(dot(cross(ba, n), pa)) + sg(dot(cross(cb, n), pb)) + sg(dot(cross(ac, n), pc)) < 2) ? min(min(d2(ba * cl(dot(ba, pa) / d2(ba), 0, 1) - pa), d2(cb * cl(dot(cb, pb) / d2(cb), 0, 1) - pb)), d2(ac * cl(dot(ac, pc) / d2(ac), 0, 1) - pc)) : dot(n, pa) * dot(n, pa) / d2(n)); }
static D prim(const Pr &p, V q) {
  if (p.t == 0) { D d = sdRC(q, p.a, p.b, p.r, p.r2); if (p.amp > 0) { V ax = nrm(p.b - p.a); V u = nrm(fabs(ax.y) > 0.9 ? cross(ax, v(1, 0, 0)) : cross(ax, v(0, 1, 0))), w = cross(ax, u); V o = q - p.a; D th = atan2(dot(o, u), dot(o, w)); D t = cl(dot(o, ax) / len(p.b - p.a), 0, 1); D rr = p.r + (p.r2 - p.r) * t; d -= rr * p.amp * (0.5 + 0.5 * sin(th * p.n + t * 1.7)) * 0.8; d *= 0.75; } return d; }
  if (p.t == 1) { V o = q - p.a; if (p.yaw) { D c = cos(p.yaw), s = sin(p.yaw); o = v(o.x * c - o.z * s, o.y, o.x * s + o.z * c); } V r = p.b; D k0 = len(v(o.x / r.x, o.y / r.y, o.z / r.z)), k1 = len(v(o.x / (r.x * r.x), o.y / (r.y * r.y), o.z / (r.z * r.z))); return k1 < 1e-9 ? -min(r.x, min(r.y, r.z)) : k0 * (k0 - 1) / k1; }
  if (p.t == 2) { V o = q - p.a; if (p.yaw) { D c = cos(p.yaw), s = sin(p.yaw); o = v(o.x * c - o.z * s, o.y, o.x * s + o.z * c); } D x = fabs(o.x) - p.b.x + p.r, y = fabs(o.y) - p.b.y + p.r, z = fabs(o.z) - p.b.z + p.r; return len(v(max(x, 0.0), max(y, 0.0), max(z, 0.0))) + min(max(x, max(y, z)), 0.0) - p.r; }
  return sdTri(q, p.a, p.b, p.c) - p.r;
}
static D hh(D a, D b, D c) { D s = sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return s - floor(s); }
static D noise(V p) { D ix = floor(p.x), iy = floor(p.y), iz = floor(p.z), fx = p.x - ix, fy = p.y - iy, fz = p.z - iz; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); fz = fz * fz * (3 - 2 * fz);
  auto L = [](D a, D b, D t) { return a + (b - a) * t; };
  return L(L(L(hh(ix, iy, iz), hh(ix + 1, iy, iz), fx), L(hh(ix, iy + 1, iz), hh(ix + 1, iy + 1, iz), fx), fy), L(L(hh(ix, iy, iz + 1), hh(ix + 1, iy, iz + 1), fx), L(hh(ix, iy + 1, iz + 1), hh(ix + 1, iy + 1, iz + 1), fx), fy), fz); }
struct H { D d; int m; };
static int NG;
static H mp(V q) {
  D best = 1e9; int bm = 0; D gd = 1e9, gmin = 1e9; int gm = 0, cur = -1; D gk = 0;
  for (size_t i = 0; i < P.size(); i++) { const Pr &p = P[i];
    if (p.g != cur) { if (cur >= 0 && gd < best) { best = gd; bm = gm; } cur = p.g; gd = 1e9; gmin = 1e9; gk = p.k; }
    D bd = len(q - p.bc) - p.br; if (bd > min(best, gd) + gk + 1.5) { continue; }
    D d = bd > 24 ? bd : prim(p, q);
    if (d < gmin) { gmin = d; gm = p.m; }
    if (gk > 0) { D h = cl(0.5 + 0.5 * (gd - d) / gk, 0, 1); gd = gd * (1 - h) + d * h - gk * h * (1 - h); if (gd > 1e8) gd = d; } else gd = min(gd, d);
  }
  if (gd < best) { best = gd; bm = gm; }
  return {best, bm};
}
// ── 부품 ──
static void horn(V a, vector<V> pts, D r0, int m = BONE) { V p = a; D n = pts.size(); for (size_t i = 0; i < pts.size(); i++) { V q = p + pts[i]; cone(p, r0 * (1 - i / n), q, r0 * (1 - (i + 1) / n) + 0.35, m); p = q; } }
static V mir(V a, D s) { return v(a.x * s, a.y, a.z); }
/** 박쥐 날개: 뿌리 → 팔꿈치 → 손목(발톱) → 손가락 끝들 · 막은 오목하게 */
static void wing(D s, V root, V elbow, V wrist, vector<V> tips, D th = 1.0, int memb = MEMB, D bone = 2.6, bool claw = true) {
  root = mir(root, s); elbow = mir(elbow, s); wrist = mir(wrist, s); for (auto &t : tips) t = mir(t, s);
  grp(0); cone(root, bone * 1.25, elbow, bone, DARK); cone(elbow, bone, wrist, bone * 0.85, DARK); ell(elbow, v(bone * 1.3, bone * 1.3, bone * 1.3), DARK); ell(wrist, v(bone * 1.2, bone * 1.2, bone * 1.2), DARK);
  if (claw) horn(wrist, {v(s * 2, 6, 1), v(s * -1, 6, 2)}, bone * 0.9);
  for (auto &t : tips) { V m = mixv(wrist, t, 0.5) + v(0, 2.5, -1); V zf = v(0, 0, 1.4); cone(wrist + zf, bone * 0.66, m + zf, bone * 0.55, STONE); cone(m + zf, bone * 0.55, t + zf * 0.5, 0.6, STONE); }
  grp(0); V prev = tips[0];
  for (size_t i = 1; i < tips.size(); i++) { V c = mixv(mixv(prev, tips[i], 0.5), wrist, 0.26); tri(wrist, prev, c, th, memb); tri(wrist, c, tips[i], th, memb); prev = tips[i]; }
  V c = mixv(mixv(prev, root, 0.5), elbow, 0.2); tri(wrist, prev, c, th, memb); tri(wrist, c, elbow, th, memb); tri(elbow, c, root, th, memb);
}
static D PY; // 받침 윗면
static void pedestal(D r, D h, bool big = false) {
  grp(0); D q = M_PI / 4;
  box(v(0, h * 0.10, 0), v(r + 3, h * 0.10, r + 3), 2.2, STONE, q); box(v(0, h * 0.5, 0), v(r, h * 0.36, r), 2, DARK, q); box(v(0, h * 0.90, 0), v(r + 2.6, h * 0.10, r + 2.6), 2, STONE, q);
  for (int a = 0; a < 4; a++) { D t = q + a * M_PI / 2; V f = v(sin(t), 0, cos(t)), s = v(cos(t), 0, -sin(t)); for (D o : {-0.62, 0.62}) cone(f * (r + 0.2) + s * (r * o) + v(0, h * 0.2, 0), 1.7, f * (r + 0.2) + s * (r * o) + v(0, h * 0.8, 0), 1.7, STONE);
    // 붉은 문장: 마름모 넷 (특정한 표식이 아닌 별 모양 금)
    for (int k = 0; k < 4; k++) { D u = k * M_PI / 2 + M_PI / 4; V c = f * (r + 0.6) + v(0, h * 0.5, 0); V e = c + s * (cos(u) * 4.6) + v(0, sin(u) * 4.6, 0); cone(c + (e - c) * 0.25, 1.0, e, 0.5, EMB); } }
  PY = h;
}
static void eyes(V c, D dx, D r) { grp(0); for (D s : {-1.0, 1.0}) cone(c + v(s * dx * 1.45, r * 0.62, -0.7), r * 0.40, c + v(s * dx * 0.55, -r * 0.42, 0.4), r * 0.62, EMB); }
/** 악마 머리: 두개골 · 눈두덩 · 주둥이 · 턱 · 송곳니 */
static void skull(V c, D s, D muzzle = 0.6, D jaw = 0.5, int m = STONE) {
  s *= 1.22; c = c + v(0, 2.2, 1.5);
  grp(1.6 * s); ell(c, v(6.2 * s, 6.8 * s, 6.6 * s), m); ell(c + v(0, -3 * s, 4 * s), v(4 * s, 3.2 * s, (3.4 + muzzle * 5) * s), m); cone(c + v(-4.6 * s, 1.8 * s, 5.2 * s), 1.7 * s, c + v(0, 0.4 * s, 7 * s), 1.5 * s, m); cone(c + v(4.6 * s, 1.8 * s, 5.2 * s), 1.7 * s, c + v(0, 0.4 * s, 7 * s), 1.5 * s, m);
  cone(c + v(-3.6 * s, -4.6 * s, 1 * s), 2 * s, c + v(0, (-7.4 - jaw * 2) * s, (5 + muzzle * 4) * s), 1.7 * s, m); cone(c + v(3.6 * s, -4.6 * s, 1 * s), 2 * s, c + v(0, (-7.4 - jaw * 2) * s, (5 + muzzle * 4) * s), 1.7 * s, m);
  grp(0); for (int k = -2; k <= 2; k++) if (k) cone(c + v(k * 1.5 * s, -4.6 * s, (6.4 + muzzle * 4.6 - abs(k)) * s), 0.8 * s, c + v(k * 1.5 * s, (-7 - (abs(k) == 2 ? 1.4 : 0)) * s, (7 + muzzle * 4.6 - abs(k)) * s), 0.25, BONE);
  eyes(c + v(0, 0.1 * s, 6.5 * s), 2.8 * s, 1.75 * s);
}
struct Body { D sh, hip, w; V ls, rs; };
/** 갑옷 몸통: 다리 갑주 · 치마 갑판 · 흉갑 · 어깨 */
static Body torso(D y, D H, D w, D lean = 0, bool robe = false, D skirtR = 13) {
  D hip = y + H * 0.46, ch = y + H * 0.72, sh = y + H * 0.84;
  if (robe) { grp(2.5); cone(v(0, y + 1, 0), skirtR + 3, v(0, hip, lean * 0.4), w * 0.62, STONE, 11, 0.16); }
  else { for (D s : {-1.0, 1.0}) { grp(1.6); cone(v(s * w * 0.34, hip, 0), 6.2, v(s * w * 0.44, y + H * 0.24, 3), 4.6, STONE); cone(v(s * w * 0.44, y + H * 0.24, 3), 4.8, v(s * w * 0.46, y + 3, 0), 3.8, STONE); ell(v(s * w * 0.46, y + 2, 4), v(4.6, 3, 7.4), STONE); grp(0); ell(v(s * w * 0.44, y + H * 0.25, 5.4), v(4.4, 5.2, 3.4), METAL); cone(v(s * w * 0.44, y + H * 0.27, 8), 1.7, v(s * w * 0.47, y + H * 0.33, 11.5), 0.4, METAL); for (int k = 0; k < 3; k++) horn(v(s * w * 0.46 + (k - 1) * 2.4, y + 1.6, 9.6), {v(0, -1, 3)}, 1.1); }
    grp(0); for (int k = 0; k < 4; k++) for (D s : {-1.0, 1.0}) { D yy = hip - 1 - k * 4.4; ell(v(s * (w * 0.44 + k * 0.8), yy, 1.5), v(5.4, 3.6, 7.2 + k * 0.3), METAL, s * 0.25); }
    tri(v(-5, hip, 7.5), v(5, hip, 7.5), v(0, y + H * 0.10, 9.5), 1.0, DARK); tri(v(-6, hip, -6), v(6, hip, -6), v(-9, y + 3, -10), 1.0, DARK); tri(v(6, hip, -6), v(-9, y + 3, -10), v(9, y + 3, -10), 1.0, DARK); }
  grp(3); ell(v(0, hip + 2, lean * 0.4), v(w * 0.62, 6.4, 7), DARK); cone(v(0, hip + 3, lean * 0.5), w * 0.50, v(0, ch, lean), w * 0.66, STONE); ell(v(-w * 0.32, ch + 1, lean + 4.4), v(w * 0.40, 6.4, 5), METAL); ell(v(w * 0.32, ch + 1, lean + 4.4), v(w * 0.40, 6.4, 5), METAL); ell(v(0, sh - 1, lean), v(w * 0.92, 5.4, 6.6), STONE);
  grp(0); for (int k = 0; k < 3; k++) for (D s : {-1.0, 1.0}) cone(v(s * 1.2, ch - 7 - k * 3.6, lean * 0.7 + w * 0.52 + 0.8), 1.4, v(s * w * 0.46, ch - 5.6 - k * 3.6, lean * 0.6 + 3), 1.2, METAL);
  cone(v(-w * 0.6, hip + 5.5, 4), 1.6, v(0, hip + 4.4, 8), 1.8, GOLD); cone(v(w * 0.6, hip + 5.5, 4), 1.6, v(0, hip + 4.4, 8), 1.8, GOLD); ell(v(0, hip + 4.2, 8.6), v(3.2, 3.2, 2), GOLD); ell(v(0, hip + 4.2, 10.4), v(1.3, 1.6, 1), EMB);
  Body b; b.sh = sh; b.hip = hip; b.w = w; b.ls = v(-w * 1.02, sh - 1, lean); b.rs = v(w * 1.02, sh - 1, lean);
  return b;
}
static void pauldron(V c, D s, D r, int spikes = 3) { grp(0); for (int k = 0; k < 3; k++) ell(c + v(s * k * 1.7, 2.6 - k * 3, 0), v(r - k * 0.6, r * 0.56, r * 0.98), METAL, s * 0.2); for (int k = 0; k < spikes; k++) { D a = (k - (spikes - 1) / 2.0) * 0.8; horn(c + v(s * 2, r * 0.5, sin(a) * r * 0.7), {v(s * 3.2, 5, sin(a) * 2), v(s * 1.2, 5, sin(a))}, 1.9); } }
static void arm(V sh, V el, V ha, D r = 4, bool claws = true) { grp(1.4); cone(sh, r, el, r * 0.82, STONE); cone(el, r * 0.86, ha, r * 0.74, STONE); ell(ha, v(r * 0.95, r * 0.95, r * 0.95), STONE); grp(0); cone(mixv(el, ha, 0.15), r * 1.12, mixv(el, ha, 0.7), r * 0.95, METAL); cone(el, 1.7, el + nrm(el - ha) * 6 + v(0, 1, -2), 0.3, METAL); if (claws) for (int k = -1; k <= 1; k++) { V d = nrm(ha - el); cone(ha + v(k * 1.8, 0, 1) + d * 2, 1.1, ha + v(k * 2.4, -1, 2) + d * 6, 0.25, BONE); } }
static void sword(V hilt, V tip, D w = 2.4, int m = METAL) { grp(0); V d = nrm(tip - hilt); V side = nrm(cross(d, v(0, 0, 1))); if (len(cross(d, v(0, 0, 1))) < 0.1) side = v(1, 0, 0); V m1 = mixv(hilt, tip, 0.86); tri(hilt + side * w, hilt - side * w, m1 + side * (w * 0.8), 0.7, m); tri(hilt - side * w, m1 + side * (w * 0.8), m1 - side * (w * 0.8), 0.7, m); tri(m1 + side * (w * 0.8), m1 - side * (w * 0.8), tip, 0.7, m); cone(hilt, 0.9, m1, 0.6, BONE); cone(hilt + side * (w * 2.6), 1.3, hilt - side * (w * 2.6), 1.3, GOLD); cone(hilt, 1.3, hilt - d * 9, 1.2, DARK); ell(hilt - d * 10.5, v(2.1, 2.1, 2.1), GOLD); }
static void tail(vector<V> p, D r0, D r1, int m = STONE) { grp(1.2); D n = p.size() - 1; for (size_t i = 0; i + 1 < p.size(); i++) cone(p[i], r0 + (r1 - r0) * i / n, p[i + 1], r0 + (r1 - r0) * (i + 1) / n, m); }

static void build(int id) {
  if (id < 12) pedestal(21, 24);
  D y = PY;
  switch (id) {
    case 0: { // 1 모잔 '두 번째 의자': 왕관 같은 뿔 일곱 · 두 겹 날개 · 등 뒤에 솟은 빈 의자 등받이 · 홀
      Body b = torso(y, 88, 14); grp(0); box(v(0, b.sh + 2, -12), v(13, 34, 2), 1.2, DARK); for (D s : {-1.0, 1.0}) { cone(v(s * 13, y + 6, -12), 2, v(s * 13, b.sh + 40, -12), 1.6, GOLD); horn(v(s * 13, b.sh + 40, -12), {v(s * 3, 7, 0), v(s * -2, 7, 0)}, 2.2); }
      for (D s : {-1.0, 1.0}) wing(s, v(8, b.sh - 4, -8), v(30, b.sh + 24, -14), v(44, b.sh + 40, -12), {v(66, b.sh + 14, -10), v(62, b.sh - 14, -8), v(50, b.sh - 38, -6), v(30, b.sh - 46, -8)});
      pauldron(b.ls, -1, 8.4); pauldron(b.rs, 1, 8.4); arm(b.ls, v(-21, b.sh - 17, 6), v(-15, b.sh - 28, 15)); arm(b.rs, v(23, b.sh - 16, 5), v(20, b.sh - 26, 16));
      V h = v(0, b.sh + 13, 3); skull(h, 1.15, 0.4, 0.5); grp(0); for (int k = -3; k <= 3; k++) horn(h + v(k * 1.9, 5.5 - abs(k) * 0.7, 0), {v(k * 1.5, 7, -1), v(k * 0.9, 8 - abs(k), 0), v(-k * 0.5, 7 - abs(k), 1)}, 2.1);
      grp(0); cone(v(20, y + 2, 17), 1.5, v(20, b.sh + 8, 17), 1.5, GOLD); ell(v(20, b.sh + 12, 17), v(5, 5, 5), DARK); ell(v(20, b.sh + 12, 21), v(2.4, 2.4, 2.4), EMB); for (int k = 0; k < 5; k++) { D a = k * 1.2566; horn(v(20 + sin(a) * 4, b.sh + 15, 17 + cos(a) * 4), {v(sin(a) * 3, 5, cos(a) * 3)}, 1.4); }
      break; }
    case 1: { // 2 타문 '안빗장': 등이 굽은 문지기 — 몸보다 큰 문짝 방패 · 빗장 · 짧고 두꺼운 날개 · 숫양 뿔
      Body b = torso(y, 80, 17, 3); for (D s : {-1.0, 1.0}) wing(s, v(10, b.sh - 2, -9), v(34, b.sh + 14, -16), v(42, b.sh + 28, -14), {v(60, b.sh + 2, -12), v(56, b.sh - 22, -10), v(40, b.sh - 40, -9)}, 1.2, MEMB, 3.2);
      pauldron(b.ls, -1, 10, 4); pauldron(b.rs, 1, 10, 4); V h = v(0, b.sh + 8, 8); skull(h, 1.2, 0.9, 0.8); grp(0);
      for (D s : {-1.0, 1.0}) horn(h + v(s * 5, 4, -1), {v(s * 7, 4, -3), v(s * 5, -5, -1), v(s * 0, -7, 4), v(s * -4, -2, 5), v(s * -2, 4, 3)}, 4);
      arm(b.ls, v(-25, b.sh - 17, 8), v(-17, b.sh - 30, 19), 5.2); arm(b.rs, v(25, b.sh - 18, 8), v(20, b.sh - 26, 19), 5.2);
      grp(0); D dy = y + 30; box(v(-12, dy, 21), v(14, 31, 2.4), 1.6, METAL, 0.35); for (int k = -1; k <= 1; k++) box(v(-12, dy + k * 19, 23), v(14.6, 2.2, 2.2), 0.8, GOLD, 0.35); for (int k = 0; k < 8; k++) ell(v(-22 + (k % 4) * 6.6, dy + (k < 4 ? 9.5 : -9.5), 25.4 - (k % 4) * 2.2 + 1), v(1.3, 1.3, 1.3), DARK); ell(v(-10.5, dy, 24.6), v(2.4, 4, 1.6), EMB);
      cone(v(22, y + 4, 20), 2.6, v(20, b.sh + 26, 18), 2.6, DARK); box(v(20, b.sh + 28, 18), v(8, 4, 3), 1, METAL); // 빗장
      break; }
    case 2: { // 3 온사 '빈 그릇': 길고 마른 여인형 · 팔 넷 · 가슴 앞의 큰 빈 그릇 · 나방 날개 네 장 · 사슴 뿔
      Body b = torso(y, 94, 10.5, 0, true, 14); for (D s : {-1.0, 1.0}) { wing(s, v(6, b.sh - 3, -7), v(26, b.sh + 28, -12), v(34, b.sh + 46, -11), {v(58, b.sh + 34, -9), v(62, b.sh + 8, -8), v(46, b.sh - 14, -8)}, 0.9); wing(s, v(6, b.sh - 16, -7), v(24, b.sh - 18, -12), v(38, b.sh - 14, -11), {v(56, b.sh - 24, -8), v(50, b.sh - 48, -7), v(32, b.sh - 58, -7)}, 0.9, MEMB, 2, false); }
      for (D s : {-1.0, 1.0}) { grp(1); ell(v(s * 11, b.sh - 1, 0), v(5.4, 4.6, 5.4), METAL); }
      arm(b.ls, v(-19, b.sh - 14, 8), v(-10, b.sh - 22, 19), 3); arm(b.rs, v(19, b.sh - 14, 8), v(10, b.sh - 22, 19), 3); arm(v(-9, b.sh - 10, 0), v(-26, b.sh - 2, 6), v(-31, b.sh + 14, 12), 2.7); arm(v(9, b.sh - 10, 0), v(26, b.sh - 2, 6), v(31, b.sh + 14, 12), 2.7);
      grp(0); { V c = v(0, b.sh - 22, 21); for (int k = 0; k < 14; k++) { D a = k * M_PI / 7, a2 = (k + 1) * M_PI / 7; cone(c + v(cos(a) * 11, 3, sin(a) * 8), 1.4, c + v(cos(a2) * 11, 3, sin(a2) * 8), 1.4, GOLD); tri(c + v(cos(a) * 11, 3, sin(a) * 8), c + v(cos(a2) * 11, 3, sin(a2) * 8), c + v(0, -5, 0), 1.0, DARK); } }
      V h = v(0, b.sh + 13, 2); skull(h, 0.95, 0.1, 0.1); grp(1.5); for (int k = -3; k <= 3; k++) cone(h + v(k * 1.7, 2, -5), 2, v(k * 4.4, b.sh - 26 + abs(k) * 5, -9), 1, DARK); grp(0);
      for (D s : {-1.0, 1.0}) { horn(h + v(s * 3.4, 5, 0), {v(s * 4, 9, -1), v(s * 5, 8, 0), v(s * 1, 9, 1)}, 2); horn(h + v(s * 7.4, 14, -1), {v(s * 7, 3, 2), v(s * 3, 5, 0)}, 1.4); horn(h + v(s * 11, 20, 0), {v(s * -4, 5, 3), v(0, 5, 0)}, 1.2); }
      break; }
    case 3: { // 4 이브락 '외투장이': 땅에 끌리는 거대한 외투가 곧 날개 · 굽은 등 · 사람 키만 한 바늘과 실
      Body b = torso(y, 82, 12, 4, true, 18); for (D s : {-1.0, 1.0}) { wing(s, v(8, b.sh, -7), v(28, b.sh + 20, -13), v(40, b.sh + 27, -10), {v(50, b.sh - 6, -2), v(46, b.sh - 34, 4), v(36, y + 5, 8), v(20, y + 3, -2)}, 1.3, DARK, 2.6); }
      grp(2); ell(v(0, b.sh + 1, -5), v(13, 9, 9), DARK); for (int k = 0; k < 7; k++) cone(v(-13 + k * 4.4, b.sh + 4, 6), 2.6, v(-15 + k * 5, b.sh - 4, 8), 1.6, BONE); // 털 깃
      V h = v(0, b.sh + 9, 9); skull(h, 1.05, 1.1, 0.4); grp(0); for (D s : {-1.0, 1.0}) { horn(h + v(s * 4, 5, -2), {v(s * 3, 5, -6), v(s * 3, 2, -8), v(s * 4, 5, -4), v(s * 2, 7, 1)}, 2.8); }
      arm(b.ls, v(-21, b.sh - 16, 9), v(-13, b.sh - 26, 20), 3.6); arm(b.rs, v(22, b.sh - 13, 9), v(21, b.sh - 20, 21), 3.6);
      grp(0); cone(v(23, y + 3, 22), 0.6, v(20, b.sh + 30, 20), 1.8, METAL); { V c = v(19.8, b.sh + 34, 20); for (int k = 0; k < 10; k++) { D a = k * 0.6283, a2 = a + 0.6283; cone(c + v(cos(a) * 2.6, sin(a) * 5, 0), 1, c + v(cos(a2) * 2.6, sin(a2) * 5, 0), 1, METAL); } }
      { V p = v(19.8, b.sh + 32, 20); for (int k = 1; k <= 14; k++) { V q = v(20 - k * 2.5, b.sh + 32 - k * 4.0 + sin(k * 0.9) * 3, 21 + sin(k * 0.7) * 2); cone(p, 0.7, q, 0.7, EMB); p = q; } }
      break; }
    case 4: { // 5 셰른 '빗금': 얼굴과 가슴에 눈 여섯 · 깃촉 창 · 넓게 편 책장 같은 날개 · 뒤로 뻗은 뿔 넷
      Body b = torso(y, 90, 12); for (D s : {-1.0, 1.0}) { wing(s, v(7, b.sh - 3, -8), v(24, b.sh + 30, -12), v(28, b.sh + 50, -11), {v(46, b.sh + 52, -9), v(60, b.sh + 34, -8), v(62, b.sh + 8, -8), v(54, b.sh - 16, -7), v(36, b.sh - 34, -8)}, 0.9, MEMB, 2.2); }
      pauldron(b.ls, -1, 7.4, 2); pauldron(b.rs, 1, 7.4, 2); arm(b.ls, v(-22, b.sh - 14, 7), v(-20, b.sh - 4, 19), 3.5); arm(b.rs, v(22, b.sh - 16, 6), v(18, b.sh - 28, 16), 3.5);
      V h = v(0, b.sh + 13, 3); skull(h, 1.05, 0.2, 0.9); eyes(h + v(0, 4.4, 5), 1.7, 1.0); eyes(h + v(0, -1.6, 6.4), 4.6, 0.9); grp(0); for (D s : {-1.0, 1.0}) { horn(h + v(s * 3, 5.4, 0), {v(s * 2, 7, -4), v(s * 2, 6, -6), v(s * 1, 8, -2)}, 2.4); horn(h + v(s * 5.4, 1, -1), {v(s * 6, 3, -3), v(s * 5, 5, -2), v(s * 0, 7, 0)}, 2.2); }
      eyes(v(0, b.sh - 13, 11.4), 5, 1.7);
      grp(0); cone(v(-22, y + 3, 21), 1.2, v(-19, b.sh + 26, 19), 1.4, BONE); for (int k = 0; k < 9; k++) { D t = k / 8.0; V p = v(-19 - t * 0, b.sh + 4 + t * 34, 19); D w = 7 * sin(M_PI * (0.18 + t * 0.78)); tri(p, p + v(-w, -5, 0), p + v(0, 5, 0), 0.8, STONE); tri(p, p + v(w * 0.7, -5, 0), p + v(0, 5, 0), 0.8, STONE); } cone(v(-22, y + 3, 21), 1.6, v(-22.4, y - 1, 21), 0.3, EMB);
      grp(0); box(v(17, b.sh - 28, 19), v(6.4, 8, 2), 0.8, DARK, -0.4); box(v(17, b.sh - 28, 20), v(5.4, 7, 2), 0.6, BONE, -0.4);
      break; }
    case 5: { // 6 두매 '막잔': 술통 배의 거한 · 엄니 · 두 손의 거대한 잔 · 작은 날개 넷 · 황소 뿔
      Body b = torso(y, 78, 18, 2); grp(4); ell(v(0, b.hip + 11, 6), v(19, 17, 17), STONE); grp(0); for (int k = -1; k <= 1; k++) for (int q = 0; q < 12; q++) { D a = -1.5 + q * 0.27, a2 = a + 0.27, r = 18.6 - abs(k) * 1.3; cone(v(sin(a) * r, b.hip + 11 + k * 9, 6 + cos(a) * (r - 1.6)), 1.3, v(sin(a2) * r, b.hip + 11 + k * 9, 6 + cos(a2) * (r - 1.6)), 1.3, GOLD); }
      for (D s : {-1.0, 1.0}) { wing(s, v(12, b.sh, -9), v(32, b.sh + 22, -14), v(38, b.sh + 36, -13), {v(58, b.sh + 22, -11), v(56, b.sh - 2, -10), v(40, b.sh - 16, -10)}, 1.2, MEMB, 3); wing(s, v(12, b.sh - 16, -10), v(32, b.sh - 14, -15), v(42, b.sh - 8, -14), {v(56, b.sh - 20, -12), v(48, b.sh - 40, -10)}, 1.1, MEMB, 2.4, false); }
      pauldron(b.ls, -1, 9.4, 2); pauldron(b.rs, 1, 9.4, 2); V h = v(0, b.sh + 9, 7); skull(h, 1.35, 0.6, 1.2); grp(0); for (D s : {-1.0, 1.0}) { horn(h + v(s * 6, 5, -1), {v(s * 10, 1, 0), v(s * 7, 6, 2), v(s * 0, 9, 2)}, 3.8); horn(h + v(s * 4.4, -8, 9), {v(s * 2, 5, 3), v(s * 0, 6, 0)}, 1.9); }
      arm(b.ls, v(-29, b.sh - 14, 8), v(-24, b.sh - 4, 21), 5.4, false); arm(b.rs, v(28, b.sh - 18, 8), v(15, b.sh - 26, 25), 5.4);
      grp(0); { V c = v(-24, b.sh + 6, 23); cone(c + v(0, -13, 0), 5.2, c + v(0, -12, 0), 5.2, GOLD); cone(c + v(0, -12, 0), 1.7, c + v(0, -3, 0), 1.7, GOLD); cone(c + v(0, -1, 0), 5, c + v(0, 11, 0), 8.6, METAL); for (int k = 0; k < 10; k++) { D a = k * 0.6283; ell(c + v(cos(a) * 8.4, 13, sin(a) * 8.4), v(1.9, 1.9, 1.9), GOLD); } ell(c + v(0, 14.6, 0), v(7, 2.4, 7), EMB); for (int k = 0; k < 3; k++) cone(c + v(4 + k * 2, 13, 7), 1.1, c + v(5 + k * 2, 2 - k * 5, 9), 0.5, EMB); }
      break; }
    case 6: { // 7 바스카 '붉은 실밥': 거미 다리 여섯이 날개 뼈가 된 몸 · 온몸의 붉은 바늘땀 · 큰 가위와 갈고리 바늘
      Body b = torso(y, 90, 11.5); for (D s : {-1.0, 1.0}) { grp(0); for (int k = 0; k < 3; k++) { V r = v(s * 6, b.sh - 4 - k * 6, -7), e = v(s * (30 + k * 6), b.sh + 34 - k * 20, -13), t = v(s * (58 - k * 2), b.sh + 4 - k * 26, 0); cone(r, 2.6, e, 1.9, DARK); cone(e, 2.1, t, 0.5, BONE); ell(e, v(2.8, 2.8, 2.8), DARK); } for (int k = 0; k < 2; k++) { V r = v(s * 6, b.sh - 4 - k * 6, -7), e = v(s * (30 + k * 6), b.sh + 34 - k * 20, -13), e2 = v(s * (36 + k * 6), b.sh + 14 - k * 20, -13), t = v(s * (58 - k * 2), b.sh + 4 - k * 26, 0); tri(r, e, e2, 0.9, MEMB); tri(e, e2, mixv(e, t, 0.62), 0.9, MEMB); } }
      pauldron(b.ls, -1, 7, 2); pauldron(b.rs, 1, 7, 2); V h = v(0, b.sh + 12, 3); skull(h, 1.0, 0.3, 0.7); grp(0); for (D s : {-1.0, 1.0}) { horn(h + v(s * 3.6, 5.4, 0), {v(s * 6, 5, 0), v(s * 1, 8, 0), v(s * -5, 6, 1)}, 2.8); }
      arm(b.ls, v(-22, b.sh - 15, 6), v(-20, b.sh - 26, 17), 3.4); arm(b.rs, v(21, b.sh - 12, 7), v(22, b.sh, 18), 3.4);
      sword(v(-19, b.sh - 28, 19), v(-31, y + 4, 21), 2.2); sword(v(-21, b.sh - 28, 18), v(-13, y + 4, 23), 2.2); // 가위
      grp(0); { V p = v(22, b.sh - 14, 20); for (int k = 0; k < 12; k++) { D a = -1.2 + k * 0.33; V q = v(14 + cos(a) * 14, b.sh + 14 + sin(a) * 18, 20); if (k) cone(p, 1.5, q, 1.4, METAL); p = q; } }
      grp(0); auto st = [&](V a, V c, int n) { for (int k = 0; k <= n; k++) { V p = mixv(a, c, k / (D)n); V d = nrm(c - a), s = nrm(cross(d, v(0, 0, 1))); cone(p + s * 2.6, 0.7, p - s * 2.6, 0.7, EMB); } cone(a, 0.6, c, 0.6, EMB); }; st(v(-6, b.sh - 4, 9.6), v(5, b.hip + 8, 9.4), 6); st(v(-5.4, y + 34, 8.2), v(-5.4, y + 14, 8.4), 4); st(v(h.x - 5, h.y + 5, 7.4), v(h.x - 1, h.y - 2, 9.8), 3);
      break; }
    case 7: { // 8 누멋 '귀퉁이': 웅크린 괴수상(가고일) · 날개 네 장을 접어 세움 · 네 발 · 긴 꼬리 · 컴퍼스
      grp(3.5); ell(v(0, y + 30, -4), v(15, 17, 17), STONE); ell(v(0, y + 46, 5), v(14, 12, 12), STONE); for (D s : {-1.0, 1.0}) { cone(v(s * 13, y + 44, 6), 5.6, v(s * 18, y + 24, 15), 4.6, STONE); cone(v(s * 18, y + 24, 15), 4.8, v(s * 15, y + 4, 19), 4, STONE); ell(v(s * 15, y + 3, 21), v(5.4, 3.2, 6.6), STONE); cone(v(s * 13, y + 26, -6), 8.4, v(s * 20, y + 16, 5), 5.4, STONE); cone(v(s * 20, y + 16, 5), 5, v(s * 19, y + 3, 1), 4.4, STONE); ell(v(s * 19, y + 3, 5), v(5, 3, 6), STONE); }
      grp(0); for (D s : {-1.0, 1.0}) for (int k = -1; k <= 1; k++) { horn(v(s * 15 + k * 3, y + 3, 26), {v(0, -2, 5)}, 1.6); horn(v(s * 19 + k * 2.6, y + 3, 10), {v(0, -2, 4)}, 1.4); }
      grp(0); for (int k = 0; k < 7; k++) horn(v(0, y + 56 - k * 6, -8 - k * 2.2), {v(0, 6, -4), v(0, 2, -4)}, 2.2);
      for (D s : {-1.0, 1.0}) { wing(s, v(9, y + 48, -6), v(24, y + 82, -12), v(22, y + 106, -10), {v(38, y + 112, -8), v(54, y + 92, -8), v(58, y + 64, -8), v(46, y + 42, -8)}, 1.1); wing(s, v(10, y + 36, -8), v(34, y + 44, -14), v(46, y + 52, -13), {v(62, y + 38, -10), v(56, y + 18, -8), v(38, y + 8, -8)}, 1.0, MEMB, 2.2, false); }
      V h = v(0, y + 55, 19); skull(h, 1.3, 1.9, 1.3); grp(0); for (int k = -1; k <= 1; k++) horn(v(k * 5, y + 68, 14), {v(k * 2, 5, 2), v(k, 5, 1)}, 2); grp(0); for (D s : {-1.0, 1.0}) { horn(h + v(s * 6, 3, -3), {v(s * 7, 5, -4), v(s * 5, 7, -2), v(s * -1, 8, 3)}, 3); horn(h + v(s * 7, -1, -2), {v(s * 9, 2, -4), v(s * 5, 4, -2)}, 2.6, DARK); horn(h + v(s * 2, 7, 1), {v(s * 1, 6, 1), v(0, 5, 2)}, 1.7); }
      tail({v(6, y + 14, -16), v(22, y + 8, -14), v(30, y + 6, 0), v(28, y + 5, 14), v(20, y + 4, 24), v(8, y + 5, 30)}, 5, 1.6); grp(0); tri(v(8, y + 5, 30), v(0, y + 10, 34), v(-2, y + 2, 33), 1.2, DARK);
      break; }
    case 8: { // 9 헤슬 '빈 칼집': 여윈 검사 — 교차한 칼 두 자루 · 허리의 빈 칼집 여럿 · 칼날 깃의 날개 · 외뿔
      Body b = torso(y, 92, 12); for (D s : {-1.0, 1.0}) { grp(0); V r = v(s * 7, b.sh - 3, -8), e = v(s * 26, b.sh + 26, -13), w = v(s * 40, b.sh + 42, -12); cone(r, 3, e, 2.6, DARK); cone(e, 2.6, w, 2, DARK); for (int k = 0; k < 9; k++) { D t = k / 8.0; V a = t < 0.5 ? mixv(w, e, t * 2) : mixv(e, r, (t - 0.5) * 2); V tp = v(s * (72 - t * 48), b.sh + 22 - t * 66, -8 + t * 2); V d = nrm(tp - a), sd = nrm(cross(d, v(0, 0, 1))); tri(a + sd * 3, a - sd * 3, tp, 0.8, METAL); cone(a, 0.9, tp, 0.4, BONE); } }
      pauldron(b.ls, -1, 7.6, 3); pauldron(b.rs, 1, 7.6, 3); V h = v(0, b.sh + 13, 3); grp(1.2); ell(h, v(6.4, 7.6, 7), METAL); cone(h + v(0, -1, 5), 3.4, h + v(0, -9, 7), 1.4, METAL); grp(0); cone(h + v(0, 9, 3), 1.2, h + v(0, -6, 9), 0.9, GOLD); eyes(h + v(0, 0.6, 7), 2.9, 1.5); horn(h + v(0, 6, 3), {v(0, 8, 4), v(0, 9, 0), v(0, 10, -5)}, 3); for (D s : {-1.0, 1.0}) horn(h + v(s * 5, 4, -1), {v(s * 5, 5, -5), v(s * 3, 6, -5)}, 2.2);
      arm(b.ls, v(-21, b.sh - 16, 8), v(-7, b.sh - 24, 19), 3.5, false); arm(b.rs, v(21, b.sh - 16, 8), v(7, b.sh - 24, 19), 3.5, false);
      sword(v(6, b.sh - 23, 21), v(-24, y + 2, 25), 2.6); sword(v(-6, b.sh - 23, 23), v(24, y + 2, 27), 2.6);
      grp(0); for (D s : {-1.0, 1.0}) for (int k = 0; k < 2; k++) cone(v(s * (9 + k * 2), b.hip + 3, -2 - k * 4), 2.2, v(s * (24 + k * 3), b.hip - 28 + k * 5, -10 - k * 5), 1.5, DARK);
      break; }
    case 9: { // 10 오르멧 '값 묻는 자': 가장 큰 날개 · 짚고 선 대검 · 팔에 감긴 사슬과 매달린 저울추 · 얼굴 없는 두건 투구
      Body b = torso(y, 96, 14); for (D s : {-1.0, 1.0}) wing(s, v(8, b.sh - 3, -8), v(32, b.sh + 28, -14), v(46, b.sh + 50, -12), {v(68, b.sh + 34, -10), v(72, b.sh + 4, -8), v(62, b.sh - 28, -7), v(46, b.sh - 56, -5), v(26, b.sh - 62, -8)}, 1.1, MEMB, 3);
      pauldron(b.ls, -1, 9.4, 4); pauldron(b.rs, 1, 9.4, 4); V h = v(0, b.sh + 12, 3); grp(2); ell(h, v(7, 8.6, 7.4), DARK); cone(h + v(0, 6, -2), 5, h + v(0, 12, -7), 1, DARK); cone(h + v(-6, -8, 2), 4, h + v(6, -8, 2), 4, DARK); grp(0); eyes(h + v(0, 0.4, 6.8), 2.6, 1.7); for (D s : {-1.0, 1.0}) { horn(h + v(s * 5, 5, 0), {v(s * 8, 3, 0), v(s * 5, 8, 1), v(s * -2, 10, 2), v(s * -4, 6, 2)}, 3.4); }
      arm(b.ls, v(-22, b.sh - 18, 8), v(-3, b.sh - 27, 19), 4.4, false); arm(b.rs, v(22, b.sh - 18, 8), v(3, b.sh - 31, 19), 4.4, false);
      grp(0); { V a = v(0, b.sh - 34, 21), t = v(0, y + 1, 22); tri(a + v(5, 0, 0), a + v(-5, 0, 0), t + v(4, 8, 0), 0.9, METAL); tri(a + v(-5, 0, 0), t + v(4, 8, 0), t + v(-4, 8, 0), 0.9, METAL); tri(t + v(4, 8, 0), t + v(-4, 8, 0), t, 0.9, METAL); cone(a, 0.9, t + v(0, 10, 1), 0.7, EMB); cone(v(-12, b.sh - 34, 21), 1.9, v(12, b.sh - 34, 21), 1.9, GOLD); for (D s : {-1.0, 1.0}) horn(v(s * 12, b.sh - 34, 21), {v(s * 3, 3, 0), v(0, 4, 0)}, 1.9, GOLD); cone(v(0, b.sh - 34, 20), 1.8, v(0, b.sh - 18, 19), 1.7, DARK); ell(v(0, b.sh - 16, 19), v(3, 3, 3), GOLD); }
      grp(0); for (D s : {-1.0, 1.0}) { V p = v(s * 22, b.sh - 18, 8); for (int k = 0; k < 9; k++) { V c = p + v(s * (1 + sin(k * 0.8) * 1.4), -k * 4.4, 4 - k * 0.3); if (k % 2) ell(c, v(1.1, 2.9, 2.2), METAL); else ell(c, v(2.3, 2.9, 1.1), METAL); } ell(p + v(s * 1, -42, 1), v(4.4, 5.4, 4.4), METAL); }
      break; }
    case 10: { // 11 래오 '늦은 발': 새 다리로 막 내려앉는 전령 — 앞으로 기운 몸 · 위로 치켜든 날개 · 길게 휜 나팔 · 가는 뿔
      D hip = y + 44, sh = y + 74; grp(2); cone(v(0, hip, -2), 7.4, v(0, sh - 8, 6), 10, STONE); ell(v(0, sh - 3, 7), v(12.6, 6, 7), STONE); for (D s : {-1.0, 1.0}) { D k = s > 0 ? 1 : 0; cone(v(s * 5, hip, -2), 6, v(s * 9, hip - 10 + k * 12, 14 + k * 4), 4.6, STONE); cone(v(s * 9, hip - 10 + k * 12, 14 + k * 4), 4, v(s * 9, y + 14 + k * 14, -2 + k * 6), 3, STONE); cone(v(s * 9, y + 14 + k * 14, -2 + k * 6), 2.8, v(s * 10, y + 2 + k * 14, 6 + k * 8), 2.4, STONE); }
      grp(0); for (D s : {-1.0, 1.0}) { D k = s > 0 ? 1 : 0; V f = v(s * 10, y + 2 + k * 14, 6 + k * 8); for (int q = -1; q <= 1; q++) horn(f, {v(q * 4.4, -1, 7), v(q * 1.4, -1.6, 4)}, 2.2); horn(f, {v(0, 0, -6)}, 1.8); }
      grp(0); for (int k = 0; k < 3; k++) for (D s : {-1.0, 1.0}) cone(v(s, sh - 13 - k * 5, 15 - k * 2.6), 1.4, v(s * 9, sh - 11 - k * 5, 9 - k * 2.4), 1.1, METAL);
      for (D s : {-1.0, 1.0}) wing(s, v(8, sh - 3, 0), v(26, sh + 34, -10), v(20, sh + 62, -9), {v(34, sh + 74, -7), v(52, sh + 64, -6), v(64, sh + 42, -6), v(64, sh + 14, -6), v(44, sh - 8, -6)}, 0.9, MEMB, 2.3);
      pauldron(v(-13, sh - 3, 6), -1, 6.6, 2); pauldron(v(13, sh - 3, 6), 1, 6.6, 2); V h = v(0, sh + 8, 14); skull(h, 1.0, 1.3, 0.2); grp(0); for (D s : {-1.0, 1.0}) { horn(h + v(s * 3, 5, -2), {v(s * 2, 5, -7), v(s * 2, 3, -9), v(s * 2, 4, -8), v(s * 1, 7, -3)}, 2.2); horn(h + v(s * 5, 2, -2), {v(s * 5, 2, -5), v(s * 4, 2, -5)}, 1.7); }
      arm(v(-13, sh - 4, 6), v(-22, sh - 10, 16), v(-15, sh + 1, 26), 3.2); arm(v(13, sh - 4, 6), v(24, sh - 16, 10), v(33, sh - 22, 20), 3.2);
      grp(0); { V p = v(-6, sh + 3, 25); vector<V> pt = {v(-16, sh + 2, 28), v(-28, sh + 4, 29), v(-38, sh + 11, 27), v(-44, sh + 21, 24)}; D r = 1.3; for (auto &q : pt) { cone(p, r, q, r + 1.1, GOLD); r += 1.1; p = q; } cone(p, 5.4, p + v(-5, 9, -2), 8.4, GOLD); ell(p + v(-6.4, 12, -2.6), v(6.4, 4.4, 6), EMB); }
      break; }
    default: case 11: { // 12 도렘 '맞은말': 배에도 어깨에도 입이 벌어진 몸 · 사자 갈기 · 전쟁 망치 · 굵은 네 갈래 뿔
      Body b = torso(y, 86, 16, 1); grp(2); ell(v(0, b.hip + 13, 8), v(13, 11, 8), STONE); grp(0); ell(v(0, b.hip + 13, 14.6), v(10, 6.4, 3), EMB); for (int k = -3; k <= 3; k++) { cone(v(k * 2.8, b.hip + 20.4 - abs(k), 16.4), 1.7, v(k * 2.6, b.hip + 13.6, 18), 0.3, BONE); cone(v(k * 2.8, b.hip + 5.6 + abs(k), 16.4), 1.7, v(k * 2.6, b.hip + 12, 18), 0.3, BONE); }
      for (D s : {-1.0, 1.0}) wing(s, v(10, b.sh - 2, -9), v(34, b.sh + 20, -15), v(50, b.sh + 34, -13), {v(68, b.sh + 10, -11), v(64, b.sh - 16, -9), v(50, b.sh - 38, -8), v(30, b.sh - 48, -8)}, 1.2, MEMB, 3.2);
      for (D s : {-1.0, 1.0}) { V c = s < 0 ? b.ls : b.rs; grp(1.5); ell(c + v(s * 2, 1, 1), v(10, 9, 10), STONE); grp(0); ell(c + v(s * 4, 1, 8.6), v(5, 3.6, 2.4), EMB); for (int k = -1; k <= 1; k++) { cone(c + v(s * 4 + k * 3, 5, 9.4), 1.3, c + v(s * 4 + k * 3, 1, 10.6), 0.3, BONE); cone(c + v(s * 4 + k * 3, -3, 9.4), 1.3, c + v(s * 4 + k * 3, 0.6, 10.6), 0.3, BONE); } horn(c + v(s * 6, 7, 0), {v(s * 4, 6, 0), v(s * 0, 6, 0)}, 2.4); }
      V h = v(0, b.sh + 12, 6); grp(1.5); for (int k = 0; k < 16; k++) { D a = k * M_PI / 8; cone(h + v(cos(a) * 5, sin(a) * 6, -3), 3, h + v(cos(a) * 13, sin(a) * 13 - 2, -6), 0.8, DARK); } skull(h, 1.25, 0.8, 1.3); grp(0); for (D s : {-1.0, 1.0}) { horn(h + v(s * 4, 6, 0), {v(s * 4, 8, -2), v(s * 6, 7, 0), v(s * 0, 9, 2)}, 3.4); horn(h + v(s * 6.4, 2, 0), {v(s * 9, 2, 0), v(s * 6, 6, 2), v(s * 0, 5, 2)}, 2.8); }
      arm(b.ls, v(-26, b.sh - 16, 8), v(-21, b.sh - 30, 18), 5); arm(b.rs, v(27, b.sh - 14, 8), v(25, b.sh - 24, 20), 5, false);
      grp(0); cone(v(26, y + 14, 23), 1.9, v(24, b.sh + 14, 19), 1.9, DARK); box(v(26, y + 10, 23), v(8, 8, 11), 2, METAL, 0.5); box(v(26, y + 10, 23), v(8.8, 2, 11.8), 1, GOLD, 0.5);
      break; }
  }
}
// ── 지옥의 주인: 똬리를 튼 거대한 뱀 몸 · 부챗살로 솟은 뿔 왕관 · 벌린 턱과 송곳니 · 바위 옥좌에서 자란 가시 · 작은 뿔 달린 팔 둘
static void lord() {
  PY = 0; grp(0); D q = M_PI / 4;
  box(v(0, 6, 0), v(122, 6, 70), 4, STONE, 0); box(v(0, 16, -3), v(108, 6, 60), 3, DARK, 0); box(v(0, 25, -6), v(94, 5, 50), 3, STONE, 0); (void)q;
  for (int k = 0; k < 13; k++) { D x = -96 + k * 16; cone(v(x, 16, 58), 1.4, v(x + (k % 2 ? 5 : -5), 21, 56.5), 0.8, EMB); }
  // 똬리 (세 바퀴) — 앞이 두껍게 불룩하다
  auto coil = [&](D y0, D rx, D rz, D r, D cz, D a0, D a1, D dy) { grp(3); int N = 40; V p{}; for (int k = 0; k <= N; k++) { D t = k / (D)N, a = a0 + (a1 - a0) * t; V c = v(sin(a) * rx, y0 + dy * t, cz + cos(a) * rz); if (k) cone(p, r, c, r, SCALE); p = c; } };
  coil(48, 74, 34, 20, -8, -M_PI, M_PI, 6); coil(80, 58, 26, 18, -12, -M_PI + 0.6, M_PI + 0.6, 6); coil(108, 40, 18, 15.5, -16, -M_PI - 0.4, M_PI - 0.4, 6);
  // 꼬리: 오른쪽 앞으로 흘러내려 말린다
  tail({v(70, 46, 10), v(98, 34, 26), v(112, 26, 44), v(96, 20, 62), v(70, 18, 70), v(50, 20, 74)}, 13, 3, SCALE); grp(0); for (int k = 0; k < 4; k++) horn(v(52 - k * 5, 20, 74), {v(-4, 7 + k, 2), v(-3, 5, 1)}, 2.4 - k * 0.3);
  // 솟은 목과 가슴 (배 비늘 골)
  grp(5); cone(v(0, 108, -14), 21, v(0, 142, -4), 20, SCALE); cone(v(0, 142, -4), 20, v(0, 166, 2), 23, SCALE); grp(0); for (int k = 0; k < 9; k++) { D yy = 112 + k * 6.6, z = 7 + k * 1.5; for (int s = -1; s <= 1; s += 2) cone(v(0, yy, z + 1.4), 2.3, v(s * (11 + k * 0.4), yy + 3.4, z - 4.6), 1.8, STONE); }
  // 팔 둘: 발톱으로 옥좌를 움켜쥔다
  for (D s : {-1.0, 1.0}) { grp(3); cone(v(s * 20, 148, -2), 11, v(s * 52, 126, 10), 9, STONE); cone(v(s * 52, 126, 10), 9.4, v(s * 62, 92, 34), 7, STONE); ell(v(s * 63, 88, 37), v(10, 8, 10), STONE); grp(0); ell(v(s * 24, 152, 0), v(15, 11, 13), METAL, s * 0.2); for (int k = 0; k < 4; k++) horn(v(s * (22 + k * 5), 159 - k * 2, 0), {v(s * (4 + k * 2), 11, -2), v(s * 3, 11, 1)}, 3.4); for (int k = -1; k <= 2; k++) { V b = v(s * 63 + (k - 0.5) * 6, 88, 45); cone(b, 3, b + v(0, -8, 6), 2.4, STONE); horn(b + v(0, -8, 6), {v(0, -8, 2), v(0, -5, -3)}, 2.6); } horn(v(s * 52, 126, 6), {v(s * 9, 5, -6), v(s * 5, 6, -2)}, 3.4); }
  // 머리: 앞으로 내민 뱀의 삼각 머리 — 벌린 입 · 두 겹 송곳니 · 이글거리는 눈
  V h = v(0, 186, 20); grp(5); ell(h, v(25, 18, 24), STONE); ell(h + v(0, -1, 22), v(18, 10, 18), STONE); cone(h + v(-15, 8, 14), 5.4, h + v(-3, 3, 36), 4, STONE); cone(h + v(15, 8, 14), 5.4, h + v(3, 3, 36), 4, STONE); ell(h + v(-20, -6, 2), v(11, 12, 13), STONE); ell(h + v(20, -6, 2), v(11, 12, 13), STONE);
  grp(4); cone(h + v(-18, -19, 2), 6, h + v(-6, -34, 30), 5, STONE); cone(h + v(18, -19, 2), 6, h + v(6, -34, 30), 5, STONE); ell(h + v(0, -34, 27), v(12, 5.4, 12), STONE); grp(0); ell(h + v(0, -19, 12), v(15, 12, 14), EMB);
  grp(0); for (int s = -1; s <= 1; s += 2) { horn(h + v(s * 9, -7, 36), {v(s * 1, -11, 3), v(s * -1, -10, -2)}, 3.8); horn(h + v(s * 15, -8, 26), {v(s * 1, -8, 1), v(0, -6, 0)}, 2.8); horn(h + v(s * 4, -9, 39), {v(0, -7, 1)}, 1.9); horn(h + v(s * 9, -30, 33), {v(s * 1, 9, 2), v(0, 7, 0)}, 2.8); horn(h + v(s * 13, -27, 24), {v(s * 2, 8, 0)}, 2.2); cone(h + v(s * 20.5, 8.6, 17), 2.2, h + v(s * 9, 2.6, 30.5), 4.2, EMB); cone(h + v(s * 14.8, 9.6, 26), 1.0, h + v(s * 14.2, 0.6, 30.4), 1.0, DARK); cone(h + v(s * 25, 18.5, 11), 3.2, h + v(s * 6, 10.2, 31), 3.6, STONE); horn(h + v(s * 24, 14, 12), {v(s * 5, 6, -4), v(s * 3, 7, -2)}, 3); for (int q = 0; q < 3; q++) horn(h + v(s * (22 - q * 2), -4 - q * 5, 16 + q * 3), {v(s * 6, 1 - q, 3), v(s * 4, 3 - q, 2)}, 2.3); ell(h + v(s * 4.4, 3, 39), v(1.4, 1, 1.4), DARK); }
  { V p = h + v(0, -24, 24); vector<V> tg = {v(2, -4, 12), v(5, -9, 9), v(-1, -11, 4)}; for (auto &t : tg) { V n = p + t; cone(p, 1.7, n, 1.4, EMB); p = n; } horn(p, {v(-4, -6, 2)}, 1.3, EMB); horn(p, {v(4, -6, 2)}, 1.3, EMB); }
  // 수염 가시
  grp(0); for (int k = -4; k <= 4; k++) horn(h + v(k * 3.4, -38 + abs(k) * 1.5, 26 - abs(k) * 3), {v(k * 0.7, -11 + abs(k), 1), v(k * 0.4, -9 + abs(k), -2)}, 2.6);
  // 뿔 왕관: 앞으로 휜 큰 뿔 둘 · 바깥 숫양 뿔 둘 · 가운데로 갈수록 높은 가시 아홉
  for (int s = -1; s <= 1; s += 2) { horn(h + v(s * 17, 12, 4), {v(s * 17, 9, -6), v(s * 13, 17, -3), v(s * 3, 21, 3), v(s * -9, 17, 8), v(s * -9, 9, 7)}, 8.4); horn(h + v(s * 23, 1, -4), {v(s * 17, -3, -8), v(s * 13, 6, -5), v(s * 6, 14, 1), v(s * -2, 15, 6)}, 6.4); horn(h + v(s * 24, -11, 0), {v(s * 14, -10, 0), v(s * 9, 0, 6), v(s * 3, 9, 5)}, 4.6); }
  for (int k = -4; k <= 4; k++) horn(h + v(k * 4.4, 15 - abs(k) * 0.8, -4), {v(k * 2.6, 17 - abs(k), -5), v(k * 1.6, 16 - abs(k), -2), v(k * 0.4, 14 - abs(k) * 1.6, 3)}, 4.6 - abs(k) * 0.3);
  // 목덜미 볏 · 옥좌에서 자란 가시들
  for (int s = -1; s <= 1; s += 2) for (int k = 0; k < 6; k++) { D a = k / 5.0; horn(v(s * (54 + a * 34), 30 + (1 - a) * 46, -34 + a * 30), {v(s * (6 + a * 4), 40 - a * 15, -4), v(s * (2 - a * 5), 34 - a * 14, 2), v(s * -5, 24 - a * 10, 5)}, 8 - a * 2.6, k % 2 ? DARK : STONE); }
  for (int k = 0; k < 9; k++) { D x = -80 + k * 20; horn(v(x, 24, 46 - abs(k - 4) * 2), {v((k - 4) * 0.8, 9 + (k % 3) * 4, 3), v((k - 4) * 0.6, 7, 0)}, 3.4, k % 2 ? STONE : DARK); }
  for (int s = -1; s <= 1; s += 2) wing(s, v(16, 156, -20), v(70, 214, -40), v(98, 246, -38), {v(140, 218, -34), v(146, 170, -30), v(132, 118, -26), v(112, 74, -24), v(84, 60, -26)}, 1.8, MEMB, 5.4);
  for (int k = 0; k < 7; k++) horn(v((k % 2 ? 3 : -3), 118 + k * 8, -30 + k * 2.6), {v(0, 9, -9), v(0, 7, -3)}, 4);
}
// ── 살림 · 형틀 (보는 이를 향해 세운다) ──
static void chain(V a, V b, D r = 1.1) { D l = len(b - a); int n = max(2, (int)(l / 4.2)); V d = nrm(b - a); for (int k = 0; k <= n; k++) { V p = mixv(a, b, k / (D)n); if (k % 2) cone(p - d * 1.7, r, p + d * 1.7, r, METAL); else ell(p, v(r * 2, r * 2.2, r * 0.9), METAL); } }
static void plank(V a, V b, D w, D th, int m = STONE) { V d = nrm(b - a); grp(0); D n = max(1.0, w / 3.2); for (int k = 0; k < (int)n; k++) { D o = (k - (n - 1) / 2) * 3.2; cone(a + v(0, 0, o), th, b + v(0, 0, o), th, m); } (void)d; }
static void props(int id) {
  PY = 0; grp(0);
  switch (id) {
    case 13: case 14: { D h = id == 13 ? 168 : 92; D q = M_PI / 4; box(v(0, 5, 0), v(19, 5, 19), 2, DARK, q); box(v(0, 13, 0), v(16, 3, 16), 1.6, STONE, q); grp(0); cone(v(0, 16, 0), 12.5, v(0, h, 0), 11.6, STONE, 10, 0.12); for (int k = 0; k < 9; k++) { D a = k * 0.7; horn(v(cos(a) * 8, h - 2, sin(a) * 8), {v(cos(a) * 1.5, 6 + (k * 7) % 11, sin(a)), v(0, 4 + (k * 5) % 7, 0)}, 5.4, k % 2 ? STONE : DARK); }
      grp(0); for (D y : {26.0, h - 12}) for (int k = 0; k < 16; k++) { D a = k * M_PI / 8, b = a + M_PI / 8; cone(v(cos(a) * 13.4, y, sin(a) * 13.4), 2.1, v(cos(b) * 13.4, y, sin(b) * 13.4), 2.1, METAL); }
      for (int t = 0; t < (id == 13 ? 3 : 2); t++) { V p = v(-13 + t * 2, h * 0.75 - t * h * 0.2, 6 + t * 2); for (int k = 0; k < 9; k++) { D a = 2.6 - k * 0.32; V n = v(cos(a) * 14.6, h * 0.76 - t * h * 0.2 - k * 3.1 + sin(k * 0.4) * -4, sin(a) * 14.6); if (k) chain(p, n, 1.2); p = n; } }
      { V p = v(3, h * 0.62, 12); for (int k = 0; k < 6; k++) { V n = p + v((k % 2 ? 4 : -5) + k * 0.4, -7 - (k * 3) % 4, k % 2 ? -0.9 : 0.6); cone(p, 0.9, n, 0.9, EMB); p = n; } }
      if (id == 14) for (int k = 0; k < 6; k++) box(v(-22 + k * 9, 4, 20 + (k * 5) % 9), v(4 + k % 3, 4, 4), 1.4, k % 2 ? DARK : STONE, k * 0.7);
      break; }
    case 15: { for (int k = 0; k < 3; k++) { D a = M_PI / 2 + k * 2.0944; V f = v(cos(a) * 13, 1, sin(a) * 13); grp(0); cone(f, 2.4, v(cos(a) * 15, 12, sin(a) * 15), 2, METAL); cone(v(cos(a) * 15, 12, sin(a) * 15), 2, v(cos(a) * 8, 24, sin(a) * 8), 2.6, METAL); for (int q = -1; q <= 1; q++) horn(f, {v(cos(a + q * 0.6) * 5, -0.6, sin(a + q * 0.6) * 5)}, 1.7); }
      grp(1.5); cone(v(0, 23, 0), 7, v(0, 29, 0), 14.4, DARK); grp(0); for (int k = 0; k < 20; k++) { D a = k * M_PI / 10, b = a + M_PI / 10; cone(v(cos(a) * 15.4, 35, sin(a) * 15.4), 2, v(cos(b) * 15.4, 35, sin(b) * 15.4), 2, METAL); } ell(v(0, 35.4, 0), v(13.6, 2.2, 13.6), EMB); for (int k = 0; k < 7; k++) { D a = k * 0.898; ell(v(cos(a) * 8, 37, sin(a) * 8), v(4, 2.6, 4), DARK); }
      for (int k = 0; k < 4; k++) { D a = M_PI / 4 + k * M_PI / 2; horn(v(cos(a) * 15, 34, sin(a) * 15), {v(cos(a) * 5, 4, sin(a) * 5), v(cos(a) * 1, 7, sin(a) * 1), v(-cos(a) * 3, 5, -sin(a) * 3)}, 2.4); }
      break; }
    case 16: { // 하르덴의 재판석 (폭 3칸 · 깊이 2칸 — 통째로 -45도 돌린다)
      box(v(0, 5, 0), v(66, 5, 42), 2.4, STONE); box(v(0, 13, -4), v(58, 4, 34), 2, DARK); box(v(0, 42, 8), v(48, 27, 13), 2, DARK); box(v(0, 71, 8), v(53, 3.4, 18), 1.6, STONE); for (int k = -4; k <= 4; k++) box(v(k * 10.6, 41, 22), v(3.6, 22, 1.6), 1, k % 2 ? STONE : METAL);
      { V h = v(0, 48, 24); skull(h, 2.0, 0.5, 0.8); grp(0); for (D s : {-1.0, 1.0}) { horn(h + v(s * 10, 10, -2), {v(s * 14, 4, 0), v(s * 8, 10, 1), v(s * 0, 11, 2)}, 5); } }
      grp(0); box(v(0, 96, -26), v(26, 62, 4), 2.4, DARK); for (D s : {-1.0, 1.0}) { cone(v(s * 27, 14, -26), 3.4, v(s * 27, 156, -26), 3, STONE); horn(v(s * 27, 156, -26), {v(s * 9, 9, 0), v(s * 5, 12, 0), v(s * -3, 12, 2)}, 4.6); } for (int k = -2; k <= 2; k++) horn(v(k * 10, 156, -26), {v(k * 1.5, 13 - abs(k) * 3, 0), v(k, 10 - abs(k) * 2, 0)}, 3.6);
      cone(v(-13, 128, -21), 1, v(13, 128, -21), 1, GOLD); cone(v(0, 132, -21), 1.2, v(0, 104, -21), 1.2, GOLD); for (D s : {-1.0, 1.0}) { cone(v(s * 13, 128, -21), 0.7, v(s * 17, 114, -20), 0.5, GOLD); cone(v(s * 13, 128, -21), 0.7, v(s * 9, 114, -20), 0.5, GOLD); ell(v(s * 13, 113, -20), v(5.4, 1.7, 3), GOLD); } ell(v(0, 101, -20), v(4, 3, 2.6), EMB);
      grp(0); for (int k = 0; k < 6; k++) box(v(-34 + (k % 2) * 1.6, 77 + k * 4.4, 8), v(9.6, 2, 7), 0.7, k % 3 == 0 ? DARK : k % 3 == 1 ? MEMB : BONE, 0.1 * k); box(v(6, 75.6, 12), v(12, 1.4, 8), 0.6, BONE, 0.12); cone(v(33, 77, 14), 1.4, v(24, 78, 18), 1.2, DARK); cone(v(36, 74, 9), 3.8, v(36, 83, 9), 3.8, METAL); chain(v(-52, 68, 24), v(-54, 24, 26)); chain(v(52, 68, 24), v(54, 24, 26)); ell(v(-54, 20, 26), v(4, 5, 4), METAL); ell(v(54, 20, 26), v(4, 5, 4), METAL); break; }
    case 17: { for (D s : {-1.0, 1.0}) { cone(v(s * 24, 1, -6), 2.8, v(s * 3, 50, -7), 2.4, DARK); cone(v(s * 24, 1, 8), 2.2, v(s * 24, 1, -12), 2.2, DARK); } cone(v(-16, 17, -6), 1.9, v(16, 17, -6), 1.9, DARK); ell(v(0, 50, -6), v(5, 5, 5), METAL); cone(v(24, 8, -4), 1.4, v(33, 20, -2), 1.4, METAL); cone(v(33, 20, -2), 1.6, v(33, 20, 7), 1.6, METAL); break; }
    case 18: { V c = v(0, 0, 0); const D R = 33; for (int k = 0; k < 28; k++) { D a = k * M_PI / 14, b = a + M_PI / 14; cone(c + v(cos(a) * R, sin(a) * R, 0), 3, c + v(cos(b) * R, sin(b) * R, 0), 3, k % 7 == 0 ? METAL : STONE); } for (int k = 0; k < 8; k++) { D a = k * M_PI / 4; cone(c, 2, c + v(cos(a) * R, sin(a) * R, 0), 2, DARK); horn(c + v(cos(a + 0.39) * (R + 1), sin(a + 0.39) * (R + 1), 0), {v(cos(a + 0.39) * 8, sin(a + 0.39) * 8, 0)}, 2.4, METAL); } ell(c, v(6, 6, 3.4), METAL); break; }
    case 19: { for (D s : {-1.0, 1.0}) for (D z : {-9.0, 9.0}) cone(v(s * 36, 0, z), 2.4, v(s * 36, 20, z), 2.4, DARK); for (D z : {-9.0, 9.0}) cone(v(-42, 18, z), 2.4, v(42, 18, z), 2.4, STONE); for (int k = -4; k <= 4; k++) cone(v(k * 7, 18, -9), 1.7, v(k * 7, 18, 9), 1.7, k % 2 ? DARK : STONE); for (D s : {-1.0, 1.0}) { cone(v(s * 40, 23, -12), 4, v(s * 40, 23, 12), 4, METAL); for (int k = 0; k < 4; k++) { D a = 0.4 + k * M_PI / 2; cone(v(s * 40, 23, 13), 1.2, v(s * 40 + cos(a) * 11, 23 + sin(a) * 11, 13.6), 1.1, BONE); } } break; }
    case 20: { grp(0); box(v(0, 3, 0), v(15, 3, 13), 1.4, STONE, M_PI / 4); cone(v(0, 5, 0), 4, v(0, 96, 0), 2.8, STONE, 6, 0.14); skull(v(0, 101, 1), 1.0, 0.2, 0.3); grp(0); for (D s : {-1.0, 1.0}) horn(v(s * 4, 108, 0), {v(s * 5, 4, 0), v(s * 3, 7, 0), v(s * -2, 6, 0)}, 2.4); break; }
    case 21: { cone(v(-42, 0, 0), 1.7, v(0, 3, 0), 2.6, METAL); cone(v(0, 3, 0), 2.6, v(42, 0, 0), 1.7, METAL); for (D s : {-1.0, 1.0}) { horn(v(s * 42, 0, 0), {v(s * 4, 3, 0), v(s * 0, 4, 0)}, 1.8); } break; }
    case 22: { for (int k = 0; k < 3; k++) { D a = M_PI / 2 + k * 2.0944; chain(v(0, 0, 0), v(cos(a) * 17, -44, sin(a) * 12), 0.9); } grp(0); for (int k = 0; k < 20; k++) { D a = k * M_PI / 10, b = a + M_PI / 10; cone(v(cos(a) * 18, -45, sin(a) * 13), 1.7, v(cos(b) * 18, -45, sin(b) * 13), 1.7, GOLD); } ell(v(0, -47, 0), v(17.4, 3, 12.4), DARK); break; }
    case 23: { box(v(0, 0, 0), v(9.4, 2.7, 6.6), 0.9, MEMB, 0.12); box(v(0.4, 0, 0.8), v(9, 1.6, 6.6), 0.4, BONE, 0.12); break; }
    case 24: { for (D s : {-1.0, 1.0}) { cone(v(s * 17, 0, -3), 2.8, v(s * 17, 104, -3), 2.6, DARK); cone(v(s * 17, 1, -14), 2.4, v(s * 17, 1, 14), 2.4, DARK); cone(v(s * 17, 24, -3), 1.7, v(s * 17, 2, 12), 1.7, DARK); horn(v(s * 17, 104, -3), {v(s * 7, 5, 0), v(s * 3, 8, 0), v(s * -4, 7, 0)}, 3); } cone(v(-18, 101, -3), 2.8, v(18, 101, -3), 2.8, STONE); box(v(0, 22, -1), v(15, 6, 2.4), 1, STONE); chain(v(20, 98, 0), v(27, 40, 2), 0.9); break; }
    case 25: { tri(v(-14.5, 0, 0), v(14.5, 0, 0), v(-14.5, 22, 0), 1.2, METAL); tri(v(14.5, 0, 0), v(-14.5, 22, 0), v(14.5, 13, 0), 1.2, METAL); cone(v(-14.5, 23, 0), 3, v(14.5, 14, 0), 3, DARK); cone(v(-14.5, 0.4, 0.8), 0.7, v(14.5, 0.4, 0.8), 0.7, EMB); ell(v(0, 24, 0), v(5, 4, 3), METAL); break; }
    case 26: { box(v(0, 6, 0), v(35, 6, 17), 2, STONE); box(v(0, 12.6, 0), v(31, 1.4, 14), 1, DARK); for (D s : {-1.0, 1.0}) for (D z : {-15.0, 15.0}) { cone(v(s * 33, 8, z), 2.2, v(s * 33, 58, z), 2, DARK); horn(v(s * 33, 58, z), {v(s * 3, 6, 0)}, 2.2); } for (D s : {-1.0, 1.0}) cone(v(s * 33, 50, -15), 1.6, v(s * 33, 50, 15), 1.6, METAL); break; }
    case 27: { box(v(0, 0, 0), v(28, 4.4, 13.5), 1.8, STONE); for (int k = -3; k <= 3; k++) cone(v(k * 6.6 - 2, 1.4, 14), 0.6, v(k * 6.6 + 2, 1.4 - (k % 2) * 1.2, 14), 0.6, EMB); break; }
    case 28: { cone(v(0, 0, -5), 4, v(0, 64, -5), 3.4, DARK); cone(v(-15, 51, -5), 2.2, v(15, 51, -5), 2.2, DARK); chain(v(-14, 50, -3), v(-12, 42, 0), 0.9); chain(v(14, 50, -3), v(12, 42, 0), 0.9); horn(v(0, 64, -5), {v(-5, 6, 0), v(-1, 6, 0)}, 2.6); horn(v(0, 64, -5), {v(5, 6, 0), v(1, 6, 0)}, 2.6); { V c = v(29, 0, 4); for (int k = 0; k < 3; k++) { D a = 0.5 + k * 2.09; cone(c + v(cos(a) * 7, 0, sin(a) * 7), 1.3, c + v(cos(a) * 5, 15, sin(a) * 5), 1.3, METAL); } cone(c + v(0, 14, 0), 6, c + v(0, 20, 0), 9, DARK); ell(c + v(0, 24, 0), v(8.4, 2.4, 8.4), EMB); for (int k = 0; k < 3; k++) cone(c + v(-3 + k * 3, 22, 0), 0.9, c + v(-9 + k * 9, 44, -2), 0.9, METAL); } break; }
    case 29: { cone(v(-26, 0, -4), 3.2, v(-26, 124, -4), 2.8, DARK); cone(v(-26, 120, -4), 2.8, v(9, 124, -4), 2.4, DARK); cone(v(-26, 98, -4), 1.9, v(-6, 121, -4), 1.9, DARK); cone(v(-38, 1, -4), 2.4, v(-12, 1, -4), 2.4, DARK); cone(v(-26, 1, -16), 2.4, v(-26, 1, 10), 2.4, DARK); horn(v(9, 124, -4), {v(6, 3, 0), v(3, 6, 0)}, 2.4); for (int k = 0; k < 7; k++) { D a = k * 0.898; cone(v(6 + cos(a) * 11, 3, sin(a) * 8), 2.6, v(6 + cos(a + 2) * 4, 6 + k % 2 * 2, sin(a + 2) * 4), 2.2, k % 2 ? DARK : STONE); } ell(v(6, 4, 0), v(9, 2.4, 6), EMB); break; }
    case 30: case 31: { chain(v(0, 0, 0), v(0, -20, 0), 1.1); auto R = [&](D y, D r, D t) { for (int k = 0; k < 24; k++) { D a = k * M_PI / 12, b = a + M_PI / 12; D m = sin((a + b) / 2); if ((id == 30) != (m < 0)) continue; cone(v(cos(a) * r, y, sin(a) * r), t, v(cos(b) * r, y, sin(b) * r), t, METAL); } }; R(-32, 13, 1.4); R(-56, 15, 1.4); R(-79, 14, 1.9); for (int k = 0; k < 12; k++) { D a = (k + 0.5) * M_PI / 6; if ((id == 30) != (sin(a) < 0)) continue; cone(v(cos(a) * 2, -20, sin(a) * 2), 1, v(cos(a) * 13, -32, sin(a) * 13), 1, METAL); cone(v(cos(a) * 13, -32, sin(a) * 13), 1, v(cos(a) * 15, -56, sin(a) * 15), 1, METAL); cone(v(cos(a) * 15, -56, sin(a) * 15), 1, v(cos(a) * 14, -79, sin(a) * 14), 1, METAL); horn(v(cos(a) * 14, -79, sin(a) * 14), {v(cos(a) * 3, -5, sin(a) * 3)}, 1.6, METAL); } if (id == 30) ell(v(0, -79, 0), v(13.6, 1.4, 13.6), DARK); break; }
    case 32: { box(v(0, 12, -2), v(13, 2.4, 12), 1, STONE); box(v(0, 36, -13), v(13, 26, 2.4), 1.2, DARK); for (D s : {-1.0, 1.0}) { cone(v(s * 12, 0, 8), 2.4, v(s * 12, 12, 8), 2.4, DARK); cone(v(s * 12, 0, -12), 2.4, v(s * 12, 62, -13), 2.2, DARK); horn(v(s * 12, 62, -13), {v(s * 4, 6, 0), v(s * 0, 7, 0)}, 2.6); cone(v(s * 13, 25, -12), 2, v(s * 13, 25, 9), 2, STONE); cone(v(s * 13, 13, 8), 1.7, v(s * 13, 25, 8), 1.7, STONE); for (int k = 0; k < 4; k++) horn(v(s * 13, 27, -8 + k * 5), {v(0, 5, 0)}, 1.3, METAL); } for (int r = 0; r < 4; r++) for (int k = -1; k <= 1; k++) horn(v(k * 7 + (r % 2) * 2, 24 + r * 9, -10.6), {v(0, 0.6, 6)}, 1.4, METAL); for (int r = 0; r < 3; r++) for (int k = -1; k <= 1; k++) horn(v(k * 7, 14.4, -7 + r * 6), {v(0, 4.6, 0)}, 1.3, METAL); break; }
    case 33: { // 헐벗은 벽 조각: 무너진 돌담과 불빛 새는 아치 (신전 뒤 벽에 세운다)
      for (int r = 0; r < 9; r++) for (int k = -4; k <= 4; k++) { D x = k * 11 + (r % 2) * 5.5; D top = 100 - abs(k) * 2 - ((k * 37 + 90) % 5) * 7; if (r * 11 > top) continue; if (abs(x) < 13 && r * 11 < 52 - x * x * 0.10) continue; box(v(x, 6 + r * 11.2, 0), v(5.2, 5.2, 7 + ((k * 13 + r * 7 + 60) % 3)), 1.2, (k * 7 + r * 5 + 70) % 3 ? STONE : DARK); } for (int k = 0; k < 11; k++) { D a = M_PI * k / 10; box(v(cos(a) * 16, 38 + sin(a) * 17, 4), v(3.4, 3.4, 8), 1, STONE, 0); } box(v(0, 24, -6), v(13, 26, 1), 0.5, EMB); for (int k = -1; k <= 1; k++) cone(v(k * 7, 4, 4), 1.3, v(k * 7, 54 - abs(k) * 5, 4), 1.3, METAL); cone(v(-13, 26, 4), 1.2, v(13, 26, 4), 1.2, METAL); break; }
  }
}
int main(int c, char **a) {
  int id = atoi(a[1]); D yaw = c > 3 ? atof(a[3]) : 0; if (id == 12) lord(); else if (id > 12) props(id); else build(id); stable_sort(P.begin(), P.end(), [](const Pr &x, const Pr &y) { return x.g < y.g; });
  const int S = 2, SS = 2; const bool L = id == 12; const bool J = id == 16; int GW = L ? 380 : J ? 210 : 164, up = L ? 300 : J ? 190 : 186, dn = L ? 110 : J ? 80 : id == 22 || id == 30 || id == 31 ? 90 : id == 18 ? 60 : 34, GH = up + dn; int W = GW * S, HH = GH * S, w2 = W * SS, h2 = HH * SS;
  const D c30 = cos(M_PI / 6), s30 = 0.5; V dir = v(0, -s30, -c30), upv = v(0, c30, -s30); D cy = cos(yaw), sy = sin(yaw);
  auto rot = [&](V p) { return v(p.x * cy - p.z * sy, p.y, p.x * sy + p.z * cy); }; auto irot = [&](V p) { return v(p.x * cy + p.z * sy, p.y, -p.x * sy + p.z * cy); };
  // 받침은 늘 바닥 격자에 맞춘다: 몸만 돌린다 → 받침 무리(1)는 회전 전 좌표
  if (yaw != 0) for (auto &p : P) if (id >= 12 || p.g != 1) { p.a = irot(p.a); if (p.t == 0 || p.t == 3) p.b = irot(p.b); p.c = irot(p.c); p.yaw += yaw; bound(p); } (void)rot;
  V Lk = nrm(v(-0.55, 0.75, 0.42)), Lf = nrm(v(0.7, 0.15, 0.6)), Lb = nrm(v(0.35, -0.65, 0.5)), Rm = nrm(v(0.6, 0.45, -0.75));
  vector<float> col(w2 * h2 * 3, 0), al(w2 * h2, 0); vector<int> mat(w2 * h2, -1);
  #pragma omp parallel for schedule(dynamic, 4)
  for (int py = 0; py < h2; py++) for (int px = 0; px < w2; px++) {
    D sx = (px + 0.5) / (S * SS) - GW / 2.0, su = up - (py + 0.5) / (S * SS); V o = v(sx, 0, 0) + upv * su - dir * 420; D t = L ? 180 : 250; H h{0, 0}; bool hit = false;
    for (int k = 0; k < 170; k++) { h = mp(o + dir * t); if (h.d < 0.09) { hit = true; break; } t += h.d * 0.86; if (t > 720) break; }
    if (!hit) continue; V p = o + dir * t; const D e = 0.35; D d0 = mp(p).d; V n = nrm(v(mp(p + v(e, 0, 0)).d - d0, mp(p + v(0, e, 0)).d - d0, mp(p + v(0, 0, e)).d - d0));
    int i = py * w2 + px; al[i] = 1; mat[i] = h.m;
    if (h.m == EMB) { D g = 0.72 + 0.28 * max(0.0, dot(n, v(0, 0.3, 0.95))) + (noise(p * 0.35) - 0.5) * 0.3; col[i * 3] = 1.0 * g; col[i * 3 + 1] = 0.42 * g * g; col[i * 3 + 2] = 0.08 * g * g; continue; }
    // 돌결 · 비늘 · 갈라진 틈
    D bump = noise(p * 0.55) * 0.5 + noise(p * 1.3) * 0.3; V nb = n + (v(noise(p * 0.9 + v(7, 0, 0)), noise(p * 0.9 + v(0, 9, 0)), noise(p * 0.9 + v(0, 0, 5))) - v(0.5, 0.5, 0.5)) * 0.42;
    D sc = 1; if (h.m == SCALE) { D th = atan2(p.x, p.z + 12) * 26, yy = p.y * 0.36; D r = floor(yy); D fx = th * 0.5 + (fmod(fabs(r), 2) > 0.5 ? 0.5 : 0), u = fx - floor(fx) - 0.5, w = yy - r - 0.5; D q = u * u * 3.4 + (w - 0.2) * (w - 0.2) * 1.8; sc = 1.16 - cl(q, 0, 1) * 0.62; }
    if (h.m == BONE) { D r = sin((p.y + p.x * 0.3 + p.z * 0.5) * 1.9); sc = 0.9 + 0.16 * r; }
    n = nrm(nb); D k = max(0.0, dot(n, Lk)), f = max(0.0, dot(n, Lf)), b = max(0.0, dot(n, Lb)), rm = pow(max(0.0, dot(n, Rm)), 1.4);
    D sh = 1; { D tt = 2.2; for (int q = 0; q < 26 && tt < 90; q++) { D d = mp(p + Lk * tt).d; sh = min(sh, 7 * d / tt); if (sh < 0.02) { sh = 0; break; } tt += max(1.2, d); } sh = cl(sh, 0, 1); }
    D ao = 0; for (int q = 1; q <= 5; q++) { D dd = q * 1.7; ao += (dd - mp(p + n * dd).d) / pow(1.75, q); } ao = cl(1 - ao * 0.22, 0.12, 1);
    D base = h.m == DARK ? 0.62 : h.m == MEMB ? 0.62 : h.m == METAL ? 1.12 : h.m == GOLD ? 1.1 : h.m == BONE ? 1.2 : 1.0;
    D spec = (h.m == METAL || h.m == GOLD) ? pow(max(0.0, dot(n, nrm(Lk + v(0, s30, c30)))), 22) * 0.55 * sh : 0;
    D lum = (0.030 + 0.60 * pow(k, 1.25) * (0.10 + 0.90 * sh) + 0.055 * f + 0.30 * rm) * ao * ao * base * sc * (0.80 + bump * 0.42) + spec * 0.8;
    D emb = (0.34 * b * ao + 0.02) * (L ? 1.0 : 0.95) * exp(-max(0.0, p.y - 4) / (L ? 120 : 64));
    D tr = 0.94, tg = 0.86, tb = 0.82; if (h.m == MEMB) { tr = 1.0; tg = 0.62; tb = 0.56; } if (h.m == GOLD) { tr = 1.12; tg = 0.86; tb = 0.5; } if (h.m == METAL) { tr = 0.92; tg = 0.9; tb = 0.92; } if (h.m == BONE) { tr = 1.0; tg = 0.9; tb = 0.78; } if (h.m == SCALE) { tr = 0.9; tg = 0.88; tb = 0.80; }
    col[i * 3] = lum * tr + emb * 1.25; col[i * 3 + 1] = lum * tg + emb * 0.42; col[i * 3 + 2] = lum * tb + emb * 0.12;
  }
  // 줄이기 → 단계 → 외곽선
  vector<unsigned char> out(W * HH * 4, 0); vector<float> A(W * HH, 0); static const D bay[4][4] = {{0, 8, 2, 10}, {12, 4, 14, 6}, {3, 11, 1, 9}, {15, 7, 13, 5}};
  for (int y2 = 0; y2 < HH; y2++) for (int x2 = 0; x2 < W; x2++) { D r = 0, g = 0, b = 0, al2 = 0, em = 0; for (int q = 0; q < SS; q++) for (int w = 0; w < SS; w++) { int i = (y2 * SS + q) * w2 + x2 * SS + w; if (al[i] > 0) { r += col[i * 3]; g += col[i * 3 + 1]; b += col[i * 3 + 2]; al2++; if (mat[i] == EMB) em++; } } int o = y2 * W + x2; A[o] = al2 / (SS * SS); if (al2 < SS * SS * 0.5) continue; r /= al2; g /= al2; b /= al2;
    D gain = L ? 1.12 : 1.15; auto tone = [&](D x) { x = max(0.0, x * gain); return pow(x / (1 + x * 0.18), 0.80); }; r = tone(r); g = tone(g); b = tone(b);
    D dt = (bay[y2 & 3][x2 & 3] / 16.0 - 0.47); D lv = 15; auto Q = [&](D x) { return cl(floor(x * lv + 0.5 + dt * 0.55) / lv, 0, 1); }; if (em < al2 * 0.5) { D lum = max(r, max(g, b)); D ql = Q(lum); D k = lum > 1e-4 ? ql / lum : 0; r *= k; g *= k; b *= k; }
    out[o * 4] = (unsigned char)(cl(r * 0.86 + 0.030, 0, 1) * 255); out[o * 4 + 1] = (unsigned char)(cl(g * 0.86 + 0.022, 0, 1) * 255); out[o * 4 + 2] = (unsigned char)(cl(b * 0.86 + 0.026, 0, 1) * 255); out[o * 4 + 3] = 255; }
  for (int y2 = 0; y2 < HH; y2++) for (int x2 = 0; x2 < W; x2++) { int o = (y2 * W + x2) * 4; if (out[o + 3]) continue; bool nb = false; for (int q = 0; q < 4; q++) { int xx = x2 + (q == 0) - (q == 1), yy = y2 + (q == 2) - (q == 3); if (xx < 0 || yy < 0 || xx >= W || yy >= HH) continue; int oo = (yy * W + xx) * 4; if (out[oo + 3] == 255) nb = true; } if (nb) { out[o] = 8; out[o + 1] = 5; out[o + 2] = 6; out[o + 3] = 254; } }
  FILE *f = fopen(a[2], "wb"); fwrite(out.data(), 1, out.size(), f); fclose(f); printf("%d %d %d %d\n", W, HH, GW / 2 * S, up * S); return 0;
}
