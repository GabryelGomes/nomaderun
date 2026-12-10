"""Gera os elementos de mapa limpos usados nos mockups de tela da defesa.

Lê o mapa real (OpenStreetMap/Overture) do entorno do Parque Flamboyant em
docs/apresentacao/mockup/build/mapa.json e escreve build/mapa-telas.json com:
  - base: ruas, parques e água recortados para a área das telas;
  - regioes: territórios dos 4 times (curvas suaves, sem grade);
  - rota: percurso suavizado (Catmull-Rom) para a linha não ficar tremida.
"""
import json, math, re, pathlib

AQUI = pathlib.Path(__file__).resolve().parent
M = json.loads((AQUI.parent.parent / 'mockup/build/mapa.json').read_text())
X0, X1, Y0, Y1 = -820, 900, -1850, 1750  # área útil das telas, em metros


def subpaths(d):
    for s in re.findall(r'M[^M]+', d):
        pts = [tuple(map(float, p.split())) for p in re.split(r'[ML]', s.replace('Z', '')) if p.strip()]
        yield s, pts


def recorta(d):
    out = []
    for s, pts in subpaths(d):
        if any(X0 <= x <= X1 and Y0 <= y <= Y1 for x, y in pts):
            out.append(s)
    return ''.join(out)


def dp(pts, tol):
    if len(pts) < 3:
        return pts
    (ax, ay), (bx, by) = pts[0], pts[-1]
    L = math.hypot(bx - ax, by - ay) or 1e-9
    i, dm = 0, 0
    for k in range(1, len(pts) - 1):
        px, py = pts[k]
        d = abs((bx - ax) * (ay - py) - (ax - px) * (by - ay)) / L
        if d > dm:
            i, dm = k, d
    if dm <= tol:
        return [pts[0], pts[-1]]
    return dp(pts[:i + 1], tol)[:-1] + dp(pts[i:], tol)


def suave(pts, fechado=True):
    """Catmull-Rom -> Bézier cúbica."""
    n = len(pts)
    f = lambda v: f'{v:.1f}'
    d = f'M{f(pts[0][0])} {f(pts[0][1])}'
    rng = range(n) if fechado else range(n - 1)
    for i in rng:
        p0 = pts[(i - 1) % n] if fechado or i > 0 else pts[0]
        p1 = pts[i]
        p2 = pts[(i + 1) % n]
        p3 = pts[(i + 2) % n] if fechado or i + 2 < n else pts[-1]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f'C{f(c1[0])} {f(c1[1])} {f(c2[0])} {f(c2[1])} {f(p2[0])} {f(p2[1])}'
    return d + ('Z' if fechado else '')


L = M['layers']
base = {k: recorta(L[k]) for k in ['park', 'water', 'stream', 'res', 'ter', 'sec', 'pri', 'mot']}

pts = [tuple(p) for p in M['routePts']]
if pts[0] == pts[-1]:
    pts = pts[:-1]
k = max(range(len(pts)), key=lambda i: math.hypot(pts[i][0] - pts[0][0], pts[i][1] - pts[0][1]))
simp = dp(pts[:k + 1], 7)[:-1] + dp(pts[k:] + [pts[0]], 7)[:-1]
rota = suave(simp, True)

regioes = [{'owner': r['owner'], 'color': r['color'], 'd': r['d']} for r in M['regions']]
disputa = M['contested'][0]['d']

out = {'base': base, 'regioes': regioes, 'disputa': disputa, 'rota': rota,
       'rotaPts': len(simp), 'rotaMetros': round(M['routeLen'])}
(AQUI / 'mapa-telas.json').write_text(json.dumps(out))
print({k: len(v) for k, v in base.items()}, 'rota', len(pts), '->', len(simp), 'pts', out['rotaMetros'], 'm')
