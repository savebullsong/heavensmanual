# 230차: 두바이 .osm에서 위경도 네모 하나만 잘라낸다 (그 네모에 한 점이라도 걸친 길은 점을 모두 남긴다 — 해안선이 끊기지 않게)
import sys, re
src, out, lat0, lat1, lon0, lon1 = sys.argv[1], sys.argv[2], *map(float, sys.argv[3:7])
x = open(src, encoding='utf8').read()
m = 0.002
inb = lambda la, lo: lat0 - m <= la <= lat1 + m and lon0 - m <= lo <= lon1 + m
nodes = {}
for mm in re.finditer(r'<node id="(\d+)"[^>]*?(?:/>|>.*?</node>)', x, re.S):
    s = mm.group(0); la = float(re.search(r'lat="([-\d.]+)"', s).group(1)); lo = float(re.search(r'lon="([-\d.]+)"', s).group(1))
    nodes[mm.group(1)] = (s, la, lo)
keepN, ways = set(), []
for mm in re.finditer(r'<way id="(\d+)"[^>]*>.*?</way>', x, re.S):
    ids = re.findall(r'<nd ref="(\d+)"', mm.group(0))
    if any(i in nodes and inb(nodes[i][1], nodes[i][2]) for i in ids):
        ways.append(mm.group(0)); keepN.update(ids)
for k, (s, la, lo) in nodes.items():
    if inb(la, lo): keepN.add(k)
rels = [mm.group(0) for mm in re.finditer(r'<relation id="\d+"[^>]*>.*?</relation>', x, re.S)]
with open(out, 'w', encoding='utf8') as f:
    f.write('<?xml version="1.0" encoding="UTF-8"?>\n<osm version="0.6">\n')
    f.write(f'<bounds minlat="{lat0}" minlon="{lon0}" maxlat="{lat1}" maxlon="{lon1}"/>\n')
    for k in keepN:
        if k in nodes: f.write(nodes[k][0] + '\n')
    for w in ways: f.write(w + '\n')
    for r in rels: f.write(r + '\n')
    f.write('</osm>\n')
print(out, 'nodes', len(keepN), 'ways', len(ways))
