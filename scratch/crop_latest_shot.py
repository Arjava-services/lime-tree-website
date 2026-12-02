from PIL import Image

im = Image.open('C:/Users/Santhosh/.gemini/antigravity/brain/7d060c15-3f14-445e-8fb0-595ed295fbff/.user_uploaded/media_1795402849461_e8b78890.png')
print("Screenshot size:", im.size)

# Crop the 3 sections from the user screenshot
w, h = im.size
crop_left = im.crop((0, 0, w//3, h))
crop_left.save('scratch/user_shot_left.jpg')

crop_mid = im.crop((w//3, 0, 2*w//3, h))
crop_mid.save('scratch/user_shot_mid.jpg')

crop_right = im.crop((2*w//3, 0, w, h))
crop_right.save('scratch/user_shot_right.jpg')

print("Saved left, mid, right crops.")

