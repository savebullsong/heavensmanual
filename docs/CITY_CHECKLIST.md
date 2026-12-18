# 새 도시 체크리스트 (187차~)

새 도시를 열 때마다 이 목록을 위에서부터 훑고, 빠진 칸이 없게 한다.
괄호 안은 처음 정한 차수, `→` 뒤는 손댈 곳이다. 뉴욕(187차)이 이 목록대로 연 첫 도시다.

## 1. 지도

| 항목 | 기준 | 손댈 곳 |
|---|---|---|
| 구역 | 1~3구역으로 가볍게 (165차) | `tools/osm-convert/convert.mjs` → `tools/<city>-gen/fromosm.mjs` → `apps/web/public/zones/<id>.json` |
| 처음 서는 자리 · 우주새 | 우주새 문 앞이 처음 자리. 우주새가 없는 도시만 `noUjusae`에 (지금은 없음 — 188차). 197차: 우주새 바닥은 3×2 (앞면이 긴 직사각형 · 문은 가운데 칸) — 지도는 2×2로 두면 `zone.ts widenShop`이 오른쪽 한 줄이 비었을 때 넓힌다. 자리가 없으면 마을 밖에 둬도 된다 | `fromosm.mjs` (door) · `main.ts noUjusae` · `zone.ts widenShop` |
| 가게 이름 | 지도 이름은 모두 버리고, 업종에 맞는 이 세상에 없는 이름. 상표 · 실존 가게 이름은 쓰지 않는다 | `tools/<city>-gen/*names.mjs` |
| 정부시설 | 이름 없는 건물로 (미표기) | `fromosm.mjs` |
| 건물 양식 · 간판 | 그 도시 재료 · 색, 간판 언어(`signOf`) | `zone.ts` 표시 · `street.ts drawBuildingKit` · `world.ts signOf0` |
| 고가 열차 기둥 | 변환기가 가운데 띠에 세우는 기둥(방콕 BTS)은 그 도시에 고가 열차가 없으면 뺀다 | `fromosm.mjs` |
| 명소 · 소품 | 그 동네다운 소품 (뉴욕: 기마상 · 분수 · 1달러 책 수레 · 소화전 · 지하철 입구) | `decor.ts` · `propgfx.ts` · `<city>187.ts` |
| 전망 · 추락 건물 | 도시마다 하나 (158차) — `CITYTOP` · `ROOF_SIGN` · `X158` 말 · 꾸밈 · 내려다보는 파사드와 바닥(`drawRooftop` rcity) | `names.ts` · `i158.ts` · `interior.ts case 'citytop' · drawRooftop` |
| 종교시설 | 그 지역 지도 자료에 있는 종류만 (165차) | `names.ts WORSHIP` |
| 광고 디스플레이 | 모든 도시 (165차) | `world.ts` 모니터 정규식 (`/^(bkk\|seoul\|hk\|paris\|nyc)-/`) |
| 관광 광고 배너 | 기본 배너는 전 세계 같다 — 새 나라가 열리면 그 나라 관광 배너 한 장을 더한다 (상표 · 공식 슬로건 대신 별명 · 풍경) (188차) | `billboard.ts HOUSE_ALL · houseBanner` · `admin.ts` 기본 배너 설명 |
| 은행 · 우체국 · 약국/병원 · 법률사무소 | 도시마다 | `names.ts designatePost · LAW` · `state.ts bankCityOf` |
| 그 나라 은행 통장 (190차) | 도시마다 — 그 나라 돈 · 기준금리 · 이자세 · 매달 세금(세수/GDP 비례) · 면제 한도 · 상속세 · 세금 문자 보낸 이 · 창구 한마디 | `state.ts BankCity · bankCityOf` · `i156b.ts TAX · nationalTax · X156b(bankName · natTax · natNone · taxSender · taxName)` · `cfgdefaults.ts BANK_DEFAULT` · `admin.ts 금리 칸` · `main.ts ccOf · taxFreeBaht · taxView` · `i190.ts teller` |
| 맨홀 | 구역마다 개수 | `world.ts MANHOLES` |

## 2. 사람

| 항목 | 기준 | 손댈 곳 |
|---|---|---|
| 지역 중립 NPC | 그 지역 특징을 가진 사람들 · 대사 풍부하게 (세 언어) (187차) | `world.ts setup<City>` · `i<차>.ts` |
| 행인 차림 | 시민 · 관광객 · 계절옷 (`season()`). 다른 도시 차림(방콕 오토바이 기사 조끼 · 삿갓 등)이 섞이지 않게 (188차) | `world.ts` 행인 `tourRate` · `rollCiv` |
| 노점 · 호객 | 그 도시다운 노점만 (뉴욕: 핫도그 수레). 방콕 마사지 · 바 호객꾼은 방콕에만 (188차) | `world.ts setupStreetLife` · `items.ts` 메뉴 |
| 적대 NPC | 그 지역다운 거리의 적 · 이름 · 설명 · 대사(Taunt · Demand · GiveUp · Lines) (187차) | `world.ts rollThug · streetHostiles · gangText` |
| 필드보스 | 그 지역다운 보스 하나 (187차) | `fbreal.ts` · `fboss.ts` · `sprites.ts MON16` · `spawnFieldBosses` |
| 소매치기 | 그 나라 통계를 먼저 검토해 간격을 정한다 (169차) | `packages/shared/src/rules.ts PICK_EVENT_MIN` |
| 구인 표지 · 시급 | 그 나라 최저임금 (170차) | `main.ts jobMul` · `world.ts` 구인 표지 |

## 3. 생활

| 항목 | 기준 | 손댈 곳 |
|---|---|---|
| 화폐 · 물가 | 그 지역 실제 화폐 · 자동 환전 (127차). 우주새 소비품도 그 도시 물가로 (188차) | `items.ts` 환율 · 메뉴 · `ujuPrice` · `main.ts setCurrency` |
| 날씨 | 월별 평년 기온 · 눈 | `temp.ts NORMALS` · `world.ts season()` |
| 계절 풍경 | 사계절 도시는 겨울에 잎 진 나무 (눈 오는 도시는 가지 위 눈 · 파리 12월은 가로수 전구) (188차) | `winter188.ts bareSeason · bareTreeCanvas` |
| 주택 · 아파트 | 그 지역에서 살 수 있는 집 — 주방 · 침실 · 욕실을 갖춘다 (187차) | `home.ts designateHomes · HOME_PRICE · NAMES` · `interior.ts homeShell` |
| 비싼 동네의 룸 | 건물 안의 방 한 칸도 판다 — 그래도 비싸게 (187차 뉴욕 14번가 스튜디오 $835,000 · 188차 파리 지붕 밑 방 €105,000) | `home.ts` · `interior.ts studioShell · atticShell` |
| 집 꾸밈 | 그 도시다운 집 (뉴욕 콘도 · 파리 오스만: 헤링본 쪽마루 · 대리석 벽난로 · 프랑스 창 · 무쇠 발코니) | `interior.ts homeShell(v) · 벽 장식` |
| 분양 상담 | 단지 소개 · 남은 호실 · 값 | `main.ts salesTalk` · `i125.ts` (새 도시 문장은 그 차수 파일) |
| 가구점 · 철물점 · 도장 | 도시마다 | `home.ts designateHomes` |
| 그 나라 무기/방어구 | 거리 상점에서 하나 (172차) | `items.ts NATION_SHOP · nationGear` |
| 앵무새 먹이 | 그 도시에서 파는 것 (127차) | `i127.ts FEED_OF_CITY` · `items.ts` |
| 호스텔 | 하룻밤 값 | `i172.ts HOSTEL_FEE` |
| 부가세 환급 | 그 나라 제도대로 (없으면 0) | `nation.ts VAT_RATE` |
| 검은 장부회 사무실 | 간판 없는 철문 하나 (밀수 · 장부회 가입 · 지령 넘기기 · 탈퇴 싸움). 언더보스 이름은 그 도시 이름으로 (231차 — 두바이에 빠져 있던 것을 마리나 북쪽 창고로) | `zone.ts MAFIA_OFFICES` · `i219.ts mafiaBoss` · `ledger231.ts` |

## 4. 이동 · 체계

| 항목 | 기준 | 손댈 곳 |
|---|---|---|
| 공항 | 비행편 · 요금 · 공항 실내 무늬 · 표지 언어 (113차) | `main.ts FLIGHTS · ticketCity` · `interior.ts drawAirportWalls · depgate` |
| 택시 | 차 · 요금 · 기사 차림 · 기사 소문 | `tools/sprite3d/street.py` · `main.ts CAB_FARE · cabFare · cabRumor` · `world.ts cabLook` |
| 차 종류 · 통행 방향 | 도시마다 | `world.ts <CITY>_CARS` · 변환기 `--keep-right` |
| 모국(국적) | 나라 → 도시 | `nation.ts` |
| 휴대폰 시간대 | | `main.ts phoneTz` |
| 도시 선택 후보 | 처음 태어날 곳 · 환생 도시 (177차) | `nation.ts CITIES` |
| 관리자 | 도시 이동 목록 · 드랍 설정 | `main.ts adminTeleport` · `admin.ts` |
| 서버 | 거리의 적을 서버가 굴릴지 (기본은 끔) | `net.ts STREET_CITIES` · 서버 `StreetSim` |
| 세 언어 | ko · th · en — 기기 언어가 먼저 | `i18n*.ts` · 그 차수 파일 |

## 4-1. 같은 도시에 구역을 하나 더 붙일 때 (194차 뉴욕 매디슨스퀘어)

| 항목 | 기준 | 손댈 곳 |
|---|---|---|
| 좌표 맞추기 | 변환기가 내는 `geo`(위도·경도 기준점 · 회전)로 두 구역의 칸을 같은 땅에 맞춘다 — `origin`은 첫 구역 기준의 칸 차이 | `tools/osm-convert/convert.mjs geo` · `tools/<city>-gen/<zone>.mjs` |
| 경계 잇기 | 양쪽 `edges`에 서로의 id, 건너가는 줄에 걸을 칸이 없으면 가까운 걸을 칸으로 | `main.ts crossEdge` |
| 구역 목록 | 도시 구역 목록에 넣으면 택시 행선지 · 망원경 · 서버 구역이 함께 따라온다 | `main.ts <CITY>_IDS` |
| 구역 이름 | 세 언어 | `i18n16.ts zones` |
| 구역 성격 | 첫 구역만의 것(시위 · 우주새 · 집 · 옥상 바 · 악어)은 새 구역에 옮기지 않는다 — 필요하면 `quiet` 같은 표시로 끈다 | `zone.ts NyInfo` · `world.ts` |
| 맨홀 · 종교 시설 | 맨홀 수는 구역마다, 종교 시설은 지도 자료에 있는 것만 | `world.ts MANHOLES` · `names.ts` |
| 상호 | 실제 상호를 쓰지 않는다 — 이름 짓기는 첫 구역과 겹치지 않게 | `tools/<city>-gen/*names.mjs makeNamer(avoid)` |
| 사각형이 아닌 건물 | 명소의 실제 윤곽(OSM way)을 칸 좌표로 옮겨 `foot`(볼록 다각형)으로 — 막는 칸 · 누르기 · 앞뒤 순서 · 문 앞이 그 모양을 따른다. 이름은 실제 이름 대신 지어 붙인다 (195차 쐐기 빌딩) | `tools/nyc-gen/footprint.mjs` · `zone.ts inFoot · buildingFront` · `world.ts footKey` · `landmarks.ts` · `names.ts LMK164` |
| 서버 거리의 적 | 새 구역은 서버 sync 목록에, 새 도시는 `STREET_CITIES`에 — 예전 설정 `street: true`는 그때의 네 도시만 뜻하니 새 도시는 관리자가 따로 골라야 켜진다 (배포하자마자 저절로 켜지지 않게). 도시 고유의 적(종류 · 체력 · 무기 · 겉옷 · 시비 규칙)은 서버 `StreetSim`에도 | 서버 `tools/sync-vendor.mts` · `src/sim/StreetSim.ts` · `net.ts` · `admin.ts` |

## 4-2. 201차 도시마다 따로 적을 것

| 항목 | 기준 | 손댈 곳 |
|---|---|---|
| 우주새 간판 | 그 도시 말로만 (보는 사람 언어가 아니다) | `world.ts COSMIC_LOCAL` |
| 미스 황 첫 마디 | 그 도시 이야기 두세 줄 (방콕 · 서울은 원래 묶음) | `i201.ts hello` · `main.ts shopHello` |
| 방콕 말 거르기 | 수쿰빗 · 소이 · 툭툭 · 바트 같은 말은 다른 도시에서 걸러진다 — 새 도시에도 그 도시만의 말이 있으면 같은 식으로 | `i201.ts localLines · localStreet(STREET)` |
| 떨어진 돈 | 그 나라 지폐 빛깔 · 무늬 (지폐를 밟으면 안 되는 나라는 동전) | `world.ts cashLook PAL` |
| 노숙 계절 대사 | 그 도시 기후의 철 (사계절 · 우기 · 건기 …) | `world.ts roughSeason` · `i201.ts rough` |
| CENTRAUM | 사무실 구역 · 도시 이름 · 임대 간판 글 · 구역마다 매물 수 (문 면이 화면에서 보이는 건물로 저절로 고른다) | `zone.ts CENTRAUM_AT · RENT_SIGN · RENT_N` |
| 택시 가구점 | 분양 단지 곁 가구점이 있으면 택시 행선지에 저절로 | `home.ts designateHomes` |
| 행인의 말 · 혼잣말 · 살펴보기 (210차) | 그 도시 사람의 말(10줄 이상) · 지나가며 혼잣말(10줄 이상) · 관광객의 말 · 시민 차림(회사원 · 학생 · 아주머니 · 노인 · 노동자 · 경비 · 배달 기사 · 노점상)과 행인 · 관광객 살펴보기 — 세 언어 모두 | `i210.ts X210_CITY` |
| 그 나라 말 말풍선 (210차) | 그 도시 사람이 제 나라 말로 하는 혼잣말 열 줄 — 번역하지 않는다 (화면 글자와 상관없이 그대로) | `i210.ts NATIVE` |

## 4-3. 230차 두바이에서 더한 것 (바다 · 섬 · 마천루 도시)

| 항목 | 기준 | 손댈 곳 |
|---|---|---|
| 해안선 | 바다는 지도 자료의 해안선(natural=coastline) 방향으로 가른다 — 가장 가까운 해안선 선분의 오른쪽이 바다. 모래밭(natural=beach)은 `sand` 줄로 · 방파제 · 부두는 걸을 수 있게 | `tools/osm-convert/convert.mjs --coast` · `zone.ts sand` · `street.ts paintSand` |
| 잘라 쓰는 넓은 지도 | 위도 · 경도 상자로 먼저 잘라 변환기에 (상자에 걸친 길은 끝까지 남긴다) | `tools/dubai-gen/crop.py` |
| 물길 이동 | 섬 · 해변으로 가는 길이 물뿐이면 선착장마다 수상택시 선장 — 같은 구역은 자리만 옮기고 다른 구역은 그 구역 선착장으로 (요금은 그 나라 수상버스 · 페리 값) | `fromosm.mjs docks` · `world.ts setup<City>` · `main.ts dxBoat` |
| `bkk`가 '나머지 모두'인 곳 | 공항 벽(`drawAirportWalls`) · 간판 · 시세판처럼 `bkk = 서울도 홍콩도 아니면` 꼴로 쓴 곳이 많다 — 새 도시를 빼지 않으면 태국 글씨가 붙는다 (230차 두바이 공항의 'แลกเงิน') | `grep "bkk = .*!== 'seoul'"` 로 찾아 새 도시를 뺀다 |
| 간판 두 줄 | 그 나라 법이 두 말을 쓰라면 두 줄 (두바이: 위 아랍어 업종 · 아래 영어 가게 이름). 이름 없는 가게도 그 나라 말로 (보는 사람 말로 '쇼핑몰'이 붙지 않게) | `street.ts SignOpt.style` · `world.ts signOf0 · AR_SIGN · EN_SIGN` |
| 오른쪽에서 쓰는 글 | 아랍어 · 히브리어 글자는 한 글자씩 떼어 그리면 모양이 깨지고 순서가 뒤집힌다 — 한 줄 그대로 | `ujusae.ts glyphs` 앞 |
| 그 지역 옷 | 머릿수건 · 긴 옷은 방어구 층으로 구워 행인 차림에 (머리카락을 덮는 것은 머리카락 층을 뺀다) | `tools/sprite3d/body.py ARMOR` · `sprites.ts` · `world.ts dxLocalLook` |
| 마천루 도시 | 층 상한(`upperFloors cap`)을 지도 높이대로 · 전망대는 둘레 탑보다 한 뼘 높게 | `street.ts upperFloors` · `names.ts designateCityTop` |
| 필드 보스 자리 | 물가 보스는 '바다 곁 모래밭'으로 (단지 안 수영장도 물 칸이다) | `world.ts fieldBossSpot` · 서버 `StreetSim.fbSpot` |

## 5. 마무리 점검

- 타입 검사 · 빌드 (`npx tsc --noEmit -p .` · `npx vite build`)
- 브라우저로: 처음 자리 · 지역 NPC 말 · 적 · 필드보스 · 집 안 · 룸 안 · 옥상 · 공항 · 택시 · 가게
- 같은 화면에 같은 정보가 두 번 나오지 않는지, 다른 도시의 그림(야자수 · 한옥 대문 · 다른 나라 글자)이 섞이지 않았는지
