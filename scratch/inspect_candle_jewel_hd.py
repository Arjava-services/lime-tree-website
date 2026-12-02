from PIL import Image

for name in ['assets/verbena-candle-card-full.jpg', 'assets/jewellery-mannequin-card-full.jpg']:
    im = Image.open(name)
    print(f"{name}: size={im.size}, mode={im.mode}")
    w, h = im.size
    print("  center:", im.getpixel((w//2, h//2)))
    print("  top-left:", im.getpixel((10, 10)))

