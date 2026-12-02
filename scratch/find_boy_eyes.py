from PIL import Image
import numpy as np

# Find exact eye locations in assets/hd-isolated-boy.png (630x1195)
boy = Image.open('assets/hd-isolated-boy.png').convert('RGBA')
w, h = boy.size
arr = np.array(boy)

# Face is roughly top 4%..19% vertically, x 25%..65%
face = boy.crop((int(w*0.25), int(h*0.04), int(w*0.65), int(h*0.19)))
face.save('scratch/boy_face_crop.png')
print(f"Boy size: {w}x{h}, saved boy_face_crop.png ({face.size}) starting at x={int(w*0.25)}, y={int(h*0.04)}")

# Find darkest pupil centers inside eye band (y ~ 8%..13% of h)
y0, y1 = int(h*0.08), int(h*0.13)
x0, x1 = int(w*0.28), int(w*0.62)
band = arr[y0:y1, x0:x1, :3].mean(axis=2)
# Left eye (x 0.30..0.44), Right eye (x 0.45..0.58)
mid = int(w*0.44) - x0
left_min_idx = np.unravel_index(np.argmin(band[:, :mid]), band[:, :mid].shape)
right_min_idx = np.unravel_index(np.argmin(band[:, mid:]), band[:, mid:].shape)

lx, ly = x0 + left_min_idx[1], y0 + left_min_idx[0]
rx, ry = x0 + mid + right_min_idx[1], y0 + right_min_idx[0]
print(f"Left eye dark center: px=({lx}, {ly}) -> ({lx/w*100:.2f}%, {ly/h*100:.2f}%)")
print(f"Right eye dark center: px=({rx}, {ry}) -> ({rx/w*100:.2f}%, {ry/h*100:.2f}%)")

# Sample forehead/cheek skin tone right above eyelids for exact natural eyelid color
skin_l = arr[ly-12:ly-6, lx-6:lx+6, :3].mean(axis=(0,1)).astype(int)
skin_r = arr[ry-12:ry-6, rx-6:rx+6, :3].mean(axis=(0,1)).astype(int)
print(f"Skin above left eye RGB: {skin_l}, right eye RGB: {skin_r}")
