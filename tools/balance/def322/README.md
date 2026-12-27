# 322차 전투 공식 — 게임에 들어간 것

공식은 `packages/shared/src/rules.ts` (guardOf · guardDR · hitP · accOf · accFrom · rollHit · enhDef), 층마다의 값은 `apps/web/src/hell.ts` (FIELD_ACC · HIT_322 · HP_DEEP · fieldAcc · monsterEvade), 장신구는 `apps/web/src/acc322.ts`.

    cd tools/balance/def320 && npx tsx floors.ts                 # 층마다 실제 몹 (먼저 한 번 — 321차까지의 체력 · 한 대)
    cd ../def321 && gcc -O3 -march=native duel.c -o duel -lm
    python3 ../def322/fit322.py       # 1~15층: 예전 → 새 규칙 (갓 온 사람 · 둘째 · system2), 층주
    python3 ../def322/deep322.py      # 16~144층 설계값 → deep.json
    cd ../../../apps/web && npx tsx ../../tools/balance/def322/table.ts > /tmp/table322.json   # 게임 함수로 만든 표
    python3 ../../tools/balance/def322/pdf.py    # 공식집 PDF

- 방어력 = 맨몸 10 + 방어구(망토까지) + 영격 ÷ 2 · 맞을 확률 = 명중² ÷ (명중² + 회피²) · 피해 감소 = 방어력 ÷ (방어력 + 400)
- **전투 규칙을 바꾸면 공식집(PDF)도 다시 만들어 사용자에게 준다** (pdf.py 의 변화 기록에 한 줄 더)
- 16층을 열 때: fieldHpMul · fieldDmgMul 에 deep.json 의 체력(mhp ÷ 1.6이 보통 악마) · 한 대(raw ÷ 1.33)를 옮긴다
