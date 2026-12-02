from PIL import Image
import numpy as np

im = Image.open('C:/Users/Santhosh/.gemini/antigravity/brain/7d060c15-3f14-445e-8fb0-595ed295fbff/.user_uploaded/media_1795334645514_ed61e18c.jpg')
arr = np.array(im)

# Let's find where the corners of the white rounded card are:
# At y=50, check x from 0 to 200
for x in range(0, 200, 5):
    print(f"y=50, x={x}: {arr[50, x]}")

print("---")
# At y=200, check x from 0 to 100
for x in range(0, 100, 5):
    print(f"y=200, x={x}: {arr[200, x]}")

print("---")
# At x=80, check y from 0 to 150
for y in range(0, 150, 5):
    print(f"y={y}, x=80: {arr[y, 80]}")
