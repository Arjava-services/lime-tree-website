from PIL import Image

def info(path):
    im = Image.open(path)
    print(f"{path}: size={im.size}, mode={im.mode}")
    if im.mode == 'RGBA':
        bbox = im.getbbox()
        print(f"  non-zero bbox: {bbox}")

info('assets/isolated-boy-model.png')
info('assets/floating-boy-model.png')
info('assets/hd-pod-clothing-boy.png')
info('assets/hd-pod-home-candle.png')
info('assets/hd-pod-jewellery-earkart.png')
info('assets/product-candle-pedestal.png')
info('assets/product-jewellery-pedestal.png')

