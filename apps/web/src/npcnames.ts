// 123차: 게임 안에서 이름을 가진 인물 — 가입 아이디 · 게임 이름으로 쓸 수 없다.
// 목록은 저절로 만들어진다: 빌드가 소스의 dlg.open({ name: L.키 }) · hooks.say(L.키 를 훑어 npckeys.gen.ts 에 적고 (vite.config.ts),
// 여기서 그 키의 세 언어 글자를 모두 모은다. 새 NPC가 생기면 손대지 않아도 들어간다.
// 이름이 아닌 것(직함 · 장소 · 사물)만 NOT_NAMES 에 적어 뺀다. 서버 쪽은 관리자 페이지가 열릴 때 이 목록을 game_config('npcnames')로 올린다.
import { LANGS, dictFor } from './i18n.ts';
import { NPC_NAME_KEYS } from './npckeys.gen.ts';
import { MONSTERS, GUARDS, FIELD_BOSS } from './hell.ts';

/** 대화창 이름 자리에 오지만 사람 이름이 아닌 것 — 직함 · 장소 · 사물 · 나 */
const NOT_NAMES = new Set([
  'adDeskName', 'agentName', 'airportOf', 'atoneHigh', 'deptTitles', 'ferryGuard', 'grandpaName', 'handsName', 'hbankClerk', 'hutMine', 'hutTwins',
  'immigOfficer', 'lifebookTitle', 'liftAngel', 'liftMe', 'liftName', 'liftVoice', 'mallEsc', 'palaceClerkSub', 'palaceTicketMachine', 'palaceTitles',
  'parrot', 'postClerk', 'preachAngel', 'sanctAngel', 'sgTitle', 'taxiAngel', 'templeKeeper', 'ysOwner', 'hvName', 'pawnClerk',
  'inspTortureName', 'inspSelfName', 'inspEdgeName', 'goatName', 'giantName', 'dogName', 'bankGuard',
]);
/** 대화창에 직접 안 나오거나 '직함 + 이름'으로만 나오는 이름 — 짧은 이름도 막는다 */
const EXTRA_KEYS = ['twinGirl', 'shopName', 'hwanghon'];
const SHORT: string[] = ['마리', 'มาริ', 'Mari', '오볼로', 'โอโบโล', 'Obolo', '파를로', 'ปาร์โล', 'Parlo', '파약', 'พยัคฆ์', 'Phayak', '미납귀', '대식자'];

/** 비교용으로 고른다: 소문자 · 띄어쓰기 · 밑줄 · 점 · 가운뎃점 없앰 · 영어 앞 'the' 없앰 */
export function normName(s: string): string {
  return s.normalize('NFKC').toLowerCase().replace(/[\s_.·'’-]/g, '').replace(/^the(?=[a-z])/, '');
}

let cache: string[] | null = null;
/** 막힌 이름 전부 (비교용으로 고른 꼴, 중복 없음, 정렬) */
export function npcNames(): string[] {
  if (cache) return cache;
  const out = new Set<string>();
  const add = (v: unknown) => {
    if (typeof v !== 'string') return;
    if (v.includes('{') || v.length > 24) return; // 자리 표시가 있는 글 · 긴 설명은 이름이 아니다
    const n = normName(v);
    if (n.length >= 2) out.add(n);
  };
  const keys = [...NPC_NAME_KEYS.filter((k) => !NOT_NAMES.has(k)), ...EXTRA_KEYS];
  for (const l of LANGS) {
    const d = dictFor(l) as unknown as Record<string, unknown>;
    for (const k of keys) {
      const v = d[k];
      if (typeof v === 'string') add(v);
      else if (v && typeof v === 'object' && !Array.isArray(v)) for (const x of Object.values(v)) add(x);
    }
    // 층주 · 필드 보스 이름표
    const fb = d.fbName;
    if (fb && typeof fb === 'object') for (const x of Object.values(fb)) add(x);
    const hv = d.hvName as Record<string, [string, string]> | undefined;
    if (hv) for (const k of ['parlo', 'puppeteer']) add(hv[k]?.[0]);
  }
  const fbs = new Set(Object.values(FIELD_BOSS));
  for (const m of Object.values(MONSTERS)) if (m.boss || fbs.has(m.key)) for (const l of LANGS) add(m.name[l]);
  for (const g of Object.values(GUARDS)) for (const l of LANGS) add(g.name[l]);
  for (const s of SHORT) add(s);
  cache = [...out].sort();
  return cache;
}

/** 이 이름(또는 아이디)이 NPC 이름과 같은가 */
export function isNpcName(s: string): boolean {
  const n = normName(s);
  return n.length >= 2 && npcNames().includes(n);
}
