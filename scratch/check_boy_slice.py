from PIL import Image
import numpy as np

im = Image.open('assets/good-vibes-boy-hd.jpg')
w, h = im.size
print(f"Size: {w}x{h}")

# The boy is in the center
# Let's inspect columns across the width at waist level (y = int(h * 0.45))
for x in range(0, w, 40):
    p = im.getpixel((x, int(h * 0.45)))
    print(f"x={x}, y={int(h*0.45)}: {p}")
