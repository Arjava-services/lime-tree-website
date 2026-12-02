from PIL import Image

for f in ['media_1795239521340_686a0688.jpg', 'media_1795239535960_cab64b5f.jpg', 'media_1795402849461_e8b78890.png', 'media_1795248960909_86b5326b.jpg']:
    path = rf"C:\Users\Santhosh\.gemini\antigravity\brain\7d060c15-3f14-445e-8fb0-595ed295fbff\.user_uploaded\{f}"
    im = Image.open(path)
    print(f, im.size, im.mode)
