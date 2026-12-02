from PIL import Image

im = Image.open('assets/hd-pod-clothing-boy.png')
w, h = im.size
print("Top-left pixel:", im.getpixel((10, 10)))
print("Top-right pixel:", im.getpixel((w-10, 10)))
print("Bottom-left pixel:", im.getpixel((10, h-10)))
print("Bottom-right pixel:", im.getpixel((w-10, h-10)))
print("Center pixel:", im.getpixel((w//2, h//2)))

