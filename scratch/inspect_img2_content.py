from PIL import Image
import numpy as np

im = Image.open('C:/Users/Santhosh/.gemini/antigravity/brain/7d060c15-3f14-445e-8fb0-595ed295fbff/.user_uploaded/media_1795239521340_686a0688.jpg')
w, h = im.size
print(f"Image 2: {w}x{h}")
arr = np.array(im)

# Let's inspect the top-left text area
print("Pixel at (50, 50):", arr[50, 50])
print("Pixel at (50, 80):", arr[80, 50])
print("Pixel at (50, 130):", arr[130, 50])

# Let's inspect background around corners
print("Corner (5, 5):", arr[5, 5])
print("Corner (w-5, 5):", arr[5, w-5])
print("Corner (5, h-5):", arr[h-5, 5])
print("Corner (w-5, h-5):", arr[h-5, w-5])
