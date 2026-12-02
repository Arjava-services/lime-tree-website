from PIL import Image

for name in ['media_1795398494891_3bdf4d94.jpg', 'media_1795398605406_2120c307.png', 'media_1795402849461_e8b78890.png']:
    path = f'C:/Users/Santhosh/.gemini/antigravity/brain/7d060c15-3f14-445e-8fb0-595ed295fbff/.user_uploaded/{name}'
    try:
        im = Image.open(path)
        print(f"=== {name} ===")
        print(f"Size: {im.size}, Mode: {im.mode}")
    except Exception as e:
        print(f"Error {name}: {e}")

