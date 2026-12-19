"""Build data/atyrau.json (the app's Atyrau street map) from OpenStreetMap.

Run:  python3 tools/build_map.py            (downloads from the Overpass API)
      python3 tools/build_map.py raw.json   (uses an Overpass JSON file you already have)
Data (c) OpenStreetMap contributors, ODbL.
"""
import json, sys, os, urllib.request, urllib.parse

BBOX = (47.03, 51.78, 47.18, 52.02)   # south, west, north, east: city of Atyrau
SERVERS = ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter']
ROADS = 'motorway|trunk|primary|secondary|tertiary|motorway_link|trunk_link|primary_link|secondary_link|tertiary_link|unclassified|residential|living_street|pedestrian'
RANK = {'motorway': 1, 'trunk': 1, 'primary': 1, 'secondary': 1, 'motorway_link': 1, 'trunk_link': 1, 'primary_link': 1, 'secondary_link': 1,
        'tertiary': 2, 'tertiary_link': 2}
b = '%s,%s,%s,%s' % BBOX
QUERY = f"""[out:json][timeout:120];
(way["highway"~"^({ROADS})$"]({b});
 way["natural"="water"]({b}); way["waterway"="riverbank"]({b}); way["waterway"="river"]({b});
 relation["natural"="water"]({b}););
out geom;"""

def fetch():
    for url in SERVERS:
        try:
            req = urllib.request.Request(url, data=urllib.parse.urlencode({'data': QUERY}).encode(), headers={'User-Agent': 'yaki-maki-map-builder/1.0'})
            return json.load(urllib.request.urlopen(req, timeout=200))
        except Exception as e:
            print('failed:', url, e, file=sys.stderr)
    sys.exit('no Overpass server answered; try again later')

def flat(geom, nd=5):
    out = []
    for p in geom:
        out += [round(p['lat'], nd), round(p['lon'], nd)]
    return out

def simplify(pts, tol=0.00003):
    """Drop points that sit almost on a straight line (keeps the file small)."""
    if len(pts) <= 4:
        return pts
    keep = [pts[0], pts[1]]
    for i in range(2, len(pts) - 2, 2):
        ay, ax, by, bx = keep[-2], keep[-1], pts[i + 2], pts[i + 3]
        py, px = pts[i], pts[i + 1]
        dx, dy = bx - ax, by - ay
        l = (dx * dx + dy * dy) ** .5 or 1e-12
        if abs((px - ax) * dy - (py - ay) * dx) / l > tol:
            keep += [py, px]
    return keep + pts[-2:]

def main():
    raw = json.load(open(sys.argv[1])) if len(sys.argv) > 1 else fetch()
    names, index, roads, water, rivers = [], {}, [], [], []
    for el in raw['elements']:
        tg = el.get('tags', {})
        if el['type'] == 'way' and 'highway' in tg and 'geometry' in el:
            n = (tg.get('name:ru') or tg.get('name') or '', tg.get('name:kk') or '', tg.get('name:en') or '')
            ni = -1
            if any(n):
                if n not in index:
                    index[n] = len(names); names.append(list(n))
                ni = index[n]
            roads.append([RANK.get(tg['highway'], 3), ni, simplify(flat(el['geometry']))])
        elif el['type'] == 'way' and tg.get('waterway') == 'river' and 'geometry' in el:
            rivers.append(simplify(flat(el['geometry'])))
        elif el['type'] == 'way' and 'geometry' in el:
            water.append(simplify(flat(el['geometry'])))
        elif el['type'] == 'relation':
            for m in el.get('members', []):
                if m.get('role') == 'outer' and m.get('geometry'):
                    water.append(simplify(flat(m['geometry'])))
    out = {'source': '(c) OpenStreetMap contributors, ODbL', 'names': names, 'roads': roads, 'water': water, 'rivers': rivers,
           'labels': []}
    if rivers:  # river name at the middle of the longest river line
        r = max(rivers, key=len); i = len(r) // 4 * 2
        out['labels'].append([r[i], r[i + 1], 'river'])
    path = os.path.join(os.path.dirname(__file__), '..', 'data', 'atyrau.json')
    os.makedirs(os.path.dirname(path), exist_ok=True)
    json.dump(out, open(path, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('roads', len(roads), 'named streets', len(names), 'water', len(water), 'rivers', len(rivers), 'bytes', os.path.getsize(path))

main()
