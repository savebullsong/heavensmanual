exec(open('core.py').read())
exec(open('fit.py').read().split("# 층마다 두 가지")[0].split("exec(open('core.py').read())")[1])
def swing(A,D): return hit2(A,D)
# ── 열린 층 1~15: 몹 명중 A 와 한 대 배수 q ──
TN={1:.50,2:.52,3:.55,4:.52,5:.50,6:.47,7:.45,8:.42,9:.40}   # 갓 온 사람이 맞을 확률
TS={10:.17,11:.19,12:.22,13:.25,14:.27,15:.30}                # system2가 맞을 확률
GOAL={10:22,11:18,12:12,13:8,14:6,15:4.5}                     # system2가 물약 없이 연달아
OPEN={}
def res(p,f,A,q,arm=None):
    d=D(p,arm); h=hit2(A,d); dd=(p['arm'] if arm is None else arm)+p['R']*LV; r=FL[f]['dmg']*4/3*q*(1-dr2(dd)); return h,r,chain(p,f,h,r)
for f in range(1,16):
    if f<=9: A=D(newbie(f))*(TN[f]/(1-TN[f]))**.5; q={1:1,2:1,3:1,4:1,5:1,6:.85,7:.72,8:.6,9:.5}[f]
    else: A=D(S2)*(TS[f]/(1-TS[f]))**.5; h,r,c=res(S2,f,A,1); q=c/GOAL[f]
    OPEN[f]=(A,q)
if __name__=='__main__':
    print('층 | 명중 · 한 대 배수 | system2 지금→새 | 둘째 지금→새 | 갓 온 사람 지금→새   (맞을 확률 · 한 대=체력% · 연달아)')
    for f,(A,q) in OPEN.items():
        o=[]
        for p in (S2,P2,newbie(f)):
            e,h0,d0=now_in(p,f); h,r,c=res(p,f,A,q); hp=me(p)[4]; o.append(f'{h0*100:.0f}%/{d0/hp*100:.0f}%/{chain(p,f,h0,d0):.1f} → {h*100:.0f}%/{r/hp*100:.1f}%/{c:.1f}')
        print(f'{f}층 | A{A:.0f} ×{q:.2f} | '+' | '.join(o))
    # 강화 ±3 의 폭 (15층 system2)
    A,q=OPEN[15]
    for de in (-3,0,3): 
        arm=S2['arm']+7*de; h,r,c=res(S2,15,A,q,arm); print('강화',de,f'맞을 {h*100:.0f}% 감소 {dr2(arm+21.5)*100:.0f}% 연달아 {c:.1f}')
