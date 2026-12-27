exec(open('final.py').read().split("if __name__=='__main__':")[0])
import subprocess
TTK=lambda f: {10:12,11:14,12:16,13:19,14:20}.get(f,22 if f==15 else 22+3*(f-15)/129)     # 한 마리 잡는 시간(초)
H=lambda f:.30+.45*(f-15)/129
CH=lambda f:4.5-2.9*((f-15)/129)**.8
def std(f,de=0,dr=0,pieces=8):
    R=round(43+6.1*(f-15))+dr; P=R-1; e=min(12,12); base=60+1.36*(f-15)
    arm=base*(1+.08*(8+de)); atk=15+(f-15)/5.2+12
    return dict(R=R,str=1+P,agi=1,vit=1+P,fai=1,atk=atk,e=12,two=1,bow=0,arm=arm,g=arm,name=f'표준{f}')
def dpsRaw(p,A):
    hit,gap,cr,th,hp=me(p); return hit*hit/(hit+A)*(1+cr)/gap
def plan(f):
    p=std(f); d=D(p); A=(d)*(H(f)/(1-H(f)))**.5; Arm=armorA(f)*1.2
    ttk=TTK(f); mhp=dpsRaw(p,Arm)*.9*ttk; hp=me(p)[4]; hitAfter=hp*1.23/(H(f)*CH(f)*ttk); dd=p['arm']+p['R']*LV; raw=hitAfter/(1-dr2(dd)); return dict(A=A,Arm=Arm,mhp=mhp,raw=raw,after=hitAfter/hp,D=dd,hp=hp,dr=dr2(dd),p=p,ttk=ttk)
def view(p,f,pl):
    h=hit2(pl['A'],D(p)); dd=p['arm']+p['R']*LV; hp=me(p)[4]; after=pl['raw']*(1-dr2(dd)); ttk=pl['mhp']/(dpsRaw(p,pl['Arm'])*.9); return h,dr2(dd),after/hp,ttk,hp/(h*after/1.23)/ttk
def duel(rows):
    o=subprocess.run(['./duel'],input='\n'.join(' '.join(map(str,r)) for r in rows),capture_output=True,text=True).stdout.split('\n'); return [tuple(map(float,l.split())) for l in o if l]
if __name__=='__main__':
    print('층 영격 | 방어력(갑옷+영격½) 몹명중 | 맞을확률 감소 한대(체력%) 잡는초 연달아 | 강화-3 | 강화+3 | 영격-20% | 몹 체력(지금 계획) 한 대(지금 계획)')
    for f in (15,20,30,50,72,100,120,144):
        pl=plan(f); p=pl['p']; v=view(p,f,pl); o=[view(std(f,-3),f,pl),view(std(f,3),f,pl),view(std(f,0,-round(p['R']*.2)),f,pl)]; m=mob(f)
        print(f"{f} {p['R']} | {pl['D']:.0f}({p['arm']:.0f}+{p['R']/2:.0f}) 명중{pl['A']:.0f} | {v[0]*100:.0f}% {v[1]*100:.0f}% {v[2]*100:.1f}% {v[3]:.0f}초 {v[4]:.1f}마리 | "+' | '.join(f'{x[0]*100:.0f}% {x[1]*100:.0f}% {x[4]:.1f}' for x in o)+f" | {pl['mhp']:.0f}({m['hp']:.0f}) {pl['raw']:.0f}({m['dmg']:.0f})")
    # 진짜로 굴려 보기 (사나운 놈 섞음 · 흔들림 · 치명타) 한 마리씩 / 셋이 한꺼번에
    rows=[];lab=[]
    for f in (15,30,50,72,100,144):
        pl=plan(f); p=pl['p']; hit,gap,cr,th,hp=me(p); h=H(f)
        for pk in (1,2,3): rows.append((hit,gap,cr,18,hp,pl['mhp']/1.6,pl['raw']/(4/3),1.23,20*h-21,21,pl['Arm'],0,.05,1-pl['dr'],pk,20000)); lab.append((f,pk))
    for (f,pk),r in zip(lab,duel(rows)): print(f'굴림 {f}층 {pk}마리씩: 연달아 {r[0]:.1f}마리 · 첫 판 이김 {r[1]*100:.0f}%')
    print('사람끼리 (같은 단계): 명중 = 영격×0.9 + 공격력×4')
    for a,b in ((S2,P2),(P2,S2)): A=a['R']*.9+a['atk']*4; print(a['name'],'→',b['name'],f"{hit2(A,D(b))*100:.0f}%")
    for f in (30,72,144): p=std(f); print(f, f"{hit2(p['R']*.9+p['atk']*4,D(p))*100:.0f}%")
