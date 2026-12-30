# heavensmanual — 작업 메모

## 텍스트 (275차~)

- 글이 더해지거나 고쳐지는 차수마다 커밋 전에 한 번: `cd apps/web && npx tsx tools/i18n-log.ts <차수>` → `src/textlog/<차수>.json` (관리자 '텍스트 변경 기록' 게시판). 다시 돌리려면 먼저 `git checkout tools/i18n-snapshot.json`.
- 새 `i*.ts` 글 파일은 `src/textfiles.ts` 에 올린다.
- **검수는 매번 하지 않는다 — 쌓이면 주기적으로 몰아서.** 어디까지 검수했는지는 `tools/i18n-reviewed.json` (검수 장부)이 기억한다:
  - `npx tsx tools/i18n-review.ts status` — 검수됨 · 외부에 보냄 · 아직 안 함
  - `npx tsx tools/i18n-review.ts pack <묶음이름>` — 아직 안 한 줄만 묶어 `tools/review-out/<이름>/` (편지 `tools/review-letter.md` 함께) · 그 줄은 '보냄'
  - 고친 답(fix 파일)이 오면 한 줄씩 확인해 `tools/i18n-apply.ts` 로 넣고 → `i18n-log` → `i18n-review.ts done <묶음이름> --by <누가>`
  - 차수마다 GPT로 검수했으면 `i18n-review.ts mark-log <차수...> --by gpt-5.5`
  - 274차에 15,722줄을 사용자가 외부 AI 검수로 가져갔다 (묶음 `274-external`) — 돌아오면 위 순서로.
- 다른 AI 호출: 한 번에 $1 미만이면 스스로 판단 (Vercel AI Gateway 가상 모델 `vmc/review-gpt-zdr` — 데이터 보존 안 함 · 학습 거부), 그 이상이면 사용자에게 다른 AI가 알아들을 편지 파일을 준다. 쓴 돈은 보고에 적는다.

## 그림 메모리 (320차~)

- 사람 그림 한 벌은 4MB(컴퓨터) · 9MB(휴대전화 3배)이고 자바스크립트 메모리에 안 잡힌다 — 메모리를 잴 땐 `performance.memory`가 아니라 브라우저 프로세스(봇의 `real_mb`)를 본다.
- 그림을 만들 땐 `Texture.from(캔버스)`를 쓴다 (`texweak320.ts`가 안 쓰는 것을 놓아준다). 업로드 뒤 캔버스를 비우면(width = 0) 다시 보일 때 빈 그림이 된다 — 비우지 않는다. RenderTexture는 손으로 부순다.

## 그리기 · 렉 (323차~)

- 재 보고 정한 것: 렉은 NPC 수 · 도시 넓이가 아니었다 (NPC를 반으로 줄여도 · 마흔다섯을 한곳에 몰아도 한 장면 0.3ms 안팎). 늘어나는 건 `objects`에 **매달린 조각 수**다 — 화면 밖의 것은 떼어 둔다.
  - 건물 · 장식: `cullViews()` (화면 + 150 다는 여백 / 260 떼는 여백). 새로 세우는 가만히 있는 것은 `cullAdd()`로 등록한다. `drawInfo().miss`는 늘 0이어야 한다.
- 지옥 바닥은 일꾼(워커)이 그린다: 셈은 `hellground.ts` 하나(화면 · Zone을 부르지 않는다), `groundpool.ts`가 맡기고 받는다. 일꾼을 못 쓰면 예전 길(`gjob`). 무늬를 고칠 땐 `hellground.ts`만.
- 장면마다 도형(Graphics)을 지우고 다시 그리지 않는다 — 많이 움직이는 것은 Sprite 조각을 옮기고(`drawLiquid` · `drawEmbers`), 빈 도형은 `wipe()`로.
- 거리 사람(passer · vendor)은 걷기 · 서기 · 앉기만 먼저 합친다 (`LITE_POSES`). 그들에게 다른 장면을 쓰려면 `dressFull(w)`.
- 재는 법: `app.ticker.update` 안의 시간 (이 기계엔 GPU가 없어 fps는 못 믿는다).

## 전투 (322차~)

- 공식은 `packages/shared/src/rules.ts` (guardOf · guardDR · hitP · rollHit · enhDef), 층마다의 값은 `apps/web/src/hell.ts` (FIELD_ACC · HIT_322 · HP_DEEP), 장신구는 `apps/web/src/acc322.ts`.
- **전투 규칙이나 수치를 바꾼 차수에는 공식집 PDF를 다시 만들어 사용자에게 준다** — `tools/balance/def322/README.md` (변화 기록은 `history.json` 에 한 줄 더).

- 자리를 비운 몸(서버 ZoneRoom.ts)은 접속해 있을 때와 같은 셈이어야 한다: 기기가 `netPos()`로 회피 · 피해 감소 · 자연 회복(`rg`) · 자동 회복(`ah`)을 알리고, 돌아오면 장부를 `awayQueueIn`이 같은 차례로 셈한다. 한쪽만 고치지 않는다.
- 자동 회복 설정은 계정에 있다 (`state.heal`, 324차) — `localStorage`는 옛 기기용. 없으면 '고른 적 없음': 접속 중엔 쓰지 않고 나간 몸만 30%에서 쓴다.

- **왜 쓰러졌나 · 자리를 비운 사이 무슨 일이 있었나 (325차~): 추측하지 말고 내부 기록부터 읽는다.** 저장본의 `bbox`(쓰러진 것 넷 · 무사히 돌아온 것 하나) — 서버가 알던 값(in) · 빠진 값(miss) · 친 이마다 휘두른/맞은 수(by) · 5분 표본(s) · 일(ev) · 마지막 서른 대(hit) · 끝(end) · 돌아온 기기의 셈(dev). 글로 푸는 것은 `bbox325.ts bboxText`.
  `select username, save->'bbox' from players where username = '…'` (읽기만). 관리자 계정은 게임 안 전투 로그 맨 아래에서도 본다. 서버 콘솔에는 `[fell] {…}`.

- 권속 (326차): 접속 중 권속의 걸음은 `famPath` · `famChase` · `famSpot`으로만 — 위험한 땅(`terrainHz`)을 밟지 않는다. 새 움직임을 더할 때 `findPath`를 바로 쓰지 않는다. 왜 쓰러졌나는 `world.famTrail()` · 저장본 `bbox`의 `how: 'fam'` · 전투 로그 '권속이 쓰러진 기록'.
- 회복품이 어디로 갔나: 주인의 자동 회복은 빠른 칸만, 권속은 빠른 칸(마지막 20개는 남긴다 — `FAM_POT_KEEP`, 서버와 같게) → 가방의 싼 것부터 마신다.
- 물건의 성질을 열쇠로 찾을 땐 `rootKey(it)` (강화하면 열쇠가 `forgegloves+6`이 된다 — `MAT_KEY[it.key]`로 찾다가 강화한 장비 29종의 고치는 사람이 바뀌었다).
- 재현할 땐 서버의 남은 몸을 먼저 비운다 (`/tmp/hm-snap`) — 앞 시험의 몸들이 같은 자리에서 몹을 나눠 맞는다.

## 저항 · 공격의 갈래 (330차~) · 16층 (331차~)

- 공격의 갈래와 저항은 `apps/web/src/resist.ts` 하나 (머리글에 규칙 전부). 새 저항 장비는 물건에 `res: { burn: .15 }`만 적으면 살펴보기 · 영혼 창 · 셈이 따라온다 — 방어력은 그 층까지의 최고보다 낮게.
- 전기로 치는 적은 몬스터에 `el: 'elec', elP: 0.6`. 천사는 빛, 불타는 무기는 불. 냉기는 만들지 않는다. 자리를 비운 몸은 서버 `ZoneRoom.ts`가 같은 셈.
- 새 층을 열 때 (16층에서 배운 것): `hell.ts OPEN_FLOORS` · `net.ts SRV_FLOORS`를 같이 올리고, 층 지도 파일을 새로 만들면 서버 `tools/sync-vendor.mts`에도 넣는다. 서버의 층 한계는 `OPEN_FLOORS`를 읽는다 (숫자를 박지 않는다).
- 16층: 지도 `hell16.ts` · 그림 `town16.ts` · 집 안 `house16.ts` · 글 `i331.ts`. 층주는 집 안(지도의 떨어진 방 `town.lair` — `lair16In/Out`), 문짝게는 빈집을 두드려야(`knock16` → 서버 `knock`).
- 내려가고 올라가는 길은 층마다 그 층의 물건으로 (사용자: "각층 컨셉에 맞춰서 다른 층에 연결돼야하고 독창적이어야"). 직원 통로는 숨은 벙커(`drawStaffDoor`)이고 경비병을 치워야 드러난다.
- 온사는 `onsa332.ts onsaFloor()`가 정한 층에 있고 몸은 저마다의 것(q308). 온사의 식당은 23층에 만든다.
- 할 일의 몸(`w.q308`)은 나만의 것이다 — 서버 · 다른 사람 화면과 상관없다. 생을 건너는 표시는 `state.q308.k`.

## 눕기 · 묵는 방 · 16층 빈집 · 배터리 · 안내 (334차~)

- 누워서 쉬기: `world.ts` `pbed` (`bedGo` → 걸어가 앉고 눕는다 · `bedUp` 일어난다 · `BEDS` 누울 수 있는 가구). 쉰 뒤에는 눌러야(또는 맞으면) 일어난다. 남에게는 `NetPos.st = 'lie'`. 호텔의 '빈자리'는 `hotelFull()` — 지금 정말 누가 누워 있는 매트리스만 센다(오기로 된 손님은 세지 않는다).
- 묵는 방 `stay334.ts` (`lodgeZone` 현실 · 천국 숙소 네 등급, `tentZone` 서큐버스 천막). 나가면 거리다. 결계가 걷힌 동안(`world.villageRaid`) 호텔은 닫고 천막은 숨겨 준다.
- 16층 빈집에 누가 있나 `inn334.ts innRoll` (10분마다 집마다 다시 · 50%). 집 안에 적이 있으면 `zone.interior.mobs` — 전투 · 전리품의 층은 `this.hfl`로 본다 (`zone.hell?.floor`를 바로 쓰면 집 안에서 층을 모른다).
- 황혼은 층마다 그 층에서만 파는 새 물건을 **딱 하나** 둔다 (7~13 · 15 · 16층에 있음, 1~6층은 초반 장비라 그대로).
- 휴대전화 배터리 `state.phone.bat` · `batTick` (밖에서 사흘이면 꺼진다). 꺼진 동안 온 문자는 `batMiss`로 세었다가 켜질 때 알린다. 전화를 거는 새 기능은 `phoneOff()`를 먼저 본다.
- 길 안내는 켠 일에 묶인다: 새 안내를 켜는 곳은 `navAs('order' | 'job' | 'quest', …)`로 감싸고, 그 일이 끝나는 곳에서 `navEnd(…)`. `clearGuide(false)`만 부르면 위의 칩이 남는다.
- 비는 표적 · 놓아준 표적은 `blSafe(w)` — 누구의 손에도 맞지 않는다. 창이 닫힌 것은 고른 것이 아니다(`blPlea`가 null → 잠시 뒤 다시 빈다).
- 방을 넘는 말(`net.sendDm`)은 한 번에 열하나까지('bd'), 4초에 여덟 번까지 — 사람마다 따로 보내지 말고 한 번에 보낸다.

## 계단 · 부하 · 대상 · 쪽지 (335차~)

- 내려가는 계단은 `stair335.ts` 하나 (그림 · 규칙 · 들머리). 층 짜임(`plan`)은 `holeFix()`를 거치고 타일은 `holeTiles()`로 막는다 — 나가는 칸 · 다음 층 칸 · 들어서는 칸은 저절로 들머리로 옮겨진다. 왼쪽에 한 칸을 비운다 (i ≥ 2). 새 층을 만들면 `npx tsx tools/stair-check.ts`.
- 계단 쓰기는 `takeStair` (그림 · 위의 글 · 방향키로 밀기). 가는 동안은 되받아치지 않는다. 내려가는 몸은 `sinkInto`.
- 인스턴스의 적(`bl === 'minst'` · `instId`)은 자리에서 멀어져도 표적을 놓지 않는다. 새 '너무 멀면 포기' 규칙을 넣을 때 이들을 뺀다 (놓았다 다시 잡기를 되풀이해 굳어 맞기만 했다).
- 우두머리가 맞으면 그 층의 모두(`rallyTick` · `isInstBoss`), 조장은 둘레 8칸 (`mafinst.ts MI_CHIEF`). 새 인스턴스의 우두머리는 `CiDef.boss`만 적으면 된다. 링의 챔피언은 시합이라 뺀다.
- 곁의 사람 창은 `escMini` — 화면을 덮는 overlay를 새로 만들지 않는다. 가호는 `wardTick`의 한 줄뿐 (막을 때 `float`를 띄우지 않는다). 남은 적의 수는 알리지 않는다 ('조용해졌다'만).
- 잠자리: 화면은 한 번만 어두워진다 — 방으로 옮겨 재우는 일은 `sleepUnder`(다음 `sleepScene`이 덮인 사이에 부른다)에 넣고 `loadFx`를 따로 쓰지 않는다. 자고 나면 누운 채로 두고, 나가는 것은 스스로 걸어서.
- 할 일(퀘스트)을 새로 만들면 `tpquest335.ts`에 사람과 곳을 한 줄 더한다 (관리자 순간이동의 '할 일').

## 할 일(퀘스트) · 조건 충족 (337차~)

- 새 할 일을 더할 때 고치는 곳: `quest308.ts`(QIDS · Q_KEEP 생을 넘나 · Q_ONCE 한 번뿐인가 · Q_EXP · 네 묶음의 글) → `items.ts`(물건 + 그림) · `i330h.ts`(살펴본 글) → `main.ts` `Q_WORLD` · `Q_ITEMS` · `Q_NKEYS` · `qTouch` · `qTick` → `tpquest335.ts`(사람과 곳) → `i337.ts admin.tip`(단계마다 할 것) · `adminReady` · `adminNext` → 봇 `QKit`에 함수 하나.
- '조건 충족'은 저장본의 횟수 · 레벨을 바꾸지 않는다 — `qForce`(이번 접속의 표시)를 보고 조건식이 '채운 것'으로 친다. 새 조건식에는 `|| qForce === '…'`를 붙인다. 여러 생 · 하루 뒤 같은 기다림은 `adminNext`가 그 할 일의 `d`만 고친다.
- 모든 할 일 시험: 봇 `quest-a`(현실) · `quest-b`(두바이 · 천국 · 지옥) — 관리자 단추와 같은 길로 처음부터 끝까지.
- 회상의 방: 새 방은 `room337.ts classZone`처럼(`CiDef` 고리만 빌린다), 있는 방을 빌릴 땐 `interior.mem337`('empty' · 'cut')을 달고 `clerk`를 지운다. 회상 속 몸은 `world.memSet`, 화면 멈춤은 `freezeScene`, 가까이 보는 그림은 `ChopClose`.
- 강제로 말을 거는 장면은 `w.evCalm(초)` + `w.qFreeze(true)` — 누구도 나를 해치지 못하고, 끝나면 반드시 둘 다 푼다(finally).
- 여성전도사: 거리에서는 내가 가만히 서 있을 때만(`evTick`), 16층 위층 길 대기소에는 누구에게나 서 있다(`evHell`) — 나를 기억하지 못한다.
- 물음 창은 물은 세상에서만 산다: `moveAsk`는 세상이 바뀌거나 쓰러지면 저절로 닫힌다 (`confirmBox(글, 단추, gone)`). 옮겨 다니는 새 물음에도 `gone`을 준다 — 앞 세상의 물음이 남아 다음 할 일을 모두 막았다.
- 도시의 종교시설 목록(`faithPlaces(도시)`)은 지도 데이터의 이름을 그대로 보여 준다. 새 도시를 열면 실제 단체 이름이 남아 있지 않은지 `__hm.k337.places('도시')`로 본다 (337차에 방콕 두 곳을 지어낸 이름으로 바꿨다).

## 거리의 말 · 문자의 방향 (338차~)

- 길에서 자는 나에게 하는 말 · 거리의 적이 던지는 말은 도시마다 제 것만: `i338.ts X338[언어][도시]` (불쌍해함 · 혐오 · 놀림 · 아이 · 계절 · 불량배 · 취객 · 강도 · 마피아 · 시비). 새 도시를 열면 그 도시 몫을 통째로 더하고 `npx tsx tools/street338-check.ts` (도시끼리 겹치는 줄 · 언어마다 줄 수). 꺼내 쓰는 곳은 `cityTx` · `cityTaunt` · `sayFresh`.
- 휴대전화 문자는 누구에게서 누구에게로 가는지 이야기 안에서 먼저 말한다 (독백 → '보냈다' 알림 → 답장). 번호를 알 만한 상대에게만 보낸다. 내가 보낸 말풍선에는 '보냄'이 붙는다.
- 거울은 또렷한 얼굴을 그리지 않는다 (사진 같고 무섭다) — 흐린 형체만 (`salon308.ts svanity`).
- 강변의 물결 자리는 `ripShore` (걸어서 닿는 모든 강가) — 배 · 물 위의 집을 더하면 자리가 준다. 일곱이 나오는지는 봇 `quest-bus`.

## 배경 음악 (313차 · 336차)

- 곡표와 자리 규칙은 `bgmtracks.ts` 하나, 지금 자리는 `main.ts musicSpot()`. 천국 어디나 = 천국의 지붕, 현실에서 `zone.interior.inst`가 있는 곳 = 도시의 심장부 (새 현실 인스턴스는 저절로 따라온다), 지옥 = 층마다, 나머지 = 기본 곡.
- 새 곡은 -16.9 LUFS · 128kbps · 표지 그림과 꼬리표 없이, 앞뒤의 빈 소리를 잘라 넣는다 (음량만 옮긴다 — `volume=`). 곡을 바꾸면 파일 이름도 바꾼다. 시험은 봇 `r336` · `r313`.

## 언어 나누기 (325차~)

- 배포판은 쓰는 언어의 글만 받는다 (`tools/langsplit.ts` — 빌드에서만). 글 파일은 예전처럼 `{ ko, th, en }`으로 쓰면 되고, 늘 `이름[lang()]`으로만 읽는 글이 저절로 떼인다. `이름.th` · `이름[l]`처럼 다른 언어도 읽는 글은 스스로 남긴다.
- `dictFor(`를 새로 쓰면 빌드가 멈춘다 — 그곳에서 읽는 열쇠를 `KEEP`에 넣고 `DICT_CALLS`를 고친다.
- 언어를 바꾸면 그 언어로 다시 연다 (`langpick.ts reopenIn`). 고친 뒤엔 `npx tsx tools/langsplit-check.ts` (원본과 모든 글을 견준다).

## 구글로 로그인 (339차~)

- 길: 구글의 공식 단추(`google339.ts`) → 확인표 → `api/google.ts`(서명 · 받는 앱 · 발행자 · 시간 검증) → 장부 함수 `hm_google_*`(`tools/sql/r339_google.sql`, `MAILER_SECRET` 없이는 거절). 클라이언트 아이디는 공개된 값이라 두 파일에 적혀 있고, 클라이언트 **비밀번호(secret)는 쓰지 않는다** — 달라고 하지 않는다.
- 계정은 이메일이 아니라 구글의 고유번호(`players.google_sub`)로 찾는다. 같은 이메일의 옛 아이디에 잇는 것은 그쪽 이메일도 인증되어 있고 구글이 그 주소를 책임질 때(gmail.com · 워크스페이스)만.
- 구글로 가입한 계정은 비밀번호가 없다 (`has_pw = false`) — 비밀번호를 다시 묻는 새 기능을 만들면 이 계정의 길도 함께 만든다. 탈퇴는 `hm_player_wipe` 하나로 (비밀번호 · 구글이 함께 쓴다): 사람에 매인 새 표를 만들면 여기도 본다.
- 가입 · 로그인 뒤의 처리는 `openSignup`의 `settled`(새 계정) · `enter`(있는 계정, 어느 삶을 이을지) 둘뿐이다. `enter`를 부르기 전엔 `net.holdPush(true)`.
- 카카오톡 · 라인 같은 앱 안 브라우저에서는 구글이 막는다 → `inApp()`. 구글을 못 받으면 단추와 안내 글이 함께 빠진다.
- 시험: `tools/google339/` (장부 · 위조 확인표). 여기서는 진짜 구글에 닿지 않는다 — 화면 시험은 가짜 단추로.

## 340차 — 가입 창 · 침대 · 결계 · 길 안내 · 샛길 · 벙커

- 구글 로그인은 이제 **아이콘과 글자만** (`google339.ts googleLink`) — 구글이 그리는 흰 단추(확인표 JWT) 대신 접근 표(access token, `initTokenClient`)를 받는다. 서버(`api/google.ts verifyAccess`)는 구글의 tokeninfo로 **받는 앱(aud · azp)이 우리 것인지** 꼭 본다. 옛 `credential` 길은 그대로 둔다. 가입 · 로그인 창의 글은 모두 가운데.
- 침대에서 일어나기: `still = 'lie'` + `sitGo` 1(일으킨다) · 0(눕힌다) — 그림은 `situp`(8방향이 아니라 'se' · 'sw' 네 장면) · 끝에 걸터앉기는 `ledge`. 그림이 없는 차림은 저절로 예전 `sit`. 남에게는 `NetPos.st = 'up'`. 매트리스 · 이부자리는 `bedOff`가 옆 바닥을 고른다.
- 결계가 걷힌 동안(`villageRaid`) 마을의 문은 `raidShut(k)` 하나로 잠긴다. 층을 잇는 문 · 우물 · 벙커 · 서큐버스 천막만 뺀다 — 새 마을 건물이 층을 잇는 길이면 여기에도 넣는다.
- 길 안내 화살표는 문까지의 **걸음 수 지도**(`guideField`)를 따라간다 (벽 너머를 가리키지 않는다) · 바닥의 금빛 점 아홉. 새 안내도 `markGuide(…, front)`에 문 앞 칸을 주면 저절로 된다.
- 지도의 막다른 곳: `npx tsx tools/zone-fix/paths340.mts --dry` — 큰길에서 직선보다 38칸 넘게 돌아야 닿는 문과, 뚫으면 가장 많이 줄어드는 얇은 벽을 찾는다. 새 도시를 열거나 `zone-stitch`를 다시 돌린 뒤 한 번. 고친 자리는 JSON의 `passages`. 이름 있는 건물은 둘 넘는 문을 살릴 때만 가르고 큰 몰은 가르지 않는다. 지도 JSON을 고치면 서버도 `npm run sync`.
- 직원 벙커: 내려가는 문은 1~12 · 15층, 내려와 서는 숨은 출구(`bunkerout`)는 2~13 · 16층 (14 · 15층은 우물). '맞지 않는 열쇠'(클라비스)는 벙커 위의 문 표시를 눌러 쓴다 (`qKeyDoor` · `hooks.keyDoor`) — 경비병 대화에는 없다.
- 날개 달린 강아지는 구운 그림 `wingpup` (`tools/sprite3d/bakeanimal.py`의 'pup').
- 성장 · 노전 시뮬레이션: `tools/balance/prog340/README.md`.

## 341차 — 노전 줄이기 · 뇌물 · 원석 · 맨손

- 층마다 버는 노전은 `hell.ts CASH_FLOOR` 하나로 (6층부터, 깊을수록 조금씩 많게). 새 층을 열면 `tools/balance/prog340`의 T7 · T8을 그 층에 세워 재고 앞 층보다 조금 많게 매긴다. 수리비 상한도 같은 몫을 따라간다.
- 직원 통로의 뇌물은 `staffToll()` = 층² × 1,000 (영격 20 아래는 1,000). 글에는 금액을 박지 않고 `{n}` → `tollTx()`.
- 칼드렉의 원석은 개수 제한이 없다 (150,000). `ferumDay` · `ferumN`은 쓰지 않는다.
- 명중은 `accOf` 하나 — 공격력이 3보다 낮으면 3 (`FIST_ACC`).

## 342차 — 채굴장 · 휴대전화 앱 · 마늘밥 · 해마다 바뀌는 값

- **해마다 바뀌는 임금 · 세금은 `year342.ts` 하나에** (에콰도르만 `ec315.ts`). 그 나라 시각으로 날짜가 되면 배포 없이 바뀐다. 새 값이 고시되면 표에 한 줄: 홍콩 2027-05-01(2월 말 발표) · 뉴욕시 2027-03-01($17.60 제안, 의회 통과 전) · 방콕(새 임금위원회) · 뉴욕주 상속세 면제 2027. 이미 일하는 사람의 시급은 `jobRaise()`가 같은 몫만큼 올리고 문자로 알린다 (`job.mw`). 확인은 `__hm.k342.law('2027-05-02T00:00Z')`.
- 4층 채굴장: `hell.ts`의 'minepart' 건물(바닥 갈래 10) · 그림 `mine342.ts` + `public/scenes/mine/` (사용자 사진을 자른 것 — `tools/mine342/cut.py`). 그림은 함께 쓰므로 건물을 치울 때 부수지 않는다 (`dropBuilding`). 원석을 사면 `mendAll342()` — 수리공 셋(`mend342`)이 와서 모두 공짜로 고친다. 비파괴 더스팅 값은 `safeDustPrice`.
- 결계가 걷혔는지는 **서버의 상태**를 따른다 (`villageRaid`). 7층 감옥문은 그동안 `gatesOpen`. 기기가 따로 셈하지 않는다.
- 지옥 은행의 셋: 가운데(`clerkW`)는 바로 맡기고 찾는 창, 옆 창구 둘(`mut 'hteller'` · `deskN` 1 · 2)은 수수료와 그 밖의 물음(`hbankTalk`). 카운터 너머의 사람은 `talkSpot`에 앞자리를 적고 `onTap`에서 바로 `talkTo`로 — 안 그러면 눌러도 아무 일이 없다.
- 층주가 쓰러진 자리의 서기(`bossW`) → 뇌물 `층² × 5,000`(한 시간 안에 또 내면 두 배) → 승강기(`elev`).
- 떨구는 것은 `main.ts`의 '342차 떨구는 것' 한 곳: 강화하지 않은 것 85%(35%는 둘 · 셋), 강화한 것은 10% × 0.85^강화. 권속의 체력은 `mercHpOf` · `famBorn`(900~1,500) — 주인의 배수로 되돌리지 않는다.
- 층마다 수리비 +2% · 소비품 +1% (`FLOOR_REPAIR` · `FLOOR_GOODS`). 층마다 버는 노전이 2.6%쯤 느니 그보다 작게 둔다.
- 휴대전화: 모양은 `phoneBody()` (세상을 건널 때마다 다시 정한다), 앱 둘 — '할 일'(`memoView`, 글자만) · '기억나는 사람'(`peopleView`, 손글씨 글꼴 `public/fonts/hand-*` — 새 글자가 네모로 나오면 `tools/handfont/build.py`를 다시). 위치 추적은 `qTrack` — 다른 곳이면 '해당 도시나 구역이 아니다.'
- 전화로 하는 말은 `i342p.ts`(사람마다 say · info · again · no · sms). info는 게임의 규칙이라 **규칙을 바꾸면 여기도 본다**.
- 할 일 22 「천국의 마늘밥」: `i342g.ts` · `garlic*`(main) · 지옥문은 `world.gate*`. 밥(`qgrice`)은 생을 건너간다. 천국 식료품점은 `openGrocer` (모두 공짜 · 한 가지에 셋까지).
- 영혼 창에는 숫자만 — 설명은 도움말 페이지(`helptext.ts`의 `#speed` · `#resist`)로, 줄 이름 옆 물음표(`helpMark`)가 데려간다. 새 설명도 창 안에 펼치지 않는다.
- 바뀐 것을 이미 하던 사람에게 한 번 알리려면 `X342.news`처럼 (`state.w342`).

## 배포

- 웹: `git push origin main` 뒤 Vercel `create_deployment` (프로젝트 heavensmanual). '배포'라고 할 때만.
- 서버가 옮겨 쓰는 파일(hell.ts · zone.ts · fboss.ts · packages/shared/src/rules.ts)을 바꾸면 웹 커밋 → 서버에서 `npm run sync` → 서버 tsc · 시험.
