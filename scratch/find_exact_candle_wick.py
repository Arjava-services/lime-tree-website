from PIL import Image, ImageDraw
import numpy as np

candle = Image.open('assets/hd-isolated-candle.png').convert('RGBA')
w, h = candle.size
arr = np.array(candle)

# Look specifically in the candle center band (x: 45%..60%, y: 3%..28%)
x0, x1 = int(w * 0.45), int(w * 0.60)
y0, y1 = int(h * 0.03), int(h * 0.28)
sub = arr[y0:y1, x0:x1]

# Find the dark brown/black wick stem (low RGB values inside opaque region)
lum = sub[:, :, :3].mean(axis=2)
op = sub[:, :, 3] > 200
dark_wick = (lum < 85) & op
wy, wx = np.where(dark_wick)
if len(wx) > 0:
    wick_x = x0 + wx.mean()
    wick_top_y = y0 + wy.min()
    wick_bot_y = y0 + wy.max()
    print(f"Candle ({w}x{h}) wick: center_x={wick_x:.1f} ({wick_x/w*100:.2f}%), y={wick_top_y}..{wick_bot_y} ({wick_top_y/h*100:.2f}%..{wick_bot_y/h*100:.2f}%)")

# Find the bright flame itself (above wick_top_y: y: 2%..18%, x: 48%..56%)
fx0, fx1 = int(w * 0.48), int(w * 0.56)
fy0, fy1 = int(h * 0.02), int(h * 0.20)
fsub = arr[fy0:fy1, fx0:fx1]
f_bright = (fsub[:, :, 0] > 245) & (fsub[:, :, 1] > 235) & (fsub[:, :, 2] > 180) & (fsub[:, :, 3] > 200)
fys, fxs = np.where(f_bright)
if len(fxs) > 0:
    flame_cx = fx0 + fxs.mean()
    flame_top_y = fy0 + fys.min()
    flame_bot_y = fy0 + fys.max()
    flame_cy = (flame_top_y + flame_bot_y) / 2
    flame_h = flame_bot_y - flame_top_y
    flame_w = fxs.max() - fxs.min()
    print(f"Real Flame bbox: cx={flame_cx:.1f} ({flame_cx/w*100:.2f}%), cy={flame_cy:.1f} ({flame_cy/h*100:.2f}%), top={flame_top_y} ({flame_top_y/h*100:.2f}%), bot={flame_bot_y} ({flame_bot_y/h*100:.2f}%), w={flame_w}, h={flame_h}")

# Draw crosshair preview
prev = Image.new("RGB", (w, h), (250, 248, 245))
prev.paste(candle, (0, 0), candle)
d = ImageDraw.Draw(prev)
d.line((wick_x - 20, flame_cy, wick_x + 20, flame_cy), fill=(0, 255, 0), width=2)
d.line((wick_x, flame_top_y - 10, wick_x, wick_bot_y + 10), fill=(0, 255, 0), width=2)
prev.crop((int(w*0.35), 0, int(w*0.70), int(h*0.35))).save('scratch/candle_wick_verified.png')
