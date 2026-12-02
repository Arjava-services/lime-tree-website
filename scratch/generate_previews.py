from PIL import Image

for name in ['hd-isolated-boy.png', 'hd-isolated-candle.png', 'hd-isolated-jewellery.png']:
    im = Image.open(f'assets/{name}')
    bbox = im.getbbox()
    print(f"{name} bbox: {bbox}, size: {im.size}")
    
    # Composite over cream #FAF8F5 to test look
    bg = Image.new('RGB', im.size, (250, 248, 245))
    bg.paste(im, (0, 0), im)
    bg.save(f'scratch/preview_{name.replace(".png", ".jpg")}', quality=92)
print("Preview images saved to scratch/")
