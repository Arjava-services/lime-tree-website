from PIL import Image

im = Image.open('scratch/rembg_boy.png')
print("Size:", im.size, "Mode:", im.mode)
print("Non-zero bbox:", im.getbbox())

# Let's save a preview on cream background #FAF8F5
cream = Image.new('RGB', im.size, (250, 248, 245))
cream.paste(im, (0, 0), im)
cream.save('scratch/rembg_boy_on_cream.jpg')
print("Saved scratch/rembg_boy_on_cream.jpg!")
