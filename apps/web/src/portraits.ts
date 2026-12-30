// 주요 인물 그림(대화창 초상화). 기본 그림은 public/portraits, 관리자 페이지에서 바꾼 그림이 있으면 그것을 쓴다
// sprite-* = 게임 속 도트 그림 (화가가 손본 그림으로 갈아 끼우는 칸). 지금 구운 그림과 크기가 똑같은 투명 PNG만 받는다
export const PORTRAIT_SLOTS = ['magwi', 'full-magwi', 'full-onsa', 'full-mora', 'kaldrek', 'full-kaldrek', 'evangel', 'full-evangel', 'miss-hwang', 'yellow-wing', 'hwanghon', 'parrot', 'luen', 'pashar', 'goat-king', 'changer', 'succubus', 'accubus', 'besk', 'talus', 'grandpa', 'bulda', 'yunae', 'yunae-teen', 'yunae-20s', 'yunae-30s', 'kwonsa', 'maskgirl', 'grete', 'clavis', 'luka', 'tempo', 'firefly', 'mollo', 'nameless', 'regal', 'starcounter', 'noeul', 'parlo', 'chansaem', 'imado', 'dumi', 'mora', 'onsa', 'sprite-miss-hwang', 'sprite-hwanghon', 'sprite-parrot', 'sprite-parrot-up', 'sprite-besk', 'sprite-talus', 'sprite-bulda', 'sprite-maskgirl', 'sprite-yunae-teen', 'sprite-yunae-20s', 'sprite-yunae-30s', 'sprite-goat-king', 'sprite-vendor-butcher', 'sprite-vendor-junk', 'sprite-vendor-water', 'sprite-vendor-medic', 'sprite-vendor-trader', 'sprite-vendor-arms', 'sprite-vendor-hotel', 'sprite-vendor-smith', 'sprite-vendor-tailor', 'bld-ujusae', 'bld-ujusae-night', 'bld-ujusae-heaven', 'bld-loan', 'bld-hell-1', 'bld-hell-2', 'bld-hell-3', 'bld-hell-4', 'bld-hell-5', 'bld-hell-6', 'bld-hell-7', 'bld-hell-8', 'bld-hell-9', 'bld-hell-10', 'bld-hell-11', 'bld-hell-12', 'bld-hell-13', 'load-w1', 'load-w2', 'load-w3', 'load-w4', 'load-t1', 'load-t2', 'load-t3', 'load-t4', 'harden', 'rsuccubus', 'full-miss-hwang', 'full-yellow-wing', 'full-hwanghon', 'full-luen', 'full-pashar', 'full-goat-king', 'full-changer', 'full-succubus', 'full-rsuccubus', 'full-accubus', 'full-besk', 'full-talus', 'full-grandpa', 'full-bulda', 'full-yunae', 'full-yunae-teen', 'full-yunae-30s', 'full-kwonsa', 'full-maskgirl', 'full-grete', 'full-clavis', 'full-luka', 'full-tempo', 'full-firefly', 'full-mollo', 'full-nameless', 'full-regal', 'full-starcounter', 'full-noeul', 'full-parlo', 'full-harden', 'full-chansaem', 'full-imado', 'full-dumi', 'scene-yw-wake'] as const; // 141차 12층 법관 문지방 하르덴
// 57차 load-* = 구역을 옮길 때의 로딩 그림 (w = 가로 1920×1080 · t = 세로 1080×1920). 비어 있으면 그림 없이 막대만
export const LOAD_SLOTS = ['load-w1', 'load-w2', 'load-w3', 'load-w4', 'load-t1', 'load-t2', 'load-t3', 'load-t4'] as const;
export const LOAD_SIZE = { w: [1920, 1080], t: [1080, 1920] } as const;
// bld-* = 움직이지 않는 고유 건물의 도트 그림 (우주새 낮·밤, 베스크 대부소). 캐릭터처럼 그려서 갈아 끼운다
export const SPRITE_SLOTS = ['sprite-miss-hwang', 'sprite-hwanghon', 'sprite-parrot', 'sprite-parrot-up', 'sprite-besk', 'sprite-talus', 'sprite-bulda', 'sprite-maskgirl', 'sprite-yunae-teen', 'sprite-yunae-20s', 'sprite-yunae-30s', 'sprite-goat-king', 'sprite-vendor-butcher', 'sprite-vendor-junk', 'sprite-vendor-water', 'sprite-vendor-medic', 'sprite-vendor-trader', 'sprite-vendor-arms', 'sprite-vendor-hotel', 'sprite-vendor-smith', 'sprite-vendor-tailor', 'bld-ujusae', 'bld-ujusae-night', 'bld-ujusae-heaven', 'bld-loan', 'bld-hell-1', 'bld-hell-2', 'bld-hell-3', 'bld-hell-4', 'bld-hell-5', 'bld-hell-6', 'bld-hell-7', 'bld-hell-8', 'bld-hell-9', 'bld-hell-10', 'bld-hell-11', 'bld-hell-12', 'bld-hell-13'] as const; // 60차 3단계 후속: 유황새 6~13층도 도트 칸 (초상 탭에 섞여 있던 것)
export type PortraitSlot = (typeof PORTRAIT_SLOTS)[number];
/** 251차 scene-* = 이벤트 장면 그림 (화면 가득 · 대화창이 아래에 겹친다). 가로 그림 한 장 — 세로 화면에서는 가운데를 보이고 둘레는 흐린 같은 그림으로 채운다 */
export const SCENE_SLOTS = ['scene-yw-wake'] as const;
export const isSceneSlot = (s: string) => s.startsWith('scene-');
/** 170차 캐릭터 이미지: 반신 = 위의 인물 칸 (대화창 · 살펴보기 그림) · 전신 = full-* (주요 인물 컨셉 아트 — 살펴보기에서 '전신'으로 크게) */
export const FULL_CHARS = ['magwi', 'miss-hwang', 'yellow-wing', 'hwanghon', 'luen', 'pashar', 'goat-king', 'changer', 'kaldrek', 'succubus', 'rsuccubus', 'accubus', 'besk', 'talus', 'grandpa', 'bulda', 'yunae', 'kwonsa', 'maskgirl', 'grete', 'clavis', 'luka', 'tempo', 'firefly', 'mollo', 'nameless', 'regal', 'starcounter', 'noeul', 'parlo', 'harden', 'chansaem', 'imado', 'dumi', 'mora', 'onsa'] as const;
export type FullChar = (typeof FULL_CHARS)[number];
export const isFullSlot = (s: string) => s.startsWith('full-');
/** 170차 후속: 살펴보기의 반신 칸 → 전신 칸 (유내는 시절별 · 20대는 공통 칸) · 전신이 없는 인물이면 null */
export function fullOf(slot: string): PortraitSlot | null {
  if (slot === 'yunae-teen') return 'full-yunae-teen';
  if (slot === 'yunae-30s') return 'full-yunae-30s';
  if (slot === 'yunae-20s') return 'full-yunae';
  return (FULL_CHARS as readonly string[]).includes(slot) ? (`full-${slot}` as PortraitSlot) : null;
}

/** 기본 그림이 있는 칸 (없는 칸은 관리자가 올리기 전까지 그림 없이 대화한다) */
export const DEFAULT_PORTRAITS: Partial<Record<PortraitSlot, string>> = {
  magwi: 'portraits/magwi.webp', // 228차 천궁대 양궁장 천사 마귀 (사용자 반신 그림: 흐트러진 짙은 갈색 올림머리 · 금 후광 · 흰 날개 · 금테 상아빛 갑옷 · 긴 활)
  'full-magwi': 'portraits/full-magwi.webp', // 228차 마귀 전신 (사용자 그림)
  'miss-hwang': 'portraits/miss-hwang.webp',
  'yellow-wing': 'portraits/yellow-wing.webp',
  hwanghon: 'portraits/hwanghon.webp',
  luen: 'portraits/luen.webp', // 천국 환생관 루엔 (사용자 컨셉 아트: 흰 머리·별 가시 후광·날개·등불)
  pashar: 'portraits/pashar.webp',
  'goat-king': 'portraits/goat-king.webp', // 31차 염소대왕 (사용자 그림: 판관 모자 · 숫양 뿔 · 검붉은 관복 · 옥좌에 기대 턱을 괸 모습)
  parlo: 'portraits/parlo.webp', // 109차 지옥 1층 밀수업자 파를로 (사용자 그림: 크림 베이지 정장 · 무늬 넥타이 · 검은 곱슬머리 · 콧수염 · 입에 문 담배)
  kwonsa: 'portraits/kwonsa.webp', // 103차 서울 옛 동네의 한 권사 (사용자 그림: 남색 재킷 · 흰 셔츠 · 뒤로 틀어 올린 머리)
  harden: 'portraits/harden.webp', // 141차 12층 법관 문지방 하르덴 (사용자 그림: 검은 머리 · 숫양 뿔 · 개의 귀 · 호박빛 눈 · 송곳니 · 금실 가시덩굴의 검은 법복)
  rsuccubus: 'portraits/rsuccubus.webp', // 170차 13층 아래 배급 서큐버스 (사용자 반신 그림)
  'full-rsuccubus': 'portraits/full-rsuccubus.webp', // 170차 배급 서큐버스 전신 컨셉 (사용자 그림)
  kaldrek: 'portraits/kaldrek.webp', 'full-kaldrek': 'portraits/full-kaldrek.webp', // 342차 재정국 과장 칼드렉 (사용자 그림: 반신 · 전신)
  mora: 'portraits/mora.webp', 'full-mora': 'portraits/full-mora.webp', // 332차 지옥 16층 모라 (사용자 그림: 반신 · 전신)
  onsa: 'portraits/onsa.webp', 'full-onsa': 'portraits/full-onsa.webp', // 332차 어비스의 사도 온사 (사용자 그림: 반신 · 전신)
  imado: 'portraits/imado.webp', // 216차 지옥 15층 밀수꾼 이마도 (사용자 반신 그림: 헝클어진 짙은 갈색 머리 · 짧은 수염 · 너덜너덜한 흙빛 겉옷)
  'full-imado': 'portraits/full-imado.webp', // 216차 이마도 전신 (사용자 그림: 정강이까지 내려오는 찢긴 겉옷 · 가죽 허리띠 · 낡은 장화)
  'scene-yw-wake': 'scenes/yw-wake.webp', // 251차 천국에 처음 닿아 오두막 침대에서 깨어날 때 — 황색날개가 들여다본다 (사용자 그림 1536×1024)
  maskgirl: 'portraits/maskgirl.webp', // 25차 지옥 1층 마스크 팔이 소녀 (사용자 컨셉 아트: 연료통 둘·화염방사기·검은 마스크 바구니) // 지옥 환생관 파샤르 (사용자 컨셉 아트: 잿빛 머리·검은 망토 코트·장부와 깃펜)
};

let overrides: Promise<Partial<Record<PortraitSlot, string>>> | null = null;
/** 343차: 관리자가 맞춘 얼굴 자리 (칸 → [x, y, 네모 한 변]) */
let faces: Record<string, [number, number, number]> = {};
let missed = false; // 110차: 관리자 그림 목록을 받지 못했다 (느린 망 · 시간 넘김) — 다음에 다시 묻는다

let fresh = false; // 343차: 관리자 페이지는 가장자리 캐시를 건너뛴다
function fetchOverrides(): Promise<Partial<Record<PortraitSlot, string>>> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 6000);
  missed = false;
  return fetch(fresh ? `api/portraits?fresh=${Date.now()}` : 'api/portraits', { signal: ctl.signal })
    .then((r) => { if (!(r.ok && (r.headers.get('content-type') ?? '').includes('json'))) { missed = true; return { slots: {} }; } return r.json(); })
    .then((j: { slots?: Record<string, string>; faces?: Record<string, [number, number, number]> }) => { if (!missed) faces = j.faces ?? {}; return (j.slots ?? {}) as Partial<Record<PortraitSlot, string>>; })
    .catch(() => { missed = true; return {}; })
    .finally(() => clearTimeout(timer));
}

/** 그 인물의 지금 그림 주소. 없으면 null (27차: 유내의 나이별 칸이 비면 공통 '유내' 칸으로) */
export async function portraitUrl(slot: PortraitSlot): Promise<string | null> {
  overrides ??= fetchOverrides();
  const o = await overrides;
  if (missed) overrides = null; // 110차: 한 번 못 받으면 그 판 내내 관리자가 올린 그림(무명의 기록관 등) 대신 기본 그림 · 그림 없음이던 것 — 다음 대화에서 다시 받는다
  const url = o[slot] ?? DEFAULT_PORTRAITS[slot] ?? null;
  if (!url && slot.startsWith('yunae-')) return o.yunae ?? DEFAULT_PORTRAITS.yunae ?? null;
  if (!url && slot.startsWith('full-yunae-')) return o['full-yunae'] ?? DEFAULT_PORTRAITS['full-yunae'] ?? null; // 170차 후속: 유내 시절별 전신이 비면 공통 전신으로
  return url;
}

/** 343차: 관리자가 이 칸의 얼굴 자리를 맞춰 두었나 (유내의 나이별 칸이 비어 공통 그림을 쓰면 공통 칸의 자리로) */
/** 관리자 페이지: 방금 바꾼 그림 · 자리를 다시 받게 */
export function forgetOverrides() { overrides = null; fresh = true; }
export async function faceOver(slot: PortraitSlot, url: string): Promise<[number, number, number] | null> {
  const o = (await (overrides ?? Promise.resolve({}))) as Partial<Record<PortraitSlot, string>>;
  const own = o[slot] ?? DEFAULT_PORTRAITS[slot];
  return (own === url ? faces[slot] : slot.startsWith('yunae-') ? faces.yunae : undefined) ?? null;
}

/** 대화가 열리기 전에 미리 받아 둔다 */
export function preloadPortrait(slot: PortraitSlot) {
  portraitUrl(slot).then((u) => {
    if (u) new Image().src = u;
  });
}
