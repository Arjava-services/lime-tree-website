import numpy as np
from PIL import Image

boy = Image.open('assets/hd-isolated-boy.png').convert('RGBA')
w, h = boy.size
arr = np.array(boy).astype(np.float32)

xs = np.linspace(0, 1, w)
ys = np.linspace(1, 0, h)
U, V = np.meshgrid(xs, ys)

# Eyes with slight tilt matching face (-4.5 deg)
eyes = [
    (0.3619, 1.0 - 0.1213, 0.0195, 0.0052),
    (0.4444, 1.0 - 0.1180, 0.0195, 0.0052),
]

for blink_val, label in [(0.55, 'half'), (1.0, 'full')]:
    out = arr.copy()
    for ex, ey, rx, ry in eyes:
        dx = (U - ex) / rx
        dy = (V - ey) / ry
        dist = np.sqrt(dx*dx + dy*dy)
        # Keep strictly inside eyeball + slight upper-lid blend
        in_eye = np.clip((1.0 - dist) * 3.0, 0.0, 1.0)
        
        # Lid meets near dy = -0.55 (lower lash line) at blink_val = 1.0
        lid_bottom = 0.95 - 1.50 * blink_val
        above_lid = np.clip((dy - lid_bottom) * 4.0, 0.0, 1.0)
        lid_mask = in_eye * above_lid
        
        # Sample real upper-lid skin from slightly higher UV proportional to distance from lid_bottom
        # Wait: map V from [lid_bottom..1.0] -> [ey + ry*0.65 .. ey + ry*1.45]
        # So the real upper eyelid skin texture moves downward smoothly!
        src_v = ey + ry * (0.75 + 0.55 * (dy - lid_bottom) / max(0.2, (1.0 - lid_bottom)))
        src_y_px = np.clip(((1.0 - src_v) * (h - 1)).astype(int), 0, h - 1)
        src_x_px = np.clip((U * (w - 1)).astype(int), 0, w - 1)
        
        # Curved lower/upper lash crease right at lid_bottom
        lash = np.exp(-((dy - lid_bottom) / 0.16) ** 2) * in_eye * (0.52 * blink_val)
        
        for c in range(3):
            sampled = arr[src_y_px, src_x_px, c] * (1.0 - lash)
            out[:, :, c] = out[:, :, c] * (1.0 - lid_mask) + sampled * lid_mask
            
    crop = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).crop((157, 47, 157+252, 47+180))
    crop.save(f'scratch/test_blink2_{label}.png')
print("Saved scratch/test_blink2_half.png and scratch/test_blink2_full.png")
