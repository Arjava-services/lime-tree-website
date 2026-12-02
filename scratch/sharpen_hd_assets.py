from PIL import Image, ImageFilter

for name in ['hd-isolated-boy', 'hd-isolated-candle', 'hd-isolated-jewellery']:
    path = f'assets/{name}.png'
    im = Image.open(path)
    w, h = im.size
    # 2x supersampling for high-DPI screens
    up = im.resize((w * 2, h * 2), Image.Resampling.LANCZOS)
    
    # Split alpha and RGB to sharpen RGB without fringing alpha
    r, g, b, a = up.split()
    rgb = Image.merge('RGB', (r, g, b))
    # Subtle unsharp mask on RGB only
    sharpened_rgb = rgb.filter(ImageFilter.UnsharpMask(radius=1.2, percent=110, threshold=2))
    
    # Merge back with original smooth alpha
    sr, sg, sb = sharpened_rgb.split()
    final_im = Image.merge('RGBA', (sr, sg, sb, a))
    final_im.save(path)
    print(f"Upscaled and sharpened {path}: {final_im.size}")
