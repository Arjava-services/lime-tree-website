from PIL import Image, ImageDraw
import numpy as np

boy = Image.open('assets/hd-isolated-boy.png').convert('RGBA')
w, h = boy.size
arr = np.array(boy)

# Search narrower center face bands:
# Left eye: x in [210, 245], y in [135, 165]
# Right eye: x in [268, 302], y in [130, 160]
l_patch = arr[135:165, 210:245, :3].mean(axis=2)
r_patch = arr[130:160, 268:302, :3].mean(axis=2)

ly_rel, lx_rel = np.unravel_index(np.argmin(l_patch), l_patch.shape)
ry_rel, rx_rel = np.unravel_index(np.argmin(r_patch), r_patch.shape)

lx, ly = 210 + lx_rel, 135 + ly_rel
rx, ry = 268 + rx_rel, 130 + ry_rel

print(f"Left eye center: px=({lx}, {ly}) -> ({lx/w*100:.2f}%, {ly/h*100:.2f}%)")
print(f"Right eye center: px=({rx}, {ry}) -> ({rx/w*100:.2f}%, {ry/h*100:.2f}%)")

# Sample skin right above eyelid crease
l_skin = arr[ly-8:ly-4, lx-4:lx+4, :3].mean(axis=(0,1)).astype(int)
r_skin = arr[ry-8:ry-4, rx-4:rx+4, :3].mean(axis=(0,1)).astype(int)
print(f"Eyelid skin L={l_skin.tolist()}, R={r_skin.tolist()}")

# Draw test crosshairs on crop to verify visually
crop = boy.crop((157, 47, 157+252, 47+180)).convert('RGB')
d = ImageDraw.Draw(crop)
cx1, cy1 = lx - 157, ly - 47
cx2, cy2 = rx - 157, ry - 47
d.ellipse((cx1-14, cy1-7, cx1+14, cy1+7), outline=(0, 255, 0), width=1)
d.ellipse((cx2-14, cy2-7, cx2+14, cy2+7), outline=(0, 255, 0), width=1)
crop.save('scratch/boy_eyes_verified.png')
