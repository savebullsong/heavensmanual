"""342차 손글씨 글꼴 묶기. 사용법: python3 build.py <글꼴을 푼 폴더> (npm pack @fontsource/nanum-pen-script · playpen-sans-thai · caveat 를 풀어 둔 곳)
모두 SIL OFL — 이름을 바꿔 넣는다 (예약된 이름을 쓰지 않는다)"""
import sys, os, subprocess, glob
from fontTools import subset
from fontTools.ttLib import TTFont
H = os.path.dirname(os.path.abspath(__file__)); SRC = sys.argv[1]; OUT = os.path.join(H, '../../apps/web/public/fonts')
ko = subprocess.run(['npx', 'tsx', 'chars.ts'], cwd=H, capture_output=True, text=True).stdout.strip(); print('한글', len(ko))
asc = ''.join(chr(c) for c in range(0x20, 0x7f)) + '·…–—“”‘’×°'
thai = ''.join(chr(c) for c in range(0x0e01, 0x0e5c))
def find(pat): return sorted(glob.glob(os.path.join(SRC, '*', 'package', 'files', pat)))[0]
def make(src, text, name, dst):
    f = TTFont(src); o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['*']; o.name_IDs = [1, 2, 4, 6]; o.notdef_outline = True
    s = subset.Subsetter(o); s.populate(text=text); s.subset(f)
    for r in f['name'].names:
        if r.nameID in (1, 4): f['name'].setName(name, r.nameID, r.platformID, r.platEncID, r.langID)
        if r.nameID == 6: f['name'].setName(name.replace(' ', ''), 6, r.platformID, r.platEncID, r.langID)
    f.flavor = 'woff2'; p = os.path.join(OUT, dst); f.save(p); print(dst, os.path.getsize(p), len(f.getBestCmap()))
make(find('nanum-pen-script-korean-400-normal.woff2'), ko + asc, 'HM Hand KO', 'hand-ko.woff2')
make(find('playpen-sans-thai-thai-400-normal.woff2'), thai + asc, 'HM Hand TH', 'hand-th.woff2')
make(find('caveat-latin-400-normal.woff2'), asc, 'HM Hand EN', 'hand-en.woff2')
make(find('nanum-pen-script-latin-400-normal.woff2'), asc, 'HM Hand KO L', 'hand-ko-l.woff2')
make(find('playpen-sans-thai-latin-400-normal.woff2'), asc, 'HM Hand TH L', 'hand-th-l.woff2')
with open(os.path.join(OUT, 'OFL.txt'), 'w') as f:
    for d in ('nanum-pen-script', 'playpen-sans-thai', 'caveat'): f.write(f'===== {d} (subset) =====\n' + open(sorted(glob.glob(os.path.join(SRC, f'*{d}*', 'package', 'LICENSE')))[0]).read() + '\n\n')
