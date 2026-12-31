// 관리자 페이지: 주요 인물 그림(대화창) · 게임 속 도트 그림 교체 — 두 메뉴로 나눔
import './canvasfix.ts'; // 29차: 맨 먼저 — 2D 캔버스를 메모리 쪽에
import './admin.css';
import { PORTRAIT_SLOTS, SPRITE_SLOTS, DEFAULT_PORTRAITS, LOAD_SLOTS, LOAD_SIZE, FULL_CHARS, isFullSlot, isSceneSlot, forgetOverrides, type PortraitSlot } from './portraits.ts';
import { faceBg, faceOf } from './face343.ts';
import { charSet, charSet3, frameOf, artDensity, MISS_HWANG, HWANGHON, BESK_LOOK, TALUS_LOOK, MASKGIRL_LOOK, yunaeLook, PX, hellVendorLook, VENDOR_WEAPON, type DotVendor } from './sprites.ts';
import { BULDA_LOOK } from './border.ts';
import { drawCosmicBird, drawCosmicBirdHeaven } from './ujusae.ts';
import { drawYuhwang } from './yuhwang.ts';
import { drawLoanHouse } from './loanhouse.ts';
import type { Building } from './zone.ts';
import { dialogBook } from './dialogbook.ts';
import { AD_W, AD_H, AD_SAFE_W, AD_SAFE_H, drawAdGuide } from './adguide.ts';
import { FLOORS, MONSTERS, OPEN_FLOORS, fieldHpMul, BOSS_PAY } from './hell.ts';
import { npcNames } from './npcnames.ts';
import { HELL_LOOT, ITEMS, itemGroup, byItemGroup, realRareTable, type ItemDef } from './items.ts';
import { DROP_DEFAULT, REAL_DROP_DEFAULT, BANK_DEFAULT, LIVRET_SCHED, XCHW_DEFAULT, XCH_WON as WON, HUNGER_DEFAULT, dropDefaultAt } from './cfgdefaults.ts';
import { groundRow, snapToGround } from './bldsnap.ts';
import type { Lang } from './i18n.ts';
import { t as tr } from './i18n.ts';
import { SRV_FLOORS } from './net.ts';
import { DEFAULTS, DOC_TITLE, CONTACT_DEFAULT, EFFECTIVE_DEFAULT, type LegalCfg, type LegalDoc, type Company } from './legaltext.ts';
import type { PageLang } from './abouttext.ts';

const NAMES0: Partial<Record<PortraitSlot, { name: string; where: string }>> = {
  'scene-yw-wake': { name: '이벤트 씬 · 황색날개가 깨운다', where: '천국에 처음 닿아 구름 위 오두막 침대에서 눈뜰 때 화면 가득 뜨는 그림 · 가로 그림 (1920×1080 또는 1536×1024 권장 · 긴 쪽 1920px로 줄여 올라갑니다) · 아래 4분의 1은 대화창이 덮습니다' },
  magwi: { name: '마귀', where: '천국 · 천궁대 양궁장의 천사 (흐트러진 올림머리 · 금 후광 · 긴 활)' },
  'miss-hwang': { name: '미스 황', where: '현실 · 우주새 점원' },
  'yellow-wing': { name: '황색날개', where: '천국 · 우주새 점원' },
  hwanghon: { name: '황혼', where: '지옥 · 유황새 점원 (미스 황과는 다른 사람이라고 믿는다)' },
  parrot: { name: '앵무새', where: '우주새 · 환생시키는 순간에만 말함' },
  luen: { name: '루엔', where: '천국 · 구름 계단 위 환생의 테라스' },
  pashar: { name: '파샤르', where: '지옥 1층 · 환생관' },
  'goat-king': { name: '염소대왕', where: '지옥 142층 · 떨어진 자들의 상담자 (지옥에 오면 맨 먼저 만난다)' },
  changer: { name: '환전상 오볼로', where: '지옥 142층 염소대왕의 방 · 이승 돈을 노전으로 바꿔 주는 붉은 악마 (꼬리 · 날개 · 로브)' },
  kaldrek: { name: '칼드렉', where: '지옥 4층 용암층 채굴장 · 재정국 과장 (팔 넷 · 검은 양복 · 땋은 수염) · 에틸라 원석 · 비파괴 더스팅' },
  chansaem: { name: '물소리꾼 찬샘', where: '지옥 15층 갈라진 우물터 · 모든 우물을 돌며 물 찬 우물을 귀로 찾는 노인 — 흰 상투 · 등의 삿갓 · 박 호리병 · 놋쇠 귀나팔 (하루 한 병 찬샘물, 206차)' },
  dumi: { name: '빵꼬다리 장수 두미', where: '지옥 14층 반쪽빵 골목 · 빵집 굴뚝끝 문 곁의 상인 — 머리카락까지 밀가루가 내려앉은 깡마른 남자 · 흰 윗옷 · 갈색 바지 · 빵 꼬다리 · 팔뚝의 반달 모양 덴 자국 (구름맛 빵 · 눈물 젖은 빵, 321차)' },
  mora: { name: '모라', where: '지옥 16층 지워진 문패길 · 제 집 앞에서 딤섬을 공짜로 나눠 주는 마른 노파 — 9층 템포의 어머니 진완하 (332차)' },
  onsa: { name: '온사', where: '지옥 13~24층을 떠도는 어비스의 사도 · 군단장 — 옆머리의 휘어진 칼날 뿔 · 빈 눈 · 검은 입술 · 소매를 걷은 시골 아낙 (332차)' },
  imado: { name: '밀수꾼 이마도', where: '지옥 15층 갈라진 우물터 마을 · 현실의 무기를 지옥으로 들여온 죄로 떨어진 사내 — 헝클어진 머리 · 짧은 수염 · 너덜너덜한 흙빛 겉옷 (화승총 · 유황 탄환 · 물과 탄 바꾸기, 216차)' },
  harden: { name: '문지방 하르덴', where: '지옥 12층 악마 신전 앞 고문터 · 1~12층의 법관 (말을 네 번 걸면 덤빈다)' },
  succubus: { name: '관문 서큐버스', where: '지옥 1~12층 휴식 마을 · 층마다 한 명 (모습은 층마다 빛깔만 달라도 대화창 그림은 이 한 장으로)' },
  rsuccubus: { name: '배급 서큐버스', where: '지옥 13층 아래 휴식 마을 · 코르셋 · 레이스 미니스커트 (174차: 바닥까지 끌리던 겉옷을 걷었다) · 깃털 권속은 가죽 채찍' },
  accubus: { name: '아큐버스', where: '천국 1층 · 천국의 토착 생물 — 사람에게 먼저 다가와 호감을 드러낸다' },
  besk: { name: '베스크', where: '지옥 3층 · 베스크 대부소의 대부업자' },
  talus: { name: '탈루스', where: '지옥 2층 들판 · 뼈주사위 노름꾼' },
  grandpa: { name: '환생관 할아버지', where: '천국 환생의 테라스 · 지옥 로비 — 가끔 루엔·파샤르 대신 나오는 안경 쓴 아주 늙은 할아버지 (천국·지옥 같은 사람, 옷차림만 다름)' },
  bulda: { name: '불다', where: '경계의 해변 · 콘로 머리의 어부 겸 랩퍼 (붓다 아님)' },
  evangel: { name: '여성전도사', where: '현실의 거리에서 먼저 다가오는 전도사 · 지옥 16층 계단 앞 — 베이지색 코트 · 긴 생머리 · 품에 안은 전단지 (337차)' },
  kwonsa: { name: '한 권사', where: '서울 옛 동네 · 골목을 오가는 교회 권사 — 남색 정장 · 뒤로 틀어 올린 머리 (103차)' },
  noeul: { name: '노을', where: '천국 · 유내와 똑같이 생긴 장검의 천사, 천국의 신앙 감시자 (44차)' },
  maskgirl: { name: '마스크 팔이 소녀', where: '지옥 1층 · 휴식 마을 바깥을 맴도는 중립 상인 (검은 마스크 · 화염방사기)' },
  grete: { name: '그레테', where: '지옥 142층 염소대왕의 방 · 대왕을 따라 걷는 시녀 — 마녀 같은 복장 (빨간 곱슬머리 · 검은 뾰족 모자 · 흰 앞치마 · 사슬로 이은 발목 족쇄, 60차)' },
  clavis: { name: '클라비스', where: '지옥 7층 사슬의 감옥해 마을 · 열쇠 아흔 개를 주렁주렁 단 노인 (감옥문 열쇠 · 쇠상자, 59차)' },
  luka: { name: '루카', where: '지옥 8층 검은 사냥숲 · 사육장 앞의 짐승 사육사 (닳은 가죽옷 · 얼굴의 발톱 흉터 · 길들이기 주문서, 60차)' },
  tempo: { name: '템포', where: '지옥 9층 멈춘 시간의 도시 · 낡은 우체국 앞의 늙지 않는 소년 우체부 (다음 생으로 노잣돈 소포, 60차)' },
  firefly: { name: '반딧불이', where: '마을이 있는 지옥 층을 60분마다 옮겨 다니며 그 층 마을에 머무는 사람 키 반딧불이 · 중죄인 프로그램 등롱장이 (반딧불이 등롱, 60차)' },
  mollo: { name: '몰로', where: '지옥 10층 부패의 궁정 고물 더미 · 큰 자루를 멘 뚱뚱한 곰팡이 악마 (장비를 뜯어 미정제 에틸라 파우더로 · g 단위, 주사위)' },
  nameless: { name: '무명의 기록관', where: '지옥 11층 무명의 서고 큰 도서관 · 얼굴 없는 낡은 종이 몸 (죽음·처치 기록 · 열둘마다 보상, 60차 3단계)' },
  regal: { name: '레갈', where: '지옥 12층 왕관 없는 황궁 · 망한 나라 깃발 회관의 초라한 노인, 자칭 국왕 · 해방결사(왕의 복권 세력이라 하지만 다들 12인 결속으로 지옥을 빠져나가려 한다) (길드를 세우고 문장을 새긴다, 60차 3단계)' },
  parlo: { name: '밀수업자 파를로', where: '지옥 1층 · 마을 귀퉁이의 밀수업자 — 크림 베이지 정장 · 무늬 넥타이 · 검은 곱슬머리 · 콧수염 · 입에 문 담배 (109차)' },
  starcounter: { name: '별을 세는 자', where: '지옥 13층 심연 끝 부서진 대륙의 가장자리 · 검은 천을 두른 작은 노인, 얼굴 속엔 별빛만 (전리품 → 칭호·장식, 60차 3단계)' },
  yunae: { name: '유내 · 공통', where: '서울 · 내 집 — 아래 나이별 칸이 비어 있을 때 쓰는 그림' },
  'yunae-teen': { name: '유내 · 10대', where: '서울 · 내 집 안 — 놀러 가자고 조르는 열몇 살' },
  'yunae-20s': { name: '유내 · 20대', where: '서울 · 내 집 대문 앞 — 동네 미용실을 하는 스무 살 무렵' },
  'yunae-30s': { name: '유내 · 30대 후반', where: '서울 · 내 집 안 — 밥상을 차려 두고 기다리는 서른여덟쯤' },
  'sprite-miss-hwang': { name: '미스 황', where: '우주새 카운터 뒤에 서 있는 모습 (왼쪽 아래를 봄)' },
  'sprite-hwanghon': { name: '황혼', where: '유황새(지옥) 카운터 뒤에 서 있는 모습 (왼쪽 아래를 봄)' },
  'sprite-parrot': { name: '앵무새 · 볏 내림', where: '카운터 끝 횃대 · 평소 모습' },
  'sprite-parrot-up': { name: '앵무새 · 볏 세움', where: '가끔 머리깃을 세울 때 (비워 두면 볏 내림 그림을 그대로 씀)' },
  'sprite-besk': { name: '베스크', where: '지옥 3층 · 베스크 대부소 카운터 뒤에 서 있는 모습 (왼쪽 아래를 봄 · 오른쪽 아래를 볼 때는 좌우를 뒤집어 씀)' },
  'sprite-bulda': { name: '불다', where: '경계의 해변 · 잔교 들머리에 서 있는 모습 (왼쪽 아래를 봄 · 오른쪽 아래는 좌우 뒤집기)' },
  'sprite-maskgirl': { name: '마스크 팔이 소녀', where: '지옥 1층 휴식 마을 바깥 · 바구니를 든 채 서 있는 모습 (왼쪽 아래를 봄 · 오른쪽 아래는 좌우 뒤집기 · 걷는 모습은 구운 그림)' },
  'full-yunae': { name: '유내 · 전신 (공통 · 20대)', where: '살펴보기에서 \'훑어보기\'를 누르면 크게 뜨는 컨셉 그림 · 20대 유내와, 10대 · 30대 칸이 비었을 때 씀' }, // 170차 후속
  'full-yunae-teen': { name: '유내 · 10대 · 전신', where: '살펴보기에서 \'훑어보기\' — 10대 시절의 유내 (비워 두면 공통 전신)' },
  'full-yunae-30s': { name: '유내 · 30대 · 전신', where: '살펴보기에서 \'훑어보기\' — 30대 시절의 유내 (비워 두면 공통 전신)' },
  'sprite-yunae-teen': { name: '유내 · 10대', where: '서울 · 내 집 안 · 밥상 앞에 서 있는 모습 (왼쪽 아래를 봄 · 오른쪽 아래는 좌우 뒤집기 · 걷는 모습은 구운 그림)' },
  'sprite-yunae-20s': { name: '유내 · 20대', where: '서울 · 내 집 대문 앞 · 서 있는 모습 (왼쪽 아래를 봄 · 걸어 나가는 모습은 구운 그림)' },
  'sprite-yunae-30s': { name: '유내 · 30대 후반', where: '서울 · 내 집 안 · 밥상 앞에 서 있는 모습 (왼쪽 아래를 봄 · 걷는 모습은 구운 그림)' },
  'sprite-goat-king': { name: '염소대왕', where: '지옥 142층 · 뒤 모서리 흑요석 단 위 옥좌에 앉은 온몸 (옥좌째 · 정면 · 기본 그림과 같은 크기 440×626 · 2배 밀도 → 게임 속 220×313)' },
  'sprite-vendor-butcher': { name: '지옥 고깃간 주인', where: '지옥 휴식 마을 좌판 앞 · 앞치마 · 식칼 · 서 있는 모습 (왼쪽 아래를 봄 · 오른쪽 아래는 좌우 뒤집기 · 장사 차림까지 그려 넣기)' },
  'sprite-vendor-junk': { name: '지옥 넝마장수', where: '지옥 휴식 마을 좌판 앞 · 낡은 우비 · 서 있는 모습 (왼쪽 아래를 봄 · 오른쪽 아래는 좌우 뒤집기 · 장사 차림까지 그려 넣기)' },
  'sprite-vendor-water': { name: '지옥 물장수', where: '지옥 휴식 마을 좌판 앞 · 푸른 두건 우비 · 서 있는 모습 (왼쪽 아래를 봄 · 오른쪽 아래는 좌우 뒤집기 · 장사 차림까지 그려 넣기)' },
  'sprite-vendor-medic': { name: '지옥 약장수', where: '지옥 휴식 마을 좌판 앞 · 바랜 흰 겉옷 · 서 있는 모습 (왼쪽 아래를 봄 · 오른쪽 아래는 좌우 뒤집기 · 장사 차림까지 그려 넣기)' },
  'sprite-vendor-trader': { name: '지옥 장사꾼', where: '지옥 휴식 마을 좌판 앞 · 덕지덕지 기운 옷 · 서 있는 모습 (왼쪽 아래를 봄 · 오른쪽 아래는 좌우 뒤집기 · 장사 차림까지 그려 넣기)' },
  'sprite-vendor-arms': { name: '지옥 사수', where: '지옥 휴식 마을 좌판 앞 · 가죽옷 · 활 · 서 있는 모습 (왼쪽 아래를 봄 · 오른쪽 아래는 좌우 뒤집기 · 장사 차림까지 그려 넣기)' },
  'sprite-vendor-hotel': { name: '지옥 지옥호텔 지배인', where: '지옥 휴식 마을 좌판 앞 · 붉은 조끼 · 서 있는 모습 (왼쪽 아래를 봄 · 오른쪽 아래는 좌우 뒤집기 · 장사 차림까지 그려 넣기)' },
  'sprite-vendor-smith': { name: '지옥 대장장이', where: '지옥 휴식 마을 좌판 앞 · 그을린 가죽 앞치마 · 망치 (4층은 악마 보르간) · 서 있는 모습 (왼쪽 아래를 봄 · 오른쪽 아래는 좌우 뒤집기 · 장사 차림까지 그려 넣기)' },
  'sprite-vendor-tailor': { name: '지옥 재단사', where: '지옥 휴식 마을 대장장이 곁 · 자줏빛 소매 · 줄자 · 서 있는 모습 (왼쪽 아래를 봄 · 오른쪽 아래는 좌우 뒤집기 · 장사 차림까지 그려 넣기)' },
  'sprite-talus': { name: '탈루스', where: '지옥 2층 들판 · 산탄총을 든 채 서 있는 모습 (왼쪽 아래를 봄 · 오른쪽 아래는 좌우 뒤집기 · 총을 쏠 때는 구운 그림)' },
  'bld-ujusae': { name: '우주새 건물 · 낮', where: '현실·천국의 우주새 · 땅 타일 3×2장 위 — 197차부터 게임에 쓰지 않음 (새 기본 그림)' },
  'bld-ujusae-night': { name: '우주새 건물 · 밤', where: '창에 불이 켜진 밤 모습 (비워 두면 낮 그림을 밤에도 씀) — 197차부터 게임에 쓰지 않음 (새 기본 그림)' },
  'bld-ujusae-heaven': { name: '우주새 건물 · 천국', where: '천국의 우주새 (늘 낮) · 땅 타일 3×2장 위 · 비워 두면 볕에 바랜 흰·금빛 기본 그림 — 197차부터 게임에 쓰지 않음 (새 기본 그림)' },
  'bld-loan': { name: '베스크 대부소', where: '지옥 3층 피의 시장 마을 · 땅 타일 3×2장 위' },
  'bld-hell-1': { name: '유황새 · 지옥 1층', where: '재의 문턱 마을 (그을음·재 더미) · 땅 타일 3×2장 위 — 197차부터 게임에 쓰지 않음 (새 기본 그림)' },
  'bld-hell-2': { name: '유황새 · 지옥 2층', where: '굶주림의 늪 마을 (진흙·이끼·판자 창) · 땅 타일 3×2장 위 — 197차부터 게임에 쓰지 않음 (새 기본 그림)' },
  'bld-hell-3': { name: '유황새 · 지옥 3층', where: '피의 시장 마을 (금 간 벽·봉랍·붉은 등롱) · 땅 타일 3×2장 위 — 197차부터 게임에 쓰지 않음 (새 기본 그림)' },
  'bld-hell-4': { name: '유황새 · 지옥 4층', where: '비명의 용광로 마을 (그을음·쇳물빛 실금·쇠사슬·찌꺼기 더미) · 땅 타일 3×2장 위 — 197차부터 게임에 쓰지 않음 (새 기본 그림)' },
  'bld-hell-5': { name: '유황새 · 지옥 5층', where: '가면의 도시 마을 (분칠한 흰 벽·벽에 걸린 가면·흰 종이 등불) · 땅 타일 3×2장 위 — 197차부터 게임에 쓰지 않음 (새 기본 그림)' },
  'bld-hell-6': { name: '유황새 · 지옥 6층', where: '거울 미궁 마을 (은박 거울 벽·수은 웅덩이·유리 조각) · 땅 타일 3×2장 위 — 197차부터 게임에 쓰지 않음 (새 기본 그림)' },
  'bld-hell-7': { name: '유황새 · 지옥 7층', where: '사슬의 감옥해 마을 (젖은 검은 돌·녹물·쇠창살·사슬) · 땅 타일 3×2장 위 — 197차부터 게임에 쓰지 않음 (새 기본 그림)' },
  'bld-hell-8': { name: '유황새 · 지옥 8층', where: '검은 사냥숲 마을 (젖은 검은 벽·검은 이끼·처마의 짐승 가죽·사슴뿔·빛버섯 그루터기) · 땅 타일 3×2장 위 — 197차부터 게임에 쓰지 않음 (새 기본 그림)' },
  'bld-hell-9': { name: '유황새 · 지옥 9층', where: '멈춘 시간의 도시 마을 (먼지 앉은 벽·놋쇠 푸른 녹·처마 밑 멈춘 벽시계·떠오르다 멈춘 먼지) · 땅 타일 3×2장 위 — 197차부터 게임에 쓰지 않음 (새 기본 그림)' },
  'bld-hell-10': { name: '유황새 · 지옥 10층', where: '부패의 궁정 (곰팡이 꽃·썩은 금박·얼룩진 연회 식탁보·잡동사니 자루·파리 떼·녹은 초) · 땅 타일 3×2장 위 — 197차부터 게임에 쓰지 않음 (새 기본 그림)' },
  'bld-hell-11': { name: '유황새 · 지옥 11층', where: '무명의 서고 (이름 칸이 빈 벽보·흘러내린 먹물·책 더미·처마의 종이 쪽지·큰 깃펜) · 땅 타일 3×2장 위 — 197차부터 게임에 쓰지 않음 (새 기본 그림)' },
  'bld-hell-12': { name: '유황새 · 지옥 12층', where: '왕관 없는 황궁 (벗겨진 금칠·갈라진 대리석·망한 나라의 깃발 셋·비스듬한 왕관 간판·바랜 붉은 융단) · 땅 타일 3×2장 위 — 197차부터 게임에 쓰지 않음 (새 기본 그림)' },
  'bld-hell-13': { name: '유황새 · 지옥 13층', where: '심연의 옥좌 (빛을 먹은 검은 벽·보랏빛 금·떠오른 돌조각·별 부스러기·보랏빛 등롱) · 땅 타일 3×2장 위 — 197차부터 게임에 쓰지 않음 (새 기본 그림)' },
  'load-w1': { name: '가로 그림 1', where: 'PC · 태블릿 · 가로로 든 휴대폰 — 꼭 1920×1080 px' },
  'load-w2': { name: '가로 그림 2', where: 'PC · 태블릿 · 가로로 든 휴대폰 — 꼭 1920×1080 px' },
  'load-w3': { name: '가로 그림 3', where: 'PC · 태블릿 · 가로로 든 휴대폰 — 꼭 1920×1080 px' },
  'load-w4': { name: '가로 그림 4', where: 'PC · 태블릿 · 가로로 든 휴대폰 — 꼭 1920×1080 px' },
  'load-t1': { name: '세로 그림 1', where: '세로로 든 휴대폰 — 꼭 1080×1920 px' },
  'load-t2': { name: '세로 그림 2', where: '세로로 든 휴대폰 — 꼭 1080×1920 px' },
  'load-t3': { name: '세로 그림 3', where: '세로로 든 휴대폰 — 꼭 1080×1920 px' },
  'load-t4': { name: '세로 그림 4', where: '세로로 든 휴대폰 — 꼭 1080×1920 px' },
};
/** 170차: 전신 칸(full-*)은 그 인물 이름에서 만든다 */
const NAMES = new Proxy(NAMES0 as Record<PortraitSlot, { name: string; where: string }>, {
  get(o, k: string) {
    if (k in o) return o[k as PortraitSlot];
    if (typeof k === 'string' && isFullSlot(k)) { const c = k.slice(5) as PortraitSlot; return { name: `${o[c]?.name ?? c} · 전신`, where: '살펴보기에서 \'훑어보기\'를 누르면 크게 뜨는 컨셉 그림 (주요 인물만 · 비워 두면 반신 그림만)' }; }
    return { name: k, where: '' };
  },
});
void FULL_CHARS;
const isLoad = (s: PortraitSlot) => (LOAD_SLOTS as readonly string[]).includes(s);

type Tab = 'portraits' | 'scenes' | 'fulls' | 'history' | 'backup' | 'sprites' | 'loading' | 'chars' | 'lines' | 'texts' | 'textlog' | 'letters' | 'drops' | 'hunger' | 'ads' | 'legal' | 'net' | 'rentals'; // 200차 임대 상가 // 83차 광고판 · 88차 약관 · 117차 굶주림
const isSprite = (s: PortraitSlot) => (SPRITE_SLOTS as readonly string[]).includes(s);

/** 도트 칸의 지금 기본 그림 (게임이 구운 그림 그대로) */
interface DotSpec { canvas: HTMLCanvasElement; w: number; h: number; /** 79차 건물: 그림 왼쪽 위의 땅 좌표 · 밑면 칸 수 · 벽 높이(있으면) — 안내선을 그린다 */ bld?: { x: number; y: number; w: number; d: number; walls?: number[] }; foot?: [number, number]; /** 48차: 3배 그림도 받는다 (구운 사람이 아닌 염소대왕) */ allow3?: boolean; /** 32차: 3배 밑그림을 구울 사람 */ who?: { look: import('./character.ts').Look; weapon: string | null } }
const dotSpecs = new Map<PortraitSlot, Promise<DotSpec | null>>();
function dotSpec(slot: PortraitSlot): Promise<DotSpec | null> {
  let p = dotSpecs.get(slot);
  if (p) return p;
  p = (async () => {
    try {
      // 건물: 게임이 그리는 그림을 그대로 (그림의 왼쪽 위가 같은 자리에 놓인다)
      if (slot === 'bld-ujusae' || slot === 'bld-ujusae-night' || slot === 'bld-ujusae-heaven' || slot === 'bld-loan' || slot.startsWith('bld-hell-')) {
        const b = { i0: 0, j0: 0, w: 3, d: 2, h: 60, cat: slot === 'bld-loan' ? 'loan' : 'ujusae', color: '#000000' } as Building;
        const d = slot === 'bld-loan' ? drawLoanHouse(b) : slot.startsWith('bld-hell-') ? drawYuhwang(b, Number(slot.slice(9)), tr().hellShop) : slot === 'bld-ujusae-heaven' ? drawCosmicBirdHeaven(b, tr().shopName) : drawCosmicBird(b, slot === 'bld-ujusae-night', tr().shopName);
        return { canvas: d.canvas, w: d.canvas.width, h: d.canvas.height, bld: { x: d.x, y: d.y, w: b.w, d: b.d, walls: slot === 'bld-loan' ? undefined : [60, 94] } };
      }
      if (slot === 'sprite-miss-hwang' || slot === 'sprite-hwanghon' || slot === 'sprite-besk' || slot === 'sprite-talus' || slot === 'sprite-bulda' || slot === 'sprite-maskgirl' || slot.startsWith('sprite-yunae-') || slot.startsWith('sprite-vendor-')) {
        const vk = slot.startsWith('sprite-vendor-') ? (slot.slice(14) as DotVendor) : null;
        const who = vk ? { look: hellVendorLook(vk), weapon: VENDOR_WEAPON[vk] ?? null } : slot === 'sprite-talus' ? { look: TALUS_LOOK, weapon: 'shotgun' } : { look: slot.startsWith('sprite-yunae-') ? yunaeLook(slot === 'sprite-yunae-teen' ? 0 : slot === 'sprite-yunae-20s' ? 1 : 2) : slot === 'sprite-maskgirl' ? MASKGIRL_LOOK : slot === 'sprite-bulda' ? BULDA_LOOK : slot === 'sprite-besk' ? BESK_LOOK : slot === 'sprite-hwanghon' ? HWANGHON : MISS_HWANG, weapon: null };
        const cs = await charSet(who.look, who.weapon);
        const f = frameOf(cs, 'idle', 'sw', 0);
        if (!f) return null;
        const src = f.tex.source.resource as HTMLCanvasElement;
        const fr = f.tex.frame;
        const c = document.createElement('canvas');
        c.width = fr.width; c.height = fr.height;
        c.getContext('2d')!.drawImage(src, fr.x, fr.y, fr.width, fr.height, 0, 0, fr.width, fr.height);
        // 구운 그림이 2배 밀도(PX=2)면 캔버스는 2배, 필요한 크기(w·h)는 게임 속 크기로 적는다 (32차: 3배 시험 중이면 3으로 나눈다)
        const P = cs.px ?? PX;
        return { canvas: c, w: Math.round(c.width / P), h: Math.round(c.height / P), foot: [Math.round((f.ax * f.w) / P), Math.round((f.ay * f.h) / P)], who };
      }
      const name = slot === 'sprite-parrot' ? 'shop-parrot-0' : 'shop-parrot-1';
      const im = await new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = slot === 'sprite-goat-king' ? './npc/goat-king.png' : `./sprites/${name}.png`; });
      if (slot === 'sprite-goat-king') { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d')!.drawImage(im, 0, 0); return { canvas: c, w: Math.round(c.width / 2), h: Math.round(c.height / 2), foot: [Math.round(c.width / 4), Math.round(c.height / 2)], allow3: true }; }
      const c = document.createElement('canvas');
      c.width = im.width; c.height = im.height;
      c.getContext('2d')!.drawImage(im, 0, 0);
      return { canvas: c, w: c.width, h: c.height };
    } catch {
      return null;
    }
  })();
  dotSpecs.set(slot, p);
  return p;
}

const KEY_STORE = 'hm.admin.key';
const root = document.getElementById('admin')!;
let key = sessionStorage.getItem(KEY_STORE) ?? '';
let overrides: Partial<Record<PortraitSlot, string>> = {};

function h<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text !== undefined) el.textContent = text;
  return el;
}

async function api(method: string, query: string, body?: Blob) {
  return fetch(`api/portraits${query}`, {
    method,
    headers: { 'x-admin-key': key, ...(body ? { 'content-type': body.type } : {}) },
    body,
  });
}

function showLogin(message = '') {
  root.innerHTML = '';
  const card = h('form', 'login');
  card.append(h('h1', '', "Heaven's Manual 관리자"), h('p', 'sub', '주요 인물 그림과 게임 속 도트 그림을 바꾸는 곳입니다.'));
  const input = h('input');
  input.type = 'password';
  input.placeholder = '비밀번호';
  input.autocomplete = 'current-password';
  const btn = h('button', 'primary', '들어가기');
  btn.type = 'submit';
  const msg = h('p', 'msg', message);
  card.append(input, btn, msg);
  card.onsubmit = async (e) => {
    e.preventDefault();
    key = input.value;
    btn.disabled = true;
    msg.textContent = '확인하는 중…';
    try {
      const r = await api('POST', '?check=1');
      if (r.ok) {
        sessionStorage.setItem(KEY_STORE, key);
        await showSlots();
        return;
      }
      msg.textContent = r.status === 401 ? '비밀번호가 맞지 않습니다.' : `서버 응답 ${r.status}`;
    } catch {
      msg.textContent = '서버에 연결할 수 없습니다.';
    }
    btn.disabled = false;
  };
  root.appendChild(card);
  input.focus();
}

async function loadOverrides() {
  try {
    const r = await fetch(`api/portraits?fresh=${Date.now()}`);
    const j = await r.json();
    overrides = j.slots ?? {};
  } catch {
    overrides = {};
  }
}

async function showSlots(tab: Tab = location.hash === '#scenes' ? 'scenes' : location.hash === '#fulls' ? 'fulls' : location.hash === '#history' ? 'history' : location.hash === '#backup' ? 'backup' : location.hash === '#sprites' ? 'sprites' : location.hash === '#loading' ? 'loading' : location.hash === '#chars' ? 'chars' : location.hash === '#lines' ? 'lines' : location.hash === '#texts' ? 'texts' : location.hash === '#textlog' ? 'textlog' : location.hash === '#letters' ? 'letters' : location.hash === '#drops' ? 'drops' : location.hash === '#hunger' ? 'hunger' : location.hash === '#ads' ? 'ads' : location.hash === '#legal' ? 'legal' : location.hash === '#net' ? 'net' : location.hash === '#rentals' ? 'rentals' : 'portraits') {
  await loadOverrides();
  void syncNpcNames(); // 123차: 어느 탭으로 열어도 한 번
  root.innerHTML = '';
  const head = h('header');
  const tabs = h('nav', 'tabs');
  for (const [k, label] of [['portraits', '캐릭터 이미지 · 반신'], ['fulls', '주요 인물 · 전신'], ['scenes', '이벤트 씬'], ['sprites', '도트 그림 (게임 속)'], ['loading', '로딩 그림'], ['chars', '관리자 캐릭터'], ['lines', '대화문'], ['texts', '게임 텍스트 · 언어 비교'], ['textlog', '텍스트 변경 기록'], ['letters', '편지·신고'], ['drops', '드랍 · 금리 · 환율'], ['hunger', '굶주림 · 탈수'], ['ads', '광고판'], ['legal', '약관 · 회사 정보'], ['net', '실시간 서버'], ['rentals', '임대 상가'], ['history', '업데이트 기록'], ['backup', '게임 백업']] as [Tab, string][]) {
    const b = h('button', k === tab ? 'tab on' : 'tab', label);
    b.onclick = () => { history.replaceState(null, '', `#${k}`); showSlots(k); };
    tabs.append(b);
  }
  head.append(h('h1', '', "Heaven's Manual 관리자"), tabs,
    h('p', 'sub', tab === 'scenes'
      ? '이야기의 한 장면을 화면 가득 띄우는 그림입니다. 대화창이 아래 4분의 1쯤을 덮으니 얼굴과 손짓은 위쪽 가운데에 두세요. 가로 그림 한 장이면 휴대폰 세로 화면에서는 가운데가 보이고 양옆은 같은 그림을 흐리게 채웁니다. 비워 두면 기본 그림이 나옵니다.'
      : tab === 'loading'
      ? '거리 구역을 옮길 때(수쿰빗 · 강남) 잠깐 덮는 그림입니다. 올린 그림 가운데 한 장이 무작위로 나오고, 그 위에 온도계처럼 차오르는 막대와 그 끝을 나는 우주새는 늘 같습니다. 가로 그림은 꼭 1920×1080, 세로 그림은 꼭 1080×1920 px (크기가 다르면 받지 않습니다). 세로 그림이 없으면 휴대폰에서도 가로 그림을 화면에 맞춰 가운데를 보여 줍니다. 아래쪽 5분의 1은 막대가 덮으니 중요한 것은 위쪽에 두세요.'
      : tab === 'drops'
      ? '지옥 층마다 물건 · 에틸라 파편이 떨어질 확률, 악마마다 떨어뜨리는 노전, 보상 물건(뽑힐 비중이 클수록 자주)을 고칩니다. 비워 두면 기본값. 저장하면 10분 안에 모든 접속자에게 적용됩니다. 아래에서 현실 은행 금리(한 달에 한 번)와 현실 ↔ 지옥 환전 비율도 바꿉니다.'
      : tab === 'net'
      ? '실시간 통신(서로 보이기 · 싸움 · 괴물 · 채팅)을 어디로 보낼지 정합니다. Supabase(지금)와 전용 서버(Colyseus Cloud)는 서로 이어지지 않아, 바꾸는 동안 두 쪽 사람은 서로 보이지 않습니다. 저장하면 10분 안에, 각자 다음 구역에 들어갈 때부터 적용됩니다. 이 기기만 시험하려면 게임 주소 뒤에 ?net=coly (되돌리기 ?net=sb).'
      : tab === 'rentals'
      ? 'CENTRAUM 임대 상가: 계약된 가게마다 간판 · 주인 · 남은 기간 · 진열한 상품(외부 링크 · 게임 상품)과 들어온 입찰 · 신고를 봅니다. 문제가 있는 가게는 \'상점 비우기\'로 간판 · 소개 · 상품을 지웁니다 (계약은 그대로 · 게임 상품은 주인의 보관 우리로 돌아갑니다).'
      : tab === 'legal'
      ? '게임 설정 \'Heaven\'s Manual 정보\'의 이용약관 · 개인정보처리방침 페이지(/terms · /privacy)에 들어가는 회사 정보와 글입니다. 회사 정보는 두 문서에 함께 쓰입니다. 글 칸을 비워 두면 기본 글이 나가고, 기본 글 속 {company} 같은 칸은 위 회사 정보로 채워집니다. 저장하면 바로 반영됩니다. 법률 전문가에게 한 번 확인받는 것을 권합니다.'
      : tab === 'ads'
      ? '옥외 디지털 광고(DOOH): 현실 · 천국 · 지옥의 모든 전광판이 서버 시각으로 같은 순간 같은 광고를 냅니다. 10분을 15초 칸 40개로 나눠 한 광고가 10분에 한 번(하루 144회) 나갑니다. 운영 광고와 유저 광고를 합쳐 40자리 — 운영 광고가 우선이라 운영 광고를 켜면 하루 입찰가가 가장 낮은 유저 광고부터 정지되고 남은 기간만큼 은행으로 환불됩니다(문자가 갑니다). 유저는 현실 은행에서 하루 입찰가 × 1~3일을 냅니다. 빈 칸은 기본 배너 10장이 채웁니다.'
      : tab === 'hunger'
      ? '현실과 지옥의 몸은 접속한 1시간을 12시간처럼 삽니다. 끼니마다 가방의 음식 1개와 물(음료) 1개를 저절로 먹습니다 (비만 인간은 5개 · 5개). 음식이 없으면 체력 막대의 위쪽이 \'굶주림\'으로, 물이 없으면 \'탈수\'로 잠기고(처음 몫 → 그 뒤 단계마다 더), 피로 · 굶주림 · 탈수가 막대를 다 덮으면 죽습니다. 먹고 마시면 바로 풀립니다. 저장하면 10분 안에 모든 접속자에게 적용됩니다.'
      : tab === 'letters'
      ? '현실·천국의 종교시설과 지옥 속죄의 회당에서 영혼들이 쓴 편지입니다. 답을 적으면 그 사람의 \'보낸 편지\' 아래에 조용히 보일 뿐, 게임은 답이 온다고 알리지 않습니다. 참고용으로 읽고 지워도 됩니다.'
      : tab === 'textlog'
      ? '업데이트마다 새로 생기거나 고친 게임 글을 차수별로 모은 게시판입니다. 한 차수씩, 또는 아직 검토하지 않은 차수를 한 파일로 모아 내려받아 AI에게 검토를 맡기고, 고친 칸(ko_fix · th_fix · en_fix)이 채워진 파일을 보내 주시면 소스에 되돌려 적용합니다. 고친 글은 예전 글(old)도 함께 들어 있습니다.'
      : tab === 'texts'
      ? '게임 안의 모든 글(메뉴 · 알림 · 대사 · 물건 이름 · 설명)을 같은 열쇠끼리 한국어 · 태국어 · 영어 나란히 모은 표입니다. 내려받아 AI에게 검토 · 수정을 맡기고, 고친 칸(ko_fix · th_fix · en_fix)이 채워진 파일을 보내 주시면 소스에 되돌려 적용합니다. 자동 점검이 짚은 줄(issues)을 먼저 보게 됩니다.'
      : tab === 'lines'
      ? '게임 안의 말을 인물·악마별로 모은 글 파일입니다. 내려받을 때마다 지금 판의 글을 새로 모읍니다 (인물의 말이 바뀌면 파일도 바뀝니다). 고친 파일을 보내 주시면 그대로 반영합니다.'
      : tab === 'chars'
      ? '아이디를 넣으면 그 계정이 관리자 캐릭터가 됩니다. 게임 안 영혼 설정에서 투명해질 수 있습니다(악마가 알아보지 못하고 다른 사람에게 보이지 않음, 지도 확인용). 투명한 동안은 싸울 수 없고, 환생·죽음·돈은 다른 사람과 똑같은 절차를 따릅니다. 다음 접속(또는 새로고침)부터 적용됩니다.'
      : tab === 'fulls'
      ? '주요 인물의 전신 컨셉 그림입니다. 게임에서 그 인물을 살펴보면 반신 그림(캐릭터 이미지) 창이 크게 뜨고, 이 칸에 그림이 있으면 \'훑어보기\' 단추로 온몸을 볼 수 있습니다 (반신으로 돌아오는 단추는 \'눈 마주치기\'). 비워 두면 반신 그림만 나옵니다. 세로든 가로든 괜찮고, 긴 쪽 2000px까지 줄여 올립니다.'
      : tab === 'history'
      ? '차수마다 무엇을 바꿨는지와, 아직 하지 않은 계획을 게시판처럼 모았습니다. 기록은 배포할 때 커밋 기록에서 만들어집니다 (게임 안에는 보이지 않습니다).'
      : tab === 'backup'
      ? '게임 데이터(계정 저장본 · 설정 · 편지 · 길드 등)를 통째로 받습니다. 단추로 지금 받거나, 날마다 한 번 저절로 디스크(Vercel Blob)에 쌓이고 30일이 지나면 지워집니다.'
      : tab === 'portraits'
      ? '대화할 때 크게 서는 그림입니다. 권장: 세로 2:3 상반신 (예 1152×1728, 최소 800×1200) · 배경은 투명(PNG/WebP)이나 어두운 색 (밝은 배경은 지옥 화면 위에 네모로 뜹니다) · 머리끝은 위에서 8% 아래, 얼굴은 위쪽 40% 안, 인물은 좌우 16~80% 안 (가장자리는 흐려집니다). 가로로 긴 그림은 가운데를 세로 4:5로 잘라 보여 줍니다. 저장하면 1분 안에 게임에 반영됩니다.'
      : '게임 화면 속 작은 도트 그림입니다. 지금 그림을 내려받아 그 위에 손질한 뒤, 같은 크기의 투명 PNG로 올려 주세요. 크기가 1px이라도 다르면 받지 않습니다 (발 위치와 다른 그림과의 비율이 어긋나기 때문).'));
  const out = h('button', '', '나가기');
  out.onclick = () => { sessionStorage.removeItem(KEY_STORE); key = ''; showLogin(); };
  head.appendChild(out);
  root.appendChild(head);
  if (tab === 'chars') { root.appendChild(adminChars()); return; }
  if (tab === 'letters') { root.appendChild(adminLetters()); return; }
  if (tab === 'drops') { root.appendChild(adminDrops()); return; }
  if (tab === 'hunger') { root.appendChild(adminHunger()); return; }
  if (tab === 'ads') { root.appendChild(adminAds()); return; }
  if (tab === 'legal') { root.appendChild(adminLegal()); return; }
  if (tab === 'net') { root.appendChild(adminNet()); return; }
  if (tab === 'rentals') { root.appendChild(adminRentals()); return; } // 200차
  if (tab === 'lines') { root.appendChild(linesCard()); return; }
  if (tab === 'texts') { root.appendChild(textsCard()); return; } // 239차
  if (tab === 'textlog') { root.appendChild(textLogCard()); return; } // 240차
  if (tab === 'history') { root.appendChild(adminHistory()); return; }
  if (tab === 'backup') { root.appendChild(adminBackup()); return; }
  const grid = h('div', tab === 'sprites' ? 'grid dots' : tab === 'loading' ? 'grid loads' : 'grid');
  for (const slot of PORTRAIT_SLOTS) {
    if (tab === 'loading') { if (isLoad(slot)) grid.appendChild(slotCard(slot, slot.startsWith('load-w') ? LOAD_SIZE.w : LOAD_SIZE.t)); continue; }
    if (tab === 'fulls') { if (isFullSlot(slot)) grid.appendChild(slotCard(slot)); continue; } // 170차 전신 컨셉 그림
    if (tab === 'scenes') { if (isSceneSlot(slot)) grid.appendChild(slotCard(slot)); continue; } // 251차 이벤트 씬
    if (isLoad(slot) || isFullSlot(slot) || isSceneSlot(slot)) continue;
    if (isSprite(slot) !== (tab === 'sprites')) continue;
    grid.appendChild(isSprite(slot) ? dotCard(slot) : slotCard(slot));
  }
  root.appendChild(grid);
}

/** 239차: 게임 텍스트 전부를 언어별로 나란히 — CSV(엑셀 · 스프레드시트) · JSON(AI에게 지시문과 함께) · 문제 있는 줄만도 */
const TEXT_MODS = import.meta.glob(['./i*.ts', './abouttext.ts', './legaltext.ts', './helptext.ts', './ledger231.ts', './ledger232.ts', './ledger236.ts', './traits.ts', './names.ts', './nation.ts', './jobs.ts', './lobby123.ts', './hire.ts', './hell.ts', './archery.ts', './feather173.ts', './heavenworld.ts', './home.ts', './dialogbook.ts']);
function textsCard() {
  const card = h('section', 'card chars');
  card.append(h('h2', '', '게임 텍스트 내려받기 (한국어 · 태국어 · 영어 나란히)'));
  const st = h('p', 'status', '글을 모으는 중…');
  const row = h('div', 'actions');
  const sum = h('pre', 'lines-preview');
  card.append(st, row, sum);
  void (async () => {
    const { collectTexts, textsCsv, textsJson } = await import('./textbook.ts');
    const mods: Record<string, unknown> = {};
    for (const [p, load] of Object.entries(TEXT_MODS)) { if (p.endsWith('/textbook.ts') || p.endsWith('/textfiles.ts')) continue; try { mods[p] = await load(); } catch { /* 읽지 못한 파일은 건너뛴다 */ } }
    const rows = collectTexts(mods), bad = rows.filter((r) => r.issues.length);
    const kinds = new Map<string, number>();
    for (const r of bad) for (const i of r.issues) { const k = i.replace(/ ko:.*$/, '').replace(/\(.*\)$/, ''); kinds.set(k, (kinds.get(k) ?? 0) + 1); }
    st.textContent = `모두 ${rows.length.toLocaleString('en-US')}줄 · 자동 점검이 짚은 줄 ${bad.length.toLocaleString('en-US')}줄 (파일 ${Object.keys(mods).length}개)`;
    const day = new Date().toISOString().slice(0, 10);
    const dl = (text: string, name: string, type: string) => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([text], { type }));
      a.download = name; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    };
    const btn = (label: string, primary: boolean, go: () => void) => { const b = h('button', primary ? 'primary' : '', label); b.onclick = go; row.append(b); };
    btn('AI 검토용 JSON (지시문 포함)', true, () => dl(textsJson(rows), `heavensmanual-texts-${day}.json`, 'application/json;charset=utf-8'));
    btn('엑셀 · 시트용 CSV', false, () => dl('\ufeff' + textsCsv(rows), `heavensmanual-texts-${day}.csv`, 'text/csv;charset=utf-8'));
    btn(`문제 있는 줄만 JSON (${bad.length})`, false, () => dl(textsJson(bad), `heavensmanual-texts-issues-${day}.json`, 'application/json;charset=utf-8'));
    sum.textContent = [...kinds].sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k}: ${n}`).join('\n') + '\n\n— 앞부분 —\n' + rows.slice(0, 12).map((r) => `${r.id}\n  ko ${r.ko}\n  th ${r.th}\n  en ${r.en}`).join('\n');
  })();
  return card;
}

/** 240차 텍스트 변경 기록 게시판: 차수마다 새 글 · 고친 글 · 지운 글 (tools/i18n-log.ts 가 남긴 src/textlog/*.json) — 검토했다고 표시해 두면 '모아 받기'에서 빠진다 */
const TEXT_LOGS = import.meta.glob('./textlog/*.json', { import: 'default' });
const LOG_SEEN = 'hm.admin.textlog.seen';
type LogRow = { id: string; kind: string; ko: string; th: string; en: string; old?: unknown; issues?: string[] };
type LogFile = { round: number; made: string; counts: { added: number; changed: number; removed: number }; guide: string[]; rows: LogRow[]; removed: string[] };
function textLogCard() {
  const card = h('section', 'card hist');
  card.append(h('h2', '', '텍스트 변경 기록'));
  const st = h('p', 'status', '불러오는 중…'), all = h('div', 'actions'), list = h('div', 'hist-list');
  card.append(st, all, list);
  const seenGet = (): number[] => { try { return JSON.parse(localStorage.getItem(LOG_SEEN) ?? '[]'); } catch { return []; } };
  const seenSet = (v: number[]) => { try { localStorage.setItem(LOG_SEEN, JSON.stringify(v)); } catch { /* 무시 */ } };
  const dl = (obj: unknown, name: string) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(obj, null, 1)], { type: 'application/json;charset=utf-8' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
  void (async () => {
    const logs: LogFile[] = [];
    for (const load of Object.values(TEXT_LOGS)) { try { logs.push((await load()) as LogFile); } catch { /* 무시 */ } }
    logs.sort((a, b) => b.round - a.round);
    const draw = () => {
      const seen = new Set(seenGet()), todo = logs.filter((l) => !seen.has(l.round));
      st.textContent = logs.length ? `기록 ${logs.length}개 · 검토 안 한 차수 ${todo.length}개` : '아직 기록이 없습니다.';
      all.innerHTML = '';
      if (todo.length) {
        const b = h('button', 'primary', `검토 안 한 ${todo.length}개 차수를 한 파일로`);
        b.onclick = () => { // 같은 글이 여러 차수에 있으면 가장 새 차수의 것으로 하나만
          const by = new Map<string, LogRow & { round: number }>();
          for (const l of [...todo].sort((a, b2) => a.round - b2.round)) for (const r of l.rows) by.set(r.id, { ...r, round: l.round });
          dl({ game: "Heaven's Manual", rounds: todo.map((l) => l.round).sort((a, b2) => a - b2), made: new Date().toISOString(), guide: todo[0].guide, count: by.size, rows: [...by.values()] }, `heavensmanual-textlog-${todo.map((l) => l.round).sort((a, b2) => a - b2).join('-')}.json`);
        };
        all.append(b);
      }
      list.innerHTML = '';
      for (const l of logs) {
        const row = h('div', 'hist-item'), done = seen.has(l.round);
        row.append(h('b', '', `${l.round}차`), h('span', '', ` ${l.made.slice(0, 10)} · 새 글 ${l.counts.added} · 고친 글 ${l.counts.changed} · 지운 글 ${l.counts.removed}${done ? ' · 검토함' : ''}`));
        const get = h('button', '', '내려받기'); get.onclick = () => dl(l, `heavensmanual-textlog-${l.round}.json`);
        const mark = h('button', '', done ? '검토 안 함으로' : '검토함으로'); mark.onclick = () => { const v = new Set(seenGet()); if (done) v.delete(l.round); else v.add(l.round); seenSet([...v]); draw(); };
        row.append(get, mark);
        const peek = h('pre', 'lines-preview'); peek.textContent = l.rows.slice(0, 6).map((r) => `${r.kind === 'added' ? '+' : '~'} ${r.id}\n  ko ${r.ko}\n  th ${r.th}\n  en ${r.en}`).join('\n') + (l.rows.length > 6 ? `\n… 모두 ${l.rows.length}줄` : '');
        row.append(peek);
        list.append(row);
      }
    };
    draw();
  })();
  return card;
}

/** 42차: 대화문 내려받기 (언어 하나씩 또는 셋을 나란히) */
function linesCard() {
  const card = h('section', 'card chars');
  card.append(h('h2', '', '인물·악마별 대화문 내려받기'));
  const row = h('div', 'actions');
  const dev = (navigator.language || 'en').slice(0, 2);
  const order: [Lang[], string][] = [[['ko'], '한국어'], [['th'], 'ภาษาไทย'], [['en'], 'English'], [['ko', 'th', 'en'], '세 언어 나란히']];
  order.sort((a, b) => (a[0].length === 1 && a[0][0] === dev ? -1 : b[0].length === 1 && b[0][0] === dev ? 1 : 0)); // 기기 언어를 먼저
  for (const [langs, label] of order) {
    const b = h('button', langs.length === 1 && langs[0] === dev ? 'primary' : '', label);
    b.onclick = () => {
      const text = dialogBook(langs);
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob(['\ufeff' + text], { type: 'text/plain;charset=utf-8' }));
      a.download = `heavensmanual-lines-${langs.join('-')}-${new Date().toISOString().slice(0, 10)}.txt`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    };
    row.append(b);
  }
  const pre = h('pre', 'lines-preview');
  pre.textContent = dialogBook([order[0][0][0]]).split('\n').slice(0, 60).join('\n') + '\n…';
  card.append(row, h('p', 'status', '미리 보기 (앞부분)'), pre);
  return card;
}

/** 관리자 캐릭터: 아이디로 지정·해제, 지금 지정된 계정 목록 */
/** 170차 업데이트 기록 게시판: 맨 위에 아직 하지 않은 계획, 아래로 차수마다 (최근이 위) — 찾기 칸으로 거른다 */
function adminHistory() {
  const box = h('section', 'card hist');
  const top = h('div', 'hist-top');
  const q = h('input') as HTMLInputElement; q.type = 'search'; q.placeholder = '찾기 (예: 서큐버스 · 170)';
  const st = h('p', 'status', '불러오는 중…');
  top.append(q, st);
  const plansBox = h('div', 'hist-plans'), list = h('div', 'hist-list');
  box.append(top, plansBox, list);
  type It = { h: string; d: string; s: string };
  type Rd = { n: number; from: string; to: string; items: It[] };
  let data: { at: string; rounds: Rd[]; misc: It[]; plans: { since: number; title: string; note: string }[] } | null = null;
  const draw = () => {
    if (!data) return;
    const f = q.value.trim().toLowerCase();
    const hit = (x: string) => !f || x.toLowerCase().includes(f);
    plansBox.innerHTML = '';
    const ps = data.plans.filter((p) => hit(`${p.title} ${p.note} ${p.since}`));
    if (ps.length) {
      plansBox.append(h('h3', '', `아직 하지 않은 계획 · ${ps.length}`));
      for (const p of ps) { const r = h('div', 'hist-plan'); r.append(h('b', '', p.title), h('span', 'since', `${p.since}차부터`), h('p', '', p.note)); plansBox.append(r); }
    }
    list.innerHTML = '';
    let shown = 0;
    for (const r of data.rounds) {
      const items = r.items.filter((it) => hit(`${r.n}차 ${it.s} ${it.h}`));
      if (!items.length) continue;
      const d = h('details', 'hist-round') as HTMLDetailsElement;
      if (shown < 3 || f) d.open = true;
      const sm = h('summary');
      sm.append(h('b', '', `${r.n}차`), h('span', 'date', r.from === r.to ? r.to : `${r.from} ~ ${r.to}`), h('span', 'cnt', `${items.length}건`));
      d.append(sm);
      const ul = h('ul');
      for (const it of items) { const li = h('li'); li.append(h('span', 'txt', it.s), h('code', '', it.h)); ul.append(li); }
      d.append(ul);
      list.append(d);
      shown++;
    }
    st.textContent = `차수 ${data.rounds.length}개 · 기록 ${data.at.slice(0, 10)} 기준${f ? ` · 찾은 차수 ${shown}` : ''}`;
  };
  q.oninput = draw;
  void (async () => {
    try {
      const r = await fetch('api/history', { headers: { 'x-admin-key': key } });
      if (r.status === 401) { showLogin('다시 로그인해 주세요.'); return; }
      if (!r.ok) throw new Error(String(r.status));
      data = await r.json();
      draw();
    } catch (e) { st.textContent = `불러오지 못했습니다 (${(e as Error).message})`; }
  })();
  return box;
}

/** 170차 게임 백업: 단추로 지금 백업 · 디스크(Vercel Blob)에 쌓인 백업 목록 · 내려받으면 브라우저에서 풀어 .json 으로 */
function adminBackup() {
  const box = h('section', 'card hist');
  const row = h('div', 'actions');
  const now = h('button', 'primary', '지금 백업하고 받기');
  const st = h('p', 'status', '');
  const note = h('p', 'where', '');
  row.append(now);
  const list = h('div', 'bk-list');
  box.append(h('h2', '', '게임 백업'), note, row, st, list);
  const fmtSize = (n: number) => (n > 1 << 20 ? `${(n / (1 << 20)).toFixed(1)}MB` : `${Math.max(1, Math.round(n / 1024))}KB`);
  /** 'HMB1' + iv(12) + 암호문 + 태그 → gzip 풀어 JSON 글 */
  const open = async (buf: ArrayBuffer) => {
    const u8 = new Uint8Array(buf);
    if (String.fromCharCode(...u8.slice(0, 4)) !== 'HMB1') throw new Error('파일 꼴이 다릅니다');
    const k = await crypto.subtle.importKey('raw', await crypto.subtle.digest('SHA-256', new TextEncoder().encode('hm-backup:' + key)), 'AES-GCM', false, ['decrypt']);
    let plain: ArrayBuffer;
    try { plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u8.slice(4, 16) }, k, u8.slice(16)); } catch { throw new Error('풀 수 없습니다 — 관리자 비밀번호가 백업할 때와 다릅니다'); }
    const ds = new Blob([plain]).stream().pipeThrough(new DecompressionStream('gzip'));
    return await new Response(ds).text();
  };
  const save = (text: string, name: string) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    a.download = name;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
  const fetchSave = async (url: string, pathname: string) => {
    st.textContent = '내려받는 중…';
    const r = await fetch(url, { cache: 'no-store' });
    if (!r.ok) throw new Error(`blob ${r.status}`);
    const text = await open(await r.arrayBuffer());
    const name = `heavensmanual-backup-${pathname.replace(/^backups\//, '').replace(/-[A-Za-z0-9]+\.hmb$/, '').replace(/\.hmb$/, '')}.json`;
    save(text, name);
    st.textContent = `받았습니다 · ${name} (${fmtSize(text.length)})`;
  };
  const refresh = async () => {
    list.innerHTML = '';
    try {
      const r = await fetch('api/backup?list=1', { headers: { 'x-admin-key': key } });
      if (r.status === 401) { showLogin('다시 로그인해 주세요.'); return; }
      const j = await r.json();
      if (!r.ok) throw new Error(j.error ?? String(r.status));
      note.textContent = `날마다 한 번(방콕 새벽 2시쯤) 저절로 쌓이고 ${j.keepDays}일이 지나면 지워집니다.${j.cron ? '' : ' · 지금은 자동 백업이 꺼져 있습니다 (서버에 CRON_SECRET이 없음)'} 파일은 관리자 비밀번호로 잠겨 있어 이 페이지에서만 풀립니다.`;
      if (!j.items.length) { list.append(h('p', 'where', '아직 쌓인 백업이 없습니다.')); return; }
      for (const b of j.items as { pathname: string; url: string; size: number; at: string }[]) {
        const line = h('div', 'bk-row');
        const when = new Date(b.at);
        const dl = h('button', '', '받기');
        dl.onclick = async () => { dl.disabled = true; try { await fetchSave(b.url, b.pathname); } catch (e) { st.textContent = `받지 못했습니다 — ${(e as Error).message}`; } dl.disabled = false; };
        line.append(h('span', 'date', when.toLocaleString('ko-KR', { dateStyle: 'medium', timeStyle: 'short' })), h('span', 'kind', /-daily/.test(b.pathname) ? '자동' : '단추'), h('span', 'size', fmtSize(b.size)), dl);
        list.append(line);
      }
    } catch (e) { list.append(h('p', 'where', `목록을 불러오지 못했습니다 — ${(e as Error).message}`)); }
  };
  now.onclick = async () => {
    now.disabled = true; st.textContent = '백업하는 중…';
    try {
      const r = await fetch('api/backup', { method: 'POST', headers: { 'x-admin-key': key } });
      if (r.status === 401) { showLogin('다시 로그인해 주세요.'); return; }
      const j = await r.json();
      if (r.status === 503 && j.error === 'nofn') throw new Error('DB에 백업 함수가 아직 없습니다 (DB 적용이 필요합니다)');
      if (!r.ok) throw new Error(j.error ?? String(r.status));
      await fetchSave(j.url, j.pathname);
      void refresh();
    } catch (e) { st.textContent = `백업하지 못했습니다 — ${(e as Error).message}`; }
    now.disabled = false;
  };
  void refresh();
  return box;
}

function adminChars() {
  const card = h('section', 'card chars');
  card.append(h('h2', '', '관리자 캐릭터 지정'));
  const row = h('div', 'actions');
  const input = h('input');
  input.placeholder = '아이디 (영문 소문자·숫자·밑줄 4~16자)';
  input.autocapitalize = 'none';
  input.spellcheck = false;
  const on = h('button', 'primary', '관리자로 지정');
  const off = h('button', '', '해제');
  row.append(input, on, off);
  const status = h('p', 'status');
  const list = h('ul', 'admin-list');
  card.append(row, status, h('h2', '', '지금 관리자 캐릭터'), list);
  const load = async () => {
    list.innerHTML = '';
    try {
      const r = await fetch('api/admins', { headers: { 'x-admin-key': key } });
      if (r.status === 401) { showLogin('다시 로그인해 주세요.'); return; }
      const j = await r.json();
      const arr = (j.admins ?? []) as { username: string; name: string | null }[];
      if (!arr.length) list.append(h('li', 'muted', '아직 없습니다.'));
      for (const a of arr) list.append(h('li', '', a.name ? `${a.username} · ${a.name}` : a.username));
    } catch {
      list.append(h('li', 'muted', '목록을 불러오지 못했습니다.'));
    }
  };
  const set = async (v: boolean) => {
    const u = input.value.trim().toLowerCase();
    if (!/^[a-z0-9_]{4,16}$/.test(u)) { status.textContent = '아이디 형식이 아닙니다.'; return; }
    on.disabled = off.disabled = true;
    status.textContent = '저장하는 중…';
    try {
      const r = await fetch('api/admins', { method: 'POST', headers: { 'x-admin-key': key, 'content-type': 'application/json' }, body: JSON.stringify({ username: u, on: v }) });
      const j = await r.json().catch(() => ({}));
      status.textContent = j.ok ? (v ? `${u} 계정을 관리자 캐릭터로 지정했습니다.` : `${u} 계정의 관리자 지정을 풀었습니다.`) : j.error === 'no_user' ? '그런 아이디가 없습니다.' : `실패했습니다 (${j.error ?? r.status}).`;
      if (j.ok) { input.value = ''; await load(); }
    } catch {
      status.textContent = '서버에 연결할 수 없습니다.';
    }
    on.disabled = off.disabled = false;
  };
  on.onclick = () => set(true);
  off.onclick = () => set(false);
  void load();
  // 123차: 게임 속 인물 이름 — 가입 아이디 · 게임 이름으로 못 쓴다 (목록은 빌드가 만들고, 이 페이지가 서버에 맞춘다)
  const npc = h('p', 'status');
  card.append(h('h2', '', '쓸 수 없는 이름 (게임 속 인물)'), npc);
  npc.textContent = `${npcNames().length}개 · 서버와 맞추는 중…`;
  void syncNpcNames().then((m) => { npc.textContent = `${npcNames().length}개 · ${m}`; });
  return card;
}

/** 123차: 게임 속 인물 이름 목록을 서버 game_config('npcnames')에 맞춘다 — 관리자 페이지가 열릴 때 한 번 저절로 (새 NPC가 배포되면 따라 바뀐다) */
let npcSync: Promise<string> | null = null;
function syncNpcNames(): Promise<string> {
  return (npcSync ??= (async () => {
    const m = await npcSyncOnce();
    if (!/같은 목록|새로 올렸/.test(m)) npcSync = null; // 실패 · 로그인 전이면 다음에 다시
    return m;
  })());
}
async function npcSyncOnce(): Promise<string> {
  {
    const names = npcNames();
    try {
      const r = await fetch('api/config?key=npcnames', { headers: { 'x-admin-key': key } });
      if (!r.ok) return '서버 목록을 읽지 못했습니다.';
      const cur = (await r.json().catch(() => ({}))) as { names?: string[] };
      if (JSON.stringify(cur.names ?? []) === JSON.stringify(names)) return '서버도 같은 목록입니다.';
      const w = await fetch('api/config', { method: 'POST', headers: { 'x-admin-key': key, 'content-type': 'application/json' }, body: JSON.stringify({ key: 'npcnames', data: { at: new Date().toISOString(), names } }) });
      const j = (await w.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (j.ok) return '서버 목록을 새로 올렸습니다.';
      return j.error === 'bad' ? '서버가 아직 이 목록을 받지 않습니다 (DB 적용 전 — 게임 화면의 검사만 작동).' : '서버에 올리지 못했습니다.';
    } catch { return '서버에 연결할 수 없습니다.'; }
  }
}

/** 50차 드랍 · 금리 설정: 층마다 확률 · 괴물별 노전 · 보상 물건 뽑힐 비중(76차: '무게'에서 이름 바꿈 — 짐 무게와 헷갈림), 현실 은행 금리 */
function adminDrops() {
  type FD = { item?: number; elite?: number; shard?: number; shardBoss?: number; cashMul?: number; cash?: Record<string, [number, number]>; items?: Record<string, number> };
  const card = h('section', 'card drops');
  const stat = h('p', 'status', '불러오는 중…');
  card.append(stat);
  const ko = (k: string) => ITEMS.find((x) => x.key === k)?.name.ko ?? k;
  // 105차: 보상 물건은 유형(소모품 · 반지 · 귀걸이 · 한손검 …)으로 묶고, 묶음 안에서는 싼 것부터 — 더하기 목록도 같은 차례
  const defOf = (k: string) => ITEMS.find((x) => x.key === k);
  const byGroupKey = (a: string, b: string) => { const x = defOf(a), y = defOf(b); return x && y ? byItemGroup(x, y) : x ? -1 : y ? 1 : a.localeCompare(b); };
  const won = (n: number) => `${n.toLocaleString('ko-KR')}닢`;
  const numIn = (v: number | undefined, ph: string, step = '0.1') => { const i = h('input') as HTMLInputElement; i.type = 'number'; i.step = step; i.min = '0'; i.placeholder = ph; if (v !== undefined) i.value = String(v); return i; };
  const pct = (v: number | undefined) => (v === undefined ? undefined : +(v * 100).toFixed(3));
  const get = async (ck: string) => { const r = await fetch(`api/config?key=${ck}`, { headers: { 'x-admin-key': key } }); if (r.status === 401) { showLogin('다시 로그인해 주세요.'); throw new Error('denied'); } return (await r.json()) ?? {}; };
  const put = async (ck: string, data: unknown) => { const r = await fetch('api/config', { method: 'POST', headers: { 'x-admin-key': key, 'content-type': 'application/json' }, body: JSON.stringify({ key: ck, data }) }); return r.json().catch(() => ({})); };
  void (async () => {
    type XC = { cashPerObol?: number; cashFeeRate?: number; cashFeeBase?: number; bahtPerObol?: number; obolFeeRate?: number; obolFeeBase?: number };
    type XW = Partial<Record<keyof typeof XCHW_DEFAULT, number>>;
    type CD = { rare?: number; rareBig?: number; weapon?: number; gun?: number; cashMul?: number; items?: Record<string, number> }; // 122차 현실 도시
    let drops: { floors?: Record<string, FD>; cities?: Record<string, CD>; fbShard?: number; ujuFeather?: number } = {}, bank: { th?: number; kr?: number; fr?: number; us?: number; ec?: number; ae?: number; livret?: number; livretFrom?: string; month?: string; xch?: XC; xchW?: XW } = {};
    try { [drops, bank] = await Promise.all([get('drops'), get('bank')]); } catch { stat.textContent = '불러오지 못했습니다.'; return; }
    stat.remove();
    const readers: (() => void)[] = [];
    const out: { floors: Record<string, FD>; cities?: Record<string, CD>; fbShard?: number; ujuFeather?: number } = { floors: {} };
    // 122차 현실 도시마다의 드랍: 드랍 전용 물건(59차) · 들고 있던 무기(32차) · 권총 · 쓰러진 사람의 돈 배수 — 비우면 기본값
    const cityReaders: (() => void)[] = [];
    // 123차: 초기화 — 칸을 비우고(기본값) 물건 비중을 기본으로. 저장을 눌러야 게임에 적용된다
    const resets: (() => void)[] = [];
    let iFbReset = () => { /* 아래 '모든 층' 칸이 만들어지면 채운다 */ };
    const dirty = h('span', 'drop-dirty', '');
    const resetBtn = (fn: () => void, name: string) => { const b = h('button', 'ghost drop-reset', `${name} 기본값으로 되돌리기`); b.onclick = () => { fn(); dirty.textContent = `${name}: 기본값으로 바꿨습니다 — 아래 "드랍 저장"을 눌러야 적용됩니다`; }; return b; };
    /** 기본 물건은 '끄기'(비중 0 — 줄에 남는다) · 꺼진 것은 '되살리기' · 새로 더한 물건은 '빼기' */
    const offBtn = (k: string, base: Map<string, number>, cur: Map<string, number>, redraw: () => void) => {
      const w = cur.get(k) ?? 0;
      if (!base.has(k)) { const b = h('button', 'danger', '빼기'); b.onclick = () => { cur.delete(k); redraw(); }; return b; }
      if (w > 0) { const b = h('button', 'danger', '끄기'); b.onclick = () => { cur.set(k, 0); redraw(); }; return b; }
      const b = h('button', '', '되살리기'); b.onclick = () => { cur.set(k, base.get(k)!); redraw(); }; return b;
    };
    { const all = h('button', 'danger drop-reset-all', '드랍 설정 전부 기본값으로 (현실 · 지옥 · 모든 층)');
      all.onclick = () => { if (!confirm('현실 도시와 지옥 모든 층의 드랍 설정을 기본값으로 되돌릴까요? (저장을 눌러야 적용됩니다)')) return; for (const r of resets) r(); iFbReset(); dirty.textContent = '모든 드랍 설정을 기본값으로 바꿨습니다 — "드랍 저장"을 눌러야 적용됩니다'; };
      card.append(all); }
    card.append(h('h3', '', '현실 — 도시마다'));
    for (const [ck, cname] of [['bkk', '방콕 (수쿰빗)'], ['seoul', '서울 (강남)'], ['hk', '홍콩 (코즈웨이베이)'], ['paris', '파리 (샹젤리제)'], ['nyc', '뉴욕 (유니언스퀘어)'], ['dubai', '두바이 (마리나)'], ['baba', '바바오요 (구도심)']] as const) { // 164차 파리도 도시 · 187차 뉴욕 · 230차 두바이
      const cd: CD = drops.cities?.[ck] ?? {}, D = REAL_DROP_DEFAULT;
      const det = h('details', 'floor');
      det.append(h('summary', '', `현실 · ${cname}`));
      const grid = h('div', 'drop-grid');
      const iRare = numIn(pct(cd.rare), `${D.rare * 100}`, '0.01'), iBig = numIn(pct(cd.rareBig), `${D.rareBig * 100}`, '0.01'), iWpn = numIn(pct(cd.weapon), `${D.weapon * 100}`, '0.01'), iGun = numIn(pct(cd.gun), `${D.gun * 100}`, '0.01'), iMul = numIn(cd.cashMul, `${D.cashMul}`);
      for (const [lab, el] of [['드랍 전용 물건 %', iRare], ['마피아 · 해결사 %', iBig], ['들고 있던 무기 %', iWpn], ['권총 %', iGun], ['떨어트리는 돈 배수', iMul]] as [string, HTMLElement][]) { const l = h('label', ''); l.append(h('span', '', lab), el); grid.append(l); }
      det.append(grid);
      const base = new Map(realRareTable(false));
      const cur = new Map<string, number>(base);
      for (const [k, w] of Object.entries(cd.items ?? {})) { if (!(w > 0)) { if (base.has(k)) cur.set(k, 0); else cur.delete(k); } else cur.set(k, w); } // 123차: 0으로 끈 기본 물건도 줄에 남긴다 (증발하지 않게)
      const it = h('table', 'drop-table loot');
      const draw = () => {
        it.innerHTML = '<tr><th>드랍 전용 물건</th><th>떨어진 것 중</th><th>기본 비중</th><th>뽑힐 비중</th><th></th></tr>';
        const total = [...cur.values()].reduce((x, y) => x + y, 0) || 1;
        const td = (x: Node | string) => { const t2 = h('td'); t2.append(x); return t2; };
        for (const [k, w] of [...cur.entries()].sort((x, y) => byGroupKey(x[0], y[0]))) {
          const d0 = defOf(k), tr = h('tr'), inp = numIn(+w.toFixed(2), String(base.get(k) ?? '-'), '0.1'), share = h('span', 'pct', `${((w / total) * 100).toFixed(1)}%`);
          inp.oninput = () => { cur.set(k, Math.max(0, Number(inp.value) || 0)); const tt = [...cur.values()].reduce((x, y) => x + y, 0) || 1; share.textContent = `${(((cur.get(k) ?? 0) / tt) * 100).toFixed(1)}%`; };
          const del = offBtn(k, base, cur, draw); if (!(w > 0)) tr.className = 'off';
          tr.append(td(d0 ? `${ko(k)} · ฿${d0.price.toLocaleString('en-US')}` : ko(k)), td(share), td(base.has(k) ? String(base.get(k)) : '새로'), td(inp), td(del)); it.append(tr);
        }
        const tr = h('tr'), sel = h('select') as HTMLSelectElement;
        for (const x of ITEMS.filter((y) => !y.hell && !y.heaven && !cur.has(y.key) && y.cat !== 'goods').sort(byItemGroup) as ItemDef[]) { const o = h('option', '', `${x.name.ko} · ฿${x.price.toLocaleString('en-US')} · ${x.key}`) as HTMLOptionElement; o.value = x.key; sel.append(o); }
        const w0 = numIn(5, '뽑힐 비중', '0.1'), add = h('button', 'primary', '더하기');
        add.onclick = () => { if (sel.value) { cur.set(sel.value, Math.max(0.1, Number(w0.value) || 1)); draw(); } };
        tr.append(td(sel), td(''), td(''), td(w0), td(add)); it.append(tr);
      };
      draw();
      det.append(h('h4', '', '드랍 전용 물건 — 떨어질 때 뽑힐 비중대로 하나 (마피아 · 해결사는 방탄조끼 · 인장 반지가 기본보다 잘 나온다)'), it);
      const reset = () => { for (const i of [iRare, iBig, iWpn, iGun, iMul]) i.value = ''; cur.clear(); for (const [k, w] of base) cur.set(k, w); draw(); };
      resets.push(reset); det.append(resetBtn(reset, cname));
      card.append(det);
      cityReaders.push(() => {
        const rd = (i: HTMLInputElement, scale = 1) => (i.value.trim() === '' ? undefined : Math.max(0, Number(i.value) || 0) / scale);
        const o: CD = { rare: rd(iRare, 100), rareBig: rd(iBig, 100), weapon: rd(iWpn, 100), gun: rd(iGun, 100), cashMul: rd(iMul) };
        const items: Record<string, number> = {};
        for (const [k, w] of base) if (!cur.has(k)) items[k] = 0; else if (Math.abs(cur.get(k)! - w) > 1e-9) items[k] = cur.get(k)!;
        for (const [k, w] of cur) if (!base.has(k)) items[k] = w;
        if (Object.keys(items).length) o.items = items;
        for (const k of Object.keys(o) as (keyof CD)[]) if (o[k] === undefined) delete o[k];
        if (Object.keys(o).length) (out.cities ??= {})[ck] = o;
      });
    }
    card.append(h('h3', '', '지옥 — 층마다'));
    card.append(h('p', 'hint', '적은 숫자가 곧 괴물 한 마리당 실제 확률입니다. 비운 칸은 흐린 글씨의 그 층 기본값을 씁니다 (물건 2% · 사나운 악마 2% · 에틸라 파편은 1층 1%에서 한 층마다 +0.1%). 사나운 악마는 노전 × 2.2, 무리 우두머리는 노전 × 4에 물건 2개 · 파편 25%가 더 붙습니다.'));
    for (let f = 1; f <= OPEN_FLOORS; f++) {
      const fd: FD = drops.floors?.[String(f)] ?? {};
      const det = h('details', 'floor'); // 251차: 1층도 처음엔 접어 둔다 (드랍 · 금리 · 환율에 들어가면 1층이 늘 펼쳐져 있던 것)
      det.append(h('summary', '', `${f}층 · ${FLOORS[f - 1]?.name.ko ?? ''}`));
      const grid = h('div', 'drop-grid');
      const wv = fieldHpMul(f), D0 = dropDefaultAt(wv, f), ph = (v: number) => `${+(v * 100).toFixed(2)}`; // 137차: 비운 칸 = 그 층 기본값 (게임과 같은 식)
      const iItem = numIn(pct(fd.item), ph(D0.item)), iElite = numIn(pct(fd.elite), ph(D0.elite)), iShard = numIn(pct(fd.shard), ph(D0.shard)), iShardB = numIn(pct(fd.shardBoss), `${DROP_DEFAULT.shardBoss * 100}`), iMul = numIn(fd.cashMul, `${DROP_DEFAULT.cashMul}`, '0.05');
      for (const [lab, el] of [['물건 확률 %', iItem], ['사나운 악마 물건 %', iElite], ['에틸라 파편 %', iShard], ['층주 파편 %', iShardB], ['노전 배수', iMul]] as [string, HTMLElement][]) { const l = h('label', ''); l.append(h('span', '', lab), el); grid.append(l); }
      det.append(grid);
      // 괴물별 노전
      const mons = [...(FLOORS[f - 1]?.monsters ?? []), FLOORS[f - 1]?.boss].filter(Boolean) as string[];
      const mt = h('table', 'drop-table');
      mt.innerHTML = '<tr><th>악마</th><th>기본 노전</th><th>최소</th><th>최대</th><th>한 마리 실제</th></tr>';
      const mIns: [string, HTMLInputElement, HTMLInputElement][] = [];
      const mulNow = () => (iMul.value.trim() === '' ? DROP_DEFAULT.cashMul : Math.max(0, Number(iMul.value) || 0));
      const real: (() => void)[] = [];
      for (const k of mons) {
        const m = MONSTERS[k]; if (!m) continue;
        const tr = h('tr'); const c = fd.cash?.[k];
        const a = numIn(c?.[0], String(m.notes[0]), '1'), b = numIn(c?.[1], String(Math.round(m.notes[1] * 1.8)), '1');
        const td = (x: Node | string) => { const t2 = h('td'); t2.append(x); return t2; };
        // 137차: 게임이 실제로 곱하는 몫 — 보통 악마 × 층 × 체력 몫 · 층주 × 층주 몫 (BOSS_PAY) · 둘 다 노전 배수까지
        const k0 = m.boss ? BOSS_PAY[k] ?? 1 : f * wv, lo0 = m.notes[0], hi0 = Math.round(m.notes[1] * 1.8), out1 = h('span', 'pct');
        const upd = () => { const lo = a.value.trim() === '' ? lo0 : Math.max(0, Math.round(Number(a.value) || 0)), hi = Math.max(lo, b.value.trim() === '' ? hi0 : Math.round(Number(b.value) || 0)), r = k0 * mulNow(); out1.textContent = `${Math.max(1, Math.round(lo * r)).toLocaleString()}~${Math.max(1, Math.round(hi * r)).toLocaleString()}`; };
        a.addEventListener('input', upd); b.addEventListener('input', upd); real.push(upd); upd();
        tr.append(td(`${m.name.ko}${m.boss ? ' (층주)' : ''}`), td(`${lo0}~${hi0}`), td(a), td(b), td(out1));
        mt.append(tr); mIns.push([k, a, b]);
      }
      iMul.addEventListener('input', () => { for (const u of real) u(); });
      det.append(h('h4', '', `악마마다 떨어뜨리는 노전 — 한 마리 실제 = 노전 × ${+(f * wv).toFixed(2)} (층 ${f} × 체력 몫 ${wv}) × 노전 배수 · 층주는 × 층주 몫`), mt);
      // 보상 물건: 뽑힐 비중 (76차: '무게' → '뽑힐 비중', 떨어진 것 중 % · 한 마리당 %를 함께)
      const base = new Map(HELL_LOOT[f] ?? []);
      const cur = new Map<string, number>(base);
      for (const [k, w] of Object.entries(fd.items ?? {})) { if (!(w > 0)) { if (base.has(k)) cur.set(k, 0); else cur.delete(k); } else cur.set(k, w); } // 123차: 0으로 끈 기본 물건도 줄에 남긴다 (증발하지 않게)
      const it = h('table', 'drop-table loot');
      const fmt = (v: number) => (v >= 1 ? v.toFixed(1) : v >= 0.1 ? v.toFixed(2) : v.toFixed(3)) + '%';
      const rate = () => (iItem.value.trim() === '' ? D0.item : Math.min(1, Math.max(0, Number(iItem.value) || 0) / 100)); // 137차: 비운 칸은 그 층 기본값
      const shares: [string, HTMLElement, HTMLElement][] = [];
      const relabel = () => {
        const total = [...cur.values()].reduce((x, y) => x + y, 0) || 1, r = rate();
        for (const [k, a, b] of shares) { const w = cur.get(k) ?? 0; a.textContent = fmt((w / total) * 100); b.textContent = fmt((w / total) * r * 100); }
      };
      const drawItems = () => {
        shares.length = 0;
        it.innerHTML = '<tr><th>보상 물건</th><th>떨어진 것 중</th><th>한 마리당</th><th>기본 비중</th><th>뽑힐 비중</th><th></th></tr>';
        let lastG = '';
        for (const [k, w] of [...cur.entries()].sort((x, y) => byGroupKey(x[0], y[0]))) {
          const d0 = defOf(k), g0 = d0 ? itemGroup(d0)[1] : '기타';
          if (g0 !== lastG) { lastG = g0; const gr = h('tr', 'group'); const th = h('th', '', g0); th.setAttribute('colspan', '6'); gr.append(th); it.append(gr); }
          const tr = h('tr'); const inp = numIn(+w.toFixed(2), String(base.get(k) ?? '-'), '0.1'); inp.dataset.k = k;
          inp.oninput = () => { cur.set(k, Math.max(0, Number(inp.value) || 0)); relabel(); };
          const del = offBtn(k, base, cur, drawItems); if (!(w > 0)) tr.className = 'off';
          const td = (x: Node | string) => { const t2 = h('td'); t2.append(x); return t2; };
          const a = h('span', 'pct'), b = h('span', 'pct'); shares.push([k, a, b]);
          tr.append(td(d0 ? `${ko(k)} · ${won(d0.price)}` : ko(k)), td(a), td(b), td(base.has(k) ? String(+base.get(k)!.toFixed(2)) : '새로'), td(inp), td(del));
          it.append(tr);
        }
        const tr = h('tr'); const sel = h('select') as HTMLSelectElement;
        { const groups = new Map<string, HTMLOptGroupElement>();
          for (const x of ITEMS.filter((y) => y.hell && !cur.has(y.key)).sort(byItemGroup) as ItemDef[]) {
            const gname = itemGroup(x)[1];
            let og = groups.get(gname); if (!og) { og = h('optgroup') as HTMLOptGroupElement; og.label = gname; groups.set(gname, og); sel.append(og); }
            const o = h('option', '', `${x.name.ko} · ${won(x.price)} · ${x.key}`) as HTMLOptionElement; o.value = x.key; og.append(o);
          } }
        const w0 = numIn(2, '뽑힐 비중', '0.1'); const add = h('button', 'primary', '더하기');
        add.onclick = () => { if (sel.value) { cur.set(sel.value, Math.max(0.1, Number(w0.value) || 1)); drawItems(); } };
        const td = (x: Node | string) => { const t2 = h('td'); t2.append(x); return t2; };
        tr.append(td(sel), td(''), td(''), td(''), td(w0), td(add)); it.append(tr);
        relabel();
      };
      iItem.addEventListener('input', relabel);
      drawItems();
      const reset = () => { for (const i of [iItem, iElite, iShard, iShardB, iMul]) i.value = ''; for (const [, a, b] of mIns) { a.value = ''; b.value = ''; } for (const u of real) u(); cur.clear(); for (const [k, w] of base) cur.set(k, w); drawItems(); };
      resets.push(reset);
      det.append(h('h4', '', '보상 물건 — 물건이 떨어질 때(위의 물건 확률) 뽑힐 비중대로 하나를 고른다'), h('p', 'hint', '뽑힐 비중은 퍼센트가 아니라 서로의 비율입니다 (비중 2는 비중 1보다 두 배 자주). 한 마리당 = 물건 확률 × 떨어진 것 중 %. 깊은 층일수록 장비의 기본 비중이 저절로 커집니다 (층마다 +35%).' + (f === 7 ? ' 감옥문 열쇠는 이 표와 따로 떨어집니다 (한 마리당 8% · 사나운 것 · 우두머리 18% · 층주는 늘 2개).' : '')), it);
      det.append(resetBtn(reset, `${f}층`));
      card.append(det);
      readers.push(() => {
        const o: FD = {};
        const rd = (i: HTMLInputElement, scale = 1) => (i.value.trim() === '' ? undefined : Math.max(0, Number(i.value) || 0) / scale);
        o.item = rd(iItem, 100); o.elite = rd(iElite, 100); o.shard = rd(iShard, 100); o.shardBoss = rd(iShardB, 100); o.cashMul = rd(iMul);
        const cash: Record<string, [number, number]> = {};
        for (const [k, a, b] of mIns) if (a.value.trim() !== '' || b.value.trim() !== '') { const m = MONSTERS[k]; const lo = a.value.trim() === '' ? m.notes[0] : Math.max(0, Math.round(Number(a.value))); const hi = b.value.trim() === '' ? Math.round(m.notes[1] * 1.8) : Math.max(lo, Math.round(Number(b.value))); cash[k] = [lo, hi]; }
        if (Object.keys(cash).length) o.cash = cash;
        const items: Record<string, number> = {};
        for (const [k, w] of base) if (!cur.has(k)) items[k] = 0; else if (Math.abs(cur.get(k)! - w) > 1e-9) items[k] = cur.get(k)!;
        for (const [k, w] of cur) if (!base.has(k)) items[k] = w;
        if (Object.keys(items).length) o.items = items;
        for (const k of Object.keys(o) as (keyof FD)[]) if (o[k] === undefined) delete o[k];
        out.floors[String(f)] = o;
      });
    }
    const gl = h('div', 'drop-grid'); const iFb = numIn(pct(drops.fbShard), `${DROP_DEFAULT.fbShard * 100}`);
    { const l = h('label', ''); l.append(h('span', '', '기사 악마 · 구역 우두머리의 파편 하나하나 %'), iFb); gl.append(l); }
    const iFe = numIn(drops.ujuFeather === undefined ? undefined : +(drops.ujuFeather * 100).toPrecision(6), `${DROP_DEFAULT.ujuFeather * 100}`, '0.0001'); // 107차
    { const l = h('label', ''); l.append(h('span', '', '우주새 깃털 % (13층 인시토르)'), iFe); gl.append(l); }
    card.append(h('h4', '', '모든 층'), gl);
    iFbReset = () => { iFb.value = ''; iFe.value = ''; };
    const save = h('button', 'primary', '드랍 저장'); const st1 = h('span', 'muted', '');
    save.onclick = async () => {
      out.floors = {}; for (const r of readers) r();
      delete out.cities; for (const r of cityReaders) r(); // 122차 현실 도시
      if (iFb.value.trim() !== '') out.fbShard = Math.max(0, Number(iFb.value) || 0) / 100; else delete out.fbShard;
      if (iFe.value.trim() !== '') out.ujuFeather = Math.min(1, Math.max(0, Number(iFe.value) || 0) / 100); else delete out.ujuFeather; // 107차
      save.disabled = true; st1.textContent = '저장하는 중…';
      const j = await put('drops', out); st1.textContent = j.ok ? '저장했습니다. 10분 안에 적용됩니다.' : '저장하지 못했습니다.'; save.disabled = false;
      if (j.ok) dirty.textContent = '';
    };
    const row1 = h('div', 'actions'); row1.append(save, st1, dirty); card.append(row1);
    // 현실 은행 금리 (연 %, 한 달에 한 번)
    const bg = h('div', 'drop-grid');
    const iTh = numIn(bank.th, String(BANK_DEFAULT.th), '0.05'), iKr = numIn(bank.kr, String(BANK_DEFAULT.kr), '0.05');
    const iFr = numIn(bank.fr, String(BANK_DEFAULT.fr), '0.05'), iUs = numIn(bank.us, String(BANK_DEFAULT.us), '0.05'); // 190차
    const iEc = numIn(bank.ec, String(BANK_DEFAULT.ec), '0.05'); // 311차 에콰도르(바바오요)
    const iAe = numIn(bank.ae, String(BANK_DEFAULT.ae), '0.05'); // 230차 아랍에미리트(두바이)
    const iLv = numIn(bank.livret, String(LIVRET_SCHED.filter(([f]) => f <= new Date().toISOString().slice(0, 10)).pop()?.[1] ?? BANK_DEFAULT.livret), '0.05'); // 191차 리브레 A (2월 1일 · 8월 1일) · 192차 비워 두면 일정대로
    const iLvFrom = document.createElement('input'); iLvFrom.type = 'date'; iLvFrom.value = bank.livretFrom ?? ''; // 192차: 그 금리를 적용할 날 (비우면 저장한 날)
    for (const [lab, el] of [['태국 연 금리 %', iTh], ['한국 연 금리 %', iKr], ['유로존(파리) 연 금리 %', iFr], ['미국(뉴욕) 연 금리 %', iUs], ['아랍에미리트(두바이) 연 금리 %', iAe], ['에콰도르(바바오요) 연 금리 %', iEc], ['파리 리브레 A 연 금리 % (비과세 · 비우면 일정대로)', iLv], ['리브레 A 적용일', iLvFrom]] as [string, HTMLElement][]) { const l = h('label', ''); l.append(h('span', '', lab), el); bg.append(l); }
    card.append(h('h4', '', `현실 은행 금리 (지금 적용: ${bank.month ?? '기본값'})`), bg);
    const saveB = h('button', 'primary', '금리 저장'); const st2 = h('span', 'muted', '');
    saveB.onclick = async () => {
      const d = new Date(); const month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const data: Record<string, unknown> = { month };
      if (iTh.value.trim() !== '') data.th = Math.max(0, Number(iTh.value) || 0);
      if (iKr.value.trim() !== '') data.kr = Math.max(0, Number(iKr.value) || 0);
      if (iFr.value.trim() !== '') data.fr = Math.max(0, Number(iFr.value) || 0);
      if (iUs.value.trim() !== '') data.us = Math.max(0, Number(iUs.value) || 0);
      if (iEc.value.trim() !== '') data.ec = Math.max(0, Number(iEc.value) || 0); // 311차
      if (iAe.value.trim() !== '') data.ae = Math.max(0, Number(iAe.value) || 0); // 230차
      if (iLv.value.trim() !== '') { data.livret = Math.max(0, Number(iLv.value) || 0); data.livretFrom = iLvFrom.value || `${month}-${String(d.getDate()).padStart(2, '0')}`; }
      if (bank.xch) data.xch = bank.xch; // 98차: 같은 'bank' 설정에 있는 환전 비율은 그대로 둔다
      if (bank.xchW) data.xchW = bank.xchW; // 102차 원화 환전도
      saveB.disabled = true; const j = await put('bank', data); if (j.ok) bank = data as typeof bank; st2.textContent = j.ok ? `저장했습니다 (${month}).` : '저장하지 못했습니다.'; saveB.disabled = false;
    };
    const row2 = h('div', 'actions'); row2.append(saveB, st2); card.append(row2);
    // 102차 환전 (현실 ↔ 지옥) — 모든 값을 원화로. 환생할 때 '1닢 = ₩' · 지옥 갈 때 '₩ = 1닢'. 저장은 'bank' 설정의 xchW (98차 바트 칸 xch는 더 쓰지 않는다)
    const W0: XW = bank.xchW ?? {}, D = XCHW_DEFAULT;
    const fld = (k: keyof typeof XCHW_DEFAULT, step: string) => numIn(W0[k], String(D[k]), step);
    const F = {
      sellWon: fld('sellWon', '1'), sellFeePct: fld('sellFeePct', '1'), sellFeeWon: fld('sellFeeWon', '100'),
      buyWon: fld('buyWon', '10'), buyFeePct: fld('buyFeePct', '1'), buyFeeWon: fld('buyFeeWon', '100'),
      inMaxPct: fld('inMaxPct', '0.5'), evilZero: fld('evilZero', '1'),
      outPerPct: fld('outPerPct', '0.01'), outMaxPct: fld('outMaxPct', '0.5'),
      goodWonHeaven: fld('goodWonHeaven', '1000'), goodWonOther: fld('goodWonOther', '1000'),
    };
    const group = (title: string, rows: [string, HTMLInputElement][]) => {
      const g = h('div', 'drop-grid'); for (const [lab, el] of rows) { const l = h('label', ''); l.append(h('span', '', lab), el); g.append(l); }
      return [h('h5', 'xch-sub', title), g];
    };
    const v = (k: keyof typeof XCHW_DEFAULT) => { const i = F[k]; return i.value.trim() === '' ? D[k] : Math.max(0, Number(i.value) || 0); };
    const xPrev = h('div', 'hint xch-prev');
    const W = (n: number) => `₩${Math.round(n).toLocaleString('en-US')}`, B = (won: number) => `฿${Math.round(won / WON).toLocaleString('en-US')}`, N = (n: number) => `${Math.floor(n).toLocaleString('en-US')}닢`;
    const preview = () => {
      const sw = Math.max(0.0001, v('sellWon')), sf = Math.min(95, v('sellFeePct')) / 100, sb = v('sellFeeWon');
      const bw = Math.max(0.0001, v('buyWon')), bf = Math.min(95, v('buyFeePct')) / 100, bb = v('buyFeeWon');
      const inMax = Math.min(100, v('inMaxPct')) / 100, zero = Math.max(1, v('evilZero')), per = v('outPerPct') / 100, outMax = Math.min(100, v('outMaxPct')) / 100;
      // 환생할 때: 노전 100,000닢 · 쓰러짐 40 (103차: 쓰러진 횟수만 센다)
      const own = 100_000, died = 40, paid = died, share = Math.min(outMax, paid * per), n = Math.floor(own * share);
      const gross = n * sw, fee = gross * sf + sb, net = Math.max(0, gross - fee);
      // 지옥 갈 때: 통장 ₩10,000,000 · 악업 10
      const bank0 = 10_000_000, evil = 10, ishare = Math.max(0, inMax * (1 - evil / zero)), cap = bank0 * ishare;
      const k = Math.max(0, Math.floor(Math.min(cap, (bank0 - bb) / (1 + bf)) / bw)), cost = k * bw, kfee = cost * bf + bb;
      // 한 바퀴 (한도 없이): ₩1,000,000 → 노전 → 원화
      const loop = Math.max(0, ((1_000_000 - bb) / (1 + bf) / bw) * sw * (1 - sf) - sb);
      const ppp = 120;
      const lines = [
        `환생할 때 — 노전 ${N(own)} · 쓰러짐 ${paid}번 → 몫 ${(share * 100).toFixed(1)}% = ${N(n)} → ${W(gross)} − 수수료 ${W(fee)} = 받는 돈 ${W(net)} (${B(net)})`,
        `지옥 갈 때 — 통장 ${W(bank0)} · 악업 ${evil} → 몫 ${(ishare * 100).toFixed(1)}% = ${W(cap)}까지 → ${N(k)} (값 ${W(cost)} + 수수료 ${W(kfee)}, 통장에서)`,
        `한 바퀴 — ${W(1_000_000)}을 노전으로 샀다가 다시 원화로 바꾸면 ${W(loop)} (${(loop / 10_000).toFixed(1)}%)만 남는다. 1닢의 지옥 물가 값어치는 약 ${W(ppp)} (같은 공격력 무기 값으로 견줌) — 살 때 ${(bw / ppp).toFixed(1)}배 · 팔 때 ${(sw / ppp).toFixed(2)}배`,
        '환생 지원금 (257차 고정) — 쓰고 남은 선업 5점마다 $1 (천국) · 25점마다 $1 (경계) · 지옥은 없음 · 지난 생 기부액의 10%는 기부 캐시백 · 선업 100~5,000은 환생 쇼핑에',
      ];
      xPrev.replaceChildren(...lines.map((t2) => h('p', '', t2)));
    };
    for (const el of Object.values(F)) el.addEventListener('input', preview);
    preview();
    card.append(h('h4', '', '환전 (현실 ↔ 지옥) · 원화 기준'),
      h('p', 'hint', '모든 돈은 원화로 적습니다(바트는 ÷40으로 저절로). 비워 두면 기본값(흐린 숫자). 성소의 지전송금 값은 \'지옥 갈 때\' 를 씁니다 (천상은행 지옥송금은 238차에 없앴습니다). 저장하면 10분 안에 모든 접속자에게 적용됩니다.'),
      ...group('환생할 때 (원화를 산다)', [['1닢 = ₩', F.sellWon], ['수수료 % (받을 돈에서)', F.sellFeePct], ['기본 수수료 ₩', F.sellFeeWon]]),
      ...group('지옥 갈 때 (노전을 산다)', [['₩ = 1닢', F.buyWon], ['수수료 % (통장에서 더)', F.buyFeePct], ['기본 수수료 ₩', F.buyFeeWon]]),
      ...group('한도 — 업에 따라', [['지옥 갈 때 · 통장의 최대 %', F.inMaxPct], ['지옥 갈 때 · 이 악업이면 0%', F.evilZero], ['환생할 때 · 쓰러짐 1번마다 %', F.outPerPct], ['환생할 때 · 최대 %', F.outMaxPct]]),
      xPrev);
    const saveX = h('button', 'primary', '환전 저장'); const st3 = h('span', 'muted', '');
    saveX.onclick = async () => {
      const xw: XW = {};
      for (const [k, el] of Object.entries(F) as [keyof typeof XCHW_DEFAULT, HTMLInputElement][]) if (el.value.trim() !== '') xw[k] = Math.max(0, Number(el.value) || 0);
      const data = { ...bank, xchW: xw };
      saveX.disabled = true; st3.textContent = '저장하는 중…';
      const j = await put('bank', data); if (j.ok) bank = data; st3.textContent = j.ok ? '저장했습니다. 10분 안에 적용됩니다.' : '저장하지 못했습니다.'; saveX.disabled = false;
    };
    const row3 = h('div', 'actions'); row3.append(saveX, st3); card.append(row3);
  })();
  return card;
}

/** 88차 약관 · 회사 정보: 회사 정보(두 문서 공통) · 시행일 · 이용약관 · 개인정보처리방침 (한국어 · 태국어 · 영어). 비우면 기본 글 */
function adminLegal() {
  const card = h('section', 'card drops legal');
  const stat = h('p', 'status', '불러오는 중…');
  card.append(stat);
  const LANG3: [PageLang, string][] = [['ko', '한국어'], ['th', 'ไทย'], ['en', 'English']];
  const get = async () => { const r = await fetch('api/config?key=legal', { headers: { 'x-admin-key': key } }); if (r.status === 401) { showLogin('다시 로그인해 주세요.'); throw new Error('denied'); } return ((await r.json()) ?? {}) as LegalCfg; };
  void (async () => {
    let cfg: LegalCfg = {};
    try { cfg = await get(); } catch { stat.textContent = '불러오지 못했습니다.'; return; }
    stat.remove();
    const c = cfg.company ?? {};
    // ① 회사 정보 (공통)
    const grid = h('div', 'drop-grid legal-co');
    const field = (lab: string, v: string | undefined, ph: string, wide = false) => {
      const l = h('label', wide ? 'wide' : ''); const i = h('input') as HTMLInputElement; i.value = v ?? ''; i.placeholder = ph;
      l.append(h('span', '', lab), i); grid.append(l); return i;
    };
    const iName = field('상호 (회사 이름)', c.name, '비우면 \'Heaven’s Manual 운영자\'');
    const iCeo = field('대표자', c.ceo, '예: 홍길동');
    const iReg = field('사업자(법인) 등록번호', c.regNo, '예: 0105566000000');
    const iMail = field('문의 메일', c.email, CONTACT_DEFAULT);
    const iPhone = field('전화 (선택)', c.phone, '비우면 표시하지 않음');
    const iOff = field('개인정보 보호책임자', c.officer, '비우면 대표자');
    const iAddr = field('주소', c.address, '사업장 주소 (한 줄)', true);
    const lawL = h('label', ''); const iLaw = h('select') as HTMLSelectElement;
    for (const [v, t] of [['TH', '태국 법'], ['KR', '대한민국 법']]) { const o = h('option', '', t) as HTMLOptionElement; o.value = v; iLaw.append(o); }
    iLaw.value = c.law === 'KR' ? 'KR' : 'TH';
    lawL.append(h('span', '', '준거법'), iLaw); grid.append(lawL);
    const effL = h('label', ''); const iEff = h('input') as HTMLInputElement; iEff.type = 'date'; iEff.value = cfg.effective ?? EFFECTIVE_DEFAULT;
    effL.append(h('span', '', '시행일'), iEff); grid.append(effL);
    card.append(h('h4', '', '회사 정보 — 이용약관 · 개인정보처리방침에 함께 쓰입니다'), grid);
    // ② 문서 글 (언어마다)
    const areas: Record<LegalDoc, Partial<Record<PageLang, HTMLTextAreaElement>>> = { terms: {}, privacy: {} };
    for (const doc of ['terms', 'privacy'] as LegalDoc[]) {
      const det = h('details', 'floor') as HTMLDetailsElement;
      det.append(h('summary', '', `${DOC_TITLE[doc].ko} — 글 고치기 (비우면 기본 글)`));
      for (const [lg, name] of LANG3) {
        const box = h('div', 'legal-doc');
        const ta = h('textarea') as HTMLTextAreaElement;
        ta.rows = 14; ta.value = cfg[doc]?.[lg] ?? ''; ta.placeholder = `${name} — 비어 있으면 기본 글이 나갑니다. \'기본 글 넣기\'로 불러와 고칠 수 있습니다.`;
        const fill = h('button', '', '기본 글 넣기');
        fill.onclick = () => { if (ta.value.trim() && !confirm('지금 적은 글을 기본 글로 바꿀까요?')) return; ta.value = DEFAULTS[doc][lg]; };
        const clear = h('button', '', '비우기 (기본 글 쓰기)');
        clear.onclick = () => { ta.value = ''; };
        const view = h('a', '', '페이지 보기') as HTMLAnchorElement; view.href = `./${doc}?lang=${lg}`; view.target = '_blank'; view.rel = 'noopener';
        const bar = h('div', 'actions'); bar.append(h('b', '', name), fill, clear, view);
        box.append(bar, ta); det.append(box);
        areas[doc][lg] = ta;
      }
      card.append(det);
    }
    card.append(h('p', 'hint', "글 형식: '## ' 로 시작하는 줄은 제목, '- ' 로 시작하는 줄은 항목, 빈 줄은 문단 나눔. {company} {ceo} {regNo} {address} {email} {phone} {officer} {law} {effective} 칸은 위 회사 정보로 바뀝니다. HTML은 글자 그대로 보입니다."));
    const save = h('button', 'primary', '저장'); const st = h('span', 'muted', '');
    save.onclick = async () => {
      const company: Company = { law: iLaw.value === 'KR' ? 'KR' : 'TH' };
      const put = (k: keyof Company, i: HTMLInputElement) => { const v = i.value.trim().slice(0, 300); if (v) (company as Record<string, string>)[k] = v; };
      put('name', iName); put('ceo', iCeo); put('regNo', iReg); put('email', iMail); put('phone', iPhone); put('officer', iOff); put('address', iAddr);
      const data: LegalCfg = { company, effective: /^\d{4}-\d{2}-\d{2}$/.test(iEff.value) ? iEff.value : EFFECTIVE_DEFAULT, terms: {}, privacy: {} };
      for (const doc of ['terms', 'privacy'] as LegalDoc[]) for (const [lg] of LANG3) {
        const v = areas[doc][lg]?.value.trim() ?? '';
        // 기본 글을 그대로 넣어 둔 것은 저장하지 않는다 (기본 글이 나중에 고쳐지면 그것을 따라가게)
        if (v && v !== DEFAULTS[doc][lg].trim()) data[doc]![lg] = v.slice(0, 40000);
      }
      save.disabled = true; st.textContent = '저장하는 중…';
      try {
        const r = await fetch('api/config', { method: 'POST', headers: { 'x-admin-key': key, 'content-type': 'application/json' }, body: JSON.stringify({ key: 'legal', data }) });
        const j = await r.json().catch(() => ({})) as { ok?: boolean; error?: string };
        st.textContent = j.ok ? '저장했습니다. 페이지에 바로 반영됩니다.' : j.error === 'bad' ? '저장하지 못했습니다 — 데이터베이스에 약관 칸이 아직 열리지 않았습니다 (DB 적용 필요).' : j.error === 'big' ? '글이 너무 깁니다.' : '저장하지 못했습니다.';
      } catch { st.textContent = '저장하지 못했습니다.'; }
      save.disabled = false;
    };
    const row = h('div', 'actions'); row.append(save, st); card.append(row);
  })();
  return card;
}

/** 117차 굶주림 조정: 켜기 · 끼니 간격 · 처음 몫 · 단계 · 단계 사이 · 미리 알림 — 저장하면 10분 안에 모두에게 */
/** 129차 후속: 실시간 서버 — Supabase · 전용 서버(Colyseus) 고르기 · 서버 상태 */
const COLY_DEFAULT = 'https://sg-sgp-8429cb8e.colyseus.cloud';
function adminNet() {
  const card = h('section', 'card hunger');
  const stat = h('p', 'status', '불러오는 중…');
  card.append(stat);
  type SM = { mode: 'off' | 'floors' | 'all'; floors: number[]; street?: true | string[] };
  type NC = { mode?: 'sb' | 'coly'; url?: string; srvmobs?: SM };
  void (async () => {
    let cur: NC = {};
    try { const r = await fetch('api/config?key=net', { headers: { 'x-admin-key': key } }); if (r.status === 401) { showLogin('다시 로그인해 주세요.'); return; } const j = await r.json(); if (j && typeof j === 'object' && !j.error) cur = j as NC; } catch { /* 기본값 */ }
    stat.textContent = '';
    const pick = (v: 'sb' | 'coly', label: string) => {
      const l = h('label', 'hg-on'); const i = h('input') as HTMLInputElement; i.type = 'radio'; i.name = 'net-mode'; i.value = v; i.checked = (cur.mode ?? 'sb') === v;
      l.append(i, h('span', '', ` ${label}`)); return [l, i] as const;
    };
    const [l1, rSb] = pick('sb', 'Supabase Realtime (지금 · 동시 접속이 적을 때)');
    const [l2, rCo] = pick('coly', '전용 서버 Colyseus Cloud (싱가포르 · 사람이 늘 때)');
    const urlL = h('label', 'hg-field'); const url = h('input') as HTMLInputElement; url.type = 'url'; url.placeholder = COLY_DEFAULT; url.value = cur.url ?? '';
    urlL.append(h('span', '', '전용 서버 주소'), url, h('small', '', `비우면 ${COLY_DEFAULT}`));
    const health = h('p', 'hg-sum', '전용 서버 상태: 확인 중…');
    const check = async () => {
      const u = (url.value.trim() || COLY_DEFAULT).replace(/\/$/, '');
      try { const t0 = performance.now(); const r = await fetch(`${u}/hi`, { signal: AbortSignal.timeout(6000) }); health.textContent = r.ok ? `전용 서버 상태: 살아 있음 (${Math.round(performance.now() - t0)}ms)` : `전용 서버 상태: 대답 이상 (${r.status})`; } catch { health.textContent = '전용 서버 상태: 닿지 않음'; }
    };
    void check(); url.onchange = () => void check();
    // 144차 4-5: 지옥 괴물 — 서버가 움직임 (끔 / 층 고르기 / 모두)
    const sm: SM = { mode: cur.srvmobs?.mode === 'all' || cur.srvmobs?.mode === 'floors' ? cur.srvmobs.mode : 'off', floors: Array.isArray(cur.srvmobs?.floors) ? cur.srvmobs!.floors.filter((f) => f >= 1 && f <= SRV_FLOORS) : [] };
    const smBox = h('div', 'srv-mobs');
    smBox.append(h('h4', '', '지옥 괴물 — 서버가 움직임'));
    const smPick = (v: SM['mode'], label: string) => {
      const l = h('label', 'hg-on'); const i = h('input') as HTMLInputElement; i.type = 'radio'; i.name = 'srv-mode'; i.value = v; i.checked = sm.mode === v;
      l.append(i, h('span', '', ` ${label}`)); return [l, i] as const;
    };
    const [s1, smOff] = smPick('off', '끔 — 지금처럼 방장 기기가 움직임');
    const [s2, smFl] = smPick('floors', '층 고르기');
    const [s3, smAll] = smPick('all', `모두 (지옥 1~${SRV_FLOORS}층)`);
    const fl = h('div', 'srv-floors');
    const flBoxes: HTMLInputElement[] = [];
    for (let f = 1; f <= SRV_FLOORS; f++) {
      const l = h('label', 'srv-floor'); const i = h('input') as HTMLInputElement; i.type = 'checkbox'; i.value = String(f); i.checked = sm.floors.includes(f);
      l.append(i, h('span', '', `${f}층`)); fl.append(l); flBoxes.push(i);
    }
    const smSum = h('p', 'hg-sum');
    const smDraw = () => {
      for (const i of flBoxes) i.disabled = !smFl.checked;
      fl.classList.toggle('off', !smFl.checked);
      const picked = flBoxes.filter((i) => i.checked).map((i) => Number(i.value));
      const what = smAll.checked ? `지옥 1~${SRV_FLOORS}층 모두` : smFl.checked ? (picked.length ? picked.map((f) => `${f}층`).join(' · ') : '고른 층 없음 (끔과 같음)') : '';
      smSum.textContent = !what || (smFl.checked && !picked.length)
        ? '꺼져 있습니다 — 들판 괴물은 지금처럼 각 방의 방장 기기가 움직입니다.'
        : `${what}: 들판 괴물을 서버가 움직입니다. 방장 기기가 나가도 괴물이 끊기지 않고, 모두에게 같은 자리 · 같은 체력으로 보입니다. 경비병 · 싸우는 영혼 · 층주 · 필드 보스 · 법관 · 숨은 악마 · 습격은 아직 방장 기기가 맡습니다. 전용 서버 길일 때만 켜집니다.`;
    };
    for (const i of [smOff, smFl, smAll, ...flBoxes]) i.onchange = smDraw;
    smDraw();
    smBox.append(s1, s2, fl, s3, smSum);
    // 166차 4-5a: 현실 거리의 적 — 서버가 움직임 · 170차: 도시마다 따로 켠다 (파리부터 시험)
    const stBox = h('div', 'srv-mobs');
    stBox.append(h('h4', '', '거리의 적 — 서버가 움직임 (도시별)'));
    const CITY: [string, string][] = [['bkk', '방콕'], ['seoul', '서울'], ['hk', '홍콩'], ['paris', '파리'], ['nyc', '뉴욕'], ['dubai', '두바이'], ['baba', '바바오요']]; // 311차 바바오요 · 230차 두바이 (마리나 · JBR · 팜) // 195차 뉴욕 (유니언스퀘어 · 매디슨스퀘어)
    const curSt = cur.srvmobs?.street;
    const stRow = h('div', 'st-cities');
    const stBoxes = CITY.map(([c, name]) => {
      const l = h('label', 'hg-on'); const i = h('input') as HTMLInputElement; i.type = 'checkbox'; i.value = c;
      i.checked = curSt === true ? c !== 'nyc' && c !== 'dubai' && c !== 'baba' : Array.isArray(curSt) && curSt.includes(c); // 195차: 예전 '모든 도시'(true)는 뉴욕 앞의 네 도시
      l.append(i, h('span', '', ` ${name}`)); stRow.append(l);
      return i;
    });
    const stSum = h('p', 'hg-sum');
    const stDraw = () => {
      const on = CITY.filter((_, k) => stBoxes[k].checked).map(([, n]) => n);
      stSum.textContent = on.length
        ? `${on.length === CITY.length ? '모든 도시' : on.join(' · ')}에서 켜져 있습니다 — 그 도시의 불량배 · 이유 없는 폭행범 · 강도 · 마피아 · 행동대장 · 소매치기 · 수금원 · 화난 택시 기사 · 행인 싸움, 필드 보스, 아속의 무에타이 고수(현실 경비병)를 서버가 움직입니다. 방장 기기가 나가도 끊기지 않고 모두에게 같은 자리 · 같은 체력으로 보입니다.`
        : '꺼져 있습니다 — 거리의 적은 지금처럼 각 방의 방장 기기가 움직입니다.';
    };
    for (const i of stBoxes) i.onchange = stDraw;
    stDraw();
    stBox.append(stRow, stSum);
    const saveB = h('button', 'primary', '저장');
    const st2 = h('span', 'muted');
    saveB.onclick = async () => {
      const u = url.value.trim().replace(/\/$/, '');
      if (u && !/^https:\/\/[a-z0-9.-]+$/i.test(u)) { st2.textContent = ' 주소는 https:// 로 시작하는 서버 주소만 넣을 수 있습니다.'; return; }
      const picked = flBoxes.filter((i) => i.checked).map((i) => Number(i.value));
      const data: NC = { mode: rCo.checked ? 'coly' : 'sb', ...(u ? { url: u } : {}), srvmobs: { mode: smAll.checked ? 'all' : smFl.checked && picked.length ? 'floors' : 'off', floors: picked, ...(() => { const on = stBoxes.filter((i) => i.checked).map((i) => i.value); return on.length ? { street: on } : {}; })() } }; // 195차: 다 골라도 목록으로 (true는 예전 네 도시만 뜻한다)
      saveB.disabled = true; st2.textContent = ' 저장 중…';
      try {
        const r = await fetch('api/config', { method: 'POST', headers: { 'x-admin-key': key, 'content-type': 'application/json' }, body: JSON.stringify({ key: 'net', data }) });
        const j = await r.json();
        st2.textContent = j.ok ? ' 저장했습니다 (10분 안에 적용 — 실시간 길이 바뀌었거나 서버 괴물을 켜고 끈 층에 있는 사람은 그 자리에서 다시 들어갑니다).' : j.error === 'bad' ? ' 서버에 아직 이 설정 칸이 없습니다 (DB 적용 필요).' : ` 저장하지 못했습니다 (${j.error ?? r.status}).`;
      } catch { st2.textContent = ' 저장하지 못했습니다 (연결).'; }
      saveB.disabled = false;
    };
    const row = h('div', 'row'); row.append(saveB, st2);
    card.append(l1, l2, urlL, health, smBox, stBox, row);
  })();
  return card;
}

function adminHunger() {
  const card = h('section', 'card hunger');
  const stat = h('p', 'status', '불러오는 중…');
  card.append(stat);
  const D = HUNGER_DEFAULT;
  type HC = { on?: boolean; mealMin?: number; firstPct?: number; stepPct?: number; stepMin?: number; warnMin?: number };
  void (async () => {
    let cur: HC = {};
    try { const r = await fetch('api/config?key=hunger', { headers: { 'x-admin-key': key } }); if (r.status === 401) { showLogin('다시 로그인해 주세요.'); return; } const j = await r.json(); if (j && typeof j === 'object' && !j.error) cur = j as HC; } catch { /* 기본값 */ }
    stat.textContent = '';
    const on = h('input') as HTMLInputElement; on.type = 'checkbox'; on.checked = cur.on !== false; on.id = 'hg-on';
    const onL = h('label', 'hg-on'); onL.setAttribute('for', 'hg-on'); onL.append(on, h('span', '', ' 굶주림 · 탈수 켜기 (끄면 아무도 배고프거나 목마르지 않고, 이미 잠긴 몫도 막대에서 빠집니다)'));
    const field = (lab: string, v: number | undefined, d: number, unit: string, min: number, max: number) => {
      const l = h('label', 'hg-field'); const i = h('input') as HTMLInputElement; i.type = 'number'; i.min = String(min); i.max = String(max); i.step = '1'; i.placeholder = String(d); if (v !== undefined) i.value = String(v);
      l.append(h('span', '', lab), i, h('small', '', `${unit} · 기본 ${d}`)); return [l, i] as const;
    };
    const [l1, meal] = field('한 칸 (끼니 간격 — 음식 1 · 물 1, 비만 인간은 5 · 5)', cur.mealMin, D.mealMin, '분 (접속한 시간 · 게임 시간은 12배)', 5, 1440);
    const [l2, first] = field('먹을 것 · 마실 것이 없을 때 처음 잠기는 몫', cur.firstPct, D.firstPct, '%', 1, 100);
    const [l3, step] = field('그 뒤 한 단계마다 더 잠기는 몫', cur.stepPct, D.stepPct, '%', 1, 100);
    const [l4, stepMin] = field('단계 사이', cur.stepMin, D.stepMin, '분', 1, 1440);
    const [l5, warn] = field('미리 알림 (먹을 것 · 마실 것이 없을 때)', cur.warnMin, D.warnMin, '분 전 · 0이면 알리지 않음', 0, 120);
    const sum = h('p', 'hg-sum');
    const val = (i: HTMLInputElement, d: number) => (i.value.trim() === '' ? d : Math.max(Number(i.min), Math.min(Number(i.max), Math.round(Number(i.value) || 0))));
    const dur = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}시간${m % 60 ? ` ${m % 60}분` : ''}` : `${m}분`);
    const draw = () => {
      if (!on.checked) { sum.textContent = '꺼져 있습니다 — 아무도 배고프거나 목마르지 않습니다.'; return; }
      const M = val(meal, D.mealMin);
      sum.textContent = `${dur(M)}마다 음식 1개와 물 1개를 저절로 먹습니다. 없으면 한 칸씩 잠깁니다 — 굶주림 20칸(칸마다 체력 5%) · 목마름 8칸(칸마다 12.5%). 물이 없으면 ${dur(M * 8)}, 음식이 없으면 ${dur(M * 20)} 뒤 죽습니다 (피로가 쌓여 있으면 더 빨리). 먹고 마시면 한 칸씩 풀립니다. (154차부터 칸의 크기가 정해져 있어 아래 두 칸은 쓰지 않습니다)`;
    };
    for (const i of [meal, first, step, stepMin, warn]) i.oninput = draw;
    on.onchange = draw;
    const saveB = h('button', 'primary', '저장'), resetB = h('button', '', '기본값으로');
    const st2 = h('span', 'muted');
    saveB.onclick = async () => {
      const data: HC = { on: on.checked, mealMin: val(meal, D.mealMin), firstPct: val(first, D.firstPct), stepPct: val(step, D.stepPct), stepMin: val(stepMin, D.stepMin), warnMin: val(warn, D.warnMin) };
      saveB.disabled = true; st2.textContent = ' 저장 중…';
      try {
        const r = await fetch('api/config', { method: 'POST', headers: { 'x-admin-key': key, 'content-type': 'application/json' }, body: JSON.stringify({ key: 'hunger', data }) });
        const j = await r.json();
        st2.textContent = j.ok ? ' 저장했습니다 (10분 안에 모든 접속자에게 적용).' : j.error === 'bad' ? ' 서버에 아직 이 설정 칸이 없습니다 (DB 적용 필요).' : ` 저장하지 못했습니다 (${j.error ?? r.status}).`;
      } catch { st2.textContent = ' 저장하지 못했습니다 (네트워크).'; }
      saveB.disabled = false;
    };
    resetB.onclick = () => { on.checked = true; for (const i of [meal, first, step, stepMin, warn]) i.value = ''; draw(); };
    const row = h('div', 'actions'); row.append(saveB, resetB, st2);
    const grid = h('div', 'hg-grid'); grid.append(l1, l5); void l2; void l3; void l4; // 154차: 처음 몫 · 단계 · 단계 사이는 쓰지 않는다 (칸이 정해져 있다)
    card.append(onL, grid, sum, row);
    draw();
  })();
  return card;
}

/** 83차 광고판 → 116차 옥외 디지털 광고(DOOH): 운영 광고 넣기 · 켜고 끄기 · 지우기 / 모든 유저 광고의 그림 · 글 · 링크 보기 · 연장 · 정지 · 환불 / 지난 광고 */
function adminAds() {
  const card = h('section', 'card signs');
  const stat = h('p', 'status');
  const W = AD_W, H = AD_H;
  const CAP = 40;
  // 새 운영 광고
  const form = h('div', 'sg-form');
  const kind = h('select'); for (const [v, l] of [['text', '글자 광고'], ['img', `그림 광고 (${AD_W}×${AD_H} px)`]]) { const o = h('option', '', l); o.value = v; kind.append(o); }
  const body = h('input'); body.maxLength = 60; body.placeholder = '광고 문구 (60자까지) — 그림 광고면 메모';
  const color = h('input'); color.type = 'color'; color.value = '#101820';
  const sort = h('input'); sort.type = 'number'; sort.value = '0'; sort.style.width = '70px'; sort.title = '순서 (작을수록 먼저)';
  const link = h('input'); link.type = 'url'; link.maxLength = 300; link.placeholder = '링크 (선택) — https://… 광고판을 누르면 "링크로 연결할까요?"'; link.style.minWidth = '260px';
  const file = h('input'); file.type = 'file'; file.accept = 'image/png,image/jpeg,image/webp,image/gif';
  const prev = h('canvas'); prev.width = W; prev.height = H; prev.className = 'sg-prev';
  const add = h('button', 'primary', '운영 광고 넣기');
  let img: string | null = null;
  const fit = async (f: File) => {
    const url = URL.createObjectURL(f);
    try {
      const im = await new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
      const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d')!;
      const k = Math.max(W / im.width, H / im.height); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.imageSmoothingEnabled = k < 1; g.drawImage(im, (W - im.width * k) / 2, (H - im.height * k) / 2, im.width * k, im.height * k);
      for (const [t, q] of [['image/png', 1], ['image/webp', 0.92], ['image/jpeg', 0.88], ['image/jpeg', 0.7]] as const) { const d = c.toDataURL(t, q); if (d.startsWith(`data:${t}`) && d.length <= 150000) return d; }
      return null;
    } finally { URL.revokeObjectURL(url); }
  };
  const draw = () => {
    const g = prev.getContext('2d')!;
    if (kind.value === 'img') { g.fillStyle = '#111'; g.fillRect(0, 0, W, H); if (img) { const im = new Image(); im.onload = () => g.drawImage(im, 0, 0, W, H); im.src = img; } return; }
    g.fillStyle = color.value; g.fillRect(0, 0, W, H);
    const n = parseInt(color.value.slice(1), 16), lum = ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114;
    g.fillStyle = lum > 150 ? '#14161a' : '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    let px = 40; g.font = `900 ${px}px system-ui, sans-serif`; while (px > 12 && g.measureText(body.value).width > W - 40) { px -= 2; g.font = `900 ${px}px system-ui, sans-serif`; }
    g.fillText(body.value || '미리 보기', W / 2, H / 2);
  };
  kind.onchange = () => { file.hidden = kind.value !== 'img'; color.hidden = kind.value === 'img'; draw(); };
  body.oninput = draw; color.oninput = draw;
  file.onchange = async () => { const f = file.files?.[0]; if (!f) return; img = await fit(f); if (!img) stat.textContent = '그림이 너무 무겁습니다. 더 단순한 그림으로.'; draw(); };
  file.hidden = true;
  const guide = h('p', 'sg-guide', `권장 ${AD_W}×${AD_H} px (가로 16 : 세로 9) · PNG/JPG/WEBP · 150KB 안. 다른 비율은 가운데를 맞춰 잘립니다. 글씨 · 로고는 가운데 ${AD_SAFE_W}×${AD_SAFE_H} 점선 안에.`);
  const gdl = h('button', '', '안내 그림 받기 (PNG)');
  gdl.onclick = () => { const c = document.createElement('canvas'); c.width = AD_W; c.height = AD_H; drawAdGuide(c.getContext('2d')!, `글씨는 점선 안 · ${AD_SAFE_W}×${AD_SAFE_H}`); const a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = `heavensmanual-dooh-${AD_W}x${AD_H}.png`; document.body.appendChild(a); a.click(); a.remove(); };
  form.append(kind, body, color, sort, link, file, add, prev, guide, gdl);
  const linkOk = (v: string) => { const x = v.trim(); if (!x) return ''; try { const u = new URL(x); return (u.protocol === 'https:' || u.protocol === 'http:') && u.hostname.includes('.') && !/[\s<>"]/.test(x) && x.length <= 300 ? u.href : null; } catch { return null; } };
  const call = async (b: unknown) => { const r = await fetch('api/signs', { method: 'POST', headers: { 'x-admin-key': key, 'content-type': 'application/json' }, body: JSON.stringify(b) }); if (r.status === 401) { showLogin('다시 로그인해 주세요.'); throw new Error('denied'); } return r.json().catch(() => ({})); };
  const noDb = (e?: string) => e === 'nodb' || /db 4/.test(e ?? '');
  let adOnN = 0, liveN = 0, oldDb = false;
  add.onclick = async () => {
    if (kind.value === 'text' && !body.value.trim()) { body.focus(); return; }
    if (kind.value === 'img' && !img) { stat.textContent = '그림을 골라 주세요.'; return; }
    const lk = linkOk(link.value);
    if (lk === null) { stat.textContent = '링크는 http:// 또는 https://로 시작하는 주소만 걸 수 있습니다.'; link.focus(); return; }
    const on = adOnN < CAP;
    if (on && adOnN + liveN >= CAP && !confirm(`자리가 ${CAP}개 다 찼습니다. 운영 광고를 켜면 하루 입찰가가 가장 낮은 유저 광고 1개가 정지되고 남은 기간만큼 환불됩니다 (문자: "상위 입찰자로 인해서 광고가 정지되고 환불됩니다."). 넣을까요?`)) return;
    add.disabled = true;
    const j = await call({ op: 'put', kind: kind.value, body: body.value.trim(), img: kind.value === 'img' ? img : null, color: kind.value === 'text' ? color.value : null, sort: Number(sort.value) || 0, on, ...(lk ? { link: lk } : {}) });
    add.disabled = false;
    const linkNote = lk && !(j.link && j.link.ok) ? ' (링크는 달지 못했습니다 — DB 적용 필요)' : '';
    stat.textContent = (j.ok ? (on ? '넣었습니다. 1분 안에 전광판에 나옵니다.' : `넣었습니다. 켜진 운영 광고가 ${CAP}개라 꺼진 채로 들어갔습니다.`) : noDb(j.error) ? '서버에 광고판 기능이 아직 없습니다 (DB 적용 필요).' : `실패: ${j.error ?? '알 수 없음'}`) + (j.ok ? linkNote : '');
    if (j.ok) { body.value = ''; link.value = ''; img = null; file.value = ''; draw(); void load(); }
  };
  const mine = h('div', 'sg-list'), live = h('div', 'sg-list'), past = h('div', 'sg-list');
  // 92차 기본 배너 켜고 끄기 (기본은 켜짐) → 116차: 모든 곳에 같은 열 장
  const house = h('div', 'sg-house');
  const hbox = h('input'); hbox.type = 'checkbox'; hbox.checked = true; hbox.id = 'sg-house-on';
  const hlab = h('label', '', ' 기본 배너 켜기 — 광고가 없는 칸에 기본 배너 13장(게임 이름 · 이 자리에 광고를 · 회개하라 · 천국으로 오세요 · SEOUL AFTER DARK · Golden Thailand · 종교행사 · 우주의 구원자 · Hong Kong, Wide Awake · 지옥군단병 모병 · France, lentement · The City That Never Sleeps · City of Gold)을 모든 지역 · 나라에 똑같이 돌아가며 냅니다. 끄면 게임 이름 · 이 자리에 광고를만 나갑니다.'); hlab.setAttribute('for', 'sg-house-on');
  const hstat = h('small', 'muted');
  house.append(hbox, hlab, hstat);
  void (async () => { try { const r = await fetch('api/config?key=ads', { headers: { 'x-admin-key': key } }); const j = await r.json(); if (j && typeof j === 'object' && j.house === false) hbox.checked = false; } catch { /* 읽지 못하면 켜짐으로 둔다 */ } })();
  hbox.onchange = async () => {
    hstat.textContent = ' 저장 중…';
    try {
      const r = await fetch('api/config', { method: 'POST', headers: { 'x-admin-key': key, 'content-type': 'application/json' }, body: JSON.stringify({ key: 'ads', data: { house: hbox.checked } }) });
      const j = await r.json();
      hstat.textContent = j.ok ? ' 저장했습니다 (10분 안에 게임에 반영).' : j.error === 'bad' ? ' 서버에 아직 이 설정 칸이 없습니다 (DB 적용 필요).' : ` 저장하지 못했습니다 (${j.error ?? r.status}).`;
    } catch { hstat.textContent = ' 저장하지 못했습니다 (네트워크).'; }
  };
  const sum = h('p', 'sg-sum');
  card.append(house, sum, form, stat, h('h2', '', '운영 광고'), mine, h('h2', '', '지금 나가는 유저 광고'), live, h('h2', '', '지난 광고 (7일)'), past);
  const thumb = (a: { kind: string; body: string; color?: string | null; img?: string | null }) => {
    const c = h('canvas'); c.width = 320; c.height = 180; c.className = 'sg-thumb'; const g = c.getContext('2d')!;
    if (a.kind === 'img' && a.img) { const im = new Image(); im.onload = () => g.drawImage(im, 0, 0, 320, 180); im.src = a.img; }
    else { g.fillStyle = a.color ?? '#101820'; g.fillRect(0, 0, 320, 180); const n = parseInt((a.color ?? '#101820').slice(1), 16), lum = ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114; g.fillStyle = lum > 150 ? '#14161a' : '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; let px = 34; g.font = `900 ${px}px system-ui, sans-serif`; while (px > 12 && g.measureText(a.body).width > 296) { px -= 2; g.font = `900 ${px}px system-ui, sans-serif`; } g.fillText(a.body, 160, 90); }
    c.title = '그림 · 글 확인 (실제 전광판 크기 320×180)';
    return c;
  };
  const money = (n: number) => `${Number(n).toLocaleString()}밧 (₩${(Number(n) * 40).toLocaleString()})`;
  const when = (v: string | number) => new Date(v).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  // 114차 후속: 광고마다 링크 달기 · 고치기 · 떼기
  const linkBtn = (a: { id: number; link?: string | null }) => {
    const b = h('button', '', a.link ? '링크 고치기' : '링크 달기');
    b.onclick = async () => {
      const v = prompt('링크 (https://로 시작 · 비우면 링크를 뗍니다)', a.link ?? '');
      if (v === null) return;
      const lk = linkOk(v);
      if (lk === null) { stat.textContent = '링크는 http:// 또는 https://로 시작하는 주소만 걸 수 있습니다.'; return; }
      const r = await call({ op: 'link', id: a.id, link: lk });
      stat.textContent = r.ok ? (lk ? '링크를 달았습니다. 1분 안에 게임에 반영됩니다.' : '링크를 뗐습니다.') : noDb(r.error) ? '서버에 광고 링크 기능이 아직 없습니다 (DB 적용 필요).' : `실패: ${r.error ?? '알 수 없음'}`;
      void load();
    };
    return b;
  };
  type Row = { id: number; kind: string; body: string; color: string | null; img: string | null; link?: string | null; sort?: number; on?: boolean; amount?: number; daily?: number; days?: number; who?: string | null; at?: string; starts?: string; ends?: string; status?: string; refund?: number; /** 173차 */ pay?: 'cash' | 'feather'; doom?: string | null; due?: number };
  const amt = (a: Row, n: number) => (a.pay === 'feather' ? `깃털 ${Math.round(n).toLocaleString('en-US')}` : money(n)); // 173차 깃털 광고
  const info = (lines: string[]) => { const sp = h('span', 'sg-info'); for (const l of lines) sp.append(h('b', '', l)); return sp; };
  const load = async () => {
    mine.innerHTML = ''; live.innerHTML = ''; past.innerHTML = '';
    let j: { admin?: Row[]; live?: Row[]; past?: Row[]; error?: string; old?: boolean };
    try { const r = await fetch('api/signs', { headers: { 'x-admin-key': key } }); if (r.status === 401) { showLogin('다시 로그인해 주세요.'); return; } j = await r.json(); } catch { stat.textContent = '불러오지 못했습니다.'; return; }
    if (j.error) { stat.textContent = noDb(j.error) ? '서버에 광고판 기능이 아직 없습니다 (DB 적용 필요). 지금은 기본 배너만 나갑니다.' : `불러오지 못했습니다: ${j.error}`; return; }
    oldDb = !!j.old;
    const onN = (j.admin ?? []).filter((x) => x.on).length;
    adOnN = onN; liveN = (j.live ?? []).length;
    sum.textContent = `자리 ${Math.min(CAP, onN + liveN)}/${CAP} · 운영 광고 ${onN} · 유저 광고 ${liveN} — 10분 = 15초 칸 ${CAP}개, 한 광고가 10분에 한 번(하루 144회). 운영 광고가 우선이라 운영 광고가 ${CAP}개면 유저 광고는 모두 정지 · 환불됩니다.${oldDb ? ' (지금 서버는 예전 방식 — DB 적용 뒤 연장 · 정지 · 환불이 됩니다)' : ''}`;
    if (!j.admin?.length) mine.append(h('p', 'muted', '아직 없습니다 — 빈 칸에는 기본 배너 13장이 나갑니다.'));
    for (const a of j.admin ?? []) {
      const row = h('div', 'sg-item' + (a.on ? '' : ' off'));
      const tog = h('button', '', a.on ? '끄기' : '켜기');
      tog.onclick = async () => {
        if (!a.on && onN >= CAP) { stat.textContent = `운영 광고는 ${CAP}개까지 켤 수 있습니다. 다른 광고를 먼저 끄세요.`; return; }
        if (!a.on && onN + liveN >= CAP && !confirm('자리가 다 찼습니다. 켜면 가장 낮은 유저 광고 1개가 정지 · 환불됩니다. 켤까요?')) return;
        const r = await call({ op: 'put', id: a.id, kind: a.kind, body: a.body, img: null, color: a.color, sort: a.sort, on: !a.on });
        if (r.error === 'cap') stat.textContent = `운영 광고는 ${CAP}개까지 켤 수 있습니다.`;
        void load();
      };
      const del = h('button', 'danger', '지우기');
      del.onclick = async () => { if (!confirm('이 운영 광고를 지울까요?')) return; await call({ op: 'del', id: a.id }); void load(); };
      row.append(thumb(a), info([`#${a.id} · 순서 ${a.sort} · ${a.kind === 'img' ? '그림' : '글자'}`, a.body || '', a.link ? '🔗 ' + a.link : '']), linkBtn(a), tog, del);
      mine.append(row);
    }
    if (!j.live?.length) live.append(h('p', 'muted', '지금 나가는 유저 광고가 없습니다.'));
    for (const a of j.live ?? []) {
      const row = h('div', 'sg-item');
      const ext = h('button', '', '연장');
      ext.onclick = async () => { const v = prompt('몇 시간 늘릴까요? (1~240, 돈은 받지 않습니다)', '24'); if (v === null) return; const hrs = Math.round(Number(v)); if (!(hrs >= 1 && hrs <= 240)) return; const r = await call({ op: 'extend', id: a.id, hours: hrs }); stat.textContent = r.ok ? `#${a.id} 광고를 ${hrs}시간 늘렸습니다.` : noDb(r.error) ? '연장은 DB 적용 뒤에 됩니다.' : '실패'; void load(); };
      const stop = h('button', 'danger', '정지 (환불 없음)');
      stop.onclick = async () => { if (!confirm(`#${a.id} 광고를 환불 없이 정지할까요? 광고주에게 "운영 기준에 따라 광고가 정지되었습니다." 문자가 갑니다.`)) return; const r = await call({ op: 'stop', id: a.id }); stat.textContent = r.ok ? '정지했습니다.' : noDb(r.error) ? '정지는 DB 적용 뒤에 됩니다.' : '실패'; void load(); };
      const ref = h('button', 'danger', '환불 (남은 기간만큼)');
      ref.onclick = async () => { if (!confirm(`#${a.id} 광고를 내리고 남은 기간만큼 ${a.who ?? '광고주'}의 ${a.pay === 'feather' ? '깃털 장부' : '은행'}으로 환불할까요?`)) return; const r = await call({ op: oldDb ? 'del' : 'refund', id: a.id }); stat.textContent = r.ok ? `내렸습니다 · 환불 ${amt(a, Number(r.refund ?? 0))}` : '실패'; void load(); };
      const wait = a.starts && Date.parse(a.starts) > Date.now() + 60000;
      row.append(thumb(a), info([`#${a.id} · ${a.who ?? '?'} · ${a.kind === 'img' ? '그림' : '글자'} · ${a.pay === 'feather' ? '🪶 깃털' : '현금'}${wait ? ' · 대기' : a.doom ? ' · 밀려남' : ''}`, a.body || '', `하루 ${amt(a, Number(a.daily ?? a.amount ?? 0))} × ${a.days ?? 1}일 = ${amt(a, Number(a.amount ?? 0))}${a.doom ? ` · 내려갈 때 돌려줄 몫 ${amt(a, Number(a.due ?? 0))}` : ''}`, `${when(a.starts ?? a.at ?? Date.now())} ~ ${when(a.ends ?? Date.now())}`, a.link ? '🔗 ' + a.link : '']), linkBtn(a), ext, stop, ref);
      live.append(row);
    }
    if (!j.past?.length) past.append(h('p', 'muted', oldDb ? '지난 광고 목록은 DB 적용 뒤에 보입니다.' : '지난 7일 동안 끝난 광고가 없습니다.'));
    const stName: Record<string, string> = { out: '밀려남 (환불)', gone: '정지', done: '기간 끝' };
    for (const a of j.past ?? []) {
      const row = h('div', 'sg-item off');
      row.append(thumb(a), info([`#${a.id} · ${a.who ?? '?'} · ${stName[a.status ?? ''] ?? a.status}${a.pay === 'feather' ? ' · 🪶 깃털' : ''}`, a.body || '', `${amt(a, Number(a.amount ?? 0))}${Number(a.refund ?? 0) > 0 ? ' · 환불 ' + amt(a, Number(a.refund)) : ''}`, `${when(a.at ?? Date.now())} ~ ${when(a.ends ?? Date.now())}`, a.link ? '🔗 ' + a.link : '']));
      past.append(row);
    }
  };
  draw();
  void load();
  return card;
}

/** 49차 편지함: 최근 50통씩 · 답 적기(빈 글로 저장하면 답 지움) · 지우기 */
function adminLetters() {
  const card = h('section', 'card letters');
  const stat = h('p', 'status');
  const list = h('div', 'letter-list');
  const more = h('button', '', '더 지난 편지');
  more.hidden = true;
  card.append(stat, list, more);
  const realmName: Record<string, string> = { real: '현실', heaven: '천국', hell: '지옥' };
  let last: number | null = null;
  const one = (l: { id: number; realm: string; place: string; body: string; lang?: string; at: string; reply?: string | null; replied_at?: string | null; guest?: boolean; who?: string }) => {
    const box = h('article', 'letter' + (l.reply ? ' answered' : ''));
    const meta = h('small', '', `#${l.id} · ${new Date(l.at).toLocaleString('ko-KR')} · ${realmName[l.realm] ?? l.realm}${l.place ? ' · ' + l.place : ''} · ${l.guest ? '비회원' : l.who || '회원'}${l.lang ? ' · ' + l.lang : ''}`);
    const body = h('p', 'body', l.body);
    const ta = h('textarea');
    ta.rows = 3; ta.maxLength = 1000; ta.placeholder = '답 (그 사람의 보낸 편지 아래에 조용히 보입니다)'; ta.value = l.reply ?? '';
    const row = h('div', 'actions');
    const save = h('button', 'primary', l.reply ? '답 고치기' : '답 적기');
    const del = h('button', 'danger', '지우기');
    const st = h('span', 'muted', l.replied_at ? `답: ${new Date(l.replied_at).toLocaleString('ko-KR')}` : '');
    row.append(save, del, st);
    save.onclick = async () => {
      save.disabled = true; st.textContent = '저장하는 중…';
      try {
        const r = await fetch('api/letters', { method: 'POST', headers: { 'x-admin-key': key, 'content-type': 'application/json' }, body: JSON.stringify({ id: l.id, reply: ta.value }) });
        if (r.status === 401) { showLogin('다시 로그인해 주세요.'); return; }
        const j = await r.json().catch(() => ({}));
        st.textContent = j.ok ? (ta.value.trim() ? '답을 저장했습니다.' : '답을 지웠습니다.') : '저장하지 못했습니다.';
        box.classList.toggle('answered', !!ta.value.trim());
        save.textContent = ta.value.trim() ? '답 고치기' : '답 적기';
      } catch { st.textContent = '서버에 연결할 수 없습니다.'; }
      save.disabled = false;
    };
    del.onclick = async () => {
      if (!confirm(`#${l.id} 편지를 지울까요? 되돌릴 수 없습니다.`)) return;
      del.disabled = true;
      try {
        const r = await fetch('api/letters', { method: 'POST', headers: { 'x-admin-key': key, 'content-type': 'application/json' }, body: JSON.stringify({ id: l.id, del: true }) });
        const j = await r.json().catch(() => ({}));
        if (j.ok) box.remove(); else { st.textContent = '지우지 못했습니다.'; del.disabled = false; }
      } catch { st.textContent = '서버에 연결할 수 없습니다.'; del.disabled = false; }
    };
    box.append(meta, body, ta, row);
    return box;
  };
  const load = async () => {
    more.disabled = true;
    stat.textContent = '불러오는 중…';
    try {
      const r = await fetch(`api/letters${last ? `?before=${last}` : ''}`, { headers: { 'x-admin-key': key } });
      if (r.status === 401) { showLogin('다시 로그인해 주세요.'); return; }
      const j = await r.json();
      if (j.error) { stat.textContent = '불러오지 못했습니다.'; return; }
      const arr = j.letters ?? [];
      stat.textContent = `모두 ${j.total ?? 0}통 · 답 없는 편지 ${j.open ?? 0}통`;
      if (!arr.length && !last) list.append(h('p', 'muted', '아직 편지가 없습니다.'));
      for (const l of arr) list.append(one(l));
      last = arr.length ? arr[arr.length - 1].id : last;
      more.hidden = arr.length < 50;
    } catch { stat.textContent = '서버에 연결할 수 없습니다.'; }
    more.disabled = false;
  };
  more.onclick = () => void load();
  void load();
  // 223차 '편지·신고': 게임 안에서 사람을 신고한 것 (프로필 · 말풍선의 신고) — 위에 따로 · 처리했다고 표시
  const wrap = h('div', 'letters-wrap');
  const rep = h('section', 'card reports');
  const rstat = h('p', 'status', '신고를 불러오는 중…');
  const rlist = h('div', 'report-list');
  rep.append(h('h3', '', '사람 신고'), rstat, rlist);
  const rone = (x: { id: number; who?: string; target: string; reason: string; at: string; done: boolean }) => {
    const box = h('article', 'letter report' + (x.done ? ' answered' : ''));
    const meta = h('small', '', `#${x.id} · ${new Date(x.at).toLocaleString('ko-KR')} · 신고한 사람 ${x.who || '?'} → 대상 ${x.target}`);
    const body = h('p', 'body', x.reason || '(사유 없음)');
    const row = h('div', 'actions');
    const tg = h('button', x.done ? '' : 'primary', x.done ? '처리 취소' : '처리했음');
    const st = h('span', 'muted', x.done ? '처리됨' : '');
    tg.onclick = async () => {
      tg.disabled = true;
      try {
        const r = await fetch('api/letters', { method: 'POST', headers: { 'x-admin-key': key, 'content-type': 'application/json' }, body: JSON.stringify({ report: x.id, done: !x.done }) });
        const j = await r.json().catch(() => ({}));
        if (j.ok) { x.done = !x.done; box.classList.toggle('answered', x.done); tg.textContent = x.done ? '처리 취소' : '처리했음'; tg.className = x.done ? '' : 'primary'; st.textContent = x.done ? '처리됨' : ''; }
        else st.textContent = '바꾸지 못했습니다.';
      } catch { st.textContent = '서버에 연결할 수 없습니다.'; }
      tg.disabled = false;
    };
    row.append(tg, st);
    box.append(meta, body, row);
    return box;
  };
  void (async () => {
    try {
      const r = await fetch('api/letters?reports=1', { headers: { 'x-admin-key': key } });
      if (r.status === 401) { showLogin('다시 로그인해 주세요.'); return; }
      const j = await r.json();
      if (j.error) { rstat.textContent = j.error === 'missing' ? '신고 목록은 DB 적용 뒤에 보입니다.' : '불러오지 못했습니다.'; return; }
      const arr = (j.reports ?? []) as Parameters<typeof rone>[0][];
      rstat.textContent = `최근 신고 ${arr.length}건 · 처리 안 한 신고 ${j.open ?? 0}건`;
      if (!arr.length) rlist.append(h('p', 'muted', '아직 신고가 없습니다.'));
      for (const x of arr) rlist.append(rone(x));
    } catch { rstat.textContent = '서버에 연결할 수 없습니다.'; }
  })();
  wrap.append(rep, card);
  return wrap;
}

/** 도트 칸: 지금 그림(확대) · 정확한 크기 · 밑그림 내려받기 · 같은 크기 PNG만 올리기 */
function dotCard(slot: PortraitSlot) {
  const card = h('section', 'card dot');
  const info = NAMES[slot];
  card.append(h('h2', '', info.name), h('p', 'where', info.where));
  const size = h('p', 'size', '크기 확인 중…');
  const frame = h('div', 'frame dotframe');
  const view = h('canvas', 'dotview');
  frame.append(view);
  const status = h('p', 'status');
  const actions = h('div', 'actions');
  const file = h('input');
  file.type = 'file';
  file.accept = 'image/png';
  file.hidden = true;
  const pick = h('button', 'primary', 'PNG 올리기');
  const down = h('button', '', '지금 그림 (1배)');
  const down2 = h('button', '', '2배 밑그림');
  const down3 = h('button', '', '3배 밑그림');
  const guideBtn = h('button', '', '안내선 내려받기 (2배)');
  const guide1 = h('button', '', '안내선 1배');
  const reset = h('button', '', '구운 그림으로');
  const save = h('button', 'primary', '저장');
  const cancel = h('button', '', '취소');
  card.append(size, frame, status, actions, file);
  let spec: DotSpec | null = null;
  let pending: Blob | null = null;
  let current: HTMLCanvasElement | null = null;
  const bld = slot.startsWith('bld-');
  let groundY = -1;
  const fixBtn = h('button', 'primary', '바닥에 맞춰 다시 올리기');
  /** 76차: 올린 건물 그림이 바닥선에서 몇 px 떠 있나 (게임 크기 기준) — 그리고 맞춘 그림 (원래 밀도 그대로) */
  const snapOf = (c: HTMLCanvasElement) => {
    if (!spec) return { dy: 0, canvas: c };
    const k = Math.max(1, Math.round(c.width / spec.w));
    let small = c;
    if (k > 1) { small = document.createElement('canvas'); small.width = spec.w; small.height = spec.h; const g = small.getContext('2d')!; g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, spec.w, spec.h); }
    const { dy } = snapToGround(small, spec.canvas);
    if (!dy) return { dy: 0, canvas: c };
    const out = document.createElement('canvas'); out.width = c.width; out.height = c.height;
    const g = out.getContext('2d')!; g.imageSmoothingEnabled = false; g.drawImage(c, 0, dy * k);
    return { dy, canvas: out };
  };
  const toPng = (c: HTMLCanvasElement) => new Promise<Blob | null>((res) => c.toBlob(res, 'image/png'));

  const paint = (src: CanvasImageSource, w: number, h0: number) => {
    const Z = Math.max(2, Math.min(8, Math.floor(200 / Math.max(w, h0))));
    view.width = w * Z; view.height = h0 * Z;
    const g = view.getContext('2d')!;
    g.imageSmoothingEnabled = false;
    g.clearRect(0, 0, view.width, view.height);
    g.drawImage(src, 0, 0, w * Z, h0 * Z);
    if (bld && spec && groundY >= 0) {
      // 76차 바닥선: 기본 그림이 땅에 닿는 줄 — 올린 그림의 가장 아래 줄이 여기에 와야 떠 보이지 않는다 (아니면 게임이 맞춰 붙인다)
      const m = w / spec.w, y = (groundY + 1) * m * Z - 0.5;
      g.save(); g.setLineDash([6, 4]); g.strokeStyle = 'rgba(255,214,90,0.95)'; g.lineWidth = 1;
      g.beginPath(); g.moveTo(0, y); g.lineTo(view.width, y); g.stroke(); g.restore();
      g.font = 'bold 11px sans-serif'; g.fillStyle = 'rgba(255,214,90,0.95)'; g.textAlign = 'right'; g.fillText('바닥선', view.width - 4, y - 4);
    }
    if (spec?.foot) {
      // 발 기준점 (게임에서 바닥에 닿는 점)
      const m = Math.abs(w - spec.w * 3) <= 3 ? 3 : Math.abs(w - spec.w * 2) <= 2 ? 2 : 1;
      const [fx, fy] = [spec.foot[0] * m + (m - 1) * 0.5, spec.foot[1] * m + (m - 1) * 0.5];
      g.strokeStyle = 'rgba(224,70,58,0.9)'; g.lineWidth = 1;
      g.beginPath(); g.moveTo((fx + 0.5) * Z - 6, (fy + 0.5) * Z); g.lineTo((fx + 0.5) * Z + 6, (fy + 0.5) * Z);
      g.moveTo((fx + 0.5) * Z, (fy + 0.5) * Z - 6); g.lineTo((fx + 0.5) * Z, (fy + 0.5) * Z + 6); g.stroke();
    }
  };
  const asCanvas = async (src: string | Blob) => {
    const bmp = await createImageBitmap(typeof src === 'string' ? await (await fetch(src)).blob() : src);
    const c = document.createElement('canvas');
    c.width = bmp.width; c.height = bmp.height;
    c.getContext('2d')!.drawImage(bmp, 0, 0);
    return c;
  };
  const show = async () => {
    spec = await dotSpec(slot);
    if (!spec) { size.textContent = '구운 그림을 읽지 못했습니다.'; return; }
    size.innerHTML = `필요한 크기 <b>${spec.w}×${spec.h}px</b> · 2배 <b>${spec.w * 2}×${spec.h * 2}px</b>${spec.who || spec.allow3 ? ` · 3배 <b>${spec.w * 3}×${spec.h * 3}px</b>` : ''} · 배경 투명 PNG<br><span class="hint2">2배·3배로 그리면 게임 속 크기는 같고, 휴대폰·고해상도 화면에서 그만큼 섬세하게 보입니다${spec.who || spec.allow3 ? ' (도트 3배 시험을 켜면 3배 그림만 보입니다)' : ''}</span>${spec.foot ? `<br>발 기준점: 왼쪽에서 ${spec.foot[0]}px, 위에서 ${spec.foot[1]}px (2배면 ${spec.foot[0] * 2}, ${spec.foot[1] * 2}${spec.who || spec.allow3 ? ` · 3배면 ${spec.foot[0] * 3 + 1}, ${spec.foot[1] * 3 + 1}` : ''}) · 빨간 십자` : '<br>그림의 왼쪽 위가 지금 그림과 같은 자리에 놓입니다'}`;
    if (bld) { groundY = groundRow(spec.canvas); size.innerHTML += '<br>노란 점선 = 바닥선 (건물이 땅에 닿는 줄). 그림의 가장 아래 줄이 바닥선보다 위에 있으면 게임이 바닥선까지 내려 붙입니다'; }
    const u = overrides[slot];
    current = u ? await asCanvas(u).catch(() => spec!.canvas) : spec.canvas;
    paint(current, current.width, current.height);
    status.textContent = u ? '바꾼 그림을 쓰는 중' : '게임이 구운 그림을 쓰는 중';
    actions.innerHTML = '';
    actions.append(pick, down, down2);
    if (spec.who || spec.allow3) actions.append(down3);
    if (bld && spec.bld) actions.append(guideBtn, guide1); // 79차
    if (u) actions.append(reset);
    if (bld && u && current) {
      const sn = snapOf(current);
      if (sn.dy) {
        status.textContent = `바꾼 그림을 쓰는 중 · 바닥선에서 ${Math.abs(sn.dy)}px ${sn.dy > 0 ? '떠' : '내려가'} 있어 게임이 맞춰 붙이는 중`;
        fixBtn.onclick = async () => { const b = await toPng(sn.canvas); if (!b) return; pending = b; paint(sn.canvas, sn.canvas.width, sn.canvas.height); status.textContent = `바닥선에 맞춘 미리보기 · ${Math.abs(sn.dy)}px ${sn.dy > 0 ? '내림' : '올림'} — 저장하면 올린 그림 자체가 고쳐집니다`; actions.innerHTML = ''; actions.append(save, cancel); };
        actions.append(fixBtn);
      }
    }
  };
  const save2 = (c: HTMLCanvasElement) => c.toBlob((b) => {
    if (!b) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(b);
    a.download = `${slot}-${c.width}x${c.height}.png`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }, 'image/png');
  // 1배: 지금 게임 그림 그대로 · 2배: 같은 그림을 픽셀째 두 배로 키운 밑그림 (그 위에 섬세하게 손질)
  down.onclick = () => {
    if (!spec) return;
    if (spec.canvas.width === spec.w) { save2(spec.canvas); return; }
    const c = document.createElement('canvas');
    c.width = spec.w; c.height = spec.h;
    const g = c.getContext('2d')!;
    g.imageSmoothingEnabled = false;
    g.drawImage(spec.canvas, 0, 0, c.width, c.height);
    save2(c);
  };
  // 79차 안내선: 게임과 같은 식 (화면 x = (i − j)·32, y = (i + j)·16 − z)으로 밑면 마름모 · 둘레 땅 타일 · 세로 모서리 · 벽 높이 · 바닥선을 투명 PNG에.
  // 그리는 그림 맨 아래 레이어로 깔고, 올리기 전에 숨긴다. 가로 2 : 세로 1 · 세로선은 수직 · 원근 없음
  const guideOf = (k: number) => {
    if (!spec?.bld) return null;
    const B = spec.bld, W = spec.w, H = spec.h;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d')!;
    const img = g.createImageData(W, H), D = img.data;
    const put = (x: number, y: number, rgba: [number, number, number, number]) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const o = (y * W + x) * 4; D[o] = rgba[0]; D[o + 1] = rgba[1]; D[o + 2] = rgba[2]; D[o + 3] = rgba[3]; };
    // 픽셀 가운데가 칸 안에 들면 칠하는 규칙 (게임의 다각형 채우기와 같다) → 둘레만 남긴다
    const outline = (i0: number, j0: number, w: number, d: number, z: number, rgba: [number, number, number, number]) => {
      const inside = (x: number, y: number) => { const sx = x + 0.5 + B.x, sy = y + 0.5 + B.y + z; const i = (sx / 32 + sy / 16) / 2, j = (sy / 16 - sx / 32) / 2; return i >= i0 && i < i0 + w && j >= j0 && j < j0 + d; };
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (inside(x, y) && (!inside(x + 1, y) || !inside(x - 1, y) || !inside(x, y + 1) || !inside(x, y - 1))) put(x, y, rgba);
    };
    for (let i = -2; i < B.w + 2; i++) for (let j = -2; j < B.d + 2; j++) if (i < 0 || j < 0 || i >= B.w || j >= B.d) outline(i, j, 1, 1, 0, [150, 150, 150, 110]);
    for (let i = 0; i < B.w; i++) for (let j = 0; j < B.d; j++) outline(i, j, 1, 1, 0, [255, 120, 120, 120]);
    outline(0, 0, B.w, B.d, 0, [255, 40, 40, 255]);
    const P = (i: number, j: number) => [Math.round((i - j) * 32 - B.x), Math.round((i + j) * 16 - B.y)];
    const top = B.walls?.[B.walls.length - 1] ?? 0;
    for (const z of B.walls ?? []) outline(0, 0, B.w, B.d, z, z === top ? [80, 200, 255, 255] : [80, 200, 255, 140]);
    if (top) {
      const [lx, ly] = P(0, B.d), [fx, fy] = P(B.w, B.d), [rx, ry] = P(B.w, 0), [bx, by] = P(0, 0);
      for (let y = ly - top; y <= ly; y++) put(lx, y, [80, 200, 255, 255]);
      for (let y = fy - top - 1; y < fy; y++) { put(fx - 1, y, [80, 200, 255, 255]); put(fx, y, [80, 200, 255, 255]); }
      for (let y = ry - top; y <= ry; y++) put(rx - 1, y, [80, 200, 255, 255]);
      for (let y = by - top; y < by; y++) if (y % 4 < 2) put(bx - 1, y, [80, 200, 255, 120]);
    }
    const [, fy0] = P(B.w, B.d);
    for (let x = 0; x < W; x++) if (x % 4 < 2) put(x, fy0 - 1, [255, 214, 90, 200]); // 바닥선 (앞 꼭짓점이 닿는 줄)
    g.putImageData(img, 0, 0);
    if (k === 1) return c;
    const c2 = document.createElement('canvas'); c2.width = W * k; c2.height = H * k;
    const g2 = c2.getContext('2d')!; g2.imageSmoothingEnabled = false; g2.drawImage(c, 0, 0, c2.width, c2.height);
    return c2;
  };
  const saveGuide = (k: number) => { const c = guideOf(k); if (!c) return; c.toBlob((b) => { if (!b) return; const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `${slot}-안내선-${c.width}x${c.height}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, 'image/png'); };
  guideBtn.onclick = () => saveGuide(2);
  guide1.onclick = () => saveGuide(1);
  down2.onclick = () => {
    if (!spec) return;
    const c = document.createElement('canvas');
    c.width = spec.w * 2; c.height = spec.h * 2;
    const g = c.getContext('2d')!;
    g.imageSmoothingEnabled = false;
    g.drawImage(spec.canvas, 0, 0, c.width, c.height);
    save2(c);
  };
  // 32차: 3배 밑그림 — 3배로 구운 층이 있으면 그 그림을, 없으면 지금 그림을 픽셀째 세 배로. 크기·발 기준점은 게임 그림에 맞춰 둔다
  down3.onclick = async () => {
    if (!spec?.who && !spec?.allow3) return;
    const c = document.createElement('canvas');
    c.width = spec.w * 3; c.height = spec.h * 3;
    const g = c.getContext('2d')!;
    g.imageSmoothingEnabled = false;
    if (!spec.who) { g.drawImage(spec.canvas, 0, 0, c.width, c.height); save2(c); return; } // 48차 염소대왕: 지금 그림을 1.5배로 (2배 → 3배)
    const cs3 = await charSet3(spec.who.look, spec.who.weapon).catch(() => null);
    const f3 = cs3 ? frameOf(cs3, 'idle', 'sw', 0) : undefined;
    if (f3 && spec.foot) {
      const fr = f3.tex.frame;
      const fx = Math.round(f3.ax * f3.w), fy = Math.round(f3.ay * f3.h);
      g.drawImage(f3.tex.source.resource as HTMLCanvasElement, fr.x, fr.y, fr.width, fr.height, spec.foot[0] * 3 + 1 - fx, spec.foot[1] * 3 + 1 - fy, fr.width, fr.height);
    } else g.drawImage(spec.canvas, 0, 0, c.width, c.height);
    save2(c);
  };
  pick.onclick = () => file.click();
  file.onchange = async () => {
    const f = file.files?.[0];
    file.value = '';
    if (!f || !spec) return;
    // 휴대폰에서 고르면 파일 종류가 비어 오기도 해서, 이름표 대신 파일 첫머리(PNG 서명)로 확인한다
    const sig = new Uint8Array(await f.slice(0, 8).arrayBuffer());
    const isPng = sig[0] === 0x89 && sig[1] === 0x50 && sig[2] === 0x4e && sig[3] === 0x47;
    if (!isPng) { status.textContent = `PNG 파일만 올릴 수 있습니다 (투명 배경이 필요해서). 이 파일은 ${f.type || '종류를 알 수 없는 파일'}입니다. 사진 앱이 JPEG로 바꿔 보냈다면 '파일'에서 원본 PNG를 골라 주세요.`; return; }
    let c: HTMLCanvasElement;
    try { c = await asCanvas(f); } catch { status.textContent = '이 파일은 열 수 없습니다.'; return; }
    const k = artDensity(c, spec.w, spec.h);
    if (!k || (k === 3 && !spec.who && !spec.allow3)) {
      status.textContent = `크기가 다릅니다: 올린 그림 ${c.width}×${c.height}px, 필요한 크기 ${spec.w}×${spec.h}px · ${spec.w * 2}×${spec.h * 2}px${spec.who || spec.allow3 ? ` · ${spec.w * 3}×${spec.h * 3}px` : ''}`;
      return;
    }
    pending = f.type === "image/png" ? f : new Blob([f], { type: "image/png" });
    let note = '';
    if (bld) { const sn = snapOf(c); if (sn.dy) { const b = await toPng(sn.canvas); if (b) { pending = b; c = sn.canvas; note = ` · 바닥선에 맞춰 ${Math.abs(sn.dy)}px ${sn.dy > 0 ? '내렸습니다' : '올렸습니다'}`; } } } // 76차
    paint(c, c.width, c.height);
    status.textContent = `미리보기 · ${c.width}×${c.height}px · 크기 맞음${k > 1 ? ` (${k}배)` : ''}${note}`;
    actions.innerHTML = '';
    actions.append(save, cancel);
  };
  cancel.onclick = () => { pending = null; void show(); };
  save.onclick = async () => {
    if (!pending) return;
    save.disabled = true;
    status.textContent = '저장하는 중…';
    try {
      const r = await api('POST', `?slot=${slot}`, pending);
      const j = await r.json().catch(() => ({}));
      if (r.status === 401) { showLogin('다시 로그인해 주세요.'); return; }
      if (!r.ok) throw new Error(j.error ?? String(r.status));
      overrides[slot] = j.url;
      pending = null;
      await show();
      status.textContent = '저장했습니다. 1분 안에 게임에 반영됩니다.';
    } catch (e) {
      status.textContent = `저장하지 못했습니다 (${e instanceof Error ? e.message : '오류'})`;
    }
    save.disabled = false;
  };
  reset.onclick = async () => {
    if (!confirm(`${info.name} 도트 그림을 게임이 구운 그림으로 되돌릴까요?`)) return;
    status.textContent = '되돌리는 중…';
    try {
      const r = await api('DELETE', `?slot=${slot}`);
      if (r.status === 401) { showLogin('다시 로그인해 주세요.'); return; }
      if (!r.ok) throw new Error(String(r.status));
      delete overrides[slot];
      await show();
      status.textContent = '구운 그림으로 되돌렸습니다.';
    } catch (e) {
      status.textContent = `되돌리지 못했습니다 (${e instanceof Error ? e.message : '오류'})`;
    }
  };
  void show();
  return card;
}

/** 343차 얼굴 자리 맞추기: 휴대전화의 '기억나는 사람 · 연락처'에 들어갈 네모를 그림 위에서 끌어 옮기고 크기를 고른다. 비워 두면(자동) 게임이 스스로 찾는다 */
async function faceEdit(slot: PortraitSlot, card: HTMLElement, frame: HTMLElement, status: HTMLElement) {
  if (card.querySelector('.face-ed')) { card.querySelector('.face-ed')!.remove(); frame.hidden = false; return; }
  status.textContent = '얼굴을 찾는 중…';
  forgetOverrides(); const q = await faceOf(slot);
  if (!q) { status.textContent = '그림을 읽지 못했습니다.'; return; }
  let [x, y, s] = q.face; const r = q.r;
  const box = h('div', 'face-ed'), pic = h('div', 'fe-pic'), im = h('img'), sq = h('i', 'fe-sq'), row = h('div', 'fe-row'), pv = h('i', 'fe-pv'), pv2 = h('i', 'fe-pv round'), rg = h('input'), act = h('div', 'actions');
  im.src = q.url; im.draggable = false; pic.append(im, sq); rg.type = 'range'; rg.min = '0.15'; rg.max = String(Math.min(1, r).toFixed(2)); rg.step = '0.01'; rg.value = String(s); rg.setAttribute('aria-label', '네모 크기');
  const draw = () => {
    s = Math.max(0.15, Math.min(s, 1, r)); x = Math.max(s / 2, Math.min(1 - s / 2, x)); y = Math.max(s / 2, Math.min(r - s / 2, y));
    sq.style.left = `${(x - s / 2) * 100}%`; sq.style.top = `${((y - s / 2) / r) * 100}%`; sq.style.width = `${s * 100}%`; sq.style.height = `${(s / r) * 100}%`;
    for (const p of [pv, pv2]) p.style.background = faceBg(q.url, [x, y, s], r);
  };
  pic.onpointerdown = (e) => {
    e.preventDefault(); pic.setPointerCapture(e.pointerId); const b = pic.getBoundingClientRect(), px = (v: PointerEvent) => [(v.clientX - b.left) / b.width, (v.clientY - b.top) / b.width];
    const [ax, ay] = px(e), inside = Math.abs(ax - x) < s / 2 && Math.abs(ay - y) < s / 2; if (!inside) { x = ax; y = ay; draw(); }
    const ox = x - ax, oy = y - ay; pic.onpointermove = (v) => { const [mx, my] = px(v); x = mx + ox; y = my + oy; draw(); }; pic.onpointerup = pic.onpointercancel = () => { pic.onpointermove = null; };
  };
  pic.addEventListener('wheel', (e) => { e.preventDefault(); s *= e.deltaY > 0 ? 1.04 : 0.96; draw(); rg.value = String(s); }, { passive: false });
  rg.oninput = () => { s = Number(rg.value); draw(); };
  const send = async (v: [number, number, number], ok: string) => {
    status.textContent = '저장하는 중…';
    try {
      const a = await api('POST', `?face=${slot}&x=${v[0].toFixed(3)}&y=${v[1].toFixed(3)}&s=${v[2].toFixed(3)}`);
      if (a.status === 401) { showLogin('다시 로그인해 주세요.'); return; }
      if (!a.ok) throw new Error(String(a.status));
      forgetOverrides(); box.remove(); frame.hidden = false; status.textContent = ok;
    } catch (e) { status.textContent = `저장하지 못했습니다 (${e instanceof Error ? e.message : '오류'})`; }
  };
  const bs = h('button', 'primary', '저장'), ba = h('button', '', '자동으로'), bc = h('button', '', '닫기');
  bs.onclick = () => void send([x, y, s], '얼굴 자리를 저장했습니다. 1분 안에 게임에 반영됩니다.');
  ba.onclick = () => void send([0, 0, 0], '맞춘 자리를 지웠습니다. 게임이 스스로 찾습니다.');
  bc.onclick = () => { box.remove(); frame.hidden = false; status.textContent = ''; };
  row.append(pv, pv2, rg); act.append(bs, ...(q.own ? [ba] : []), bc); box.append(pic, row, act); frame.hidden = true; frame.after(box);
  status.textContent = q.own ? '맞춰 둔 자리입니다. 네모를 끌어 옮기세요.' : '게임이 스스로 찾은 자리입니다. 네모를 끌어 옮기고 막대로 크기를 고르세요.'; draw();
}
function slotCard(slot: PortraitSlot, need?: readonly [number, number]) {
  const card = h('section', need ? 'card load' : 'card');
  const info = NAMES[slot];
  card.append(h('h2', '', info.name), h('p', 'where', info.where));
  const frame = h('div', need ? `frame ${need[0] > need[1] ? 'wide' : 'tall'}` : 'frame');
  const img = h('img');
  img.alt = info.name;
  const empty = h('div', 'empty', need ? `그림 없음\n${need[0]}×${need[1]}` : isFullSlot(slot) ? '그림 없음\n살펴보기에는 반신 그림만' : '그림 없음\n대화창에 이름만 나옵니다');
  frame.append(img, empty);
  const status = h('p', 'status');
  const actions = h('div', 'actions');
  const file = h('input');
  file.type = 'file';
  file.accept = 'image/*';
  file.hidden = true;
  const pick = h('button', 'primary', '그림 바꾸기');
  const reset = h('button', '', need ? '지우기' : '기본 그림으로');
  const save = h('button', 'primary', '저장');
  const cancel = h('button', '', '취소');
  card.append(frame, status, actions, file);
  let pending: Blob | null = null;

  const show = () => {
    const cur = overrides[slot] ?? DEFAULT_PORTRAITS[slot] ?? '';
    img.hidden = !cur;
    empty.hidden = !!cur;
    if (cur) img.src = cur;
    status.textContent = overrides[slot] ? '바꾼 그림' : DEFAULT_PORTRAITS[slot] ? '기본 그림' : '';
    actions.innerHTML = '';
    actions.append(pick);
    if (cur && !need && !isFullSlot(slot) && !isSceneSlot(slot)) { const fb = h('button', '', '얼굴 자리'); fb.onclick = () => void faceEdit(slot, card, frame, status); actions.append(fb); } // 343차
    if (overrides[slot]) actions.append(reset);
  };
  pick.onclick = () => file.click();
  file.onchange = async () => {
    const f = file.files?.[0];
    file.value = '';
    if (!f) return;
    status.textContent = need ? '크기를 확인하는 중…' : '그림을 줄이는 중…';
    try {
      if (need) {
        // 57차 로딩 그림: 정해진 크기 그대로 (줄이지 않고 webp로만)
        const bmp = await createImageBitmap(f);
        if (bmp.width !== need[0] || bmp.height !== need[1]) { status.textContent = `크기가 ${bmp.width}×${bmp.height}입니다. 꼭 ${need[0]}×${need[1]} px로 올려 주세요.`; return; }
        pending = await encodeAs(bmp);
      } else pending = await shrink(f, isFullSlot(slot) ? 2000 : isSceneSlot(slot) ? 1920 : 0); // 251차 이벤트 씬은 긴 쪽 1920px
    } catch {
      status.textContent = '이 파일은 열 수 없습니다.';
      return;
    }
    img.src = URL.createObjectURL(pending);
    img.hidden = false;
    empty.hidden = true;
    status.textContent = `미리보기 · ${(pending.size / 1024).toFixed(0)}KB`;
    actions.innerHTML = '';
    actions.append(save, cancel);
  };
  cancel.onclick = () => { pending = null; show(); };
  save.onclick = async () => {
    if (!pending) return;
    save.disabled = true;
    status.textContent = '저장하는 중…';
    try {
      const r = await api('POST', `?slot=${slot}`, pending);
      const j = await r.json().catch(() => ({}));
      if (r.status === 401) { showLogin('다시 로그인해 주세요.'); return; }
      if (!r.ok) throw new Error(j.error ?? String(r.status));
      overrides[slot] = j.url;
      pending = null;
      show();
      status.textContent = '저장했습니다. 1분 안에 게임에 반영됩니다.';
    } catch (e) {
      status.textContent = `저장하지 못했습니다 (${e instanceof Error ? e.message : '오류'})`;
    }
    save.disabled = false;
  };
  reset.onclick = async () => {
    if (!confirm(need ? `${info.name}을 지울까요?` : `${info.name}의 그림을 기본 그림으로 되돌릴까요?`)) return;
    status.textContent = '되돌리는 중…';
    try {
      const r = await api('DELETE', `?slot=${slot}`);
      if (r.status === 401) { showLogin('다시 로그인해 주세요.'); return; }
      if (!r.ok) throw new Error(String(r.status));
      delete overrides[slot];
      show();
      status.textContent = '기본 그림으로 되돌렸습니다.';
    } catch (e) {
      status.textContent = `되돌리지 못했습니다 (${e instanceof Error ? e.message : '오류'})`;
    }
  };
  show();
  return card;
}

/** 57차: 크기를 그대로 두고 webp로 (안 되는 브라우저는 jpeg) */
async function encodeAs(bmp: ImageBitmap): Promise<Blob> {
  const c = document.createElement('canvas');
  c.width = bmp.width; c.height = bmp.height;
  c.getContext('2d')!.drawImage(bmp, 0, 0);
  const as = (type: string, q: number) => new Promise<Blob | null>((res) => c.toBlob(res, type, q));
  const webp = await as('image/webp', 0.86);
  if (webp && webp.type === 'image/webp' && webp.size < 3.8 * 1024 * 1024) return webp;
  const jpg = await as('image/jpeg', 0.85);
  if (!jpg) throw new Error('encode');
  return jpg;
}
/** 올리기 전에 긴 쪽 1712px 이하로 줄이고 webp로 바꾼다 (안 되는 브라우저는 jpeg) */
async function shrink(f: File, long = 0): Promise<Blob> {
  const bmp = await createImageBitmap(f);
  const scale = long ? Math.min(1, long / Math.max(bmp.width, bmp.height)) : Math.min(1, 1712 / bmp.height, 1200 / bmp.width); // 170차: 전신 그림은 긴 쪽 2000px까지
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * scale);
  c.height = Math.round(bmp.height * scale);
  const g = c.getContext('2d')!;
  g.imageSmoothingQuality = 'high';
  g.drawImage(bmp, 0, 0, c.width, c.height);
  const as = (type: string, q: number) => new Promise<Blob | null>((res) => c.toBlob(res, type, q));
  const webp = await as('image/webp', 0.86);
  if (webp && webp.type === 'image/webp') return webp;
  const jpg = await as('image/jpeg', 0.88);
  if (!jpg) throw new Error('encode');
  return jpg;
}

if (key) showSlots(); else showLogin();

/** 200차 임대 상가: 모든 상가의 상품 · 입찰 · 신고 */
function adminRentals() {
  const card = h('section', 'card rentals');
  const stat = h('p', 'status', '불러오는 중…');
  const box = h('div', 'rent-admin');
  card.append(stat, box);
  type R = { id: string; owner?: string; ownerName?: string; name?: string; until?: string; price?: number; shop?: { intro?: string; greet?: string[]; tabs?: string[]; items?: { name: string; price: string; link: string; img?: string }[]; gitems?: { key: string; qty: number; pb: number; name: string; cage: string }[] }; at?: string };
  const act = async (body: Record<string, unknown>) => {
    const r = await fetch('api/rentals', { method: 'POST', headers: { 'x-admin-key': key, 'content-type': 'application/json' }, body: JSON.stringify(body) });
    if (r.status === 401) { showLogin('다시 로그인해 주세요.'); return false; }
    const j = await r.json().catch(() => ({})); return !!j.ok;
  };
  const load = async () => {
    box.innerHTML = '';
    let j: { rentals?: R[]; bids?: { rental: string; who: string; amount: number; at: string }[]; reports?: { id: number; rental: string; who?: string; reason: string; at: string; done: boolean }[]; error?: string } = {};
    try { const r = await fetch('api/rentals', { headers: { 'x-admin-key': key } }); if (r.status === 401) { showLogin('다시 로그인해 주세요.'); return; } j = await r.json(); } catch { stat.textContent = '서버에 연결할 수 없습니다.'; return; }
    if (j.error) { stat.textContent = j.error === 'config' ? '서버 설정(MAILER_SECRET)이 없습니다.' : j.error.startsWith('db') ? 'DB에 임대 상가 장부가 아직 없습니다 (DB 적용 전).' : `오류: ${j.error}`; return; }
    const rs = j.rentals ?? [], bids = j.bids ?? [], reps = j.reports ?? [];
    stat.textContent = `계약된 상가 ${rs.length}곳 · 열린 입찰 ${bids.length}건 · 처리 안 한 신고 ${reps.filter((x) => !x.done).length}건`;
    if (reps.length) {
      const sec = h('div', 'rent-sec'); sec.append(h('h3', '', '신고'));
      for (const x of reps) {
        const row = h('div', 'rent-rep' + (x.done ? ' done' : ''));
        row.append(h('span', '', `#${x.id} · ${new Date(x.at).toLocaleString('ko-KR')} · ${x.rental} · ${x.who ?? '?'} — ${x.reason}`));
        if (!x.done) { const b = h('button', '', '처리함'); b.onclick = async () => { b.disabled = true; if (await act({ act: 'done', report: x.id })) row.classList.add('done'); else b.disabled = false; }; row.append(b); }
        sec.append(row);
      }
      box.append(sec);
    }
    for (const r of rs) {
      const art = h('article', 'rent-card');
      art.append(h('h3', '', `${r.name || '(간판 이름 없음)'} — ${r.id}`));
      art.append(h('small', 'muted', `주인 ${r.owner ?? '?'}${r.ownerName ? ` (${r.ownerName})` : ''} · ${r.until ? new Date(r.until).toLocaleString('ko-KR') + '까지' : ''} · 다음 30일 깃털 ${r.price ?? 100}`));
      const bb = bids.filter((b) => b.rental === r.id); if (bb.length) art.append(h('p', '', '입찰: ' + bb.map((b) => `${b.who} 깃털 ${b.amount}`).join(' · ')));
      if (r.shop?.intro) art.append(h('p', '', '소개: ' + r.shop.intro));
      if (r.shop?.greet?.length) art.append(h('p', 'muted', '인사: ' + r.shop.greet.join(' / ')));
      if (r.shop?.tabs?.length) art.append(h('p', 'muted', '탭: ' + r.shop.tabs.join(', ')));
      const grid = h('div', 'rent-items');
      for (const it of r.shop?.items ?? []) {
        const c = h('div', 'rent-item');
        if (it.img && /^data:image\/(png|jpeg|webp);base64,/.test(it.img)) { const im = document.createElement('img'); im.src = it.img; im.alt = ''; c.append(im); }
        c.append(h('b', '', it.name), h('span', '', it.price));
        if (it.link && /^https:\/\/[^\s]+$/.test(it.link)) { const a2 = document.createElement('a'); a2.href = it.link; a2.target = '_blank'; a2.rel = 'noopener noreferrer nofollow'; a2.textContent = it.link; c.append(a2); }
        grid.append(c);
      }
      for (const g of r.shop?.gitems ?? []) grid.append(Object.assign(h('div', 'rent-item game'), { textContent: `게임 상품 · ${g.name || g.key} ×${g.qty} · 개당 ฿${g.pb} · ${g.cage === 'hell' ? '지옥' : '현실'} 우리` }));
      if (grid.childElementCount) art.append(grid);
      const row = h('div', 'actions'); const wipe = h('button', 'danger', '상점 비우기');
      wipe.onclick = async () => { if (!confirm(`${r.id} 상가의 간판 이름 · 소개 · 상품을 지울까요? (계약 · 가구 · 직원은 그대로, 게임 상품은 주인의 보관 우리로)`)) return; wipe.disabled = true; if (await act({ act: 'wipe', id: r.id })) await load(); else wipe.disabled = false; };
      row.append(wipe); art.append(row);
      box.append(art);
    }
  };
  void load();
  return card;
}
