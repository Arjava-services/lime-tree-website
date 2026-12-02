import os
from PIL import Image
from rembg import remove

print("Starting isolation of 3 products using rembg...")

# 1. Boy
print("Processing Boy...")
boy_in = Image.open('assets/good-vibes-boy-hd.jpg')
# To speed up and ensure crispness, we can keep full height or resize slightly to 1200h
w, h = boy_in.size
if h > 1400:
    new_w = int(w * (1400 / h))
    boy_in = boy_in.resize((new_w, 1400), Image.Resampling.LANCZOS)

boy_out = remove(boy_in)
boy_out.save('assets/hd-isolated-boy.png')
print(f"Saved assets/hd-isolated-boy.png ({boy_out.size})")

# 2. Candle
print("Processing Candle...")
candle_in = Image.open('assets/verbena-candle-card-full.jpg')
candle_out = remove(candle_in)
candle_out.save('assets/hd-isolated-candle.png')
print(f"Saved assets/hd-isolated-candle.png ({candle_out.size})")

# 3. Jewellery
print("Processing Jewellery...")
jewel_in = Image.open('assets/jewellery-mannequin-card-full.jpg')
jewel_out = remove(jewel_in)
jewel_out.save('assets/hd-isolated-jewellery.png')
print(f"Saved assets/hd-isolated-jewellery.png ({jewel_out.size})")

print("All 3 products isolated successfully!")
