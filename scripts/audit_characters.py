import os
from PIL import Image
import numpy as np

base = 'public/assets/characters'
chars = sorted([d for d in os.listdir(base) if os.path.isdir(os.path.join(base, d)) and d != 'sample'])

print(f'Total character directories: {len(chars)}')
print(f'{"Character":16s} | {"Size":9s} | {"Trans%":6s} | {"H_Ratio":7s} | {"BotTouch":8s} | {"BotW_Ratio":10s} | {"Distinct":8s} | {"Facing":6s}')
print('-' * 90)

for c in chars:
    cdir = os.path.join(base, c)
    idle_p = os.path.join(cdir, 'idle.png')
    if not os.path.exists(idle_p):
        print(f'{c:16s} | MISSING idle.png')
        continue

    img = Image.open(idle_p).convert('RGBA')
    arr = np.array(img)
    h, w, _ = arr.shape
    alpha = arr[:, :, 3]
    trans_pct = np.sum(alpha == 0) / (h * w) * 100

    y_idx, x_idx = np.where(alpha > 30)
    if len(y_idx) == 0:
        print(f'{c:16s} | EMPTY')
        continue

    y_min, y_max = y_idx.min(), y_idx.max()
    char_h = y_max - y_min + 1
    h_ratio = char_h / h

    bot_slice = alpha[max(0, y_max - 10):y_max + 1, :] > 30
    bot_x = np.where(bot_slice)[1]
    bot_w_ratio = (bot_x.max() - bot_x.min() + 1) / w if len(bot_x) > 0 else 0
    bot_touch = (y_max >= h - 3)

    poses = {}
    for p_name in ['idle', 'attack', 'defend', 'victory', 'defeat']:
        pp = os.path.join(cdir, f'{p_name}.png')
        if os.path.exists(pp):
            poses[p_name] = np.array(Image.open(pp).convert('RGBA').resize((64, 64)))

    distinct_count = 1
    if 'idle' in poses:
        for p_name, p_arr in poses.items():
            if p_name == 'idle':
                continue
            diff = np.abs(poses['idle'].astype(int) - p_arr.astype(int)).mean()
            if diff > 3.0:
                distinct_count += 1

    upper = arr[int(h * 0.12):int(h * 0.45), :, :]
    uy, ux = np.where(upper[:, :, 3] > 30)
    facing = 'RIGHT' if len(ux) > 0 and ux.mean() > w / 2 else 'LEFT'

    print(f'{c:16s} | {w}x{h:4d} | {trans_pct:5.1f}% | {h_ratio:7.2f} | {str(bot_touch):8s} | {bot_w_ratio:10.2f} | {distinct_count}/5      | {facing}')
