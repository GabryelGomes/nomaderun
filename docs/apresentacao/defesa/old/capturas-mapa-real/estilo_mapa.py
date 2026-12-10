"""Estilo MapLibre (escuro, Pit Lane Neon) do mapa real do entorno do Parque Flamboyant, a partir do
docs/apresentacao/mockup/build/mapa.json (OpenStreetMap via Overture Maps, ODbL). Usado só para as capturas da
apresentação: o estilo online do app não carrega nesta máquina, então a captura troca o pedido dele por este.
Uso: python3 estilo_mapa.py <mapa.json> <saida.json>"""
import json, math, re, sys

M = json.load(open(sys.argv[1]))
LAT0, LNG0 = M['origin']
KX, KY = math.cos(math.radians(LAT0)) * 111320, 110574
ll = lambda x, y: [round(LNG0 + x / KX, 6), round(LAT0 - y / KY, 6)]

def parts(d):
    for m in re.finditer(r'M([^MZ]+)(Z?)', d):
        nums = [float(v) for v in re.findall(r'-?\d+(?:\.\d+)?', m.group(1))]
        pts = [ll(nums[i], nums[i + 1]) for i in range(0, len(nums) - 1, 2)]
        yield pts, bool(m.group(2))

def fc(d, poly):
    feats = []
    for pts, closed in parts(d):
        if len(pts) < 2: continue
        if poly:
            if len(pts) < 3: continue
            if pts[0] != pts[-1]: pts = pts + [pts[0]]
            g = {'type': 'Polygon', 'coordinates': [pts]}
        else:
            g = {'type': 'LineString', 'coordinates': pts}
        feats.append({'type': 'Feature', 'properties': {}, 'geometry': g})
    return {'type': 'FeatureCollection', 'features': feats}

L = M['layers']
src = {'base-' + k: {'type': 'geojson', 'data': fc(L[k], k in ('park', 'water', 'bldg'))} for k in L}
road = lambda k, c, w: {'id': 'base-' + k, 'type': 'line', 'source': 'base-' + k, 'layout': {'line-cap': 'round', 'line-join': 'round'},
                        'paint': {'line-color': c, 'line-width': ['interpolate', ['exponential', 1.6], ['zoom'], 13, w * .35, 16, w, 18, w * 3]}}
style = {
    'version': 8, 'name': 'nomade-defesa-escuro', 'sources': src,
    'layers': [
        {'id': 'base-bg', 'type': 'background', 'paint': {'background-color': '#0A0B0D'}},
        {'id': 'base-park', 'type': 'fill', 'source': 'base-park', 'paint': {'fill-color': '#0D1A12'}},
        {'id': 'base-water', 'type': 'fill', 'source': 'base-water', 'paint': {'fill-color': '#0A1826', 'fill-outline-color': '#14385A'}},
        {'id': 'base-stream', 'type': 'line', 'source': 'base-stream', 'paint': {'line-color': '#123552', 'line-width': 2}},
        {'id': 'base-bldg', 'type': 'fill', 'source': 'base-bldg', 'paint': {'fill-color': '#17181E', 'fill-outline-color': '#20222A'}},
        {'id': 'base-path', 'type': 'line', 'source': 'base-path', 'paint': {'line-color': '#1B1C22', 'line-width': 1, 'line-dasharray': [2, 2]}},
        road('res', '#272932', 3.2), road('ter', '#30323B', 4), road('sec', '#3A3D47', 5.2), road('pri', '#474A56', 6.4), road('mot', '#555866', 8),
    ],
}
json.dump(style, open(sys.argv[2], 'w'), separators=(',', ':'))
print('ok', sys.argv[2], sum(len(s['data']['features']) for s in src.values()), 'feições')
