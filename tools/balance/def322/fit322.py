exec(open('../def322/r322.py').read().rsplit("\nif __name__=='__main__':",1)[0])
import json
D=Ev; 
def Def(p): return Dg(p)
def nb(f):
    n=newbie(f); n['arm']=n['g']; return n
TN={1:.50,2:.52,3:.45,4:.52,5:.50,6:.47,7:.45,8:.42,9:.40}
TS={10:.17,11:.19,12:.22,13:.25,14:.27,15:.30}
TT={10:10,11:12,12:14,13:17,14:19,15:22}; GO={10:22,11:16,12:12,13:8.5,14:6.5,15:4.5}
Qn={1:1,2:1,3:1,4:1,5:1,6:.85,7:.75,8:.68,9:.64}
odds=lambda t:(t/(1-t))**.5
AC=lambda R,atk:R*.9+atk*4
# 악마의 회피 — 그 층에 갓 온 사람이 열에 아홉은 맞히게
def mobEv(f): 
    if f>=15: return 40+2.2*(f-15)
    f0=FEEL.get(f,f); return 11+29*((f0-1)/14)**1.15
OUT={}
def myhit(p,f,boss=0): a=AC(p['R'],p['atk']); e=mobEv(f)*(1.25 if boss else 1); return min(.95,max(.05,a*a/(a*a+e*e)))
def ttk3(p,f):
    hit,gap,cr,th,hp=me(p); A=armorA(f)*1.2; d=hit*hit/(hit+A)*(1+cr); return FL[f]['hp']*1.6/(d*myhit(p,f))*gap
for f in range(1,16):
    if f<=9: A=D(nb(f))*odds(TN[f]); q=Qn[f]; hm=1
    else:
        A=D(S2)*odds(TS[f]); hm=TT[f]/ttk3(S2,f); h=hit2(A,D(S2)); q=me(S2)[4]*FL[f]['ai']/(h*GO[f]*TT[f])/(FL[f]['dmg']*4/3*(1-dr2(Def(S2))))
    OUT[f]=[A,q,hm]
def eff(p,A): return hit2(A,D(p)),dr2(Def(p))
def oldeff(p,b): e=oldh(p,b); return e,soul(p['R'])
if __name__=='__main__':
    for f in range(1,16):
        A,q,hm=OUT[f]; r=FL[f]; o=[]
        for p in (nb(f),P2,S2):
            h,d=eff(p,A); h0,d0=oldeff(p,r['hit']); hp=me(p)[4]; t=ttk3(p,f)*hm; dm=r['dmg']*4/3*q*(1-d); dm0=r['dmg']*4/3*(1-d0)
            o.append(f"{h0*100:.0f}→{h*100:.0f}% 한대{dm0/hp*100:.1f}→{dm/hp*100:.1f}% 연달아{hp/(h0*dm0/r['ai'])/ttk(p,f):.1f}→{hp/(h*dm/r['ai'])/t:.1f} 내명중{myhit(p,f)*100:.0f}")
        print(f'{f}층 A{A:.0f} q{q:.2f} hp×{hm:.2f} 회피{mobEv(f):.0f} | '+' | '.join(o))
    print('층주'); 
    for f in range(1,16):
        r=FL[f]; o=[]
        for mul in (1.35,):
            for p in (nb(f),P2,S2):
                A=OUT[f][0]*mul; h,d=eff(p,A); h0,d0=oldeff(p,r['bhit']); o.append(f'{h0*100:.0f}→{h*100:.0f}% ×{h*(1-d)/(h0*(1-d0)):.2f}')
        print(f,r['bhit'],f'A{OUT[f][0]*1.35:.0f}',' | '.join(o))
