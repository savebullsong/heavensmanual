# 340차 성장 · 노전 시뮬레이션 — 1레벨 맨손에서 고강화 장비까지

질문: "장비가 있으면 돈이 너무 잘 벌린다." 고치기 전에, 1레벨 맨손부터 고강화까지 얼마나 걸리고 그동안 얼마를 버나 — (1) 혼자 (2) 처음부터 권속과.

1. `cd apps/web && npx tsx ../../tools/balance/prog340/data.ts > /tmp/prog340.json` — 물건 값 · 드랍 무게 · 필요 경험치 · 강화 확률 (게임 표 그대로)
2. `npx tsx ../../tools/balance/prog340/scen.ts > ../../tools/balance/prog340/scen.json` — 급(T0~T7)마다의 몸을 게임 공식으로
3. 서버: `IN=…/scen.json OUT=…/hunt_table.jsonl npx mocha -r tsx bot/prog340.test.ts --exit` — 진짜 ZoneRoom · HellSim을 가짜 시계로 돌린 '한 시간에 몇 마리 · 노전 · 경험치 · 맞은 양' (100번 돌린 것이 `hunt_table.jsonl`)
4. `python3 sim.py 120 2400` — 한 시간씩, 사람 120명. 기록: `result.txt`

가정: 24시간 켜 둠 · 자동 사냥 · 벌이가 가장 좋은 층 · 쓰러져 잃는 몫 / 필드 보스 / 인스턴스 / 사람끼리의 거래는 넣지 않음 · 권속 계약은 깃털이라 노전 0 · 첫 무기 전에는 명중을 13으로 본다(지금 규칙으로는 맨손 명중 5%라 시작이 안 된다).
맞춰 본 것: system2의 실제 장부 12/29 — 23.1시간 423만 닢. 같은 급의 셈은 하루 450만 닢 안팎.
