exec(open('duels.py').read())
def table(cases,floors,pk=1,N=40000):
    for n,p in P.items():
        print('==',n)
        rows=[];h=[]
        for nm,sl,k,extra in cases:
            for f in floors:
                q=dict(p); 
                r,hh=rowf(q,f,sl,k,.05,pk,N)
                if extra is not None:
                    g=p['g']+extra; ac=acOf(g+p['R']//4,p['agi']); r=list(r); r[11]=ac; r[13]=(1-soul(p['R']))/(1+g*k/1000); hh=hitp(ac,FL[f]['hit'])
                rows.append(r);h.append(hh)
        o=run(rows)
        for i,c in enumerate(cases): print(f'{c[0]:26}',' · '.join(f'{f}층 {h[i*len(floors)+j]*100:.0f}% {o[i*len(floors)+j][0]:.1f}마리' for j,f in enumerate(floors)))
print('한 마리씩 쉬지 않고 연달아'); 
table([('지금(13칸)',13,0,None),('장갑·손목만 나눔(+12)',13,0,12),('새 4칸, 강화도 방어(+48쯤)',17,0,None),('새 4칸, 방어는 바탕만(+18)',13,0,18),
 ('10당 1% (13칸)',13,1,None),('10당 1.5% (13칸)',13,1.5,None),('10당 2% (13칸)',13,2,None),('10당 1% + 새4칸 바탕만',13,1,18),('10당 1% + 새4칸 강화도',17,1,None),('10당 2% + 새4칸 바탕만',13,2,18)],(8,10,12,13,14,15))
