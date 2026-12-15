import sys, xml.etree.ElementTree as ET
out = sys.argv[1]; ins = sys.argv[2:]
nodes, ways, rels = {}, {}, {}
b = [90, 180, -90, -180]
for f in ins:
    root = ET.parse(f).getroot()
    for el in root:
        if el.tag == 'bounds':
            b = [min(b[0], float(el.get('minlat'))), min(b[1], float(el.get('minlon'))), max(b[2], float(el.get('maxlat'))), max(b[3], float(el.get('maxlon')))]
        elif el.tag == 'node': nodes[el.get('id')] = el
        elif el.tag == 'way':
            o = ways.get(el.get('id'))
            if o is None or len(el.findall('nd')) > len(o.findall('nd')): ways[el.get('id')] = el
        elif el.tag == 'relation': rels[el.get('id')] = el
root = ET.Element('osm', version='0.6', generator='merge198')
ET.SubElement(root, 'bounds', minlat=str(b[0]), minlon=str(b[1]), maxlat=str(b[2]), maxlon=str(b[3]))
for d in (nodes, ways, rels):
    for k in sorted(d, key=lambda x: int(x)): root.append(d[k])
ET.ElementTree(root).write(out, encoding='utf-8', xml_declaration=True)
print('bounds', b, 'nodes', len(nodes), 'ways', len(ways), 'rels', len(rels))
