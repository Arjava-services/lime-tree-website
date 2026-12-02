from rembg import remove
from PIL import Image

print("Extracting Candle...")
c_in = Image.open('assets/verbena-candle-card-full.jpg')
c_out = remove(c_in)
c_out.save('scratch/rembg_candle.png')
print("Candle done! Non-zero bbox:", c_out.getbbox())

print("Extracting Jewellery...")
j_in = Image.open('assets/jewellery-mannequin-card-full.jpg')
j_out = remove(j_in)
j_out.save('scratch/rembg_jewel.png')
print("Jewellery done! Non-zero bbox:", j_out.getbbox())
