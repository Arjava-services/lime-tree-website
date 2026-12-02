from PIL import Image

im = Image.open('assets/floating-boy-model.png')
# Let's save a clear crop of the boy's chest and face to inspect
w, h = im.size
crop_upper = im.crop((0, 0, w, int(h * 0.5)))
crop_upper.save('scratch/boy_upper.png')

crop_lower = im.crop((0, int(h * 0.45), w, h))
crop_lower.save('scratch/boy_lower.png')

print("Saved upper and lower crops.")
