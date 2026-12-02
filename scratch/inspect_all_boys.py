from PIL import Image

boy_files = [
    'assets/good-vibes-boy-hd.jpg',
    'assets/good-vibes-boy-card-full.jpg',
    'assets/floating-boy-model.png',
    'assets/isolated-boy-model.png',
    'assets/hd-visual-clothing-boy.png',
    'assets/hd-pod-clothing-boy.png',
    'C:/Users/Santhosh/.gemini/antigravity/brain/7d060c15-3f14-445e-8fb0-595ed295fbff/.user_uploaded/media_1795187272854_e735b59a.png',
    'C:/Users/Santhosh/.gemini/antigravity/brain/7d060c15-3f14-445e-8fb0-595ed295fbff/.user_uploaded/media_1795239521340_686a0688.jpg'
]

for bf in boy_files:
    try:
        im = Image.open(bf)
        print(f"{bf}: size={im.size}, mode={im.mode}")
    except Exception as e:
        print(f"{bf}: {e}")

