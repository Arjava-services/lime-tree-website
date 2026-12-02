import os
from PIL import Image

upload_dir = 'C:/Users/Santhosh/.gemini/antigravity/brain/7d060c15-3f14-445e-8fb0-595ed295fbff/.user_uploaded'
files = sorted(os.listdir(upload_dir))
for f in files:
    fp = os.path.join(upload_dir, f)
    try:
        im = Image.open(fp)
        print(f"{f}: format={im.format}, size={im.size}")
    except Exception as e:
        print(f"{f}: error={e}")

