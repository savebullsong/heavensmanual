import math, json
src=open('../curve217.py').read().split("out = f'''")[0]
ns={'__name__':'x','__file__':'../curve217.py'}; exec(src,ns)
enh,alloc,armored,G,armorA,rankFor=[ns[k] for k in('enh','alloc','armored','G','armorA','rankFor')]
FL={r['f']:r for r in json.load(open('../def320/floors.json'))['floors']}
def mob(f):
    """실제 들판: 셋 중 둘은 사나운 놈(체력 1.9 · 피해 1.5). 16층부터는 정해 둔 성장(3 · 2.5 · 2%)"""
    r=FL[min(f,15)]; x=G[f] if f>15 else 1
    return dict(hp=r['hp']*1.6*x, dmg=r['dmg']*(1+.5*2/3)*x, ai=r['ai'], hb=min(60,r['hit'] if f<=15 else 29+(f-15)//3), A=armorA(f))
def atkgear(f): return ns['gear'](f)[0], ns['gear'](f)[1]
# 방어구 합 — 13칸 실제 값(1·3·5·8·10·13·15층의 최고 물건 합)의 8할 = 보통 사람, 16층부터 층마다 +1.6 (217차 계획)
B={1:40,3:45,5:51,8:65,10:70,13:92,15:92}
def base13(f):
    ks=sorted(B); f0=min(f,15)
    for a,b in zip(ks,ks[1:]):
        if a<=f0<=b: v=B[a]+(B[b]-B[a])*(f0-a)/(b-a); break
    else: v=B[15]
    return v*.8+max(0,f-15)*1.6
def armEnh(f): return min(10, 3+f/15*1.0 if f<=15 else 4+(f-15)/129*6)   # 방어구 평균 강화: 15층 +4 → 144층 +10
SMALL=.055  # 작은 칸 하나의 몫 (장갑 · 손목 · 장신구 : 13칸 합의 5.5%)
def defense(f,slots,R,e=None):
    e=armEnh(f) if e is None else e
    return base13(f)*(1+SMALL*(slots-13)) + e*slots + R//4, 
def acOf(d,agi): return 10+math.floor(max(0,d)**.75*.75)+min(6,agi//15)
def hitp(ac,hb,floor=.05): return min(.95,max(floor,(21-(ac-hb))/20))
def soul(R): return R/(R+1500)
