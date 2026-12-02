from PIL import Image

im = Image.open('C:/Users/Santhosh/.gemini/antigravity/brain/7d060c15-3f14-445e-8fb0-595ed295fbff/.user_uploaded/media_1795239521340_686a0688.jpg')
print("Size:", im.size)
im.save('scratch/user_prompt2_img.jpg')

