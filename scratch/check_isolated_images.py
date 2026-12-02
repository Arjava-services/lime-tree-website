from PIL import Image
import numpy as np

for name in ['assets/hd-isolated-boy.png', 'assets/hd-isolated-candle.png', 'assets/hd-isolated-jewellery.png']:
    im = Image.open(name)
    arr = np.array(im)
    alpha = arr[:, :, 3]
    print(f"{name}: size={im.size}, mode={im.mode}, opaque_pixels={np.sum(alpha > 10)}, total={alpha.size}, min_alpha={alpha.min()}, max_alpha={alpha.max()}")
