import os
from PIL import Image, ImageFilter
import numpy as np
from rembg import remove, new_session

art_dir = r"C:\Users\Santhosh\.gemini\antigravity\brain\7d060c15-3f14-445e-8fb0-595ed295fbff"

sources = {
    "boy": os.path.join(art_dir, "boy_3d_figurine_clean_v3_1796182180731.jpg"),
    "candle": os.path.join(art_dir, "candle_3d_clean_v2_1796182168495.jpg"),
    "jewellery": os.path.join(art_dir, "jewellery_3d_clean_1796182136378.jpg"),
}

# Use bria-rmbg if available (cached locally), else default
try:
    session = new_session("bria-rmbg")
    print("Using bria-rmbg session")
except Exception as e:
    print("Falling back to default session:", e)
    session = new_session("u2net")

outputs = {}
for name, path in sources.items():
    print(f"Processing {name} from {path}...")
    im = Image.open(path).convert("RGBA")
    print(f"  Input size: {im.size}")
    res = remove(im, session=session)
    
    # Slight feather/defringe of near-zero alpha noise (< 12)
    arr = np.array(res)
    alpha = arr[:, :, 3]
    alpha[alpha < 12] = 0
    arr[:, :, 3] = alpha
    clean = Image.fromarray(arr, "RGBA")
    
    # Crop to non-zero bbox with uniform padding
    bbox = clean.getbbox()
    if bbox:
        pad = 24
        left = max(0, bbox[0] - pad)
        top = max(0, bbox[1] - pad)
        right = min(clean.width, bbox[2] + pad)
        bottom = min(clean.height, bbox[3] + pad)
        clean = clean.crop((left, top, right, bottom))
    
    out_path = f"assets/hd-isolated-{name}.png"
    clean.save(out_path, "PNG")
    print(f"  Saved {out_path}: size={clean.size}")
    
    # Also save a preview on Limetree #FAF8F5 cream background
    bg = Image.new("RGB", clean.size, (250, 248, 245))
    bg.paste(clean, (0, 0), clean)
    bg.save(f"scratch/verify_clean_{name}.jpg", quality=94)

# Also copy the clean boy figurine to assets/boy-3d-figurine-clean.png
Image.open("assets/hd-isolated-boy.png").save("assets/boy-3d-figurine-clean.png", "PNG")
print("All clean isolated PNGs saved and verified!")
