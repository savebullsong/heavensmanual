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

## 전투 (322차~)

- 공식은 `packages/shared/src/rules.ts` (guardOf · guardDR · hitP · rollHit · enhDef), 층마다의 값은 `apps/web/src/hell.ts` (FIELD_ACC · HIT_322 · HP_DEEP), 장신구는 `apps/web/src/acc322.ts`.
- **전투 규칙이나 수치를 바꾼 차수에는 공식집 PDF를 다시 만들어 사용자에게 준다** — `tools/balance/def322/README.md` (변화 기록은 `history.json` 에 한 줄 더).

## 배포

- 웹: `git push origin main` 뒤 Vercel `create_deployment` (프로젝트 heavensmanual). '배포'라고 할 때만.
- 서버가 옮겨 쓰는 파일(hell.ts · zone.ts · fboss.ts · packages/shared/src/rules.ts)을 바꾸면 웹 커밋 → 서버에서 `npm run sync` → 서버 tsc · 시험.
