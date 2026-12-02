from PIL import Image, ImageFilter
import numpy as np

# Base stage image
source_path = 'assets/limetree-showcase-joined-green-2k.jpg'
base_img = Image.open(source_path).convert('RGBA')
w, h = base_img.size
print(f"Base image size: {w}x{h}")

# Create seamless panoramic stage mask
# We want 0 alpha at all 4 outer boundaries (x=0, x=w-1, y=0, y=h-1)
# With smooth Hermite / cosine feathering
fx_left = int(w * 0.12)   # 12% width on left edge
fx_right = int(w * 0.12)  # 12% width on right edge
fy_top = int(h * 0.10)    # 10% height on top edge
fy_bottom = int(h * 0.10) # 10% height on bottom edge

alpha_map = np.ones((h, w), dtype=np.float32)

# Left & Right horizontal smoothstep feather
for x in range(fx_left):
    t = x / float(fx_left)
    val = t * t * (3.0 - 2.0 * t)  # smoothstep
    alpha_map[:, x] *= val

for x in range(fx_right):
    t = x / float(fx_right)
    val = t * t * (3.0 - 2.0 * t)
    alpha_map[:, w - 1 - x] *= val

# Top & Bottom vertical smoothstep feather
for y in range(fy_top):
    t = y / float(fy_top)
    val = t * t * (3.0 - 2.0 * t)
    alpha_map[y, :] *= val

for y in range(fy_bottom):
    t = y / float(fy_bottom)
    val = t * t * (3.0 - 2.0 * t)
    alpha_map[h - 1 - y, :] *= val

alpha_uint8 = (alpha_map * 255.0).astype(np.uint8)
mask_img = Image.fromarray(alpha_uint8, mode='L')
# Slight 2px gaussian blur to eliminate any banding
mask_img = mask_img.filter(ImageFilter.GaussianBlur(radius=2))

# Ensure exact 0 alpha at true boundary pixels
mask_arr = np.array(mask_img)
mask_arr[0, :] = 0
mask_arr[-1, :] = 0
mask_arr[:, 0] = 0
mask_arr[:, -1] = 0
final_mask = Image.fromarray(mask_arr, mode='L')

base_img.putalpha(final_mask)
base_img.save('assets/limetree-showcase-seamless-stage.png', 'PNG')
print("Saved assets/limetree-showcase-seamless-stage.png")

# Also composite on page cream #FAF8F5 (250, 248, 245)
cream_bg = Image.new('RGB', (w, h), (250, 248, 245))
cream_bg.paste(base_img, (0, 0), base_img)
cream_bg.save('assets/limetree-showcase-seamless-stage.jpg', 'JPEG', quality=95)
print("Saved assets/limetree-showcase-seamless-stage.jpg")

# Now create the 3 mobile images, each feathered smoothly on ALL 4 sides
# Crop 3 slices from base_img (RGBA with stage content)
slice_w = w // 3
slices = [
    ("mobile-seamless-boy.png", 0, slice_w),
    ("mobile-seamless-candle.png", slice_w, 2 * slice_w),
    ("mobile-seamless-jewel.png", 2 * slice_w, w)
]

for filename, start_x, end_x in slices:
    # Use unfeathered base for mobile slice to feather cleanly on mobile bounds
    raw_slice = Image.open(source_path).crop((start_x, 0, end_x, h)).convert('RGBA')
    sw, sh = raw_slice.size
    
    # 4-side feathering for each mobile slice
    m_alpha = np.ones((sh, sw), dtype=np.float32)
    m_fx = int(sw * 0.14) # 14% on left and right
    m_fy = int(sh * 0.10) # 10% on top and bottom
    
    for x in range(m_fx):
        t = x / float(m_fx)
        v = t * t * (3.0 - 2.0 * t)
        m_alpha[:, x] *= v
        m_alpha[:, sw - 1 - x] *= v
        
    for y in range(m_fy):
        t = y / float(m_fy)
        v = t * t * (3.0 - 2.0 * t)
        m_alpha[y, :] *= v
        m_alpha[sh - 1 - y, :] *= v
        
    m_mask = Image.fromarray((m_alpha * 255.0).astype(np.uint8), mode='L')
    m_mask = m_mask.filter(ImageFilter.GaussianBlur(radius=2))
    m_mask_arr = np.array(m_mask)
    m_mask_arr[0, :] = 0
    m_mask_arr[-1, :] = 0
    m_mask_arr[:, 0] = 0
    m_mask_arr[:, -1] = 0
    
    raw_slice.putalpha(Image.fromarray(m_mask_arr, mode='L'))
    raw_slice.save(f'assets/{filename}', 'PNG')
    print(f"Saved assets/{filename} with 4-side smooth feathering (sw={sw}, sh={sh})")
