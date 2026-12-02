from PIL import Image

boy1 = Image.open('scratch/rembg_boy.png')
print("Boy1 (from good-vibes-boy-hd) bbox:", boy1.getbbox(), "size:", boy1.size)

boy2 = Image.open('scratch/rembg_green_boy.png')
print("Boy2 (from joined 2k scene) bbox:", boy2.getbbox(), "size:", boy2.size)

# Crop the bottom 150px of each to see the pedestal and shoes
b1_bottom = boy1.crop((boy1.getbbox()[0], boy1.getbbox()[3] - 250, boy1.getbbox()[2], boy1.getbbox()[3]))
b1_bottom.save('scratch/b1_bottom.png')

b2_bottom = boy2.crop((boy2.getbbox()[0], boy2.getbbox()[3] - 150, boy2.getbbox()[2], boy2.getbbox()[3]))
b2_bottom.save('scratch/b2_bottom.png')

print("Saved b1_bottom.png and b2_bottom.png")
