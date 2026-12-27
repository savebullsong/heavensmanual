exec(open('m2.py').read())
import subprocess
def run(rows):
    o=subprocess.run(['./duel'],input='\n'.join(' '.join(map(str,r)) for r in rows),capture_output=True,text=True).stdout.split('\n'); return [tuple(map(float,l.split())) for l in o if l]
MAC=lambda f:6+round(max(1,f)**.8*1.2)
FEEL={1:5,2:4,3:1}
# 실제 캐릭터 둘
P={'앞선 영혼(43 · +8 · 대검+12)':dict(R=43,str=43,agi=1,vit=43,fai=1,atk=27,e=12,two=1,bow=0,g=171,slotE=8),
   '뒤따르는 영혼(32 · +6 · 활+10)':dict(R=32,str=1,agi=40,vit=1,fai=24,atk=20,e=10,two=0,bow=1,g=129,slotE=6)}
def me(p,haste=0,crit=0):
    st=p['agi']*1.3 if p['bow'] else p['str']*1.3
    hit=(6+p['atk']*3+st)*(1.35 if p['two'] else 1)*enh(p['e'])
    es=.25 if p['e']>=12 else .15 if p['e']>=10 else 0
    gap=.62*(1.6 if p['two'] else 1.45 if p['bow'] else 1)
    sp=min(2.5*(1.6 if p['two'] else 1.45 if p['bow'] else 1),1+p['R']//10*.01+es+haste)
    cr=min(.5,(1+p['fai']*.3+p['agi']*.05)/100)+crit
    th=min(60,2+p['R']//3+p['atk']//3); hp=1000+20*p['vit']+8*(p['R']-1)
    return hit,gap/sp,cr,th,hp
def rowf(p,f,slots,k,lo,pack,N=20000,haste=0,crit=0,extra=0):
    hit,gap,cr,th,hp=me(p,haste,crit); r=FL[f]; g=p['g']+(slots-13)*(4.5+p['slotE']); d=g+p['R']//4
    ac=acOf(d,p['agi']); dr=(1-soul(p['R']))/(1+g*k/1000)*(1-extra)
    A=armorA(f)*1.2
    return (hit,gap,cr,th,hp,r['hp'],r['dmg'],r['ai'],r['hit'],MAC(FEEL.get(f,f)),A,ac,lo,dr,pack,N),max(lo,hitp(ac,r['hit']))
