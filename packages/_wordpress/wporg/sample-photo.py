# Sample photos for screenshots.cjs: a drawn sunset (no stock image, nothing
# downloaded), with grain so the JPEG is a realistic ~2 MB.
#   python3 packages/_wordpress/wporg/sample-photo.py  → /tmp/toowl-wporg/photo.jpg, photo2.jpg
import os, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = '/tmp/toowl-wporg'
os.makedirs(OUT, exist_ok=True)
random.seed(3)
W, H = 2400, 1600
im = Image.new('RGB', (W, H))
d = ImageDraw.Draw(im)
for y in range(H):
    t = y / H
    d.line([(0, y), (W, y)], fill=(int(250 - 120 * t), int(170 - 60 * t), int(90 + 110 * t)))
d.ellipse((1500, 380, 1900, 780), fill=(255, 226, 150))
for k, (col, base) in enumerate([((70, 60, 110), 1000), ((45, 40, 80), 1150), ((25, 25, 50), 1300)]):
    pts, x = [(0, H)], 0
    while x <= W:
        pts.append((x, base - random.randint(0, 320 - k * 60)))
        x += random.randint(120, 260)
    pts.append((W, H))
    d.polygon(pts, fill=col)
im = im.filter(ImageFilter.GaussianBlur(1.2))
im.resize((1200, 800)).save(f'{OUT}/photo2.jpg', quality=92)
a = np.asarray(im).astype('int16')
a = np.clip(a + np.random.default_rng(1).normal(0, 6, a.shape), 0, 255).astype('uint8')
Image.fromarray(a).save(f'{OUT}/photo.jpg', quality=98)
