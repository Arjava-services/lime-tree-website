from PIL import Image

im = Image.open('C:/Users/Santhosh/.gemini/antigravity/brain/7d060c15-3f14-445e-8fb0-595ed295fbff/.user_uploaded/media_1795334645514_ed61e18c.jpg')
w, h = im.size

# Sample pixels around edges
print("Top-left pixel:", im.getpixel((10, 10)))
print("Top-center pixel:", im.getpixel((w//2, 10)))
print("Left edge (10, h//2):", im.getpixel((10, h//2)))
print("Right edge (w-10, h//2):", im.getpixel((w-10, h//2)))
print("Inside card left (100, h//2):", im.getpixel((100, h//2)))
print("Center (w//2, h//2):", im.getpixel((w//2, h//2)))
