// Heaven's Manual — 1단계: 우주새 상점(첫 장면, 무작위 처음 모습) → "나는 누구였지" → 이번 생의 모습 → 수쿰빗 거리
// 1단계-B: 대상 메뉴와 싸움, 체력·위험 상태·차 사고, 돈 줍기와 노동, 가방(먹기·장착), 죽음과 심판, 다시 우주새에서 눈뜨기
import { savePng, recordGif, saveBlob, stamp } from './capture.ts'; // 151차
import { X151 } from './i151.ts';
import { X163 } from './i163.ts';
import { X164 } from './i164.ts'; // 164차 파리 도시 체계
import { X165 } from './i165.ts'; // 165차 택시 기사 · 난간 너머
import { locustOn } from './locust164.ts'; // 164차 사막메뚜기
import { FB_REAL } from './fbreal.ts'; // 166차: 서버와 같은 표
import { X153 } from './i153.ts';
import { X154, type DeathWhy } from './i154.ts';
import { X156 } from './i156.ts';
import { realTemp, hellTemp, indoorTemp, weakHvac, heatSev, coldSev, strain as tempStrain, fireChance, tempBand, tempText, DRINK, WATERISH, type TempCity } from './temp.ts';
import './canvasfix.ts'; // 29차: 맨 먼저 — 2D 캔버스를 메모리 쪽에
import { Application } from 'pixi.js';
import './style.css';
import { WorldScene, ATK_INTERVAL, BOSS_BACK_S, SEOUL_WAGE, WAGE_PER_HOUR, type WorldHooks, type Stance, type RemoteInfo, setGfxCompat, gfxCompat, gfxSelfTest, fireflyFloor, gkPatrolFloor, setInvadeForce } from './world.ts';
import { ShopRoom, type ShopTarget } from './shoproom.ts';
import { Dialog } from './dialog.ts';
import { openLookPanel, lookPanelInsets, type WearOpt, type LookPick } from './lookpanel.ts';
import { itemHint } from './itemhints.ts';
import { NATIONS, nationById, nationName, isForeignIn, deviceNation, FOREIGN_WAGE, FOREIGN_INTEREST, VISA_FEE, VAT_RATE, type City as NatCity } from './nation.ts';
import { WON_RATE, ITEMS, ARMOR_SLOT, STORES, menuFor, itemByKey, iconFor, itemIcon, itemGroup, effectText, priceText, moneyText, setCurrency, wonify, wonRate, cashText, HKD_RATE, EUR_RATE, HELL_FOOD, isGurmaFood, armorMat, type ArmorMat, rollLoot as rollHellLoot, type ItemDef, type ItemCat } from './items.ts';
import * as net from './net.ts';
import { renderAd, fitAdImage, AD_W, AD_H, drawAdGuide } from './billboard.ts';
import { startGameCfg, bankRates, dropCfg, xchCfg, xchW, hungerCfg } from './gamecfg.ts';
import { preloadPortrait, portraitUrl, type PortraitSlot, fullOf } from './portraits.ts';
import { loadingShow, loadingProgress, loadingHide, loadingDrop, preloadLoadingArt } from './loading.ts';
import { sukhumvitTestZone, decodeZone, walkable, tileAt, buildingFront, designateMafia, sealPockets, type Zone, type Building, type InteriorInfo } from './zone.ts';
import { streetReady, parisReady } from './street.ts';
import { ARRIVALS, rollArrival, arrivalLook, type Arrival, type Look, type Outfit } from './character.ts';
import { t, lang, setLang, LANGS, dictFor, type Lang } from './i18n.ts';
import { X168 } from './i168.ts';
import { X169, X169d, COP_STATION, PARIS_FINE_EUR } from './i169.ts';
import { load, save, freezeSaves, syncBank, bankCityOf, type Slot, type Stash, type BankCity } from './state.ts';
import { X156b, nationalTax, REBIRTH_LEVY, TAX, type Illness, type TaxKey } from './i156b.ts';
import { X157 } from './i157.ts';
import { fieldHpMul, cashFloorMul, hellZone, hymnNave, OPEN_FLOORS, floorDef, MONSTERS, GUARDS, TOLL, ATONE_GOAL, GURMA_FULL, GURMA_NAP_MS, setRaidForce, FLOORS, FIELD_BOSS, FLOOR_PAIN } from './hell.ts';
import type { HellVendor } from './zone.ts';
import { interiorZone, roomKind as roomKindOf, canEnter, voidZone, drawFurn, setAdminVisit, setOwnerVisit, setHeavenVisit, streetSeller, MALL_FLOORS, setMallFloor, isMall, deptName } from './interior.ts';
import { heavenZone, HEAVEN_ID, heavenPriceMul, heavenMeta, TAXI_STOPS } from './heavenworld.ts';
import { barrierProps } from './barrier.ts';
import { postingAt, airportPosting, airportKey, drainOf, bKey, postHour, JOBS, JOB_HOUR_SEC, SHIFT_SEC, OFF_MS, BAN_MS, PASS_P, DAY_GAP_MS, FATIGUE_CAP, FATIGUE_WORK_MAX, OT_FAT_MUL, OT_END_FAT, PASS_TXT, FAIL_TXT, QUIT_TXT, SHORT_TXT, type JobKind } from './jobs.ts';
import { designateHomes, HOME_PRICE, FURN, furnByKey, hutFixed, HUT_W, HUT_H, furnRects, placeFits, migratePlace, setPlace, type FurnDef, type Place, type PRect, type EstateCity } from './home.ts';
import { borderZone } from './border.ts';
import { isNpcName } from './npcnames.ts';
import { LB } from './lobby123.ts';
import { X124, faithAngel } from './i124.ts';
import { X125 } from './i125.ts';
import { X126, TREATS } from './i126.ts';
import { X127, PARROT_FEEDS, FEED_OF_CITY } from './i127.ts';
import { X128 } from './i128.ts';
import { X129 } from './i129.ts';
import { X130 } from './i130.ts';
import { X131 } from './i131.ts';
import { X132 } from './i132.ts';
import { X135 } from './i135.ts';
import { X138 } from './i138.ts';
import { X139 } from './i139.ts';
import { X140 } from './i140.ts';
import { X141 } from './i141.ts';
import { X142 } from './i142.ts';
import { TRAITS, TX as TRAIT_TX, TRASH_DEATHS, traitDef, isTrait, rollTrait, traitPrice, bornHpRange, rollBornHpIn, wageMul, hireP, atkBonus, defBonus, isMeat, pickChance, stealMul, type TraitDef } from './traits.ts';
import { TWO, DOT3 } from './sprites.ts';
import { buildingName, buildingSub, hasBank, nameSeoulBanks, bankName, tagLandmarks, designatePost, designateWorship, designateCowboy, designateLaw, designateCityTop, deptOf, signName, signNameZh2, mainPoi, thaiBankSign } from './names.ts';
import { LANDMARKS } from './landmarks.ts';
import { bangkokClock, cityClock, gameClock, dayName, worshipDay, msToWorship, WORSHIP_DAY, GAME_SPEED, calendar, calShort } from './clock.ts';
import { planLife, ageAt, stageOf, sickNow, ILL_GROUP, type Sick } from './life.ts';
import { X158, type RoofCity } from './i158.ts';
import { X160 } from './i160.ts';
import { unlockAudio, isMuted, setMuted, plunge, chime } from './sfx.ts';
import { playOpening, playLogo } from './opening.ts';
import { succLines, succRegion } from './i170s.ts';
import { X170c } from './i170c.ts';
import { X170j } from './i170j.ts';
import { X170w } from './i170w.ts';
import { X172, HOSTEL_FEE } from './i172.ts';
import { initSocial, setLootReq, partyInvite, tradeInvite, splitCash, rollLoot, refreshParty, tradePeerGone, partyNow } from './social.ts';
import { hellPassage, heavenPassage, borderPassage, type Passage } from './passage.ts';
import { artUrl } from './art.ts';
import { openScrawl } from './scrawl.ts';
import { openTelescope } from './telescope.ts';
import { openCityView } from './cityview.ts';
import { playArcade } from './arcade.ts';
import * as sfx from './sfx.ts';
import { bgmMode, setBgmMode, setIndoor, bgmVolume, setBgmVolume, type BgmMode } from './bgm.ts';
import * as bgm from './bgm.ts';
import { startHymn, stopHymn } from './hymn.ts';
import { CRIT_MULTIPLIER, karmaDropChance, DONATION_DAILY_CAP, enhDmgMul, enhOddsFor, hellEntryShare, rebirthShare, faithDropMul, hellSaveChance, HELL_SAVE_COOLDOWN_MIN, critChance, agiDodge, statDamage, applyDeed, karmaPoints, fmtKarma, armorClass, addSoulExp, judge, evilRatio, HELL_START, prayerAnswerChance, restRegenPerMinute, isDanger, DEED_TABLE, newStats, soulExpToNext, maxHp as maxHpFor, enhOdds, fmtOdds, resurrectionChance, RESURRECTION_COOLDOWN_H, POINTS_PER_RANK, STAT_KEYS, STAT_MAX, type DeedKey, type StatKey } from '../../../packages/shared/src/rules.ts';

const state = load();
// 123차: 로그아웃(또는 세션 만료)된 계정의 삶이 기기에 남아 손님처럼 이어지던 것 — 그 삶은 서버에 있으니 기기를 비우고 처음 화면(오프닝 문)부터
{
  let last = '';
  try { last = localStorage.getItem('heavensmanual.lastacc') ?? ''; } catch { /* 무시 */ }
  if (!net.account() && last && net.syncedAt()?.u === last) {
    const lang0 = state.lang;
    for (const k of Object.keys(state)) delete (state as unknown as Record<string, unknown>)[k];
    Object.assign(state, { visits: 0, lang: lang0 });
    net.forgetDevice();
    try { localStorage.removeItem('heavensmanual.lastacc'); } catch { /* 무시 */ }
    save(state);
  }
}

/**
 * 36차 유령 누르기 막기: 휴대폰은 손가락을 뗀 뒤 같은 자리에 '클릭'을 한 번 더 보낸다. 그 사이 대사가 넘어가며 선택지·메뉴가
 * 손가락 밑에 새로 뜨면, 누르지도 않은 단추가 눌린다 (베스크 '1000닢 빌리기'가 저절로 눌리던 것).
 * 단추는 손가락이 그 단추 위에서 눌렸을 때만 눌린 것으로 친다 (키보드로 누른 것은 그대로)
 */
{
  // 114차: 두 번 · 세 번 누르기(더블 클릭 · 더블 터치)의 뒷 누름이, 앞 누름 때문에 막 새로 뜬 단추(구매 확인 · 다른 줄 · 강화 선택지)를 누르지 않게.
  //   ① 화면에 붙은 지 0.23초가 안 된 단추는 누르지 않는다 (사람 눈엔 띄지 않는 짧은 틈)
  //   ② 잇달아 누르는 동안(앞 누름과 0.3초 안) 새로 뜬 단추도 누르지 않는다 — 세 번을 빠르게 눌러도 화면이 바뀌기 전의 누름까지만 친다.
  //      잠깐 손을 멈췄다(0.3초) 누르면 그때부터는 새 화면의 단추가 눌린다
  let downEl: Element | null = null, downOk = true, lastDownT = -1e9, burstT = -1e9;
  const born = new WeakMap<Node, number>();
  new MutationObserver((ms) => { const now = performance.now(); for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) born.set(n, now); }).observe(document.documentElement, { childList: true, subtree: true });
  const bornOf = (el: Element) => { let t = 0; for (let n: Element | null = el; n && n !== document.body; n = n.parentElement) t = Math.max(t, born.get(n) ?? 0); return t; };
  const FRESH_MS = 230, BURST_MS = 300;
  document.addEventListener('pointerdown', (e) => {
    const now = performance.now();
    if (now - lastDownT > BURST_MS) burstT = now; // 손을 멈췄다가 다시 누르기 시작했다
    lastDownT = now;
    downEl = e.target as Element;
    const b = downEl?.closest?.('button, .menu-item, [role="button"]');
    const bt = b ? bornOf(b) : 0;
    // 위쪽 상태창(#hud)은 값이 바뀔 때마다 통째로 다시 그려진다 — 늘 그 자리에 있는 단추라 이 규칙에서 뺀다 (소지품 · 설정 · PK가 싸우는 중에 안 눌리지 않게)
    downOk = !b || !!b.closest('#hud') || (now - bt >= FRESH_MS && bt <= burstT);
    if (!downOk) { e.stopPropagation(); e.preventDefault(); } // 누르는 즉시 움직이는 단추(수량 +/−)도 함께
  }, true);
  document.addEventListener('click', (e) => {
    if (!e.isTrusted || e.detail === 0) return;
    const b = (e.target as Element | null)?.closest?.('button, .menu-item, [role="button"]');
    if (!b) return;
    if (downEl && b.contains(downEl) && downOk) return;
    e.stopPropagation();
    e.preventDefault();
  }, true);
}
if (state.realm === 'ghost') { state.realm = 'border'; delete state.pos; } // 24차: 귀신은 없어졌다 — 떠돌던 영혼은 경계의 해변으로
if (state.lang) setLang(state.lang);
// 시험용: ?newlife 는 새 영혼으로 다시 시작, ?form=raincoat 처럼 처음 모습을 고정
const params = new URLSearchParams(location.search);
const forced = params.get('form') as Arrival | null;
// 122차 환생 특성: 예전 저장(시험 캐릭터)은 주사위로 하나 · 타고난 체력이 특성의 폭을 벗어나면 그 폭 안에서 다시 굴린다
if (!isTrait(state.trait)) state.trait = rollTrait();
{ const [lo, hi] = bornHpRange(state.trait); if (state.bornHp !== undefined && (state.bornHp < lo || state.bornHp > hi)) state.bornHp = rollBornHpIn([lo, hi]); }
if (params.has('newlife') || (forced && ARRIVALS.includes(forced))) newLife(forced && ARRIVALS.includes(forced) ? forced : undefined);
if (!state.look && !state.arrival) newLife();
// 63차: 지역(과 돈 단위)을 아직 고르지 않았으면 — 태국어면 방콕(바트), 그 밖의 말이면 서울(원)
const defaultRegion = () => (lang() === 'th' ? 'bkk' : 'seoul');
if (!state.look && !state.region) state.region = defaultRegion();
// 98차: 국적 — 예전 저장은 지금 사는 도시의 국민으로 (갑자기 외국인이 되어 일당 · 이자가 깎이지 않게). 한 번 알린다
if (state.look && !state.nation) { state.nation = state.region === 'seoul' ? 'kr' : 'th'; state.natNoticed = false; }
// 156차(3): 예전 통장은 지금 나라 은행의 통장 · 이 몸이 태어난 때를 모르면 오늘부터 (병은 오늘부터 센다)
syncBank(state);
if (state.look && !state.bornAt) state.bornAt = Date.now();
ensureLife(); // 158차: 예전 몸에도 생애를 정해 준다 (태어난 때부터 1~3년)
if (state.natNoticed === false) setTimeout(() => { if (!state.nation) return; toast(t().natNoticed.replace('{n}', nationName(state.nation, lang())), 'good'); state.natNoticed = true; save(state); }, 5200);
state.soul ??= { rank: 1, exp: 0 };
state.soul.stats ??= newStats();
migrateDura();
migrateHlost();
// 44차: 지금까지 쌓인 베스크의 빚을 한 번 지운다 (갚기가 너무 힘들었다) — 미납귀도 돌아간다
if (!state.debtReset44) { if ((state.debt ?? 0) > 0) setTimeout(() => toast(t().debtWiped, 'good'), 2500); state.debt = 0; delete state.loans; state.debtReset44 = true; }
save(state);
const stats = () => (state.soul!.stats ??= newStats());
/** 147차: 눈물 젖은 빵의 신앙 +1 (3시간) — 싸움 · 확률에 쓰는 값 (찍은 포인트는 그대로) */
const tearOn = () => (state.tearUntil ?? 0) > Date.now();
const effStats = () => (tearOn() ? { ...stats(), fai: stats().fai + 1 } : stats());
const soulRank = () => state.soul?.rank ?? 1;
/** 62차: 몸마다 타고난 체력 901~999 — 예전 저장은 처음 한 번 뽑는다 */
const bornHp = () => (state.bornHp ??= rollBornHpIn(bornHpRange(state.trait))); // 122차: 특성의 폭 안에서
const maxHp = () => maxHpFor(stats().vit, soulRank(), bornHp()); // 55차: 생명력 > 영격

/** 45차: 세계를 건널 때 지갑을 바꿔 낀다 — 천국 돈은 천국에만, 현실 돈은 현실에만 (관리자 시찰로 오가도 섞이지 않게) */
type RealmName = 'real' | 'ghost' | 'hell' | 'heaven' | 'border';
function setRealm(to: RealmName) {
  const from = (state.realm ?? 'real') as RealmName;
  if (from === to) return;
  if (state.phone?.forgot) { if (to === 'hell') delete state.phone.forgot.gk; if (to === 'heaven') delete state.phone.forgot.hv; } // 156차(3): 다시 만나면 번호가 다시 생긴다
  if (to === 'heaven') state.heavenTrip = (state.heavenTrip ?? 0) + 1; // 55차: 천국행마다 스탯을 한 번 다시 빚을 수 있다
  const w = (state.wallets ??= {});
  if (from === 'real' || from === 'heaven') w[from] = state.wallet ?? 0;
  if (to === 'real' || to === 'heaven') { state.wallet = w[to] ?? 0; delete w[to]; }
  state.realm = to;
}
/** 새 생: 처음 모습을 뽑고, 이번 생의 것(돈·가방·업)은 비운다. 영혼(영격)은 남는다 */
function newLife(kind?: Arrival) {
  const k = kind ?? rollArrival();
  state.arrival = { kind: k, look: arrivalLook(k) };
  delete state.look;
  delete state.worn; // 56차: 입던 옷은 지난 생에 두고 간다
  state.wallet = 0;
  delete state.nation; delete state.vat; // 98차: 국적은 새 생에 다시 정한다
  delete state.wallets; // 45차: 지난 생의 지갑(천국 돈 포함)은 남지 않는다
  // 26차: 세계를 건너도 몸에 남는 물건(검은 마스크)은 새 생에도 그대로 · 100차 밀수품도
  const cross = (k: string) => !!itemByKey(k)?.cross || !!itemByKey(k)?.smug;
  // 54차: 지난 생에 몸에 지녔던 것 몇 점을 기억해 둔다 (천국 쓰레기장 더미에서 가끔 다시 나온다)
  { const past = Object.values(state.equip ?? {}).filter((k): k is string => !!k && !itemByKey(k)?.cross).map((k) => k.replace(/^hv:/, '')).filter((k) => !!itemByKey(k) && !itemByKey(k)!.hell);
    if (past.length) state.pastItems = [...(state.pastItems ?? []), ...past].slice(-12); }
  // 45차: 천국의 물건은 어디에도 맡겨지지 않고 사라진다 (환생하면 다 사라진다)
  for (const k of Object.keys(state.bag ?? {})) if (itemByKey(k)?.heaven) delete state.bag![k];
  for (const [slot, k] of Object.entries(state.equip ?? {})) if (k && itemByKey(k)?.heaven) delete state.equip![slot as Slot];
  const keepBag: Record<string, number> = {}, keepEq: Partial<Record<Slot, string>> = {};
  for (const [k, n] of Object.entries(state.bag ?? {})) if (n > 0 && cross(k)) keepBag[k] = n;
  for (const [slot, k] of Object.entries(state.equip ?? {})) if (k && cross(k)) keepEq[slot as Slot] = k;
  state.bag = keepBag;
  state.equip = keepEq;
  state.ammo = 0;
  state.arrows = 0;
  delete state.quiver;
  state.bornHp = rollBornHpIn(bornHpRange(state.trait)); // 62차: 새 몸은 새 체력을 타고난다 · 122차: 특성의 폭 안에서 (특성은 newLife 전에 정한다)
  state.hp = maxHpFor(state.soul?.stats?.vit ?? 1, state.soul?.rank ?? 1, state.bornHp);
  state.deeds = { good: 0, evil: 0 };
  state.visits = 0;
  state.bornAt = Date.now(); state.illChk = Date.now(); // 156차(3): 이 몸이 태어난 때 (드문 병사는 이때부터 센다)
  delete state.life; delete state.inj; ensureLife(); // 158차: 새 몸의 나이 · 죽음의 날
}
/** 158차: 이 몸의 생애가 아직 없으면 정한다 (병은 그 나이로 고른다) */
function ensureLife() {
  if (state.life || !state.bornAt) return;
  state.life = planLife(state.bornAt, (age) => pickIllness(age));
}
/** 158차: 지금 나이 (현실의 살아 있는 몸만) */
const ageNow = () => (state.life && state.bornAt ? (net.account()?.admin ? Math.min(34, state.life.age0) : ageAt(state.life, state.bornAt)) : null); // 159차: 관리자는 늘 청년 (늙지 않는다)
/** 158차: 지금 병세 (현실의 살아 있는 몸에서만 잠근다) */
const sickHere = (): Sick | null => (realm() === 'real' && state.look && !net.account()?.admin ? sickNow(state.life) : null); // 159차: 관리자는 병의 전조도 없다
const sickLock = () => sickHere()?.frac ?? 0;
const injLock = () => (realm() === 'real' ? state.inj ?? 0 : 0);
/**
 * 44차 화살통: 시위에 건 화살(state.arrows · arrowKey) 말고 다른 종류는 화살통(state.quiver)에. 장비 칸(화살)을 누르면 바꿔 걸 수 있다.
 * 86차: 새로 산(주운) 화살은 화살통으로 — 시위에 건 화살은 그대로 둔다. 시위가 비었거나(이 세계에서 못 쓰는 화살 포함) 같은 화살이면 시위에.
 *   nock = 시위에 바꿔 걸기 (장비 칸에서 고를 때 · 다 쏘아 다음 화살을 걸 때)
 */
function addArrows(k: string, n: number, nock = false) {
  const cur = state.arrowKey;
  if (!nock && cur && cur !== k && (state.arrows ?? 0) > 0 && worldOk(itemByKey(cur))) { (state.quiver ??= {})[k] = (state.quiver[k] ?? 0) + n; return; }
  if (cur && cur !== k && (state.arrows ?? 0) > 0) { (state.quiver ??= {})[cur] = (state.quiver[cur] ?? 0) + (state.arrows ?? 0); state.arrows = 0; }
  if (cur !== k && state.quiver?.[k]) { state.arrows = (state.arrows ?? 0) + state.quiver[k]; delete state.quiver[k]; }
  state.arrowKey = k;
  state.arrows = (state.arrows ?? 0) + n;
}
/** 86차: 화살 이름에서 묶음 수를 뺀다 ('흑요석 화살 100대' → '흑요석 화살') — 시위에 건다는 말에는 묶음 수가 어색하다 */
const arrowName = (k: string) => itemByKey(k).name[lang()].replace(/\s*(?:×\s*\d+|\d+\s*(?:대|ดอก))$/u, '');
function switchArrows(k: string) {
  const n = state.quiver?.[k] ?? 0;
  if (n <= 0) return;
  addArrows(k, 0, true);
  world?.setGear(gear()); save(state); renderBag(); renderAmmo();
  const nm = arrowName(k);
  toast(t().arrowSwitched.replace('{item}을(를)', nm + eulReul(nm)).replace('{item}', nm));
}
/** 86차: 시위의 화살을 다 쏘면 화살통에 남은 화살(이 세계에서 쓸 수 있는 것 · 가장 많은 것)을 저절로 건다. 걸었으면 true */
function nockNext(silent = false): boolean {
  if ((state.arrows ?? 0) > 0) return true;
  const next = Object.entries(state.quiver ?? {}).filter(([k, n]) => n > 0 && worldOk(itemByKey(k))).sort((a, b) => b[1] - a[1])[0];
  if (!next) return false;
  addArrows(next[0], 0, true);
  if (silent) return true;
  const nm = arrowName(next[0]);
  toast(t().arrowSwitched.replace('{item}을(를)', nm + eulReul(nm)).replace('{item}', nm));
  queueMicrotask(() => { world?.setGear(gear()); renderAmmo(); if (document.querySelector('.bag-panel')) renderBag(); });
  return true;
}
// ───────────────────────── 48차 화살·탄약: 가방에 보이고 · 팔리고 · 무게가 있다 ─────────────────────────
const isAmmo = (it: ItemDef | null | undefined) => !!it && (it.note === 'arrows' || it.note === 'ammo' || it.note === 'rifleammo');
/** 한 묶음에 든 수 (가게에서 사는 단위) */
const ammoBundle = (it: ItemDef) => it.qty ?? (it.note === 'arrows' ? 20 : it.note === 'rifleammo' ? 10 : 12);
/** 104차: 팔 때 한 묶음 — 화살은 10대씩 (100대 한 묶음으로만 팔려 99대 아래는 팔 수 없던 것) · 탄약은 상자째 */
const ammoSellLot = (it: ItemDef) => (it.note === 'arrows' ? Math.min(10, ammoBundle(it)) : ammoBundle(it));
/** 한 발 무게: 화살 0.05 · 권총 탄 0.03 · 소총 탄 0.06 — 가볍지만 끝없이 들 수는 없다 */
const ammoUnitW = (it: ItemDef) => (it.note === 'arrows' ? 0.02 : it.note === 'rifleammo' ? 0.06 : 0.03); // 48차: 화살은 생계형 — 칼 한 자루가 닳는 동안의 절반쯤 쏠 만큼(약 900대 = 18) 들 수 있게. 총알은 무겁고 비싼 소비재
/** 가진 낱개 수 (권총 탄은 현실 탄 · 지옥 유황 탄환이 한 주머니) */
function ammoHave(it: ItemDef): number {
  if (it.note === 'arrows') return (state.arrowKey === it.key ? state.arrows ?? 0 : 0) + (state.quiver?.[it.key] ?? 0);
  if (it.note === 'rifleammo') return state.rifle ?? 0;
  if (it.note === 'ammo') return (it.hell ? inHell() : !inHell()) ? state.ammo ?? 0 : 0;
  return 0;
}
function ammoTake(it: ItemDef, units: number) {
  if (it.note === 'arrows') {
    let left = units;
    const q = state.quiver?.[it.key] ?? 0;
    const fromQ = Math.min(q, left); if (fromQ) { state.quiver![it.key] = q - fromQ; if (!state.quiver![it.key]) delete state.quiver![it.key]; left -= fromQ; }
    if (left > 0 && state.arrowKey === it.key) state.arrows = Math.max(0, (state.arrows ?? 0) - left);
  } else if (it.note === 'rifleammo') state.rifle = Math.max(0, (state.rifle ?? 0) - units);
  else state.ammo = Math.max(0, (state.ammo ?? 0) - units);
}
/** 104차: 화살 · 탄약을 몸에 더한다 (ammoTake의 반대 — 우리에서 꺼낼 때) */
function ammoGive(it: ItemDef, units: number) {
  if (units <= 0) return;
  if (it.note === 'arrows') { if (state.arrowKey === it.key || !state.arrowKey) { state.arrowKey = it.key; state.arrows = (state.arrows ?? 0) + units; } else { (state.quiver ??= {})[it.key] = (state.quiver[it.key] ?? 0) + units; } }
  else if (it.note === 'rifleammo') state.rifle = (state.rifle ?? 0) + units;
  else state.ammo = (state.ammo ?? 0) + units;
}
/** 화살·탄약 종류 (이 세계 것 · 가진 것) */
function ammoKinds(): ItemDef[] {
  const keys = new Set<string>([state.arrowKey ?? '', ...Object.keys(state.quiver ?? {}), inHell() ? 'hshot' : 'ammo', 'rifleammo'].filter(Boolean));
  return [...keys].map((k) => itemByKey(k)).filter((it) => it && isAmmo(it) && ammoHave(it) > 0);
}
/** 지금 장비 칸에 걸린 것인가 (든 무기가 쓰는 종류 · 빼 두지 않았을 때) */
function ammoLoaded(it: ItemDef): boolean {
  if (state.unloaded) return false;
  const w = state.equip?.weapon ? itemByKey(state.equip.weapon) : null;
  if (it.note === 'arrows') return w?.note === 'needsArrows' && state.arrowKey === it.key;
  if (it.note === 'rifleammo') return w?.note === 'needsRifle';
  return w?.note === 'needsAmmo';
}
function ammoWeight() { let w = 0; for (const it of ammoKinds()) w += ammoHave(it) * ammoUnitW(it); return w; }
/** 지금 보이는 몸: 이번 생의 몸이 정해지기 전에는 처음 모습.
 *  76차: 상의 · 하의 칸에 낀 옷이 있으면 그 색으로 덧입는다 (빼면 원래 차림으로 돌아온다). 우비 · 환자복 같은 처음 옷은 벗고 평상복 */
const COSTUME_OUTFITS = new Set(['raincoat', 'patient', 'parrot', 'apron']);
const bodyLook = (): Look => {
  const b = state.look ?? state.arrival!.look, eq = state.equip;
  const topIt = eq?.top ? itemByKey(eq.top) : undefined;
  if (topIt?.costume) return { ...b, outfit: topIt.costume }; // 104차: 처음 차림 한 벌을 입었으면 몸 전체가 그 차림 (하의는 그 아래에 가린다)
  const tp = topIt?.clothes, bt = eq?.legs ? itemByKey(eq.legs)?.clothes : undefined;
  const sk = !!eq?.legs && itemByKey(eq.legs)?.sprite === 'skirt'; // 79차 식탁보 치마: 치마 밑은 검은 스타킹
  if (!tp && !bt && !sk) return b;
  const look: Look = { ...b, cols: { ...(b.cols ?? {}) } };
  if (look.outfit && COSTUME_OUTFITS.has(look.outfit)) look.outfit = 'casual';
  if (tp) (look.cols as Record<number, string>)[3] = tp.col;
  if (bt) (look.cols as Record<number, string>)[4] = bt.col;
  if (sk) (look.cols as Record<number, string>)[4] = '#2a2026';
  return look;
};
// 104차: 몸에 붙어 있던 처음 차림(환자복 · 앵무새 옷 · 우비)을 상의 칸의 한 벌로 바꿔 준다 — 상의 칸이 비었으면 입히고, 아니면 소지품에
if (state.look?.outfit && ['patient', 'parrot', 'raincoat'].includes(state.look.outfit)) {
  const cos = ITEMS.find((x) => x.costume === state.look!.outfit);
  if (cos) {
    const eq = (state.equip ??= {}), bag = (state.bag ??= {});
    bag[cos.key] = (bag[cos.key] ?? 0) + 1;
    if (!eq.top) eq.top = cos.key;
    state.look = { ...state.look, outfit: 'casual' };
    save(state);
  }
}
// 76차: 예전에 입던 옷 가게 옷(state.worn)은 소지품으로 돌려 상의 · 하의 칸에 낀다
if (state.worn) {
  const eq = (state.equip ??= {}), bag = (state.bag ??= {});
  for (const [part, k] of Object.entries(state.worn)) {
    if (!k || !itemByKey(k)) continue;
    bag[k] = (bag[k] ?? 0) + 1;
    const sl = part === 'top' ? 'top' : 'legs';
    if (!eq[sl]) eq[sl] = k;
  }
  delete state.worn;
  save(state);
}
// 80차: 79차 미리보기에만 있던 7층 사슬 티셔츠(h7chaintee)는 없앴다 — 가진 사람은 같은 상의 칸의 녹슨 사슬 속셔츠로 바꿔 준다
{
  const gone = (k: string | undefined) => !!k && /^h7chaintee(\+\d+)?$/.test(k), to = (k: string) => k.replace('h7chaintee', 'hchainshirt');
  if (Object.keys(state.bag ?? {}).some(gone) || Object.values(state.equip ?? {}).some(gone)) {
    const bag = (state.bag ??= {});
    for (const k of Object.keys(bag).filter(gone)) { const n = bag[k]; delete bag[k]; if (n > 0) bag[to(k)] = (bag[to(k)] ?? 0) + n; if (state.dura) delete state.dura[k]; }
    for (const [slot, k] of Object.entries(state.equip ?? {})) if (gone(k)) { state.equip![slot as Slot] = to(k!); if (!bag[to(k!)]) bag[to(k!)] = 1; }
    save(state);
  }
  // 105차: 보관 우리에 맡겨 둔 것도 바꿔 준다 (예전엔 우리 안에서 보이지 않는 채 칸만 차지했다)
  for (const v of Object.values(state.vault ?? {})) {
    if (!v) continue;
    const ks = Object.keys(v.bag).filter(gone);
    for (const k of ks) { const n = v.bag[k]; delete v.bag[k]; if (n > 0) v.bag[to(k)] = (v.bag[to(k)] ?? 0) + n; }
    if (ks.length) save(state);
  }
}
// 88차 템브라 → 에틸라: 틀에 끼워 두었던 파편은 돌려주고, 예전 '줌'으로 센 가루는 그램으로 (값을 맞춰 한 줌 = 2/3g, 올림)
if (!state.ethMig) {
  const bag = (state.bag ??= {});
  if ((state.tasm ?? 0) > 0) bag.tshard = (bag.tshard ?? 0) + (state.tasm ?? 0);
  delete state.tasm;
  if ((bag.tpowder ?? 0) > 0) bag.tpowder = Math.ceil(bag.tpowder * 2 / 3);
  state.ethMig = 1;
  save(state);
}
document.documentElement.lang = lang();

const ui = document.getElementById('ui')!;
const hud = document.getElementById('hud')!;
// 61차: 처리되지 않은 오류 — 관리자 화면에 첫 줄 (휴대폰에서 '멈춤'을 볼 때 원인을 알 수 있게)
{ let n = 0; const show = (m: string) => { if (n++ < 6 && net.account()?.admin) setTimeout(() => toast(`⚠ ${m.slice(0, 140)}`, 'evil'), 0); };
  addEventListener('error', (e) => show(String(e.message || e.error)));
  addEventListener('unhandledrejection', (e) => show(String((e.reason as Error)?.message ?? e.reason))); }
// 61차: 화면(UI) 크기는 고정 — 손가락 두 개로 벌려도 확대되지 않는다 (캐릭터 · 배경 배율은 영혼 설정의 '시야'에서만)
for (const ev of ['gesturestart', 'gesturechange'] as const) document.addEventListener(ev, (e) => e.preventDefault(), { passive: false });
try { if (localStorage.getItem('heavensmanual.zoom') === '2.4') localStorage.setItem('heavensmanual.zoom', '1.9'); } catch { /* 61차: 2.4배는 없앴다 */ }
// 61차: 휴대폰은 가로 화면으로. 62차: '가로로 돌려 주세요' 안내는 없앴다 — 어느 방향으로 들어도 바로 시작
// 69차: 설치 앱은 켜자마자 가로로 잠근다 (전엔 첫 손가락을 기다려 '세로로 켜졌다가 누르면 가로'가 됐다).
// 예전에 설치한 앱은 설치 때의 방향 설정('any')을 들고 있어 자동 회전을 꺼 둔 휴대폰에선 세로로 켜진다 — 그래도 바로 가로로.
// 잠금이 거절되면(브라우저가 못 하게 하면) 첫 누름 때 한 번 더, 앱으로 돌아올 때마다 다시.
const orient = { app: false, tries: 0, ok: false, err: '' };
{ const so = screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> };
  const tryLock = () => {
    try {
      orient.app = matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;
      if (!orient.app || !so?.lock) return;
      orient.tries++;
      void so.lock('landscape').then(() => { orient.ok = true; orient.err = ''; }, (e: unknown) => { orient.ok = false; orient.err = String((e as Error)?.name ?? e); });
    } catch (e) { orient.err = String(e); }
  };
  tryLock();
  addEventListener('pointerdown', () => { if (!orient.ok) tryLock(); }, { passive: true });
  // 103차: 설치한 앱에서 홈에 나갔다 오면 안드로이드가 위 상태 줄을 다시 띄워 둔다 — 돌아온 뒤 첫 손길에 다시 전체 화면으로
  // 133차: 전체 화면은 늘 이 코드가 쥔다 (앱 설정도 fullscreen → standalone). 설치한 앱 · 휴대폰에서 게임 안쪽을 누를 때 전체 화면이 아니면 들어가고,
  //   화면 가장자리에서 안쪽으로 밀면(시스템 단추를 꺼내는 손길) 전체 화면을 풀어 홈 · 뒤로 · 최근 앱 단추가 사라지지 않고 남게 한다
  //   (예전: 단추가 2~3초 만에 사라져 재빨리 눌러야 했다 · 그 손길이 그쪽으로 걷기가 됐다 — 걷기는 world가 가장자리 손길을 받지 않아 막는다).
  //   다시 게임을 누르면 전체 화면으로 돌아간다.
  const EDGE = 20;
  let edge: { id: number; x: number; y: number; out?: boolean } | null = null;
  const installed = () => matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;
  const goFull = () => {
    if (!installed() || !/Android/i.test(navigator.userAgent) || document.fullscreenElement || !document.documentElement.requestFullscreen) return; // 안드로이드만 (아이패드는 전체 화면에 닫기 단추가 겹친다 · 아이폰은 못 한다)
    void document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => undefined);
  };
  const barsOut = () => { if (!edge || edge.out) return; edge.out = true; if (document.fullscreenElement && document.exitFullscreen) void document.exitFullscreen().catch(() => undefined); }; // 한 손길에 한 번 (그 손을 뗄 때 다시 들어가지 않게 edge는 다음 누름까지 둔다)
  addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    const W = window.innerWidth, H = window.innerHeight, x = e.clientX, y = e.clientY;
    const band = (e.target as Element | null)?.tagName === 'CANVAS' ? EDGE : 10; // 단추 위라면 아주 가장자리만 (공격 · 이동 패드를 끌다 풀리지 않게)
    if (x < band || y < band || x > W - band || y > H - band) { edge = { id: e.pointerId, x, y }; return; }
    edge = null;
  }, { passive: true, capture: true });
  addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse' && edge?.id !== e.pointerId) goFull(); }, { passive: true, capture: true }); // 손을 뗄 때 (터치는 이때가 '사람이 누른 것'으로 인정된다)
  addEventListener('pointermove', (e) => { if (edge && e.pointerId === edge.id && Math.hypot(e.clientX - edge.x, e.clientY - edge.y) > 18) barsOut(); }, { passive: true, capture: true });
  addEventListener('pointercancel', (e) => { if (edge && e.pointerId === edge.id) barsOut(); }, { passive: true, capture: true }); // 시스템이 손길을 가져갔다
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') tryLock(); });
}
const app = new Application();
const dlg = new Dialog(document.body);
// ───────────────────────── 101차 후속: 한 브라우저에 게임 창은 하나만 ─────────────────────────
// 먼저 열어 둔 창이 뒤에서 옛 기억(예: +7 검)으로 4초마다 저장 · 20초마다 서버에 올려, 새 창의 진행(+8)을 덮던 사고.
// 새 창이 열리면 깃발을 꽂고, 다른 창은 그 깃발을 보는 즉시 저장을 멈추고 쉰다 (마지막 저장 뒤의 몇 초만 잃는다)
const TAB_KEY = 'heavensmanual.tab', TAB_ID = Math.random().toString(36).slice(2, 10);
let tabAsleep = false;
/** why: 'tab' = 같은 브라우저의 다른 창 · 'taken' = 서버가 다른 접속(기기 · 창)에 자리를 줬다 */
function sleepTab(why: 'tab' | 'taken' = 'tab') {
  if (tabAsleep) return;
  tabAsleep = true;
  freezeSaves(); net.freezePush();
  try { app.ticker.stop(); } catch { /* 아직 안 켜졌다 */ }
  try { net.leaveZone(); } catch { /* 무시 */ } // 남의 화면에서도 사라진다
  void sfx.audioContext()?.suspend().catch(() => undefined);
  const L = t();
  const el = document.createElement('div');
  el.className = 'tab-sleep';
  el.innerHTML = '<div class="tab-sleep-card"><b></b><p></p><button></button></div>';
  el.querySelector('b')!.textContent = why === 'taken' ? L.takenTitle : L.tabSleepTitle;
  el.querySelector('p')!.textContent = why === 'taken' ? L.takenText : L.tabSleepText;
  const go = el.querySelector('button')!;
  go.textContent = why === 'taken' ? L.takenGo : L.tabSleepGo;
  go.onclick = () => location.reload(); // 다시 열리며 이 창이 깃발을 꽂는다 → 저장된 가장 새 진행을 읽는다
  document.body.appendChild(el);
}
try {
  localStorage.setItem(TAB_KEY, `${TAB_ID}:${Date.now()}`);
  window.addEventListener('storage', (e) => { if (e.key === TAB_KEY && e.newValue && !e.newValue.startsWith(TAB_ID + ':')) sleepTab(); });
} catch { /* 저장소를 못 쓰는 환경 */ }
net.onTaken(() => sleepTab('taken')); // 101차 후속 접속 잠금: 다른 기기 · 창이 자리를 가져갔다
startGameCfg(); // 50차: 관리자가 고친 드랍 · 금리를 서버에서
let shop!: ShopRoom;
let world: WorldScene | null = null;
let scene: 'shop' | 'world' = 'shop';
let talkedThisVisit = false;
let busy = false;
let workLine = '';

// 19차: 수쿰빗을 대로를 따라 다섯 구역으로 나눴다 (나나 · 소이 8–17 · 아속 · 소이 20–33 · 프롬퐁). 우주새는 아속에만.
// 구역은 필요할 때 불러 두고(이웃 구역은 미리), 실패하면 시험 구역
const ZONE_IDS = ['bkk-nana', 'bkk-soi8-17', 'bkk-asok', 'bkk-soi20-33', 'bkk-phromphong'];
// 24차: 서울 강남 한 구역 (우주새가 있는 곳). 서울에서 태어난 몸은 서울 우주새 문으로 나간다
// 57차: 수쿰빗처럼 대로를 따라 네 구역 (서초 · 강남역 · 역삼 · 르네상스 — 서초대로~테헤란로 약 2.5 km). 우주새와 내 집은 강남에
const SEOUL_IDS = ['seoul-seocho', 'seoul-gangnam', 'seoul-yeoksam', 'seoul-renaissance'];
// 113차: 홍콩은 작은 도시 — 코즈웨이베이 한 구역 (우주새 없음 · 처음 서는 곳은 헤네시 로드 백화점 사거리)
const HK_IDS = ['hk-causeway', 'hk-harbour']; // 128차: 코즈웨이베이 북쪽 부두(피풍당) — 코즈웨이베이 북쪽 끝 줄로 걸어 올라간다
const PARIS_IDS = ['paris-champs']; // 164차: 파리가 도시가 되었다 (비행편 · 유로 · 택시 · 날씨)
const ALL_ZONES = [...ZONE_IDS, ...SEOUL_IDS, ...HK_IDS, ...PARIS_IDS];
/** 160차: 시험 구역 (관리자만). 지도 · 망원경 · 도시 목록에는 넣지 않는다 — 164차 파리가 도시로 나가 지금은 비었다 */
const TEST_ZONES: string[] = [];
const testZoneOk = (id: string) => TEST_ZONES.includes(id) && (!!net.account()?.admin || import.meta.env.DEV);
const homeZone = () => (state.region === 'seoul' ? 'seoul-gangnam' : state.region === 'hk' ? 'hk-causeway' : state.region === 'paris' ? 'paris-champs' : 'bkk-asok');
/** 164차: 우주새가 없는 도시 (홍콩 · 파리) — 하루 넘게 비워도 거리의 그 자리에서 · 자리를 잃으면 그 도시 첫 자리로 */
const noUjusae = (r: string | undefined) => r === 'hk' || r === 'paris';
/** 113차: 구역의 도시 (도시 표시가 없으면 방콕) */
const cityOfZone = (z: { city?: string } | null | undefined): 'bkk' | 'seoul' | 'hk' | 'paris' => (z?.city === 'seoul' ? 'seoul' : z?.city === 'hk' ? 'hk' : z?.city === 'paris' ? 'paris' : 'bkk');
const zoneCache = new Map<string, Promise<Zone>>();
function loadZone(id: string): Promise<Zone> {
  if (id === HEAVEN_ID) { let h = zoneCache.get(id); if (!h) zoneCache.set(id, (h = Promise.resolve(heavenZone()))); return h; } // 35차: 천국 1층은 구름 위에 따로 짓는다
  if (!ALL_ZONES.includes(id) && !testZoneOk(id)) id = homeZone();
  let p = zoneCache.get(id);
  if (!p) {
    p = artUrl(`zones/${id}.json`).then((u) => fetch(u))
      .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
      .then((j) => { const z = decodeZone(j); if (z.city === 'paris') { sealPockets(z); return z; } designateHomes(z); markOwned(z); nameSeoulBanks(z, (i, k) => walkable(z, i, k)); designatePost(z as never, (i, k) => walkable(z, i, k)); designateWorship(z as never, (i, k) => walkable(z, i, k)); designateMafia(z); designateLaw(z as never, (i, k) => walkable(z, i, k)); tagLandmarks(z, LANDMARKS); designateCowboy(z, (i, k) => tileAt(z, i, k) === 'walk'); sealPockets(z); designateCityTop(z, (i, k) => walkable(z, i, k)); return z; }) // 35차: 아속·강남에 분양 중인 집과 가구점
      .catch(() => { zoneCache.delete(id); return sukhumvitTestZone(); });
    zoneCache.set(id, p);
  }
  return p;
}
loadZone(homeZone());

const shopLabels = () => ({ hwang: state.realm === 'hell' ? t().hwanghon : t().clerk, parrot: t().parrot, door: t().doorLabel, goat: t().goatName, cage: t().cageName, vampire: t().vampName, straw: state.realm === 'hell' ? X140[lang()].nestName : t().strawName }); // 140차: 지옥 유황새는 알 둥지
const realm = () => state.realm ?? 'real';
/** 관리자 캐릭터의 투명 모드 (관리자로 지정된 계정만) */
const INVIS_KEY = 'heavensmanual.invisible';
/** 19차: 자동 반격 (영혼 설정) — 기본은 켬 */
const COUNTER_KEY = 'heavensmanual.counter';
const autoCounter = () => { try { return localStorage.getItem(COUNTER_KEY) !== '0'; } catch { return true; } };
/** 38차 영혼 설정: 자동 회복(빠른 칸의 회복품을 체력이 몇 % 아래로 떨어지면) · 상점 알림 화살표 · PC 키 */
const PAD_KEY = 'heavensmanual.movepad'; // 48차: 휴대폰 이동 패드 (기본 켬)
const BUB_KEY = 'heavensmanual.bubbles'; // 50차: 머리 위 말풍선 보기 (기본 켬)
// 88차 화면 꺼짐 막기 (Screen Wake Lock): 게임을 보고 있는 동안 휴대폰 화면이 저절로 꺼지지 않게 — 다른 앱에 갔다 오면 다시 건다 · 설정에서 끈다
const WAKE_KEY = 'heavensmanual.wake';
const wakeOn = () => lsGet(WAKE_KEY) !== '0';
let wakeLock: { release: () => Promise<void> } | null = null;
async function keepAwake() {
  const nav = navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<{ release: () => Promise<void>; addEventListener: (e: string, f: () => void) => void }> } };
  if (!wakeOn()) { if (wakeLock) { const w = wakeLock; wakeLock = null; void w.release().catch(() => undefined); } return; }
  if (!nav.wakeLock || wakeLock || document.visibilityState !== 'visible') return;
  try { const s = await nav.wakeLock.request('screen'); wakeLock = s; s.addEventListener('release', () => { if (wakeLock === s) wakeLock = null; }); } catch { /* 배터리 절약 모드 등에서는 거절된다 */ }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') void keepAwake(); });
addEventListener('pointerdown', () => { if (!wakeLock) void keepAwake(); }, { passive: true }); // 몇몇 브라우저는 손을 댄 뒤에만 허락한다
const HEAL_KEY = 'heavensmanual.autoheal', HEALPCT_KEY = 'heavensmanual.autohealpct', PING_KEY = 'heavensmanual.shopping', KEYS_KEY = 'heavensmanual.keys2'; // 89차: 새 기본 키 — 예전에 바꿔 둔 F1~F4는 버리고 모두 새 기본으로
const lsGet = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const lsSet = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* 그만 */ } };
const COMPAT_KEY = 'heavensmanual.compat'; // 61차 후속: 빛 효과 단순하게 (on · off · 없으면 기기 시험 결과)
const autoHealOn = () => lsGet(HEAL_KEY) === '1';
const autoHealPct = () => Math.max(10, Math.min(80, Number(lsGet(HEALPCT_KEY) ?? 30) || 30));
// 89차 PC 기본 키: Q 줍기 · E 공격 대상 변경 · R 가까운 적 공격 · F 소비 단축키 · T 살펴보기 ('상호작용'은 없앴다 — 사람은 눌러서 말을 건다)
type KeyAct = 'pick' | 'target' | 'attack' | 'heal' | 'inspect' | 'gearfn' | 'shot' | 'gif';
const KEY_ACTS: KeyAct[] = ['pick', 'target', 'attack', 'heal', 'inspect', 'gearfn', 'shot', 'gif'];
const KEY_DEFAULT: Record<KeyAct, string> = { pick: 'KeyQ', target: 'KeyE', attack: 'KeyR', heal: 'KeyF', inspect: 'KeyT', gearfn: 'KeyG', shot: 'F8', gif: 'F9' }; // G 장비 활용 · 151차 F8 화면 저장 · F9 짧은 GIF
const keyMap = (): Record<KeyAct, string> => { try { const m = JSON.parse(lsGet(KEYS_KEY) ?? '{}') as Partial<Record<KeyAct, string>>; const out = { ...KEY_DEFAULT }; for (const a of KEY_ACTS) if (typeof m[a] === 'string') out[a] = m[a]!; return out; } catch { return { ...KEY_DEFAULT }; } };
const keyName = (code: string) => code.replace(/^Key/, '').replace(/^Digit/, '').replace(/^Numpad/, 'Num ');
const MOVE_KEYS = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
let keyCapture: ((code: string) => void) | null = null;
const invisible = () => !!net.account()?.admin && localStorage.getItem(INVIS_KEY) === '1';
/** 94차 후속: 관리자 투명 상태는 모든 문을 지나간다 (지옥 위층 문 · 여울 · 나룻배 · 직원 통로 · 감옥문 · 천국 감옥 · 공항 심사대 …) — 점검용 */
const adminPass = () => invisible();
/** 노자돈 환율: ฿10 = 노전 1닢 */
// 33차 노자돈 환전: 업(묵을 층 ÷ 13)만큼만, 값은 양쪽 다 형편없이 — 이승 돈은 저승에선 종이, 노전은 이승에선 쇳조각
// 98차: 환전 비율은 관리자가 정한다 (gamecfg xchCfg — 기본: ฿1,000 = 1닢 · 수수료 3할 + ฿500 / 1닢 = ฿1 · 수수료 3할 + 20닢)
/** 업으로 정해지는 층 (지옥에서 시작할 층 · 환생 때도 같은 기준) */
/** 123차 사후 판정: 우주의 쓰레기는 업이 맑아도 천국 · 경계로 가지 않는다 (지옥 시작 층) */
function judgeMe(d: { good: number; evil: number }) {
  const j = judge(d);
  return trait() === 'cosmictrash' && j.world !== 'hell' ? { world: 'hell' as const, floor: HELL_START } : j;
}
function karmaFloor(): number {
  const j = judgeMe(state.deeds ?? { good: 0, evil: 0 });
  return Math.max(HELL_START, j.world === 'hell' ? j.floor : HELL_START);
}
/**
 * 102차 현생 적응비 (환생 상담 어디서든 · 다음 생 도시의 돈으로): 선업 1점마다 천국에서 환생하면 ₩10,000 (100점이면 ₩1,000,000),
 * 지옥 · 경계에서 환생하면 ₩2,000 (예전 37차 '선업의 값' 그대로 — 지옥에 갈 만큼 악업이 무거웠다). 값은 관리자가 원화로 정한다
 */
function goodCash(): number {
  const g = state.deeds?.good ?? 0;
  const x = xchCfg(), r = realm(), per = r === 'heaven' ? x.goodHeaven : r === 'hell' ? 0 : x.goodOther; // 103차: 지옥에서 환생하면 선업 몫은 없다 — 파샤르는 쓰러진 횟수만 센다
  return g < 0.1 ? 0 : wonFloor(g * per);
}
/** 바트로 센 돈을 ₩1 단위로 내린다 (원화로 정한 값이 바트로 나뉘어 떨어지지 않을 때) */
const wonFloor = (b: number) => Math.floor(b * 40 + 1e-6) / 40;
/** 103차 지옥에서 치른 값 (환생 환전의 몫): 쓰러진 횟수만 (스스로 목숨을 끊은 것 · 정벌은 빼고) */
function atonedNow(): number { return Math.max(0, Math.floor(hellState().died ?? 0)); }
/** 서울 사람인가 (돈 표기) → 113차: 어느 도시의 돈으로 적나 (홍콩이면 HK$) */
const seoulCash = () => (state.nextLife?.region ?? state.region ?? 'bkk') as string;
const inHell = () => realm() === 'hell';
const hellState = () => (state.hell ??= { floor: 1, cleared: [], notes: 0 });
/** 95차: 이 층의 층주가 지금 쓰러져 있나 (쓰러뜨린 · 쓰러지는 걸 본 뒤 엘리베이터로 돌아오기 전까지). 위층 문 · 길 안내 · 나룻배는 이때만 열린다 */
const bossDownNow = (f: number) => (hellState().bossBack?.[f] ?? 0) > Date.now();

// ───────────────────────── 세계마다 봉인되는 물건 ─────────────────────────
/** 지금 가방(장착 포함)을 그 세계의 우주새에 봉인한다 */
function seal(w: 'real' | 'hell') {
  // 25차: 세계를 건너도 몸에 남는 물건(검은 마스크)은 봉인하지 않는다 — 끼고 있던 그대로 따라온다 · 100차 밀수품도
  const cross = (k: string) => !!itemByKey(k)?.cross || !!itemByKey(k)?.smug;
  const keepBag: Record<string, number> = {}, keepEq: Partial<Record<Slot, string>> = {};
  for (const [k, n] of Object.entries(state.bag ?? {})) if (n > 0 && cross(k)) keepBag[k] = n;
  for (const [slot, k] of Object.entries(state.equip ?? {})) if (k && cross(k)) keepEq[slot as Slot] = k;
  const bag = { ...(state.bag ?? {}) };
  for (const k of Object.keys(keepBag)) delete bag[k];
  for (const k of Object.values(state.equip ?? {})) if (k && !bag[k] && !cross(k)) bag[k] = 1;
  const keys = Object.keys(bag).filter((k) => bag[k] > 0);
  if (!keys.length && !(state.ammo ?? 0)) { state.bag = keepBag; state.equip = keepEq; return false; }
  state.vault ??= {};
  const v: Stash = state.vault[w] ?? { bag: {}, ammo: 0 };
  // 38차: 물건은 제 세계의 우리로 — 지옥 물건은 유황새, 현실 물건은 우주새 (다른 세계의 우리에 들어가 못 쓰게 되지 않게)
  for (const k of keys) {
    const home: 'real' | 'hell' = itemByKey(k)?.hell ? 'hell' : 'real';
    const dv: Stash = home === w ? v : (state.vault[home] ??= { bag: {}, ammo: 0 });
    dv.bag[k] = (dv.bag[k] ?? 0) + bag[k];
  }
  v.ammo += state.ammo ?? 0;
  if (state.arrows) v.bag.arrows20 = (v.bag.arrows20 ?? 0) + Math.ceil(state.arrows / 20);
  for (const n of Object.values(state.quiver ?? {})) if (n > 0) v.bag.arrows20 = (v.bag.arrows20 ?? 0) + Math.ceil(n / 20); // 44차: 화살통의 다른 화살도
  delete state.quiver;
  if (state.rifle) v.bag.rifleammo = (v.bag.rifleammo ?? 0) + Math.ceil(state.rifle / 10);
  state.vault[w] = v;
  state.bag = keepBag;
  state.equip = keepEq;
  state.ammo = 0;
  state.arrows = 0;
  state.rifle = 0;
  return true;
}
/** 38차: 현실 물건은 지옥에서, 지옥 물건은 현실·천국에서 쓰지 못한다 (세계를 건너는 검은 마스크 · 일기장 · 관리자는 예외) */
function worldOk(it: ItemDef | null | undefined): boolean {
  if (!it) return false;
  if (it.smug) return realm() !== 'heaven' && !crusading(); // 100차 밀수품: 현실 · 지옥 어디서든 (천국 · 노을과의 정벌에서는 못 쓴다)
  if (it.cross || it.use === 'diary') return true;
  // 45차: 천국의 물건은 천국에서만 — 노을과의 지옥 정벌 때는 천국의 무기·방어구만 든다 (회복품은 못 쓴다). 관리자도 예외 없음
  if (it.heaven) return realm() === 'heaven' || (crusading() && (it.cat === 'weapon' || it.cat === 'armor'));
  if (net.account()?.admin) return true;
  if (realm() === 'heaven' || crusading()) return false;
  return inHell() ? !!it.hell : !it.hell;
}
/** 45차: 물건이 속한 세계 */
function worldOf(it: ItemDef): 'heaven' | 'hell' | 'real' { return it.heaven ? 'heaven' : it.hell ? 'hell' : 'real'; }
/** 45차: 노을과 지옥 정벌 중인가 */
function crusading() { return !!state.crusade && inHell(); }
/** 61차 후속: 정벌 10분이 지나면 경비병이 적대 · 현실 한 시간에 한 번 */
const CRUSADE_GUARD_MS = 10 * 60 * 1000, CRUSADE_GAP_MS = 60 * 60 * 1000;
/** 노을의 칼: 예전(4 + 30 + 힘 ~ +4 + 무기 공격력의 절반)의 4분의 1 */
function noeulDmg(): [number, number] { const g = gear(), st = stats(); const base = 4 + 10 * 3 + st.str; const lo = Math.max(3, Math.round(base / 4)); return [lo, lo + Math.max(1, Math.round((4 + g.atk * 0.5) / 4))]; }
function vaultOf(w: 'real' | 'hell'): Stash | null {
  const v = state.vault?.[w];
  return v && (Object.values(v.bag).some((n) => n > 0) || v.ammo > 0) ? v : null;
}
function reclaim(w: 'real' | 'hell') {
  const v = vaultOf(w);
  if (!v) return;
  state.bag ??= {};
  for (const [k, n] of Object.entries(v.bag)) if (n > 0) { if (k.startsWith('ammo:')) { const b = itemByKey(k.slice(5)); if (b) ammoGive(b, n * ammoSellLot(b)); } else if (k === 'arrows20') state.arrows = (state.arrows ?? 0) + n * 20; else if (k === 'rifleammo') state.rifle = (state.rifle ?? 0) + n * 10; else state.bag[k] = (state.bag[k] ?? 0) + n; }
  state.ammo = (state.ammo ?? 0) + v.ammo;
  delete state.vault![w];
}

// ───────────────────────── 29차: 우주새 보관 우리 ─────────────────────────
/** 현실과 지옥의 우리는 따로 — 현실 우주새는 현실 우리, 유황새는 지옥 우리 */
const cageW = (): 'real' | 'hell' => (inHell() ? 'hell' : 'real');
/** 우리 칸의 열쇠 → 물건 (봉인할 때 화살은 'arrows20' 묶음으로 넣는다) */
const stashItem = (k: string) => (k.startsWith('ammo:') ? ammoLotItem(k.slice(5)) : itemByKey(k === 'arrows20' ? 'arrows' : k));
/** 104차: 우리에 맡긴 화살 · 탄약 한 묶음 (파는 묶음과 같은 크기 — 화살 10대 · 탄약 한 상자) · 값과 수수료도 그 크기만큼 */
const ammoLots = new Map<string, ItemDef>();
function ammoLotItem(k: string): ItemDef {
  const hit = ammoLots.get(k); if (hit) return hit;
  const b = itemByKey(k); if (!b) return b;
  const lot = ammoSellLot(b), bun = ammoBundle(b);
  const d: ItemDef = { ...b, key: `ammo:${k}`, qty: lot, price: Math.max(1, Math.round(b.price * lot / bun)), icon: b.icon ?? b.key, name: { ko: b.name.ko.replace(/\d+/, String(lot)), th: b.name.th.replace(/\d+/, String(lot)), en: b.name.en.replace(/\d+/, String(lot)) } };
  ammoLots.set(k, d); return d;
}
/**
 * 꺼낼 때 수수료: 꺼내는 물건 값을 모두 더한 것의 1할. 한 번 꺼낼 때 적어도 ฿20 (지옥 2닢).
 * 37차: 전엔 한 개마다 '적어도 ฿20'이라 콜라 열 개를 꺼내면 콜라 값만큼 수수료가 붙었다
 */
/** 38차: 싼 물건은 낮은 비율, 비싼 무기는 높은 비율 — ฿100 이하 2% · ฿1,000 4% · ฿10,000 6% · ฿100,000 8% · ฿1,000,000부터 10%.
 *  지옥 물건은 값의 단위가 열의 하나라 기준도 그만큼 (10닢 이하 2%). 최소는 ฿1 (지옥 1닢) — 물 한 병 꺼내는데 최소 수수료 ₩800이 붙던 것 */
const stashRate0 = (it: ItemDef) => Math.max(0.02, Math.min(0.1, 0.02 + 0.02 * Math.log10(Math.max(1, it.price) / (it.hell ? 10 : 100))));
/** 43차: 앵무새에게 먹이를 주고 30분 안에 꺼내면 비싼 물건(수수료 4% 이상 — ฿1,000 · 100닢부터)은 2% 덜 받는다 */
const PARROT_KIND_MS = 30 * 60e3;
const parrotKind = () => Date.now() - (state.parrotAt ?? 0) < PARROT_KIND_MS;
const stashRate = (it: ItemDef) => { const r = stashRate0(it); return parrotKind() && r >= 0.04 - 1e-9 ? r - 0.02 : r; };
const stashFee = (it: ItemDef) => it.price * stashRate(it);
/** 45차: 쓰러져 떨군 채 아무도 줍지 않아 우리로 온 물건은 원가의 절반을 내야 되찾는다 (잃은 것부터 먼저 꺼낸다) */
const LOST_RATE = 0.5;
/** 55차: 지옥에서 떨군 물건 — 아무도 줍지 않으면 황혼이 거둬 둔다. 말을 걸면 원가의 30%(최소 1닢)를 받고 돌려준다 */
const HLOST_RATE = 0.3;
const hlostFee = (it: ItemDef) => Math.max(1, Math.round(it.price * HLOST_RATE));
const hlostCount = () => Object.values(state.hlost ?? {}).reduce((a, n) => a + (n > 0 ? n : 0), 0);
/** 예전(54차까지) 지옥 보관 우리에 들어간 '잃은 물건'은 황혼에게로 옮긴다 */
function migrateHlost() {
  const v = state.vault?.hell;
  if (!v?.lost) return;
  const h = (state.hlost ??= {});
  for (const [k, n] of Object.entries(v.lost)) { const m = Math.min(n, v.bag[k] ?? 0); if (m > 0) { h[k] = (h[k] ?? 0) + m; v.bag[k] -= m; if (v.bag[k] <= 0) delete v.bag[k]; } }
  delete v.lost;
}
const lostN = (v: Stash | null | undefined, k: string) => v?.lost?.[k] ?? 0;
const takeFee = (it: ItemDef, n: number, lost: number) => { const a = Math.min(n, lost); return a * it.price * LOST_RATE + (n - a) * stashFee(it); };
const stashTotal = (sel: { it: ItemDef; n: number; lost?: number }[], hell: boolean) => Math.max(1, Math.round(sel.reduce((a, x) => a + takeFee(x.it, x.n, x.lost ?? 0), 0)));
/** 가게 안 우리 그림에 맡긴 물건 몇 개를 보인다 */
function refreshCage() {
  const v = state.vault?.[cageW()];
  const icons: HTMLCanvasElement[] = [];
  if (v) for (const [k, n] of Object.entries(v.bag)) if (n > 0 && stashItem(k)) icons.push(iconFor(stashItem(k)));
  if (v?.ammo) icons.push(iconFor(itemByKey('ammo')));
  shop.setCage(icons);
}
/** 우리 창: 꺼내기(수수료) · 맡기기(공짜). 맡기는 것은 무엇이든 — 끼고 있는 하나뿐인 장비만 빼고 */
/** 34차 보관 우리 칸: 물건 종류 하나가 한 칸 (탄약 주머니도 한 칸). 처음 6칸, 돈을 내고 2칸씩 늘린다 (최대 30칸). 죽어서 봉인된 물건은 칸을 넘어도 들어간다 */
const CAGE_BASE = 6, CAGE_STEP = 2, CAGE_MAX = 100; // 123차: 30 → 100칸
function cageCap(w: 'real' | 'hell') { return Math.min(CAGE_MAX, CAGE_BASE + (state.cageExtra?.[w] ?? 0)); }
function cageUsed(w: 'real' | 'hell') { const v = state.vault?.[w]; return v ? Object.entries(v.bag).filter(([k, n]) => n > 0 && !!stashItem(k)).length + (v.ammo > 0 ? 1 : 0) : 0; } // 105차: 없어진 물건의 옛 이름은 보이지 않으니 칸도 차지하지 않는다
function cageExpandCost(w: 'real' | 'hell') { const k = (state.cageExtra?.[w] ?? 0) / CAGE_STEP + 1; return w === 'hell' ? 60 * k : 5000 * k; }
function openCage() {
  closeMenus();
  document.querySelector('.store-panel')?.remove();
  const L = t();
  const hell = inHell(), w = cageW();
  shop.lock(true);
  const el = document.createElement('div');
  el.className = 'store-panel shop-menu cage-panel';
  el.innerHTML = `<div class="menu-head"><b></b><button class="menu-close">✕</button></div><p class="store-line"></p><div class="menu-tabs store-tabs"></div><div class="menu-list"></div>`;
  el.querySelector('.menu-head b')!.textContent = L.cageName;
  el.querySelector('.store-line')!.textContent = hell ? L.cageLineHell : L.cageLine;
  const close = () => { el.remove(); if (!busy) shop.lock(false); };
  (el.querySelector('.menu-close') as HTMLButtonElement).onclick = close;
  const list = el.querySelector('.menu-list')!;
  const tabs = el.querySelector('.store-tabs')!;
  // 30차: 탭 셋 — 맡기기 / 현실 우리 / 지옥 우리. 현실 물건은 현실 우주새에서만, 지옥 물건은 유황새에서만 꺼낸다 (다른 쪽은 보기만)
  let mode: 'store' | 'real' | 'hell' = vaultOf(w) ? w : 'store';
  const bStore = document.createElement('button'), bReal = document.createElement('button'), bHell = document.createElement('button');
  bStore.textContent = L.cageStoreTab; bReal.textContent = L.cageRealTab; bHell.textContent = L.cageHellTab;
  bStore.onclick = () => { mode = 'store'; draw(); }; bReal.onclick = () => { mode = 'real'; draw(); }; bHell.onclick = () => { mode = 'hell'; draw(); };
  tabs.append(bStore, bReal, bHell);
  const empty = (txt: string) => { const p = document.createElement('p'); p.className = 'bag-empty'; p.textContent = txt; list.appendChild(p); };
  const draw = () => {
    list.innerHTML = '';
    bStore.classList.toggle('on', mode === 'store'); bReal.classList.toggle('on', mode === 'real'); bHell.classList.toggle('on', mode === 'hell');
    if (mode === 'store') {
      // 34차: 칸 수와 늘리기
      {
        const used = cageUsed(w), cap = cageCap(w), cost = cageExpandCost(w);
        const head = document.createElement('div'); head.className = 'cage-slots';
        const sp = document.createElement('span'); sp.textContent = L.cageSlots.replace('{u}', String(used)).replace('{m}', String(cap)); if (used >= cap) sp.className = 'full';
        const bx = document.createElement('button');
        bx.textContent = cap >= CAGE_MAX ? L.cageMaxed : L.cageExpand.replace('{n}', String(CAGE_STEP)).replace('{p}', priceText(cost, hell));
        bx.disabled = cap >= CAGE_MAX;
        bx.onclick = async () => {
          if (!(await confirmBox(L.cageExpandAsk.replace('{n}', String(CAGE_STEP)).replace('{p}', priceText(cost, hell)), L.cageExpandGo))) return;
          const have = hell ? hellState().notes : state.wallet ?? 0;
          if (have < cost) { toast(hell ? L.hwNoMoney : L.noMoney); return; }
          if (hell) hellState().notes -= cost; else state.wallet = (state.wallet ?? 0) - cost;
          ecoLog('spend', 'cage', cost, hell);
          shopSpend(cost, hell);
          state.cageExtra = { ...(state.cageExtra ?? {}), [w]: (state.cageExtra?.[w] ?? 0) + CAGE_STEP };
          save(state); renderHud();
          toast(L.cageExpanded.replace('{m}', String(cageCap(w))), 'good');
          draw();
        };
        head.append(sp, bx);
        list.appendChild(head);
      }
      const bag = state.bag ?? {};
      // 105차: 끼고 있는 수만큼 뺀다 (같은 반지를 두 칸에 끼면 둘 다 — 예전엔 하나만 빼서 낀 반지가 맡겨졌다)
      const mine = Object.keys(bag).filter((k) => bag[k] - wornN(k) > 0).map(itemByKey).filter(Boolean);
      // 104차: 화살 · 총탄도 맡긴다 (가방 밖 화살통 · 탄창에 있어 맡기기 목록에 없던 것) — 묶음째 (화살 10대 · 탄약 한 상자)
      const ammoRows = ammoKinds().filter((it) => Math.floor(ammoHave(it) / ammoSellLot(it)) > 0);
      if (!mine.length && !ammoRows.length) { empty(L.cageNothingBag); wornNote(list, 'store', hell); return; }
      for (const it of ammoRows) {
        const lot = ammoSellLot(it), li = ammoLotItem(it.key), sk = `ammo:${it.key}`;
        const row = itemRow(li, qtyTag(li, Math.floor(ammoHave(it) / lot)), async () => {
          const room = Math.floor(ammoHave(it) / lot);
          if (!((state.vault?.[w]?.bag[sk] ?? 0) > 0) && cageUsed(w) >= cageCap(w)) { toast(L.cageFull, 'evil'); return; }
          const n = room > 1 ? await askQty(li, 0, room, 'store') : 1;
          if (n <= 0 || Math.floor(ammoHave(it) / lot) < n) return;
          ammoTake(it, n * lot); ammoGear();
          state.vault ??= {};
          const v = (state.vault[w] ??= { bag: {}, ammo: 0 });
          v.bag[sk] = (v.bag[sk] ?? 0) + n;
          save(state); updateHud(); renderQuick(); refreshCage();
          toast(L.cageStored.replace('{item}', li.name[lang()]).replace('{n}', String(n)));
          draw();
        });
        list.appendChild(row);
      }
      for (const it of mine) {
        const row = itemRow(it, `×${(bag[it.key] ?? 0) - wornN(it.key)}`, async () => {
          const room = (state.bag?.[it.key] ?? 0) - wornN(it.key);
          if (!((state.vault?.[w]?.bag[it.key] ?? 0) > 0) && cageUsed(w) >= cageCap(w)) { toast(L.cageFull, 'evil'); return; } // 34차: 새 종류는 빈 칸이 있어야
          const n = room > 1 ? await askQty(it, 0, room, 'store') : 1;
          if (n <= 0 || (state.bag?.[it.key] ?? 0) - wornN(it.key) < n) return;
          state.bag![it.key] -= n;
          state.vault ??= {};
          const v = (state.vault[w] ??= { bag: {}, ammo: 0 });
          v.bag[it.key] = (v.bag[it.key] ?? 0) + n;
          save(state); updateHud(); renderQuick(); refreshCage();
          toast(L.cageStored.replace('{item}', it.name[lang()]).replace('{n}', String(n)));
          draw();
        });
        list.appendChild(row); // 탭 이름과 같은 글('맡기기')은 줄마다 다시 쓰지 않는다
      }
      wornNote(list, 'store', hell);
      return;
    }
    const tw = mode, here = tw === w;
    const v = vaultOf(tw);
    if (!here) { const p = document.createElement('p'); p.className = 'cage-note'; p.textContent = tw === 'real' ? L.cageOnlyReal : L.cageOnlyHell; list.appendChild(p); } // 비어 있어도 규칙은 알려 준다
    if (!v) { empty(L.cageEmpty); return; }
    const rows: { key: string; it: ItemDef; n: number; ammo?: boolean }[] = Object.entries(v.bag).filter(([k, n]) => n > 0 && stashItem(k)).map(([k, n]) => ({ key: k, it: stashItem(k), n }));
    if (v.ammo > 0) rows.push({ key: 'ammo', it: itemByKey('ammo'), n: Math.ceil(v.ammo / 12), ammo: true });
    // 32차: 꺼낼 물건을 눌러 여러 개 고른 뒤 한 번에 꺼낸다 (수수료도 한 번에)
    for (const k of [...picked.keys()]) if (!rows.some((r) => r.key === k)) picked.delete(k);
    if (here && rows.length) { const p = document.createElement('p'); p.className = 'cage-note'; p.textContent = L.cagePickHint; /* 139차: 앵무새 수수료 할인 안내 지움 (할인은 그대로) */ list.appendChild(p); }
    for (const r of rows) {
      const lost = lostN(v, r.key);
      const fee = lost > 0 ? r.it.price * LOST_RATE : stashFee(r.it); // 45차: 잃었던 물건은 개당 원가의 절반
      const k0 = picked.get(r.key);
      const row = itemRow(r.it, here ? (k0 ? `${L.cagePicked.replace('{n}', String(k0))} · ${priceText(Math.round(takeFee(r.it, k0, lost)), hell)}` : `×${r.n} · ${(lost > 0 ? L.cageLostEach : L.cageFeeEach).replace('{p}', priceText(Math.max(1, Math.round(fee)), hell))}`) : `×${r.n}`, async () => {
        if (!here) return;
        if (picked.has(r.key)) { picked.delete(r.key); draw(); return; }
        const n = r.n > 1 ? await askQty(r.it, Math.max(1, Math.round(fee)), r.n, 'take') : 1;
        if (n <= 0 || !document.body.contains(el)) return;
        picked.set(r.key, n);
        draw();
      }, !here);
      if (k0) row.classList.add('picked');
      list.appendChild(row);
    }
    if (!here || !rows.length) return;
    const foot = document.createElement('div');
    foot.className = 'cage-foot';
    const all = document.createElement('button');
    const everyOn = rows.every((r) => picked.get(r.key) === r.n);
    all.textContent = everyOn ? L.cagePickNone : L.cagePickAll;
    all.onclick = () => { if (everyOn) picked.clear(); else for (const r of rows) picked.set(r.key, r.n); draw(); };
    const go = document.createElement('button');
    go.className = 'primary';
    const sel = rows.filter((r) => picked.has(r.key)).map((r) => ({ r, n: picked.get(r.key)! }));
    const total = stashTotal(sel.map((x) => ({ it: x.r.it, n: x.n, lost: lostN(v, x.r.key) })), tw === 'hell');
    go.textContent = L.cageTakeSel.replace('{k}', String(sel.length)).replace('{p}', priceText(total, hell));
    go.disabled = !sel.length;
    go.onclick = async () => {
      if (!sel.length) return;
      el.remove();
      picked.clear();
      await parrotFee(sel, total, hell);
      if (document.body.contains(el)) return;
      openCage();
    };
    foot.append(all, go);
    list.appendChild(foot);
  };
  const picked = new Map<string, number>();
  draw();
  panelAt(el);
}
/** 꺼낼 때 — 앵무새가 여자 목소리로 수수료를 받는다 */
async function parrotFee(sel: { r: { key: string; it: ItemDef; n: number; ammo?: boolean }; n: number }[], fee: number, hell: boolean) {
  const L = t();
  const w = cageW();
  busy = true;
  shop.lock(true);
  dlg.open({ name: L.parrot, portrait: 'parrot' });
  await dlg.say(L.parrotVoice);
  await dlg.say(pick(L.parrotFee));
  const c = await dlg.choose([L.cagePay.replace('{p}', priceText(fee, hell)), L.cageNo]);
  if (c === 0) {
    const have = hell ? hellState().notes : state.wallet ?? 0;
    if (have < fee) { await dlg.say(pick(L.parrotBroke)); }
    else {
      if (hell) hellState().notes -= fee; else state.wallet = (state.wallet ?? 0) - fee;
      ecoLog('spend', 'fee', fee, hell);
      shopSpend(fee, hell); // 61차 후속 캐시백 (앵무새 수수료도 가게 매상)
      const v = state.vault![w]!;
      for (const { r, n } of sel) {
        if (r.ammo) { const k = Math.min(v.ammo, n * 12); state.ammo = (state.ammo ?? 0) + k; v.ammo -= k; ammoGear(); }
        else {
          v.bag[r.key] = Math.max(0, (v.bag[r.key] ?? 0) - n);
          if (v.lost?.[r.key]) { v.lost[r.key] = Math.max(0, v.lost[r.key] - n); if (!v.lost[r.key]) delete v.lost[r.key]; }
          if (r.key.startsWith('ammo:')) { const b = itemByKey(r.key.slice(5)); if (b) { ammoGive(b, n * ammoSellLot(b)); ammoGear(); } } // 104차 맡긴 화살 · 탄약
          else if (r.key === 'arrows20') { state.arrows = (state.arrows ?? 0) + n * 20; ammoGear(); }
          else if (r.key === 'rifleammo') { state.rifle = (state.rifle ?? 0) + n * 10; ammoGear(); }
          else { state.bag ??= {}; state.bag[r.key] = (state.bag[r.key] ?? 0) + n; }
        }
      }
      if (!vaultOf(w)) delete state.vault![w];
      save(state); renderHud(); renderQuick(); refreshCage();
      await dlg.say(sel.length === 1 ? L.cageOpened.replace('{item}', sel[0].r.it.name[lang()]).replace('{n}', String(sel[0].n)) : L.cageOpenedMany.replace('{list}', sel.map(({ r, n }) => L.cageListItem.replace('{item}', r.it.name[lang()]).replace('{n}', String(n))).join(', ')));
    }
  } else await dlg.say(L.cageLeave);
  endTalk();
}

// 144차 후속: 그래픽 가속(WebGL)을 못 얻은 기기(한 휴대폰에서 브라우저 둘을 함께 켰을 때 등)는 느린 캔버스 화면으로 켜진다 —
//   거기서는 반지름이 음수인 타원 · 원 하나에 화면 전체가 멈췄다 (WebGL은 그냥 넘어간다). 0으로 깎아 그린다
{
  const C = CanvasRenderingContext2D.prototype, el = C.ellipse, ar = C.arc;
  if (el) C.ellipse = function (x: number, y: number, rx: number, ry: number, rot: number, a0: number, a1: number, ccw?: boolean) { return el.call(this, x, y, rx > 0 ? rx : 0, ry > 0 ? ry : 0, rot, a0, a1, ccw); };
  C.arc = function (x: number, y: number, r: number, a0: number, a1: number, ccw?: boolean) { return ar.call(this, x, y, r > 0 ? r : 0, a0, a1, ccw); };
}
/** 170차 후속: 회원이면 켤 때 자리 잡기의 답 (false = 서버 것을 불러와 곧 다시 연다) */
let claimGate: Promise<boolean> | null = null;
async function boot() {
  await app.init({ width: window.innerWidth, height: window.innerHeight, background: '#14110f', antialias: false, autoDensity: true, resolution: Math.min(DOT3 ? 3 : 2, window.devicePixelRatio || 1) }); // 31차: 도트 3배 시험 중에는 3배 화면까지
  // 61차 후속: 빛 효과 단순하게 — 영혼 설정에서 고른 값, 고르지 않았으면 이 기기 그래픽 시험 결과(슬림젯 등에서 화면이 하얗게 번쩍이던 것)
  { const pref = lsGet(COMPAT_KEY); setGfxCompat(pref === 'on' ? true : pref === 'off' ? false : gfxSelfTest(app) || /slimjet/i.test(navigator.userAgent)); }
  // 144차 후속: 그래픽 가속 없이(캔버스) 켜졌으면 한 번 알린다 — 느리고 빛 · 그림자가 빠진다 (다른 브라우저 · 탭을 닫고 새로 고치면 대개 돌아온다)
  if ((app.renderer as { name?: string }).name === 'canvas') setTimeout(() => toast(({ ko: '이 기기에서 그래픽 가속을 얻지 못해 느린 화면으로 켜졌습니다. 다른 브라우저 · 탭을 닫고 새로 고쳐 주세요.', th: 'อุปกรณ์นี้ใช้การเร่งกราฟิกไม่ได้ เกมจึงเปิดในโหมดช้า ปิดเบราว์เซอร์หรือแท็บอื่นแล้วรีเฟรชหน้าอีกครั้ง', en: 'Graphics acceleration is unavailable, so the game started in slow mode. Close other browsers or tabs and reload.' } as Record<string, string>)[lang()] ?? 'Graphics acceleration is unavailable — close other browsers or tabs and reload.', 'evil'), 2500);
  // 느린 기기: 처음 몇 초 평균이 40fps 아래면 화면 밀도를 1로 낮춘다 (한 번만, 고해상도 휴대폰의 버벅임 줄이기)
  {
    let acc = 0, n = 0, skip = 360; // 불러오는 동안(처음 몇 초)은 세지 않는다
    const watch = () => {
      if (skip > 0) { skip--; return; }
      acc += app.ticker.FPS; n++;
      if (n < 240) return;
      const avg = acc / n; acc = 0; n = 0;
      // 104차: 느려도 1까지는 내리지 않는다 — 고해상도 휴대폰에서 1로 내리면 그림판이 두세 배로 늘어나 세상 속 글씨(이름 · 떠오르는 글자 · 말풍선)가 뭉개졌다.
      //   3배 기기 → 2 · 2배 기기 → 1.5 (화소 수는 절반 안팎으로 줄어 가벼움은 남는다)
      const lowRes = Math.max(1.5, Math.min(2, (window.devicePixelRatio || 1) * 0.75));
      if (avg < 40 && app.renderer.resolution > lowRes + 0.01) {
        app.renderer.resolution = lowRes;
        app.renderer.resize(window.innerWidth, window.innerHeight);
        app.ticker.remove(watch);
      }
    };
    app.ticker.add(watch);
  }
  document.getElementById('game')!.appendChild(app.canvas);
  // 103차: 화면 크기 바꾸기는 몰아서 한 번 — 안드로이드 아래 단추 줄 · 위 상태 줄이 들고 날 때 크기가 프레임마다 바뀌어
  //   그때마다 그림판을 새로 잡느라 돌아올 때 버벅이던 것. 움직임이 멎은 뒤(0.14초) 한 번만, 화면 방향이 바뀌면 바로
  // 114차 후속: 설치한 앱이 다시 전체 화면이 되며 안드로이드 아래 단추 줄이 숨을 때, 크기 바뀜 알림이 오지 않거나 바뀌기 전 크기를 알려 주는 기기가 있다 —
  //   그림판이 예전 높이에 머물러 화면 아래가 검게 비던 것. 그림판은 단추들이 놓이는 바탕(#game)의 실제 크기를 따르고, 알림을 놓쳐도 0.5초마다 한 번 맞춰 본다
  {
    let rzT = 0;
    const host = document.getElementById('game')!;
    const want = () => [host.clientWidth || window.innerWidth, host.clientHeight || window.innerHeight] as const;
    const fit = () => { rzT = 0; const [w, h] = want(); if (w > 0 && h > 0 && (Math.round(app.screen.width) !== w || Math.round(app.screen.height) !== h)) app.renderer.resize(w, h); };
    const soon = (ms: number) => { if (rzT) clearTimeout(rzT); rzT = window.setTimeout(fit, ms); };
    addEventListener('resize', () => soon(140));
    addEventListener('orientationchange', () => soon(30));
    window.visualViewport?.addEventListener('resize', () => soon(140));
    document.addEventListener('fullscreenchange', () => { soon(60); setTimeout(fit, 600); }); // 전체 화면이 되고 나서 늦게 늘어나는 기기
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') soon(260); });
    let tick = 0;
    app.ticker.add(() => { if (++tick < 30 || rzT) return; tick = 0; fit(); }); // 알림을 놓쳐도 (크기가 같으면 아무 일도 하지 않는다)
  }
  // 170차 후속: 회원은 자리 잡기의 답을 먼저 (길어야 4초) — 다른 기기의 더 새 진행을 불러와 다시 열 거라면 이 기기의 옛 진행으로 세상을 열지 않는다
  if (claimGate && !(await Promise.race([claimGate, sleepMs(4000).then(() => true)]))) return;
  ui.hidden = true;
  shop = new ShopRoom(app, bodyLook(), false, shopLabels());
  shop.onArrive = onShopArrive;
  shop.onParrot = talkToParrot;
  shop.onGoat = () => npcSay(t().goatName, pick([t().goatTag, t().goatShop]));
  shop.onVampire = () => npcSay(t().vampName, pick(t().vampLines)); // 88차
  shop.onWake = () => { toast(t().strawUp); save(state); }; // 116차
  app.stage.addChild(shop.root);
  preloadPortrait('miss-hwang');
  setTimeout(() => void preloadLoadingArt(), 4000); // 57차: 구역 로딩 그림 하나를 미리
  // 다시 열면 마지막 자리에서 (현실·천국·귀신은 거리의 그 자리, 가게 안에서 일하던 중이면 그 가게 안에서 계속)
  const pos = state.pos && state.pos.w === realm() ? state.pos : null;
  const ghosted = returnedGhost(); // 31차: 살기로 결정하지 않고 며칠 비웠다 — 모르는 사이에 죽었다
  state.played ??= state.look ? RETURN_PLAYED : 0; // 예전 저장은 오래 한 사람으로 친다
  // 48차: 살기로 결정하지 않은 채 하루 넘게 비웠다 돌아오면 — 그 세계의 가게(우주새 · 유황새 · 황색날개의 가게) 안에서, 주인이 먼저 말을 건다
  const r0 = realm();
  const awayDay = !ghosted && !net.account() && !!state.look && state.seen !== undefined && Date.now() - state.seen > 864e5 && (r0 === 'real' || r0 === 'hell' || r0 === 'heaven');
  const firstTime = !state.look && r0 === 'real';
  state.seen = Date.now();
  if (awayDay) { state.comeback = (state.comeback ?? 0) + 1; save(state); comebackGreet = true; }
  if (ghosted) fallToGoat('returned');
  else if (awayDay && !noUjusae(state.region)) { enterShop(false); setTimeout(() => { if (scene === 'shop' && !busy && !dlg.isOpen) void talkToHwang(); }, 1200); } // 113차: 홍콩엔 우주새가 없다 — 하루 넘게 비워도 거리의 그 자리에서
  else if (realm() === 'hell') enterHell(hellState().floor, 'resume');
  else if (realm() === 'border') enterBorder('resume');
  else if (pos && (state.look || realm() !== 'real')) resumeAt(pos);
  else if (realm() === 'ghost' || realm() === 'heaven') enterWorld(realm() === 'heaven' ? 'door' : undefined);
  else if ((firstTime && !state.openingSeen) || params.has('opening')) void runOpening(); // 62차: 처음 온 사람은 오프닝 (?opening 이면 언제든 다시)
  else if (noUjusae(state.region) && state.look) void enterWorld('door'); // 113차: 홍콩에서 자리를 잃었으면 백화점 사거리로 · 164차 파리는 샹젤리제 첫 자리로
  else { enterShop(false); if (firstTime) setTimeout(() => { if (scene === 'shop' && !busy && !dlg.isOpen) void talkToHwang(); }, 1200); } // 48차: 처음 온 사람도 말이 걸린 채로
  // 69차: 다시 들어온 사람에게는 어느 화면이든 오프닝의 로고와 깃털이 잠깐 — 구역을 불러오는 그림(.zl)이 걷힌 뒤에 (자동 시험 창에선 ?logo 일 때만)
  // 71차: '오프닝을 본 사람만'이라는 조건 때문에, 오프닝이 생기기 전부터 하던 사람(대부분)에겐 뜨지 않았다 — 오프닝이 도는 때만 빼고 늘 ·
  //   앱을 내려 두었다가 3분 넘게 지나 다시 열어도 · 로고가 떠 있는 동안 캐릭터는 다치지 않는다
  if (!openingOn && (params.has('logo') || !navigator.webdriver)) logoAfterLoad();
  // 74차: PC는 창 전환 · 탭 전환으로 돌아온 것이라 로고를 다시 띄우지 않는다 (새로 열 때만).
  //   휴대폰 · 설치 앱은 홈으로 나갔다가 아이콘으로 다시 여는 것도 '숨었다 다시 보임'이라 3분 넘게 숨어 있었으면 띄운다
  const reopenLogo = matchMedia('(pointer: coarse)').matches || matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;
  let hiddenAt = 0;
  if (reopenLogo) document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') { hiddenAt = Date.now(); return; }
    if (hiddenAt && Date.now() - hiddenAt > 3 * 60_000 && !openingOn && !navigator.webdriver) logoAfterLoad();
    hiddenAt = 0;
  });
  setInterval(updateHud, 1000);
  setInterval(jobWatch, 60_000); setTimeout(jobWatch, 9000); // 170차 후속: 다른 나라 · 오래 안 나옴
  setInterval(refreshParty, 3000); // 69차: 파티원이 곁(같은 구역)에 있는지
  setInterval(() => { snapPos(); state.played = (state.played ?? 0) + 4; state.seen = Date.now(); if (scene === 'world' && !document.hidden) ecoDay().t += 4; save(state); }, 4000);
  addEventListener('pagehide', () => { world?.payWorkSoFar(); snapPos(); save(state); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { world?.payWorkSoFar(); save(state); if (net.account()) void net.pushSave(state); } }); // 48차: 일하다 앱을 나가도 번 돈은 지갑에
  // 130차: 앱을 내리면 그 자리에 멈추고 멈춘 자리를 곧장 알린다 — 다른 사람 눈에 계속 걷다가 돌아오면 순간이동하던 것
  // 131차 나가기 규칙: 잠깐 내리면 그 자리에 멈춘 채 '자리 비움'(남들 눈에) · 2분 넘게 내려 두면 구역에서 나간 것으로 (몸은 안전한 곳이면 바로, 밖이면 5초 · 싸우는 중엔 30초 남는다) · 돌아오면 다시 들어온다
  //   마지막으로 내린 때의 자리(안전한 곳인가 · 싸우는 중이었나)를 적어 두고, 다음 접속 때 로고 뒤에 알린다
  let awayTimer = 0, awayDropped = false;
  const haltHidden = () => {
    net.setAway(true); // 134차: 창을 내린 기기는 방장을 넘긴다 (얼어 있는 동안 몹이 멈추지 않게)
    if (scene === 'world' && world) {
      world.haltForHide(); net.sendPosNow();
      const safe = world.safeSpot();
      state.lastExit = { at: Date.now(), unsafe: !safe, combat: !safe && world.inCombat };
      save(state);
      if (!awayTimer) awayTimer = window.setTimeout(() => { awayTimer = 0; if (document.visibilityState === 'hidden' && scene === 'world' && world && !world.zone.interior) { awayDropped = true; net.leaveZone(); } }, 120_000);
    }
  };
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') { haltHidden(); return; }
    // 134차: 돌아왔다 — '들어온 때'를 지금으로 고쳐 싣고(넘긴 방장 자리를 되찾지 않게), 그것이 퍼질 1.2초 뒤에 자리 비움을 푼다
    net.renewSince();
    setTimeout(() => { if (document.visibilityState === 'visible') net.setAway(false); }, 1200);
    if (awayTimer) { clearTimeout(awayTimer); awayTimer = 0; }
    if (state.lastExit) { delete state.lastExit; save(state); } // 돌아왔다 — 끈 것이 아니다
    if (awayDropped) { awayDropped = false; if (scene === 'world' && world && !world.zone.interior) { for (const id of world.leaveChannel()) tradePeerGone(id); refreshParty(); joinNet(world); renderChanChip(); } } // 나가 있던 동안의 사람들은 지우고 새로 받는다
  });
  window.addEventListener('pagehide', haltHidden);
  // 88차: 확인 창구(__hm)는 개발 서버에서만 — 배포판에서 ?debug로 물건을 만들어 넣을 수 있던 것을 막는다 ('아이템을 만들거나 복제하는 기능은 없다'는 소개 글과 맞게)
  if (import.meta.env.DEV) (window as unknown as { __hm: unknown }).__hm = { scream: (v: sfx.Voice, m: 'attack' | 'pain') => { sfx.unlockAudio(); sfx.scream(v, sfx.spot(0, 0), m); }, hitWav: async (k: sfx.HitKind, body: sfx.Body, pitch = 1, size = 1) => { const b = await sfx.renderImpact(k, body, pitch, size); const a = new Uint8Array(await b.arrayBuffer()); let str = ''; for (let q = 0; q < a.length; q += 0x8000) str += String.fromCharCode(...a.subarray(q, q + 0x8000)); return btoa(str); }, screamWav: async (v: sfx.Voice, m: 'attack' | 'pain', size = 1, pitch = 1) => { const b = await sfx.renderScream(v, m, size, pitch); const a = new Uint8Array(await b.arrayBuffer()); let str = ''; for (let k = 0; k < a.length; k += 0x8000) str += String.fromCharCode(...a.subarray(k, k + 0x8000)); return btoa(str); }, orient: () => ({ ...orient, type: screen.orientation?.type }), social: { party: partyInvite, trade: tradeInvite, me: () => net.myId(), now: () => partyNow() }, doorWav: async (echo = false) => { const b = await sfx.renderDoor(echo); const a = new Uint8Array(await b.arrayBuffer()); let str = ''; for (let q = 0; q < a.length; q += 0x8000) str += String.fromCharCode(...a.subarray(q, q + 0x8000)); return btoa(str); }, crusade: (f: number) => startCrusade(f), gfx: () => gfxCompat(), mollo: () => talkToMollo(), yard: () => openMolloYard(), nameless: () => talkToNameless(), regal: () => talkToRegal(), star: () => talkToStarCounter(), guild: (tb: 'mine' | 'rank') => openGuild(tb), emb: () => openEmblemEditor({ create: true, emblem: randEmblem() }), rec: (k: 'd' | 'fb' | 'fl', w?: string) => addRecord(k, w), tame: () => useTameScroll(), luka: () => talkToLuka(), tempo: () => talkToTempo(), firefly: () => talkToFirefly(), post: () => postTalk(), adTalk: () => adTalk(), adPanel: (b: net.AdBoard) => openAdPanel(b), rebirth: (f: 'hell') => rebirthFrom(f), st: () => state, bankOpen: (n: string) => openBank(n), hbank: () => openHellBank(), hbankAsk: () => hbankProtest(), goatRoom: openGoatRoom, letter: openLetter, atone: openAtone, shop: () => shop, world: () => world, state, hell: enterHell, deed: recordDeed, interior: enterInterior, raid: setRaidForce, invade: setInvadeForce, pashar: () => talkToPashar(), bulda: () => talkToBulda(), border: (w: 'zero' | 'stillborn') => enterBorder(w), hellDeath: () => showHellDeath(), gearBag: () => { bagTab = 'gear'; renderBag(); }, useBag: (k: string) => useFromBag(k, document.createElement('div')), bodyLook: () => bodyLook(), mask: () => talkToMaskGirl(), gear: () => gear(), rooms: () => (world?.zone.buildings ?? []).map((b, k) => [k, roomKindOf(b), canEnter(b)]), leave: () => leaveInterior(), sales: () => salesTalk(), straw: () => strawSleep(), clerk: () => clerkTalk(), monkWin: () => { for (const w of (world as unknown as { walkers: { monkFist?: boolean; hp: number }[] }).walkers) if (w.monkFist) w.hp = 1; }, goZone: (zid: string, i: number, j: number) => { dropInterior(); if (world) { world.destroy(); world = null; net.leaveZone(); } void enterWorld([i, j], zid); }, store: (k: 'tools' | 'antique', n: string) => openStore(k, n), terrace: () => enterTerrace(), officer: () => talkToOfficer(), pasharTalk: () => talkToPashar(), cage: () => openCage(), parrot: () => talkToParrot(), hstore: (k: Exclude<HellVendor, 'clavis' | 'reflection' | 'luka' | 'tempo' | 'firefly' | 'mollo' | 'nameless' | 'regal' | 'starcounter' | 'parlo' | 'scribe' | 'capriest'>) => openHellStore(k), parlo: () => talkToParlo(), adminGo: (to: Parameters<typeof adminTeleport>[0]) => adminTeleport(to), hellDown: (f: number) => enterHell(f, 'down'), audioState: () => sfx.audioContext()?.state, mafiaTalk: () => mafiaTalk(), remit: (v: net.RemitVia) => openRemit(v), claimRemits: () => claimRemits(), smugSell: (k: string) => sellPrice(itemByKey(k)), smith: () => openSmith(), smithRef: () => openSmith(undefined, undefined, 'refine'), ethUse: () => openEthylaUse(), angryCab: () => world?.spawnAngryCab(pick(t().cabDemand)), atoneRevive: () => reviveAtAtone(), atoneDeaths: () => atoneDeathTalk(), soul: () => renderSoul(), give: (k: string) => { addToBag(itemByKey(k)); save(state); }, regear: () => world?.setGear(gear()), eco: () => openEcoStats(), perf: (v: boolean) => setPerf(v), xchTalk: () => talkToChanger(), shopIn: () => enterShop(true), hwang: () => talkToHwang(), ferum: () => talkToFerum(), parrotFeed: (n: number) => { state.parrotFed = n; save(state); }, h129: { ch: () => ({ ch: net.channelNow(), counts: [...net.channelCounts()], host: net.hostId(), mode: net.netModeNow(), stat: { ...net.colyStat } }), open: () => openChannels(), sw: (c: number) => switchChannel(c) }, h128: { dara: () => daraTalk(), prince: () => princeTalk(), jump: () => { princeJumpForce = true; }, maskRare: () => { maskRareForce = true; }, twins: () => { WorldScene.forceTwinMono = true; } }, h130: { leap: () => { WorldScene.forcePrinceLeap = true; }, jumpNow: () => world?.princeJump() }, wearW: (n: number) => { for (let i = 0; i < n; i++) wear('weapon'); }, setDura: (k: string, n: number) => { (state.dura ??= {})[k] = n; save(state); }, duraMax: (k: string) => duraMax(itemByKey(k)), ysalon: () => talkToSalon(), besk: () => talkToBesk(), grandpa: (h: boolean) => talkToGrandpa(h), mari: () => talkToMari(), marion: (k: string) => useMarionette(k), bare: () => bareTrial(), svc: (k?: Sanct) => { svcForce = true; if (k) void svcGo(k); }, svcEnd: () => { if (svc) svc.end = Date.now(); }, home: () => flyHome(), dept: (d: number) => enterDept(d), airport: (c: City) => { if (world) openAirport(c, world.playerTile()); }, cab: () => cabTalk(), cabBack: () => cabBack(), tickets: () => openTickets(), immig: () => immigration(), prison: () => toPrison(), hut: () => roomSwap(hhomeZone), ywTalk: () => talkToYellowWing(), sanct: () => sanctAngelTalk('test'), gift: (p: GiftPlace, n: string) => openDonate(p, n), repairCap: (k: string, f: number) => repairCapPt(itemByKey(k), f), repairPt: (k: string) => repairPts(itemByKey(k), 1), repairCost: (k: string) => repairCost(k), killCash: (f: number) => hellKillCash(f), oremet: () => oremetCome(), oremetSlots: (d: string) => oremetSlots(d), plane: () => { const el = planeWindow(t().flightLine[0], t().flightTower); document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('show')); setTimeout(() => el.remove(), 7000); }, ferris: (m: 'lover' | 'friend' | 'family') => ferrisDate(m), planner: () => openFurnPlanner(), furnStore: (n: string) => openFurnStore(n), scrawl: () => scrawlAsk(), tele: () => openTelescope({ L: t(), zones: ALL_ZONES, start: homeZone(), load: loadZone, peek: (id) => net.peekZone(id) }), parcel: () => parcelFindTalk(), lifebook: () => { dlg.open({ name: 'x', exit: true }); return lifebookPeekTalk(); }, prof: (p: Parameters<typeof profileCard>[0]) => profileCard(p), loadDemo: (p: number) => { void loadingShow(t().zones['seoul-yeoksam']).then(() => loadingProgress(p)); }, goOut: () => goOut(), bar118: async (id: string) => { const z = await loadZone(id); const ps = barrierProps(z); const n: Record<string, number> = {}; for (const q of ps) n[q.kind] = (n[q.kind] ?? 0) + 1; return n; }, h163: { palace: (k: 'ticket' | 'counter' | 'buffet' | 'scrawl') => palaceSpot(k), herald: () => heraldTalk() }, h164: { tickets: () => openTickets(), immig: () => immigration(), airport: () => { if (world) openAirport(hereCity(), world.playerTile()); }, store: (k: 'mart' | 'pharmacy' | 'food' | 'cafe' | 'clothes', nm: string, cu?: string) => openStore(k, nm, cu), temp: () => realTemp(hereCity() as TempCity), money: (n: number) => moneyText(n), cur: () => wonRate() }, cab118: { list: (c: City, air = false) => cabDests(c, air), ride: (d: CabDest) => cabRide(d, hereCity()), city: () => hereCity(), open: (c: City) => void openCabMenu(c, 'street') }, job116: { opt: (k: number) => jobOptFor(k), post: (k: number) => openJobPost(k), apply: (k: number) => applyJob(k), quit: () => jobQuitTalk(), start: (k: number) => jobStartAt(k), tick: (dt: number) => jobTickWork(dt), lock: () => ({ cap: capFrac(), f: state.fatigue ?? 0, h: state.hunger ?? 0, mealT: state.mealT ?? 0 }), straw: () => strawSleep(), myTag: () => syncMyTag(true), zone: () => outerZone()?.id, watch: () => jobWatch(), leave: () => leaveNotice(), bankOpen: (n: string) => openBank(n), card: (slot: PortraitSlot) => openCharCard(slot, 'x', 'y') }, nlPrep: () => { dlg.open({ name: 'x', exit: true }); return prepareNextLife({ name: 'x', portrait: 'luen', exit: true }, null); }, lifePick: () => chooseLife('system2', lifeLine({ soul: { rank: 5, exp: 0 }, realm: 'hell', hell: { floor: 3 } as typeof state.hell }), lifeLine(state)), tr122: { set: (k: string) => { state.trait = k; world?.setGear(gear()); save(state); }, get: () => state.trait, choose: () => chooseTrait({ title: 'x', sub: 'y', ok: () => 'ok', current: trait() }), daily: () => traitDaily(), pick: (h: boolean) => pickNpc(h), airport: () => airportCounter(), gear: () => gear(), price: (e: number) => traitPrice(e), wage: (kind: string) => wageMul(trait(), kind), food: () => foodKey(), cab: (c: City) => cabDests(c) }, h141: { gk: (r: GkWhy) => talkToGoatKing(r), gate: (f: number) => capeGate(f), stage: () => hardenStage }, h144: { srv: () => { const w = world as unknown as { srvMobs: boolean; netRole: string; walkers: { srv?: boolean; mirror?: unknown; mdef?: { key: string; boss?: boolean }; down: number; nid?: number; hp: number; maxHp: number; x: number; y: number; elite?: boolean }[]; coins: { pid?: number; sv?: boolean }[]; loots: { pid?: number; sv?: boolean }[] } | null; if (!w) return null; const ms = w.walkers.filter((x) => x.srv); const local = w.walkers.filter((x) => !x.mirror && x.mdef && !x.mdef.boss); return { on: w.srvMobs, role: w.netRole, n: ms.length, local: local.length, list: ms.map((x) => ({ id: x.nid, k: x.mdef?.key, x: x.x, y: x.y, hp: x.hp, max: x.maxHp, down: x.down, el: !!x.elite })), piles: [...w.coins, ...w.loots].filter((o) => o.sv).map((o) => o.pid) }; }, want: () => net.srvSimFor(world?.zone.hell?.floor ?? 0), cfg: (c: unknown) => net.setNetCfg(c as Parameters<typeof net.setNetCfg>[0]) }, h160: { arc: (k: 0 | 1 | 2) => playArcade(k, X160[lang()].arc), discard: () => openDiscard('x'), acc: (n: number) => enhOddsFor(n, false, true) }, h158: { life: () => ({ life: state.life, born: state.bornAt, age: ageNow(), sick: sickHere(), inj: state.inj ?? 0, cap: capFrac(), died: state.diedAge ?? null }), setEnd: (ms: number) => { ensureLife(); if (state.life) state.life.end = Date.now() + ms; save(state); lockTick(); }, setIll: (k: Illness) => { ensureLife(); if (state.life) state.life.ill = k; }, born: (ago: number) => { state.bornAt = Date.now() - ago; delete state.life; ensureLife(); lockTick(); }, inj: (v: number) => { if (v > 0) state.inj = v; else delete state.inj; lockTick(); }, sym: () => { symNextAt = 0; symptomTick(); }, symDay: () => { symDay = -2; symptomTick(); }, ill: () => illCheck(), cal: () => calendar(), lock: () => paintLock(), roofEnter: () => { const z = world?.zone; if (!z || z.interior) return -1; const k = z.buildings.findIndex((b) => b.citytop); if (k < 0) return -1; const f = buildingFront(z, z.buildings[k]); if (!f) return -2; enterInterior(k, { i: f[0], j: f[1] }, null); return k; }, roofAt: () => { const z = world?.zone; const k = z ? z.buildings.findIndex((b) => b.citytop) : -1; return k < 0 || !z ? null : { k, b: z.buildings[k], front: buildingFront(z, z.buildings[k]) }; }, slip: (v: boolean | null) => { roofSlipForce = v; }, dead: (v: boolean | null) => { roofDeadForce = v; }, bino: (at: string) => leanAsk(at), view: (at: string) => openRoofView(at), looks: () => (world?.zone.interior?.furn ?? []).filter((q) => q.kind === 'lookout').map((q) => `${q.i},${q.j}`), talk: () => roofTalk(), drink: (ago: number) => { roofDrinkAt = Date.now() - ago; }, busy: () => ({ busy, dlg: dlg.isOpen }), elder: () => world?.startElderDeath(true), crowd: () => { const c = street?.viewCrowd(); return c && { ppl: c.ppl.length, moving: c.ppl.filter((p) => p.moving).length, cars: c.cars.length, boss: c.boss.length }; } }, h156: { hud: () => renderHud(), ill: (k?: Illness) => illCheck(k ?? 'heart'), reborn: () => rebirthFrom('heaven'), estate: () => { state.estateDue = true; }, banks: () => ({ here: state.bankAt, bank: state.bank, banks: state.banks }), save: () => save(state), bank: (n: string) => openBank(n), month: () => bankMonthTick(), rebirth: (f: 'hell' | 'heaven') => rebirthFrom(f) }, h154: { act: () => world?.activity(), idle: (sec: number) => { (world as unknown as { idleT: number }).idleT = sec; }, streak: (v: number) => { actStreak = v; }, clock: () => gameClock(), use: (k: string) => useItem(k), slow: () => fatSlowLeft(), why: (w: DeathWhy) => deathBanner(w), owe: (c: number) => { state.heaven = { ...state.heaven, svcOwe: c }; }, svcDay: () => state.heaven?.svcDay ?? null, left: () => svcLeftSay(), allDay: () => WorldScene.allDayService }, h153: { env: () => (envNow ? { ...envNow } : null), tick: () => tempTick(), temp: (v: number | null) => { devTemp = v; tempTick(); }, heat: (sev: number) => thirstHit(sev), chill: (sev: number) => chillHit(sev), dice: (k: 'heat' | 'cold', sev: number) => envDice(k, sev), win: () => envWin, due: (h: number, d: number) => { state.mealT = h; state.drinkT = d; }, need: () => ({ h: state.hunger ?? 0, d: state.thirst ?? 0, mt: state.mealT ?? 0, dt: state.drinkT ?? 0, cap: capFrac(), f: state.fatigue ?? 0 }), drink: (w: boolean) => drinkKey(w), food: () => foodKey() }, h147: { climb: () => world?.climbLadder(), tear: () => tearScene(), cloud: () => world?.cloudFeed(), open: () => { devFloorOpen = 14; }, go: (how: 'down' | 'up' = 'down') => enterHell(14, how) }, h146: { ios: () => iosInstallHint(), door: (how?: NaveHow) => enterNave(false, how), gq: () => naveGuildQueue(), owner: () => naveOwner }, h145: { nave: () => enterNave(true), out: () => leaveNave('door'), pass: (ms: number) => { state.insitorPass = ms > 0 ? Date.now() + ms : 0; save(state); }, fresh: () => { const h0 = hellState(); delete h0.insitor; delete h0.insitorAns; save(state); }, st: () => ({ nave: !!world?.zone.hell?.nave, zone: world?.zone.id, ins: world?.insitorAlive(), pass: insitorPassOk(), owner: naveOwner, floor: hellState().floor, srv: world?.srvMobs, interior: world?.zone.interior?.kind ?? null }) } }; // 개발용 확인 창구
  if (perfOn()) setPerf(true); // 34차: 관리자가 켜 둔 성능 표시
}

// ───────────────────────── 장면 전환 ─────────────────────────
/** 지금 서 있는 곳을 적어 둔다 (방 안이면 그 건물과, 일하는 중인지) */
function snapPos() {
  if (realm() === 'border') { delete state.pos; return; }
  if (scene !== 'world' || !world || world.isDead) { if (scene === 'shop') delete state.pos; return; }
  const inside = world.zone.interior;
  const base = inside && street ? street : world;
  const p = inside ? { x: inside.from.out.i + 0.5, y: inside.from.out.j + 0.5 } : base.netPos();
  state.pos = { w: realm(), z: base.zone.id, i: Math.floor(p.x), j: Math.floor(p.y), f: inHell() ? hellState().floor : undefined, k: inside ? inside.from.b : undefined, work: inside ? world.isWorkingInside || undefined : undefined };
}
/** 적어 둔 자리로 돌아간다 */
async function resumeAt(pos: NonNullable<typeof state.pos>) {
  await enterWorld([pos.i, pos.j], pos.z);
  if (!world || world.zone.id !== pos.z) return;
  if (pos.k !== undefined && world.zone.buildings[pos.k] && realm() === 'real' && canEnter(world.zone.buildings[pos.k])) { // 89차: 건물이 바뀌었으면(옛 광고판 빌딩 등) 그 앞 거리에서
    enterInterior(pos.k, { i: pos.i, j: pos.j }, null, !!pos.work);
  }
}
/**
 * 62차 오프닝: 비 오는 밤의 문 → (누르면) 종 · 음악 · 빛 → 주인공이 문에서 미스 황 앞까지 → '어서오세요. 또 오셨네요.' '기억은 나요?'
 * → 깃털 속에 Heaven's Manual이 떠올랐다 흩어지면 그때부터 조작. 주인공은 늘 그렇듯 무작위로 뽑힌 몸.
 */
let openingArrive: (() => void) | null = null;
let openingGreeted = false;
let openingOn = false;
/** 71차: 로고가 떠 있는 동안은 무적 (world 가 hooks.shielded 로 묻는다) */
let logoShield = false;
function logoAfterLoad() {
  if (document.querySelector('.op-root')) return;
  logoShield = true;
  const t0 = Date.now();
  const go = () => { void playLogo().finally(() => { setTimeout(() => { logoShield = false; }, 400); quitRuleNote(); }); };
  const wait = () => { if (document.querySelector('.zl:not(.done)') && Date.now() - t0 < 9000) { setTimeout(wait, 200); return; } setTimeout(go, 250); };
  setTimeout(wait, 400);
}
/** 131차: 접속해 로고가 끝나면 아래쪽에 한 번 — 안전한 곳이 아닌 데서 끄면 몸이 남는다 (지난번에 싸우다 껐으면 진하게) */
let quitRuleShown = false;
function quitRuleNote() {
  if (quitRuleShown) return;
  quitRuleShown = true;
  const X = X131[lang()], last = state.lastExit;
  const combat = !!last?.combat && Date.now() - last.at < 7 * 864e5;
  if (last) { delete state.lastExit; save(state); }
  setTimeout(() => toast(combat ? X.quitRuleCombat : X.quitRule, combat ? 'evil' : undefined), 900);
}
async function runOpening() {
  openingOn = true;
  const L = t();
  busy = true;
  bgm.preloadMusic();
  if (realm() !== 'real') { enterShop(false); busy = false; return; }
  enterShop(true, false); // 문 앞에 서 있기만
  shop.lock(false);
  try {
    await playOpening({
      gate: L.openGate,
      skip: L.openSkip,
      tap: L.openTap,
      lang: lang(),
      langs: [{ id: 'ko', label: '한국어' }, { id: 'en', label: 'English' }, { id: 'th', label: 'ไทย' }],
      setLang: (id) => { changeLang(id as Lang); if (!state.look) { state.region = defaultRegion(); save(state); renderHud(); } return { gate: t().openGate, skip: t().openSkip, tap: t().openTap, login: t().openLogin }; },
      // 89차: 다른 기기(설치한 앱 · 다른 브라우저)에서 살던 영혼 — 오프닝 없이 '이미 살고 있어요' 창으로
      login: net.account() ? undefined : L.openLogin,
      onLogin: () => { setTimeout(() => openSignup('login'), 300); },
      onOpen: () => { unlockAudio(); if (params.has('opening')) bgm.forceMusicOnce(); sfx.doorBell(); sfx.doorSlide(); },
      onEcho: () => sfx.doorBell(true), // 64차: 기억 속에서 한 번 더
      walk: () => new Promise<void>((res) => { openingArrive = res; shop.goTo('hwang'); }),
      talk: async () => { shop.lock(true); dlg.open({ name: L.clerk, portrait: 'miss-hwang' }); await dlg.say(L.openLine1); await dlg.say(L.openLine2); dlg.close(); },
      skipNow: () => { if (dlg.isOpen) dlg.close(); openingArrive = null; shop.lock(true); },
    });
  } finally {
    openingArrive = null;
    shop.lock(false);
    busy = false;
    openingGreeted = true; // 처음 말을 걸면 인사는 건너뛰고 몸에 대한 한마디부터
    talkedThisVisit = false;
    state.openingSeen = true;
    save(state);
    renderHud();
  }
}
/** 우주새 안도 쉬는 곳: 머문 시간만큼 체력이 찬다 (나올 때 계산) */
let shopSince = 0;
/** 48차: 하루 넘게 비웠다 돌아온 미가입자 — 가게 주인이 먼저 말을 건다 */
let comebackGreet = false;
function restInShop() {
  if (!shopSince) return;
  const sec = (performance.now() - shopSince) / 1000;
  shopSince = 0;
  const max = maxHp();
  state.hp = Math.min(hpTop(), (state.hp ?? max) + (restRegenPerMinute(max, state.soul?.stats?.fai ?? 1) / 60) * sec); // 119차: 피로 · 굶주림으로 잠긴 몫 위로는 차지 않는다 (볏짚에서 자는 동안 998 ↔ 1,005로 깜빡이던 것)
}
/** 119차: 지금 찰 수 있는 체력의 끝 = 최대 체력에서 피로 · 굶주림으로 잠긴 몫을 뺀 곳 (천국 · 경계는 잠금 없음) */
function hpTop() { return maxHp() * capFrac(); }

/** 31차 수쿰빗 필드 보스가 나올 수 있는 구역 · 다시 나올 때까지의 시간 · 구역을 열 때 나올 확률 */
/** 30차 길 안내 칩: 미스 황(황색날개)이 알려 준 곳으로 화살표가 이끄는 동안 위에 뜬다 — ✕로 끈다 */
function navChip(label: string | null) {
  document.querySelector('.nav-chip')?.remove();
  if (!label) return;
  const b = document.createElement('button');
  b.className = 'nav-chip';
  const s1 = document.createElement('span'); s1.textContent = t().navTo.replace('{place}', label);
  const x = document.createElement('i'); x.textContent = '✕';
  b.append(s1, x);
  b.title = t().navOff;
  b.onclick = () => { world?.clearGuide(); b.remove(); };
  document.body.appendChild(b);
}
// 30차: 가게 안에서도 차오르는 체력이 바로 보이게 — 1초마다 셈하고 체력 막대를 고친다 (예전엔 나갈 때 한 번에 계산)
setInterval(() => {
  if (scene !== 'shop' || !shopSince) return;
  restInShop();
  shopSince = performance.now();
  updateHpBar(state.hp ?? maxHp(), maxHp());
}, 1000);

function enterShop(fromStreet: boolean, walk = true) {
  scene = 'shop';
  closeChat(); chatKey.hidden = true; // 91차
  navChip(null); // 30차: 다른 곳으로 가면 길 안내는 끝
  workLine = '';
  shopSince = performance.now();
  document.querySelector('.store-panel')?.remove(); // 거리 가게·은행 창은 두고 오지 않는다
  setIndoor(true);
  talkedThisVisit = false;
  closeMenus();
  world?.stop();
  if (world) world.root.visible = false;
  { const r = realm(); shop.setRealm(r === 'border' ? 'real' : r); } // 48차: 천국 = 황색날개의 가게
  { const L = t(); shop.setMutter(inHell() ? L.hwanghonMutter : realm() === 'heaven' ? L.ywMutter : L.hwangMutter, () => dlg.isOpen || document.body.classList.contains('opening') || !!document.querySelector('.store-panel, .shop-menu')); } // 50차: 혼잣말 · 62차: 오프닝 중엔 조용히
  shop.setLabels(shopLabels());
  shop.setGoat(realm() === 'real' && Math.random() < 0.16); // 24차: 가끔 가게 안에 염소 (안에서는 들이받지 않는다)
  shop.setVampire(inHell() && hellState().floor === 3); // 88차: 3층 유황새 구석의 흡혈귀
  if (inHell()) preloadPortrait('hwanghon');
  shop.setLook(bodyLook(), gear()); // 입은 방어구 그대로 (맨몸이면 환자복 같은 처음 옷이 드러난다)
  refreshCage(); // 29차: 우리 안에 맡긴 물건
  shop.enter(fromStreet, walk);
  shop.start();
  renderHud();
  showStance(false);
  net.leaveZone();
}

async function enterWorld(at: 'door' | [number, number] = 'door', zoneId?: string) {
  setAdminVisit(!!net.account()?.admin); // 45차: 관리자는 아파트·콘도에도 들어가 본다
  setOwnerVisit(Object.keys(state.homes ?? {}).length > 0); // 54차: 집을 산 사람도
  restInShop();
  dropInterior();
  // 어느 구역: 우주새 문 = 아속. 자리로 들어가면 주어진 구역 → 지금 서 있던 현실 구역 → 아속 (모르는 구역(옛 저장)이면 우주새 문 앞)
  if (zoneId !== undefined && !ALL_ZONES.includes(zoneId) && zoneId !== HEAVEN_ID && !testZoneOk(zoneId)) { at = 'door'; zoneId = undefined; }
  const zid = at === 'door' ? homeZone() : zoneId ?? (world && !world.zone.hell && !world.zone.interior && ALL_ZONES.includes(world.zone.id) && cityOfZone(world.zone) === (state.region ?? 'bkk') ? world.zone.id : homeZone());
  if (inHell()) { enterHell(hellState().floor, 'shop'); return; }
  const zidH = realm() === 'heaven' ? HEAVEN_ID : zid; // 35차: 천국은 현실 지도가 아니라 천국 1층
  if (realm() === 'heaven' && zoneId !== HEAVEN_ID) at = 'door';
  shop.stop();
  scene = 'world';
  setIndoor(false);
  hud.hidden = true;
  ui.hidden = false;
  ui.className = 'scene loading';
  ui.textContent = t().loading;
  const [zone] = await Promise.all([loadZone(zidH), streetReady, zidH.startsWith('paris-') ? parisReady() : null]);
  ui.hidden = true;
  ui.textContent = '';
  ui.className = '';
  const want = realm() === 'ghost' ? 'ghost' : realm() === 'heaven' ? 'heaven' : 'real';
  // 43차: 천국에 새로 올 때마다 황색날개가 다시 따라붙는다 (지난번에 놓쳤어도)
  if (want === 'heaven' && world?.realm !== 'heaven' && state.heaven?.ywLost) { state.heaven = { ...state.heaven, ywLost: false }; save(state); }
  if (world && (world.zone.hell || world.realm !== want || world.zone.id !== zone.id)) { world.destroy(); world = null; }
  if (!world) {
    world = new WorldScene(app, zone, bodyLook(), () => enterShop(true), hooks, state.hp ?? maxHp(), { realm: want });
    app.stage.addChild(world.root);
  }
  world.root.visible = true;
  world.setLook(bodyLook());
  world.setGear(gear());
  world.setStats(effStats(), soulRank(), bornHp());
  if (at === 'door') world.placeAtDoor(state.hp ?? maxHp());
  else world.placeNear(at[0], at[1], state.hp ?? maxHp());
  world.setStance(stance);
  world.setInvisible(invisible());
  world.setAutoCounter(autoCounter());
  world.start();
  renderHud();
  showStance(want !== 'ghost');
  for (const nb of [zone.edges?.w, zone.edges?.e, zone.edges?.n, zone.edges?.s]) if (nb) loadZone(nb); // 이웃 구역은 미리
  if (pendingEater && want === 'real') { pendingEater = false; setTimeout(() => world?.sendEater(), 1500); }
  if (pendingGuide !== null && want === 'real' && zone.id === homeZone()) { world.setGuide(pendingGuide); pendingGuide = null; }
  if (want === 'heaven') { world.setYwFollow(ywShouldFollow()); world.setAccubusMode(state.heaven?.acc); }
  if (want === 'ghost') { net.leaveZone(); return; } // 귀신은 산 사람들 사이에 보이지 않는다
  joinNet(world);
  if (state.roofFall && want === 'real') resumeRoofFall(); // 161차: 떨어지다 창을 닫았던 몸
}

/** 89차: 같은 세계의 다른 구역으로 세계를 바꿔 세운다 (구역 끝 건너기 · 택시) — 로딩 덮개가 덮인 뒤에 부른다. 걷히는 것까지 */
async function swapZone(next: Zone, at: (w: WorldScene) => [number, number]) {
  if (!world) return;
  const want = world.realm, crime = world.crimeT;
  closeMenus();
  world.destroy();
  net.leaveZone();
  world = new WorldScene(app, next, bodyLook(), () => enterShop(true), hooks, state.hp ?? maxHp(), { realm: want });
  app.stage.addChild(world.root);
  world.crimeT = crime;
  world.setLook(bodyLook());
  world.setGear(gear());
  world.setStats(effStats(), soulRank(), bornHp());
  const [ni, nj] = at(world);
  world.placeNear(ni, nj, state.hp ?? maxHp());
  world.setStance(stance);
  world.setInvisible(invisible());
  world.setAutoCounter(autoCounter());
  world.start();
  renderHud();
  if (want === 'heaven') world.setYwFollow(ywShouldFollow());
  loadingProgress(0.86);
  for (let k = 0; k < 3; k++) await new Promise<void>((r) => requestAnimationFrame(() => r())); // 첫 땅 조각들이 덮개 아래에서 그려지게
  await loadingHide();
  showPlace(t().zones[next.id] ?? next.id, ''); // 131차: 부두의 안내 한 줄('거친 것들이 어슬렁거린다')은 뺐다
  snapPos();
  save(state);
  for (const nb of [next.edges?.w, next.edges?.e, next.edges?.n, next.edges?.s]) if (nb) loadZone(nb);
}

/** 19차: 구역 끝으로 걸어 나가면 이웃 구역으로 (같은 거리의 다음 토막). 좌표는 전체 지도 기준으로 맞춘다 */
let crossing = false;
let edgeNoteAt = -1e9;
async function crossEdge(dir: 'w' | 'e' | 'n' | 's', x: number, y: number) {
  if (!world || crossing || busy || world.zone.interior || world.zone.hell || dlg.isOpen) return;
  const z = world.zone;
  const id = dir === 'w' ? z.edges?.w : dir === 'e' ? z.edges?.e : dir === 'n' ? z.edges?.n : z.edges?.s;
  if (!id) { if (performance.now() - edgeNoteAt > 6000) { edgeNoteAt = performance.now(); toast(realm() === 'real' ? t().edgeTaxi : t().edgeEnd); } return; } // 87차: 현실 도시의 끝 → 공항은 승강장 택시로
  crossing = true;
  // 88차: 필드가 바뀌는 곳은 먼저 묻는다 ('다음 구역으로 이동하시겠습니까?')
  { const nm = t().zones[id] ?? id, c = nm.charCodeAt(nm.length - 1), ro = c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 > 0 && (c - 0xac00) % 28 !== 8 ? '으로' : '로';
    if (!(await moveAsk(t().moveZone.replace("'{name}'(으)로", `'${nm}'${ro}`).replace('{name}', nm)))) { crossing = false; return; } } // 131차: 부두 경고 한 줄은 뺐다
  if (!world || world.zone !== z) { crossing = false; return; }
  // 57차: 구역을 옮기는 동안 로딩 그림 · 온도계 막대 · 나는 우주새로 덮는다 (멈칫이 덮개 아래에서 지나가게)
  const shown = loadingShow(t().zones[id] ?? id);
  try {
    const next = await loadZone(id);
    loadingProgress(0.5);
    await shown;
    if (!world || world.zone !== z) { loadingDrop(); return; }
    loadingProgress(0.62);
    const o0 = z.origin ?? { i: 0, j: 0 }, o1 = next.origin ?? { i: 0, j: 0 };
    let ni = Math.floor(x) + o0.i - o1.i;
    let nj = Math.floor(y) + o0.j - o1.j;
    if (next.edges) ni = Math.max(next.edges.i0, Math.min(next.edges.i1 - 1, ni));
    if (next.edges && (dir === 'n' || dir === 's')) nj = dir === 'n' ? next.edges.j1 - 2 : next.edges.j0 + 1; // 128차 북 · 남: 이웃 구역의 맞닿은 끝 줄 바로 안쪽
    const want = world.realm;
    await swapZone(next, () => [ni, nj]);
    if (want !== 'ghost' && world) joinNet(world);
  } catch (e) {
    loadingDrop();
    throw e;
  } finally {
    crossing = false;
  }
}

/** 지옥 n층으로: 떨어짐(죽음·악업) · 계단 · 구덩이 · 황혼의 가게에서 나옴 · 다시 열기 */
/** 지옥으로 떨어지는 장면: 화면이 꺼지고 붉은 빛줄기가 위로 스쳐 간다 (떨어지는 느낌). 덮인 뒤 세계를 바꾸고 걷힌다 */
function hellFall(long: boolean) {
  return worldFade('hell', long);
}
/** 59차: 같은 세계 안에서 장면을 바꿀 때(방 · 섬 · 오두막 · 택시 · 예배 · 감옥 · 테라스)는 천국으로 건너가는 빛 대신 로딩 화면 */
function loadFx(title: string) {
  const covered = loadingShow(title);
  return { covered, done() { void loadingHide(); } };
}
/** 세계를 건너는 장면: 지옥은 붉은 어둠 속으로 떨어지고, 천국은 흰 빛 속으로 떠오른다 */
function worldFade(kind: 'hell' | 'heaven' | 'roof', long: boolean, text?: string) {
  const el = document.createElement('div');
  el.className = 'hell-fall' + (long ? ' long' : '') + (kind === 'heaven' ? ' heaven' : kind === 'roof' ? ' roof' : '');
  const streaks = Array.from({ length: long ? 26 : 14 }, () => {
    const l = (Math.random() * 100).toFixed(1), d = (Math.random() * (long ? 1.6 : 0.7)).toFixed(2), s = (0.35 + Math.random() * 0.5).toFixed(2), w = Math.random() < 0.25 ? 3 : 1;
    return `<i style="left:${l}%;animation-delay:${d}s;animation-duration:${s}s;width:${w}px"></i>`;
  }).join('');
  el.innerHTML = `<div class="hf-dark"></div><div class="hf-streaks">${streaks}</div><p class="hf-text"></p>`;
  if (long) el.querySelector('.hf-text')!.textContent = text ?? (kind === 'heaven' ? t().risingHeaven : t().fallingHell); // 158차 옥상에서 미끄러짐: 잿빛 어둠 · 위로 스치는 빛줄기
  document.body.appendChild(el);
  if (bgmMode() !== 'off') { if (kind !== 'heaven') plunge(long); else chime(); } // 42차: 배경 소리를 껐으면 건너가는 소리도 조용히
  requestAnimationFrame(() => el.classList.add('show'));
  const covered = new Promise<void>((r) => setTimeout(r, long ? 900 : 380));
  const minEnd = Date.now() + (long ? 2300 : 1000);
  return {
    covered,
    done() {
      setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 900); }, Math.max(0, minEnd - Date.now()));
    },
  };
}

/** 42차: 죽은 뒤 건너가는 장면이 화면을 덮고 있으면, 다음 세계로 들어가는 쪽이 그것을 걷는다 */
let passing: Passage | null = null;
async function enterHell(floor: number, how: 'fall' | 'drop' | 'up' | 'down' | 'shop' | 'resume' | 'teleport' | 'wash' | 'crusade' | 'nave' | 'naveOut' | 'naveUp', goat?: { reason: GkWhy; want: number } | null) {
  hellAreaLabel = null; // 44차: 새 층에선 구역 이름을 다시
  const pass = passing;
  passing = null;
  const fx = pass ?? (how === 'fall' || how === 'drop' || how === 'down' || how === 'teleport' ? hellFall(how === 'fall' || how === 'drop') : how === 'nave' || how === 'naveOut' || how === 'naveUp' ? loadFx(how === 'nave' || how === 'naveUp' ? t().hymnHallName : t().hellPlace.replace('{n}', '13').replace('{name}', floorDef(13).name[lang()])) : null); // 145차 대회당 안팎은 로딩 화면으로
  if (fx) await fx.covered;
  if (how === 'shop') restInShop();
  workLine = ''; // 하던 일은 이 세계에 두고 간다 ('일하는 중'이 따라오지 않게)
  const f = Math.max(1, Math.min(floorCap(), floor)); // 147차: 개발 중에는 아직 잠긴 14층도 (__hm.h147.open)
  const h = hellState();
  setRealm('hell');
  if ((h.floor === 13 && f !== 13) || how === 'naveOut') stopHymn(how === 'naveOut' && insitorPassOk()); // 103차: 13층을 떠나면 찬송도 멎는다 · 145차 대회당을 나서도
  if (how !== 'nave') { naveOwner = ''; clearTimeout(naveOutT); }
  h.floor = f;
  h.deepest = Math.max(h.deepest ?? 0, f, ...h.cleared); // 25차: 가 본 층은 다시 계단으로 내려갈 수 있다
  save(state);
  shop.stop();
  scene = 'world';
  setIndoor(false);
  closeMenus();
  document.querySelector('.store-panel')?.remove();
  await streetReady;
  naveEmpty = how === 'naveUp'; if (how !== 'nave' && how !== 'naveUp') naveLocked = false; // 148차: 14층에서 올라온 빈 대회당
  if (how === 'naveUp') naveOwner = 'e' + net.myId(); // 나 혼자의 빈 대회당
  const zone = how === 'nave' || how === 'naveUp' ? hymnNave() : hellZone(f); // 145차 찬송의 대회당 안쪽 (13층의 인스턴트)
  if (street) { street.destroy(); street = null; }
  if (world && world.zone !== zone) { world.destroy(); world = null; net.leaveZone(); }
  if (how === 'fall') state.hp = hpTop();
  if (!world) {
    world = new WorldScene(app, zone, bodyLook(), () => enterShop(true), hooks, state.hp ?? maxHp(), { realm: 'hell', bossDown: how !== 'nave' && bossDownNow(f), bossIn: how !== 'nave' && bossDownNow(f) ? Math.max(0, ((h.bossBack?.[f] ?? 0) - Date.now()) / 1000) : undefined }); // 49차: 쓰러진 층주는 30분 뒤 엘리베이터로 돌아온다 (95차: 돌아와 있으면 문 · 길 안내도 닫힌다)
    app.stage.addChild(world.root);
  }
  const w = world;
  w.root.visible = true;
  w.setLook(bodyLook());
  w.setGear(gear());
  w.setStats(effStats(), soulRank(), bornHp());
  const zh = zone.hell!;
  const hp = state.hp ?? maxHp();
  if (how === 'shop' || how === 'teleport') w.placeAtDoor(hp); // 103차: 관리자 순간이동은 그 층 유황새 문 앞으로 (93차에 10~13층 가게 자리가 마을 밖으로 옮겨져 마을 한가운데에 떨어지던 것)
  if (how === 'down' && f >= 6) scribeRumor(f, w); // 105차 통행국 서기의 소문 한 줄
  if (how === 'teleport') w.doorReady(); // 104차: 순간이동으로 문 앞에 서면 곧바로 들어갈 수 있게 (89차 잠깐 가림은 가게에서 나올 때만)
  else if (how === 'shop') { /* 151차: 유황새에서 나오면 그 문 앞 그대로 — 아래 마지막 줄(쉼터)로 흘러가 10~13층에선 층계 대기소로 옮겨지던 것 */ }
  else if (how === 'up' && f === 13) { const hb = zone.buildings.find((b) => b.cat === 'hymnhall'), fr = hb ? buildingFront(zone, hb) : null; if (fr) w.placeNear(fr[0], fr[1], hp); else w.placeNear(zh.down.i, zh.down.j - 1, hp); } // 147차: 14층 사다리로 올라오면 대회당 문 앞 (계단은 대회당이 덮었다)
  else if (how === 'up') w.placeNear(zh.down.i, zh.down.j - 1, hp); // 아래층에서 올라오면: 남쪽 끝 계단 머리
  else if (how === 'down') w.placeNear(zh.up.i, zh.up.j + (zh.exit === 'ford' ? 6 : f === 14 ? -2 : 2), hp); // 위층에서 내려오면: 이 층의 위층 길 들머리 · 148차 14층은 남북이 뒤집혀 사다리 북쪽
  else if (how === 'nave' && zh.nave) w.placeNear(zh.nave.enter.i, zh.nave.enter.j, hp); // 145차 대회당 안쪽: 남쪽 큰 문 안
  else if (how === 'naveUp' && zh.nave) w.placeNear(zh.nave.ladder.i, zh.nave.ladder.j + 1, hp); // 148차: 14층 사다리로 올라오면 제단 뒤 사다리 문 앞
  else if (how === 'naveOut' || (how === 'resume' && f === 13 && state.pos?.w === 'hell' && state.pos.z === 'hell-13nave')) { const hb = zone.buildings.find((b) => b.cat === 'hymnhall'), fr = hb ? buildingFront(zone, hb) : null; if (fr) w.placeNear(fr[0], fr[1], hp); else w.placeNear(zh.rest.i, zh.rest.j, hp); } // 대회당 문 앞 · 151차: 대회당 안에서 창을 닫았다 다시 열어도 (안쪽은 인스턴트라 문 앞에서)
  else if (how === 'resume' && state.pos?.w === 'hell' && state.pos.f === f && state.pos.z === zone.id) w.placeNear(state.pos.i, state.pos.j, hp); // 다시 열면 마지막 자리
  else w.placeNear(zh.rest.i, zh.rest.j, hp);
  w.setStance(stance);
  w.setAutoCounter(autoCounter());
  w.setInvisible(invisible()); // 관리자 투명은 층을 옮겨도 그대로
  // 45차 지옥 정벌: 노을이 곁에 서고, 쉬어도 체력이 차지 않는다
  w.setNoRegen(!!state.crusade);
  if (state.crusade) { w.summonNoeul(maxHp(), noeulDmg(), state.crusade.nhp ?? maxHp()); w.setCrusade(state.crusade.at + CRUSADE_GUARD_MS); } // 61차 후속: 노을의 체력 = 내 체력 · 칼은 예전의 4분의 1 (힘 · 무기를 따라 자란다)
  // 94차: 배불러 잠든 구르마는 잠깐만 잔다 (낮잠이 끝났으면 다시 굶주린다 — 먹인 수를 처음부터)
  if (zh.exit === 'ford' && !bossDownNow(f)) { if ((h.gurmaNap ?? 0) > Date.now()) w.gurmaSleep(undefined, h.gurmaNap! - Date.now()); else if (h.gurmaNap || (h.fed ?? 0) >= GURMA_FULL) { h.fed = 0; delete h.gurmaNap; save(state); } }
  w.start();
  if (pendingEater) { pendingEater = false; setTimeout(() => world?.sendEater(), 1500); } // 황혼의 가게에서 훔치다 걸렸다
  renderHud();
  showStance(true);
  // 31차: 떨어진 자는 먼저 142층 염소대왕의 방으로 (상담 중에 창을 닫았으면 다시 열 때도). 방을 나서면 이 층 휴식 마을
  const gw = goat ?? (how === 'resume' ? state.gkWait ?? null : null);
  if (gw) openGoatRoom(gw, !!pass);
  else if (how === 'nave' || how === 'naveUp') showPlace(t().hymnHallName, insitorPassOk() || how === 'naveUp' ? t().hymnHallSubQuiet : t().hymnHallSub); // 145차 · 148차 빈 대회당
  else if (how !== 'shop' && how !== 'resume' && how !== 'naveOut') showPlace(t().hellPlace.replace('{n}', String(f)).replace('{name}', floorDef(f).name[lang()]), floorDef(f).sin[lang()], FLOOR_PAIN[f]?.[lang()]); // 150차: 죄 아래 형벌 한 줄
  joinNet(w);
  if (pass) { hud.hidden = false; world?.wakeUp(2.8); } // 42차: 어둠이 걷히면 염소대왕의 방 바닥에서 눈을 뜬다
  void fx?.done();
  // 100차: 지전이 와 있으면 알린다 (지옥 은행 창구에서 받는다)
  if (!state.crusade && net.account()) void net.remitWaiting().then((n) => { if (n > 0 && world === w) setTimeout(() => toast(t().remitWaiting.replace('{n}', String(n)), 'good'), 3200); });
  // 69차: 12층에 처음 내려서면 지옥 군주의 신전으로 가는 길을 표시해 준다 (한 번만 · 칩의 ✕로 끈다)
  if (f === 12 && !gw && !state.templeTold) {
    const tb = w.zone.buildings.findIndex((b) => b.cat === 'dtemple');
    if (tb >= 0) { state.templeTold = true; save(state); setTimeout(() => { if (world !== w) return; w.guideToBuilding(tb); toast(t().templeFind); }, 2600); }
  }
}

/**
 * 관리자: 지옥 n층 휴식 마을로 바로 옮겨 간다 (지도 확인용). 지옥 밖(현실·천국·귀신)에서 왔으면 그 세계를 적어 두고
 * '원래 세계로' 단추로 돌아간다 — 환생이 아니라 시찰에서 돌아오는 것이라 몸·돈·업은 그대로다
 */
function adminTeleport(to: number | 'back' | 'heaven' | 'bkk' | 'seoul' | 'hk' | 'paris' | 'goat' | 'border' | 'terrace' | 'hlobby' | 'home' | 'condo' | 'apt' | 'random') {
  if (!net.account()?.admin || busy || dlg.isOpen) return;
  document.querySelector('.set-panel')?.remove();
  closeMenus();
  // 103차: 무작위 — 지금 구역 아무 데나 걸을 수 있는 칸으로 (실내면 먼저 밖으로)
  if (to === 'random') {
    if (!world) return;
    dropInterior();
    const z = world.zone;
    for (let k = 0; k < 600; k++) {
      const i = 2 + Math.floor(Math.random() * (z.W - 4)), j = 2 + Math.floor(Math.random() * (z.H - 4));
      if (!walkable(z, i, j)) continue;
      world.placeNear(i, j, state.hp ?? maxHp());
      toast(t().adminRandomAt.replace('{i}', String(i)).replace('{j}', String(j)));
      return;
    }
    return;
  }
  dropInterior();
  if (to === 'back') {
    const trip = state.adminTrip;
    if (!trip || trip === realm()) return;
    delete state.adminTrip;
    if (realm() === 'heaven' && state.heaven?.admin) delete state.heaven;
    if (realm() === 'border') delete state.border;
    if (trip === 'hell') { enterHell(hellState().floor, 'teleport'); return; }
    setRealm(trip);
    save(state);
    if (world) { world.destroy(); world = null; net.leaveZone(); }
    enterWorld('door');
    return;
  }
  // 시찰을 떠나기 전 세계를 기억한다 (이미 시찰 중이면 처음 세계를 그대로)
  if (!state.adminTrip) state.adminTrip = realm() as 'real' | 'ghost' | 'heaven' | 'hell';
  if (to === 'bkk' || to === 'seoul' || to === 'hk' || to === 'paris') { // 164차: 파리도 도시 이동 (그 도시에 사는 것으로)
    // 25차: 관리자 도시 이동 — 그 도시의 우주새 문 앞 (현실로) · 113차 홍콩은 백화점 사거리
    state.region = to;
    if (realm() !== 'real') { setRealm('real'); delete state.adminTrip; }
    save(state);
    if (world) { world.destroy(); world = null; net.leaveZone(); }
    enterWorld('door');
    return;
  }
  // 31차: 염소대왕의 방(142층) — 지금 묵는 층(없으면 3층) 휴식 마을 위에 연다. 나서면 그 층으로 떨어진다
  if (to === 'goat') {
    if (state.adminTrip === 'hell') delete state.adminTrip;
    if (inHell() && world) { openGoatRoom(null); return; }
    void enterHell(hellState().floor || HELL_START, 'teleport').then(() => openGoatRoom(null));
    return;
  }
  // 33차: 서울 달동네 골목 끝 내 집 (현실로 · 바로 집 안)
  if (to === 'home') {
    state.region = 'seoul';
    if (realm() !== 'real') { setRealm('real'); delete state.adminTrip; }
    save(state);
    if (world) { world.destroy(); world = null; net.leaveZone(); }
    void loadZone('seoul-gangnam').then(async (z) => {
      const h = z.home ?? z.door;
      await enterWorld([h.i, h.j], 'seoul-gangnam');
      const k = world?.zone.buildings.findIndex((b) => b.cat === 'home') ?? -1;
      if (k >= 0) enterInterior(k, { i: h.i, j: h.j }, null, false);
    });
    return;
  }
  // 47차: 사는 집 매물 문 앞 — 방콕 아속 콘도 · 서울 역삼 아파트 (현실로)
  if (to === 'condo' || to === 'apt') {
    const city = to === 'condo' ? 'bkk' : 'seoul';
    state.region = city;
    if (realm() !== 'real') { setRealm('real'); delete state.adminTrip; }
    save(state);
    if (world) { world.destroy(); world = null; net.leaveZone(); }
    const zid = city === 'bkk' ? 'bkk-asok' : 'seoul-gangnam';
    void loadZone(zid).then(async (z) => {
      const b = z.buildings.find((x) => x.cat === 'estate' && x.estate === city);
      const at: [number, number] = b ? [b.i0 + Math.floor(b.w / 2), b.j0 + b.d + 1] : [z.door.i, z.door.j];
      await enterWorld(at, zid);
    });
    return;
  }
  // 32차: 지옥 1층 환생 로비 (파샤르) — 지옥 밖이면 1층으로 내려가서 바로 로비 안
  if (to === 'hlobby') {
    if (state.adminTrip === 'hell') delete state.adminTrip;
    const lobby = () => { if (!world || world.zone.interior || !world.zone.hell) return; const k = world.zone.buildings.findIndex((b) => b.cat === 'rebirth'); const u = world.zone.hell.up; if (k >= 0) enterInterior(k, { i: u.i, j: u.j + 1 }, null, false); };
    if (inHell() && world && hellState().floor === 1) { lobby(); return; }
    void enterHell(1, 'teleport').then(lobby);
    return;
  }
  // 32차: 천국 환생의 테라스 (루엔) — 천국 밖이면 천국으로 건너가서 바로 테라스
  if (to === 'terrace') {
    const open = () => { if (!world || world.zone.interior || realm() !== 'heaven') return; const st = world.heavenStair ?? world.zone.door; /* 계단이 없는 구역이면 우주새 문 앞에서 바로 */ const b: Building = { i0: st.i, j0: st.j, w: 1, d: 1, h: 0, cat: 'terrace', color: '#ffffff' }; openRoom(interiorZone(b, -4, { i: st.i, j: st.j + 1 }, t().terraceName), null, false); };
    if (realm() === 'heaven' && world) { open(); return; }
    state.heaven ??= { admin: true };
    setRealm('heaven');
    save(state);
    if (world) { world.destroy(); world = null; net.leaveZone(); }
    const fx = worldFade('heaven', true);
    fx.covered.then(async () => { await enterWorld('door'); open(); fx.done(); });
    return;
  }
  // 31차: 경계의 해변 (시찰 중에는 불다가 환생을 재촉하지 않는다)
  if (to === 'border') {
    if (realm() === 'border') return;
    if (world) { world.destroy(); world = null; net.leaveZone(); }
    void enterBorder('zero');
    return;
  }
  if (to === 'heaven') {
    if (realm() === 'heaven') return;
    state.heaven ??= { admin: true };
    setRealm('heaven');
    save(state);
    if (world) { world.destroy(); world = null; net.leaveZone(); }
    const fx = worldFade('heaven', true);
    fx.covered.then(async () => { await enterWorld('door'); fx.done(); });
    return;
  }
  if (state.adminTrip === 'hell') delete state.adminTrip; // 지옥 안에서 층만 옮기는 것
  enterHell(to, 'teleport');
}

/** 123차: 잠깐 거리를 거쳐 다시 방으로 들어갈 때(속죄의 회당 부활) — 그 사이 남의 화면에 번쩍 보이지 않게 */
let netHold = false;
function joinNet(w: WorldScene) {
  // 123차: 방(환생 로비 · 지옥 로비 · 속죄의 회당 …)은 모두 나 혼자의 인스턴트 — 방 안에서는 어떤 경로로도 구역 채널에 들어가지 않는다
  if (netHold || w.zone.interior) return;
  w.myNetId = net.myId();
  // 천국은 같은 지도라도 다른 세계: 천국에 있는 사람끼리만 보인다
  // 98차: 노을과 가는 지옥 정벌은 나만의 지옥 (인스턴트) — 다른 영혼은 아무도 없다. 여럿이 저마다 노을을 데려와 한 층에 모이지 않게
  if (w.zone.hell?.nave) { // 145차 찬송의 대회당 안쪽 · 146차 공대: 입장(pub) · 파티 입장(pt — 파티가 다 들어갈 채널) · 길드 입장(g길드) — 모두 12인까지, 차면 다음 채널
    const key = net.naveKey(naveOwner || 'pub');
    if (naveOwner === 'pt') { const me = net.myId(), party = (partyNow()?.members ?? []).map((m) => m.id).filter((id) => id !== me); void net.pickChannel(key, { party, need: party.length + 1 }); }
    joinNetKey(w, key); return;
  }
  const solo = !!state.crusade && w.realm === 'hell';
  // 144차 2-2a 시험: ?srvsim=1 이면 지옥 들판은 서버가 괴물을 굴리는 시험 방(…~sim)으로 — 다른 사람과는 같은 시험 방끼리만 만난다
  // 144차: 서버가 괴물을 움직이는 지옥 층(관리자 스위치 · ?srvsim=1)은 …~sim 방 — 다른 사람과는 같은 방끼리만 만난다
  const base = solo ? `${w.zone.id}~solo~${net.myId()}` : w.realm === 'heaven' ? `${w.zone.id}~heaven` : net.hellKey(w.zone.id);
  w.setSrvMobs(false); // 144차: 서버 몹 방인지는 들어간 뒤 서버가 알려 준다 ('me'.sim)
  if (solo) { joinNetKey(w, base); return; } // 나만의 지옥은 채널이 없다
  // 129차 채널: 로비를 보고 들어갈 채널을 고른다 (손으로 고른 채널 → 파티원 곁 → 정원이 안 찬 앞 채널)
  const want = chanWant; chanWant = 0;
  const me = net.myId(), party = (partyNow()?.members ?? []).map((m) => m.id).filter((id) => id !== me);
  const seq = ++chanSeq;
  void net.pickChannel(base, { want, party, hidden: invisible() }).then((c) => {
    if (!c || seq !== chanSeq || world !== w || netHold || w.zone.interior) return; // 고르는 사이 다른 곳으로 갔다 · 다시 고르기 시작했다
    joinNetKey(w, net.channelKey(base, c));
    renderChanChip();
  });
}
/** 129차: 손으로 고른 채널 (다음 joinNet 한 번만) */
let chanWant = 0, chanMovedNote = false, chanSeq = 0;
net.onLobby(() => renderChanChip());
// 채널 번호가 정해졌다 (Supabase: 고른 때 · 전용 서버: 서버가 알려 준 때)
net.onNetMode(() => { if (scene === 'world' && world && !world.zone.interior) { for (const id of world.leaveChannel()) tradePeerGone(id); refreshParty(); joinNet(world); renderChanChip(); } }); // 135차: 관리자가 실시간 길을 바꿨다 — 지금 구역을 새 길로
net.onChannel((c) => { renderChanChip(); if (chanMovedNote) { chanMovedNote = false; toast(X129[lang()].chanMoved.replace('{n}', String(c)), 'good'); } });
/** 상단 장소 줄 곁의 채널 표시 — 채널이 둘 이상 열렸거나 내가 2채널 이상에 있을 때만 (한 채널뿐이면 숨긴다) */
function renderChanChip() {
  const b = hud.querySelector('.ch-chip') as HTMLButtonElement | null;
  if (!b) return;
  const counts = net.channelCounts(), c = net.channelNow();
  const show = scene === 'world' && !!world && !world.zone.interior && counts.size > 0 && (counts.size >= 2 || c > 1);
  b.hidden = !show;
  if (show) b.textContent = X129[lang()].chanTag.replace('{n}', String(c));
}
/** 채널 고르기: 열린 채널마다 사람 수 · 새 채널 열기 */
async function openChannels() {
  if (!world || busy || dlg.isOpen || crossing || world.zone.interior) return;
  const X = X129[lang()], why = world.canSwitchChannel();
  if (why !== 'ok') { toast(why === 'fight' ? X.chanFight : X.chanBusy, 'evil'); return; }
  const counts = net.channelCounts(), cur = net.channelNow();
  const list = [...counts.keys()].sort((a, b) => a - b);
  const next = Math.max(cur, ...list) + 1;
  const opts = list.map((n) => X.chanLine.replace('{n}', String(n)).replace('{p}', String(counts.get(n) ?? 0)) + (n === cur ? X.chanHere : (counts.get(n) ?? 0) >= net.chCap(world!.realm === 'heaven' ? `${world!.zone.id}~heaven` : world!.zone.id) ? X.chanFull : ''));
  busy = true;
  dlg.open({ name: X.chanTitle });
  await dlg.say(X.chanAsk);
  const c = await dlg.choose([...opts, X.chanNew.replace('{n}', String(next)), X.chanStay], [list.indexOf(cur)]);
  dlg.close(); busy = false;
  if (c < 0 || c > opts.length) return;
  const to = c === opts.length ? next : list[c];
  if (to !== cur) switchChannel(to);
}
/** 같은 자리에서 채널만 옮긴다 (구역을 다시 불러오지 않는다) */
function switchChannel(to: number) {
  const w = world;
  if (!w || w.zone.interior) return;
  const X = X129[lang()], why = w.canSwitchChannel();
  if (why !== 'ok') { toast(why === 'fight' ? X.chanFight : X.chanBusy, 'evil'); return; }
  chanWant = to; chanMovedNote = true;
  bossLockNote(w); // 130차: 이 구역 보스의 몫을 이미 받았으면 옮기기 전에 알린다 (옮기는 것은 막지 않는다)
  net.leaveZone();
  for (const id of w.leaveChannel()) tradePeerGone(id);
  refreshParty();
  renderChanChip();
  joinNet(w);
}
function joinNetKey(w: WorldScene, key: string) {
  net.joinZone(key, () => (scene === 'world' && world ? { info: myInfo(), pos: world.netPos(), alone: world.netAlone } : null), (id, info, pos) => w.upsertRemote(id, info, pos), (id) => { w.removeRemote(id); tradePeerGone(id); refreshParty(); }, {
    hit: (from, dmg, crit, kind, lv, atk) => w.pvpHit(from, dmg, crit, kind, lv, atk),
    down: (victim, by, cash, crim) => w.pvpDown(victim, by, cash, crim),
  }, {
    // 41차: 같은 구역에서 먼저 온 사람(방장)의 몹을 모두가 함께 본다
    role: (h, id, n) => w.setNet(h, id, n),
    snap: (h, l, t) => w.mobSnap(h, l, t),
    desc: (h, l) => w.mobDesc(h, l),
    req: (_f, ids) => w.mobReq(ids),
    hit: (f, id, d, c, k) => w.mobHitIn(f, id, d, c, k),
    strike: (id, d, c, k, h) => w.mobStrikeIn(id, d, c, k, h),
    kill: (id, by, h) => w.mobKillIn(id, by, h),
    event: (h, ev) => w.mobEvent(h, ev), // 52차
    guard: (f, p) => w.guardIn(f, p), // 134차
    restore: (l) => w.mobRestore(l), // 143차 2-1
    srv: (on) => { if (world === w) w.setSrvMobs(on); }, // 144차 2-2a: 서버가 들판 괴물을 굴리는 방
  });
  w.mobOut = { snap: net.sendMobSnap, desc: net.sendMobDesc, req: net.sendMobReq, hit: net.sendMobHit, strike: net.sendMobStrike, kill: net.sendMobKill, event: net.sendMobEvent, lootTake: net.sendLootTake, guard: net.sendGuardAlarm, ledger: net.sendMobLedger, srv: net.sendSrv }; // 144차 2-2b: 서버 몹에게 하는 일
  setLootReq((from, id) => { if (world === w) w.lootReq(from, id); }); // 69차: 손님이 나눔 더미를 줍겠다고 했다
}

function leaveShop() {
  state.visits += 1;
  save(state);
  enterWorld();
}

// ───────────────────────── 거리에서 오는 일 ─────────────────────────
let regenGlowT = 0; // 49차: 체력 막대 차오름 빛
const hooks: WorldHooks = {
  busy: () => busy || dlg.isOpen, // 172차 소매치기 이벤트는 대화 · 장면 중엔 쉰다
  noShots() {
    const wi = state.equip?.weapon ? itemByKey(state.equip.weapon) : null;
    const L = t();
    toast(state.unloaded && wi?.note !== 'fuel' ? L.unloadedToast : wi?.note === 'needsArrows' ? L.noArrows : wi?.note === 'needsRifle' ? L.noRifleAmmo : wi?.note === 'fuel' ? L.fuelOut : L.noAmmo);
  },
  goatKing: () => (gkPending ? talkToGoatKing(gkPending.reason, gkPending.want) : talkToGoatKing('visit')),
  goatKingWalk: () => void talkToGoatKing('walk'),
  changer: () => void talkToChanger(),
  notice(text) { toast(text, 'evil'); },
  thanks(n) {
    // 34차: 도움받은 행인이 쥐여 준 사례
    state.wallet = (state.wallet ?? 0) + n;
    ecoLog('earn', 'thanks', n);
    save(state); updateHud();
    toast(t().thanksGot.replace('{n}', priceText(n)), 'good');
  },
  passerGift(kind, name) {
    // 48차: 사례 — 물 · 과자 · 붕대 · 약 같은 손에 든 것, 또는 길 정보(위에 표시가 뜬다)
    if (kind === 'tip') { toast(t().tipToast.replace('{name}', name ?? ''), 'good'); return; }
    const pool = ['water', 'cola', 'choco', 'chips', 'bandage', 'plaster', 'painkiller', 'saline', 'ricebox', 'noodle'].map(itemByKey).filter((it) => it && worldOk(it));
    const it = pool[Math.floor(Math.random() * pool.length)];
    if (!it) return;
    const n = it.price <= 20 ? 1 + Math.floor(Math.random() * 3) : 1;
    for (let k = 0; k < n; k++) addToBag(it);
    save(state); renderQuick();
    toast(t().giftToast.replace('{item}', it.name[lang()]).replace('{n}', String(n)), 'good');
  },
  money(n) {
    state.wallet = (state.wallet ?? 0) + n;
    ecoLog('earn', 'drop', n);
    updateHud();
  },
  stolen(n, why) {
    const got = Math.max(0, Math.min(Math.floor(state.wallet ?? 0), Math.round(n)));
    state.wallet = (state.wallet ?? 0) - got;
    ecoLog('spend', 'theft', got);
    save(state);
    updateHud();
    if (got > 0) toast((why === 'interest' ? X168[lang()].interestToast : t().pickpocketToast).replace('{n}', moneyText(got)), 'evil'); // 168차: 수금원의 이자는 따로 (소매치기 알림이 뜨던 것)
    return got;
  },
  elder(name) {
    talkToElder(name);
  },
  wage(n, where, stiffed) {
    const L = t();
    const amt = (Math.floor(n * 100) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 });
    if (stiffed) {
      // 19차: 일을 시킬 만큼 시키고 한 푼도 주지 않고 내쫓는 사장
      npcSay(L.bossOf.replace('{shop}', where), L.stiffLines[Math.floor(Math.random() * L.stiffLines.length)]);
      toast(L.stiffToast.replace('{n}', amt));
      return;
    }
    if (n <= 0) return;
    // 98차: 외국인은 일당에서 취업 허가 수수료 10%를 뗀다
    if (foreignHere()) {
      const got = Math.floor(n * FOREIGN_WAGE * 100) / 100, fee = Math.round((n - got) * 100) / 100;
      state.wallet = (state.wallet ?? 0) + got;
      ecoLog('earn', 'work', got); ecoLog('spend', 'fee', fee);
      updateHud();
      toast(L.wageForeign.replace('{n}', moneyText(got)).replace('{f}', moneyText(fee)), 'good');
      return;
    }
    state.wallet = (state.wallet ?? 0) + n;
    ecoLog('earn', 'work', n);
    updateHud();
    toast(L.wagePaid.replace('{n}', amt), 'good');
  },
  deed(key, opt) {
    if (key === 'hellMonster' && state.crusade) state.crusade.kills++; // 45차: 정벌 중 쓰러뜨린 수
    recordDeed(key, opt);
  },
  hp(hp, max) {
    // 49차: 저절로 차는 중이면 체력 막대에 은은한 빛이 흐른다 (들판에서도 찬다는 것이 보이게)
    const bar = document.querySelector('#hud .hpbar');
    if (bar && hp > (state.hp ?? 0) && hp < max && hp - (state.hp ?? 0) < max * 0.02) { bar.classList.add('regen'); clearTimeout(regenGlowT); regenGlowT = window.setTimeout(() => bar.classList.remove('regen'), 1500); }
    state.hp = Math.max(0, hp);
    updateHpBar(hp, max);
    autoHealCheck(hp, max);
  },
  nav(label) {
    navChip(label);
  },
  wear(kind) {
    wear(kind);
  },
  // 31차 필드 보스 — 수쿰빗: 마피아 두목(아속 밖 구역, 2시간마다 다시 나올 수 있다) · 방콕의 대식자(나나·프롬퐁, 6시간).
  // 구역을 열 때 가끔 나타나고, 나타나면 쓰러질 때까지 그 자리에 남는다. 지옥: 층마다 하루 한 번 (쓰러뜨리면 다음 날)
  fieldBoss(zoneId) {
    const out: { key: string; i?: number; j?: number; hp?: number }[] = [];
    const fb = (state.fb ??= {});
    if (inHell()) {
      const key = FIELD_BOSS[hellState().floor];
      if (!key) return out;
      const s0 = fb[key];
      if (s0?.day === today() && s0.dead) return out;
      if (s0?.day === today() && s0.alive?.zone === zoneId) out.push({ key, ...s0.alive });
      else out.push({ key });
      return out;
    }
    if (realm() !== 'real') return out;
    for (const [key, rule] of Object.entries(FB_REAL)) {
      const s0 = fb[key];
      if (rule.window && !locustOn()) { if (s0?.alive) { delete s0.alive; save(state); } continue; } // 164차: 30분이 지나면 날아갔다 (다친 몸도 함께)
      if (s0?.alive) { if (s0.alive.zone === zoneId) out.push({ key, ...s0.alive }); continue; }
      if (!rule.zones.includes(zoneId) || Date.now() < (s0?.due ?? 0)) continue;
      if (Math.random() < rule.chance) out.push({ key });
    }
    return out;
  },
  monksBeaten() { setTimeout(() => void buldaTsk(), 1200); }, // 126차 경계: 완성자를 모두 이겼다
  fbossAt(key, i, j, hp, mx) {
    const fb = (state.fb ??= {});
    fb[key] = { ...(fb[key] ?? {}), alive: { zone: world?.zone.id ?? '', i, j, hp, mx }, day: today(), dead: false };
    save(state);
  },
  tickError(msg) { if (net.account()?.admin) toast(`⚠ ${msg.slice(0, 140)}`, 'evil'); }, // 61차: 관리자에게만 오류 첫 줄
  bossClaim(b, kid, peek) { return bossClaim(b, kid, !!peek); }, // 130차 채널 잠금
  talkLocked() { toast(X132[lang()].talkLock); },
  shot() { net.pokePos(); }, // 136차: 쏜 화살이 남의 화면에 늦지 않게 // 132차 싸우는 중엔 말 걸기 · 프로필 잠금 (끝나고 3초)
  srvStreetSoon(zoneId) { return realm() === 'real' && !state.crusade && net.srvStreetFor(zoneId); }, // 166차 4-5b: 곧 서버가 필드 보스를 내는 방
  fbossDown(key, mine) {
    const fb = (state.fb ??= {});
    fb[key] = { due: Date.now() + (FB_REAL[key]?.every ?? 0), day: today(), dead: true };
    if (mine) addRecord('fb', key); // 60차 3단계: 무명의 기록관이 적는다
    save(state);
    if (mine) toast(t().fbDownToast.replace('{name}', (t().fbName as Record<string, string>)[key] ?? key), 'good'); // 31차: 내가 거든 때만 알린다
  },
  over(n) {
    // 21차: 넘치는 체력 — 체력 막대 오른쪽에 금빛 +숫자 (118차: 비즈니스석 덤 체력과 합쳐 보인다)
    overNow = n; paintOver();
  },
  buff(n) {
    if (state.flyBuff) { state.flyBuff.hp = Math.max(0, n); if (n <= 0) { delete state.flyBuff; save(state); toast(t().bizBuffGone); } }
    paintOver();
  },
  buffGet() { return bizBuff(); },
  died(cause) {
    if (state.flyBuff) { delete state.flyBuff; save(state); } // 118차: 죽으면 비행기에서 아낀 힘도 끝
    // 154차 죽음의 이유: 화면 가운데 붉게 (그 뒤 죽음 창이 뜬다)
    const why: DeathWhy = realm() === 'heaven' ? 'angel' : deathWhy ?? (cause === 'ill' ? 'ill' : cause === 'fall' ? 'fall' : cause === 'heat' ? 'heat' : cause === 'cold' ? 'cold' : cause === 'car' ? 'car' : cause === 'drown' ? 'drown' : cause === 'burn' ? 'burn' : cause === 'thorn' ? 'thorn' : cause === 'starve' ? 'starve' : world?.killedByPk ? 'pk' : cause === 'hell' || cause === 'oremet' || inHell() ? 'demon' : 'beaten');
    deathWhy = null;
    deathBanner(why);
    if (realm() === 'heaven') { heavenFaint(); return; }
    const env = cause === 'drown' || cause === 'burn' || cause === 'thorn' || cause === 'heat' || cause === 'cold' || cause === 'fall';
    // 157차: 현실의 익사 · 추락 · 더위 · 추위는 싸움 기록(맞아 죽음)을 남기지 않는다 · 지옥에서 치명타에 밀려 떨어진 것은 악마에게 죽은 것 (스스로 뛰어든 것만 씻김에 들지 않는다)
    showDeath(cause === 'ill' ? 'starve' : env ? (inHell() ? (cause === 'fall' && world?.inFight ? 'hell' : 'suicide') : 'starve') : cause, why); // 156차(3): 병사는 싸움 기록 없이 // 156차: 현실의 익사 · 불 · 가시는 현실의 죽음 흐름 그대로 (이유만 다르다)
  },
  heavenFood(from, cart) {
    heavenFood(from, cart);
  },
  ywLost() {
    state.heaven = { ...state.heaven, ywLost: true };
    save(state);
    toast(t().ywLostToast);
  },
  hutDoor(which) { void hutDoor(which); },
  palaceSpot(kind) { void palaceSpot(kind); }, // 52차 주민센터 번호표 · 창구 · 배식대
  deptDoor(dept) { void enterDept(dept); }, // 53차 지붕 빌딩 복도의 문
  discard(name) { openDiscard(name); }, // 53차 쓰레기장 천사
  sparEnd(win) { sparEnd(win); },
  ferrisDate(mode) { void ferrisDate(mode); }, // 54차 // 54차 도장 대련 끝
  pastItem() { const ps = state.pastItems ?? []; if (!ps.length || state.pastFoundDay === today() || Math.random() > 0.5) return null; return ps[Math.floor(Math.random() * ps.length)]; }, // 54차 쓰레기장의 지난 생 물건 (하루 한 번쯤)
  pastFound(key) { state.pastFoundDay = today(); const ps = state.pastItems ?? []; const k = ps.indexOf(key); if (k >= 0) ps.splice(k, 1); save(state); const it = itemByKey(key); setTimeout(() => { if (busy || dlg.isOpen) return; busy = true; dlg.open({ name: '', monologue: true }); void dlg.say(pick(t().pastLines).replace('{item}', it ? it.name[lang()] : key)).then(() => { dlg.close(); busy = false; }); }, 400); },
  arrowBack() { addArrows(state.arrowKey ?? 'arrows', 1); renderAmmo(); save(state); }, // 54차 화살 다시 줍기
  stuck(line) { // 87차: 걸음이 막혔던 때 — 이 기기에 열두 줄까지 (관리자만 정보 서랍에서 본다)
    try { const a = JSON.parse(localStorage.getItem('hm.stuckLog') ?? '[]') as string[]; a.push(`${new Date().toLocaleString('sv-SE').slice(5, 16)} ${__BUILD__} ${line}`); localStorage.setItem('hm.stuckLog', JSON.stringify(a.slice(-12))); } catch { /* 무시 */ }
  },
  telescope() { openTelescope({ L: t(), zones: ALL_ZONES, start: homeZone(), load: loadZone, peek: (id) => net.peekZone(id) }); }, // 54차 망원경
  cityView(at) { void leanAsk(at); }, // 158차 옥상 전망대 · 165차 난간 너머 내려다보기
  dropShare(x, y, kind, item, qty, life) { return net.dropPut(world?.zone.id ?? '', x, y, kind, item, qty, life); }, // 54차 떨군 물건 나누기
  dropList() { return world ? net.dropList(world.zone.id) : Promise.resolve(null); },
  dropTake(id) { return net.dropTake(id); },
  // 55차 현실 PK: 오늘 해친 사람 수 · 대식자에게 쓰러지면 장비 하나 · 선한 이의 가호와 부활
  pkVictim(rid) {
    const d = today();
    if (state.pk?.day !== d) state.pk = { day: d, n: 0, ids: [] };
    if (!state.pk.ids.includes(rid)) { state.pk.ids.push(rid); state.pk.n += 1; save(state); }
    return state.pk.n;
  },
  eaterKill() {
    if (Math.random() > 0.8 * faithDropMul(effStats().fai)) return null; // 78차: 신앙이 높으면 덜 떨군다
    const eq = state.equip ?? {};
    const worn = Object.entries(eq).filter(([, k]) => !!k && !!itemByKey(k as string) && !itemByKey(k as string).hell && !itemByKey(k as string).heaven) as [Slot, string][];
    if (!worn.length) return null;
    const [slot, key] = worn[Math.floor(Math.random() * worn.length)];
    delete eq[slot];
    const bag = (state.bag ??= {});
    bag[key] = Math.max(0, (bag[key] ?? 1) - 1); if (!bag[key]) delete bag[key];
    save(state);
    world?.setGear(gear());
    toast(withItem(t().eaterDropped, itemByKey(key).name[lang()]), 'evil');
    return key;
  },
  // 114차 PK 패널티: 이번 윤회의 악행이 100이면 반드시, 그 아래는 (악행/100)^1.5 — 끼고 있거나 가방에 든 장비 하나 (이 세계에서 쓰는 것만 · 지니는 물건 · 박살난 것 · 천국 물건은 빼고)
  // 신앙 · 에틸라도 막지 못한다 (사람을 친 값)
  karmaDrop() {
    if (Math.random() >= karmaDropChance(state.deeds?.evil ?? 0)) return null;
    const ok = (k: string) => { const it = itemByKey(k); return !!it && isGearItem(it) && !isAmmo(it) && it.note !== 'fuel' && !it.keep && !it.wreck && !it.heaven && worldOk(it); };
    const eq = state.equip ?? {}, bag = (state.bag ??= {});
    const worn = (Object.entries(eq) as [Slot, string | undefined][]).filter(([, k]) => !!k && ok(k)) as [Slot, string][];
    const wornN = (k: string) => Object.values(eq).filter((v) => v === k).length;
    const loose = Object.keys(bag).filter((k) => (bag[k] ?? 0) > wornN(k) && ok(k));
    const all: [Slot | null, string][] = [...worn, ...loose.map((k) => [null, k] as [null, string])];
    if (!all.length) return null;
    const [slot, key] = all[Math.floor(Math.random() * all.length)];
    if (slot) delete eq[slot];
    bag[key] = Math.max(0, (bag[key] ?? 1) - 1); if (!bag[key]) delete bag[key];
    if (slot) wearRefresh();
    save(state);
    world?.setGear(gear());
    toast(withItem(t().karmaDropped, itemByKey(key).name[lang()]), 'evil');
    return key;
  },
  faithWard() {
    const d = state.deeds ?? { good: 0, evil: 0 };
    if (!(d.good > d.evil)) return false;
    return Math.random() * 100 < Math.min(60, 15 + effStats().fai * 0.6);
  },
  hellSave() { // 78차: 지옥에서 죽을 고비 — 신앙 × 0.03% (99 → 약 3%), 30분에 한 번
    if (Date.now() - (state.hellSaveAt ?? 0) < HELL_SAVE_COOLDOWN_MIN * 60e3) return false;
    if (Math.random() * 100 >= hellSaveChance(effStats().fai)) return false;
    state.hellSaveAt = Date.now(); save(state);
    return true;
  },
  pkResurrect() {
    const d = state.deeds ?? { good: 0, evil: 0 };
    if (!(d.good > d.evil)) return false;
    if (Date.now() - (state.resAt ?? 0) < RESURRECTION_COOLDOWN_H * 3600e3) return false;
    if (Math.random() * 100 >= Math.min(45, resurrectionChance(effStats().fai) + 20)) return false;
    state.resAt = Date.now(); save(state);
    return true;
  },
  dumpGoldAsk() { void net.counterGet('discard').then((n) => { if (n !== null && world?.zone.heavenGen) world.setDumpGold(n); }); }, // 54차 금빛 더미
  heavenTaxi(stop) { void heavenTaxi(stop); }, // 53차 천국 택시 천사
  mallSpot(kind) { void mallSpot(kind); }, // 52차 실내 몰
  cab(where) { void (where === 'back' ? cabBack() : cabTalk('rank')); }, // 87차 택시 기사 · 89차 시내 어디든
  parisArrest() { void parisArrest(); }, // 169차 진압 경찰에게 연행
  hk(role, name) { void hkTalk(role, name); }, // 113차 홍콩 거리 사람
  ward() { return (state.hkWard ?? 0) > Date.now(); }, // 113차 타소인
  cabHail() { void cabTalk('street'); }, // 89차 길에서 불러 세운 택시
  immig() { void immigration(); },
  promo(username) { promoTap(username); },
  bed(room) { void bedAsk(room); },
  accDate(key) { accDate(key); },
  twinsTalk() { void twinsTalk(); },
  heavenAct(what) {
    heavenAct(what);
  },
  accubus(name) {
    void talkToAccubus(name);
  },
  edge(dir, x, y) {
    crossEdge(dir, x, y);
  },
  dara() { void daraTalk(); }, // 128차 홍콩 부두 방파제의 다라
  prince() { void princeTalk(); }, // 128차 천국 섬 끝의 왕자
  menu(title, sub, options, x, y) {
    openTargetMenu(title, sub, options.map((o) => ({ ...o, label: wonify(o.label) })), x, y);
  },
  say(name, text, portrait) {
    npcSay(name, text, portrait);
  },
  inspectCard(slot, name, text) { void openCharCard(slot, name, text); }, // 170차 살펴보기 캐릭터 이미지 창
  adLink(item) { void adLinkAsk(item); }, // 114차 후속
  insitorDue() { return inHell() && !!world?.zone.hell?.nave && !insitorPassOk() && !state.crusade && !naveEmpty; }, // 148차: 14층 사다리로 올라온 빈 대회당은 조용하다 // 145차: 찬송의 대회당 안쪽에서만 · 이번 주에 이겼으면 조용하다
  insitorPassed() { return insitorPassOk(); },
  insitorEvent() { void insitorEvent(); },
  insitorUp() { void insitorLines(); },
  insitorDown() { insitorWon(); },
  naveExit() { if (naveLocked) { toast(t().naveLockedOut); return; } void leaveNave('door'); }, // 148차: 이긴 뒤 30초 — 문이 열리지 않는다
  work(st) {
    const j = state.job; // 116차: 일터 · 오늘 몇 시간째 · 받을 돈 (받을 돈은 하루를 채우거나 퇴사할 때)
    workLine = st ? (j ? t().jobLine.replace('{shop}', j.name).replace('{h}', String(Math.min(8, Math.floor(j.sec / JOB_HOUR_SEC)))).replace('{n}', moneyText(j.owed)) : wonify(t().workingLine.replace('{name}', st.name).replace('{n}', st.earned.toFixed(2)))) : ''; // 35차: 서울에서 일하면 원화로
    workLine = keepChunks(workLine); // 171차: '받 / 을 돈'처럼 낱말 가운데서 꺾이지 않게 — 줄은 ' · ' 사이에서만 바뀐다
    const el = hud.querySelector('.work');
    if (el) { el.textContent = workLine; el.setAttribute('title', st ? t().workOut : ''); }
    hud.querySelector('.hud-left')?.classList.toggle('working', !!st);
    // 가게 안에서 일할 때만 '그만두기' 단추 (붙이거나 뗄 때만 다시 그린다)
    if (!!hud.querySelector('.work-stop') !== (!!st && !!world?.isWorkingInside)) renderHud();
  },
  // 116차 일자리
  jobOpt(k) { return jobOptFor(k); },
  jobPost(k) { openJobPost(k); },
  jobQuit() { void jobQuitTalk(); },
  workStopped() { void workStopTalk(false); }, // 170차 후속: 거리(가게 앞)에서 일하다 눌러 멈췄다
  jobStart(k) { return jobStartAt(k); },
  trait: () => trait(), // 122차 환생 특성
  nation: () => state.nation, // 162차 파리 기자
  talkOpen: () => dlg.isOpen || !!document.querySelector('.store-panel, .look-panel'), // 163차: 대화 · 가게 · 외형 창이 열려 있으면 졸지 않는다
  pickNpc: (hell) => pickNpc(hell),
  jobTick(dt) { return jobTickWork(dt); },
  store(kind, name, cuisine) {
    openStore(kind, name, cuisine);
  },
  away() {
    // 109차: 광고 창은 광고 홀 안을 걸어도 닫지 않는다 (✕ · 입찰 · 건물을 나갈 때만) — 대화를 넘기던 손가락이나 홀 안의 걸음에 사라지지 않게
    document.querySelector('.store-panel:not(.up-panel)')?.remove();
  },
  person(id, info, x, y, attack) {
    personMenu(id, info, x, y, attack);
  },
  pvpHit(to, dmg, crit, kind) {
    net.sendHit(to, dmg, crit, kind, state.soul?.rank ?? 1, gear().atk ?? 0); // 50차
  },
  pvpDown(by, cash, wasCriminal) {
    net.sendDown(by, cash, wasCriminal);
  },
  cash() {
    return state.wallet ?? 0;
  },
  place(name, sub) {
    showPlace(name, sub);
  },
  bank(name) {
    openBank(name);
  },
  yunaeOut() {
    void talkToYunaeOut();
  },
  maskGirl() {
    void talkToMaskGirl();
  },
  grete() {
    void talkToGrete();
  },
  reflEnd(win) { reflEnd(win); },
  reflPotions: () => reflPotions(),
  friendly: (rid, info) => isFriendly(rid, info),
  inspectDone: () => (stanceBox.querySelector('.st-hand') as HTMLElement).classList.remove('on'),
  gateAsk() { return gateAsk(); },
  seaAsk() { return seaAsk(); },
  skyAsk() { return skyAsk(); }, // 139차 천국 번지 점프
  judgeTalk() { void talkToHarden(); }, // 141차 12층 법관
  judgeDown(mine, cloak) { const X = X141[lang()]; if (mine) toast(X.hardenDown, 'good'); if (cloak) setTimeout(() => toast(X.cloakDrop, 'good'), 900); },
  bungeeFell() { void bungeeFell(); },
  joy(n) { if (realm() !== 'heaven') return; state.heaven = { ...state.heaven, joy: Math.max(0, Math.round(n)) }; joySaveSoon(); paintOver(); }, // 139차 천국 음식의 임시 체력
  joyGet() { return realm() === 'heaven' ? state.heaven?.joy ?? 0 : 0; },
  clavis() {
    void talkToClavis();
  },
  luka() { void talkToLuka(); },
  tempo() { void talkToTempo(); },
  firefly() { void talkToFirefly(); },
  petNow() { const p = state.pet; if (p && p.frac === undefined && (p.until ?? 0) <= Date.now()) { delete state.pet; return null; } return p ?? null; }, // 139차: 시간 제한 없음 (예전 저장의 끝난 짐승만 정리)
  petGone() { delete state.pet; save(state); },
  marionNow() { return state.marion ?? null; }, // 139차: 마리오네트도 쓰러질 때까지 곁에 (다시 접속해도)
  marionGone() { delete state.marion; save(state); },
  reflection(force) {
    void talkToReflection(!!force);
  },
  beginnerBat() {
    // 32차: 처음 한 번은 누구에게나 반드시 (주워 들면 끝) — 그 뒤로는 보통 확률 (world)
    return !state.batGiven && realm() === 'real';
  },
  useAmmo() {
    const wi = state.equip?.weapon ? itemByKey(state.equip.weapon) : null;
    if (wi?.note === 'fuel') {
      // 25차 화염방사기: 불을 뿜는 동안만 연료가 준다 (하루 5분)
      if (fuelLeft() <= 0) { toast(t().fuelOut); world?.setGear(gear()); return false; }
      const day = today();
      state.flamer = state.flamer?.d === day ? state.flamer : { d: day, used: 0 };
      state.flamer.used = Math.min(FLAMER_SEC, state.flamer.used + FLAME_BURST);
      renderAmmo();
      return true;
    }
    if (wi?.note === 'needsArrows') {
      if ((state.arrows ?? 0) <= 0 && !nockNext()) { toast(t().noArrows); return false; }
      state.arrows = (state.arrows ?? 0) - 1;
      if (state.arrows <= 0) nockNext(); // 86차: 마지막 한 발을 쏘면 화살통의 다음 화살을 곧바로 건다
      renderAmmo();
      return true;
    }
    if (wi?.note === 'needsRifle') {
      if ((state.rifle ?? 0) <= 0) { toast(t().noRifleAmmo); return false; }
      state.rifle = (state.rifle ?? 0) - 1;
      renderAmmo();
      return true;
    }
    if ((state.ammo ?? 0) <= 0) { toast(t().noAmmo); return false; }
    state.ammo = (state.ammo ?? 0) - 1;
    renderAmmo();
    return true;
  },
  hellAct(kind) {
    hellAct(kind);
  },
  enterBuilding(k, out, chaser, work) {
    if (world?.zone.buildings[k]?.hk === 'ration') { void rationWindow(); return; } // 147차 14층 배급 창
    if (world?.zone.buildings[k]?.hk === 'naveladder') { void naveLadderDown(); return; } // 148차 대회당 제단 뒤 사다리 문
    if (world?.zone.buildings[k]?.hk === 'well14') { toast(t().hell15Sealed); return; } // 148차 14층 북쪽 우물 (15층 봉인)
    if (world?.zone.buildings[k]?.cat === 'hymnhall') { void enterNave(); return; } // 145차 13층 찬송의 대회당 — 문을 열면 인시토르의 안쪽 (인스턴트)
    enterInterior(k, out, chaser, !!work);
  },
  leaveBuilding() {
    leaveInterior();
  },
  clerk() {
    clerkTalk();
  },
  bossDown(floor, killer) {
    const h = hellState();
    const first = !h.cleared.includes(floor);
    if (first) h.cleared.push(floor);
    (h.bossBack ??= {})[floor] = Date.now() + BOSS_BACK_S * 1000; // 49차
    if (killer === 'me') addRecord('fl', String(floor)); // 60차 3단계
    save(state);
    // 44차: 그 층의 모두가 보는 큰 글 (몹을 나눠 보는 영혼들은 모두 같은 순간에) · 위층 길에 빛이 켜진다
    const L = t();
    const boss = MONSTERS[floorDef(floor).boss].name[lang()];
    const el = document.createElement('div');
    el.className = 'boss-fall';
    el.innerHTML = '<div class="bf-box"><small></small><h2></h2><p class="bf-by"></p><p class="bf-path"></p></div>';
    el.querySelector('small')!.textContent = L.bossFallFloor.replace('{f}', String(floor));
    el.querySelector('h2')!.textContent = L.bossFallTitle.replace('{boss}이(가)', boss + iGa(boss)).replace('{boss}', boss);
    el.querySelector('.bf-by')!.textContent = killer === 'me' ? L.bossFallMe : killer ? L.bossFallBy.replace('{name}', killer) : L.bossFallSomeone;
    el.querySelector('.bf-path')!.textContent = first ? L.bossFallPath : L.bossFallAgain; // 49차: 다시 온 층주를 또 쓰러뜨리면 길 이야기 대신 돌아올 때를
    document.body.appendChild(el);
    requestAnimationFrame(() => el.classList.add('show'));
    setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 900); }, 5200);
    sfx.chime();
    if (inHell() && hellState().floor === floor) setTimeout(() => world?.openUpGate(), 900); // 93차: 거대한 문이 열린다
  },
  notes(n) {
    hellState().notes += n;
    ecoLog('earn', 'drop', n, true);
    updateHud();
  },
  // 69차: 땅에서 주운 돈 — 같은 구역에 파티원이 있으면 똑같이 나눈다 (나눌 사람이 없으면 다 내 것)
  shielded: () => logoShield, // 71차: 로고가 떠 있는 동안 무적
  shareOn: () => net.shareOn(), // 79차 나눔 검증
  sharePut: (rows) => { void net.sharePut('pile', rows); },
  shareTake: (sid) => net.shareTake(sid),
  pickCash(n, notes, src) {
    if (splitCash(n, src)) { ecoLog('earn', 'drop', n, notes); updateHud(); return; }
    if (notes) hellState().notes += n; else state.wallet = (state.wallet ?? 0) + n;
    ecoLog('earn', 'drop', n, notes);
    updateHud();
  },
  // 69차: 괴물이 떨군 물건 — 파티원이 곁에 있으면 주사위로 임자를 정한다
  pickLoot(key, n, src) {
    if (rollLoot(key, n, src)) { updateHud(); return; }
    hooks.loot(key, n);
  },
  crusadeTalk() { void crusadeTalk(); },
  crusadeForced(why) { void crusadeForced(why); },
  noeulHp(hp) { if (state.crusade) state.crusade.nhp = hp; },
  gateOpen() { return bossDownNow(hellState().floor); }, // 93차: 층주를 쓰러뜨렸거나 쓰러지는 걸 본 영혼에게 위층 문이 열려 있다 — 95차: 층주가 엘리베이터로 돌아오기 전까지만
  staffGuard(name) { void staffGuardTalk(name); },
  staffDuel(won) { void staffDuelEnd(won); },
  lostItem(key, n = 1) { // 45차: 쓰러져 떨군 물건을 아무도 줍지 않으면 제 세계의 보관 우리로 — 되찾을 땐 원가의 절반 (93차: 묶음째)
    const it = itemByKey(key);
    if (!it || it.heaven) return;
    const w: 'real' | 'hell' = it.hell ? 'hell' : 'real';
    if (w === 'hell') { const h = (state.hlost ??= {}); h[key] = (h[key] ?? 0) + n; save(state); return; } // 55차: 지옥에서 떨군 것은 황혼이 거둬 둔다
    const v = ((state.vault ??= {})[w] ??= { bag: {}, ammo: 0 });
    v.bag[key] = (v.bag[key] ?? 0) + n;
    (v.lost ??= {})[key] = (v.lost[key] ?? 0) + n;
    save(state);
  },
  loot(key, n = 1) {
    const it = itemByKey(key);
    if (!it) return;
    if (key === 'bat' && realm() === 'real') state.batGiven = true;
    for (let k = 0; k < n; k++) addToBag(it);
    toast(withItem(t().lootGot, it.name[lang()], n > 1 ? ` ×${n}` : ''), 'good');
    // 33차: 파편은 저절로 붙지 않는다 — 대장간에서 직접 틀에 끼워 템브라로 조립한다
    save(state);
    if (document.querySelector('.bag-panel')) renderBag();
    renderQuick();
  },
  hellArea(key, floor) {
    const a = hellAreaText(key, floor);
    hellAreaLabel = a ? `${a.name}` : null;
    const where = hud.querySelector('.hud-left .where') as HTMLElement | null;
    if (where) where.dataset.zone = placeName();
    if (a) showPlace(placeName(), a.sub); // 93차: 구역 이름에도 몇 층 · 어떤 층인지 ('7층 마을 · 사슬의 감옥해')
    else if (where && !where.classList.contains('is-place')) { where.innerHTML = ''; const b = document.createElement('b'); b.textContent = placeName(); where.append(b); }
  },
  vendor(kind) {
    if (kind === 'parlo') { void talkToParlo(); return; } // 100차: 1층 밀수업자
    if (kind === 'clavis') { void talkToClavis(); return; } // 59차: 7층 열쇠 노인
    if (kind === 'reflection') { void talkToReflection(); return; } // 59차: 6층 거울 속 인간
    if (kind === 'luka') { void talkToLuka(); return; } // 60차: 8층 짐승 사육사
    if (kind === 'tempo') { void talkToTempo(); return; } // 60차: 9층 시간 우체부
    if (kind === 'scribe') { void talkToScribe(); return; } // 105차: 6~13층 통행국 서기
    if (kind === 'firefly') { void talkToFirefly(); return; } // 60차: 떠도는 반딧불이
    if (kind === 'mollo') { void talkToMollo(); return; } // 60차 3단계: 10층 고물 수집가
    if (kind === 'nameless') { void talkToNameless(); return; } // 11층 무명의 기록관
    if (kind === 'regal') { void talkToRegal(); return; } // 12층 깃발 제작자
    if (kind === 'starcounter') { void talkToStarCounter(); return; } // 13층 별을 세는 자
    if (kind === 'puppeteer') { void talkToMari(); return; } // 43차: 5층 인형술사 마리
    if (kind === 'capriest') { void talkToCapPriest(); return; } // 148차 시험: 7층 부활 캡슐 곁의 사제
    if (kind === 'smith' && inHell() && hellState().floor === 4) void talkToFerum(); // 34차: 4층은 칼드렉
    else if (kind === 'smith') openSmith();
    else openHellStore(kind);
  },
  homeAlley() {
    // 24차: 서울 달동네 — 집으로 가는 골목 들머리. 갈 때마다 망설이는 혼잣말 (118차: '내 집이 여기 있다…' 첫 혼잣말은 뺐다 · 집에서 나올 때는 말하지 않는다)
    if (busy || dlg.isOpen) return;
    const L = t();
    const first = !state.homeSeen;
    if (first) { state.homeSeen = true; save(state); }
    // 43차: 다시 태어나 처음 이 골목에 들어서면 — 처음인데 처음이 아니다 (한 생에 한 번)
    const deja = !first && !!state.bondAlley;
    if (deja) { state.bondAlley = false; save(state); }
    (async () => { busy = true; dlg.open({ name: '', monologue: true }); await dlg.say(deja ? pick(L.homeDeja) : pick(L.homeAgain)); dlg.close(); busy = false; })();
  },
  feedGurma() {
    const h = hellState();
    const bag = state.bag ?? {};
    let gave = 0;
    // 93차: 지옥 음식부터, 그다음 싼 것부터 (비싼 드랍 빵을 먼저 먹어 치우지 않게)
    const keys = Object.keys(bag).filter((k) => (bag[k] ?? 0) > 0 && isGurmaFood(k)).sort((a, b) => (HELL_FOOD.includes(a) ? 0 : 1) - (HELL_FOOD.includes(b) ? 0 : 1) || (itemByKey(a).price ?? 0) - (itemByKey(b).price ?? 0));
    for (const k of keys) {
      while ((bag[k] ?? 0) > 0 && (h.fed ?? 0) + gave < GURMA_FULL) { bag[k]--; gave++; }
    }
    h.fed = (h.fed ?? 0) + gave;
    if (state.quick && !(bag[state.quick] > 0)) renderQuick();
    const full = h.fed >= GURMA_FULL;
    if (full) { h.gurmaNap = Date.now() + GURMA_NAP_MS; toast(t().gurmaNapToast.replace('{n}', String(Math.round(GURMA_NAP_MS / 1000))), 'good'); } // 94차: 잠든 동안만 여울을 건넌다
    save(state);
    return { gave, total: h.fed, full, nap: GURMA_NAP_MS };
  },
  hellKill() { // 94차: 지옥에서 영혼을 쓰러뜨리면 이 층에서 쌓은 씻김이 하나 지워진다 (모자라면 빚처럼 더 쓰러져야 한다)
    const h = hellState(), f = h.floor;
    if (f <= 1) return;
    h.deaths ??= {};
    h.deaths[f] = (h.deaths[f] ?? 0) - 1;
    save(state);
    toast(t().hellKillWash.replace('{left}', String(washLeft(f))), 'evil');
  },
  gurmaWake() { const h = hellState(); h.fed = 0; delete h.gurmaNap; save(state); toast(t().gurmaWokeToast); },
  bossBack(floor) { const h = hellState(); if ((h.bossBack?.[floor] ?? 0) > Date.now()) { h.bossBack![floor] = Date.now(); save(state); } }, // 95차: 화면의 엘리베이터와 저장된 시각을 맞춘다
  beskDebt() { return state.debt ?? 0; },
  karmaPct() { const d = state.deeds ?? { good: 0, evil: 0 }; const tot = d.good + d.evil; return tot > 0 ? (d.evil / tot) * 100 : 0; },
  hasHeavenFood() { return realm() === 'heaven' && !!heavenFoodKey(); },
  fed(who) { return feedWith(who); },
  hasFood() {
    const bag = state.bag ?? {};
    return Object.keys(bag).some((k) => (bag[k] ?? 0) > 0 && isGurmaFood(k));
  },
  debt: () => state.debt ?? 0,
  debtEat(n) {
    const L = t();
    state.debt = Math.max(0, (state.debt ?? 0) - n);
    save(state);
    updateHud();
    if (state.debt > 0) toast(L.debtTaken.replace('{n}', String(n)).replace('{m}', String(state.debt)));
    else toast(L.debtPaid, 'good');
  },
};

// ───────────────────────── 건물 안 ─────────────────────────
/** 방에 들어가 있는 동안 멈춰 둔 거리 (나오면 그대로 이어진다) */
let street: WorldScene | null = null;

function enterInterior(k: number, out: { i: number; j: number }, chaser: { monster: boolean; hp: number } | null, work = false) {
  if (!world || world.zone.interior || busy) return;
  const b = world.zone.buildings[k];
  const L0 = t();
  // 43차: 집은 하루에 한 번만 (서울 날짜) — 그날 다시 가려 하면 모호한 혼잣말만 남고 대문이 열리지 않는다
  if (b.cat === 'home' && !net.account()?.admin) {
    const today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
    if (state.homeDay === today) {
      void (async () => { busy = true; dlg.open({ name: '', monologue: true }); await dlg.say(pick(L0.homeNo)); dlg.close(); busy = false; })();
      return;
    }
    state.homeDay = today; save(state);
  }
  // 37차: 집은 한 곳 — 대문을 열 때마다 열에 넷쯤은 회상(놀이터·미용실·진료실 중 하나), 나머지는 지금의 빈집
  // 43차: 인연이 있는 사람은 환생한 뒤에 다시 만나기 쉽다 — 다시 태어난 뒤 세 번은 회상이 훨씬 잦다 (열에 일곱 반)
  const bond = b.cat === 'home' && (state.bond ?? 0) > 0;
  if (bond) state.bond = (state.bond ?? 0) - 1;
  const age: 0 | 1 | 2 | 3 = b.cat === 'home' && Math.random() < (bond ? 0.75 : 0.4) ? (Math.floor(Math.random() * 3) as 0 | 1 | 2) : 3;
  // 43차: 10대 놀이터의 열에 셋은 내가 없는 날 — 어린 나는 그때 이미 죽었다 (유내 혼자 빈 그네를 민다)
  yunaeAlone = age === 0 && Math.random() < 0.3;
  // 43차: 지금의 빈집으로 들어설 때 드물게, 뱃속의 어둠 (태어나자마자 죽었던 그때)
  if (b.cat === 'home' && age === 3 && Math.random() < 0.14) wombPending = true;
  if (isMall(b)) setMallFloor(1); // 52차: 몰은 1층으로 들어선다
  if (b.cat === 'estate' && b.estate && !state.homes?.[b.estate]) { // 35차 → 125차: 아직 내 집이 아니면 1층 분양 사무소로 들어선다 (상담 실장이 안내한다)
    salesAt = { k, out, city: b.estate, name: buildingName(b, lang()) };
    setHeavenVisit(false);
    openRoom(interiorZone({ ...b, sales: true } as Building, k, out, X125[lang()].sales.office.replace('{name}', salesAt.name)), chaser, work);
    return;
  }
  if (b.cat === 'estate') setPlace(placeOf('home')); // 59차: 내 집은 가구 설치에서 놓은 것만
  if (b.cat === 'dtemple') navChip(null); // 69차: 신전에 닿았으면 길 안내는 끝
  setHeavenVisit(world?.realm === 'heaven'); // 84차
  const rz = interiorZone(b, k, out, b.mafia ? L0.mafiaOffice : b.cat === 'estate' ? L0.myHomeName.replace('{name}', buildingName(b, lang())) : b.cat === 'loan' ? L0.beskHouse : b.cat === 'hbank' ? L0.hbankName : b.cat === 'atone' ? L0.atoneName : b.cat === 'dtemple' ? (L0.bld60 as Record<string, string[]>).demontemple[0] : b.cat === 'rebirth' ? L0.rebirthName : roomKindOf(b) === 'bank' && bankName(b, lang()) ? bankName(b, lang()) : b.cat === 'home' ? (age === 3 ? L0.homeName : L0.flashTag.replace('{place}', L0.yunaePlace[age])) : buildingName(b, lang()), b.cat === 'home' ? age : undefined, state.furn ?? []);
  // 59차: 큰 실내(천국의 지붕 빌딩 · 몰 · 공항처럼 짓는 데 오래 걸리는 곳)는 로딩 화면 아래에서 연다
  if (rz.W * rz.H > 700) {
    void (async () => {
      if (!chaser && !(await moveAsk(L0.moveIn.replace('{name}', rz.interior!.name)))) return; // 88차: 큰 건물(로딩이 드는 곳)은 먼저 묻는다 — 쫓기는 중이면 묻지 않는다
      if (!world || world.zone.interior) return;
      busy = true; const fx = loadFx(rz.interior!.name); await fx.covered; busy = false; openRoom(rz, chaser, work); fx.done();
    })();
    return;
  }
  openRoom(rz, chaser, work);
  // 52차: 이곳에서 띄운 기원에 답이 달렸으면 촛불 하나가 켜져 있다 (답장은 우체국에서)
  if (world?.zone.interior && letterCache.some((l) => l.reply && l.place === world!.zone.interior!.name)) world.lightCandle();
  // 40차 유내 미용실: 처음엔 꼭, 그다음엔 가끔 짧은 혼잣말
  if (b.yunae && !busy && (!state.ysSeen || Math.random() < 0.35)) {
    const first = !state.ysSeen;
    state.ysSeen = true; save(state);
    void (async () => { busy = true; dlg.open({ name: '', monologue: true }); await dlg.say(first ? L0.ysInFirst : pick(L0.ysIn)); dlg.close(); busy = false; })();
  }
  // 37차: 들어서면 짧은 혼잣말 — 회상이면 기억이 밀려드는 말 다음 그 장소, 지금의 집이면 빈방의 흔적
  if (b.cat === 'home' && !busy) {
    yunaeLooked = false;
    void (async () => {
      busy = true;
      dlg.open({ name: '', monologue: true });
      if (age === 3 && wombPending) { wombPending = false; dlg.close(); await wombScene(); dlg.open({ name: '', monologue: true }); }
      if (age === 3) await dlg.say(pick(L0.homeIn));
      else { await dlg.say(pick(L0.flashIn)); await dlg.say(age === 0 && yunaeAlone ? L0.yunaeInAlone : pick(L0.yunaeIn[age])); }
      dlg.close();
      busy = false;
    })();
  }
}
/** 125차 분양 사무소: 들어선 단지 (건물 번호 · 나가는 자리 · 도시 · 이름) */
let salesAt: { k: number; out: { i: number; j: number }; city: EstateCity; name: string } | null = null;
let salesMet = false;
/**
 * 35차 → 125차 분양 사무소 상담: 단지 · 남은 호실 · 값과 결제(은행 계좌에서 한 번에 이체만 — 지갑 돈은 쓰지 않는다) · 계약.
 * 잔액이 모자라면 계약을 받지 않고 모자란 몫을 알려 준다. 계약하면 바로 그 집으로 올라간다. 집은 통장처럼 다음 생에도 남는다
 */
async function salesTalk() {
  if (busy || dlg.isOpen || !salesAt) return;
  const at = salesAt, city = at.city, X = X125[lang()].sales, price = HOME_PRICE[city];
  const bal = () => Math.floor(state.bank ?? 0);
  const fill = (s2: string) => s2.replace(/\{name\}/g, at.name).replace(/\{p\}/g, moneyText(price)).replace(/\{b\}/g, moneyText(bal())).replace(/\{r\}/g, moneyText(Math.max(0, bal() - price))).replace(/\{n\}/g, moneyText(Math.max(0, price - bal()))).replace(/\{unit\}/g, X.unitShort[city]);
  busy = true;
  dlg.open({ name: X.title, exit: true });
  if (!salesMet) { salesMet = true; for (const l of X.hello) { await dlg.say(fill(l)); if (dlg.cancelled) { endTalk(); return; } } }
  else await dlg.say(X.again);
  for (;;) {
    if (dlg.cancelled) break;
    const short = bal() < price;
    const c = await dlg.choose([X.mAbout, X.mUnit, X.mPay, fill(short ? X.mShort : X.mBuy), X.mBye], short ? [3] : []);
    if (c < 0 || c === 4 || dlg.cancelled) { if (!dlg.cancelled) await dlg.say(pick(X.bye)); break; }
    if (c === 0) { for (const l of X.about[city]) await dlg.say(fill(l)); }
    else if (c === 1) { for (const l of X.unit[city]) await dlg.say(fill(l)); }
    else if (c === 2) { for (const l of X.pay) await dlg.say(fill(l)); await dlg.say(fill(X.payBal)); await dlg.say(fill(short ? X.payShort : X.payOk)); }
    else if (c === 3 && !short) {
      await dlg.say(fill(X.confirm));
      const ok = await dlg.choose([X.cYes, X.cNo]);
      if (ok !== 0 || dlg.cancelled) { if (!dlg.cancelled) await dlg.say(X.cNoLine); continue; }
      if (bal() < price || state.homes?.[city]) continue; // 그 사이 잔액이 바뀌었으면 다시 고른다
      state.bank = (state.bank ?? 0) - price;
      (state.homes ??= {})[city] = true;
      if (street) markOwned(street.zone);
      ecoLog('spend', 'home', price);
      save(state);
      renderHud();
      sfx.rankUp();
      for (const l of X.done) await dlg.say(fill(l.replace(/\{r\}/g, moneyText(bal())))); // 이체한 뒤의 잔액
      endTalk();
      // 계약했으면 바로 그 집으로 (나가는 자리는 단지 앞 그대로)
      const b = street?.zone.buildings[at.k];
      salesAt = null;
      if (b) { const L0 = t(); void roomSwap(() => { setPlace(placeOf('home')); return interiorZone(b, at.k, at.out, L0.myHomeName.replace('{name}', buildingName(b, lang())), undefined, state.furn ?? []); }); }
      return;
    }
    await dlg.say(X.ask);
  }
  endTalk();
}
/** 35차 천국 은행: 천국에서는 돈이 모자랄 일이 없다 — 원하는 만큼 꺼내 간다. 넣을 수는 없다 (이승 통장과 따로) */
async function heavenBank(name: string) {
  if (busy || dlg.isOpen) return;
  const L = t();
  busy = true;
  dlg.open({ name, exit: true });
  await dlg.say(pick(L.hbankGreet));
  const amts = [10_000, 100_000, 1_000_000, 10_000_000, 100_000_000];
  for (;;) {
    const c = await dlg.choose([...amts.map((a) => L.hbankTake.replace('{a}', moneyText(a))), L.remitBtn.heaven, L.hbankDone]);
    if (c === amts.length && !dlg.cancelled) { endTalk(); openRemit('heaven'); return; } // 100차 지옥송금 (현실 통장 → 지옥에 있는 친구)
    if (c < 0 || c >= amts.length || dlg.cancelled) break;
    state.wallet = (state.wallet ?? 0) + amts[c];
    ecoLog('earn', 'heaven', amts[c]);
    save(state); renderHud();
    sfx.dice();
    await dlg.say(pick(L.hbankGiven).replace('{a}', moneyText(amts[c])));
  }
  endTalk();
}
/** 35차 천국 오락실: 한 판 하고 갈 수 있다 (값은 가게마다 · 이겨도 남는 건 웃음뿐) */
async function arcadeTalk(name: string) {
  if (busy || dlg.isOpen) return;
  const L = t();
  busy = true;
  dlg.open({ name, exit: true });
  await dlg.say(pick(L.arcadeGreet));
  const price = 20 * (realm() === 'heaven' ? heavenPriceMul(name) : 1);
  for (;;) {
    const c = await dlg.choose([L.arcadeFight.replace('{p}', moneyText(price)), L.arcadeClaw.replace('{p}', moneyText(price)), L.arcadeRhythm.replace('{p}', moneyText(price)), L.arcadeQuit]);
    if (c < 0 || c > 2 || dlg.cancelled) break;
    if ((state.wallet ?? 0) < price) { await dlg.say(L.noMoney); break; }
    state.wallet = (state.wallet ?? 0) - price;
    ecoLog('spend', 'fun', price);
    renderHud(); save(state);
    // 160차: 진짜 미니게임 — 격투(타이밍) · 인형 뽑기(집게) · 리듬(세 줄) · 대화창은 잠깐 걷었다가 결과 한 줄로 다시
    dlg.close();
    sfx.unlockAudio();
    const win = await playArcade(c as 0 | 1 | 2, X160[lang()].arc);
    dlg.open({ name, exit: true });
    await dlg.say(pick((win ? L.arcadeWin : L.arcadeLose)[c]));
  }
  endTalk();
}
/**
 * 35차 아큐버스: 천국 1층에 사는 사람 닮은 존재. 상대가 좋아할 얼굴로 먼저 다가와 마음을 표현하고,
 * 상대가 바라는 사이가 되려 한다. 사람의 욕망과 감정을 읽는다 — 천사들이 돌보지만 천사는 아니다. 진심인지 본능인지는 아무도 모른다
 */
async function talkToAccubus(name: string) {
  if (busy || dlg.isOpen) return;
  const L = t();
  busy = true;
  dlg.open({ name, portrait: 'accubus', exit: true });
  const hp = world?.hpRatio ?? 1;
  const d = state.deeds ?? { good: 0, evil: 0 };
  const mood = hp < 0.5 ? 0 : d.evil > d.good ? 1 : (state.wallet ?? 0) < 100 ? 2 : 3;
  const mode = state.heaven?.acc;
  if (!mode) {
    await dlg.say(pick(L.accFirst));
    await dlg.say(L.accSense[mood]);
    await dlg.say(L.accAsk);
  } else {
    await dlg.say(pick(L.accAgain[['lover', 'friend', 'family', 'alone'].indexOf(mode)]));
  }
  const c = await dlg.choose([L.accLover, L.accFriend, L.accFamily, L.accAlone, ...(mode ? [L.accTruth, L.askDirBtn] : [])]);
  if (mode && c === 5 && !dlg.cancelled) { await heavenDirections('acc'); dropped() || endTalk(); return; } // 53차: 길 묻기 (놀이공원 · 동물원 · 광장)
  if (c >= 0 && c <= 3 && !dlg.cancelled) {
    const m = (['lover', 'friend', 'family', 'alone'] as const)[c];
    state.heaven = { ...(state.heaven ?? {}), acc: m };
    save(state);
    world?.setAccubusMode(m);
    await dlg.say(pick(L.accReply[c]));
  } else if (c === 4 && !dlg.cancelled) {
    for (const line of L.accTruthLines) await dlg.say(line);
  }
  endTalk();
}
/** 35차: 산 집은 이름표 아랫줄이 '분양 중' 대신 '내 집' */
function markOwned(z: Zone) {
  for (const b of z.buildings) if (b.cat === 'estate' && b.estate && state.homes?.[b.estate]) { const p = (b as Building & { pois?: { t: string }[] }).pois?.[0]; if (p) p.t = 'ownedhome'; }
}
/** 35차 가구점: 산 가구는 들고 다니지 않고 가진 집에 바로 놓인다. 같은 자리의 가구는 가장 좋은 것 하나만 보인다 */
async function openFurnStore(name: string) {
  closeMenus();
  document.querySelector('.store-panel')?.remove();
  const L = t();
  const el = document.createElement('div');
  el.className = 'store-panel shop-menu';
  el.innerHTML = `<div class="menu-head"><b></b><button class="menu-close">✕</button></div><p class="store-line"></p><div class="menu-tabs store-tabs"></div><div class="menu-list"></div>`;
  el.querySelector('.menu-head b')!.textContent = name;
  // 47차: 천국 가구점의 가구는 구름 위 내 오두막에 놓인다 (집이 늘 있다) · 판매 탭에서 팔거나 철거
  const heaven = realm() === 'heaven';
  const homes = state.homes ?? {};
  const hasHome = heaven || !!(homes.bkk || homes.seoul || homes.hk);
  const mine = () => (heaven ? (state.hfurn ??= []) : (state.furn ??= []));
  el.querySelector('.store-line')!.textContent = heaven ? L.furnLineHeaven : hasHome ? L.furnLine : L.furnNoHome;
  (el.querySelector('.menu-close') as HTMLButtonElement).onclick = () => el.remove();
  const list = el.querySelector('.menu-list')!;
  const tabs = el.querySelector('.store-tabs')!;
  let tab: 'buy' | 'sell' = 'buy';
  const tBuy = document.createElement('button'), tSell = document.createElement('button');
  tBuy.textContent = L.furnTabBuy; tSell.textContent = L.furnTabSell;
  tBuy.onclick = () => { tab = 'buy'; draw(); }; tSell.onclick = () => { tab = 'sell'; draw(); };
  tabs.append(tBuy, tSell);
  const info = world?.zone.interior;
  const drawSell = () => {
    const own = FURN.filter((f) => mine().includes(f.key));
    if (!own.length) { const p = document.createElement('p'); p.className = 'bag-empty'; p.textContent = L.furnNoneOwned; list.appendChild(p); return; }
    for (const f of own) {
      const back = Math.floor(f.price * 0.5);
      const row = document.createElement('button');
      row.className = 'menu-item';
      row.appendChild(furnIcon(f, info));
      const nm = document.createElement('span'); nm.className = 'name'; nm.textContent = f.name[lang()];
      const pr = document.createElement('span'); pr.className = 'price'; pr.textContent = moneyText(back);
      row.append(nm, pr);
      row.onclick = async () => {
        if (busy || dlg.isOpen) return;
        busy = true;
        dlg.open({ name, exit: true });
        await dlg.say(L.furnSellAsk.replace('{item}', f.name[lang()]));
        const c = await dlg.choose([L.furnSellBtn.replace('{p}', moneyText(back)), L.furnRemoveBtn, L.ywNo]);
        endTalk();
        if (c === 0) { state.wallet = (state.wallet ?? 0) + back; ecoLog('earn', 'furniture', back); }
        if (c === 0 || c === 1) {
          const arr = mine(); arr.splice(arr.indexOf(f.key), 1);
          const pl = heaven ? state.hplace : state.fplace; if (pl) delete pl[f.key]; // 59차: 놓여 있던 자리도 비운다
          save(state); renderHud();
          toast((c === 0 ? L.furnSold : L.furnRemoved).replace('{item}', f.name[lang()]), 'good');
          draw();
        }
      };
      list.appendChild(row);
    }
  };
  const draw = () => {
    list.innerHTML = '';
    tBuy.classList.toggle('on', tab === 'buy'); tSell.classList.toggle('on', tab === 'sell');
    if (tab === 'sell') { drawSell(); return; }
    for (const f of FURN) {
      const owned = mine().includes(f.key);
      const row = document.createElement('button');
      row.className = 'menu-item' + (owned ? ' dim' : '');
      row.appendChild(furnIcon(f, info));
      const nm = document.createElement('span'); nm.className = 'name'; nm.textContent = f.name[lang()];
      const ef = document.createElement('span'); ef.className = 'effect'; ef.textContent = owned ? L.furnOwned : f.tier > 1 ? L.furnUpgrade : '';
      const pr = document.createElement('span'); pr.className = 'price'; pr.textContent = owned ? '' : moneyText(f.price);
      row.append(nm, ef, pr);
      row.onclick = () => {
        if (owned) return;
        if (!hasHome) { toast(L.furnNoHome); return; }
        if ((state.wallet ?? 0) < f.price) { toast(L.noMoney); return; }
        placeOf(heaven ? 'hut' : 'home'); // 59차: 예전 배치를 먼저 옮겨 두고 (새 가구가 저절로 놓이지 않게)
        state.wallet = (state.wallet ?? 0) - f.price;
        mine().push(f.key); // 59차: 대기칸으로 — 집의 '가구 설치'에서 놓는다
        ecoLog('spend', 'furniture', f.price);
        save(state); renderHud();
        toast(L.furnBought.replace('{item}', f.name[lang()]), 'good');
        draw();
      };
      list.appendChild(row);
    }
  };
  draw();
  document.body.appendChild(el);
}
/** 가구 그림을 작은 아이콘으로 (방에 놓일 때와 같은 그림) */
function furnIcon(f: FurnDef, info?: InteriorInfo) {
  const c = document.createElement('canvas');
  c.width = c.height = 32; c.className = 'icon';
  const kind = f.slot === 'bed' ? (f.tier === 1 ? 'futon' : f.tier === 3 ? 'kbed' : 'vbed') : f.slot === 'sofa' ? 'homesofa' : f.slot === 'tv' ? 'flattv' : f.slot === 'lowtable' ? 'ctable' : f.slot === 'table' && f.tier === 2 ? 'mtable' : f.slot === 'shelf' ? 'drawers' : f.slot === 'lamp' ? 'lamp' : f.slot;
  const wd: Record<string, [number, number, number]> = { vbed: [2, 3, 16], mtable: [2, 1, 16], futon: [2, 3, 4], bed: [2, 3, 16], kbed: [2, 3, 16], homesofa: [1, 3, 14], flattv: [1, 3, 26], table: [2, 1, 16], drawers: [2, 1, 34], wardrobe: [1, 2, 58], rug: [3, 3, 1], treadmill: [2, 1, 26], fridge: [1, 1, 56], mirror: [1, 1, 46], lamp: [1, 1, 48], punchbag: [1, 1, 60] };
  const [w, d, h] = wd[kind] ?? [1, 1, 24];
  const v = f.slot === 'sofa' ? (f.tier === 2 ? 1 : 0) : f.slot === 'tv' ? (f.tier === 2 ? 2 : 0) : f.slot === 'rug' ? 3 : 0;
  try {
    const fake: InteriorInfo = info ?? { kind: 'myhome', rest: true, name: '', floor: 'wood', wall: '#eee', trim: '#777', exit: { i: 0, j: 0 }, furn: [], from: { b: 0, out: { i: 0, j: 0 } }, seats: [] };
    const pic = drawFurn({ i: 0, j: 0, w, d, h, kind, v }, fake, false).canvas;
    const g = c.getContext('2d')!;
    const sc = Math.min(30 / pic.width, 30 / pic.height);
    g.imageSmoothingEnabled = false;
    g.drawImage(pic, (32 - pic.width * sc) / 2, (32 - pic.height * sc) / 2, pic.width * sc, pic.height * sc);
  } catch { /* 그림이 없는 가구 */ }
  return c;
}
/** 19차: 천국의 구름 계단 → 환생의 테라스. 거리의 건물이 아니라 구름 위에 따로 떠 있는 단 (환생관 루엔은 여기에만 있다) */
function enterTerrace(out?: { i: number; j: number }, noFx = false) {
  if (!world || world.zone.interior || busy || realm() !== 'heaven') return;
  const st = world.heavenStair;
  if (!st) return;
  const b: Building = { i0: st.i, j0: st.j, w: 1, d: 1, h: 0, cat: 'terrace', color: '#ffffff' };
  const go = () => { openRoom(interiorZone(b, -4, out ?? { i: st.i, j: st.j + 1 }, t().terraceName), null, false); toast(t().terraceArrive); }; // 90차: 승강기로 왔으면 나갈 때 지붕 빌딩 앞으로
  if (noFx) { go(); return; }
  const fx = loadFx(t().terraceName);
  fx.covered.then(() => { go(); fx.done(); });
}
/** 90차 천국의 지붕 빌딩 승강기: 맨 위 '환생 로비'로 (환생 신청은 환생국 — 담당자가 승강기를 타라고 알려 준다) */
async function palaceLift() {
  if (busy || dlg.isOpen || !world || world.zone.interior?.kind !== 'hpalace') return;
  busy = true;
  const L = t();
  dlg.open({ name: L.liftName, monologue: true, exit: true });
  await dlg.say(L.liftLine);
  const c = dlg.cancelled ? -1 : await dlg.choose([L.liftRebirth, L.liftStay]);
  if (c !== 0) { dlg.close(); busy = false; return; }
  // 92차: 승강기 안 — 열두 단추 · 묻는 승강기 · 천사의 대답과 나의 대답 (천사가 내 입을 막는다)
  for (const [who, line] of L.liftTale as unknown as [string, string][]) {
    if (dlg.cancelled) break;
    dlg.open({ name: who === 'e' ? L.liftVoice : who === 'a' ? L.liftAngel : who === 'm' ? L.liftMe : L.liftName, monologue: who === 'n', exit: true });
    await dlg.say(line);
  }
  dlg.close();
  const fx = loadFx(L.liftRide);
  await fx.covered;
  busy = false;
  const out = palaceFrom ? { ...palaceFrom.out } : undefined;
  if (world?.zone.interior?.kind === 'hpalace') leaveInterior(true);
  if (world && !world.zone.interior) enterTerrace(out, true);
  fx.done();
}
/** 90차 전망대 망원경: 동그란 렌즈 속 풍경 하나 (지구의 밤 · 구름 밑 지옥 · 혜성 · 다른 별로 가는 우주선 · 달 뒤편) */
async function telescopeView() {
  if (busy || dlg.isOpen || document.querySelector('.scope-view')) return;
  const L = t(), kinds = ['earth', 'hell', 'comet', 'ship', 'moon'] as const, k = kinds[Math.floor(Math.random() * kinds.length)];
  const el = document.createElement('div'); el.className = 'scope-view';
  const cv = document.createElement('canvas'); cv.width = cv.height = 360;
  const cap = document.createElement('p'); cap.textContent = (L.scopeViews as Record<string, string>)[k];
  const hint = document.createElement('span'); hint.className = 'scope-close'; hint.textContent = L.scopeClose;
  const down = document.createElement('button'); down.type = 'button'; down.className = 'scope-down'; down.textContent = L.scopeDown; // 90차: 54차의 '살아 있는 세상 내려다보기'는 이 단추로
  el.append(cv, cap, down, hint); document.body.appendChild(el);
  const g = cv.getContext('2d')!;
  let t0 = performance.now(), raf = 0;
  const stars = Array.from({ length: 120 }, () => [Math.random() * 360, Math.random() * 360, Math.random()] as const);
  const draw = (now: number) => {
    const tt = (now - t0) / 1000;
    g.save(); g.clearRect(0, 0, 360, 360); g.beginPath(); g.arc(180, 180, 176, 0, Math.PI * 2); g.clip();
    g.fillStyle = k === 'hell' ? '#1a0806' : '#04060e'; g.fillRect(0, 0, 360, 360);
    for (const [x, y, b2] of stars) { g.globalAlpha = 0.3 + 0.7 * Math.abs(Math.sin(tt * (0.5 + b2) + x)); g.fillStyle = '#ffffff'; g.fillRect((x + tt * 2) % 360, y, b2 > 0.8 ? 2 : 1, b2 > 0.8 ? 2 : 1); }
    g.globalAlpha = 1;
    if (k === 'earth') {
      const gr = g.createRadialGradient(150, 150, 20, 180, 200, 150); gr.addColorStop(0, '#5aa8e8'); gr.addColorStop(0.7, '#1a4a8a'); gr.addColorStop(1, '#0a1a3a');
      g.fillStyle = gr; g.beginPath(); g.arc(190, 220, 150, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(0,0,10,0.55)'; g.beginPath(); g.arc(250, 260, 150, 0, Math.PI * 2); g.fill(); // 밤인 쪽
      for (let n = 0; n < 70; n++) { const a = n * 2.39, r = 20 + (n * 37) % 110; const x = 230 + Math.cos(a) * r * 0.8, y = 250 + Math.sin(a) * r * 0.6; g.fillStyle = `rgba(255,${200 + (n % 40)},120,${0.5 + 0.5 * Math.sin(tt * 2 + n)})`; g.fillRect(x, y, 2, 2); }
      g.strokeStyle = 'rgba(160,210,255,0.5)'; g.lineWidth = 4; g.beginPath(); g.arc(190, 220, 152, Math.PI * 1.05, Math.PI * 1.75); g.stroke();
    } else if (k === 'hell') {
      for (let n = 0; n < 6; n++) { const gr = g.createRadialGradient(80 + n * 45, 250 + Math.sin(tt + n) * 10, 0, 80 + n * 45, 250, 90); gr.addColorStop(0, 'rgba(255,90,30,0.55)'); gr.addColorStop(1, 'rgba(255,60,20,0)'); g.fillStyle = gr; g.fillRect(0, 120, 360, 240); }
      g.fillStyle = 'rgba(240,244,250,0.85)'; for (let n = 0; n < 9; n++) { g.beginPath(); g.ellipse((n * 47 + tt * 6) % 420 - 30, 90 + (n % 3) * 18, 50, 16, 0, 0, Math.PI * 2); g.fill(); }
    } else if (k === 'comet') {
      const x = 330 - ((tt * 40) % 420), y = 60 + ((tt * 40) % 420) * 0.55;
      const gr = g.createLinearGradient(x, y, x + 140, y - 76); gr.addColorStop(0, 'rgba(220,240,255,0.95)'); gr.addColorStop(1, 'rgba(120,180,255,0)');
      g.strokeStyle = gr; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 140, y - 76); g.stroke(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, y, 5, 0, Math.PI * 2); g.fill();
    } else if (k === 'ship') {
      const x = 60 + ((tt * 18) % 260), y = 240 - ((tt * 18) % 260) * 0.5;
      g.fillStyle = '#f4f2ea'; g.beginPath(); g.moveTo(x + 14, y - 7); g.lineTo(x - 10, y + 5); g.lineTo(x - 6, y - 4); g.closePath(); g.fill();
      const fl = g.createRadialGradient(x - 12, y + 6, 0, x - 12, y + 6, 14); fl.addColorStop(0, 'rgba(255,220,120,0.9)'); fl.addColorStop(1, 'rgba(255,140,60,0)'); g.fillStyle = fl; g.fillRect(x - 28, y - 8, 30, 30);
      g.fillStyle = '#c8a050'; g.beginPath(); g.arc(300, 80, 22, 0, Math.PI * 2); g.fill();
    } else {
      const gr = g.createRadialGradient(150, 160, 10, 180, 180, 140); gr.addColorStop(0, '#e8e4dc'); gr.addColorStop(1, '#8a867e');
      g.fillStyle = gr; g.beginPath(); g.arc(180, 190, 140, 0, Math.PI * 2); g.fill();
      for (let n = 0; n < 22; n++) { const x = 70 + (n * 53) % 220, y = 90 + (n * 37) % 200, r = 4 + (n % 5) * 3; g.fillStyle = 'rgba(90,86,80,0.35)'; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
    }
    g.restore();
    const vg = g.createRadialGradient(180, 180, 120, 180, 180, 180); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.85)'); g.fillStyle = vg; g.beginPath(); g.arc(180, 180, 178, 0, Math.PI * 2); g.fill();
    raf = requestAnimationFrame(draw);
  };
  raf = requestAnimationFrame(draw);
  sfx.chime();
  let goDown = false;
  await new Promise<void>((res) => { el.onclick = () => res(); down.onclick = (e) => { e.stopPropagation(); goDown = true; res(); }; setTimeout(() => res(), 20000); });
  cancelAnimationFrame(raf); el.remove();
  if (goDown && world && !world.zone.interior) openTelescope({ L: t(), zones: ALL_ZONES, start: homeZone(), load: loadZone, peek: (id) => net.peekZone(id) });
}
// ───────── 158차 옥상 전망대 ─────────
/** 칵테일 값 (바트 · 방콕 루프톱 바) · 마신 때 (10분 동안은 발밑이 더 미끄럽다) */
const ROOF_DRINK = 350;
let roofDrinkAt = 0;
/** 개발용: 다음 주사위를 정해 둔다 (true 미끄러짐 · false 버팀) · 떨어진 뒤 살고 죽음 */
let roofSlipForce: boolean | null = null, roofDeadForce: boolean | null = null;
const roofCity = (): RoofCity => (world?.zone.interior?.roof ?? 'seoul') as RoofCity;
async function roofTalk() {
  if (busy || dlg.isOpen || world?.zone.interior?.kind !== 'citytop') return;
  const X8 = X158[lang()], rc = roofCity();
  busy = true;
  dlg.open({ name: X8.roofSub[rc], exit: true });
  const lines = X8.roofTalk[rc];
  let n = Math.floor(Math.random() * lines.length);
  await dlg.say(lines[n]);
  for (;;) {
    const opts = rc === 'bkk' ? [X8.roofDrink.replace('{p}', moneyText(ROOF_DRINK)), X8.roofListen, X8.roofBye] : [X8.roofListen, X8.roofBye];
    const c = await dlg.choose(opts);
    if (c < 0 || dlg.cancelled) break;
    const k = rc === 'bkk' ? c : c + 1;
    if (k === 0) {
      if ((state.wallet ?? 0) < ROOF_DRINK) { await dlg.say(t().payShort); continue; }
      state.wallet = (state.wallet ?? 0) - ROOF_DRINK; ecoLog('spend', 'food', ROOF_DRINK); renderHud();
      world?.heal(maxHp() * 0.12); fatigueDown(4); roofDrinkAt = Date.now(); save(state);
      await dlg.say(pick(X8.roofDrank));
      continue;
    }
    if (k === 1) { n = (n + 1 + Math.floor(Math.random() * (lines.length - 1))) % lines.length; await dlg.say(lines[n]); continue; } // 같은 말을 연달아 하지 않는다
    break;
  }
  endTalk();
}
/** 165차: 난간 앞 '내려다보는 자리'에 멈춰 섰다 — 몸을 내밀어 바로 밑을 내려다볼까 (망원경을 들여다보다 떨어지던 것을 바꿨다) */
async function leanAsk(at: string) {
  if (busy || dlg.isOpen || !world || world.zone.interior?.kind !== 'citytop' || document.querySelector('.city-panel')) return;
  const X5 = X165[lang()];
  busy = true;
  dlg.open({ name: '', monologue: true });
  await dlg.say(X5.leanAsk);
  const c = await dlg.choose([X5.leanLook, X5.leanNo]);
  const go = c === 0 && !dlg.cancelled;
  dlg.close(); busy = false;
  if (!go || !world || world.zone.interior?.kind !== 'citytop') return;
  const slip = await roofDice();
  if (!world || world.zone.interior?.kind !== 'citytop') return;
  if (slip) roofFall(at); else openRoofView(at);
}
/** 내려다보는 자리 → 난간 쪽 (앞 줄이면 true) */
function lookoutAt(at: string) {
  const [fi, fj] = at.split(',').map(Number), f = world?.zone.interior?.furn.find((q) => q.kind === 'lookout' && q.i === fi && q.j === fj);
  return { fi, fj, front: !f || (f.v ?? 0) % 10 === 1 };
}
/**
 * 발밑 주사위 둘 (더위 · 추위 주사위와 같은 모양) — 165차: 옥상은 떨어지라고 만든 곳이라 다섯에 하나는 미끄러진다 (예전 1/36).
 * 몸이 반 넘게 묶였거나(체력 칸) 방금(10분 안) 술을 마셨으면 하나마다 열에 하나씩 더 미끄럽다 (20% → 30% → 40%).
 * 먼저 미끄러지나를 정하고, 주사위 눈은 그에 맞게 보인다 — 미끄러지면 합이 낮은 눈(4 이하 · 더 미끄러울수록 한 칸씩 위까지), 버티면 그보다 높은 눈
 */
const ROOF_SLIP = 0.2;
function roofDice(): Promise<boolean> {
  return new Promise((res) => {
    const X8 = X158[lang()];
    const extra = (capFrac() < 0.5 ? 1 : 0) + (Date.now() - roofDrinkAt < 10 * 60e3 ? 1 : 0), lim = 4 + extra;
    const slip = roofSlipForce !== null ? roofSlipForce : Math.random() < ROOF_SLIP + extra * 0.1;
    roofSlipForce = null;
    const pairs: [number, number][] = [];
    for (let x = 1; x <= 6; x++) for (let y = 1; y <= 6; y++) if (slip ? x + y <= lim : x + y > lim) pairs.push([x, y]);
    const [a, b] = pairs[Math.floor(Math.random() * pairs.length)];
    const el = document.createElement('div'); el.className = 'env-dice roof';
    el.innerHTML = '<i class="dc-cube"></i><i class="dc-cube"></i><b></b>';
    const [c1, c2] = [...el.querySelectorAll('.dc-cube')] as HTMLElement[], lab = el.querySelector('b') as HTMLElement;
    const face = (cube: HTMLElement, n: number) => { cube.dataset.n = String(n); cube.innerHTML = '<s></s>'.repeat(n); };
    face(c1, 1 + Math.floor(Math.random() * 6)); face(c2, 1 + Math.floor(Math.random() * 6));
    lab.textContent = X8.diceTitle;
    document.body.appendChild(el);
    busy = true; sfx.dice();
    let k = 0;
    const spin = window.setInterval(() => {
      k += 1;
      if (k < 11) { face(c1, 1 + Math.floor(Math.random() * 6)); face(c2, 1 + Math.floor(Math.random() * 6)); return; }
      window.clearInterval(spin);
      face(c1, a); face(c2, b); el.classList.add('done', slip ? 'slip' : 'safe');
      lab.textContent = `${X8.diceTitle} · ${slip ? X8.diceSlip : X8.diceSafe}`;
      setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 500); busy = false; res(slip); }, slip ? 900 : 1100);
    }, 75);
  });
}
/**
 * 버텼다: 난간 너머 바로 밑 (멈춰 둔 거리의 행인 · 차 · 필드 보스, 지금 그 구역의 유저).
 * 165차: 쌍안경 두 원 대신 난간 너머로 내려다본 모양 — 이 건물의 그 쪽(앞 줄 난간이면 건물 왼쪽 앞면 · 오른쪽 줄이면 오른쪽 앞면) 길만 보인다
 */
function openRoofView(at: string) {
  const info = world?.zone.interior, below = info?.below;
  if (!info || !below || !street || !world) return;
  const X8 = X158[lang()], X5 = X165[lang()], { fi, fj, front } = lookoutAt(at);
  // 전망대 칸 → 아래 건물 바닥 칸 (전망대 W·H가 건물 폭·깊이에 비례하게 놓였다)
  const bw = below.bi1 - below.bi0, bd = below.bj1 - below.bj0, W = world.zone.W, H = world.zone.H;
  const si = below.bi0 + Math.max(0, Math.min(bw, ((fi + 0.5) / W) * bw)), sj = below.bj0 + Math.max(0, Math.min(bd, ((fj + 0.5) / H) * bd));
  const look: [number, number] = front ? [si, below.bj1 + 3.5] : [below.bi1 + 3.5, sj];
  openCityView({
    L: { ...X8, viewTitle: X5.leanTitle }, roofName: info.name, z: below.z, zoneId: below.z.id,
    own: { i0: below.bi0, j0: below.bj0, w: bw, d: bd },
    crowd: street.viewCrowd(), peek: (id) => net.peekZone(id), lean: { at: look, front },
  });
}
/** 미끄러졌다: 난간 너머로 → 잿빛 어둠 속으로 떨어지고 → 건물 앞 길바닥. 넷에 셋은 살아 깬다 (다친 몸 — 병원 전엔 체력이 반 넘게 차지 않는다) · 넷에 하나는 추락사 */
function roofFall(at: string) {
  if (!world || world.zone.interior?.kind !== 'citytop') return;
  const { fi, fj, front } = lookoutAt(at); // 165차: 내려다보는 자리는 난간 한 칸 안쪽
  busy = true;
  // 161차: 살고 죽음은 미끄러진 순간에 정해 저장한다 — 떨어지는 동안(어두운 화면) 창을 닫았다 열어도 피할 수 없다
  const dead = roofDeadForce ?? Math.random() < 0.25; roofDeadForce = null;
  state.roofFall = { dead: dead ? 1 : 0, t: Date.now() };
  save(state);
  roofFalling = true;
  world.roofSlip(front ? fi + 0.5 : fi + 2.45, front ? fj + 2.45 : fj + 0.5, () => void roofLanded(dead));
}
/** 떨어지는 흐름이 이 접속에서 진행 중인가 (다시 열었을 때만 이어서 치른다) */
let roofFalling = false;
async function roofLanded(dead: boolean) {
  const X8 = X158[lang()];
  const fx = worldFade('roof', true, X8.slipFall);
  await fx.covered;
  await new Promise((r) => setTimeout(r, 700));
  document.querySelector('.city-panel')?.remove();
  leaveInterior(true);
  const w = world;
  if (!w || w.zone.interior) { busy = false; roofFalling = false; fx.done(); return; } // 기록은 남겨 두고 다음에 들어설 때 치른다
  await roofOutcome(w, dead, fx);
}
/** 길바닥에 떨어진 뒤: 넷에 하나는 추락사, 나머지는 다친 몸으로 깬다. 치르고 나서야 기록을 지운다 */
async function roofOutcome(w: WorldScene, dead: boolean, fx?: { done: () => void }) {
  const X8 = X158[lang()];
  busy = true;
  w.fellLie(dead ? 999 : 3.4);
  fx?.done();
  await new Promise((r) => setTimeout(r, 1500));
  if (dead) {
    w.thought(X8.slipDead, 'h');
    await new Promise((r) => setTimeout(r, 1700));
    busy = false; roofFalling = false;
    delete state.roofFall; save(state);
    if (world === w && !w.isDead) w.fellDead();
    return;
  } // → 추락사
  state.inj = 0.5;
  delete state.roofFall;
  lockTick(); save(state); renderHud();
  dlg.open({ name: '', monologue: true });
  for (const line of X8.slipLive) await dlg.say(line);
  dlg.close(); busy = false; roofFalling = false;
  toast(X8.injToast);
}
/** 161차: 떨어지는 도중에 창을 닫았다가 다시 열었다 — 현실 거리에 들어서는 대로 정해 둔 결과를 치른다 */
function resumeRoofFall() {
  const rf = state.roofFall;
  if (!rf || roofFalling || realm() !== 'real') return;
  if (Date.now() - rf.t > 7 * 86400e3) { delete state.roofFall; save(state); return; } // 아주 오래된 기록은 버린다 (윤회 등으로 몸이 바뀐 뒤)
  const w = world;
  if (!w || w.zone.interior || w.zone.hell) return;
  roofFalling = true;
  setTimeout(() => { if (world === w && !w.isDead) void roofOutcome(w, rf.dead === 1); else roofFalling = false; }, 1200);
}
/** 120차: 현실 도시 건물 안의 글자(은행 이름 · 몰 가게 간판)는 그 나라 말로만 — 방콕 태국어 · 서울 한국어 · 홍콩 한자(둘째 줄 영어). 번역은 붙이지 않는다 */
function localizeRoom(info: NonNullable<Zone['interior']>, outer: Zone) {
  if (outer.hell || outer.interior || realm() !== 'real' || !info.from.bd) return;
  const c = cityOfZone(outer);
  if (c === 'paris') { const pp = mainPoi(info.from.bd); if (pp?.n) info.localName = pp.n; return; } // 164차 파리: 안쪽 간판도 프랑스어 가게 이름 그대로 (태국어로 옮겨 적던 것)
  const loc = c === 'hk' ? 'zh' : c === 'seoul' ? 'ko' : 'th';
  info.loc = loc;
  const bd = info.from.bd, pois = (bd as { pois?: Parameters<typeof signName>[0][] }).pois ?? [];
  const p = (info.kind === 'bank' ? pois.find((q) => q.t === 'bank') : null) ?? mainPoi(bd);
  if (!p) return;
  if (loc === 'th' && info.kind === 'bank') { [info.localName, info.localName2] = thaiBankSign(p); return; } // 방콕 은행: 태국어 이름 위 · 영어 이름 아래 (태국 은행 간판처럼)
  info.localName = signName(p, loc);
  info.localName2 = loc === 'zh' ? signNameZh2(p) : undefined;
}
function openRoom(z: Zone, chaser: { monster: boolean; hp: number } | null, work: boolean, quiet = false) {
  if (!world || world.zone.interior) return;
  const outer = world;
  if (!z.city && outer.zone.city) z.city = outer.zone.city; // 32차: 강남 안의 방은 강남 (₩·한국 시급·한국 메뉴)
  if (z.interior && outer.zone.hell) z.interior.hellFloor = outer.zone.hell.floor; // 88차
  if (z.interior) localizeRoom(z.interior, outer.zone); // 120차
  if (z.interior?.kind === 'citytop') { const bd = outer.zone.buildings[z.interior.from.b]; if (bd) z.interior.below = { z: outer.zone, ci: bd.i0 + bd.w / 2, cj: bd.j0 + bd.d / 2, bi0: bd.i0, bj0: bd.j0, bi1: bd.i0 + bd.w, bj1: bd.j0 + bd.d }; } // 158차: 옥상 아래로 보이는 거리
  closeMenus();
  document.querySelector('.store-panel')?.remove();
  outer.stop();
  outer.root.visible = false;
  outer.shed(); // 170차: 휴대폰은 바깥 거리 그림을 놓는다 (나오면 다시 그린다)
  street = outer;
  net.leaveZone(); // 방 안은 혼자
  const w = new WorldScene(app, z, bodyLook(), () => enterShop(true), hooks, state.hp ?? maxHp(), { realm: realm() === 'hell' ? 'hell' : realm() === 'heaven' ? 'heaven' : 'real', chaser, work: work ? z.interior!.name : undefined });
  w.crimeT = outer.crimeT;
  world = w;
  app.stage.addChild(w.root);
  w.setLook(bodyLook());
  w.setGear(gear());
  if (crusading() && state.crusade) { w.setNoRegen(true); w.setCrusade(state.crusade.at + CRUSADE_GUARD_MS); } // 61차 후속: 은행 안에서도 정벌 중
  w.setStats(effStats(), soulRank(), bornHp());
  w.placeNear(z.spawn.i, z.spawn.j, state.hp ?? maxHp());
  w.setStance(stance);
  w.setAutoCounter(autoCounter());
  w.setInvisible(invisible()); // 124차: 방 안에서도 관리자 투명 그대로
  w.start();
  setIndoor(true);
  renderHud();
  if (!quiet) showPlace(z.interior!.name, '');
  if (z.interior!.kind === 'rebirth') void boothArrive(); // 123차: 지옥 로비 들머리 반납 창구
  if (z.interior!.kind === 'citytop') setTimeout(() => { if (world?.zone.interior?.kind === 'citytop') world.thought(X158[lang()].roofIn[(world.zone.interior.roof ?? 'seoul') as RoofCity], 'rest'); }, 900); // 158차 옥상에 올라선 첫 숨
  if (work) toast(t().workInside);
  else if (z.interior!.rest && !['terrace', 'goatroom', 'hhome', 'myhome'].includes(z.interior!.kind) && !restSeen.has(z.interior!.kind)) { restSeen.add(z.interior!.kind); toast(t().restRoom, 'good'); } // 59차: 같은 종류의 쉬는 곳은 한 번만 알린다 // 59차: 내 집 · 오두막은 들어갈 때마다 '쉬는 곳' 알림을 띄우지 않는다
}

/** 59차: 이번 접속에서 '쉬는 곳' 알림을 본 방 종류 */
const restSeen = new Set<string>();
/** 방의 나가는 매트: 거리의 그 건물 앞으로 (쫓던 대식자는 따라 나온다) */
function leaveInterior(force = false) {
  if (!world?.zone.interior || !street) return;
  if (!force && world.zone.interior.kind === 'rebirth' && boothHas()) { world.stayInside(); world.pawnSay(LB[lang()].pawnShout); toast(LB[lang()].pawnDoor); return; } // 123차: 맡긴 장비를 찾아야 나간다
  if (!force && world.zone.interior.kind === 'cloudisle') { void flyBack(); return; } // 46차: 구름 위 섬은 황색날개가 안고 내려간다
  if (!force && world.zone.interior.kind === 'hhome' && state.twinLock && !adminPass()) { // 54차 쌍둥이 장난: 밖에서 문을 잠갔다 — 두 번 더 밀면 열어 준다
    if (busy || dlg.isOpen) { world.stayInside(); return; }
    state.twinLock -= 1; save(state);
    const locked = state.twinLock > 0;
    if (!locked) { delete state.twinLock; save(state); }
    world.stayInside(); // 59차: 한 칸 물러선다 (다시 밀 수 있게)
    // 59차: 토스트로 금방 지나가던 것 → 누를 때까지 남는 혼잣말 창
    void (async () => {
      busy = true;
      dlg.open({ name: '', monologue: true });
      await dlg.say(locked ? pick(t().twinLocked).replaceAll('{sib}', bodyLook().sex === 'f' ? '누나' : '형아') : pick(t().twinUnlock));
      dlg.close(); busy = false;
      if (!locked && world?.zone.interior?.kind === 'hhome') void roomSwap(isleZone, { i: 4, j: 6 });
    })();
    return;
  }
  if (!force && world.zone.interior.kind === 'hhome') { if (busy) { world.stayInside(); return; } void roomSwap(isleZone, { i: 4, j: 6 }); return; } // 47차: 오두막을 나서면 섬의 문 앞
  if (!force && world.zone.interior.kind === 'hdept') { if (busy) { world.stayInside(); return; } void roomSwap(palaceZone, deptBack ?? undefined); return; } // 53차: 국 방을 나서면 지붕 빌딩 복도의 그 문 앞
  if (!force && world.zone.interior.kind === 'airport') { world.stayInside(); if (!busy && !dlg.isOpen) void cabBack(); return; } // 87차: 공항 출구 = 입구 안에서 기다리는 택시
  if (!force && world.zone.interior.kind === 'hprison' && !adminPass()) { toast(t().prisonLocked); world.stayInside(); return; } // 53차: 감옥 문은 잠겨 있다
  if (!force && world.zone.interior.kind === 'terrace' && state.hstrike?.exiled && !adminPass()) { toast(t().exiledStay); world.stayInside(); return; } // 53차: 쫓겨난 영혼은 내려가거나 빌거나
  if (!force && svc) { toast(t().svcStay); world.stayInside(); return; } // 46차 예배 중
  // 31차: 염소대왕의 방은 나가는 매트로 그냥 나가지 않는다 — 상담 전이면 염소대왕이 부르고, 끝났으면 아래로 떨어진다
  if (!force && world.zone.interior.kind === 'goatroom') { if (gkPending) world.gkBlock(); else leaveGoatRoom(); return; } // 42차: 이야기 전에는 못 나간다
  // 37차: 회상의 문을 나서면 거리가 아니라 지금의 집 — 정신이 들면 빈방이다
  if (!force && world.zone.interior.kind === 'home' && (world.zone.interior.age ?? 3) < 3 && !busy) {
    const info0 = world.zone.interior;
    const outer = street;
    const b = outer.zone.buildings[info0.from.b];
    closeMenus();
    world.destroy();
    world = outer;
    street = null;
    openRoom(interiorZone(b, info0.from.b, info0.from.out, t().homeName, 3), null, false);
    void (async () => { busy = true; dlg.open({ name: '', monologue: true }); await dlg.say(pick(t().flashOut)); dlg.close(); busy = false; })();
    return;
  }
  const inner = world;
  const info = inner.zone.interior!;
  const ch = inner.chaserLeft();
  const gunLeft = inner.shopHeatLeft(); // 81차: 가게에서 손을 들었다면 총을 든 대식자가 따라 나온다
  const crime = inner.crimeT;
  closeMenus();
  document.querySelector('.store-panel')?.remove();
  inner.destroy();
  world = street;
  street = null;
  world.crimeT = crime;
  world.root.visible = true;
  world.setLook(bodyLook());
  world.setGear(gear());
  world.setStats(effStats(), soulRank(), bornHp());
  world.placeNear(info.from.out.i, info.from.out.j, state.hp ?? maxHp());
  world.setStance(stance);
  world.setAutoCounter(autoCounter());
  world.setInvisible(invisible()); // 124차: 방 안에서 투명을 껐다 켰어도 바깥 세계가 따라온다 (예전엔 바깥은 옛 상태로 — 걸음 두 배)
  world.start();
  setIndoor(false);
  renderHud();
  joinNet(world);
  if (ch) world.releaseChaser(ch);
  if (gunLeft > 0) world.gunEaterChase(gunLeft);
}

/** 방이 열려 있으면 버리고 거리를 되돌린다 (죽음·환생·지옥으로 갈 때) */
function dropInterior() {
  // 124차: 방에 들어갈 때 멈춰 둔 바깥 세계를 다시 돌린다 (그대로 두면 '무작위' 순간이동 뒤 멈춘 화면 · 같은 층 순간이동에서 어긋났다)
  if (world?.zone.interior) { world.destroy(); world = street; street = null; if (world) { world.root.visible = true; world.setInvisible(invisible()); world.start(); setIndoor(false); } }
}

const today = () => new Date().toISOString().slice(0, 10);
function daily() {
  if (state.daily?.d !== today()) state.daily = { d: today(), pray: 0, read: 0, donate: 0 };
  return state.daily!;
}
function pay(n: number) {
  if ((state.wallet ?? 0) < n) { toast(t().payShort); return false; }
  state.wallet = (state.wallet ?? 0) - n;
  ecoLog('spend', 'service', n);
  updateHud();
  return true;
}
/** 126차: 누적 피로(쉬어야만 차는 칸)를 n%만큼 덜어 낸다 — 영화 · 마사지 · 병원 진료 */
function fatigueDown(n: number) {
  const f0 = state.fatigue ?? 0;
  if (f0 <= 0) return;
  state.fatigue = Math.max(0, f0 - n / 100);
  lockTick();
  save(state);
}
function healFull() {
  state.hp = hpTop();
  world?.heal(maxHp());
  updateHpBar(state.hp, maxHp());
}

// ───────────────────────── 45차: 헬스장 · 도장 운동 ─────────────────────────
const TRAIN_FEE = 200, TRAIN_MIN = 60, TRAIN_CAP = 180; // 한 번 ฿200 · 한 시간 · 하루 세 시간 (1분 = 영혼 경험치 1)
let training: { kind: 'gym' | 'dojo'; left: number; sec: number; swing: number; gained: number; chip: HTMLElement; id: number } | null = null;
/** 영혼 경험치를 조금 더한다 (영격이 오르면 알린다) */
function gainSoulExp(n: number) {
  const soul = state.soul ?? { rank: 1, exp: 0 };
  const up = addSoulExp(soul.rank, soul.exp, n);
  state.soul = { ...soul, rank: up.rank, exp: up.exp };
  if (up.rank > soul.rank) rankUpShow(up.rank);
}
/** 54차 아큐버스와 대관람차: 곤돌라 안에서 하늘로 오른다 — 꼭대기에서 섬 전체와 허공, 사이에 따라 다른 말 (일반 탑승은 없다) */
async function ferrisDate(mode: 'lover' | 'friend' | 'family' | 'alone') {
  if (busy || dlg.isOpen) return;
  const L = t();
  busy = true;
  dlg.open({ name: L.accName ?? 'Accubus', exit: true });
  await dlg.say(pick(L.ferrisAsk));
  const c = await dlg.choose([L.ferrisYes, L.ferrisNo]);
  dlg.close();
  if (c !== 0 || dlg.cancelled) { busy = false; return; }
  const el = document.createElement('div');
  el.className = 'sleep-cover heaven ferris-cover';
  el.innerHTML = '<canvas></canvas><p></p>';
  const p = el.querySelector('p')!;
  const cv = el.querySelector('canvas') as HTMLCanvasElement;
  const W = Math.min(420, innerWidth - 24), H = Math.min(560, innerHeight - 140), dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = W * dpr; cv.height = H * dpr; cv.style.width = `${W}px`; cv.style.height = `${H}px`;
  const g = cv.getContext('2d')!; g.scale(dpr, dpr);
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  const lines = (L.ferrisTalk as Record<string, string[]>)[mode] ?? L.ferrisTalk.friend;
  const T = 16, t0 = performance.now();
  let stop = false, said = -1;
  const clouds = Array.from({ length: 16 }, () => ({ x: Math.random() * W, y: Math.random() * H * 2, r: 30 + Math.random() * 60 }));
  const frame = (now: number) => {
    if (stop || !el.isConnected) return;
    const tt = (now - t0) / 1000, k = Math.min(1, tt / T), up = Math.sin(k * Math.PI); // 0 → 1(꼭대기) → 0
    const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, up > 0.7 ? '#3a5aa8' : '#6a9ad8'); sky.addColorStop(1, '#f2e6c8'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
    // 꼭대기 가까이: 아래로 구름섬 전체 (흰 대지 · 금빛 탑 · 가장자리 너머 허공)
    const iy = H * (1.25 - up * 0.55);
    g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.ellipse(W / 2, iy, W * 0.55, H * 0.16, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#e8e0c8'; g.beginPath(); g.ellipse(W / 2, iy - 4, W * 0.48, H * 0.12, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#a8d088'; for (let q = 0; q < 9; q++) { g.fillRect(W * 0.2 + q * W * 0.07, iy - 12 + (q % 3) * 6, 10, 6); }
    g.fillStyle = '#7ac8e8'; g.fillRect(W * 0.62, iy - 6, 22, 10);
    const tg = g.createLinearGradient(0, 0, 0, iy); tg.addColorStop(0, 'rgba(255,246,214,0)'); tg.addColorStop(1, '#f2dc98'); g.fillStyle = tg; g.fillRect(W * 0.46, 0, 14, iy - 20); // 끝이 안 보이는 탑
    for (const c of clouds) { const y = ((c.y + up * H * 1.4) % (H * 2)) - H * 0.4; g.fillStyle = 'rgba(255,255,255,0.55)'; g.beginPath(); g.ellipse(c.x, y, c.r, c.r * 0.4, 0, 0, Math.PI * 2); g.fill(); }
    // 곤돌라 창틀 · 맞은편 좌석의 아큐버스 실루엣 (흰 날개)
    g.strokeStyle = '#e8c24e'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10);
    g.fillStyle = '#f6f0e2'; g.fillRect(0, H - 70, W, 70); g.fillStyle = '#d8c8a8'; g.fillRect(0, H - 74, W, 6);
    g.fillStyle = 'rgba(255,255,255,0.92)'; g.beginPath(); g.ellipse(W * 0.3, H - 96, 46, 30, -0.5, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(W * 0.7, H - 96, 46, 30, 0.5, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#2a2026'; g.beginPath(); g.ellipse(W / 2, H - 112, 15, 18, 0, 0, Math.PI * 2); g.fill(); g.fillRect(W / 2 - 22, H - 96, 44, 30);
    g.strokeStyle = '#f2dc98'; g.lineWidth = 2; g.beginPath(); g.ellipse(W / 2, H - 136, 13, 4, 0, 0, Math.PI * 2); g.stroke();
    const li = Math.min(lines.length - 1, Math.floor(k * lines.length));
    if (li !== said) { said = li; p.textContent = lines[li]; }
    if (tt < T + 1.2) requestAnimationFrame(frame); else stop = true;
  };
  requestAnimationFrame(frame);
  await new Promise((r) => setTimeout(r, (T + 1.4) * 1000));
  stop = true;
  el.classList.remove('show'); setTimeout(() => el.remove(), 900);
  busy = false;
  accDate('ferris');
}
/** 54차 도장 관장과 맨손 대련: 값을 내면 관장이 도복 띠를 고쳐 매고 덤빈다 — 어느 쪽이든 체력이 3할 아래면 끝 (죽지 않는다). 이기면 하루 한 번 영혼 경험치 */
const SPAR_FEE = 300;
let sparring = false;
function startSpar() {
  const L = t();
  if (sparring || !world?.zone.interior) return;
  if ((state.hp ?? maxHp()) < maxHp() * 0.6) { toast(L.sparTired); return; }
  if (!pay(SPAR_FEE)) return;
  const r = state.soul?.rank ?? 1;
  world.setGear({ ...gear(), weapon: null, ranged: false, atk: 0, reach: undefined, dry: false });
  if (!world.startSpar(240 + r * 60, [5 + r * 2, 10 + r * 3])) { world.setGear(gear()); return; }
  sparring = true; closeMenus();
  toast(L.sparGo);
}
function sparEnd(win: boolean) {
  const L = t();
  sparring = false;
  world?.setGear(gear());
  const dd = daily();
  if (win && !dd.sparWon) { dd.sparWon = true; gainSoulExp(4); save(state); toast(L.sparWin, 'good'); }
  else toast(win ? L.sparWinAgain : L.sparLose);
}
function startTraining(kind: 'gym' | 'dojo') {
  const L = t();
  const dd = daily();
  if ((dd.train ?? 0) >= TRAIN_CAP) { toast(L.trainCapped); return; }
  if (!pay(TRAIN_FEE)) return;
  stopTraining(true);
  const chip = document.createElement('div');
  chip.className = 'train-chip';
  chip.innerHTML = '<span></span><button></button>';
  (chip.querySelector('button') as HTMLButtonElement).textContent = L.trainStop;
  (chip.querySelector('button') as HTMLButtonElement).onclick = () => stopTraining();
  document.body.appendChild(chip);
  training = { kind, left: TRAIN_MIN, sec: 0, swing: 0, gained: 0, chip, id: window.setInterval(trainTick, 250) };
  trainChip();
  save(state);
}
function trainChip() {
  if (!training) return;
  const L = t();
  training.chip.querySelector('span')!.textContent = (training.kind === 'gym' ? L.trainOnGym : L.trainOnDojo).replace('{m}', String(TRAIN_MIN - training.left)).replace('{e}', String(training.gained));
}
function trainTick() {
  const tr = training;
  if (!tr) return;
  const k = world?.zone.interior?.kind;
  if (!world || scene !== 'world' || (k !== 'gym' && k !== 'dojo') || world.playerMoving()) { stopTraining(); return; }
  if (busy || dlg.isOpen) return;
  tr.swing += 0.25;
  if (tr.swing >= 1.3) { tr.swing = 0; world.trainSwing(); }
  tr.sec += 0.25;
  if (tr.sec < 60) return;
  tr.sec = 0;
  tr.left--;
  const dd = daily();
  dd.train = (dd.train ?? 0) + 1;
  tr.gained++;
  gainSoulExp(1);
  save(state); renderHud(); trainChip();
  if (tr.left <= 0 || dd.train >= TRAIN_CAP) stopTraining();
}
function stopTraining(quiet = false) {
  const tr = training;
  if (!tr) return;
  training = null;
  clearInterval(tr.id);
  tr.chip.remove();
  if (!quiet) toast(t().trainDone.replace('{e}', String(tr.gained)), tr.gained ? 'good' : '');
}

/** 46차 아큐버스 데이트: 장소마다 하루 한 번 — 둘의 짧은 말, 하트, 마음이 놓여 체력이 조금 찬다 */
function accDate(key: string) {
  const L = t();
  const day = svcDayKey();
  const h = (state.heaven ??= {} as NonNullable<typeof state.heaven>);
  const seen = h.dates && h.dates.day === day ? h.dates.keys : [];
  if (seen.includes(key)) return;
  h.dates = { day, keys: [...seen, key], n: (h.dates?.n ?? 0) + 1 };
  save(state);
  const set = L.accDate[key as keyof typeof L.accDate];
  if (!set) return;
  world?.dateScene(set[Math.floor(Math.random() * set.length)] as [string, string]);
  world?.heal(maxHp() * 0.15);
  toast(L.accDateToast.replace('{place}', L.accDatePlace[key as keyof typeof L.accDatePlace] ?? ''), 'good');
}
/** 46차 천국 놀이공원: 안내 천사에게 묻고 탄다 (천국에선 값을 받지 않는다) */
/** 51차 천국의 지붕 빌딩 1층 주민센터장: 생명책에서 내 장 찾기 · 빌딩이 하는 일 · 위층 · 예배 시간 */
async function palaceTalk() {
  if (busy || dlg.isOpen) return;
  busy = true;
  const L = t();
  dlg.open({ name: L.palaceClerkSub, exit: true });
  await dlg.say(pick(L.palaceGreet));
  for (;;) {
    const c = await dlg.choose([...L.palaceMenu]);
    if (c === 0) {
      const d = state.deeds ?? { good: 0, evil: 0 };
      await dlg.say(L.palaceFind.replace('{g}', String(Math.round(d.good * 10) / 10)).replace('{e}', String(Math.round(d.evil * 10) / 10)).replace('{r}', String(state.heaven?.rites ?? 0)));
    } else if (c === 1) { for (const line of L.palaceAbout) await dlg.say(line); }
    else if (c === 2) { for (const line of L.palaceUp) await dlg.say(line); } // 51차: 위층은 미스터리
    else if (c === 3) await dlg.say(X154[lang()].palaceSvc.replace('{t}', svcLeftSay())); // 154차: 12일마다
    else break;
    if (dlg.cancelled) break;
  }
  endTalk();
}
/** 52차 천국 1층 주민센터: 번호표 뽑기 · 불린 번호로 창구에서 한 번 묻기 · 구내식당 배급 */
const pad4 = (n: number) => String(n).padStart(4, '0');
async function palaceSpot(kind: 'ticket' | 'counter' | 'buffet' | 'scrawl') {
  if (busy || dlg.isOpen || scene !== 'world') { if (scene === 'world') setTimeout(() => world?.resetSpot(), 700); return; } // 54차: 대화가 끝나면 다시 (그 자리에 서 있었는데 안 뜨던 것)
  const L = t();
  if (kind === 'scrawl') { await scrawlAsk(); return; }
  if (kind === 'ticket') {
    const tk = state.hticket;
    if (tk) { toast(L.palaceHaveTicket.replace('{n}', pad4(tk.n))); return; }
    busy = true;
    dlg.open({ name: L.palaceTicketMachine, exit: true });
    const c = await dlg.choose([L.palaceTakeTicket, L.palaceLater]);
    if (c === 0) {
      const from = 400 + (Math.floor(Date.now() / 37000) % 500), n = from + 30 + Math.floor(Math.random() * 50);
      state.hticket = { n, from, at: Date.now() + 300000 };
      save(state);
      world?.setPalaceTicket(state.hticket);
      await dlg.say(L.palaceTicketGot.replace('{n}', pad4(n)));
    }
    endTalk();
    return;
  }
  if (kind === 'counter') {
    const tk = state.hticket;
    busy = true;
    dlg.open({ name: L.palaceTitles.counter, exit: true });
    if (!tk) { await dlg.say(pick(L.palaceNoTicket)); endTalk(); return; }
    if (Date.now() < tk.at) { await dlg.say(L.palaceNotYet.replace('{n}', pad4(tk.n))); endTalk(); return; }
    const X3 = X163[lang()];
    await dlg.say(X3.palaceAsk.replace('{n}', pad4(tk.n))); // 163차: 손님 → 민원인 · 한 가지 민원만
    const qs = [...L.palaceQ, ...X3.palaceQ2], as = [...L.palaceA, ...X3.palaceA2];
    const c = await dlg.choose(qs);
    if (c >= 0 && c < as.length && !dlg.cancelled) {
      state.hticket = undefined; save(state); world?.setPalaceTicket(null); // 번호표 하나에 한 번만 묻는다
      if (c === 3) { state.repairDue = Date.now() + (2 + Math.random() * 4) * 3600_000; state.repairDone = false; save(state); } // 54차: 한참 뒤 수리 천사가 정말 온다
      await dlg.say(as[c]);
      if (c === L.palaceQ.length + 2) guideHerald(); // 163차 외모 · 성별 → 헤럴드 의원으로 길 안내
    }
    endTalk();
    return;
  }
  // 구내식당 배급: 판을 받아 빈 의자로 가서 앉아 먹는다 (5분에 한 번)
  busy = true;
  dlg.open({ name: L.palaceTitles.cook, exit: true });
  if (Date.now() - (state.hmealAt ?? 0) < 300000) { await dlg.say(pick(L.palaceMealAgain)); endTalk(); return; }
  await dlg.say(pick(L.palaceMealOffer));
  const c = await dlg.choose([L.palaceMealTake, L.palaceLater]);
  endTalk();
  if (c !== 0) return;
  state.hmealAt = Date.now(); save(state);
  const fed = () => { world?.heal(maxHp()); state.hp = hpTop(); save(state); renderHud(); toast(L.palaceMealDone, 'good'); };
  if (!world?.palaceEat(fed)) fed();
}
/** 52차 엠쿼티어 · 엠포리움 실내 몰: 가게 앞에 서면 그 가게 · 에스컬레이터 앞에 서면 층 고르기 */
async function mallSpot(kind: number | 'esc') {
  const info = world?.zone.interior;
  if (!info || info.kind !== 'mall' || busy || dlg.isOpen) return;
  const fl = info.mallFloor ?? 1, li = lang() === 'ko' ? 0 : lang() === 'th' ? 1 : 2;
  if (kind !== 'esc') { const sh = MALL_FLOORS[fl]?.shops[kind]; if (sh) openStore(sh.store, sh.name[li], sh.cuisine); return; }
  await mallGuide(fl);
}
async function mallGuide(fl: number) {
  const L = t(), li = lang() === 'ko' ? 0 : lang() === 'th' ? 1 : 2;
  busy = true;
  dlg.open({ name: L.mallEsc, exit: true });
  await dlg.say(L.mallEscLine.replace('{f}', MALL_FLOORS[fl].label[li]));
  const opts = MALL_FLOORS.map((m, k) => (k === fl ? `· ${m.label[li]} (${L.mallHere})` : m.label[li]));
  const c = await dlg.choose([...opts, L.palaceLater]);
  endTalk();
  if (c < 0 || c >= MALL_FLOORS.length || c === fl) return;
  mallGo(c);
}
function mallGo(floor: number) {
  const info0 = world?.zone.interior, outer = street;
  if (!world || !info0 || !outer) return;
  const b = outer.zone.buildings[info0.from.b];
  closeMenus();
  world.destroy();
  world = outer;
  street = null;
  setMallFloor(floor);
  openRoom(interiorZone(b, info0.from.b, info0.from.out, info0.name), null, false, true);
  const li = lang() === 'ko' ? 0 : lang() === 'th' ? 1 : 2;
  showPlace(info0.name, MALL_FLOORS[floor].label[li]);
  world?.placeNear(12, 12, state.hp ?? maxHp());
}
/** 52차 내가 띄운 편지들 (촛불 · 우체국) — 시작할 때와 5분마다, 편지를 보낸 뒤 */
let letterCache: net.Letter[] = [];
const refreshLetters = async () => { const ls = await net.myLetters(); if (ls.length || !letterCache.length) letterCache = ls; };
void refreshLetters();
setInterval(() => { if (!document.hidden) void refreshLetters(); }, 300000);
/** 52차 우체국 창구: 기원 편지의 답장을 찾는다 (지옥엔 우체국이 없다 — 죄인은 답장을 받을 자격이 없다) */
// ───────── 83차 광고 창구 → 108차 어퍼스페이스(UpperSpace) → 116차 옥외 디지털 광고(DOOH): 광고 의뢰(현실 은행 · 1~3일 · 40자리) · 내 광고 ─────────
// 116차: 창과 칸의 이름에 'ad-'를 쓰지 않는다 — 광고 차단기(삼성 인터넷 · 브레이브 · 애드가드 등)가 '.ad-panel' 같은 이름을 숨겨 창이 0×0으로 사라졌다 (관리자 알림 'ad-panel hidden … none')
async function adTalk() {
  const L = t();
  busy = true;
  dlg.open({ name: L.adDeskName, exit: true });
  await dlg.say(pick(L.adGreet));
  const c = await dlg.choose([L.doohOpt, L.adOptMine, L.adOptBye]);
  if (dlg.cancelled || c === 2 || c < 0) { endTalk(); return; }
  if (!net.account()) { await dlg.say(L.adLogin); endTalk(); return; }
  if (c === 1) { endTalk(); void openMyAds(); return; }
  if (inHell()) { await dlg.say(L.adErrRealm); endTalk(); return; }
  // 108차: '확인 중'은 넘기는 대사가 아니라 늦을 때만 짧은 알림으로 (넘기려던 손가락이 막 뜬 창을 닫지 않게)
  const slow = window.setTimeout(() => toast(L.adChecking), 450);
  const bd = await Promise.race([net.adNow(), new Promise<null>((r) => setTimeout(() => r(null), 8000))]);
  clearTimeout(slow);
  if (!bd) { await dlg.say(L.adOff); endTalk(); return; }
  const cash = (n: number) => cashText(n, cityOfZone(world?.zone));
  for (const line of L.doohInfo) { await dlg.say(line.replace('{min}', cash(bd.min || bd.base))); if (dlg.cancelled) { endTalk(); return; } }
  const k = await dlg.choose([L.doohMake, L.doohMail, L.adOptBye]);
  if (dlg.cancelled || k === 2 || k < 0) { endTalk(); return; }
  if (k === 1) { // 장기 광고는 메일로
    location.href = `mailto:${CONTACT_MAIL}?subject=${encodeURIComponent(L.adMailSubject)}`;
    try { await navigator.clipboard.writeText(CONTACT_MAIL); toast(L.aboutCopied, 'good'); } catch { toast(CONTACT_MAIL); }
    endTalk(); return;
  }
  if (!bd.dooh) { await dlg.say(L.adOff); endTalk(); return; } // 서버(r116)가 아직 — 입찰은 받지 않는다
  if (bd.adminN >= bd.cap) { await dlg.say(L.doohErrAdmin); endTalk(); return; }
  const bank = Math.floor(state.bank ?? 0);
  if (bank < bd.min) { await dlg.say(L.doohNeedMin.replace('{b}', cash(bank)).replace('{min}', cash(bd.min))); endTalk(); return; }
  try { openAdPanel(bd); } catch (e) { // 109차: 창을 만들다 멈추면 말없이 사라지지 않고 직원이 말한다 (관리자에겐 원인 한 줄)
    console.error(e);
    if (net.account()?.admin) toast(`⚠ dooh-panel ${String((e as Error)?.message ?? e).slice(0, 120)}`, 'evil');
    await dlg.say(L.adPanelErr);
  }
  endTalk();
}
/** 116차 광고 만들기 창: 글자/그림 · 바탕색 · 링크 · 미리 보기(전광판 그대로) · 기간(1~3일, 날짜) · 하루 입찰가 · 은행 잔고 → 결제하기 */
function openAdPanel(bd: net.AdBoard) {
  const L = t();
  const seoul = cityOfZone(world?.zone);
  const cash = (n: number) => cashText(n, seoul);
  closeMenus();
  document.querySelector('.store-panel')?.remove();
  const el = document.createElement('div');
  el.className = 'store-panel shop-menu up-panel';
  el.innerHTML = `<div class="menu-head"><b></b><button class="menu-close">✕</button></div>
    <p class="up-state"></p>
    <div class="up-kind"><button data-k="text"></button><button data-k="img"></button></div>
    <div class="up-text"><input class="up-input" maxlength="40"><div class="up-cols"></div></div>
    <div class="up-img" hidden><label class="up-pick"><input type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden><span></span></label><small class="up-note"></small></div>
    <input class="up-link" type="url" inputmode="url" maxlength="300" autocomplete="off" spellcheck="false">
    <canvas class="up-prev" width="${AD_W}" height="${AD_H}"></canvas>
    <div class="up-row"><span class="up-lab l-days"></span><div class="up-days"></div></div>
    <p class="up-when"></p>
    <div class="up-row up-price"><span class="up-lab l-bid"></span><button class="up-minus">−</button><b class="up-amt"></b><button class="up-plus">＋</button></div>
    <div class="up-bill"><span class="up-bank"></span><b class="up-total"></b><span class="up-after"></span></div>
    <p class="up-err"></p>
    <button class="primary up-go"></button>
    <p class="up-rule"></p>`;
  const q2 = <T extends Element>(s2: string) => el.querySelector(s2) as T;
  q2<HTMLElement>('.menu-head b').textContent = L.doohTitle;
  // 109차: 창이 뜨자마자(4초 안) 누군가 닫으면 관리자에게 어디서 닫았는지 한 줄 (✕ · 결제 성공은 제외)
  let byUser = false;
  const born = performance.now(), rm = el.remove.bind(el);
  el.remove = () => { if (!byUser && performance.now() - born < 4000 && net.account()?.admin) toast(`⚠ dooh-panel closed ${(new Error().stack ?? '').split('\n').slice(2, 4).map((x) => x.trim()).join(' ').slice(0, 140)}`, 'evil'); rm(); };
  (q2<HTMLButtonElement>('.menu-close')).onclick = () => { byUser = true; el.remove(); };
  const userCap = Math.max(0, bd.cap - bd.adminN), userN = Math.max(0, bd.list.length - bd.adminN);
  q2<HTMLElement>('.up-state').textContent = `${L.doohNowBid.replace('{min}', cash(bd.min))} · ${bd.full && bd.low ? L.doohSlotsFull.replace('{low}', cash(bd.low)) : L.doohSlots.replace('{n}', String(Math.max(0, userCap - userN))).replace('{cap}', String(bd.cap))}`;
  q2<HTMLElement>('.up-rule').textContent = L.doohRule;
  const kinds = el.querySelectorAll<HTMLButtonElement>('.up-kind button');
  kinds[0].textContent = L.adKindText; kinds[1].textContent = L.adKindImg;
  const input = q2<HTMLInputElement>('.up-input'); input.placeholder = L.adTextPh;
  q2<HTMLElement>('.up-pick span').textContent = L.adImgPick;
  q2<HTMLElement>('.up-note').textContent = L.adImgNote;
  q2<HTMLElement>('.l-days').textContent = L.doohDays;
  q2<HTMLElement>('.l-bid').textContent = L.doohBidLab;
  const go = q2<HTMLButtonElement>('.up-go'); go.textContent = L.doohPay;
  const linkIn = q2<HTMLInputElement>('.up-link'); linkIn.placeholder = L.adLinkPh;
  const err = q2<HTMLElement>('.up-err');
  const prev = q2<HTMLCanvasElement>('.up-prev');
  const COLS = ['#101820', '#f2c53a', '#e8402a', '#2a6ae8', '#1aa86a', '#8a3ae8', '#f4f1ea', '#e85a9a'];
  let kind: 'text' | 'img' = 'text', color = COLS[0], img: string | null = null, imgEl: HTMLImageElement | null = null;
  let min = bd.min, daily = bd.min, days = 1;
  const maxDays = Math.max(1, Math.min(3, bd.maxDays || 3));
  const cols = q2<HTMLElement>('.up-cols');
  for (const c of COLS) { const b = document.createElement('button'); b.style.background = c; b.setAttribute('aria-label', c); b.onclick = () => { color = c; draw(); }; cols.appendChild(b); }
  const dayBox = q2<HTMLElement>('.up-days');
  const dayBtns: HTMLButtonElement[] = [];
  for (let d = 1; d <= maxDays; d++) { const b = document.createElement('button'); b.textContent = L.doohDay.replace('{d}', String(d)); b.onclick = () => { days = d; draw(); }; dayBox.appendChild(b); dayBtns.push(b); }
  const fmtDay = (ms: number) => { const d = new Date(ms); return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  const draw = () => {
    kinds.forEach((b) => b.classList.toggle('on', b.dataset.k === kind));
    q2<HTMLElement>('.up-text').hidden = kind !== 'text';
    q2<HTMLElement>('.up-img').hidden = kind !== 'img';
    cols.querySelectorAll('button').forEach((b, n) => b.classList.toggle('on', COLS[n] === color));
    dayBtns.forEach((b, n) => b.classList.toggle('on', n + 1 === days));
    const g = prev.getContext('2d')!;
    const body = input.value.trim();
    const c2 = renderAd({ item: { id: 0, kind, body: kind === 'text' ? body || L.adTextPh : '', color } }, { bbDef: L.bbDef as unknown as string[][], bbTag: L.bbTag }, kind === 'img' ? imgEl : null);
    g.clearRect(0, 0, AD_W, AD_H); g.drawImage(c2, 0, 0);
    if (kind === 'img' && !imgEl) drawAdGuide(g, L.adSafe); // 89차: 크기와 글씨 안전 영역(점선)
    const now = Date.now();
    q2<HTMLElement>('.up-when').textContent = L.doohWhen.replace('{a}', fmtDay(now)).replace('{b}', fmtDay(now + days * 86400e3));
    q2<HTMLElement>('.up-amt').textContent = cash(daily);
    const bank = Math.floor(state.bank ?? 0), total = daily * days;
    q2<HTMLElement>('.up-bank').textContent = L.doohBank.replace('{b}', cash(bank));
    q2<HTMLElement>('.up-total').textContent = L.doohTotal.replace('{t}', cash(total));
    const after = q2<HTMLElement>('.up-after');
    after.textContent = L.doohAfter.replace('{b}', cash(bank - total));
    after.classList.toggle('short', bank < total);
    (q2<HTMLButtonElement>('.up-minus')).disabled = daily <= min;
    const ready = kind === 'text' ? !!body : !!img;
    go.disabled = !ready || bank < total;
  };
  kinds.forEach((b) => { b.onclick = () => { kind = b.dataset.k as 'text' | 'img'; err.textContent = ''; draw(); }; });
  input.oninput = () => draw();
  q2<HTMLButtonElement>('.up-minus').onclick = () => { daily = Math.max(min, daily - bd.step); draw(); };
  q2<HTMLButtonElement>('.up-plus').onclick = () => { daily += bd.step; draw(); };
  q2<HTMLInputElement>('.up-pick input').onchange = async (e) => {
    const f = (e.target as HTMLInputElement).files?.[0];
    if (!f) return;
    err.textContent = '';
    const d = await fitAdImage(f);
    if (!d) { err.textContent = L.adImgBig; return; }
    img = d; const im = new Image(); im.onload = () => { imgEl = im; draw(); }; im.src = d;
  };
  linkIn.oninput = () => { if (err.textContent === L.adLinkBad) err.textContent = ''; };
  go.onclick = async () => {
    err.textContent = '';
    const lkRaw = linkIn.value.trim(), lk = lkRaw ? net.adLinkOk(lkRaw) : null;
    if (lkRaw && !lk) { err.textContent = L.adLinkBad; linkIn.focus(); return; }
    if (Math.floor(state.bank ?? 0) < daily * days) { err.textContent = L.doohErrBank; return; }
    go.disabled = true;
    save(state); await net.pushSave(state, true); // 서버가 저장본의 은행에서 뺀다 — 지금 것을 먼저 올린다
    const r = await net.adBid(kind, input.value.trim().slice(0, 40), kind === 'img' ? img : null, kind === 'text' ? color : null, daily, days, lk);
    if (r.ok) {
      state.bank = r.bank;
      ecoLog('spend', 'service', daily * days);
      save(state); void net.pushSave(state, true); updateHud();
      toast(L.doohDone.replace('{a}', fmtDay(r.starts)).replace('{b}', fmtDay(r.ends)), 'good');
      sfx.chime();
      byUser = true; el.remove();
      return;
    }
    if (r.error === 'low' && r.min) { min = r.min; daily = Math.max(daily, r.min); }
    err.textContent = r.error === 'money' ? L.doohErrBank : r.error === 'low' ? L.adErrLow.replace('{min}', cash(min)) : r.error === 'many' ? L.adErrMany : r.error === 'wait' ? L.adErrWait : r.error === 'realm' ? L.adErrRealm : r.error === 'img' || r.error === 'bad' ? L.adErrBad : r.error === 'full' ? L.doohErrAdmin : r.error === 'days' ? L.doohErrDays : r.error === 'off' ? L.adOff : r.error === 'login' ? L.adLogin : L.adErrNet;
    draw();
  };
  draw();
  document.body.appendChild(el);
  requestAnimationFrame(() => { // 109차: 붙였는데 보이지 않으면 관리자에게 한 줄
    if (!el.isConnected || !net.account()?.admin) return;
    const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
    if (r.width < 2 || r.height < 2 || cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.05 || r.right < 0 || r.left > innerWidth || r.bottom < 0 || r.top > innerHeight) toast(`⚠ dooh-panel hidden ${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}x${Math.round(r.height)} ${cs.display}/${cs.visibility}/${cs.opacity}`, 'evil');
  });
}
/** 83차 내 광고: 나가는 중(남은 시간) · 밀려남/정지(돌려받은 돈) · 끝남 */
async function openMyAds() {
  const L = t();
  const seoul = cityOfZone(world?.zone);
  const list = await net.adMine();
  closeMenus();
  document.querySelector('.store-panel')?.remove();
  const el = document.createElement('div');
  el.className = 'store-panel shop-menu up-panel';
  el.innerHTML = `<div class="menu-head"><b></b><button class="menu-close">✕</button></div><div class="menu-list up-mine"></div>`;
  el.querySelector('.menu-head b')!.textContent = L.adOptMine;
  (el.querySelector('.menu-close') as HTMLButtonElement).onclick = () => el.remove();
  const box = el.querySelector('.up-mine')!;
  if (!list) { const p = document.createElement('p'); p.className = 'store-line'; p.textContent = L.adOff; box.appendChild(p); }
  else if (!list.length) { const p = document.createElement('p'); p.className = 'store-line'; p.textContent = L.adMineNone; box.appendChild(p); }
  else for (const a of list) {
    const row = document.createElement('div'); row.className = 'up-mrow ' + a.status;
    const b = document.createElement('b'); b.textContent = a.kind === 'img' ? (a.body || L.adKindImg) : a.body;
    const st = document.createElement('small');
    const leftH = Math.max(0, Math.ceil((a.ends - Date.now()) / 3600000));
    const left = leftH >= 24 ? L.adLeftD.replace('{d}', String(Math.floor(leftH / 24))).replace('{h}', String(leftH % 24)) : L.adLeftH.replace('{h}', String(leftH));
    const stt = a.status === 'live' ? `${L.adStLive} · ${left}` : a.status === 'out' ? L.adStOut : a.status === 'gone' ? L.adStGone : L.adStDone;
    st.textContent = `${stt} · ${cashText(a.amount, seoul)}${a.days && a.days > 1 ? ` (${L.doohDay.replace('{d}', String(a.days))})` : ''}${a.refund > 0 ? ' · ' + L.adRefund.replace('{a}', cashText(a.refund, seoul)) : ''}`;
    row.append(b, st);
    box.appendChild(row);
  }
  document.body.appendChild(el);
}
/** 83차 밀려나거나 내려진 광고의 남은 몫을 은행으로 (켜자마자 한 번 · 5분마다) */
async function claimAdRefunds() {
  if (!net.account()) return;
  const a = await net.adClaim();
  if (a <= 0) return;
  state.bank = (state.bank ?? 0) + a;
  save(state); void net.pushSave(state, true); updateHud();
  toast(t().adRefundIn.replace('{a}', cashText(a, state.region)), 'good');
}
setTimeout(() => void claimAdRefunds(), 9000);
setInterval(() => { if (!document.hidden) void claimAdRefunds(); }, 300000);

async function postTalk() {
  const L = t();
  busy = true;
  dlg.open({ name: L.postClerk, exit: true });
  await dlg.say(pick(L.postGreet));
  // 60차: 지난 생의 내가 지옥 9층에서 부친 노잣돈 (템포의 소포)
  const box = state.tempo?.box ?? 0;
  const c0 = await dlg.choose(box > 0 ? [L.tempoBoxOpt, L.postFind, L.parcelSendQ, L.parcelFindQ, L.postBye] : [L.postFind, L.parcelSendQ, L.parcelFindQ, L.postBye]);
  if (box > 0 && c0 === 0 && !dlg.cancelled) {
    state.tempo!.box = 0;
    state.wallet = (state.wallet ?? 0) + box;
    ecoLog('earn', 'bonus', box);
    save(state); updateHud();
    for (const line of L.tempoBoxGot) await dlg.say(line.replace('{a}', cashText(box, state.region)));
    endTalk();
    return;
  }
  const c = box > 0 ? c0 - 1 : c0;
  if (c === 1 && !dlg.cancelled) { await parcelSendTalk(); return; } // 54차 소포 부치기
  if (c === 2 && !dlg.cancelled) { await parcelFindTalk(); return; } // 54차 소포 찾기
  if (c !== 0 || dlg.cancelled) { endTalk(); return; }
  await refreshLetters();
  const got = letterCache.filter((l) => l.reply);
  if (!got.length) { await dlg.say(pick(L.postNone)); endTalk(); return; }
  await dlg.say(L.postHere.replace('{n}', String(got.length)));
  endTalk();
  openPostBox(got);
}
/** 54차 소포 부치기: 가입한 사람만 · 하루 다섯 개 · 내일 이맘때 도착 · 받는 사람이 지옥이면 못 부친다 */
async function parcelSendTalk() {
  const L = t();
  if (!net.account()) { await dlg.say(L.parcelLogin); endTalk(); return; }
  await dlg.say(L.parcelHow);
  endTalk();
  closeMenus();
  document.querySelector('.store-panel')?.remove();
  const el = document.createElement('div');
  el.className = 'store-panel shop-menu parcel-panel';
  el.innerHTML = `<div class="menu-head"><b></b><button class="menu-close">✕</button></div><p class="store-line"></p><div class="menu-list"></div>`;
  el.querySelector('.menu-head b')!.textContent = L.parcelTitle;
  el.querySelector('.store-line')!.textContent = L.parcelLine;
  (el.querySelector('.menu-close') as HTMLButtonElement).onclick = () => el.remove();
  const list = el.querySelector('.menu-list')!;
  const form = (it: ItemDef, n: number) => {
    list.innerHTML = '';
    const head = document.createElement('p'); head.className = 'scrawl-head'; head.textContent = `${it.name[lang()]} ×${n}`;
    const to = document.createElement('input'); to.className = 'parcel-input'; to.maxLength = 32; to.placeholder = L.parcelTo;
    const note = document.createElement('input'); note.className = 'parcel-input'; note.maxLength = 80; note.placeholder = L.parcelNote;
    const foot = document.createElement('div'); foot.className = 'scrawl-foot';
    const back = document.createElement('button'); back.textContent = L.scrawlBack; back.onclick = () => draw();
    const go = document.createElement('button'); go.className = 'primary'; go.textContent = L.parcelGo;
    go.onclick = async () => {
      const who = to.value.trim(); if (!who) { to.focus(); return; }
      if (sellFree(it.key) < n) { toast(L.parcelGone); draw(); return; }
      go.disabled = true;
      const r = await net.parcelSend(who, it.key, n, null, note.value.trim());
      if (r === 'ok') { sellTake(it.key, n); save(state); updateHud(); renderQuick(); sfx.thud(sfx.spot(0, 0)); toast(L.parcelSent.replace('{who}', who), 'good'); el.remove(); return; }
      toast(r === 'nouser' ? L.parcelNoUser : r === 'self' ? L.parcelSelf : r === 'hell' ? L.parcelHell : r === 'wait' ? L.parcelWait : r === 'login' ? L.parcelLogin : L.letterFail);
      go.disabled = false;
    };
    foot.append(back, go);
    list.append(head, to, note, foot);
    setTimeout(() => to.focus(), 50);
  };
  const draw = () => {
    list.innerHTML = '';
    const bag = state.bag ?? {};
    const keys = [...Object.keys(bag).filter((k) => bag[k] > 0 && sellFree(k) > 0), ...ammoKinds().map((it) => it.key).filter((k) => sellFree(k) > 0 && !(bag[k] > 0))]
      .filter((k) => { const it = itemByKey(k); return !!it && worldOf(it) !== 'hell' && it.use !== 'diary'; });
    if (!keys.length) { const p = document.createElement('p'); p.className = 'bag-empty'; p.textContent = L.parcelNothing; list.appendChild(p); return; }
    for (const k of keys) {
      const it = itemByKey(k); if (!it) continue;
      list.appendChild(itemRow(it, `×${sellFree(k)}`, async () => {
        const n = await askQty(it, 0, sellFree(k), 'store');
        if (n > 0) form(it, n);
      }));
    }
  };
  draw();
  document.body.appendChild(el);
}
/** 54차 소포 찾기: 도착한 것을 하나씩 받는다 (오는 중인 것은 수만 알려 준다) */
async function parcelFindTalk() {
  const L = t();
  if (!net.account()) { await dlg.say(L.parcelLogin); endTalk(); return; }
  const box = await net.parcelBox();
  if (!box) { await dlg.say(L.letterFail); endTalk(); return; }
  if (!box.inbox.length) { await dlg.say(box.coming ? L.parcelComing.replace('{n}', String(box.coming)) : L.parcelNone); endTalk(); return; }
  await dlg.say(L.parcelHere.replace('{n}', String(box.inbox.length)));
  endTalk();
  closeMenus();
  document.querySelector('.store-panel')?.remove();
  const el = document.createElement('div');
  el.className = 'store-panel shop-menu letter-panel';
  el.innerHTML = `<div class="menu-head"><b></b><button class="menu-close">✕</button></div><div class="menu-list"></div>`;
  el.querySelector('.menu-head b')!.textContent = L.parcelBoxTitle;
  (el.querySelector('.menu-close') as HTMLButtonElement).onclick = () => el.remove();
  const list = el.querySelector('.menu-list')!;
  for (const p of box.inbox) {
    const it = itemByKey(p.item.replace(/^hv:/, '')) ?? itemByKey(p.item);
    const card = document.createElement('div'); card.className = 'letter-card';
    const head = document.createElement('small'); head.textContent = L.parcelFrom.replace('{who}', p.from);
    const what = document.createElement('p'); what.className = 'letter-reply'; what.textContent = `${it ? it.name[lang()] : p.item} ×${p.qty}`;
    const note = document.createElement('p'); note.className = 'letter-mine'; note.textContent = p.note ? `“${p.note}”` : '';
    const take = document.createElement('button'); take.className = 'primary'; take.textContent = L.parcelTake;
    take.onclick = async () => {
      take.disabled = true;
      const r = await net.parcelClaim(p.id);
      if (!r) { toast(L.letterFail); take.disabled = false; return; }
      const got = itemByKey(r.item.replace(/^hv:/, '')) ?? itemByKey(r.item);
      if (got) for (let q = 0; q < Math.min(9999, r.qty); q++) addToBag(got);
      save(state); updateHud(); renderQuick();
      toast(L.parcelGot.replace('{item}', got ? got.name[lang()] : r.item), 'good');
      card.remove(); if (!list.children.length) el.remove();
    };
    card.append(head, what, note, take);
    list.appendChild(card);
  }
  document.body.appendChild(el);
}
function openPostBox(ls: net.Letter[]) {
  closeMenus();
  document.querySelector('.store-panel')?.remove();
  const L = t();
  const el = document.createElement('div');
  el.className = 'store-panel shop-menu letter-panel';
  el.innerHTML = `<div class="menu-head"><b></b><button class="menu-close">✕</button></div><p class="store-line"></p><div class="menu-list"></div>`;
  el.querySelector('.menu-head b')!.textContent = L.postBoxTitle;
  el.querySelector('.store-line')!.textContent = L.postBoxLine;
  (el.querySelector('.menu-close') as HTMLButtonElement).onclick = () => el.remove();
  const list = el.querySelector('.menu-list')!;
  for (const l of ls) {
    const card = document.createElement('div'); card.className = 'letter-card';
    const head = document.createElement('small'); head.textContent = `${new Date(l.replied_at ?? l.at).toLocaleDateString(lang() === 'ko' ? 'ko-KR' : lang() === 'th' ? 'th-TH' : 'en-US')} · ${l.place || (l.realm === 'hell' ? L.letterPlaceHell : L.letterPlaceFaith)}`;
    const body = document.createElement('p'); body.className = 'letter-mine'; body.textContent = l.body.length > 140 ? l.body.slice(0, 140) + '…' : l.body;
    const r = document.createElement('p'); r.className = 'letter-reply'; r.textContent = l.reply ?? '';
    card.append(head, body, r);
    list.appendChild(card);
  }
  panelAt(el);
}
/** 52차 황색날개 가게: 물건이 날마다 바뀐다 (천국 날짜로 섞어 갈래마다 셋에 둘쯤 — 회복품 하나는 늘 있다) */
function ywToday(cat: string): ItemDef[] {
  const all = ITEMS.filter((x) => x.cat === cat && x.store === 'yw');
  if (all.length <= 2) return all;
  const day = svcDayKey();
  let h = 0; for (const ch of day + cat) h = (h * 131 + ch.charCodeAt(0)) >>> 0;
  const rnd = () => ((h = (h * 1103515245 + 12345) >>> 0) / 4294967296);
  const keep = all.filter(() => rnd() < 0.62);
  if (!keep.length) keep.push(all[Math.floor(rnd() * all.length)]);
  const cheapHeal = all.filter((x) => (x.heal ?? 0) > 0).sort((a, b) => a.price - b.price)[0];
  if (cheapHeal && !keep.includes(cheapHeal)) keep.unshift(cheapHeal);
  const eth = all.find((x) => x.key === 'ethwater'); if (eth && !keep.includes(eth)) keep.push(eth); // 88차: 에틸라 생수는 늘 진열 (비싸게)
  return keep;
}
/** 52차 깔고 쉬는 천의 색 (물건마다) */
function campColor(k: string): number {
  const m: Record<string, number> = { blanket: 0x8a4a3a, poncho: 0xc8742a, wrapcoat: 0x4a4a5a, hshroud: 0x3a3438, hpelt: 0x6a4a32, hfeather: 0x2a2a30, hvshawl: 0x6a1e2a, newscape: 0xd8d2c2 };
  const tint = itemByKey(k)?.tint; // 116차 외투 · 롱패딩 · 롱코트: 그 옷의 색
  return m[k] ?? (tint && /^#[0-9a-f]{6}$/i.test(tint) ? parseInt(tint.slice(1), 16) : 0x6a5a4a);
}
/** 52차 먹이 주기: 내가 산 천국 음식 하나 (회복 물건) */
function heavenFoodKey(): string | null {
  for (const [k, n] of Object.entries(state.bag ?? {})) { const it = itemByKey(k); if (n > 0 && it?.heaven && (it.heal ?? 0) > 0 && it.cat !== 'weapon' && it.cat !== 'armor' && !/balm|bandage/.test(it.key + (it.icon ?? ''))) return k; } // 연고는 먹이가 아니다
  return null;
}
function feedWith(who: 'animal' | 'sinner' | 'monster'): boolean {
  const k = heavenFoodKey();
  if (!k) { toast(t().feedNone); return false; }
  const it = itemByKey(k)!;
  state.bag![k] -= 1; if (state.bag![k] <= 0) delete state.bag![k];
  const day = svcDayKey();
  if (state.feedDay !== day) { state.feedDay = day; state.feedN = 0; }
  state.feedN = (state.feedN ?? 0) + 1;
  save(state);
  if ((state.feedN ?? 0) <= 3) recordDeed('feed'); // 아주 작은 선행 (하루 세 번까지)
  const L = t();
  toast((who === 'animal' ? L.feedAnimal : who === 'sinner' ? L.feedSinnerToast : L.feedMonsterToast).replace('{item}', it.name[lang()]));
  if (document.querySelector('.bag-panel')) renderBag();
  return true;
}
/** 69차 12층 지옥 군주의 신전: 두건 쓴 신전지기 — 사도상 · 군주상 · 봉헌함 이야기 (이름은 이 층에서 부르지 않는다) */
async function templeTalk() {
  if (busy) return;
  busy = true;
  const L = t();
  try {
    dlg.open({ name: L.templeKeeper, exit: true });
    await dlg.say(pick(L.templeHello));
    for (;;) {
      const c = await dlg.choose([L.templeAskApostles, L.templeAskLord, L.templeAskOffer, L.templeBye]);
      if (dlg.cancelled || c === 3) break;
      for (const line of [L.templeApostles, L.templeLord, L.templeOffer][c]) { await dlg.say(line); if (dlg.cancelled) break; }
      if (dlg.cancelled) break;
    }
  } finally { dlg.close(); busy = false; }
}
/** 방의 직원: 업종마다 할 수 있는 것 */
function clerkTalk(skipBoss = false) {
  const info = world?.zone.interior;
  if (!info) return;
  const L = t();
  if (!skipBoss && isEmployerRoom()) { void bossTalk(); return; } // 116차: 내 일터의 사장 — 퇴사는 여기서
  const sub = L.clerkSub[info.kind as keyof typeof L.clerkSub] ?? '';
  if (info.kind === 'loan') { talkToBesk(); return; } // 3층 피의 시장: 베스크 대부소
  if (info.kind === 'hbank') { void openHellBank(); return; }
  if (info.kind === 'mafia') { void mafiaTalk(); return; } // 100차 간판 없는 사무실
  if (info.kind === 'atone') { openAtone(); return; }
  if (info.kind === 'dtemple') { void templeTalk(); return; } // 69차 신전지기
  if (SANCT_ROOMS.includes(info.kind)) { void sanctAngelTalk(info.name); return; } // 49차: 편지 · 55차: 영혼 다시 빚기(천국행 한 번에 한 번)
  if ((info.kind === 'rebirth' || info.kind === 'terrace') && world?.clerkIsGrandpa) { talkToGrandpa(info.kind === 'rebirth'); return; }
  if (info.kind === 'rebirth') { talkToPashar(); return; }
  if (info.kind === 'terrace') { talkToOfficer(); return; }
  if (info.kind === 'shore') { talkToBulda(); return; }
  if (info.kind === 'home') { talkToYunae(); return; }
  if (info.kind === 'ysalon') { void talkToSalon(); return; } // 40차 유내 미용실
  if (info.kind === 'hpalace') { void palaceTalk(); return; } // 46차 천국 본청 접수 천사
  if (info.kind === 'hdept') { void deptTalk(info.dept ?? 0); return; } // 53차 국 방의 창구 천사
  if (info.kind === 'hprison') { void jailerTalk(); return; } // 53차 지하 감옥의 간수
  if (info.kind === 'post') { void postTalk(); return; } // 52차 우체국 (답장 찾기)
  if (info.kind === 'adhall') { void adTalk(); return; } // 83차 광고 창구
  if (info.kind === 'law') { npcSay(info.name, pick(X125[lang()].lawLines)); return; } // 125차 법률사무소
  if (info.kind === 'citytop') { void roofTalk(); return; } // 158차 전망대 안내원 · 바텐더 · 빨래 너는 할머니
  if (info.kind === 'sales') { void salesTalk(); return; } // 125차 분양 사무소 상담 실장
  if (info.kind === 'mall') { void mallGuide(info.mallFloor ?? 1); return; } // 52차 몰 안내원
  if (info.kind === 'airport') { void airportCounter(); return; } // 87차 항공사 카운터 = 행선지 목록 · 122차 공항 지상직 공고 · 출근
  if (info.store === 'bank') { openBank(info.name); return; }
  if (info.store === 'furniture') { void openFurnStore(info.name); return; }
  if (info.kind === 'clinic' && realm() === 'heaven') { void heraldTalk(); return; } // 151차 천국 헤럴드 의원
  if (info.kind === 'arcade') { void arcadeTalk(info.name); return; }
  if (info.store === 'mart' || info.store === 'pharmacy' || info.store === 'food' || info.store === 'cafe' || info.store === 'tools' || info.store === 'dept' || info.store === 'antique' || info.store === 'clothes' || info.store === 'jewel') { openStore(info.store, info.name, info.cuisine); return; } // 172차 보석 가게
  const opts: { label: string; danger?: boolean; act: () => void }[] = [];
  const faith = ['temple', 'church', 'mosque', 'gurdwara'].includes(info.kind);
  if (faith) {
    opts.push({ label: L.prayBtn, act: () => {
      const dd = daily();
      if (dd.pray >= 3) { toast(L.prayLimit); return; }
      dd.pray++;
      recordDeed('pray');
      if (Math.random() * 100 < prayerAnswerChance(state.soul?.stats?.fai ?? 1)) { world?.heal(maxHp() * 0.3); toast(L.prayAnswered, 'good'); }
      else toast(L.prayed);
    } });
    opts.push({ label: L.readBtn, act: () => {
      const dd = daily();
      if (dd.read >= 1) { toast(L.readLimit); return; }
      dd.read++;
      npcSay(info.name, L.readLines[Math.floor(Math.random() * L.readLines.length)]);
      recordDeed('readScripture');
    } });
    opts.push({ label: L.giftBtn, act: () => openDonate('faith', info.name) }); // 114차: 어디에 쓰일지 고르고 금액을 정한다
    opts.push({ label: L.letterBtn, act: () => openLetter(world?.realm === 'heaven' ? 'heaven' : 'real', info.name) }); // 49차 편지
    // 100차 지전송금: 지옥에 있는 친구에게 (교회 안식의 기도 · 법당 배웅의 등불 · 모스크 자비의 기도)
    if (realm() === 'real' && (info.kind === 'church' || info.kind === 'temple' || info.kind === 'mosque')) { const via = info.kind as net.RemitVia; opts.push({ label: L.remitBtn[via], act: () => openRemit(via) }); }
  } else if (info.kind === 'clinic') {
    // 126차: 진료과마다 메뉴 (치과 스케일링 · 충치 · 신경 · 임플란트 …) — 받으면 체력이 차고 누적 피로가 덜어진다. 값은 그 도시 돈으로 보인다 (메뉴가 wonify)
    const ob = street?.zone.buildings[info.from.b], dp = ob ? deptOf(ob) : 'general', X = X126[lang()];
    if (dp === 'vet') { npcSay(info.name, X.vetNo); return; }
    const X8 = X158[lang()];
    if ((state.inj ?? 0) > 0 && (dp === 'hospital' || dp === 'general')) opts.push({ label: X8.treatInj.replace('{p}', moneyText(INJ_PRICE)), act: () => { if (pay(INJ_PRICE)) { delete state.inj; save(state); lockTick(); healFull(); toast(X8.treatInjDone, 'good'); } } }); // 158차 떨어져 다친 몸 (종합병원 · 의원)
    for (const tr of TREATS[dp]) opts.push({ label: X.treatBtn.replace('{t}', X.treat[tr.key]).replace('{p}', moneyText(tr.price)).replace('{f}', String(tr.fat)), act: () => { if (pay(tr.price)) { const f0 = state.fatigue ?? 0; fatigueDown(tr.fat); healFull(); fatReport(f0, X.treatDone[tr.key]); diagnose(tr.key, info.name); } } }); // 156차: 받은 진료 + 실제로 풀린 몫 · 158차 검진이면 의사가 결과를 말한다
    opts.push({ label: L.giftBtn, act: () => openDonate('clinic', info.name) }); // 114차
  } else if (info.kind === 'gym' || info.kind === 'dojo') {
    // 45차: 헬스장 · 도장 — 한 번 값을 내면 한 시간 운동. 1분마다 영혼 경험치 1 (하루 세 시간까지 · 아주 조금씩)
    const dd = daily();
    opts.push({ label: (info.kind === 'gym' ? L.trainGym : L.trainDojo).replace('{p}', moneyText(TRAIN_FEE)).replace('{n}', String(Math.max(0, TRAIN_CAP - (dd.train ?? 0)))), act: () => startTraining(info.kind as 'gym' | 'dojo') });
    if (info.kind === 'dojo') opts.push({ label: L.sparBtn.replace('{p}', moneyText(SPAR_FEE)), act: () => startSpar() }); // 54차 관장과 맨손 대련
  } else if (info.kind === 'massage') {
    // 21차: 마사지 — 체력을 가득 채우고 넘치게 (최대 체력의 40%만큼 더, 맞으면 먼저 깎이고 10분에 걸쳐 빠진다)
    opts.push({ label: L.massageBtn, act: () => { if (pay(250)) { const f0 = state.fatigue ?? 0; fatigueDown(7); healFull(); world?.addOverHp(Math.round(maxHp() * 0.4)); toast(L.massaged, 'good'); setTimeout(() => fatReport(f0, X156[lang()].massageLead), 900); } } }); // 126차: 누적 피로 −7%
  } else if (info.kind === 'salon') {
    opts.push({ label: L.haircutBtn, act: () => {
      if (!state.look || !pay(300)) return;
      state.look = { ...state.look, hair: (state.look.hair + 1 + Math.floor(Math.random() * 4)) % 6, hairColor: Math.floor(Math.random() * 4) };
      world?.setLook(bodyLook());
      toast(L.haircut, 'good');
    } });
  } else if (info.kind === 'cinema') {
    // 89차 영화관: 표를 사서 한 편 본다 — 불이 꺼지고 화면 빛 속에 짧은 장면 두 줄, 끝나면 마음이(체력이) 조금 풀린다
    opts.push({ label: L.movieBtn.replace('{p}', moneyText(MOVIE_PRICE)), act: () => { if (pay(MOVIE_PRICE)) void movieScene(); } });
  } else if (info.kind === 'bar') {
    opts.push({ label: L.drinkBtn, act: () => { if (pay(80)) { world?.heal(60); toast(L.drank); } } });
    // 88차 천국의 바: 지옥 가루를 띄운 칵테일 '에틸라-52' (아주 비싸다 — 체력을 가득 채우고 몸에 잠깐 신기루 빛)
    if (realm() === 'heaven') opts.push({ label: L.eth52Btn.replace('{p}', moneyText(ETH52_PRICE)), act: () => { if (pay(ETH52_PRICE)) { healFull(); world?.ethylaGlow(); sfx.sparkle(true); toast(pick(L.eth52Drank), 'good'); } } });
  } else if (info.kind === 'hostel') {
    // 172차 호스텔: 다인실 침대 한 칸 — 호텔보다 싸다. 자고 나면 피로가 모두 풀린다 (호텔과 같다)
    const X = X172[lang()], fee = HOSTEL_FEE[hereCity() as keyof typeof HOSTEL_FEE] ?? HOSTEL_FEE.bkk;
    opts.push({ label: X.hostelSleep.replace('{p}', moneyText(fee)), act: () => { if (pay(fee)) void sleepScene(pick(X.hostelDream), false).then(() => { const f0 = state.fatigue ?? 0; if (f0 > 0) { state.fatigue = 0; lockTick(); save(state); setTimeout(() => fatReport(f0), 700); } }); } });
    opts.push({ label: L.act.close, act: () => undefined });
    save(state);
    openTargetMenu(info.name, X.hostelSub, opts, window.innerWidth / 2, window.innerHeight * 0.38);
    return;
  } else if (info.kind === 'lobby') {
    // 47차: 호텔에서 방을 잡고 잔다 (현실의 집에서는 잠이 오지 않는다)
    const fee = realm() === 'heaven' ? 300 : 1500;
    opts.push({ label: L.hotelSleep.replace('{p}', moneyText(fee)), act: () => { if (pay(fee)) void sleepScene(pick(L.hotelDream), realm() === 'heaven').then(() => { const f0 = state.fatigue ?? 0; if (f0 > 0) { state.fatigue = 0; lockTick(); save(state); setTimeout(() => fatReport(f0), 700); } }); } }); // 156차: 호텔에서 자면 피로도 모두 (예전엔 체력만 찼다)
  } else {
    npcSay(info.name, L.clerkIdle[Math.floor(Math.random() * L.clerkIdle.length)]);
    return;
  }
  opts.push({ label: L.act.close, act: () => undefined });
  save(state);
  openTargetMenu(info.name, sub, opts, window.innerWidth / 2, window.innerHeight * 0.38);
}

const ETH52_PRICE = 2600; // 88차: 천국 바의 칵테일 '에틸라-52' (보통 술의 서른 배 넘게)
const MOVIE_PRICE = 250; // 89차 영화표 (방콕 ฿250 · 서울 ₩10,000)
/** 89차 영화 한 편: 불이 꺼지고 화면 빛이 일렁이며 제목 · 장면 두 줄 → 체력 35% 회복 (누르면 빨리 넘긴다) */
async function movieScene() {
  busy = true;
  const L = t(), mv = pick(L.movies as { t: string; l: string[] }[]);
  const el = document.createElement('div');
  el.className = 'sleep-cover movie';
  el.innerHTML = '<b class="mv-t"></b><p></p>';
  const tt = el.querySelector('.mv-t') as HTMLElement, p = el.querySelector('p')!;
  document.body.appendChild(el);
  let skip: (() => void) | null = null;
  el.onclick = () => skip?.();
  const wait = (ms: number) => new Promise<void>((r) => { const tm = setTimeout(r, ms); skip = () => { clearTimeout(tm); r(); }; });
  requestAnimationFrame(() => el.classList.add('show'));
  await wait(700);
  tt.textContent = mv.t; tt.classList.add('on');
  await wait(2400);
  for (const line of mv.l) { p.classList.remove('on'); await new Promise((r) => setTimeout(r, 380)); p.textContent = line; p.classList.add('on'); await wait(Math.min(5200, 2000 + [...line].length * 50)); }
  const fMovie = state.fatigue ?? 0;
  fatigueDown(5); // 126차: 영화 한 편에 누적 피로 −5%
  world?.heal(Math.round(maxHp() * 0.35));
  el.classList.remove('show');
  setTimeout(() => el.remove(), 900);
  busy = false;
  const last = mv.t.charCodeAt(mv.t.length - 1), batchim = last >= 0xac00 && last <= 0xd7a3 && (last - 0xac00) % 28 > 0;
  toast(L.movieDone.replace('{t}', mv.t).replace('을(를)', batchim ? '을' : '를'), 'good');
  setTimeout(() => fatReport(fMovie, X156[lang()].movieLead), 900); // 156차: 풀린 피로의 몫
}
// ───────────────────────── 40차: 유내 미용실 (서울 달동네) ─────────────────────────
// 회상 속 그 미용실과 같은 자리 · 같은 의자. 간판도 그대로인데, 지금 가위를 든 원장은 유내를 모른다
const YS_CUT = 400, YS_DYE = 1200; // ₩16,000 · ₩48,000
async function talkToSalon() {
  if (busy || dlg.isOpen) return;
  const L = t();
  busy = true;
  dlg.open({ name: L.ysOwner });
  await dlg.say(pick(L.ysHello));
  for (;;) {
    const c = await dlg.choose([L.ysCut.replace('{p}', moneyText(YS_CUT)), L.ysDye.replace('{p}', moneyText(YS_DYE)), L.ysAskYunae, L.ysBye]);
    if ((c === 0 || c === 1) && state.look) {
      const cut = c === 0, cur = cut ? state.look.hair : state.look.hairColor;
      const names: readonly string[] = cut ? L.hairStyles : L.hairColors;
      const idx = names.map((_, k) => k).filter((k) => k !== cur);
      const p = await dlg.choose([...idx.map((k) => names[k]), L.ysBack]);
      if (p >= idx.length) continue;
      const price = cut ? YS_CUT : YS_DYE;
      if ((state.wallet ?? 0) < price) { await dlg.say(L.ysPoor); continue; }
      pay(price);
      state.look = { ...state.look, ...(cut ? { hair: idx[p] } : { hairColor: idx[p] }) };
      world?.setLook(bodyLook());
      save(state);
      await dlg.say(pick(cut ? L.ysCutDone : L.ysDyeDone));
      continue;
    }
    if (c === 2) {
      const n = state.ysAsk ?? 0;
      state.ysAsk = n + 1;
      save(state);
      await dlg.say(n < L.ysYunae.length ? L.ysYunae[n] : pick(L.ysYunaeMore));
      continue;
    }
    break;
  }
  dlg.close();
  busy = false;
}

/**
 * 19차: 종교시설의 가장 높은 이 (주지 스님 · 대주교 · 대이맘 · 수석 그란티) — 현실에만.
 * 보시 ฿10,000을 받고 신앙을 뺀 능력치(힘·민첩·체력)를 처음으로 되돌린다. 되돌린 점수는 다시 나눌 수 있다
 */
/** 55차: 현실의 큰 어른은 이제 스탯을 되돌리지 않는다 — 천국의 성소로 가라고 일러 준다 */
async function talkToElder(name: string) {
  if (busy || dlg.isOpen) return;
  const L = t();
  busy = true;
  dlg.open({ name });
  await dlg.say(L.elderGreet);
  await dlg.say(pick(L.elderHeavenOnly));
  dlg.close();
  busy = false;
}
/**
 * 55차 천국 성소의 천사: 편지 · 영혼 다시 빚기 — 힘·민첩·생명력·신앙을 모두 처음으로 되돌리고 그 점수를 돌려준다.
 * 돈은 받지 않는다 (천국에 온 보상). 천국에 한 번 올 때마다 한 번만
 */
async function sanctAngelTalk(place: string) {
  if (busy || dlg.isOpen) return;
  const L = t();
  const trip = state.heavenTrip ?? 1;
  const used = state.statResetTrip === trip;
  busy = true;
  dlg.open({ name: L.sanctAngel });
  await dlg.say(pick(L.sanctAngelHi));
  const c = await dlg.choose([L.sanctLetter, used ? L.sanctReshapeUsed : L.sanctReshape, L.sanctGive, L.elderNo]);
  if (c === 0 && !dlg.cancelled) { dlg.close(); busy = false; openLetter('heaven', place); return; }
  if (c === 2 && !dlg.cancelled) { dlg.close(); busy = false; openDonate('faith', place); return; } // 114차: 현실에 남겨 둔 통장으로 기부
  if (c === 1 && !dlg.cancelled) {
    const s = stats();
    const freed = s.str - 1 + (s.agi - 1) + (s.vit - 1) + (s.fai - 1);
    if (used) await dlg.say(pick(L.sanctReshapeOnce));
    else if (freed <= 0) await dlg.say(L.elderNothing);
    else {
      await dlg.say(L.sanctReshapeAsk.replace('{p}', String(freed)));
      const ok = await dlg.choose([L.sanctReshapeGo, L.elderNo]);
      if (ok === 0 && !dlg.cancelled) {
        state.soul = { ...state.soul!, stats: newStats() };
        state.statResetTrip = trip;
        state.hp = Math.min(state.hp ?? maxHp(), maxHp());
        world?.setStats(stats(), soulRank(), bornHp());
        world?.setGear(gear());
        save(state);
        updateHud();
        await dlg.say(pick(L.sanctReshapeDone).replace('{p}', String(freed)));
        toast(L.elderToast.replace('{p}', String(freed)), 'good');
      }
    }
  }
  dlg.close();
  busy = false;
  renderHud();
}

// ───────────────────────── 지옥: 위층 길 · 아래층 계단 ─────────────────────────
/** 141차 하르덴의 망토 (등 칸 · 부러지지 않은): 이 층(f)이 망토가 닿는 층(12) 안이면 층주 · 경비병 없이 오르내린다 */
function capeGate(f: number): boolean {
  const bk = state.equip?.back;
  if (!bk || broken(bk) || !inHell() || state.crusade) return false;
  const g = itemByKey(bk)?.cape?.gate ?? 0;
  return f >= 1 && f <= g;
}
/** 141차 12층 법관 문지방 하르덴: 말을 걸 때마다 한 마디씩 — 넷째 말 뒤 덤빈다 (고문하던 악마들도) */
let hardenStage = 0;
async function talkToHarden() {
  if (busy || dlg.isOpen || !world) return;
  const X = X141[lang()];
  busy = true;
  dlg.open({ name: X.hardenName, portrait: 'harden' });
  const k = Math.min(3, hardenStage);
  await dlg.say(X.hardenTalk[k]);
  dlg.close();
  busy = false;
  hardenStage = k + 1;
  if (hardenStage >= 4) { hardenStage = 0; world?.judgeProvoke(); }
}
function hellAct(kind: 'up' | 'down' | 'pashar' | 'talus' | 'pawn' | 'ladder') {
  if (!inHell() || busy || dlg.isOpen) return;
  const L = t();
  const h = hellState();
  if (kind === 'pawn') { void talkToPawn(); return; } // 123차 반납 창구
  if (kind === 'talus') { talkToTalus(); return; }
  if (kind === 'pashar') return; // 파샤르는 지옥 로비 안 상담 책상에 있다
  if (state.crusade && (kind === 'up' || kind === 'down' || kind === 'ladder')) { toast(L.crusadeStayFloor); return; } // 45차: 정벌은 고른 층에서만
  if (kind === 'ladder') { void ladder14(true); return; } // 150차 14층 둑길 들머리 · 사다리
  if (kind === 'up') { passUp(); return; }
  if (capeGate(h.floor + 1)) { // 141차 하르덴의 망토: 12층까지는 경비병에게 말하지 않고 내려간다
    const to3 = h.floor + 1;
    void moveAsk(L.moveDown.replace('{n}', String(to3))).then((ok) => { if (ok && inHell() && hellState().floor === to3 - 1 && !busy) { toast(X141[lang()].cloakPass); enterHell(to3, 'down'); } });
    return;
  }
  if (adminPass()) { // 94차 후속: 관리자 투명 — 경비병 · 가 본 층 제한 없이 내려간다 (13층 아래는 아직 없다)
    if (h.floor + 1 > OPEN_FLOORS) { toast(L.hell14Sealed); return; }
    const to2 = h.floor + 1;
    void moveAsk(L.moveDown.replace('{n}', String(to2))).then((ok) => { if (ok && inHell() && hellState().floor === to2 - 1 && !busy) { toast(L.adminDoor); enterHell(to2, 'down'); } });
    return;
  }
  // 93차: 남쪽 끝 계단은 아래층에서 '올라오는' 계단 — 내려가는 것은 직원 전용 문 앞 경비병에게 말을 걸어서만 (계단 문이 열리는 게 아니다)
  if (world?.zone.hell?.staff) { toast(L.sgUseGuard); return; }
  if (h.floor + 1 > OPEN_FLOORS) { toast(h.floor === 14 ? L.hell15Sealed : h.floor === 13 ? L.hell14Sealed : L.hellDeeper); return; } // 147차: 14층 우물은 아직 봉인 // 60차 3단계: 13층 아래는 봉인된 계단
  // 95차: 가 본 적 없는 층으로도 내려갈 수 있다 (25차 '가 본 층까지만' 제한을 풀었다)
  const to = h.floor + 1;
  void moveAsk(L.moveDown.replace('{n}', String(to))).then((ok) => { if (ok && inHell() && hellState().floor === to - 1 && !busy) enterHell(to, 'down'); }); // 88차: 먼저 묻는다
}
/** 88차: 필드가 바뀌고 로딩이 드는 곳(구역 · 층 · 큰 건물 · 앞으로의 던전)으로 가기 전에 한 번 묻는다 */
let moveAsking = false;
async function moveAsk(text: string): Promise<boolean> {
  if (moveAsking) return false;
  moveAsking = true;
  try { return await confirmBox(text, t().moveYes); } finally { moveAsking = false; }
}
const sleepMs = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * 93차 층계 대기소 경비병 — 내려가는 길은 계단 문이 아니라 '직원 전용 통로'. 경비병이 무작위로 묻고, 답에 따라
 * 공짜로 보내 주거나(free) · 1,000닢을 받거나(toll) · 붙자고 하거나(fight) · 그냥 쫓아낸다(no)
 */
const STAFF_TOLL = 1000;
/**
 * 103차 13층 → 14층 계단 앞: 끌 수 없는 찬송이 울리고, 혼잣말 넷 · 목소리의 대답 셋 · 인시토르가 솟는다.
 * 145차: 계단은 찬송의 대회당이 덮었다 — 대회당 문을 열고 들어간 안쪽(인스턴트: 혼자 · 파티면 파티원끼리)에서 벌어진다.
 *   들어서면 찬송이 울리고 (이번 지옥길에서 처음이면) 혼잣말 넷이 내 머리 위에 · 신도석을 지나 제단 쪽으로 가면 인시토르가 솟아 말풍선으로 대답한다 · 싸움.
 *   이기면 이레 동안 13 · 14층을 오간다 (state.insitorPass) — 잠깐 뒤 대회당 밖(13층 계단 대기소)으로 나선다
 */
const INSITOR_PASS_MS = 7 * 864e5;
/** 이긴 뒤 대회당 밖으로 나서기까지 (떨어진 물건을 주울 틈) */
const NAVE_LOOT_MS = 30000; // 148차: 이긴 뒤 줍는 시간 (문은 잠긴다)
function insitorPassOk() { return (state.insitorPass ?? 0) > Date.now(); }
/** 지금 들어 있는 대회당 안쪽의 임자 (파티면 파티 아이디 · 아니면 나) — 실시간 방 이름 */
let naveOwner = '';
let naveOutT = 0, naveMonoDone: Promise<void> = Promise.resolve(), naveLinesAt = 0;
const naveSleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
/** 대회당 문을 열었다 — 들어가겠느냐 묻고(로딩이 드는 곳) 안쪽으로 */
/** 147차: 열린 층 (개발 시험: __hm.h147.open() 이면 아직 잠긴 다음 층까지) */
let devFloorOpen = 0;
const floorCap = () => Math.max(OPEN_FLOORS, devFloorOpen);
/** 147차 14층 배급 창: 빼돌린 반쪽빵 RATION_NEED개를 돌려주면 층주와 싸우지 않고도 위층(13층 사다리) 문이 열린다 — 층주가 쓰러졌을 때만큼 */
const RATION_NEED = 30;
async function rationWindow() {
  if (busy || dlg.isOpen || !inHell() || hellState().floor !== 14) return;
  const L = t(), bag = state.bag ?? {}, n = bag.halfloaf ?? 0, f = 14;
  busy = true;
  dlg.open({ name: L.rationName });
  if (bossDownNow(f)) { await dlg.say(L.rationOpen); dlg.close(); busy = false; return; }
  await dlg.say(L.rationAsk.replace('{n}', String(n)).replace('{m}', String(RATION_NEED)));
  if (n < RATION_NEED) { await dlg.say(pick(L.rationShort)); dlg.close(); busy = false; return; }
  const c = await dlg.choose([L.rationGive.replace('{m}', String(RATION_NEED)), L.rationKeep]);
  if (c !== 0 || dlg.cancelled) { dlg.close(); busy = false; return; }
  bag.halfloaf = n - RATION_NEED;
  const h = hellState();
  (h.bossBack ??= {})[f] = Date.now() + BOSS_BACK_S * 1000;
  save(state);
  await dlg.say(pick(L.rationDone));
  dlg.close(); busy = false;
  world?.openGateNow();
  toast(L.rationGate, 'good');
}
type NaveHow = 'pub' | 'pt' | 'guild';
/**
 * 146차 공대: 대회당 문 — 입장(안에 누가 싸우고 있어도 12인까지 함께) · 파티 입장(파티끼리 묶여 12인까지 — 3인 파티 넷 · 2인 파티 여섯) ·
 * 길드 입장(한 길드만 — 인원수를 정한 길드원과 입장 대기를 누른 길드원이 다 모이면 함께) · 이번 주에 이겼으면 14층으로
 */
async function enterNave(noAsk = false, how?: NaveHow) {
  if (!world || busy || dlg.isOpen || !inHell() || hellState().floor !== 13 || world.zone.hell?.nave) return;
  if (state.crusade) { toast(t().crusadeNoTalk); return; }
  const L = t(), party = partyNow(), inParty = !!party && party.members.length > 1;
  if (!how && noAsk) how = 'pub';
  if (!how) {
    busy = true;
    dlg.open({ name: L.hymnHallName });
    await dlg.say(insitorPassOk() ? L.naveDoorQuiet : L.naveDoorQ);
    const opts: [NaveHow | null, string][] = [['pub', L.naveInPub]];
    if (inParty) opts.push(['pt', L.naveInParty]);
    opts.push(['guild', L.naveInGuild]);
    opts.push([null, L.naveBye]);
    const c = await dlg.choose(opts.map((o) => o[1]));
    const pickd = dlg.cancelled || c < 0 ? null : opts[c]?.[0] ?? null;
    dlg.close(); busy = false;
    if (!pickd) return;
    how = pickd;
  }
  if (how === 'guild') { void naveGuildQueue(); return; }
  if (how === 'pt' && !inParty) { toast(L.navePartyNone); return; }
  if (!world || world.zone.hell?.nave) return;
  naveOwner = how;
  if (how === 'pt' && party) net.sendParty({ k: 'hall', pid: party.id, name: net.account()?.name || net.account()?.username || t().guestName }); // 곁의 파티원에게 (그들도 파티 입장을 누르면 같은 채널)
  await enterHell(13, 'nave');
  if (!world?.zone.hell?.nave) return;
  if (!insitorPassOk()) {
    startHymn();
    const h = hellState();
    if (h.insitor !== 'met') { h.insitor = 'met'; save(state); naveMonoDone = naveMono(); }
  }
}
/** 146차 길드 입장: 길드 확인 → (이끄는 사람이면) 인원수 → 입장 대기 — 다 모이면 그 길드만의 안쪽으로 */
let naveQ: { leave: () => void; want: (n: number) => void } | null = null;
async function naveGuildQueue() {
  const L = t();
  if (naveQ || document.querySelector('.nq-panel')) return;
  const devG = import.meta.env.DEV ? new URLSearchParams(location.search).get('gq') : null; // 개발 시험: ?gq=길드번호 (계정 · 길드 없이)
  if (!devG && !net.account()) { toast(L.naveGuildLogin); return; }
  const g = devG ? { id: Number(devG) || 1, name: 'dev' } : (await net.guildMine())?.guild;
  if (!g) { toast(L.naveGuildNone); return; }
  const el = document.createElement('div');
  el.className = 'nq-panel';
  el.innerHTML = `<div class="nq-head"><b></b><button type="button" class="nq-x" aria-label="✕">✕</button></div><p class="nq-line"></p><div class="nq-set"><span class="nq-lbl"></span><div class="nq-step"><button type="button" class="nq-m">−</button><em class="nq-n">3</em><button type="button" class="nq-p">+</button></div></div><ol class="nq-who"></ol><div class="nq-btns"><button type="button" class="nq-lead"></button><button type="button" class="nq-wait"></button></div>`;
  (el.querySelector('.nq-head b') as HTMLElement).textContent = L.naveGuildTitle.replace('{g}', g.name);
  (el.querySelector('.nq-lbl') as HTMLElement).textContent = L.naveGuildCount;
  const line = el.querySelector('.nq-line') as HTMLElement, who = el.querySelector('.nq-who') as HTMLOListElement, nEl = el.querySelector('.nq-n') as HTMLElement;
  const lead = el.querySelector('.nq-lead') as HTMLButtonElement, waitB = el.querySelector('.nq-wait') as HTMLButtonElement, setRow = el.querySelector('.nq-set') as HTMLElement;
  lead.textContent = L.naveGuildLead; waitB.textContent = L.naveGuildWait;
  line.textContent = L.naveGuildHow;
  let want = 3, leading = false;
  const show = () => { nEl.textContent = String(want); };
  (el.querySelector('.nq-m') as HTMLButtonElement).onclick = () => { want = Math.max(2, want - 1); show(); if (leading) naveQ?.want(want); };
  (el.querySelector('.nq-p') as HTMLButtonElement).onclick = () => { want = Math.min(12, want + 1); show(); if (leading) naveQ?.want(want); };
  const close = () => { naveQ?.leave(); naveQ = null; el.remove(); clearInterval(watch); };
  (el.querySelector('.nq-x') as HTMLButtonElement).onclick = close;
  const watch = window.setInterval(() => { if (!world || !inHell() || hellState().floor !== 13 || world.zone.hell?.nave) close(); }, 1000); // 13층을 떠나면 그만 기다린다
  const join = async (n: number) => {
    lead.disabled = waitB.disabled = true;
    leading = n > 0;
    const q = await net.naveQueue(String(g.id), net.account()?.name || net.account()?.username || L.guestName, n, {
      st: (st) => {
        line.textContent = st.want ? L.naveGuildWaiting.replace('{n}', String(st.n)).replace('{m}', String(st.want)) : L.naveGuildNoLead.replace('{n}', String(st.n));
        who.innerHTML = '';
        for (const nm of st.names) { const li = document.createElement('li'); li.textContent = nm; if (nm === st.lead) li.className = 'lead'; who.appendChild(li); }
        leading = !!st.me; setRow.hidden = !leading; if (leading && st.want) { want = st.want; show(); }
        lead.hidden = waitB.hidden = true;
      },
      go: () => { naveQ = null; el.remove(); clearInterval(watch); toast(L.naveGuildGo, 'good'); naveOwner = `g${g.id}`; void (async () => { if (!world || world.zone.hell?.nave) return; await enterHell(13, 'nave'); if (world?.zone.hell?.nave && !insitorPassOk()) { startHymn(); const h = hellState(); if (h.insitor !== 'met') { h.insitor = 'met'; save(state); naveMonoDone = naveMono(); } } })(); },
      lost: () => { if (naveQ) { toast(L.naveGuildLost); close(); } },
    });
    if (!q) { toast(L.naveGuildOff); close(); return; }
    naveQ = q;
  };
  lead.onclick = () => void join(want);
  waitB.onclick = () => { setRow.hidden = true; void join(0); };
  document.body.appendChild(el);
}
/** 148차: 혼잣말은 화면 한가운데 (말풍선은 인시토르만) — 한 줄씩 천천히 떠올랐다 사라진다 · 걸으며 읽는다 */
let monoEl: HTMLDivElement | null = null;
function monoMid(text: string, ms = 2600) {
  if (!monoEl || !monoEl.isConnected) { monoEl = document.createElement('div'); monoEl.className = 'mono-mid'; monoEl.setAttribute('aria-live', 'polite'); document.body.appendChild(monoEl); }
  const el = monoEl, p = document.createElement('p');
  p.textContent = text;
  el.replaceChildren(p);
  requestAnimationFrame(() => p.classList.add('on'));
  setTimeout(() => { p.classList.remove('on'); setTimeout(() => { if (p.parentNode === el) p.remove(); }, 600); }, ms);
}
/** 들어서며 혼잣말 넷 — 화면 한가운데 · 걸으며 듣는다 */
let naveEmpty = false, naveLocked = false;
async function naveMono() {
  await naveSleep(1600);
  for (const line of t().insitorMono) { if (!world?.zone.hell?.nave) return; monoMid(line, 2600); await naveSleep(2900); }
}
/** 대회당에서 나선다 (문 · 이긴 뒤 · 쓰러진 뒤) — 13층 대회당 문 앞으로 */
async function leaveNave(why: 'door' | 'win' | 'dead') {
  if (!world?.zone.hell?.nave) return;
  if (why !== 'dead' && (busy || dlg.isOpen)) { if (why === 'win') naveOutT = window.setTimeout(() => void leaveNave('win'), 2000); return; }
  clearTimeout(naveOutT);
  if (why === 'win' && floorCap() >= 14) { stopHymn(true); await enterHell(14, 'down'); return; } // 146차: 이기면 14층 반쪽빵 골목으로 (남쪽 사다리 발치)
  await enterHell(13, 'naveOut');
}
/** 신도석을 지나 제단 쪽 줄을 넘었다 — 인시토르가 솟는다 (서버 몹 방이면 서버에 청하고, 솟았다는 답(insu)이 오면 모두에게 이야기) */
async function insitorEvent() {
  if (!world || !inHell() || !world.zone.hell?.nave) return;
  const w = world;
  startHymn();
  await Promise.race([naveMonoDone, naveSleep(12000)]); // 혼잣말이 끝난 뒤에 솟는다
  if (world !== w || !w.zone.hell?.nave) return;
  w.spawnInsitor();
  if (!w.srvMobs) void insitorLines();
}
/** 인시토르의 대답 — 그의 머리 위 말풍선 (처음이면 셋 · 다시면 한마디) · 끝나면 덤빈다 (서버 몹 방이면 서버도 잠시 뒤 저절로) */
async function insitorLines() {
  const w = world;
  if (!w?.zone.hell?.nave || Date.now() - naveLinesAt < 4000) return; // (같은 솟음에 두 번 오지 않게)
  naveLinesAt = Date.now();
  startHymn();
  const L = t(), h = hellState(), first = !h.insitorAns;
  await naveSleep(700);
  for (let k = 0; k < 25 && world === w && !w.insitorReady(); k++) await naveSleep(200); // 몸 그림이 아직이면 조금 기다린다 (첫 말이 허공에 사라지지 않게)
  const lines = first ? L.insitorAns : [L.insitorAgain];
  for (const line of lines) { if (world !== w || !w.insitorAlive()) return; w.insitorSay(line); await naveSleep(2700); }
  if (first) { h.insitorAns = true; save(state); }
  if (world === w) w.insitorFight();
}
/** 148차 제단 뒤 사다리 문: 찬송이 멎었으면(이번 주에 이겼거나 · 14층에서 올라온 빈 대회당) 14층으로 내려간다 */
async function naveLadderDown() {
  if (!world?.zone.hell?.nave || busy || dlg.isOpen) return;
  if (naveLocked) return; // 이긴 직후 — 곧 저절로 내려간다
  if (!insitorPassOk() && !naveEmpty) { toast(t().naveLadderShut); return; }
  if (!(await moveAsk(t().moveDown.replace('{n}', '14')))) return;
  stopHymn(true);
  await enterHell(14, 'down');
}
/**
 * 148차 이긴 뒤: 30초 동안 떨어진 것을 줍는다 (대회당 밖으로 나갈 수 없다) → 화면 한가운데 '아... 이제 조용하다.' → 제단 뒤 사다리로 14층
 */
function insitorWon() {
  state.insitorPass = Date.now() + INSITOR_PASS_MS; save(state); // 145차: 이레 동안 13 · 14층
  stopHymn(true);
  naveLocked = true;
  clearTimeout(naveOutT);
  naveOutT = window.setTimeout(() => {
    if (!world?.zone.hell?.nave) { naveLocked = false; return; }
    monoMid(t().insitorDown, 3200);
    naveOutT = window.setTimeout(() => { naveLocked = false; void leaveNave('win'); }, 3600);
  }, NAVE_LOOT_MS);
}

async function staffGuardTalk(name: string) {
  if (!inHell() || busy || dlg.isOpen) return;
  const L = t(), h = hellState(), f = h.floor, to = f + 1;
  busy = true;
  const end = () => { dlg.close(); busy = false; };
  dlg.open({ name });
  await dlg.say(pick(L.sgHello));
  const c0 = await dlg.choose([L.sgDownBtn.replace('{n}', String(to)), L.sgBye]);
  if (c0 !== 0 || dlg.cancelled) { end(); return; }
  if (state.crusade) { await dlg.say(L.crusadeStayFloor); end(); return; }
  if (f === 13 && h.insitor !== 'won') { await dlg.say(L.sgInsitor); end(); return; } // 103차: 계단 앞의 그것을 먼저
  if (to > OPEN_FLOORS) { await dlg.say(L.sgSealed); end(); return; }
  // 95차: 가 본 적 없는 층으로도 보내 준다 (예전엔 '가 본 적도 없는 곳'이라며 쫓아냈다)
  type Out = 'free' | 'toll' | 'fight' | 'no';
  const toll = async (): Promise<Out> => {
    await dlg.say(L.sgTollQ);
    const c = await dlg.choose(L.sgTollA);
    if (c !== 0 || dlg.cancelled) { await dlg.say(pick(L.sgRefuse)); return 'no'; }
    if (h.notes < STAFF_TOLL) { await dlg.say(L.sgPoor); return 'no'; }
    h.notes -= STAFF_TOLL; ecoLog('spend', 'fee', STAFF_TOLL, true); save(state); renderHud();
    return 'free';
  };
  const fight = async (): Promise<Out> => {
    await dlg.say(L.sgFightQ);
    const c = await dlg.choose(L.sgFightA);
    if (c === 0) return 'fight';
    if (c === 2) { if (Math.random() < 0.5) { await dlg.say(L.sgKneelYes); return 'free'; } await dlg.say(L.sgKneelNo); return toll(); }
    await dlg.say(pick(L.sgRefuse)); return 'no';
  };
  let out: Out = 'no';
  const scene = pick(['why', 'why', 'toll', 'fight', 'free', 'food', 'riddle'] as const);
  if (scene === 'why') {
    await dlg.say(L.sgWhyQ);
    const c = await dlg.choose(L.sgWhyA);
    if (c < 0 || dlg.cancelled) { end(); return; }
    await dlg.say(L.sgWhyR[c]);
    out = c === 0 || (c === 4 && Math.random() < 0.6) ? 'free' : c === 1 || c === 2 ? await (async () => { const cc = await dlg.choose(L.sgTollA); if (cc !== 0) { await dlg.say(pick(L.sgRefuse)); return 'no' as Out; } if (h.notes < STAFF_TOLL) { await dlg.say(L.sgPoor); return 'no' as Out; } h.notes -= STAFF_TOLL; ecoLog('spend', 'fee', STAFF_TOLL, true); save(state); renderHud(); return 'free' as Out; })() : await fight();
  } else if (scene === 'toll') out = await toll();
  else if (scene === 'fight') out = await fight();
  else if (scene === 'free') {
    await dlg.say(L.sgFreeQ);
    const c = await dlg.choose(L.sgFreeA);
    if (c < 0 || dlg.cancelled) { end(); return; }
    await dlg.say(L.sgFreeR[c]);
    out = c === 2 ? 'no' : 'free';
  } else if (scene === 'food') {
    await dlg.say(L.sgFoodQ);
    const c = await dlg.choose(L.sgFoodA);
    const bag = state.bag ?? {};
    const food = Object.keys(bag).filter((k) => (bag[k] ?? 0) > 0 && isGurmaFood(k)).sort((a, b) => (itemByKey(a).price ?? 0) - (itemByKey(b).price ?? 0))[0];
    if (c === 0 && food) { bag[food]--; if (!bag[food]) delete bag[food]; save(state); renderQuick(); await dlg.say(withItem(L.sgFoodYes, itemByKey(food).name[lang()])); out = 'free'; }
    else { await dlg.say(L.sgFoodNo); out = await toll(); }
  } else {
    await dlg.say(L.sgRiddleQ);
    const c = await dlg.choose(L.sgRiddleA);
    if (c < 0 || dlg.cancelled) { end(); return; }
    await dlg.say(L.sgRiddleR); out = 'free';
  }
  if (out === 'fight') { await dlg.say(L.sgDuelStart); end(); world?.staffDuel(); return; }
  if (out !== 'free' || dlg.cancelled) { end(); return; }
  await dlg.say(L.sgOpen);
  end();
  staffGoDown(to);
}
/** 직원 전용 통로로 아래층에 — 녹슨 사다리 (위층 문 앞 마당에서 깬다) */
function staffGoDown(to: number) {
  if (!inHell() || hellState().floor !== to - 1) return;
  sfx.doorSlide();
  toast(t().sgGoBtn);
  setTimeout(() => { if (inHell() && hellState().floor === to - 1 && !busy) enterHell(to, 'down'); }, 500);
}
/** 결투가 끝났다: 이기면 경비병이 약속대로 문을 연다 (갈지 묻는다) · 지면 쫓겨난다 */
async function staffDuelEnd(won: boolean) {
  const L = t(), f = hellState().floor;
  if (!won) { toast(L.sgDuelLose); return; }
  if (busy || dlg.isOpen) return;
  busy = true;
  const gk = floorDef(f).guard, gd = gk ? GUARDS[gk] : null;
  dlg.open({ name: gd ? gd.name[lang()] : L.sgTitle });
  await dlg.say(L.sgDuelWin);
  const c = await dlg.choose([L.sgGoBtn, L.sgBye]);
  dlg.close(); busy = false;
  if (c === 0 && !dlg.cancelled) staffGoDown(f + 1);
}

/**
 * 위층으로: 층주를 쓰러뜨렸거나(누구든 함께) · 통행세를 냈거나 · 2층은 구르마를 배불렸으면 지나간다.
 * 아니면 들머리 문지기가 통행세를 받는다 (층주를 피해 가는 값은 아주 비싸다: 1층 1만 · 2층 2만 · 3층 3만).
 * 1층은 불탄 도시 골목 끝 지옥 로비, 2층은 늪 여울을 걸어서, 3층은 나룻배로
 */
/**
 * 150차 14층 하늘 사다리: 둑길 들머리(길목) · 사다리 · 문 아이콘을 누르면(walk) — 열렸으면 먼저 오를지 묻고, 둑길을 걸어가 그대로 사다리를 오른다.
 * 닫혔으면(층주가 버틴다) 걸어가서 걷어 올린 사다리를 올려다보고 만다 (문지기가 막아서거나 대기소로 튕겨 내지 않는다 — 손이 닿지 않을 뿐).
 * 걸어서 사다리 앞 문턱을 밟았을 때(walk = false)는 그 자리에서 묻는다.
 */
let ladderBusy = false;
async function ladder14(walk: boolean) {
  if (!world || busy || dlg.isOpen || ladderBusy || hellState().floor !== 14) return;
  const L = t(), f = 14;
  const free = adminPass() || capeGate(f), open = free || bossDownNow(f);
  ladderBusy = true;
  try {
    if (!open) { if (walk && !(await world.walkToLadder())) return; toast(L.ladderHigh); return; }
    if (!(await moveAsk(L.moveUp.replace('{n}', String(f - 1))))) return;
    if (walk && !(await world?.walkToLadder())) return;
    if (!world || hellState().floor !== f || busy) return;
    toast(adminPass() ? L.adminDoor : capeGate(f) ? X141[lang()].cloakPass : L.ladderGo);
    busy = true; await world.climbUp(); busy = false;
    enterHell(f - 1, 'naveUp');
  } finally { ladderBusy = false; }
}
async function passUp() {
  const L = t();
  const h = hellState(), f = h.floor, def = floorDef(f);
  if (f === 14 && world?.zone.hell?.lad) { void ladder14(false); return; } // 150차
  const exit = world?.zone.hell?.exit;
  const go = async () => {
    if (exit === 'alley') { rebirthGate(); return; }
    toast(exit === 'ferry' ? L.ferryGo : L.fordGo);
    if (exit === 'ford' || f === 14) { busy = true; await world?.climbUp(); busy = false; } // 94차: 늪 너머 언덕의 널계단을 오른다 · 147차 14층 굴뚝 사다리
    enterHell(f - 1, f === 14 ? 'naveUp' : 'up'); // 148차: 14층 사다리는 대회당 제단 뒤로 이어진다
  };
  if (adminPass() || capeGate(f)) { // 94차 후속: 관리자 투명 — 층주 · 통행세 · 구르마 · 시련 없이 그대로 오른다 · 141차 하르덴의 망토 (12층까지)
    if (!(await moveAsk(exit === 'alley' ? L.moveLobby : L.moveUp.replace('{n}', String(f - 1))))) return;
    toast(adminPass() ? L.adminDoor : X141[lang()].cloakPass);
    if (exit === 'alley') { rebirthGate(); return; }
    if (exit === 'gate' || exit === 'ford') { busy = true; await world?.climbUp(); busy = false; }
    enterHell(f - 1, f === 14 ? 'naveUp' : 'up');
    return;
  }
  // 43차 5층 상승 시련: 가면을 벗고, 자기가 어떤 사람인지 사실대로 말해야 위로 간다 (한 번 통과하면 그 영혼은 다시 묻지 않는다)
  // 93차: 거대한 문 — 층주가 쓰러져야 열린다. 닫힌 문을 넘으려 하면 문지기가 막아선다 (보호구역이어도)
  if (exit === 'gate') {
    if (!bossDownNow(f)) { toast(L.gateShutToast); world?.gateBreach(); return; }
    if (f === 5 && !h.bared && !(await bareTrial())) return; // 43차 5층 맨얼굴의 시련 (가면 문 앞에서)
    if (!(await moveAsk(L.moveUp.replace('{n}', String(f - 1))))) return;
    toast(L.gateGo);
    busy = true; await world?.climbUp(); busy = false; // 94차: 산을 타고 오르는 계단을 몇 단 올라 빛 속으로
    enterHell(f - 1, 'up');
    return;
  }
  // 93차: 7층 감옥섬의 배도 층주가 쓰러져야 뜬다 (통행세 없음) — 위로 가는 길은 층주를 쓰러뜨리거나 열 번 쓰러져 씻기는 것뿐. 2층 먹이 · 3층 뇌물만 예외
  if (f >= 4 && !bossDownNow(f)) {
    busy = true;
    const gd = def.guard ? GUARDS[def.guard] : null;
    dlg.open({ name: gd ? gd.name[lang()] : L.ferryGuard });
    await dlg.say(L.ferryNeedBoss);
    dlg.close(); busy = false;
    return;
  }
  // 45차: 1층 — 환생의 길은 층주를 쓰러뜨린 자에게만 열린다 (통행세도 속죄 헌금도 받지 않는다)
  if (f === 1 && !bossDownNow(1)) {
    busy = true;
    const gd = def.guard ? GUARDS[def.guard] : null;
    dlg.open({ name: gd ? gd.name[lang()] : L.ferryGuard });
    const bn = MONSTERS[def.boss].name[lang()];
    await dlg.say(L.lobbyNeedBoss.replace('{boss}', lang() === 'ko' ? bn + iGa(bn) : bn));
    dlg.close();
    busy = false;
    return;
  }
  if (bossDownNow(f) || (h.paid ?? []).includes(f) || (exit === 'ford' && (h.gurmaNap ?? 0) > Date.now())) { // 94차: 구르마가 자는 동안만
    if (!(await moveAsk(exit === 'alley' ? L.moveLobby : L.moveUp.replace('{n}', String(f - 1))))) return; // 88차: 먼저 묻는다
    if (exit === 'ferry' && bossDownNow(f)) toast(L.ferryFree);
    go();
    return;
  }
  if (f !== 3) { // 93차: 통행세(뇌물)는 3층(초보 구역)에서만 — 2층은 구르마를 배불리거나 층주를 쓰러뜨려야
    busy = true;
    const gd = def.guard ? GUARDS[def.guard] : null;
    dlg.open({ name: gd ? gd.name[lang()] : L.ferryGuard });
    await dlg.say(L.fordNeedGurma);
    dlg.close(); busy = false;
    return;
  }
  busy = true;
  const fare = TOLL[f] ?? 10000;
  const gd = def.guard ? GUARDS[def.guard] : null;
  dlg.open({ name: gd ? gd.name[lang()] : L.ferryGuard });
  const bossName = MONSTERS[def.boss].name[lang()];
  await dlg.say(L.tollAsk.replace('{boss}을(를)', bossName + eulReul(bossName)).replace('{boss}', bossName).replace('{n}', fare.toLocaleString('en-US')));
  const c = await dlg.choose([L.tollPay.replace('{n}', fare.toLocaleString('en-US')), L.tollLeave]);
  let ok = false;
  if (c === 0 && h.notes < fare) await dlg.say(L.tollPoor.replace('{n}', fare.toLocaleString('en-US')));
  else if (c === 0) {
    h.notes -= fare;
    ecoLog('spend', 'fee', fare, true);
    h.paid = [...(h.paid ?? []), f];
    save(state); renderHud();
    await dlg.say(L.tollPaid);
    ok = true;
  }
  dlg.close();
  busy = false;
  if (ok) go();
}

/** 43차 맨얼굴의 시련: 머리에 쓴 것을 벗어야 하고, 업의 비율대로 답해야 한다 (악행 6할 넘으면 '나쁜 사람', 3할 5푼 아래면 '착한 사람', 그 사이면 '모르겠다') */
async function bareTrial(): Promise<boolean> {
  const L = t();
  if (busy) return false;
  busy = true;
  const h = hellState();
  dlg.open({ name: L.bareName });
  for (const line of L.bareIntro) await dlg.say(line);
  if (state.equip?.head) {
    await dlg.say(L.bareMask);
    dlg.close(); busy = false;
    return false;
  }
  await dlg.say(L.bareAsk);
  const c = await dlg.choose([L.bareGood, L.bareBad, L.bareUnsure, L.bareLeave]);
  if (c < 0 || c === 3) { dlg.close(); busy = false; return false; }
  const r = evilRatio(state.deeds ?? { good: 0, evil: 0 });
  const truth = r === null ? 2 : r > 60 ? 1 : r < 35 ? 0 : 2;
  if (c !== truth) {
    sfx.heartbeat();
    await dlg.say(L.bareLie);
    await dlg.say(L.bareTruth[truth]);
    dlg.close(); busy = false;
    return false;
  }
  h.bared = true;
  save(state);
  sfx.chime();
  for (const line of L.barePass) await dlg.say(line);
  dlg.close(); busy = false;
  return true;
}

// ───────────────────────── 123차 지옥 로비 입구의 반납 창구 ─────────────────────────
// 로비에 들어서면 저절로 창구까지 걸어가 지옥에서 지닌 것을 모두 맡긴다 (세계를 건너는 물건 · 밀수품 · 노전은 남는다).
// 다시 지옥으로 나가려면 창구에서 '장비 찾기'. 환생하면 맡긴 것은 유황새 우리로 (예전 seal('hell')과 같은 곳).
type Booth = NonNullable<NonNullable<typeof state.hell>['booth']>;
const crossKey = (k: string) => !!itemByKey(k)?.cross || !!itemByKey(k)?.smug;
function boothHas(b: Booth | undefined = state.hell?.booth): boolean {
  return !!b && (Object.values(b.bag).some((n) => n > 0) || Object.values(b.equip).some(Boolean) || (b.ammo ?? 0) > 0 || (b.arrows ?? 0) > 0 || (b.rifle ?? 0) > 0 || Object.values(b.quiver ?? {}).some((n) => n > 0));
}
/** 가방 · 장착 · 탄약을 창구에 맡긴다. 맡긴 게 있으면 true */
function boothDeposit(): boolean {
  const h = hellState();
  const b: Booth = (h.booth ??= { bag: {}, equip: {} });
  for (const [k, n] of Object.entries(state.bag ?? {})) if (n > 0 && !crossKey(k)) { b.bag[k] = (b.bag[k] ?? 0) + n; delete state.bag![k]; }
  for (const [slot, k] of Object.entries(state.equip ?? {})) if (k && !crossKey(k)) { if (!b.equip[slot as Slot]) b.equip[slot as Slot] = k; else if (!((b.bag[k] ?? 0) > 0)) b.bag[k] = 1; delete state.equip![slot as Slot]; } // 낀 것은 보통 가방에도 세어져 있다 (겹쳐 세지 않게)
  if (state.ammo) { b.ammo = (b.ammo ?? 0) + state.ammo; state.ammo = 0; }
  if (state.arrows) { b.arrows = (b.arrows ?? 0) + state.arrows; state.arrows = 0; }
  if (state.rifle) { b.rifle = (b.rifle ?? 0) + state.rifle; state.rifle = 0; }
  if (state.quiver) { const q = (b.quiver ??= {}); for (const [k, n] of Object.entries(state.quiver)) if (n > 0) q[k] = (q[k] ?? 0) + n; delete state.quiver; }
  const any = boothHas(b);
  if (!any) delete h.booth;
  return any;
}
/** 맡긴 것을 그대로 돌려준다 (그 자리에 이미 다른 것을 끼고 있으면 가방으로) */
function boothRestore(): boolean {
  const h = state.hell, b = h?.booth;
  if (!h || !b) return false;
  delete h.booth;
  const any = boothHas(b);
  const bag = (state.bag ??= {}), eq = (state.equip ??= {});
  for (const [k, n] of Object.entries(b.bag)) if (n > 0) bag[k] = (bag[k] ?? 0) + n;
  for (const [slot, k] of Object.entries(b.equip)) if (k) { if (!eq[slot as Slot]) eq[slot as Slot] = k; else if (!((bag[k] ?? 0) > 0)) bag[k] = 1; }
  state.ammo = (state.ammo ?? 0) + (b.ammo ?? 0);
  state.arrows = (state.arrows ?? 0) + (b.arrows ?? 0);
  state.rifle = (state.rifle ?? 0) + (b.rifle ?? 0);
  if (b.quiver) { const q = (state.quiver ??= {}); for (const [k, n] of Object.entries(b.quiver)) if (n > 0) q[k] = (q[k] ?? 0) + n; }
  return any;
}
/** 지옥을 떠난다 (환생 · 관리자 이동): 맡긴 것은 세계마다의 우리로 — 지옥 물건은 유황새, 현실 물건은 우주새 (seal과 같은 길) */
function boothToVault() {
  const h = state.hell, b = h?.booth;
  if (!h || !b) return;
  delete h.booth;
  state.vault ??= {};
  const into = (k: string, n: number) => { const home: 'real' | 'hell' = itemByKey(k)?.hell ? 'hell' : 'real'; const v = (state.vault![home] ??= { bag: {}, ammo: 0 }); v.bag[k] = (v.bag[k] ?? 0) + n; };
  const bag = { ...b.bag };
  for (const k of Object.values(b.equip)) if (k) bag[k] = Math.max(bag[k] ?? 0, 1); // seal과 같게: 끼고 있던 것은 가방에 없을 때만 한 개
  for (const [k, n] of Object.entries(bag)) if (n > 0) into(k, n);
  const hv = (state.vault.hell ??= { bag: {}, ammo: 0 });
  hv.ammo += b.ammo ?? 0;
  let arrows = b.arrows ?? 0; for (const n of Object.values(b.quiver ?? {})) arrows += n;
  if (arrows > 0) hv.bag.arrows20 = (hv.bag.arrows20 ?? 0) + Math.ceil(arrows / 20);
  if (b.rifle) hv.bag.rifleammo = (hv.bag.rifleammo ?? 0) + Math.ceil(b.rifle / 10);
}
function boothRefresh() { save(state); renderHud(); renderQuick(); renderAmmo(); world?.setGear(gear()); if (document.querySelector('.bag-panel')) renderBag(); }
/** 로비에 들어서면: 조작을 잠시 막고 창구까지 걸어가 맡긴다 */
let boothRunning = false;
async function boothArrive() {
  const w0 = world, bo = w0?.zone.interior?.booth;
  if (!w0 || !bo || w0.zone.interior?.kind !== 'rebirth' || boothRunning) return;
  const B = LB[lang()];
  boothRunning = true; busy = true; w0.cutscene = true;
  try {
    await sleepMs(450);
    if (world !== w0) return;
    await w0.autoWalk(bo.front.i, bo.front.j);
    if (world !== w0) return;
    w0.facePawn();
    dlg.open({ name: B.pawnClerk });
    await dlg.say(B.pawnAsk);
    const any = boothDeposit(); // 창을 닫아도 맡긴다 (반드시 거치는 곳)
    if (any) { sfx.thud(sfx.spot(0, 0)); sfx.doorSlide(); boothRefresh(); }
    dlg.open({ name: '', monologue: true });
    await dlg.say(any ? B.pawnDone : B.pawnNone);
    dlg.close();
  } finally {
    if (world === w0) w0.cutscene = false;
    busy = false; boothRunning = false;
  }
}
/** 창구에 말을 걸면: 맡긴 것을 찾아 지옥으로 돌아간다 (여직원은 투덜댄다) */
async function talkToPawn() {
  if (busy || dlg.isOpen || !world || world.zone.interior?.kind !== 'rebirth') return;
  const B = LB[lang()];
  busy = true;
  world.facePawn();
  dlg.open({ name: B.pawnClerk, exit: true });
  if (!boothHas()) { if (state.hell) delete state.hell.booth; await dlg.say(B.pawnEmpty); endTalk(); return; }
  await dlg.say(pick(B.pawnHi));
  if (dlg.cancelled) { endTalk(); return; }
  const c = await dlg.choose([B.pawnGet, B.pawnStay]);
  if (c !== 0) { endTalk(); return; }
  await dlg.say(pick(B.pawnGripe));
  boothRestore();
  sfx.thud(sfx.spot(0, 0)); boothRefresh();
  dlg.open({ name: '', monologue: true });
  await dlg.say(B.pawnReturned);
  dlg.close();
  busy = false;
  if (world?.zone.interior?.kind === 'rebirth') leaveInterior(); // 찾았으면 곧장 지옥 골목으로
}
/** 로비 밖에 있는데 창구에 맡긴 게 남아 있으면 (로비에서 앱을 닫았다 · 관리자 이동) — 지옥이면 돌려주고, 지옥을 떠났으면 우리로 */
function boothSafety() {
  if (!state.hell?.booth || busy || dlg.isOpen || boothRunning) return;
  if (world?.zone.interior?.kind === 'rebirth') return;
  if (realm() === 'hell') { boothRestore(); boothRefresh(); toast(LB[lang()].pawnAuto, 'good'); }
  else { boothToVault(); save(state); }
}

/** 1층 골목 끝, 지옥 로비 앞: 땅에서 손들이 솟아 붙잡는다. 남을 수도 있다 */
async function rebirthGate() {
  if (!world?.zone.hell || busy) return;
  const L = t();
  busy = true;
  world.handsFx(true);
  sfx.plunge(false);
  await sleepMs(1000);
  dlg.open({ name: L.handsName });
  await dlg.say(L.handsLine);
  const c = await dlg.choose([L.handsGo, L.handsStay]);
  if (c === 1) { await dlg.say(L.handsStayed); dlg.close(); world?.handsFx(false); busy = false; return; }
  dlg.close();
  world.handsFx(false);
  busy = false;
  const k = world.zone.buildings.findIndex((b) => b.cat === 'rebirth');
  const u = world.zone.hell.up;
  if (k >= 0) enterInterior(k, { i: u.i, j: u.j + 1 }, null, false);
}

/** 지옥 2층 들판의 노름꾼 탈루스: 뼈주사위 두 개의 합이 홀인지 짝인지 노전을 건다 (맞히면 건 만큼 더, 틀리면 잃음). 불고기맛 과자도 판다 */
const TALUS_SNACK = 3;
/** 25차 지옥 1층 마스크 팔이 소녀: 바구니의 검은 마스크와, 등에 멘 화염방사기를 노전으로 판다 */
async function talkToMaskGirl() {
  if (busy) return;
  busy = true;
  shop.lock(true);
  const L = t();
  const h = hellState();
  const mask = itemByKey('blackmask'), fire = itemByKey('flamer');
  const label = (it: ItemDef) => `${it.name[lang()]} · ${isGearLike(it) ? gearDesc(it) : effectText(it, lang())} · ${priceText(it.price, true)}`;
  const X = X128[lang()];
  dlg.open({ name: L.maskGirl, portrait: 'maskgirl' });
  await dlg.say(L.maskGreet[Math.floor(Math.random() * L.maskGreet.length)]);
  if (maskRareForce || Math.random() < 0.12) { maskRareForce = false; await dlg.say(X.maskRare[Math.floor(Math.random() * X.maskRare.length)]); } // 128차: 드물게 물건을 내밀기 전에 한마디
  for (;;) {
    const c = await dlg.choose([label(mask), label(fire), X.maskWhyQ, X.maskDeathQ, L.maskBye]); // 128차: 왜 왔는지 · 어떻게 죽었는지 물을 수 있다
    if (c === 4 || c < 0) break;
    if (c === 2 || c === 3) { await dlg.say(c === 2 ? X.maskWhyA : X.maskDeathA); continue; }
    const it = c === 0 ? mask : fire;
    await dlg.say(c === 0 ? L.maskPitch : L.flamerPitch);
    const ok = await dlg.choose([L.maskBuy.replace('{n}', priceText(it.price, true)), L.maskNo]);
    if (ok !== 0) continue;
    if (h.notes < it.price) { await dlg.say(L.maskPoor); continue; }
    h.notes -= it.price;
    ecoLog('spend', 'shop', it.price, true);
    addToBag(it);
    save(state); renderHud(); renderQuick();
    await dlg.say(c === 0 ? L.maskSold : L.flamerSold);
  }
  await dlg.say(X.maskByeLines[Math.floor(Math.random() * X.maskByeLines.length)]); // 128차: '그냥 갈게'에는 세 가지 중 하나
  endTalk();
}
let maskRareForce = false;

/** 59차: 가방에서 n개 꺼낸다 (없으면 false) */
function bagTake(k: string, n = 1) {
  const have = state.bag?.[k] ?? 0;
  if (have < n) return false;
  state.bag![k] = have - n;
  if (state.bag![k] <= 0) delete state.bag![k];
  return true;
}
/** 59차 염소대왕의 시녀 그레테: 대왕 곁에서 귓속말로 도와 달라 한다 · 대왕의 사냥총(단 하나)과 은 탄환을 몰래 판다 (노전) */
async function talkToGrete() {
  if (busy) return;
  busy = true;
  shop.lock(true);
  const L = t(), h = hellState();
  const one = (a: string[]) => a[Math.floor(Math.random() * a.length)];
  const gun = itemByKey('gkrifle'), shells = itemByKey('gkshells');
  const owned = () => (state.bag?.gkrifle ?? 0) > 0 || Object.values(state.equip ?? {}).includes('gkrifle');
  dlg.open({ name: L.greteName, portrait: 'grete' });
  if (!state.phone?.grete) { (state.phone ??= {}).grete = true; save(state); } // 61차 후속: 휴대전화 목록에 그레테
  await dlg.say(one(L.greteGreet));
  let story = Math.floor(Math.random() * L.greteStory.length);
  for (;;) {
    const c = await dlg.choose([L.greteListen, L.greteBuyGun.replace('{p}', priceText(gun.price, true)), L.greteBuyShells.replace('{p}', priceText(shells.price, true)), L.greteBye]);
    if (c === 3 || c < 0) break;
    if (c === 0) { await dlg.say(L.greteStory[story++ % L.greteStory.length]); continue; }
    if (c === 1 && owned()) { await dlg.say(L.greteOwned); continue; }
    const it = c === 1 ? gun : shells;
    await dlg.say(c === 1 ? L.gretePitchGun : L.gretePitchShells);
    const ok = await dlg.choose([L.greteBuyYes.replace('{n}', priceText(it.price, true)), L.greteBuyNo]);
    if (ok !== 0) continue;
    if (h.notes < it.price) { await dlg.say(L.gretePoor); continue; }
    h.notes -= it.price;
    ecoLog('spend', 'shop', it.price, true);
    addToBag(it);
    save(state); renderHud(); renderQuick(); renderAmmo();
    await dlg.say(c === 1 ? L.greteSoldGun : L.greteSoldShells);
  }
  await dlg.say(one(L.greteFarewell));
  endTalk();
}
/** 59차 7층 열쇠 노인 클라비스: 감옥문 열쇠(싸다 · 문 하나에 하나) · 잠긴 쇠상자를 열어 준다 · 섬 이야기 */
const CLAVIS_BOX = 300;
const LOCKBOX_LOOT: [string, number][] = [['prisonkey', 30], ['hbandage', 22], ['tearbread', 20], ['tshard', 16], ['drownlocket', 3], ['jailcoat', 2.4], ['wardenflail', 2.2]];
async function talkToClavis() {
  if (busy) return;
  busy = true;
  shop.lock(true);
  const L = t(), h = hellState();
  const one = (a: string[]) => a[Math.floor(Math.random() * a.length)];
  const key = itemByKey('prisonkey');
  dlg.open({ name: L.clavisName, portrait: 'clavis' });
  await dlg.say(one(L.clavisGreet));
  let lore = 0, pitched = false;
  for (;;) {
    const boxes = state.bag?.lockbox ?? 0;
    const c = await dlg.choose([L.clavisKeyOne.replace('{p}', priceText(key.price, true)), L.clavisKeyFive.replace('{p}', priceText(key.price * 5, true)), L.clavisChestOpt.replace('{p}', priceText(CLAVIS_BOX, true)) + (boxes ? ` (${boxes})` : ''), L.clavisAsk, L.clavisBye]);
    if (c === 4 || c < 0) break;
    if (c === 3) { await dlg.say(L.clavisIsland[lore++ % L.clavisIsland.length]); continue; }
    if (c === 2) {
      if (!boxes) { await dlg.say(L.clavisNoBox); continue; }
      if (h.notes < CLAVIS_BOX) { await dlg.say(L.clavisPoor); continue; }
      h.notes -= CLAVIS_BOX;
      ecoLog('spend', 'shop', CLAVIS_BOX, true);
      bagTake('lockbox');
      await dlg.say(L.clavisOpen);
      const roll = Math.random();
      if (roll < 0.12) await dlg.say(L.clavisEmpty);
      else if (roll < 0.45) { const n = 400 + Math.floor(Math.random() * 1800); h.notes += n; ecoLog('earn', 'drop', n, true); await dlg.say(L.clavisGotNotes.replace('{n}', n.toLocaleString())); }
      else {
        let w = LOCKBOX_LOOT.reduce((a, [, x]) => a + x, 0) * Math.random(), k = LOCKBOX_LOOT[0][0];
        for (const [kk, x] of LOCKBOX_LOOT) { if ((w -= x) <= 0) { k = kk; break; } }
        const it = itemByKey(k); addToBag(it);
        await dlg.say(L.clavisGot.replace('{item}', it.name[lang()]));
      }
      save(state); renderHud(); renderQuick();
      continue;
    }
    const n = c === 0 ? 1 : 5, cost = key.price * n;
    if (!pitched) { pitched = true; await dlg.say(L.clavisKeyPitch); }
    if (h.notes < cost) { await dlg.say(L.clavisPoor); continue; }
    h.notes -= cost;
    ecoLog('spend', 'shop', cost, true);
    for (let q = 0; q < n; q++) addToBag(key);
    save(state); renderHud(); renderQuick();
    await dlg.say(L.clavisSold);
  }
  await dlg.say(one(L.clavisFarewell));
  endTalk();
}
/** 59차 6층 거울 속 인간: 하루 한 번, 지금의 나와 똑같은 것과 싸운다 (이기면 노전 · 가끔 물건 · 영혼 경험) */
async function talkToReflection(force = false) {
  if (busy) return;
  busy = true;
  shop.lock(true);
  const L = t();
  const one = (a: string[]) => a[Math.floor(Math.random() * a.length)];
  dlg.open({ name: L.reflName });
  if (force) await dlg.say(one(L.reflPk)); // 81차: PK로 거울을 쳤다 — 인사도 고르기도 없이
  else {
    await dlg.say(one(L.reflGreet));
    const c = await dlg.choose([L.reflDuel, L.reflBye]);
    if (c !== 0) { endTalk(); return; }
  }
  const dd = daily();
  if (dd.refl) { await dlg.say(L.reflDone); endTalk(); return; }
  if (world?.reflFar?.()) { await dlg.say(L.reflFar); endTalk(); return; } // 80차: 거울 앞에서만 (멀리서 말을 걸면 마을까지 걸어 나오던 것)
  await dlg.say(L.reflStartCopy);
  endTalk();
  if (world?.startReflDuel() === true) { dd.refl = true; save(state); }
}
/** 80차: 거울 속 인간이 똑같이 들고 나올 회복 물약 — [키, 회복량, 개수] (하루 한 번 편지는 오늘 아직 안 썼으면) */
function reflPotions(): [string, number, number][] {
  const out: [string, number, number][] = [];
  for (const [k, n] of Object.entries(state.bag ?? {})) {
    const it = itemByKey(k);
    if (!it || !(n > 0) || !it.heal || (it.use && it.use !== 'letter') || !worldOk(it)) continue;
    if (it.use === 'letter' && state.letterDay === dayKey()) continue;
    out.push([k, it.heal, it.one ? 1 : n]);
  }
  return out;
}
function reflEnd(win: boolean) {
  const L = t();
  if (!win) return;
  const h = hellState();
  // 80차: 노전 1,000닢 안팎 · 템브라 파편은 주지 않는다 · 물건은 그 층 괴물과 같은 확률 · 같은 목록에서
  const n = 800 + Math.floor(Math.random() * 401);
  h.notes += n;
  ecoLog('earn', 'drop', n, true);
  toast(L.reflReward.replace('{n}', n.toLocaleString()), 'good');
  const dc = dropCfg(h.floor, fieldHpMul(h.floor)); // 137차: 그 층 괴물 한 마리와 같은 확률 (체력 몫까지)
  if (Math.random() < dc.item) { let k = rollHellLoot(h.floor, Math.random, dc.items); if (k === 'tshard') k = rollHellLoot(h.floor, Math.random, dc.items); const it = itemByKey(k); if (it && k !== 'tshard') { addToBag(it); setTimeout(() => toast(L.reflRewardItem.replace('{item}', it.name[lang()]), 'good'), 1600); } }
  gainSoulExp(3);
  save(state); renderHud(); renderQuick();
}
/** 60차 떠도는 반딧불이: 중죄인 프로그램으로 등롱을 만들어 판다 — 무슨 죄였는지는 끝내 말하지 않는다 (악업이 팔십만을 넘었다) */
async function talkToFirefly() {
  if (busy) return;
  busy = true;
  shop.lock(true);
  const L = t(), h = hellState();
  const lamp = itemByKey('fflantern');
  dlg.open({ name: L.fireflyName, portrait: 'firefly' });
  await dlg.say(pick(L.fireflyGreet));
  let lore = 0, sin = 0;
  for (;;) {
    const c = await dlg.choose([L.fireflyBuy.replace('{p}', priceText(lamp.price, true)), L.fireflyAsk, L.fireflySinQ, L.fireflyBye]);
    if (c === 3 || c < 0) break;
    if (c === 1) { await dlg.say(L.fireflyProgram[lore++ % L.fireflyProgram.length]); continue; }
    if (c === 2) { await dlg.say(L.fireflyNoSin[sin++ % L.fireflyNoSin.length]); continue; }
    if ((state.bag?.fflantern ?? 0) > 0) { await dlg.say(L.fireflyOwned); continue; }
    await dlg.say(L.fireflyPitch);
    const ok = await dlg.choose([L.greteBuyYes.replace('{n}', priceText(lamp.price, true)), L.greteBuyNo]);
    if (ok !== 0) continue;
    if (h.notes < lamp.price) { await dlg.say(L.fireflyPoor); continue; }
    h.notes -= lamp.price;
    ecoLog('spend', 'shop', lamp.price, true);
    addToBag(lamp);
    world?.setLantern(true);
    save(state); renderHud(); renderQuick();
    await dlg.say(L.fireflySold);
  }
  await dlg.say(pick(L.fireflyFarewell));
  endTalk();
}
/** 60차 8층 사육사 루카: 길들이기 주문서 — 사람보다 짐승에게 다정하다 */
async function talkToLuka() {
  if (busy) return;
  busy = true;
  shop.lock(true);
  const L = t(), h = hellState();
  const sc = itemByKey('tamescroll');
  dlg.open({ name: L.lukaName, portrait: 'luka' });
  await dlg.say(pick(L.lukaGreet));
  let lore = 0, pitched = false;
  for (;;) {
    const c = await dlg.choose([L.lukaOne.replace('{p}', priceText(sc.price, true)), L.lukaFive.replace('{p}', priceText(sc.price * 5, true)), L.lukaHowQ, L.lukaAsk, L.lukaBye]);
    if (c === 4 || c < 0) break;
    if (c === 2) { for (const line of L.lukaHow) await dlg.say(line); continue; }
    if (c === 3) { await dlg.say(L.lukaStory[lore++ % L.lukaStory.length]); continue; }
    const n = c === 0 ? 1 : 5, cost = sc.price * n;
    if (!pitched) { pitched = true; await dlg.say(L.lukaPitch); }
    if (h.notes < cost) { await dlg.say(L.lukaPoor); continue; }
    h.notes -= cost;
    ecoLog('spend', 'shop', cost, true);
    for (let q = 0; q < n; q++) addToBag(sc);
    save(state); renderHud(); renderQuick();
    await dlg.say(L.lukaSold);
  }
  await dlg.say(pick(L.lukaFarewell));
  endTalk();
}
/**
 * 60차 길들이기 주문서를 읽는다: 노리는 괴물(없으면 곁의 괴물)에게 — 층주 · 필드 보스는 안 된다.
 * 그 층에서 약한 놈일수록 잘 듣고 오래 곁에 있는다 (강한 놈은 잘 실패하고 금방 떠난다). 많이 다쳤을수록 잘 듣는다
 */
async function useTameScroll() {
  const L = t();
  if (!inHell() || !world || world.zone.interior || world.isDead) { toast(L.tameNo); return; }
  if (hooks.petNow()) { toast(L.tameOne); return; } // 139차: 길들인 짐승은 하나만
  const tg = world.tameTarget();
  if (!tg) { toast(L.tameNoTarget); return; }
  if (tg.boss) { toast(L.tameBoss); return; }
  if (tg.far) { toast(L.tameFar); return; }
  if (!bagTake('tamescroll')) return;
  const f = hellState().floor;
  const hps = floorDef(f).monsters.map((k) => MONSTERS[k]?.hp ?? 0).filter((x) => x > 0);
  const lo = Math.min(...hps), hi = Math.max(...hps), base = MONSTERS[tg.key]?.hp ?? lo;
  const r = hi > lo ? Math.max(0, Math.min(1, (base - lo) / (hi - lo))) : base > hi ? 1 : 0.5; // 0 그 층에서 가장 약한 놈 ~ 1 가장 강한 놈
  const hurt = 1 - tg.hp / Math.max(1, tg.maxHp);
  const chance = Math.max(0.12, Math.min(0.9, 0.82 - r * 0.55 + hurt * 0.3));
  const ok = Math.random() < chance;
  if (world.tameApply(ok)) { // 139차: 시간 제한 없음 — 쓰러질 때까지 곁에 · 체력은 길들일 때 남은 만큼(회복 없음)
    state.pet = { key: tg.key, frac: Math.max(0.35, tg.hp / Math.max(1, tg.maxHp)) };
    toast(X139[lang()].tameOk.replace('{m}', tg.name), 'good');
  } else toast(L.tameFail.replace('{m}', tg.name));
  save(state); renderQuick();
}
/** 60차 9층 시간 우체부 템포: 하루 한 번, 다음 생의 나에게 노잣돈을 부친다 (환생하면 우체국에서 한꺼번에 찾는다 · 편지는 환생해도 남는다) */
const TEMPO_BAHT = 1000, TEMPO_NOTES = 1200;
/** 105차 6~13층 통행국 서기 — 이 층 이름난 이의 소문, 물으면 펜 끝으로 가리킨다 (길 안내 화살표) */
const SCRIBE_TARGET: Record<number, HellVendor> = { 6: 'reflection', 7: 'clavis', 8: 'luka', 9: 'tempo', 10: 'mollo', 11: 'nameless', 12: 'regal', 13: 'starcounter' };
function scribeTargetName(k: HellVendor) {
  const L = t();
  return k === 'reflection' ? L.reflName : k === 'clavis' ? L.clavisName : k === 'luka' ? L.lukaName : k === 'tempo' ? L.tempoName : k === 'mollo' ? L.molloName : k === 'nameless' ? L.namelessName : k === 'regal' ? L.regalName : L.starName;
}
async function talkToScribe() {
  if (busy || !world || !inHell()) return;
  busy = true;
  shop.lock(true);
  const L = t(), f = hellState().floor, w = world;
  dlg.open({ name: L.hvName.scribe[0] });
  await dlg.say(pick(L.scribeHello).replace('{f}', String(f)));
  const k = SCRIBE_TARGET[f], more = L.rumorMore[f];
  if (k && more && !dropped()) {
    const c = await dlg.choose([L.scribeAsk, L.scribeBye]);
    if (c === 0 && !dlg.cancelled) {
      await dlg.say(more);
      const v = w.zone.hell?.vendors.find((x) => x.kind === k);
      if (!v) await dlg.say(L.scribeGone);
      else {
        const c2 = await dlg.choose([L.scribeWhere, L.scribeOk]);
        if (c2 === 0 && !dlg.cancelled && world === w) {
          const me = w.playerTile(), far = Math.hypot(v.i - me.i, v.j - me.j) > 28;
          await dlg.say(L.scribePoint.replace('{far}', far ? L.scribeFar : L.scribeNear));
          if (world === w) w.guideAt(scribeTargetName(k), v.i, v.j);
        }
      }
    }
  }
  endTalk();
}
/** 105차: 위층에서 내려와 대기소에 닿으면 서기가 이 층 소문을 한 줄 흘린다 (대화창이 떠 있으면 닫힐 때까지 조금 기다린다) */
function scribeRumor(f: number, w: WorldScene, tries = 10) {
  const line = t().rumor[f];
  if (!line) return;
  setTimeout(() => {
    if (world !== w || !inHell() || hellState().floor !== f) return;
    if ((dlg.isOpen || busy) && tries > 0) { scribeRumor(f, w, tries - 1); return; }
    if (!w.scribeSay(line) && tries > 0) scribeRumor(f, w, tries - 1);
  }, tries === 10 ? 2000 : 900);
}
async function talkToTempo() {
  if (busy) return;
  busy = true;
  shop.lock(true);
  const L = t(), h = hellState();
  const tp = (state.tempo ??= { pending: 0, box: 0 });
  const amt = () => `${cashText(TEMPO_BAHT, false)} (${cashText(TEMPO_BAHT, true)})`;
  dlg.open({ name: L.tempoName, portrait: 'tempo' });
  await dlg.say(pick(L.tempoGreet));
  let lore = 0;
  for (;;) {
    const c = await dlg.choose([L.tempoSend.replace('{a}', amt()).replace('{p}', priceText(TEMPO_NOTES, true)), L.tempoAsk, L.tempoStoryQ, L.tempoBye]);
    if (c === 3 || c < 0) break;
    if (c === 1) { await dlg.say(L.tempoHow); if (tp.pending > 0) await dlg.say(L.tempoPending.replace('{a}', cashText(tp.pending, false))); continue; }
    if (c === 2) { await dlg.say(L.tempoStory[lore++ % L.tempoStory.length]); continue; }
    if (tp.day === today()) { await dlg.say(L.tempoDone); continue; }
    await dlg.say(L.tempoPitch);
    const ok = await dlg.choose([L.greteBuyYes.replace('{n}', priceText(TEMPO_NOTES, true)), L.greteBuyNo]);
    if (ok !== 0) continue;
    if (h.notes < TEMPO_NOTES) { await dlg.say(L.tempoPoor); continue; }
    h.notes -= TEMPO_NOTES;
    ecoLog('spend', 'service', TEMPO_NOTES, true);
    tp.pending += TEMPO_BAHT; tp.day = today();
    save(state); renderHud();
    await dlg.say(L.tempoSent.replace('{a}', cashText(tp.pending, false)));
  }
  await dlg.say(pick(L.tempoFarewell));
  endTalk();
}
// ───────────────────────── 60차 3단계 10~13층: 몰로 · 무명의 기록관 · 레갈 · 별을 세는 자 ─────────────────────────
/** 11층 무명의 기록관이 적는 한 줄 (생을 건너도 남는다): 싸우다 죽음 · 필드 보스 · 층주 */
function addRecord(k: 'd' | 'fb' | 'fl', w?: string) {
  const r = (state.records ??= { d: 0, fb: 0, fl: 0, claimed: 0, log: [] });
  r[k] += 1;
  r.log.unshift(w ? { k, at: Date.now(), w } : { k, at: Date.now() });
  if (r.log.length > 24) r.log.length = 24;
}
const RECORD_STEP = 12;
const recordTotal = () => { const r = state.records; return r ? r.d + r.fb + r.fl : 0; };
const recordClaimable = () => Math.max(0, Math.floor(recordTotal() / RECORD_STEP) - (state.records?.claimed ?? 0));
function recordLine(e: { k: 'd' | 'fb' | 'fl'; w?: string }) {
  const L = t();
  if (e.k === 'd') return L.recD.replace('{where}', e.w && e.w.startsWith('h') ? L.recHell.replace('{f}', e.w.slice(1)) : L.recReal);
  if (e.k === 'fb') return L.recFb.replace('{name}', (L.fbName as Record<string, string>)[e.w ?? ''] ?? '?');
  const f = Number(e.w) || 1;
  return L.recFl.replace('{f}', String(f)).replace('{name}', MONSTERS[floorDef(f).boss]?.name[lang()] ?? '?');
}

/** 10층 몰로: 쓸모없는 장비를 뜯어 미정제 에틸라 파우더로 (그램) — 88차: 상점 값 44,400닢쯤이면 100g 안팎, 더 나올지 덜 나올지는 주사위.
 *  새것보다 낡고 부서진 것을 좋아한다 (닳은 것 +10% · 부서진 것 +25%)
 *  105차: 에틸라를 입힌 장비는 거기 든 가루를 꽤 돌려준다 — 그 단계까지 평균으로 뿌린 횟수 × 60g (순수한 가루 한 번 = 미정제 100g의 6할).
 *  예전엔 단계마다 +10%뿐이라 +7 검이 160g, +3 방패가 16g — 상점에 파는 게 나았다. 이제 +7 맨얼굴 약 1kg · +3 방패 약 190g.
 *  돌려받는 몫이 넣은 것보다 늘 적어서(6할) 뿌리고 뜯기를 되풀이해 가루가 불어나지 않는다 */
const MOLLO_PER_G = 444, MOLLO_ETH_G = 60;
/** 105차: +n까지 평균으로 뿌린 순수한 가루 수 (무기 +7 15.5 · 방어구 +3 3 · +6 14.5) */
function enhSpent(n: number, weapon: boolean, acc = false) { let s = 0; for (let k = 1; k <= n; k++) s += 1 / enhOddsFor(k, weapon, acc); return s; }
function molloYield(it: ItemDef): [number, number] {
  const base = it.wreck ? itemByKey(it.key.slice(6)) : it;
  const p = base?.price ?? it.price;
  let mid = p / MOLLO_PER_G;
  if (!it.wreck && duraOf(it.key) < duraMax(it) * 0.5) mid *= 1.1; // 닳은 것일수록 좋아한다
  if (it.wreck) mid *= 1.25;
  mid += MOLLO_ETH_G * enhSpent(base?.enh ?? 0, (base ?? it).cat === 'weapon', ['ring', 'neck', 'ear'].includes((base ?? it).wear ?? '')); // 160차: 장신구는 강화가 어려운 만큼 값도
  return [Math.max(1, Math.floor(mid * 0.7)), Math.max(1, Math.ceil(mid * 1.3))];
}
/** 주사위 셋(3~18)을 굴려 lo~hi 사이 — 가운데가 잘 나온다 */
function molloRoll(lo: number, hi: number): { g: number; dice: number[] } {
  const dice = [0, 0, 0].map(() => 1 + Math.floor(Math.random() * 6));
  const q = (dice[0] + dice[1] + dice[2] - 3) / 15;
  return { g: Math.round(lo + (hi - lo) * q), dice };
}
function molloList() {
  return Object.keys(state.bag ?? {}).filter((k) => sellFree(k) > 0).map((k) => itemByKey(k)).filter((it) => it && isGearItem(it) && !isAmmo(it) && it.note !== 'fuel' && !it.heaven && !it.cross && !it.smug && it.store !== 'star'); // 100차: 밀수품은 고물로도 안 받는다 (되팔 값 규칙을 비켜 가지 않게)
}
function openMolloYard() {
  closeMenus();
  document.querySelector('.store-panel')?.remove();
  const L = t();
  const el = document.createElement('div');
  el.className = 'store-panel shop-menu mollo-panel';
  el.innerHTML = `<div class="menu-head"><b></b><button class="menu-close">✕</button></div><p class="store-line"></p><div class="menu-list"></div>`;
  el.querySelector('.menu-head b')!.textContent = L.molloYard;
  const line = el.querySelector('.store-line')!;
  line.textContent = pick(L.molloYardHello);
  (el.querySelector('.menu-close') as HTMLButtonElement).onclick = () => el.remove();
  const list = el.querySelector('.menu-list')!;
  const draw = () => {
    list.innerHTML = '';
    const pw = state.bag?.tpowder ?? 0;
    const have = document.createElement('p'); have.className = 'cage-note'; have.textContent = L.molloPowderHave.replace('{n}', String(pw));
    list.append(have);
    const items = molloList();
    if (!items.length) { const p = document.createElement('p'); p.className = 'bag-empty'; p.textContent = L.molloNothing; list.appendChild(p); return; }
    for (const it of items) {
      const [lo, hi] = molloYield(it);
      const row = itemRow(it, `${L.molloGets.replace('{a}', String(lo)).replace('{b}', String(hi))} · ×${sellFree(it.key)}`, async () => {
        if (sellFree(it.key) < 1) return;
        if (!(await confirmBox(withItem(L.molloAskBreak, it.name[lang()]), L.molloGo))) return;
        if (sellFree(it.key) < 1) return;
        const fresh = !it.wreck && duraOf(it.key) >= duraMax(it) && !(it.enh ?? 0);
        sellTake(it.key, 1);
        if ((state.bag?.[it.key] ?? 0) <= 0) { delete state.bag![it.key]; if (state.dura) delete state.dura[it.key]; }
        const { g: n, dice } = molloRoll(lo, hi);
        state.bag!.tpowder = (state.bag!.tpowder ?? 0) + n;
        const got = L.molloGot.replace('{item}', it.name[lang()]).replace('{n}', String(n)).replace('{d}', dice.join(' · '));
        line.textContent = `${pick(it.wreck ? L.molloWreckLine : fresh ? L.molloNewLine : L.molloOldLine)} ${got}`;
        line.classList.remove('flash'); void (line as HTMLElement).offsetWidth; line.classList.add('flash'); // 122차: 분해 결과가 눈에 띄게 — 몰로의 말 줄이 반짝이고
        toast(`⚒ ${got}`, 'good'); // 얻은 가루는 화면 위 알림으로도 (창 위쪽 줄만 바뀌어 아무 말이 없는 것 같았다)
        sfx.dice(); setTimeout(() => sfx.thud(sfx.spot(0, 0)), 450);
        save(state); renderQuick(); world?.setGear(gear());
        draw();
      });
      list.appendChild(row);
    }
  };
  draw();
  panelAt(el);
}
async function talkToMollo() {
  if (busy) return;
  busy = true;
  shop.lock(true);
  const L = t();
  dlg.open({ name: L.molloName, portrait: 'mollo' });
  await dlg.say(pick(L.molloGreet));
  let lore = 0;
  for (;;) {
    const c = await dlg.choose([L.molloBreak, L.molloHowQ, L.molloStoryQ, L.molloBye]);
    if (c === 3 || c < 0) break;
    if (c === 0) { await dlg.say(pick(L.molloPitch)); endTalk(); openMolloYard(); return; }
    if (c === 1) { for (const ln of L.molloHow) await dlg.say(ln); continue; }
    await dlg.say(L.molloStory[lore++ % L.molloStory.length]);
  }
  await dlg.say(pick(L.molloFarewell));
  endTalk();
}

/** 11층 무명의 기록관: 싸우다 죽은 일 · 필드 보스 · 층주를 쓰러뜨린 일을 적는다 — 열둘마다 무작위 보상 둘 */
const NAMELESS_GIFTS: [string, number][] = [['notes', 28], ['tshard', 20], ['tpowder', 18], ['tamescroll', 8], ['lockbox', 8], ['inkbread', 8], ['hbandage', 6], ['tembra', 2]];
async function talkToNameless() {
  if (busy) return;
  busy = true;
  shop.lock(true);
  const L = t(), h = hellState();
  dlg.open({ name: L.namelessName, portrait: 'nameless' });
  await dlg.say(pick(L.namelessGreet));
  let lore = 0;
  for (;;) {
    const can = recordClaimable();
    const c = await dlg.choose([L.namelessRead, can ? `${L.namelessClaim} (${can})` : L.namelessClaim, L.namelessAskQ, L.namelessBye]);
    if (c === 3 || c < 0) break;
    if (c === 2) { await dlg.say(L.namelessLore[lore++ % L.namelessLore.length]); continue; }
    const r = state.records ?? { d: 0, fb: 0, fl: 0, claimed: 0, log: [] };
    const left = RECORD_STEP - (recordTotal() % RECORD_STEP);
    if (c === 0) {
      if (!recordTotal()) { await dlg.say(L.namelessEmpty); continue; }
      await dlg.say(L.namelessCount.replace('{d}', String(r.d)).replace('{fb}', String(r.fb)).replace('{fl}', String(r.fl)).replace('{n}', String(recordTotal())));
      if (r.log.length) await dlg.say(L.namelessLast.replace('{lines}', r.log.slice(0, 3).map(recordLine).join(' / ')));
      await dlg.say(can ? L.namelessReady.replace('{n}', String(can)) : L.namelessNext.replace('{n}', String(left)));
      continue;
    }
    if (!can) { await dlg.say(L.namelessNone.replace('{n}', String(left))); continue; }
    (state.records ??= r).claimed += 1;
    const got: string[] = [];
    for (let k = 0; k < 2; k++) {
      let w = NAMELESS_GIFTS.reduce((a, [, x]) => a + x, 0) * Math.random(), g = NAMELESS_GIFTS[0][0];
      for (const [kk, x] of NAMELESS_GIFTS) { if ((w -= x) <= 0) { g = kk; break; } }
      if (g === 'notes') { const n = 3000 + Math.floor(Math.random() * 6000); h.notes += n; ecoLog('earn', 'drop', n, true); got.push(priceText(n, true)); continue; }
      const it = itemByKey(g), n = g === 'tpowder' ? 20 : 1; // 88차: 가루는 그램 (20g)
      for (let q = 0; q < n; q++) addToBag(it);
      got.push(n > 1 ? `${it.name[lang()]} ${qtyTag(it, n)}` : it.name[lang()]);
    }
    save(state); renderHud(); renderQuick();
    sfx.chime();
    await dlg.say(L.namelessGive.replace('{a}', got.join(' · ')));
  }
  await dlg.say(pick(L.namelessFarewell));
  endTalk();
}

// ── 12층 레갈: 지옥 길드를 세우고 문장을 새긴다 (가입 · 관리 · 순위는 어느 층에서나) ──
const GUILD_COST = 50_000, EMBLEM_COST = 10_000, GUILD_MAX = 12; // 60차 3단계 후속: 12명 (나중에 공대로 쓴다)
const EMB_COLS = ['#8a1a1a', '#141016', '#e8e0cc', '#c9a23e', '#6a6460', '#4a2a6a', '#3a6a2a', '#1e2a5a', '#a84a1a', '#a82a5a'];
const EMB_SHAPES = 6, EMB_CHARGES = 12;
const randEmblem = (): net.Emblem => { const f = Math.floor(Math.random() * EMB_COLS.length); let k = Math.floor(Math.random() * EMB_COLS.length); if (k === f) k = (k + 3) % EMB_COLS.length; return { s: Math.floor(Math.random() * EMB_SHAPES), f, c: Math.floor(Math.random() * EMB_CHARGES), k }; };
function embShapePath(g: CanvasRenderingContext2D, s: number) {
  g.beginPath();
  if (s === 0) { g.moveTo(4, 3); g.lineTo(28, 3); g.lineTo(28, 15); g.quadraticCurveTo(28, 25, 16, 30); g.quadraticCurveTo(4, 25, 4, 15); g.closePath(); }
  else if (s === 1) { g.moveTo(5, 3); g.lineTo(27, 3); g.lineTo(27, 18); g.arc(16, 18, 11, 0, Math.PI); g.closePath(); }
  else if (s === 2) { g.moveTo(16, 2); g.quadraticCurveTo(28, 4, 27, 12); g.lineTo(16, 31); g.lineTo(5, 12); g.quadraticCurveTo(4, 4, 16, 2); g.closePath(); }
  else if (s === 3) { g.moveTo(6, 2); g.lineTo(26, 2); g.lineTo(26, 30); g.lineTo(16, 24); g.lineTo(6, 30); g.closePath(); }
  else if (s === 4) { g.moveTo(16, 1.5); g.lineTo(29, 16); g.lineTo(16, 30.5); g.lineTo(3, 16); g.closePath(); }
  else g.arc(16, 16, 14, 0, Math.PI * 2);
}
function embCharge(g: CanvasRenderingContext2D, c: number, col: string) {
  g.fillStyle = col; g.strokeStyle = col;
  const P = (pts: number[][]) => { g.beginPath(); pts.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
  const E = (x: number, y: number, rx: number, ry: number) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); };
  const cut = (f: () => void) => { g.globalCompositeOperation = 'destination-out'; f(); g.globalCompositeOperation = 'source-over'; };
  switch (c) {
    case 0: E(16, 13, 6.4, 6); g.fillRect(12.4, 16, 7.2, 5); cut(() => { E(13.6, 13, 1.8, 2); E(18.4, 13, 1.8, 2); P([[16, 15.4], [17, 17.4], [15, 17.4]]); for (const x of [13.8, 16, 18.2]) g.fillRect(x - 0.4, 19, 0.8, 2.2); }); break; // 해골
    case 1: g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(13, 21); g.quadraticCurveTo(6, 16, 8, 6); g.stroke(); g.beginPath(); g.moveTo(19, 21); g.quadraticCurveTo(26, 16, 24, 6); g.stroke(); E(16, 21, 4.4, 3); break; // 두 뿔
    case 2: P([[8, 21], [8, 10], [12, 15], [16, 8], [20, 15], [24, 10], [24, 21]]); g.fillRect(8, 21, 16, 3); cut(() => { E(12, 22.5, 1, 1); E(16, 22.5, 1, 1); E(20, 22.5, 1, 1); }); break; // 왕관
    case 3: P([[16, 4], [17.6, 7.5], [17.6, 19], [14.4, 19], [14.4, 7.5]]); g.fillRect(10.5, 19, 11, 2.2); g.fillRect(15, 21, 2, 4.4); E(16, 26.4, 1.9, 1.9); break; // 칼
    case 4: g.beginPath(); g.moveTo(16, 4); g.bezierCurveTo(23, 11, 25, 17, 21, 23); g.quadraticCurveTo(16, 28, 11, 23); g.bezierCurveTo(7, 18, 10, 13, 13, 11); g.quadraticCurveTo(13, 15, 15, 16); g.quadraticCurveTo(13, 9, 16, 4); g.fill(); cut(() => { g.beginPath(); g.moveTo(16, 14); g.quadraticCurveTo(20, 19, 17.5, 23); g.quadraticCurveTo(14, 24, 14, 20.5); g.quadraticCurveTo(15, 18, 16, 14); g.fill(); }); break; // 불꽃
    case 5: g.beginPath(); g.moveTo(5, 16); g.quadraticCurveTo(16, 6, 27, 16); g.quadraticCurveTo(16, 26, 5, 16); g.fill(); cut(() => E(16, 16, 4.4, 4.4)); E(16, 16, 2.4, 3.8); cut(() => E(16, 16, 0.7, 2.6)); break; // 눈
    case 6: E(16, 16, 10, 10); cut(() => E(20.5, 13.5, 8.6, 8.6)); break; // 그믐달
    case 7: { const pts: number[][] = []; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, r = k % 2 ? 4 : 10.5; pts.push([16 + Math.cos(a) * r, 16.5 + Math.sin(a) * r]); } P(pts); break; } // 별
    case 8: E(16, 8.5, 4.6, 4.6); cut(() => E(16, 8.5, 2.2, 2.2)); g.fillRect(14.8, 12.5, 2.4, 15); g.fillRect(17, 21, 4, 2.2); g.fillRect(17, 25, 3, 2.2); break; // 열쇠
    case 9: g.fillRect(10, 11, 12, 15); for (const x of [10, 14.6, 19.2]) g.fillRect(x, 7, 2.8, 4); g.fillRect(8.6, 25, 14.8, 2.6); cut(() => { g.beginPath(); g.moveTo(14, 26); g.lineTo(14, 20.5); g.arc(16, 20.5, 2, Math.PI, 0); g.lineTo(18, 26); g.fill(); g.fillRect(15.2, 14, 1.6, 2.6); }); break; // 탑
    case 10: for (let k = 0; k < 5; k++) { g.save(); g.translate(9 + k * 1.2, 22 - k * 0.4); g.rotate(-0.25 - k * 0.32); g.beginPath(); g.ellipse(0, -6.5 - k * 0.6, 2.4, 7.5 + k * 0.6, 0, 0, Math.PI * 2); g.fill(); g.restore(); } E(10, 22, 3.4, 3.4); break; // 날개
    default: P([[9, 7], [23, 7], [21, 14], [17.4, 17], [17.4, 22], [21, 25], [21, 27], [11, 27], [11, 25], [14.6, 22], [14.6, 17], [11, 14]]); cut(() => P([[11.4, 9], [20.6, 9], [19.6, 12], [12.4, 12]])); break; // 잔
  }
}
/** 길드 문장 (방패 모양 · 바탕색 · 그림 · 그림색) — 가장자리 빛과 그림자로 도드라지게 */
function drawEmblem(e: net.Emblem | null | undefined, px: number) {
  const c = document.createElement('canvas');
  const r = Math.min(3, Math.max(1, Math.round(window.devicePixelRatio || 1)));
  c.width = c.height = px * r; c.style.width = c.style.height = `${px}px`; c.className = 'emblem';
  const g = c.getContext('2d'); if (!g) return c;
  g.scale((px * r) / 32, (px * r) / 32);
  const em = e ?? { s: 0, f: 1, c: 0, k: 3 };
  const fc = EMB_COLS[em.f] ?? EMB_COLS[0], kc = EMB_COLS[em.k] ?? EMB_COLS[3];
  // 그림자
  g.save(); g.translate(0.9, 1.2); embShapePath(g, em.s); g.fillStyle = 'rgba(0,0,0,0.45)'; g.fill(); g.restore();
  g.save(); embShapePath(g, em.s); g.clip();
  g.fillStyle = fc; g.fillRect(0, 0, 32, 32);
  const sh = g.createLinearGradient(0, 0, 32, 32); sh.addColorStop(0, 'rgba(255,255,255,0.32)'); sh.addColorStop(0.45, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(0,0,0,0.42)');
  g.fillStyle = sh; g.fillRect(0, 0, 32, 32);
  // 그림: 따로 그려 그림자 → 본색 → 위쪽 빛
  const off = document.createElement('canvas'); off.width = off.height = 32 * 4;
  const og = off.getContext('2d')!; og.scale(4, 4);
  const one = (col: string) => { og.clearRect(0, 0, 32, 32); embCharge(og, em.c, col); return off; };
  g.globalAlpha = 0.55; g.drawImage(one('#000000'), 0.9, 1.1, 32, 32); g.globalAlpha = 1;
  g.drawImage(one(kc), 0, 0, 32, 32);
  og.globalCompositeOperation = 'source-atop'; const hl = og.createLinearGradient(0, 4, 0, 28); hl.addColorStop(0, 'rgba(255,255,255,0.45)'); hl.addColorStop(0.5, 'rgba(255,255,255,0)'); hl.addColorStop(1, 'rgba(0,0,0,0.35)'); og.fillStyle = hl; og.fillRect(0, 0, 32, 32); og.globalCompositeOperation = 'source-over';
  g.drawImage(off, 0, 0, 32, 32);
  g.restore();
  embShapePath(g, em.s); g.lineWidth = 1.6; g.strokeStyle = '#1a120c'; g.stroke();
  g.save(); embShapePath(g, em.s); g.clip(); embShapePath(g, em.s); g.lineWidth = 1.4; g.strokeStyle = 'rgba(232,200,120,0.55)'; g.stroke(); g.restore();
  return c;
}
function guildErrText(r: string) { const L = t(); if (r === 'money') return L.regalPoor; return (L.guildErr as Record<string, string>)[r] ?? L.guildErr.bad; } // 78차: 서버가 저장본의 노전이 모자라다 하면
/** 레갈의 문장 새기기 창 (create = 길드를 세우며 · 아니면 문장만 바꾼다) */
function openEmblemEditor(o: { create: boolean; emblem: net.Emblem; name?: string }) {
  document.querySelector('.emb-overlay')?.remove();
  const L = t();
  const e: net.Emblem = { ...o.emblem };
  const wrap = document.createElement('div'); wrap.className = 'qty-overlay emb-overlay';
  const box = document.createElement('div'); box.className = 'shop-menu qty-panel emb-panel';
  box.innerHTML = `<div class="menu-head"><b></b><button class="menu-close">✕</button></div><div class="emb-body"><div class="emb-prev"></div><div class="emb-picks"></div></div><input class="emb-name" maxlength="16" autocomplete="off"><p class="emb-cost"></p><p class="emb-err"></p><div class="confirm-row"><button class="emb-rand"></button><button class="q-go emb-go"></button></div>`;
  const q = <T extends Element>(s: string) => box.querySelector(s) as T;
  q<HTMLElement>('.menu-head b').textContent = o.create ? L.embTitleNew : L.embTitleEdit.replace('{g}', o.name ?? '');
  const nameIn = q<HTMLInputElement>('.emb-name'), err = q<HTMLElement>('.emb-err'), go = q<HTMLButtonElement>('.emb-go');
  nameIn.placeholder = L.guildNamePh; nameIn.hidden = !o.create;
  const cost = o.create ? GUILD_COST : EMBLEM_COST;
  q<HTMLElement>('.emb-cost').textContent = L.embCost.replace('{p}', priceText(cost, true)).replace('{have}', priceText(Math.floor(hellState().notes), true));
  go.textContent = o.create ? L.embCreateGo : L.embSaveGo;
  q<HTMLButtonElement>('.emb-rand').textContent = L.embRand;
  const close = () => wrap.remove();
  q<HTMLButtonElement>('.menu-close').onclick = close;
  wrap.onclick = (ev) => { if (ev.target === wrap) close(); };
  const rows: [keyof net.Emblem, number, string, (n: number) => string | null][] = [
    ['s', EMB_SHAPES, L.embShape, (n) => L.embShapes[n] ?? ''],
    ['f', EMB_COLS.length, L.embField, () => null],
    ['c', EMB_CHARGES, L.embCharge, (n) => L.embCharges[n] ?? ''],
    ['k', EMB_COLS.length, L.embChargeCol, () => null],
  ];
  const draw = () => {
    const pv = q<HTMLElement>('.emb-prev'); pv.innerHTML = ''; pv.appendChild(drawEmblem(e, 96));
    const pk = q<HTMLElement>('.emb-picks'); pk.innerHTML = '';
    for (const [key, n, label, name] of rows) {
      const row = document.createElement('div'); row.className = 'emb-row';
      const lb = document.createElement('span'); lb.className = 'emb-lbl'; lb.textContent = label;
      const prev = document.createElement('button'); prev.textContent = '‹'; prev.onclick = () => { e[key] = (e[key] + n - 1) % n; draw(); };
      const val = document.createElement('span'); val.className = 'emb-val';
      const nm = name(e[key]);
      if (nm === null) { const sw = document.createElement('i'); sw.className = 'emb-sw'; sw.style.background = EMB_COLS[e[key]]; val.append(sw, document.createTextNode(L.embColors[e[key]] ?? '')); } else val.textContent = nm;
      const next = document.createElement('button'); next.textContent = '›'; next.onclick = () => { e[key] = (e[key] + 1) % n; draw(); };
      row.append(lb, prev, val, next); pk.appendChild(row);
    }
  };
  q<HTMLButtonElement>('.emb-rand').onclick = () => { Object.assign(e, randEmblem()); draw(); };
  go.onclick = async () => {
    err.textContent = '';
    const h = hellState();
    if (h.notes < cost) { err.textContent = L.regalPoor; return; }
    const nm = nameIn.value.trim();
    if (o.create && (nm.length < 2 || nm.length > 16)) { err.textContent = L.guildErr.name; return; }
    go.disabled = true;
    save(state); await net.pushSave(state, true); // 78차: 서버가 저장본에서 값을 빼므로 지금 노전을 먼저 올린다
    const r = o.create ? await net.guildCreate(nm, e) : await net.guildEmblem(e);
    go.disabled = false;
    if (r !== 'ok') { err.textContent = guildErrText(r); return; }
    if (net.guildPaid !== undefined) h.notes = net.guildPaid; else h.notes -= cost; // 78차 서버 검증 (옛 서버면 기기에서)
    void net.pushSave(state, true);
    ecoLog('spend', 'service', cost, true);
    save(state); renderHud();
    close();
    sfx.chime();
    toast(o.create ? L.guildMade.replace('{g}', nm) : L.embSaved, 'good');
    void openGuild('mine');
  };
  draw();
  wrap.appendChild(box);
  document.body.appendChild(wrap);
  if (o.create) setTimeout(() => nameIn.focus(), 60);
}
async function talkToRegal() {
  if (busy) return;
  busy = true;
  shop.lock(true);
  const L = t(), h = hellState();
  dlg.open({ name: L.regalName, portrait: 'regal' });
  await dlg.say(pick(L.regalGreet));
  let lore = 0;
  for (;;) {
    // 61차 후속: 길드 순위는 없앴다 — 세우기 · 문장 · 내 길드 · 이야기
    const c = await dlg.choose([L.regalFound.replace('{p}', priceText(GUILD_COST, true)), L.regalEmblem.replace('{p}', priceText(EMBLEM_COST, true)), L.regalMine, L.regalStoryQ, L.regalBye]);
    if (c === 4 || c < 0) break;
    if (c === 3) { await dlg.say(L.regalStory[lore++ % L.regalStory.length]); continue; }
    if (!net.account()) { await dlg.say(L.regalNoLogin); continue; }
    if (c === 2) { await dlg.say(L.regalMineLine); endTalk(); void openGuild('mine'); return; }
    const mine = await net.guildMine(); myGid = mine?.guild?.id ?? undefined;
    if (!mine) { await dlg.say(L.guildErr.net); continue; }
    if (c === 0) {
      if (mine.guild) { await dlg.say(L.regalHasGuild.replace('{g}', mine.guild.name)); continue; }
      await dlg.say(L.regalFoundPitch);
      if (h.notes < GUILD_COST) { await dlg.say(L.regalPoor); continue; }
      endTalk();
      openEmblemEditor({ create: true, emblem: randEmblem() });
      return;
    }
    if (!mine.guild) { await dlg.say(L.regalNoGuild); continue; }
    if (mine.role !== 'leader') { await dlg.say(L.regalNotLeader); continue; }
    await dlg.say(L.regalEmblemPitch);
    if (h.notes < EMBLEM_COST) { await dlg.say(L.regalPoor); continue; }
    endTalk();
    openEmblemEditor({ create: false, emblem: mine.guild.emblem, name: mine.guild.name });
    return;
  }
  await dlg.say(pick(L.regalFarewell));
  endTalk();
}
/**
 * 61차 후속: 길드원 접속 여부 (서버에 접속 기록이 없어서 지금은 흉내 — 나는 늘 접속 중, 남은 15분마다 바뀌는 이름별 주사위:
 * 저녁 · 밤엔 더 많이, 새벽엔 적게, 길드장은 조금 더 자주). 서버 접속 기록이 생기면 이 함수만 바꾼다
 */
let guildClock = 0; // 78차: 서버 시각 − 내 시각 (접속 기록을 서버 시계로 잰다)
function guildOnline(x: { username: string; role: net.GuildRole; me: boolean; seen?: number | null; where?: string }): { on: boolean; ago: number; where: string } {
  if (x.me) return { on: true, ago: 0, where: '' };
  // 78차: 서버 접속 기록이 오면 그것으로 — 3분 안이면 접속 중 (1분마다 기록한다)
  if (x.seen !== undefined) {
    if (!x.seen) return { on: false, ago: 99999, where: '' };
    const ago = Math.max(0, Math.round((Date.now() + guildClock - x.seen) / 60_000));
    return { on: ago < 3, ago, where: ago < 3 ? x.where ?? '' : '' };
  }
  const slot = Math.floor(Date.now() / (15 * 60_000));
  let h = 2166136261; for (const ch of x.username + ':' + slot) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  const hr = new Date().getHours(), base = hr >= 18 || hr < 1 ? 0.55 : hr >= 9 && hr < 18 ? 0.32 : 0.12;
  const on = (h % 1000) / 1000 < base + (x.role === 'leader' ? 0.15 : x.role === 'officer' ? 0.08 : 0);
  const L = t();
  const places = [...L.guildWhere];
  return { on, ago: on ? 0 : 6 + ((h >>> 10) % 600) * (1 + ((h >>> 20) % 3)), where: on ? places[(h >>> 8) % places.length] : '' };
}
function guildAgo(min: number) { const L = t(); return min < 60 ? L.guildAgoM.replace('{n}', String(min)) : min < 1440 ? L.guildAgoH.replace('{n}', String(Math.floor(min / 60))) : L.guildAgoD.replace('{n}', String(Math.floor(min / 1440))); }
/** 길드 창: 내 길드(구성원 · 신청 · 공지) · 길드 찾기(가입 신청) — 어디서나 연다 */
let guildTab: 'mine' | 'rank' = 'mine';
let guildDraw = 0;
async function openGuild(tab: 'mine' | 'rank' = guildTab) {
  guildTab = tab;
  closeMenus();
  document.querySelector('.store-panel')?.remove();
  const L = t();
  const el = document.createElement('div');
  el.className = 'store-panel shop-menu guild-panel';
  el.innerHTML = `<div class="menu-head"><b></b><button class="menu-close">✕</button></div><div class="menu-tabs store-tabs"></div><div class="menu-list"></div>`;
  el.querySelector('.menu-head b')!.textContent = L.guildTitle;
  (el.querySelector('.menu-close') as HTMLButtonElement).onclick = () => el.remove();
  const list = el.querySelector('.menu-list') as HTMLElement;
  const tabs = el.querySelector('.store-tabs')!;
  const bMine = document.createElement('button'), bRank = document.createElement('button');
  bMine.textContent = L.guildTabMine; bRank.textContent = L.guildTabRank;
  bMine.onclick = () => { guildTab = 'mine'; void draw(); }; bRank.onclick = () => { guildTab = 'rank'; void draw(); };
  tabs.append(bMine, bRank);
  let query = '';
  const note = (txt: string, cls = 'cage-note') => { const p = document.createElement('p'); p.className = cls; p.textContent = txt; list.appendChild(p); return p; };
  const act = async (f: () => Promise<string>, done?: string) => { const r = await f(); if (r === 'ok') { if (done) toast(done, 'good'); } else toast(guildErrText(r)); void draw(); };
  const draw = async () => {
    const my = ++guildDraw;
    bMine.classList.toggle('on', guildTab === 'mine'); bRank.classList.toggle('on', guildTab === 'rank');
    list.innerHTML = '';
    if (!net.account()) { note(L.guildLogin, 'bag-empty'); return; }
    note(L.guildLoading, 'bag-empty');
    if (guildTab === 'mine') {
      const m = await net.guildMine(); myGid = m?.guild?.id ?? undefined;
      if (m?.now) guildClock = m.now - Date.now();
      if (my !== guildDraw) return;
      list.innerHTML = '';
      if (!m) { note(L.guildErr.net, 'bag-empty'); return; }
      if (!m.guild) {
        note(L.guildNone, 'bag-empty');
        if (m.applied?.length) note(L.guildAppliedN.replace('{n}', String(m.applied.length)));
        return; // 61차 후속: '길드 찾기'는 위 탭 하나로 (같은 단추를 두 번 두지 않는다)
      }
      const g = m.guild, role = m.role ?? 'member', boss = role !== 'member', members = m.members ?? [];
      const card = document.createElement('div'); card.className = 'guild-card';
      const info = document.createElement('div'); info.className = 'gc-info';
      const nm = document.createElement('b'); nm.textContent = g.name;
      const onl = members.filter((x) => guildOnline(x).on).length;
      const sub = document.createElement('span'); sub.textContent = `${L.guildRole[role]} · ${L.guildMembers.replace('{n}', String(members.length)).replace('{m}', String(GUILD_MAX))} · ${L.guildOnlineN.replace('{n}', String(onl))}`;
      info.append(nm, sub);
      card.append(drawEmblem(g.emblem, 64), info);
      list.appendChild(card);
      const nt = note(g.notice || L.guildNoNotice, 'guild-notice');
      if (boss) {
        const eb = document.createElement('button'); eb.className = 'g-mini'; eb.textContent = L.guildNoticeEdit;
        eb.onclick = () => {
          const ta = document.createElement('textarea'); ta.className = 'guild-notice-in'; ta.maxLength = 140; ta.rows = 2; ta.value = g.notice; ta.placeholder = L.guildNoticePh;
          const sv = document.createElement('button'); sv.className = 'g-mini primary'; sv.textContent = L.guildNoticeSave;
          sv.onclick = () => act(() => net.guildNotice(ta.value), L.guildDone);
          nt.replaceWith(ta); eb.replaceWith(sv); ta.focus();
        };
        list.appendChild(eb);
      }
      const reqs = m.requests ?? [];
      if (boss && reqs.length) {
        note(L.guildReqs.replace('{n}', String(reqs.length)), 'guild-sec');
        for (const r of reqs) {
          const row = document.createElement('div'); row.className = 'guild-row';
          const tx = document.createElement('span'); tx.className = 'gr-name'; tx.textContent = `${r.name} · ${L.rank} ${r.rank}`;
          const ok = document.createElement('button'); ok.className = 'g-mini primary'; ok.textContent = L.guildAccept; ok.onclick = () => act(() => net.guildDecide(r.username, true), L.guildDone);
          const no = document.createElement('button'); no.className = 'g-mini'; no.textContent = L.guildReject; no.onclick = () => act(() => net.guildDecide(r.username, false));
          row.append(tx, ok, no); list.appendChild(row);
        }
      }
      note(L.guildMemberList, 'guild-sec');
      // 61차 후속: 길드원 접속 여부 — 접속 중인 사람이 위로 (초록 점 · 아니면 마지막 접속)
      const ordered = members.map((x) => ({ x, o: guildOnline(x) })).sort((a, b) => Number(b.o.on) - Number(a.o.on) || (a.x.role === 'leader' ? -1 : b.x.role === 'leader' ? 1 : 0) || a.o.ago - b.o.ago);
      for (const { x, o } of ordered) {
        const row = document.createElement('div'); row.className = 'guild-row' + (x.me ? ' me' : '') + (o.on ? ' on' : ' off');
        const dot = document.createElement('i'); dot.className = 'gr-dot' + (o.on ? ' on' : ''); dot.title = o.on ? L.guildOnline : L.guildOffline;
        const tx = document.createElement('span'); tx.className = 'gr-name';
        const tb = document.createElement('b'); tb.textContent = x.name;
        const ts = document.createElement('small'); ts.textContent = `${L.rank} ${x.rank} · ${o.on ? (o.where ? L.guildOnlineAt.replace('{w}', o.where) : L.guildOnline) : guildAgo(o.ago)}`;
        tx.append(tb, ts);
        const tag = document.createElement('em'); tag.className = `gr-role r-${x.role}`; tag.textContent = L.guildRole[x.role];
        row.append(dot, tx, tag);
        if (!x.me && role === 'leader') {
          const up = document.createElement('button'); up.className = 'g-mini'; up.textContent = x.role === 'officer' ? L.guildMakeMember : L.guildMakeOfficer;
          up.onclick = () => act(() => net.guildRole(x.username, x.role === 'officer' ? 'member' : 'officer'), L.guildDone);
          const hand = document.createElement('button'); hand.className = 'g-mini'; hand.textContent = L.guildHandOver;
          hand.onclick = async () => { if (await confirmBox(L.guildHandAsk.replace('{name}', x.name), L.guildHandOver)) void act(() => net.guildRole(x.username, 'leader'), L.guildDone); };
          row.append(up, hand);
        }
        if (!x.me && (role === 'leader' || (role === 'officer' && x.role === 'member'))) {
          const kick = document.createElement('button'); kick.className = 'g-mini danger'; kick.textContent = L.guildKick;
          kick.onclick = async () => { if (await confirmBox(L.guildKickAsk.replace('{name}', x.name), L.guildKick)) void act(() => net.guildKick(x.username), L.guildDone); };
          row.appendChild(kick);
        }
        list.appendChild(row);
      }
      const lv = document.createElement('button'); lv.className = 'guild-leave'; lv.textContent = L.guildLeave;
      lv.onclick = async () => { if (await confirmBox(role === 'leader' && members.length > 1 ? L.guildLeaveLeader : role === 'leader' ? L.guildLeaveLast : L.guildLeaveAsk, L.guildLeave)) void act(() => net.guildLeave(), L.guildLeft); };
      list.appendChild(lv);
      return;
    }
    const [rows, m] = await Promise.all([net.guildList(query), net.guildMine()]); myGid = m?.guild?.id ?? undefined;
    if (my !== guildDraw) return;
    list.innerHTML = '';
    const sr = document.createElement('div'); sr.className = 'guild-search';
    const si = document.createElement('input'); si.placeholder = L.guildSearchPh; si.value = query; si.maxLength = 16; si.enterKeyHint = 'search'; // 132차: 글자판 Enter 자리에 '검색'
    const sb = document.createElement('button'); sb.textContent = L.guildSearch;
    const go = () => { query = si.value.trim(); void draw(); };
    sb.onclick = go; si.onkeydown = (ev) => { if (ev.key === 'Enter') go(); };
    sr.append(si, sb); list.appendChild(sr);
    if (!rows) { note(L.guildErr.net, 'bag-empty'); return; }
    if (!rows.length) { note(query ? L.guildNoHit : L.guildEmpty, 'bag-empty'); return; }
    const inGuild = !!m?.guild, applied = new Set(m?.applied ?? []);
    rows.forEach((r, k) => {
      const row = document.createElement('div'); row.className = 'guild-row rank' + (m?.guild?.id === r.id ? ' me' : '');
      void k; // 61차 후속: 순위(번호 · 전투력)는 보이지 않는다 — 찾아서 가입하는 목록
      const tx = document.createElement('span'); tx.className = 'gr-name';
      const b = document.createElement('b'); b.textContent = r.name;
      const s = document.createElement('small'); s.textContent = `${L.guildMembers.replace('{n}', String(r.members)).replace('{m}', String(GUILD_MAX))} · ${L.guildLeaderOf.replace('{name}', r.leader ?? '')}`;
      tx.append(b, s);
      row.append(drawEmblem(r.emblem, 32), tx);
      if (m?.guild?.id === r.id) { const tg = document.createElement('em'); tg.className = 'gr-role r-leader'; tg.textContent = L.guildIn; row.appendChild(tg); }
      else if (!inGuild) {
        const ap = applied.has(r.id), full = r.members >= GUILD_MAX;
        const bt = document.createElement('button'); bt.className = 'g-mini' + (ap ? '' : ' primary'); bt.textContent = ap ? L.guildCancel : full ? L.guildFull : L.guildApply; bt.disabled = !ap && full;
        bt.onclick = () => act(() => (ap ? net.guildCancel(r.id) : net.guildApply(r.id)), ap ? undefined : L.guildApplied);
        row.appendChild(bt);
      }
      list.appendChild(row);
    });
  };
  panelAt(el);
  await draw();
}

/** 13층 별을 세는 자: 돈은 받지 않는다 — 필드 보스의 귀한 전리품을 건네면 칭호를 · 칭호가 쌓이면 장식을 준다 */
const STAR_TROPHY: Record<string, string> = { ashhide: 'rokk', gulonstone: 'gulon', redseal: 'merk', heartstone: 'ferron', manettethread: 'manette', twinshard: 'irene', sunkgreaves: 'varg', blackantler: 'ornel', stilledhand: 'temrok', rotcore: 'molden', blankcloak: 'nomel', crownlessshield: 'argon', abysscore: 'nullmaw' };
const STAR_GIFTS: [string, number][] = [['starmote', 4], ['starcloak', 8], ['starveil', 12]];
async function talkToStarCounter() {
  if (busy) return;
  busy = true;
  shop.lock(true);
  const L = t();
  const first = !state.titles;
  const titles = (state.titles ??= []);
  if (first) save(state);
  dlg.open({ name: L.starName, portrait: 'starcounter' });
  await dlg.say(first ? L.starFirst : pick(L.starGreet));
  let lore = 0;
  for (;;) {
    const c = await dlg.choose([L.starGiveQ, L.starGiftQ, L.starTitlesQ, L.starStoryQ, L.starBye]);
    if (c === 4 || c < 0) break;
    if (c === 3) { await dlg.say(L.starLore[lore++ % L.starLore.length]); continue; }
    if (c === 2) {
      if (!titles.length) { await dlg.say(L.starTitlesNone); continue; }
      await dlg.say(L.starTitlesHave.replace('{n}', String(titles.length)).replace('{list}', titles.map((k) => (L.starTitles as Record<string, string>)[k] ?? k).join(' · ')));
      await dlg.say(L.starTitlesHow);
      continue;
    }
    if (c === 1) {
      const got = (state.starGot ??= []);
      const next = STAR_GIFTS.find(([k]) => !got.includes(k));
      if (!next) { await dlg.say(L.starGiftAll); continue; }
      if (titles.length < next[1]) { await dlg.say(L.starGiftWait.replace('{n}', String(next[1] - titles.length))); continue; }
      const it = itemByKey(next[0]);
      addToBag(it); got.push(next[0]);
      save(state); renderQuick(); sfx.chime();
      await dlg.say(L.starGiftGive.replace('{item}', it.name[lang()]));
      continue;
    }
    const have = Object.keys(STAR_TROPHY).filter((k) => sellFree(k) > 0);
    if (!have.length) { await dlg.say(L.starNoTrophy); continue; }
    await dlg.say(L.starWhich);
    const k2 = await dlg.choose([...have.map((k) => itemByKey(k).name[lang()] + (titles.includes(STAR_TROPHY[k]) ? ` · ${L.starCounted}` : '')), L.starBack]);
    if (k2 < 0 || k2 >= have.length) continue;
    const key = have[k2], fb = STAR_TROPHY[key];
    const boss = (L.fbName as Record<string, string>)[fb] ?? fb;
    if (titles.includes(fb)) { await dlg.say(L.starAlready.replace('{boss}', boss)); continue; }
    await dlg.say(L.starAskGive.replace('{boss}', boss));
    const ok = await dlg.choose([L.starGive, L.starKeep]);
    if (ok !== 0 || sellFree(key) < 1) continue;
    sellTake(key, 1);
    if ((state.bag?.[key] ?? 0) <= 0) delete state.bag![key];
    titles.push(fb);
    save(state); renderQuick(); world?.setGear(gear());
    sfx.chime();
    await dlg.say(L.starTook.replace('{boss}', boss).replace('{title}', (L.starTitles as Record<string, string>)[fb] ?? fb));
  }
  await dlg.say(pick(L.starFarewell));
  endTalk();
}
/** 59차 7층 감옥문: 열쇠가 있으면 쓸지 묻는다 (쓰면 자물쇠가 먹고 건너간다) */
async function gateAsk(): Promise<boolean> {
  if (busy || dlg.isOpen) return false;
  if (adminPass()) { toast(t().adminDoor); return true; } // 94차 후속: 관리자 투명 — 열쇠 없이
  const L = t(), n = state.bag?.prisonkey ?? 0;
  busy = true;
  dlg.open({ name: '', monologue: true });
  if (!n) { await dlg.say(L.gateNoKey); dlg.close(); busy = false; return false; }
  await dlg.say(L.gateAsk.replace('{n}', String(n)));
  const c = await dlg.choose([L.gateUse, L.gateBack]);
  dlg.close(); busy = false;
  if (c !== 0 || !bagTake('prisonkey')) return false;
  save(state); renderQuick();
  toast(L.gatePassed);
  return true;
}
/** 59차 7층 검은 바다: 몸을 던질까? (던지면 가까운 마을에서 깨어난다 — 열쇠 없이 갇혔을 때의 길) */
/**
 * 139차 천국 번지 점프: 섬 곁의 하늘을 누르면 묻는다 — 뛰어내리면 로딩 뒤 황색날개나 노을(반반)이 안고 올라온다.
 * 그 뒤 하루 동안은 또 뛰려 하면 그날 건져 올린 이가 곁에 나타나 막는다
 */
async function skyAsk(): Promise<boolean> {
  if (busy || dlg.isOpen || realm() !== 'heaven' || !world || svc || svcGoing) return false;
  const X = X139[lang()], L = t(), acc = net.account(), name = acc?.name || acc?.username || '';
  busy = true;
  dlg.open({ name: '', monologue: true });
  await dlg.say(X.skyAsk);
  const c = await dlg.choose([X.skyJump, X.skyStay]);
  dlg.close();
  if (c !== 0) { busy = false; return false; }
  const h = state.heaven ?? {};
  if ((h.bungeeBan ?? 0) > Date.now() && world) {
    const who = h.bungeeWho === 'yw' && !ywAwayNow() ? 'yw' : 'noeul';
    world.rescuerNear(who, who === 'noeul');
    await sleepMs(450);
    dlg.open(who === 'yw' ? { name: L.yellowWing, portrait: 'yellow-wing' } : { name: L.noeulName, portrait: 'noeul' });
    await dlg.say(who === 'yw' ? (name ? X.stopYw : X.stopYwAnon).replace('{name}', name) : X.stopNoeul);
    dlg.close(); busy = false;
    return false;
  }
  busy = false;
  return true;
}
async function bungeeFell() {
  if (!world || realm() !== 'heaven') { world?.bungeeBack(); return; }
  const X = X139[lang()], L = t(), acc = net.account(), name = acc?.name || acc?.username || '';
  const who: 'yw' | 'noeul' = !ywAwayNow() && Math.random() < 0.5 ? 'yw' : 'noeul';
  busy = true;
  const fx = loadFx(placeName());
  await fx.covered;
  world?.bungeeBack();
  world?.rescuerNear(who);
  fx.done();
  await sleepMs(700);
  if (dlg.isOpen) dlg.close();
  dlg.open({ name: '', monologue: true });
  await dlg.say(who === 'yw' ? X.catchYw : X.catchNoeul);
  dlg.close();
  dlg.open(who === 'yw' ? { name: L.yellowWing, portrait: 'yellow-wing' } : { name: L.noeulName, portrait: 'noeul' });
  await dlg.say(who === 'yw' ? (name ? X.scoldYw : X.scoldYwAnon).replace('{name}', name) : X.scoldNoeul);
  dlg.close();
  state.heaven = { ...state.heaven, bungeeBan: Date.now() + 24 * 3600e3, bungeeWho: who };
  save(state);
  busy = false;
}
async function seaAsk(): Promise<boolean> {
  if (busy || dlg.isOpen) return false;
  const L = t();
  busy = true;
  dlg.open({ name: '', monologue: true });
  await dlg.say(L.seaAsk);
  const c = await dlg.choose([L.seaJump, L.seaStay]);
  dlg.close(); busy = false;
  return c === 0;
}

async function talkToTalus() {
  if (busy) return;
  busy = true;
  shop.lock(true);
  const L = t();
  const h = hellState();
  dlg.open({ name: L.talus, portrait: 'talus' });
  await dlg.say(L.talusGreet);
  for (;;) {
    const c = await dlg.choose([L.talusOdd, L.talusEven, L.talusSnack.replace('{n}', String(TALUS_SNACK)), L.talusBye]);
    if (c === 3 || c < 0) break;
    if (c === 2) {
      if (h.notes < TALUS_SNACK) { await dlg.say(L.talusPoor); continue; }
      h.notes -= TALUS_SNACK;
      state.bag = state.bag ?? {};
      state.bag.bulgogichips = (state.bag.bulgogichips ?? 0) + 1;
      save(state); renderHud();
      await dlg.say(L.talusSnackBought);
      continue;
    }
    if (h.notes <= 0) { await dlg.say(L.talusPoor); continue; }
    const amounts = [5, 10, 25].filter((n) => n <= h.notes);
    if (!amounts.length) amounts.push(h.notes);
    const ci = await dlg.choose([...amounts.map((n) => L.talusBet.replace('{n}', String(n))), L.talusBack]);
    if (ci < 0 || ci >= amounts.length) continue;
    const bet = amounts[ci];
    const d1 = 1 + Math.floor(Math.random() * 6), d2 = 1 + Math.floor(Math.random() * 6), sum = d1 + d2, odd = sum % 2 === 1;
    sfx.dice();
    await dlg.say(L.talusRoll.replace('{a}', String(d1)).replace('{b}', String(d2)).replace('{s}', String(sum)).replace('{r}', odd ? L.talusOddW : L.talusEvenW));
    if (odd === (c === 0)) { h.notes += bet; ecoLog('earn', 'gamble', bet, true); await dlg.say(L.talusWin.replace('{n}', String(bet))); }
    else { h.notes -= bet; ecoLog('spend', 'gamble', bet, true); await dlg.say(L.talusLose.replace('{n}', String(bet))); }
    save(state); renderHud();
  }
  endTalk();
}

/**
 * 지옥 로비 가운데 창구의 환생관 파샤르: 이번 생의 악행 비율에 따라 혜택이 다르다.
 * 악행 100% = 아무것도 못 가져가고 태어날 도시도 고를 수 없다 · 그 밖 = 노전의 (100 − 악행%)만큼 현생 돈으로 바꿔 가고 도시를 고른다
 */
const INDULGENCE = 6666; // 지옥면죄부 한 장 (노전) — 103차: 한 장에 악행 1점 · 많아야 열 장
const KERBEROS = 33333; // 켈베로스 호출 한 번 (노전) — 103차: 한 마리만 지닌다
async function talkToPashar() {
  if (busy) return;
  const L = t();
  const h = hellState();
  busy = true;
  dlg.open({ name: L.pashar, portrait: 'pashar', exit: true });
  await dlg.say(L.lobbyGreet);
  const ratio = Math.round(evilRatio(state.deeds ?? { good: 0, evil: 0 }) ?? 100);
  await dlg.say(L.lobbyRatio.replace('{r}', String(ratio)));
  // 19차 환생 혜택 둘: 가진 노전(손에 든 것 + 은행)으로 산다. 은행 돈은 저절로 빠진다
  const spend = (n: number) => { ecoLog('spend', 'perk', n, true); const a = Math.min(n, Math.floor(h.notes)); h.notes -= a; h.bank = Math.max(0, (h.bank ?? 0) - (n - a)); save(state); renderHud(); };
  await dlg.say(L.perkIntro);
  for (;;) {
    const obol = Math.floor(h.notes + (h.bank ?? 0));
    const ind = Math.min(10, Math.ceil(state.absolve ?? 0)); // 103차: 한 장 = 1점 (예전에 30점짜리를 산 사람은 이미 열 장이 찬 셈)
    const TT = TRAIT_TX[lang()], tPrice = traitPrice(state.deeds?.evil ?? 0), bought = isTrait(state.traitBuy) ? state.traitBuy : null;
    const c0 = await dlg.choose([
      L.perkInd.replace('{n}', INDULGENCE.toLocaleString('en-US')).replace('{h}', String(ind)),
      L.perkKerb.replace('{n}', KERBEROS.toLocaleString('en-US')).replace('{h}', String(state.kerberos ?? 0)),
      bought ? TT.perkHave.replace('{t}', traitName(bought)) : TT.perk.replace('{p}', tPrice.toLocaleString('en-US')), // 122차 다음 생의 특성 (노전을 바치면 고른다)
      L.carryAsk,
      L.perkDone.replace('{o}', obol.toLocaleString('en-US')),
      L.lobbyLeave,
    ]);
    if (c0 === 2) {
      if (bought) { await dlg.say(TT.boughtKeep.replace('{t}', traitName(bought))); continue; }
      if (obol < tPrice) { await dlg.say(TT.poor.replace('{p}', tPrice.toLocaleString('en-US'))); continue; }
      dlg.close();
      const k = await chooseTrait({ title: TT.chooseTitle, sub: TT.chooseSub, note: TT.chooseHell.replace('{p}', tPrice.toLocaleString('en-US')).replace('{e}', fmtKarma(state.deeds?.evil ?? 0)), ok: (d) => TT.chooseBuy.replace('{p}', tPrice.toLocaleString('en-US')).replace('{t}', d.name[lang()]), current: trait() });
      dlg.open({ name: L.pashar, portrait: 'pashar', exit: true });
      if (k && Math.floor(h.notes + (h.bank ?? 0)) >= tPrice) { spend(tPrice); state.traitBuy = k; save(state); await dlg.say(TT.bought.replace('{t}', traitName(k))); }
      continue;
    }
    const c = c0 > 2 ? c0 - 1 : c0; // 아래는 예전 순서 그대로
    if (c === 0) {
      if (ind >= 10) await dlg.say(L.perkIndMax);
      else if (obol < INDULGENCE) await dlg.say(L.perkPoor);
      else { spend(INDULGENCE); state.absolve = (state.absolve ?? 0) + 1; save(state); await dlg.say(L.perkIndGot.replace('{h}', String(ind + 1))); }
    } else if (c === 1) {
      if ((state.kerberos ?? 0) >= 1) await dlg.say(L.perkKerbMax);
      else if (obol < KERBEROS) await dlg.say(L.perkPoor);
      else { spend(KERBEROS); state.kerberos = (state.kerberos ?? 0) + 1; save(state); await dlg.say(L.perkKerbGot); }
    } else if (c === 2) await dlg.say(carryText(true)); // 44차: 상담 중에 가져갈 돈을 본다
    else if (c === 3) break;
    else { if (c === 4) await dlg.say(L.lobbyLater); dropped() || endTalk(); return; } // 34차: 그만두고 나간다 (✕도 같다)
  }
  // 123차 우주의 쓰레기: 지옥에서 백 번은 쓰러져야 상담을 이어 간다
  if (trait() === 'cosmictrash' && (h.died ?? 0) < TRASH_DEATHS) { await dlg.say(LB[lang()].trashPashar.replace('{n}', String(Math.floor(h.died ?? 0)))); dropped() || endTalk(); return; }
  let region = 'bkk';
  if (ratio >= 100) { await dlg.say(L.lobbyNoCity); await dlg.say(L.lobbyCityRandom); }
  // 33차: 노전 → 현생의 돈은 업(시작할 층 ÷ 13)만큼만, 값은 형편없이 · 수수료는 따로
  const x = await rebirthExchange();
  if (dropped() || !x) return;
  await dlg.say(L.lobbyAsk);
  const go = await dlg.choose([L.lobbyGo, L.lobbyWait]);
  if (go !== 0) { if (!dropped()) endTalk(); return; }
  // 26차: 다음 생의 몸·도시·가져갈 물건을 여기서 정한다 (악행 100%면 도시는 고를 수 없다)
  if (ratio < 100) await dlg.say(L.lobbyCity);
  if (!(await prepareNextLife({ name: L.pashar, portrait: 'pashar', exit: true }, ratio >= 100 ? (Math.random() < 0.5 ? 'seoul' : 'bkk') : null))) return;
  region = state.nextLife?.region ?? region;
  await dlg.say(L.phoneReturnHell); // 50차: 휴대폰은 반납
  await dlg.say(L.lobbyBye);
  if (dropped()) { delete state.nextLife; save(state); return; }
  dlg.close();
  busy = false;
  state.region = region;
  shipThenRebirth(() => payRebirthExchange(x));
}
/**
 * 33차 환생할 때의 환전 (파샤르 · 지옥의 할아버지): 가진 노전(손 + 지옥 은행) 중 업만큼(시작할 층 ÷ 13)만 현생의 돈으로.
 * 노전은 저 위에선 쇳조각 — 1닢 = ฿1, 수수료는 바꾸는 노전의 3할 + 20닢 따로 (치를 노전이 있어야 바꾼다)
 */
/** 44차: 환생 환전의 셈 (상담 중 '가져갈 돈' 미리 보기와 실제 환전이 같은 셈을 쓴다) */
function xchPlan() {
  const h = hellState(), x = xchCfg();
  const own = Math.floor(h.notes + (h.bank ?? 0));
  const atoned = atonedNow();
  const share = rebirthShare(atoned, x.outPer, x.outMax);
  /** 102차: n닢을 팔면 — 값(1닢 = ₩sellWon)에서 수수료(%) + 기본 수수료(₩)를 뗀다. 모두 바트로 세고 ₩1 단위로 내린다 */
  const gross = (n: number) => n * x.bahtPerObol;
  const fee = (n: number) => wonFloor(gross(n) * x.obolFeeRate + x.sellFeeBase + 0.024);
  const net = (n: number) => Math.max(0, wonFloor(gross(n) - fee(n)));
  const max = Math.max(0, Math.floor(own * share));
  return { own, atoned, share, gross, fee, net, max };
}
/** 44차 상담 중 '다음 생에 가져갈 돈은?': 선업의 값 + (지옥이면) 노전 환전 최대치 — 도시를 아직 안 정했으면 방콕·서울 돈 둘 다 */
function carryText(hell: boolean): string {
  const L = t();
  const good = state.deeds?.good ?? 0;
  const g = goodCash();
  const x = hell ? xchPlan() : null;
  const b = x ? x.net(x.max) : 0;
  const sc = seoulCash();
  const parts = hell ? [] : [g > 0 ? L.carryGood.replace('{g}', fmtKarma(good)).replace('{a}', cashText(g, sc)) : L.carryGoodNone]; // 103차: 파샤르는 선업을 말하지 않는다
  if (x) parts.push(b > 0 ? L.carryX.replace('{n}', x.max.toLocaleString('en-US')).replace('{b}', cashText(b, sc)).replace('{f}', cashText(x.fee(x.max), sc)) : L.carryXNone);
  const sum = g + b;
  // 102차: 둘 다 있을 때만 합계 (하나뿐이면 같은 금액을 두 번 적지 않는다 · 서울이면 대화가 원화로 바꿔 보여 줘 다른 도시 금액도 같은 꼴이 된다)
  if (sum <= 0) parts.push(L.carrySumNone);
  else if (g > 0 && b > 0) parts.push(L.carrySum.replace('{a}', cashText(sum, sc)));
  return parts.join(' ');
}
async function rebirthExchange(): Promise<{ n: number; cash: number } | null> {
  const L = t(), x = xchCfg(), w = xchW();
  const { own, atoned, share, fee, net, max } = xchPlan();
  const h = hellState();
  const sc = seoulCash();
  const pct = (v: number) => `${Math.round(v * 1000) / 10}%`;
  // 102차: 가진 노전 · 치른 값(쓰러짐 · 올라간 층) · 몫 · 값 · 수수료를 한 번에
  await dlg.say(L.lobbyXRule.replace('{o}', own.toLocaleString('en-US')).replace('{d}', String(h.died ?? 0)).replace('{per}', pct(x.outPer)).replace('{cap}', String(Math.round(x.outMax / Math.max(1e-9, x.outPer)))).replace('{max}', pct(x.outMax)).replace('{p}', pct(share)).replace('{r}', cashText(x.bahtPerObol, sc)).replace('{q}', String(w.sellFeePct)).replace('{c}', cashText(x.sellFeeBase, sc)));
  if (dlg.cancelled) return null;
  if (max < 1 || net(max) <= 0) { await dlg.say(atoned <= 0 ? L.lobbyXNoAtone : L.lobbyXPoor); return dlg.cancelled ? null : { n: 0, cash: 0 }; }
  const opts = [...new Set([max, ...(max >= 4 && net(Math.ceil(max / 2)) > 0 ? [Math.ceil(max / 2)] : [])])];
  const c = await dlg.choose([...opts.map((n) => L.lobbyXOpt.replace('{n}', n.toLocaleString('en-US')).replace('{a}', cashText(net(n), sc)).replace('{f}', cashText(fee(n), sc))), L.lobbyXNone]);
  if (c < 0) return null;
  if (c >= opts.length) return { n: 0, cash: 0 };
  return { n: opts[c], cash: net(opts[c]) };
}
/** 고른 환전을 치르고 현실로 (노전은 손에 든 것부터, 모자라면 지옥 은행에서) */
function payRebirthExchange(x: { n: number; cash: number }) {
  const h = hellState();
  const total = x.n;
  const fromHand = Math.min(total, Math.floor(h.notes));
  h.notes -= fromHand;
  h.bank = Math.max(0, (h.bank ?? 0) - (total - fromHand));
  const cash = x.cash; // 102차: 수수료는 받을 돈에서 이미 뗐다
  ecoLog('spend', 'exchange', total, true); ecoLog('earn', 'exchange', cash);
  rebirthFrom('hell', cash);
  if (x.n > 0) setTimeout(() => toast(t().lobbyCarry2.replace('{n}', x.n.toLocaleString('en-US')).replace('{a}', cashText(cash, seoulCash())), 'good'), 600);
}
/** 33차 염소대왕의 방 환전상 오볼로: 이승 통장의 돈 → 노전. 이번 지옥길에 업만큼(묵을 층 ÷ 13)만, ฿1,000 = 1닢, 수수료 3할 + ฿500 (통장에서 따로) */
async function talkToChanger() {
  if (busy || dlg.isOpen) return;
  const L = t();
  busy = true;
  dlg.open({ name: L.xchName, portrait: 'changer', exit: true });
  await dlg.say(pick(L.xchGreet));
  // 102차: 이번 지옥길에 바꿀 수 있는 몫은 악업으로 — 통장의 최대 10%, 악업이 쌓일수록 줄어 100이면 0
  const evil = state.deeds?.evil ?? 0;
  const share = hellEntryShare(evil, xchCfg().inMax, xchCfg().evilZero);
  const gk = state.gk ?? 0;
  if (!state.xch || state.xch.gk !== gk) state.xch = { gk, base: Math.floor(state.bank ?? 0), used: 0 };
  const xs = state.xch;
  const sc = state.region; // 113차: 도시의 돈으로 (홍콩 HK$)
  const bank = Math.floor(state.bank ?? 0);
  const R = xchCfg().cashPerObol;
  const fee = (a: number) => Math.ceil(a * xchCfg().cashFeeRate) + xchCfg().cashFeeBase;
  const cap = Math.floor(xs.base * share) - xs.used;
  let n = Math.floor(Math.min(cap, (bank - xchCfg().cashFeeBase) / (1 + xchCfg().cashFeeRate)) / R);
  while (n > 0 && n * R + fee(n * R) > bank) n--;
  const pct = (v: number) => `${Math.round(v * 1000) / 10}%`;
  if (share > 0) await dlg.say(L.xchRule.replace('{b}', cashText(bank, sc)).replace('{e}', fmtKarma(evil)).replace('{z}', String(xchCfg().evilZero)).replace('{m}', pct(xchCfg().inMax)).replace('{p}', pct(share)).replace('{r}', cashText(R, sc)).replace('{c}', cashText(xchCfg().cashFeeBase, sc)).replace('{q}', String(xchW().buyFeePct)));
  if (n < 1) {
    // 34차: 바꿀 수 없어도 선택지는 보인다 — 1닢을 바꾸려면 통장에 얼마가 있어야 하는지 (흐리게) · 물러난다
    const sinner = share <= 0; // 102차: 악업이 한도를 넘었다
    const used = !sinner && xs.used > 0 && cap < R;
    const need = sinner ? 0 : Math.max(R + fee(R), Math.ceil((xs.used + R) / share));
    await dlg.say(sinner ? L.xchSinner.replace('{e}', fmtKarma(evil)).replace('{z}', String(xchCfg().evilZero)) : used ? L.xchUsedUp : L.xchPoor);
    await dlg.choose([sinner ? L.xchOptSinner.replace('{z}', String(xchCfg().evilZero)) : used ? L.xchOptUsed : L.xchOptNeed.replace('{a}', cashText(need, sc)), L.xchQuit], [0]);
  } else {
    const opts = [...new Set([n, ...(n >= 4 ? [Math.ceil(n / 2)] : []), ...(n >= 2 ? [1] : [])])];
    const c = await dlg.choose([...opts.map((k) => L.xchOpt.replace('{a}', cashText(k * R, sc)).replace('{n}', k.toLocaleString('en-US')).replace('{f}', cashText(fee(k * R), sc))), L.xchQuit]);
    if (c >= 0 && c < opts.length) {
      const k = opts[c], a = Math.ceil(k * R), f = fee(a);
      state.bank = Math.max(0, (state.bank ?? 0) - a - f);
      hellState().notes += k;
      ecoLog('spend', 'exchange', a + f); ecoLog('earn', 'exchange', k, true);
      xs.used += a;
      save(state); renderHud();
      sfx.dice();
      await dlg.say(L.xchDone.replace('{n}', k.toLocaleString('en-US')).replace('{a}', cashText(a, sc)).replace('{f}', cashText(f, sc)));
    }
  }
  await dlg.say(pick(L.xchBye));
  endTalk();
}

/** 현실로 다시 태어난다 (지옥에서 파샤르를 거쳐, 또는 귀신이 앵무새를 만나) */
const STILLBORN = 0.035; // 24차: 환생할 때 드물게 — 태어나자마자, 또는 배 속에서 숨이 멎어 경계로 간다
/** 156차(3) 윤회 상속 정산: 현실에서 죽은 뒤 처음 다시 태어날 때 한 번 — 나라마다 윤회세 + 그 나라 상속세 (예금은 그 나라 은행에 그대로)
 *  156차(4): 천국에서 → 하계국 5% · 지옥에서 → 대외국 10% */
function settleEstate(side: 'heaven' | 'hell') {
  if (!state.estateDue) return;
  delete state.estateDue;
  for (const v of state.invest ?? []) v.est ??= side; // 157차: 넣어 둔 투자는 찾을 때 정산한다 (죽기 직전에 예금을 투자로 돌려 상속세를 피하던 구멍)
  syncBank(state);
  const here = state.bankAt ?? bankCityOf(state.region, state.bankAt);
  const accts: [BankCity, number][] = [[here, state.bank ?? 0], ...(Object.entries(state.banks ?? {}) as [BankCity, number][])];
  const rows: NonNullable<typeof state.rebornNote>['rows'] = [];
  for (const [city, g] of accts) {
    const gross = Math.floor(g ?? 0);
    if (gross < 1) continue;
    const levy = Math.floor(gross * REBIRTH_LEVY[side]), nat = Math.floor(nationalTax(city, gross, WON_RATE)), net = Math.max(0, gross - levy - nat);
    rows.push({ city, gross, levy, nat, net });
    if (city === here) state.bank = net; else state.banks![city] = net;
    ecoLog('spend', 'estate', levy + nat);
  }
  if (rows.length) state.rebornNote = { rows, side };
}
/** 156차(3): 흐릿한 기억 — 전생의 사람들 번호와 문자는 지워진다 (사람과 주고받은 쪽지는 서버에 남는다). 목록은 미스 황 하나로 */
function forgetPhone() {
  const ph = (state.phone ??= {});
  ph.texts = []; ph.answered = {}; delete ph.nextText; delete ph.day;
  ph.yunae = false; ph.grete = false;
  ph.forgot = { gk: true, hv: true };
  phoneUnread = 0;
}
/** 156차(3): 상점 천장에서 떨어져 눈을 뜬다 → 독백 하나 → (예금이 있었으면) 정산 문자 (천국에서면 하계국 · 지옥에서면 대외국 — 156차(4)) */
async function rebornIntro() {
  const X = X156b[lang()];
  for (let k = 0; k < 40 && (busy || dlg.isOpen || scene !== 'shop'); k++) await new Promise((r) => setTimeout(r, 250));
  if (scene !== 'shop') return;
  busy = true; shop.lock(true);
  await new Promise<void>((r) => shop.fallIn(() => { sfx.thud(sfx.spot(0, 0)); r(); }));
  await new Promise((r) => setTimeout(r, 1300));
  dlg.open({ name: '', monologue: true });
  await dlg.say(pick(X.reborn));
  dlg.close();
  shop.lock(false); busy = false;
  const note = state.rebornNote;
  delete state.rebornNote; save(state);
  if (!note) return;
  const cur = (n: number, c: BankCity) => cashText(n, c);
  const side = note.side ?? 'heaven', sender = side === 'hell' ? X.senderHell : X.senderHeaven, pct = String(Math.round(REBIRTH_LEVY[side] * 100));
  const body = [X.taxHead, ...note.rows.map((r) => (r.nat > 0 ? X.taxRow : X.taxRowNoNat).replace('{p}', pct).replace('{bank}', X.bankName[r.city]).replace('{gross}', cur(r.gross, r.city)).replace('{r}', cur(r.levy, r.city)).replace('{nat}', (r.nat > 0 ? X.natTax : X.natNone)[r.city]).replace('{t}', cur(r.nat, r.city)).replace('{net}', cur(r.net, r.city))), X.taxTail].join('\n');
  setTimeout(() => { const ph = (state.phone ??= {}); (ph.texts ??= []).push({ from: sender, body, at: Date.now() }); save(state); toast(`📱 ${sender} · ${X.taxHead}`); renderHud(); }, 1800); // 문자는 휴대전화에 (알림은 첫 줄만)
}
function rebirthFrom(from: 'hell' | 'ghost' | 'heaven' | 'border', carryBaht = 0) {
  bodyReset116(); // 116차
  state.lives = (state.lives ?? 0) + 1; // 156차(3): 몇 번째 생
  settleEstate(from === 'hell' ? 'hell' : 'heaven'); // 156차(3): 윤회 상속세 (현실에서 죽은 뒤 처음 한 번) · 156차(4): 지옥에서면 대외국, 그 밖(천국 · 경계 · 떠돌이)은 하계국
  forgetPhone(); // 156차(3): 번호 · 문자는 지난 생에 두고 온다
  // 43차: 인연이 있는 사람과는 다시 태어난 뒤에 만나기 쉽다 (집의 회상이 세 번은 잦다 · 골목에서 한 번 낯익다)
  state.bond = 3; state.bondAlley = true;
  if (from === 'heaven') {
    delete state.heaven;
    // 123차: 천국에서 환생하면 천국에서 지닌 것은 모두 사라진다 — 물건(현실 우리로 보내지 않는다) · 천국 돈. 세계를 건너는 물건(검은 마스크 · 밀수품)만 남는다
    const cross = (k: string) => !!itemByKey(k)?.cross || !!itemByKey(k)?.smug;
    const keepBag: Record<string, number> = {}, keepEq: Partial<Record<Slot, string>> = {};
    for (const [k, n] of Object.entries(state.bag ?? {})) if (n > 0 && cross(k)) keepBag[k] = n;
    for (const [slot, k] of Object.entries(state.equip ?? {})) if (k && cross(k)) keepEq[slot as Slot] = k;
    state.bag = keepBag; state.equip = keepEq;
    state.ammo = 0; state.arrows = 0; state.rifle = 0; delete state.quiver;
    state.wallet = 0; if (state.wallets) delete state.wallets.heaven;
  }
  if (from === 'border') delete state.border;
  if (from === 'hell') {
    boothToVault(); // 123차: 반납 창구에 맡긴 것 → 유황새 우리 (예전에 몸에서 봉인되던 곳)
    seal('hell');
    const h = hellState();
    h.cleared = []; h.paid = []; h.fed = 0;
    delete h.deaths; delete h.washed; delete h.washFrom; // 45차
    delete h.died; delete h.upFrom; // 102차 (upFrom은 103차부터 쓰지 않는다 — 옛 저장을 비운다)
  } else seal('real'); // 26차: 천국·경계에서 들고 있던 것(관리자 시찰로 가져간 현실 물건 등)도 현실 우주새에 봉인 — 사라지지 않게
  setRealm('real');
  delete state.pos;
  delete state.pet; // 60차: 길들인 짐승은 지옥에 남는다
  delete state.marion; // 139차: 마리오네트도 환생하면 사라진다
  if (state.tempo?.pending) { state.tempo.box += state.tempo.pending; state.tempo.pending = 0; setTimeout(() => toast(t().tempoArrived, 'good'), 4200); } // 60차: 지난 생이 부친 소포가 우체국에 와 있다
  // 26차: 상담에서 미리 정한 다음 생 (모습·도시·선업으로 산 물건)
  const nl = state.nextLife;
  delete state.nextLife;
  // 122차 환생 특성: 상담에서 정한 것 → 파샤르에게 산 것 → 주사위 (newLife가 특성의 체력 폭으로 몸을 빚으니 먼저)
  state.trait = isTrait(nl?.trait) ? nl!.trait! : isTrait(state.traitBuy) ? state.traitBuy! : rollTrait();
  delete state.traitBuy;
  setTimeout(() => toast(TRAIT_TX[lang()].newLife.replace('{t}', traitName()), 'good'), 5200);
  newLife(nl?.kind);
  if (nl) {
    state.look = nl.look;
    state.arrival = { kind: nl.kind, look: { ...nl.look, child: nl.kind === 'child' } };
    state.region = nl.region;
    state.nation = nl.nation ?? (nl.region === 'seoul' ? 'kr' : 'th'); // 98차 국적
    for (const [k, n] of Object.entries(nl.bag)) { const it = ITEMS.find((x) => x.key === k); if (it) for (let c = 0; c < n; c++) addToBag(it); }
    giveStarterWear(nl.wear, nl.look.outfit); // 98차 처음 옷
    state.freshLife = true;
  }
  // 지옥 로비에서 노전을 바꿔 가져온 돈 + 37차 선업의 값 (상담에서 정한 것)
  const goodMoney = nl?.cash ?? 0;
  state.wallet = carryBaht + goodMoney;
  if (goodMoney > 0) { ecoLog('earn', 'bonus', goodMoney); setTimeout(() => toast(t().nlCashToast.replace('{a}', cashText(goodMoney, state.region)), 'good'), 900); }
  save(state);
  if (vaultOf('real')) setTimeout(() => toast(t().vaultHint, 'good'), 2600); // 맡겨 둔 물건이 있으면 미스 황에게 말을 걸라고
  if (street) { street.destroy(); street = null; }
  if (world) { world.destroy(); world = null; }
  net.leaveZone();
  if (from !== 'border' && Math.random() < STILLBORN) { enterBorder('stillborn'); return; }
  enterShop(false);
  void rebornIntro(); // 156차(3): 성체로 떨어진다 · 흐릿한 기억
}

// ───────────────────────── 24차: 경계의 해변 ─────────────────────────
/** 경계로: zero = 카르마 0으로 죽어서 · stillborn = 환생하자마자 죽어서 · resume = 다시 열었을 때 */
async function enterBorder(why: 'zero' | 'stillborn' | 'resume', quiet = false) {
  const L = t();
  closeMenus();
  dropInterior();
  if (street) { street.destroy(); street = null; }
  net.leaveZone();
  setRealm('border');
  if (why !== 'resume' || !state.border) state.border = { since: Date.now(), met: state.border?.met };
  state.hp = hpTop();
  delete state.pos;
  save(state);
  if (why === 'stillborn') { state.border.still = true; save(state); await bornAndDied(); }
  shop.stop();
  shop.root.visible = false;
  if (world) { world.destroy(); world = null; }
  scene = 'world';
  setIndoor(false);
  const z = borderZone(L.borderName);
  world = new WorldScene(app, z, bodyLook(), () => undefined, hooks, maxHp(), { realm: 'border' });
  app.stage.addChild(world.root);
  world.setLook(bodyLook());
  world.setGear(gear());
  world.setStats(effStats(), soulRank(), bornHp());
  world.placeNear(z.spawn.i, z.spawn.j, maxHp());
  world.setStance('talk');
  world.start();
  hud.hidden = false;
  renderHud();
  showStance(true); // 114차: 경계에서도 손을 들 수 있다 (그러면 완성자들이 일어선다)
  if (!quiet) showPlace(L.borderName, L.borderSub);
}
/** "나는 태어났다. 그러나 바로 죽었다." — 검은 화면에 두 줄, 그리고 왜 죽었는지 한 줄 */
function bornAndDied(): Promise<void> {
  const L = t();
  const el = document.createElement('div');
  el.className = 'born-died';
  el.innerHTML = '<p class="a"></p><p class="b"></p><p class="c"></p>';
  el.querySelector('.a')!.textContent = L.bornA;
  el.querySelector('.b')!.textContent = L.bornB;
  el.querySelector('.c')!.textContent = pick(L.bornWhy);
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  return new Promise((r) => setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 1600); r(); }, 6200));
}
/** 불다: 어부이자 랩퍼. 경계가 어떤 곳인지 말해 주고, 다시 태어나고 싶으면 물 쪽으로 보낸다 */
let lastRap = -1; // 114차 후속: 불다가 방금 한 랩 (같은 랩을 연달아 하지 않게)
async function talkToBulda(force = false) {
  const L = t();
  if (busy) return;
  busy = true;
  dlg.open({ name: L.bulda, portrait: 'bulda' });
  if (force) {
    for (const line of L.buldaTimeUp) await dlg.say(line);
    dlg.close(); busy = false;
    leaveBorder();
    return;
  }
  if (!state.border?.met) {
    state.border = { ...(state.border ?? { since: Date.now() }), met: true };
    save(state);
    for (const line of L.buldaFirst) await dlg.say(line);
  } else await dlg.say(pick(L.buldaAgain));
  // 43차: 뱃속에서 죽어 온 영혼에게는 한 번 — 누가 그네 옆자리를 비워 두고 기다렸다는 말
  if (state.border?.still && !state.border.told) { state.border.told = true; save(state); for (const line of L.buldaSwing) await dlg.say(line); }
  for (;;) {
    const c = await dlg.choose(L.buldaMenu);
    if (c === 0) { for (const line of L.buldaWhere) await dlg.say(line); }
    else if (c === 1) { for (const line of L.buldaWho) await dlg.say(line); }
    else if (c === 2) { // 114차 후속: 새 랩(두 쪽)을 이 판에서 먼저 한 번 — 그다음부턴 섞어서, 바로 앞에 한 것은 빼고
      const raps: string[][] = [L.buldaRap114, ...L.buldaRaps.map((r) => [r])];
      let n = lastRap < 0 ? 0 : Math.floor(Math.random() * (raps.length - 1));
      if (lastRap >= 0 && n >= lastRap) n++;
      lastRap = n;
      for (const page of raps[n]) await dlg.say(page);
    }
    else if (c === 3) { for (const line of L.buldaCrusade) await dlg.say(line); } // 114차: 천국이나 지옥이 정벌하러 오진 않나
    else if (c === 4) {
      await dlg.say(L.buldaRebirthAsk);
      let y = await dlg.choose([L.buldaRebirthYes, L.carryAsk, L.buldaRebirthNo]);
      while (y === 1) { await dlg.say(carryText(false)); y = await dlg.choose([L.buldaRebirthYes, L.carryAsk, L.buldaRebirthNo]); } // 44차
      if (y === 0) { if (!(await prepareNextLife({ name: L.bulda, portrait: 'bulda' }, null))) return; await dlg.say(L.buldaRebirthGo); dlg.close(); busy = false; leaveBorder(); return; }
      await dlg.say(L.buldaStay);
    } else break;
  }
  dlg.close();
  busy = false;
}
/** 24차 유내: 내 집에 있는 사람. 누구인지는 아무도 말하지 않는다
 *  28차: 올 때마다 한 시절 — 10대(집 안, 놀러 나가자고 조른다) · 20대(대문 앞, 동네 미용실 · 말을 다 하면 그 사람 만나러 떠난다) · 30대 후반(집 안, 늦었다고 나무라고 밥부터 먹인다)
 *  같은 장면이 연달아 나오지 않게 시절마다 지난번 장면을 기억해 둔다 */
const yunaeLast: number[] = [-1, -1, -1, -1];
function yunaePick<T>(slot: number, a: readonly T[]): T {
  let k = Math.floor(Math.random() * a.length);
  if (a.length > 1 && k === yunaeLast[slot]) k = (k + 1 + Math.floor(Math.random() * (a.length - 1))) % a.length;
  yunaeLast[slot] = k;
  return a[k];
}
/** 34차: 놀이터(10대) · 미용실(20대, 손님 머리를 자르며 말한다) · 진료실(30대 후반, 걱정스레 본다). 들어와 처음 말을 걸면 그 모습부터 */
let yunaeLooked = false;
/** 43차: 이번 놀이터 회상이 '내가 없는 날'인가 · 빈집에 들어설 때 뱃속의 어둠을 볼 차례인가 */
let yunaeAlone = false, wombPending = false;
/**
 * 43차 유내 — 주요 인물이라 이야기를 더 (그때그때 조금씩, 뜻은 끝까지 흐릿하게):
 *  어린 시절: 나는 그때 여자아이였고, 둘은 같은 머리끈을 나눠 매던 사이였다 · 어린 나는 죽었다 (빈 그네)
 *  다시 태어난 나는 뱃속에서 죽어 경계의 해변으로 갔다 (빈집의 어둠 · 불다의 한마디)
 *  20대: 남자로 다시 태어난 내가 미용실의 유내를 만났다 — 유내는 남자관계가 복잡했다
 *  30~40대: 나는 유내의 아들이었다 (진료실)
 */
async function talkToYunae() {
  if (!state.phone?.yunae) { (state.phone ??= {}).yunae = true; save(state); } // 52차: 휴대전화 목록에 유내 (걸면 '발신할 수 없는 번호')
  const L = t();
  if (busy) return;
  const age = (world?.zone.interior?.age ?? 0) as 0 | 1 | 2;
  busy = true;
  const alone = age === 0 && yunaeAlone;
  if (!yunaeLooked) { yunaeLooked = true; dlg.open({ name: '', monologue: true }); await dlg.say(alone ? L.yunaeLookAlone : L.yunaeLook[age]); }
  dlg.open({ name: L.yunae, portrait: age === 0 ? 'yunae-teen' : age === 1 ? 'yunae-20s' : 'yunae-30s' }); // 시절마다 다른 그림 (비면 공통 그림)
  if (alone) {
    for (const line of yunaePick(4, L.yunaeTeenAlone)) await dlg.say(line);
    for (const line of L.yunaeTeenWho) await dlg.say(line);
  } else for (const line of yunaePick(age, age === 0 ? L.yunaeTeen : age === 1 ? L.yunae20 : L.yunae30)) await dlg.say(line);
  if (age === 1) await dlg.say(yunaePick(3, L.yunae20Go));
  dlg.close();
  busy = false;
}
/** 43차: 빈집 문턱의 어둠 — 따뜻하고 어둡고, 심장 소리 둘, 누군가의 노랫소리. 그리고 태어나자마자 죽었던 일 */
async function wombScene() {
  const ov = document.createElement('div');
  ov.className = 'womb';
  document.body.appendChild(ov);
  requestAnimationFrame(() => ov.classList.add('on'));
  const beat = setInterval(() => sfx.heartbeat(), 900);
  sfx.heartbeat();
  dlg.open({ name: '', monologue: true });
  for (const line of t().wombLines) await dlg.say(line);
  dlg.close();
  clearInterval(beat);
  ov.classList.remove('on');
  await new Promise((r) => setTimeout(r, 900));
  ov.remove();
}
/** 28차: 대문 앞의 20대 유내 — 머리 자르러 안 오냐고 타박하다가, 약속이 있다며 골목 아래로 내려간다 */
async function talkToYunaeOut() {
  if (!state.phone?.yunae) { (state.phone ??= {}).yunae = true; save(state); } // 52차: 휴대전화 목록에 유내 (걸면 '발신할 수 없는 번호')
  const L = t();
  if (busy || !world) return;
  const w = world;
  busy = true;
  dlg.open({ name: L.yunae, portrait: 'yunae-20s' });
  for (const line of yunaePick(1, L.yunae20)) await dlg.say(line);
  await dlg.say(yunaePick(3, L.yunae20Go));
  dlg.close();
  busy = false;
  w.yunaeGo();
}
/** 물속으로 걸어 들어가 다시 태어난다 */
function leaveBorder() {
  toast(t().borderWalk);
  const fx = worldFade('heaven', false);
  fx.covered.then(() => { rebirthFrom('border'); fx.done(); });
}
/** 114차: 경계에서 손을 들었다가 완성자들의 주먹에 쓰러졌다 — 설법 소리가 파도에 묻히고, 현실에서 다시 태어난다 */
function borderFall() {
  closeMenus();
  toast(t().borderFallen, 'evil');
  const fx = worldFade('heaven', false);
  fx.covered.then(() => { rebirthFrom('border'); fx.done(); });
}
/** 126차: 일어선 완성자를 모두 쓰러뜨렸다 — 불다가 혀를 차며 강제로 다시 태어나게 한다 */
async function buldaTsk(tries = 0) {
  if (realm() !== 'border' || world?.isDead) return;
  if (busy || dlg.isOpen) { if (tries < 20) setTimeout(() => void buldaTsk(tries + 1), 800); return; }
  busy = true;
  closeMenus();
  dlg.open({ name: t().bulda, portrait: 'bulda' });
  for (const line of X126[lang()].buldaTsk) await dlg.say(line);
  dlg.close(); busy = false;
  const fx = worldFade('heaven', false);
  fx.covered.then(() => { rebirthFrom('border'); fx.done(); });
}
/** 깨달음 없는 자는 잠깐만: 12분이 지나면 불다가 부른다 */
const BORDER_STAY = 12 * 60 * 1000;
setInterval(() => {
  if (realm() !== 'border' || busy || dlg.isOpen || !state.border || state.adminTrip || world?.monksUp || world?.isDead) return; // 31차: 관리자 시찰 중에는 재촉하지 않는다 · 114차: 완성자들과 싸우는 중에도
  if (Date.now() - state.border.since > BORDER_STAY) talkToBulda(true);
}, 5000);

/** 행위를 기록하고 영혼 경험치를 더한다 */
function recordDeed(key: DeedKey, opt: { floor?: number; share?: number } = {}, times = 1) {
  const L = t();
  if (DEED_TABLE[key]?.kind === 'good' && trait() === 'saint') times = Math.max(1, times) * 2; // 122차 성인: 선행이 두 배로
  // 114차 times: 한 번에 여러 번 (기부 ฿1,000 = ฿100 열 번) — 알림은 한 번
  const res = { deeds: state.deeds ?? { good: 0, evil: 0 }, exp: 0 };
  let all = state.deedsAll ?? { good: 0, evil: 0 };
  for (let i = 0; i < Math.max(1, times); i++) {
    const r = applyDeed(res.deeds, key, opt);
    res.deeds = r.deeds; res.exp += r.exp;
    all = applyDeed(all, key, opt).deeds; // 모든 윤회에 걸친 기록에도 같은 만큼
  }
  state.deeds = res.deeds;
  state.deedsAll = all;
  const rule = DEED_TABLE[key];
  let pts = fmtKarma(karmaPoints(key) * Math.max(1, times));
  const parts: string[] = [];
  // 19차 지옥면죄부: 남은 면죄 점수만큼 이 악행을 지운다 (이번 생 · 모든 생 기록 모두)
  if (rule.kind === 'evil' && (state.absolve ?? 0) > 0) {
    const raw = karmaPoints(key) * Math.max(1, times);
    const f = Math.min(raw, state.absolve ?? 0);
    state.absolve = Math.round(((state.absolve ?? 0) - f) * 10) / 10;
    state.deeds.evil = Math.max(0, Math.round((state.deeds.evil - f) * 10) / 10);
    if (state.deedsAll) state.deedsAll.evil = Math.max(0, Math.round((state.deedsAll.evil - f) * 10) / 10);
    parts.push(L.absolved.replace('{n}', fmtKarma(f)).replace('{m}', fmtKarma(state.absolve)));
    pts = fmtKarma(Math.max(0, raw - f));
  }
  if (opt.share !== undefined) parts.push(L.guardAssist.replace('{p}', String(Math.round(opt.share * 100))));
  if (rule.kind === 'good') parts.push(L.toastGood.replace('{n}', pts));
  if (rule.kind === 'evil') parts.push(L.toastEvil.replace('{n}', pts));
  if (res.exp) {
    parts.push(L.toastExp.replace('{n}', String(res.exp)));
    const soul = state.soul ?? { rank: 1, exp: 0 };
    const up = addSoulExp(soul.rank, soul.exp, res.exp);
    state.soul = { ...soul, rank: up.rank, exp: up.exp }; // 스탯 배분은 그대로 둔다
    if (up.rank > soul.rank) rankUpShow(up.rank);
  }
  toast(parts.join(' · '), rule.kind === 'evil' ? 'evil' : rule.kind === 'good' ? 'good' : '');
  renderHud();
  // 25차: 지옥에서 악업이 더 깊은 층을 가리켜도 바로 떨어지지 않는다 — 쓰러질 때 가라앉는다 (한 번만 알린다)
  if (inHell() && rule.kind === 'evil') {
    const to = sinkTo();
    if (to > hellState().floor && to > pullWarned) { pullWarned = to; setTimeout(() => toast(L.hellPull.replace('{n}', String(to)), 'evil'), 1400); }
  }
}

// ───────────────────────── 상점 안 ─────────────────────────
function onShopArrive(target: ShopTarget) {
  if (openingArrive) { const r = openingArrive; openingArrive = null; r(); return; } // 62차: 오프닝 — 미스 황 앞에 닿았다
  if (busy) return;
  if (realm() === 'ghost' && target !== 'door') { ghostParrot(); return; }
  if (target === 'hwang') talkToHwang();
  else if (target === 'cage') { if (realm() === 'heaven') npcSay(t().parrot, pick(t().ywCageLines)); else openCage(); } // 48차: 천국에는 맡길 것이 없다
  else if (target === 'door') goOut();
  else if (target === 'straw') strawSleep(); // 116차 볏짚 잠자기
}

/** 한국어 조사: 받침이 있으면 '을', 없으면 '를' */
/** 44차: 이/가 */
function iGa(word: string) {
  const c = word.charCodeAt(word.length - 1);
  if (c < 0xac00 || c > 0xd7a3) return '이(가)';
  return (c - 0xac00) % 28 ? '이' : '가';
}
/** 88차: 가진 수 표기 — 그램으로 세는 것(미정제 에틸라 파우더)은 '120g', 나머지는 '×3' */
const qtyTag = (it: ItemDef, n: number) => (it.unit === 'g' ? `${n}g` : `×${n}`);
/** 104차: 파는 줄의 수 — 화살은 '40대 (10대씩)'처럼 낱개 수로 */
/** 104차: 화살은 10대 묶음으로 판다 — 줄에는 '화살 10대 ×4'처럼 묶음 이름과 묶음 수만 보인다 (같은 숫자를 두 번 쓰지 않는다) */
const sellShow = (it: ItemDef) => (isAmmo(it) && it.note === 'arrows' && ammoSellLot(it) !== ammoBundle(it) ? ammoLotItem(it.key) : it);
const sellTag = (it: ItemDef, n: number) => qtyTag(it, n);
/** 44차: '{item}을(를)'을 받침에 맞춰 채운다 (×n은 뒤에) */
function withItem(tpl: string, name: string, tail = '') {
  const c = name.charCodeAt(name.length - 1), ko = c >= 0xac00 && c <= 0xd7a3, bat = ko && (c - 0xac00) % 28 > 0; // 88차: 은(는) · 이(가)도 받침에 맞춘다
  return tpl.replace('{item}을(를)', name + tail + eulReul(name)).replace('{item}은(는)', name + tail + (ko ? (bat ? '은' : '는') : '은(는)')).replace('{item}이(가)', name + tail + (ko ? (bat ? '이' : '가') : '이(가)')).replace('{item}', name + tail);
}
function eulReul(word: string) {
  const c = word.charCodeAt(word.length - 1);
  if (c < 0xac00 || c > 0xd7a3) return '을(를)';
  return (c - 0xac00) % 28 ? '을' : '를';
}
/** 한국어 조사: 받침이 있으면 '이요', 없으면 '요' */
function iyo(word: string) {
  const c = word.charCodeAt(word.length - 1);
  if (c < 0xac00 || c > 0xd7a3) return '이요';
  return (c - 0xac00) % 28 ? '이요' : '요';
}

/**
 * 48차 미가입자에게 가게 주인이 하는 말 — 가입하라는 말 · 꺼지라는 말 · 달콤함 · 냉정함이 번갈아.
 * 미스 황 · 황혼 · 황색날개는 같은 얼굴(스스로는 서로를 남이라 여긴다)이라 말의 결이 같고, 세계마다 몇 마디가 더 있다.
 * 돌아온 횟수를 센다 (몇 번째인지 아는 말). 살기로 하면 true
 */
async function comebackTalk(w: 'real' | 'hell' | 'heaven'): Promise<boolean> {
  const L = t();
  const n = state.comeback ?? 1;
  const milestone = (L.cbCount as Record<string, string>)[String(n)];
  const pool = [...L.cbLines, ...(w === 'hell' ? L.cbHell : w === 'heaven' ? L.cbHeaven : L.cbReal)];
  const first = milestone ?? (n >= 2 && Math.random() < 0.35 ? L.cbNth.replace('{n}', String(n)) : pick(pool));
  await dlg.say(first);
  if (Math.random() < 0.5) await dlg.say(pick(pool.filter((x) => x !== first)));
  const c = await dlg.choose([L.cbLive, L.cbJustLook]);
  if (c === 0) { await dlg.say(pick(L.cbYes)); return true; }
  await dlg.say(pick(L.cbNo));
  return false;
}
/** 48차: 시간마다 오는 연락 — 연락해도 되는 때인가 (싸움 · 예배 · 정벌 · 잠 · 타기 · 건너가기 · 창이 열려 있을 때는 미룬다) */
function contactOk(): boolean {
  if (busy || dlg.isOpen || document.hidden || scene !== 'world' || !world || !world.calm) return false;
  if (document.querySelector('.phone, .sleep-cover, .passage, .store-panel, .shop-menu, .bag-panel, .soul-panel, .set-panel, .prof-card')) return false;
  if (state.crusade || svc) return false;
  if (realm() === 'heaven') {
    if (world.zone.interior) return false; // 성소 · 본청 · 오두막 · 가게 안에서는 부르지 않는다
    if (svcInWindow() && !svcDoneToday()) return false; // 154차: 예배일 (데리러 오는 때와 겹치지 않게)
  }
  return true;
}
/** 48차: 천국 — 황색날개가 날아와 말을 건다 */
async function ywDropIn() {
  if (!world?.ywCome()) return;
  const L = t(), member = !!net.account();
  busy = true;
  dlg.open({ name: L.yellowWing, portrait: 'yellow-wing' });
  await dlg.say(pick(member ? L.ywHourly : [...L.cbLines, ...L.cbHeaven]));
  const opts = member ? [L.ywShopOpen, L.ywHourlyBye] : [L.cbLive, L.ywShopOpen, L.ywHourlyBye];
  const c = await dlg.choose(opts);
  if (!member && c === 0) { await dlg.say(pick(L.cbYes)); dlg.close(); busy = false; openSignup('signup'); return; }
  if (opts[c] === L.ywShopOpen) await ywShopLoop();
  else await dlg.say(pick(L.ywHourlyEnd));
  dlg.close(); busy = false;
}
/** 55차: 황혼에게 떨군 물건 찾기 — 하나씩 또는 한꺼번에, 원가의 30% */
async function hlostTalk() {
  const L = t();
  for (;;) {
    const h = state.hlost ?? {};
    const keys = Object.keys(h).filter((k) => h[k] > 0 && itemByKey(k));
    if (!keys.length) { await dlg.say(pick(L.hlostNone)); return; }
    const notes = () => hellState().notes;
    const all = keys.reduce((a, k) => a + hlostFee(itemByKey(k)) * h[k], 0);
    await dlg.say(pick(L.hlostShow).replace('{n}', String(hlostCount())));
    const labels = keys.map((k) => { const it = itemByKey(k); return `${it.name[lang()]}${h[k] > 1 ? ` ×${h[k]}` : ''} · ${L.hlostFee.replace('{c}', String(hlostFee(it)))}`; });
    const c = await dlg.choose([...labels, ...(keys.length > 1 ? [L.hlostAll.replace('{c}', String(all))] : []), L.hlostLater]);
    if (c < 0 || dlg.cancelled || c >= keys.length + (keys.length > 1 ? 1 : 0)) return;
    const pickKeys = c < keys.length ? [keys[c]] : keys;
    let paid = 0, got = 0;
    for (const k of pickKeys) {
      const it = itemByKey(k);
      const n = c < keys.length ? 1 : h[k];
      for (let i = 0; i < n; i++) {
        const fee = hlostFee(it);
        if (notes() < fee) break;
        hellState().notes -= fee; paid += fee; got++;
        h[k] -= 1; if (h[k] <= 0) delete h[k];
        addToBag(it);
      }
    }
    if (!got) { await dlg.say(pick(L.hlostPoor)); return; }
    ecoLog('spend', 'service', paid, true);
    save(state); updateHud(); renderQuick();
    await dlg.say(pick(L.hlostGive).replace('{n}', String(got)).replace('{c}', String(paid)));
    if (!hlostCount()) return;
  }
}
/** 55차 상품 창의 '대화하기': 세계마다 주인과 나누는 이야기 (묻기 탭을 대신한다) — 고르면 답하고, 다시 고른다. '그만'이면 물건 창으로 */
async function shopChat(hell: boolean, heaven: boolean) {
  const L = t();
  const C = L.shopChat;
  dlg.setPanel(null);
  await dlg.say(pick(heaven ? C.ywOpen : hell ? C.hwOpen : C.mhOpen));
  for (;;) {
    if (dlg.cancelled) return;
    if (hell) {
      const n = hlostCount();
      const c = await dlg.choose([n ? C.hwLostN.replace('{n}', String(n)) : C.hwLost, C.hwFloorQ, C.hwNotesQ, C.hwUpQ, C.hwWingQ, C.hwWhoQ, C.back]);
      if (c === 0) await hlostTalk();
      else if (c === 1) { const f = hellState().floor; const ls = C.hwFloor[Math.min(C.hwFloor.length, f) - 1] ?? C.hwFloor[0]; for (const line of ls) await dlg.say(line); }
      else if (c === 2) { for (const line of C.hwNotes) await dlg.say(line); }
      else if (c === 3) { for (const line of C.hwUp) await dlg.say(line); }
      else if (c === 4) await dlg.say(pick(C.hwWing));
      else if (c === 5) { const k = state.chatWho?.hell ?? 0; await dlg.say(C.hwWho[k % C.hwWho.length]); (state.chatWho ??= {}).hell = k + 1; save(state); }
      else return;
    } else if (heaven) {
      const c = await dlg.choose([C.ywDoQ, C.ywSanctQ, C.ywMoneyQ, C.ywRebirthQ, C.ywWhoQ, C.back]);
      if (c === 0) { for (const line of C.ywDo) await dlg.say(line); }
      else if (c === 1) { const used = state.statResetTrip === (state.heavenTrip ?? 1); for (const line of used ? C.ywSanctUsed : C.ywSanct) await dlg.say(line); }
      else if (c === 2) { for (const line of C.ywMoney) await dlg.say(line); }
      else if (c === 3) { for (const line of C.ywRebirth) await dlg.say(line); }
      else if (c === 4) { const k = state.chatWho?.heaven ?? 0; await dlg.say(C.ywWho[k % C.ywWho.length]); (state.chatWho ??= {}).heaven = k + 1; save(state); }
      else return;
    } else {
      const plain = (x: string) => x.replace(/^\p{Extended_Pictographic}\uFE0F?\s*/u, ''); // 대화 선택지에는 그림 글자 없이
      const c = await dlg.choose([plain(L.askDir), plain(L.askWork), C.mhTownQ, C.mhShopQ, C.mhCageQ, C.mhWhoQ, C.back]);
      if (c === 0) {
        await dlg.say(pick(C.mhDirAsk));
        const places = await nearbyPlaces();
        if (!places.length) { await dlg.say(C.mhDirNone); continue; }
        const p = await dlg.choose([...places.map((q) => q.label), L.askNever]);
        if (p >= 0 && p < places.length) {
          const q = places[p];
          await dlg.say(L.hwangDir.replace('{name}', q.name).replace('{dir}', q.dir).replace('{m}', String(q.m)));
          if (q.label === L.placeTools) await dlg.say(L.hwangToolsTip);
          pendingGuide = q.k;
          await dlg.say(L.hwangDirMark);
        }
      } else if (c === 1) { for (const line of L.hwangWork) await dlg.say(line); }
      else if (c === 2) { const h = bangkokClock().h, night = h >= 19 || h < 5; await dlg.say(pick(night ? C.mhTownNight : C.mhTownDay)); }
      else if (c === 3) { for (const line of C.mhShop) await dlg.say(line); }
      else if (c === 4) { for (const line of C.mhCage) await dlg.say(line); }
      else if (c === 5) { const k = state.chatWho?.real ?? 0; await dlg.say(C.mhWho[k % C.mhWho.length]); (state.chatWho ??= {}).real = k + 1; save(state); }
      else return;
    }
  }
}
/** 79차 로컬 날짜 열쇠 (하루 한 번짜리) */
const dayKey = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
/**
 * 79차: 우주새(미스 황) · 유황새(황혼)의 첫 마디 — 늘 하던 말 묶음에 때(아침 · 저녁 · 밤) · 다친 몸 · 도시 · 오랜만 · 지옥 층(그 층에서만 파는 물건 귀띔) ·
 * 노전 주머니 사정을 섞어 고른다. 방금 한 말은 다시 고르지 않는다
 */
function shopHello(hell: boolean): string {
  const L = t(), pool: string[] = [];
  const add = (lines: readonly string[] | undefined, w = 1) => { if (lines) for (let k = 0; k < w; k++) pool.push(...lines); };
  const hpR = (state.hp ?? maxHp()) / Math.max(1, maxHp());
  const seen = (state.shopSeenAt ??= {}), side = hell ? 'hell' : 'real';
  const away = seen[side] ? Date.now() - seen[side]! : 0;
  if (hell) {
    const h = hellState(), fl = L.hwHelloFloor[h.floor - 1];
    add(L.hwHello);
    if (fl) add([fl], 5); // 그 층의 물건 귀띔은 자주
    if (hpR < 0.35) add(L.hwHelloHurt, 4);
    if (h.notes < 50) add(L.hwHelloPoor, 3); else if (h.notes >= 200_000) add(L.hwHelloRich, 3);
    if (away > 3 * 864e5) add(L.hwHelloAway, 5);
  } else {
    const hr = bangkokClock().h; // 154차: 게임 시각
    add(L.hwangHello);
    if (hr >= 5 && hr < 11) add(L.hwangHelloMorning, 3); else if (hr >= 21 || hr < 5) add(L.hwangHelloNight, 3); else if (hr >= 17) add(L.hwangHelloEvening, 3);
    if (hpR < 0.35) add(L.hwangHelloHurt, 4);
    add(state.region === 'seoul' ? L.hwangHelloSeoul : L.hwangHelloBkk, 2);
    if (away > 3 * 864e5) add(L.hwangHelloAway, 5);
  }
  const cand = pool.filter((x) => x !== state.lastHello);
  const from = cand.length ? cand : pool;
  const line = from[Math.floor(Math.random() * from.length)] ?? (hell ? L.hwGreet : L.greetUsual);
  state.lastHello = line; seen[side] = Date.now(); save(state);
  return line;
}
async function talkToHwang() {
  busy = true;
  shop.lock(true);
  const L = t();
  const hell = inHell();
  const heaven = realm() === 'heaven'; // 48차: 천국의 같은 가게는 황색날개가 연다
  const money = () => (hell ? hellState().notes : state.wallet ?? 0);
  dlg.open({ name: heaven ? L.yellowWing : hell ? L.hwanghon : L.clerk, portrait: heaven ? 'yellow-wing' : hell ? 'hwanghon' : 'miss-hwang' });
  if (comebackGreet && !talkedThisVisit && !net.account()) {
    comebackGreet = false; talkedThisVisit = true;
    if (await comebackTalk(heaven ? 'heaven' : hell ? 'hell' : 'real')) { endTalk(); openSignup('signup'); return; }
  } else if (heaven) { if (!talkedThisVisit) await dlg.say(pick(L.ywShopGreet)); }
  else if (!talkedThisVisit && state.grudge) {
    // 20차: 지난번에 훔쳐 간 손님
    state.grudge = false;
    save(state);
    await dlg.say(hell ? L.hwGrudge : L.hwangGrudge);
  } else if (!talkedThisVisit) {
    if (hell) {
      // 53차: 세 가게 주인이 닮았다는 암시는 모두 지웠다 (서로를 묻는 말도 하지 않는다)
      if (!hellState().met) { hellState().met = true; save(state); await dlg.say(L.hwFirst); await dlg.say(L.hwGreet); }
      else await dlg.say(shopHello(true)); // 79차: 매번 다른 첫 마디
    }
    else if (!state.look || state.freshLife) {
      if (!openingGreeted) await dlg.say(L.greetFirst); // 62차: 오프닝에서 이미 인사했다
      await dlg.say(L.react[state.arrival!.kind]);
    } else await dlg.say(shopHello(false)); // 79차: 매번 다른 첫 마디
    // 이 세계의 우주새에 봉인해 둔 물건
    // 29차: 맡긴 물건(죽거나 다시 태어날 때 봉인된 것 포함)은 데스크 앞 보관 우리에 — 꺼낼 때는 앵무새가 수수료를 받는다
    // 89차: 우리에 맡긴 물건 알림은 처음 한 번은 꼭, 그 뒤로는 열 번에 한 번만 (말을 걸 때마다 들으면 지겹다)
    if (vaultOf(hell ? 'hell' : 'real')) {
      const seen = state.cageHintSeen ??= {};
      const key = hell ? 'hell' : 'real';
      if (!seen[key] || Math.random() < 0.1) { await dlg.say(hell ? L.cageHintHw : L.cageHintHwang); seen[key] = 1; save(state); }
    }
    // 38차: 끼고 있는 무기·방어구가 많이 닳았으면 철물점을 일러 준다 (현실만)
    if (!hell && Object.values(state.equip ?? {}).some((k) => { const it = k ? itemByKey(k) : null; return !!it && !it.hell && duraOf(k!) < duraMax(it) * 0.4; })) await dlg.say(L.hwangRepairHint);
  }
  talkedThisVisit = true;
  if (!heaven && lastBitDue()) await lastBit(hell); // 140차: 인사 뒤에 — 볏짚 · 둥지로 못 푼 마지막 1%
  const firstVisit = !hell && !heaven && !state.look && !state.hwangFirstDone; // 88차: 처음 온 손님 — 미스 황과 말해야 나갈 수 있다
  let bought = 0;
  if (!heaven) await cashbackTalk(hell); // 61차 후속: 우리 수수료 · 칸 늘리기로 쌓인 캐시백도 다음에 말을 걸면
  // 물건 고르기 → (소비품은 수량) → 사고 나면 한마디 뒤 다시 목록. '나가기'나 빈 곳을 누르면 말없이 끝
  let tab: ShopTab = 'goods';
  for (;;) {
    const picked = await pickItem(hell, tab, heaven);
    if (!picked) break;
    tab = picked.tab;
    if (picked.ask === 'talk') { await shopChat(hell, heaven); if (dlg.cancelled) break; continue; } // 55차: 대화하기
    const it = picked.it, name = it.name[lang()];
    if (picked.steal) {
      // 20차: 우주새에서 훔치기 — 미스 황(황혼)은 몹시 화를 내고 내쫓는다. 걸리면 밖에서 대식자가 기다린다
      const shelf = ITEMS.filter((x) => x.cat === it.cat && !x.store && !!x.hell === hell && onSale(x) && cityOk(x)).map((x) => ({ it: x, price: x.price }));
      const ok = trySteal(it, it.price, shelf);
      if (ok) await dlg.say(L.stealSlip.replace('{item}', name));
      for (const line of (ok ? (hell ? L.hwFury : L.hwangFury) : (hell ? L.hwCaught : L.hwangCaught))) await dlg.say(line); // 31차: 못 훔쳤으면 '가져가라'는 말 없이
      state.grudge = true;
      if (!ok || trait() === 'excon') pendingEater = true; // 122차 전과자: 훔치기만 해도
      save(state);
      renderHud();
      endTalk();
      leaveShop();
      return;
    }
    if (picked.sell) {
      const unit = sellPrice(it);
      const have = sellFree(it.key);
      if (have <= 0) continue;
      const n = await askQty(sellShow(it), unit, have, 'sell'); // 130차: 하나여도 한 번 묻는다
      if (n <= 0 || sellFree(it.key) < n) continue;
      sellTake(it.key, n);
      if (hell) hellState().notes += unit * n; else state.wallet = (state.wallet ?? 0) + unit * n;
      ecoLog('earn', 'sell', unit * n, hell);
      save(state);
      renderHud();
      await dlg.say(L.sold.replace('{item}', sellShow(it).name[lang()]).replace('{n}', String(n)).replace('{p}', priceText(unit * n, hell)));
      continue;
    }
    if (money() < it.price) { await dlg.say(heaven ? L.ywShopNoMoney : hell ? L.hwNoMoney : L.noMoney); continue; }
    if (it.one && (state.bag?.[it.key] ?? 0) >= 1) { await dlg.say(t().oneOnly.replace('{item}', name)); continue; } // 79차
    // 회복하는 물건은 몇 개 살지 고른다
    const most = it.one ? 1 : Math.min((it.cat === 'weapon' || it.cat === 'armor') && !isAmmo(it) ? 9 : 99, Math.floor(money() / it.price));
    const n = needsConfirm(it) ? await askQty(it, it.price, most, 'buy') : 1; // 29차: 장비도 한 번 더 (누르자마자 돈이 사라지지 않게)
    if (n <= 0) continue;
    if (n === 1) {
      // 지옥에서 무기를 사는 건 당연한 일: '그걸로 뭘 하시려고요'는 현실에서만
      const line = heaven ? (it.cat === 'armor' ? L.ywShopPickArmor : L.ywShopPickGoods) : it.cat === 'weapon' ? (hell ? L.pickGoods : L.pickWeapon) : it.cat === 'armor' ? L.pickArmor : L.pickGoods;
      await dlg.say(line.replace('{item}', name).replace('{iyo}', iyo(name)));
    }
    if (hell) hellState().notes -= it.price * n;
    else state.wallet = (state.wallet ?? 0) - it.price * n;
    ecoLog('spend', 'shop', it.price * n, hell);
    shopSpend(it.price * n, hell); // 61차 후속 캐시백
    for (let k = 0; k < n; k++) addToBag(it);
    bought += n;
    save(state);
    renderHud();
    await dlg.say(n > 1 ? L.boughtN.replace('{item}', name).replace('{n}', String(n)) : L.bought.replace('{item}', name));
    if (!heaven) await cashbackTalk(hell);
  }
  // 88차: 처음 온 손님이 아무것도 사지 않고 돌아서면 미스 황이 한마디 — 이 말을 들어야 밖으로 나갈 수 있다
  if (firstVisit) {
    if (!bought) {
      const cheap = Math.min(...ITEMS.filter((x) => !x.hell && !x.heaven && !x.store && x.cat === 'goods' && x.price > 0 && cityOk(x)).map((x) => x.price));
      dlg.open({ name: L.clerk, portrait: 'miss-hwang' });
      for (const line of money() < cheap ? L.hwangBroke : L.hwangNoBuy) await dlg.say(line);
    }
    state.hwangFirstDone = true; save(state);
  }
  endTalk();
}

/** 61차 후속 캐시백: 현실 우주새는 ₩10,000,000(=밧 250,000)마다, 지옥 유황새는 1,000,000노전마다 2%를 은행 계좌로 */
const CB_REAL = 10_000_000 / 40, CB_HELL = 1_000_000, CB_RATE = 0.02;
function shopSpend(n: number, hell: boolean) {
  if (realm() === 'heaven' || n <= 0) return;
  const cb = (state.cb ??= { real: 0, hell: 0 });
  const T = hell ? CB_HELL : CB_REAL;
  if (hell) cb.hell += n; else cb.real += n;
  while ((hell ? cb.hell : cb.real) >= T) {
    const back = Math.round(T * CB_RATE);
    if (hell) { cb.hell -= T; hellState().bank = (hellState().bank ?? 0) + back; cb.owedHell = (cb.owedHell ?? 0) + back; }
    else { cb.real -= T; state.bank = (state.bank ?? 0) + back; cb.owedReal = (cb.owedReal ?? 0) + back; }
    ecoLog('earn', 'cashback', back, hell);
  }
}
/** 돌려준 돈이 있으면 가게 주인이 한마디 (미스 황 / 황혼) */
async function cashbackTalk(hell: boolean) {
  const cb = state.cb, L = t();
  const owed = hell ? cb?.owedHell : cb?.owedReal;
  if (!cb || !owed) return;
  if (hell) delete cb.owedHell; else delete cb.owedReal;
  save(state);
  for (const line of hell ? L.cashHell : L.cashReal) await dlg.say(line);
  toast(L.cashToast.replace('{p}', priceText(owed, hell)), 'good');
}

/** 유황새의 대부업자 베스크: 22차 — 최대 1000닢, 갚을 땐 두 배. 빚이 남으면 미납귀가 따라다닌다 */
const DEBT_MAX = 1000;
async function talkToBesk() {
  busy = true;
  shop.lock(true);
  const L = t();
  const h = hellState();
  const debt = () => state.debt ?? 0;
  dlg.open({ name: L.besk, portrait: 'besk', exit: true });
  if (debt() > 0) await dlg.say(L.beskOwe.replace('{n}', String(debt())));
  else { await dlg.say(L.beskGreet); await dlg.say(L.beskTerms); }
  const room = Math.floor((DEBT_MAX * 2 - debt()) / 2); // 더 빌릴 수 있는 원금
  const amounts = [...new Set([50, 200, 500, DEBT_MAX].map((n) => Math.min(n, room)))].filter((n) => n > 0);
  const opts = amounts.map((n) => L.beskBorrow.replace('{n}', String(n)));
  // 44차: 빌린 지 1분 안이면 원금만 돌려주고 없던 일로 (가장 최근 것부터 · 들고 있는 노전으로)
  const now = Date.now();
  const fresh = (state.loans ?? []).filter((x) => now - x.at < 60_000);
  const undo = fresh.reduce((a, x) => a + x.n, 0);
  if (undo > 0) opts.push(L.beskUndo.replace('{n}', String(undo)).replace('{s}', String(Math.max(1, Math.ceil((60_000 - (now - Math.min(...fresh.map((x) => x.at)))) / 1000)))));
  const iRepay = opts.length;
  if (debt() > 0) opts.push(L.beskRepay.replace('{n}', String(debt())));
  opts.push(L.beskNo);
  const c = await dlg.choose(opts);
  if (undo > 0 && c === amounts.length) {
    const still = (state.loans ?? []).filter((x) => Date.now() - x.at < 60_000);
    const back = still.reduce((a, x) => a + x.n, 0);
    if (back <= 0) await dlg.say(L.beskUndoLate);
    else if (h.notes < back) await dlg.say(L.beskUndoPoor.replace('{n}', String(back)));
    else {
      h.notes -= back;
      ecoLog('spend', 'loan', back, true);
      state.debt = Math.max(0, debt() - back * 2);
      state.loans = (state.loans ?? []).filter((x) => !still.includes(x));
      save(state);
      renderHud();
      await dlg.say(L.beskUndone.replace('{n}', String(back)));
    }
  } else if (c >= 0 && c < amounts.length) { // 36차: ✕로 그만두면 −1 — 빌린 것도 갚은 것도 없다
    const n = amounts[c];
    h.notes += n;
    ecoLog('earn', 'loan', n, true);
    state.debt = debt() + n * 2;
    state.loans = [...(state.loans ?? []).filter((x) => Date.now() - x.at < 60_000), { n, at: Date.now() }];
    save(state);
    renderHud();
    await dlg.say(L.beskLent.replace('{n}', String(n)).replace('{m}', String(state.debt)));
  } else if (debt() > 0 && c === iRepay) {
    if (h.notes <= 0) await dlg.say(L.beskEmpty);
    else {
      const pay = Math.min(h.notes, debt());
      h.notes -= pay;
      ecoLog('spend', 'loan', pay, true);
      state.debt = debt() - pay;
      save(state);
      renderHud();
      await dlg.say(state.debt > 0 ? L.beskPart.replace('{n}', String(pay)).replace('{m}', String(state.debt)) : L.beskPaid);
    }
  }
  endTalk();
}

/** 귀신: 미스 황은 나를 보지 못한다. 앵무새가 갑자기 말을 하고 현실로 돌려보낸다 */
async function ghostParrot() {
  const L = t();
  busy = true;
  shop.lock(true);
  shop.crest(true);
  dlg.open({ name: L.parrot, portrait: 'parrot' });
  for (const line of L.ghostParrot) await dlg.say(line);
  dlg.close();
  shop.crest(false);
  shop.lock(false);
  busy = false;
  rebirthFrom('ghost');
}

// ───────── 116차 일자리 · 피로 누적 · 굶주림 · 노숙 · 볏짚 ─────────
/** 170차 도시 시급: 그 나라 최저임금 ÷ 방콕 기준 시급 (방콕 기준 시급 표에 곱하는 수)
 *  파리 = 프랑스 SMIC 시간당 €12.31 (2026-06-01부터) · 홍콩 = 법정 최저임금 HK$43.1 (2026-05-01부터) · 서울 = ₩10,320 (SEOUL_WAGE) */
const PARIS_WAGE = 12.31 / EUR_RATE / WAGE_PER_HOUR;
const HK_WAGE = 43.1 / HKD_RATE / WAGE_PER_HOUR;
const jobMul = (city?: string) => (city === 'paris' ? PARIS_WAGE : city === 'hk' ? HK_WAGE : city === 'seoul' ? SEOUL_WAGE : 1); // 164차 파리 · 홍콩도 서울 쪽이던 것 → 170차: 그 나라 최저임금
/** 지금 서 있는 거리 (건물 안이면 바깥 거리) */
function outerZone(): Zone | null { return world?.zone.interior ? street?.zone ?? null : world?.zone ?? null; }
function isMyJob(z: Zone, b: Building) { const j = state.job; return !!j && j.z === z.id && j.i0 === b.i0 && j.j0 === b.j0; }
function jobOptFor(k: number): { post?: { lo: number; hi: number }; mine?: { wage: number } } | null {
  const z = outerZone(), b = z?.buildings[k];
  if (!z || !b || realm() !== 'real') return null;
  if (isMyJob(z, b)) return { mine: { wage: state.job!.wage } };
  const po = postingAt(z.id, b, jobMul(z.city));
  return po ? { post: { lo: po.lo, hi: po.hi } } : null;
}
/** 지금 방이 내 일터인가 (사장에게 말을 걸면 퇴사를 묻는다) */
function isEmployerRoom() {
  const info = world?.zone.interior, z = street?.zone;
  if (!info || !z || !state.job || realm() !== 'real') return false;
  const b = z.buildings[info.from.b];
  return !!b && isMyJob(z, b);
}
/** 하루를 다 채우지 않고 오래 손을 놓았으면 새 날로 — 쌓인 몫을 준다 */
function jobRollDay() {
  const j = state.job; if (!j) return;
  if (j.sec > 0 && Date.now() - j.last > DAY_GAP_MS) {
    const n = j.owed; j.owed = 0; j.sec = 0; j.ot = false;
    if (n >= 0.01) payJob(n, t().jobDayPaid);
    save(state);
  }
}
/** 일당을 지갑으로 (외국인은 취업 허가 수수료를 뗀다 — 98차) */
function payJob(n: number, line: string) {
  if (n < 0.01) return;
  const L = t();
  if (foreignHere() && trait() !== 'interpreter') { // 122차 통역사: 외국에서도 수수료를 떼지 않는다
    const got = Math.floor(n * FOREIGN_WAGE * 100) / 100, fee = Math.round((n - got) * 100) / 100;
    state.wallet = (state.wallet ?? 0) + got;
    ecoLog('earn', 'work', got); ecoLog('spend', 'fee', fee);
    toast(L.wageForeign.replace('{n}', moneyText(got)).replace('{f}', moneyText(fee)), 'good');
  } else {
    state.wallet = (state.wallet ?? 0) + n;
    ecoLog('earn', 'work', n);
    toast(line.replace('{n}', moneyText(n)), 'good');
  }
  updateHud();
}
function jobStartAt(k: number): { drain: number } | null {
  const L = t();
  if (k === AIRPORT_K) { if (world?.zone.interior?.kind !== 'airport' || !isMyAirportJob(hereCity())) return null; } // 122차 공항 지상직
  else { const z = outerZone(), b = z?.buildings[k]; if (!z || !b || !isMyJob(z, b)) return null; }
  jobRollDay();
  const j = state.job!;
  const off = (state.jobOff ?? 0) - Date.now();
  if (j.ot && j.sec < 1 && off <= 0) j.ot = false; // 닫힌 시간이 이미 지났으면 연달아 일하기가 아니다
  if (!j.ot && off > 0) { toast(L.jobOff.replace('{m}', String(Math.ceil(off / 60000)))); return null; }
  if ((state.fatigue ?? 0) >= FATIGUE_WORK_MAX) { toast(L.jobTired.replace('{p}', String(Math.round((state.fatigue ?? 0) * 100))), 'evil'); return null; } // 너무 지쳤다 — 먼저 자야 한다
  if (j.ot && j.sec < 1) toast(L.jobOt, 'evil');
  j.grace = rollGrace(); delete j.leave; // 170차 후속: 출근했다 — 해고까지 다시 3~7일 · 휴가 알림은 지난 것
  return { drain: j.drain };
}
let jobSaveT = 0;
/** 154차: 일하는 동안 피로가 쌓이는 배수 — 하루 8시간을 꽉 채우면 업종의 몫(j.fat)만큼 쌓이게 (연달아 일하기는 두 배) */
function jobFatMul() { const j = state.job; if (!j) return 1; return Math.max(0.2, Math.min(3, j.fat / ((FAT_PER_H * SHIFT_SEC) / 3600))) * (j.ot ? OT_FAT_MUL : 1); }
function jobTickWork(dt: number): 'go' | 'done' | 'none' {
  const j = state.job; if (!j) return 'none';
  const L = t();
  j.sec += dt; j.last = Date.now();
  j.owed += (j.wage / JOB_HOUR_SEC) * dt;
  // 154차: 일하는 동안의 피로는 1초마다 몸의 눈금이 쌓는다 (jobFatMul — 업종의 고됨 · 연달아 일하기 · 냉난방이 약한 가게는 기온으로)
  if ((state.fatigue ?? 0) >= FATIGUE_CAP - 1e-6 && j.sec < SHIFT_SEC) { toast(L.jobTired.replace('{p}', String(Math.round((state.fatigue ?? 0) * 100))), 'evil'); save(state); return 'none'; } // 쓰러지기 직전 — 손을 놓는다 (받을 돈은 남는다)
  if (j.sec >= SHIFT_SEC) { // 하루 8시간을 채웠다: 일당 · 16시간(현실 80분) 문이 닫힌다 · 연달아 일했으면 피로 30% 더
    const n = j.owed; j.owed = 0; j.sec = 0;
    payJob(n, L.jobDone);
    if (j.kind === 'airport') { // 122차 공항: 8시간을 채우면 회사가 왕복 택시비를 내준다 (수수료 없이)
      const fare = 2 * CAB_FARE[(j.city === 'seoul' || j.city === 'hk' || j.city === 'paris' ? j.city : 'bkk') as City];
      state.wallet = (state.wallet ?? 0) + fare; ecoLog('earn', 'work', fare);
      setTimeout(() => toast(TRAIT_TX[lang()].airportFare.replace('{n}', moneyText(fare)), 'good'), 700);
    }
    if (j.ot) { state.fatigue = Math.min(FATIGUE_CAP, (state.fatigue ?? 0) + OT_END_FAT); setTimeout(() => toast(L.jobDoneOt, 'evil'), 900); }
    j.ot = false;
    state.jobOff = Date.now() + OFF_MS;
    save(state); lockTick();
    return 'done';
  }
  jobSaveT -= dt;
  if (jobSaveT <= 0) { jobSaveT = 4; save(state); lockTick(); }
  return 'go';
}
/** 문자 한 통 (휴대전화 문자 탭에 남고, 화면 위에 잠깐) */
function smsIn(from: string, body: string, at = Date.now(), quiet = false) {
  const ph = (state.phone ??= {});
  (ph.texts ??= []).push({ from, body, at });
  ph.texts.sort((a, b) => a.at - b.at); // 170차 후속: 지난 일(해고 문자)은 그때 시각으로
  if (ph.texts.length > 60) ph.texts.splice(0, ph.texts.length - 60);
  save(state);
  phoneReload?.();
  if (quiet) return;
  const L0 = t(), open = !!document.querySelector('.sp-wrap') && phoneTab === 'text' && phoneThread === 'n:' + (L0.phoneWho[from as keyof typeof L0.phoneWho] ?? from);
  if (!open) toast(`📱 ${from} · ${body}`); // 170차 후속: 그 대화를 보고 있으면 말풍선만 (같은 말을 두 번 띄우지 않는다)
  sfx.chime();
  renderHud();
}
// ── 170차 후속 일자리 규칙: 근무 안내 · 문자로 휴가 알리기 · 오래 안 나오면 해고 · 나라를 옮기면 · 죽으면 퇴사 (남은 급여는 그 나라 통장으로)
const DAY_MS = 864e5;
/** 171차: ' · '로 나뉜 덩어리 안의 띄어쓰기를 줄이 바뀌지 않는 공백으로 (근무 줄 '가게 · 0/8시간 · 받을 돈 €14' 이 덩어리째 넘어가게) */
const keepChunks = (s: string) => s.split(' · ').map((p) => p.replace(/ /g, '\u00a0')).join(' · ');
/** 마지막 출근부터 해고될 수 있기까지 (현실 3~7일) */
const rollGrace = () => (3 + Math.random() * 4) * DAY_MS;
/** 열린 휴대전화 문자 화면을 다시 그린다 (답장이 오면) */
let phoneReload: (() => void) | null = null;
/** 그 나라 은행 통장에 넣는다 (지금 나라 통장이면 state.bank · 아니면 banks) */
function bankPut(city: BankCity, n: number) {
  syncBank(state);
  if (city === state.bankAt) state.bank = (state.bank ?? 0) + n;
  else { const b = (state.banks ??= {}); b[city] = (b[city] ?? 0) + n; }
}
/** 일자리가 끝났다 — 사장의 문자 한 통 · 남은 급여는 그 나라 은행 통장으로 */
function jobEnd(why: 'moved' | 'fired' | 'firedLeave' | 'death', at = Date.now()) {
  const j = state.job; if (!j) return;
  const W = X170w[lang()], owed = j.owed >= 0.01 ? j.owed : 0;
  if (why !== 'death' && world?.isWorkingInside) world.stopWorkInside();
  delete state.job;
  if (why !== 'death') { (state.jobBan ??= {})[`${j.z}:${j.i0},${j.j0}`] = Date.now() + BAN_MS; }
  if (owed) { bankPut(j.bk ?? bankCityOf(j.city, state.bankAt), owed); ecoLog('earn', 'work', owed); }
  smsIn(j.name, W[why].replace('{shop}', j.name) + (owed ? W.pay.replace('{n}', cashText(owed, j.city)) : ''), at, why === 'death'); // 죽음: 죽음 창 위로 알림을 띄우지 않는다
  save(state);
}
/** 1분마다 · 켤 때 · 나라를 옮긴 뒤: 다른 나라에 와 있으면 퇴사 · 오래 안 나왔으면 해고될 수 있다 (휴가를 알렸으면 덜) */
function jobWatch() {
  const j = state.job;
  if (!j || realm() !== 'real' || state.crusade || busy) return;
  if ((j.city || 'bkk') !== (state.region ?? 'bkk')) { jobEnd('moved'); return; }
  if (world?.isWorkingInside) return; // 일하는 중 (마지막 출근이 곧 새로 적힌다)
  j.grace ??= rollGrace();
  const due = j.last + j.grace;
  if (Date.now() < due) return;
  const lv = j.leave && j.leave.at >= j.last ? j.leave : null;
  if (Math.random() < (lv ? (lv.ok ? 0.2 : 0.45) : 0.85)) { jobEnd(lv ? 'firedLeave' : 'fired', due); return; }
  j.grace += (1 + Math.random()) * DAY_MS; // 이번엔 넘어갔다 — 하루 이틀 더 기다려 본다
  save(state);
}
/** 문자로 휴가를 알린다 (지난 출근 뒤 한 번) — 사장의 답장은 좋게도 나쁘게도 */
function leaveNotice(): boolean {
  const j = state.job; if (!j || (j.leave && j.leave.at >= j.last)) return false;
  const W = X170w[lang()], ok = Math.random() < 0.6, name = j.name;
  j.leave = { at: Date.now(), ok };
  const ph = (state.phone ??= {}); (ph.texts ??= []).push({ from: name, body: pick(W.leaveOut), at: Date.now(), seen: true, out: true });
  save(state);
  setTimeout(() => { if (state.job?.name === name) smsIn(name, pick(ok ? W.leaveYes : W.leaveNo)); }, 2500 + Math.random() * 4000);
  return true;
}
/** 116차 구인 공고 창: 가게 · 하는 일 · 시급 폭 · 근무 시간 · 몸에 드는 값 → 지원하기 */
/** 122차: 공항(가상 건물 −8)도 가게와 같은 공고 · 지원 · 출근 흐름을 쓰게 — 공고를 붙인 곳 하나를 한 꼴로 */
const AIRPORT_K = -8;
const isMyAirportJob = (city: string) => state.job?.z === airportKey(city);
interface JobTarget { zid: string; i0: number; j0: number; key: string; city: string; mul: number; po: { lo: number; hi: number; kind: JobKind }; pl: Lang; name: (l: Lang) => string; role: (l: Lang) => string }
function jobTarget(k: number): JobTarget | null {
  if (k === AIRPORT_K) {
    if (world?.zone.interior?.kind !== 'airport') return null;
    const city = hereCity(), mul = jobMul(city), po = airportPosting(city, mul);
    if (!po) return null;
    return { zid: airportKey(city), i0: AIRPORT_K, j0: AIRPORT_K, key: `${airportKey(city)}:${AIRPORT_K},${AIRPORT_K}`, city, mul, po, pl: city === 'seoul' ? 'ko' : city === 'hk' || city === 'paris' ? 'en' : 'th', name: (l) => dictFor(l).airportOf[city], role: () => '' }; // 하는 일은 위 꼬리표(공항 지상직)에 한 번만
  }
  const z = outerZone(), b = z?.buildings[k];
  if (!z || !b) return null;
  const mul = jobMul(z.city), po = postingAt(z.id, b, mul);
  if (!po) return null;
  // 120차: 공고는 그 가게가 붙인 종이 — 그 나라 말로만 (서울 한국어 · 방콕 태국어 · 홍콩 영어)
  const pl: Lang = cityOfZone(z) === 'seoul' ? 'ko' : cityOfZone(z) === 'hk' || cityOfZone(z) === 'paris' ? 'en' : 'th'; // 164차 파리 공고는 영어로 (프랑스어는 게임 언어에 없다)
  return { zid: z.id, i0: b.i0, j0: b.j0, key: bKey(z.id, b), city: z.city ?? 'bkk', mul, po, pl, name: (l) => buildingName(b, l), role: (l) => buildingSub(b, l).replace(/\s*·?\s*\+\d+$/, '') }; // '+2'(같은 건물의 다른 가게 수)는 뺀다
}
/** 122차 특성이 이 공고에 미치는 것 (내 말로 한 줄) — 없으면 '' */
function jobTraitNote(kind: JobKind): string {
  const tk = trait(), m = wageMul(tk, kind), p = hireP(tk, PASS_P, kind), nm = traitName(tk), TT = TRAIT_TX[lang()];
  if (tk === 'devil') return `${TT.row} · ${nm}: ${TT.devilJob}`;
  const parts: string[] = [];
  if (m !== 1) parts.push(`${m > 1 ? '+' : '−'}${Math.round(Math.abs(m - 1) * 100)}%`);
  if (p >= 1) parts.push(X124[lang()].sureHire); // 124차 의사
  else if (p !== PASS_P) parts.push(`1/${Math.round(1 / p)}`);
  return parts.length ? `${TT.row} · ${nm}: ${parts.join(' · ')}` : '';
}
function openJobPost(k: number) {
  const L = t(), tg = jobTarget(k);
  if (!tg) return;
  // 120차: 공고는 그 가게가 붙인 종이 — 그 나라 말로만 (서울 한국어 · 방콕 태국어 · 홍콩 영어). 몸에 드는 값 · 지원 단추는 내 말로
  const { po, mul, pl } = tg, PL = dictFor(pl);
  const name = tg.name(pl), key = tg.key, now = Date.now();
  const mid = (po.lo + po.hi) / 2 / mul;
  closeMenus();
  document.querySelector('.store-panel')?.remove();
  const el = document.createElement('div');
  el.className = 'store-panel shop-menu job-panel';
  el.innerHTML = `<div class="menu-head"><b></b><button class="menu-close">✕</button></div>
    <div class="jp-top"><span class="jp-tag"></span><h3></h3><p class="jp-role"></p></div>
    <p class="jp-desc"></p>
    <ul class="jp-facts"><li class="jp-wage"></li><li class="jp-shift"></li><li class="jp-cost"></li><li class="jp-real"></li></ul>
    <p class="jp-note"></p>
    <p class="jp-trait"></p>
    <p class="jp-block"></p>
    <button class="primary jp-go"></button>`;
  const q = <T extends Element>(sel: string) => el.querySelector(sel) as T;
  q<HTMLElement>('.menu-head b').textContent = L.jobPanelTitle;
  (q<HTMLButtonElement>('.menu-close')).onclick = () => el.remove();
  q<HTMLElement>('.jp-tag').textContent = PL.jobTitleOf[po.kind];
  q<HTMLElement>('h3').textContent = name;
  q<HTMLElement>('.jp-role').textContent = tg.role(pl);
  q<HTMLElement>('.jp-desc').textContent = PL.jobDescOf[po.kind];
  q<HTMLElement>('.jp-wage').textContent = PL.jobWage.replace('{lo}', moneyText(po.lo)).replace('{hi}', moneyText(po.hi));
  q<HTMLElement>('.jp-shift').textContent = PL.jobShift.replace(/\s*\([^)]*\)/g, ''); // 공고엔 이 세계의 시간만 — 실제 시간은 아래 내 말로
  q<HTMLElement>('.jp-real').textContent = L.jobReal;
  for (const sel of ['.jp-top', '.jp-desc', '.jp-wage', '.jp-shift']) q<HTMLElement>(sel).lang = pl; // 글꼴이 그 나라 글자를 고르게
  q<HTMLElement>('.jp-cost').textContent = L.jobCost.replace('{hp}', String(Math.round(drainOf(mid) * 100))).replace('{fat}', String(Math.round(JOBS[po.kind].fat * 100)));
  q<HTMLElement>('.jp-note').textContent = L.jobCostNote;
  { const tn = jobTraitNote(po.kind), te = q<HTMLElement>('.jp-trait'); te.textContent = trait() === 'devil' ? '' : tn; te.hidden = !te.textContent; } // 122차: 특성 (악마는 아래 막힘 줄에 한 번만)
  const go = q<HTMLButtonElement>('.jp-go'); go.textContent = L.jobApply;
  const ban = state.jobBan?.[key] ?? 0, tried = state.jobTry?.[key] === postHour(now);
  const block = trait() === 'devil' ? TRAIT_TX[lang()].devilJob : state.job ? L.jobBusy.replace('{shop}', state.job.name) : ban > now ? L.jobBanned.replace('{h}', String(Math.ceil((ban - now) / 3600e3))) : tried ? L.jobTried : '';
  q<HTMLElement>('.jp-block').textContent = block;
  go.disabled = !!block;
  go.onclick = () => { el.remove(); applyJob(k); };
  document.body.appendChild(el);
}
/** 지원 → 잠시 뒤 문자로 합격 · 탈락 (셋에 하나) · 합격하면 시급이 공고의 폭 안에서 정해진다 */
function applyJob(k: number) {
  const L = t(), tg = jobTarget(k);
  if (!tg || state.job || trait() === 'devil') return;
  const { mul, po } = tg;
  const name = tg.name(lang()), key = tg.key, hour = postHour();
  (state.jobTry ??= {})[key] = hour;
  for (const [kk, v] of Object.entries(state.jobTry)) if (v < hour - 1) delete state.jobTry[kk];
  save(state);
  toast(L.jobSent);
  const zid = tg.zid, i0 = tg.i0, j0 = tg.j0, kind: JobKind = po.kind, city = tg.city;
  setTimeout(() => {
    if (state.job) return;
    const li = lang();
    if (Math.random() >= hireP(trait(), PASS_P, kind)) { smsIn(name, withItem(pick(FAIL_TXT[li]).replace(/\{shop\}/g, '{item}'), name)); return; } // 122차: 잉여 인간은 열에 하나
    const base = Math.round((po.lo + Math.random() * (po.hi - po.lo)) * 100) / 100;
    const wage = Math.round(base * wageMul(trait(), kind) * 100) / 100; // 122차 특성: 엑셀 · 당일 근무 · 엘리트 · 잉여 · 간호조무사
    const ot = (state.jobOff ?? 0) > Date.now(); // 닫힌 동안 새로 붙었다 — 바로 일할 수 있지만 몸이 더 상한다
    state.job = { z: zid, i0, j0, k, name, kind, wage, drain: drainOf(base / mul), fat: JOBS[kind].fat, owed: 0, sec: 0, last: Date.now(), ot, city, grace: rollGrace(), bk: bankCityOf(state.region, state.bankAt) }; // 몸에 드는 값은 일 자체의 시급으로
    save(state);
    smsIn(name, withItem(pick(PASS_TXT[li]).replace(/\{shop\}/g, '{item}'), name).replace('{w}', moneyText(wage)));
    setTimeout(() => { if (state.job?.name === name) smsIn(name, pick(X170w[lang()].rules).replace('{shop}', name)); }, 2600); // 170차 후속: 하루 8시간 · 휴가는 미리 문자로
  }, 1300 + Math.random() * 1500);
}
/** 퇴사: 묻고 → 사장의 말(고마움 · 붙잡음 · 욕) → 남은 일당 (다섯에 하나는 떼먹는다) · 그 가게는 24시간 다시 받지 않는다 */
async function jobQuitTalk() {
  const j = state.job;
  if (!j || busy || dlg.isOpen) return;
  const L = t(), li = lang();
  busy = true;
  dlg.open({ name: '', monologue: true });
  await dlg.say(withItem(L.jobQuitAsk, j.name).replace('{owed}', j.owed >= 0.01 ? L.jobQuitOwed.replace('{n}', moneyText(j.owed)) : ''));
  const c = await dlg.choose([L.jobQuitYes, L.jobQuitNo]);
  dlg.close();
  if (c !== 0) { busy = false; return; }
  const owed = j.owed;
  // 118차: 게임 한 시간(5분)도 채우지 않았으면 둘에 하나는 투덜거리며 일당을 주지 않는다 (싸움은 없다) — 그 밖에는 다섯에 하나 떼먹고 칼을 든다
  const short = owed >= 0.01 && (j.sec ?? 0) < JOB_HOUR_SEC && Math.random() < 0.5;
  const stiff = !short && owed >= 0.01 && Math.random() < 0.2;
  const mood = stiff ? 'stiff' : (['thanks', 'why', 'curse'] as const)[Math.floor(Math.random() * 3)];
  dlg.open({ name: `${j.name} · ${L.jobBoss}` });
  await dlg.say(pick(short ? SHORT_TXT[li] : QUIT_TXT[mood][li]));
  dlg.close(); busy = false;
  (state.jobBan ??= {})[`${j.z}:${j.i0},${j.j0}`] = Date.now() + BAN_MS;
  for (const [kk, v] of Object.entries(state.jobBan)) if (v < Date.now()) delete state.jobBan[kk];
  delete state.job;
  if (short) toast(L.jobQuitShort.replace('{n}', moneyText(owed)));
  else if (stiff) { toast(L.jobQuitStiff.replace('{n}', moneyText(owed)), 'evil'); ecoLog('spend', 'theft', 0); world?.stiffBoss(owed); }
  else if (owed >= 0.01) payJob(owed, L.jobQuitPaid);
  else toast(L.jobQuitDone);
  if (world?.isWorkingInside) world.stopWorkInside();
  save(state); renderHud();
}
/** 170차 후속: 일을 중간에 멈췄다 — 사장이 받을 돈을 장부에 단다고 말하고, 언제 받는지 한 줄 (예전엔 말없이 나와 '보상 없이 끝났다'로 보였다) */
async function workStopTalk(leave: boolean) {
  const j = state.job;
  if (!j || busy || dlg.isOpen) { if (leave) leaveInterior(); return; }
  const X = X170j[lang()], owed = j.owed >= 0.01;
  busy = true;
  dlg.open({ name: `${j.name} · ${t().jobBoss}` });
  await dlg.say(owed ? pick(X.stopLines).replace('{n}', moneyText(j.owed)) : pick(X.stopNone));
  dlg.close(); busy = false;
  if (owed) toast(X.stopNote, undefined, 6000);
  if (leave) leaveInterior();
}
/** 내 일터 사장에게 말을 걸었다: 퇴사 · 가게 이용 */
async function bossTalk() {
  const j = state.job; if (!j || busy) return;
  const L = t();
  busy = true;
  dlg.open({ name: `${j.name} · ${L.jobBoss}`, exit: true });
  const c = await dlg.choose([L.jobQuitOpt, L.jobUseShop, L.jobTalkBye]);
  dlg.close(); busy = false;
  if (c === 0) void jobQuitTalk();
  else if (c === 1) clerkTalk(true);
}
// ── 피로 누적 · 굶주림 · 쉬기
/** 음식인가 (약 · 붕대 · 맹물 · 편지는 아니다) */
const NOT_FOOD = new Set(['bandage', 'plaster', 'painkiller', 'firstaid', 'hbandage', 'hsalve', 'hstitch', 'hbitter', 'featherbalm', 'h13letter', 'water', 'hmurky', 'hboiled', 'lethe', 'ethwater', 'saline', 'stimpill']); // 154차 각성제는 약
function isFood(it: ItemDef | null | undefined) { return !!it && it.cat === 'goods' && (it.heal ?? 0) > 0 && !NOT_FOOD.has(it.key) && !DRINK.has(it.key) && !it.use; } // 153차: 마실 것은 음식이 아니다 (탈수를 푼다)
/** 153차: 마실 것 (물 · 음료 · 지옥의 물) */
function isDrink(it: ItemDef | null | undefined) { return !!it && it.cat === 'goods' && DRINK.has(it.key) && !it.use; }
/** 153차: 지금 세계에서 마실 수 있는 것 (가장 싼 것부터 · water면 맹물 쪽을 먼저 — 갈증에 마시고 몸에 뿌린다) */
function drinkKey(water = false): string | null {
  let best: string | null = null, bp = Infinity;
  for (const [k, n] of Object.entries(state.bag ?? {})) { if (!(n > 0)) continue; const it = itemByKey(k); if (!isDrink(it) || !worldOk(it!)) continue; const pr = it!.price + (water && !WATERISH.has(k) ? 1e7 : 0); if (pr < bp) { best = k; bp = pr; } }
  return best;
}
/** 지금 세계에서 먹을 수 있는 음식 (가장 싼 것부터) */
function foodKey(): string | null {
  let best: string | null = null, bp = Infinity;
  for (const [k, n] of Object.entries(state.bag ?? {})) { if (!(n > 0)) continue; const it = itemByKey(k); if (isFood(it) && worldOk(it!) && !vegBlocked(it) && it!.price < bp) { best = k; bp = it!.price; } } // 122차: 채식주의자는 채식만
  return best;
}
/** 116차: 접속한 시간 기준으로 끼니마다 음식 하나 · 117차: 간격 · 단계는 관리자가 고친다 (gamecfg hungerCfg) */
const hungerOn = () => { const r = realm(); return (r === 'real' || r === 'hell') && !state.crusade && !!state.look && hungerCfg().on; };
/** 117차: '2시간' · '90분'처럼 */
function durText(sec: number) { const L = t(), m = Math.round(sec / 60); return m % 60 === 0 ? L.durH.replace('{n}', String(m / 60)) : m > 60 ? `${L.durH.replace('{n}', String(Math.floor(m / 60)))} ${L.durM.replace('{n}', String(m % 60))}` : L.durM.replace('{n}', String(m)); }
/** 154차 몸의 눈금: 굶주림 20칸(칸마다 체력 5%) · 목마름 8칸(12.5%) · 피로 20칸(5%) — 굶주림 · 목마름의 한 칸 = 접속한 1시간(게임 12시간) */
const HUNGER_N = 20, THIRST_N = 8, FATIGUE_N = 20;
const H_STEP = 1 / HUNGER_N, D_STEP = 1 / THIRST_N, F_STEP = 1 / FATIGUE_N;
/** 피로: 몸을 쓰는 동안 12분에 한 칸 (1시간 넘게 쉬지 않으면 두 배) · 서서 꾸벅이면 1시간에 2칸 · 주저앉아 졸면 4칸 풀린다 */
const FAT_PER_H = F_STEP * 5, DOZE_STAND_H = F_STEP * 2, DOZE_SIT_H = F_STEP * 4;
/** 피로가 절반만 쌓이는 것 (현실 분): 커피 · 에너지 드링크 10분 · 각성제 20분 */
const FAT_SLOW: Record<string, number> = { coffee: 10, energydrink: 10, stimpill: 20 };
/** 쉬지 않고 몸을 쓴 초 (3분 넘게 졸면 처음부터) · 마지막으로 잠긴 것 (죽음의 이유) */
let actStreak = 0;
let lockCause: 'h' | 'd' | 'f' = 'h';
/** 피로가 잠그는 몫: 다 찬 칸만 (5%씩) */
function fatLock() { return Math.floor((state.fatigue ?? 0) * FATIGUE_N + 1e-6) / FATIGUE_N; }
/** 막대에서 차오를 수 있는 몫 (1 = 전부) */
function capFrac() { const r = realm(); if (r !== 'real' && r !== 'hell') return 1; return 1 - Math.min(1, fatLock() + (hungerOn() ? (state.hunger ?? 0) + (state.thirst ?? 0) : 0) + Math.min(0.85, sickLock() + injLock())); } // 158차 쇠약 · 부상 (둘만으로는 죽지 않게 85%까지) // 153차 목마름 · 154차 피로는 칸 단위
/** 154차 각성: 피로가 절반만 쌓이는 남은 현실 밀리초 */
const fatSlowLeft = () => Math.max(0, (state.fatSlow ?? 0) - Date.now());
/**
 * 무언가 먹거나 마셨다 — how: 'manual' 손으로 · 'repay' 잠긴 칸을 풀려고 저절로 · 'meal' 그 시간의 끼니 (칸은 건드리지 않는다)
 * 잠긴 칸이 있으면 한 칸(비만은 5분의 1칸)을 풀고, 없으면 다음 끼니까지의 시간을 그만큼 늦춘다
 */
function ateFood(it: ItemDef | null | undefined, auto = false, how: 'manual' | 'repay' | 'meal' | 'extra' = auto ? 'repay' : 'manual', quiet = false) {
  if (!it) return;
  const X = X154[lang()], need = trait() === 'obese' ? 5 : 1;
  const slow = FAT_SLOW[it.key];
  if (slow) { state.fatSlow = Math.max(state.fatSlow ?? 0, Date.now()) + slow * 60_000; if (!quiet) toast(X.fatSlowOn.replace('{item}', it.name[lang()]).replace('{m}', String(slow)), 'good'); } // 154차 각성 (겹쳐 마시면 이어 붙는다)
  const one = (kind: 'h' | 'd') => {
    const lvl = kind === 'h' ? state.hunger ?? 0 : state.thirst ?? 0, step = (kind === 'h' ? H_STEP : D_STEP) / need;
    if (how !== 'meal' && lvl > 1e-9) {
      const v = Math.max(0, lvl - step);
      if (kind === 'h') state.hunger = v < 1e-9 ? 0 : v; else state.thirst = v < 1e-9 ? 0 : v;
      if (!quiet) toast(withItem(kind === 'h' ? (how === 'repay' ? X.hungerAuto : X.hungerManual) : (how === 'repay' ? X.thirstAuto : X.thirstManual), it.name[lang()]), how === 'manual' ? 'good' : undefined, MEAL_TOAST_MS);
    } else if (how === 'manual') { const fa = (state.fedAhead ??= {}); fa[kind] = Math.min(need, (fa[kind] ?? 0) + 1); } // 156차: 미리 먹어 두면 다음 끼니에 그만큼 덜 꺼낸다 (예전엔 음식 · 물 시계를 따로 늦춰 두 시계가 어긋났다)
  };
  if (isFood(it)) one('h'); else if (isDrink(it)) one('d'); else if (!slow) return;
  lockTick();
}
/** 153차: '{food}을(를) 먹고 {drink}을(를) 마셨다' — 조사를 둘 다 받침에 맞춘다 */
function withTwo(tpl: string, food: string, drink: string) { return withItem(withItem(tpl.replace('{food}', '{item}'), food).replace('{drink}', '{item}'), drink); }
/** 가방에서 하나 꺼내 먹는다 (how는 위와 같다 · quiet면 알림 없이) */
function eatFrom(k: string, quiet = false, how: 'manual' | 'repay' | 'meal' | 'extra' = 'repay') {
  const it = itemByKey(k), bag = state.bag ?? {};
  if (!it || !(bag[k] > 0)) return;
  bag[k] -= 1;
  ateFood(it, true, how, quiet); // 139차: 허기를 먼저 푼 뒤 회복
  if (world && scene === 'world') world.heal(healOf(it)); else { state.hp = Math.min(maxHp() * capFrac(), (state.hp ?? maxHp()) + healOf(it)); updateHpBar(state.hp, maxHp()); }
  renderQuick(); save(state);
}
/** 122차 특성: 이번 생의 특성 키 · 이름 */
const trait = () => state.trait ?? '';
const traitName = (k = trait()) => traitDef(k)?.name[lang()] ?? '';
/** 122차 채식주의자: 고기 · 생선이 든 음식은 먹지 않는다 (어느 세계에서든) */
const vegBlocked = (it: ItemDef | null | undefined) => trait() === 'vegetarian' && !!it && isFood(it) && isMeat(it.key);
/** 122차 간호조무사: 회복 물건 +30% */
const healOf = (it: ItemDef) => (it.heal ?? 0) * (trait() === 'nurse' ? 1.3 : 1);
/** 116차 노숙 · 볏짚: 1분에 1%씩 피로가 풀리고 그만큼 체력도 찬다 */
let strawOn = false;
function strawSleep() {
  const r = realm();
  if ((r !== 'real' && r !== 'hell') || strawOn) return; // 140차: 지옥 유황새의 알 둥지에서도
  strawOn = true; bedNearTold = false;
  shop.setSleep(true);
  toast(r === 'hell' ? pick(X140[lang()].nestOn) : t().strawOn);
  setTimeout(() => { if (strawOn && shop.onStraw && scene === 'shop' && !busy && !dlg.isOpen) void (r === 'hell' ? nestTalk() : strawScold()); }, 1100); // 125차
}
/** 125차: 볏짚에 누우면 미스 황이 한 마디 (다섯 가지 중 하나) · 앵무새는 말없이 '...' — 말하는 동안 눌러도 일어나지 않는다 */
async function strawScold() {
  busy = true;
  shop.lock(true);
  const X = X125[lang()];
  dlg.open({ name: t().clerk, portrait: 'miss-hwang' });
  await dlg.say(pick(X.strawHwang));
  dlg.close();
  dlg.open({ name: t().parrot, portrait: 'parrot' });
  await dlg.say(X.parrotDots);
  endTalk();
}
/** 140차: 유황새 둥지에 누우면 황혼이 한 마디 · 사람 키 유황앵무는 말 대신 몸짓 (이야기 칸) */
async function nestTalk() {
  busy = true;
  shop.lock(true);
  const X = X140[lang()];
  dlg.open({ name: t().hwanghon, portrait: 'hwanghon' });
  await dlg.say(pick(X.nestHwanghon));
  dlg.close();
  dlg.open({ name: '', monologue: true });
  await dlg.say(pick(X.nestBird));
  endTalk();
}
/** 140차: 마지막 한 줌 — 주인이 다독이면 하트가 뜨고 피로가 다 풀린다 (체력도 끝까지) */
async function lastBit(hell: boolean) {
  const X = X140[lang()], ln = hell ? X.lastHw : X.lastHwang;
  await dlg.say(ln[0]);
  shop.hearts(); sfx.chime();
  const f0 = state.fatigue ?? 0;
  state.fatigue = 0;
  lockTick(); healFull(); save(state);
  await dlg.say(ln[1]);
  fatReport(f0, X.lastDone); // 156차
}
const BED_FLOOR = 0.01, HELL_CAMP_RATE = 0.005, HELL_FAT_PER_HOUR = 0.1, HELL_FAT_MAX = 0.3;
let bedNearTold = false;
let medHintShown = false;
/** 140차: 마지막 한 줌 (피로가 0 초과 · 1% 이하) — 가게 주인에게 말을 걸면 하트와 함께 풀린다 */
const lastBitDue = () => { const f = state.fatigue ?? 0; return f > 1e-6 && f <= BED_FLOOR + 1e-6; };
const resting = () => (strawOn && shop.onStraw && scene === 'shop') || (!!world?.camping && (realm() === 'real' || realm() === 'hell') && scene === 'world'); // 140차: 지옥에서도 망토로
let lockSaveT = 0;
function lockTick() {
  world?.setHpCap(capFrac());
  // 119차: 거리 밖(우주새 안 등)에서도 잠긴 몫 위의 체력은 걷어 낸다 — 거리에서는 world가 매 순간 한다
  if (scene !== 'world' && (state.hp ?? 0) > hpTop() + 0.5) { state.hp = Math.max(1, hpTop()); updateHpBar(state.hp, maxHp()); }
  paintLock();
}
/** 140차 상태 이상 (지금은 굶주림 · 누적 피로 — 체력을 잠그는 것): 영혼 창 위쪽 줄 · 영격 메달 바탕 빛 */
type AilKind = 'h' | 'd' | 'f' | 't' | 'c' | 's' | 'i'; // 158차 쇠약 · 부상
function ailments(): { kind: AilKind; name: string; desc: string }[] {
  const X = X140[lang()], X3 = X153[lang()], out: { kind: AilKind; name: string; desc: string }[] = [], r = realm();
  const h = hungerOn() ? state.hunger ?? 0 : 0, d = hungerOn() ? state.thirst ?? 0 : 0, f = r === 'real' || r === 'hell' ? state.fatigue ?? 0 : 0;
  const pc = (v: number) => String(Math.max(1, Math.round(v * 100)));
  if (h > 0.004) out.push({ kind: 'h', name: X.ailHunger, desc: X.ailHungerDesc.replace('{p}', pc(h)) });
  if (d > 0.004) out.push({ kind: 'd', name: X3.ailDehyd, desc: X3.ailDehydDesc.replace('{p}', pc(d)) }); // 153차 탈수
  if (f > 0.004) out.push({ kind: 'f', name: X.ailFatigue, desc: (r === 'hell' ? X.ailFatigueHell : X.ailFatigueReal).replace('{p}', pc(f)) });
  const e = envNow; // 153차 갈증 · 오한: 더위 · 추위가 덮칠 수 있는 곳에 있는 동안
  if (e && e.heat > 0) out.push({ kind: 't', name: X3.ailHeat, desc: e.extreme ? X3.ailHeatX : X3.ailHeatDesc });
  else if (e && e.cold > 0) out.push({ kind: 'c', name: X3.ailCold, desc: e.extreme ? X3.ailColdX : X3.ailColdDesc });
  { const X8 = X158[lang()], sk = sickLock(), ij = injLock(); // 158차: 병명은 모른다 — 이유 모를 쇠약 · 떨어져 다친 몸
    if (sk >= 0.01) out.push({ kind: 's', name: X8.ailSick, desc: X8.ailSickDesc.replace('{p}', pc(sk)) });
    if (ij >= 0.01) out.push({ kind: 'i', name: X8.ailInj.replace('{p}', pc(ij)), desc: X8.ailInjDesc }); } // 170차 후속: '부상 40%' · 몸이 다쳤다. 병원 치료가 필요하다.
  return out;
}
// ── 153차 기온 · 갈증 · 오한 ── (선언은 상태 이상 그리기보다 먼저)
/** 지금 서 있는 곳의 기온 (1초마다 다시 잰다 — 거리 · 실내만, 우주새 안 · 천국 · 경계 · 정벌 · 지옥 로비는 없음) */
interface TempEnv { T: number; inside: boolean; weak: boolean; heat: number; cold: number; strain: number; sheltered: boolean; extreme: boolean; key: string }
let envNow: TempEnv | null = null;
/** 지금 돌고 있는 '2~10분' 창: 끝나는 때 · 그 안에서 덮칠 수 있는 때들 */
let envWin: { end: number; shots: number[]; kind: 'heat' | 'cold' } | null = null;
/** 154차 죽음의 이유 (화면 가운데 붉은 글 · 죽음 창 맨 위) — 막대가 다 잠겨 죽을 때 main이 정한다 */
let deathWhy: DeathWhy | null = null;
/** 156차(3): 병사였다면 어떤 병 (죽음의 이유 글을 그 병으로) */
let illWhy: Illness | null = null;
const whyText = (why: DeathWhy) => (why === 'ill' && illWhy ? X156b[lang()].illWhy[illWhy] : X154[lang()].why[why]);
/**
 * 158차 정해진 죽음: 현실의 몸은 태어날 때 정한 날(1~3년 사이)에 반드시 죽는다 (state.life). 그날이 오기 전부터 병이 찾아와
 * 최대 체력이 날마다 오르내리며 줄고(sickNow) 몸이 혼잣말로 알린다. 쓰러지는 것은 늘 화면 앞에서 — 들어온 지 5분이 지나야
 */
const sessionT0 = performance.now();
let illTickN = 0;
function illCheck(force?: Illness) {
  const now = Date.now();
  if (!force && (realm() !== 'real' || scene !== 'world' || !world || world.isDead || busy || dlg.isOpen || !state.look || performance.now() - sessionT0 < 300_000 || world.zone.interior?.kind === 'rebirth' || world.plunging)) return;
  state.illChk = now;
  ensureLife();
  if (!force && (!state.life || now < state.life.end || net.account()?.admin)) return; // 159차: 관리자는 정해진 날이 와도 죽지 않는다 (현실 · 천국 · 지옥을 오가며 지금 차림 그대로)
  void illDeath(force ?? state.life!.ill);
}
/** 158차 떨어져 다친 몸의 치료비 (바트 — 그 도시 돈으로 보인다) */
const INJ_PRICE = 3000;
/** 158차 검진의 결과: 종합검진 · 건강검진이면 병이 와 있을 때 병명을 듣는다 (낫게 하지는 못한다) · 진찰은 큰 병원을 권할 뿐 */
function diagnose(key: string, who: string) {
  const deep = key === 'checkup' || key === 'fullcheck', look = deep || key === 'consult';
  if (!look || realm() !== 'real') return;
  const X8 = X158[lang()], sk = sickHere(), ill = state.life?.ill;
  setTimeout(() => {
    if (busy || dlg.isOpen) return;
    if (!sk || !ill) { if (deep) npcSay(who, X8.checkOk); return; }
    if (!deep) { npcSay(who, X8.consultHint); return; }
    void (async () => { busy = true; dlg.open({ name: who }); for (const l of X8.checkBad) await dlg.say(l.replace('{ill}', X8.illName[ill])); dlg.close(); busy = false; })();
  }, 900);
}
/** 158차 병의 전조 독백: 게임 하루(현실 2시간)가 바뀌면 그날의 몸 상태 한 마디 · 그 사이에도 5~11분마다 증상 하나 */
let symNextAt = 0, symDay = -1;
function symptomTick() {
  const sk = sickHere();
  if (!sk || sk.frac < 0.02 || scene !== 'world' || !world || world.isDead || busy || dlg.isOpen || world.plunging) return;
  const X8 = X158[lang()], now = Date.now();
  if (sk.day !== symDay) {
    const first = symDay < 0; symDay = sk.day; symNextAt = now + (300 + Math.random() * 360) * 1000;
    if (!first || sk.mood !== 'mid') { world.thought(pick(sk.mood === 'good' ? X8.symGood : sk.mood === 'bad' ? X8.symBad : X8.sym), 'f'); return; }
  }
  if (now < symNextAt) return;
  symNextAt = now + (300 + Math.random() * 360) * 1000;
  const g = ILL_GROUP[state.life!.ill], r = Math.random();
  world.thought(pick(sk.p > 0.7 && r < 0.3 ? X8.symLate : r < 0.55 ? X8.symGroup[g] : X8.sym), 'f');
}
function pickIllness(age: number): Illness { // 158차: 죽을 때의 나이 (노환은 쉰다섯이 넘어야)
  // 157차: 나라마다 많은 사인이 다르다 (한국 = 암 · 심장 · 폐렴 · 뇌혈관, 태국 = 뇌졸중 · 당뇨 · 신장 · 담관암(간흡충) · 뎅기열 · 결핵, 홍콩 = 암 · 폐렴 · 심장) — 대략의 무게
  const c = state.region === 'seoul' ? 'kr' : state.region === 'hk' || state.region === 'paris' ? 'hk' : 'th', by = (kr: number, th: number, hk: number) => (c === 'kr' ? kr : c === 'th' ? th : hk);
  const w: [Illness, number][] = [['heart', by(14, 12, 13)], ['heartfail', by(5, 4, 5)], ['stroke', by(11, 16, 8)], ['aneurysm', 4], ['lung', by(11, 7, 12)], ['stomach', by(9, 3, 4)], ['liver', by(7, 7, 6)], ['cholangio', by(1, 8, 1)], ['pancreas', by(6, 3, 5)], ['colon', by(8, 5, 9)], ['leukemia', 3], ['pneumonia', by(10, 7, 13)], ['sepsis', by(4, 6, 4)], ['kidney', by(4, 7, 5)], ['diabetes', by(4, 8, 3)], ['cirrhosis', by(3, 5, 2)], ['tb', by(1, 4, 2)], ['dengue', by(0, 7, 1)], ['natural', age >= 55 ? 15 : 0]];
  let r = Math.random() * w.reduce((a, [, n]) => a + n, 0);
  for (const [k, n] of w) { if ((r -= n) < 0) return k; }
  return 'heart';
}
async function illDeath(k: Illness) {
  if (!world || world.isDead) return;
  world.thought(X156b[lang()].illFeel[k], 'f'); // 쓰러지기 직전 한 마디
  await new Promise((r) => setTimeout(r, 2600));
  if (!world || world.isDead || realm() !== 'real') return;
  illWhy = k; deathWhy = 'ill'; save(state);
  world.fallIll();
}
/** 개발용: 바깥 기온을 억지로 */
let devTemp: number | null = null;
let ailShown = '';
function paintAil() {
  const md = hud.querySelector('.to-soul') as HTMLElement | null;
  if (!md) return;
  const a = ailments(), key = a.map((x) => x.kind).join('');
  md.classList.toggle('ail-h', key.includes('h'));
  md.classList.toggle('ail-f', key.includes('f'));
  md.classList.toggle('ail-d', key.includes('d')); // 153차 탈수 (바탕) · 갈증 · 오한 (테두리) · 극한
  md.classList.toggle('ail-heat', key.includes('t'));
  md.classList.toggle('ail-cold', key.includes('c'));
  md.classList.toggle('ail-x', !!envNow?.extreme && (key.includes('t') || key.includes('c')));
  md.title = a.length ? `${t().rank} · ${a.map((x) => x.name).join(' · ')}` : t().rank;
  if (key !== ailShown) { ailShown = key; if (document.querySelector('.soul-panel') && !document.querySelector('.set-panel.soul-panel')) renderSoul(); } // 영혼 창이 열려 있으면 줄도 함께
}
/** 154차 몸의 눈금 셋 — 짙은 칸 = 잠긴 칸(체력이 그만큼 잠김) · 옅은 부분 = 지금 칸이 차오르는 중 */
function needsState() {
  const hc = hungerCfg(), on = hungerOn(), f = state.fatigue ?? 0, fl = fatLock();
  return {
    h: { lock: on ? state.hunger ?? 0 : 0, prog: on ? Math.min(1, (state.mealT ?? 0) / hc.mealSec) * H_STEP : 0, on, n: HUNGER_N },
    d: { lock: on ? state.thirst ?? 0 : 0, prog: on ? Math.min(1, (state.mealT ?? 0) / hc.mealSec) * D_STEP : 0, on, n: THIRST_N }, // 156차: 음식과 같은 시계
    f: { lock: fl, prog: Math.max(0, f - fl), on: true, n: FATIGUE_N },
  };
}
/** 156차: 칸에 다다르면 머리 위 속엣말 — 잠긴 몫이 클수록 더 괴로운 말 (가벼움 · 중간 · 심함) */
function tierLine(pool: string[][], v: number) { const tr = pool[v < 0.34 ? 0 : v < 0.67 ? 1 : 2]; return tr[Math.floor(Math.random() * tr.length)]; }
function needThought(k: 'h' | 'd' | 'f', v: number) {
  const X6 = X156[lang()];
  const line = tierLine(k === 'h' ? X6.hungerLines : k === 'd' ? X6.thirstLines : X6.fatLines, v);
  if (scene === 'world' && world) world.thought(line, k); else if (scene === 'shop') shop.thought(line); else toast(line);
}
/** 156차: 피로가 한꺼번에 풀렸다 — 앞말(없으면 무작위 하나) + '피로 N%가 회복됐다.' (1%도 안 되면 앞말만) */
function fatReport(f0: number, lead?: string) {
  const X6 = X156[lang()], d = Math.round((f0 - (state.fatigue ?? 0)) * 100);
  if (d < 1) { if (lead) toast(lead, 'good'); return; }
  toast(`${lead ?? pick(X6.recover)} ${X6.recoverPct.replace('{p}', String(d))}`, 'good');
}
/** 156차: 천천히 풀리는 동안(졸기 · 망토 · 볏짚 · 둥지) — 시작할 때의 피로 · 다음 속엣말까지 */
let slowF0: number | null = null;
let restMsgOn = false; // 161차: 쉬는 자세의 속엣말이 떠 있는가
/** 161차: 끼니 알림(먹었다 · 걸렀다)은 읽을 수 있게 7초 */
const MEAL_TOAST_MS = 7000;
const needsShown = () => { const r = realm(); return (r === 'real' || r === 'hell') && !state.crusade && !!state.look; };
const pctW = (v: number) => `${Math.round(Math.max(0, Math.min(1, v)) * 1000) / 10}%`;
function paintBar(el: Element | null, q: { lock: number; prog: number }) {
  if (!el) return;
  (el.querySelector('u') as HTMLElement).style.width = pctW(q.lock);
  const s2 = el.querySelector('s') as HTMLElement; s2.style.left = pctW(q.lock); s2.style.width = pctW(Math.min(1 - q.lock, q.prog));
}
function paintNeeds() {
  const box = hud.querySelector('.needs') as HTMLElement | null;
  const show = needsShown();
  if (box) {
    box.hidden = !show;
    if (show) {
      const ns = needsState(), X = X154[lang()];
      for (const k of ['h', 'd', 'f'] as const) { const el = box.querySelector(`.nd-${k}`) as HTMLElement; el.hidden = !ns[k].on; paintBar(el, ns[k]); }
      box.querySelector('.nd-f')!.classList.toggle('slow', fatSlowLeft() > 0);
      box.title = [ns.h.on ? X.needH : '', ns.d.on ? X.needD : '', X.needF].filter(Boolean).join(' · '); // 156차: 칸 숫자는 적지 않는다 (막대가 칸을 채워 보인다)
    }
  }
  // 영혼 창이 열려 있으면 그 줄도 1초마다
  const rows = document.querySelector('.soul-panel .soul-ail');
  if (rows && show) { const ns = needsState(); for (const k of ['h', 'd', 'f'] as const) { const r = rows.querySelector(`.need.nd-${k}`); if (r) paintBar(r.querySelector('.nbar'), ns[k]); } }
}
/** 다음 칸까지 남은 게임 시간 ('7시간') */
function gameLeft(realSec: number) { const h = Math.max(1, Math.ceil((Math.max(0, realSec) * GAME_SPEED) / 3600)); return X154[lang()].hTime.replace('{h}', String(h)); }
/** 영혼 창 위쪽: 몸의 눈금 세 줄 (이름 · 칸 막대) — 156차: 글은 빼고 막대만. 막대가 차오르며 칸을 채운다 (끼니 · 피로의 자세한 말은 그 일이 생길 때 알림으로) */
function needRowsHtml() {
  if (!needsShown()) return '';
  const X = X154[lang()], ns = needsState();
  return (['h', 'd', 'f'] as const).filter((k) => ns[k].on).map((k) => `<div class="ail-row need nd-${k}"><b>${k === 'h' ? X.needH : k === 'd' ? X.needD : X.needF}</b><i class="nbar" style="--n:${ns[k].n}"><u style="width:${pctW(ns[k].lock)}"></u><s style="left:${pctW(ns[k].lock)};width:${pctW(Math.min(1 - ns[k].lock, ns[k].prog))}"></s></i></div>`).join('');
}
/** 체력 막대 오른쪽 끝에 잠긴 몫: 빗금 친 호박색(피로) · 검붉은색(굶주림) */
function paintLock() {
  paintAil(); // 140차
  paintNeeds(); // 154차
  const f = capFrac() < 1 ? state.fatigue ?? 0 : 0, h = hungerOn() ? state.hunger ?? 0 : 0, d = hungerOn() ? state.thirst ?? 0 : 0;
  const box = hud.querySelector('.hp-lock') as HTMLElement | null;
  if (box) {
    const fi = box.querySelector('.lk-f') as HTMLElement, hi = box.querySelector('.lk-h') as HTMLElement, di = box.querySelector('.lk-d') as HTMLElement | null;
    fi.style.width = `${Math.round(Math.min(1, f) * 1000) / 10}%`;
    hi.style.width = `${Math.round(Math.min(1, h) * 1000) / 10}%`;
    if (di) di.style.width = `${Math.round(Math.min(1, d) * 1000) / 10}%`; // 153차 탈수
    const sk = sickLock(), ij = injLock(), X8 = X158[lang()]; // 158차 쇠약(보랏빛 잿빛) · 부상(붕대빛)
    const si = box.querySelector('.lk-s') as HTMLElement | null, ii = box.querySelector('.lk-i') as HTMLElement | null;
    const skW = Math.min(0.85, sk), ijW = Math.min(ij, Math.max(0, 0.85 - skW)); // 둘이 합쳐 85%까지 (capFrac과 같게 — 막대 밖으로 넘치지 않게)
    if (si) si.style.width = `${Math.round(skW * 1000) / 10}%`;
    if (ii) ii.style.width = `${Math.round(ijW * 1000) / 10}%`;
    box.hidden = f + h + d + sk + ij < 0.005;
    const tip = X153[lang()].lockTip.replace('{f}', String(Math.round(f * 100))).replace('{h}', String(Math.round(h * 100))).replace('{d}', String(Math.round(d * 100))) + (sk >= 0.01 ? ` · ${X8.lockSick.replace('{p}', String(Math.round(sk * 100)))}` : '') + (ij >= 0.01 ? ` · ${X8.lockInj.replace('{p}', String(Math.round(ij * 100)))}` : '');
    box.setAttribute('aria-label', tip);
    const hb = hud.querySelector('.hpbox') as HTMLElement | null; if (hb) hb.title = f + h + d + sk + ij >= 0.005 ? `${t().hpLabel} · ${tip}` : t().hpLabel; // 막대에 손을 올리면
  }
}
setInterval(() => {
  if (document.hidden) return;
  const L = t();
  if (state.flyBuff && state.flyBuff.until <= Date.now()) { const had = state.flyBuff.hp >= 1; delete state.flyBuff; save(state); world?.setBuffHp(0); paintOver(); if (had) toast(L.bizBuffEnd); } // 118차: 비즈니스석 덤 체력이 다 됐다
  if (strawOn && (!shop.onStraw || scene !== 'shop')) { strawOn = false; if (shop.onStraw) shop.setSleep(false); }
  // 쉬기: 피로 1분에 1% · 체력도 그만큼
  // 140차: 볏짚 · 유황새 둥지는 99%까지만 (피로 1%가 남는다 — 마지막 한 줌은 가게 주인이 다독여 준다) · 지옥 망토는 1분에 0.5%씩 끝까지
  if (resting()) {
    const bed = strawOn && shop.onStraw && scene === 'shop', rate = !bed && realm() === 'hell' ? HELL_CAMP_RATE : 0.01, low = bed ? BED_FLOOR : 0;
    const f0 = state.fatigue ?? 0;
    if (f0 > low + 1e-9) {
      state.fatigue = Math.max(low, f0 - rate / 60);
      if (state.fatigue <= 0) { state.fatigue = 0; fatReport(slowF0 ?? f0, L.restDone); slowF0 = 0; } // 156차: 다 풀렸다 + 그동안 풀린 몫
      else if (bed && state.fatigue <= low + 1e-9 && !bedNearTold) { bedNearTold = true; toast(X140[lang()].restNearly); }
    }
    const add = maxHp() * rate / 60;
    if (world && scene === 'world') world.restHeal(add); else { state.hp = Math.min(maxHp() * capFrac(), (state.hp ?? 0) + add); updateHpBar(state.hp, maxHp()); }
  }
  // 154차 피로: 몸을 쓰는 동안만 쌓인다 (걷기 · 싸우기 · 일하기) — 12분에 한 칸 · 1시간 넘게 쉬지 않으면 두 배 · 덥거나 추우면 더 · 각성 중이면 절반 · 일은 업종의 고됨만큼
  //   가만히 30초면 서서 꾸벅(아주 천천히 풀림) · 3분이면 주저앉아 존다(천천히 풀림) · 호텔 · 망토 · 볏짚 · 서큐버스는 위에서 (쉬기)
  if ((realm() === 'real' || realm() === 'hell') && scene === 'world' && world && !world.isDead && !state.crusade && state.look) {
    const a = world.activity(), X4 = X154[lang()];
    if (resting() || a.doze === 2) actStreak = 0; else if (a.active) actStreak += 1;
    if (a.active && !resting()) {
      const mul = (actStreak >= 3600 ? 2 : 1) * (1 + (envNow?.strain ?? 0)) * (fatSlowLeft() > 0 ? 0.5 : 1) * (a.working ? jobFatMul() : 1); // 덥거나 추우면 최대 두 배
      const f0 = state.fatigue ?? 0, f1 = Math.min(1, f0 + (FAT_PER_H * mul) / 3600);
      state.fatigue = f1;
      const n0 = Math.floor(f0 * FATIGUE_N + 1e-6), n1 = Math.floor(f1 * FATIGUE_N + 1e-6);
      if (n1 > n0) { lockCause = 'f'; needThought('f', n1 / FATIGUE_N); if (n1 === 5 || n1 === 10 || n1 === 15 || n1 >= 17) toast(X156[lang()].fatWarn, n1 >= 15 ? 'evil' : undefined); } // 156차: 칸마다 속엣말 · 쉴 곳 안내는 칸 숫자 없이
    } else if (a.doze && !resting()) {
      const f0 = state.fatigue ?? 0;
      if (f0 > 0) { state.fatigue = Math.max(0, f0 - (a.doze === 2 ? DOZE_SIT_H : DOZE_STAND_H) / 3600); if (state.fatigue <= 0) { fatReport(slowF0 ?? f0, L.restDone); slowF0 = 0; } } // 156차: 졸다가 다 풀리면
    }
  }
  { // 156차: 천천히 풀리는 동안 · 끝나면 그동안 풀린 몫을 한 번
    // 161차: 머리 위 회복 속엣말은 조는 자세(주저앉아 · 앉아서)나 볏짚 · 모포에 누웠을 때만, 그 자세가 풀릴 때까지 한 줄 그대로 (서서 꾸벅일 땐 없음 · 갈아 끼우지 않는다)
    const inWorld = scene === 'world' && !!world && !world.isDead && (realm() === 'real' || realm() === 'hell');
    const dz = inWorld ? world!.activity().doze : 0;
    const nap = scene === 'world' && !!world && !world.isDead && realm() === 'heaven' && world.activity().doze === 2; // 163차: 천국엔 피로가 없지만 졸 때 한 줄은 (회복 수치 없이)
    const slow = resting() || dz > 0;
    const show = resting() || dz === 2 || nap;
    if (show && !restMsgOn && ((state.fatigue ?? 0) > 0 || nap)) {
      restMsgOn = true;
      const line = nap ? pick(X163[lang()].heavenNap) : pick(X156[lang()].slowLines);
      if (scene === 'shop' && strawOn) shop.holdThought(line); else if (inWorld || nap) world!.holdThought(line);
    } else if (!show && restMsgOn) { restMsgOn = false; world?.releaseThought(); shop.releaseThought(); }
    if (slow) { if (slowF0 === null) slowF0 = state.fatigue ?? 0; }
    else if (slowF0 !== null) { const f0 = slowF0; slowF0 = null; if (f0 - (state.fatigue ?? 0) >= 0.01) fatReport(f0); }
  }
  // 154차 끼니: 접속한 1시간(게임 12시간)이 한 칸 — 그때마다 음식 1개 · 물 1개를 저절로 (비만 인간은 5개 · 5개)
  //   없으면 굶주림 한 칸(체력 5%) · 목마름 한 칸(12.5%)이 잠긴다 → 먹을 것 · 마실 것이 생기면 한 칸씩 저절로 푼다 · 막대가 다 잠기면 죽는다
  // 123차: 지옥 로비 안에서는 끼니 시계가 멈춘다 (먹을 것까지 반납 창구에 맡겼다 — 줄 서 있는 동안 굶주리지 않게)
  if (hungerOn() && world?.zone.interior?.kind !== 'rebirth') {
    const hc = hungerCfg(), X3 = X153[lang()], X6 = X156[lang()], obese = trait() === 'obese', need = obese ? 5 : 1;
    const pickK = (nd: 'h' | 'd') => (nd === 'h' ? foodKey() : drinkKey());
    for (const nd of ['h', 'd'] as const) { if (((nd === 'h' ? state.hunger : state.thirst) ?? 0) > 1e-9) { const k = pickK(nd); if (k) eatFrom(k, false, 'repay'); } } // 잠긴 칸이 있는데 무언가 생기면 1초에 하나씩 푼다
    // 156차: 끼니 시계는 하나 — 음식과 물이 같은 때에 (예전엔 시계가 둘이라 남은 시간이 서로 달랐다)
    state.mealT = (state.mealT ?? 0) + 1;
    if (hc.warnSec > 0 && state.mealT === hc.mealSec - hc.warnSec) { if (!foodKey()) toast(L.hungerSoon, '', MEAL_TOAST_MS); else if (!drinkKey()) toast(X3.drinkSoon, '', MEAL_TOAST_MS); }
    if (state.mealT >= hc.mealSec) {
      state.mealT = 0;
      const fa = (state.fedAhead ??= {});
      const bagN = (f: (it: ItemDef | null | undefined) => boolean) => Object.entries(state.bag ?? {}).reduce((a, [key, n]) => { const it = itemByKey(key); return a + (n > 0 && f(it) && worldOk(it!) && !vegBlocked(it) ? n : 0); }, 0);
      const next = gameLeft(hc.mealSec);
      let missed = 0;
      for (const nd of ['h', 'd'] as const) {
        const cover = Math.min(need, fa[nd] ?? 0);
        fa[nd] = Math.max(0, (fa[nd] ?? 0) - cover);
        let n = 0;
        for (; cover + n < need; n++) { const k = pickK(nd); if (!k) break; eatFrom(k, true, 'meal'); }
        const left = String(bagN(nd === 'h' ? isFood : isDrink));
        if (cover + n >= need) { // 먹었다 — 다음 끼니까지 · 가방에 남은 것
          const tpl = n === 0 ? (nd === 'h' ? X6.mealAhead : X6.drinkAhead) : obese ? (nd === 'h' ? X6.mealAteN : X6.drinkAteN) : nd === 'h' ? X6.mealAte : X6.drinkAte;
          toast(tpl.replace('{n}', String(n)).replace('{t}', next).replace('{k}', left), '', MEAL_TOAST_MS);
          continue;
        }
        // 걸렀다: 한 칸(비만은 모자란 몫만큼) 잠긴다 · 머리 위에 속엣말
        const lv0 = (nd === 'h' ? state.hunger : state.thirst) ?? 0, lv1 = Math.min(1, lv0 + (nd === 'h' ? H_STEP : D_STEP) * ((need - cover - n) / need));
        if (nd === 'h') state.hunger = lv1; else state.thirst = lv1;
        lockCause = nd; missed++;
        toast(obese && cover + n > 0 ? (nd === 'h' ? X6.obeseMissH : X6.obeseMissD).replace('{k}', String(cover + n)) : nd === 'h' ? X6.hungerMiss : X6.thirstMiss, 'evil', MEAL_TOAST_MS);
        needThought(nd, lv1);
      }
      if (missed === 2) lockCause = (state.thirst ?? 0) >= (state.hunger ?? 0) ? 'd' : 'h'; // 156차: 둘 다 걸렀으면 더 많이 잠긴 쪽이 죽음의 이유 (예전엔 늘 나중에 센 목마름)
      save(state);
    }
  }
  symptomTick(); // 158차 병의 전조
  if (++illTickN >= 60) { illTickN = 0; illCheck(); if (state.look && monthsBetween(state.bankMon ?? monthKey(), monthKey()) > 0) bankMonthTick(); } // 156차(3): 1분마다 — 드문 병사 · 156차(4) 달이 바뀌면 이자와 세금 (은행에 가지 않아도)
  // 154차: 막대가 다 잠기면 죽는다 — 이유는 마지막으로 잠근 것 (아사 · 탈수사 · 피로사)
  if (capFrac() <= 0.001 && world && scene === 'world' && !world.isDead && (realm() === 'real' || realm() === 'hell')) {
    const why: DeathWhy = lockCause === 'f' ? 'fatigue' : lockCause === 'd' ? 'thirst' : 'starve';
    deathWhy = (state.hunger ?? 0) + (state.thirst ?? 0) + fatLock() > 0 ? why : 'starve';
    world.starve();
  }
  tempTick(); // 153차 기온
  lockTick();
  syncMyTag();
  boothSafety(); // 123차
  if (!state.jobHint && realm() === 'real' && scene === 'world' && world && !world.zone.interior && !busy && !dlg.isOpen) { state.jobHint = 1; save(state); toast(L.jobHint); state.mealNote = 2; setTimeout(() => toast(X154[lang()].bodyNote), 6500); } // 116차: 한 번만 · 153차: 몸의 시간 (1시간 = 12시간) · 음식 1 · 물 1
  else if ((state.mealNote ?? 0) < 2 && state.jobHint && hungerOn() && scene === 'world' && world && !busy && !dlg.isOpen) { state.mealNote = 2; save(state); toast(X154[lang()].bodyNote); } // 153차 · 154차: 바뀐 몸의 눈금을 예전 알림을 본 사람에게도 한 번
  lockSaveT -= 1;
  if (lockSaveT <= 0) { lockSaveT = 15; save(state); }
}, 1000);
function tempMeasure(): TempEnv | null {
  const r = realm();
  if ((r !== 'real' && r !== 'hell') || !state.look || state.crusade || scene !== 'world' || !world || world.isDead) return null;
  const z = world.zone, inn = z.interior;
  if (inn?.kind === 'rebirth') return null;
  const out = devTemp ?? (r === 'hell' ? hellTemp(z.hell?.floor ?? inn?.hellFloor ?? hellState().floor) : realTemp(hereCity() as TempCity));
  if (out === null) return null;
  let T = out, weak = false;
  const oz = outerZone();
  if (inn) {
    if (r === 'real') { weak = weakHvac(oz?.id ?? '', inn.from.b, inn.kind); T = indoorTemp(out, weak ? 'realWeak' : 'real'); }
    else T = indoorTemp(out, 'hell');
  } else if (z.hell?.nave) T = indoorTemp(out, 'nave');
  const pt = world.playerTile(), rs = z.hell?.rest;
  const inRest = !inn && !!rs && Math.max(Math.abs(pt.i - rs.i), Math.abs(pt.j - rs.j)) <= rs.r; // 지옥 층계 대기소 울타리 안: 추위는 막아 준다
  const sheltered = !!world.camping || inRest || world.nearHeat();
  const st = tempStrain(T);
  return {
    T, inside: !!inn || !!z.hell?.nave, weak, heat: heatSev(T), cold: sheltered ? 0 : coldSev(T), strain: sheltered && T < 12 ? 0 : st, sheltered,
    extreme: T >= 45 || T <= -30, key: `${z.id}#${inn ? inn.from.b : ''}`,
  };
}
/** 갈증 · 오한이 한 번 찾아올 때: 셀수록 자주 · 주사위 */
const CHILL_SEC = 15;
let chillT: { until: number; sev: number; el: HTMLElement; tick: number } | null = null;
let weakTold = '';
let breathT = 0;
let envAilKey = '';
function tempTick() {
  const prev = envNow;
  envNow = tempMeasure();
  const e = envNow;
  // 상태 이상 줄 (갈증 · 오한 · 극한)이 바뀌면 다시 칠한다
  const ak = e ? `${e.heat > 0 ? 't' : ''}${e.cold > 0 ? 'c' : ''}${e.extreme ? 'x' : ''}` : '';
  if (ak !== envAilKey) { envAilKey = ak; paintAil(); }
  if (!prev !== !e || (prev && e && (Math.round(prev.T) !== Math.round(e.T) || prev.inside !== e.inside))) paintTemp(); // 우주새 안 · 천국으로 가면 기온 칸도 숨긴다
  if (!e) { if (chillT) chillEnd(); envWin = null; return; }
  const X = X153[lang()];
  if (!state.tempHint && (e.heat > 0 || e.cold > 0 || coldSev(e.T) > 0) && !busy && !dlg.isOpen) { state.tempHint = 1; save(state); toast(X.tempFirst); }
  // 피로: 알맞은 온도(12 ~ 28°C)를 벗어난 만큼 몸을 쓸 때 더 쌓인다 (154차 — 몸의 눈금이 strain을 곱한다)
  // 냉난방이 약한 가게에서 일한다
  if (e.inside && e.weak && e.strain > 0 && world?.isWorkingInside && weakTold !== e.key) { weakTold = e.key; toast(e.T >= 20 ? X.weakCool : X.weakHeat, 'evil'); }
  // 찬 공기에 입김 (바깥 · 영하)
  if (e.T < 0 && !e.inside) { breathT -= 1; if (breathT <= 0) { breathT = 3 + Math.floor(Math.random() * 2); world?.envFxAt('breath'); } }
  // 오한을 버티는 중: 덮었거나 · 불 곁이거나 · 실내로 들어갔으면 풀린다
  if (chillT) {
    if (busy || dlg.isOpen) chillT.until += 1000; // 이야기하는 동안은 초를 세지 않는다
    if (e.sheltered || coldSev(e.T) <= 0) { chillEnd(); toast(X.chillWarm, 'good'); }
    else if (Date.now() >= chillT.until) { const sev = chillT.sev; chillEnd(); toast(X.chillNone, 'evil'); envDice('cold', sev); }
    else chillPaint();
  }
  // 2~10분마다 1~3번 (덮칠 때마다 세기만큼의 확률로)
  const kind = e.heat > 0 ? 'heat' : e.cold > 0 ? 'cold' : null;
  if (!kind) { envWin = null; return; }
  const now = Date.now();
  if (!envWin || envWin.kind !== kind || now >= envWin.end) {
    const len = (2 + Math.random() * 8) * 60_000, n = 1 + Math.floor(Math.random() * 3);
    envWin = { kind, end: now + len, shots: Array.from({ length: n }, () => now + len * (0.12 + Math.random() * 0.88)).sort((a, b) => a - b) };
  }
  while (envWin.shots.length && envWin.shots[0] <= now) {
    if (busy || dlg.isOpen || !world || world.isDead) { envWin.shots[0] = now + 8000; break; } // 이야기 중에는 미룬다
    envWin.shots.shift();
    const sev = kind === 'heat' ? e.heat : e.cold;
    if (Math.random() < fireChance(sev)) { if (kind === 'heat') thirstHit(sev); else chillHit(sev); }
  }
}
/** 갈증: 가방의 물을 곧바로 마시고 몸에 뿌린다 (맹물이 없으면 음료라도) — 없으면 주사위 */
function thirstHit(sev: number) {
  const X = X153[lang()], k = drinkKey(true);
  if (k) {
    const it = itemByKey(k)!, water = WATERISH.has(k);
    eatFrom(k, true, 'extra'); // 마시면 탈수도 풀린다 · 156차: 더위에 마신 것은 덤 (다음 끼니의 물을 대신하지 않는다)
    toast(withItem(water ? X.thirstSplash : X.thirstSip, it.name[lang()]));
    if (water) world?.envFxAt('splash');
    return;
  }
  toast(X.thirstNone, 'evil');
  envDice('heat', sev);
}
/** 오한: 일하는 중이면 등에 걸친 것을 두르고 버틴다 · 아니면 15초 안에 덮거나 불 곁으로 */
function chillHit(sev: number) {
  if (chillT) return;
  const X = X153[lang()], bk = state.equip?.back, bi = bk && !broken(bk) ? itemByKey(bk) : null;
  if (world?.isWorkingInside) {
    if (bi && worldOk(bi)) toast(withItem(X.chillWrapWork, bi.name[lang()]));
    else { toast(X.chillNone, 'evil'); envDice('cold', sev); }
    return;
  }
  world?.envFxAt('breath');
  const el = document.createElement('div'); el.className = 'chill-chip';
  el.innerHTML = '<i class="cc-frost" aria-hidden="true"></i><b></b><span></span><button type="button"></button>';
  document.body.appendChild(el);
  chillT = { until: Date.now() + CHILL_SEC * 1000, sev, el, tick: 0 };
  const btn = el.querySelector('button') as HTMLButtonElement;
  btn.onclick = () => { const b2 = state.equip?.back; if (b2 && !broken(b2)) campToggle(b2, document.createElement('i')); chillPaint(); };
  chillPaint();
}
function chillPaint() {
  if (!chillT) return;
  const X = X153[lang()], el = chillT.el, left = Math.max(0, Math.ceil((chillT.until - Date.now()) / 1000));
  const bk = state.equip?.back, can = !!bk && !broken(bk) && worldOk(itemByKey(bk)!), fight = !!world?.inCombat;
  el.querySelector('b')!.textContent = X.chillTitle;
  el.querySelector('span')!.textContent = can && !fight ? X.chillDo.replace('{s}', String(left)) : `${fight ? X.chillFight : X.chillNoCloak} · ${left}`;
  const btn = el.querySelector('button') as HTMLButtonElement;
  btn.textContent = X.chillBtn; btn.hidden = !can; btn.disabled = fight;
  el.classList.toggle('late', left <= 5);
}
function chillEnd() { if (chillT) { chillT.el.remove(); chillT = null; } }
/** 주사위를 굴려 체력이 깎인다: 눈 × (1 + 2 × 세기)% (극한이면 한 눈에 3%) */
function envDice(kind: 'heat' | 'cold', sev: number) {
  if (!world || world.isDead) return;
  const roll = 1 + Math.floor(Math.random() * 6), amt = maxHp() * roll * (1 + 2 * sev) / 100;
  const el = document.createElement('div'); el.className = `env-dice ${kind}`;
  el.innerHTML = '<i class="dc-cube"></i><b></b>';
  const cube = el.querySelector('.dc-cube') as HTMLElement, lab = el.querySelector('b') as HTMLElement;
  const face = (n: number) => { cube.dataset.n = String(n); cube.innerHTML = '<s></s>'.repeat(n); };
  face(1 + Math.floor(Math.random() * 6));
  document.body.appendChild(el);
  let k = 0;
  const spin = window.setInterval(() => {
    k += 1;
    if (k < 9) { face(1 + Math.floor(Math.random() * 6)); return; }
    window.clearInterval(spin);
    face(roll); el.classList.add('done');
    const lost = world && !world.isDead ? world.envHurt(amt, kind) : 0; // 156차(2): 체력이 다하면 열사 · 동사
    lab.textContent = X153[lang()].diceHp.replace('{n}', Math.max(0, Math.round(lost)).toLocaleString('en-US'));
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 500); }, 1900);
  }, 75);
}
/** 화면 위 시계 옆 기온 (현실 · 지옥 — 지금 서 있는 곳, 실내면 실내 온도) */
function paintTemp() {
  const el = hud.querySelector('.hud-time .tmp') as HTMLElement | null;
  if (!el) return;
  const e = envNow;
  el.hidden = !e;
  if (!e) return;
  el.textContent = tempText(e.T);
  el.className = `tmp t-${tempBand(e.T)}`;
  const X = X153[lang()];
  el.title = e.inside ? `${X.tempTip} · ${X.tempIn}` : X.tempTip;
}

/** 116차 설정 · 화면 '내 이름 표기하기' (123차: 아이디 → 이름. 이름이 없으면 아이디): 세상이 바뀔 때마다 다시 붙인다 */
const MYID_KEY = 'heavensmanual.myid';
let tagWorld: WorldScene | null = null;
let nameAsked = '';
function syncMyTag(force = false) {
  const a = net.account();
  // 로그인은 이름을 돌려주지 않는다 — 계정마다 한 번 프로필에서 읽어 온다 (다른 기기에서 바꾼 이름도 따라온다)
  if (a && nameAsked !== a.username) { nameAsked = a.username; void net.refreshName().then((ch) => { if (ch) syncMyTag(true); }); }
  if (!world || (!force && tagWorld === world)) return;
  tagWorld = world;
  const shown = a ? (a.name?.trim() || a.username) : '';
  world.setMyTag(lsGet(MYID_KEY) === '1' && shown ? shown : null);
}
/** 새 몸 (죽음 · 환생): 일자리 · 피로 · 굶주림은 지난 몸의 것 */
function bodyReset116() {
  if (realm() === 'real' && state.look) { const a = ageNow(); if (a !== null) state.diedAge = a; } // 158차 향년 (현실의 몸이 죽는 순간의 나이)
  delete state.inj; // 158차 부상은 이 몸의 것
  if (state.job) jobEnd('death'); // 170차 후속: 죽으면 퇴사 — 남은 급여는 그 나라 통장으로 (은행은 죽어도 남는다)
  delete state.job; delete state.jobOff;
  state.fatigue = 0; state.hunger = 0; state.mealT = 0;
  state.thirst = 0; state.drinkT = 0; delete state.fedAhead; // 153차 · 156차
  actStreak = 0; delete state.fatSlow; // 154차
  strawOn = false;
  chillEnd(); envWin = null;
}

function endTalk() {
  dlg.close();
  shop.lock(false);
  busy = false;
}
/** 34차 관리자 경제 통계: 돈이 들고 나는 곳마다 적는다 (날짜별 · 갈래별 · 현실 돈과 노전 따로). 최근 14일만 남긴다 */
function ecoDay() {
  const d = new Date(), key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  state.eco = state.eco ?? {};
  if (!state.eco[key]) {
    state.eco[key] = { e: {}, s: {}, he: {}, hs: {}, t: 0 };
    const keys = Object.keys(state.eco).sort();
    while (keys.length > 14) delete state.eco[keys.shift()!];
  }
  return state.eco[key];
}
// 48차: 2분마다 오늘(과 날이 바뀌었으면 어제) 치를 서버에 올린다 — 관리자 통계는 모든 유저의 합
const ecoPushed: Record<string, string> = {};
setInterval(() => {
  for (const k of Object.keys(state.eco ?? {}).sort().slice(-2)) { const sig = JSON.stringify(state.eco![k]); if (ecoPushed[k] === sig) continue; ecoPushed[k] = sig; void net.pushEco(k, state.eco![k]); }
}, 120_000);
function ecoLog(dir: 'earn' | 'spend', cat: string, n: number, hell = false) {
  if (!(n > 0)) return;
  // 98차: 외국인이 이 도시에서 산 물건 값 — 떠날 때 공항에서 부가세를 돌려받는다 (물건만: 가게 · 가구 · 제작)
  if (dir === 'spend' && !hell && (cat === 'shop' || cat === 'furniture' || cat === 'craft') && foreignHere() && state.region) { const v = (state.vat ??= {}); v[state.region] = (v[state.region] ?? 0) + n; }
  const d = ecoDay();
  const b = hell ? (dir === 'earn' ? d.he : d.hs) : dir === 'earn' ? d.e : d.s;
  b[cat] = (b[cat] ?? 0) + Math.round(n);
}
/** 34차 관리자 경제 통계 창: 오늘 · 최근 7일 — 갈래별로 들어온 돈·나간 돈 (현실 돈 / 노전), 지금 가진 것, 논 시간과 시간당 수입 */
function openEcoStats() {
  closeMenus();
  document.querySelector('.store-panel')?.remove();
  const L = t();
  const el = document.createElement('div');
  el.className = 'store-panel shop-menu eco-panel';
  el.innerHTML = `<div class="menu-head"><b></b><button class="menu-close">✕</button></div><p class="store-line"></p><div class="menu-list"></div>`;
  el.querySelector('.menu-head b')!.textContent = L.ecoTitle;
  el.querySelector('.store-line')!.textContent = L.ecoLine;
  (el.querySelector('.menu-close') as HTMLButtonElement).onclick = () => el.remove();
  const list = el.querySelector('.menu-list')!;
  const days = Object.keys(state.eco ?? {}).sort();
  const last = (n: number) => days.slice(-n).map((k) => state.eco![k]);
  const sum = (ds: { e: Record<string, number>; s: Record<string, number>; he: Record<string, number>; hs: Record<string, number> }[], f: 'e' | 's' | 'he' | 'hs') => { const o: Record<string, number> = {}; for (const d of ds) for (const [k, v] of Object.entries(d[f])) o[k] = (o[k] ?? 0) + v; return o; };
  const fmt = (n: number) => Math.round(n).toLocaleString('en-US');
  const cat = (k: string) => (L.ecoCats as Record<string, string>)[k] ?? k;
  const h = state.hell;
  const hold = document.createElement('p'); hold.className = 'eco-hold';
  hold.textContent = L.ecoHold.replace('{w}', priceText(Math.floor(state.wallet ?? 0))).replace('{b}', priceText(Math.floor(bankTotal()))).replace('{n}', fmt(h?.notes ?? 0)).replace('{hb}', fmt(h?.bank ?? 0));
  list.appendChild(hold);
  // 48차: 서버에 모인 모든 유저의 합 (오늘 · 7일) — 아래 표는 이 기기 것
  if (net.account()?.admin) {
    const box = document.createElement('div'); box.className = 'eco-box eco-all';
    const head = document.createElement('b'); head.textContent = L.ecoAllLoading; box.appendChild(head);
    list.appendChild(box);
    void Promise.all([net.ecoSum(1), net.ecoSum(7)]).then(([d1, d7]) => {
      box.innerHTML = '';
      for (const [title, d] of [[L.ecoAllToday, d1], [L.ecoAllWeek, d7]] as const) {
        const hh = document.createElement('b'); box.appendChild(hh);
        if (!d) { hh.textContent = `${title} · ${L.ecoAllFail}`; continue; }
        const tot = (o: Record<string, number>) => Object.values(o).reduce((a, b) => a + b, 0);
        const hrs = d.t / 3600;
        hh.textContent = `${title} · ${L.ecoAllPlayers.replace('{n}', String(d.players))} · ${L.ecoPlay.replace('{h}', hrs.toFixed(1))}`;
        const table = document.createElement('table'); table.className = 'eco-table';
        const row = (a: string, b: string, c: string, cls = '') => { const tr = document.createElement('tr'); if (cls) tr.className = cls; for (const x of [a, b, c]) { const td = document.createElement('td'); td.textContent = x; tr.appendChild(td); } table.appendChild(tr); };
        row('', L.ecoReal, L.ecoObol, 'eco-th');
        row(L.ecoIn, fmt(tot(d.e)), fmt(tot(d.he)));
        row(L.ecoOut, fmt(tot(d.s)), fmt(tot(d.hs)));
        for (const k of [...new Set([...Object.keys(d.e), ...Object.keys(d.he)])].sort((a, b) => (d.e[b] ?? 0) - (d.e[a] ?? 0)).slice(0, 6)) row('  ' + cat(k), d.e[k] ? fmt(d.e[k]) : '·', d.he[k] ? fmt(d.he[k]) : '·');
        if (hrs > 0.05) row(L.ecoPerHour, fmt(tot(d.e) / hrs), fmt(tot(d.he) / hrs), 'eco-net');
        box.appendChild(table);
      }
      const mine = document.createElement('p'); mine.className = 'eco-hold'; mine.textContent = L.ecoMineBelow; box.appendChild(mine);
    });
  }
  const today = last(1), week = last(7);
  const secs = (ds: { t: number }[]) => ds.reduce((a, d) => a + (d.t ?? 0), 0);
  for (const [title, ds] of (days.length > 1 ? [[L.ecoToday, today], [L.ecoWeek, week]] : [[L.ecoToday, today]]) as [string, typeof today][]) { // 하루치뿐이면 같은 표를 두 번 보이지 않는다
    const box = document.createElement('div'); box.className = 'eco-box';
    const hrs = secs(ds) / 3600;
    const e = sum(ds, 'e'), sp = sum(ds, 's'), he = sum(ds, 'he'), hs = sum(ds, 'hs');
    const tot = (o: Record<string, number>) => Object.values(o).reduce((a, b) => a + b, 0);
    const head = document.createElement('b'); head.textContent = `${title} · ${L.ecoPlay.replace('{h}', hrs.toFixed(1))}`; box.appendChild(head);
    const table = document.createElement('table'); table.className = 'eco-table';
    const row = (a: string, b: string, c: string, cls = '') => { const tr = document.createElement('tr'); if (cls) tr.className = cls; for (const x of [a, b, c]) { const td = document.createElement('td'); td.textContent = x; tr.appendChild(td); } table.appendChild(tr); };
    row('', L.ecoReal, L.ecoObol, 'eco-th');
    const keysIn = [...new Set([...Object.keys(e), ...Object.keys(he)])];
    const keysOut = [...new Set([...Object.keys(sp), ...Object.keys(hs)])];
    row(L.ecoIn, '', '', 'eco-sec');
    for (const k of keysIn.sort((a, b) => (e[b] ?? 0) + (he[b] ?? 0) - (e[a] ?? 0) - (he[a] ?? 0))) row(cat(k), e[k] ? fmt(e[k]) : '·', he[k] ? fmt(he[k]) : '·');
    row(L.ecoOut, '', '', 'eco-sec');
    for (const k of keysOut.sort((a, b) => (sp[b] ?? 0) + (hs[b] ?? 0) - (sp[a] ?? 0) - (hs[a] ?? 0))) row(cat(k), sp[k] ? fmt(sp[k]) : '·', hs[k] ? fmt(hs[k]) : '·');
    row(L.ecoNet, fmt(tot(e) - tot(sp)), fmt(tot(he) - tot(hs)), 'eco-net');
    if (hrs > 0.05) row(L.ecoPerHour, fmt(tot(e) / hrs), fmt(tot(he) / hrs), 'eco-net');
    box.appendChild(table);
    if (!keysIn.length && !keysOut.length) { const p = document.createElement('p'); p.className = 'bag-empty'; p.textContent = L.ecoEmpty; box.appendChild(p); }
    list.appendChild(box);
  }
  panelAt(el);
}
/** 34차 관리자 성능 표시: 초당 장면 수 · 한 장면 시간(평균/최대) · 해상도 · 메모리 · 장면 위 물체 수 · 구역 (실기기 확인용, 이 기기에만 저장) */
const PERF_KEY = 'heavensmanual.perf';
const perfOn = () => { try { return localStorage.getItem(PERF_KEY) === '1' && !!net.account()?.admin; } catch { return false; } };
let perfEl: HTMLElement | null = null;
let perfTick: (() => void) | null = null;
function setPerf(on: boolean) {
  try { if (on) localStorage.setItem(PERF_KEY, '1'); else localStorage.removeItem(PERF_KEY); } catch { /* 저장 안 되면 이번만 */ }
  if (perfTick) { app.ticker.remove(perfTick); perfTick = null; }
  perfEl?.remove(); perfEl = null;
  if (!on) return;
  perfEl = document.createElement('div');
  perfEl.className = 'perf-hud';
  document.body.appendChild(perfEl);
  let n = 0, acc = 0, worst = 0, t0 = performance.now();
  perfTick = () => {
    const dt = app.ticker.deltaMS;
    n++; acc += dt; worst = Math.max(worst, dt);
    const now = performance.now();
    if (now - t0 < 500 || !perfEl) return;
    const mem = (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory;
    const pi = world?.perfInfo();
    const r = app.renderer;
    perfEl.textContent = [
      `FPS ${(1000 / (acc / n)).toFixed(0)}  ·  ${(acc / n).toFixed(1)}ms / max ${worst.toFixed(0)}ms`,
      `${r.name ?? 'renderer'} · res ${r.resolution} · ${r.width}×${r.height}${mem ? ` · JS ${(mem.usedJSHeapSize / 1048576).toFixed(0)}MB` : ''}`,
      pi ? `${pi.zone}${pi.room ? ` (${pi.room})` : ''} ${pi.W}×${pi.H} · walkers ${pi.walkers} · objects ${pi.objects} · nodes ${pi.sprites}` : scene,
    ].join('\n');
    n = 0; acc = 0; worst = 0; t0 = now;
  };
  app.ticker.add(perfTick);
}
/** 34차: ✕로 그만둔 대화면 정리하고 true (환전상·환생관 상담 곳곳에서 묻는다) */
function dropped(): boolean {
  if (!dlg.cancelled) return false;
  world?.setLook(bodyLook());
  endTalk();
  return true;
}

/** 되팔 때 값: 산 값의 4할 (적어도 1) · 100차: 강화한 장비는 조금 더 (enhSellMul) · 105차: 지옥 장비는 강화 한 단계마다 +30,000닢 · 밀수품은 smugSell */
const sellPrice = (it: ItemDef) => (it.smug ? smugSell(it) : isAmmo(it) ? Math.max(1, Math.floor(it.price * 0.4 * ammoSellLot(it) / ammoBundle(it))) : gearSellBase(it));
/**
 * 105차 강화한 지옥 장비의 웃돈: 단계마다 30,000닢 (순수한 에틸라 한 번 값) — +3 +90,000 · +7 +210,000
 * 실제로 든 가루(+7 무기 평균 15.5번)에는 못 미치니 강화해서 되파는 돈벌이 고리는 없다. 현실 장비는 강화가 없어(35차) 웃돈도 없다
 */
const ENH_SELL_STEP = 30_000;
function gearSellBase(it: ItemDef) { return Math.max(1, Math.floor(it.price * 0.4 * enhSellMul(it.enh ?? 0))) + (it.hell && !it.heaven ? ENH_SELL_STEP * Math.max(0, it.enh ?? 0) : 0); }
/**
 * 100차 강화한 장비의 되팔 값 배수: 1 + 0.15n + 0.01n² (많아야 4배)
 * +1 1.16 · +3 1.54 · +6 2.26 · +9 3.16 · +12 4 — 에틸라에 든 값(+3 3병 · +6 14.5병 · +9 124.5병, 한 병 30,000닢)에는 한참 못 미친다
 */
function enhSellMul(n: number) { return n > 0 ? Math.min(4, 1 + 0.15 * n + 0.01 * n * n) : 1; }

// ───────────────────────── 100차 밀수 (지옥 1층 파를로 · 도시마다 간판 없는 사무실) ─────────────────────────
/** 밀수 포장 값: 파를로 1,000,000닢 · 간판 없는 사무실 ₩10,000,000 (= ฿250,000) — 한 번에 한 점 */
const SMUG_HELL_FEE = 1_000_000, SMUG_REAL_FEE = 250_000;
/** 밀수품을 건너간 세계에서 팔 때: 제 세계의 되팔 값을 환율대로 바꾼 값의 5분의 1 (현실 → 지옥은 '지옥 갈 때' 값, 지옥 → 현실은 '환생할 때' 값) */
const SMUG_SELL_CUT = 5;
function smugSell(it: ItemDef): number {
  const r = realm();
  if (r === 'heaven') return 1 / wonRate(); // 천국에선 한 푼 — ₩1 (바트로 보면 ฿1)
  const base = gearSellBase(it);
  const here = r === 'hell' ? 'hell' : 'real';
  if (it.smug === here) return base;
  const x = xchCfg();
  return Math.max(1, Math.floor(here === 'real' ? (base * x.bahtPerObol) / SMUG_SELL_CUT : base / x.cashPerObol / SMUG_SELL_CUT));
}
/** 밀수 포장할 수 있는 것: 그 세계의 물건 · 걸친 것 말고 남는 것 (화살 · 탄약 · 특별히 쓰는 물건 · 박살난 것 · 천국 · 세계를 건너는 것은 뺀다) */
function smugCandidates(from: 'hell' | 'real'): ItemDef[] {
  return Object.keys(state.bag ?? {}).filter((k) => (state.bag?.[k] ?? 0) > 0 && sellFree(k) > 0).map((k) => itemByKey(k))
    .filter((it) => !!it && !it.smug && !it.heaven && !it.cross && !it.wreck && !it.use && it.unit !== 'g' && !isAmmo(it) && it.price > 0 && it.store !== 'talus' && it.store !== 'star' && (from === 'hell' ? !!it.hell : !it.hell));
}
/** 지옥 돈으로 치른다: 손에 든 노전부터, 모자라면 지옥 은행에서 */
function payHellNotes(n: number): boolean {
  const h = hellState();
  if (Math.floor(h.notes) + Math.floor(h.bank ?? 0) < n) return false;
  const hand = Math.min(n, Math.floor(h.notes));
  h.notes -= hand; h.bank = (h.bank ?? 0) - (n - hand);
  return true;
}
/** 현실 돈으로 치른다: 지갑부터, 모자라면 통장에서 */
function payCashBank(n: number): boolean {
  if (Math.floor(state.wallet ?? 0) + Math.floor(state.bank ?? 0) < n) return false;
  const hand = Math.min(n, Math.floor(state.wallet ?? 0));
  state.wallet = (state.wallet ?? 0) - hand; state.bank = (state.bank ?? 0) - (n - hand);
  return true;
}
/** 밀수 포장 창: 물건 하나를 골라 값을 치르면 'sm:키'로 바꿔 넣는다 (내구도는 그대로) */
function smugPanel(from: 'hell' | 'real', fee: number, feeText: string, who: string, done: (it: ItemDef) => void) {
  closeMenus();
  document.querySelector('.store-panel')?.remove();
  const L = t();
  const el = document.createElement('div');
  el.className = 'store-panel shop-menu smug-panel';
  el.innerHTML = `<div class="menu-head"><b></b><button class="menu-close">✕</button></div><p class="store-line"></p><div class="menu-list"></div>`;
  el.querySelector('.menu-head b')!.textContent = L.smugTitle;
  el.querySelector('.store-line')!.textContent = (from === 'hell' ? L.smugLineHell : L.smugLineReal).replace('{p}', feeText);
  (el.querySelector('.menu-close') as HTMLButtonElement).onclick = () => el.remove();
  const list = el.querySelector('.menu-list')!;
  for (const it of smugCandidates(from)) {
    const row = itemRow(it, `×${sellFree(it.key)}`, async () => {
      if (!(await confirmBox(L.smugAsk.replace('{item}', it.name[lang()]).replace('{p}', feeText), L.smugGo))) return;
      if (sellFree(it.key) <= 0) return;
      if (!(from === 'hell' ? payHellNotes(fee) : payCashBank(fee))) { toast(from === 'hell' ? L.parloPoor : L.mafiaPoor); return; }
      ecoLog('spend', 'smuggle', fee, from === 'hell');
      const nk = `sm:${it.key}`;
      state.bag![it.key] = Math.max(0, (state.bag![it.key] ?? 1) - 1);
      state.bag![nk] = (state.bag![nk] ?? 0) + 1;
      if (state.dura?.[it.key] !== undefined) { state.dura[nk] = state.dura[it.key]; if (state.duraFloor?.[it.key]) state.duraFloor[nk] = state.duraFloor[it.key]; if (!((state.bag![it.key] ?? 0) > 0)) { delete state.dura[it.key]; delete state.duraFloor?.[it.key]; } }
      save(state); renderHud(); renderQuick();
      sfx.thud(sfx.spot(0, 0));
      el.remove();
      const got = itemByKey(nk);
      npcSay(who, (from === 'hell' ? L.parloDone : L.mafiaDone).replace('{item}', it.name[lang()]));
      done(got);
    });
    list.appendChild(row);
  }
  panelAt(el);
}
/** 100차 지옥 1층 밀수업자 파를로: 지옥 물건 하나를 묶어 다음 생(현실)으로 */
async function talkToParlo() {
  if (busy || dlg.isOpen) return;
  const L = t();
  busy = true;
  const name = (L.hvName as Record<string, string[]>).parlo[0];
  dlg.open({ name, portrait: 'parlo', exit: true }); // 109차: 대화창에 파를로 그림
  await dlg.say(pick(L.parloGreet));
  const feeT = priceText(SMUG_HELL_FEE, true);
  for (;;) {
    const c = await dlg.choose([L.parloOptPack.replace('{p}', feeT), L.parloOptHow, L.parloOptBye]);
    if (c === 1) { for (const line of L.parloHow) { await dlg.say(line); if (dlg.cancelled) break; } if (dlg.cancelled) break; continue; }
    if (c !== 0 || dlg.cancelled) break;
    const h = hellState();
    if (Math.floor(h.notes) + Math.floor(h.bank ?? 0) < SMUG_HELL_FEE) { await dlg.say(L.parloPoor); continue; }
    if (!smugCandidates('hell').length) { await dlg.say(L.parloNone); continue; }
    endTalk();
    smugPanel('hell', SMUG_HELL_FEE, feeT, name, () => undefined);
    return;
  }
  if (!dlg.cancelled) await dlg.say(pick(L.parloBye));
  endTalk();
}
/** 100차 간판 없는 사무실의 두목: 현실 물건 하나를 묶어 저승(지옥)으로 */
async function mafiaTalk() {
  if (busy || dlg.isOpen) return;
  const L = t();
  busy = true;
  const seoul = world?.zone.city === 'seoul', cityC = cityOfZone(world?.zone);
  const name = seoul ? L.mafiaBossKr : L.mafiaBossTh;
  dlg.open({ name, exit: true });
  await dlg.say(pick(L.mafiaGreet));
  const feeT = cashText(SMUG_REAL_FEE, cityC);
  for (;;) {
    const c = await dlg.choose([L.mafiaOptPack.replace('{p}', feeT), L.mafiaOptHow, L.mafiaOptBye]);
    if (c === 1) { for (const line of L.mafiaHow) { await dlg.say(line.replace('{p}', feeT)); if (dlg.cancelled) break; } if (dlg.cancelled) break; continue; }
    if (c !== 0 || dlg.cancelled) break;
    if (Math.floor(state.wallet ?? 0) + Math.floor(state.bank ?? 0) < SMUG_REAL_FEE) { await dlg.say(L.mafiaPoor); continue; }
    if (!smugCandidates('real').length) { await dlg.say(L.mafiaNone); continue; }
    endTalk();
    smugPanel('real', SMUG_REAL_FEE, feeT, name, () => undefined);
    return;
  }
  if (!dlg.cancelled) await dlg.say(pick(L.mafiaBye));
  endTalk();
}

// ───────────────────────── 100차 지전송금 (성소 · 천상은행 → 지옥에 있는 친구의 지옥 은행) ─────────────────────────
/** 천상은행 지옥송금: 전생의 선업만큼 수수료가 준다 — 선업 100이면 없다 (매일 기부 · 기도를 꽉 채우면 하루 약 4.8, 석 주쯤 착하게 산 사람) */
const REMIT_FREE_GOOD = 100;
function remitDiscount(): number { return Math.max(0, Math.min(1, (state.deeds?.good ?? 0) / REMIT_FREE_GOOD)); }
/** 값 a(바트)를 보낼 때 수수료 — 환율 설정의 '지옥 갈 때' 수수료와 같다 (천상은행은 선업만큼 덜) */
function remitFee(a: number, via: net.RemitVia): number {
  const x = xchCfg(), f = Math.ceil(a * x.cashFeeRate) + x.cashFeeBase;
  return via === 'heaven' ? Math.ceil(f * (1 - remitDiscount())) : f;
}
/** 보낼 수 있는 돈: 성소는 지갑 + 통장, 천상은행은 현실 통장만 */
const remitHave = (via: net.RemitVia) => (via === 'heaven' ? Math.floor(state.bank ?? 0) : Math.floor(state.wallet ?? 0) + Math.floor(state.bank ?? 0));
function remitPay(n: number, via: net.RemitVia): boolean {
  if (via !== 'heaven') return payCashBank(n);
  if (Math.floor(state.bank ?? 0) < n) return false;
  state.bank = (state.bank ?? 0) - n;
  return true;
}
function openRemit(via: net.RemitVia) {
  const L = t();
  if (!net.account()) { toast(L.remitLogin); return; }
  closeMenus();
  document.querySelector('.store-panel')?.remove();
  const x = xchCfg(), R = x.cashPerObol;
  const cost = (n: number) => n * R + remitFee(n * R, via);
  const el = document.createElement('div');
  el.className = 'store-panel shop-menu remit-panel';
  el.innerHTML = `<div class="menu-head"><b></b><button class="menu-close">✕</button></div><p class="store-line"></p><div class="menu-list"></div>`;
  el.querySelector('.menu-head b')!.textContent = L.remitBtn[via];
  const g = state.deeds?.good ?? 0, d = remitDiscount();
  const karma = via !== 'heaven' ? '' : ' ' + (d > 0 ? L.remitKarma.replace('{g}', fmtKarma(g)).replace('{d}', String(Math.round(d * 100))).replace('{max}', String(REMIT_FREE_GOOD)) : L.remitKarmaNone.replace('{max}', String(REMIT_FREE_GOOD)));
  el.querySelector('.store-line')!.textContent = `${L.remitWhat[via]}${karma}`; // 160차: 환율 · 수수료 규칙은 아래 계산표 첫 줄에 (같은 것을 두 번 쓰지 않는다)
  (el.querySelector('.menu-close') as HTMLButtonElement).onclick = () => el.remove();
  const list = el.querySelector('.menu-list')!;
  // 160차: 한 장의 송금 창 — 잔액 · 보낼 노전(직접 적기 · +1 · +10 · +100 · 최대) · 환율 · 수수료(선업 할인) · 나가는 돈 · 보낸 뒤 잔액이 적는 대로 바로 계산된다 · 받을 사람(아이디 또는 이름) · 한 줄
  const X6 = X160[lang()];
  const have0 = remitHave(via);
  const maxN = (() => { let n = Math.max(0, Math.floor(have0 / (R * (1 + x.cashFeeRate * (via === 'heaven' ? 1 - remitDiscount() : 1))))); while (n > 0 && cost(n) > have0) n--; return n; })();
  const fm = document.createElement('div'); fm.className = 'remit-form';
  fm.innerHTML = `<div class="rm-bal"><span></span><b></b></div><label class="rm-amt"><span></span><div class="rm-row"><input type="number" inputmode="numeric" min="1" step="1" class="parcel-input rm-n"><em></em></div></label><div class="rm-quick"></div><dl class="rm-calc"></dl><p class="rm-warn" hidden></p>`;
  (fm.querySelector('.rm-bal span') as HTMLElement).textContent = via === 'heaven' ? X6.rmBalHeaven : X6.rmBalTemple;
  (fm.querySelector('.rm-bal b') as HTMLElement).textContent = moneyText(have0);
  (fm.querySelector('.rm-amt > span') as HTMLElement).textContent = X6.rmAmt;
  (fm.querySelector('.rm-row em') as HTMLElement).textContent = X6.rmUnit;
  const nIn = fm.querySelector('.rm-n') as HTMLInputElement, calc = fm.querySelector('.rm-calc') as HTMLElement, warn = fm.querySelector('.rm-warn') as HTMLElement;
  const quick = fm.querySelector('.rm-quick') as HTMLElement;
  const to = document.createElement('input'); to.className = 'parcel-input'; to.maxLength = 32; to.placeholder = L.remitTo; to.autocomplete = 'off';
  const note = document.createElement('input'); note.className = 'parcel-input'; note.maxLength = 80; note.placeholder = L.remitNote;
  const go = document.createElement('button'); go.className = 'primary rm-go'; go.textContent = L.remitGo[via];
  const nNow = () => Math.max(0, Math.floor(Number(nIn.value) || 0));
  const paint = () => {
    const n = nNow(), a = n * R, f = n > 0 ? remitFee(a, via) : 0, d = via === 'heaven' ? remitDiscount() : 0;
    const rows: [string, string, string?][] = [[L.remitRate.replace('{r}', moneyText(R)).replace('{q}', String(Math.round(x.cashFeeRate * 1000) / 10)).replace('{c}', moneyText(x.cashFeeBase)), ''], [X6.rmSend, moneyText(a)], [X6.rmFee + (d > 0 ? ` (${X6.rmFeeDisc.replace('{d}', String(Math.round(d * 100)))})` : ''), moneyText(f)], [X6.rmTotal, moneyText(a + f), 'sum'], [X6.rmAfter, moneyText(Math.max(0, have0 - a - f)), have0 - a - f < 0 ? 'neg' : 'after']];
    calc.innerHTML = '';
    for (const [k, v, c] of rows) { const dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = k; dd.textContent = v; const cl = c ?? (v ? '' : 'rate'); if (cl) { dt.className = cl; dd.className = cl; } calc.append(dt, dd); }
    const short = n > 0 && a + f > have0;
    warn.hidden = !short; warn.textContent = short ? X6.rmShort : '';
    go.disabled = n < 1 || short || !to.value.trim();
    go.title = n < 1 ? X6.rmNeedAmt : !to.value.trim() ? X6.rmNeedTo : X6.rmGets.replace('{n}', n.toLocaleString('en-US'));
  };
  for (const [lab, v] of [['+1', 1], ['+10', 10], ['+100', 100], [X6.rmMax, -1]] as [string, number][]) {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = lab;
    b.onclick = () => { nIn.value = String(v < 0 ? maxN : Math.min(maxN || v, nNow() + v)); paint(); };
    quick.appendChild(b);
  }
  nIn.max = String(Math.max(1, maxN)); nIn.placeholder = maxN > 0 ? `1 ~ ${maxN.toLocaleString('en-US')}` : '0';
  nIn.oninput = paint; to.oninput = paint;
  go.onclick = async () => {
    const n = nNow(), a = n * R, f = remitFee(a, via), who = to.value.trim();
    if (n < 1) { nIn.focus(); return; }
    if (!who) { to.focus(); return; }
    if (remitHave(via) < a + f) { toast(L.remitPoor); return; }
    go.disabled = true;
    const r = await net.remitSend(who, n, via, note.value.trim());
    if (r.r !== 'ok') { toast(r.r === 'nouser' ? L.remitNoUser : r.r === 'self' ? L.remitSelf : r.r === 'nothell' ? L.remitNotHell : r.r === 'wait' ? L.remitWait : r.r === 'login' ? L.remitLogin : L.remitFail); paint(); return; }
    if (!remitPay(a + f, via)) { if (via === 'heaven') state.bank = 0; else { state.wallet = 0; state.bank = 0; } } // 보내는 사이 돈이 줄었으면 남은 만큼 (서버에는 이미 갔다)
    ecoLog('spend', 'remit', a + f);
    save(state); renderHud();
    if (via === 'temple') { if (!world?.floatLantern()) world?.prayLight(); } else world?.prayLight();
    sfx.sparkle();
    toast(L.remitSent[via].replace('{who}', r.name ?? who).replace('{n}', n.toLocaleString('en-US')), 'good');
    el.remove();
  };
  if (maxN < 1) { const p = document.createElement('p'); p.className = 'bag-empty'; p.textContent = L.remitNoAmt.replace('{a}', moneyText(cost(1))); list.append(fm, p); nIn.disabled = true; quick.querySelectorAll('button').forEach((b) => { (b as HTMLButtonElement).disabled = true; }); paint(); }
  else { list.append(fm, to, note, go); paint(); setTimeout(() => nIn.focus(), 50); }
  panelAt(el);
}
/** 지옥 은행 창구를 열 때: 와 있는 지전을 한꺼번에 통장으로 (노을과의 정벌 중엔 받지 않는다 — 돌아가면 지옥 살림이 되돌려지니까) */
async function claimRemits(): Promise<string | null> {
  if (crusading() || !net.account()) return null;
  const got = await Promise.race([net.remitClaim(), new Promise<null>((r) => setTimeout(() => r(null), 4000))]);
  if (!got?.length) return null;
  const L = t(), h = hellState();
  const sum = got.reduce((a, r) => a + Math.max(0, Math.floor(Number(r.notes) || 0)), 0);
  if (!((h.bank ?? 0) > 0)) h.bankAt = Date.now();
  h.bank = (h.bank ?? 0) + sum;
  ecoLog('earn', 'remit', sum, true);
  save(state);
  return L.remitGot.replace('{list}', got.slice(0, 4).map((r) => L.remitGotItem.replace('{who}', r.from).replace('{n}', Math.floor(Number(r.notes) || 0).toLocaleString('en-US')).replace('{via}', L.remitVia[r.via] ?? '')).join(', ') + (got.length > 4 ? ` +${got.length - 4}` : ''));
}
type ShopTab = ItemCat | 'sell';
/** 이 세계 돈으로 값이 매겨지는 내 물건 (지옥 = 노전 물건, 현실 = 바트 물건). 끼고 있는 건 팔지 않는다 */
/** 44차: 팔 수 있는 수 = 가방의 수 − 몸에 걸친 수 (우주새·유황새 계산대에서도 — 걸친 것까지 세어 '×2'로 보이던 것) */
function sellFree(k: string) {
  const it = itemByKey(k);
  if (isAmmo(it)) return Math.floor(ammoHave(it) / ammoSellLot(it)); // 48차: 화살·탄약은 묶음으로 판다 · 104차 화살은 10대씩
  const worn = Object.values(state.equip ?? {}).filter((x) => x === k).length;
  return Math.max(0, (state.bag?.[k] ?? 0) - worn);
}
/** 48차: 판 만큼 덜어 낸다 (화살·탄약은 묶음 단위) */
function sellTake(k: string, n: number) {
  const it = itemByKey(k);
  if (isAmmo(it)) { ammoTake(it, n * ammoSellLot(it)); ammoGear(); return; }
  state.bag![k] = (state.bag![k] ?? 0) - n;
}
/** 45차: 천국의 물건은 현실·지옥에서 팔리지 않는다 · 100차 밀수품은 어느 세계에서나 (값은 smugSell) */
function sellOk(it: ItemDef | undefined, hell: boolean) {
  const here = hell ? 'hell' : realm() === 'heaven' ? 'heaven' : 'real';
  return !!it && it.price > 0 && !it.keep && (!!it.smug || (hell ? (!!it.hell && !it.heaven) || it.store === 'talus' : worldOf(it) === here && it.store !== 'talus'));
}
/** 105차: 그 물건을 몇 개 끼고 있나 (반지 두 칸에 같은 반지를 끼면 2) */
const wornN = (k: string) => Object.values(state.equip ?? {}).filter((x) => x === k).length;
/** 105차: 끼고 있어서 목록에 없는 물건 — 팔기 · 맡기기 목록 끝에 '벗어야 …' 한 줄 (목록에서 말없이 빠져 '왜 안 팔리지' 하던 것) */
function wornNote(list: Element, kind: 'sell' | 'store', hell: boolean) {
  const bag = state.bag ?? {};
  const n = [...new Set(Object.values(state.equip ?? {}))].filter((k): k is string => !!k && (bag[k] ?? 0) - wornN(k) <= 0 && (kind === 'store' ? !!itemByKey(k) : sellOk(itemByKey(k), hell))).length;
  if (!n) return;
  const p = document.createElement('p'); p.className = 'cage-note worn-note';
  p.textContent = (kind === 'sell' ? t().wornSellNote : t().wornStoreNote).replace('{n}', String(n));
  list.appendChild(p);
}
function sellable(hell: boolean) {
  const bag = state.bag ?? {};
  const ok = (it: ItemDef) => sellOk(it, hell);
  return [...Object.keys(bag).filter((k) => bag[k] > 0).map(itemByKey).filter((it) => ok(it) && !isAmmo(it) && sellFree(it.key) > 0), ...ammoKinds().filter((it) => ok(it) && sellFree(it.key) > 0)]; // 48차: 화살·탄약도
}

/** 상품 창: 고른 물건(사기·팔기)을 돌려준다. '나가기'나 창 밖 빈 곳을 누르면 null */
// ───────────────────────── 21차: 미스 황에게 길 묻기 ─────────────────────────
/** 거리에 나가면 그 건물 위에 표시 (미스 황이 알려 준 곳) */
let pendingGuide: number | null = null;
/** 46차: 우주새 문에서 가까운 은행 · 철물점(수리) · 장비를 파는 곳(공구·마체테 가게 · 골동품 칼 가게)만 — 헬스장 · 편의점 · 마사지는 묻지 않아도 보인다 */
async function nearbyPlaces() {
  const L = t();
  const z = await loadZone(homeZone());
  const d = z.door;
  // 55차: 묻기 탭에 적어 둔 곳이 정작 은행 · 철물점만 나오던 것 — 종교시설 · 병원 · 약국 · 마사지 · 편의점 · 헬스장 · 도장 · 호텔 · 우체국까지
  const K = L.placeKinds as Record<string, string>;
  const want: [string, (b: Building) => boolean][] = [
    [K.bank, (b) => hasBank(b)],
    // 56차: 종교시설은 종교마다 따로 (불교 사원 · 교회·성당 · 모스크 · 구르드와라)
    [L.placeTemple, (b) => roomKindOf(b) === 'temple'],
    [L.placeChurch, (b) => roomKindOf(b) === 'church'],
    [L.placeMosque, (b) => roomKindOf(b) === 'mosque'],
    [L.placeGurdwara, (b) => roomKindOf(b) === 'gurdwara'],
    [K.clinic, (b) => roomKindOf(b) === 'clinic' || roomKindOf(b) === 'pharmacy'],
    [K.massage, (b) => roomKindOf(b) === 'massage'],
    [K.mart, (b) => roomKindOf(b) === 'mart'],
    [K.gym, (b) => roomKindOf(b) === 'gym' || roomKindOf(b) === 'dojo'],
    [L.placeHotel, (b) => roomKindOf(b) === 'lobby'],
    [L.placePost, (b) => roomKindOf(b) === 'post'],
    [L.placeTools, (b) => roomKindOf(b) === 'hardware'], // 38차: 무기 수리 — 큰길가 철물점
    [L.placeGear, (b) => streetSeller(b) === 'tools' && roomKindOf(b) !== 'hardware'],
    [L.placeAntique, (b) => streetSeller(b) === 'antique'],
  ];
  const out: { label: string; name: string; k: number; dir: string; m: number }[] = [];
  for (const [label, test] of want) {
    let best = -1, bd = 1e9;
    z.buildings.forEach((b, k) => {
      if (!canEnter(b) || !test(b) || out.some((o) => o.k === k)) return;
      const dd = Math.hypot(b.i0 + b.w / 2 - d.i, b.j0 + b.d / 2 - d.j);
      if (dd < bd) { bd = dd; best = k; }
    });
    if (best < 0) continue;
    const b = z.buildings[best];
    const di = b.i0 + b.w / 2 - d.i, dj = b.j0 + b.d / 2 - d.j;
    // 수쿰빗이 가로(i)로 놓였다: +i = 프롬퐁 쪽, -i = 나나 쪽, -j = 홀수 소이 쪽(대로 북쪽), +j = 짝수 소이 쪽(남쪽)
    const ew = Math.abs(di) > 6 ? (di > 0 ? L.dirs.e : L.dirs.w) : '';
    const ns = Math.abs(dj) > 6 ? (dj > 0 ? L.dirs.s : L.dirs.n) : '';
    const dir = [ew, ns].filter(Boolean).join(L.dirs.and) || L.dirs.here;
    out.push({ label, name: (label === L.placeKinds.bank && bankName(b, lang())) || buildingName(b, lang()), k: best, dir, m: Math.max(10, Math.round(bd * 3 / 10) * 10) });
  }
  return out;
}

// ───────────────────────── 20차: 훔치기 ─────────────────────────
/** 걸려서 쫓겨난 뒤 거리에 나가면 대식자가 온다 */
let pendingEater = false;
/** 처음 한 번은 그 가게의 가장 싼 무기를 반드시 훔친다 */
function freeSteal(it: ItemDef, shelf: { it: ItemDef; price: number }[]) {
  if (state.stoleOnce || it.cat !== 'weapon' || !it.atk) return false;
  const ws = shelf.filter((x) => x.it.cat === 'weapon' && !!x.it.atk); // 탄약·화살은 무기가 아니다
  return !!ws.length && Math.min(...ws.map((x) => x.price)) === shelf.find((x) => x.it.key === it.key)?.price;
}
/** 쌀수록 쉽고 비쌀수록 어렵다 (민첩이 조금 돕는다): ฿10 ≈ 70% · ฿100 ≈ 50% · ฿1,000 ≈ 27% · ฿10,000 ≈ 5% */
function stealChance(it: ItemDef, price: number, shelf: { it: ItemDef; price: number }[]) {
  if (freeSteal(it, shelf)) return 1;
  return Math.min(0.99, (Math.max(0.04, Math.min(0.9, 0.93 - Math.log10(Math.max(1, price)) * 0.22 + stats().agi * 0.004)) + maskSteal()) * stealMul(trait())); // 122차 도벽: 원래 확률의 1.1배
}
/** 25차: 검은 마스크를 쓰면 현실과 지옥에서 훔치기 확률이 오른다 */
function maskSteal() {
  if (realm() !== 'real' && realm() !== 'hell') return 0;
  return Object.values(state.equip ?? {}).reduce((s, k) => s + (k ? itemByKey(k)?.steal ?? 0 : 0), 0);
}
/** 훔치기 한 번: 악행은 늘 기록된다. 성공하면 가방에 (그 자리에서 먹는 음식은 먹는다) */
function trySteal(it: ItemDef, price: number, shelf: { it: ItemDef; price: number }[]) {
  const ok = Math.random() < stealChance(it, price, shelf);
  recordDeed('steal');
  state.stoleOnce = true;
  if (ok) {
    if (it.now) { if (!vegBlocked(it)) { ateFood(it); world?.heal(healOf(it)); } else addToBag(it); } // 122차: 채식주의자는 훔친 고기 요리를 먹지 않고 챙긴다
    else addToBag(it);
  }
  save(state);
  updateHud();
  renderQuick();
  return ok;
}
/** 물건 줄 옆에 '훔치기' 단추 (확률을 보여 준다) */
function withSteal(row: HTMLButtonElement, it: ItemDef, price: number, shelf: { it: ItemDef; price: number }[], act: () => void) {
  if (realm() === 'heaven' || realm() === 'ghost') return row;
  const wrap = document.createElement('div');
  wrap.className = 'bag-row steal-row';
  const side = document.createElement('div');
  side.className = 'bag-side';
  const b = document.createElement('button');
  b.className = 'b-steal';
  const pc = Math.round(stealChance(it, price, shelf) * 100);
  // 20차 → 손 이모지 대신 도트 복면 그림 + '훔치기' 글자 + 확률 (기종마다 모양이 다른 이모지는 쓰지 않는다)
  const ic = itemIcon('steal');
  ic.className = 'icon';
  const lb = document.createElement('small');
  lb.textContent = t().stealShort;
  const pcEl = document.createElement('b');
  pcEl.textContent = `${pc}%`;
  b.append(ic, lb, pcEl);
  b.title = t().stealBtn.replace('{p}', String(pc));
  b.setAttribute('aria-label', b.title);
  b.onclick = (e) => { e.stopPropagation(); act(); };
  side.appendChild(b);
  wrap.append(row, side);
  return wrap;
}
/** 거리·지옥 가게에서 훔치기: 성공하면 슬쩍, 걸리면 주인이 소리치고 대식자가 잡으러 온다 */
function streetSteal(it: ItemDef, price: number, shelf: { it: ItemDef; price: number }[], panel: HTMLElement, redraw: () => void) {
  const L = t();
  if (trySteal(it, price, shelf)) { toast(L.stealOk.replace('{item}', it.name[lang()]), 'evil'); if (trait() === 'excon') world?.sendEater(); redraw(); return; } // 122차 전과자: 들키지 않아도 대식자가 곧장 온다
  panel.remove();
  toast(L.stealCaught, 'evil');
  world?.sendEater();
}

/** 20차: 앵무새는 말이 없다. 아주 가끔 한 마디 */
async function talkToParrot() {
  if (busy || dlg.isOpen || realm() === 'heaven') return; // 127차: 천국에는 앵무새가 없다
  const L = t();
  busy = true;
  shop.lock(true);
  dlg.open({ name: L.parrot, portrait: 'parrot' });
  await dlg.say(Math.random() < 0.01 ? L.parrotRare : '......');
  // 29차 먹이 주기 → 127차: 값을 바로 내던 것을 가방에서 골라 주는 것으로. 현실은 우주새가 도시마다 파는 먹이 셋(해바라기씨 과자 · 고구마 · 완두콩 봉지)만,
  //   지옥은 지옥 음식이면 무엇이든 (천국에는 앵무새가 없다). 준 뒤는 예전과 같다 (먹인 횟수 1~144 · 30분 수수료 2% 덜 · 108 · 144번째 환영 · 가끔 여자 목소리)
  const X = X127[lang()];
  const c = await dlg.choose([X.feedBtn, L.parrotLeave]);
  if (c === 0) {
    const ok = parrotFeedOk();
    const have = Object.keys(state.bag ?? {}).filter((k) => (state.bag![k] ?? 0) > 0 && ok(itemByKey(k)));
    if (!have.length) {
      if (!inHell()) { await dlg.say(X.feedLook); await dlg.say(withItem(X.feedSold, itemByKey((FEED_OF_CITY as Record<string, string>)[hereCity()] ?? 'pfeed_seeds').name[lang()])); }
      else await dlg.say(X.feedNoneElse);
      endTalk();
      return;
    }
    dlg.close();
    const k = await pickFeedFromBag(ok, X.feedPick, inHell() ? X.feedNotHere : X.feedNotReal);
    if (!k || !((state.bag?.[k] ?? 0) > 0)) { endTalk(); return; }
    const it = itemByKey(k);
    state.bag![k] -= 1;
    if (state.bag![k] <= 0) { delete state.bag![k]; if (state.quick === k) state.quick = undefined; }
    // 34차: 먹이 준 횟수 (1~144를 돈다) — 108번째엔 경계의 해변, 144번째엔 우주 어딘가의 유리 바닥 방이 잠깐 보인다
    const fed = (state.parrotFed ?? 0) % 144 + 1;
    state.parrotFed = fed;
    state.parrotAt = Date.now(); // 43차: 30분 동안 비싼 물건 꺼내는 수수료 2% 덜
    save(state); renderHud(); renderQuick();
    dlg.open({ name: L.parrot, portrait: 'parrot' });
    shop.crest(true);
    const lines = k === 'pfeed_seeds' ? L.parrotEat : k === 'pfeed_potato' ? X.eatPotato : k === 'pfeed_peas' ? X.eatPeas : X.eatAny;
    await dlg.say(withItem(pick(lines), it.name[lang()]));
    if (fed !== 108 && fed !== 144 && Math.random() < 0.25) { await dlg.say(L.parrotVoice); await dlg.say(pick(L.parrotAfter)); }
    shop.crest(false);
    if (fed === 108 || fed === 144) { await parrotVision(fed === 108 ? 'shore' : 'void'); return; }
  }
  endTalk();
}
/**
 * 34차 앵무새가 보여 주는 곳: 하얗게 바래며 잠깐 다른 곳에 서 있다 — 혼잣말 한마디 뒤 다시 우주새.
 * 저장(세계·자리)은 건드리지 않는다. 그동안 다른 것은 누를 수 없다 (busy)
 */
async function parrotVision(kind: 'shore' | 'void') {
  const L = t();
  dlg.close();
  const fx = worldFade('heaven', false);
  await fx.covered;
  shop.stop();
  shop.root.visible = false;
  hud.hidden = true;
  const z = kind === 'shore' ? borderZone(L.borderName) : voidZone(L.voidName);
  const v = new WorldScene(app, z, bodyLook(), () => undefined, hooks, maxHp(), { realm: 'border' });
  app.stage.addChild(v.root);
  v.setLook(bodyLook());
  v.setGear(gear());
  v.placeNear(z.spawn.i, z.spawn.j, maxHp());
  v.setStance('talk');
  v.start();
  if (kind === 'shore') showPlace(L.borderName, L.borderSub);
  fx.done();
  await new Promise((r) => setTimeout(r, 2600));
  dlg.open({ name: '', monologue: true });
  for (const line of kind === 'shore' ? L.parrotSee108 : L.parrotSee144) await dlg.say(line);
  dlg.close();
  await new Promise((r) => setTimeout(r, 900));
  const fx2 = worldFade('heaven', false);
  await fx2.covered;
  v.stop();
  v.destroy();
  shop.root.visible = true;
  shop.start();
  hud.hidden = false;
  renderHud();
  fx2.done();
  endTalk();
}

// ───────────────────────── 31차 염소대왕 ─────────────────────────
/**
 * 지옥에 떨어진 자가 맨 먼저 오는 곳: 지옥 142층 염소대왕의 방 (판관석 뒤에 앉은 염소대왕). 싸우지 않는다.
 * death = 현실에서 죽어 떨어짐 · chose = 살지 않기로 결정 · returned = 살기로 결정하지 않은 채 며칠 비웠다가 (모르는 사이에 죽었다) ·
 * visit = 상담이 끝난 뒤나 관리자가 찾아왔을 때 (꾸중 없이 묻고 답하기만). 방을 나서면 카르마에 맞는 층의 휴식 마을로 떨어진다
 */
type GkWhy = 'death' | 'chose' | 'returned';
let gkPending: { reason: GkWhy; want: number } | null = null;
async function talkToGoatKing(reason: GkWhy | 'visit' | 'walk', want = 0) {
  if (busy || dlg.isOpen) return;
  const L = t();
  busy = true;
  dlg.open({ name: L.gkName, portrait: 'goat-king' });
  const first = !(state.gk ?? 0);
  if (reason === 'visit') for (const l of L.gkWander) await dlg.say(l);
  else if (reason === 'walk') { const hi = L.gkWalkHi[Math.floor(Math.random() * L.gkWalkHi.length)]; for (const l of hi) await dlg.say(l); } // 48차: 층을 거니는 염소대왕
  else {
    gkPending = null;
    await dlg.say(L.gkArrive);
    state.gk = (state.gk ?? 0) + 1;
    save(state);
    for (const l of first ? L.gkFirst : pick(X141[lang()].gkAgainSets)) await dlg.say(l); // 141차: 다시 올 때마다 다른 한 벌 (잡범이 또 142층에 — 서류가 수상하다)
    if (reason === 'chose') for (const l of L.gkChose) await dlg.say(l);
    if (reason === 'returned') for (const l of L.gkReturned) await dlg.say(l);
    // 꾸중 · 업의 수치 · 이번에 묵을 층
    const d = state.deeds ?? { good: 0, evil: 0 };
    const r = Math.round(evilRatio(d) ?? 100);
    const tier = d.good >= d.evil && d.evil < 1 ? 3 : r >= 80 ? 0 : r >= 60 ? 1 : r > 50 ? 2 : 3;
    await dlg.say(L.gkScold[tier]);
    await dlg.say(L.gkKarma.replace('{g}', fmtKarma(d.good)).replace('{e}', fmtKarma(d.evil)).replace('{r}', String(r)));
    if (first) for (const l of X141[lang()].gkPetty) await dlg.say(l); // 141차: 잡범이 왜 142층까지 — 그레테 · 명부국
    const f = hellState().floor;
    await dlg.say(L.gkFloor.replace('{n}', String(f)).replace('{name}', floorDef(f).name[lang()]));
    if (want > f) await dlg.say(L.gkCap.replace('{m}', String(want)).replace('{n}', String(f)));
    if (first) await dlg.say(L.gkStart);
    await dlg.say(L.gkAsk);
  }
  // 묻고 답하기 (물러날 때까지)
  for (let n = 0; ; n++) {
    if (n > 0) await dlg.say(L.gkMore);
    const c = await dlg.choose(L.gkQ);
    if (c < 0 || c >= L.gkA.length) break;
    for (const l of L.gkA[c]) await dlg.say(l);
  }
  for (const l of L.gkBye) await dlg.say(l);
  if (reason !== 'visit' && reason !== 'walk') await dlg.say(L.gkChanger);
  endTalk();
  if (world?.zone.interior?.kind === 'goatroom') world.gkFocus = false; // 50차
  // 33차: 상담이 끝나도 바로 떨어지지 않는다 — 환전상에게 들렀다가 문(나가는 매트)으로 나서면 묵을 층의 휴식 마을로
  if (reason !== 'visit' && reason !== 'walk') { state.gkWait = { reason, want, done: true }; save(state); }
}
/** 142층 염소대왕의 방을 연다 (이 층 휴식 마을 위에 겹쳐 연다 — 나가면 그 휴식 마을). why가 있으면 잠시 뒤 염소대왕이 먼저 말을 건다 */
function openGoatRoom(g: { reason: GkWhy; want: number; done?: boolean } | null, quiet = false) {
  if (!world || world.zone.interior) return;
  const zh = world.zone.hell;
  if (!zh) return;
  const b: Building = { i0: zh.rest.i, j0: zh.rest.j, w: 1, d: 1, h: 0, cat: 'goatroom', color: '#000000' };
  openRoom(interiorZone(b, -142, { i: zh.rest.i, j: zh.rest.j }, t().gkRoom), null, false, quiet);
  if (world) world.gkFocus = !!(g && !g.done); // 50차: 상담이 끝났으면 카메라는 나를 따라간다
  if (!g || g.done) return; // 33차: 상담을 마친 뒤 다시 열면 방만 (환전상에게 들르고 문으로 나간다)
  // 42차: 염소대왕은 먼저 말을 걸지 않는다 — 떨어진 자가 판관석 앞까지 걸어가 말을 걸어야 한다 (그 전에는 문으로 나갈 수 없다)
  gkPending = g;
  state.gkWait = g; // 상담 중에 창을 닫아도 다시 열면 이 방에서
  save(state);
}
/** 방을 나선다: 아래로 떨어져 묵을 층의 휴식 마을로 */
function leaveGoatRoom() {
  if (world?.zone.interior?.kind !== 'goatroom') return;
  if (state.gkWait) { delete state.gkWait; save(state); }
  const fx = worldFade('hell', true, ''); // 169차: 글 없이 — 염소대왕 방에서 나와 위층(3층)으로 갈 때도 '아래로, 아래로…'가 뜨던 것
  fx.covered.then(() => {
    leaveInterior(true);
    const f = hellState().floor;
    showPlace(t().hellPlace.replace('{n}', String(f)).replace('{name}', floorDef(f).name[lang()]), floorDef(f).sin[lang()], FLOOR_PAIN[f]?.[lang()]); // 150차: 죄 아래 형벌 한 줄
    fx.done();
  });
}
/** 살지 않기로 결정 · 며칠 비운 사이 죽음: 죽을 때처럼 돈은 흩어지고 가방은 봉인된다. 지옥(적어도 3층)에서 염소대왕을 만난다 */
function fallToGoat(reason: 'chose' | 'returned') {
  closeMenus();
  document.querySelector('.bag-panel')?.remove();
  document.querySelector('.store-panel')?.remove();
  const d = state.deeds ?? { good: 0, evil: 0 };
  const j = judgeMe(d);
  const want = Math.max(HELL_START, j.world === 'hell' ? j.floor : HELL_START);
  { const h0 = hellState(); delete h0.deaths; delete h0.washed; delete h0.washFrom; delete h0.died; delete h0.upFrom; delete h0.insitor; delete h0.insitorAns; } // 45차: 새 지옥길은 씻김을 처음부터 · 102차 치른 값도
  seal('real');
  state.wallet = 0;
  state.played = Math.max(state.played ?? 0, RETURN_PLAYED);
  dropInterior();
  save(state);
  world?.revive(bodyLook());
  enterHell(want, 'fall', { reason, want });
}
const RETURN_AWAY = 3 * 864e5, RETURN_PLAYED = 30 * 60;
/** 살기로 결정하지 않은(가입하지 않은) 채 거의 하지 않고 나갔다가 며칠 뒤 돌아왔다 */
function returnedGhost() {
  if (net.account() || realm() !== 'real') return false;
  if (state.seen === undefined || state.played === undefined) return false;
  return Date.now() - state.seen > RETURN_AWAY && state.played < RETURN_PLAYED;
}

function pickItem(hell: boolean, start: ShopTab, heaven = false): Promise<{ it: ItemDef; sell: boolean; tab: ShopTab; steal?: boolean; ask?: 'talk' } | null> {
  const L = t();
  const cats: ShopTab[] = heaven ? ['goods', 'armor', 'sell'] : ['goods', 'weapon', 'armor', 'sell']; // 55차: 묻기 탭은 없앴다 — 글상자 왼쪽 아래 '대화하기'로 // 무기와 방어구도 처음부터 · 팔기 · 21차 묻기(현실) · 48차 천국(황색날개): 칼은 없다
  let cat: ShopTab = start;
  return new Promise((resolve) => {
    const el = document.createElement('div');
    el.className = 'shop-menu';
    const head = document.createElement('div');
    head.className = 'menu-head';
    const tabs = document.createElement('div');
    tabs.className = 'menu-tabs';
    // 나가기는 탭 줄 끝의 ✕ (가방·은행 창과 같은 모양) — 좁은 화면에서 밀려나지 않게
    const closeBtn = document.createElement('button');
    closeBtn.className = 'menu-close';
    closeBtn.textContent = '✕';
    closeBtn.title = L.exitShop;
    closeBtn.setAttribute('aria-label', L.exitShop);
    head.append(tabs, closeBtn);
    const list = document.createElement('div');
    list.className = 'menu-list';
    el.append(head, list);
    let off: ((e: PointerEvent) => void) | null = null;
    const done = (v: { it: ItemDef; sell: boolean; tab: ShopTab; steal?: boolean; ask?: 'talk' } | null) => {
      if (off) document.removeEventListener('pointerdown', off, true);
      dlg.setPanel(null);
      if (!v || v.ask === 'talk' || v.steal) dlg.setSplit(false); // 73차: '대화하기' · 나가기면 글상자가 다시 넓어진다 (사고팔기는 그대로)
      resolve(v);
    };
    closeBtn.onclick = () => done(null);
    const render = () => {
      tabs.innerHTML = '';
      for (const c of cats) {
        const b = document.createElement('button');
        b.textContent = c === 'sell' ? L.tabSell : L.tabs[c];
        b.className = (c === cat ? 'on' : '') + (c === 'sell' ? ' sell' : '');
        b.onclick = () => { cat = c; render(); };
        tabs.appendChild(b);
      }
      list.innerHTML = '';
      const money = hell ? hellState().notes : state.wallet ?? 0;
      if (cat === 'sell') {
        const mine = sellable(hell);
        if (!mine.length) { const p = document.createElement('p'); p.className = 'bag-empty'; p.textContent = L.sellNothing; list.appendChild(p); }
        for (const it of mine) {
          if (sellFree(it.key) <= 0) continue;
          const row = itemRow(sellShow(it), `${sellTag(it, sellFree(it.key))} · ${priceText(sellPrice(it), hell)}`, () => done({ it, sell: true, tab: cat }));
          const tag = document.createElement('span'); tag.className = 'act'; tag.textContent = L.sellBtn; row.appendChild(tag); row.classList.add('has-act');
          list.appendChild(row);
        }
        if (mine.length) wornNote(list, 'sell', hell); // 105차
        return;
      }
      if (heaven) { for (const it of ywToday(cat)) list.appendChild(itemRow(it, priceText(it.price, false), () => done({ it, sell: false, tab: cat }), money < it.price)); return; } // 48차: 천국에서는 훔치지 않는다
      const shelf = ITEMS.filter((x) => x.cat === cat && !x.store && !!x.hell === hell && onSale(x) && cityOk(x)); // 31차: 층 장비는 그 층에서만 · 127차: 앵무새 먹이는 그 도시 것만
      for (const it of shelf) list.appendChild(withSteal(itemRow(it, priceText(it.price, hell), () => done({ it, sell: false, tab: cat }), money < it.price), it, it.price, shelf.map((x) => ({ it: x, price: x.price })), () => done({ it, sell: false, tab: cat, steal: true })));
    };
    render();
    dlg.setPanel(el);
    dlg.setSplit(true);
    // 55차: 글상자 왼쪽 아래 '대화하기' — 누르면 상품 창을 접고 주인과 이것저것 이야기한다
    const talk = document.createElement('button');
    talk.className = 'talk-btn';
    talk.innerHTML = '<i></i><span></span>';
    talk.querySelector('span')!.textContent = L.shopTalkBtn;
    talk.onclick = (e) => { e.stopPropagation(); done({ it: ITEMS[0], sell: false, tab: cat, ask: 'talk' }); };
    dlg.setSide(talk);
    dlg.say(L.pickPrompt);
    // 창 밖 빈 곳을 누르면 말없이 나간다 (대화 글상자·선택지는 빼고)
    off = (e: PointerEvent) => {
      const tg = e.target as HTMLElement;
      if (tg.closest('.dlg-panel, .dlg-box, .dlg-choices, #hud, .bag-panel, .soul-panel, .set-panel')) return;
      e.stopPropagation();
      done(null);
    };
    setTimeout(() => { if (off) document.addEventListener('pointerdown', off, true); }, 0);
  });
}

/** 몇 개: − 숫자 + 와 1·5·10·최대, 사기/팔기 단추에 모두 얼마인지. 뒤로 = 0 */
function askQty(it: ItemDef, unit: number, max: number, verb: 'buy' | 'sell' | 'store' | 'take' | 'discard'): Promise<number> {
  const L = t();
  const hell = inHell();
  return new Promise((resolve) => {
    let n = 1;
    const el = document.createElement('div');
    el.className = 'shop-menu qty-panel';
    el.innerHTML = `<div class="menu-head"><b></b><button class="menu-exit q-back"></button></div>
      <div class="qty-body"><div class="qty-item"></div>
        <div class="qty-row"><button class="q-m" aria-label="-">−</button><output class="q-n">1</output><button class="q-p" aria-label="+">+</button></div>
        <div class="qty-quick"></div>
        <button class="primary q-go"></button></div>`;
    // 130차: 하나뿐이면 '몇 개'를 묻지 않고 '팔까요?'만 — 숫자 줄 · 빠른 단추를 감춘다 (단품도 누르자마자 팔리지 않게)
    const one = max <= 1;
    const X = X130[lang()];
    el.querySelector('.menu-head b')!.textContent = one ? X.qtyOne[verb] : verb === 'buy' ? L.qtyBuyTitle : verb === 'sell' ? L.qtySellTitle : verb === 'store' ? L.qtyStoreTitle : verb === 'discard' ? L.qtyDiscardTitle : L.qtyTakeTitle;
    if (one) { el.classList.add('qty-one'); (el.querySelector('.qty-row') as HTMLElement).hidden = true; (el.querySelector('.qty-quick') as HTMLElement).hidden = true; }
    const back = el.querySelector('.q-back') as HTMLButtonElement;
    back.textContent = L.qtyBack;
    const row = itemRow(it, verb === 'store' || verb === 'discard' ? '' : verb === 'take' ? L.cageFeeEach.replace('{p}', priceText(unit, hell)) : priceText(unit, hell), () => undefined);
    row.disabled = true;
    el.querySelector('.qty-item')!.appendChild(row);
    const out = el.querySelector('.q-n') as HTMLOutputElement, go = el.querySelector('.q-go') as HTMLButtonElement;
    const draw = () => {
      out.textContent = String(n);
      go.textContent = (verb === 'buy' ? L.qtyBuy : verb === 'sell' ? L.qtySell : verb === 'store' ? L.qtyStore : verb === 'discard' ? L.qtyDiscard : L.qtyTake).replace('{n}', String(n)).replace('{p}', priceText(unit * n, hell));
    };
    const set = (v: number) => { n = Math.max(1, Math.min(max, v)); draw(); };
    // 38차: 빠른 단추는 처음엔 그 수로, 다음부터는 더한다 (×10을 한 번 더 누르면 20) — 한 번 누른 뒤엔 '+10'으로 보인다
    let touched = false;
    const quickBtns: [HTMLButtonElement, number][] = [];
    const relabel = () => { for (const [b, q] of quickBtns) b.textContent = touched ? `+${q}` : `×${q}`; };
    (el.querySelector('.q-m') as HTMLButtonElement).onclick = () => { touched = true; set(n - 1); relabel(); };
    (el.querySelector('.q-p') as HTMLButtonElement).onclick = () => { touched = true; set(n + 1); relabel(); };
    if (!one) for (const q of [1, 5, 10]) if (q <= max) { const b = document.createElement('button'); b.onclick = () => { set(touched ? n + q : q); touched = true; relabel(); }; quickBtns.push([b, q]); el.querySelector('.qty-quick')!.appendChild(b); }
    relabel();
    if (max > 1) { const b = document.createElement('button'); b.textContent = L.qtyMax.replace('{n}', String(max)); b.onclick = () => { set(max); touched = true; relabel(); }; el.querySelector('.qty-quick')!.appendChild(b); }
    // 29차: 대화창이 없을 때(거리 가게·지옥 장사꾼 창)는 화면 가운데 작은 창으로 — 한 번 더 확인하고 산다/판다
    const inDlg = dlg.isOpen;
    const wrap = inDlg ? null : document.createElement('div');
    const finish = (v: number) => { if (wrap) wrap.remove(); else dlg.setPanel(null); resolve(v); };
    back.onclick = () => finish(0);
    go.onclick = () => finish(n);
    draw();
    if (wrap) {
      wrap.className = 'qty-overlay';
      // 31차: 작은 창에서는 묻는 말을 빼다 — 제목('몇 개 살까요')과 물건 줄이 이미 같은 말을 한다
      wrap.appendChild(el);
      wrap.onpointerdown = (e) => { if (e.target === wrap) finish(0); };
      document.body.appendChild(wrap);
      return;
    }
    dlg.setPanel(el);
    dlg.say(one ? X.qtyOneAsk[verb].replace('{item}', it.name[lang()]) : (verb === 'buy' ? L.qtyAsk : verb === 'sell' ? L.qtyAskSell : verb === 'store' ? L.qtyAskStore : L.qtyAskTake).replace('{item}', it.name[lang()]));
  });
}
/** 29차: 장비(무기·방어구·탄약)는 눌러도 바로 사지지 않는다 — 몇 개 살지 한 번 더 */
const needsConfirm = (it: ItemDef) => !it.now;
/** 29차: 모든 가게의 '사기 · 팔기' 탭 (가게 이름 줄 아래) */
type StoreMode = 'buy' | 'sell' | 'repair' | 'enh';
function storeTabs(el: HTMLElement, mode: () => StoreMode, set: (m: StoreMode) => void, repair = false) {
  const L = t();
  const tabs = document.createElement('div');
  tabs.className = 'menu-tabs store-tabs';
  const mk = (m: StoreMode, label: string) => {
    const b = document.createElement('button');
    b.textContent = label;
    b.className = m === 'sell' ? 'sell' : '';
    b.onclick = () => set(m);
    return b;
  };
  const bBuy = mk('buy', L.tabBuy), bSell = mk('sell', L.tabSell), bFix = mk('repair', L.tabRepair), bEnh = mk('enh', L.tabEnhance);
  tabs.append(bBuy, bSell);
  if (repair) tabs.append(bFix); // 30차: 철물점은 고쳐 준다 (35차: 현실 무기 강화는 없앴다 — 대신 비싼 장비가 단계별로 강하다)
  el.querySelector('.store-line')!.after(tabs);
  return () => { bBuy.classList.toggle('on', mode() === 'buy'); bSell.classList.toggle('on', mode() === 'sell'); bFix.classList.toggle('on', mode() === 'repair'); bEnh.classList.toggle('on', mode() === 'enh'); };
}
/** 29차: 가게 창의 '팔기' 목록 — 이 세계의 물건만 (현실 가게는 현실 물건 · 지옥 장사꾼은 지옥 물건), 값은 4할 */
function sellList(list: Element, hell: boolean, redraw: () => void) {
  const L = t();
  const mine = sellable(hell);
  if (!mine.length) { const p = document.createElement('p'); p.className = 'bag-empty'; p.textContent = L.sellNothing; list.appendChild(p); return; }
  // 37차: 몸에 걸친 것은 팔 수 있는 수에서 뺀다 (가방 3 · 1개 착용이면 2개까지)
  const free = (k: string) => sellFree(k);
  for (const it of mine) {
    const p = sellPrice(it);
    if (free(it.key) <= 0) continue;
    const row = itemRow(sellShow(it), `${sellTag(it, free(it.key))} · ${priceText(p, hell)}`, async () => {
      const have = free(it.key);
      const n = await askQty(sellShow(it), p, have, 'sell');
      if (n <= 0 || free(it.key) < n) return;
      sellTake(it.key, n);
      if (hell) hellState().notes += p * n; else state.wallet = (state.wallet ?? 0) + p * n;
      ecoLog('earn', 'sell', p * n, hell);
      save(state); updateHud(); renderQuick();
      toast(L.sold.replace('{item}', sellShow(it).name[lang()]).replace('{n}', String(n)).replace('{p}', priceText(p * n, hell)));
      redraw();
    });
    list.appendChild(row); // '팔기' 탭 안에서는 줄마다 '팔기'를 다시 쓰지 않는다
  }
  if (mine.length) wornNote(list, 'sell', hell); // 105차
}

/** 53차 쓰레기장 천사: 가방의 물건을 버린다 (파는 창과 같지만 돈은 받지 않는다) · 천국 돈도 버릴 수 있다 */
function openDiscard(name: string) {
  closeMenus();
  document.querySelector('.store-panel')?.remove();
  const L = t();
  const el = document.createElement('div');
  el.className = 'store-panel shop-menu';
  el.innerHTML = `<div class="menu-head"><b></b><button class="menu-close">✕</button></div><p class="store-line"></p><div class="menu-list"></div>`;
  el.querySelector('.menu-head b')!.textContent = name;
  el.querySelector('.store-line')!.textContent = L.discardLine;
  (el.querySelector('.menu-close') as HTMLButtonElement).onclick = () => el.remove();
  const list = el.querySelector('.menu-list')!;
  const draw = () => {
    list.innerHTML = '';
    // 천국 돈 (지갑)
    const cash = state.wallet ?? 0;
    if (cash > 0) {
      const b = document.createElement('button'); b.className = 'menu-item w-heaven';
      b.innerHTML = '<span class="name"></span><span class="effect"></span>';
      b.querySelector('.name')!.textContent = L.discardMoney; b.querySelector('.effect')!.textContent = priceText(cash, false);
      b.onclick = async () => {
        const amts = [100, 1000, 10000].filter((a) => a < cash);
        const c = await quickPick([...amts.map((a) => priceText(a, false)), L.discardAll]);
        if (c < 0) return;
        const n = c < amts.length ? amts[c] : cash;
        state.wallet = Math.max(0, (state.wallet ?? 0) - n); save(state); updateHud();
        toast(L.discardedMoney.replace('{p}', priceText(n, false))); draw();
        void net.counterAdd('discard', n).then((v) => { if (v !== null && world?.zone.heavenGen) world.setDumpGold(v); }); // 54차: 금빛 더미가 자란다
      };
      list.appendChild(b);
    }
    const bag = state.bag ?? {};
    const keys = [...Object.keys(bag).filter((k) => bag[k] > 0 && sellFree(k) > 0), ...ammoKinds().map((it) => it.key).filter((k) => sellFree(k) > 0 && !(bag[k] > 0))];
    if (!keys.length && cash <= 0) { const p = document.createElement('p'); p.className = 'bag-empty'; p.textContent = L.discardNothing; list.appendChild(p); return; }
    for (const k of keys) {
      const it = itemByKey(k); if (!it) continue;
      list.appendChild(itemRow(it, `×${sellFree(k)}`, async () => {
        const have = sellFree(k);
        const n = await askQty(it, 0, have, 'discard');
        if (n <= 0 || sellFree(k) < n) return;
        sellTake(k, n); save(state); updateHud(); renderQuick();
        toast(L.discarded.replace('{item}', it.name[lang()]).replace('{n}', String(n)));
        draw();
      }));
    }
  };
  draw();
  document.body.appendChild(el);
}
/** 짧은 고르기 (단추 몇 개) — 고르지 않으면 -1 */
function quickPick(opts: string[]): Promise<number> {
  return new Promise((resolve) => {
    // 160차: 덮개(qty-overlay) 안에 띄운다 — 예전엔 창만 body 끝에 붙어 화면 밖에 그려져서 '천국 돈 버리기'를 눌러도 아무 일도 없는 것처럼 보였다
    const wrap = document.createElement('div'); wrap.className = 'qty-overlay';
    const el = document.createElement('div'); el.className = 'shop-menu qty-panel';
    el.innerHTML = '<div class="qty-body"><div class="qty-quick"></div></div>';
    const box = el.querySelector('.qty-quick')!;
    const done = (i: number) => { wrap.remove(); resolve(i); };
    opts.forEach((o, i) => { const b = document.createElement('button'); b.textContent = o; b.onclick = () => done(i); box.appendChild(b); });
    const x = document.createElement('button'); x.textContent = t().qtyBack; x.onclick = () => done(-1); box.appendChild(x);
    wrap.onpointerdown = (e) => { if (e.target === wrap) done(-1); };
    wrap.appendChild(el); document.body.appendChild(wrap);
  });
}
/** 48차: 세계 색 — 현실(쇳빛 파랑) · 천국(옅은 금) · 지옥(검붉음) · 세 세계 공용(보라) */
function worldTone(it: ItemDef) { return it.smug ? 'w-smug' : it.cross ? 'w-cross' : 'w-' + worldOf(it); }
/** 48차: 무게 글씨 (거의 없으면 ≈0) */
function weightText(it: ItemDef) { return t().weightTag.replace('{n}', fmtWeight(itemWeight(it))); }
function fmtWeight(w: number) { return w < 0.1 ? '≈0' : w < 1 ? String(Math.round(w * 100) / 100) : String(Math.round(w * 10) / 10); }
/** 61차 후속(3): 장비(무기 · 방어구 · 장신구 · 화살 · 탄약)의 설명은 어디서나 공격력 · 방어력 · 무게 셋만 */
function isGearLike(it: ItemDef) { return isGearItem(it) || it.note === 'arrows' || it.note === 'ammo' || it.note === 'rifleammo' || it.note === 'fuel'; }
/** 111차: 양손 무기인가 (방패를 함께 들 수 없는 것 — 양손 근접 무기 · 활 · 총 · 화염방사기) */
const twoHanded = (it: ItemDef) => !!it.ranged || !!it.two || TWO.has(it.sprite ?? it.key);
const isHandWeapon = (it: ItemDef) => it.cat === 'weapon' && !['arrows', 'ammo', 'rifleammo', 'fuel'].includes(it.note ?? '');
function gearDesc(it: ItemDef, w = itemWeight(it)) { const L = t(); const mat = armorMat(it); return [...(isHandWeapon(it) ? [it.dual ? L.handDual : twoHanded(it) ? L.handTwo : L.handOne] : []), L.statAtk.replace('{n}', String(it.atk ?? 0)), L.statDef.replace('{n}', String(it.def ?? 0)), ...(it.crit ? [L.statCrit.replace('{n}', String(it.crit))] : []), ...(mat ? [L.armorMat[mat]] : []), L.weightTag.replace('{n}', fmtWeight(w))].join(' · '); } // 94차: 재질(천 · 가죽 · 사슬 · 판금)
/** 91차: 고르는 목록에서 지금 입고 있는 장비에 작은 '착용' 표 */
function markWorn(row: HTMLElement, key: string) {
  if (!Object.values(state.equip ?? {}).includes(key)) return;
  const tag = document.createElement('i'); tag.className = 'worn-tag'; tag.textContent = t().wornTag;
  row.querySelector('.name')?.appendChild(tag);
}
const wornFirst = (a: ItemDef, b: ItemDef) => { const w = new Set(Object.values(state.equip ?? {})); return (w.has(b.key) ? 1 : 0) - (w.has(a.key) ? 1 : 0); };
/**
 * 105차 버리기 대답: 하나면 '버리기 · 취소', 여럿이면 '▼ N개 버리기 ▲ · 다 버리기 · 취소'
 * (예전 '하나 · 모두 · 그만' — 몇 개만 버리려면 여러 번 눌러야 했다). 그램으로 세는 가루는 10g씩, 누르고 있으면 빨리 오르내린다
 */
function dropAskButtons(ask: HTMLElement, total: number, unitG: boolean, onDrop: (n: number) => void, onCancel: () => void) {
  const L = t();
  const btn = (txt: string, cls: string, fn: () => void) => { const b = document.createElement('button'); b.textContent = txt; if (cls) b.className = cls; b.onclick = fn; return b; };
  if (total <= 1) { ask.append(btn(L.dropGo, 'drop-go', () => onDrop(1)), btn(L.dropNo, '', onCancel)); return; }
  const step = unitG ? 10 : 1;
  let n = Math.min(total, step);
  const wrap = document.createElement('div'); wrap.className = 'drop-step';
  const go = btn('', 'drop-go', () => onDrop(n));
  const label = () => { go.textContent = (unitG ? L.dropNG : L.dropN).replace('{n}', String(n)); dn.disabled = n <= 1; up.disabled = n >= total; };
  const bump = (d: number) => { const v = Math.max(1, Math.min(total, n + d * step)); if (v === n) return false; n = v; label(); return true; };
  const hold = (b: HTMLButtonElement, d: number) => {
    let tm = 0, iv = 0;
    const stop = () => { clearTimeout(tm); clearInterval(iv); };
    b.onpointerdown = (e) => { e.preventDefault(); bump(d); tm = window.setTimeout(() => { iv = window.setInterval(() => { if (!bump(d)) stop(); }, 70); }, 380); };
    b.onpointerup = b.onpointerleave = b.onpointercancel = stop;
    b.onclick = (e) => { e.preventDefault(); if (e.detail === 0) bump(d); }; // 자판(엔터)으로 누를 때
  };
  const dn = btn('▼', 'drop-adj', () => {}), up = btn('▲', 'drop-adj', () => {});
  dn.setAttribute('aria-label', L.dropLess); up.setAttribute('aria-label', L.dropMore);
  hold(dn, -1); hold(up, 1);
  wrap.append(dn, go, up);
  label();
  ask.append(wrap, btn(L.dropAllBtn, '', () => onDrop(total)), btn(L.dropNo, '', onCancel));
}
function itemRow(it: ItemDef, right: string, onClick: () => void, dim = false) {
  const b = document.createElement('button');
  b.className = 'menu-item ' + worldTone(it) + (dim ? ' dim' : '');
  b.dataset.key = it.key;
  const ic = iconFor(it);
  ic.className = 'icon';
  const nm = document.createElement('span');
  nm.className = 'name';
  nm.textContent = it.name[lang()];
  const ef = document.createElement('span');
  ef.className = 'effect';
  if (isGearLike(it)) ef.textContent = gearDesc(it); // 61차 후속(3): 장비는 공격력 · 방어력 · 무게만 (활 · 화살 설명 · 가진 수 없앰)
  else ef.textContent = [effectText(it, lang()), weightText(it)].filter(Boolean).join(' · '); // 48차: 모든 물건에 무게
  const pr = document.createElement('span');
  pr.className = 'price';
  pr.textContent = right;
  b.append(ic, nm, ef, pr);
  b.onclick = onClick;
  return b;
}

/** 문으로 나간다. 이번 생의 몸이 아직 없으면 스스로 묻고, 모습·성별·지역을 다시 고른다 */
async function goOut() {
  // 88차: 처음 온 손님은 미스 황과 말하기 전에는 나갈 수 없다
  if (!state.look && !state.hwangFirstDone && realm() === 'real' && !busy && !adminPass()) {
    busy = true; shop.lock(true);
    dlg.open({ name: t().clerk, portrait: 'miss-hwang' });
    await dlg.say(pick(t().hwangWait));
    endTalk();
    return;
  }
  if (state.look && state.freshLife) {
    // 26차: 몸은 상담에서 이미 정했다 — 문 앞에서 한 번 스스로 묻고 나간다
    delete state.freshLife; save(state);
    busy = true; shop.lock(true);
    if (!state.lives) { dlg.open({ name: '', monologue: true }); await dlg.say(t().whoWasI); dlg.close(); } // 156차(3): 다시 태어난 생은 떨어질 때 이미 독백했다
    shop.lock(false); busy = false;
    leaveShop();
    return;
  }
  if (state.look) { leaveShop(); return; }
  busy = true;
  shop.lock(true);
  const L = t();
  if (!state.lives) { dlg.open({ name: '', monologue: true }); await dlg.say(L.whoWasI); dlg.close(); } // 156차(3): 다시 태어난 생은 떨어질 때 이미 독백했다
  const arrival = state.arrival!;
  // 아이 모습으로 왔어도 거리로 나가는 몸은 어른이다. 광채는 그대로 남는다
  const start: Look = { ...arrival.look, child: false };
  const special = arrival.look.outfit && arrival.look.outfit !== 'casual' ? [arrival.look.outfit] : [];
  const outfits: Outfit[] = ['casual', ...special];
  start.outfit = arrival.look.outfit ?? 'casual';
  const { look, region, pick: lpick } = await chooseBody(L.bodyTitle, L.bodyConfirm, start, {
    outfits,
    regions: ([
      { id: 'bkk', label: L.regions.bkk, ready: true },
      { id: 'seoul', label: L.regions.seoul, ready: true }, // 24차: 서울 강남 열림
    ]).sort((a, b) => Number(b.id === (state.region ?? defaultRegion())) - Number(a.id === (state.region ?? defaultRegion()))), // 63차: 정해 둔(말에 따른) 지역이 먼저
    ...natPanel(start), // 98차: 국적 · 처음 옷
  });
  state.look = look;
  state.region = region ?? 'bkk';
  state.nation = lpick?.nation ?? (state.region === 'seoul' ? 'kr' : 'th');
  giveStarterWear(lpick, look.outfit);
  save(state);
  shop.lock(false);
  busy = false;
  leaveShop();
}

// ───────────────────────── 98차 국적 (= 클래스) · 처음 옷 ─────────────────────────
/** 처음 옷 목록 (상의 · 하의 — 치마는 몸에 입히는 층) */
function starterWear(): { tops: WearOpt[]; bottoms: WearOpt[] } {
  const l = lang(), st = ITEMS.filter((x) => x.starter);
  return {
    tops: st.filter((x) => x.clothes?.part === 'top').map((x) => ({ key: x.key, label: x.name[l], col: x.clothes!.col })),
    bottoms: st.filter((x) => x.clothes?.part === 'bottom' || x.sprite === 'skirt').map((x) => ({ key: x.key, label: x.name[l], col: x.clothes?.col ?? x.tint ?? '#333', armor: x.sprite === 'skirt' ? `skirt${x.tint ?? ''}${x.metal ?? ''}` : undefined })),
  };
}
/** 국적이 이 도시에서 뜻하는 것 한 줄 (도시를 아직 안 고르는 창이면 모국 도시만) */
function natNote(nat: string, region: string | undefined, outfit: Outfit): string {
  const L = t(), n = nationById(nat), cs = (c: string) => L.cityShort[c] ?? c;
  let line: string;
  if (region) line = isForeignIn(nat, region)
    ? L.natAbroad.replace('{city}', cs(region)).replace('{fee}', cashText(VISA_FEE, region)).replace('{vat}', String(Math.round((VAT_RATE[region as NatCity] ?? 0.07) * 100)))
    : L.natHome.replace('{city}', cs(region));
  else line = n?.home ? L.natHomeOnly.replace('{city}', cs(n.home)) : L.natNoHome;
  if (outfit !== 'casual') line += ' ' + L.wearInBag.replace('{outfit}', (L.outfits as Record<string, string>)[outfit] ?? outfit);
  return line;
}
/** 외형 창에 넣을 국적 · 처음 옷 (처음 옷은 사람마다 다르게 — 남자 몸이면 바지 중에서) */
function natPanel(start: Look) {
  const { tops, bottoms } = starterWear();
  const pants = bottoms.filter((b) => !b.armor);
  const pickOf = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
  return {
    nations: NATIONS.map((n) => ({ id: n.id, label: n.name[lang()], home: n.home })),
    nation: state.nation ?? deviceNation(),
    tops, bottoms,
    wear: { top: pickOf(tops)?.key, legs: pickOf(start.sex === 'm' ? pants : bottoms)?.key },
    note: natNote,
  };
}
/** 고른 처음 옷을 가방에 넣고 입는다 (우비 · 환자복 같은 차림으로 나가면 가방에만) */
function giveStarterWear(w: LookPick | undefined, outfit: Outfit | undefined) {
  const wearIt = (outfit ?? 'casual') === 'casual';
  // 104차: 환자복 · 앵무새 옷 · 우비는 상의 칸의 한 벌로 — 입혀 주고, 몸 바탕은 평상복 (벗으면 평상복이 드러난다 · 팔 수도 있다)
  const cos = ITEMS.find((x) => x.costume && x.costume === outfit);
  if (cos) { addToBag(cos); equipItem(cos.key); if (state.look && state.look.outfit === outfit) state.look = { ...state.look, outfit: 'casual' }; }
  for (const k of [w?.top, w?.legs]) {
    if (!k) continue;
    const it = itemByKey(k);
    if (!it?.starter) continue;
    addToBag(it);
    if (wearIt) equipItem(k);
  }
}
/** 지금 이 도시에서 외국인인가 (현실에서만) */
function foreignHere() { return realm() === 'real' && isForeignIn(state.nation, state.region); }
/** 외형 창: 지금 장면의 캐릭터가 바로 바뀐다 */
function chooseBody(title: string, confirm: string, initial: Look, extra: { outfits?: Outfit[]; regions?: { id: string; label: string; ready: boolean }[]; cancel?: string; nations?: { id: string; label: string; home?: string }[]; nation?: string; tops?: WearOpt[]; bottoms?: WearOpt[]; wear?: LookPick; note?: (nation: string, region: string | undefined, outfit: Outfit) => string; bodyOnly?: boolean } = {}): Promise<{ look: Look; region?: string; pick?: LookPick; cancelled?: boolean }> {
  return new Promise((resolve) => {
    const ins = lookPanelInsets();
    const target = scene === 'shop' ? shop : world!;
    target.setInsets(ins.right, ins.bottom);
    hud.hidden = true;
    // 98차: 고르는 동안 처음 옷(치마는 몸에 입히는 층)까지 미리 보인다 — 거리(환생 상담)에선 끝나면 지금의 장비로 되돌린다
    const show = (look: Look, armor: string[]) => { if (scene === 'shop') shop.setLook(look, { weapon: null, armor }); else { world!.setLook(look); world!.setGear({ ...gear(), armor }); } };
    const back = () => { if (scene !== 'shop') world?.setGear(gear()); };
    openLookPanel(document.body, initial, {
      title,
      confirm,
      ...extra,
      onChange: (look, armor) => show(look, armor),
      onTurn: () => (scene === 'shop' ? shop.turn() : world!.turnPlayer()),
      onDone: (look, region, pick) => {
        target.setInsets(0, 0);
        hud.hidden = false;
        back();
        resolve({ look, region, pick });
      },
      onCancel: extra.cancel ? () => { target.setInsets(0, 0); hud.hidden = false; back(); resolve({ look: initial, cancelled: true }); } : undefined,
    });
  });
}

// ───────────────────────── 가방 · 장착 ─────────────────────────
// 장착 칸은 물건 종류에서 정한다 (목록을 따로 두면 새 무기가 빠진다 — 흑철 대검이 끼워지지 않던 까닭)
// 105차: ARMOR_SLOT(방어구 그림 → 칸)은 items.ts로 옮겼다 (관리자 드랍 표에서도 쓴다)
/** 50차: 몸에 그리지 않는 칸 (등 · 장신구) */
const HIDDEN_SLOTS = new Set<string>(['back', 'ring', 'ring2', 'neck', 'ear', 'top']); // 76차: 상의는 그림 대신 몸 색으로 (bodyLook)
function slotOf(k: string): Slot | undefined {
  const it = itemByKey(k);
  if (!it || it.note === 'ammo' || it.note === 'arrows' || it.note === 'rifleammo') return undefined;
  if (it.clothes) return it.clothes.part === 'top' ? 'top' : 'legs'; // 76차: 옷은 상의 · 하의 칸
  if (it.wear) return it.wear;
  if (it.cat === 'weapon') return 'weapon';
  if (it.cat === 'armor') return ARMOR_SLOT[it.sprite ?? it.key];
  return undefined;
}

// ───────────────────────── 47차 무게 제한 ─────────────────────────
// 들 수 있는 무게 = 50 + 힘 × 3 + 생명력 × 1.5 + 영격 × 0.5 (힘이 첫째, 생명력 둘째, 영격 셋째). 48차에 기본 30 → 50.
// 처음 영혼(힘 4 · 생명력 4 · 영격 6)이면 71 — 장비를 다 차고(26~35) 소비품 한 가지 50개(15)까지는 든다.
// 넘으면 점점 느려지고 회복이 더뎌진다(1.5배까지). 그 너머는 기어가고 체력이 차지 않는다
const MAT_W: Partial<Record<Slot, Record<ArmorMat, number>>> = {
  body: { cloth: 1.6, leather: 5, chain: 10, plate: 15 },
  head: { cloth: 0.3, leather: 1.2, chain: 2.4, plate: 3.6 },
  hands: { cloth: 0.2, leather: 0.6, chain: 1.4, plate: 2.2 },
  legs: { cloth: 0.7, leather: 2.2, chain: 4.5, plate: 7 },
  shins: { cloth: 0.4, leather: 1, chain: 2, plate: 3 },
  feet: { cloth: 0.5, leather: 1.6, chain: 2.4, plate: 3.4 },
  back: { cloth: 0.9, leather: 2.6, chain: 5, plate: 8 },
  offhand: { cloth: 2, leather: 4, chain: 6, plate: 8.5 },
};
const ARMOR_W: Partial<Record<Slot, number>> = { head: 2.5, top: 0.6, body: 7, hands: 1, legs: 3, shins: 1.5, feet: 2, offhand: 5, back: 1.5, ring: 0.02, ring2: 0.02, neck: 0.05, ear: 0.02 };
function itemWeight(it: ItemDef | undefined): number {
  if (!it) return 0;
  if (it.note === 'fuel') return 0;
  if (it.kg !== undefined) return it.kg; // 79차: 무게를 따로 정한 물건 (깃털 모자는 0 · 강화하면 쓰고 있을 때 가방이 가벼워진다)
  if (isAmmo(it)) return Math.round(ammoBundle(it) * ammoUnitW(it) * 100) / 100; // 48차: 한 묶음 무게
  if (it.key === 'tpowder') return 0.001; // 88차: 1그램
  if (it.key === 'epure') return 0.05;
  if (/^(diary|tshard|tembra|redseal|manettethread|parrotfeed)$/.test(it.key)) return 0.02; // 48차: 일기장·템브라 조각처럼 가벼운 것은 거의 무게가 없다
  if (it.clothes) return it.clothes.part === 'top' ? (it.def ? 1.2 : 0.4) : 0.7; // 76차: 옷 (방검 · 사슬 속옷은 조금 더 무겁다)
  if (it.cat === 'goods') return it.heal ? 0.15 : it.use ? 0.2 : 0.3; // 48차: 먹고 바르는 것은 조금 더 가볍게
  const heavy = it.price >= (it.hell ? 20_000 : 100_000) ? 1.4 : it.price >= (it.hell ? 3_000 : 10_000) ? 1.15 : 1;
  if (it.cat === 'weapon') {
    const sp = it.sprite ?? it.key;
    const base = it.two ? 8 : it.ranged ? (/rifle|sniper|matchlock|flamer/.test(sp) ? 7 : 3) : /dagger|knife|kitchen/.test(sp) ? 1.2 : /umbrella|whip/.test(sp) ? 1.5 : 4;
    return Math.round(base * heavy * 10) / 10;
  }
  const slot = it.wear ?? ARMOR_SLOT[it.sprite ?? it.key];
  // 94차: 재질마다 무게가 확연히 다르다 — 천 < 가죽 < 사슬 < 판금 (같은 부위면 판금이 천의 8~10배). 비싼 것은 조금 더 무겁다 (최대 1.15배)
  const mat = armorMat(it);
  const mw = mat ? MAT_W[slot ?? 'body']?.[mat] : undefined;
  if (mw === undefined) return Math.round((ARMOR_W[slot ?? 'body'] ?? 4) * heavy * 10) / 10;
  const heavy2 = it.price >= (it.hell ? 20_000 : 100_000) ? 1.15 : it.price >= (it.hell ? 3_000 : 10_000) ? 1.07 : 1;
  return Math.round(mw * heavy2 * 10) / 10;
}
/** 79차 깃털 모자: 쓰고 있으면 강화 단계마다 가방 무게가 준다 (여럿 들고 다녀도 쓰고 있는 하나만) */
function featherRelief() {
  const k = state.equip?.head, it = k ? itemByKey(k) : null;
  return it?.enhW && it.enh && worldOk(it) && !broken(k!) ? it.enhW * it.enh : 0;
}
function loadCap() {
  const st = stats();
  return Math.round((50 + st.str * 3 + st.vit * 1.5 + (state.soul?.rank ?? 1) * 0.5 + carryBonus().carry) * 10) / 10; // 48차: 기본 30 → 50 (장비 한 벌에 소비품 여러 가지를 들어도 눕지 않게)
}
/** 54차 짐꾼 가방 · 리어카: 가지고 있는 것 중 이 세계에서 쓸 수 있는 것마다 한 번씩 (같은 것 여럿은 하나로) */
function carryBonus() {
  let carry = 0, slow = 0;
  for (const [k, n] of Object.entries(state.bag ?? {})) { if (n <= 0) continue; const it = itemByKey(k); if (!it?.carry || !worldOk(it)) continue; carry += it.carry; slow = Math.max(slow, it.slow ?? 0); }
  return { carry, slow };
}
function loadNow() {
  let w = 0;
  for (const [k, n] of Object.entries(state.bag ?? {})) if (n > 0 && !isAmmo(itemByKey(k))) w += itemWeight(itemByKey(k)) * n;
  w += ammoWeight(); // 48차: 화살·탄약 낱개 무게
  w += featherRelief(); // 79차 깃털 모자
  return Math.max(0, Math.round(w * 10) / 10);
}
/** 무게 비율 → 걷는 빠르기 · 회복 배수 · 기어감 */
function loadEffect() {
  const r = loadNow() / Math.max(1, loadCap());
  if (r <= 1) return { r, speed: 1, regen: 1, crawl: false };
  if (r <= 1.5) return { r, speed: 1 - (r - 1) * 1.2, regen: Math.max(0, 1 - (r - 1) * 1.6), crawl: false };
  return { r, speed: 0.22, regen: 0, crawl: true };
}
let loadWas = 0;
function applyLoad() {
  const e = loadEffect();
  const bk = state.equip?.back, cp = bk && worldOk(itemByKey(bk)) && !broken(bk) ? itemByKey(bk)?.cape : undefined; // 50차 등 칸: 걸음 · 쉬며 차는 피
  const sp = e.crawl ? e.speed : e.speed * (1 + (cp?.swift ?? 0)) * (1 - carryBonus().slow), rg = e.regen * (1 + (cp?.regen ?? 0));
  world?.setLoad(sp, rg, e.crawl);
  shop?.setLoad(sp, e.crawl); // 48차: 우주새·유황새 가게 안에서도
  const lvl = e.crawl ? 2 : e.r > 1 ? 1 : 0;
  if (lvl > loadWas) toast(lvl === 2 ? t().loadCrawl : t().loadHeavy, 'evil');
  loadWas = lvl;
  const chip = document.querySelector('.load-chip') as HTMLElement | null;
  if (chip) { chip.hidden = e.r <= 1 || !world; chip.className = 'load-chip' + (e.crawl ? ' crawl' : e.r > 1 ? ' over' : ''); chip.textContent = t().loadChip.replace('{n}', String(Math.round(loadNow()))).replace('{m}', String(Math.round(loadCap()))); }
}
function addToBag(it: ItemDef) {
  if (it.note === 'ammo' || it.note === 'arrows' || it.note === 'rifleammo') { delete state.unloaded; ammoGear(); } // 새로 사면 다시 끼운다
  if (it.note === 'rifleammo') { state.rifle = (state.rifle ?? 0) + 10; return; }
  if (it.note === 'ammo') { state.ammo = (state.ammo ?? 0) + 12; return; } // 22차: 지옥 유황 탄환·흑요석 화살도 같은 주머니로
  if (it.note === 'arrows') { addArrows(it.key, it.qty ?? 20); return; } // 48차: 100대 묶음 · 86차: 시위에 건 화살이 있으면 화살통으로 (예전엔 산 화살이 시위의 화살을 밀어냈다)
  // 45차: 천국에서 손에 넣은 물건은 천국의 것 ('hv:키') — 현실로 가져가 쓰거나 팔 수 없다
  if (realm() === 'heaven' && !it.heaven && !it.cross && !it.smug && it.use !== 'diary') it = itemByKey(`hv:${it.key}`); // 관리자도 같다 (천국 돈·물건이 현실로 새던 일)
  state.bag = state.bag ?? {};
  if (it.one && (state.bag[it.key] ?? 0) >= 1) return; // 79차: 하나만 지닐 수 있는 물건
  state.bag[it.key] = (state.bag[it.key] ?? 0) + 1;
}

/**
 * 31차: 화살·탄약이 새로 들어오면 손에 든 무기를 다시 셈한다. 활을 화살 없이 들었다가(휘둘러 치는 셈) 거리 가게·지옥 무기상·보관 우리에서
 * 화살을 받아도, 다음에 가방을 열기 전까지 계속 붙어서 활로 때리던 것 (싸우다 화살이 떨어진 뒤에도 같았다)
 */
function ammoGear() { queueMicrotask(() => { if (world) { world.setGear(gear()); renderAmmo(); } }); }
/** 20차: 방패는 권총·활·양손 무기와 함께 들 수 없다 */
const noShieldWith = (k?: string) => { const it = k ? itemByKey(k) : null; return !!it && (twoHanded(it) || !!it.dual); }; // 146차: 쌍검도 두 손을 다 쓴다
// ───────────────────────── 30차: 내구도 · 수리 · 템브라 강화 ─────────────────────────
/**
 * 장비의 처음 내구도 (35차: 너무 빨리 망가진다 — 늘렸다): 칼·연장 220 · 양손 무기 260 · 쏘는 무기 240 · 방어구 220.
 * 값비싼 장비는 더 오래 간다 (현실 10만 바트↑ ×1.5 · 100만↑ ×2 / 지옥 300닢↑ ×1.5 · 900닢↑ ×2)
 */
function duraMax(it: ItemDef) {
  const b = it.cat === 'armor' ? 220 : it.two || TWO.has(it.sprite ?? it.key) ? 260 : it.ranged ? 240 : 220;
  const tier = it.hell ? (it.price >= 20_000 ? 2 : it.price >= 3_000 ? 1.5 : 1) : // 46차: 지옥 값이 열 배 넘게 올라 기준도 함께
    it.price >= 1_000_000 ? 2 : it.price >= 100_000 ? 1.5 : 1;
  return Math.round(b * tier);
}
function duraOf(k: string) { const it = itemByKey(k); return it ? Math.min(duraMax(it), state.dura?.[k] ?? duraMax(it)) : 0; }
function broken(k: string) { return (state.dura?.[k] ?? 1) <= 0; }
/** 142차: 에틸라 강화가 실패할 때마다 깎이는 내구 — 최대 내구의 13% */
const ENH_FAIL_DURA = 0.13;
function enhFailCut(it: ItemDef) { return Math.max(1, Math.round(duraMax(it) * ENH_FAIL_DURA)); }
/** 35차: 예전 셈(최대 140~180)으로 닳은 값을 새 최대에 맞춰 늘린다. 예전에 망가진 무기는 박살 직전(5%)으로 되살려 고칠 기회를 준다 */
function migrateDura() {
  if ((state.duraV ?? 1) >= 2) return;
  state.duraV = 2;
  for (const [k, v] of Object.entries(state.dura ?? {})) {
    const it = itemByKey(k);
    if (!it) { delete state.dura![k]; continue; }
    const old = it.cat === 'armor' ? 160 : it.two ? 180 : it.ranged ? 160 : 140, max = duraMax(it);
    state.dura![k] = v <= 0 && it.cat === 'weapon' ? Math.max(1, Math.round(max * 0.05)) : Math.round((Math.max(0, v) / old) * max);
  }
}
/**
 * 싸울 때 닳는다 (35차: 때릴 때마다가 아니라 무기는 10번에 4번, 방어구는 맞을 때 2번에 1번).
 * 무기는 남은 내구도가 20% · 10% · 3%가 되면 그림 알림, 0이 되면 박살난다 — 고칠 수 없는 '박살난 무기'가 되어 싸게 팔기만 된다 (손은 맨손)
 */
function wear(kind: 'weapon' | 'armor') {
  if (Math.random() >= (kind === 'weapon' ? 0.12 : 0.3)) return; // 45차 후속: 몹 하나에 여러 번 때려야 하는데 너무 빨리 닳았다 — 무기 0.4 → 0.12(약 3.3배 오래), 방어구 0.5 → 0.3
  const eq = state.equip ?? {};
  const keys = kind === 'weapon' ? [eq.weapon].filter(Boolean) as string[] : Object.entries(eq).filter(([sl, k]) => sl !== 'weapon' && k).map(([, k]) => k as string);
  if (!keys.length) return;
  const k = keys[Math.floor(Math.random() * keys.length)];
  const it = itemByKey(k);
  if (!it || it.note === 'fuel') return;
  const max = duraMax(it), was = duraOf(k);
  if (was <= 0) return;
  const now = was - 1;
  (state.dura ??= {})[k] = now;
  if (it.hell && inHell()) { const f = hellState().floor; if ((state.duraFloor?.[k] ?? 0) < f) (state.duraFloor ??= {})[k] = f; } // 114차: 닳은 가장 깊은 층 (수리비 상한)
  const L = t();
  if (it.cat === 'weapon') {
    if (now <= 0) { shatterWeapon(k); return; }
    if ([0.2, 0.1, 0.03].some((f) => now === Math.max(1, Math.floor(max * f)))) duraAlert(it, now, max);
    return;
  }
  if (now === Math.floor(max * 0.2)) toast(L.duraLow.replace('{item}', it.name[lang()]));
  if (now === 0) { toast(L.duraBroken.replace('{item}', it.name[lang()]), 'evil'); world?.setGear(gear()); renderAmmo(); }
}
/** 35차: 무기가 박살난다 — 손에서 사라지고 가방에 '박살난 무기'가 남는다. 같은 무기가 더 있으면 새것을 꺼내 든다 */
function shatterWeapon(k: string) {
  const it = itemByKey(k);
  const bag = (state.bag ??= {});
  bag[k] = Math.max(0, (bag[k] ?? 1) - 1);
  const spare = bag[k] > 0;
  if (spare) state.dura![k] = duraMax(it); else { delete bag[k]; delete state.dura![k]; if (state.equip?.weapon === k) delete state.equip.weapon; }
  delete state.duraFloor?.[k];
  const wk = `wreck:${k}`;
  bag[wk] = (bag[wk] ?? 0) + 1;
  sfx.shatter();
  duraAlert(it, 0, duraMax(it), spare);
  world?.setGear(gear());
  if (scene === 'shop') shop.setLook(bodyLook(), gear());
  net.nudge();
  renderAmmo();
  save(state);
  if (document.querySelector('.bag-panel')) renderBag();
}
/**
 * 35차 그림 알림: 화면 위쪽 가운데에 무기 그림이 크게 뜬다. 닳았을 땐 금이 번지고 막대가 붉게 깜박이며,
 * 박살나면 그림이 두 조각으로 갈라져 흩어진다
 */
function duraAlert(it: ItemDef, now: number, max: number, spare = false) {
  const L = t();
  document.querySelector('.dura-alert')?.remove();
  const el = document.createElement('div');
  const gone = now <= 0;
  el.className = 'dura-alert' + (gone ? ' gone' : now <= max * 0.03 ? ' dire' : '');
  const pic = document.createElement('div');
  pic.className = 'da-pic';
  const base = iconFor(it);
  if (gone) {
    // 비스듬히 갈라진 두 조각 + 튀는 파편
    for (const side of [0, 1]) {
      const c = document.createElement('canvas'); c.width = c.height = base.width; // 45차 후속: 고급 무기 그림은 96칸 — 같은 크기로 잘라 쪼갠다
      if (base.dataset.hd) c.dataset.hd = '1';
      const g = c.getContext('2d')!;
      g.scale(base.width / 32, base.width / 32);
      g.beginPath();
      if (side === 0) { g.moveTo(0, 0); g.lineTo(18, 0); g.lineTo(14, 10); g.lineTo(19, 17); g.lineTo(13, 24); g.lineTo(16, 32); g.lineTo(0, 32); }
      else { g.moveTo(18, 0); g.lineTo(32, 0); g.lineTo(32, 32); g.lineTo(16, 32); g.lineTo(13, 24); g.lineTo(19, 17); g.lineTo(14, 10); }
      g.closePath(); g.clip(); g.drawImage(base, 0, 0, 32, 32);
      c.className = 'da-half ' + (side ? 'r' : 'l');
      pic.appendChild(c);
    }
    for (let n = 0; n < 9; n++) { const s = document.createElement('i'); s.style.setProperty('--dx', `${Math.round((Math.random() - 0.5) * 150)}px`); s.style.setProperty('--dy', `${Math.round(-20 - Math.random() * 70)}px`); s.style.setProperty('--r', `${Math.round(Math.random() * 360)}deg`); pic.appendChild(s); }
  } else {
    base.className = 'da-whole';
    pic.appendChild(base);
    // 금: 남은 내구도가 적을수록 길게 번진다
    const ck = document.createElement('canvas'); ck.width = ck.height = 32; ck.className = 'da-crack';
    const g = ck.getContext('2d')!;
    const f = 1 - now / (max * 0.2);
    g.strokeStyle = '#fff4e0'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(16, 2); g.lineTo(13, 9); g.lineTo(18, 14);
    if (f > 0.4) { g.lineTo(14, 21); g.moveTo(13, 9); g.lineTo(8, 12); }
    if (f > 0.8) { g.moveTo(14, 21); g.lineTo(19, 28); g.moveTo(18, 14); g.lineTo(25, 16); }
    g.stroke();
    pic.appendChild(ck);
  }
  const txt = document.createElement('div');
  txt.className = 'da-text';
  const name = it.name[lang()];
  const head = document.createElement('b');
  head.textContent = gone ? L.duraShatter.replace('{item}', name) : L.duraCrack.replace('{item}', name);
  const sub = document.createElement('span');
  sub.textContent = gone ? (spare ? L.duraSpare : L.duraBare) : L.duraLeft.replace('{n}', String(now)).replace('{m}', String(max));
  txt.append(head, sub);
  if (!gone) { const bar = document.createElement('i'); bar.className = 'da-bar'; bar.style.setProperty('--p', `${Math.max(3, Math.round((now / max) * 100))}%`); txt.appendChild(bar); }
  el.append(pic, txt);
  document.body.appendChild(el);
  if (!gone) sfx.crack();
  setTimeout(() => el.classList.add('out'), gone ? 3600 : 2800);
  setTimeout(() => el.remove(), gone ? 4200 : 3400);
}
/** 수리비: 닳은 만큼 물건 값의 3할 (적어도 ฿20 / 지옥 2닢) */
/**
 * 46차 후속: 다 닳은 것을 새것처럼 고치는 값. 지옥은 값이 열 배 넘게 올라 고치는 값이 너무 비쌌다 —
 * 3,000닢까지는 값의 3할, 그 위로는 8푼만 더 (맨얼굴 38,000닢: 11,400 → 3,700닢 · 쇳물 판금 32,000닢: 3,220닢). 현실은 예전대로 3할
 */
function repairFull(it: ItemDef) {
  const e = it.enh ?? 0, em = 1 + 0.35 * e + 0.05 * e * e; // 90차: 강화가 높을수록 수리비가 가파르게 (+3 약 2.5배 · +7 약 5.9배 · +10 9.5배)
  return em * (2 / 3) * (it.hell ? 0.3 * Math.min(it.price, 3000) + 0.08 * Math.max(0, it.price - 3000) : it.price * 0.3); // 50차: 방어가 덜 막아 더 자주 닳으니 수리비는 3분의 2로
}
/**
 * 114차 지옥 수리비 상한 — 그 층에서 괴물 한 마리가 떨구는 노전 평균 (관리자 드랍 설정 · 들판 체력 몫까지 그대로)
 * 1층 약 11 · 3층 약 37 · 6층 약 140 · 9층 약 380 · 12층 약 1,000닢
 */
function hellKillCash(f: number) {
  const dc = dropCfg(f), ms = (floorDef(f)?.monsters ?? []).map((k) => MONSTERS[k]).filter(Boolean);
  if (!ms.length) return 10;
  const avg = ms.reduce((a, m) => { const nr = dc.cash[m.key] ?? [m.notes[0], Math.round(m.notes[1] * 1.8)]; return a + (nr[0] + Math.max(nr[0], nr[1])) / 2; }, 0) / ms.length;
  return avg * f * fieldHpMul(f) * cashFloorMul(f) * dc.cashMul; // 141차: 깊은 층 노전 줄이기와 같은 몫 (수리비 상한도 함께)
}
/**
 * 114차: 내구 한 칸 값의 상한 = 닳은 층의 한 마리 벌이 × 0.1. 강화 · 깊은 층 장비가 얕은 층에서 닳아도 그 층 벌이를 넘겨 받지 않는다 —
 * 센 장비는 어디서든 이 상한을 꽉 채워 내니(층에 맞는 장비보다 덜 남는다) 얕은 층으로 내려갈 까닭은 줄고, 적자는 나지 않는다.
 * 쓰러뜨린 한 마리에 무기 · 방어구가 4칸 넘게 닳는 싸움(괴물 여럿에 둘러싸여 수십 대를 맞는)이 아니면 수리비는 벌이의 절반 아래
 */
const REPAIR_CAP_K = 0.05; // 141차: 0.1 → 0.05 — 13층에서 +12 장비로 혼자 한 마리 잡을 때 무기 · 방어구가 약 6.7칸 닳는데(시뮬레이션), 0.1이면 수리비가 벌이와 같아 남는 게 없었다 (이제 벌이의 약 절반)
/** 114차: 지옥 장비의 급 (몇 층 장비인가) — 떨구는 층 · 파는 층 · 둘 다 없으면 값이 비슷한 가게 장비의 층 */
let saleTop: number[] | null = null;
function hellTier(it: ItemDef): number {
  const b = (it.base && ITEMS.find((x) => x.key === it.base)) || it;
  if (b.floor) return b.floor;
  if (b.sale?.length) return Math.max(...b.sale);
  if (!saleTop) { saleTop = Array(14).fill(0); for (const x of ITEMS) if (x.hell && x.sale && (x.cat === 'weapon' || x.cat === 'armor')) for (const f of x.sale) saleTop[f] = Math.max(saleTop[f], x.price); }
  let tier = 1;
  for (let f = 1; f <= 13; f++) if (saleTop[f] > 0 && saleTop[f] <= b.price * 1.1) tier = f;
  return tier;
}
/**
 * 한 칸 값의 상한. 층보다 높은 장비(급 차이 한 층마다 1) · +4를 넘는 강화(두 단계마다 1)는 '넘치는 장비'로 쳐서 상한이 최대 1.5배까지 오른다 —
 * 센 장비로 얕은 층을 돌면 같은 층 사람보다 덜 남는다 (억제). 그래도 벌이의 15%를 넘지 않아 적자는 나지 않는다
 */
function repairCapPt(it: ItemDef, f: number) {
  const over = Math.min(4, Math.max(0, hellTier(it) - f) + Math.max(0, (it.enh ?? 0) - 4) / 2);
  return Math.max(1, Math.round(hellKillCash(f) * REPAIR_CAP_K * (1 + over / 8)));
}
/** 이 장비가 지난 수리 뒤 닳은 가장 깊은 층 (기록이 없으면 지금 층 — 114차 전에 닳은 것) */
function wornFloor(k: string) { return state.duraFloor?.[k] ?? (inHell() ? hellState().floor : 13); }
/** 내구 n칸을 고치는 값 (지옥 적어도 2닢 · 현실 ฿20) · 114차: 지옥 장비는 한 칸에 닳은 층의 상한까지만 */
function repairPts(it: ItemDef, n: number) {
  if (n <= 0) return 0;
  const per = repairFull(it) / duraMax(it), cap = it.hell ? repairCapPt(it, wornFloor(it.key)) : Infinity;
  return Math.max(it.hell ? 2 : 20, Math.ceil(Math.min(per, cap) * n));
}
function repairCost(k: string) {
  const it = itemByKey(k);
  return repairPts(it, duraMax(it) - duraOf(k));
}
/** 46차 후속: 돈이 모자라면 가진 만큼만 고친다 — 고친 칸 수와 낸 값 */
function repairAfford(it: ItemDef, money: number): { n: number; cost: number } {
  const miss = duraMax(it) - duraOf(it.key);
  const per = Math.max(1e-9, repairPts(it, miss) / Math.max(1, miss)); // 114차: 상한이 걸린 한 칸 값으로
  let n = Math.min(miss, Math.floor(money / per) + 1);
  while (n > 0 && repairPts(it, n) > money) n--;
  return n > 0 ? { n, cost: repairPts(it, n) } : { n: 0, cost: 0 };
}
/** 114차: 새것처럼 — 닳은 기록과 닳은 층 기록을 함께 지운다 */
function duraFull(k: string) { delete state.dura?.[k]; delete state.duraFloor?.[k]; }
/** 내구를 n칸 올린다 (가득 차면 기록을 지운다) */
function mendBy(it: ItemDef, n: number) {
  const v = duraOf(it.key) + n;
  if (v >= duraMax(it)) duraFull(it.key); else state.dura![it.key] = v;
}
/** 고칠 것: 입고 있는 것과 가방의 장비 중 닳은 것 (현실 철물점은 현실 물건만 · 지옥 대장간은 지옥 물건만) */
function repairables(hell: boolean) {
  const ks = new Set<string>([...Object.values(state.equip ?? {}).filter(Boolean) as string[], ...Object.keys(state.bag ?? {}).filter((k) => (state.bag?.[k] ?? 0) > 0)]);
  return [...ks].map((k) => itemByKey(k)).filter((it) => it && isGearItem(it) && !it.wreck && !!it.hell === hell && it.note !== 'ammo' && it.note !== 'arrows' && it.note !== 'rifleammo' && it.note !== 'fuel' && repairCost(it.key) > 0);
}
function repairList(list: Element, hell: boolean, redraw: () => void) {
  const L = t();
  const items = repairables(hell).sort(wornFirst); // 91차: 입은 것 먼저 · '착용' 표
  const p0 = document.createElement('p'); p0.className = 'cage-note'; p0.textContent = hell ? L.smithLine : L.repairLine; list.appendChild(p0);
  if (!items.length) { const p = document.createElement('p'); p.className = 'bag-empty'; p.textContent = L.repairNothing; list.appendChild(p); return; }
  // 33차: 한 번에 전부 고치기 (값은 하나씩 고칠 때와 같다)
  if (items.length >= 2) {
    const total = items.reduce((a, it) => a + repairCost(it.key), 0);
    const all = document.createElement('button');
    all.className = 'primary repair-all';
    all.textContent = L.repairAll.replace('{n}', String(items.length)).replace('{p}', priceText(total, hell));
    const have0 = Math.floor(hell ? hellState().notes : state.wallet ?? 0);
    // 46차 후속: 돈이 모자라면 '가진 만큼 수리' — 손에 든 무기 → 입은 것 → 가방 순으로, 마지막 것은 돈만큼 일부만
    if (have0 < total) { // 114차: 가진 만큼 · 그 아래 작게 총 수리비
      all.textContent = L.repairAllPartial.replace('{p}', priceText(have0, hell));
      const sm = document.createElement('small'); sm.className = 'ra-total'; sm.textContent = L.repairTotal.replace('{p}', priceText(total, hell)); all.appendChild(sm);
    }
    all.disabled = have0 < (hell ? 2 : 20);
    all.onclick = () => {
      const have = Math.floor(hell ? hellState().notes : state.wallet ?? 0);
      if (have < (hell ? 2 : 20)) { toast(hell ? L.hwNoMoney : L.noMoney); return; }
      const worn = new Set(Object.values(state.equip ?? {}).filter(Boolean) as string[]);
      const order = items.slice().sort((a, b) => (a.key === state.equip?.weapon ? 0 : worn.has(a.key) ? 1 : 2) - (b.key === state.equip?.weapon ? 0 : worn.has(b.key) ? 1 : 2));
      let left = have, spent = 0, full = 0, part = 0;
      for (const it of order) {
        const c = repairCost(it.key);
        if (c <= left) { left -= c; spent += c; duraFull(it.key); full++; continue; }
        const a = repairAfford(it, left);
        if (a.n > 0) { left -= a.cost; spent += a.cost; mendBy(it, a.n); part++; }
        break;
      }
      if (!spent) { toast(hell ? L.hwNoMoney : L.noMoney); return; }
      if (hell) hellState().notes -= spent; else state.wallet = (state.wallet ?? 0) - spent;
      ecoLog('spend', 'repair', spent, hell);
      save(state); updateHud(); world?.setGear(gear()); renderAmmo();
      toast(part || full < items.length ? L.repairAllSome.replace('{n}', String(full + part)).replace('{p}', priceText(spent, hell)) : L.repairAllDone.replace('{n}', String(items.length)), 'good');
      redraw();
    };
    list.appendChild(all);
  }
  for (const it of items) {
    const cost = repairCost(it.key);
    const row = itemRow(it, `${L.duraShort.replace('{n}', String(duraOf(it.key))).replace('{m}', String(duraMax(it)))} · ${priceText(cost, hell)}`, () => {
      const have = Math.floor(hell ? hellState().notes : state.wallet ?? 0);
      // 46차 후속: 모자라면 가진 돈만큼 고친다
      const a = have >= cost ? { n: duraMax(it) - duraOf(it.key), cost } : repairAfford(it, have);
      if (a.n <= 0) { toast(hell ? L.hwNoMoney : L.noMoney); return; }
      if (hell) hellState().notes -= a.cost; else state.wallet = (state.wallet ?? 0) - a.cost;
      ecoLog('spend', 'repair', a.cost, hell);
      mendBy(it, a.n);
      save(state); updateHud(); world?.setGear(gear()); renderAmmo();
      toast(have >= cost ? withItem(L.repaired, it.name[lang()]) : withItem(L.repairedSome, it.name[lang()]).replace('{n}', String(a.n)).replace('{p}', priceText(a.cost, hell)), 'good');
      redraw();
    }, repairAfford(it, Math.floor(hell ? hellState().notes : state.wallet ?? 0)).n <= 0);
    markWorn(row, it.key);
    list.appendChild(row);
  }
}
/**
 * 템브라 강화: +1~+3은 꼭 되고, +4부터 어려워지며 +6부터는 아주 드물다. 실패하면 가루가 흩어지고 내구도가 13%씩 깎인다 (142차 — 0%면 무기는 박살 · 방어구는 고칠 때까지 못 쓴다). 지옥 장비만.
 * 42차: +15까지 — 템브라 수십 개(약 70개)를 바르면 대개 +11~+12에서 멈춘다. 3단계마다(+3·+6·+9·+12·+15) 무기 공격이 아주 조금(2%씩) 빨라진다
 */
// 55차: 한계는 없다 — 다만 +13은 수천 번, +15는 수만 번이라 사실상 +12가 끝 (확률은 rules.ts enhOdds)
/** 3단계마다 공격 간격이 2%씩 짧아진다 */
const enhHaste = (enh = 0) => 1 - 0.02 * Math.floor(enh / 3);
/** 143차 공속 상한: 공격 간격은 처음의 0.625배까지 (초당 공격 +60%) — 한손 무기 휘두르기 그림(0.32초)이 끝까지 보이는 한계. 연타(다섯 대에 한 대)는 이 위에 따로 */
const HASTE_FLOOR = 0.625;
/** 44차: 대장간에서 일어난 일을 창 맨 위에 글로 남긴다 (다음 일이 생길 때까지) */
let enhMsg: { text: string; tone: 'good' | 'evil' | 'info' } | null = null;
function enhSay(text: string, tone: 'good' | 'evil' | 'info') { enhMsg = { text, tone }; } // 대장간 창 맨 위 한 줄로만 (아래 알림과 겹쳐 두 번 보이지 않게)
/** 111차: 에틸라 강화 결과는 화면 아래 가운데에 크게 (성공 금빛 · 실패 붉게) — 창 맨 위 한 줄은 목록에 묻혀 잘 보이지 않았다 */
let enhBannerT = 0;
function enhBanner(text: string, tone: 'good' | 'evil' | 'info') {
  document.querySelector('.enh-banner')?.remove();
  const b = document.createElement('div'); b.className = `enh-banner ${tone}`; b.textContent = text;
  document.body.appendChild(b);
  requestAnimationFrame(() => b.classList.add('show'));
  clearTimeout(enhBannerT);
  enhBannerT = window.setTimeout(() => { b.classList.remove('show'); window.setTimeout(() => b.remove(), 350); }, tone === 'info' ? 2200 : 3400);
}
// ───────────────────────── 88차 에틸라 정제 (대장장이) · 뿌리기 (소지품) ─────────────────────────
/** 정제 한 번에 드는 재료: 원석 하나 · 파편 열세 개 · 미정제 파우더 100g */
const ETH_SHARDS = 13, ETH_GRAMS = 100;
/** 91차 정제 수수료 (하나에) */
const ETH_FEE = 2000;
type EthSrc = 'ore' | 'shard' | 'powder';
const ethCan = (src: EthSrc) => { const b = state.bag ?? {}; return src === 'ore' ? (b.tembra ?? 0) : src === 'shard' ? Math.floor((b.tshard ?? 0) / ETH_SHARDS) : Math.floor((b.tpowder ?? 0) / ETH_GRAMS); };
let ethSrc: EthSrc | null = null, ethBusy = false;
/** 대장장이의 '에틸라 정제' 탭: 재료를 고르고 만들 수를 정하면, 한 번에 하나씩 — 틀에 파편을 끼우거나(파편) 가운데에 원석 · 가루 주머니를 놓고 → 망치 → 불순물이 타며 걷힘 → 순수한 가루 */
function refineList(list: Element, redraw: () => void) {
  const L = t();
  if (enhMsg) { const r = document.createElement('p'); r.className = `enh-result ${enhMsg.tone}`; r.textContent = enhMsg.text; list.appendChild(r); }
  const box = document.createElement('div');
  box.className = 'tembra-asm eth-refine';
  box.innerHTML = `<b class="asm-title"></b><p class="cage-note eth-line"></p><div class="asm-stage"><div class="asm-ring"><div class="asm-core"></div><div class="eth-fx"></div></div></div><div class="eth-src"></div><div class="eth-count"><button class="eth-m">−</button><b class="eth-n">1</b><button class="eth-p">+</button><button class="eth-max"></button></div><button class="primary eth-go"></button><p class="cage-note eth-step"></p>`;
  box.querySelector('.asm-title')!.textContent = L.refTitle;
  box.querySelector('.eth-line')!.textContent = L.refLine;
  const ring = box.querySelector('.asm-ring') as HTMLElement, core = box.querySelector('.asm-core') as HTMLElement, fx = box.querySelector('.eth-fx') as HTMLElement;
  const slots: HTMLElement[] = [];
  for (let k = 0; k < ETH_SHARDS; k++) {
    const d = document.createElement('i'); const a = (k / ETH_SHARDS) * Math.PI * 2 - Math.PI / 2;
    d.style.left = `${50 + Math.cos(a) * 38}%`; d.style.top = `${50 + Math.sin(a) * 38}%`; d.style.setProperty('--r', `${(k / ETH_SHARDS) * 360}deg`);
    const f = document.createElement('span'); f.className = 'facet'; d.appendChild(f);
    ring.appendChild(d); slots.push(d);
  }
  const srcBox = box.querySelector('.eth-src')!;
  const nEl = box.querySelector('.eth-n')!, go = box.querySelector('.eth-go') as HTMLButtonElement, step = box.querySelector('.eth-step')!;
  const bag = state.bag ?? {};
  const srcs: [EthSrc, string][] = [['ore', L.refSrcOre.replace('{n}', String(bag.tembra ?? 0))], ['shard', L.refSrcShard.replace('{n}', String(bag.tshard ?? 0))], ['powder', L.refSrcPowder.replace('{n}', String(bag.tpowder ?? 0))]];
  if (!ethSrc || ethCan(ethSrc) < 1) ethSrc = srcs.map(([k]) => k).find((k) => ethCan(k) > 0) ?? null;
  let n = 1;
  const btns: HTMLButtonElement[] = [];
  const fee = (k: number) => (k * ETH_FEE).toLocaleString('en-US');
  const paint = () => {
    const max = ethSrc ? Math.min(ethCan(ethSrc), Math.floor(hellState().notes / ETH_FEE)) : 0; // 91차: 수수료를 낼 수 있는 만큼만
    n = Math.max(max ? 1 : 0, Math.min(n, max));
    nEl.textContent = String(n);
    go.textContent = L.refGo.replace('{n}', String(n)).replace('{p}', fee(Math.max(1, n)));
    go.disabled = ethBusy || n < 1;
    (box.querySelector('.eth-max') as HTMLButtonElement).textContent = L.refMax.replace('{n}', String(max));
    btns.forEach((b, i) => { b.classList.toggle('on', srcs[i][0] === ethSrc); b.disabled = ethBusy || ethCan(srcs[i][0]) < 1; });
    if (!ethBusy) core.innerHTML = '';
  };
  for (const [k, label] of srcs) {
    const b = document.createElement('button'); b.className = 'eth-src-b';
    const ic = itemIcon(k === 'ore' ? 'tembra' : k === 'shard' ? 'tshard' : 'tpowder'); ic.className = 'icon';
    const sp = document.createElement('span'); sp.textContent = label;
    b.append(ic, sp);
    b.onclick = () => { if (ethBusy) return; ethSrc = k; n = 1; paint(); };
    srcBox.appendChild(b); btns.push(b);
  }
  (box.querySelector('.eth-m') as HTMLButtonElement).onclick = () => { if (!ethBusy) { n -= 1; paint(); } };
  (box.querySelector('.eth-p') as HTMLButtonElement).onclick = () => { if (!ethBusy) { n += 1; paint(); } };
  (box.querySelector('.eth-max') as HTMLButtonElement).onclick = () => { if (!ethBusy && ethSrc) { n = ethCan(ethSrc); paint(); } };
  if (!ethSrc) step.textContent = L.refNone;
  else if (hellState().notes < ETH_FEE) step.textContent = L.refPoor.replace('{p}', fee(1));
  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
  go.onclick = async () => {
    if (ethBusy || !ethSrc || n < 1) return;
    const src = ethSrc, total = Math.min(n, ethCan(src), Math.floor(hellState().notes / ETH_FEE));
    if (total < 1) { if (hellState().notes < ETH_FEE) { step.textContent = L.refPoor.replace('{p}', fee(1)); } return; }
    ethBusy = true; paint();
    let made = 0;
    for (let q = 0; q < total; q++) {
      if (ethCan(src) < 1 || hellState().notes < ETH_FEE) break;
      // 재료와 수수료를 먼저 거둔다 (창을 닫아도 이번 한 개는 끝까지 만든다)
      hellState().notes -= ETH_FEE; ecoLog('spend', 'enhance', ETH_FEE, true); updateHud();
      if (src === 'ore') bagTake('tembra', 1); else if (src === 'shard') bagTake('tshard', ETH_SHARDS); else bagTake('tpowder', ETH_GRAMS);
      save(state);
      const live = () => box.isConnected;
      const fast = q >= 2; // 셋째부터는 조금 빠르게
      box.classList.remove('done'); slots.forEach((d) => d.classList.remove('on', 'new')); core.innerHTML = '';
      if (src === 'shard') {
        for (let k = 0; k < ETH_SHARDS && live(); k++) {
          slots[k].classList.add('on', 'new');
          step.textContent = L.refStepShard.replace('{n}', String(k + 1));
          if (k % 3 === 0) sfx.anvil(k);
          await wait(fast ? 55 : 110);
        }
      } else {
        const ic = itemIcon(src === 'ore' ? 'tembra' : 'tpowder'); ic.className = 'eth-core-ic'; core.appendChild(ic);
        step.textContent = src === 'ore' ? L.refStepOre : L.refStepPowder;
        sfx.thud(sfx.spot(0, 0));
        if (live()) await wait(fast ? 260 : 520);
      }
      // 망치 (원석은 세 번 · 파편과 가루는 두 번)
      const hits = src === 'ore' ? 3 : 2;
      for (let h = 0; h < hits && live(); h++) {
        step.textContent = L.refHammer;
        box.classList.remove('hit'); void box.offsetWidth; box.classList.add('hit');
        sfx.anvil(h);
        await wait(fast ? 220 : 380);
      }
      // 불순물이 타며 걷힌다 (검은 재가 피어오른다)
      if (live()) {
        step.textContent = L.refBurn;
        sfx.sift();
        fx.innerHTML = '';
        for (let k = 0; k < 16; k++) { const m = document.createElement('i'); m.style.left = `${38 + Math.random() * 24}%`; m.style.animationDelay = `${Math.random() * 0.5}s`; m.style.setProperty('--dx', `${(Math.random() - 0.5) * 40}px`); fx.appendChild(m); }
        await wait(fast ? 450 : 850);
      }
      addToBag(itemByKey('epure'));
      made += 1;
      save(state); renderQuick();
      if (live()) {
        slots.forEach((d) => d.classList.remove('on', 'new'));
        core.innerHTML = ''; const ic = itemIcon('epure'); ic.className = 'eth-core-ic pure'; core.appendChild(ic);
        box.classList.add('done'); fx.innerHTML = '';
        sfx.sparkle(true);
        step.textContent = L.refOne.replace('{k}', String(q + 1)).replace('{n}', String(total));
        await wait(fast ? 420 : 900);
      } else break;
    }
    ethBusy = false;
    // 88차: 창이 열려 있으면 창 안의 결과 한 줄로만 (같은 말을 알림으로 또 띄우지 않는다). 창을 닫았으면 알림으로
    if (made) { enhSay(L.refMade.replace('{n}', String(made)), 'good'); if (!box.isConnected) toast(L.refMade.replace('{n}', String(made)), 'good'); }
    if (box.isConnected) redraw();
  };
  list.appendChild(box);
  paint();
  const p0 = document.createElement('p'); p0.className = 'cage-note'; p0.textContent = L.refAfter; list.appendChild(p0);
}
/** 88차 순수한 에틸라 파우더 뿌리기: 소지품에서 쓴다 — 지옥 장비를 고르면 가루가 몸 둘레로 반짝이며 내려앉고, 붙으면(+1) 몸에서 빛이 번진다. 안 붙으면 아무 일도 없다 */
/** 101차: 마을 밖 들판(싸움터)에서 뿌리면 원래 확률의 10분의 1만큼 더 (1% → 1.1% · 0.67% → 0.737%), 더해지는 몫은 최대 1%p (+4 50% → 51%) — 따로 알리지 않는다 */
function ethOdds(n: number, weapon = false, acc = false): number {
  const p = enhOddsFor(n, weapon, acc); // 160차: 장신구는 +1부터 실패할 수 있다 // 103차: 무기는 +4까지 꼭 · 한 단계씩 쉽게
  return world?.fieldHere() ? Math.min(1, p + Math.min(p * 0.1, 0.01)) : p;
}
function openEthylaUse() {
  closeMenus();
  document.querySelector('.store-panel')?.remove();
  const L = t();
  const el = document.createElement('div');
  el.className = 'store-panel shop-menu';
  el.innerHTML = `<div class="menu-head"><b></b><button class="menu-close">✕</button></div><p class="store-line"></p><div class="menu-list"></div>`;
  el.querySelector('.menu-head b')!.textContent = L.ethUseTitle;
  (el.querySelector('.menu-close') as HTMLButtonElement).onclick = () => el.remove();
  const list = el.querySelector('.menu-list')!, line = el.querySelector('.store-line')!;
  let busyNow = false;
  const draw = () => {
    list.innerHTML = '';
    const have = state.bag?.epure ?? 0;
    // 111차: 가진 가루 수를 굵게 강조 (글 속 {n} 자리에 숫자 칩)
    const [pre, post] = L.ethUseLine.split('{n}');
    line.textContent = '';
    const num = document.createElement('b'); num.className = `eth-count${have < 1 ? ' none' : ''}`; num.textContent = String(have);
    line.append(pre ?? '', num, post ?? '');
    const ks = new Set<string>([...Object.values(state.equip ?? {}).filter(Boolean) as string[], ...Object.keys(state.bag ?? {}).filter((k) => (state.bag?.[k] ?? 0) > 0)]);
    const items = [...ks].map((k) => itemByKey(k)).filter((it) => it && it.hell && !it.smug && isGearItem(it) && it.note !== 'arrows' && !it.wreck && it.note !== 'fuel').sort(wornFirst); // 44차: 화살 묶음은 안 된다 · 55차: 단계 한계 없음 · 91차: 입은 것 먼저
    if (!items.length) { const p = document.createElement('p'); p.className = 'bag-empty'; p.textContent = L.enhNothing; list.appendChild(p); }
    // 110차: 같은 물건을 둘 낀 경우(반지 두 칸)도 하나씩 따로 고른다 — 낀 칸마다 한 줄, 가방에 남은 것은 한 줄 (예전엔 물건 종류마다 한 줄이라 반지 하나만 떴다)
    const eq0 = state.equip ?? {};
    const picks: { it: ItemDef; slot?: Slot; n: number; dup: boolean }[] = [];
    for (const it of items) {
      const slots = (Object.entries(eq0) as [Slot, string][]).filter(([, k]) => k === it.key).map(([sl]) => sl);
      const loose = Math.max(0, Math.floor(state.bag?.[it.key] ?? 0) - slots.length);
      const dup = slots.length + (loose > 0 ? 1 : 0) > 1;
      for (const sl of slots) picks.push({ it, slot: sl, n: 1, dup });
      if (loose > 0 || !slots.length) picks.push({ it, n: loose, dup });
    }
    picks.sort((a, b) => (b.slot ? 1 : 0) - (a.slot ? 1 : 0)); // 낀 것 먼저 (강화한 반지가 가방 줄 아래로 내려가지 않게)
    for (const pk of picks) {
      const it = pk.it;
      const next = (it.enh ?? 0) + 1;
      const wpn = it.cat === 'weapon', acc = it.wear === 'ring' || it.wear === 'neck' || it.wear === 'ear'; // 160차 장신구
      const odds = ethOdds(next, wpn, acc);
      const where = !pk.dup ? '' : pk.slot ? `${L.slotNames[pk.slot]}${pk.slot === 'ring' ? ' 1' : pk.slot === 'ring2' ? ' 2' : ''}` : L.enhInBag.replace('{n}', String(pk.n)); // 143차 후속: 이름 곁 작은 표 (오른쪽 칸에 붙이면 이름이 한 글자씩 접혔다)
      const X2 = X142[lang()];
      const dPct = (k: string) => Math.round((duraOf(k) / Math.max(1, duraMax(itemByKey(k)))) * 100);
      const row = itemRow(it, '', async () => {
        if (busyNow) return;
        if (broken(it.key)) { enhBanner(withItem(X2.enhBroken, it.name[lang()]), 'info'); return; } // 142차: 부서진 것은 먼저 고친다
        if ((state.bag?.epure ?? 0) < 1) { enhBanner(L.enhNoPure, 'info'); return; }
        const odds2 = ethOdds(next, wpn, acc); // 101차: 창이 열린 사이 마을로 걸어 들어왔을 수 있다
        const cut = enhFailCut(it), last = duraOf(it.key) <= cut; // 142차: 이번에 실패하면 0%가 된다 — 미리 알린다
        const warn = last ? ' ' + (wpn ? X2.enhWarnShatter : X2.enhWarnBreak).replace('{d}', String(dPct(it.key))) : '';
        if (!(await confirmBox(withItem(L.enhAsk, it.name[lang()]).replace('{n}', String(next)).replace('{p}', fmtOdds(odds2)) + warn, L.enhGo))) return;
        if (broken(it.key)) return;
        if ((state.bag?.epure ?? 0) < 1) return;
        busyNow = true;
        list.classList.add('eth-busy'); // 가루가 내려앉는 동안은 다른 줄을 누르지 못하게 (흐리게)
        bagTake('epure', 1);
        world?.ethylaDust();
        sfx.sparkle();
        const ok = Math.random() < Math.min(odds2, ethOdds(next, wpn, acc));
        await new Promise((r) => setTimeout(r, 1100)); // 111차: 성공이든 실패든 같은 때(1.1초 뒤)에 결과 — 알림 · 숫자(+N · 남은 가루)가 한꺼번에 바뀐다
        list.classList.remove('eth-busy');
        const base = it.base ?? it.key;
        if (ok) {
          const nk = `${base}+${next}`;
          // 입고 있던 것이면 바꿔 낀다 · 가방에서 하나를 강화한 것으로 바꾼다 · 내구도는 그대로
          const eq = state.equip ?? {};
          state.bag![it.key] = Math.max(0, (state.bag![it.key] ?? 1) - 1);
          state.bag![nk] = (state.bag![nk] ?? 0) + 1;
          if (pk.slot && eq[pk.slot] === it.key) eq[pk.slot] = nk; // 110차: 고른 그 칸의 것이 강화된다 (반지 1 · 반지 2)
          else {
            const slot = Object.entries(eq).find(([, k]) => k === it.key)?.[0] as Slot | undefined;
            if (slot && (state.bag![it.key] ?? 0) < Object.values(eq).filter((x) => x === it.key).length) eq[slot] = nk;
          }
          if (state.dura?.[it.key] !== undefined) { state.dura[nk] = state.dura[it.key]; if (state.duraFloor?.[it.key]) state.duraFloor[nk] = state.duraFloor[it.key]; if (!(state.bag![it.key] > 0)) { delete state.dura[it.key]; delete state.duraFloor?.[it.key]; } }
          world?.ethylaGlow();
          sfx.sparkle(true);
          enhBanner(withItem(L.enhOk, itemByKey(nk).name[lang()]) + (next % 3 === 0 && isHandWeapon(it) ? ' ' + L.enhHasteUp.replace('{p}', String(Math.round((1 - enhHaste(next)) * 100))) : ''), 'good');
        } else { // 142차: 실패할 때마다 내구도 13% — 0%면 무기는 박살나고 방어구 · 장신구는 고치기 전까지 못 쓴다
          const now = Math.max(0, duraOf(it.key) - enhFailCut(it));
          (state.dura ??= {})[it.key] = now;
          if (now <= 0 && wpn) { shatterWeapon(it.key); enhBanner(withItem(X2.enhFailShatter, it.name[lang()]), 'evil'); }
          else if (now <= 0) { enhBanner(withItem(X2.enhFailBroken, it.name[lang()]), 'evil'); }
          else enhBanner(withItem(X2.enhFailDura, it.name[lang()]).replace('{d}', String(dPct(it.key))), 'evil');
        }
        busyNow = false;
        save(state); world?.setGear(gear()); renderQuick();
        if (el.isConnected) draw(); // 알림과 같은 장면에서 +N · 남은 가루 수가 바뀐다
      }, (state.bag?.epure ?? 0) < 1 || broken(it.key));
      { // 143차 후속: 남은 내구는 오른쪽 칸 아랫줄에 작게 — 오른쪽 칸 너비를 줄마다 같게 (이번에 실패하면 0%가 되는 줄은 붉게)
        row.classList.add('eth-row');
        const [oa, ob] = L.enhOdds.split(' · '); // '+{n} 도전' · '{p}%' (태국어 · 영어도 같은 꼴)
        const pr = row.querySelector('.price') as HTMLElement | null;
        const l1 = document.createElement('b'); l1.className = 'eth-try'; l1.textContent = (ob === undefined ? L.enhOdds : oa).replace('{n}', String(next)).replace('{p}', fmtOdds(odds));
        const dd = document.createElement('small'); dd.className = 'eth-dura' + (duraOf(it.key) <= enhFailCut(it) ? ' low' : '');
        dd.textContent = (ob === undefined ? '' : ob.replace('{n}', String(next)).replace('{p}', fmtOdds(odds)) + ' · ') + X2.enhDura.replace('{d}', String(dPct(it.key)));
        pr?.replaceChildren(l1, dd);
        if (where) { const wt = document.createElement('i'); wt.className = 'worn-tag eth-where'; wt.textContent = where; row.querySelector('.name')?.appendChild(wt); }
      }
      if (pk.slot || !pk.dup) markWorn(row, it.key); // 가방에 남은 줄에는 '착용'을 달지 않는다
      list.appendChild(row);
    }
    const p0 = document.createElement('p'); p0.className = 'cage-note'; p0.textContent = `${L.enhRule} ${X142[lang()].enhRuleDura}`; list.appendChild(p0);
  };
  enhMsg = null;
  draw();
  panelAt(el);
}
/** 88차: 에틸라를 입힌(강화한) 장비는 쓰러져도 영혼에 묶여 돌아올 확률이 오른다 — +1 15% · +3 39% · +6 62% · +9 77% · +12 86% */
const ethylaHold = (enh = 0) => 1 - 0.85 ** Math.max(0, enh);
/** 31차: 유황새가 이 층에서 파는가 (층 장비는 그 층에서만 · 공통 장비는 어디서나) */
function onSale(it: ItemDef) { return !it.sale || !inHell() || it.sale.includes(hellState().floor); }
/** 127차: 도시마다 따로 파는 물건(앵무새 먹이)은 그 도시의 우주새에서만 */
function cityOk(it: ItemDef) { return !it.city || inHell() || it.city === hereCity(); }
/** 30차: 한 번 더 묻는 작은 창 (예 / 아니오) */
/** 114차 후속: 광고판을 눌렀고 지금 광고에 링크가 걸려 있으면 — 어디로 가는지(주소 이름) 보여 주고 묻는다. 연결하면 게임 밖 새 창 */
let adAsking = false;
function adLinkAsk(item: net.AdItem) {
  const url = item.link ? net.adLinkOk(item.link) : null;
  if (!url || adAsking || busy || dlg.isOpen) return;
  adAsking = true;
  const L = t();
  const wrap = document.createElement('div');
  wrap.className = 'qty-overlay';
  const box = document.createElement('div');
  box.className = 'shop-menu qty-panel up-ask';
  const p = document.createElement('p'); p.className = 'qty-ask'; p.textContent = L.adLinkAsk;
  const host = document.createElement('p'); host.className = 'up-ask-host'; host.textContent = new URL(url).hostname.replace(/^www\./, '');
  const note = document.createElement('small'); note.className = 'up-ask-note'; note.textContent = L.adLinkNote;
  const row = document.createElement('div'); row.className = 'confirm-row';
  const no = document.createElement('button'); no.textContent = L.adLinkNo;
  const yes = document.createElement('button'); yes.className = 'q-go'; yes.textContent = L.adLinkGo;
  const done = (go: boolean) => { wrap.remove(); adAsking = false; if (go) window.open(url, '_blank', 'noopener,noreferrer'); };
  no.onclick = () => done(false); yes.onclick = () => done(true);
  wrap.onpointerdown = (e) => { if (e.target === wrap) done(false); };
  row.append(no, yes); box.append(p, host, note, row); wrap.appendChild(box);
  document.body.appendChild(wrap);
}

function confirmBox(text: string, ok: string): Promise<boolean> {
  return new Promise((resolve) => {
    const wrap = document.createElement('div');
    wrap.className = 'qty-overlay';
    const box = document.createElement('div');
    box.className = 'shop-menu qty-panel';
    const p = document.createElement('p'); p.className = 'qty-ask'; p.textContent = text;
    const row = document.createElement('div'); row.className = 'confirm-row';
    const no = document.createElement('button'); no.textContent = t().qtyBack;
    const yes = document.createElement('button'); yes.className = 'q-go'; yes.textContent = ok;
    const done = (v: boolean) => { wrap.remove(); resolve(v); };
    no.onclick = () => done(false); yes.onclick = () => done(true);
    wrap.onpointerdown = (e) => { if (e.target === wrap) done(false); };
    row.append(no, yes); box.append(p, row); wrap.appendChild(box);
    document.body.appendChild(wrap);
  });
}

function gear() {
  const eqAll = state.equip ?? {};
  const eq0 = Object.fromEntries(Object.entries(eqAll).filter(([, k]) => k && worldOk(itemByKey(k)))) as typeof eqAll; // 38차: 다른 세계의 장비는 힘을 쓰지 못한다
  const eq = eq0.offhand && noShieldWith(eq0.weapon) ? { ...eq0, offhand: undefined } : eq0;
  const w = eq.weapon ? itemByKey(eq.weapon) : null;
  const wBroken = !!w && broken(w.key); // 30차: 내구도가 바닥난 무기는 맨손 셈 (몸에는 그대로 든다)
  // 쏘는 무기: 권총은 탄약, 활은 화살이 있어야 멀리서 쏜다 (없으면 휘둘러 치는 셈)
  if (w?.note === 'needsArrows' && !((state.arrows ?? 0) > 0) && !state.unloaded) nockNext(true); // 86차: 시위가 비었으면 화살통의 화살을 건다 (활을 들 때 · 세계를 건널 때)
  const shots = w?.note === 'needsAmmo' ? state.ammo ?? 0 : w?.note === 'needsArrows' ? state.arrows ?? 0 : w?.note === 'needsRifle' ? state.rifle ?? 0 : w?.note === 'fuel' ? fuelLeft() : 0; // 22차: 지옥의 뼈활·화승총도 · 25차 화염방사기는 오늘 남은 연료
  const ranged = !!w?.ranged && shots > 0 && !(state.unloaded && w.note !== 'fuel'); // 25차: 화살·탄약을 빼 두면 쏘지 않는다
  const def = Math.max(0, Object.entries(eq).reduce((s, [slot, k]) => (slot === 'weapon' || !k || broken(k) ? s : s + (itemByKey(k)?.def ?? 0)), 0) + defBonus(trait())); // 122차 특성: 격투선수 +1 · 엘리트 −2
  // 122차 특성의 무기 덤: 맨손(격투선수) · 한손검 · 활 · 총 · 양손검 · 채찍 · 창 · 둔기 — 활 · 총은 쏠 때만
  const tw = !w || wBroken ? null : { group: itemGroup(w)[0], sprite: w.sprite ?? w.key, gun: !!w.ranged && itemGroup(w)[0] !== 17 && w.note !== 'fuel' };
  const tAtk = tw && w?.ranged && !ranged ? 0 : atkBonus(trait(), tw);
  const dr = Object.entries(eq).reduce((s, [, k]) => (!k ? s : s + (itemByKey(k)?.dr ?? 0)), 0);
  const aHaste = Object.entries(eq).reduce((s, [slot, k]) => (slot === 'weapon' || !k || broken(k) ? s : s + (itemByKey(k)?.haste ?? 0)), 0); // 79차 멈춘 손목 시계
  const hs = Math.max(HASTE_FLOOR, (w?.enh ? enhHaste(w.enh) : 1) * (1 - Math.min(0.3, aHaste)) * (w?.dual && !wBroken ? 0.78 : 1)); // 143차: 모든 공속을 합쳐도 최대 +60% · 146차 쌍검은 번갈아 휘둘러 빠르다
  const crit = Object.entries(eq).reduce((s, [, k]) => (!k || broken(k) ? s : s + (itemByKey(k)?.crit ?? 0)), 0); // 146차: 치명타를 올리는 장신구
  // 40차: 천 색이 있는 겉옷은 '그림#색'으로 (같은 그림을 물건마다 다른 색으로 입힌다)
  const armor = Object.entries(eq).filter(([slot, k]) => slot !== 'weapon' && !HIDDEN_SLOTS.has(slot) && k && itemByKey(k) && !itemByKey(k).clothes).map(([, k]) => { const it = itemByKey(k as string), sp = it.sprite ?? (k as string); return it.tint ? `${sp}${it.tint}${it.metal ?? ''}` : sp; });
  if (w?.wtint && !wBroken) armor.push(`wtint${w.wtint}`); // 45차: 무기의 쇠 빛 (천국 무기는 흰 금빛) — 방어구 목록에 실어 남의 기기에도 같은 빛으로
  // 24차: 활과 화살이 공격력을 반씩 나눈다 (활 < 근접 < 총)
  const arrowIt = w?.note === 'needsArrows' ? itemByKey(state.arrowKey ?? (inHell() ? 'harrows' : 'arrows')) : null;
  const arrowAtk = arrowIt ? arrowIt.atk ?? 3 : 0;
  const cp = eq.back && !broken(eq.back) ? itemByKey(eq.back)?.cape : undefined; // 50차 등 칸의 특수 기능
  return { burn: !!w?.burn && !wBroken && !w.ranged, hazard: cp?.hazard, quiet: cp?.quiet, arrowFx: ranged && arrowIt ? arrowIt.arrowFx : undefined, atk: (wBroken ? 0 : w?.ranged ? (ranged ? (w.atk ?? 0) + arrowAtk : 1) : w?.atk ?? 0) + tAtk, kick: trait() === 'fighter' && (!w || wBroken), wenh: wBroken ? 0 : w?.enh ?? 0, def, dr, ranged: ranged && !wBroken, dry: !!w?.ranged && !wBroken && !ranged, flame: w?.note === 'fuel', range: w?.range, rate: w?.rate ?? (w?.ranged && w.note !== 'fuel' ? 1.75 : undefined), /* 48차: 활·총은 가장 느린 무기 — 양손 무기(1.6배)보다도 느리게 */ haste: hs < 1 ? hs : undefined, crit: crit || undefined, reach: !wBroken && !w?.ranged ? w?.reach : undefined, weapon: w ? w.sprite ?? w.key : null, armor };
}
/** 실시간으로 남에게 보이는 나 */
/** 80차: 내 길드 번호 (PK에서 같은 길드를 치지 않게 · 남에게도 알린다) — 로그인 뒤 한 번, 길드 창을 열 때마다 새로 */
let myGid: number | undefined;
function refreshMyGuild() { if (!net.account()) { myGid = undefined; return; } void net.guildMine().then((m) => { myGid = m?.guild?.id ?? undefined; }).catch(() => undefined); }
setTimeout(refreshMyGuild, 4000);
/** 80차: 같은 파티 · 같은 길드 사람인가 */
function isFriendly(rid: string, info?: RemoteInfo): boolean {
  if (partyNow()?.members.some((m) => m.id === rid)) return true;
  return myGid !== undefined && info?.gid === myGid;
}
function myInfo(): RemoteInfo {
  const g = gear();
  const acc = net.account();
  const age = realm() === 'real' && state.look ? ageNow() ?? undefined : undefined; // 161차: 다른 사람의 프로필 카드에 생애 단계 · 나이
  return { age, name: acc?.username ?? '', nick: acc?.name, look: bodyLook(), weapon: g.weapon, armor: g.armor, lv: soulRank(), mhp: maxHp(), atk: g.atk, member: !!acc, gid: myGid, hidden: invisible() || undefined, promo: acc && promoOn() && myIntro ? myIntro.slice(0, 60) : undefined, nat: state.nation, ev: (state.deeds?.evil ?? 0) > 0 ? Math.round((state.deeds?.evil ?? 0) * 10) / 10 : undefined };
}

function toggleBag() {
  const old = document.querySelector('.bag-panel');
  if (old) { old.remove(); return; }
  closeMenus();
  renderBag();
}

/** 가방의 두 칸: 소비(먹고 쓰는 것) · 장비(무기·방어구) */
let bagTab: 'use' | 'gear' | 'phone' = 'use';
/** 25차: 장비 몸 그림에서 눌러 둔 칸 (자세한 효과를 아래에 보인다) */
type DollSel = Slot | 'ammo';
let dollSel: DollSel | null = null;
let gearPick: string | null = null; // 61차 장비창: 고른 여분 장비
let gearDropMode = false; // 61차 후속: 🗑을 켜면 여분 장비를 눌러 버린다 (끄면 누르면 바로 장착)
const isGearItem = (it: ItemDef) => it.cat === 'weapon' || it.cat === 'armor' || !!it.wreck || !!it.clothes; // 76차: 옷 가게 옷도 장비 (상의 · 하의) // 35차: 박살난 무기도 장비 칸에 (낄 수는 없다)
/** 하나를 먹거나 감는다 (가방 · 빠른 칸 공통) */
/** 38차: 먹고 쓰는 것은 한 번 쓰면 잠깐(1초) 뒤에 다시 — 마구 삼켜 버티지 못하게, 비싼 회복약이 값을 하게 */
const USE_CD_MS = 1000;
let useReadyAt = 0;
const itemCooling = () => performance.now() < useReadyAt;
/** 52차: 회복품마다 다음에 쓸 수 있기까지 — 비싼 것일수록 짧다 (현실 · 천국은 바트 값, 지옥은 노전 값 기준) */
// 123차: 비쌀수록 한 번에 더 많이 · 더 빨리 (1.4 → 1.2 → 1.0 → 0.8초). 55차의 '중간 값이 가장 느림(2.2초)'은
// 중간 값 회복품(반창고 · 진통제 · 붕대 · 재떡 · 검은 붕대)이 더 싼 것(컵라면 · 말린 고기)보다 초당 회복이 적어 살 까닭이 없었다
function itemCd(it: ItemDef): number {
  const p = it.price ?? 0;
  const [a, b, c] = it.hell ? [3, 8, 20] : [20, 50, 150];
  return p <= a ? 1400 : p <= b ? 1200 : p <= c ? 1000 : 800;
}
function useItem(k: string): boolean | 'wait' {
  const bag = state.bag ?? {};
  const it = itemByKey(k);
  if (!it?.heal || !(bag[k] > 0)) return false;
  if (crusading()) { toast(it.hell ? t().crusadeNoFoodHell : it.heaven ? t().crusadeNoFoodHeaven : t().crusadeNoHeal); return false; } // 45차: 정벌 중엔 지옥·천국 회복품 모두 못 쓴다 · 61차 후속: 천국의 존재는 지옥 음식을 못 먹고, 천국 음식도 지옥에선 못 먹는다
  if (!worldOk(it)) { toast(t().otherWorldItem); return false; }
  if (vegBlocked(it)) { toast(withItem(TRAIT_TX[lang()].vegNo, it.name[lang()])); return false; } // 122차 채식주의자
  if (itemCooling()) return 'wait';
  if (it.use === 'letter' && state.letterDay === dayKey()) { toast(t().letterToday); return false; } // 79차: 심연은 하루에 한 통만 받는다
  const cd = itemCd(it);
  useReadyAt = performance.now() + cd;
  quickBtn.style.setProperty('--cd', `${cd / 1000}s`);
  quickBtn.classList.remove('cd'); void quickBtn.offsetWidth; quickBtn.classList.add('cd');
  bag[k] -= 1;
  if (it.use === 'letter') { state.letterDay = dayKey(); toast(t().letterUsed, 'good'); sfx.chime(); }
  if (!isFood(it) && hungerOn() && (state.hunger ?? 0) > 0 && !medHintShown) { medHintShown = true; setTimeout(() => toast(X140[lang()].medNotFood, 'evil'), 700); } // 140차: 약 · 물로는 허기가 가시지 않는다 (한 번만)
  ateFood(it); // 116차: 먹으면 허기가 가신다 — 139차: 회복보다 먼저 (굶주림에 잠긴 몫이 풀린 뒤에 채운다 · 예전엔 잠긴 칸에 막혀 회복이 버려졌다)
  if (world && scene === 'world') world.heal(healOf(it));
  else { state.hp = Math.min(maxHp() * capFrac(), (state.hp ?? maxHp()) + healOf(it)); updateHpBar(state.hp, maxHp()); }
  if (realm() === 'heaven' && it.heaven && !HEAVEN_NOT_FOOD.has(it.key)) heavenJoy(it.key === 'hnectar' ? 'booze' : 'food'); // 139차
  save(state);
  return true;
}
/** 139차 천국에서 먹고 마시면: 임시 체력 +1(1,000까지 · 저절로 빠지지 않고 맞으면 닳는다) · 머리 위로 넘치는 행복 · 술이면 취한다 */
const JOY_MAX = 1000;
const HEAVEN_NOT_FOOD = new Set(['featherbalm']);
let joySaveT = 0;
function joySaveSoon() { if (joySaveT) return; joySaveT = window.setTimeout(() => { joySaveT = 0; save(state); }, 2000); }
function heavenJoy(kind: 'food' | 'booze') {
  if (realm() !== 'heaven') return;
  const was = state.heaven?.joy ?? 0, now = Math.min(JOY_MAX, was + 1);
  state.heaven = { ...state.heaven, joy: now };
  save(state);
  world?.setJoyHp(now);
  if (scene === 'world') world?.joyFx(kind, now - was);
  paintOver();
}
/**
 * 30차 일기장: 읽으면 가장 가까운 우주새로 — 현실은 지금 도시(방콕·서울)의 우주새, 지옥은 그 층의 유황새, 천국은 천국의 우주새.
 * 이미 우주새 안이거나 경계·귀신이면 쓸 수 없다
 */
/** 43차 마리오네트: 줄을 당기면 3분 동안 곁에서 함께 싸운다 — 한 번에 하나, 지옥에서만. 맞을 차례를 가끔 대신 받아 준다 */
/** 139차: 마리오네트의 힘은 world.marionStats(층마다 가장 약한 악마를 잣대로) · 옷 색은 world MARION_COLS — 여기서는 종류만 */
const MARIONETTE: Record<string, number> = { marionette1: 1, marionette2: 2, marionette3: 3 };
function useMarionette(k: string) {
  const L = t();
  const bag = state.bag ?? {};
  const kind = MARIONETTE[k];
  if (!kind || !(bag[k] > 0)) return;
  if (!inHell() || !world || world.zone.interior || world.isDead) { toast(L.marionetteNo); return; }
  if (state.marion || world.marionetteLeft > 0) { toast(L.marionetteOne); return; } // 139차: 하나만 — 지금 곁에 없어도(건물 안 등) 살아 있으면
  if (!world.summonMarionette(kind)) { toast(L.marionetteNo); return; } // 54차: 1 병정 · 2 무희 · 3 기사의 고유 기술
  bag[k] -= 1;
  state.marion = { key: k, frac: 1 };
  save(state);
  renderQuick();
}
/** 43차 5층 인형술사 마리: 손가락마다 실이 감긴 마른 여자. 처음엔 제 소개, 그다음엔 인형 이야기 몇 마디 — 그리고 진열장 */
async function talkToMari() {
  const L = t();
  if (busy || dlg.isOpen) return;
  busy = true;
  dlg.open({ name: L.mariName, exit: true });
  const h = hellState();
  if (!h.mariMet) { h.mariMet = true; save(state); for (const line of L.mariFirst) await dlg.say(line); }
  else await dlg.say(pick(L.mariAgain));
  for (;;) {
    const c = await dlg.choose([L.mariShop, L.mariEyes, L.mariWho, L.mariBye]);
    if (c === 0) { endTalk(); openHellStore('puppeteer'); return; }
    if (c === 1) { for (const line of pick(L.mariEyesAns)) await dlg.say(line); continue; }
    if (c === 2) { for (const line of L.mariWhoAns) await dlg.say(line); continue; }
    break;
  }
  await dlg.say(pick(L.mariFarewell));
  dropped() || endTalk();
}
async function readDiary(k: string) {
  const L = t();
  if (busy) return;
  if (scene === 'shop') { toast(L.diaryHere); return; }
  if (realm() === 'border' || realm() === 'ghost' || !world || world.isDead) { toast(L.diaryNo); return; }
  const bag = state.bag ?? {};
  if (!(bag[k] > 0)) return;
  bag[k] -= 1;
  save(state);
  busy = true;
  dlg.open({ name: '', monologue: true });
  // 47차: 일기장은 여러 사람이 쓴 조각 — 펼칠 때마다 다른 장이 나온다 (글씨가 다르다). 그다음 우주새로
  await dlg.say(pick([...L.diaryFrag, ...L.diaryRead]));
  dlg.close();
  busy = false;
  if (world.zone.interior) dropInterior();
  enterShop(false);
}
let bagDrop: string | null = null; // 버리기를 묻고 있는 물건
let bagSort = false; // 61차 후속: 소비품 순서 바꾸는 중
/**
 * 61차 후속 장비창 — 사용자가 준 예시(equipment-window.svg)를 그대로 따른다: 짙은 청록 판 · 점무늬 · 동심원과 십자 눈금,
 * 남성은 강철빛 · 여성은 청동빛 칸 테두리(모서리 꺾쇠), 몸 위 제자리에 칸, 양옆에 부위 이름과 이끄는 선.
 * 좌표는 예시의 몸 기준(가운데 x=0, 머리 꼭대기 y≈-8 · 발 y≈512). 망토 · 목걸이 · 화살 칸은 같은 모양으로 더했다
 */
/** 사용자 예시 2(equipment-square-slots.svg): 모든 칸은 54×54 정사각형 — 왼쪽 위 모서리 자리 */
const EQ_RECT: Partial<Record<DollSel, [number, number, number, number]>> = {
  head: [-27, -10, 27, 44], ear: [38, 7, 92, 61], neck: [-92, 46, -38, 100], back: [40, 90, 94, 144],
  body: [-27, 102, 27, 156], offhand: [65, 165, 119, 219], hands: [-132, 218, -78, 272],
  weapon: [-140, 282, -86, 336], ring: [89, 242, 143, 296], legs: [-27, 228, 27, 282],
  shins: [-15, 382, 39, 436], feet: [-25, 464, 29, 518], ammo: [-140, 342, -86, 396],
};
/** 이름표 글자 자리(왼쪽 -1 · 오른쪽 1, 높이)와 이끄는 선 (예시 그대로, 망토 · 목걸이 · 화살은 같은 꼴로 더함) */
const EQ_LABEL: Partial<Record<DollSel, [number, number, string]>> = {
  head: [-1, 17, 'M-175 12 H-167 L-150 17 H-27'], neck: [-1, 73, 'M-175 68 H-167 L-150 73 H-92'], body: [-1, 125, 'M-175 120 H-167 L-150 129 H-27'],
  hands: [-1, 241, 'M-175 236 H-167 L-150 245 H-132'], weapon: [-1, 321, 'M-175 316 H-167 L-150 309 H-140'], ammo: [-1, 372, 'M-175 367 H-167 L-150 369 H-140'], feet: [-1, 500, 'M-175 495 H-167 L-150 491 H-25'],
  ear: [1, 38, 'M175 33 H167 L150 34 H92'], back: [1, 122, 'M175 117 H167 L150 117 H94'], offhand: [1, 184, 'M175 179 H167 L150 192 H119'],
  ring: [1, 269, 'M175 264 H167 L150 269 H143'], legs: [1, 326, 'M175 321 H148 L116 307 H79 L45 273 H27'], shins: [1, 414, 'M175 409 H167 L150 409 H39'],
};
const EQ_BOX = { wide: [-246, -28, 492, 556], compact: [-150, -16, 302, 540] } as const;
function figureSvg(sex: 'm' | 'f', compact: boolean, names: Record<string, string>) {
  const f = sex === 'f';
  const half = f
    ? 'M0 61 L13 59 Q12 76 19 80 Q26 83 40 85 Q53 86 59 102 Q72 116 76 139 Q81 153 84 169 Q92 177 98 199 L109 231 Q118 238 119 246 L126 266 Q127 271 124 271 L116 258 L120 275 Q120 279 117 277 L110 263 L112 278 Q111 281 108 277 L103 262 L104 273 Q103 277 101 272 L97 255 Q94 252 94 246 L90 236 Q80 219 72 199 L65 181 Q56 170 53 154 L46 133 Q43 153 36 169 Q29 183 34 198 Q46 215 50 236 Q54 259 51 282 Q50 303 43 328 L40 353 Q39 363 41 375 Q46 393 42 416 L34 464 Q32 476 35 484 L45 497 Q52 505 46 508 L22 509 Q16 508 16 501 L19 482 L17 461 Q12 428 13 407 L17 372 Q13 359 16 342 Q12 313 7 284 L0 261'
    : 'M0 61 L13 59 Q12 76 19 80 Q34 80 50 82 Q65 81 70 102 Q72 116 76 139 Q81 153 84 169 Q92 177 98 199 L109 231 Q118 238 119 246 L126 266 Q127 271 124 271 L116 258 L120 275 Q120 279 117 277 L110 263 L112 278 Q111 281 108 277 L103 262 L104 273 Q103 277 101 272 L97 255 Q94 252 94 246 L90 236 Q80 219 72 199 L65 181 Q56 170 53 154 L46 133 Q49 153 42 175 Q39 191 40 199 Q47 218 46 237 Q54 259 51 282 Q50 303 43 328 L40 353 Q39 363 41 375 Q46 393 42 416 L34 464 Q32 476 35 484 L45 497 Q52 505 46 508 L22 509 Q16 508 16 501 L19 482 L17 461 Q12 428 13 407 L17 372 Q13 359 16 342 Q12 313 7 284 L0 261';
  const muscle = 'M67 119 Q66 145 75 161 M87 188 Q90 204 100 226 M44 276 Q41 305 34 324 M27 365 Q36 370 36 382 M30 400 Q25 425 24 448';
  const side = (sc: number) => `<g transform="scale(${sc} 1)"><path d="${half} L0 61Z" fill="#293a38"/><path d="${half}" fill="none" stroke="#9caea0" stroke-width="1.55"/><path d="${muscle}" fill="none" stroke="#63766c" stroke-width="1"/></g>`;
  const hair = f ? '<path d="M-24 20 Q-30 -7 0 -8 Q28 -6 26 25 Q23 60 41 80 Q25 78 15 67 L12 79 Q2 65 -6 62 L-22 74 Q-17 60 -28 65 Q-21 48 -24 20Z" fill="#615346" stroke="#9b9785" stroke-width="1.2"/>' : '';
  const head = '<path d="M-23 22 Q-25 -5 0 -5 Q26 -4 24 24 L22 40 Q23 50 15 57 L5 66 Q0 69 -6 65 L-18 54 Q-23 49 -23 40Z" fill="#34433d" stroke="#bcc3ad" stroke-width="1.3"/><path d="M-13 48 L-6 50 M6 50 L13 48 M-3 60 Q0 61 4 59" fill="none" stroke="#9ba795" stroke-width="0.8"/>';
  const fc = f ? '#e0bd8a' : '#b3cfc0';
  const frame = (r: [number, number, number, number]) => {
    const [x0, y0] = r;
    return `<g transform="translate(${x0} ${y0})"><rect width="54" height="54" fill="#162223" stroke="${fc}" stroke-width="1.35"/><rect x="3" y="3" width="48" height="48" fill="#20302e" stroke="#506055" stroke-width="0.64"/><path d="M1 9V1H9 M45 53H53V45" fill="none" stroke="${fc}" stroke-width="2"/></g>`;
  };
  const slots = Object.keys(EQ_RECT) as DollSel[];
  const labels = compact ? '' : slots.map((sl) => {
    const [sd, ly, path] = EQ_LABEL[sl]!;
    return `<path d="${path}" fill="none" stroke="#687b6d" stroke-width="0.8"/><text x="${sd * 182}" y="${ly}" font-size="15" fill="#d4d9cc" text-anchor="${sd < 0 ? 'end' : 'start'}">${escHtml(names[sl] ?? '')}</text>`;
  }).join('') + `<path d="M24 45 H30 L38 38" fill="none" stroke="${fc}" stroke-width=".95"/>`;
  const ticks = compact ? '' : [-22, 44, 110, 176, 242, 308, 374, 440].map((y) => `<path d="M-218 ${y} h4 M218 ${y} h-4" stroke="#5b665d" stroke-width="0.8"/>`).join('');
  const [vx, vy, vw, vh] = compact ? EQ_BOX.compact : EQ_BOX.wide;
  return `<svg class="eq-body eq-${sex}" viewBox="${vx} ${vy} ${vw} ${vh}" preserveAspectRatio="xMidYMid meet" aria-hidden="true" font-family="'Noto Sans CJK KR','Malgun Gothic',sans-serif">
    <defs><radialGradient id="eqPanel"><stop stop-color="#20302f"/><stop offset=".78" stop-color="#141f20"/><stop offset="1" stop-color="#10191b"/></radialGradient>
    <pattern id="eqDots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".68" fill="#778c82" opacity=".32"/></pattern></defs>
    <rect x="${vx}" y="${vy}" width="${vw}" height="${vh}" fill="url(#eqPanel)"/><rect x="${vx}" y="${vy}" width="${vw}" height="${vh}" fill="url(#eqDots)"/>
    <g stroke-linejoin="round" stroke-linecap="round">
      <circle cx="0" cy="195" r="92" stroke="#536458" opacity=".22" fill="none"/><circle cx="0" cy="195" r="99" stroke="#536458" opacity=".22" fill="none"/><circle cx="0" cy="195" r="188" stroke="#536458" opacity=".22" fill="none"/>
      <path d="M0 -27 V522 M-177 195 H177" fill="none" stroke="#34443f" stroke-width="0.8"/>${ticks}
      ${side(1)}${side(-1)}${hair}${head}${labels}${slots.map((sl) => frame(EQ_RECT[sl]!)).join('')}
    </g></svg>`;
}
/** 61차 장비창: 빈 칸에 흐리게 보이는 부위 그림 */
function slotGlyph(sl: DollSel): string {
  const P: Record<string, string> = {
    weapon: '<path d="M6 26 22 10l2-6-6 2L2 22z" /><path d="M4 20l8 8M3 27l3 3" />',
    offhand: '<path d="M16 3 5 7v8c0 7 5 12 11 14 6-2 11-7 11-14V7z" />',
    head: '<path d="M6 19c0-7 4-13 10-13s10 6 10 13v4H6z" /><path d="M10 17h12" />',
    body: '<path d="M9 5l-5 4 3 6 2-1v13h14V14l2 1 3-6-5-4-4 3h-6z" />',
    hands: '<path d="M10 28V14l-2-6 3-1 2 6V5h3v8V4h3v9V6h3v10l2-4 3 1-4 10v5z" />',
    legs: '<path d="M9 4h14l1 24h-5l-3-15-3 15H8z" />',
    shins: '<path d="M11 4h10v16l3 7H8l3-7z" />',
    feet: '<path d="M10 5h7v14l9 4v5H6v-5l4-4z" />',
    back: '<path d="M10 4h12l5 24-11-4-11 4z" />',
    ammo: '<path d="M6 26 24 8M9 29 27 11M3 23 21 5" /><path d="M21 5h5v5M24 8h5v5" />',
    ring: '<circle cx="16" cy="19" r="8" /><path d="M13 6l3-3 3 3-3 3z" />',
    ring2: '<circle cx="16" cy="19" r="8" /><path d="M13 6l3-3 3 3-3 3z" />',
    top: '<path d="M10 5l-6 4 3 6 3-1v13h12V14l3 1 3-6-6-4c-1 2-3 3-6 3s-5-1-6-3z" />',
    neck: '<path d="M6 5c0 10 4 16 10 16S26 15 26 5" /><circle cx="16" cy="25" r="3.5" />',
    ear: '<path d="M16 4v6" /><circle cx="16" cy="16" r="5" /><path d="M16 21v7" />',
  };
  return `<svg class="glyph" viewBox="0 0 32 32" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">${P[sl] ?? ''}</g></svg>`;
}
/** 75차: 소지품을 네모 칸으로 (리니지 M 참고) — 한 번 누르면 고르고 정보는 창 아래에, 두 번 누르면 소비품은 쓰고 장비는 낀다(낀 칸이면 뺀다).
 *  고른 뒤 🗑을 누르면 버리기 (하나 · 모두 · 그만). 장비 탭은 위에 '착용 중' 칸, 아래에 여분 장비. 마네킹은 없앴다
 *  76차: 고른 칸을 다시 누르면 고르기 해제 · 착용 중은 낀 것만(빈 부위는 숨김) 여분 칸과 같은 크기 · 꾹 눌러 끌면 자리 바꾸기(착용 중 칸끼리도),
 *  여분 → 착용 중으로 끌면 끼우고 착용 중 → 여분으로 끌면 뺀다 */
let bagSel: string | null = null;
let bagAsk = false;
/** 99차 가방의 돋보기: 들고 물건을 누르면 그 물건의 힌트 (숨은 효과는 숫자 대신 짐작만) · 본 물건 */
let bagLens = false, bagInsp: string | null = null;
/** 127차 앵무새 먹이 주기: 가방을 열면 줄 수 있는 것만 반짝이고 나머지는 흐려진다 — 반짝이는 것을 누르면 준다 */
let bagFeed: { ok: (it: ItemDef) => boolean; hint: string; no: string; done: (k: string | null) => void } | null = null;
/** 앵무새가 받아먹는 것: 현실은 우주새가 도시마다 파는 먹이 셋만 · 지옥은 지옥 음식이면 무엇이든 (천국에는 앵무새가 없다) */
function parrotFeedOk(): (it: ItemDef | null | undefined) => boolean {
  if (inHell()) return (it) => !!it && isFood(it) && worldOk(it);
  return (it) => !!it && (PARROT_FEEDS as readonly string[]).includes(it.key) && worldOk(it);
}
/** 가방을 먹이 고르기로 연다. 고른 물건 키 · 가방을 닫으면 null */
function pickFeedFromBag(ok: (it: ItemDef) => boolean, hint: string, no: string): Promise<string | null> {
  return new Promise((resolve) => {
    let settled = false, iv = 0;
    const finish = (k: string | null) => {
      if (settled) return;
      settled = true; bagFeed = null; clearInterval(iv);
      document.querySelector('.bag-panel')?.remove();
      resolve(k);
    };
    bagFeed = { ok, hint, no, done: finish };
    document.querySelector('.set-panel')?.remove(); document.querySelector('.fn-panel')?.remove();
    bagTab = 'use'; bagSort = false; bagSel = null; bagAsk = false; bagLens = false; bagInsp = null;
    renderBag();
    iv = window.setInterval(() => { if (!document.querySelector('.bag-panel')) finish(null); }, 250);
  });
}
let bagTap = { id: '', t: 0 };
let bagEatClick = 0; // 끌어 옮긴 직후의 click 은 '누름'으로 치지 않는다
const WORN_ORDER: DollSel[] = ['weapon', 'offhand', 'ammo', 'head', 'top', 'body', 'back', 'hands', 'legs', 'shins', 'feet', 'neck', 'ear', 'ring', 'ring2'];
type BagCell = { id: string; k: string; it: ItemDef; n: number; ammo?: boolean; slot?: DollSel };
/** 76차: 몸에 걸친 것이 바뀌면 — 옷(상의 · 하의)은 몸 색까지 */
function wearRefresh() { world?.setGear(gear()); world?.setLook(bodyLook()); if (scene === 'shop') shop.setLook(bodyLook(), gear()); net.nudge(); }
/** 76차: 장비 하나를 끼운다 (반지는 빈 반지 칸부터 · 둘 다 차 있으면 첫째 칸을 바꾼다) — 끼운 칸, 못 끼우면 null */
function equipItem(k: string): Slot | null {
  const L = t(), sl0 = slotOf(k);
  if (!sl0) return null;
  const eq = (state.equip ??= {});
  const sl: Slot = sl0 === 'ring' ? (!eq.ring ? 'ring' : !eq.ring2 ? 'ring2' : 'ring') : sl0;
  if (sl === 'offhand' && noShieldWith(eq.weapon)) { toast(L.shieldNo); return null; }
  if (sl === 'weapon' && eq.offhand && noShieldWith(k)) { delete eq.offhand; toast(L.shieldOff); }
  eq[sl] = k;
  wearRefresh();
  return sl;
}
/** 소비 탭의 물건 하나를 쓴다 (예전 목록 줄을 누를 때와 같다) */
/** 147차: 소지품에서 하나 덜기 (구름맛 빵 · 눈물 젖은 빵) */
function takeBread(k: string) { const bag = state.bag ?? {}; if (!(bag[k] > 0)) return; bag[k] -= 1; if (bag[k] <= 0 && bagSel === 'i:' + k) bagSel = null; }
/** 147차: 신앙 덤이 붙거나 떨어지면 싸움 수치를 다시 */
let tearWas = false;
function refreshStats() { tearWas = tearOn(); world?.setStats(effStats(), soulRank(), bornHp()); if (document.querySelector('.soul-panel') && !document.querySelector('.set-panel.soul-panel')) renderSoul(); }
setInterval(() => { if (tearWas && !tearOn()) { refreshStats(); toast(t().tearOff); } }, 20_000);
/**
 * 147차 눈물 젖은 빵: 흑백 세계의 교회 안 — 빈 신도석에 혼자 앉아 우걱우걱 조용히 빵을 먹는다 (10초 남짓 · 누르면 일찍 끝)
 * 그림은 캔버스로 그린다: 높은 창 셋에서 내리는 빛줄기 · 줄지은 신도석 · 먼지 · 가운데 등을 구부린 사람 하나 (어깨가 씹을 때마다 들썩인다)
 */
function tearScene(): Promise<void> {
  return new Promise((done) => {
    const L = t();
    const el = document.createElement('div');
    el.className = 'tear-scene';
    el.innerHTML = '<canvas></canvas><p class="ts-line"></p>';
    document.body.appendChild(el);
    const cv = el.querySelector('canvas') as HTMLCanvasElement, g = cv.getContext('2d')!, line = el.querySelector('.ts-line') as HTMLElement;
    const fit = () => { const k = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(innerWidth * k); cv.height = Math.round(innerHeight * k); };
    fit();
    const motes = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), v: 0.004 + Math.random() * 0.01, s: 0.6 + Math.random() * 1.6 }));
    const crumbs: { x: number; y: number; vy: number }[] = [];
    let t0 = performance.now(), raf = 0, over = false;
    const draw = (now: number) => {
      const W = cv.width, H = cv.height, s = Math.min(W / 1280, H / 800), tt = (now - t0) / 1000;
      g.fillStyle = '#0c0c0c'; g.fillRect(0, 0, W, H);
      const vx = W / 2, vy = H * 0.34; // 소실점 (제단 쪽)
      // 벽 · 천장 아치
      g.fillStyle = '#161616'; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(vx + 210 * s, vy - 120 * s); g.lineTo(vx - 210 * s, vy - 120 * s); g.closePath(); g.fill();
      g.fillStyle = '#1d1d1d'; g.fillRect(vx - 210 * s, vy - 120 * s, 420 * s, 260 * s);
      g.fillStyle = '#121212'; g.beginPath(); g.moveTo(0, 0); g.lineTo(vx - 210 * s, vy - 120 * s); g.lineTo(vx - 210 * s, vy + 140 * s); g.lineTo(0, H); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(W, 0); g.lineTo(vx + 210 * s, vy - 120 * s); g.lineTo(vx + 210 * s, vy + 140 * s); g.lineTo(W, H); g.closePath(); g.fill();
      // 높은 창 셋 (뒷벽) · 빛줄기
      for (const dx of [-120, 0, 120]) {
        const wx = vx + dx * s, wy = vy - 92 * s;
        g.fillStyle = '#9a9a9a'; g.beginPath(); g.moveTo(wx - 22 * s, wy + 90 * s); g.lineTo(wx - 22 * s, wy + 14 * s); g.arc(wx, wy + 14 * s, 22 * s, Math.PI, 0); g.lineTo(wx + 22 * s, wy + 90 * s); g.closePath(); g.fill();
        g.strokeStyle = '#3a3a3a'; g.lineWidth = 3 * s; g.beginPath(); g.moveTo(wx, wy - 8 * s); g.lineTo(wx, wy + 90 * s); g.moveTo(wx - 22 * s, wy + 44 * s); g.lineTo(wx + 22 * s, wy + 44 * s); g.stroke();
        const gr = g.createLinearGradient(wx, wy, wx + dx * 1.4 * s, H); gr.addColorStop(0, 'rgba(220,220,220,0.16)'); gr.addColorStop(1, 'rgba(220,220,220,0)');
        g.fillStyle = gr; g.beginPath(); g.moveTo(wx - 22 * s, wy + 60 * s); g.lineTo(wx + 22 * s, wy + 60 * s); g.lineTo(wx + dx * 2.2 * s + 160 * s, H); g.lineTo(wx + dx * 2.2 * s - 160 * s, H); g.closePath(); g.fill();
      }
      // 제단 · 십자 없는 빈 받침
      g.fillStyle = '#262626'; g.fillRect(vx - 70 * s, vy + 70 * s, 140 * s, 40 * s); g.fillStyle = '#2e2e2e'; g.fillRect(vx - 80 * s, vy + 64 * s, 160 * s, 8 * s);
      // 바닥
      g.fillStyle = '#181818'; g.beginPath(); g.moveTo(0, H); g.lineTo(vx - 210 * s, vy + 140 * s); g.lineTo(vx + 210 * s, vy + 140 * s); g.lineTo(W, H); g.closePath(); g.fill();
      // 신도석 줄 (원근 · 뒤에서 앞으로)
      for (let r = 0; r < 9; r++) {
        const k = r / 8, y = vy + 150 * s + (H - vy - 150 * s) * Math.pow(k, 1.6), half = (220 + 700 * Math.pow(k, 1.4)) * s, hh = (10 + 46 * k) * s, gap = (16 + 70 * k) * s;
        for (const side of [-1, 1]) {
          const x0 = vx + side * gap, x1 = vx + side * half;
          g.fillStyle = r % 2 ? '#2a2a2a' : '#262626'; g.fillRect(Math.min(x0, x1), y - hh, Math.abs(x1 - x0), hh);
          g.fillStyle = '#353535'; g.fillRect(Math.min(x0, x1), y - hh, Math.abs(x1 - x0), Math.max(1, 3 * s * (0.4 + k)));
        }
        if (r === 6) { // 혼자 앉은 사람 (오른쪽 줄 가운데쯤 · 등을 보이고 고개를 숙였다)
          const px = vx + (gap + (half - gap) * 0.38), chew = Math.max(0, Math.sin(tt * 7.5)) * (tt % 2.6 < 1.7 ? 1 : 0), py = y - hh - chew * 2 * s;
          g.fillStyle = '#0a0a0a';
          g.beginPath(); g.ellipse(px, py - 34 * s, 30 * s, 40 * s, 0, Math.PI, 0); g.lineTo(px + 30 * s, py); g.lineTo(px - 30 * s, py); g.closePath(); g.fill(); // 구부린 등
          g.beginPath(); g.arc(px - 4 * s, py - 78 * s + chew * 1.5 * s, 15 * s, 0, Math.PI * 2); g.fill(); // 숙인 머리
          if (chew > 0.95 && crumbs.length < 30) crumbs.push({ x: px - 18 * s + Math.random() * 10 * s, y: py - 62 * s, vy: 0 });
        }
      }
      for (const c of crumbs) { c.vy += 0.25 * s; c.y += c.vy; g.fillStyle = '#8a8a8a'; g.fillRect(c.x, c.y, 2 * s, 2 * s); }
      for (let n = crumbs.length - 1; n >= 0; n--) if (crumbs[n].y > H) crumbs.splice(n, 1);
      for (const m of motes) { m.y -= m.v * 0.08; m.x += Math.sin(tt + m.y * 9) * 0.0004; if (m.y < 0) m.y = 1; g.fillStyle = 'rgba(230,230,230,0.35)'; g.fillRect(m.x * W, m.y * H, m.s * s * 1.6, m.s * s * 1.6); }
      // 필름 낟알 · 가장자리 어둠
      const vg = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.7); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.75)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
      if (!over) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    requestAnimationFrame(() => el.classList.add('show'));
    const lines = L.tearLines;
    let k = 0;
    const next = () => { if (over) return; if (k >= lines.length) { end(); return; } line.classList.remove('on'); setTimeout(() => { line.textContent = lines[k++]; line.classList.add('on'); }, 260); lt = window.setTimeout(next, 2300); };
    let lt = window.setTimeout(next, 900);
    const end = () => { if (over) return; over = true; clearTimeout(lt); el.classList.remove('show'); setTimeout(() => { cancelAnimationFrame(raf); el.remove(); done(); }, 900); };
    el.addEventListener('pointerdown', () => { if (performance.now() - t0 > 2500) end(); });
    addEventListener('resize', fit, { once: true });
  });
}
function useFromBag(k: string, el: HTMLElement) {
  const L = t(), it = itemByKey(k), slot = slotOf(k);
  const on = !!slot && Object.values(state.equip ?? {}).includes(k);
  const redraw = () => { renderBag(); renderHud(); renderQuick(); };
  if (it.use === 'diary') { el.remove(); void readDiary(k); return; }
  if (it.use === 'marionette') { useMarionette(k); redraw(); return; }
  if (it.use === 'tame') { el.remove(); void useTameScroll(); return; }
  if (!on && !worldOk(it)) { toast(L.otherWorldItem); return; }
  if (k === 'tembra' || k === 'tshard' || k === 'tpowder') { toast(L.ethToSmith); return; } // 88차: 재료는 대장장이에게 (정제)
  if (it.use === 'ethyla') { el.remove(); openEthylaUse(); return; } // 88차: 순수한 가루는 여기서 뿌린다
  if (it.use === 'cloud') { // 147차 구름맛 빵: 2층 구르마 곁에서만 · 10초 낮잠 (그 10초만 여울이 열린다 — 깨면 더부룩이 한 겹)
    if (!world || !inHell() || hellState().floor !== 2) { toast(L.cloudNoGurma); return; }
    const r0 = world.cloudFeed();
    if (r0 === 'none') { toast(L.cloudNoGurma); return; }
    if (r0 === 'asleep') { toast(L.cloudAsleep); return; }
    takeBread(k); hellState().gurmaNap = Date.now() + 10_000; save(state); toast(L.cloudFed, 'good'); redraw(); return;
  }
  if (it.use === 'tear') { // 147차 눈물 젖은 빵: 하루 한 번 — 흑백 교회 안에서 조용히 먹는다 · 3시간 동안 신앙 +1
    const today = Math.floor(Date.now() / 864e5);
    if (state.tearDay === today) { toast(L.tearToday); return; }
    takeBread(k); state.tearDay = today; state.tearUntil = Date.now() + 3 * 3600e3; save(state); redraw();
    void tearScene().then(() => { refreshStats(); toast(L.tearDone, 'good'); });
    return;
  }
  if (it.use === 'birdfeed') { // 127차 앵무새 먹이: 사람이 먹으면 머리 위로 하트만 뜬다 (배 · 체력 · 피로는 그대로)
    const bag = state.bag ?? {};
    if (!(bag[k] > 0)) return;
    bag[k] -= 1;
    if (bag[k] <= 0 && bagSel === 'i:' + k) bagSel = null;
    if (scene === 'shop') shop.hearts(); else world?.heartsUp();
    save(state); redraw(); return;
  }
  if (it.heal) { if (useItem(k) === 'wait') { toast(L.useWait); return; } }
  else if (slot) {
    if (on) { for (const sl of Object.keys(state.equip ?? {}) as Slot[]) if (state.equip![sl] === k) delete state.equip![sl]; wearRefresh(); }
    else if (!equipItem(k)) return;
  } else return;
  save(state);
  redraw();
}
// ───────────────────────── 78차 장비 활용 ─────────────────────────
// 특수 기능이 있는 장비를 끼면 HUD 소지품 오른쪽에 '장비 활용'. 누르면 기능 목록 (순서 바꾸기 · 즐겨찾기).
// 즐겨찾기한 기능은 화면 오른쪽 아래, 소비품 빠른 칸 위에 단추로 (없으면 단추도 없다). 지금 기능: 등 칸 덮고 쉬기 — 앞으로 늘어난다
type GearFn = { id: string; it: ItemDef; label: string; on: boolean; run: () => void };
function gearFns(): GearFn[] {
  const L = t(), out: GearFn[] = [];
  const bk = state.equip?.back, bi = bk ? itemByKey(bk) : null;
  if (bk && bi && worldOk(bi) && !broken(bk)) out.push({ id: 'camp', it: bi, label: campLabel(bi.name[lang()]), on: !!world?.camping, run: () => campToggle(bk, document.querySelector('.bag-panel') ?? document.createElement('i')) });
  const ord = state.gearFnOrder ?? [];
  const at = (f: GearFn, k: number) => { const i = ord.indexOf(f.id); return i < 0 ? 1e6 + k : i; };
  return out.map((f, k) => [f, at(f, k)] as const).sort((a, b) => a[1] - b[1]).map((x) => x[0]);
}
function toggleFnMenu() {
  const old = document.querySelector('.fn-panel');
  if (old) { old.remove(); return; }
  closeMenus(); document.querySelector('.bag-panel')?.remove(); document.querySelector('.set-panel')?.remove();
  renderFnMenu();
}
function renderFnMenu() {
  const L = t(), fns = gearFns();
  document.querySelector('.fn-panel')?.remove();
  if (!fns.length) return;
  const el = document.createElement('div'); el.className = 'fn-panel shop-menu';
  const head = document.createElement('div'); head.className = 'menu-head';
  const ttl = document.createElement('b'); ttl.textContent = L.fnMenu;
  const x = document.createElement('button'); x.className = 'menu-close'; x.textContent = '✕'; x.onclick = () => el.remove();
  head.append(ttl, x);
  const list = document.createElement('div'); list.className = 'fn-list';
  const fav = new Set(state.gearFnFav ?? []);
  const move = (id: string, d: number) => { const ids = gearFns().map((f) => f.id); const i = ids.indexOf(id), j = i + d; if (i < 0 || j < 0 || j >= ids.length) return; [ids[i], ids[j]] = [ids[j], ids[i]]; state.gearFnOrder = ids; save(state); renderFnMenu(); renderFnQuick(); };
  fns.forEach((f, k) => {
    const row = document.createElement('div'); row.className = 'fn-row' + (f.on ? ' on' : '');
    const go = document.createElement('button'); go.className = 'fn-go';
    const ic = iconFor(f.it); ic.className = 'icon';
    const lb = document.createElement('span'); lb.textContent = f.label;
    go.append(ic, lb); go.onclick = () => { f.run(); el.remove(); renderHud(); };
    const st = document.createElement('button'); st.className = 'fn-fav' + (fav.has(f.id) ? ' on' : ''); st.title = L.fnFav; st.textContent = fav.has(f.id) ? '★' : '☆';
    st.onclick = () => { const s2 = new Set(state.gearFnFav ?? []); if (s2.has(f.id)) s2.delete(f.id); else s2.add(f.id); state.gearFnFav = [...s2]; save(state); renderFnMenu(); renderFnQuick(); };
    row.append(go, st);
    if (fns.length > 1) { const up = document.createElement('button'); up.className = 'fn-mv'; up.textContent = '▲'; up.disabled = k === 0; up.onclick = () => move(f.id, -1); const dn = document.createElement('button'); dn.className = 'fn-mv'; dn.textContent = '▼'; dn.disabled = k === fns.length - 1; dn.onclick = () => move(f.id, 1); row.append(up, dn); }
    list.appendChild(row);
  });
  const hint = document.createElement('p'); hint.className = 'fn-hint'; hint.textContent = fns.length > 1 ? L.fnHintMany : L.fnHint;
  el.append(head, list, hint);
  document.body.appendChild(el);
  bagPlace(el, 0);
  el.style.height = 'auto';
}
/** 즐겨찾기한 장비 기능: 소비품 빠른 칸 위에 단추로 (즐겨찾기가 없으면 아무것도 없다) */
const fnQuick = document.createElement('div');
fnQuick.className = 'fn-quick';
fnQuick.hidden = true;
document.body.appendChild(fnQuick);
function renderFnQuick() {
  const fav = new Set(state.gearFnFav ?? []);
  const fns = scene === 'world' ? gearFns().filter((f) => fav.has(f.id)) : [];
  fnQuick.hidden = !fns.length;
  fnQuick.innerHTML = '';
  for (const f of fns) {
    const b = document.createElement('button'); b.className = 'fn-q' + (f.on ? ' on' : ''); b.title = f.label;
    const ic = iconFor(f.it); ic.className = 'icon'; b.appendChild(ic);
    const tag = document.createElement('small'); tag.textContent = f.on ? '◼' : '🧺'; b.appendChild(tag);
    b.onclick = () => { if (busy || dlg.isOpen) return; f.run(); renderHud(); };
    fnQuick.appendChild(b);
  }
  placeFnQuick();
}
function placeFnQuick() { /* 자리는 CSS — 소비품 빠른 칸 바로 위 (예전 화살 표시 자리) */ }
/** 52차: 등 칸(망토 · 외투 · 판초 · 담요)을 들판에 깔고 앉아 쉬기 / 일어나기 (76차: 장비 탭에서도) */
/** 116차: 현실은 덮고 누워 자는 노숙 · 지옥은 머리까지 뒤집어쓰고 앉아 쉬기 */
function campLabel(name: string) { const L = t(), real = realm() === 'real'; return world?.camping ? (real ? L.campUpReal : L.campUp) : (real ? L.campBtnReal : L.campBtn).replace('{item}', name); }
function campToggle(bk: string, el: HTMLElement) {
  const L = t(), bi = itemByKey(bk);
  if (!world || scene !== 'world') { toast(scene === 'shop' && realm() === 'real' ? L.campShopNo : L.campHere); return; } // 116차: 우주새 안은 볏짚에서
  if (world.camping) { world.campStop(); el.remove(); return; }
  const r = world.campStart(campColor(bk), bk === 'newscape');
  if (r === 'ok') { el.remove(); toast(withItem(realm() === 'real' ? L.campOnReal : L.campOn, bi.name[lang()]), 'good'); }
  else toast(r === 'fight' ? L.campFight : L.campHere);
}
function bagGrid(el: HTMLElement, info: HTMLElement) {
  const L = t(), bag = state.bag ?? {}, equip = state.equip ?? {}, gearTab = bagTab === 'gear';
  const worn = (k: string) => Object.values(state.equip ?? {}).filter((x) => x === k).length;
  const redraw = () => { renderBag(); renderHud(); renderQuick(); renderAmmo(); };
  const cells = new Map<string, BagCell>();
  const am = pouch();
  const loadable = am.some((x) => x.it.note === 'arrows' || x.it.note === 'ammo' || x.it.note === 'rifleammo');
  /** 정해 둔 순서대로 (없는 것은 원래 순서로 뒤에) */
  const byOrder = <T,>(xs: T[], id: (x: T) => string, ord: string[] | undefined) => { const o = ord ?? []; const at = (x: T, k: number) => { const i = o.indexOf(id(x)); return i < 0 ? 1e6 + k : i; }; return xs.map((x, k) => [x, at(x, k)] as const).sort((a, b) => a[1] - b[1]).map((p) => p[0]); };
  // ── 위 줄: 무게 · 🗑 ──
  const bar = document.createElement('div'); bar.className = 'bg-bar';
  { const e = loadEffect(); const wt = document.createElement('span'); wt.className = 'bg-wt' + (e.crawl ? ' crawl' : e.r > 1 ? ' over' : ''); wt.textContent = L.bagWeight.replace('{n}', String(loadNow())).replace('{m}', String(loadCap())) + (e.crawl ? ` · ${L.loadCrawlShort}` : e.r > 1 ? ` · ${L.loadHeavyShort}` : ''); bar.appendChild(wt); }
  let keys = Object.keys(bag).filter((k) => bag[k] > 0 && itemByKey(k) && isGearItem(itemByKey(k)) === gearTab && (!gearTab || bag[k] - worn(k) > 0));
  if (!gearTab) keys = byOrder(keys, (k) => k, state.useOrder);
  const trash = document.createElement('button'); trash.className = 'bg-trash' + (bagAsk ? ' on' : ''); trash.title = L.dropItem; trash.textContent = '🗑';
  // 99차: 돋보기 — 들고 물건을 누르면 살펴본다 (한 번 보면 내려놓는다). 거리의 살펴보기 단추로 들어도 같다
  const lensOn = () => bagLens || !!world?.inspecting;
  const lens = document.createElement('button'); lens.className = 'bg-lens' + (lensOn() ? ' on' : ''); lens.title = L.inspectBtn; lens.setAttribute('aria-label', L.inspectBtn);
  lens.innerHTML = '<svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true"><circle cx="8.2" cy="8.2" r="5.2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12.2 12.2 17.4 17.4" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
  lens.onclick = () => { const on = !lensOn(); bagLens = on; if (!on && world?.inspecting) inspectToggle(false); lens.classList.toggle('on', on); el.classList.toggle('lens-on', on); bagAsk = false; trash.classList.remove('on'); if (on) { bagSel = null; bagInsp = null; mark(); } paint(); };
  el.classList.toggle('lens-on', lensOn());
  el.classList.toggle('feed-on', !!bagFeed); // 127차
  bar.append(lens, trash);
  const body = document.createElement('div'); body.className = 'bg-body';
  if (!info.hidden) body.appendChild(info); // 캠프 · 켈베로스 단추
  const foot = document.createElement('div'); foot.className = 'bg-info';
  const sec = (title: string) => { const h = document.createElement('div'); h.className = 'bg-sec'; h.textContent = title; body.appendChild(h); };
  const actLabel = (c: BagCell): string => {
    if (c.slot) return c.slot === 'ammo' ? (loadable ? (state.unloaded ? L.reload : L.unload) : '') : L.unequip;
    if (gearTab) return c.it.clothes ? L.wearIt : L.equip;
    const it = c.it, slot = slotOf(c.k), on = !!slot && Object.values(state.equip ?? {}).includes(c.k);
    return it.use === 'birdfeed' ? L.eat : it.use === 'ethyla' ? L.ethSprinkle : it.use === 'marionette' ? L.pullString : it.use === 'tame' ? L.tameUse : it.use ? L.readBook : it.heal ? (it.key === 'bandage' || it.key === 'hbandage' ? L.use : L.eat) : slot ? (on ? L.unequip : L.equip) : '';
  };
  /** 두 번 눌렀을 때 */
  const act = (c: BagCell) => {
    if (c.slot === 'ammo') { if (!loadable) return; state.unloaded = !state.unloaded; wearRefresh(); save(state); redraw(); toast(state.unloaded ? L.unloadedToast : L.reloadedToast); return; }
    if (c.slot) { delete state.equip![c.slot]; bagSel = null; wearRefresh(); save(state); redraw(); return; }
    if (!gearTab) { useFromBag(c.k, el); return; }
    const it = c.it;
    if (!worldOk(it)) { toast(L.otherWorldItem); return; }
    if (c.ammo) {
      const w = state.equip?.weapon ? itemByKey(state.equip.weapon) : null;
      const fits = it.note === 'arrows' ? w?.note === 'needsArrows' : it.note === 'rifleammo' ? w?.note === 'needsRifle' : w?.note === 'needsAmmo';
      if (!fits) { toast(it.note === 'arrows' ? L.ammoNeedBow : L.ammoNeedGun); return; }
      if (it.note === 'arrows' && state.arrowKey !== c.k) addArrows(c.k, 0, true);
      state.unloaded = false; bagSel = 'w:ammo'; wearRefresh(); save(state); redraw(); return;
    }
    const sl = equipItem(c.k);
    if (!sl) return;
    bagSel = 'w:' + sl;
    save(state); redraw();
  };
  const mark = () => { for (const x of el.querySelectorAll('.bg-tile.sel')) x.classList.remove('sel'); if (bagSel) el.querySelector(`.bg-tile[data-id="${CSS.escape(bagSel)}"]`)?.classList.add('sel'); };
  const select = (c: BagCell) => {
    if (bagFeed) { if (bagFeed.ok(c.it) && !c.slot && !c.ammo) bagFeed.done(c.k); else toast(bagFeed.no); return; } // 127차 앵무새 먹이 고르기
    if (lensOn()) { // 99차: 돋보기로 누르면 고르지 않고 살펴본다 — 한 번 보면 내려놓는다
      bagLens = false; if (world?.inspecting) inspectToggle(false);
      lens.classList.remove('on'); el.classList.remove('lens-on');
      bagInsp = c.id; bagSel = null; bagAsk = false; bagTap = { id: '', t: 0 }; mark(); paint(); return;
    }
    bagInsp = null;
    const now = performance.now();
    if (bagTap.id === c.id && now - bagTap.t < 420) { bagTap = { id: '', t: 0 }; bagAsk = false; bagSel = c.id; act(c); return; }
    bagTap = { id: c.id, t: now };
    bagAsk = false; trash.classList.remove('on');
    bagSel = bagSel === c.id ? null : c.id; // 76차: 고른 칸을 다시 누르면 해제
    mark(); paint();
  };
  // ── 76차: 꾹 눌러 끌어 자리 바꾸기 ──
  type Drag = { c: BagCell; src: HTMLElement; x0: number; y0: number; pid: number; on: boolean; timer: number; ghost: HTMLElement | null; over: HTMLElement | null; dx: number; dy: number };
  let drag: Drag | null = null;
  const gridOf = (e: Element | null) => (e?.closest('.bg-grid') as HTMLElement | null);
  const lift = () => {
    if (!drag) return;
    const d = drag; d.on = true;
    const r = d.src.getBoundingClientRect();
    const gh = document.createElement('div'); gh.className = 'bg-ghost ' + worldTone(d.c.it);
    const cv = d.src.querySelector('canvas'); if (cv) { const c2 = document.createElement('canvas'); c2.width = cv.width; c2.height = cv.height; c2.getContext('2d')!.drawImage(cv, 0, 0); c2.className = 'icon'; gh.appendChild(c2); }
    gh.style.width = `${r.width}px`; gh.style.height = `${r.height}px`;
    d.dx = d.x0 - r.left; d.dy = d.y0 - r.top;
    gh.style.transform = `translate(${r.left}px, ${r.top}px) scale(1.12)`;
    document.body.appendChild(gh); d.ghost = gh;
    d.src.classList.add('lifted'); el.classList.add('dragging');
    try { navigator.vibrate?.(12); } catch { /* 진동 없음 */ }
  };
  const endDrag = () => {
    if (!drag) return;
    clearTimeout(drag.timer); drag.ghost?.remove(); drag.src.classList.remove('lifted'); drag.over?.classList.remove('drop-at'); el.classList.remove('dragging');
    drag = null;
    window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); window.removeEventListener('pointercancel', onCancel);
  };
  const onMove = (e: PointerEvent) => {
    const d = drag; if (!d || e.pointerId !== d.pid) return;
    if (!d.on) { if (Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 7) { if (e.pointerType === 'mouse') lift(); else { endDrag(); return; } } else return; } // 손가락은 꾹 누르기 전에 움직이면 스크롤
    e.preventDefault();
    d.ghost && (d.ghost.style.transform = `translate(${e.clientX - d.dx}px, ${e.clientY - d.dy}px) scale(1.12)`);
    const hit = (document.elementFromPoint(e.clientX, e.clientY) as Element | null)?.closest('.bg-tile, .bg-grid') as HTMLElement | null;
    const tgt = hit && el.contains(hit) && hit !== d.src ? hit : null;
    if (tgt !== d.over) { d.over?.classList.remove('drop-at'); d.over = tgt; tgt?.classList.add('drop-at'); }
    // 끄는 동안 창 위 · 아래 가장자리에 닿으면 저절로 스크롤
    const br = body.getBoundingClientRect();
    if (e.clientY < br.top + 24) body.scrollTop -= 8; else if (e.clientY > br.bottom - 24) body.scrollTop += 8;
  };
  const onUp = (e: PointerEvent) => {
    const d = drag; if (!d || e.pointerId !== d.pid) return;
    if (!d.on) { endDrag(); return; }
    bagEatClick = performance.now() + 400;
    const over = d.over, c = d.c, from = gridOf(d.src), to = over ? (over.classList.contains('bg-grid') ? over : gridOf(over)) : null;
    endDrag();
    if (!over || !from || !to) return;
    if (from !== to) { // 여분 ↔ 착용 중: 끼우기 · 빼기
      if (to.classList.contains('worn') ? !c.slot && !c.ammo : !!c.slot && c.slot !== 'ammo') { bagTap = { id: '', t: 0 }; act(c); }
      return;
    }
    const ids = [...from.querySelectorAll<HTMLElement>('.bg-tile[data-id]')].map((x) => x.dataset.id!);
    const si = ids.indexOf(c.id); if (si < 0) return;
    ids.splice(si, 1);
    const ti = over.dataset.id ? ids.indexOf(over.dataset.id) : -1;
    if (ti < 0) ids.push(c.id); else ids.splice(si <= ti ? ti + 1 : ti, 0, c.id);
    if (from.classList.contains('worn')) state.wornOrder = ids.map((x) => x.slice(2));
    else if (gearTab) state.gearOrder = ids;
    else state.useOrder = ids.map((x) => x.slice(2));
    save(state); redraw(); renderQuick();
  };
  const onCancel = (e: PointerEvent) => { if (drag && e.pointerId === drag.pid) endDrag(); };
  // 손가락으로 끄는 중에는 창이 같이 스크롤되지 않게
  el.addEventListener('touchmove', (e) => { if (drag?.on && e.cancelable) e.preventDefault(); }, { passive: false });
  const tile = (c: BagCell) => {
    cells.set(c.id, c);
    const b = document.createElement('button');
    b.className = 'bg-tile ' + worldTone(c.it) + (bagFeed ? (bagFeed.ok(c.it) ? ' feedable' : ' feed-dim') : '') + (bagSel === c.id ? ' sel' : '') + (!worldOk(c.it) ? ' foreign' : '') + (c.slot === 'ammo' && am.some((x) => x.need && x.n <= 0) ? ' dry' : '') + (c.slot === 'ammo' && state.unloaded && loadable ? ' unloaded' : '');
    b.dataset.id = c.id;
    b.title = c.it.name[lang()];
    const ic = iconFor(c.it); ic.className = 'icon'; b.appendChild(ic);
    if ((c.it.enh ?? 0) > 0) { const e = document.createElement('i'); e.className = 'enh'; e.textContent = `+${c.it.enh}`; b.appendChild(e); }
    if (c.n > 1 || c.it.unit) { const n = document.createElement('i'); n.className = 'cnt'; n.textContent = c.it.unit === 'g' ? `${c.n > 9999 ? `${Math.floor(c.n / 1000)}k` : c.n}g` : c.n > 9999 ? `${Math.floor(c.n / 1000)}k` : String(c.n); b.appendChild(n); } // 88차: 그램으로 세는 가루
    if (!gearTab && state.quick === c.k) { const q = document.createElement('i'); q.className = 'qk'; q.textContent = '★'; b.appendChild(q); }
    if (c.slot && c.slot !== 'ammo' && !(c.it.clothes && !c.it.def)) { const dm = duraMax(c.it), dn = duraOf(c.it.key); const bar2 = document.createElement('i'); bar2.className = 'dura' + (dn <= 0 ? ' broken' : dn <= dm * 0.2 ? ' low' : ''); bar2.style.setProperty('--d', `${Math.max(0, Math.round((dn / Math.max(1, dm)) * 100))}%`); b.appendChild(bar2); }
    b.onclick = () => { if (performance.now() < bagEatClick) return; select(c); };
    b.oncontextmenu = (e) => e.preventDefault();
    b.addEventListener('pointerdown', (e) => {
      if (e.button > 0 || drag) return;
      drag = { c, src: b, x0: e.clientX, y0: e.clientY, pid: e.pointerId, on: false, timer: 0, ghost: null, over: null, dx: 0, dy: 0 };
      if (e.pointerType !== 'mouse') drag.timer = window.setTimeout(lift, 380);
      window.addEventListener('pointermove', onMove, { passive: false }); window.addEventListener('pointerup', onUp); window.addEventListener('pointercancel', onCancel);
    });
    return b;
  };
  const blanks = (g: HTMLElement, n: number, cols: number, min: number) => { for (let k = n; k < Math.max(min, Math.ceil(n / cols) * cols); k++) { const e = document.createElement('i'); e.className = 'bg-tile blank'; g.appendChild(e); } };
  // ── 장비 탭 위: 착용 중 (낀 것만) ──
  if (gearTab) {
    sec(L.bagWornTitle);
    const g = document.createElement('div'); g.className = 'bg-grid worn';
    const on: BagCell[] = [];
    for (const sl of WORN_ORDER) {
      const it = sl === 'ammo' ? am[0]?.it ?? null : equip[sl] ? itemByKey(equip[sl]!) : null;
      if (it) on.push({ id: 'w:' + sl, k: it.key, it, n: sl === 'ammo' ? (am[0].text ? 0 : am[0].n) : 1, slot: sl });
    }
    for (const c of byOrder(on, (x) => x.slot!, state.wornOrder)) g.appendChild(tile(c));
    if (!on.length) { const p = document.createElement('p'); p.className = 'bg-none'; p.textContent = L.bagWornNone; g.appendChild(p); }
    body.appendChild(g);
    sec(L.invTitle);
  }
  // ── 가진 것 ──
  let list: BagCell[] = keys.map((k) => ({ id: 'i:' + k, k, it: itemByKey(k), n: bag[k] - (gearTab ? worn(k) : 0) }));
  if (gearTab) { for (const it of ammoKinds().filter((x) => !ammoLoaded(x))) list.push({ id: 'a:' + it.key, k: it.key, it, n: ammoHave(it), ammo: true }); list = byOrder(list, (x) => x.id, state.gearOrder); }
  const g2 = document.createElement('div'); g2.className = 'bg-grid';
  for (const c of list) g2.appendChild(tile(c));
  blanks(g2, list.length, 6, gearTab ? 12 : 18);
  body.appendChild(g2);
  if (!list.length) { const p = document.createElement('p'); p.className = 'bag-empty bg-empty'; p.textContent = gearTab ? L.bagEmptyGear : L.bagEmpty; body.appendChild(p); }
  // ── 창 아래: 고른 물건의 정보 / 버리기 ──
  const dropN = (c: BagCell, n: number) => {
    if (c.it.keep) return; // 107차
    if (c.ammo || c.slot === 'ammo') { const n0 = Math.min(ammoHave(c.it), ammoBundle(c.it)); ammoTake(c.it, n0); ammoGear(); }
    else {
      bag[c.k] = Math.max(0, bag[c.k] - n);
      let off = false;
      for (const sl of Object.keys(state.equip ?? {}) as Slot[]) if (state.equip![sl] === c.k && worn(c.k) > bag[c.k]) { delete state.equip![sl]; off = true; }
      if (off) wearRefresh(); // 75차: 가게 안에서 버려도 손에서 사라지게
      if (bag[c.k] <= 0 && state.quick === c.k) state.quick = undefined;
      if (world && scene === 'world') world.dropDiscard(c.k, n); // 44차: 버린 물건은 발치에 떨어진다
    }
    bagSel = null; bagAsk = false; save(state);
    toast(L.dropped.replace('{item}', c.it.name[lang()]).replace('{n}', String(c.ammo || c.slot === 'ammo' ? 1 : n)));
    redraw();
  };
  const paint = () => {
    foot.innerHTML = '';
    if (bagInsp) { // 99차: 살펴본 물건 — 이름과 힌트 한두 마디
      const ci = cells.get(bagInsp);
      if (ci) { const nm = document.createElement('b'); nm.textContent = ci.it.name[lang()]; foot.appendChild(nm); const hs = document.createElement('span'); hs.className = 'insp'; hs.textContent = itemHint(ci.it, lang()); foot.appendChild(hs); return; }
      bagInsp = null;
    }
    if (bagFeed) { const h = document.createElement('small'); h.className = 'hint feed-hint'; h.textContent = bagFeed.hint; foot.appendChild(h); return; } // 127차
    if (lensOn()) { const h = document.createElement('small'); h.className = 'hint'; h.textContent = L.lensPick; foot.appendChild(h); return; }
    const c = bagSel ? cells.get(bagSel) ?? null : null;
    if (!c) { bagSel = null; bagAsk = false; trash.classList.remove('on'); const h = document.createElement('small'); h.className = 'hint'; h.textContent = L.bagPickHint; foot.appendChild(h); return; }
    if (bagAsk) {
      const ask = document.createElement('div'); ask.className = 'bag-ask';
      const sp = document.createElement('span'); sp.textContent = withItem(L.dropAsk, c.it.name[lang()]); ask.appendChild(sp);
      const most = c.ammo || c.slot ? 1 : c.n;
      dropAskButtons(ask, most, c.it.unit === 'g', (n) => dropN(c, n), () => { bagAsk = false; trash.classList.remove('on'); paint(); }); // 105차
      foot.appendChild(ask);
      return;
    }
    const nm = document.createElement('b'); nm.textContent = c.it.name[lang()] + ((c.it.enh ?? 0) > 0 ? ` +${c.it.enh}` : '') + (c.it.unit === 'g' ? ` ${c.n}g` : c.n > 1 ? ` ×${c.n}` : '') + (c.slot ? ` · ${L.equipped}` : ''); foot.appendChild(nm);
    const ds = document.createElement('span');
    ds.textContent = (!worldOk(c.it) ? L.otherWorldTag + ' · ' : '') + (isGearLike(c.it) || c.it.clothes || c.ammo || c.slot === 'ammo' ? gearDesc(c.it, c.ammo || c.slot === 'ammo' ? ammoHave(c.it) * ammoUnitW(c.it) : itemWeight(c.it)) : [effectText(c.it, lang()), weightText(c.it)].filter(Boolean).join(' · '));
    foot.appendChild(ds);
    // 99차: 등 칸의 특수 기능(76차에 적어 두던 것)은 지웠다 — 돋보기로 살펴보면 힌트만 보인다
    const row = document.createElement('div'); row.className = 'acts';
    const al = actLabel(c);
    if (al) { const h = document.createElement('small'); h.className = 'hint'; h.textContent = L.bagDbl.replace('{act}', al); row.appendChild(h); }
    if (gearTab && c.slot === 'back' && worldOk(c.it) && !broken(c.k)) { // 76차: 걸친 망토 · 담요를 고르면 바로 깔고 쉬기
      const cb = document.createElement('button'); cb.className = 'bg-camp'; cb.textContent = campLabel(c.it.name[lang()]);
      cb.onclick = () => campToggle(c.k, el); row.appendChild(cb);
    }
    if (!gearTab && c.it.heal) { // 빠른 칸 (화면 오른쪽 아래, 누르면 바로 먹기)
      const quick = state.quick === c.k;
      const q = document.createElement('button'); q.className = 'bg-qk' + (quick ? ' on' : ''); q.textContent = (quick ? '★ ' : '☆ ') + (quick ? L.quickOff : L.quickOn);
      q.onclick = () => { state.quick = quick ? undefined : c.k; save(state); redraw(); toast(quick ? L.quickOffDone : L.quickOnDone.replace('{item}', c.it.name[lang()])); };
      row.appendChild(q);
    }
    if (c.slot === 'ammo' && c.it.note === 'arrows') for (const [k2] of Object.entries(state.quiver ?? {}).filter(([k3, n3]) => n3 > 0 && k3 !== c.it.key && worldOk(itemByKey(k3)))) { // 다른 화살로 바꿔 걸기
      const x = document.createElement('button'); const ic = iconFor(itemByKey(k2)); ic.className = 'icon'; x.append(ic, document.createTextNode(itemByKey(k2).name[lang()]));
      x.onclick = () => { addArrows(k2, 0, true); state.unloaded = false; world?.setGear(gear()); save(state); redraw(); };
      row.appendChild(x);
    }
    if (row.childElementCount) foot.appendChild(row);
  };
  trash.onclick = () => {
    const c = bagSel ? cells.get(bagSel) : null;
    if (!c) { toast(L.dropPickFirst); return; }
    if (c.it.keep) { toast(withItem(L.keepNoDrop, c.it.name[lang()])); return; } // 107차 우주새 깃털: 버릴 수 없다
    bagAsk = !bagAsk; trash.classList.toggle('on', bagAsk); paint();
  };
  paint();
  el.classList.add('grid-bag');
  el.append(bar, body, foot);
}
/** 소비 탭에서 순서를 바꾸는 중 (그때만 예전 줄 목록) */
function bagSortMode() { return bagTab === 'use' && bagSort; }
function renderBag() {
  const prevBag = document.querySelector('.bag-panel') as HTMLElement | null;
  const prevW = prevBag ? prevBag.getBoundingClientRect().width : 0; // 61차 후속: 장비 탭으로 넘어가면 이 폭에서 왼쪽으로 늘어난다
  const prevTab = prevBag?.dataset.tab, prevScroll = (prevBag?.querySelector('.bg-body') as HTMLElement | null)?.scrollTop ?? 0; // 75차: 다시 그려도 보던 자리 그대로
  prevBag?.remove();
  const L = t();
  const el = document.createElement('div');
  el.className = 'bag-panel shop-menu';
  el.dataset.tab = bagTab;
  const head = document.createElement('div');
  head.className = 'menu-head';
  const tabs = document.createElement('div');
  tabs.className = 'menu-tabs';
  // 74차: 장비 · 소비 · 휴대전화 — 창의 자리와 크기는 셋 다 같고, 장비를 고르면 마네킹 서랍만 왼쪽으로 열린다
  const shut = (then: () => void) => { const dr = el.querySelector('.eq-drawer.open'); if (!dr || matchMedia('(prefers-reduced-motion: reduce)').matches) { then(); return; } dr.classList.remove('open', 'still'); setTimeout(then, 240); };
  for (const [k, label] of [['gear', L.bagGear], ['use', L.bagUse], ['phone', L.phoneTab]] as const) {
    const b = document.createElement('button');
    b.textContent = label;
    b.className = bagTab === k ? 'on' : '';
    b.onclick = () => { if (bagTab === k) return; shut(() => { bagTab = k; bagDrop = null; bagSort = false; bagSel = null; bagAsk = false; bagInsp = null; renderBag(); }); };
    tabs.appendChild(b);
  }
  const close = document.createElement('button');
  close.className = 'menu-close';
  close.textContent = '✕';
  close.onclick = () => shut(() => el.remove());
  head.append(tabs, close);
  // 52차: 세 번째 칸 — 휴대전화 (전화 · 문자)
  if (bagTab === 'phone') {
    const fresh = phoneUnread || (state.phone?.texts ?? []).some((x) => !x.seen);
    el.append(head, phonePanel());
    if (fresh) { phoneUnread = 0; for (const x of state.phone?.texts ?? []) x.seen = true; save(state); renderHud(); }
    document.body.appendChild(el);
    bagPlace(el, prevW);
    return;
  }
  // 47차: 짐 무게 (들 수 있는 만큼 · 넘으면 붉게)
  if (bagSortMode()) { const e = loadEffect(); const wl = document.createElement('p'); wl.className = 'bag-weight' + (e.crawl ? ' crawl' : e.r > 1 ? ' over' : ''); wl.textContent = L.bagWeight.replace('{n}', String(loadNow())).replace('{m}', String(loadCap())) + (e.crawl ? ` · ${L.loadCrawlShort}` : e.r > 1 ? ` · ${L.loadHeavyShort}` : ''); head.after(wl); setTimeout(() => el.querySelector('.menu-head')?.after(wl), 0); }
  const info = document.createElement('div');
  info.className = 'bag-info';
  info.hidden = true; // 23차: 화살·탄약은 장비 몸 그림의 칸과 공격 버튼 위에만 (같은 것을 두 번 보이지 않게)
  // 52차: 등 칸(망토 · 외투 · 판초 · 담요)을 걸쳤으면 들판에 깔고 쉬기
  { const bk = state.equip?.back, bi = bk ? itemByKey(bk) : null;
    if (bi && bagTab === 'use' && worldOk(bi) && !broken(bk!)) {
      const cb = document.createElement('button');
      cb.className = 'bag-kerberos bag-camp';
      cb.textContent = campLabel(bi.name[lang()]);
      cb.onclick = () => campToggle(bk!, el);
      info.hidden = false;
      info.appendChild(cb);
    } }
  // 19차 켈베로스 호출 (지옥 로비에서 사 온 것): 현실에서만 부를 수 있다
  if ((state.kerberos ?? 0) > 0 && bagTab === 'use') {
    const kb = document.createElement('button');
    kb.className = 'bag-kerberos';
    const left = world?.kerberosLeft ?? 0;
    kb.textContent = left > 0 ? L.kerbActive.replace('{m}', String(Math.ceil(left / 60))) : L.kerbCall.replace('{n}', String(state.kerberos));
    kb.disabled = left > 0;
    kb.onclick = () => {
      if (!world || scene !== 'world' || realm() !== 'real' || world.zone.interior) { toast(L.kerbOnlyReal); return; }
      if (!world.summonKerberos(600)) return;
      state.kerberos = Math.max(0, (state.kerberos ?? 1) - 1);
      save(state);
      el.remove();
    };
    info.hidden = false;
    info.appendChild(kb);
  }
  // 75차: 네모 칸 소지품 (소비 탭의 '순서 바꾸기' 중일 때만 예전 줄 목록)
  if (!bagSortMode()) {
    el.append(head);
    bagGrid(el, info);
    document.body.appendChild(el);
    bagPlace(el, prevW);
    if (prevTab === bagTab) { const bd = el.querySelector('.bg-body') as HTMLElement | null; if (bd) bd.scrollTop = prevScroll; }
    return;
  }
  const list = document.createElement('div');
  list.className = 'menu-list';
  const bag = state.bag ?? {};
  // 20차: 장비 탭에서는 끼고 있는 것은 위 몸 그림에만 (같은 것을 두 번 보이지 않게) — 남는 것만 목록에
  const worn = (k: string) => Object.values(state.equip ?? {}).filter((x) => x === k).length;
  const keys = Object.keys(bag).filter((k) => bag[k] > 0 && itemByKey(k) && isGearItem(itemByKey(k)) === (bagTab === 'gear') && (bagTab !== 'gear' || bag[k] - worn(k) > 0));
  if (bagTab === 'use') { const ord = state.useOrder ?? [], at = (k: string) => { const i = ord.indexOf(k); return i < 0 ? 1e6 + keys.indexOf(k) : i; }; keys.sort((a, b) => at(a) - at(b)); } // 61차 후속: 내가 정한 순서
  // 61차 후속: 소비품 순서 바꾸기 — 단추를 누르면 줄마다 손잡이(끌기)와 ▲▼
  if (bagTab === 'use' && keys.length > 1) {
    const tools = document.createElement('div'); tools.className = 'bag-tools';
    const sb = document.createElement('button'); sb.className = 'bag-sort' + (bagSort ? ' on' : '');
    sb.textContent = bagSort ? L.bagSortDone : L.bagSort;
    sb.onclick = () => { bagSort = !bagSort; bagDrop = null; renderBag(); };
    tools.appendChild(sb);
    if (bagSort) { const hint = document.createElement('small'); hint.textContent = L.bagSortHint; tools.appendChild(hint); }
    list.appendChild(tools);
  }
  const saveOrder = () => { state.useOrder = [...list.querySelectorAll<HTMLElement>('.bag-row[data-k]')].map((r) => r.dataset.k!); save(state); renderQuick(); };
  // 48차: 칸에 걸리지 않은 화살·탄약은 가방(장비) 목록에 — 누르면 건다, 🗑로 한 묶음씩 버린다
  const spare = bagTab === 'gear' ? ammoKinds().filter((it) => !ammoLoaded(it)) : [];
  if (!keys.length && !spare.length) { const p = document.createElement('p'); p.className = 'bag-empty'; p.textContent = bagTab === 'gear' ? L.bagEmptyGear : L.bagEmpty; list.appendChild(p); }
  const redraw = () => { renderBag(); renderHud(); renderQuick(); };
  for (const it of bagTab === 'gear' ? [] : spare) {
    const n = ammoHave(it);
    const w = state.equip?.weapon ? itemByKey(state.equip.weapon) : null;
    const fits = it.note === 'arrows' ? w?.note === 'needsArrows' : it.note === 'rifleammo' ? w?.note === 'needsRifle' : w?.note === 'needsAmmo';
    const row = itemRow(it, `${!worldOk(it) ? L.otherWorldTag + ' · ' : ''}${L.ammoSlot}`, () => { // 61차 후속(3): 몇 대인지는 칸 그림 · 화살 표시창에만
      if (!worldOk(it)) { toast(L.otherWorldItem); return; }
      if (!fits) { toast(it.note === 'arrows' ? L.ammoNeedBow : L.ammoNeedGun); return; }
      if (it.note === 'arrows' && state.arrowKey !== it.key) addArrows(it.key, 0, true);
      state.unloaded = false;
      world?.setGear(gear()); save(state); renderBag(); renderAmmo(); renderHud();
    });
    { const ef = row.querySelector('.effect'); if (ef) ef.textContent = gearDesc(it, n * ammoUnitW(it)); } // 가진 수는 오른쪽에 한 번만 · 무게는 가진 만큼
    if (fits) { const tag = document.createElement('span'); tag.className = 'act'; tag.textContent = L.equip; row.appendChild(tag); row.classList.add('has-act'); }
    const wrap = document.createElement('div'); wrap.className = 'bag-row';
    wrap.appendChild(row);
    const side = document.createElement('div'); side.className = 'bag-side';
    const del = document.createElement('button'); del.className = 'b-drop'; del.title = L.dropItem; del.textContent = '🗑';
    del.onclick = () => { const b = Math.min(n, ammoBundle(it)); ammoTake(it, b); ammoGear(); save(state); toast(L.dropped.replace('{item}', it.name[lang()]).replace('{n}', String(1))); redraw(); };
    side.appendChild(del); wrap.appendChild(side);
    list.appendChild(wrap);
  }
  for (const k of bagTab === 'gear' ? [] : keys) {
    const it = itemByKey(k);
    if (bagSort && bagTab === 'use') { list.appendChild(sortRow(k, it, bag[k], list, saveOrder)); continue; }
    const slot = slotOf(k);
    const on = bagTab !== 'gear' && !!slot && state.equip?.[slot] === k; // 장비 탭의 목록은 끼지 않은 여분뿐
    const quick = state.quick === k;
    const tem = k === 'tembra' || k === 'tshard' || k === 'tpowder'; // 88차: 에틸라 재료는 대장장이에게 (정제)
    const label = it.use === 'ethyla' ? L.ethSprinkle : it.use === 'marionette' ? L.pullString : it.use === 'tame' ? L.tameUse : it.use ? L.readBook : it.heal ? (it.key === 'bandage' || it.key === 'hbandage' ? L.use : L.eat) : slot ? (on ? L.unequip : L.equip) : '';
    const foreign = !worldOk(it);
    const row = itemRow(it, `${foreign ? L.otherWorldTag + ' · ' : ''}${slot ? L.slotNames[slot] + ' · ' : it.wreck ? L.wreckTag + ' · ' : ''}${qtyTag(it, bag[k] - (bagTab === 'gear' ? worn(k) : 0))}${on ? ' · ' + L.equipped : ''}`, () => {
      if (bagDrop) { bagDrop = null; renderBag(); return; }
      if (it.use === 'diary') { el.remove(); void readDiary(k); return; }
      if (it.use === 'marionette') { useMarionette(k); redraw(); return; } // 43차
      if (it.use === 'tame') { el.remove(); void useTameScroll(); return; } // 60차 길들이기 주문서
      if (!on && !worldOk(it)) { toast(L.otherWorldItem); return; } // 38차
      if (tem) { toast(L.ethToSmith); return; } // 88차
      if (it.use === 'ethyla') { el.remove(); openEthylaUse(); return; } // 88차 순수한 에틸라 파우더
      if (it.heal) { if (useItem(k) === 'wait') { toast(L.useWait); return; } }
      else if (slot) {
        state.equip = state.equip ?? {};
        if (!on && slot === 'offhand' && noShieldWith(state.equip.weapon)) { toast(L.shieldNo); return; }
        if (!on && slot === 'weapon' && state.equip.offhand && noShieldWith(k)) { delete state.equip.offhand; toast(L.shieldOff); }
        if (on) delete state.equip[slot]; else state.equip[slot] = k;
        world?.setGear(gear());
        if (scene === 'shop') shop.setLook(bodyLook(), gear());
        net.nudge();
      } else return;
      save(state);
      redraw();
    });
    if (label) { const tag = document.createElement('span'); tag.className = 'act'; tag.textContent = label; row.appendChild(tag); row.classList.add('has-act'); }
    const wrap = document.createElement('div');
    wrap.className = 'bag-row' + (quick ? ' quick' : '');
    wrap.dataset.k = k;
    wrap.appendChild(row);
    const side = document.createElement('div');
    side.className = 'bag-side';
    // 소비품 하나를 빠른 칸에 끼운다 (화면 오른쪽 아래, 누르면 바로 먹기)
    if (it.heal) {
      const q = document.createElement('button');
      q.className = 'b-quick' + (quick ? ' on' : '');
      q.title = quick ? L.quickOff : L.quickOn;
      q.textContent = quick ? '★' : '☆';
      q.onclick = () => { state.quick = quick ? undefined : k; save(state); redraw(); toast(quick ? L.quickOffDone : L.quickOnDone.replace('{item}', it.name[lang()])); };
      side.appendChild(q);
    }
    const del = document.createElement('button');
    del.className = 'b-drop';
    del.title = L.dropItem;
    del.textContent = '🗑';
    del.onclick = () => { if (it.keep) { toast(withItem(L.keepNoDrop, it.name[lang()])); return; } bagDrop = bagDrop === k ? null : k; renderBag(); }; // 107차
    side.appendChild(del);
    wrap.appendChild(side);
    list.appendChild(wrap);
    // 버리기: 하나면 버리기 · 취소, 여럿이면 N개 버리기(▼▲) · 다 버리기 · 취소 (끼고 있던 것이면 벗고 버린다)
    if (bagDrop === k) {
      const ask = document.createElement('div');
      ask.className = 'bag-ask';
      ask.innerHTML = `<span></span>`;
      ask.querySelector('span')!.textContent = withItem(L.dropAsk, it.name[lang()]);
      const drop = (n: number) => {
        bag[k] = Math.max(0, bag[k] - n);
        if (bag[k] <= 0 && slot && state.equip?.[slot] === k) { delete state.equip![slot]; world?.setGear(gear()); net.nudge(); }
        if (bag[k] <= 0 && state.quick === k) state.quick = undefined;
        bagDrop = null;
        save(state);
        if (world && scene === 'world') world.dropDiscard(k, n); // 44차: 버린 물건은 발치에 떨어진다 (몇 분 뒤 누군가 주워 간다)
        toast(L.dropped.replace('{item}', it.name[lang()]).replace('{n}', String(n)));
        redraw();
      };
      dropAskButtons(ask, bag[k], it.unit === 'g', drop, () => { bagDrop = null; renderBag(); }); // 105차
      list.appendChild(ask);
    }
  }
  el.append(head, info, list);
  document.body.appendChild(el);
  bagPlace(el, prevW);
}
/** 61차 후속: 순서 바꾸기 줄 — 왼쪽 손잡이를 끌어 옮기거나 ▲▼ (누르는 대로 바로 저장) */
function sortRow(k: string, it: ItemDef, n: number, list: HTMLElement, saveOrder: () => void): HTMLElement {
  const L = t();
  const wrap = document.createElement('div'); wrap.className = 'bag-row sorting'; wrap.dataset.k = k;
  const grip = document.createElement('button'); grip.className = 'b-grip'; grip.title = L.bagSortDrag; grip.textContent = '≡';
  const row = itemRow(it, `×${n}`, () => { /* 순서 바꾸는 동안은 쓰지 않는다 */ });
  const side = document.createElement('div'); side.className = 'bag-side';
  const move = (d: -1 | 1) => {
    const sib = (d < 0 ? wrap.previousElementSibling : wrap.nextElementSibling) as HTMLElement | null;
    if (!sib?.dataset.k) return;
    if (d < 0) sib.before(wrap); else sib.after(wrap);
    wrap.classList.remove('moved'); void wrap.offsetWidth; wrap.classList.add('moved');
    saveOrder();
  };
  const up = document.createElement('button'); up.className = 'b-up'; up.textContent = '▲'; up.title = L.bagSortUp; up.onclick = () => move(-1);
  const dn = document.createElement('button'); dn.className = 'b-dn'; dn.textContent = '▼'; dn.title = L.bagSortDown; dn.onclick = () => move(1);
  side.append(up, dn);
  wrap.append(grip, row, side);
  // 끌기: 손잡이를 누른 채 위아래로 — 손가락 · 마우스 같이
  grip.onpointerdown = (ev) => {
    ev.preventDefault();
    grip.setPointerCapture(ev.pointerId);
    wrap.classList.add('dragging');
    const onMove = (e: PointerEvent) => {
      const rows = [...list.querySelectorAll<HTMLElement>('.bag-row[data-k]')].filter((r) => r !== wrap);
      for (const r of rows) {
        const b = r.getBoundingClientRect();
        if (e.clientY < b.top + b.height / 2) { if (r.previousElementSibling !== wrap) r.before(wrap); return; }
      }
      const last = rows[rows.length - 1]; if (last && last.nextElementSibling !== wrap) last.after(wrap);
    };
    const onUp = () => { grip.removeEventListener('pointermove', onMove); wrap.classList.remove('dragging'); saveOrder(); };
    grip.addEventListener('pointermove', onMove);
    grip.addEventListener('pointerup', onUp, { once: true });
    grip.addEventListener('pointercancel', onUp, { once: true });
  };
  return wrap;
}
/**
 * 61차 후속: 소지품창은 크기가 늘 같다 (내용이 적어도 줄지 않는다) — 장비 탭만 오른쪽 끝을 붙인 채 왼쪽으로 넓어진다.
 * HUD가 두 줄로 접히는 좁은 화면에서도 HUD를 덮지 않게 그 아래에서 시작
 */
function bagPlace(el: HTMLElement, prevW: number) {
  const hudBottom = document.getElementById('hud')?.getBoundingClientRect().bottom ?? 56;
  el.style.top = `${Math.round(hudBottom + 6)}px`;
  el.style.height = `min(600px, calc(100vh - ${Math.round(hudBottom + 20)}px))`;
  el.style.maxHeight = 'none';
  if (!prevW || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const target = el.getBoundingClientRect().width;
  if (Math.abs(target - prevW) < 4) return;
  el.style.width = `${prevW}px`;
  void el.offsetWidth;
  el.classList.add('bag-grow');
  el.style.width = `${target}px`;
  const done = () => { el.classList.remove('bag-grow'); el.style.width = ''; };
  el.addEventListener('transitionend', done, { once: true });
  setTimeout(done, 450);
}

/**
 * 22차: 장비 창 몸 그림 — 남성형(넓은 어깨·곧은 허리)과 여성형(좁은 어깨·잘록한 허리·넓은 골반·긴 머리).
 * 왼쪽 반을 그리고 거울로 오른쪽을 만든다
 */
type Seg = ['L', number, number] | ['Q', number, number, number, number];
/** 가운데 줄(x=30)에서 시작해 왼쪽 윤곽을 돌아 다시 가운데로 오는 반쪽 → 거울로 이어 붙인 온전한 윤곽 (가운데 이음선이 생기지 않게) */
function mirrorPath(start: [number, number], segs: Seg[]) {
  const pts: [number, number][] = [start];
  for (const sg of segs) pts.push(sg[0] === 'L' ? [sg[1], sg[2]] : [sg[3], sg[4]]);
  const m = (x: number) => +(60 - x).toFixed(2);
  let d = `M${start[0]} ${start[1]}`;
  for (const sg of segs) d += sg[0] === 'L' ? ` L${sg[1]} ${sg[2]}` : ` Q${sg[1]} ${sg[2]} ${sg[3]} ${sg[4]}`;
  for (let k = segs.length - 1; k >= 0; k--) {
    const sg = segs[k], prev = pts[k];
    d += sg[0] === 'L' ? ` L${m(prev[0])} ${prev[1]}` : ` Q${m(sg[1])} ${sg[2]} ${m(prev[0])} ${prev[1]}`;
  }
  return `<path d="${d} Z"/>`;
}
function dollSvg(sex: 'm' | 'f') {
  const torso = sex === 'm'
    ? mirrorPath([30, 23.5], [['Q', 22, 23, 16, 25.5], ['L', 14.2, 34], ['Q', 15.5, 49, 20, 61.5], ['L', 21, 70.5], ['L', 30, 70.5]])
    : mirrorPath([30, 23.8], [['Q', 23, 23.5, 18, 25.8], ['L', 17, 33.5], ['Q', 17.6, 43, 22, 52], ['Q', 23, 56.5, 21, 62], ['Q', 18.2, 67.5, 18.4, 72.5], ['L', 30, 72.5]]);
  const limbs = sex === 'm'
    ? `<path d="M15.2 27 Q10 29.5 9.6 39 L8.6 59 Q8.4 69 10.2 76 L13.2 76 Q13.8 68 14.2 60 L16.4 42 Z"/>
       <path d="M21 70.5 H29.6 L29.1 97 L28.2 121.5 Q28.4 125.5 24.8 125.5 L20.6 125.5 Q19.4 123.5 22 121.2 L22.2 97 Q20.6 84 21 70.5 Z"/>`
    : `<path d="M18 27.2 Q13 29.5 12.6 39 L12.2 59.5 Q12.1 68.5 13.8 75 L16.3 75 Q16.5 67 16.6 60 L18.6 42 Z"/>
       <path d="M18.6 72.5 H29.6 L29.1 98.5 L28.6 121.5 Q28.6 125.5 25.6 125.5 L22.4 125.5 Q21.3 123.5 23.6 121.2 L22.6 98.5 Q19.4 86 18.6 72.5 Z"/>`;
  // 머리: 남자는 짧은 머리, 여자는 어깨 너머로 흘러내리는 긴 머리 (얼굴 뒤에 그린다)
  const hair = sex === 'm'
    ? mirrorPath([30, 3.4], [['Q', 23, 3.4, 22.8, 11], ['Q', 26, 6.8, 30, 7.4]]).replace('<path', '<path class="hair"')
    : mirrorPath([30, 2.8], [['Q', 22.6, 2.6, 22.4, 12], ['Q', 22.2, 20, 20.4, 27.6], ['Q', 24.4, 26, 26.4, 21.6], ['Q', 25.6, 15.4, 27.6, 12.8], ['Q', 29, 11.4, 30, 11.4]]).replace('<path', '<path class="hair"');
  const face = sex === 'm' ? `<ellipse cx="30" cy="12.5" rx="7.2" ry="8.6"/><path d="M27.2 19.6 h5.6 v4.6 h-5.6z"/>` : `<path d="M28 19.8 h4 v4.4 h-4z"/><ellipse cx="30" cy="12.6" rx="6.5" ry="8.2"/>`;
  const order = sex === 'm' ? `${face}${hair}` : `${hair}${face}`;
  return `<svg class="doll-fig doll-${sex}" viewBox="0 0 60 130" aria-hidden="true"><g>${limbs}</g><g transform="matrix(-1 0 0 1 60 0)">${limbs}</g>${torso}${order}</svg>`;
}

/** 23차: 화살 주머니·탄약 주머니. 쏘는 무기를 들었으면 그 무기에 맞는 것만(0이어도), 아니면 가진 것 */
/** 25차 화염방사기 연료: 하루(UTC 날짜) 5분 = 300초. 불을 한 번 뿜을 때마다 FLAME_BURST초 */
const FLAMER_SEC = 300;
const FLAME_BURST = 0.62;
function fuelLeft() {
  const f = state.flamer;
  return Math.max(0, FLAMER_SEC - (f && f.d === today() ? f.used : 0));
}
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
/** 44차: '유황 불화살 20대' → '유황 불화살' (묶음 수를 뗀 이름) */
function arrowShort(it: ItemDef) { return it.name[lang()].replace(/ ?\d+대$| ×20$| 20 ดอก$| \(20\)$/, ''); }
function pouch(): { it: ItemDef; n: number; label: string; need: boolean; text?: string }[] {
  const L = t();
  const w = state.equip?.weapon ? itemByKey(state.equip.weapon) : null;
  if (w?.note === 'fuel') { const n = fuelLeft(); return [{ it: w, n: Math.ceil(n), label: L.fuelLeft.replace('{t}', mmss(n)), need: true, text: mmss(n) }]; }
  if (state.unloaded) return []; // 48차: 빼 두면 칸은 비고 가방 목록으로 돌아간다
  const hell = inHell();
  const arrows = { it: itemByKey(state.arrowKey ?? (hell ? 'harrows' : 'arrows')), n: state.arrows ?? 0, label: L.arrowsLeft.replace('{n}', String(state.arrows ?? 0)), need: w?.note === 'needsArrows' };
  const ammo = { it: itemByKey(hell ? 'hshot' : 'ammo'), n: state.ammo ?? 0, label: L.ammoLeft.replace('{n}', String(state.ammo ?? 0)), need: w?.note === 'needsAmmo' };
  const rifle = { it: itemByKey('rifleammo'), n: state.rifle ?? 0, label: L.rifleLeft.replace('{n}', String(state.rifle ?? 0)), need: w?.note === 'needsRifle' };
  if (arrows.need) return [arrows];
  if (ammo.need) return [ammo];
  if (rifle.need) return [rifle];
  return []; // 48차: 쏘는 무기를 들지 않으면 칸은 비고, 화살·탄약은 가방 목록에
}
/** 23차: 공격 버튼 위의 남은 화살·탄약 (쏘는 무기를 들었을 때만). 누르면 장비 칸 */
const ammoChip = document.createElement('button');
ammoChip.className = 'ammo-chip';
ammoChip.hidden = true;
document.body.appendChild(ammoChip);
ammoChip.onclick = () => { if (busy || dlg.isOpen) return; bagTab = 'gear'; bagDrop = null; closeMenus(); renderBag(); };
let ammoShown = '';
/** 78차: 화살 · 탄약 표시는 HUD 소지품 단추 바로 아래 (원거리 무기를 들었을 때만) */
function placeAmmo() {
  const r = (document.querySelector('#hud .to-bag') as HTMLElement | null)?.getBoundingClientRect();
  if (!r || r.width < 1 || ammoChip.hidden) return;
  ammoChip.style.left = `${Math.round(r.left + r.width / 2)}px`;
  ammoChip.style.top = `${Math.round(r.bottom + 4)}px`;
}
window.addEventListener('resize', () => requestAnimationFrame(placeAmmo));
function renderAmmo() {
  const x = pouch().find((p) => p.need);
  const on = !!x && scene === 'world' && realm() !== 'ghost';
  const key = on ? `${x.it.key}|${x.n}|${state.unloaded ? 1 : 0}` : '';
  if (key === ammoShown) return;
  ammoShown = key;
  ammoChip.hidden = !on;
  if (!on) return;
  ammoChip.innerHTML = '';
  const ic = iconFor(x.it);
  ic.className = 'icon';
  const c = document.createElement('b');
  c.textContent = x.text ?? String(x.n);
  ammoChip.append(ic, c);
  ammoChip.classList.toggle('dry', x.n <= 0);
  ammoChip.classList.toggle('low', x.n > 0 && x.n <= (x.text ? 30 : 5));
  ammoChip.classList.toggle('off', !!state.unloaded && !x.text); // 25차: 빼 둔 화살·탄약
  ammoChip.title = x.label;
  placeAmmo();
}
/** 빠른 칸: 가방에서 별표한 소비품 하나. 누르면 바로 먹는다 (다 떨어지면 빈 칸) */
const quickBtn = document.createElement('button');
quickBtn.className = 'quick-slot';
quickBtn.hidden = true;
document.body.appendChild(quickBtn);
/** 46차 후속: 빠른 칸은 늘 조작 단추 줄의 왼쪽 옆에 (싸움 모드에서 '대상' 단추가 생기면 줍기 단추와 겹치던 것) */
function placeQuick() {
  const box = document.querySelector('.stance') as HTMLElement | null;
  const r = box?.getBoundingClientRect();
  if (!r || r.width < 1) { quickBtn.style.right = ''; return; } // 단추 줄이 숨어 있으면 CSS 자리대로 (고정 배치라 offsetParent 로는 알 수 없다)
  quickBtn.style.right = `${Math.max(0, Math.round(window.innerWidth - r.left + 10))}px`;
}
window.addEventListener('resize', () => requestAnimationFrame(placeQuick));
quickBtn.onclick = () => {
  const k = state.quick;
  if (!k || busy || dlg.isOpen) return;
  const r = useItem(k);
  if (r === 'wait') return;
  if (!r) { toast(t().quickEmpty); return; }
  quickBtn.classList.remove('pop'); void quickBtn.offsetWidth; quickBtn.classList.add('pop');
  renderQuick();
  if (document.querySelector('.bag-panel')) renderBag();
};
function renderQuick() {
  renderAmmo();
  const k = state.quick;
  const n = k ? state.bag?.[k] ?? 0 : 0;
  quickBtn.hidden = !k || scene !== 'world';
  requestAnimationFrame(placeChatKey); // 91차: 채팅 단추는 빠른 칸 왼쪽
  if (!k) return;
  const it = itemByKey(k);
  quickBtn.innerHTML = '';
  const ic = iconFor(it);
  ic.className = 'icon';
  const c = document.createElement('small');
  c.textContent = String(n);
  quickBtn.append(ic, c);
  quickBtn.classList.toggle('empty', n <= 0);
  quickBtn.title = `${it.name[lang()]} ×${n}`;
}

// ───────────────────────── 91차 채팅 · 아래 작은 소식 줄 ─────────────────────────
/** 화면 왼쪽 아래의 작은 줄: 채팅 · 파티 소식(나눔 · 주사위). 투명한 바탕 · 작은 글씨 · 금방 사라진다 (알림처럼 화면을 덮지 않는다) */
const feedBox = document.createElement('div');
feedBox.className = 'feed';
document.body.appendChild(feedBox);
function feed(text: string, kind: 'chat' | 'party' = 'party', tone: '' | 'good' | 'evil' = '', who?: string) {
  text = wonify(text);
  const last = feedBox.lastElementChild as HTMLElement | null;
  if (!who && last && !last.classList.contains('out') && last.textContent === text) return; // 같은 소식이 바로 위에 있으면 또 쌓지 않는다
  const el = document.createElement('div');
  el.className = `feed-line ${kind} ${tone}`;
  if (who) { const b = document.createElement('b'); b.textContent = who; el.append(b, document.createTextNode(text)); } else el.textContent = text;
  feedBox.appendChild(el);
  while (feedBox.children.length > 6) feedBox.firstElementChild?.remove();
  const stay = kind === 'chat' ? 9000 : 3400;
  setTimeout(() => el.classList.add('out'), stay);
  setTimeout(() => el.remove(), stay + 700);
}
/** 아주 흐린 키보드 단추 (체력 막대 오른쪽) · PC는 Enter도 — 132차: PC에도 다시 보인다 */
const chatKey = document.createElement('button');
chatKey.className = 'chat-key';
chatKey.type = 'button';
chatKey.hidden = true;
chatKey.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="6" width="19" height="12" rx="2.2"/><path d="M6 9.5h.01M9 9.5h.01M12 9.5h.01M15 9.5h.01M18 9.5h.01M6 12.5h.01M9 12.5h.01M12 12.5h.01M15 12.5h.01M18 12.5h.01M8 15.2h8"/></svg>';
document.body.appendChild(chatKey);
const coarse = () => matchMedia('(pointer: coarse)').matches;
/** 103차: 싸우다 엄지가 닿던 아래(빠른 칸 곁)에서 위로 — 체력 막대 오른쪽 (현실에서 지갑 칸이 붙어 있으면 그 오른쪽) */
// 144차 후속: 영격창 아래 왼쪽 칸에 쌓인 것들(PK · 세로 화면의 노전 줄 · 채팅 단추 · 짐 칩)의 맨 아래 — 대상 창이 그 밑으로
function underStat(sr: DOMRect, maxX: number) {
  let y = sr.bottom;
  const els = [hud.querySelector('.to-pk'), hud.querySelector('.hud-money'), hud.querySelector('.hud-time'), chatKey, document.querySelector('.load-chip'), document.querySelector('.nav-chip')] as (HTMLElement | null)[]; // 156차(2): 시각 · 기온 줄도 (대상 창이 그 위를 덮었다)
  const rs = els.filter((e) => e && !e.hidden).map((e) => e!.getBoundingClientRect()).filter((r) => r.height > 0 && r.left < maxX).sort((a, b) => a.top - b.top);
  for (const r of rs) if (r.top < y + 12) y = Math.max(y, r.bottom);
  return y;
}
function placeChatKey() {
  chatKey.hidden = scene !== 'world'; // 132차: PC에도 (Enter 말고 누를 곳이 있어야 한다)
  chatKey.title = chatKey.ariaLabel = coarse() ? t().chatKey : `${t().chatKey} (Enter)`;
  if (chatKey.hidden) { placeRotKey(); return; }
  const stat = (document.querySelector('#hud .hud-stat .hs-body') ?? document.querySelector('#hud .hud-stat')) as HTMLElement | null;
  const money = document.querySelector('#hud .hud-money') as HTMLElement | null;
  const r = stat?.getBoundingClientRect();
  if (!r || r.width <= 0) { chatKey.hidden = true; placeRotKey(); return; }
  let x = r.right, cy = r.top + r.height / 2;
  const m = money?.getBoundingClientRect();
  if (m && m.width > 0 && m.left < window.innerWidth / 2) {
    if (m.top >= r.bottom - 4) { x = m.right; cy = m.top + m.height / 2; } // 132차: 세로 휴대폰 — 지갑이 아랫줄로 내려가면 지갑 오른쪽 (체력 막대 위에 겹쳐 그려지던 것)
    else if (m.left >= r.right - 4 && m.left - r.right < 40) x = m.right; // 지갑 칸이 바로 옆이면 그 오른쪽
  }
  const size = 34;
  chatKey.style.left = `${Math.round(x + 8)}px`;
  chatKey.style.top = `${Math.round(cy - size / 2)}px`;
  if (money) chatKeyRO.observe(money); // 지갑 금액이 길어지면 따라 옮긴다
  placeRotKey(); // 151차: 가로 단추는 그 오른쪽
}
const chatKeyRO = new ResizeObserver(() => requestAnimationFrame(placeChatKey));
window.addEventListener('resize', () => requestAnimationFrame(placeChatKey));
let chatTimes: number[] = [];
function chatClean(raw: string) {
  const s = raw.replace(/[\u0000-\u001f\u007f​-‏‪-‮⁦-⁩]/g, '').replace(/\s+/g, ' ').trim(); // 제어 문자 · 보이지 않는 방향 문자 빼기
  return [...s].slice(0, 80).join('');
}
/** 103차: 다 못 보낸 말은 닫아도 남겨 두었다가 다시 열면 그대로 */
let chatDraft = '';
function closeChat() {
  const bar = document.querySelector('.chat-bar') as HTMLElement | null;
  if (!bar) return;
  const inp = bar.querySelector('input') as HTMLInputElement | null;
  if (inp) { chatDraft = inp.value; inp.blur(); }
  bar.remove();
  document.removeEventListener('pointerdown', chatOutside, true);
  window.visualViewport?.removeEventListener('resize', chatViewport);
  window.visualViewport?.removeEventListener('scroll', chatViewport);
}
/** 입력줄 바깥(빈 화면 · 게임)을 누르면 닫힌다 — 글자판도 같이 내려간다 */
function chatOutside(e: PointerEvent) {
  const bar = document.querySelector('.chat-bar');
  if (bar && !bar.contains(e.target as Node)) closeChat();
}
/** 103차: 입력줄은 위 — 체력 막대 바로 아래에 작게 (글자판이 화면 아래 절반을 덮어도 게임이 보이게) */
function chatViewport() {
  const bar = document.querySelector('.chat-bar') as HTMLElement | null, vv = window.visualViewport;
  if (!bar) return;
  const stat = document.querySelector('#hud .hud-stat') as HTMLElement | null;
  const r = stat?.getBoundingClientRect();
  const top = (r && r.height > 0 ? r.bottom : 56) + 6 + (vv?.offsetTop ?? 0);
  bar.style.top = `${Math.round(top)}px`;
  bar.style.left = `${Math.round((r && r.width > 0 ? r.left : 10) + (vv?.offsetLeft ?? 0))}px`;
}
function openChat() {
  if (scene !== 'world' || !world) return;
  { const ae = document.activeElement; if (isField(ae) && !ae.closest('.chat-bar')) return; } // 132차: 설정 같은 데서 글을 쓰는 중이면 채팅줄을 겹쳐 열지 않는다
  if (coarse() && Date.now() - fieldLeftAt < 350) return; // 휴대폰: 키보드 단추를 누르는 순간 그 칸이 먼저 포커스를 잃는다 — 바로 앞까지 쓰던 중이면 같다
  if (document.querySelector('.chat-bar')) { (document.querySelector('.chat-bar input') as HTMLInputElement | null)?.focus(); return; }
  const L = t();
  const bar = document.createElement('form');
  bar.className = 'chat-bar';
  bar.innerHTML = '<input type="text" enterkeyhint="send" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="120"><button type="submit" class="chat-send" aria-label=""><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M3.4 20.4 21 12 3.4 3.6l-.1 6.5L15 12 3.3 13.9z"/></svg></button>';
  const inp = bar.querySelector('input') as HTMLInputElement, send = bar.querySelector('.chat-send') as HTMLButtonElement;
  inp.value = chatDraft; // 103차: 안내 글('하고 싶은 말')은 두지 않는다
  send.ariaLabel = send.title = L.chatSend;
  send.onpointerdown = (e) => e.preventDefault(); // 보내기를 눌러도 입력칸이 포커스를 잃지 않게 (휴대폰 글자판이 내려갔다 올라오지 않게)
  bar.onsubmit = (e) => {
    e.preventDefault();
    const text = chatClean(inp.value);
    if (!text) { inp.value = ''; closeChat(); return; }
    const now = Date.now();
    chatTimes = chatTimes.filter((x) => now - x < 20000);
    if ((chatTimes.length && now - chatTimes[chatTimes.length - 1] < 1200) || chatTimes.length >= 6) { feed(L.chatSlow, 'party', 'evil'); return; } // 도배 막기: 1.2초에 하나 · 20초에 여섯
    chatTimes.push(now);
    inp.value = ''; chatDraft = '';
    world?.chatSay('me', text);
    feed(text, 'chat', '', `${net.account()?.name || net.account()?.username || L.guestName} `);
    net.sendChat(text);
    closeChat(); // 103차: 보내면 닫는다 — 휴대폰도 글자판이 바로 내려간다 (이어서 말하려면 다시 누른다)
  };
  inp.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); closeChat(); } };
  inp.onblur = () => setTimeout(() => { if (document.activeElement !== inp && document.body.contains(bar)) closeChat(); }, 160); // 103차: 글자판을 내리면 닫힌다 (쓰던 말은 남겨 둔다)
  document.body.appendChild(bar);
  setTimeout(() => document.addEventListener('pointerdown', chatOutside, true), 0);
  window.visualViewport?.addEventListener('resize', chatViewport);
  window.visualViewport?.addEventListener('scroll', chatViewport);
  chatViewport();
  inp.focus();
}
chatKey.onclick = (e) => { e.stopPropagation(); openChat(); };

// ───────────────────────── 132차 휴대폰 글자판 · 뒤로 가기 ─────────────────────────
/** 글을 쓰는 칸인가 (단추 · 체크 같은 input은 아니다) */
function isField(el: Element | null): el is HTMLElement {
  if (!el) return false;
  if (el.tagName === 'TEXTAREA' || (el as HTMLElement).isContentEditable) return true;
  return el.tagName === 'INPUT' && !/^(button|submit|reset|checkbox|radio|range|color|file|image|hidden)$/i.test((el as HTMLInputElement).type);
}
let fieldLeftAt = 0;
/** 아이폰은 글자판 위에 '완료' 줄이 이미 있다 — 같은 단추를 두 번 보이지 않는다 */
const iosLike = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const kbBtn = document.createElement('button');
kbBtn.type = 'button';
kbBtn.className = 'kb-down';
kbBtn.hidden = true;
kbBtn.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3.5" width="18" height="10" rx="2"/><path d="M7 7h.01M10.5 7h.01M14 7h.01M17 7h.01M8.5 10.3h7M8.5 17.5l3.5 3 3.5-3"/></svg><span></span>';
kbBtn.onpointerdown = (e) => { e.preventDefault(); e.stopPropagation(); }; // 누르는 순간 칸이 포커스를 잃어 단추가 사라지지 않게
kbBtn.onclick = (e) => { e.stopPropagation(); const ae = document.activeElement; if (ae instanceof HTMLElement) ae.blur(); kbBtn.hidden = true; };
document.body.appendChild(kbBtn);
let kbField: HTMLElement | null = null, kbBase = window.visualViewport?.height ?? window.innerHeight;
function kbPlace() {
  const vv = window.visualViewport;
  const up = !!kbField && kbField.isConnected && coarse() && !iosLike && (!vv || vv.height < kbBase * 0.86); // 글자판이 실제로 올라와 있을 때만
  if (!up) { kbBtn.hidden = true; return; }
  (kbBtn.querySelector('span') as HTMLElement).textContent = X132[lang()].kbDown;
  kbBtn.hidden = false;
  const w = kbBtn.offsetWidth, h = kbBtn.offsetHeight, ox = vv?.offsetLeft ?? 0, oy = vv?.offsetTop ?? 0, vw = vv?.width ?? window.innerWidth, vh = vv?.height ?? window.innerHeight;
  let top = oy + vh - h - 8, left = ox + vw - w - 10;
  const f = kbField!.getBoundingClientRect();
  const hit = (t0: number, l0: number) => !(l0 > f.right || l0 + w < f.left || t0 > f.bottom || t0 + h < f.top);
  if (hit(top, left)) { top = oy + 10; if (hit(top, left)) left = ox + 10; } // 쓰는 칸을 가리면 위로
  kbBtn.style.top = `${Math.round(top)}px`;
  kbBtn.style.left = `${Math.round(left)}px`;
}
document.addEventListener('focusin', (e) => {
  const el = e.target as Element;
  if (!isField(el)) return;
  kbField = el;
  document.body.classList.add('typing');
  if (el.tagName === 'INPUT' && !el.closest('form') && !el.hasAttribute('enterkeyhint')) el.setAttribute('enterkeyhint', 'done'); // 글자판의 Enter 자리에 '완료'
  kbPlace();
  setTimeout(kbPlace, 320); setTimeout(kbPlace, 700); // 글자판이 다 올라온 뒤에 한 번 더
});
document.addEventListener('focusout', (e) => {
  if (isField(e.target as Element) && !(e.target as Element).closest('.chat-bar')) fieldLeftAt = Date.now();
  setTimeout(() => { if (isField(document.activeElement)) return; kbField = null; kbBtn.hidden = true; document.body.classList.remove('typing'); }, 220);
});
/** 휴대폰: 폼이 아닌 한 줄 칸에서 Enter(완료)를 누르면 글자판을 내린다 (설정의 이름 · 소개 같은 칸) */
document.addEventListener('keydown', (e) => {
  const el = e.target as Element;
  if (e.key !== 'Enter' || e.isComposing || !coarse() || el.tagName !== 'INPUT' || !isField(el) || el.closest('form')) return;
  (el as HTMLElement).blur();
});
window.visualViewport?.addEventListener('resize', () => { if (!kbField) kbBase = Math.max(kbBase * 0.5, window.visualViewport!.height); kbPlace(); });
window.visualViewport?.addEventListener('scroll', () => { if (kbField) kbPlace(); });
window.addEventListener('orientationchange', () => setTimeout(() => { if (!kbField) kbBase = window.visualViewport?.height ?? window.innerHeight; }, 400));

/** 뒤로 가기(안드로이드 단추 · 아이폰 가장자리 밀기)를 눌러도 바로 꺼지지 않는다:
 *  글자판 → 채팅줄 → 맨 위 창 순서로 닫고, 닫을 것이 없으면 '한 번 더 누르면 나갑니다' */
let backArmed = false, backExitUntil = 0;
function backArm() {
  if (backArmed || !coarse() || Date.now() < backExitUntil) return;
  try { if (!(history.state as { hmGuard?: number } | null)?.hmGuard) history.pushState({ ...(history.state ?? {}), hmGuard: 1 }, ''); backArmed = true; } catch { /* 무시 */ }
}
document.addEventListener('pointerdown', backArm, true); // 사람이 누른 뒤에만 쌓는다 (크롬은 누르지 않고 쌓은 칸을 건너뛴다)
function backTop(): boolean {
  const ae = document.activeElement;
  if (isField(ae)) { ae.blur(); return true; }
  if (document.querySelector('.chat-bar')) { closeChat(); return true; }
  const pc = document.querySelector('.prof-card'); if (pc) { (pc.querySelector('.menu-close') as HTMLElement | null)?.click(); pc.remove(); return true; }
  const tm = document.querySelector('.target-menu'); if (tm) { tm.remove(); return true; }
  const cl = [...document.querySelectorAll<HTMLElement>('.menu-close')].filter((b) => b.offsetParent !== null && !b.closest('[hidden]'));
  if (cl.length) { cl[cl.length - 1].click(); return true; }
  return false;
}
window.addEventListener('popstate', (e) => {
  if ((e.state as { hmGuard?: number } | null)?.hmGuard) return; // 앞으로 가기로 다시 들어온 것
  if (!backArmed) return;
  backArmed = false;
  if (backTop()) { backArm(); return; }
  backExitUntil = Date.now() + 2200; // 이 사이에 한 번 더 누르면 정말 나간다
  toast(X132[lang()].backAgain);
  setTimeout(() => { backExitUntil = 0; backArm(); }, 2300); // 두 번째를 누르지 않았으면 다시 지킨다
});

// ───────────────────────── 135차 새 버전 알림 ─────────────────────────
// 같은 구역의 기기가 서로 다른 판이면 몹 · 경비병 나누기가 어긋난다 (옛 판은 경비병을 따로 세운다).
// 배포된 index.html의 게임 파일 이름이 지금 돌고 있는 것과 다르면: 창을 내렸다 20초 넘게 지나 돌아온 때는 곧장 다시 열고,
// 하는 중이면 위쪽 가운데에 작은 '새 버전 · 다시 열기'를 띄운다 (누르면 저장하고 다시 연다)
{
  const fileOf = (u: string) => u.split(/[?#]/)[0].split('/').pop() ?? '';
  const mine = fileOf((document.querySelector('script[type="module"][src*="assets/"]') as HTMLScriptElement | null)?.src ?? '');
  let newer = false, lastCheck = 0, hiddenAt = 0;
  const pill = document.createElement('button');
  pill.type = 'button'; pill.className = 'ver-pill'; pill.hidden = true;
  pill.onclick = (e) => { e.stopPropagation(); try { save(state); } catch { /* 무시 */ } location.reload(); };
  document.body.appendChild(pill);
  const showPill = () => { const L = X135[lang()]; pill.innerHTML = `<span>${L.newVer}</span><b>${L.newVerGo}</b>`; pill.hidden = false; };
  const check = async (): Promise<boolean> => {
    if (import.meta.env.DEV || !mine || newer) return newer;
    if (Date.now() - lastCheck < 60_000) return newer;
    lastCheck = Date.now();
    try {
      const html = await fetch(`./?vc=${Date.now()}`, { cache: 'no-store' }).then((r) => (r.ok ? r.text() : ''));
      const now = fileOf(html.match(/<script[^>]*type="module"[^>]*src="([^"]*assets\/[^"]+)"/)?.[1] ?? '');
      if (now && now !== mine) newer = true;
    } catch { /* 다음에 */ }
    return newer;
  };
  setInterval(() => { if (document.visibilityState === 'visible') void check().then((n) => { if (n && pill.hidden) showPill(); }); }, 10 * 60_000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') { hiddenAt = Date.now(); return; }
    const away = hiddenAt ? Date.now() - hiddenAt : 0;
    void check().then((n) => { if (!n) return; if (away > 20_000) { try { save(state); } catch { /* 무시 */ } location.reload(); } else if (pill.hidden) showPill(); });
  });
  setTimeout(() => void check().then((n) => { if (n) showPill(); }), 90_000);
}
const chatHeard = new Map<string, number[]>();
net.setChatHook((from, raw) => {
  const text = chatClean(raw);
  if (!text || !world) return;
  const now = Date.now(), hs = (chatHeard.get(from) ?? []).filter((x) => now - x < 20000); // 받는 쪽도 도배를 거른다 (고친 기기에서 쏟아 보내도)
  if ((hs.length && now - hs[hs.length - 1] < 800) || hs.length >= 8) return;
  hs.push(now); chatHeard.set(from, hs);
  if (!world.hasRemote(from)) return; // 이 구역에 보이는 사람의 말만
  world.chatSay(from, text);
  feed(text, 'chat', '', `${world.remoteName(from) || t().guestName} `);
});

// ───────────────────────── 대상 메뉴 · 일반 NPC 대화 · 알림 ─────────────────────────
function closeMenus() {
  document.querySelector('.target-menu')?.remove();
}

function openTargetMenu(title: string, sub: string, options: { label: string; danger?: boolean; act: () => void }[], x: number, y: number) {
  closeMenus();
  const el = document.createElement('div');
  el.className = 'target-menu';
  const h = document.createElement('div');
  h.className = 'tm-head';
  h.innerHTML = `<b></b><span></span>`;
  h.querySelector('b')!.textContent = title;
  h.querySelector('span')!.textContent = sub;
  el.appendChild(h);
  for (const o of options) {
    const b = document.createElement('button');
    b.textContent = wonify(o.label); // 126차: 어느 메뉴든 값은 그 도시 돈으로 (가게마다 바트로 뜨던 것)
    if (o.danger) b.className = 'danger';
    b.onclick = (e) => { e.stopPropagation(); el.remove(); o.act(); };
    el.appendChild(b);
  }
  document.body.appendChild(el);
  const r = el.getBoundingClientRect();
  el.style.left = `${Math.max(8, Math.min(window.innerWidth - r.width - 8, x - r.width / 2))}px`;
  el.style.top = `${Math.max(64, Math.min(window.innerHeight - r.height - 8, y - r.height - 6))}px`;
  setTimeout(() => {
    const off = (e: PointerEvent) => { if (!el.contains(e.target as Node)) { el.remove(); document.removeEventListener('pointerdown', off, true); } };
    document.addEventListener('pointerdown', off, true);
  }, 0);
}

/** 주요 인물이 아닌 사람과의 대화: 그림 없이 글상자만 */
async function npcSay(name: string, text: string, portrait?: PortraitSlot) {
  if (dlg.isOpen) return;
  dlg.open({ name, portrait });
  await dlg.say(text);
  dlg.close();
}
/** 128차 방파제의 다라: 처음엔 남편 이야기의 첫 줄 · 그 뒤로는 무작위 (바로 앞과 같은 말은 하지 않는다) */
let daraLast = -1;
async function daraTalk() {
  if (busy || dlg.isOpen) return;
  const X = X128[lang()], n = X.daraLines.length;
  let k = daraLast < 0 ? 0 : Math.floor(Math.random() * n);
  if (k === daraLast) k = (k + 1 + Math.floor(Math.random() * (n - 1))) % n;
  daraLast = k;
  busy = true;
  dlg.open({ name: X.daraName });
  await dlg.say(X.daraLines[k]);
  dlg.close(); busy = false;
}
/** 128차 천국의 왕자: 두 줄 · 130차: 대화를 마치고 셋에 하나꼴로 섬 끝에서 하늘로 뛰어내린다 (가까이 가면 혼자 말하는 독백은 world) */
let princeJumpForce = false;
async function princeTalk() {
  if (busy || dlg.isOpen) return;
  const X = X128[lang()];
  busy = true;
  dlg.open({ name: X.princeName });
  for (const line of X.princeLines) await dlg.say(line);
  dlg.close(); busy = false;
  if (princeJumpForce || Math.random() < 0.35) { princeJumpForce = false; setTimeout(() => world?.princeJump(), 900); } // 130차: 이야기를 마치고 셋에 하나꼴 — 섬 끝을 박차고 하늘로 뛰어내린다
}

/** 영격이 올랐다: 화면 가운데 금빛 글자 + 캐릭터 발밑 빛기둥 + 소리. 오른 만큼 능력치 점수가 생긴다 */
function rankUpShow(rank: number) {
  const L = t();
  sfx.rankUp();
  world?.rankUpFx();
  world?.setStats(stats(), rank, bornHp()); // 55차: 영격이 오르면 최대 체력도 조금
  if (world && scene === 'world') state.hp = hpTop();
  document.querySelector('.rankup')?.remove();
  const el = document.createElement('div');
  el.className = 'rankup';
  el.innerHTML = `<div class="ru-ray"></div><small></small><b></b><span></span>`;
  el.querySelector('small')!.textContent = L.rankUpTitle;
  el.querySelector('b')!.textContent = `${L.rank} ${rank}`;
  el.querySelector('span')!.textContent = L.rankUpSub.replace('{n}', String(POINTS_PER_RANK));
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => el.classList.add('out'), 2800);
  setTimeout(() => el.remove(), 3600);
  renderHud();
  hud.querySelector('.to-soul')?.classList.add('glow');
}

function toast(text: string, kind: '' | 'good' | 'evil' = '', minStay = 0) {
  text = wonify(text); // 32차: 서울이면 원화로
  let area = document.querySelector('.toasts');
  if (!area) { area = document.createElement('div'); area.className = 'toasts'; document.body.appendChild(area); }
  // 61차 후속: 같은 알림이 떠 있으면 또 쌓지 않는다 (화살이 없다 × 5 같은 것) — 떠 있는 것을 조금 더 머물게만
  const same = [...area.children].find((x) => x.textContent === text && !x.classList.contains('out')) as HTMLElement | undefined;
  if (same) { same.classList.remove('bump'); void same.offsetWidth; same.classList.add('bump'); return; }
  const el = document.createElement('div');
  el.className = `toast ${kind}`;
  el.textContent = text;
  area.appendChild(el);
  const stay = Math.max(minStay, Math.min(6500, 2400 + Math.max(0, [...text].length - 18) * 70)); // 59차: 긴 알림은 읽을 만큼 오래 (짧은 건 예전처럼 2.4초) · 161차 끼니 알림은 더 오래
  setTimeout(() => el.classList.add('out'), stay);
  setTimeout(() => el.remove(), stay + 600);
}

// ───────────────────────── 죽음과 심판 ─────────────────────────
/** 154차: 죽음의 이유를 화면 가운데 붉게 — 잠깐 떠 있다가 사라지고, 죽음 창은 그 뒤에 (같은 글이 한꺼번에 두 번 보이지 않게) */
function deathBanner(why: DeathWhy) {
  document.querySelector('.death-why')?.remove();
  const el = document.createElement('div');
  el.className = 'death-why';
  el.innerHTML = '<b></b>';
  el.querySelector('b')!.textContent = whyText(why);
  document.body.appendChild(el);
  setTimeout(() => el.classList.add('out'), 2700);
  setTimeout(() => el.remove(), 3600);
}
function showDeath(cause: 'car' | 'beaten' | 'hell' | 'suicide' | 'oremet' | 'starve', why?: DeathWhy) {
  bodyReset116(); // 116차: 일자리 · 피로 · 굶주림은 이 몸의 것
  if (realm() === 'border') { borderFall(); return; } // 114차: 경계에서 쓰러지면 현실에서 다시 태어난다
  if (state.crusade && inHell()) { void crusadeFall(); return; } // 45차: 정벌 중엔 한 번 쓰러지면 끝 — 노을과 천국으로
  if (cause === 'hell' || cause === 'suicide' || cause === 'oremet' || inHell()) { showHellDeath(cause === 'suicide' ? true : cause === 'oremet' ? 'oremet' : false, why); return; }
  if (cause === 'beaten') addRecord('d', 'r'); // 60차 3단계: 싸우다 죽은 기록 (이승)
  const L = t();
  closeMenus();
  document.querySelector('.bag-panel')?.remove();
  document.querySelector('.store-panel')?.remove();
  const d = state.deeds ?? { good: 0, evil: 0 };
  const j = judgeMe(d);
  const verdict = j.world === 'heaven' ? L.judgeHeaven : j.world === 'hell' ? L.judgeHell : L.judgeBorder; // 42차: 몇 층인지는 염소대왕이 말한다
  const el = document.createElement('div');
  el.className = 'death';
  // 169차: 짧게 — 죽음 사유 · 이번 생의 선행 · 악행(높은 쪽을 크게) · 어디로 가는지 · 사후세계로 가기 (돈 · 봉인 이야기는 다음 생에)
  el.innerHTML = `<div class="death-box"><h1></h1><div class="life-deeds"><div class="ld good"><b></b><span></span></div><div class="ld evil"><b></b><span></span></div></div><p class="verdict"></p><button class="primary"></button></div>`;
  const lost = Math.floor(state.wallet ?? 0), kept = Math.floor(bankTotal());
  ecoLog('spend', 'death', lost);
  state.estateDue = true; // 156차(3): 현실에서 죽었다 — 다시 태어날 때 은행 예금에서 윤회 상속세를 뗀다
  // 들고 있던 돈은 길에 흩어지고, 가방은 우주새에 봉인된다 (다음 생에 되찾는다)
  const sealed = seal('real');
  state.wallet = 0;
  const inside = world?.zone.interior;
  const here = inside ? { x: inside.from.out.i + 0.5, y: inside.from.out.j + 0.5 } : world?.netPos();
  dropInterior(); // 방에서 죽었으면 방은 버리고 거리로 돌아간다
  save(state);
  void kept; void sealed; // 169차: 죽음 창에서는 돈 · 봉인 이야기를 하지 않는다 (잃은 돈은 길에 흩어지고 가방은 우주새에 봉인되는 것은 그대로)
  const XD = X169d[lang()];
  el.querySelector('h1')!.textContent = why ? whyText(why) : cause === 'car' ? L.deathCar : cause === 'starve' ? L.deathStarve : cause === 'beaten' ? L.deathBeaten : L.deathTitle; // 죽음 사유
  if (why) el.classList.add('why');
  const lg = el.querySelector('.ld.good')!, le = el.querySelector('.ld.evil')!;
  lg.querySelector('b')!.textContent = fmtKarma(d.good); lg.querySelector('span')!.textContent = XD.good;
  le.querySelector('b')!.textContent = fmtKarma(d.evil); le.querySelector('span')!.textContent = XD.evil;
  if (d.good > d.evil) lg.classList.add('top'); else if (d.evil > d.good) le.classList.add('top'); // 선과 악 중 높은 쪽을 크게
  el.querySelector('.verdict')!.textContent = j.world === 'heaven' ? XD.toHeaven : j.world === 'hell' ? XD.toHell : XD.toBorder;
  void verdict;
  const btn = el.querySelector('button')!;
  btn.textContent = XD.go; // 169차: 어느 쪽이든 '사후세계로 가기'
  if (j.world === 'hell') {
    // 2단계: 지옥 1~3층이 열렸다. 더 깊은 층으로 떨어질 영혼은 지금 열린 가장 깊은 층으로
    // 42차: 세상이 회색으로 멈추고, 판초 악마 · 저승사자 · 짐승의 손 가운데 하나가 데려간다 → 글 한 줄 → 어둠 → 염소대왕의 방 바닥에서 깨어난다
    btn.onclick = () => {
      el.remove();
      const w = world;
      hud.hidden = true;
      const kind = Math.floor(Math.random() * 3) as 0 | 1 | 2;
      const pass = hellPassage(app, async () => { if (w) { w.passageStart(); await w.hellTake(kind); } }, pick(L.passHell));
      void pass.covered.then(() => { world?.revive(bodyLook()); passing = pass; void enterHell(j.floor, 'fall', { reason: 'death', want: j.floor }); });
    };
  } else if (j.world === 'border') {
    // 24차: 선악이 꼭 같은 영혼 — 귀신 대신 경계의 해변으로
    // 42차: 어디로도 가지 못한다 — 화면이 텔레비전처럼 꺼지고, 어둠 속 파도 소리, 해변에서 깨어난다 (글 없이)
    btn.onclick = () => {
      el.remove();
      hud.hidden = true;
      const pass = borderPassage(app);
      void pass.covered.then(async () => { world?.revive(bodyLook()); await enterBorder('zero', true); world?.wakeUp(2.4); void pass.done(); });
    };
    void here;
  } else {
    // 3단계: 천국이 열렸다. 쌓은 선행은 환생할 때 영혼 경험치로 돌려받는다 (환생관에게)
    // 42차: 몸 위로 빛기둥, 넋이 떠오른다 → 천국의 문이 활짝 열리고 → 하얗게 바랜다(글 한 줄) → 황색날개가 곁에 와 있다
    btn.onclick = () => {
      el.remove();
      state.heaven = { met: state.heaven?.met, greet: true, arrGood: d.good, again: !!state.heaven?.met }; // 138차: 눈뜨면 황색날개의 첫 대화 (지난 생에도 만났으면 again)
      setRealm('heaven');
      state.hp = hpTop();
      save(state);
      const w = world;
      hud.hidden = true;
      const pass = heavenPassage(app, async () => { if (w) { w.passageStart(); await w.soulRise(); } }, pick(L.passHeaven));
      void pass.covered.then(async () => {
        world?.revive(bodyLook());
        await enterWorld('door');
        hud.hidden = false;
        world?.ywMeet();
        await pass.done();
        setTimeout(() => ywArrivalTry(), 350); // 138차: 못 들었으면 1초마다 다시 (heaven 1초 틱)
      });
    };
  }
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
}

// ───────────────────────── 천국 (3단계) ─────────────────────────
function heavenAct(what: 'officer' | 'yellowwing' | 'shop' | 'assault' | 'subdued' | 'terrace' | 'taxi' | 'ceremony' | 'noeul' | 'lift' | 'scope') {
  if (what === 'assault') { heavenAssault(); return; } // 81차: 싸움 중에 오는 알림 — 대화 중이어도 받는다
  if (what === 'subdued') { void heavenSubdued(); return; }
  if (busy || dlg.isOpen) return;
  if (what === 'noeul') void talkToNoeul();
  else if (what === 'terrace') enterTerrace();
  else if (what === 'lift') void palaceLift(); // 90차 지붕 빌딩 승강기 → 환생 로비
  else if (what === 'scope') void telescopeView(); // 90차 전망대 망원경
  else if (what === 'taxi') talkToTaxi();
  else if (what === 'ceremony') talkToPreacher();
  else if (what === 'officer') talkToOfficer();
  else if (what === 'yellowwing') talkToYellowWing();
  else if (what === 'shop') enterShop(true); // 48차: 천국에서도 문이 열린다 — 황색날개의 가게
}
/**
 * 천국의 환생관 루엔 (구름 계단 위 환생의 테라스): 19차 — 천국에서 환생하는 혜택은 없다.
 * 천국을 떠나 다시 태어나겠다는 영혼은 드물다. 루엔은 의아해하고, 세 번에 걸쳐 온 힘으로 말린다.
 * 그래도 가겠다면 한숨을 쉬고 문을 연다 (가져가는 것도, 덤도 없다)
 */
async function talkToOfficer() {
  const L = t();
  busy = true;
  dlg.open({ name: L.officer, portrait: 'luen', exit: true });
  await dlg.say(L.offGreet);
  for (;;) {
    const exiled = !!state.hstrike?.exiled;
    const c0 = await dlg.choose(exiled ? [L.offAskRebirth, L.carryAsk, L.begBtn] : [L.offAskRebirth, L.carryAsk, L.offJustLook]);
    if (exiled && c0 === 2) { for (const line of L.begLines) await dlg.say(line); const hs = hstrike(); hs.exiled = false; hs.last = true; hs.n = 0; save(state); endTalk(); return; } // 53차: 용서를 빌면 천국에 남는다 (마지막 기회)
    if (c0 === 1) { await dlg.say(carryText(false)); continue; } // 44차
    if (c0 !== 0) { await dlg.say(L.offStay); dropped() || endTalk(); return; }
    break;
  }
  // 의아함
  await dlg.say(L.offPuzzled);
  // 설득 세 번: 천국에 있는 것 → 아래에 기다리는 것 → 영혼의 강등. 한 번이라도 '다시 생각해 보겠다'면 멈춘다
  for (const [plea, more] of L.offPleas as [string, string][]) {
    await dlg.say(plea);
    if (more) await dlg.say(more);
    const c = await dlg.choose([L.offInsist, L.offReconsider]);
    if (c !== 0) { await dlg.say(L.offRelief); dropped() || endTalk(); return; }
  }
  await dlg.say(L.offLast);
  const fin = await dlg.choose([L.offFinalGo, L.offReconsider]);
  if (fin !== 0) { await dlg.say(L.offRelief); dropped() || endTalk(); return; }
  await dlg.say(L.offSigh);
  if (dropped()) return;
  if (!(await prepareNextLife({ name: L.officer, portrait: 'luen', exit: true }, null))) return;
  // 37차: 선업의 값은 상담(prepareNextLife)에서 정해 다음 생에 쥐여 보낸다
  await dlg.say(L.phoneReturnHeaven); // 50차: 휴대폰은 반납
  await dlg.say(L.offSend);
  if (dropped()) { delete state.nextLife; save(state); return; }
  dlg.close();
  busy = false;
  shipThenRebirth(() => heavenRebirth(0));
}
// ───────────────────────── 122차 환생 특성 고르기 창 ─────────────────────────
/** 묶음(일 · 싸움 · 살아가는 법 · 영혼)마다 카드 — 하나를 누르면 아래 확인 단추가 그 이름으로. 닫으면 null */
function chooseTrait(o: { title: string; sub: string; ok: (d: TraitDef) => string; current?: string; note?: string }): Promise<TraitDef['key'] | null> {
  closeMenus();
  document.querySelector('.trait-panel')?.remove();
  const TT = TRAIT_TX[lang()], li = lang();
  const el = document.createElement('div');
  el.className = 'trait-panel shop-menu';
  el.innerHTML = `<div class="menu-head"><b></b><button class="menu-close">✕</button></div><p class="tr-sub"></p><p class="tr-note"></p><div class="tr-list"></div><div class="tr-foot"><button class="primary tr-go"></button></div>`;
  el.querySelector('.menu-head b')!.textContent = o.title;
  el.querySelector('.tr-sub')!.textContent = o.sub;
  const nt = el.querySelector('.tr-note') as HTMLElement; nt.textContent = o.note ?? ''; nt.hidden = !o.note;
  const list = el.querySelector('.tr-list')!, go = el.querySelector('.tr-go') as HTMLButtonElement;
  let sel: TraitDef | null = null;
  const cards = new Map<string, HTMLButtonElement>();
  const draw = () => {
    for (const [k, b] of cards) b.classList.toggle('on', k === sel?.key);
    go.disabled = !sel;
    go.textContent = sel ? o.ok(sel) : TT.choosePick; // 고른 카드는 빛으로 보인다 — 설명을 아래에 다시 적지 않는다 (단추에 이름만)
  };
  for (const g of ['work', 'fight', 'life', 'soul'] as const) {
    const h = document.createElement('h4'); h.className = 'tr-group'; h.textContent = TT.groups[g]; list.appendChild(h);
    const grid = document.createElement('div'); grid.className = 'tr-grid'; list.appendChild(grid);
    for (const d of TRAITS.filter((x) => x.group === g)) {
      const b = document.createElement('button');
      b.className = `tr-card tone-${d.tone}${d.key === o.current ? ' cur' : ''}`;
      b.innerHTML = '<span class="tr-pip"></span><b></b><small></small><em></em>';
      b.querySelector('b')!.textContent = d.name[li];
      b.querySelector('small')!.textContent = d.desc[li];
      b.querySelector('em')!.textContent = TT.tones[d.tone]; // 체력 폭은 설명 글에 이미 있다 — 한 번만
      b.title = `${d.name[li]} · ${TT.tones[d.tone]}`;
      b.onclick = () => { sel = d; draw(); };
      cards.set(d.key, b); grid.appendChild(b);
    }
  }
  draw();
  document.body.appendChild(el);
  return new Promise((res) => {
    let done = false;
    const finish = (k: TraitDef['key'] | null) => { if (done) return; done = true; mo.disconnect(); el.remove(); res(k); };
    (el.querySelector('.menu-close') as HTMLButtonElement).onclick = () => finish(null);
    go.onclick = () => { if (sel) finish(sel.key); };
    const mo = new MutationObserver(() => { if (!el.isConnected) finish(null); });
    mo.observe(document.body, { childList: true });
  });
}
// ───────────────────────── 26차: 다음 생 상담 ─────────────────────────
/**
 * 환생하기로 한 영혼과 상담하는 이(루엔·파샤르·할아버지·불다)가 다음 생을 미리 정한다:
 * 처음 모습의 운(우비·환자복·아이·앵무새 옷·광채)을 뽑고 그 위에서 몸을 고른 뒤, 도시를 묻고, 선업만큼의 돈을 그 도시의 돈으로 쥐여 보낸다.
 * 37차: 선업으로 물건을 사던 것은 없앴다 (돈으로만) · 도시는 몸 고르기 창이 아니라 대화의 선택지로 묻는다
 */
async function prepareNextLife(who: { name: string; portrait: PortraitSlot; exit?: boolean }, fixedRegion: string | null): Promise<boolean> {
  const L = t();
  const kind = rollArrival();
  const arr = arrivalLook(kind);
  await dlg.say(L.nlLook);
  if (dropped()) return false;
  dlg.close();
  const start: Look = { ...arr, child: false, outfit: arr.outfit ?? 'casual' };
  const outfits: Outfit[] = ['casual', ...(arr.outfit && arr.outfit !== 'casual' ? [arr.outfit] : [])];
  world?.setLook(start); // 고르는 동안은 다음 생의 몸으로 보인다
  const res = await chooseBody(L.nlLookTitle, L.nlLookConfirm, start, { outfits, cancel: L.nlCancel, ...natPanel(start) }); // 98차: 다음 생의 국적 · 처음 옷도 이 창에서
  world?.setLook(bodyLook()); // 지금의 몸은 떠나기 전까지 그대로
  if (res.cancelled) { endTalk(); toast(L.nlCancelled); return false; } // 34차: 몸 고르기에서 그만두면 상담도 끝 (아무것도 정하지 않는다)
  dlg.open(who);
  let region = fixedRegion;
  const natNext = res.pick?.nation ?? state.nation ?? deviceNation();
  if (!region) {
    // 98차: 모국 도시가 있으면 그 도시가 먼저 ('모국' 표시) — 다른 도시를 고르면 그곳에서 외국인으로 산다
    await dlg.say(L.nlCityAsk);
    const home = nationById(natNext)?.home;
    const cities = (['bkk', 'seoul'] as const).slice().sort((a, b) => Number(b === home) - Number(a === home));
    const c = await dlg.choose(cities.map((k) => (k === home ? L.nlCityHome.replace('{city}', L.regions[k]) : L.regions[k])));
    if (c < 0 || c >= cities.length || dropped()) return false;
    region = cities[c];
  } else await dlg.say(L.nlCityFixed.replace('{city}', (L.regions as Record<string, string>)[region] ?? region));
  // 122차 다음 생의 특성: 천국에서는 고른다 · 지옥은 파샤르에게 산 것(없으면 주사위) · 경계는 주사위
  const TT = TRAIT_TX[lang()];
  let nextTrait: string | undefined;
  if (realm() === 'heaven') {
    dlg.close();
    const k = await chooseTrait({ title: TT.chooseTitle, sub: TT.chooseSub, ok: (d) => TT.chooseOk.replace('{t}', d.name[lang()]), current: trait() });
    if (!k) { endTalk(); toast(L.nlCancelled); return false; }
    nextTrait = k;
    dlg.open(who);
    await dlg.say(TT.chosen.replace('{t}', traitName(k)));
    if (dropped()) return false;
  } else if (isTrait(state.traitBuy)) { nextTrait = state.traitBuy; await dlg.say(TT.chosen.replace('{t}', traitName(state.traitBuy))); }
  else await dlg.say(TT.random);
  const good = state.deeds?.good ?? 0;
  const cash = goodCash();
  if (realm() !== 'hell') await dlg.say(cash > 0 ? L.nlCash.replace('{g}', fmtKarma(good)).replace('{a}', cashText(cash, region)) : L.nlCashNone); // 103차: 지옥에서는 선업을 말하지 않는다
  state.nextLife = { kind, look: res.look, region, bag: {}, cash, nation: natNext, wear: { top: res.pick?.top, legs: res.pick?.legs }, trait: nextTrait };
  save(state);
  return true;
}

/** 24차: 환생은 우주왕복선으로 — 걸어가 타고, 떠오르면 아래 세상으로 */
async function shipThenRebirth(go: () => void) {
  busy = true;
  toast(t().shipBoard);
  await world?.boardShip();
  const fx = worldFade('heaven', false);
  fx.covered.then(() => { busy = false; go(); fx.done(); });
}
/** 24차: 가끔 루엔·파샤르 대신 앉아 있는 안경 쓴 할아버지. 설득하지 않는다 — 우주선을 가리킬 뿐 */
/** 123차: 지옥 할아버지가 '불허'라고 한 방 (같은 방에서 다시 말을 걸면 시스템 오류) */
let gpDenied: WorldScene | null = null;
async function talkToGrandpa(hell: boolean) {
  const L = t();
  if (busy) return;
  busy = true;
  const B = LB[lang()];
  dlg.open({ name: L.grandpaName, portrait: 'grandpa', exit: true });
  // 123차: 할아버지는 경어로 짧게 — 만날 때마다 한마디, 말리지 않는다. 지옥의 '불허' 장난은 대화를 끊고, 다시 말을 걸면 시스템 오류였다며 들여보낸다
  if (hell && gpDenied === world) { gpDenied = null; await dlg.say(B.gpDenyAfter); }
  else {
    const line = pick(hell ? [...B.gpHell, B.gpDeny] : B.gpHeaven);
    await dlg.say(line);
    if (hell && line === B.gpDeny) { gpDenied = world; dropped() || endTalk(); return; }
  }
  if (dlg.cancelled) { dropped() || endTalk(); return; }
  if (hell && trait() === 'cosmictrash' && (hellState().died ?? 0) < TRASH_DEATHS) { await dlg.say(B.gpTrash.replace('{n}', String(Math.floor(hellState().died ?? 0)))); dropped() || endTalk(); return; }
  for (;;) {
    const c = await dlg.choose([B.gpGo, L.carryAsk, B.gpWait]);
    if (c === 1) { await dlg.say(carryText(hell)); continue; } // 44차
    if (c !== 0) { await dlg.say(B.gpStay); dropped() || endTalk(); return; }
    break;
  }
  {
    const ratio0 = Math.round(evilRatio(state.deeds ?? { good: 0, evil: 0 }) ?? 100);
    if (!(await prepareNextLife({ name: L.grandpaName, portrait: 'grandpa', exit: true }, hell && ratio0 >= 100 ? (Math.random() < 0.5 ? 'seoul' : 'bkk') : null))) return;
  }
  // 33차: 지옥에선 파샤르와 같은 환전 (업만큼 · 형편없는 값), 천국에선 선업의 값
  const x = hell ? await rebirthExchange() : null;
  if (dropped() || (hell && !x)) { delete state.nextLife; save(state); return; }
  await dlg.say(B.gpBye);
  if (dropped()) { delete state.nextLife; save(state); return; }
  dlg.close();
  busy = false;
  if (!hell) { shipThenRebirth(() => heavenRebirth(0)); return; }
  shipThenRebirth(() => payRebirthExchange(x ?? { n: 0, cash: 0 }));
}
/** 33차: 천국에서 환생 — 선업의 값을 쥐고 태어난다 */
function heavenRebirth(bonus: number) {
  if (bonus > 0) ecoLog('earn', 'bonus', bonus);
  rebirthFrom('heaven', bonus);
  if (bonus > 0) setTimeout(() => toast(t().heavenBonusToast.replace('{a}', cashText(bonus, seoulCash())), 'good'), 600);
}
/** 21차: 안내천사가 따라다니는가 — 처음 온 영혼이 천국에 익숙해질 때까지 (종교행사에 한 번 다녀오면 끝, 따돌리면 멈춘다) */
function ywShouldFollow() {
  return realm() === 'heaven' && !state.heaven?.ywLost; // 43차: 천국에 올 때마다 따라다닌다 (익숙해져도)
}
const pick = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];
/** 셋을 겹치지 않게 고른다 */
function pickN<T>(a: readonly T[], n: number): T[] {
  const b = [...a];
  for (let k = b.length - 1; k > 0; k--) { const r = Math.floor(Math.random() * (k + 1)); [b[k], b[r]] = [b[r], b[k]]; }
  return b.slice(0, n);
}
/**
 * 황색날개: 미스 황과 같은 얼굴이지만 스스로는 다른 사람이라 여긴다. 21차 — 천국의 안내천사.
 * 처음 온 영혼 곁을 따라다니며 규칙을 일러 준다 (종교행사는 필수 · 사람이 천사를 사랑하면 벌은 천사가). 환생을 물으면 의아해하며 말린다. 루엔이 어디 있는지 알려 준다
 */
const HEAVEN_GIFTS = ['water', 'cola', 'choco', 'chips', 'bandage'];
/** 48차: 황색날개의 가게 — 길 위에서도 펼친다 (사기 · 팔기, 천국 돈) */
async function ywShopLoop() {
  const L = t();
  await dlg.say(pick(L.ywShopGreet));
  let tab: ShopTab = 'goods';
  for (;;) {
    const picked = await pickItem(false, tab, true);
    if (!picked) break;
    tab = picked.tab;
    const it = picked.it, name = it.name[lang()];
    if (picked.sell) {
      const unit = sellPrice(it), have = sellFree(it.key);
      if (have <= 0) continue;
      const n = await askQty(sellShow(it), unit, have, 'sell'); // 130차: 하나여도 한 번 묻는다
      if (n <= 0 || sellFree(it.key) < n) continue;
      sellTake(it.key, n);
      state.wallet = (state.wallet ?? 0) + unit * n;
      ecoLog('earn', 'sell', unit * n);
      save(state); renderHud(); renderQuick();
      await dlg.say(L.sold.replace('{item}', sellShow(it).name[lang()]).replace('{n}', String(n)).replace('{p}', priceText(unit * n, false)));
      continue;
    }
    if ((state.wallet ?? 0) < it.price) { await dlg.say(L.ywShopNoMoney); continue; }
    const most = Math.min(it.cat === 'armor' ? 9 : 99, Math.floor((state.wallet ?? 0) / it.price));
    const n = needsConfirm(it) ? await askQty(it, it.price, most, 'buy') : 1;
    if (n <= 0) continue;
    if (n === 1) await dlg.say((it.cat === 'armor' ? L.ywShopPickArmor : L.ywShopPickGoods).replace('{item}', name).replace('{iyo}', iyo(name)));
    state.wallet = (state.wallet ?? 0) - it.price * n;
    ecoLog('spend', 'shop', it.price * n);
    for (let k = 0; k < n; k++) addToBag(it);
    save(state); renderHud(); renderQuick();
    await dlg.say(n > 1 ? L.boughtN.replace('{item}', name).replace('{n}', String(n)) : L.bought.replace('{item}', name));
  }
}
/**
 * 138차 천국에서 눈뜬 뒤 황색날개의 첫 대화 (사용자 대본) — 죽어서 천국에 올 때마다. 이름 · 지난 생 선업 · 네/아니요 · 휴대전화 · 집 · 은행 · 예배 시각.
 * 지난 생에도 만났던 영혼이면 황색날개가 잠깐 얼굴을 들여다본다 (지문 한 줄)
 */
async function ywArrivalTalk() {
  const X = X138[lang()].arrive, acc = net.account(), name = acc?.name || acc?.username || '';
  const g = fmtKarma(state.heaven?.arrGood ?? state.deeds?.good ?? 0);
  if (state.heaven?.again) await dlg.say(X.again);
  await dlg.say(X.wake);
  await dlg.say((name ? X.score : X.scoreAnon).replace('{name}', name).replace('{g}', g));
  await dlg.say(X.intro);
  await dlg.say(X.plan);
  await dlg.say(X.ask);
  const c = await dlg.choose([X.yes, X.no]);
  if (c === 0) { await dlg.say(X.yesReply); await dlg.say(X.yesSmile); }
  else await dlg.say(X.noReply);
  await dlg.say(X.phone);
  await dlg.say(X.house);
  await dlg.say(X.where);
  await dlg.say((name ? X154[lang()].bye : X154[lang()].byeAnon).replace('{name}', name)); // 154차: 12일마다 · 하루 종일
  state.heaven = { ...state.heaven, met: true, greet: false };
  save(state);
  toast(X.phoneToast);
}
/** 138차: 첫 대화를 아직 못 들었으면 — 한가할 때 황색날개가 곁에 와서 시작한다 (창을 닫았다 다시 열어도 이어서) */
function ywArrivalTry() {
  if (!state.heaven?.greet || realm() !== 'heaven' || !world || scene !== 'world' || busy || dlg.isOpen || judging || svc || svcGoing) return;
  if (world.zone.interior || state.crusade || state.hstrike?.prison || ywAwayNow() || world.leaping) return;
  if (!world.ywMeet()) return;
  void talkToYellowWing();
}
/** 138차: 두 번째 대화부터의 한마디 — 늘 하는 말에 그때 맞는 말(예배 전후 · 밤 · 아직 낯섦 · 다정했던 뒤 · 다시 온 영혼)을 두 배로 섞는다. 같은 말 연달아 없이 */
let ywLast = '';
function ywLine(): string {
  const T = X138[lang()].talk, h = state.heaven ?? {}, { h: hr, day } = gameClock();
  const pool = [...T.base];
  const add = (a: string[]) => { pool.push(...a, ...a); };
  if (svcDoneToday()) add(T.post);
  else if (day === WORSHIP_DAY - 1 || day === WORSHIP_DAY) add(T.pre); // 154차: 예배일 전날 · 예배일
  if (hr >= 22 || hr < 5) add(T.night);
  if (!h.rites) add(T.fresh);
  if ((h.praise ?? 0) + (h.gifts ?? 0) > 0) add(T.fond);
  if (h.again) add(T.again);
  const left = pool.filter((x) => x !== ywLast);
  ywLast = pick(left.length ? left : pool);
  return ywLast.replace('{t}', svcLeftSay());
}
async function talkToYellowWing() {
  const L = t();
  let jealous = false;
  busy = true;
  dlg.open({ name: L.yellowWing, portrait: 'yellow-wing' });
  if (state.heaven?.greet || !state.heaven?.met) { await ywArrivalTalk(); dlg.close(); busy = false; renderHud(); return; } // 138차: 천국에서 눈뜬 뒤 첫 대화 — 황색날개가 일방적으로 (메뉴 없이)
  else if (state.hstrike?.ywTell && !ywAwayNow()) { for (const line of L.ywPunished) await dlg.say(line); state.hstrike.ywTell = false; save(state); } // 53차: 하루 자리를 비운 까닭 (쓰레기장 청소 징벌)
  else await dlg.say(ywLine()); // 138차: 때와 사이에 따라 고르는 한마디
  for (;;) {
    const M = L.ywMenu;
    const M2 = L.ywMenu2;
    const isle = world?.zone.interior?.kind === 'cloudisle';
    const opts: [string, string][] = isle ? [['shop', L.ywShopOpen], ['back', M2.back], ['praise', M2.praise], ['present', M2.present], ['angels', M2.angels]] : [['shop', L.ywShopOpen], ['home', M2.home], ['praise', M2.praise], ['present', M2.present], ['rebirth', M.rebirth], ['luen', M.luen], ['rules', M.rules], ['angels', M2.angels], ['gift', M.gift]]; // 48차: 황색날개는 어디서든 가게를 연다
    if (!isle) opts.push(['dir', L.askDirBtn]); // 53차: 길 묻기 (가게 · 은행 · 우체국 · 호텔 · 오락실)
    if (!isle) opts.push(state.heaven?.ywLost ? ['follow', M.follow] : ['alone', M.alone]);
    opts.push(['bye', M.bye]);
    const c = opts[await dlg.choose(opts.map((o) => o[1]))]?.[0] ?? 'bye';
    if (c === 'bye') break;
    if (c === 'dir') { await heavenDirections('yw'); continue; }
    // 46차: 칭찬 · 선물 (그러면 어디선가 노을이 칼을 뽑는다) · 천사의 품계 · 구름 위의 집
    if (c === 'praise') {
      const k = await dlg.choose([...L.ywPraise, L.ywNo]);
      if (k >= 0 && k < L.ywPraise.length) { await dlg.say(L.ywPraiseReply[k]); state.heaven = { ...state.heaven, praise: (state.heaven?.praise ?? 0) + 1 }; save(state); jealous = true; }
      continue;
    }
    if (c === 'present') {
      const own = Object.keys(state.bag ?? {}).filter((k) => (state.bag![k] ?? 0) > 0 && !Object.values(state.equip ?? {}).includes(k)).map(itemByKey).filter((it) => it && it.price > 0).slice(0, 6);
      if (!own.length) { await dlg.say(L.ywGiveNone); continue; }
      await dlg.say(L.ywGiveAsk);
      const k = await dlg.choose([...own.map((it) => it.name[lang()]), L.ywNo]);
      if (k >= 0 && k < own.length) {
        const it = own[k];
        state.bag![it.key] = Math.max(0, (state.bag![it.key] ?? 1) - 1);
        state.heaven = { ...state.heaven, gifts: (state.heaven?.gifts ?? 0) + 1 };
        save(state); renderQuick();
        await dlg.say(L.ywGiveReply.replace('{item}', it.name[lang()]));
        jealous = true;
      }
      continue;
    }
    if (c === 'shop') { await ywShopLoop(); continue; }
    if (c === 'angels') { for (const line of L.ywAngels) await dlg.say(line); continue; }
    if (c === 'home') {
      for (const line of state.heaven?.homeSeen ? [L.ywHomeGo] : L.ywHomeFirst) await dlg.say(line);
      dlg.close(); busy = false;
      if (jealous) world?.noeulProwl(40);
      void flyHome();
      return;
    }
    if (c === 'back') { await dlg.say(L.ywBackGo); dlg.close(); busy = false; void flyBack(); return; }
    if (c === 'rebirth') {
      await dlg.say(pick(L.ywRebirthPuzzled));
      for (const line of pickN(L.ywRebirthPleas, 3)) await dlg.say(line);
      await dlg.say(L.ywRebirthEnd);
    } else if (c === 'luen') {
      if (world?.guideStair()) await dlg.say(L.ywLuenHere);
      else {
        const here = ZONE_IDS.indexOf(world?.zone.id ?? homeZone()), end = ZONE_IDS.length - 1; // 26차: 루엔은 동쪽 끝
        await dlg.say(L.ywLuenFar.replace('{dir}', here < end ? L.dirs.e : L.dirs.w));
      }
    } else if (c === 'rules') {
      for (const [k, line] of L.ywRules.entries()) await dlg.say((k === 1 ? X154[lang()].rule1 : line).replace('{t}', svcLeftSay())); // 138차: 첫째 규칙은 바뀐 예배 방식으로 · 154차 12일마다
    } else if (c === 'gift') {
      await dlg.say(X138[lang()].giftGreet); // 138차: 천국은 모두 유료 — '여기선 다 공짜'가 맞지 않았다
      const gifts = HEAVEN_GIFTS.map((k) => ITEMS.find((i) => i.key === k)!).filter(Boolean);
      const g = await dlg.choose([...gifts.map((i) => i.name[lang()]), L.ywNo]);
      if (g < gifts.length) {
        const it = gifts[g];
        state.bag ??= {};
        state.bag[it.key] = (state.bag[it.key] ?? 0) + 1;
        save(state);
        await dlg.say(L.ywGot.replace('{item}', it.name[lang()]));
      }
    } else if (c === 'alone') {
      // 43차: 행사에 다녀온 영혼이면 이번 걸음만은 놓아준다 (다음에 천국에 오면 다시 따라온다)
      if (state.heaven?.adapted) { state.heaven = { ...state.heaven, ywLost: true }; save(state); world?.setYwFollow(false); await dlg.say(L.ywAloneOk); }
      else await dlg.say(L.ywAlone);
    } else if (c === 'follow') {
      state.heaven = { ...state.heaven, ywLost: false };
      save(state);
      world?.setYwFollow(true);
      await dlg.say(L.ywFollowAgain);
    }
  }
  dlg.close();
  busy = false;
  renderHud();
  if (jealous) world?.noeulProwl(40); // 46차: 황색날개에게 다정했다 — 노을이 칼을 뽑고 어슬렁거린다
}
/** 21차: 천국의 음식 — 가게 앞 천사와 따라다니는 요리사가 권한다. 공짜, 맛있다, 아무 효과도 없다 */
async function heavenFood(from: string, cart?: 'manna' | 'cotton' | 'fruit') {
  if (busy || dlg.isOpen) return;
  const L = t();
  busy = true;
  dlg.open({ name: from });
  await dlg.say(pick(cart ? L.hcartOffer : L.heavenFoodOffer)); // 52차 후속: 수레 천사는 수레에 실린 것만 권한다
  const X = X139[lang()], drink = pick(X.drinks); // 139차: 천국의 술 한 가지도 함께 권한다
  const dishes = [...pickN(cart ? L.hcartMenus[cart] : L.heavenDishes, 3), drink];
  const c = await dlg.choose([...dishes, L.heavenFoodNo]);
  if (c >= 0 && c < dishes.length) {
    chime();
    const booze = c === dishes.length - 1;
    await dlg.say((booze ? X.drank : X.ate).replace('{food}', dishes[c]));
    dlg.close(); busy = false;
    heavenJoy(booze ? 'booze' : 'food');
    return;
  }
  await dlg.say(L.heavenFoodBye);
  dlg.close();
  busy = false;
}
/**
 * 43차 천국의 신앙 감시자 노을: 유내와 똑같은 얼굴의 천사. 황색날개와 나를 의심하고, 가끔은 종교행사에 가라고 명령한다.
 * 처음엔 제 소개, 그다음엔 의심 한두 마디 — 셋에 하나는 명령 (가면 행사, 안 가면 기록해 둔다는 말)
 */
async function talkToNoeul() {
  const L = t();
  busy = true;
  dlg.open({ name: L.noeulName, portrait: 'noeul', exit: true }); // 44차: 관리자 칸 '노을'
  if (!state.heaven?.noeulMet) {
    state.heaven = { ...state.heaven, noeulMet: true }; save(state);
    for (const line of L.noeulFirst) await dlg.say(line);
  } else {
    await dlg.say(pick(L.noeulSuspect));
    if (Math.random() < 0.3) await dlg.say(pick(L.noeulSuspect2));
  }
  // 46차: 예배 시간이면 명령, 아니면 오늘 예배 시간을 일러 둔다
  if (svcInWindow() && !svcDoneToday()) {
    await dlg.say(pick(L.noeulOrder));
    const c = await dlg.choose([L.ceremonyJoin, L.noeulRefuse]);
    if (c !== 0) { await dlg.say(pick(L.noeulNoted)); dropped() || endTalk(); return; }
    const kind = svcPlanToday().kind; // 138차: 성소는 그날 정한 곳
    await dlg.say(X138[lang()].svcTodayNoeul[kind]);
    dlg.close();
    busy = false;
    await svcGo(kind);
    return;
  }
  if (!svcDoneToday() && (Math.random() < 0.34 || !state.heaven?.rites)) await dlg.say(X154[lang()].noeulTell.replace('{t}', svcLeftSay()));
  // 45차: 지옥 정벌 — 노을에게 묻는다. 천국의 무기고도 노을이 지킨다
  for (;;) {
    if (dropped()) return;
    const c = await dlg.choose([L.crusadeAskBtn, L.noeulArmoryBtn, L.askDirBtn, L.noeulBye]);
    if (c === 1) { dlg.close(); busy = false; openHeavenArmory(); return; }
    if (c === 2) { await heavenDirections('noeul'); continue; } // 53차: 길 묻기 (지붕 빌딩 · 성소 · 우주센터 · 쓰레기장)
    if (c !== 0) break;
    const gap = (state.crusadeLast ?? 0) + CRUSADE_GAP_MS - Date.now();
    if (gap > 0 && !location.search.includes('crusadeFree')) { await dlg.say(pick(L.crusadeExcuse)); toast(L.crusadeExcuseWhen.replace('{m}', String(Math.max(1, Math.ceil(gap / 60000))))); continue; } // 61차 후속: 현실 한 시간에 한 번 — 그 사이엔 노을이 핑계를 댄다
    await dlg.say(L.crusadeOffer);
    const c2 = await dlg.choose([L.crusadeJoin, L.crusadeRulesBtn, L.crusadeLater]);
    if (c2 === 1) { for (const line of L.crusadeRules) await dlg.say(line); continue; }
    if (c2 !== 0) { await dlg.say(pick(L.crusadeLaterLine)); continue; }
    const floors = Array.from({ length: OPEN_FLOORS }, (_, k) => k + 1);
    const c3 = await dlg.choose([...floors.map((f) => L.crusadeFloor.replace('{n}', String(f)).replace('{name}', floorDef(f).name[lang()])), L.crusadeLater]);
    if (c3 < 0 || c3 >= floors.length) continue;
    if (!state.equip?.weapon || !itemByKey(state.equip.weapon)?.heaven) await dlg.say(L.crusadeNoWeapon); // 천국 무기 없이 가면 맨주먹
    await dlg.say(L.crusadeGo.replace('{n}', String(floors[c3])));
    dlg.close();
    busy = false;
    void startCrusade(floors[c3]);
    return;
  }
  dropped() || endTalk();
}

// ───────────────────────── 45차: 노을과 지옥 정벌 ─────────────────────────
/** 천국의 무기고 (노을): 천국 돈으로 천국의 무기·방어구 — 천국과 지옥 정벌에서만 든다 */
function openHeavenArmory() {
  closeMenus();
  document.querySelector('.store-panel')?.remove();
  const L = t();
  const el = document.createElement('div');
  el.className = 'store-panel shop-menu';
  el.innerHTML = `<div class="menu-head"><b></b><button class="menu-close">✕</button></div><p class="store-line"></p><div class="menu-list"></div>`;
  el.querySelector('.menu-head b')!.textContent = L.noeulArmory;
  el.querySelector('.store-line')!.textContent = L.noeulArmoryLine;
  (el.querySelector('.menu-close') as HTMLButtonElement).onclick = () => el.remove();
  const list = el.querySelector('.menu-list')!;
  // 48차: 천국에서 산 것은 천국에서 판다 — 노을의 무기고에도 '팔기'
  let selling = false;
  const tabs = document.createElement('div'); tabs.className = 'menu-tabs';
  el.querySelector('.menu-head')!.prepend(tabs);
  el.querySelector('.menu-head b')!.remove();
  const draw = () => {
    list.innerHTML = '';
    tabs.innerHTML = '';
    for (const [v, label] of [[false, L.noeulArmory], [true, L.tabSell]] as const) { const b = document.createElement('button'); b.textContent = label; b.className = (selling === v ? 'on' : '') + (v ? ' sell' : ''); b.onclick = () => { selling = v; draw(); }; tabs.appendChild(b); }
    if (selling) {
      const mine = sellable(false);
      if (!mine.length) { const p = document.createElement('p'); p.className = 'bag-empty'; p.textContent = L.sellNothing; list.appendChild(p); }
      for (const it of mine) {
        if (sellFree(it.key) <= 0) continue;
        const unit = sellPrice(it);
        const row = itemRow(sellShow(it), `${sellTag(it, sellFree(it.key))} · ${priceText(unit, false)}`, async () => {
          const have = sellFree(it.key); if (have <= 0) return;
          const n = await askQty(sellShow(it), unit, have, 'sell'); // 130차: 하나여도 한 번 묻는다
          if (n <= 0 || sellFree(it.key) < n) return;
          sellTake(it.key, n);
          state.wallet = (state.wallet ?? 0) + unit * n;
          ecoLog('earn', 'sell', unit * n);
          save(state); renderHud(); renderQuick();
          toast(L.sold.replace('{item}', sellShow(it).name[lang()]).replace('{n}', String(n)).replace('{p}', priceText(unit * n, false)), 'good');
          draw();
        });
        const tag = document.createElement('span'); tag.className = 'act'; tag.textContent = L.sellBtn; row.appendChild(tag); row.classList.add('has-act');
        list.appendChild(row);
      }
      if (mine.length) wornNote(list, 'sell', false); // 105차
      return;
    }
    for (const it of ITEMS.filter((x) => x.store === 'heaven')) {
      const row = itemRow(it, priceText(it.price, false), async () => {
        if ((state.wallet ?? 0) < it.price) { toast(L.noMoney); return; }
        const n = await askQty(it, it.price, Math.min(9, Math.floor((state.wallet ?? 0) / it.price)), 'buy');
        if (n <= 0 || (state.wallet ?? 0) < it.price * n) return;
        state.wallet = (state.wallet ?? 0) - it.price * n;
        ecoLog('spend', 'shop', it.price * n);
        for (let k = 0; k < n; k++) addToBag(it);
        save(state); renderHud(); renderQuick();
        toast(L.bought.replace('{item}', it.name[lang()]).replace('{n}', String(n)), 'good');
        draw();
      }, (state.wallet ?? 0) < it.price);
      list.appendChild(row);
    }
  };
  draw();
  panelAt(el);
}
/** 정벌을 떠난다: 천국을 잠시 비우고 고른 층으로 (지옥 노전 · 진행은 따로 두었다가 돌아오면 되돌린다) */
async function startCrusade(floor: number) {
  const h = hellState();
  state.crusade = { floor, at: Date.now(), got: {}, kills: 0, snap: JSON.parse(JSON.stringify(h)), exp0: (state.soul?.exp ?? 0), rank0: state.soul?.rank ?? 1 };
  state.crusadeLast = Date.now();
  h.notes = 0;
  state.hp = hpTop();
  save(state);
  const fx = worldFade('heaven', false);
  await fx.covered;
  await enterHell(floor, 'crusade');
  fx.done();
}
/** 정벌 중 쓰러졌다: 노을이 안고 천국으로 날아오른다 */
async function crusadeFall() {
  const L = t();
  closeMenus();
  document.querySelector('.bag-panel')?.remove();
  toast(L.crusadeFallToast, 'evil');
  await sleepMs(1400);
  await endCrusade('fall');
}
/** 61차 후속: 노을이 나를 데리고 강제로 돌아간다 — 쓰러지기 직전 · 염소대왕 · 사도에게 밀려서 */
let crusadeForcing = false;
async function crusadeForced(why: 'hurt' | 'gk' | 'apostle') {
  if (!state.crusade || crusadeForcing) return;
  crusadeForcing = true;
  try {
    if (dlg.isOpen) dlg.close();
    busy = false;
    closeMenus();
    document.querySelector('.bag-panel')?.remove();
    document.querySelector('.store-panel')?.remove();
    await endCrusade(why);
  } finally { crusadeForcing = false; }
}
/** 정벌 중 노을에게 말을 걸면: 돌아가자 / 계속 */
async function crusadeTalk() {
  if (busy || dlg.isOpen || !state.crusade) return;
  const L = t();
  busy = true;
  dlg.open({ name: L.noeulName, portrait: 'noeul', exit: true });
  await dlg.say(pick(L.crusadeMid));
  const c = await dlg.choose([L.crusadeReturn, L.crusadeStay]);
  if (c === 0 && !dlg.cancelled) { await dlg.say(L.crusadeReturnLine); dlg.close(); busy = false; void endCrusade('recall'); return; }
  dropped() || endTalk();
}
/** 정벌을 마친다: 얻은 지옥 물건은 유황새 우리로 · 번 노전은 지옥 은행으로 · 지옥 진행은 떠나기 전 그대로 */
async function endCrusade(why: 'recall' | 'fall' | 'hurt' | 'gk' | 'apostle') {
  const cr = state.crusade;
  if (!cr) return;
  const L = t();
  const h = hellState();
  const snap0 = cr.snap as typeof h;
  const earned = Math.max(0, Math.floor(h.notes + (h.bank ?? 0) - (snap0.bank ?? 0))); // 61차 후속: 정벌 중 지옥 은행에 미리 맡긴 노전도 함께 (전에는 맡긴 만큼 사라졌다)
  const sent: string[] = [];
  const v = ((state.vault ??= {}).hell ??= { bag: {}, ammo: 0 });
  for (const [k, n] of Object.entries(state.bag ?? {})) {
    const it = itemByKey(k);
    if (!it || n <= 0 || !it.hell) continue;
    v.bag[k] = (v.bag[k] ?? 0) + n;
    delete state.bag![k];
    sent.push(`${it.name[lang()]} ×${n}`);
  }
  for (const [slot, k] of Object.entries(state.equip ?? {})) if (k && itemByKey(k)?.hell) delete state.equip![slot as Slot];
  const snap = cr.snap as typeof h;
  state.hell = { ...snap, bank: (snap.bank ?? 0) + earned, ...(h.feeFree ? { feeFree: h.feeFree } : {}) };
  const exp = (state.soul?.rank ?? 1) === cr.rank0 ? Math.max(0, (state.soul?.exp ?? 0) - cr.exp0) : -1;
  delete state.crusade;
  state.hp = hpTop();
  save(state);
  const fx = worldFade('heaven', why !== 'recall');
  await fx.covered;
  dropInterior(); // 61차 후속: 지옥 은행 안에서 끌려 나와도 바깥 거리까지 함께 정리
  if (world) { world.destroy(); world = null; net.leaveZone(); }
  setRealm('heaven');
  save(state);
  await enterWorld('door');
  fx.done();
  dlg.open({ name: L.noeulName, portrait: 'noeul', exit: true });
  busy = true;
  await dlg.say(why === 'fall' ? L.crusadeFellLine : why === 'hurt' ? L.crusadeHurtBack : why === 'gk' ? L.crusadeGkBack : why === 'apostle' ? L.crusadeApostleBack : L.crusadeBackLine);
  const parts = [L.crusadeSumKills.replace('{n}', String(cr.kills))];
  if (exp >= 0) parts.push(L.crusadeSumExp.replace('{n}', String(exp)));
  if (earned > 0) parts.push(L.crusadeSumNotes.replace('{n}', earned.toLocaleString('en-US')));
  parts.push(sent.length ? L.crusadeSumItems.replace('{list}', sent.join(', ')) : L.crusadeSumNoItems);
  await dlg.say(parts.join(' '));
  dropped() || endTalk();
}

/** 21차: 종교시설 앞 천사 — 행사는 필수. 한 번 다녀오면 천국에 익숙해진 것으로 치고, 안내천사는 제자리로 돌아간다 */
/** 124차: 종교시설 천사의 이름 (시설 종류로 — 모스크 예배천사 · 절 법회천사 · 교회 예식천사) */
const preachName = () => faithAngel(world?.preachRk, lang()) ?? t().preachAngel;
async function talkToPreacher() {
  const L = t();
  busy = true;
  dlg.open({ name: preachName() });
  await dlg.say(L.ceremonyCall);
  const c = await dlg.choose([L.ceremonyJoin, L.ceremonyLater]);
  if (c !== 0) { await dlg.say(L.ceremonyNag); dlg.close(); busy = false; return; }
  dlg.close();
  await runCeremony();
}
/** 종교행사 한 번 (행사 장면 → 끝 인사 → 처음이면 황색날개의 한마디) */
async function runCeremony() {
  // 46차: 예배는 하루 한 번 정해진 때에, 성소 안에서. 그때가 아니면 시간만 알려 준다
  const L = t();
  if (svcInWindow() && !svcDoneToday()) { const rk = world?.preachRk ?? '', kind: Sanct = rk.includes('temple') ? 'temple' : rk.includes('mosque') ? 'mosque' : rk.includes('church') ? 'church' : svcPlanToday().kind; busy = false; await svcGo(kind); return; } // 138차: 문 앞 천사에게 말을 걸었으면 그 성소로 (고르기 없음)
  busy = true;
  dlg.open({ name: preachName() });
  await dlg.say((svcDoneToday() ? X154[lang()].svcDone : X154[lang()].svcNext).replace('{t}', svcLeftSay())); // 154차
  dlg.close();
  busy = false;
}

// ───────────────────────── 46차: 천국의 예배 (하루 한 번 · 예고 종 두 번 · 칼을 뽑은 노을이 데리러 온다 · 5분 앉아 있기) ─────────────────────────
// 154차: 예배는 12일마다 (게임의 12일 = 현실 하루의 마지막 두 시간) — 그날 하루 종일. 그날 천국에 있으면 언제든 노을이나 황색날개가 데리러 온다.
//   들어가 앉으면 5분 (그때만 묶인다 · 따로 정해진 출석 시각은 없다). 성소는 그날 하루 종일 예배 중. 빠지면 다음에 천국에서 한 소리 듣는다.
const SVC_LEN_MS = 5 * 60_000;
type Sanct = 'church' | 'temple' | 'mosque';
/** 이번 12일 묶음의 열쇠 (예배를 드렸나 · 그날의 계획 · 하루 한 번씩인 것들 — 현실 하루에 한 번 바뀐다) */
const svcDayKey = () => `c${gameClock().cycle}`;
/** 다음 예배일 말로 ('오늘' · '3일 뒤') */
const svcLeftSay = () => { const X = X154[lang()], d = gameClock().day; if (d === WORSHIP_DAY && !svcDoneToday()) return X.svcToday; return X.svcLeft.replace('{n}', String(d === WORSHIP_DAY ? WORSHIP_DAY : WORSHIP_DAY - d)); };
let svc: { kind: Sanct; end: number; chip: HTMLElement; next: number; mur: number; k: number; part?: number; ser?: string[]; si?: number } | null = null;
let svcBell = '';
let svcForce = false; // 개발용: 지금이 예배 시간인 것으로
let svcGoing = false; // 데려가는 중 (겹쳐 부르지 않게)
function svcInWindow() { return svcForce || worshipDay(); } // 154차: 예배일 하루 종일
/** 138차: 오늘 예배 — 데리러 오는 이(노을 · 황색날개 반반, 황색날개가 자리를 비운 날은 노을)와 성소(셋 가운데 하나)를 하루에 한 번 정한다 */
function svcPlanToday(): { who: 'yw' | 'noeul'; kind: Sanct } {
  const day = svcDayKey(), p = state.heaven?.svcPlan;
  const kinds: Sanct[] = ['church', 'temple', 'mosque'];
  const plan = p?.day === day ? { ...p } : { day, who: (Math.random() < 0.5 ? 'yw' : 'noeul') as 'yw' | 'noeul', kind: kinds[Math.floor(Math.random() * 3)] };
  if (plan.who === 'yw' && ywAwayNow()) plan.who = 'noeul';
  if (p?.day !== day || p.who !== plan.who) { state.heaven = { ...state.heaven, svcPlan: plan }; save(state); }
  return plan;
}
function svcDoneToday() { return state.heaven?.svcDay === svcDayKey(); }
function svcTick() {
  WorldScene.allDayService = realm() === 'heaven' && worshipDay(); // 154차: 성소는 예배일 하루 종일 예배 중
  { // 154차: 예배일에 접속해 있었는데 드리지 않았다 → 묶음이 지나면 천국에서 노을이나 황색날개가 한 소리
    const c = gameClock(), h0 = state.heaven;
    if (h0?.met && !state.crusade && state.look && c.day === WORSHIP_DAY && !svcDoneToday() && !svc && h0.svcOwe !== c.cycle) { state.heaven = { ...h0, svcOwe: c.cycle }; save(state); }
    const owe = state.heaven?.svcOwe;
    if (owe !== undefined && owe < c.cycle) {
      if (state.heaven?.svcDay === `c${owe}`) { const nh = { ...state.heaven }; delete nh.svcOwe; state.heaven = nh; save(state); }
      else if (realm() === 'heaven' && world && scene === 'world' && !world.zone.interior && !busy && !dlg.isOpen && !svcGoing && !world.seated && !world.leaping && !state.heaven?.greet && !state.hstrike?.prison) void svcScold(owe);
    }
  }
  if (svc) { svcRun(); return; }
  if (realm() !== 'heaven' || !world || scene !== 'world' || state.crusade || !state.heaven?.met || (state.heaven?.greet && !ywAwayNow()) || state.hstrike?.prison || svcDoneToday()) return; // 138차: 첫 대화를 아직 못 들었으면(황색날개가 자리를 비운 날은 예외) · 지하 감옥에 갇힌 동안은 데려가지 않는다
  const c = gameClock(), day = svcDayKey(), X4 = X154[lang()];
  if (!svcForce && c.day === WORSHIP_DAY - 1 && c.h >= 20 && svcBell !== day + '1') { svcBell = day + '1'; chime(); toast(X4.svcEve); } // 154차: 전날 저녁 첫 종
  else if (svcInWindow() && svcBell !== day + '2') { svcBell = day + '2'; chime(); toast(svcPlanToday().who === 'yw' ? X4.svcDayYw : X4.svcDay); } // 예배일의 종 — 오늘 데리러 오는 이
  else if (svcInWindow() && !busy && !dlg.isOpen && !world.seated && !svcGoing && !world.leaping) void svcEscort(); // 139차: 번지 점프 중에는 기다린다
}
window.setInterval(svcTick, 1000);
// 139차: 곁의 마리오네트 · 길들인 짐승의 체력 몫을 저장 (다시 접속하거나 층을 옮겨도 다친 그대로) — 바뀌었을 때만, 3초에 한 번
let compSaveAt = 0;
window.setInterval(() => {
  if (!world?.zone.hell || world.zone.interior || Date.now() - compSaveAt < 3000) return;
  const c = world.companions(); let ch = false;
  if (c.marion !== null && state.marion && Math.abs(state.marion.frac - c.marion) > 0.004) { state.marion.frac = +c.marion.toFixed(3); ch = true; }
  if (c.pet !== null && state.pet && Math.abs((state.pet.frac ?? 1) - c.pet) > 0.004) { state.pet.frac = +c.pet.toFixed(3); delete state.pet.until; ch = true; }
  if (ch) { compSaveAt = Date.now(); save(state); }
}, 1000);
// 47차 무게: 짐이 바뀌면 곧 반영 (1초마다 셈 — 가볍다)
{ const chip = document.createElement('button'); chip.className = 'load-chip'; chip.hidden = true; chip.addEventListener('click', () => toggleBag()); document.body.appendChild(chip); } // 48차: 누르면 가방 — 버리거나 맡길 것을 바로 고른다
window.setInterval(() => { if (world?.zone.hell) world.setLantern((state.bag?.fflantern ?? 0) > 0); applyLoad(); applyPromo(); if (world?.zone.interior?.kind === 'hpalace') world.setPalaceTicket(state.hticket ?? null); if (realm() === 'heaven' && world) { world.setYwAway(ywAwayNow()); prisonTick(); wantedTick(); ywArrivalTry(); } }, 1000); // 53차: 황색날개 징벌 · 감옥 // 47차: 무게 · 홍보 말풍선 (새 장면에도 곧 붙는다)
const SANCT_ROOMS = ['hchurch', 'htemple', 'hmosque'];
/** 154차: 지난 예배일에 없었다 — 그날 데리러 오기로 했던 이가 나타나 한 소리 (한 번) */
let svcScolding = false;
async function svcScold(owe: number) {
  if (svcScolding || !world) return;
  svcScolding = true;
  const nh = { ...state.heaven }; delete nh.svcOwe; state.heaven = nh; save(state);
  const p = state.heaven?.svcPlan, X4 = X154[lang()], L = t();
  const who: 'yw' | 'noeul' = p?.day === `c${owe}` ? p.who : Math.random() < 0.5 ? 'yw' : 'noeul';
  busy = true;
  try {
    if (who === 'yw' && !ywAwayNow() && world.ywMeet()) {
      await sleepMs(700);
      dlg.open({ name: L.yellowWing, portrait: 'yellow-wing' });
      for (const line of pick(X4.svcAbsentYw)) await dlg.say(line);
      dlg.close();
    } else {
      world.noeulEscort(true);
      await sleepMs(900);
      dlg.open({ name: L.noeulName, portrait: 'noeul' });
      for (const line of pick(X4.svcAbsentNoeul)) await dlg.say(line);
      dlg.close();
      world?.noeulEscort(false);
    }
  } finally { busy = false; svcScolding = false; }
}
async function svcEscort() {
  if (!world || svcGoing) return;
  svcGoing = true;
  try { await svcEscort0(); } finally { svcGoing = false; }
}
async function svcEscort0() {
  if (!world) return;
  const L = t();
  const inRoom = world.zone.interior?.kind;
  if (inRoom && SANCT_ROOMS.includes(inRoom)) { svcBegin(inRoom === 'htemple' ? 'temple' : inRoom === 'hmosque' ? 'mosque' : 'church'); return; } // 이미 성소 안이면 그 자리에서
  busy = true;
  if (inRoom) { busy = false; leaveInterior(true); busy = true; await sleepMs(500); }
  if (!world || world.zone.interior) { busy = false; return; }
  // 138차: 노을이나 황색날개가 (그날 정한 쪽이) 나타나 데려간다 — 성소도 그날 정한 곳 (고르기 없음)
  const X = X138[lang()], plan = svcPlanToday(), kind = plan.kind;
  if (plan.who === 'yw' && world.ywMeet()) {
    await sleepMs(700);
    dlg.open({ name: L.yellowWing, portrait: 'yellow-wing' });
    for (const line of pick(X.svcYw)) await dlg.say(line.replace('{today}', X.svcTodayYw[kind]).trim());
    dlg.close();
  } else {
    world.noeulEscort(true);
    await sleepMs(900);
    dlg.open({ name: L.noeulName, portrait: 'noeul' });
    for (const line of pick(X.svcNoeul)) await dlg.say(line);
    await dlg.say(X.svcTodayNoeul[kind]);
    dlg.close();
    if (!ywAwayNow()) { dlg.open({ name: L.yellowWing, portrait: 'yellow-wing' }); await dlg.say(L.svcYwCome); dlg.close(); }
  }
  busy = false;
  await svcGo(kind);
}
async function svcGo(kind: Sanct) {
  if (!world) return;
  const was = svcGoing; svcGoing = true;
  const fx = loadFx(t().svcPlace[kind]);
  await fx.covered;
  world?.noeulEscort(false);
  svcEnterAndSit(kind);
  fx.done();
  svcGoing = was;
}
function svcEnterAndSit(kind: Sanct) {
  const w0 = world, meta = heavenMeta();
  if (!w0 || !meta || w0.zone.interior) return;
  const k = meta.sancts[kind], b = w0.zone.buildings[k];
  if (!b) return;
  const out = { i: Math.floor(b.i0 + b.w / 2), j: b.j0 + b.d };
  const z = interiorZone(b, k, out, buildingName(b, lang()));
  const mid = z.W / 2;
  const seats = z.interior!.seats.slice().sort((a, c) => (a[1] + Math.abs(a[0] + 0.5 - mid) * 0.6) - (c[1] + Math.abs(c[0] + 0.5 - mid) * 0.6));
  const seat = seats[Math.min(seats.length - 1, 2 + Math.floor(Math.random() * 5))] ?? seats[0];
  WorldScene.svcNext = { on: true, seat: seat ?? null };
  openRoom(z, null, false, true);
  svcBegin(kind, seat);
}
function svcBegin(kind: Sanct, seat?: [number, number]) {
  const w = world;
  if (!w || svc) return;
  if (!seat) { const ss = w.serviceSeats(); seat = ss[Math.min(ss.length - 1, 3)]; }
  if (!seat) return;
  w.seatPlayer({ i: seat[0], j: seat[1], pose: kind === 'church' ? 'sit' : 'lotus', dir: 'ne' });
  const chip = document.createElement('div');
  chip.className = 'train-chip svc-chip';
  document.body.appendChild(chip);
  svc = { kind, end: Date.now() + SVC_LEN_MS, chip, next: Date.now() + 3500, mur: Date.now() + 8000, k: 0 };
  toast(t().svcBegin);
  svcRun();
}
function svcRun() {
  const s = svc;
  if (!s) return;
  const L = t();
  const left = s.end - Date.now();
  if (!world || !world.zone.interior || !SANCT_ROOMS.includes(world.zone.interior.kind) || left <= 0) { svcFinish(left <= 0); return; }
  const mm = Math.floor(left / 60000), ss = Math.floor((left % 60000) / 1000);
  s.chip.textContent = L.svcChip.replace('{t}', `${mm}:${String(ss).padStart(2, '0')}`);
  // 54차: 성소마다 다른 순서 — 여는 말 → 그날의 설교(성소마다 다른 이야기) → 찬송 · 염불 · 낭송 장면 → 맺는 말
  const f = 1 - left / SVC_LEN_MS, part = f < 0.14 ? 0 : f < 0.56 ? 1 : f < 0.82 ? 2 : 3;
  if (part !== s.part) { s.part = part; s.next = Date.now() + 1200; world.serviceScene(s.kind, part === 2); if (part === 2) world.officiantSay(L.svcHymnCall[s.kind]); if (part === 1) { const ser = L.svcSermons[s.kind]; s.ser = ser[(Math.floor(Date.now() / 86400000) + s.kind.length) % ser.length]; s.si = 0; world.officiantSay(s.ser[0]); s.si = 1; s.next = Date.now() + 9000; } }
  if (Date.now() >= s.next) {
    if (part === 1 && s.ser && (s.si ?? 0) < s.ser.length) { world.officiantSay(s.ser[s.si!]); s.si = (s.si ?? 0) + 1; s.next = Date.now() + 10000 + Math.random() * 3000; }
    else if (part === 2) { world.congregationSay(pick(L.svcHymn[s.kind])); s.next = Date.now() + 3500 + Math.random() * 2000; }
    else { const ls = L.svcLines[s.kind]; world.officiantSay(ls[s.k++ % ls.length]); s.next = Date.now() + 14000 + Math.random() * 6000; }
  }
  if (part !== 2 && Date.now() >= s.mur) { world.congregationSay(pick(L.svcMurmur)); s.mur = Date.now() + 6000 + Math.random() * 7000; }
}
function svcFinish(done: boolean) {
  const s = svc;
  if (!s) return;
  svc = null;
  svcForce = false;
  s.chip.remove();
  const L = t();
  world?.seatPlayer(null);
  world?.setService(false);
  world?.serviceScene(s.kind, false);
  if (!done) return;
  world?.officiantSay(L.svcBless[s.kind]);
  state.heaven = { ...state.heaven, svcDay: svcDayKey(), adapted: true, rites: (state.heaven?.rites ?? 0) + 1 };
  recordDeed('pray');
  save(state);
  toast(L.svcEnd, 'good');
  void (async () => { await sleepMs(1800); if (busy || dlg.isOpen) return; busy = true; dlg.open({ name: L.yellowWing, portrait: 'yellow-wing' }); await dlg.say(L.svcEndYw); dlg.close(); busy = false; })();
}

// ───────────────────────── 46차: 구름 위의 오두막 (황색날개가 안고 날아간다) · 옆집 쌍둥이 ─────────────────────────
async function flyHome() {
  if (!world || realm() !== 'heaven') return;
  const L = t();
  const fx = loadFx(L.cottageName);
  await fx.covered;
  if (world.zone.interior) leaveInterior(true);
  if (!world || world.zone.interior) { fx.done(); return; }
  const p = world.playerTile();
  isleOut = { i: p.i, j: p.j };
  openRoom(isleZone(), null, false, true);
  if (!state.heaven?.homeSeen) { state.heaven = { ...state.heaven, homeSeen: true }; save(state); }
  toast(L.cottageArrive);
  fx.done();
}
/** 53차 천국의 지붕 빌딩: 복도의 문 → 그 국의 방 (방 안의 방 — 나오면 복도의 그 문 앞) */
let palaceFrom: { b: number; out: { i: number; j: number }; bd?: Building } | null = null;
let deptBack: { i: number; j: number } | null = null;
function palaceZone() {
  const pf = palaceFrom!;
  const b = pf.bd ?? street!.zone.buildings[pf.b];
  return interiorZone(b, pf.b, pf.out, buildingName(b, lang()));
}
function deptZone(dept: number) {
  const pf = palaceFrom!;
  const b = { i0: pf.out.i, j0: pf.out.j, w: 1, d: 1, h: 0, cat: 'hdept', dept, color: '#ffffff' } as unknown as Building;
  return interiorZone(b, pf.b, pf.out, deptName(dept));
}
async function enterDept(dept: number) {
  const info = world?.zone.interior;
  if (!info || info.kind !== 'hpalace' || busy || dlg.isOpen) return;
  palaceFrom = { ...info.from };
  const door = info.doors?.find((d) => d.dept === dept);
  deptBack = door ? { i: 2, j: door.j } : null;
  await roomSwap(() => deptZone(dept));
}
/** 53차 국 방의 창구 천사: 여기가 어디냐고 물으면 그 국이 하는 일을 말해 준다 */
async function deptTalk(dept: number) {
  if (busy || dlg.isOpen) return;
  busy = true;
  const L = t();
  dlg.open({ name: dept === 9 ? L.deptTitles.reb : deptName(dept), exit: true });
  if (dept === 9) { await dlg.say(pick(L.rebGuide)); endTalk(); return; } // 90차 환생 담당자: 승강기를 타고 맨 위 환생 로비로 가라고
  const c = await dlg.choose(dept === 0 ? [L.deptAsk, L.lifebookAsk, L.deptBye] : [L.deptAsk, L.deptBye]);
  if (c === 0 && !dlg.cancelled) await dlg.say((L.deptWhere as Record<string, string>)[String(dept)] ?? '');
  if (dept === 0 && c === 1 && !dlg.cancelled) await lifebookPeekTalk(); // 54차 생명책 엿보기
  endTalk();
}
/** 54차 사무국의 생명책: 직원이 잠깐 자리를 비운 사이 펼쳐진 쪽을 엿본다 — 다른 영혼 몇의 한 줄 (게임 속 이름 · 있는 곳 · 선 · 악 · 영격) */
async function lifebookPeekTalk() {
  const L = t();
  await dlg.say(pick(L.lifebookClerk));
  const ls = await net.lifebookPeek();
  dlg.close();
  dlg.open({ name: L.lifebookTitle, monologue: true, exit: true });
  if (!ls) { await dlg.say(L.letterFail); return; }
  if (!ls.length) { await dlg.say(L.lifebookEmpty); return; }
  await dlg.say(L.lifebookOpen);
  for (const x of ls.slice(0, 5)) {
    const where = x.realm === 'hell' ? L.lifebookHell : x.realm === 'heaven' ? L.lifebookHeaven : L.lifebookReal;
    const g = Math.round(x.good * 10) / 10, e = Math.round(x.evil * 10) / 10;
    const tone = e > g * 2 ? L.lifebookDark : g > e * 3 ? L.lifebookBright : L.lifebookGrey;
    await dlg.say(L.lifebookLine.replace('{who}', x.nick || L.scrawlUnnamed).replace('{where}', where).replace('{g}', String(g)).replace('{e}', String(e)).replace('{r}', String(x.rank)).replace('{tone}', pick(tone)));
    if (dlg.cancelled) return;
  }
  await dlg.say(L.lifebookClose);
}
/** 53차 천국 택시 천사: 정류장 넷(시작 지점 · 천국의 지붕 빌딩 앞 · 종교시설 구역 · 쓰레기장) 사이를 안고 난다 — 값은 없다 */
async function heavenTaxi(stop: number) {
  if (busy || dlg.isOpen || !world) return;
  busy = true;
  const L = t();
  dlg.open({ name: L.taxiAngel, exit: true });
  await dlg.say(pick(L.htaxiGreet));
  const others = TAXI_STOPS.map((s, n) => ({ s, n })).filter((x) => x.n !== stop);
  const c = await dlg.choose([...others.map((x) => L.taxiStopName[x.s.key]), L.taxiTo.no]);
  if (c < 0 || c >= others.length || dlg.cancelled) { endTalk(); return; }
  await dlg.say(pick(L.htaxiFly));
  dlg.close();
  const to = others[c].s;
  const fx = loadFx(L.taxiStopName[to.key]);
  await fx.covered;
  world?.flyTo(to.i, to.j);
  fx.done();
  snapPos(); save(state);
  toast(L.htaxiArrive.replace('{place}', L.taxiStopName[to.key]));
  busy = false;
}
/** 53차 천국 1층 길 묻기 — 셋이 나눠 안다: 황색날개(가게 · 은행 · 우체국 · 호텔 · 오락실) · 노을(지붕 빌딩 · 성소 · 우주센터 · 쓰레기장) · 아큐버스(놀이공원 · 동물원 · 광장) */
async function heavenDirections(who: 'yw' | 'noeul' | 'acc') {
  const L = t(), w = world, hm = heavenMeta();
  if (!w || w.zone.interior || !w.zone.heavenGen || !hm) { await dlg.say(L.dirOutside[who]); return; }
  const z = w.zone, bs = z.buildings;
  const poi = (b: Building) => (b as Building & { pois?: { t: string }[] }).pois?.[0]?.t;
  const att = (b: Building) => (b as Building & { att?: string }).att;
  const spots: { name: string; k?: number; at?: [number, number] }[] = [];
  const add = (k: number) => { if (k >= 0 && bs[k]) spots.push({ name: buildingName(bs[k], lang()), k }); };
  if (who === 'yw') { for (const tt of ['department_store', 'furniture']) add(bs.findIndex((b) => poi(b) === tt)); add(bs.findIndex((b) => poi(b) === 'bank')); add(hm.post); add(bs.findIndex((b) => b.cat === 'hotel')); add(bs.findIndex((b) => poi(b) === 'amusement_arcade')); }
  else if (who === 'noeul') { add(hm.palace); add(hm.sancts.church); add(hm.sancts.temple); add(hm.sancts.mosque); add(hm.ctr); spots.push({ name: L.placeDump, at: [Math.floor((hm.dump.i0 + hm.dump.i1) / 2), hm.dump.j1 + 1] }); }
  else { for (const a of ['ferris', 'carousel', 'coaster']) add(bs.findIndex((b) => b.cat === 'attraction' && att(b) === a)); spots.push({ name: L.placeZoo, at: [110, 88] }, { name: L.placePlaza, at: [110, 55] }); }
  const c = await dlg.choose([...spots.map((p) => p.name), L.askNever]);
  if (c < 0 || c >= spots.length || dlg.cancelled) return;
  const sp = spots[c], me = w.playerTile();
  const [ti, tj] = sp.k !== undefined ? [bs[sp.k].i0 + bs[sp.k].w / 2, bs[sp.k].j0 + bs[sp.k].d / 2] : [sp.at![0], sp.at![1]];
  const di = ti - me.i, dj = tj - me.j, D = L.hdirs;
  const ew = Math.abs(di) > 5 ? (di > 0 ? D.e : D.w) : '', ns = Math.abs(dj) > 5 ? (dj > 0 ? D.s : D.n) : '';
  const dir = [ns, ew].filter(Boolean).join(D.and) || D.here, m = Math.max(10, Math.round((Math.hypot(di, dj) * 3) / 10) * 10);
  await dlg.say(pick(L.dirLine[who]).replace('{name}', sp.name).replace('{dir}', dir).replace('{m}', String(m)));
  if (sp.k !== undefined) w.setGuide(sp.k); else w.guideAt(sp.name, sp.at![0], sp.at![1]);
}
/** 47차: 구름 위 섬과 내 오두막 안 (방 안의 방이라 섬을 닫고 새 방을 연다 — 나오면 다시 섬의 오두막 문 앞) */
let isleOut: { i: number; j: number } = { i: 0, j: 0 };
function isleZone() {
  const b = { i0: isleOut.i, j0: isleOut.j, w: 1, d: 1, h: 0, cat: 'cottage', att: 'isle', color: '#ffffff' } as unknown as Building;
  return interiorZone(b, -6, { ...isleOut }, t().cottageName);
}
function hhomeZone() {
  setPlace(placeOf('hut')); // 59차: 가구 설치에서 놓은 자리
  const b = { i0: isleOut.i, j0: isleOut.j, w: 1, d: 1, h: 0, cat: 'hhome', color: '#ffffff' } as unknown as Building;
  return interiorZone(b, -7, { ...isleOut }, t().hhomeName, undefined, state.hfurn ?? []);
}
function swapRoom(z: Zone, at?: { i: number; j: number }) {
  if (!world?.zone.interior || !street) return;
  closeMenus();
  const outer = street;
  world.destroy();
  world = outer; street = null;
  openRoom(z, null, false, true);
  if (at && world) world.placeNear(at.i, at.j, state.hp ?? maxHp());
}
async function roomSwap(z: () => Zone, at?: { i: number; j: number }) {
  if (busy) return;
  busy = true;
  const zz = z();
  const fx = loadFx(zz.interior?.name ?? ''); // 59차: 천국으로 건너가는 빛 대신 로딩 화면 (오두막 · 지붕 빌딩의 국 방)
  await fx.covered;
  swapRoom(zz, at);
  fx.done();
  busy = false;
}
async function flyBack() {
  if (!world?.zone.interior || world.zone.interior.kind !== 'cloudisle') return;
  const fx = loadFx(t().zones[street?.zone.id ?? ''] ?? '');
  await fx.covered;
  leaveInterior(true);
  fx.done();
}
/** 내 오두막 문 앞: 들어가 잠깐 눕는다 (체력이 찬다) · 쌍둥이네 문 앞: 잠겨 있다 */
async function hutDoor(which: 'mine' | 'twins') {
  if (busy || dlg.isOpen) return;
  const L = t();
  busy = true;
  dlg.open({ name: which === 'mine' ? L.hutMine : L.hutTwins, monologue: which === 'mine' });
  if (which === 'twins') { await dlg.say(L.hutTwinsLocked); dlg.close(); busy = false; return; }
  // 47차: 들어간다 (예전엔 문 앞에서 쉬는 장면이 화면 덮개 밑에 깔려 눌리지 않았다 — 무한 로딩처럼 보이던 것)
  const c = await dlg.choose([L.hutEnterBtn, L.ywNo]);
  const go = c === 0 && !dlg.cancelled;
  dlg.close();
  busy = false;
  if (go) void roomSwap(hhomeZone).then(() => hutEvents());
}
/** 59차 가구 설치 자리: 오두막(천국 가구) · 내 집(현실 가구, 방콕 · 서울 두 집이 같은 배치) — 처음 열 때 예전 방식에서 그대로 옮겨 온다 */
type PlaceWhere = 'hut' | 'home';
function placeOf(where: PlaceWhere): Place {
  if (where === 'hut') {
    if (!state.hplace) { state.hplace = migratePlace(state.hfurn ?? [], state.hfurnPos); delete state.hfurnPos; save(state); }
    return state.hplace;
  }
  if (!state.fplace) { state.fplace = migratePlace(state.furn ?? []); save(state); }
  return state.fplace;
}
/** 59차 가구 설치: 산 가구는 대기칸에 있다가, 배치도에 놓아야 방에 나타난다 (54차 '가구 옮기기'를 바꿨다)
 *  대기칸 가구를 누르고 → 배치도의 칸을 누르면 놓인다 · 놓인 가구는 끌어서 옮기고 · 눌러 고른 뒤 '넣어 두기'로 대기칸에 돌려놓는다 */
function openFurnPlanner(where: PlaceWhere = world?.zone.interior?.kind === 'myhome' ? 'home' : 'hut') {
  closeMenus();
  document.querySelector('.store-panel')?.remove();
  const L = t(), W = HUT_W, H = HUT_H, C = Math.max(15, Math.min(30, Math.floor((Math.min(innerWidth - 24, 640) - 30) / W)));
  const own = (where === 'hut' ? state.hfurn : state.furn) ?? [];
  const place: Place = { ...placeOf(where) };
  for (const k of Object.keys(place)) if (!own.includes(k)) delete place[k]; // 판 가구는 뺀다
  const fixed = hutFixed(W, H);
  const defs = FURN.filter((f) => own.includes(f.key));
  const el = document.createElement('div');
  el.className = 'store-panel shop-menu furn-plan';
  el.innerHTML = `<div class="menu-head"><b></b><button class="menu-close">✕</button></div><p class="store-line"></p><div class="plan-wrap"><canvas></canvas></div><p class="plan-tray-h"></p><div class="plan-tray"></div><div class="scrawl-foot"><button class="plan-stow"></button><button class="plan-save primary"></button></div>`;
  el.querySelector('.menu-head b')!.textContent = where === 'hut' ? L.planTitle : L.planTitleHome;
  el.querySelector('.store-line')!.textContent = defs.length ? L.planLine : where === 'hut' ? L.planEmpty : L.planEmptyHome;
  (el.querySelector('.menu-close') as HTMLButtonElement).onclick = () => el.remove();
  const cv = el.querySelector('canvas') as HTMLCanvasElement, dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = W * C * dpr; cv.height = H * C * dpr; cv.style.width = `${W * C}px`; cv.style.height = `${H * C}px`; cv.style.touchAction = 'none';
  const g = cv.getContext('2d')!; g.scale(dpr, dpr);
  const COL = ['#e8b8a8', '#a8c8e8', '#c8e0a8', '#e8d8a0', '#d0b8e8', '#a8e0d8', '#f0c890', '#b8c0c8'];
  const door: [number, number] = [Math.floor(W / 2), H - 2];
  const tray = el.querySelector('.plan-tray') as HTMLElement, trayH = el.querySelector('.plan-tray-h') as HTMLElement;
  const stowBtn = el.querySelector('.plan-stow') as HTMLButtonElement;
  let pick: string | null = null; // 대기칸에서 고른 가구 (다음에 누르는 칸에 놓인다)
  let sel: string | null = null; // 배치도에서 고른 놓인 가구
  let drag: { k: string; sx: number; sy: number; a0: [number, number]; bad?: boolean; moved?: boolean } | null = null;
  const rectsOf = (k: string, a: [number, number]) => furnRects(furnByKey(k)!, a[0], a[1], W, H);
  const takenBut = (skip: string) => { const out: PRect[] = []; for (const [k, a] of Object.entries(place)) if (k !== skip) out.push(...rectsOf(k, a)); return out; };
  const fits = (k: string, a: [number, number]) => placeFits(rectsOf(k, a), takenBut(k), W, H);
  const colOf = (k: string) => COL[defs.findIndex((f) => f.key === k) % COL.length];
  const paint = () => {
    g.clearRect(0, 0, W * C, H * C);
    g.fillStyle = '#efe6d2'; g.fillRect(0, 0, W * C, H * C);
    g.fillStyle = '#c8b89a'; g.fillRect(0, 0, W * C, C); g.fillRect(0, 0, C, H * C); // 뒤 두 벽
    g.strokeStyle = 'rgba(120,100,70,0.18)'; g.lineWidth = 1;
    for (let i = 1; i < W; i++) { g.beginPath(); g.moveTo(i * C, C); g.lineTo(i * C, H * C); g.stroke(); }
    for (let j = 1; j < H; j++) { g.beginPath(); g.moveTo(C, j * C); g.lineTo(W * C, j * C); g.stroke(); }
    for (const [a, b, c, e, nm] of fixed) {
      g.fillStyle = nm === 'kitchen' ? '#b8a888' : nm === 'bath' ? '#c4d2d8' : nm === 'terrace' ? '#c8a878' : '#a89878'; g.fillRect(a * C, b * C, c * C, e * C);
      if (nm === 'wall') continue;
      g.fillStyle = '#5a4a3a'; g.font = `600 ${Math.max(10, Math.round(C * 0.4))}px system-ui`; g.textAlign = 'center'; g.fillText(nm === 'kitchen' ? L.planKitchen : nm === 'bath' ? L.planBath : L.planTerrace, (a + c / 2) * C, (b + e / 2) * C + C * 0.15);
    }
    g.fillStyle = '#e0b437'; g.fillRect(door[0] * C + 3, (H - 1) * C, C - 6, C * 0.5); g.fillStyle = '#5a4a3a'; g.fillText(L.planDoor, (door[0] + 0.5) * C, (H - 1) * C - 4);
    // 깔개(납작한 것)를 먼저, 그 위에 가구
    const order = Object.keys(place).sort((x, y) => (rectsOf(x, place[x])[0].h <= 2 ? 0 : 1) - (rectsOf(y, place[y])[0].h <= 2 ? 0 : 1));
    for (const k of order) {
      const live = drag?.k === k || sel === k, rs = rectsOf(k, place[k]);
      for (const r of rs) { g.fillStyle = drag?.k === k && drag.bad ? '#e8707a' : colOf(k); g.globalAlpha = r.h <= 2 ? 0.55 : 1; g.fillRect(r.i * C + 2, r.j * C + 2, r.w * C - 4, r.d * C - 4); g.globalAlpha = 1; g.strokeStyle = live ? '#2a2010' : 'rgba(60,40,20,0.5)'; g.lineWidth = live ? 2 : 1; g.strokeRect(r.i * C + 2, r.j * C + 2, r.w * C - 4, r.d * C - 4); }
      const r0 = rs[0], nm = furnByKey(k)!.name[lang()];
      g.fillStyle = '#2a2010'; g.font = `600 ${Math.max(9, Math.round(C * 0.34))}px system-ui`; g.textAlign = 'center';
      const cut = Math.max(5, Math.floor((r0.w * C) / Math.max(9, C * 0.34)) - 1); g.fillText(nm.length > cut ? nm.slice(0, cut) + '…' : nm, (r0.i + r0.w / 2) * C, (r0.j + r0.d / 2) * C + 4);
    }
    stowBtn.disabled = !sel;
  };
  const drawTray = () => {
    tray.innerHTML = '';
    const wait = defs.filter((f) => !place[f.key]);
    trayH.textContent = L.planTray.replace('{n}', String(wait.length));
    if (!wait.length) { const p = document.createElement('span'); p.className = 'plan-tray-empty'; p.textContent = defs.length ? L.planTrayEmpty : ''; tray.appendChild(p); }
    for (const f of wait) {
      const b = document.createElement('button');
      b.className = 'plan-chip' + (pick === f.key ? ' on' : '');
      b.appendChild(furnIcon(f));
      const s2 = document.createElement('span'); s2.textContent = f.name[lang()]; b.appendChild(s2);
      b.onclick = () => { pick = pick === f.key ? null : f.key; sel = null; if (pick) toast(L.planPickHint); drawTray(); paint(); };
      tray.appendChild(b);
    }
  };
  const at = (e: PointerEvent): [number, number] => { const r = cv.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H]; };
  const hitAt = (x: number, y: number) => { // 위에 놓인 것부터 (깔개는 맨 나중)
    const ks = Object.keys(place).sort((p1, p2) => (rectsOf(p2, place[p2])[0].h <= 2 ? 0 : 1) - (rectsOf(p1, place[p1])[0].h <= 2 ? 0 : 1));
    return ks.find((k) => rectsOf(k, place[k]).some((r) => x >= r.i && x < r.i + r.w && y >= r.j && y < r.j + r.d)) ?? null;
  };
  cv.onpointerdown = (e) => {
    const [x, y] = at(e);
    if (pick) { // 대기칸에서 고른 가구를 누른 칸에 (안 되면 그 둘레에서 가장 가까운 빈 곳)
      const k = pick, a0: [number, number] = [Math.floor(x), Math.floor(y)];
      let best: [number, number] | null = null;
      for (let rr = 0; rr <= 3 && !best; rr++) for (let dj = -rr; dj <= rr && !best; dj++) for (let di = -rr; di <= rr; di++) { if (Math.max(Math.abs(di), Math.abs(dj)) !== rr) continue; const a: [number, number] = [a0[0] + di, a0[1] + dj]; if (fits(k, a)) { best = a; break; } }
      if (!best) { toast(L.planBad); return; }
      place[k] = best; pick = null; sel = k; drawTray(); paint();
      return;
    }
    const k = hitAt(x, y);
    sel = k; paint();
    if (!k) return;
    cv.setPointerCapture(e.pointerId); drag = { k, sx: x, sy: y, a0: [...place[k]] as [number, number] };
  };
  cv.onpointermove = (e) => {
    if (!drag) return;
    const [x, y] = at(e), a: [number, number] = [drag.a0[0] + Math.round(x - drag.sx), drag.a0[1] + Math.round(y - drag.sy)];
    if (a[0] !== place[drag.k][0] || a[1] !== place[drag.k][1]) drag.moved = true;
    place[drag.k] = a; drag.bad = !fits(drag.k, a); paint();
  };
  const drop = () => { if (!drag) return; if (drag.bad) { place[drag.k] = drag.a0; toast(L.planBad); } drag = null; paint(); };
  cv.onpointerup = drop; cv.onpointercancel = drop;
  stowBtn.textContent = L.planStow;
  stowBtn.onclick = () => { if (!sel) return; delete place[sel]; sel = null; drawTray(); paint(); };
  (el.querySelector('.plan-save') as HTMLButtonElement).textContent = L.planSave;
  (el.querySelector('.plan-save') as HTMLButtonElement).onclick = () => {
    if (where === 'hut') state.hplace = { ...place }; else state.fplace = { ...place };
    save(state); el.remove();
    toast(where === 'hut' ? L.planSaved : L.planSavedHome, 'good');
    const info = world?.zone.interior;
    if (info?.kind === 'hhome' && where === 'hut') { const p = world!.playerTile(); void roomSwap(hhomeZone, p); }
    else if (info?.kind === 'myhome' && where === 'home' && info.from.bd) { const p = world!.playerTile(), bd = info.from.bd, fb = info.from.b, out = info.from.out, nm = info.name; void roomSwap(() => { setPlace(placeOf('home')); return interiorZone(bd, fb, out, nm, undefined, state.furn ?? []); }, p); }
  };
  document.body.appendChild(el);
  drawTray(); paint();
}
/** 오두막 · 내 집 안에 있을 때만 보이는 '가구 설치' 단추 (59차: 내 집에도) */
setInterval(() => {
  const inHut = scene === 'world' && (world?.zone.interior?.kind === 'hhome' || world?.zone.interior?.kind === 'myhome');
  let b = document.querySelector('.furn-move-btn') as HTMLButtonElement | null;
  if (!inHut) { b?.remove(); return; }
  if (!b) { b = document.createElement('button'); b.className = 'furn-move-btn'; b.textContent = t().planBtn; b.onclick = () => openFurnPlanner(); document.body.appendChild(b); }
}, 800);
/** 54차 오두막에 들어서면: 부른 지 한참 지난 수리 천사가 공구를 들고 고치고 있다 (번호표 창구에서 '물이 안 나와요') */
async function hutEvents() {
  if (!world || world.zone.interior?.kind !== 'hhome') return;
  const L = t();
  const hid = state.twinHid;
  if (hid?.told) { // 54차: 쌍둥이가 숨긴 물건 — 일러 준 대로 침대 밑에서
    const it = itemByKey(hid.key);
    if (it) { state.bag = state.bag ?? {}; state.bag[hid.key] = (state.bag[hid.key] ?? 0) + hid.n; }
    delete state.twinHid; save(state); updateHud(); renderQuick();
    busy = true; dlg.open({ name: '', monologue: true }); await dlg.say(L.twinFound.replace('{item}', it ? it.name[lang()] : hid.key)); dlg.close(); busy = false;
  }
  if (state.twinLockDay !== today() && Math.random() < 0.2) { state.twinLockDay = today(); state.twinLock = 3; save(state); } // 하루 한 번쯤
  if (state.repairDue && !state.repairDone && Date.now() >= state.repairDue) {
    state.repairDone = true; state.hutWater = true; save(state);
    world.spawnRepairAngel();
    busy = true;
    dlg.open({ name: '', monologue: true }); await dlg.say(L.repairArrive); dlg.close();
    busy = false;
  }
}
// ───────────────────────── 47차 공항: 서울 ↔ 방콕 → 87차 택시 · 항공권 목록 ─────────────────────────
// 거리 양 끝의 택시 승강장 기사에게 말을 걸면 공항 안으로 바로 간다 (기사는 공항 입구 안에서 기다린다) →
// 항공사 카운터는 가게처럼 행선지 목록 (도시가 늘면 FLIGHTS에 한 줄) → 출입국 심사대로 걸어가면 건너간다
type City = 'bkk' | 'seoul' | 'hk' | 'paris';
// 118차 비즈니스석: 실제 편도 값 언저리 — 서울↔방콕 ₩1,200,000 · 방콕↔홍콩 ฿19,500(HK$4,300) · 서울↔홍콩 ₩1,050,000(HK$5,800). 내리면 한동안 체력이 두 배
const FLIGHTS: { from: City; to: City; price: number; biz: number }[] = [
  { from: 'seoul', to: 'bkk', price: 9_500, biz: 30_000 }, // 바트 셈 (서울에서는 ₩380,000 · 비즈니스 ₩1,200,000)
  { from: 'bkk', to: 'seoul', price: 9_500, biz: 30_000 },
  // 113차 홍콩: 방콕에서 2시간 반 · 서울에서 3시간 반 (HK$1,500 · HK$1,800 언저리)
  { from: 'bkk', to: 'hk', price: 6_800, biz: 19_500 },
  { from: 'hk', to: 'bkk', price: 1_500 / HKD_RATE, biz: 4_300 / HKD_RATE }, // 홍콩에서는 홍콩 달러로 딱 떨어지게 (HK$1,500 · HK$4,300)
  { from: 'seoul', to: 'hk', price: 8_200, biz: 26_250 },
  { from: 'hk', to: 'seoul', price: 1_800 / HKD_RATE, biz: 5_800 / HKD_RATE }, // HK$1,800 · HK$5,800
  // 164차 파리: 방콕 · 서울에서 열두어 시간 · 홍콩에서 열세 시간 — 파리에서는 유로로 딱 떨어지게 (€690 · €2,950 …)
  { from: 'bkk', to: 'paris', price: 26_500, biz: 98_000 }, // ฿26,500 · ฿98,000
  { from: 'paris', to: 'bkk', price: 690 / EUR_RATE, biz: 2_550 / EUR_RATE },
  { from: 'seoul', to: 'paris', price: 30_000, biz: 115_000 }, // ₩1,200,000 · ₩4,600,000
  { from: 'paris', to: 'seoul', price: 790 / EUR_RATE, biz: 2_950 / EUR_RATE },
  { from: 'hk', to: 'paris', price: 5_900 / HKD_RATE, biz: 22_000 / HKD_RATE }, // HK$5,900 · HK$22,000
  { from: 'paris', to: 'hk', price: 720 / EUR_RATE, biz: 2_700 / EUR_RATE },
];
/** 118차: 비즈니스석 덤 체력이 남는 시간 — 게임 하루(24시간) = 당신의 시간 2시간 */
const BIZ_BUFF_MS = 2 * 3600e3;
function bizBuff(): number { const b = state.flyBuff; return b && b.until > Date.now() && b.hp > 0 ? b.hp : 0; }
const CAB_FARE: Record<City, number> = { bkk: 450, seoul: 1_750, hk: 280 / HKD_RATE, paris: 56 / EUR_RATE }; // 164차 파리 공항까지 €56 (정액) // 서울은 ₩70,000 · 113차 홍콩 공항까지 HK$280
const hereCity = (): City => (state.region === 'seoul' ? 'seoul' : state.region === 'hk' ? 'hk' : state.region === 'paris' ? 'paris' : 'bkk');
function openAirport(city: City, out: { i: number; j: number }) {
  const name = t().airportOf[city];
  const b = { i0: out.i, j0: out.j, w: 1, d: 1, h: 0, cat: 'airport', att: city, color: '#ffffff', pois: [{ t: 'airport', n: name }] } as unknown as Building;
  openRoom(interiorZone(b, -8, out, name), null, false);
}
// ───────────────────────── 113차 홍콩 거리 사람 ─────────────────────────
// 고가 밑 소인 때리는 할머니(打小人): HK$50 — 30분 동안 소인(소매치기 · 빚 수금원)이 새로 붙지 않는다. 경칩이면 종이 흰 호랑이에게 기름을 바르는 장면이 하나 더.
// 노점 아주머니: 우산 · 우비 · 흰/검은 티셔츠 (자딘스 크레센트) · 장난감 아저씨: 철마다 다른 물건 이야기 · 길에 앉은 노인: 적선 HK$20 (기부와 같은 선업 · 하루 한도도 같이)
const HK_RITUAL_FEE = 50 / HKD_RATE, HK_WARD_MIN = 30, HK_ALMS = 20 / HKD_RATE;
function hkSeason(): '' | 'lny' | 'moon' | 'xmas' {
  let m = 1, d = 1;
  try { const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Hong_Kong', month: 'numeric', day: 'numeric' }).formatToParts(new Date()); m = Number(p.find((x) => x.type === 'month')?.value ?? 1); d = Number(p.find((x) => x.type === 'day')?.value ?? 1); } catch { /* 기본값 */ }
  return (m === 1 && d >= 15) || (m === 2 && d <= 20) ? 'lny' : (m === 8 && d >= 25) || m === 9 || (m === 10 && d <= 8) ? 'moon' : m === 12 ? 'xmas' : '';
}
function hkJingzhe() {
  try { const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Hong_Kong', month: 'numeric', day: 'numeric' }).formatToParts(new Date()); const m = Number(p.find((x) => x.type === 'month')?.value), d = Number(p.find((x) => x.type === 'day')?.value); return m === 3 && d >= 3 && d <= 8; } catch { return false; }
}
async function hkTalk(role: 'ritual' | 'hawker' | 'toys' | 'beggar', name: string) {
  if (busy || dlg.isOpen || !world) return;
  const L = t(), M = L.hkMutter as Record<string, string[]>;
  if (role === 'hawker') { openStore('hawker', L.hkHawkerShop); return; }
  if (role === 'toys') { const ss = hkSeason(); void npcSay(name, pick(M[`toys${ss}`] ?? M.toys)); return; }
  busy = true;
  dlg.open({ name, exit: true });
  if (role === 'beggar') {
    await dlg.say(pick(M.beggar));
    const c = dlg.cancelled ? -1 : await dlg.choose([L.hkBegOpt.replace('{p}', moneyText(HK_ALMS)), L.hkBegNo]);
    if (c === 0) {
      const dd = daily();
      if (dd.donate >= 20) toast(L.donateLimit);
      else if (pay(HK_ALMS)) { dd.donate++; recordDeed('donate100'); save(state); if (!dlg.cancelled) await dlg.say(pick(L.hkBegThanks)); }
    }
    endTalk();
    return;
  }
  // 소인 때리기
  const left = Math.max(0, Math.ceil(((state.hkWard ?? 0) - Date.now()) / 60000));
  await dlg.say(pick(L.hkRitualHi));
  for (;;) {
    if (dlg.cancelled) break;
    const c = await dlg.choose([L.hkRitualOpt.replace('{p}', moneyText(HK_RITUAL_FEE)), L.hkRitualWhat, L.hkRitualBye]);
    if (c === 1) { for (const line of L.hkRitualWhatLines) { await dlg.say(line); if (dlg.cancelled) break; } continue; }
    if (c !== 0) break;
    if (left > 0) { await dlg.say(L.hkRitualAgain.replace('{m}', String(left))); break; }
    if ((state.wallet ?? 0) < HK_RITUAL_FEE) { await dlg.say(L.hkRitualPoor); break; }
    if (!pay(HK_RITUAL_FEE)) break;
    const steps = [...L.hkRitualSteps];
    if (hkJingzhe()) steps.splice(3, 0, L.hkRitualTiger);
    for (const line of steps) { await dlg.say(line); if (dlg.cancelled) break; }
    state.hkWard = Date.now() + HK_WARD_MIN * 60000; save(state);
    if (!dlg.cancelled) await dlg.say(L.hkRitualDone);
    toast(L.hkWardOn.replace('{m}', String(HK_WARD_MIN)), 'good');
    break;
  }
  endTalk();
}
// ───────────────────────── 89차 시내 택시 ─────────────────────────
// 승강장 기사(거리 양 끝)든 길에서 불러 세운 택시든 같은 행선지 목록: 그 도시 모든 구역의 중요한 곳 (종류마다 가장 가까운 하나) + 공항.
// 요금은 거리대로 (공항은 정액). 돈이 모자라도 태워 주지만, 내리자마자 기사가 요금을 내라며 덤빈다
// 162차: 흔한 곳(은행 · 편의점 · 약국 · 철물점 · 병원 · 우체국 · 광고판 빌딩)은 택시와 가장 가까운 하나만,
//   주요 시설(옥상 전망대 · 백화점 · 영화관 · 사찰 · 교회 · 모스크 · 구르드와라 · 법률사무소)은 그 도시에 있는 것 모두 — 이름과 함께
type CabKind = 'ujusae' | 'home' | 'bank' | 'mart' | 'pharmacy' | 'hardware' | 'clinic' | 'post' | 'adhall' | 'citytop' | 'dept' | 'cinema' | 'temple' | 'church' | 'mosque' | 'gurdwara' | 'law' | 'landmark' | 'airport';
const CAB_ORDER: CabKind[] = ['ujusae', 'home', 'landmark', 'bank', 'mart', 'pharmacy', 'hardware', 'clinic', 'post', 'adhall', 'citytop', 'dept', 'cinema', 'temple', 'church', 'mosque', 'gurdwara', 'law', 'airport'];
const CAB_MAJOR = new Set<CabKind>(['citytop', 'dept', 'cinema', 'temple', 'church', 'mosque', 'gurdwara', 'law', 'landmark']); // 164차 명소 (파리 개선문 · 그랑 팔레)
type CabDest = { kind: CabKind; zone: string; k: number; dist: number; fare: number; /** 주요 시설: 건물 이름 */ name?: string };
const CITY_IDS: Record<City, string[]> = { bkk: ZONE_IDS, seoul: SEOUL_IDS, hk: HK_IDS, paris: PARIS_IDS };
/** 건물 → 택시 행선지 종류 (들어갈 수 있는 곳만) */
function cabKindOf(b: Building): CabKind | null {
  if ((b as { lmk?: string }).lmk) return 'landmark'; // 164차 파리 명소: 들어가지는 못해도 그 앞까지
  if (b.cat === 'billboard') return 'adhall';
  if (b.cat === 'post') return 'post';
  if ((b as Building & { pois?: { t: string }[] }).pois?.[0]?.t === 'ownedhome') return 'home';
  if (!canEnter(b)) return null;
  const r = roomKindOf(b);
  if (r === 'citytop') return 'citytop'; // 162차 옥상 전망대 (도시마다 하나)
  if (r === 'bank' || r === 'temple' || r === 'church' || r === 'mosque' || r === 'gurdwara' || r === 'hardware' || r === 'clinic' || r === 'cinema' || r === 'mart' || r === 'pharmacy' || r === 'law') return r;
  if (r === 'dept' || r === 'mall') return 'dept';
  return null;
}
/** 거리 요금 (바트 셈 — 서울은 원으로 보인다): 기본 요금 + 칸마다 · 5 단위 */
/** 92차 공항에서 시내로: 공항 가는 값(CAB_FARE)을 기본요금으로 깔고, 시내 거리만큼 더한다 (공항 건물이 시내 안에 있어 가까운 곳이 너무 쌌다) */
function cabFareAir(city: City, dist: number) {
  const f = CAB_FARE[city] + dist * (city === 'bkk' ? 0.35 : 0.5);
  if (city === 'hk') return Math.round(f * HKD_RATE) / HKD_RATE; // 홍콩 달러 한 자리로
  if (city === 'paris') return Math.round(f * EUR_RATE) / EUR_RATE; // 164차 유로 한 자리로
  return Math.round(f / 5) * 5;
}
function cabFare(city: City, dist: number) {
  const f = city === 'seoul' ? 110 + dist * 0.5 : city === 'hk' ? 125 + dist * 0.5 : city === 'paris' ? 280 + dist * 0.6 : 50 + dist * 0.35; // 113차 홍콩 기본요금 HK$27.5 · 164차 파리 최저 €8 언저리
  if (city === 'hk') return Math.max(27, Math.round(f * HKD_RATE)) / HKD_RATE; // 113차 홍콩 달러 한 자리로 (기본요금 HK$27)
  if (city === 'paris') return Math.max(8, Math.round(f * EUR_RATE * 2) / 2) / EUR_RATE; // 164차 파리 50센트 단위 (최저 €8)
  return Math.max(5, Math.round(f / 5) * 5);
}
/** 지금 자리에서 종류마다 가장 가까운 곳 (이미 곁에 있는 곳은 뺀다) */
async function cabDests(city: City, fromAirport = false): Promise<CabDest[]> {
  const base = world?.zone.interior && street ? street : world; // 90차: 공항 안에서 부르면 바깥 승강장 자리에서 잰다
  if (!base) return [];
  const z0 = base.zone, o0 = z0.origin ?? { i: 0, j: 0 }, p = base.playerTile();
  const gx = p.i + o0.i, gy = p.j + o0.j;
  const best = new Map<CabKind, CabDest>();
  const majors: CabDest[] = [];
  const zones = await Promise.all(CITY_IDS[city].map((id) => loadZone(id).catch(() => null)));
  const score = new Map<CabKind, number>();
  const consider = (kind: CabKind, zone: Zone, k: number, i: number, j: number, pen = 0) => {
    const o = zone.origin ?? { i: 0, j: 0 }, dist = Math.hypot(i + o.i - gx, j + o.j - gy);
    if (dist < 9) return; // 이미 곁이다
    const d: CabDest = { kind, zone: zone.id, k, dist, fare: fromAirport ? cabFareAir(city, dist) : cabFare(city, dist) };
    if (CAB_MAJOR.has(kind)) { const b = zone.buildings[k]; if (b) d.name = buildingName(b, lang()); majors.push(d); return; } // 162차 주요 시설은 모두
    const sc = dist + pen;
    if (!best.has(kind) || sc < (score.get(kind) ?? Infinity)) { score.set(kind, sc); best.set(kind, d); }
  };
  // 118차 '병원': 큰 병원을 먼저 (작은 의원은 400칸 — 1.2km 먼 셈) · 치과 · 동물병원은 빼고 · 유흥 골목(소이 카우보이 · 나나 플라자) 안 의원은 빼고 — 병원 가자는데 소이 카우보이에 내려 주던 것
  const nightlife = (zone: Zone, i: number, j: number) => { if (city !== 'bkk') return false; const o = zone.origin ?? { i: 0, j: 0 }, a = i + o.i, c = j + o.j; return (a >= 576 && a <= 642 && c >= 434 && c <= 468) || Math.hypot(a - 237, c - 501) < 22; };
  const clinicPen = (b: Building) => { const ts = ((b as Building & { pois?: { t: string }[] }).pois ?? []).map((q) => q.t); if (ts.includes('hospital')) return 0; if (ts[0] === 'dentist' || ts[0] === 'veterinary') return -1; return 400; };
  for (const z of zones) {
    if (!z || !CITY_IDS[city].includes(z.id)) continue;
    // 172차: 택시는 우주새로 가지 않는다 — 우주새로 돌아가는 길은 일기장 (예전엔 행선지 맨 위에 우주새가 있었다)
    z.buildings.forEach((b, k) => {
      const kind = cabKindOf(b); if (!kind) return;
      const f = buildingFront(z, b); if (!f) return; // 문 앞에 걸어 닿을 수 없는 건물은 빼고
      if (kind === 'clinic') { const pen = clinicPen(b); if (pen < 0 || nightlife(z, f[0], f[1])) return; consider(kind, z, k, f[0], f[1], pen); return; }
      consider(kind, z, k, f[0], f[1]);
    });
  }
  const out = CAB_ORDER.filter((k) => k !== 'airport' && best.has(k)).map((k) => best.get(k)!);
  // 한 시설이 여러 건물 조각으로 된 곳(같은 이름)은 가장 가까운 하나로 · 백화점은 큰 곳(몰 · 넓은 건물)만 — 없으면 가장 가까운 하나
  const big = (d: CabDest) => { const b = zones.find((z) => z?.id === d.zone)?.buildings[d.k]; return !!b && (isMall(b) || b.w * b.d >= 60); };
  const uniq = new Map<string, CabDest>();
  for (const d of majors) {
    if (d.kind === 'dept' && !big(d)) continue;
    const key = d.kind === 'cinema' ? 'cinema|' : `${d.kind}|${d.name ?? ''}`, o = uniq.get(key); // 172차(2): 극장 · 영화관은 택시를 부른 자리에서 가장 가까운 한 곳만 (파리 극장 셋이 다 뜨던 것)
    if (!o || d.dist < o.dist) uniq.set(key, d);
  }
  if (![...uniq.values()].some((d) => d.kind === 'dept')) { const near = majors.filter((d) => d.kind === 'dept').sort((a, b) => a.dist - b.dist)[0]; if (near) uniq.set('dept|', { ...near, name: undefined }); }
  const list = [...uniq.values()].map((d) => (d.name && d.name === t().cabKinds[d.kind] ? { ...d, name: undefined } : d)); // 이름이 종류와 같으면 ('영화관') 한 번만
  list.sort((a, b) => CAB_ORDER.indexOf(a.kind) - CAB_ORDER.indexOf(b.kind) || a.dist - b.dist);
  out.push(...list);
  if (!fromAirport) out.push({ kind: 'airport', zone: '', k: -1, dist: 0, fare: CAB_FARE[city] });
  if (trait() === 'cabbie') for (const d of out) d.fare = Math.round(d.fare * 50) / 100; // 122차 택시 기사: 아는 기사들이라 절반
  return out;
}
/** 행선지 그림: 종류마다 작은 표지 */
function cabIcon(kind: CabKind) {
  const c = document.createElement('canvas'); c.width = c.height = 32; c.className = 'icon';
  const g = c.getContext('2d')!;
  const COL: Record<CabKind, string> = { landmark: '#8a6a3a', ujusae: '#3a6a9a', home: '#8a5a3a', bank: '#2f7a5a', adhall: '#2a2f3a', temple: '#c8902e', church: '#6a4a8a', mosque: '#2a7a6a', gurdwara: '#d87a2a', hardware: '#7a6a4a', mart: '#3a8a4a', pharmacy: '#2a8a8a', citytop: '#4a5a8a', law: '#5a4a3a', dept: '#a83a5a', clinic: '#c83a3a', cinema: '#5a1a2a', post: '#d8a82a', airport: '#2f6fb0' };
  g.fillStyle = COL[kind]; g.beginPath(); g.roundRect(3, 3, 26, 26, 6); g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.9)'; g.fillStyle = '#fff'; g.lineWidth = 2; g.lineJoin = 'round'; g.lineCap = 'round';
  const P = (pts: number[], fill = false) => { g.beginPath(); g.moveTo(pts[0], pts[1]); for (let k = 2; k < pts.length; k += 2) g.lineTo(pts[k], pts[k + 1]); if (fill) g.fill(); else g.stroke(); };
  switch (kind) {
    case 'ujusae': P([9, 16, 16, 10, 23, 16]); P([11, 15, 11, 23, 21, 23, 21, 15]); g.beginPath(); g.arc(16, 18, 2, 0, 7); g.fill(); break;
    case 'home': P([8, 16, 16, 9, 24, 16]); P([10, 15, 10, 24, 22, 24, 22, 15]); P([15, 24, 15, 19, 18, 19, 18, 24]); break;
    case 'bank': P([8, 13, 16, 8, 24, 13], true); for (const x of [10, 14.5, 19, 23]) P([x - 0.5, 14, x - 0.5, 22]); P([8, 24, 24, 24]); break;
    case 'adhall': g.strokeRect(7, 9, 18, 11); P([16, 20, 16, 25]); P([12, 25, 20, 25]); g.fillRect(10, 12, 8, 2); g.fillRect(10, 16, 12, 1.5); break;
    case 'temple': P([16, 6, 16, 9]); P([9, 15, 16, 9, 23, 15], true); g.fillRect(11, 15, 10, 8); P([8, 24, 24, 24]); break;
    case 'church': P([16, 6, 16, 12]); P([13, 8.5, 19, 8.5]); P([10, 16, 16, 12, 22, 16]); P([11, 16, 11, 24, 21, 24, 21, 16]); break;
    case 'mosque': g.beginPath(); g.arc(16, 17, 6, Math.PI, 0); g.fill(); g.fillRect(10, 17, 12, 7); P([16, 7, 16, 11]); P([24, 10, 24, 24]); break;
    case 'gurdwara': g.beginPath(); g.arc(16, 15, 5, Math.PI, 0); g.fill(); g.fillRect(9, 15, 14, 9); P([16, 6, 16, 10]); break;
    case 'hardware': P([9, 23, 19, 13]); P([17, 9, 23, 15]); P([19, 8, 24, 13]); break;
    case 'dept': P([10, 12, 22, 12, 23, 24, 9, 24, 10, 12]); P([13, 12, 13, 10]); g.beginPath(); g.arc(16, 11, 3, Math.PI, 0); g.stroke(); break;
    case 'clinic': g.fillRect(14, 8, 4, 16); g.fillRect(8, 14, 16, 4); break;
    case 'cinema': g.strokeRect(8, 11, 16, 12); for (const x of [10, 15, 20]) g.fillRect(x, 8, 3, 2); P([14, 14, 14, 20, 19, 17], true); break;
    case 'post': g.strokeRect(8, 11, 16, 11); P([8, 11, 16, 17, 24, 11]); break;
    case 'airport': P([7, 18, 25, 13]); P([14, 16, 11, 9]); P([17, 15, 21, 22]); P([22, 14, 25, 10]); break;
    case 'mart': P([8, 11, 11, 11, 13, 20, 22, 20, 24, 13, 12, 13]); g.beginPath(); g.arc(14, 23.5, 1.4, 0, 7); g.arc(21, 23.5, 1.4, 0, 7); g.fill(); break; // 장바구니 수레
    case 'pharmacy': g.fillRect(14, 8, 4, 16); g.fillRect(8, 14, 16, 4); g.fillStyle = COL.pharmacy; g.fillRect(15, 15, 2, 2); break;
    case 'citytop': g.fillRect(12, 10, 8, 15); P([16, 5, 16, 10]); for (const y of [13, 17, 21]) { g.fillStyle = COL.citytop; g.fillRect(14, y, 4, 1.5); } g.fillStyle = '#fff'; P([8, 25, 24, 25]); break; // 높은 건물 · 안테나
    case 'landmark': g.fillRect(9, 11, 14, 14); g.fillRect(8, 8, 16, 2); g.fillStyle = COL.landmark; g.beginPath(); g.arc(16, 20, 3.6, Math.PI, 0); g.lineTo(19.6, 25); g.lineTo(12.4, 25); g.closePath(); g.fill(); break; // 164차 개선문 꼴 (아치 문)
    case 'law': P([16, 8, 16, 24]); P([9, 11, 23, 11]); P([9, 11, 7, 17, 11, 17, 9, 11]); P([23, 11, 21, 17, 25, 17, 23, 11]); P([12, 24, 20, 24]); break; // 저울
  }
  return c;
}
/** 택시 행선지 창 (고르면 그 행선지, 닫으면 null) */
/** 90차 택시 기사의 소문: 행선지를 고르는 동안 한 줄 (도시 이야기 · 필드 보스 · 광고판) */
function cabRumor(city: City): string {
  const L = t(), pool = [...(city === 'hk' ? L.cabRumorHk : city === 'paris' ? X164[lang()].cabRumor : L.cabRumor[city]), ...L.cabRumorAny];
  const fb = city === 'bkk' ? Object.entries(state.fb ?? {}).find(([k, v]) => FB_REAL[k] && v.alive && !v.dead) : undefined; // 113차: 수쿰빗 필드 보스 소문은 방콕 기사만
  if (fb && Math.random() < 0.5) { const nm = (L.fbName as Record<string, string>)[fb[0]] ?? fb[0]; return L.cabRumorBoss.replace('{name}이(가)', nm + iGa(nm)).replace('{name}', nm).replace('{zone}', L.zones[fb[1].alive!.zone] ?? ''); }
  return pick(pool);
}
function openCabMenu(city: City, from: 'rank' | 'street' | 'airport'): Promise<CabDest | null> {
  closeMenus();
  document.querySelector('.store-panel')?.remove();
  const L = t();
  const el = document.createElement('div');
  el.className = 'store-panel shop-menu cab-panel';
  el.innerHTML = `<div class="menu-head"><b></b><button class="menu-close">✕</button></div><p class="store-line"></p><p class="cab-rumor"></p><div class="menu-list"></div><p class="cab-note"></p>`;
  el.querySelector('.menu-head b')!.textContent = L.cabDriver;
  el.querySelector('.store-line')!.textContent = pick(from === 'street' ? L.cabWhereStreet : from === 'airport' ? L.cabBackAsk : L.cabWhere);
  el.querySelector('.cab-rumor')!.textContent = cabRumor(city);
  const list = el.querySelector('.menu-list')!, note = el.querySelector('.cab-note') as HTMLElement;
  list.innerHTML = `<p class="cab-wait">${L.cabFinding}</p>`;
  document.body.appendChild(el);
  return new Promise((res) => {
    let done = false;
    const finish = (d: CabDest | null) => { if (done) return; done = true; el.remove(); res(d); };
    (el.querySelector('.menu-close') as HTMLButtonElement).onclick = () => finish(null);
    // 다른 창이 이 창을 걷어 내도 (closeMenus 등) 기다림이 남지 않게
    const mo = new MutationObserver(() => { if (!el.isConnected) { mo.disconnect(); finish(null); } });
    mo.observe(document.body, { childList: true });
    void cabDests(city, from === 'airport').then((ds) => {
      if (done) return;
      list.innerHTML = '';
      const wallet = state.wallet ?? 0;
      for (const d of ds) {
        const row = document.createElement('button');
        row.className = 'menu-item' + (wallet < d.fare ? ' short' : '');
        row.appendChild(cabIcon(d.kind));
        const nm = document.createElement('span'); nm.className = 'name'; nm.textContent = d.name ? `${L.cabKinds[d.kind]} · ${d.name}` : L.cabKinds[d.kind]; // 162차 주요 시설은 이름까지
        // 같은 구역이면 거리만, 다른 구역이면 구역 이름도 (한 칸 = 3 m)
        const m = d.dist * 3, far = m >= 950 ? `${(m / 1000).toFixed(1)} km` : `${Math.max(50, Math.round(m / 50) * 50)} m`;
        const ef = document.createElement('span'); ef.className = 'effect'; ef.textContent = d.kind === 'airport' ? L.airportOf[city] : d.zone === world?.zone.id ? far : `${L.zones[d.zone] ?? d.zone} · ${far}`;
        const pr = document.createElement('span'); pr.className = 'price'; pr.textContent = moneyText(d.fare);
        row.append(nm, ef, pr);
        row.onclick = () => finish(d);
        list.appendChild(row);
      }
      note.hidden = true; // 139차: '요금이 모자라도 태워는 준다' 안내 지움
    });
  });
}
/** 승강장 기사 · 불러 세운 택시: 행선지를 고르면 로딩 → 그 건물 앞 (공항은 출국장 안) */
async function cabTalk(from: 'rank' | 'street' | 'airport' = 'rank') {
  const inAir = from === 'airport';
  if (trait() === 'eco' && !inAir) { toast(TRAIT_TX[lang()].ecoCab, 'evil'); if (from === 'street') world?.cabRelease(false); return; } // 122차 환경운동가: 택시는 타지 않는다 (공항 안에서 나갈 때만 — 걸어서 나갈 길이 없다)
  if (!world || busy || dlg.isOpen || (inAir ? world.zone.interior?.kind !== 'airport' : !!world.zone.interior) || realm() !== 'real') { if (from === 'street') world?.cabRelease(false); return; }
  const city = hereCity();
  const d = await openCabMenu(city, from);
  if (!d || !world || (inAir ? world.zone.interior?.kind !== 'airport' : !!world.zone.interior) || busy || dlg.isOpen) { world?.cabRelease(false); return; }
  await cabRide(d, city);
}
async function cabRide(d: CabDest, city: City) {
  if (!world) return;
  const L = t(), unpaid = (state.wallet ?? 0) < d.fare;
  if (!unpaid) { state.wallet = (state.wallet ?? 0) - d.fare; ecoLog('spend', 'travel', d.fare); save(state); renderHud(); }
  busy = true;
  const w0 = world;
  const angry = () => { const w1 = world; if (unpaid && w1) setTimeout(() => { if (world === w1) w1.spawnAngryCab(pick(d.kind === 'airport' ? L.cabDemand : L.cabDemandCity)); }, 900); };
  try {
    if (d.kind === 'airport') {
      const out = w0.playerTile();
      const fx = loadFx(L.cabRideAir);
      await fx.covered;
      w0.cabRelease(true);
      if (world === w0 && !w0.zone.interior) { openAirport(city, out); await world?.dressed(); toast(L.airportHint); }
      fx.done();
      angry();
      return;
    }
    const label = d.name ?? L.cabKinds[d.kind];
    const shown = loadingShow(L.cabRideTo.replace('{place}', label));
    // 90차: 공항 안에서 탔으면 덮개 아래에서 먼저 바깥(승강장 구역)으로
    if (w0.zone.interior?.kind === 'airport') { await shown; leaveInterior(true); }
    const ws = world;
    if (!ws) { loadingDrop(); return; }
    if (d.zone === ws.zone.id) {
      await shown;
      ws.cabRelease(true);
      const f = ws.frontTile(d.k);
      if (f) ws.placeNear(f[0], f[1], state.hp ?? maxHp());
      snapPos(); save(state);
      for (let k = 0; k < 2; k++) await new Promise<void>((r) => requestAnimationFrame(() => r()));
      await loadingHide();
    } else {
      const next = await loadZone(d.zone);
      loadingProgress(0.5);
      await shown;
      if (world !== ws) { loadingDrop(); return; }
      loadingProgress(0.62);
      ws.cabRelease(true);
      const want = ws.realm;
      await swapZone(next, (w) => w.frontTile(d.k) ?? [next.door.i, next.door.j]);
      if (want !== 'ghost' && world) joinNet(world);
    }
    if (unpaid) angry();
    else toast(L.cabArrived.replace('{place}', label), 'good');
  } catch (e) {
    loadingDrop();
    console.warn('cab', e);
  } finally {
    busy = false;
  }
}
/** 87차: 공항 입구 안에서 기다리는 기사 (말을 걸거나 출구로 걸어가면) — 88차: 돈이 모자라면 일단 태우고, 시내에 내리자마자 요금을 내라며 덤빈다 (도망치거나 싸운다) */
/** 169차 파리: 진압 경찰을 거듭 쳐 연행됐다 — 승합차 · 유치장 하룻밤 · 벌금(금지된 시위 참가 정액 135유로) · 악행 · 처음 들어선 큰길에서 풀려난다 */
async function parisArrest() {
  const w = world;
  if (!w) return;
  for (let k = 0; k < 40 && (busy || dlg.isOpen); k++) await new Promise((r) => setTimeout(r, 250)); // 다른 대화가 열려 있으면 끝나기를 기다린다
  if (world !== w || w.isDead || busy || dlg.isOpen) { w.arrestCancel(); return; } // 떠났다 · 쓰러졌다 · 다른 일이 끝나지 않았다
  const X = X169[lang()];
  busy = true;
  closeMenus();
  dlg.open({ name: '', monologue: true }); await dlg.say(X.cuffed[1]); dlg.close();
  const fx = loadFx(X.station);
  await fx.covered;
  w.parisReleased();
  fx.done();
  dlg.open({ name: '', monologue: true }); for (const l of X.cell) await dlg.say(l); dlg.close();
  dlg.open({ name: X.officer });
  for (const l of COP_STATION) await dlg.say(l);
  const fine = Math.round(PARIS_FINE_EUR / EUR_RATE), have = Math.max(0, Math.floor(state.wallet ?? 0)), paid = Math.min(have, fine);
  state.wallet = have - paid;
  ecoLog('spend', 'fine', paid);
  recordDeed('copAssault');
  save(state); updateHud();
  await dlg.say(paid <= 0 ? X.finedNone : (paid < fine ? X.finedShort : X.fined).replace('{n}', moneyText(paid)));
  dlg.close();
  busy = false;
  toast(X.released);
}
async function cabBack() {
  // 90차: 공항에서 나올 때도 시내 행선지를 고른다 (승강장 · 길 택시와 같은 목록, 공항만 빠진다)
  await cabTalk('airport');
}
/** 122차 공항 카운터: 공고가 붙었거나 이곳이 내 일터면 먼저 묻는다 (항공권 · 공고 · 출근 · 퇴사) — 아니면 바로 항공권 */
async function airportCounter() {
  if (busy || dlg.isOpen || world?.zone.interior?.kind !== 'airport') return;
  const L = t(), TT = TRAIT_TX[lang()], city = hereCity();
  const mine = isMyAirportJob(city);
  const po = mine ? null : airportPosting(city, jobMul(city));
  if (!mine && !po) { openTickets(); return; }
  if (world.isWorkingInside) { openTickets(); return; } // 일하는 중엔 표만
  busy = true;
  dlg.open({ name: `${L.airportOf[city]} · ${TT.airportSub}`, exit: true });
  await dlg.say(mine ? TT.airportHiMine : TT.airportHiPost);
  if (dlg.cancelled) { dlg.close(); busy = false; return; }
  const opts = [L.ticketTitle, mine ? TT.airportWork.replace('{w}', moneyText(state.job!.wage)) : TT.airportOpt.replace('{lo}', moneyText(po!.lo)).replace('{hi}', moneyText(po!.hi)), ...(mine ? [L.jobQuitOpt] : []), L.jobTalkBye];
  const c = await dlg.choose(opts);
  dlg.close(); busy = false;
  if (c === 0) openTickets();
  else if (c === 1 && !mine) openJobPost(AIRPORT_K);
  else if (c === 1 && mine) { const js = jobStartAt(AIRPORT_K); if (js && world) { world.beginWorkInside(state.job!.name, js.drain); save(state); } }
  else if (c === 2 && mine) void jobQuitTalk();
}
/** 87차 항공사 카운터: 가게처럼 행선지 목록에서 표를 산다 (지금 도시에서 떠나는 편만) */
function openTickets() {
  if (trait() === 'eco') { toast(TRAIT_TX[lang()].ecoFly, 'evil'); return; } // 122차 환경운동가
  closeMenus();
  document.querySelector('.store-panel')?.remove();
  const L = t(), here = hereCity();
  const el = document.createElement('div');
  el.className = 'store-panel shop-menu';
  el.innerHTML = `<div class="menu-head"><b></b><button class="menu-close">✕</button></div><p class="store-line"></p><div class="menu-list"></div>`;
  el.querySelector('.menu-head b')!.textContent = L.ticketTitle;
  el.querySelector('.store-line')!.textContent = L.ticketLine;
  (el.querySelector('.menu-close') as HTMLButtonElement).onclick = () => el.remove();
  const list = el.querySelector('.menu-list')!;
  const draw = () => {
    list.innerHTML = '';
    for (const f of FLIGHTS.filter((x) => x.from === here)) for (const biz of [false, true]) {
      const owned = state.ticket === f.to && !!state.ticketBiz === biz, city = L.ticketCity[f.to], price = biz ? f.biz : f.price;
      const row = document.createElement('button');
      row.className = 'menu-item' + (owned ? ' dim' : '') + (biz ? ' biz' : '');
      row.appendChild(ticketIcon(f.to, biz));
      const nm = document.createElement('span'); nm.className = 'name'; nm.textContent = `${L.ticketTo.replace('{city}', city)} · ${biz ? L.ticketBiz : L.ticketEco}`;
      const ef = document.createElement('span'); ef.className = 'effect'; ef.textContent = owned ? L.ticketOwned : biz ? L.ticketBizFx : '';
      const pr = document.createElement('span'); pr.className = 'price'; pr.textContent = owned ? '' : moneyText(price);
      row.append(nm, ef, pr);
      row.onclick = () => {
        if (owned || busy) return;
        // 113차: 이미 다른 표를 들고 있으면 바꿔 준다 (차액만) — 118차: 같은 행선지의 좌석 등급을 바꿀 때도
        const old = state.ticket ? FLIGHTS.find((x) => x.from === here && x.to === state.ticket) : undefined;
        const back = old ? (state.ticketBiz ? old.biz : old.price) : 0;
        if ((state.wallet ?? 0) + back < price) { toast(L.noMoney); return; }
        const diff = price - back;
        state.wallet = (state.wallet ?? 0) - diff;
        if (diff > 0) ecoLog('spend', 'travel', diff); else if (diff < 0) ecoLog('earn', 'bonus', -diff);
        const oldName = old ? `${L.ticketCity[old.to]}${state.ticketBiz ? ` · ${L.ticketBiz}` : ''}` : '';
        state.ticket = f.to; state.ticketBiz = biz || undefined; save(state); renderHud();
        const cityLbl = biz ? `${city} · ${L.ticketBiz}` : city;
        toast(old ? L.ticketSwap.replace('{old}', oldName).replace('{city}', cityLbl) : L.ticketBought.replace('{city}', cityLbl), 'good');
        draw();
      };
      list.appendChild(row);
    }
  };
  draw();
  document.body.appendChild(el);
}
/** 탑승권 아이콘: 행선지 색 띠 · 비행기 · 뜯는 선 */
function ticketIcon(to: City, biz = false) {
  const c = document.createElement('canvas');
  c.width = c.height = 32; c.className = 'icon';
  const g = c.getContext('2d')!;
  const band = to === 'bkk' ? '#6a2a78' : to === 'hk' ? '#1f7a72' : to === 'paris' ? '#1e3a6e' : '#2f6fb0';
  g.fillStyle = biz ? '#232028' : '#f6f1e4'; g.beginPath(); g.roundRect(2, 8, 28, 16, 2); g.fill(); // 118차: 비즈니스석은 검은 표에 금빛 테
  g.strokeStyle = biz ? '#d8b24a' : '#8a7a5a'; g.lineWidth = 1; g.stroke();
  g.fillStyle = biz ? '#d8b24a' : band; g.fillRect(2.5, 8.5, 27, 4);
  g.strokeStyle = '#b0a080'; g.setLineDash([1.5, 1.5]); g.beginPath(); g.moveTo(22.5, 13); g.lineTo(22.5, 23.5); g.stroke(); g.setLineDash([]);
  g.fillStyle = biz ? '#f2e2b0' : '#3a3a44'; // 작은 비행기
  g.beginPath(); g.moveTo(6, 18); g.lineTo(18, 18); g.lineTo(20, 17); g.lineTo(18, 16); g.lineTo(6, 16); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(11, 17); g.lineTo(14, 13.5); g.lineTo(15.5, 13.5); g.lineTo(14, 17); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(11, 17); g.lineTo(14, 20.5); g.lineTo(15.5, 20.5); g.lineTo(14, 17); g.closePath(); g.fill();
  g.fillRect(6, 15, 1.5, 4);
  g.fillStyle = '#8a7a5a'; g.fillRect(24.5, 15, 3, 1); g.fillRect(24.5, 17.5, 4, 1); g.fillRect(24.5, 20, 2.5, 1);
  return c;
}
async function immigration() {
  const L = t();
  if (busy || dlg.isOpen || !world) return;
  if (trait() === 'eco' && !adminPass()) { toast(TRAIT_TX[lang()].ecoFly, 'evil'); return; } // 122차 환경운동가
  let to = state.ticket; // 87차: 산 표의 행선지로 (도시가 늘어도 그대로)
  if ((!to || to === state.region) && adminPass()) to = state.region === 'seoul' ? 'bkk' : 'seoul'; // (관리자: 홍콩에서는 서울로) // 94차 후속: 관리자 투명 — 표 없이 다른 도시로
  if (!to || to === state.region) { toast(L.immigNoTicket); return; }
  document.querySelector('.store-panel')?.remove(); // 항공권 목록을 연 채로 심사대에 닿아도 창은 두고 간다
  busy = true;
  dlg.open({ name: L.immigOfficer, exit: true });
  // 98차: 외국인으로 들어가는 도시면 입국 수수료 (모국으로 돌아가면 공짜) — 도장을 찍기 전에 묻는다. 지갑에서 먼저, 모자라면 통장에서
  const from = (state.region ?? 'bkk') as NatCity;
  const visa = !adminPass() && isForeignIn(state.nation, to) ? VISA_FEE : 0;
  const lines = L.immigLines as string[];
  for (const line of lines.slice(0, -1)) await dlg.say(line);
  if (visa > 0 && !dlg.cancelled) {
    await dlg.say(L.visaLine.replace('{city}', L.cityShort[to] ?? to).replace('{a}', moneyText(visa)));
    if ((state.wallet ?? 0) + (state.bank ?? 0) < visa) { if (!dlg.cancelled) await dlg.say(L.visaPoor.replace('{a}', moneyText(visa))); endTalk(); return; }
    const c = dlg.cancelled ? -1 : await dlg.choose([L.visaPayBtn, L.visaNoBtn]);
    if (c !== 0) { endTalk(); return; }
  }
  if (!dlg.cancelled && lines.length) await dlg.say(lines[lines.length - 1]); // (도장 찍는 소리) 다음 분.
  const ok = !dlg.cancelled;
  endTalk();
  if (!ok) return;
  if (visa > 0) {
    const w0 = Math.min(state.wallet ?? 0, visa);
    state.wallet = (state.wallet ?? 0) - w0; state.bank = Math.max(0, (state.bank ?? 0) - (visa - w0));
    ecoLog('spend', 'travel', visa); toast(L.visaPaid.replace('{a}', moneyText(visa)));
  }
  // 98차: 외국인은 떠날 때 이 도시에서 산 물건 값의 부가세를 돌려받는다 (방콕 7% · 서울 10%)
  if (isForeignIn(state.nation, from)) {
    const spent = state.vat?.[from] ?? 0, back = Math.floor(spent * (VAT_RATE[from] ?? 0));
    if (state.vat) delete state.vat[from];
    if (back > 0) { state.wallet = (state.wallet ?? 0) + back; ecoLog('earn', 'bonus', back); toast(L.vatRefund.replace('{a}', moneyText(back)).replace('{city}', L.cityShort[from] ?? from).replace('{p}', String(Math.round((VAT_RATE[from] ?? 0) * 100))), 'good'); }
  }
  save(state); updateHud();
  busy = true;
  const biz = !!state.ticketBiz; // 118차
  const el = planeWindow(biz ? L.flightBizLine : to === 'hk' ? L.flightLineHk : to === 'paris' ? X164[lang()].flightLine : L.flightLine[to === 'seoul' ? 0 : 1], L.flightTower); // 54차: 비행기 창밖 — 구름 사이로 천국의 지붕 빌딩이 잠깐 스친다
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  await new Promise((r) => setTimeout(r, 6200));
  delete state.ticket; delete state.ticketBiz;
  state.region = to;
  setTimeout(jobWatch, 4000); // 170차 후속: 나라를 옮기면 그 나라 일자리는 퇴사 (내린 뒤 문자로)
  if (biz) state.flyBuff = { hp: Math.round(maxHp()), until: Date.now() + BIZ_BUFF_MS }; // 118차: 내리면 한동안 체력 두 배
  save(state);
  if (world.zone.interior) dropInterior();
  if (world) { world.destroy(); world = null; net.leaveZone(); }
  busy = false;
  await enterWorld('door');
  const wNow = world as WorldScene | null; // (await 뒤라 다시 읽는다)
  if (wNow && !wNow.zone.interior) openAirport(to, wNow.playerTile()); // 87차: 내린 곳은 그 도시 공항 안 (시내로는 입구의 택시로)
  await (world as WorldScene | null)?.dressed(3000);
  el.classList.remove('show'); setTimeout(() => el.remove(), 900);
  toast(to === 'hk' ? L.landedHk : to === 'paris' ? X164[lang()].landed : L.landed[to === 'seoul' ? 0 : 1], 'good');
  toast(L.arrivedAt.replace('{place}', L.airportOf[to]));
  if (biz) { const bw = world as WorldScene | null; bw?.setBuffHp(bizBuff()); paintOver(); toast(L.bizBuffOn, 'good'); }
  if (state.nation && !isForeignIn(state.nation, to)) toast(L.homeWelcome.replace('{n}', nationName(state.nation, lang())), 'good'); // 98차: 모국으로 돌아오면
}
/** 54차 비행기 창: 둥근 창 너머로 구름이 흐르고, 한가운데쯤 끝이 보이지 않는 금빛 탑이 구름 사이로 잠깐 지나간다 */
function planeWindow(line: string, towerLine: string) {
  const el = document.createElement('div');
  el.className = 'sleep-cover plane-cover';
  el.innerHTML = '<canvas class="plane-win"></canvas><p></p>';
  const p = el.querySelector('p')!; p.textContent = line;
  const cv = el.querySelector('canvas') as HTMLCanvasElement;
  const W = 240, H = 340, dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = W * dpr; cv.height = H * dpr; cv.style.width = `${W}px`; cv.style.height = `${H}px`;
  const g = cv.getContext('2d')!; g.scale(dpr, dpr);
  const clouds = Array.from({ length: 14 }, () => ({ x: Math.random() * W * 1.6, y: 40 + Math.random() * (H - 60), r: 26 + Math.random() * 50, v: 40 + Math.random() * 70, near: Math.random() < 0.4 }));
  const t0 = performance.now(); let said = false;
  const frame = (now: number) => {
    if (!el.isConnected) return;
    const t = (now - t0) / 1000;
    g.save();
    g.beginPath(); g.roundRect(14, 14, W - 28, H - 28, 90); g.clip();
    const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#4a78c8'); sky.addColorStop(0.6, '#9cc0ec'); sky.addColorStop(1, '#e8f0fa'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
    for (const c of clouds) if (!c.near) { const x = ((c.x - t * c.v * 0.5) % (W * 1.6) + W * 1.6) % (W * 1.6) - W * 0.3; g.fillStyle = 'rgba(255,255,255,0.55)'; g.beginPath(); g.ellipse(x, c.y, c.r, c.r * 0.38, 0, 0, Math.PI * 2); g.fill(); }
    // 탑: 2.2초쯤 오른쪽에서 들어와 왼쪽으로 (먼 곳이라 느리게) — 위는 구름 위로 끝없이
    const tx = W + 60 - (t - 1.6) * 70;
    if (tx > -80 && tx < W + 80) {
      const a = Math.max(0, Math.min(1, (t - 1.6) * 0.8, (W + 80 - tx) / 60, (tx + 80) / 60)) * 0.85;
      for (let k = 0; k < 9; k++) { const w = 46 - k * 4.2, y1 = H - 20 - k * 38, y0 = y1 - 38; const gr = g.createLinearGradient(tx - w / 2, 0, tx + w / 2, 0); gr.addColorStop(0, `rgba(255,246,214,${a})`); gr.addColorStop(0.55, `rgba(236,214,150,${a})`); gr.addColorStop(1, `rgba(190,160,90,${a})`); g.fillStyle = gr; g.fillRect(tx - w / 2, y0, w, 38); g.fillStyle = `rgba(255,230,140,${a})`; g.fillRect(tx - w / 2 - 2, y1 - 3, w + 4, 3); for (let q = 0; q < 3; q++) { g.fillStyle = `rgba(255,250,220,${a * 0.9})`; g.fillRect(tx - w / 2 + 4 + q * (w - 10) / 3, y0 + 10, 3, 14); } }
      const beam = g.createLinearGradient(0, 0, 0, H * 0.5); beam.addColorStop(0, `rgba(255,248,210,${a * 0.6})`); beam.addColorStop(1, 'rgba(255,248,210,0)'); g.fillStyle = beam; g.fillRect(tx - 5, 0, 10, H * 0.5);
      if (!said && t > 2.6) { said = true; p.textContent = towerLine; }
    }
    for (const c of clouds) if (c.near) { const x = ((c.x - t * c.v) % (W * 1.6) + W * 1.6) % (W * 1.6) - W * 0.3; g.fillStyle = 'rgba(255,255,255,0.92)'; g.beginPath(); g.ellipse(x, c.y, c.r * 1.3, c.r * 0.5, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(x + c.r * 0.5, c.y - c.r * 0.25, c.r * 0.7, c.r * 0.4, 0, 0, Math.PI * 2); g.fill(); }
    g.restore();
    // 창틀 (두 겹) · 창 덮개
    g.lineWidth = 14; g.strokeStyle = '#e8e4dc'; g.beginPath(); g.roundRect(7, 7, W - 14, H - 14, 96); g.stroke();
    g.lineWidth = 3; g.strokeStyle = '#b8b2a6'; g.beginPath(); g.roundRect(15, 15, W - 30, H - 30, 88); g.stroke();
    g.fillStyle = '#efebe3'; g.beginPath(); g.roundRect(18, 14, W - 36, 34, [86, 86, 6, 6]); g.fill();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  return el;
}
/** 47차 침대: 구름 위 내 오두막에서는 잔다(체력 가득 · 꿈 한 조각). 현실의 집에서는 잠이 오지 않는다 — 호텔에 가면 잘 수 있다 */
async function bedAsk(room: string) {
  if (busy || dlg.isOpen) return;
  const L = t();
  busy = true;
  dlg.open({ name: '', monologue: true });
  if (room !== 'hhome') { await dlg.say(pick(L.bedNoSleep)); endTalk(); return; }
  await dlg.say(L.bedAsk);
  const c = await dlg.choose([L.bedSleep, L.ywNo]);
  const go = c === 0 && !dlg.cancelled;
  endTalk();
  if (go) await sleepScene(pick(L.dreamLines), true);
}
/** 잠드는 장면: 화면이 천천히 덮이고 한 줄이 떴다가 깬다 (대화창을 덮개 밑에 두지 않는다) */
/** 59차: 잠들 때 — 그곳의 꿈 한 줄 뒤에 몽롱한 혼잣말 한두 줄 (누르면 넘어간다). look: 천국은 밝게 · 지옥은 검붉게 */
async function sleepScene(text: string, look: boolean | 'heaven' | 'hell' | 'dark', heal = true) {
  busy = true;
  const L = t(), kind = look === true ? 'heaven' : look === false ? 'dark' : look;
  const el = document.createElement('div');
  el.className = 'sleep-cover' + (kind === 'heaven' ? ' heaven' : kind === 'hell' ? ' hell' : '');
  el.innerHTML = '<p></p>';
  const p = el.querySelector('p')!;
  document.body.appendChild(el);
  const mono = L.sleepMono, a = pick(mono);
  let b = pick(mono); for (let n = 0; n < 5 && b === a; n++) b = pick(mono);
  const lines = [text || a, ...(text ? [a] : []), ...(Math.random() < 0.4 ? [b] : [])];
  let skip: (() => void) | null = null;
  el.onclick = () => skip?.();
  const wait = (ms: number) => new Promise<void>((r) => { const tm = setTimeout(r, ms); skip = () => { clearTimeout(tm); r(); }; });
  requestAnimationFrame(() => el.classList.add('show'));
  await wait(500);
  for (const line of lines) {
    p.classList.remove('on'); await new Promise((r) => setTimeout(r, 380));
    p.textContent = line; p.classList.add('on');
    await wait(Math.min(6200, 2200 + [...line].length * 55));
  }
  if (heal) { world?.heal(maxHp()); state.hp = hpTop(); save(state); renderHud(); }
  el.classList.remove('show');
  setTimeout(() => el.remove(), 900);
  busy = false;
  if (heal) toast(L.slept, 'good');
}
/** 쌍둥이와 이야기 — 둘이 번갈아 떠든다. 가끔은 장난 */
async function twinsTalk() {
  if (busy || dlg.isOpen) return;
  const L = t();
  const sib = bodyLook().sex === 'f' ? '누나' : '형아';
  busy = true;
  dlg.open({ name: `${L.twinBoy} · ${L.twinGirl}` });
  { // 54차: 숨긴 물건 묻기 · 술래잡기 끼기
    const hid = state.twinHid;
    const opts = [L.twinJoinTag, ...(hid && !hid.told ? [L.twinWhere] : []), L.twinJustTalk];
    const c = await dlg.choose(opts);
    if (dlg.cancelled || c < 0) { endTalk(); return; }
    if (opts[c] === L.twinWhere && hid) { for (const line of L.twinConfess) await dlg.say(line.replaceAll('{sib}', sib)); hid.told = true; save(state); endTalk(); return; }
    if (opts[c] === L.twinJoinTag) { await dlg.say(pick(L.twinTagYes).replaceAll('{sib}', sib)); endTalk(); world?.startTag(); return; }
  }
  const conv = pick(L.twinTalk);
  for (const line of conv) await dlg.say(line.replaceAll('{sib}', sib));
  if (Math.random() < 0.25 && !state.twinHid) { // 54차: 진짜로 가방에서 하나를 숨긴다 (먹고 쓰는 것 중 하나 · 장착한 것은 손대지 않는다)
    const bag = state.bag ?? {}, eq = new Set(Object.values(state.equip ?? {}));
    const ks = Object.keys(bag).filter((k) => bag[k] > 0 && !eq.has(k) && itemByKey(k)?.cat === 'goods' && itemByKey(k)?.use !== 'diary');
    await dlg.say(pick(L.twinPrank));
    if (ks.length) { const k = ks[Math.floor(Math.random() * ks.length)]; bag[k] -= 1; if (bag[k] <= 0) delete bag[k]; state.twinHid = { key: k, n: 1 }; save(state); updateHud(); renderQuick(); }
    else await dlg.say(L.twinReturn);
  }
  dlg.close();
  busy = false;
}

/** 21차: 도시 끝의 택시 천사 — 아주 큰 날개로 다른 도시까지 태워 준다 (지금은 수쿰빗 안에서만. 서울·파타야는 아직 하늘길이 없다) */
async function talkToTaxi() {
  const L = t();
  busy = true;
  dlg.open({ name: L.taxiAngel });
  await dlg.say(L.taxiGreet);
  const here = world?.zone.id ?? homeZone();
  const far = here === ZONE_IDS[0] ? ZONE_IDS[ZONE_IDS.length - 1] : ZONE_IDS[0];
  const T = L.taxiTo;
  const c = await dlg.choose([T.asok, T.far.replace('{zone}', L.zones[far] ?? far), T.seoul, T.pattaya, T.no]);
  if (c === 2 || c === 3) { await dlg.say(L.taxiNotYet.replace('{city}', c === 2 ? T.seoul : T.pattaya)); dlg.close(); busy = false; return; }
  if (c !== 0 && c !== 1) { dlg.close(); busy = false; return; }
  await dlg.say(L.taxiFly);
  dlg.close();
  const fx = worldFade('heaven', true);
  await fx.covered;
  if (c === 0) await enterWorld('door');
  else {
    const z = await loadZone(far);
    const e = z.edges;
    const at: [number, number] = e ? [far === ZONE_IDS[0] ? e.i0 + 6 : e.i1 - 7, e.c] : [z.door.i, z.door.j + 2];
    await enterWorld(at, far);
  }
  fx.done();
  snapPos();
  save(state);
  busy = false;
}
/** 천국에서 손을 들면: 악행이 기록되고 현실로 떨어진다 (선행 보너스는 받지 못한다) */
/**
 * 53차 천국의 폭력 (천국에서도 손을 올릴 수 있다): 한 기회에 세 번까지.
 * 1 치안 천사 둘이 하늘에서 내려와 경고 · 2 때려서 반피 · 3 쓰러뜨려 천국의 지붕 빌딩 지하 감옥 (실제 시간 한 시간 뒤 징벌 천사의 심문).
 * 심문에서 1~3이면 마지막 기회를 받고 풀려난다(황색날개는 하루 동안 징벌로 자리를 비운다) · 4~5면 환생 로비로 — 루엔에게 빌면 남는다.
 * 마지막 기회를 받은 뒤 다시 세 번이면: 하늘에서 내려온 빛에 몸이 타고, 지옥 1층에서 눈을 뜬다 (염소대왕을 지나쳐 떨어진다)
 */
const hstrike = () => (state.hstrike ??= { n: 0 });
const ywAwayNow = () => (state.hstrike?.ywAway ?? 0) > Date.now();
/** 81차: 천국에서 누군가에게 손이 닿았다 — 치안 천사가 내려와 실제로 싸운다 (몇 번째인지만 센다. 그다음은 제압된 뒤에) */
function heavenAssault() {
  if (!world || realm() !== 'heaven') return;
  const hs = hstrike();
  recordDeed('angelAssault');
  hs.n = Math.min(3, hs.n + 1);
  hs.wanted = Date.now() + 15 * 60_000; // 15분 안에는 달아나도(건물 · 다시 접속) 다시 내려온다
  save(state);
  world.heavenGuards(hs.n);
}
/** 81차: 쫓기는 중(15분)에 천국 거리로 돌아왔다 — 치안 천사가 다시 내려온다 (건물에 숨었다 나오거나 다시 접속해도) */
function wantedTick() {
  const hs = state.hstrike;
  if (!world || scene !== 'world' || !hs?.wanted || busy || dlg.isOpen || world.zone.interior || world.isDead) return;
  if (hs.wanted < Date.now()) { hs.wanted = undefined; save(state); return; }
  if (!world.guardsOn) world.heavenGuards(hs.n || 1);
}
/** 81차: 치안 천사에게 체력 1까지 제압당했다 — 첫째 · 둘째는 경고, 셋째는 감옥 (마지막 기회를 쓴 뒤면 빛에 탄다) */
async function heavenSubdued() {
  const w = world;
  if (!w) return;
  const L = t(), hs = hstrike(), n = Math.max(1, Math.min(3, hs.n));
  hs.wanted = undefined; save(state);
  for (let k = 0; k < 40 && (busy || dlg.isOpen); k++) await new Promise((r) => setTimeout(r, 250)); // 다른 대화가 열려 있으면 끝나기를 기다린다
  busy = true;
  closeMenus();
  dlg.open({ name: L.deptTitles.guard });
  for (const line of L.hsubdue[n - 1]) await dlg.say(line);
  dlg.close();
  busy = false;
  if (n < 3 && !hs.last) { state.hp = 1; save(state); w.heavenRelease(); return; }
  hs.n = 0;
  if (hs.last) { hs.last = false; save(state); await burnToHell(); return; }
  hs.prison = Date.now() + 3600_000; hs.prisonAt = Date.now(); save(state);
  w.heavenRelease();
  await toPrison();
}
function prisonZone() {
  const outer = street ?? world!;
  const k = heavenMeta()?.palace ?? 0, pb = outer.zone.buildings[k];
  const out = pb ? { i: pb.i0 + Math.floor(pb.w / 2), j: pb.j0 + pb.d } : { i: outer.zone.door.i, j: outer.zone.door.j + 1 };
  const b = { i0: out.i, j0: out.j, w: 1, d: 1, h: 0, cat: 'hprison', color: '#ffffff' } as unknown as Building;
  return interiorZone(b, k, out, t().prisonName);
}
async function toPrison() {
  const L = t();
  busy = true;
  state.hp = Math.max(1, Math.round(maxHp() * 0.3)); save(state);
  const fx = loadFx(t().prisonName ?? '');
  await fx.covered;
  if (world?.zone.interior) swapRoom(prisonZone(), { i: 2, j: 3 });
  else { openRoom(prisonZone(), null, false, true); world?.placeNear(2, 3, state.hp); }
  fx.done();
  dlg.open({ name: '', monologue: true }); await dlg.say(L.prisonWake); dlg.close();
  busy = false;
}
/** 54차 감옥 뒷벽: 낙서하기(갇힐 때마다 하나) · 다른 영혼들의 낙서 보기 */
async function scrawlAsk() {
  const L = t();
  busy = true;
  dlg.open({ name: '', monologue: true, exit: true });
  await dlg.say(L.scrawlWall);
  const c = await dlg.choose([L.scrawlDraw, L.scrawlView, L.scrawlLeave]);
  dlg.close(); busy = false;
  if (c < 0 || c === 2 || dlg.cancelled) return;
  const hs = state.hstrike, stay = String(hs?.prisonAt ?? hs?.prison ?? 'free');
  openScrawl({ L, mode: c === 0 ? 'draw' : 'view', stay, posted: !!hs && hs.scrawled === stay, admin: !!net.account()?.admin, lang: lang(),
    leftMin: () => (state.hstrike?.prison ? Math.max(1, Math.ceil((state.hstrike.prison - Date.now()) / 60000)) : null),
    toast, onPosted: () => { if (state.hstrike) { state.hstrike.scrawled = stay; save(state); } } });
}
/** 1초마다: 감옥에 있어야 하는데 밖이면 데려가고 · 한 시간이 지나면 징벌 천사가 온다 */
let judging = false;
function prisonTick() {
  const hs = state.hstrike;
  if (!hs?.prison || !world || realm() !== 'heaven' || busy || dlg.isOpen || judging) return;
  if (world.zone.interior?.kind !== 'hprison') { void toPrison(); return; }
  if (Date.now() >= hs.prison) void prisonJudge();
}
async function jailerTalk() {
  if (busy || dlg.isOpen) return;
  busy = true;
  const L = t(), left = Math.max(1, Math.ceil(((state.hstrike?.prison ?? Date.now()) - Date.now()) / 60000));
  dlg.open({ name: L.deptTitles.jailer, exit: true });
  await dlg.say(state.hstrike?.prison ? L.prisonWait.replace('{m}', String(left)) : pick((L.mutter53 as Record<string, string[]>).hjailer));
  endTalk();
}
async function prisonJudge() {
  if (!world) return;
  judging = true; busy = true;
  const L = t(), hs = hstrike();
  world.spawnJudge();
  dlg.open({ name: '', monologue: true }); await dlg.say(L.prisonJudgeCome); dlg.close();
  dlg.open({ name: L.deptTitles.judge });
  let c = -1;
  while (c < 0) { await dlg.say(L.judgeAsk); c = await dlg.choose([...L.judgeAns]); if (dlg.cancelled) c = -1; }
  hs.prison = undefined;
  if (c <= 2) {
    for (const line of L.judgeMercy) await dlg.say(line);
    dlg.close();
    hs.last = true; hs.n = 0; hs.ywAway = Date.now() + 86400_000; hs.ywTell = true; save(state);
    const fx = loadFx(t().zones[street?.zone.id ?? ''] ?? ''); await fx.covered;
    leaveInterior(true);
    fx.done();
  } else {
    for (const line of L.judgeDown) await dlg.say(line);
    dlg.close();
    hs.exiled = true; hs.n = 0; save(state);
    const st = street?.heavenStair;
    const fx = loadFx(L.terraceName); await fx.covered;
    if (st) { const b: Building = { i0: st.i, j0: st.j, w: 1, d: 1, h: 0, cat: 'terrace', color: '#ffffff' }; swapRoom(interiorZone(b, -4, { i: st.i, j: st.j + 1 }, L.terraceName)); }
    fx.done();
    toast(L.exiledStay);
  }
  busy = false; judging = false;
}
/** 마지막 기회까지 쓰고 또: 빛에 타서 지옥 1층 (염소대왕을 지나쳐 떨어진다) */
async function burnToHell() {
  if (!world) return;
  busy = true;
  const L = t();
  void world.guardsLeave();
  await world.burnInLight();
  dlg.open({ name: '', monologue: true }); for (const line of L.burnLines) await dlg.say(line); dlg.close();
  busy = false;
  const hs = hstrike(); hs.exiled = false; hs.prison = undefined; save(state);
  if (world?.zone.interior && street) { world.destroy(); world = street; street = null; }
  await enterHell(1, 'fall');
}
/** 천국에서 쓰러지면: 잃는 것 없이 환생관 곁에서 깨어난다 */
function heavenFaint() {
  if (!world) return;
  state.hp = hpTop();
  save(state);
  world.revive(bodyLook());
  world.placeAtDoor(state.hp);
  toast(t().heavenFaint);
}

/**
 * 지옥에서 쓰러지면: 들고 있던 노전은 모두 그 자리에 떨어진다 (10분 안에 가서 주울 수 있다, 은행에 맡긴 것은 그대로).
 * 장비는 운이 없으면 하나 떨어뜨린다 (35%). 그 층의 휴식 마을에서 다시 일어난다
 */
/** 25차: 지금 악업으로 쓰러지면 가라앉을 층 (열린 층까지) — 지옥이 아니면 0 */
let pullWarned = 0;
function sinkTo() {
  const j = judgeMe(state.deeds ?? { good: 0, evil: 0 });
  // 45차: 죽음으로 씻겨 올라온 층보다 깊이 가라앉지 않는다 (씻긴 뒤에 새로 지은 악업이 더 깊으면 그만큼)
  const w = hellState().washed;
  return j.world === 'hell' ? Math.min(OPEN_FLOORS, w && j.floor <= (hellState().washFrom ?? 99) ? Math.min(j.floor, w) : j.floor) : 0;
}
/** 45차: 한 층에서 이만큼 쓰러지면 악업이 씻겨 위층에서 깨어난다 — 94차: 층마다 10번씩 쌓인다 (2층 20번 · 13층 130번) */
const deathsToRise = (f: number) => f * 10;
/** 94차: 이 층에서 씻김까지 남은 쓰러짐 (지옥에서 영혼을 쓰러뜨리면 그만큼 지워져 늘어난다) */
function washLeft(f: number) { const h = hellState(); return deathsToRise(f) - (h.deaths?.[f] ?? 0); }
/** 50차 suicide: 물 · 위험한 길에서 스스로 — 씻김 횟수에 들지 않는다 (가까운 마을로 가는 지옥인들의 길) */
function showHellDeath(suicide: boolean | 'oremet' = false, why?: DeathWhy) {
  const L = t();
  closeMenus();
  document.querySelector('.bag-panel')?.remove();
  const h = hellState();
  if (!suicide) addRecord('d', 'h' + h.floor); // 60차 3단계: 싸우다 죽은 기록 (지옥)
  if (suicide !== true && !state.crusade) h.died = (h.died ?? 0) + 1; // 102차: 환생 환전의 몫 — 지옥에서 쓰러진 횟수 (스스로 목숨을 끊은 것 · 정벌은 빼고)
  const sink = sinkTo();
  const deeper = sink > h.floor ? sink : 0;
  // 45차: 지옥에서 여러 번 쓰러지면 악업이 씻긴다 — 한 층에서 열 번이면 위층에서 깨어난다 (1층은 씻기지 않는다: 환생하려면 층주를 쓰러뜨려야 한다)
  let rise = 0, deathsHere = 0;
  if (!deeper && h.floor > 1 && !suicide) {
    h.deaths ??= {};
    deathsHere = h.deaths[h.floor] = (h.deaths[h.floor] ?? 0) + 1;
    if (deathsHere >= deathsToRise(h.floor)) {
      rise = h.floor - 1;
      h.deaths[h.floor] = 0;
      h.washFrom = Math.max(h.washFrom ?? 0, judgeMe(state.deeds ?? { good: 0, evil: 0 }).world === 'hell' ? (judgeMe(state.deeds ?? { good: 0, evil: 0 }) as { floor: number }).floor : 0);
      h.washed = Math.min(h.washed ?? 99, rise);
    }
  }
  const dropped = Math.floor(h.notes);
  h.notes -= dropped;
  ecoLog('spend', 'death', dropped, true);
  // 운이 없으면 장비 하나: 끼고 있던 것 중 하나 (없으면 가방의 장비 중 하나)
  let lost: string | null = null, held: string | null = null, lostN = 1;
  if (Math.random() < 0.35 * faithDropMul(effStats().fai)) { // 78차: 신앙이 높으면 덜 떨군다 (신앙 99 → 14%)
    const worn = Object.entries(state.equip ?? {}).filter(([, k]) => !!k) as [Slot, string][];
    const bagGear = Object.keys(state.bag ?? {}).filter((k) => (state.bag![k] ?? 0) > 0 && isGearItem(itemByKey(k)) && !itemByKey(k).wreck);
    // 93차: 소비 물건이 떨어질 때는 한 묶음에서 여러 개 (값싼 것은 3~6할 · 최대 20개) — 파편처럼 비싼 것(1,000닢 이상)은 한 개만
    const goods = Object.keys(state.bag ?? {}).filter((k) => (state.bag![k] ?? 0) > 0 && !!itemByKey(k) && itemByKey(k).cat === 'goods' && !itemByKey(k).one && !itemByKey(k).use && !itemByKey(k).keep); // 107차 지니는 물건은 쓰러져도 남는다
    let lostSlot: Slot | null = null;
    if (goods.length && (Math.random() < 0.4 || (!worn.length && !bagGear.length))) {
      lost = goods[Math.floor(Math.random() * goods.length)];
      const have = state.bag![lost] ?? 1, it = itemByKey(lost);
      lostN = (it.price ?? 0) >= 1000 ? 1 : Math.max(1, Math.min(20, have, Math.ceil(have * (0.3 + Math.random() * 0.3))));
    } else if (worn.length) { const [slot, k] = worn[Math.floor(Math.random() * worn.length)]; lost = k; lostSlot = slot; }
    else if (bagGear.length) lost = bagGear[Math.floor(Math.random() * bagGear.length)];
    // 88차: 에틸라를 입힌 장비는 영혼에 묶여 함께 돌아올 수 있다 (단계가 높을수록)
    if (lost && Math.random() < ethylaHold(itemByKey(lost).enh)) { held = lost; lost = null; }
    if (lost && lostSlot) delete state.equip![lostSlot];
    if (lost) { state.bag![lost] = Math.max(0, (state.bag![lost] ?? 1) - lostN); if (!state.bag![lost]) delete state.bag![lost]; wearRefresh(); } // 76차: 옷을 잃으면 몸 색도
  }
  // 45차: 지옥에서 쓰러져도 몸과 가방의 물건은 그대로 — 떨군 것만 바닥에 남고, 아무도 줍지 않으면 유황새 우리로 (되찾을 땐 원가의 절반)
  if (world && !world.zone.interior) world.dropOnDeath(dropped, lost, lostN);
  else if (lost) hooks.lostItem(lost, lostN);
  state.hp = hpTop();
  save(state);
  const el = document.createElement('div');
  el.className = 'death hell';
  el.innerHTML = `<div class="death-box">${why ? '<p class="dwhy"></p>' : ''}<h1></h1><p class="mono"></p><p class="cause"></p><p class="money"></p><button class="primary"></button></div>`;
  if (why) { el.classList.add('why'); el.querySelector('.dwhy')!.textContent = whyText(why); } // 154차 죽음의 이유 (가운데 붉은 글이 사라진 뒤 창 맨 위에)
  el.querySelector('.mono')!.textContent = suicide ? '' : pick(L.hellDeathMono); // 93차: 쓰러질 때 한 줄 (블랙 코미디 · 복제되어 깨어나는 영혼)
  el.querySelector('h1')!.textContent = L.hellPlace.replace('{n}', String(h.floor)).replace('{name}', floorDef(h.floor).name[lang()]);
  el.querySelector('.cause')!.textContent = suicide && !deeper ? `${L.hellSuicide} ${L.hellSuicideNote}` : deeper ? L.hellSink.replace('{n}', String(deeper)) : rise ? L.hellWashed.replace('{n}', String(rise)).replace('{m}', String(deathsToRise(h.floor))) : h.floor === 1 ? `${L.hellDeath} ${L.hellNoWash1}` : `${L.hellDeath} ${(deathsHere > 0 ? L.hellWashCount : L.hellWashDebt).replace('{k}', String(deathsHere)).replaceAll('{m}', String(deathsToRise(h.floor)))}`;
  if (rise) el.classList.add('washed');
  if (suicide && !deeper) { const c = el.querySelector('.cause')!; c.textContent = ''; const b = document.createElement('b'); b.className = 'suicide'; b.textContent = suicide === 'oremet' ? L.oremetDeath : L.hellSuicide; c.append(b, document.createElement('br'), suicide === 'oremet' ? L.oremetDeathNote : L.hellSuicideNote); }
  el.querySelector('.money')!.textContent = [
    dropped > 0 ? (deeper || rise ? L.hellDeathDropLeft.replace('{f}', String(h.floor)) : L.hellDeathDrop).replace('{n}', dropped.toLocaleString('en-US')) : '', // 45차: 층을 떠나면 '10분 안에 주울 수 있다'는 맞지 않는다
    lost ? L.hellDeathItem2.replace('{item}', itemByKey(lost).name[lang()] + (lostN > 1 ? ` ×${lostN}` : '')) : '',
    held ? withItem(L.ethHold, itemByKey(held).name[lang()]) : '',
    (h.bank ?? 0) > 0 ? L.hellDeathBank.replace('{n}', Math.floor(h.bank ?? 0).toLocaleString('en-US')) : '',
  ].filter(Boolean).join(' ');
  const btn = el.querySelector('button')!;
  { const XD = X169d[lang()]; btn.textContent = deeper || rise ? XD.respawnAt.replace('{n}', String(deeper || rise)) : XD.respawn; } // 169차: 지옥은 '리스폰하기' (다른 층에서 깨어나면 그 층을 함께)
  btn.onclick = () => {
    el.remove();
    if (!world) return;
    world.revive(bodyLook());
    if (deeper) { pullWarned = 0; enterHell(deeper, 'drop'); return; }
    if (rise) { sfx.chime(); enterHell(rise, 'wash'); return; }
    // 145차: 찬송의 대회당 안쪽에서 쓰러졌으면 13층으로 나와 그 층 회당에서 깨어난다 (안쪽엔 회당이 없다)
    if (world.zone.hell?.nave) { void leaveNave('dead').then(() => { if (world && !reviveAtAtone()) { const v = world.nearestVillage(); world.placeNear(v.i, v.j, maxHp()); } renderHud(); }); return; }
    // 148차 시험: 죽은 자리에서 사제의 부활 캡슐이 마을(속죄의 회당)보다 가까우면 캡슐에서 깨어난다 (상점은 없지만 층주까지 다시 걷지 않는다)
    if (reviveAtCapsule()) { renderHud(); return; }
    // 88차: 쓰러진 자리에서 가장 가까운 속죄의 회당에서 깨어난다 (부활 원 위 · 사제의 에틸라 샤워). 회당이 없는 곳이면 예전처럼 가까운 마을
    if (!reviveAtAtone()) { const v = world.nearestVillage(); world.placeNear(v.i, v.j, maxHp()); }
    renderHud();
  };
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
}

/** 148차 시험: 부활 캡슐 — 죽은 자리에서 직선거리로 캡슐이 가장 가까운 속죄의 회당(없으면 마을)보다 가까우면 */
function reviveAtCapsule(): boolean {
  const w = world;
  if (!w || w.zone.interior) return false;
  const cap = w.capsuleNear();
  if (!cap) return false;
  w.capsuleRevive(cap.i, cap.j, maxHp(), t().capShower);
  sfx.sparkle();
  return true;
}
async function talkToCapPriest() {
  if (busy || dlg.isOpen) return;
  busy = true;
  dlg.open({ name: t().capPriestName });
  await dlg.say(pick(t().capPriestLines));
  dlg.close(); busy = false;
}
/** 88차 에틸라 샤워: 가장 가까운 속죄의 회당 안 부활 원에서 깨어난다 — 사제가 가루를 뿌리며 '에틸라 샤워하고 나가세요.' */
function reviveAtAtone(): boolean {
  if (!world) return false;
  // 123차: 여럿이 한꺼번에 살아나도 저마다 자기 회당(방 = 혼자의 인스턴트)에서 눈을 뜬다. 거리를 거치는 한순간도 남에게 보이지 않게
  netHold = true;
  try {
    if (world.zone.interior) leaveInterior(true);
    const a = world.nearestAtone();
    if (!a) return false;
    world.placeNear(a.spot[0], a.spot[1], maxHp());
    busy = false;
    enterInterior(a.k, { i: a.spot[0], j: a.spot[1] }, null, false);
  } finally {
    netHold = false;
    if (world && !world.zone.interior) joinNet(world); // 회당에 못 들어갔으면 거리 사람들 속으로
  }
  if (world.zone.interior?.kind !== 'atone') return true;
  world.atoneRevive(t().atoneShower);
  sfx.sparkle();
  return true;
}
// ───────────────────────── 지옥 마을: 은행 · 속죄의 회당 · 장사꾼 ─────────────────────────
function panelAt(el: HTMLElement) {
  document.body.appendChild(el);
  const hudBottom = document.getElementById('hud')?.getBoundingClientRect().bottom ?? 56;
  el.style.top = `${Math.round(hudBottom + 6)}px`;
}
/** 지옥 은행: 노전을 맡기고 찾는다 (맡긴 노전은 쓰러져도 남는다). 50차: 이자는 없고 서른 날마다 1%씩 '보관료'로 사라진다 — 물으면 은행원이 그렇게 말한다 */
let hbankOpening = false;
async function openHellBank() {
  if (trait() === 'devil') { toast(TRAIT_TX[lang()].devilBank, 'evil'); return; } // 122차
  if (hbankOpening) return; // 100차: 지전을 받는 사이 두 번 눌러 창이 둘 뜨지 않게
  const L = t();
  const h = hellState();
  settleHellBank(); // 보관료를 먼저 셈한 뒤에 지전을 넣는다 (지전이 오기 전 기간에 지전 몫까지 떼지 않게)
  hbankOpening = true;
  let rem: string | null = null;
  try { rem = await claimRemits(); } finally { hbankOpening = false; } // 100차 지전송금이 와 있으면 통장으로
  const lines: string[] = [];
  if (rem) { lines.push(rem); sfx.sparkle(); }
  if (h.oremetCut) { lines.push(L.hbankCutSeen.replace('{n}', Math.floor(h.oremetCut).toLocaleString('en-US'))); h.oremetCut = 0; }
  if (h.feeSeen) { lines.push(L.hbankFeeSeen.replace('{n}', Math.floor(h.feeSeen).toLocaleString('en-US'))); h.feeSeen = 0; }
  save(state);
  const fmt = (n: number) => L.obolFmt.replace('{n}', Math.floor(n).toLocaleString('en-US'));
  bankPanel({
    name: L.hbankTitle, line: lines.length ? lines.join(' ') : L.hbankLine, handLabel: L.hbankHand, bookLabel: L.hbankBook,
    hand: () => Math.floor(h.notes), book: () => Math.floor(h.bank ?? 0), fmt, unit: () => 1,
    quick: [100, 1000, 10000], note: L.hbankNote,
    move: (dir, n) => {
      if (dir === 1 && n > Math.floor(h.notes)) { toast(L.hwNoMoney); return false; }
      if (dir === -1 && n > Math.floor(h.bank ?? 0)) { toast(L.bankShort); return false; }
      if (dir === 1 && !((h.bank ?? 0) > 0)) h.bankAt = Date.now(); // 빈 통장에 처음 맡기면 그때부터 센다
      h.notes -= dir * n;
      h.bank = (h.bank ?? 0) + dir * n;
      toast((dir === 1 ? L.hbankDone : L.hbankTook).replace('{n}', n.toLocaleString('en-US')), 'good');
      return true;
    },
    extra: (box, close) => {
      const b = document.createElement('button'); b.className = 'b-ask'; b.textContent = L.hbankAskBtn; b.onclick = () => { close(); void hbankProtest(); }; box.appendChild(b);
      // 52차 보관료 면제 증서: 석 달 동안 1%를 떼지 않는다 (값은 맡긴 돈의 2.5%, 적어도 300닢 — 은행은 결국 이긴다)
      const fb = document.createElement('button'); fb.className = 'b-ask';
      const price = () => Math.max(300, Math.ceil((h.bank ?? 0) * 0.025));
      const drawF = () => { const until = h.feeFree ?? 0; fb.textContent = until > Date.now() ? L.hbankFreeHave.replace('{d}', new Date(until).toLocaleDateString(lang() === 'ko' ? 'ko-KR' : lang() === 'th' ? 'th-TH' : 'en-US')) : L.hbankFreeBuy.replace('{n}', price().toLocaleString('en-US')); fb.disabled = until > Date.now(); };
      fb.onclick = () => {
        const n = price();
        if (Math.floor(h.notes) < n) { toast(L.hwNoMoney); return; }
        h.notes -= n; h.feeFree = Math.max(Date.now(), h.feeFree ?? 0) + 3 * MONTH_MS;
        ecoLog('spend', 'feefree', n, true);
        save(state); updateHud(); drawF(); toast(L.hbankFreeDone, 'good');
      };
      drawF(); box.appendChild(fb);
    },
  });
}
/** 50차: 은행원에게 묻고 따진다 → '보관료입니다' → 끝내 손을 대면 지옥의 사도 오르멧이 공간을 가르고 나와 단칼에 벤다 */
async function hbankProtest() {
  if (busy || dlg.isOpen) return;
  const L = t();
  busy = true;
  dlg.open({ name: L.hbankClerk, exit: true });
  await dlg.say(pick(L.hbankClerkHi));
  if ((await dlg.choose([L.hbankQWhy, L.hbankQBye])) !== 0) { await dlg.say(pick(L.hbankClerkBye)); dropped() || endTalk(); return; }
  for (const line of L.hbankFeeAns) await dlg.say(line);
  if (dlg.cancelled) { dropped(); return; }
  if ((await dlg.choose([L.hbankQProtest, L.hbankQOk])) !== 0) { await dlg.say(pick(L.hbankClerkBye)); dropped() || endTalk(); return; }
  for (const line of L.hbankProtestAns) await dlg.say(line);
  if (dlg.cancelled) { dropped(); return; }
  const c = await dlg.choose([L.hbankQGrab, L.hbankQBack]);
  if (c !== 0) { await dlg.say(pick(L.hbankClerkBye)); dropped() || endTalk(); return; }
  await dlg.say(L.hbankGrabbed);
  endTalk();
  await oremetScene();
}
/**
 * 55차 오르멧: 하늘을 날지 않는다 — 땅에서 한 뼘 떠서 들판을 스쳐 간다. 하루 열 번, 1~10층에 한 번씩.
 * 시각은 방콕 날짜로 정해져 모두에게 같다 (그 층 들판에 있던 사람만 본다). 치면 세 번 벤다
 */
const OREMET_WIN_MIN = 4;
function oremetSlots(day: string): { floor: number; min: number }[] {
  let h = 2166136261;
  for (const ch of day + 'oremet') h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const rnd = () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  const floors = Array.from({ length: 10 }, (_, k) => k + 1);
  for (let k = floors.length - 1; k > 0; k--) { const r = Math.floor(rnd() * (k + 1)); [floors[k], floors[r]] = [floors[r], floors[k]]; }
  return floors.map((floor, k) => ({ floor, min: Math.floor(k * 144 + rnd() * (144 - OREMET_WIN_MIN)) }));
}
let oremetSeen = '';
let oremetForce = params.has('oremet');
function oremetCome() {
  if (!world?.spawnOremet()) return false;
  const L = t();
  setTimeout(() => { toast(L.oremetFly); world?.nearbySay(pick(L.oremetFlySay)); }, 1600);
  return true;
}
setInterval(() => {
  if (scene !== 'world' || document.hidden || !inHell() || !world || world.zone.interior || busy || dlg.isOpen) return;
  if (oremetForce) { if (oremetCome()) oremetForce = false; return; }
  const f = hellState().floor;
  if (f > 10) return;
  const bk = new Date(Date.now() + 7 * 3600e3), day = bk.toISOString().slice(0, 10), min = bk.getUTCHours() * 60 + bk.getUTCMinutes();
  const slot = oremetSlots(day).find((q) => q.floor === f);
  if (!slot || min < slot.min || min >= slot.min + OREMET_WIN_MIN || oremetSeen === `${day}:${f}`) return;
  if (oremetCome()) oremetSeen = `${day}:${f}`;
}, 5000);
/** 오르멧의 실루엣: 깃털이 겹겹인 검은 날개 둘 · 넓은 어깨 · 치켜든 검은 검 · 붉은 눈 */
function oremetSvg() {
  const P = (x: number, y: number) => `${x.toFixed(1)} ${y.toFixed(1)}`;
  const feather = (bx: number, by: number, ang: number, len: number, w: number) => {
    const ux = Math.cos(ang), uy = Math.sin(ang), px = -uy, py = ux, mx = bx + ux * len * 0.45, my = by + uy * len * 0.45, tx = bx + ux * len, ty = by + uy * len;
    return `M${P(bx, by)} Q${P(mx + px * w, my + py * w)} ${P(tx, ty)} Q${P(mx - px * w * 0.6, my - py * w * 0.6)} ${P(bx, by)}Z`;
  };
  let wing = '';
  for (const sd of [-1, 1]) {
    const sx = 200 + sd * 22, sy = 128, ex = 200 + sd * 170, ey = 52;
    wing += `<g class="${sd < 0 ? 'om-wl' : 'om-wr'}">`;
    // 날개뼈를 따라 바깥에서 안쪽으로: 긴 첫째 깃 → 둘째 깃 → 덮깃
    for (const [layer, n, len0, w] of [[0, 13, 170, 17], [1, 10, 118, 19], [2, 8, 64, 17]] as const) {
      for (let k = 0; k < n; k++) {
        const q = k / (n - 1), bx = ex + (sx - ex) * (0.08 + q * 0.86), by = ey + (sy - ey) * (0.08 + q * 0.86) + layer * 6;
        const ang = sd > 0 ? (-0.35 + q * 1.75) : Math.PI - (-0.35 + q * 1.75);
        const len = len0 * (1 - q * (layer === 0 ? 0.55 : 0.4));
        wing += `<path d="${feather(bx, by, ang, len, w)}" fill="${layer === 2 ? '#0d0b12' : layer === 1 ? '#0a0910' : '#07060b'}" stroke="#2a2238" stroke-width="0.8"/>`;
      }
    }
    wing += `<path d="M${P(sx, sy)} Q${P(200 + sd * 95, 60)} ${P(ex, ey)}" stroke="#14111c" stroke-width="9" fill="none" stroke-linecap="round"/>`;
    // 날개 아랫면에 비친 지옥 불빛 (깃 끝 쪽이 붉게 · 날개가 아래로 꺾이면 이 면이 보인다)
    wing += `<path d="M${P(sx, sy)} Q${P(200 + sd * 95, 60)} ${P(ex, ey)}" stroke="url(#omRim)" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.7"/></g>`;
  }
  const body = `<g fill="url(#omBody)">
    <path d="M186 104 Q200 126 214 104 L216 116 Q246 120 252 136 L246 176 L236 200 L240 300 L226 420 L206 420 L201 312 L196 420 L176 420 L162 300 L166 200 L154 176 L148 136 Q154 120 184 116 Z"/>
    <ellipse cx="200" cy="86" rx="15" ry="19"/><path d="M184 78 Q186 58 200 60 Q216 58 218 80 L222 100 L212 86 L200 92 L188 86 L178 100 Z"/>
    <path d="M246 140 L272 118 L282 126 L258 152 Z"/><path d="M152 140 L136 196 L146 200 L162 152 Z"/>
    <path d="M268 126 L282 116 L356 18 L350 14 Z"/><path d="M262 120 L290 126 L288 132 L260 128 Z"/>
  </g>`;
  // 몸의 입체: 아래에서 올라오는 붉은 빛이 다리 · 옆구리 가장자리를 훑고, 위쪽 어깨엔 차가운 보랏빛
  const rim = `<g fill="none" stroke-linejoin="round"><path d="M216 116 Q246 120 252 136 L246 176 L236 200 L240 300 L226 420" stroke="url(#omRim)" stroke-width="3.2" opacity="0.85"/><path d="M184 116 Q154 120 148 136 L154 176 L166 200 L162 300 L176 420" stroke="url(#omRim)" stroke-width="2.2" opacity="0.55"/><path d="M188 104 Q200 122 212 104" stroke="#6a5a8a" stroke-width="1.6" opacity="0.6"/></g>`;
  const defs = `<defs><linearGradient id="omRim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a6aa8"/><stop offset=".45" stop-color="#c0402a"/><stop offset="1" stop-color="#ff6a2a"/></linearGradient><radialGradient id="omBody" cx="0.42" cy="0.3" r="0.75"><stop offset="0" stop-color="#2a2236"/><stop offset=".45" stop-color="#0c0a12"/><stop offset="1" stop-color="#030205"/></radialGradient></defs>`; // 몸통도 둥글게 (가슴 쪽이 조금 밝고 가장자리로 갈수록 어둡다)
  return `${defs}${wing}${body}${rim}<path d="M350 14 L356 18 L282 116" stroke="#5a5070" stroke-width="1.2" fill="none"/><circle cx="194" cy="85" r="2.2" fill="#ff3a2a"/><circle cx="206" cy="85" r="2.2" fill="#ff3a2a"/>`;
}
/** 오르멧: 남성형 타천사 · 검은 날개 · 검은 검. 공간이 찢어지고 걸어 나와 한 번 휘두른다 */
function oremetScene(): Promise<void> {
  const L = t();
  busy = true;
  closeMenus();
  return new Promise((done) => {
    const el = document.createElement('div');
    el.className = 'oremet';
    el.innerHTML = `<div class="om-rift"><svg viewBox="0 0 120 400" preserveAspectRatio="none"><defs><linearGradient id="omg" x1="0" x2="1"><stop offset="0" stop-color="#2a1040"/><stop offset=".45" stop-color="#e8dcff"/><stop offset=".55" stop-color="#ffffff"/><stop offset="1" stop-color="#2a1040"/></linearGradient></defs><polygon points="60,0 70,40 64,70 78,110 66,150 82,200 64,250 76,300 62,340 68,400 52,400 58,340 44,300 56,250 38,200 54,150 42,110 56,70 50,40" fill="url(#omg)"/></svg></div>
      <svg class="om-fig" viewBox="0 0 400 420">${oremetSvg()}</svg>
      <div class="om-talk"><b></b><p></p></div><div class="om-slash"></div>`;
    document.body.appendChild(el);
    el.querySelector('.om-talk b')!.textContent = L.oremetName;
    const p = el.querySelector('.om-talk p')!;
    const lines = [...L.oremetLines];
    let k = 0;
    requestAnimationFrame(() => el.classList.add('open'));
    sfx.thud(sfx.spot(0, 0));
    const next = () => {
      if (k < lines.length) { p.textContent = lines[k++]; setTimeout(next, 2300); return; }
      el.classList.add('cut');
      sfx.thud(sfx.spot(0, 0));
      setTimeout(() => {
        const h = hellState();
        const cut = Math.floor((h.bank ?? 0) * 0.01);
        if (cut > 0) { h.bank = (h.bank ?? 0) - cut; h.oremetCut = (h.oremetCut ?? 0) + cut; ecoLog('spend', 'bankfee', cut, true); }
        save(state);
        el.remove();
        busy = false;
        world?.slain();
        done();
      }, 900);
    };
    setTimeout(next, 1500);
  });
}

/**
 * 49차 편지: 현실·천국의 종교시설과 지옥 속죄의 회당에서 쓴다. 누가 읽는다고도, 답이 온다고도 말하지 않는다.
 * 관리자가 답을 적어 두면 '보낸 편지'에서 그 편지 아래에 조용히 보일 뿐이다 (알림 없음)
 */
function openLetter(realm: 'real' | 'heaven' | 'hell', place: string) {
  closeMenus();
  document.querySelector('.store-panel')?.remove();
  const L = t();
  const el = document.createElement('div');
  el.className = 'store-panel shop-menu letter-panel';
  el.innerHTML = `<div class="menu-head"><b></b><button class="menu-close">✕</button></div><p class="store-line"></p><div class="menu-tabs store-tabs"></div><div class="menu-list"></div>`;
  el.querySelector('.menu-head b')!.textContent = L.letterTitle;
  el.querySelector('.store-line')!.textContent = realm === 'hell' ? L.letterLineHell : realm === 'heaven' ? L.letterLineHeaven : L.letterLine;
  (el.querySelector('.menu-close') as HTMLButtonElement).onclick = () => el.remove();
  const list = el.querySelector('.menu-list')!;
  const tabs = el.querySelector('.store-tabs')!;
  let mode: 'write' | 'sent' = 'write';
  const bW = document.createElement('button'), bS = document.createElement('button');
  bW.textContent = L.letterTabWrite; bS.textContent = L.letterTabSent;
  bW.onclick = () => { mode = 'write'; draw(); }; bS.onclick = () => { mode = 'sent'; draw(); };
  tabs.append(bW, bS);
  let draft = '';
  const draw = () => {
    list.innerHTML = '';
    bW.classList.toggle('on', mode === 'write'); bS.classList.toggle('on', mode === 'sent');
    if (mode === 'write') {
      const ta = document.createElement('textarea');
      ta.className = 'letter-text'; ta.maxLength = 1000; ta.rows = 8; ta.placeholder = L.letterPh; ta.value = draft;
      const foot = document.createElement('div'); foot.className = 'letter-foot';
      const cnt = document.createElement('span'); cnt.className = 'letter-count';
      const send = document.createElement('button'); send.className = 'primary'; send.textContent = L.letterSend;
      const upd = () => { draft = ta.value; cnt.textContent = `${ta.value.length} / 1000`; send.disabled = !ta.value.trim(); };
      ta.oninput = upd; upd();
      send.onclick = async () => {
        const body = ta.value.trim();
        if (!body) return;
        send.disabled = true;
        const r = await net.sendLetter(realm, place, body, lang());
        if (r === 'ok') { draft = ''; void refreshLetters(); toast(realm === 'hell' ? L.letterSentHell : L.letterSent, 'good'); sfx.thud(sfx.spot(0, 0)); mode = 'sent'; draw(); return; }
        toast(r === 'wait' ? L.letterWait : L.letterFail);
        send.disabled = false;
      };
      foot.append(cnt, send);
      list.append(ta, foot);
      setTimeout(() => ta.focus(), 50);
      return;
    }
    const wait = document.createElement('p'); wait.className = 'bag-empty'; wait.textContent = '…'; list.appendChild(wait);
    void net.myLetters().then((ls) => {
      if (mode !== 'sent' || !el.isConnected) return;
      list.innerHTML = '';
      if (!ls.length) { const p = document.createElement('p'); p.className = 'bag-empty'; p.textContent = L.letterNone; list.appendChild(p); return; }
      for (const l of ls) {
        const card = document.createElement('div'); card.className = 'letter-card';
        const head = document.createElement('small'); head.textContent = `${new Date(l.at).toLocaleDateString(lang() === 'ko' ? 'ko-KR' : lang() === 'th' ? 'th-TH' : 'en-US')} · ${l.place || (l.realm === 'hell' ? L.letterPlaceHell : L.letterPlaceFaith)}`;
        const body = document.createElement('p'); body.textContent = l.body;
        card.append(head, body);
        if (l.reply) { const r = document.createElement('p'); r.className = 'letter-note'; r.textContent = L.letterReplyPost; card.appendChild(r); } // 52차: 답장은 우체국에서
        list.appendChild(card);
      }
    });
  };
  draw();
  panelAt(el);
}
/** 속죄의 회당: 층마다 바친 노전이 쌓인다. 목표(3층 31,000)를 채우면 위층으로 (1층은 지옥 로비 앞으로). 1,000닢마다 선행 */
function openAtone() {
  closeMenus();
  document.querySelector('.store-panel')?.remove();
  const L = t();
  const h = hellState(), f = h.floor, goal = ATONE_GOAL[f] ?? 11000;
  // 93차: 헌금이 차서 위로 가는 길은 3층(초보 구역)에만 — 1층은 층주가 있어야 하고, 다른 층은 층주를 쓰러뜨리거나 열 번 쓰러져 씻기는 것뿐 (헌금은 선행으로만 쌓인다)
  const deedOnly = f !== 1 && f !== 3;
  h.atone ??= {};
  const el = document.createElement('div');
  el.className = 'store-panel shop-menu bank-panel atone-panel';
  el.innerHTML = `<div class="menu-head"><b></b><button class="menu-close">✕</button></div>
    <p class="store-line"></p><div class="bank-body"><i class="xpbar"><i></i></i><div class="bank-quick"></div><div class="bank-act"></div></div>`;
  el.querySelector('.menu-head b')!.textContent = L.atoneTitle;
  (el.querySelector('.menu-close') as HTMLButtonElement).onclick = () => el.remove();
  const give = (n: number) => {
    n = Math.min(n, Math.floor(h.notes), deedOnly ? Infinity : goal - (h.atone![f] ?? 0));
    if (n <= 0) { toast(L.hwNoMoney); return; }
    const before = Math.floor((h.atone![f] ?? 0) / 1000);
    h.notes -= n;
    ecoLog('spend', 'atone', n, true);
    h.atone![f] = (h.atone![f] ?? 0) + n;
    const deeds = Math.floor(h.atone![f] / 1000) - before;
    save(state); updateHud();
    toast(L.atoneDone.replace('{n}', n.toLocaleString('en-US')), 'good');
    for (let k = 0; k < deeds; k++) recordDeed('hellAtone');
    draw();
  };
  const draw = () => {
    const a = h.atone![f] ?? 0;
    if (deedOnly) {
      el.querySelector('.store-line')!.textContent = L.atoneDeedOnly.replace('{m}', String(deathsToRise(f)));
      (el.querySelector('.xpbar') as HTMLElement).style.display = 'none';
      const q = el.querySelector('.bank-quick')!, act = el.querySelector('.bank-act')!;
      q.innerHTML = ''; act.innerHTML = '';
      for (const n of [100, 1000, 10000]) { const b = document.createElement('button'); b.textContent = L.atoneBtn.replace('{n}', n.toLocaleString('en-US')); b.onclick = () => give(n); q.appendChild(b); }
      return;
    }
    el.querySelector('.store-line')!.textContent = L.atoneLine.replace('{a}', a.toLocaleString('en-US')).replace('{g}', goal.toLocaleString('en-US'));
    (el.querySelector('.xpbar > i') as HTMLElement).style.width = `${Math.min(100, (a / goal) * 100)}%`;
    const q = el.querySelector('.bank-quick')!, act = el.querySelector('.bank-act')!;
    q.innerHTML = ''; act.innerHTML = '';
    if (a >= goal && f === 1 && !h.cleared.includes(1)) { // 45차: 1층은 헌금이 차도 층주를 쓰러뜨려야 환생의 길이 열린다
      const p = document.createElement('p'); p.className = 'cage-note'; p.textContent = L.atoneNeedBoss; act.appendChild(p);
      return;
    }
    if (a >= goal) {
      const b = document.createElement('button');
      b.className = 'primary';
      b.textContent = f === 1 ? L.atoneGoLobby : L.atoneGo.replace('{n}', String(f - 1));
      b.onclick = () => { el.remove(); h.atone![f] = 0; save(state); toast(L.atoneRise, 'good'); atoneRise(f); };
      act.appendChild(b);
      return;
    }
    for (const n of [100, 1000, 10000]) { const b = document.createElement('button'); b.textContent = L.atoneBtn.replace('{n}', n.toLocaleString('en-US')); b.onclick = () => give(n); q.appendChild(b); }
    const all = document.createElement('button'); all.textContent = L.atoneAllBtn; all.onclick = () => give(Math.floor(h.notes)); q.appendChild(all);
  };
  draw();
  // 94차: 대사제에게 묻는다 — '다음 층으로 가기 위해 필요한 죽음'
  const qb = document.createElement('button'); qb.className = 'letter-open atone-ask'; qb.textContent = L.atoneAskDeaths;
  qb.onclick = () => { void atoneDeathTalk(); };
  el.appendChild(qb);
  const lb = document.createElement('button'); lb.className = 'letter-open'; lb.textContent = L.letterBtnHell; lb.onclick = () => openLetter('hell', L.atoneTitle); // 49차
  el.appendChild(lb);
  panelAt(el);
}
/** 94차: 대사제의 대답 — 이 층에서 씻겨 올라가려면 몇 번 더 쓰러져야 하는지 (영혼을 쓰러뜨린 몫은 그만큼 더해진다) */
async function atoneDeathTalk() {
  if (busy || dlg.isOpen) return;
  const L = t(), h = hellState(), f = h.floor, need = deathsToRise(f), done = h.deaths?.[f] ?? 0, left = washLeft(f);
  busy = true;
  try {
    dlg.open({ name: L.atoneHigh });
    if (f === 1) { await dlg.say(L.atoneDeaths1); return; }
    await dlg.say(L.atoneDeathsAns.replace('{f}', String(f)).replace('{m}', String(need)).replace('{n}', String(f - 1)));
    if (done < 0) await dlg.say(L.atoneDeathsDebt.replace('{k}', String(-done)).replace('{left}', String(left)));
    else await dlg.say(L.atoneDeathsNow.replace('{k}', String(done)).replace('{left}', String(left)));
    await dlg.say(pick(L.atoneDeathsTail));
  } finally { dlg.close(); busy = false; }
}
/** 속죄가 차서 올라간다: 2·3층은 위층 아래 계단 머리로, 1층은 골목 끝 지옥 로비 앞으로 (손들이 붙잡는다) */
function atoneRise(f: number) {
  if (f > 1) { leaveInterior(); enterHell(f - 1, 'up'); return; }
  leaveInterior();
  const u = world?.zone.hell?.up;
  if (!world || !u) return;
  const fx = worldFade('heaven', false);
  fx.covered.then(() => { world?.placeNear(u.i, u.j + 1, state.hp ?? maxHp()); fx.done(); setTimeout(() => rebirthGate(), 900); });
}

/** 22차: 물장수가 파는 '그 층 악마의 피' — 층마다 그 층 괴물 이름이 붙는다 (가방에서도 이름이 풀리게 처음에 한 번 등록) */
(function registerBloodItems() {
  for (const fd of FLOORS) for (const mk of fd.monsters) {
    const m = MONSTERS[mk];
    const key = `blood-${mk}`;
    if (!m || ITEMS.some((x) => x.key === key)) continue;
    ITEMS.push({ key, cat: 'goods', price: 5 + fd.floor * 5, heal: 90 + fd.floor * 70, hell: true, store: 'hwater', bloodFloor: fd.floor, icon: 'cola', name: { ko: `${m.name.ko}의 피`, th: `เลือด${m.name.th}`, en: `${m.name.en} blood` } });
  }
})();

/** 22차: 지옥 휴게소 장사꾼 — 종류마다 한 명. 호텔 지배인·서큐버스는 대화로 */
function openHellStore(kind: Exclude<HellVendor, 'parlo' | 'clavis' | 'reflection' | 'luka' | 'tempo' | 'firefly' | 'mollo' | 'nameless' | 'regal' | 'starcounter' | 'scribe' | 'capriest'>) {
  if (kind === 'hotel') { talkToHotel(); return; }
  if (kind === 'succubus') { talkToSuccubus(); return; }
  closeMenus();
  document.querySelector('.store-panel')?.remove();
  const L = t();
  const h = hellState();
  const el = document.createElement('div');
  el.className = 'store-panel shop-menu';
  el.innerHTML = `<div class="menu-head"><b></b><button class="menu-close">✕</button></div><p class="store-line"></p><div class="menu-list"></div>`;
  el.querySelector('.menu-head b')!.textContent = kind === 'dumi' ? L.dumiName : L.hvName[kind][0];
  el.querySelector('.store-line')!.textContent = kind === 'dumi' ? pick(L.dumiLine) : L.hvLine[kind]; // 147차 두미
  (el.querySelector('.menu-close') as HTMLButtonElement).onclick = () => el.remove();
  const list = el.querySelector('.menu-list')!;
  // 넝마장수의 헌 물건: 날마다 층마다 바뀌는 네 가지 (값 7할)
  const day = Math.floor(Date.now() / 86400000);
  const used = ITEMS.filter((x) => x.hell && x.cat === 'armor' && !x.store && onSale(x)).sort((a, b) => ((a.key.length * 7 + day * 13 + h.floor * 5 + a.price) % 11) - ((b.key.length * 7 + day * 13 + h.floor * 5 + b.price) % 11)).slice(0, 2);
  let mode: StoreMode = 'buy';
  const tabsOn = storeTabs(el, () => mode, (m) => { mode = m; draw(); });
  const draw = () => {
    list.innerHTML = '';
    tabsOn();
    if (mode === 'sell') { sellList(list, true, draw); return; }
    const of = (st: ItemDef['store']) => ITEMS.filter((x) => x.store === st).map((x): [ItemDef, number] => [x, x.price]);
    // 88차 잡상인: 무슨 물건이든 전문성 없이 시세대로 싸게 들여와 빨리 넘긴다 — 날마다 물건 넷과 값(시세 −15% ~ +35%)이 바뀐다 · 3층은 마늘과 양파를 늘 둔다
    const odd = ITEMS.filter((x) => x.hell && !x.floor && x.store !== 'drop' && x.store !== 'maskgirl' && x.store !== 'grete' && x.store !== 'clavis' && x.store !== 'luka' && x.store !== 'firefly' && x.store !== 'peddler' && x.note !== 'ammo' && x.note !== 'arrows' && !x.bloodFloor).sort((a, b) => ((a.key.charCodeAt(1) * 31 + day * 17 + h.floor * 7 + a.price) % 13) - ((b.key.charCodeAt(1) * 31 + day * 17 + h.floor * 7 + b.price) % 13)).slice(0, 4);
    if (h.floor === 3) odd.unshift(itemByKey('hgarlic'), itemByKey('honion'));
    const quote = (x: ItemDef) => { let q = 2166136261; for (const ch of `${x.key}|${day}|${h.floor}`) q = Math.imul(q ^ ch.charCodeAt(0), 16777619); return 0.85 + ((q >>> 0) % 1000) / 1000 * 0.5; };
    const stock: [ItemDef, number][] =
      kind === 'dumi' ? of('dumi')
      : kind === 'butcher' ? of('hmeat')
      : kind === 'water' ? [...of('hwater').filter(([x]) => !x.bloodFloor || x.bloodFloor === h.floor)]
      : kind === 'medic' ? of('hmed')
      : kind === 'arms' ? [[itemByKey('hashbow'), itemByKey('hashbow').price] as [ItemDef, number], ...of('harms')] // 60차 후속: 초보 활도 무기 노점에
      : kind === 'puppeteer' ? of('puppet')
      : kind === 'trader' ? odd.map((x): [ItemDef, number] => [x, Math.max(1, Math.round(x.price * quote(x)))])
      : [...of('hjunk'), ...used.map((x): [ItemDef, number] => [x, Math.max(1, Math.round(x.price * 0.7))])];
    const shelf = stock.map(([x, p]) => ({ it: x, price: p }));
    for (const [it, price] of stock) {
      const mv = kind === 'trader' ? Math.round((price / Math.max(1, it.price) - 1) * 100) : 0; // 88차 잡상인: 오늘 시세 (보통 값보다 몇 %)
      const row = itemRow(it, kind === 'trader' && mv ? `${mv > 0 ? '▲' : '▼'}${Math.abs(mv)}% · ${priceText(price, true)}` : priceText(price, true), async () => {
        if (h.notes < price) { toast(L.hwNoMoney); return; }
        const n = await askQty(it, price, Math.min((it.cat === 'weapon' || it.cat === 'armor') && !isAmmo(it) ? 9 : 99, Math.floor(h.notes / price)), 'buy'); // 29차: 장비는 한 번 더 · 31차: 무엇이든 여러 개
        if (n <= 0 || h.notes < price * n) return;
        h.notes -= price * n;
        ecoLog('spend', 'shop', price * n, true);
        for (let k = 0; k < n; k++) addToBag(it);
        save(state); updateHud(); renderQuick();
        toast(n > 1 ? L.boughtN.replace('{item}', it.name[lang()]).replace('{n}', String(n)) : L.bought.replace('{item}', it.name[lang()]));
        draw();
      }, h.notes < price);
      list.appendChild(withSteal(row, it, price, shelf, () => streetSteal(it, price, shelf, el, draw)));
    }
  };
  draw();
  panelAt(el);
}

/** 30차 지옥 대장간: 지옥 장비를 고치고(노전), 템브라로 강화한다 */
/** 48차 필드 보스 재료로 만드는 지옥 장비 — 재료와 대장장이 품삯(노전). 6층 아래 재료는 층이 열리면 나온다 */
const CRAFT: { out: string; need: [string, number][]; fee: number }[] = [
  { out: 'ashhidecoat', need: [['ashhide', 3]], fee: 1500 },
  { out: 'gulongloves', need: [['gulonstone', 2]], fee: 1200 },
  { out: 'sealmask', need: [['redseal', 3]], fee: 2000 },
  { out: 'threadmail', need: [['manettethread', 3]], fee: 4000 },
  { out: 'heartblade', need: [['heartstone', 3], ['hgreatsword', 1]], fee: 6000 },
  { out: 'antlerbow', need: [['blackantler', 3]], fee: 9000 },
  { out: 'rotdagger', need: [['rotcore', 2]], fee: 12_000 },
  { out: 'abyssblade', need: [['abysscore', 3], ['heartblade', 1]], fee: 60_000 },
];
function craftList(list: Element, redraw: () => void) {
  const L = t();
  const h = hellState();
  const have = (k: string) => sellFree(k);
  // 한 번이라도 재료를 손에 쥔 것만 보인다 (아직 모르는 재료로 만드는 것까지 늘어놓지 않는다) — 하나도 없으면 1~5층 것만
  const known = CRAFT.filter((r) => r.need.some(([k]) => have(k) > 0));
  const rows = known.length ? known : CRAFT.slice(0, 5);
  const line = document.createElement('p'); line.className = 'store-line'; line.textContent = L.craftLine; list.appendChild(line);
  for (const r of rows) {
    const it = itemByKey(r.out);
    const ok = r.need.every(([k, n]) => have(k) >= n) && h.notes >= r.fee;
    const row = itemRow(it, priceText(r.fee, true), () => {
      if (!r.need.every(([k, n]) => have(k) >= n)) { toast(L.craftLack); return; }
      if (h.notes < r.fee) { toast(L.hwNoMoney); return; }
      for (const [k, n] of r.need) { state.bag![k] = (state.bag![k] ?? 0) - n; if (state.dura && state.bag![k] <= 0) delete state.dura[k]; }
      h.notes -= r.fee;
      ecoLog('spend', 'craft', r.fee, true);
      addToBag(it);
      save(state); renderHud(); renderQuick();
      sfx.impact('blade', sfx.spot(0, 0), true);
      toast(L.craftDone.replace('{item}', it.name[lang()]), 'good');
      redraw();
    }, !ok);
    const tag = document.createElement('span'); tag.className = 'act'; tag.textContent = L.craftBtn; row.appendChild(tag); row.classList.add('has-act');
    // 48차: 재료는 오른쪽 값 자리가 아니라 이름 아래 한 줄로 (길면 이름 칸이 한 글자 너비로 눌리던 것) — 모자란 재료는 붉게
    const nd = document.createElement('span'); nd.className = 'need';
    for (const [k, n] of r.need) { const c = document.createElement('b'); c.className = have(k) >= n ? 'ok' : 'lack'; c.textContent = `${itemByKey(k).name[lang()]} ${Math.min(have(k), n)}/${n}`; nd.appendChild(c); }
    row.appendChild(nd);
    list.appendChild(row);
  }
}
function openSmith(title?: string, hello?: string, start?: 'repair' | 'refine') {
  enhMsg = null; // 44차: 대장간을 새로 열면 지난 결과 글은 지운다
  closeMenus();
  document.querySelector('.store-panel')?.remove();
  const L = t();
  const el = document.createElement('div');
  el.className = 'store-panel shop-menu';
  el.innerHTML = `<div class="menu-head"><b></b><button class="menu-close">✕</button></div><p class="store-line"></p><div class="menu-tabs store-tabs"></div><div class="menu-list"></div>`;
  el.querySelector('.menu-head b')!.textContent = title ?? L.smithName;
  el.querySelector('.store-line')!.textContent = hello ?? pick(L.smithHello);
  (el.querySelector('.menu-close') as HTMLButtonElement).onclick = () => el.remove();
  const list = el.querySelector('.menu-list')!;
  const tabs = el.querySelector('.store-tabs')!;
  // 46차 후속: 대장장이에게 말을 걸면 언제나 수리 탭부터 · 88차: 강화 탭 → 에틸라 정제 탭 (뿌리기는 소지품에서)
  let mode: 'repair' | 'refine' | 'craft' = start ?? 'repair';
  const bFix = document.createElement('button'), bRef = document.createElement('button'), bCraft = document.createElement('button');
  bFix.textContent = L.tabRepair; bRef.textContent = L.tabRefine; bCraft.textContent = L.tabCraft;
  bFix.onclick = () => { if (!ethBusy) { mode = 'repair'; draw(); } }; bRef.onclick = () => { if (!ethBusy) { mode = 'refine'; draw(); } }; bCraft.onclick = () => { if (!ethBusy) { mode = 'craft'; draw(); } };
  tabs.append(bFix);
  if (inHell()) tabs.append(bRef, bCraft); // 48차: 지옥 대장간은 필드 보스 재료로 장비를 만든다 · 88차: 에틸라는 지옥의 것
  const draw = () => {
    list.innerHTML = '';
    bFix.classList.toggle('on', mode === 'repair'); bRef.classList.toggle('on', mode === 'refine'); bCraft.classList.toggle('on', mode === 'craft');
    if (mode === 'repair') repairList(list, true, draw); else if (mode === 'craft') craftList(list, draw); else refineList(list, draw);
  };
  draw();
  panelAt(el);
}

/**
 * 34차 4층 대장장이 칼드렉 (팔이 넷인 검게 그을린 거대한 악마, 붉은 불꽃이 솟는 낡은 대장간): 4층의 유일한 대장장이.
 * 고치고 두드리는 것(수리 · 템브라 강화)은 여느 대장간과 같고, 완성된 템브라를 하루에 하나만 판다 — 44,444닢 (44차)
 */
const FERUM_TEMBRA = 44444; // 44차: 템브라가 너무 쌌다 (4,444 → 44,444)
const FERUM_ORE_DAY = 10; // 91차: 원석은 하루 열 개까지
async function talkToFerum() {
  if (busy || dlg.isOpen) return;
  const L = t();
  const h = hellState();
  busy = true;
  dlg.open({ name: L.ferumName, portrait: 'ferum', exit: true });
  const first = !state.ferumMet;
  if (first) { state.ferumMet = true; save(state); }
  await dlg.say(first ? L.ferumFirst : pick(L.ferumAgain));
  for (;;) {
    const day = Math.floor(Date.now() / 86400000);
    const left = FERUM_ORE_DAY - (state.ferumDay === day ? state.ferumN ?? 1 : 0); // 91차: 하루 열 개 (예전 기록은 하나 판 날로 친다)
    const sold = left <= 0;
    const c = await dlg.choose([L.ferumFix, sold ? L.ferumTemSold : L.ferumTemBuy.replace('{p}', FERUM_TEMBRA.toLocaleString('en-US')).replace('{n}', String(left)), L.ferumAsk, L.ferumLeave], sold ? [1] : []);
    if (c === 0) { endTalk(); openSmith(L.ferumSmithy, pick(L.ferumHello)); return; }
    if (c === 1) {
      if (h.notes < FERUM_TEMBRA) { await dlg.say(L.ferumPoor.replace('{p}', FERUM_TEMBRA.toLocaleString('en-US'))); continue; }
      const k = await askQty(itemByKey('tembra'), FERUM_TEMBRA, Math.min(left, Math.floor(h.notes / FERUM_TEMBRA)), 'buy');
      if (k < 1 || h.notes < FERUM_TEMBRA * k) continue;
      h.notes -= FERUM_TEMBRA * k;
      ecoLog('spend', 'shop', FERUM_TEMBRA * k, true);
      for (let q = 0; q < k; q++) addToBag(itemByKey('tembra'));
      if (state.ferumDay !== day) { state.ferumDay = day; state.ferumN = 0; }
      state.ferumN = (state.ferumN ?? 0) + k;
      save(state); renderHud(); renderQuick();
      sfx.chime();
      await dlg.say(L.ferumSold);
      continue;
    }
    if (c === 2) { for (const line of L.ferumTembra) await dlg.say(line); continue; }
    if (c === 3) await dlg.say(pick(L.ferumBye));
    break;
  }
  dropped() || endTalk();
}
/** 140차 지옥호텔 · 서큐버스 값: 층 × 기본 + 누적 피로 1%마다 층 × k (피로 30%면 지옥호텔은 기본의 네 배쯤) */
function restPrice(base: number, k: number) { const fl = hellState().floor; return base * fl + Math.ceil((state.fatigue ?? 0) * 100 - 1e-6) * fl * k; }
/** 140차: 푹 자고 일어나면 누적 피로까지 다 풀린다 (그다음에 체력을 끝까지) */
function restAway() { const f0 = state.fatigue ?? 0; if (f0 > 0) { state.fatigue = 0; fatReport(f0); } lockTick(); healFull(); } // 156차: 무작위 한 마디 + 풀린 몫
/** 22차 지옥호텔: 바깥 공터의 매트리스 한 장 — 층×10 노전에 한숨 자면 체력이 다 찬다 */
async function talkToHotel() {
  const L = t();
  if (crusading()) { toast(L.crusadeNoHeal); return; } // 45차
  const h = hellState();
  const price = restPrice(10, 1); // 140차: 지친 만큼 더
  busy = true;
  dlg.open({ name: L.hvName.hotel[0] });
  await dlg.say(L.hotelGreet[Math.floor(Math.random() * L.hotelGreet.length)]);
  if ((state.fatigue ?? 0) >= 0.05) await dlg.say(X140[lang()].hotelTired);
  const c = await dlg.choose([L.hotelStay.replace('{p}', String(price)), L.hotelNo]);
  if (c !== 0) { await dlg.say(L.hotelBye); dlg.close(); busy = false; return; }
  if (h.notes < price) { await dlg.say(L.hotelPoor); dlg.close(); busy = false; return; }
  h.notes -= price;
  ecoLog('spend', 'service', price, true);
  dlg.close();
  await sleepScene('', 'hell', false); // 59차: 잠들며 혼잣말
  busy = true;
  restAway(); // 140차: 누적 피로까지
  save(state); updateHud();
  dlg.open({ name: L.hvName.hotel[0] });
  await dlg.say(L.hotelWake[Math.floor(Math.random() * L.hotelWake.length)]);
  dlg.close();
  busy = false;
}
/** 170차 살펴보기 — 캐릭터 이미지 창: 큰 반신 그림 · 이름 · 살펴본 글. 전신 컨셉 그림(full-*)이 있으면 '전신' 단추로 온몸을 본다.
 *  그림이 하나도 없으면 예전처럼 말풍선(대화창)으로. 앞으로 용병 창도 이 창을 쓴다 */
async function openCharCard(slot: PortraitSlot, name: string, text: string) {
  const full = fullOf(slot); // 170차 후속: 유내는 시절별 전신
  const [half, body] = await Promise.all([portraitUrl(slot), full ? portraitUrl(full) : Promise.resolve(null)]);
  if (!half && !body) { npcSay(name, text, slot); return; }
  const X = X170c[lang()];
  document.querySelector('.char-card')?.remove();
  const el = document.createElement('div'); el.className = 'char-card';
  const card = document.createElement('div'); card.className = 'cc-box';
  const fig = document.createElement('div'); fig.className = 'cc-fig';
  const img = document.createElement('img'); img.alt = name; img.decoding = 'async';
  fig.appendChild(img);
  const info = document.createElement('div'); info.className = 'cc-info';
  const h = document.createElement('h3'); h.textContent = name;
  const p = document.createElement('p'); p.textContent = text;
  const row = document.createElement('div'); row.className = 'cc-row';
  let mode: 'half' | 'full' = half ? 'half' : 'full';
  const sw = document.createElement('button'); sw.className = 'cc-sw';
  const show = () => {
    const u = mode === 'full' ? body : half;
    if (!u) return;
    fig.classList.toggle('full', mode === 'full'); card.classList.toggle('full', mode === 'full');
    img.classList.remove('in'); img.onload = () => img.classList.add('in'); img.src = u;
    if (img.complete) img.classList.add('in');
    sw.textContent = mode === 'full' ? X.half : X.full;
  };
  sw.onclick = () => { mode = mode === 'full' ? 'half' : 'full'; show(); };
  const close = () => { el.classList.remove('show'); removeEventListener('keydown', onKey, true); setTimeout(() => el.remove(), 180); };
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
  const x = document.createElement('button'); x.className = 'cc-x'; x.textContent = '✕'; x.setAttribute('aria-label', X.close); x.onclick = close;
  if (half && body) row.appendChild(sw);
  info.append(h, p, row);
  card.append(fig, info, x);
  el.appendChild(card);
  el.onclick = (e) => { if (e.target === el) close(); };
  addEventListener('keydown', onKey, true);
  document.body.appendChild(el);
  show();
  requestAnimationFrame(() => el.classList.add('show'));
}
/** 22차 서큐버스 (층마다 한 명, 모습도 말씨도 다르다): 곁에 머물면 노전을 받고 체력을 채워 주고 넘치게 한다 */
async function talkToSuccubus() {
  const L = t();
  const h = hellState();
  const S = succLines(h.floor, lang(), L.succubus); // 170차: 1~4층 제 말씨(4층 베르카가 3층 말씨로 나오던 것도) · 5~12층 관문 · 13층 아래 배급
  const slot: PortraitSlot = succRegion(h.floor) === 'ration' ? 'rsuccubus' : 'succubus';
  const price = restPrice(33, 2); // 140차: 지친 만큼 더
  busy = true;
  dlg.open({ name: S.name, portrait: slot }); // 35차: 관리자 칸 그림 · 170차: 배급 서큐버스는 제 그림
  await dlg.say(S.greet[Math.floor(Math.random() * S.greet.length)]);
  if ((state.fatigue ?? 0) >= 0.05) await dlg.say(X140[lang()].sucTired);
  for (;;) {
    const c = await dlg.choose([L.sucStay.replace('{p}', String(price)), L.sucTalk, L.sucLeave]);
    if (c === 1) { await dlg.say(S.talk[Math.floor(Math.random() * S.talk.length)]); continue; }
    if (c !== 0) { await dlg.say(S.bye[Math.floor(Math.random() * S.bye.length)]); break; }
    if (h.notes < price) { await dlg.say(S.poor); break; }
    h.notes -= price;
    ecoLog('spend', 'service', price, true);
    dlg.close();
    await sleepScene('', 'hell', false); // 59차: 곁에서 잠들며 혼잣말
    busy = true;
    restAway(); // 140차: 누적 피로까지
    world?.addOverHp(Math.round(maxHp() * 0.25));
    save(state); updateHud();
    dlg.open({ name: S.name, portrait: slot }); // 35차: 관리자 칸 그림 · 170차: 배급 서큐버스는 제 그림
    await dlg.say(S.after);
    break;
  }
  dlg.close();
  busy = false;
}

// ───────────────────────── 상단 표시줄 ─────────────────────────
/**
 * 144차 후속: 휴대폰 브라우저(설치하지 않은 것)를 세로로 들고 있으면 '가로로 크게' 작은 알약을 한 번 띄운다 — 막지 않는다 (62차: 어느 방향으로도 바로 시작).
 * 누르면 전체 화면 + 가로 잠금 (안드로이드 크롬 · 삼성 인터넷). 잠글 수 없는 브라우저(아이폰 사파리 등)면 '휴대폰을 가로로 돌려 주세요'.
 * 닫으면 이레 동안 다시 띄우지 않는다 · 가로가 되면 저절로 사라진다 · 설치한 앱은 61 · 69차대로 늘 가로
 */
/** 146차: 아이폰(아이팟) — 데스크톱 모드의 아이패드 흉내(MacIntel + 터치)는 화면이 넉넉하니 빼고, 휴대폰 크기만 */
function iosPhone() {
  const ua = navigator.userAgent;
  return /iPhone|iPod/.test(ua) || (/iPad/.test(ua) && Math.min(screen.width, screen.height) <= 500);
}
function iosInstallHint() {
  const L = t(), T = L.iosInst, ua = navigator.userAgent;
  const inApp = /KAKAOTALK|NAVER\(|Line\/|Instagram|FBAN|FBAV|FB_IAB|DaumApps|everytimeApp|Snapchat|Twitter/i.test(ua);
  const steps = L.appSteps.ios as string[];
  const el = document.createElement('div');
  el.className = 'ios-inst';
  el.innerHTML = `<div class="ii-card" role="dialog" aria-modal="true"><div class="ii-phone" aria-hidden="true"><svg viewBox="0 0 120 64"><rect x="6" y="8" width="96" height="48" rx="9" class="ii-body"/><rect x="14" y="14" width="80" height="36" rx="3" class="ii-scr"/><path d="M38 40l8-10 7 7 6-8 13 11z" class="ii-art"/><circle cx="99" cy="32" r="1.6" class="ii-btn"/></svg></div><b class="ii-title"></b><p class="ii-text"></p>${inApp ? '<p class="ii-inapp"></p>' : ''}<ol class="ii-steps"></ol><p class="ii-turn"></p><button type="button" class="ii-ok"></button></div>`;
  (el.querySelector('.ii-title') as HTMLElement).textContent = T.title;
  (el.querySelector('.ii-text') as HTMLElement).textContent = T.body;
  if (inApp) (el.querySelector('.ii-inapp') as HTMLElement).textContent = T.inApp;
  const ol = el.querySelector('.ii-steps') as HTMLOListElement;
  steps.forEach((x, k) => { const li = document.createElement('li'); li.textContent = x; if (k === 0) { const i = document.createElement('i'); i.className = 'ii-share'; i.setAttribute('aria-hidden', 'true'); i.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="M8 7l4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg>'; li.appendChild(i); } ol.appendChild(li); });
  (el.querySelector('.ii-turn') as HTMLElement).textContent = T.turn;
  const ok = el.querySelector('.ii-ok') as HTMLButtonElement;
  ok.textContent = T.ok;
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  const done = () => { el.classList.remove('show'); setTimeout(() => el.remove(), 350); };
  ok.onclick = done;
  el.addEventListener('pointerdown', (e) => { if (e.target === el) done(); });
}
let rotHintShown = false;
/** 151차: 휴대폰 브라우저(설치하지 않은 것) — 전체 화면 · 가로 잠금을 쓸 수 있는가 (안드로이드 크롬 · 삼성 인터넷 · 파이어폭스) */
const ROT_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="9" width="14.5" height="9.5" rx="2"/><path d="M5.5 13.75h.01"/><path d="M13 4.2a7.4 7.4 0 0 1 7.6 6.3"/><path d="M18.4 8.9l2.2 1.9 1.7-2.4"/></svg>';
const appMode = () => matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || standalone();
const phoneBrowser = () => matchMedia('(pointer: coarse)').matches && !appMode() && Math.min(screen.width, screen.height) <= 900 && !iosPhone(); // 태블릿은 세로로도 넉넉하다 · 아이폰은 설치 안내로
const canLand = () => !!document.documentElement.requestFullscreen && !!(screen.orientation as ScreenOrientation & { lock?: unknown })?.lock;
const LAND_T: Record<string, Record<string, string>> = {
  ko: { go: '가로로 크게 보기', turn: '휴대폰을 가로로 돌려 주세요', close: '닫기', l1: '가로 화면에 맞춰 만들었습니다.', l2: '위쪽의 가로 단추나 휴대폰의 가로 모드를 쓰셔도 됩니다.', l2b: '휴대폰의 가로 모드를 쓰셔도 됩니다.', l3: '브라우저 메뉴에서 설치하시면 늘 가로로 열립니다.', inst: '지금 설치', key: '가로로 크게' },
  th: { go: 'เล่นแนวนอนเต็มจอ', turn: 'กรุณาหมุนโทรศัพท์เป็นแนวนอน', close: 'ปิด', l1: 'เกมนี้ออกแบบมาสำหรับจอแนวนอน', l2: 'ใช้ปุ่มแนวนอนด้านบน หรือหมุนโทรศัพท์เป็นแนวนอนก็ได้', l2b: 'หมุนโทรศัพท์เป็นแนวนอนก็ได้', l3: 'ติดตั้งจากเมนูเบราว์เซอร์ แล้วจะเปิดเป็นแนวนอนเสมอ', inst: 'ติดตั้งเลย', key: 'แนวนอนเต็มจอ' },
  en: { go: 'Play in landscape', turn: 'Please rotate your phone sideways', close: 'Close', l1: 'This game is made for a landscape screen.', l2: 'You can also use the landscape button at the top, or turn your phone sideways.', l2b: 'You can also just turn your phone sideways.', l3: 'Install it from your browser menu and it always opens in landscape.', inst: 'Install now', key: 'Landscape' },
};
const landT = () => LAND_T[lang()] ?? LAND_T.en;
/** 누르면 전체 화면 + 가로 잠금 (잠글 수 없으면 '돌려 주세요') — 사용자의 손길 안에서만 부를 것 */
async function goLandscape() {
  const so = screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> };
  let ok = false;
  try {
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
    if (so?.lock) { await so.lock('landscape'); ok = true; }
  } catch { ok = false; }
  if (!ok) { if (document.fullscreenElement && !so?.lock) void document.exitFullscreen?.().catch(() => undefined); toast(landT().turn); }
  placeRotKey();
  return ok;
}
/** 151차: 늘 있는 흐린 가로 단추 (채팅 단추 오른쪽) — 설치하지 않은 휴대폰 브라우저에서 전체 화면이 아닐 때만. 나갔다 돌아와 가로가 풀렸으면 다시 누르면 된다 */
const rotKey = document.createElement('button');
rotKey.className = 'rot-key';
rotKey.type = 'button';
rotKey.hidden = true;
rotKey.innerHTML = ROT_SVG;
rotKey.onclick = () => void goLandscape();
document.body.appendChild(rotKey);
function placeRotKey() {
  rotKey.hidden = chatKey.hidden || scene !== 'world' || !phoneBrowser() || !canLand() || !!document.fullscreenElement;
  if (rotKey.hidden) return;
  rotKey.title = rotKey.ariaLabel = landT().key;
  const r = chatKey.getBoundingClientRect();
  rotKey.style.left = `${Math.round(r.right + 6)}px`;
  rotKey.style.top = `${Math.round(r.top)}px`;
}
document.addEventListener('fullscreenchange', () => requestAnimationFrame(placeRotKey));
/**
 * 144차 후속 → 151차: 휴대폰 브라우저(설치하지 않은 것)를 세로로 들고 들어오면(처음 열 때 · 나갔다 돌아올 때마다) 가로 안내 창 — 막지 않는다 (62차: 어느 방향으로도 바로 시작).
 * '가로로 크게 보기' = 전체 화면 + 가로 잠금. ✕로 닫으면 이번만 · 가로가 되면 저절로 닫힌다 · 설치한 앱은 61 · 69차대로 늘 가로 · 아이폰은 설치 안내 (146차)
 */
function rotateHint() {
  if (rotHintShown || scene !== 'world' || document.body.classList.contains('opening') || document.hidden) return; // 오프닝 중이면 다음 상단창 때
  if (iosPhone() && !appMode()) { rotHintShown = true; iosInstallHint(); return; } // 146차: 아이폰 사파리는 전체 화면 · 가로 고정을 못 한다 — 접속할 때마다(한 번 열린 페이지에 한 번) 홈 화면 설치를 권한다
  if (!phoneBrowser() || !matchMedia('(orientation: portrait)').matches || document.querySelector('.land-card')) return;
  rotHintShown = true;
  const T = landT(), key = canLand();
  const el = document.createElement('div');
  el.className = 'land-card';
  el.innerHTML = `<div class="ld-card" role="dialog" aria-modal="false"><button type="button" class="ld-x" aria-label="${escHtml(T.close)}">✕</button><button type="button" class="ld-go">${ROT_SVG}<span>${escHtml(T.go)}</span></button><p class="ld-l1"></p><p class="ld-l2"></p><p class="ld-l3"></p>${installEvt ? '<button type="button" class="ld-inst"></button>' : ''}</div>`;
  (el.querySelector('.ld-l1') as HTMLElement).textContent = T.l1;
  (el.querySelector('.ld-l2') as HTMLElement).textContent = key ? T.l2 : T.l2b; // 위쪽 단추가 없는 브라우저면 그 말은 빼고
  (el.querySelector('.ld-l3') as HTMLElement).textContent = T.l3;
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  const mq = matchMedia('(orientation: portrait)');
  const done = () => { el.classList.remove('show'); setTimeout(() => el.remove(), 350); mq.removeEventListener('change', onTurn); };
  const onTurn = () => { if (!mq.matches) done(); };
  mq.addEventListener('change', onTurn);
  (el.querySelector('.ld-x') as HTMLButtonElement).onclick = done;
  el.addEventListener('pointerdown', (e) => { if (e.target === el) done(); });
  (el.querySelector('.ld-go') as HTMLButtonElement).onclick = () => { void goLandscape(); done(); };
  const ib = el.querySelector('.ld-inst') as HTMLButtonElement | null; // 설치 창을 띄울 수 있는 브라우저면 한 번에
  if (ib) { ib.textContent = T.inst; ib.onclick = async () => { if (!installEvt) return; await installEvt.prompt(); installEvt = null; done(); }; }
}
// 151차: 나갔다 돌아오면(다른 앱 · 홈 화면 · 화면 끔) 브라우저가 전체 화면과 가로 잠금을 풀어 둔다 — 세로로 돌아왔으면 안내 창을 다시
let hiddenAt = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { hiddenAt = Date.now(); return; }
  if (!hiddenAt || Date.now() - hiddenAt < 1500) return;
  hiddenAt = 0;
  if (iosPhone()) return; // 아이폰 설치 안내는 한 번 연 페이지에 한 번
  rotHintShown = false;
  setTimeout(() => { placeRotKey(); rotateHint(); }, 700);
});
function renderHud() {
  const L = t();
  hud.hidden = false;
  setTimeout(rotateHint, 1800);
  const place = placeName();
  const live = !net.account() && realm() !== 'border' ? `<button class="live">${L.live}</button>` : '';
  const narrow = matchMedia('(max-width: 640px)').matches;
  hudNarrow = narrow;
  // 61차: 상단창을 셋으로 — 왼쪽 상태(영격 · PK · 체력 · 장소 · 시각) · 가운데 화폐(큰 액수 자리를 미리 잡아 체력칸이 흔들리지 않게) · 오른쪽 메뉴
  const pkShow = scene === 'world' && (realm() === 'real' || realm() === 'hell' || realm() === 'heaven' || realm() === 'border'); // 81차: 천국에서도 (치면 치안 천사가 내려온다) · 114차 경계에서도
  document.body.classList.add('playing');
  hud.innerHTML = `
    <div class="hud-stat">
      <button class="to-soul medal${freePoints() > 0 ? ' has-pts' : ''}" title="${L.rank}"><b class="rk">${state.soul?.rank ?? 1}</b><small>${L.rankShort}</small></button>
      ${pkShow ? `<button class="to-pk${pkOn ? ' on' : ''}" title="${L.pkTitle}" aria-pressed="${pkOn}">${PK_SVG}<small>PK</small></button>` : ''}
      <div class="hs-body">
        <span class="hpbox" title="${L.hpLabel}"><i class="hpbar"><i></i><b class="hp-lock" hidden><i class="lk-h"></i><i class="lk-d"></i><i class="lk-f"></i><i class="lk-s"></i><i class="lk-i"></i></b><span class="hp-num"></span></i><b class="hp-over" hidden></b></span>
        <div class="needs" hidden><i class="nd nd-h" style="--n:20"><u></u><s></s></i><i class="nd nd-d" style="--n:8"><u></u><s></s></i><i class="nd nd-f" style="--n:20"><u></u><s></s></i></div>
        <div class="hud-left${workLine ? ' working' : ''}"><div class="where" data-zone="${escHtml(place)}"><b>${escHtml(place)}</b></div><button class="ch-chip" hidden></button>${scene === 'shop' && realm() === 'ghost' ? `<span class="hint">${L.hintGhost}</span>` : ''}<span class="work">${wonify(workLine)}</span>${workLine && world?.isWorkingInside ? `<button class="work-stop">${L.workStop}</button>` : ''}</div>
        <div class="hud-time" hidden><span class="gt"></span><span class="tmp" hidden></span></div>
      </div>
    </div>
    <div class="hud-money"><span class="wallet"></span></div>
    <div class="hud-menu">${live}<button class="to-bag" title="${L.bag}">${BAG_SVG}<small>${L.bag}</small></button>${gearFns().length && scene === 'world' ? `<button class="to-fn" title="${L.fnMenu}">${FN_SVG}<small>${L.fnMenu}</small></button>` : ''}<button class="to-set" aria-label="${L.settings}" title="${L.settings}">${SET_SVG.replace('width="16" height="16"', 'width="20" height="20"')}<small>${L.setShort}</small></button></div>
    ${scene === 'world' && world?.zone.attribution ? '<a class="attrib" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a>' : ''}`;
  (hud.querySelector('.to-bag') as HTMLButtonElement).onclick = toggleBag;
  const chb = hud.querySelector('.ch-chip') as HTMLButtonElement | null; // 129차 채널
  if (chb) { chb.onclick = () => void openChannels(); renderChanChip(); }
  requestAnimationFrame(() => { const wb = hud.querySelector('.where b') as HTMLElement | null; fitLabel(wb, (wb?.parentElement?.clientWidth ?? 160) - 1, 9.5); }); // 80차: 긴 층 이름(영어 · 태국어)은 글씨를 조금 줄여 다 보이게
  hud.querySelector('.to-bag')?.classList.toggle('ph-new', phoneUnread > 0 || (state.phone?.texts ?? []).some((x) => !x.seen)); // 52차: 새 문자
  (hud.querySelector('.to-set') as HTMLButtonElement).onclick = toggleSettings;
  const fnb = hud.querySelector('.to-fn') as HTMLButtonElement | null; // 78차 장비 활용
  if (fnb) { fnb.onclick = toggleFnMenu; fnb.classList.toggle('on', !!world?.camping); }
  if (!fnb) document.querySelector('.fn-panel')?.remove();
  renderFnQuick(); requestAnimationFrame(placeAmmo);
  (hud.querySelector('.to-soul') as HTMLButtonElement).onclick = toggleSoul;
  { const nb = hud.querySelector('.needs') as HTMLElement | null; if (nb) nb.onclick = () => { if (!document.querySelector('.soul-panel')) toggleSoul(); }; } // 154차: 가는 줄 셋을 눌러도 자세히
  paintNeeds();
  paintTemp(); // 156차(2): 상태창을 다시 지으면 기온 칸이 숨은 채로 남았다 (기온이 1도 바뀔 때까지 — 기기에 따라 몇 분씩 안 보였다)
  const pkb = hud.querySelector('.to-pk') as HTMLButtonElement | null;
  if (pkb) pkb.onclick = () => togglePk();
  hud.querySelector('.work-stop')?.addEventListener('click', () => { world?.stopWorkInside(); void workStopTalk(true); }); // 170차 후속: 사장이 한마디 하고 나온다
  const lb = hud.querySelector('.live') as HTMLButtonElement | null;
  if (lb) lb.onclick = () => openSignup('signup');
  updateHud();
  renderQuick();
}

/** 언어 바꾸기 (영혼 설정) */
function changeLang(l: Lang) {
  setLang(l);
  state.lang = l;
  save(state);
  document.documentElement.lang = l;
  world?.relabel();
  shop.setLabels(shopLabels());
  renderHud();
}

// ───────────────────────── 영혼 설정 ─────────────────────────
// 소리(배경·효과음) · 언어 · 내 영혼(아이디·이름·이메일 인증·비밀번호·프로필·떠나기)를 한 창에
function toggleSettings() {
  const old = document.querySelector('.set-panel');
  if (old) { old.remove(); return; }
  closeMenus();
  document.querySelector('.bag-panel')?.remove();
  document.querySelector('.soul-panel')?.remove();
  renderSettings();
}
function renderSettings() {
  document.querySelector('.set-panel')?.remove();
  const L = t();
  const el = document.createElement('div');
  el.className = 'set-panel soul-panel shop-menu';
  el.innerHTML = `<div class="menu-head"><b></b><button class="menu-close" aria-label="${L.close}">✕</button></div>
    <section class="set-sec set-acc"><h4 class="h-acc"></h4><div class="acc"></div><div class="set-row"><span class="lbl l-promo"></span><div class="seg s-promo"></div></div><p class="note n-promo"></p></section>
    <section class="set-sec set-lang"><h4 class="h-lang"></h4><div class="seg s-lang wide"></div></section>
    <section class="set-sec"><h4 class="h-screen"></h4><div class="set-row"><span class="lbl l-zoom"></span><div class="seg s-zoom"></div></div><div class="set-row"><span class="lbl l-ping"></span><div class="seg s-ping"></div></div><div class="set-row"><span class="lbl l-wake"></span><div class="seg s-wake"></div></div><div class="set-row"><span class="lbl l-pad"></span><div class="seg s-pad"></div></div><div class="set-row"><span class="lbl l-bub"></span><div class="seg s-bub"></div></div><div class="set-row"><span class="lbl l-low"></span><div class="seg s-low"></div></div><div class="set-row"><span class="lbl l-myid"></span><div class="seg s-myid"></div></div><div class="set-row"><span class="lbl l-glow"></span><div class="seg s-glow"></div></div><p class="note n-glow"></p></section>
    <section class="set-sec"><h4 class="h-fight"></h4><div class="set-row"><span class="lbl l-counter"></span><div class="seg s-counter"></div></div><p class="note n-counter"></p>
      <div class="set-row"><span class="lbl l-heal"></span><div class="seg s-heal"></div></div><div class="set-row"><span class="lbl l-healpct"></span><div class="seg s-healpct"></div></div><p class="note n-heal"></p></section>
    <section class="set-sec set-sound"><h4 class="h-sound"></h4>
      <div class="set-row"><span class="lbl l-bgm"></span><div class="seg s-bgm"></div></div>
      <div class="set-row"><span class="lbl l-sfx"></span><div class="seg s-sfx"></div></div>
      <div class="set-row"><span class="lbl l-bgmvol"></span><input type="range" class="vol r-bgm" min="0" max="100" step="5"><b class="vol-n v-bgm"></b></div>
      <div class="set-row"><span class="lbl l-sfxvol"></span><input type="range" class="vol r-sfx" min="0" max="100" step="5"><b class="vol-n v-sfx"></b></div>
      <div class="set-row"><span class="lbl l-monvol"></span><input type="range" class="vol r-mon" min="0" max="100" step="5"><b class="vol-n v-mon"></b></div>
    </section>
    ${matchMedia('(pointer: coarse)').matches ? '' : '<section class="set-sec set-keys"><h4 class="h-keys"></h4><div class="keys"></div><p class="note n-keys"></p></section>'}
    ${net.account()?.admin ? `<section class="set-sec set-admin"><h4 class="h-admin"></h4><div class="set-row"><span class="lbl l-inv"></span><div class="seg s-inv"></div></div><div class="set-row"><span class="lbl l-rnd"></span><button class="tp-random"></button></div><div class="set-row"><span class="lbl l-tp"></span><select class="tp-select"></select></div><div class="set-row"><span class="lbl l-tools"></span><div class="tp-more"><button class="tp-eco"></button><button class="tp-perf"></button></div></div><div class="set-row"><span class="lbl l-trait"></span><select class="tr-select"></select></div>${state.adminTrip && state.adminTrip !== realm() ? '<div class="set-row"><span class="lbl"></span><button class="tp-back"></button></div>' : ''}<p class="note n-admin"></p></section>` : ''}
    <section class="set-sec set-app"><h4 class="h-app"></h4><div class="app-box"></div></section>
    <section class="set-sec set-about"><h4 class="h-about"></h4><div class="about-box"></div></section>`;
  el.querySelector('.menu-head b')!.textContent = L.settings;
  (el.querySelector('.menu-close') as HTMLButtonElement).onclick = () => el.remove();
  el.querySelector('.h-sound')!.textContent = L.setSound;
  el.querySelector('.h-about')!.textContent = L.aboutTitle;
  el.querySelector('.l-bgm')!.textContent = L.setBgm;
  el.querySelector('.l-sfx')!.textContent = L.setSfx;
  el.querySelector('.h-lang')!.textContent = '언어 · Language · ภาษา'; // 61차 후속(3): 말을 몰라도 찾을 수 있게 세 말로
  el.querySelector('.h-acc')!.textContent = L.setAccount;
  const seg = <T extends string>(box: Element, vals: T[], labels: string[], cur: () => T, pick: (v: T) => void) => {
    const draw = () => {
      box.innerHTML = '';
      vals.forEach((v, k) => {
        const b = document.createElement('button');
        b.textContent = labels[k];
        b.className = v === cur() ? 'on' : '';
        b.setAttribute('aria-pressed', String(v === cur()));
        b.onclick = () => { unlockAudio(); pick(v); draw(); };
        box.appendChild(b);
      });
    };
    draw();
  };
  seg(el.querySelector('.s-bgm')!, ['music', 'nature', 'off'] as BgmMode[], L.bgmOpts, bgmMode, (v) => setBgmMode(v));
  seg(el.querySelector('.s-sfx')!, ['on', 'off'], L.onOff, () => (isMuted() ? 'off' : 'on'), (v) => setMuted(v === 'off'));
  // 43차: 음악·효과음 크기 (끄기와 따로 — 끄면 크기와 상관없이 조용하다)
  el.querySelector('.l-bgmvol')!.textContent = L.setBgmVol;
  el.querySelector('.l-sfxvol')!.textContent = L.setSfxVol;
  el.querySelector('.l-monvol')!.textContent = L.setMonVol; // 61차 후속: 괴물 소리만 따로
  const slider = (cls: string, num: string, get: () => number, put: (v: number) => void) => {
    const r = el.querySelector(cls) as HTMLInputElement, n = el.querySelector(num) as HTMLElement;
    const show = () => { n.textContent = `${Math.round(get() * 100)}%`; };
    r.value = String(Math.round(get() * 100)); show();
    r.oninput = () => { unlockAudio(); put(Number(r.value) / 100); show(); };
    r.onchange = () => { if (cls === '.r-sfx') chime(); if (cls === '.r-mon') sfx.scream(Math.random() < 0.5 ? 'roar' : 'belly', sfx.spot(0, 0), 'pain'); }; // 놓으면 그 크기로 한 번 들려 준다
  };
  slider('.r-bgm', '.v-bgm', bgmVolume, setBgmVolume);
  slider('.r-sfx', '.v-sfx', sfx.sfxVolume, sfx.setSfxVolume);
  slider('.r-mon', '.v-mon', sfx.monsterVolume, sfx.setMonsterVolume);
  // 19차: 자동 반격 — 나를 친 자에게 곧바로 맞선다 (가만히 서 있거나 걷는 중일 때)
  el.querySelector('.h-fight')!.textContent = L.setFight;
  el.querySelector('.l-counter')!.textContent = L.setCounter;
  el.querySelector('.n-counter')!.textContent = L.setCounterNote;
  seg(el.querySelector('.s-counter')!, ['on', 'off'], L.onOff, () => (autoCounter() ? 'on' : 'off'), (v) => { try { localStorage.setItem(COUNTER_KEY, v === 'on' ? '1' : '0'); } catch { /* 그만 */ } world?.setAutoCounter(v === 'on'); });
  // 38차: 자동 회복 — 체력이 정한 %까지 떨어지면 빠른 칸의 회복품을 먹는다
  el.querySelector('.l-heal')!.textContent = L.setAutoHeal;
  el.querySelector('.l-healpct')!.textContent = L.setAutoHealPct;
  el.querySelector('.n-heal')!.textContent = L.setAutoHealNote;
  seg(el.querySelector('.s-heal')!, ['on', 'off'], L.onOff, () => (autoHealOn() ? 'on' : 'off'), (v) => { lsSet(HEAL_KEY, v === 'on' ? '1' : '0'); (el.querySelector('.s-healpct') as HTMLElement).classList.toggle('off', v !== 'on'); });
  const pcts = ['20', '30', '40', '50', '60'];
  seg(el.querySelector('.s-healpct')!, pcts, pcts.map((x) => `${x}%`), () => String(autoHealPct()), (v) => lsSet(HEALPCT_KEY, v));
  (el.querySelector('.s-healpct') as HTMLElement).classList.toggle('off', !autoHealOn());
  // 38차: 화면 — 상점 알림 화살표 · 건물 1층으로 줄이기 (오른쪽 아래 단추에서 옮겨 왔다)
  el.querySelector('.h-screen')!.textContent = L.setScreen;
  el.querySelector('.l-ping')!.textContent = L.setShopPing;
  el.querySelector('.l-wake')!.textContent = L.setWake; // 88차 화면 켜 두기
  el.querySelector('.l-pad')!.textContent = L.setMovePad;
  el.querySelector('.l-bub')!.textContent = L.setBubbles; // 50차
  // 39차 시야: 자동(휴대폰 1.6배 · 태블릿 1.3배 · PC 1배) 또는 직접
  el.querySelector('.l-zoom')!.textContent = L.setZoom;
  const zooms = ['auto', '1', '1.2', '1.4', '1.6', '1.9']; // 61차: 2.4배 → 1.4배
  seg(el.querySelector('.s-zoom')!, zooms, [L.zoomAuto, '1×', '1.2×', '1.4×', '1.6×', '1.9×'], () => lsGet('heavensmanual.zoom') ?? 'auto', (v) => { lsSet('heavensmanual.zoom', v); world?.setZoomPref(v); street?.setZoomPref(v); shop?.setZoomPref(v); });
  el.querySelector('.l-low')!.textContent = L.lowLabel;
  el.querySelector('.l-glow')!.textContent = L.setGlow; el.querySelector('.n-glow')!.textContent = L.setGlowNote;
  // 47차 홍보: 켜면 내 소개 글이 말풍선으로 내 머리 위에 뜬다 (다른 사람도 본다 · 누르면 내 프로필)
  (el.querySelector('.l-promo') as HTMLElement).textContent = L.promoLabel;
  (el.querySelector('.n-promo') as HTMLElement).textContent = L.promoNote; // 61차 후속(3): 홍보는 '내 영혼'에서 한꺼번에
  seg(el.querySelector('.s-promo')!, ['on', 'off'], L.onOff, () => (promoOn() ? 'on' : 'off'), (v) => {
    if (v === 'on' && !net.account()) { toast(L.promoNeedMember); return; }
    if (v === 'on' && !myIntro) toast(L.promoNoIntro);
    lsSet('heavensmanual.promo', v === 'on' ? '1' : '0'); applyPromo();
  });
  seg(el.querySelector('.s-bub')!, ['on', 'off'], L.onOff, () => (lsGet(BUB_KEY) === '0' ? 'off' : 'on'), (v) => { lsSet(BUB_KEY, v === 'on' ? '1' : '0'); world?.setBubbles(v === 'on'); });
  seg(el.querySelector('.s-pad')!, ['on', 'off'], L.onOff, () => (lsGet(PAD_KEY) === '0' ? 'off' : 'on'), (v) => { lsSet(PAD_KEY, v === 'on' ? '1' : '0'); applyPad(); });
  seg(el.querySelector('.s-wake')!, ['on', 'off'], L.onOff, () => (wakeOn() ? 'on' : 'off'), (v) => { lsSet(WAKE_KEY, v === 'on' ? '1' : '0'); void keepAwake(); });
  seg(el.querySelector('.s-ping')!, ['on', 'off'], L.onOff, () => (lsGet(PING_KEY) === '0' ? 'off' : 'on'), (v) => { lsSet(PING_KEY, v === 'on' ? '1' : '0'); world?.setShopPing(v === 'on'); });
  seg(el.querySelector('.s-glow')!, ['normal', 'simple'], L.glowOpts, () => (gfxCompat() ? 'simple' : 'normal'), (v) => { lsSet(COMPAT_KEY, v === 'simple' ? 'on' : 'off'); setGfxCompat(v === 'simple'); if (v === 'normal') toast(L.glowNext); });
  // 115차 건물 걷어내기: 내 곁만(기본 — 건물은 원래 높이, 나를 가리는 건물만 1층) · 모두 1층(예전 '건물 낮추기')
  // 116차 내 아이디 보이기 (가입한 사람만 — 아이디가 있어야)
  el.querySelector('.l-myid')!.textContent = L.myIdLabel;
  seg(el.querySelector('.s-myid')!, ['on', 'off'], L.onOff, () => (lsGet(MYID_KEY) === '1' ? 'on' : 'off'), (v) => { if (v === 'on' && !net.account()) { toast(L.myIdNeed); return; } lsSet(MYID_KEY, v === 'on' ? '1' : '0'); syncMyTag(true); });
  seg(el.querySelector('.s-low')!, ['near', 'all'], L.cutOpts, () => world?.cutMode ?? 'near', (v) => { if (!world) return; world.setCutMode(v as 'near' | 'all'); street?.setCutMode(v as 'near' | 'all'); });
  // 38차: PC 키 지정 (손가락 기기에서는 보이지 않는다)
  const keysBox = el.querySelector('.set-keys .keys');
  if (keysBox) {
    el.querySelector('.h-keys')!.textContent = L.setKeys;
    el.querySelector('.n-keys')!.textContent = L.setKeysNote;
    const drawKeys = () => {
      keysBox.innerHTML = '';
      const km = keyMap();
      for (const a of KEY_ACTS) {
        const row = document.createElement('div'); row.className = 'set-row';
        const lb = document.createElement('span'); lb.className = 'lbl'; lb.textContent = L.keyActs[a];
        const b = document.createElement('button'); b.className = 'keycap'; b.textContent = keyName(km[a]);
        b.onclick = () => {
          b.textContent = L.keyPress; b.classList.add('wait');
          keyCapture = (code) => {
            keyCapture = null;
            if (code === 'Escape') { drawKeys(); return; }
            if (MOVE_KEYS.has(code)) { toast(L.keyTaken); drawKeys(); return; }
            const m = keyMap();
            const other = KEY_ACTS.find((x) => x !== a && m[x] === code);
            if (other) m[other] = m[a]; // 이미 쓰는 키면 서로 바꾼다
            m[a] = code;
            lsSet(KEYS_KEY, JSON.stringify(m));
            drawKeys();
          };
        };
        row.append(lb, b);
        keysBox.appendChild(row);
      }
      const rs = document.createElement('button'); rs.className = 'keys-reset'; rs.textContent = L.keyReset;
      rs.onclick = () => { lsSet(KEYS_KEY, '{}'); drawKeys(); };
      keysBox.appendChild(rs);
    };
    drawKeys();
  }
  const LANG_ORDER: Lang[] = ['ko', 'en', 'th']; // 61차 후속(3): 한국어 · 영어 · 태국어 — 이름은 늘 그 나라 말로
  seg(el.querySelector('.s-lang')!, LANG_ORDER, LANG_ORDER.map((l) => (l === 'ko' ? '한국어' : l === 'th' ? 'ไทย' : 'English')), lang, (v) => { changeLang(v); renderSettings(); });
  renderAccountSettings(el.querySelector('.acc')!);
  el.querySelector('.h-app')!.textContent = L.setApp;
  renderAppInstall(el.querySelector('.app-box')!);
  renderAbout(el.querySelector('.about-box')!); // 83차: 'Heaven's Manual 정보' 서랍
  if (el.querySelector('.set-admin')) {
    el.querySelector('.h-admin')!.textContent = L.setAdmin;
    el.querySelector('.l-inv')!.textContent = L.adminInvisible;
    el.querySelector('.n-admin')!.textContent = L.adminNote;
    seg(el.querySelector('.s-inv')!, ['off', 'on'], L.adminOpts, () => (invisible() ? 'on' : 'off'), (v) => {
      localStorage.setItem(INVIS_KEY, v === 'on' ? '1' : '0');
      world?.setInvisible(v === 'on');
      street?.setInvisible(v === 'on'); // 124차: 방 밖에 멈춰 둔 세계도
      net.nudge();
      toast(v === 'on' ? L.invisibleOn : L.invisibleOff);
    });
    const back = el.querySelector<HTMLButtonElement>('.tp-back');
    if (back) { back.textContent = L.adminBack.replace('{w}', state.adminTrip === 'heaven' ? L.tripHeaven : state.adminTrip === 'ghost' ? L.tripGhost : state.adminTrip === 'hell' ? L.tripHell : L.tripReal); back.onclick = () => adminTeleport('back'); }
    // 25차: 도시 이동 (현실의 우주새 문 앞으로)
    // 79차: 도트 3배 시험 설정은 없앴다 (2배 그림 하나로)
    // 50차: 순간이동은 드롭다운 하나로 — 현실 · 천국 · 지옥 · 그 밖 (고르면 바로 간다)
    el.querySelector('.l-tp')!.textContent = L.adminTpAll;
    { // 122차: 관리자 시험 — 이번 생의 특성을 바로 바꾼다 (타고난 체력이 특성의 폭을 벗어나면 그 안에서 다시)
      const TT = TRAIT_TX[lang()], ts = el.querySelector('.tr-select') as HTMLSelectElement;
      el.querySelector('.l-trait')!.textContent = TT.adminLbl;
      for (const d of TRAITS) { const o = document.createElement('option'); o.value = d.key; o.textContent = `${d.name[lang()]} · ${TT.tones[d.tone]}`; ts.appendChild(o); }
      ts.value = trait();
      ts.onchange = () => {
        if (!isTrait(ts.value)) return;
        state.trait = ts.value;
        const [lo, hi] = bornHpRange(state.trait);
        if (bornHp() < lo || bornHp() > hi) state.bornHp = rollBornHpIn([lo, hi]);
        world?.setStats(stats(), soulRank(), bornHp());
        world?.setGear(gear());
        save(state); renderHud();
        toast(TT.adminSet.replace('{t}', traitName()), 'good');
      };
    }
    // 104차: 무작위 순간이동은 드롭다운 위의 단추 하나로 (누를 때마다 지금 구역의 다른 곳)
    el.querySelector('.l-rnd')!.textContent = L.adminRandomLbl;
    const rb = el.querySelector('.tp-random') as HTMLButtonElement; rb.textContent = L.adminRandomBtn; rb.onclick = () => adminTeleport('random');
    const sel = el.querySelector('.tp-select') as HTMLSelectElement;
    const groups: [string, [string, string][]][] = [
      [L.tripReal, [['city:bkk', `${L.regions.bkk} · ${L.shopName}`], ['city:seoul', `${L.regions.seoul} · ${L.shopName}`], ['city:hk', L.regions.hk], ['city:paris', X164[lang()].cityShort], ['home', L.adminHome], ['condo', L.adminCondo], ['apt', L.adminApt]]],
      [L.tripHeaven, [['heaven', L.adminHeaven], ['terrace', L.adminTerrace]]],
      [L.tripHell, [...Array.from({ length: OPEN_FLOORS }, (_, k) => [`floor:${k + 1}`, L.adminFloor.replace('{n}', String(k + 1))] as [string, string]), ['hlobby', L.adminHellLobby], ['goat', L.adminGoat]]],
      [L.adminWorlds, [['border', L.adminBorder]]],
    ];
    const ph = document.createElement('option'); ph.value = ''; ph.textContent = L.adminTpPick; sel.appendChild(ph);
    for (const [label, opts] of groups) {
      const og = document.createElement('optgroup'); og.label = label;
      for (const [v, txt] of opts) { const o = document.createElement('option'); o.value = v; o.textContent = txt; og.appendChild(o); }
      sel.appendChild(og);
    }
    sel.onchange = () => {
      const v = sel.value; if (!v) return;
      if (v.startsWith('floor:')) adminTeleport(Number(v.slice(6)));
      else if (v.startsWith('city:')) adminTeleport(v.slice(5) as 'bkk' | 'seoul' | 'hk' | 'paris');
      else adminTeleport(v as 'heaven' | 'goat' | 'border' | 'terrace' | 'hlobby' | 'home' | 'condo' | 'apt' | 'random');
    };
    // 34차: 관리자 도구 — 경제 통계 창 · 성능 표시 (켜고 끄기)
    el.querySelector('.l-tools')!.textContent = L.adminTools;
    const be = el.querySelector('.tp-eco') as HTMLButtonElement; be.textContent = L.ecoTitle; be.onclick = () => { el.remove(); openEcoStats(); };
    const bp = el.querySelector('.tp-perf') as HTMLButtonElement; bp.textContent = perfOn() ? L.perfOff : L.perfOn; bp.onclick = () => { setPerf(!perfOn()); bp.textContent = perfOn() ? L.perfOff : L.perfOn; };
  }
  // 59차: 위 칸(소리 · 싸움 · 화면 · 키 · 언어 · 내 영혼 · 관리자)마다 제목을 눌러 접고 편다 — 처음엔 모두 접힌 깔끔한 목록, 펼친 칸은 기억한다
  const OPEN_KEY = 'heavensmanual.setOpen';
  let openSecs: string[] = [];
  try { openSecs = JSON.parse(lsGet(OPEN_KEY) ?? '[]') as string[]; } catch { openSecs = []; }
  // 61차 후속(3): 순서 — 내 영혼 · 언어 · 화면 · 싸움 · 소리 (· 키 · 관리자)
  el.querySelectorAll<HTMLElement>('.set-sec').forEach((sec) => {
    const h = sec.querySelector(':scope > h4') as HTMLElement | null;
    if (!h) return;
    const id = sec.classList.contains('set-keys') ? 'keys' : sec.classList.contains('set-acc') ? 'acc' : sec.classList.contains('set-admin') ? 'admin' : sec.classList.contains('set-app') ? 'app' : sec.classList.contains('set-about') ? 'about' : h.classList.contains('h-fight') ? 'fight' : h.classList.contains('h-screen') ? 'screen' : h.classList.contains('h-lang') ? 'lang' : 'sound';
    const body = document.createElement('div'); body.className = 'set-body';
    while (h.nextSibling) body.appendChild(h.nextSibling);
    sec.appendChild(body);
    h.setAttribute('role', 'button'); h.tabIndex = 0;
    const apply = () => { const on = openSecs.includes(id); sec.classList.toggle('shut', !on); h.setAttribute('aria-expanded', String(on)); };
    h.onclick = () => { openSecs = openSecs.includes(id) ? openSecs.filter((x) => x !== id) : [...openSecs, id]; lsSet(OPEN_KEY, JSON.stringify(openSecs)); apply(); };
    h.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); h.click(); } };
    apply();
  });
  document.body.appendChild(el);
  const hudBottom = document.getElementById('hud')?.getBoundingClientRect().bottom ?? 56;
  el.style.top = `${Math.round(hudBottom + 6)}px`;
  el.style.maxHeight = `calc(100vh - ${Math.round(hudBottom + 20)}px)`;
}
declare const __BUILD__: string;
/** 83차: 설정 맨 아래 'Heaven's Manual 정보' 서랍 — 소개 페이지 · 공식 문의 메일 · 약관 · 업데이트 날짜 (같은 정보는 한 번씩만)
 *  88차: 한 줄 소개를 빼고, 로고 자체를 '소개' 페이지 링크로. 메일 아래 이용약관 · 개인정보처리방침.
 *  '판 44c9ce7'은 알아보기 어려워 '업데이트 2026.12.01 · 44c9ce7'로 (뒤 7자리는 그때 올린 코드의 지문 — 문의할 때 알려 주면 된다) */
function renderAbout(box: Element) {
  const L = t();
  const q = `?lang=${lang()}&from=game`;
  box.innerHTML = `<a class="about-intro" href="./about${q}" target="_blank" rel="noopener"><span class="about-logo">Heaven’s Manual</span><span class="about-go"></span></a>
    <div class="about-row"><span class="lbl"></span><a class="about-mail" href="mailto:${CONTACT_MAIL}">${CONTACT_MAIL}</a><button class="about-copy" type="button"></button></div>
    <p class="about-legal"><a class="lt" href="./terms${q}" target="_blank" rel="noopener"></a><span aria-hidden="true">·</span><a class="lp" href="./privacy${q}" target="_blank" rel="noopener"></a>${net.account() ? '<span aria-hidden="true">·</span><button class="about-out" type="button"></button>' : ''}<span aria-hidden="true">·</span><button class="about-quit" type="button"></button></p>
    <p class="about-ver"></p>`;
  box.querySelector('.about-go')!.textContent = `${L.aboutIntro} ›`;
  box.querySelector('.about-row .lbl')!.textContent = L.aboutAsk;
  box.querySelector('.about-legal .lt')!.textContent = L.aboutTerms;
  box.querySelector('.about-legal .lp')!.textContent = L.aboutPrivacy;
  // 122차 후속: 로그아웃 = 처음 화면(오프닝 문) · 게임 종료 = 창(앱)을 닫는다
  const ob = box.querySelector('.about-out') as HTMLButtonElement | null;
  if (ob) { ob.textContent = L.outLogout; ob.onclick = () => void logoutToOpening(ob); }
  const qb = box.querySelector('.about-quit') as HTMLButtonElement; qb.textContent = L.outQuit; qb.onclick = () => void quitGame();
  const cp = box.querySelector('.about-copy') as HTMLButtonElement;
  cp.textContent = L.aboutCopy;
  cp.onclick = () => { void navigator.clipboard?.writeText(CONTACT_MAIL).then(() => toast(L.aboutCopied, 'good')).catch(() => {}); };
  const [sha, day] = __BUILD__.split(' · ');
  box.querySelector('.about-ver')!.textContent = `${L.aboutVer} ${(day ?? '').replace(/-/g, '.')}${sha ? ` · ${sha}` : ''} · © ${new Date().getFullYear()} Heaven’s Manual`;
  // 87차: 관리자만 — 이 기기에서 걸음이 막혔던 기록 (원인을 찾으려고 남긴다. 화면을 찍어 보내면 된다)
  if (net.account()?.admin) {
    let a: string[] = [];
    try { a = JSON.parse(localStorage.getItem('hm.stuckLog') ?? '[]') as string[]; } catch { a = []; }
    if (a.length) {
      // 90차: 무엇인지 모르는 목록이 스크롤되던 것 — 제목과 지우기 단추
      const head = document.createElement('p'); head.className = 'about-diag-h';
      const tt = document.createElement('span'); tt.textContent = L.diagTitle;
      const clr = document.createElement('button'); clr.type = 'button'; clr.textContent = L.diagClear;
      const pre = document.createElement('pre'); pre.className = 'about-diag'; pre.textContent = a.slice().reverse().join('\n');
      clr.onclick = () => { localStorage.removeItem('hm.stuckLog'); head.remove(); pre.remove(); };
      head.append(tt, clr); box.append(head, pre);
    }
  }
}
const CONTACT_MAIL = 'abyss@heavensmanual.com';
/**
 * 122차 후속 로그아웃: 지금 삶을 서버에 올린 뒤 로그아웃하고, 이 기기의 삶을 비워 처음 화면(오프닝 문)으로.
 * 다시 들어오려면 오프닝의 '이미 살고 있어요'나 '이 세상에서 살기'로 로그인한다. 올리지 못하면(망) 로그아웃하지 않는다
 */
async function logoutToOpening(btn?: HTMLButtonElement) {
  const L = t();
  if (!net.account() || busy) return;
  if (btn) { btn.disabled = true; btn.textContent = L.outSaving; }
  save(state);
  const res = await net.pushSaveR(state, true);
  if (res === 'fail' || res === 'none') { toast(L.outSaveFail, 'evil'); if (btn) { btn.disabled = false; btn.textContent = L.outLogout; } return; } // taken = 다른 기기가 더 새 삶을 쥐고 있다 — 이 기기 것은 지워도 된다
  await net.logout();
  wipeToOpening();
}
/** 이 기기의 삶을 비우고 처음 화면(오프닝 문)으로 — 계정의 삶은 서버에 있다 */
function wipeToOpening() {
  net.forgetDevice();
  net.freezePush();
  try { localStorage.removeItem(LAST_ACC); } catch { /* 무시 */ }
  save({ visits: 0, lang: state.lang } as typeof state); // 새 손님 — 문이 열리는 처음 화면부터
  freezeSaves();
  location.replace(location.pathname);
}
// 123차: 세션이 끊겼다(만료 · 서버가 모름) — 로그아웃과 같게 처음 화면으로. 그 계정의 삶은 마지막으로 올린 그대로 서버에 있다
net.onSessionLost(() => { toast(t().outSessionLost, 'evil'); setTimeout(wipeToOpening, 2200); });
/** 122차 후속 게임 종료: 저장(회원은 서버까지)하고 창 · 앱을 닫는다. 브라우저가 닫기를 막으면 '종료했습니다' 화면으로 덮는다 */
let quitting = false;
async function quitGame() {
  if (quitting) return;
  quitting = true;
  const L = t();
  world?.payWorkSoFar();
  save(state);
  if (net.account()) await Promise.race([net.pushSave(state, true), new Promise((r) => setTimeout(r, 3000))]);
  freezeSaves(); net.freezePush();
  try { net.leaveZone(); } catch { /* 무시 */ }
  try { app.ticker.stop(); } catch { /* 무시 */ }
  void sfx.audioContext()?.suspend().catch(() => undefined);
  try { window.close(); } catch { /* 무시 */ }
  setTimeout(() => {
    document.querySelector('.set-panel')?.remove();
    const el = document.createElement('div');
    el.className = 'tab-sleep quit-card';
    el.innerHTML = '<div class="tab-sleep-card"><b></b><p></p><button></button></div>';
    el.querySelector('b')!.textContent = L.quitTitle;
    el.querySelector('p')!.textContent = L.quitText;
    const again = el.querySelector('button')!; again.textContent = L.quitAgain;
    again.onclick = () => location.reload();
    document.body.appendChild(el);
  }, 300);
}
/**
 * 69차 설정 맨 아래 '앱 설치' 서랍: 가입 전후 언제든. 지금 기기에 맞는 방법을 먼저, 다른 기기 방법은 그 아래 작게.
 * 브라우저가 설치 창을 띄워 줄 수 있으면(크롬 · 엣지) 단추 하나로. 이미 앱으로 열었으면 그 말과 '예전 모습이면 다시 설치' 한 줄
 */
function renderAppInstall(box: Element) {
  const L = t();
  box.innerHTML = '';
  const ua = navigator.userAgent;
  const plat: 'ios' | 'samsung' | 'android' | 'pc' = /iphone|ipad|ipod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'ios' : /SamsungBrowser/i.test(ua) ? 'samsung' : /Android/i.test(ua) ? 'android' : 'pc';
  const inApp = standalone() || matchMedia('(display-mode: fullscreen)').matches;
  const p = (cls: string, text: string) => { const e = document.createElement('p'); e.className = cls; e.textContent = text; return e; };
  if (inApp) { box.append(p('app-now', L.appNow), p('note', L.appRedo)); return; }
  box.appendChild(p('note', L.appWhy));
  if (installEvt) {
    const b = document.createElement('button'); b.className = 'app-inst primary'; b.textContent = L.install;
    b.onclick = async () => { if (!installEvt) return; await installEvt.prompt(); installEvt = null; b.textContent = L.installed; b.disabled = true; };
    box.appendChild(b);
  }
  const steps = (k: typeof plat, main: boolean) => {
    const wrap = document.createElement('div'); wrap.className = main ? 'app-how main' : 'app-how';
    const h = document.createElement('b'); h.textContent = L.appPlat[k]; wrap.appendChild(h);
    const ol = document.createElement('ol');
    for (const x of L.appSteps[k]) { const li = document.createElement('li'); li.textContent = x; ol.appendChild(li); }
    wrap.appendChild(ol);
    return wrap;
  };
  box.appendChild(steps(plat, true));
  const more = document.createElement('details'); more.className = 'app-more';
  const sm = document.createElement('summary'); sm.textContent = L.appOther; more.appendChild(sm);
  for (const k of (['android', 'samsung', 'ios', 'pc'] as const).filter((x) => x !== plat)) more.appendChild(steps(k, false));
  box.appendChild(more);
}
/** 내 영혼: 비회원은 안내 한 줄, 회원은 아이디·이름·이메일·비밀번호·프로필·떠나기 */
function renderAccountSettings(box: Element) {
  const L = t();
  const acc = net.account();
  box.innerHTML = '';
  if (!acc) {
    const p = document.createElement('p');
    p.className = 'note';
    p.textContent = L.setGuest;
    box.append(p);
    return;
  }
  box.innerHTML = `
    <div class="set-row"><span class="lbl"></span><span class="val id"></span></div>
    <div class="set-field f-name"><label><span class="lbl"></span><div class="inline"><input class="name" maxlength="12" autocomplete="nickname" spellcheck="false"><button class="name-go"></button></div></label><small class="hint"></small><small class="f-err"></small></div>
    <div class="set-field f-mail"><label><span class="lbl"></span><span class="chip"></span><div class="inline"><input class="mail" type="email" inputmode="email" maxlength="120" autocomplete="email" autocapitalize="none" spellcheck="false"><button class="mail-go"></button></div></label><small class="hint"></small><small class="f-err"></small></div>
    <details class="set-field f-pw"><summary></summary><div class="pw-box"><input class="pw-old" type="password" autocomplete="current-password" maxlength="72"><input class="pw-new" type="password" autocomplete="new-password" maxlength="72"><small class="f-err"></small><div class="row"><button class="pw-go"></button></div></div></details>
    <div class="set-field f-prof"><span class="lbl"></span><input class="ptitle" maxlength="20"><div class="pick-row p-earned" hidden></div><textarea class="intro" maxlength="140" rows="2"></textarea><input class="contact" maxlength="80"><input class="plink" maxlength="200" inputmode="url" autocapitalize="none" spellcheck="false"><div class="pick-row p-theme"></div><div class="pick-row p-frame"></div><div class="row"><button class="pview"></button><button class="save primary"></button></div></div>`;
  const q = <T extends Element>(s: string) => box.querySelector(s) as T;
  const lbls = box.querySelectorAll('.lbl');
  lbls[0].textContent = L.setId; lbls[1].textContent = L.setName; lbls[2].textContent = L.setEmail; lbls[3].textContent = L.profileTitle;
  q<HTMLElement>('.val.id').textContent = acc.username;
  const nameIn = q<HTMLInputElement>('.name'), nameGo = q<HTMLButtonElement>('.name-go'), nameErr = q<HTMLElement>('.f-name .f-err');
  const mailIn = q<HTMLInputElement>('.mail'), mailGo = q<HTMLButtonElement>('.mail-go'), mailErr = q<HTMLElement>('.f-mail .f-err'), chip = q<HTMLElement>('.chip');
  const intro = q<HTMLInputElement>('.intro'), contact = q<HTMLInputElement>('.contact');
  nameIn.placeholder = L.setNamePh;
  nameIn.value = acc.name ?? '';
  q<HTMLElement>('.f-name .hint').textContent = acc.name ? L.setNameRule : `${L.noName} ${L.setNameRule}`;
  nameGo.textContent = acc.name ? L.setNameChange : L.setNameMake;
  mailIn.placeholder = L.emailPh;
  q<HTMLElement>('.f-mail .hint').textContent = L.emailRule;
  q<HTMLElement>('.f-pw summary').textContent = L.setPw;
  q<HTMLInputElement>('.pw-old').placeholder = L.pwOld;
  q<HTMLInputElement>('.pw-new').placeholder = L.pwNew;
  q<HTMLButtonElement>('.pw-go').textContent = L.pwBtn;
  intro.placeholder = L.introPh; contact.placeholder = L.contactPh;
  // 47차 프로필 꾸미기: 칭호 · 링크 · 색 · 테두리 · 미리 보기
  const ptitle = q<HTMLInputElement>('.ptitle'), plink = q<HTMLInputElement>('.plink');
  ptitle.placeholder = L.profTitlePh; plink.placeholder = L.profLinkPh;
  // 60차 3단계: 별을 세는 자에게 받은 칭호를 눌러 칭호 칸에 넣는다
  { const er = q<HTMLElement>('.p-earned'), ts = (state.titles ?? []).map((k) => (L.starTitles as Record<string, string>)[k]).filter(Boolean);
    if (ts.length) { er.hidden = false; const lb = document.createElement('span'); lb.className = 'pe-lbl'; lb.textContent = L.profEarned; er.appendChild(lb); for (const tt of ts) { const b = document.createElement('button'); b.className = 'pick'; b.textContent = tt; b.onclick = () => { ptitle.value = tt.slice(0, 20); }; er.appendChild(b); } } }
  let pTheme = 'gold', pFrame = 'plain';
  const picks = (sel: string, keys: string[], names: string[], get: () => string, set: (v: string) => void) => {
    const row = q<HTMLElement>(sel); row.innerHTML = '';
    keys.forEach((k, n) => { const b = document.createElement('button'); b.className = `pick pk-${k}` + (get() === k ? ' on' : ''); b.textContent = names[n]; b.onclick = () => { set(k); picks(sel, keys, names, get, set); }; row.appendChild(b); });
  };
  const drawPicks = () => {
    picks('.p-theme', PROF_THEMES, L.profThemes, () => pTheme, (v) => { pTheme = v; });
    picks('.p-frame', PROF_FRAMES, L.profFrames, () => pFrame, (v) => { pFrame = v; });
  };
  drawPicks();
  q<HTMLButtonElement>('.pview').textContent = L.profPreview;
  q<HTMLButtonElement>('.pview').onclick = () => profileCard({ username: acc.username, name: nameIn.value || acc.name || acc.username, rank: state.soul?.rank ?? 1, intro: intro.value, contact: contact.value, title: ptitle.value, link: plink.value, theme: pTheme, frame: pFrame, age: realm() === 'real' && state.look ? ageNow() ?? undefined : undefined});
  q<HTMLButtonElement>('.save').textContent = L.save;
  let verified = false, savedMail = '';
  const drawMail = () => {
    const same = mailIn.value.trim().toLowerCase() === savedMail && !!savedMail;
    chip.textContent = same && verified ? L.emailVerified : L.emailNot;
    chip.className = 'chip' + (same && verified ? ' ok' : '');
    chip.hidden = !savedMail;
    mailGo.textContent = same && !verified ? L.emailResend : L.emailSend;
    mailGo.disabled = same && verified;
  };
  net.loadServer().then((r) => {
    if (!r) return;
    intro.value = r.profile?.intro ?? ''; contact.value = r.profile?.contact ?? '';
    ptitle.value = r.profile?.title ?? ''; plink.value = r.profile?.link ?? ''; pTheme = r.profile?.theme || 'gold'; pFrame = r.profile?.frame || 'plain'; drawPicks();
    myIntro = r.profile?.intro ?? '';
    savedMail = (r.email ?? '').toLowerCase(); verified = !!r.email_verified;
    mailIn.value = r.email ?? '';
    if (r.name && !nameIn.value) nameIn.value = r.name;
    drawMail();
  });
  drawMail();
  mailIn.oninput = () => { mailErr.textContent = ''; drawMail(); };
  nameIn.oninput = () => { nameErr.textContent = ''; nameIn.classList.remove('bad'); };
  const busyBtn = async <T,>(b: HTMLButtonElement, f: () => Promise<T>) => { b.disabled = true; try { return await f(); } finally { b.disabled = false; } };
  nameGo.onclick = async () => {
    const v = nameIn.value.trim();
    if (!/^[0-9A-Za-z_\uAC00-\uD7A3\u0E01-\u0E5B]{2,12}$/.test(v)) { nameErr.textContent = L.nameErr.bad; nameIn.classList.add('bad'); return; }
    if (isNpcName(v)) { nameErr.textContent = L.nameErr.reserved; nameIn.classList.add('bad'); return; } // 123차: 게임 속 인물의 이름
    const r = await busyBtn(nameGo, () => net.setName(v));
    if (r.name) {
      toast(L.nameDone.replace('{name}', r.name), 'good');
      net.nudge();
      syncMyTag(true); // 123차: 머리 위 이름표도 새 이름으로
      renderAccountSettings(box);
    } else { nameErr.textContent = (L.nameErr[r.error ?? 'net'] ?? L.nameErr.net).replace('{n}', String(r.days ?? 7)); nameIn.classList.add('bad'); }
  };
  mailGo.onclick = async () => {
    const v = mailIn.value.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { mailErr.textContent = L.emailErr.bad; return; }
    const r = await busyBtn(mailGo, () => net.sendVerify(v, lang()));
    if (r.ok) { savedMail = (r.email ?? v).toLowerCase(); verified = false; drawMail(); mailErr.textContent = ''; toast(L.emailSent.replace('{email}', r.email ?? v), 'good'); }
    else mailErr.textContent = L.emailErr[r.error ?? 'net'] ?? L.emailErr.net;
    drawMail();
  };
  const pwGo = q<HTMLButtonElement>('.pw-go'), pwErr = q<HTMLElement>('.f-pw .f-err');
  pwGo.onclick = async () => {
    const o = q<HTMLInputElement>('.pw-old').value, n = q<HTMLInputElement>('.pw-new').value;
    if (n.length < 6 || n.length > 72) { pwErr.textContent = L.pwErr.bad_pw; return; }
    const r = await busyBtn(pwGo, () => net.setPassword(o, n));
    if (r.ok) { pwErr.textContent = ''; q<HTMLInputElement>('.pw-old').value = ''; q<HTMLInputElement>('.pw-new').value = ''; (q<HTMLDetailsElement>('.f-pw')).open = false; toast(L.pwDone, 'good'); }
    else pwErr.textContent = L.pwErr[r.error ?? 'net'] ?? L.pwErr.net;
  };
  const sv = q<HTMLButtonElement>('.save');
  sv.onclick = async () => {
    const link = plink.value.trim();
    if (link && !/^https?:\/\/\S+$/i.test(link)) { toast(L.profLinkBad); return; }
    const ok = await busyBtn(sv, () => net.setProfile({ intro: intro.value, contact: contact.value, title: ptitle.value, link, theme: pTheme, frame: pFrame }, savedMail));
    if (ok) profCache.delete(net.account()?.username ?? ''); // 130차: 고친 내 프로필은 바로 다시 받아 온다
    if (ok) myIntro = intro.value;
    toast(ok ? L.saved : L.errNet);
  };
}

const escHtml = (v: string) => v.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
/** 지금 있는 곳의 이름 (상단 왼쪽) */
/** 44차: 지옥에서 지금 선 곳의 이름 (마을 · 층계 대기소 · 광산 작업장 · 깊은 들판 · 층주의 터) — 들판이면 층 이름 그대로 */
let hellAreaLabel: string | null = null;
function hellAreaText(key: string, floor: number): { name: string; sub: string } | null {
  const L = t();
  const [kind, v] = key.split(':');
  const vn = (L.villageNames as Record<number, string[]>)[floor] ?? [];
  if (kind === 'v' && floor >= 10) return { name: L.stairRoom.replace('{f}', String(floor)), sub: Number(v) === 0 ? L.stairRoomUp : L.stairRoomDown }; // 60차 3단계: 10~13층은 마을 대신 층계 대기소
  if (kind === 'v') { const n = Number(v); return { name: (n === 0 ? L.villageMain : L.villageSecond).replace('{f}', String(floor)), sub: vn[n] ?? '' }; }
  if (kind === 's') return v === 'mine' ? { name: L.mineYard, sub: L.mineYardSub } : { name: L.stairRoom.replace('{f}', String(floor)), sub: v === 'stairUp' ? L.stairRoomUp : L.stairRoomDown };
  const r = Number(v);
  if (r === 1) return { name: L.deepField, sub: '' }; // 139차: '사나운 악마만 나온다 · 노전과 영격은 두 배쯤' 삭제 (직접 겪어 알 것)
  if (r === 2) return { name: L.lairField.replace('{boss}', MONSTERS[floorDef(floor).boss].name[lang()]), sub: '' }; // 139차: 층주 들판 부제(길을 지킨다 · 쓰러뜨려야 지나간다) 지움
  if (r === 3) return { name: L.mineField, sub: L.mineFieldSub };
  return null;
}
function placeName() {
  const L = t();
  const r = realm();
  if (scene === 'shop') return r === 'hell' ? L.hellShop : r === 'heaven' ? L.ywShopName : L.shopLabel;
  if (world?.zone.interior) return world.zone.interior.name;
  if (r === 'hell') {
    if (world?.zone.hell?.nave) return `${L.floorTag.replace('{n}', '13')} ${L.hymnHallName}`; // 145차 대회당 안쪽
    const f = hellState().floor, fn = floorDef(f).name[lang()];
    // 93차: 마을 · 대기소 · 들판 이름 뒤에 어느 층인지도 — '7층 마을 · 사슬의 감옥해' (층 번호가 없는 이름이면 앞에 붙인다)
    if (hellAreaLabel) return `${/\d/.test(hellAreaLabel) ? hellAreaLabel : L.floorTag.replace('{n}', String(f)) + ' ' + hellAreaLabel} · ${fn}`;
    return L.hellPlace.replace('{n}', String(f)).replace('{name}', fn);
  }
  const z = L.zones[world?.zone.id ?? ''] ?? '';
  return r === 'ghost' ? L.ghostPlace.replace('{zone}', z) : r === 'heaven' ? L.heavenPlace.replace('{zone}', z) : z;
}

let hudNarrow = false;
/** 61차: PK(모두 공격) 단추 — 영격 곁. 켜면 누르는 누구든 공격한다 (예전 '모두 공격' 태세) */
let pkOn = false;
const BAG_SVG = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M8 8V6.5a4 4 0 0 1 8 0V8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M4.5 8.5h15l-1.2 11.2a1.5 1.5 0 0 1-1.5 1.3H7.2a1.5 1.5 0 0 1-1.5-1.3z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 12.5h6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
const PK_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 3.2c-4.3 0-7.4 3-7.4 6.9 0 2.4 1.2 4.2 2.9 5.2v2.6c0 .8.6 1.3 1.3 1.3h.9v-1.7h1.4v1.7h1.8v-1.7h1.4v1.7h.9c.8 0 1.3-.6 1.3-1.3v-2.6c1.8-1 2.9-2.8 2.9-5.2 0-3.9-3.1-6.9-7.4-6.9z" fill="currentColor"/><circle cx="9.2" cy="10.6" r="1.9" fill="#1a0c0a"/><circle cx="14.8" cy="10.6" r="1.9" fill="#1a0c0a"/><path d="M12 12.6l-1 2h2z" fill="#1a0c0a"/></svg>';
// 78차 장비 활용 단추: 손바닥 위의 작은 별 (끼고 있는 장비의 쓰는 기능)
const FN_SVG = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4.5 14.5c2.2-.4 3.9.3 5.2 1.6h3.9c.9 0 1.5.6 1.5 1.3s-.6 1.3-1.5 1.3H10m5-1.1 3.6-2.3c.8-.5 1.7-.3 2.1.4.4.6.2 1.4-.4 1.9l-5.2 4c-.8.6-1.8.9-2.8.9H4.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M13 2.8l1.1 2.6 2.7.3-2 1.9.6 2.7-2.4-1.4-2.4 1.4.6-2.7-2-1.9 2.7-.3z" fill="currentColor"/></svg>';
// 영혼 설정 단추: 빛살 두른 고리
const SET_SVG = '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><circle cx="10" cy="10" r="3.1" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10 1.8v2.6M10 15.6v2.6M1.8 10h2.6M15.6 10h2.6M4.2 4.2l1.9 1.9M13.9 13.9l1.9 1.9M4.2 15.8l1.9-1.9M13.9 6.1l1.9-1.9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
/** 33차: 은행 단추 그림 (기둥 넷 · 박공 지붕) */
document.addEventListener('pointerdown', unlockAudio, true);
// 길게 누르기 = 이동이라, 게임 화면에서는 길게 눌러도 메뉴가 뜨지 않게
document.getElementById('game')?.addEventListener('contextmenu', (e) => e.preventDefault());
addEventListener('resize', () => { if (!hud.hidden && matchMedia('(max-width: 640px)').matches !== hudNarrow) renderHud(); });

/** 누른 건물·가까이 온 가게 이름: 위쪽 지역 이름 자리에 잠깐 바꿔 보여 준다 (팝업 없음) */
let placeTimer = 0;
/** 95차: 곳 설명(층의 죄 · '사나운 악마만 나온다…' 같은 것)은 체력 막대 밑이 아니라 화면 아래에 잠깐 — 체력 막대 밑은 좁아 잘렸다 */
let capTimer = 0;
function placeCaption(text: string, line2?: string) {
  text = text.trim();
  if (!text) return;
  const two = (line2 ?? '').trim();
  let area = document.querySelector('.toasts');
  if (!area) { area = document.createElement('div'); area.className = 'toasts'; document.body.appendChild(area); }
  let el = area.querySelector('.place-cap') as HTMLElement | null;
  if (el?.dataset.cap === text + two && !el.classList.contains('out')) return;
  el?.remove();
  el = document.createElement('div');
  el.className = 'toast place-cap';
  el.dataset.cap = text + two;
  el.textContent = text;
  if (two) { const p2 = document.createElement('div'); p2.className = 'pc2'; p2.textContent = two; el.append(p2); } // 150차: 형벌 한 줄 (죄 아래 · 조금 옅게)
  area.prepend(el);
  clearTimeout(capTimer);
  const stay = Math.min(two ? 8200 : 6000, 2800 + Math.max(0, [...text].length + [...two].length - 20) * 60);
  const me = el;
  capTimer = window.setTimeout(() => { me.classList.add('out'); setTimeout(() => me.remove(), 600); }, stay);
}
function showPlace(name: string, sub: string, sub2?: string) {
  const el = hud.querySelector('.hud-left .where') as HTMLElement | null;
  if (!el) return;
  el.innerHTML = '<b></b>';
  (el.querySelector('b') as HTMLElement).textContent = name;
  if (sub) placeCaption(sub, sub2);
  el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash', 'is-place');
  clearTimeout(placeTimer);
  placeTimer = window.setTimeout(() => {
    el.classList.remove('flash', 'is-place');
    el.innerHTML = '';
    const b = document.createElement('b');
    b.textContent = el.dataset.zone ?? '';
    el.append(b);
  }, 2600);
}

/** 21차 넘치는 체력 + 118차 비즈니스석 덤 체력: 막대 오른쪽 금빛 +숫자 · 덤이 있으면 막대 테두리가 금빛 */
let overNow = 0;
function paintOver() {
  const b = bizBuff(), jy = realm() === 'heaven' ? state.heaven?.joy ?? 0 : 0, n = overNow + b + jy; // 139차: 천국 음식의 임시 체력도 금빛 숫자에
  const el = hud.querySelector('.hp-over') as HTMLElement | null;
  if (el) { el.textContent = n >= 1 ? `+${Math.ceil(n).toLocaleString('en-US')}` : ''; el.hidden = n < 1; el.title = b >= 1 ? t().bizBuffTip.replace('{n}', Math.ceil(b).toLocaleString('en-US')).replace('{m}', String(Math.max(1, Math.ceil(((state.flyBuff?.until ?? 0) - Date.now()) / 60000)))) : ''; }
  hud.querySelector('.hpbar')?.classList.toggle('buffed', b >= 1);
}
function updateHpBar(hp: number, max: number) {
  const bar = hud.querySelector('.hpbar > i') as HTMLElement | null;
  if (!bar) return;
  const r = Math.max(0, Math.min(1, hp / max));
  // 90차: 정보 줄을 다시 그리면 새 막대가 100%에서 실제 값으로 줄어드는 움직임이 보였다 (망토를 낄 때 등 '피가 다 찼다가 줄어드는' 것) — 처음 한 번은 움직임 없이
  if (!bar.dataset.on) { bar.style.transition = 'none'; bar.style.width = `${r * 100}%`; void bar.offsetWidth; bar.style.transition = ''; bar.dataset.on = '1'; }
  else bar.style.width = `${r * 100}%`;
  bar.parentElement!.classList.toggle('danger', isDanger(hp, max));
  paintLock(); // 116차
  const num = hud.querySelector('.hp-num') as HTMLElement | null; // 61차: 체력 숫자 (막대 안)
  // 123차: 영격 창에서 생명력에 포인트를 골라 두면(확정 전) 막대가 미리 보인다 — 확정하면 체력은 같은 비율로 늘어난 최대치를 따라간다
  const dv = document.querySelector('.soul-panel') ? Math.max(0, soulDraft.vit ?? 0) : 0;
  const pmax = dv > 0 ? maxHpFor(stats().vit + dv, soulRank(), bornHp()) : max;
  const gain = Math.round(pmax) - Math.round(max);
  bar.parentElement!.classList.toggle('preview', gain > 0);
  if (num) {
    const fmt = (n: number) => Math.max(0, Math.round(n)).toLocaleString('en-US');
    if (gain > 0) { const php = Math.ceil(hp) <= 0 ? 0 : (hp / max) * pmax; num.innerHTML = `${fmt(Math.ceil(php))} / ${fmt(pmax)}<span class="hp-plus">+${fmt(gain)}</span>`; }
    else num.textContent = `${Math.max(0, Math.ceil(hp)).toLocaleString('en-US')} / ${Math.round(max).toLocaleString('en-US')}`;
  }
}
/** 123차: 생명력 미리 보기를 막대에 (영격 창을 그릴 때 · 닫을 때) */
function hpPreviewRefresh() { const p = world?.hpPair(); if (p && p[1] > 0) updateHpBar(p[0], p[1]); else updateHpBar(state.hp ?? maxHp(), maxHp()); }

let campShown = false;
function updateHud() {
  hud.querySelector('.to-soul')?.classList.toggle('has-pts', freePoints() > 0); // 82차: 찍지 않은 포인트가 남아 있으면 영격 메달에 점
  { const cp = !!world?.camping; if (cp !== campShown) { campShown = cp; hud.querySelector('.to-fn')?.classList.toggle('on', cp); renderFnQuick(); if (document.querySelector('.fn-panel')) renderFnMenu(); } } // 78차: 덮고 쉬다 일어나면 단추도
  // 좁은 화면에서는 '방콕'·'지갑' 글자를 빼고 숫자만 (CSS가 .lbl을 숨김)
  const el = hud.querySelector('.hud-time') as HTMLElement | null;
  const border = realm() === 'border'; // 24차: 경계에는 시계도 돈도 없다
  const zNow = world?.zone.interior ? street?.zone : world?.zone;
  const seoul = (!inHell() && scene === 'world' && zNow?.city === 'seoul') || (scene === 'shop' && state.region === 'seoul' && realm() === 'real');
  setCurrency(realm() === 'heaven' ? (lang() === 'ko' ? 'won' : lang() === 'en' ? 'usd' : 'baht') : realm() === 'real' && state.region === 'seoul' ? 'won' : realm() === 'real' && state.region === 'hk' ? 'hkd' : realm() === 'real' && state.region === 'paris' ? 'eur' : 'baht'); // 113차 홍콩은 HK$ // 43차: 천국 돈은 쓰는 사람의 언어를 따른다
  const hkNow = !seoul && ((!inHell() && scene === 'world' && zNow?.city === 'hk') || (scene === 'shop' && state.region === 'hk' && realm() === 'real')); // 113차 홍콩 시각
  if (el) { // 154차: 체력 막대 밑에 아주 작게 — '7일 14:00 / 26°C' (게임 시각 · 도시마다 시차 없음 · 12일은 예배일 빛)
    el.hidden = border || !state.look;
    const gt = el.querySelector('.gt') as HTMLElement, c = gameClock(), cal = calendar(), txt = `${calShort(cal, lang())} ${c.label}`; // 158차 윤회력 (달 · 날) — 예배일은 따로 12일마다 금빛
    if (gt.textContent !== txt) { gt.textContent = txt; gt.classList.toggle('wday', c.day === WORSHIP_DAY); el.title = X158[lang()].calTip.replace('{y}', String(cal.y)).replace('{mo}', String(cal.mo)).replace('{d}', String(cal.d)).replace('{t}', c.label); }
  }
  const w = hud.querySelector('.wallet');
  if (w) (w as HTMLElement).hidden = border;
  { // 61차 후속: 노전은 바탕 없이 동전과 숫자만 · 61차 후속(3): 그 노전을 소지품 단추 바로 왼쪽으로
    const money = hud.querySelector('.hud-money') as HTMLElement | null, menu = hud.querySelector('.hud-menu'), bagBtn = hud.querySelector('.to-bag');
    const bare = inHell() && !border;
    money?.classList.toggle('bare', bare);
    if (money && menu && bagBtn) {
      if (bare && money.parentElement !== menu) bagBtn.before(money);
      else if (!bare && money.parentElement === menu) menu.before(money);
    }
  }
  if (w && !border) w.innerHTML = inHell()
    ? `<i class="obol-ic" title="${t().notesLabel}"></i>${Math.floor(hellState().notes).toLocaleString('en-US')}${(state.debt ?? 0) > 0 ? ` <span class="debt">${t().debtHud.replace('{n}', String(Math.ceil(state.debt ?? 0)))}</span>` : ''}`
    : `<span class="lbl">${t().wallet}</span> ${moneyText(Math.floor(state.wallet ?? 0))}`;
  // 33차: 들고 다니는 돈이 많으면 은행 단추가 깜빡인다 (죽으면 길에 흩어진다)
  hud.querySelector('.to-bank')?.classList.toggle('urge', (state.wallet ?? 0) >= 1000);
  updateHpBar(state.hp ?? maxHp(), maxHp());
  paintOver(); // 118차: 정보 줄을 다시 그려도 덤 체력 표시가 남게
}

// 69차 파티 · 거래: 같은 구역 사람끼리 주고받는 데 필요한 것들
initSocial({
  me: () => net.myId(),
  myName: () => net.account()?.name || net.account()?.username || t().guestName,
  present: (id) => !!world?.hasRemote(id),
  nameOf: (id) => world?.remoteName(id) ?? '',
  cur: () => inHell()
    ? { label: t().notesLabel, get: () => hellState().notes, add: (n) => { hellState().notes = Math.max(0, hellState().notes + n); updateHud(); }, fmt: (n) => priceText(n, true), unit: 1, int: true }
    : { label: t().wallet, get: () => state.wallet ?? 0, add: (n) => { state.wallet = Math.max(0, (state.wallet ?? 0) + n); updateHud(); }, fmt: (n) => moneyText(n), unit: wonRate(), int: false }, // 170차: 거래 입력칸은 보이는 단위로
  bag: () => { const eq = new Set(Object.values(state.equip ?? {})); return Object.entries(state.bag ?? {}).filter(([k, n]) => n > 0 && !(eq.has(k) && n <= 1) && !itemByKey(k)?.one).map(([k, n]) => ({ key: k, n: eq.has(k) ? n - 1 : n, name: itemByKey(k)?.name[lang()] ?? k })).filter((x) => x.n > 0 && !!itemByKey(x.key)); },
  verify: async (peer, sig, give) => { save(state); await net.pushSave(state, true); return net.tradeCheck(peer, sig, give); }, // 78차 서버 검증
  give: (key, n) => { const it = itemByKey(key); if (!it) return; for (let k = 0; k < n; k++) addToBag(it); if (document.querySelector('.bag-panel')) renderBag(); renderQuick(); },
  take: (key, n) => { const b = state.bag ?? {}; if ((b[key] ?? 0) < n) return false; b[key] -= n; if (b[key] <= 0) delete b[key]; if (document.querySelector('.bag-panel')) renderBag(); renderQuick(); return true; },
  has: (key, n) => { const eq = new Set(Object.values(state.equip ?? {})); return ((state.bag ?? {})[key] ?? 0) - (eq.has(key) ? 1 : 0) >= n; },
  itemName: (key) => itemByKey(key)?.name[lang()] ?? '',
  icon: (key) => { const it = itemByKey(key); try { return it ? iconFor(it) : null; } catch { return null; } }, // 170차 거래 창
  lang: () => lang(),
  toast: (s, tone) => toast(s, tone ?? ''),
  feed: (s, tone) => feed(s, 'party', tone ?? ''),
  L: () => t(),
  save: () => save(state),
});
boot();

// 161차: 설정 창 · 영격 창이 열려 있을 때 게임 화면(빈 곳)을 누르면 닫는다 — 그 한 번은 걷기로 넘기지 않는다.
//   소지품 · 장비 활용 창은 그대로 (보면서 걷는 창). 대화 · 수량 · 확인 창이 위에 떠 있으면 건드리지 않는다
addEventListener('pointerdown', (e) => {
  const p = document.querySelector('.soul-panel');
  if (!p || e.target !== app.canvas) return;
  if (dlg.isOpen || document.querySelector('.qty-overlay, .qty-panel, .confirm-box, .city-panel')) return;
  e.stopPropagation(); e.preventDefault();
  if (p.classList.contains('set-panel')) toggleSettings(); else toggleSoul();
}, { capture: true });
// ───────────────────────── 영혼 창 (영격을 누르면): 스탯 · 프로필 ─────────────────────────
function toggleSoul() {
  const old = document.querySelector('.soul-panel');
  soulDraft = {}; // 82차: 확정하지 않고 닫았다 열면 고른 것은 사라진다 (포인트는 그대로 남는다)
  queueMicrotask(hpPreviewRefresh); // 123차: 미리 보기를 거둔다 (창이 닫힌 뒤)
  if (old) { old.remove(); return; }
  closeMenus();
  document.querySelector('.bag-panel')?.remove();
  renderSoul();
}
/** 82차: 스탯은 고르고(+ · −) 확정을 눌러야 오른다 — 고르는 중인 몫 */
let soulDraft: Partial<Record<StatKey, number>> = {};
const draftSum = () => STAT_KEYS.reduce((a, k) => a + (soulDraft[k] ?? 0), 0);
/** 아직 찍지 않은 포인트 (영격에서 저절로 셈 — 레벨업하고 안 찍어도 그대로 남는다) */
function freePoints() {
  const soul = state.soul;
  return soul ? Math.max(0, (soul.rank - 1) * POINTS_PER_RANK - spentPoints()) : 0;
}
function spentPoints() {
  const s = stats();
  return STAT_KEYS.reduce((a, k) => a + s[k], 0) - STAT_KEYS.length;
}
function renderSoul() {
  document.querySelector('.soul-panel')?.remove();
  const L = t();
  const soul = state.soul!;
  const s0 = stats();
  const free = freePoints();
  for (const k of STAT_KEYS) soulDraft[k] = Math.max(0, Math.min(soulDraft[k] ?? 0, STAT_MAX - s0[k])); // 영격이 바뀌거나 다른 곳에서 올랐어도 넘치지 않게
  while (draftSum() > free) { const k = STAT_KEYS.filter((q) => (soulDraft[q] ?? 0) > 0).pop(); if (!k) break; soulDraft[k]! -= 1; }
  const picked = draftSum(), left = free - picked;
  const s = { ...s0 }; for (const k of STAT_KEYS) s[k] += soulDraft[k] ?? 0; // 아래 공격력 · 방어력 · 치명타도 고른 대로 미리 보인다
  const el = document.createElement('div');
  el.className = 'soul-panel shop-menu';
  const need = soulExpToNext(soul.rank);
  el.innerHTML = `<div class="menu-head"><b></b><button class="menu-close">✕</button></div><div class="soul-ail"></div>
    <div class="soul-exp"><span></span><i class="xpbar"><i style="width:${Math.min(100, (soul.exp / need) * 100)}%"></i></i></div>
    <div class="soul-points"></div><div class="soul-stats"></div><div class="soul-commit" hidden><button class="sc-undo"></button><button class="sc-ok"></button></div><div class="soul-karma"></div>`;
  el.querySelector('.menu-head b')!.textContent = `${L.soulTitle} · ${L.rank} ${soul.rank}`;
  { // 158차 생애 단계 · 나이: 제목 줄 오른쪽 (닫기 단추 앞) — 살아 있는 몸이면 '장년 · 43세', 죽은 뒤면 '향년 43세'
    // 159차: 나이는 현실의 살아 있는 몸에만 — 천국 · 지옥 · 경계에서는 붙이지 않는다 (영혼에는 나이가 없다 · 158차의 '향년'도 걷었다)
    const X8 = X158[lang()], a = ageNow(), live = realm() === 'real' && !!state.look;
    if (live && a !== null) { const tag = document.createElement('span'); tag.className = `life-tag st-${stageOf(a)}`; tag.textContent = X8.ageTag.replace('{s}', X8.stage[stageOf(a)]).replace('{n}', String(a)); tag.title = X8.ageTip; el.querySelector('.menu-close')!.before(tag); }
  }
  { // 140차 상태 이상: 이름(왼쪽 · 빛깔) · 무엇이 어떻게 되었고 어떻게 풀리는지(오른쪽)
    const box = el.querySelector('.soul-ail') as HTMLElement, ails = ailments().filter((a) => a.kind === 't' || a.kind === 'c' || a.kind === 's' || a.kind === 'i'); // 154차: 굶주림 · 목마름 · 피로는 아래 몸의 눈금 줄로
    const body = needRowsHtml();
    box.hidden = !ails.length && !body;
    if (body) box.insertAdjacentHTML('beforeend', body);
    for (const a of ails) { const row = document.createElement('div'); row.className = `ail-row ail-${a.kind}`; row.innerHTML = '<b></b><em></em>'; row.querySelector('b')!.textContent = a.name; row.querySelector('em')!.textContent = a.desc; box.appendChild(row); }
  }
  el.querySelector('.soul-exp span')!.textContent = L.soulExp;
  el.querySelector('.soul-points')!.textContent = free ? L.points.replace('{n}', String(left)) : '';
  (el.querySelector('.menu-close') as HTMLButtonElement).onclick = () => { soulDraft = {}; el.remove(); hpPreviewRefresh(); };
  const list = el.querySelector('.soul-stats')!;
  const bump = (k: StatKey, d: number) => { soulDraft[k] = Math.max(0, (soulDraft[k] ?? 0) + d); renderSoul(); };
  for (const k of STAT_KEYS) {
    const row = document.createElement('div');
    const add = soulDraft[k] ?? 0;
    row.className = `stat-row${add ? ' drafted' : ''}`;
    row.innerHTML = `<b></b><em></em><span class="st-adj"></span>`;
    row.querySelector('b')!.textContent = L.statNames[k];
    row.querySelector('em')!.innerHTML = add ? `${s0[k]}<i>+${add}</i>` : String(s0[k]);
    if (free > 0) { // 찍을 포인트가 있을 때만 − · + (없으면 칸을 비운다)
      const adj = row.querySelector('.st-adj')!;
      const minus = document.createElement('button'); minus.textContent = '−'; minus.className = 'st-minus'; minus.disabled = add <= 0; minus.onclick = () => bump(k, -1);
      const plus = document.createElement('button'); plus.textContent = '+'; plus.disabled = left <= 0 || s[k] >= STAT_MAX; plus.onclick = () => bump(k, 1);
      adj.append(minus, plus);
    }
    list.appendChild(row);
  }
  const cm = el.querySelector('.soul-commit') as HTMLElement;
  cm.hidden = picked <= 0;
  (cm.querySelector('.sc-undo') as HTMLButtonElement).textContent = L.statUndo;
  (cm.querySelector('.sc-ok') as HTMLButtonElement).textContent = L.statConfirm.replace('{n}', String(picked));
  (cm.querySelector('.sc-undo') as HTMLButtonElement).onclick = () => { soulDraft = {}; renderSoul(); };
  (cm.querySelector('.sc-ok') as HTMLButtonElement).onclick = () => commitStats();
  // 방어: 방어구 방어력 합과 회피 등급(맞히려면 넘어야 하는 수)
  const g = gear();
  const kd = el.querySelector('.soul-karma')!;
  const ac = document.createElement('div');
  ac.className = 'stat-row soft';
  ac.innerHTML = '<b></b><em></em>';
  ac.querySelector('b')!.textContent = L.defenseRow;
  ac.querySelector('em')!.textContent = String(g.def + agiDodge(s.agi) * 3); // 79차: 수치만 (장비 방어력 + 민첩이 올린 회피를 방어력으로 셈 · 회피 등급 1 = 방어력 3) // 78차: 민첩이 올린 회피도 방어력으로 셈 (회피 등급 1 = 방어력 3)
  // 78차: 공격력(힘 · 민첩 포함)을 방어 위에, 치명타율을 아래에
  const atRows: HTMLElement[] = [];
  { const wpn = state.equip?.weapon ? itemByKey(state.equip.weapon) : null, two = !g.ranged && !!wpn?.two, sd = statDamage(s, g.ranged), wd = 6 + g.atk * 3;
    const at = document.createElement('div'); at.className = 'stat-row soft'; at.innerHTML = '<b></b><em></em>';
    at.querySelector('b')!.textContent = L.attackRow;
    at.querySelector('em')!.textContent = String(Math.round(((wd - 6) + sd) * (two ? 1.35 : 1) * enhDmgMul(g.wenh ?? 0) / 3)); // 101차: 강화 배수 포함 (악마 기준) · 79차: 무기 공격력과 같은 단위로 수치만 (한 대 피해 ≈ 6 + 공격력 × 3)
    // 114차 초당 피해: 공격력은 한 번 휘두를 때의 값 — 양손 무기는 1.6배 느리게 휘두르니 초당으로도 함께 (치명타 기댓값 포함 · 악마 기준, 싸울 때 뜨는 피해 숫자와 같은 단위)
    const per = (6 + g.atk * 3 + sd) * (two ? 1.35 : 1) * enhDmgMul(g.wenh ?? 0) * (1 + ((critChance(s.fai, s.agi) + (g.crit ?? 0)) / 100) * (CRIT_MULTIPLIER - 1));
    const gap = ATK_INTERVAL * (two ? 1.6 : 1) * (g.ranged ? g.rate ?? 1 : 1) * (g.haste ?? 1);
    const dp = document.createElement('div'); dp.className = 'stat-row soft'; dp.innerHTML = '<b></b><em></em>';
    dp.querySelector('b')!.textContent = L.dpsRow;
    dp.querySelector('em')!.textContent = String(Math.round(per / gap));
    dp.title = L.dpsTip;
    atRows.push(at, dp); }
  const cr = document.createElement('div'); cr.className = 'stat-row soft'; cr.innerHTML = '<b></b><em></em>';
  cr.querySelector('b')!.textContent = L.critRow;
  cr.querySelector('em')!.textContent = `${Math.round((critChance(s.fai, s.agi) + (g.crit ?? 0)) * 10) / 10}%`; // 79차: 수치만 · 146차 장신구의 치명타 포함
  if (state.nation && nationById(state.nation)) { // 98차: 이번 생의 국적 (현실에선 지금 도시에서 내국인인지 외국인인지도)
    const nr = document.createElement('div'); nr.className = 'stat-row soft nat-row'; nr.innerHTML = '<b></b><em></em>';
    nr.querySelector('b')!.textContent = L.nation;
    const nm = nationName(state.nation, lang()), here = realm() === 'real' ? (isForeignIn(state.nation, state.region) ? L.natForeign : L.natLocal) : '';
    nr.querySelector('em')!.textContent = here ? `${nm} · ${here}` : nm;
    nr.title = realm() === 'real' && state.region ? `${natNote(state.nation, state.region, 'casual')} ${L.natTip}` : L.natTip;
    kd.appendChild(nr);
  }
  { // 124차 근무지: 현실은 일하는 곳(그만두면 무직 · 125차 도시 이름을 앞에) · 지옥은 지옥 · 천국 · 그 밖은 무직
    const X = X124[lang()], rl = realm();
    const wk = document.createElement('div'); wk.className = 'stat-row soft work-row'; wk.innerHTML = '<b></b><em></em>';
    wk.querySelector('b')!.textContent = X.workRow;
    const jb = state.job, cn = jb ? t().cityShort[jb.city] ?? '' : ''; // 125차: 어느 도시인지 앞에 (이름에 이미 도시가 들어 있으면 — 홍콩국제공항 — 한 번만)
    wk.querySelector('em')!.textContent = rl === 'hell' ? X.hellWork : rl === 'real' && jb ? (cn && !jb.name.includes(cn) ? `${cn} · ${jb.name}` : jb.name) : X.jobless;
    kd.appendChild(wk);
  }
  { const d = traitDef(trait()); if (d) { // 122차 환생 특성 — 이름(빛깔은 이로움 · 해로움 · 양날)과 하는 일 한 줄
    const tr = document.createElement('div'); tr.className = `stat-row soft trait-row tone-${d.tone}`; tr.innerHTML = '<b></b><em></em><small></small>';
    const TT = TRAIT_TX[lang()];
    tr.querySelector('b')!.textContent = TT.row; tr.querySelector('em')!.textContent = d.name[lang()]; tr.querySelector('small')!.textContent = d.desc[lang()];
    tr.title = TT.tip; kd.appendChild(tr);
  } }
  { const bh = document.createElement('div'); bh.className = 'stat-row soft born-hp'; bh.innerHTML = '<b></b><em></em>'; bh.querySelector('b')!.textContent = L.bornHpRow; bh.querySelector('em')!.textContent = String(bornHp()); bh.title = L.bornHpTip; kd.appendChild(bh); } // 62차: 타고난 체력
  kd.append(...atRows); kd.appendChild(ac); kd.appendChild(cr); // 타고난 체력 · 공격 · 방어 · 치명타
  // 선행·악행: 이번 생(심판은 이것으로) · 모든 생에 걸친 영혼의 기록
  // 29차: 이번 생은 선악 저울 그래프 — 이번 생 전체의 누적량만 센다 (선행 1000 · 악행 1001이면 바늘이 악 쪽으로 살짝 → 지옥)
  const life = state.deeds ?? { good: 0, evil: 0 }, all = state.deedsAll ?? life;
  {
    const tot = life.good + life.evil;
    const ev = tot > 0 ? (life.evil / tot) * 100 : 50;
    const box = document.createElement('div');
    box.className = 'karma-life';
    box.innerHTML = '<b></b><div class="kbar"><span class="kb-g"></span><div class="kb"><i class="kb-good"></i><i class="kb-evil"></i><i class="kb-mid"></i><i class="kb-mark"></i></div><span class="kb-e"></span></div>';
    box.querySelector('b')!.textContent = L.karmaLife;
    // 114차: 숫자는 아래 '모든 윤회' 줄에 한 번만 — 저울 양 끝은 어느 쪽이 선인지 악인지만
    box.querySelector('.kb-g')!.textContent = L.karmaGood.replace('{n}', '').trim();
    box.querySelector('.kb-e')!.textContent = L.karmaEvil.replace('{n}', '').trim();
    (box.querySelector('.kb-good') as HTMLElement).style.width = `${tot > 0 ? 100 - ev : 0}%`;
    (box.querySelector('.kb-evil') as HTMLElement).style.width = `${tot > 0 ? ev : 0}%`;
    (box.querySelector('.kb-mark') as HTMLElement).style.left = `${ev}%`;
    box.classList.toggle('lean-evil', tot > 0 && life.evil > life.good);
    box.classList.toggle('lean-good', tot > 0 && life.good > life.evil);
    kd.appendChild(box);
  }
  // 114차: 모든 윤회에 걸친 누적 — 이번 생에 더한 만큼을 괄호로 (악행 76.2(+10)). 첫 생이면 둘이 같으니 괄호 없이
  {
    const fmt = (a: number, l: number) => (l > 0 && Math.abs(a - l) > 0.05 ? `${fmtKarma(a)}(+${fmtKarma(l)})` : fmtKarma(a));
    const row = document.createElement('div');
    row.className = 'stat-row soft karma-all';
    row.innerHTML = '<b></b><em></em>';
    row.querySelector('b')!.textContent = L.karmaAll;
    row.querySelector('em')!.innerHTML = `<span class="kg"></span> · <span class="ke"></span>`;
    row.querySelector('.kg')!.textContent = L.karmaGood.replace('{n}', fmt(all.good, life.good));
    row.querySelector('.ke')!.textContent = L.karmaEvil.replace('{n}', fmt(all.evil, life.evil));
    row.title = L.karmaAllTip;
    kd.appendChild(row);
  }
  if ((state.absolve ?? 0) > 0) {
    const row = document.createElement('div');
    row.className = 'stat-row soft';
    row.innerHTML = '<b></b><em></em>';
    row.querySelector('b')!.textContent = L.absolveRow;
    row.querySelector('em')!.textContent = L.absolveVal.replace('{n}', fmtKarma(state.absolve ?? 0));
    kd.appendChild(row);
  }
  // 60차 3단계: 지옥 길드 (어디서나 가입 · 관리 · 순위 — 세우고 문장을 새기는 건 12층 레갈만)
  if (net.account()) { const gb = document.createElement('button'); gb.className = 'soul-guild'; gb.textContent = L.guildBtn; gb.onclick = () => { el.remove(); void openGuild('mine'); }; el.appendChild(gb); }
  document.body.appendChild(el);
  const hudBottom = document.getElementById('hud')?.getBoundingClientRect().bottom ?? 56;
  el.style.top = `${Math.round(hudBottom + 6)}px`;
  el.style.maxHeight = `calc(100vh - ${Math.round(hudBottom + 20)}px)`;
  hpPreviewRefresh(); // 123차: 생명력을 골라 두면 체력 막대가 미리 보인다
}
/** 82차: 고른 스탯을 한꺼번에 올린다 (확정) */
function commitStats() {
  const s = stats(), free = freePoints();
  let used = 0;
  for (const k of STAT_KEYS) { const n = Math.max(0, Math.min(soulDraft[k] ?? 0, STAT_MAX - s[k], free - used)); s[k] += n; used += n; }
  soulDraft = {};
  if (!used) { renderSoul(); return; }
  save(state);
  world?.setStats(s, soulRank(), bornHp());
  sfx.chime();
  toast(t().statDone.replace('{n}', String(used)), 'good');
  renderSoul();
  updateHud();
}
// ───────────────────────── 거리 가게 (편의점·약국·식당·카페) ─────────────────────────
function openStore(kind: 'mart' | 'pharmacy' | 'food' | 'cafe' | 'tools' | 'dept' | 'antique' | 'clothes' | 'jewel' | 'hawker', name: string, cuisine?: string) {
  closeMenus();
  document.querySelector('.store-panel')?.remove();
  const L = t();
  const el = document.createElement('div');
  el.className = 'store-panel shop-menu';
  el.innerHTML = `<div class="menu-head"><b></b><button class="menu-close">✕</button></div><p class="store-line"></p><div class="menu-list"></div>`;
  el.querySelector('.menu-head b')!.textContent = name;
  el.querySelector('.store-line')!.textContent = kind === 'hawker' ? pick(L.hkHawkerHi) : kind === 'clothes' ? L.storeClothes : kind === 'tools' ? L.storeTools : kind === 'dept' ? L.storeDept : kind === 'antique' ? L.storeAntique : kind === 'jewel' ? X172[lang()].storeJewel : L.storeLine;
  (el.querySelector('.menu-close') as HTMLButtonElement).onclick = () => el.remove();
  const list = el.querySelector('.menu-list')!;
  let mode: StoreMode = 'buy';
  const tabsOn = storeTabs(el, () => mode, (m) => { mode = m; draw(); }, kind === 'tools');
  const draw = () => {
    list.innerHTML = '';
    tabsOn();
    if (mode === 'sell') { sellList(list, false, draw); return; }
    if (mode === 'repair') { repairList(list, false, draw); return; }
    // 32차: 강남이면 한국 메뉴 (분식·국밥·중식·고깃집…) — 같은 가게는 늘 같은 메뉴
    const city = (world?.zone.city ?? street?.zone.city) ?? ''; // 113차: 도시 메뉴 (서울 한국 · 홍콩 차찬텡 · 국숫집 …)
    const hm = realm() === 'heaven' ? heavenPriceMul(name) : 1; // 35차: 천국 가게는 가게마다 값이 다르다 (어떤 곳은 터무니없다)
    const menu = menuFor(kind, cuisine, city, name).map((m) => ({ ...m, price: m.price * hm }));
    const shelf = menu.map((m) => ({ it: itemByKey(m.key), price: m.price }));
    for (const { key, price } of menu) {
      const it = itemByKey(key);
      const poor = (state.wallet ?? 0) < price;
      const row = itemRow(it, priceText(price), async () => {
        if ((state.wallet ?? 0) < price) { toast(L.noMoney); return; }
        if (it.now && vegBlocked(it)) { toast(withItem(TRAIT_TX[lang()].vegNo, it.name[lang()])); return; } // 122차 채식주의자: 그 자리에서 먹는 고기 요리는 시키지 않는다
        // 29차: 무기·방어구 같은 물건은 몇 개 살지 한 번 더 (그 자리에서 먹는 것만 바로)
        // 31차: 우주새만이 아니라 모든 가게에서 여러 개 — 그 자리에서 먹는 것만 바로
        const n = !it.now ? await askQty(it, price, Math.min((it.cat === 'weapon' || it.cat === 'armor') && !isAmmo(it) ? 9 : 99, Math.floor((state.wallet ?? 0) / price)), 'buy') : 1;
        if (n <= 0 || (state.wallet ?? 0) < price * n) return;
        state.wallet = (state.wallet ?? 0) - price * n;
        ecoLog('spend', it.now ? 'food' : 'shop', price * n);
        if (it.now) {
          ateFood(it); // 116차 · 139차: 허기를 먼저 풀고 채운다
          world?.heal(healOf(it));
          toast(L.ate.replace('{item}', it.name[lang()]));
        } else {
          for (let k = 0; k < n; k++) addToBag(it);
          toast(n > 1 ? L.boughtN.replace('{item}', it.name[lang()]).replace('{n}', String(n)) : L.bought.replace('{item}', it.name[lang()]));
        }
        save(state);
        updateHud();
        draw();
      }, poor);
      // 29차: '사기' 탭이 생겨 줄마다 '사기'는 빼고, 그 자리에서 먹는 것만 표시
      if (it.now) { const tag = document.createElement('span'); tag.className = 'act'; tag.textContent = L.eatHere; row.appendChild(tag); row.classList.add('has-act'); }
      list.appendChild(withSteal(row, it, price, shelf, () => streetSteal(it, price, shelf, el, draw)));
    }
  };
  draw();
  document.body.appendChild(el);
  const hudBottom = document.getElementById('hud')?.getBoundingClientRect().bottom ?? 56;
  el.style.top = `${Math.round(hudBottom + 6)}px`;
}

/** 170차 후속: 바트를 센트(0.01)로 내림 — 가진 돈보다 넘치지 않게 */
const cents2 = (n: number) => Math.floor(n * 100 + 1e-6) / 100;
// ───────────────────────── 은행: 통장 돈은 죽어도 남는다 ─────────────────────────
function openBank(name: string) {
  if (trait() === 'devil') { toast(TRAIT_TX[lang()].devilBank, 'evil'); return; } // 122차 인간의 탈을 쓴 악마: 은행을 쓸 수 없다
  if (realm() === 'heaven') { void heavenBank(name); return; } // 35차: 천국 은행은 꺼내 가기만 한다 (얼마든지)
  const L = t();
  const msgs = settleBank();
  const c = bankCountry(), rate = bankRates()[c];
  bankPanel({
    name, line: msgs.length ? msgs.join(' ') : X156b[lang()].bankLine, handLabel: L.wallet, bookLabel: L.bankBook, // 156차(3): 맡긴 나라의 은행에서만
    hand: () => cents2(state.wallet ?? 0), book: () => cents2(state.bank ?? 0), fmt: (n) => moneyText(n), unit: () => wonRate(), cents: true, // 170차 후속: 센트까지
    quick: [100, 1000, 10000],
    note: L.bankRateNote.replace('{r}', String(rate)).replace('{c}', c === 'kr' ? L.bankKr : L.bankTh) + (bankForeign() ? L.bankForeign : '') + bankAbroadNote(),
    move: (dir, n) => {
      if (dir === 1 && n > cents2(state.wallet ?? 0)) { toast(L.noMoney); return false; }
      if (dir === -1 && n > cents2(state.bank ?? 0)) { toast(L.bankShort); return false; }
      state.wallet = (state.wallet ?? 0) - dir * n;
      state.bank = (state.bank ?? 0) + dir * n;
      state.bankMon ??= monthKey();
      toast((dir === 1 ? L.bankDone : L.bankTook).replace('{n}', n.toLocaleString('en-US')), 'good');
      return true;
    },
    invest: true,
    tax: taxView, // 156차(4) 세금 탭
    extra: (box) => { const b = document.createElement('button'); b.className = 'b-ask b-gift'; b.textContent = L.giftDesk; b.onclick = () => openDonate('bank', name); box.appendChild(b); }, // 114차 기부 창구
  });
}

/** 156차(3): 다른 나라 은행에 맡긴 돈 한 줄 (없으면 빈칸) — 그 나라 돈으로 적는다 */
function bankAbroadNote() {
  const X = X156b[lang()];
  const rows = (Object.entries(state.banks ?? {}) as [BankCity, number][]).filter(([, n]) => n >= 1).map(([c, n]) => `${X.bankName[c]} ${cashText(n, c)}`);
  return rows.length ? ` · ${X.bankAbroad.replace('{list}', rows.join(X.bankAbroadSep))}` : '';
}
/** 156차(3): 모든 나라 은행의 예금 합 (바트) */
const bankTotal = () => (state.bank ?? 0) + Object.values(state.banks ?? {}).reduce((a, n) => a + (n ?? 0), 0);
// ───────────────────────── 50차 은행: 맡기기 · 찾기 탭 · 현실 금리 이자 · 지옥 보관료 · 한 달 투자 ─────────────────────────
const MONTH_MS = 30 * 24 * 3600 * 1000;
const monthKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
const monthsBetween = (a: string, b: string) => { const [y1, m1] = a.split('-').map(Number), [y2, m2] = b.split('-').map(Number); return (y2 - y1) * 12 + (m2 - m1); };
/** 이 영혼이 사는 나라의 금리 (방콕 = 태국 · 서울 = 한국) */
const bankCountry = (): 'th' | 'kr' => { const bc = bankCityOf(state.region, state.bankAt); return bc === 'seoul' ? 'kr' : bc === 'hk' ? (state.nation === 'kr' ? 'kr' : 'th') : 'th'; }; // 164차: 파리엔 은행이 없어 들고 온 통장의 나라로 // 113차 홍콩 은행: 국제 지점 — 모국 금리 (외국인이라 이자는 절반)
/** 98차: 이 나라 은행에서 외국인(비거주자)인가 */
function bankForeign() { return isForeignIn(state.nation, bankCityOf(state.region, state.bankAt)); }
const INVEST_MIN = 1000, INVEST_MAX_N = 3;
/** 156차(4): 그 나라 통장의 금리 (외국인 비거주자면 절반 — 98차) */
function rateOf(city: BankCity) {
  const cc: 'th' | 'kr' = city === 'seoul' ? 'kr' : city === 'hk' ? (state.nation === 'kr' ? 'kr' : 'th') : 'th';
  return bankRates()[cc] * (isForeignIn(state.nation, city) ? FOREIGN_INTEREST : 1);
}
/** 156차(4): 면제 한도 (바트로) */
const taxFreeBaht = (city: BankCity) => (city === 'seoul' ? TAX.seoul.exemptLocal / WON_RATE : city === 'hk' ? TAX.hk.exemptLocal / HKD_RATE : TAX.bkk.exemptLocal);
/** 156차(4) 한 달 치 세금: 이번 달 이자에 이자 세금 + 면제 한도를 넘는 잔고에 그 나라 세금들 → 항목 · 합계 (잔고를 넘지 않는다) */
function taxFor(city: BankCity, bal: number, gain: number): { items: [TaxKey, number][]; total: number } {
  const tx = TAX[city], items: [TaxKey, number][] = [];
  if (gain > 0 && tx.int > 0) { const v = Math.floor(gain * tx.int); if (v > 0) items.push(['int', v]); }
  const base = Math.max(0, bal - taxFreeBaht(city));
  for (const [k, r] of tx.life) { const v = Math.floor(base * r); if (v > 0) items.push([k, v]); }
  return { items, total: Math.min(Math.floor(bal), items.reduce((a, [, v]) => a + v, 0)) };
}
const addMonths = (key: string, n: number) => { const [y, m] = key.split('-').map(Number); return monthKey(new Date(y, m - 1 + n, 1)); };
/** 156차(4): 달이 바뀌었으면 모든 나라 통장에 — 한 달씩(최대 24달) 이자를 붙이고 그 나라 세금을 한 번에 뗀다 · 나라마다 문자 하나 → 이 나라 통장의 이자 (은행 창 알림) */
function bankMonthTick(): { m: number; gain: number; rate: number } {
  const now = monthKey();
  if (!state.bankMon) { state.bankMon = now; return { m: 0, gain: 0, rate: 0 }; }
  const m = Math.min(24, monthsBetween(state.bankMon, now));
  if (m <= 0) return { m: 0, gain: 0, rate: 0 };
  const start = state.bankMon;
  state.bankMon = now;
  syncBank(state);
  const here = state.bankAt ?? bankCityOf(state.region, state.bankAt);
  const accts: [BankCity, number][] = [[here, state.bank ?? 0], ...(Object.entries(state.banks ?? {}) as [BankCity, number][])];
  let gainHere = 0;
  const X = X156b[lang()];
  for (const [city, b0] of accts) {
    let bal = b0 ?? 0;
    if (!(bal >= 1)) continue;
    const r = rateOf(city), sum = new Map<TaxKey, number>();
    let paid = 0;
    for (let k = 0; k < m; k++) {
      const gain = Math.floor((bal * r) / 1200);
      bal += gain; if (city === here) gainHere += gain;
      if (gain > 0) ecoLog('earn', 'interest', gain);
      const tx = taxFor(city, bal, gain);
      if (tx.total <= 0) continue;
      bal -= tx.total; paid += tx.total; ecoLog('spend', 'tax', tx.total);
      (state.taxLog ??= []).push({ ym: addMonths(start, k + 1), city, total: tx.total, items: tx.items });
      for (const [kk, v] of tx.items) sum.set(kk, (sum.get(kk) ?? 0) + v);
    }
    if (city === here) state.bank = bal; else state.banks![city] = bal;
    if (paid > 0) { // 나라마다 문자 하나: 어느 세금이 얼마나 나갔는지
      const head = X.taxSmsHead.replace('{ym}', m > 1 ? `${addMonths(start, 1)}~${now}` : now).replace('{bank}', X.bankName[city]).replace('{total}', cashText(paid, city));
      const body = [head, ...[...sum].map(([kk, v]) => `· ${X.taxName[kk][city]} ${cashText(v, city)}`)].join('\n');
      const ph = (state.phone ??= {}); (ph.texts ??= []).push({ from: X.taxSender[city], body, at: Date.now() });
      toast(`📱 ${X.taxSender[city]} · ${head}`);
    }
  }
  if (state.taxLog && state.taxLog.length > 36) state.taxLog = state.taxLog.slice(-36);
  save(state);
  return { m, gain: gainHere, rate: rateOf(here) };
}
/** 156차(4) 은행 창 '세금' 탭: 다음 달 예상 세금 · 납부 내역 · 나라별 비교 */
function taxView(box: HTMLElement) {
  const X = X156b[lang()], here = bankCityOf(state.region, state.bankAt);
  const pct = (v: number) => `${(v * 100).toFixed(v * 100 < 1 ? 2 : 1).replace(/\.0$/, '')}%`;
  const row = (a: string, b: string, cls = '') => `<div class="tx-row ${cls}"><span>${escHtml(a)}</span><b>${escHtml(b)}</b></div>`;
  let h = `<h4>${escHtml(X.taxNext)}</h4>`;
  const accts: [BankCity, number][] = [[here, state.bank ?? 0], ...(Object.entries(state.banks ?? {}) as [BankCity, number][])];
  let any = false;
  for (const [city, bal] of accts) {
    if (!(bal >= 1)) continue;
    const g = Math.floor((bal * rateOf(city)) / 1200), tx = taxFor(city, bal + g, g);
    if (tx.total <= 0) continue;
    any = true;
    h += `<div class="tx-acct">${escHtml(X.bankName[city])}</div>` + tx.items.map(([k, v]) => row(X.taxName[k][city], cashText(v, city))).join('') + row(X.taxTotal, cashText(tx.total, city), 'sum');
  }
  if (!any) h += `<p class="tx-none">${escHtml(X.taxNextNone.replace('{x}', cashText(taxFreeBaht(here), here)))}</p>`;
  h += `<h4>${escHtml(X.taxHist)}</h4>`;
  const log = (state.taxLog ?? []).slice(-12).reverse();
  h += log.length ? log.map((r) => row(`${r.ym} · ${X.bankName[r.city]}${r.inv ? ` · ${X157[lang()].taxHistInv}` : ''}`, cashText(r.total, r.city))).join('') : `<p class="tx-none">${escHtml(X.taxHistNone)}</p>`;
  h += `<h4>${escHtml(X.taxCmp)}</h4><table class="tx-cmp"><tr><th></th><th>${escHtml(X.taxCmpInt)}</th><th>${escHtml(X.taxCmpLife)}</th><th>${escHtml(X.taxCmpFree)}</th></tr>`;
  for (const c of ['seoul', 'bkk', 'hk'] as BankCity[]) {
    const tx = TAX[c], life = tx.life.reduce((a, [, r]) => a + r, 0);
    h += `<tr class="${c === here ? 'on' : ''}"><td>${escHtml(X.bankName[c])}</td><td>${tx.int > 0 ? pct(tx.int) : escHtml(X.taxCmpNone)}</td><td>${pct(life)}</td><td>${escHtml(cashText(taxFreeBaht(c), c))}</td></tr>`;
  }
  h += `</table><p class="tx-none">${escHtml(X.taxLineNote)}</p>`;
  box.innerHTML = h;
}
/** 달이 바뀌면 통장에 이자를 붙이고(연 금리 ÷ 12, 지난 달 수만큼 복리), 만기가 된 투자를 정산한다 → 알릴 글 */
function settleBank(): string[] {
  const L = t();
  const out: string[] = [];
  const now = monthKey();
  if (!state.bankMon) state.bankMon = now;
  // 156차(4): 이자와 매달 세금은 bankMonthTick 이 모든 나라 통장에 (달이 바뀌면 은행에 오지 않아도)
  const mt = bankMonthTick();
  if (mt.gain > 0) out.push(L.bankInterest.replace('{m}', String(mt.m)).replace('{n}', moneyText(mt.gain)).replace('{r}', String(mt.rate)));
  const due = (state.invest ?? []).filter((v) => Date.now() >= v.due);
  for (const v of due) {
    // 52차: 상품마다 — 안정형(거의 늘 조금 오른다) · 균형형(반은 오르고 넷은 잃고 하나는 크게 흔들린다) · 고위험형(크게 벌거나 크게 잃는다, 드물게 대박)
    const q = Math.random(), r = Math.random();
    const pct = v.kind === 'safe' ? (q < 0.85 ? 0.005 + r * 0.025 : -(0.005 + r * 0.015))
      : v.kind === 'risky' ? (q < 0.05 ? 1.5 + r : q < 0.42 ? 0.15 + r * 0.55 : -(0.25 + r * 0.55))
      : q < 0.5 ? 0.01 + r * 0.17 : q < 0.9 ? -(0.01 + r * 0.19) : (Math.random() < 0.5 ? 1 : -1) * (0.25 + r * 0.2);
    const back = Math.max(0, Math.round(v.amt * (1 + pct * (trait() === 'investor' ? 1.5 : 1)))); // 122차 전업 투자자: 수익 · 손실 1.5배
    // 157차: 찾을 때 세금 — 수익에는 그 나라 이자 세율(한국 15.4% · 태국 15% · 홍콩 없음) · 전생에 넣은 돈이면 윤회 상속세 · 나라 상속세까지
    const rg = v.rg ?? bankCityOf(state.region, state.bankAt), X7 = X157[lang()], X6 = X156b[lang()];
    const cg = back > v.amt ? Math.floor((back - v.amt) * TAX[rg].int) : 0;
    let net = back - cg, levy = 0, nat = 0;
    if (v.est) { levy = Math.floor(net * REBIRTH_LEVY[v.est]); nat = Math.floor(nationalTax(rg, net - levy, WON_RATE)); net = Math.max(0, net - levy - nat); }
    if (rg !== bankCityOf(state.region, state.bankAt)) (state.banks ??= {})[rg] = (state.banks[rg] ?? 0) + net; else state.bank = (state.bank ?? 0) + net; // 156차(3): 넣은 나라의 통장으로
    ecoLog(back >= v.amt ? 'earn' : 'spend', 'invest', Math.abs(back - v.amt));
    const cur = (n: number) => cashText(n, rg); // 넣은 나라의 돈으로
    const paid = cg + levy + nat;
    out.push((v.kind ? `[${L.investKinds[v.kind]}] ` : '') + (paid > 0 ? X7.invResult : back >= v.amt ? L.investUp : L.investDown).replace('{a}', cur(v.amt)).replace('{b}', cur(back)).replace('{p}', `${pct >= 0 ? '+' : ''}${(pct * 100).toFixed(1)}%`));
    if (paid > 0) {
      if (cg) ecoLog('spend', 'tax', cg);
      if (levy + nat) ecoLog('spend', 'estate', levy + nat);
      const parts = [...(cg ? [X7.invCg.replace('{n}', cur(cg))] : []), ...(v.est ? [X7.invEst.replace('{p}', String(Math.round(REBIRTH_LEVY[v.est] * 100))).replace('{l}', cur(levy)).replace('{nat}', (nat > 0 ? X6.natTax : X6.natNone)[rg]).replace('{m}', nat > 0 ? cur(nat) : '')] : [])];
      out.push(X7.invTaxLine.replace('{t}', cur(paid)).replace('{n}', cur(net)).replace('{list}', parts.join(' · ').replace(/\s+$/, '')));
      (state.taxLog ??= []).push({ ym: monthKey(), city: rg, total: paid, items: [...(cg ? [['cg', cg] as [string, number]] : []), ...(levy + nat ? [['est', levy + nat] as [string, number]] : [])], inv: 1 });
      if (state.taxLog.length > 36) state.taxLog = state.taxLog.slice(-36);
    }
  }
  if (due.length) state.invest = (state.invest ?? []).filter((v) => !due.includes(v));
  save(state);
  return out;
}
/**
 * 122차 특성의 하루 셈 (당신의 날짜가 바뀔 때마다 · 접속하지 않은 날은 7일까지 몰아서):
 * 전업 투자자 = 은행 잔고 −10%~+10% · 빚쟁이 = 잔고의 1% 상환 · 자선사업가 = 잔고의 10% 기부 (฿100마다 선행 1점 · 하루 50점까지)
 */
function traitDaily() {
  const today = dayKey(), last = state.traitDay;
  if (last === today) return;
  state.traitDay = today;
  const tk = trait();
  if (!last || !(tk === 'investor' || tk === 'debtor' || tk === 'philanthropist')) { save(state); return; } // 처음 셈하는 날은 날짜만 적는다
  const days = Math.min(7, Math.max(1, Math.round((Date.parse(today) - Date.parse(last)) / 864e5) || 1));
  const TT = TRAIT_TX[lang()];
  let delta = 0, karma = 0;
  for (let d = 0; d < days; d++) {
    const bank = state.bank ?? 0;
    if (bank < 1) break;
    if (tk === 'investor') { const ch = Math.round(bank * (Math.random() * 0.2 - 0.1)); state.bank = Math.max(0, bank + ch); delta += ch; }
    else if (tk === 'debtor') { const n = Math.max(1, Math.floor(bank * 0.01)); state.bank = bank - n; delta -= n; }
    else { const n = Math.floor(bank * 0.1); if (n < 1) break; state.bank = bank - n; delta -= n; karma += Math.min(50, Math.floor(n / 100)); }
  }
  if (delta === 0) { save(state); return; }
  const amt = moneyText(Math.abs(delta));
  if (tk === 'investor') { ecoLog(delta > 0 ? 'earn' : 'spend', 'invest', Math.abs(delta)); toast((delta > 0 ? TT.invest : TT.investDown).replace('{p}', `${delta > 0 ? '+' : '−'}${amt}`).replace('{n}', moneyText(state.bank ?? 0)), delta > 0 ? 'good' : 'evil'); }
  else if (tk === 'debtor') { ecoLog('spend', 'loan', -delta); toast(TT.debt.replace('{n}', amt), 'evil'); }
  else {
    ecoLog('spend', 'donate', -delta);
    (state.gifts ??= {}).auto = (state.gifts.auto ?? 0) - delta;
    toast((karma >= 50 * days ? TT.giveCap : TT.give).replace('{n}', amt), 'good');
    if (karma > 0) setTimeout(() => recordDeed('donate100', {}, karma), 900);
  }
  save(state); renderHud();
}
setTimeout(traitDaily, 6000);
setInterval(() => { if (!document.hidden) traitDaily(); }, 60_000);
/** 지옥 은행: 이자는 없고 30일마다 맡긴 노전의 1%가 사라진다 (복리) */
function settleHellBank() {
  const h = hellState();
  if (!((h.bank ?? 0) > 0)) { h.bankAt = Date.now(); return; }
  h.bankAt ??= Date.now();
  const k = Math.floor((Date.now() - h.bankAt) / MONTH_MS);
  if (k <= 0) return;
  const before = h.bank ?? 0;
  // 52차 보관료 면제 증서: 증서가 덮는 달은 떼지 않는다
  let free = 0;
  for (let q = 0; q < Math.min(k, 600); q++) if ((h.feeFree ?? 0) > h.bankAt + (q + 1) * MONTH_MS - 1) free++;
  h.bank = before * Math.pow(0.99, Math.min(k, 600) - free);
  h.bankAt += k * MONTH_MS;
  const fee = Math.floor(before) - Math.floor(h.bank);
  if (fee > 0) { h.feeSeen = (h.feeSeen ?? 0) + fee; ecoLog('spend', 'bankfee', fee, true); }
  save(state);
}
// ───────────────────────── 114차 기부 창구: 어디에 보탤지 고르고, 얼마를 낼지 정한다 ─────────────────────────
// 은행(통장에서 이체) · 종교시설 · 병원(지갑에서) — 천국의 종교시설은 현실에 남겨 둔 통장에서. ฿100마다 선행 (하루 20번까지 · 넘친 돈도 그대로 전해진다)
type GiftPlace = 'bank' | 'faith' | 'clinic';
const GIFT_CAUSES: Record<GiftPlace, string[]> = {
  bank: ['disaster', 'scholar', 'house', 'forest'],
  faith: ['meal', 'mother', 'elder', 'care'],
  clinic: ['heart', 'cancer', 'preemie', 'burn'],
};
let giftPick: Partial<Record<GiftPlace, string>> = {};
function openDonate(place: GiftPlace, name: string) {
  const L = t();
  const heaven = realm() === 'heaven', book = heaven || place === 'bank'; // 천국에서는 현실 통장 · 은행 창구는 통장에서
  closeMenus();
  document.querySelector('.store-panel')?.remove();
  const el = document.createElement('div');
  el.className = 'store-panel shop-menu bank-panel gift-panel';
  el.innerHTML = `<div class="menu-head"><b></b><button class="menu-close">✕</button></div>
    <p class="store-line"></p>
    <div class="bank-body">
      <div class="gift-causes"></div>
      <div class="bank-row"><span class="l-src"></span><b class="b-src"></b></div>
      <div class="bank-amt"><input class="b-amt" type="number" inputmode="numeric" min="1" step="1"><button class="b-clear"></button></div>
      <div class="bank-quick"></div>
      <button class="primary b-go"></button>
      <p class="bank-note"></p>
    </div>`;
  el.querySelector('.menu-head b')!.textContent = name;
  el.querySelector('.store-line')!.textContent = heaven ? L.giftLineHeaven : L.giftLine[place];
  el.querySelector('.l-src')!.textContent = heaven ? L.giftRealBook : book ? L.bankBook : L.wallet;
  (el.querySelector('.menu-close') as HTMLButtonElement).onclick = () => el.remove();
  const have = () => cents2(book ? state.bank ?? 0 : state.wallet ?? 0); // 170차 후속: 센트까지
  const amt = el.querySelector('.b-amt') as HTMLInputElement;
  amt.placeholder = L.bankAmount;
  const unit = wonRate();
  const typed = () => { const v = Number(amt.value); if (!(v > 0)) return 0; const n = Math.round((v / unit) * 100) / 100, m = have(); return Math.abs(n - m) * unit < 0.0051 ? m : n; };
  const setAmt = (n: number) => { amt.value = n > 0 ? String(+(n * unit).toFixed(2)) : ''; };
  { const b = el.querySelector('.b-clear') as HTMLButtonElement; b.textContent = L.bankClear; b.onclick = () => { amt.value = ''; amt.focus(); }; }
  // 보이는 돈의 단위로 100 · 1,000 · 10,000 (원은 1,000 · 10,000 · 100,000 · 달러는 10 · 100 · 1,000) — 은행 창과 같은 단추
  const quick = el.querySelector('.bank-quick')!;
  const qs = unit >= 10 ? [1000, 10000, 100000] : unit < 0.5 ? [10, 100, 1000] : [100, 1000, 10000];
  for (const dv of qs) { const n = Math.max(1, Math.round(dv / unit)); const b = document.createElement('button'); b.textContent = `+${moneyText(n)}`; b.onclick = () => setAmt(typed() + n); quick.appendChild(b); }
  const causes = GIFT_CAUSES[place];
  let pick = giftPick[place] && causes.includes(giftPick[place]!) ? giftPick[place]! : causes[0];
  const box = el.querySelector('.gift-causes')!;
  const cBtn: Record<string, HTMLButtonElement> = {};
  for (const c of causes) {
    const b = document.createElement('button');
    b.className = 'gift-cause';
    b.innerHTML = '<b></b><small></small><em></em>';
    b.querySelector('b')!.textContent = L.giftCause[c][0];
    b.querySelector('small')!.textContent = L.giftCause[c][1];
    b.onclick = () => { pick = c; giftPick[place] = c; draw(); };
    box.appendChild(b); cBtn[c] = b;
  }
  const go = el.querySelector('.b-go') as HTMLButtonElement;
  const note = el.querySelector('.bank-note') as HTMLElement;
  const draw = () => {
    for (const [c, b] of Object.entries(cBtn)) {
      b.classList.toggle('on', c === pick);
      const so = state.gifts?.[c] ?? 0;
      b.querySelector('em')!.textContent = so > 0 ? L.giftSoFar.replace('{n}', moneyText(so)) : '';
    }
    el.querySelector('.b-src')!.textContent = moneyText(have());
    go.textContent = L.giftGo;
    const left = Math.max(0, DONATION_DAILY_CAP - daily().donate);
    note.textContent = left > 0 ? L.giftKarma.replace('{n}', moneyText(left * 100)).replace('{u}', moneyText(100)).replace('{p}', fmtKarma(karmaPoints('donate100'))) : L.giftCapped;
  };
  go.onclick = () => {
    const n = typed();
    if (n <= 0) { toast(L.bankAmount); amt.focus(); return; }
    if (n > have()) { toast(book ? L.bankShort : L.noMoney); return; }
    if (book) state.bank = (state.bank ?? 0) - n; else state.wallet = (state.wallet ?? 0) - n;
    ecoLog('spend', 'donate', n);
    (state.gifts ??= {})[pick] = (state.gifts[pick] ?? 0) + n;
    state.giftN = (state.giftN ?? 0) + 1;
    const dd = daily(), k = Math.min(Math.floor(n / 100), Math.max(0, DONATION_DAILY_CAP - dd.donate));
    toast(L.giftDone.replace('{k}', String(state.giftN).padStart(4, '0')).replace('{cause}', L.giftCause[pick][0]).replace('{n}', moneyText(n)), 'good');
    if (k > 0) { dd.donate += k; recordDeed('donate100', {}, k); }
    world?.prayLight();
    sfx.sparkle(true);
    amt.value = '';
    save(state); updateHud(); draw();
  };
  draw();
  panelAt(el);
}
interface BankUi {
  name: string; line: string; handLabel: string; bookLabel: string;
  hand: () => number; book: () => number; fmt: (n: number) => string; unit: () => number;
  /** 170차 후속: 바트를 센트(0.01)까지 받는다 (현실 은행 — €10이 €9.98로 깎이던 것) · 없으면 정수 (지옥 노전) */
  cents?: boolean;
  quick: number[]; note: string;
  /** 1 맡기기 · −1 찾기 (n은 속 단위) → 됐으면 true */
  move: (dir: 1 | -1, n: number) => boolean;
  invest?: boolean;
  /** 156차(4) '세금' 탭 (현실 은행) */
  tax?: (box: HTMLElement) => void;
  /** 아래에 덧붙이는 것 (지옥: 은행원에게 묻기) */
  extra?: (box: HTMLElement, close: () => void) => void;
}
/** 은행 창: 맡기기 · 찾기 (· 투자) 탭. 금액은 100 · 1,000 · 10,000 단추로 더해 가고 '전부'는 그 탭의 최대로, '초기화'로 비운다 */
function bankPanel(cfg: BankUi) {
  closeMenus();
  document.querySelector('.store-panel')?.remove();
  const L = t();
  const el = document.createElement('div');
  el.className = 'store-panel shop-menu bank-panel';
  el.innerHTML = `<div class="menu-head"><b></b><button class="menu-close">✕</button></div>
    <p class="store-line"></p>
    <div class="menu-tabs store-tabs"></div>
    <div class="bank-body">
      <div class="bank-row"><span class="l-hand"></span><b class="b-wallet"></b></div>
      <div class="bank-row"><span class="l-book"></span><b class="b-bank"></b></div>
      <div class="bank-amt"><input class="b-amt" type="number" inputmode="numeric" min="1" step="1"><button class="b-clear"></button></div>
      <div class="bank-quick"></div>
      <button class="primary b-go"></button>
      <div class="bank-inv"></div>
      <div class="bank-tax" hidden></div>
      <p class="bank-note"></p>
      <div class="bank-extra"></div>
    </div>`;
  el.querySelector('.menu-head b')!.textContent = cfg.name;
  el.querySelector('.store-line')!.textContent = cfg.line;
  el.querySelector('.l-hand')!.textContent = cfg.handLabel;
  el.querySelector('.l-book')!.textContent = cfg.bookLabel;
  const close = () => el.remove();
  (el.querySelector('.menu-close') as HTMLButtonElement).onclick = close;
  const amt = el.querySelector('.b-amt') as HTMLInputElement;
  amt.placeholder = L.bankAmount;
  const go = el.querySelector('.b-go') as HTMLButtonElement;
  const note = el.querySelector('.bank-note') as HTMLElement;
  const inv = el.querySelector('.bank-inv') as HTMLElement;
  let tab: 'in' | 'out' | 'inv' | 'tax' = 'in';
  const tabs = el.querySelector('.store-tabs')!;
  const tabBtn: Record<string, HTMLButtonElement> = {};
  for (const [k, label] of [['in', L.bankTabIn], ['out', L.bankTabOut], ...(cfg.invest ? [['inv', L.bankTabInv]] : []), ...(cfg.tax ? [['tax', X156b[lang()].taxTab]] : [])] as [typeof tab, string][]) {
    const b = document.createElement('button'); b.textContent = label; b.onclick = () => { tab = k; amt.value = ''; draw(); }; tabs.appendChild(b); tabBtn[k] = b;
  }
  const maxFor = () => (tab === 'out' || tab === 'inv' ? cfg.book() : cfg.hand()); // 116차: 투자는 통장에서 (지갑을 보던 것)
  // 170차 후속: 보이는 단위로 적은 것을 바트로 — 센트까지 (보이는 한 푼의 반 안쪽으로 '전부'에 닿으면 전부로 맞춘다)
  const typed = () => { const v = Number(amt.value), u = cfg.unit(); if (!(v > 0)) return 0; if (!cfg.cents) return Math.floor(v / u + 1e-9); const n = Math.round((v / u) * 100) / 100, m = maxFor(); return Math.abs(n - m) * u < 0.0051 ? m : n; };
  const setAmt = (n: number) => { amt.value = n > 0 ? String(+(n * cfg.unit()).toFixed(2)) : ''; };
  const quick = el.querySelector('.bank-quick')!;
  // 보이는 돈의 단위로 100 · 1,000 · 10,000 (서울은 1,000 · 10,000 · 100,000원 · 달러는 10 · 100 · 1,000)
  const u0 = cfg.unit(), qs = u0 >= 10 ? cfg.quick.map((n) => n * 10) : u0 < 0.5 ? cfg.quick.map((n) => n / 10) : cfg.quick;
  for (const dv of qs) { const n = Math.max(1, Math.round(dv / u0)); const b = document.createElement('button'); b.textContent = `+${cfg.fmt(n)}`; b.onclick = () => setAmt(typed() + n); quick.appendChild(b); }
  { const b = document.createElement('button'); b.className = 'b-all'; b.textContent = L.bankAll; b.onclick = () => setAmt(maxFor()); quick.appendChild(b); }
  { const b = el.querySelector('.b-clear') as HTMLButtonElement; b.textContent = L.bankClear; b.onclick = () => { amt.value = ''; amt.focus(); }; }
  // 52차 투자 상품 셋: 안정형 · 균형형 · 고위험형
  let ik: 'safe' | 'mid' | 'risky' = 'mid';
  const kinds = document.createElement('div'); kinds.className = 'inv-kinds';
  const kBtn: Record<string, HTMLButtonElement> = {};
  for (const k of ['safe', 'mid', 'risky'] as const) { const b = document.createElement('button'); b.textContent = L.investKinds[k]; b.onclick = () => { ik = k; draw(); }; kinds.appendChild(b); kBtn[k] = b; }
  inv.before(kinds);
  const draw = () => {
    for (const [k, b] of Object.entries(tabBtn)) b.classList.toggle('on', k === tab);
    kinds.hidden = tab !== 'inv';
    { // 156차(4) 세금 탭: 금액 칸 · 단추는 숨기고 세금 보기만
      const tx = tab === 'tax', tb = el.querySelector('.bank-tax') as HTMLElement;
      for (const q of ['.bank-amt', '.bank-quick', '.b-go', '.bank-note'] as const) (el.querySelector(q) as HTMLElement).hidden = tx;
      tb.hidden = !tx; if (tx) cfg.tax?.(tb);
    }
    for (const [k, b] of Object.entries(kBtn)) b.classList.toggle('on', k === ik);
    el.querySelector('.b-wallet')!.textContent = cfg.fmt(cfg.hand());
    el.querySelector('.b-bank')!.textContent = cfg.fmt(cfg.book());
    go.textContent = tab === 'in' ? L.bankTabIn : tab === 'out' ? L.bankTabOut : L.investGo;
    note.textContent = tab === 'inv' ? `${L.investKindNote[ik]} · ${L.investLine.replace('{m}', moneyText(INVEST_MIN)).replace('{k}', String(INVEST_MAX_N))}` : cfg.note;
    inv.innerHTML = '';
    inv.hidden = tab !== 'inv' || !(state.invest ?? []).length;
    if (tab === 'inv') for (const v of state.invest ?? []) {
      const r = document.createElement('div'); r.className = 'bank-row inv-row';
      const d = new Date(v.due);
      const a = document.createElement('span'); a.textContent = `${L.investKinds[v.kind ?? 'mid']} · ` + L.investHeld.replace('{d}', `${d.getMonth() + 1}/${d.getDate()}`);
      const b = document.createElement('b'); b.textContent = cfg.fmt(v.amt);
      r.append(a, b); inv.appendChild(r);
    }
  };
  go.onclick = () => {
    const n = typed();
    if (n <= 0) { toast(L.bankAmount); return; }
    if (tab === 'inv') {
      if (n < INVEST_MIN) { toast(L.investMin.replace('{m}', moneyText(INVEST_MIN))); return; }
      if ((state.invest ?? []).length >= INVEST_MAX_N) { toast(L.investFull.replace('{k}', String(INVEST_MAX_N))); return; }
      if (n > Math.floor(state.bank ?? 0)) { toast(L.investNoBank); return; } // 116차: 투자금은 은행 통장에서 빠진다 (만기에 돌아오는 곳도 통장)
      state.bank = (state.bank ?? 0) - n;
      (state.invest ??= []).push({ amt: n, at: Date.now(), due: Date.now() + MONTH_MS, kind: ik, rg: bankCityOf(state.region, state.bankAt) }); // 156차(3): 만기 돈은 넣은 나라 통장으로
      ecoLog('spend', 'investIn', n);
      toast(L.investDone.replace('{n}', moneyText(n)), 'good');
    } else if (!cfg.move(tab === 'in' ? 1 : -1, n)) return;
    amt.value = '';
    save(state); updateHud(); draw();
  };
  cfg.extra?.(el.querySelector('.bank-extra') as HTMLElement, close);
  draw();
  panelAt(el);
}

// ───────────────────────── 공격 태세 (오른쪽 아래) ─────────────────────────
let stance: Stance = 'talk';
const LOW_SVG = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><g class="tall"><rect x="4" y="3" width="8" height="18" rx="1" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="13" y="9" width="7" height="12" rx="1" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M7 7h2M7 11h2M7 15h2M16 13h1M16 17h1" stroke="currentColor" stroke-width="1.6"/></g><g class="short"><rect x="3" y="14" width="18" height="7" rx="1" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M7 17.5h2M11 17.5h2M15 17.5h2" stroke="currentColor" stroke-width="1.6"/><path d="M12 3v7M9 7.5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></g></svg>';
const stanceBox = document.createElement('div');
stanceBox.className = 'stance';
{ const ro = new ResizeObserver(() => placeQuick()); ro.observe(stanceBox); } // 46차 후속: 단추 줄 폭이 바뀌면 빠른 칸도 따라 옮긴다
// 38차: '1층으로 줄이기'는 영혼 설정으로 옮기고 그 자리는 줍기 단추. 손 단추는 돋보기 + '상호작용'
const PICK_SVG = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 2.5v9m-3.5-3.5L12 11.5 15.5 8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 12.5h16l-1.6 8H5.6z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><circle cx="12" cy="16.3" r="1.6" fill="currentColor"/></svg>';
const LENS_SVG = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="10" cy="10" r="6" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M14.5 14.5 20 20" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
// 61차: 리니지 M처럼 오른쪽 아래 둥근 묶음 — 큰 공격 단추(가까운 적 · 143차: 멈추기는 이동)와 그 둘레의 대상 · 상호작용 · 줍기 (늘 모두 보인다)
const SWORD_SVG = '<svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><path d="M6 4l11.5 11.5-2 2L4 6V4z" fill="currentColor"/><path d="M26 4L14.5 15.5l2 2L28 6V4z" fill="currentColor" opacity=".85"/><path d="M9.5 19.5l3 3-4 4-1.4-1.6-1.6 1.6-1.4-1.4 1.6-1.6L4.1 22z" fill="currentColor"/><path d="M22.5 19.5l-3 3 4 4 1.4-1.6 1.6 1.6 1.4-1.4-1.6-1.6 1.6-1.5z" fill="currentColor" opacity=".85"/><path d="M11 18.5l2.5 2.5M21 18.5L18.5 21" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
stanceBox.innerHTML = `<button class="st-pick" aria-label="pick up">${PICK_SVG}<small></small></button><button class="st-hand" aria-label="interact">${LENS_SVG}<small></small></button><button class="st-sword" aria-label="attack">${SWORD_SVG}<small></small></button>`;
// 45차: 대상 바꾸기 — 칼 태세에서만 보인다. 누를 때마다 내 둘레의 적을 가까운 순으로 돌아가며 노린다 (PC는 Tab)
const TARGET_SVG = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="7" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="2.2" fill="currentColor"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
{ const b = document.createElement('button'); b.className = 'st-target'; b.setAttribute('aria-label', 'next target'); b.innerHTML = `${TARGET_SVG}<small></small>`; stanceBox.insertBefore(b, stanceBox.querySelector('.st-sword')); b.onclick = () => targetAct(); }
function targetAct() {
  if (!world || scene !== 'world' || busy || dlg.isOpen) return;
  if (!world.cycleTarget()) toast(t().targetNone);
  syncFightUi();
}
document.body.appendChild(stanceBox);
stanceBox.hidden = true;
(stanceBox.querySelector('.st-hand') as HTMLButtonElement).onclick = () => inspectToggle();
/** 80차: 상호작용(전투모드) 단추 → 살펴보기 — 누르면 돋보기를 들고, 다음에 누르는 사람 · 괴물 · 건물 · 땅을 살펴본다 (한 번 보면 내려놓는다) */
function inspectToggle(force?: boolean) {
  if (!world || scene !== 'world') return;
  const on = force ?? !world.inspecting;
  world.setInspect(on);
  (stanceBox.querySelector('.st-hand') as HTMLElement).classList.toggle('on', on);
  if (!on) bagLens = false;
  { const bp = document.querySelector('.bag-panel'); if (bp) { bp.classList.toggle('lens-on', on || bagLens); bp.querySelector('.bg-lens')?.classList.toggle('on', on || bagLens); } } // 99차: 가방이 열려 있으면 돋보기 단추도 같이
  if (on) toast(t().inspectHint);
}
/** 80차: 둥근 단추 · 작은 칩의 글자가 테 밖으로 나가지 않게 — 넘치면 글씨를 반 점씩 줄인다 (말마다 길이가 다르다) */
function fitLabel(el: HTMLElement | null, maxPx: number, minPx = 6.5) {
  if (!el || !el.isConnected) return;
  el.style.fontSize = '';
  let f = parseFloat(getComputedStyle(el).fontSize) || 10;
  for (let n = 0; n < 12 && el.scrollWidth > maxPx && f > minPx; n++) { f -= 0.5; el.style.fontSize = `${f}px`; }
}
function fitStanceLabels() {
  for (const b of stanceBox.querySelectorAll('button')) { const sm = b.querySelector('small') as HTMLElement | null; if (sm?.textContent) fitLabel(sm, (b as HTMLElement).clientWidth - 10); }
}
/** 80차: 전투모드를 없앴다 — 적은 언제나 누르면 치고, 사람은 누르면 말을 건다. PK를 켜면 누구든 친다 (같은 파티 · 길드는 빼고) */
function applyStance() {
  const eff: Stance = pkOn ? 'all' : 'talk';
  if (eff !== stance) setStance(eff);
  const hb = stanceBox.querySelector('.st-hand') as HTMLElement;
  hb.classList.toggle('on', !!world?.inspecting);
  const sm = hb.querySelector('small') as HTMLElement;
  const want = t().inspectBtn;
  if (sm.textContent !== want) { sm.textContent = want; fitStanceLabels(); }
  hb.title = t().inspectTitle.replace('{k}', keyName(keyMap().inspect));
}
// 건물 낮추기 (1층만 보이게) — 도심에서 길이 가려 움직이기 힘들 때
(stanceBox.querySelector('.st-pick') as HTMLButtonElement).onclick = () => pickAct();
// 45차 후속: 누른 단추에 초점이 남으면 키보드를 쓸 때 네모 테가 생기고, 스페이스·엔터가 그 단추를 다시 누른다 → 누르고 나면 초점을 놓는다
document.addEventListener('click', (e) => { const b = (e.target as HTMLElement | null)?.closest?.('.stance button, #hud button') as HTMLElement | null; if (b) b.blur(); });
/** 38차 줍기: 가까운 돈·물건만 (멀면 그쪽으로 걸어가 줍는다) */
function pickAct() {
  if (!world || scene !== 'world' || busy || dlg.isOpen) return;
  if (world.pickNearby() === 'none') toast(t().pickNone);
}
/** 38차 회복 키(F3): 빠른 칸의 회복품, 없으면 가방에서 가장 싼 회복품 */
function healAct() {
  if (!world || scene !== 'world' || world.isDead) return;
  const bag = state.bag ?? {};
  const ok = (k: string | undefined) => !!k && (bag[k] ?? 0) > 0 && !!itemByKey(k)?.heal && !itemByKey(k)?.use && worldOk(itemByKey(k));
  const k = ok(state.quick) ? state.quick! : Object.keys(bag).filter(ok).sort((a, b) => itemByKey(a).price - itemByKey(b).price)[0];
  if (!k) { toast(t().healNone); return; }
  const r = useItem(k);
  if (r === true) { renderQuick(); if (document.querySelector('.bag-panel')) renderBag(); }
}
/** 38차 자동 회복: 체력이 정한 % 아래면 빠른 칸의 회복품을 먹는다 (대기 시간 지키기 · 빠른 칸이 비면 하지 않는다) */
function autoHealCheck(hp: number, max: number) {
  if (!autoHealOn() || hp <= 0 || !world || scene !== 'world' || world.isDead || itemCooling()) return;
  if ((hp / max) * 100 > autoHealPct()) return;
  const k = state.quick, it = k ? itemByKey(k) : null;
  if (!k || !it?.heal || it.use || !((state.bag?.[k] ?? 0) > 0) || !worldOk(it)) return;
  if (useItem(k) === true) { renderQuick(); if (document.querySelector('.bag-panel')) renderBag(); }
}
setInterval(() => { if (state.hp !== undefined) autoHealCheck(state.hp, maxHp()); }, 400);
(stanceBox.querySelector('.st-sword') as HTMLButtonElement).onclick = () => atkAct();
/** 151차 천국 헤럴드 의원: 대머리 의사 헤럴드 — 성전환 시술 (천국은 남녀의 구별이 흐리다 · 겉모습만 바뀌고 기억은 남는다) */
const SEX_SWAP_PRICE = 3000;
/** 163차 헤럴드 성형: 체형 · 피부 · 머리 · 머리색 (성별은 성전환 시술 몫) — 바뀐 것이 없으면 받지 않는다 */
const SURGERY_PRICE = 4000;
async function heraldSurgery() {
  const X = X151[lang()], X3 = X163[lang()];
  dlg.close();
  const base = state.look ?? state.arrival!.look;
  const r = await chooseBody(X3.surgTitle, X3.surgConfirm, bodyLook(), { cancel: X3.surgCancel, bodyOnly: true });
  dlg.open({ name: X.heraldName });
  const nl = r.look;
  const same = r.cancelled || (nl.build === base.build && nl.skin === base.skin && nl.hair === base.hair && nl.hairColor === base.hairColor);
  if (r.cancelled) await dlg.say(X.heraldLater);
  else if (same) await dlg.say(X3.surgSame);
  else if (!pay(SURGERY_PRICE)) await dlg.say(X3.surgPoor);
  else {
    await dlg.say(X3.surgDoing);
    state.look = { ...base, build: nl.build, skin: nl.skin, hair: nl.hair, hairColor: nl.hairColor };
    save(state);
    world?.setLook(bodyLook());
    sfx.sparkle(true);
    await dlg.say(pick(X3.surgDone));
  }
  world?.setLook(bodyLook()); // 고르다 그만두면 미리 보기를 되돌린다
  dlg.close();
  busy = false;
}
/** 163차 주민센터: '외모나 성별' 민원 → 헤럴드 의원(천국 바깥 거리의 의원)으로 길 안내 */
function guideHerald() {
  const out = world?.zone.interior ? street : world;
  if (!out || out.realm !== 'heaven') return;
  const k = out.zone.buildings.findIndex((b) => roomKindOf(b) === 'clinic' && canEnter(b));
  if (k >= 0) out.guideToBuilding(k);
}
async function heraldTalk() {
  if (!world || busy || dlg.isOpen) return;
  const X = X151[lang()];
  busy = true;
  dlg.open({ name: X.heraldName });
  await dlg.say(pick(X.heraldHello));
  const X3 = X163[lang()];
  const c0 = await dlg.choose([X.heraldOptSwap.replace('{p}', moneyText(SEX_SWAP_PRICE)), X3.surgOpt.replace('{p}', moneyText(SURGERY_PRICE)), X.heraldOptAsk, X.heraldBye]);
  const c = c0 === 1 ? 9 : c0 > 1 ? c0 - 1 : c0; // 163차 성형(둘째 줄) — 아래 예전 번호(0 성전환 · 1 묻기 · 2 그만)는 그대로
  if (!dlg.cancelled && c === 9) { await heraldSurgery(); return; }
  if (!dlg.cancelled && c === 0) {
    const cur = bodyLook().sex === 'f' ? 'f' : 'm', to = cur === 'f' ? 'm' : 'f';
    const word = (s: 'm' | 'f') => (s === 'f' ? X.sexF : X.sexM);
    await dlg.say(X.heraldConfirm.replace('{a}', word(cur)).replace('{b}', word(to)));
    const c2 = await dlg.choose([X.heraldYes, X.heraldNo]);
    if (!dlg.cancelled && c2 === 0 && pay(SEX_SWAP_PRICE)) {
      await dlg.say(X.heraldDoing);
      state.look = { ...(state.look ?? state.arrival!.look), sex: to };
      save(state);
      world?.setLook(bodyLook());
      sfx.sparkle(true);
      await dlg.say(pick(X.heraldDone));
    } else if (!dlg.cancelled && c2 === 1) await dlg.say(X.heraldLater);
  } else if (!dlg.cancelled && c === 1) {
    for (const line of X.heraldLore) { await dlg.say(line); if (dlg.cancelled) break; }
  }
  dlg.close();
  busy = false;
}
/** 151차 화면 저장 (PC 단축키 F8 — 영혼 설정에서 바꾼다): 게임 화면을 PNG로 내려받는다 */
async function shotAct() {
  const ok = await savePng(app);
  toast(ok ? t().shotSaved : t().shotFail, ok ? 'good' : undefined);
}
/** 151차 짧은 GIF (F9): 3초 동안 담아 GIF로 — 담는 동안 화면 위에 작은 ● 표시, 묶는 동안 % */
let gifBusy = false;
async function gifAct() {
  if (gifBusy) return;
  gifBusy = true;
  const el = document.createElement('div');
  el.className = 'rec-chip';
  el.innerHTML = '<i></i><span></span>';
  const sp = el.querySelector('span') as HTMLElement;
  document.body.appendChild(el);
  try {
    const blob = await recordGif(app, { secs: 3, fps: 12, maxW: 640, onTick: (left) => { sp.textContent = t().gifRec.replace('{s}', String(Math.ceil(left))); }, onEncode: (k) => { el.classList.add('enc'); sp.textContent = t().gifMaking.replace('{p}', String(Math.round(k * 100))); } });
    if (blob) { saveBlob(blob, `heavensmanual-${stamp()}.gif`); toast(t().gifSaved, 'good'); } else toast(t().shotFail);
  } catch { toast(t().shotFail); }
  el.remove();
  gifBusy = false;
}
/** 61차 · 143차 공격 단추: 공격만 한다 (멈추기는 이동) — 싸우는 중에 다시 누르면 연타(다섯 번에 한 대 더), 걷는 중이면 무빙샷 */
function atkAct() {
  if (!world || scene !== 'world' || busy || dlg.isOpen) return;
  const r = world.attackNearest();
  if (r === 'none') toast(t().targetNone);
  syncFightUi();
}
/** 61차 PK 단추: 켜면 누르는 누구든 공격 (끄면 전투 모드로) */
function togglePk() {
  if (!world || scene !== 'world') return;
  pkOn = !pkOn;
  applyStance();
  toast(pkOn ? (realm() === 'heaven' ? t().pkOnHeaven : realm() === 'border' ? t().pkOnBorder : t().pkOn) : t().pkOff, pkOn ? 'evil' : undefined); // 81차: 천국에서 켜면 치안 천사를 일러 준다
}
function setStance(s: Stance) {
  stance = s;
  world?.setStance(s);
  stanceBox.dataset.mode = s;
  const pk = hud.querySelector('.to-pk') as HTMLElement | null;
  if (pk) { pk.classList.toggle('on', pkOn); pk.setAttribute('aria-pressed', String(pkOn)); }
  document.body.classList.toggle('pk-on', pkOn);
  (stanceBox.querySelector('.st-sword') as HTMLElement).title = t().atkTitle.replace('{k}', keyName(keyMap().attack));
  syncFightUi();
}
/** 공격 단추의 글자(공격 · 멈춤)와 위쪽 고정 대상 알림 */
const lockChip = document.createElement('div');
lockChip.className = 'lock-chip';
lockChip.hidden = true;
lockChip.innerHTML = `<span class="lc-ic">${'<svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><circle cx="12" cy="12" r="7" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="12" cy="12" r="2.4" fill="currentColor"/></svg>'}</span><b></b><i class="lc-hp"><i></i></i><button class="lc-x" aria-label="release">✕</button>`;
document.body.appendChild(lockChip);
(lockChip.querySelector('.lc-x') as HTMLButtonElement).onclick = (e) => { e.stopPropagation(); world?.clearLock(); syncFightUi(); };
function syncFightUi() {
  applyStance();
  const on = !!world && scene === 'world' && !stanceBox.hidden;
  const info = on ? world!.lockInfo() : null;
  const fight = on && !!world!.fighting;
  stanceBox.classList.toggle('fighting', fight);
  const sm = stanceBox.querySelector('.st-sword small') as HTMLElement | null;
  const want = t().atkBtn; // 143차 후속: 단추는 늘 '공격' (멈추기는 이동) — 싸우는 중엔 테두리 빛(.fighting)만
  if (sm && sm.textContent !== want) { sm.textContent = want; fitStanceLabels(); }
  lockChip.hidden = !info;
  if (info) {
    // 61차 후속: 대상 창은 영격창(메달 · 체력) 바로 아래 — PK 단추보다 아래로
    const sr = hud.querySelector('.hud-stat')?.getBoundingClientRect();
    if (sr && sr.width) { const top = Math.round(underStat(sr, sr.left + 4 + (lockChip.offsetWidth || 180)) + 6), left = Math.round(sr.left + 4); if (lockChip.style.top !== `${top}px`) lockChip.style.top = `${top}px`; if (lockChip.style.left !== `${left}px`) lockChip.style.left = `${left}px`; lockChip.classList.add('under-stat'); }
    const b = lockChip.querySelector('b')!;
    if (b.textContent !== info.name) b.textContent = info.name;
    (lockChip.querySelector('.lc-hp > i') as HTMLElement).style.width = `${Math.round(info.hp * 100)}%`;
    lockChip.classList.toggle('fight', info.fight);
    lockChip.classList.toggle('talk', !!info.talk); // 151차: 말 걸 대상은 체력 막대 없이 이름만
    (lockChip.querySelector('.lc-x') as HTMLElement).title = t().lockClear;
  }
}
setInterval(syncFightUi, 200);
function showStance(on: boolean) {
  stanceBox.hidden = !on;
  // 36차: 바뀐 조작을 한 번만 알려 준다 (손가락이면 길게 누르기, PC면 W·A·S·D)
  if (on && !state.ctlHint) {
    state.ctlHint = 1;
    save(state);
    setTimeout(() => toast(matchMedia('(pointer: coarse)').matches ? t().ctlHintTouch : t().ctlHintPc), 1800);
  }
  (stanceBox.querySelector('.st-pick') as HTMLElement).title = t().pickLabel;
  (stanceBox.querySelector('.st-pick small') as HTMLElement).textContent = t().pickLabel;
  (stanceBox.querySelector('.st-hand small') as HTMLElement).textContent = t().inspectBtn;
  (stanceBox.querySelector('.st-target small') as HTMLElement).textContent = t().targetLabel;
  document.body.classList.toggle('fight-ui', on);
  (stanceBox.querySelector('.st-target') as HTMLElement).title = t().targetTitle.replace('{k}', keyName(keyMap().target)); // 89차: 지정한 키 (Tab도 그대로 된다)
  setStance(stance);
  requestAnimationFrame(fitStanceLabels); // 80차: 말을 바꾸면 글자 폭을 다시 맞춘다
}

// ───────────────────────── 48차 휴대폰 이동 패드: 왼쪽 아래 동그라미를 끌면 그쪽으로 계속 걷는다 ─────────────────────────
const movePad = document.createElement('div');
movePad.className = 'move-pad';
movePad.hidden = true;
movePad.innerHTML = '<i class="mp-knob"></i>';
document.body.appendChild(movePad);
const padCoarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
function applyPad() {
  const on = padCoarse && lsGet(PAD_KEY) !== '0' && scene === 'world' && !!world && !busy && !dlg.isOpen && !stanceBox.hidden && realm() !== 'ghost';
  if (movePad.hidden === !on) return;
  movePad.hidden = !on;
  if (!on) { world?.setKeyDir(0, 0); padKnob(0, 0); }
}
function padKnob(x: number, y: number) { (movePad.firstElementChild as HTMLElement).style.transform = `translate(${x}px, ${y}px)`; }
{
  let pid = -1, cx = 0, cy = 0;
  const R = 42;
  const move = (e: PointerEvent) => {
    let dx = e.clientX - cx, dy = e.clientY - cy;
    const m = Math.hypot(dx, dy);
    if (m > R) { dx = (dx / m) * R; dy = (dy / m) * R; }
    padKnob(dx, dy);
    if (m < R * 0.22 || busy || dlg.isOpen) { world?.setKeyDir(0, 0); return; }
    world?.setKeyDir(dx / R, dy / R);
  };
  movePad.addEventListener('pointerdown', (e) => {
    e.preventDefault(); e.stopPropagation();
    const r = movePad.getBoundingClientRect();
    cx = r.left + r.width / 2; cy = r.top + r.height / 2; pid = e.pointerId;
    movePad.setPointerCapture(e.pointerId);
    movePad.classList.add('on');
    move(e);
  });
  movePad.addEventListener('pointermove', (e) => { if (e.pointerId === pid) { e.preventDefault(); move(e); } });
  const end = (e: PointerEvent) => { if (e.pointerId !== pid) return; pid = -1; movePad.classList.remove('on'); padKnob(0, 0); world?.setKeyDir(0, 0); };
  movePad.addEventListener('pointerup', end);
  movePad.addEventListener('pointercancel', end);
  setInterval(applyPad, 300);
}

// ───────────────────────── 36차 PC 키보드 이동 (W·A·S·D · 방향키) ─────────────────────────
{
  const held = new Set<string>();
  const DIR: Record<string, [number, number]> = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
  const typing = (e: KeyboardEvent) => { const el = e.target as HTMLElement | null; return !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable); };
  const push = () => {
    let x = 0, y = 0;
    for (const c of held) { const d = DIR[c]; if (d) { x += d[0]; y += d[1]; } }
    world?.setKeyDir(Math.sign(x), Math.sign(y));
  };
  window.addEventListener('keydown', (e) => {
    if (!DIR[e.code] || typing(e) || e.ctrlKey || e.metaKey || e.altKey) return;
    if (scene !== 'world' || busy || dlg.isOpen) { if (held.size) { held.clear(); push(); } return; }
    if (e.code.startsWith('Arrow')) e.preventDefault();
    if (held.has(e.code)) return;
    held.add(e.code);
    push();
  });
  window.addEventListener('keyup', (e) => { if (held.delete(e.code)) push(); });
  window.addEventListener('blur', () => { if (held.size) { held.clear(); push(); } });
  // 38차 PC 키 (영혼 설정에서 바꾼다) — 89차: Q 줍기 · E 공격 대상 변경 · R 가까운 적 공격 · F 소비 단축키 · T 살펴보기
  window.addEventListener('keydown', (e) => {
    if (keyCapture) { e.preventDefault(); e.stopPropagation(); keyCapture(e.code); return; }
    if (typing(e) || e.ctrlKey || e.metaKey || e.altKey) return;
    if ((e.code === 'Enter' || e.code === 'NumpadEnter') && scene === 'world' && world && !dlg.isOpen && !document.querySelector('.qty-overlay')) { e.preventDefault(); openChat(); return; } // 91차: Enter = 채팅
    if (e.code === 'Tab' && scene === 'world' && world && !stanceBox.hidden) { e.preventDefault(); targetAct(); return; } // 45차: Tab = 대상 바꾸기 (61차: 태세는 그대로)
    const km = keyMap();
    const act = KEY_ACTS.find((a) => km[a] === e.code);
    if (!act) return;
    if (act === 'shot' || act === 'gif') { e.preventDefault(); if (act === 'shot') void shotAct(); else void gifAct(); return; } // 151차: 어느 장면에서든
    if (scene !== 'world' || !world || stanceBox.hidden) return;
    e.preventDefault(); // 브라우저 기본 동작(F 키를 지정했을 때 찾기 등)을 막는다
    if (act === 'heal') { healAct(); return; }
    if (busy || dlg.isOpen) return;
    if (act === 'pick') { pickAct(); return; }
    if (act === 'attack') { atkAct(); return; } // 61차: 공격 = 가까운 적 (다시 누르면 멈춤)
    if (act === 'target') { targetAct(); return; } // 45차의 Tab과 같다
    if (act === 'gearfn') { // 89차 G: 장비 활용 · 90차: 즐겨찾기한 장비 활용을 바로 실행 (즐겨찾기가 없으면 창을 연다)
      const fns = gearFns();
      if (!fns.length) { toast(t().fnNone); return; }
      const fav = new Set(state.gearFnFav ?? []), f = fns.find((x) => fav.has(x.id));
      if (f && scene === 'world' && !busy && !dlg.isOpen) { f.run(); renderHud(); } else toggleFnMenu();
      return;
    }
    inspectToggle(); // 살펴보기: 돋보기를 들고 · 다시 누르면 내려놓는다
  }, true);
}

// ───────────────────────── 다른 사람 (실시간) ─────────────────────────
function personMenu(id: string, info: RemoteInfo, x: number, y: number, attack: () => void) {
  const L = t();
  const name = info.member ? info.nick || info.name : L.guestName;
  const opts: { label: string; danger?: boolean; act: () => void }[] = [];
  if (info.member) opts.push({ label: L.act.look, act: () => showProfile(info.name) }); // 47차: 살펴보기 = 그 사람의 프로필 카드
  opts.push({ label: L.actParty, act: () => partyInvite(id, name) }); // 69차 파티 (세 명까지)
  opts.push({ label: L.actTrade, act: () => tradeInvite(id, name) }); // 69차 거래
  if (realm() === 'real' || realm() === 'hell') opts.push({ label: TRAIT_TX[lang()].pickBtn, danger: true, act: () => pickPeer(id, name) }); // 122차 소매치기
  opts.push({ label: L.act.force, danger: true, act: attack });
  if (info.member && net.account()) opts.push({ label: L.report, danger: true, act: () => reportMenu(info.name, x, y) });
  opts.push({ label: L.act.close, act: () => undefined });
  openTargetMenu(name, info.nat && nationById(info.nat) ? `${nationName(info.nat, lang())} · ${L.playerSub}` : L.playerSub, opts, x, y); // 98차: 그 사람의 국적
}
// ───────── 122차 소매치기 ─────────
/** NPC(현실 행인 · 지옥 영혼 · 장사꾼)의 주머니: 기본 10% · 도벽 20%. 시도마다 악행 (성공 · 실패 모두) */
function pickNpc(hell: boolean): { ok: boolean; line: string } {
  const TT = TRAIT_TX[lang()];
  recordDeed('pickpocket');
  const ok = Math.random() < pickChance(trait());
  if (!ok) { save(state); return { ok: false, line: hell ? TT.pickFailHell : TT.pickFail }; }
  if (hell) {
    const f = hellState().floor ?? 1, n = Math.max(1, Math.round((4 + Math.random() * 26) * (1 + (f - 1) * 0.35))); // 깊은 층의 영혼일수록 조금 더 지녔다
    hellState().notes += n; ecoLog('earn', 'theft', n, true);
    save(state); renderHud();
    return { ok: true, line: TT.pickOkHell.replace('{n}', n.toLocaleString('en-US')) };
  }
  const n = Math.round(20 + Math.random() * Math.random() * 380); // 바트 셈: 대개 잔돈, 가끔 두툼한 지갑
  state.wallet = (state.wallet ?? 0) + n; ecoLog('earn', 'theft', n);
  save(state); renderHud();
  return { ok: true, line: withItem(TT.pickOk, moneyText(n)) };
}
/** 사람끼리: 손이 닿는 곳에서만 · 한 사람에게 1분에 한 번. 성공하면 그 사람 기기가 제 주머니의 약 1%를 떼어 보낸다 */
const pickTried = new Map<string, number>();
const pickWait = new Map<string, string>();
function pickPeer(id: string, name: string) {
  const TT = TRAIT_TX[lang()];
  if (!world || (realm() !== 'real' && realm() !== 'hell')) return;
  const where = world.remotePickable(id);
  if (where === 'safe') { toast(TT.pickNoHere); return; }
  if (where === 'far') { toast(TT.pickFar); return; }
  if (Date.now() - (pickTried.get(id) ?? 0) < 60_000) { toast(TT.pickCool); return; }
  pickTried.set(id, Date.now());
  recordDeed('pickpocket');
  const ok = Math.random() < pickChance(trait());
  world.pickCrime(!ok);
  net.sendPick(id, ok);
  if (!ok) { toast(TT.pickFail, 'evil'); save(state); return; }
  pickWait.set(id, name);
  toast(TT.pickPeer.replace('{name}', name));
  setTimeout(() => { if (pickWait.delete(id)) toast(TT.pickPeerNone.replace('{name}', name)); }, 6000); // 답이 없으면 (그 사람이 떠났거나 빈 주머니)
  save(state);
}
net.setPickHooks({
  // 털렸다: 손에 든 돈의 1% (현실 지갑 · 지옥 노전) — 천국 · 경계에선 털리지 않는다
  picked(from, ok) {
    if (!world || !world.hasRemote(from)) return;
    const r = realm(); if (r !== 'real' && r !== 'hell') return;
    const TT = TRAIT_TX[lang()], nm = world.remoteName(from) || t().guestName;
    world.pickedBy(from);
    if (!ok) { toast(TT.pickVictimTry.replace('{name}이(가)', nm + iGa(nm)).replace('{name}', nm), 'evil'); return; }
    const hell = r === 'hell', hand = hell ? hellState().notes : state.wallet ?? 0;
    const n = hell ? Math.floor(hand * 0.01) : Math.floor(hand * 0.01 * 100) / 100;
    if (n > 0) {
      if (hell) { hellState().notes -= n; ecoLog('spend', 'theft', n, true); } else { state.wallet = hand - n; ecoLog('spend', 'theft', n); }
      save(state); renderHud();
      toast(withItem(TT.pickVictim.replace('{name}', nm), hell ? TT.obol.replace('{n}', n.toLocaleString('en-US')) : moneyText(n)), 'evil');
    }
    net.sendPickPaid(from, n, hell);
  },
  paid(from, n, hell) {
    const name = pickWait.get(from); if (name === undefined) return;
    pickWait.delete(from);
    const TT = TRAIT_TX[lang()];
    if (!(n > 0) || hell !== inHell()) { toast(TT.pickPeerNone.replace('{name}', name)); return; }
    const got = Math.min(n, 1e7);
    if (hell) { hellState().notes += got; ecoLog('earn', 'theft', got, true); } else { state.wallet = (state.wallet ?? 0) + got; ecoLog('earn', 'theft', got); }
    save(state); renderHud();
    toast(withItem(TT.pickPeerOk.replace('{name}', name), hell ? TT.obol.replace('{n}', got.toLocaleString('en-US')) : moneyText(got)), 'evil');
  },
});
/**
 * 130차 채널 잠금: 층주 · 필드 보스의 몫은 한 주기에 한 번. 한 판(한 채널)에서 몫을 받으면 그 보스가 다시 나오기까지는
 * 다른 채널로 옮겨 같은 보스를 잡아도 경험치 · 노전 · 물건이 없다 (같은 판의 더미는 그대로 줍는다 — kid가 같다)
 */
function bossLockUntil(b: string): number {
  if (b.startsWith('boss:')) return Date.now() + (BOSS_BACK_S - 60) * 1000; // 층주: 엘리베이터로 다시 오기 조금 전까지
  if (b.startsWith('judge:')) return Date.now() + (60 * 60 - 60) * 1000; // 141차 법관: 다시 법정에 서기(한 시간) 조금 전까지
  const k = b.slice(3);
  if (FB_REAL[k]) return Date.now() + Math.max(60000, FB_REAL[k].every - 60000); // 현실 필드 보스: 다시 나올 수 있기 조금 전까지
  const d = new Date(); d.setUTCHours(24, 0, 0, 0); return d.getTime(); // 지옥 필드 보스: 하루 한 번 (today()와 같은 날짜 경계까지)
}
const bossToldKid = new Set<string>();
function bossClaim(b: string, kid: string, peek: boolean): boolean {
  const L = (state.bossLock ??= {});
  const now = Date.now();
  for (const k of Object.keys(L)) if (L[k].until <= now) delete L[k];
  const cur = L[b];
  if (cur && cur.kid !== kid) {
    if (!peek && !bossToldKid.has(kid)) {
      bossToldKid.add(kid);
      const X = X130[lang()], key = b.slice(b.indexOf(':') + 1);
      const name = b.startsWith('boss:') ? X.floorBossWord.replace('{n}', key) : b.startsWith('judge:') ? X141[lang()].hardenName : (t().fbName as Record<string, string>)[key] ?? key; // 141차 법관
      toast(X.bossNoReward.replace('{boss}', name), 'evil');
    }
    return false;
  }
  if (!peek && !cur) { L[b] = { until: bossLockUntil(b), kid }; save(state); }
  return true;
}
function bossLockNote(w: WorldScene) {
  const L0 = state.bossLock ?? {}, now = Date.now(), X = X130[lang()];
  const f = inHell() ? hellState().floor : 0;
  for (const [b, v] of Object.entries(L0)) {
    if (v.until <= now) continue;
    const key = b.slice(b.indexOf(':') + 1);
    const here = b.startsWith('boss:') ? f > 0 && key === String(f) : inHell() ? FIELD_BOSS[f] === key : !!FB_REAL[key]?.zones.includes(w.zone.id);
    if (!here) continue;
    const name = b.startsWith('boss:') ? X.floorBossWord.replace('{n}', key) : (t().fbName as Record<string, string>)[key] ?? key;
    toast(X.bossLockNote.replace('{boss}', name).replace('{m}', String(Math.max(1, Math.ceil((v.until - now) / 60000)))));
    return;
  }
}
/** 130차: 프로필은 누르자마자 — 아는 것(이름)으로 먼저 열고, 받아 오면 채운다 · 2분 동안은 받아 둔 것을 바로 */
const profCache = new Map<string, { at: number; p: Parameters<typeof profileCard>[0] }>();
async function showProfile(username: string) {
  const L = t();
  const c0 = profCache.get(username);
  const rw = world?.remoteInfoOf(username);
  // 161차 생애 단계 · 나이: 같은 곳에 있는 사람이 보낸 몸의 나이 (현실에서만 · 내 카드는 내 몸) — 받아 둔 카드에도 지금 나이를 붙인다
  const mine = net.account()?.username === username;
  const age = mine ? (realm() === 'real' && state.look ? ageNow() ?? undefined : undefined) : realm() === 'real' ? rw?.age : undefined;
  if (c0 && Date.now() - c0.at < 120000) { profileCard({ ...c0.p, age }); return; }
  profileCard({ username, name: rw?.nick || username, rank: rw?.lv ?? 0, intro: X130[lang()].profLoading, contact: '', title: '', link: '', theme: 'gold', frame: 'plain', loading: true, age });
  const p = await net.getProfile(username);
  const open = document.querySelector('.prof-card') as HTMLElement | null;
  if (!p) { if (open?.dataset.user === username) open.remove(); toast(L.errNet); return; }
  const card = { username: p.username, name: p.name || p.username, rank: p.rank, intro: p.intro ?? '', contact: p.contact ?? '', title: p.title ?? '', link: p.link ?? '', theme: p.theme || 'gold', frame: p.frame || 'plain' };
  profCache.set(username, { at: Date.now(), p: card });
  if (open?.dataset.user === username) profileCard({ ...card, age }); // 그새 닫았으면 다시 열지 않는다
}
// ───────────────────────── 47차 프로필 카드 · 홍보 말풍선 ─────────────────────────
const PROF_THEMES = ['gold', 'rose', 'sky', 'ink', 'jade', 'violet'];
const PROF_FRAMES = ['plain', 'wing', 'thorn', 'cloud', 'chain'];
/** 내 소개 글 (홍보 말풍선에 쓴다) */
let myIntro = '';
const promoOn = () => lsGet('heavensmanual.promo') === '1';
function profileCard(p: { username: string; name: string; rank: number; intro: string; contact: string; title: string; link: string; theme: string; frame: string; loading?: boolean; age?: number }) {
  const L = t();
  document.querySelector('.prof-card')?.remove();
  const el = document.createElement('div');
  el.dataset.user = p.username;
  el.className = `prof-card th-${PROF_THEMES.includes(p.theme) ? p.theme : 'gold'} fr-${PROF_FRAMES.includes(p.frame) ? p.frame : 'plain'}`;
  if (p.loading) el.classList.add('loading'); // 132차: className을 정한 뒤에 (먼저 붙이면 지워져 숨 쉬는 표시가 안 보였다)
  el.innerHTML = `<div class="pc-in"><button class="menu-close">✕</button><div class="pc-orn"></div><p class="pc-title"></p><h3 class="pc-name"></h3><p class="pc-rank"></p><p class="pc-guild" hidden></p><p class="pc-intro"></p><p class="pc-contact"></p><a class="pc-link primary" target="_blank" rel="noopener noreferrer nofollow"></a></div>`;
  const q = <T extends Element>(s: string) => el.querySelector(s) as T;
  q<HTMLElement>('.pc-title').textContent = p.title; q<HTMLElement>('.pc-title').hidden = !p.title;
  q<HTMLElement>('.pc-name').textContent = p.name;
  q<HTMLElement>('.pc-rank').textContent = p.rank > 0 ? `${L.rank} ${p.rank}` : '';
  if (typeof p.age === 'number' && p.age >= 0) { // 161차 생애 단계 · 나이 (영혼 창과 같은 꼬리표)
    const X8 = X158[lang()], tag = document.createElement('span');
    tag.className = `life-tag st-${stageOf(p.age)}`; tag.textContent = X8.ageTag.replace('{s}', X8.stage[stageOf(p.age)]).replace('{n}', String(p.age)); tag.title = X8.ageTip;
    q<HTMLElement>('.pc-rank').appendChild(tag);
  }
  if (!p.loading) void net.guildOf(p.username).then((g) => { const pg = el.querySelector('.pc-guild') as HTMLElement | null; if (!g || !pg) return; pg.innerHTML = ''; const sp = document.createElement('span'); sp.textContent = `${g.name} · ${L.guildRole[g.role]}`; pg.append(drawEmblem(g.emblem, 20), sp); pg.hidden = false; }); // 60차 3단계 길드
  q<HTMLElement>('.pc-intro').textContent = p.intro || L.noIntro;
  q<HTMLElement>('.pc-contact').textContent = p.contact; q<HTMLElement>('.pc-contact').hidden = !p.contact;
  const a = q<HTMLAnchorElement>('.pc-link');
  const ok = /^https?:\/\/\S+$/i.test(p.link);
  a.hidden = !ok;
  if (ok) { a.href = p.link; a.textContent = L.profVisit.replace('{host}', (() => { try { return new URL(p.link).host; } catch { return p.link; } })()); }
  // 132차: 화면을 덮지 않는 작은 카드 — 바깥을 누르면 닫히고 그 누름은 그대로 게임에 간다 · 싸움이 붙으면 스스로 닫힌다
  let off: ((e: PointerEvent) => void) | null = null, tick = 0;
  const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); }; // PC: Esc로 닫는다
  const close = () => { el.remove(); if (off) document.removeEventListener('pointerdown', off, true); off = null; document.removeEventListener('keydown', esc); clearInterval(tick); };
  document.addEventListener('keydown', esc);
  q<HTMLButtonElement>('.menu-close').onclick = close;
  document.body.appendChild(el);
  setTimeout(() => {
    if (!el.isConnected) return;
    off = (e: PointerEvent) => { if (!el.isConnected || !el.contains(e.target as Node)) close(); };
    document.addEventListener('pointerdown', off, true);
  }, 0);
  tick = window.setInterval(() => { if (!el.isConnected || (world && world.talkLock() > 0)) close(); }, 400);
}
/** 내 머리 위 홍보 말풍선 켜고 끄기 (다른 사람에게는 접속 정보로 함께 간다) */
function applyPromo() { const acc = net.account(); world?.setMyPromo(acc && promoOn() && myIntro ? myIntro.slice(0, 60) : null, acc?.username ?? ''); }
if (net.account()) void net.loadServer().then((r) => { if (r) { myIntro = r.profile?.intro ?? ''; applyPromo(); } });
/** 홍보 말풍선을 누르면 그 사람의 프로필 (내 것이면 내 프로필) */
function promoTap(username: string) { if (username) void showProfile(username); }
function reportMenu(username: string, x: number, y: number) {
  const L = t();
  openTargetMenu(L.report, username, L.reportReasons.map((r) => ({ label: r, act: async () => toast((await net.report(username, r)) ? L.reported : L.errNet) })), x, y);
}

// ───────────────────────── 이 세상에서 살기 (가입 · 로그인) ─────────────────────────
let installEvt: (Event & { prompt(): Promise<void> }) | null = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e as Event & { prompt(): Promise<void> }; });
const standalone = () => window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;

function openSignup(tab: 'signup' | 'login' | 'forgot') {
  document.querySelector('.signup')?.remove();
  closeMenus();
  const L = t();
  const el = document.createElement('div');
  el.className = 'signup';
  el.innerHTML = `<div class="signup-box">
    <div class="tabs"><button data-t="signup"></button><button data-t="login"></button></div>
    <h2></h2><p class="sub"></p>
    <label><span class="l-id"></span><input class="id" inputmode="email" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="16"><small class="r-id"></small><small class="f-err e-id"></small></label>
    <label class="pw-row"><span class="l-pw"></span><input class="pw" type="password" autocomplete="new-password" maxlength="72"><small class="r-pw"></small><small class="f-err e-pw"></small></label>
    <label class="pw2-row"><span class="l-pw2"></span><input class="pw2" type="password" autocomplete="new-password" maxlength="72"><small class="f-err e-pw2"></small></label>
    <p class="err"></p><button class="forgot linkish"></button>
    <div class="row"><button class="go primary"></button><button class="cancel"></button></div>
    <div class="refuse-row"><button class="refuse"></button><small class="refuse-sub"></small></div></div>`;
  const q = <T extends Element>(s: string) => el.querySelector(s) as T;
  // 31차: 살기로 결정 ↔ 살지 않기로 결정 (지옥 3층에서 시작 · 염소대왕을 만난다). 현실에서 사는 중일 때만
  const refuse = q<HTMLButtonElement>('.refuse');
  refuse.textContent = L.refuseLive; q<HTMLElement>('.refuse-sub').textContent = L.refuseSub;
  if (realm() !== 'real') q<HTMLElement>('.refuse-row').remove();
  refuse.onclick = async () => {
    if (!(await confirmBox(L.refuseAsk, L.refuseGo))) return;
    el.remove();
    fallToGoat('chose');
  };
  const [tSign, tLogin] = el.querySelectorAll('.tabs button') as NodeListOf<HTMLButtonElement>;
  tSign.textContent = L.signupTab; tLogin.textContent = L.loginTab;
  q<HTMLElement>('.l-id').textContent = L.idLabel; q<HTMLElement>('.l-pw').textContent = L.pwLabel; q<HTMLElement>('.l-pw2').textContent = L.pw2Label;
  q<HTMLElement>('.r-id').textContent = L.idRule; q<HTMLElement>('.r-pw').textContent = L.pwRule;
  q<HTMLButtonElement>('.cancel').textContent = L.later;
  const setTab = (tb: 'signup' | 'login' | 'forgot') => {
    tab = tb;
    el.dataset.tab = tb;
    q<HTMLElement>('h2').textContent = tb === 'signup' ? L.signupTitle : tb === 'forgot' ? L.forgot : L.loginTab;
    q<HTMLElement>('h2').hidden = tb === 'login'; // 89차: 로그인은 위 탭 이름과 같은 제목이 두 번 보였다
    q<HTMLElement>('.sub').textContent = tb === 'signup' ? L.signupSub : tb === 'forgot' ? L.forgotSub : '';
    q<HTMLButtonElement>('.go').textContent = tb === 'signup' ? L.signup : tb === 'forgot' ? L.forgotBtn : L.login;
    q<HTMLElement>('.err').textContent = '';
    q<HTMLElement>('.err').classList.remove('info');
    tSign.classList.toggle('on', tb === 'signup'); tLogin.classList.toggle('on', tb !== 'signup');
  };
  q<HTMLButtonElement>('.forgot').textContent = L.forgot;
  q<HTMLButtonElement>('.forgot').onclick = () => setTab('forgot');
  tSign.onclick = () => setTab('signup');
  tLogin.onclick = () => setTab('login');
  q<HTMLButtonElement>('.cancel').onclick = () => el.remove();
  const go = q<HTMLButtonElement>('.go');
  // 문제가 있는 칸 바로 아래에 빨갛게 (예전엔 맨 아래 한 줄이라 비밀번호 문제처럼 보였다)
  const fieldErr = (f: 'id' | 'pw' | 'pw2' | null, msg = '') => {
    for (const k of ['id', 'pw', 'pw2'] as const) {
      q<HTMLElement>(`.e-${k}`).textContent = k === f ? msg : '';
      q<HTMLInputElement>(`.${k}`).classList.toggle('bad', k === f);
    }
    q<HTMLElement>('.err').textContent = '';
  };
  const idIn = q<HTMLInputElement>('.id');
  idIn.addEventListener('input', () => {
    const v = idIn.value.trim().toLowerCase();
    fieldErr(/^[a-z0-9_]*$/.test(v) ? null : 'id', L.idBadChar);
  });
  go.onclick = async () => {
    const id = idIn.value.trim().toLowerCase(), pw = q<HTMLInputElement>('.pw').value, pw2 = q<HTMLInputElement>('.pw2').value;
    const err = q<HTMLElement>('.err');
    fieldErr(null);
    // 아이디: 영어·숫자 (대문자는 소문자로 바꿔 받는다 · 밑줄 _ 은 받아 주지만 안내하지 않는다)
    if (!/^[a-z0-9_]*$/.test(id)) { fieldErr('id', L.idBadChar); idIn.focus(); return; }
    if (id.length < 4 || id.length > 16) { fieldErr('id', L.idBadLen); idIn.focus(); return; }
    if (tab === 'forgot') {
      go.disabled = true;
      const r = await net.requestReset(id, lang());
      go.disabled = false;
      err.classList.add('info');
      err.textContent = r.ok ? L.forgotSent : r.error === 'wait' ? L.forgotWait : L.errNet;
      return;
    }
    if (tab === 'signup' && isNpcName(id)) { fieldErr('id', L.idNpc); idIn.focus(); return; } // 123차: 게임 속 인물의 이름은 아이디로 못 쓴다
    if (pw.length < 6) { fieldErr('pw', L.pwRule); return; }
    if (tab === 'signup' && pw !== pw2) { fieldErr('pw2', L.pwMismatch); return; }
    go.disabled = true;
    if (tab === 'signup') {
      const r = await net.register(id, pw, state);
      go.disabled = false;
      if ('token' in r && r.token) { try { localStorage.setItem(LAST_ACC, id); } catch { /* 무시 */ } void net.claim().then(() => net.pushSave(state, true)); el.remove(); welcome(id); renderHud(); }
      else {
        const e = 'error' in r ? r.error : 'net';
        if (e === 'taken') fieldErr('id', L.errTaken);
        else if (e === 'bad_id') fieldErr('id', L.idBadChar);
        else if (e === 'reserved') fieldErr('id', L.idNpc);
        else if (e === 'bad_pw') fieldErr('pw', L.pwRule);
        else err.textContent = L.errNet;
      }
    } else {
      // 122차 후속(계정이 섞인 사고): 로그인 응답으로 계정이 바뀌는 순간부터 고를 때까지 — 이 기기의 삶을 새 계정에 올리지 않는다
      net.holdPush(true);
      const r = await net.login(id, pw);
      go.disabled = false;
      if ('token' in r && r.token) {
        // 서버에 남은 삶이 있으면 그것을 이어서 한다. 40차: 이 기기에도 (같은 계정이거나 손님으로) 살던 삶이 있으면 어느 쪽인지 묻는다
        const server = r.save && typeof r.save === 'object' ? (r.save as typeof state) : null;
        let last = '';
        try { last = localStorage.getItem(LAST_ACC) ?? ''; } catch { /* 무시 */ }
        const other = !!last && last !== id; // 이 기기의 삶은 다른 계정의 것 — 이 계정에 절대 올리지 않는다
        let keepDevice = !server && !other;
        if (server && !other && livedIn(state)) keepDevice = (await chooseLife(id, lifeLine(server), lifeLine(state))) === 'dev';
        try { localStorage.setItem(LAST_ACC, id); } catch { /* 무시 */ }
        if (!keepDevice) {
          // 계정의 삶(없으면 새 삶)으로 다시 연다 — 다시 여는 사이(화면 가림 저장 · 20초 저장) 지금 몸이 그 삶을 덮어쓰지 않게 저장 · 올리기를 먼저 멈춘다
          net.freezePush();
          save(server ?? ({ visits: 0, lang: state.lang, openingSeen: true } as typeof state));
          freezeSaves();
          if (server) try { sessionStorage.setItem(LOGIN_NOTE, JSON.stringify({ id, line: lifeLine(server) })); } catch { /* 무시 */ }
          location.reload();
          return;
        }
        net.holdPush(false);
        await net.claim(); await net.pushSave(state, true); // 101차 후속: 이 기기의 삶으로 이어 간다 — 먼저 자리를 잡는다
        el.remove(); welcome(id); renderHud();
      } else { net.holdPush(false); err.textContent = 'error' in r && r.error === 'bad' ? L.errBad : L.errNet; }
    }
  };
  setTab(tab);
  document.body.appendChild(el);
  q<HTMLInputElement>('.id').focus();
}
// ───────────────────────── 40차: 어느 삶을 이어갈까 (로그인할 때) ─────────────────────────
const LAST_ACC = 'heavensmanual.lastacc'; // 이 기기의 삶이 마지막으로 어느 계정 것이었는지
const LOGIN_NOTE = 'heavensmanual.loginnote';
/** 한 삶의 요약: 영격 · 있는 곳 */
function lifeLine(s: Partial<typeof state>): string {
  const L = t(), W = L.lifeWhere, r = s.realm ?? 'real';
  const where = r === 'hell' ? W.hell.replace('{n}', String(s.hell?.floor ?? 1)) : r === 'heaven' ? W.heaven : r === 'border' ? W.border : s.region === 'seoul' ? W.seoul : s.region === 'hk' ? W.hk : s.region === 'paris' ? W.paris : W.bkk;
  return L.lifeLine.replace('{r}', String(s.soul?.rank ?? 1)).replace('{w}', where);
}
/** 이 기기에서 조금이라도 살았는가 (막 들어온 우주새 손님이 아닌가) */
function livedIn(s: Partial<typeof state>): boolean {
  return (s.soul?.rank ?? 1) > 1 || (s.soul?.exp ?? 0) > 0 || (s.visits ?? 0) > 0 || (s.wallet ?? 0) > 0 || Object.values(s.bag ?? {}).some((n) => n > 0) || (!!s.realm && s.realm !== 'real');
}
/** 계정의 삶과 이 기기의 삶 가운데 고르기 — 바깥을 누르면 계정의 삶 (덮어쓰기는 반드시 단추로) */
function chooseLife(id: string, acc: string, dev: string): Promise<'acc' | 'dev'> {
  const L = t();
  return new Promise((resolve) => {
    const wrap = document.createElement('div');
    wrap.className = 'qty-overlay life-overlay';
    const box = document.createElement('div');
    box.className = 'shop-menu qty-panel life-pick';
    const p = document.createElement('p'); p.className = 'qty-ask'; p.textContent = L.lifeAsk;
    const done = (v: 'acc' | 'dev') => { wrap.remove(); resolve(v); };
    const opt = (cls: string, title: string, line: string, v: 'acc' | 'dev') => {
      const b = document.createElement('button'); b.className = cls;
      const bt = document.createElement('b'); bt.textContent = title;
      const sm = document.createElement('small'); sm.textContent = line;
      b.append(bt, sm); b.onclick = () => done(v);
      return b;
    };
    const col = document.createElement('div'); col.className = 'life-col';
    col.append(opt('q-go', L.lifeAcc.replace('{id}', id), acc, 'acc'), opt('', L.lifeDev, dev, 'dev'));
    wrap.onpointerdown = (e) => { if (e.target === wrap) done('acc'); };
    box.append(p, col); wrap.appendChild(box);
    document.body.appendChild(wrap);
  });
}

/** 가입을 마친 뒤: 환영 + 홈 화면 설치 */
function welcome(id: string) {
  const L = t();
  const el = document.createElement('div');
  el.className = 'signup';
  el.innerHTML = `<div class="signup-box"><h2></h2><p class="sub"></p><p class="ios"></p><div class="row"><button class="inst primary"></button><button class="ok"></button></div></div>`;
  el.querySelector('h2')!.textContent = L.signupTitle;
  el.querySelector('.sub')!.textContent = L.welcome.replace('{id}', id);
  const inst = el.querySelector('.inst') as HTMLButtonElement, ok = el.querySelector('.ok') as HTMLButtonElement;
  inst.textContent = L.install; ok.textContent = L.close;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  if (standalone()) inst.hidden = true;
  else if (!installEvt && ios) { inst.hidden = true; el.querySelector('.ios')!.textContent = L.installIos; }
  else if (!installEvt) inst.hidden = true;
  inst.onclick = async () => { if (installEvt) { await installEvt.prompt(); installEvt = null; inst.textContent = L.installed; inst.disabled = true; } };
  ok.onclick = () => el.remove();
  document.body.appendChild(el);
}

// ───────────────────────── 미스 황의 전화 (비회원, 처음 거리로 나선 뒤 5분) ─────────────────────────
const CALL_AFTER = params.has('call') ? 5 : 300;
// 48차: 그 뒤로는 한 시간에 한 번 — 현실 · 지옥은 전화, 천국은 황색날개가 직접 (회원에게도, 하는 말이 다르다)
const CONTACT_EVERY = params.has('call') ? 25 : 3600;
setInterval(() => {
  const r = realm();
  if (scene !== 'world' || document.hidden || (r !== 'real' && r !== 'hell' && r !== 'heaven')) return;
  if (r === 'real' && !net.account() && !state.called) {
    if (busy || dlg.isOpen) return;
    state.streetSecs = (state.streetSecs ?? 0) + 1; // 61차 후속: 첫 전화도 접속 10분 뒤의 한 번(sessionRing)으로 합쳤다
    return;
  }
  state.contactSecs = (state.contactSecs ?? 0) + 1;
  if (state.contactSecs < CONTACT_EVERY || !contactOk()) return; // 한가해질 때까지 미룬다
  state.contactSecs = 0; save(state);
  if (r === 'heaven') void ywDropIn(); // 61차 후속: 현실 · 지옥의 정기 전화는 그만 — 전화는 접속 10분 뒤 한 번만 (아래 sessionRing)
}, 1000);
function phoneCall(kind: 'first' | 'real' | 'hell' = 'first') {
  const L = t();
  const member = !!net.account(), hellCall = kind === 'hell';
  const who = hellCall ? L.hwanghon : L.clerk, face = hellCall ? 'hwanghon' : 'miss-hwang';
  const el = document.createElement('div');
  el.className = 'phone';
  el.innerHTML = `<div class="phone-box"><div class="ring">📱</div><b></b><span></span><div class="row"><button class="ans primary"></button><button class="dec"></button></div></div>`;
  el.querySelector('b')!.textContent = who;
  el.querySelector('span')!.textContent = L.ring;
  const ans = el.querySelector('.ans') as HTMLButtonElement, dec = el.querySelector('.dec') as HTMLButtonElement;
  ans.textContent = L.answer; dec.textContent = L.decline;
  try { navigator.vibrate?.([300, 200, 300, 200, 300]); } catch { /* 무시 */ }
  ans.onclick = async () => {
    el.remove();
    busy = true;
    dlg.open({ name: who, portrait: face });
    { // 54차: 거절한 횟수만큼 말투가 바뀐다 (받으면 반쯤 풀린다)
      const nd = state.callDeclined ?? 0, tier = nd >= 10 ? 3 : nd >= 5 ? 2 : nd >= 2 ? 1 : 0;
      if (tier && kind !== 'first') await dlg.say(pick((hellCall ? [L.declineHell1, L.declineHell2, L.declineHell3] : [L.decline1, L.decline2, L.decline3])[tier - 1]).replace('{n}', String(nd)));
      state.callDeclined = Math.floor(nd / 2); save(state);
    }
    if (kind === 'first') {
      await dlg.say(L.callLine);
      const yes = await dlg.choose([L.yes, L.no]);
      dlg.close(); busy = false;
      if (yes === 0) openSignup('signup');
      return;
    }
    if (member) { // 48차: 회원에게는 그냥 목소리 — 이유 없는 전화
      await dlg.say(pick([...L.callMember, ...(hellCall ? L.callMemberHell : [])]));
      if (Math.random() < 0.4) await dlg.say(pick(L.callHangup));
      dlg.close(); busy = false;
      return;
    }
    await dlg.say(pick([...L.cbLines, ...(hellCall ? L.cbHell : L.cbReal)]));
    const c = await dlg.choose([L.cbLive, L.cbHangUp]);
    if (c === 0) { await dlg.say(pick(L.cbYes)); dlg.close(); busy = false; openSignup('signup'); return; }
    await dlg.say(pick(L.cbNo));
    dlg.close(); busy = false;
  };
  dec.onclick = () => { el.remove(); state.callDeclined = (state.callDeclined ?? 0) + 1; save(state); if (kind !== 'first' && (state.callDeclined ?? 0) >= 10) toast(pick(t().declineToast3)); else if (kind !== 'first' && Math.random() < 0.5) toast(pick(t().callMissed)); }; // 54차 거절 횟수
  document.body.appendChild(el);
}

// ───────────────────────── 52차 휴대전화: 천국 · 현실 · 지옥 모두 휴대전화가 있다 ─────────────────────────
type PhoneWho = 'ujusae' | 'goatking' | 'noeul' | 'yellowwing' | 'yunae' | 'grete';
let phoneUnread = 0;
/** 목록: 처음엔 우주새 상점 하나 — 지옥에 다녀오면 염소대왕, 천국에 다녀오면 노을 · 황색날개, 유내를 만난 뒤에는 유내 */
function phoneContacts(): PhoneWho[] {
  const c: PhoneWho[] = ['ujusae'];
  const fg = state.phone?.forgot; // 156차(3): 다시 태어나면 미스 황 하나로 — 다시 만나야 다시 생긴다
  if (state.hell && !fg?.gk) c.push('goatking');
  if (state.heaven && !fg?.hv) c.push('noeul', 'yellowwing');
  if (state.phone?.yunae) c.push('yunae');
  if (state.phone?.grete) c.push('grete'); // 61차 후속: 염소대왕의 몸종 (지옥에서만 닿는다)
  return c;
}
function phoneName(who: PhoneWho) { const L = t(); return who === 'ujusae' && inHell() ? L.phoneWho.yuhwang : L.phoneWho[who]; }
/** 61차 후속: 전화 속 말의 빈칸 — {ff} 반딧불이가 떠 있는 층 · {gk} 염소대왕이 도는 층 · {n}/{name} 염소대왕의 층 이름 */
function phoneFill(line: string) {
  const ff = fireflyFloor(), gk = gkPatrolFloor();
  return line.replace(/\{ff\}/g, String(ff)).replace(/\{ffname\}/g, floorDef(ff).name[lang()]).replace(/\{gk\}/g, String(gk)).replace(/\{n\}/g, String(gk)).replace(/\{name\}/g, floorDef(gk).name[lang()]);
}
const phoneFace = (who: PhoneWho) => who === 'goatking' ? 'goat-king' : who === 'yellowwing' ? 'yellow-wing' : who === 'noeul' ? 'noeul' : who === 'grete' ? 'grete' : inHell() ? 'hwanghon' : 'miss-hwang';
/** 전화 화면 한 장 (이름 · 한 줄 · 끊기) */
function phoneScreen(name: string, text: string, wait = 0): Promise<void> {
  return new Promise((res) => {
    const L = t();
    const el = document.createElement('div');
    el.className = 'phone';
    el.innerHTML = `<div class="phone-box"><div class="ring">📱</div><b></b><span></span><div class="row"><button class="dec"></button></div></div>`;
    el.querySelector('b')!.textContent = name;
    const sp = el.querySelector('span')!;
    const btn = el.querySelector('.dec') as HTMLButtonElement;
    btn.textContent = L.phoneHang;
    const done = () => { el.remove(); res(); };
    btn.onclick = done;
    document.body.appendChild(el);
    if (wait) { sp.textContent = L.phoneRinging; btn.disabled = true; setTimeout(() => { sp.textContent = text; btn.disabled = false; }, wait); }
    else sp.textContent = text;
  });
}
const ringFor = () => new Promise<void>((r) => { const L = t(); const el = document.createElement('div'); el.className = 'phone'; el.innerHTML = `<div class="phone-box"><div class="ring">📱</div><span></span></div>`; el.querySelector('span')!.textContent = L.phoneRinging; document.body.appendChild(el); setTimeout(() => { el.remove(); r(); }, 1500); });
/** 전화 걸기: 그 사람이 사는 세계에서만 닿는다 (우주새는 어디서나). 하루에 한 번만 받아 준다 */
async function phoneCallOut(who: PhoneWho) {
  if (busy || dlg.isOpen) return;
  const L = t(), r = realm(), name = phoneName(who);
  document.querySelector('.bag-panel')?.remove();
  if (who === 'yunae') { await phoneScreen(name, L.phoneNoNumber, 1500); return; }
  const here = who === 'ujusae' || (who === 'goatking' || who === 'grete' ? r === 'hell' : r === 'heaven');
  if (!here) { await phoneScreen(name, L.phoneNoSignal, 1500); return; }
  if ((who === 'noeul' || who === 'yellowwing') && world?.nearKind(who, 12)) { toast(L.phoneBeside.replace('{n}', name)); return; }
  const ph = (state.phone ??= {});
  const day = svcDayKey();
  if (ph.day !== day) { ph.day = day; ph.answered = {}; }
  if (ph.answered?.[who]) { await phoneScreen(name, pick(L.phoneNoAnswer), 2200); return; }
  (ph.answered ??= {})[who] = 1; save(state);
  if (who === 'noeul') { await phoneScreen(name, L.phoneNoeulNo, 2600); world?.noeulCome(); return; } // 받지 않는다 — 그런데 곁으로 내려앉는다
  busy = true;
  await ringFor();
  dlg.open({ name, portrait: phoneFace(who) });
  if (who === 'ujusae') { await dlg.say(pick(inHell() ? L.phoneShopHell : L.phoneShop)); await dlg.say(L.phoneHungUp); }
  else if (who === 'goatking') { await dlg.say(pick(L.phoneGoat)); await dlg.say(phoneFill(pick(L.phoneGkPatrol))); await dlg.say(L.phoneHungUp); } // 61차 후속: 어느 층을 도는지 말해 준다
  else if (who === 'grete') { await dlg.say(phoneFill(pick(L.phoneGreteOut))); await dlg.say(L.phoneHungUp); }
  else { await dlg.say(pick(L.phoneYw)); }
  dlg.close(); busy = false;
  if (who === 'yellowwing') world?.ywCome(); // 곧 갈게요 — 곁으로 날아온다
}
/** 인물이 거는 전화 (지옥: 염소대왕) */
function npcCall(who: 'goatking') {
  const L = t(), name = phoneName(who);
  const el = document.createElement('div');
  el.className = 'phone';
  el.innerHTML = `<div class="phone-box"><div class="ring">📱</div><b></b><span></span><div class="row"><button class="ans primary"></button><button class="dec"></button></div></div>`;
  el.querySelector('b')!.textContent = name;
  el.querySelector('span')!.textContent = L.ring;
  const ans = el.querySelector('.ans') as HTMLButtonElement, dec = el.querySelector('.dec') as HTMLButtonElement;
  ans.textContent = L.answer; dec.textContent = L.decline;
  try { navigator.vibrate?.([300, 200, 300]); } catch { /* 무시 */ }
  ans.onclick = async () => {
    el.remove(); busy = true;
    dlg.open({ name, portrait: 'goat-king' });
    await dlg.say(pick(L.phoneGoatIn));
    await dlg.say(L.phoneHungUp);
    dlg.close(); busy = false;
  };
  dec.onclick = () => { el.remove(); };
  document.body.appendChild(el);
}
/**
 * 56차: 인물은 문자가 아니라 가끔 전화를 건다 (40~80분에 한 번 · 바쁠 때 · 예배 즈음은 미룬다).
 * 우주새(지옥에선 유황새) · 염소대왕(지옥에서만) · 황색날개 · 노을(천국에서만) — 받으면 한두 마디, 안 받으면 그만
 */
function npcRing() {
  const L = t(), r = realm();
  const cs = phoneContacts().filter((c) => c !== 'yunae' && (c === 'ujusae' || (c === 'goatking' || c === 'grete' ? r === 'hell' : r === 'heaven')));
  if (!cs.length) return;
  const who = pick(cs);
  const name = phoneName(who);
  const pool = (L.phoneRings as Record<string, string[]>)[who === 'ujusae' && inHell() ? 'yuhwang' : who];
  if (!pool?.length) return;
  const el = document.createElement('div');
  el.className = 'phone';
  el.innerHTML = `<div class="phone-box"><div class="ring">📱</div><b></b><span></span><div class="row"><button class="ans primary"></button><button class="dec"></button></div></div>`;
  el.querySelector('b')!.textContent = name;
  el.querySelector('span')!.textContent = L.ring;
  const ans = el.querySelector('.ans') as HTMLButtonElement, dec = el.querySelector('.dec') as HTMLButtonElement;
  ans.textContent = L.answer; dec.textContent = L.decline;
  try { navigator.vibrate?.([300, 200, 300]); } catch { /* 무시 */ }
  const gone = setTimeout(() => el.remove(), 25000); // 한참 안 받으면 끊긴다
  ans.onclick = async () => {
    clearTimeout(gone); el.remove(); busy = true;
    dlg.open({ name, portrait: phoneFace(who) });
    const a = pick(pool);
    await dlg.say(phoneFill(a));
    if (who === 'goatking') await dlg.say(phoneFill(pick(L.phoneGkPatrol))); // 61차 후속: 순찰 중인 층
    else if (Math.random() < 0.35) { const b = pick(pool.filter((x) => x !== a)); if (b) await dlg.say(phoneFill(b)); }
    await dlg.say(L.phoneHungUp);
    dlg.close(); busy = false;
  };
  dec.onclick = () => { clearTimeout(gone); el.remove(); };
  document.body.appendChild(el);
}
/**
 * 61차 후속: 전화는 접속(이 창을 연 때) 뒤 10분 — 거리에서 보낸 시간으로 — 딱 한 번, 연락처 가운데 아무나.
 * 아직 가입하지 않았고 미스 황의 첫 전화를 받은 적이 없으면 그 한 번은 미스 황의 첫 전화
 */
const SESSION_RING_S = params.has('call') ? 20 : 600;
let sessionRingS = 0, sessionRung = false;
/**
 * 103차: 휴대폰에선 앱을 잠깐 내렸다 다시 열면 새로 연 것처럼 다시 불러와져 전화가 또 왔다 — 전화는 이 기기에서 하루 한 번까지,
 * 그나마 그날 올지 말지도 무작위 (열 번에 여섯 · 미스 황의 첫 전화만은 꼭)
 */
const CALL_DAY_KEY = 'heavensmanual.callDay';
function callDay(): { d: string; ring: boolean; done: boolean } {
  const n = new Date(), d = `${n.getFullYear()}-${n.getMonth() + 1}-${n.getDate()}`;
  let v: { d: string; ring: boolean; done: boolean } | null = null;
  try { v = JSON.parse(lsGet(CALL_DAY_KEY) ?? 'null'); } catch { v = null; }
  if (!v || v.d !== d) { v = { d, ring: Math.random() < 0.6, done: false }; lsSet(CALL_DAY_KEY, JSON.stringify(v)); }
  return v;
}
setInterval(() => {
  if (sessionRung || scene !== 'world' || document.hidden) return;
  const r = realm();
  if (r !== 'real' && r !== 'hell' && r !== 'heaven') return;
  if (++sessionRingS < SESSION_RING_S || busy || dlg.isOpen || !contactOk()) return;
  sessionRung = true;
  const first = r === 'real' && !net.account() && !state.called;
  const cd = callDay();
  if (!params.has('call') && (cd.done || (!cd.ring && !first))) return;
  lsSet(CALL_DAY_KEY, JSON.stringify({ ...cd, done: true }));
  if (first) { state.called = true; save(state); phoneCall('first'); return; }
  npcRing();
}, 1000);
// 가입한 사람: 받은 문자 수 (1분마다)
setInterval(async () => { if (!net.account() || document.hidden) return; const n = await net.msgUnread(); if (n !== phoneUnread) { phoneUnread = n; renderHud(); } }, 60000);
/** 124차: 휴대전화의 시각은 지금 있는 도시의 시각 하나로 (위 상태 줄과 문자 시각이 서로 달랐다 — 상태 줄은 방콕, 문자는 기기 시각) */
const phoneTz = () => (state.region === 'seoul' ? 'Asia/Seoul' : state.region === 'hk' ? 'Asia/Hong_Kong' : state.region === 'paris' ? 'Europe/Paris' : 'Asia/Bangkok');
/** 154차: 문자 시각도 게임 시각 — 같은 날이면 시각, 아니면 날 ('7일') */
const phoneTime = (at: number) => { const c = gameClock(at), now = gameClock(); return c.dayIdx === now.dayIdx ? c.label : dayName(c.day, lang()); };
/**
 * 56차 휴대전화 화면: 스마트폰처럼 — 위 상태 줄(시각 · 신호 · 배터리), 아래 두 탭(전화 · 문자).
 * 전화 탭 = 전화번호 목록(누르면 건다) · 문자 탭 = 지난 문자 말풍선(받은 것은 왼쪽 · 보낸 것은 오른쪽), 맨 아래 말풍선 단추를 누르면 쓰기 창
 */
let phoneTab: 'call' | 'text' = 'call';
/** 124차: 문자 탭에서 열어 둔 대화 (상대 열쇠 — 'n:가게 이름' · 'p:아이디') · 없으면 대화 목록 */
let phoneThread: string | null = null;
/** 75차: 연락처 사진으로 쓸 초상 칸 · 확대(%) · 얼굴 자리(가로 %, 세로 %) */
const PHONE_FACE: Record<string, [PortraitSlot, number, number, number]> = {
  ujusae: ['miss-hwang', 330, 48, 13], yuhwang: ['hwanghon', 330, 50, 13], goatking: ['goat-king', 300, 58, 7],
  noeul: ['noeul', 300, 50, 11], yellowwing: ['yellow-wing', 340, 50, 13], yunae: ['yunae', 300, 50, 11], grete: ['grete', 300, 50, 11],
};
function phonePanel(): HTMLElement {
  const freshTexts = new Set((state.phone?.texts ?? []).filter((x) => !x.seen)); // 124차: 열 때 아직 안 읽은 문자 (대화 목록의 파란 점)
  const L = t(), r = realm();
  const wrap = document.createElement('div');
  wrap.className = 'sp-wrap';
  const dev = document.createElement('div'); dev.className = 'sp-phone';
  const bar = document.createElement('div'); bar.className = 'sp-status';
  const clk = cityClock(state.region); // 124차: 지금 도시의 시각 (서울에선 서울 · 홍콩에선 홍콩)
  bar.innerHTML = `<b>${String(clk.h).padStart(2, '0')}:${String(clk.m).padStart(2, '0')}</b><i class="sp-notch"></i><span class="sp-ico"><i class="sig"><i></i><i></i><i></i><i></i></i><i class="bat"><i></i></i></span>`;
  const screen = document.createElement('div'); screen.className = 'sp-screen';
  const tabs = document.createElement('div'); tabs.className = 'sp-tabs';
  const mk = (k: 'call' | 'text', ico: string, label: string) => {
    const b = document.createElement('button'); b.className = 'sp-tab' + (phoneTab === k ? ' on' : '');
    b.innerHTML = `<i>${ico}</i><span></span>`; b.querySelector('span')!.textContent = label;
    b.onclick = () => { phoneTab = k; fill(); for (const x of tabs.children) x.classList.toggle('on', x === b); };
    return b;
  };
  const ICO_CALL = '<svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M6.6 10.8a15.5 15.5 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.6 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.6 3.6a1 1 0 0 1-.25 1z"/></svg>';
  const ICO_TEXT = '<svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H8l-4 4V6a2 2 0 0 1 2-2z"/></svg>';
  tabs.append(mk('call', ICO_CALL, L.phoneTabCall), mk('text', ICO_TEXT, L.phoneTabText));
  const acc = net.account();
  const initial = (n: string) => n.trim().charAt(0) || '·';
  const AV: Record<string, string> = { ujusae: '#c9a23e', yuhwang: '#b8481e', goatking: '#5a3a2a', noeul: '#e88a4a', yellowwing: '#e8c84a', yunae: '#c87a9a' };
  const fill = () => {
    screen.innerHTML = '';
    dev.querySelector('.sp-fab')?.remove();
    dev.classList.remove('in-thread', 'composing'); // 124차
    if (phoneTab === 'call') {
      const h = document.createElement('div'); h.className = 'sp-title'; h.textContent = L.phoneContacts; screen.appendChild(h);
      for (const who of phoneContacts()) {
        const nm = phoneName(who);
        const row = document.createElement('button'); row.className = 'sp-contact';
        // 76차: 받을지 말지는 거는 사람이 모른다 — '어디서나 · 천국에서만' 같은 줄은 없앴다
        row.innerHTML = '<i class="sp-av"></i><span class="sp-cn"><b></b></span><i class="sp-dial"></i>';
        const av = row.querySelector('.sp-av') as HTMLElement; av.textContent = initial(nm); av.style.background = AV[who === 'ujusae' && inHell() ? 'yuhwang' : who] ?? '#6a6a7a';
        // 75차: 연락처 사진 — 그 인물의 초상에서 얼굴만 (그림이 없으면 첫 글자 그대로)
        { const slot = PHONE_FACE[who === 'ujusae' && inHell() ? 'yuhwang' : who];
          if (slot) void portraitUrl(slot[0]).then((u) => { if (!u) return; av.textContent = ''; av.classList.add('photo'); av.style.background = `#2a2a30 url("${u}") ${slot[2]}% ${slot[3]}% / ${slot[1]}% auto no-repeat`; }); }
        row.querySelector('b')!.textContent = nm;
        (row.querySelector('.sp-dial') as HTMLElement).innerHTML = ICO_CALL;
        row.onclick = () => void phoneCallOut(who);
        screen.appendChild(row);
      }
      return;
    }
    // 124차 문자 탭: 진짜 휴대전화처럼 — 대화 목록(상대마다 한 줄 · 마지막 문자 · 시각 · 안 읽은 표시) → 누르면 그 상대와의 대화만.
    //   가게 · 회사에서 온 문자(구인 결과 · 광고 창구)는 답장할 수 없는 번호 · 사람과의 대화는 그 안에서 바로 답장
    //   (예전엔 모든 문자가 한 줄로 섞여, 치과의 불합격 문자 바로 아래에 다른 사람에게 보낸 문자가 이어졌다)
    type TM = { at: number; key: string; who: string; body: string; dir: 'in' | 'out'; unread: boolean };
    const X = X124[lang()];
    const npcRows = (): TM[] => (state.phone?.texts ?? []).map((x) => { const who = L.phoneWho[x.from as keyof typeof L.phoneWho] ?? x.from; return { at: x.at, key: 'n:' + who, who, body: x.body, dir: x.out ? 'out' : 'in', unread: !x.out && freshTexts.has(x) }; }); // 170차 후속: 내가 보낸 휴가 문자는 오른쪽
    const npcMsgs: TM[] = npcRows();
    phoneReload = () => { if (!dev.isConnected || phoneTab !== 'text') { phoneReload = null; return; } npcMsgs.splice(0, npcMsgs.length, ...npcRows()); if (phoneThread) threadView(phoneThread); else listView(); };
    let srvMsgs: TM[] = [];
    let srvReady = !acc;
    const allMsgs = () => [...npcMsgs, ...srvMsgs].sort((a, b) => a.at - b.at);
    const avColor = (k: string) => { let h = 0; for (const ch of k) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return ['#4a6a9a', '#7a4a8a', '#3a7a6a', '#9a5a3a', '#5a7a3a', '#8a3a4a', '#3a5a7a', '#6a6a3a'][h % 8]; };
    const clearScreen = () => screen.querySelectorAll('.sp-log, .sp-thead, .sp-reply, .sp-noreply, .sp-leave, .sp-compose').forEach((x) => x.remove());
    const listView = () => {
      clearScreen();
      dev.classList.remove('in-thread', 'composing');
      const log = document.createElement('div'); log.className = 'sp-log sp-threads'; screen.appendChild(log);
      const by = new Map<string, TM[]>();
      for (const m of allMsgs()) { const a = by.get(m.key); if (a) a.push(m); else by.set(m.key, [m]); }
      const threads = [...by.entries()].sort((a, b) => b[1][b[1].length - 1].at - a[1][a[1].length - 1].at);
      if (!threads.length) { const p = document.createElement('p'); p.className = 'sp-empty'; p.textContent = srvReady ? L.phoneEmpty : L.phoneLoading; log.appendChild(p); return; }
      for (const [key, ms] of threads) {
        const last = ms[ms.length - 1], nm = ms.find((m) => m.dir === 'in')?.who ?? last.who, unread = ms.some((m) => m.unread);
        const row = document.createElement('button'); row.className = 'sp-contact sp-thread' + (unread ? ' unread' : '');
        row.innerHTML = '<i class="sp-av"></i><span class="sp-cn"><span class="sp-tl"><b></b><small></small></span><span class="sp-pv"></span></span>';
        const av = row.querySelector('.sp-av') as HTMLElement; av.textContent = initial(nm); av.style.background = avColor(key);
        row.querySelector('b')!.textContent = nm;
        row.querySelector('.sp-tl small')!.textContent = phoneTime(last.at);
        row.querySelector('.sp-pv')!.textContent = `${last.dir === 'out' ? '↗ ' : ''}${last.body}`;
        row.onclick = () => { phoneThread = key; threadView(key); };
        log.appendChild(row);
      }
    };
    const threadView = (key: string) => {
      clearScreen();
      dev.classList.add('in-thread');
      dev.classList.remove('composing');
      const ms = allMsgs().filter((m) => m.key === key);
      const pl = key.startsWith('p:'), to = pl ? key.slice(2) : '';
      const nm = ms.find((m) => m.dir === 'in')?.who ?? (pl ? to : key.slice(2));
      const head = document.createElement('div'); head.className = 'sp-thead';
      head.innerHTML = '<button class="sp-back" type="button">‹</button><b></b>';
      head.querySelector('b')!.textContent = nm;
      const back = head.querySelector('.sp-back') as HTMLButtonElement;
      back.setAttribute('aria-label', X.smsBack); back.title = X.smsBack;
      back.onclick = () => { phoneThread = null; listView(); };
      const log = document.createElement('div'); log.className = 'sp-log';
      for (const m of ms) {
        const it = document.createElement('div'); it.className = 'sp-bub ' + m.dir;
        const bd = document.createElement('p'); bd.textContent = m.body;
        const tm = document.createElement('small'); tm.textContent = phoneTime(m.at);
        it.append(bd, tm);
        log.appendChild(it);
      }
      screen.append(head, log);
      if (pl && acc) { // 사람에게는 이 대화 안에서 바로 답장 (받는 사람은 이 대화의 상대 하나)
        const bar2 = document.createElement('div'); bar2.className = 'sp-reply';
        const body = document.createElement('textarea'); body.placeholder = L.phoneBody; body.maxLength = 200; body.rows = 1;
        const send = document.createElement('button'); send.className = 'sp-send'; send.textContent = L.phoneSend;
        const err = document.createElement('small'); err.className = 'ph-err';
        send.onclick = async () => {
          const tx = body.value.trim();
          if (!tx) return;
          send.disabled = true;
          const res = await net.sendMsg(to, tx);
          send.disabled = false;
          if (res === 'ok') { await fillInbox(); threadView(key); }
          else err.textContent = (L.phoneErr as Record<string, string>)[res] ?? L.phoneErr.net;
        };
        body.onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send.click(); } };
        bar2.append(body, send, err);
        screen.appendChild(bar2);
      } else if (!pl && state.job && key === 'n:' + state.job.name) { // 170차 후속: 지금 일하는 가게 — 휴가를 문자로 알린다 (지난 출근 뒤 한 번)
        const W = X170w[lang()], j = state.job, sent = !!j.leave && j.leave.at >= j.last;
        const b = document.createElement('button'); b.className = 'sp-leave'; b.type = 'button'; b.textContent = sent ? W.leaveSent : W.leaveBtn; b.disabled = sent;
        b.onclick = () => { if (leaveNotice()) { npcMsgs.splice(0, npcMsgs.length, ...npcRows()); threadView(key); } };
        screen.appendChild(b);
      } else { // 가게 · 회사 번호: 답장할 수 없다
        const nr = document.createElement('p'); nr.className = 'sp-noreply'; nr.textContent = pl ? L.phoneLoginOnly : X.smsNoReply; screen.appendChild(nr);
      }
      for (const m of ms) m.unread = false;
      screen.scrollTop = screen.scrollHeight;
    };
    const fillInbox = async () => {
      if (!acc) { srvReady = true; return; }
      const list = await net.msgInbox();
      srvReady = true;
      srvMsgs = (list ?? []).map((m): TM => {
        const ad = /^§ad\|(out|gone)\|(\d+)/.exec(m.body); // 83차 광고 창구의 알림 (밀려남 · 정지 — 남은 몫은 은행으로) · 116차 환불 없는 정지
        if (ad) { void claimAdRefunds(); return { at: Date.parse(m.at), key: 'n:' + L.adDeskName, who: L.adDeskName, body: (ad[1] === 'gone' ? (Number(ad[2]) > 0 ? L.adMsgGone : L.adMsgStop) : L.adMsgOut).replace('{a}', cashText(Number(ad[2]), state.region)), dir: 'in', unread: !m.seen }; }
        const who = m.nick ? `${m.nick} (${m.who})` : m.who;
        return { at: Date.parse(m.at), key: 'p:' + m.who.toLowerCase(), who, body: m.body, dir: m.dir, unread: m.dir === 'in' && !m.seen };
      });
      void net.msgRead();
    };
    // 새 문자 (목록의 말풍선 단추): 받는 사람 아이디 + 보낼 말 → 보내면 그 사람과의 대화로
    const compose = () => {
      screen.querySelector('.sp-compose')?.remove();
      const f = document.createElement('div'); f.className = 'sp-compose';
      dev.classList.add('composing');
      const shut = () => { f.remove(); dev.classList.remove('composing'); };
      if (!acc) { const p = document.createElement('p'); p.textContent = L.phoneLoginOnly; f.appendChild(p); }
      else {
        const toIn = document.createElement('input'); toIn.placeholder = L.phoneTo; toIn.maxLength = 32; toIn.autocomplete = 'off';
        const body = document.createElement('textarea'); body.placeholder = L.phoneBody; body.maxLength = 200; body.rows = 2;
        const row = document.createElement('div'); row.className = 'sp-crow';
        const msg = document.createElement('small'); msg.className = 'ph-err';
        const send = document.createElement('button'); send.className = 'sp-send'; send.textContent = L.phoneSend;
        send.onclick = async () => {
          const tt = toIn.value.trim(), tx = body.value.trim();
          if (!tt || !tx) { msg.textContent = L.phoneErr.bad; return; }
          send.disabled = true;
          const res = await net.sendMsg(tt, tx);
          send.disabled = false;
          if (res === 'ok') { shut(); toast(L.phoneSent, 'good'); await fillInbox(); phoneThread = 'p:' + tt.toLowerCase(); threadView(phoneThread); }
          else msg.textContent = (L.phoneErr as Record<string, string>)[res] ?? L.phoneErr.net;
        };
        row.append(msg, send);
        f.append(toIn, body, row);
        setTimeout(() => toIn.focus(), 30);
      }
      const x = document.createElement('button'); x.className = 'sp-cx'; x.textContent = '✕'; x.onclick = shut;
      f.prepend(x);
      screen.appendChild(f);
    };
    const fab = document.createElement('button'); fab.className = 'sp-fab'; fab.innerHTML = ICO_TEXT; fab.title = L.phoneWrite; fab.setAttribute('aria-label', L.phoneWrite);
    fab.onclick = () => compose();
    dev.appendChild(fab); // 화면 오른쪽 아래 (아래 탭 바로 위) — 대화 안에서는 숨긴다 (답장 칸이 그 자리)
    const show = () => { if (phoneThread && allMsgs().some((m) => m.key === phoneThread)) threadView(phoneThread); else { phoneThread = null; listView(); } };
    show();
    if (acc) void fillInbox().then(() => { if (screen.isConnected && phoneTab === 'text' && !dev.classList.contains('composing')) show(); });
  };
  fill();
  dev.append(bar, screen, tabs);
  wrap.appendChild(dev);
  return wrap;
}

// ───────────────────────── 서버 저장 (회원) ─────────────────────────
setInterval(() => { if (net.account()) net.pushSave(state); }, 20000);
// 78차: 접속 기록 (길드원 목록의 '접속 중 · n분 전') — 화면이 보일 때만 1분마다, 자리는 HUD의 지금 장소
const seenBeat = () => { if (net.account() && document.visibilityState === 'visible') void net.seen(hud.querySelector('.where b')?.textContent ?? ''); };
setInterval(seenBeat, 60_000); setTimeout(seenBeat, 5000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && net.account()) net.pushSave(state); });
if (net.account()) net.loadServer().then((r) => { if (!r) renderHud(); else net.nudge(); });
// 101차 후속 접속 잠금: 켤 때 자리를 잡는다. 이 기기가 마지막으로 올린 뒤에 다른 기기 · 창이 저장했으면 그쪽이 더 새것 → 불러와 다시 연다
const SYNC_NOTE = 'heavensmanual.syncnote';
/** 170차 후속: 시작 화면이 열리기 전에 자리 잡기를 기다린다 — 서버 것을 불러와 다시 열 거라면 이 기기의 옛 진행(예: 받을 돈 0)을 잠깐이라도 보이지 않게. false = 곧 다시 연다 */
async function startClaim(): Promise<boolean> {
  const prev = net.syncedAt(), acc = net.account(), pend = net.pushPend();
  const r = await net.claim();
  if (!r || tabAsleep) return true;
  const srv = r.save && typeof r.save === 'object' ? (r.save as typeof state & { pushId?: string }) : null;
  // 170차 후속: 서버 것이 이 기기가 마지막으로 올리려 한 바로 그 저장본이면(창을 닫느라 대답만 못 받았다) 더 새것이 아니다 — 켤 때마다 다시 열리던 것
  const mine = !!srv && !!acc && !!pend && pend.u === acc.username && srv.pushId === pend.id;
  // 122차 후속: 이 기기가 이 계정의 삶을 올린 적이 없거나(다른 계정의 삶일 수 있다) 서버 것이 더 새것이면 서버 것을 불러온다 — 이 기기의 삶을 그 계정에 덮어쓰지 않는다
  if (srv && acc && !mine && (!prev || prev.u !== acc.username || (r.at && Date.parse(r.at) > Date.parse(prev.at)))) {
    net.freezePush(); save(srv); freezeSaves(); if (r.at) net.markSynced(r.at);
    try { sessionStorage.setItem(SYNC_NOTE, '1'); } catch { /* 무시 */ }
    location.reload();
    return false;
  }
  if (mine && r.at) net.markSynced(r.at);
  void net.pushSave(state, true); // 자리를 잡았으면 지금 것을 바로 올려 둔다 (마지막으로 올린 시각도 남긴다)
  return true;
}
if (net.account()) claimGate = startClaim().catch(() => true);
try { if (sessionStorage.getItem(SYNC_NOTE)) { sessionStorage.removeItem(SYNC_NOTE); setTimeout(() => toast(t().syncLoaded, 'good'), 2200); } } catch { /* 무시 */ }
// 화면이 다시 보이면 곧바로 한 번 올려 본다 — 그사이 다른 기기가 자리를 가져갔으면 바로 쉰다
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && net.account() && !tabAsleep) void net.pushSave(state, true); });
// 40차: 로그인해서 계정의 삶을 불러왔으면, 어느 계정의 어떤 삶인지 한 번 알려 준다
try {
  const n = sessionStorage.getItem(LOGIN_NOTE);
  if (n) { sessionStorage.removeItem(LOGIN_NOTE); const o = JSON.parse(n) as { id: string; line: string }; setTimeout(() => toast(t().lifeLoaded.replace('{id}', o.id).replace('{line}', o.line), 'good'), 1800); }
} catch { /* 무시 */ }

/** 메일의 '새 비밀번호 정하기' 링크로 들어왔을 때 (?reset=코드) */
(() => {
  const code = new URLSearchParams(location.search).get('reset');
  if (!code || !/^[0-9a-f]{48}$/.test(code)) return;
  history.replaceState(null, '', location.pathname);
  const L = t();
  const el = document.createElement('div');
  el.className = 'signup';
  el.innerHTML = `<div class="signup-box"><h2></h2><label><span class="l-pw"></span><input class="pw" type="password" autocomplete="new-password" maxlength="72"><small class="r-pw"></small></label><label><span class="l-pw2"></span><input class="pw2" type="password" autocomplete="new-password" maxlength="72"></label><p class="err"></p><div class="row"><button class="go primary"></button><button class="cancel"></button></div></div>`;
  const q = <T extends Element>(s: string) => el.querySelector(s) as T;
  q<HTMLElement>('h2').textContent = L.resetTitle;
  q<HTMLElement>('.l-pw').textContent = L.pwNew; q<HTMLElement>('.l-pw2').textContent = L.pw2Label; q<HTMLElement>('.r-pw').textContent = L.pwRule;
  const go = q<HTMLButtonElement>('.go'), err = q<HTMLElement>('.err');
  go.textContent = L.resetBtn; q<HTMLButtonElement>('.cancel').textContent = L.close;
  q<HTMLButtonElement>('.cancel').onclick = () => el.remove();
  go.onclick = async () => {
    const pw = q<HTMLInputElement>('.pw').value, pw2 = q<HTMLInputElement>('.pw2').value;
    if (pw.length < 6 || pw.length > 72) { err.textContent = L.pwErr.bad_pw; return; }
    if (pw !== pw2) { err.textContent = L.pwMismatch; return; }
    go.disabled = true;
    const r = await net.finishReset(code, pw);
    go.disabled = false;
    if (r.ok) { el.remove(); toast(L.resetDone, 'good'); openSignup('login'); const idIn = document.querySelector('.signup .id') as HTMLInputElement | null; if (idIn && r.username) idIn.value = r.username; }
    else err.textContent = r.error === 'bad_pw' ? L.pwErr.bad_pw : r.error === 'net' ? L.errNet : L.resetBad;
  };
  document.body.appendChild(el);
})();

// 홈 화면 설치용 서비스 워커
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('./sw.js').catch(() => undefined);
