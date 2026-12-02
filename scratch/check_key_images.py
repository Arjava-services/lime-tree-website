from PIL import Image

images_to_check = [
    'media_1795187272854_e735b59a.png',
    'media_1795187272927_e759b654.jpg',
    'media_1795187272933_10cd5da0.png',
    'media_1795239521340_686a0688.jpg',
    'media_1795239535960_cab64b5f.jpg',
    'media_1795241110895_1f065feb.jpg',
    'media_1795241125255_913dee44.jpg',
    'media_1795398605406_2120c307.png',
    'media_1795402849461_e8b78890.png'
]

upload_dir = 'C:/Users/Santhosh/.gemini/antigravity/brain/7d060c15-3f14-445e-8fb0-595ed295fbff/.user_uploaded'

for name in images_to_check:
    fp = f"{upload_dir}/{name}"
    try:
        im = Image.open(fp)
        print(f"=== {name} ===")
        print(f"Size: {im.size}, Mode: {im.mode}")
    except Exception as e:
        print(f"{name}: {e}")

