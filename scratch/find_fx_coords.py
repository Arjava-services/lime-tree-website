from PIL import Image
import numpy as np

# 1. Candle flame position (brightest warm yellow-white peak near upper center)
candle = Image.open('assets/hd-isolated-candle.png').convert('RGBA')
cw, ch = candle.size
carr = np.array(candle)
# Look in upper half (y < 0.45*ch) where opaque & very bright (R>240, G>230, B>180)
opaque = carr[:, :, 3] > 200
bright = (carr[:, :, 0] > 245) & (carr[:, :, 1] > 235) & (carr[:, :, 2] > 180) & opaque
ys, xs = np.where(bright[:int(ch*0.42), :])
if len(xs) > 0:
    fx = xs.mean() / cw * 100
    fy = ys.mean() / ch * 100
    print(f"Candle ({cw}x{ch}) flame center: left={fx:.1f}%, top={fy:.1f}%")
else:
    print("Candle flame not found via threshold")

# 2. Jewellery emerald positions (strong green where G > R+40 and G > B+20)
jewel = Image.open('assets/hd-isolated-jewellery.png').convert('RGBA')
jw, jh = jewel.size
jarr = np.array(jewel).astype(int)
jop = jarr[:, :, 3] > 200
green = (jarr[:, :, 1] - jarr[:, :, 0] > 45) & (jarr[:, :, 1] - jarr[:, :, 2] > 15) & jop
from scipy import ndimage
labeled, num = ndimage.label(green)
centers = []
for i in range(1, num + 1):
    ys, xs = np.where(labeled == i)
    if len(xs) > 120:
        centers.append((len(xs), xs.mean() / jw * 100, ys.mean() / jh * 100))
centers.sort(reverse=True)
print(f"Jewellery ({jw}x{jh}) top emerald centers:")
for area, cx, cy in centers[:6]:
    print(f"  area={area}: left={cx:.1f}%, top={cy:.1f}%")
