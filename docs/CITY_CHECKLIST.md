# 새 도시 체크리스트 (187차~)

새 도시를 열 때마다 이 목록을 위에서부터 훑고, 빠진 칸이 없게 한다.
괄호 안은 처음 정한 차수, `→` 뒤는 손댈 곳이다. 뉴욕(187차)이 이 목록대로 연 첫 도시다.

## 1. 지도

| 항목 | 기준 | 손댈 곳 |
|---|---|---|
| 구역 | 1~3구역으로 가볍게 (165차) | `tools/osm-convert/convert.mjs` → `tools/<city>-gen/fromosm.mjs` → `apps/web/public/zones/<id>.json` |
| 처음 서는 자리 · 우주새 | 우주새 문 앞이 처음 자리. 우주새가 없는 도시는 `noUjusae` | `fromosm.mjs` (door) · `main.ts noUjusae` |
| 가게 이름 | 지도 이름은 모두 버리고, 업종에 맞는 이 세상에 없는 이름. 상표 · 실존 가게 이름은 쓰지 않는다 | `tools/<city>-gen/*names.mjs` |
| 정부시설 | 이름 없는 건물로 (미표기) | `fromosm.mjs` |
| 건물 양식 · 간판 | 그 도시 재료 · 색, 간판 언어(`signOf`) | `zone.ts` 표시 · `street.ts drawBuildingKit` · `world.ts signOf0` |
| 고가 열차 기둥 | 변환기가 가운데 띠에 세우는 기둥(방콕 BTS)은 그 도시에 고가 열차가 없으면 뺀다 | `fromosm.mjs` |
| 명소 · 소품 | 그 동네다운 소품 (뉴욕: 기마상 · 분수 · 1달러 책 수레 · 소화전 · 지하철 입구) | `decor.ts` · `propgfx.ts` · `<city>187.ts` |
| 전망 · 추락 건물 | 도시마다 하나 (158차) — `CITYTOP` · `ROOF_SIGN` · `X158` 말 · 꾸밈 | `names.ts` · `i158.ts` · `interior.ts case 'citytop'` |
| 종교시설 | 그 지역 지도 자료에 있는 종류만 (165차) | `names.ts WORSHIP` |
| 광고 디스플레이 | 모든 도시 (165차) | `world.ts` 모니터 정규식 (`/^(bkk\|seoul\|hk\|paris\|nyc)-/`) |
| 은행 · 우체국 · 약국/병원 · 법률사무소 | 도시마다 | `names.ts designatePost · LAW` · `state.ts bankCityOf` |
| 맨홀 | 구역마다 개수 | `world.ts MANHOLES` |

## 2. 사람

| 항목 | 기준 | 손댈 곳 |
|---|---|---|
| 지역 중립 NPC | 그 지역 특징을 가진 사람들 · 대사 풍부하게 (세 언어) (187차) | `world.ts setup<City>` · `i<차>.ts` |
| 행인 차림 | 시민 · 관광객 · 계절옷 (`season()`) | `world.ts` |
| 적대 NPC | 그 지역다운 거리의 적 · 이름 · 설명 · 대사(Taunt · Demand · GiveUp · Lines) (187차) | `world.ts rollThug · streetHostiles · gangText` |
| 필드보스 | 그 지역다운 보스 하나 (187차) | `fbreal.ts` · `fboss.ts` · `sprites.ts MON16` · `spawnFieldBosses` |
| 소매치기 | 그 나라 통계를 먼저 검토해 간격을 정한다 (169차) | `packages/shared/src/rules.ts PICK_EVENT_MIN` |
| 구인 표지 · 시급 | 그 나라 최저임금 (170차) | `main.ts jobMul` · `world.ts` 구인 표지 |

## 3. 생활

| 항목 | 기준 | 손댈 곳 |
|---|---|---|
| 화폐 · 물가 | 그 지역 실제 화폐 · 자동 환전 (127차) | `items.ts` 환율 · 메뉴 · `main.ts setCurrency` |
| 날씨 | 월별 평년 기온 · 눈 | `temp.ts NORMALS` · `world.ts season()` |
| 주택 · 아파트 | 그 지역에서 살 수 있는 집 — 주방 · 침실 · 욕실을 갖춘다 (187차) | `home.ts designateHomes · HOME_PRICE · NAMES` · `interior.ts homeShell` |
| 비싼 동네의 룸 | 건물 안의 방 한 칸도 판다 — 그래도 비싸게 (187차, 뉴욕 14번가 스튜디오 $835,000) | `home.ts` · `interior.ts studioShell` |
| 분양 상담 | 단지 소개 · 남은 호실 · 값 | `main.ts salesTalk` · `i125.ts` (새 도시 문장은 그 차수 파일) |
| 가구점 · 철물점 · 도장 | 도시마다 | `home.ts designateHomes` |
| 그 나라 무기/방어구 | 거리 상점에서 하나 (172차) | `items.ts NATION_SHOP · nationGear` |
| 앵무새 먹이 | 그 도시에서 파는 것 (127차) | `i127.ts FEED_OF_CITY` · `items.ts` |
| 호스텔 | 하룻밤 값 | `i172.ts HOSTEL_FEE` |
| 부가세 환급 | 그 나라 제도대로 (없으면 0) | `nation.ts VAT_RATE` |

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

## 5. 마무리 점검

- 타입 검사 · 빌드 (`npx tsc --noEmit -p .` · `npx vite build`)
- 브라우저로: 처음 자리 · 지역 NPC 말 · 적 · 필드보스 · 집 안 · 룸 안 · 옥상 · 공항 · 택시 · 가게
- 같은 화면에 같은 정보가 두 번 나오지 않는지, 다른 도시의 그림(야자수 · 한옥 대문 · 다른 나라 글자)이 섞이지 않았는지
