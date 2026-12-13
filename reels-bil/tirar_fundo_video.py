#!/usr/bin/env python3
"""Tira o fundo de um clipe do Bil, quadro a quadro (para usar em 'bil_video').

Uso:  python3 tirar_fundo_video.py mascote/ia/bil_abertura.mp4
Gera a pasta mascote/ia/bil_abertura_quadros/ com PNGs transparentes (30 por segundo).
Precisa de: pip install "rembg[cpu]"
"""
import os, subprocess, sys, glob
from PIL import Image
from rembg import remove, new_session

AQUI = os.path.dirname(os.path.abspath(__file__))
video = os.path.join(AQUI, sys.argv[1])
pasta = os.path.splitext(video)[0] + "_quadros"
tmp = pasta + "_tmp"
os.makedirs(pasta, exist_ok=True); os.makedirs(tmp, exist_ok=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", video, "-vf", "fps=30", os.path.join(tmp, "%04d.png")], check=True)
sess = new_session("isnet-general-use")
quadros = sorted(glob.glob(os.path.join(tmp, "*.png")))
for i, q in enumerate(quadros):
    out = os.path.join(pasta, os.path.basename(q))
    if not os.path.exists(out):
        remove(Image.open(q).convert("RGB"), session=sess, post_process_mask=True).save(out)
    if i % 30 == 0:
        print(f"  {i}/{len(quadros)}")
    os.remove(q)
os.rmdir(tmp)
print("Pronto:", os.path.relpath(pasta, AQUI))
