from PIL import Image
import numpy as np

im = Image.open('assets/floating-boy-model.png')
arr = np.array(im)

# Let's see shorts color (y between 0.45*h and 0.65*h)
h, w, _ = arr.shape
shorts_pixels = arr[int(0.5*h):int(0.6*h), int(0.35*w):int(0.65*w)]
# filter non-transparent
mask = shorts_pixels[:, :, 3] > 200
avg_rgb = shorts_pixels[mask][:, :3].mean(axis=0)
print("Shorts average RGB:", avg_rgb)

# Shoes pixels (y between 0.85*h and 0.98*h)
shoes_pixels = arr[int(0.88*h):int(0.98*h), int(0.2*w):int(0.8*w)]
mask_s = shoes_pixels[:, :, 3] > 200
avg_shoes = shoes_pixels[mask_s][:, :3].mean(axis=0)
print("Shoes average RGB:", avg_shoes)

# T-shirt pixels (y between 0.2*h and 0.4*h)
shirt_pixels = arr[int(0.22*h):int(0.4*h), int(0.3*w):int(0.7*w)]
mask_t = shirt_pixels[:, :, 3] > 200
avg_shirt = shirt_pixels[mask_t][:, :3].mean(axis=0)
print("Shirt average RGB:", avg_shirt)
