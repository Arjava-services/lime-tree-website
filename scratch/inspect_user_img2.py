from PIL import Image

im = Image.open('C:/Users/Santhosh/.gemini/antigravity/brain/7d060c15-3f14-445e-8fb0-595ed295fbff/.user_uploaded/media_1795239521340_686a0688.jpg')
print("Dimensions:", im.size)

# Crop the boy in media_1795239521340_686a0688.jpg
# and check if there's text or if it's the boy card
im.save('scratch/user_img2.jpg')
print("Saved scratch/user_img2.jpg")

