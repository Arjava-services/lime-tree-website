from PIL import Image
import numpy as np

im = Image.open(r"C:\Users\Santhosh\.gemini\antigravity\brain\7d060c15-3f14-445e-8fb0-595ed295fbff\.user_uploaded\media_1795402849461_e8b78890.png")
print("User screenshot size:", im.size)
# Sample colors across horizontal line at y = 150
arr = np.array(im)
print("Color at top left (10, 10):", arr[10, 10])
print("Color at center (512, 150):", arr[150, 512])
print("Color between columns (320, 150):", arr[150, 320])
print("Color between columns (680, 150):", arr[150, 680])
