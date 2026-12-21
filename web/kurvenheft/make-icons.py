# Erzeugt App-Icon, maskierbares Icon und iOS-Startbilder aus dem Heftumschlag (web/kurvenheft/art/cover.webp).
# Aufruf im Projektstamm: python3 web/kurvenheft/make-icons.py [--app]
import random
from PIL import Image, ImageFilter
PAPER = (248, 236, 208); DESK = (230, 217, 184); GREEN = (6, 56, 32)
cover = Image.open('web/kurvenheft/art/cover.webp').convert('RGBA')

def paper(w, h, seed=3, flat=False):
    if flat:
        return Image.new('RGB', (w, h), PAPER)
    base = Image.new('RGB', (w, h), PAPER)
    random.seed(seed)
    noise = Image.effect_noise((max(64, w // 4), max(64, h // 4)), 18).resize((w, h), Image.BICUBIC).filter(ImageFilter.GaussianBlur(2))
    tint = Image.new('RGB', (w, h), (214, 196, 158))
    return Image.composite(base, tint, noise.point(lambda v: 205 + (v - 128) // 4))

def icon(size, fill, rounded=False):
    im = paper(size, size)
    # Ausschnitt: Torwart, Ball und Schriftzug, quadratisch
    c = cover.crop((0, 40, 590, 688))
    s = fill * size / max(c.size)
    c = c.resize((int(c.width * s), int(c.height * s)), Image.LANCZOS)
    im.paste(c, ((size - c.width) // 2, (size - c.height) // 2 + int(size * .01)), c)
    return im

import sys
if '--app' in sys.argv: icon(1024, 0.92).save('app/assets/icon-only.png', optimize=True)  # iOS-Icon, danach im Ordner app: npm run assets
icon(512, 0.92).save('web/pwa/icon-512.png', optimize=True)
icon(192, 0.92).save('web/pwa/icon-192.png', optimize=True)
icon(180, 0.92).save('web/pwa/apple-touch-icon.png', optimize=True)
icon(512, 0.78).save('web/pwa/icon-maskable-512.png', optimize=True)

# iOS-Startbilder (Breite, Höhe in Pixeln, Gerätepunkte, Pixeldichte)
SPLASH = [(1320, 2868, 440, 956, 3), (1206, 2622, 402, 874, 3), (1290, 2796, 430, 932, 3), (1179, 2556, 393, 852, 3), (1284, 2778, 428, 926, 3),
          (1170, 2532, 390, 844, 3), (1125, 2436, 375, 812, 3), (1242, 2688, 414, 896, 3), (828, 1792, 414, 896, 2), (750, 1334, 375, 667, 2), (1242, 2208, 414, 736, 3)]
links = []
for (w, h, pw, ph, r) in SPLASH:
    im = paper(w, h, flat=True)
    cw = int(w * 0.72); s = cw / cover.width
    c = cover.resize((cw, int(cover.height * s)), Image.LANCZOS)
    im.paste(c, ((w - c.width) // 2, int(h * 0.42 - c.height / 2)), c)
    name = f'splash-{w}x{h}.png'
    im.quantize(colors=48, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.FLOYDSTEINBERG).save('web/pwa/' + name, optimize=True)
    links.append(f'<link rel="apple-touch-startup-image" media="(device-width: {pw}px) and (device-height: {ph}px) and (-webkit-device-pixel-ratio: {r}) and (orientation: portrait)" href="pwa/{name}">')
open('web/pwa/startup-links.html', 'w').write('\n'.join(links) + '\n')
print('ok', len(links))
