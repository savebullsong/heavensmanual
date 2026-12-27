exec(open('duels.py').read())
import math
# ── 새 식 (안) ──  맞을 확률 = 명중² ÷ (명중² + 방어²) · 피해 감소 = 방어 ÷ (방어 + K)
K=400
def hit2(A,D,lo=.05,hi=.95): return min(hi,max(lo,A*A/(A*A+D*D)))
def dr2(D,k=K): return D/(D+k)
LV=.5
# 지금 사람들 (갑옷만: 장신구 · 망토의 방어는 0)
S2=dict(P['영격43·+8(대검+12)'],arm=102,name='system2'); P2=dict(P['영격32·+6(활+10)'],arm=84,name='둘째')
def D(p,arm=None): return (p['arm'] if arm is None else arm)+p['R']*LV+p['agi']*.5
def now_in(p,f):
    """지금 규칙: 몹 하나에게 한 번 휘두를 때마다 잃는 체력(기댓값) · 맞을 확률 · 한 대"""
    r=FL[f]; ac=acOf(p['g']+p['R']//4,p['agi']); h=hitp(ac,r['hit']); d=r['dmg']*4/3*(1-soul(p['R']))
    return h*d,h,d
def ttk(p,f):
    hit,gap,cr,th,hp=me(p); A=armorA(f)*1.2; d=hit*hit/(hit+A)*(1+cr); mac=MAC(FEEL.get(f,f)); return FL[f]['hp']*1.6/(d*min(.95,(21-(mac-th))/20))*gap
def chain(p,f,h,d): hp=me(p)[4]; return hp/(h*d/FL[f]['ai'])/ttk(p,f)
