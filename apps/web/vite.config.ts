import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { fileURLToPath } from 'node:url';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { langSplit } from './tools/langsplit.ts'; // 325차 쓰는 언어만 받기

const page = (p: string) => fileURLToPath(new URL(p, import.meta.url));

// 36차: 관리자 그림 칸 목록은 두 곳에 있다 (게임 src/portraits.ts · 서버 api/portraits.ts).
// 서버 쪽에 없는 칸은 저장할 때 'unknown slot' 오류가 난다 — 둘이 다르면 빌드를 멈춰 배포 전에 알게 한다
{
  const list = (f: string, re: RegExp) => { const m = re.exec(readFileSync(page(f), 'utf8')); return m ? [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]) : []; };
  const client = list('./src/portraits.ts', /PORTRAIT_SLOTS = \[([^\]]*)\]/);
  const server = new Set(list('./api/portraits.ts', /const SLOTS = \[([^\]]*)\]/));
  const missing = client.filter((k) => !server.has(k));
  if (!client.length || missing.length) throw new Error(`api/portraits.ts SLOTS에 없는 그림 칸: ${missing.join(', ') || '(목록을 못 읽음)'}`);
}

// 42차: 그림 지문표 (public/art-manifest.json) — 파일 내용의 짧은 해시. 게임은 그림을 '?v=지문'으로 받고,
// 서비스 워커는 그림을 앱 버전과 떼어 놓은 캐시에 둔다 (배포해도 바뀐 그림만 새로 받는다)
{
  const pub = page('./public/');
  const out: Record<string, string> = {};
  for (const dir of ['sprites', 'sprites3x', 'zones', 'ui']) { // 57차: ui = 로딩 막대의 우주새
    let names: string[] = [];
    try { names = readdirSync(pub + dir); } catch { continue; }
    for (const n of names.sort()) {
      if (!/\.(png|json|webp)$/.test(n)) continue; // 160차: 파리 명소 그림은 webp
      out[`${dir}/${n}`] = createHash('md5').update(readFileSync(pub + dir + '/' + n)).digest('hex').slice(0, 10);
    }
  }
  const text = JSON.stringify(out);
  let old = '';
  try { old = readFileSync(pub + 'art-manifest.json', 'utf8'); } catch { /* 처음 */ }
  if (old !== text) writeFileSync(pub + 'art-manifest.json', text);
}

// 123차: 이름 가진 NPC 목록 — 소스의 dlg.open({ name: L.키 }) · hooks.say(L.키 를 훑어 src/npckeys.gen.ts 에 적는다.
// 새 NPC를 만들면 빌드할 때 저절로 들어간다 → 가입 아이디 · 게임 이름으로 못 쓴다 (직함·사물은 npcnames.ts NOT_NAMES 에서 뺀다)
{
  const dir = page('./src/');
  const keys = new Set<string>();
  for (const f of readdirSync(dir).sort()) {
    if (!/\.ts$/.test(f) || /^i18n|\.gen\.ts$/.test(f)) continue;
    const src = readFileSync(dir + f, 'utf8');
    for (const m of src.matchAll(/dlg\.open\(\{\s*name:\s*([^,}]*)/g)) for (const k of m[1].matchAll(/\bL\.([A-Za-z0-9_]+)/g)) keys.add(k[1]);
    for (const m of src.matchAll(/hooks\.say\((?:t\(\)|L)\.([A-Za-z0-9_]+)/g)) keys.add(m[1]); // 세상에서 말하는 이 (말풍선 이름)
  }
  const text = `// 빌드가 만드는 파일 (vite.config.ts 123차) — 손으로 고치지 않는다\nexport const NPC_NAME_KEYS: readonly string[] = ${JSON.stringify([...keys].sort())};\n`;
  let old = '';
  try { old = readFileSync(dir + 'npckeys.gen.ts', 'utf8'); } catch { /* 처음 */ }
  if (old !== text) writeFileSync(dir + 'npckeys.gen.ts', text);
}

export default defineConfig({
  // 88차: 소개 · 약관 페이지 — 배포(Vercel cleanUrls)처럼 개발 서버에서도 /about · /terms · /privacy 로 열리게
  plugins: process.env.SINGLE ? [viteSingleFile()] : [langSplit(page('./src')), {
    name: 'hm-clean-urls',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const m = /^\/(about|terms|privacy|leave)(\?.*)?$/.exec(req.url ?? '');
        if (m) req.url = `/${m[1]}.html${m[2] ?? ''}`;
        next();
      });
    },
  }],
  base: './', // 도메인 루트와 하위 경로 어디서든 돌아가게
  // 83차: 설정 'Heaven's Manual 정보'에 보일 판 번호 (Vercel이 주는 커밋 앞 7자리 · 만든 날)
  define: { __BUILD__: JSON.stringify(`${(process.env.VERCEL_GIT_COMMIT_SHA ?? 'local').slice(0, 7)} · ${new Date().toISOString().slice(0, 10)}`) },
  server: { fs: { allow: ['..', '../..'] } }, // packages/shared 규칙 코드를 함께 쓴다
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 2000,
    // 게임(index)과 관리자 페이지(admin) 두 쪽
    rollupOptions: process.env.SINGLE ? {} : { input: { main: page('./index.html'), admin: page('./admin.html'), about: page('./about.html'), terms: page('./terms.html'), privacy: page('./privacy.html'), leave: page('./leave.html'), help: page('./help.html') } },
  },
});
