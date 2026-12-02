from PIL import Image

im = Image.open('C:/Users/Santhosh/.gemini/antigravity/brain/7d060c15-3f14-445e-8fb0-595ed295fbff/.user_uploaded/media_1795398605406_2120c307.png')
print("Size:", im.size, "Mode:", im.mode)
# Check non-transparent bounding box
bbox = im.getbbox()
print("Non-transparent bbox:", bbox)
im.save('scratch/user_png_preview.png')

