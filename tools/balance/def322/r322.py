exec(open('deep.py').read().rsplit("\nif __name__=='__main__':",1)[0])
# ── 322차 확정 규칙: 방어력 = 10(맨몸) + 방어구(망토 포함) + 영격/2 · 갑옷 강화 한 단계 = max(1, 바탕 8%)
BASE=10
def enhd(b,n): return b+max(n,round(b*.08*n))
S2['arm']=sum(enhd(b,8) for b in (24,12,4,5,4,5,3))+0; S2['armG']=S2['arm']+enhd(4,8)   # 몸 머리 상의 하의 정강이 발 망토 · 장갑은 아직 없음
P2['arm']=sum(enhd(b,n) for b,n in ((19,6),(11,6),(2,6),(2,5),(4,5),(3,6),(3,6),(4,6)))
def Dg(p): return BASE+p['arm']+p['R']*.5
def Ev(p): return Dg(p)+p['agi']*.5
def oldh(p,b): return min(.95,max(.05,(21-(acOf(p['g']+p['R']//4,p['agi'])-b))/20))
def A_b(b,k): return 10+k*((b+1)/.75)**(4/3)
if __name__=='__main__':
    print('방어력 system2',Dg(S2),'회피',Ev(S2),'감소',dr2(Dg(S2)),'| 둘째',Dg(P2),Ev(P2),dr2(Dg(P2)))
    for b,f in ((12,1),(16,4),(20,7),(24,10),(28,13),(30,15),(17,3),(19,5),(21,7),(25,10),(26,12),(33,13),(34,14),(35,15),(32,12),(9,1),(16,5),(19,8),(22,10),(24,13),(26,15)):
        o=[]
        for p in (S2,P2,newbie(f)):
            p.setdefault('arm',p['g']); e0=oldh(p,b)*(1-soul(p['R'])); 
            for k in (.45,.6): h=hit2(A_b(b,k),Ev(p)); o.append(f'{oldh(p,b)*100:.0f}→{h*100:.0f}% ×{h*(1-dr2(Dg(p)))/e0:.2f}')
        print(b,f'{f}층', ' | '.join(o))
