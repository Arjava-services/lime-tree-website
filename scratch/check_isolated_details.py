from PIL import Image

for name in ['hd-isolated-boy.png', 'hd-isolated-candle.png', 'hd-isolated-jewellery.png']:
    im = Image.open(f'assets/{name}')
    print(f"Asset: {name}, Dimensions: {im.size}, Mode: {im.mode}")
