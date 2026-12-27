exec(open('../def322/fit322.py').read().rsplit("\nif __name__=='__main__':",1)[0])
exec(open('deep.py').read().split("\nif __name__=='__main__':")[0].split("import subprocess",1)[1].join(["import subprocess",""]))
import json, subprocess
TTK=lambda f: TT.get(f, 22+3*(f-15)/129)
CHs=lambda f: 4.5-2.9*((f-15)/129)**.8 if f>15 else 4.5
def std3(f,de=0,rk=1.0):
    x=max(0,f-15); R=(43+6.1*x)*rk; base=73.2+1.36*x; arm=base*(1+.08*(8+de)); atk=27+x/5.2; P=round(R)-1
    return dict(R=round(R),str=1+P,agi=1,vit=1+P,fai=1,atk=atk,e=12,two=1,bow=0,arm=arm,g=arm)
def guard(f): x=f-15; return 10+120+2.23*x+(43+6.1*x)/2
def acc(f): h=.3+.45*(f-15)/129; return guard(f)*(h/(1-h))**.5
out=[]
for f in (16,20,25,30,40,50,60,72,80,90,100,110,120,130,144):
    p=std3(f); D0=guard(f); A=acc(f); h=.3+.45*(f-15)/129; Arm=armorA(f)*1.2; ttk=TTK(f); hp=me(p)[4]; mhp=dpsRaw(p,Arm)*.9*ttk; hitAfter=hp*1.23/(h*CHs(f)*ttk); raw=hitAfter/(1-dr2(D0))
    rows=[(me(p)[0],me(p)[1],me(p)[2],18,hp,mhp/1.6,raw/(4/3),1.23,20*h-21,21,Arm,0,.05,1-dr2(D0),pk,8000) for pk in (1,)]+[(me(p)[0],me(p)[1]/3,me(p)[2],18,hp*3,mhp/1.6,raw/(4/3),1.23,20*h-21,21,Arm,0,.05,1-dr2(D0),3,8000)]
    d=duel(rows)
    v=[]
    for q in (std3(f,-3),std3(f,3)):
        g=10+q['arm']+q['R']*.5; v.append((round(hit2(A,g)*100),round(dr2(g)*100)))
    out.append(dict(f=f,R=p['R'],guard=round(D0),acc=round(A),hit=round(h*100),dr=round(dr2(D0)*100),after=round(hitAfter/hp*100,1),raw=round(raw),mhp=round(mhp),hp=round(hp),ttk=round(ttk,1),solo=round(d[0][0],1),trio=round(d[1][0],1),m3=v[0],p3=v[1]))
    print(out[-1])
json.dump(out,open('../def322/deep.json','w'))
