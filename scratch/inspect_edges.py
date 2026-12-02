from PIL import Image

im = Image.open('C:/Users/Santhosh/.gemini/antigravity/brain/7d060c15-3f14-445e-8fb0-595ed295fbff/.user_uploaded/media_1795334645514_ed61e18c.jpg')
w, h = im.size

# Check horizontal slice across middle (y = h // 4)
for x in range(0, w, 20):
    p = im.getpixel((x, h // 4))
    if x < 150 or x > w - 150:
        print(f"x={x}, y={h//4}: {p}")

print("--- Top to bottom at x=50 ---")
for y in range(0, h, 20):
    p = im.getpixel((50, y))
    print(f"x=50, y={y}: {p}")
