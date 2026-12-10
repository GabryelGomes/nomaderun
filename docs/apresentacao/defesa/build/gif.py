"""Junta os quadros exportados por gifs.cjs em GIFs em loop. Uso: python3 build/gif.py <pasta-quadros> <pasta-saida>"""
import sys, pathlib
from PIL import Image
Q, S = map(pathlib.Path, sys.argv[1:3])
DUR = {'corrida': 162, 'resumo': 200, 'feed': 200}
LARG = {'corrida': 360, 'resumo': 300, 'feed': 300}
for nome, ms in DUR.items():
    fs = sorted((Q / nome).glob('*.png'))
    ims = []
    for f in fs:
        im = Image.open(f).convert('RGB')
        w = LARG[nome]
        im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
        ims.append(im.quantize(colors=160, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE))
    d = [ms] * len(ims); d[-1] = 1400
    out = S / f'{nome}.gif'
    ims[0].save(out, save_all=True, append_images=ims[1:], duration=d, loop=0, optimize=True, disposal=1)
    print(out.name, len(ims), 'quadros', f'{out.stat().st_size / 1024:.0f} KB')
