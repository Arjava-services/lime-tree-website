from PIL import Image, ImageDraw
import numpy as np

jewel = Image.open('assets/hd-isolated-jewellery.png').convert('RGBA')
jw, jh = jewel.size
bg = Image.new("RGB", (jw, jh), (250, 248, 245))
bg.paste(jewel, (0, 0), jewel)
d = ImageDraw.Draw(bg)

stars = [
    (47.9, 34.2),
    (47.8, 48.1),
    (81.8, 56.6),
    (57.8, 31.5),
    (37.8, 31.6),
]
for lx, ty in stars:
    px, py = lx / 100 * jw, ty / 100 * jh
    d.line((px-14, py, px+14, py), fill=(255, 0, 0), width=2)
    d.line((px, py-14, px, py+14), fill=(255, 0, 0), width=2)

bg.save('scratch/jewel_stars_verified.png')
