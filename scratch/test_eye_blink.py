import numpy as np
from PIL import Image

boy = Image.open('assets/hd-isolated-boy.png').convert('RGBA')
w, h = boy.size
arr = np.array(boy).astype(np.float32)

# Test half-blink (0.6) and full blink (1.0)
for blink_val, label in [(0.65, 'half'), (1.0, 'full')]:
    out = arr.copy()
    # Normalized UV grid (v=1 top, v=0 bottom)
    xs = np.linspace(0, 1, w)
    ys = np.linspace(1, 0, h)
    U, V = np.meshgrid(xs, ys)
    
    eyes = [
        (0.3619, 1.0 - 0.1213, 0.021, 0.0062),
        (0.4444, 1.0 - 0.1180, 0.021, 0.0062),
    ]
    
    for ex, ey, rx, ry in eyes:
        dx = (U - ex) / rx
        dy = (V - ey) / ry
        dist = np.sqrt(dx*dx + dy*dy)
        # Eye ellipse mask (soft edge)
        in_eye = np.clip((1.0 - dist) * 4.0, 0.0, 1.0)
        # Eyelid descends from top (+1.0) down to (-1.0) as blink_val goes 0 -> 1
        lid_bottom = 1.0 - 2.05 * blink_val
        above_lid = np.clip((dy - lid_bottom) * 3.5, 0.0, 1.0)
        lid_mask = in_eye * above_lid
        
        # Sample real eyelid skin just above the eye center
        sy = int((1.0 - (ey + ry * 1.15)) * h)
        skin_row = arr[sy, :, :3]
        # Subtle lash edge near lid_bottom
        lash_band = np.exp(-((dy - lid_bottom) / 0.22) ** 2) * in_eye * (0.45 * blink_val)
        
        for c in range(3):
            target_col = skin_row[np.clip((U * w).astype(int), 0, w-1), c] * (1.0 - lash_band)
            out[:, :, c] = out[:, :, c] * (1.0 - lid_mask) + target_col * lid_mask
            
    crop = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).crop((157, 47, 157+252, 47+180))
    crop.save(f'scratch/test_blink_{label}.png')
print("Saved scratch/test_blink_half.png and scratch/test_blink_full.png")
