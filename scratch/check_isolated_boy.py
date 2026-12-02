from PIL import Image

for name in ['assets/floating-boy-model.png', 'assets/isolated-boy-model.png']:
    im = Image.open(name)
    w, h = im.size
    print(f"=== {name} ({w}x{h}) ===")
    print("Top-left:", im.getpixel((5, 5)))
    print("Corner (0, 0):", im.getpixel((0, 0)))
    # Sample a pixel inside the boy (e.g. y = h//2)
    print("Boy body center:", im.getpixel((w//2, h//2)))

