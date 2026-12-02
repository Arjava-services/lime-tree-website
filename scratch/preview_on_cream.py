from PIL import Image

cream_color = (250, 248, 245)

for name in ['hd-isolated-boy', 'hd-isolated-candle', 'hd-isolated-jewellery']:
    im = Image.open(f'assets/{name}.png')
    bg = Image.new('RGB', im.size, cream_color)
    bg.paste(im, (0, 0), im)
    bg.save(f'scratch/{name}_preview.jpg', quality=95)
    print(f"Saved scratch/{name}_preview.jpg ({im.size})")
