from PIL import Image

def analyze(path, name):
    im = Image.open(path)
    w, h = im.size
    print(f"\n--- {name} ({w}x{h}, {im.mode}) ---")
    # Sample center, corners
    print("Center pixel:", im.getpixel((w//2, h//2)))
    print("Top-left:", im.getpixel((5, 5)))
    print("Bottom-left:", im.getpixel((5, h-5)))
    print("Top-right:", im.getpixel((w-5, 5)))

upload_dir = 'C:/Users/Santhosh/.gemini/antigravity/brain/7d060c15-3f14-445e-8fb0-595ed295fbff/.user_uploaded'
analyze(f'{upload_dir}/media_1795187272854_e735b59a.png', 'media_1795187272854_e735b59a.png')
analyze(f'{upload_dir}/media_1795239521340_686a0688.jpg', 'media_1795239521340_686a0688.jpg')
analyze(f'{upload_dir}/media_1795398605406_2120c307.png', 'media_1795398605406_2120c307.png')
analyze(f'{upload_dir}/media_1795402849461_e8b78890.png', 'media_1795402849461_e8b78890.png')

