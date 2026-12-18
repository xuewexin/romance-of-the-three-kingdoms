import os
from PIL import Image, ImageOps
import numpy as np
from rembg import remove, new_session

session = new_session("u2net")
base = 'public/assets/characters'

# Category B: full-body characters needing clean rembg background removal
cat_b = ['guo_jia', 'lu_meng', 'lu_xun', 'sun_ce', 'taishi_ci', 'xu_huang', 'zhen_ji', 'zhou_yu']
# Characters among Category A & B whose idle/poses currently face LEFT and must be mirrored to face RIGHT
must_mirror_to_right = {'guo_jia', 'lu_meng', 'lu_xun', 'sun_ce', 'xu_huang', 'zhen_ji', 'zhou_yu', 'yuan_shao', 'yuan_shu'}

for c in cat_b:
    cdir = os.path.join(base, c)
    print(f'[*] Removing dark background with rembg for {c}...')
    for fname in os.listdir(cdir):
        if not fname.endswith('.png') or fname.startswith('spritesheet'):
            continue
        fpath = os.path.join(cdir, fname)
        with Image.open(fpath) as im:
            im_rgba = im.convert('RGBA')
        arr = np.array(im_rgba)
        trans_pct = np.sum(arr[:, :, 3] == 0) / (arr.shape[0] * arr.shape[1])
        if trans_pct < 0.20:
            out_im = remove(im_rgba, session=session)
        else:
            out_im = im_rgba
        if c in must_mirror_to_right:
            out_im = ImageOps.mirror(out_im)
        out_im.save(fpath, 'PNG')
    print(f'  -> Finished {c} (mirrored={c in must_mirror_to_right})')

# Also mirror yuan_shao and yuan_shu so they face RIGHT
for c in ['yuan_shao', 'yuan_shu']:
    cdir = os.path.join(base, c)
    print(f'[*] Mirroring {c} poses to face RIGHT...')
    for fname in os.listdir(cdir):
        if not fname.endswith('.png') or fname.startswith('spritesheet'):
            continue
        fpath = os.path.join(cdir, fname)
        with Image.open(fpath) as im:
            out_im = ImageOps.mirror(im.convert('RGBA'))
        out_im.save(fpath, 'PNG')
    print(f'  -> Finished {c}')

print('[✓] Category A & B cleanup done!')
