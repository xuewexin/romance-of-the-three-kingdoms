import os
from PIL import Image, ImageDraw
import numpy as np

base = 'public/assets/characters'
chars = sorted([d for d in os.listdir(base) if os.path.isdir(os.path.join(base, d)) and d != 'sample'])

print('=== Poses with <15% transparent pixels ===')
for c in chars:
    cdir = os.path.join(base, c)
    bad = []
    for p in ['idle', 'attack', 'defend', 'victory', 'defeat']:
        pp = os.path.join(cdir, f'{p}.png')
        if not os.path.exists(pp):
            bad.append(f'{p}(MISSING)')
            continue
        arr = np.array(Image.open(pp).convert('RGBA'))
        tp = np.sum(arr[:, :, 3] == 0) / (arr.shape[0] * arr.shape[1]) * 100
        if tp < 15.0:
            bad.append(f'{p}({tp:.0f}%)')
    if bad:
        print(f'  {c:16s}: ' + ', '.join(bad))

cols, rows = 6, 5
cw, ch = 200, 260
sheet = Image.new('RGB', (cols * cw, rows * ch), (30, 30, 30))
draw = ImageDraw.Draw(sheet)

for idx, c in enumerate(chars[:30]):
    r, col = divmod(idx, cols)
    x0, y0 = col * cw, r * ch
    for cy in range(y0, y0 + ch - 24, 16):
        for cx in range(x0, x0 + cw, 16):
            color = (70, 70, 70) if ((cx // 16 + cy // 16) % 2 == 0) else (100, 100, 100)
            draw.rectangle([cx, cy, min(cx + 15, x0 + cw - 1), min(cy + 15, y0 + ch - 25)], fill=color)
    p = os.path.join(base, c, 'idle.png')
    if os.path.exists(p):
        im = Image.open(p).convert('RGBA')
        im.thumbnail((cw - 8, ch - 30), Image.Resampling.LANCZOS)
        px = x0 + (cw - im.width) // 2
        py = y0 + (ch - 26 - im.height)
        sheet.paste(im, (px, py), im)
    draw.text((x0 + 6, y0 + ch - 20), c, fill=(255, 220, 100))

sheet.save('raw_assets/audit_contact_sheet.png')
print('Saved raw_assets/audit_contact_sheet.png')
