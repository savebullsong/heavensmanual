exec(open('sim.py').read())
# 실제 캐릭터 둘에 맞춘 표준: 15층 — 장비 바탕 75 · 평균 +6.5 / 144층 바탕 281 · 평균 +10
def gbase(f): 
    ks=sorted(B); f0=min(f,15)
    for a,b in zip(ks,ks[1:]):
        if a<=f0<=b: v=B[a]+(B[b]-B[a])*(f0-a)/(b-a); break
    return v*.82+max(0,f-15)*1.6
def genh(f): return f/15*6.5 if f<=15 else 6.5+(f-15)/129*3.5
def gdef(f,slots,de=0): return gbase(f)*(1+SMALL*(slots-13))+max(0,genh(f)+de)*slots
def flo(f): return min(.20,.05+.01*f)
def inc(f,slots,rule,de=0,acc=None):
    """몹 하나에게 1초에 잃는 체력 비율(%)"""
    R=rankFor(f); s=alloc(R); m=mob(f); g=gdef(f,slots,de); lv=R//4
    hp=1000+20*s['vit']+8*(R-1)
    ac=acOf(g+lv,s['agi']); hb=m['hb'] if acc is None else acc
    h=hitp(ac,hb,.05 if rule['min']=='5' else flo(f))
    dr=1-(1-soul(R))*(1/(1+g*rule['k']/1000) if rule['t']=='curve' else 1-min(.6,g*rule['k']/1000) if rule['t']=='lin' else 1)
    d=m['dmg']*(1-dr)-(g/10*rule['k'] if rule['t']=='flat' else 0)
    return max(1,d)*h/m['ai']/hp*100, h, dr, g, g+lv, ac, hb
