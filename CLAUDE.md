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

## 배포

- 웹: `git push origin main` 뒤 Vercel `create_deployment` (프로젝트 heavensmanual). '배포'라고 할 때만.
- 서버가 옮겨 쓰는 파일(hell.ts · zone.ts · fboss.ts · packages/shared/src/rules.ts)을 바꾸면 웹 커밋 → 서버에서 `npm run sync` → 서버 tsc · 시험.
