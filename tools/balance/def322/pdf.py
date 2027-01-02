# 전투 공식집 PDF — 표는 게임 함수로 만든 table.json · deep.json 에서 (README 참고)
import json, sys, subprocess, html, os
T=json.load(open(sys.argv[1] if len(sys.argv)>1 else '/tmp/table322.json')); DP=json.load(open(sys.argv[2] if len(sys.argv)>2 else os.path.join(os.path.dirname(os.path.abspath(__file__)),'deep.json')))
OUT=sys.argv[3] if len(sys.argv)>3 else '/tmp/전투 공식집.pdf'
pc=lambda v:f'{v*100:.0f}%'
def table(head,rows,cls='',al=None):
    h=''.join(f'<th>{x}</th>' for x in head); b=''.join('<tr>'+''.join(f'<td>{x}</td>' for x in r)+'</tr>' for r in rows)
    return f'<table class="{cls}"><thead><tr>{h}</tr></thead><tbody>{b}</tbody></table>'
C=['#257de0','#f47230']
def lines(series,xs,xl,yl,W=640,H=210,xt=None,ends=None,yt=(0,25,50,75,100)):
    L,R,Tp,B=42,112,10,30; w=W-L-R; h=H-Tp-B; x0,x1=xs[0],xs[-1]; X=lambda v:L+(v-x0)/(x1-x0)*w; Y=lambda v:Tp+(1-v/100)*h
    s=f'<svg viewBox="0 0 {W} {H}" class="ch">'
    for t in yt: s+=f'<line x1="{L}" x2="{L+w}" y1="{Y(t):.1f}" y2="{Y(t):.1f}" stroke="#e4e2dc" stroke-width="1"/><text x="{L-6}" y="{Y(t)+3.5:.1f}" text-anchor="end">{t}%</text>'
    for t in xt: s+=f'<text x="{X(t):.1f}" y="{H-B+15}" text-anchor="middle">{t}</text>'
    s+=f'<text x="{L+w/2}" y="{H-2}" text-anchor="middle">{xl}</text>'
    for k,(nm,ys) in enumerate(series):
        s+='<path d="'+' '.join(('M' if i==0 else 'L')+f'{X(a):.1f} {Y(b):.1f}' for i,(a,b) in enumerate(zip(xs,ys)))+f'" fill="none" stroke="{C[k]}" stroke-width="2" stroke-linejoin="round" {"stroke-dasharray=\'6 3\'" if k==1 else ""}/>'
        s+=f'<circle cx="{X(xs[-1]):.1f}" cy="{Y(ys[-1]):.1f}" r="3.5" fill="{C[k]}"/><text x="{X(xs[-1])+9:.1f}" y="{Y(ys[-1])+4+(ends[k] if ends else 0):.1f}" class="lb">{nm} {ys[-1]:.0f}%</text>'
    return s+'</svg>'
F=T['floors']; b=T['best']; f13=F[12]
cur=T['curve'][1:]; ch1=lines([('피해 감소',[c['dr']*100 for c in cur]),('피격확률',[c['h300']*100 for c in cur])],[c['g'] for c in cur],'방어력 (상대 명중 300일 때)','',xt=(100,200,300,400,500,600,700,800))
dx=[15]+[d['f'] for d in DP if d['f']>16]; ch2=lines([('피해 감소',[b['dr']*100]+[d['dr'] for d in DP if d['f']>16]),('피격확률',[F[14]['b']['hit']*100]+[d['hit'] for d in DP if d['f']>16])],dx,'층','',xt=(15,30,50,72,100,120,144),ends=(5,-2))
import re
def short(x): return ' · '.join((m[0]+('마다' if m[0].endswith('초') else '')) for m in (re.search(r'[+−]?[\d.]+(?:%|초(?=마다))',y) for y in x.split(' · ')) if m)
WHO={'ring':'반지','neck':'목걸이','ear':'귀걸이','wrist':'손목'}
fn=[a for a in T['acc'] if not a['deco']]; de=[a for a in T['acc'] if a['deco']]
fn.sort(key=lambda a:(0 if a['hell'] else 1,a['floor'] or 99))
SRC={'thronetear':'기사 악마 아르곤','starlessring':'별을 돌려받은 자','h9watch':'9층 유황새','amulet':'거리의 적','signetring':'거리의 적','prajioud':'무에타이 스승'}
def era(d,b=8,R=7):
    p=lambda ac: min(.95,max(.05,(21-(ac-b))/20)); import math
    g=10+d+R/2; A=38
    return [('처음','회피는 민첩만',1.0,0),('17차','방어력 ÷ 2',p(10+d//2),0),('50차','방어력 ÷ 4',p(10+d//4),0),('55차','방어력 ÷ 3',p(10+d//3),0),('101차','방어력의 0.75제곱',p(10+math.floor(d**.75*.75)),0),('217차','영격 4마다 방어 1',p(10+math.floor((d+R//4)**.75*.75)),R/(R+1500)),('322차','지금',A*A/(A*A+(g+.5)**2),g/(g+400))]
ERA=[era(d) for d in (24,60,120)]
HIST=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'history.json')))
css='''@page{size:A4;margin:17mm 17mm 16mm;@bottom-center{content:counter(page) " / " counter(pages);font:9pt "Noto Sans CJK KR";color:#777}}
*{box-sizing:border-box}body{font:11pt/1.62 "Noto Sans CJK KR",sans-serif;color:#1c1b19;margin:0;word-break:keep-all}
.hd{border-bottom:2.5px solid #7c1f1a;padding-bottom:10px;margin-bottom:16px}.hd h1{font:700 25pt/1.2 "Noto Serif CJK KR";margin:0 0 5px}.hd p{margin:0;color:#5c5852;font-size:10.5pt}
h2{font:700 15.5pt/1.3 "Noto Serif CJK KR";margin:24px 0 8px;color:#7c1f1a;break-after:avoid}h3{font-size:11.5pt;margin:14px 0 5px;break-after:avoid}
p{margin:6px 0}.f{background:#f6f3ec;border-left:3px solid #7c1f1a;padding:8px 13px;margin:8px 0;break-inside:avoid;font-size:11.5pt}.f b{display:inline-block;min-width:5.6em}.f div+div{margin-top:3px}
table{border-collapse:collapse;width:100%;margin:8px 0 4px;font-size:9.6pt;line-height:1.45}th{text-align:right;font-weight:700;border-bottom:1.5px solid #1c1b19;padding:4px 7px;vertical-align:bottom;color:#3b3833}td{text-align:right;padding:3px 7px;border-bottom:1px solid #e4e0d6;font-variant-numeric:tabular-nums}
th:first-child,td:first-child{text-align:left}thead{display:table-header-group}tr{break-inside:avoid}.l th,.l td{text-align:left}.l td{vertical-align:top}.l td:first-child{white-space:nowrap;font-weight:700}
.n{font-size:9.6pt;color:#5c5852;margin:4px 0}.ch{width:100%;display:block;margin:6px 0}.ch text{font:9.5px "Noto Sans CJK KR";fill:#5c5852}.ch .lb{font-weight:700;font-size:10.5px;fill:#1c1b19}
ol{margin:6px 0;padding-left:1.5em}li{margin:2px 0}.br{break-before:page}.k{color:#7c1f1a;font-weight:700}.fig{break-inside:avoid}
.hi th:nth-child(2){width:56%}.hi th:nth-child(1){width:11%}.ac th:nth-child(4){width:44%}.ac td:last-child{white-space:nowrap}
.era th:nth-child(2),.era td:nth-child(2){text-align:left}
.now td{background:#faf1e6;font-weight:600}'''
REV=HIST[-1][0] # 맨 끝 줄이 이번 차수
H=f'''<div class="hd"><h1>전투 공식집</h1><p>Heaven's Manual · {REV} · 2027년 1월 2일 · 표의 숫자는 게임의 계산을 그대로 불러 적었습니다</p></div>
<h2 style="margin-top:0">1. 한눈에</h2>
<p>방어력 하나가 두 가지 일을 합니다. <b>덜 맞게</b> 하고, 맞아도 <b>덜 아프게</b> 합니다. 깊은 층으로 갈수록 악마의 칼은 자주 들어오고, 그 한 대의 아픔은 레벨과 방어구가 덜어 냅니다.</p>
<div class="f"><div><b>방어력</b> 맨몸 10 + 방어구(투구부터 망토까지) + 영격 ÷ 2</div><div><b>피격확률</b> 명중² ÷ (명중² + 회피²) &nbsp;·&nbsp; 회피 = 방어력 + 민첩 ÷ 2 &nbsp;·&nbsp; 5 ~ 95%</div><div><b>피해 감소</b> 방어력 ÷ (방어력 + 400) &nbsp;·&nbsp; 사람끼리는 절반</div></div>
<p class="n">현실의 몸은 영격 대신 육격으로 셉니다. 장신구에는 방어력이 없습니다. 이 식 하나를 지옥 · 천국 · 현실, 사람과 악마와 권속 모두에게 씁니다.</p>
<h3>영혼 창의 피격확률</h3>
<p>영혼 창에는 어디에 서 있든 같은 숫자 하나가 뜹니다. 제 영격에 어울리는 악마의 명중으로 잰 값입니다. 실제로 맞는 비율은 상대를 따라 달라집니다. 더 깊은 층의 악마는 이보다 자주 맞히고, 얕은 층의 악마는 덜 맞힙니다. 층마다의 값은 4장과 5장에 있습니다.</p>
{table(['영격',*[p['r'] for p in T['peer']]],[['견주는 명중',*[p['a'] for p in T['peer']]],['방어구 60일 때',*[pc(p['h60']) for p in T['peer']]],['방어구 120일 때',*[pc(p['h120']) for p in T['peer']]]])}
<p class="n">현실의 몸은 거리에서 시비를 거는 사람(명중 23)과 견줍니다.</p>
<div class="fig"><h3>방어력이 오르면</h3>{ch1}</div>
<h3>보기: 영격 43 · 방어구 한 벌 +8 · 13층 보통 악마</h3>
<ol><li>방어력 = 10 + 120 + 21.5 = <b>{b['g']}</b>, 회피 = 152</li><li>피격확률 = 88² ÷ (88² + 152²) = <b>{pc(f13['b']['hit'])}</b></li><li>피해 감소 = 151.5 ÷ 551.5 = <b>{b['dr']*100:.1f}%</b>, 한 대 {f13['dmg']} → <b>{f13['b']['one']}</b></li></ol>
<h2>2. 내가 칠 때</h2>
<div class="f"><div><b>명중</b> 영격 × 0.9 + 공격력 × 4 (맨손은 공격력 3으로 셈 · 악마의 회피와 같은 식으로 견줍니다)</div><div><b>한 대</b> (4~8 + 공격력 × 3 + 힘 × 1.3) × 양손 1.35 × 강화 배수</div><div><b>박히는 피해</b> 한 대² ÷ (한 대 + 악마의 방어) &nbsp;·&nbsp; 약점이면 방어 절반</div><div><b>치명타</b> 1% + 신앙 × 0.3 + 민첩 × 0.05 (최대 50%) &nbsp;·&nbsp; 피해 2배</div><div><b>공격속도</b> 무기의 기본 × (1 + 레벨 + 강화 + 장비) &nbsp;·&nbsp; 최대 2.50</div></div>
<p class="n">활은 힘 × 1.3 대신 민첩 × 1.8입니다. 공격속도의 기본은 한손 1.00 · 쌍검 1.28 · 활 0.69 · 양손 0.63 · 밧줄 권갑 1.56 · 권투 글러브 1.82, 레벨 몫은 영격 10마다 1%입니다. 지옥의 총은 탄의 단계가 피해를 정하고 악마의 방어를 무시합니다. 층주 · 필드 보스에게는 화살이 30% 덜 들어갑니다(화살 저항).</p>
<div class="fig"><h3>두 손에 끼는 무기</h3>
<p>한 대는 가볍고 손이 빠릅니다. 힘 × 1.3 자리에 <b>밧줄 권갑은 힘 × 0.78</b>, <b>권투 글러브는 (힘 + 민첩) × 0.65</b>이 들어갑니다. 권갑은 열에 네댓 번 발차기가 나가고 그 한 대는 45% 더 아픕니다.</p>
{table(['무기','공격력','공격속도','힘 60 · 민첩 20<br>한 대','<br>맨살','<br>13층 악마','<br>약점일 때','힘 40 · 민첩 40<br>한 대','<br>맨살','<br>13층 악마','<br>약점일 때'],[[g['n'],g['atk'],f"{g['spd']:.2f}",*g['v'][0],*g['v'][1]] for g in T['gloves']])}
<p class="n">‘맨살 · 13층 악마 · 약점일 때’는 초당 피해입니다(13층 보통 악마의 방어 {T['arm13']}, 강화와 치명타는 뺐습니다). 양손검은 앞쪽의 다른 적에게도 10%가 번집니다. 권갑과 글러브는 방패를 들 수 없습니다.</p></div>
<h3>맞을 때의 차례</h3>
<ol><li>피격확률로 굴립니다. 확률이 통에 쌓이다가 넘치면 맞는 방식이라, 30%인데 다섯 대를 잇달아 맞거나 스무 대를 내리 피하는 일이 없습니다.</li><li>빗나가면 끝입니다. 층주의 기술 같은 범위 공격은 빗나가도 3할이 스칩니다.</li><li>맞으면 방어력의 피해 감소, 장신구(층주 피해 · 결속), 위조의 차례로 줄입니다. 방어력과 장신구를 합쳐 열에 아홉이 한계입니다.</li><li>적의 치명타는 5%, 자리를 비웠거나 조는 몸에는 15%이고 피해는 2배입니다.</li></ol>
<h2>3. 강화</h2>
<p>방어구는 한 단계마다 방어력이 1이나 바탕의 8% 가운데 <b>큰 쪽</b>만큼 오릅니다. 하는 일이 있는 장신구는 그 힘이 한 단계마다 처음 값의 10%씩, 손목의 공격속도는 25%씩 자랍니다. 장식용은 강화되지 않습니다.</p>
{table(['단계','무기 확률','방어구 확률','장신구 확률','무기 한 대','공격속도','방어 4','방어 12','방어 24','장신구 힘'],[[f"+{e['n']}",e['w']+'%',e['a']+'%',e['c']+'%',f"×{e['mul']:.2f}",f"+{e['spd']*100:.0f}%" if e['spd'] else '–',e['d4'],e['d12'],e['d24'],f"×{e['acc']:.1f}"] for e in T['enh']])}
<p class="n">방어 4 · 12 · 24는 바탕 방어력이 그만큼인 방어구가 그 단계에서 갖는 방어력입니다. 마을 밖에서 뿌리면 확률이 원래의 10분의 1만큼(최대 1%p) 더해집니다.</p>
<h2 class="br">4. 1층 ~ 16층</h2>
<p>‘갓 온 사람’은 그 층에 처음 닿은, 강화하지 않은 사람입니다. ‘잘 갖춘 사람’은 영격 43에 방어구 한 벌 +8, 지금 게임의 꼭대기쯤 되는 사람입니다.</p>
{table(['층','악마<br>명중','층주<br>명중','악마<br>체력','악마<br>한 대','갓 온 사람<br>방어력','<br>피격확률','<br>피해 감소','잘 갖춘 사람<br>피격확률','<br>받는 한 대'],[[f"{x['f']} {x['name']}",x['acc'],x['boss'],f"{x['hp']:,}",x['dmg'],f"{x['n']['g']:.0f}",pc(x['n']['hit']),pc(x['n']['dr']),pc(x['b']['hit']),x['b']['one']] for x in F])}
<p class="n">체력과 한 대는 그 층 보통 악마의 평균입니다. 사나운 놈은 체력 1.9배 · 한 대 1.5배입니다. 1층의 층주 아쉬갈은 14층, 2층의 구르마는 13층의 층주만큼 매섭습니다. 기사 악마는 층주와 같은 명중, 경비병은 악마의 1.15배입니다.</p>
<div class="fig"><h3>명중이 층으로 정해지지 않는 이들</h3>
{table(['','명중','방어력 10','방어력 40','방어력 70','방어력 100'],[[p['n'],p['a'],*[pc(h) for h in p['h']]] for p in T['people']])}
<p class="n">방어력 칸의 숫자는 방어력이 그만큼일 때의 피격확률입니다. 사람끼리는 서로의 영격 · 공격력으로 셉니다.</p></div>
<h2 class="br">5. 17층 ~ 144층 설계</h2>
<p>아직 열리지 않은 층입니다. 새 층을 만들 때 이 줄에 맞춥니다. 그 층에 어울리는 사람을 영격 43 + 층마다 6.1, 방어구 한 벌 +8로 두었습니다.</p>
<div class="fig">{ch2}</div>
{table(['층','영격','방어력','악마<br>명중','피격<br>확률','피해<br>감소','한 대<br>(체력의)','한 마리<br>잡는 시간','혼자<br>연달아','셋이<br>연달아','강화 −3<br>피격확률','강화 +3<br>피격확률'],[[d['f'],d['R'],d['guard'],f"{d['acc']:,}",f"{d['hit']}%",f"{d['dr']}%",f"{d['after']}%",f"{d['ttk']:.0f}초",f"{d['solo']}마리",f"{d['trio']:.0f}마리",f"{d['m3'][0]}%",f"{d['p3'][0]}%"] for d in DP if d['f'] in (18,20,30,40,50,60,72,80,90,100,110,120,130,144)])}
<p class="n">‘연달아’는 물약 없이 쉬지 않고 몇 마리까지 잡는지입니다. 셋은 세 마리가 한꺼번에 덤빌 때입니다. 144층에서는 혼자 한 마리가 벅차고, 셋이면 여섯 마리입니다.</p>
<h2>6. 체력이 저절로 찰 때 · 세워 두고 나간 몸</h2>
<p>맞지도 치지도 않은 지 6초가 지나면 1분에 최대 체력의 10%가 찹니다. 신앙 1마다 그 양이 1%씩 늡니다. 마을과 쉼터에서는 1분에 40%, 들판에서 담요를 덮고 쉬면 2.6배이고, 위험한 땅 위에서는 차지 않습니다. <b>지옥에 세워 두고 나간 몸도 똑같이 차고, 똑같이 빗나갑니다.</b> 자동 회복은 설정을 따르며, 한 번도 고르지 않았으면 나간 몸만 체력 30%에서 빠른 칸의 회복품을 씁니다.</p>
<h2 class="br">7. 공격의 갈래와 저항</h2>
<p>모든 공격은 갈래를 하나 가집니다. 방어력은 물리에 그대로 듣고, 갈래에 맞는 저항은 그 위에 따로 곱해집니다. 화려한 원소 마법은 없습니다. 불은 불타는 무기와 땅에서, 전기는 전선과 도구에서, 빛은 천사의 칼에서 옵니다. 냉기로 치는 공격은 없습니다.</p>
{table(['갈래','누가 쓰나','방어력','덜어 주는 것'],[['물리','대부분의 악마 · 사람','그대로','방어력'],['총 · 폭발','총 든 적 · 폭탄','그대로','방어력 · 위조 ‘방탄 서류’'],['불','불타는 무기 · 화염방사 · 용암 · 불길','그대로','방어력 + 광열 저항'],['빛','천사와 천국의 경비','그대로','방어력 + 광열 저항'],['전기','16층 전기기사(열에 여섯 대) · 집주인 막인(둘에 한 대 · 전선 채찍)','<b>절반만</b>','전기 저항'],['독','중독','듣지 않음','독 저항']],'l')}
{table(['저항','하는 일','한계'],[['광열 저항','불 · 빛 · 복사열의 직접 피해가 줄어듭니다','75%'],['전기 저항','전기 피해가 줄어듭니다. 따로 만든 장비는 없고, 금속이 아닌 방어구 하나마다 2%씩 붙습니다','50%'],['더위 저항','더위가 덮칠 때 구르는 주사위의 피해가 줄어듭니다 (구르는 횟수는 그대로)','70%'],['추위 저항','추위가 덮칠 때 구르는 주사위의 피해가 줄어듭니다 (구르는 횟수는 그대로)','70%'],['질병 저항','앓는 동안 잃는 체력이 줄어듭니다','80%'],['부상 저항','다칠 때 부상이 얕아집니다','70%'],['독 저항','중독의 피해가 줄어듭니다','80%']],'l')}
<p class="n">같은 저항은 더합니다. 지옥 장비의 저항은 강화 한 단계마다 처음 값의 10%씩 자라고, 지옥 밖에서는 처음 값으로 돌아갑니다. 전기의 2%는 강화와 상관없습니다.</p>
<div class="fig"><h3>전기 한 대는 얼마나 아픈가</h3>
<p>물리로 100이 들어올 한 대를, 같은 세기의 전기로 맞았을 때와 견줬습니다.</p>
{table(['방어력','물리 한 대','전기 · 모두 금속','전기 · 금속 아닌 옷 3벌','전기 · 금속 아닌 옷 7벌'],[[s['g'],f"{s['phys']*100:.0f}",*[f"{v*100:.0f}" for v in s['el']]] for s in T['shock']])}
<p class="n">2%씩 일곱 벌이면 14%입니다. 전기에는 방어력이 절반만 들어서, 방어력이 높을수록 전기가 더 아프게 느껴집니다. 천옷이 판금을 이기지는 않고, 판금 한 벌의 약점을 천 몇 벌이 메워 주는 정도입니다.</p></div>
<h3>저항이 붙은 방어구</h3>
{table(['방어구','방어력','나는 곳','저항','+8'],[[a['name'],a['def'],(f"{a['floor']}층" if a['floor'] else '지옥') if a['hell'] else '현실',a['l0'],a['l8'] or '–'] for a in T['resItems']],'l')}
<p class="n">저항이 붙은 방어구의 방어력은 그 층까지의 가장 좋은 방어구보다 낮게 둡니다.</p>
<div class="fig"><h3>약점의 갈래</h3>
<p>약점으로 치면 방어가 절반만 듣습니다. 무엇에 약한지는 겉모습으로 정했습니다.</p>
{table(['갈래','이런 것에 통한다','치는 법'],[['화살','빠르거나 떠다니는 것 · 네발짐승 · 느린 큰 몸 (층주 · 필드 보스는 빼고)','모든 화살'],['날붙이','맨살 · 부푼 살 · 가죽과 천','칼 · 창 · 채찍 · 에틸라 복싱 글러브'],['둔기','뼈 · 돌 · 유리 · 갑옷','망치 · 몽둥이'],['맨손','갑옷 없이 사람 꼴로 다가오는 것','맨주먹 · 밧줄 권갑 · 권투 글러브'],['불','종이 · 봉랍 · 나무 · 털 · 곰팡이 · 어둠','불화살 · 불타는 무기'],['전기','젖은 것 · 온몸이 쇠인 것 · 태엽 · 비치는 것','구리선 화살 · 전선 채찍']],'l')}</div>
<div class="fig"><h3>화살마다 하는 일</h3>
<p>활의 한 대에는 화살의 공격력이 함께 들어갑니다 (공격력 1마다 피해 3). 오른쪽은 진짜 서버에 활잡이를 세워 두고 한 시간에 몇 마리를 잡았나 견준 값입니다 (흑요석 화살 = 100).</p>
{table(['화살','공격력','하는 일','하나를 상대할 때','떼에 둘러싸였을 때 (7 · 9 · 12층)'],[['흑요석','3','없음 · 가장 싸다','100','100'],['뼈 · 철갑','5 · 6','층주 · 기사 악마 · 경비병에게 1.3배','103 ~ 113 (층주 135)','–'],['유황 불화살','4','3초 동안 탄다 (1초에 그 한 대의 30%)','128 ~ 135 (불에 강하면 51 ~ 102)','114 · 139 · 126'],['봉랍','3','2.5초 동안 걸음이 절반','100','물러서며 쏠 때'],['거머리','3','준 피해의 20%를 되찾는다','100','버틸 때'],['구리선','3','3칸 안의 싸우던 적 하나에게 준 피해의 20%가 튄다 (맞은 몸이 전기에 약하면 둘)','100 ~ 113','150 · 139 · 121']],'l')}
<p class="n">7층은 다섯 가운데 넷이 전기에 약한 층입니다. 층주와 필드 보스는 화살의 피해를 30% 덜 받고, 전기도 튀지 않습니다.</p></div>
<h3>층마다의 약점</h3>
{table(['층','악마 (약점)'],[[f"{w['f']}층",w['m']] for w in T['weak']]+[['층주',', '.join(T['lords'])],['필드 보스',', '.join(T['fbs'])]],'l')}
<div class="fig"><h3>불에 강한 악마</h3>
<p>이미 타 버렸거나, 불 속에서 일하거나, 젖었거나, 흙과 소금으로 된 몸은 불의 피해를 덜 받습니다. 불화살(마귀 권속의 것도) · 화염방사기 · 화염병과, 몸에 붙어 타는 불에 듣습니다. 완전히 막는 몸은 없고, 불에 약한 몸에는 이 저항이 없습니다.</p>
{table(['층','악마','불의 피해'],[[f"{f}층" if f else '필드 보스',' · '.join(x['n'] for x in T['fireRes'] if x['f']==f and x['r']==r),f"−{r}%"] for f in sorted({x['f'] for x in T['fireRes']},key=lambda v:v or 99) for r in sorted({x['r'] for x in T['fireRes'] if x['f']==f},reverse=True)],'l')}
<p class="n">불화살은 흑요석 화살보다 28%쯤 셉니다. 그래서 저항이 20%면 비슷하고, 30%가 넘으면 다른 화살로 바꾸는 편이 낫습니다. 진짜 서버에서 한 시간을 재니 불에 강한 몸이 많은 4층에서는 흑요석 화살의 98%, 7층 114%(예전 131%), 14층 119%였습니다.</p></div>
<h2>8. 16층의 싸움</h2>
<p><b>집주인 막인</b> — 덤비면 땅속에서 계약집행악마 열셋이 올라옵니다. 그들이 하나라도 남아 있는 동안 막인은 달아나고, 맞아도 피해의 12%만 들어갑니다. 다 쓰러지면 긴 전선을 뽑아 휘두릅니다. 방을 15초 비우면 처음부터 다시입니다. 쓰러뜨리면 큰 전봇대에서 전선이 내려와 10분 동안 15층으로 오를 수 있습니다.</p>
<p><b>문짝게</b> — 스스로 나오지 않습니다. 빈집의 문을 두드리면 여섯에 한 번 문 대신 나옵니다. 하루에 한 번, 같은 문은 10분에 한 번만 셉니다.</p>
<h2 class="br">9. 장신구</h2>
<p>반지 · 목걸이 · 귀걸이 · 손목에는 방어력이 없습니다. 하는 일이 있거나, 장식용이거나 둘 중 하나입니다. 같은 일을 하는 물건을 함께 끼면 더하고, 같은 물건을 둘 끼면 센 쪽 하나만 셉니다.</p>
{table(['장신구','칸','나는 곳','그대로','+8'],[[a['name'],WHO[a['wear']],SRC.get(a['key']) or f"{a['floor']}층",a['l0'],short(a['l8']) if a['l8']!=a['l0'] and a['hell'] else '–'] for a in fn],'l ac')}
<p class="n">‘다 죽어 가는 적’은 체력 30% 아래, ‘위태로울 때’는 내 체력이 25% 아래로 떨어지는 순간입니다. 겹쳤을 때의 한계: 죽어 가는 적 +15% · 늦게 오는 아픔 30% · 늦게 알아챔 50%(망토 포함) · 방어 무시 15% · 치명타 피해 +30% · 층주 피해 −15% · 결속 −10% · 수리비 −30% · 회복품 +20%. 현실의 장신구는 더스팅되지 않아 +8이 없습니다.</p>
<p><b>장식용</b> — {' · '.join(a['name'] for a in de)}</p>
<p class="n">망토는 예전처럼 방어력과 제 기능(쉬는 회복 · 걸음 · 늦게 알아챔 · 위험한 땅)을 함께 가집니다.</p>
<h2 class="br">10. 전투 시스템 변화 기록</h2>
<div class="fig"><h3>같은 사람이 시대마다 — 5층 악마 앞의 영격 7</h3>
<p>방어구의 방어력이 24 · 60 · 120일 때의 피격확률입니다. 괄호는 맞았을 때 줄어드는 피해입니다. 예전 공식은 늦어도 70쯤에서 바닥(5%)에 붙어, 그 위로는 올릴 까닭이 없었습니다.</p>
{table(['차수','셈','방어구 24','방어구 60','방어구 120'],[[ERA[0][i][0],ERA[0][i][1],*[f"{e[i][2]*100:.0f}%"+(f" (−{e[i][3]*100:.0f}%)" if e[i][3]>=.005 else '') for e in ERA]] for i in range(7)],'era')}
<p class="n">5층 악마의 예전 명중 보너스 8, 지금 명중 38로 셈했습니다. 민첩은 1로 두었습니다.</p></div>
<h3>차수마다</h3>
{'<table class="l hi"><thead><tr><th>차수</th><th>바뀐 것</th><th>까닭</th></tr></thead><tbody>'+''.join(f'<tr class="{"now" if r[0]==REV else ""}"><td>{r[0]}</td><td>{r[1]}</td><td>{r[2]}</td></tr>' for r in HIST)+'</tbody></table>'}'''
doc=f'<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>전투 공식집 — Heaven\'s Manual {REV}</title><style>{css}</style></head><body>{H}</body></html>'
open('/tmp/r322/doc.html','w').write(doc)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b_=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); g=b_.new_page(); g.goto('file:///tmp/r322/doc.html'); g.pdf(path=OUT,prefer_css_page_size=True,print_background=True); b_.close()
print(OUT)
