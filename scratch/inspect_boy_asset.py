from PIL import Image
import numpy as np

im = Image.open('assets/hd-isolated-boy.png')
print("Boy image size:", im.size)
# Check non-zero alpha area
alpha = np.array(im)[:, :, 3]
y_indices, x_indices = np.where(alpha > 20)
print(f"Y range: {y_indices.min()} to {y_indices.max()}")
print(f"X range: {x_indices.min()} to {x_indices.max()}")

# Let's inspect the top (head), middle (torso), bottom (feet and pedestal)
# Top 10%
top_slice = im.crop((x_indices.min(), y_indices.min(), x_indices.max(), y_indices.min() + 200))
print("Top slice size:", top_slice.size)

# Bottom 20%
bottom_slice = im.crop((x_indices.min(), y_indices.max() - 250, x_indices.max(), y_indices.max()))
print("Bottom slice size:", bottom_slice.size)
