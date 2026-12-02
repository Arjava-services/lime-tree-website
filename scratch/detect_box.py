from PIL import Image
import numpy as np

# Load user screenshot
im = Image.open('C:/Users/Santhosh/.gemini/antigravity/brain/7d060c15-3f14-445e-8fb0-595ed295fbff/.user_uploaded/media_1795334645514_ed61e18c.jpg')
arr = np.array(im)

# Let's inspect where the brightness changes around the boundary
# Outside: background foliage (darker green/leaves)
# Inside: white container
print("Upper background (y=30, x=512):", arr[30, 512])
print("Header text area (y=80, x=512):", arr[80, 512])
print("Middle stage (y=250, x=512):", arr[250, 512])
print("Left edge (y=250, x=20):", arr[250, 20])
print("Inside left (y=250, x=100):", arr[250, 100])
print("Right edge (y=250, x=1000):", arr[250, 1000])
print("Inside right (y=250, x=900):", arr[250, 900])
print("Bottom edge (y=530, x=512):", arr[530, 512])

# Let's find the bounding box of the rounded white box container in the screenshot:
# A pixel is considered 'inside container' if R>220, G>220, B>200
mask = (arr[:, :, 0] > 215) & (arr[:, :, 1] > 215) & (arr[:, :, 2] > 200)
# Check horizontal projection
y_indices, x_indices = np.where(mask)
print(f"White container roughly bounds: x=[{x_indices.min()}, {x_indices.max()}], y=[{y_indices.min()}, {y_indices.max()}]")
print(f"Image dimensions: width={im.width}, height={im.height}")
