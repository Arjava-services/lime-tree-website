from PIL import Image
import numpy as np

im = Image.open('assets/good-vibes-boy-hd.jpg')
w, h = im.size
print(f"good-vibes-boy-hd.jpg: {w}x{h}")

# Check background color around corners and edges
arr = np.array(im)
print("Top-left:", arr[10, 10])
print("Top-right:", arr[10, w-10])
print("Left middle (y=h//2, x=20):", arr[h//2, 20])
print("Right middle (y=h//2, x=w-20):", arr[h//2, w-20])

