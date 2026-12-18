import os
from collections import defaultdict
from PIL import Image
import numpy as np

src_dir = '三国游戏整合素材库'
files = sorted([f for f in os.listdir(src_dir) if f.lower().endswith(('.jpg', '.png', '.webp'))])
print(f'Total image files in {src_dir}: {len(files)}\n')

groups = defaultdict(list)
for f in files:
    p = os.path.join(src_dir, f)
    with Image.open(p) as im:
        w, h = im.size
        arr = np.array(im.convert('RGB'))
        border = np.concatenate([arr[0, :, :], arr[-1, :, :], arr[:, 0, :], arr[:, -1, :]])
        bg_med = np.median(border, axis=0).astype(int)
    
    # Group key
    prefix = f.split('_-_')[0].replace('【', '').split('_')[0] if '_-_' in f else f.split('_')[0]
    if f.startswith('【'):
        prefix = f.split('_-_')[0].replace('【', '')
    elif '_-_' in f:
        prefix = f.split('_-_')[0]
    elif f.startswith('Zhang_Fei'):
        prefix = 'Zhang_Fei'
    elif f.startswith('Zhuge_Liang'):
        prefix = 'Zhuge_Liang'
    else:
        prefix = 'Misc_UI_BG_VFX'
    groups[prefix].append((f, f'{w}x{h}', tuple(bg_med.tolist())))

for g, items in sorted(groups.items()):
    print(f'=== {g} ({len(items)}) ===')
    for fname, sz, bg in items:
        print(f'  {fname:65s} | {sz:10s} | bg_med={bg}')
