from PIL import Image

# Let's check:
# 1. assets/limetree-showcase-joined-green-2k.jpg (center 33%)
# 2. assets/card-scene-candle.jpg
# 3. assets/3d-product-candle.jpg

src = Image.open('assets/limetree-showcase-joined-green-2k.jpg')
w, h = src.size
print("Stage 2k size:", w, h)
candle_crop = src.crop((int(w * 0.33), 0, int(w * 0.67), h))
candle_crop.save('scratch/green_limetree_candle_raw.jpg')

jewel_crop = src.crop((int(w * 0.65), 0, w, h))
jewel_crop.save('scratch/green_jewel_raw.jpg')

boy_crop = src.crop((0, 0, int(w * 0.35), h))
boy_crop.save('scratch/green_boy_raw.jpg')

print("Saved raw crops from 2k joined scene.")
