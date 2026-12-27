exec(open('m2.py').read())
import math
now=dict(t='none',k=0,min='5')
def acc_std(f,slots=17):  # 16층부터 만들 몹의 명중: 그 층 표준 장비(17칸)가 45% 맞게
    R=rankFor(f); return acOf(gdef(f,slots)+R//4, alloc(R)['agi'])-12
def T(f,sl,rule,de=0,acc=None): return 100/inc(f,sl,rule,de,acc)[0]
fl=lambda f,x: math.log(x)/math.log({1:1.059}.get(1))
print('A. 방어 10당 얼마? — 피해 감소만 넣었을 때 (장비 방어만 셈, 13칸/17칸), 15층 · 50층 · 100층 · 144층 받는 피해 줄어든 비율')
for name,r in [('1칸 고정 -1',dict(t='flat',k=1,min='5')),('고정 -3',dict(t='flat',k=3,min='5')),('직선 1%',dict(t='lin',k=1,min='5')),('직선 2%',dict(t='lin',k=2,min='5')),('버팀 1%',dict(t='curve',k=1,min='5')),('버팀 1.5%',dict(t='curve',k=1.5,min='5')),('버팀 2%',dict(t='curve',k=2,min='5'))]:
    row=[]
    for f in (3,8,15,50,100,144):
        a=[]
        for sl in (13,17): a.append((1-inc(f,sl,r)[0]/inc(f,sl,now)[0])*100)
        row.append(f'{f}층 {a[0]:.0f}/{a[1]:.0f}%')
    print(f'{name:10}',' · '.join(row))
print('\nB. 몹 명중을 층에 맞췄을 때 필요한 값, 그리고 강화 차이 ±3 이 만드는 폭 (17칸)')
for f in (16,20,30,50,72,100,144):
    ac=acc_std(f); R=rankFor(f)
    print(f,'명중 +%d'%ac, [f"{de:+d}: {inc(f,17,now,de,ac)[1]*100:.0f}%" for de in(-6,-3,0,3,6)])
print('\nC. 장비 4칸이 더 생기면: 버티는 시간 몇 배 → 몇 층 어치 (명중을 13칸 표준 45%에 맞춘 층)')
for f in (15,30,50,100,144):
    ac=acc_std(f,13); 
    o=[]
    for name,r in [('지금',now),('버팀1%',dict(t='curve',k=1,min='5')),('버팀2%',dict(t='curve',k=2,min='5'))]:
        x=T(f,17,r,0,ac)/T(f,13,r,0,ac); o.append(f'{name} {inc(f,13,r,0,ac)[1]*100:.0f}→{inc(f,17,r,0,ac)[1]*100:.0f}% ×{x:.1f} ({fl(f,x):.0f}층)')
    print(f,o)
