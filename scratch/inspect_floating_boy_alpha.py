from PIL import Image
import numpy as np

im = Image.open('assets/floating-boy-model.png')
w, h = im.size
print(f"floating-boy-model.png: {w}x{h}, mode={im.mode}")
arr = np.array(im)
alpha = arr[:, :, 3]
print(f"Alpha min={alpha.min()}, max={alpha.max()}, mean={alpha.mean()}")

# Let's see non-zero alpha bounds
non_zero = np.where(alpha > 10)
y_min, y_max = non_zero[0].min(), non_zero[0].max()
x_min, x_max = non_zero[1].min(), non_zero[1].max()
print(f"Boy bounds in image: x=[{x_min}, {x_max}], y=[{y_min}, {y_max}]")

# Let's inspect what colors exist inside the boy
center_pixel = arr[h//2, w//2]
print(f"Center pixel: {center_pixel}")
