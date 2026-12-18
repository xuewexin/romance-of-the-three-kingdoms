import os
from PIL import Image, ImageDraw

base = 'public/assets/characters'
chars = [
    'diao_chan', 'ganning', 'guanyu', 'yuan_shao', 'yuan_shu', 'zhugeliang',
    'guo_jia', 'lu_meng', 'lu_xun', 'sun_ce', 'taishi_ci', 'xu_huang', 'zhen_ji', 'zhou_yu'
]

cols, rows = 7, 2
cw, ch = 200, 260
sheet = Image.new('RGB', (cols * cw, rows * ch), (30, 30, 30))
draw = ImageDraw.Draw(sheet)

for idx, c in enumerate(chars):
    r, col = divmod(idx, cols)
    x0, y0 = col * cw, r * ch
    for cy in range(y0, y0 + ch - 24, 16):
        for cx in range(x0, x0 + cw, 16):
            color = (70, 70, 70) if ((cx // 16 + cy // 16) % 2 == 0) else (100, 100, 100)
            draw.rectangle([cx, cy, min(cx + 15, x0 + cw - 1), min(cy + 15, y0 + ch - 25)], fill=color)
    p = os.path.join(base, c, 'attack.png')
    if os.path.exists(p):
        im = Image.open(p).convert('RGBA')
        im.thumbnail((cw - 8, ch - 30), Image.Resampling.LANCZOS)
        px = x0 + (cw - im.width) // 2
        py = y0 + (ch - 26 - im.height)
        sheet.paste(im, (px, py), im)
    draw.text((x0 + 6, y0 + ch - 20), c + ' (atk)', fill=(255, 220, 100))

sheet.save('raw_assets/audit_attack_sheet.png')
print('Saved raw_assets/audit_attack_sheet.png')
