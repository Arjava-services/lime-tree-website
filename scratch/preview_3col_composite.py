from PIL import Image

# Simulate desktop 1200px showcase stage on #FAF8F5 cream
W, H = 1200, 480
canvas = Image.new("RGB", (W, H), (250, 248, 245))

boy = Image.open("assets/hd-isolated-boy.png").convert("RGBA")
candle = Image.open("assets/hd-isolated-candle.png").convert("RGBA")
jewel = Image.open("assets/hd-isolated-jewellery.png").convert("RGBA")

# Scale exactly per CSS rules:
# boy: height=425
bh = 425
bw = int(boy.width * (bh / boy.height))
boy_r = boy.resize((bw, bh), Image.Resampling.LANCZOS)

# candle: width=345, max-height=310
cw = 345
ch = int(candle.height * (cw / candle.width))
if ch > 310:
    ch = 310
    cw = int(candle.width * (ch / candle.height))
candle_r = candle.resize((cw, ch), Image.Resampling.LANCZOS)

# jewel: width=345, max-height=345
jw = 345
jh = int(jewel.height * (jw / jewel.width))
if jh > 345:
    jh = 345
    jw = int(jewel.width * (jh / jewel.height))
jewel_r = jewel.resize((jw, jh), Image.Resampling.LANCZOS)

# 3 equal columns (center at 200, 600, 1000), bottom aligned at y=460
floor_y = 460
canvas.paste(boy_r, (200 - bw // 2, floor_y - bh), boy_r)
canvas.paste(candle_r, (600 - cw // 2, floor_y - ch), candle_r)
canvas.paste(jewel_r, (1000 - jw // 2, floor_y - jh), jewel_r)

canvas.save("scratch/preview_showcase_3col.jpg", quality=94)
print(f"Saved preview_showcase_3col.jpg: boy=({bw}x{bh}), candle=({cw}x{ch}), jewel=({jw}x{jh})")
