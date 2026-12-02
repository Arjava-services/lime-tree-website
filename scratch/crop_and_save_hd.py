from PIL import Image

boy = Image.open('scratch/rembg_boy.png')
candle = Image.open('scratch/rembg_candle.png')
jewel = Image.open('scratch/rembg_jewel.png')

print("Boy bbox:", boy.getbbox(), "size:", boy.size)
print("Candle bbox:", candle.getbbox(), "size:", candle.size)
print("Jewel bbox:", jewel.getbbox(), "size:", jewel.size)

# Let's crop each to its non-zero bounding box with a small comfortable margin
def crop_with_padding(im, pad=20):
    bbox = im.getbbox()
    w, h = im.size
    left = max(0, bbox[0] - pad)
    top = max(0, bbox[1] - pad)
    right = min(w, bbox[2] + pad)
    bottom = min(h, bbox[3] + pad)
    return im.crop((left, top, right, bottom))

boy_cropped = crop_with_padding(boy, pad=15)
candle_cropped = crop_with_padding(candle, pad=15)
jewel_cropped = crop_with_padding(jewel, pad=15)

print("Boy cropped:", boy_cropped.size)
print("Candle cropped:", candle_cropped.size)
print("Jewel cropped:", jewel_cropped.size)

# Save to assets/
boy_cropped.save('assets/hd-isolated-boy.png')
candle_cropped.save('assets/hd-isolated-candle.png')
jewel_cropped.save('assets/hd-isolated-jewellery.png')

print("Saved assets/hd-isolated-boy.png, candle, and jewellery!")
