"""Junta as prévias (previa/s*.png) em um PDF de backup. Uso: python3 build/pdf.py"""
import glob, pathlib
from PIL import Image
D = pathlib.Path(__file__).resolve().parent.parent
ims = [Image.open(f).convert('RGB') for f in sorted(glob.glob(str(D / 'previa/s*.png')))]
out = D / 'NOMADE RUN - Defesa PDS (backup).pdf'
ims[0].save(out, save_all=True, append_images=ims[1:], resolution=150, quality=88)
print(out.name, len(ims), 'páginas')
