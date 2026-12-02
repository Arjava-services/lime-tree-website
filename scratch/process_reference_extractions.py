from PIL import Image

def process(name, out_name):
    im = Image.open(f'scratch/{name}.png')
    bbox = im.getbbox()
    print(f"{name} bbox:", bbox, "size:", im.size)
    
    pad = 12
    w, h = im.size
    crop_box = (
        max(0, bbox[0] - pad),
        max(0, bbox[1] - pad),
        min(w, bbox[2] + pad),
        min(h, bbox[3] + pad)
    )
    cropped = im.crop(crop_box)
    cropped.save(f'assets/{out_name}.png')
    print(f"Saved assets/{out_name}.png with size {cropped.size}")
    
    # Preview on cream
    cream = Image.new('RGB', cropped.size, (250, 248, 245))
    cream.paste(cropped, (0, 0), cropped)
    cream.save(f'scratch/{out_name}_on_cream.jpg')
    print(f"Saved scratch/{out_name}_on_cream.jpg")

process('rembg_green_boy', 'hd-isolated-boy')
process('rembg_green_candle', 'hd-isolated-candle')
process('rembg_green_jewel', 'hd-isolated-jewellery')
