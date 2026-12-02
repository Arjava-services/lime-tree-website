from PIL import Image

b1 = Image.open('scratch/b1_bottom.png')
print("b1 size:", b1.size)
# check alpha at bottom 20 rows
w, h = b1.size
bottom_alphas = [b1.getpixel((x, h - 5))[3] for x in range(0, w, 20)]
print("b1 bottom alphas:", bottom_alphas)

b2 = Image.open('scratch/b2_bottom.png')
print("b2 size:", b2.size)
w2, h2 = b2.size
bottom_alphas2 = [b2.getpixel((x, h2 - 5))[3] for x in range(0, w2, 20)]
print("b2 bottom alphas:", bottom_alphas2)
