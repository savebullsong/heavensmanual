exec(open('deep.py').read().rsplit("\nif __name__=='__main__':",1)[0])
TT={10:10,11:12,12:14,13:17,14:19,15:22}; GO={10:22,11:16,12:12,13:8.5,14:6.5,15:4.5}
OUT={}
for f in range(1,16):
    A,q=OPEN[f]; hm=1
    if f>=10:
        t0=ttk(S2,f); hm=TT[f]/t0; h=hit2(A,D(S2)); dd=S2['arm']+S2['R']*LV; q=me(S2)[4]*FL[f]['ai']/(h*GO[f]*TT[f])/(FL[f]['dmg']*4/3*(1-dr2(dd)))
    OUT[f]=(A,q,hm)
def run(p,f,new,pk,N=20000):
    hit,gap,cr,th,hp=me(p); r=FL[f]; mac=MAC(FEEL.get(f,f)); Arm=armorA(f)*1.2
    if new: A,q,hm=OUT[f]; h=hit2(A,D(p)); dr=1-dr2(p['arm']+p['R']*LV); return (hit,gap,cr,th,hp,r['hp']*hm,r['dmg']*q,r['ai'],20*h-21,mac,Arm,0,.05,dr,pk,N),h,r['dmg']*4/3*q*dr/hp
    ac=acOf(p['g']+p['R']//4,p['agi']); h=hitp(ac,r['hit']); dr=1-soul(p['R']); return (hit,gap,cr,th,hp,r['hp'],r['dmg'],r['ai'],20*h-21,mac,Arm,0,.05,dr,pk,N),h,r['dmg']*4/3*dr/hp
if __name__=='__main__':
    print('층 새: 명중 · 한대배수 · 체력배수'); print({f:(round(a),round(q,2),round(h,2)) for f,(a,q,h) in OUT.items()})
    for nm,g in (('system2',lambda f:S2),('둘째',lambda f:P2),('갓 온',newbie)):
        rows=[];lab=[]
        for f in (3,5,7,9,10,12,13,14,15):
            for new in (0,1):
                for pk in (1,3): r,h,d=run(g(f),f,new,pk,6000); rows.append(r); lab.append((f,new,pk,h,d))
        o=duel(rows); print('==',nm)
        for i in range(0,len(o),4): f=lab[i][0]; print(f"  {f}층 지금 맞을{lab[i][3]*100:.0f}% 한대{lab[i][4]*100:.1f}% 연달아{o[i][0]:.1f} 셋씩{o[i+1][0]:.1f} → 새 맞을{lab[i+2][3]*100:.0f}% 한대{lab[i+2][4]*100:.1f}% 연달아{o[i+2][0]:.1f} 셋씩{o[i+3][0]:.1f}")
    # 셋이 함께 (한 마리씩)
    for f in (15,72,144):
        pl=plan(f);p=pl['p'];hit,gap,cr,th,hp=me(p); print('셋이 함께',f,[round(x[0],1) for x in duel([(hit,gap/3,cr,18,hp*3,pl['mhp']/1.6,pl['raw']/(4/3),1.23,20*H(f)-21,21,pl['Arm'],0,.05,1-pl['dr'],3,8000)])],'(셋씩 덤빌 때)')
    # 물약: 1분에 잃는 체력, 15층 소금떡(1800 · 150노전)
    for f in (9,13,15):
        for new in (0,1):
            r,h,d=run(S2,f,new,1); lose=h*d*me(S2)[4]/FL[f]['ai']*60; print(f'{f}층',('지금','새')[new],f'싸우는 1분에 잃는 체력 {lose:.0f} · 물약값 {lose/1800*150:.0f}노전')
