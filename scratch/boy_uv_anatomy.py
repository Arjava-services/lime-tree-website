from PIL import Image
import numpy as np

im = Image.open('assets/hd-isolated-boy.png').convert('RGBA')
w, h = im.size
arr = np.array(im)
alpha = arr[:, :, 3] > 20
ys, xs = np.where(alpha)
print(f"Size: {w}x{h}")
print(f"Left margin: {xs.min()}px ({xs.min()/w:.3f}), Right margin: {w - 1 - xs.max()}px ({(w-1-xs.max())/w:.3f})")
print(f"Top margin: {ys.min()}px ({ys.min()/h:.3f}), Bottom margin: {h - 1 - ys.max()}px ({(h-1-ys.max())/h:.3f})")

# Also inspect Y bands for key body parts (in WebGL UV where 0=bottom, 1=top)
for name, py in [('head_top', 24), ('eyes', 143), ('chin', 225), ('shoulders', 260), ('elbow_R', 440), ('waist', 520), ('shorts_hem', 745), ('knees', 820), ('ankles', 1005), ('shoes_sole', 1085), ('pedestal_top', 1080), ('pedestal_bot', 1170)]:
    uv_y = 1.0 - (py / h)
    print(f"  {name:14s}: px_y={py:4d} -> uv_y={uv_y:.3f}")
