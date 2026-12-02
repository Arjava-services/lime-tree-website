from rembg import remove
from PIL import Image

print("Extracting Green Boy from joined scene...")
gb_in = Image.open('scratch/green_boy_raw.jpg')
gb_out = remove(gb_in)
gb_out.save('scratch/rembg_green_boy.png')
print("Green boy done! bbox:", gb_out.getbbox())

print("Extracting Green Candle from joined scene...")
gc_in = Image.open('scratch/green_limetree_candle_raw.jpg')
gc_out = remove(gc_in)
gc_out.save('scratch/rembg_green_candle.png')
print("Green candle done! bbox:", gc_out.getbbox())

print("Extracting Green Jewel from joined scene...")
gj_in = Image.open('scratch/green_jewel_raw.jpg')
gj_out = remove(gj_in)
gj_out.save('scratch/rembg_green_jewel.png')
print("Green jewel done! bbox:", gj_out.getbbox())
