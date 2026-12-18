#!/usr/bin/env python3
"""
scripts/slice_all_components.py
Crops & converts components from:
- Three_Kingdoms_game_level_UI_c70d0d7b.jpg (fortresses/nodes, flags, medallions, stars)
- 游戏特效组件素材图_9e0545d5.jpg (sparks, aura rings, elemental whirls)
- Three_kingdoms_game_UI_elements_12d05e44.jpg (silk banners, gold medals)
"""

import os
import cv2
import numpy as np
from PIL import Image

SRC_DIR = '三国游戏整合素材库'
UI_OUT = 'public/assets/ui'
VFX_OUT = 'public/assets/vfx'
os.makedirs(UI_OUT, exist_ok=True)
os.makedirs(VFX_OUT, exist_ok=True)


def load_rgb(fname):
    p = os.path.join(SRC_DIR, fname)
    with Image.open(p) as im:
        return np.array(im.convert('RGB'))


def cutout_cell_dark(rgb_crop, bg_thresh=34):
    """Flood-fill dark studio background from cell borders -> clean RGBA cutout."""
    h, w, _ = rgb_crop.shape
    luma = 0.299 * rgb_crop[:, :, 0] + 0.587 * rgb_crop[:, :, 1] + 0.114 * rgb_crop[:, :, 2]
    dark = (luma < bg_thresh).astype(np.uint8)
    ff = np.zeros((h + 2, w + 2), dtype=np.uint8)
    for x in range(0, w, max(1, w // 12)):
        if dark[0, x] == 1:
            cv2.floodFill(dark, ff, (x, 0), 2)
        if dark[h - 1, x] == 1:
            cv2.floodFill(dark, ff, (x, h - 1), 2)
    for y in range(0, h, max(1, h // 12)):
        if dark[y, 0] == 1:
            cv2.floodFill(dark, ff, (0, y), 2)
        if dark[y, w - 1] == 1:
            cv2.floodFill(dark, ff, (w - 1, y), 2)
    alpha = np.where(dark == 2, 0, 255).astype(np.uint8)
    alpha = cv2.GaussianBlur(alpha, (3, 3), 0)
    rgba = np.dstack([rgb_crop, alpha])
    ys, xs = np.where(alpha > 20)
    im = Image.fromarray(rgba, mode='RGBA')
    if len(ys) > 0:
        im = im.crop((int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1))
    return im


def luma_alpha_crop(rgb_crop):
    rgb = rgb_crop.astype(np.float32)
    alpha = np.clip((rgb.max(axis=2) - 10.0) / 135.0, 0.0, 1.0) ** 0.75 * 255.0
    rgba = np.dstack([np.clip(rgb, 0, 255), alpha]).astype(np.uint8)
    ys, xs = np.where(alpha > 16)
    im = Image.fromarray(rgba, mode='RGBA')
    if len(ys) > 0:
        im = im.crop((int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1))
    return im


# 1. Slice Three_Kingdoms_game_level_UI_c70d0d7b.jpg
lvl_rgb = load_rgb('Three_Kingdoms_game_level_UI_c70d0d7b.jpg')
lh, lw, _ = lvl_rgb.shape

# Row 3 (approx y: 54%..82%): 9 isometric fortresses/camps/gates
r3 = lvl_rgb[int(lh * 0.54):int(lh * 0.82), :, :]
cw9 = lw // 9
node_map = {
    'node_boss.png': 4,      # Grand golden-roofed imperial palace
    'node_elite.png': 0,     # Multi-tiered fortified citadel
    'node_battle.png': 1,    # Stone battlement gate
    'node_rest.png': 7,      # Military tent camp
    'node_shop.png': 8,      # Ornate stone archway with lions
    'node_event.png': 5,     # Watchtower
}
for out_name, idx in node_map.items():
    cell = r3[:, idx * cw9:(idx + 1) * cw9, :]
    cutout_cell_dark(cell, bg_thresh=38).save(os.path.join(UI_OUT, out_name), 'PNG')

# Row 2 (approx y: 23%..53%): 12 battle banners
r2 = lvl_rgb[int(lh * 0.23):int(lh * 0.53), :, :]
cw12 = lw // 12
for out_name, idx in [('flag_tiger.png', 1), ('flag_dragon.png', 4), ('flag_shu.png', 10)]:
    cell = r2[:, idx * cw12:(idx + 1) * cw12, :]
    cutout_cell_dark(cell, bg_thresh=36).save(os.path.join(UI_OUT, out_name), 'PNG')

# Row 1 (approx y: 2%..22%): medallions
r1 = lvl_rgb[int(lh * 0.02):int(lh * 0.22), :, :]
for out_name, idx in [('medal_lvl_dragon.png', 5), ('medal_lvl_tiger.png', 6), ('medal_lvl_jade.png', 2)]:
    cell = r1[:, idx * cw12:(idx + 1) * cw12, :]
    cutout_cell_dark(cell, bg_thresh=36).save(os.path.join(UI_OUT, out_name), 'PNG')
print('[✓] Sliced level buildings, banners & medallions from Three_Kingdoms_game_level_UI')

# 2. Slice 游戏特效组件素材图_9e0545d5.jpg
vfx_rgb = load_rgb('游戏特效组件素材图_9e0545d5.jpg')
vh, vw, _ = vfx_rgb.shape
cw_v = vw // 9
# Row 1 (y: 0..24%): Hit sparks; Row 2 (y: 25..47%): Aura rings; Row 3 (y: 48..74%): Elemental whirls
vfx_picks = [
    ('fx_spark_burst.png', vfx_rgb[int(vh * 0.02):int(vh * 0.24), 1 * cw_v:2 * cw_v, :]),
    ('fx_spark_slash.png', vfx_rgb[int(vh * 0.02):int(vh * 0.24), 6 * cw_v:7 * cw_v, :]),
    ('fx_aura_ring_cyan.png', vfx_rgb[int(vh * 0.25):int(vh * 0.47), 0 * cw_v:1 * cw_v, :]),
    ('fx_aura_ring_gold.png', vfx_rgb[int(vh * 0.25):int(vh * 0.47), 4 * cw_v:5 * cw_v, :]),
    ('fx_whirl_emerald.png', vfx_rgb[int(vh * 0.48):int(vh * 0.74), 0 * cw_v:1 * cw_v, :]),
    ('fx_whirl_ice.png', vfx_rgb[int(vh * 0.48):int(vh * 0.74), 5 * cw_v:6 * cw_v, :]),
    ('fx_whirl_gold.png', vfx_rgb[int(vh * 0.48):int(vh * 0.74), 8 * cw_v:9 * cw_v, :]),
]
for vname, cell in vfx_picks:
    luma_alpha_crop(cell).save(os.path.join(VFX_OUT, vname), 'PNG')
print('[✓] Sliced 7 VFX components from 游戏特效组件素材图')

# 3. Slice banners & medals from Three_kingdoms_game_UI_elements_12d05e44.jpg
ui_rgb = load_rgb('Three_kingdoms_game_UI_elements_12d05e44.jpg')
uh, uw, _ = ui_rgb.shape
# Middle-left banners (y: 44%..74%, x: 2%..24%): 5 stacked banners
b_col = ui_rgb[int(uh * 0.44):int(uh * 0.74), int(uw * 0.02):int(uw * 0.24), :]
bh = b_col.shape[0] // 5
for bname, r_idx in [('banner_cloud_gold.png', 0), ('banner_dragon_red.png', 1), ('banner_lotus_red.png', 3)]:
    luma_alpha_crop(b_col[r_idx * bh:(r_idx + 1) * bh, :, :]).save(os.path.join(UI_OUT, bname), 'PNG')

# Bottom-left medals (y: 80%..97%, x: 2%..36%): 4 large circular medals
m_row = ui_rgb[int(uh * 0.80):int(uh * 0.97), int(uw * 0.02):int(uw * 0.36), :]
mw = m_row.shape[1] // 4
for mname, c_idx in [('medal_ui_dragon.png', 0), ('medal_ui_phoenix.png', 1), ('medal_ui_tiger.png', 2), ('medal_ui_jade.png', 3)]:
    cutout_cell_dark(m_row[:, c_idx * mw:(c_idx + 1) * mw, :], bg_thresh=24).save(os.path.join(UI_OUT, mname), 'PNG')
print('[✓] Sliced silk banners & gold medals from Three_kingdoms_game_UI_elements')
