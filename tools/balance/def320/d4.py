exec(open('m2.py').read())
def g17b(f,de=0,new=4): return gbase(f)*(1+SMALL*new)+max(0,genh(f)+de)*13   # 새 칸은 강화가 방어 대신 특수효과로
def std(f): R=rankFor(f); return acOf(g17b(f)+R//4,alloc(R)['agi'])-12
def row(f,de,new,k,acc,lo,hi):
    R=rankFor(f);s=alloc(R);m=mob(f);g=g17b(f,de,new);ac=acOf(g+R//4,s['agi']);h=min(hi,max(lo,(21-(ac-acc))/20));hp=1000+20*s['vit']+8*(R-1)
    gd=g/(g+1000/k) if k else 0; tot=1-(1-soul(R))*(1-gd); return h,gd,tot,g,hp/(m['dmg']*(1-tot)*h/m['ai']),ac
print('층(영격) | 지금 규칙 그대로: 맞을확률 | 새 규칙: 몹명중 · 장비방어 · 방어감소 · 영격까지 합친 감소 · 맞을확률 모자람(-3)/표준/넘침(+3) · 13칸만 · 버티는 초(표준)')
for f in (16,20,30,50,72,100,120,144):
    R=rankFor(f); a=inc(f,13,dict(t='none',k=0,min='5')); acc=std(f)
    x=[row(f,d,4,1,acc,.2,.8) for d in(-3,0,3)]; y=row(f,0,0,1,acc,.2,.8)
    print(f,f'({R})',f'{a[1]*100:.0f}%','|',f'+{acc}',f'{x[1][3]:.0f}',f'{x[1][1]*100:.0f}%',f'{x[1][2]*100:.0f}%','/'.join(f'{q[0]*100:.0f}%' for q in x),f'13칸 {y[0]*100:.0f}%', '버팀 '+'/'.join(f'{q[4]:.0f}초' for q in x), f'13칸 {y[4]:.0f}초')
print('10당 몇 데미지? 1%를 숫자로'); 
for f in (3,5,8,10,13,15,30,50,100,144): print(f, f'{mob(f)["dmg"]:.0f} 한 대 → 10당 {mob(f)["dmg"]*(1-soul(rankFor(f)))*.01:.1f}', end=' | ')
print(); print('방어 → 감소율(10당1%)',{d:f'{d/(d+1000)*100:.1f}%' for d in (10,50,100,129,171,219,300,400,500,1000)})
