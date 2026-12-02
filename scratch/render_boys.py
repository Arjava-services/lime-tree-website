from PIL import Image

im1 = Image.open('assets/floating-boy-model.png')
print("floating-boy-model.png size:", im1.size)

# Let's save a view with white background for inspection
bg = Image.new('RGB', im1.size, (255, 255, 255))
bg.paste(im1, (0, 0), im1)
bg.save('scratch/floating_boy_on_white.jpg')

# Also check isolated-boy-model.png
im2 = Image.open('assets/isolated-boy-model.png')
print("isolated-boy-model.png size:", im2.size)
bg2 = Image.new('RGB', im2.size, (255, 255, 255))
bg2.paste(im2, (0, 0), im2)
bg2.save('scratch/isolated_boy_on_white.jpg')

print("Saved inspection jpgs.")

