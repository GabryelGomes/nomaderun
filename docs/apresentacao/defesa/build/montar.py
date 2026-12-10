"""Monta 'NOMADE RUN - Defesa PDS.html' (arquivo único, padrão do kit de apresentações).

Junta: estilo.css + telas.css, ícones, mapa limpo (mapa-telas.json), slides.html
(com as telas modeladas no lugar dos marcadores {{...}}), motor.js e telas.js.
Uso: python3 build/montar.py
"""
import json, pathlib, re

B = pathlib.Path(__file__).resolve().parent
D = B.parent
SAIDA = D / 'NOMADE RUN - Defesa PDS.html'
T = json.loads((B / 'mapa-telas.json').read_text())
ROTA = T['rota']
SCR_W = 228  # largura útil da tela do telefone, em px

# ---------- mapa base e regiões (definidos uma vez, reutilizados com <use>) ----------
NS = 'vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"'
RUAS = [('res', '#181c23', .7), ('ter', '#20242d', 1), ('sec', '#2a2f3a', 1.4), ('pri', '#363c4a', 2.2), ('mot', '#464d5d', 2.8)]
base = [f'<path d="{T["base"]["park"]}" fill="#0f1e18"/>',
        f'<path d="{T["base"]["water"]}" fill="#0c1a28"/>',
        f'<path d="{T["base"]["stream"]}" fill="none" stroke="#13283c" stroke-width="1.2" {NS}/>']
base += [f'<path d="{T["base"][k]}" fill="none" stroke="{c}" stroke-width="{w}" {NS}/>' for k, c, w in RUAS]
regdefs = ''.join(f'<path id="rg-{r["owner"]}" d="{r["d"]}" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>' for r in T['regioes'])
reg = ''.join(f'<use href="#rg-{r["owner"]}" fill="none" stroke="{r["color"]}" stroke-opacity=".13" stroke-width="9"/>' for r in T['regioes'])
reg += ''.join(f'<use href="#rg-{r["owner"]}" fill="{r["color"]}" fill-opacity=".15" stroke="{r["color"]}" stroke-opacity=".85" stroke-width="1.4"/>' for r in T['regioes'])
MAPDEFS = ('<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'
           f'{regdefs}<g id="mapbase">{"".join(base)}</g><g id="mapreg">{reg}</g></defs></svg>')


def mapsvg(vb, extra='', regop=1.0, cls='map'):
    return (f'<svg class="{cls}" viewBox="{vb}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'
            f'<rect x="-6000" y="-6000" width="12000" height="12000" fill="#0d1016"/>'
            f'<use href="#mapbase"/><g opacity="{regop}"><use href="#mapreg"/></g>{extra}</svg>')


def rota(upp, w=3.4, anim=True):
    c = ' class="rota-anim"' if anim else ''
    j = 'fill="none" stroke-linecap="round" stroke-linejoin="round"'
    return (f'<path d="{ROTA}" {j} stroke="#FF6A13" stroke-opacity=".3" stroke-width="{w * 3.4 * upp:.1f}"{c}/>'
            f'<path d="{ROTA}" {j} stroke="#FF8A3D" stroke-width="{w * upp:.1f}"{c}/>')


def marco(upp, x=-128.8, y=-69.1):
    return (f'<circle cx="{x}" cy="{y}" r="{6 * upp:.1f}" fill="#0B0C10" stroke="#fff" stroke-width="{2 * upp:.1f}"/>'
            f'<circle cx="{x}" cy="{y}" r="{2.4 * upp:.1f}" fill="#fff"/>')


SB = '<div class="sb"><span>9:41</span><span class="bat"></span></div>'
DEMO = '<span class="demo">Demonstração</span>'
TABS = ('<nav class="tabs">' + ''.join(
    f'<span{" class=on" if on else ""}><svg class="ic"><use href="#{i}"/></svg>{n}</span>'
    for i, n, on in [('i-map', 'Mapa', 0), ('i-trophy', 'Arena', 0), ('i-people', 'Clube', 0), ('i-user', 'Você', 0)]) + '</nav>')


def tabs(ativo):
    return TABS.replace(f'<span><svg class="ic"><use href="#{ativo}"/>', f'<span class="on"><svg class="ic"><use href="#{ativo}"/>')


def tela_mapa():
    vb = (-650, -1238, 1300, 2931)
    sx = lambda x: (x - vb[0]) / vb[2] * SCR_W
    sy = lambda y: (y - vb[1]) / vb[3] * 514
    zona = f'<path class="mz-contest" d="{T["disputa"]}" fill="#FFD60A" fill-opacity=".22" stroke="#FFD60A" stroke-width="1.8" {NS}/>'
    return ('<div class="scr t-map">' + mapsvg(' '.join(map(str, vb)), zona) + SB + DEMO +
            '<div class="top glass"><span class="badge"><svg class="ic"><use href="#i-zap"/></svg></span>'
            '<div><b>Volt Runners</b><small>Setor Marista · 3 zonas suas</small></div></div>'
            f'<span class="alert" style="left:{sx(85):.0f}px;top:{sy(-228) - 26:.0f}px;transform:translateX(-50%)">Sob ataque</span>'
            f'<span class="me" style="left:{sx(-128.8):.0f}px;top:{sy(-69.1):.0f}px"></span>'
            '<span class="fab"><svg class="ic"><use href="#i-play"/></svg>Correr</span>'
            '<div class="share glass"><div class="row"><span class="lbl2">Domínio do bairro</span><b>Volt lidera</b></div>'
            '<div class="sbar"><i style="width:34%;background:var(--volt)"></i><i style="width:27%;background:var(--striders)"></i>'
            '<i style="width:21%;background:var(--owls)"></i><i style="width:18%;background:var(--coyotes)"></i></div>'
            '<div class="slegend"><span><em style="background:var(--volt)"></em>34%</span><span><em style="background:var(--striders)"></em>27%</span>'
            '<span><em style="background:var(--owls)"></em>21%</span><span><em style="background:var(--coyotes)"></em>18%</span></div></div>'
            + tabs('i-map') + '</div>')


def tela_corrida():
    vb = (-427, -1182, 920, 2074)
    upp = vb[2] / SCR_W
    extra = (f'<path class="zone-conq" d="{T["disputa"]}" stroke-width="1.8" {NS}/>' + rota(upp, 3.6) + marco(upp) +
             f'<g class="runner"><circle r="{13 * upp:.1f}" fill="#FF6A13" fill-opacity=".22"/>'
             f'<circle r="{5.5 * upp:.1f}" fill="#fff" stroke="#FF6A13" stroke-width="{2.6 * upp:.1f}"/></g>')
    return ('<div class="scr t-run" data-live="corrida" data-period="13000" data-still="0.5"><div class="zoom">' +
            mapsvg(' '.join(map(str, vb)), extra, .6) + SB + DEMO +
            '<div class="hudr glass"><span class="modechip">Ao vivo</span><span class="lbl2">Distância</span>'
            '<div class="main-n"><strong data-v="km">0,00</strong><span>km</span></div>'
            '<div class="grid3"><div><b data-v="tempo">00:00</b><small>Tempo</small></div>'
            '<div><b>5\'31"</b><small>Ritmo/km</small></div><div><b class="rp" data-v="rp">0</b><small>RP</small></div></div></div>'
            '<div class="toast2 glass"><span class="ico"><svg class="ic"><use href="#i-flag"/></svg></span>'
            '<div><b>Zona conquistada!</b><small>Parque Flamboyant agora é Volt</small></div></div>'
            '<div class="ctrl"><span><svg class="ic"><use href="#i-lock"/></svg></span><span class="big"><svg class="ic"><use href="#i-pause"/></svg></span>'
            '<span><svg class="ic"><use href="#i-stop"/></svg></span></div></div></div>')


def tela_resumo():
    vb = '-540 -465 1147 860'
    upp = 1147 / 200
    return ('<div class="scr t-sum" data-live="resumo" data-period="10000">' + SB + DEMO +
            '<div class="hd"><span class="lbl2">Hoje · Corrida livre</span><h5>Corrida concluída</h5></div>'
            '<div class="mini">' + mapsvg(vb, rota(upp, 2.6) + marco(upp), .4) + '<span class="tag">Parque Flamboyant</span></div>'
            '<div class="stats"><div><b>2,02</b><small>km</small></div><div><b>11:08</b><small>Tempo</small></div><div><b>5\'31"</b><small>Ritmo/km</small></div></div>'
            '<div class="rpbox glass"><span class="lbl2">Pontos para o time</span><div class="rprow"><strong data-v="rp">0</strong><span>RP</span></div>'
            '<div class="mults"><span>Base 201</span><span>Esforço ×1,12</span><span>Seq. ×1,15</span></div></div>'
            '<div class="zones"><div class="won"><b>1</b><small>zona conquistada</small></div><div><b>2</b><small>zonas reforçadas</small></div></div>'
            '</div>')


def tela_feed():
    vb = '-666 -465 1398 860'
    upp = 1398 / 182
    return ('<div class="scr t-feed" data-live="feed" data-period="9000">' + SB + DEMO +
            '<div class="hd"><h5>Clube</h5><span class="lbl2">Crew Faísca</span></div>'
            '<div class="seg"><span class="on">Feed</span><span>Crew</span><span>Ranking</span></div>'
            '<div class="post glass" style="top:116px"><div class="who"><span class="av" style="background:var(--volt)">A</span>'
            '<div><b>Ana · Volt Runners</b><small>há 12 min · Corrida livre</small></div></div>'
            '<div class="mapc">' + mapsvg(vb, rota(upp, 2.4) + marco(upp), .4) + '</div>'
            '<div class="nums"><div><b>2,02 km</b><small>Distância</small></div><div><b>5\'31"</b><small>Ritmo</small></div><div><b class="rp">260</b><small>RP</small></div></div>'
            '<div class="acts"><span class="bora"><svg class="ic"><use href="#i-zap"/></svg>Bora!</span><small data-v="bora">12 deram Bora!</small></div></div>'
            '<div class="post glass" style="top:378px"><div class="crewc"><span class="ico"><svg class="ic"><use href="#i-flag"/></svg></span>'
            '<div><b>A crew Faísca conquistou 3 zonas no Setor Marista</b><small>Meta da semana: 40 de 60 km</small></div></div></div>'
            + tabs('i-people') + '</div>')


RF = [('001', 'Autenticação', 'P0', 1), ('002', 'Gestão de usuários', 'P0', 1), ('003', 'Escolha de facção', 'P0', 1),
      ('004', 'Registro de corrida', 'P0', 0), ('005', 'Gravação sem internet', 'P0', 1), ('006', 'Resumo e histórico', 'P0', 0),
      ('007', 'Mapa de território', 'P0', 1), ('008', 'Conquista de zona', 'P0', 1), ('009', 'Alerta de invasão', 'P1', 1),
      ('010', 'Defesa e fortificação', 'P0', 1), ('011', 'Crews', 'P1', 0), ('012', 'Fuga', 'P1', 0),
      ('013', 'Mapa de calor', 'P2', 1), ('014', 'Feed social', 'P2', 0), ('015', 'Rankings', 'P1', 0),
      ('016', 'Missões, medalhas, temporadas', 'P2', 1), ('017', 'Compartilhar corrida', 'P2', 1), ('018', 'Moderação web', 'P1', 1),
      ('019', 'Central de notificações', 'P1', 1), ('020', 'Competição entre cidades', 'P1', 0), ('021', 'Arena', 'P0', 1),
      ('022', 'Neblina', 'P1', 1), ('023', 'Caça', 'P1', 1), ('024', 'Corrida Segura', 'P0', 0),
      ('025', 'Guia por voz', 'P1', 1), ('026', 'Raid', 'P2', 1), ('027', 'Liga do Bairro', 'P2', 1)]
assert sum(r[3] for r in RF) == 19
RF_TABLE = ''.join(
    f'<div class="rfrow"><span class="id">RF-{i}</span><span class="nm">{n}</span><span class="pr">{p}</span>'
    f'<span class="st {"ok" if ok else "warn"}"><svg><use href="#i-check"/></svg></span></div>' for i, n, p, ok in RF)

# ---------- ícones extras das telas ----------
ICONES_EXTRA = '''
  <symbol id="i-map" viewBox="0 0 24 24"><path d="M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6 9 4z"/><path d="M9 4v14M15 6v14"/></symbol>
  <symbol id="i-trophy" viewBox="0 0 24 24"><path d="M8 4h8v5a4 4 0 0 1-8 0V4z"/><path d="M8 6H4.5a3 3 0 0 0 3.5 4M16 6h3.5a3 3 0 0 1-3.5 4"/><path d="M12 13v4M8.5 20h7M10 17h4"/></symbol>
  <symbol id="i-user" viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.6"/><path d="M5 20c0-3.9 3.1-7 7-7s7 3.1 7 7"/></symbol>
  <symbol id="i-play" viewBox="0 0 24 24"><path d="M8 5.5v13l10-6.5-10-6.5z"/></symbol>
  <symbol id="i-pause" viewBox="0 0 24 24"><path d="M9 5.5v13M15 5.5v13"/></symbol>
  <symbol id="i-stop" viewBox="0 0 24 24"><rect x="6.5" y="6.5" width="11" height="11" rx="2"/></symbol>
  <symbol id="i-zap" viewBox="0 0 24 24"><path d="M13 3 5 13.5h6L10 21l8-10.5h-6L13 3z"/></symbol>
'''

# ---------- motor do kit, adaptado ----------
motor = (B / 'motor.js').read_text()
subs = {
    "['Abertura',[1,2]],['Contexto',[3,4,5,6]],['Dilema',[7]],\n    ['Análise',[8,9,10]],['Recomendação',[11,12]],['Decisão',[13]]":
        "['Abertura',[1]],['Problema',[2,3,4]],['Mercado e escopo',[5,6,7]],\n    ['Solução',[8,9,10,11]],['Demonstração',[12,13,14,15]],['Resultados',[16,17]],\n    ['Encerramento',[18,19,20]],['Apêndice',[21,22,23,24]]",
    '\'<span class="logo" role="img" aria-label="Opus">Opus<span class="mark" aria-hidden="true"><i></i><i></i><i></i><i></i></span></span>\'':
        '\'<span class="logo" role="img" aria-label="NOMADE RUN">NOMADE<small>RUN</small><span class="mark" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span></span>\'',
    "'<div class=\"meta\"><span>Apresentação executiva</span><strong>Mês de AAAA</strong></div>'":
        "'<div class=\"meta\"><span>Defesa do PDS</span><strong>Dezembro de 2026</strong><em>UNIFAN · Engenharia de Software<br>Aparecida de Goiânia – GO</em></div>'",
    "'<div class=\"rail-foot\">Nome da apresentação</div>'": "'<div class=\"rail-foot\">NOMADE RUN · Defesa do PDS</div>'",
    "'modelo-referencia.html'": "'NOMADE RUN - Defesa PDS.html'",
    ".who2,.bigc'": ".who2,.bigc,h5,.v,.cite,.tool b,.tool span,td,th,.cap b,.cap span,.mc small,.n2'",
}
for a, b in subs.items():
    assert a in motor, a[:60]
    motor = motor.replace(a, b)

icones = (B / 'icones.html').read_text().replace('</svg>', ICONES_EXTRA + '</svg>', 1)
slides = (B / 'slides.html').read_text()
for k, v in {'TELA_MAPA': tela_mapa(), 'TELA_RESUMO': tela_resumo(), 'TELA_FEED': tela_feed(),
             'TELA_CORRIDA_XL': tela_corrida(), 'RF_TABLE': RF_TABLE}.items():
    slides = slides.replace('{{' + k + '}}', v)
assert '{{' not in slides

css = (B / 'estilo.css').read_text() + (B / 'telas.css').read_text()
css += '\n.rftable{grid-auto-flow:column;grid-template-rows:repeat(9,auto)}\n'

html = f'''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>NOMADE RUN · Defesa do PDS</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@100;200;300;400;500;600;700&display=swap" rel="stylesheet">
<style>
{css}
</style>
</head>
<body>

{icones}
{MAPDEFS}

<div id="viewport">
<div id="deck" role="region" aria-roledescription="apresentação" aria-label="NOMADE RUN · Defesa do PDS">

{slides}

<div id="hud">
  <span id="count" aria-live="polite"></span>
  <span class="hint" id="hint">F · tela cheia</span>
  <button id="edit" aria-label="Editar textos deste slide" title="Editar textos deste slide (E)"><svg class="ic"><use href="#i-pencil"/></svg></button>
  <button id="cancel" aria-label="Cancelar edição" title="Cancelar edição (Esc)" hidden><svg class="ic"><use href="#i-cancel"/></svg></button>
  <button id="prev" aria-label="Slide anterior"><svg class="ic"><use href="#i-arrow-l"/></svg></button>
  <button id="next" aria-label="Próximo slide"><svg class="ic"><use href="#i-arrow"/></svg></button>
</div>
<div id="toast" role="status" aria-live="polite"></div>
<div id="progress"><i></i></div>
</div>
</div>

{motor}
{(B / 'telas.js').read_text()}
</body>
</html>
'''
SAIDA.write_text(html)
print(SAIDA.name, f'{len(html) / 1024:.0f} KB', 'slides:', html.count('<section class="slide'))
