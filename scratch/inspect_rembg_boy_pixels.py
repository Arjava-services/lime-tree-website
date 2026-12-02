from PIL import Image

im = Image.open('scratch/rembg_boy.png')
w, h = im.size
print("Corner (0, 0) alpha:", im.getpixel((0, 0))[3])
print("Top-left (50, 50) alpha:", im.getpixel((50, 50))[3])
print("Boy head (w//2, 200) alpha & RGB:", im.getpixel((w//2, 200)))
print("Boy chest (w//2, 600) alpha & RGB:", im.getpixel((w//2, 600)))
print("Boy shorts (w//2, 1000) alpha & RGB:", im.getpixel((w//2, 1000)))
print("Boy shoes (w//2, 1600) alpha & RGB:", im.getpixel((w//2, 1600)))
print("Pedestal (w//2, 1800) alpha & RGB:", im.getpixel((w//2, 1800)))
