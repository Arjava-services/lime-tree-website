from PIL import Image
import numpy as np

im = Image.open('assets/hd-isolated-candle.png')
w, h = im.size
print(f"Candle size: {w}x{h}")
arr = np.array(im)

# check bottom 20%
bottom_strip = arr[int(h * 0.8):, :]
mask = bottom_strip[:, :, 3] > 50
print("Bottom non-transparent pixels count:", mask.sum())
print("Average color at bottom:", bottom_strip[mask][:, :3].mean(axis=0))
