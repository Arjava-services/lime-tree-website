import os
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
from rembg import remove, new_session

art_dir = r"C:\Users\Santhosh\.gemini\antigravity\brain\7d060c15-3f14-445e-8fb0-595ed295fbff"
src_path = os.path.join(art_dir, "boy_3d_figurine_clean_v3_1796182180731.jpg")

orig = Image.open(src_path).convert("RGB")
arr = np.array(orig)
h, w, _ = arr.shape

# Flood fill from ALL image borders where pixel is white-ish (>= 245)
is_near_white = (arr[:, :, 0] >= 245) & (arr[:, :, 1] >= 245) & (arr[:, :, 2] >= 245)
seed = np.zeros((h, w), dtype=bool)
seed[0, :] = is_near_white[0, :]
seed[-1, :] = is_near_white[-1, :]
seed[:, 0] = is_near_white[:, 0]
seed[:, -1] = is_near_white[:, -1]

bg_mask = ndimage.binary_propagation(seed, mask=is_near_white)
fg_mask = (~bg_mask).astype(np.uint8) * 255
fg_smooth = np.array(Image.fromarray(fg_mask, "L").filter(ImageFilter.GaussianBlur(radius=0.8)))

session = new_session("bria-rmbg")
rembg_res = remove(orig.convert("RGBA"), session=session)
rembg_alpha = np.array(rembg_res)[:, :, 3]

# Find where the pedestal starts (bottom ~115px of image)
# Between his ankles (y=1020..1075), rembg_alpha already cleanly cuts out the background!
# So only restore the pedestal below y >= 1072!
combined_alpha = rembg_alpha.copy()
combined_alpha[1072:, :] = np.maximum(rembg_alpha[1072:, :], fg_smooth[1072:, :])
# For y < 1072, NEVER restore background where rembg_alpha == 0
# Also ensure the border bg_mask is strictly transparent everywhere
combined_alpha[bg_mask] = 0

# Keep main connected component
labeled, num = ndimage.label(combined_alpha > 15)
if num > 0:
    sizes = ndimage.sum(combined_alpha > 15, labeled, range(1, num + 1))
    max_label = np.argmax(sizes) + 1
    clean_mask = ndimage.binary_dilation(labeled == max_label, iterations=1)
    combined_alpha[~clean_mask] = 0

out_arr = np.dstack([arr, combined_alpha])
out_im = Image.fromarray(out_arr, "RGBA")

bbox = out_im.getbbox()
if bbox:
    pad = 24
    out_im = out_im.crop((max(0, bbox[0]-pad), max(0, bbox[1]-pad), min(w, bbox[2]+pad), min(h, bbox[3]+pad)))

out_im.save("assets/hd-isolated-boy.png", "PNG")
out_im.save("assets/boy-3d-figurine-clean.png", "PNG")
print("Saved fixed assets/hd-isolated-boy.png size:", out_im.size)

bg_cream = Image.new("RGB", out_im.size, (250, 248, 245))
bg_cream.paste(out_im, (0, 0), out_im)
bg_cream.save("scratch/verify_clean_boy.jpg", quality=94)

bg_dark = Image.new("RGB", out_im.size, (54, 56, 59))
bg_dark.paste(out_im, (0, 0), out_im)
bg_dark.save("scratch/verify_clean_boy_dark.jpg", quality=94)
