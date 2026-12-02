from PIL import Image

im1 = Image.open('scratch/floating_boy_on_white.jpg')
# check chest area for text/color (e.g. y = int(im1.height * 0.35), x = im1.width//2)
print("Chest area pixel in floating boy:", im1.getpixel((im1.width//2, int(im1.height * 0.35))))
# check shorts area (y = int(im1.height * 0.55), x = im1.width//2)
print("Shorts area pixel in floating boy:", im1.getpixel((im1.width//2, int(im1.height * 0.55))))
# check shoes area (y = int(im1.height * 0.95), x = im1.width//2)
print("Shoes area pixel in floating boy:", im1.getpixel((im1.width//2, int(im1.height * 0.95))))

im2 = Image.open('scratch/isolated_boy_on_white.jpg')
print("Chest area pixel in isolated boy:", im2.getpixel((im2.width//2, int(im2.height * 0.35))))
print("Shorts area pixel in isolated boy:", im2.getpixel((im2.width//2, int(im2.height * 0.55))))

