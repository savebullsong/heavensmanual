exec(open('duels.py').read())
p=P['앞선 영혼(43 · +8 · 대검+12)']
steps=lambda e:4 if e>=12 else 3 if e>=10 else 2 if e>=7 else 1
G={'안 자람':lambda e:1,'한 단계 +5%':lambda e:1+.05*e,'한 단계 +10%':lambda e:1+.10*e,'한 단계 +25%':lambda e:1+.25*e,'지금 공속식(+7×2·+10×3·+12×4)':steps}
print('① 지금 있는 물건: 강화하면 값이 어떻게 되나')
IT=[('멈춘 손목시계 공속',2,60),('쁘라찌앗 공속',4,60),('반달 펜던트 치명',1,None),('응로복 열기 저항',30,70),('응로복+이슬반지 갈증 늦춤',35,80),('검은 마스크 열병·중독 저항',25,80),('수의 불길·가시 피해',50,None),('늑대가죽 늦게 들킴',35,None),('깃 망토 걸음',7,None),('담요 회복',35,None),('훔치기(인장+마스크)',3,None)]
for n,b,cap in IT:
    print(f'{n:22} 바탕 {b}%', ' | '.join(f'{g}: '+' '.join(f'+{e}={b*G[g](e):.1f}' for e in (3,5,8,12)) for g in ('한 단계 +5%','한 단계 +10%','한 단계 +25%')),'상한',cap)
print('\n② 앞으로 특수효과 칸이 늘면 — 여섯 칸에 하나씩 (공속 4% · 치명 2% · 피해감소 3%), 13층/15층 연달아')
rows=[];lab=[]
def add(nm,h,c,d):
    for f in (13,15):
        r,_=rowf(p,f,13,1,.05,1,40000,haste=min(.6,h),crit=c,extra=d); rows.append(r)
    lab.append((nm,h,c,d))
add('없음',0,0,0)
for g in G:
    for e in (8,12):
        m=G[g](e)
        add(f'공속만  {g} +{e}',.24*m,0,0); add(f'치명만  {g} +{e}',0,.12*m,0); add(f'피해감소만 {g} +{e}',0,0,min(.9,.18*m)); add(f'셋 다 두 칸씩 {g} +{e}',.08*m,.04*m,min(.9,.06*m))
o=run(rows); b13,b15=o[0][0],o[1][0]
hit0,gap0,cr0,_,_=me(p); d0=(1+cr0)/gap0
for i,(nm,h,c,d) in enumerate(lab):
    _,gp,cr,_,_=me(p,min(.6,h),c); print(f'{nm:44} 공속+{min(60,h*100):.0f}% 치명+{c*100:.0f}% 감소{d*100:.0f}% | 초당피해 ×{(1+cr)/gp/d0:.2f} · 13층 {o[2*i][0]:.1f}마리(×{o[2*i][0]/b13:.1f}) · 15층 {o[2*i+1][0]:.1f}(×{o[2*i+1][0]/b15:.1f})')
print('\n③ 공속 2% 물건 하나, 지금 문턱식과 고른 식')
print('강화  지금   고른식(한 단계 +25%)'); 
for e in range(0,13): print(f'+{e:<3} {2*steps(e):.0f}%   {2*(1+.25*e):.1f}%')
