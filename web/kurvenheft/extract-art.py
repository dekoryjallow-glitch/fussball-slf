# Schneidet die Druckmotive aus den Referenzbildern und stellt sie frei (Farbe -> Transparenz, wie GIMP "Color to Alpha").
import sys, numpy as np
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
a = Image.open(f'{src}/referenzen/01-start-spielbogen.png').convert('RGB')
b = Image.open(f'{src}/referenzen/02-kabine-auswertung.png').convert('RGB')
PAPER = (247, 234, 208); GREEN = (9, 59, 20)

def c2a(im, bg, floor=0.10, gain=1.0):
    p = np.asarray(im).astype(np.float32) / 255
    B = np.array(bg, np.float32) / 255
    if bg == PAPER:   # Druckfarbe auf Papier: Rot und Grün senken beide den Grünkanal stark, Papierflecken kaum
        al = np.clip((B[1] - p[..., 1]) / (B[1] - 0.16) * gain, 0, 1)
    else:             # Helles und Rotes auf grünem Knopf: der Rotkanal steigt
        al = np.clip((p[..., 0] - B[0]) / (0.80 - B[0]) * gain, 0, 1)
    al = np.where(al < floor, 0, (al - floor) / (1 - floor))  # Papierstruktur nicht mitnehmen
    safe = np.maximum(al, 1e-4)[..., None]
    C = np.clip((p - (1 - safe) * B) / safe, 0, 1)
    rgba = np.dstack([C, al]) * 255
    return Image.fromarray(rgba.astype(np.uint8), 'RGBA')

jobs = {
  # name: (bild, box, hintergrund, floor, maske)
  'cover':    (a, (14, 124, 604, 812), PAPER, .18, None),
  'terrace':  (b, (18, 108, 612, 552), None, 0, None),
  'cheer':    (b, (1036, 105, 1240, 316), PAPER, .18, None),
  'av1':      (b, (58, 754, 156, 852), None, 0, 'circle'),
  'av2':      (b, (58, 854, 156, 952), None, 0, 'circle'),
  'i-player': (a, (680, 398, 762, 484), PAPER, .2, None),
  'i-club':   (a, (680, 502, 762, 580), PAPER, .2, None),
  'i-stadium':(a, (672, 605, 774, 684), PAPER, .2, None),
  'i-coach':  (a, (672, 700, 764, 786), PAPER, .2, None),
  'i-country':(a, (678, 805, 762, 892), PAPER, .2, None),
  'i-joker':  (a, (674, 905, 756, 988), PAPER, .2, None),
  'i-daily':  (a, (46, 1024, 140, 1106), PAPER, .2, None),
  'i-solo':   (a, (336, 1024, 474, 1106), PAPER, .2, None),
  'i-tempo':  (b, (656, 967, 714, 1014), PAPER, .2, None),
  'whistle':  (a, (680, 1070, 870, 1220), GREEN, .25, None),
  'ball':     (b, (104, 1135, 200, 1234), GREEN, .25, None),
}
for name, (im, box, bg, floor, mask) in jobs.items():
    c = im.crop(box)
    if bg: c = c2a(c, bg, floor)
    else: c = c.convert('RGBA')
    if mask == 'circle':
        m = Image.new('L', c.size, 0)
        from PIL import ImageDraw
        ImageDraw.Draw(m).ellipse((3, 3, c.width - 4, c.height - 4), fill=255)
        c.putalpha(m)
    # Leere Ränder abschneiden
    bb = c.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
    if bb and bg: c = c.crop(bb)
    scale = 2 if name.startswith('i-') or name in ('whistle', 'ball', 'av1', 'av2') else 1
    if scale > 1: c = c.resize((c.width * scale, c.height * scale), Image.LANCZOS)
    c.save(f'{out}/{name}.webp', 'WEBP', quality=86, method=6)
    print(name, c.size)
