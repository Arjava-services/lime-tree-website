from rembg import remove
from PIL import Image

print("Testing rembg on good-vibes-boy-hd.jpg...")
boy_input = Image.open('assets/good-vibes-boy-hd.jpg')
# Resize to a reasonable high-res size if needed, or process directly
print("Boy size:", boy_input.size)
boy_output = remove(boy_input)
boy_output.save('scratch/rembg_boy.png')
print("Saved scratch/rembg_boy.png! Non-zero bbox:", boy_output.getbbox())
