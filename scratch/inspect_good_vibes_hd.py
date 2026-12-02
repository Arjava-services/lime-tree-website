from PIL import Image

im = Image.open('assets/good-vibes-boy-hd.jpg')
print("good-vibes-boy-hd.jpg size:", im.size)
# Sample top-left, bottom-left, top-right, center
w, h = im.size
print("Top-left pixel:", im.getpixel((10, 10)))
print("Bottom-left pixel:", im.getpixel((10, h-10)))
print("Center pixel:", im.getpixel((w//2, h//2)))
print("Feet pixel (w//2, h - 100):", im.getpixel((w//2, h - 100)))
print("Head pixel (w//2, 100):", im.getpixel((w//2, 100)))

