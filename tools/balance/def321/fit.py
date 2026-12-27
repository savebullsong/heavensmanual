exec(open('core.py').read())
def newbie(f):
    f0=FEEL.get(f,f); R=round(1+1.6*(f0-1)); arm={1:6,3:12,4:18,5:24,6:32,7:40,8:48,9:56,10:64}.get(f0,64)
    return dict(R=R,str=1+round((R-1)*1.1),agi=1,vit=1+round((R-1)*.9),fai=1,atk=8+f0*.6,e=2+f0//3,two=0,bow=0,g=arm,arm=arm,name='갓 온')
# 층마다 두 가지를 정한다: 몹 명중 A · 한 대의 배수 q (지금 = 1)
import itertools
def res(p,f,A,q,pw=2,K=400):
    d=D(p); e=d; h=min(.95,max(.05,A**pw/(A**pw+e**pw))); r=FL[f]['dmg']*4/3*q*(1-(p['arm']+p['R']*LV)/((p['arm']+p['R']*LV)+K)); return h,r,chain(p,f,h,r)
T={3:.45,5:.43,7:.41,9:.40}
for pw in (1,1.5,2):
    print('지수',pw)
    for f in (3,5,7,9,10,12,13,15):
        # 명중: 9층까지는 '갓 온 사람'이 45~40% · 10층부터는 system2가 8→30%
        if f<=9: n=newbie(f); t=T[f]; A=D(n)*(t/(1-t))**(1/pw)
        else: t={10:.12,12:.18,13:.22,15:.30}[f]; A=D(S2)*(t/(1-t))**(1/pw)
        # 한 대: system2의 '연달아'가 지금의 0.8배가 되게 (위층) · 13층부터 0.7 · 15층 1.1
        goal={13:7,15:3.5,12:11,10:22}.get(f,None) or max(8,now_c(S2,f)*.5) if False else {3:500,5:150,7:70,9:45,10:24,12:12,13:7.5,15:3.5}[f]
        h,r,c=res(S2,f,A,1,pw); q=c/goal
        o=[]
        for p in (S2,P2,newbie(f)): h,r,c=res(p,f,A,q,pw); o.append(f'{h*100:.0f}% 한대 체력의 {r/me(p)[4]*100:.1f}% 연달아 {c:.1f}')
        print(f'  {f}층 명중 {A:.0f} 한대×{q:.2f} | '+' | '.join(o))
