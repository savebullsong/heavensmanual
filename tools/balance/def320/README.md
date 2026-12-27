# 320차 방어력 · 새 장비 네 칸 · 강화 특수효과 계산

규칙을 바꾸기 전에 돌려 보는 셈 (게임 코드는 건드리지 않는다).

    cd tools/balance/def320
    npx tsx floors.ts            # 층마다 실제 들판 몹(체력 · 한 대 · 간격 · 명중) → floors.json
    gcc -O3 -march=native duel.c -o duel -lm
    python3 d2.py                # 칸을 늘리거나 '방어 10당 N%'를 넣으면 쉬지 않고 몇 마리까지
    python3 d3.py                # 특수효과가 강화마다 자랄 때
    python3 props.py; python3 d4.py   # 퍼센트 대 고정 숫자 · 144층까지

결론(제안): 피해 감소 = 장비 방어 ÷ (장비 방어 + 1000) · 새 네 칸은 강화가 방어 대신 특수효과로 · 16층부터 몹 명중 38 + (층 − 16) ÷ 2, 맞을 확률 20~80%.
